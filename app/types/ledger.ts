export type LedgerEntryType =
  | 'tournament.created'
  | 'tournament.updated'
  | 'participant.registered'
  | 'participant.unregistered'
  | 'wallet.debit'
  | 'wallet.credit'
  | 'escrow.held'
  | 'escrow.refunded'
  | 'shop.order.created'
  | 'shop.order.completed'
  | 'shop.order.refunded'
  | 'result.recorded'
  | 'settlement.completed'
  | 'dispute.created'
  | 'dispute.resolved';

export interface LedgerEntry {
  id: string; // uuid
  prevHash: string | null;
  hash: string; // sha256 of payload + prevHash + type + timestamp
  type: LedgerEntryType | string;
  payload: unknown;
  timestamp: string; // ISO
}
