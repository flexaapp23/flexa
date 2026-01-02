import HStack from '@/app/components/ui/HStack';
import { useAuth } from '@/app/context/AuthContext';
import { getPostsForFeed, subscribeToPosts } from '@/app/services/feedService';
import CommentsModal from '@/components/CommentsModal';
import NewPostModal from '@/components/NewPostModal';
import PostCard from '@/components/PostCard';
import StoryStrip from '@/components/StoryStrip';
import FancyIcon from '@/components/ui/FancyIcon';
import { useRouter } from 'expo-router';
import React, { useCallback, useEffect, useState } from 'react';
import { FlatList, SafeAreaView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';

export default function FeedScreen() {
  const [search, setSearch] = useState('');
  const router = useRouter();
  const [posts, setPosts] = useState<any[]>([]);
  const [filtered, setFiltered] = useState<any[]>([]);
  const [showNew, setShowNew] = useState(false);
  const [showCommentsFor, setShowCommentsFor] = useState<string | null>(null);
  const { user } = useAuth();

  const reload = useCallback(async () => {
    const list = await getPostsForFeed();
    setPosts(list);
    setFiltered(list);
  }, []);

  useEffect(() => { reload(); }, [reload]);

  useEffect(() => {
    const unsub = subscribeToPosts(() => { reload(); });
    return unsub;
  }, [reload]);

  useEffect(() => {
    if (!search) return setFiltered(posts);
    const q = search.toLowerCase();
    setFiltered(posts.filter((p) => (p.content || '').toLowerCase().includes(q) || (p.username || '').toLowerCase().includes(q)));
  }, [search, posts]);

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <HStack spacing={8} style={{ alignItems: 'center', justifyContent: 'space-between' }}>
          <HStack spacing={8} style={{ alignItems: 'center' }}>
            <FancyIcon name="feed" size={34} bg="#6C5CE7" />
            <Text style={styles.title}>vibe</Text>
          </HStack>

          <View style={{ width: 120 }}>
            <TextInput placeholder="Search posts or users" placeholderTextColor="#9ca3af" value={search} onChangeText={setSearch} style={styles.search} />
          </View>
        </HStack>
      </View>

      <StoryStrip onPress={(id) => router.push(`/seller/${id}` as any)} />

      <FlatList
        data={filtered}
        keyExtractor={(i) => i.id}
        renderItem={({ item }) => {
          return <PostCard post={item} onPressAuthor={(id) => router.push(`/seller/${id}` as any)} onOpenComments={(postId) => setShowCommentsFor(postId)} onUpdated={() => reload()} />;
        }}
        contentContainerStyle={{ padding: 16 }}
      />

      <TouchableOpacity style={styles.fab} onPress={() => setShowNew(true)}>
        <Text style={{ color: '#fff', fontSize: 28 }}>+</Text>
      </TouchableOpacity>

      <NewPostModal visible={showNew} onClose={() => setShowNew(false)} onPosted={() => { reload(); }} />
      <CommentsModal visible={!!showCommentsFor} onClose={() => setShowCommentsFor(null)} postId={showCommentsFor} user={user} />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0b1220' },
  header: { padding: 16, borderBottomWidth: 1, borderBottomColor: '#111827' },
  title: { fontSize: 20, fontWeight: '700', color: '#fff' },
  search: { backgroundColor: '#111827', color: '#fff', padding: 8, borderRadius: 8 },
  fab: { position: 'absolute', right: 18, bottom: 36, backgroundColor: '#6C5CE7', width: 56, height: 56, borderRadius: 28, alignItems: 'center', justifyContent: 'center' }
});