/** Thème cartoon : fichiers livrés partout où il faut, visages, et caméra qui évite le score et les boutons. */
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync, existsSync} from 'node:fs';
import {CartoonCourt} from '../src/cartoon-court.js';
import {visage, humeur} from '../src/visage.js';

const app = f => new URL('../' + f, import.meta.url), read = f => readFileSync(app(f), 'utf8');
const css = read('cartoon.css'), sw = read('sw.js'), html = read('index.html');

test('le thème est chargé après la feuille d’origine', () => {
  assert.ok(html.indexOf('href="styles.css"') > 0 && html.indexOf('href="cartoon.css"') > html.indexOf('href="styles.css"'));
});

test('thème, polices et visage sont disponibles hors ligne et publiés', () => {
  const fonts = [...css.matchAll(/url\((fonts\/[^)]+)\)/g)].map(m => m[1]);
  assert.equal(fonts.length, 3);
  for (const f of ['cartoon.css', 'src/visage.js', ...fonts]) { assert.ok(existsSync(app(f)), f); assert.ok(sw.includes(`'./${f}'`), `hors ligne : ${f}`); }
  assert.match(sw, /cartoon\\\.css/, 'le thème suit les mises à jour comme styles.css');
  const wf = app('../.github/workflows/deploy-v10.5.5.yml');
  if (existsSync(wf)) { const copy = readFileSync(wf, 'utf8').match(/for item in ([^;]+);/)[1].split(' '); assert.ok(copy.includes('cartoon.css') && copy.includes('fonts')); }
});

test('aucune ressource extérieure, licences des polices fournies', () => {
  assert.doesNotMatch(css, /https?:|@import/);
  assert.match(read('fonts/LICENCES.txt'), /SIL Open Font License/i);
});

test('l’humeur suit l’énergie et le stress, et le dessin ne contient rien d’exécutable', () => {
  assert.equal(humeur({energy: 90, stress: 10}), 'content');
  assert.equal(humeur({energy: 50, stress: 30}), 'neutre');
  assert.equal(humeur({energy: 20, stress: 10}), 'inquiet');
  assert.equal(humeur({energy: 90, stress: 90}), 'inquiet');
  assert.equal(humeur(), 'neutre');
  for (const m of ['content', 'neutre', 'inquiet', 'inconnu']) { const s = visage(m); assert.match(s, /^<svg.*<\/svg>$/s); assert.doesNotMatch(s, /NaN|undefined|script|on\w+=/); }
});

test('caméra : les deux joueurs tiennent entre le score et les boutons, sur toutes les tailles', () => {
  for (const [W, H, top, bottom] of [[390, 844, 188, 170], [320, 568, 160, 152], [430, 932, 247, 204], [768, 1024, 188, 170], [390, 415, 0, 0], [1280, 430, 0, 0]]) {
    const c = Object.assign(Object.create(CartoonCourt.prototype), {W, H, top, free: H - top - bottom}), cam = c.fit();
    for (const p of [[-6, 0, 13], [6, 0, 13], [0, 3.4, -13.2], [0, 0, 14.6]]) {
      const q = c.pr(p, cam);
      assert.ok(q.x >= 0 && q.x <= W && q.y >= top - 1 && q.y <= H - bottom + 1, `${W}x${H} ${p} → ${q.x.toFixed()},${q.y.toFixed()}`);
    }
  }
});
