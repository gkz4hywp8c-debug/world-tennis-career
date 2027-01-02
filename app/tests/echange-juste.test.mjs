/** L'échange dessiné doit raconter le même point que le score : bon serveur, bon dernier frappeur, faute vraiment dehors. */
import test from 'node:test';
import assert from 'node:assert/strict';
import {career} from './helpers/browser.mjs';
import {createMatch, playPointResolved} from '../src/engine.js';
import {buildPointSequence, buildTimeline, pointOutcomeIsError, pointSequenceIsBounded} from '../src/point-animation.js';
import {flashLabelForPoint} from '../src/match-screen.js';

const dedans = b => b.x >= 20 && b.x <= 80 && b.y >= 20 && b.y <= 140;
for (const surface of ['hard', 'clay', 'grass', 'indoor']) test(`${surface} : le dernier coup est joué par le bon joueur, à chaque point`, () => {
  const s = career('A', 'a'); let points = 0, perdus = 0;
  for (let m = 0; m < 25; m++) {
    const p = {...s.player, energy: 100}, o = s.opponents[200 + m * 5], match = createMatch(p, o, surface);
    for (let k = 0; !match.finished && k < 500; k++) {
      const sets = match.sets.length; playPointResolved(p, o, match); const l = match.lastPoint; if (l?.winner !== 0 && l?.winner !== 1) continue;
      const seq = buildPointSequence(match, l), hits = buildTimeline(seq).hits, faute = pointOutcomeIsError(l.kind), fin = seq.at(-1).role; points++;
      assert.equal(hits[0].p, l.server); assert.equal(hits.at(-1).p, faute ? 1 - l.winner : l.winner, `${l.kind} gagné par ${l.winner}`); assert.ok(pointSequenceIsBounded(seq));
      if (!faute) assert.ok(!['net', 'miss'].includes(fin)); const b = seq.filter(q => q.role === 'bounce').at(-1);
      if (fin === 'miss') assert.ok(!dedans(b), `faute dans le court ${b.x},${b.y}`); else if (fin === 'winner') assert.ok(dedans(b));
      const perdu = match.sets.length > sets && !match.finished && l.winner === 1; assert.equal(flashLabelForPoint(l, match) === 'SET PERDU', perdu); if (perdu) perdus++;
    }
  }
  assert.ok(points > 2000); assert.ok(perdus > 3);
});
