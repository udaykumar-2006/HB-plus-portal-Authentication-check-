import { Feather } from '@expo/vector-icons';
import { Pressable, StyleSheet, Text, View } from 'react-native';

export default function ErrorBanner({ message, onDismiss }) {
  if (!message) return null;

  return (
    <View style={styles.banner} accessibilityRole="alert">
      <Feather
        name="alert-circle"
        size={18}
        color="#DC2626"
        style={styles.icon}
      />
      <Text style={styles.text}>{message}</Text>
      {onDismiss ? (
        <Pressable
          onPress={onDismiss}
          hitSlop={8}
          accessibilityLabel="Dismiss error"
          style={styles.closeBtn}
        >
          <Feather name="x" size={16} color="#991B1B" />
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  banner: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: '#FEF2F2',
    borderWidth: 1,
    borderColor: '#FECACA',
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    gap: 10,
  },
  icon: {
    marginTop: 1,
  },
  text: {
    flex: 1,
    color: '#991B1B',
    fontSize: 13.5,
    lineHeight: 19,
    fontWeight: '500',
  },
  closeBtn: {
    padding: 2,
  },
});
