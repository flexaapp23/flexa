 
import AsyncStorage from '@react-native-async-storage/async-storage';
import { updateTournament } from './tournamentService';

function key(tournamentId: string) {
  return `flexa:results:${tournamentId}`;
}

export interface ResultRow {
  userId: string;
  rank: number;
  prizeRial: number;
}

export async function recordResults(tournamentId: string, rows: ResultRow[]): Promise<void> {
  // persist results
  await AsyncStorage.setItem(key(tournamentId), JSON.stringify(rows));
  try { await (await import('./ledgerService')).appendEntry('result.recorded', { tournamentId, rows }); } catch (e) { console.warn('ledger fail', e); }

  // hand off to judgment and settlement as appropriate - settlement will use escrow
  try {
    const { judgeResults } = await import('./judgingEngine');
    const { settleResults } = await import('./settlementService');
    const tournaments = await (await import('./tournamentService')).listTournaments();
    const t = tournaments.find((x) => x.id === tournamentId);
    if (!t) throw new Error('tournament_not_found');
    await judgeResults(t, rows);
    await settleResults(tournamentId, rows);
  } catch (e) {
    console.warn('judging/settlement failed', e);
  }

  // update tournament status to finished
  try {
    await updateTournament({ ...({} as any), id: tournamentId, status: 'finished' } as any);
  } catch (err) {
    console.warn('Could not update tournament status automatically', err);
  }
}

export async function getResults(tournamentId: string) {
  const raw = await AsyncStorage.getItem(key(tournamentId));
  if (!raw) return [];
  try {
    return JSON.parse(raw) as ResultRow[];
  } catch (e) {
    console.warn('Failed to parse results', e);
    return [];
  }
}
