// WRENCHWORLD v6.3 — улица: одностороннее движение справа налево, две полосы по 3 клетки.
// Фоновый поток (стоит на месте по времени игры, в сейв не пишется) объезжает препятствия: очередь клиентов, наши машины, соседей.
// Соседи живут: выходят из дома, идут к машине, садятся с водительской стороны, ждут просвета, выезжают передом или задом,
// возвращаются из тумана и паркуются (тоже передом или задом), уходят в дом под крышу. Пока машина дома у клиента в сервисе — подъезд пуст.
(function (WW) {
  'use strict';
  const U = WW.U, D = WW.D, R = WW.R, N = WW.N, TR = WW.TR, HS = WW.HS;
  if (!R || !TR || !HS) return;
  const V = 8, PER = 5.2, VW = 5;                         // скорость потока (клеток в игровую минуту), средний интервал, шаг пешехода
  const hash = (a, b) => { let h = (a * 374761393 + b * 668265263) | 0; h = (h ^ (h >>> 13)) * 1274126177 | 0; return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
  const RUST0 = { farch: { r: 0 }, rarch: { r: 0 }, sills: { r: 0 }, floor: { r: 0 }, frame: { r: 0 }, doors: { r: 0 } };
  const laneY = L => N.STREET + 1.5 + L * 3;             // 0 — правая (у участков), 1 — левая (у домов)
  const onStreet = y => y > N.STREET - .3 && y < N.STREET + (N.SW || 6) + .3;
  const laneOf = y => y < N.STREET + 3 ? 0 : 1;
  const night = S => { const t = ((S.min % 1440) + 1440) % 1440; return t < 330 || t > 1320; };
  const daytime = S => { const t = ((S.min % 1440) + 1440) % 1440; return t > 390 && t < 1290; };

  // ---------- препятствия для потока ----------
  let obst = [];
  function collect(S) {
    obst = [];
    (S.street || []).forEach((q, i) => { const p = TR.streetPos(i); obst.push({ x: p[0], lane: 0 }); });
    for (const v of S.veh) if (onStreet(v.y)) obst.push({ x: v.x, lane: laneOf(v.y) });
    for (const id in S.cars) { const c = S.cars[id]; if (c.lot && c.mv && onStreet(c.y)) obst.push({ x: c.x, lane: laneOf(c.y) }); }
    for (const l of S.leave || []) obst.push({ x: l.x, lane: laneOf(l.y) });
    for (const i in nb) { const n = nb[i]; if (n.cx != null && n.moving && onStreet(n.cy)) obst.push({ x: n.cx, lane: laneOf(n.cy) }); }
  }
  const blocked = (x, L) => obst.some(o => o.lane === L && o.x < x + 3.5 && o.x > x - 14);

  // ---------- фоновый поток ----------
  const ease = new Map(); let ambNow = [], tPrev = performance.now();
  function ambient(c, S, dtR) {
    const W = N.W, t = TR.abs(), T = (W + 30) / V, dense = night(S) ? .28 : .9, out = [];
    for (let j = Math.floor((t - T) / PER) - 1; j <= Math.floor(t / PER); j++) {
      const ts = j * PER + hash(1, j) * (PER - 1.5); if (t < ts || t > ts + T) continue;
      if (hash(6, j) > dense) continue;
      const x = W + 14 - V * (t - ts), sp = R.fakeCar('amb' + j, S.year);
      const pref = hash(10, j) < .55 ? 0 : 1; let L = pref; if (blocked(x, L)) L = blocked(x, 1 - L) ? L : 1 - L;
      const key = j, e = ease.get(key) || { y: laneY(L), seen: 0 }; e.y += (laneY(L) - e.y) * Math.min(1, dtR * 2.4); e.seen = t; ease.set(key, e);
      out.push({ x, y: e.y, sp });
    }
    if (ease.size > 200) for (const [k, e] of ease) if (t - e.seen > 30) ease.delete(k);
    ambNow = out;
    for (const a of out) { R.drawFake(c, a.sp, a.x, a.y, Math.PI); if (night(S)) lights(c, a.x, a.y, Math.PI, a.sp); }
  }
  function lights(c, x, y, ang, sp) {
    const m = D.models[sp.model], hl = m ? m.L / 2 : 2.2; c.save(); c.translate(x, y); c.rotate(ang);
    c.fillStyle = 'rgba(255,240,180,.22)'; c.beginPath(); c.moveTo(hl, -.6); c.lineTo(hl + 6, -1.8); c.lineTo(hl + 6, 1.8); c.lineTo(hl, .6); c.fill();
    c.fillStyle = 'rgba(255,60,40,.8)'; c.fillRect(-hl - .05, -.7, .12, .3); c.fillRect(-hl - .05, .4, .12, .3); c.restore();
  }
  R.streetLights = () => ambNow;

  // ---------- уехавшие из очереди ----------
  function leavers(c, S, t) {
    if (!S.leave) return;
    for (let k = S.leave.length - 1; k >= 0; k--) {
      const l = S.leave[k], d = V * Math.max(0, t - l.t0); l.x = l.x0 != null ? l.x0 - d : (l.x0 = l.x); if (l.y0 == null) l.y0 = l.y;
      l.y = l.y0 + (laneY(1) - l.y0) * Math.min(1, d / 7);
      if (l.x < -16) { S.leave.splice(k, 1); continue; }
      const car = l.spec.key ? R.fakeCar(l.spec.key, S.year) : Object.assign({ detail: .6, rust: RUST0 }, l.spec);
      R.drawFake(c, car, l.x, l.y, Math.PI + (l.y < laneY(1) - .1 ? -.12 : 0));
    }
  }

  // ---------- соседи ----------
  const nb = {}; R.nb63 = nb;
  const bez = (a, b, c2, u) => [(1 - u) * (1 - u) * a[0] + 2 * (1 - u) * u * b[0] + u * u * c2[0], (1 - u) * (1 - u) * a[1] + 2 * (1 - u) * u * b[1] + u * u * c2[1]];
  const bezD = (a, b, c2, u) => [2 * (1 - u) * (b[0] - a[0]) + 2 * u * (c2[0] - b[0]), 2 * (1 - u) * (b[1] - a[1]) + 2 * u * (c2[1] - b[1])];
  function driver(L, sp) { const m = D.models[sp.model], hw = m ? m.W / 2 : .9, f = [Math.cos(L.carA), Math.sin(L.carA)], left = [f[1], -f[0]]; return [L.carX + left[0] * (hw + .45) + f[0] * .3, L.carY + left[1] * (hw + .45) + f[1] * .3]; }
  function gapFree(x) { if (obst.some(o => o.lane === 1 && o.x > x - 5 && o.x < x + 8)) return false; return !ambNow.some(a => Math.abs(a.y - laneY(1)) < 1.5 && a.x > x - 4 && a.x < x + 26); }
  HS.prefer = i => !!(nb[i] && nb[i].st === 'away');
  function state(i, t) {
    let n = nb[i]; const h = HS.spec(i);
    if (!n) { const r = hash(i, 41); n = nb[i] = r < .3 ? { st: 'away', ret: t + 20 + hash(i, 42) * 300 } : { st: 'home', next: t + 15 + hash(i, 43) * 420 }; }
    if (!h || h.none) return null;
    const client = HS.away(i) || h.q;
    if (client && n.st !== 'client') { nb[i] = n = { st: 'client' }; }
    else if (!client && n.st === 'client') { nb[i] = n = { st: 'back', t0: t }; }
    return n;
  }
  function step(i, n, L, t, S) {
    const h = HS.spec(i), sp = { model: h.model, year: h.year, color: h.col, seed: h.seed, detail: .6, rust: RUST0 }, nose = L.carA < 0, y1 = laneY(1);
    n.cx = null; n.moving = false; n.px = null;
    if (n.st === 'home') { if (t >= n.next && daytime(S)) { n.st = 'out'; n.t0 = t; } }
    if (n.st === 'out') {   // из двери к водительской двери
      const a = [L.doorX, L.doorY + .1], b = driver(L, sp), d = U.dist(a[0], a[1], b[0], b[1]), u = Math.min(1, (t - n.t0) * VW / Math.max(.1, d));
      n.px = [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, Math.atan2(b[1] - a[1], b[0] - a[0])]; if (u >= 1) { n.st = 'sit'; n.t0 = t; n.px = null; }
    }
    if (n.st === 'sit' && t - n.t0 > 1.2) n.st = 'wait';
    if (n.st === 'wait' && gapFree(L.carX)) { n.st = 'pull'; n.t0 = t; }
    if (n.st === 'pull') {   // передом или задом на левую полосу
      const P0 = [L.carX, L.carY], P1 = [L.carX, y1], P2 = nose ? [L.carX - 5, y1] : [L.carX + 4.5, y1], u = Math.min(1, (t - n.t0) / 1.6), p = bez(P0, P1, P2, u), dv = bezD(P0, P1, P2, u);
      n.cx = p[0]; n.cy = p[1]; n.ca = Math.atan2(dv[1], dv[0]) + (nose ? 0 : Math.PI); n.moving = true;
      if (u >= 1) { n.st = 'drive'; n.t0 = t; n.x0 = P2[0]; }
    }
    if (n.st === 'drive') { n.cx = n.x0 - V * (t - n.t0); n.cy = y1; n.ca = Math.PI; n.moving = true; if (n.cx < -16) { n.st = 'away'; n.ret = t + 40 + hash(i, Math.floor(t)) * 360; } }
    if (n.st === 'away' && t >= n.ret && daytime(S)) { n.st = 'back'; n.t0 = t; }
    if (n.st === 'back') {   // из тумана справа к своему подъезду
      const stopX = nose ? L.carX - 5 : L.carX + 5, x = N.W + 16 - V * (t - n.t0);
      n.cx = Math.max(stopX, x); n.cy = y1; n.ca = Math.PI; n.moving = true; if (x <= stopX) { n.st = 'park'; n.t0 = t; }
    }
    if (n.st === 'park') {   // носом к дому — передом; носом к улице — проехал мимо и сдаёт задом
      const P0 = nose ? [L.carX - 5, y1] : [L.carX + 5, y1], P1 = [L.carX, y1], P2 = [L.carX, L.carY], u = Math.min(1, (t - n.t0) / 1.8), p = bez(P0, P1, P2, u), dv = bezD(P0, P1, P2, u);
      n.cx = p[0]; n.cy = p[1]; n.ca = Math.atan2(dv[1], dv[0]) + (nose ? Math.PI : 0); n.moving = true; if (u >= 1) { n.st = 'in'; n.t0 = t; n.cx = null; n.moving = false; }
    }
    if (n.st === 'in') {   // от машины в дом
      const a = driver(L, sp), b = [L.doorX, L.doorY + .1], d = U.dist(a[0], a[1], b[0], b[1]), u = Math.min(1, Math.max(0, t - n.t0 - .6) * VW / Math.max(.1, d));
      n.px = [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, Math.atan2(b[1] - a[1], b[0] - a[0])]; if (u >= 1) { n.st = 'home'; n.next = t + 120 + hash(i, Math.floor(t) + 1) * 600; n.px = null; }
    }
    n.sp = sp;
  }
  R.nbParked = i => { const n = nb[i]; return !!n && ['home', 'out', 'sit', 'wait', 'in'].includes(n.st); };
  R.nbUnder = function (c, S, i, L) {
    const n = nb[i]; if (!n || !n.px) return;
    const p = n.px; R.person(c, p[0], p[1], p[2], ['#3f6b8a', '#8a4a3a', '#5a6b3a', '#6b5a8a', '#8a7a3a'][i % 5], { skin: i % 8, hair: (i * 3) % 10, f: i % 3 === 0, hat: 9 }, { walk: true });
  };
  function neighbors(c, S, t) {
    for (let i = 0; i < HS.count(); i++) { const n = state(i, t); if (!n) continue; step(i, n, R.houseLayout(i), t, S); }
    for (const i in nb) { const n = nb[i]; if (n.cx == null) continue; R.drawFake(c, n.sp, n.cx, n.cy, n.ca); if (night(S)) lights(c, n.cx, n.cy, n.ca, n.sp); }
  }

  const base = R.afterWorld;
  R.afterWorld = function (c, S) {
    if (base) base.apply(this, arguments);
    if (!S.map || !S.map.plots || (N.SW || 4) < 6) return;
    const now = performance.now(), dtR = Math.min(.25, (now - tPrev) / 1000); tPrev = now;
    const t = TR.abs(); collect(S);
    neighbors(c, S, t); leavers(c, S, t); ambient(c, S, dtR);
  };
})(globalThis.WW);
