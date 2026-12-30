# Sondes de l'audit du lot 3

Aucune ne modifie `app/`. Toutes utilisent des carrières fabriquées, jamais une vraie sauvegarde. À lancer depuis ce dossier ; `<app>` est le chemin absolu du dossier `app`, après `npm ci`.

| Commande | Mesure |
|---|---|
| `node sens.mjs <app> <graine> 1500` | Effet de chaque donnée sur les victoires |
| `node attr.mjs <app>` | Qualités sans effet sur un match |
| `node circ.mjs <app> <graine> <saisons>` | Forme, énergie et confiance du circuit |
| `node car.mjs <app> <graine> <saisons> <niveau> [repos\|alterne]` | Carrière dans la vraie application ; écrit `dump-<niveau>-<saison>.json` aux saisons 5, 10, 20 et 30 |
| `node pts.mjs <app> dump-80-5.json` | Origine des points au classement (saison 5) |
| `node bugs.mjs <app>`, `obj.mjs`, `rest.mjs` | Reproductions ciblées |
| `python3 variantes.py <app> <sortie>` | Copies jetables pour essayer des solutions |
| `node perf.cjs` | Temps, mémoire et stockage ; attend `dump-65-5`, `-10`, `-20` et `-30.json` |
| `node pwa.cjs dump-65-20.json` | Hors ligne et stockage durable |

Même graine, même résultat : vérifié sur `car.mjs`. Les deux dernières demandent Playwright et Chromium.
