# DocuNest 2.0 — Play Console Release Steps (AAB)
**Note:** Jahanzaib has a Google Play Console developer account (per MEMORY.md). Do NOT upload in this build — upload is a later step with his explicit approval, after he reviews the AAB. This doc is the checklist for that step.

## 0. Prerequisites (user)
- [ ] Google Play Console account — already has one (do not create a second).
- [ ] App name reserved in Play Console: "DocuNest" (check availability; if taken, use "DocuNest — Family Document Vault").
- [ ] Privacy Policy URL (hosted — add to Play listing + in-app Settings). Must state: documents stored in Firebase, no document content used for ads, no NADRA/government sharing, delete-account deletes data.
- [ ] Data Safety form: declare phone number, photos/files, app activity. No location in MVP.
- [ ] App icon 512×512, feature graphic 1024×500, 2+ phone screenshots, 1 tablet screenshot (optional).

## 1. Versioning
- `app.json`: `version: "1.0.0"`, Android `versionCode: 1` (increment by 1 every release).
- Use EAS Build version auto-increment in `eas.json` for later releases.

## 2. Build the AAB (on Mac — Jahanzaib's machine)
```bash
cd ~/Downloads/docunest-mvp/app   # after unzipping docunest-mvp.zip
npm install
# 1. Add Firebase keys (see app/README.md §3) — do this before building
# 2. Login to Expo (free account)
npx eas login
npx eas build --platform android --profile production
# EAS will ask for a keystore — choose "Generate a new Android Keystore"
# and download / back it up. NEVER lose this keystore; Play will reject
# updates signed with a different key.
```
- Output: `.aab` file (Android App Bundle — Play requires AAB, not APK, for new apps).
- iOS (later): `npx eas build --platform ios --profile production` — needs Apple Developer account ($99/yr) + Mac with Xcode.

## 3. Play Console — create the app
1. Play Console → Create app → Name: DocuNest → Default language: English (United States) → App or game: App → Free.
2. Complete: App access, Ads (No ads), Content rating questionnaire, Target audience (18+? — set 13+ with no ads; family use), News app (No), COVID contact tracing (No), Data safety, Privacy policy URL.
3. Store listing: short description (≤80 chars), full description, icon, feature graphic, screenshots, categorisation: Productivity, tags: documents, family, reminders.
4. **Developer Verification:** Play requires identity verification — complete it early, it can take days.

## 4. Closed testing — REQUIRED (do not skip)
- Personal accounts created after 13 Nov 2023 must run **closed testing with at least 12 testers for at least 14 days** before production.
- Play Console → Testing → Closed testing → Create track → Add 12+ tester emails → Upload the AAB → Testers opt in via link → Wait 14 days, collect feedback, fix crashes.
- Only after 14 days + 12 testers can you press "Request production access" / publish to production.

## 5. Production release
1. Upload the *same* tested AAB (or a new versionCode with fixes) to Production track.
2. Release notes: "First release — scan, organise and renew your documents with your family."
3. Review: Play review usually 1–7 days for a new app.
4. After approval: monitor Crashlytics + Play Vitals for 7 days before announcing.

## 6. Signing — critical
- EAS manages the upload key. Back up `credentials.json` / keystore from EAS (`npx eas credentials`).
- If you lose the upload key, you must contact Play support to reset it — do not create a new app listing to work around it.

## 7. Checklist before upload (copy to Play Console)
- [ ] versionCode incremented, versionName correct
- [ ] Firebase config is production (not demo keys), rules are the vault-scoped rules in `FIRESTORE-DATA-MODEL.md`
- [ ] No test data, no placeholder lorem ipsum in UI
- [ ] Privacy policy live, Data Safety accurate
- [ ] Icon / screenshots are the final blue/white design
- [ ] 12 testers × 14 days closed test completed
- [ ] Crash-free in Expo Go / EAS internal test

**Do NOT attempt this upload from the Muse VM.** The AAB is built on the user's Mac, and the upload is done by the user (or by the main agent with Play Console access the user explicitly provides, in a later step).
