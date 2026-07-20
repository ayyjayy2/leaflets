# 🌿 Leaflets

A botanical-journal mobile app for a growing houseplant collection. Every plant
tile is a **living thumbnail** — it shows the most recent dated journal photo, so
the whole app doubles as a growth timeline. iPhone-first (built with Expo /
React Native), Android from the same codebase.

Built on the **Organic** design system: a cream-and-sand ground with terracotta
and sage accents, Caprasimo display headings over Figtree, generous radii and
soft shapes.

## Features

- **Today** — care tasks computed from each plant's schedule (overdue, due, done), aware of soil vs water-rooting care
- **My Plants** — living-thumbnail grid grouped by collection
- **Plant detail** — Journal timeline · Care schedule · catalog Facts
- **Add entry** — photo / note / log a watering
- **Add a plant** — pick from the Leaf Catalog or create a custom plant
- Cloud sync via Firebase (Auth + Firestore + Storage), with an offline local fallback

## Stack

- [Expo](https://expo.dev) (SDK 57) + Expo Router + TypeScript
- Firebase JS SDK — Auth (email/password), Firestore, Storage
- lucide-react-native icons · expo-google-fonts (Caprasimo, Figtree)

## Getting started

```bash
npm install
npx expo start        # press i for iOS, or scan the QR in Expo Go
npx expo start --web  # run in the browser
```

Without Firebase config the app runs on an on-device store seeded with a starter
collection. To enable cloud sync, follow **[FIREBASE_SETUP.md](./FIREBASE_SETUP.md)**
and fill in `.env` (see `.env.example`).

## Architecture

Screens are backend-agnostic and talk to a single `Store`
(`src/data/store.tsx`). Persistence sits behind a pluggable `Backend`:

- `localBackend.ts` — AsyncStorage, offline, no config
- `firebaseBackend.ts` — Firebase Auth + Firestore + Storage

`store.tsx` selects Firebase when `.env` is configured, otherwise local.

```
users/{uid}                  → { username, email, groups[], createdAt }
users/{uid}/plants/{plantId} → full plant doc (journal kept as an array)
usernames/{usernameLower}    → { uid, email }   (uniqueness + username login)
```

The plant catalog is static reference data bundled in the app.

## CI / builds

- **CI** (`.github/workflows/ci.yml`) — typecheck + expo-doctor on every push/PR.
- **EAS Build** (`.github/workflows/eas-build.yml`) — manual native builds; needs an
  Expo account and an `EXPO_TOKEN` repo secret (see the workflow header).
