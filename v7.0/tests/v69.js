// v6.9: новое обучение на промзоне; легаси-сценарии; кликабельные объекты
const assert = require('assert'); const WW = require('./load.js').load(); const { G, D, N } = WW;
// обучение — модуль интерфейса: грузим его поверх симуляции с заглушками
{ const fs = require('fs'), path = require('path'), si = globalThis.setInterval; globalThis.setInterval = () => 0; globalThis.document = globalThis.document || { getElementById: () => null, querySelector: () => null, querySelectorAll: () => [] };
  WW.UI = WW.UI || {}; WW.UI.act = WW.UI.act || {}; WW.MOD = WW.MOD || {}; WW.R = WW.R || {};
  for (const f of ['tutorial', 'tutor69']) new Function(fs.readFileSync(path.join(__dirname, '..', 'js', f + '.js'), 'utf8'))();
  globalThis.setInterval = si; }
assert.ok(D.scenarios.tutor94 && D.scenarios.tutor94.tutor && D.scenarios.tutor94.site === 'ind3', 'сценарий обучения на промзоне');
assert.equal(Object.keys(D.scenarios)[0], 'tutor94', 'обучение — первым в списке');
G.newGame('tutor94', 3, 'ind3'); const S = WW.S;
assert.equal(S.scn, 'tutor94'); assert.ok(S.tutor && S.tutor.i === 0, 'обучение запущено'); assert.ok(S.map.plots, 'карта — промзона');
assert.ok(!Object.values(S.orders).some(o => o.type !== 'own'), 'на старте нет чужих нарядов');
assert.equal(S.street.length, 0, 'улица пустая');
const mine = Object.values(S.cars).filter(c => c.owner === 'player'); assert.ok(mine.length >= 3 && mine.some(c => c.courier), 'доноры и разъездной пикап');
assert.ok(G.freeSlot(['park', 'yard']), 'во дворе есть место для первого клиента');
assert.ok(/мастерская|Pops/i.test(D.city.home.n) || D.city.home.n === S.co || D.city.home.n === 'Твоя мастерская', 'в городе не «Заправка Попса»');
for (const seed of [1, 2, 3, 4, 5, 6, 7, 8]) for (const scn of ['build94', 'tutor94']) { G.newGame(scn, seed, 'ind3'); const pk = Object.values(WW.S.cars).find(c => c.owner === 'player' && c.model === 'workhorse'); assert.ok(pk && WW.C.runs(pk), scn + ' ' + seed + ': пикап на ходу'); assert.ok(Math.max(WW.C.value(pk, 't'), WW.C.value(pk)) <= 3000, scn + ' ' + seed + ': пикап не дороже $3,000'); }
console.log('v69 ok');
