import raw from '@/assets/data/plants_seed.json';
import { AppData, JournalEntry, Plant } from './types';

/**
 * Normalizes the exported plants_seed.json (Layn's real collection) into
 * the app's typed shape: stamps journal-entry ids/kinds and derives each
 * plant's latest photo (the living thumbnail).
 */
export function loadSeed(): AppData {
  const data = raw as any;

  const plants: Plant[] = data.plants.map((p: any) => {
    const journal: JournalEntry[] = (p.journal ?? []).map((e: any, i: number) => ({
      id: `${p.id}-j${i}`,
      date: e.date,
      note: e.note,
      photoUrl: e.photoUrl ?? null,
      kind: e.photoUrl ? 'photo' : 'note',
    }));
    // newest first
    journal.sort((a, b) => (a.date < b.date ? 1 : -1));
    const latestPhoto = journal.find((e) => e.photoUrl)?.photoUrl ?? null;

    return {
      id: p.id,
      catalogEntryId: p.catalogEntryId ?? null,
      nickname: p.nickname,
      species: p.species,
      cultivar: p.cultivar ?? null,
      groupId: p.groupId,
      tagColor: p.tagColor,
      acquiredDate: p.acquiredDate,
      location: p.location ?? '',
      care: {
        careMode: p.care.careMode,
        wateringMethod: p.care.wateringMethod,
        wateringIntervalDays: p.care.wateringIntervalDays,
        lastWatered: p.care.lastWatered ?? null,
        light: p.care.light,
        humidity: p.care.humidity,
        notes: p.care.notes ?? '',
      },
      journal,
      latestPhotoUrl: latestPhoto,
    };
  });

  return {
    groups: [...data.groups].sort((a: any, b: any) => a.order - b.order),
    catalog: data.catalog,
    plants,
  };
}
