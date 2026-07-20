import { useState } from 'react';
import { View, Pressable, StyleSheet, TextInput, KeyboardAvoidingView, Platform } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Image } from 'expo-image';
import * as ImagePicker from 'expo-image-picker';
import { X, Camera, Droplets, Check } from 'lucide-react-native';
import { Heading, Text, Kicker, Button } from '@/components/ui';
import { useStore } from '@/data/store';
import { color, space, radius, font, fontSize } from '@/theme';

export default function AddEntry() {
  const { plantId } = useLocalSearchParams<{ plantId: string }>();
  const { getPlant, addJournalEntry, logWatering } = useStore();
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const plant = getPlant(plantId);
  const [note, setNote] = useState('');
  const [photo, setPhoto] = useState<string | null>(null);
  const [alsoWater, setAlsoWater] = useState(false);
  const [busy, setBusy] = useState(false);

  async function pickImage() {
    const res = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], quality: 0.8 });
    if (!res.canceled && res.assets[0]) setPhoto(res.assets[0].uri);
  }

  const canSave = !!note.trim() || !!photo || alsoWater;

  async function save() {
    if (!plant || !canSave) return;
    setBusy(true);
    try {
      if (note.trim() || photo) {
        await addJournalEntry(plant.id, {
          note: note.trim() || undefined,
          photoUrl: photo,
          kind: photo ? 'photo' : 'note',
        });
      }
      if (alsoWater) await logWatering(plant.id);
      router.back();
    } finally {
      setBusy(false);
    }
  }

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.root}>
      <View style={[styles.header, { paddingTop: insets.top + space[3] }]}>
        <View style={{ flex: 1 }}>
          <Kicker>{plant?.nickname}</Kicker>
          <Heading variant="h2">New entry</Heading>
        </View>
        <Pressable onPress={() => router.back()} style={styles.close}>
          <X size={22} color={color.text} strokeWidth={2.75} />
        </Pressable>
      </View>

      <View style={styles.body}>
        <Pressable onPress={pickImage} style={styles.photoBox}>
          {photo ? (
            <Image source={{ uri: photo }} style={StyleSheet.absoluteFill as any} contentFit="cover" />
          ) : (
            <View style={{ alignItems: 'center', gap: space[2] }}>
              <Camera size={28} color={color.accent2600} strokeWidth={2.75} />
              <Text variant="small" style={{ color: color.accent2700 }}>
                Add a photo — becomes the tile’s living thumbnail
              </Text>
            </View>
          )}
        </Pressable>

        <View style={{ gap: space[2] }}>
          <Text style={styles.label}>Note</Text>
          <TextInput
            value={note}
            onChangeText={setNote}
            placeholder="What changed today? New leaf, a repot, a worry…"
            placeholderTextColor={color.neutral500}
            multiline
            style={styles.noteInput}
          />
        </View>

        <Pressable onPress={() => setAlsoWater((v) => !v)} style={styles.waterToggle}>
          <View style={[styles.checkbox, alsoWater && styles.checkboxOn]}>
            {alsoWater ? <Check size={16} color="#fff" strokeWidth={3} /> : null}
          </View>
          <Droplets size={18} color={color.accent700} strokeWidth={2.75} />
          <Text style={{ flex: 1, fontFamily: font.bodyMedium, color: color.text }}>
            Also log a {plant?.care.careMode === 'water-rooting' ? 'water refresh' : 'watering'}
          </Text>
        </Pressable>
      </View>

      <View style={[styles.footer, { paddingBottom: insets.bottom + space[3] }]}>
        <Button title={busy ? 'Saving…' : 'Save entry'} block onPress={save} disabled={!canSave || busy} />
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: color.bg },
  header: { flexDirection: 'row', alignItems: 'flex-start', paddingHorizontal: space[5], paddingBottom: space[3] },
  close: { width: 40, height: 40, borderRadius: radius.pill, backgroundColor: color.neutral200, alignItems: 'center', justifyContent: 'center' },
  body: { paddingHorizontal: space[5], gap: space[5], flex: 1 },
  photoBox: {
    height: 180,
    borderRadius: radius.lg,
    backgroundColor: color.accent2100,
    borderWidth: 1.5,
    borderColor: color.accent2300,
    borderStyle: 'dashed',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  label: { fontFamily: font.bodyMedium, fontSize: fontSize.small, color: color.neutral800 },
  noteInput: {
    minHeight: 110,
    backgroundColor: color.neutral100,
    borderWidth: 1,
    borderColor: color.divider,
    borderRadius: radius.md,
    padding: space[4],
    fontFamily: font.body,
    fontSize: fontSize.body,
    color: color.text,
    textAlignVertical: 'top',
  },
  waterToggle: { flexDirection: 'row', alignItems: 'center', gap: space[3] },
  checkbox: { width: 26, height: 26, borderRadius: 8, borderWidth: 2, borderColor: color.accent2400, alignItems: 'center', justifyContent: 'center' },
  checkboxOn: { backgroundColor: color.accent2500, borderColor: color.accent2500 },
  footer: { paddingHorizontal: space[5], paddingTop: space[3], borderTopWidth: 1, borderTopColor: color.divider },
});
