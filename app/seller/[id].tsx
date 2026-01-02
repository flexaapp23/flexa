import SellerProfile from '@/app/components/seller/SellerProfile';
import { useAuth } from '@/app/context/AuthContext';
import { createListing } from '@/app/services/marketplaceService';
import React, { useMemo, useState } from 'react';
import { Alert, Button, ScrollView, Text, TextInput, View } from 'react-native';

export default function SellerScreen({ params }: { params: { id: string } }) {
  const sellerId = params.id;
  const { user } = useAuth();
  const [title, setTitle] = useState('');
  const [price, setPrice] = useState('0');

  const canCreate = useMemo(() => user?.id === sellerId && user?.isVerifiedSeller, [user, sellerId]);

  async function onCreate() {
    try {
      const cents = Math.round(parseFloat(price || '0') * 100);
      const l = await createListing(sellerId, { title, priceCents: cents });
      Alert.alert('Listing created', `Created ${l.title}`);
      setTitle('');
      setPrice('0');
    } catch (e: any) {
      Alert.alert('Error', e?.message ?? String(e));
    }
  }

  return (
    <ScrollView style={{ padding: 12 }}>
      <SellerProfile sellerId={sellerId} />

      {canCreate ? (
        <View style={{ marginTop: 20 }}>
          <Text style={{ fontWeight: '600', marginBottom: 8 }}>Create Listing</Text>
          <TextInput placeholder="Title" value={title} onChangeText={setTitle} style={{ borderColor: '#ddd', borderWidth: 1, padding: 8, marginBottom: 8 }} />
          <TextInput placeholder="Price (e.g. 4.99)" keyboardType="decimal-pad" value={price} onChangeText={setPrice} style={{ borderColor: '#ddd', borderWidth: 1, padding: 8, marginBottom: 8 }} />
          <Button title="Create" onPress={onCreate} />
        </View>
      ) : (
        <View style={{ marginTop: 20 }}>
          <Text>If you are the verified seller, sign in to manage listings.</Text>
        </View>
      )}
    </ScrollView>
  );
}
