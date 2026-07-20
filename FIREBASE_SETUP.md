# Wiring Leaflets to Firebase

The app already contains a full Firebase backend (Auth + Firestore + Storage).
It stays dormant until you add config — until then the app runs on the local
on-device store. Do these steps once, then restart the dev server.

## 1. Create the project (your action — I can't create accounts)

1. Go to https://console.firebase.google.com and **Add project** (name it e.g. `leaflets`). Google Analytics optional.

## 2. Register a Web app & copy config

1. In the project, click the **Web** icon (`</>`) → register an app (nickname `leaflets`).
2. Copy the `firebaseConfig` values shown.

## 3. Enable the services

- **Authentication** → Get started → **Sign-in method** → enable **Email/Password**. _(free)_
- **Firestore Database** → Create database → **Production mode** → pick a region. _(free)_
- **Storage** → Get started → **Production mode** → same region. _(**optional** — Storage now
  requires the Blaze pay-as-you-go plan. Skip it to stay on the free plan; the app works fully
  without it and only needs it to cloud-sync journal **photos**. Until then, photos are stored
  device-locally and the rest syncs normally.)_

## 4. Paste your config

Copy `.env.example` to `.env` and fill it in:

```
EXPO_PUBLIC_FIREBASE_API_KEY=AIza...
EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN=leaflets-xxxx.firebaseapp.com
EXPO_PUBLIC_FIREBASE_PROJECT_ID=leaflets-xxxx
EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET=leaflets-xxxx.appspot.com
EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=1234567890
EXPO_PUBLIC_FIREBASE_APP_ID=1:1234567890:web:abcdef
```

`.env` is gitignored — your keys stay local.

## 5. Publish the security rules

The repo has `firestore.rules` and `storage.rules`. Publish them either by
pasting their contents into the **Rules** tab of Firestore and Storage in the
console, or with the Firebase CLI:

```bash
npm i -g firebase-tools && firebase login
firebase deploy --only firestore:rules,storage
```

## 6. Restart with a clean cache

```bash
npx expo start -c
```

The app now signs in against Firebase. New accounts are seeded with the starter
collection in Firestore; Profile shows **"synced to the cloud with Firebase."**

## Data layout

```
users/{uid}                  → { username, email, groups[], createdAt }
users/{uid}/plants/{plantId} → full plant doc (journal kept as an array)
usernames/{usernameLower}    → { uid, email }   (uniqueness + username login)
```

The plant catalog is static reference data bundled in the app, not stored in Firestore.
