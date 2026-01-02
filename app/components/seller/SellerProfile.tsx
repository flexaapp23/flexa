import HStack from '@/app/components/ui/HStack';
import { useAuth } from '@/app/context/AuthContext';
import { followUser, isFollowing, listFollowers, unfollowUser } from '@/app/services/followService';
import { listListings, purchaseListing, removeListing } from '@/app/services/marketplaceService';
import { getUser, skillBadgeFor } from '@/app/services/userService';
import { Listing } from '@/app/types/listing';
import React, { useEffect, useState } from 'react';
import { Alert, Button, FlatList, Text, View } from 'react-native';

interface Props {
  sellerId: string;
}

export default function SellerProfile({ sellerId }: Props) {
  const [seller, setSeller] = useState<any | null>(null);
  const [listings, setListings] = useState<Listing[]>([]);
  const [followers, setFollowers] = useState<string[]>([]);
  const [following, setFollowing] = useState(false);
  const { user } = useAuth();

  const reload = React.useCallback(async () => {
    const u = await getUser(sellerId);
    setSeller(u ?? null);
    const all = await listListings();
    setListings(all.filter((l) => l.sellerId === sellerId));
    const f = await listFollowers(sellerId);
    setFollowers(f);
    if (user) setFollowing(await isFollowing(user.id, sellerId));
  }, [sellerId, user]);

  useEffect(() => { reload(); }, [sellerId, reload]);

  if (!seller) return <Text>Seller not found</Text>;

  const badge = skillBadgeFor(seller.skillScore || 0);

  return (
    <View style={{ padding: 12 }}>
      <Text style={{ fontSize: 22, fontWeight: '600' }}>{seller.name} {seller.isVerifiedSeller ? '🔰' : ''}</Text>
      {badge ? <Text style={{ marginTop: 4 }}>Badge: {badge.level}</Text> : <Text style={{ marginTop: 4 }}>No badge</Text>}
      <Text style={{ color: '#666', marginTop: 4 }}>{seller.bio}</Text>

      <HStack spacing={8} style={{ marginTop: 8 }}>
        <Text style={{ fontWeight: '600' }}>{listings.length} listings</Text>
        <Text style={{ fontWeight: '600' }}>{followers.length} followers</Text>
        {user && user.id !== sellerId ? (
          following ? <Button title="Unfollow" onPress={async () => { if (!user) return; await unfollowUser(user.id, sellerId); await reload(); }} /> : <Button title="Follow" onPress={async () => { if (!user) return; await followUser(user.id, sellerId); await reload(); }} />
        ) : null}
      </HStack>

      <View style={{ marginTop: 12 }}>
        <Text style={{ fontWeight: '600' }}>Listings</Text>
        <FlatList
          data={listings}
          keyExtractor={(i) => i.id}
          renderItem={({ item }) => (
            <View style={{ paddingVertical: 8 }}>
              <Text style={{ fontWeight: '600' }}>{item.title} — {(item.priceCents/100).toFixed(2)} USD</Text>
              {item.foxFlagged ? <Text style={{ color: 'orange' }}>Flagged for review</Text> : null}
              <HStack spacing={8} style={{ marginTop: 6 }}>
                {user && user.id !== sellerId ? (
                  <Button title="Buy" onPress={async () => {
                    try {
                      const esc = await purchaseListing(item.id, user.id);
                      Alert.alert('Purchase started', `Escrow ${esc.id} created`);
                      await reload();
                    } catch (e: any) { Alert.alert('Error', e?.message ?? String(e)); }
                  }} />
                ) : null}

                {user && user.id === sellerId ? (
                  <Button title="Remove" onPress={async () => {
                    await removeListing(item.id);
                    Alert.alert('Listing removed');
                    await reload();
                  }} />
                ) : null}
              </HStack>
            </View>
          )}
        />
      </View>
    </View>
  );
}
