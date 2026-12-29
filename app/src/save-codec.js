/**
 * Lossless save codec (V10.5.7).
 *
 * A career is ~1.3M characters of JSON after one season, mostly the 500 opponents
 * (attributes, 52-week point histories) and repeated key names. Three plain copies do
 * not fit in ~5 MiB of localStorage. Large saves are therefore stored compactly:
 *  - numbers of `attrs` and point histories are packed into a 15-bits-per-character string;
 *  - rows sharing the same keys (opponents, match history, rivalry meetings) store the keys once.
 *
 * Nothing is rounded, merged or dropped: decodeSave(encodeSave(x)) is JSON-identical to x.
 * Anything that is not exactly in the expected shape is left as ordinary JSON.
 * Exported files stay plain JSON.
 */
export const PACK_VERSION = 1;
/** Smaller worlds stay plain JSON: packing only pays off on real 500-opponent careers. */
export const PACK_MIN_OPPONENTS = 150;

const BASE = 0x4000; // 0x4000..0xBFFF: no surrogates, no characters JSON has to escape
const POINT_FIELDS = ['pointHistory', 'racePointHistory'];
const isObj = v => !!v && typeof v === 'object' && !Array.isArray(v);

class ByteWriter {
  constructor() { this.buf = new Uint8Array(1 << 16); this.len = 0; this.view = new DataView(this.buf.buffer); }
  need(n) {
    if (this.len + n <= this.buf.length) return;
    const next = new Uint8Array(Math.max(this.buf.length * 2, this.len + n));
    next.set(this.buf); this.buf = next; this.view = new DataView(next.buffer);
  }
  double(v) { this.need(8); this.view.setFloat64(this.len, v); this.len += 8; }
  uint(v) {
    this.need(8);
    while (v >= 128) { this.buf[this.len++] = (v % 128) | 128; v = Math.floor(v / 128); }
    this.buf[this.len++] = v;
  }
  int(v) { this.uint(v < 0 ? -v * 2 - 1 : v * 2); }
}
class ByteReader {
  constructor(bytes) { this.buf = bytes; this.pos = 0; this.view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength); }
  double() { const v = this.view.getFloat64(this.pos); this.pos += 8; return v; }
  uint() {
    let v = 0, mul = 1, b;
    do {
      if (this.pos >= this.buf.length) throw new Error('Données compactes tronquées');
      b = this.buf[this.pos++]; v += (b & 127) * mul; mul *= 128;
    } while (b & 128);
    return v;
  }
  int() { const v = this.uint(); return v % 2 ? -(v + 1) / 2 : v / 2; }
}
function checksum(bytes) {
  let h = 0x811c9dc5;
  for (let i = 0; i < bytes.length; i++) h = Math.imul(h ^ bytes[i], 0x01000193);
  return h >>> 0;
}
function bytesToText(bytes) {
  const codes = [];
  let acc = 0, bits = 0, out = '';
  for (let i = 0; i < bytes.length; i++) {
    acc = (acc << 8) | bytes[i]; bits += 8;
    if (bits >= 15) { bits -= 15; codes.push(BASE + ((acc >> bits) & 0x7fff)); acc &= (1 << bits) - 1; }
    if (codes.length >= 4096) { out += String.fromCharCode.apply(null, codes); codes.length = 0; }
  }
  if (bits > 0) codes.push(BASE + ((acc << (15 - bits)) & 0x7fff));
  return out + String.fromCharCode.apply(null, codes);
}
function textToBytes(text, length) {
  if (typeof text !== 'string' || text.length !== Math.ceil(length * 8 / 15)) throw new Error('Données compactes tronquées');
  const bytes = new Uint8Array(length);
  let acc = 0, bits = 0, n = 0;
  for (let i = 0; i < text.length; i++) {
    const v = text.charCodeAt(i) - BASE;
    if (v < 0 || v > 0x7fff) throw new Error('Données compactes illisibles');
    acc = (acc << 15) | v; bits += 15;
    while (bits >= 8 && n < length) { bits -= 8; bytes[n++] = (acc >> bits) & 255; }
    acc &= (1 << bits) - 1;
  }
  return bytes;
}

/** Key table shared by every packed row. */
class Shapes {
  constructor(list = []) { this.list = list; this.index = new Map(list.map((k, i) => [k.join('\u0000'), i])); }
  of(keys) {
    const id = keys.join('\u0000');
    if (!this.index.has(id)) { this.index.set(id, this.list.length); this.list.push(keys); }
    return this.index.get(id);
  }
}
const definedKeys = o => Object.keys(o).filter(k => o[k] !== undefined && typeof o[k] !== 'function');
const packableRow = o => isObj(o) && typeof o.toJSON !== 'function' && !Object.keys(o).some(k => k === '__proto__' || k.includes('\u0000'));

function packRows(list, shapes) {
  if (!Array.isArray(list) || !list.length || !list.every(packableRow)) return null;
  return list.map(o => { const keys = definedKeys(o); return [shapes.of(keys), ...keys.map(k => o[k])]; });
}
function unpackRows(rows, shapes) {
  return rows.map(row => {
    const keys = shapes[row[0]];
    if (!Array.isArray(keys) || keys.length !== row.length - 1) throw new Error('Données compactes incohérentes');
    const o = {};
    for (let i = 0; i < keys.length; i++) o[keys[i]] = row[i + 1];
    return o;
  });
}
function packableAttrs(a) {
  if (!packableRow(a)) return false;
  for (const k of Object.keys(a)) if (typeof a[k] !== 'number' || !Number.isFinite(a[k]) || Object.is(a[k], -0)) return false;
  return true;
}
function packablePoints(list) {
  if (!Array.isArray(list)) return false;
  for (const e of list) {
    if (!isObj(e)) return false;
    const k = Object.keys(e);
    if (k.length !== 2 || k[0] !== 'dayIndex' || k[1] !== 'points') return false;
    for (const v of [e.dayIndex, e.points]) if (!Number.isSafeInteger(v) || Math.abs(v) > 1e12 || Object.is(v, -0)) return false;
  }
  return true;
}

/** Plain object → stored string. */
export function encodeSave(state) {
  // A field already using a reserved name cannot be packed unambiguously.
  if (!isObj(state) || 'wtcPacked' in state || !(state.opponents?.length >= PACK_MIN_OPPONENTS) || !Array.isArray(state.opponents) || !state.opponents.every(packableRow)) {
    const plain = JSON.stringify(state);
    if (plain === undefined) throw new Error('Carrière non sérialisable');
    return plain;
  }
  const shapes = new Shapes(), bytes = new ByteWriter();
  const opponents = state.opponents.map(o => {
    const copy = {};
    let flags = 0;
    for (const k of definedKeys(o)) copy[k] = o[k];
    if (packableAttrs(o.attrs)) {
      flags |= 1;
      const keys = Object.keys(o.attrs);
      copy.attrs = shapes.of(keys);
      for (const k of keys) bytes.double(o.attrs[k]);
    }
    POINT_FIELDS.forEach((field, i) => {
      if (!packablePoints(o[field])) return;
      flags |= 2 << i;
      copy[field] = 0;
      bytes.uint(o[field].length);
      let last = 0;
      for (const e of o[field]) { bytes.int(e.dayIndex - last); bytes.int(e.points); last = e.dayIndex; }
    });
    const keys = definedKeys(copy);
    return [flags, shapes.of(keys), ...keys.map(k => copy[k])];
  });
  const out = {...state, opponents: {rows: opponents}};
  const packed = {v: PACK_VERSION, rivalries: [], history: 0};
  const history = packRows(state.player?.history, shapes);
  if (history) { out.player = {...state.player, history}; packed.history = 1; }
  if (isObj(state.rivalries)) {
    out.rivalries = {...state.rivalries};
    for (const [id, r] of Object.entries(state.rivalries)) {
      const rows = isObj(r) && id !== '__proto__' ? packRows(r.meetings, shapes) : null;
      if (rows) out.rivalries[id] = {...r, meetings: rows}; else packed.rivalries.push(id);
    }
  }
  const data = bytes.buf.subarray(0, bytes.len);
  Object.assign(packed, {shapes: shapes.list, bytes: data.length, sum: checksum(data), data: bytesToText(data)});
  return JSON.stringify({wtcPacked: packed, ...out});
}

/** Stored string (packed or plain JSON) → plain object. Throws on any inconsistency. */
export function decodeSave(raw) {
  const parsed = JSON.parse(raw);
  if (!isObj(parsed) || !('wtcPacked' in parsed)) return parsed;
  const {wtcPacked: packed, ...state} = parsed;
  if (!isObj(packed) || packed.v !== PACK_VERSION) {
    const error = new Error('Format de sauvegarde plus récent que cette version du jeu');
    error.code = 'newer-format';
    throw error;
  }
  const bytes = textToBytes(packed.data, packed.bytes);
  if (checksum(bytes) !== packed.sum) throw new Error('Somme de contrôle incorrecte');
  const reader = new ByteReader(bytes);
  state.opponents = state.opponents.rows.map(([flags, ...row]) => {
    const o = unpackRows([row], packed.shapes)[0];
    if (flags & 1) {
      const attrs = {};
      for (const k of packed.shapes[o.attrs]) attrs[k] = reader.double();
      o.attrs = attrs;
    }
    POINT_FIELDS.forEach((field, i) => {
      if (!(flags & (2 << i))) return;
      const n = reader.uint(), list = [];
      let day = 0;
      for (let j = 0; j < n; j++) { day += reader.int(); list.push({dayIndex: day, points: reader.int()}); }
      o[field] = list;
    });
    return o;
  });
  if (reader.pos !== bytes.length) throw new Error('Données compactes incohérentes');
  if (packed.history) state.player.history = unpackRows(state.player.history, packed.shapes);
  if (isObj(state.rivalries)) {
    const untouched = new Set(packed.rivalries);
    for (const [id, r] of Object.entries(state.rivalries)) if (!untouched.has(id)) r.meetings = unpackRows(r.meetings, packed.shapes);
  }
  return state;
}
