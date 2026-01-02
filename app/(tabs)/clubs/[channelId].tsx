import { client } from '@/app/services/streamClient';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, SafeAreaView, StyleSheet, Text } from 'react-native';
import { Channel, MessageInput, MessageList } from 'stream-chat-react-native';

export default function ChannelScreen() {
  const params: any = (require('expo-router') as any).useLocalSearchParams?.() ?? {};
  const channelId = params.channelId;
  const [channel, setChannel] = useState<any | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        if (!channelId) throw new Error('No channel id');
        const ch = client.channel('messaging', channelId as string);
        await ch.watch();
        if (!mounted) return;
        setChannel(ch);
      } catch (e: any) {
        setError(String(e?.message ?? e));
      } finally {
        if (mounted) setLoading(false);
      }
    })();
    return () => { mounted = false; };
  }, [channelId]);

  if (loading) return <SafeAreaView style={styles.container}><ActivityIndicator color="#6C5CE7" /></SafeAreaView>;
  if (error) return <SafeAreaView style={styles.container}><Text style={{ color: '#fff' }}>{error}</Text></SafeAreaView>;
  if (!channel) return null;

  return (
    <SafeAreaView style={styles.container}>
      <Channel channel={channel}>
        <MessageList />
        <MessageInput />
      </Channel>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({ container: { flex: 1, backgroundColor: '#000' } });