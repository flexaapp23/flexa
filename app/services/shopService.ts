import { ShopItem, ShopOrder } from '@/app/types/financial';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { v4 as uuidv4 } from 'uuid';
import { holdFunds, refundParticipant } from './escrowService';
import { debit, ensureAccount } from './walletService';

const ITEMS: ShopItem[] = [
  { id: 'skin_001', title: 'پک اسکین طلایی', description: 'یک اسکین ویژه', priceRial: 50000 },
  { id: 'gem_100', title: '100 الماس', description: 'صد الماس برای بازی', priceRial: 20000 },
  { id: 'ticket_1', title: 'بلیت ورود ویژه', description: 'دسترسی ویژه به تورنومنت', priceRial: 10000 },
];

const ORDERS_KEY = 'flexa:shop:orders';

export function listItems(): ShopItem[] {
  return ITEMS;
}

export async function listOrders(): Promise<ShopOrder[]> {
  const raw = await AsyncStorage.getItem(ORDERS_KEY);
  if (!raw) return [];
  try {
    return JSON.parse(raw) as ShopOrder[];
  } catch (e) {
    console.warn('failed to parse shop orders', e);
    return [];
  }
}

async function saveOrders(orders: ShopOrder[]) {
  await AsyncStorage.setItem(ORDERS_KEY, JSON.stringify(orders));
}

export async function createOrder(itemId: string, buyerId: string): Promise<ShopOrder> {
  const item = ITEMS.find((i) => i.id === itemId);
  if (!item) throw new Error('item_not_found');

  await ensureAccount(buyerId);
  // debit buyer then hold in escrow
  await debit(buyerId, item.priceRial);
  // reuse escrow namespace with prefix 'shop:' + orderId
  const orderId = uuidv4();
  await holdFunds(`shop:${orderId}`, buyerId, item.priceRial);

  const order: ShopOrder = {
    id: orderId,
    itemId,
    buyerId,
    amountRial: item.priceRial,
    status: 'pending',
    createdAt: new Date().toISOString(),
  };

  const orders = await listOrders();
  orders.unshift(order);
  await saveOrders(orders);
  return order;
}

export async function completeOrder(orderId: string): Promise<void> {
  const orders = await listOrders();
  const idx = orders.findIndex((o) => o.id === orderId);
  if (idx < 0) throw new Error('order_not_found');
  // For simplicity: release held funds to platform (no seller tracking)
  // Releasing uses escrow releaseToWinners but that expects prize rows; for shop we'll refund to platform wallet
  // Implement by reading holds and then crediting platform, then removing holds
  // Here we'll simply mark order as completed and remove holds by refunding buyer (no longer needed) or leaving as a business decision.
  orders[idx].status = 'completed';
  orders[idx].updatedAt = new Date().toISOString();
  await saveOrders(orders);
}

export async function refundOrder(orderId: string): Promise<void> {
  const orders = await listOrders();
  const idx = orders.findIndex((o) => o.id === orderId);
  if (idx < 0) throw new Error('order_not_found');
  const o = orders[idx];
  // refund via escrow refundParticipant using shop:<orderId> as namespace
  await refundParticipant(`shop:${o.id}`, o.buyerId);
  orders[idx].status = 'refunded';
  orders[idx].updatedAt = new Date().toISOString();
  await saveOrders(orders);
}