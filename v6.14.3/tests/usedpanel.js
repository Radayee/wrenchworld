// v5.7: б/у кузовные панели по телефону и NOS-детали
const path = require('path'), assert = require('assert');
for (const f of ['util', 'data', 'data2', 'data6', 'map', 'car', 'sim', 'pawns', 'orders', 'market', 'events', 'race', 'waste', 'body', 'travel', 'sim6', 'city']) require(path.join(__dirname, '..', 'js', f + '.js'));
const { G, O, C, D, B, U, T } = globalThis.WW;
G.newGame('legacy', 33, 'gas'); const S = globalThis.WW.S; S.money = 1e5; S.min = 600; S.phase = 'day';
const car = Object.values(S.cars).find(c => c.owner === 'player' && c.slot && C.runs(c)); const o = O.create(car, null, 'own'); car.order = o.id;
// предложения: панели и узлы, среди них встречается NOS
let nos = 0, tot = 0, lo = 1e9, hi = 0, panels = 0; for (let i = 0; i < 300; i++) for (const key of ['p:dfl', 'cool']) for (const of of B.offers(car.model, key, car)) { tot++; if (key[0] === 'p') { panels++; assert.equal(of.panel, 'dfl'); assert.ok(of.color, 'у панели есть цвет'); } else assert.equal(of.node, 'cool'); if (of.nos) { nos++; assert.equal(of.truth, 100); const rel = of.price / (D.nodes.cool.part * D.models[car.model].pm * G.px() * .3); if (key === 'cool') { lo = Math.min(lo, rel); hi = Math.max(hi, rel); } } }
assert.ok(nos > 20 && nos < tot * .25, 'NOS встречается нечасто: ' + nos + '/' + tot); assert.ok(lo < .8 && hi > 2.5, 'цены NOS от бросовых до оверпрайса: ' + lo.toFixed(2) + '…' + hi.toFixed(2));
// привозим панель и ставим
let of = null; while (!of || of.nos) of = B.offers(car.model, 'p:dfl', car)[0]; of.color = '#b4322b'; car.color = '#2f7a4a'; of.truth = 70; of.stated = 70; of.dist = 12;
const p = S.pawns[0]; for (const q of S.pawns) { q.state = 'work'; q.arriveAt = 0; q.task = null; } const m0 = S.money; const j0 = O.addJob(o, { kind: 'body', key: 'swap', panel: 'dfl', grade: 'oem' }); assert.ok(j0, 'позиция замены в наряде'); assert.equal(j0.grade, 'oem');
assert.ok(B.fetch(of, p.id, o.id, j0.id), 'заказ б/у панели (без разъездной — платная доставка)'); assert.equal(j0.grade, 'used', 'в смете сразу б/у, а не OEM'); assert.ok(j0.wait, 'позиция ждёт привоза'); assert.ok(j0.name.includes('заказана'));
for (let i = 0; i < 6000 && !(S.panelParts || []).length; i++) { if (S.phase === 'summary') G.nextDay(); else if (S.phase !== 'day') break; G.step(.25); }
assert.equal(S.panelParts.length, 1, 'панель привезли'); assert.ok(S.money < m0, 'деньги потрачены');
const sj = j0; assert.ok(sj.panelPart != null && !sj.wait, 'та же позиция теперь ставит привезённую панель');
sj.status = 'ready'; sj.q = 70; O.finishJob(o, sj, p);
assert.equal(car.body.dfl.color, '#b4322b', 'панель приехала красной'); assert.ok(car.body.dfl.dent >= 70, 'состояние по факту'); assert.equal(S.panelParts.length, 0, 'панель израсходована');
console.log('Б/у панели и NOS — OK, NOS', nos, 'из', tot, ', цены', lo.toFixed(2), '…', hi.toFixed(2));
