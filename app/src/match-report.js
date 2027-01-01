/** Bilan de match : lit les compteurs du moteur, ne calcule jamais une cause lui-même. */
import {FACTORS} from './engine.js';

/** Le détail n'est gardé que pour les derniers matchs, pour ne pas alourdir la sauvegarde. */
export const REPORTS_KEPT = 30;
const NAMES = {level: 'Niveau', form: 'Forme', confidence: 'Confiance', results: 'Derniers résultats', energy: 'Énergie', stress: 'Stress', surface: 'Surface', tactics: 'Tactique', momentum: 'Élan du match', limit: 'Limite du calcul'};
const SURFACE_HELP = {hard: 'service, retour et puissance', indoor: 'service, volée et précision', clay: 'endurance, régularité et vitesse', grass: 'service, volée et précision'};
const ADVICE = {
  level: () => 'Votre adversaire était plus fort. Progressez par l’entraînement et vos XP, ou visez un tournoi plus accessible.',
  form: () => 'Votre forme était en retrait. Elle remonte avec les victoires et quand votre énergie dépasse 70 %.',
  confidence: () => 'La confiance vous a manqué. Elle remonte avec les victoires : un tournoi plus accessible peut aider.',
  results: () => 'Vos derniers résultats ont pesé. Quelques victoires dans un tournoi plus accessible inverseront la tendance.',
  energy: () => 'Votre énergie a pesé. Reposez-vous avant le prochain match.',
  stress: () => 'Le stress a pesé. Un ou plusieurs jours de repos le font baisser.',
  surface: s => `Cette surface vous convenait moins. Elle s’appuie sur : ${SURFACE_HELP[s] || SURFACE_HELP.hard}.`,
  tactics: () => 'Votre tactique convenait mal à cet adversaire. Essayez une autre stratégie.'
};
/** Après une victoire, ces causes demandent un encouragement, pas un tournoi plus facile. */
const ADVICE_WIN = {
  level: () => 'Belle victoire : le niveau de votre adversaire était supérieur. Continuez à progresser par l’entraînement et vos XP.',
  form: () => 'Vous gagnez malgré une forme en retrait. Gardez votre énergie au-dessus de 70 % pour la faire remonter.',
  confidence: () => 'Vous gagnez malgré une confiance fragile. Cette victoire la fait remonter.',
  results: () => 'Cette victoire inverse la tendance de vos derniers résultats. Continuez ainsi.',
  tactics: () => 'Vous gagnez malgré une tactique mal adaptée à cet adversaire. Une autre stratégie rendra le prochain match plus simple.'
};
const condition = p => ['energy', 'stress', 'confidence', 'form'].map(k => Math.round(Number(p[k]) || 0));
export {condition};

/** Résumé compact rangé dans l'historique. f : effet moyen de chaque cause, en centièmes de point gagné sur 100 points joués. */
export function buildReport(match, before, after) {
  const r = match?.report;
  if (!r?.points || r.sums?.length !== FACTORS.length) return null;
  return {f: r.sums.map(x => Math.round(x / r.points * 1e4)), n: r.points, s: r.serve, r: r.receive, a: r.aces, d: r.doubles,
    e: [r.start[0], match.fatigue[0], r.start[1], match.fatigue[1]].map(Math.round), b: before, c: after};
}
export function keepRecentReports(history) {
  for (const row of history.slice(REPORTS_KEPT)) delete row.report;
}
const valid = r => Array.isArray(r?.f) && r.f.length === FACTORS.length && [r.s, r.r, r.a, r.d, r.e, r.b, r.c].every(Array.isArray);
/** Une cause compte à partir de 0,3 point sur 100. */
const NOTABLE = 30;
const ranked = (r, sign) => FACTORS.map((k, i) => [k, r.f[i]]).filter(([k, v]) => k !== 'limit' && v * sign >= NOTABLE).sort((a, b) => (b[1] - a[1]) * sign);

/** Bilan court : ce qui a aidé, ce qui a pesé, un conseil. */
export function shortReport(row) {
  const r = row?.report;
  if (!valid(r)) return null;
  const names = l => l.slice(0, 2).map(([k]) => NAMES[k].toLowerCase()).join(' et ');
  const plus = ranked(r, 1), minus = ranked(r, -1), total = r.f.reduce((a, b) => a + b, 0), lines = [];
  if (plus.length) lines.push(`Pour vous : ${names(plus)}.`);
  if (minus.length) lines.push(`Contre vous : ${names(minus)}.`);
  const cause = minus.find(([k]) => ADVICE[k]);
  const lucky = row.win && total <= -NOTABLE ? 'Vous avez gagné alors que l’adversaire était favori.' : !row.win && total >= NOTABLE ? 'Vous étiez favori : cette fois, les points se sont mal enchaînés.' : '';
  return {lines, note: lucky, advice: cause ? (row.win && ADVICE_WIN[cause[0]] || ADVICE[cause[0]])(row.surface) : row.win ? 'Rien à corriger : continuez ainsi.' : 'Aucun point faible net : gardez votre préparation.'};
}

const signed = v => `${v >= 5 ? '+' : v <= -5 ? '−' : ''}${(Math.abs(v) / 100).toFixed(1).replace('.', ',')}`;
const share = ([won, all]) => all ? `${Math.round(won / all * 100)} % (${won} sur ${all})` : '—';
/** Tableau détaillé. Que des nombres et des libellés fixes : rien à échapper. */
export function detailReport(row) {
  const r = row?.report;
  if (!valid(r)) return '';
  const line = (name, value, cls = '') => `<div class="report-line"><span>${name}</span><b${cls ? ` class="${cls}"` : ''}>${value}</b></div>`;
  const n = x => Math.round(Number(x) || 0);
  const causes = FACTORS.map((k, i) => [k, Number(r.f[i]) || 0]).filter(([k, v]) => k !== 'limit' || Math.abs(v) >= 5).sort((a, b) => Math.abs(b[1]) - Math.abs(a[1]));
  const total = causes.reduce((a, [, v]) => a + v, 0);
  return `<div class="report"><h4>Ce qui a compté</h4><p class="fine">Points gagnés ou perdus sur 100 points joués, en moyenne.</p>${causes.map(([k, v]) => line(NAMES[k], signed(v), v >= 5 ? 'win' : v <= -5 ? 'loss' : '')).join('')}${line('<strong>Total</strong>', signed(total), total > 0 ? 'win' : total < 0 ? 'loss' : '')}
<h4>Vos points</h4>${line('Gagnés sur votre service', share(r.s.map(n)))}${line('Gagnés en retour', share(r.r.map(n)))}${line('Aces, vous et lui', `${n(r.a[0])} – ${n(r.a[1])}`)}${line('Doubles fautes, vous et lui', `${n(r.d[0])} – ${n(r.d[1])}`)}
<h4>Votre état</h4>${['Énergie', 'Stress', 'Confiance', 'Forme'].map((name, i) => line(name, `${n(r.b[i])} → ${n(r.c[i])}`)).join('')}${line('Fraîcheur en match, vous', `${n(r.e[0])} → ${n(r.e[1])}`)}${line('Fraîcheur en match, adversaire', `${n(r.e[2])} → ${n(r.e[3])}`)}</div>`;
}
/** Bilan court et bouton « Détail ». */
export function reportHtml(row) {
  const s = shortReport(row);
  if (!s) return '';
  return `<div class="match-report"><h4>Bilan</h4>${[...s.lines, s.note].filter(Boolean).map(t => `<p>${t}</p>`).join('')}<p class="report-advice"><b>Conseil :</b> ${s.advice}</p><details><summary>Détail</summary>${detailReport(row)}</details></div>`;
}
