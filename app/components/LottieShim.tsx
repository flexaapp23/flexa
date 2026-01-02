import React, { forwardRef } from 'react';
import { Image, Platform, StyleSheet, View } from 'react-native';

// A minimal shim that exposes a compatible API to the project's usage of LottieView.
// - On native platforms it dynamically imports `lottie-react-native` and forwards the ref.
// - On web it renders a lightweight fallback (SVG spinner) to avoid requiring build-time
//   installation of web Lottie libs. This keeps web dev fast and error-free during temp fixes.

const WebFallback = () => (
  <View style={styles.container}>
    <Image
      source={{ uri: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 100 100"><circle cx="50" cy="50" r="35" stroke="%23007aff" stroke-width="8" fill="none" opacity="0.2"/><path d="M50 15a35 35 0 0 1 0 70" stroke="%23007aff" stroke-width="8" stroke-linecap="round" fill="none"><animateTransform attributeName="transform" type="rotate" from="0 50 50" to="360 50 50" dur="1s" repeatCount="indefinite"/></path></svg>' }}
      style={{ width: 48, height: 48 }}
    />
  </View>
);

const LottieShim = forwardRef((props: any, ref: any) => {
  if (Platform.OS === 'web') {
    // Render web fallback — accepts similar props used by the app (source, autoPlay, loop, style)
    return <WebFallback />;
  }

  // Native: lazily import lottie-react-native to keep web bundling safe
  const LottieView = require('lottie-react-native').default;
  // @ts-ignore forward the ref and props
  return <LottieView ref={ref} {...props} />;
});

LottieShim.displayName = 'LottieShim';

const styles = StyleSheet.create({
  container: {
    justifyContent: 'center',
    alignItems: 'center',
  },
});

export default LottieShim;
