/**
 * Career storage (V10.5.7): every localStorage write goes through here.
 *
 * Invariants
 *  - a slot is only replaced while another slot still holds a valid copy, or by one atomic
 *    setItem whose result is read back (the old value is put back if it does not match);
 *  - `:previous` may be dropped for space only when a newer copy has been written, read back
 *    and validated. No other career copy is ever removed to make room;
 *  - a tab never writes over a newer valid career written by another tab;
 *  - an import is only final once its journal is removed: a crash before that brings the
 *    original career back.
 */
import {encodeSave, decodeSave} from './save-codec.js';
import {inspectSave, validStamp} from './save-guard.js';

export const storeKey = 'wtc-v60-career'; // Clé historique conservée pour compatibilité.
export const backupKey = storeKey + ':backup';
export const previousKey = storeKey + ':previous';
export const preImportKey = storeKey + ':preimport';
export const preImportStagingKey = storeKey + ':preimport-staging';
export const preImportLegacyKey = storeKey + ':preimport-legacy';
export const importJournalKey = storeKey + ':import-journal';
export const CAREER_STORAGE_KEYS = [storeKey, backupKey, previousKey, preImportKey, preImportStagingKey, preImportLegacyKey, importJournalKey];

const get = key => { try { return localStorage.getItem(key); } catch { return null; } };
const remove = key => { try { localStorage.removeItem(key); } catch { /* checked by reading back */ } return get(key) === null; };
/** Stamp without decoding: the key is unique in a save and cannot appear unescaped inside a string. */
const peekStamp = raw => validStamp(/"saveUpdatedAt":(\d+)/.exec(raw || '')?.[1]);

/** Decode + deep check. Never throws. */
export function readRaw(raw) {
  if (!raw) return {ok: false, reason: 'empty', errors: [], repairs: []};
  let data;
  try { data = decodeSave(raw); } catch (error) { return {ok: false, reason: error?.code || 'unreadable', errors: ['fichier illisible'], repairs: []}; }
  const result = inspectSave(data);
  return result.ok ? result : {...result, reason: 'invalid'};
}
/** Moment of the career a copy represents; `:previous` keeps the last copy of an earlier moment. */
const moment = data => `${data?.version}|${data?.player?.id}|${data?.dayIndex}`;
/** Check results of the last few raw copies, so an unchanged slot is not decoded at every save. */
const checked = new Map();
function check(raw) {
  if (!raw) return {ok: false};
  let entry = checked.get(raw);
  if (entry) checked.delete(raw);
  else { const r = readRaw(raw); entry = {ok: r.ok, reason: r.reason, errors: r.errors, moment: r.ok ? moment(r.data) : null}; }
  checked.set(raw, entry);
  if (checked.size > 4) checked.delete(checked.keys().next().value);
  return entry;
}
const isSound = raw => check(raw).ok;

/** One verified write. On mismatch the former content is put back. */
export function putVerified(key, raw) {
  const before = get(key);
  if (before === raw) return {ok: true};
  try { localStorage.setItem(key, raw); } catch { return {ok: false, reason: 'write'}; }
  if (get(key) === raw) return {ok: true};
  if (before === null) remove(key); else { try { localStorage.setItem(key, before); } catch { /* reported below */ } }
  return {ok: false, reason: 'verify-mismatch'};
}

/** After a refused write: true when `key` itself is writable, i.e. the browser only lacks space. */
function lacksSpace(key) {
  const current = get(key);
  try { localStorage.setItem(key, current ?? ''); } catch { return false; }
  if (current === null) remove(key);
  return true;
}

export function snapshotKeys(keys = CAREER_STORAGE_KEYS) { return Object.fromEntries(keys.map(k => [k, get(k)])); }
export function rollbackKeys(snapshot) {
  const pending = () => Object.keys(snapshot).filter(k => get(k) !== snapshot[k]);
  for (let pass = 0; pass < 3 && pending().length; pass++) {
    for (const k of pending()) if (snapshot[k] !== null) putVerified(k, snapshot[k]);
    // Only entries created by the aborted operation are removed.
    for (const k of pending()) if (snapshot[k] === null) remove(k);
  }
  const lost = pending();
  // A browser that mangles writes to :preimport also mangles its repair: park the former copy.
  if (lost.includes(preImportKey) && snapshot[preImportKey]) putVerified(preImportLegacyKey, snapshot[preImportKey]);
  return lost;
}

/** Highest stamp this tab has loaded or written. Anything newer comes from another tab. */
let lastStamp = 0;
let known = new Map();
let wiped = false;
const remember = () => { known = new Map([storeKey, backupKey].map(k => [k, get(k)])); };

export function hasConflict() {
  if (wiped) return true;
  return [storeKey, backupKey].some(k => { const raw = get(k); return raw !== null && raw !== known.get(k) && (check(raw).reason === 'newer-format' || (peekStamp(raw) > lastStamp && isSound(raw))); });
}
/** Feed `storage` events: tells a deletion made by another tab from an eviction by the browser. */
export function noteExternalChange(event) {
  if (event.key === null || (event.key === storeKey && event.newValue === null)) wiped = wiped || lastStamp > 0;
  return hasConflict();
}

/** Newest usable copy. Reads only. status: empty | ok | corrupt */
export function openSave() {
  wiped = false;
  const slots = [storeKey, backupKey, previousKey].map(key => ({key, raw: get(key)}));
  const journal = readJournal();
  if (journal) for (const key of [preImportKey, preImportStagingKey]) slots.push({key, raw: get(key)});
  const found = slots.filter(s => s.raw !== null && s.raw !== '');
  lastStamp = Math.max(0, ...found.map(s => peekStamp(s.raw)));
  remember();
  if (!found.length) return {status: 'empty', candidates: []};
  const read = found.map(s => ({...s, stamp: peekStamp(s.raw), ...readRaw(s.raw)}));
  if (read.some(r => r.reason === 'newer-format')) return {status: 'corrupt', reason: 'newer-format', candidates: []};
  let usable = read.filter(r => r.ok).sort((a, b) => b.stamp - a.stamp);
  // Unfinished import: whatever it wrote carries a stamp above the journal's.
  const original = journal ? usable.filter(r => r.stamp <= journal.stamp) : [];
  if (original.length) usable = original;
  if (!usable.length) return {status: 'corrupt', reason: 'unreadable', candidates: []};
  const skipped = !journal && read.some(r => !r.ok && r.stamp > usable[0].stamp) || (!journal && read.some(r => !r.ok && r.key === storeKey));
  return {status: 'ok', candidates: usable, skipped, interruptedImport: !!journal};
}

/**
 * Save the career. status:
 *  primary  – main copy written, read back and valid (`backup` tells whether the second copy is too)
 *  backup   – main copy refused, but the second copy holds this state
 *  conflict – another tab saved a newer career: nothing written
 *  failed   – nothing holds this state; earlier copies untouched
 */
export function commitSave(state) {
  if (hasConflict()) return {status: 'conflict'};
  const disk = {store: get(storeKey), backup: get(backupKey)};
  // Nothing changed since the last save (screens often save twice in a row): the three copies are already in place.
  if (disk.store !== null && isSound(get(previousKey)) && disk.store === disk.backup && validStamp(state.saveUpdatedAt) === peekStamp(disk.store)) {
    let same = null;
    try { same = encodeSave(state); } catch { /* reported below */ }
    if (same === disk.store && isSound(same)) return {status: 'primary', backup: true, droppedPrevious: false, unchanged: true, bytes: same.length * 2, raw: same};
  }
  const stamp = Math.max(Date.now(), lastStamp + 1, validStamp(state.saveUpdatedAt) + 1, ...[disk.store, disk.backup, get(previousKey)].map(r => peekStamp(r) + 1));
  const stampBefore = state.saveUpdatedAt;
  state.saveUpdatedAt = stamp;
  let raw;
  try { raw = encodeSave(state); } catch (error) { state.saveUpdatedAt = stampBefore; return {status: 'failed', reason: 'serialize', error}; }
  if (!isSound(raw)) { state.saveUpdatedAt = stampBefore; return {status: 'failed', reason: 'invalid', errors: check(raw).errors}; }

  const storeSound = isSound(disk.store);
  if (storeSound) rotatePrevious(disk.store, state);

  let droppedPrevious = null;
  /** Free `:previous`; `newer` is a verified copy that outlives it. */
  const dropPrevious = newer => {
    const previous = get(previousKey);
    if (previous === null || !isSound(newer) || peekStamp(previous) > peekStamp(newer)) return false;
    // Rewriting it unchanged costs no space: if even that is refused, it could not be put back.
    try { localStorage.setItem(previousKey, previous); } catch { return false; }
    if (!remove(previousKey)) return false;
    droppedPrevious = previous;
    return true;
  };
  const restorePrevious = () => { if (droppedPrevious !== null && putVerified(previousKey, droppedPrevious).ok) droppedPrevious = null; };
  const write = (key, newer) => {
    let r = putVerified(key, raw);
    if (!r.ok && r.reason === 'write' && lacksSpace(key) && dropPrevious(newer())) { r = putVerified(key, raw); if (!r.ok) restorePrevious(); }
    return r.ok;
  };
  const survivor = () => get(backupKey) === raw ? raw : get(storeKey);
  let backup, primary;
  // Start with the slot that does not hold the newest valid copy.
  if (!isSound(disk.backup) || (storeSound && peekStamp(disk.store) >= peekStamp(disk.backup))) { backup = write(backupKey, survivor); primary = write(storeKey, survivor); }
  else { primary = write(storeKey, () => disk.backup); backup = write(backupKey, () => get(storeKey)); }
  if (!primary && !backup) state.saveUpdatedAt = stampBefore; else lastStamp = stamp;
  remember();
  return {status: primary ? 'primary' : backup ? 'backup' : 'failed', reason: primary ? undefined : 'write', backup, droppedPrevious: droppedPrevious !== null, bytes: raw.length * 2, raw};
}

/** The current main copy becomes `:previous` when the career is about to move to another day, player or version. */
function rotatePrevious(currentRaw, next) {
  if (isSound(get(previousKey)) && check(currentRaw).moment === moment(next)) return;
  try { putVerified(previousKey, encodeSave(decodeSave(currentRaw))); } catch { /* optional copy */ }
}

// ---- Imports -------------------------------------------------------------------------
function readJournal() { try { const j = JSON.parse(get(importJournalKey)); return j && Number.isFinite(j.stamp) ? j : null; } catch { return null; } }
/** Marks the start of an import; until closeJournal() a reload returns to the career in place now. */
export function openJournal() { return putVerified(importJournalKey, JSON.stringify({stamp: Math.max(lastStamp, ...[storeKey, backupKey, previousKey].map(k => peekStamp(get(k))))})); }
export function closeJournal() { return remove(importJournalKey); }

/** Prefer :preimport, then legacy (V10.5.4), then staging. */
export function readPreImport() {
  for (const key of [preImportKey, preImportLegacyKey, preImportStagingKey]) {
    const raw = get(key), r = readRaw(raw);
    if (r.ok) return {raw, parsed: r.data, key};
  }
  return null;
}

/** Shorter opponent histories: last resort when the complete copy does not fit. */
function trimmed(career) {
  const copy = JSON.parse(JSON.stringify(career));
  for (const o of copy.opponents || []) for (const k of ['pointHistory', 'racePointHistory']) if (Array.isArray(o[k])) o[k] = o[k].slice(-1);
  for (const k of ['events', 'financeLedger', 'worldResults']) if (Array.isArray(copy[k])) copy[k] = copy[k].slice(0, 40);
  return copy;
}

/**
 * Keep `career` in :preimport. Staging is written and verified first, so at any time either the
 * former or the new restore copy is readable. On failure every key is as before.
 */
export function protectCareer(career) {
  if (!career) return {ok: false, reason: 'empty-career'};
  try { localStorage.setItem('__wtc_probe__', '1'); localStorage.removeItem('__wtc_probe__'); } catch { return {ok: false, reason: 'unavailable'}; }
  const before = snapshotKeys([preImportKey, preImportStagingKey, preImportLegacyKey]);
  let last = {ok: false, reason: 'staging'};
  for (const [complete, build] of [[true, () => career], [false, () => trimmed(career)]]) {
    let raw;
    try { raw = encodeSave(build()); } catch { return {ok: false, reason: 'serialize'}; }
    const copy = readRaw(raw);
    if (!copy.ok) return {ok: false, reason: 'verify-invalid'};
    if (copy.data.player.id !== career.player?.id) return {ok: false, reason: 'verify-identity'};
    const bytes = raw.length * 2;
    const staged = putVerified(preImportStagingKey, raw);
    if (!staged.ok) { rollbackKeys(before); last = {ok: false, reason: staged.reason === 'write' ? 'staging' : staged.reason, bytes}; if (staged.reason === 'write') continue; return last; }
    const promoted = putVerified(preImportKey, raw);
    if (promoted.ok) { remove(preImportStagingKey); remove(preImportLegacyKey); return {ok: true, raw, complete, bytes}; }
    rollbackKeys(before);
    last = {ok: false, reason: promoted.reason === 'write' ? 'promote' : promoted.reason, bytes};
    // Only a lack of space is worth a second, shorter attempt.
    if (promoted.reason !== 'write') return last;
  }
  return last;
}

// ---- Recovery screen -------------------------------------------------------------------
export const RECOVERY_SLOTS = [[storeKey, 'Sauvegarde principale'], [backupKey, 'Copie de secours'], [previousKey, 'Copie précédente'], [preImportKey, 'Avant le dernier import'], [preImportStagingKey, 'Avant import (temporaire)'], [preImportLegacyKey, 'Avant import (ancienne)']];
export function listCopies() {
  return RECOVERY_SLOTS.map(([key, label]) => ({key, label, raw: get(key)})).filter(c => c.raw).map(c => ({...c, stamp: peekStamp(c.raw), ...readRaw(c.raw)}));
}
/**
 * Make `data` the career opened next, at the player's request. A valid career it replaces is
 * first copied to another slot; if that is not possible nothing changes.
 */
export function adoptCareer(data, {sourceKey = null} = {}) {
  const inspected = inspectSave(JSON.parse(JSON.stringify(data)));
  if (!inspected.ok) return {ok: false, reason: 'invalid', errors: inspected.errors};
  const before = snapshotKeys();
  const chosen = inspected.data;
  chosen.saveUpdatedAt = Math.max(Date.now(), ...Object.values(before).map(r => peekStamp(r) + 1));
  const raw = encodeSave(chosen), current = before[storeKey];
  const abort = reason => ({ok: false, reason, incomplete: rollbackKeys(before)});
  let slot = null;
  if (sourceKey !== storeKey && isSound(current)) {
    const free = [preImportKey, previousKey, backupKey].find(k => before[k] === current || !isSound(before[k]));
    slot = free || (sourceKey && sourceKey !== storeKey ? sourceKey : previousKey);
    const kept = encodeSave(decodeSave(current));
    if (free) { if (before[slot] !== current && !putVerified(slot, kept).ok) return abort('write'); }
    else {
      if (!putVerified(preImportStagingKey, kept).ok) return abort('write');
      if (!putVerified(storeKey, raw).ok) return abort('write');
      if (!putVerified(slot, kept).ok) return abort('write');
      if (before[preImportStagingKey] === null) remove(preImportStagingKey); else putVerified(preImportStagingKey, before[preImportStagingKey]);
    }
  }
  if (!putVerified(storeKey, raw).ok) return abort('write');
  if (!remove(importJournalKey)) return abort('write');
  return {ok: true, keptIn: slot};
}
/** Delete every career key (new career, after explicit confirmation). All or nothing: a refused deletion puts everything back. */
export function clearAllCareerKeys() {
  const failed = [], before = snapshotKeys(), stamp = lastStamp;
  checked.clear();
  for (const k of CAREER_STORAGE_KEYS) {
    try { localStorage.removeItem(k); } catch { /* checked below */ }
    let still;
    try { still = localStorage.getItem(k); } catch { still = '?'; }
    if (still != null) failed.push(k);
  }
  const lost = failed.length ? rollbackKeys(before) : [];
  if (failed.length) lastStamp = stamp; else { lastStamp = 0; wiped = false; }
  remember();
  return {ok: failed.length === 0, failed, lost};
}
export function estimateCareerStorageBytes() { return CAREER_STORAGE_KEYS.reduce((n, k) => n + (get(k)?.length || 0) * 2, 0); }
