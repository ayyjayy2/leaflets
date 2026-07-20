import { AppData, Plant, User } from './types';

export interface Session {
  user: User;
  data: AppData;
}

/**
 * Storage backend the app store runs on. Two implementations share this
 * contract: a local AsyncStorage backend (offline, no config) and a Firebase
 * backend (Auth + Firestore + Storage). The provider in store.tsx holds React
 * state and optimistic updates; the backend only persists.
 */
export interface Backend {
  /** true for the Firebase backend — used for UI copy only */
  readonly isCloud: boolean;

  /** restore a persisted session on launch, or null if signed out */
  restore(): Promise<Session | null>;

  signUp(username: string, email: string, password: string): Promise<Session>;
  signIn(usernameOrEmail: string, password: string): Promise<Session>;
  signOut(): Promise<void>;

  /**
   * Upsert a single plant. Every mutation (log watering, add entry, add plant)
   * reduces to this. `allData` is the full next state, which blob backends
   * (local) persist wholesale while document backends (Firebase) ignore.
   */
  persistPlant(uid: string, plant: Plant, allData: AppData): Promise<void>;

  /**
   * Upload a local photo uri and return a durable URL. Present only on the
   * Firebase backend; when absent the provider stores the local uri directly.
   */
  uploadPhoto?(uid: string, plantId: string, entryId: string, localUri: string): Promise<string>;

  /**
   * Subscribe to live data changes (Firebase). Returns an unsubscribe fn.
   * Absent on the local backend.
   */
  subscribe?(uid: string, cb: (data: AppData) => void): () => void;
}
