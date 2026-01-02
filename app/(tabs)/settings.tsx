import HStack from '@/app/components/ui/HStack';
import { getPreferences, setPreferences } from '@/app/services/vibeService';
import { credit, getBalance } from '@/app/services/walletService';
import HeartProgress from '@/components/HeartProgress';
import FancyIcon from '@/components/ui/FancyIcon';
import React, { useEffect, useState } from 'react';
import { Alert, FlatList, SafeAreaView, StyleSheet, Switch, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { useAuth } from '../context/AuthContext';

function VibePreferencesComponent() {
  const { user } = useAuth();
  const [prefs, setPrefs] = useState<any>({ notify_likes: true, notify_comments: true, is_public: true, blocked_users: [] });

  useEffect(() => {
    let mounted = true;
    (async () => {
      if (!user) return;
      const p = await getPreferences(user.id);
      if (!mounted) return;
      setPrefs(p);
    })();
    return () => { mounted = false; };
  }, [user]);

  const update = async (patch: Partial<typeof prefs>) => {
    if (!user) return;
    const next = { ...prefs, ...patch };
    setPrefs(next);
    await setPreferences(user.id, patch);
  };

  return (
    <View>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
        <Text style={{ color: '#fff' }}>Notify on likes</Text>
        <Switch value={prefs.notify_likes} onValueChange={(v) => update({ notify_likes: v })} />
      </View>

      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
        <Text style={{ color: '#fff' }}>Notify on comments</Text>
        <Switch value={prefs.notify_comments} onValueChange={(v) => update({ notify_comments: v })} />
      </View>

      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
        <Text style={{ color: '#fff' }}>Default post privacy (public)</Text>
        <Switch value={prefs.is_public} onValueChange={(v) => update({ is_public: v })} />
      </View>

      <View style={{ marginTop: 12 }}>
        <Text style={{ color: '#fff', marginBottom: 8 }}>Blocked users</Text>
        <FlatList data={prefs.blocked_users} keyExtractor={(id) => id} renderItem={({ item }) => (
          <View style={{ padding: 8, backgroundColor: '#111827', borderRadius: 8, marginBottom: 8 }}>
            <Text style={{ color: '#fff' }}>{item}</Text>
          </View>
        )} />
      </View>
    </View>
  );
}

export default function SettingsScreen() {
  const { user, signOut, setAdmin } = useAuth();
  const [balance, setBalance] = useState<number | null>(null);
  const progress = Math.min(1, (balance || 0) / 100000);
  const [topUp, setTopUp] = useState('0');
  const [showAnalytics, setShowAnalytics] = useState(false);
  const [analyticsState, setAnalyticsState] = useState<any>(null);
  const [premiumUnlocked, setPremiumUnlocked] = useState(false);

  useEffect(() => {
    (async () => {
      if (!user) return setBalance(null);
      const b = await getBalance(user.id);
      setBalance(b);

      try {
        const { isPremiumUnlocked } = await import('@/app/services/analyticsService');
        const unlocked = await isPremiumUnlocked();
        setPremiumUnlocked(unlocked);
      } catch (e) {
        console.warn(e);
      }
    })();
  }, [user]);

  const refreshAnalytics = async () => {
    try {
      const { getAnalytics } = await import('@/app/services/analyticsService');
      const a = await getAnalytics();
      setAnalyticsState(a);
    } catch (e) {
      console.warn(e);
    }
  };

  const addMock = async () => {
    if (!user) return;
    await credit(user.id, 100000);
    const b = await getBalance(user.id);
    setBalance(b);
  };

  const resetAnalytics = async () => {
    try {
      const { resetAnalytics } = await import('@/app/services/analyticsService');
      await resetAnalytics();
      await refreshAnalytics();
    } catch (e) {
      console.warn(e);
    }
  };

  const togglePremium = async () => {
    try {
      const { setPremiumUnlocked } = await import('@/app/services/analyticsService');
      await setPremiumUnlocked(!premiumUnlocked);
      setPremiumUnlocked(!premiumUnlocked);
    } catch (e) {
      console.warn(e);
    }
  };


  async function doTopUp() {
    if (!user) return;
    const amount = Number(topUp) || 0;
    if (amount <= 0) return;
    await credit(user.id, amount);
    const b = await getBalance(user.id);
    setBalance(b);
    setTopUp('0');
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <HStack spacing={8} style={{ alignItems: 'center' }}>
          <FancyIcon name="settings" size={36} bg="#a78bfa" />
          <Text style={styles.title}>تنظیمات</Text>
        </HStack>
      </View>

      <View style={styles.content}>
        {/* 5 concise sections: Account / Security / Wallet / Notifications / Experience */}

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Account</Text>
          <Text style={styles.sectionText}>Signed in: {user ? user.name : '—'}</Text>
          <HStack spacing={8} style={{ marginTop: 8 }}>
            <TouchableOpacity style={styles.minBtn} onPress={async () => {
              // show Fox explanation for user's trust
              try {
                const { explainTrustForUser } = await import('@/app/services/foxService');
                const ex = await explainTrustForUser(user?.id ?? '');
                Alert.alert('Fox trust explanation', `${Math.round(ex.trustScore)}\n${ex.reasons.join('\n')}`);
              } catch (e) { console.warn(e); }
            }}><Text>Explain trust (Fox)</Text></TouchableOpacity>

            {user && (
              <TouchableOpacity style={styles.minBtn} onPress={() => Alert.alert('Account', 'Minimal account management — edit in profile')}><Text>Edit profile</Text></TouchableOpacity>
            )}
          </HStack>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Security</Text>
          <Text style={styles.sectionText}>Two-factor and session control (minimal)</Text>
          <HStack spacing={8} style={{ marginTop: 8 }}>
            <TouchableOpacity style={styles.minBtn} onPress={() => Alert.alert('Security', 'Two-factor not configured') }><Text>Two-factor</Text></TouchableOpacity>
            <TouchableOpacity style={styles.minBtn} onPress={() => Alert.alert('Sessions', 'View active sessions (coming soon)')}><Text>Sessions</Text></TouchableOpacity>
          </HStack>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Wallet</Text>
          <Text style={styles.sectionText}>Balance: {balance !== null ? balance.toLocaleString() + ' ریال' : '—'}</Text>
          <HStack spacing={8} style={{ marginTop: 8 }}>
            <TextInput value={topUp} onChangeText={setTopUp} keyboardType="numeric" style={styles.topUpInput} />
            <TouchableOpacity style={styles.topUpBtn} onPress={doTopUp}>
              <Text style={{ color: '#fff' }}>Top up</Text>
            </TouchableOpacity>
          </HStack>

          {/* Embedded wallet card (from dedicated Wallet screen) */}
          <View style={styles.walletCard}>
            <HeartProgress value={progress} />
            <Text style={styles.walletBalance}>{balance !== null ? balance.toLocaleString() + ' ریال' : '—'}</Text>
            <TouchableOpacity style={styles.btn} onPress={addMock}><Text style={{ color: '#fff' }}>افزایش آزمایشی +100k</Text></TouchableOpacity>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Notifications</Text>
          <Text style={styles.sectionText}>Minimal preferences: purchases and moderation</Text>
          <HStack spacing={8} style={{ marginTop: 8 }}>
            <TouchableOpacity style={styles.minBtn} onPress={() => Alert.alert('Notifications', 'Toggles saved (next: persist)')}><Text>Manage</Text></TouchableOpacity>
          </HStack>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Vibe Preferences</Text>
          <VibePreferencesComponent />
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Experience</Text>
          <Text style={styles.sectionText}>Trust-first experience, compact UI</Text>
          <HStack spacing={8} style={{ marginTop: 8 }}>
            <TouchableOpacity style={styles.minBtn} onPress={() => Alert.alert('Experience', 'Feed preferences saved (compact / trust-first)')}><Text>Preferences</Text></TouchableOpacity>
          </HStack>
        </View>

        {/* Analytics & Dev (kept below for advanced options) */}
        <View style={{ marginTop: 16 }}>
          <Text style={{ fontWeight: '700', marginBottom: 8 }}>Analytics & Dev</Text>

          <TouchableOpacity onPress={async () => { await refreshAnalytics(); setShowAnalytics(true); }} style={[styles.button, { backgroundColor: '#111827', marginBottom: 8 }]}>
            <Text style={{ color: '#fff' }}>نمایش لاگ ابزارها</Text>
          </TouchableOpacity>

          <TouchableOpacity onPress={resetAnalytics} style={[styles.button, { backgroundColor: '#ef4444', marginBottom: 8 }]}>
            <Text style={{ color: '#fff' }}>پاک کردن لاگ‌ها</Text>
          </TouchableOpacity>

          {__DEV__ && (
            <View style={{ marginTop: 8 }}>
              <Text style={{ marginBottom: 6 }}>Unlock Premium Tools (dev)</Text>
              <TouchableOpacity onPress={togglePremium} style={[styles.adminBtn, premiumUnlocked ? styles.adminOn : styles.adminOff]}>
                <Text style={{ color: '#fff' }}>{premiumUnlocked ? 'قفل برداشته شد' : 'قفل فعال است'}</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={async () => {
                // admin: view suspicious accounts
                try {
                  const posts = await (await import('@/app/services/feedService')).listPosts();
                  const users = await (await import('@/app/services/userService')).listUsers();
                  const recentCounts: Record<string, number> = {};
                  posts.forEach((p) => { recentCounts[p.authorId] = (recentCounts[p.authorId] || 0) + 1; });
                  const suspects: any[] = [];
                  for (const u of users) {
                    const recent = recentCounts[u.id] || 0;
                    const suspicious = await (await import('@/app/services/userService')).isSuspicious(u.id, recent, 24);
                    if (suspicious) suspects.push({ ...u, recent });
                  }
                  if (!suspects.length) return Alert.alert('مشخص شد', 'هیچ حساب مشکوکی یافت نشد');

                  // show a simple action sheet-like modal using Alert for now
                  Alert.alert('مشکوک‌ها', `تعداد: ${suspects.length}\nاول: ${suspects[0].name}`, [
                    { text: 'Mark not suspicious', onPress: async () => { await (await import('@/app/services/userService')).setSuspiciousOverride(suspects[0].id, true); Alert.alert('انجام شد'); } },
                    { text: 'Ban user', onPress: async () => { await (await import('@/app/services/userService')).setBanned(suspects[0].id, true); Alert.alert('مسدود شد'); } },
                    { text: 'Cancel', style: 'cancel' }
                  ]);
                } catch (e) { console.warn(e); }
              }} style={[styles.button, { marginTop: 8 }]}> 
                <Text style={{ color: '#fff' }}>مدیریت حساب‌های مشکوک (Admin)</Text>
              </TouchableOpacity>
            </View>
          )}
        </View>
        {showAnalytics && (
          <View style={{ marginTop: 12, padding: 12, borderWidth: 1, borderColor: '#eee', borderRadius: 8 }}>
            <Text style={{ fontWeight: '700' }}>باز شده‌ها:</Text>
            {analyticsState?.opened && Object.keys(analyticsState.opened).length ? (
              Object.entries(analyticsState.opened).map(([k, v]) => (
                <Text key={k}>{k}: {String(v)}</Text>
              ))
            ) : (
              <Text style={{ color: '#6b7280' }}>هنوز هیچ ابزاری باز نشده است.</Text>
            )}

            <Text style={{ fontWeight: '700', marginTop: 8 }}>کلیک روی قفل‌شده‌ها:</Text>
            {analyticsState?.lockedClicked && Object.keys(analyticsState.lockedClicked).length ? (
              Object.entries(analyticsState.lockedClicked).map(([k, v]) => (
                <Text key={k}>{k}: {String(v)}</Text>
              ))
            ) : (
              <Text style={{ color: '#6b7280' }}>هیچ کلیک قفلی ثبت نشده است.</Text>
            )}

            <TouchableOpacity onPress={() => { setShowAnalytics(false); }} style={[styles.topUpBtn, { marginTop: 12 }]}>
              <Text style={{ color: '#fff' }}>بستن</Text>
            </TouchableOpacity>
          </View>
        )}
        <TouchableOpacity style={styles.button} onPress={() => signOut()}>
          <Text style={styles.buttonText}>خروج</Text>
        </TouchableOpacity>

        {user && (
          <View style={{ marginTop: 12 }}>
            <Text style={{ marginBottom: 8 }}>مدیریت ادمین</Text>
            <TouchableOpacity onPress={() => setAdmin(!user.isAdmin)} style={[styles.adminBtn, user.isAdmin ? styles.adminOn : styles.adminOff]}>
              <Text style={{ color: '#fff' }}>{user.isAdmin ? 'غیرفعال کردن ادمین' : 'فعال کردن ادمین'}</Text>
            </TouchableOpacity>
          </View>
        )}

        <Text style={styles.note}>توجه: حالت ادمین موقتی و محلی است و تنها برای مدیریت آزمایشی استفاده می‌شود.</Text>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  header: { padding: 16, borderBottomWidth: 1, borderBottomColor: '#eee' },
  title: { fontSize: 20, fontWeight: '700' },
  content: { padding: 16 },
  row: { marginBottom: 12 },
  section: { paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: '#f3f4f3' },
  sectionTitle: { fontWeight: '700', fontSize: 16, marginBottom: 6 },
  sectionText: { color: '#6b7280' },
  minBtn: { paddingVertical: 8, paddingHorizontal: 12, borderRadius: 8, borderWidth: 1, borderColor: '#e5e7eb' },
  button: {
    backgroundColor: '#ef4444',
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  buttonText: { color: '#fff', fontWeight: '700' },
  note: { marginTop: 12, color: '#999' },
  topUpInput: { borderWidth: 1, borderColor: '#e5e7eb', padding: 8, borderRadius: 8, width: 140 },
  topUpBtn: { backgroundColor: '#111827', padding: 8, borderRadius: 8, justifyContent: 'center' },
  adminBtn: { padding: 12, borderRadius: 8, alignItems: 'center' },
  adminOn: { backgroundColor: '#ef4444' },
  adminOff: { backgroundColor: '#111827' },

  walletCard: { backgroundColor: '#121212', padding: 16, borderRadius: 12, alignItems: 'center', marginTop: 12 },
  walletBalance: { color: '#fff', marginTop: 8, fontWeight: '700' },
  btn: { backgroundColor: '#6C5CE7', padding: 12, borderRadius: 8, alignItems: 'center' },
});