import HStack from '@/app/components/ui/HStack';
import { useAuth } from '@/app/context/AuthContext';
import { createOrder, listItems, listOrders } from '@/app/services/shopService';
import RadialFAB from '@/components/RadialFAB';
import ShopAnimatedCardsView from '@/components/ShopAnimatedCardsView';
import FancyIcon from '@/components/ui/FancyIcon';
import GlassCard from '@/components/ui/GlassCard';
import WigglingCards from '@/components/WigglingCards';
import React, { useEffect, useState } from 'react';
import { Alert, FlatList, SafeAreaView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

export default function ShopScreen() {
  const items = listItems();
  const { user } = useAuth();
  const [orders, setOrders] = useState<any[]>([]);

  async function refresh() {
    const o = await listOrders();
    setOrders(o);
  }

  useEffect(() => {
    refresh();
  }, []);

  async function buy(itemId: string) {
    if (!user) return Alert.alert('لطفا وارد شوید');
    try {
      await createOrder(itemId, user.id);
      Alert.alert('سفارش ثبت شد');
      await refresh();
    } catch (e) {
      Alert.alert('خطا', (e as Error).message);
    }
  }

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: '#121212' }]}>
      <View style={styles.header}>
        <HStack spacing={8} style={{ alignItems: 'center' }}>
          <FancyIcon name="shop" size={36} bg="#6C5CE7" />
          <Text style={[styles.title, { color: '#fff' }]}>فروشگاه</Text>
        </HStack>
        <Text style={[styles.subtitle, { color: '#c7b9ff' }]}>آیتم‌ها را ببینید و خرید امن با نگهداری وجوه در اسکورَو انجام دهید.</Text>
      </View>

      <ShopAnimatedCardsView />

      <WigglingCards />

      <Text style={{ marginTop: 20, fontWeight: '700', paddingLeft: 16, color: '#fff' }}>آیتم‌ها</Text>

      <FlatList
        data={items}
        keyExtractor={(i) => i.id}
        contentContainerStyle={{ padding: 16 }}
        renderItem={({ item }) => (
          <GlassCard style={[styles.item, { backgroundColor: '#1f1f2a' }] }>
            <View>
              <Text style={[styles.itemName, { color: '#fff' }]}>{item.title}</Text>
              <Text style={{ color: '#b9b9c9' }}>{item.description}</Text>
              <Text style={{ marginTop: 6, color: '#c7b9ff' }}>{item.priceRial.toLocaleString()} ریال</Text>
            </View>
            <TouchableOpacity onPress={() => buy(item.id)} style={[styles.buyBtn, { backgroundColor: '#6C5CE7' }]}>
              <Text style={{ color: '#fff' }}>خرید</Text>
            </TouchableOpacity>
          </GlassCard>
        )}
      />

      <Text style={{ marginTop: 20, fontWeight: '700', paddingLeft: 16, color: '#fff' }}>سفارش‌های شما</Text>
      <FlatList
        data={orders}
        keyExtractor={(i) => i.id}
        contentContainerStyle={{ padding: 16 }}
        renderItem={({ item }) => (
          <View style={[styles.item, { backgroundColor: '#1f1f2a' }]}>
            <Text style={{ color: '#fff' }}>{item.itemId} — {item.amountRial.toLocaleString()} ریال</Text>
            <Text style={{ color: '#b9b9c9' }}>{item.status}</Text>
          </View>
        )}
      />

      <RadialFAB />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  header: { padding: 16, borderBottomWidth: 1, borderBottomColor: '#eee' },
  title: { fontSize: 20, fontWeight: '700' },
  subtitle: { color: '#666', marginTop: 4 },
  item: {
    padding: 0,
    borderRadius: 12,
    marginBottom: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  itemName: { fontWeight: '600' },
  itemPrice: { color: '#666' },
  buyBtn: { backgroundColor: '#111827', padding: 8, borderRadius: 8 },
});