// v5.4: старые детали клиента. Отдал — плюс к доверию и оценке; оставил себе — без штрафа; просил вернуть и не отдали — штраф.
const path = require('path'), assert = require('assert');
for (const f of ['util', 'data', 'data2', 'data6', 'map', 'car', 'sim', 'pawns', 'orders', 'market', 'events', 'race', 'waste', 'body', 'city']) require(path.join(__dirname, '..', 'js', f + '.js'));
const { G, O, X, U, D } = globalThis.WW; G.newGame('legacy', 31); let S = globalThis.WW.S;
// как часто клиенты просят вернуть: от доверчивых к параноикам
const cnt = {}; for (let seed = 31; seed < 61; seed++) { G.newGame('legacy', seed); S = globalThis.WW.S; for (let i = 0; i < 900; i++) { const o = O.arrive({ type: 'client', min: 500 }); if (!o) { S.orders = {}; continue; } const t = o.client.temper; (cnt[t] = cnt[t] || [0, 0]); cnt[t][1]++; if (o.client.askOld) { cnt[t][0]++; assert.equal(o.oldParts, 'box', 'просил — по умолчанию отдаём'); } S.orders = {}; S.cars = {}; } }
console.log('выборка:', JSON.stringify(cnt));
const rate = t => cnt[t] ? cnt[t][0] / cnt[t][1] : 0; console.log('просят вернуть:', Object.keys(cnt).map(t => t + ' ' + Math.round(rate(t) * 100) + '%').join(', '));
assert.ok(rate('normal') > .04 && rate('normal') < .3, 'обычные просят изредка'); if (cnt.paranoid && cnt.paranoid[1] > 10) assert.ok(rate('paranoid') > rate('normal'), 'параноики просят чаще');
function scenario(ask, policy, replaced) {
  G.newGame('legacy', 32); const S = globalThis.WW.S; const o = O.arrive({ type: 'client', min: 500, arch: 'student' }); const car = S.cars[o.car];
  o.client.askOld = ask; o.oldParts = policy; S.set.oldParts = 'scrap';
  const nodes = Object.keys(car.nodes).filter(n => car.nodes[n].t > 4).slice(0, replaced); for (const n of nodes) X.oldPart(o, car, n);
  o.jobs = []; o.stage = 'ready'; o.readyDay = S.day; o.readyAt = S.min; o.t0d = S.day; o.t0 = S.min - 60; o.dueSpan = 0; o.due = null; o.sat = 50;
  const h0 = S.rep.h, notes = []; const n0 = G.note; G.note = (t, ...r) => { notes.push(t); return n0(t, ...r); };
  const pw = S.pawns[0]; O.deskDone(o, 'payout', pw); G.note = n0;
  return { dh: S.rep.h - h0, notes, back: (o.box || []).length, n: o.oldN || 0 };
}
const base = scenario(false, 'scrap', 0), back = scenario(false, 'box', 2), keepNoAsk = scenario(false, 'keep', 2), scrapNoAsk = scenario(false, 'scrap', 2);
const askBack = scenario(true, 'box', 2), askKeep = scenario(true, 'keep', 2), askScrap = scenario(true, 'scrap', 2);
console.log('Δчестность: база', base.dh.toFixed(2), '| отдали', back.dh.toFixed(2), '| себе без просьбы', keepNoAsk.dh.toFixed(2), '| в контейнер без просьбы', scrapNoAsk.dh.toFixed(2), '| просил+отдали', askBack.dh.toFixed(2), '| просил+себе', askKeep.dh.toFixed(2), '| просил+контейнер', askScrap.dh.toFixed(2));
assert.equal(back.back, 2); assert.equal(keepNoAsk.back, 0); assert.equal(keepNoAsk.n, 2);
assert.ok(back.dh > base.dh, 'отдали — доверие выше');
assert.ok(Math.abs(keepNoAsk.dh - base.dh) < .001 && Math.abs(scrapNoAsk.dh - base.dh) < .001, 'оставил себе без просьбы — штрафа нет');
assert.ok(!keepNoAsk.notes.some(t => /старые детали|мои старые/.test(t)), 'никаких жалоб');
assert.ok(askBack.dh > back.dh - .001 && askBack.dh > base.dh, 'просил и отдали — плюс');
assert.ok(askKeep.dh < base.dh - 1 && askScrap.dh < base.dh - 1, 'просил, а оставили — штраф');
assert.ok(askKeep.notes.some(t => /Я же просил/.test(t)), 'клиент жалуется');
console.log('Старые детали клиентов — OK');
