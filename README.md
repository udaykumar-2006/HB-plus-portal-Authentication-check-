# HB+ Portal — Cross-Platform Domain-Restricted Authentication System

[![Live Demo](https://img.shields.io/badge/Live_Demo-Netlify-00C7B7?style=for-the-badge&logo=netlify&logoColor=white)](https://hb-plus-portal-authentication-check.netlify.app/login)
[![Expo SDK 58](https://img.shields.io/badge/Expo-SDK_58-000020?style=for-the-badge&logo=expo&logoColor=white)](https://expo.dev/)
[![Firebase Auth & Firestore](https://img.shields.io/badge/Firebase-Auth_%26_Firestore-FFCA28?style=for-the-badge&logo=firebase&logoColor=black)](https://firebase.google.com/)
[![Platforms](https://img.shields.io/badge/Platforms-Web_%7C_Android_%7C_iOS-4285F4?style=for-the-badge)](#system-architecture--authentication-flow)

A cross-platform **React Native & React Native for Web** authentication portal built with **Expo (SDK 58)** and **Firebase**. The application enforces strict organizational access control—allowing only verified `@hbplus.fit` Google Workspace accounts to sign in, sync user profiles with Role-Based Access Control (RBAC), and access protected routes across **Web**, **Android**, and **iOS**.

🌐 **Live Web Deployment:** [https://hb-plus-portal-authentication-check.netlify.app/login](https://hb-plus-portal-authentication-check.netlify.app/login)

---

## 📋 Requirements vs. Implementation Matrix

| What Was Requested | What We Built | Tech Stack Used | Why This Approach Was Chosen |
| :--- | :--- | :--- | :--- |
| **Cross-Platform Support** (Web, Android, iOS from a single codebase) | Unified Expo Router application supporting browser popups on Web and native OAuth deep-link redirects on iOS/Android (`scheme: "hbplus"`). | **React Native, Expo SDK 58, Expo Router, React Native for Web** | Eliminates duplicate codebases while adapting natively to each platform's OAuth lifecycle (`signInWithPopup` on Web vs. `expo-auth-session` ID tokens on mobile). |
| **Google OAuth 2.0 Sign-In** | Platform-aware authentication context handling account selection, credential exchange, loading states, and error normalization. | **Firebase Authentication (`GoogleAuthProvider`), `expo-auth-session`, `expo-web-browser`** | Provides secure, zero-password authentication backed by Google's identity infrastructure and Firebase session persistence. |
| **Strict `@hbplus.fit` Domain Restriction** | Two-layer defense: immediate client-side validation + automatic sign-out with a clear UI error banner, backed by server-side Firestore rules. | **Custom Domain Guard (`domainCheck.js`) + Cloud Firestore Security Rules** | Client-side checks deliver instant, user-friendly feedback without Google's generic pre-filter blocking the UI, while Firestore rules prevent unauthorized API/database bypasses. |
| **User Profile Sync & RBAC** | Automatic creation and synchronization of authenticated user profiles in Firestore upon verified login. | **Cloud Firestore (`userService.js`)** | Persists user metadata, roles, and login timestamps in a scalable NoSQL store locked down by domain-verified security rules. |
| **Production Web Deployment** | Single-page web bundle compiled and hosted publicly with environment-variable injection and SPA routing support. | **Netlify (`npx expo export -p web`)** | Delivers fast global CDN hosting, automatic GitHub CI/CD builds, and clean client-side route handling for `/login` and protected screens. |

---

## 🏗️ System Architecture & Authentication Flow

```text
┌─────────────────────────────────────────────────────────────────────────┐
│                        User Clicks "Sign in with Google"                │
└────────────────────────────────────┬────────────────────────────────────┘
                                     │
                 ┌───────────────────┴───────────────────┐
                 ▼                                       ▼
      [Platform.OS === 'web']               [Platform.OS === 'ios' | 'android']
   GoogleAuthProvider + Popup            Google.useIdTokenAuthRequest (PKCE)
   (prompt: 'select_account')             Custom URI Redirect (hbplus://)
                 │                                       │
                 └───────────────────┬───────────────────┘
                                     ▼
                  Firebase Auth (onAuthStateChanged)
                                     │
                                     ▼
               ┌───────────────────────────────────────────┐
               │   Domain Check: email.endsWith('@hbplus.fit') │
               └─────────┬───────────────────────┬─────────┘
                         │ NO                    │ YES
                         ▼                       ▼
           1. Immediate signOut(auth)      1. syncUserProfile() in Firestore
           2. Trigger rejectionLockRef     2. Firestore Rules verify token email
           3. Render Red Error Banner      3. Grant Access & Route to Portal
```

## 🔒 How Domain Restriction Works

Domain enforcement is implemented as a **two-layer security gate** spanning both the client application and Cloud Firestore backend:

1. **Unfiltered Google Account Selection (`prompt: 'select_account'`):**
   Instead of passing Google's hosted-domain (`hd: "hbplus.fit"`) query parameter—which causes Google's OAuth popup to reject external accounts (such as `@gmail.com`) at Google's login screen before returning control to the app—the app allows any user to complete Google Sign-In so the application can handle the rejection gracefully in its own UI.
2. **Client-Side Domain Validation (`utils/domainCheck.js` & `context/AuthContext.js`):**
   Immediately upon receiving `firebaseUser`, the app normalizes and checks `email.toLowerCase().endsWith('@hbplus.fit')`:
   * **If unauthorized (e.g., `@gmail.com`):** `AuthContext` immediately calls `await signOut(auth)` before any Firestore read/write or navigation occurs, activates a race-condition guard (`rejectionLockRef`) so `onAuthStateChanged` does not wipe the error state, and renders the red domain-restriction error banner on the login screen.
   * **If authorized (`@hbplus.fit`):** The user's profile and role (`Admin` / `User`) are synced via `syncUserProfile()` in Cloud Firestore and access is granted to the protected dashboard.
3. **Protected Route Guards (Expo Router):**
   Unauthenticated or rejected users attempting to visit protected dashboard URLs directly are automatically redirected back to `/login`.
4. **Server-Side Database Enforcement (`firestore.rules`):**
   Even if a request bypasses the frontend client, Cloud Firestore Security Rules verify `request.auth != null && request.auth.token.email.matches('.*@hbplus[.]fit$')` before permitting any document read or write.

### Why Google's `hd` Parameter (`hd: "hbplus.fit"`) Was Omitted

Passing Google's hosted-domain (`hd`) query parameter causes Google's OAuth popup to reject external emails (such as `@gmail.com`) at Google's login screen before returning control to the application—preventing the app's custom domain-restriction banner from ever rendering.

By passing only `prompt: 'select_account'` to Google and validating `firebaseUser.email` inside `AuthContext.js`:

1. Any user can attempt to sign in with their Google account.
2. Non-`@hbplus.fit` accounts are **immediately signed out** (`await signOut(auth)`) before any profile data is read or written.
3. A race-condition guard (`rejectionLockRef`) ensures `onAuthStateChanged` does not clear the error state prematurely, reliably displaying the red domain-restriction banner on the login screen.
4. Even if someone bypasses the frontend, **Firestore Security Rules** independently verify `request.auth.token.email.matches('.*@hbplus[.]fit$')` on the backend.

---

## 🛠️ Tech Stack

* **Frontend Framework:** React Native, Expo (SDK 58), Expo Router, React Native for Web
* **Authentication:** Firebase Authentication (`firebase/auth`), `expo-auth-session`, `expo-web-browser`
* **Database & Security:** Cloud Firestore (`firebase/firestore`), Firestore Security Rules
* **Native Identifiers:** Bundle ID / Package Name `fit.hbplus.portal`, Custom URI Scheme `hbplus`
* **Deployment & Tooling:** Netlify (Web Hosting), Git/GitHub, Gradle / Android Debug Keystore

---

## 📁 Project Structure

```text
HB+/
├── app/                        # Expo Router file-based navigation (login & protected routes)
├── config/
│   └── firebase.js             # Firebase SDK initialization & environment validation
├── context/
│   └── AuthContext.js          # Cross-platform Google OAuth, domain gate, & session state
├── services/
│   └── userService.js          # Cloud Firestore profile creation & RBAC synchronization
├── utils/
│   └── domainCheck.js          # @hbplus.fit domain validation helpers & error constants
├── assets/                     # App icons, adaptive icons, and web favicons
├── app.json                    # Expo configuration (scheme: "hbplus", fit.hbplus.portal)
├── firestore.rules             # Server-side domain enforcement rules
├── .env.example                # Environment variable template
└── package.json                # Dependencies & build scripts
```

---

## 🚀 Getting Started (Local & Emulator Setup)

### 1. Clone & Install Dependencies

```bash
git clone <your-github-repo-url>
cd HB+
npm install
```

### 2. Configure Environment Variables

Copy `.env.example` to `.env` and populate your Firebase and Google Cloud OAuth Client IDs:

```bash
cp .env.example .env
```

```env
EXPO_PUBLIC_ALLOWED_DOMAIN=hbplus.fit
EXPO_PUBLIC_USE_FIREBASE_EMULATOR=false

# Firebase Web App Configuration
EXPO_PUBLIC_FIREBASE_API_KEY=
EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN=
EXPO_PUBLIC_FIREBASE_PROJECT_ID=
EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET=
EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=
EXPO_PUBLIC_FIREBASE_APP_ID=

# Google Cloud OAuth 2.0 Client IDs
EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID=
EXPO_PUBLIC_GOOGLE_ANDROID_CLIENT_ID=
EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID=
```

### 3. Run on Web

```bash
npx expo start --web
```

Open `http://localhost:8081/login` in your browser.

### 4. Run on Android Emulator (Native Development Build)

Because native Google OAuth relies on custom URI scheme redirects (`hbplus://`), run a native development build rather than Expo Go:

```bash
npx expo prebuild --platform android
npx expo run:android
```

*(Ensure your Android OAuth Client ID in Google Cloud Console matches package name `fit.hbplus.portal` and your local debug keystore's SHA-1 fingerprint.)*

### 5. Run on iOS Simulator (macOS + Xcode Required)

```bash
npx expo prebuild --platform ios
npx expo run:ios
```

*(Ensure your iOS OAuth Client ID in Google Cloud Console matches Bundle ID `fit.hbplus.portal`.)*

---

## 🧪 Verification & Testing Scenarios

1. **Unauthorized Domain Rejection (Verified Live):**
   * Navigate to [https://hb-plus-portal-authentication-check.netlify.app/login](https://hb-plus-portal-authentication-check.netlify.app/login).
   * Click **Sign in with Google** and select any personal `@gmail.com` account.
   * **Expected Result:** Google completes authentication, `AuthContext` immediately signs the user out, blocks Firestore writes, and renders the red domain-restriction error banner on the login screen.
2. **Authorized Workspace Login:**
   * Click **Sign in with Google** and select a valid `@hbplus.fit` account.
   * **Expected Result:** User profile is synced to Cloud Firestore and access is granted to the portal dashboard.
3. **Graceful Cancellation & Network Handling:**
   * Closing the OAuth popup or cancelling the mobile auth sheet cleanly resets `authPending` state and displays a non-crashing user message.
