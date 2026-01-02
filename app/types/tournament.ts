export type GameType = 'call-of-duty-mobile' | 'clash-royale' | 'dls26' | string;

export type TournamentMode = 'solo' | 'duo' | 'squad';

export type TournamentStatus = 'registering' | 'running' | 'finished';

export interface Tournament {
  id: string;
  name: string;
  game: GameType;
  mode: TournamentMode;
  startAt: string; // ISO string
  capacity: number;
  entryFeeRial: number;
  prizeRial: number;
  status: TournamentStatus;
  createdAt: string; // ISO
}
