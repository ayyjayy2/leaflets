export type CareMode = 'soil' | 'water-rooting';

export interface Group {
  id: string;
  name: string;
  order: number;
}

export interface CatalogFacts {
  origin: string;
  light: string;
  water: string;
  humidity: string;
  toxicity: string;
  funFact: string;
  defaultWateringIntervalDays: number;
}

export interface CatalogEntry {
  id: string;
  commonName: string;
  scientificName: string;
  cultivar: string | null;
  category: string;
  facts: CatalogFacts;
}

export interface PlantCare {
  careMode: CareMode;
  wateringMethod: string;
  wateringIntervalDays: number;
  lastWatered: string | null; // ISO date
  light: string;
  humidity: string;
  notes: string;
}

export type JournalKind = 'note' | 'photo' | 'care';

export interface JournalEntry {
  id: string;
  date: string; // ISO
  note?: string;
  photoUrl?: string | null;
  kind: JournalKind;
  careAction?: string; // e.g. "Watered", "Refreshed water"
}

export interface Plant {
  id: string;
  catalogEntryId: string | null;
  nickname: string;
  species: string;
  cultivar: string | null;
  groupId: string;
  tagColor: string;
  acquiredDate: string;
  location: string;
  care: PlantCare;
  journal: JournalEntry[];
  /** derived: most recent dated photo — the living thumbnail */
  latestPhotoUrl?: string | null;
}

export interface AppData {
  groups: Group[];
  catalog: CatalogEntry[];
  plants: Plant[];
}

export interface User {
  id: string;
  username: string;
  email: string;
}
