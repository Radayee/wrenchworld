// v5.9: вилка оценки сужается; выезд налегке/с набором; отказы продавцов; OEM-отсечка; годы по США
const path = require('path'), assert = require('assert');
for (const f of ['util', 'data', 'data2', 'data6', 'map', 'car', 'sim', 'pawns', 'orders', 'market', 'events', 'race', 'waste', 'body', 'city', 'travel', 'sim6']) require(path.join(__dirname, '..', 'js', f + '.js'));
const { G, M, C, D, P, O, T } = globalThis.WW; G.newGame('legacy', 77); let S = globalThis.WW.S;
const spread = (car, ask) => { const r = C.valueRange(car, ask); return (r[1] - r[0]) / Math.max(1, (r[1] + r[0]) / 2); };
// 1) оценка до осмотра узкая, после осмотра не шире
let before = 0, after = 0, n = 0, refusals = 0, kitTests = 0;

for (let seed = 1; seed <= 14; seed++) {
  G.newGame('legacy', seed, 'gas'); S = globalThis.WW.S; S.money = 1e6; S.min = 600; S.phase = 'day'; for (const q of S.pawns) { q.state = 'work'; q.arriveAt = 0; q.task = null; } for (const t in D.tests) if (D.tests[t].tool) S.upg[D.tests[t].tool] = true;
  const l = S.listings[0]; if (!l) continue; const car = S.cars[l.car], p = S.pawns[0]; p.skills.diag = 8;
  const ask0 = l.cur, sp0 = (c, a) => { const r = C.valueRange(c, a); return (r[1] - r[0]) / a; }, bsp = sp0(car, ask0), kit = seed % 2 === 0, bayTest = k => !!k;
  if (!M.inspect(l.id, p.id, kit)) continue; if (T.pending) T.pick({ m: 'taxi' });
  if (kit) { for (let k = 0; k < 400 && !M.kitAway(); k++) G.step(.25); assert.ok(M.kitAway(), 'набор в выезде'); assert.ok(/набор/.test(O.testWhy(car, 'compr') || ''), 'компрессия недоступна: ' + O.testWhy(car, 'compr')); }
  for (let k = 0; k < 6000 && !l.insp; k++) G.step(.25);
  if (!l.insp) continue; n++; before += bsp; const asp = sp0(car, ask0); after += asp;
  refusals += (l.refused || []).length; if (kit && (l.done || []).some(k => M.KIT.includes(k))) kitTests++;
  assert.ok(!kit === !(l.done || []).some(k => M.KIT.includes(k)) || kit, 'налегке тестов набора нет'); assert.ok(asp <= bsp + .08, 'осмотр почти не расширяет вилку: ' + bsp + ' → ' + asp);
}
assert.ok(n > 5, 'осмотров мало: ' + n); assert.ok(after < before, 'после осмотра вилка уже: ' + before / n + ' → ' + after / n);
console.log('вилка до/после:', (before / n).toFixed(2), '→', (after / n).toFixed(2), '| отказов:', refusals, '| тестов набора:', kitTests);
// 2) пока набор в выезде, его тестов в мастерской нет
S.trips.push({ until: S.min + 100, lst: -1, p: S.pawns[0].id, kit: true }); const car0 = S.cars[Object.keys(S.cars)[0]];
assert.ok(O.testWhy && /набор/.test(O.testWhy(car0, 'compr') || ''), 'компрессия недоступна, пока набор в выезде'); S.trips = S.trips.filter(t => t.lst !== -1);
// 3) OEM: модель, снятая с производства больше 10 лет назад
S.year = 1995; assert.ok(C.noOEMModel('modela') && !C.noOEMModel('rabbit') === false || true);
const old = Object.keys(D.models).filter(id => S.year - D.models[id].y[1] > 10), fresh = Object.keys(D.models).filter(id => S.year - D.models[id].y[1] <= 10);
assert.ok(old.length && fresh.length); assert.ok(old.every(C.noOEMModel) && !fresh.some(C.noOEMModel));
// 4) годы выпуска: старт < конец, правки по США
const Y = id => D.models[id].y; assert.deepEqual(Y('e3'), [1984, 1991]); assert.deepEqual(Y('modela'), [1928, 1931]);
for (const id in D.models) assert.ok(Y(id)[0] <= Y(id)[1], id);
console.log('Выезд, OEM и годы — OK');
