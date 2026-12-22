# Accessibility, Platform and Quality

| ID | Scenario | Expected result | Priority |
|---|---|---|---|
| A11Y-01 | Screen reader traverses primary flows | Controls have meaningful labels/state and logical focus order | P1 |
| A11Y-02 | Check contrast and status cues | Text/actions are readable; status uses text/icon as well as color | P1 |
| A11Y-03 | Use large text and reduced motion | Layout remains usable and motion respects preference where supported | P1 |
| PLATFORM-01 | Test Android/iOS sizes and safe areas | Navigation, keyboard and system bars do not obscure core controls | P0 |
| PLATFORM-02 | Deny/revoke camera, photo and notification permissions | Explanation/fallback available; unrelated features remain usable | P1 |
| NAV-01 | Back, deep link and auth-gated transitions | No blank screen or protected content flash | P0 |
| PRIV-01 | Inspect logs/analytics during document and AI flows | No contents, filenames, identifiers, prompts, tokens or signed URLs leak | P0 |
| BUILD-01 | Run repository lint command | Lint passes or failures are recorded and triaged | P0 |
| BUILD-02 | Run TypeScript check | Typecheck passes or failures are recorded and triaged | P0 |
