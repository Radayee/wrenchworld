// v5.18: б/у на сутки — тот же набор продавцов даже без кэша; купленное остаётся в списке «уже заказали».
// Набор инструментов: в выезде только во время выезда на осмотр с набором; наутро и на тест-драйве он в мастерской.
const assert = require('assert');
require('./load.js').load();
const { G, O, C, D, B, M, T } = globalThis.WW;
G.newGame('legacy', 41, 'gas'); const S = globalThis.WW.S; S.money = 1e5; S.min = 600; S.phase = 'day';
const car = Object.values(S.cars).find(c => c.owner === 'player' && c.body); assert.ok(car, 'есть своя машина с кузовом');
const pick = a => a.map(x => [x.who, x.stated, x.truth, x.price, x.dist, !!x.nos].join('/'));

// 1) тот же день, та же деталь — тот же набор, даже если кэш потерян (загрузка старого сейва, новая версия)
for (const key of ['p:dfl', 'pads', 'fuel']) {
  const a = pick(B.offersToday(car.model, key, car));
  delete S.offerCache; const b = pick(B.offersToday(car.model, key, car));
  assert.deepStrictEqual(b, a, key + ': набор восстановился тем же');
  S.offerCache = JSON.parse(JSON.stringify(S.offerCache)); const c = pick(B.offersToday(car.model, key, car));
  assert.deepStrictEqual(c, a, key + ': после сейва и загрузки тот же');
}
// другая деталь — другие люди; другой день — другой набор
const fl = pick(B.offersToday(car.model, 'p:dfl', car)), fr = pick(B.offersToday(car.model, 'p:dfr', car));
assert.notDeepStrictEqual(fl, fr, 'левая и правая дверь — разные объявления');
S.day++; const tomorrow = pick(B.offersToday(car.model, 'p:dfl', car)); S.day--;
assert.notDeepStrictEqual(tomorrow, fl, 'на следующий день — новые продавцы');
delete S.offerCache; assert.deepStrictEqual(pick(B.offersToday(car.model, 'p:dfl', car)), fl, 'вернулись в тот же день — опять тот же набор');

// 2) чтение интонации и торг не перебрасываются
const list = B.offersToday(car.model, 'p:dfl', car), of = list.find(x => !x.nos) || list[0];
const r1 = B.read(of), r2 = B.read(of); assert.equal(r1, r2, 'тот же продавец звучит так же');
const price0 = of.price, ok = B.haggle(of), after = of.price; assert.equal(B.haggle(of), false, 'второй раз торговаться нельзя');
delete S.offerCache; const again = B.offersToday(car.model, 'p:dfl', car).find(x => x.slot === of.slot);
assert.equal(again.price, price0, 'без кэша цена снова исходная'); assert.equal(B.haggle(again), ok, 'и торг кончается так же'); assert.equal(again.price, after);

// 3) купили — продавец остаётся в списке, но «уже заказали»; число продавцов не меняется
const n0 = B.offersToday(car.model, 'pads', car).length, buy = B.offersToday(car.model, 'pads', car).find(x => !x.nos);
buy.dist = 10; assert.ok(B.fetch(buy, null, null, null), 'заказали доставку');
let now = B.offersToday(car.model, 'pads', car); assert.equal(now.length, n0, 'число продавцов то же'); assert.ok(now.find(x => x.slot === buy.slot).taken, 'помечен «уже заказали»');
delete S.offerCache; now = B.offersToday(car.model, 'pads', car); assert.equal(now.length, n0); assert.ok(now.find(x => x.slot === buy.slot).taken, 'и после потери кэша тоже');
assert.equal(B.fetch(now.find(x => x.slot === buy.slot), null, null, null), false, 'второй раз у него не купить');

// 4) набор инструментов
const o = O.create(car, null, 'own'); car.order = o.id; o.stage = 'diag';
S.upg.tester = 1;
S.trips.push({ until: S.min + 90, lst: -1, p: S.pawns[0].id, kit: true });
assert.ok(M.kitAway(), 'выезд с набором — набор в выезде'); assert.ok(/набор/.test(O.testWhy(o, 'scan')), 'мотор-тестер недоступен');
S.trips = [];  // вернулся
assert.ok(!M.kitAway() && !/набор/.test(O.testWhy(o, 'scan')), 'вернулся — набор в мастерской');
// старый сейв с меткой kitOut: наутро набор не «в выезде»
S.kitOut = 1000; S.min = 450; assert.equal(O.testWhy(o, 'scan'), '', 'старая метка из сейва не держит набор утром');
// тест-драйв набор не берёт
S.min = 600; const p = S.pawns.find(x => x.state === 'work') || S.pawns[0];
const cl = Object.values(S.cars).find(c => c.owner === 'player' && c.slot && C.runs(c) && c !== car) || car;
const oc = O.create(cl, null, 'own'); cl.order = oc.id;
const drove = T.testDrive(p, { test: 'drive' }, oc);
assert.ok(!M.kitAway(), 'тест-драйв (' + (drove ? 'уехал' : 'на месте') + ') не забирает набор'); assert.equal(O.testWhy(o, 'scan'), '', 'мотор-тестер доступен во время тест-драйва');
console.log('Б/у на сутки и набор инструментов — OK');
