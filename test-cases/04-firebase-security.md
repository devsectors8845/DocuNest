# Firebase Configuration and Security

Use only the supervisor-approved existing Firebase project or approved non-production environment. Never create a new project for these tests.

| ID | Scenario | Expected result | Priority |
|---|---|---|---|
| FB-01 | Inspect Firebase project used by app | Project matches supervisor-provided project; no silent swap/new project | P0 |
| FB-02 | Build with required `EXPO_PUBLIC_FIREBASE_*` values | Correct client initializes; no private key/service-account credential is bundled | P0 |
| FB-03 | Inspect repository, build output and logs | `.env` is ignored; no credential values or tokens leak | P0 |
| FB-04 | Bootstrap Firebase through multiple routes | Single app instance is reused; no duplicate-init failure | P1 |
| FB-05 | User A accesses own approved Firestore data | Operations are scoped to authenticated UID/schema | P0 |
| FB-06 | User A guesses User B path | Firestore Rules deny read/write; client filtering is not sole protection | P0 |
| FB-07 | Unauthenticated account-data access | Rules deny access; local-only path remains usable | P0 |
| FB-08 | Malformed/oversized/unknown collection write | Rules/data validation reject unsupported data | P1 |
| FB-09 | Sign out or switch account with cached data | Previous account data is not exposed to next account | P0 |
| FB-10 | Firebase unavailable/offline during write | Clear retry state; no false success or silent loss | P0 |
| FB-11 | Try file upload before Storage approval/consent | No source file or OCR content is uploaded | P0 |
| FB-12 | Exercise deletion/export when implemented | Documented scope/retention is honored across approved Firebase services | P1 |
