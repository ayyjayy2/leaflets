import { Redirect } from 'expo-router';
import { useStore } from '@/data/store';

export default function Index() {
  const { user } = useStore();
  return <Redirect href={user ? '/(tabs)' : '/(auth)/sign-in'} />;
}
