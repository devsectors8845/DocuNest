# DocuNest Test Cases

Use IDs in defect reports. Run on iOS and Android where relevant, in Light and Dark modes. Mark N/A only with a reason. Never use real sensitive documents; use synthetic fixtures.

| ID | Area | Scenario | Expected result | Priority |
|---|---|---|---|---|
| ONB-01 | Onboarding | Fresh install and complete all cards | Progress advances, final action reaches welcome/vault entry, no dead end | P0 |
| ONB-02 | Onboarding | Skip onboarding | User reaches entry flow; onboarding is not forced repeatedly | P1 |
| THEME-01 | Theme | Switch Light/Dark/System | All screens update semantic colors without losing content/state | P0 |
| THEME-02 | Theme | Inspect contrast and system text scaling | Text remains readable; controls do not overlap or truncate critical actions | P0 |
| AUTH-01 | Entry | Continue offline / local path | User can enter local experience without network or account | P0 |
| AUTH-02 | Entry | Invalid sign-in values / offline auth | Clear validation/error; no false success or blocked local path | P1 |
| HOME-01 | Home | First use with no documents | Honest empty state and clear add-document action; no fabricated counts | P0 |
| PROF-01 | Profiles | Create/switch profiles | Selected profile is visible and document results are scoped correctly | P1 |
| DOC-01 | Intake | Import supported synthetic PDF/image | Intake completes, metadata can be reviewed, saved item appears in library | P0 |
| DOC-02 | Intake | Cancel picker or choose unsupported/corrupt file | No crash or partial phantom record; actionable message shown | P1 |
| DOC-03 | Library | Open and edit title/category/profile/date | Updated values persist and appear consistently in list/details | P0 |
| DOC-04 | Library | Favorite, sort and filter | State/result matches action; empty filtered results are clear | P1 |
| DOC-05 | Delete | Delete a document and cancel confirmation | Cancel preserves file; confirmed deletion removes it or moves to stated trash | P1 |
| SEARCH-01 | Search | Search title/tag/category and no-match text | Relevant result opens; no-match state is explicit; query text is not logged | P0 |
| REM-01 | Reminder | Create preset and custom reminder | Date/offset/status persist and related document is linked | P0 |
| REM-02 | Reminder | Edit/delete linked document reminder | Schedule updates/cancels correctly; no orphan reminder remains | P1 |
| REM-03 | Permissions | Deny notification permission | Document use continues; UI explains limitation and offers appropriate settings route | P1 |
| PRIV-01 | Privacy | Inspect logs/analytics during document flows | No document text, title, identifier, prompt or token is emitted | P0 |
| AI-01 | AI | Ask about a document when AI is unavailable/disabled | Honest unavailable/disabled state; no fabricated answer or extraction | P0 |
| AI-02 | AI | Given cited answer or uncertain/conflicting source | Source/page and uncertainty are shown; proposed action requires confirmation | P0 |
| NAV-01 | Navigation | Back, reopen and switch tabs through core flow | State and route behavior are predictable; no blank screen or inaccessible action | P1 |
| SAFE-01 | Security | Background app / return from lock state | Sensitive content is not exposed before required unlock | P0 when lock implemented |
| A11Y-01 | Accessibility | Screen reader labels and touch target pass | Actions are named, focus order is logical, controls are usable | P1 |
| BUILD-01 | Quality | Run Expo lint and TypeScript check | Both commands complete with no errors | P0 |

## Execution record

| Date/build/device | Tester | Cases run | Pass/fail | Defects / notes |
|---|---|---|---|---|
|  |  |  |  |  |
