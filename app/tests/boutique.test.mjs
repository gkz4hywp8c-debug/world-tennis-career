import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {ARTICLES, RAYONS, BOUTIQUE_KEY, GAINS, VIDEOS_PAR_JOUR, lire, gagnerMatch, gagnerVideo, videosRestantes, acheter, porter, apparence, pageBoutique} from '../src/boutique.js';
import {PARTENAIRES, panneaux, videoPossible, montrerVideo} from '../src/pub.js';
import {visage} from '../src/visage.js';
import {SURFACES, habiller} from '../src/cartoon-court.js';

const read = f => readFileSync(new URL('../' + f, import.meta.url), 'utf8');
const boite = (init) => { const m = new Map(init ? [[BOUTIQUE_KEY, init]] : []); return {m, getItem: k => m.get(k) ?? null, setItem: (k, v) => m.set(k, String(v))}; };

test('boutique : articles complets, uniques, apparence seulement', () => {
  assert.equal(new Set(ARTICLES.map(a => a.id)).size, ARTICLES.length);
  for (const a of ARTICLES) {
    assert.ok(RAYONS[a.r] && a.nom && Number.isInteger(a.prix) && a.prix > 0);
    for (const k of Object.keys(a.joueur || {})) assert.ok(['sh', 'so', 'hd', 'rq', 'raies', 'lunettes', 'couronne'].includes(k), k);
    for (const k of Object.keys(a.stade || {})) assert.ok(['a', 'b', 'c', 'w', 'w2', 'sky', 'apron'].includes(k), k); // jamais la couleur du terrain
  }
  for (const f of ['src/engine.js', 'src/match-screen.js', 'src/save-store.js', 'src/save-codec.js', 'src/rules.js']) assert.doesNotMatch(read(f), /boutique/i, f);
  assert.doesNotMatch(read('src/boutique.js'), /engine\.js|save-store|wtc-v60/);
});

test('pièces : un match est payé une seule fois, achat et port corrects', () => {
  const s = boite(); assert.equal(lire(s).pieces, GAINS.cadeau); assert.equal(s.m.size, 0, 'lire n’écrit rien');
  assert.equal(gagnerMatch({id: 'a', win: true}, s), 20); assert.equal(gagnerMatch({id: 'a', win: true}, s), 0);
  assert.equal(gagnerMatch({id: 'b', win: false}, s), 5); assert.equal(gagnerMatch({id: 'c', win: true, title: true}, s), 70); assert.equal(gagnerMatch({win: true}, s), 0);
  assert.equal(lire(s).pieces, 195);
  assert.equal(acheter('couronne', s), 'pieces'); assert.equal(acheter('rien', s), 'inconnu'); assert.equal(lire(s).pieces, 195);
  assert.equal(acheter('bandeau-feu', s), 'ok'); assert.equal(acheter('bandeau-feu', s), 'deja'); assert.equal(lire(s).pieces, 135);
  assert.equal(apparence(s).joueur.hd, '#ff5a7a'); assert.equal(porter('couronne', s), false);
  assert.ok(porter('bandeau-feu', s)); assert.deepEqual(apparence(s), {joueur: {}, stade: null, id: ''}); assert.ok(lire(s).achats.includes('bandeau-feu'));
});

test('stockage plein ou contenu abîmé : rien n’est perdu en silence', () => {
  const plein = {getItem: () => null, setItem() { throw new Error('plein'); }};
  assert.equal(gagnerMatch({id: 'x', win: true}, plein), 0); assert.equal(acheter('bandeau-feu', plein), 'stockage');
  const s = boite('{abîmé'); assert.equal(lire(s).pieces, GAINS.cadeau); assert.equal(s.m.get(BOUTIQUE_KEY + ':abime'), '{abîmé'); assert.equal(s.m.get(BOUTIQUE_KEY), '{abîmé');
  for (const v of ['[]', '{"pieces":-5}', '{"pieces":"9","achats":5,"porte":{"tete":"couronne"}}', '{"achats":["couronne"],"porte":{"tenue":"couronne"}}']) { const d = lire(boite(v)); assert.ok(d.pieces >= 0); assert.deepEqual(d.porte, {}); }
});

test('vidéos : doublement une fois par match, limite par jour', () => {
  const s = boite(), t = new Date(2027, 0, 5); assert.equal(gagnerVideo({match: true}, s, t), 0);
  gagnerMatch({id: 'a', win: true}, s); assert.equal(gagnerVideo({match: true}, s, t), 20); assert.equal(gagnerVideo({match: true}, s, t), 0);
  for (let i = 1; i < VIDEOS_PAR_JOUR; i++) assert.equal(gagnerVideo({}, s, t), GAINS.video);
  assert.equal(gagnerVideo({}, s, t), 0); assert.equal(videosRestantes(s, t), 0); assert.equal(videosRestantes(s, new Date(2027, 0, 6)), VIDEOS_PAR_JOUR);
});

test('version publique : aucune régie, aucune vidéo, aucun prix en euros, aucune adresse extérieure', async () => {
  assert.deepEqual(PARTENAIRES, []); assert.equal(videoPossible(), false); assert.equal(await montrerVideo(), false);
  assert.deepEqual(panneaux(''), []); assert.deepEqual(panneaux('Courtline Academy').map(p => p.texte), ['COURTLINE ACADEMY']);
  const page = pageBoutique({}, boite()); assert.doesNotMatch(page, /€|data-video|data-pack/); assert.equal((page.match(/class="article /g) || []).length, ARTICLES.length); assert.doesNotMatch(page, /undefined|NaN/);
  assert.doesNotMatch(read('index.html'), /wtc-essai/); for (const f of ['src/pub.js', 'src/boutique.js']) assert.doesNotMatch(read(f), /https?:|fetch\(|<script/);
});

test('dessin : tenues visibles sur la fiche, terrain inchangé, fichiers hors ligne', () => {
  assert.match(visage('content', {sh: '#35d0ff', hd: '#ff5a7a'}), /#35d0ff[\s\S]*#ff5a7a/); assert.ok(visage('content', {couronne: true}).length > visage('content').length);
  const avant = JSON.stringify(SURFACES); habiller({stade: ARTICLES.find(a => a.stade).stade}); habiller(); assert.equal(JSON.stringify(SURFACES), avant);
  for (const f of ['boutique', 'pub']) assert.ok(read('sw.js').includes(`'./src/${f}.js'`));
});
