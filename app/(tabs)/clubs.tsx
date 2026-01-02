import { useAuth } from '@/app/context/AuthContext';
import { client, connectUserDev } from '@/app/services/streamClient';
import { useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, SafeAreaView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { ChannelList, Chat, type Channel } from 'stream-chat-react-native';

export default function ClubsScreen() {
  const { user } = useAuth();
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const userId = user?.id ?? `guest-${Math.random().toString(36).slice(2, 8)}`;

  useEffect(() => {
    let mounted = true;
    (async () => {
      setLoading(true);
      try {
        await connectUserDev(userId, user?.name ?? 'Guest');
        if (!mounted) return;
        setError(null);
      } catch (e: any) {
        setError(String(e?.message ?? e));
      } finally {
        if (mounted) setLoading(false);
      }
    })();
    return () => { mounted = false; };
  }, [userId]);

  if (loading) return (
    <SafeAreaView style={styles.container}><ActivityIndicator color="#6C5CE7" /></SafeAreaView>
  );

  if (error) return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}><Text style={styles.title}>Clubs</Text></View>
      <View style={{ padding: 16 }}>
        <Text style={{ color: '#fff', marginBottom: 12 }}>خطا در اتصال به سرویس چت: {error}</Text>
        <TouchableOpacity onPress={() => { setLoading(true); setError(null); connectUserDev(userId, user?.name ?? 'Guest').then(() => setLoading(false)).catch((e) => { setError(String(e)); setLoading(false); }); }} style={styles.button}>
          <Text style={{ color: '#fff' }}>تلاش دوباره</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );

  const filters = { type: 'messaging' } as any;

  return (
    <SafeAreaView style={styles.container}>
      <Chat client={client}>
        <ChannelList
          filters={filters}
          sort={{ last_message_at: -1 }}
          Preview={() => null}
          onSelect={(channel: Channel) => {
            // navigate to channel view
            router.push(`/clubs/${channel.id}`);
          }}
        />
      </Chat>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#121212' },
  header: { padding: 16 },
  title: { fontSize: 20, color: '#fff', fontWeight: '700' },
  button: { backgroundColor: '#6C5CE7', padding: 12, borderRadius: 8, alignItems: 'center' },
});
