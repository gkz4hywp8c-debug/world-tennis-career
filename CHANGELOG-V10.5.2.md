# CHANGELOG — World Tennis Career V10.5.2

**Type:** corrective release (no new features, no balance changes)  
**Base:** V10.5.1 (`98f19ab`, tag `v10.5.1`, branch `backup/v10.5.1`)  
**Working branch:** `cursor/fix-v1052-1b8e`  
**Publish:** **not approved** — do not merge into `cursor/ui-nextgen-1b8e`

## Fixes

### 1. Stats migration (`player.stats = {}` crash)

`migrateSaveData` only filled a subset of stats fields. Finishing a match then threw in `applyMatchResult` on `stats.bySurface`.

- Added `ensurePlayerStats()` / `DEFAULT_PLAYER_STATS` recreating every field the game reads: `played`, `wins`, `losses`, `titles`, `finals`, `prizeMoney`, `streak`, `bestStreak`, and `bySurface.{hard,clay,grass,indoor}.{w,l}`.
- Called from `migrateSaveData` and at the start of `applyMatchResult`.
- `makePlayer()` defaults now include `indoor` surface row for consistency.

### 2. Pre-import restore slot

After a valid import, `persist()` overwrote `:backup` with the imported career, losing a reliable undo.

- New key `wtc-v60-career:preimport` written **before** switching careers.
- `persist()` never writes this key.
- UI button « Restaurer avant-import » + `restorePreImportCareer()`.
- Quota / invalid import still roll back the in-memory career.

### 3. Save validation / `dayIndex = -1`

- **Documented:** calendar `dayIndex` starts at `0`. Value `-1` is a **legacy sentinel** (not a real day; easily confused with `lastPlayerMatchDay = -1`) and is **migrated to `0`**.
- Missing / `null` `season` or `dayIndex` accepted then initialised (`season → 1`, `dayIndex → 0`).
- Missing / `null` / `{}` stats accepted then fully filled; array/primitive stats rejected.
- Still reject out-of-range / wrong-type season, dayIndex (`< -1` or `> 200000`), week.

### 4. Version / cache (branch only)

- App / HTML / manifest → `10.5.2`
- Service worker cache → `wtc-v1052-career-cache`

## Modified files

| File | Change |
|------|--------|
| `src/engine.js` | `ensurePlayerStats`, fuller migrate, validate missing season/day/stats, dayIndex −1 → 0, version 10.5.2, defensive ensure in `applyMatchResult`, indoor in default stats |
| `src/app.js` | `preImportKey`, `savePreImportSnapshot`, `applyImportedCareer`, `restorePreImportCareer`, version 10.5.2, restore UI wiring, `__testApi` exports |
| `sw.js` | Cache `wtc-v1052-career-cache` |
| `index.html` | Version 10.5.2 + restore button |
| `manifest.webmanifest` | Version 10.5.2 |
| `README.md` | Document V10.5.2 |
| `CHANGELOG-V10.5.2.md` | This file |
| `AUDIT-V10.5.2.md` | Audit report |
| `tests/v1052-corrective.test.mjs` | Functional migrate / match / import / quota / restore / progression snapshot |
| `tests/*` | Version asserts bumped to 10.5.2; stability tests aligned with new validate rules |

## Explicitly unchanged

- Simulation probabilities, race-point tables, ranking formulas, progression bands (V10.5.1 frozen).
- No features added or removed.
