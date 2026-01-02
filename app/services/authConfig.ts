// Replace with your credentials and keep out of source control for production.
export const googleConfig = {
  androidClientId: process.env.EXPO_GOOGLE_ANDROID_CLIENT_ID || '',
  iosClientId: process.env.EXPO_GOOGLE_IOS_CLIENT_ID || '',
  webClientId: process.env.EXPO_GOOGLE_WEB_CLIENT_ID || '',
};

if (!googleConfig.androidClientId && !googleConfig.iosClientId && !googleConfig.webClientId) {
  // Helpful note for developers while developing locally
  // To get client IDs, follow: https://docs.expo.dev/guides/authentication/#google
}
