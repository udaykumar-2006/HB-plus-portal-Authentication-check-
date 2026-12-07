# HB+ Internal Team Portal (`hbplus.fit`)

Cross-platform internal portal for **HB+** built with **React Native**, **Expo (SDK 58)**, **Expo Router**, **React Native for Web**, **Firebase Auth (Google OAuth 2.0)**, and **Cloud Firestore**.

## Features

- **Single Codebase for Web & Mobile**: Runs in desktop/mobile browsers and on iOS/Android.
- **Google OAuth 2.0**: Uses Firebase `signInWithPopup` on Web and `expo-auth-session` on iOS/Android.
- **Strict Domain Enforcement**: Client-side verification (`src/utils/domainCheck.js`) and server-side `firestore.rules` restrict access strictly to `@hbplus.fit` (configurable via `EXPO_PUBLIC_ALLOWED_DOMAIN`).
- **Protected Routes**: Expo Router redirects unauthenticated users from `/dashboard` to `/login` and authenticated users from `/login` to `/dashboard`.
- **Firestore User Directory & RBAC**: Syncs verified team members to `users/{uid}` and unlocks an Admin Panel on the Dashboard when `role === "admin"`.

---

## 1. Project Setup

Install dependencies (if cloning fresh):

```bash
npm install
```

Copy the environment template:

```bash
cp .env.example .env
```

---

## 2. Firebase & Google OAuth Configuration

### Step A: Create Firebase Project & Firestore
1. Go to the [Firebase Console](https://console.firebase.google.com/) and create a project.
2. Add a **Web App** in **Project Settings** and copy the SDK keys into `.env`:
   - `EXPO_PUBLIC_FIREBASE_API_KEY`
   - `EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN`
   - `EXPO_PUBLIC_FIREBASE_PROJECT_ID`
   - `EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET`
   - `EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID`
   - `EXPO_PUBLIC_FIREBASE_APP_ID`
3. Enable **Authentication → Sign-in method → Google**.
   - Note the **Web SDK configuration → Web client ID** for `EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID`.
   - Under **Authentication → Settings → Authorized domains**, ensure `localhost` (for local dev) and your production web domain are listed.
4. Create a **Cloud Firestore** database and deploy `firestore.rules`:
   ```bash
   firebase deploy --only firestore:rules
   ```

### Step B: Mobile Google OAuth Client IDs (iOS & Android)
1. Open [Google Cloud Console → APIs & Services → Credentials](https://console.cloud.google.com/apis/credentials) for your Firebase project.
2. Create an **OAuth Client ID** for:
   - **iOS**: Bundle ID `fit.hbplus.portal` (matches `app.json`) → set `EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID`.
   - **Android**: Package name `fit.hbplus.portal` + your debug/release SHA-1 fingerprint → set `EXPO_PUBLIC_GOOGLE_ANDROID_CLIENT_ID`.
   - **Web application**: Copy the Web Client ID → set `EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID`.

### Step C: Promote the First Admin
New accounts default to `role: "user"` (enforced by `firestore.rules`). To promote your first admin:
1. Sign in once with an `@hbplus.fit` account so your `users/{uid}` document is created.
2. In **Firebase Console → Firestore Database**, open `users/{uid}` and change `role` from `"user"` to `"admin"`.
3. Refresh the Dashboard — the **Admin Panel** will appear, allowing you to toggle roles for other team members from the UI.

---

## 3. Running the App

### Web (Browser)
```bash
npx expo start --web
```

### Android Emulator / iOS Simulator
```bash
npx expo start
```
Then press `a` for Android or `i` for iOS. For native OAuth deep linking in standalone/dev builds, run:
```bash
npx expo run:android
# or
npx expo run:ios
```

---

## Folder Structure

```text
app/
  _layout.js        # Root navigator & auth route guard
  index.js          # Entry redirect (/dashboard or /login)
  login.js          # HB+ Login screen
  dashboard.js      # Protected Dashboard + conditional Admin Panel
src/
  config/
    firebase.js     # Cross-platform Firebase App, Auth, and Firestore init
  context/
    AuthContext.js  # Auth state, Google OAuth (Web + Mobile), domain checks
  services/
    userService.js  # Firestore user profile sync and role management
  utils/
    domainCheck.js  # Strict email domain validation
  components/
    AdminUserList.js
    ErrorBanner.js
    GoogleSignInButton.js
    LoadingScreen.js
    RoleBadge.js
firestore.rules     # Server-side @hbplus.fit & RBAC security rules
```
