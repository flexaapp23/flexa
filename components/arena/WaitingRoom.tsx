import HStack from '@/app/components/ui/HStack';
import { useAuth } from '@/app/context/AuthContext';
import { listParticipants } from '@/app/services/registrationService';
import { Tournament } from '@/app/types/tournament';
import React, { useEffect, useState } from 'react';
import { FlatList, Modal, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

export function WaitingRoom({ visible, onClose, tournament, onEnterMatch }: {
  visible: boolean;
  onClose: () => void;
  tournament: Tournament;
  onEnterMatch: () => void;
}) {
  const [participants, setParticipants] = useState<{ id: string; name: string; userId: string }[]>([]);
  const { user } = useAuth();
  const [countdown, setCountdown] = useState<string>('—');

  useEffect(() => {
    if (!visible) return;
    (async () => {
      try {
        const list = await listParticipants(tournament.id);
        setParticipants(list as any);
      } catch (e) {
        console.warn(e);
      }
    })();

    // simple interval to update countdown
    const iv = setInterval(() => {
      const now = new Date();
      const start = new Date(tournament.startAt);
      const diff = Math.max(0, start.getTime() - now.getTime());
      const s = Math.ceil(diff / 1000);
      const mm = Math.floor(s / 60).toString().padStart(2, '0');
      const ss = (s % 60).toString().padStart(2, '0');
      setCountdown(`${mm}:${ss}`);
    }, 1000);
    return () => clearInterval(iv);
  }, [visible, tournament.startAt, tournament.id]);

  return (
    <Modal visible={visible} animationType="slide">
      <View style={styles.container}>
        <Text style={styles.heading}>{tournament.name} — Waiting Room</Text>
        <Text style={{ marginBottom: 8 }}>شروع در: {countdown}</Text>
        <Text style={{ fontWeight: '700', marginBottom: 8 }}>شرکت‌کنندگان ({participants.length})</Text>

        <FlatList
          data={participants}
          keyExtractor={(i) => i.id}
          renderItem={({ item }) => (
            <View style={styles.row}>
              <Text>{item.name}</Text>
              {user?.id === item.userId && <Text style={{ color: '#111', fontWeight: '700' }}>شما</Text>}
            </View>
          )}
        />

        <HStack spacing={8} style={{ marginTop: 12 }}>
          <TouchableOpacity onPress={onClose} style={[styles.btn, styles.cancel]}>
            <Text style={{ color: '#fff' }}>خروج</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={onEnterMatch} style={[styles.btn, styles.primary]}>
            <Text style={{ color: '#fff' }}>ورود به مسابقه</Text>
          </TouchableOpacity>
        </HStack>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16 },
  heading: { fontSize: 18, fontWeight: '800', marginBottom: 8 },
  row: { paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: '#eee', flexDirection: 'row', justifyContent: 'space-between' },
  btn: { padding: 12, borderRadius: 8, minWidth: 120, alignItems: 'center' },
  primary: { backgroundColor: '#111827' },
  cancel: { backgroundColor: '#ef4444' },
});