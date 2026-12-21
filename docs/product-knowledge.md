# DocuNest Product Knowledge Base

**Source of truth:** DocuNest Product Requirements Document v1, dated 19 December 2026, plus the supplied app showcase and light/dark onboarding images. Where an image mockup conflicts with the PRD, follow the PRD’s written requirements and record unresolved product decisions.

## 1. Product identity

- **Name:** DocuNest (working name; trademark/store clearance remains open).
- **Category/platform:** Mobile personal and family document organizer for iOS and Android.
- **PRD tagline:** “Your Documents. Your Life. In Order.” The supplied visual also shows “Your Documents. One Secure Nest.”; confirm final tagline before public launch.
- **Promise:** A secure home for personal/family documents, reminders and life-admin tasks, helping users capture, understand, organize and retrieve records.
- **Differentiator:** Document-grounded AI connected to practical life workflows, with source/page evidence and user-controlled actions.
- **Users:** Busy professionals, family organizers, students, frequent travellers, and people managing important life records.

## 2. User problems and jobs

Documents are scattered across paper, email, messaging apps, downloads, photos and drives. Deadlines get missed; finding a clause or date in a long file takes time; families need separate ownership and selective sharing; users distrust opaque handling of identity/financial documents.

Core jobs: save a document quickly; ask about a document and see the source; get advance notice and a next-step checklist; prepare for a life event; manage family records with controlled access.

## 3. Product principles

- Local-first capture, browse and access; account registration is not required for baseline local vault.
- Explicit consent for cloud upload, AI processing, backup and sharing.
- Explainable AI with source document/page/snippet, confidence and uncertainty.
- Progressive disclosure, accessible premium design, readable contrast and consistent themes.
- Never invent dates, validity, legal meanings or official requirements.
- No dark patterns; no autonomous external submission, purchase, sharing, deletion or permission changes.
- Keep document content and identifiers out of analytics/crash logs.

## 4. Goals, metrics and exclusions

**Goals:** first successful save in under two minutes; retrieval by title/category/profile/OCR text; dependable timezone-aware reminders; private, cited AI; premium value through backup/collaboration/AI capacity without holding local files hostage.

**Initial success hypotheses:** activation, first document saved, search success, reminder value, AI source-open rate and retention should be measured in beta; PRD provides hypotheses rather than guaranteed outcomes.

**Non-goals:** legal/tax/medical/immigration/financial advice; e-signatures; government identity verification; enterprise DMS; unlimited cloud drive; autonomous external forms/payments/renewals/sharing.

## 5. Scope and roadmap

### PRD MVP
- Local vault/profile without forced registration.
- Import PDF/image from Files, Photos or share sheet; multipage scan with crop/rotate/enhance/PDF output.
- Metadata: title, category, person/profile, tags, issue/expiry date; folders/categories editable.
- Browse/filter/sort/favorite/rename/move/export/delete; recoverable trash where feasible.
- Preview PDF/image; search filenames and available OCR text.
- Local reminders with 180/90/30/7/1-day presets and custom schedule.
- Optional, disclosed AI Q&A on selected documents with sources.
- PIN/biometric app lock and encryption of local stored files.
- Light/dark/system themes; export, backup guidance, privacy/support/deletion paths.

### V2/later
Cloud backup/sync, cross-device trusted devices, cloud family groups and roles, remote sharing, expanded AI, paid plans and advanced collaboration. The PRD proposes local-only as baseline and encrypted cloud backup as V2.

### Six-day delivery constraint
The separate `six-day-development-plan.md` deliberately narrows this large product scope to a demo-ready local organizer. Scanner/OCR, encryption, AI, cloud and billing are not assumed delivered in six days.

## 6. Functional behavior

### Capture and document management
A document has stable ID, profile owner, title, category, optional folder, tags, notes and timestamps. Folder nesting should be capped at three levels. Actions include open, favorite, rename, move, duplicate, export/share, edit metadata, archive and delete. Destructive actions require confirmation. Lists preserve sort/filter state and show type, modified date and expiry indicator.

### Search and OCR
Search title, filename, tags, notes, category, profile and extracted text. Show matched terms and source file/page where available. OCR suggestions are user-confirmed; low-confidence values remain suggestions. On-device OCR is preferred where practical; external processing requires disclosure and consent. English/Urdu capability must be benchmarked before being claimed.

### Reminders / Deadline Radar
Users may enter or confirm an expiry date and select 180/90/30/7/1-day or custom offsets. Statuses: upcoming, due soon, due today, overdue, dismissed, completed, date needs review. Editing reschedules future notifications; deleting a document cancels linked reminders. Keep sensitive contents off lock screens and respect timezone/settings.

### Life Packs
Guided checklists around a goal, not official or exhaustive requirements. Each template needs source/region, last-reviewed date and instruction to verify with the relevant authority. Suggested templates: Travel, Education, Vehicle, Employment, Property, Family Essentials.

### Family profiles and sharing
MVP allows multiple local profiles with separate collections. V2 cloud roles: Owner, Admin, Contributor, Viewer. Sharing is least-privilege and per profile/folder; preview recipient, file count, format and expiry; show/revoke access. AI never shares/exports/deletes without separate user confirmation.

### AI assistant
Tasks: summarize, extract dates, explain plain language, compare versions, find clauses, draft checklist, suggest reminder. Every document fact cites source/page/snippet when possible. Report missing, unreadable or conflicting evidence; ask confirmation. Label generated content. Do not claim validity, legal binding, government approval or application sufficiency. User approves reminder/Life Pack actions.

### Settings
Appearance Light/Dark/System; security lock/PIN/biometrics/auto-lock; storage and export/restore; AI enable/scope/history/index deletion; privacy/consent/export/delete; billing entitlement/cancel/restore when available; FAQ/support/issue reporting.

## 7. Screen inventory

The PRD screen IDs should be retained in design, tickets and automated test names.

- **S01 Splash:** initialize local state, route onboarding/unlock/home; no content flash before auth.
- **S02 Onboarding:** three swipe cards: capture/organize, ask documents, stay ready; skip/resume/reduced motion.
- **S03 Permissions primer:** explain camera/photos/notifications/biometrics; prompt only in context; denied paths remain usable.
- **S04 Welcome/account choice:** create local vault, optional sign-in, continue offline; no false sync claims.
- **S05 Vault/security setup:** vault/profile, PIN, biometric opt-in, recovery explanation.
- **S06 Home:** greeting/search/quick scan or import/recent docs/Deadline Radar/Life Packs/profile; honest first-use empty state.
- **S07 Library:** search, file filters, list/grid, sort/filter, add; empty/no-results/loading/unavailable states.
- **S08 Folder/category:** breadcrumb, content, subfolders and management; prevent loops, handle depth/name limits.
- **S09 Scan camera:** preview/shutter/flash/import/page count; permission and hardware fallbacks; no automatic upload.
- **S10 Scan review:** reorder/crop/rotate/delete/enhance/add page; preserve original until save.
- **S11 Save metadata:** title/profile/category/folder/tags/issue/expiry/OCR suggestions/reminder.
- Additional PRD screens cover document detail/viewer, search, reminders, profiles, AI assistant, Life Packs, settings/privacy, premium and sharing. Apply each corresponding functional rule above; do not infer incomplete screen details from poster artwork.

## 8. Visual design and brand

The supplied onboarding image is the reference for logo usage and a shared composition across light and dark modes: document-in-nest mark, DocuNest wordmark, blue/teal accent, security/nest motif, rounded feature cards and prominent blue CTA. The showcase image provides screen-level visual direction. Use provided assets as references; do not redraw or substitute the logo without a product decision.

### Semantic colors

| Token | Light | Dark | Use |
|---|---|---|---|
| Background | `#F5F7FC` | `#0B1220` | Canvas |
| Surface | `#FFFFFF` | `#141E30` | Cards/sheets |
| Elevated | `#F1F5FB` | `#1C2A40` | Menus/modals |
| Primary | `#246BFD` | `#6EA8FF` | Main CTA/active nav |
| Secondary | `#0EAFA8` | `#35CFC1` | Positive/secondary |
| AI accent | `#7659E8` | `#A78BFA` | AI controls |
| Text primary | `#17243A` | `#F2F5FB` | Main copy |
| Text secondary | `#65738A` | `#A8B5C9` | Supporting copy |
| Border | `#E1E7F0` | `#2A3951` | Dividers/fields |
| Success | `#168A63` | `#42C995` | Completed/safe |
| Warning | `#B7791F` | `#F4BD55` | Due/review |
| Danger | `#C33D4B` | `#FF7380` | Expired/destructive |

Type: display 28–32/34–38; H1 24/30; H2 18–20/24; body 15–16/22–24; small 13–14/19–20; caption 11–12/16 (never critical instruction); buttons 14–16/20. Preserve hierarchy and component geometry across themes. Use icons plus text for statuses, strong contrast, large tap targets and system text scaling. In dark mode use layered surfaces instead of heavy black shadows.

## 9. Key journeys

1. First use → onboarding → privacy primer/contextual permission → local vault/security → empty home → import/scan → review metadata → save.
2. Find → choose profile → search metadata/OCR → open result → view source/page.
3. Deadline → confirm expiry date → choose reminder offsets → receive safe notification → open document after auth → complete/dismiss.
4. AI → explicitly choose document scope → ask question → see cited answer/uncertainty → open source → confirm any proposed action.
5. Family → switch local profile; later invite/share with preview, scoped role and revocation.

## 10. Technical architecture and data

PRD proposal: React Native + Expo + TypeScript; Expo Router; a single predictable state system; TanStack Query for server state; encrypted SQLite/local file vault after native feasibility review; Keychain/Keystore for key material; NestJS modular backend, PostgreSQL, private S3-compatible storage/KMS; AI gateway/retrieval with citations; local notifications for MVP; privacy-safe analytics and store-native billing. These are proposals, not confirmed implementation choices.

Repository snapshot at planning time: Expo `~58.1.4`, React Native `0.88.2`, Expo Router `~58.1.1`; existing routes include index/explore and auth sign-in/sign-up; theme hooks/constants and Firebase service/auth exist. Inspect actual behavior/config before extending. Consult matching Expo 58 versioned docs for APIs and dependencies.

Core entities: User, Vault, Profile, Folder, Document, DocumentVersion, DocumentMetadata, OCRPage, Tag/DocumentTag, Reminder, LifePack/PackItem, AIConversation/Message/Reference, Share/Permission, Device/SyncOperation, Subscription/Entitlement. Keep sensitive data local/minimized; use stable IDs, versioning and permission scope. Proposed API surface includes auth session, profiles, document upload/list/detail/update/OCR, AI query, reminders, sharing/revocation, sync changes/operations, entitlements and privacy export/delete.

## 11. Privacy, security and AI safety

Protect lost devices with app lock, encryption and secure key storage; validate file types and use scoped pickers; apply least privilege and session/token controls; isolate document text from AI instructions; ground AI answers and surface contradictions; redact content/identifiers from logs; keep buckets private and URLs short-lived; verify deletion across backups; review third-party SDK disclosures. Local-first and consent are core product promises, not decorative copy.

## 12. Monetization and growth

Pro hypothesis: encrypted backup, multi-device, larger quota, expanded AI/extraction/comparison, priority support. Family hypothesis: shared workspace, roles, reminders, capacity. Free remains useful locally. Avoid ads in vault, misleading trials, coercive permissions and unclear renewal. Growth concepts include short demos, app-store search, community beta, later referral, reviewed partnerships and non-advice organization guides.

## 13. Analytics

Track minimized events: onboarding completion, vault creation, import start/completion, scan completion, document saved, search submitted/result opened (never query text), reminder lifecycle, AI query lifecycle (never prompt/OCR text), source opened/feedback, Life Pack start/completion, paywall/purchase and backup lifecycle. Scrub document names, text, identifiers and tokens from telemetry.

## 14. QA and release readiness

Test light/dark/system, small/large screens, text scaling, permission denied/revoked, offline, empty/error/loading, corrupted/unsupported files, dates/timezones/DST, cancellation and interrupted saves, profile isolation, destructive confirmation, accessibility labels/contrast, AI citations/uncertainty/confirmation, export/deletion. Validate iOS and Android behaviors. App-store readiness additionally requires current policy, privacy disclosure, billing and account deletion checks.

## 15. Open decisions and risks

- Confirm final tagline and logo asset source/variants; confirm name clearance.
- Decide exact six-day MVP scope and whether demo sample records are acceptable.
- Confirm whether Firebase is configured for real use and what it currently stores.
- Choose an Expo 58-compatible scanner, picker, secure storage, database and notification path after docs/feasibility review.
- Decide offline recovery/key model and whether files may be stored before encryption is complete.
- Select AI provider/retention/consent and retrieval approach before enabling sensitive-document processing.
- Validate Urdu OCR quality before product claims.
- Scope, cloud sync conflicts, AI cost, privacy trust and store review are material risks.
