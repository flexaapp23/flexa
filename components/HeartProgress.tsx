import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, G, Path } from 'react-native-svg';

type Props = {
  value: number; // 0..1
  size?: number;
  strokeWidth?: number;
  color?: string;
};

export default function HeartProgress({ value, size = 120, strokeWidth = 10, color = '#6C5CE7' }: Props) {
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const dashoffset = circumference * (1 - Math.max(0, Math.min(1, value)));

  return (
    <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
      <Svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        <G rotation={-90} origin={`${size / 2}, ${size / 2}`}>
          <Circle cx={size / 2} cy={size / 2} r={radius} stroke={'#2b273f'} strokeWidth={strokeWidth} fill="none" />
          <Circle cx={size / 2} cy={size / 2} r={radius} stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" fill="none"
            strokeDasharray={`${circumference} ${circumference}`} strokeDashoffset={dashoffset} />
        </G>
        {/* simple heart icon centered */}
        <G x={size * 0.25} y={size * 0.22}>
          <Path d="M30 15 C30 6, 20 6, 15 11 C10 6, 0 6, 0 15 C0 27, 22 33, 30 45 C38 33, 60 27, 60 15 C60 6, 50 6, 45 11 C40 6, 30 6, 30 15 Z" fill={color} scale={size / 120} />
        </G>
      </Svg>
      <View style={styles.labelContainer} pointerEvents="none">
        <Text style={styles.label}>{Math.round(value * 100)}%</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  labelContainer: { position: 'absolute', alignItems: 'center', justifyContent: 'center' },
  label: { color: '#fff', fontWeight: '700' },
});
