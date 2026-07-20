import { View, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { LogOut, Leaf } from 'lucide-react-native';
import { Screen, Heading, Text, Kicker, Card, Button } from '@/components/ui';
import { useStore } from '@/data/store';
import { bucketToday } from '@/lib/care';
import { color, space, radius, font, fontSize } from '@/theme';

export default function Profile() {
  const { user, data, signOut, isCloud } = useStore();
  const router = useRouter();

  const total = data?.plants.length ?? 0;
  const groups = new Set(data?.plants.map((p) => p.groupId)).size;
  const journalCount = data?.plants.reduce((n, p) => n + p.journal.length, 0) ?? 0;
  const toDo = data ? bucketToday(data.plants).overdue.length + bucketToday(data.plants).due.length : 0;

  async function handleSignOut() {
    await signOut();
    router.replace('/(auth)/sign-in');
  }

  return (
    <Screen padBottom={space[10]}>
      <Heading variant="h1">Profile</Heading>

      <Card elevation="md" style={styles.card}>
        <View style={styles.avatar}>
          <Leaf size={30} color={color.accent2700} strokeWidth={2.75} />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={styles.name}>{user?.username}</Text>
          <Text variant="small">{user?.email}</Text>
        </View>
      </Card>

      <View style={styles.stats}>
        <Stat value={total} label="Plants" />
        <Stat value={groups} label="Groups" />
        <Stat value={journalCount} label="Journal notes" />
        <Stat value={toDo} label="Due today" accent />
      </View>

      <Kicker style={{ marginTop: space[8], marginBottom: space[3] }}>Account</Kicker>
      <Button
        title="Sign out"
        variant="ghost"
        onPress={handleSignOut}
        icon={<LogOut size={18} color={color.accent700} strokeWidth={2.75} />}
      />

      <Text variant="small" style={{ color: color.neutral500, marginTop: space[8] }}>
        {isCloud
          ? 'Leaflets · synced to the cloud with Firebase.'
          : 'Leaflets · stored on this device. Add your Firebase config to sync to the cloud.'}
      </Text>
    </Screen>
  );
}

function Stat({ value, label, accent }: { value: number; label: string; accent?: boolean }) {
  return (
    <Card style={styles.stat}>
      <Text style={[styles.statValue, accent && { color: color.accent700 }]}>{value}</Text>
      <Text variant="small" style={{ color: color.neutral600 }}>
        {label}
      </Text>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { marginTop: space[6], flexDirection: 'row', alignItems: 'center', gap: space[4] },
  avatar: { width: 60, height: 60, borderRadius: radius.pill, backgroundColor: color.accent2100, alignItems: 'center', justifyContent: 'center' },
  name: { fontFamily: font.heading, fontSize: fontSize.h3, color: color.text },
  stats: { flexDirection: 'row', flexWrap: 'wrap', gap: space[3], marginTop: space[6] },
  stat: { width: `${(100 - 4) / 2}%`, gap: 2 },
  statValue: { fontFamily: font.heading, fontSize: 34, color: color.text },
});
