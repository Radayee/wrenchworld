// WRENCHWORLD v6.14 — Колорадо: Clear Creek Canyon. Участки террасами вверх по склону, внизу узкая каньонная дорога.
// Дальняя полоса закрыта после камнепада, движение по одной полосе: регулировщики пускают его по очереди, по 3 часа в каждую сторону.
// Слева портал тоннеля, справа карман для спецтранспорта и площадка для цепей. Купишь верхний правый участок — откроется грунтовка сзади.
(function (WW) {
  'use strict';
  const M = WW.M614, U = WW.U, D = WW.D, N = WW.N, R = WW.R, TR = WW.TR, G = WW.G;
  const { rr, dot, sh } = M;
  const X0 = 44, Y0 = 16, PW = 25, PH = 18, ST = Y0 + 4 * PH, W = 158, H = 112;
  const PX = i => X0 + (i % 2) * PW, PY = i => Y0 + Math.floor(i / 2) * PH;
  const PORTAL = 16, FLAG = W - 10, LN = ST + 1.5, RY = 10.5, RX = X0 + 2 * PW + 3.5, DW = X0 + PW + 16.5;   // портал, регулировщик, рабочая полоса; грунтовка буквой Г: запад — y=RY, север — x=RX, съезд к участку — x=DW
  const CYC = 400, GO = 180, CLR = 20;                         // цикл: 180 мин на запад, 20 мин очистка, 180 на восток, 20 очистка

  // ---------- пропы ----------
  M.prop('pine', 2, 2, 'Сосна', c => { sh(c, 1, .9); for (const [r, col] of [[1.05, '#2c4a30'], [.75, '#365a38'], [.45, '#41693f']]) dot(c, 0, 0, r, col); dot(c, 0, 0, .12, '#5a4030'); });
  M.prop('boulder', 2, 2, 'Валун', c => { sh(c, 1, .8); c.fillStyle = '#7d756a'; c.beginPath(); c.moveTo(-.9, .3); c.lineTo(-.5, -.8); c.lineTo(.4, -.9); c.lineTo(.95, -.1); c.lineTo(.6, .8); c.lineTo(-.4, .85); c.fill(); c.fillStyle = 'rgba(255,255,255,.15)'; c.beginPath(); c.moveTo(-.5, -.8); c.lineTo(.4, -.9); c.lineTo(.1, -.2); c.fill(); });
  M.prop('headframe', 6, 6, 'Копёр старой шахты', c => { c.fillStyle = 'rgba(0,0,0,.25)'; c.fillRect(-2.2, -2.2, 6, 6); c.strokeStyle = '#5a4030'; c.lineWidth = .3; c.strokeRect(-2.6, -2.6, 5.2, 5.2); c.beginPath(); c.moveTo(-2.6, -2.6); c.lineTo(2.6, 2.6); c.moveTo(2.6, -2.6); c.lineTo(-2.6, 2.6); c.stroke(); dot(c, 0, 0, .9, '#3a3a3a'); c.strokeStyle = '#8a8a8a'; c.lineWidth = .12; c.beginPath(); c.arc(0, 0, .8, 0, 7); c.stroke(); });
  M.prop('orebin', 5, 3, 'Рудный бункер', c => { sh(c, 2.6, 1.6); c.fillStyle = '#6b4a32'; c.fillRect(-2.5, -1.5, 5, 3); c.fillStyle = '#58402c'; for (let x = -2.3; x < 2.5; x += .6) c.fillRect(x, -1.5, .3, 3); c.fillStyle = '#8a6a4a'; c.beginPath(); c.moveTo(-1, 1.5); c.lineTo(1, 1.5); c.lineTo(.5, 2.2); c.lineTo(-.5, 2.2); c.fill(); });
  M.prop('rafts', 4, 2, 'Рафты на прицепе', c => { sh(c, 2, .9); c.fillStyle = '#555'; c.fillRect(-2, -.9, 4, 1.8); for (const [y, col] of [[-.45, '#e8a12a'], [.45, '#1f6fbf']]) { c.fillStyle = col; rr(c, -1.9, y - .4, 3.8, .8, .4); c.fill(); c.fillStyle = 'rgba(0,0,0,.2)'; rr(c, -1.6, y - .2, 3.2, .4, .2); c.fill(); } });
  M.prop('skirack', 3, 1, 'Стойка с лыжами', c => { c.fillStyle = '#6b4a32'; c.fillRect(-1.5, -.1, 3, .2); const cols = ['#e53935', '#1e88e5', '#fdd835', '#43a047', '#8e24aa', '#fb8c00']; for (let i = 0; i < 6; i++) { c.fillStyle = cols[i]; c.fillRect(-1.35 + i * .5, -.45, .14, .9); } });
  M.prop('chainsign', 3, 1, 'Знак «площадка для цепей»', c => { c.fillStyle = '#4a4a4a'; c.fillRect(-.06, -.1, .12, .5); c.fillStyle = '#f2c230'; rr(c, -1.4, -.45, 2.8, .7, .08); c.fill(); c.fillStyle = '#111'; c.font = '800 .32px system-ui'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('CHAIN UP AREA', 0, -.1); });
  M.prop('cones', 2, 1, 'Конусы', c => { for (const x of [-.5, .5]) { dot(c, x, 0, .3, '#f07a1a'); dot(c, x, 0, .14, '#fff'); dot(c, x, 0, .07, '#f07a1a'); } }, false);

  // ---------- состояние ----------
  const PS = () => { const st = M.st(); return st.co || (st.co = { day: -1, rock: null, rockAt: null, vent: null, ventAt: null, rv: null, rvAt: null, pass: false, meet: null, meetAt: null }); };
  const off = () => M.st().coOff || 0;
  const phase = t => { const p = (((t + off()) % CYC) + CYC) % CYC; return p < GO ? 'W' : p < GO + CLR ? 'clr' : p < 2 * GO + CLR ? 'E' : 'clr'; };
  const nextFlip = t => { const p = (((t + off()) % CYC) + CYC) % CYC, marks = [GO, GO + CLR, 2 * GO + CLR, CYC]; for (const mk of marks) if (p < mk) return t + (mk - p); return t; };
  const rockNow = t => { const r = PS().rock; return r && t < r.t1 ? r : null; };
  const ventNow = t => { const v = PS().vent; return v && t < v.t1 ? v : null; };
  const westOpen = t => phase(t) === 'W' && !rockNow(t);
  function planDay(s) {
    const p = PS(), d0 = s.day * 1440, se = G.season ? G.season() : 0; p.day = s.day;
    p.rockAt = U.chance(.33) ? d0 + U.ri(480, 1080) : null;
    p.ventAt = U.chance(.25) ? d0 + U.ri(600, 960) : null;
    p.rvAt = se !== 3 && U.chance(.4) ? d0 + U.ri(540, 1020) : null;
    p.pass = se === 3 && U.chance(.35);
    p.hot = se === 1 && U.chance(.5);
    p.meetAt = d0 + U.ri(500, 900);
    if (p.pass) G.note('❄ Перевал Лавленд закрыт снегом: со стороны тоннеля почти никого, клиентов меньше.', 'info');
    if (p.hot) G.note('🌡 Жара: на подъёме закипают моторы — больше клиентов с перегревом.', 'good');
  }

  const P6 = [PX(6), PY(6)];
  M.site('ccc', {
    info: { i: '⛰', n: 'Колорадо · Clear Creek Canyon', d: 'Участки террасами вверх по склону каньона. После камнепада дорога в одну полосу: регулировщики пускают движение по очереди, по 3 часа в каждую сторону. Камнепады, работы в тоннеле, колонны автодомов. Верхний правый участок открывает грунтовку сзади.' },
    plotNames: ['копёр старой шахты', 'прокат лыж', 'терраса старых машин', 'рудный бункер', 'мотель «Bighorn»', 'цепи и шины', 'твой гараж', 'рафтинг «Clear Creek»'],
    outer: [   // соседи по склону: магазин и заправка у дороги, стоянка у тропы, домики, пилорама, склад проката
      { x: 19, y: Y0 + 3 * PH, w: 25, h: PH - 1, k: 'diner', sign: 'COUNTRY STORE', accent: '#2e5a3a' }, { x: 19, y: Y0 + 2 * PH, w: 25, h: PH, k: 'parking', sign: 'TRAILHEAD', signCol: '#5a4030' },
      { x: 19, y: Y0 + PH, w: 25, h: PH, k: 'trailers', col: '#a8997e' }, { x: 19, y: Y0, w: 25, h: PH, k: 'church' },
      { x: 99, y: Y0, w: 25, h: PH, k: 'yard', col: '#8f8270' }, { x: 99, y: Y0 + PH, w: 25, h: PH, k: 'warehouse', col: '#7d6a55' }, { x: 99, y: Y0 + 2 * PH, w: 25, h: PH - 2, k: 'scrap' }
    ],
    finish: ['#c9bba2', '#bfb197', '#6e4b35', '#4c4844'],
    dims: { W, H, street: ST, sw: 6, noHouses: 1, plots: { c: 2, r: 4, x0: X0, y0: Y0, pw: PW, ph: PH, own: [6], lock: [0, 4] }, joins: {}, pmod: { 1: 1.1, 2: .7, 3: 1.2, 5: .9, 7: 1.0 }, spots: M.garageSpots(P6[0], P6[1]) },
    layout(m, k, gate) {
      const at = i => M.at(m, k, gate, PX(i), PY(i));
      // 6 — твой гараж у дороги
      M.garage(at(6), q => { q.obj('trophies', 18, 1); q.obj('plant', 23, 1); q.obj('bin_gen', 1, 0); q.obj('pine', 0, 2); q.obj('boulder', 0, 6); q.obj('lamp', 0, 9, 3); });
      // 7 — рафтинг: сарай, рафты на прицепах, микроавтобус
      { const q = at(7); q.box(2, 1, 14, 7, [[8, 7]]); q.fill('road', 0, 8, 24, 17); q.fill('road', 18, 0, 22, 7); q.obj('rafts', 16, 9); q.obj('rafts', 16, 12); q.obj('yard', 2, 10); q.obj('pine', 21, 1); q.obj('cones', 10, 15); }
      // 4 — мотель «Bighorn»: длинный корпус и парковка; рамп вверх справа
      { const q = at(4); q.box(1, 2, 22, 7, []); q.fill('road', 0, 9, 24, 15); q.obj('neon', 20, 8); q.obj('pine', 0, 15); q.obj('pine', 22, 15); q.obj('bench', 4, 8); }
      // 5 — цепи и шины: мастерская на один бокс, штабеля шин
      { const q = at(5); q.box(2, 1, 13, 7, q.gate(5, 9, 7)); q.fill('road', 0, 8, 24, 17); q.fill('road', 5, 6, 9, 7); q.obj('tires', 15, 1); q.obj('tires', 16, 1); q.obj('tires', 17, 1); q.obj('tires', 15, 2); q.obj('yard', 19, 1); q.obj('pine', 22, 14); }
      // 2 — терраса старых машин на кирпичах
      { const q = at(2); q.fill('road', 0, 10, 24, 17); for (const x of [1, 6, 11]) q.obj('yard', x, 2); q.obj('oldcar', 17, 2); q.obj('oldcar', 20, 3); q.obj('boulder', 21, 11); q.obj('pine', 16, 8); }
      // 3 — рудный бункер: рельсы вагонеток, сарай
      { const q = at(3); q.obj('orebin', 3, 2); q.box(12, 1, 21, 7, [[16, 7]]); q.fill('road', 0, 9, 24, 17); q.obj('yard', 19, 10); q.obj('boulder', 2, 13); q.obj('pine', 9, 6); }
      // 0 — копёр старой шахты, отвал
      { const q = at(0); q.obj('headframe', 8, 4); q.box(16, 2, 23, 9, []); q.obj('boulder', 2, 12); q.obj('boulder', 5, 14); q.obj('pine', 1, 2); q.obj('pine', 20, 13); }
      // 1 — прокат лыж: домик, стойки, выезд на грунтовку справа
      { const q = at(1); q.box(2, 6, 14, 12, [[8, 12]]); q.fill('road', 0, 13, 24, 17); q.fill('road', DW - PX(1) - 2, 0, DW - PX(1) + 2, 12); q.obj('skirack', 3, 4); q.obj('skirack', 7, 4); q.obj('yard', 16, 13); q.obj('pine', 1, 1); }
      // карман для спецтранспорта и площадка для цепей справа от участков (у дороги)
      k.fill('road', X0 + 2 * PW + 4, ST - 5, FLAG - 3, ST - 1); k.obj('chainsign', X0 + 2 * PW + 6, ST - 7); for (const x of [X0 + 2 * PW + 14, X0 + 2 * PW + 26]) k.obj('cones', x, ST - 6);
      // грунтовка за верхним правым участком
      k.fill('road', 0, RY - 1, RX + 1, RY + 1); k.fill('road', RX - 1, 0, RX + 1, RY + 1); k.fill('road', DW - 2, RY + 2, DW + 2, Y0 - 1);   // Г: на запад и на север, съезд вниз к верхнему правому участку
      for (const x of [24, 60]) k.fill('road', x, RY - 4, x + 6, RY - 2);   // карманы для разъезда
      // склоны каньона: сосны и валуны
      for (const [x, y] of [[4, 20], [8, 44], [2, 64], [130, 20], [140, 34], [150, 46], [134, 60], [146, 66], [12, 4], [110, 4], [130, 2]]) k.obj('pine', x, y);
      for (const [x, y] of [[6, 30], [6, 76], [150, 56], [128, 72], [40, 2], [90, 3]]) k.obj('boulder', x, y);
    },
    road() {
      return {
        tracks: [
          { id: 'W', ax: 'h', c: LN, dir: -1, lo: -14, hi: W + 14, rate: .4 },
          { id: 'E', ax: 'h', c: LN, dir: 1, lo: -14, hi: W + 14, rate: .4 }
        ],
        holds() {
          const t = TR.abs(), h = [];
          if (!westOpen(t) || ventNow(t)) h.push({ t: 'W', s: FLAG });
          if (phase(t) !== 'E' || ventNow(t) || rockNow(t) || PS().pass) h.push({ t: 'E', s: PORTAL - 4 });
          return h;
        },
        obst() { const r = rockNow(TR.abs()); return r ? [{ x: r.x, y: LN, L: 8, v: 0 }] : []; },
        dens: () => (PS().pass ? .4 : 1),
        kind(tr, r) { const t = TR.abs(), rv = PS().rv; if (rv && t < rv.t1 && tr.id === 'W') return { opt: { body: /van|wagon/ }, vmax: .42, L: 8.5, W: 2.4, draw: rvDraw }; return r() < .3 ? { opt: { body: /pickup|suv|jeep|wagon/ } } : null; }
      };
    },
    tick(s, st, dt, t) {
      const p = PS(); if (p.day !== s.day) planDay(s);
      if (p.rockAt && t >= p.rockAt) { p.rock = { t0: t, t1: t + U.ri(40, 90), x: U.rf(X0 + 6, FLAG - 20) }; p.rockAt = null; G.note('🪨 Камнепад! Дорогу засыпало, её расчищают. Пока ни туда, ни обратно.', 'bad'); }
      if (p.ventAt && t >= p.ventAt) { p.vent = { t0: t, t1: t + U.ri(60, 120) }; p.ventAt = null; G.note('🚇 Работы в тоннеле: портал закрыт. Уехать влево пока нельзя.', 'info'); }
      if (p.rvAt && t >= p.rvAt) { p.rv = { t0: t, t1: t + 45 }; p.rvAt = null; G.toast('🚐 Колонна автодомов ползёт по каньону.', 'info'); }
      if (p.meetAt && t >= p.meetAt) { p.meet = { t0: t }; p.meetAt = null; }
      if (p.meet && t > p.meet.t0 + 14) p.meet = null;
      // клиенты в очереди на встречной фазе долго не ждут
      if (!westOpen(t)) for (const q of s.street || []) if (q.cut == null) q.cut = t + U.ri(40, 80);
    },
    blocked: (s, st, special) => { const t = TR.abs(); return (!westOpen(t) || !!ventNow(t)) && !(special && !rockNow(t)); },
    flow: () => { const p = PS(); return (p.pass ? .6 : 1) * (p.hot ? 1.2 : 1); },
    altClient: () => M.owns(1) && U.chance(.4) ? (U.chance(.5) ? { from: [.5, RY], exit: [.5, RY, [[-12, RY]]] } : { from: [RX, .5], exit: [RX, .5, [[RX, -12]]] }) : null,
    queue: i => [FLAG - 9 - i * 6.5, ST - 3, Math.PI],   // клиенты ждут в кармане у площадки для цепей, полосу не держат
    zones() { const t = TR.abs(), z = []; if (phase(t) !== 'W' || ventNow(t)) z.push([-60, ST, PORTAL + 3, ST + 6]); const r = rockNow(t); if (r) z.push([r.x - 5, ST, r.x + 5, ST + 6]); return z; },
    debug: [['rock'], ['vent'], ['rv'], ['meet'], ['flip']],
    trigger(s, st, k) {
      const p = PS(), t = TR.abs();
      if (k === 'rock') p.rock = { t0: t, t1: t + 50, x: U.rf(X0 + 6, FLAG - 20) };
      if (k === 'vent') p.vent = { t0: t, t1: t + 60 };
      if (k === 'rv') p.rv = { t0: t, t1: t + 45 };
      if (k === 'meet') p.meet = { t0: t };
      if (k === 'flip') { const st0 = M.st(); st0.coOff = ((st0.coOff || 0) + 200) % CYC; }
    },
    plotCars(PC, s) {
      const pool = Object.values(D.models).filter(m => m.y[0] <= s.year - 2), tough = pool.filter(m => /pickup|suv|jeep|wagon/.test(m.body || ''));
      s.plotCars = {};
      for (const [k, n, q] of [[1, 1, 'project'], [2, 3, 'junk'], [3, 1, 'project'], [5, 1, 'project'], [7, 1, 'project']]) {
        const sl = PC.slotsOf(k).slice(0, n); if (!sl.length) continue;
        s.plotCars[k] = sl.map((x, i) => { const md = U.pick(i % 2 && tough.length ? tough : pool); return PC.make({ model: md.id, year: U.ri(md.y[0], Math.min(s.year - 1, md.y[1] || s.year - 1)), q, note: 'Вместе с участком. Стояла на террасе в горах.' }, x); });
      }
    },
    ground(c, s) {
      const P = s.map.plots;
      c.fillStyle = '#8f8270'; c.fillRect(-60, -60, W + 120, H + 120);   // скалы каньона
      M.speckle(c, -50, -50, W + 100, H + 100, 900, 'rgba(60,50,40,.25)', 1.2, 61); M.speckle(c, -50, -50, W + 100, H + 100, 600, 'rgba(200,190,170,.18)', .9, 62);
      // террасы: каждый ряд выше предыдущего — подпорные стенки из камня
      const tone = ['#b8a98e', '#b0a186', '#a8997e', '#a09276'];
      for (let i = 0; i < 8; i++) { const r0 = N.plotRect(i, s.map), row = Math.floor(i / 2); c.fillStyle = P.own.includes(i) ? '#cbbd9f' : tone[row]; c.fillRect(r0[0], r0[1], PW, PH); }
      for (let r = 1; r < 4; r++) { const y = Y0 + r * PH; c.fillStyle = '#6d6458'; c.fillRect(X0 - 1, y - .25, 2 * PW + 2, .5); for (let x = X0; x < X0 + 2 * PW; x += 1.2) { c.fillStyle = 'rgba(0,0,0,.25)'; c.fillRect(x, y - .25, .08, .5); } }
      c.fillStyle = '#6d6458'; c.fillRect(X0 - 1, Y0 - .5, .6, 4 * PH + .5); c.fillRect(X0 + 2 * PW + .4, Y0 - .5, .6, 4 * PH + .5);
      // дорога: рабочая ближняя полоса, дальняя закрыта блоками после камнепада
      c.fillStyle = '#4f4c49'; c.fillRect(-60, ST, W + 120, 6); c.fillStyle = 'rgba(230,225,210,.75)'; c.fillRect(-60, ST + .15, W + 120, .12);
      c.fillStyle = '#5d5953'; c.fillRect(PORTAL + 6, ST + 3.1, FLAG - PORTAL - 12, 2.9); M.speckle(c, PORTAL + 6, ST + 3.2, FLAG - PORTAL - 12, 2.7, 160, 'rgba(120,110,100,.8)', .35, 66);
      for (let x = PORTAL + 6; x < FLAG - 6; x += 1.25) { c.fillStyle = '#d6d2c8'; rr(c, x, ST + 2.75, 1.15, .55, .08); c.fill(); }
      for (let x = PORTAL + 10; x < FLAG - 8; x += 22) { dot(c, x, ST + 4.5, .9, '#7d756a'); dot(c, x + 1.4, ST + 4.2, .6, '#8a8275'); }
      // ручей ниже дороги
      c.fillStyle = '#7b7264'; c.fillRect(-60, ST + 6, W + 120, 3); const T = performance.now() / 1000;
      c.fillStyle = '#4f7f8f'; c.fillRect(-60, ST + 9, W + 120, 6); c.strokeStyle = 'rgba(230,245,250,.5)'; c.lineWidth = .08; for (let i = 0; i < 18; i++) { const y = ST + 9.6 + (i % 6) * .9, x0 = ((i * 37 + T * 6) % (W + 60)) - 30; c.beginPath(); c.moveTo(x0, y); c.quadraticCurveTo(x0 + 1.5, y - .3, x0 + 3, y); c.stroke(); }
      for (const [x, y] of [[20, ST + 11], [60, ST + 13], [96, ST + 10], [130, ST + 12]]) dot(c, x, y, .7, '#8a8275');
      // портал тоннеля
      c.fillStyle = '#5b544a'; c.fillRect(-60, ST - 10, PORTAL + 60, 16); c.fillStyle = '#3a3631'; rr(c, PORTAL - 1, ST - 1.2, 2, 8.4, .3); c.fill();
      c.fillStyle = '#c9c2b3'; c.fillRect(PORTAL + .6, ST - 1.6, .7, 9.2); c.fillStyle = '#222'; c.font = '700 .9px system-ui'; c.save(); c.translate(PORTAL + .95, ST + 3); c.rotate(-Math.PI / 2); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#333'; c.fillText('TUNNEL 6', 0, 0); c.restore();
      // площадка для цепей и карман: гравий
      c.fillStyle = 'rgba(150,140,120,.6)'; c.fillRect(X0 + 2 * PW + 3, ST - 6, FLAG - X0 - 2 * PW - 5, 6);
    },
    under(c, s) {
      // грунтовка поверх асфальта: укатанная земля с колеёй
      const dirt = (x0, y0, x1, y1, v) => { c.fillStyle = '#8a7a62'; c.fillRect(x0, y0, x1 - x0, y1 - y0); c.fillStyle = 'rgba(70,58,44,.45)'; if (v) { c.fillRect((x0 + x1) / 2 - .9, y0, .35, y1 - y0); c.fillRect((x0 + x1) / 2 + .55, y0, .35, y1 - y0); } else { c.fillRect(x0, (y0 + y1) / 2 - .9, x1 - x0, .35); c.fillRect(x0, (y0 + y1) / 2 + .55, x1 - x0, .35); } };
      dirt(-60, RY - 1.5, RX + 1.5, RY + 1.5, 0); dirt(RX - 1.5, -60, RX + 1.5, RY + 1.5, 1); dirt(DW - 2.5, RY + 1.5, DW + 2.5, Y0, 1); for (const x of [24, 60]) dirt(x, RY - 4, x + 7, RY - 1.5, 0);
      M.speckle(c, -50, RY - 1.5, RX + 52, 3, 140, 'rgba(60,50,40,.35)', .2, 67);
      M.parked(c, s, [0, 1, 2].map(i => ({ x: PX(4) + 5 + i * 5, y: PY(4) + 12, ang: -Math.PI / 2, key: 'bighorn' + i + ':' + s.day })));
      M.parked(c, s, [{ x: PX(7) + 21, y: PY(7) + 4, ang: Math.PI / 2, key: 'raft:' + (s.day >> 1) }]);
    },
    over(c, s, st, t) {
      const p = PS(), T = performance.now(), blink = T % 900 < 450, ph = phase(t), mins = Math.max(0, Math.round(nextFlip(t) - t));
      // тоннель поверх машин: въезжают в темноту
      c.fillStyle = '#5b544a'; c.fillRect(-60, ST - .3, PORTAL + 59.4, 6.6); c.fillStyle = 'rgba(0,0,0,.5)'; c.fillRect(PORTAL - 2, ST, 1.4, 6);
      // регулировщики с табличками STOP / SLOW
      const flagger = (x, y, go, label) => { dot(c, x, y, .32, '#f07a1a'); dot(c, x, y, .18, '#e8c8a0'); c.fillStyle = '#333'; c.fillRect(x + .3, y - .9, .06, .8); dot(c, x + .33, y - 1.05, .42, go ? '#f2c230' : '#c62828'); c.fillStyle = go ? '#111' : '#fff'; c.font = '800 .22px system-ui'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(go ? 'SLOW' : 'STOP', x + .33, y - 1.04); };
      flagger(FLAG + 1, ST - .8, westOpen(t) && !ventNow(t)); flagger(PORTAL + 4, ST + 6.6, ph === 'E' && !ventNow(t) && !rockNow(t));
      M.caption(c, FLAG - 4, ST - 4.2, ph === 'W' ? '🚦 Едут к тоннелю · смена через ' + mins + ' мин' : ph === 'E' ? '🚦 Едут из тоннеля · клиенты ждут ' + mins + ' мин' : '🚦 Регулировщики очищают участок');
      const r = rockNow(t);
      if (r) { for (let k = 0; k < 7; k++) dot(c, r.x - 3 + k, LN + Math.sin(k * 2.3) * 1.2, .5 + (k % 3) * .25, ['#7d756a', '#8a8275', '#6d6458'][k % 3]); c.save(); c.translate(r.x + 5, LN - .2); c.fillStyle = '#f2c230'; rr(c, -1.8, -1, 3.6, 2, .3); c.fill(); c.fillStyle = '#2b2d30'; rr(c, -.5, -.7, 1.2, 1.4, .2); c.fill(); c.fillStyle = '#9aa0a6'; c.fillRect(-2.6, -1.1, .7, 2.2); c.restore(); M.beacon(c, r.x + 5, LN - 1.2, 'rgb(255,170,20)', blink, .2); M.caption(c, r.x, ST - 3, '🪨 Камнепад: дорогу расчищают'); M.loop('coload', 'diesel', M.near(r.x, LN) * .8); } else M.loop('coload', 'diesel', 0);
      if (ventNow(t)) M.caption(c, PORTAL + 2, ST - 3, '🚇 Тоннель закрыт: вентиляция');
      const rv = p.rv; if (rv && t < rv.t1) M.caption(c, W / 2, ST + 8, '🚐 Колонна автодомов');
      // встреча на грунтовке: пикап сдаёт назад в карман и пропускает встречного
      const m = p.meet; if (m) { const f = (t - m.t0) / 14, bay = 63, by0 = RY - 3; let ax, ay = RY, aa = 0, bx, by = RY, ba = Math.PI;
        // A едет на восток; встречный B идёт с севера и сворачивает на запад; A сдаёт задом в карман, пропускает и едет дальше на север
        if (f < .3) ax = -10 + f / .3 * (bay + 10); else if (f < .45) { ax = bay + 1 - (f - .3) / .15 * 1; ay = RY - (f - .3) / .15 * 3; aa = -.5; } else if (f < .7) { ax = bay; ay = by0; aa = 0; } else { const g = (f - .7) / .3; ax = bay + g * (RX - bay); ay = by0 + Math.min(1, g * 4) * 3; if (ax > RX - 1) { ax = RX; ay = RY - (g - .9) * 60; aa = -Math.PI / 2; } }
        if (f < .25) { bx = RX; by = -6 + f / .25 * (RY + 6); ba = Math.PI / 2; } else { bx = RX - (f - .25) / .75 * (RX + 20); by = RY; }
        R.drawFake(c, M.spec('meetA', s.year, { body: /pickup|suv|jeep/ }), ax, ay, aa); R.drawFake(c, M.spec('meetB', s.year, { body: /pickup|suv|jeep/ }), bx, by, ba); if (f > .3 && f < .5) M.caption(c, ax, ay - 3, '↩ сдаёт назад в карман'); }
      if (!M.owns(1)) M.caption(c, DW, Y0 - 3, '🔒 съезд на грунтовку — купи участок', 'rgba(120,200,255,.9)');
    }
  });
  function rvDraw(c, a, x, y, an) { c.save(); c.translate(x, y); c.rotate(an); sh(c, 4.3, 1.25); c.fillStyle = '#f1eee6'; rr(c, -4.2, -1.15, 8.4, 2.3, .4); c.fill(); c.fillStyle = '#8a6a4a'; c.fillRect(-4.2, -.25, 8.4, .5); c.fillStyle = '#5a7fa8'; c.fillRect(3.2, -.9, .7, 1.8); c.fillStyle = '#d8d2c2'; c.fillRect(-2.5, -.8, 2, 1.6); c.restore(); }

  M.tr([
    ['Колорадо · Clear Creek Canyon', 'Colorado · Clear Creek Canyon', 'Colorado · Clear Creek Canyon', 'Колорадо · Clear Creek Canyon'],
    ['Участки террасами вверх по склону каньона. После камнепада дорога в одну полосу: регулировщики пускают движение по очереди, по 3 часа в каждую сторону. Камнепады, работы в тоннеле, колонны автодомов. Верхний правый участок открывает грунтовку сзади.', 'Lots climb the canyon wall in terraces. After a rockslide the road is down to one lane: flaggers run traffic one way at a time, 3 hours each direction. Rockfalls, tunnel work, RV convoys. The top-right lot opens a dirt road out the back.', 'Los lotes suben por la pared del cañón en terrazas. Tras un derrumbe la carretera quedó en un carril: los banderilleros dejan pasar por turnos, 3 horas en cada sentido. Derrumbes, obras en el túnel, caravanas de casas rodantes. El lote superior derecho abre un camino de terracería por detrás.', 'Ділянки терасами вгору схилом каньйону. Після обвалу дорога в одну смугу: регулювальники пропускають рух по черзі, по 3 години в кожен бік. Обвали, роботи в тунелі, колони автобудинків. Верхня права ділянка відкриває ґрунтовку ззаду.'],
    ['копёр старой шахты', 'old mine headframe', 'castillete de la vieja mina', 'копер старої шахти'], ['прокат лыж', 'ski rental', 'renta de esquís', 'прокат лиж'], ['терраса старых машин', 'junk car terrace', 'terraza de autos viejos', 'тераса старих машин'], ['рудный бункер', 'ore bin', 'tolva de mineral', 'рудний бункер'],
    ['мотель «Bighorn»', 'Bighorn Motel', 'Motel Bighorn', 'мотель Bighorn'], ['цепи и шины', 'chains & tires', 'cadenas y llantas', 'ланцюги й шини'], ['рафтинг «Clear Creek»', 'Clear Creek Rafting', 'Rafting Clear Creek', 'рафтинг Clear Creek'],
    ['🚦 Регулировщики очищают участок', '🚦 Flaggers are clearing the stretch', '🚦 Los banderilleros despejan el tramo', '🚦 Регулювальники звільняють ділянку'],
    ['🪨 Камнепад: дорогу расчищают', '🪨 Rockfall: crews are clearing the road', '🪨 Derrumbe: están despejando el camino', '🪨 Обвал: дорогу розчищають'],
    ['🚇 Тоннель закрыт: вентиляция', '🚇 Tunnel closed: ventilation work', '🚇 Túnel cerrado: ventilación', '🚇 Тунель закрито: вентиляція'],
    ['🚐 Колонна автодомов', '🚐 RV convoy', '🚐 Caravana de casas rodantes', '🚐 Колона автобудинків'], ['↩ сдаёт назад в карман', '↩ backing into the pull-out', '↩ se echa en reversa al apartadero', '↩ здає назад у кишеню'],
    ['🔒 съезд на грунтовку — купи участок', '🔒 dirt road access — buy the lot', '🔒 acceso a la terracería — compra el lote', '🔒 з’їзд на ґрунтовку — купи ділянку'],
    ['❄ Перевал Лавленд закрыт снегом: со стороны тоннеля почти никого, клиентов меньше.', '❄ Loveland Pass is snowed in: almost nobody comes through the tunnel, fewer customers.', '❄ El paso Loveland está cerrado por nieve: casi nadie viene del túnel, menos clientes.', '❄ Перевал Лавленд закрито снігом: з боку тунелю майже нікого, клієнтів менше.'],
    ['🌡 Жара: на подъёме закипают моторы — больше клиентов с перегревом.', '🌡 Heat: engines boil over on the climb — more overheating customers.', '🌡 Calor: los motores se calientan en la subida — más clientes por sobrecalentamiento.', '🌡 Спека: на підйомі закипають мотори — більше клієнтів з перегрівом.'],
    ['🪨 Камнепад! Дорогу засыпало, её расчищают. Пока ни туда, ни обратно.', '🪨 Rockfall! The road is buried and crews are clearing it. Nobody gets through either way for now.', '🪨 ¡Derrumbe! La carretera quedó tapada y la están despejando. Por ahora nadie pasa.', '🪨 Обвал! Дорогу засипало, її розчищають. Поки ні туди, ні назад.'],
    ['🚇 Работы в тоннеле: портал закрыт. Уехать влево пока нельзя.', '🚇 Tunnel work: the portal is closed. Nobody can leave to the left for now.', '🚇 Obras en el túnel: la entrada está cerrada. Por ahora no se puede salir a la izquierda.', '🚇 Роботи в тунелі: портал закрито. Поки що виїхати ліворуч не можна.'],
    ['🚐 Колонна автодомов ползёт по каньону.', '🚐 An RV convoy is crawling through the canyon.', '🚐 Una caravana de casas rodantes avanza lento por el cañón.', '🚐 Колона автобудинків повзе каньйоном.'],
    ['Вместе с участком. Стояла на террасе в горах.', 'Comes with the lot. Sat on a mountain terrace.', 'Viene con el lote. Estuvo en una terraza en la montaña.', 'Разом із ділянкою. Стояла на терасі в горах.'],
    ['Сосна', 'Pine', 'Pino', 'Сосна'], ['Валун', 'Boulder', 'Roca', 'Валун'], ['Копёр старой шахты', 'Old mine headframe', 'Castillete de mina', 'Копер старої шахти'], ['Рудный бункер', 'Ore bin', 'Tolva de mineral', 'Рудний бункер'], ['Рафты на прицепе', 'Rafts on a trailer', 'Balsas en remolque', 'Рафти на причепі'], ['Стойка с лыжами', 'Ski rack', 'Rack de esquís', 'Стійка з лижами'], ['Знак «площадка для цепей»', 'Chain-up area sign', 'Letrero de zona de cadenas', 'Знак «майданчик для ланцюгів»'], ['Конусы', 'Cones', 'Conos', 'Конуси']
  ]);
  // строки с числом минут — переводим шаблоном
  if (WW.I18n && WW.I18n.add) {
    const reW = /^🚦 Едут к тоннелю · смена через (\d+) мин$/, reE = /^🚦 Едут из тоннеля · клиенты ждут (\d+) мин$/;
    const baseT = WW.I18n.text; if (baseT && !WW.I18n._co614) { WW.I18n._co614 = 1; WW.I18n.text = function (s) { const l = WW.I18n.language; if (l && l !== 'ru' && typeof s === 'string') { let m = s.match(reW); if (m) return M.L('', '🚦 Traffic toward the tunnel · switch in ' + m[1] + ' min', '🚦 Hacia el túnel · cambio en ' + m[1] + ' min', '🚦 Рух до тунелю · зміна за ' + m[1] + ' хв'); m = s.match(reE); if (m) return M.L('', '🚦 Traffic from the tunnel · customers wait ' + m[1] + ' min', '🚦 Desde el túnel · los clientes esperan ' + m[1] + ' min', '🚦 Рух з тунелю · клієнти чекають ' + m[1] + ' хв'); } return baseT.apply(this, arguments); }; }
  }
})(globalThis.WW);
