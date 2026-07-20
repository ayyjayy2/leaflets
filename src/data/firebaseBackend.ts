import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut as fbSignOut,
  onAuthStateChanged,
  User as FbUser,
} from 'firebase/auth';
import {
  doc,
  getDoc,
  getDocs,
  setDoc,
  collection,
  writeBatch,
  onSnapshot,
} from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';

import { getFirebase } from '@/config/firebase';
import { loadSeed } from './seed';
import { AppData, Group, Plant, User } from './types';
import { Backend, Session } from './backend';

/**
 * Cloud backend: Firebase Auth (email/password) + Firestore + Storage.
 *
 * Layout:
 *   users/{uid}                     → { username, email, groups[], createdAt }
 *   users/{uid}/plants/{plantId}    → full Plant doc (journal kept as an array)
 *   usernames/{usernameLower}       → { uid, email }  (uniqueness + username login)
 * The catalog is static reference data and stays bundled in-app.
 */

const CATALOG = loadSeed().catalog;

function clean<T>(v: T): T {
  // Firestore rejects `undefined`; round-tripping drops those keys.
  return JSON.parse(JSON.stringify(v));
}

/**
 * Reject after `ms` instead of hanging forever. The Firebase SDK silently
 * retries when a project's Auth/Firestore/Storage isn't provisioned yet, so
 * without this a first-run against an unconfigured project spins indefinitely.
 */
function withTimeout<T>(p: Promise<T>, ms = 15000): Promise<T> {
  return Promise.race([
    p,
    new Promise<T>((_, reject) =>
      setTimeout(
        () => reject(new Error("Couldn't reach Firebase. Make sure Authentication and Firestore are enabled for this project.")),
        ms,
      ),
    ),
  ]);
}

function mapUser(fb: FbUser, username: string, email: string): User {
  return { id: fb.uid, username, email };
}

async function loadData(uid: string): Promise<{ data: AppData; username: string; email: string }> {
  const { db } = getFirebase();
  const userSnap = await getDoc(doc(db, 'users', uid));
  const profile = userSnap.data() ?? {};
  const groups: Group[] = (profile.groups ?? []).slice().sort((a: Group, b: Group) => a.order - b.order);

  const plantsSnap = await getDocs(collection(db, 'users', uid, 'plants'));
  const plants: Plant[] = plantsSnap.docs.map((d) => d.data() as Plant);

  return {
    data: { groups, catalog: CATALOG, plants },
    username: profile.username ?? '',
    email: profile.email ?? '',
  };
}

function currentUserOnce(): Promise<FbUser | null> {
  const { auth } = getFirebase();
  return new Promise((resolve) => {
    const unsub = onAuthStateChanged(auth, (u) => {
      unsub();
      resolve(u);
    });
  });
}

function validate(uname: string, mail: string, password: string) {
  if (uname.length < 2) throw new Error('Pick a username of at least 2 characters.');
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(mail)) throw new Error('Enter a valid email address.');
  if (password.length < 6) throw new Error('Password must be at least 6 characters.');
}

export const firebaseBackend: Backend = {
  isCloud: true,

  async restore(): Promise<Session | null> {
    const fb = await currentUserOnce();
    if (!fb) return null;
    const { data, username, email } = await loadData(fb.uid);
    return { user: mapUser(fb, username, email), data };
  },

  async signUp(username, email, password): Promise<Session> {
    const { auth, db } = getFirebase();
    const uname = username.trim();
    const mail = email.trim().toLowerCase();
    validate(uname, mail, password);

    const unameKey = uname.toLowerCase();
    const unameRef = doc(db, 'usernames', unameKey);
    if ((await getDoc(unameRef)).exists()) throw new Error('That username is taken.');

    const cred = await mapAuthError(() => withTimeout(createUserWithEmailAndPassword(auth, mail, password)));
    const uid = cred.user.uid;

    const seed = loadSeed();
    const batch = writeBatch(db);
    batch.set(doc(db, 'users', uid), {
      username: uname,
      email: mail,
      groups: seed.groups,
      createdAt: new Date().toISOString(),
    });
    batch.set(unameRef, { uid, email: mail });
    for (const plant of seed.plants) {
      batch.set(doc(db, 'users', uid, 'plants', plant.id), clean(plant));
    }
    await withTimeout(batch.commit());

    return {
      user: mapUser(cred.user, uname, mail),
      data: { groups: seed.groups, catalog: CATALOG, plants: seed.plants },
    };
  },

  async signIn(usernameOrEmail, password): Promise<Session> {
    const { auth, db } = getFirebase();
    const q = usernameOrEmail.trim();
    let email = q.toLowerCase();
    if (!q.includes('@')) {
      const snap = await getDoc(doc(db, 'usernames', q.toLowerCase()));
      if (!snap.exists()) throw new Error('Wrong username/email or password.');
      email = (snap.data() as any).email;
    }
    const cred = await mapAuthError(() => withTimeout(signInWithEmailAndPassword(auth, email, password)));
    const { data, username, email: mail } = await loadData(cred.user.uid);
    return { user: mapUser(cred.user, username, mail), data };
  },

  async signOut() {
    const { auth } = getFirebase();
    await fbSignOut(auth);
  },

  async persistPlant(uid: string, plant: Plant) {
    const { db } = getFirebase();
    await setDoc(doc(db, 'users', uid, 'plants', plant.id), clean(plant));
  },

  async uploadPhoto(uid, plantId, entryId, localUri): Promise<string> {
    // Storage requires the Blaze plan. If it isn't set up, don't hang or crash —
    // fall back to the local uri so the entry still saves (photo is device-local
    // until Storage is enabled and the entry re-saved).
    try {
      const { storage } = getFirebase();
      const res = await fetch(localUri);
      const blob = await res.blob();
      const objectRef = ref(storage, `users/${uid}/plants/${plantId}/${entryId}.jpg`);
      return await withTimeout(uploadBytes(objectRef, blob).then(() => getDownloadURL(objectRef)), 20000);
    } catch (e) {
      console.warn('[leaflets] photo upload skipped (Storage not available):', (e as Error).message);
      return localUri;
    }
  },

  subscribe(uid, cb) {
    const { db } = getFirebase();
    let groups: Group[] = [];
    // seed groups once, then stream plant changes
    getDoc(doc(db, 'users', uid)).then((s) => {
      groups = ((s.data()?.groups ?? []) as Group[]).slice().sort((a, b) => a.order - b.order);
    });
    return onSnapshot(collection(db, 'users', uid, 'plants'), (snap) => {
      const plants = snap.docs.map((d) => d.data() as Plant);
      cb({ groups, catalog: CATALOG, plants });
    });
  },
};

/** Turn Firebase auth error codes into friendly messages. */
async function mapAuthError<T>(fn: () => Promise<T>): Promise<T> {
  try {
    return await fn();
  } catch (e: any) {
    const code = e?.code ?? '';
    if (code.includes('email-already-in-use')) throw new Error('That email already has an account.');
    if (code.includes('invalid-credential') || code.includes('wrong-password') || code.includes('user-not-found'))
      throw new Error('Wrong username/email or password.');
    if (code.includes('invalid-email')) throw new Error('Enter a valid email address.');
    if (code.includes('weak-password')) throw new Error('Password must be at least 6 characters.');
    throw new Error(e?.message ?? 'Authentication failed.');
  }
}
