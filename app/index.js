import { Redirect } from 'expo-router';
import LoadingScreen from '../src/components/LoadingScreen';
import { useAuth } from '../src/context/AuthContext';

export default function IndexScreen() {
  const { user, loading } = useAuth();

  if (loading) {
    return <LoadingScreen />;
  }

  return <Redirect href={user ? '/dashboard' : '/login'} />;
}
