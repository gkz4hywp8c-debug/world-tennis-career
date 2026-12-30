/**
 * Recovery and "other tab" screens (V10.5.7).
 *
 * Loaded by index.html on its own, before the game: if app.js or the engine cannot be loaded
 * or crashes at startup, the player can still download, restore or import a career.
 * Nothing is written without an explicit choice. All content is set with textContent.
 */
import {listCopies, adoptCareer, clearAllCareerKeys} from './save-store.js';
import {decodeSave} from './save-codec.js';

const MAX_FILE = 8_000_000;
const REASONS = {
  'newer-format': 'Cette sauvegarde vient d’une version plus récente du jeu. Fermez toutes les fenêtres du jeu puis rouvrez-le pour terminer la mise à jour. Rien n’a été modifié.',
  unreadable: 'Aucune sauvegarde de cet appareil n’est lisible. Rien n’a été effacé : vous pouvez télécharger les données, restaurer une copie ou importer un fichier.',
  startup: 'Le jeu n’a pas pu démarrer. Vos sauvegardes n’ont pas été modifiées : vous pouvez les télécharger, en restaurer une ou importer un fichier.'
};
const ADOPT_ERRORS = {
  invalid: 'Ce fichier n’est pas une carrière utilisable. Rien n’a été modifié.',
  write: 'Le navigateur refuse l’écriture (espace insuffisant). Rien n’a été modifié.'
};

function node(tag, {text, className, ...props} = {}, children = []) {
  const el = document.createElement(tag);
  if (text != null) el.textContent = String(text);
  if (className) el.className = className;
  for (const [k, v] of Object.entries(props)) k.startsWith('on') ? (el[k] = v) : el.setAttribute(k, v);
  el.append(...children);
  return el;
}
/** Two taps for anything that replaces or deletes. */
function confirmButton(text, confirmText, className, action) {
  let armed = false;
  const button = node('button', {type: 'button', text, className});
  button.onclick = () => { if (!armed) { armed = true; button.textContent = confirmText; return; } action(); };
  return button;
}
function download(name, text) {
  const url = URL.createObjectURL(new Blob([text], {type: 'application/json'}));
  const a = node('a', {href: url, download: name});
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 10000);
}
const reloadPage = () => location.reload();
const when = stamp => stamp ? new Date(stamp).toLocaleString('fr-FR') : 'date inconnue';

function screen(id, title, message) {
  document.getElementById(id)?.remove();
  const card = node('div', {className: 'setup-card rescue-card'}, [node('h1', {text: title}), node('p', {text: message})]);
  document.body.append(node('div', {id, className: 'rescue', role: 'dialog', 'aria-modal': 'true', 'aria-label': title}, [card]));
  return card;
}

export function showRescue({reason = 'startup'} = {}, {reload = reloadPage} = {}) {
  for (const id of ['setup', 'app']) { const el = document.getElementById(id); if (el) el.hidden = true; }
  const card = screen('rescue', 'Écran de secours', REASONS[reason] || REASONS.startup);
  const status = node('p', {className: 'rescue-status', role: 'status'});
  const adopt = (data, options) => {
    let result;
    try { result = adoptCareer(data, options); } catch { result = {ok: false, reason: 'write'}; }
    if (result.ok) { status.textContent = 'Carrière prête. Redémarrage…'; reload(); return; }
    status.textContent = (ADOPT_ERRORS[result.reason] || ADOPT_ERRORS.write) + (result.incomplete?.length ? ' Une copie n’a pas pu être remise en place : téléchargez vos sauvegardes avant de continuer.' : '');
  };
  card.append(node('button', {type: 'button', className: 'primary full', text: 'Réessayer', 'data-rescue': 'retry', onclick: reload}));

  const copies = listCopies(), list = node('div', {className: 'rescue-list'});
  for (const copy of copies) {
    const p = copy.data?.player;
    const summary = copy.ok ? `${p.firstName} ${p.lastName} · saison ${copy.data.season ?? 1}, semaine ${copy.data.week ?? 1} · ${when(copy.stamp)}`
      : copy.reason === 'newer-format' ? 'Version plus récente du jeu' : 'Illisible (téléchargement possible)';
    const buttons = [node('button', {type: 'button', className: 'secondary', text: 'Télécharger', 'data-rescue': 'download',
      onclick: () => download(`wtc-secours-${copy.key.split(':')[1] || 'principale'}.json`, copy.ok ? JSON.stringify(copy.data) : copy.raw)})];
    // A save written by a newer version stays in charge: restoring an older copy over it would lose it.
    if (copy.ok && reason !== 'newer-format') {
      const button = confirmButton('Restaurer', 'Confirmer la restauration', 'secondary', () => adopt(copy.data, {sourceKey: copy.key}));
      button.setAttribute('data-rescue', 'restore'); button.setAttribute('data-key', copy.key);
      buttons.push(button);
    }
    list.append(node('div', {className: 'rescue-copy'}, [node('b', {text: copy.label}), node('small', {text: summary}), node('div', {className: 'rescue-actions'}, buttons)]));
  }
  if (!copies.length) list.append(node('p', {text: 'Aucune copie trouvée sur cet appareil.'}));
  card.append(list);

  if (reason !== 'newer-format') {
    const slot = node('div');
    const input = node('input', {type: 'file', accept: 'application/json,.json', 'data-rescue': 'import'});
    input.onchange = async () => {
      const file = input.files?.[0];
      slot.replaceChildren(); status.textContent = '';
      if (!file) return;
      if (file.size > MAX_FILE) { status.textContent = 'Fichier trop volumineux (max 8 Mo). Rien n’a été modifié.'; return; }
      let data;
      try { data = decodeSave(await file.text()); } catch { status.textContent = ADOPT_ERRORS.invalid; return; }
      const button = confirmButton('Importer ce fichier', 'Confirmer l’import', 'primary full', () => adopt(data));
      button.setAttribute('data-rescue', 'import-confirm');
      slot.append(button);
    };
    const wipe = confirmButton('Effacer et commencer une nouvelle carrière', 'Confirmer : effacer toutes les copies ci-dessus', 'secondary full', () => {
      if (clearAllCareerKeys().ok) reload(); else status.textContent = 'Le navigateur refuse l’effacement.';
    });
    wipe.setAttribute('data-rescue', 'wipe');
    card.append(node('label', {className: 'rescue-import', text: 'Importer un fichier de sauvegarde '}, [input]), slot, wipe);
  }
  card.append(status);
}

/** This tab is out of date: it can export what it shows, then reload the newest career. */
export function showConflict({onExport, reload = reloadPage} = {}) {
  if (document.getElementById('tabConflict')) return;
  const card = screen('tabConflict', 'Carrière ouverte ailleurs', 'Une version plus récente de cette carrière a été enregistrée dans un autre onglet. Pour ne pas l’écraser, cet onglet ne sauvegarde plus.');
  card.append(
    node('button', {type: 'button', className: 'primary full', text: 'Charger la version la plus récente', 'data-conflict': 'reload', onclick: reload}),
    node('button', {type: 'button', className: 'secondary full', text: 'Exporter la version de cet onglet', 'data-conflict': 'export', onclick: () => onExport?.()})
  );
}

// Module scripts all run before DOMContentLoaded: if the game has not reported ready, it never will.
if (typeof document !== 'undefined' && document.readyState !== 'complete') {
  document.addEventListener('DOMContentLoaded', () => {
    if (!document.documentElement.dataset.wtcReady && !document.getElementById('rescue')) showRescue();
  });
}
