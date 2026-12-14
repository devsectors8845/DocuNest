# DocuNest 2.0 — Privacy Policy (DRAFT for review, not yet published)

**Prepared:** 2026-11-26
**Status:** Draft — Jahanzaib to review, fill the bracketed fields, and host at a public URL before Play Console upload. This is a product draft grounded in the DocuNest PRD and data model, not legal advice. **Code check done 2026-11-26:** the Delete Account flow is implemented in `app/src/services/account.ts` (deletes owned vaults' Firestore + Storage, leaves member-only vaults, deletes `users/{uid}` and the Firebase Auth user) and single-document delete now also deletes its Storage file (`app/src/services/documents.ts`); "Ask Your Docs" is local-only in the MVP with no cloud-AI call and a disabled toggle in Settings. Neither flow has been live-tested against real Firebase yet — there are no real keys in the project — so re-check after the first real-account test.
**App:** DocuNest — Family Document Vault (Android + iOS, React Native + Expo + Firebase)
**Developer:** [YOUR NAME / ACCOUNT NAME AS IN PLAY CONSOLE]
**Contact:** [YOUR CONTACT EMAIL]
**Effective date:** [DATE YOU PUBLISH IT]

> Before publishing, check the two items marked **[STILL OPEN]** below — developer name/email and hosting. The two items previously marked [VERIFY IN CODE] were verified against the code on 2026-11-26 (see Status above) and are no longer open.

## 1. What DocuNest is

DocuNest stores, organises and reminds you about your own documents — CNIC, passport, driving licence, vehicle papers, certificates, bills, receipts and warranties — and lets you share them inside a Family Vault with people you invite. It does **not** verify your identity, and it does **not** connect to NADRA or any government API or database. Renewal playbooks (fee, challan, office, steps) are static editorial content stored in the app's database, not live government data.

## 2. Data we collect

| Data | Why | Where it lives |
|---|---|---|
| Phone number (and email / display name / profile photo, if you provide them) | Account sign-in (phone / Google), identifying your vault membership | Firebase Authentication + Firestore `users/{uid}` |
| Language preference, plan (Free / Family) | App settings and which features are available | Firestore `users/{uid}` |
| Document images / PDFs you scan, import or forward, plus title, type, category, dates and notes | The core vault: storing, searching and reminding you about your documents | Firebase Storage (`vaults/{vaultId}/docs/...`) + Firestore `vaults/{vaultId}/documents/{docId}` |
| Text extracted from your documents (OCR text, expiry / issue date, document number, holder name) | Auto-categorising documents, extracting expiry dates, and searching your own vault | Firestore, inside the document record. Document numbers are masked in the UI (e.g. `35202-******-1`). |
| Warranty and claim details (product, brand, shop, purchase date, warranty end, claim draft and status) | Warranty tracking and drafting a claim message for you | Firestore `vaults/{vaultId}/warranties`, `claims` |
| Family Vault details (vault name, members, roles, invite code) and share links (expiry, revoked status, view count) | Sharing a vault with family and letting you revoke a share link | Firestore `vaults/{vaultId}`, `shares` |
| App diagnostics and crash reports (device / app version, crash logs) | Fixing crashes and improving stability | Firebase Crashlytics / Analytics. **Document content is never sent to Analytics.** |
| Notification token | Expiry reminders (90 / 30 / 7 / 1 days before expiry) | Firebase Cloud Messaging |

**We do NOT collect in the MVP:** your location; your contacts; your messages; or any document content for advertising.

## 3. What we do NOT do with your documents

- **No ads, ever in the MVP.** Your documents are not used for advertising, and are not sold.
- **No sharing with NADRA or any government body.** We do not verify documents and we do not send them to any government API or database.
- **No document content to AI in the MVP.** "Ask Your Docs" answers from your own vault using on-device / local search only (Firestore + Fuse.js). There is no cloud summarisation in v1.0, and the Cloud AI switch in Settings is off and disabled. Cloud summarisation would only ever be an opt-in setting in a later version, and this policy would be updated first.
- **No sharing with other companies for their own use.** The only processor is Google Firebase (Authentication, Firestore, Storage, Cloud Messaging, Crashlytics), which stores and processes data to run the app, under Google's terms.

## 4. Who can see your documents

Only people you put in your vault can see its documents — the vault owner and the members you invite. Vault access is enforced by Firestore Security Rules and Storage Rules scoped to `vaultId` membership. A share link shows only the one document you shared, only until its expiry (1 hour / 24 hours / 7 days), and you can revoke it at any time.

## 5. Security

- Data is encrypted in transit (HTTPS) and at rest (Firebase Storage / Firestore).
- Biometric lock (Face ID / fingerprint) with PIN fallback is available in Settings.
- Documents are stored in your vault only; there is no public listing of your documents.
- Honest limit for the MVP: per-file encryption keys are a Phase 2 hardening item (PRD §5.6). Files are protected by Firebase encryption at rest and by vault-scoped access rules, not by a separate per-file key in v1.0.

## 6. Offline use

The app keeps an offline cache (SQLite) of your document list and metadata on your own device so you can view documents without internet. Firestore is the source of truth; changes sync when you reconnect.

## 7. How long we keep your data, and deletion

- We keep your account and vault data while your account is active.
- **Delete account (in Settings) deletes your Firestore and Storage data.** It deletes every vault you own (its documents, warranties, claims and shares, plus their Storage files), tries to remove you from vaults you only belong to, deletes your `users/{uid}` record, and deletes your Firebase Auth account — so even if a shared vault still lists your old member id, you can no longer sign in or access it. For security, Firebase may ask you to sign in again first if your session is old — the app tells you to do that and retry. In demo mode (no Firebase keys) there is no server data, so it just clears your local data and signs you out.
- Deleting a single document deletes its record and its stored file from your vault. Revoking a share link stops that link immediately, even before its expiry time.
- Crash / diagnostic data is kept by Firebase under Google's retention, and does not contain document content.

## 8. Children and family use

DocuNest is a family app (target audience 13+ in the Play listing, no ads). It is not directed at children under 13 on their own; a parent or guardian should create and manage a vault for family members under 18. If you believe a child's data was added without a guardian's permission, contact us at the email above and we will delete it.

## 9. Your rights

You can, in the app: view, edit and delete your documents; leave or delete a vault you own; revoke share links; turn biometric lock and notifications on or off; export a list of your documents (PDF/CSV of the list, not the files, in the MVP); and delete your account. You can also email us at the contact above to ask what data we hold for your account, or to request deletion.

## 10. Changes to this policy

If we change what data we collect or how we use it — for example, adding per-file encryption, RevenueCat / Play Billing for the $4.99/mo Family Vault in Phase 1.5, or cloud AI summarisation as an opt-in — we will update this policy and the effective date above, and note the change in the app. The version in the Play listing is the current one.

## 11. Contact

Questions about this policy or your data: **[YOUR CONTACT EMAIL]**.

---

# Appendix — Data Safety form answers (for Play Console, copy-paste)

Fill these into Play Console → App content → Data safety. They must match the policy above and the shipped app — re-check them if any feature changes.

**Data collected and shared**

| Data type | Collected? | Shared? | Purpose | Notes |
|---|---|---|---|---|
| Name | Yes | No — only with Google Firebase as processor | App functionality, account management | Display name, if provided |
| Email address | Yes | No — Firebase only | Account management (Google sign-in) | Optional, only if you sign in with Google |
| Phone number | Yes | No — Firebase only | Account management, authentication | Phone sign-in; also used for vault invites |
| Photos and videos (document images) | Yes | No — Firebase only; shared only with vault members you invite, or via a share link you create | App functionality | Your documents, receipts and warranty photos |
| Files and docs (PDFs) | Yes | No — Firebase only; same sharing as above | App functionality | Imported / forwarded PDFs |
| App activity — app interactions (in-app searches, feature use) | Yes | No — Firebase only | Analytics / app functionality | No document content in analytics |
| App info and performance — crash logs, diagnostics | Yes | No — Firebase only | Analytics | Crashlytics; no document content |

**Not collected in the MVP:** Precise or approximate location; contacts; messages; financial information (no payment is taken in the MVP — the $4.99/mo Family Vault paywall is an explainer screen in v1.0, Play Billing comes in Phase 1.5); health information (medical prescriptions you scan are your documents, not health data we process for diagnosis — the app gives no diagnosis or dosage advice).

**Security practices (tick in the form)**
- Data is encrypted in transit: **Yes** (HTTPS / Firebase TLS).
- Data is encrypted at rest: **Yes** (Firebase Storage / Firestore encryption at rest).
- You can request that data be deleted: **Yes** — in-app Delete account, plus email request to the contact above.
- Data is **not** sold and **not** shared with third parties for advertising.
- Data is collected only from users who sign in; vault data is accessible only to vault members under Firestore / Storage Security Rules.

**Before submitting the form**
- [ ] Fill in developer name + contact email in the policy above, and host it at a public URL (e.g. Firebase Hosting, GitHub Pages, or your own site) — Play Console requires a live Privacy Policy URL, this file alone is not a URL. **[STILL OPEN — needs Jahanzaib's name/email + hosting choice.]**
- [ ] Put that same URL in the Play listing and in the app (Settings → Privacy).
- [x] Verify the two code items (delete-account actually deleting Firestore + Storage; Ask Your Docs local-only, no cloud AI in MVP) — done 2026-11-26, see Status at the top. Re-check after the first live test with real Firebase keys.
- [ ] Re-check this table after the Phase 1.5 paywall (RevenueCat / Play Billing will add a payment data type).
