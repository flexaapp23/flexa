import HStack from '@/app/components/ui/HStack';
import { toggleLike } from '@/app/services/feedService';
import { ensureUser, getUser } from '@/app/services/userService';
import { Post } from '@/app/types/post';
import GlassCard from '@/components/ui/GlassCard';
import React, { useEffect, useState } from 'react';
import { Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

type Props = {
  post: any;
  onPressAuthor?: (userId: string) => void;
  onOpenComments?: (postId: string) => void;
  onUpdated?: (p: Post) => void;
};

export default function PostCard({ post, onPressAuthor, onOpenComments, onUpdated }: Props) {
  const [author, setAuthor] = useState<any>(null);
  const [likes, setLikes] = useState<number>(Array.isArray(post?.likes) ? post.likes.length : (post.likes ?? 0));

  useEffect(() => {
    let mounted = true;
    (async () => {
      const u = await getUser(post.user_id ?? post.authorId);
      if (u) {
        if (!mounted) return;
        setAuthor(u);
      } else {
        const created = await ensureUser(post.user_id ?? post.authorId);
        if (!mounted) return;
        setAuthor(created);
      }
    })();
    return () => { mounted = false; };
  }, [post.user_id, post.authorId]);

  const timeAgo = (iso?: string) => {
    if (!iso) return '';
    const d = new Date(iso);
    const diff = Math.floor((Date.now() - d.getTime()) / 1000);
    if (diff < 60) return `${diff}s`;
    if (diff < 3600) return `${Math.floor(diff / 60)}m`;
    if (diff < 3600 * 24) return `${Math.floor(diff / 3600)}h`;
    return `${Math.floor(diff / (3600 * 24))}d`;
  };

  const handleLike = async () => {
    const updated = await toggleLike(post.id, (post.user_id ?? post.authorId));
    if (!updated) return;
    setLikes(Array.isArray(updated.likes) ? updated.likes.length : (updated.likes ?? 0));
    onUpdated && onUpdated(updated as any);
  };

  return (
    <GlassCard style={styles.card}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => onPressAuthor?.(post.user_id ?? post.authorId)} style={styles.avatarWrapper}>
          {author && author.name ? (
            <View style={styles.avatarCircle}>
              <Text style={styles.avatarText}>{String(author.name).charAt(0)}</Text>
            </View>
          ) : (
            <View style={styles.avatarCircle}><Text style={styles.avatarText}>?</Text></View>
          )}
        </TouchableOpacity>

        <View style={{ flex: 1 }}>
          <HStack spacing={8}>
            <Text style={styles.authorName}>{author ? author.name : (post.username ?? 'ناشناس')}</Text>
            {(post as any).suspicious ? <Text style={{ color: '#f97316' }}>⚠️</Text> : null}
          </HStack>
          <Text style={styles.timestamp}>{timeAgo(post.created_at ?? post.createdAt)}</Text>
        </View>

        <View style={{ alignItems: 'flex-end' }}>
          <Text style={{ color: '#6b7280' }}>#{String(post.id).substring(0, 6)}</Text>
        </View>
      </View>

      <View style={{ marginTop: 8 }}>
        <Text style={styles.content}>{post.content}</Text>
        {post.image_url ? <Image source={{ uri: post.image_url }} style={styles.media} /> : null}
      </View>

      <View style={styles.footer}>
        <HStack spacing={12}>
          <TouchableOpacity onPress={handleLike} style={styles.actionBtn}>
            <Text style={styles.actionText}>❤ {likes}</Text>
          </TouchableOpacity>

          <TouchableOpacity onPress={() => onOpenComments?.(post.id)} style={styles.actionBtn}>
            <Text style={styles.actionText}>💬 {post.comments_count ?? '-'}</Text>
          </TouchableOpacity>
        </HStack>

        <View />
      </View>
    </GlassCard>
  );
}

const styles = StyleSheet.create({
  card: { padding: 12, marginVertical: 8, backgroundColor: '#111827', borderRadius: 12 },
  header: { flexDirection: 'row', alignItems: 'center' },
  avatarWrapper: { marginRight: 8 },
  avatarCircle: { width: 44, height: 44, borderRadius: 22, backgroundColor: '#374151', alignItems: 'center', justifyContent: 'center' },
  avatarText: { fontWeight: '700', color: '#fff' },
  authorName: { fontWeight: '700', color: '#fff' },
  timestamp: { color: '#9ca3af', fontSize: 12 },
  content: { marginTop: 6, color: '#e5e7eb' },
  media: { marginTop: 8, height: 200, borderRadius: 8, width: '100%' },
  footer: { marginTop: 12, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  actionBtn: { flexDirection: 'row', alignItems: 'center' },
  actionText: { color: '#fff', marginLeft: 6 }
});
