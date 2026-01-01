import { Feather } from '@expo/vector-icons';
import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';

const SIZE = 56;
const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

export default function RadialFAB() {
  const open = useSharedValue(0);

  const toggle = () => { open.value = open.value === 0 ? 1 : 0; };

  const mainStyle = useAnimatedStyle(() => {
    const r = withTiming(open.value ? 45 : 0, { duration: 220 });
    return { transform: [{ rotate: `${r}deg` }] };
  });

  const actionA = useAnimatedStyle(() => {
    const t = withTiming(open.value ? -80 : 0, { duration: 300 });
    const o = withTiming(open.value ? 1 : 0, { duration: 220 });
    return { transform: [{ translateY: t }], opacity: o };
  });

  const actionB = useAnimatedStyle(() => {
    const t = withTiming(open.value ? -48 : 0, { duration: 300 });
    const o = withTiming(open.value ? 1 : 0, { duration: 220 });
    return { transform: [{ translateY: t }], opacity: o };
  });

  return (
    <View pointerEvents="box-none" style={styles.container}>
      <AnimatedPressable testID="fab-main-button" accessibilityLabel="Floating action button" onPress={toggle} style={[styles.button, mainStyle]}>
        <Feather name="plus" size={28} color="#fff" />
      </AnimatedPressable>

      <Animated.View style={[styles.action, actionA]}>
        <Feather name="gift" size={20} color="#fff" />
      </Animated.View>

      <Animated.View style={[styles.action, { right: 60, bottom: 48 }, actionB]}>
        <Feather name="star" size={20} color="#fff" />
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    right: 18,
    bottom: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  button: {
    width: SIZE,
    height: SIZE,
    borderRadius: SIZE / 2,
    backgroundColor: '#6C5CE7',
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 6,
  },
  action: {
    position: 'absolute',
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#2b273f',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
