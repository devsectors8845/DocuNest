# DocuNest 2.0 — User Flows
All flows are mobile-first, Urdu / Roman Urdu / English, offline-tolerant.

## Flow 1 — Onboarding → Auth → Vault (correct flow — no auto-login)
1. First launch → Onboarding carousel (3 screens: Scan, Playbooks, Family Vault). Get Started on page 3, or Skip, marks onboarding seen and goes to Login (replace, so Back cannot return to Onboarding).
2. Login: phone number (+92) → Continue → Verify screen. Demo mode (no Firebase keys yet): any 6-digit code works, hint 123456. Google button is a labelled demo sign-in.
3. Verify success → user is set → Home / Vault appears, with sample Ahmed Family Vault data in demo mode (Passport, CNIC, Car Token).
4. Sign out (Settings) → user is cleared AND the app navigates to Login. Tabs have an auth guard: they never render without a user, so signing out can never leave you stuck on Home.
5. Returning user who has seen onboarding → Login (not Home, not Onboarding again). Returning signed-in user → Home.
6. Full test loop: fresh install → Onboarding → Login (+92 300 1234567) → Verify (123456) → Home → Settings → Sign out → Login again.
7. Edge: language choice is on Settings in the MVP (the language step in the old draft is not a separate screen).

## Flow 2 — Scan → Save (core loop, < 30s target)
1. Tap Scan (big + button, bottom tab centre)
2. Camera opens → auto-detect edges → capture / pick from gallery / pick PDF
3. MVP: type + expiry date are confirmed manually on the next screen (no OCR engine in the MVP — ML Kit is a Phase 2 dev-build feature). Pasted/typed text is auto-analysed for doc type + expiry date.
4. Confirm screen: thumbnail, suggested type (chip), expiry date (editable), title (auto, editable), category colour
5. User corrects if needed → Save
6. File uploads to Storage, metadata to Firestore, SQLite cache updated
7. Success toast + "View Playbook" CTA if a playbook exists for that type
8. Offline: if no network, save locally, queue upload, show "Will sync when online" badge

## Flow 3 — Document Detail → Renewal Playbook
1. Home → tap document card
2. Detail: viewer (image/PDF), title, category, expiry badge, holder, doc number (masked)
3. Tabs: Details | Playbook | Share | History
4. Playbook tab: fee, challan, required docs checklist, office, steps — each step checkable, progress saved
5. "Mark renewal done" → sets new expiry date (user enters new date) → reminder reset
6. Share tab: create expiring link (1h/24h/7d), copy, send via WhatsApp, revoke

## Flow 4 — Family Vault invite & roles
1. Owner (sender abroad) → Family tab → Invite → WhatsApp link with invite code
2. Family member opens link → app (or Play Store) → signs in → enters code / auto-joins → vault appears
3. Member adds a document → Owner sees it instantly (Firestore realtime)
4. Owner can remove a member, change role, revoke a share link
5. Payer screen (Owner only): plan, $4.99/mo Family Vault — in MVP this is an explainer + "Coming soon with Play Billing" note; feature itself is free in MVP via flag

## Flow 5 — Ask Your Docs AI
1. Tap Ask (tab) → chat input, suggested questions in user's language
2. Type / speak (voice input via `expo-speech` / keyboard): e.g. "Meri passport kab expire ho rahi hai?"
3. Local engine: parse intent (expiry / list / warranty) → Firestore query + Fuse.js search → answer with document cards linked
4. MVP: answers are local-only (Firestore + Fuse.js). There is no cloud AI summarisation in v1.0 — the Cloud AI switch in Settings is off and disabled. If a cloud summariser is added later as an opt-in, update this flow and the privacy policy together.
5. No document content leaves the device for AI in the MVP.

## Flow 6 — Warranty → Claim
1. Scan receipt → OCR extracts shop, product, date → warranty form pre-filled → confirm warranty months → Save
2. Warranty card shows days left, status (Active / Expiring / Expired)
3. At 30/7/1 days: FCM + local reminder → "Draft claim"
4. Draft claim screen: message in EN + UR, product, warranty dates, receipt attached → Edit → Send via WhatsApp / Email
5. Claim status: Draft → Sent → In progress → Resolved / Rejected (manual status update)
6. Resolved → warranty marked Claimed

## Flow 7 — WhatsApp Import
1. In WhatsApp, long-press a document image/PDF → Share → DocuNest
2. App opens on Scan Confirm screen with the file pre-loaded
3. Same as Flow 2 steps 3–7

## Flow 8 — Expiry reminders
1. On document save, `scheduleLocalReminders()` sets local notifications at 90/30/7/1 days (expo-notifications)
2. Cloud Function (Phase 1.5) / FCM sends the same reminders if app is not opened
3. Tap notification → opens Document Detail → Playbook tab
4. User marks renewal done → reminders cancelled, new ones set from new expiry

## Flow 9 — Settings & privacy
1. Settings: language, notifications on/off, biometric lock on/off, storage usage, export list (CSV), privacy policy, delete account
2. Delete account: Settings → Delete account → confirm in the alert → `deleteAccount()` in `src/services/account.ts` deletes owned vaults (Firestore subcollections + Storage files), leaves member-only vaults, deletes `users/{uid}`, then deletes the Firebase Auth user → local demo data cleared → back to Login. If Firebase asks for a recent sign-in, the app says so — sign out, sign in again, retry. In demo mode (no keys) there is no server data, so it just clears local data and signs out. Single-document delete also deletes its Storage file (`src/services/documents.ts`).
3. About: version, stack, Blaze note, "No NADRA / government API is used" statement

## Error / empty states (all screens)
- No network: banner "Offline — changes will sync", full read access from cache
- No documents: illustrated empty vault + Scan CTA
- OCR low confidence: "We couldn't read the expiry — please pick the date" with date picker
- Permission denied (camera): inline explainer + Open Settings button
- Upload failed: retry button, file kept locally
