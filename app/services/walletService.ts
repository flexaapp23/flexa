 
import AsyncStorage from '@react-native-async-storage/async-storage';

const KEY = 'flexa:wallets';

export interface WalletAccount {
  userId: string;
  balance: number; // in rial
  updatedAt: string;
}

async function readAll(): Promise<Record<string, WalletAccount>> {
  const raw = await AsyncStorage.getItem(KEY);
  if (!raw) return {};
  try {
    return JSON.parse(raw) as Record<string, WalletAccount>;
  } catch (e) {
    console.warn('Failed to parse wallets', e);
    return {};
  }
}

async function writeAll(map: Record<string, WalletAccount>) {
  await AsyncStorage.setItem(KEY, JSON.stringify(map));
}

export async function getBalance(userId: string): Promise<number> {
  const map = await readAll();
  const a = map[userId];
  return a?.balance ?? 0;
}

export async function ensureAccount(userId: string): Promise<WalletAccount> {
  const map = await readAll();
  if (!map[userId]) {
    const acc: WalletAccount = { userId, balance: 0, updatedAt: new Date().toISOString() };
    map[userId] = acc;
    await writeAll(map);
    return acc;
  }
  return map[userId];
}

export async function credit(userId: string, amount: number): Promise<WalletAccount> {
  const map = await readAll();
  const acc = map[userId] ?? { userId, balance: 0, updatedAt: new Date().toISOString() };
  acc.balance += amount;
  acc.updatedAt = new Date().toISOString();
  map[userId] = acc;
  await writeAll(map);
  try { await (await import('./ledgerService')).appendEntry('wallet.credit', { userId, amount, balance: acc.balance }); } catch (e) { console.warn('ledger fail', e); }
  return acc;
}

export async function debit(userId: string, amount: number): Promise<WalletAccount> {
  const map = await readAll();
  const acc = map[userId] ?? { userId, balance: 0, updatedAt: new Date().toISOString() };
  if (acc.balance < amount) throw new Error('insufficient');
  acc.balance -= amount;
  acc.updatedAt = new Date().toISOString();
  map[userId] = acc;
  await writeAll(map);
  try { await (await import('./ledgerService')).appendEntry('wallet.debit', { userId, amount, balance: acc.balance }); } catch (e) { console.warn('ledger fail', e); }
  return acc;
}

export async function setBalance(userId: string, amount: number): Promise<WalletAccount> {
  const map = await readAll();
  const acc = { userId, balance: amount, updatedAt: new Date().toISOString() };
  map[userId] = acc;
  await writeAll(map);
  return acc;
}
