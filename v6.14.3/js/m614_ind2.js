// WRENCHWORLD v6.14 — Промзона 2.0: Joliet Rail Park. Между участками и улицей — магистральная железная дорога,
// на улицу один широкий переезд на всех. Идут длинные товарняки, одиночные тепловозы и маневровый, который
// сдаёт назад и перекрывает переезд по второму разу. Перед переездом карман: клиенты ждут там, а не на улице.
// Левый нижний участок — с тупиком ветки: владельцу перепадают железнодорожные контракты.
(function (WW) {
  'use strict';
  const M = WW.M614, U = WW.U, D = WW.D, N = WW.N, R = WW.R, TR = WW.TR, G = WW.G;
  const { rr, dot, sh } = M;
  const X0 = 20, Y0 = 1, PW = 25, PH = 18, PB = Y0 + 3 * PH;   // низ участков: 55
  const FR = [PB, PB + 2];                                     // подъездная дорога вдоль участков
  const RY = PB + 5;                                           // ось главного пути
  const ST = PB + 11, W = 184, H = 94;   // справа от участков — ещё три колонки соседей                         // улица
  const CX = [72, 78];                                         // переезд
  const PX = i => X0 + (i % 3) * PW, PY = i => Y0 + Math.floor(i / 3) * PH;
  const CAR = { loco: { L: 18, col: '#2f4f7f' }, box: { L: 14, col: '#8a3a2a' }, hop: { L: 12, col: '#5a5f66' }, tank: { L: 13, col: '#2a2a2a' }, flat: { L: 16, col: '#6b5a4a' } };

  // ---------- пропы ----------
  M.prop('silo', 5, 5, 'Элеватор', c => { sh(c, 2.6, 2.6); dot(c, 0, 0, 2.45, '#cfcabe'); c.strokeStyle = '#b5b0a3'; c.lineWidth = .08; for (const r of [2, 1.4, .8]) { c.beginPath(); c.arc(0, 0, r, 0, 7); c.stroke(); } dot(c, 0, 0, .35, '#8a857a'); });
  M.prop('chimney', 2, 2, 'Труба литейки', c => { const t = performance.now() / 900; dot(c, 0, 0, .95, '#7a4a3a'); dot(c, 0, 0, .55, '#2a2a2a'); for (let i = 0; i < 5; i++) dot(c, .6 + i * .5 + Math.sin(t + i) * .2, -.6 - i * .55, .35 + i * .18, 'rgba(90,90,95,' + (.4 - i * .07) + ')'); });
  M.prop('schoolbus', 3, 10, 'Старый школьный автобус', c => { sh(c, 1.5, 5); c.fillStyle = '#f2b51a'; rr(c, -1.3, -5, 2.6, 10, .35); c.fill(); c.fillStyle = '#1d1d1d'; c.fillRect(-1.3, -1, 2.6, .15); c.fillStyle = 'rgba(40,60,80,.55)'; for (let y = -3.8; y < 4.2; y += 1.1) { c.fillRect(-1.25, y, .3, .7); c.fillRect(.95, y, .3, .7); } c.fillStyle = '#e8e2d2'; c.fillRect(-1.1, -4.6, 2.2, .3); });
  M.prop('reach', 5, 3, 'Ричстакер', c => { sh(c, 2.5, 1.5); c.fillStyle = '#e05a2a'; rr(c, -2.4, -1.4, 4.8, 2.8, .3); c.fill(); c.fillStyle = '#2b2d30'; rr(c, -.6, -1, 1.4, 2, .2); c.fill(); c.strokeStyle = '#c04a1a'; c.lineWidth = .4; c.beginPath(); c.moveTo(0, 0); c.lineTo(3.2, -1.8); c.stroke(); });
  M.prop('towtruck', 3, 7, 'Эвакуатор', c => { sh(c, 1.4, 3.4); c.fillStyle = '#e8e2d2'; rr(c, -1.1, -3.4, 2.2, 6.8, .3); c.fill(); c.fillStyle = '#c62828'; c.fillRect(-1.1, -3.4, 2.2, 2.2); c.fillStyle = '#3a3a3a'; c.fillRect(-.3, -.6, .6, 3.6); c.fillStyle = '#f2c230'; c.fillRect(-.6, -3.3, 1.2, .25); });
  M.prop('bumper', 2, 1, 'Упор тупика', c => { c.fillStyle = '#c62828'; c.fillRect(-.9, -.35, 1.8, .7); c.fillStyle = '#fff'; c.fillRect(-.6, -.15, .3, .3); c.fillRect(.3, -.15, .3, .3); });

  // ---------- поезда ----------
  const PS = () => { const st = M.st(); return st.i2 || (st.i2 = { day: -1, plan: [], tr: null, contracts: 0 }); };
  const lenOf = cars => cars.reduce((a, k) => a + CAR[k].L + .6, 0);
  function makeTrain(kind, t) {
    let cars, v, keys;
    if (kind === 'freight') { const n = U.ri(14, 26); cars = ['loco', 'loco']; for (let i = 0; i < n; i++) cars.push(U.pick(['box', 'box', 'hop', 'hop', 'tank', 'flat'])); v = U.rf(10, 13); }
    else if (kind === 'light') { cars = U.chance(.5) ? ['loco'] : ['loco', 'loco']; v = 20; }
    else { cars = ['loco', 'box', 'hop', 'flat']; v = 6; }
    const L = lenOf(cars), dir = kind === 'switch' ? 1 : (U.chance(.5) ? 1 : -1);
    if (kind === 'switch') { const a = t, ex = CX[1] + 10; keys = [[a, -12], [a + 8, ex], [a + 13, ex], [a + 19, 46], [a + 25, 46], [a + 31, ex], [a + 36, ex], [a + 46, -12]]; }
    else { const d = (W + 140 + L) / v; keys = dir > 0 ? [[t, -70], [t + d, W + 70 + L]] : [[t, W + 70 + L], [t + d, -70]]; }
    return { kind, cars, L, dir, keys, t0: t, t1: keys[keys.length - 1][0], horn: 0 };
  }
  function xAt(tr, t) { const k = tr.keys; if (t <= k[0][0]) return k[0][1]; for (let i = 0; i < k.length - 1; i++) if (t <= k[i + 1][0]) { const f = (t - k[i][0]) / (k[i + 1][0] - k[i][0]); return k[i][1] + (k[i + 1][1] - k[i][1]) * f; } return k[k.length - 1][1]; }
  const span = (tr, t) => { const x = xAt(tr, t); return [x - tr.L, x]; };   // x — правый конец состава
  const gatesDown = t => { const tr = PS().tr; if (!tr) return false; const [a, b] = span(tr, t); return b > CX[0] - 16 && a < CX[1] + 16; };
  const onCrossing = t => { const tr = PS().tr; if (!tr) return false; const [a, b] = span(tr, t); return b > CX[0] - 1 && a < CX[1] + 1; };
  function planDay(s) {
    const p = PS(), d0 = s.day * 1440; p.day = s.day; p.plan = [];
    let t = U.ri(330, 480); while (t < 1380) { p.plan.push({ t: d0 + t, kind: U.wpick(['freight', 'light', 'switch'], q => ({ freight: 4, light: 2, switch: 2 })[q]) }); t += U.ri(70, 190); }
  }
  const waiting = () => { let n = 0; for (const c of Object.values(WW.S.cars || {})) if (c.lot && c.x > CX[0] - 3 && c.x < CX[1] + 3 && c.y > RY + 1.5 && c.y < ST + 1) n++; return n; };

  const P7 = [PX(7), PY(7)];
  M.site('ind2', {
    info: { i: '🛤', n: 'Промзона 2.0 · Joliet Rail Park', d: 'Между участками и улицей — магистраль. На улицу один широкий переезд на всех: товарняки по полкилометра, одиночные тепловозы и маневровый, который перекрывает переезд по два раза. Клиенты ждут в кармане у путей. Участок с тупиком ветки даёт железнодорожные контракты.' },
    plotNames: ['литейка «Midwest Castings»', 'дизельный сервис для фур', 'элеватор', 'контейнерная площадка', 'автобусный парк', 'холодильный склад', 'участок с тупиком ветки', 'твой гараж', 'эвакуаторная компания'],
    rust: 1.2,
    outer: [   // промзона вокруг: склады, свалка, цеха, стоянки фур, профсоюз — как на первой промзоне
      { x: X0 + 3 * PW + 5, y: Y0, w: 25, h: PH, k: 'factory', col: '#5e5048' }, { x: X0 + 3 * PW + 30, y: Y0, w: 25, h: PH, k: 'warehouse' }, { x: X0 + 3 * PW + 55, y: Y0, w: 25, h: PH, k: 'field' },
      { x: X0 + 3 * PW + 5, y: Y0 + PH, w: 25, h: PH, k: 'scrap' }, { x: X0 + 3 * PW + 30, y: Y0 + PH, w: 25, h: PH, k: 'parking', sign: 'TRUCK STOP', signCol: '#c62828' }, { x: X0 + 3 * PW + 55, y: Y0 + PH, w: 25, h: PH, k: 'yard' },
      { x: X0 + 3 * PW + 5, y: Y0 + 2 * PH, w: 25, h: PH, k: 'diner', sign: 'RAILROAD CAFE', accent: '#2f4f7f' }, { x: X0 + 3 * PW + 30, y: Y0 + 2 * PH, w: 25, h: PH, k: 'warehouse', col: '#7a4a3a' }, { x: X0 + 3 * PW + 55, y: Y0 + 2 * PH, w: 25, h: PH, k: 'trailers' },
      { x: X0 - 25, y: Y0, w: 25, h: PH, k: 'parking' }, { x: X0 - 25, y: Y0 + PH, w: 25, h: PH, k: 'factory', col: '#6e5a4a' }, { x: X0 - 25, y: Y0 + 2 * PH, w: 25, h: PH - 2, k: 'field' }
    ],
    finish: ['#a9a59a', '#a09c91', '#5e5048', '#3c3e41'],
    dims: { W, H, street: ST, sw: 6, noHouses: 1, plots: { c: 3, r: 3, x0: X0, y0: Y0, pw: PW, ph: PH, own: [7], lock: [0, 2, 5] }, joins: {}, pmod: { 1: 1.0, 3: .9, 4: .85, 6: 1.3, 8: 1.1 }, spots: M.garageSpots(P7[0], P7[1]) },
    layout(m, k, gate) {
      const at = i => M.at(m, k, gate, PX(i), PY(i));
      M.garage(at(7), q => { q.obj('trophies', 18, 1); q.obj('plant', 23, 1); q.obj('bin_gen', 1, 0); q.obj('barrel', 0, 2); q.obj('tires', 0, 4); q.obj('lamp', 0, 9, 3); });
      // 0 — литейка: большой цех, трубы
      { const q = at(0); q.box(1, 1, 23, 12, q.gate(9, 13, 12)); q.obj('chimney', 3, 13); q.obj('chimney', 7, 14); q.fill('road', 9, 13, 24, 17); q.obj('scrap', 16, 13); }
      // 1 — дизельный сервис для фур: высокие ворота, стоянка тягачей
      { const q = at(1); q.box(1, 1, 16, 10, q.gate(4, 8, 10).concat(q.gate(10, 14, 10))); q.fill('road', 0, 11, 24, 17); q.fill('road', 18, 0, 24, 10); q.obj('tires', 22, 1); q.obj('tank_oil2', 17, 1); q.obj('yard', 20, 4); }
      // 2 — элеватор: силосы, ленточный транспортёр
      { const q = at(2); for (const [x, y] of [[1, 1], [7, 1], [13, 1], [1, 7], [7, 7], [13, 7]]) q.obj('silo', x, y); q.box(19, 1, 23, 12, []); q.fill('road', 0, 13, 24, 17); }
      // 3 — контейнерная площадка: штабеля и ричстакер
      { const q = at(3); q.fill('road', 0, 0, 24, 17); for (const [x, y] of [[1, 1], [1, 4], [9, 1], [9, 4], [1, 8]]) q.obj('container', x, y); q.obj('reach', 17, 2); q.obj('yard', 18, 11); }
      // 4 — автобусный парк: жёлтые автобусы
      { const q = at(4); q.fill('road', 0, 0, 24, 17); for (const x of [1, 5, 9, 13]) q.obj('schoolbus', x, 1); q.box(18, 1, 23, 7, [[20, 7]]); q.obj('yard', 19, 11); }
      // 5 — холодильный склад
      { const q = at(5); q.box(1, 1, 23, 11, q.gate(4, 8, 11).concat(q.gate(15, 19, 11))); q.fill('road', 0, 12, 24, 17); }
      // 6 — участок с тупиком ветки: путь заходит снизу, упор, навес под разгрузку
      { const q = at(6); q.fill('road', 7, 0, 24, 17); q.box(11, 1, 23, 8, q.gate(14, 18, 8)); q.fill('road', 14, 7, 18, 8); q.obj('bumper', 2, 3); q.obj('yard', 8, 11); q.obj('pallets', 7, 1); q.obj('pallets', 7, 3); q.obj('pallets', 7, 5); }
      // 8 — эвакуаторная компания: эвакуаторы и штрафстоянка
      { const q = at(8); q.fill('road', 0, 0, 24, 17); q.box(16, 1, 23, 7, [[19, 7]]); q.obj('towtruck', 2, 1); q.obj('towtruck', 6, 1); q.obj('yard', 11, 1); q.obj('yard', 11, 10); }
      // подъездная дорога вдоль участков и переезд
      k.fill('road', X0 - 1, FR[0], X0 + 3 * PW + 4, FR[1]); k.fill('road', CX[0], FR[1] + 1, CX[1], ST - 1); k.fill('road', CX[0] - 6, ST - 3, CX[1] + 6, ST - 1);
      

    },
    road() {
      return {
        tracks: [{ id: 'L0', ax: 'h', c: ST + 1.5, dir: -1, lo: -14, hi: W + 14, rate: .5 }, { id: 'L1', ax: 'h', c: ST + 4.5, dir: 1, lo: -14, hi: W + 14, rate: .5 }],
        kind(tr, r) { return r() < .25 ? { opt: { body: /pickup|van|wagon/ } } : null; }
      };
    },
    tick(s, st, dt, t) {
      const p = PS(); if (p.day !== s.day) planDay(s);
      if (p.tr && t > p.tr.t1) { if (p.tr.kind === 'switch' && M.owns(6)) { const pay = U.ri(4, 9) * 50; G.money(pay, 'misc'); p.contracts++; G.note('🛤 Железнодорожный контракт: маневровый оставил вагон в твоём тупике, разгрузку оплатили.', 'good'); } p.tr = null; }
      if (!p.tr && p.plan.length && t >= p.plan[0].t) { p.tr = makeTrain(p.plan.shift().kind, t); }
      if (p.tr && !p.tr.horn && gatesDown(t)) { p.tr.horn = 1; M.horn(311, 370, 1.4); WW.emit('sound', 'bell'); }
    },
    blocked: () => gatesDown(TR.abs()) && waiting() >= 2,
    zones: () => gatesDown(TR.abs()) ? [[CX[0] - 1, RY - 2.4, CX[1] + 1, RY + 2.4]] : [],
    debug: [['freight'], ['light'], ['switch']],
    trigger(s, st, k) { const p = PS(); if (!p.tr) p.tr = makeTrain(k, TR.abs()); },
    plotCars(PC, s) {
      const pool = Object.values(D.models).filter(m => m.y[0] <= s.year - 2), work = pool.filter(m => /pickup|van|wagon/.test(m.body || ''));
      s.plotCars = {};
      for (const [k, n, q] of [[1, 1, 'project'], [3, 1, 'junk'], [4, 1, 'project'], [6, 1, 'project'], [8, 2, 'junk']]) {
        const sl = PC.slotsOf(k).slice(0, n); if (!sl.length) continue;
        s.plotCars[k] = sl.map((x, i) => { const md = U.pick(i && work.length ? work : pool); return M.rustFix(PC.make({ model: md.id, year: U.ri(md.y[0], Math.min(s.year - 1, md.y[1] || s.year - 1)), q, note: 'Вместе с участком. Стояла у путей.' }, x)); });
      }
    },
    ground(c, s) {
      const P = s.map.plots;
      c.fillStyle = '#7f7c72'; c.fillRect(-60, -60, W + 120, H + 120);
      M.speckle(c, -50, -50, W + 100, H + 100, 1200, 'rgba(40,36,30,.18)', .6, 91); M.speckle(c, -50, -50, W + 100, H + 100, 500, 'rgba(90,110,60,.3)', .5, 92);
      const tone = { 0: '#6f6a62', 1: '#86837b', 2: '#8d887c', 3: '#7f7d77', 4: '#84817a', 5: '#8a8882', 6: '#7d7a70', 8: '#83807a' };
      for (let i = 0; i < 9; i++) { const r0 = N.plotRect(i, s.map); c.fillStyle = P.own.includes(i) ? '#a29f98' : tone[i]; c.fillRect(r0[0], r0[1], PW, PH); }
      // полоса отвода: щебень, главный путь, ветка в тупик
      c.fillStyle = '#6a655c'; c.fillRect(-60, RY - 2.2, W + 120, 4.4); M.speckle(c, -50, RY - 2.2, W + 100, 4.4, 900, 'rgba(160,150,135,.5)', .18, 93);
      const rail = (x0, x1, y) => { c.fillStyle = '#4a3a2e'; for (let x = Math.ceil(x0); x < x1; x += .8) c.fillRect(x, y - 1.05, .35, 2.1); c.fillStyle = '#9aa0a6'; c.fillRect(x0, y - .78, x1 - x0, .14); c.fillRect(x0, y + .64, x1 - x0, .14); };
      rail(-60, W + 60, RY);
      // ветка: отходит от главного пути и поднимается в участок 6 к упору
      { const P0 = [-14, RY], P1 = [8, RY], P2 = [X0 + 2, FR[1] + 2], P3 = [X0 + 3.5, PY(6) + 5];   // ветка уходит с магистрали левее участков и заходит в участок 6 слева
        c.save(); c.strokeStyle = '#6a655c'; c.lineWidth = 3; c.beginPath(); c.moveTo(...P0); c.bezierCurveTo(...P1, ...P2, ...P3); c.stroke(); c.strokeStyle = '#4a3a2e'; c.lineWidth = 2.1; c.setLineDash([.35, .45]); c.stroke(); c.setLineDash([]); c.strokeStyle = '#9aa0a6'; c.lineWidth = .14; for (const o of [-.7, .7]) { c.beginPath(); c.moveTo(P0[0], P0[1] + o); c.bezierCurveTo(P1[0], P1[1] + o, P2[0] + o, P2[1], P3[0] + o, P3[1]); c.stroke(); } c.restore(); }
      // переезд: настил поверх рельсов, разметка
      c.fillStyle = '#4b4b48'; c.fillRect(CX[0], RY - 2.2, CX[1] - CX[0] + 1, 4.4); c.fillStyle = 'rgba(255,255,255,.85)'; c.font = '800 1.1px system-ui'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('RXR', (CX[0] + CX[1] + 1) / 2, ST - 2);
      // улица
      c.fillStyle = '#3f4144'; c.fillRect(-60, ST, W + 120, 6); c.strokeStyle = '#e8d36a'; c.lineWidth = .12; c.setLineDash([1.4, 1.2]); c.beginPath(); c.moveTo(-60, ST + 3); c.lineTo(W + 60, ST + 3); c.stroke(); c.setLineDash([]);
      c.fillStyle = '#b8b4ab'; c.fillRect(-60, ST + 6, W + 120, 1.2);
      // юг: грузовой терминал и стоянка фур
      c.fillStyle = '#6c6962'; c.fillRect(-60, ST + 7.2, W + 120, 30); c.fillStyle = '#d8d2c2'; c.fillRect(30, ST + 11, 80, 8); c.fillStyle = '#3a5a8a'; for (let x = 33; x < 108; x += 5) c.fillRect(x, ST + 10.6, 3, .5);
      for (let i = 0; i < 8; i++) { const x = 120 + i * 6; c.fillStyle = ['#d8d2c2', '#c62828', '#2e5a8a'][i % 3]; rr(c, x, ST + 9, 2.4, 12, .2); c.fill(); }
    },
    under(c, s) {
      for (const i of [0, 1, 3, 4, 5, 8]) { const r0 = N.plotRect(i, s.map); M.slab(c, r0[0], r0[1], PW, PH, i * 13 + 5); }
      const T = performance.now() / 1000, here = (k, a, b) => { const m = s.min % 1440; return m > a && m < b && ((s.day + k) % 3 !== 0); };
      // холодильный склад: рефрижераторы у ворот
      if (here(1, 420, 1140)) M.truck(c, PX(5) + 6, PY(5) + 15.5, -Math.PI / 2, '#1f4fa0', 10); if (here(2, 600, 1320)) M.truck(c, PX(5) + 17, PY(5) + 15.5, -Math.PI / 2, '#2e7d32', 10);
      // литейка: в открытых воротах светится печь, у ворот самосвал с ломом
      { const x = PX(0) + 11, y = PY(0) + 12.5, f = .5 + .3 * Math.sin(T * 3); c.fillStyle = `rgba(255,${120 + 60 * f | 0},40,${.55 + .25 * f})`; c.fillRect(x - 2, y - 1.2, 4, 1); }
      if (here(0, 480, 1000)) M.truck(c, PX(0) + 18, PY(0) + 15, 0, '#d6a520', 9);
      // элеватор: зерновоз под транспортёром
      if (here(2, 360, 900)) M.truck(c, PX(2) + 9, PY(2) + 15, Math.PI, '#7a3426', 10);
      // дизельный сервис: тягачи у ворот, один выезжает и возвращается
      if (!here(3, 500, 800)) M.truck(c, PX(1) + 6, PY(1) + 13, -Math.PI / 2, '#c62828', 7); M.truck(c, PX(1) + 12, PY(1) + 13, -Math.PI / 2, '#ffffff', 7);
      // контейнерная площадка: ричстакер ездит между штабелями
      { const x = PX(3) + 18 + Math.sin(T / 5) * 3; c.fillStyle = 'rgba(0,0,0,.25)'; c.fillRect(x - 2, PY(3) + 6.4, 4.6, 2.8); }
      M.parked(c, s, [0, 1, 2].map(i => ({ x: PX(1) + 4 + i * 6, y: PY(1) + 14, ang: -Math.PI / 2, key: 'diesel' + i + ':' + s.day })));
      M.parked(c, s, [{ x: PX(5) + 6, y: PY(5) + 15, ang: 0, key: 'cold:' + s.day }, { x: PX(2) + 10, y: PY(2) + 15, ang: Math.PI, key: 'grain:' + (s.day >> 1) }]);
    },
    over(c, s, st, t) {
      const p = PS(), tr = p.tr, T = performance.now(), blink = T % 900 < 450, down = gatesDown(t);
      if (tr) { let x = xAt(tr, t), moving = Math.abs(xAt(tr, t + .2) - x) > .01;
        for (const kind of tr.cars) { const L = CAR[kind].L, cx = x - L / 2; drawCar(c, kind, cx, RY, L, tr.dir); x -= L + .6; }
        const [a, b] = span(tr, t), mid = U.clamp((a + b) / 2, 10, W - 10); M.loop('i2diesel', 'diesel', moving ? M.near(U.clamp(b, a, a + 20), RY) : M.near(mid, RY) * .5);
        if (b > -10 && a < W + 10) M.caption(c, U.clamp(tr.dir > 0 ? b - 9 : a + 9, 8, W - 8), RY - 3.6, tr.kind === 'freight' ? '🚂 Товарняк · ' + (tr.cars.length - 2) + ' вагонов' : tr.kind === 'light' ? '🚂 Одиночный тепловоз' : '🚃 Маневровый');
      } else M.loop('i2diesel', 'diesel', 0);
      // шлагбаумы и мигалки
      { const g = (x, y, a) => { c.save(); c.translate(x, y); c.rotate(a); M.gateArm(c, 0, 0, 3.4, 1, down, blink); c.restore(); }; g(CX[0] - .4, RY - 2.8, -Math.PI / 2); g(CX[1] + 1.4, RY + 2.8, Math.PI / 2); }   // проезд вертикальный: стрелы ложатся поперёк, с двух сторон путей
      M.loop('i2bell', 'bell', down ? M.near((CX[0] + CX[1]) / 2, RY) * .8 : 0);
      if (down) M.caption(c, (CX[0] + CX[1]) / 2 + .5, ST - 4.6, '⛔ Переезд закрыт');
    }
  });
  function drawCar(c, kind, x, y, L, dir) {
    c.save(); c.translate(x, y); if (dir < 0) c.scale(-1, 1); const w = 3, col = CAR[kind].col;
    c.fillStyle = 'rgba(0,0,0,.3)'; c.fillRect(-L / 2 + .3, -w / 2 + .3, L, w);
    if (kind === 'loco') { c.fillStyle = col; rr(c, -L / 2, -w / 2, L, w, .3); c.fill(); c.fillStyle = '#f2c230'; c.fillRect(-L / 2, -w / 2, L, .3); c.fillRect(-L / 2, w / 2 - .3, L, .3); c.fillStyle = '#222'; rr(c, L / 2 - 4, -1.1, 3, 2.2, .2); c.fill(); for (let i = 0; i < 4; i++) dot(c, -L / 2 + 3 + i * 2.4, 0, .45, '#3a3a3a'); }
    else if (kind === 'tank') { c.fillStyle = col; rr(c, -L / 2, -w / 2 + .2, L, w - .4, 1.2); c.fill(); dot(c, 0, 0, .5, '#555'); }
    else if (kind === 'hop') { c.fillStyle = col; c.fillRect(-L / 2, -w / 2, L, w); c.fillStyle = 'rgba(0,0,0,.3)'; for (let i = -L / 2 + 1; i < L / 2 - 1; i += 2.5) c.fillRect(i, -w / 2 + .3, 2, w - .6); }
    else if (kind === 'flat') { c.fillStyle = col; c.fillRect(-L / 2, -w / 2 + .3, L, w - .6); c.fillStyle = ['#2e5a8a', '#c62828', '#3a7a3a'][Math.abs(Math.round(x)) % 3]; c.fillRect(-L / 2 + .5, -w / 2 + .1, L - 1, w - .2); }
    else { c.fillStyle = col; c.fillRect(-L / 2, -w / 2, L, w); c.fillStyle = 'rgba(0,0,0,.18)'; c.fillRect(-L / 2, -.1, L, .2); }
    c.restore();
  }

  M.tr([
    ['Промзона 2.0 · Joliet Rail Park', 'Industrial Park 2.0 · Joliet Rail Park', 'Zona industrial 2.0 · Joliet Rail Park', 'Промзона 2.0 · Joliet Rail Park'],
    ['Между участками и улицей — магистраль. На улицу один широкий переезд на всех: товарняки по полкилометра, одиночные тепловозы и маневровый, который перекрывает переезд по два раза. Клиенты ждут в кармане у путей. Участок с тупиком ветки даёт железнодорожные контракты.', 'A main line runs between the lots and the street. One wide crossing serves everyone: half-kilometer freights, light engines and a switcher that blocks the crossing twice. Customers wait in the pocket by the tracks. The lot with the spur gets railroad contracts.', 'Entre los lotes y la calle pasa la vía principal. Un solo cruce ancho para todos: trenes de carga de medio kilómetro, locomotoras solas y una de maniobras que bloquea el cruce dos veces. Los clientes esperan en la bahía junto a las vías. El lote con el ramal recibe contratos ferroviarios.', 'Між ділянками й вулицею — магістраль. На вулицю один широкий переїзд на всіх: товарняки по пів кілометра, поодинокі тепловози й маневровий, що перекриває переїзд двічі. Клієнти чекають у кишені біля колій. Ділянка з тупиком гілки дає залізничні контракти.'],
    ['литейка «Midwest Castings»', 'Midwest Castings foundry', 'fundidora Midwest Castings', 'ливарня Midwest Castings'], ['дизельный сервис для фур', 'truck diesel shop', 'taller diésel para tráileres', 'дизельний сервіс для фур'], ['элеватор', 'grain elevator', 'elevador de granos', 'елеватор'],
    ['контейнерная площадка', 'container yard', 'patio de contenedores', 'контейнерний майданчик'], ['автобусный парк', 'bus depot', 'patio de autobuses', 'автобусний парк'], ['холодильный склад', 'cold storage', 'almacén frigorífico', 'холодильний склад'], ['участок с тупиком ветки', 'spur track lot', 'lote con ramal', 'ділянка з тупиком гілки'], ['эвакуаторная компания', 'towing company', 'empresa de grúas', 'евакуаторна компанія'],
    ['🛤 Железнодорожный контракт: маневровый оставил вагон в твоём тупике, разгрузку оплатили.', '🛤 Railroad contract: the switcher left a car on your spur and paid for unloading.', '🛤 Contrato ferroviario: la de maniobras dejó un vagón en tu ramal y pagó la descarga.', '🛤 Залізничний контракт: маневровий залишив вагон у твоєму тупику й оплатив розвантаження.'],
    ['⛔ Переезд закрыт', '⛔ Crossing closed', '⛔ Cruce cerrado', '⛔ Переїзд закрито'], ['🚂 Одиночный тепловоз', '🚂 Light engine', '🚂 Locomotora sola', '🚂 Поодинокий тепловоз'], ['🚃 Маневровый', '🚃 Switcher', '🚃 Locomotora de maniobras', '🚃 Маневровий'],
    ['Вместе с участком. Стояла у путей.', 'Comes with the lot. Sat by the tracks.', 'Viene con el lote. Estuvo junto a las vías.', 'Разом із ділянкою. Стояла біля колій.'],
    ['Элеватор', 'Grain elevator', 'Elevador de granos', 'Елеватор'], ['Труба литейки', 'Foundry stack', 'Chimenea de fundición', 'Труба ливарні'], ['Старый школьный автобус', 'Old school bus', 'Autobús escolar viejo', 'Старий шкільний автобус'], ['Ричстакер', 'Reach stacker', 'Reach stacker', 'Річстакер'], ['Эвакуатор', 'Tow truck', 'Grúa', 'Евакуатор'], ['Упор тупика', 'Track bumper', 'Tope de vía', 'Упор тупика']
  ]);
  if (WW.I18n && !WW.I18n._i2614) {
    WW.I18n._i2614 = 1; const re1 = /^🚂 Товарняк · (\d+) вагонов$/, re2 = /^🛤 Железнодорожный контракт: маневровый оставил вагон в твоём тупике, разгрузка оплачена — \+\$(\d+)\.$/, baseT = WW.I18n.text;
    WW.I18n.text = function (s) { if (typeof s === 'string' && WW.I18n.language !== 'ru') { let m = s.match(re1); if (m) return M.L('', '🚂 Freight · ' + m[1] + ' cars', '🚂 Tren de carga · ' + m[1] + ' vagones', '🚂 Товарняк · ' + m[1] + ' вагонів'); m = s.match(re2); if (m) return M.L('', '🛤 Railroad contract: the switcher left a car on your spur, unloading paid — +$' + m[1] + '.', '🛤 Contrato ferroviario: la de maniobras dejó un vagón en tu ramal, la descarga está pagada — +$' + m[1] + '.', '🛤 Залізничний контракт: маневровий залишив вагон у твоєму тупику, розвантаження оплачено — +$' + m[1] + '.'); } return baseT.apply(this, arguments); };
  }
})(globalThis.WW);
