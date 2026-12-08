// WRENCHWORLD v6.3 — улица: одностороннее движение справа налево, две полосы по 3 клетки.
// Фоновый поток (стоит на месте по времени игры, в сейв не пишется) объезжает препятствия: очередь клиентов, наши машины, соседей.
// Соседи живут: выходят из дома, идут к машине, садятся с водительской стороны, ждут просвета, выезжают передом или задом,
// возвращаются из тумана и паркуются (тоже передом или задом), уходят в дом под крышу. Пока машина дома у клиента в сервисе — подъезд пуст.
(function (WW) {
  'use strict';
  const U = WW.U, D = WW.D, R = WW.R, N = WW.N, TR = WW.TR, HS = WW.HS;
  if (!R || !TR || !HS) return;
  const V = 8, VW = 5;                         // скорость потока (клеток в игровую минуту), средний интервал, шаг пешехода
  const hash = (a, b) => { let h = (a * 374761393 + b * 668265263) | 0; h = (h ^ (h >>> 13)) * 1274126177 | 0; return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
  const RUST0 = { farch: { r: 0 }, rarch: { r: 0 }, sills: { r: 0 }, floor: { r: 0 }, frame: { r: 0 }, doors: { r: 0 } };
  const laneY = L => N.STREET + 1.5 + L * 3;             // 0 — правая (у участков), 1 — левая (у домов)
  const onStreet = y => y > N.STREET - .3 && y < N.STREET + (N.SW || 6) + .3;
  const laneOf = y => y < N.STREET + 3 ? 0 : 1;
  const night = S => { const t = ((S.min % 1440) + 1440) % 1440; return t < 330 || t > 1320; };
  const lit = S => WW.TM && WW.TM.lit ? WW.TM.lit(S.min) : night(S);   // фары включают с сумерками
  const daytime = S => { const t = ((S.min % 1440) + 1440) % 1440; return t > 390 && t < 1290; };

  // ---------- препятствия для потока ----------
  let obst = [];
  function collect(S) {
    obst = [];
    (S.street || []).forEach((q, i) => { const p = TR.streetPos(i); obst.push({ x: q.px != null ? q.px : p[0], lane: 0, q: 1 }); });
    (S.vq || []).forEach((q, i) => { const p = TR.streetPos((S.street || []).length + i); obst.push({ x: q.px != null ? q.px : p[0], lane: 0, q: 1 }); });
    for (const v of S.veh) if (onStreet(v.y)) obst.push({ x: v.x, lane: laneOf(v.y) });
    for (const id in S.cars) { const c = S.cars[id]; if (c.lot && c.mv && onStreet(c.y)) obst.push({ x: c.x, lane: laneOf(c.y) }); }
    for (const l of S.leave || []) obst.push({ x: l.x, lane: laneOf(l.y) });
    for (const i in nb) { const n = nb[i]; if (n.cx != null && n.moving && onStreet(n.cy)) obst.push({ x: n.cx, lane: laneOf(n.cy) }); }
  }
  
  const blocked = (x, L) => obst.some(o => o.lane === L && o.x < x + 3.5 && o.x > x - 14);

  // ---------- фоновый поток (v6.4): у каждой машины своя скорость, дистанция и перестроение поворотом ----------
  // плотность — настройка игрока S.set.traffic (0 — пусто, 0.4 — мало, 1 — обычно, 1.8 — много)
  let amb = [], ambNow = [], tLast = null, nid = 1, tPrev = performance.now();
  const yrs = S => S.year;
  function mkAgent(S, lane) {
    const id = nid++, r = U.mk(id * 7717 + (S.day || 0) * 131), roll = r();
    const kind = roll < .03 ? 'wreck' : roll < .11 ? 'rusty' : roll < .18 ? 'dent' : 'ok';
    let base = R.fakeCar('amb' + id + ':' + S.day, yrs(S)), sp = Object.assign({}, base, { rust: RUST0 });
    if (kind === 'wreck') { const old = R.fakeCar('wr' + id + ':' + S.day, Math.max(1950, yrs(S) - 11 - Math.floor(r() * 8))); sp = Object.assign({}, old, { year: Math.min(old.year, yrs(S) - 11) }); }
    if (kind === 'rusty' || kind === 'wreck') { const k = kind === 'wreck' ? 85 : 45 + r() * 30; sp.rust = { farch: { r: k }, rarch: { r: k + 5 }, sills: { r: k }, floor: { r: k * .6 }, frame: { r: k * .4 }, doors: { r: k } }; sp.detail = .15; }
    if (kind === 'dent' || kind === 'wreck') { const cols = ['#8a8d90', '#6b6f73', '#a8392e', '#2f5d8f', '#c9b79c', '#3f6b3a'], b = {}; for (const pid of ['fl', 'fr', 'dfl', 'dfr', 'hood', 'rl', 'rr', 'trunk']) if (r() < (kind === 'wreck' ? .6 : .25)) b[pid] = { color: r() < .5 ? sp.color : cols[Math.floor(r() * cols.length)], dent: .4 + r() * .6 }; sp.body = b; }
    const hlOff = r() < (kind === 'wreck' ? .6 : kind === 'ok' ? .05 : .15) ? (r() < .5 ? 'l' : 'r') : null, tlOff = r() < (kind === 'wreck' ? .5 : .06) ? (r() < .5 ? 'l' : 'r') : null;
    const vmax = (kind === 'wreck' ? .6 : .9 + r() * .25) * V;
    return { id, x: N.W + 16, y: laneY(lane), lane, tl: lane, v: vmax, vmax, sp, kind, hlOff, tlOff, ang: Math.PI, psi: 0 };
  }
  const occ = (L, x0, x1, self) => amb.some(o => o !== self && Math.abs(o.y - laneY(L)) < 1.6 && o.x > x0 && o.x < x1) || obst.some(o => o.lane === L && o.x > x0 && o.x < x1);
  // что стоит прямо впереди по ходу, с учётом бокового смещения: другая машина потока или очередь (кузова не пересекаются, пока не разошлись по боку)
  const physAhead = a => { let g = 1e9; for (const o of amb) if (o !== a && o.x < a.x + 1 && Math.abs(o.y - a.y) < 1.9) g = Math.min(g, a.x - o.x - 5); for (const o of obst) if (o.x < a.x + 1 && Math.abs(laneY(o.lane) - a.y) < 1.9) g = Math.min(g, a.x - o.x - 5); return g; };
  function leaderGap(a, L) { let g = 1e9; for (const o of amb) if (o !== a && Math.abs(o.y - laneY(L)) < 1.7 && o.x < a.x) g = Math.min(g, a.x - o.x - 5); for (const o of obst) if (o.lane === L && o.x < a.x + 2) g = Math.min(g, a.x - o.x - 5); return g; }
  function ambient(c, S, dtR) {
    const t = TR.abs(); let gdt = tLast == null ? 0 : t - tLast; tLast = t; if (gdt < 0 || gdt > 30) { amb = []; gdt = 0; }
    const dens = (S.set && S.set.traffic != null ? +S.set.traffic : 1) * (night(S) ? .3 : 1);
    // появление из тумана справа
    if (!amb.length && gdt === 0 && dens > 0) for (let k = 0; k < Math.round(dens * 7); k++) { const a = mkAgent(S, k % 2); a.x = -10 + Math.random() * (N.W + 20); if (!occ(a.lane, a.x - 9, a.x + 9)) amb.push(a); }   // улица не пустая с первой секунды
    for (let L = 0; L < 2; L++) if (dens > 0 && Math.random() < gdt * dens * .2 && !occ(L, N.W + 2, N.W + 30)) amb.push(mkAgent(S, L));
    for (const a of amb) {
      const pg = physAhead(a), gap = Math.min(leaderGap(a, a.tl), pg); let vd = a.vmax;
      // v6.6: застрявшая за очередью (стоит >10 игровых минут за машиной с поворотником) чуть сдаёт назад, перестраивается и уезжает
      const og = pg;
      if (!a.evade) { a.stuck = a.v < .5 && og < 6 ? (a.stuck || 0) + gdt : 0; if (a.stuck > 10) { a.stuck = 0; a.evade = { ph: 'back', t: 0 }; } } else { a.evade.t += gdt; if (a.evade.ph === 'go' && a.evade.t > 12) { a.tl = a.lane; a.evade = null; } }
      let backing = false;
      if (a.evade) {
        const o = 1 - a.lane;
        if (a.evade.ph === 'back') {
          const rearFree = !amb.some(z => z !== a && Math.abs(z.y - a.y) < 1.9 && z.x > a.x && z.x < a.x + 6.2) && !obst.some(z => Math.abs(laneY(z.lane) - a.y) < 1.9 && z.x > a.x && z.x < a.x + 6.2);
          if (og < 12.5 && rearFree) { backing = true; a.x += 3 * gdt; a.v = 0; } else a.evade.ph = 'out';
        }
        if (a.evade.ph === 'out' && !backing && !occ(o, a.x - 8, a.x + 10, a)) { a.tl = o; a.evade.ph = 'go'; }
        if (a.evade.ph === 'go' && a.lane === a.tl) a.evade = null;
      }
      if (backing) { a.ang = Math.PI; continue; }
      if (a.evade && a.evade.ph !== 'go') { a.v = 0; a.ang = Math.PI; continue; }
      if (gap < 16) vd = Math.max(0, Math.min(vd, (gap - 2) / 10 * a.vmax));
      // впереди медленно или стоят — перестроиться заранее, если в соседней полосе свободно спереди и сзади
      if (a.tl === a.lane && gap < 26 && gap < 1e8) { const o = 1 - a.lane; if (!occ(o, a.x - 18, a.x + 12, a)) a.tl = o; }
      a.v += U.clamp(vd - a.v, -gdt * 30, gdt * 12);
      // руль: машина едет туда, куда смотрит нос. psi — угол носа к оси улицы (+ = к левой полосе, вниз по экрану);
      // кривизна ограничена (угол меняется не быстрее 0.1 рад на клетку пути), поэтому «бочком» ехать не может
      const ty = laneY(a.tl), err = ty - a.y, dx = a.v * gdt, psi0 = a.psi || 0;
      const lim = a.evade ? .45 : .3, curv = a.evade ? .15 : .1, want = U.clamp(err * .35, -lim, lim), dp = U.clamp(want - psi0, -dx * curv, dx * curv), psi = psi0 + dp;
      a.x -= dx * Math.cos(psi); const dy = dx * Math.sin(psi);
      a.y += Math.abs(dy) > Math.abs(err) ? err : dy; a.psi = psi;
      if (Math.abs(ty - a.y) < .04 && Math.abs(psi) < .06) { a.y = ty; a.psi = 0; a.lane = a.tl; }
      a.ang = Math.PI - (a.psi || 0);
    }
    amb = amb.filter(a => a.x > -18);
    ambNow = amb; R.amb64 = () => ambNow;
    const T = performance.now() / 1000;
    for (const a of amb) {
      let x = a.x, y = a.y, an = a.ang;
      if (a.kind === 'wreck') { x += Math.sin(T * 47 + a.id) * .05; y += Math.cos(T * 39 + a.id) * .06; an += Math.sin(T * 31) * .02; if (Math.random() < .35 && R.spawn) R.spawn({ t: 'smoke', x: a.x - 1.6, y: a.y + (Math.random() - .5) * .6, vx: (Math.random() - .5) * .5, vy: -.6, life: 1.2, col: '#f2f2f2', r: .3 }); }
      R.drawFake(c, a.sp, x, y, an);
      if (lit(S)) R.carLights(c, x, y, an, a.sp, { hl: a.hlOff, tl: a.tlOff });
    }
  }
  // фары и фонари: горящие — конус света и красные фонари; разбитая сторона не горит
  R.carLights = function (c, x, y, ang, sp, off) {
    const m = D.models[sp.model], hl = m ? m.L / 2 : 2.2, hw = m ? m.W / 2 : .9; off = off || {};
    c.save(); c.translate(x, y); c.rotate(ang); c.globalCompositeOperation = 'lighter';
    for (const s of [-1, 1]) {
      const side = s < 0 ? 'l' : 'r', yy = s * (hw - .35);
      if (off.hl !== side && off.hl !== 'both') { const g = c.createLinearGradient(hl, 0, hl + 7, 0); g.addColorStop(0, 'rgba(255,240,190,.5)'); g.addColorStop(1, 'rgba(255,240,190,0)'); c.fillStyle = g; c.beginPath(); c.moveTo(hl, yy - .25); c.lineTo(hl + 7, yy - 1.6); c.lineTo(hl + 7, yy + 1.6); c.lineTo(hl, yy + .25); c.fill(); c.fillStyle = 'rgba(255,250,220,.95)'; c.beginPath(); c.arc(hl - .1, yy, .16, 0, 7); c.fill(); }
      if (off.tl !== side && off.tl !== 'both') { c.fillStyle = 'rgba(255,40,30,.95)'; c.fillRect(-hl - .06, yy - .16, .14, .32); c.fillStyle = 'rgba(255,40,30,.25)'; c.beginPath(); c.arc(-hl - .1, yy, .6, 0, 7); c.fill(); }
    }
    c.restore();
  };
  // у наших машин сломанный или снятый фонарь не горит
  R.lampsOff = function (car) { const bad = id => !car.nodes || !car.nodes[id] ? false : car.nodes[id].gone || car.nodes[id].t < 20; const pair = (a, b) => bad(a) && bad(b) ? 'both' : bad(a) ? 'l' : bad(b) ? 'r' : null; return { hl: pair('hl_fl', 'hl_fr'), tl: pair('tl_rl', 'tl_rr') }; };
  R.streetLights = () => ambNow;

  // ---------- уехавшие из очереди ----------
  function leavers(c, S, t) {
    if (!S.leave) return;
    for (let k = S.leave.length - 1; k >= 0; k--) {
      const l = S.leave[k], d = V * Math.max(0, t - l.t0); l.x = l.x0 != null ? l.x0 - d : (l.x0 = l.x); if (l.y0 == null) l.y0 = l.y;
      l.y = l.y0 + (laneY(1) - l.y0) * (1 - Math.cos(Math.min(1, d / 7) * Math.PI)) / 2;
      if (l.x < -16) { S.leave.splice(k, 1); continue; }
      const car = l.spec.key ? R.fakeCar(l.spec.key, S.year) : Object.assign({ detail: .6, rust: RUST0 }, l.spec);
      const kk = Math.min(1, d / 7), an = kk < 1 ? Math.PI - Math.atan((laneY(1) - l.y0) * Math.PI / 14 * Math.sin(kk * Math.PI)) : Math.PI;
      R.drawFake(c, car, l.x, l.y, an); if (lit(S)) R.carLights(c, l.x, l.y, an, car);
    }
  }

  // ---------- соседи ----------
  const nb = {}; R.nb63 = nb;
  const bez = (a, b, c2, u) => [(1 - u) * (1 - u) * a[0] + 2 * (1 - u) * u * b[0] + u * u * c2[0], (1 - u) * (1 - u) * a[1] + 2 * (1 - u) * u * b[1] + u * u * c2[1]];
  const bezD = (a, b, c2, u) => [2 * (1 - u) * (b[0] - a[0]) + 2 * u * (c2[0] - b[0]), 2 * (1 - u) * (b[1] - a[1]) + 2 * u * (c2[1] - b[1])];
  function driver(L, sp) { const m = D.models[sp.model], hw = m ? m.W / 2 : .9, f = [Math.cos(L.carA), Math.sin(L.carA)], left = [f[1], -f[0]]; return [L.carX + left[0] * (hw + .45) + f[0] * .3, L.carY + left[1] * (hw + .45) + f[1] * .3]; }
  function gapFree(x) { if (obst.some(o => o.lane === 1 && o.x > x - 5 && o.x < x + 8)) return false; return !ambNow.some(a => Math.abs(a.y - laneY(1)) < 2 && a.x > x - 4 && a.x < x + 28); }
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
    for (const i in nb) { const n = nb[i]; if (n.cx == null) continue; R.drawFake(c, n.sp, n.cx, n.cy, n.ca); if (lit(S)) R.carLights(c, n.cx, n.cy, n.ca, n.sp); }
  }

  R.afterCars = function (c, S) {
    // v6.6: аварийка у фургонов и покупателей, заезжающих задом в зону погрузки (у эвакуатора она рисуется в кабине)
    if (Math.sin(performance.now() / 1000 * 9) > 0) for (const v of S.veh) {
      if (!v.hazard || (v.kind !== 'van' && v.kind !== 'buyer')) continue;
      const m = v.kind === 'van' ? null : WW.D.models[(v.spec || {}).model], f = v.kind === 'van' ? 3.4 : m ? m.L / 2 - .15 : 2.2, b = v.kind === 'van' ? 3.3 : f, hw = v.kind === 'van' ? 1.0 : m ? m.W / 2 - .1 : .85;
      c.save(); c.translate(v.x, v.y); c.rotate(v.ang); c.fillStyle = '#ffb300'; for (const [hx, hy] of [[f, -hw], [f, hw], [-b, -hw], [-b, hw]]) { c.beginPath(); c.arc(hx, hy, .22, 0, 7); c.fill(); } c.restore();
    }
    if (!lit(S)) return;
    for (const id in S.cars) { const car = S.cars[id]; if (car.lot && car.mv && !car.mv.tow && !car.mv.push) R.carLights(c, car.x, car.y, car.ang, car, R.lampsOff(car)); }
    for (const v of S.veh) { const L = v.kind === 'tow' ? { model: 'square' } : v.kind === 'van' ? { model: 'wagonette' } : v.spec || { model: 'caprio' }; R.carLights(c, v.x + (v.kind === 'tow' ? Math.cos(v.ang) * 1.4 : 0), v.y + (v.kind === 'tow' ? Math.sin(v.ang) * 1.4 : 0), v.ang, L, {}); }
  };
  const base = R.afterWorld;
  R.afterWorld = function (c, S) {
    if (base) base.apply(this, arguments);
    if (!S.map || !S.map.plots || (N.SW || 4) < 6) return;
    const now = performance.now(), dtR = Math.min(.25, (now - tPrev) / 1000); tPrev = now;   // реальное время — для поворота кузова
    const t = TR.abs(); collect(S);
    neighbors(c, S, t); leavers(c, S, t); ambient(c, S, dtR);
  };
})(globalThis.WW);
