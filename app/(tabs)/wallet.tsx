import { useAuth } from '@/app/context/AuthContext';
import { credit, getBalance } from '@/app/services/walletService';
import HeartProgress from '@/components/HeartProgress';
import React, { useEffect, useState } from 'react';
import { SafeAreaView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

export default function WalletScreen() {
  const { user } = useAuth();
  const [balance, setBalance] = useState<number>(0);

  async function refresh() {
    if (!user) return;
    const b = await getBalance(user.id);
    setBalance(b);
  }

  useEffect(() => { refresh(); }, [user]);

  const addMock = async () => {
    if (!user) return;
    await credit(user.id, 100000);
    await refresh();
  };

  const progress = Math.min(1, balance / 100000); // show progress toward 100k goal

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>کیف پول</Text>
        <Text style={styles.subtitle}>موجودی حساب شما</Text>
      </View>

      <View style={{ alignItems: 'center', marginTop: 24 }}>
        <HeartProgress value={progress} />
        <Text style={{ color: '#fff', marginTop: 12, fontWeight: '700' }}>{balance.toLocaleString()} ریال</Text>
      </View>

      <View style={{ padding: 16 }}>
        <TouchableOpacity onPress={addMock} style={styles.btn}><Text style={{ color: '#fff' }}>افزایش آزمایشی +100k</Text></TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#121212' },
  header: { padding: 16 },
  title: { fontSize: 20, color: '#fff', fontWeight: '700' },
  subtitle: { color: '#c7b9ff', marginTop: 4 },
  btn: { backgroundColor: '#6C5CE7', padding: 12, borderRadius: 8, alignItems: 'center' },
});
