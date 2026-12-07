import * as Google from 'expo-auth-session/providers/google';
import * as WebBrowser from 'expo-web-browser';
import {
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithCredential,
  signInWithPopup,
  signOut,
} from 'firebase/auth';
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from 'react';
import { Platform } from 'react-native';
import { auth, isFirebaseConfigured } from '../config/firebase';
import { getUserProfile, syncUserProfile } from '../services/userService';
import {
  DOMAIN_ERROR_MESSAGE,
  isAllowedDomain,
} from '../utils/domainCheck';

WebBrowser.maybeCompleteAuthSession();

const AuthContext = createContext(null);

function formatAuthError(err) {
  const code = err?.code || '';
  if (
    code === 'auth/popup-closed-by-user' ||
    code === 'auth/cancelled-popup-request'
  ) {
    return 'Sign-in was cancelled. Please try again when ready.';
  }
  if (code === 'auth/popup-blocked') {
    return 'Pop-up was blocked by your browser. Please allow pop-ups and try again.';
  }
  if (code === 'auth/network-request-failed') {
    return 'Network error while signing in. Check your connection and try again.';
  }
  if (code === 'permission-denied') {
    return DOMAIN_ERROR_MESSAGE;
  }
  return err?.message || 'Unable to sign in right now. Please try again.';
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [authPending, setAuthPending] = useState(false);
  const [error, setError] = useState(null);

  // Tracks an active signInWithPopup/signInWithCredential call so
  // onAuthStateChanged does not double-sync or clear domain errors prematurely.
  const rejectionLockRef = useRef(false);

  const iosClientId = process.env.EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID || '';
  const androidClientId = process.env.EXPO_PUBLIC_GOOGLE_ANDROID_CLIENT_ID || '';
  const webClientId = process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID || '';

  // Pass empty strings as fallbacks so expo-auth-session's invariantClientId
  // check does not throw before the user attempts mobile sign-in.
  const [request, response, promptAsync] = Google.useIdTokenAuthRequest({
    iosClientId,
    androidClientId,
    webClientId,
    selectAccount: true,
  });

  const handleVerifiedUser = useCallback(async (firebaseUser) => {
    if (!isAllowedDomain(firebaseUser.email)) {
      rejectionLockRef.current = true;
      try {
        await signOut(auth);
      } finally {
        setUser(null);
        setError(DOMAIN_ERROR_MESSAGE);
        setAuthPending(false);
        setLoading(false);
        rejectionLockRef.current = false;
      }
      return;
    }

    try {
      const profile = await syncUserProfile(firebaseUser);
      setUser(profile);
      setError(null);
    } catch (err) {
      await signOut(auth).catch(() => {});
      setUser(null);
      setError(formatAuthError(err));
    } finally {
      setAuthPending(false);
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!isFirebaseConfigured || !auth) {
      setLoading(false);
      return;
    }

    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (!firebaseUser) {
        setUser(null);
        setLoading(false);
        if (!rejectionLockRef.current) {
          setAuthPending(false);
        }
        return;
      }

      await handleVerifiedUser(firebaseUser);
    });

    return unsubscribe;
  }, [handleVerifiedUser]);

  // Complete native mobile OAuth after expo-auth-session returns an ID token.
  useEffect(() => {
    if (Platform.OS === 'web' || !response) return;

    if (response.type === 'cancel' || response.type === 'dismiss') {
      setAuthPending(false);
      setError('Sign-in was cancelled. Please try again when ready.');
      return;
    }

    if (response.type === 'error') {
      setAuthPending(false);
      setError(
        response.error?.message || 'Google authentication failed. Please try again.'
      );
      return;
    }

    if (response.type === 'success') {
      const idToken =
        response.params?.id_token || response.authentication?.idToken;

      if (!idToken) {
        setAuthPending(false);
        setError('Google sign-in did not return an ID token.');
        return;
      }

      const credential = GoogleAuthProvider.credential(idToken);
      signInWithCredential(auth, credential).catch((err) => {
        setAuthPending(false);
        setError(formatAuthError(err));
      });
    }
  }, [response]);

  const signInWithGoogle = useCallback(async () => {
    if (!isFirebaseConfigured || !auth) {
      setError(
        'Firebase environment variables are missing. Copy .env.example to .env and fill in your credentials.'
      );
      return;
    }

    setError(null);
    setAuthPending(true);

    if (Platform.OS === 'web') {
      try {
        const provider = new GoogleAuthProvider();
        provider.setCustomParameters({
          prompt: 'select_account',
        });
        await signInWithPopup(auth, provider);
      } catch (err) {
        setAuthPending(false);
        setError(formatAuthError(err));
      }
      return;
    }

    const missingClient =
      (Platform.OS === 'ios' && !iosClientId) ||
      (Platform.OS === 'android' && !androidClientId);

    if (missingClient) {
      setAuthPending(false);
      setError(
        `Missing Google ${Platform.OS === 'ios' ? 'iOS' : 'Android'} OAuth Client ID in .env.`
      );
      return;
    }

    if (!request) {
      setAuthPending(false);
      setError('Google sign-in is still initializing. Please try again.');
      return;
    }

    try {
      await promptAsync();
    } catch (err) {
      setAuthPending(false);
      setError(formatAuthError(err));
    }
  }, [androidClientId, iosClientId, promptAsync, request]);

  const logout = useCallback(async () => {
    if (!auth) {
      setUser(null);
      return;
    }

    setError(null);
    await signOut(auth);
    setUser(null);
  }, []);

  const refreshProfile = useCallback(async () => {
    if (!auth?.currentUser) return null;
    const latest = await getUserProfile(auth.currentUser.uid);
    if (latest) {
      setUser(latest);
    }
    return latest;
  }, []);

  const clearError = useCallback(() => setError(null), []);

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        authPending,
        error,
        clearError,
        signInWithGoogle,
        logout,
        refreshProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return ctx;
}
