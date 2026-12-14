# DocuNest 2.0 — MVP (React Native + Expo + Firebase)

**Your Life's Paperwork, On Autopilot.** Personal document organizer + Family Vault.
Neon Premium Minimal theme: dark `#090B16`, violet → blue gradient `#8757FF → #398BFF`, cyan accent `#39D9E8`, Plus Jakarta Sans. No NADRA / no government API — playbooks are static Firestore content.

## What is in this repo

- `docs/` — PRD, Architecture, Firestore Data Model + Security Rules, User Flows, UI Design, Play Console Release steps.
- `app/` — the full working Expo app (see below).

## 1. Run on your Mac (Jahanzaib's MacBook Pro)

Requirements: macOS, **Node 20 LTS (required — Expo SDK 52 does not support Node 24)**, npm 10+, Xcode (for iOS simulator, from App Store), Android Studio (for Android emulator, optional — Expo Go on a real phone is enough to start).

Install Node 20 with nvm (one time):
```bash
curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.40.1/install.sh | bash
# restart terminal, then:
nvm install 20 && nvm use 20
node --version   # must show v20.x
```

```bash
# 1. Unzip docunest-mvp.zip, then:
cd app

# 2. Install dependencies (first time only, ~2-3 min)
npm install

# 3. Check TypeScript compiles
npm run typecheck

# 4. Start Expo (the -c clears the Metro cache — use it after any dependency change)
npx expo start -c
```

**First-launch flow to test (this is the correct flow — there is no auto-login):**
Fresh install → orbital Splash → Onboarding (3 pages, Get Started or Skip) → Login → **Live Firebase (keys configured): tap "Continue — Live Firebase" → Home with the `● Live Firebase` badge and an empty vault** / **Demo (no keys): enter any +92 number, e.g. +92 300 1234567 → Verify (enter any 6-digit code, hint: 123456) → Home with sample data** → Settings → Sign out → back to Login. If the app ever opens straight on Home without login, that is a bug — report it.

**⚠️ A fresh zip OVERWRITES `src/services/firebaseConfig.ts` with the placeholder.** After extracting a new zip you must re-paste your real Firebase keys there before running, or the app runs in Demo Mode. Full steps: `app/FIREBASE_SETUP.md`. How to tell live vs demo: Home header + Settings show `● Live Firebase • <projectId> • <uid…>` when live, `Demo Mode — no Firebase keys yet` when demo. Settings → **Test Firebase connection** writes then reads a test doc and shows the exact result.

Then:
- **Android (real phone, easiest):** Install **Expo Go** from Play Store, scan the QR code in the terminal.
- **iOS (real iPhone):** Install **Expo Go** from App Store, scan the QR code.
- **Android emulator:** Press `a` in the terminal (needs Android Studio + emulator running).
- **iOS simulator:** Press `i` in the terminal (needs Xcode).

**Demo mode:** The app starts at Onboarding, then Login → Verify (demo code 123456) → Home with sample data (Ahmed Family Vault: Passport, CNIC, Car Token) — no Firebase keys needed to see the UI, scan flow, playbooks, Ask AI and warranty screens. Sign out in Settings returns you to Login.

## 2. What works in demo mode vs with Firebase

| Feature | Demo mode (no keys) | With Firebase keys |
|---|---|---|
| Onboarding, Auth UI, Home, Scan UI, Playbooks, Ask AI (local), Warranty draft | Yes, with sample data | Yes, with your data |
| Sign-in | Local demo sign-in (phone → Verify 123456) | Firebase Auth — anonymous sign-in in Expo Go (phone OTP needs reCAPTCHA, not used in MVP) |
| Save to Firestore + Storage | No (in-memory only) | Yes — real vault per UID, empty vault shows empty state, never demo docs |
| Family Vault sharing, FCM reminders | No | Yes |
| ML Kit OCR | No in Expo Go — needs dev build (see §4) | Yes in dev/EAS build |

## 3. Add your Firebase keys (5 minutes, free)

Full guide: **`app/FIREBASE_SETUP.md`** — including the Anonymous Auth step (required), Firestore/Storage rules, and how to verify Live mode with the in-app badge + Test button. Short version:

1. Go to [Firebase Console](https://console.firebase.google.com) → Add project → name it `docunest` → disable Google Analytics for now (optional).
2. Project Settings → Your apps → **Web app** (`</>`) → register app `DocuNest` → copy the `firebaseConfig` object.
3. Open `src/services/firebaseConfig.ts` and replace the `YOUR_*` placeholders with your real values.
4. In Firebase Console, enable:
   - **Authentication → Sign-in method → Anonymous** (ON — required for live sign-in in Expo Go; Phone OTP is not used in this MVP)
   - **Firestore Database → Create database → Start in production mode** → paste the rules from `docs/FIRESTORE-DATA-MODEL.md` (Firestore → Rules → Publish)
   - **Storage → Get started** → paste the rules from `docs/FIRESTORE-DATA-MODEL.md` (Storage → Rules)
   - **Cloud Messaging** — no setup needed for FCM in MVP (local reminders work first)
5. **Blaze note (honest):** Storage + Cloud Functions require Blaze (pay-as-you-go). Blaze has **no monthly fee**. Enable it in Firebase Console → Upgrade (Blaze) → set a **$5 budget alert** in Google Cloud Console → Billing → Budgets. At MVP scale (≤1,000 users) usage stays at **$0** within free quotas. Auth, Firestore, FCM, Crashlytics work on Spark without Blaze.
6. Restart Expo: `npx expo start -c` (clear cache).

## 4. OCR — manual in the MVP (ML Kit removed)

- The first build depended on `@react-native-ml-kit/text-recognition`, a native module that does **not** run in Expo Go: Metro tried to resolve it at bundle time and the app crashed on start. That dependency has been **removed completely** from `package.json` and `package-lock.json`.
- In this MVP, type and expiry date are entered manually on the Scan screen; pasted/typed text is auto-analysed for doc type + expiry date.
- To enable full on-device OCR, build a dev client once (Phase 2):
  ```bash
  npx expo run:android   # needs Android Studio
  # or
  npx expo run:ios       # needs Xcode
  ```
  Or use EAS: `npx eas build --profile development --platform android` and install the dev build on your phone. After that, OCR runs on-device, free, offline.

## 5. Build a release (AAB for Play Console)

See `docs/PLAY-CONSOLE-RELEASE.md` for the full checklist. Short version:

```bash
npx eas login
npx eas build --platform android --profile production
# Choose "Generate a new Android Keystore" — back it up, never lose it.
```

**Do NOT upload to Play Console from this repo.** Upload is a separate step with your approval, after closed testing (12 testers × 14 days — Play requirement).

## 6. Project structure

```
app/
  app.json, package.json, eas.json, tsconfig.json
  app/                  # Expo Router: _layout, index, onboarding, (auth), (tabs), document/[id], playbook/[type], warranty/[id], share/[token]
  src/
    components/  DocumentCard, VaultCard, ui (GradientButton, GlassCard, LogoMark, ScannerFrame, AiOrb, ModeBadge)
    services/    firebase, firebaseConfig, auth (live sign-in + connection test), ocr, documents, vaults, warranties, reminders, sharing, askAi, offline, account
    store/       Zustand stores (auth incl. mode live/demo, vault, documents)
    theme.ts     Neon design tokens (colours, font, motion)
  assets/        icon.png, splash.png (placeholders — replace with the neon orbital logo)
```

## 7. Free libraries used (all free)

Expo SDK, Expo Router, `expo-camera`, `expo-image-picker`, `expo-document-picker`, `expo-file-system`, `expo-secure-store`, `expo-local-authentication`, `expo-notifications`, `expo-sqlite`, `expo-asset`, `expo-font`, `expo-linear-gradient` (~14.0.0, gradients), `@expo-google-fonts/plus-jakarta-sans` (0.2.3, design font), `firebase` (JS SDK), `zustand`, `fuse.js`, `query-string` (required by expo-router's navigation fork), `react-native-gesture-handler`, `react-native-reanimated`, `react-native-worklets`.

No paid service is required to run the MVP fully. ML Kit is **not** a dependency in this build.

## 8. Troubleshooting

- `npm install` fails with `EPERM: chown` in this sandbox VM only: that is a sandbox restriction, not a project bug — on your Mac, plain `npm install` works. (In the VM we verified with `--no-bin-links --ignore-scripts`.)
- Wrong Node version (Node 24 breaks Expo SDK 52): `nvm use 20` and check `node --version` shows v20.x. A `.nvmrc` with `20` is included.
- `Unable to resolve module react-native-gesture-handler` / `expo-asset` / `query-string`: fixed in this build — those packages are now direct dependencies in `package.json`. If you see it again, delete `node_modules` + `package-lock.json` and run `npm install` again.
- App opens straight on Home without login: fixed in this build — the store no longer ships a demo user. If it happens, delete the app from the phone / Expo Go cache and run `npx expo start -c`.
- Metro bundler error after adding Firebase keys: `npx expo start -c`.
- "Firebase not configured" warning: expected in demo mode — add keys per §3.
- Camera permission denied: Settings → Expo Go → Camera → Allow.
- iOS simulator: needs Xcode + `npx expo run:ios` (first build takes a while).

## 9. What is still missing (needs you)

- [ ] Real Firebase keys (see §3 + `app/FIREBASE_SETUP.md`) — 5 minutes, free. **After every new zip, re-paste them into `src/services/firebaseConfig.ts`.**
- [ ] Replace `assets/icon.png` / `splash.png` placeholders with the final neon orbital logo (in-app splash screen is already neon; `app.json` splash background is `#090B16`).
- [ ] Play Console: privacy policy URL + Data Safety form (see `docs/PLAY-CONSOLE-RELEASE.md`).
- [ ] 10 user interviews before paid launch (kill rule in `docs/PRD.md` §9).
- [ ] RevenueCat / Play Billing for the $4.99/mo Family Vault — Phase 1.5, not in MVP (paywall is an explainer screen).
