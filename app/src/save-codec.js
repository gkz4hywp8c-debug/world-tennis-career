/**
 * Lossless save codec (V10.5.7).
 *
 * A career is ~1.3M characters of JSON after one season, mostly the 500 opponents
 * (attributes, 52-week point histories) and repeated key names. Three plain copies do
 * not fit in ~5 MiB of localStorage. Large saves are therefore stored compactly:
 *  - numbers of `attrs` and point histories are packed into a 15-bits-per-character string;
 *  - lists of similar rows (match history, rivalry meetings, calendar, ledgers) are written in the
 *    same string: keys and texts are stored once and referred to by number. These lists grow for the
 *    whole career, and most of their texts (tournaments, opponents, scores) repeat.
 *
 * Nothing is rounded, merged or dropped: decodeSave(encodeSave(x)) is JSON-identical to x.
 * Anything that is not exactly in the expected shape is left as ordinary JSON.
 * Exported files stay plain JSON.
 */
/** 1: first V10.5.7 test builds (still readable). 2: history, rivalries and ledgers in the packed string. */
export const PACK_VERSION = 2;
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

/** Top-level lists written as tables. */
const TABLES = ['tournaments', 'events', 'financeLedger', 'worldResults', 'weeklyHistory', 'pressHistory', 'careerMoments', 'seasonArchive'];
const RAW = 0, TEXT = 1, INT = 2, DOUBLE = 3, TRUE = 4, FALSE = 5, NULL = 6, DATE = 7;
const packableTable = list => Array.isArray(list) && list.length > 0 && list.every(packableRow);
/** Milliseconds of a text that is exactly an ISO date, else null. */
function isoTime(v) {
  if (v.length !== 24 || v[23] !== 'Z' || v[10] !== 'T') return null;
  const t = Date.parse(v);
  return Number.isFinite(t) && new Date(t).toISOString() === v ? t : null;
}
/** `texts` and `raw` hold what the byte stream refers to; `date` is the last date written. */
function writeTable(list, ctx) {
  const {bytes, shapes} = ctx;
  bytes.uint(list.length);
  for (const row of list) {
    const keys = definedKeys(row);
    bytes.uint(shapes.of(keys));
    for (const k of keys) {
      const v = row[k];
      if (typeof v === 'string') {
        const t = isoTime(v);
        if (t !== null) { bytes.uint(DATE); bytes.int(t - ctx.date); ctx.date = t; continue; }
        let id = ctx.index.get(v);
        if (id === undefined) { id = ctx.texts.length; ctx.texts.push(v); ctx.index.set(v, id); }
        bytes.uint(TEXT); bytes.uint(id);
      } else if (typeof v === 'number') {
        if (!Number.isFinite(v)) bytes.uint(NULL); // as JSON does
        else if (Number.isInteger(v) && Math.abs(v) <= 1e12) { bytes.uint(INT); bytes.int(v); }
        else { bytes.uint(DOUBLE); bytes.double(v); }
      } else if (v === true) bytes.uint(TRUE);
      else if (v === false) bytes.uint(FALSE);
      else if (v === null) bytes.uint(NULL);
      else { bytes.uint(RAW); ctx.raw.push(v); }
    }
  }
}
function readTable(ctx) {
  const {reader, shapes} = ctx, n = reader.uint(), list = [];
  for (let i = 0; i < n; i++) {
    const keys = shapes[reader.uint()], o = {};
    if (!Array.isArray(keys)) throw new Error('Données compactes incohérentes');
    for (const k of keys) {
      const type = reader.uint();
      if (type === TEXT) { o[k] = ctx.texts[reader.uint()]; if (typeof o[k] !== 'string') throw new Error('Données compactes incohérentes'); }
      else if (type === INT) o[k] = reader.int();
      else if (type === DATE) { ctx.date += reader.int(); o[k] = new Date(ctx.date).toISOString(); }
      else if (type === DOUBLE) o[k] = reader.double();
      else if (type === TRUE || type === FALSE) o[k] = type === TRUE;
      else if (type === NULL) o[k] = null;
      else if (type === RAW && ctx.nextRaw < ctx.raw.length) o[k] = ctx.raw[ctx.nextRaw++];
      else throw new Error('Données compactes incohérentes');
    }
    list.push(o);
  }
  return list;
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
  const packed = {v: PACK_VERSION, tables: [], history: 0, rivalries: []};
  const ctx = {bytes, shapes, texts: [], index: new Map(), raw: [], date: 0};
  // Written then read in this order: tables, match history, rivalries.
  for (const field of TABLES) if (packableTable(state[field])) { packed.tables.push(field); out[field] = 0; writeTable(state[field], ctx); }
  if (packableTable(state.player?.history)) { packed.history = 1; out.player = {...state.player, history: 0}; writeTable(state.player.history, ctx); }
  if (isObj(state.rivalries)) {
    out.rivalries = {...state.rivalries};
    for (const [id, r] of Object.entries(state.rivalries)) {
      if (id === '__proto__' || !isObj(r) || !packableTable(r.meetings)) continue;
      packed.rivalries.push(id); out.rivalries[id] = {...r, meetings: 0}; writeTable(r.meetings, ctx);
    }
  }
  const data = bytes.buf.subarray(0, bytes.len);
  Object.assign(packed, {shapes: shapes.list, texts: ctx.texts, raw: ctx.raw, bytes: data.length, sum: checksum(data), data: bytesToText(data)});
  return JSON.stringify({wtcPacked: packed, ...out});
}

/** Stored string (packed or plain JSON) → plain object. Throws on any inconsistency. */
export function decodeSave(raw) {
  const parsed = JSON.parse(raw);
  if (!isObj(parsed) || !('wtcPacked' in parsed)) return parsed;
  const {wtcPacked: packed, ...state} = parsed;
  if (!isObj(packed) || (packed.v !== 1 && packed.v !== PACK_VERSION)) {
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
  if (packed.v === 1) {
    if (reader.pos !== bytes.length) throw new Error('Données compactes incohérentes');
    if (packed.history) state.player.history = unpackRows(state.player.history, packed.shapes);
    const plain = new Set(packed.rivalries); // format 1 lists the rivalries left untouched
    if (isObj(state.rivalries)) for (const [id, r] of Object.entries(state.rivalries)) if (!plain.has(id)) r.meetings = unpackRows(r.meetings, packed.shapes);
    return state;
  }
  const ctx = {reader, shapes: packed.shapes, texts: packed.texts, raw: packed.raw, nextRaw: 0, date: 0};
  for (const field of packed.tables) state[field] = readTable(ctx);
  if (packed.history) state.player.history = readTable(ctx);
  for (const id of packed.rivalries) state.rivalries[id].meetings = readTable(ctx);
  if (reader.pos !== bytes.length || ctx.nextRaw !== ctx.raw.length) throw new Error('Données compactes incohérentes');
  return state;
}
