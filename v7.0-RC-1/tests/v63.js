// v6.3: машины на чужих участках, клиенты с бюджетом и отношением к деталям, разговор о бюджете, жидкости, поезда, улица.
const assert = require('node:assert/strict'); const WW = require('./load.js').load(); const { G, O, C, D, N, U, PC } = WW;
// 1) машины на ещё не купленных участках: видны, но не наши; покупка участка отдаёт их
G.newGame('build94', 5, 'ind3'); let S = WW.S;
assert.equal(N.STREET, 55); assert.equal(N.SW, 6, 'две полосы по 3 клетки'); assert.equal(D.MAP.roadY, 56, 'машины идут по центру правой полосы');
const all = Object.values(S.plotCars).flat(); assert.ok(all.length >= 7, 'машины на чужих участках: ' + all.length);
assert.ok(all.every(c => c.year <= 1984), 'все не моложе 1984 года'); assert.ok(all.every(c => !S.cars[c.id]), 'до покупки их нет среди машин');
assert.ok(N.slots().every(s => s.mine), 'места на чужих участках не наши');
S.money = 1e6; assert.equal(N.buyPlot(8), ''); const got = Object.values(S.cars).filter(c => c.owner === 'player' && (c.model === 'haul' || c.model === 'wapiti') && !c.courier && c.slot);
assert.equal(got.length, 2, 'купил цех — получил две дешёвые старые машины'); assert.ok(!S.plotCars[8]);
// 2) очередь стоит у правого края самого правого купленного участка
assert.equal(N.queueHead()[0], N.lotBox(S.map)[2] - 3);
// 3) клиент: отношение к деталям и бюджет не зависят жёстко от типа
G.newGame('heir', 11, 'gas'); S = WW.S; const byArch = {};
for (let i = 0; i < 400; i++) { const o = O.arrive({ type: 'client', min: 500 }); if (!o) continue; const c = o.client; assert.ok(c.gp && c.budget > 0 && c.voice, 'клиент сам говорит про детали и деньги'); (byArch[c.arch] = byArch[c.arch] || new Set()).add(c.gp); S.orders = {}; S.cars = {}; S.slotCar = {}; S.veh = []; S.visitors = []; }
assert.ok(Object.values(byArch).every(s => s.size >= 3), 'у каждого типа клиента разные вкусы: ' + JSON.stringify(Object.fromEntries(Object.entries(byArch).map(([k, v]) => [k, [...v]]))));
// 4) бюджет: вылез — отказывает; разговор может расширить бюджет
const mk = (gp, budget, temper) => { const car = C.gen({ model: 'caprio', quality: 'client', owner: 'client' }); C.addFault(car, 'brakes', 'brake_bad', 20); const o = O.create(car, { name: 'тест', arch: 'mom', pat: 50, know: .1, temper: temper || 'normal' }, 'fault'); o.client.gp = gp; o.client.budget = budget; o.syms = ['brake_bad']; o.stage = 'diag'; for (const id of ['brakes', 'fsusp', 'rsusp', 'steer']) { car.nodes[id].lo = 30; car.nodes[id].hi = 50; if (id !== 'brakes') car.nodes[id].t = 45; O.addJob(o, { kind: 'replace', node: id, grade: 'oem' }); } return o; };
let accIn = 0, accOut = 0;
for (let i = 0; i < 150; i++) { const a = mk('any', 99999), b = mk('any', 60); for (const [o, k] of [[a, 1], [b, 0]]) { O.send(o); o.desk = 1; O.deskDone(o, 'call', S.pawns[0]); const n = o.jobs.filter(j => j.status !== 'declined').length; if (k) accIn += n; else accOut += n; O.drop(o, false); } }
assert.ok(accIn > accOut * 1.6, 'в бюджете соглашаются заметно охотнее: ' + accIn + ' против ' + accOut);
const t = mk('cheap', 100, 'tight'); for (const a of ['cheaper', 'warranty', 'show']) O.budgetTalk(t, a); assert.ok(t.bt.done && t.bext > 0, 'верные доводы скряге расширяют бюджет');
const t2 = mk('cheap', 100, 'normal'); for (const a of ['value', 'safety', 'later']) O.budgetTalk(t2, a); assert.ok(!t2.bext, 'неверные доводы не помогают');
// 5) оригинал дешевле обычного радует экономного
const o5 = mk('cheap', 99999), j5 = o5.jobs.find(j => j.node === 'fsusp'), x0 = O.gradeX(o5, j5, S.cars[o5.car]); j5.pp = Math.round(j5.oem * .5); assert.ok(O.gradeX(o5, j5, S.cars[o5.car]) > x0 + 1, 'NOS/OEM по цене аналога — скряга рад');
// 6) жидкости: в смете новая жидкость, при замене система сливается в отработку и заливается заново
const car6 = C.gen({ model: 'caprio', quality: 'client', owner: 'client' }), o6 = O.create(car6, { name: 'т', arch: 'mom', pat: 50, know: .1, temper: 'trusting' }, 'fault'); o6.stage = 'diag';
O.addJob(o6, { kind: 'replace', node: 'wpump', grade: 'oem' }); const j6 = o6.jobs[0]; assert.ok(j6.flAdd > 0 && /антифриз/.test(j6.name), 'антифриз в смете: ' + j6.name);
WW.FL.get(car6).cool.lv = .7; const wt = () => S.waste.chem + S.bottles.chem + (S.spills || []).length, w0 = wt(); j6.status = 'doing'; j6.left = 0; O.finishJob(o6, j6, S.pawns[0]);
if (j6.status === 'done') { assert.ok(wt() > w0, 'слитый антифриз ушёл в отработку'); assert.equal(WW.FL.get(car6).cool.lv, 1, 'залили новый'); }
const svcKeys = new Set(); for (let i = 0; i < 400; i++) { const o = O.arrive({ type: 'client', min: 500 }); if (o && o.type === 'service') svcKeys.add(o.svc); S.orders = {}; S.cars = {}; S.slotCar = {}; S.veh = []; S.visitors = []; }
assert.ok(['chg_cool', 'chg_brake', 'chg_atf'].every(k => svcKeys.has(k)), 'клиенты приезжают на замену жидкостей: ' + [...svcKeys]);
// 7) аукцион: реплика об отказе — только у тех, кто правда выходит
G.newGame('legacy', 8, 'gas'); S = WW.S; WW.M.mkAuction(); const lot = S.auction.lots[0]; let outs = 0; for (let k = 0; k < 400 && WW.M.aucAI(lot); k++) outs += WW.M.aucOuts(lot).length;
assert.ok(WW.BIDDERS61.every(b => b.outs.length >= 1)); assert.ok(outs >= 1, 'кто-то вышел из торга');
console.log('v6.3 — OK (в бюджете согласились на ' + accIn + ' позиций, вне бюджета — на ' + accOut + ')');
