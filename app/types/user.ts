export type UserProfile = {
  id: string;
  name: string;
  isAdmin?: boolean;
  isSeller?: boolean;
  isVerifiedSeller?: boolean;
  isBanned?: boolean;
  isSuspiciousOverride?: boolean; // admin override to clear suspicious flag
  createdAt: string; // ISO
  skillScore: number; // numeric skill points
  bio?: string;
};