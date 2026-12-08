// v5.17: продажа с торгом — потолок покупателя, встречные, терпение, аргументы, блеф.
const assert = require('node:assert/strict');
const WW = require('./load.js').load();
const { G, C, SL, D } = WW;
G.newGame('legacy', 9, 'gas'); const S = WW.S; S.set.tut = false;
const car = Object.values(S.cars).find(c => c.owner === 'player');
const V = C.value(car, 't'); car.sale = { ask: Math.round(V * 1.15), day: 0 };
const fresh = () => { S.offers = []; S.deal = null; car.sale = { ask: Math.round(V * 1.15), day: 0 }; car.owner = 'player'; S.cars[car.id] = car; const of = SL.mkOffer(car, V, false); S.offers.push(of); return of; };
// предложение
let of = fresh();
assert.ok(of.price <= car.sale.ask && of.R >= of.price, 'первое предложение не выше просьбы и не выше потолка');
assert.ok(D.buyers[of.bt], 'у покупателя есть характер');
// цена не выше потолка — продано
let dl = SL.start(of.id); const m0 = S.money, R = dl.R;
SL.ask(R); assert.equal(dl.done, 'sold', 'цена в пределах потолка — сделка');
assert.ok(S.money > m0, 'деньги пришли');
// перебор — встречное ближе к потолку, терпение падает
of = fresh(); dl = SL.start(of.id); const c0 = dl.cur, p0 = dl.pat;
SL.ask(Math.min(dl.ask, Math.round(dl.R * 1.12 / 25) * 25));
if (!dl.done) { assert.ok(dl.cur > c0 && dl.cur <= dl.R, 'встречное выросло, но не выше потолка'); assert.ok(dl.pat < p0, 'терпение потрачено'); }
// враньё про чеки злит
of = fresh(); car.docs.receipts = false; car.docs.book = false; dl = SL.start(of.id); const p1 = dl.pat; SL.arg('docs');
assert.ok(dl.pat <= p1 - 20 || dl.done === 'left', 'несуществующие чеки — минус терпение');
// настоящие чеки поднимают потолок
of = fresh(); car.docs.receipts = true; dl = SL.start(of.id); const r0 = dl.R; SL.arg('docs');
assert.ok(dl.R >= r0, 'чеки не опускают потолок'); assert.ok(dl.used.docs, 'аргумент использован один раз');
// отказ — покупатель уходит
of = fresh(); dl = SL.start(of.id); SL.walk(); assert.ok(!S.offers.some(o => o.id === of.id), 'после отказа предложение снято');
// простая стратегия торга против «продать сразу»
let gain = 0, left = 0, n = 0;
for (let i = 0; i < 400; i++) {
  of = fresh(); const start = of.price; dl = SL.start(of.id); n++;
  for (let k = 0; k < 6 && !dl.done; k++) { const target = Math.round((dl.cur + (dl.ask - dl.cur) * .45) / 25) * 25; if (target <= dl.cur) { SL.take(); break; } SL.ask(target); if (!dl.done && dl.pat < dl.pat0 * .35) SL.take(); }
  if (!dl.done) SL.take();
  if (dl.done === 'sold') gain += dl.price / start - 1; else left++;
}
const avg = gain / Math.max(1, n - left);
assert.ok(avg > .03 && avg < .25, 'торг даёт разумную прибавку: ' + (avg * 100).toFixed(1) + '%');
assert.ok(left / n < .35, 'покупатели уходят не слишком часто: ' + (left / n * 100).toFixed(0) + '%');
console.log(`Торг — OK (простая стратегия: +${(avg * 100).toFixed(1)}% к первому предложению, ушли ${(left / n * 100).toFixed(0)}% покупателей)`);
