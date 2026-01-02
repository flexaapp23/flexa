import React, { useEffect, useState } from 'react';
import { Modal, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

export function InMatch({ visible, onClose, tournamentId, onFinish }: { visible: boolean; onClose: () => void; tournamentId: string; onFinish: () => void }) {
  const [timeLeft, setTimeLeft] = useState<number>(60);
  // user info available via AuthContext if needed
  // const { user } = useAuth();

  useEffect(() => {
    if (!visible) return;
    setTimeLeft(60);
    const iv = setInterval(() => setTimeLeft((t) => Math.max(0, t - 1)), 1000);
    return () => clearInterval(iv);
  }, [visible]);

  return (
    <Modal visible={visible} animationType="slide">
      <View style={styles.container}>
        <Text style={styles.heading}>در حال مسابقه</Text>
        <Text style={{ marginBottom: 8 }}>زمان باقی‌مانده: {Math.floor(timeLeft / 60).toString().padStart(2, '0')}:{(timeLeft % 60).toString().padStart(2, '0')}</Text>

        <Text style={{ color: '#6b7280', marginBottom: 12 }}>این صفحه برای نمایش وضعیت مسابقه است؛ در نسخهٔ فعلی مسابقات شبیه‌سازی می‌شوند.</Text>

        <TouchableOpacity onPress={onFinish} style={[styles.btn, styles.primary]}>
          <Text style={{ color: '#fff' }}>پایان مسابقه (ارسال نتایج)</Text>
        </TouchableOpacity>

        <TouchableOpacity onPress={onClose} style={[styles.btn, styles.cancel, { marginTop: 8 }]}>
          <Text style={{ color: '#fff' }}>خروج</Text>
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
  cancel: { backgroundColor: '#ef4444' },
});