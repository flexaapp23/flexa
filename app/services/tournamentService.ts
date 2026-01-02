import { Tournament } from '@/app/types/tournament';
 
import AsyncStorage from '@react-native-async-storage/async-storage';
import { v4 as uuidv4 } from 'uuid';

const KEY = 'flexa:tournaments';

export async function listTournaments(): Promise<Tournament[]> {
  const raw = await AsyncStorage.getItem(KEY);
  if (!raw) return [];
  try {
    return JSON.parse(raw) as Tournament[];
  } catch (e) {
    console.warn('Failed to parse tournaments', e);
    return [];
  }
}

export async function saveTournaments(tournaments: Tournament[]): Promise<void> {
  await AsyncStorage.setItem(KEY, JSON.stringify(tournaments));
}

export async function createTournament(partial: Omit<Tournament, 'id' | 'createdAt'>): Promise<Tournament> {
  const tournaments = await listTournaments();
  const now = new Date().toISOString();
  const t: Tournament = {
    ...partial,
    id: uuidv4(),
    createdAt: now,
  };
  tournaments.unshift(t);
  await saveTournaments(tournaments);
  // ledger entry
  try { await (await import('./ledgerService')).appendEntry('tournament.created', t); } catch (e) { console.warn('ledger fail', e); }
  return t;
}

export async function updateTournament(updated: Tournament): Promise<void> {
  const tournaments = await listTournaments();
  const idx = tournaments.findIndex((t) => t.id === updated.id);
  if (idx >= 0) {
    tournaments[idx] = updated;
    await saveTournaments(tournaments);
    try { await (await import('./ledgerService')).appendEntry('tournament.updated', updated); } catch (e) { console.warn('ledger fail', e); }
  }
}

export async function deleteTournament(id: string): Promise<void> {
  const tournaments = (await listTournaments()).filter((t) => t.id !== id);
  await saveTournaments(tournaments);
}
