import { createClient, SupabaseClient } from '@supabase/supabase-js';
import fetch from 'cross-fetch';

// Initialize Supabase client for Expo (works on Web and Native)
const SUPABASE_URL = process.env.EXPO_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL;
const SUPABASE_ANON_KEY = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY || process.env.SUPABASE_ANON_KEY;

if (!SUPABASE_URL || !SUPABASE_ANON_KEY) {
  console.warn('SUPABASE_URL or SUPABASE_ANON_KEY not set - Supabase client may not work (using safe stub)');
}

export const supabase: SupabaseClient =
  SUPABASE_URL && SUPABASE_ANON_KEY
    ? createClient(SUPABASE_URL, SUPABASE_ANON_KEY, { global: { fetch } })
    : ({
        // Minimal stub to keep tests and other non-networked code running.
        auth: {
          signInWithOtp: async (_: { email: string }) => ({ data: null, error: null }),
          signOut: async () => ({ error: null }),
        },
      } as unknown as SupabaseClient);

export const auth = supabase.auth;

export async function signInWithOtp(email: string) {
  return auth.signInWithOtp({ email });
}

export async function signOut() {
  return auth.signOut();
}

export default supabase;
