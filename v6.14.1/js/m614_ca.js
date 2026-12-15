// WRENCHWORLD v6.14 — Калифорния: Chula Vista, State Route 54. Шоссе на 4 полосы с передвижным бетонным барьером:
// с 06:00 до 21:00 влево одна полоса. Справа боковая улица Palomar St со светофором. Вокруг склады, мотель с бассейном,
// площадка подержанных машин, заброшенная мойка, пустырь с тако-траком, двор столяра и бывшая заправка 76 на углу.
(function (WW) {
  'use strict';
  const M = WW.M614, U = WW.U, D = WW.D, N = WW.N, R = WW.R, TR = WW.TR, G = WW.G;
  const { rr, dot, sh } = M;
  const X0 = 34, Y0 = 1, PW = 25, PH = 18, ST = Y0 + 2 * PH, W = 172, H = 68;
  const PX = i => X0 + (i % 4) * PW, PY = i => Y0 + Math.floor(i / 4) * PH;
  const SIDE = [134, 140], BOX = [133.4, 140.6];
  const L0 = ST + 1.5, L1 = ST + 4.5, L2 = ST + 8.5, L3 = ST + 11.5, YW = ST + 6.5, YN = ST + 3;

  // ---------- пропы ----------
  M.prop('palmtree', 2, 2, 'Пальма', c => { c.fillStyle = 'rgba(0,0,0,.2)'; c.beginPath(); c.ellipse(.9, 1, 1.5, 1.1, .4, 0, 7); c.fill(); dot(c, 0, 0, .22, '#7a5a3a'); c.lineCap = 'round'; for (let a = 0; a < 9; a++) { const an = a * .7 + .2, l = 1.35 + (a % 3) * .15; c.strokeStyle = a % 2 ? '#3f7d3a' : '#4f9446'; c.lineWidth = .22; c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(Math.cos(an) * l * .6 - .1, Math.sin(an) * l * .6 - .2, Math.cos(an) * l, Math.sin(an) * l); c.stroke(); } dot(c, 0, 0, .18, '#6b8a3a'); });
  M.prop('agave', 1, 1, 'Агава', c => { sh(c, .45, .4); c.strokeStyle = '#6f9a7a'; c.lineWidth = .14; c.lineCap = 'round'; for (let a = 0; a < 9; a++) { const an = a * .7; c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(an) * .48, Math.sin(an) * .48); c.stroke(); } dot(c, 0, 0, .1, '#8fb89a'); });
  M.prop('cactus', 1, 1, 'Кактус', c => { sh(c, .3, .3); dot(c, 0, 0, .28, '#4f7d46'); dot(c, .22, -.12, .14, '#5d8f52'); dot(c, -.2, .1, .12, '#5d8f52'); for (let a = 0; a < 6; a++) dot(c, Math.cos(a) * .2, Math.sin(a) * .2, .03, '#e8e4c8'); });
  M.prop('pool', 6, 4, 'Бассейн мотеля', c => { c.fillStyle = '#e8e2d2'; rr(c, -3, -2, 6, 4, .3); c.fill(); c.fillStyle = '#2bb3c0'; rr(c, -2.6, -1.6, 5.2, 3.2, .4); c.fill(); c.strokeStyle = 'rgba(255,255,255,.45)'; c.lineWidth = .06; const t = performance.now() / 900; for (let i = 0; i < 5; i++) { c.beginPath(); for (let x = -2.4; x <= 2.4; x += .3) c.lineTo(x, -1.2 + i * .6 + Math.sin(x * 2 + t + i) * .08); c.stroke(); } c.fillStyle = '#c0c4c8'; c.fillRect(2.2, -1.5, .12, .7); c.fillRect(2.45, -1.5, .12, .7); });
  M.prop('lounger', 1, 2, 'Шезлонг', c => { sh(c, .4, .9); c.fillStyle = '#f2f0ea'; rr(c, -.4, -.95, .8, 1.9, .12); c.fill(); c.fillStyle = '#2a7bbf'; for (let i = 0; i < 6; i++) c.fillRect(-.32, -.85 + i * .3, .64, .14); });
  M.prop('taco', 6, 2, 'Тако-трак', c => { sh(c, 3, 1); c.fillStyle = '#f2efe6'; rr(c, -3, -1, 6, 2, .3); c.fill(); c.fillStyle = '#e8a12a'; c.fillRect(-1.6, -1, 3.6, .35); c.fillStyle = '#2b2d30'; rr(c, 1.8, -.8, 1, 1.6, .2); c.fill(); c.fillStyle = '#c62828'; c.fillRect(-2.6, -.4, 3, .8); c.fillStyle = '#fff'; c.font = '700 .5px system-ui'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('TACOS', -1.1, .02); });
  M.prop('canopy76', 8, 5, 'Навес старой заправки', c => { c.fillStyle = 'rgba(0,0,0,.18)'; c.fillRect(-3.7, -2.2, 8, 5); c.fillStyle = '#ecebe6'; rr(c, -4, -2.5, 8, 5, .2); c.fill(); c.strokeStyle = '#c6c4bc'; c.lineWidth = .05; for (let x = -3.5; x < 4; x += 1) { c.beginPath(); c.moveTo(x, -2.4); c.lineTo(x, 2.4); c.stroke(); } c.fillStyle = '#1f4fa0'; c.fillRect(-4, -2.5, 8, .3); dot(c, 3.1, -1.5, .7, '#f07a1a'); c.fillStyle = '#1f4fa0'; c.font = '800 .6px system-ui'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('76', 3.1, -1.48); }, false);
  M.prop('island', 4, 1, 'Островок колонок', c => { c.fillStyle = '#d8d4c8'; rr(c, -2, -.45, 4, .9, .35); c.fill(); for (const x of [-1, 1]) { c.fillStyle = '#5c6066'; rr(c, x - .35, -.3, .7, .6, .08); c.fill(); c.fillStyle = '#9aa0a6'; c.fillRect(x - .2, -.18, .4, .2); } });
  M.prop('vac', 1, 1, 'Пылесос мойки', c => { sh(c, .3, .3); c.fillStyle = '#d63a2f'; rr(c, -.3, -.3, .6, .6, .1); c.fill(); c.strokeStyle = '#333'; c.lineWidth = .06; c.beginPath(); c.arc(.1, .1, .35, 0, 3); c.stroke(); });
  M.prop('lumber', 4, 2, 'Штабель досок', c => { sh(c, 2, 1); for (let i = 0; i < 6; i++) { c.fillStyle = i % 2 ? '#c49a63' : '#b5895a'; c.fillRect(-2, -1 + i * .33, 4, .3); } c.strokeStyle = 'rgba(0,0,0,.25)'; c.lineWidth = .04; c.strokeRect(-2, -1, 4, 2); });
  M.prop('trailer', 5, 2, 'Вагончик-офис', c => { sh(c, 2.6, 1.1); c.fillStyle = '#f0ece0'; rr(c, -2.5, -1, 5, 2, .15); c.fill(); c.fillStyle = '#8a6a3a'; c.fillRect(-2.5, -.15, 5, .3); c.fillStyle = '#5a7fa8'; c.fillRect(-1.8, -.85, .9, .5); c.fillRect(.6, -.85, .9, .5); });
  M.prop('surf', 1, 2, 'Доски для серфа', c => { sh(c, .4, .9); for (const [x, col] of [[-.2, '#f2c14e'], [0, '#3aa6b9'], [.2, '#e05a47']]) { c.fillStyle = col; c.beginPath(); c.ellipse(x, 0, .13, .95, 0, 0, 7); c.fill(); } });
  M.prop('tubeman', 1, 1, 'Надувной человечек', c => { const t = performance.now() / 160; c.strokeStyle = '#e53935'; c.lineWidth = .22; c.lineCap = 'round'; c.beginPath(); c.moveTo(0, 0); for (let i = 1; i < 6; i++) c.lineTo(Math.sin(t + i) * .25 * i / 5, -i * .12); c.stroke(); dot(c, 0, 0, .18, '#333'); });

  // ---------- барьер и светофор ----------
  const SPD = 3.6;   // перекладчик барьера: клеток в игровую минуту
  const bar = () => { const st = M.st(); return st.bar || (st.bar = { mode: 'narrow', sweep: null }); };
  const lightPh = t => { const p = t % 3.6; return p < 2.4 ? 'hw' : p < 2.6 ? 'red' : p < 3.4 ? 'side' : 'red'; };
  // впереди перекладчика барьер уже на новом месте; полоса закрыта там, где она сейчас встречная
  function closedAt(tr, x) {
    const b = bar(), sw = b.sweep;
    if (tr.id === 'L1') return sw ? x > sw.x - 5 : b.mode === 'narrow';
    if (tr.id === 'L1r') return sw ? x < sw.x + 5 : b.mode === 'wide';
    return false;
  }
  const narrowNow = () => { const b = bar(); return b.mode === 'narrow' || !!(b.sweep && b.sweep.kind === 'narrow'); };
  const palm = (c, x, y) => { c.save(); c.translate(x, y); R.DEC2.palmtree(c); c.restore(); };

  const P5 = [PX(5), PY(5)];
  M.site('sd', {
    info: { i: '🌴', n: 'Калифорния · Chula Vista', d: 'Шоссе на 4 полосы. С 06:00 до 21:00 влево одна полоса — клиентов вдвое меньше. Угловой участок справа внизу выходит на Palomar St: второй въезд, 125% клиентов. Ржавчины почти нет, земля дорогая.' },
    plotNames: ['склады «U-Store-It»', 'мойка «Sparkle»', 'площадка Bargain Bob’s', 'пустырь с тако', 'мотель «Sea Breeze»', 'твой гараж', 'двор столяра', 'бывшая заправка 76'],
    rust: .25,
    outer: [   // соседи за сеткой участков: трейлерный парк, автозапчасти, пончики, склад, питомник пальм
      { x: 9, y: Y0, w: 25, h: PH, k: 'trailers', col: '#b7a983' }, { x: 9, y: Y0 + PH, w: 25, h: PH, k: 'parking', sign: 'AUTO PARTS', signCol: '#1f4fa0' },
      { x: -16, y: Y0, w: 25, h: PH, k: 'field', col: '#b5a77e', tree: '#6b8a3a' }, { x: -16, y: Y0 + PH, w: 25, h: PH, k: 'yard', col: '#a8997a' },
      { x: 142, y: Y0, w: 25, h: PH, k: 'diner', sign: 'DONUTS', accent: '#e05a9a' }, { x: 142, y: Y0 + PH, w: 25, h: PH, k: 'warehouse', col: '#d8cdb4' },
      { x: 167, y: Y0, w: 25, h: PH, k: 'field', col: '#b5a77e', tree: '#4f9446' }, { x: 167, y: Y0 + PH, w: 25, h: PH, k: 'church' }
    ],
    finish: ['#d8cdb4', '#cec2a7', '#b5523b', '#4a4a4e'],
    dims: { W, H, street: ST, sw: 13, noHouses: 1, plots: { c: 4, r: 2, x0: X0, y0: Y0, pw: PW, ph: PH, own: [5], lock: [0, 2, 4] }, joins: {}, pmod: { 1: 1.5, 3: 1.4, 6: 1.6, 7: 2.1 }, spots: M.garageSpots(P5[0], P5[1]) },
    layout(m, k, gate) {
      const at = i => M.at(m, k, gate, PX(i), PY(i));
      // 5 — твой гараж
      M.garage(at(5), q => { q.obj('trophies', 18, 1); q.obj('plant', 23, 1); q.obj('agave', 22, 7); q.obj('bin_gen', 1, 0); q.obj('palmtree', 0, 2); q.obj('agave', 0, 6); q.obj('surf', 0, 13); q.obj('lamp', 0, 9, 3); });
      // 0 — склады «U-Store-It»: три ряда боксов, проезды
      { const q = at(0); q.fill('road', 0, 0, 24, 17); for (const y of [1, 6, 11]) q.box(2, y, 22, y + 3, []); q.obj('trailer', 17, 15); q.obj('lamp', 0, 5, 1); q.obj('palmtree', 0, 15); }
      // 1 — заброшенная мойка «Sparkle»: три бокса без ворот, пылесосы, бурьян
      { const q = at(1); q.fill('road', 0, 1, 24, 16); for (let x = 2; x <= 17; x++) q.wall(x, 2); for (const x of [2, 7, 12, 17]) q.vwall(x, 3, 8); q.unwall(9, 2); for (const x of [4, 9, 14]) q.obj('vac', x, 10); q.obj('yard', 19, 9); q.obj('palmtree', 0, 15); q.obj('agave', 23, 1); q.obj('bin_gen', 1, 10); q.obj('tires', 21, 1); }
      // 2 — Bargain Bob's: флажки, вагончик, машины с ценниками (рисуются отдельно, каждые два дня другие)
      { const q = at(2); q.fill('road', 0, 0, 24, 17); q.obj('trailer', 17, 1); q.obj('flags', 1, 0); q.obj('flags', 5, 0); q.obj('flags', 9, 0); q.obj('tubeman', 22, 15); q.obj('billboard', 1, 16); }
      // 3 — пустырь с биллбордом и тако-траком
      { const q = at(3); q.fill('road', 0, 5, 24, 17); q.obj('billboard', 2, 1); q.obj('taco', 8, 13); q.obj('bench', 16, 13); q.obj('bench', 16, 15); q.obj('umbrella', 20, 13); q.obj('yard', 2, 5); q.obj('yard', 6, 5); for (const [x, y] of [[12, 1], [18, 2], [22, 6], [14, 7]]) q.obj('cactus', x, y); q.obj('palmtree', 22, 0); }
      // 4 — мотель «Sea Breeze»: Г-образный корпус, бассейн, шезлонги, парковка у шоссе
      { const q = at(4); q.box(1, 1, 21, 5, []); q.box(1, 6, 6, 15, []); q.fill('road', 7, 12, 24, 17); q.obj('pool', 10, 6); q.obj('lounger', 17, 6); q.obj('lounger', 19, 6); q.obj('umbrella', 17, 9); q.obj('palmtree', 7, 5); q.obj('palmtree', 22, 5); q.obj('palmtree', 7, 9); q.obj('neon', 21, 11); }
      // 6 — двор столяра: навес, доски, свой пикап
      { const q = at(6); q.box(2, 1, 13, 7, q.gate(5, 9, 7)); q.fill('road', 1, 8, 24, 17); q.fill('road', 5, 6, 9, 7); q.obj('lumber', 15, 1); q.obj('lumber', 19, 3); q.obj('lumber', 15, 5); q.obj('yard', 2, 10); q.obj('barrel', 23, 1); q.obj('tree', 21, 6); q.obj('palmtree', 0, 0); }
      // 7 — бывшая заправка 76 на углу: навес с островками, будка; второй выезд — на Palomar St
      { const q = at(7); q.fill('road', 0, 7, 24, 17); q.fill('road', 0, 0, 15, 6); q.fill('road', 16, 6, 24, 6); q.obj('canopy76', 4, 1); q.obj('island', 6, 2); q.obj('island', 6, 4); q.box(17, 0, 23, 5, [[20, 5]]); q.obj('yard', 1, 10); q.obj('yard', 4, 10); q.obj('palmtree', 0, 0); }
      // Palomar St и окрестности: чапараль слева, пончиковая справа
      k.fill('road', SIDE[0], 0, SIDE[1] - 1, ST - 1);
      for (const [x, y] of [[3, 4], [1, 23], [5, 31]]) k.obj('tree', x, y);
      for (const [x, y] of [[2, 15], [6, 10], [3, 28]]) k.obj('cactus', x, y);
      k.obj('palmtree', 141, 17); k.obj('palmtree', 141, 34); k.obj('palmtree', 31, 17); k.obj('palmtree', 31, 34);
    },
    road() {
      return {
        tracks: [
          { id: 'L0', ax: 'h', c: L0, dir: -1, lo: -14, hi: W + 14, rate: .5 },
          { id: 'L1', ax: 'h', c: L1, dir: -1, lo: -14, hi: W + 14, rate: .45 },
          { id: 'L1r', ax: 'h', c: L1, dir: 1, lo: -14, hi: W + 14, rate: .45 },
          { id: 'L2', ax: 'h', c: L2, dir: 1, lo: -14, hi: W + 14, rate: .5 },
          { id: 'L3', ax: 'h', c: L3, dir: 1, lo: -14, hi: W + 14, rate: .5 },
          { id: 'VS', ax: 'v', c: SIDE[0] + 1.5, dir: 1, lo: -14, hi: H + 14, rate: .18, noLC: 1 },
          { id: 'VN', ax: 'v', c: SIDE[0] + 4.5, dir: -1, lo: -14, hi: H + 14, rate: .18, noLC: 1 }
        ],
        closedAt,
        holds() {
          const ph = lightPh(TR.abs()), h = [];
          if (ph !== 'hw') { for (const id of ['L0', 'L1']) h.push({ t: id, s: BOX[1] + .3 }); for (const id of ['L1r', 'L2', 'L3']) h.push({ t: id, s: BOX[0] - .3 }); }
          if (ph !== 'side') { h.push({ t: 'VS', s: ST - .5 }); h.push({ t: 'VN', s: ST + 13.5 }); }
          return h;
        },
        obst() { const sw = bar().sweep; return sw ? [{ x: sw.x, y: L1, L: 11, v: SPD }] : []; }
      };
    },
    tick(s, st, dt) {
      const b = bar(), m = s.min % 1440;
      if (!b.sweep) {
        if (b.mode === 'wide' && m >= 360 && m < 1260) { b.sweep = { kind: 'narrow', x: W + 14 }; G.note('🚧 Перекладчик барьера сужает шоссе: до 21:00 влево одна полоса, клиентов меньше.', 'info'); }
        else if (b.mode === 'narrow' && (m >= 1260 || m < 360)) { b.sweep = { kind: 'widen', x: -14 }; G.note('🚧 Барьер возвращают: влево снова две полосы.', 'good'); }
      } else {
        const sw = b.sweep; sw.x += (sw.kind === 'narrow' ? -1 : 1) * SPD * dt;
        if (sw.kind === 'narrow' && sw.x < -14) { b.mode = 'narrow'; b.sweep = null; }
        if (sw.kind === 'widen' && sw.x > W + 14) { b.mode = 'wide'; b.sweep = null; }
      }
    },
    start(s) { const m = s.min % 1440, b = bar(); b.mode = m >= 360 && m < 1260 ? 'narrow' : 'wide'; b.sweep = null; },
    flow: () => (M.owns(7) ? 1.25 : 1) * (narrowNow() ? .5 : 1),
    altClient: () => M.owns(7) && U.chance(.35) ? { from: [SIDE[0] + 1.5, .5], exit: [SIDE[0] + 4.5, 1, [[SIDE[0] + 4.5, -12]]] } : null,
    zones() {
      const ph = lightPh(TR.abs()), z = [];
      if (ph !== 'hw') z.push([BOX[1], ST, BOX[1] + 1.2, ST + 13], [BOX[0] - 1.2, ST, BOX[0], ST + 13]);
      if (ph !== 'side') z.push([SIDE[0], ST - 1.2, SIDE[1], ST - .01]);
      return z;
    },
    debug: [['barrier'], ['client']],
    trigger(s, st, k) { const b = bar(); if (k === 'barrier' && !b.sweep) b.sweep = b.mode === 'wide' ? { kind: 'narrow', x: W + 14 } : { kind: 'widen', x: -14 }; if (k === 'client') WW.O.arrive({ type: 'client' }); },
    plotCars(PC, s) {
      const pool = Object.values(D.models).filter(m => m.y[0] <= s.year - 2 && !m.airport && !m.special), pref = pool.filter(m => /cabrio|conv|coupe|sport|roadster/i.test((m.body || '') + ' ' + (m.cls || '')));
      s.plotCars = {};
      for (const [k, n, q] of [[1, 1, 'project'], [3, 2, 'junk'], [6, 1, 'project'], [7, 2, 'project']]) {
        const slots = PC.slotsOf(k).slice(0, n); if (!slots.length) continue;
        s.plotCars[k] = slots.map((sl, i) => { const md = U.pick(i % 2 || !pref.length ? pool : pref), c = PC.make({ model: md.id, year: U.ri(md.y[0], Math.min(s.year - 1, md.y[1] || s.year - 1)), q, note: 'Вместе с участком. Выгорела на солнце, зато почти без ржавчины.' }, sl); return M.rustFix(c); });
      }
    },
    ground(c, s) {
      const P = s.map.plots;
      c.fillStyle = '#bba97f'; c.fillRect(-60, -60, W + 120, H + 120);   // выгоревшая трава и песок
      M.speckle(c, -50, -50, W + 100, ST + 50, 1700, 'rgba(110,95,60,.22)', .35, 41); M.speckle(c, -50, -50, W + 100, ST + 50, 800, 'rgba(130,145,85,.25)', .5, 43);
      const tone = { 0: '#8f8d88', 1: '#a8a49a', 2: '#3f3e43', 3: '#ad9872', 4: '#8fb07a', 6: '#9a8a6a', 7: '#aaa69c' };
      for (let i = 0; i < 8; i++) { const r0 = N.plotRect(i, s.map); c.fillStyle = P.own.includes(i) ? '#cfc4ab' : tone[i]; c.fillRect(r0[0], r0[1], PW, PH); }
      M.speckle(c, PX(4), PY(4), PW, PH, 240, 'rgba(60,110,50,.35)', .4, 7);
      c.strokeStyle = 'rgba(70,70,70,.5)'; c.lineWidth = .08; c.setLineDash([.3, .2]); c.beginPath();
      for (let i = 1; i < 4; i++) { c.moveTo(X0 + i * PW, Y0); c.lineTo(X0 + i * PW, ST - .2); } c.moveTo(X0, Y0 + PH); c.lineTo(X0 + 4 * PW, Y0 + PH); c.stroke(); c.setLineDash([]);
      // шоссе
      c.fillStyle = '#57585c'; c.fillRect(-60, ST, W + 120, 13); c.fillStyle = '#c9c2ae'; c.fillRect(-60, ST - .3, W + 120, .3); c.fillRect(-60, ST + 13, W + 120, .4);
      c.fillStyle = 'rgba(0,0,0,.07)'; for (let x = -50; x < W + 50; x += 7) c.fillRect(x, ST + .3, .12, 12.4);
      const b = bar(), sw = b.sweep, xs = sw ? sw.x : b.mode === 'wide' ? 1e4 : -1e4;   // левее xs — «широкий» режим
      const dash = (y, x0, x1) => { if (x1 <= x0) return; if (x0 < BOX[0] - 1 && x1 > BOX[1] + 1) { dash(y, x0, BOX[0] - 1); dash(y, BOX[1] + 1, x1); return; } c.strokeStyle = '#ece8dc'; c.lineWidth = .13; c.setLineDash([2.2, 3]); c.beginPath(); c.moveTo(x0, y); c.lineTo(x1, y); c.stroke(); c.setLineDash([]); };
      dash(ST + 10, -60, W + 60); dash(ST + 3, -60, Math.min(W + 60, xs - 5)); dash(ST + 6.5, Math.max(-60, xs + 5), W + 60);
      const GAP = [BOX[0] - 1.5, BOX[1] + 1.5], seg = (x0, x1, y) => { for (let x = Math.ceil(x0 / 1.25) * 1.25; x < x1; x += 1.25) { if (x + 1.15 > GAP[0] && x < GAP[1]) continue;   /* разрыв разделителя на перекрёстке */ c.fillStyle = 'rgba(0,0,0,.2)'; c.fillRect(x, y + .2, 1.15, .14); c.fillStyle = '#d6d2c8'; rr(c, x, y - .32, 1.15, .64, .08); c.fill(); } };
      seg(-60, Math.min(W + 60, xs - 4), YW); seg(Math.max(-60, xs + 4), W + 60, YN);
      if (sw) { for (let k = 0; k <= 8; k++) { const f = k / 8, x = xs - 4 + f * 8, y = YW + (YN - YW) * (f * f * (3 - 2 * f)); if (x > GAP[0] && x < GAP[1]) continue; c.fillStyle = '#d6d2c8'; rr(c, x - .55, y - .3, 1.1, .6, .08); c.fill(); } }
      // Palomar St и перекрёсток
      c.fillStyle = '#57585c'; c.fillRect(SIDE[0], -60, 6, 60 + ST); c.fillRect(SIDE[0], ST + 13.4, 6, H + 60);
      c.strokeStyle = '#e8d36a'; c.lineWidth = .12; c.beginPath(); c.moveTo(SIDE[0] + 3, -60); c.lineTo(SIDE[0] + 3, ST - 1.3); c.moveTo(SIDE[0] + 3, ST + 14.5); c.lineTo(SIDE[0] + 3, H + 60); c.stroke();
      c.fillStyle = 'rgba(236,232,220,.85)'; for (let x = SIDE[0] + .25; x < SIDE[1]; x += .9) { c.fillRect(x, ST - 1.3, .5, 1); c.fillRect(x, ST + 13.5, .5, 1); } for (let y = ST + .3; y < ST + 13; y += .9) { c.fillRect(BOX[0] - 1.2, y, 1, .5); c.fillRect(BOX[1] + .2, y, 1, .5); }
      // юг: шумозащитная стена с граффити, за ней молл и бургерная
      const yS = ST + 13.4;
      c.fillStyle = '#c8bda6'; c.fillRect(-60, yS, SIDE[0] + 60, 1.2); c.fillRect(SIDE[1], yS, W + 60, 1.2); const gr = U.mk(77); for (let i = 0; i < 26; i++) { const x = -20 + gr() * (W + 20); if (x > SIDE[0] - 4 && x < SIDE[1]) continue; c.fillStyle = ['#3f7cc0', '#d6432f', '#e8a12a', '#5aa05a'][i % 4]; c.globalAlpha = .55; rr(c, x, yS + .1, 1.5 + gr() * 3, .9, .3); c.fill(); } c.globalAlpha = 1;
      c.fillStyle = '#827e76'; c.fillRect(-60, yS + 1.2, SIDE[0] + 60, 16); c.fillRect(SIDE[1], yS + 1.2, W + 60, 16);
      c.fillStyle = '#e9dfc8'; c.fillRect(20, yS + 8, 72, 7); c.fillStyle = '#b5523b'; c.fillRect(20, yS + 7.4, 72, .7);
      const stores = ['#3f7cc0', '#c62828', '#2e7d32', '#e8a12a', '#6a4c93', '#00838f', '#ad1457']; for (let i = 0; i < 7; i++) { c.fillStyle = stores[i]; c.fillRect(22 + i * 9.8, yS + 8.2, 7.6, .5); c.fillStyle = 'rgba(120,170,210,.6)'; c.fillRect(22.5 + i * 9.8, yS + 9, 6.6, 1.2); }
      c.fillStyle = '#f2efe6'; c.fillRect(104, yS + 8, 18, 7); c.fillStyle = '#c62828'; c.fillRect(104, yS + 7.5, 18, .8);
      for (const [x, y] of [[12, yS + 3], [96, yS + 3], [126, yS + 4], [150, yS + 5]]) palm(c, x, y);
      M.parked(c, s, [24, 31, 45, 52, 70, 77, 108, 115, 150, 157].map((x, i) => ({ x, y: yS + 4.5, ang: -Math.PI / 2, key: 'mall' + i + ':' + s.day })));
    },
    under(c, s) {
      // соседи: Bargain Bob's (каждые два дня другие машины), постояльцы мотеля, клиенты складов
      M.parked(c, s, [0, 1, 2, 3, 4, 5, 6, 7].map(i => ({ x: PX(2) + 3.5 + (i % 4) * 4.5, y: PY(2) + 5 + Math.floor(i / 4) * 6, ang: -Math.PI / 2, key: 'bob' + i + ':' + Math.floor(s.day / 2), tag: 1 })));
      M.parked(c, s, [0, 1, 2, 3].map(i => ({ x: PX(4) + 9.5 + i * 3.6, y: PY(4) + 15, ang: -Math.PI / 2, key: 'motel' + i + ':' + s.day })));
      M.parked(c, s, [{ x: PX(0) + 12, y: PY(0) + 5, ang: 0, key: 'stor1:' + s.day }, { x: PX(0) + 7, y: PY(0) + 10, ang: Math.PI, key: 'stor2:' + (s.day >> 1) }]);
    },
    over(c, s) {
      const b = bar(), sw = b.sweep, T = performance.now() / 1000;
      const ph = lightPh(TR.abs());   // светофоры на четырёх углах
      for (const [x, y, side] of [[BOX[0] - 1.6, ST - 1.8, 0], [BOX[1] + 1.6, ST + 14.6, 0], [BOX[1] + 1.6, ST - 1.8, 1], [BOX[0] - 1.6, ST + 14.6, 1]]) { const green = side ? ph === 'side' : ph === 'hw'; c.fillStyle = '#1d1f22'; rr(c, x - .5, y - .28, 1, .56, .1); c.fill(); M.beacon(c, x - .22, y, 'rgb(255,60,40)', !green, .13); M.beacon(c, x + .22, y, 'rgb(60,230,110)', green, .13); }
      if (sw) {   // перекладчик барьера: длинная жёлтая машина, «конвейер» секций, мигалки
        const x = sw.x, y = (L1 + YW) / 2 - .4, dir = sw.kind === 'narrow' ? -1 : 1;
        c.save(); c.translate(x, y); if (dir > 0) c.scale(-1, 1);
        c.fillStyle = 'rgba(0,0,0,.28)'; c.fillRect(-5.1, -1, 10.6, 2.4);
        c.fillStyle = '#f2c230'; rr(c, -5.3, -1.15, 10.6, 2.3, .3); c.fill(); c.fillStyle = '#2b2d30'; rr(c, -5, -.8, 1.6, 1.6, .2); c.fill(); rr(c, 3.4, -.8, 1.6, 1.6, .2); c.fill();
        c.fillStyle = '#c9a020'; for (let i = -2; i <= 2; i++) c.fillRect(i * 1.2 - .4, -1.15, .8, 2.3);
        c.restore();
        const on = Math.sin(T * 9) > 0; M.beacon(c, x - 4.4, y - 1, 'rgb(255,170,20)', on, .2); M.beacon(c, x + 4.4, y - 1, 'rgb(255,170,20)', !on, .2);
        M.caption(c, x, y - 3.6, '🚧 Перекладчик барьера');
        M.loop('btm', 'diesel', M.near(x, y)); M.loop('btm2', 'beep', M.near(x, y) * .6);
      } else { M.loop('btm', 'diesel', 0); M.loop('btm2', 'beep', 0); }
      if (!M.owns(7)) M.caption(c, PX(7) + 12.5, PY(7) + 2.2, '↗ второй въезд с Palomar St · 125% клиентов', 'rgba(120,200,255,.9)');
    }
  });

  M.tr([
    ['Калифорния · Chula Vista', 'California · Chula Vista', 'California · Chula Vista', 'Каліфорнія · Чула-Віста'],
    ['Шоссе на 4 полосы. С 06:00 до 21:00 влево одна полоса — клиентов вдвое меньше. Угловой участок справа внизу выходит на Palomar St: второй въезд, 125% клиентов. Ржавчины почти нет, земля дорогая.', 'A four-lane highway. From 06:00 to 21:00 only one lane runs left, so half the customers. The bottom-right corner lot also faces Palomar St: a second entrance and 125% customers. Almost no rust, expensive land.', 'Autopista de 4 carriles. De 06:00 a 21:00 solo un carril va a la izquierda: la mitad de clientes. El lote de la esquina inferior derecha da a Palomar St: segunda entrada y 125% de clientes. Casi sin óxido, terreno caro.', 'Шосе на 4 смуги. З 06:00 до 21:00 ліворуч лише одна смуга — клієнтів удвічі менше. Кутова ділянка праворуч унизу виходить на Palomar St: другий в’їзд, 125% клієнтів. Іржі майже немає, земля дорога.'],
    ['склады «U-Store-It»', 'U-Store-It storage', 'bodegas U-Store-It', 'склади U-Store-It'], ['мойка «Sparkle»', 'Sparkle car wash', 'autolavado Sparkle', 'мийка Sparkle'], ['площадка Bargain Bob’s', 'Bargain Bob’s lot', 'lote de Bargain Bob’s', 'майданчик Bargain Bob’s'],
    ['пустырь с тако', 'taco truck lot', 'terreno del taco', 'пустир з тако'], ['мотель «Sea Breeze»', 'Sea Breeze Motel', 'Motel Sea Breeze', 'мотель Sea Breeze'], ['твой гараж', 'your garage', 'tu taller', 'твій гараж'], ['двор столяра', 'carpenter’s yard', 'patio del carpintero', 'двір столяра'], ['бывшая заправка 76', 'old 76 station', 'antigua gasolinera 76', 'колишня заправка 76'],
    ['🚧 Перекладчик барьера', '🚧 Barrier transfer machine', '🚧 Máquina de barreras', '🚧 Перекладач бар’єра'],
    ['↗ второй въезд с Palomar St · 125% клиентов', '↗ second entrance from Palomar St · 125% customers', '↗ segunda entrada por Palomar St · 125% de clientes', '↗ другий в’їзд з Palomar St · 125% клієнтів'],
    ['🚧 Перекладчик барьера сужает шоссе: до 21:00 влево одна полоса, клиентов меньше.', '🚧 The barrier machine is narrowing the highway: one lane left until 21:00, fewer customers.', '🚧 La máquina de barreras estrecha la autopista: un carril a la izquierda hasta las 21:00, menos clientes.', '🚧 Перекладач бар’єра звужує шосе: до 21:00 ліворуч одна смуга, клієнтів менше.'],
    ['🚧 Барьер возвращают: влево снова две полосы.', '🚧 The barrier is moving back: two lanes left again.', '🚧 Regresan la barrera: otra vez dos carriles a la izquierda.', '🚧 Бар’єр повертають: ліворуч знову дві смуги.'],
    ['Вместе с участком. Выгорела на солнце, зато почти без ржавчины.', 'Comes with the lot. Sun-faded, but almost no rust.', 'Viene con el lote. Descolorido por el sol, pero casi sin óxido.', 'Разом із ділянкою. Вигоріла на сонці, зате майже без іржі.'],
    ['Пальма', 'Palm tree', 'Palmera', 'Пальма'], ['Агава', 'Agave', 'Agave', 'Агава'], ['Кактус', 'Cactus', 'Cactus', 'Кактус'], ['Бассейн мотеля', 'Motel pool', 'Alberca del motel', 'Басейн мотелю'], ['Шезлонг', 'Lounge chair', 'Camastro', 'Шезлонг'], ['Тако-трак', 'Taco truck', 'Camión de tacos', 'Тако-трак'],
    ['Навес старой заправки', 'Old gas station canopy', 'Techo de gasolinera vieja', 'Навіс старої заправки'], ['Островок колонок', 'Pump island', 'Isla de bombas', 'Острівець колонок'], ['Пылесос мойки', 'Car wash vacuum', 'Aspiradora del autolavado', 'Пилосос мийки'], ['Штабель досок', 'Lumber stack', 'Pila de madera', 'Штабель дошок'], ['Вагончик-офис', 'Office trailer', 'Oficina remolque', 'Вагончик-офіс'], ['Доски для серфа', 'Surfboards', 'Tablas de surf', 'Дошки для серфінгу'], ['Надувной человечек', 'Inflatable tube man', 'Muñeco inflable', 'Надувний чоловічок']
  ]);
})(globalThis.WW);
