import { UserProfile } from '@/app/types/user';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { v4 as uuidv4 } from 'uuid';

const KEY = 'flexa:users';

async function load(): Promise<UserProfile[]> {
  try {
    const raw = await AsyncStorage.getItem(KEY);
    if (!raw) return [];
    return JSON.parse(raw) as UserProfile[];
  } catch (e) {
    console.warn('users:load failed', e);
    return [];
  }
}

async function save(list: UserProfile[]) {
  try {
    await AsyncStorage.setItem(KEY, JSON.stringify(list));
  } catch (e) {
    console.warn('users:save failed', e);
  }
}

export async function createUser(p: Partial<UserProfile>): Promise<UserProfile> {
  const list = await load();
  const u: UserProfile = {
    id: p.id ?? uuidv4(),
    name: p.name ?? `user_${Math.floor(Math.random() * 10000)}`,
    isAdmin: p.isAdmin ?? false,
    isSeller: p.isSeller ?? false,
    isVerifiedSeller: p.isVerifiedSeller ?? false,
    isBanned: p.isBanned ?? false,
    isSuspiciousOverride: p.isSuspiciousOverride ?? false,
    createdAt: p.createdAt ?? new Date().toISOString(),
    skillScore: p.skillScore ?? 0,
    bio: p.bio ?? '',
  };
  list.push(u);
  await save(list);
  return u;
}

export async function listUsers(): Promise<UserProfile[]> {
  return await load();
}

export async function getUser(id: string): Promise<UserProfile | undefined> {
  const list = await load();
  return list.find((u) => u.id === id);
}

export async function ensureUser(id: string, fallbackName?: string) {
  const existing = await getUser(id);
  if (existing) return existing;
  return await createUser({ id, name: fallbackName ?? `user_${id.substring(0, 6)}` });
}

export function skillBadgeFor(score: number) {
  // thresholds: 0 none, 50 Bronze, 200 Silver, 500 Gold
  if (score >= 500) return { level: 'Master', color: '#f59e0b' };
  if (score >= 200) return { level: 'Pro', color: '#60a5fa' };
  if (score >= 50) return { level: 'Novice', color: '#a78bfa' };
  return null;
}

export async function updateUserSkill(userId: string, delta: number) {
  const list = await load();
  const idx = list.findIndex((u) => u.id === userId);
  if (idx === -1) return;
  list[idx].skillScore = Math.max(0, (list[idx].skillScore || 0) + delta);
  await save(list);
}

export function computeTrustScore(u: UserProfile, opts?: { now?: Date; suspicious?: boolean }) {
  const now = opts?.now ?? new Date();
  const createdAt = new Date(u.createdAt);
  const ageHours = Math.max(0, (now.getTime() - createdAt.getTime()) / (1000 * 60 * 60));
  let score = 0;
  if (u.isVerifiedSeller) score += 1000;
  score += u.skillScore || 0;
  if (u.isSeller) score += 50;
  // older accounts slightly favored
  score += Math.min(200, Math.floor(ageHours / 24) * 2);
  if (opts?.suspicious) score -= 500;
  return score;
}

export async function isSuspicious(userId: string, recentPostsCount: number, createdWithinHours: number) {
  // heuristics: account newly created within createdWithinHours and posted >= 3 posts OR recentPostsCount > 10
  try {
    const u = await getUser(userId);
    if (!u) return false;
    // admin override clears suspicion
    if (u.isSuspiciousOverride) return false;

    const createdAt = new Date(u.createdAt);
    const ageHours = (Date.now() - createdAt.getTime()) / (1000 * 60 * 60);
    if ((ageHours < createdWithinHours && recentPostsCount >= 3) || recentPostsCount > 10) {
      // append a ledger entry for auditing
      try { (await import('./ledgerService')).appendEntry('user.suspicious', { userId, recentPostsCount, ageHours }); } catch (e) { console.warn(e); }
      return true;
    }
    return false;
  } catch (e) {
    console.warn('isSuspicious failed', e);
    return false;
  }
}

export async function setVerifiedSeller(userId: string, v: boolean) {
  const list = await load();
  const idx = list.findIndex((u) => u.id === userId);
  if (idx === -1) return;
  list[idx].isVerifiedSeller = v;
  await save(list);
}

export async function setBanned(userId: string, v: boolean) {
  const list = await load();
  const idx = list.findIndex((u) => u.id === userId);
  if (idx === -1) return;
  list[idx].isBanned = v;
  try { (await import('./ledgerService')).appendEntry('user.banned', { userId, banned: v }); } catch (e) { console.warn(e); }
  await save(list);
}

export async function setSuspiciousOverride(userId: string, v: boolean) {
  const list = await load();
  const idx = list.findIndex((u) => u.id === userId);
  if (idx === -1) return;
  list[idx].isSuspiciousOverride = v;
  await save(list);
}

export async function clearAllUsers() {
  await save([]);
}