import HStack from '@/app/components/ui/HStack';
import { useAuth } from '@/app/context/AuthContext';
import { listParticipants, registerParticipant, unregisterParticipant } from '@/app/services/registrationService';
import { createTournament, deleteTournament, listTournaments, updateTournament } from '@/app/services/tournamentService';
import { debit, ensureAccount } from '@/app/services/walletService';
import { Tournament } from '@/app/types/tournament';
import { DisputeModal } from '@/components/arena/DisputeModal';
import { FinancialLogModal } from '@/components/arena/FinancialLogModal';
import { InMatch } from '@/components/arena/InMatch';
import { ParticipantList } from '@/components/arena/ParticipantList';
import { ResultRecorder } from '@/components/arena/ResultRecorder';
import { ResultView } from '@/components/arena/ResultView';
import { TournamentCard } from '@/components/arena/TournamentCard';
import { TournamentFormModal } from '@/components/arena/TournamentFormModal';
import FancyIcon from '@/components/ui/FancyIcon';
import React, { useCallback, useEffect, useState } from 'react';
import { Alert, FlatList, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

export default function ArenaScreen() {
  const [tournaments, setTournaments] = useState<Tournament[]>([]);
  const [creating, setCreating] = useState(false);
  const { user } = useAuth();
  const [participantModal, setParticipantModal] = useState<{ visible: boolean; id?: string }>({ visible: false });
  const [resultModal, setResultModal] = useState<{ visible: boolean; id?: string }>({ visible: false });
  const [inMatch, setInMatch] = useState<{ visible: boolean; id?: string }>({ visible: false });
  const [resultView, setResultView] = useState<{ visible: boolean; results?: any[] }>({ visible: false });
  const [registeredMap, setRegisteredMap] = useState<Record<string, boolean>>({});
  const [financialVisible, setFinancialVisible] = useState(false);
  const [disputeVisible, setDisputeVisible] = useState(false);

  const refreshRegistrations = useCallback(async () => {
    if (!user) {
      setRegisteredMap({});
      return;
    }
    const map: Record<string, boolean> = {};
    await Promise.all(
      tournaments.map(async (t) => {
        const participants = await listParticipants(t.id);
        map[t.id] = participants.some((p) => p.userId === user.id);
      })
    );
    setRegisteredMap(map);
  }, [tournaments, user]);

  useEffect(() => {
    refreshRegistrations();
  }, [refreshRegistrations]);
  async function load() {
    const list = await listTournaments();
    setTournaments(list);
  }

  useEffect(() => {
    load();
  }, []);

  async function onCreate(t: Omit<Tournament, 'id' | 'createdAt'>) {
    await createTournament(t);
    await load();
  }

  async function onDelete(id: string) {
    await deleteTournament(id);
    await load();
  }

  async function joinTournament(t: Tournament) {
    if (!user) return Alert.alert('لطفا وارد شوید');
    try {
      await ensureAccount(user.id);
      await debit(user.id, t.entryFeeRial);
      // hold funds in escrow for the tournament
      const { holdFunds } = await import('@/app/services/escrowService');
      await holdFunds(t.id, user.id, t.entryFeeRial);
    } catch {
      return Alert.alert('موجودی کیف پول کافی نیست');
    }

    try {
      await registerParticipant(t.id, user.id, user.name ?? user.id);
      await load();
      await refreshRegistrations();
    } catch (e) {
      Alert.alert('خطا', (e as Error).message);
    }
  }

  async function leaveTournament(t: Tournament) {
    if (!user) return Alert.alert('لطفا وارد شوید');
    // refund from escrow (full refund for leaving before start)
    const { refundParticipant } = await import('@/app/services/escrowService');
    await refundParticipant(t.id, user.id);
    await unregisterParticipant(t.id, user.id);
    await load();
    await refreshRegistrations();
  }

  async function finishMatch(tournamentId: string) {
    // simulate results: shuffle participants and give full prize to winner
    const parts = await listParticipants(tournamentId);
    if (!parts.length) return Alert.alert('شرکت‌کننده‌ای وجود ندارد');

    // shuffle
    const shuffled = parts.sort(() => Math.random() - 0.5);

    const tournaments = await listTournaments();
    const t = tournaments.find((x) => x.id === tournamentId);
    if (!t) return Alert.alert('تورنمنت یافت نشد');

    const rows = shuffled.map((p, idx) => ({ userId: p.userId, rank: idx + 1, prizeRial: idx === 0 ? t.prizeRial : 0 }));

    try {
      const { recordResults, getResults } = await import('@/app/services/resultsService');
      await recordResults(tournamentId, rows);
      const results = await getResults(tournamentId);
      setResultView({ visible: true, results });
      await load();
    } catch (e) {
      console.warn('결과 오류', e);
      Alert.alert('خطا در ثبت نتایج');
    }
  }

  return (
    <View style={styles.container}>
      <View style={styles.headerRow}>
        <HStack spacing={8} style={{ alignItems: 'center' }}>
          <FancyIcon name="arena" size={36} bg="#f59e0b" />
          <Text style={styles.heading}>آرنا - تورنومنت‌ها</Text>
        </HStack>
        <TouchableOpacity onPress={() => setCreating(true)} style={styles.createBtn}>
          <Text style={styles.createBtnText}>+ ساخت تورنومنت</Text>
        </TouchableOpacity>
      </View>

      <FlatList
        data={tournaments}
        keyExtractor={(i) => i.id}
        renderItem={({ item }) => (
          <View>
            <TournamentCard tournament={item} />

            <HStack spacing={8}>
              {registeredMap[item.id] ? (
                <TouchableOpacity onPress={() => leaveTournament(item)} style={styles.leaveBtn}>
                  <Text style={{ color: '#111' }}>انصراف</Text>
                </TouchableOpacity>
              ) : item.status === 'registering' ? (
                <TouchableOpacity onPress={() => joinTournament(item)} style={styles.actionBtn}>
                  <Text style={{ color: '#fff' }}>ثبت‌نام (خروجی: {item.entryFeeRial.toLocaleString()} ریال)</Text>
                </TouchableOpacity>
              ) : null}

              <TouchableOpacity onPress={() => setParticipantModal({ visible: true, id: item.id })} style={styles.manageBtn}>
                <Text>شرکت‌کنندگان</Text>
              </TouchableOpacity>

              {user?.isAdmin && (
                <>
                  <TouchableOpacity onPress={() => setResultModal({ visible: true, id: item.id })} style={styles.manageBtn}>
                    <Text>ثبت نتایج</Text>
                  </TouchableOpacity>

                  <TouchableOpacity onPress={async () => { await updateTournament({ ...item, status: 'running' }); await load(); }} style={styles.manageBtn}>
                    <Text>شروع</Text>
                  </TouchableOpacity>

                  <TouchableOpacity onPress={async () => { const { releaseToWinners } = await import('@/app/services/escrowService'); await releaseToWinners(item.id, []); Alert.alert('عملیات آزادسازی انجام شد'); }} style={styles.manageBtn}>
                    <Text>آزادسازی (Release)</Text>
                  </TouchableOpacity>

                  <TouchableOpacity onPress={async () => { const { refundAll } = await import('@/app/services/escrowService'); await refundAll(item.id); Alert.alert('بازپرداخت انجام شد'); await load(); }} style={styles.manageBtn}>
                    <Text>بازپرداخت همه</Text>
                  </TouchableOpacity>

                  <TouchableOpacity onPress={() => onDelete(item.id)} style={styles.deleteBtn}>
                    <Text style={{ color: '#ef4444' }}>حذف</Text>
                  </TouchableOpacity>
                </>
              )}

              {/* If tournament is running, allow registered users to enter the in-match simulator */}
              {item.status === 'running' && registeredMap[item.id] && (
                <TouchableOpacity onPress={() => setInMatch({ visible: true, id: item.id })} style={[styles.actionBtn, { marginLeft: 8 }]}>
                  <Text style={{ color: '#fff' }}>ورود به مسابقه</Text>
                </TouchableOpacity>
              )}
            </HStack>
          </View>
        )}
        ListEmptyComponent={<Text style={{ color: '#6b7280', marginTop: 12 }}>هنوز تورنومنتی ساخته نشده است.</Text>}
      />

      <TournamentFormModal visible={creating} onClose={() => setCreating(false)} onCreate={onCreate} />

      <ParticipantList visible={participantModal.visible} onClose={() => setParticipantModal({ visible: false })} tournamentId={participantModal.id ?? ''} />

      <ResultRecorder visible={resultModal.visible} onClose={() => setResultModal({ visible: false })} tournamentId={resultModal.id ?? ''} onDone={() => load()} />

      <InMatch visible={inMatch.visible} tournamentId={inMatch.id ?? ''} onClose={() => setInMatch({ visible: false })} onFinish={() => { const id = inMatch.id; setInMatch({ visible: false }); if (id) finishMatch(id); }} />

      <ResultView visible={resultView.visible} results={resultView.results} onClose={() => setResultView({ visible: false, results: undefined })} />

      {/* Financial logs & Disputes */}
      <TouchableOpacity onPress={() => setFinancialVisible(true)} style={[styles.manageBtn, { marginTop: 12 }]}>
        <Text>لاگ مالی</Text>
      </TouchableOpacity>
      <TouchableOpacity onPress={() => setDisputeVisible(true)} style={[styles.manageBtn, { marginTop: 12 }]}>
        <Text>شکایت</Text>
      </TouchableOpacity>

      <FinancialLogModal visible={financialVisible} onClose={() => setFinancialVisible(false)} />
      <DisputeModal visible={disputeVisible} onClose={() => setDisputeVisible(false)} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16 },
  heading: { fontSize: 20, fontWeight: '800' },
  headerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  createBtn: { backgroundColor: '#111827', padding: 10, borderRadius: 8 },
  createBtnText: { color: '#fff', fontWeight: '700' },
  deleteBtn: { alignSelf: 'flex-end', marginTop: -8, marginBottom: 8 },
  actionBtn: { backgroundColor: '#111827', padding: 8, borderRadius: 6, marginTop: 8 },
  leaveBtn: { backgroundColor: '#f3f4f6', padding: 8, borderRadius: 6, marginTop: 8 },
  manageBtn: { padding: 8, borderRadius: 6, marginTop: 8, backgroundColor: '#f3f4f6' },
});
