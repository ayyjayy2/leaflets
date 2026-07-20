import { useState } from 'react';
import { View, Pressable, KeyboardAvoidingView, Platform } from 'react-native';
import { Link, useRouter } from 'expo-router';
import { Leaf } from 'lucide-react-native';
import { Screen, Heading, Text, Field, Button } from '@/components/ui';
import { useStore } from '@/data/store';
import { color, space, radius } from '@/theme';

export default function SignUp() {
  const { signUp } = useStore();
  const router = useRouter();
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [pw, setPw] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function submit() {
    setError(null);
    setBusy(true);
    try {
      await signUp(username, email, pw);
      router.replace('/(tabs)');
    } catch (e: any) {
      setError(e.message ?? 'Something went wrong.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
      <Screen contentStyle={{ flexGrow: 1, justifyContent: 'center' }}>
        <View style={{ alignItems: 'flex-start', marginBottom: space[6] }}>
          <View style={{ width: 56, height: 56, borderRadius: radius.pill, backgroundColor: color.accent2100, alignItems: 'center', justifyContent: 'center', marginBottom: space[4] }}>
            <Leaf size={28} color={color.accent2700} strokeWidth={2.75} />
          </View>
          <Heading variant="h1">Start your journal</Heading>
          <Text variant="bodyMuted" style={{ marginTop: space[1] }}>
            Your starter collection comes ready to grow.
          </Text>
        </View>

        <View style={{ gap: space[4] }}>
          <Field label="Username" value={username} onChangeText={setUsername} autoCapitalize="none" autoCorrect={false} placeholder="layn" />
          <Field label="Email" value={email} onChangeText={setEmail} autoCapitalize="none" autoCorrect={false} keyboardType="email-address" placeholder="you@example.com" />
          <Field label="Password" value={pw} onChangeText={setPw} secureTextEntry placeholder="at least 6 characters" error={error} onSubmitEditing={submit} />
          <Button title={busy ? 'Creating…' : 'Create account'} block onPress={submit} disabled={busy} />
        </View>

        <View style={{ flexDirection: 'row', gap: space[1], marginTop: space[6], justifyContent: 'center' }}>
          <Text variant="bodyMuted">Already have an account?</Text>
          <Link href="/(auth)/sign-in" asChild>
            <Pressable>
              <Text style={{ color: color.accent700, fontFamily: 'Figtree_700Bold' }}>Sign in</Text>
            </Pressable>
          </Link>
        </View>
      </Screen>
    </KeyboardAvoidingView>
  );
}
