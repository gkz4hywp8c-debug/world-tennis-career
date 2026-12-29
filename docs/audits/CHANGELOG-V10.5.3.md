# CHANGELOG — World Tennis Career V10.5.3

**Type:** final corrective (no new features, no balance changes)  
**Base:** V10.5.2 (`87beada`, tag `v10.5.2`, branch `backup/v10.5.2`)  
**Working branch:** `cursor/fix-v1053-1b8e`  
**Publish:** **not approved** — do not merge into `cursor/ui-nextgen-1b8e`

## Fixes

### 1. Import blocked unless restore copy is verified

Before replacing the current career, the app now:

1. Serialises the current career  
2. Writes `wtc-v60-career:preimport`  
3. Reads it back, parses, validates, and checks identity  

If write or verification fails (quota, corruption, mismatch, invalid JSON), the import is **cancelled**, a clear message is shown, and any previous valid `:preimport` is restored. The current career is never replaced without a guaranteed restore copy.

### 2. Nouvelle carrière clears `:preimport`

After confirmation, `requestNewCareer` deletes all four keys: store, `:backup`, `:previous`, and `:preimport`. Cancel leaves every key untouched. After a confirmed wipe, « Restaurer avant-import » cannot resurrect the old career.

## Modified files

| File | Change |
|------|--------|
| `src/app.js` | `saveAndVerifyPreImportSnapshot`, strict `applyImportedCareer`, `requestNewCareer` / `clearAllCareerKeys` / `snapshotCareerKeys`, version `10.5.3` |
| `src/engine.js` | Version stamp only (`migrated.version='10.5.3'`) — no game logic change |
| `sw.js` | Cache `wtc-v1053-career-cache` |
| `index.html` / `manifest.webmanifest` | Version `10.5.3` |
| `README.md` | V10.5.3 + Tests install/run section |
| `CHANGELOG-V10.5.3.md` / `AUDIT-V10.5.3.md` | Docs |
| `tests/v1053-corrective.test.mjs` | Functional import/new-career/non-regression tests |
| `tests/helpers/progression-snapshot.mjs` | Shared fixed-seed sim for non-regression |
| `tests/*` | Version asserts bumped to `10.5.3` |

## Explicitly unchanged

- Tennis engine probabilities, rankings, WTT points, progression rules, sport rules (verified by engine diff vs `v10.5.2` excluding version stamp + frozen seed-15 career snapshot).
