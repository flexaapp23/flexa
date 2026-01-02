import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

type Props = {
  text?: string;
  size?: number;
  bgColor?: string;
};

export default function ThreeDTextAvatar({ text = 'AI', size = 48, bgColor = '#111827' }: Props) {
  const fontSize = Math.max(12, Math.floor(size * 0.36));
  return (
    <View style={[styles.container, { width: size, height: size, borderRadius: size / 8, backgroundColor: bgColor }]}> 
      {/* faux-3D: shadowed layered text */}
      <Text style={[styles.shadow, { fontSize, left: 1, top: 1 }]}>{text}</Text>
      <Text style={[styles.shadow, { fontSize, left: 2, top: 2, opacity: 0.6 }]}>{text}</Text>
      <Text style={[styles.text, { fontSize }]}>{text}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    elevation: 3,
  },
  text: {
    color: '#fff',
    fontWeight: '800',
    textShadowColor: 'rgba(0,0,0,0.45)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 4,
    position: 'absolute',
  },
  shadow: {
    color: 'rgba(0,0,0,0.25)',
    fontWeight: '800',
    position: 'absolute',
  },
});
