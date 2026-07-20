import { FirebaseApp } from 'firebase/app';
import { Auth, getAuth } from 'firebase/auth';

// Web: default (browserLocal) persistence keeps the session across reloads.
export function makeAuth(app: FirebaseApp): Auth {
  return getAuth(app);
}
