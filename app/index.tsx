import { Stack, useRouter } from 'expo-router';
import { useEffect } from 'react';
import { useAuth } from './context/AuthContext';

export default function IndexRedirect() {
  const { user } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!user) {
      // if not logged in, open login modal
      router.replace('/login');
    } else {
      // if logged in, go to chat tab
      router.replace('/chat');
    }
  }, [user, router]);

  // While redirecting, render an empty stack screen
  return <Stack.Screen name="(tabs)" />;
}
