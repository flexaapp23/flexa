import AsyncStorage from '@react-native-async-storage/async-storage';
import supabase from './supabase';

const KEY = 'flexa:vibe:preferences';

export type VibePreferences = {
  notify_likes: boolean;
  notify_comments: boolean;
  is_public: boolean;
  blocked_users: string[];
};

export const defaultPrefs: VibePreferences = {
  notify_likes: true,
  notify_comments: true,
  is_public: true,
  blocked_users: [],
};

export async function getPreferences(userId: string | null) {
  if (!userId) return defaultPrefs;
  if (process.env.EXPO_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL) {
    const { data, error } = await supabase.from('vibe_preferences').select('*').eq('user_id', userId).single();
    if (error) return defaultPrefs;
    return (data as VibePreferences) ?? defaultPrefs;
  }
  try {
    const raw = await AsyncStorage.getItem(KEY + ':' + userId);
    if (!raw) return defaultPrefs;
    return JSON.parse(raw) as VibePreferences;
  } catch (e) { return defaultPrefs; }
}

export async function setPreferences(userId: string, prefs: Partial<VibePreferences>) {
  if (!userId) return;
  if (process.env.EXPO_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL) {
    const { data, error } = await supabase.from('vibe_preferences').upsert({ user_id: userId, ...prefs }, { onConflict: 'user_id' }).select();
    if (error) console.warn(error);
    return data;
  }
  try {
    const existing = await getPreferences(userId);
    const next = { ...existing, ...prefs };
    await AsyncStorage.setItem(KEY + ':' + userId, JSON.stringify(next));
    return next;
  } catch (e) { console.warn(e); }
}
