import HStack from '@/app/components/ui/HStack';
import { listParticipants, Participant } from '@/app/services/registrationService';
import { recordResults, ResultRow } from '@/app/services/resultsService';
import React, { useCallback, useEffect, useState } from 'react';
import { FlatList, Modal, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';

export function ResultRecorder({
  visible,
  onClose,
  tournamentId,
  onDone,
}: {
  visible: boolean;
  onClose: () => void;
  tournamentId: string;
  onDone?: () => void;
}) {
  const [list, setList] = useState<Participant[]>([]);
  const [rows, setRows] = useState<Record<string, ResultRow>>({});

  const load = useCallback(async () => {
    const l = await listParticipants(tournamentId);
    setList(l);
    const initial: Record<string, ResultRow> = {};
    for (const p of l) initial[p.userId] = { userId: p.userId, rank: 0, prizeRial: 0 };
    setRows(initial);
  }, [tournamentId]);

  useEffect(() => {
    if (!visible) return;
    load();
  }, [visible, load]);

  function setRank(userId: string, rank: number) {
    setRows((r) => ({ ...r, [userId]: { ...(r[userId] ?? ({} as ResultRow)), userId, rank } }));
  }

  function setPrize(userId: string, prize: number) {
    setRows((r) => ({ ...r, [userId]: { ...(r[userId] ?? ({} as ResultRow)), userId, prizeRial: prize } }));
  }

  async function submit() {
    const payload = Object.values(rows).filter((r) => r.rank > 0);
    await recordResults(tournamentId, payload);
    onDone?.();
    onClose();
  }

  return (
    <Modal visible={visible} animationType="slide" transparent={false}>
      <View style={styles.container}>
        <Text style={styles.heading}>ثبت نتایج</Text>

        <FlatList
          data={list}
          keyExtractor={(i) => i.id}
          renderItem={({ item }) => (
            <View style={styles.row}>
              <Text style={{ flex: 1 }}>{item.name}</Text>
              <TextInput placeholder="رتبه" keyboardType="numeric" style={styles.smallInput} onChangeText={(t) => setRank(item.userId, Number(t) || 0)} />
              <TextInput placeholder="جایزه" keyboardType="numeric" style={styles.smallInput} onChangeText={(t) => setPrize(item.userId, Number(t) || 0)} />
            </View>
          )}
        />

        <HStack spacing={8}>
          <TouchableOpacity onPress={onClose} style={[styles.btn, styles.cancelBtn]}>
            <Text>انصراف</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={submit} style={[styles.btn, styles.primaryBtn]}>
            <Text style={{ color: '#fff' }}>ثبت</Text>
          </TouchableOpacity>
        </HStack>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16 },
  heading: { fontSize: 18, fontWeight: '800', marginBottom: 12 },
  row: { flexDirection: 'row', alignItems: 'center', paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: '#eee' },
  smallInput: { width: 80, borderWidth: 1, borderColor: '#e5e7eb', padding: 6, borderRadius: 8, marginLeft: 8 },
  btn: { padding: 12, borderRadius: 8, minWidth: 120, alignItems: 'center' },
  cancelBtn: { backgroundColor: '#f3f4f6' },
  primaryBtn: { backgroundColor: '#111827' },
});