import AsyncStorage from '@react-native-async-storage/async-storage';

const KEY = 'flexa:analytics:tools';

export type ToolsAnalytics = {
  opened: Record<string, number>;
  lockedClicked: Record<string, number>;
};

const DEFAULT: ToolsAnalytics = { opened: {}, lockedClicked: {} };

export async function getAnalytics(): Promise<ToolsAnalytics> {
  try {
    const raw = await AsyncStorage.getItem(KEY);
    if (!raw) return DEFAULT;
    return JSON.parse(raw) as ToolsAnalytics;
  } catch (e) {
    console.warn('analytics:get failed', e);
    return DEFAULT;
  }
}

async function saveAnalytics(a: ToolsAnalytics) {
  try {
    await AsyncStorage.setItem(KEY, JSON.stringify(a));
  } catch (e) {
    console.warn('analytics:save failed', e);
  }
}

export async function logToolOpen(toolId: string) {
  try {
    const a = await getAnalytics();
    a.opened[toolId] = (a.opened[toolId] || 0) + 1;
    await saveAnalytics(a);
  } catch (e) {
    console.warn('analytics:logToolOpen fail', e);
  }
}

export async function logLockedClick(toolId: string) {
  try {
    const a = await getAnalytics();
    a.lockedClicked[toolId] = (a.lockedClicked[toolId] || 0) + 1;
    await saveAnalytics(a);
  } catch (e) {
    console.warn('analytics:logLockedClick fail', e);
  }
}

export async function resetAnalytics() {
  try {
    await saveAnalytics(DEFAULT);
  } catch (e) {
    console.warn('analytics:reset failed', e);
  }
}

// Dev-only premium unlock flag
const UNLOCK_KEY = 'flexa:dev:premium_unlocked';

export async function setPremiumUnlocked(v: boolean) {
  try {
    await AsyncStorage.setItem(UNLOCK_KEY, v ? '1' : '0');
  } catch (e) {
    console.warn('analytics:setPremiumUnlocked failed', e);
  }
}

export async function isPremiumUnlocked(): Promise<boolean> {
  try {
    const raw = await AsyncStorage.getItem(UNLOCK_KEY);
    return raw === '1';
  } catch (e) {
    console.warn('analytics:isPremiumUnlocked failed', e);
    return false;
  }
}
