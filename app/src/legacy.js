/** Fin de carrière et grands joueurs. La retraite est un simple repère : elle n'efface et ne modifie rien. */
import {seasonReview} from './season-review.js';

export const RETIREMENT_AGE = 32;
const count = v => Math.max(0, Math.round(Number(v)) || 0);
const rank = v => Number(v) > 0 && Number(v) < 9999 ? Math.round(Number(v)) : null;
/** Une carrière reprise ensuite (ancienne version du jeu, retour à la compétition) n'est plus à la retraite. */
export const isRetired = state => !!state?.retired && state.retired.dayIndex === state.dayIndex;
export const canRetire = state => !isRetired(state) && (Number(state?.player?.age) || 0) >= RETIREMENT_AGE;

export function careerSummary(state) {
  const p = state.player, stats = p.stats || {}, archive = state.seasonArchive || [];
  const seasons = [...archive, {season: state.season, ranking: p.ranking, titles: p.seasonStats?.titles, wins: p.seasonStats?.wins}];
  const best = seasons.filter(a => rank(a.ranking)).reduce((a, x) => !a || x.ranking < a.ranking || (x.ranking === a.ranking && count(x.titles) > count(a.titles)) ? x : a, null);
  const rival = Object.values(state.rivalries || {}).filter(r => (r?.meetings || []).length > 1).sort((a, b) => b.meetings.length - a.meetings.length)[0];
  return {
    seasons: count(state.season), age: count(p.age), wins: count(stats.wins), losses: count(stats.losses ?? stats.played - stats.wins), titles: count(stats.titles), finals: count(stats.finals), prize: count(stats.prizeMoney),
    best: Math.min(rank(p.bestRanking) || 9999, rank(p.ranking) || 9999), bestSeason: best ? {season: count(best.season), ranking: rank(best.ranking), titles: count(best.titles)} : null,
    majors: (p.trophyHistory || []).filter(t => /Majeur|Grand Chelem/i.test(t.level || '')).length,
    trophies: (p.trophyHistory || []).slice(-60).map(t => ({tournament: t.tournament, season: count(t.season)})),
    rival: rival ? {name: rival.name, meetings: rival.meetings.length} : null, last: seasonReview(state, state.season - 1)
  };
}
const line = (name, value) => `<div class="report-line"><span>${name}</span><b>${value}</b></div>`;
const s = n => n > 1 ? 's' : '';
export function summaryHtml(state, {esc, money}) {
  const c = careerSummary(state);
  return `<div class="match-report career-summary">${line('Saisons jouées', c.seasons)}${line('Meilleur classement', c.best < 9999 ? `#${c.best}` : '—')}${line('Titres', c.titles)}${line('Majeurs', c.majors)}${line('Finales', c.finals)}${line('Victoires – défaites', `${c.wins} – ${c.losses}`)}${line('Gains en match', money(c.prize))}${c.bestSeason ? line('Meilleure saison', `Saison ${c.bestSeason.season} · #${c.bestSeason.ranking}`) : ''}${c.rival ? line('Plus grand rival', `${esc(c.rival.name)} (${c.rival.meetings} matchs)`) : ''}${c.trophies.length ? `<details><summary>Voir les titres</summary>${c.trophies.map(t => line(esc(t.tournament), `Saison ${t.season}`)).join('')}</details>` : ''}</div>`;
}
/** Page affichée à la place des écrans de jeu quand la carrière est terminée. */
export function retiredPage(state, tools) {
  const p = state.player, r = state.retired;
  return `<header class="page-head"><div><h1>Carrière terminée</h1><p class="muted">${tools.esc(p.firstName)} ${tools.esc(p.lastName)} a pris sa retraite à ${count(r.age)} ans, saison ${count(r.season)}.</p></div></header><section class="panel"><h3>Votre carrière</h3>${summaryHtml(state, tools)}</section>
<section class="panel"><h3>Et maintenant ?</h3><p>Votre carrière reste enregistrée. Vous pouvez la consulter et l’exporter.</p><div class="retire-actions"><button type="button" class="primary" data-export-now>Exporter</button><button type="button" class="secondary" data-view="honors">Voir le palmarès</button><button type="button" class="secondary" data-unretire>Reprendre la compétition</button></div></section>`;
}
/** Bas de la page Carrière, à partir de 32 ans. */
export function retirePanel(state) {
  if (!canRetire(state)) return '';
  return `<section class="panel retire-panel"><h3>Fin de carrière</h3><p>Vous avez ${count(state.player.age)} ans. Vous pouvez arrêter quand vous le souhaitez, ou continuer : rien ne vous y oblige.</p><button type="button" class="secondary" data-retire>Prendre ma retraite</button></section>`;
}
/** Champions du circuit partis à la retraite depuis que le jeu les note. */
export function legendsHtml(state, {esc}) {
  const list = (Array.isArray(state.legends) ? state.legends : []).filter(l => l && typeof l === 'object').slice(0, 30);
  if (!list.length) return '<p class="muted">Les joueurs du Top 10 qui quittent le circuit apparaîtront ici.</p>';
  return list.map(l => `<div class="history-line legend"><span><b>${esc(l.name)}</b><small>Meilleur rang de fin de saison : #${rank(l.best) || '—'} · ${count(l.topTen)} saison${s(count(l.topTen))} dans le Top 10</small><small>${count(l.titles)} tournoi${s(count(l.titles))} gagné${s(count(l.titles))} · retraite à ${count(l.age)} ans, saison ${count(l.season)}</small></span></div>`).join('');
}
