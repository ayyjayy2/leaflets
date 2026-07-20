import { useMemo } from 'react';
import { View, Pressable, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { Plus } from 'lucide-react-native';
import { Screen, Heading, Text, Kicker, PlantThumb, Button } from '@/components/ui';
import { useStore } from '@/data/store';
import { careStatus } from '@/lib/care';
import { Group, Plant } from '@/data/types';
import { color, space, radius, font, fontSize } from '@/theme';

const GAP = space[3];

export default function Plants() {
  const { data } = useStore();
  const router = useRouter();

  const grouped = useMemo(() => {
    if (!data) return [] as { group: Group; plants: Plant[] }[];
    return data.groups
      .map((group) => ({ group, plants: data.plants.filter((p) => p.groupId === group.id) }))
      .filter((g) => g.plants.length > 0);
  }, [data]);

  const total = data?.plants.length ?? 0;

  return (
    <Screen padBottom={space[10]}>
      <View style={styles.header}>
        <View style={{ flex: 1 }}>
          <Heading variant="h1">My Plants</Heading>
          <Text variant="small" style={{ marginTop: space[1] }}>
            {total} plants · {grouped.length} groups · tiles show each plant’s latest photo
          </Text>
        </View>
      </View>

      <Button
        title="Add a plant"
        variant="secondary"
        icon={<Plus size={18} color={color.accent2700} strokeWidth={2.75} />}
        onPress={() => router.push('/add-plant')}
        style={{ marginTop: space[4] }}
      />

      {grouped.map(({ group, plants }) => (
        <View key={group.id} style={{ marginTop: space[8] }}>
          <View style={styles.groupHead}>
            <Kicker>{group.name}</Kicker>
            <Text variant="small" style={{ color: color.neutral500 }}>
              {plants.length}
            </Text>
          </View>
          <View style={styles.grid}>
            {plants.map((p) => (
              <PlantTile key={p.id} plant={p} onPress={() => router.push(`/plant/${p.id}`)} />
            ))}
          </View>
        </View>
      ))}
    </Screen>
  );
}

function PlantTile({ plant, onPress }: { plant: Plant; onPress: () => void }) {
  const cs = careStatus(plant);
  const overdue = cs.status === 'overdue';
  return (
    <Pressable style={styles.tile} onPress={onPress}>
      <View style={styles.thumbWrap}>
        <PlantThumb photoUrl={plant.latestPhotoUrl} tint={plant.tagColor} rounded={radius.md} />
        {overdue ? <View style={styles.badge} /> : null}
      </View>
      <Text style={styles.tileName} numberOfLines={1}>
        {plant.nickname}
      </Text>
      <Text variant="small" numberOfLines={1} style={{ color: color.neutral600 }}>
        {plant.cultivar ?? plant.species}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'flex-start' },
  groupHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: space[3] },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: GAP },
  tile: { width: `${(100 - 4) / 2}%`, gap: 4 },
  thumbWrap: { aspectRatio: 1, borderRadius: radius.md, overflow: 'hidden', marginBottom: 4 },
  tileName: { fontFamily: font.bodyBold, fontSize: fontSize.body, color: color.text },
  badge: {
    position: 'absolute',
    top: space[2],
    right: space[2],
    width: 12,
    height: 12,
    borderRadius: 999,
    backgroundColor: color.accent500,
    borderWidth: 2,
    borderColor: color.neutral100,
  },
});
