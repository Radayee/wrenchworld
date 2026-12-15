// v6.2: у каждого дома своя настоящая машина; клиент приезжает на ней, дома пусто, пока она в сервисе.
const assert = require('node:assert/strict'); const WW = require('./load.js').load(); const { G, O, C, D, HS, N } = WW;
G.newGame('build94', 5, 'ind3'); const S = WW.S;
assert.ok(HS.count() >= 10, 'домов вдоль улицы: ' + HS.count());
let withCar = 0; for (let i = 0; i < HS.count(); i++) { const h = HS.spec(i); if (!h.none) { withCar++; assert.ok(D.models[h.model], 'настоящая модель'); assert.match(h.col, /^#[0-9a-f]{6}$/i, 'настоящий цвет из палитры'); assert.ok(h.year >= D.models[h.model].y[0] - 1 && h.year <= S.year - 1 || h.year <= D.models[h.model].y[1]); } }
assert.ok(withCar >= 5, 'у большинства домов есть машина');
const free0 = HS.free().length, seen = new Set(); let linked = 0;
for (let k = 0; k < 30 && linked < 4; k++) {
  S.min = 500; const before = Object.keys(S.orders).length; O.arrive({ type: "client", min: 500, outOfTown:false }); const o = Object.values(S.orders).find(q => !seen.has(q.id)); if (!o) continue; seen.add(o.id);
  const car = S.cars[o.car]; if (car.house == null) continue; linked++; const h = HS.spec(car.house);
  assert.equal(car.model, h.model, 'клиент приехал на модели своего дома'); assert.equal(car.color, h.col, 'тот же цвет'); assert.equal(car.year, h.year, 'тот же год'); assert.ok(HS.away(car.house), 'пока машина в сервисе, у дома пусто');
}
assert.ok(linked >= 1, 'клиенты берут машины у домов: ' + linked); assert.ok(HS.free().length <= free0 - linked, 'свободных домов стало меньше');
const one = Object.values(S.cars).find(c => c.house != null), hi = one.house; delete S.cars[one.id]; assert.ok(!HS.away(hi), 'уехала насовсем — машина снова у дома');
console.log('Дома и машины клиентов — OK (домов ' + HS.count() + ', с машиной ' + withCar + ', привязано клиентов ' + linked + ')');
