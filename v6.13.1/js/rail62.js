// WRENCHWORLD v6.2 — железная дорога на средней строке участков: рельсы, переезд (4×3, $5 000), снос всей дороги ($30 000),
// товарные поезда 0–3 в день, которые идут 30–60 мин, перекрывают переезд, гудят «как настоящие» и шумят на механиков. Здесь логика; рисование и кнопки — в railui62.js.
(function (WW) {
  'use strict';
  const U = WW.U, D = WW.D, G = WW.G, N = WW.N, P = WW.P, MAP = D.MAP;
  const S = () => WW.S, RL = WW.RL = {};

  D.build.crossing = { n: 'Железнодорожный переезд', i: '🚧', cost: 5000, w: 4, h: 3, g: 'Дороги и здание', d: 'Дорога 4×3 через рельсы: машины и люди переходят пути только здесь. Ставится только на рельсы. Пока идёт товарняк, переезд закрыт. Убрать всю железную дорогу целиком стоит $30 000.' };

  const WARN = 14;                         // клеток запаса до головы поезда: шлагбаум опускается заранее (~2 мин)
  const rail = () => { const m = S() && S().map; return m && m.rail && m.rail.on ? m.rail : null; };
  RL.rail = rail;
  RL.locomotiveLength = 16;
  RL.wagonLength = 12.8;
  RL.couplerGap = .6;
  RL.wagonCount = () => Math.ceil((N.W * 2 - RL.locomotiveLength) / (RL.wagonLength + RL.couplerGap));
  RL.length = () => RL.locomotiveLength + RL.wagonCount() * (RL.wagonLength + RL.couplerGap);

  // ---------- расписание ----------
  RL.plan = function () {
    const s = S(); s.trainPlan = []; s.train = null; if (!rail()) return;
    const r = U.r(), n = r < .2 ? 0 : r < .55 ? 1 : r < .85 ? 2 : 3, ts = [];
    for (let k = 0, guard = 0; k < n && guard < 40; guard++) { const t = U.ri(430, 1780); if (ts.every(q => Math.abs(q - t) >= 130)) { ts.push(t); k++; } }
    s.trainPlan = ts.sort((a, b) => a - b).map(t => ({ t, dur: U.ri(30, 60), dir: U.chance(.5) ? 1 : -1, done: false }));
  };
  WW.on('daystart', RL.plan);

  // положение поезда: front — x головы, [lo, hi] — занятый кусок пути
  RL.body = function () {
    const s = S(), tr = s && s.train; if (!tr) return null;
    const v = RL.length() / tr.dur, dist = (s.min - tr.t0) * v, L = RL.length(), W = N.W;
    const front = tr.dir < 0 ? W + 8 - dist : -8 + dist;
    return tr.dir < 0 ? { front, lo: front, hi: front + L, v, dir: -1 } : { front, lo: front - L, hi: front, v, dir: 1 };
  };
  RL.closedAt = function (xc) { const b = RL.body(); return !!b && xc >= b.lo - WARN && xc <= b.hi + 7; };
  RL.crossings = () => (rail() ? N.objs('crossing') : []);
  RL.closed = () => RL.crossings().some(o => RL.closedAt(o.x));
  RL.near = function () { const b = RL.body(); if (!b) return false; const g = (MAP.spots && MAP.spots.gate ? MAP.spots.gate[0] : N.W / 2); return b.hi >= g - 90 && b.lo <= g + 90; };
  RL.noisy = () => !!rail() && RL.near();

  let lastHorn = -1e9;
  RL.horn = function (force) {
    const now = performance.now(); if (!force && now - lastHorn < 11000) return; lastHorn = now;
    WW.emit('sound', 'rumble'); WW.emit('sound', 'horn');
  };

  RL.tick = function () {
    const s = S(); if (!s.map || !s.map.rail) return;
    if (!rail()) { s.train = null; return; }
    if (s.train) {
      const b = RL.body();
      if (s.min < s.train.t0 || (b.dir < 0 ? b.hi < -16 : b.lo > N.W + 16)) { s.train = null; }
    }
    if (!s.train && s.trainPlan) {
      const nx = s.trainPlan.find(q => !q.done && s.min >= q.t);
      if (nx) {
        nx.done = true; s.train = { t0: s.min, dur: nx.dur, dir: nx.dir, moodDone: false, hornAt: -1e9 };
        const cr = RL.crossings().length;
        G.toast('🚂 Товарный поезд идёт по путям, около ' + nx.dur + ' мин. ' + (cr ? 'Переезд закрыт, пока он проезжает.' : 'Шумит на весь двор.'), 'info');
      }
    }
    if (s.train) {
      const near = RL.near();
      if (near) {
        if (!s.train.moodDone) { s.train.moodDone = true; for (const p of s.pawns) if (!p.owner && p.state === 'work') P.think(p, 'train', 'Грохот и гудки поезда под окнами', -3, 1); }
        if (s.min - s.train.hornAt >= 5) { s.train.hornAt = s.min; RL.horn(!s.train.first); s.train.first = true; }
      }
    }
  };
  const baseStep = G.step; G.step = function () { const r = baseStep.apply(this, arguments), s = S(); if (s && (s.phase === 'day' || s.phase === 'night')) RL.tick(); return r; };

  // ---------- проезд: люди и машины ждут у закрытого переезда ----------
  const guard = o => { const q = N.rect(o); return [q[0] - .5, q[1] - 2.2, q[2] + .5, q[3] + 2.2]; };
  const inside = (g, x, y) => x >= g[0] && x <= g[2] && y >= g[1] && y <= g[3];
  RL.hold = function (x, y, nx, ny) {
    if (!rail() || !S().train) return false;
    for (const o of RL.crossings()) { if (!RL.closedAt(o.x)) continue; const g = guard(o); if (inside(g, nx, ny) && !inside(g, x, y)) return true; }
    return false;
  };
  const baseYield = G.yieldTo; G.yieldTo = function (o, dt, st) {
    if (o && S().train && o.ang != null) { const ax = o.x + Math.cos(o.ang) * 3.2, ay = o.y + Math.sin(o.ang) * 3.2; if (RL.hold(o.x, o.y, ax, ay)) return true; }
    return baseYield ? baseYield.apply(this, arguments) : false;
  };

})(globalThis.WW);
