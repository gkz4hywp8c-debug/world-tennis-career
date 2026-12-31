/** Visage cartoon du joueur, dans le même style que le court. Purement décoratif : ne lit que la forme du moment. */
const INK='#1b1640';
/** Humeur affichée : content si le joueur est bien, inquiet s’il est épuisé ou à bout, neutre sinon. */
export function humeur(p = {}) {
  const e = Number(p.energy ?? 60), s = Number(p.stress ?? 30);
  return e < 35 || s > 70 ? 'inquiet' : e >= 65 && s <= 45 ? 'content' : 'neutre';
}
const BOUCHE = {
  content: `<path d="M36 62h28a14 13 0 0 1-28 0z" fill="#7a1020" stroke="${INK}" stroke-width="3"/><path d="M38 63h24v4H38z" fill="#fff"/>`,
  inquiet: `<path d="M40 71q10-9 20 0" fill="none" stroke="${INK}" stroke-width="4" stroke-linecap="round"/><path d="M29 40l12-4M71 40l-12-4" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>`,
  neutre: `<path d="M41 66q9 5 18 0" fill="none" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>`
};
export function visage(mood = 'neutre') {
  const oeil = x => `<ellipse cx="${x}" cy="49" rx="7.5" ry="9.5" fill="#fff"/><ellipse cx="${x}" cy="50.5" rx="4" ry="5.6" fill="${INK}"/><circle cx="${x - 1.5}" cy="48" r="1.7" fill="#fff"/>`;
  return `<svg class="visage" viewBox="0 0 100 100" width="100%" height="100%" aria-hidden="true"><path d="M12 100q4-24 38-24t38 24z" fill="#c8f13a" stroke="${INK}" stroke-width="5"/><ellipse cx="50" cy="48" rx="31" ry="34" fill="#ffc79a" stroke="${INK}" stroke-width="9"/><path d="M19.500 41a31 34 0 0 1 61 0z" fill="#7a3b12"/><path d="M21.600 34h56.800a33 33 0 0 1 2.300 9H19.300a33 33 0 0 1 2.300-9z" fill="#fff"/>${oeil(37)}${oeil(63)}${BOUCHE[mood] || BOUCHE.neutre}</svg>`.replace(/(\d)\.(\d)00/g, '$1.$2');
}
