const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const saves = new Map();
const starts = [];
const UI = { act: {}, close() {}, pops() {}, setSpeed() {}, hud() {} };
const WW = {
  U: { esc: String, money: String },
  D: { scenarios: {
    tutor94: { tutor: 2, n: 'Training 94', d: '', year: 1994, money: 5000, site: 'ind3' },
    tutor: { tutor: 1, n: 'Training', d: '', year: 1988, money: 3000 },
    legacy: { n: 'Legacy', d: '', year: 1988, money: 3000 },
    heir: { n: 'Heir', d: '', year: 1988, money: 60000 }
  }, sites: { gas: { i: '', n: 'Gas', d: '', clients: 1, loan: 1 }, home: { i: '', n: 'Home', d: '', clients: .75, loan: .5 } } },
  I18n:{language:'en'}, G: { newGame: (...args) => {starts.push(args);WW.S={pawns:[{owner:true}]}} }, UI,
  R: { fit() {} }, A: { play() {} }, on() {}
};
const ls = { getItem: key => saves.has(key) ? saves.get(key) : null, get length() { return saves.size; }, key: i => [...saves.keys()][i] ?? null };
vm.runInNewContext(fs.readFileSync(path.join(__dirname, '../js/modals.js'), 'utf8'), {
  WW, localStorage: ls,
  document: {getElementById:()=>({value:"James"})}, clearInterval() {}, clearTimeout() {}, cancelAnimationFrame() {}
});
const MOD = WW.MOD, A = UI.act; MOD.saveTo=()=>true;
MOD.show = (html, cls, key) => { MOD.html = html; MOD.key = key; };
MOD.hide = () => { MOD.key = null; };
WW.D.scenarios.build94 = { n: 'Three in One', d: '', year: 1994, money: 5000, site: 'ind3' }; WW.D.sites.ind3 = { i: '', n: 'Ind', d: '', clients: 1, loan: 1 };

// v6.9: играются только новое обучение (на промзоне) и «Три донора»; всё остальное — легаси, серое, не выбирается и не стартует
WW.D.sites.pops=WW.D.sites.ind3;WW.D.scenarios.tutor94.site='pops';
for(const id of ['ak','co','chi','rail2','ca'])WW.D.sites[id]=WW.D.sites.ind3;
A.mNew();
assert.equal(MOD.selScn, 'tutor94', 'a new player defaults to the new training');
assert(!MOD.html.includes('Уверен?'), 'no confirmation window');
assert(MOD.html.includes('data-s="build94"') && MOD.html.includes('data-s="tutor94"'), 'training and Three Donors are open');
for (const id of ['tutor', 'legacy', 'heir']) assert(!MOD.html.includes('data-s="' + id + '"'), id + ' is legacy and not clickable');
assert(!MOD.html.includes('легаси'), 'legacy cards are marked');
assert(!MOD.html.includes('data-site="gas"') && !MOD.html.includes('data-site="home"'), 'old sites are not selectable');
A.mNew({ s: 'legacy', site: 'gas' });
assert.equal(MOD.selScn, 'tutor94', 'a legacy scenario cannot be selected');
A.mStart({ s: 'heir', site: 'gas' }); A.mStart({ s: 'tutor', site: 'gas' });
assert.equal(starts.length, 0, 'legacy scenarios cannot be started');
A.mNew({ s: 'build94' });
assert.equal(MOD.selScn, 'build94');
assert(MOD.html.includes('data-site="ind3"'), 'the 3×3 map is offered');
A.mStart({ s: 'build94', site: 'gas' });
assert.equal(starts.at(-1)[0], 'build94'); assert.equal(starts.at(-1)[2], 'ind3', 'Three Donors always starts on its map');
A.mStart({ s: 'tutor94', site: 'gas' });
assert.equal(starts.at(-1)[0], 'tutor94'); assert.equal(starts.at(-1)[2], 'pops', 'training station');
// игрок с сейвами: правила те же — легаси не открывается
saves.set('ww_release_v61_save_2', '{"save":true}');
A.mNew({ s: 'heir' }); assert.equal(MOD.selScn, 'build94', 'with saves a legacy pick falls back to Three Donors');
const count = starts.length; A.mStart({ s: 'heir', site: 'home' }); assert.equal(starts.length, count, 'legacy does not start with saves either');
saves.clear();
console.log('First-launch regression passed: only the new training and Three Donors are playable, everything else is legacy.');

// сейвы v5.0 переезжают в v5.1 при первом запуске, оригиналы остаются на месте
{
  const old = new Map([['ww_release_v57_save_auto', '{"a":1}'], ['ww_release_v57_meta_auto', '{"date":"x"}'], ['ww_release_v57_save_2', '{"b":2}'], ['ww_release_v52_save_3', '{"old":1}']]);
  const W2 = Object.assign({}, WW, { UI: { act: {}, close() {}, pops() {}, setSpeed() {}, hud() {} } });
  vm.runInNewContext(fs.readFileSync(path.join(__dirname, '../js/modals.js'), 'utf8'), {
    WW: W2, localStorage: { getItem: k => old.has(k) ? old.get(k) : null, setItem: (k, v) => old.set(k, String(v)) },
    document: {getElementById:()=>({value:"James"})}, clearInterval() {}, clearTimeout() {}, cancelAnimationFrame() {}
  });
  assert.equal(old.get('ww_release_v6131_save_auto'), undefined, 'v6.2 не берёт сейвы прошлых версий: автосейв');
  assert.equal(old.get('ww_release_v6131_meta_auto'), undefined, 'v6.2 не берёт сейвы прошлых версий: описание');
  assert.equal(old.get('ww_release_v6131_save_2'), undefined, 'v6.2 не берёт сейвы прошлых версий: слот 2');
  assert.equal(old.get('ww_release_v57_save_auto'), '{"a":1}', 'v5.7 saves stay in place');
  console.log('v6.2 starts clean: older saves stay in their own versions.');
}

// v5.15: в новой версии уже есть автосейв, а ручные слоты прошлой версии всё равно переезжают; занятый слот не затирается
{
  const old = new Map([['ww_release_v6131_save_auto', '{"new":1}'], ['ww_release_v60_save_auto', '{"a":1}'], ['ww_release_v60_save_1', '{"s1":1}'], ['ww_release_v60_meta_1', '{"date":"m"}'], ['ww_release_v60_save_2', '{"s2":1}'], ['ww_release_v513_save_3', '{"old":1}']]);
  const W2 = Object.assign({}, WW, { UI: { act: {}, close() {}, pops() {}, setSpeed() {}, hud() {} } });
  vm.runInNewContext(fs.readFileSync(path.join(__dirname, '../js/modals.js'), 'utf8'), {
    WW: W2, localStorage: { getItem: k => old.has(k) ? old.get(k) : null, setItem: (k, v) => old.set(k, String(v)) },
    document: {getElementById:()=>({value:"James"})}, clearInterval() {}, clearTimeout() {}, cancelAnimationFrame() {}
  });
  assert.equal(old.get('ww_release_v6131_save_auto'), '{"new":1}', 'existing autosave is not overwritten');
  assert.equal(old.get('ww_release_v6131_save_1'), undefined, 'manual slots of older versions do not come over');
  assert.equal(old.get('ww_release_v6131_save_2'), undefined); assert.equal(old.get('ww_release_v6131_save_3'), undefined);
  console.log('No carry-over of older saves — OK');
}

// v5.15: перенос сейвов между сайтами: экспорт текстом и импорт
{
  const mk = init => { const m = new Map(init); return { m, ls: { getItem: k => m.has(k) ? m.get(k) : null, setItem: (k, v) => m.set(k, String(v)), get length() { return m.size; }, key: i => [...m.keys()][i] ?? null } }; };
  const run = ls => { const W2 = Object.assign({}, WW, { UI: { act: {}, close() {}, pops() {}, setSpeed() {}, hud() {} } }); vm.runInNewContext(fs.readFileSync(path.join(__dirname, '../js/modals.js'), 'utf8'), { WW: W2, localStorage: ls, document: {getElementById:()=>({value:"James"})}, clearInterval() {}, clearTimeout() {}, cancelAnimationFrame() {} }); return W2.MOD; };
  const a = mk([['ww_release_v6131_save_1', '{"s":1}'], ['ww_release_v6131_meta_1', '{"date":"d"}'], ['ww_release_v6131_save_auto', '{"au":1}'], ['ww_release_v6131_meta_auto', '{"date":"d2"}'], ['other_key', 'x']]);
  const MA = run(a.ls); const text = MA.exportSaves(); const parsed = JSON.parse(text);
  assert.ok(parsed.saves['ww_release_v6131_save_1'] && !parsed.saves.other_key, 'exports only game saves');
  const b = mk([]); const MB = run(b.ls); const r = MB.importSaves(text);
  assert.equal(r.n, 2, 'two slots imported'); assert.equal(b.m.get('ww_release_v6131_save_1'), '{"s":1}', 'saved under the current version'); assert.equal(b.m.get('ww_release_v6131_meta_auto'), '{"date":"d2"}');
  assert.ok(MB.importSaves('это не json').err, 'garbage is rejected'); assert.ok(MB.importSaves('{"saves":{}}').err, 'empty export is rejected');
  const c = mk([['ww_release_v6131_save_1', '{"mine":1}']]); const MC = run(c.ls); MC.importSaves(text); assert.equal(c.m.get('ww_release_v6131_save_1'), '{"s":1}', 'an explicit import replaces the slot');
  console.log('Save transfer — OK');
}

// только сейвы v5.0 (v5.1 не запускали) — тоже переезжают
{
  const old = new Map([['ww_release_v50_save_1', '{"c":3}'], ['ww_release_v50_meta_1', '{"date":"y"}']]);
  const W2 = Object.assign({}, WW, { UI: { act: {}, close() {}, pops() {}, setSpeed() {}, hud() {} } });
  vm.runInNewContext(fs.readFileSync(path.join(__dirname, '../js/modals.js'), 'utf8'), {
    WW: W2, localStorage: { getItem: k => old.has(k) ? old.get(k) : null, setItem: (k, v) => old.set(k, String(v)) },
    document: {getElementById:()=>({value:"James"})}, clearInterval() {}, clearTimeout() {}, cancelAnimationFrame() {}
  });
  assert.equal(old.get('ww_release_v6131_save_1'), undefined, 'v5.0 save is not copied either');
  console.log('v5.0-only saves are not copied either.');
}
