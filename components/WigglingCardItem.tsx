import { BlurView } from 'expo-blur';
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated from 'react-native-reanimated';

type Props = { title: string; amount: string; Icon?: any };

export default function WigglingCardItem({ title, amount, Icon }: Props) {
  return (
    <Animated.View style={styles.container}>
      <View style={styles.card}>
        {Icon ? <Icon color="#6C5CE7" size={40} /> : null}
        <View style={styles.infoContainer}>
          <Text style={styles.amount}>{amount}</Text>
          <Text style={styles.description}>{title}</Text>
        </View>
      </View>
      <BlurView intensity={40} tint="dark" style={styles.blur} />
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: { width: 280, justifyContent: 'center', alignItems: 'center', marginRight: 16 },
  card: { width: 260, height: 180, backgroundColor: '#1f1f2a', borderRadius: 12, padding: 14, justifyContent: 'space-between' },
  amount: { color: '#fff', fontSize: 24, fontWeight: '700' },
  description: { color: '#b9b9c9' },
  infoContainer: { marginTop: 8 },
  blur: { position: 'absolute', borderRadius: 12, width: 260, height: 180 },
});
