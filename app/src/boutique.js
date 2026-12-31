/**
 * Boutique de style : apparence seulement, jamais d'effet sur un match.
 * Le porte-pièces a sa propre clé : il survit à une nouvelle carrière et n'entre ni dans la sauvegarde ni dans son export.
 */
import {visage} from './visage.js';

export const BOUTIQUE_KEY = 'wtc-boutique-v1';
export const GAINS = {victoire: 20, defaite: 5, titre: 50, cadeau: 100, video: 20};
export const VIDEOS_PAR_JOUR = 5;
export const RAYONS = {tenue: 'Tenues', tete: 'Tête', raquette: 'Raquettes', stade: 'Stades'};
/** joueur : couleurs du joueur sur le court et sur sa fiche · stade : tribunes et abords (le terrain garde la couleur de sa surface). */
export const ARTICLES = [
  {id: 'tenue-ocean', r: 'tenue', nom: 'Tenue Océan', prix: 120, joueur: {sh: '#35d0ff', so: '#1b1640'}},
  {id: 'tenue-royale', r: 'tenue', nom: 'Tenue Royale', prix: 120, joueur: {sh: '#a78bff', so: '#ffffff'}},
  {id: 'tenue-or', r: 'tenue', nom: 'Tenue Or', prix: 300, joueur: {sh: '#ffd93b', so: '#1b1640', raies: true}},
  {id: 'tenue-champion', r: 'tenue', nom: 'Tenue Champion', prix: 500, joueur: {sh: '#ffffff', so: '#ffd93b', raies: '#ffb02e'}},
  {id: 'bandeau-feu', r: 'tete', nom: 'Bandeau Feu', prix: 60, joueur: {hd: '#ff5a7a'}},
  {id: 'bandeau-ocean', r: 'tete', nom: 'Bandeau Océan', prix: 60, joueur: {hd: '#35d0ff'}},
  {id: 'lunettes-star', r: 'tete', nom: 'Lunettes Star', prix: 250, joueur: {hd: '#35d0ff', lunettes: true}},
  {id: 'couronne', r: 'tete', nom: 'Couronne', prix: 600, joueur: {couronne: true}},
  {id: 'raquette-feu', r: 'raquette', nom: 'Raquette Feu', prix: 100, joueur: {rq: '#ff2f4f'}},
  {id: 'raquette-glace', r: 'raquette', nom: 'Raquette Glace', prix: 100, joueur: {rq: '#8fe3ff'}},
  {id: 'raquette-or', r: 'raquette', nom: 'Raquette Or', prix: 250, joueur: {rq: '#ffd93b'}},
  {id: 'stade-nuit', r: 'stade', nom: 'Stade Nuit', prix: 200, stade: {a: '#1f1a5c', b: '#2a2475', c: '#171347', w: '#35d0ff', w2: '#1fa8d6', sky: ['#0d0a33', '#2a2475'], apron: '#2c2f86'}},
  {id: 'stade-bonbon', r: 'stade', nom: 'Stade Bonbon', prix: 200, stade: {a: '#ff8fc0', b: '#ffa9d0', c: '#e8709f', w: '#8f6bff', w2: '#7450e0', sky: ['#ffb3d9', '#fff0f8'], apron: '#f7a8cf'}},
  {id: 'stade-or', r: 'stade', nom: 'Stade Or', prix: 400, stade: {a: '#d98e12', b: '#eda524', c: '#b87208', w: '#1b1640', w2: '#120e30', sky: ['#ff9d3b', '#ffe9a8'], apron: '#8a5a12'}}
];
const parId = id => ARTICLES.find(a => a.id === id);
const vide = () => ({pieces: GAINS.cadeau, achats: [], porte: {}, matchs: [], dernier: null, videos: {jour: '', n: 0}});
const entier = n => Number.isSafeInteger(n) && n >= 0 ? n : 0;

/** Lit et nettoie. Un contenu abîmé est mis de côté, jamais écrasé sans copie. */
export function lire(store = globalThis.localStorage) {
  let texte = null;
  try { texte = store.getItem(BOUTIQUE_KEY); } catch { return vide(); }
  if (!texte) return vide();
  try {
    const d = JSON.parse(texte); if (!d || typeof d !== 'object' || Array.isArray(d)) throw 0;
    const achats = [...new Set(Array.isArray(d.achats) ? d.achats : [])].filter(x => typeof x === 'string').slice(0, 500), porte = {};
    for (const r of Object.keys(RAYONS)) if (parId(d.porte?.[r])?.r === r && achats.includes(d.porte[r])) porte[r] = d.porte[r];
    return {pieces: entier(d.pieces), achats, porte, matchs: (Array.isArray(d.matchs) ? d.matchs : []).filter(x => typeof x === 'string').slice(-40), dernier: d.dernier && typeof d.dernier.id === 'string' ? {id: d.dernier.id, n: entier(d.dernier.n), double: !!d.dernier.double} : null, videos: {jour: String(d.videos?.jour || ''), n: entier(d.videos?.n)}};
  } catch { try { store.setItem(BOUTIQUE_KEY + ':abime', texte); } catch { /* place insuffisante */ } return vide(); }
}
function ecrire(d, store = globalThis.localStorage) { try { store.setItem(BOUTIQUE_KEY, JSON.stringify(d)); return true; } catch { return false; } }

/** Pièces d'un match, versées une seule fois. Renvoie le nombre de pièces gagnées. */
export function gagnerMatch({id, win, title}, store) {
  const d = lire(store); if (!id || d.matchs.includes(String(id))) return 0;
  const n = (win ? GAINS.victoire : GAINS.defaite) + (title ? GAINS.titre : 0);
  d.pieces += n; d.matchs = [...d.matchs, String(id)].slice(-40); d.dernier = {id: String(id), n, double: false};
  return ecrire(d, store) ? n : 0;
}
const jour = (t = new Date()) => `${t.getFullYear()}-${t.getMonth() + 1}-${t.getDate()}`;
export function videosRestantes(store, t) { const v = lire(store).videos; return v.jour === jour(t) ? Math.max(0, VIDEOS_PAR_JOUR - v.n) : VIDEOS_PAR_JOUR; }
/** Récompense d'une vidéo vue en entier : double les pièces du dernier match, ou montant fixe depuis la boutique. */
export function gagnerVideo({match = false} = {}, store, t) {
  if (!videosRestantes(store, t)) return 0;
  const d = lire(store); if (match && (!d.dernier || d.dernier.double)) return 0;
  const n = match ? d.dernier.n : GAINS.video; if (match) d.dernier.double = true;
  d.pieces += n; d.videos = {jour: jour(t), n: d.videos.jour === jour(t) ? d.videos.n + 1 : 1};
  return ecrire(d, store) ? n : 0;
}
export function acheter(id, store) {
  const a = parId(id), d = lire(store); if (!a) return 'inconnu'; if (d.achats.includes(id)) return 'deja'; if (d.pieces < a.prix) return 'pieces';
  d.pieces -= a.prix; d.achats.push(id); d.porte[a.r] = id; return ecrire(d, store) ? 'ok' : 'stockage';
}
/** Met l'article, ou l'enlève s'il est déjà porté. */
export function porter(id, store) {
  const a = parId(id), d = lire(store); if (!a || !d.achats.includes(id)) return false;
  if (d.porte[a.r] === id) delete d.porte[a.r]; else d.porte[a.r] = id; return ecrire(d, store);
}
/** Apparence complète portée : joueur et stade. */
export function apparence(store) {
  const p = lire(store).porte, o = {joueur: {}, stade: null, id: ''};
  for (const r of Object.keys(RAYONS)) { const a = parId(p[r]); if (!a) continue; Object.assign(o.joueur, a.joueur); if (a.stade) o.stade = a.stade; o.id += a.id + '|'; }
  return o;
}

const K = '#1b1640';
export const piece = (cls = '') => `<svg class="piece ${cls}" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10" fill="#ffd93b" stroke="${K}" stroke-width="2.5"/><path d="M6 8q6 4 0 8M18 8q-6 4 0 8" fill="none" stroke="#fff" stroke-width="2"/></svg>`;
function dessin(a) {
  if (a.r === 'raquette') return `<svg viewBox="0 0 48 48" fill="none" stroke="${K}" stroke-width="3" stroke-linejoin="round" aria-hidden="true"><g transform="rotate(38 24 24)"><path d="M21 30h6v17h-6z" fill="#fff"/><path d="M18 27l6 6 6-6"/><ellipse cx="24" cy="15" rx="12" ry="15" fill="#fff" stroke-width="8"/><ellipse cx="24" cy="15" rx="12" ry="15" stroke="${a.joueur.rq}" stroke-width="3.5"/><path d="M20 2v26M28 2v26M13 10h22M13 19h22" stroke-width="1.3"/></g></svg>`;
  if (a.stade) { const s = a.stade; return `<svg viewBox="0 0 72 60" stroke="${K}" stroke-width="3" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="3" width="66" height="54" rx="8" fill="${s.a}"/><path d="M4.500 13h63" stroke="${s.b}" stroke-width="5"/>${[12, 24, 36, 48, 60].map((x, i) => `<circle cx="${x}" cy="13" r="3" fill="${['#ff5a7a', '#ffd93b', '#35d0ff', '#7cf05a', '#fff'][i]}" stroke="none"/>`).join('')}<path d="M4.500 21h63v7h-63z" fill="${s.w}" stroke="none"/><path d="M4.500 28h63v21q0 6-6 6h-51q-6 0-6-6z" fill="${s.apron}" stroke="none"/><path d="M24 31h24l9 20H15z" fill="#2f8bff" stroke="#fff" stroke-width="2"/><path d="M18 40h36" stroke="#fff" stroke-width="2"/></svg>`.replace(/4\.500/g, '4.5'); }
  return visage('content', a.joueur);
}
export function pageBoutique({videos = 0, demo = false} = {}, store) {
  const d = lire(store);
  const carte = a => {
    const eu = d.achats.includes(a.id), mis = d.porte[a.r] === a.id, manque = a.prix - d.pieces;
    const bouton = eu ? `<button type="button" data-porter="${a.id}" class="${mis ? 'mis' : 'eu'}" aria-pressed="${mis}">${mis ? 'Porté ✓' : 'Mettre'}</button>` : `<button type="button" data-acheter="${a.id}"${manque > 0 ? ' class="cher"' : ''} aria-label="${a.nom}, ${a.prix} pièces">${piece()}${a.prix}</button>`;
    return `<article class="article ${mis ? 'porte' : ''}"><div class="vitrine ${a.r}">${dessin(a)}</div><h3>${a.nom}</h3>${bouton}</article>`;
  };
  return `<header class="page-head lean boutique-tete"><h1>Boutique</h1><div class="bourse" role="status" aria-label="${d.pieces} pièces">${piece()}${d.pieces}</div></header>
<p class="boutique-regle">Victoire +${GAINS.victoire} · Défaite +${GAINS.defaite} · Tournoi gagné +${GAINS.titre}</p>
${videos ? `<button type="button" class="primary full" data-video="boutique">Regarder une vidéo · +${GAINS.video} pièces</button><p class="boutique-regle">Encore ${videos} aujourd’hui.</p>` : ''}
${Object.entries(RAYONS).map(([r, nom]) => `<h2 class="rayon">${nom}</h2><div class="articles">${ARTICLES.filter(a => a.r === r).map(carte).join('')}</div>`).join('')}
${demo ? `<h2 class="rayon">Packs de pièces</h2><p class="boutique-regle">Exemple seulement : aucun vrai paiement.</p><div class="articles">${[['500 pièces', '1,99 €'], ['1500 pièces', '4,99 €']].map(([n, p]) => `<article class="article"><div class="vitrine">${piece('grande')}</div><h3>${n}</h3><button type="button" data-pack-exemple>${p}</button></article>`).join('')}</div>` : ''}
<p class="boutique-regle">Le style ne change jamais le résultat d’un match. Vos pièces et vos tenues restent sur cet appareil, même avec une nouvelle carrière.</p>`;
}
