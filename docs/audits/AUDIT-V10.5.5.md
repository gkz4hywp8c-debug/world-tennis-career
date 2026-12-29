# AUDIT — World Tennis Career V10.5.5

**Date:** 2026-12-29 (Europe/Paris)  
**Scope:** Owner V10.5.5 corrective — Continuer auto-match, Training/Home/Match UI spacing, Safari import peak, Accueil watermark.  
**Intact V10.5.4:** tag `v10.5.4` + branch `backup/v10.5.4` @ `b61cfb2`  
**Fix branch:** `cursor/fix-v1055-1b8e`  
**Publish:** live + preview **untouched** (verified read-only)

---

## Bugs fixed

1. **Auto next-match after Continuer** — `resumePendingMatchContinue` no longer creates the next match; voluntary `startNextTournamentMatch` / « Match suivant ».
2. **Énergie/Fatigue/XP flush under Récupération** — `.travel-compact + .status-trio { margin-top: 28px }`.
3. **Empty dark band above tab bar** — double padding (`#app main` + `.content`) reduced to main-only clearance (~92/96px) + content 8px.
4. **Match disc covers « Match » label** — label `margin-top: 16px` below 3D rim; disc size/effect/centering unchanged.
5. **2D/Son/Pause over SETS/JEUX/POINTS** — `.sb-tools-row` extra bottom padding/margin.
6. **Import annulé on fresh preview** — root cause was V10.5.4 4-copy peak (staging kept during promote) vs Safari ~5 MiB, not full device storage. Compact snapshot + free staging before promote + memory prior + optional `:previous` evacuate. Verified restore still required; store/backup never auto-deleted.
7. **WORLD TENNIS CAREER watermark behind Accueil name** — `home-logo-bg` removed from hero; CSS hide; setup logo kept.

## Apps untouched (verified 2026-12-29)

| App | Version | SW cache |
|-----|---------|----------|
| `https://world-tennis-career.apps.grok.bot` | V10.5.1 | `wtc-v1051-career-cache` |
| `https://world-tennis-career-preview.apps.grok.bot` | V10.5.4 | `wtc-v1054-career-cache` |

No `publish-app` / republish performed this run.

## Non-regression

- `src/engine.js` version stamp only → `10.5.5`
- Engine fixture comparison still git-free (`tests/fixtures/engine-logic-v1053.*`)

## Remaining risks / unresolved

- Physical iPhone Safari / home-screen PWA not re-run by owner yet (see deliverables checklist).
- Short Training content still shows some natural empty area when not scrolled; reserved tab clearance is intentional so last controls are not clipped.
- Compact `:preimport` drops bulky opponent histories beyond last entries — restore remains valid for career identity/integrity but is not a byte-identical full dump.

## Item 6 — exact cause (owner Capture 5)

On V10.5.4 preview (`world-tennis-career-preview`), Carrière → Importer with a nearly empty origin still failed with “impossible de sécuriser une copie de restauration… libérez de l’espace”. Reproduction under a 5 MiB UTF-16 quota with a full 500-opponent career showed write failure while staging **and** promote copies coexisted with store+backup. Peak ≈ 5.9 MiB. Fix path succeeds under the same 5 MiB quota (`tests/v1055-corrective.test.mjs`).
