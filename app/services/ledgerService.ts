import { LedgerEntry } from '@/app/types/ledger';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { sha256 } from 'js-sha256';
import { v4 as uuidv4 } from 'uuid';

const KEY = 'flexa:ledger';

export async function listLedger(): Promise<LedgerEntry[]> {
  const raw = await AsyncStorage.getItem(KEY);
  if (!raw) return [];
  try {
    return JSON.parse(raw) as LedgerEntry[];
  } catch (e) {
    console.warn('Failed to parse ledger', e);
    return [];
  }
}

async function saveLedger(entries: LedgerEntry[]) {
  await AsyncStorage.setItem(KEY, JSON.stringify(entries));
}

export async function appendEntry(type: LedgerEntry['type'], payload: unknown): Promise<LedgerEntry> {
  const entries = await listLedger();
  const prev = entries.length ? entries[entries.length - 1] : null;
  const timestamp = new Date().toISOString();
  const id = uuidv4();
  const prevHash = prev ? prev.hash : null;
  const raw = JSON.stringify({ payload, type, timestamp, prevHash, id });
  const hash = sha256(raw);
  const entry: LedgerEntry = { id, prevHash, hash, type, payload, timestamp };
  entries.push(entry);
  await saveLedger(entries);
  return entry;
}

export async function verifyChain(): Promise<{ ok: boolean; badIndex?: number }> {
  const entries = await listLedger();
  let prevHash: string | null = null;
  for (let i = 0; i < entries.length; i++) {
    const e = entries[i];
    const raw = JSON.stringify({ payload: e.payload, type: e.type, timestamp: e.timestamp, prevHash: e.prevHash, id: e.id });
    const h = sha256(raw);
    if (h !== e.hash) return { ok: false, badIndex: i };
    if (e.prevHash !== prevHash) return { ok: false, badIndex: i };
    prevHash = e.hash;
  }
  return { ok: true };
}

export async function clearLedger() {
  // Intentionally provide an admin-only way, but do NOT wire it into normal UIs.
  // Use with extreme caution. Left here so test/CI can reset state during tests if needed.
  await AsyncStorage.removeItem(KEY);
}
