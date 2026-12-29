# AUDIT — World Tennis Career V10.5.4

**Date:** 2026-12-29 (Europe/Paris)  
**Scope:** Import staging protection (never overwrite valid `:preimport` with partial data), new-career full key wipe with honest delete failure, git-free engine fixture, long-run seasons stability.  
**Intact V10.5.3:** tag `v10.5.3` + branch `backup/v10.5.3` @ `8d6ea23`  
**Fix branch:** `cursor/fix-v1054-1b8e`  
**Publish branch:** `cursor/ui-nextgen-1b8e` remains at `98f19ab` (V10.5.1) — **not merged, not published**

---

## Bugs fixed

1. **Valid `:preimport` overwritten by partial/truncated write on import failure** — staging write on `:preimport-staging` is verified first; previous `:preimport` is parked on `:preimport-legacy`; promote to `:preimport` only after verification. Truncating `setItem` on `:preimport` can no longer destroy the prior restore (legacy remains readable via `readPreImportRaw`).
2. **Import / pre-copy write or verify failures** — cancel immediately; current career unchanged; clear cancel message; never apply imported data.
3. **Nouvelle carrière incomplete wipe** — confirmed wipe deletes store + `:backup` + `:previous` + `:preimport` + staging + legacy. Cancel deletes nothing. Delete failure reports honestly (`reason:'delete-failed'`) and never claims success.
4. **Engine non-regression test depended on git** — replaced `git show` with committed fixtures under `tests/fixtures/engine-logic-v1053.*` so a clean zip (no `.git`) still runs the full suite.

## Global stability audit (confirmed findings)

| Area | Finding | Fixed? |
|------|---------|--------|
| Import protect (truncation / staging) | Confirmed: prior valid `:preimport` lost when broken `setItem` truncated rollback | **Yes** — staging → legacy park → promote |
| New career leftovers | Confirmed risk of restore UI / keys after wipe | **Yes** — full key list + failure honesty |
| Engine zip test | Confirmed: `git show` fails without `.git` → 308/309 | **Yes** — fixture |
| Career create/load/season rollover / calendar | Long-run 3-season week loop with mid-run save/reload: no crash, data consistent | Covered by `tests/v1054-corrective.test.mjs` long-run |
| Matches win/loss / formats / stats | Existing e2e + match suites green; no new blocking bug found | No extra code change |
| Saves / export-import / quota | Corrective + v1052/v1053 suites green with staging alignment | Staging path only |
| PWA SW | `waitUntil`, `ignoreVary`, navigate-only fallback; activate does not touch career keys | Asserted; no SW logic change beyond cache name |
| Mobile UI 390/375 + 44px | CSS presence asserted; style unchanged | No style redesign |
| Sport engine / rankings / WTT / progression | Fixture + seed-15 snapshot match V10.5.3/2 | **No sport change** |

No additional blocking career-loss bugs beyond (a)/(b) and new-career cleanup were confirmed in this pass.

## Non-regression

- `src/engine.js` matches V10.5.3 fixture except `migrated.version='10.5.4'`.
- Fixed-seed (15) Futures climb snapshot identical (`tests/helpers/progression-snapshot.mjs`).

## Remaining risks

- Physical devices (iPhone Safari, iOS home-screen PWA, Android Chrome, desktop): **non realises** — see `TEST-CHECKLIST-V10.5.4.md`
- Single primary `:preimport` slot (last protected career); legacy is a parking key for safe promote

## Exact modified files (reason)

| File | Reason |
|------|--------|
| `src/app.js` | Staging/legacy preimport, verified promote, honest wipe, `SAVE_VERSION` 10.5.4, test API |
| `src/engine.js` | Version stamp `10.5.4` only |
| `sw.js` | Cache rename `wtc-v1054-career-cache` |
| `index.html` / `manifest.webmanifest` | Version display / manifest 10.5.4 |
| `package.json` / `package-lock.json` / `.gitignore` | `test:v1054` + track lockfile for `npm ci` |
| `README.md` | Install/test commands for V10.5.4 |
| `CHANGELOG-V10.5.4.md` | Release notes |
| `AUDIT-V10.5.4.md` | This audit |
| `TEST-CHECKLIST-V10.5.4.md` | Manual device checklist |
| `tests/v1054-corrective.test.mjs` | Truncation, staging, wipe, long-run, SW/mobile |
| `tests/fixtures/engine-logic-v1053.stripped.js` + `.sha256` | Git-free engine compare |
| `tests/v1053-corrective.test.mjs` | Aligned to staging / fixture |
| `tests/team-contracts.test.mjs` | Loop cleanup asserts |
| `tests/*` (version markers) | Expect 10.5.4 / wtc-v1054 |

## Install and test commands

```bash
npm ci          # or: npm install
npm run test:v1054
npm test        # node --test tests/*.mjs
```

## Detailed results — 3 full runs from CLEAN zip (no `.git`)

Extraction method: tar of working tree excluding `.git` and `node_modules`, unzip to `/tmp/wtc-v1054-extract`, prove `test ! -d .git`, then `npm ci` once, then `npm test` ×3.

| Run | tests | pass | fail | skipped | not-run | duration_ms |
|-----|-------|------|------|---------|---------|-------------|
| A | 322 | 322 | 0 | 0 | 0 | 108520.308835 |
| B | 322 | 322 | 0 | 0 | 0 | 97774.313803 |
| C | 322 | 322 | 0 | 0 | 0 | 104928.587745 |

Corrective subset from the same clean extract:

```text
node --test tests/v1054-corrective.test.mjs
# tests 13 / # pass 13 / # fail 0 / # skipped 0
```

**Tests not run:** none in the Node suite above. Physical-device scenarios in `TEST-CHECKLIST-V10.5.4.md`: **non realises** (no hardware).

## Physical devices

**non realises**

## Publish / merge confirmation

- Nothing pushed to `cursor/ui-nextgen-1b8e` (still `98f19ab` / V10.5.1).
- No `publish-app` for V10.5.4.
- Live stays on V10.5.1 until owner approval.
- V10.5.3 preserved intact at tag/branch `v10.5.3` / `backup/v10.5.3` @ `8d6ea23`.
