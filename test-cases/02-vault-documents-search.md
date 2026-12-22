# Vault, Documents and Search

| ID | Scenario | Expected result | Priority |
|---|---|---|---|
| VAULT-01 | First local use with no documents | Honest empty state and add action; no fabricated count | P0 |
| DOC-01 | Import supported synthetic PDF/image | Intake completes and metadata can be reviewed before save | P0 |
| DOC-02 | Cancel picker or choose unsupported/corrupt/zero-byte file | No crash or phantom record; clear feedback | P1 |
| DOC-03 | Interrupt large import | Clear progress/error; retry does not create duplicate records | P1 |
| DOC-04 | Edit title/category/profile/tags/dates | Changes persist and appear consistently in list/detail | P0 |
| DOC-05 | Favorite, sort, filter, move and rename | Results and visible state match the action | P1 |
| DOC-06 | Cancel then confirm delete | Cancel preserves item; confirmation follows documented trash behavior | P1 |
| DOC-07 | Preview/export supported document | Correct source opens/exports; unavailable handler is handled | P1 |
| SEARCH-01 | Search metadata and OCR text when implemented | Relevant items appear; available source/page mapping is accurate | P0 |
| SEARCH-02 | Search no-match and clear query | Explicit no-results; query is not logged or sent to analytics | P1 |
| SEARCH-03 | OCR suggests uncertain metadata | Suggestion is marked and requires user confirmation | P0 |
| DATA-01 | Restart after saving metadata | Records persist according to chosen local/Firestore design | P0 |
| DATA-02 | Offline access then reconnect | Local-first behavior holds; conflicts/errors do not silently lose data | P1 |
