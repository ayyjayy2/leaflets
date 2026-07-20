import { useMemo } from 'react';
import { View, Pressable, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { Check, Droplets, AlertCircle } from 'lucide-react-native';
import { Screen, Heading, Text, Kicker, Card, Button, PlantThumb } from '@/components/ui';
import { useStore } from '@/data/store';
import { bucketToday, careStatus, formatDelta } from '@/lib/care';
import { Plant } from '@/data/types';
import { color, space, radius, font, fontSize } from '@/theme';

export default function Today() {
  const { user, data, logWatering } = useStore();
  const router = useRouter();
  const now = new Date();

  const buckets = useMemo(() => bucketToday(data?.plants ?? [], now), [data]);
  const toDo = [...buckets.overdue, ...buckets.due];
  const hero = buckets.overdue[0];

  const dateLabel = now
    .toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' })
    .toUpperCase();
  const greeting = timeGreeting();

  return (
    <Screen padBottom={space[10]}>
      <Kicker>{dateLabel}</Kicker>
      <Heading variant="h1" style={{ marginTop: space[1] }}>
        {greeting}, {user?.username}
      </Heading>
      <Text variant="bodyMuted" style={{ marginTop: space[2] }}>
        {summaryLine(toDo.length, buckets.overdue.length)}
      </Text>

      {hero ? <NeedsAttention plant={hero} onWater={() => logWatering(hero.id)} onOpen={() => router.push(`/plant/${hero.id}`)} /> : null}

      <View style={styles.sectionHead}>
        <Kicker>Today’s watering</Kicker>
        <Text variant="small">
          {toDo.length} to do · {buckets.done.length} done
        </Text>
      </View>

      {toDo.length === 0 && buckets.done.length === 0 ? (
        <Card style={{ alignItems: 'flex-start', gap: space[2] }}>
          <Text variant="h4">All quiet today 🌿</Text>
          <Text variant="bodyMuted">Nothing needs watering right now. Check back tomorrow.</Text>
        </Card>
      ) : null}

      {toDo.map((p) => (
        <TaskRow key={p.id} plant={p} onWater={() => logWatering(p.id)} onOpen={() => router.push(`/plant/${p.id}`)} />
      ))}

      {buckets.done.map((p) => (
        <DoneRow key={p.id} plant={p} onOpen={() => router.push(`/plant/${p.id}`)} />
      ))}
    </Screen>
  );
}

function NeedsAttention({ plant, onWater, onOpen }: { plant: Plant; onWater: () => void; onOpen: () => void }) {
  const cs = careStatus(plant);
  return (
    <Card elevation="md" style={styles.attention}>
      <View style={styles.attentionRow}>
        <AlertCircle size={18} color={color.accent700} strokeWidth={2.75} />
        <Kicker style={{ color: color.accent700 }}>Needs attention</Kicker>
      </View>
      <Pressable onPress={onOpen} style={styles.attentionBody}>
        <PlantThumb photoUrl={plant.latestPhotoUrl} tint={plant.tagColor} size={56} rounded={radius.md} />
        <View style={{ flex: 1 }}>
          <Text style={styles.attentionName}>{plant.nickname}</Text>
          <Text variant="small" style={{ color: color.accent700 }}>
            {cs.actionLabel.toLowerCase()} · {formatDelta(cs)}
          </Text>
        </View>
      </Pressable>
      <Button title={`${cs.actionLabel} now`} block onPress={onWater} icon={<Droplets size={18} color="#fff" strokeWidth={2.75} />} />
    </Card>
  );
}

function TaskRow({ plant, onWater, onOpen }: { plant: Plant; onWater: () => void; onOpen: () => void }) {
  return (
    <View style={styles.row}>
      <Pressable onPress={onOpen} style={styles.rowMain}>
        <PlantThumb photoUrl={plant.latestPhotoUrl} tint={plant.tagColor} size={48} rounded={radius.md} />
        <View style={{ flex: 1 }}>
          <Text style={styles.rowName}>{plant.nickname}</Text>
          <Text variant="small" numberOfLines={1}>
            {plant.species}
          </Text>
          <Text variant="small" style={{ color: color.neutral600 }} numberOfLines={1}>
            {careStatus(plant).scheduleLabel}
          </Text>
        </View>
      </Pressable>
      <Pressable onPress={onWater} style={styles.check} accessibilityLabel={`Log watering for ${plant.nickname}`}>
        <Check size={20} color={color.accent2700} strokeWidth={3} />
      </Pressable>
    </View>
  );
}

function DoneRow({ plant, onOpen }: { plant: Plant; onOpen: () => void }) {
  return (
    <Pressable onPress={onOpen} style={[styles.row, { opacity: 0.6 }]}>
      <View style={styles.rowMain}>
        <PlantThumb photoUrl={plant.latestPhotoUrl} tint={plant.tagColor} size={48} rounded={radius.md} />
        <View style={{ flex: 1 }}>
          <Text style={[styles.rowName, { textDecorationLine: 'line-through' }]}>{plant.nickname}</Text>
          <Text variant="small" style={{ color: color.accent2700 }}>
            Watered · today
          </Text>
        </View>
      </View>
      <View style={[styles.check, { backgroundColor: color.accent2500 }]}>
        <Check size={20} color="#fff" strokeWidth={3} />
      </View>
    </Pressable>
  );
}

function timeGreeting(d = new Date()): string {
  const h = d.getHours();
  if (h < 12) return 'Good morning';
  if (h < 18) return 'Good afternoon';
  return 'Good evening';
}
function summaryLine(todo: number, overdue: number): string {
  if (todo === 0) return 'Nothing needs you today — enjoy the calm.';
  const base = `${todo} plant${todo === 1 ? '' : 's'} need you today`;
  return overdue > 0
    ? `${base} — ${overdue === 1 ? 'one’s' : `${overdue} have`} been waiting.`
    : `${base}.`;
}

const styles = StyleSheet.create({
  attention: { marginTop: space[6], gap: space[3], backgroundColor: color.accent100, borderWidth: 1, borderColor: color.accent200 },
  attentionRow: { flexDirection: 'row', alignItems: 'center', gap: space[2] },
  attentionBody: { flexDirection: 'row', alignItems: 'center', gap: space[3] },
  attentionName: { fontFamily: font.heading, fontSize: fontSize.h4, color: color.text },
  sectionHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end', marginTop: space[8], marginBottom: space[3] },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[3],
    backgroundColor: color.neutral100,
    borderRadius: radius.lg,
    padding: space[3],
    marginBottom: space[3],
  },
  rowMain: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: space[3] },
  rowName: { fontFamily: font.bodyBold, fontSize: fontSize.body, color: color.text },
  check: {
    width: 44,
    height: 44,
    borderRadius: radius.pill,
    backgroundColor: color.accent2100,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
