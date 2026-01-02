import { useAuth } from '@/app/context/AuthContext';
import { createDispute, Dispute, listDisputes } from '@/app/services/disputeService';
import React, { useEffect, useState } from 'react';
import { Alert, FlatList, Modal, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';

export function DisputeModal({ visible, onClose, tournamentId }: { visible: boolean; onClose: () => void; tournamentId?: string }) {
  const { user } = useAuth();
  const [disputes, setDisputes] = useState<Dispute[]>([]);
  const [reason, setReason] = useState('');

  async function refresh() {
    const list = await listDisputes();
    setDisputes(list);
  }

  useEffect(() => {
    if (!visible) return;
    refresh();
  }, [visible]);

  async function submit() {
    if (!user) return Alert.alert('لطفا وارد شوید');
    if (!tournamentId) return Alert.alert('شناسه تورنومنت مشخص نیست');
    try {
      await createDispute('tournament', tournamentId, reason, user.id);
      setReason('');
      await refresh();
      Alert.alert('شکایت ثبت شد');
    } catch (e) {
      Alert.alert('خطا', (e as Error).message);
    }
  }

  return (
    <Modal visible={visible} animationType="slide" transparent={false}>
      <View style={styles.container}>
        <Text style={styles.heading}>شکایات</Text>

        <TextInput placeholder="شرح مشکل" value={reason} onChangeText={setReason} style={styles.input} />
        <TouchableOpacity onPress={submit} style={styles.btn}>
          <Text style={{ color: '#fff' }}>ثبت شکایت</Text>
        </TouchableOpacity>

        <FlatList data={disputes} keyExtractor={(i) => i.id} renderItem={({ item }) => (
          <View style={styles.row}>
            <Text style={{ fontWeight: '700' }}>{item.entityType} — {item.entityId}</Text>
            <Text>{item.reason}</Text>
            <Text style={{ color: '#6b7280' }}>{item.status}</Text>
          </View>
        )} />

        <TouchableOpacity onPress={onClose} style={styles.closeBtn}><Text style={{ color: '#fff' }}>بستن</Text></TouchableOpacity>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16 },
  heading: { fontSize: 18, fontWeight: '800', marginBottom: 12 },
  input: { borderWidth: 1, borderColor: '#e5e7eb', padding: 8, borderRadius: 8, marginBottom: 8 },
  btn: { backgroundColor: '#111827', padding: 12, borderRadius: 8, marginBottom: 12, alignItems: 'center' },
  row: { backgroundColor: '#fff', padding: 12, borderRadius: 8, marginBottom: 12 },
  closeBtn: { backgroundColor: '#ef4444', padding: 12, borderRadius: 8, alignItems: 'center' },
});