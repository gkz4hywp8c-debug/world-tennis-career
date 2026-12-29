# V10.5.5 — test results

## Method

1. Build clean zip (no `.git`, no `node_modules`, no `preview-v1054/`)
2. Extract to `/tmp/wtc-v1055-extract/world-tennis-career-v10.5.5`
3. Prove `test ! -d .git`
4. `npm ci` once
5. `node --test tests/*.mjs` ×3

## Counts (exact)

| Run | tests | pass | fail | skipped | cancelled | not-run | duration_ms | exit |
|-----|-------|------|------|---------|-----------|---------|-------------|------|
| A | 330 | 330 | 0 | 0 | 0 | 0 | 97147.021221 | 0 |
| B | 330 | 330 | 0 | 0 | 0 | 0 | 114385.499508 | 0 |
| C | 330 | 330 | 0 | 0 | 0 | 0 | 110040.998383 | 0 |

## Focused corrective suites (repo working tree)

- `tests/v1055-corrective.test.mjs` — 8/8 pass
- `tests/v1053-corrective.test.mjs` + `tests/v1054-corrective.test.mjs` + `tests/v1055-corrective.test.mjs` — 29/29 pass

## Screenshots (390×664)

Owner before (Capture 1–6) under `deliverables-v1055/screenshots/before/`.  
Local AFTER under `deliverables-v1055/screenshots/after/` (`after-01` … `after-06`, plus `after-02b` / `after-03b`).
