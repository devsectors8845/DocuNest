# Reminders, Profiles and AI

| ID | Scenario | Expected result | Priority |
|---|---|---|---|
| PROF-01 | Create and switch local profiles | Active profile is visible and records stay scoped | P0 |
| PROF-02 | Search/ask AI under selected profile | Results do not leak another profile's records | P0 |
| REM-01 | Create supported preset and custom reminder | Date, offset, status and linked document persist | P0 |
| REM-02 | Edit reminder or expiry date | Future schedules update as documented | P1 |
| REM-03 | Delete linked document | Linked reminders are cancelled without orphan notification | P1 |
| REM-04 | Deny/revoke permission or change timezone | Document use continues; schedule limitation is explained | P1 |
| REM-05 | Receive reminder on lock screen | Sensitive document contents are hidden by default | P0 |
| AI-01 | AI disabled/unavailable or consent declined | No processing occurs and no fabricated answer appears | P0 |
| AI-02 | Ask supported question with source | Answer cites correct file/page/snippet and opens source | P0 |
| AI-03 | Missing, unreadable or conflicting evidence | Assistant explains uncertainty; does not invent facts/dates | P0 |
| AI-04 | AI suggests reminder/export/share/delete | Action requires clear user confirmation | P0 |
| AI-05 | Revoke AI consent and clear history/index | Optional processing stops and documented derived data is removed | P1 |
| PACK-01 | Open Life Pack when in scope | Template shows region/source/review date and verification disclaimer | P2 |
