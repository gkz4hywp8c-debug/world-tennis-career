/**
 * Publicités. Aucune régie n'est branchée : sans régie, aucun bouton « vidéo » n'apparaît et rien n'est chargé depuis internet.
 * Pour en brancher une : renseigner `regie` avec une fonction qui renvoie true si la vidéo a été vue en entier,
 * après avoir recueilli l'accord du joueur (consentement) et adapté la politique de confidentialité.
 */
let regie = null;
/** Vraies marques affichées autour du court, à remplir après signature : {texte, fond}. Deux au plus. */
export const PARTENAIRES = [];

/** Version d'essai du propriétaire : fausses vidéos et faux panneaux, toujours annoncés comme exemples. */
export const demo = () => typeof document !== 'undefined' && document.querySelector?.('meta[name="wtc-essai"]')?.content === 'pub';
export const videoPossible = () => !!regie || demo();

/** Panneaux du fond du court : vraies marques, sinon le sponsor du joueur dans sa carrière. */
export function panneaux(sponsor = '') {
  if (PARTENAIRES.length) return PARTENAIRES.slice(0, 2);
  if (demo()) return [{texte: 'VOTRE MARQUE', fond: '#ffd93b'}, {texte: 'PUB EXEMPLE', fond: '#c8f13a'}];
  return sponsor ? [{texte: String(sponsor).toUpperCase().slice(0, 22), fond: '#ffd93b'}] : [];
}

function fenetre(html) {
  const v = document.createElement('div'); v.className = 'pub-voile'; v.innerHTML = `<div class="pub-carte" role="dialog" aria-modal="true" tabindex="-1">${html}</div>`;
  document.body.append(v); v.firstChild.focus(); return v;
}
/** Demande au joueur ; « Non merci » est toujours aussi visible que « Regarder ». */
export function proposerVideo(pieces, dessinPiece) {
  return new Promise(fin => {
    const v = fenetre(`<h2>Doubler vos pièces ?</h2><div class="pub-gain">${dessinPiece}<b>+${pieces}</b></div><p>Une vidéo de publicité, seulement si vous le voulez.</p><button type="button" class="primary full" data-oui>Regarder · +${pieces} pièces</button><button type="button" class="secondary full" data-non>Non merci, continuer</button>`);
    v.onclick = e => { const oui = e.target.closest('[data-oui]'); if (!oui && !e.target.closest('[data-non]')) return; v.remove(); fin(!!oui); };
  });
}
/** Renvoie true seulement si la vidéo a été vue en entier. */
export function montrerVideo(secondes = 5) {
  if (regie) return Promise.resolve(regie()).then(r => r === true, () => false);
  if (!demo()) return Promise.resolve(false);
  return new Promise(fin => {
    let reste = secondes;
    const v = fenetre(`<small class="pub-marque">PUBLICITÉ D’EXEMPLE</small><div class="pub-ecran"><b>VOTRE MARQUE</b><span>Une vraie pub dure 15 à 30 secondes</span></div><p role="status" data-reste>Pièces dans ${reste} s</p><button type="button" class="secondary full" data-stop>Arrêter (sans récompense)</button>`);
    const clore = vu => { clearInterval(h); v.remove(); fin(vu); };
    const h = setInterval(() => { reste--; if (reste > 0) { v.querySelector('[data-reste]').textContent = `Pièces dans ${reste} s`; return; } clearInterval(h); v.querySelector('[data-reste]').textContent = 'Merci !'; const b = v.querySelector('[data-stop]'); b.textContent = 'Prendre mes pièces'; b.className = 'primary full'; b.onclick = () => clore(true); }, 1000);
    v.querySelector('[data-stop]').onclick = () => clore(false);
  });
}
