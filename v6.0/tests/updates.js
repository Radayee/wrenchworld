// v5.12: проверка обновлений. Идём по версиям: следующая минорная, потом следующая мажорная, пока есть.
const assert = require('node:assert/strict'), fs = require('node:fs'), path = require('node:path'), vm = require('node:vm');
const UI = { act: {}, close() {}, pops() {}, setSpeed() {}, hud() {} };
const WW = { U: { esc: String, money: String }, D: { scenarios: {}, sites: {} }, G: {}, UI, R: { fit() {} }, A: { play() {} }, on() {} };
vm.runInNewContext(fs.readFileSync(path.join(__dirname, '../js/modals.js'), 'utf8'), { WW, localStorage: { getItem: () => null }, document: {}, clearInterval() {}, clearTimeout() {}, cancelAnimationFrame() {} });
const MOD = WW.MOD; assert.equal(WW.VERSION.join('.'), '6.0');
const run = async (exist, cur) => { const seen = []; MOD.hasVersion = async v => { seen.push(v.join('.')); return exist.includes(v.join('.')); }; const l = await MOD.findLatest(cur || [6, 0]); return { l: l.join('.'), seen }; };
(async () => {
  let r = await run([]); assert.equal(r.l, '6.0', 'новее нет'); assert.equal(r.seen.join(), '6.1,7.0', 'проверили следующую минорную и следующую мажорную');
  r = await run(['6.1', '6.2']); assert.equal(r.l, '6.2'); assert.ok(r.seen.includes('6.3') && r.seen.includes('7.0'));
  r = await run(['6.1', '7.0', '7.1']); assert.equal(r.l, '7.1', 'перешли на мажорную');
  r = await run(['7.0'], [6, 0]); assert.equal(r.l, '7.0', 'сразу мажорная, минорной нет');
  r = await run(['10.0', '10.1'], [10, 1]); assert.equal(r.l, '10.1'); assert.ok(!r.seen.some(v => /^11\./.test(v)), 'выше 10-й версии не ходим');
  MOD.hasVersion = async () => { throw new Error('offline'); }; await assert.rejects(MOD.findLatest([5, 15]), /offline/, 'ошибка сети пробрасывается');
  console.log('Проверка обновлений — OK');
})();
