import { Feather } from '@expo/vector-icons';
import { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Image,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { fetchAllUsers, updateUserRole } from '../services/userService';
import ErrorBanner from './ErrorBanner';
import RoleBadge from './RoleBadge';

function getInitials(name, email) {
  const source = (name || email || 'HB').trim();
  const parts = source.split(/\s+/);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }
  return source.slice(0, 2).toUpperCase();
}

export default function AdminUserList({ currentUser }) {
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updatingUid, setUpdatingUid] = useState(null);
  const [error, setError] = useState(null);

  const loadMembers = useCallback(async () => {
    setError(null);
    setLoading(true);
    try {
      const list = await fetchAllUsers();
      setMembers(list);
    } catch (err) {
      setError(err?.message || 'Could not load team directory.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadMembers();
  }, [loadMembers]);

  const handleToggleRole = async (member) => {
    const targetUid = member.uid || member.id;
    const nextRole = member.role === 'admin' ? 'user' : 'admin';

    setError(null);
    setUpdatingUid(targetUid);
    try {
      await updateUserRole(targetUid, nextRole);
      setMembers((prev) =>
        prev.map((item) =>
          (item.uid || item.id) === targetUid ? { ...item, role: nextRole } : item
        )
      );
    } catch (err) {
      setError(err?.message || 'Failed to update user role.');
    } finally {
      setUpdatingUid(null);
    }
  };

  return (
    <View style={styles.panel}>
      <View style={styles.header}>
        <View style={styles.titleRow}>
          <View style={styles.iconWrap}>
            <Feather name="users" size={18} color="#BE123C" />
          </View>
          <View>
            <Text style={styles.title}>Admin Panel · Team Access</Text>
            <Text style={styles.subtitle}>
              Manage roles for verified HB+ team members
            </Text>
          </View>
        </View>

        <Pressable
          onPress={loadMembers}
          disabled={loading}
          style={({ pressed }) => [
            styles.refreshBtn,
            pressed && styles.refreshBtnPressed,
          ]}
        >
          <Feather name="refresh-cw" size={14} color="#334155" />
          <Text style={styles.refreshLabel}>Refresh</Text>
        </Pressable>
      </View>

      {error ? (
        <View style={styles.errorWrap}>
          <ErrorBanner message={error} onDismiss={() => setError(null)} />
        </View>
      ) : null}

      {loading ? (
        <View style={styles.loadingState}>
          <ActivityIndicator size="small" color="#E11D48" />
          <Text style={styles.loadingText}>Loading team members...</Text>
        </View>
      ) : members.length === 0 ? (
        <Text style={styles.emptyText}>No verified team members found yet.</Text>
      ) : (
        <View style={styles.list}>
          {members.map((member) => {
            const memberUid = member.uid || member.id;
            const isSelf = memberUid === currentUser.uid;
            const isBusy = updatingUid === memberUid;
            const isAdmin = member.role === 'admin';

            return (
              <View key={memberUid} style={styles.row}>
                <View style={styles.memberInfo}>
                  {member.photoURL ? (
                    <Image
                      source={{ uri: member.photoURL }}
                      style={styles.avatar}
                    />
                  ) : (
                    <View style={styles.avatarFallback}>
                      <Text style={styles.avatarInitials}>
                        {getInitials(member.name, member.email)}
                      </Text>
                    </View>
                  )}

                  <View style={styles.meta}>
                    <View style={styles.nameRow}>
                      <Text style={styles.name} numberOfLines={1}>
                        {member.name || 'Team Member'}
                      </Text>
                      {isSelf ? (
                        <Text style={styles.selfTag}>(You)</Text>
                      ) : null}
                    </View>
                    <Text style={styles.email} numberOfLines={1}>
                      {member.email}
                    </Text>
                  </View>
                </View>

                <View style={styles.actions}>
                  <RoleBadge role={member.role} />
                  <Pressable
                    onPress={() => handleToggleRole(member)}
                    disabled={isSelf || isBusy}
                    style={({ pressed }) => [
                      styles.toggleBtn,
                      pressed && !isSelf && styles.toggleBtnPressed,
                      (isSelf || isBusy) && styles.toggleBtnDisabled,
                    ]}
                  >
                    {isBusy ? (
                      <ActivityIndicator size="small" color="#0F172A" />
                    ) : (
                      <Text style={styles.toggleBtnText}>
                        {isAdmin ? 'Set as User' : 'Make Admin'}
                      </Text>
                    )}
                  </Pressable>
                </View>
              </View>
            );
          })}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  panel: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    padding: 20,
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 2,
  },
  header: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 12,
    marginBottom: 16,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  iconWrap: {
    width: 38,
    height: 38,
    borderRadius: 10,
    backgroundColor: '#FFF1F2',
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    fontSize: 16,
    fontWeight: '700',
    color: '#0F172A',
  },
  subtitle: {
    fontSize: 13,
    color: '#64748B',
    marginTop: 2,
  },
  refreshBtn: {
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
  refreshBtnPressed: {
    backgroundColor: '#F1F5F9',
  },
  refreshLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: '#334155',
  },
  errorWrap: {
    marginBottom: 14,
  },
  loadingState: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    paddingVertical: 24,
  },
  loadingText: {
    fontSize: 13.5,
    color: '#64748B',
  },
  emptyText: {
    fontSize: 14,
    color: '#64748B',
    textAlign: 'center',
    paddingVertical: 20,
  },
  list: {
    gap: 10,
  },
  row: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    padding: 12,
    borderRadius: 12,
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  memberInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
    minWidth: 210,
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#E2E8F0',
  },
  avatarFallback: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#0F172A',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarInitials: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '700',
  },
  meta: {
    flex: 1,
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  name: {
    fontSize: 14,
    fontWeight: '600',
    color: '#0F172A',
  },
  selfTag: {
    fontSize: 12,
    fontWeight: '600',
    color: '#059669',
  },
  email: {
    fontSize: 12.5,
    color: '#64748B',
    marginTop: 2,
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  toggleBtn: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 8,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#CBD5E1',
    minWidth: 104,
    alignItems: 'center',
  },
  toggleBtnPressed: {
    backgroundColor: '#F1F5F9',
  },
  toggleBtnDisabled: {
    opacity: 0.45,
  },
  toggleBtnText: {
    fontSize: 12.5,
    fontWeight: '600',
    color: '#0F172A',
  },
});
