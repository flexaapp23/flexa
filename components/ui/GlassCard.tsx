import { colors } from '@/src/themes';
import { BlurView } from 'expo-blur';
import React from 'react';
import { StyleSheet, View, ViewStyle } from 'react-native';

type Props = {
  children: React.ReactNode;
  style?: ViewStyle | ViewStyle[];
  tint?: 'dark' | 'light' | 'default';
  intensity?: number;
  borderRadius?: number;
};

export default function GlassCard({ children, style, tint = 'dark', intensity = 80, borderRadius = 12 }: Props) {
  return (
    <View style={[styles.wrapper, { borderRadius }, style]}>
      <BlurView intensity={intensity} tint={tint} style={[styles.blur, { borderRadius }]}>
        {children}
      </BlurView>
      <View style={[styles.overlay, { borderRadius }]} pointerEvents="none" />
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    overflow: 'hidden',
    backgroundColor: 'transparent',
  },
  blur: {
    padding: 12,
    backgroundColor: colors.card ?? 'rgba(30,30,50,0.5)',
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.03)'
  }
});
