import FancyIcon from '@/components/ui/FancyIcon';
import React from 'react';
import { FlatList, StyleSheet, Text, View } from 'react-native';

function isAIBot(item: any) {
  // Heuristics to detect AI/system messages; adapt as needed
  return item?.user_id === 'ai' || item?.user_role === 'bot' || item?.isAI || String(item?.user_id).toLowerCase().includes('bot') || String(item?.user_name || '').toLowerCase() === 'ai';
}

export default function MessageList({ messages }: { messages: any[] }) {
  return (
    <FlatList
      data={messages}
      keyExtractor={(item) => String(item.id)}
      renderItem={({ item }) => (
        <View style={styles.messageRow}>
          <View style={styles.avatarWrapper}>
            {isAIBot(item) ? (
              <FancyIcon name="ai" size={48} bg="#06b6d4" />
            ) : (
              <View style={styles.avatarDefault}>
                <Text style={styles.avatarText}>{String(item.user_id).slice(0, 2).toUpperCase()}</Text>
              </View>
            )}
          </View>

          <View style={styles.messageBody}>
            <Text style={styles.username}>{item.user_name ?? String(item.user_id).slice(0, 6)}</Text>
            <Text style={styles.text}>{item.content}</Text>
          </View>
        </View>
      )}
    />
  );
}

const styles = StyleSheet.create({
  messageRow: { padding: 8, flexDirection: 'row', gap: 8, alignItems: 'flex-start' },
  avatarWrapper: { width: 56, alignItems: 'center', justifyContent: 'center' },
  avatarDefault: { width: 48, height: 48, borderRadius: 8, backgroundColor: '#e5e7eb', alignItems: 'center', justifyContent: 'center' },
  avatarText: { color: '#111827', fontWeight: '700' },
  messageBody: { flex: 1 },
  username: { fontWeight: '700', marginBottom: 4 },
  text: { flex: 1 },
});
