export type ListingStatus = 'active' | 'sold' | 'removed' | 'pending' | 'delivered';

export interface Listing {
  id: string;
  sellerId: string;
  title: string;
  description?: string;
  priceCents: number;
  currency?: string; // e.g., USD
  isDigital: boolean; // digital-first: only allow true
  createdAt: string;
  status: ListingStatus;
  trustScore?: number; // cached seller trust score
  foxFlagged?: boolean; // flagged by Fox moderation
}
