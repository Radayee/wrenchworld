// v5.4: ржавчина ≤5% округляется до нуля; пятна на кузове только выше 15%.
const path = require('path'), assert = require('assert');
for (const f of ['util', 'data', 'data2', 'data6', 'map', 'car', 'sim', 'pawns', 'orders', 'market', 'events', 'race', 'waste', 'body', 'city']) require(path.join(__dirname, '..', 'js', f + '.js'));
const { G, O, C, B, U, D } = globalThis.WW; G.newGame('legacy', 41); const S = globalThis.WW.S;
// генерация: ни у одной зоны и панели нет значений в (0,5]
for (let i = 0; i < 300; i++) { const car = C.gen({ model: Object.keys(D.models || {})[0] || undefined, seed: 1000 + i, quality: ['client', 'junk', 'good', 'barn'][i % 4] }); for (const z of D.rustIds) assert.ok(car.rust[z].r === 0 || car.rust[z].r > 5, 'зона ' + z + ' ' + car.rust[z].r); for (const id in car.body) assert.ok(car.body[id].rust === 0 || car.body[id].rust > 5, 'панель ' + car.body[id].rust); }
// ремонт: зональная заплатка и панельная ржавчина
const o = O.arrive({ type: 'client', min: 500 }); const car = S.cars[o.car]; const pw = S.pawns[0];
car.rust.sills.r = 40; car.rust.sills.lo = 0; car.rust.sills.hi = 100; for (const id in car.body) if (D.panels[id].zone === 'sills') car.body[id].rust = 40;
let worst = 0; for (let k = 0; k < 20; k++) { car.rust.doors.r = 30; const j = { id: 9000 + k, kind: 'rust', zone: 'doors', q: 95, sk: 'body', left: 0, h: 1, name: 'x', cost: 1, oem: 1, st: 'work', total: 1 }; o.jobs = [j]; try { O.finishJob(o, j, pw); } catch (e) { console.log('finishJob', e.message); throw e; } worst = Math.max(worst, car.rust.doors.r); assert.ok(car.rust.doors.r === 0 || car.rust.doors.r > 5, 'после заплатки ' + car.rust.doors.r); }
const pid = Object.keys(car.body).find(id => car.body[id].rust >= 0 && D.panels[id].zone); car.body[pid].rust = 9; const jd = { id: 9100, kind: 'body', key: 'derust', panel: pid, q: 90, sk: 'body', left: 0, h: 1, name: 'x', cost: 1, oem: 1, st: 'work', total: 1 };
O.finishJob(o, jd, pw); assert.equal(car.body[pid].rust, 0, 'панель очищена до нуля'); 
// рост с нуля: не появляется мелочь 0..5
car.rust.floor.r = 0; delete car.rust.floor.acc; let seen0 = false, bad = 0; for (let d = 0; d < 600; d++) { C.decay(car, 1, 1); const r = car.rust.floor.r; if (r === 0) seen0 = true; if (r > 0 && r <= 5) bad++; } assert.equal(bad, 0, 'рост с нуля не даёт значений 0..5'); assert.ok(car.rust.floor.r > 5, 'ржавчина со временем возвращается: ' + car.rust.floor.r);
console.log('Ржавчина ≤5% → 0 — OK (макс. остаток зональной заплатки:', worst.toFixed(1) + ')');
// старое сохранение: мелкая ржавчина округляется при загрузке
{ G.newGame('legacy', 77); const S2 = globalThis.WW.S; const o2 = O.arrive({ type: 'client', min: 500 }); const c2 = S2.cars[o2.car];
  c2.rust.sills.r = 1.5; c2.rust.floor.r = 4.9; c2.rust.doors.r = 5.5; c2.rust.doors.hi = 100; for (const id in c2.body) { c2.body[id].rust = 2; }
  const json = JSON.stringify(S2); assert.ok(G.load(json)); const c3 = globalThis.WW.S.cars[o2.car];
  assert.equal(c3.rust.sills.r, 0); assert.equal(c3.rust.floor.r, 0); assert.equal(c3.rust.doors.r, 5.5, 'выше 5% не трогаем'); for (const id in c3.body) assert.equal(c3.body[id].rust, 0);
  console.log('Загрузка сохранения: ржавчина ≤5% → 0 — OK'); }
