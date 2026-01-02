import { addComment } from '@/app/services/feedService';
import supabase from '@/app/services/supabase';
import React, { useEffect, useState } from 'react';
import { FlatList, Modal, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';

type Props = { visible: boolean; onClose: () => void; postId: string | null; user?: any };

export default function CommentsModal({ visible, onClose, postId, user }: Props) {
  const [text, setText] = useState('');
  const [comments, setComments] = useState<any[]>([]);

  useEffect(() => {
    let mounted = true;
    (async () => {
      if (!postId) return;
      if (!supabase) return setComments([]);
      const { data } = await supabase.from('comments').select('*').eq('post_id', postId).order('created_at', { ascending: true });
      if (!mounted) return;
      setComments(data ?? []);
    })();
    return () => { mounted = false; };
  }, [postId]);

  const doComment = async () => {
    if (!user || !postId || !text) return;
    await addComment(postId, user.id, user.name ?? 'User', text);
    setText('');
    // reload list
    const { data } = await supabase.from('comments').select('*').eq('post_id', postId).order('created_at', { ascending: true });
    setComments(data ?? []);
  };

  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose}>
      <View style={styles.container}>
        <Text style={styles.title}>Comments</Text>
        <FlatList data={comments} keyExtractor={(c) => c.id} renderItem={({ item }) => (
          <View style={styles.comment}><Text style={styles.author}>{item.username}</Text><Text style={styles.content}>{item.content}</Text></View>
        )} />
        <View style={styles.inputRow}>
          <TextInput value={text} onChangeText={setText} placeholder="Write a comment" style={styles.input} />
          <TouchableOpacity onPress={doComment} style={styles.btn}><Text style={{ color: '#fff' }}>Send</Text></TouchableOpacity>
        </View>
        <TouchableOpacity onPress={onClose} style={[styles.btn, { marginTop: 12, backgroundColor: '#6b7280' }]}><Text style={{ color: '#fff' }}>Close</Text></TouchableOpacity>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0b1220', padding: 16 },
  title: { color: '#fff', fontWeight: '700', fontSize: 18, marginBottom: 8 },
  comment: { padding: 8, backgroundColor: '#111827', borderRadius: 8, marginBottom: 8 },
  author: { color: '#fff', fontWeight: '700' },
  content: { color: '#e5e7eb' },
  inputRow: { flexDirection: 'row', marginTop: 8, alignItems: 'center' },
  input: { flex: 1, backgroundColor: '#111827', padding: 8, borderRadius: 8, color: '#fff' },
  btn: { backgroundColor: '#6C5CE7', padding: 10, marginLeft: 8, borderRadius: 8 }
});