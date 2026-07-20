import React, { createContext, useContext, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AppData, JournalEntry, Plant, User } from './types';
import { Backend } from './backend';
import { localBackend } from './localBackend';
import { firebaseBackend } from './firebaseBackend';
import { hasFirebaseConfig } from '@/config/firebase';

/**
 * App store. Holds React state + optimistic updates and delegates persistence
 * to a pluggable Backend — Firebase when configured, otherwise the local
 * on-device store. Screens consume this via useStore() and never see which.
 */

function todayISO(): string {
  return new Date().toISOString().slice(0, 10);
}
function uid(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.floor(Math.random() * 1e6).toString(36)}`;
}

export interface NewPlantInput {
  nickname: string;
  species: string;
  cultivar?: string | null;
  groupId: string;
  catalogEntryId?: string | null;
  tagColor: string;
  careMode: Plant['care']['careMode'];
  wateringMethod: string;
  wateringIntervalDays: number;
  light: string;
  humidity: string;
  notes?: string;
  location?: string;
}

interface Store {
  ready: boolean;
  isCloud: boolean;
  user: User | null;
  data: AppData | null;

  signUp: (username: string, email: string, password: string) => Promise<void>;
  signIn: (usernameOrEmail: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;

  logWatering: (plantId: string) => Promise<void>;
  addJournalEntry: (
    plantId: string,
    entry: { note?: string; photoUrl?: string | null; kind: JournalEntry['kind']; careAction?: string },
  ) => Promise<void>;
  addPlant: (input: NewPlantInput) => Promise<string>;
  getPlant: (id: string) => Plant | undefined;
}

const Ctx = createContext<Store | null>(null);

export function AppStoreProvider({ children }: { children: React.ReactNode }) {
  const backend: Backend = useMemo(() => (hasFirebaseConfig ? firebaseBackend : localBackend), []);
  const [ready, setReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [data, setData] = useState<AppData | null>(null);
  const unsubRef = useRef<(() => void) | null>(null);

  const subscribe = useCallback(
    (uid: string) => {
      unsubRef.current?.();
      unsubRef.current = backend.subscribe ? backend.subscribe(uid, setData) : null;
    },
    [backend],
  );

  useEffect(() => {
    (async () => {
      try {
        const session = await backend.restore();
        if (session) {
          setUser(session.user);
          setData(session.data);
          subscribe(session.user.id);
        }
      } finally {
        setReady(true);
      }
    })();
    return () => unsubRef.current?.();
  }, [backend, subscribe]);

  const signUp = useCallback(
    async (username: string, email: string, password: string) => {
      const s = await backend.signUp(username, email, password);
      setUser(s.user);
      setData(s.data);
      subscribe(s.user.id);
    },
    [backend, subscribe],
  );

  const signIn = useCallback(
    async (usernameOrEmail: string, password: string) => {
      const s = await backend.signIn(usernameOrEmail, password);
      setUser(s.user);
      setData(s.data);
      subscribe(s.user.id);
    },
    [backend, subscribe],
  );

  const signOut = useCallback(async () => {
    unsubRef.current?.();
    unsubRef.current = null;
    await backend.signOut();
    setUser(null);
    setData(null);
  }, [backend]);

  // apply an optimistic plant change, then persist it
  const commitPlant = useCallback(
    async (plantId: string, fn: (p: Plant) => Plant) => {
      if (!user || !data) return;
      let changed: Plant | null = null;
      const next: AppData = {
        ...data,
        plants: data.plants.map((p) => {
          if (p.id !== plantId) return p;
          changed = fn(p);
          return changed;
        }),
      };
      setData(next);
      if (changed) await backend.persistPlant(user.id, changed, next);
    },
    [user, data, backend],
  );

  const logWatering = useCallback(
    async (plantId: string) => {
      await commitPlant(plantId, (p) => {
        const verb = p.care.careMode === 'water-rooting' ? 'Refreshed water' : 'Watered';
        const entry: JournalEntry = { id: uid('j'), date: todayISO(), kind: 'care', careAction: verb };
        return { ...p, care: { ...p.care, lastWatered: todayISO() }, journal: [entry, ...p.journal] };
      });
    },
    [commitPlant],
  );

  const addJournalEntry = useCallback<Store['addJournalEntry']>(
    async (plantId, entry) => {
      if (!user) return;
      const entryId = uid('j');
      let photoUrl = entry.photoUrl ?? null;
      // On the cloud backend, push the local image to Storage first.
      if (photoUrl && backend.uploadPhoto) {
        photoUrl = await backend.uploadPhoto(user.id, plantId, entryId, photoUrl);
      }
      await commitPlant(plantId, (p) => {
        const je: JournalEntry = {
          id: entryId,
          date: todayISO(),
          note: entry.note,
          photoUrl,
          kind: entry.kind,
          careAction: entry.careAction,
        };
        return {
          ...p,
          journal: [je, ...p.journal],
          latestPhotoUrl: photoUrl ?? p.latestPhotoUrl ?? null,
          ...(entry.kind === 'care' ? { care: { ...p.care, lastWatered: todayISO() } } : {}),
        };
      });
    },
    [user, backend, commitPlant],
  );

  const addPlant = useCallback(
    async (input: NewPlantInput) => {
      if (!user || !data) throw new Error('Not signed in');
      const id = uid('p');
      const plant: Plant = {
        id,
        catalogEntryId: input.catalogEntryId ?? null,
        nickname: input.nickname,
        species: input.species,
        cultivar: input.cultivar ?? null,
        groupId: input.groupId,
        tagColor: input.tagColor,
        acquiredDate: todayISO(),
        location: input.location ?? '',
        care: {
          careMode: input.careMode,
          wateringMethod: input.wateringMethod,
          wateringIntervalDays: input.wateringIntervalDays,
          lastWatered: null,
          light: input.light,
          humidity: input.humidity,
          notes: input.notes ?? '',
        },
        journal: [{ id: uid('j'), date: todayISO(), kind: 'note', note: 'Added to the collection.' }],
        latestPhotoUrl: null,
      };
      const next: AppData = { ...data, plants: [...data.plants, plant] };
      setData(next);
      await backend.persistPlant(user.id, plant, next);
      return id;
    },
    [user, data, backend],
  );

  const getPlant = useCallback((id: string) => data?.plants.find((p) => p.id === id), [data]);

  const value = useMemo<Store>(
    () => ({
      ready,
      isCloud: backend.isCloud,
      user,
      data,
      signUp,
      signIn,
      signOut,
      logWatering,
      addJournalEntry,
      addPlant,
      getPlant,
    }),
    [ready, backend, user, data, signUp, signIn, signOut, logWatering, addJournalEntry, addPlant, getPlant],
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useStore(): Store {
  const s = useContext(Ctx);
  if (!s) throw new Error('useStore must be used within AppStoreProvider');
  return s;
}
