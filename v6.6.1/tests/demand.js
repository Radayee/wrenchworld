// v5.16: спрос — цена режет поток с улицы, постоянные клиенты возвращаются на своих машинах, контракты открываются боксами и репутацией.
const assert = require('node:assert/strict');
const WW = require('./load.js').load();
const { G, O, D, DM, N } = WW;

// ---------- цена ----------
G.newGame('legacy', 7, 'gas'); let S = WW.S; S.set.tut = false; S.set.fast = true;
const mr = D.marketRate(S.year);
assert.ok(Math.abs(DM.priceIndex() - 1) < 1e-9, 'рыночная ставка и наценка 40% дают индекс 1.00');
assert.ok(Math.abs(DM.priceF(1, 50) - 1) < 1e-9, 'на рынке поток ×1');
assert.ok(DM.priceF(1.3, 50) < .7, 'на 30% дороже рынка поток заметно падает');
assert.ok(DM.priceF(1.3, 90) > DM.priceF(1.3, 30), 'с высокой репутацией клиенты терпимее к цене');
assert.ok(DM.priceF(.85, 50) > 1, 'дешевле рынка приезжает больше');
assert.ok(DM.priceF(1.3, 50, .5) > DM.priceF(1.3, 50), 'постоянные к цене терпимее');
const walkIns = rate => { G.newGame('legacy', 7, 'gas'); WW.S.set.tut = false; WW.S.set.rate = Math.round(mr * rate); let n = 0; for (let d = 0; d < 120; d++) { WW.S.day = d + 1; WW.S.arrivals = []; O.planDay(); n += WW.S.arrivals.filter(a => a.type === 'client' && !a.con).length; } return n / 120; };
const cheap = walkIns(1), dear = walkIns(1.6);
assert.ok(dear < cheap * .85, `ставка ×1.6 срезает поток с улицы: ${dear.toFixed(2)} против ${cheap.toFixed(2)} в день`);

// ---------- постоянные клиенты ----------
const { run } = require('./botlib.js');
const r = run({ days: 50, staffCap: 2, lifts: 3, seed: 3 }); S = WW.S;
const d = DM.st();
assert.ok(d.regs.length > 0, 'за 50 дней появились постоянные клиенты: ' + d.regs.length);
assert.ok(d.regs.length <= DM.regCap(), 'число постоянных ограничено репутацией');
for (const rg of d.regs) { const car = S.cars[rg.car]; assert.ok(car, 'машина постоянного клиента хранится'); assert.ok(car.keep && car.reg, 'машина помечена как постоянная'); }
assert.ok(r.daily.some(x => x.regIn > 0), 'постоянные клиенты возвращались');
// возврат на той же машине: планируем визит прямо сейчас
{
  const rg = d.regs.find(x => { const c = S.cars[x.car]; return c && !c.lot && !c.order && !c.mv; });
  assert.ok(rg, 'есть постоянный клиент, который сейчас не у нас');
  const carId = rg.car; S.phase = 'day';
  const a = { day: S.day, min: 600, type: 'regular', reg: carId };  // само планирование визитов проверяет прогон бота выше (regIn > 0)
  for (const s of G.slotList()) if (s.kind === 'yard' || s.kind === 'park') { const c = S.slotCar[s.id]; if (c && S.cars[c] && S.cars[c].owner === 'client' && !S.cars[c].order) { delete S.cars[c]; delete S.slotCar[s.id]; } }
  if (!G.freeSlot(['park', 'yard'])) { const s0 = G.slotList().find(s => s.kind === 'yard' && S.slotCar[s.id]); const c = S.cars[S.slotCar[s0.id]]; if (c.order) delete S.orders[c.order]; delete S.cars[c.id]; delete S.slotCar[s0.id]; }   // v6.1: с очередью на улице двор к утру бывает забит
  const o = O.arrive(a);
  assert.ok(o, 'постоянный клиент приехал');
  assert.equal(o.car, carId, 'приехал на той же машине');
  assert.equal(o.regular, 1, 'наряд помечен как постоянный');
  assert.ok(/^Постоянный клиент\./.test(o.complaint), 'в жалобе видно, что клиент постоянный');
}

// ---------- контракты ----------
G.newGame('legacy', 11, 'gas'); S = WW.S; S.set.tut = false; S.money = 1e5;
assert.ok(!DM.canOffer('taxi'), 'с двумя боксами таксопарк не предлагает');
for (let y = 9; y <= 10; y++) for (let x = 22; x <= 24; x++) N.place('road', x, y, 0);
assert.equal(N.place('lift', 23.5, 6.5, 0), '', 'третий подъёмник встал');
S.rep = { q: 60, h: 60, s: 60, p: 60 };
assert.ok(DM.canOffer('taxi') && !DM.canOffer('dealer'), 'три бокса и репутация 60: таксопарк да, дилер нет');
S.day = 1; S.arrivals = []; O.planDay();
assert.ok(DM.st().offers.some(o => o.id === 'taxi'), 'таксопарк прислал предложение');
assert.ok(DM.sign('taxi'), 'контракт подписан');
assert.ok(!DM.sign('taxi'), 'второй раз не подписывается');
let conArr = []; for (let k = 0; k < 6; k++) { S.day = 2 + k; S.arrivals = []; O.planDay(); conArr = conArr.concat(S.arrivals.filter(a => a.con === 'taxi')); }
assert.ok(conArr.length >= 5, 'по контракту едут машины: ' + conArr.length + ' за 6 дней');
for (const s of G.slotList()) if (s.kind === 'yard' || s.kind === 'park') { const c = S.slotCar[s.id]; if (c) { delete S.cars[c]; delete S.slotCar[s.id]; } }
const oc = O.arrive(conArr[0]);
assert.equal(oc.con, 'taxi', 'наряд привязан к контракту');
assert.equal(oc.rate, Math.round(D.marketRate(S.year) * .9), 'ставка по контракту — рынок −10%, а не ставка мастерской');
assert.ok(/^По контракту «Таксопарк/.test(oc.complaint), 'в жалобе видно, что это контракт');
assert.equal(O.leaveChance(oc, 2), 0, 'контрактный клиент не уезжает из-за срока');
const c = DM.active('taxi');
DM.paid(oc, S.cars[oc.car], 4, true); DM.paid(oc, S.cars[oc.car], 4, true);
assert.equal(c.miss, 2, 'опоздания считаются');
assert.ok(DM.active('taxi'), 'после двух опозданий контракт ещё действует');
DM.paid(oc, S.cars[oc.car], 4, true);
assert.ok(!DM.active('taxi'), 'третье опоздание рвёт контракт');
S.day += 3; S.arrivals = []; O.planDay();
assert.ok(!DM.st().offers.some(o => o.id === 'taxi'), 'после разрыва новое предложение приходит не сразу');
console.log(`Спрос — OK (поток с улицы ${cheap.toFixed(1)} → ${dear.toFixed(1)} при ставке ×1.6, постоянных ${d.regs.length}, контрактных машин ${conArr.length} за 6 дней)`);
