import { Escrow } from '@/app/types/escrow';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { v4 as uuidv4 } from 'uuid';

const KEY = 'flexa:escrows';

async function load(): Promise<Escrow[]> {
  try {
    const raw = await AsyncStorage.getItem(KEY);
    if (!raw) return [];
    return JSON.parse(raw) as Escrow[];
  } catch (e) {
    console.warn('escrows:load failed', e);
    return [];
  }
}

async function save(list: Escrow[]) {
  try {
    await AsyncStorage.setItem(KEY, JSON.stringify(list));
  } catch (e) {
    console.warn('escrows:save failed', e);
  }
}

export async function createEscrow(listingId: string, buyerId: string, sellerId: string, amountCents: number, currency = 'USD') {
  const e: Escrow = {
    id: uuidv4(),
    listingId,
    buyerId,
    sellerId,
    amountCents,
    currency,
    status: 'held',
    createdAt: new Date().toISOString(),
  };
  const all = await load();
  all.push(e);
  await save(all);
  try { (await import('./ledgerService')).appendEntry('escrow.created', { escrowId: e.id, listingId, buyerId, sellerId, amountCents }); } catch (err) { console.warn(err); }
  return e;
}

export async function releaseEscrow(escrowId: string) {
  const all = await load();
  const idx = all.findIndex((x) => x.id === escrowId);
  if (idx === -1) throw new Error('escrow not found');
  const e = all[idx];
  if (e.status !== 'held') throw new Error('escrow not releasable');
  e.status = 'released';
  e.updatedAt = new Date().toISOString();
  await save(all);
  try { (await import('./ledgerService')).appendEntry('escrow.released', { escrowId }); } catch (err) { console.warn(err); }
  return e;
}

export async function refundEscrow(escrowId: string) {
  const all = await load();
  const idx = all.findIndex((x) => x.id === escrowId);
  if (idx === -1) throw new Error('escrow not found');
  const e = all[idx];
  if (e.status !== 'held') throw new Error('escrow not refundable');
  e.status = 'refunded';
  e.updatedAt = new Date().toISOString();
  await save(all);
  try { (await import('./ledgerService')).appendEntry('escrow.refunded', { escrowId }); } catch (err) { console.warn(err); }
  return e;
}

export async function disputeEscrow(escrowId: string, reason: string) {
  const all = await load();
  const idx = all.findIndex((x) => x.id === escrowId);
  if (idx === -1) throw new Error('escrow not found');
  const e = all[idx];
  e.status = 'disputed';
  e.disputeReason = reason;
  e.updatedAt = new Date().toISOString();
  await save(all);
  try { (await import('./ledgerService')).appendEntry('escrow.disputed', { escrowId, reason }); } catch (err) { console.warn(err); }
  return e;
}

export async function getEscrow(id: string) {
  const all = await load();
  return all.find((x) => x.id === id);
}

export async function listEscrows() {
  return await load();
}

export async function clearEscrows() {
  await save([]);
}