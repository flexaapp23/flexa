import { LinearGradient } from 'expo-linear-gradient';
import React from 'react';
import { Dimensions, Image, Pressable, StyleSheet, Text, View } from 'react-native';

const { height: SCREEN_HEIGHT } = Dimensions.get('window');

type Props = {
  title: string;
  subtitle?: string;
  price?: string | number;
  image?: any;
  onPress?: () => void;
};

export default function ShopAnimatedCard({ title, subtitle, price, image, onPress }: Props) {
  return (
    <Pressable onPress={onPress} style={{ borderRadius: 12, overflow: 'hidden' }}>
      <LinearGradient
        colors={["#3f2a8f", "#6C5CE7", "#5e4bdb"]}
        start={{ x: 0.1, y: 0 }}
        style={styles.card}
      >
        <View style={styles.header}>
          <Text style={styles.title}>{title}</Text>
          {price ? <Text style={styles.price}>{typeof price === 'number' ? price.toLocaleString() : price}</Text> : null}
        </View>

        <Text style={styles.sub}>{subtitle}</Text>

        {image ? <Image source={image} style={styles.image} /> : null}
      </LinearGradient>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    height: SCREEN_HEIGHT / 4,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 16,
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  title: { color: '#fff', fontSize: 18, fontWeight: '700' },
  price: { color: '#fff', fontWeight: '700' },
  sub: { color: 'rgba(255,255,255,0.85)' },
  image: { width: 60, height: 60, alignSelf: 'flex-end' },
});
