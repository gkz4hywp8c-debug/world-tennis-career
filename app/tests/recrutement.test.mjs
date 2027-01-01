/** Recrutement : ce qui est choisi à l'écran est exactement ce qui est signé. */
import './helpers/tab-loader.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {makeStorage, openTab, career} from './helpers/browser.mjs';
import {encodeSave} from '../src/save-codec.js';

const ROLES = ['coach', 'physio', 'fitness', 'mental', 'agent', 'nutrition'];
const open = async change => {
  const s = career('Equipe', 'equipe'); s.player.money = 90000; change?.(s.player, s);
  const t = await openTab(makeStorage({seed: {'wtc-v60-career': encodeSave(s)}}));
  Object.assign(t, {$: q => t.document.querySelector(q), $$: q => [...t.document.querySelectorAll(q)]});
  t.choisir = (zone, role, offre, semaines) => { for (const [a, v] of [['offer', offre], ['duration', semaines]]) { const x = t.$(`${zone} [data-staff-${a}="${role}"][value="${v}"]`); x.checked = true; x.dispatchEvent(new t.window.Event('change', {bubbles: true})); } };
  t.api.navigate('team'); return t;
};

test('liste complète : la personne et la durée choisies sont signées, pour les six postes', async () => {
  for (const role of ROLES) {
    const t = await open(); t.choisir('.team-full', role, 2, 24);
    const nom = t.$(`.team-full [data-staff-offer="${role}"][value="2"]`).closest('label').querySelector('b').textContent;
    assert.match(t.$(`.team-full [data-resume="${role}"]`).textContent, new RegExp(`${nom} · 24 semaines`));
    t.$(`.team-full [data-sign-contract="${role}"]`).onclick();
    const c = t.api.state.player.staff[role]; assert.equal(c.name, nom); assert.equal(c.totalWeeks, 24); assert.equal(c.rating, 5);
    assert.equal(t.api.state.player.money, 90000 - c.weeklyCost);
  }
});

test('carte du haut : même choix que la liste complète, et signature juste', async () => {
  const t = await open(); t.choisir('.staff-compact', 'agent', 1, 12);
  assert.ok(t.$('.team-full [data-staff-offer="agent"][value="1"]').checked); assert.ok(t.$('.team-full [data-staff-duration="agent"][value="12"]').checked);
  t.$('.staff-compact [data-sign-contract="agent"]').onclick();
  assert.equal(t.api.state.player.staff.agent.name, 'Emma Faure'); assert.equal(t.api.state.player.staff.agent.totalWeeks, 12);
  assert.match(t.$('.staff-compact').textContent, /Emma Faure/);
});

test('un choix fait ailleurs survit à une signature ; quitter la page remet à zéro', async () => {
  const t = await open(); t.choisir('.team-full', 'mental', 1, 4); t.choisir('.team-full', 'coach', 1, 8);
  t.$('.team-full [data-sign-contract="coach"]').onclick();
  assert.ok(t.$('.team-full [data-staff-offer="mental"][value="1"]').hasAttribute('checked'));
  t.api.navigate('home'); t.api.navigate('team'); assert.ok(t.$('.team-full [data-staff-offer="mental"][value="0"]').hasAttribute('checked'));
});

test('trop cher ou carrière terminée : bouton bloqué avec la raison', async () => {
  const t = await open(p => { p.money = 500; }); const b = () => t.$('.team-full [data-sign-contract="coach"]');
  assert.ok(!b().disabled); t.choisir('.team-full', 'coach', 1, 8); assert.ok(b().disabled); assert.match(t.$('.team-full [data-resume="coach"]').textContent, /Il vous manque 350/);
  t.choisir('.team-full', 'coach', 0, 8); assert.ok(!b().disabled);
  const r = await open((p, s) => { s.retired = {season: 1, week: 1, dayIndex: s.dayIndex, age: 38, ranking: 400}; });
  assert.ok(r.$$('[data-sign-contract]').every(x => x.disabled));
  r.$('[data-sponsor-action="negotiate"]').onclick(); assert.ok(!r.api.state.player.sponsorContract); assert.ok(!r.api.state.sponsorOfferWithdrawn);
});

test('le choix se voit : couleur et coche', () => {
  const css = readFileSync(new URL('../cartoon.css', import.meta.url), 'utf8');
  assert.match(css, /\.pick label:has\(:checked\)\{background:var\(--lim\)!important/); assert.match(css, /label:has\(:checked\)::before\{content:"✓"/);
});
