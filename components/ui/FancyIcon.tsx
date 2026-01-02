import {
    IconCompass,
    IconMessageCircle,
    IconRobot,
    IconRss,
    IconSettings,
    IconShieldCheck,
    IconShoppingCart,
    IconSparkles,
    IconTrophy,
    IconUserCircle,
} from '@tabler/icons-react';
import React from 'react';
import { StyleSheet, View } from 'react-native';

type Name = 'feed' | 'chat' | 'shop' | 'settings' | 'arena' | 'explore' | 'profile' | 'ai' | 'shield' | 'sparkle';

const map: Record<Name, any> = {
  feed: IconRss,
  chat: IconMessageCircle,
  shop: IconShoppingCart,
  settings: IconSettings,
  arena: IconTrophy,
  explore: IconCompass,
  profile: IconUserCircle,
  ai: IconRobot,
  shield: IconShieldCheck,
  sparkle: IconSparkles,
};

export default function FancyIcon({ name, size = 28, color = '#fff', bg = '#111827' }: { name: Name; size?: number; color?: string; bg?: string }) {
  const Component = map[name];
  const iconSize = Math.max(12, size - 8);
  return (
    <View style={[styles.wrapper, { width: size, height: size, borderRadius: size / 6, backgroundColor: bg, transform: [{ rotate: '-8deg' }] }] }>
      <View style={[styles.inner, { transform: [{ rotate: '8deg' }] }] }>
        <Component size={iconSize} stroke={1.75} color={color} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 6,
    shadowColor: '#000',
    shadowOpacity: 0.18,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 3 },
  },
  inner: {
    alignItems: 'center',
    justifyContent: 'center',
  },
});