# AUDIT — World Tennis Career V10.5.2

**Date:** 2026-12-29 (Europe/Paris)  
**Scope:** Corrective only — stats migrate, pre-import restore, dayIndex/season validation.  
**Intact V10.5.1:** tag `v10.5.1` + branch `backup/v10.5.1` @ `98f19ab`  
**Fix branch:** `cursor/fix-v1052-1b8e`  
**Publish branch:** `cursor/ui-nextgen-1b8e` left at `98f19ab` (V10.5.1) — **not merged, not published**

---

## Bugs fixed

1. **Empty/partial `player.stats` crash** — `{}` / missing fields → `TypeError` on `stats.bySurface` in `applyMatchResult`. Fixed via `ensurePlayerStats()` in migrate + apply.
2. **Import overwrote restore path** — `:backup` became the imported career after `persist()`. Fixed with dedicated `:preimport` never written by `persist()`.
3. **`dayIndex = -1` ambiguity** — allowed without clear meaning. Documented as legacy sentinel; migrated to `0`. Missing season/dayIndex now migrate instead of hard-fail.

## Remaining risks

- Physical iPhone Safari / PWA update paths: **non realises**.
- `:preimport` is a single slot (last import only); intentional.
- If writing `:preimport` fails for quota before import, import may still proceed with a console warning and limited restore — documented in code.

## Tests run (exact commands + results)

### Corrective suite

```bash
node --test tests/v1052-corrective.test.mjs
```

→ `# tests 12` / `# pass 12` / `# fail 0` (functional migrate, match win/loss, double-finish, import/restore/quota, progression snapshot).

### Full suite ×3 (after code freeze)

```bash
node --test tests/*.mjs
```

| Run | tests | pass | fail | skipped | duration_ms |
|-----|-------|------|------|---------|-------------|
| A | 301 | 301 | 0 | 0 | 81523.128236 |
| B | 301 | 301 | 0 | 0 | 58658.362519 |
| C | 301 | 301 | 0 | 0 | 73547.12246 |

Representative:

```
# tests 301
# pass 301
# fail 0
# cancelled 0
# skipped 0
# todo 0
```

## Physical iPhone

**non realises**

## Publish / merge confirmation

- `cursor/ui-nextgen-1b8e` remains at `98f19ab` (V10.5.1).
- No `publish-app` call for V10.5.2.
- Live site stays on V10.5.1 until owner approval.
