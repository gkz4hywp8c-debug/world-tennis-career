/**
 * Lecture seule : tout ce que l'écran explique sur l'état du joueur, ses points et ses exports.
 * Aucune fonction d'ici ne modifie la carrière ; chaque règle citée est celle du moteur.
 */
import {clamp, rules} from './engine.js';

const num = (v, fallback) => Number.isFinite(Number(v ?? fallback)) ? Number(v ?? fallback) : fallback;
const level = (value, steps) => steps.find(([min]) => value >= min).slice(1);

/** Les quatre jauges qui comptent en match. tone : good, mid ou bad. */
export function playerStatus(p) {
  const energy = clamp(num(p.energy, 100), 0, 100), stress = clamp(num(p.stress, 20), 0, 100);
  const confidence = clamp(num(p.confidence, 50), 0, 100), form = clamp(num(p.form, 50), 0, 100);
  const gauge = (id, name, value, [word, tone, effect]) => ({id, name, value: Math.round(value), word, tone, effect});
  return [
    gauge('energy', 'Énergie', energy, level(energy, [
      [98, 'Frais', 'good', 'Vous jouez à votre niveau'], [90, 'Presque frais', 'good', 'Vous fait perdre quelques points'], [60, 'Entamé', 'mid', 'Vous fait perdre des points'],
      [35, 'Fatigué', 'bad', 'Gros handicap en match'], [0, 'Épuisé', 'bad', 'Très gros handicap en match']])),
    gauge('stress', 'Stress', stress, stress <= 20 ? ['Serein', 'good', 'Aucun effet en match'] : level(stress, [
      [80.01, 'Sous pression', 'bad', 'Gros handicap en match'], [50.01, 'Tendu', 'mid', 'Vous fait perdre des points'],
      [0, 'Un peu tendu', 'mid', 'Léger handicap en match']])),
    gauge('confidence', 'Confiance', confidence, level(confidence, [
      [65, 'Haute', 'good', 'Vous avantage en match'], [35.01, 'Normale', 'mid', 'Peu d’effet en match'], [0, 'Fragile', 'bad', 'Vous handicape en match']])),
    gauge('form', 'Forme', form, level(form, [
      [65, 'Haute', 'good', 'Vous avantage en match'], [35.01, 'Correcte', 'mid', 'Peu d’effet en match'], [0, 'Basse', 'bad', 'Vous handicape en match']]))
  ];
}

export const restBlocked = p => num(p.energy, 100) >= 100 && num(p.fatigueLoad, 0) <= 0 && !(rules.mental && num(p.stress, 20) > 20);

/** Un seul conseil : l'action utile maintenant. */
export function statusAdvice(p) {
  const energy = num(p.energy, 100), stress = num(p.stress, 20);
  if (p.injury) return 'Vous êtes blessé : reposez-vous jusqu’à la guérison.';
  if (energy < 60) return 'Reposez-vous avant de jouer : 1 jour rend au moins 16 % d’énergie.';
  if (num(p.fatigueLoad, 0) > 78) return 'Fatigue accumulée élevée : risque de blessure. Reposez-vous.';
  if (stress > 50) return restBlocked(p)
    ? 'Votre stress est élevé. Un préparateur mental le fait baisser de 4 par semaine.'
    : 'Votre stress est élevé. Chaque jour de repos le fait baisser de 9.';
  if (num(p.confidence, 50) <= 35) return 'Votre confiance est fragile : elle remonte en gagnant des matchs.';
  if (energy < 90) return 'Un jour de repos vous rendrait plus frais.';
  return 'Vous êtes prêt à jouer.';
}

/** Stress après `drop` points de baisse, exactement comme le calculent le repos et la préparation. */
export const stressAfterRest = (p, drop) => {
  if (!rules.mental) return clamp((p.stress || 20) - drop, 0, 100);
  let stress = clamp((p.stress ?? 20) - drop, 0, 100);
  for (let day = 0; day < Math.floor(drop / 9); day++) stress += (20 - stress) * .06; // retour naturel vers 20, chaque jour
  return stress;
};
export const stressChange = (before, after) => `stress ${Math.round(before)} → ${Math.round(after)}`;

/** Effets réels d'une interview, avant plafonnement à 100. */
export const PRESS_EFFECTS = {humble: {popularity: 2, image: 5, stress: 2}, ambitious: {popularity: 3, image: 1, stress: 2}, rival: {popularity: 4, image: -2, stress: 7}};
export const signed = n => `${n > 0 ? '+' : n < 0 ? '−' : ''}${Math.abs(n)}`;

/**
 * Points gagnés il y a un an et encore comptés, par périodes de sept jours à partir d'aujourd'hui. Ils expirent au jour près,
 * remplacés par le résultat de la même semaine s'il y en a un.
 */
export function pointsToDefend(player, dayIndex, weeks = 4) {
  const now = Math.floor(dayIndex / 7), list = Array.from({length: weeks}, (_, i) => ({week: (now + i) % 52 + 1, points: 0}));
  for (const e of Array.isArray(player.pointHistory) ? player.pointHistory : []) {
    const slot = Math.floor((e.dayIndex + 364 - dayIndex) / 7); // comptés jusqu'au 364e jour, absents le lendemain
    if (slot >= 0 && slot < weeks && e.dayIndex >= dayIndex - 364 && e.dayIndex <= dayIndex) list[slot].points += Number(e.points) || 0;
  }
  return {list, total: list.reduce((n, x) => n + x.points, 0)};
}

/** Les 26 derniers relevés, du plus ancien au plus récent. */
export function rankingCurve(player, size = 26) {
  return (player.rankingHistory || []).slice(-size).map(h => h.ranking).filter(Boolean);
}

/** Meilleur classement atteint : un objectif de carrière accompli le reste, même si le rang redescend. */
export const bestRank = player => Math.min(player.bestRanking || 9999, player.ranking || 9999);

// ---- Rappel d'export : gardé hors de la carrière, dans une clé à part, sans rien changer aux sauvegardes ----
export const exportNoteKey = 'wtc-export-note';
const FIRST_REMINDER = 12, NEXT_REMINDER = 52, LATER = 8;
function readNotes() { try { const v = JSON.parse(localStorage.getItem(exportNoteKey)); return v && typeof v === 'object' && !Array.isArray(v) ? v : {}; } catch { return {}; } }
/** Une note plus récente que la carrière (ancienne sauvegarde restaurée) ne compte pas. */
export function exportNote(id, week) {
  const n = readNotes()[id] || {}, ok = v => Number.isInteger(v) && v >= 0 && v <= week ? v : null;
  return {exported: ok(n.exported), later: ok(n.later)};
}
export function writeExportNote(id, change) {
  try { const all = readNotes(); all[id] = {...all[id], ...change}; localStorage.setItem(exportNoteKey, JSON.stringify(Object.fromEntries(Object.entries(all).slice(-5)))); } catch { /* le rappel reviendra */ }
}
export function exportDue(id, week) {
  const {exported, later} = exportNote(id, week);
  if (later !== null && week - later < LATER) return false;
  return exported === null ? week >= FIRST_REMINDER : week - exported >= NEXT_REMINDER;
}
