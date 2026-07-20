import { useState } from 'react';
import { View, Pressable, StyleSheet, ScrollView } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { X, ChevronLeft, ChevronRight, Sprout, Check } from 'lucide-react-native';
import { Heading, Text, Kicker, Card, Button, Field, Segmented } from '@/components/ui';
import { useStore, NewPlantInput } from '@/data/store';
import { CatalogEntry, CareMode } from '@/data/types';
import { color, space, radius, font, fontSize } from '@/theme';

const TAG_COLORS = ['#6E8B72', '#4F8A8B', '#7C9CB0', '#B58A5E', '#3E7D5A', '#8FA05A', '#B0614B'];

export default function AddPlant() {
  const { data, addPlant } = useStore();
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const [step, setStep] = useState<'pick' | 'form'>('pick');
  const [chosen, setChosen] = useState<CatalogEntry | null>(null);
  const [custom, setCustom] = useState(false);

  // form fields
  const [nickname, setNickname] = useState('');
  const [species, setSpecies] = useState('');
  const [groupId, setGroupId] = useState(data?.groups[0]?.id ?? '');
  const [tagColor, setTagColor] = useState(TAG_COLORS[0]);
  const [careMode, setCareMode] = useState<CareMode>('soil');
  const [interval, setInterval] = useState('7');
  const [busy, setBusy] = useState(false);

  function choose(entry: CatalogEntry | null) {
    setChosen(entry);
    setCustom(entry === null);
    if (entry) {
      setSpecies([entry.scientificName, entry.cultivar].filter(Boolean).join(' '));
      setInterval(String(entry.facts.defaultWateringIntervalDays));
    } else {
      setSpecies('');
    }
    setStep('form');
  }

  async function save() {
    if (!nickname.trim() || !groupId) return;
    setBusy(true);
    try {
      const input: NewPlantInput = {
        nickname: nickname.trim(),
        species: chosen?.scientificName ?? species.trim() ?? 'Custom plant',
        cultivar: chosen?.cultivar ?? null,
        groupId,
        catalogEntryId: chosen?.id ?? null,
        tagColor,
        careMode,
        wateringMethod: chosen?.facts.water ?? (careMode === 'water-rooting' ? 'Refresh the water' : 'Water when top inch dries'),
        wateringIntervalDays: Math.max(1, parseInt(interval, 10) || 7),
        light: chosen?.facts.light ?? 'Bright indirect',
        humidity: chosen?.facts.humidity ?? 'Average',
        notes: '',
      };
      const id = await addPlant(input);
      router.dismissTo(`/plant/${id}`);
    } finally {
      setBusy(false);
    }
  }

  return (
    <View style={styles.root}>
      <View style={[styles.header, { paddingTop: insets.top + space[3] }]}>
        <Pressable onPress={() => (step === 'form' ? setStep('pick') : router.back())} style={styles.iconBtn}>
          {step === 'form' ? <ChevronLeft size={22} color={color.text} strokeWidth={2.75} /> : <X size={22} color={color.text} strokeWidth={2.75} />}
        </Pressable>
        <Kicker>{step === 'pick' ? 'Add a plant' : 'Make it yours'}</Kicker>
        <View style={{ width: 40 }} />
      </View>

      {step === 'pick' ? (
        <ScrollView contentContainerStyle={{ paddingHorizontal: space[5], paddingBottom: insets.bottom + space[8] }} showsVerticalScrollIndicator={false}>
          <Heading variant="h1">Leaf Catalog</Heading>
          <Text variant="bodyMuted" style={{ marginTop: space[1], marginBottom: space[5] }}>
            Pick a species to prefill its care, or start from scratch.
          </Text>

          {data?.catalog.map((c) => (
            <Pressable key={c.id} onPress={() => choose(c)}>
              <Card style={styles.catalogCard}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.catalogName}>{c.commonName}</Text>
                  <Text variant="small" style={{ fontStyle: 'italic' }}>
                    {[c.scientificName, c.cultivar].filter(Boolean).join(' · ')}
                  </Text>
                  <Text variant="small" style={{ color: color.accent2700, marginTop: 2 }}>
                    {c.category} · water every {c.facts.defaultWateringIntervalDays}d
                  </Text>
                </View>
                <ChevronRight size={20} color={color.neutral500} strokeWidth={2.75} />
              </Card>
            </Pressable>
          ))}

          <Pressable onPress={() => choose(null)}>
            <Card style={[styles.catalogCard, { backgroundColor: color.accent2100, borderWidth: 1, borderColor: color.accent2300 }]}>
              <View style={styles.customIcon}>
                <Sprout size={20} color={color.accent2700} strokeWidth={2.75} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.catalogName}>A custom plant</Text>
                <Text variant="small">Not in the catalog — define your own.</Text>
              </View>
              <ChevronRight size={20} color={color.neutral500} strokeWidth={2.75} />
            </Card>
          </Pressable>
        </ScrollView>
      ) : (
        <ScrollView contentContainerStyle={{ paddingHorizontal: space[5], paddingBottom: insets.bottom + space[10] }} showsVerticalScrollIndicator={false}>
          <Heading variant="h1">{chosen?.commonName ?? 'Custom plant'}</Heading>
          {chosen ? (
            <Text variant="bodyMuted" style={{ marginTop: space[1], fontStyle: 'italic' }}>
              {[chosen.scientificName, chosen.cultivar].filter(Boolean).join(' · ')}
            </Text>
          ) : null}

          <View style={{ gap: space[5], marginTop: space[6] }}>
            <Field label="Nickname" value={nickname} onChangeText={setNickname} placeholder="e.g. Mama (#1)" />
            {custom ? <Field label="Species" value={species} onChangeText={setSpecies} placeholder="e.g. Monstera deliciosa" /> : null}

            <View style={{ gap: space[2] }}>
              <Text style={styles.label}>Group</Text>
              <View style={styles.chips}>
                {data?.groups.map((g) => (
                  <Pressable key={g.id} onPress={() => setGroupId(g.id)} style={[styles.chip, groupId === g.id && styles.chipOn]}>
                    <Text style={[styles.chipLabel, groupId === g.id && { color: color.white }]}>{g.name}</Text>
                  </Pressable>
                ))}
              </View>
            </View>

            <View style={{ gap: space[2] }}>
              <Text style={styles.label}>Tag color</Text>
              <View style={styles.chips}>
                {TAG_COLORS.map((c) => (
                  <Pressable key={c} onPress={() => setTagColor(c)} style={[styles.swatch, { backgroundColor: c }, tagColor === c && styles.swatchOn]}>
                    {tagColor === c ? <Check size={16} color="#fff" strokeWidth={3} /> : null}
                  </Pressable>
                ))}
              </View>
            </View>

            <View style={{ gap: space[2] }}>
              <Text style={styles.label}>Care mode</Text>
              <Segmented<CareMode>
                value={careMode}
                onChange={setCareMode}
                options={[
                  { value: 'soil', label: 'Potted in soil' },
                  { value: 'water-rooting', label: 'Rooting in water' },
                ]}
              />
            </View>

            <Field
              label={`${careMode === 'water-rooting' ? 'Refresh water' : 'Water'} every (days)`}
              value={interval}
              onChangeText={setInterval}
              keyboardType="number-pad"
            />

            <Button title={busy ? 'Adding…' : 'Add to collection'} block onPress={save} disabled={!nickname.trim() || busy} />
          </View>
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: color.bg },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: space[5], paddingBottom: space[3] },
  iconBtn: { width: 40, height: 40, borderRadius: radius.pill, backgroundColor: color.neutral200, alignItems: 'center', justifyContent: 'center' },
  catalogCard: { flexDirection: 'row', alignItems: 'center', gap: space[3], marginBottom: space[3] },
  catalogName: { fontFamily: font.bodyBold, fontSize: fontSize.body, color: color.text },
  customIcon: { width: 40, height: 40, borderRadius: radius.pill, backgroundColor: color.accent2200, alignItems: 'center', justifyContent: 'center' },
  label: { fontFamily: font.bodyMedium, fontSize: fontSize.small, color: color.neutral800 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: space[2] },
  chip: { paddingHorizontal: space[4], paddingVertical: space[2], borderRadius: radius.pill, backgroundColor: color.neutral200 },
  chipOn: { backgroundColor: color.accent2600 },
  chipLabel: { fontFamily: font.bodyMedium, fontSize: fontSize.small, color: color.neutral800 },
  swatch: { width: 40, height: 40, borderRadius: radius.pill, alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderColor: 'transparent' },
  swatchOn: { borderColor: color.text },
});
