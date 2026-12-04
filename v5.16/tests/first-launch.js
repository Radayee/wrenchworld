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
    tutor: { tutor: 1, n: 'Training', d: '', year: 1988, money: 3000 },
    legacy: { n: 'Legacy', d: '', year: 1988, money: 3000 },
    heir: { n: 'Heir', d: '', year: 1988, money: 60000 }
  }, sites: { gas: { i: '', n: 'Gas', d: '', clients: 1, loan: 1 }, home: { i: '', n: 'Home', d: '', clients: .75, loan: .5 } } },
  G: { newGame: (...args) => starts.push(args) }, UI,
  R: { fit() {} }, A: { play() {} }, on() {}
};
vm.runInNewContext(fs.readFileSync(path.join(__dirname, '../js/modals.js'), 'utf8'), {
  WW, localStorage: { getItem: key => saves.get(key) || null },
  document: {}, clearInterval() {}, clearTimeout() {}, cancelAnimationFrame() {}
});
const MOD = WW.MOD, A = UI.act;
MOD.show = (html, cls, key) => { MOD.html = html; MOD.key = key; };
MOD.hide = () => { MOD.key = null; };

A.mNew();
assert.equal(MOD.selScn, 'tutor', 'a new player defaults to training');
assert.equal((MOD.html.match(/scn-softgate(?! scn-locked)/g) || []).length, 2, 'only non-training scenarios are dimmed');
assert.equal((MOD.html.match(/scn-locked/g) || []).length, 1, 'training locks every site except the gas station');
assert(!MOD.html.includes('data-site="home"'), 'locked sites are not clickable in training');
assert(!/[^-]disabled/.test(MOD.html), 'dimmed scenarios remain interactive');
A.mNew({ s: 'legacy', site: 'gas' });
assert(MOD.html.includes('Уверен?'), 'selecting a normal scenario asks for confirmation');
assert.equal(starts.length, 0, 'confirmation does not launch a game');
A.mScenarioBack();
assert.equal(MOD.selScn, 'tutor', 'cancel preserves the previous selection');
A.mNew({ s: 'heir', site: 'gas' });
A.mChooseTraining();
assert.equal(MOD.selScn, 'tutor', 'recommended action selects training');
// Direct start paths offer the same reversible choice before the player has declined.
A.mStart({ s: 'heir', site: 'gas' });
assert(MOD.html.includes('Играть без обучения'));
assert.equal(starts.length, 0);
A.mScenarioBack();
A.mNew({ s: 'legacy', site: 'gas' });
A.mWithoutTraining();
assert.equal(MOD.selScn, 'legacy', 'confirmation allows a normal scenario');
assert(!MOD.html.includes('scn-softgate'), 'after declining training nothing stays dimmed');
A.mNew({ s: 'heir', site: 'home' });
assert(!MOD.html.includes('Уверен?'), 'declining once is remembered for the session');
assert(MOD.html.includes('data-site="home"'), 'all sites are available outside training');
A.mStart({ s: 'legacy', site: 'gas' });
assert.equal(starts.at(-1)[0], 'legacy', 'confirmed scenario can be started');
A.mStart({ s: 'heir', site: 'gas' });
assert.equal(starts.at(-1)[0], 'heir', 'no second confirmation after declining');
MOD.declined = false;

for (const slot of ['auto', '1', '2', '3']) {
  saves.clear();
  saves.set('ww_release_v516_save_' + slot, '{"save":true}');
  A.mNew({ s: 'heir' });
  assert(!MOD.html.includes('scn-softgate'), `${slot} save removes first-launch dimming`);
  const count = starts.length;
  A.mStart({ s: 'heir', site: 'gas' });
  assert.equal(starts.length, count + 1, `${slot} save removes the confirmation`);
}
saves.clear();
A.mStart({ s: 'tutor', site: 'home' });
assert.equal(starts.at(-1)[0], 'tutor', 'training launches without a warning');
assert.equal(starts.at(-1)[2], 'gas', 'training always starts at the gas station');
console.log('First-launch regression passed: empty saves, all 4 save slots, cancel, training site lock, declined training stays declined.');

// сейвы v5.0 переезжают в v5.1 при первом запуске, оригиналы остаются на месте
{
  const old = new Map([['ww_release_v57_save_auto', '{"a":1}'], ['ww_release_v57_meta_auto', '{"date":"x"}'], ['ww_release_v57_save_2', '{"b":2}'], ['ww_release_v52_save_3', '{"old":1}']]);
  const W2 = Object.assign({}, WW, { UI: { act: {}, close() {}, pops() {}, setSpeed() {}, hud() {} } });
  vm.runInNewContext(fs.readFileSync(path.join(__dirname, '../js/modals.js'), 'utf8'), {
    WW: W2, localStorage: { getItem: k => old.has(k) ? old.get(k) : null, setItem: (k, v) => old.set(k, String(v)) },
    document: {}, clearInterval() {}, clearTimeout() {}, cancelAnimationFrame() {}
  });
  assert.equal(old.get('ww_release_v516_save_auto'), '{"a":1}', 'v5.13 autosave is copied');
  assert.equal(old.get('ww_release_v516_meta_auto'), '{"date":"x"}', 'v5.13 save meta is copied');
  assert.equal(old.get('ww_release_v516_save_2'), '{"b":2}', 'v5.13 slot 2 is copied');
  assert.equal(old.get('ww_release_v516_save_3'), undefined, 'older saves are not mixed in when v5.13 saves exist');
  assert.equal(old.get('ww_release_v57_save_auto'), '{"a":1}', 'v5.7 saves stay in place');
  console.log('v5.15 saves carry over to v5.16 (older versions as a fallback).');
}

// v5.15: в новой версии уже есть автосейв, а ручные слоты прошлой версии всё равно переезжают; занятый слот не затирается
{
  const old = new Map([['ww_release_v516_save_auto', '{"new":1}'], ['ww_release_v515_save_auto', '{"a":1}'], ['ww_release_v515_save_1', '{"s1":1}'], ['ww_release_v515_meta_1', '{"date":"m"}'], ['ww_release_v515_save_2', '{"s2":1}'], ['ww_release_v513_save_3', '{"old":1}']]);
  const W2 = Object.assign({}, WW, { UI: { act: {}, close() {}, pops() {}, setSpeed() {}, hud() {} } });
  vm.runInNewContext(fs.readFileSync(path.join(__dirname, '../js/modals.js'), 'utf8'), {
    WW: W2, localStorage: { getItem: k => old.has(k) ? old.get(k) : null, setItem: (k, v) => old.set(k, String(v)) },
    document: {}, clearInterval() {}, clearTimeout() {}, cancelAnimationFrame() {}
  });
  assert.equal(old.get('ww_release_v516_save_auto'), '{"new":1}', 'existing autosave is not overwritten');
  assert.equal(old.get('ww_release_v516_save_1'), '{"s1":1}', 'manual slot 1 comes over');
  assert.equal(old.get('ww_release_v516_meta_1'), '{"date":"m"}'); assert.equal(old.get('ww_release_v516_save_2'), '{"s2":1}');
  assert.equal(old.get('ww_release_v516_save_3'), undefined, 'only the newest previous version is used');
  console.log('Per-slot save carry-over — OK');
}

// v5.15: перенос сейвов между сайтами: экспорт текстом и импорт
{
  const mk = init => { const m = new Map(init); return { m, ls: { getItem: k => m.has(k) ? m.get(k) : null, setItem: (k, v) => m.set(k, String(v)), get length() { return m.size; }, key: i => [...m.keys()][i] ?? null } }; };
  const run = ls => { const W2 = Object.assign({}, WW, { UI: { act: {}, close() {}, pops() {}, setSpeed() {}, hud() {} } }); vm.runInNewContext(fs.readFileSync(path.join(__dirname, '../js/modals.js'), 'utf8'), { WW: W2, localStorage: ls, document: {}, clearInterval() {}, clearTimeout() {}, cancelAnimationFrame() {} }); return W2.MOD; };
  const a = mk([['ww_release_v513_save_1', '{"s":1}'], ['ww_release_v513_meta_1', '{"date":"d"}'], ['ww_release_v513_save_auto', '{"au":1}'], ['ww_release_v513_meta_auto', '{"date":"d2"}'], ['other_key', 'x']]);
  const MA = run(a.ls); const text = MA.exportSaves(); const parsed = JSON.parse(text);
  assert.ok(parsed.saves['ww_release_v513_save_1'] && !parsed.saves.other_key, 'exports only game saves');
  const b = mk([]); const MB = run(b.ls); const r = MB.importSaves(text);
  assert.equal(r.n, 2, 'two slots imported'); assert.equal(b.m.get('ww_release_v516_save_1'), '{"s":1}', 'saved under the current version'); assert.equal(b.m.get('ww_release_v516_meta_auto'), '{"date":"d2"}');
  assert.ok(MB.importSaves('это не json').err, 'garbage is rejected'); assert.ok(MB.importSaves('{"saves":{}}').err, 'empty export is rejected');
  const c = mk([['ww_release_v516_save_1', '{"mine":1}']]); const MC = run(c.ls); MC.importSaves(text); assert.equal(c.m.get('ww_release_v516_save_1'), '{"s":1}', 'an explicit import replaces the slot');
  console.log('Save transfer — OK');
}

// только сейвы v5.0 (v5.1 не запускали) — тоже переезжают
{
  const old = new Map([['ww_release_v50_save_1', '{"c":3}'], ['ww_release_v50_meta_1', '{"date":"y"}']]);
  const W2 = Object.assign({}, WW, { UI: { act: {}, close() {}, pops() {}, setSpeed() {}, hud() {} } });
  vm.runInNewContext(fs.readFileSync(path.join(__dirname, '../js/modals.js'), 'utf8'), {
    WW: W2, localStorage: { getItem: k => old.has(k) ? old.get(k) : null, setItem: (k, v) => old.set(k, String(v)) },
    document: {}, clearInterval() {}, clearTimeout() {}, cancelAnimationFrame() {}
  });
  assert.equal(old.get('ww_release_v516_save_1'), '{"c":3}', 'v5.0 save is copied when there are no newer saves');
  console.log('v5.0-only saves carry over too.');
}
