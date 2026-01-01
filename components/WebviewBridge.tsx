import * as IntentLauncher from 'expo-intent-launcher';
import * as LinkingExpo from 'expo-linking';
import React, { useCallback, useEffect, useRef } from 'react';
import { Alert, Linking, Platform } from 'react-native';
import { PERMISSIONS, request, RESULTS } from 'react-native-permissions';
import { WebView, WebViewMessageEvent } from 'react-native-webview';

// Simple typed message format
type BridgeMessage = {
  type: string;
  id?: string;
  payload?: any;
};

export default function WebviewBridge({ uri }: { uri: string }) {
  const webviewRef = useRef<WebView>(null);

  // Request camera permission as an example
  const requestCameraPermission = async () => {
    try {
      const permission = Platform.select({
        ios: PERMISSIONS.IOS.CAMERA,
        android: PERMISSIONS.ANDROID.CAMERA,
      }) as any;

      if (!permission) return false;
      const res = await request(permission);
      return res === RESULTS.GRANTED;
    } catch (e) {
      return false;
    }
  };

  // Send message to web side
  const postMessage = useCallback((msg: BridgeMessage) => {
    const json = JSON.stringify(msg);
    webviewRef.current?.postMessage(json);
  }, []);

  // Handle messages from the web side
  const onMessage = useCallback(async (e: WebViewMessageEvent) => {
    try {
      const data = JSON.parse(e.nativeEvent.data) as BridgeMessage;
      switch (data.type) {
        case 'requestCamera': {
          const ok = await requestCameraPermission();
          postMessage({ type: 'cameraPermissionResult', payload: { ok } });
          break;
        }
        case 'openExternal': {
          const url = data.payload?.url;
          if (!url) break;

          // Prefer Linking to open URL; for Android intents we can use IntentLauncher
          if (Platform.OS === 'android' && data.payload?.action) {
            // Example: { action: 'android.intent.action.VIEW', url }
            IntentLauncher.startActivityAsync({
              action: data.payload.action,
              data: url,
            }).catch((err: any) => {
              Linking.openURL(url).catch(() => {
                Alert.alert('Cannot open URL');
              });
            });
          } else {
            Linking.openURL(url).catch(() => {
              Alert.alert('Cannot open URL');
            });
          }
          break;
        }
        case 'deepLink': {
          const link = data.payload?.link as string | undefined;
          if (link) {
            LinkingExpo.openURL(link).catch(() => {
              Alert.alert('Cannot open link');
            });
          }
          break;
        }
        default:
          // unknown message
          break;
      }
    } catch (err) {
      // ignore
    }
  }, [postMessage]);

  // Inject a small helper on web side to make postMessage typed
  const injectedJavaScript = `
(function () {
  if (window.__bridgeInjected) return;
  window.__bridgeInjected = true;
  window.bridge = {
    send: (msg) => window.ReactNativeWebView.postMessage(JSON.stringify(msg)),
    onMessage: null,
  };
  document.addEventListener('message', function (e) {
    try { const m = JSON.parse(e.data); if (window.bridge && typeof window.bridge.onMessage === 'function') window.bridge.onMessage(m); } catch (err) {}
  });
  window.addEventListener('message', function (e) {
    try { const m = e.data; if (window.bridge && typeof window.bridge.onMessage === 'function') window.bridge.onMessage(m); } catch (err) {}
  });
})();
true;`;

  useEffect(() => {
    // Example: notify web that native side is ready
    const t = setTimeout(() => {
      postMessage({ type: 'nativeReady' });
    }, 500);
    return () => clearTimeout(t);
  }, [postMessage]);

  return (
    <WebView
      ref={webviewRef}
      source={{ uri }}
      onMessage={onMessage}
      injectedJavaScript={injectedJavaScript}
      originWhitelist={["*"]}
      javaScriptEnabled
      domStorageEnabled
      startInLoadingState
      allowsInlineMediaPlayback
      onError={(syntheticEvent) => {
        // Optionally log errors
        const nativeEvent = syntheticEvent.nativeEvent;
        console.warn('WebView error: ', nativeEvent);
      }}
    />
  );
}
