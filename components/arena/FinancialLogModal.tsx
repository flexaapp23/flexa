import { listLedger } from '@/app/services/ledgerService';
import { LedgerEntry } from '@/app/types/ledger';
import React, { useEffect, useState } from 'react';
import { FlatList, Modal, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

export function FinancialLogModal({ visible, onClose }: { visible: boolean; onClose: () => void }) {
  const [entries, setEntries] = useState<LedgerEntry[]>([]);

  useEffect(() => {
    if (!visible) return;
    (async () => {
      const l = await listLedger();
      setEntries(l.slice().reverse());
    })();
  }, [visible]);

  return (
    <Modal visible={visible} animationType="slide" transparent={false}>
      <View style={styles.container}>
        <Text style={styles.heading}>لاگ‌های مالی (تراکنش‌ها)</Text>
        <FlatList
          data={entries}
          keyExtractor={(i) => i.id}
          renderItem={({ item }) => (
            <View style={styles.row}>
              <Text style={{ fontWeight: '700' }}>{item.type}</Text>
              <Text style={{ color: '#6b7280' }}>{item.timestamp}</Text>
              <Text numberOfLines={2} style={{ marginTop: 6 }}>{JSON.stringify(item.payload)}</Text>
              <Text style={{ color: '#9ca3af', marginTop: 6, fontSize: 12 }}>{item.hash}</Text>
            </View>
          )}
        />

        <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
          <Text style={{ color: '#fff' }}>بستن</Text>
        </TouchableOpacity>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16 },
  heading: { fontSize: 18, fontWeight: '800', marginBottom: 12 },
  row: { backgroundColor: '#fff', padding: 12, borderRadius: 8, marginBottom: 12 },
  closeBtn: { backgroundColor: '#111827', padding: 12, borderRadius: 8, alignItems: 'center' },
});