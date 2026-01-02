import HStack from '@/app/components/ui/HStack';
import { clearPosts, createPost, getPostsForFeed } from '@/app/services/feedService';
import { ensureUser, listUsers, setVerifiedSeller, updateUserSkill } from '@/app/services/userService';
import PostCard from '@/components/PostCard';
import StoryStrip from '@/components/StoryStrip';
import FancyIcon from '@/components/ui/FancyIcon';
import GradientButton from '@/components/ui/GradientButton';
import { useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { Alert, FlatList, SafeAreaView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

export default function FeedScreen() {
  const [filter, setFilter] = useState<'following' | 'all'>('following');
  const router = useRouter();
  const [posts, setPosts] = useState<any[]>([]);
  const [users, setUsers] = useState<any[]>([]);

  const reload = React.useCallback(async () => {
    const u = await listUsers();
    setUsers(u);
    const list = await getPostsForFeed({ followingIds: filter === 'following' ? [] : [] });
    setPosts(list);
  }, [filter]);

  useEffect(() => { reload(); }, [reload]);


  const seed = async () => {
    // create sample users and posts
    try {
      const a = await ensureUser('alice', 'Alice');
      const b = await ensureUser('bob', 'Bob');
      const c = await ensureUser('carol', 'Carol');

      await setVerifiedSeller(b.id, true);
      await updateUserSkill(a.id, 300); // Pro
      await updateUserSkill(c.id, 60); // Novice

      await createPost(a.id, 'پست آموزشی جدید درباره بازی X');
      await createPost(b.id, 'آگهی فروش آیتم محدود');
      await createPost(c.id, 'راهبرد جدید برای مود رقابتی');

      Alert.alert('نمونه اضافه شد');
      await reload();
    } catch (e) { console.warn(e); }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <HStack spacing={8} style={{ alignItems: 'center', justifyContent: 'space-between' }}>
          <HStack spacing={8} style={{ alignItems: 'center' }}>
            <FancyIcon name="feed" size={38} bg="#0ea5e9" />
            <Text style={styles.title}>vibe</Text>
          </HStack>

          <GradientButton title="Continue" onPress={() => alert('Continue pressed')} />
        </HStack>

        <HStack spacing={8}>
          <TouchableOpacity onPress={() => setFilter('following')} style={[styles.filterBtn, filter === 'following' && styles.filterActive]}>
            <Text>Following</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={() => setFilter('all')} style={[styles.filterBtn, filter === 'all' && styles.filterActive]}>
            <Text>All</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={seed} style={styles.seedBtn}><Text style={{ color: '#fff' }}>Seed</Text></TouchableOpacity>
        </HStack>
      </View>

      <StoryStrip onPress={(id) => router.push(`/seller/${id}` as any)} />

      <FlatList
        data={posts}
        keyExtractor={(i) => i.id}
        renderItem={({ item }) => {
          return <PostCard post={item} onPressAuthor={(id) => router.push(`/seller/${id}` as any)} onUpdated={async () => { await reload(); }} />;
        }}
      />

      <View style={{ padding: 16 }}>
        <TouchableOpacity onPress={async () => { await clearPosts(); await reload(); }} style={[styles.seedBtn, { backgroundColor: '#ef4444' }]}>
          <Text style={{ color: '#fff' }}>پاک کردن پست‌ها</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  header: { padding: 16, borderBottomWidth: 1, borderBottomColor: '#eee', flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  title: { fontSize: 20, fontWeight: '700' },
  subtitle: { color: '#666', marginTop: 4 },
  placeholder: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  filterBtn: { padding: 8, borderRadius: 8, backgroundColor: '#f3f4f6' },
  filterActive: { backgroundColor: '#111827' },
  seedBtn: { backgroundColor: '#111827', padding: 8, borderRadius: 8 },
  postCard: { padding: 0, marginVertical: 8 },
  followBtn: { padding: 6, borderRadius: 6, borderWidth: 1, borderColor: '#e5e7eb' },
});