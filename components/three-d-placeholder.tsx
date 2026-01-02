import { useEffect, useRef } from 'react';
import { Animated, StyleSheet, Text, View } from 'react-native';

export function ThreeDPlaceholder({ size = 36 }: { size?: number }) {
  const scale = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(scale, { toValue: 1.06, duration: 800, useNativeDriver: true }),
        Animated.timing(scale, { toValue: 1, duration: 800, useNativeDriver: true }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [scale]);

  return (
    <Animated.View style={[styles.wrapper, { transform: [{ scale }], width: size, height: size, borderRadius: size / 2 }]}>
      <View style={[styles.inner, { width: size * 0.9, height: size * 0.9, borderRadius: (size * 0.9) / 2 }]}>
        <Text style={styles.text}>3D</Text>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  inner: {
    backgroundColor: '#eaf2ff',
    justifyContent: 'center',
    alignItems: 'center',
  },
  text: {
    color: '#3b82f6',
    fontWeight: '700',
    fontSize: 12,
  },
});