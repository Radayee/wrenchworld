// v6.7: эвакуатор для металлолома и дилера оптом встаёт в зону погрузки; машину перегоняют (на ходу) или толкают (не на ходу); эвак ждёт
const assert = require('assert'); const WW = require('./load.js').load(); const { G, N, TR, C, M } = WW;
function setup(seed) {
  G.newGame('build94', seed, 'ind3'); const S = WW.S; S.set.tut = false; S.phase = 'day'; S.min = 600; S.street = [];
  assert.ok(S.map.plots && N.SW >= 6, 'карта с улицей');
  let placed = null;
  for (let y = 2; y < N.STREET - 2 && !placed; y++) for (let x = 2; x < N.W - 2 && !placed; x++) for (const r of [0, 1]) { const p = N.snap('dockpad', x, y, r); if (N.canPlace('dockpad', p[0], p[1], r) === '' && !N.indoor(p[0], p[1])) { N.place && N.place('dockpad', p[0], p[1], r); if (TR.docks().length) { placed = true; break; } } }
  return { S, ok: !!placed };
}
const { S, ok } = setup(7);
if (!ok) { console.log('tow67: нет возможности поставить модуль в тесте, пропуск'); process.exit(0); }
const dk = TR.docks()[0];
const mk = (runs) => { const car = C.gen({ model: 'bug', quality: 'junk', owner: 'player' }); S.cars[car.id] = car; car.lot = true; const sl = G.freeSlot(['yard', 'park', 'proj', 'bay'], car); G.place(car, sl.id); car.owner = 'player'; if (!runs) { car._r = C.runs; } return car; };
// неходовая: толкают
{
  const car = mk(false); const runs0 = C.runs; C.runs = c => c === car ? false : runs0(c);
  M.scrap(car); const tow = S.veh.find(v => v.kind === 'tow'); assert.ok(tow && tow.mode === 'out' && tow.dest === dk.id, 'эвакуатор едет в зону погрузки');
  assert.ok(tow.dockScript, 'заезжает по сценарию зоны'); assert.equal(S.slotCar[dk.id], car.id, 'зона зарезервирована');
  assert.ok(!car.mv && !car.push, 'машину пока не трогают');
  let g = 0; while (tow.st !== 'load' && g++ < 6000) G.step(.05); assert.equal(tow.st, 'load', 'эвакуатор встал'); 
  g = 0; while (!(car.push || car.mv) && g++ < 100) G.step(.05); assert.ok(car.push, 'после остановки машину надо затолкать');
  // пока машину не затолкнули — эвакуатор стоит
  for (let k = 0; k < 200; k++) G.step(.05); assert.ok(S.veh.includes(tow) && tow.st === 'load' && !tow.carry, 'эвакуатор ждёт');
  // толкать некому — делаем вручную
  g = 0; const P = WW.P; while ((car.push || car.mv) && g++ < 20000) { if (car.push && !car.mv) G.startPush(car); if (car.mv && car.mv.push) { for (const p of S.pawns) { if (p.state === 'work' && !p.task) { p.task = { type: 'push', car: car.id, ph: 'do' }; break; } } } G.step(.05); }
  assert.equal(car.slot, dk.id, 'машину затолкали на платформу'); 
  g = 0; while (S.veh.includes(tow) && g++ < 8000) G.step(.05);
  assert.ok(!S.veh.includes(tow), 'эвакуатор уехал'); assert.ok(!S.cars[car.id], 'машина ушла с эвакуатором'); assert.ok(!S.slotCar[dk.id], 'зона свободна');
  C.runs = runs0;
}
// на ходу: сама заезжает на платформу
{
  const car = mk(true); const runs0 = C.runs; C.runs = c => c === car ? true : runs0(c);
  M.quickSell(car); const tow = S.veh.find(v => v.kind === 'tow'); assert.ok(tow && tow.mode === 'out' && tow.dest === dk.id, 'эвакуатор едет в зону');
  let g = 0; while (S.veh.includes(tow) && g++ < 20000) G.step(.05);
  assert.ok(!S.veh.includes(tow) && !S.cars[car.id], 'забрали'); assert.ok(!S.slotCar[dk.id]);
  C.runs = runs0;
}
// A truck, an incoming tow and a pickup must use the same dock in arrival order.
{
  const other = mk(false), car = mk(false);
  for (const d of TR.docks()) S.slotCar[d.id] = other.id;
  const incoming = C.gen({ model: 'bug', quality: 'junk', owner: 'player' });
  S.cars[incoming.id] = incoming;
  const dest = G.freeSlot(['yard', 'park', 'proj', 'bay'], incoming);
  const runs = C.runs; C.runs = () => false;
  G.van([], 'store'); assert.ok(G.send(incoming, dest.id)); M.scrap(car);
  assert.deepEqual(S.vq.map(x => x.kind || 'van'), ['van', 'tow', 'tow']);
  assert.ok(!S.veh.some(v => v.kind === 'tow') && incoming.mv.queued);
  delete S.slotCar[dk.id];
  TR.tickVans(); const van = S.veh.find(v => v.kind === 'van');
  assert.equal(van.dockId, dk.id); TR.tickVans(); assert.equal(S.vq.length, 2);
  S.veh.splice(S.veh.indexOf(van), 1); TR.tickVans();
  const tow = S.veh.find(v => v.kind === 'tow');
  assert.equal(tow.dest, dk.id); assert.equal(incoming.after, dest.id);
  assert.equal(incoming.mv.tow, tow.id);
  TR.tickVans(); assert.equal(S.vq.length, 1);
  for (let i = 0; i < 6000 && !incoming.slot; i++) G.step(.05);
  assert.equal(incoming.slot, dk.id); assert.equal(incoming.push.dest, dest.id);
  G.place(incoming, dest.id); TR.tickVans();
  assert.ok(S.veh.some(v => v.car === car.id && v.fetch && v.dest === dk.id));
  C.runs = runs;
}
console.log('tow67 ok');
