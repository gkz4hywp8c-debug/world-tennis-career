import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {GROUPES, ongletDe, sousOnglets} from '../src/sous-onglets.js';
const read = f => readFileSync(new URL('../' + f, import.meta.url), 'utf8');
const html = read('index.html'), app = read('src/app.js');
const pages = Object.values(GROUPES).flat().map(x => x[0]);

test('sous-onglets : toutes les pages de l’ancien menu « ••• » restent accessibles, une seule fois', () => {
  const menu = html.slice(html.indexOf('<div id="more"'), html.indexOf('<nav class="mobile-nav"'));
  const anciennes = [...menu.matchAll(/data-view="(\w+)"/g)].map(x => x[1]); assert.ok(anciennes.length >= 11);
  for (const v of anciennes) if (v !== 'legal') assert.ok(pages.includes(v), v);
  assert.equal(new Set(pages).size, pages.length);
  assert.match(app, /view==='settings'[\s\S]*?data-view="legal"/);
});

test('sous-onglets : la bonne page et le bon onglet sont actifs', () => {
  for (const [onglet, liste] of Object.entries(GROUPES)) for (const [v, nom] of liste) {
    assert.equal(ongletDe(v), onglet); const s = sousOnglets(v);
    assert.equal((s.match(/aria-current="page"/g) || []).length, 1); assert.match(s, new RegExp(`data-view="${v}" class="active"`)); assert.ok(s.includes(nom));
  }
  assert.equal(ongletDe('legal'), 'home'); assert.match(sousOnglets('legal'), /data-view="settings" class="active"/);
  for (const v of ['match', 'training']) { assert.equal(sousOnglets(v), ''); assert.equal(ongletDe(v), v); }
  assert.doesNotMatch(sousOnglets('home') + sousOnglets('team') + sousOnglets('race'), /undefined/);
});

test('sauvegarde : exporter, importer, restaurer et nouvelle carrière dans Carrière et dans Options', () => {
  assert.equal((app.match(/\$\{careerActionsPanel\(\)\}/g) || []).length, 2);
  const f = app.slice(app.indexOf('function careerActionsPanel'), app.indexOf('function savePanel'));
  for (const x of ['exportSaveDesktop', 'importFileDesktop', 'newSaveDesktop', 'data-restore-preimport']) assert.ok(f.includes(x), x);
  assert.ok(read('sw.js').includes("'./src/sous-onglets.js'"));
});
