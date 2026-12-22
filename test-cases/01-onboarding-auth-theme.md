# Onboarding, Authentication and Theme

| ID | Scenario | Expected result | Priority |
|---|---|---|---|
| ONB-01 | Fresh install completes onboarding | Cards progress and finish at correct local/account entry; no dead end | P0 |
| ONB-02 | Skip or relaunch onboarding | Skip reaches entry; completion preference behaves consistently after relaunch | P1 |
| ENTRY-01 | Choose accountless/local entry while offline | Local route remains usable without Firebase sign-in | P0 |
| AUTH-01 | Sign up with valid email/password | Account is created in supervisor's existing Firebase project and verification is sent | P0 |
| AUTH-02 | Sign up with malformed email/weak password | Inline validation explains correction; no false account success | P1 |
| AUTH-03 | Sign in with valid credentials | Auth state updates and intended protected route opens | P0 |
| AUTH-04 | Wrong password, disabled account or network failure | Clear recoverable error; no crash or sensitive provider detail | P0 |
| AUTH-05 | Reset password | Valid email triggers reset flow and safe confirmation | P1 |
| AUTH-06 | Sign out | Account state clears and user reaches appropriate entry route | P0 |
| AUTH-07 | Unverified account | Documented policy is followed with a resend/continue path | P1 |
| AUTH-08 | Firebase config missing/malformed | Safe failure with actionable developer diagnosis; no false success | P0 |
| AUTH-09 | Relaunch signed-in app on supported platforms | Persistence matches documented decision; no protected-content flash | P0 |
| THEME-01 | Switch Light, Dark and System | Semantic colors update without losing route or entered data | P0 |
| THEME-02 | Increase system font size/use small screen | Critical labels/actions stay visible and usable | P1 |
