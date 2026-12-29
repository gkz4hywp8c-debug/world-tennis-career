# CHANGELOG — World Tennis Career V10.5.5

**Type:** stability / long-term playability corrective (no new features, no balance changes)  
**Base:** V10.5.4 (`b61cfb2`, tag `v10.5.4`, branch `backup/v10.5.4`)  
**Working branch:** `cursor/fix-v1055-1b8e`  
**Publish:** **not approved** — do not merge into `cursor/ui-nextgen-1b8e`; do not republish live or preview

## Fixes

### 1. Continuer after win/loss no longer auto-starts the next match

`resumePendingMatchContinue` clears the finished match and returns to home/tournaments. The next draw match starts only when the player taps **Match suivant** (`startNextTournamentMatch`). Result is recorded once; a second `completeMatch` on an already-settled match does not double-record.

### 2. Status trio spacing under Récupération (Training)

`.travel-compact + .status-trio` now has a regular `margin-top: 28px` so Énergie / Fatigue / XP no longer sit flush under the blue Récupération block (`+36% énergie · −39 fatigue`).

### 3. Empty dark band above the tab bar

Root cause: `#app main` tab clearance **and** `.content { padding-bottom }` stacked. Clearance is now on `#app main` only (`~92px`, match `~96px`); `.content` keeps a small `8px` bottom pad. No second spacer.

### 4. Match disc vs « Match » label

The raised 3D disc size/effect/centering are unchanged. `.mobile-nav .tab-match small` gets `margin-top: 16px` so the label sits clear of the disc’s 8px hard bottom rim. Five tabs stay aligned.

### 5. Match tools vs SETS / JEUX / POINTS

`.sb-tools-row` gains extra bottom padding/margin so the 2D / Son / Pause round buttons no longer hang on the score column labels.

### 6. Import cancel on fresh preview (Safari ~5 MiB) — real cause + fix

**Cause (not “disk full”):** V10.5.4 kept `:preimport-staging` on disk while promoting to `:preimport`. A normal career (~1.46 MiB UTF-16) needed four simultaneous copies (store + backup + staging + preimport ≈ 5.9 MiB) above Safari’s ~5 MiB quota — even on a nearly empty origin. The generic “libérez de l’espace” message was misleading.

**Fix (safety intact):**
- Compact restore snapshot (`buildPreImportRaw`) that still validates
- Verify via staging, then **free staging** before promote (peak fix)
- Hold any prior `:preimport` in memory; restore on failure (legacy fallback if needed)
- Temporarily evacuate `:previous` only on quota write failure; never delete store/backup
- Never import without a verified `:preimport`
- Precise `importProtectMessage` reasons (staging / promote / verify-*)

### 7. Home watermark behind player name

Removed `.home-logo-bg` from the Accueil hero HTML. CSS forces `.home-logo-bg { display: none }`. Setup screen `logo-home` image remains.

## Modified files

| File | Change |
|------|--------|
| `src/app.js` | Auto-match stop; compact+peak import protect; no home-logo-bg; `SAVE_VERSION` 10.5.5 |
| `src/engine.js` | Version stamp only (`10.5.5`) — no game logic change |
| `styles.css` | Trio gap, tab clearance, Match disc label gap, sb-tools spacing, hide home-logo-bg |
| `sw.js` | Cache `wtc-v1055-career-cache` |
| `index.html` / `manifest.webmanifest` | Version `10.5.5` |
| `README.md` | V10.5.5 |
| `CHANGELOG-V10.5.5.md` / `AUDIT-V10.5.5.md` / docs under `deliverables-v1055/` | Docs |
| `tests/v1055-corrective.test.mjs` | Continuer, Safari 5MB import, UI markers, truncate/fail paths |
| `tests/v1053-corrective.test.mjs` / `tests/v1054-corrective.test.mjs` | Aligned with new protect path |
| `tests/visual-v1030.test.mjs` / `tests/visual-v1031.test.mjs` | Accueil no longer injects home-logo-bg |
| `tests/*` | Version asserts bumped to `10.5.5` where needed |
| `package.json` | `test:v1055` script |

## Explicitly unchanged

- Tennis engine probabilities, rankings, WTT points, progression rules, sport rules
- Live app `world-tennis-career` (stays V10.5.1 / `wtc-v1051-career-cache`)
- Preview app `world-tennis-career-preview` (stays V10.5.4 / `wtc-v1054-career-cache`)
