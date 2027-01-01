/** Petits dessins de l'entraînement et de l'album. Ils sont décoratifs : le texte est toujours écrit à côté. */
const DESSINS = {
  forehand: '<g transform="rotate(38 24 24)"><path d="M21 30h6v17h-6z" fill="#fff"/><ellipse cx="24" cy="16" rx="12" ry="14" fill="#fff" stroke-width="7"/><ellipse cx="24" cy="16" rx="12" ry="14" fill="none" stroke="#ff5a7a"/><path d="M19 4v24M29 4v24M13 11h22M13 20h22" stroke-width="1.2"/></g>',
  serve: '<circle cx="24" cy="24" r="19" fill="#c8f13a"/><path d="M9 12q13 12 0 24M39 12q-13 12 0 24" fill="none" stroke="#fff"/>',
  speed: '<path d="M5 15l11 2 9 9q14 1 18 8v5H5z" fill="#fff"/><path d="M5 34h38M18 21l5-3M22 25l5-3"/>',
  repos: '<path d="M5 10v31M43 27v14M5 34h38" fill="none"/><path d="M5 22h38v12H5z" fill="#8f6bff"/><rect x="9" y="15" width="13" height="10" rx="4" fill="#fff"/>',
  recovery: '<rect x="6" y="14" width="36" height="28" rx="6" fill="#fff"/><path d="M17 14V7h14v7" fill="none"/><path d="M21 20h6v5h5v6h-5v5h-6v-5h-5v-6h5z" fill="#ff5a7a"/>',
  coupe: '<path d="M14 9H5c0 9 4 13 10 13M34 9h9c0 9-4 13-10 13" fill="none"/><path d="M13 6h22v12c0 15-22 15-22 0z" fill="#fff"/><path d="M24 29v7M14 43h20l-3-7H17z" fill="#fff"/>'
};
export const dessin = nom => `<svg class="dessin" viewBox="0 0 48 48" aria-hidden="true" stroke="#1b1640" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">${DESSINS[nom] || ''}</svg>`;

/** Les pages de l'album, du plus petit tournoi au plus grand. */
const ORDRE = ['WTT Futures 15', 'WTT Futures 25', 'WTT Contender 50', 'WTT Contender 75', 'WTT Contender 100', 'WTT 250', 'WTT 500', 'WTT 1000', 'Compétition par équipes', 'Majeur', 'WTT Finals'];
const NOMS = {'Compétition par équipes': 'Par équipes', 'WTT Futures 15': 'Futures 15', 'WTT Futures 25': 'Futures 25', 'WTT Contender 50': 'Contender 50', 'WTT Contender 75': 'Contender 75', 'WTT Contender 100': 'Contender 100'};
/** titres : trophées gagnés avec leur `niveau` ; un autocollant par catégorie de tournoi, gris tant qu'elle n'est pas gagnée. */
export function album(niveaux, titres, esc) {
  const rang = n => { const i = ORDRE.indexOf(n); return i < 0 ? ORDRE.length : i; }, pages = [...new Set(niveaux)].sort((a, b) => rang(a) - rang(b));
  const cases = pages.map(n => ({n, gagnes: titres.filter(t => t.niveau === n)})), ok = cases.filter(c => c.gagnes.length).length;
  return `<section class="panel album"><div class="section-title"><h3>Mon album</h3><span class="tag gold">${ok} / ${cases.length}</span></div><ul class="autocollants">${cases.map(({n, gagnes}, i) => {
    const nom = esc(NOMS[n] || n), saisons = [...new Set(gagnes.map(g => Number(g.season)).filter(Boolean))], der = Math.max(...saisons);
    return gagnes.length ? `<li class="autocollant colle c${i % 5}">${dessin('coupe')}<b>${nom}</b><small>${saisons.length ? `Saison ${der}` : 'Gagné'}</small>${gagnes.length > 1 ? `<em>×${gagnes.length}</em>` : ''}</li>` : `<li class="autocollant"><i aria-hidden="true">?</i><b>${nom}</b><small>À gagner</small></li>`;
  }).join('')}</ul></section>`;
}
