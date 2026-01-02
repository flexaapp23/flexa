import supabase from '@/app/services/supabase';
import React, { useState } from 'react';
import { Button, StyleSheet, TextInput, View } from 'react-native';

export default function ChatInput({ roomId, userId, onSent }: { roomId: number; userId: string | number; onSent?: () => void }) {
  const [text, setText] = useState('');

  const send = async () => {
    if (!text.trim()) return;
    await supabase.from('messages').insert([{ room_id: roomId, user_id: userId, content: text }]);
    setText('');
    onSent?.();
  };

  return (
    <View style={styles.container}>
      <TextInput value={text} onChangeText={setText} style={styles.input} placeholder="پیام..." />
      <Button title="Send" onPress={send} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flexDirection: 'row', padding: 8 },
  input: { flex: 1, borderWidth: 1, borderColor: '#ddd', padding: 8, marginRight: 8 },
});
