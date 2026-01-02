import { TournamentFinancialState } from '@/app/types/financial';
import { totalHeld } from './escrowService';
import { listParticipants } from './registrationService';
import { listTournaments } from './tournamentService';

export async function getTournamentFinancialState(tournamentId: string): Promise<TournamentFinancialState | null> {
  const tournaments = await listTournaments();
  const t = tournaments.find((x) => x.id === tournamentId);
  if (!t) return null;
  const participants = await listParticipants(tournamentId);
  const held = await totalHeld(tournamentId);

  const feeCollected = (participants.length || 0) * (t.entryFeeRial || 0);
  const prizePool = t.prizeRial || 0;

  const liquidity: TournamentFinancialState['liquidity'] = held + prizePool >= feeCollected ? 'ok' : 'underfunded';

  return {
    tournamentId: t.id,
    participants: participants.length,
    feeCollectedRial: feeCollected,
    prizePoolRial: prizePool,
    heldRial: held,
    liquidity,
  };
}

export async function getAllTournamentFinancialStates(): Promise<TournamentFinancialState[]> {
  const tournaments = await listTournaments();
  const out: TournamentFinancialState[] = [];
  for (const t of tournaments) {
    const s = await getTournamentFinancialState(t.id);
    if (s) out.push(s);
  }
  return out;
}