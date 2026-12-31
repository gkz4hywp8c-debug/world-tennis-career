import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {STEPS, STAGES, PARTS, TUTORIAL_KEY, readNote, balle} from '../src/tutorial.js';
import {PracticeMatch} from '../src/tutorial-match.js';
import {makePlayer} from '../src/engine.js';

const read = f => readFileSync(new URL('../' + f, import.meta.url), 'utf8');
const guide = read('src/tutorial.js'), amical = read('src/tutorial-match.js'), app = read('src/app.js'), html = read('index.html');
const i = {first: 'Alex', rank: 501, busy: false, result: {won: true, games: [6, 4]}, point: 0};
const store = v => ({getItem: () => v});

test('guide : 7 étapes dans l’ordre, textes courts, un seul début et une seule fin', () => {
  assert.equal(STAGES.length, 7);
  const s = STEPS.map(x => x.s); assert.deepEqual(s, [...s].sort((a, b) => a - b)); assert.equal(new Set(s).size, 7);
  for (const st of STEPS) for (const info of [i, {...i, busy: true, result: {won: false, games: [5, 7]}, point: 1}]) {
    const t = st.text(info).replace(/<[^>]+>/g, ''); assert.ok(t.length > 10 && t.length < 150, t); assert.doesNotMatch(t, /undefined|null|NaN/);
  }
  assert.equal(STEPS[0].id, 'welcome'); assert.equal(STEPS.at(-1).id, 'end');
});

test('guide : chaque onglet principal du jeu est montré, et chaque élément éclairé existe dans le jeu', () => {
  const tabs = [...html.matchAll(/class="mobile-nav[\s\S]*?<\/nav>/g)][0][0].match(/data-view="(\w+)"/g).map(x => x.slice(11, -1));
  const shown = new Set(STEPS.flatMap(st => (st.at || []).map(q => /data-view="(\w+)"/.exec(q)?.[1]).filter(Boolean)));
  for (const t of tabs) if (t !== 'home') assert.ok(shown.has(t), t);
  assert.ok(shown.has('match')); assert.ok(STEPS.filter(st => (st.at || []).includes('.sous-onglets')).length === 3);
  const sources = app + html + read('src/match-screen.js') + read('src/career-status.js') + read('src/sous-onglets.js');
  for (const st of STEPS) for (const q of st.at || []) for (const c of q.replace(/\[[^\]]*\]/g, '').match(/[.#][\w-]+/g) || []) assert.ok(sources.includes(c.slice(1)), c);
});

test('note de progression : lue seulement si elle est valable, jamais dans la sauvegarde', () => {
  assert.equal(TUTORIAL_KEY, 'wtc-tutorial-v1');
  assert.deepEqual(readNote(store('{"etat":"cours","pas":3}')), {etat: 'cours', pas: 3});
  for (const v of [null, '', '{', '[]', '{"etat":"x","pas":1}', '{"etat":"cours","pas":-1}', '{"etat":"cours","pas":999}', '{"etat":"cours","pas":"2"}']) assert.equal(readNote(store(v)), null, String(v));
  assert.equal(readNote({getItem() { throw new Error('bloqué'); }}), null);
  assert.ok(!read('src/save-store.js').includes('wtc-tutorial')); assert.ok(!read('src/save-codec.js').includes('wtc-tutorial'));
});

test('guide : aucun accès à la carrière, seulement des copies', () => {
  for (const src of [guide, amical]) assert.doesNotMatch(src.replace(/\/\*[\s\S]*?\*\//g, ''), /applyMatchResult|completeMatch|commitSave|persist|enterTournament|save-store|app\.js|wtc-v60/);
  assert.equal((guide.match(/localStorage/g) || []).length, 2); assert.doesNotMatch(amical, /localStorage/);
  assert.match(app, /createTutorial\(\{navigate,esc,sounds:\{[^}]*\},info:\(\)=>\(\{player:JSON\.parse\(JSON\.stringify\(player\(\)\)\)/);
});

test('match amical : vrai calcul des points, joueur d’origine intact, réglages d’origine intacts', () => {
  globalThis.document = {body: {classList: {add() {}, remove() {}}}};
  const player = makePlayer({firstName: 'Alex', lastName: 'Martin', birthYear: 2005}), settings = {sound: true, matchSpeed: 3, highlightsOnly: true, courtView: '2d'};
  Object.assign(player, {energy: 41, stress: 77}); const before = JSON.stringify([player, settings]);
  let won = 0, lost = 0;
  for (let n = 0; n < 60; n++) {
    let end = null; const host = {innerHTML: '', querySelector: () => null};
    const m = new PracticeMatch({host, player, settings, onSetEnd: r => { end = r; }});
    m.run = () => {}; m.plan('baseline'); m.endgame(); assert.deepEqual(m.match.sets[0].games, [5, 4]);
    m.press('cycleSpeed'); m.press('toggleHighlights'); m.press('toggleSound'); m.finish();
    assert.ok(end); assert.ok(Math.max(...end.games) >= 6); assert.equal(end.won, end.games[0] > end.games[1]); end.won ? won++ : lost++;
    assert.match(host.innerHTML, /pointCourt/); m.close();
  }
  delete globalThis.document;
  assert.equal(JSON.stringify([player, settings]), before);
  assert.ok(won > 0 && lost > 0, `résultat non truqué : ${won} gagnés, ${lost} perdus`);
});

test('accès au guide : création, Options, hors ligne', () => {
  assert.match(app, /closest\('#openAide'\)\)\{ouvrirAide\(\{guide:\(\)=>tutorial\.menu\(\)\}\)/); assert.match(app, /\$\{carteAide\(\)\}/); assert.doesNotMatch(html, /id="tutorial"/);
  assert.match(html, /id="createCareer"[^>]*>Créer mon joueur<\/button>/);
  const sw = read('sw.js'); for (const f of ['tutorial', 'tutorial-match']) assert.ok(sw.includes(`'./src/${f}.js'`));
  const css = read('cartoon.css'); assert.match(css, /prefers-reduced-motion:reduce\)\{[^}]*\.tuto-box/);
  assert.equal(PARTS.length, 4); for (const joie of [true, false]) assert.match(balle(joie), /aria-hidden="true"/);
});
