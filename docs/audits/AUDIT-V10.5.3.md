# AUDIT — World Tennis Career V10.5.3

**Date:** 2026-12-29 (Europe/Paris)  
**Scope:** Import restore-copy hard gate + Nouvelle carrière clears `:preimport`.  
**Intact V10.5.2:** tag `v10.5.2` + branch `backup/v10.5.2` @ `87beada`  
**Fix branch:** `cursor/fix-v1053-1b8e`  
**Publish branch:** `cursor/ui-nextgen-1b8e` remains at `98f19ab` (V10.5.1) — **not merged, not published**

---

## Bugs fixed

1. **Import continued when `:preimport` write failed** — now write+read-back+validate+identity check must succeed or import is cancelled with a clear message; prior valid `:preimport` restored on failure.
2. **Nouvelle carrière left `:preimport`** — confirmed new career now deletes all four keys via `clearAllCareerKeys()`.

## Non-regression

- `src/engine.js` matches `v10.5.2` except `migrated.version='10.5.3'`.
- Fixed-seed (15) Futures climb snapshot identical to V10.5.2 frozen ranks (`tests/helpers/progression-snapshot.mjs`).

## Remaining risks

- Physical iPhone: **non realises**
- Single `:preimport` slot (last protected career only)

## Exact test commands and results

### Install (linkedom)

```bash
npm install
```

### Corrective suite

```bash
node --test tests/v1053-corrective.test.mjs
# or: npm run test:v1053
```

→ `# tests 8` / `# pass 8` / `# fail 0` / `# skipped 0`

### Full suite ×3

```bash
node --test tests/*.mjs
# or: npm test
```

| Run | tests | pass | fail | skipped | duration_ms |
|-----|-------|------|------|---------|-------------|
| A | 309 | 309 | 0 | 0 | 85192.622001 |
| B | 309 | 309 | 0 | 0 | 92289.461422 |
| C | 309 | 309 | 0 | 0 | 103317.870935 |

No tests skipped. All suites executed.

## Physical iPhone

**non realises**

## Publish / merge confirmation

- Nothing pushed to `cursor/ui-nextgen-1b8e` (still `98f19ab` / V10.5.1).
- No `publish-app` for V10.5.3.
- Live stays on V10.5.1 until owner approval.
- V10.5.2 preserved intact at tag/branch `v10.5.2` / `backup/v10.5.2` @ `87beada`.
