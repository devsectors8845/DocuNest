# DocuNest 2.0 — UI / UX Design (Neon Premium Minimal)
**Theme:** Dark neon vault. Premium minimal, glassmorphism cards, violet → blue gradient, cyan accents.
**Logo:** Orbital mark — document + lock inside orbital rings, gradient DOCUNEST wordmark, tagline "Your documents. Intelligently organized."
**Reference:** user-supplied neon boards — `DocuNest_Neon_Android_UI_Showcase`, `DocuNest_Neon_Document_Management_UI_Board`, `Docunest_Neon_Orbital_Splash_Screen`.

## 1. Design tokens (`app/src/theme.ts` — single source of truth)

| Token | Value | Use |
|---|---|---|
| Background | `#090B16` | Every screen background |
| Surface | `#12172A` | Glass cards, inputs, tab bar |
| Surface 2 | `#1A2140` | Pressed / nested surfaces |
| Primary gradient | `#8757FF → #398BFF` | Buttons, vault card, active chips |
| Accent | `#39D9E8` | Scanner beam, active tab, links, cyan highlights |
| Text | `#F5F5FF` | Headings, titles |
| Secondary text | `#929AB5` | Subtitles, metadata, hints |
| Border | `rgba(146,154,181,0.22)` | Card borders, dividers |
| Success | `#34D399` | OK expiry, Live badge |
| Warning | `#FBBF24` | Expiring soon (≤30 days), Demo badge |
| Danger | `#F87171` | Expired, delete |
| Card radius | 16–20px | Cards, sheets |
| Font | Plus Jakarta Sans (`@expo-google-fonts/plus-jakarta-sans` 0.2.3) | All text; system fallback if font fails to load |

Category colours (neon palette): Identity `#8757FF`, Travel `#398BFF`, Vehicle `#39D9E8`, Education `#B388FF`, Finance `#34D399`, Health `#F472B6`, Property `#FBBF24`, Legal `#A78BFA`, Other `#929AB5`.

### Typography
- Font: Plus Jakarta Sans. Title 26/800, Section 17/700, Body 15/400, Caption 13/400.
- Language: English default, Roman Urdu strings on key screens.

### Shape & spacing
- Radius: cards 16–20px, buttons 16px, chips 999px. Screen padding 20px horizontal, 56px top.
- Glassmorphism: surface `#12172A` + 1px translucent border + soft violet/blue glow blobs behind content (`GlowBackground` in `src/components/ui.tsx`).

### Components (`src/components/`)
- `ui.tsx` — `Screen`, `GlassCard`, `GradientButton` (press scales to 0.97), `GhostButton`, `LogoMark` (orbital document+lock), `Wordmark`, `ModeBadge` (Live/Demo), `StorageRing` (24% / 2.4 GB / 10 GB), `ScannerFrame` (beam), `AiOrb` (breathing).
- `VaultCard` — gradient vault card, document + member counts, expiry alert.
- `DocumentCard` — glass card, gradient thumbnail, category, expiry badge, `CategoryChip` (gradient when active).

## 2. Motion specifications (`src/theme.ts` → `motion`)

| Animation | Duration | Behaviour |
|---|---|---|
| Splash logo reveal | 600ms | Scale + fade (`app/index.tsx`) |
| Dashboard card entrance | 350ms | Staggered slide-up, 60ms per card (`FadeInUp`) |
| Screen transition | 300ms | Horizontal slide + fade (`Stack screenOptions`, `app/_layout.tsx`) |
| Scanner beam | 1800ms | Continuous vertical sweep (`ScannerFrame`) |
| AI assistant orb | 2000ms | Gentle breathing loop (`AiOrb`) |
| Button interaction | 150ms | Scale to 0.97 (`GradientButton`) |
| Document opening | 350ms | Fade + scale entrance (`FadeIn`, shared-element-style) |
| Notification entrance | 300ms | Slide down + fade |

All motion uses `react-native-reanimated` (already a dependency, babel plugin last).

## 3. Screens (all 10 — neon restyle)

### S0 — Splash (in-app, `app/index.tsx`)
Orbital logo mark, gradient DOCUNEST wordmark, tagline, loading line. 600ms reveal, then auth routing. `app.json` splash background `#090B16`, `userInterfaceStyle: dark`.

### S1 — Onboarding (3 pages)
Logo mark + big title + body, gradient Next/Get Started, Skip. Pages: "Your documents, one secure home." / "Scan. Save. Never lose it." / "Find anything in seconds."

### S2 — Auth
Logo + wordmark, Live/Demo badge, gradient Continue. Live: Firebase anonymous sign-in, no OTP. Demo: phone → Verify (any 6-digit code, hint 123456).

### S3 — Dashboard (`(tabs)/index.tsx`)
"Good evening, Jahanzaib 👋", Live/Demo badge, glass Storage Ring card (24% / 2.4 GB / 10 GB), Scan/Upload/Search actions, gradient VaultCard, Your Collections (Personal/Work/Education/Receipts), Upcoming Expiry card, search + category chips, staggered document list, empty state (live vault: "Your vault is empty" — never demo docs).

### S4 — Scan (`(tabs)/scan.tsx`)
Scanner frame with cyan beam sweep, Gallery/Camera + PDF pick, manual title/type/expiry, gradient Save to Vault.

### S5 — Ask AI (`(tabs)/ask.tsx`)
Breathing AI orb, "How can I help you?", chat bubbles (violet user / glass AI), suggestion chips, gradient send button. Local-only answers from the vault.

### S6 — Family Vault (`(tabs)/family.tsx`)
Glass vault card with invite code, WhatsApp invite, $4.99/mo plan card (sender abroad pays, family free; free during MVP).

### S7 — Settings (`(tabs)/settings.tsx`)
Profile card + Live/Demo badge (projectId + full UID), Firebase connection card with **Test Firebase connection** button (shows exact result), biometric/reminder switches, Cloud AI off + disabled, Privacy & Security card, Delete account (really deletes in live mode), Sign out.

### S8 — Document Detail / Playbook / Warranty / Share
Glass cards, gradient buttons, Details/Playbook/Share tabs, renewal checklist, WhatsApp claim draft, share landing with logo mark.
