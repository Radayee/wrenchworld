// WRENCHWORLD v6.14 — Чикаго: Calumet, мост на 95-й улице. Справа река Калумет: клиенты едут с востока и должны
// переехать разводной мост. Мост поднимают 0–3 раза в день под буксир, баржу или озёрный сухогруз; раз в 40–60 дней
// он застревает поднятым на 3–36 часов. Над участками — ржавая эстакада, слева свалка с магнитным краном,
// у реки участок с причалом и своим въездом с набережной. Соль на дорогах: ржавчины вдвое больше.
(function (WW) {
  'use strict';
  const M = WW.M614, U = WW.U, D = WW.D, N = WW.N, R = WW.R, TR = WW.TR, G = WW.G;
  const { rr, dot, sh } = M;
  const X0 = 22, Y0 = 6, PW = 25, PH = 18, ST = Y0 + 3 * PH, W = 196, H = 92;
  const PX = i => X0 + (i % 3) * PW, PY = i => Y0 + Math.floor(i / 3) * PH;
  const QX = [X0 + 3 * PW, X0 + 3 * PW + 4];      // набережная (дорога вдоль реки)
  const RV = [QX[1] + 1, QX[1] + 23];            // река
  const BR = [RV[0] - 2, RV[1] + 2];             // мост с подходами
  const RC = (RV[0] + RV[1]) / 2;
  const VESSELS = {
    tug: { n: 'Буксир', dur: [20, 35], L: 9 },
    barge: { n: 'Баржа с буксиром', dur: [40, 65], L: 26 },
    laker: { n: 'Озёрный сухогруз', dur: [60, 90], L: 46 },
    tow: { n: 'Буксир с тремя баржами', dur: [90, 120], L: 62 }
  };

  // ---------- пропы ----------
  M.prop('scrap', 4, 3, 'Куча металлолома', c => { sh(c, 2, 1.4); const r = U.mk(7); for (let i = 0; i < 26; i++) { c.fillStyle = ['#6b5a4a', '#7d6a55', '#5a5048', '#8a7560', '#4a4038'][i % 5]; c.save(); c.translate((r() - .5) * 3.4, (r() - .5) * 2.2); c.rotate(r() * 3); c.fillRect(-.4, -.12, .8, .24); c.restore(); } });
  M.prop('crusher', 4, 3, 'Пресс для кузовов', c => { sh(c, 2, 1.5); c.fillStyle = '#2f5a8a'; rr(c, -2, -1.5, 4, 3, .2); c.fill(); c.fillStyle = '#1f3d5e'; c.fillRect(-1.4, -1, 2.8, 2); c.fillStyle = '#9aa0a6'; c.fillRect(-1.2, -.3, 2.4, .6); });
  M.prop('bollard', 1, 1, 'Кнехт', c => { dot(c, 0, 0, .3, '#2b2b2b'); dot(c, 0, 0, .18, '#4a4a4a'); }, false);
  M.prop('coilstack', 3, 2, 'Рулоны стали', c => { for (let i = 0; i < 3; i++) { dot(c, -1 + i, 0, .48, '#7f868c'); c.strokeStyle = '#5a6066'; c.lineWidth = .05; for (const r0 of [.35, .22]) { c.beginPath(); c.arc(-1 + i, 0, r0, 0, 7); c.stroke(); } } });
  M.prop('pallets', 2, 1, 'Поддоны', c => { sh(c, 1, .45); c.fillStyle = '#a07a4a'; rr(c, -.95, -.42, 1.9, .84, .04); c.fill(); c.strokeStyle = 'rgba(0,0,0,.3)'; c.lineWidth = .04; for (let x = -.8; x < .9; x += .3) { c.beginPath(); c.moveTo(x, -.4); c.lineTo(x, .4); c.stroke(); } });

  // ---------- состояние ----------
  const PS = () => { const st = M.st(); return st.chi || (st.chi = { day: -1, plan: [], ev: null, stuck: null, nextStuck: null, el: null, elNext: 0, crane: 0 }); };
  function planDay(s) {
    const p = PS(), d0 = s.day * 1440; p.day = s.day; p.plan = [];
    if (p.nextStuck == null) p.nextStuck = s.day + U.ri(40, 60);
    const n = U.wpick ? U.wpick([0, 1, 2, 3], q => [2, 4, 3, 1][q]) : U.ri(0, 3); let t = U.ri(360, 620);
    for (let k = 0; k < n && t < 1260; k++) { const kind = U.wpick ? U.wpick(Object.keys(VESSELS), q => ({ tug: 4, barge: 3, laker: 1.5, tow: 1.5 })[q]) : U.pick(Object.keys(VESSELS)); p.plan.push({ t: d0 + t, kind }); t += U.ri(150, 330); }
    if (s.day >= p.nextStuck) { p.stuckAt = d0 + U.ri(420, 1000); p.nextStuck = s.day + U.ri(40, 60); }
  }
  function startEv(kind, t) {
    const v = VESSELS[kind], dur = U.ri(v.dur[0], v.dur[1]);
    PS().ev = { kind, t0: t, dur, dir: U.chance(.5) ? 1 : -1, stick: false };
    WW.emit('sound', 'bell'); G.toast('🌉 Разводят мост на 95-й: идёт ' + kindName(kind) + '. С востока не проехать.', 'info');
  }
  const kindName = k => ({ tug: 'буксир', barge: 'баржа с буксиром', laker: 'озёрный сухогруз', tow: 'буксир с тремя баржами' })[k];
  // мост: 0 — опущен, 1 — поднят. Фазы: 3 мин шлагбаумы, 4 мин подъём, проход судна, 4 мин опускание
  function bridgeState(t) {
    const p = PS(), sk = p.stuck;
    if (sk && t < sk.t1) return { up: 1, gates: true, stuck: true };
    const e = p.ev; if (!e) return { up: 0, gates: false };
    const m = t - e.t0;
    if (m < 0 || m > e.dur) return { up: 0, gates: false };
    if (m < 3) return { up: 0, gates: true };
    if (m < 7) return { up: (m - 3) / 4, gates: true };
    if (m > e.dur - 4) { if (e.stick) return { up: 1, gates: true }; return { up: Math.max(0, (e.dur - m) / 4), gates: true }; }
    return { up: 1, gates: true };
  }
  // судно: нос подходит к мосту, когда тот поднят, корма уходит перед опусканием
  function vesselPos(e, t) {
    const v = VESSELS[e.kind], L = v.L, tA = e.t0 + 8, tB = e.t0 + e.dur - 5, span = (ST + 8) - (ST - 2) + L, sp = span / Math.max(4, tB - tA);
    const d = (t - tA) * sp;   // сколько прошёл нос от точки «перед мостом»
    return e.dir > 0 ? { y: ST - 2 + d, dir: 1, L } : { y: ST + 8 - d, dir: -1, L };   // y — нос
  }
  const closed = t => bridgeState(t).gates;
  // эстакада: короткий состав проходит раз в 30–60 мин
  const EL_Y = 1.5;

  const P7 = [PX(7), PY(7)];
  M.site('calu', {
    info: { i: '🌉', n: 'Чикаго · Calumet, 95-я улица', d: 'Клиенты едут с востока через разводной мост: его поднимают 0–3 раза в день под буксиры, баржи и озёрные сухогрузы, а раз в 40–60 дней он застревает на 3–36 часов. Участок у реки с причалом даёт свой въезд с набережной. Соль на дорогах — ржавчины вдвое больше.' },
    plotNames: ['свалка с магнитным краном', 'склад поддонов', 'склад стальных рулонов', 'бывшая шиномонтажка', 'таверна «Calumet»', 'причал у реки', 'покрасочный цех', 'твой гараж', 'пустырь у моста'],
    rust: 2,
    outer: [   // соседи: слева цех и склад профсоюза, за рекой — сталелитейный, свалка, склад, стоянка рабочих
      { x: -3, y: Y0, w: 25, h: PH, k: 'factory', col: '#6b4a3a' }, { x: -3, y: Y0 + PH, w: 25, h: PH, k: 'parking', sign: 'UNION HALL', signCol: '#1f4fa0' }, { x: -3, y: Y0 + 2 * PH, w: 25, h: PH, k: 'warehouse', col: '#7a4a3a' },
      { x: RV[1] + 2, y: Y0, w: 25, h: PH, k: 'factory', col: '#5a4a42' }, { x: RV[1] + 27, y: Y0, w: 25, h: PH, k: 'factory', col: '#4e4a48' }, { x: RV[1] + 52, y: Y0, w: 25, h: PH, k: 'yard', col: '#6a6558' },
      { x: RV[1] + 2, y: Y0 + PH, w: 25, h: PH, k: 'scrap' }, { x: RV[1] + 27, y: Y0 + PH, w: 25, h: PH, k: 'warehouse', col: '#8f959b' }, { x: RV[1] + 52, y: Y0 + PH, w: 25, h: PH, k: 'parking' },
      { x: RV[1] + 2, y: Y0 + 2 * PH, w: 25, h: PH, k: 'diner', sign: 'POLISH DELI', accent: '#c62828' }, { x: RV[1] + 27, y: Y0 + 2 * PH, w: 25, h: PH, k: 'church' }, { x: RV[1] + 52, y: Y0 + 2 * PH, w: 25, h: PH, k: 'trailers', col: '#7e7b74' }
    ],
    finish: ['#a7a49d', '#9d9a93', '#7a3426', '#3b3d40'],
    dims: { W, H, street: ST, sw: 6, housesN: Math.floor((RV[0] - 3) / 13), plots: { c: 3, r: 3, x0: X0, y0: Y0, pw: PW, ph: PH, own: [7], lock: [0, 4] }, joins: {}, pmod: { 1: .9, 2: 1.0, 3: .85, 5: 1.4, 6: 1.1, 8: 1.2 }, spots: M.garageSpots(P7[0], P7[1]) },
    layout(m, k, gate) {
      const at = i => M.at(m, k, gate, PX(i), PY(i));
      // 7 — твой гараж
      M.garage(at(7), q => { q.obj('trophies', 18, 1); q.obj('plant', 23, 1); q.obj('bin_gen', 1, 0); q.obj('tires', 0, 2); q.obj('barrel', 0, 4); q.obj('lamp', 0, 9, 3); });
      // 0 — свалка: кран с магнитом, кучи лома, пресс
      { const q = at(0); q.fill('road', 0, 0, 24, 17); q.obj('scrap', 1, 1); q.obj('scrap', 6, 2); q.obj('scrap', 1, 6); q.obj('crusher', 17, 1); q.obj('scrap', 12, 10); q.obj('oldcar', 20, 10); q.obj('oldcar', 22, 11); }
      // 1 — склад поддонов: кирпичный пакгауз
      { const q = at(1); q.box(1, 1, 18, 9, q.gate(7, 11, 9)); q.fill('road', 0, 10, 24, 17); q.fill('road', 7, 8, 11, 9); q.obj('pallets', 20, 2); q.obj('pallets', 20, 4); q.obj('pallets', 20, 6); q.obj('yard', 1, 12); }
      // 2 — склад стальных рулонов: открытая площадка
      { const q = at(2); q.fill('road', 0, 0, 24, 17); q.obj('coilstack', 2, 2); q.obj('coilstack', 7, 2); q.obj('coilstack', 2, 5); q.box(14, 1, 23, 8, [[18, 8]]); q.obj('yard', 2, 10); }
      // 3 — бывшая шиномонтажка
      { const q = at(3); q.box(2, 1, 14, 7, q.gate(5, 9, 7)); q.fill('road', 0, 8, 24, 17); q.fill('road', 5, 6, 9, 7); q.obj('tires', 16, 1); q.obj('tires', 17, 1); q.obj('tires', 16, 2); q.obj('yard', 19, 10); q.obj('bin_gen', 1, 9); }
      // 4 — таверна «Calumet»: кирпич, неон, парковка
      { const q = at(4); q.box(2, 1, 16, 9, [[9, 9]]); q.fill('road', 0, 11, 24, 17); q.obj('neon', 18, 3); q.obj('bench', 18, 7); q.obj('bin_gen', 22, 1); }
      // 5 — причал: кнехты у воды, склад, ворота на набережную справа
      { const q = at(5); q.box(1, 1, 13, 8, q.gate(5, 9, 8)); q.fill('road', 0, 9, 24, 17); q.fill('road', 14, 2, 24, 8); q.fill('road', 5, 7, 9, 8); q.obj('yard', 1, 11); q.obj('pallets', 16, 10); q.obj('container', 15, 14); }
      // 6 — покрасочный цех: длинный корпус
      { const q = at(6); q.box(1, 1, 22, 9, q.gate(9, 13, 9)); q.fill('road', 0, 10, 24, 17); q.fill('road', 9, 8, 13, 9); q.obj('yard', 2, 12); q.obj('barrel', 20, 11); q.obj('barrel', 21, 11); }
      // 8 — пустырь у моста: бурьян и одна брошенная машина
      { const q = at(8); q.fill('road', 0, 12, 24, 17); q.obj('yard', 3, 4); q.obj('yard', 9, 4); q.obj('tree', 16, 3); q.obj('tree', 19, 7); q.obj('billboard', 14, 11); }
      // набережная: дорога вдоль реки на север, к порту
      k.fill('road', QX[0], 0, QX[1], ST - 1);
      for (let y = 4; y < ST - 2; y += 6) k.obj('bollard', RV[0] - 1, y);
      // восточный берег: сталелитейный цех и склады

    },
    road() {
      return {
        tracks: [{ id: 'L0', ax: 'h', c: ST + 1.5, dir: -1, lo: -14, hi: W + 14, rate: .45 }, { id: 'L1', ax: 'h', c: ST + 4.5, dir: 1, lo: -14, hi: W + 14, rate: .45 }],
        holds: () => closed(TR.abs()) ? [{ t: 'L0', s: BR[1] + 2.5 }, { t: 'L1', s: BR[0] - 2.5 }] : [],
        dens: () => (PS().stuck && TR.abs() < PS().stuck.t1 ? .5 : 1),
        kind(tr, r) { return r() < .2 ? { opt: { body: /pickup|van|wagon/ } } : null; }
      };
    },
    tick(s, st, dt, t) {
      const p = PS(); if (p.day !== s.day) planDay(s);
      const e = p.ev;
      if (e && t >= e.t0 + e.dur && !e.stick) p.ev = null;
      if (!p.ev && p.plan.length && t >= p.plan[0].t) startEv(p.plan.shift().kind, t);
      if (p.stuckAt && t >= p.stuckAt && !p.stuck) { const h = U.ri(3, 36); p.stuck = { t0: t, t1: t + h * 60, h }; p.stuckAt = null; if (!p.ev) startEv('tug', t); p.ev.stick = true; G.note('🌉 Мост на 95-й заклинило в поднятом положении. Ремонтники говорят: часов ' + (h < 12 ? 'несколько' : 'на сутки') + '. С востока пока не проехать — клиенты едут в объезд по 106-й, меньше и слева.', 'bad'); }
      if (p.stuck && t >= p.stuck.t1) { p.stuck = null; if (p.ev) p.ev.stick = false, p.ev.dur = t - p.ev.t0 + 4; G.note('🌉 Мост на 95-й починили и опустили.', 'good'); }
      // поезд на эстакаде
      if (!p.el && t >= p.elNext) { p.el = { t0: t, dir: U.chance(.5) ? 1 : -1 }; p.elNext = t + U.ri(30, 60); }
      if (p.el && t > p.el.t0 + 5) p.el = null;
    },
    blocked: () => closed(TR.abs()),
    flow: () => { const p = PS(); return p.stuck && TR.abs() < p.stuck.t1 ? .45 : 1; },
    altClient: () => {
      const p = PS(), t = TR.abs();
      if (p.stuck && t < p.stuck.t1) return { from: [.5, ST + 4.5], exit: [.5, ST + 1.5, [[-12, ST + 1.5]]] };   // объезд по 106-й: приезжают слева
      if (M.owns(5) && U.chance(.35)) return { from: [QX[0] + 1.5, .5], exit: [QX[0] + 3.5, .5, [[QX[0] + 3.5, -12]]] };   // с набережной, мимо моста
      return null;
    },
    nbObst: () => closed(TR.abs()) ? [{ x: BR[1] + 3, y: ST + 1.5 }, { x: BR[1] + 3, y: ST + 4.5 }] : [],
    zones: () => closed(TR.abs()) ? [[BR[0] - 2, ST, BR[1] + 2, ST + 6]] : [],
    debug: [['tug'], ['barge'], ['laker'], ['tow'], ['stuck'], ['fix']],
    trigger(s, st, k) {
      const p = PS(), t = TR.abs();
      if (VESSELS[k]) { if (!p.ev) startEv(k, t); return; }
      if (k === 'stuck') { p.stuckAt = t; return; }
      if (k === 'fix' && p.stuck) p.stuck.t1 = t;
    },
    plotCars(PC, s) {
      const pool = Object.values(D.models).filter(m => m.y[0] <= s.year - 2);
      s.plotCars = {};
      for (const [k, n, q] of [[1, 1, 'project'], [2, 1, 'project'], [3, 1, 'junk'], [5, 1, 'project'], [6, 1, 'project'], [8, 2, 'junk']]) {
        const sl = PC.slotsOf(k).slice(0, n); if (!sl.length) continue;
        s.plotCars[k] = sl.map(x => { const md = U.pick(pool); return M.rustFix(PC.make({ model: md.id, year: U.ri(md.y[0], Math.min(s.year - 1, md.y[1] || s.year - 1)), q, note: 'Вместе с участком. Чикагская соль своё дело сделала.' }, x)); });
      }
    },
    ground(c, s) {
      const P = s.map.plots;
      c.fillStyle = '#7e7b74'; c.fillRect(-60, -60, W + 120, H + 120);
      M.speckle(c, -50, -50, W + 100, H + 100, 1400, 'rgba(40,36,30,.18)', .6, 81); M.speckle(c, -50, -50, W + 100, H + 100, 400, 'rgba(90,110,60,.25)', .5, 82);
      const tone = { 0: '#6f675d', 1: '#8c8a84', 2: '#85827b', 3: '#8f8c85', 4: '#8a857d', 5: '#83817b', 6: '#8d8a83', 8: '#7d8a6a' };
      for (let i = 0; i < 9; i++) { const r0 = N.plotRect(i, s.map); c.fillStyle = P.own.includes(i) ? '#a29f98' : tone[i]; c.fillRect(r0[0], r0[1], PW, PH); }
      // река и набережная
      c.fillStyle = '#5e5a52'; c.fillRect(QX[0], -60, QX[1] - QX[0] + 1, ST + 60); c.fillStyle = '#7b766c'; c.fillRect(RV[0] - 1, -60, 1, H + 120); c.fillRect(RV[1], -60, 1, H + 120);
      const T = performance.now() / 1000; c.fillStyle = '#3d5560'; c.fillRect(RV[0], -60, RV[1] - RV[0], H + 120);
      c.strokeStyle = 'rgba(200,220,225,.25)'; c.lineWidth = .08; for (let i = 0; i < 30; i++) { const x = RV[0] + 1 + (i * 7.3) % (RV[1] - RV[0] - 2), y = ((i * 13 + T * 1.5) % (H + 40)) - 20; c.beginPath(); c.moveTo(x, y); c.lineTo(x + .6, y + 1.2); c.stroke(); }
      // улица и подходы к мосту
      c.fillStyle = '#3f4144'; c.fillRect(-60, ST, BR[0] + 60, 6); c.fillRect(BR[1], ST, W + 60, 6);
      c.strokeStyle = '#e8d36a'; c.lineWidth = .12; c.setLineDash([1.4, 1.2]); c.beginPath(); c.moveTo(-60, ST + 3); c.lineTo(BR[0], ST + 3); c.moveTo(BR[1], ST + 3); c.lineTo(W + 60, ST + 3); c.stroke(); c.setLineDash([]);
      c.fillStyle = '#b8b4ab'; c.fillRect(-60, ST + 6, W + 120, 1.2); c.fillStyle = '#6c6962'; c.fillRect(-60, ST + 7.2, RV[0] + 59, 30); c.fillRect(RV[1] + 1, ST + 7.2, W + 60, 30);
      c.fillStyle = 'rgba(0,0,0,.25)'; c.fillRect(-60, EL_Y + 2.6, W + 120, 1.2);   // тень эстакады
    },
    under(c, s) {
      { const b = bridgeState(TR.abs()); if (b.up < .05) { c.fillStyle = '#46484c'; c.fillRect(BR[0], ST - .6, BR[1] - BR[0], 7.2); c.fillStyle = 'rgba(0,0,0,.15)'; for (let x = BR[0]; x < BR[1]; x += .8) c.fillRect(x, ST - .6, .06, 7.2); c.strokeStyle = '#e8d36a'; c.lineWidth = .12; c.setLineDash([1.4, 1.2]); c.beginPath(); c.moveTo(BR[0], ST + 3); c.lineTo(BR[1], ST + 3); c.stroke(); c.setLineDash([]); } }   // полотно моста — под машинами
      M.parked(c, s, [0, 1, 2].map(i => ({ x: PX(4) + 4 + i * 5, y: PY(4) + 14, ang: -Math.PI / 2, key: 'tavern' + i + ':' + s.day })));
      M.parked(c, s, [{ x: PX(1) + 21, y: PY(1) + 13, ang: Math.PI / 2, key: 'pallet:' + (s.day >> 2) }]);
    },
    over(c, s, st, t) {
      const p = PS(), b = bridgeState(t), T = performance.now(), blink = T % 900 < 450;
      // судно на реке
      if (p.ev) { const v = vesselPos(p.ev, t), x = RC; drawVessel(c, p.ev.kind, x, v.y, v.dir); if (v.y > -60 && v.y < H + 60) { M.loop('chihorn', 'diesel', M.near(x, v.y) * .9); M.caption(c, x + 8, v.y - v.dir * 3, '⚓ ' + VESSELS[p.ev.kind].n); } } else M.loop('chihorn', 'diesel', 0);
      if (p.ev && !p.ev.honked && t - p.ev.t0 > 6) { p.ev.honked = 1; M.horn(110, 147, 1.6); }
      // мост сверху: поднятые крылья (машин на них нет) и зелёные фермы — фермы над машинами, полотно под ними (в under)
      const span = BR[1] - BR[0], half = span / 2, up = b.up;
      for (const side of [-1, 1]) {
        const x0 = side < 0 ? BR[0] : BR[1], len = half * (1 - up * .85), xa = side < 0 ? x0 : x0 - len;
        if (up > .05) { c.fillStyle = 'rgba(0,0,0,.35)'; c.fillRect(xa + (side < 0 ? 0 : -up * 2), ST - .6 + up * 1.5, len, 7.2); const g = Math.round(70 - up * 25); c.fillStyle = `rgb(${g},${g + 2},${g + 6})`; c.fillRect(xa, ST - .6, len, 7.2); }
        c.fillStyle = '#2e5a3a'; c.fillRect(xa, ST - .6, len, .5); c.fillRect(xa, ST + 6.1, len, .5);
        c.strokeStyle = 'rgba(46,90,58,.75)'; c.lineWidth = .1; for (let x = xa; x < xa + len - .5; x += 2.8) { c.beginPath(); c.moveTo(x, ST - .35); c.lineTo(x + 1.4, ST + .1); c.lineTo(x + 2.8, ST - .35); c.moveTo(x, ST + 6.35); c.lineTo(x + 1.4, ST + 5.9); c.lineTo(x + 2.8, ST + 6.35); c.stroke(); }
      }
      // будки операторов и шлагбаумы поперёк полос
      c.fillStyle = '#d8d2c2'; rr(c, BR[0] - 5, ST - 3, 3, 2, .2); c.fill(); rr(c, BR[1] + 2, ST + 7, 3, 2, .2); c.fill();
      M.gateArm(c, BR[1] + 1, ST - .5, 3, 1, b.gates, blink); M.gateArm(c, BR[0] - 1, ST + 6.5, 3, -1, b.gates, blink);
      M.loop('chibell', 'bell', b.gates && b.up < 1 && !b.stuck ? M.near(RC, ST) * .7 : 0);
      if (b.stuck) { const x = BR[1] + 6, y = ST + 4.5; R.drawFake(c, M.spec('repair', s.year, { body: /pickup/ }), x, y, 0); M.beacon(c, x - .6, y - .9, 'rgb(255,170,20)', blink, .2); M.beacon(c, x + .6, y - .9, 'rgb(255,170,20)', !blink, .2); M.caption(c, RC, ST - 4, '🔧 Мост заклинило: ремонт · ещё ~' + Math.max(1, Math.round((p.stuck.t1 - t) / 60)) + ' ч'); }
      else if (b.gates) M.caption(c, RC, ST - 4, '🌉 Мост разведён');
      // эстакада выше всего: опоры, пролёты, шпалы
      for (let x = -56; x < W + 60; x += 8) { c.fillStyle = '#6b3d2a'; c.fillRect(x, EL_Y - 1.6, .8, 3.2); }
      c.fillStyle = '#7a4a32'; c.fillRect(-60, EL_Y - 1.4, W + 120, .5); c.fillRect(-60, EL_Y + .9, W + 120, .5); c.fillStyle = '#5a4a3e'; for (let x = -60; x < W + 60; x += .9) c.fillRect(x, EL_Y - .9, .3, 1.8);
      M.speckle(c, -50, EL_Y - 1.4, W + 100, 2.8, 300, 'rgba(150,80,40,.45)', .25, 83);
      // поезд на эстакаде
      if (p.el) { const f = (t - p.el.t0) / 5, x = p.el.dir > 0 ? -40 + f * (W + 80) : W + 40 - f * (W + 80); for (let kk = 0; kk < 4; kk++) { const cx = x - p.el.dir * kk * 6.4; c.fillStyle = '#b8bcc0'; rr(c, cx - 3, EL_Y - 1, 6, 2, .3); c.fill(); c.fillStyle = '#8a2a2a'; c.fillRect(cx - 3, EL_Y - .15, 6, .3); c.fillStyle = 'rgba(40,60,80,.6)'; for (let w = -2.4; w < 2.6; w += 1.2) c.fillRect(cx + w, EL_Y - .8, .7, .45); } M.loop('chiel', 'motor', M.near(x, EL_Y) * .7); } else M.loop('chiel', 'motor', 0);
      // магнитный кран над свалкой
      { const r0 = N.plotRect(0, s.map), cx = r0[0] + 15, cy = r0[1] + 9, a = Math.sin(T / 2600) * 1.3, bx = cx + Math.cos(a) * 8, by = cy + Math.sin(a) * 5; c.fillStyle = '#d6a520'; rr(c, cx - 1.6, cy - 1.2, 3.2, 2.4, .3); c.fill(); c.strokeStyle = '#c49418'; c.lineWidth = .35; c.beginPath(); c.moveTo(cx, cy); c.lineTo(bx, by); c.stroke(); dot(c, bx, by, .9, '#3a3a3a'); dot(c, bx, by, .5, '#555'); }
      if (!M.owns(5)) M.caption(c, QX[0] + 2, PY(5) + 3, '🔒 въезд с набережной — купи причал', 'rgba(120,200,255,.9)');
    }
  });

  // дома Чикаго: кирпичные бунгало с вальмовой крышей и двухквартирники с плоской крышей, крыльцо к улице, деревянная лестница сзади
  const baseHA = R.houseArt;
  R.houseArt = function (c, S, i, HL, night) {
    if (S.site !== 'calu') return baseHA ? baseHA.apply(this, arguments) : false;
    const { hx, hy, hw, hh, r } = HL, x = hx, y = hy, w = hw, h = hh + .8, two = i % 3 !== 1;
    const brick = ['#8a4a36', '#7a3f2e', '#9a5a3e', '#6e3a2c', '#a0603e'][i % 5];
    c.fillStyle = 'rgba(0,0,0,.3)'; c.fillRect(x + .4, y + .5, w, h);
    c.fillStyle = brick; c.fillRect(x, y, w, h);
    if (two) {   // плоская крыша с парапетом, вытяжки, кондиционер
      c.fillStyle = '#3c3d40'; c.fillRect(x + .35, y + .35, w - .7, h - .7); c.fillStyle = 'rgba(255,255,255,.06)'; for (let k = 0; k < 4; k++) c.fillRect(x + .35, y + .6 + k * (h - 1) / 4, w - .7, .08);
      c.fillStyle = '#8a8d92'; c.fillRect(x + w - 1.6, y + h - 1.8, 1, .8); c.fillStyle = '#5a5d61'; c.fillRect(x + .9, y + .9, .5, .5); c.fillRect(x + 2.2, y + .9, .5, .5);
      c.fillStyle = '#d8d2c2'; c.fillRect(x + w / 2 - 1.2, y - .3, 2.4, .5);   // каменная перемычка над входом
    } else {   // бунгало: вальма, тёмная черепица
      c.fillStyle = '#4a3a32'; c.beginPath(); c.moveTo(x - .2, y - .1); c.lineTo(x + w + .2, y - .1); c.lineTo(x + w - h * .45, y + h / 2); c.lineTo(x + w + .2, y + h + .1); c.lineTo(x - .2, y + h + .1); c.lineTo(x + h * .45, y + h / 2); c.closePath(); c.fill();
      c.strokeStyle = 'rgba(0,0,0,.35)'; c.lineWidth = .08; c.beginPath(); c.moveTo(x + h * .45, y + h / 2); c.lineTo(x + w - h * .45, y + h / 2); c.moveTo(x - .2, y - .1); c.lineTo(x + h * .45, y + h / 2); c.lineTo(x - .2, y + h + .1); c.moveTo(x + w + .2, y - .1); c.lineTo(x + w - h * .45, y + h / 2); c.lineTo(x + w + .2, y + h + .1); c.stroke();
      c.fillStyle = '#6b3d2a'; c.fillRect(x + w * .7, y + .6, .7, .7);   // труба
    }
    // крыльцо к улице и деревянная лестница сзади
    c.fillStyle = '#b8b2a4'; c.fillRect(HL.doorX - .8, y - 1.1, 1.6, 1.1); c.fillStyle = '#9a9488'; c.fillRect(HL.doorX - .8, y - .5, 1.6, .15);
    c.fillStyle = '#8a6a4a'; c.fillRect(x + w - 2.4, y + h, 2, 1.6); c.fillStyle = 'rgba(0,0,0,.25)'; for (let k = 0; k < 4; k++) c.fillRect(x + w - 2.4, y + h + k * .4, 2, .06);
    if (night) { c.fillStyle = 'rgba(255,210,120,.55)'; c.fillRect(HL.doorX - .25, y - .2, .5, .2); }
    return true;
  };
  function drawVessel(c, kind, x, y, dir) {
    c.save(); c.translate(x, y); if (dir < 0) c.scale(1, -1);   // нос смотрит по ходу (вниз при dir>0)
    const hull = (w, l, col, deck) => { sh(c, w / 2, l / 2); c.fillStyle = col; c.beginPath(); c.moveTo(-w / 2, -l); c.lineTo(w / 2, -l); c.lineTo(w / 2, -1.2); c.quadraticCurveTo(0, .6, -w / 2, -1.2); c.closePath(); c.fill(); if (deck) { c.fillStyle = deck; c.fillRect(-w / 2 + .4, -l + .4, w - .8, l - 2); } };
    if (kind === 'tug') { hull(4, 9, '#1f2f3a'); c.fillStyle = '#c62828'; c.fillRect(-1.4, -6, 2.8, 3); c.fillStyle = '#f4f1ea'; c.fillRect(-1.1, -5.6, 2.2, 1.3); }
    else if (kind === 'laker') { hull(8, 46, '#7a2a22', '#5a4a3e'); for (let k = 0; k < 9; k++) { c.fillStyle = '#6b5a4a'; c.fillRect(-3, -40 + k * 4, 6, 2.6); } c.fillStyle = '#f4f1ea'; c.fillRect(-3, -45, 6, 3.5); c.fillStyle = '#222'; c.fillRect(-.6, -44, 1.2, 1.2); }
    else { const n = kind === 'tow' ? 3 : 1; for (let k = 0; k < n; k++) { c.save(); c.translate(0, -k * 17.5); c.fillStyle = 'rgba(0,0,0,.25)'; c.fillRect(-3.5, -16.6, 7.6, 17); c.fillStyle = '#5b4a3a'; c.fillRect(-3.8, -17, 7.6, 17); c.fillStyle = ['#3a3a3a', '#7a6a4a', '#555'][k % 3]; c.fillRect(-3.2, -16.4, 6.4, 15.8); c.restore(); } c.save(); c.translate(0, -n * 17.5 + .4); hull(4, 9, '#1f2f3a'); c.fillStyle = '#e8a12a'; c.fillRect(-1.4, -6, 2.8, 3); c.fillStyle = '#f4f1ea'; c.fillRect(-1.1, -5.6, 2.2, 1.3); c.restore(); }   // толкач сзади, баржи впереди
    c.restore();
  }

  M.tr([
    ['Чикаго · Calumet, 95-я улица', 'Chicago · Calumet, 95th Street', 'Chicago · Calumet, calle 95', 'Чикаго · Calumet, 95-та вулиця'],
    ['Клиенты едут с востока через разводной мост: его поднимают 0–3 раза в день под буксиры, баржи и озёрные сухогрузы, а раз в 40–60 дней он застревает на 3–36 часов. Участок у реки с причалом даёт свой въезд с набережной. Соль на дорогах — ржавчины вдвое больше.', 'Customers come from the east over a bascule bridge: it opens 0–3 times a day for tugs, barges and lake freighters, and every 40–60 days it gets stuck for 3–36 hours. The riverside lot with the dock has its own entrance from the quay. Road salt doubles the rust.', 'Los clientes llegan del este por un puente levadizo: se abre 0–3 veces al día para remolcadores, barcazas y cargueros de los Grandes Lagos, y cada 40–60 días se atora 3–36 horas. El lote del muelle tiene su propia entrada por el malecón. La sal de las calles duplica el óxido.', 'Клієнти їдуть зі сходу через розвідний міст: його піднімають 0–3 рази на день для буксирів, барж і озерних суховантажів, а раз на 40–60 днів він застрягає на 3–36 годин. Ділянка біля річки з причалом має свій в’їзд з набережної. Сіль на дорогах — іржі вдвічі більше.'],
    ['свалка с магнитным краном', 'scrap yard with magnet crane', 'yonke con grúa magnética', 'звалище з магнітним краном'], ['склад поддонов', 'pallet warehouse', 'bodega de tarimas', 'склад піддонів'], ['склад стальных рулонов', 'steel coil yard', 'patio de rollos de acero', 'склад сталевих рулонів'], ['бывшая шиномонтажка', 'old tire shop', 'antigua llantera', 'колишній шиномонтаж'],
    ['таверна «Calumet»', 'Calumet Tavern', 'Taberna Calumet', 'таверна Calumet'], ['причал у реки', 'riverside dock', 'muelle del río', 'причал біля річки'], ['покрасочный цех', 'paint shop', 'taller de pintura', 'фарбувальний цех'], ['пустырь у моста', 'vacant lot by the bridge', 'terreno junto al puente', 'пустир біля мосту'],
    ['🌉 Мост разведён', '🌉 Bridge is up', '🌉 Puente levantado', '🌉 Міст розведено'], ['🔒 въезд с набережной — купи причал', '🔒 quay entrance — buy the dock', '🔒 entrada por el malecón — compra el muelle', '🔒 в’їзд з набережної — купи причал'],
    ['🌉 Мост на 95-й починили и опустили.', '🌉 The 95th Street bridge is fixed and down again.', '🌉 Arreglaron y bajaron el puente de la 95.', '🌉 Міст на 95-й полагодили й опустили.'],
    ['Вместе с участком. Чикагская соль своё дело сделала.', 'Comes with the lot. Chicago road salt did its job.', 'Viene con el lote. La sal de Chicago hizo lo suyo.', 'Разом із ділянкою. Чиказька сіль зробила своє.'],
    ['⚓ Буксир', '⚓ Tug', '⚓ Remolcador', '⚓ Буксир'], ['⚓ Баржа с буксиром', '⚓ Barge and tug', '⚓ Barcaza con remolcador', '⚓ Баржа з буксиром'], ['⚓ Озёрный сухогруз', '⚓ Lake freighter', '⚓ Carguero de los Lagos', '⚓ Озерний суховантаж'], ['⚓ Буксир с тремя баржами', '⚓ Tug with three barges', '⚓ Remolcador con tres barcazas', '⚓ Буксир з трьома баржами'],
    ['Куча металлолома', 'Scrap pile', 'Montón de chatarra', 'Купа металобрухту'], ['Пресс для кузовов', 'Car crusher', 'Prensa de autos', 'Прес для кузовів'], ['Кнехт', 'Bollard', 'Bita', 'Кнехт'], ['Рулоны стали', 'Steel coils', 'Rollos de acero', 'Рулони сталі'], ['Поддоны', 'Pallets', 'Tarimas', 'Піддони'],
    ...['буксир', 'баржа с буксиром', 'озёрный сухогруз', 'буксир с тремя баржами'].map((k, i) => ['🌉 Разводят мост на 95-й: идёт ' + k + '. С востока не проехать.', '🌉 The 95th Street bridge is going up for a ' + ['tug', 'barge and tug', 'lake freighter', 'tug with three barges'][i] + '. No way through from the east.', '🌉 Levantan el puente de la 95: pasa ' + ['un remolcador', 'una barcaza con remolcador', 'un carguero de los Lagos', 'un remolcador con tres barcazas'][i] + '. Desde el este no se pasa.', '🌉 Розводять міст на 95-й: іде ' + ['буксир', 'баржа з буксиром', 'озерний суховантаж', 'буксир з трьома баржами'][i] + '. Зі сходу не проїхати.']),
    ...['несколько', 'на сутки'].map((w, i) => ['🌉 Мост на 95-й заклинило в поднятом положении. Ремонтники говорят: часов ' + w + '. С востока пока не проехать — клиенты едут в объезд по 106-й, меньше и слева.', '🌉 The 95th Street bridge is stuck up. The crew says ' + ['a few hours', 'about a day'][i] + '. Nobody gets through from the east — customers detour via 106th: fewer, and from the left.', '🌉 El puente de la 95 se atoró arriba. La cuadrilla dice que ' + ['unas horas', 'como un día'][i] + '. Desde el este no se pasa: los clientes rodean por la 106, menos y por la izquierda.', '🌉 Міст на 95-й заклинило в піднятому положенні. Ремонтники кажуть: ' + ['кілька годин', 'на добу'][i] + '. Зі сходу не проїхати — клієнти їдуть в об’їзд по 106-й, менше й ліворуч.'])
  ]);
  if (WW.I18n && !WW.I18n._chi614) {
    WW.I18n._chi614 = 1; const re = /^🔧 Мост заклинило: ремонт · ещё ~(\d+) ч$/, baseT = WW.I18n.text;
    WW.I18n.text = function (s) { if (typeof s === 'string' && WW.I18n.language !== 'ru') { const m = s.match(re); if (m) return M.L('', '🔧 Bridge stuck: repairs · ~' + m[1] + ' h left', '🔧 Puente atorado: reparación · faltan ~' + m[1] + ' h', '🔧 Міст заклинило: ремонт · ще ~' + m[1] + ' год'); } return baseT.apply(this, arguments); };
  }
})(globalThis.WW);
