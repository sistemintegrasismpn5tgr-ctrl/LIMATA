/* Emulator Apps Script di memori. Tidak mengakses akun atau server Google. */
const fs = require('fs'), vm = require('vm'), crypto = require('crypto'), assert = require('assert');
const meter={reads:0,writes:0,cells:0};
const sheets = {}, props = {}, CACHE = {};
function mkSheet(name) { const d = []; return { d, getName: () => name, getLastRow: () => { for (let i = d.length - 1; i >= 0; i--) if ((d[i] || []).some(x => x !== '' && x != null)) return i + 1; return 0; }, getLastColumn: () => d.reduce((m, r) => Math.max(m, r.length), 0), getMaxRows: () => 1000, getMaxColumns: () => 26,
  getRange: (r, c, nr = 1, nc = 1) => ({ getDisplayValues: () => { meter.reads++;meter.cells+=nr*nc; const o = []; for (let i = 0; i < nr; i++) { const row = d[r - 1 + i] || [], x = []; for (let j = 0; j < nc; j++) x.push(row[c - 1 + j] == null ? '' : String(row[c - 1 + j]).replace(/^'/, '')); o.push(x); } return o; }, getValues() { return this.getDisplayValues(); },
    setValues(v) { meter.writes++;v.forEach((row, i) => { const R = d[r - 1 + i] = d[r - 1 + i] || []; row.forEach((x, j) => R[c - 1 + j] = x); }); return this; }, setFontWeight() { return this; }, setNumberFormat() { return this; }, clearContent() { for (let i = 0; i < nr; i++) { const R = d[r - 1 + i]; if (R) for (let j = 0; j < nc; j++) R[c - 1 + j] = ''; } return this; } }), setFrozenRows() { } }; }
const ss = { getId: () => 'ss', getSheets: () => Object.values(sheets), getSheetByName: n => sheets[n] || null, insertSheet: n => (sheets[n] = mkSheet(n)) };
const ctx = { console, SpreadsheetApp: { getActiveSpreadsheet: () => ss, openById: () => ss },
  CacheService: { getScriptCache: () => ({ get: k => CACHE[k] ?? null, getAll: ks => Object.fromEntries(ks.filter(k => k in CACHE).map(k => [k, CACHE[k]])), put: (k, v) => { CACHE[k] = String(v); }, putAll: o => Object.assign(CACHE, o), remove: k => { delete CACHE[k]; } }) },
  PropertiesService: { getScriptProperties: () => ({ getProperty: k => props[k] ?? null, setProperty: (k, v) => { props[k] = String(v); }, getProperties: () => Object.assign({}, props), deleteProperty: k => { delete props[k]; } }) },
  LockService: { getScriptLock: () => ({ waitLock() { }, tryLock: () => true, releaseLock() { } }) },
  Utilities: { getUuid: () => crypto.randomUUID(), DigestAlgorithm: { SHA_256: 1 }, Charset: { UTF_8: 1 }, computeDigest: (a, s) => [...crypto.createHash('sha256').update(String(s)).digest()].map(b => b > 127 ? b - 256 : b), base64Encode: b => Buffer.from(b).toString('base64'), base64Decode: s => [...Buffer.from(s, 'base64')], newBlob: (b, m, n) => ({ getBytes: () => b }),
    formatDate: (d, tz, f) => { const x = new Date(d.getTime() + 7 * 3600e3).toISOString(); return String(f || 'yyyy-MM-dd HH:mm').replace('yyyy', x.slice(0, 4)).replace('MM', x.slice(5, 7)).replace('dd', x.slice(8, 10)).replace('HH', x.slice(11, 13)).replace('mm', x.slice(14, 16)).replace('ss', x.slice(17, 19)); }, sleep() { } },
  ContentService: { createTextOutput: s => ({ s, setMimeType() { return this; } }), MimeType: { JSON: 1 } }, Session: { getScriptTimeZone: () => 'Asia/Jakarta' } };
vm.createContext(ctx); vm.runInContext(fs.readFileSync(__dirname + '/../Code.gs', 'utf8'), ctx);
const call = p => JSON.parse(ctx.doPost({ postData: { contents: JSON.stringify(p) } }).s);
module.exports={ctx,call,meter};
