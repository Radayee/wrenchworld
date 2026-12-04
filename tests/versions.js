// общий versions.js: порядок проверки версий
const assert = require('node:assert/strict'), fs = require('node:fs'), vm = require('node:vm'), path = require('node:path');
const run = async (exist, cur) => { const seen = [], w = {}; vm.runInNewContext(fs.readFileSync(path.join(__dirname, '../versions.js'), 'utf8'), { window: w, fetch: async u => { const m = u.match(/\/v([\d.]+)\/index/); seen.push(m[1]); return { ok: exist.includes(m[1]) }; } }); const l = await w.WWV.findLatest(cur); return { l: l.join('.'), seen: seen.join() }; };
(async () => {
  let r = await run(['5.2', '5.3', '5.13'], [5, 1]); assert.equal(r.l, '5.3', 'идём до первого пропуска в мажорной'); 
  r = await run(['5.2', '5.3', '5.4', '6.0', '6.1'], [5, 1]); assert.equal(r.l, '6.1', 'через мажорную');
  r = await run([], [5, 1]); assert.equal(r.l, '5.1'); assert.equal(r.seen, '5.2,6.0');
  r = await run(['4.0', '5.0'], [3, 0]); assert.equal(r.l, '5.0');
  console.log('versions.js OK');
})();
