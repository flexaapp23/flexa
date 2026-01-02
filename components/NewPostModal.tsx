import { useAuth } from '@/app/context/AuthContext';
import { createPost } from '@/app/services/feedService';
import supabase from '@/app/services/supabase';
import * as ImagePicker from 'expo-image-picker';
import React, { useState } from 'react';
import { Image, Modal, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';

type Props = { visible: boolean; onClose: () => void; onPosted?: () => void };

export default function NewPostModal({ visible, onClose, onPosted }: Props) {
  const { user } = useAuth();
  const [content, setContent] = useState('');
  const [image, setImage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const pickImage = async () => {
    const r = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ImagePicker.MediaTypeOptions.All });
    // handle api differences between SDKs
    const uri = (r as any)?.uri ?? (Array.isArray((r as any)?.assets) ? (r as any).assets[0]?.uri : undefined);
    const canceled = (r as any)?.cancelled ?? (r as any)?.canceled ?? false;
    if (!canceled && uri) setImage(uri as string);
  };

  const uploadImage = async (uri: string) => {
    try {
      const blob = await (await fetch(uri)).blob();
      const name = `post_${Date.now()}`;
      const { data, error } = await supabase.storage.from('posts').upload(name, blob);
      if (error) throw error;
      const url = supabase.storage.from('posts').getPublicUrl(name).data.publicUrl;
      return url;
    } catch (e) {
      console.warn('upload failed', e);
      return uri;
    }
  };

  const doPost = async () => {
    if (!user) return;
    setLoading(true);
    try {
      let uploaded: string | undefined;
      if (image) uploaded = await uploadImage(image);
      await createPost(user.id, content, uploaded);
      setContent(''); setImage(null);
      onPosted && onPosted();
      onClose();
    } catch (e) { console.warn(e); }
    setLoading(false);
  };

  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose}>
      <View style={styles.container}>
        <Text style={styles.title}>New Post</Text>
        <TextInput placeholder="What's on your mind?" value={content} onChangeText={setContent} style={styles.input} multiline />
        <View style={{ flexDirection: 'row', gap: 8 }}>
          <TouchableOpacity onPress={pickImage} style={styles.btn}><Text style={{ color: '#fff' }}>Pick image/video</Text></TouchableOpacity>
          {image ? <Image source={{ uri: image }} style={{ width: 80, height: 80, borderRadius: 8 }} /> : null}
        </View>
        <View style={{ flexDirection: 'row', marginTop: 12 }}>
          <TouchableOpacity onPress={onClose} style={[styles.btn, { backgroundColor: '#6b7280', marginRight: 8 }]}><Text style={{ color: '#fff' }}>Cancel</Text></TouchableOpacity>
          <TouchableOpacity onPress={doPost} style={styles.btn}><Text style={{ color: '#fff' }}>{loading ? 'Posting...' : 'Post'}</Text></TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0f172a', padding: 16 },
  title: { color: '#fff', fontSize: 20, fontWeight: '700' },
  input: { marginTop: 12, backgroundColor: '#111827', color: '#fff', padding: 12, borderRadius: 8, minHeight: 100 },
  btn: { backgroundColor: '#6C5CE7', padding: 12, borderRadius: 8, alignItems: 'center', justifyContent: 'center' }
});