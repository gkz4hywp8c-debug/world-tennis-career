/** Court « Cartoon dynamique » : l'image suit le point joué par le moteur, et ne décide de rien. */
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {buildPointSequence, buildTimeline, PointAnimationController} from '../src/point-animation.js';
import {buildScene, ballAt, posAt, racketGap, wantsCloseUp, CartoonCourt, SURFACES} from '../src/cartoon-court.js';

const KINDS = ['ace', 'ace-against', 'winner', 'rally-winner', 'point-won', 'unforced-error', 'forced-error', 'double-fault', 'serve-fault'];
/** Tous les points possibles : 9 issues, 4 surfaces, 2 serveurs, 2 vainqueurs, droitiers et gauchers. */
function* points() {
  for (const surface of Object.keys(SURFACES)) for (const kind of KINDS) for (const server of [0, 1]) for (const winner of [0, 1]) for (const shots of [1, 3, 6, 12]) for (const hands of [['Droitier', 'Droitier'], ['Gaucher', 'Droitier'], ['Droitier', 'Gaucher']]) {
    if (kind === 'ace' && winner !== server) continue;
    const intent = ['balanced', 'aggressive', 'defensive', 'variation'][shots % 4], last = {kind, server, winner: kind === 'serve-fault' ? null : winner, shots, courtSideX: shots % 2 ? 34 : 66, choices: {intent, target: shots > 3 ? 'net' : 'center', rallyPlan: ['cross', 'line', 'drop', 'net'][(shots + server) % 4]}};
    const tl = buildTimeline(buildPointSequence({surface, server, lastPoint: last}, last), {hands});
    yield {name: [surface, kind, server, winner, shots, hands].join(' '), last, tl, S: buildScene(tl, {hands, winner: last.winner, closeUp: wantsCloseUp(last)})};
  }
}

test('chaque frappe est jouée par le bon joueur, dans l’ordre, raquette sur la balle', () => {
  let n = 0;
  for (const {name, tl, S} of points()) {
    assert.deepEqual(S.HIT.map(h => h.p), tl.hits.map(h => h.p), name);
    S.HIT.forEach((h, i) => { assert.ok(racketGap(S, i) < .12, `${name} : frappe ${i} à ${racketGap(S, i).toFixed(2)} m`); assert.ok(h.t > (S.HIT[i - 1]?.t ?? 0), name); n++; });
  }
  assert.ok(n > 3000, String(n));
});

test('la balle passe le filet, rebondit dans le court, et ne finit dehors ou dans le filet que sur une faute', () => {
  for (const {name, last, S} of points()) {
    S.BO.forEach((b, i) => {
      if (!b) return;
      const final = i === S.HIT.length - 1, h = S.HIT[i];
      for (let u = h.t; u < b.t; u += .004) { const p = ballAt(S, u), q = ballAt(S, u + .004); if (Math.sign(p[2]) !== Math.sign(q[2])) assert.ok(p[1] > 1.1, `${name} : filet à ${p[1].toFixed(2)} m`); }
      assert.notEqual(Math.sign(b.z), Math.sign(h.z), name);
      if (final && S.END.out) assert.ok(Math.abs(b.z) > 11.885, name); else { assert.ok(Math.abs(b.z) < 11.885, `${name} : rebond ${b.z}`); assert.ok(Math.abs(b.x) < 4.115, name); }
      if (i === 0 && !(final && S.END.out)) assert.ok(Math.abs(b.z) < 6.4, `${name} : service trop long`);
    });
    const error = /error|fault/.test(last.kind); assert.equal(S.END.net || S.END.out, error, name);
  }
});

test('aucun saut : balle et joueurs se déplacent de façon continue, sans valeur invalide', () => {
  let k = 0;
  for (const {name, S} of points()) {
    if (k++ % 5) continue;
    let b0 = null, P0 = null;
    for (let u = 0; u <= S.total; u += 1 / 60) {
      const b = ballAt(S, u), P = [posAt(S, 0, u), posAt(S, 1, u)];
      for (const v of [...(b || []), ...P[0], ...P[1]]) assert.ok(Number.isFinite(v), name);
      if (b && b0) assert.ok(Math.hypot(...b.map((v, i) => v - b0[i])) < 1.8, `${name} : balle à ${u.toFixed(2)} s`);
      if (P0) P.forEach((p, i) => assert.ok(Math.hypot(p[0] - P0[i][0], p[2] - P0[i][2]) < .42, `${name} : joueur ${i} à ${u.toFixed(2)} s`));
      b0 = b; P0 = P;
    }
  }
});

test('sons et résultat restent calés sur la chronologie du jeu', () => {
  for (const {name, tl, S} of points()) {
    assert.ok(S.total < 13, `${name} : ${S.total}`);
    S.HIT.forEach((h, i) => assert.ok(Math.abs(S.toTimeline(h.t) - tl.hits[i].t) < 1e-6, name));
    assert.ok(Math.abs(S.toTimeline(S.fromTimeline(tl.total / 2)) - tl.total / 2) < 1e-6, name); assert.equal(S.toTimeline(S.total), tl.total, name);
  }
});

test('gros plan : points décisifs et vos beaux coups, jamais sur une faute ordinaire', () => {
  assert.equal(wantsCloseUp({winner: 1, label: 'BREAK !', kind: 'point-won'}), true); assert.equal(wantsCloseUp({winner: 0, kind: 'ace'}), true);
  for (const last of [null, {winner: null, kind: 'serve-fault'}, {winner: 1, kind: 'ace-against'}, {winner: 0, kind: 'unforced-error'}]) assert.equal(wantsCloseUp(last), false);
});

test('sans canvas, le court SVG d’origine reste en place et le module ne touche ni moteur ni sauvegarde', () => {
  assert.equal(new CartoonCourt().mount(null), false); assert.equal(new PointAnimationController().cartoonOn, false);
  const src = readFileSync(new URL('../src/cartoon-court.js', import.meta.url), 'utf8');
  assert.doesNotMatch(src, /Math\.random|localStorage|engine\.js|save-/);
  assert.ok(readFileSync(new URL('../sw.js', import.meta.url), 'utf8').includes('./src/cartoon-court.js'));
});
