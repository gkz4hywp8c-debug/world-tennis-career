import {piece} from './boutique.js';
/** Images du thème Cartoon : court d'un tournoi, drapeau, dessin des qualités, écran de victoire. Décor seulement, aucune règle du jeu. */
const INK = '#1b1640';
const COURTS = {hard: ['#2f8bff', '#17b39c'], clay: ['#ff8a45', '#2fae5f'], grass: ['#57c93f', '#1f8a4c'], indoor: ['#1fb5c9', '#4b3bb0']};
const PUBLIC = ['#ff5a7a', '#ffd93b', '#35d0ff', '#c8f13a', '#ffffff', '#ff9d3b'];
const GRADINS = Array.from({length: 66}, (_, i) => { const r = Math.floor(i / 22); return `<circle cx="${(i % 22) * 17 + r * 6}" cy="${8 + r * 13}" r="6.5" fill="${PUBLIC[(i * 7 + r) % 6]}"/>`; }).join('');
/** Le court de la surface, vu des tribunes. */
export function imageCourt(surface) {
  const [court, autour] = COURTS[surface] || COURTS.hard;
  return `<svg class="image-court" viewBox="0 0 360 96" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><rect width="360" height="96" fill="#7a5cf0"/>${GRADINS}<path d="M0 42h360v14H0z" fill="#ff5a7a"/><path d="M0 56h360v40H0z" fill="${autour}"/><path d="M112 61h136l64 40H48z" fill="${court}" stroke="#fff" stroke-width="3"/><path d="M180 74v22" stroke="#fff" stroke-width="2.5"/><path d="M78 68h204v11H78z" fill="#1b164055" stroke="#fff" stroke-width="2.5"/></svg>`;
}
const DRAPEAUX = {France: '🇫🇷', Belgique: '🇧🇪', Suisse: '🇨🇭', Canada: '🇨🇦', Espagne: '🇪🇸', Italie: '🇮🇹', 'États-Unis': '🇺🇸', Australie: '🇦🇺', 'Royaume-Uni': '🇬🇧', Allemagne: '🇩🇪', Japon: '🇯🇵'};
export const drapeau = pays => DRAPEAUX[pays] || '🌍';
/** Niveau affiché sur la carte : moyenne des qualités. Jamais utilisé en match. */
export function niveau(attrs = {}) { const v = Object.values(attrs).map(Number).filter(Number.isFinite); return v.length ? Math.round(v.reduce((a, b) => a + b, 0) / v.length) : 0; }
/** Six qualités sur un hexagone. Chaque valeur est écrite : le dessin n'est jamais la seule information. */
export function dessinQualites(points) {
  const at = (i, r) => { const a = -Math.PI / 2 + i * 2 * Math.PI / points.length; return [130 + Math.cos(a) * r, 104 + Math.sin(a) * r].map(x => Number(x.toFixed(1))); };
  const tour = f => points.map((p, i) => at(i, f(p)).join()).join(' ');
  const noms = points.map(([nom, v], i) => { const [x, y] = at(i, 92), c = Math.abs(x - 130) < 4; return `<text x="${x}" y="${y + (y < 104 && c ? -1 : c ? 9 : 4)}" text-anchor="${c ? 'middle' : x > 130 ? 'start' : 'end'}">${nom} ${Math.round(v)}</text>`; }).join('');
  return `<svg class="dessin-qualites" viewBox="-34 0 328 208" role="img" aria-label="${points.map(([n, v]) => `${n} ${Math.round(v)}`).join(', ')}"><polygon points="${tour(() => 82)}" fill="#f1eeff" stroke="#1b164040" stroke-width="2"/>${[55, 27].map(r => `<polygon points="${tour(() => r)}" fill="none" stroke="#1b164030" stroke-width="2"/>`).join('')}<polygon points="${tour(([, v]) => Math.max(0, Math.min(100, Number(v) || 0)) * .82)}" fill="#35d0ffaa" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>${noms}</svg>`;
}
const CONFETTIS = `<div class="confettis" aria-hidden="true">${Array.from({length: 44}, (_, i) => `<i style="left:${(i * 37) % 100}%;top:${(i * 53) % 70}%;width:${7 + i % 3 * 3}px;height:${12 + i % 2 * 5}px;background:${PUBLIC[i % 6]};rotate:${i * 41}deg;animation-delay:${i % 11 * -.35}s"></i>`).join('')}</div>`;
/**
 * Écran de victoire : mêmes lignes que le résumé du match, rangées en score, gains et nouvelles.
 * Une ligne inconnue reste affichée telle quelle : aucune information ne se perd.
 */
export function ecranVictoire({message, title, opponent, report}, {esc, visage}) {
  const cases = [], infos = []; let score = '';
  for (const l of String(message).split('\n')) {
    const [, nom, v] = /^(Score|Gains|Boutique|Classement) : (.+)$/.exec(l) || [];
    if (/^VICTOIRE !$/.test(l) || !l.trim()) continue;
    if (nom === 'Score') score = v;
    else if (nom) cases.push([{Gains: '💰', Boutique: piece(), Classement: '📈'}[nom], nom === 'Classement' ? v : '+' + v.replace(/^\+/, '').replace(/ pièces$/, ''), {Gains: 'Gains', Boutique: 'Pièces', Classement: 'Classement'}[nom]]);
    else infos.push(l);
  }
  const ordre = ['Gains', 'Pièces', 'Classement']; cases.sort((a, b) => ordre.indexOf(a[2]) - ordre.indexOf(b[2]));
  return `${CONFETTIS}<div class="result-badge">${title ? 'TOURNOI GAGNÉ' : 'VICTOIRE !'}</div><div class="fete-joueur">${visage}${title ? '<span class="fete-coupe" aria-hidden="true">🏆</span>' : ''}</div>
<div class="fete-score">${opponent ? `<small>Vous avez battu ${esc(opponent)}</small>` : ''}<b>${esc(score.split(' ').join(' · '))}</b></div>
<div class="fete-gains">${cases.map(([i, v, n]) => `<div><span aria-hidden="true">${i}</span><b>${esc(v)}</b><small>${n}</small></div>`).join('')}</div>
${infos.length ? `<div class="fete-infos">${infos.map(l => `<p>${esc(l)}</p>`).join('')}</div>` : ''}${report ? `<details class="fete-bilan"><summary>Voir le bilan du match</summary>${report}</details>` : ''}`;
}
