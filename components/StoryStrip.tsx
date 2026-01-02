import { ensureUser, listUsers } from '@/app/services/userService';
import React, { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

type Props = {
  userIds?: string[];
  onPress?: (userId: string) => void;
  limit?: number;
};

export default function StoryStrip({ userIds, onPress, limit = 20 }: Props) {
  const [users, setUsers] = useState<any[]>([]);

  useEffect(() => {
    let mounted = true;
    (async () => {
      const all = await listUsers();
      let selected = all;
      // if there are no users, create a few sample users
      if (all.length === 0) {
        await ensureUser('alice', 'Alice');
        await ensureUser('bob', 'Bob');
        await ensureUser('carol', 'Carol');
        selected = await listUsers();
      }
      if (userIds && userIds.length > 0) {
        selected = selected.filter((u) => userIds.includes(u.id));
      }
      if (!mounted) return;
      setUsers(selected.slice(0, limit));
    })();
    return () => { mounted = false; };
  }, [userIds, limit]);

  return (
    <View style={styles.container}>
      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
        {users.map((u) => (
          <TouchableOpacity key={u.id} style={styles.item} onPress={() => onPress?.(u.id)}>
            <View style={styles.avatar}><Text style={{ fontWeight: '700' }}>{String(u.name).charAt(0)}</Text></View>
            <Text numberOfLines={1} style={styles.name}>{u.name}</Text>
          </TouchableOpacity>
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { paddingVertical: 8, paddingLeft: 12 },
  item: { width: 72, alignItems: 'center', marginRight: 12 },
  avatar: { width: 56, height: 56, borderRadius: 28, backgroundColor: '#f3f4f6', alignItems: 'center', justifyContent: 'center' },
  name: { marginTop: 6, fontSize: 12, maxWidth: 68, textAlign: 'center' }
});
