import { Redirect, Stack } from 'expo-router';
import { useStore } from '@/data/store';
import { color } from '@/theme';

export default function AuthLayout() {
  const { user } = useStore();
  if (user) return <Redirect href="/(tabs)" />;
  return <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: color.bg } }} />;
}
