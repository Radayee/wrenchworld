// v5.10: убитая КПП не едет сама; детали <15% только в лом; продажа деталей через газету
const path = require('path'), assert = require('assert');
for (const f of ['util', 'data', 'data2', 'data6', 'map', 'car', 'sim', 'pawns', 'orders', 'market', 'events', 'race', 'waste', 'body', 'city', 'travel', 'sim6']) require(path.join(__dirname, '..', 'js', f + '.js'));
const { G, C, D, O, X } = globalThis.WW; G.newGame('legacy', 5, 'gas'); let S = globalThis.WW.S; S.money = 1e5; S.min = 600; S.phase = 'day';
// 1) машина едет, пока узлы живы; с убитой коробкой, сцеплением или рулём — нет
const car = Object.values(S.cars)[0] || S.cars[S.listings[0].car];
for (const id of Object.keys(D.stuck)) car.nodes[id].t = 90; car.nodes.block.t = 90; car.nodes.start.t = 90; car.faults = [];
assert.ok(C.runs(car), 'здоровая едет');
for (const id of ['gearbox', 'clutch', 'drive', 'steer', 'brakes']) { const was = car.nodes[id].t; car.nodes[id].t = 3; assert.ok(!C.runs(car), id + ' убит: не едет'); assert.equal(C.stuckNode(car), id); car.nodes[id].t = was; }
car.nodes.gearbox.t = 40; assert.ok(C.runs(car), 'КПП изношена, но едет');
// 2) хлам: нельзя в наряд, станок, газету
S.parts = []; const mk = t => { const it = { id: S.nextId++, node: 'gearbox', model: car.model, grade: 'oem', t, reps: 3, from: 'тест' }; S.parts.push(it); return it; };
const junk = mk(10), good = mk(60);
assert.ok(O.junkPart(junk) && !O.junkPart(good)); assert.equal(O.advertise(junk.id, 'fair'), false, 'хлам в газету нельзя'); assert.ok(S.parts.includes(junk));
// 3) газета: платно, деталь занята, покупатель приезжает за деньги, место освобождается
const m0 = S.money; assert.ok(O.advertise(good.id, 'cheap')); assert.ok(S.money < m0, 'объявление платное'); assert.ok(O.itemBusy(good.id), 'пока в газете — занята');
let sold = false; const ask = S.ads[0].ask, m1 = S.money;
for (let d = 0; d < 8 && !sold; d++) { O.adDay(); S.phase = 'day'; for (let m = 400; m <= 1100; m += 20) { S.min = m; O.adTick(); } sold = !S.parts.includes(good); }
assert.ok(sold, 'дешёвое объявление за неделю сработало'); assert.equal(Math.round(S.money - m1), ask, 'получили цену из объявления'); assert.equal(S.ads.length, 0);
// 4) дорого и без покупателей — объявление истекает, деталь возвращается
S.parts.push(good); let g2 = mk(70); S.ads = []; O.advertise(g2.id, 'high'); for (let d = 0; d < 7; d++) { O.adDay(); S.min = 1100; S.ads.forEach(a => { a.at = null; }); O.adTick(); }
assert.equal(S.ads.length, 0, 'истекло'); assert.ok(S.parts.includes(g2) && !O.itemBusy(g2.id), 'деталь вернулась на склад');
// 5) старая деталь <15 при снятии со своей машины сразу в лом
const n0 = S.parts.length; car.nodes.clutch.t = 8; X.oldPart({ type: 'own' }, car, 'clutch'); assert.equal(S.parts.length, n0, 'хлам не попал на склад'); car.nodes.clutch.t = 50; X.oldPart({ type: 'own' }, car, 'clutch'); assert.equal(S.parts.length, n0 + 1, 'нормальная — на склад');
console.log('Хлам, газета и проезжаемость — OK');
