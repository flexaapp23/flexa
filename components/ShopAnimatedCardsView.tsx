import React from 'react';
import { Pressable, SafeAreaView, StyleSheet, Text, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';
import ShopAnimatedCard from './ShopAnimatedCard';

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

const cards = [
  { id: 'c1', title: '5000 اعتبار', subtitle: 'پکیج پایه', price: 49000 },
  { id: 'c2', title: '12000 اعتبار', subtitle: 'پکیج محبوب', price: 99000 },
  { id: 'c3', title: '30000 اعتبار', subtitle: 'پکیج حرفه‌ای', price: 249000 },
];

export default function ShopAnimatedCardsView() {
  const expanded = useSharedValue(0);

  const handlePress = (index: number) => {
    // toggle expansion for the selected index (store index+1 or 0)
    expanded.value = expanded.value === index + 1 ? 0 : index + 1;
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={{ paddingHorizontal: 12 }}>
        <Text style={styles.header}>پکیج‌های پیشنهادی</Text>
        {cards.map((c, i) => {
          const aStyle = useAnimatedStyle(() => {
            const isExpanded = expanded.value === i + 1;
            const offset = isExpanded ? i * 8 : (i + 1) * 36;
            const scale = isExpanded ? 1.02 : 1;
            return { transform: [{ translateY: withSpring(offset) }, { scale: withSpring(scale) }], zIndex: isExpanded ? 10 : 0 };
          });

          return (
            <AnimatedPressable key={c.id} onPress={() => handlePress(i)} style={[styles.cardWrapper, aStyle]}>
              <ShopAnimatedCard title={c.title} subtitle={c.subtitle} price={c.price} onPress={() => handlePress(i)} />
            </AnimatedPressable>
          );
        })}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { backgroundColor: '#121212' },
  header: { color: '#EDE9FE', fontWeight: '700', fontSize: 18, marginBottom: 12 },
  cardWrapper: { position: 'relative' },
});
