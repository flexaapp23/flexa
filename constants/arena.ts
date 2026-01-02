import { GameType, TournamentMode, TournamentStatus } from '@/app/types/tournament';

export const GAMES: GameType[] = [
  'call-of-duty-mobile',
  'clash-royale',
  'dls26',
];

export const MODES: TournamentMode[] = ['solo', 'duo', 'squad'];

export const STATUSES: TournamentStatus[] = ['registering', 'running', 'finished'];
