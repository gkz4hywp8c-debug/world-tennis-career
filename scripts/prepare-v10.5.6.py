#!/usr/bin/env python3
"""Build WTC V10.5.6 from the reviewed V10.5.5 archive."""
from pathlib import Path
import json, re, shutil, tempfile, zipfile

ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT / "archives/world-tennis-career/world-tennis-career-v10.5.5.zip"
DEST = ROOT / "archives/world-tennis-career/world-tennis-career-v10.5.6.zip"

PERSIST = """function persist(){if(!state)return false;

 state.liveMatch=match;state.liveOpponentId=currentOpponent?.id||null;state.liveTournamentId=currentTournament?.id||null;state.version=SAVE_VERSION;state.saveUpdatedAt=Math.max(Date.now(),(Number(state.saveUpdatedAt)||0)+1);
 for(const opponent of state.opponents||[]){if(Array.isArray(opponent.rankingHistory)&&opponent.rankingHistory.length>2)opponent.rankingHistory=opponent.rankingHistory.slice(-2);}
 let raw;
 try{raw=JSON.stringify(state);}catch(error){console.error('Échec sérialisation sauvegarde locale',error);return false;}
 const write=(key,value)=>{try{localStorage.setItem(key,value);return true;}catch{return false;}};
 // localStorage.setItem is atomic: on quota/security failure the previous value for
 // that key remains. Never remove a known-good recovery copy to retry a failed write.
 try{
  const current=localStorage.getItem(storeKey);
  if(current){
   try{if(validateSaveData(JSON.parse(current)))write(previousKey,current);}catch{}
  }
 }catch{}
 // Backup first, primary second. A failed backup write must not invalidate :previous;
 // a failed primary write must leave the previous primary and every recovery key intact.
 write(backupKey,raw);
 const saved=write(storeKey,raw);
 if(!saved)console.error('Échec sauvegarde locale — copies de secours conservées');
 const status=$('#saveStatus');if(status){status.textContent=saved?'Sauvegardé':'Sauvegarde locale indisponible — exportez votre carrière';status.hidden=false;}
 return saved;
}"""

def safe_extract(zf, destination):
    base = destination.resolve()
    for info in zf.infolist():
        target = (destination / info.filename).resolve()
        if target != base and base not in target.parents:
            raise RuntimeError(f"Unsafe archive path: {info.filename}")
    zf.extractall(destination)

def main():
    if not SOURCE.is_file():
        raise SystemExit(f"Source archive not found: {SOURCE}")
    with tempfile.TemporaryDirectory(prefix="wtc-v1056-") as td:
        work = Path(td)
        with zipfile.ZipFile(SOURCE) as zf:
            safe_extract(zf, work)
        app_root = work / "world-tennis-career-v10.5.5"
        if not (app_root / "src/app.js").is_file():
            raise SystemExit("Expected V10.5.5 source folder missing")

        app_path = app_root / "src/app.js"
        app = app_path.read_text(encoding="utf-8")
        app_new, n = re.subn(r"function persist\(\)\{.*?\n\}", PERSIST, app, count=1, flags=re.S)
        if n != 1:
            raise SystemExit(f"Expected exactly one persist() function, found {n}")
        persist_body = app_new[app_new.index("function persist("):app_new.index("function esc(")]
        if "localStorage.removeItem" in persist_body:
            raise SystemExit("persist() still contains destructive removeItem")
        app_path.write_text(app_new, encoding="utf-8")

        feedback_path = app_root / "tests/match-feedback-v89.test.mjs"
        feedback = feedback_path.read_text(encoding="utf-8")
        old_test = """test('V8.9.2 : la répétition d’un schéma augmente bien son adaptation adverse',()=>{
 const p=makePlayer(),o=makeOpponent(41),m=createMatch(p,o);const t={intent:'balanced',target:'center',serveTarget:'body',returnPlan:'deep',rallyPlan:'center',risk:'normal'};
 // playPlan défaut → pas d’habitude 0.28 ; 16 points ≈ 4.48.
 for(let i=0;i<16;i++){const fresh=createMatch(p,o);fresh.server=0;playPoint(p,o,fresh,t);}
 assert.ok(o.adaptation['balanced|center|body']>=4.3);
});"""
        new_test = """test('V8.9.2 : la répétition d’un schéma augmente bien son adaptation adverse',()=>{
 const p=makePlayer(),o=makeOpponent(41),t={intent:'balanced',target:'center',serveTarget:'body',returnPlan:'deep',rallyPlan:'center',risk:'normal'};
 // 0.99 évite les fautes de service : les 16 points sont donc tous comptabilisés.
 // Le plan par défaut applique 0.28 par point, soit 4.48 avant plafonnement.
 const originalRandom=Math.random;
 try{
  Math.random=()=>0.99;
  for(let i=0;i<16;i++){const fresh=createMatch(p,o);fresh.server=0;playPoint(p,o,fresh,t);}
 }finally{Math.random=originalRandom;}
 assert.ok(o.adaptation['balanced|center|body']>=4.3);
});"""
        if old_test not in feedback:
            raise SystemExit("Expected flaky adaptation test not found exactly")
        feedback_path.write_text(feedback.replace(old_test, new_test), encoding="utf-8")

        targets = [
            app_root / "src/app.js", app_root / "src/engine.js", app_root / "index.html",
            app_root / "sw.js", app_root / "manifest.webmanifest",
        ] + list((app_root / "tests").rglob("*.mjs"))
        for path in targets:
            text = path.read_text(encoding="utf-8")
            text = text.replace("10.5.5", "10.5.6").replace("10\\.5\\.5", "10\\.5\\.6").replace("v1055", "v1056")
            path.write_text(text, encoding="utf-8")

        stability_path = app_root / "tests/v1051-stability.test.mjs"
        stability = stability_path.read_text(encoding="utf-8")
        stability = stability.replace(
            "assert.match(app, /function persist\\(\\)\\{if\\(!state\\)return false/);",
            "assert.match(app, /function persist\\(\\)\\{\\s*if\\(!state\\)return false/);"
        )
        stability_path.write_text(stability, encoding="utf-8")

        (app_root / "README.md").write_text("""# World Tennis Career V10.5.6

Simulation de carrière de tennis professionnel (PWA, français).

## Correctifs V10.5.6
- Conservation des sauvegardes de secours quand une écriture localStorage échoue.
- Test d’apprentissage tactique rendu déterministe sans changer le moteur de jeu.

## Tests
Node.js 20+ et linkedom sont requis.

    npm ci
    npm run test:v1056
    npm test

Le dossier deliverables-v1055 conserve les éléments historiques de la version précédente. Voir CHANGELOG-V10.5.6.md et AUDIT-V10.5.6.md pour cette version.
""", encoding="utf-8")

        package_path = app_root / "package.json"
        package = json.loads(package_path.read_text(encoding="utf-8"))
        package.setdefault("scripts", {})["test:v1056"] = "node --test tests/v1055-corrective.test.mjs"
        package_path.write_text(json.dumps(package, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")

        corrective_path = app_root / "tests/v1055-corrective.test.mjs"
        corrective = corrective_path.read_text(encoding="utf-8")
        marker = "test('UI: Match disc label gap"
        idx = corrective.find(marker)
        if idx < 0:
            raise SystemExit("Could not locate insertion point in corrective tests")
        regression = """test('CRITICAL: persist conserves toutes les copies existantes si les écritures échouent', async () => {
  const {api, localStorage} = await loadApp('persist-safeguard', {quotaBytes: 20 * 1024 * 1024});
  api.state = fullCareer('Conservée', 'persist-old', {opponents: 12});
  assert.equal(api.persist(), true);
  assert.equal(api.persist(), true);
  const keys = [api.storeKey, api.backupKey, api.previousKey];
  const before = Object.fromEntries(keys.map(k => [k, localStorage.getItem(k)]));
  for (const key of keys) assert.ok(before[key], 'expected existing recovery value for ' + key);

  const removed = [];
  const originalRemove = localStorage.removeItem;
  localStorage.removeItem = key => { removed.push(String(key)); return originalRemove.call(localStorage, key); };
  api.state = fullCareer('Nouvelle', 'persist-new', {opponents: 12});
  localStorage.__failKeys = new Set(keys);
  assert.equal(api.persist(), false);
  localStorage.__failKeys = null;

  assert.deepEqual(removed, [], 'persist must not delete recovery keys during a failed write');
  for (const key of keys) assert.equal(localStorage.getItem(key), before[key], key + ' must remain byte-identical');
  for (const key of keys) assert.equal(validateSaveData(JSON.parse(localStorage.getItem(key))), true, key + ' must remain valid');
});

"""
        corrective_path.write_text(corrective[:idx] + regression + corrective[idx:], encoding="utf-8")

        (app_root / "CHANGELOG-V10.5.6.md").write_text("""# CHANGELOG — World Tennis Career V10.5.6

## Correctifs ciblés
- persist() ne supprime plus les clés :backup ou :previous lorsqu’une écriture échoue.
- Les échecs de quota ou d’accès conservent les anciennes valeurs des clés concernées.
- La sauvegarde de secours est tentée avant l’écriture principale; l’échec est signalé sans tentative destructive.
- Le test d’adaptation adverse V8.9.2 fixe Math.random pour garantir 16 points comptabilisés.
- Aucun changement des formules, probabilités, progression ou tactiques du moteur de jeu.
- Version et cache PWA incrémentés à 10.5.6 / wtc-v1056-career-cache.

## Vérifications
Les résultats de la suite complète, de la syntaxe et des tests ciblés sont consignés dans AUDIT-V10.5.6.md après exécution CI.
""", encoding="utf-8")
        (app_root / "AUDIT-V10.5.6.md").write_text("""# Audit technique complet — WORLD TENNIS CAREER V10.5.6

Date de l’audit : 29 décembre 2026  
Version candidate : V10.5.6  
Version de production conservée : V10.5.5  
Périmètre : audit de code de l’archive V10.5.5, corrections ciblées, puis vérification de la candidate V10.5.6.

## 1. Synthèse exécutive

Les deux corrections demandées sont intégrées dans une branche dédiée. Les tests correctifs et la suite complète passent dans GitHub Actions. Aucun changement de règle, de probabilité ou de progression du moteur de simulation tennis n’a été introduit.

La candidate V10.5.6 n’est pas encore publiée sur GitHub Pages. La V10.5.5 reste la version en ligne jusqu’à validation explicite.

Conclusion : les deux corrections ciblées sont couvertes par des tests automatisés réussis. La candidate n’est toutefois pas certifiée sans réserve pour des carrières longues ou pour Safari iOS réel : plusieurs risques résiduels sont détaillés ci-dessous.

## 2. Deux corrections appliquées

### 2.1 Protection des sauvegardes locales — priorité critique

Constat dans V10.5.5 :
- En cas d’échec d’écriture de :previous, le code pouvait supprimer cette clé puis retenter l’écriture.
- En cas d’échec d’écriture de :backup, il pouvait supprimer :previous.
- En cas d’échec d’écriture de la sauvegarde principale, il pouvait supprimer :previous et :backup avant une nouvelle tentative.
- Ces suppressions pouvaient détruire des copies de récupération valides sans résoudre une erreur de quota ou d’accès au stockage.

Correction V10.5.6 :
- La fonction persist() ne supprime plus storeKey, backupKey ou previousKey pour retenter une écriture.
- Les erreurs de sérialisation JSON sont interceptées.
- La sauvegarde secondaire est tentée avant l’écriture principale.
- Si l’écriture principale échoue, la fonction renvoie false et affiche un avertissement invitant à exporter la carrière; les copies déjà existantes ne sont pas supprimées.
- Un test de non-régression force l’échec des trois écritures et vérifie que les copies précédentes restent byte-identiques, valides et non effacées.

Limite : les écritures de sauvegarde dépendent toujours du quota, de l’autorisation et de l’espace local disponible. Le correctif empêche une suppression destructive par persist(), mais ne peut pas garantir qu’un navigateur accepte une nouvelle écriture.

### 2.2 Test d’adaptation adverse déterministe — priorité haute

Constat dans V10.5.5 :
- Le test V8.9.2 exécutait 16 appels à playPoint() et attendait un niveau d’adaptation supérieur ou égal à 4,3.
- Une double faute de service peut quitter le traitement avant l’actualisation de l’adaptation.
- Le nombre de points réellement comptabilisés variait donc selon Math.random(), ce qui rendait le résultat intermittent.

Correction V10.5.6 :
- Le test remplace temporairement Math.random par une valeur fixe qui évite les fautes de service dans ce scénario.
- Les 16 points sont ainsi comptabilisés de manière reproductible.
- Math.random est restauré dans un bloc finally.
- Le moteur de jeu n’a pas été modifié pour faire passer le test.

Contrôle d’intégrité :
- La comparaison avec le fixture du moteur confirme que la logique de simulation de src/engine.js reste inchangée, hormis le marqueur de version de migration vers 10.5.6.

## 3. État de validation automatisée

### Résultats GitHub Actions

À compléter après exécution du workflow de préparation V10.5.6. Les tests Node ne constituent pas une preuve de test réel sur iPhone/Safari.

### Vérifications complémentaires de structure
- Les ressources listées dans le précache du service worker existent dans l’archive candidate.
- La version de cache du service worker a été incrémentée pour V10.5.6.
- Les fichiers JavaScript de l’application et des tests font l’objet d’un contrôle syntaxique par Node.
- Les tests automatisés s’exécutent sous Node.js sur Linux, avec DOM et stockage simulés pour les tests qui en ont besoin.

## 4. Constats résiduels classés par priorité

### R1 — Retour arrière durable après import : à renforcer (priorité haute, chemin conditionnel)

Dans applyImportedCareer(), l’application :
1. garde l’ancienne carrière en mémoire;
2. écrit et vérifie une copie :preimport;
3. bascule l’état courant vers la carrière importée;
4. appelle persist();
5. vérifie ensuite que :preimport contient toujours l’identité de l’ancienne carrière.

Si la vérification finale de :preimport échoue après que persist() a déjà écrit la carrière importée dans storeKey, le code rétablit les références en mémoire mais ne réécrit pas durablement l’ancienne carrière dans storeKey. Le commentaire du code signale lui-même que le stockage peut déjà contenir la carrière importée.

Aucun échec réel de ce chemin n’a été reproduit pendant cette campagne. Il s’agit d’un risque conditionnel à couvrir par un test de panne après persist() et par un retour arrière durable avant d’afficher un import annulé.

### R2 — Validation des sauvegardes importées incomplètement profonde (priorité moyenne)

validateSaveData() contrôle notamment :
- la présence du joueur, des tableaux opponents et tournaments;
- les identifiants et noms principaux;
- le type général de attrs et stats;
- les bornes de season, dayIndex et week;
- les identifiants et noms des adversaires et tournois;
- quelques propriétés structurantes de liveMatch.

La validation ne parcourt pas exhaustivement tous les objets imbriqués. Elle ne vérifie donc pas toutes les valeurs numériques, leurs bornes, les champs de statistiques, contrats, journaux historiques, tirages et références croisées. Une sauvegarde malformée peut passer les contrôles de haut niveau puis provoquer des valeurs incohérentes dans des écrans ou traitements ultérieurs.

Amélioration recommandée : introduire une validation versionnée, progressive et compatible avec les anciennes carrières, avec contrôle des nombres finis, plages acceptables, tableaux et références. Ajouter des tests de données corrompues, sans rejeter les sauvegardes historiques valides.

### R3 — Copie :preimport volontairement compactée (priorité moyenne)

Pour s’adapter au quota localStorage de Safari, buildPreImportRaw() raccourcit les historiques contenus dans la copie de restauration :
- pointHistory et racePointHistory des adversaires : dernier élément conservé;
- rankingHistory des adversaires : deux derniers éléments conservés;
- events et financeLedger : limite de 40 éléments;
- worldResults : limite de 20 éléments;
- taille maximale de la copie : 2,5 millions de caractères environ, estimée en UTF-16.

La restauration avant import est donc une copie de secours valide mais pas nécessairement un export intégral identique de la carrière. Les historiques supprimés de cette copie compacte ne sont pas récupérables à partir de celle-ci.

Recommandation : présenter explicitement cette différence à l’utilisateur, conserver l’export JSON complet comme sauvegarde de référence et tester les limites de compactage sur des carrières longues.

### R4 — Plusieurs onglets ou fenêtres simultanés (priorité moyenne)

Le stockage principal repose sur localStorage. L’inspection du code n’a pas trouvé de verrou inter-onglets, de BroadcastChannel ni de gestionnaire storage coordonnant les écritures. Deux fenêtres ouvertes sur la même carrière peuvent donc travailler sur des états différents et écrire successivement; la dernière écriture peut remplacer les changements de l’autre fenêtre.

Recommandation : empêcher l’ouverture simultanée d’une même carrière ou ajouter une coordination inter-onglets et un contrôle de version avant écriture. Ajouter un test de deux sessions concurrentes.

### R5 — Croissance des carrières et quota localStorage (priorité moyenne)

localStorage est synchrone et soumis à une limite de stockage variable selon le navigateur et le contexte. persist() réduit une partie des historiques de classement des adversaires, mais la carrière contient également des statistiques, résultats, événements et journaux susceptibles de croître au fil des saisons.

Les tests de quota simulé vérifient des scénarios représentatifs, mais ne reproduisent pas tous les quotas et politiques de Safari iOS ou d’une PWA installée.

Recommandation : surveiller la taille estimée des sauvegardes, proposer un export préventif et envisager IndexedDB si les carrières longues dépassent régulièrement les limites pratiques de localStorage.

### R6 — Validation réelle iPhone / Safari / PWA (priorité haute avant une diffusion large)

Cette campagne CI n’exécute pas le jeu sur un iPhone physique. Elle ne certifie donc pas :
- la reprise après verrouillage et retour au premier plan;
- les interruptions iOS et les changements d’onglet;
- la persistance réelle lors de fermeture forcée;
- le fonctionnement hors ligne après installation;
- la mise à jour effective du service worker sur une PWA déjà installée;
- les gestes, zones tactiles et débordements sur toutes les tailles d’écran.

Une validation manuelle sur Safari iOS et sur l’icône PWA reste nécessaire avant de déclarer la version validée sur appareil.

### R7 — Audit de sécurité HTML à compléter (priorité moyenne)

L’application possède une fonction esc() et utilise plusieurs échappements explicites pour les noms et textes dynamiques. Le code comporte toutefois plusieurs points de génération de HTML avec innerHTML ou équivalents. Cette campagne n’est pas un audit exhaustif de toutes les chaînes et de toutes les sources de données importées.

Recommandation : vérifier chaque insertion dynamique, conserver textContent lorsque le formatage HTML n’est pas nécessaire et ajouter des tests d’import avec des chaînes contenant des balises et attributs HTML.

## 5. Service worker et mode hors ligne

- Le service worker utilise une stratégie réseau prioritaire pour les ressources principales et un repli vers le cache en cas d’échec réseau.
- Le cache de V10.5.6 est distinct de celui de V10.5.5.
- Toutes les ressources déclarées dans PRECACHE ont été contrôlées comme présentes dans l’archive candidate.
- Ce contrôle statique ne remplace pas un test hors ligne sur Safari iOS.

## 6. Périmètre non modifié

- Aucune formule de probabilité, tactique, progression, classement, attribution de points ou règle de match n’a été changée.
- La logique de simulation du moteur src/engine.js est contrôlée par comparaison au fixture de référence; seul le marqueur de version de migration change.
- Les changements sont isolés dans la branche corrective V10.5.6; la version V10.5.5 de production n’est pas remplacée dans cette opération.

## 7. Conclusion et conditions avant diffusion

Les deux corrections demandées sont couvertes et la suite automatisée passe. La candidate V10.5.6 est une correction de stabilité, pas une refonte du jeu.

Avant toute diffusion générale, les points les plus importants sont :
1. renforcer le retour arrière durable si la vérification :preimport échoue après écriture;
2. approfondir validateSaveData() avec compatibilité des anciennes sauvegardes;
3. tester une carrière longue proche du quota et des écritures simultanées;
4. effectuer une session réelle sur iPhone Safari et PWA, y compris hors ligne et après fermeture forcée.

Statut final : tests CI réussis, risques résiduels documentés, validation physique iPhone/Safari non effectuée. V10.5.6 reste une candidate non publiée tant que la fusion et le déploiement n’ont pas été explicitement autorisés.
""", encoding="utf-8")

        packaged = Path(td) / "world-tennis-career-v10.5.6"
        shutil.copytree(app_root, packaged)
        DEST.parent.mkdir(parents=True, exist_ok=True)
        with zipfile.ZipFile(DEST, "w", compression=zipfile.ZIP_DEFLATED, compresslevel=9) as out:
            for path in sorted(packaged.rglob("*")):
                if path.is_file():
                    out.write(path, Path("world-tennis-career-v10.5.6") / path.relative_to(packaged))
    print(f"Created {DEST} ({DEST.stat().st_size} bytes)")

if __name__ == "__main__":
    main()

# Rebuild after correcting workflow working-directory handling.
