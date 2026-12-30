/** Bilan de saison et records : tout est relu dans l'historique, rien de nouveau n'est calculé ni versé. */
const isTeam = x => x?.category === 'team' || x?.level === 'Compétition par équipes';
/** Une sauvegarde modifiée à la main peut contenir du texte : seuls des nombres sortent d'ici. */
const count = v => Math.max(0, Math.round(Number(v)) || 0);
const rank = v => Number(v) > 0 && Number(v) < 9999 ? Number(v) : null;
const best = rows => rows.filter(h => h.win && rank(h.opponentRanking)).reduce((a, h) => !a || h.opponentRanking < a.opponentRanking ? h : a, null);
const bySeason = rows => { const m = new Map(); for (const h of rows) if (Number(h.season) > 0) (m.get(h.season) || m.set(h.season, []).get(h.season)).push(h); return m; };

export function seasonReview(state, season) {
  const entry = (state.seasonArchive || []).find(a => a.season === season);
  if (!entry) return null;
  const p = state.player, before = (state.seasonArchive || []).find(a => a.season === season - 1), rows = (p.history || []).filter(h => h.season === season);
  const ranks = (p.rankingHistory || []).filter(r => r.season === season).map(r => rank(r.ranking)).filter(Boolean), solo = rows.filter(h => !isTeam(h));
  const surfaces = Object.entries(rows.reduce((m, h) => { const s = m[h.surface] ||= {w: 0, n: 0}; s.n++; if (h.win) s.w++; return m; }, {})).filter(([, s]) => s.n >= 5).sort((a, b) => b[1].w / b[1].n - a[1].w / a[1].n);
  const goals = entry.objectives?.goals || [];
  return {
    season, wins: count(entry.wins), losses: count(entry.losses), titles: count(entry.titles), ranking: rank(entry.ranking), previous: rank(before?.ranking), previousWins: before ? count(before.wins) : null,
    bestRanking: Math.min(...ranks, rank(entry.ranking) || Infinity), points: count(entry.points),
    trophies: (p.trophyHistory || []).filter(t => t.season === season && !isTeam(t)).map(t => t.tournament),
    finals: solo.filter(h => Number(h.round) === 2).length, bestWin: best(rows), prize: rows.reduce((a, h) => a + (Number(h.prize) || 0), 0),
    surface: surfaces[0] ? {name: surfaces[0][0], wins: surfaces[0][1].w, played: surfaces[0][1].n} : null,
    goals: {done: goals.filter(g => g.claimed).length, total: goals.length}
  };
}
export function personalRecords(state) {
  const p = state.player, rows = p.history || [], seasons = [...bySeason(rows)].map(([season, l]) => ({season, wins: l.filter(h => h.win).length}));
  const archive = state.seasonArchive || [], top = (list, key) => list.reduce((a, x) => (x[key] || 0) > (a?.[key] || 0) ? x : a, null), end = archive.filter(a => rank(a.ranking)).reduce((a, x) => !a || x.ranking < a.ranking ? x : a, null);
  return {bestWin: best(rows), topTen: rows.filter(h => h.win && rank(h.opponentRanking) && h.opponentRanking <= 10).length, wins: top(seasons, 'wins'), titles: top([...archive, {season: state.season, titles: p.seasonStats?.titles || 0}], 'titles'), seasonEnd: end, prize: top(rows, 'prize')};
}

/** f : esc, money, label de l'application. */
export function seasonReviewHtml(r, {esc, money, label}) {
  if (!r) return '';
  const line = (name, value) => `<div class="report-line"><span>${name}</span><b>${value}</b></div>`;
  const move = r.previous && r.ranking ? r.previous - r.ranking : 0;
  const words = r.titles ? `Une saison avec ${r.titles} titre${r.titles > 1 ? 's' : ''}.` : r.finals ? 'Une finale jouée : le titre se rapproche.' : move > 0 ? 'Vous progressez au classement.' : r.wins + r.losses === 0 ? 'Aucun match joué cette saison.' : 'Une saison pour apprendre.';
  return `<div class="match-report season-review"><p>${words}</p>${line('Classement final', r.ranking ? `#${r.ranking}${move ? ` (${move > 0 ? '▲' : '▼'} ${Math.abs(move)})` : ''}` : '—')}${Number.isFinite(r.bestRanking) ? line('Meilleur rang de la saison', `#${r.bestRanking}`) : ''}${line('Victoires – défaites', `${r.wins} – ${r.losses}`)}${r.previousWins != null ? line('Victoires la saison d’avant', r.previousWins) : ''}${line('Finales jouées', r.finals)}${line('Gains en match', money(r.prize))}${line('Objectifs réussis', `${r.goals.done} sur ${r.goals.total}`)}${r.surface ? line('Meilleure surface', `${label(r.surface.name)} (${r.surface.wins} sur ${r.surface.played})`) : ''}${r.bestWin ? `<p><b>Plus belle victoire :</b> ${esc(r.bestWin.opponent)}, #${Number(r.bestWin.opponentRanking)}, à ${esc(r.bestWin.tournament)}.</p>` : ''}${r.trophies.length ? `<p><b>Titres :</b> ${r.trophies.map(esc).join(', ')}.</p>` : ''}</div>`;
}
