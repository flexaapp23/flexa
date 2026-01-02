import { useAuth } from '@/app/context/AuthContext';
import { listQueue, reviewListing } from '@/app/services/foxService';
import { listLedger } from '@/app/services/ledgerService';
import { getListing } from '@/app/services/marketplaceService';
import React, { useEffect, useState } from 'react';
import { Alert, Button, FlatList, SafeAreaView, Text, View } from 'react-native';
import HStack from '@/app/components/ui/HStack';

export default function ModerationScreen() {
  const { user } = useAuth();
  const [queue, setQueue] = useState<string[]>([]);
  const [entries, setEntries] = useState<any[]>([]);

  async function reload() {
    const q = await listQueue();
    setQueue(q);
    setEntries(await listLedger());
  }

  useEffect(() => { reload(); }, []);

  if (!user?.isAdmin) return (
    <SafeAreaView style={{ padding: 16 }}><Text>Admin access required</Text></SafeAreaView>
  );

  return (
    <SafeAreaView style={{ padding: 16 }}>
      <Text style={{ fontSize: 20, fontWeight: '700' }}>Moderation Queue</Text>
      <FlatList
        data={queue}
        keyExtractor={(i) => i}
        renderItem={({ item }) => (
          <View style={{ padding: 12, borderBottomWidth: 1, borderBottomColor: '#eee' }}>
            <Text style={{ fontWeight: '700' }}>Listing: {item}</Text>
            <ListingDetail listingId={item} />
            <HStack spacing={8} style={{ marginTop: 8 }}>
              <Button title="Approve" onPress={async () => { await reviewListing(item, 'approve', user.id); Alert.alert('Approved'); await reload(); }} />
              <Button title="Remove" onPress={async () => { await reviewListing(item, 'remove', user.id); Alert.alert('Removed'); await reload(); }} />
            </HStack>
            <Text style={{ marginTop: 8, fontWeight: '600' }}>Ledger</Text>
            {entries.filter((e) => JSON.stringify(e.payload).includes(item)).map((e) => (
              <Text key={e.id}>{e.type} — {new Date(e.timestamp).toLocaleString()}</Text>
            ))}
          </View>
        )}
      />
    </SafeAreaView>
  );
}

function ListingDetail({ listingId }: { listingId: string }) {
  const [l, setL] = useState<any>(null);
  useEffect(() => { (async () => { setL(await getListing(listingId)); })(); }, [listingId]);
  if (!l) return <Text>Loading...</Text>;
  return (
    <View style={{ marginTop: 6 }}>
      <Text>{l.title} — ${(l.priceCents/100).toFixed(2)} USD</Text>
      {l.foxFlagged ? <Text style={{ color: 'orange' }}>Flagged</Text> : null}
    </View>
  );
}