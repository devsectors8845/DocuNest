# DocuNest 2.0 MVP — Locked First MVP for Jahanzaib

**Status:** LOCKED — first MVP to build.  
**Idea:** Personal document organizer + Family Vault. "Your Life's Paperwork, On Autopilot."

## What's in this folder

```
docunest-mvp/
  docs/                 # Phase 1 + 2 — research, PRD, design
    PRD.md
    ARCHITECTURE.md
    FIRESTORE-DATA-MODEL.md
    USER-FLOWS.md
    UI-DESIGN.md
    PLAY-CONSOLE-RELEASE.md
  app/                  # Phase 3 — complete working Expo app
    README.md           # exact Mac run steps
    package.json, app.json, eas.json, tsconfig.json
    app/                # Expo Router screens (all 10 screens)
    src/                # components, services, store, data, types, utils
    firestore.rules, storage.rules
  docunest-mvp.zip      # Phase 4 — full project zip (created after verification)
```

## Quick start (Mac)

```bash
cd app
npm install
npx expo start
# Scan QR with Expo Go on your phone
```

Full steps: `app/README.md`.

## Stack — simple + free

React Native + Expo + Firebase only. No NADRA / no government API.
See `docs/ARCHITECTURE.md` for the full stack, free libraries, and the Blaze catch
(Storage/Functions need Blaze enabled, $0/mo within free quotas, $5 budget alert).

## Play Console

Jahanzaib has a Google Play Console developer account. Release steps are in
`docs/PLAY-CONSOLE-RELEASE.md`. **Do NOT upload without his explicit approval.**
Closed testing (12 testers × 14 days) is required before production.
