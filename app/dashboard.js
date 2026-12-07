import { Feather } from '@expo/vector-icons';
import { Redirect } from 'expo-router';
import { useState } from 'react';
import {
  ActivityIndicator,
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import AdminUserList from '../src/components/AdminUserList';
import LoadingScreen from '../src/components/LoadingScreen';
import RoleBadge from '../src/components/RoleBadge';
import { useAuth } from '../src/context/AuthContext';
import { getAllowedDomain } from '../src/utils/domainCheck';

const PORTAL_CARDS = [
  {
    id: 'coaching',
    icon: 'activity',
    accent: '#E11D48',
    tint: '#FFF1F2',
    title: 'Member Coaching',
    metric: 'Active Roster',
    description:
      'Review daily training check-ins, mobility notes, and personalized fitness plans.',
  },
  {
    id: 'wellness',
    icon: 'heart',
    accent: '#059669',
    tint: '#ECFDF5',
    title: 'Holistic Wellness',
    metric: 'Protocols Ready',
    description:
      'Access recovery playbooks, sleep guidance, and nutrition resources for clients.',
  },
  {
    id: 'studio',
    icon: 'calendar',
    accent: '#0284C7',
    tint: '#F0F9FF',
    title: 'Team & Studio Ops',
    metric: 'All Systems Nominal',
    description:
      'Coordinate practitioner availability, studio shifts, and internal handoffs.',
  },
  {
    id: 'security',
    icon: 'lock',
    accent: '#475569',
    tint: '#F1F5F9',
    title: 'Session Security',
    metric: 'Firebase OAuth 2.0',
    description:
      'Protected by verified corporate domain checks and server-side Firestore rules.',
  },
];

function getInitials(name, email) {
  const source = (name || email || 'HB').trim();
  const parts = source.split(/\s+/);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }
  return source.slice(0, 2).toUpperCase();
}

export default function DashboardScreen() {
  const { user, loading, logout } = useAuth();
  const { width } = useWindowDimensions();
  const [signingOut, setSigningOut] = useState(false);

  if (loading) {
    return <LoadingScreen message="Loading dashboard..." />;
  }

  if (!user) {
    return <Redirect href="/login" />;
  }

  const isWide = width >= 768;
  const isAdmin = user.role === 'admin';
  const allowedDomain = getAllowedDomain();

  const handleLogout = async () => {
    setSigningOut(true);
    try {
      await logout();
    } finally {
      setSigningOut(false);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.navbar}>
        <View style={styles.navInner}>
          <View style={styles.navBrand}>
            <View style={styles.logoMark}>
              <Text style={styles.logoText}>HB+</Text>
            </View>
            <View>
              <Text style={styles.navTitle}>HB+ Portal</Text>
              <Text style={styles.navSub}>hbplus.fit</Text>
            </View>
          </View>

          <View style={styles.navRight}>
            <View style={styles.profileCluster}>
              {user.photoURL ? (
                <Image
                  source={{ uri: user.photoURL }}
                  style={styles.avatar}
                />
              ) : (
                <View style={styles.avatarFallback}>
                  <Text style={styles.avatarInitials}>
                    {getInitials(user.name, user.email)}
                  </Text>
                </View>
              )}

              {isWide ? (
                <View style={styles.profileText}>
                  <Text style={styles.profileName} numberOfLines={1}>
                    {user.name}
                  </Text>
                  <Text style={styles.profileEmail} numberOfLines={1}>
                    {user.email}
                  </Text>
                </View>
              ) : null}

              <RoleBadge role={user.role} />
            </View>

            <Pressable
              onPress={handleLogout}
              disabled={signingOut}
              style={({ pressed }) => [
                styles.logoutBtn,
                pressed && styles.logoutBtnPressed,
                signingOut && styles.logoutBtnDisabled,
              ]}
            >
              {signingOut ? (
                <ActivityIndicator size="small" color="#334155" />
              ) : (
                <>
                  <Feather name="log-out" size={15} color="#334155" />
                  <Text style={styles.logoutLabel}>Logout</Text>
                </>
              )}
            </Pressable>
          </View>
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.container}>
          <View style={styles.heroCard}>
            <View style={styles.heroTop}>
              <View style={styles.heroTextGroup}>
                <Text style={styles.greeting}>
                  Welcome back, {user.name?.split(' ')[0] || 'Team Member'}
                </Text>
                <Text style={styles.heroSubtitle}>
                  Signed in as {user.email}
                </Text>
              </View>

              <View style={styles.verifiedPill}>
                <Feather name="check-circle" size={15} color="#059669" />
                <Text style={styles.verifiedText}>
                  Domain Verified · @{allowedDomain}
                </Text>
              </View>
            </View>

            <View style={styles.statusStrip}>
              <View style={styles.statusItem}>
                <Text style={styles.statusLabel}>Access Level</Text>
                <View style={styles.statusValueRow}>
                  <RoleBadge role={user.role} />
                </View>
              </View>
              <View style={styles.statusItem}>
                <Text style={styles.statusLabel}>Account Status</Text>
                <Text style={styles.statusValue}>Active & Verified</Text>
              </View>
              <View style={styles.statusItem}>
                <Text style={styles.statusLabel}>Workspace</Text>
                <Text style={styles.statusValue}>HB+ Internal</Text>
              </View>
            </View>
          </View>

          <Text style={styles.sectionTitle}>Wellness Portal Overview</Text>
          <View style={styles.grid}>
            {PORTAL_CARDS.map((card) => (
              <View
                key={card.id}
                style={[styles.card, isWide ? styles.cardHalf : styles.cardFull]}
              >
                <View style={styles.cardHeader}>
                  <View
                    style={[
                      styles.cardIconWrap,
                      { backgroundColor: card.tint },
                    ]}
                  >
                    <Feather name={card.icon} size={18} color={card.accent} />
                  </View>
                  <Text style={styles.cardMetric}>{card.metric}</Text>
                </View>
                <Text style={styles.cardTitle}>{card.title}</Text>
                <Text style={styles.cardDescription}>{card.description}</Text>
              </View>
            ))}
          </View>

          {isAdmin ? (
            <View style={styles.adminSection}>
              <AdminUserList currentUser={user} />
            </View>
          ) : null}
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
  navbar: {
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
  },
  navInner: {
    width: '100%',
    maxWidth: 1080,
    alignSelf: 'center',
    paddingHorizontal: 20,
    paddingVertical: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  navBrand: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  logoMark: {
    width: 38,
    height: 38,
    borderRadius: 11,
    backgroundColor: '#E11D48',
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '800',
    letterSpacing: -0.4,
  },
  navTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#0F172A',
  },
  navSub: {
    fontSize: 11.5,
    color: '#64748B',
    fontWeight: '500',
  },
  navRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  profileCluster: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  avatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#E2E8F0',
  },
  avatarFallback: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#0F172A',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarInitials: {
    color: '#FFFFFF',
    fontSize: 12.5,
    fontWeight: '700',
  },
  profileText: {
    maxWidth: 180,
  },
  profileName: {
    fontSize: 13.5,
    fontWeight: '600',
    color: '#0F172A',
  },
  profileEmail: {
    fontSize: 12,
    color: '#64748B',
  },
  logoutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  logoutBtnPressed: {
    backgroundColor: '#F1F5F9',
  },
  logoutBtnDisabled: {
    opacity: 0.6,
  },
  logoutLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: '#334155',
  },
  scrollContent: {
    padding: 20,
    paddingBottom: 40,
  },
  container: {
    width: '100%',
    maxWidth: 1080,
    alignSelf: 'center',
  },
  heroCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    padding: 22,
    marginBottom: 24,
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 2,
  },
  heroTop: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: 12,
    marginBottom: 18,
  },
  heroTextGroup: {
    flex: 1,
    minWidth: 220,
  },
  greeting: {
    fontSize: 22,
    fontWeight: '800',
    color: '#0F172A',
    letterSpacing: -0.3,
  },
  heroSubtitle: {
    fontSize: 14,
    color: '#64748B',
    marginTop: 4,
  },
  verifiedPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    backgroundColor: '#ECFDF5',
    borderWidth: 1,
    borderColor: '#A7F3D0',
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  verifiedText: {
    fontSize: 12.5,
    fontWeight: '600',
    color: '#065F46',
  },
  statusStrip: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 16,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
  },
  statusItem: {
    minWidth: 140,
    flex: 1,
  },
  statusLabel: {
    fontSize: 12,
    fontWeight: '500',
    color: '#64748B',
    marginBottom: 6,
  },
  statusValueRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  statusValue: {
    fontSize: 14,
    fontWeight: '600',
    color: '#0F172A',
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#0F172A',
    marginBottom: 14,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 14,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    padding: 18,
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.03,
    shadowRadius: 6,
    elevation: 1,
  },
  cardHalf: {
    width: '48.8%',
  },
  cardFull: {
    width: '100%',
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 14,
  },
  cardIconWrap: {
    width: 38,
    height: 38,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardMetric: {
    fontSize: 12,
    fontWeight: '600',
    color: '#64748B',
    backgroundColor: '#F8FAFC',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  cardTitle: {
    fontSize: 15.5,
    fontWeight: '700',
    color: '#0F172A',
    marginBottom: 6,
  },
  cardDescription: {
    fontSize: 13.5,
    lineHeight: 20,
    color: '#475569',
  },
  adminSection: {
    marginTop: 24,
  },
});
