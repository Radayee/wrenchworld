// v6.8: красные новости реже и без повторов в круге + трофей; ворота не на проезжей части; люди обходят машины; такси для клиента
const assert = require('assert'); const WW = require('./load.js').load(); const { G, N, E, TR, D } = WW;
G.newGame('build94', 5, 'ind3'); const S = WW.S; S.set.tut = false;
// красные новости
{
  const RED = '⁣'; let total = 0, red = [], gaps = [], since = 0;
  const base = G.radio; G.radio = t => { total++; if (t.startsWith(RED)) { red.push(t); gaps.push(since); since = 0; } else since++; };
  for (let k = 0; k < 6000; k++) E.radioIdle();
  G.radio = base;
  const n = E.NEWS_ME.length;
  for (let i = 0; i + n <= red.length; i += n) assert.equal(new Set(red.slice(i, i + n)).size, n, 'внутри круга без повторов');
  const g = gaps.slice(1); assert.ok(g.every(x => x >= 14 && x <= 29), 'между красными 15–30 обычных: ' + Math.min(...g) + '…' + Math.max(...g));
  E.achievements(); assert.ok(!S.ach.faxall);
  E.receiveFax(0); E.receiveFax(0);
  assert.deepEqual(S.redNews.got, [0]);
  S.redNews = JSON.parse(JSON.stringify(S.redNews));
  for (let k = 0; k < 2 * n; k++) {
    S.redNews.left = 1; E.radioIdle(true);
    assert.ok(!S.radio[0].includes(E.NEWS_ME[0]));
  }
  E.NEWS_ME.forEach((_, i) => E.receiveFax(i));
  S.redNews.left = 1; E.radioIdle(true); assert.ok(!S.radio[0].startsWith(RED));
  E.achievements(); assert.ok(S.ach.faxall, 'все красные пришли — трофей');
  assert.ok(WW.V6.BUFF.faxall, 'у трофея есть бафф');
}
// ворота
assert.ok(D.MAP.spots.gate[1] < N.STREET, 'ворота на участке, не на улице');
// люди обходят машины
{
  const car = Object.values(S.cars).find(c => c.lot && c.slot && c.x != null); assert.ok(car);
  const m = D.models[car.model], ca = Math.cos(car.ang), sa = Math.sin(car.ang);
  const a = [car.x + ca * (m.L / 2 + 3), car.y + sa * (m.L / 2 + 3)], b = [car.x - ca * (m.L / 2 + 3), car.y - sa * (m.L / 2 + 3)];
  const p = N.path(a[0], a[1], b[0], b[1]);
  const inside = q => { const dx = q[0] - car.x, dy = q[1] - car.y, u = dx * ca + dy * sa, v = -dx * sa + dy * ca; return Math.abs(u) < m.L / 2 - .2 && Math.abs(v) < m.W / 2 - .2; };
  assert.ok(p.length > 1 && !p.some(inside), 'путь не проходит сквозь кузов');
}
// такси: клиент за машиной приезжает на такси
{
  const o = { id: 999, client: { arch: Object.keys(D.arch)[0], f: 0, name: 'Тест' }, stage: 'ready', clientHere: false, jobs: [] }; S.orders[999] = o;
  const n0 = S.veh.length; const ok = TR.taxiClient(o); assert.ok(ok, 'такси вызвано'); const v = S.veh[S.veh.length - 1];
  assert.equal(v.kind, 'taxi'); assert.equal(v.fare, 999); assert.ok(['caprio', 'meridian', 'sovereign', 'kay', 'valiance', 'devore'].includes(v.spec.model), 'американский седан');
  TR.taxiArrive(v); const w = G.visitorOf(999); assert.ok(w && w.pts && w.pts.length, 'клиент вышел и идёт к стойке');
  delete S.orders[999];
}
console.log('v68 ok');
