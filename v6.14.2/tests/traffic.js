// v6.1: «Погрузка/выгрузка» как место-модуль, эвакуатор задом в зону, очередь фургонов, клиенты на улице с поворотником
const assert = require('assert');
require('./load.js').load();
const { G, N, O, C, TR, D } = globalThis.WW;
const notes = []; const _n = G.note; G.note = (t, ...a) => { notes.push(t); return _n(t, ...a); };
G.newGame('legacy', 21, 'gas'); const S = WW.S; S.set.tut = false; S.arrivals=[];
// ставим модуль на проезжую часть двора
let placed = null;
for (let y = 4; y < N.STREET - 2 && !placed; y++) for (let x = 2; x < N.W - 2 && !placed; x++) for (const r of [0, 1]) { const p = N.snap('dockpad', x, y, r); if (N.canPlace('dockpad', p[0], p[1], r) === '' && !N.indoor(p[0], p[1])) { N.place('dockpad', p[0], p[1], r); if (TR.freeDock()) { placed = p; break; } N.removeAt(p[0], p[1]); } }
assert.ok(placed, 'модуль поставили и до него доезжает грузовик');
const dk = TR.docks()[0];
let d = N.dropPoint(); assert.equal(d[2], 'dock'); assert.equal(d[3], dk.id);
// пустой модуль — дорога: тайлы проезжие
assert.ok(N.isRoad(dk.tx, dk.ty), 'пустой модуль — проезжая часть');
// эвакуатор привозит неходовую машину в зону, её откатывают на место
const car = C.gen({ model: 'bug', quality: 'junk', owner: 'player' }); S.cars[car.id] = car; car.lot = false;
const runs = C.runs; C.runs = c => c === car ? false : runs(c);
const yard = G.freeSlot(['yard']); assert.ok(G.send(car, yard.id), 'отправили');
const tow = S.veh.find(v => v.kind === 'tow'); assert.ok(tow && tow.dest === dk.id, 'эвакуатор едет в зону погрузки');
assert.ok(tow.revFrom != null, 'последние метры — задом');
let g = 0; while (S.veh.includes(tow) && tow.st !== 'leave' && g++ < 4000) G.step(.05);
assert.equal(car.slot, dk.id, 'машина сгружена в зону'); assert.ok(car.push && car.push.dest === yard.id, 'её надо откатить на место во дворе');
// пока машина стоит в зоне — фургон встаёт в очередь и бесконечно ждёт; через 2 часа водитель ругается
car.push = null; delete S.slotCar[yard.id];
assert.equal(N.dropPoint()[2], 'busy');
const q = G.van([], 'store'); assert.ok(S.vq && S.vq.length === 1 && !S.veh.includes(q), 'фургон в очереди у въезда');
g = 0; while (S.min < 420 + 130 && g++ < 6000) G.step(.25);
assert.equal(S.vq.length, 1, 'всё ещё ждёт'); assert.ok(notes.some(t => /Освободи зону погрузки/.test(t)), 'водитель ругается');
// откатили — фургон заезжает
delete S.slotCar[dk.id]; car.slot = null; car.lot = false; delete S.cars[car.id];
G.step(1.2); assert.equal(S.vq.length, 0, 'очередь ушла'); assert.ok(S.veh.some(v => v.kind === 'van' && v.dockId === dk.id), 'фургон едет в зону');
// клиенты на улице: двор забит — ждут с поворотником, через 2 часа уезжают
for (const s of N.slots()) if (s.kind === 'yard' || s.kind === 'park') S.slotCar[s.id] = 999999;
const rep0 = S.rep.s; const r = O.arrive({ type: 'client', min: S.min, day: S.day });
assert.ok(!r && S.street.length === 1, 'встал на улице');
const t0 = S.min, q0 = S.street[0].id; g = 0; while (S.street.some(q => q.id === q0) && g++ < 6000) G.step(.25);
assert.ok(S.min - t0 >= 119 && S.min - t0 < 125, 'ждал два часа: ' + (S.min - t0).toFixed(0)); assert.ok(S.rep.s < rep0, 'репутация за скорость упала');
// освободилось место — клиент из очереди заезжает
S.street = []; const r2 = O.arrive({ type: 'client', min: S.min, day: S.day }); assert.equal(S.street.length, 1);
for (const ys of N.slots()) if (S.slotCar[ys.id] === 999999) delete S.slotCar[ys.id]; const qid = S.street[0].id; G.step(1.2); assert.ok(!S.street.some(q => q.id === qid), 'заехал');
// грузовикам нужна ширина 3: узкий проезд в 1 клетку — нет
assert.ok(N.vehRoute(N.roadIn()[0], N.roadIn()[1], 'exit', 0, {}, true), 'улица широкая');
console.log('Движение и погрузка/выгрузка — OK');
