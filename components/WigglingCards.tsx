import React, { useState } from 'react';
import { Dimensions, StyleSheet, View } from 'react-native';
import Animated, { runOnJS, useAnimatedReaction, useAnimatedRef, useSharedValue } from 'react-native-reanimated';
import WigglingCardItem from './WigglingCardItem';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

const cardData = [
  { id: '1', title: 'هفته‌ای', amount: '$46748' },
  { id: '2', title: 'کاربران', amount: '$2374' },
  { id: '3', title: 'درآمد', amount: '$1589' },
  { id: '4', title: 'سفارش‌ها', amount: '$976' },
];

export default function WigglingCards() {
  const aref = useAnimatedRef<Animated.ScrollView>();
  const scrollHandler = useSharedValue(0);
  const [activeIndex, setActiveIndex] = useState(0);

  useAnimatedReaction(
    () => scrollHandler.value,
    (value) => {
      runOnJS(setActiveIndex)(Math.round(value / SCREEN_WIDTH));
    }
  );

  return (
    <View style={{ alignItems: 'center', marginTop: 12 }}>
      <Animated.ScrollView
        ref={aref}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.scrollViewContainer}
        scrollEventThrottle={16}
        decelerationRate="normal"
        onScroll={(e: any) => { scrollHandler.value = e.nativeEvent.contentOffset.x; }}
      >
        {cardData.map((c, index) => (
          <WigglingCardItem key={c.id} title={c.title} amount={c.amount} />
        ))}
      </Animated.ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  scrollViewContainer: { alignItems: 'center', paddingVertical: 12, paddingLeft: 12 },
});
