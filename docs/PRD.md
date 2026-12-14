# DocuNest 2.0 — Product Requirements Document (PRD)
**Version:** 1.0 — MVP Locked  
**Date:** 25 November 2026  
**Owner:** Jahanzaib  
**Status:** LOCKED as first MVP  
**Platform:** React Native + Expo (Android + iOS, one codebase)  
**Backend:** Firebase only (Spark free tier at MVP scale)  
**Theme:** Blue + white vault, minimalist, privacy-focused

> **Source discipline:** No invented market numbers are used in this PRD. Only researched figures already established are quoted: Productivity apps — 71.1% under 1,000 installs (Testers Community, Aug 2026, 3.0m listings); Pakistan remittances $41.6bn in FY2025-26, ~11m overseas Pakistanis (SBP via The News, Jul 2026); global IAP revenue $167bn in 2025, +10.6% YoY, downloads only +0.8% to ~150bn (Sensor Tower, State of Mobile 2026); median subscription app earns ~$72/month one year after launch (RevenueCat 2026, 115,000 apps). PKR prices in this document are **test proposals, not measured demand**. No user interviews have been done yet — validation is required before paid launch (see §9).

---

## 1. Problem

People lose important documents, forget renewal dates, and cannot find receipts, warranties, contracts and certificates when they need them.

In Pakistan this is worse:
- Documents live as paper + WhatsApp photos + random phone-gallery images.
- Expiry/renewal is a *process*, not a date: fee, challan, office, required documents, timing. People miss the process, not just the date.
- Families are split across countries: the sender abroad needs a document that is in a drawer in Pakistan, or vice versa.
- Receipts and warranties are lost before a claim can be made.

Generic storage (Google Drive, Adobe Scan, CamScanner) solves scanning. It does not solve: *what is this document, when does it expire, what do I do next, and who in my family can find it?*

## 2. Solution — "Your Life's Paperwork, On Autopilot"

DocuNest 2.0 is not a file store. It is a document *action* system:

1. **Scan → Understand** — camera scan + on-device OCR auto-detects the document type and expiry date.
2. **Understand → Act** — each document type has a Renewal Playbook: fee, challan, required docs, office, step-by-step checklist.
3. **Act → Share safely** — a Family Vault shared between the overseas sender (payer) and the family in Pakistan (daily user).
4. **Ask, don't search** — chat with the vault in Urdu / Roman Urdu / English.
5. **Receipts → Money back** — warranty tracking + auto-drafted claim messages.

## 3. Target users

| User | Role | Pain |
|---|---|---|
| **Overseas Pakistani sender** (Gulf, UK, US, EU) | Payer, $4.99/mo | Sends money home, but cannot see or find family documents when needed; pays for the Family Vault |
| **Family member in Pakistan** | Daily user, free | Manages household documents, pays school fees, renews licences/tokens, needs reminders in Urdu |
| **Individual / student / professional in Pakistan** | Free / Pro | CNIC, passport, licence, certificates, job documents scattered across phone |
| **Small shop owner (Phase 1.5)** | Business Vault $9/mo (test proposal) | Licences, contracts, supplier warranties, tax papers |

Primary launch audience: **overseas sender + family in Pakistan**. That is the payer logic that makes DocuNest Rank 1: the payer holds USD, the user is in Pakistan.

## 4. Goals / Non-goals

### Goals (MVP v1.0)
- A user can scan a document in < 30 seconds and see it correctly categorised with expiry extracted.
- A user can open any document and see *exactly what to do next* for renewal.
- A family can share a vault with two roles, with the sender paying in USD.
- A user can ask the vault a question in Roman Urdu and get a correct answer from their own documents.
- A receipt scan creates a warranty entry and a draft claim message.
- The app works offline for viewing and entry, and syncs on reconnect.

### Non-goals (explicitly OUT of MVP)
- **No NADRA or any government API / database integration.** No identity verification, no government lookup. Playbooks are static content in Firestore.
- No money movement, no lending, no insurance sale.
- No doctor / health diagnosis, no legal advice.
- No desktop/web app (mobile only for MVP).
- No marketplace, no brand directory, no OCR in the cloud as the primary path (on-device first).

### Success metrics (MVP, first 90 days — targets to test, not promises)
- 100 vaults created; 500 documents scanned
- ≥ 60% of scanned docs get a correct auto-category (measured in-app, user can correct)
- ≥ 3/10 interviewed senders say they would pay $5/mo (kill rule: < 3/10 = park and re-check)
- ≥ 40% week-4 retention for Family Vault users
- 0 critical privacy incidents; 100% of shared links expire/revoke correctly in test

## 5. MVP feature scope (v1.0)

### 5.1 Pakistan Document Intelligence
- Auto-detect 20+ document types: CNIC, Passport, Driving Licence, Vehicle Registration / Token, Domicile, FBR / NTN, Nikah Nama, Birth Certificate, Death Certificate, Matric / Inter / Degree certificates, Bank Statement, Utility Bill, Rental Agreement, Employment Contract, Insurance Policy, Medical Prescription, Vaccination Card, Pension Book, Arms Licence, Trade Licence.
- On-device OCR (Google ML Kit Text Recognition, free) extracts text; a local rule engine matches document type + expiry date patterns (DD/MM/YYYY, DD-MMM-YYYY, etc.).
- User can correct type / expiry in one tap; correction improves future matching on-device.
- Category colours: Identity (blue), Travel (sky), Vehicle (teal), Education (violet), Finance (green), Health (rose), Property (amber), Legal (slate).

### 5.2 Renewal Playbooks (static content, Firestore)
For each document type, a playbook contains:
- Overview (what it is, who needs it)
- Fee (PKR, test proposal — verify before publishing)
- Challan / payment method
- Required documents checklist
- Nearest office / channel (generic, e.g. "NADRA centre / Passport office / Excise office" — no live API, no live office data)
- Step-by-step checklist, with the user's own documents pre-attached where available
- Typical processing time (stated as "usually X days — verify at office")

Playbooks are Firestore documents (`playbooks/{docTypeId}`) so they can be updated without an app release. No government API is called.

### 5.3 Family Vault
- Two roles: **Sender (Owner/Payer)** and **Family (Member)**.
- One vault per family; invite by phone / WhatsApp link.
- Sender pays $4.99/mo (test proposal, USD, via RevenueCat free tier + Play Billing in Phase 1.5; MVP uses a free Family Vault flag, paywall UI is a placeholder that explains pricing).
- Members can view/add documents according to role; Owner can revoke access and revoke share links.
- All vault data is scoped by `vaultId` + Firestore Security Rules (see `FIRESTORE-DATA-MODEL.md`).

### 5.4 Ask Your Docs AI
- Chat interface over the user's *own* vault only.
- Answers questions such as: "Meri passport kab expire ho rahi hai?", "Car token kab due hai?", "Show all warranties expiring this month."
- Implementation in MVP: local search + structured query (Fuse.js + Firestore queries) first; Gemini free tier as an optional summariser for scanned text, with a clear on-device-first note. No document leaves the device for AI unless the user enables cloud summarisation.
- Language: Urdu, Roman Urdu, English. Roman Urdu keyword matching is included in the local engine.

### 5.5 Warranty + Claim Engine
- Scan a receipt / invoice → extract shop, product, purchase date, warranty months → create warranty entry with end date.
- Before expiry (30 / 7 / 1 days), reminder + "Draft claim" button.
- Draft claim generates a WhatsApp / email message in English + Urdu, with receipt attached and product + warranty details filled in.
- Claim status tracking: Draft → Sent → In progress → Resolved / Rejected.

### 5.6 WhatsApp Import + Offline Vault
- Share / forward a document image/PDF from WhatsApp to DocuNest (Android share intent / iOS share extension via Expo).
- Offline-first: SQLite cache for documents list + metadata; full document viewing offline; queue uploads on reconnect.
- Biometric lock (Face ID / fingerprint) + PIN fallback.
- End-to-end note: files are encrypted in transit (HTTPS) and at rest (Firebase Storage); per-file encryption keys are a Phase 2 hardening item — MVP states this honestly in Settings > Privacy.
- Secure share: generate a link with expiry (1h / 24h / 7d), watermark option, revoke any time.

### 5.7 Core vault features (expected)
- Search by keyword (Fuse.js, local + Firestore).
- Filter by category, expiry status (OK / Expiring soon / Expired), vault, owner.
- Expiry reminders via FCM (free): 90 / 30 / 7 / 1 days before expiry.
- Document detail: image/PDF viewer, metadata edit, history, share, delete.
- Settings: language, notifications, biometric lock, storage usage, privacy, export (PDF/CSV of list, not of files in MVP), delete account.

## 6. Monetisation (test proposals)

| Plan | Price | For |
|---|---|---|
| Free | $0 | 20 documents, 1 vault, basic reminders |
| Family Vault | **$4.99/mo** (USD, paid by sender abroad) | Unlimited docs, shared family vault, Ask AI, playbooks, warranty claims |
| Business Vault | **$9/mo** (test proposal, Phase 1.5) | Shop licences, contracts, staff docs, multi-user |

- MVP ships with Family Vault free (feature flag) and a paywall screen that explains pricing — actual Play Billing via RevenueCat is wired in Phase 1.5, not faked as working in MVP.
- Annual test: $39/year for Family Vault.
- No ads in MVP.

## 7. User flows (summary — full flows in USER-FLOWS.md)
1. Onboarding → Auth (phone/Google) → Create or Join Vault → Home
2. Scan → OCR → Auto-category → Confirm/Correct → Save → Reminder set
3. Open document → Playbook → Checklist → Mark steps done → Renewal complete
4. Family invite → Accept → Shared vault appears → Add/view docs by role
5. Ask AI → Type question → Answer with document links
6. Receipt scan → Warranty created → Reminder → Draft claim → Send via WhatsApp → Track status
7. Share document → Choose expiry → Send link → Revoke

## 8. Risks, privacy & compliance
- **Privacy is the product.** A breach or a misleading privacy claim would kill trust. MVP: no analytics on document content, no document content sent to AI by default, clear Privacy screen, delete-account that deletes Firestore + Storage data.
- **Play Store Medical / Financial policy:** No diagnosis, no dosage advice, no lending, no money movement. Warranty claims are drafts only.
- **Play Store Data Safety:** Declare: documents, photos, phone number, location (only if user enables nearest-office hint — MVP does not collect location).
- **OCR accuracy:** Urdu script OCR is weaker than Latin. Mitigate with manual correction + date picker fallback.
- **Free-tier limits:** Firebase Spark: Firestore 50k reads/day, 20k writes/day; Storage requires Blaze (see Architecture). Set budget alerts; do not let a sync loop burn quota.

## 9. Validation before paid launch (required)
1. Interview 10 overseas senders + 10 family users with the questions in the decision pack (see `../saas-mvp-first-pick-2026-11-25.md` in workspace root).
2. Kill rule: < 3/10 in either group would pay $5/mo → park DocuNest, check KaamCard.
3. If ≥ 3/10, build the MVP in this repo, then closed test with 12 testers × 14 days (Play Console requirement for personal accounts created after 13 Nov 2023).

## 10. Release scope
- v1.0 MVP: all §5 features, Android first (AAB via EAS Build), iOS via EAS Build / Xcode on Mac.
- v1.1: RevenueCat paywall live, claim status sync, Urdu OCR improvements.
- v2.0: Business Vault, verified-share, advanced AI summarisation (only if validated).

---
*This PRD is the locked scope for DocuNest 2.0 MVP. Any feature not in §5 is out of v1.0 unless Jahanzaib approves it in writing.*
