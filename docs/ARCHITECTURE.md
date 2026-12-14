# DocuNest 2.0 — Technical Architecture
**Stack (simple + free, fully functional in one go): React Native + Expo + Firebase only. No other backend. No NADRA / no government API.**

## 1. Architecture at a glance

```
┌─────────────────────────────────────────────────────────────┐
│  PHONE — React Native + Expo (TypeScript, Expo Router)      │
│  • Screens: Onboarding, Auth, Home/Vault, Scan, Detail,     │
│    Playbook, Family, Ask AI, Warranty, Settings              │
│  • Local: SQLite cache, SecureStore, Biometric lock,         │
│    ML Kit on-device OCR, Fuse.js search                      │
│  • State: Zustand + React Query (Firestore sync)             │
└──────────────────────┬──────────────────────────────────────┘
                       │ HTTPS / Firebase SDK
┌──────────────────────▼──────────────────────────────────────┐
│  FIREBASE (Spark free tier at MVP scale)                      │
│  • Auth — Phone + Google, 50k MAU free                        │
│  • Firestore — metadata, vaults, playbooks, claims            │
│  • Cloud Storage — document files (needs Blaze*, see §5)      │
│  • Cloud Functions — reminders, share-link expiry, cleanup    │
│  • FCM — free push reminders                                  │
│  • Crashlytics + Analytics — free                             │
└─────────────────────────────────────────────────────────────┘
```

*Blaze honesty note: Cloud Storage and Cloud Functions require Blaze (pay-as-you-go) since 3 Feb 2026. Blaze has **no monthly fee**. You pay only above the free quotas. At MVP scale (0–1k users) usage stays at $0 within free quotas. Set a **$5 budget alert** in Google Cloud Console on day one. This is stated in the app Settings > About as well.*

## 2. Layers

| Layer | Technology | Free? |
|---|---|---|
| App shell / navigation | Expo SDK 54+, Expo Router, TypeScript | Yes — Expo is free |
| UI | React Native, `expo-linear-gradient`, `react-native-safe-area-context`, custom components in `src/components/` | Yes |
| Camera / scan | `expo-camera`, `expo-image-picker`, `expo-document-picker` | Yes |
| OCR | Google ML Kit Text Recognition — **on-device, free, offline** (`@react-native-ml-kit/text-recognition`) | Yes |
| Local DB / cache | `expo-sqlite` (documents list + metadata cache, offline queue) | Yes |
| Secure storage | `expo-secure-store` (tokens, PIN hash) | Yes |
| Biometrics | `expo-local-authentication` (Face ID / fingerprint) | Yes |
| State | Zustand (vault, auth, UI) | Yes |
| Search | Fuse.js (local fuzzy search, Roman Urdu keywords) | Yes |
| Backend | Firebase: Auth, Firestore, Storage, Functions, FCM | Free at MVP scale (Spark quotas; Blaze for Storage/Functions, $0 in quota) |
| AI (optional) | Gemini free tier as summariser only, **opt-in**, never by default | Free tier |
| Payments (Phase 1.5) | RevenueCat free tier + Google Play Billing | Free tier; not wired as live in MVP |
| Build / release | EAS Build / EAS Submit (free tier) | Free tier |

**No paid services are required to run the MVP fully.**

## 3. Services — what each Firebase service does

| Service | Used for | Free-tier note |
|---|---|---|
| **Firebase Auth** | Phone OTP + Google sign-in, 50k MAU free | No card needed for Auth on Spark |
| **Firestore** | `users`, `vaults`, `documents`, `playbooks`, `warranties`, `claims`, `shares` — see `FIRESTORE-DATA-MODEL.md` | Spark: 1 GiB stored, 50k reads/day, 20k writes/day, 20k deletes/day |
| **Cloud Storage** | Original scans (images/PDFs), thumbnails | **Requires Blaze.** Free: 5 GB stored, 1 GB/day download (Blaze free quota). Set $5 alert. |
| **Cloud Functions** | (a) Daily reminder job, (b) expire/revoke share links, (c) delete-account cleanup, (d) thumbnail generation | **Requires Blaze.** Free: 2m invocations/mo. MVP can run reminders client-side + FCM if Functions are not yet enabled — see §6 fallback. |
| **FCM** | Expiry reminders (90/30/7/1 days), family invite, claim updates | Free |
| **Crashlytics / Analytics** | Crash reports, screen usage (no document content) | Free |

## 4. Data flow — the main paths

### 4.1 Scan → Save
```
Camera / Picker → ML Kit OCR (on-device) → Rule engine (documentTypes.ts)
  → type + expiry extracted → User confirms/corrects
  → Upload file to Storage (vaults/{vaultId}/docs/{docId}.jpg)
  → Write Firestore doc (metadata only, no file bytes)
  → SQLite cache insert → Reminder scheduled (local + FCM)
```

### 4.2 Ask Your Docs
```
Question (Urdu/Roman Urdu/English) → Local intent parser
  → Firestore query (expiry, category, warranty) + Fuse.js search
  → Answer assembled locally with document links
  → (Opt-in only) Gemini summariser for long scanned text
```

### 4.3 Share
```
Document → Create share {expiresAt, token} in Firestore
  → Link generated (app deep link) → Send via WhatsApp/email
  → Recipient opens → Function / rule checks expiry → Revoke deletes share
```

### 4.4 Offline
```
No network → Read from SQLite, queue writes in `outbox` table
  → Network returns → Flush queue to Firestore in order, resolve conflicts
    by `updatedAt` (last write wins, user is warned on conflict)
```

## 5. The Blaze catch — stated plainly

- Auth, Firestore, FCM, Crashlytics, Analytics: **Spark, no card, no Blaze needed.**
- Storage + Functions: **Blaze must be enabled.** Blaze itself costs $0/month as a plan — you only pay for usage above free quotas.
- At MVP scale (≤1,000 users, ≤5,000 documents), expected Firebase cost is **$0/mo**.
- Guardrails to set on day one:
  1. Google Cloud budget alert at **$5**.
  2. Storage rules: max file size 10 MB, only images/PDFs, only own vault.
  3. Firestore rules: vault-scoped (see data model doc).
  4. Do not enable Cloud Functions until you need scheduled reminders — local notifications + FCM via console work for MVP.

## 6. Fallback if Functions are not enabled yet

MVP works without deployed Functions:
- Reminders: `expo-notifications` local scheduling (90/30/7/1 days) + manual FCM via Firebase Console.
- Share expiry: checked in the app + Firestore rules (`expiresAt > now`), with a nightly manual cleanup; Functions automate this later.
- Thumbnails: generated on-device with `expo-image-manipulator`.

This is documented in code (`src/services/reminders.ts` has `scheduleLocalReminders()` and a TODO for the Function).

## 7. Security model

- **Auth:** every Firestore/Storage request requires a Firebase Auth user.
- **Authorisation:** Firestore Security Rules check `vaults/{vaultId}.members` contains `request.auth.uid` and role. See `FIRESTORE-DATA-MODEL.md` for the full rules file.
- **Files:** Storage rules mirror vault membership; files are not publicly readable.
- **On-device:** biometric/PIN gate on app open (optional, default ON for Family Vault); SecureStore for refresh tokens; no document content in Analytics/Crashlytics.
- **No government data:** no NADRA, passport, or excise API is called anywhere. Playbooks are static Firestore content written by the team.

## 8. Build order — in one go (6 steps)

1. `npm install` → `npx expo start` → verify Home + Auth screens run in Expo Go.
2. Add Firebase config (`src/services/firebase.ts` placeholders → real keys from Firebase Console) → Auth works.
3. Add Scan + OCR → document saves to Firestore + Storage.
4. Add Playbooks + Family Vault + Sharing.
5. Add Ask AI (local first) + Warranty + Reminders.
6. EAS Build → AAB → Play Console closed test (see `PLAY-CONSOLE-RELEASE.md`).

## 9. File map (app/)

```
app/
  app.json, package.json, tsconfig.json, babel.config.js
  app/                    # Expo Router routes
    _layout.tsx, index.tsx, onboarding.tsx
    (auth)/login.tsx, (auth)/verify.tsx
    (tabs)/index.tsx, (tabs)/scan.tsx, (tabs)/family.tsx, (tabs)/settings.tsx
    document/[id].tsx, playbook/[type].tsx, warranty/[id].tsx, ask.tsx, share/[token].tsx
  src/
    components/  VaultCard, DocumentCard, CategoryChip, ExpiryBadge, PlaybookStep, etc.
    services/    firebase.ts, ocr.ts, documents.ts, vaults.ts, playbooks.ts,
                 warranties.ts, reminders.ts, sharing.ts, askAi.ts, offline.ts
    store/       useAuthStore.ts, useVaultStore.ts, useDocumentsStore.ts
    data/        documentTypes.ts, playbooks.ts, categories.ts
    types/       index.ts
    utils/       dates.ts, format.ts, romanUrdu.ts
  assets/        icon.png, splash.png, logo.svg (folder + nest outline, blue/white)
  README.md
```

## 10. What still needs the user (not code)

- Firebase project + `google-services.json` / `GoogleService-Info.plist` + web config keys (see `app/README.md` §3).
- A Google account for Play Console ($25 one-time, later step, with user approval).
- No NADRA, no government account, no other backend account.
