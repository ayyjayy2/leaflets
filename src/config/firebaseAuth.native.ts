import { FirebaseApp } from 'firebase/app';
// getReactNativePersistence exists only in firebase/auth's react-native build,
// which Metro resolves for this .native file — never in the web bundle. The
// default (web) type defs don't declare it, so silence the type-only miss.
// @ts-ignore
import { Auth, initializeAuth, getReactNativePersistence } from 'firebase/auth';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Native: persist the auth session in AsyncStorage so it survives app restarts.
export function makeAuth(app: FirebaseApp): Auth {
  return initializeAuth(app, { persistence: getReactNativePersistence(AsyncStorage) });
}
