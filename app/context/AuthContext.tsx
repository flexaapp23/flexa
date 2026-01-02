import { auth as supabaseAuth } from '@/app/services/supabase';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useAuthRequest } from 'expo-auth-session/providers/google';
import { maybeCompleteAuthSession } from 'expo-web-browser';
import { createContext, ReactNode, useContext, useEffect, useState } from 'react';
import { Platform } from 'react-native';

export type User = {
  id: string;
  email?: string | null;
  name?: string | null;
  // provider used for sign-in (e.g. 'guest' | 'google' | 'supabase')
  provider?: string;
  // whether this user is an admin
  isAdmin?: boolean;
  // whether this user is a verified seller (optional to be backward-compatible)
  isVerifiedSeller?: boolean;
};

type AuthContextType = {
  user: User | null;
  signInWithEmail: (email: string) => Promise<void>;
  signInAsGuest: (opts?: { makeAdmin?: boolean }) => Promise<void>;
  signInWithGoogle: () => Promise<void>;
  signOut: () => Promise<void>;
  setAdmin: (isAdmin: boolean) => Promise<void>;
  setSellerVerified: (isVerifiedSeller: boolean) => Promise<void>;
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  // Attempt to use expo's Google provider if client IDs exist.
  useEffect(() => {
    maybeCompleteAuthSession();
  }, []);

  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    // load saved user meta (isAdmin, etc.) if present
    (async () => {
      if (!user) return;
      const meta = await AsyncStorage.getItem(`flexa:user:${user.id}`);
      if (!meta) return;
      try {
        const parsed = JSON.parse(meta) as Partial<User>;
        setUser((u) => (u ? { ...u, ...parsed } : u));
      } catch (e) {
        console.warn('failed to parse user meta', e);
      }
    })();
  }, [user]);
  // These should be replaced with your real client IDs. See README below for steps.
  const CLIENT_ID_ANDROID = process.env.EXPO_GOOGLE_ANDROID_CLIENT_ID || '';
  const CLIENT_ID_IOS = process.env.EXPO_GOOGLE_IOS_CLIENT_ID || '';
  const CLIENT_ID_WEB = process.env.EXPO_GOOGLE_WEB_CLIENT_ID || '';

  const [, response, promptAsync] = useAuthRequest({
    clientId: Platform.OS === 'android' ? CLIENT_ID_ANDROID : CLIENT_ID_IOS,
    webClientId: CLIENT_ID_WEB,
    scopes: ['profile', 'email'],
  });

  useEffect(() => {
    if (response?.type === 'success') {
      // In a real app you'd fetch user info with the token from `response`.
      setUser({ id: 'google_' + Date.now(), name: 'Google User', email: undefined, provider: 'google' });
    }
  }, [response]);

  useEffect(() => {
    // Initialize current user from Supabase session
    (async () => {
      try {
        const { data } = await supabaseAuth.getSession();
        const session = data.session;
        const u = session?.user ?? null;
        if (u) setUser({ id: u.id, email: u.email ?? null, name: u.user_metadata?.name ?? null, provider: 'supabase' });
      } catch (e) {
        // ignore
      }
    })();

    // Handle deep links (magic links from Supabase) on first open and while app is running
    let linkingSub: { remove: () => void } | undefined;
    (async () => {
      const { default: Linking } = await import('expo-linking');

      const handleUrl = async (url: string) => {
        if (!url) return;
        // Try built-in helper if available
        try {
          if (typeof (supabaseAuth as any).getSessionFromUrl === 'function') {
            await (supabaseAuth as any).getSessionFromUrl({ url });
            return;
          }
        } catch (e) {
          // ignore and fall through to manual parse
        }

        // Manual parse: look for access_token and refresh_token in url fragment or query
        try {
          const parsed = Linking.parse(url);
          const all = { ...(parsed.queryParams || {}), ...((parsed as any).params || {}) } as Record<string, string>;
          // also check hash fragment
          const hash = url.split('#')[1] ?? '';
          const hashParams = Object.fromEntries(new URLSearchParams(hash)) as Record<string, string>;
          const params = { ...all, ...hashParams };
          const access_token = params['access_token'] || params['accessToken'] || params['access-token'];
          const refresh_token = params['refresh_token'] || params['refreshToken'] || params['refresh-token'];
          if (access_token && typeof (supabaseAuth as any).setSession === 'function') {
            await (supabaseAuth as any).setSession({ access_token, refresh_token });
            return;
          }
        } catch (e) {
          // ignore
        }
      };

      // initial URL
      try {
        const initial = await (await import('expo-linking')).getInitialURL();
        if (initial) await handleUrl(initial);
      } catch (e) {
        // ignore
      }

      // subscribe to url events
      linkingSub = (await import('expo-linking')).addEventListener('url', ({ url }: any) => handleUrl(url));
    })();

    const { data: sub } = supabaseAuth.onAuthStateChange((_event, session) => {
      const u = session?.user ?? null;
      if (u) setUser({ id: u.id, email: u.email ?? null, name: u.user_metadata?.name ?? null, provider: 'supabase' });
      else setUser(null);
    });

    return () => {
      try {
        sub.subscription.unsubscribe();
      } catch (e) {
        // noop
      }
      try {
        linkingSub?.remove?.();
      } catch (e) {
        // noop
      }
    };
  }, []);

  const signInWithEmail = async (email: string) => {
    // send OTP / magic link
    try {
      await supabaseAuth.signInWithOtp({ email });
      // UI should instruct the user to check their email
    } catch (e) {
      console.error('supabase signInWithOtp error', e);
      throw e;
    }
  };

  const signInAsGuest = async (opts?: { makeAdmin?: boolean }) => {
    const u: User = { id: 'guest_' + Date.now(), name: 'مهمان', provider: 'guest', isAdmin: !!opts?.makeAdmin };
    setUser(u);
    if (u.isAdmin) {
      try {
        await AsyncStorage.setItem(`flexa:user:${u.id}`, JSON.stringify({ isAdmin: true }));
      } catch (e) {
        console.warn('failed to persist admin', e);
      }
    }
  };

  const setAdmin = async (isAdmin: boolean) => {
    if (!user) return;
    const u = { ...user, isAdmin };
    setUser(u);
    try {
      await AsyncStorage.setItem(`flexa:user:${user.id}`, JSON.stringify({ isAdmin }));
    } catch (e) {
      console.warn('failed to persist admin', e);
    }
  };

  // Persist seller verification state (use if you need to toggle persistence)
  const setSellerVerified = async (isVerifiedSeller: boolean) => {
    if (!user) return;
    const u = { ...user, isVerifiedSeller };
    setUser(u);
    try {
      await AsyncStorage.setItem(`flexa:user:${user.id}`, JSON.stringify({ isVerifiedSeller }));
    } catch (e) {
      console.warn('failed to persist seller verification', e);
    }
  };

  const signInWithGoogle = async () => {
    if (!CLIENT_ID_ANDROID && !CLIENT_ID_IOS && !CLIENT_ID_WEB) {
      // No client configured — fallback to simulated sign-in
      console.warn('Google client IDs not configured. Falling back to simulated sign-in.');
      setUser({ id: 'google_' + Date.now(), name: 'Google User', provider: 'google' });
      return;
    }

    try {
      await promptAsync();
    } catch (err) {
      console.error('Google sign-in error', err);
    }
  };

  const signOut = async () => {
    try {
      await supabaseAuth.signOut();
    } catch (e) {
      // fallback
    }
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, signInWithEmail, signInAsGuest, signInWithGoogle, signOut, setAdmin, setSellerVerified }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
};
