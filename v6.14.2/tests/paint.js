// v5.7: цвета панелей, покраска кузова и всей машины, машины после ДТП
const path = require('path'), assert = require('assert');
for (const f of ['util', 'data', 'data2', 'data6', 'map', 'car', 'sim', 'pawns', 'orders', 'market', 'events', 'race', 'waste', 'body', 'travel', 'sim6', 'city']) require(path.join(__dirname, '..', 'js', f + '.js'));
const { G, O, C, D, B, U } = globalThis.WW;
G.newGame('legacy', 21, 'gas'); const S = globalThis.WW.S;
// --- ДТП и разноцветные панели появляются у части машин
let w = 0, mix = 0, harl = 0, front = 0;
for (let i = 0; i < 400; i++) { const c = C.gen({ model: Object.keys(D.models)[i % Object.keys(D.models).length], quality: ['auction', 'private', 'client', 'junk'][i % 4], owner: 'seller' }); if (c.wreck) { w++; if (c.wreck.k === 'front') front++; assert.ok(Object.values(c.body).some(p => p.dent < 60), 'у битой машины есть мятые панели'); assert.ok(C.story(c, false).includes('Битая'), 'удар виден в описании'); } if (c.patch === 'mix') mix++; if (c.patch === 'harl') harl++; }
assert.ok(w > 15 && w < 120, 'доля битых разумная: ' + w); assert.ok(mix > 10, 'есть машины с панелью другого цвета: ' + mix); assert.ok(harl >= 1, 'арлекины бывают: ' + harl);
const good = C.gen({ model: Object.keys(D.models)[3], year: 1980, quality: 'private', owner: 'seller', wreck: { k: 'front', sev: 'heavy', base: 'good' } });
assert.ok(good.body.hood.dent < 30 && good.body.dfl.paint > 25 && good.body.rr.dent > 85, 'хороший кузов, но передок разбит');
assert.ok(good.nodes.cool.t < 30 && good.nodes.hl_fl.t < 15, 'в зоне удара сломаны радиатор и фара');
const bad = C.gen({ model: Object.keys(D.models)[3], quality: 'private', owner: 'seller', wreck: { k: 'rear', sev: 'mild', base: 'bad' } });
assert.ok(bad.body.rl.rust > 20 || bad.body.rr.rust > 20, 'плохой кузов: ржавчина');
// --- свой заказ: красим кузов целиком в новый цвет
const car = C.gen({ model: Object.keys(D.models)[5], quality: 'private', owner: 'player', patch: 2, wreck: 0 }); car.lot = true; car.slot = 's1';
const o = O.mkOwn ? O.mkOwn(car) : null;
const ord = o || (() => { const id = S.nextId++; const oo = { id, car: car.id, type: 'own', stage: 'diag', jobs: [], rate: 40, findings: [], syms: [] }; S.orders[id] = oo; car.order = id; return oo; })();
globalThis.WW.UI = { paintHex: '#2f7a4a' };
assert.ok(car.body.hood && Object.values(car.body).some(p => p.color), 'арлекин: у панелей свои цвета');
assert.equal(O.why(ord, { kind: 'body', key: 'paintall', panel: '*' }), '', 'покраска кузова доступна');
const j = O.addJob(ord, { kind: 'body', key: 'paintall', panel: '*' }); assert.ok(j && j.color && j.color[1] === '#2f7a4a', 'цвет выбран');
const sum = B.panelIds(car).length * D.bodyWork.paint.h; assert.ok(j.h < sum * .6, 'кузов целиком дешевле по времени, чем по панелям: ' + j.h + ' < ' + sum);
j.status = 'ready'; j.q = 70; O.finishJob(ord, j, S.pawns[0]);
assert.equal(car.color, '#2f7a4a', 'цвет машины сменился'); assert.ok(Object.values(car.body).every(p => !p.color), 'все панели одного цвета'); assert.ok(B.panelIds(car).every(id => car.body[id].paint >= 55), 'краска обновлена');
// --- одна панель в другой цвет → арлекин по собственному желанию
WW.UI.paintHex = '#b4322b'; const j2 = O.addJob(ord, { kind: 'body', key: 'paint', panel: 'dfl' }); assert.ok(j2 && j2.color[1] === '#b4322b'); j2.status = 'ready'; j2.q = 80; O.finishJob(ord, j2, S.pawns[0]);
assert.equal(car.body.dfl.color, '#b4322b', 'дверь красная'); assert.equal(car.color, '#2f7a4a', 'остальная машина зелёная');
// клиентская машина: цвет менять нельзя, красим в родной
const co = { id: S.nextId++, car: car.id, type: 'client', stage: 'work', jobs: [], rate: 40, findings: [], syms: [] };
assert.equal(B.chosen(co, {}), null, 'у клиента цвет родной');
console.log('Покраска и ДТП — OK (битых', w, ', с панелью другого цвета', mix, ', арлекинов', harl, ')');
