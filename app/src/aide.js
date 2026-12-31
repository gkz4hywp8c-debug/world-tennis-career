/** Aide des Options : un menu qui monte du bas, puis des réponses courtes. Lecture seule : aucune donnée de carrière n'est lue ni modifiée. */
const K = '#1b1640';
const ico = (p, c) => `<svg viewBox="0 0 24 24" width="30" height="30" stroke="${K}" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round" fill="${c}" aria-hidden="true">${p}</svg>`;
/** Chaque phrase correspond à une règle du moteur (tests/aide.test.mjs les vérifie). */
export const SUJETS = [
  {id: 'regles', nom: 'Les règles du tennis', sous: 'Points, jeux et sets', ico: ico('<circle cx="12" cy="12" r="9"/><path d="M5.5 6q6 6 0 12M18.5 6q-6 6 0 12" fill="none"/>', '#c8f13a'), points: [
    ['Le jeu', 'On compte 15, 30, 40, puis jeu. À 40 partout, il faut gagner deux points de suite.'],
    ['Le set', 'Le premier à 6 jeux gagne le set, avec 2 jeux d’avance.'],
    ['Le jeu décisif', 'À 6 jeux partout : le premier à 7 points gagne, avec 2 points d’avance.'],
    ['Le match', 'Il faut gagner 2 sets. Dans un Majeur, il en faut 3.']]},
  {id: 'classement', nom: 'Gagner des places', sous: 'Points et classement', ico: ico('<path d="M7 4h10v5q0 6-5 6t-5-6zM7 6H4q0 5 4 5M17 6h3q0 5-4 5M12 15v5M8 20h8"/>', '#ffd93b'), points: [
    ['Gagnez des matchs', 'Plus vous allez loin dans un tournoi, plus vous marquez de points.'],
    ['Visez le bon tournoi', 'Les grands tournois donnent plus de points, mais il faut être assez bien classé.'],
    ['Un an, pas plus', 'Vos points disparaissent au bout d’un an. Regagnez-les au même moment pour garder votre place.']]},
  {id: 'energie', nom: 'Énergie et stress', sous: 'Quand se reposer', ico: ico('<path d="M13 2L5 14h6l-1 8 9-13h-6z"/>', '#ff9d3b'), points: [
    ['L’énergie', 'Les matchs et l’entraînement fatiguent. Sous 60 %, reposez-vous avant de jouer.'],
    ['Le stress', 'Au-dessus de 50, il vous fait perdre des points. Le repos le fait baisser.'],
    ['Se reposer', 'Onglet Entraînement. Un jour rend 16 % d’énergie, mais le temps avance.']]},
  {id: 'carriere', nom: 'Garder ma carrière', sous: 'Sauvegarde et copie', ico: ico('<path d="M4 4h13l3 3v13H4zM8 4v6h7V4M8 20v-6h8v6"/>', '#a78bff'), points: [
    ['Tout est automatique', 'Votre carrière est enregistrée sur cet appareil, dans ce navigateur.'],
    ['Faites une copie', 'Dans les Options, touchez « Exporter la carrière », puis gardez le fichier.'],
    ['Changer de téléphone', 'Sur le nouveau, touchez « Importer » et choisissez ce fichier.'],
    ['Attention', 'Effacer les données du navigateur efface aussi la carrière.']]}
];
export const carteAide = () => `<button type="button" class="carte-aide" id="openAide" aria-haspopup="dialog"><span class="rond-aide" aria-hidden="true">?</span><span><b>Besoin d’aide ?</b><small>Guide, règles, classement</small></span><i aria-hidden="true">›</i></button>`;
const ligne = (id, nom, sous, dessin, vert = '') => `<button type="button" class="ligne-aide ${vert}" data-aide="${id}">${dessin}<span><b>${nom}</b><small>${sous}</small></span><i aria-hidden="true">›</i></button>`;
export const menuAide = () => `<div class="tete-aide"><h2>Aide</h2><button type="button" class="rond-aide" data-aide="fermer" aria-label="Fermer l’aide">×</button></div>${ligne('guide', 'Refaire le guide', 'Rien ne change dans votre partie', ico('<path d="M6 4l14 8-14 8z"/>', '#fff'), 'vert')}${SUJETS.map(s => ligne(s.id, s.nom, s.sous, s.ico)).join('')}`;
export const sujetAide = s => `<div class="tete-aide"><button type="button" class="rond-aide" data-aide="menu" aria-label="Retour à l’aide">‹</button><h2>${s.nom}</h2><button type="button" class="rond-aide" data-aide="fermer" aria-label="Fermer l’aide">×</button></div>${s.points.map(([t, p], i) => `<div class="point-aide"><span aria-hidden="true">${i + 1}</span><p><b>${t}</b><br>${p}</p></div>`).join('')}`;

export function ouvrirAide({guide}) {
  if (document.querySelector('.aide-voile')) return;
  const app = document.getElementById('app'), v = document.createElement('div'); v.className = 'aide-voile';
  v.innerHTML = `<div class="aide-feuille" role="dialog" aria-modal="true" aria-label="Aide" tabindex="-1"></div>`;
  const f = v.firstChild, voir = h => { f.innerHTML = h; f.scrollTop = 0; f.focus(); };
  const fermer = () => { v.remove(); document.removeEventListener('keydown', touche); app.inert = false; document.getElementById('openAide')?.focus({preventScroll: true}); };
  const touche = e => { if (e.key === 'Escape') fermer(); };
  v.addEventListener('click', e => {
    e.stopPropagation(); if (e.target === v) return fermer();
    const id = e.target.closest('[data-aide]')?.dataset.aide; if (!id) return;
    if (id === 'fermer') return fermer(); if (id === 'menu') return voir(menuAide());
    if (id === 'guide') { fermer(); return guide(); }
    voir(sujetAide(SUJETS.find(s => s.id === id)));
  });
  document.addEventListener('keydown', touche); app.inert = true; document.body.append(v); voir(menuAide());
}
