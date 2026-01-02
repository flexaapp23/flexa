import { Tournament } from '@/app/types/tournament';
import { listParticipants } from './registrationService';
import { ResultRow } from './resultsService';

// Basic judging engine: validates results and normalizes prize distribution when needed
export async function judgeResults(tournament: Tournament, rows: ResultRow[]) {
  // validations
  if (!rows || rows.length === 0) throw new Error('no_results');

  const participants = await listParticipants(tournament.id);
  const participantSet = new Set(participants.map((p) => p.userId));

  for (const r of rows) {
    if (!participantSet.has(r.userId)) throw new Error(`invalid_user:${r.userId}`);
    if (r.rank <= 0) throw new Error(`invalid_rank:${r.userId}`);
    if (r.prizeRial < 0) throw new Error(`invalid_prize:${r.userId}`);
  }

  // ensure unique ranks
  const ranks = rows.map((r) => r.rank);
  const rankSet = new Set(ranks);
  if (rankSet.size !== ranks.length) throw new Error('duplicate_ranks');

  // if total prize exceeds held funds, caller should handle (settlement will do proportional distribution)

  return rows;
}