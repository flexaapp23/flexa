import AsyncStorage from '@react-native-async-storage/async-storage';

const KEY = 'flexa:follows';

// structure: { followerId: Set<followeeId> }
async function load(): Promise<Record<string, string[]>> {
  try {
    const raw = await AsyncStorage.getItem(KEY);
    if (!raw) return {};
    return JSON.parse(raw) as Record<string, string[]>;
  } catch (e) {
    console.warn('follows:load failed', e);
    return {};
  }
}

async function save(map: Record<string, string[]>) {
  try {
    await AsyncStorage.setItem(KEY, JSON.stringify(map));
  } catch (e) {
    console.warn('follows:save failed', e);
  }
}

export async function followUser(followerId: string, followeeId: string) {
  const map = await load();
  const set = new Set(map[followerId] || []);
  set.add(followeeId);
  map[followerId] = Array.from(set);
  await save(map);
}

export async function unfollowUser(followerId: string, followeeId: string) {
  const map = await load();
  const set = new Set(map[followerId] || []);
  set.delete(followeeId);
  map[followerId] = Array.from(set);
  await save(map);
}

export async function listFollowing(userId: string) {
  const map = await load();
  return map[userId] || [];
}

export async function listFollowers(userId: string) {
  const map = await load();
  const followers: string[] = [];
  for (const [follower, followees] of Object.entries(map)) {
    if ((followees || []).includes(userId)) followers.push(follower);
  }
  return followers;
}

export async function isFollowing(followerId: string, followeeId: string) {
  const map = await load();
  const set = new Set(map[followerId] || []);
  return set.has(followeeId);
}

export async function clearFollows() {
  await save({});
}