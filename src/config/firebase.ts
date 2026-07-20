import { initializeApp, getApps, getApp, FirebaseApp } from 'firebase/app';
import { Auth } from 'firebase/auth';
import { Firestore, initializeFirestore } from 'firebase/firestore';
import { FirebaseStorage, getStorage } from 'firebase/storage';
import { makeAuth } from './firebaseAuth';

/**
 * Firebase client. Config comes from EXPO_PUBLIC_FIREBASE_* env vars (see
 * .env.example). Until they're set, `hasFirebaseConfig` is false and the app
 * runs on the local AsyncStorage backend — nothing here is touched.
 */

const config = {
  apiKey: process.env.EXPO_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.EXPO_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.EXPO_PUBLIC_FIREBASE_APP_ID,
};

export const hasFirebaseConfig = Boolean(config.apiKey && config.projectId && config.appId);

let services: { app: FirebaseApp; auth: Auth; db: Firestore; storage: FirebaseStorage } | null = null;

/** Lazily initialize and return the Firebase services. Throws if unconfigured. */
export function getFirebase() {
  if (!hasFirebaseConfig) throw new Error('Firebase is not configured.');
  if (!services) {
    const app = getApps().length ? getApp() : initializeApp(config as Record<string, string>);
    const auth = makeAuth(app);
    // long-polling auto-detect avoids stream issues on some RN/proxy networks
    const db = initializeFirestore(app, { experimentalAutoDetectLongPolling: true });
    const storage = getStorage(app);
    services = { app, auth, db, storage };
  }
  return services;
}
