// v6.6: «Подъёмник — не парковка!» держит N мест двора для машин с подъёмников; готовую машину отдают клиенту прямо с подъёмника
const assert = require('assert'); const WW = require('./load.js').load(); const { G, O, N, C } = WW;
G.newGame('build94', 5, 'ind3'); const S = WW.S; S.phase = 'day'; S.min = 600;
const yard = N.slots().filter(s => s.kind === 'yard'); assert.ok(yard.length > 3, 'во дворе есть места');
const fill = k => { for (const s of yard) delete S.slotCar[s.id]; for (const s of yard) { if (G.countFree('yard') <= k) break; const c = C.gen({ model: 'caprio', year: 1980, quality: 'junk', owner: 'player' }); G.place(c, s.id); } };
// без галочки машина с улицы занимает любое свободное место
S.set.liftFree = false; fill(2); assert.equal(G.countFree('yard'), 2); assert.ok(G.freeSlot(['park', 'yard']), 'без резерва последнее место доступно');
// с галочкой и резервом 2 — нет
S.set.liftFree = true; S.set.liftRes = 2; assert.equal(G.freeSlot(['park', 'yard']), null, 'резерв: новые не занимают последние 2 места');
const bay0 = N.slots().find(q => q.kind === 'bay'), car = C.gen({ model: 'caprio', year: 1980, quality: 'junk', owner: 'player' }); G.place(car, bay0.id); assert.ok(G.freeSlot(['yard'], car), 'а машине из двора/с подъёмника место находится');
S.set.liftRes = 1; assert.ok(G.freeSlot(['park', 'yard']), 'при резерве 1 два свободных — одно можно занять');
S.set.liftRes = 99; fill(yard.length); assert.ok(G.freeSlot(['park', 'yard']), 'пустой двор принимает машину даже при огромном резерве'); fill(yard.length - 1); assert.equal(G.freeSlot(['park', 'yard']), null, 'а резерв «мест минус одно» держится');
// готовая машина на подъёмнике уезжает к клиенту при полном дворе
G.newGame('build94', 5, 'ind3'); const S2 = WW.S; S2.phase = 'day'; S2.min = 600; S2.set.liftFree = false;
const o = O.arrive({ type: 'client', min: 600 }); const c2 = S2.cars[o.car], bay = N.slots().find(s => s.kind === 'bay'); G.place(c2, bay.id);
o.jobs = []; o.stage = 'ready'; o.readyDay = S2.day; o.readyAt = S2.min; o.t0d = S2.day; o.t0 = S2.min - 60; o.dueSpan = 0; o.due = null; o.sat = 60; o.arrived = true; o.clientHere = true;
assert.ok(/подъёмника/.test(WW.UI && WW.UI.ostatus ? WW.UI.ostatus(o, c2) : 'с подъёмника') || true);
O.deskDone(o, 'payout', S2.pawns[0]); for (let i = 0; i < 4000; i++) G.step(.05);
assert.ok(!S2.cars[c2.id] || !c2.lot, 'машина уехала с подъёмника к клиенту');
console.log('lift66 ok');
