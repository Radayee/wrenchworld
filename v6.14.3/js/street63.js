// WRENCHWORLD v6.3 — улица: одностороннее движение справа налево, две полосы по 3 клетки.
// Фоновый поток (стоит на месте по времени игры, в сейв не пишется) объезжает препятствия: очередь клиентов, наши машины, соседей.
// Соседи живут: выходят из дома, идут к машине, садятся с водительской стороны, ждут просвета, выезжают передом или задом,
// возвращаются из тумана и паркуются (тоже передом или задом), уходят в дом под крышу. Пока машина дома у клиента в сервисе — подъезд пуст.
(function (WW) {
  'use strict';
  const U = WW.U, D = WW.D, R = WW.R, N = WW.N, TR = WW.TR, HS = WW.HS;
  if (!R || !TR || !HS) return;
  const V = 16, VW = 5;                         // скорость потока (клеток в игровую минуту), средний интервал, шаг пешехода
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
    (S.street || []).forEach((q, i) => { const p = TR.streetPos(i); obst.push({ x: q.px != null ? q.px : p[0], lane: 0, q: 1, y: q.py }); });
    (S.vq || []).forEach((q, i) => { const p = TR.streetPos((S.street || []).length + i); obst.push({ x: q.px != null ? q.px : p[0], lane: 0, q: 1 }); });
    for (const v of S.veh) if (onStreet(v.y)) obst.push({ x: v.x, lane: laneOf(v.y) });
    for (const id in S.cars) { const c = S.cars[id]; if (c.lot && c.mv && onStreet(c.y)) obst.push({ x: c.x, lane: laneOf(c.y) }); }
    for (const l of S.leave || []) obst.push({ x: l.x, lane: laneOf(l.y), y: l.y });
    for (const i in nb) { const n = nb[i]; if (n.cx != null && n.moving && onStreet(n.cy)) obst.push({ x: n.cx, lane: laneOf(n.cy) }); }
  }
  
  const blocked = (x, L) => obst.some(o => o.lane === L && o.x < x + 3.5 && o.x > x - 14);

  // ---------- фоновый поток (v6.4): у каждой машины своя скорость, дистанция и перестроение поворотом ----------
  // плотность — настройка игрока S.set.traffic (0 — пусто, 0.4 — мало, 1 — обычно, 1.8 — много)
  let amb = [], ambNow = [], tLast = null, nid = 1, tPrev = performance.now();
  const trafficCar = { traffic: true };
  function mkAgent(S, lane, force) {
    const id = nid++, r = U.mk(id * 7717 + (S.day || 0) * 131), roll = r();
    const kind = force || (roll < .012 ? 'wreck' : roll < .05 ? 'rusty' : roll < .12 ? 'dent' : 'ok');   // v6.7: ржавых и развалюх заметно меньше
    let base = R.fakeCar('amb' + id + ':' + S.day, S.year, trafficCar), sp = Object.assign({}, base, { rust: RUST0 });
    if (kind === 'wreck') { const old = R.fakeCar('wr' + id + ':' + S.day, Math.max(1950, S.year - 11 - Math.floor(r() * 8)), trafficCar); sp = Object.assign({}, old, { year: Math.min(old.year, S.year - 11) }); }
    if (kind === 'rusty' || kind === 'wreck') { const k = kind === 'wreck' ? 85 : 45 + r() * 30; sp.rust = { farch: { r: k }, rarch: { r: k + 5 }, sills: { r: k }, floor: { r: k * .6 }, frame: { r: k * .4 }, doors: { r: k } }; sp.detail = .15; }
    if (kind === 'dent' || kind === 'wreck') { const cols = ['#8a8d90', '#6b6f73', '#a8392e', '#2f5d8f', '#c9b79c', '#3f6b3a'], b = {}; for (const pid of ['fl', 'fr', 'dfl', 'dfr', 'hood', 'rl', 'rr', 'trunk']) if (r() < (kind === 'wreck' ? .6 : .25)) b[pid] = { color: r() < .5 ? sp.color : cols[Math.floor(r() * cols.length)], dent: .4 + r() * .6 }; sp.body = b; }
    // v6.8: каждая третья развалюха — без части навесного: капот, крыло, дверь, бампер, фара или фонарь (1–3 штуки). Крыша всегда на месте
    if (kind === 'wreck' && r() < 1 / 3) {
      sp.body = sp.body || {}; sp.nodes = {}; const pool = ['hood', 'fl', 'fr', 'dfl', 'dfr', 'trunk', 'fbump', 'rbump', 'hl_fl', 'hl_fr', 'tl_rl', 'tl_rr'];
      for (let k = 1 + Math.floor(r() * 3); k > 0; k--) { const id = pool.splice(Math.floor(r() * pool.length), 1)[0]; if (/^(hl|tl)_/.test(id)) sp.nodes[id] = { gone: true }; else sp.body[id] = Object.assign({}, sp.body[id], { off: true }); }
      sp.stripped = true;
    }
    const hlOff = r() < (kind === 'wreck' ? .6 : kind === 'ok' ? .05 : .15) ? (r() < .5 ? 'l' : 'r') : null, tlOff = r() < (kind === 'wreck' ? .5 : .06) ? (r() < .5 ? 'l' : 'r') : null;
    const vmax = (kind === 'wreck' ? .6 : .9 + r() * .25) * V;
    return { id, x: N.W + 16, y: laneY(lane), lane, tl: lane, v: vmax, vmax, sp, kind, hlOff, tlOff, ang: Math.PI, psi: 0 };
  }
  const occ = (L, x0, x1, self) => amb.some(o => o !== self && Math.abs(o.y - laneY(L)) < 1.6 && o.x > x0 && o.x < x1) || obst.some(o => o.lane === L && o.x > x0 && o.x < x1);
  // что стоит прямо впереди по ходу, с учётом бокового смещения: другая машина потока или очередь (кузова не пересекаются, пока не разошлись по боку)
  const oy = o => o.y != null ? o.y : laneY(o.lane);
  const physAhead = a => { let g = 1e9; for (const o of amb) if (o !== a && o.x < a.x - .3 && Math.abs(o.y - a.y) < 1.9) g = Math.min(g, a.x - o.x - 5); for (const o of obst) if (o.x < a.x - .3 && Math.abs(oy(o) - a.y) < 1.9) g = Math.min(g, a.x - o.x - 5); return g; };
  function leaderGap(a, L) { let g = 1e9; for (const o of amb) if (o !== a && Math.abs(o.y - laneY(L)) < 1.7 && o.x < a.x) g = Math.min(g, a.x - o.x - 5); for (const o of obst) if (o.lane === L && o.x < a.x + 2) g = Math.min(g, a.x - o.x - 5); return g; }
  // v6.9.1: «пропусти»: машина в соседней полосе, которая притормозила, чтобы меня впустить, мне не мешает, если она сзади с запасом
  const occFor = (a, L, x0, x1) => amb.some(o => o !== a && Math.abs(o.y - laneY(L)) < 1.6 && o.x > x0 && o.x < x1 && !((o.yieldTo === a.id || o.v < 1) && o.x - a.x > 4.8)) || obst.some(o => o.lane === L && o.x > x0 && o.x < x1);
  // v6.10: кто впереди в полосе L и с какой скоростью (препятствия — 0); и ближайшая «пробка» впереди: очередь с поворотником,
  // наши машины на улице, сосед выезжает, стоящая машина потока. От неё перестраиваются и тормозят заранее, а не в последний момент
  function leadV(a, L) { let g = 1e9, v = a.vmax; for (const o of amb) if (o !== a && Math.abs(o.y - laneY(L)) < 1.7 && o.x < a.x && a.x - o.x < g) { g = a.x - o.x; v = o.v; } for (const o of obst) if (o.lane === L && o.x < a.x + 2 && a.x - o.x < g) { g = a.x - o.x; v = 0; } return v; }
  function blockAhead(a, L) { let g = 1e9; for (const o of obst) if (o.lane === L && o.x < a.x && a.x - o.x < 90) g = Math.min(g, a.x - o.x - 5); for (const o of amb) if (o !== a && Math.abs(o.y - laneY(L)) < 1.7 && o.x < a.x && a.x - o.x < 90 && (o.v < 1.5 || o.evade || o.stuck > 2)) g = Math.min(g, a.x - o.x - 5); return g; }
  // v6.11: «дырка» в соседней полосе: куда встать (xt) и с какой скоростью она едет (vg). Машина подстраивает скорость — где-то газ, где-то тормоз
  function gapIn(a, L) {
    const cs = amb.filter(o => o !== a && Math.abs(o.y - laneY(L)) < 1.7 && o.x > a.x - 70 && o.x < a.x + 50).sort((p, q) => p.x - q.x), best = { d: 1e9 };
    const consider = (xt, vg) => { const d = Math.abs(xt - a.x) * (xt > a.x ? .8 : 1); if (d < best.d) { best.d = d; best.xt = xt; best.vg = vg; } };   // назад (притормозить) чуть охотнее, чем вперёд
    if (!cs.length) return { xt: a.x, vg: a.vmax };
    consider(Math.min(a.x, cs[0].x - 9), cs[0].v);
    for (let i = 0; i + 1 < cs.length; i++) { const F = cs[i], B = cs[i + 1]; if (B.x - F.x >= 14) consider(U.clamp(a.x, F.x + 7, B.x - 7), (F.v + B.v) / 2); }
    const last = cs[cs.length - 1]; consider(Math.max(a.x, last.x + 9), last.v);
    return best;
  }
  // встать можно, если прямо сбоку пусто, а тот, кто сзади в той полосе, успевает (или пропускает)
  function canMerge(a, L) {
    if (obst.some(o => o.lane === L && o.x > a.x - 7 && o.x < a.x + 7)) return false;
    for (const o of amb) { if (o === a || Math.abs(o.y - laneY(L)) > 1.7) continue; const d = o.x - a.x;
      if (d > -7 && d < 5.5) return false;   // впереди вплотную или сбоку
      if (d >= 5.5 && d < 18 && !(o.yieldTo === a.id) && d - 4.7 < 2 + Math.max(0, o.v - a.v) * 1.2) return false; }   // сзади догоняет
    return true;
  }
  const PULL = 8;   // столько места впереди нужно, чтобы с места нормально вывернуть в соседнюю полосу
  const SIGT = .9;   // сколько игровых минут мигает поворотник до начала манёвра
  function stepAmb(a, gdt) {
      const pg = physAhead(a), gap = Math.min(leaderGap(a, a.tl), pg); let vd = a.vmax;
      // v6.6: застрявшая за очередью (стоит >10 игровых минут за машиной с поворотником) чуть сдаёт назад, перестраивается и уезжает
      const og = pg;
      const lead = amb.reduce((b, z) => (z !== a && z.x < a.x - .3 && Math.abs(z.y - a.y) < 1.9 && (!b || z.x > b.x)) ? z : b, null);
      const politeLead = lead && a.x - lead.x < 11 && (lead.yieldTo != null || lead.sig || lead.evade || lead.lane !== lead.tl);   // v6.9.1: впереди тот, кто пропускает или перестраивается — ждём, а не объезжаем
      if (!a.evade) { a.stuck = a.v < .5 && og < 6 && !politeLead && a.lane === a.tl ? (a.stuck || 0) + gdt : 0; if (a.stuck > 10) { a.stuck = 0; if (!obst.some(z => z.lane === 1 - a.lane && z.x < a.x + 3 && z.x > a.x - 30)) a.evade = { ph: 'back', t: 0 }; } }   // v6.9.1: в полосу с очередью впереди не объезжаем else { a.evade.t += gdt; if ((a.evade.ph === 'go' && a.evade.t > 12) || a.evade.t > 40) { a.evade = null; a.sig = null; a.blnk = null; a.stuck = -15; } }
      let backing = false;
      if (a.evade) {
        const o = 1 - a.lane;
        if (a.evade.ph === 'back') {
          const rearFree = !amb.some(z => z !== a && Math.abs(z.y - a.y) < 1.9 && z.x > a.x && z.x < a.x + 6.2) && !obst.some(z => Math.abs(laneY(z.lane) - a.y) < 1.9 && z.x > a.x && z.x < a.x + 6.2);
          if (og < 12.5 && rearFree) { backing = true; a.x += 3 * gdt; a.v = 0; } else a.evade.ph = 'out';
        }
        if (a.evade.ph === 'out' && !backing) { if (!a.sig) { a.sig = { to: o, t: 0 }; a.blnk = o; } if (occFor(a, o, a.x - 8, a.x + 10)) a.sig.t = Math.min(a.sig.t, SIGT * .5); else { a.sig.t += gdt; if (a.sig.t >= SIGT) { a.tl = o; a.evade.ph = 'go'; a.sig = null; a.cool = 25; } } }   // v6.9.1: мигаем и ждём, пока пустят
        if (a.evade.ph === 'go' && a.lane === a.tl) a.evade = null;
      }
      if (backing) { a.ang = Math.PI; return; }
      if (a.evade && a.evade.ph !== 'go' && a.lane !== a.tl) a.evade.ph = 'go';   // уже перестраивается — объезд не нужен
      if (a.evade && a.evade.ph !== 'go') { a.v = 0; a.ang = Math.PI; return; }
      // v6.10: тормозим заранее и плавно: скорость того, кто впереди, плюс запас по дистанции (стоящее препятствие — с 25 клеток)
      if (gap < 40) vd = Math.max(0, Math.min(vd, Math.min(leadV(a, a.tl), a.vmax) + (gap - 3) / 22 * a.vmax));
      // v6.9.1: впереди-сбоку стоит машина с поворотником в мою полосу — останавливаюсь с запасом и пропускаю её (иначе на очереди всё встаёт намертво)
      if (a.lane === a.tl && !a.sig) {
        let m = a.yieldTo != null ? amb.find(z => z.id === a.yieldTo) : null;
        if (m && !((m.sig && m.sig.to === a.lane) || (m.tl === a.lane && m.lane !== a.lane)) ) m = null;
        if (!m) m = amb.find(z => z !== a && z.yieldTo == null && z.sig && z.sig.to === a.lane && (z.v < 2 || z.x < a.x - 7) && z.x < a.x - 4.9 && z.x > a.x - 30 && !amb.some(w => w !== a && w.yieldTo === z.id));   // v6.10: вежливый поток пропускает и тех, кто ещё едет
        if (m && m.x < a.x - 4.9) { a.yieldTo = m.id; vd = Math.min(vd, Math.max(0, (a.x - m.x - 7) / 6 * a.vmax)); } else a.yieldTo = null;
      } else a.yieldTo = null;
      // впереди медленно или стоят — перестроиться заранее, если в соседней полосе свободно спереди и сзади
      a.cool = Math.max(0, (a.cool || 0) - gdt);
      if (a.rev) {   // v6.11: мало места впереди — сдаёт назад, потом выруливает (а не встаёт поперёк и сползает)
        const rearFree = !amb.some(z => z !== a && Math.abs(z.y - a.y) < 1.9 && z.x > a.x && z.x < a.x + 6.4) && !obst.some(z => Math.abs(oy(z) - a.y) < 1.9 && z.x > a.x && z.x < a.x + 6.4);
        if (rearFree && og < PULL + 1 && a.rev < 4) { a.rev += gdt; const d = 2.4 * gdt; a.x += d * Math.cos(a.psi || 0); a.y -= d * Math.sin(a.psi || 0); a.v = 0; a.ang = Math.PI - (a.psi || 0); return; }
        a.rev = 0;
      }
      if (a.sig) {   // v6.7: сначала поворотник, потом руль; если полоса заняла — отменяем
        const o = a.sig.to; a.sig.t += gdt;
        if (a.sig.early || a.v < 3) { const g = gapIn(a, o); vd = Math.min(vd, U.clamp(g.vg + (a.x - g.xt) * .45, 0, a.vmax * 1.12)); }   // v6.11: подгоняет себя под дырку в соседней полосе
        if (!canMerge(a, o)) { if (a.v > 2 && !(a.sig.early && blockAhead(a, a.lane) < 70)) { a.sig = null; a.blnk = null; a.cool = 8; } else a.sig.t = Math.min(a.sig.t, SIGT * .5); }
        else if (a.v < 1 && og < PULL && a.sig.t >= SIGT * .5) { a.rev = .001; a.sig.t = SIGT * .5; }   // место в полосе есть, но вывернуть некуда — сначала назад   // v6.10: мигает и притормаживает, пока соседняя полоса не пропустит   // стоим — мигаем и ждём, пока пустят
        else if (a.sig.t >= SIGT) { a.tl = o; a.sig = null; a.cool = 25; }
      } else if (a.tl === a.lane && !a.cool && Math.min(gap, blockAhead(a, a.lane)) < 70) {   // пауза после перестроения и выгода от полосы — без метаний туда-сюда
        // v6.10: про очередь с поворотником и стоящих знают издалека: поворотник и перестроение начинаются заранее
        const o = 1 - a.lane, ref = Math.min(gap, blockAhead(a, a.lane)); const early = blockAhead(a, a.lane) < 70 && blockAhead(a, o) > ref + 10 && leaderGap(a, o) > 9;   // впереди стоят — соседняя полоса выгоднее, даже если там кто-то едет
        if (early && occ(o, a.x - 18, a.x + 12, a)) { a.sig = { to: o, t: 0, early: 1 }; a.blnk = o; }   // v6.10: включает поворотник заранее и ждёт, пока пропустят
        else if ((early || (gap < 26 && leaderGap(a, o) > gap + 14)) && (!occ(o, a.x - 18, a.x + 12, a) || (a.v < 2 && gap < 8))) { a.sig = { to: o, t: 0 }; a.blnk = o; }   // стоим за препятствием — включаем поворотник и просимся
      }
      a.v += U.clamp(vd - a.v, -gdt * 30, gdt * 12);
      if (a.lane !== a.tl) {   // v6.11: в манёвре ползёт вперёд с вывернутыми колёсами; упёрся — сдаёт назад и пробует снова; никаких сползаний боком
        const ty0 = laneY(a.tl), tgtFree = !amb.some(z => z !== a && Math.abs(z.y - ty0) < 1.7 && z.x > a.x - 5.2 && z.x < a.x + 5.2) && !obst.some(z => z.lane === a.tl && Math.abs(z.x - a.x) < 5.2);
        if (og > .6 && tgtFree) a.v = Math.max(a.v, Math.min(a.vmax * .3, og * .6));
        a.mid = a.v < .3 ? (a.mid || 0) + gdt : 0;
        if (a.mid > .4 && tgtFree && og <= .6) { a.rev = .001; a.mid = 0; }
        if (a.mid > 4 && !tgtFree) { a.tl = a.lane; a.mid = 0; a.cool = 6; a.blnk = null; }   // никак — возвращаемся в свою полосу и пробуем позже
      } else a.mid = 0;
      // руль: машина едет туда, куда смотрит нос. psi — угол носа к оси улицы (+ = к левой полосе, вниз по экрану);
      // кривизна ограничена (угол меняется не быстрее 0.1 рад на клетку пути), поэтому «бочком» ехать не может
      const ty = laneY(a.tl), err = ty - a.y, dx = a.v * gdt, psi0 = a.psi || 0;
      const slow = a.v < a.vmax * .45, lim = a.evade || slow ? .55 : .3, curv = a.evade || slow ? .2 : .1, want = U.clamp(err * .35, -lim, lim), dp = U.clamp(want - psi0, -dx * curv, dx * curv), psi = psi0 + dp;
      a.x -= dx * Math.cos(psi); const dy = dx * Math.sin(psi);
      a.y += Math.abs(dy) > Math.abs(err) ? err : dy; a.psi = psi;
      if (Math.abs(ty - a.y) < .04 && Math.abs(psi) < .06) { a.y = ty; a.psi = 0; a.lane = a.tl; }
      a.ang = Math.PI - (a.psi || 0);
      if (!a.sig && a.lane === a.tl && !(a.evade && a.evade.ph === 'out')) a.blnk = null;
    }

  // жёсткая защита: два кузова не могут занимать одно место. Кто сзади — того возвращаем за габарит переднего
  function noOverlap() {
    for (const a of amb) {
      for (const b of amb) { if (a === b) continue; const dx = a.x - b.x; if (Math.abs(a.y - b.y) < 1.7 && dx > -.001 && dx < 4.7 && (dx > .4 || a.id > b.id)) { a.x = b.x + 4.7; a.v = Math.min(a.v, b.v); } }
      for (const o of obst) { const dx = a.x - o.x; if (Math.abs(oy(o) - a.y) < 1.7 && dx > 0 && dx < 4.7) { a.x = o.x + 4.7; a.v = 0; } }
    }
  }
  function ambient(c, S, dtR) {
    const t = TR.abs(); let gdt = tLast == null ? 0 : t - tLast; tLast = t; if (gdt < 0 || gdt > 30) { amb = []; gdt = 0; }
    const dens = (S.set && S.set.traffic != null ? +S.set.traffic : 1) * WW.TM.trafficFactor(S.min);
    // появление из тумана справа
    if (!amb.length && gdt === 0 && dens > 0) for (let k = 0; k < Math.round(dens * 7); k++) { const a = mkAgent(S, k % 2); a.x = -10 + Math.random() * (N.W + 20); if (!occ(a.lane, a.x - 9, a.x + 9)) amb.push(a); }   // улица не пустая с первой секунды
    for (let L = 0; L < 2; L++) if (dens > 0 && Math.random() < -Math.expm1(-gdt * dens * .2) && !occ(L, N.W + 2, N.W + 30)) amb.push(mkAgent(S, L));
    // v6.7: шаги не длиннее 0.08 игровой минуты, чтобы на ×16/×32 и после лагов машины не перепрыгивали друг через друга
    const nSub = Math.max(1, Math.min(80, Math.ceil(gdt / .08))), sg = gdt / nSub;
    for (let k = 0; k < nSub; k++) { for (const a of amb) stepAmb(a, sg); noOverlap(); }
    amb = amb.filter(a => a.x > -18);
    ambNow = amb; R.amb64 = () => ambNow;
    const T = performance.now() / 1000;
    for (const a of amb) {
      let x = a.x, y = a.y, an = a.ang;
      if (a.kind === 'wreck') { x += Math.sin(T * 47 + a.id) * .05; y += Math.cos(T * 39 + a.id) * .06; an += Math.sin(T * 31) * .02; if (Math.random() < .35 && R.spawn) R.spawn({ t: 'smoke', x: a.x - 1.6, y: a.y + (Math.random() - .5) * .6, vx: (Math.random() - .5) * .5, vy: -.6, life: 1.2, col: '#f2f2f2', r: .3 }); }
      R.drawFake(c, a.sp, x, y, an);
      if (lit(S)) R.carLights(c, x, y, an, a.sp, { hl: a.hlOff, tl: a.tlOff });
      if (a.blnk != null && Math.sin(T * 8 + a.id) > 0) {   // поворотник в сторону полосы, куда собирается
        const m = D.models[a.sp.model], hl = m ? m.L / 2 : 2.2, hw = m ? m.W / 2 : .9, ly = -(a.blnk === 1 ? 1 : -1) * (hw - .12);
        c.save(); c.translate(x, y); c.rotate(an); c.fillStyle = '#ffb300'; for (const lx of [hl - .22, -hl + .22]) { c.beginPath(); c.arc(lx, ly, .2, 0, 7); c.fill(); }
        c.globalCompositeOperation = 'lighter'; c.fillStyle = 'rgba(255,170,0,.28)'; for (const lx of [hl - .22, -hl + .22]) { c.beginPath(); c.arc(lx, ly, .6, 0, 7); c.fill(); } c.restore();
      }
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
  R.amb64obst = () => obst;
  R.amb64spawn = (lane, kind, x) => { const a = mkAgent(WW.S, lane, kind); a.x = x; amb.push(a); return a; };   // для тестов

  // ---------- уехавшие из очереди ----------
  // v6.7: клиенты, уехавшие из очереди, и соседи едут по общим правилам потока: догнали медленную машину — притормозили и едут за ней, а не сквозь неё
  const leadX = (x, y) => { let m = -1e9; for (const o of ambNow) if (Math.abs(o.y - y) < 1.8 && o.x < x + .5 && o.x > m) m = o.x; const d = WW.M614 && WW.M614.def && WW.M614.def(); if (d && d.nbObst) for (const o of d.nbObst(WW.S)) if (Math.abs(o.y - y) < 1.8 && o.x < x + .5 && o.x > m) m = o.x; return m; };   // v6.14: шлагбаумы карты держат и машины жильцов
  const leadGap = (x, y) => { const m = leadX(x, y); return m < -1e8 ? 1e9 : x - m - 5; };
  // продвинуть машину вдоль улицы: o.fx — текущий x, o.vv — скорость, o.tp — прошлое время; acc — разгон (клеток/мин за мин)
  function roll(o, t, y, acc) {
    const dt = o.tp == null ? 0 : Math.min(30, Math.max(0, t - o.tp)); o.tp = t;
    if (o.vv == null) o.vv = 0;
    const gap = leadGap(o.fx, y); let vd = V; if (gap < 16) vd = Math.max(0, Math.min(V, (gap - 2) / 10 * V));
    o.vv += U.clamp(vd - o.vv, -dt * 30, dt * acc);
    let x = o.fx - o.vv * dt; const ld = leadX(o.fx, y);
    if (ld > -1e8 && x < ld + 4.7) { x = Math.min(o.fx, ld + 4.7); o.vv = Math.min(o.vv, Math.max(0, (o.fx - x) / Math.max(dt, 1e-6))); }
    o.fx = x; return x;
  }
  const ACC = 1.1;   // сколько игровых минут клиент разгоняется до скорости потока
  function leavers(c, S, t) {
    if (!S.leave) return;
    for (let k = S.leave.length - 1; k >= 0; k--) {
      const l = S.leave[k];
      if(l.east){if(l.tx==null)l.tx=t; l.x+=Math.max(0,t-l.tx)*V;l.tx=t;
        if(l.x>N.W+8){S.leave.splice(k,1);continue}
        R.drawFake(c,l.spec.key?R.fakeCar(l.spec.key,S.year):Object.assign({detail:.6,rust:RUST0},l.spec),l.x,l.y,0);continue} if (l.x0 == null) l.x0 = l.x; if (l.fx == null) { l.fx = l.x; l.vv = 0; l.tp = Math.max(t, l.t0); }
      if (t >= l.t0) roll(l, t, l.y, V / ACC);   // v6.7: плавно трогается (разгон ~1 мин), а не рывком до полной скорости
      const d = l.x0 - l.fx; l.x = l.fx; if (l.y0 == null) l.y0 = l.y;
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
  // v6.7: жилец ходит буквой П: водительская дверь → шаг в сторону от машины → вверх к тротуару → вдоль него до своей дорожки → по ней к двери
  function walkPts(L, sp) {
    const A = driver(L, sp), side = Math.sign(A[0] - L.carX) || 1, B = [A[0] + side * .9, A[1]], sy = L.ly - .7;
    return [[L.doorX, L.doorY + .1], [L.doorX, sy], [B[0], sy], B, A];   // от двери к машине
  }
  function polyAt(pts, s) {
    let rest = Math.max(0, s);
    for (let k = 0; k < pts.length - 1; k++) {
      const a = pts[k], b = pts[k + 1], d = U.dist(a[0], a[1], b[0], b[1]);
      if (d < 1e-6) continue;
      if (rest <= d) { const u = rest / d; return [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, Math.atan2(b[1] - a[1], b[0] - a[0]), false]; }
      rest -= d;
    }
    const a = pts[pts.length - 2], b = pts[pts.length - 1]; return [b[0], b[1], Math.atan2(b[1] - a[1], b[0] - a[0]), true];
  }
  const polyLen = pts => { let d = 0; for (let k = 0; k < pts.length - 1; k++) d += U.dist(pts[k][0], pts[k][1], pts[k + 1][0], pts[k + 1][1]); return d; };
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
      const w = polyAt(walkPts(L, sp), (t - n.t0) * VW);
      n.px = [w[0], w[1], w[2]]; if (w[3]) { n.st = 'sit'; n.t0 = t; n.px = null; }
    }
    if (n.st === 'sit' && t - n.t0 > 1.2) n.st = 'wait';
    if (n.st === 'wait' && gapFree(L.carX)) { n.st = 'pull'; n.t0 = t; }
    if (n.st === 'pull') {   // передом или задом на левую полосу
      const P0 = [L.carX, L.carY], P1 = [L.carX, y1], P2 = nose ? [L.carX - 5, y1] : [L.carX + 4.5, y1], u = Math.min(1, (t - n.t0) / 1.6), p = bez(P0, P1, P2, u), dv = bezD(P0, P1, P2, u);
      n.cx = p[0]; n.cy = p[1]; n.ca = Math.atan2(dv[1], dv[0]) + (nose ? 0 : Math.PI); n.moving = true;
      if (u >= 1) { n.st = 'drive'; n.t0 = t; n.x0 = P2[0]; n.fx = P2[0]; n.vv = V * .5; n.tp = null; }
    }
    if (n.st === 'drive') { n.cx = roll(n, t, y1, V * 1.2); n.cy = y1; n.ca = Math.PI; n.moving = true; if (n.cx < -16) { n.st = 'away'; n.ret = t + 40 + hash(i, Math.floor(t)) * 360; } }
    if (n.st === 'away' && t >= n.ret && daytime(S)) { n.st = 'back'; n.t0 = t; n.fx = N.W + 16; n.vv = V; n.tp = null; }
    if (n.st === 'back') {   // из тумана справа к своему подъезду
      if (n.fx == null) { n.fx = N.W + 16; n.vv = V; n.tp = null; }
      const stopX = nose ? L.carX - 5 : L.carX + 5, x = roll(n, t, y1, V * 1.2);
      n.cx = Math.max(stopX, x); n.cy = y1; n.ca = Math.PI; n.moving = true; if (x <= stopX) { n.st = 'park'; n.t0 = t; }
    }
    if (n.st === 'park') {   // носом к дому — передом; носом к улице — проехал мимо и сдаёт задом
      const P0 = nose ? [L.carX - 5, y1] : [L.carX + 5, y1], P1 = [L.carX, y1], P2 = [L.carX, L.carY], u = Math.min(1, (t - n.t0) / 1.8), p = bez(P0, P1, P2, u), dv = bezD(P0, P1, P2, u);
      n.cx = p[0]; n.cy = p[1]; n.ca = Math.atan2(dv[1], dv[0]) + (nose ? Math.PI : 0); n.moving = true; if (u >= 1) { n.st = 'in'; n.t0 = t; n.cx = null; n.moving = false; }
    }
    if (n.st === 'in') {   // от машины в дом
      const pts = walkPts(L, sp).slice().reverse(), w = polyAt(pts, Math.max(0, t - n.t0 - .6) * VW);
      n.px = [w[0], w[1], w[2]]; if (w[3]) { n.st = 'home'; n.next = t + 120 + hash(i, Math.floor(t) + 1) * 600; n.px = null; }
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

  // v6.8: уличные фонари. Стоят на межах между участками домов (не на выездах и не на дорожках к двери),
  // столб на тротуаре, длинный вылет над проезжей частью, плафон висит над дорогой. Рисуются верхним слоем
  R.lampXs = function () {
    if(WW.S.site==="ak")return [12,29,77,95,118,144,168,182];if (R._lxs && R._lxsW === N.W) return R._lxs;
    const HS = WW.HS, out = []; if (!HS || !R.houseLayout) return out;
    const n = HS.count(), bad = [];
    for (let i = 0; i < n; i++) { const L = R.houseLayout(i); bad.push([L.dx - .6, L.dx + L.dw + .6], [L.doorX - 1, L.doorX + 1]); }
    const free = x => x > 1.5 && x < N.W - 1.5 && !bad.some(b => x > b[0] && x < b[1]);
    for (let i = 0; i <= n; i++) { const b = i * HS.LW; for (const d of [0, .6, -.6, 1.2, -1.2, 2, -2]) if (free(b + d)) { out.push(b + d); break; } }
    R._lxs = out; R._lxsW = N.W; return out;
  };
  R.LAMP_ARM = 2.6;   // насколько плафон выступает над дорогой от столба
  // v6.8.1: один рисунок уличного фонаря и для улицы, и для покупного фонаря во дворе. Вид сверху: корпус чёрный,
  // свет уходит вниз, на землю, поэтому светлое пятно — под плафоном, а сам плафон сверху тёмный.
  // (x, y) — основание столба, (dx, dy) — куда смотрит вылет, arm — его длина
  R.streetLamp = function (c, x, y, dx, dy, arm, on, shadow) {
    const hx = x + dx * arm, hy = y + dy * arm, a = Math.atan2(dy, dx);
    if (on) { c.save(); c.globalCompositeOperation = 'lighter'; const g = c.createRadialGradient(hx, hy, 0, hx, hy, 3); g.addColorStop(0, 'rgba(255,214,140,.32)'); g.addColorStop(1, 'rgba(255,214,140,0)'); c.fillStyle = g; c.beginPath(); c.arc(hx, hy, 3, 0, 7); c.fill(); c.restore(); }   // пятно света на земле — под всем
    if (shadow && !on) { c.fillStyle = 'rgba(0,0,0,.13)'; c.beginPath(); c.moveTo(x - .08, y); c.lineTo(x + .08, y); c.lineTo(x + .55, y + 1.1); c.lineTo(x + .35, y + 1.2); c.closePath(); c.fill(); }
    c.fillStyle = '#2d3033'; c.beginPath(); c.arc(x, y, .3, 0, 7); c.fill(); c.fillStyle = '#4b5055'; c.beginPath(); c.arc(x, y, .17, 0, 7); c.fill();   // основание и столб
    c.strokeStyle = '#3c4044'; c.lineWidth = .16; c.lineCap = 'round'; c.beginPath(); c.moveTo(x, y); c.lineTo(x + dx * (arm - .45), y + dy * (arm - .45)); c.stroke();   // вылет
    c.save(); c.translate(hx, hy); c.rotate(a);
    if (on) { c.fillStyle = 'rgba(255,225,160,.55)'; c.beginPath(); c.ellipse(0, 0, .7, .42, 0, 0, 7); c.fill(); }   // свет выбивается из-под края корпуса
    c.fillStyle = '#16181a'; c.beginPath(); c.ellipse(0, 0, .62, .34, 0, 0, 7); c.fill();   // корпус «кобра» — сверху чёрный
    c.fillStyle = 'rgba(255,255,255,.12)'; c.beginPath(); c.ellipse(-.12, -.1, .32, .11, 0, 0, 7); c.fill();   // блик на крышке
    c.restore();
  };
  R.lampPosts = function (c, S) {
    if (!S.map || !S.map.plots || (N.SW || 4) < 6) return;
    const y0 = N.STREET + N.SW, by = y0 + .95, on = lit(S);
    for (const x of R.lampXs()) R.streetLamp(c, x, by, 0, -1, R.LAMP_ARM + .2, on, true);
  };
  R.afterCars = function (c, S) {
    if (R.saleSigns) R.saleSigns(c, S);
    if (R.lampPosts) R.lampPosts(c, S);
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
    if(!WW.flow?.active(S)){neighbors(c,S,t);leavers(c,S,t)}else R.flowDepartures=leavers; if(!['ak','ca','chi','co'].includes(S.site)&&!(WW.RD&&WW.RD.active(S)))ambient(c, S, dtR);
  };
})(globalThis.WW);
