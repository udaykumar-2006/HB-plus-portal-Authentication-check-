import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';

export default function LoadingScreen({ message = 'Loading HB+ Portal...' }) {
  return (
    <View style={styles.container}>
      <View style={styles.brandMark}>
        <Text style={styles.brandText}>HB+</Text>
      </View>
      <ActivityIndicator size="large" color="#E11D48" style={styles.spinner} />
      <Text style={styles.message}>{message}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8FAFC',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  brandMark: {
    width: 56,
    height: 56,
    borderRadius: 16,
    backgroundColor: '#E11D48',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
  },
  brandText: {
    color: '#FFFFFF',
    fontSize: 20,
    fontWeight: '800',
    letterSpacing: -0.5,
  },
  spinner: {
    marginBottom: 12,
  },
  message: {
    fontSize: 14,
    color: '#475569',
    fontWeight: '500',
  },
});
