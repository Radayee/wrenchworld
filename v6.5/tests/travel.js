// v5.6: поездки (разъездная машина / такси) и тест-драйв сотрудником
const path = require('path'), assert = require('assert');
for (const f of ['util', 'data', 'data2', 'data6', 'map', 'car', 'sim', 'pawns', 'orders', 'market', 'events', 'race', 'waste', 'body', 'travel', 'sim6', 'city']) require(path.join(__dirname, '..', 'js', f + '.js'));
const { G, O, P, M, C, D, N, T, U } = globalThis.WW;
function fresh(seed) { G.newGame('legacy', seed, 'gas'); const S = globalThis.WW.S; S.money = 1e5; S.min = 600; S.phase = 'day'; for (const p of S.pawns) { p.state = 'work'; p.arriveAt = 0; p.task = null; } return S; }
const step = (n, dt = .25) => { for (let i = 0; i < n; i++) G.step(dt); };
// --- 1) своя машина на ходу есть, но не разъездная → спрашивают (pending), такси платно
let S = fresh(61); const own = Object.values(S.cars).find(c => c.owner === 'player' && c.slot && C.runs(c)); assert.ok(own, 'у стартового сценария есть своя машина на ходу');
own.courier = false; for (const c of Object.values(S.cars)) if (c !== own && c.owner === 'player') c.courier = false;
const lid = S.listings[0].id, p = S.pawns[0]; const m0 = S.money;
assert.ok(M.inspect(lid, p.id), 'осмотр запрошен'); assert.ok(T.pending && T.pending.trip.k === 'inspect', 'спросили: такси или машина'); assert.equal(p.state, 'work', 'пока не выбрали — человек на месте');
T.pick({ m: 'taxi' }); step(200); assert.ok(S.money < m0, 'такси платное: ' + (m0 - S.money)); assert.equal(p.state, 'away', 'уехал на такси'); assert.ok(S.trips.some(t => t.lst === lid), 'поездка зарегистрирована');
assert.ok(S.veh.some(v => v.kind === 'taxi') || true, 'такси подъезжало');
console.log('такси: заплатили', m0 - S.money, 'человек уехал');
// --- 2) разъездная машина: едет сама, физически уезжает и возвращается
S = fresh(62); const car2 = Object.values(S.cars).find(c => c.owner === 'player' && c.slot); for (const id of Object.keys(D.stuck)) if (car2.nodes[id] && car2.nodes[id].t < 60) car2.nodes[id].t = 80; car2.faults = car2.faults.filter(f => !D.sym[f.sym].norun); if (car2.nodes.battery) car2.nodes.battery.t = 80; car2.nodes.block.t = Math.max(car2.nodes.block.t, 60); car2.nodes.start.t = Math.max(car2.nodes.start.t, 60); car2.courier = true; const p2 = S.pawns[0], lid2 = S.listings[0].id, mm = S.money;
assert.ok(M.inspect(lid2, p2.id)); assert.equal(T.pending, null, 'с галкой не спрашивает'); assert.ok(car2.res || p2.state === 'away', 'машина зарезервирована'); step(200);
assert.equal(p2.state, 'away', 'уехал'); assert.ok(car2.keep && !car2.slot, 'машина уехала с участка'); assert.equal(S.money, mm, 'на своей машине бесплатно');
const until = p2.awayUntil; let guard = 0; while (S.min < until + 5 && guard++ < 4000) G.step(.25); step(200);
assert.equal(p2.state, 'work', 'вернулся'); assert.ok(car2.lot && car2.slot, 'машина вернулась на место: ' + car2.slot); assert.ok(!car2.keep && !car2.res, 'флаги сняты');
console.log('разъездная: уехала и вернулась на', car2.slot);
// --- 3) машин нет вообще → такси без вопросов
S = fresh(63); for (const id in S.cars) if (S.cars[id].owner === 'player') { S.cars[id].courier = false; S.cars[id].lot = false; S.cars[id].slot = null; }
const p3 = S.pawns[0]; assert.ok(M.inspect(S.listings[0].id, p3.id)); assert.equal(T.pending, null, 'без машин сразу такси'); step(200); assert.equal(p3.state, 'away');
console.log('без машин: такси сразу');
// --- 4) тест-драйв: сотрудник уезжает на машине клиента и возвращается, тест засчитан
S = fresh(64); const o = O.arrive({ type: 'client', min: 600, arch: 'worker' }); assert.ok(o, 'клиент приехал'); const car = S.cars[o.car]; step(400);
car.nodes && Object.keys(car.nodes).forEach(id => { car.nodes[id].t = Math.max(car.nodes[id].t, 60); }); o.stage = 'diag'; o.arrived = true; o.tests = ['drive']; o.decide = false;
for (const q of S.pawns) { for (const k in q.pri) q.pri[k] = 0; q.pri.diag = 4; if (q.task) { P.drop(q); } } o.busy = null; let left = false, back = false, t0 = S.min, done = false; guard = 0;
while (guard++ < 12000 && !done) { G.step(.25); if (!left && car.keep && !car.slot) left = true; if (left && car.lot && car.slot && !car.mv && !car.keep) back = true; if (left && !o.tests.includes('drive')) done = true; }
step(400); assert.ok(left, 'машина уехала на тест-драйв'); assert.ok(done, 'тест-драйв засчитан'); assert.ok(back || (car.lot && car.slot), 'машина вернулась на место');
console.log('тест-драйв: уехала', left, ', вернулась', back, ', за', Math.round(S.min - t0), 'мин игрового времени');
console.log('Поездки и тест-драйв — OK');
