 
import AsyncStorage from '@react-native-async-storage/async-storage';
import { v4 as uuidv4 } from 'uuid';

export interface Participant {
  id: string;
  userId: string;
  name: string;
  joinedAt: string; // ISO
}

function key(tournamentId: string) {
  return `flexa:registrations:${tournamentId}`;
}

export async function listParticipants(tournamentId: string): Promise<Participant[]> {
  const raw = await AsyncStorage.getItem(key(tournamentId));
  if (!raw) return [];
  try {
    return JSON.parse(raw) as Participant[];
  } catch (e) {
    console.warn('Failed to parse participants', e);
    return [];
  }
}

export async function registerParticipant(tournamentId: string, userId: string, name: string): Promise<Participant> {
  const list = await listParticipants(tournamentId);
  if (list.find((p) => p.userId === userId)) throw new Error('already_registered');
  const p: Participant = { id: uuidv4(), userId, name, joinedAt: new Date().toISOString() };
  list.push(p);
  await AsyncStorage.setItem(key(tournamentId), JSON.stringify(list));
  try { await (await import('./ledgerService')).appendEntry('participant.registered', { tournamentId, participant: p }); } catch (e) { console.warn('ledger fail', e); }
  return p;
}

export async function unregisterParticipant(tournamentId: string, userId: string): Promise<void> {
  const list = await listParticipants(tournamentId);
  const newList = list.filter((p) => p.userId !== userId);
  await AsyncStorage.setItem(key(tournamentId), JSON.stringify(newList));
  try { await (await import('./ledgerService')).appendEntry('participant.unregistered', { tournamentId, userId }); } catch (e) { console.warn('ledger fail', e); }
}

export async function clearParticipants(tournamentId: string): Promise<void> {
  await AsyncStorage.removeItem(key(tournamentId));
}
