import { GameType, Tournament, TournamentMode, TournamentStatus } from '@/app/types/tournament';
import { GAMES, MODES, STATUSES } from '@/constants/arena';
import React, { useState } from 'react';
import { Modal, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';

export function TournamentFormModal({
  visible,
  onClose,
  onCreate,
}: {
  visible: boolean;
  onClose: () => void;
  onCreate: (t: Omit<Tournament, 'id' | 'createdAt'>) => Promise<void> | void;
}) {
  const [name, setName] = useState('');
  const [game, setGame] = useState<GameType>(GAMES[0]);
  const [mode, setMode] = useState<TournamentMode>(MODES[0]);
  const [date, setDate] = useState(''); // yyyy-mm-dd
  const [time, setTime] = useState(''); // HH:MM
  const [capacity, setCapacity] = useState('100');
  const [entryFee, setEntryFee] = useState('0');
  const [prize, setPrize] = useState('0');
  const [status, setStatus] = useState<TournamentStatus>(STATUSES[0]);

  function reset() {
    setName('');
    setGame(GAMES[0]);
    setMode(MODES[0]);
    setDate('');
    setTime('');
    setCapacity('100');
    setEntryFee('0');
    setPrize('0');
    setStatus(STATUSES[0]);
  }

  async function submit() {
    // basic validation
    if (!name || !date || !time) return;
    const startAt = new Date(`${date}T${time}:00`).toISOString();
    await onCreate({
      name,
      game,
      mode,
      startAt,
      capacity: Number(capacity) || 0,
      entryFeeRial: Number(entryFee) || 0,
      prizeRial: Number(prize) || 0,
      status,
    });
    reset();
    onClose();
  }

  return (
    <Modal visible={visible} animationType="slide" transparent={true}>
      <View style={styles.backdrop}>
        <View style={styles.sheet}>
          <ScrollView>
            <Text style={styles.heading}>ساخت تورنومنت جدید</Text>

            <Text style={styles.label}>اسم رویداد</Text>
            <TextInput value={name} onChangeText={setName} style={styles.input} placeholder="مثال: جام زمستان" />

            <Text style={styles.label}>بازی</Text>
            <View style={styles.pickerRow}>
              {GAMES.map((g) => (
                <TouchableOpacity key={g} onPress={() => setGame(g)} style={[styles.choice, game === g && styles.choiceActive]}>
                  <Text style={game === g ? styles.choiceTextActive : styles.choiceText}>{g}</Text>
                </TouchableOpacity>
              ))}
            </View>

            <Text style={styles.label}>حالت</Text>
            <View style={styles.pickerRow}>
              {MODES.map((m) => (
                <TouchableOpacity key={m} onPress={() => setMode(m)} style={[styles.choice, mode === m && styles.choiceActive]}>
                  <Text style={mode === m ? styles.choiceTextActive : styles.choiceText}>{m}</Text>
                </TouchableOpacity>
              ))}
            </View>

            <Text style={styles.label}>تاریخ (YYYY-MM-DD)</Text>
            <TextInput value={date} onChangeText={setDate} style={styles.input} placeholder="2026-01-31" />

            <Text style={styles.label}>زمان (HH:MM)</Text>
            <TextInput value={time} onChangeText={setTime} style={styles.input} placeholder="18:30" />

            <Text style={styles.label}>ظرفیت سرور</Text>
            <TextInput value={capacity} onChangeText={setCapacity} keyboardType="numeric" style={styles.input} />

            <Text style={styles.label}>هزینه ورود (ریال)</Text>
            <TextInput value={entryFee} onChangeText={setEntryFee} keyboardType="numeric" style={styles.input} />

            <Text style={styles.label}>جایزه (ریال)</Text>
            <TextInput value={prize} onChangeText={setPrize} keyboardType="numeric" style={styles.input} />

            <Text style={styles.label}>وضعیت</Text>
            <View style={styles.pickerRow}>
              {STATUSES.map((s) => (
                <TouchableOpacity key={s} onPress={() => setStatus(s)} style={[styles.choice, status === s && styles.choiceActive]}>
                  <Text style={status === s ? styles.choiceTextActive : styles.choiceText}>{s}</Text>
                </TouchableOpacity>
              ))}
            </View>

            <View style={styles.actions}>
              <TouchableOpacity onPress={onClose} style={[styles.btn, styles.btnCancel]}>
                <Text style={styles.btnText}>لغو</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={submit} style={[styles.btn, styles.btnPrimary]}>
                <Text style={[styles.btnText, { color: '#fff' }]}>ساخت</Text>
              </TouchableOpacity>
            </View>
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.4)', justifyContent: 'flex-end' },
  sheet: { backgroundColor: '#fff', padding: 16, borderTopLeftRadius: 12, borderTopRightRadius: 12, maxHeight: '85%' },
  heading: { fontSize: 18, fontWeight: '700', marginBottom: 12 },
  label: { marginTop: 10, color: '#374151' },
  input: { borderWidth: 1, borderColor: '#e5e7eb', padding: 8, borderRadius: 8, marginTop: 6 },
  pickerRow: { flexDirection: 'row', flexWrap: 'wrap', marginTop: 8 },
  choice: { paddingVertical: 6, paddingHorizontal: 10, borderRadius: 8, borderWidth: 1, borderColor: '#e5e7eb', marginRight: 8, marginBottom: 8 },
  choiceActive: { backgroundColor: '#111827' },
  choiceText: { color: '#111827' },
  choiceTextActive: { color: '#fff' },
  actions: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 16 },
  btn: { padding: 12, borderRadius: 8, minWidth: 120, alignItems: 'center' },
  btnCancel: { backgroundColor: '#f3f4f6' },
  btnPrimary: { backgroundColor: '#111827' },
  btnText: { fontWeight: '700' },
});
