/** Fabrique des carrières avec une ancienne version (jouées dans sa propre application) et écrit le contenu brut du stockage.
 *  JEU=<ancienne version> node fabrique.mjs x <nom> <semaines> <dossier de sortie> */
import {JEU, moteur, carriere, demarrer, pause, hasard, stockage, ouvrir} from './lib.mjs'; import {writeFileSync} from 'node:fs';
const [nom, semaines, sortie] = [process.argv[3], +process.argv[4], process.argv[5]]; const E = await moteur(); hasard(77);
const ecrire = (o, etape) => { o.api.persist?.(); writeFileSync(`${sortie}/${nom}--${etape}.json`, JSON.stringify(o.store.tout())); };
const stop = o => { o.api.stopPointAnimation?.(); o.api.clearAutoPoint?.(); };
for (const [profil, niveau, rang] of [['jeune', 50, null], ['bon', 72, 90]]) {
  const st = carriere(E, {niveau, rang, argent: 90000}); st.version = E.SAVE_VERSION || '9.0.0'; const o = await demarrer(st, JEU, 60 * 1024 * 1024); if (!o.api.state) { console.log(nom, 'ne démarre pas', o.textes()); continue; }
  const s = () => o.api.state; let enCours = false, actif = false, tours = 0;
  const jouer = () => { const m = o.api.match; stop(o); E.finishMatchSafely ? E.finishMatchSafely(s().player, o.api.currentOpponent, m, {}) : 0; if (!m.finished) { for (let i = 0; i < 900 && !m.finished; i++) E.playPointResolved ? E.playPointResolved(s().player, o.api.currentOpponent, m, {}) : E.playPoint(s().player, o.api.currentOpponent, m, {}); } if (!m.finished) return false; o.api.completeMatch(); stop(o); (o.document.querySelector('.result-continue') || [...o.document.querySelectorAll('.notice button')][0])?.click(); stop(o); o.vider(); return true; };
  for (let w = 0; w < semaines; w++) { const p = s().player; p.injury = null; if (p.energy < 60) p.energy = 90; const t = s().tournaments.filter(t => t.week === s().week && t.category !== 'finals' && t.category !== 'team' && p.ranking <= (t.maxRank ?? 9999) && t.status === 'À venir').sort((a, b) => b.points - a.points)[0];
    if (t && w % 2 === 0) { o.api.enterTournament(t.id); stop(o); if (!enCours && w > 6 && o.api.match) { ecrire(o, `${profil}-match-en-cours`); enCours = true; } for (let i = 0; i < 9 && s().activeTournament; i++) { if (!o.api.match || o.api.match.finished) { if (!o.api.startNextTournamentMatch) break; if (!actif) { ecrire(o, `${profil}-entre-deux-tours`); actif = true; } o.api.startNextTournamentMatch(); stop(o); if (!o.api.match) break; } if (!jouer()) break; tours++; } }
    if (o.api.match && !o.api.match.finished) jouer(); const av = s().week; o.api.advanceWeek(); await pause(1); stop(o); o.bouton('Confirmer')?.click(); await pause(1); o.vider(); if (s().week === av) { o.api.match && (o.api.match = null); s().activeTournament = null; o.api.advanceWeek(); await pause(1); o.vider(); } }
  ecrire(o, `${profil}-fin`); console.log(nom, profil, 'saison', s().season, 'semaine', s().week, 'matchs', s().player.stats.played, 'rang', s().player.ranking, 'version', s().version); }
process.exit(0);
