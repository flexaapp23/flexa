import React from 'react';
import { Modal, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

export function ResultView({ visible, onClose, results }: { visible: boolean; onClose: () => void; results?: any[] }) {
  const winner = results && results.length ? results[0] : null;

  return (
    <Modal visible={visible} animationType="slide">
      <View style={styles.container}>
        <Text style={styles.heading}>نتایج مسابقه</Text>

        {winner ? (
          <View style={{ padding: 12 }}>
            <Text style={{ fontWeight: '700' }}>قهرمان: {winner.name || winner.id}</Text>
            <Text>جایگاه: 1</Text>
            <Text style={{ marginTop: 8 }}>شرح: {winner.reason || 'سرور نتیجه‌گیری خودکار انجام داد.'}</Text>
          </View>
        ) : (
          <Text>نتیجه‌ای برای نمایش وجود ندارد.</Text>
        )}

        <TouchableOpacity onPress={onClose} style={[styles.btn, styles.primary, { marginTop: 14 }]}>
          <Text style={{ color: '#fff' }}>بازگشت به لیست</Text>
        </TouchableOpacity>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16 },
  heading: { fontSize: 18, fontWeight: '800', marginBottom: 12 },
  btn: { padding: 12, borderRadius: 8, minWidth: 140, alignItems: 'center' },
  primary: { backgroundColor: '#111827' },
});