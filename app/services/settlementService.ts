import { releaseToWinners } from './escrowService';
import { appendEntry } from './ledgerService';
import { ResultRow } from './resultsService';

export async function settleResults(tournamentId: string, rows: ResultRow[]) {
  // Record an intent in the ledger
  await appendEntry('settlement.completed', { tournamentId, rows });

  // Release escrow to winners (this will handle proportional logic internally)
  await releaseToWinners(tournamentId, rows);

  // Finalize settlement log
  await appendEntry('settlement.completed', { tournamentId, rows, finalized: true });
}
