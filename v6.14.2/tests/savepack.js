// v5.15: сжатие сейвов и импорт при нехватке места в браузере
const path = require('path'), assert = require('assert'), fs = require('fs'), vm = require('vm');
for (const f of ['util', 'data', 'data2', 'data6', 'map', 'car', 'sim', 'pawns', 'orders', 'market', 'events', 'race', 'waste', 'body', 'city', 'travel', 'sim6']) require(path.join(__dirname, '..', 'js', f + '.js'));
const WW = globalThis.WW; WW.G.newGame('legacy', 5, 'gas'); const raw = WW.G.save();
const load = ls => { const W2 = Object.assign({}, WW, { UI: { act: {}, close() {}, pops() {}, setSpeed() {}, hud() {} } }); vm.runInNewContext(fs.readFileSync(path.join(__dirname, '../js/modals.js'), 'utf8'), { WW: W2, TextEncoder, TextDecoder, localStorage: ls, document: {}, clearInterval() {}, clearTimeout() {}, cancelAnimationFrame() {} }); return W2.MOD; };
const store = (limit) => { const m = new Map(); const size = () => [...m].reduce((a, [k, v]) => a + k.length + v.length, 0); return { m, ls: { getItem: k => m.has(k) ? m.get(k) : null, setItem: (k, v) => { v = String(v); const was = m.has(k) ? m.get(k).length + k.length : 0; if (size() - was + k.length + v.length > limit) { const e = new Error('The quota has been exceeded.'); e.name = 'QuotaExceededError'; throw e; } m.set(k, v); }, removeItem: k => m.delete(k), get length() { return m.size; }, key: i => [...m.keys()][i] ?? null } }; };
// 1) туда и обратно, ровно тот же текст, заметно меньше
const M = load(store(1e9).ls); const p = M.pack(raw); assert.ok(p.startsWith('z1:') && p.length < raw.length * .5, 'сжато минимум вдвое: ' + raw.length + ' -> ' + p.length); assert.equal(M.unpack(p), raw, 'распаковалось без потерь');
assert.equal(M.unpack(raw), raw, 'старый несжатый сейв читается как раньше');
for (const s of ['', 'я', 'x'.repeat(450000), JSON.stringify({ t: 'Привет, мир '.repeat(40000) })]) assert.equal(M.unpack(M.pack(s)), s);
// 2) импорт: несжатый экспорт из старой версии влезает в квоту, где несжатые четыре слота уже не поместились бы
const text = JSON.stringify({ saves: Object.fromEntries(['auto', '1', '2', '3'].flatMap(sl => [['ww_release_v6112_save_' + sl, raw], ['ww_release_v6112_meta_' + sl, '{"date":"d"}']])) });
const lim = Math.round(raw.length * 2.2), st = store(lim); const MI = load(st.ls); const r = MI.importSaves(text);
assert.equal(r.err, '', 'все четыре слота влезли после сжатия'); assert.equal(r.n, 4); assert.ok(/старых версий/.test(load(store(1e9).ls).importSaves(JSON.stringify({ saves: { ww_release_v61_save_1: raw } })).err), 'сейвы 6.1 не принимаются, с понятной причиной'); assert.equal(MI.unpack(st.m.get('ww_release_v6142_save_2')), raw);
// 3) совсем мало места: не падаем, говорим причину, ручные слоты записаны раньше автосейва
const st2 = store(Math.round(raw.length * .5)); const r2 = load(st2.ls).importSaves(text);
assert.ok(r2.err && /места/.test(r2.err) && r2.n < 4, 'ошибка про место: ' + r2.err); assert.ok(r2.n === 0 || st2.m.has('ww_release_v6142_save_1'), 'сначала слот 1');
// 4) очистка старых версий не трогает текущую
const st3 = store(1e9); st3.m.set('ww_release_v513_save_1', 'a'); st3.m.set('ww_release_v513_meta_1', 'b'); st3.m.set('ww_release_v6142_save_1', 'cur'); st3.m.set('other', 'x');
assert.equal(load(st3.ls).purgeOld,undefined); assert.ok(st3.m.has('ww_release_v6142_save_1') && st3.m.has('other'));
console.log('Сжатие сейвов и импорт — OK');
