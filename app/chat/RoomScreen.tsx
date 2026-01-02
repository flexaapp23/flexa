import HStack from '@/app/components/ui/HStack';
import supabase from '@/app/services/supabase';
import FancyIcon from '@/components/ui/FancyIcon';
import React, { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import ChatInput from './ChatInput';
import MessageList from './MessageList';

export default function RoomScreen({ params }: { params: { roomId: string } }) {
  const roomId = Number(params.roomId);
  const [messages, setMessages] = useState<any[]>([]);
  const [user, setUser] = useState<any>(null);
  const userId = user?.id ?? 'anonymous';

  useEffect(() => {
    (async () => {
      try {
        const { data } = await supabase.auth.getSession();
        const u = data?.session?.user ?? null;
        setUser(u);
      } catch (e) {
        // ignore
      }
    })();
  }, []);

  useEffect(() => {
    let sub: any;
    (async () => {
      const { data } = await supabase.from('messages').select('*').eq('room_id', roomId).order('created_at', { ascending: true });
      setMessages(data || []);
      sub = supabase
        .channel(`room:${roomId}`)
        .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'messages', filter: `room_id=eq.${roomId}` }, (payload) => {
          setMessages((prev) => [...prev, payload.new]);
        })
        .subscribe();
    })();

    return () => {
      if (sub) supabase.removeChannel(sub);
    };
  }, [roomId]);

  return (
    <View style={styles.container}>
      <HStack spacing={8} style={{ alignItems: 'center', marginBottom: 8 }}>
        <FancyIcon name="chat" size={34} bg="#60a5fa" />
        <Text style={styles.header}>Room {roomId}</Text>
      </HStack>
      <MessageList messages={messages} />
      <ChatInput roomId={roomId} userId={userId} onSent={() => {}} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 8 },
  header: { fontSize: 18, fontWeight: 'bold', marginBottom: 8 },
});
