// v5.11: снятие кузовных панелей, установка со склада, узел «итог по панелям» без прямых работ, платная реклама 1$
const path = require('path'), assert = require('assert');
for (const f of ['util', 'data', 'data2', 'data6', 'map', 'car', 'sim', 'pawns', 'orders', 'market', 'events', 'race', 'waste', 'body', 'city', 'travel', 'sim6']) require(path.join(__dirname, '..', 'js', f + '.js'));
const { G, O, C, D, B, U } = globalThis.WW; G.newGame('legacy', 9, 'gas'); let S = globalThis.WW.S; S.money = 1e5; S.min = 600; S.phase = 'day';
const car = Object.values(S.cars).find(c => c.owner === 'player' && c.body), o = car && O.newOwn(car);
assert.ok(car, 'есть своя машина с кузовом'); assert.ok(o, 'есть свой наряд');
// узел «итог по панелям» напрямую не ремонтируют
for (const kind of ['repair', 'replace', 'remove']) assert.ok(/по панелям/.test(O.why(o, { kind, node: 'panels' })), 'panels ' + kind);
// снять панель можно только со своей машины
assert.equal(O.why(o, { kind: 'body', key: 'remove', panel: 'hood' }), ''); const before = B.cond(car.body.hood);
const j = O.addJob(o, { kind: 'body', key: 'remove', panel: 'hood' }); assert.ok(j, 'работа снятия создана'); assert.equal(j.cost, 0);
O.finishJob(o, j, S.pawns[0]);
assert.ok(car.body.hood.off, 'капот снят'); assert.equal(B.cond(car.body.hood), 0); const pp = S.panelParts.find(x => x.panel === 'hood'); assert.ok(pp, 'капот на складе'); assert.equal(pp.truth, Math.round(before));
assert.ok(/снята/.test(O.why(o, { kind: 'body', key: 'dent', panel: 'hood' })), 'снятую не рихтуем'); assert.equal(O.why(o, { kind: 'body', key: 'remove', panel: 'hood' }), 'уже снята');
// б/у без панели-источника напрямую нельзя: только через обзвон
assert.ok(/телефону/.test(O.why(o, { kind: 'body', key: 'swap', panel: 'hood', grade: 'used' })));
// установка снятой панели со склада
const sw = O.addJob(o, { kind: 'body', key: 'swap', panel: 'hood', grade: 'used', panelPart: pp.id }); assert.ok(sw, 'установка со склада'); O.finishJob(o, Object.assign(sw, { q: 70 }), S.pawns[0]);
assert.ok(!car.body.hood.off && car.body.hood.dent > 0, 'капот на месте'); assert.ok(!S.panelParts.some(x => x.id === pp.id), 'со склада ушёл');
// замена выбранным грейдом
const sw2 = O.addJob(o, { kind: 'body', key: 'swap', panel: 'roof', grade: 'sport' }); assert.ok(sw2 && sw2.grade === 'sport', 'грейд замены выбирается');
// «Разобрать на запчасти» берёт и узлы, и кузовные панели
const o2 = O.newOwn(Object.values(S.cars).find(c => c.owner === 'player' && c.body && c !== car)); assert.ok(o2, 'вторая своя машина для проверки'); { const c2 = S.cars[o2.car]; for (const id of C.nodeIds(c2)) c2.nodes[id].hi = Math.max(c2.nodes[id].hi, 60); const r = O.stripJobs(o2); assert.ok(r.nodes > 0 && r.panels > 0, 'узлы и панели: ' + JSON.stringify(r)); assert.ok(o2.jobs.some(j => j.kind === 'body' && j.key === 'remove') && !o2.jobs.some(j => j.node === 'panels'), 'панели снимаются, узел-итог нет'); }
// объявление на деталь — ровно 1$
assert.equal(O.adFee(), 1);
console.log('Панели: снятие, склад, грейд — OK');
