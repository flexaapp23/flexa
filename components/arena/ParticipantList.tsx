import { listParticipants, Participant, unregisterParticipant } from '@/app/services/registrationService';
import React, { useEffect, useState, useCallback } from 'react';
import { FlatList, Modal, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

export function ParticipantList({
  visible,
  onClose,
  tournamentId,
  onKick,
}: {
  visible: boolean;
  onClose: () => void;
  tournamentId: string;
  onKick?: (userId: string) => Promise<void>;
}) {
  const [list, setList] = useState<Participant[]>([]);

  const load = useCallback(async () => {
    const l = await listParticipants(tournamentId);
    setList(l);
  }, [tournamentId]);

  useEffect(() => {
    if (!visible) return;
    load();
  }, [visible, load]);

  async function kick(userId: string) {
    if (onKick) await onKick(userId);
    await unregisterParticipant(tournamentId, userId);
    await load();
  }

  return (
    <Modal visible={visible} animationType="slide" transparent={false}>
      <View style={styles.container}>
        <Text style={styles.heading}>شرکت‌کنندگان</Text>

        <FlatList
          data={list}
          keyExtractor={(i) => i.id}
          renderItem={({ item }) => (
            <View style={styles.row}>
              <Text>{item.name}</Text>
              <TouchableOpacity onPress={() => kick(item.userId)}>
                <Text style={{ color: '#ef4444' }}>حذف</Text>
              </TouchableOpacity>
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
  row: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: '#eee' },
  closeBtn: { backgroundColor: '#111827', padding: 12, borderRadius: 8, marginTop: 12, alignItems: 'center' },
});