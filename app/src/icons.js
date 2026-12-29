/** Homogeneous Next-Gen SVG icons (24×24, stroke 1.7). */
const ATTR = 'viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"';

const PATHS = {
  home: '<path d="M4 11.5 12 4l8 7.5"/><path d="M6.5 10.5V20h11V10.5"/><path d="M10 20v-6h4v6"/>',
  calendar: '<rect x="4" y="5" width="16" height="15" rx="2"/><path d="M8 3.5v3M16 3.5v3M4 9.5h16"/><path d="M8 13h.01M12 13h.01M16 13h.01M8 17h.01M12 17h.01"/>',
  match: '<circle cx="12" cy="12" r="8"/><path d="M12 4c2.2 2.4 2.2 13.6 0 16M4 12c2.4-2.2 13.6-2.2 16 0"/>',
  training: '<path d="M7 8.5h10"/><path d="M5.5 12h13"/><path d="M7 15.5h10"/><path d="M9 6.5v11M15 6.5v11"/>',
  team: '<circle cx="9" cy="8" r="2.4"/><circle cx="16" cy="9" r="2.1"/><path d="M4.5 18c.4-2.6 2.2-4 4.5-4s4.1 1.4 4.5 4"/><path d="M13.2 18c.3-1.9 1.5-3 3-3 1.6 0 2.8 1.1 3.1 3"/>',
  more: '<circle cx="6" cy="12" r="1.35" fill="currentColor" stroke="none"/><circle cx="12" cy="12" r="1.35" fill="currentColor" stroke="none"/><circle cx="18" cy="12" r="1.35" fill="currentColor" stroke="none"/>',
  ranking: '<path d="M7 19V11M12 19V5M17 19v-6"/><path d="M5 19h14"/>',
  race: '<path d="M5 17.5 9.5 7h5L19 17.5"/><path d="M8.2 13.5h7.6"/>',
  honors: '<path d="M9 3.8h6v3.4c0 2.1-1.4 3.8-3 3.8s-3-1.7-3-3.8V3.8Z"/><path d="M9 4.6H6.2c0 2.4 1.2 3.7 2.8 4.1"/><path d="M15 4.6h2.8c0 2.4-1.2 3.7-2.8 4.1"/><path d="M12 11.2V14.2"/><path d="M9.2 19.2h5.6l-.9-5H10.1l-.9 5Z"/>',
  rivalries: '<path d="M7 8h4l-4 8h4"/><path d="M13 8h4l-4 8h4"/>',
  news: '<rect x="4" y="5" width="16" height="14" rx="2"/><path d="M7 9h6M7 12.5h10M7 16h8"/>',
  player: '<circle cx="12" cy="8" r="3"/><path d="M6.5 19c.8-3.2 2.8-4.8 5.5-4.8s4.7 1.6 5.5 4.8"/>',
  stats: '<path d="M5 19V9.5M10 19V5M15 19v-7M20 19V8"/>',
  history: '<circle cx="12" cy="12" r="8"/><path d="M12 7.5V12l3.2 2"/>',
  objectives: '<circle cx="12" cy="12" r="7.5"/><circle cx="12" cy="12" r="3.2"/><path d="M12 4.5V3M12 21v-1.5M4.5 12H3M21 12h-1.5"/>',
  planNet: '<rect x="4" y="4.5" width="16" height="15" rx="2"/><path d="M12 17.5V8M12 8l-3 3M12 8l3 3"/>',
  planBase: '<rect x="4" y="4.5" width="16" height="15" rx="2"/><path d="M6 16.5h12"/>',
  planVar: '<path d="M5 17c4-10 10-10 14-2"/><path d="M16 12l3 3-3 3"/>',
  soundOn: '<path d="M5 10v4h3.2L12 17.5V6.5L8.2 10H5Z"/><path d="M15.2 9.2a3.2 3.2 0 0 1 0 5.6"/><path d="M17.3 7a6 6 0 0 1 0 10"/>',
  soundOff: '<path d="M5 10v4h3.2L12 17.5V6.5L8.2 10H5Z"/><path d="M16 9.5 20 14.5M20 9.5 16 14.5"/>',
  pause: '<path d="M8 6.5h2.4v11H8zM13.6 6.5H16v11h-2.4z" fill="currentColor" stroke="none"/>',
  play: '<path d="M8.5 6.5 17.5 12 8.5 17.5Z" fill="currentColor" stroke="none"/>',
  back: '<path d="M14.5 5.5 8 12l6.5 6.5"/><path d="M8.5 12H19"/>',
  finish: '<path d="M6 12h12"/><path d="M14 8l4 4-4 4"/>',
  speed: '<path d="M13.2 3.5 6.2 13.2h4.1L10 20.5l7.4-10.2h-4.3L13.2 3.5Z" fill="currentColor" stroke="none"/>',
  nextMatch: '<circle cx="12" cy="12" r="8"/><path d="M12 4c2.2 2.4 2.2 13.6 0 16"/><path d="M16.5 12H9.5M14 9.5 16.5 12 14 14.5"/>',
  nextWeek: '<path d="M5 12h11"/><path d="M12.5 7.5 17 12l-4.5 4.5"/><path d="M19 7v10"/>',
  register: '<path d="M8 4.5h8a2 2 0 0 1 2 2V19l-6-2.4L6 19V6.5a2 2 0 0 1 2-2Z"/><path d="M10 10h4M10 13.5h4"/>',
  sponsor: '<path d="M12 4.5 14.2 9l4.8.4-3.6 3.2 1.1 4.7L12 15.2 7.5 17.3l1.1-4.7L5 9.4 9.8 9Z"/>',
  staff: '<path d="M8 14.5V8.2a2.2 2.2 0 0 1 2.2-2.2h3.6A2.2 2.2 0 0 1 16 8.2v6.3"/><path d="M6.5 14.5h11"/><path d="M9.2 17.5h5.6"/><circle cx="12" cy="10" r="1.4"/>',
  export: '<path d="M12 15.5V5"/><path d="M8.5 8.5 12 5l3.5 3.5"/><path d="M5.5 18.5h13"/>',
  import: '<path d="M12 5v10.5"/><path d="M8.5 12 12 15.5 15.5 12"/><path d="M5.5 18.5h13"/>',
  newCareer: '<path d="M12 5v14M5 12h14"/>',
  help: '<circle cx="12" cy="12" r="8"/><path d="M9.6 9.2a2.5 2.5 0 1 1 3.7 2.2c-.8.5-1.3 1-1.3 2"/><path d="M12 16.8h.01"/>',
  coach: '<circle cx="12" cy="12" r="8"/><path d="M12 4c2.2 2.4 2.2 13.6 0 16M4 12c2.4-2.2 13.6-2.2 16 0"/>',
  physio: '<path d="M12 4.5v15M7 9.5h10M8.5 14.5h7"/>',
  fitness: '<path d="M7 8.5h2v7H7zM15 8.5h2v7h-2z" fill="currentColor" stroke="none"/><path d="M9 10.5h6v3H9z" fill="currentColor" stroke="none"/>',
  mental: '<circle cx="12" cy="12" r="7.5"/><path d="M8.5 12.5c1-.8 2-.8 3.5 0s2.5.8 3.5 0"/>',
  agent: '<path d="M8 14.5 12 8l4 6.5"/><path d="M9.5 14.5h5"/><path d="M7 18h10"/>',
  nutrition: '<path d="M12 4.5c3.5 2.2 5.5 5.2 5.5 8.6A5.5 5.5 0 0 1 12 18.6 5.5 5.5 0 0 1 6.5 13.1C6.5 9.7 8.5 6.7 12 4.5Z"/>',
  trophy: '<path d="M9 3.8h6v3.4c0 2.1-1.4 3.8-3 3.8s-3-1.7-3-3.8V3.8Z"/><path d="M9 4.6H6.2c0 2.4 1.2 3.7 2.8 4.1"/><path d="M15 4.6h2.8c0 2.4-1.2 3.7-2.8 4.1"/><path d="M12 11.2V14.2"/><path d="M9.2 19.2h5.6l-.9-5H10.1l-.9 5Z"/>',
  close: '<path d="M7 7l10 10M17 7 7 17"/>',
  ball: '<circle cx="12" cy="12" r="7.5"/><path d="M12 4.5c2 2.3 2 12.7 0 15M4.5 12c2.3-2 12.7-2 15 0"/>'
};

export function ico(name, cls = 'ui-ico') {
  const body = PATHS[name] || PATHS.more;
  return `<svg class="${cls}" ${ATTR}>${body}</svg>`;
}

export function navIcon(name) {
  return `<span class="nav-icon">${ico(name, 'nav-svg')}</span>`;
}

export function btnIcon(name) {
  return `<span class="btn-ico">${ico(name, 'btn-svg')}</span>`;
}

export const STAFF_ICON = {
  coach: 'coach',
  physio: 'physio',
  fitness: 'fitness',
  mental: 'mental',
  agent: 'agent',
  nutrition: 'nutrition'
};
