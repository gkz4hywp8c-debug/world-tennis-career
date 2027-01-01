/**
 * Tutoriel « Le guide » : une balle montre chaque bouton sur les vrais écrans.
 * Le module ne modifie jamais la carrière : il lit des copies, change d'écran, et garde sa progression dans sa propre note.
 */
import {PracticeMatch} from './tutorial-match.js';
import {PLAY_PLANS} from './match-screen.js';
import {ico} from './icons.js';

export const TUTORIAL_KEY = 'wtc-tutorial-v1';
export const STAGES = ['Bienvenue', 'Votre joueur', 'Les onglets', 'Match amical', 'L’énergie', 'La saison', 'C’est parti'];
const nav = v => [`.mobile-nav [data-view="${v}"]`, `.primary-nav [data-view="${v}"]`];
/**
 * s : étape · view : écran · at : élément éclairé · tap : le joueur doit toucher cet élément · m : match amical en cours
 * Chaque texte est court et décrit une règle réelle du jeu.
 */
export const STEPS = [
  {s: 0, view: 'home', id: 'welcome', big: true, joy: true, text: i => `<b>Salut ${i.first} !</b><br>Je suis votre guide. Je vous montre comment devenir le meilleur joueur du monde ?`},
  {s: 1, view: 'home', at: ['.hero-stats'], text: i => `Votre carte d’identité. Vous êtes <b>n° ${i.rank}</b> mondial. Ici, vous voyez aussi vos points et votre argent.`},
  {s: 1, view: 'home', at: ['.status-gauges'], text: () => 'Ces 4 jauges changent votre niveau en match. Avec beaucoup d’<b>énergie</b> et peu de <b>stress</b>, vous jouez mieux.'},
  {s: 2, view: 'home', at: nav('tournaments'), tap: 'tournaments', text: () => 'Où sont les tournois ? Touchez <mark>Calendrier</mark>.'},
  {s: 2, view: 'tournaments', joy: true, at: ['.tournament-panel'], text: () => 'Bien joué ! Touchez une ville sur la carte pour voir son tournoi : <b>surface</b>, <b>argent</b> et <b>points</b>. « S’inscrire » vous fait entrer dedans.'},
  {s: 2, view: 'tournaments', at: ['.sous-onglets [data-view="ranking"]'], tap: 'ranking', text: () => 'En haut de l’écran, il y a d’autres pages. Touchez <mark>Classement</mark>.'},
  {s: 2, view: 'ranking', at: ['.sous-onglets'], joy: true, text: () => 'Voilà ! <b>Classement</b>, <b>Race</b> et <b>Rivalités</b> sont toujours rangés ici.'},
  {s: 2, view: 'ranking', at: nav('training'), tap: 'training', text: () => 'Pour progresser, touchez <mark>Entraînement</mark>.'},
  {s: 2, view: 'training', at: ['.train-actions .train-option'], text: () => 'Une séance améliore une qualité. Elle coûte de l’<b>argent</b> et de l’<b>énergie</b>.'},
  {s: 2, view: 'training', at: nav('team'), tap: 'team', text: () => 'Et l’argent ? Touchez <mark>Carrière</mark>.'},
  {s: 2, view: 'team', at: ['.finance-strip'], text: () => 'Votre argent est ici. Plus bas : votre <b>sponsor</b>, votre <b>équipe</b> et votre <b>sauvegarde</b>.'},
  {s: 2, view: 'team', at: ['.sous-onglets'], text: () => 'Ici aussi, regardez en haut : votre <b>fiche joueur</b>, vos <b>stats</b>, votre <b>palmarès</b> et votre <b>historique</b>.'},
  {s: 2, view: 'home', at: ['.sous-onglets'], text: () => 'Et sur l’Accueil : vos <b>objectifs</b>, les <b>actualités</b>, la <b>boutique</b> et les <b>options</b>.'},
  {s: 3, view: 'home', at: nav('match'), tap: 'practice', id: 'practice', skip: 'Sans match', text: () => 'On essaie un <b>match amical</b> ? Il ne compte pas : ni points, ni argent, ni fatigue. Touchez <mark>Match</mark>.'},
  {s: 3, m: 'ready', at: ['.sb-grid'], joy: true, text: () => 'Le score : <b>sets</b>, <b>jeux</b>, <b>points</b>. La petite balle jaune montre qui sert.'},
  {s: 3, m: 'ready', id: 'watch', next: 'Voir un échange', text: () => 'Les joueurs jouent <b>tout seuls</b>. Vous, vous dirigez. Regardez ce point !'},
  {s: 3, m: 'run', at: ['#togglePause'], tap: 'press', low: true, text: i => `${i.point === 0 ? 'Point pour vous !' : i.point === 1 ? 'Point pour l’autre. Ça arrive !' : 'Voilà !'} Besoin de souffler ? Touchez <mark>Pause</mark>.`},
  {s: 3, m: 'paused', at: ['#togglePause'], tap: 'press', low: true, joy: true, text: () => 'Parfait ! Touchez encore pour <mark>reprendre</mark>.'},
  {s: 3, m: 'run', at: ['#cycleSpeed'], tap: 'press', text: () => 'Trop lent ? Ce bouton <mark>accélère</mark> : ×1, ×2, ×3.'},
  {s: 3, m: 'run', at: ['#toggleCam'], tap: 'press', low: true, text: () => 'Vous voulez voir le court d’en haut ? Touchez <mark>2D</mark>.'},
  {s: 3, m: 'run', at: ['#toggleCam'], tap: 'press', low: true, text: () => 'Voilà la vue du dessus. Touchez <mark>3D</mark> pour revenir.'},
  {s: 3, m: 'paused', id: 'plan', text: () => 'Entre deux sets, vous choisissez un <b>plan de jeu</b>. Lequel pour ce match ?'},
  {s: 3, m: 'paused', at: ['.match-action-bar'], id: 'free', next: 'Finir le set', text: () => '<b>Moments forts</b> ne montre que les points importants. <b>Finir</b> termine tout de suite. À vous : vous menez 5 jeux à 4 !'},
  {s: 3, m: 'over', id: 'result', joy: true, text: i => i.result?.won ? `<b>Set gagné ${i.result.games.join('-')} !</b> Vous savez diriger un match.` : `Set perdu ${(i.result?.games || []).join('-')}. Pas grave, <b>rien n’est compté</b> ! Vous savez diriger un match.`},
  {s: 4, view: 'training', at: ['[data-rest="1"]'], text: () => 'Les matchs fatiguent. Sous 90 % d’énergie, vous perdez des points. <b>Reposez-vous ici</b> : le repos fait passer des jours.'},
  {s: 5, view: 'ranking', at: ['.rk-hero'], text: () => 'Plus vous gagnez de <b>points</b>, plus vous montez. Chaque point compte <b>un an</b>, puis disparaît.'},
  {s: 5, view: 'tournaments', at: ['.defend'], text: () => 'Ici, vous voyez les points qui vont bientôt disparaître. À vous de les <b>défendre</b> en gagnant à nouveau !'},
  {s: 5, view: 'home', at: ['.hero-cta'], text: i => i.busy ? 'Ce gros bouton vous mène toujours à la <b>suite de votre carrière</b>.' : '<b>Jouer</b> vous inscrit au tournoi conseillé et paie le voyage. Le lien en dessous passe à la <b>semaine suivante</b>.'},
  {s: 6, view: 'home', id: 'end', big: true, joy: true, next: 'Accéder à ma carrière', text: () => '<b>C’est votre moment.</b><br>Votre carrière commence maintenant. À vous d’écrire votre histoire !'}
];
/** Parties relançables depuis les Options. */
export const PARTS = [['tout', 'Revoir tout le guide', [1, 2, 3, 4, 5, 6]], ['menus', 'Découvrir les menus', [2]], ['match', 'Apprendre à jouer', [3]], ['carriere', 'Comprendre la carrière', [1, 4, 5]]];

export function readNote(store = globalThis.localStorage) {
  try { const n = JSON.parse(store.getItem(TUTORIAL_KEY)); return n && ['cours', 'plus-tard', 'passe', 'fini'].includes(n.etat) && Number.isInteger(n.pas) && n.pas >= 0 && n.pas < STEPS.length ? n : null; } catch { return null; }
}
function writeNote(etat, pas, store = globalThis.localStorage) { try { store.setItem(TUTORIAL_KEY, JSON.stringify({etat, pas})); } catch { /* stockage plein ou bloqué : le guide marche sans mémoire */ } }

/** La mascotte : une balle de tennis avec bandeau et raquette. */
export function balle(joie = false) {
  const K = '#1b1640', oeil = x => `<ellipse cx="${x}" cy="62" rx="9" ry="12" fill="#fff" stroke="${K}" stroke-width="3"/><ellipse cx="${x + 1}" cy="64" rx="5" ry="7" fill="${K}"/><circle cx="${x - 1}" cy="60" r="2" fill="#fff"/>`;
  return `<svg class="tuto-balle" viewBox="-10 -14 152 140" aria-hidden="true"><g stroke="${K}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"><path d="M38 108v14h-9M80 108v14h9" fill="none" stroke-width="7"/><path d="M102 72q16-4 16-26" fill="none" stroke-width="7"/><g transform="translate(119 40) rotate(14)"><path d="M0 6v-12" stroke-width="7"/><ellipse cx="0" cy="-26" rx="14" ry="19" fill="#fff"/><path d="M-5-43v34M5-43v34M-13-32h26M-13-20h26" stroke-width="1.6"/></g><path d="M14 74q-16 4-18-12" fill="none" stroke-width="7"/><circle cx="59" cy="62" r="50" fill="#d9f53c"/><path d="M14 40q26 24 0 50M104 40q-26 24 0 50" fill="none" stroke="#fff" stroke-width="6"/><path d="M13 42a50 50 0 0 1 92 0q-46-16-92 0z" fill="#ff5a7a"/><path d="M20 29q39-14 78 0" stroke="#fff" fill="none" stroke-width="4"/></g>${oeil(44)}${oeil(74)}${joie ? `<path d="M42 82h34a17 16 0 0 1-34 0z" fill="#7a1020" stroke="${K}" stroke-width="4"/>` : `<path d="M46 84q13 9 26 0" fill="none" stroke="${K}" stroke-width="5" stroke-linecap="round"/>`}</svg>`;
}
const MAIN = '<svg class="tuto-main" viewBox="0 -8 44 58" aria-hidden="true"><path d="M4 0a12 12 0 0 1 20 0" fill="none" stroke="#fff" stroke-width="3.5" stroke-linecap="round"/><path d="M11 9a4 4 0 0 1 8 0v11l3-1a4 4 0 0 1 5 2 4 4 0 0 1 6 2 4 4 0 0 1 6 4v8q0 13-13 13h-3q-7 0-11-7L4 30a4 4 0 0 1 7-3z" fill="#fff" stroke="#1b1640" stroke-width="3" stroke-linejoin="round"/></svg>';

/**
 * @param navigate change d'écran · info() renvoie {player, rank, busy, settings} en copies · sounds sons du jeu
 */
export function createTutorial({navigate, info, sounds = {}, esc = String}) {
  let root = null, list = [], at = 0, replay = false, practice = null, result = null, point = null, waiting = 0, watch = 0, free = false, lastBox = '';
  const app = () => document.getElementById('app'), $ = q => root?.querySelector(q);
  const visible = e => { if (!e) return false; const r = e.getBoundingClientRect(); return r.width > 4 && r.height > 4; };
  const find = qs => (qs || []).map(q => document.querySelector(q)).find(visible) || null;
  const data = () => { const i = info(); return {first: esc(i.player.firstName || 'champion'), rank: Number(i.rank) || 501, busy: !!i.busy, result, point}; };

  function open() {
    if (root) return; root = document.createElement('div'); root.className = 'tuto'; document.body.append(root); document.body.classList.add('tuto-on');
    app().inert = true; watch = setInterval(place, 200); addEventListener('resize', place); document.addEventListener('keydown', key);
  }
  function key(e) { if (e.key === 'Escape' && root && !free) askSkip(); }
  function shut() {
    clearInterval(watch); removeEventListener('resize', place); document.removeEventListener('keydown', key); document.removeEventListener('click', freeClick, true);
    clearTimeout(waiting); waiting = 0; practice?.close(); practice = null; free = false; root?.remove(); root = null; document.body.classList.remove('tuto-on'); app().inert = false;
  }
  function leave(etat) { if (!replay || etat === 'fini') { if (etat) writeNote(etat, etat === 'plus-tard' ? resumeStep() : 0); } shut(); navigate('home'); }
  /** Un match amical interrompu reprend à son début, jamais au milieu. */
  function resumeStep() { let i = at; while (i > 0 && STEPS[list[i]].m) i--; return list[i] ?? 0; }

  function card(html, {big = false, joy = false, stage = null} = {}) {
    const bar = stage === null ? '' : `<div class="tuto-etape"><span>${STAGES[stage]}</span><span>Étape ${stage + 1} sur ${STAGES.length}</span></div><div class="tuto-bar" role="progressbar" aria-label="Avancement du guide" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${Math.round((at + 1) / list.length * 100)}"><i style="width:${(at + 1) / list.length * 100}%"></i></div>`;
    return `<div class="tuto-box ${big ? 'big' : ''}">${balle(joy)}<div class="tuto-card" role="dialog" aria-modal="true" aria-label="Guide" tabindex="-1">${bar}${html}</div></div>`;
  }
  /** Espaces insécables : jamais de « ! » ou de « % » seul en début de ligne. */
  const typo = t => t.replace(/ ([!?:;%€»])/g, '\u00a0$1').replace(/(«|n°) /g, '$1\u00a0');
  const btn = (act, label, cls = '') => `<button type="button" class="tuto-btn ${cls}" data-t="${act}">${label}</button>`;
  function draw(html) { root.innerHTML = html; lastBox = ''; root.onclick = click; place(); $('.tuto-card')?.focus({preventScroll: true}); }

  function show() {
    const st = STEPS[list[at]]; if (!st) return leave('fini');
    open(); if (!replay) writeNote('cours', resumeStep());
    if (st.m) { if (!practice) startPractice(); sync(st.m); } else { if (practice) { practice.close(); practice = null; } navigate(st.view); }
    const el = find(st.at); if (el && !st.m) reveal(el);
    if (el) { const r = el.getBoundingClientRect(); if (r.top < 0 || r.bottom > innerHeight) el.scrollIntoView({block: st.tap ? 'center' : 'start'}); }
    const back = at > 0 && !st.m && !STEPS[list[at - 1]].m && STEPS[list[at]].id !== 'end' ? btn('back', 'Retour', 'lien') : '';
    let actions;
    if (st.id === 'welcome') actions = btn('next', 'Commencer mon aventure') + btn('pass', 'Passer le tutoriel', 'blanc');
    else if (st.id === 'plan') actions = `<div class="tuto-plans">${PLAY_PLANS.map(p => `<button type="button" class="tuto-btn blanc" data-t="plan" data-plan="${p.id}">${ico(p.icon, 'plan-svg')}${esc(p.label)}</button>`).join('')}</div>`;
    else actions = (st.tap && el ? '' : btn(st.id === 'practice' ? 'practice' : 'next', st.next || 'Suivant')) + (st.skip ? btn('nomatch', st.skip, 'blanc') : '');
    const foot = st.id === 'welcome' || st.id === 'end' ? '' : `<div class="tuto-pied">${back}${btn('ask', 'Passer', 'lien')}</div>`;
    const hole = el ? (st.tap ? `<button type="button" class="tuto-trou tape" data-t="tap" aria-label="${esc((el.getAttribute('aria-label') || el.textContent || 'Toucher').trim())}">${MAIN}</button>` : '<div class="tuto-trou"></div>') : '<div class="tuto-voile"></div>';
    draw(hole + card(`<p>${typo(st.text(data()))}</p><div class="tuto-actions">${actions}</div>${foot}`, {big: st.big, joy: st.joy, stage: st.s}));
  }
  function reveal(el) {
    const main = document.querySelector('main'), r = el.getBoundingClientRect(); if (el.closest('.mobile-nav,.top-nav')) return;
    const top = (document.querySelector('.top-nav')?.getBoundingClientRect().bottom || 0) + 14;
    if (main && main.scrollHeight > main.clientHeight + 2) main.scrollTop += r.top - top; else window.scrollBy(0, r.top - top);
  }
  /** Cadre lumineux et bulle suivent la position réelle de l'élément (défilement, rotation, encoche). */
  function place() {
    const box = $('.tuto-box'), hole = $('.tuto-trou'); if (!box) return;
    const W = innerWidth, H = innerHeight, st = STEPS[list[at]]; let y;
    if (hole) {
      const el = find(st?.at); if (!el) return;
      const r = el.getBoundingClientRect(), p = 7, round = Math.abs(r.width - r.height) < 6 && r.width < 60, top = Math.max(3, r.top - p), h = Math.min(r.bottom + p, H - 3) - top, h2 = st.tap || top - box.offsetHeight > 24 ? h : Math.min(h, Math.max(64, H - top - box.offsetHeight - 26)), left = Math.max(3, r.left - p), w = Math.min(W - 3, r.right + p) - left;
      const need = box.offsetHeight + 14, below = H - (top + h2), k = [left, top, w, h2, need, W, H].map(Math.round).join(); if (k === lastBox) return; lastBox = k;
      Object.assign(hole.style, {left: left + 'px', top: top + 'px', width: w + 'px', height: h2 + 'px', borderRadius: round ? '50%' : '20px'}); hole.classList.toggle('bas', r.bottom > H - 100);
      y = below >= need || below > top ? top + h2 + (st.tap ? 58 : 12) : top - need - (st.tap ? 30 : 0);
      if (st.low) y = H * .46;
    } else y = (H - box.offsetHeight) / 2;
    box.style.top = Math.max(8, Math.min(H - box.offsetHeight - 10, y)) + 'px';
  }

  function startPractice() {
    navigate('home'); result = null; const i = info();
    practice = new PracticeMatch({host: document.getElementById('content'), player: i.player, settings: i.settings, sounds, onPoint: p => { if (waiting) { point = p?.winner ?? null; watched(); } }, onSetEnd: r => { result = r; if (!practice) return; endFree(); at = Math.max(at, list.findIndex(n => STEPS[n].id === 'result')); show(); }});
    practice.render(); document.querySelectorAll('[data-view]').forEach(b => b.classList.toggle('active', b.dataset.view === 'match'));
  }
  /** Le joueur regarde un vrai échange avant la bulle suivante (12 secondes au plus). */
  function watchPoint() { root.innerHTML = '<div class="tuto-pilule">Regarde ce point !</div>'; waiting = setTimeout(watched, 12000); practice.run(); }
  function watched() { if (!waiting) return; clearTimeout(waiting); waiting = 0; go(1); }
  function sync(mode) {
    if (mode === 'run') { if (practice.paused) practice.press('togglePause'); if (!practice.auto) practice.run(); }
    else if (mode === 'paused' && !practice.paused) practice.press('togglePause');
  }
  /** Fin de set libre : seules les commandes du match répondent, les onglets sont bloqués. */
  function startFree() {
    free = true; app().inert = false; root.innerHTML = `<div class="tuto-pilule">Match amical · rien n’est enregistré</div>`; lastBox = '';
    document.addEventListener('click', freeClick, true); practice.endgame();
  }
  function endFree() { if (!free) return; free = false; document.removeEventListener('click', freeClick, true); app().inert = true; }
  function freeClick(e) {
    if (e.target.closest('.notice,.rescue')) return; e.preventDefault(); e.stopImmediatePropagation();
    const b = e.target.closest('.match-action-bar button,.match-float-tools button'); if (b) practice.press(b.id);
  }
  function askSkip() {
    if (!root) return; if (practice && !practice.paused) practice.press('togglePause');
    draw('<div class="tuto-voile"></div>' + card(`<p><b>On s’arrête ici ?</b><br>Vous pouvez relancer le guide dans <b>Accueil</b>, puis <b>Options</b>.</p><div class="tuto-actions">${btn('resume', 'Reprendre le guide')}${replay ? '' : btn('later', 'Continuer plus tard', 'blanc')}${btn('pass', replay ? 'Fermer le guide' : 'Passer le tutoriel', 'blanc')}</div>`));
  }
  const go = d => { at += d; show(); };
  function click(e) {
    const b = e.target.closest('[data-t]'); if (!b) return; e.stopPropagation(); const st = STEPS[list[at]];
    switch (b.dataset.t) {
      case 'next': if (st.id === 'watch') return watchPoint(); if (st.id === 'free') return startFree(); if (st.id === 'end') return leave('fini'); return go(1);
      case 'back': return go(-1);
      case 'ask': return askSkip();
      case 'resume': return show();
      case 'later': return leave('plus-tard');
      case 'pass': return leave(replay ? null : 'passe');
      case 'practice': return go(1);
      case 'nomatch': { let i = at + 1; while (i < list.length && STEPS[list[i]].m) i++; at = i; return show(); }
      case 'plan': practice.plan(b.dataset.plan); return go(1);
      case 'part': return begin(b.dataset.part);
      case 'close': return shut();
      case 'tap': { if (st.tap === 'press') { const el = find(st.at); practice.press(el?.id || st.at[0].slice(1)); } return go(1); }
    }
  }
  function begin(part) { replay = true; result = null; const p = PARTS.find(x => x[0] === part) || PARTS[0]; list = STEPS.map((_, i) => i).filter(i => p[2].includes(STEPS[i].s)); at = 0; show(); }

  return {
    /** Proposé juste après la création d'un joueur, sauf si le guide a déjà été terminé ou passé. */
    offer() { const n = readNote(); if (n && ['fini', 'passe'].includes(n.etat)) return false; replay = false; list = STEPS.map((_, i) => i); at = 0; show(); return true; },
    /** Au lancement : reprise seulement si le guide était commencé. Une carrière existante sans note n'est jamais dérangée. */
    resume() {
      const n = readNote(); if (!n || !['cours', 'plus-tard'].includes(n.etat)) return false;
      replay = false; list = STEPS.map((_, i) => i); at = n.pas; open();
      draw('<div class="tuto-voile"></div>' + card(`<p><b>Vous revoilà !</b><br>On reprend le guide où vous l’aviez laissé ?</p><div class="tuto-actions">${btn('resume', 'Reprendre le guide')}${btn('pass', 'Passer le tutoriel', 'blanc')}</div>`, {big: true, joy: true})); return true;
    },
    /** Depuis les Options. */
    menu() { if (root) return; navigate('home'); open(); list = []; draw('<div class="tuto-voile"></div>' + card(`<p><b>Besoin d’aide ?</b><br>Choisissez ce que vous voulez revoir.</p><div class="tuto-actions">${PARTS.map(([id, t], i) => `<button type="button" class="tuto-btn ${i ? 'blanc' : ''}" data-t="part" data-part="${id}">${t}</button>`).join('')}${btn('close', 'Fermer', 'lien')}</div>`, {big: true, joy: true})); },
    begin,
    get active() { return !!root; }
  };
}
