import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';

export default function GoogleSignInButton({ onPress, loading = false, disabled = false }) {
  const isDisabled = loading || disabled;

  return (
    <Pressable
      onPress={onPress}
      disabled={isDisabled}
      style={({ pressed }) => [
        styles.button,
        pressed && !isDisabled && styles.pressed,
        isDisabled && styles.disabled,
      ]}
      accessibilityRole="button"
      accessibilityLabel="Continue with Google"
    >
      {loading ? (
        <ActivityIndicator size="small" color="#0F172A" />
      ) : (
        <View style={styles.googleMark}>
          <Text style={styles.googleLetter}>G</Text>
        </View>
      )}
      <Text style={styles.label}>
        {loading ? 'Signing in...' : 'Continue with Google'}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 12,
    paddingVertical: 14,
    paddingHorizontal: 20,
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 1,
  },
  pressed: {
    backgroundColor: '#F8FAFC',
    borderColor: '#94A3B8',
  },
  disabled: {
    opacity: 0.65,
  },
  googleMark: {
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: '#F1F5F9',
    alignItems: 'center',
    justifyContent: 'center',
  },
  googleLetter: {
    fontSize: 13,
    fontWeight: '800',
    color: '#0F172A',
  },
  label: {
    fontSize: 15,
    fontWeight: '600',
    color: '#0F172A',
  },
});
