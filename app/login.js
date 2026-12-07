import { Feather } from '@expo/vector-icons';
import { Redirect } from 'expo-router';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import ErrorBanner from '../src/components/ErrorBanner';
import GoogleSignInButton from '../src/components/GoogleSignInButton';
import LoadingScreen from '../src/components/LoadingScreen';
import { useAuth } from '../src/context/AuthContext';
import { getAllowedDomain } from '../src/utils/domainCheck';

export default function LoginScreen() {
  const { user, loading, authPending, error, clearError, signInWithGoogle } =
    useAuth();

  if (loading) {
    return <LoadingScreen />;
  }

  if (user) {
    return <Redirect href="/dashboard" />;
  }

  const allowedDomain = getAllowedDomain();

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.card}>
          <View style={styles.brandHeader}>
            <View style={styles.logoBadge}>
              <Text style={styles.logoText}>HB+</Text>
            </View>
            <Text style={styles.title}>HB+ Portal</Text>
            <Text style={styles.subtitle}>Internal Team Portal</Text>
          </View>

          <View style={styles.domainPill}>
            <Feather name="shield" size={14} color="#059669" />
            <Text style={styles.domainText}>
              Restricted to @{allowedDomain} accounts
            </Text>
          </View>

          {error ? (
            <View style={styles.errorContainer}>
              <ErrorBanner message={error} onDismiss={clearError} />
            </View>
          ) : null}

          <View style={styles.actionArea}>
            <GoogleSignInButton
              onPress={signInWithGoogle}
              loading={authPending}
            />
          </View>

          <Text style={styles.footerNote}>
            Sign in with your Google Workspace email to access HB+ coaching,
            wellness operations, and team tools.
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
  scrollContent: {
    flexGrow: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
  },
  card: {
    width: '100%',
    maxWidth: 420,
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    padding: 32,
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.06,
    shadowRadius: 24,
    elevation: 4,
  },
  brandHeader: {
    alignItems: 'center',
    marginBottom: 20,
  },
  logoBadge: {
    width: 60,
    height: 60,
    borderRadius: 18,
    backgroundColor: '#E11D48',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
    shadowColor: '#E11D48',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.22,
    shadowRadius: 10,
    elevation: 3,
  },
  logoText: {
    color: '#FFFFFF',
    fontSize: 22,
    fontWeight: '800',
    letterSpacing: -0.5,
  },
  title: {
    fontSize: 24,
    fontWeight: '800',
    color: '#0F172A',
    letterSpacing: -0.4,
  },
  subtitle: {
    fontSize: 15,
    color: '#64748B',
    fontWeight: '500',
    marginTop: 4,
  },
  domainPill: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#ECFDF5',
    borderWidth: 1,
    borderColor: '#A7F3D0',
    borderRadius: 999,
    paddingHorizontal: 14,
    paddingVertical: 8,
    marginBottom: 20,
  },
  domainText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#065F46',
  },
  errorContainer: {
    marginBottom: 18,
  },
  actionArea: {
    marginBottom: 20,
  },
  footerNote: {
    fontSize: 12.5,
    lineHeight: 18,
    color: '#64748B',
    textAlign: 'center',
  },
});
