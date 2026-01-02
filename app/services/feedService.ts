import { Post } from '@/app/types/post';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { v4 as uuidv4 } from 'uuid';
import supabase from './supabase';

const KEY = 'flexa:posts';

async function loadLocal(): Promise<Post[]> {
  try {
    const raw = await AsyncStorage.getItem(KEY);
    if (!raw) return [];
    return JSON.parse(raw) as Post[];
  } catch (e) {
    console.warn('posts:load failed', e);
    return [];
  }
}

async function saveLocal(list: Post[]) {
  try {
    await AsyncStorage.setItem(KEY, JSON.stringify(list));
  } catch (e) {
    console.warn('posts:save failed', e);
  }
}

function hasSupabase() {
  return Boolean(process.env.EXPO_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL);
}

export async function createPost(authorId: string, content: string, imageUrl?: string) {
  if (!hasSupabase()) {
    const list = await loadLocal();
    const p: Post = { id: uuidv4(), authorId, content, createdAt: new Date().toISOString(), likes: 0 };
    if (imageUrl) (p as any).image_url = imageUrl;
    list.unshift(p);
    await saveLocal(list);
    return p;
  }

  const { data, error } = await supabase
    .from('posts')
    .insert([{ user_id: authorId, username: '', content, image_url: imageUrl }])
    .select()
    .single();

  if (error) throw error;
  return data as Post;
}

export async function getPostsForFeed(options?: { followingIds?: string[]; limit?: number }) {
  if (!hasSupabase()) return await (await loadLocal()).slice(0, options?.limit ?? 100);

  let query = supabase.from('posts').select('*').order('created_at', { ascending: false });
  if (options?.limit) query = query.range(0, options.limit - 1);
  const { data, error } = await query;
  if (error) throw error;
  return (data ?? []) as Post[];
}

export async function listPosts() {
  return await getPostsForFeed();
}

export async function clearPosts() {
  if (!hasSupabase()) return await saveLocal([]);
  const { error } = await supabase.from('posts').delete().neq('id', '');
  if (error) console.warn(error);
}

export async function toggleLike(postId: string, userId: string) {
  if (!hasSupabase()) return null;
  // read current likes array
  const { data: post, error: fetchErr } = await supabase.from('posts').select('likes').eq('id', postId).single();
  if (fetchErr) throw fetchErr;
  const likes: string[] = post?.likes ?? [];
  const has = likes.includes(userId);
  const next = has ? likes.filter((x) => x !== userId) : [...likes, userId];
  const { data, error } = await supabase.from('posts').update({ likes: next }).eq('id', postId).select().single();
  if (error) throw error;
  return data as Post;
}

export async function addComment(postId: string, userId: string, username: string, content: string) {
  if (!hasSupabase()) {
    const list = await loadLocal();
    const post = list.find((p) => p.id === postId);
    if (!post) throw new Error('not found');
    // comments not stored locally in this simple fallback
    return null;
  }

  const { data, error } = await supabase.from('comments').insert([{ post_id: postId, user_id: userId, username, content }]).select().single();
  if (error) throw error;
  return data;
}

export function subscribeToPosts(cb: (event: any) => void) {
  if (!hasSupabase()) return () => {};
  const chan = (supabase as any)
    .channel('public:posts')
    .on('postgres_changes', { event: '*', schema: 'public', table: 'posts' }, (payload: any) => cb(payload))
    .subscribe();
  return () => { try { (supabase as any).removeChannel(chan); } catch (e) { } };
}

export function subscribeToComments(cb: (event: any) => void) {
  if (!hasSupabase()) return () => {};
  const chan = (supabase as any)
    .channel('public:comments')
    .on('postgres_changes', { event: '*', schema: 'public', table: 'comments' }, (payload: any) => cb(payload))
    .subscribe();
  return () => { try { (supabase as any).removeChannel(chan); } catch (e) { } };
}
