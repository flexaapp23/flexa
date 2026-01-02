export type EscrowStatus = 'held' | 'released' | 'refunded' | 'disputed' | 'cancelled';

export interface Escrow {
  id: string;
  listingId: string;
  buyerId: string;
  sellerId: string;
  amountCents: number;
  currency?: string;
  status: EscrowStatus;
  createdAt: string;
  updatedAt?: string;
  disputeReason?: string;
}
