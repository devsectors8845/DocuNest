# DocuNest 2.0 — Firebase setup (5 minutes, free)

## ⚠️ IMPORTANT — read this first

**A fresh zip OVERWRITES `src/services/firebaseConfig.ts` with the placeholder.**
Every time you extract a new `docunest-mvp.zip`, you must re-paste your real
Firebase keys into `app/src/services/firebaseConfig.ts` before running, or the
app will run in Demo Mode with sample data. Keep a copy of your keys somewhere
safe (not in a public chat or a shared zip).

**Do not share the zip publicly once your real keys are inside it** — the web
API key in the config is not a password, but it identifies your project.

## 1. Create the Firebase project

1. Go to [Firebase Console](https://console.firebase.google.com) → Add project → name it `docunest-dd467` (or your own name) → disable Google Analytics for now (optional).
2. Project Settings → Your apps → **Web app** (`</>`) → register app `DocuNest` → copy the `firebaseConfig` object. It looks like this (yours will differ):
   ```ts
   export const firebaseConfig = {
     apiKey: 'AIza...',
     authDomain: 'docunest-dd467.firebaseapp.com',
     projectId: 'docunest-dd467',
     storageBucket: 'docunest-dd467.firebasestorage.app',
     messagingSenderId: '1234567890',
     appId: '1:1234567890:web:abcdef...',
     measurementId: 'G-XXXXXXXXXX',
   };
   ```
3. Open `app/src/services/firebaseConfig.ts` and replace the `YOUR_*` placeholders with those exact values, **including `measurementId` if Firebase gave you one**.

## 2. Enable Anonymous Auth (REQUIRED for live sign-in)

Live sign-in in this MVP uses **anonymous Firebase Auth** — phone OTP with
reCAPTCHA does not work cleanly in Expo Go, so the app does not use it.

Firebase Console → **Authentication → Sign-in method → Anonymous → Enable → Save.**

If Anonymous is OFF, Login will fail with the exact error
`auth/admin-restricted-operation` or `auth/operation-not-allowed` and the app
stays on the Login screen — it never silently falls back to demo data.

## 3. Firestore + Storage

1. **Firestore Database → Create database → Start in production mode** → paste the rules from `docs/FIRESTORE-DATA-MODEL.md` (or `app/firestore.rules`) → Publish.
2. **Storage → Get started** → paste the rules from `app/storage.rules` → Publish.
3. **Blaze note (honest):** Storage requires Blaze (pay-as-you-go, no monthly fee). Enable it in Firebase Console → Upgrade (Blaze) → set a **$5 budget alert** in Google Cloud Console → Billing → Budgets. At MVP scale usage stays at **$0** within free quotas.

## 4. How to tell Live vs Demo in the app

- **Home header + Settings** show a badge:
  - `● Live Firebase • docunest-dd467 • <uid…>` — live. Your vault is a real Firestore vault for your UID; an empty vault shows the empty state, never demo documents.
  - `Demo Mode — no Firebase keys yet` — demo. Sample Ahmed Family Vault data only.
- **Settings → Test Firebase connection**: writes a ping to `users/{uid}` and reads it back, then shows `Connected ✓ Project: docunest-dd467 — write + read back OK` or the EXACT Firebase error if it fails.

## 5. First live run

```bash
cd app
npx expo start -c   # clear cache after pasting keys
```

Onboarding → Login → tap **Continue — Live Firebase** → Home shows the Live badge and an empty vault → Scan a document → it saves to Firestore + Storage → Settings → Test Firebase connection → `Connected ✓`.
Sign out in Settings returns you to Login; sign in again and your documents are still there.

## 6. Delete account (live mode)

Settings → Delete account really deletes: every vault you own (its documents, warranties, claims, shares subcollections + Storage files), your `users/{uid}` record, and the Firebase Auth account itself. In demo mode there is no server data, so it just clears local demo data and signs you out.
