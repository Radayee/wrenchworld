// v5.3: зона выгрузки. Фургон разгружается в зоне, иначе во дворе под открытым небом, иначе у въезда; сквозь стены и в здания не ездит.
const path = require('path'), assert = require('assert');
for (const f of ['util', 'data', 'data2', 'data6', 'map', 'car', 'sim', 'pawns', 'orders', 'market', 'events', 'race', 'waste', 'body', 'city']) require(path.join(__dirname, '..', 'js', f + '.js'));
const { G, N, D, U } = globalThis.WW, MAP = D.MAP;
const onRoad = (x, y) => N.isRoad(Math.floor(x), Math.floor(y));
const toasts = []; const _t = G.toast; G.toast = (...a) => { toasts.push(a[0]); return _t(...a); };
function check(label, expect) {
  const S = globalThis.WW.S, before = S.veh.length, d = N.dropPoint();
  assert.equal(d[2], expect, label + ': тип точки выгрузки ' + d[2] + ' вместо ' + expect);
  if (d[2] !== 'street') assert.ok(!S.map.roof[Math.floor(d[1]) * N.W + Math.floor(d[0])] || d[2] === 'dock', label + ': выгрузка без зоны не должна быть под крышей');
  const v = G.van([], 'store'); assert.equal(S.veh.length, before + 1);
  for (const p of v.pts) assert.ok(p[0] < 0 || p[0] > N.W || onRoad(p[0], p[1]) || Math.abs(p[1] - MAP.roadY) < 1.6, label + ': точка маршрута не на дороге ' + p.map(n => n.toFixed(1)));
  S.veh.pop(); return d;
}
for (const st of ['gas', 'home', 'depot', 'barn']) {
  G.newGame('legacy', 11, st); const S = globalThis.WW.S;
  const rm = N.rooms().filter(r => r.t === 'dock');
  assert.equal(rm.length, 1, st + ': стартовая зона выгрузки есть'); assert.ok(rm[0].ok, st + ': зона выгрузки рабочая: ' + rm[0].miss.join(', '));
  check(st + ' с зоной', 'dock');
  // убрали зону — фургон встаёт во дворе под открытым небом
  for (const i of rm[0].tiles) delete S.map.zone[i]; N.sync();
  const d = check(st + ' без зоны', 'yard'); assert.ok(!N.indoor(d[0], d[1]), st + ': двор, а не здание');
}
// зона на крыше/в стене/на месте под машину считается нерабочей
{ G.newGame('legacy', 12, 'gas'); const S = globalThis.WW.S; for (const k in S.map.zone) if (S.map.zone[k] === 'dock') delete S.map.zone[k];
  for (let x = 5; x <= 8; x++) S.map.zone[13 * N.W + x] = 'dock'; for (let x = 5; x <= 8; x++) S.map.zone[3 * N.W + x] = 'dock'; N.sync();
  const dk = N.rooms().filter(r => r.t === 'dock'); assert.ok(dk.length === 2 && dk.filter(r => r.ok).length === 1, 'одна зона рабочая, вторая внутри склада нет: ' + JSON.stringify(dk.map(r => [r.ok, r.miss]))); }
// двор наглухо отрезан стеной от улицы: сквозь неё не едем, разгружаемся у въезда и говорим об этом
{ G.newGame('legacy', 13, 'gas'); const S = globalThis.WW.S; for (let x = 0; x < N.W; x++) S.map.walls[24 * N.W + x] = 1; N.sync();
  const d = check('двор отрезан', 'street'); assert.ok(d[1] > N.STREET, 'у въезда на улице');
  toasts.length = 0; S.dockHint = null; G.van([{ item: { id: 99, node: 'brakes' } }], 'store'); assert.ok(toasts.some(t => /Зону выгрузки/.test(t)), 'подсказка про зону выгрузки'); }
console.log('Зона выгрузки: 4 участка с зоной и без, нерабочая зона, отрезанный двор — OK');
