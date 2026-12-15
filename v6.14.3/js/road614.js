// WRENCHWORLD v6.14 — дорожный поток для карт 6.14: несколько полос в обе стороны, поперечные улицы,
// стоп-линии (шлагбаумы, мост, светофор), перекрытые участки полос. Машины держат дистанцию, тормозят плавно,
// заранее включают поворотник и встраиваются в «дырку» соседней полосы, а если места не хватает — сдают назад.
// Карта задаёт себя через D.sites[site].road(S) → { tracks, holds(), closedAt(track, s), obst() }.
(function (WW) {
  'use strict';
  const U = WW.U, D = WW.D, R = WW.R, N = WW.N;
  const RD = WW.RD = {};
  let agents = [], nid = 1, tLast = null, siteKey = null, cfg = null;
  const S = () => WW.S;
  const V = 8.5;   // клеток в игровую минуту — как обычный поток на промзоне
  RD.active = s => !!(s && s.map && s.map.v614 && D.sites[s.site] && D.sites[s.site].road);
  RD.cfg = () => cfg;
  RD.agents = () => agents;
  RD.inject = (tid, kind) => { if (!cfg) return null; const tr = tk(tid); if (!tr) return null; const e = tr.dir > 0 ? tr.lo : tr.hi, keep = cfg.kind; if (agents.some(b => (b.t === tr.id || (b.lc && b.lc.to === tr.id)) && Math.abs(b.s - e) < 13)) return null; /* въезд занят — попробуем позже */ cfg.kind = () => kind; const a = mk(tr, e); cfg.kind = keep; a.tag = kind.tag; agents.push(a); return a; };   // v6.14.2: особый участник потока (снегоуборщик)
  RD.reset = () => { agents = []; tLast = null; cfg = null; siteKey = null; };
  const tk = id => cfg.byId[id];
  // положение вдоль оси и в мире
  const ahead = (tr, a, b) => (b - a) * tr.dir;   // > 0 — b впереди a
  function pos(a) {
    const tr = tk(a.t);
    if (tr.ax === 'h') { let y = tr.c; if (a.lc) { const to = tk(a.lc.to), k = a.lc.p * a.lc.p * (3 - 2 * a.lc.p); y = tr.c + (to.c - tr.c) * k; } if (a.pass) { const op = tk(a.pass.opp), p = a.pass.p, k = p * p * (3 - 2 * p); y = tr.c + (op.c - tr.c) * k; } return [a.s, y]; }
    return [tr.c, a.s];
  }
  function angOf(a) {
    const tr = tk(a.t); let base = tr.ax === 'h' ? (tr.dir > 0 ? 0 : Math.PI) : (tr.dir > 0 ? Math.PI / 2 : -Math.PI / 2);
    if (a.lc) { const to = tk(a.lc.to), p = a.lc.p, slope = 6 * p * (1 - p) * (to.c - tr.c) / 7; base += Math.atan(slope) * (tr.dir > 0 ? 1 : -1); }
    if (a.pass && a.pass.p > 0 && a.pass.p < 1) { const op = tk(a.pass.opp); base += Math.sin(a.pass.p * Math.PI) * .32 * (a.pass.back ? -1 : 1) * Math.sign(op.c - tr.c) * (tr.dir > 0 ? 1 : -1); }
    return base;
  }
  // ---------- препятствия ----------
  let obst = [], qLanes = new Set();
  function collect(s) {
    obst = [];
    const ST = N.STREET, o0 = R.amb64obst ? R.amb64obst() : [];
    for (const o of o0) obst.push({ x: o.x, y: o.y != null ? o.y : ST + 1.5 + (o.lane || 0) * 3, v: 0, L: 4.6, q: o.q });
    qLanes = new Set(); for (const o of obst) if (o.q) for (const t of cfg.tracks) if (t.ax === 'h' && Math.abs(o.y - t.c) < 1.6) qLanes.add(t.id);
    if (cfg.obst) for (const o of cfg.obst(s)) obst.push(o);
  }
  // ближайшее впереди в полосе tr от позиции s0 (машина a): дистанция до задника и скорость
  function leadOf(a, trId, s0) {
    const tr = tk(trId); let g = 1e9, lv = a.vmax;
    for (const b of agents) {
      if (b === a) continue;
      const inLane = b.t === trId || (b.lc && b.lc.to === trId && b.lc.p > .25);
      if (!inLane) continue; const d = ahead(tr, s0, b.s) - b.L / 2 - a.L / 2;
      if (d > -a.L * .6 && d < g) { g = Math.max(0, d); lv = b.rev ? 0 : b.v; }
    }
    for (const o of obst) {
      if (o.q && a.pass && a.pass.p > .35 && trId === a.t) continue;   // объезжает очередь по встречке
      const c = tr.ax === 'h' ? o.y : o.x, along = tr.ax === 'h' ? o.x : o.y; if (Math.abs(c - tr.c) > 1.9) continue;
      const d = ahead(tr, s0, along) - (o.L || 4.6) / 2 - a.L / 2; if (d > -2 && d < g) { g = Math.max(0, d); lv = o.v || 0; }
    }
    for (const b of agents) {   // встречный объезжает очередь по нашей полосе — ждём
      if (b === a || !b.pass || b.pass.opp !== trId || b.pass.p < .15) continue; const d = ahead(tr, s0, b.s) - b.L / 2 - a.L / 2; if (d > -1 && d < g) { g = Math.max(0, d); lv = 0; }
    }
    if (a.pass && trId === a.t) { const op = tk(a.pass.opp); for (const b of agents) { if (b === a || b.t !== op.id) continue; const d = ahead(tr, s0, b.s) - b.L / 2 - a.L / 2; if (d > -1 && d < 1.5 && d < g) { g = Math.max(0, d); lv = 0; } } }   // у объезжающего приоритет: встречные ему уступают
    if (cfg.keepNow) for (const z of cfg.keepNow) if (z.t === trId) { const entry = tr.dir > 0 ? z.a : z.b, exit = tr.dir > 0 ? z.b : z.a, d = ahead(tr, s0, entry) - a.L / 2 - .4;
      if (d > -.5 && d < 30 && d < g && !roomAfter(a, tr, entry, exit)) { g = Math.max(0, d); lv = 0; } }
    for (const h of cfg.holdsNow) if (h.t === trId) { const d = ahead(tr, s0, h.s) - a.L / 2; if (d > -1 && d < g) { g = Math.max(0, d); lv = 0; } }
    if (cfg.closedAt) for (let k = 4; k <= 80; k += 4) { if (cfg.closedAt(tr, s0 + tr.dir * k)) { const d = k - a.L / 2 - 1; if (d < g) { g = Math.max(0, d); lv = 0; } break; } }
    return [g, lv];
  }
  // что-то стоит впереди надолго (перекрытие, машина-барьер, очередь клиентов) — повод перестроиться
  function blockAhead(a, trId, s0) {
    const tr = tk(trId); let g = 1e9;
    if (cfg.closedAt) for (let k = 2; k <= 90; k += 3) if (cfg.closedAt(tr, s0 + tr.dir * k)) { g = k; break; }
    for (const o of obst) { const c = tr.ax === 'h' ? o.y : o.x, along = tr.ax === 'h' ? o.x : o.y; if (Math.abs(c - tr.c) > 1.9 || (o.v || 0) > 1.5) continue; const d = ahead(tr, s0, along) - 5; if (d > -2 && d < g) g = d; }
    for (const b of agents) if (b !== a && b.t === trId && (b.v < 1 || b.stuck > 2)) { const d = ahead(tr, s0, b.s) - 5; if (d > 0 && d < g && d < 90) g = d; }
    return g;
  }
  // переезд не занимать: въезжаем, только если за ним хватает места на всю машину
  function roomAfter(a, tr, entry, exit) {
    let room = 1e9;
    for (const b of agents) { if (b === a || !(b.t === a.t || (b.lc && b.lc.to === a.t))) continue; const rb = ahead(tr, exit, b.s) - b.L / 2;
      if (ahead(tr, entry, b.s) + b.L / 2 > 0 && rb < 0) return false;   // кто-то уже стоит на переезде
      if (rb >= 0 && rb < room) room = rb; }
    for (const b of agents) if (b.pass && b.pass.opp === a.t && b.pass.p > 0) { const rb = ahead(tr, exit, b.s); if (rb > -b.L && rb < a.L + 30) return false; }   // встречный объезжает по нашей полосе — ждём перед переездом
    for (const o of obst) { const c = tr.ax === 'h' ? o.y : o.x, along = tr.ax === 'h' ? o.x : o.y; if (Math.abs(c - tr.c) > 1.9) continue; const rb = ahead(tr, exit, along) - (o.L || 4.6) / 2; if (ahead(tr, entry, along) > 0 && rb < 0) return false; if (rb >= 0 && rb < room) room = rb; }
    return room >= a.L + 1.6;
  }
  // объезд очереди к нашему въезду по встречной полосе
  function tryPass(a, tr) {
    if (!qLanes.has(a.t) || sib(tr).length) return;
    let near = null; for (const o of obst) { if (!o.q || Math.abs(o.y - tr.c) > 1.6) continue; const d = ahead(tr, a.s, o.x); if (d > 0 && d < 26 && (near == null || d < near)) near = d; }
    if (near == null) return;
    // хвост очереди: идём по стоящим одна за другой
    let far = near, grow = true; while (grow) { grow = false; for (const o of obst) { if (!o.q || Math.abs(o.y - tr.c) > 1.6) continue; const d = ahead(tr, a.s, o.x); if (d > far && d < far + 9) { far = d; grow = true; } } }
    const op = cfg.tracks.find(o => o.ax === 'h' && o.dir === -tr.dir && Math.abs(o.c - tr.c) > 1 && Math.abs(o.c - tr.c) < 4.6); if (!op) return;
    const need = far + 8 + a.L;
    for (const b of agents) { if (b === a) continue; if (b.t === op.id || (b.pass && b.pass.opp === a.t)) { const d = ahead(tr, a.s, b.s); if (d > -6 && d < need + 16) return; } }
    for (const o of obst) { if (o.q) continue; if (Math.abs(o.y - op.c) < 1.9) { const d = ahead(tr, a.s, o.x); if (d > -4 && d < need + 4) return; } }
    if (cfg.closedAt) for (let k = 0; k <= need; k += 4) if (cfg.closedAt(op, a.s + tr.dir * k)) return;
    if (a.v > .5 && near > 14) return;   // сначала подъедем ближе
    a.pass = { opp: op.id, p: 0, end: a.s + tr.dir * (far + 4.6 + a.L / 2 + 2), back: false };
  }
  const sib = tr => cfg.tracks.filter(o => o !== tr && o.ax === tr.ax && o.dir === tr.dir && Math.abs(o.c - tr.c) < 4.6 && !o.noLC);
  // встать в полосу L можно: сбоку пусто, сзади успевают
  function canMerge(a, L) {
    const tr = tk(L);
    if (cfg.closedAt && (cfg.closedAt(tr, a.s) || cfg.closedAt(tr, a.s + tr.dir * 8))) return false;
    for (const o of obst) { const c = tr.ax === 'h' ? o.y : o.x, along = tr.ax === 'h' ? o.x : o.y; if (Math.abs(c - tr.c) < 1.9 && Math.abs(along - a.s) < 7) return false; }
    for (const b of agents) {
      if (b === a || !(b.t === L || (b.lc && b.lc.to === L))) continue; const d = ahead(tr, a.s, b.s);
      if (d > -5.5 && d < 7) return false;
      if (d <= -5.5 && d > -20 && b.yieldTo !== a.id && -d - 4.7 < 2 + Math.max(0, b.v - a.v) * 1.3) return false;
    }
    return true;
  }
  // «дырка» в соседней полосе: где встать и с какой скоростью она едет
  function gapIn(a, L) {
    const tr = tk(L), cs = agents.filter(b => b !== a && b.t === L && Math.abs(b.s - a.s) < 70).sort((p, q) => ahead(tr, q.s, p.s));
    // cs: от самой передней к задней
    const best = { d: 1e9, xt: a.s, vg: a.vmax }, take = (xt, vg) => { const d = Math.abs(xt - a.s) * (ahead(tr, a.s, xt) < 0 ? .8 : 1); if (d < best.d) { best.d = d; best.xt = xt; best.vg = vg; } };
    if (!cs.length) return best;
    take(cs[cs.length - 1].s - tr.dir * 9, cs[cs.length - 1].v);
    for (let i = 0; i + 1 < cs.length; i++) { const F = cs[i], B = cs[i + 1]; if (ahead(tr, B.s, F.s) >= 14) { const lo = Math.min(F.s - tr.dir * 7, B.s + tr.dir * 7), hi = Math.max(F.s - tr.dir * 7, B.s + tr.dir * 7); take(U.clamp(a.s, lo, hi), (F.v + B.v) / 2); } }
    take(cs[0].s + tr.dir * 9, cs[0].v);
    return best;
  }
  // ---------- машины ----------
  function mk(tr, s0) {
    const s = S(), id = nid++, r = U.mk(id * 9173 + (s.day || 0) * 37), kind = cfg.kind ? cfg.kind(tr, r) : null;
    const sp = kind && kind.sp ? kind.sp : R.fakeCar('r614' + id + ':' + s.day, s.year, kind && kind.opt);
    if (cfg.dress) cfg.dress(sp, r);
    const m = D.models[sp.model];
    return { id, t: tr.id, s: s0, v: V * (.8 + r() * .3), vmax: V * (kind && kind.vmax || (.85 + r() * .35)) * (tr.vk || 1), sp, L: kind && kind.L || (m ? m.L : 4.4), W: kind && kind.W || (m ? m.W : 1.8), lc: null, blnk: null, cool: 0, rev: 0, stuck: 0, special: kind && kind.special, draw: kind && kind.draw, sound: kind && kind.sound };
  }
  function spawn(dt, dens) {
    for (const tr of cfg.tracks) {
      if (!tr.rate || dens <= 0) continue;
      const e = tr.dir > 0 ? tr.lo : tr.hi; if (cfg.closedAt && cfg.closedAt(tr, e + tr.dir * 6)) continue;
      const oppQ = tr.ax === 'h' && [...qLanes].some(id => { const q = tk(id); return q && q.dir === -tr.dir && Math.abs(q.c - tr.c) < 4.6; });   // кто-то ждёт въезда к нам — встречных меньше
      if (Math.random() > -Math.expm1(-dt * dens * tr.rate * (oppQ ? .25 : 1))) continue;
      if (agents.some(b => (b.t === tr.id || (b.lc && b.lc.to === tr.id)) && Math.abs(b.s - e) < 11)) continue;
      agents.push(mk(tr, e));
    }
  }
  function step(a, dt) {
    let tr = tk(a.t); if (!tr) { a.dead = 1; return; }
    if (a.cool > 0) a.cool -= dt;
    let [gap, lv] = leadOf(a, a.t, a.s);
    if (a.lc) { const [g2, l2] = leadOf(a, a.lc.to, a.s); if (g2 < gap) { gap = g2; lv = l2; } }
    let vd = a.vmax; if (cfg.speedAt) vd *= cfg.speedAt(tr, a.s);
    if (gap < 45) vd = Math.max(0, Math.min(vd, Math.min(lv, a.vmax) + (gap - 2.5) / 20 * a.vmax));
    // задний ход: упёрлись, а повернуть в соседнюю полосу негде
    if (a.rev > 0) {
      const tr0 = tr, back = -tr0.dir; let free = true;
      for (const b of agents) if (b !== a && b.t === a.t && ahead(tr0, a.s, b.s) < 0 && ahead(tr0, a.s, b.s) > -a.L - 1.6) free = false;
      for (const o of obst) { const c = tr0.ax === 'h' ? o.y : o.x, along = tr0.ax === 'h' ? o.x : o.y; if (Math.abs(c - tr0.c) < 1.9 && ahead(tr0, a.s, along) < 0 && ahead(tr0, a.s, along) > -a.L - 1.8) free = false; }
      if (free && a.rev < 3.2 && gap < 8) { const d = 2.3 * dt; a.s += back * d; a.rev += d; a.v = 0; return; }
      a.rev = 0;
    }
    // объезд очереди по встречке: выехать, проехать мимо, вернуться
    if (tr.ax === 'h' && !a.lc) {
      if (!a.pass && gap < 20 && lv < 1) tryPass(a, tr);
      if (a.pass) { const P = a.pass; if (!P.back) { P.p = Math.min(1, P.p + dt * Math.max(a.v, 1.2) / 6); if (ahead(tr, P.end, a.s) > 0) P.back = true; } else { P.p = Math.max(0, P.p - dt * Math.max(a.v, 1.2) / 6); if (P.p <= 0) a.pass = null; } }
    }
    // перестроение: обязательное (впереди перекрыто или стоят) и по желанию (сосед быстрее)
    if (tr.ax === 'h' && !a.lc && !a.pass) {
      const ba = blockAhead(a, a.t, a.s), sibs = sib(tr);
      let want = null;
      if (ba < 75) { const opts = sibs.filter(o => blockAhead(a, o.id, a.s) > ba + 10); if (opts.length) want = opts.sort((p, q) => blockAhead(a, q.id, a.s) - blockAhead(a, p.id, a.s))[0].id; }
      else if (a.cool <= 0 && gap < 28 && lv < a.v - 1.5 && sibs.length) { const o = sibs[0]; const [g2] = leadOf(a, o.id, a.s); if (g2 > gap + 18 && Math.random() < dt * 2) want = o.id; }
      if (want != null) {
        if (a.blnk !== want) { a.blnk = want; a.bt = 0; }
        a.bt = (a.bt || 0) + dt;
        const g = gapIn(a, want); vd = Math.min(vd, U.clamp(g.vg + ahead(tk(want), g.xt, a.s) * -.45, 0, a.vmax * 1.12));   // где-то газ, где-то тормоз — под «дырку»
        if (a.bt > .35 && canMerge(a, want)) {
          if (a.v < 1 && gap < 7) { if (!a.rev) a.rev = .001; }   // места нет даже на поворот руля — сначала назад
          else a.lc = { to: want, p: 0 };
        }
      } else if (a.blnk != null && !a.lc) a.blnk = null;
    }
    // вежливость: сосед мигает в нашу полосу чуть впереди — притормаживаем и пропускаем
    a.yieldTo = null;
    if (tr.ax === 'h') for (const b of agents) {
      if (b === a || b.blnk !== a.t || b.lc) continue; const d = ahead(tr, a.s, b.s);
      if (d > 3 && d < 26) { vd = Math.min(vd, Math.max(0, b.v + (d - 9) / 10 * a.vmax)); a.yieldTo = b.id; break; }
    }
    a.v += U.clamp(vd - a.v, -32 * dt, 7 * dt); if (a.v < 0) a.v = 0;
    if (a.lc) { // в манёвре ползёт с вывернутыми колёсами даже на малой скорости, если впереди есть хоть немного места
      if (gap > 1 && a.v < 1.6) a.v = Math.min(1.6, gap);
      a.lc.p += dt * Math.max(a.v, .4) / 7.5;
      if (a.lc.p >= 1) { a.t = a.lc.to; a.lc = null; a.blnk = null; a.cool = 2; tr = tk(a.t); }
      else if (gap < .3 && a.v < .2) { a.stuck += dt; if (a.stuck > 1.2) { a.rev = .001; a.stuck = 0; } }
    }
    a.s += tr.dir * a.v * dt;
    a.stuck = a.v < .2 ? a.stuck + dt : 0;
    if ((tr.dir > 0 && a.s > tr.hi + 6) || (tr.dir < 0 && a.s < tr.lo - 6)) a.dead = 1;
    if (tr.end && ahead(tr, tr.end, a.s) > 0) a.dead = 1;
  }
  // ---------- кадр ----------
  RD.frame = function (c, s, dtR) {
    const key = s.site + ':' + (s.map.v614 || 0);
    if (key !== siteKey || !cfg) { siteKey = key; cfg = D.sites[s.site].road(s); cfg.byId = {}; for (const t of cfg.tracks) cfg.byId[t.id] = t; agents = []; tLast = null; }
    const t = WW.TR.abs(); let gdt = tLast == null ? 0 : t - tLast; tLast = t; if (gdt < 0 || gdt > 30) { agents = []; gdt = 0; }
    const dens = (s.set && s.set.traffic != null ? +s.set.traffic : 1) * WW.TM.trafficFactor(s.min) * (cfg.dens ? cfg.dens(s) : 1);
    collect(s);
    if (!agents.length && dens > 0) for (const tr of cfg.tracks) if (tr.rate) { const n = Math.round(dens * tr.rate * (tr.hi - tr.lo) / V * .5); for (let k = 0; k < n; k++) { const s0 = tr.lo + Math.random() * (tr.hi - tr.lo); if (cfg.closedAt && cfg.closedAt(tr, s0)) continue; if (agents.some(b => b.t === tr.id && Math.abs(b.s - s0) < 12)) continue; agents.push(mk(tr, s0)); } }
    const nSub = Math.max(1, Math.min(80, Math.ceil(gdt / .08))), sg = gdt / nSub;
    for (let k = 0; k < nSub; k++) { cfg.holdsNow = cfg.holds ? cfg.holds(s) : []; cfg.keepNow = cfg.keepClear ? cfg.keepClear(s) : null; spawn(sg, dens); for (const a of agents) step(a, sg); agents = agents.filter(a => !a.dead); }
    if (!cfg.holdsNow) cfg.holdsNow = cfg.holds ? cfg.holds(s) : [];
    draw(c, s);
  };
  function draw(c, s) {
    const T = performance.now() / 1000, lit = WW.TM && (WW.TM.lit ? WW.TM.lit(s.min) : WW.TM.isNight(s.min));
    for (const a of agents) {
      const [x, y] = pos(a), an = angOf(a);
      a.x = x; a.y = y; a.ang = an;   // для подписей, звука и тестов
      if (a.draw) a.draw(c, a, x, y, an, T); else R.drawFake(c, a.sp, x, y, an);
      if (lit) R.carLights(c, x, y, an, a.sp, {});
      if (a.blnk != null && Math.sin(T * 8 + a.id) > 0) {
        const tr = tk(a.t), to = tk(a.blnk); if (!to) continue;
        const left = (to.c - tr.c) * (tr.dir > 0 ? 1 : -1) < 0, hl = a.L / 2, hw = a.W / 2, ly = (left ? -1 : 1) * (hw - .12);
        c.save(); c.translate(x, y); c.rotate(an); c.fillStyle = '#ffb300'; for (const lx of [hl - .22, -hl + .22]) { c.beginPath(); c.arc(lx, ly, .2, 0, 7); c.fill(); }
        c.globalCompositeOperation = 'lighter'; c.fillStyle = 'rgba(255,170,0,.28)'; for (const lx of [hl - .22, -hl + .22]) { c.beginPath(); c.arc(lx, ly, .6, 0, 7); c.fill(); } c.restore();
      }
    }
  }
  // для тестов: сколько машин и где
  RD.snapshot = () => agents.map(a => ({ id: a.id, t: a.t, s: +a.s.toFixed(2), v: +a.v.toFixed(2), lc: a.lc ? a.lc.to : null, blnk: a.blnk, rev: a.rev > 0, x: a.x, y: a.y }));
  // кадр — из того же места, где рисуется обычный поток промзоны
  const base = R.afterWorld;
  R.afterWorld = function (c, s) { if (base) base.apply(this, arguments); if (RD.active(s)) { const now = performance.now(); RD._t = now; RD.frame(c, s); } };
})(globalThis.WW);
