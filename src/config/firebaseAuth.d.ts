import { FirebaseApp } from 'firebase/app';
import { Auth } from 'firebase/auth';

// Resolved at bundle time to firebaseAuth.web.ts or firebaseAuth.native.ts.
export function makeAuth(app: FirebaseApp): Auth;
