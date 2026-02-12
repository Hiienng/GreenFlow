import { Redirect } from 'expo-router';
import { useAuthStore } from '@/src/stores/authStore';

export default function Index() {
  const { session, isOnboarded } = useAuthStore();

  if (!session) {
    return <Redirect href="/(auth)/login" />;
  }

  if (!isOnboarded) {
    return <Redirect href="/onboarding/profile-setup" />;
  }

  return <Redirect href="/(tabs)/home" />;
}
