# Welcome to your Expo app 👋

This is an [Expo](https://expo.dev) project created with [`create-expo-app`](https://www.npmjs.com/package/create-expo-app).

## Get started

1. Install dependencies

   ```bash
   npm install
   ```

2. Start the app

   - Preferred: use Node 20+ (see `.nvmrc`).

   ```bash
   npx expo start
   ```

   - If you can't upgrade Node, use the included polyfill script (works around some ES2023 methods):

   ```bash
   npm run start:polyfill
   ```

Developer features
- In Settings you'll find an "Analytics & Dev" section (dev-only toggle visible in __DEV__) where you can view/reset AI Toolbox logs and toggle a developer flag to unlock premium tools for testing.

   - To run on Android emulator:

   ```bash
   npm run android
   ```

   - To run on a device with Expo Go, start the tunnel and open the QR in Expo Go.


In the output, you'll find options to open the app in a

- [development build](https://docs.expo.dev/develop/development-builds/introduction/)
- [Android emulator](https://docs.expo.dev/workflow/android-studio-emulator/)
- [iOS simulator](https://docs.expo.dev/workflow/ios-simulator/)
- [Expo Go](https://expo.dev/go), a limited sandbox for trying out app development with Expo

You can start developing by editing the files inside the **app** directory. This project uses [file-based routing](https://docs.expo.dev/router/introduction).

## Build (Android)

To build and run the Android native project you must have Android Studio and the Android SDK installed and configured.

1. Ensure required tools are installed (Android Studio, Android SDK, Java 11+).
2. Generate native project files (prebuild):

```bash
npx expo prebuild --platform android
```

3. Open the generated `android` folder in Android Studio or run from the command line:

```bash
# from project root
npx expo run:android
# or directly with Gradle (in android/)
cd android && ./gradlew assembleDebug
```

Notes:
- The project uses `expo-build-properties` for setting `compileSdkVersion` and the iOS `deploymentTarget`.
- If you see plugin errors during prebuild, ensure the packages in `package.json` match the Expo SDK and run `npm install` again.
- Building on CI or locally requires proper Android SDK licensing and environment variables (ANDROID_HOME / ANDROID_SDK_ROOT).

## Supabase Quick Start (Frontend + DB)
1. Create a Supabase project and copy the **Project URL** and **anon public key**.
2. Run the SQL in `supabase/schema.sql` in the Supabase SQL editor to create tables and seeds.
3. Copy the values into a root `.env` file (see `.env.example`):
   - EXPO_PUBLIC_SUPABASE_URL
   - EXPO_PUBLIC_SUPABASE_ANON_KEY
   - EXPO_PUBLIC_SUPABASE_REDIRECT_URL (e.g. exp://127.0.0.1:19000 or your app scheme)

   Note: **Only** put public keys/config that the app needs in this root `.env` (vars beginning with `EXPO_PUBLIC_`). Keep secret API keys (LLM/moderation keys) out of the app and place them in backend-only files such as `backend/.env` or `server/.env`.

Notes on Supabase magic link (email OTP) and mobile deep links:
- In Supabase Auth settings, add your app's redirect URL (e.g. `exp://...` for Expo or a custom scheme like `myapp://callback`).
- The app now listens for incoming deep links and will attempt to exchange the link for a session automatically. If you use a custom scheme, ensure it's configured in `app.json` (`scheme`) and in your Supabase redirect settings.
- On web the SDK handles the redirect automatically; for native, your app will parse the link and set the session if tokens are present.

4. Start Expo:
   - npx expo start --web -c

You can find frontend Supabase client in `app/services/supabase.ts`. The chat UI scaffold is in `app/chat/RoomScreen.tsx` and related components.

## Get a fresh project

When you're ready, run:

```bash
npm run reset-project
```

This command will move the starter code to the **app-example** directory and create a blank **app** directory where you can start developing.

## Continuous Integration

This project includes a minimal GitHub Actions workflow that runs type checking and ESLint on Node 20.x. Pushes and pull requests to `main` will run it automatically.

## Learn more

To learn more about developing your project with Expo, look at the following resources:

- [Expo documentation](https://docs.expo.dev/): Learn fundamentals, or go into advanced topics with our [guides](https://docs.expo.dev/guides).
- [Learn Expo tutorial](https://docs.expo.dev/tutorial/introduction/): Follow a step-by-step tutorial where you'll create a project that runs on Android, iOS, and the web.

## Join the community

Join our community of developers creating universal apps.

- [Expo on GitHub](https://github.com/expo/expo): View our open source platform and contribute.
- [Discord community](https://chat.expo.dev): Chat with Expo users and ask questions.
