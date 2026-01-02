import AsyncStorage from '@react-native-async-storage/async-storage';
import { credit } from './walletService';

export interface EscrowHold {
  userId: string;
  amount: number; // rial
  heldAt: string; // ISO
}

function key(tournamentId: string) {
  return `flexa:escrow:${tournamentId}`;
}

export async function listHolds(tournamentId: string): Promise<EscrowHold[]> {
  const raw = await AsyncStorage.getItem(key(tournamentId));
  if (!raw) return [];
  try {
    return JSON.parse(raw) as EscrowHold[];
  } catch (e) {
    console.warn('Failed to parse escrow holds', e);
    return [];
  }
}

export async function totalHeld(tournamentId: string): Promise<number> {
  const holds = await listHolds(tournamentId);
  return holds.reduce((s, h) => s + (h?.amount ?? 0), 0);
}

export async function holdFunds(tournamentId: string, userId: string, amount: number): Promise<void> {
  if (amount <= 0) return;
  const holds = await listHolds(tournamentId);
  const existing = holds.find((h) => h.userId === userId);
  if (existing) {
    existing.amount += amount;
    existing.heldAt = new Date().toISOString();
  } else {
    holds.push({ userId, amount, heldAt: new Date().toISOString() });
  }
  await AsyncStorage.setItem(key(tournamentId), JSON.stringify(holds));
  try { await (await import('./ledgerService')).appendEntry('escrow.held', { tournamentId, userId, amount }); } catch (e) { console.warn('ledger fail', e); }
}

export async function refundParticipant(tournamentId: string, userId: string): Promise<number> {
  const holds = await listHolds(tournamentId);
  const remain = [] as EscrowHold[];
  let refunded = 0;
  for (const h of holds) {
    if (h.userId === userId) {
      refunded += h.amount;
      // credit the user's wallet
      try {
        await credit(userId, h.amount);
      } catch (e) {
        console.warn('failed to refund to wallet', e);
      }
    } else remain.push(h);
  }
  await AsyncStorage.setItem(key(tournamentId), JSON.stringify(remain));
  try { await (await import('./ledgerService')).appendEntry('escrow.refunded', { tournamentId, userId, refunded }); } catch (e) { console.warn('ledger fail', e); }
  return refunded;
}

export async function refundAll(tournamentId: string): Promise<void> {
  const holds = await listHolds(tournamentId);
  for (const h of holds) {
    try {
      await credit(h.userId, h.amount);
    } catch (e) {
      console.warn('failed to refund to wallet', e);
    }
  }
  await AsyncStorage.removeItem(key(tournamentId));
  try { await (await import('./ledgerService')).appendEntry('escrow.refunded', { tournamentId, refundedAll: true, amount: holds.reduce((s, h) => s + h.amount, 0) }); } catch (e) { console.warn('ledger fail', e); }
}

export interface EscrowResultRow {
  userId: string;
  rank: number;
  prizeRial: number;
}

export async function releaseToWinners(tournamentId: string, rows: EscrowResultRow[]): Promise<void> {
  const holds = await listHolds(tournamentId);
  const totalHeldAmount = holds.reduce((s, h) => s + h.amount, 0);
  const totalPrize = rows.reduce((s, r) => s + (r.prizeRial || 0), 0);

  if (totalPrize > totalHeldAmount) {
    console.warn('Total prize larger than held amount. Distributing available held funds proportionally.');
    // Proportional distribution of available held funds
    const available = totalHeldAmount;
    for (const r of rows) {
      const share = Math.round((r.prizeRial / totalPrize) * available);
      if (share > 0) await credit(r.userId, share);
    }
  } else {
    // Normal distribution
    for (const r of rows) {
      if (r.prizeRial > 0) await credit(r.userId, r.prizeRial);
    }
  }

  // clear holds
  await AsyncStorage.removeItem(key(tournamentId));
}
