// v5.15: б/у по телефону: позиция сразу «б/у, заказана», привоз по плану, контакты на сутки, ночной звонок
const path = require('path'), assert = require('assert');
for (const f of ['util', 'data', 'data2', 'data6', 'map', 'car', 'sim', 'pawns', 'orders', 'market', 'events', 'race', 'waste', 'body', 'travel', 'sim6', 'city']) require(path.join(__dirname, '..', 'js', f + '.js'));
const { G, O, C, D, B, U, T } = globalThis.WW;
G.newGame('legacy', 33, 'gas'); const S = globalThis.WW.S; S.money = 1e5; S.min = 600; S.phase = 'day';
const car = Object.values(S.cars).find(c => c.owner === 'player' && c.slot && C.runs(c)); const o = O.create(car, null, 'own'); car.order = o.id;
const node = D.nodeIds.find(n => D.nodes[n].repl && n !== 'panels' && n !== 'frame' && car.nodes[n]);
// контакты неизменны в течение суток и меняются на следующий день
const a = B.offersToday(car.model, node, car), a2 = B.offersToday(car.model, node, car); assert.strictEqual(a, a2, 'тот же набор в тот же день'); a[0].called = true; assert.ok(B.offersToday(car.model, node, car)[0].called, 'прозвоненный остаётся прозвоненным');
S.day++; const b = B.offersToday(car.model, node, car); assert.notStrictEqual(a, b, 'на новый день — новые люди'); S.day--; 
// без разъездной: платная доставка завтра утром, позиция сразу б/у
assert.ok(!B.courier()); S.day++; const off = B.offersToday(car.model, node, car).find(x => !x.nos); S.day--; off.dist = 15; off.truth = 55; off.stated = 60;
const j = O.addJob(o, { kind: 'replace', node, grade: 'oem' }); assert.ok(j && j.grade === 'oem');
const m0 = S.money; S.day++; assert.ok(B.fetch(off, null, o.id, j.id)); S.day--;
assert.equal(j.grade, 'used'); assert.equal(j.cg, 'used'); assert.ok(j.wait && j.name.includes('заказана') && j.eta.day > S.day, 'смета: б/у, заказана, ждём'); assert.ok(S.money < m0, 'доставка оплачена');
O.orderPart(o, j); assert.equal(j.status, 'ordered', 'новую деталь не заказываем'); assert.ok(!S.deliveries.some(d => d.j === j.id), 'нет заказа новой детали');
const paid0 = S.money; for (let i = 0; i < 8000 && j.kind !== 'install'; i++) { if (S.phase === 'summary') G.nextDay(); else if (S.phase !== 'day') break; G.step(.25); }
assert.equal(j.kind, 'install', 'после привоза та же позиция ставит привезённую деталь'); assert.ok(S.parts.some(x => x.id === j.item)); assert.equal(j.cg, 'used'); assert.ok(S.money <= paid0 - off.price + 1e4, 'деталь оплачена при получении');
// поздний звонок при разъездной машине: поедут утром
const c = car; c.courier = true; globalThis.WW.T.cars = () => [c]; assert.ok(B.courier());
S.phase = 'day'; S.min = 1100; const off2 = B.offers(car.model, 'start', car).find(x => !x.nos) || B.offers(car.model, 'start', car)[0]; off2.dist = 30;
const p = S.pawns[0]; for (const q of S.pawns) { q.state = 'work'; q.arriveAt = 0; q.task = null; }
assert.ok(B.fetch(off2, p.id, o.id, null)); assert.equal((S.usedQueue || []).length, 1, 'поздний заказ в очереди на утро');
console.log('Б/у по телефону: смета, привоз, контакты на сутки, ночной звонок — OK');
