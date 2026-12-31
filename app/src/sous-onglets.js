/** Sous-onglets : les pages rangées en haut de l'onglet auquel elles appartiennent. */
const ICONES = {
  home: '<path d="M8 22v20h32V22" fill="#35d0ff"/><path d="M4 24L24 6l20 18" fill="none" stroke-width="5"/><path d="M19 42V30h10v12"/>',
  objectives: '<circle cx="22" cy="26" r="18" fill="#ff5a7a"/><circle cx="22" cy="26" r="11"/><circle cx="22" cy="26" r="4.5" fill="#ff5a7a"/><path d="M22 26L40 8"/><path d="M36 12l1-7 5 1 1 5-7 1z" fill="#ffd93b"/>',
  news: '<path d="M9 7h26v35H9q-5 0-5-5V18h5"/><path d="M35 15h8v22q0 5-5 5t-5-5" /><rect x="14" y="13" width="15" height="9" fill="#35d0ff"/><path d="M14 28h15M14 34h10"/>',
  settings: '<path d="M24 4l4 1 1 5 4 2 5-2 4 6-4 4v6l4 3-4 7-5-2-4 3-1 5h-8l-1-5-4-3-5 2-4-7 4-3v-6l-4-4 4-6 5 2 4-2 1-5z" fill="#b9b4d6"/><circle cx="24" cy="24" r="6.5"/>',
  boutique: '<path d="M7 20h34v23H7z" fill="#ff5a7a"/><path d="M4 13h40v9H4z" fill="#ff5a7a"/><path d="M21 13h6v30h-6z" fill="#ffd93b"/><path d="M24 13C12 12 13 2 19 4q4 2 5 9 1-7 5-9c6-2 7 8-5 9z" fill="#ffd93b"/>',
  tournaments: '<rect x="5" y="8" width="38" height="34" rx="6"/><path d="M5 18V14q0-6 6-6h26q6 0 6 6v4z" fill="#ff5a7a"/><path d="M16 30l6 5 10-10"/>',
  ranking: '<path d="M4 28h13v15H4z" fill="#35d0ff"/><path d="M17 18h14v25H17z" fill="#ffd93b"/><path d="M31 32h13v11H31z" fill="#ff9d42"/><path d="M24 3l2.5 5 5 .6-3.7 3.5 1 5L24 14.6l-4.800 2.5 1-5-3.7-3.5 5-.6z" fill="#c8f13a" stroke-width="2.4"/>',
  race: '<path d="M12 45V4" stroke-width="4"/><path d="M12 6h30l-6 10 6 10H12z"/><path d="M12 6h8v7h-8zM28 6h8l-1 7h-7zM20 13h8v7h-8zM12 20h8v6h-8zM28 20h9l3 6H28z" fill="#1b1640" stroke="none"/>',
  rivalries: '<path d="M3 24c0-7 4-11 10-11l8 4v14l-8 5C7 36 3 31 3 24z" fill="#ff5a7a"/><path d="M45 24c0-7-4-11-10-11l-8 4v14l8 5c6 0 10-5 10-12z" fill="#35d0ff"/><path d="M24 4v6M16 5l2 5M32 5l-2 5" stroke-width="3"/>',
  team: '<circle cx="24" cy="24" r="19" fill="#ffd93b"/><path d="M31 15q-13-5-13 9t13 9M13 21h13M13 27h12" fill="none"/>',
  player: '<path d="M8 44c0-10 7-14 16-14s16 4 16 14z" fill="#c8f13a"/><circle cx="24" cy="18" r="11" fill="#ffd9b8"/><path d="M13 17c0-15 22-15 22 0-7-4-15-4-22 0z" fill="#7a4020"/><path d="M13 17q11-5 22 0" stroke="#fff" stroke-width="3.5"/><path d="M20 20v1M28 20v1M21 25q3 2 6 0"/>',
  stats: '<rect x="6" y="26" width="9" height="16" rx="2" fill="#35d0ff"/><rect x="19.5" y="16" width="9" height="26" rx="2" fill="#ffd93b"/><rect x="33" y="6" width="9" height="36" rx="2" fill="#ff5a7a"/>',
  honors: '<path d="M14 8H5c0 9 4 13 10 13M34 8h9c0 9-4 13-10 13" fill="none"/><path d="M13 5h22v12c0 16-22 16-22 0z" fill="#ffd93b"/><path d="M24 29v7M15 43h18l-3-7H18z" fill="#ffd93b"/>',
  history: '<circle cx="24" cy="24" r="18"/><path d="M24 13v11l8 5" stroke-width="4"/><path d="M24 6v3M42 24h-3M24 42v-3M6 24h3" stroke="#ff5a7a"/>'
};
export const GROUPES = {
  home: [['home', 'Accueil'], ['objectives', 'Objectifs'], ['news', 'Actus'], ['boutique', 'Boutique'], ['settings', 'Options']],
  tournaments: [['tournaments', 'Tournois'], ['ranking', 'Classement'], ['race', 'Race'], ['rivalries', 'Rivalités']],
  team: [['team', 'Argent'], ['player', 'Joueur'], ['stats', 'Stats'], ['honors', 'Palmarès'], ['history', 'Historique']]
};
/** Les mentions légales s'ouvrent depuis Options. */
const PARENT = {legal: 'settings'};
/** Onglet principal auquel appartient une page. */
export function ongletDe(view) {
  const v = PARENT[view] || view;
  return Object.keys(GROUPES).find(o => GROUPES[o].some(([p]) => p === v)) || view;
}
export function sousOnglets(view) {
  const liste = GROUPES[ongletDe(view)], ici = PARENT[view] || view;
  if (!liste) return '';
  return `<nav class="sous-onglets" aria-label="Pages de cet onglet">${liste.map(([v, nom]) => `<button type="button" data-view="${v}"${v === ici ? ' class="active" aria-current="page"' : ''}><svg viewBox="0 0 48 48" fill="#fff" stroke="#1b1640" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONES[v]}</svg><small>${nom}</small></button>`).join('')}</nav>`;
}
