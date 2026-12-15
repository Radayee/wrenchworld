// v6.2: железная дорога: расписание поездов, закрытие переезда, шум, снос за $30 000.
const assert = require('node:assert/strict'); const WW = require('./load.js').load(); const { G, N, RL, U, P } = WW;
G.newGame('build94', 5, 'ind3'); const S = WW.S; S.phase = 'day';
const sounds = []; WW.on('sound', n => sounds.push(n));
assert.ok(S.map.rail && S.map.rail.on, 'на карте есть железная дорога');
// 1) расписание: от 0 до 3 поездов в день, 30–60 мин, не чаще чем раз в ~2 часа
const hist = [0, 0, 0, 0];
for (let d = 0; d < 400; d++) { RL.plan(); const p = S.trainPlan; hist[p.length]++; for (const t of p) assert.ok(t.dur >= 30 && t.dur <= 60, 'поезд идёт 30–60 мин'); for (let i = 1; i < p.length; i++) assert.ok(p[i].t - p[i - 1].t >= 130, 'интервал между поездами'); }
assert.ok(hist[0] === 0 && hist[1] > 0 && hist[2] > 0 && hist[3] > 0 && hist.length === 4, 'v6.3: поезда ходят каждый день, 1–3: ' + hist);
// 2) поезд едет, перекрывает переезд на всё время и отпускает после
const cr = N.objs('crossing'); assert.equal(cr.length, 0, 'переезда по умолчанию нет'); RL.plan(); S.trainPlan = [{ t: 600, dur: 40, dir: -1, done: false }];
const tryBuild = () => { const m = S.map, r = m.rail, x = Math.round(WW.D.MAP.spots.gate[0]) - 2; return N.canPlace ? N.canPlace('crossing', x, r.y - 0, 0) : null; };
S.min = 590; RL.tick(); assert.ok(!S.train, 'до расписания поезда нет'); assert.ok(!RL.closed());
S.min = 600; RL.tick(); assert.ok(S.train, 'поезд пришёл по расписанию'); const hornsAtStart = sounds.filter(s => s === 'horn').length; assert.ok(hornsAtStart >= 0);
// ставим переезд вручную, чтобы проверить закрытие
S.map.plots.own.push(4); const x0 = 70, y0 = S.map.rail.y - 0; S.map.objs.push({ id: 9001, t: 'crossing', x: x0, y: y0, r: 0, w: 4, h: 3 });
let closedMin = 0, openedAfter = false, seenOpenBefore = false; S.train = null; S.trainPlan = [{ t: 600, dur: 40, dir: -1, done: false }];
for (let m = 598; m < 760; m++) { S.min = m; RL.tick(); const c = RL.closedAt(x0 + 2); if (S.train && c) closedMin++; if (!S.train && m > 600 && !c) openedAfter = true; if (m < 600 && !c) seenOpenBefore = true; }
assert.ok(closedMin >= 40 && closedMin <= 80, 'переезд закрыт всё время проезда (и чуть заранее/после): ' + closedMin + ' мин'); assert.ok(openedAfter && seenOpenBefore, 'до поезда и после переезд открыт');
// 2б) у закрытого переезда ждут: заход в зону запрещён, пока идёт поезд, и разрешён после
{ S.train = null; S.trainPlan = [{ t: 600, dur: 40, dir: -1, done: false }]; S.min = 600; RL.tick(); S.min = 625; RL.tick(); const o = S.map.objs.find(q => q.t === 'crossing'), q = N.rect(o);
  assert.ok(RL.hold(q[0] + 2, q[1] - 5, q[0] + 2, q[1] - 1), 'машина/человек ждёт перед переездом'); assert.ok(!RL.hold(q[0] + 2, q[1] - 1, q[0] + 2, q[1] + 1), 'кто уже внутри — выезжает');
  S.train = null; assert.ok(!RL.hold(q[0] + 2, q[1] - 5, q[0] + 2, q[1] - 1), 'поезда нет — едем'); }
// 3) шум: механик получает мысль про грохот, гудки идут, но не каждую секунду
sounds.length = 0; S.train = null; S.trainPlan = [{ t: 700, dur: 60, dir: 1, done: false }];
const w = S.pawns.find(p => !p.owner); if (w) w.state = 'work';
for (let m = 698; m < 790; m++) { S.min = m; RL.tick(); }
assert.ok(sounds.includes('horn') && sounds.includes('rumble'), 'гудок и грохот есть'); assert.ok(sounds.filter(s => s === 'horn').length <= 4, 'гудит не без конца: ' + sounds.filter(s => s === 'horn').length);
// 4) снос дороги: $30 000, поезда и шум пропадают
S.money = 20000; assert.ok(N.removeRail(), 'денег не хватает'); assert.ok(S.map.rail.on);
S.money = 40000; assert.ok(!N.removeRail(), 'снос прошёл'); assert.equal(S.money, 10000); assert.ok(!S.map.rail.on, 'рельсов нет');
S.train = { t0: 1, dur: 40, dir: 1 }; RL.tick(); assert.ok(!S.train, 'поезда исчезли'); assert.ok(!RL.noisy(), 'шума нет'); assert.equal(N.objs('crossing').length, 0, 'переезд убран вместе с дорогой');
console.log('Железная дорога — OK (распределение поездов в день 0/1/2/3 (0 не бывает):', hist.join('/') + ')');

// Compare the light coordinates to the actual scene renderer's last wagon.
G.newGame('build94', 5, 'ind3');
const scene = WW.S;
scene.map.plots = null;  // Skip scenery unrelated to the railway.
WW.R = {};
require('../js/railui62.js');
require('../js/scene63.js');
scene.min = 1260;
for (const dir of [-1, 1]) {
  const viewX = N.W / 2, speed = RL.length() / 45;
  const travelled = dir < 0 ? N.W + 8 + RL.length() - viewX : viewX + 8 + RL.length();
  scene.train = { dir, dur: 45, t0: scene.min - travelled / speed };

  let last, centre, scale = 1;
  let arc;
  const red = [];
  const noop = () => {};
  const gradient = () => ({ addColorStop: noop });
  const ctx = new Proxy({
    translate(x) { centre = x; scale = 1; },
    scale(x) { scale = x; },
    fillRect(x, y, w, h) {
      if (h === 2.5 && this.fillStyle === 'rgba(0,0,0,.3)') last = { rear: centre + scale * w / 2, w };
    },
    beginPath() { arc = null; },
    arc(x, y, r) { arc = { x, y, r }; },
    fill() { if (arc && this.fillStyle === 'rgba(255,40,25,1)') red.push(arc); },
    createLinearGradient: gradient,
    createRadialGradient: gradient
  }, { get: (target, key) => target[key] ?? noop });

  WW.R.afterWorld(ctx, scene);
  assert.ok(last, 'последний вагон виден в середине карты');
  WW.R.trainGlowTop(ctx, scene, (x, y) => [x, y], 1);
  assert.equal(red.length, 2, 'оба красных фонаря отрисованы');
  for (const lamp of red) {
    const inset = (lamp.x - last.rear) * dir;
    assert.ok(inset >= 0 && inset < .5, 'фонарь на заднем торце, направление ' + dir + ', отступ ' + inset);
  }
  assert.ok(red[0].y < red[1].y, 'фонари по обеим сторонам торца');
  assert.equal(WW.R.trainLights(scene).at(-1)[0], red[0].x, 'ореол совпадает с фонарями');
}
