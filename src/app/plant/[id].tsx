import { useState } from 'react';
import { View, Pressable, StyleSheet, ScrollView } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Image } from 'expo-image';
import { ChevronLeft, Plus, Droplets, Sun, Wind, Sprout, Skull, Sparkles, MapPin, Calendar } from 'lucide-react-native';
import { Heading, Text, Kicker, Card, Button, Segmented, PlantThumb } from '@/components/ui';
import { useStore } from '@/data/store';
import { careStatus, formatDelta } from '@/lib/care';
import { CatalogEntry, JournalEntry, Plant } from '@/data/types';
import { color, space, radius, font, fontSize } from '@/theme';

type Tab = 'journal' | 'care' | 'facts';

export default function PlantDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { getPlant, data, logWatering } = useStore();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [tab, setTab] = useState<Tab>('journal');

  const plant = getPlant(id);
  if (!plant) {
    return (
      <View style={[styles.root, { paddingTop: insets.top + space[6], paddingHorizontal: space[5] }]}>
        <Text>Plant not found.</Text>
      </View>
    );
  }
  const catalog = data?.catalog.find((c) => c.id === plant.catalogEntryId) ?? null;
  const group = data?.groups.find((g) => g.id === plant.groupId);

  return (
    <View style={styles.root}>
      <ScrollView
        contentContainerStyle={{ paddingBottom: insets.bottom + space[10] }}
        showsVerticalScrollIndicator={false}>
        {/* hero */}
        <View style={styles.hero}>
          <PlantThumb photoUrl={plant.latestPhotoUrl} tint={plant.tagColor} rounded={0} style={StyleSheet.absoluteFill as any} />
          <View style={[styles.heroScrim]} />
          <Pressable onPress={() => router.back()} style={[styles.back, { top: insets.top + space[2] }]}>
            <ChevronLeft size={24} color={color.text} strokeWidth={2.75} />
          </Pressable>
        </View>

        <View style={styles.body}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: space[2] }}>
            <View style={[styles.dot, { backgroundColor: plant.tagColor }]} />
            <Kicker>{group?.name}</Kicker>
          </View>
          <Heading variant="h1" style={{ marginTop: space[1] }}>
            {plant.nickname}
          </Heading>
          <Text variant="bodyMuted" style={{ fontStyle: 'italic' }}>
            {[plant.species, plant.cultivar].filter(Boolean).join(' · ')}
          </Text>

          <Button
            title="New entry"
            block
            icon={<Plus size={18} color="#fff" strokeWidth={2.75} />}
            style={{ marginTop: space[4] }}
            onPress={() => router.push({ pathname: '/add-entry', params: { plantId: plant.id } })}
          />

          <View style={{ marginTop: space[6] }}>
            <Segmented<Tab>
              value={tab}
              onChange={setTab}
              options={[
                { value: 'journal', label: 'Journal' },
                { value: 'care', label: 'Care' },
                { value: 'facts', label: 'Facts' },
              ]}
            />
          </View>

          <View style={{ marginTop: space[6] }}>
            {tab === 'journal' && <JournalTab plant={plant} />}
            {tab === 'care' && <CareTab plant={plant} onWater={() => logWatering(plant.id)} />}
            {tab === 'facts' && <FactsTab plant={plant} catalog={catalog} />}
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

function JournalTab({ plant }: { plant: Plant }) {
  if (!plant.journal.length) return <Empty text="No journal entries yet. Add your first note or photo." />;
  return (
    <View>
      {plant.journal.map((e, i) => (
        <TimelineItem key={e.id} entry={e} last={i === plant.journal.length - 1} />
      ))}
    </View>
  );
}

function TimelineItem({ entry, last }: { entry: JournalEntry; last: boolean }) {
  return (
    <View style={styles.tlRow}>
      <View style={styles.tlRail}>
        <View style={[styles.tlDot, entry.kind === 'care' && { backgroundColor: color.accent2500 }]} />
        {!last ? <View style={styles.tlLine} /> : null}
      </View>
      <View style={{ flex: 1, paddingBottom: space[5] }}>
        <Text variant="small" style={{ color: color.neutral500 }}>
          {formatDate(entry.date)}
        </Text>
        {entry.careAction ? (
          <Text style={{ fontFamily: font.bodyBold, color: color.accent2700, marginTop: 2 }}>
            {entry.careAction}
          </Text>
        ) : null}
        {entry.photoUrl ? (
          <Image source={{ uri: entry.photoUrl }} style={styles.tlPhoto} contentFit="cover" transition={200} />
        ) : null}
        {entry.note ? (
          <Text variant="body" style={{ marginTop: 4 }}>
            {entry.note}
          </Text>
        ) : null}
      </View>
    </View>
  );
}

function CareTab({ plant, onWater }: { plant: Plant; onWater: () => void }) {
  const cs = careStatus(plant);
  const c = plant.care;
  return (
    <View style={{ gap: space[4] }}>
      <Card elevation="md" style={{ backgroundColor: color.accent2100, gap: space[2] }}>
        <Kicker style={{ color: color.accent2700 }}>Next {cs.actionLabel.toLowerCase()}</Kicker>
        <Text style={{ fontFamily: font.heading, fontSize: fontSize.h2, color: color.accent2800 }}>
          {cs.status === 'overdue' ? formatDelta(cs) : formatDate(cs.nextDue.toISOString().slice(0, 10))}
        </Text>
        <Text variant="small" style={{ color: color.accent2700 }}>
          {c.wateringMethod} · every {c.wateringIntervalDays} days
          {cs.estimated ? ' · estimated from your journal' : ''}
        </Text>
        <Button
          title={`${cs.actionLabel} now`}
          onPress={onWater}
          icon={<Droplets size={18} color="#fff" strokeWidth={2.75} />}
          style={{ marginTop: space[2] }}
        />
      </Card>

      <CareRow Icon={Droplets} label="Water" value={c.wateringMethod} />
      <CareRow Icon={Sun} label="Light" value={c.light} />
      <CareRow Icon={Wind} label="Humidity" value={c.humidity} />
      <CareRow Icon={Sprout} label="Mode" value={c.careMode === 'water-rooting' ? 'Rooting in water' : 'Potted in soil'} />

      {c.notes ? (
        <Card style={{ gap: space[2] }}>
          <Kicker>Notes</Kicker>
          <Text variant="body">{c.notes}</Text>
        </Card>
      ) : null}
    </View>
  );
}

function FactsTab({ plant, catalog }: { plant: Plant; catalog: CatalogEntry | null }) {
  return (
    <View style={{ gap: space[4] }}>
      <View style={{ gap: space[3] }}>
        <FactRow Icon={Calendar} label="Acquired" value={formatDate(plant.acquiredDate)} />
        {plant.location ? <FactRow Icon={MapPin} label="Spot" value={plant.location} /> : null}
      </View>

      {catalog ? (
        <>
          <FactRow Icon={Sprout} label="Origin" value={catalog.facts.origin} />
          <FactRow Icon={Sun} label="Light" value={catalog.facts.light} />
          <FactRow Icon={Droplets} label="Water" value={catalog.facts.water} />
          <FactRow Icon={Wind} label="Humidity" value={catalog.facts.humidity} />
          <FactRow Icon={Skull} label="Toxicity" value={catalog.facts.toxicity} />
          <Card style={{ backgroundColor: color.accent2100, gap: space[2] }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: space[2] }}>
              <Sparkles size={16} color={color.accent2700} strokeWidth={2.75} />
              <Kicker style={{ color: color.accent2700 }}>Did you know</Kicker>
            </View>
            <Text variant="body" style={{ color: color.accent2800 }}>
              {catalog.facts.funFact}
            </Text>
          </Card>
        </>
      ) : (
        <Empty text="This is a custom plant — no catalog facts. Add your own in the journal." />
      )}
    </View>
  );
}

function CareRow({ Icon, label, value }: { Icon: any; label: string; value: string }) {
  return (
    <View style={styles.careRow}>
      <View style={styles.careIcon}>
        <Icon size={18} color={color.accent2700} strokeWidth={2.75} />
      </View>
      <View style={{ flex: 1 }}>
        <Kicker>{label}</Kicker>
        <Text variant="body" style={{ marginTop: 1 }}>
          {value}
        </Text>
      </View>
    </View>
  );
}
const FactRow = CareRow;

function Empty({ text }: { text: string }) {
  return (
    <Card style={{ alignItems: 'flex-start' }}>
      <Text variant="bodyMuted">{text}</Text>
    </Card>
  );
}

function formatDate(iso: string): string {
  const d = new Date(iso + (iso.length <= 10 ? 'T12:00:00' : ''));
  return d.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: color.bg },
  hero: { height: 240, backgroundColor: color.accent2200, position: 'relative' },
  heroScrim: { position: 'absolute', top: 0, right: 0, bottom: 0, left: 0, backgroundColor: 'transparent' },
  back: {
    position: 'absolute',
    left: space[4],
    width: 40,
    height: 40,
    borderRadius: radius.pill,
    backgroundColor: 'rgba(249,244,237,0.85)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  body: {
    backgroundColor: color.bg,
    borderTopLeftRadius: radius.lg,
    borderTopRightRadius: radius.lg,
    marginTop: -space[6],
    paddingTop: space[6],
    paddingHorizontal: space[5],
  },
  dot: { width: 10, height: 10, borderRadius: 999 },
  tlRow: { flexDirection: 'row', gap: space[3] },
  tlRail: { width: 14, alignItems: 'center' },
  tlDot: { width: 12, height: 12, borderRadius: 999, backgroundColor: color.accent400, marginTop: 4 },
  tlLine: { flex: 1, width: 2, backgroundColor: color.neutral300, marginTop: 2 },
  tlPhoto: { width: '100%', height: 200, borderRadius: radius.md, marginTop: space[2] },
  careRow: { flexDirection: 'row', gap: space[3], alignItems: 'flex-start' },
  careIcon: { width: 36, height: 36, borderRadius: radius.pill, backgroundColor: color.accent2100, alignItems: 'center', justifyContent: 'center' },
});
