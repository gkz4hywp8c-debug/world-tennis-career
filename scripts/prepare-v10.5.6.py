#!/usr/bin/env python3
"""Build WTC V10.5.6 from the reviewed V10.5.5 archive."""
from pathlib import Path
import json, re, shutil, tempfile, zipfile

ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT / "archives/world-tennis-career/world-tennis-career-v10.5.5.zip"
DEST = ROOT / "archives/world-tennis-career/world-tennis-career-v10.5.6.zip"

PERSIST = """function persist(){
 if(!state)return false;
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
            r"assert.match(app, /function persist\\(\\)\\{if\\(!state\\)return false/);",
            r"assert.match(app, /function persist\\(\\)\\{\\s*if\\(!state\\)return false/);"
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
        (app_root / "AUDIT-V10.5.6.md").write_text("""# Audit technique — World Tennis Career V10.5.6

## Périmètre
Correctifs ciblés de persist() et déterminisme du test d’adaptation adverse; inspection statique du code livré dans l’archive V10.5.5 puis suite complète sur la version corrigée.

## Constats confirmés avant correctif
- src/app.js : en cas d’échec d’écriture de :previous, :backup ou de la sauvegarde principale, l’ancienne implémentation appelait localStorage.removeItem() sur des copies de secours valides avant de réessayer. Ce comportement pouvait supprimer les moyens de récupération sans résoudre la cause de quota.
- tests/match-feedback-v89.test.mjs : le test comptait 16 appels à playPoint, mais les doubles fautes de service retournaient avant la mise à jour de opponent.adaptation; le seuil dépendait donc de l’aléatoire.

## Correctifs V10.5.6
- Les valeurs des clés de récupération ne sont jamais supprimées par persist() lorsqu’une écriture échoue.
- Un test de non-régression force l’échec des trois écritures et vérifie que les copies précédentes restent byte-identiques, valides et non supprimées.
- Le test de répétition tactique fixe l’aléatoire pour garantir 16 points comptabilisés.
- src/engine.js conserve la logique de simulation; seul le marqueur de version de migration est incrémenté.

## Résultats CI
À compléter après exécution du workflow de préparation V10.5.6. Les tests Node ne constituent pas une preuve de test réel sur iPhone/Safari.

## Limites d’audit
- Aucun test matériel iPhone/Safari n’est exécuté par le workflow Node.
- Les performances et quotas réels varient selon le navigateur et l’appareil; le test de stockage est un simulateur de quota.
- La validation complète de la progression sur plusieurs saisons dépend des tests automatisés fournis et de sessions manuelles de jeu.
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
