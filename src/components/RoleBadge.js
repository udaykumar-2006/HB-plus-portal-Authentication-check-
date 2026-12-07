import { Feather } from '@expo/vector-icons';
import { StyleSheet, Text, View } from 'react-native';

export default function RoleBadge({ role }) {
  const isAdmin = role === 'admin';

  return (
    <View style={[styles.badge, isAdmin ? styles.adminBadge : styles.userBadge]}>
      <Feather
        name={isAdmin ? 'shield' : 'user'}
        size={12}
        color={isAdmin ? '#BE123C' : '#334155'}
      />
      <Text style={[styles.label, isAdmin ? styles.adminLabel : styles.userLabel]}>
        {isAdmin ? 'Admin' : 'User'}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    borderWidth: 1,
  },
  adminBadge: {
    backgroundColor: '#FFF1F2',
    borderColor: '#FECDD3',
  },
  userBadge: {
    backgroundColor: '#F1F5F9',
    borderColor: '#E2E8F0',
  },
  label: {
    fontSize: 12,
    fontWeight: '600',
  },
  adminLabel: {
    color: '#BE123C',
  },
  userLabel: {
    color: '#334155',
  },
});
