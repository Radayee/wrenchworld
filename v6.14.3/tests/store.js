// v6.1: склад — полки по 20, пол, перенос, лом руками, умный план, оценка хозяином, покупатель на погрузке, кладовщик
const assert = require('assert');
require('./load.js').load();
const { G, O, C, D, ST, P, N } = globalThis.WW;
G.newGame('legacy', 21, 'gas'); const S = WW.S; S.money = 1e5; S.min = 600; S.phase = 'day';
const cap = ST.cap(); assert.equal(cap, N.objs('shelf').length * 20);
const car = Object.values(S.cars).find(c => c.owner === 'player');
S.parts = []; for (let i = 0; i < cap + 12; i++) { const it = O.toStock(car, 'plugs'); it.t = i % 3 ? 40 : 8; }
ST.restack(); assert.equal(ST.floorN(), 12, 'лишнее на полу');
const p = S.pawns[0]; const sh = N.objs('shelf')[0]; p.x = sh.x; p.y = sh.y; assert.ok(ST.slow(p) < 1, 'у склада медленнее'); p.x = 40; p.y = 20; assert.equal(ST.slow(p), 1);
// в лом всё неремонтопригодное: носят руками
const n = ST.scrapJunk(); assert.ok(n > 0 && S.haulQ.length === n, 'очередь в лом: ' + n);
for (const q of S.pawns) { q.state = 'work'; q.arriveAt = 0; q.task = null; }
const before = S.parts.length; for (let i = 0; i < 4 * 60 * 3 && S.haulQ.length; i++) G.step(.25);
assert.ok(S.parts.length < before, 'вынесли руками: ' + (before - S.parts.length)); assert.ok(ST.floorN() < 12, 'освободилось — подняли с пола на полку');
for (const t of [30, 34, 60, 70]) { const x = O.toStock(car, 'alt'); x.t = t; x.reps = 4; } { const x = O.toStock(car, 'head'); x.t = 45; x.reps = 4; }
// оценка склада занимает хозяина
const own = S.pawns.find(x => x.owner); own.task = null; const r = ST.appraise(); assert.ok(r.m >= 10 && r.m <= 120 && own.task.type === 'apr', 'хозяин занят ' + r.m + ' мин');
for (let i = 0; i < 4 * 200 && !(S.stockApr && S.stockApr.day === S.day); i++) G.step(.25); assert.ok(S.stockApr, 'оценка готова');   // v6.10: клиент у стойки может прервать пересчёт — хозяин потом досчитывает
const pl = ST.plan(); assert.ok(pl.merge + pl.fix + pl.sell + pl.scrap > 0, 'план: ' + JSON.stringify(pl));
// покупатель: приезжает, ждёт, деталь выносят
const it = S.parts.find(x => ST.free(x) && !x.floor && x.t >= 15) || O.toStock(car, 'alt'); it.haul = null; S.ads = S.ads || [];
S.arrivals = [];
own.pri = Object.fromEntries(Object.keys(D.priKeys).map(k => [k, 2]));
own.pri.clean = 0;
P.drop(own);
assert.ok(ST.appraise().m);
const a = { id: 999, item: it.id, ask: 40, at: S.min };
S.ads.push(a); O.adTick();
const buyer = S.veh.find(v => v.item === it.id);
assert.ok(buyer, 'покупатель едет');
for (let i = 0; i < 240 && !buyer.asked; i++) G.step(.25);
assert.ok(buyer.asked, 'покупатель приехал и ждёт');
assert.equal(own.task.type, 'apr', 'выдача отключена даже при включённом перегоне');
const left = own.task.until - S.min;
own.pri.clean = 1;
own.pri.haul = 0;
G.step(.25);
assert.equal(own.task.type, 'haulp', 'приоритет 1 прерывает оценку с приоритетом 2');
assert.equal(own.aprLeft, left - .25, 'оставшееся время сохранилось');
const revenue = S.fin.today.misc || 0;
for (let i = 0; i < 240 && !buyer.got; i++) G.step(.25);
assert.ok(buyer.got && !S.parts.includes(it), 'выдача без приоритета перегона');
assert.equal(S.fin.today.misc, revenue + a.ask, 'оплата начислилась один раз');
for (let i = 0; i < 20 && own.task?.type !== 'apr'; i++) G.step(.25);
assert.equal(own.task.type, 'apr', 'оценка возобновилась');
// кладовщик есть среди ролей
assert.ok(D.roles.store && D.specs.store && D.specs.store.pri.haul === 1);
// бронь деталей под свою машину: массовая продажа их не выставляет
{ const S = WW.S, own = WW.C.gen({ model: 'bug', quality: 'private', owner: 'player' }); S.cars[own.id] = own;
  const it = { id: S.nextId++, node: 'alt', model: 'bug', grade: 'used', t: 60, reps: 2, from: 'тест' }, it2 = { id: S.nextId++, node: 'alt', model: 'stallion', grade: 'used', t: 60, reps: 2, from: 'тест' };
  S.parts.push(it, it2); S.ads = []; S.keepCars = [own.id]; S.money = 1e5;
  WW.O.bulkSell('fair', false);
  assert.ok(!S.ads.some(a => a.item === it.id), 'деталь для своей машины не в газете'); assert.ok(S.ads.some(a => a.item === it2.id), 'чужая деталь выставлена'); assert.ok(S.parts.includes(it), 'деталь осталась на складе'); }
console.log('Склад v6.1 — OK (в лом ' + n + ', хозяин считал ' + r.m + ' мин, план ' + JSON.stringify(pl) + ')');
