export type LiquidityStatus = 'underfunded' | 'ok' | 'overfunded';

export interface TournamentFinancialState {
  tournamentId: string;
  participants: number;
  feeCollectedRial: number;
  prizePoolRial: number;
  heldRial: number; // funds currently held in escrow for the tournament
  liquidity: LiquidityStatus;
}

export type ShopOrderStatus = 'pending' | 'completed' | 'refunded' | 'cancelled';

export interface ShopItem {
  id: string;
  title: string;
  description?: string;
  priceRial: number;
}

export interface ShopOrder {
  id: string;
  itemId: string;
  buyerId: string;
  amountRial: number;
  status: ShopOrderStatus;
  createdAt: string;
  updatedAt?: string;
}