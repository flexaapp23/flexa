import { Tournament } from '@/app/types/tournament';
import { format } from 'date-fns';
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

export function TournamentCard({ tournament }: { tournament: Tournament }) {
  const statusColor =
    tournament.status === 'registering' ? '#1e90ff' : tournament.status === 'running' ? '#f59e0b' : '#6b7280';

  const [held, setHeld] = React.useState<number | null>(null);

  React.useEffect(() => {
    let mounted = true;
    (async () => {
      const { totalHeld } = await import('@/app/services/escrowService');
      const v = await totalHeld(tournament.id);
      if (mounted) setHeld(v);
    })();
    return () => {
      mounted = false;
    };
  }, [tournament.id]);

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>{tournament.name}</Text>
        <View style={[styles.status, { backgroundColor: statusColor }]}
              accessibilityRole="text">
          <Text style={styles.statusText}>{tournament.status}</Text>
        </View>
      </View>

      <Text style={styles.line}>بازی: {tournament.game}</Text>
      <Text style={styles.line}>حالت: {tournament.mode}</Text>
      <Text style={styles.line}>شروع: {format(new Date(tournament.startAt), 'yyyy-MM-dd HH:mm')}</Text>
      <Text style={styles.line}>ظرفیت سرور: {tournament.capacity}</Text>
      <Text style={styles.line}>هزینه ورود: {tournament.entryFeeRial.toLocaleString()} ریال</Text>
      <Text style={styles.line}>جایزه: {tournament.prizeRial.toLocaleString()} ریال</Text>
      <Text style={[styles.line, { fontWeight: '700' }]}>صندوق نگهداری: {held !== null ? held.toLocaleString() + ' ریال' : 'در حال بارگذاری...'}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#fff',
    padding: 12,
    borderRadius: 8,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 6,
    elevation: 2,
  },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  title: { fontWeight: '700', fontSize: 16, marginBottom: 6 },
  status: { paddingVertical: 4, paddingHorizontal: 8, borderRadius: 20 },
  statusText: { color: '#fff', fontSize: 12, fontWeight: '600' },
  line: { color: '#374151', marginTop: 6 },
});
