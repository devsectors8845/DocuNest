# DocuNest Project Documentation

**Status:** planning baseline; this task does not implement product features. Sources: user-supplied PRD v1.0 dated 19 Dec 2026, the showcase poster and Light/Dark onboarding reference, and repository inspection on 22 Dec 2026.

## Purpose and scope

DocuNest is a mobile-first personal and family life-admin organizer for iOS and Android. It helps people capture documents, organize them by person and purpose, find information, track deadlines and receive optional document-grounded assistance. The proposed PRD tagline is “Your Documents. Your Life. In Order.” The poster also says “Your Documents. One Secure Nest.” Final public branding remains undecided.

The PRD is a product definition, not evidence that features already exist. Its full MVP is far larger than a four-day sprint. The plan in this document is a foundation/demo sprint with a thin vertical slice, Firebase setup and explicit follow-up scope, not a complete or production-ready product.

### Users and principles

Primary users are individuals, family organizers/caregivers and students; travellers and vehicle owners are adjacent cases. Their jobs include quickly saving records, finding facts, tracking expiry dates and preparing for real-life tasks.

- Local-first capture/access; registration is not required for baseline vault use.
- Separate, understandable consent for cloud upload, AI, backup, analytics and sharing.
- Document AI must cite sources/pages, express uncertainty and require confirmation for actions.
- No legal, medical, financial, immigration or official advice claims; no invented dates or validity.
- No autonomous sharing, deletion, purchase, renewal or external submission.
- Keep document contents and identifiers out of logs, analytics and notification previews.
- Support accessible Light/Dark/System modes, offline behavior and permission-denied paths.

## Requirements and feature map

PRD MVP requirements: local vault/profile without forced registration; PDF/image import and multi-page scan review/crop/rotate/enhance; metadata (title, category, person/profile, tags, issue and expiry dates); browse/filter/sort/favorite/rename/move/export/preview/archive/delete; search metadata and OCR text; local reminders (180/90/30/7/1 day and custom offsets); optional disclosed AI Q&A with citations; PIN/biometric lock and encryption; theme, export, privacy, support and deletion paths. Local family profiles are MVP; cloud roles/sharing are later scope.

PRD screen inventory: splash/restore; onboarding; contextual permission primer; welcome/account choice; vault/security setup; home/Deadline Radar; library; folders/categories; scanner; scan review; metadata save; detail/viewer; search; reminders; profiles; AI assistant; Life Packs; settings/privacy; premium and sharing. Poster art also shows dashboard, scanner, AI, reminders, family, settings, viewer, search/sync and premium. A mockup does not specify all behavior.

Key journeys: onboarding → local vault → import/scan → review → save; profile → search → open source; confirm expiry → reminder → authenticate → document; opt into AI → select scope → cited answer → confirm action; switch local profile then later selectively share with preview/revoke.

### Scope boundary

The PRD places encrypted cloud backup/sync, cross-device restore and cloud family collaboration in V2. This project specifically requests integration with the supervisor’s existing Firebase project. Firebase Auth and Firestore may support account-backed features, but must not silently replace accountless local-first vault use. Confirm whether Firestore is approved for metadata and define consent/schema before syncing it. Do not upload source files or OCR by default. Firebase Storage, AI, billing and sharing are not assumed in four days.

## Design direction

The onboarding reference uses a document-in-nest logo, blue/teal accents, vault imagery, rounded feature cards and a prominent gradient CTA in paired light/dark compositions. The showcase suggests a polished navy/blue/teal interface with bright document surfaces. Use supplied brand assets when their source files are available; do not treat poster screens as complete interaction specs.

Suggested semantic tokens (validate contrast and source assets before implementation):

| Token | Light | Dark | Use |
|---|---|---|---|
| Background | `#F5F7FC` | `#0B1220` | Canvas |
| Surface | `#FFFFFF` | `#141E30` | Cards/sheets |
| Primary | `#246BFD` | `#6EA8FF` | Main actions |
| Secondary | `#0EAFA8` | `#35CFC1` | Positive/secondary |
| AI accent | `#7659E8` | `#A78BFA` | AI affordance |
| Main text | `#17243A` | `#F2F5FB` | Primary copy |
| Supporting text | `#65738A` | `#A8B5C9` | Secondary copy |
| Border | `#E1E7F0` | `#2A3951` | Fields/dividers |

Use icon and text as well as color for statuses, preserve system text scaling and touch targets, and avoid security claims until storage/key handling is implemented and reviewed.

## Existing project organization

- Expo `~58.1.4`, React Native `0.88.2`, React `19.3.0`, TypeScript `~6.0.3`, Expo Router `~58.1.1`.
- `package-lock.json` is present, no Bun lockfile: use npm/npx.
- Routes: `src/app/_layout.tsx`, `index.tsx`, `explore.tsx`, `(auth)/signin.tsx`, `(auth)/signup.tsx`.
- Starter shared UI in `src/components/`; theme constants/hooks in `src/constants/` and `src/hooks/`.
- Firebase SDK `^13.5.1` already exists. `src/services/firebase.ts` initializes app/Auth from `EXPO_PUBLIC_FIREBASE_*`; `src/services/auth.ts` wraps email/password signup, verification, sign-in, reset and sign-out. This does not verify actual project configuration, persistence, Firestore, rules or complete UX.
- `.env` exists. Its values were not inspected or reproduced. Expo public env values are bundled in the client and are not secrets; Firebase Rules and project controls protect data.
- No `ios/` or `android/` directories. Continue through Expo config/config plugins; do not hand-create native folders.

### Simple target architecture

```text
src/app/                 Expo Router routes/layouts only
  (auth)/                sign-in, sign-up, reset routes
  (tabs)/                home, library, reminders, profiles/settings as needed
  documents/             detail/edit/viewer routes
src/components/          reusable buttons, fields, cards, empty/error states
src/features/            focused auth, documents, reminders, profiles UI/domain
src/hooks/               shared state hooks
src/constants/           semantic theme/app constants
src/services/            Firebase bootstrap/auth/Firestore and platform adapters
src/types/               shared domain types
docs/                    project knowledge and plans
test-cases/              acceptance/manual case catalogue
```

This is a target, not scaffolding to create all at once. Keep route files thin, with reusable logic outside `src/app/`; use Expo Router route groups and `_layout.tsx` for navigation. Screens call small service functions; components do not initialize Firebase.

Likely files to update: root layout; `index.tsx`/`explore.tsx` after route mapping; existing auth routes; theme constants/hooks/global CSS; Firebase/auth services; `app.json` only for necessary app config. Add `.env.example` with placeholder names and verify `.gitignore`. Add `(tabs)/_layout.tsx`, feature modules, `services/firestore.ts`, document types and detail routes only when needed.

## Firebase integration

Use the supervisor-provided existing project; never create another. Obtain its client configuration and confirm environments/apps with the supervisor. Keep service-account JSON, private keys and real user data out of source control.

**Authentication:** existing Firebase JS SDK email/password. Confirm provider enabled, templates/domains configured as applicable, optional local/guest behavior decided, and signup/verification/sign-in/reset/sign-out tested. Decide/test session persistence for iOS, Android and web against this installed SDK/Expo version before adding dependencies or changing APIs.

**Firestore:** use only for approved account-backed metadata/sync. Candidate minimal shape: `users/{uid}` for minimal account profile, with profiles/documents below that owner. Agree schema, consent, retention/export/delete behavior first. Enforce `request.auth.uid` ownership in deployed Rules and test denied cross-user access; client filtering is not authorization. Do not treat Firestore as encrypted local file storage.

**Storage:** not part of the first four-day scope. If later approved, require explicit opt-in, private UID-scoped paths, type/size validation, retention/delete semantics and restrictive Storage Rules. Review encryption and recovery separately. Assess App Check/monitoring before production; do not log contents, tokens or identifiers.

Configuration tasks: confirm supervisor project ID and approved environments; identify/register the app client in that project; enable only needed providers; set local `.env` values for `EXPO_PUBLIC_FIREBASE_API_KEY`, `AUTH_DOMAIN`, `PROJECT_ID`, `STORAGE_BUCKET`, `MESSAGING_SENDER_ID`, `APP_ID`; maintain empty placeholders in `.env.example`; verify app initialization and platform session persistence; approve Firestore schema and least-privilege rules before writes; test missing config, offline, auth failures, cross-user denial and deletion. Public client API key values are not authorization secrets. Do not publish credentials or the supervisor’s private project details in this documentation.

## Four-day plan

Assume one developer and timely supervisor access to the existing Firebase project. Use synthetic test records only. If project access/rule approval is delayed, complete safe client scaffolding and mark dependent checks blocked.

| Day | Focus | Work | Exit criteria |
|---|---|---|---|
| 1 | Audit, scope, Firebase alignment | Map routes/theme/auth; reconcile PRD and references; confirm existing Firebase project, apps, provider and rule access; check matching Expo 58 docs before API/dependency decisions; decide guest/local boundary, schema and a narrow vertical slice. | Route map, confirmed existing project (no replacement), approved scope/schema decisions or explicit blockers, risks and API/dependency plan. |
| 2 | App shell, theme and auth | Implement approved route shell and semantic themes; Expo Router auth/signed-in groups; configure client using local env; harden bootstrap/errors; verify approved email/password signup, verification, sign-in, reset and sign-out; preserve local entry if required. | Light/dark entry/auth flows handle loading, validation, offline and errors; intended project is configured; no secrets committed; local mode remains available per decision. |
| 3 | Document vertical slice and database | Build home/library/metadata flow with honest empty states and labelled synthetic examples only. Choose local or Firestore persistence by approved boundary. If Firestore: deploy ownership rules and test UID isolation; do not upload source files. | Create/read/update/delete metadata in chosen path; error/offline and ownership behavior demonstrated; no permissive rules or unconsented upload. |
| 4 | Integration QA and handoff | Run relevant auth, data, routing/theme, platform and privacy cases; accessibility pass; record deferred PRD work and Firebase dependencies; update this doc/test record; run lint/typecheck per repo instructions. | Planned critical cases have recorded outcomes; blockers and next steps are explicit; lint/typecheck pass or failures are recorded. |

Four days do not promise full scanning/PDF editing, production encryption/key recovery, OCR, notifications across lifecycle/timezones, grounded AI, Life Packs, cloud files/sync, family sharing, billing, legal/privacy review or store readiness. Poster mockups of those features do not make them available.

## Risks and open decisions

- Get supervisor access and confirm exact existing Firebase project/app; never create a replacement.
- Decide guest/local versus account-backed experience and whether Firestore metadata sync is approved now.
- Agree collections, access rules, retention and deletion/export before client writes.
- Validate auth persistence for this platform setup; initialization does not prove session safety.
- Scanner, encrypted storage, OCR, notifications and AI need separate SDK 58 compatibility/feasibility checks.
- The breadth of PRD scope exceeds four days; sequence follow-on work rather than silently implying completion.
- Validate final tagline/brand and ensure screenshots/labels accurately represent shipped features.

## Test documentation and maintenance

`test-cases/` holds PRD-derived acceptance/manual tests grouped by feature. Cases are intended behavior, not evidence of passing. Run on both platforms where relevant and Light/Dark modes; record build/device, result, defect and N/A reason. Use synthetic data and never record document contents or secrets.

Expo references checked for the current project baseline: [SDK 58 reference](https://docs.expo.dev/versions/v58.0.0/), [Expo docs index/corrections](https://docs.expo.dev/llms.txt), [Expo Router introduction](https://docs.expo.dev/router/introduction.md). Re-check exact versioned pages before code touching Expo/React Native APIs.

Update this file when scope, architecture, Firebase service use, screen map or acceptance decisions change. Add dated decisions and test results; never add secrets or document contents.
