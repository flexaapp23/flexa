import React from 'react';
import { View, ViewProps } from 'react-native';

interface Props extends ViewProps {
  spacing?: number;
  children: React.ReactNode;
}

export default function HStack({ spacing = 8, children, style, ...rest }: Props) {
  const arr = React.Children.toArray(children);
  return (
    <View style={[{ flexDirection: 'row', alignItems: 'center' }, style]} {...rest}>
      {arr.map((child, idx) => (
        <View key={idx} style={idx === arr.length - 1 ? undefined : { marginRight: spacing }}>
          {child}
        </View>
      ))}
    </View>
  );
}
