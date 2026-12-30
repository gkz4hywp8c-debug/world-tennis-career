/** Le dernier adversaire du joueur reste-t-il exclu du circuit les semaines où le joueur ne joue pas ? */
import {JEU, moteur, carriere, demarrer, resultat, suivant, inscrire, hasard} from './lib.mjs';
const E = await moteur(); const N = 10;
for (const [niv, rang, lvl] of [['WTT 250', 90, 72], ['Majeur', 60, 80], ['WTT 1000', 30, 82]]) for (const g of [1, 2, 3]) {
  hasard(g); const t = E.TOURNAMENTS.find(t => t.level === niv); const o = await demarrer(carriere(E, {niveau: lvl, semaine: t.week, rang})); const s = o.api.state;
  if (!inscrire(o, t.id)) { console.log(niv, 'refus'); continue; } while (s.activeTournament?.qualMatchesLeft > 0) { resultat(o, true); suivant(o); } resultat(o, true); suivant(o); const rid = o.api.currentOpponent.id; resultat(o, false); o.vider();
  const joue = new Map(); E.advanceWorldWeek(s);
  const r = s.opponents.find(x => x.id === rid), rang0 = r.ranking, pts0 = r.points; const autres = s.opponents.filter(x => x !== r && Math.abs(x.ranking - rang0) <= 10);
  const compte = x => (x.wins || 0) + (x.losses || 0); const a = compte(r), b = autres.map(compte);
  for (let w = 0; w < N; w++) E.advanceWorldWeek(s);
  const moy = autres.reduce((n, x, i) => n + compte(x) - b[i], 0) / autres.length;
  console.log(`${niv} graine ${g} : vainqueur du joueur ${r.name} #${rang0} → #${r.ranking} après ${N} semaines sans jouer ; tournois disputés ${compte(r) - a}, voisins de classement ${moy.toFixed(1)} en moyenne (min ${Math.min(...autres.map((x, i) => compte(x) - b[i]))})`);
}
process.exit(0);
