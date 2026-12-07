import AsyncStorage from '@react-native-async-storage/async-storage';
import { getApp, getApps, initializeApp } from 'firebase/app';
import * as firebaseAuth from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { Platform } from 'react-native';

import { connectAuthEmulator } from "firebase/auth";
import { connectFirestoreEmulator } from "firebase/firestore";

const firebaseConfig = {
  apiKey: process.env.EXPO_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.EXPO_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.EXPO_PUBLIC_FIREBASE_APP_ID,
};

export const isFirebaseConfigured = Boolean(
  firebaseConfig.apiKey &&
  firebaseConfig.authDomain &&
  firebaseConfig.projectId &&
  firebaseConfig.appId &&
  !firebaseConfig.apiKey.startsWith('your-')
);

let app = null;
let auth = null;
let db = null;

if (isFirebaseConfigured) {
  app = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);
  db = getFirestore(app);

  if (Platform.OS === 'web') {
    auth = firebaseAuth.getAuth(app);
  } else {
    // getReactNativePersistence is only exported on the React Native bundle entry.
    // Guard against double initialization during Metro Fast Refresh.
    try {
      const persistence =
        typeof firebaseAuth.getReactNativePersistence === 'function'
          ? firebaseAuth.getReactNativePersistence(AsyncStorage)
          : undefined;

      auth = persistence
        ? firebaseAuth.initializeAuth(app, { persistence })
        : firebaseAuth.getAuth(app);
    } catch (err) {
      if (err?.code === 'auth/already-initialized') {
        auth = firebaseAuth.getAuth(app);
      } else {
        throw err;
      }
    }
  }
}

if (process.env.EXPO_PUBLIC_USE_FIREBASE_EMULATOR === "true") {
  const host = Platform.OS === "android" ? "10.0.2.2" : "127.0.0.1";
  connectAuthEmulator(auth, `http://${host}:9099`, { disableWarnings: true });
  connectFirestoreEmulator(db, host, 8080);
}

export { app, auth, db };
