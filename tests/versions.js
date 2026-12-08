// общий versions.js: порядок проверки версий (минорные до трёх вперёд, мажорные до двух, потолок 10.30)
const assert = require('node:assert/strict'), fs = require('node:fs'), vm = require('node:vm'), path = require('node:path');
const run = async (exist, cur) => { const seen = [], w = {}; vm.runInNewContext(fs.readFileSync(path.join(__dirname, '../versions.js'), 'utf8'), { window: w, fetch: async u => { const m = u.match(/\/v([\d.]+)\/index/); seen.push(m[1]); return { ok: exist.includes(m[1]) }; } }); const l = await w.WWV.findLatest(cur); return { l: l.join('.'), seen: seen.join() }; };
(async () => {
  let r = await run(['5.2', '5.3', '5.13'], [5, 1]); assert.equal(r.l, '5.3', 'дыра больше трёх номеров останавливает');
  r = await run(['5.2', '5.3', '5.4', '6.0', '6.1'], [5, 1]); assert.equal(r.l, '6.1', 'через мажорную');
  r = await run([], [6, 1]); assert.equal(r.l, '6.1'); assert.equal(r.seen, '6.1.1,6.1.2,6.1.3,6.2,6.3,6.4,7.0,8.0');
  r = await run(['6.3', '8.0', '10.0'], [6, 1]); assert.equal(r.l, '10.0', 'пропуски 6.2, 7.x и 9.x');
  r = await run(['4.0', '5.0'], [3, 0]); assert.equal(r.l, '5.0');
  r = await run(['6.1.1'], [6, 1]); assert.equal(r.l, '6.1.1', 'исправление 6.1.1 находится');
  r = await run(['6.1.1', '6.1.2', '6.2'], [6, 1]); assert.equal(r.l, '6.2', 'исправления, потом минорная');
  r = await run(['6.2'], [6, 1, 1]); assert.equal(r.l, '6.2'); assert.equal(r.seen, '6.1.2,6.1.3,6.1.4,6.2,6.2.1,6.2.2,6.2.3,6.3,6.4,6.5,7.0,8.0');
  r = await run([], [6, 1, 1]); assert.equal(r.l, '6.1.1');
  console.log('versions.js OK');
})();
