// v6.1: проверка обновлений. Следующие минорные (до трёх вперёд), потом мажорные (до двух вперёд), потолок 10.30.
const assert = require('node:assert/strict'), fs = require('node:fs'), path = require('node:path'), vm = require('node:vm');
const UI = { act: {}, close() {}, pops() {}, setSpeed() {}, hud() {} };
const WW = { U: { esc: String, money: String }, D: { scenarios: {}, sites: {} }, G: {}, UI, R: { fit() {} }, A: { play() {} }, on() {} };
vm.runInNewContext(fs.readFileSync(path.join(__dirname, '../js/modals.js'), 'utf8'), { WW, localStorage: { getItem: () => null }, document: {}, clearInterval() {}, clearTimeout() {}, cancelAnimationFrame() {} });
const MOD = WW.MOD; assert.equal(WW.VERSION.join('.'), '6.12.2');
const run = async (exist, cur) => { const seen = []; MOD.hasVersion = async v => { seen.push(v.join('.')); return exist.includes(v.join('.')); }; const l = await MOD.findLatest(cur || [6, 12, 2]); return { l: l.join('.'), seen }; };
(async () => {
  let r = await run([]); assert.equal(r.l, '6.12.2', 'новее нет');
  r = await run(['6.12.2'], [6, 12, 1]); assert.equal(r.l, '6.12.2');
  r = await run(['6.12'], [6, 10]); assert.equal(r.l, '6.12', 'пропущенный номер 6.11 не мешает');
  r = await run(['6.10.1', '6.11'], [6, 10]); assert.equal(r.l, '6.11', 'исправления 6.10.x видны, но дальше идём к 6.11');
  r = await run(['7.0', '7.1', '8.0', '8.2', '9.0', '10.0', '10.1']); assert.equal(r.l, '10.1', 'через мажорные до 10');
  r = await run(['8.0']); assert.equal(r.l, '8.0', 'пропущенная мажорная 7');
  r = await run(['10.0', '10.1', '11.0'], [10, 0]); assert.equal(r.l, '10.1'); assert.ok(!r.seen.some(v => /^11\./.test(v)), 'выше 10-й не ходим');
  r = await run(['5.30'], [5, 29]); assert.equal(r.l, '5.30'); r = await run([], [5, 30]); assert.ok(!r.seen.includes('5.31'));
  MOD.hasVersion = async () => { throw new Error('offline'); }; await assert.rejects(MOD.findLatest([6, 10]), /offline/);
  console.log('Проверка обновлений — OK');
})();
