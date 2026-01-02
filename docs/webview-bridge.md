# Webview Bridge (Mobile ↔ Web)

This document explains how to use the WebView bridge in this project.

## Overview
- The native side uses `components/WebviewBridge.tsx` which wraps `react-native-webview` and integrates:
  - `@webview-bridge/react-native` (already installed)
  - `react-native-permissions` for camera/gallery permission checks
  - `expo-intent-launcher` for Android intents (open other apps)

## Usage
1. Import component:

```tsx
import WebviewBridge from '../components/WebviewBridge';

// in screen/component
<WebviewBridge uri={'https://your-web-bridge-page.example.com'} />
```

2. Web page expectations:
- The injected helper `window.bridge.send({ type, payload })` is available for sending messages
- The web page should `window.addEventListener('message', ...)` to receive messages from native

3. Example messages
- `{ type: 'requestCamera' }` → native will request camera permission and reply `{ type: 'cameraPermissionResult', payload: { ok: true } }`
- `{ type: 'openExternal', payload: { url: 'https://example.com', action: 'android.intent.action.VIEW' } }` → native attempts to open URL or launch intent
- `{ type: 'deepLink', payload: { link: 'myapp://route/path' } }` → opens deep link via `Linking`

## Permissions
- Camera permission flow uses `react-native-permissions`. On iOS you must add `NSCameraUsageDescription` to `Info.plist`. On Android ensure runtime permission strings are present in `AndroidManifest.xml`.

## Notes
- This bridge uses a minimal, generic message envelope so it's easy to extend without breaking compatibility.
- For advanced use cases you may want to implement message IDs and request/response correlation.
