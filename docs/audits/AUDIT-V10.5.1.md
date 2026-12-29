# AUDIT — World Tennis Career V10.5.1 (stability)

**Date:** 2026-12-29 (Europe/Paris)  
**Scope:** Stability only — no progression / ranking / points rebalancing.  
**Intact V10.5.0:** tag `v10.5.0` + branch `backup/v10.5.0` @ `cc7b632`  
**Fix branch:** `cursor/fix-v1051-1b8e`  
**Publish branch:** `cursor/ui-nextgen-1b8e` (updated only after this report)

---

## 1. Before / after

### 1.1 Match completion (`completeMatch` → `recordCompletedMatch`)

| Item | Before (V10.5.0) | After (V10.5.1) |
|------|------------------|-----------------|
| Crash | `ReferenceError: activeRound is not defined` in `recordCompletedMatch` args | Uses `playedRound` / `isQualMatch ? 0 : playedRound` |
| Double finish | Could re-enter settlement | `resultSettled` set true immediately; second call resumes modal only |
| Stuck save | Finished match with `resultSettled=false` after crash | `settleFinishedMatchIfNeeded()` on load/navigate; pre-persist unfinished checkpoint before settle |
| Stats / rank / points / tournament | Interrupted mid-settle | Full chain runs once: `applyMatchResult` → bracket/qual → `finishTournamentRun` / race points → `rankPlayers` → `recordCompletedMatch` → objectives → persist → result modal |

**Root cause (exact):** In V10.5.0 `completeMatch`, local `playedRound` was introduced but the call to `recordCompletedMatch(..., { round: activeRound, ... })` still referenced undeclared `activeRound` (near former `src/app.js:578`).

### 1.2 Saves / import / restore

| Case | Behavior V10.5.1 |
|------|------------------|
| Empty `player.stats` `{}` | Accepted; migrate fills numeric defaults |
| Array / missing stats | Rejected by `validateSaveData` |
| Negative / huge season or day | Rejected (`season` 1–200, `dayIndex` −1…200000, `week` 1–60) |
| Corrupt JSON / invalid structure | Import throws; current career unchanged |
| Oversized file (>8 Mo) | Rejected before parse |
| `localStorage` quota failure | `persist()` returns false; import rolls back in-memory state |
| Overwrite valid career | Current state copied to `:backup` before switch; rollback if persist fails |
| Old versions | `migrateSaveData` → `10.5.1` |

Keys unchanged: `wtc-v60-career`, `wtc-v60-career:backup`, `wtc-v60-career:previous`.

### 1.3 Service worker

| Item | After |
|------|--------|
| Cache | `wtc-v1051-career-cache`; old static caches deleted on activate |
| Career data | localStorage only — never cleared by SW update |
| Async | `install` / `activate` / fetch cache puts use `event.waitUntil` |
| Offline | `ignoreVary` + URL keys; HTML fallback **navigate-only** (kept) |

### 1.4 Visual (justified, regression-free)

- Prep Repos / Entraînement: cyan / royal 3D (no longer dark navy).
- `.train-sep` space between gain and cost text.

### 1.5 Explicitly not changed

- Simulation engine probabilities, race-point tables, ranking formulas, progression climb bands (remain V10.5.0).

---

## 2. Modified files

- `src/app.js` — crash fix, settle guards, import/persist hardening, background persist, `__testApi`, version `10.5.1`
- `src/engine.js` — stricter `validateSaveData`, stats/history migrate fill, version `10.5.1`
- `sw.js` — cache name, `waitUntil` on puts, keep ignoreVary/navigate-only
- `styles.css` — prep cyan 3D, `.train-sep`
- `index.html`, `manifest.webmanifest` — version bump
- `tests/*` — version bumps; `match-v1002` seeded; new `complete-match-e2e`, `v1051-stability`
- `package.json` — `linkedom` for e2e (dev)
- `.gitignore` — `node_modules/`, `package-lock.json`
- `CHANGELOG-V10.5.1.md`, `AUDIT-V10.5.1.md`

---

## 3. Bugs reproduced / fixed / unresolved

| Bug | Reproduced | Fixed | Notes |
|-----|------------|-------|-------|
| `activeRound` crash on Finir | Yes (code path + e2e) | Yes | Critical |
| Stuck unfinished V10.5.0 match | Yes (e2e settle) | Yes | |
| Double finish duplicate history | Yes (e2e) | Yes | |
| Flaky grass Δ 0.148 > 0.14 | Yes historically | Yes | Fixed seed mulberry32 |
| Missing space `énergiesans` | Yes (markup) | Yes | `.train-sep` |
| Prep cards dark navy | Yes (CSS) | Yes | Cyan/royal 3D |
| SW fire-and-forget cache put | Yes (code audit) | Yes | `waitUntil` |
| Physical iPhone Safari quirks | No | — | **non testés sur appareil physique** |

**Unresolved / residual risk:** Emulated viewport + source-level interrupt handlers are covered; real iOS Safari PWA update / lock-screen timing is not hardware-verified. Quota exhaustion is tested via code contract + rollback path, not a filled real device store.

---

## 4. Exact test commands and real output

### Flaky (×5)

```bash
node --test tests/match-v1002.test.mjs
```

All five runs: `# tests 3` / `# pass 3` / `# fail 0`.

### Full suite (3 freeze runs after final code)

```bash
node --test tests/*.mjs
```

| Run | tests | pass | fail | skipped | duration_ms |
|-----|-------|------|------|---------|-------------|
| A | 289 | 289 | 0 | 0 | 76363.451251 |
| B | 289 | 289 | 0 | 0 | 73800.083894 |
| C | 289 | 289 | 0 | 0 | 80881.876946 |

Representative tail (run C):

```
# tests 289
# pass 289
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 80881.876946
```

### E2E / stability smoke (also included in full suite)

```bash
node --test tests/complete-match-e2e.test.mjs tests/v1051-stability.test.mjs
```

→ 14+ tests pass (e2e Finir, qual, stuck settle, double finish, save/SW/visual/mobile markers).

---

## 5. Manual tests still to do

- Play a full Futures / Contender / Major run on a real phone through Finir and season wrap.
- Force PWA update on installed home-screen app and confirm career still present.
- Fill device storage and confirm import rollback UX.
- Visual check of victory/defeat modals on physical 390×844 and 390×664.

**iPhone compatibility status: non testés sur appareil physique.**

---

## 6. Final report

| Metric | Value |
|--------|-------|
| Technical score | **8.5 / 10** |
| Why | Critical Finir crash fixed and covered by real `app.js` e2e; saves/SW hardened; 3×289 green; flaky seeded ×5; engine untouched. Deduction for no physical iPhone verification and synthetic (not device) quota stress. |
| Bugs found | 6 material (crash, stuck settle, double finish risk, flaky, train space, SW await) + visual navy |
| Bugs fixed | All of the above in scope |
| Remaining | Physical-device confirmation only |
| Test results | 289/289 ×3; flaky 3/3 ×5 |
| iPhone | **non testés sur appareil physique** |
| Commercial stability opinion | **Yes for a stability hotfix publish**: match end no longer crashes, results record once, old careers migrate/settle, PWA cache update is safer. Recommend a short physical smoke on iPhone before marketing as “fully mobile-certified.” |

### Validation criteria checklist

- [x] No crash at match end  
- [x] Results recorded exactly once  
- [x] Stats and progression updated (existing V10.5.0 mechanics)  
- [x] Saves valid and restorable  
- [x] Old careers compatible  
- [x] Cache and PWA update reliable (code + automated; not physical)  
- [x] No critical regression (suite green ×3)  
- [x] Reproducible tests pass  

**Verdict: STABLE for publish** (with physical-device caveat above).
