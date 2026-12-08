// v6.0: симулятор — 50 узлов, миграция, доступ и снятие по цепочке, колесо в сборе, закисание и WD-40, расходники,
// жидкости и склад, б/у после согласования, гарантия (работа бесплатно, детали платит клиент), сроки ×1.5, баффы трофеев.
const assert = require('assert');
require('./load.js').load();
const { G, O, C, D, B, V6, FL, U, E } = globalThis.WW;
assert.equal(D.nodeIds.length, 50, '50 узлов'); assert.ok(!D.nodes.lube.rep && !D.nodes.clutch.rep && !D.nodes.pads.rep, 'уплотнения, сцепление, колодки — только замена');
assert.equal(D.nodes.lube.n, 'Уплотнения'); assert.ok(Object.keys(D.sym).length >= 64, 'поломок стало больше: ' + Object.keys(D.sym).length);
for (const s in D.sym) for (const n in D.sym[s].c) assert.ok(D.nodes[n], s + ' ссылается на ' + n);
for (const s in D.sym) assert.ok((D.symTests[s] || []).length, 'у поломки ' + s + ' есть тесты');
G.newGame('legacy', 17, 'gas'); let S = WW.S; S.money = 1e5; S.min = 600; S.phase = 'day';
assert.equal(S.set.mode, 'sim');
const car = Object.values(S.cars).find(c => c.owner === 'player' && c.body); assert.ok(car.nodes.rims && car.nodes.ecu && car.fl, 'новые узлы и жидкости у машины');
// миграция старой машины
const old = JSON.parse(JSON.stringify(car)); for (const id of ['timing', 'rims', 'ecu', 'alt', 'battery', 'wpump', 'thermo', 'fpump', 'plugs', 'manifold', 'oilpump', 'diff', 'fshock', 'rshock', 'pss', 'mcyl', 'gauges', 'glass', 'hvac', 'mounts']) delete old.nodes[id];
assert.ok(D.migrate6(old) && Object.keys(old.nodes).length === Object.keys(car.nodes).length, 'старая машина получила все узлы');
// доступ: замена блока включает снятие ГБЦ и навесного
const o = O.create(car, null, 'own'); car.order = o.id;
const jb = O.addJob(o, { kind: 'replace', node: 'block', grade: 'oem' }); assert.ok(jb.access.includes('head') && jb.accH > 3, 'к блоку через ГБЦ: +' + jb.accH + ' ч');
o.jobs = o.jobs.filter(j => j !== jb);
// снятие: тормозной диск тянет за собой колесо и суппорт
O.addJob(o, { kind: 'remove', node: 'discs' }); const ids = o.jobs.map(j => j.node); assert.ok(ids.indexOf('rims') >= 0 && ids.indexOf('rims') < ids.indexOf('discs') && ids.indexOf('brakes') < ids.indexOf('discs'), 'сначала колесо и суппорт: ' + ids.join(','));
// колесо в сборе: диск снимается вместе с резиной
const jr = o.jobs.find(j => j.node === 'rims'); const p = S.pawns[0]; jr.left = 1; jr.tot = 60; O.onJobStart(o, jr, p); O.finishJob(o, jr, p);
assert.ok(car.nodes.rims.gone && car.nodes.wheels.gone, 'сняли колесо в сборе'); const rim = S.parts.filter(x => x.node === 'rims').pop(); assert.ok(rim && rim.tire, 'резина осталась на диске');
// закисание: без WD-40 дольше, с WD-40 быстрее
const seizeTry = wd => { S.cons.wd40 = wd; let ex = 0, n = 0; for (let i = 0; i < 400; i++) { const c2 = Object.values(S.cars).find(c => c.owner === 'player' && c !== car) || car; c2.nodes.fsusp.t = 8; const o2 = { id: 9e6 + i, car: c2.id, jobs: [], notes: [], type: 'own' }; const j = { id: i, kind: 'replace', node: 'fsusp', left: 100, tot: 100, grade: 'oem' }; O.onJobStart(o2, j, p); if (j.seized) { n++; ex += j.left - 100; } } return { n, ex: n ? ex / n : 0 }; };
const a = seizeTry(0), b = seizeTry(1e4); assert.ok(a.ex > b.ex * 1.8, 'без WD-40 сильно дольше'); assert.ok(a.n > 30 && b.n > 30, 'гнилая подвеска часто закисает: ' + a.n + ' и ' + b.n);
// расходники на тесте
S.cons.contact = 0; const o3 = O.create(Object.values(S.cars).find(c => c !== car), { name: 'Тест', arch: Object.keys(D.arch)[0], pat: 80 }, 'fault'); const c3 = S.cars[o3.car]; const before = c3.nodes.wiring.hi - c3.nodes.wiring.lo; O.testDone(o3, 'elec', p);
assert.equal(S.cons.contact, 0); // без очистителя контактов
// жидкости: долить со склада
S.flSt = { oil: 10, cool: 10, brake: 2, atf: 4, ps: 2 }; FL.get(c3).cool.lv = .3; o3.stage = 'diag'; const jf = O.addJob(o3, { kind: 'svc', key: 'top_cool' }); assert.ok(jf && jf.fl === 'cool');
jf.status = 'doing'; jf.left = 1; jf.tot = 12; O.finishJob(o3, jf, p); assert.equal(FL.get(c3).cool.lv, 1, 'долили'); assert.ok(S.flSt.cool < 10, 'антифриз взят со склада');
// б/у по телефону: для клиента — сначала согласование
o3.stage = 'diag'; const jn = O.addJob(o3, { kind: 'replace', node: 'start', grade: 'oem' }); const of = B.offersToday(c3.model, 'start', c3).find(x => !x.nos && !x.taken) || B.offersToday(c3.model, 'start', c3)[0];
assert.ok(B.fetch(of, null, o3.id, jn.id)); assert.ok(jn.usedOf && !jn.wait && jn.status === 'prop', 'деталь отложена, никуда не едем');
const nTrips = (S.usedTrips || []).length; O.orderPart(o3, jn); assert.ok(jn.wait && ((S.usedTrips || []).length > nTrips || (S.usedQueue || []).length), 'после согласования — заказ');
// гарантия: работа бесплатна, детали платит клиент
const oc = O.create(Object.values(S.cars).find(c => c !== car && c !== c3), { name: 'Гарантия', arch: Object.keys(D.arch)[0], pat: 80 }, 'comeback'); oc.stage = 'diag'; const jc = O.addJob(oc, { kind: 'replace', node: 'plugs', grade: 'oem' });
assert.ok(jc.free && jc.total > 0 && jc.total === jc.pp, 'по гарантии в счёте только детали'); oc.disc = .3; O.price(oc, jc); assert.ok(jc.total < jc.pp, 'скидка работает');
const r = V6.talk(oc, 'sorry'); assert.ok(r && oc.talkN === 1);
// сроки ×1.5
assert.ok(O.normMins(o3) >= 600, 'сроки выросли: ' + O.normMins(o3));
// бафф трофея
const m0 = G.mod('parts'); S.ach.collector = 1; assert.ok(G.mod('parts') < m0, 'трофей удешевил детали');
// затор
S.veh = []; assert.equal(V6.unjam() >= 0, true);
// v6.1: купленное масло не появляется само — его везёт фургон
{ const V6 = WW.V6, S = WW.S; S.money = 1e5; S.phase = 'day'; S.min = 600; const before = S.flSt.oil; V6.buyFluid('oil', false); assert.equal(S.flSt.oil, before, 'сразу масла не прибавилось'); assert.ok(V6.inbound().fl.oil > 0, 'в пути');
  let g = 0; while (S.flSt.oil === before && g++ < 4000) G.step(.25); assert.ok(S.flSt.oil > before, 'фургон привёз масло'); }
console.log('Симулятор v6 — OK (закисшая подвеска: без WD-40 +' + Math.round(a.ex) + ' мин, с WD-40 +' + Math.round(b.ex) + ' мин)');
