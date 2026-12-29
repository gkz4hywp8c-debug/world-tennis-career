# CHANGELOG — World Tennis Career V10.5.1

**Type:** stability release (no new features)  
**Base:** V10.5.0 (`cc7b632`, tag `v10.5.0`, branch `backup/v10.5.0`)  
**Working branch:** `cursor/fix-v1051-1b8e`  
**Publish branch (after validation):** `cursor/ui-nextgen-1b8e`

## Summary

Fixes the critical match-end crash that left careers stuck on an unfinished match after “Finir”, hardens save import/persist validation, awaits service-worker cache writes, and ships targeted regression tests (including a real `app.js` e2e Finir path via linkedom).

Progression / ranking / points rebalancing requested in an earlier draft for V10.5.1 was **explicitly dropped** for this release. Engine probabilities and climb bands remain those of V10.5.0.

## Critical fix — match completion

**Bug (V10.5.0):** `completeMatch()` computed `playedRound` but passed undeclared `activeRound` into `recordCompletedMatch()` (`src/app.js`, record call). That threw `ReferenceError: activeRound is not defined` after Finir, so settlement could fail mid-way and leave `liveMatch.finished === true` with `resultSettled === false`. Reload then showed an unfinished match that could not settle cleanly.

**Fix:**
- Pass `round: isQualMatch ? 0 : playedRound` (never `activeRound`).
- Set `resultSettled = true` at the start of settlement to block double Finir / re-entry.
- Persist finished-but-unsettled state before `completeMatch()` so a crash/reload can still settle.
- Normalize `rivalries` / `financeLedger` before writes.
- `settleFinishedMatchIfNeeded()` on load / navigate / match view restores stuck V10.5.0 careers.

## Saves and import

- `validateSaveData()` rejects array `stats`/`attrs`, non-finite / out-of-range `season` / `dayIndex` / `week`.
- Empty `player.stats = {}` remains valid; `migrateSaveData()` fills defaults and sets `version` to `10.5.1`.
- `importSave()`: size cap 8 Mo, validate → migrate → re-validate, backup current career, rollback memory state if `persist()` fails (quota).
- `persist()` still writes `wtc-v60-career`, `:backup`, `:previous`; returns boolean success.

## Service worker

- Cache name `wtc-v1051-career-cache` (old caches deleted on activate — static assets only; localStorage career keys untouched).
- Fetch handlers use `e.waitUntil(putCache(...))` (no fire-and-forget cache writes).
- Kept `ignoreVary` URL-key matching and navigate-only `index.html` offline fallback.

## Visual (regression-free polish)

- Prep Repos / Entraînement cards: cyan / royal 3D gradients (no longer flat dark navy).
- Training meta: `.train-sep` ensures a visible space (`+28% énergie · sans fatigue · 250 €`).

## Tests added / updated

- `tests/complete-match-e2e.test.mjs` — linkedom DOM shim, real `completeMatch` / Finir settlement, qual loss, stuck-save settle, double finish.
- `tests/v1051-stability.test.mjs` — validate/migrate/import/persist/SW/visual/mobile interrupt markers.
- `tests/match-v1002.test.mjs` — seeded RNG for the previously flaky grass delta assertion.
- Version asserts bumped to `10.5.1` across the suite.

## Compatibility

- Old saves (including V10.5.0 unfinished matches) migrate to `10.5.1`.
- No intentional change to simulation engine outcomes, race points tables, or ranking formulas.

## Not in this release

- Ranking / points / progression retunes.
- New gameplay features.
