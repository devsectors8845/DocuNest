# DocuNest — Six-Day Development Plan

**Basis:** DocuNest PRD v1 (19 Dec 2026), current repository inventory, and supplied showcase/onboarding references.  
**Planning assumption:** One developer, existing Expo SDK 58 / React Native 0.88 app, six focused work days. The result is a working MVP prototype/demo, not a production launch. This plan does not authorize implementation.

## Six-day outcome

A polished mobile-first local document organizer with consistent light/dark branding, onboarding and optional sign-in entry, document intake/library/details, metadata editing, local profiles, reminders, and searchable document metadata. Existing app foundation and Firebase auth are reused where they fit. Real OCR, secure encrypted storage, camera scanner, document-grounded AI, notifications, cloud sync, and production security are included only if their technical prerequisites already exist and fit the day; otherwise they remain explicit follow-up items. Do not imply unavailable capabilities work.

## Scope decisions

### Six-day MVP target
- Apply DocuNest logo/brand, blue-teal palette, and matching light/dark design from supplied references.
- Onboarding/welcome and navigation into the existing app.
- Local-first document list with seeded demo records clearly labeled as sample data, empty/loading/error states, metadata details and editing.
- Import entry point and supported file intake only after confirming installed Expo-compatible modules and platform behavior.
- Search/filter over available metadata; profile ownership and basic profile switching.
- Reminder creation/list UI and local persistence; actual device notifications only if the required Expo-compatible implementation is available and validated.
- Settings for appearance, privacy/security explanation, and feature availability.

### Defer beyond six days unless already substantially implemented
- Encrypted local file vault, recovery/key management and security claims.
- Full camera scan pipeline (edge detection, crop, enhancement, multipage PDF) and robust OCR.
- Document-grounded AI retrieval, citations, consent and safety controls.
- Cloud backup/sync, backend APIs, family collaboration, remote sharing and role permissions.
- Store billing, subscriptions, Life Packs content governance, analytics instrumentation, App Store submission.

These are substantial systems in the PRD and must not be represented by placeholder UI as completed features. Any design-only placeholders need an explicit “coming later” or disabled state.

## Day-by-day schedule

| Day | Focus | Deliverables / exit check |
|---|---|---|
| 1 | Repo and scope audit; inspect current routes, theme, auth and Firebase setup; map Expo SDK 58-compatible APIs/modules from versioned docs; define navigation/data boundaries and theme tokens; agree on MVP exclusions | Screen map, component/data plan, risk list, verified dependency/API choices; no broad dependency changes |
| 2 | Brand/theme foundation; implement semantic light/dark tokens, typography/spacing, reusable buttons/cards/fields; build splash and onboarding/welcome flows from supplied visual reference | Light/dark onboarding and welcome render at phone sizes; theme switching and text hierarchy consistent |
| 3 | Main navigation, home/dashboard, profile selector and document library; create empty/loading/error/sample states; establish local data shape/persistence choice | User reaches library, switches profile, sees clear empty state or labeled sample records; state survives restart where feasible |
| 4 | Document detail and metadata edit; search/filter/favorites; supported import path; validate file lifecycle and platform behavior | Add/open/update/search an available document; invalid/cancelled/unsupported intake handled without data loss |
| 5 | Reminder workflow and settings; appearance/security/privacy copy; accessibility and interaction pass; implement only notification behavior verified against SDK docs | Create/edit/complete reminder and persist it; date/timezone and permission states are handled; no sensitive lock-screen text |
| 6 | Cross-flow stabilization, test-case execution, defect fixes, Android/iOS layout review, lint and typecheck; document known gaps | Critical journeys pass; no known blocker; `npx expo lint` and `npx tsc --noEmit` pass; handoff records remaining risks |

## Daily working rhythm

- Start each day by checking the prior day’s exit criteria and the highest-risk dependency.
- Keep work on the critical path: theme/navigation → local data and library → detail/intake → reminders → stabilization.
- Reserve Day 6 for integration and defect correction; do not schedule new major features then.
- If a native dependency, permissions flow, secure-storage design or backend blocks, cut that feature and preserve a usable honest flow.

## Acceptance gates

1. Branding and semantic colors align with provided references; same layout structure works in light and dark modes.
2. Onboarding can be completed/skipped and routes into the app; returning users reach the expected entry state.
3. Document create/intake, view, edit, search, and delete/confirmation flows have coherent states and do not lose data on ordinary navigation.
4. Profile scoping is visible and predictable; sample data is never confused with user content.
5. Reminder date and status are clear; permission denial or unavailable notifications does not block document use.
6. Interactive controls have accessible labels, readable contrast, and usable touch targets; layouts work on iOS and Android-sized screens.
7. No screen claims encryption, OCR, AI, backup, sharing, or notification delivery unless it is actually implemented and verified.
8. Lint and TypeScript checks pass before handoff.

## Risks and mitigations

- **Scope versus six days:** prioritize core flows and defer the PRD’s explicit V2/complex infrastructure.
- **SDK 58 churn:** verify each Expo/React Native API against matching versioned documentation before implementation.
- **Sensitive documents:** do not store real sensitive files in an unencrypted prototype; use clearly labeled synthetic sample data.
- **OCR/AI and dates:** avoid fabricated extraction or advice; require human confirmation for extracted metadata/reminder dates.
- **Platform variance:** validate file access, appearance, safe areas and notification permission behavior on both platforms.
- **Unknown backend readiness:** inspect Firebase configuration before assuming auth or cloud storage is production-ready.

## Definition of done

A reviewable six-day MVP build follows the supplied DocuNest brand in light and dark modes, core local document and reminder journeys work within the implemented capability boundary, test cases are recorded and run, lint/typecheck pass, and deferred items are clearly listed. Store release/security certification are outside this six-day target.
