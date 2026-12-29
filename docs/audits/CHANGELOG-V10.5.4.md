# CHANGELOG — World Tennis Career V10.5.4

**Type:** stability / long-term playability corrective (no new features, no balance changes)  
**Base:** V10.5.3 (`8d6ea23`, tag `v10.5.3`, branch `backup/v10.5.3`)  
**Working branch:** `cursor/fix-v1054-1b8e`  
**Publish:** **not approved** — do not merge into `cursor/ui-nextgen-1b8e`

## Fixes

### 1. Import restore copy uses staging → promote (never overwrite a valid `:preimport` with partial data)

Before replacing the current career, the app now:

1. Serialises the current career  
2. Writes a full copy to `wtc-v60-career:preimport-staging` and verifies write + read-back + parse + integrity + identity  
3. Parks any previous valid `:preimport` on `:preimport-legacy`  
4. Promotes the staging copy to `:preimport` only after verification  
5. Cleans staging (and legacy when safe)

If staging write/verify, promotion, or any step fails (quota, exception, unavailable storage, partial/truncated write, corrupt content), the import is **cancelled**, a clear message is shown, the current career is untouched, and a previous valid `:preimport` survives (via leave-in-place or best-effort restore from legacy). Rollback never rewrites `:preimport` through a broken `setItem`.

### 2. Nouvelle carrière clears all career keys (including staging/legacy)

After confirmation, `requestNewCareer` deletes store, `:backup`, `:previous`, `:preimport`, `:preimport-staging`, and `:preimport-legacy`. Cancel leaves every key untouched. If a deletion fails (throws or no-ops), the UI reports failure and **does not claim** old data was wiped. After a successful wipe, no old career can be restored after reload.

### 3. Git-free engine non-regression fixture

The engine logic comparison no longer runs `git show` (which fails from a delivered zip without `.git`). It compares against committed fixtures `tests/fixtures/engine-logic-v1053.*`.

## Modified files

| File | Change |
|------|--------|
| `src/app.js` | Staging/legacy preimport protection, verified promote, honest delete failure, version `10.5.4` |
| `src/engine.js` | Version stamp only (`migrated.version='10.5.4'`) — no game logic change |
| `sw.js` | Cache `wtc-v1054-career-cache` |
| `index.html` / `manifest.webmanifest` | Version `10.5.4` |
| `README.md` | V10.5.4 + install/test commands |
| `CHANGELOG-V10.5.4.md` / `AUDIT-V10.5.4.md` / `TEST-CHECKLIST-V10.5.4.md` | Docs |
| `tests/v1054-corrective.test.mjs` | Truncation, staging, new-career, long-run seasons, SW/mobile |
| `tests/fixtures/engine-logic-v1053.*` | Git-free engine snapshot |
| `tests/v1053-corrective.test.mjs` | Aligned with staging API / fixture |
| `tests/team-contracts.test.mjs` | Asserts looped `CAREER_STORAGE_KEYS` cleanup |
| `tests/*` | Version asserts bumped to `10.5.4` where needed |
| `package.json` | `test:v1054` script + lockfile install path |

## Explicitly unchanged

- Tennis engine probabilities, rankings, WTT points, progression rules, sport rules (verified by fixture vs V10.5.3 excluding version stamp + frozen seed-15 career snapshot).
