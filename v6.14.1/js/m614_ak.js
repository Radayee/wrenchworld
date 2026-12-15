// WRENCHWORLD v6.14 — Аляска: Chena Ridge Field под Фэрбанксом. Сверху взлётная полоса, между участками рулёжка,
// под дорогой три стальных ангара. Три самолёта живут по своему расписанию: выруливают, пересекают дорогу и закрывают переезд.
// Справа аэропорт: терминал и гараж. Купишь правый нижний участок — откроются ворота, клиенты поедут из гаража аэропорта.
(function (WW) {
  'use strict';
  const M = WW.M614, U = WW.U, D = WW.D, N = WW.N, R = WW.R, TR = WW.TR, G = WW.G;
  const { rr, dot, sh } = M;
  const X0 = 30, Y0 = 9, PW = 25, PH = 18, ST = Y0 + 2 * PH, W = 210, H = 76;
  const PX = i => X0 + (i % 5) * PW, PY = i => Y0 + Math.floor(i / 5) * PH;
  const XC = X0 + 2 * PW + 12.5;     // ось рулёжки
  const HANG = [55, XC, 130];          // центры стальных ангаров
  const HY = 58;                       // ворота ангаров
  const RWY = 3.5;                     // ось взлётной полосы
  const ZX = [XC - 9, XC + 9];         // переезд
  const GATE = [154, 31, 34];          // ворота в заборе аэропорта (x, y от, y до)
  const PLANES = [
    { n: 'Bush 180', L: 7.9, S: 11, col: '#c62828', col2: '#f4f1ea', kind: 'high' },
    { n: 'Northstar D2', L: 9.3, S: 14.6, col: '#f2c230', col2: '#2b2d30', kind: 'beaver' },
    { n: 'Arctic Twin', L: 15.8, S: 19.8, col: '#f4f1ea', col2: '#1f4fa0', kind: 'twin' }
  ];

  // ---------- пропы ----------
  M.prop('spruce', 2, 2, 'Ель под снегом', c => { sh(c, 1, .9); for (const [r, col] of [[1, '#1f3d2c'], [.72, '#2b5038'], [.45, '#355f43']]) dot(c, 0, 0, r, col); M.speckle(c, -.9, -.9, 1.8, 1.8, 14, 'rgba(240,246,250,.85)', .18, 5); dot(c, 0, 0, .12, '#eef4f8'); });
  M.prop('snowpile', 3, 2, 'Сугроб', c => { c.fillStyle = 'rgba(120,140,160,.35)'; c.beginPath(); c.ellipse(.15, .2, 1.5, .95, 0, 0, 7); c.fill(); c.fillStyle = '#eef3f7'; c.beginPath(); c.ellipse(0, 0, 1.45, .9, 0, 0, 7); c.fill(); c.fillStyle = '#ffffff'; c.beginPath(); c.ellipse(-.3, -.25, .8, .45, 0, 0, 7); c.fill(); });
  M.prop('plugpost', 1, 1, 'Розетка подогрева двигателя', c => { c.fillStyle = '#5c6066'; c.fillRect(-.12, -.12, .24, .24); c.fillStyle = '#f2c230'; c.fillRect(-.2, -.3, .4, .16); c.strokeStyle = '#222'; c.lineWidth = .05; c.beginPath(); c.moveTo(0, .1); c.quadraticCurveTo(.3, .4, .2, .5); c.stroke(); }, false);
  M.prop('tankbig', 4, 4, 'Топливный резервуар', c => { sh(c, 2, 2); dot(c, 0, 0, 1.95, '#d9dde2'); c.strokeStyle = '#a9b0b8'; c.lineWidth = .06; for (const r of [1.5, 1, .5]) { c.beginPath(); c.arc(0, 0, r, 0, 7); c.stroke(); } c.fillStyle = '#c62828'; c.font = '800 .45px system-ui'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('AK FUEL', 0, 0); M.speckle(c, -1.5, -1.6, 3, 1.2, 20, 'rgba(255,255,255,.9)', .2, 3); });
  M.prop('windsock', 1, 1, 'Ветроуказатель', c => { const t = performance.now() / 700; dot(c, 0, 0, .1, '#444'); c.save(); c.rotate(-.4 + Math.sin(t) * .15); for (let i = 0; i < 5; i++) { c.fillStyle = i % 2 ? '#fff' : '#f07a1a'; c.fillRect(.1 + i * .3, -.14 + i * .02, .3, .28 - i * .04); } c.restore(); });
  M.prop('kennel', 3, 2, 'Будки ездовых собак', c => { for (let i = 0; i < 3; i++) { c.fillStyle = '#7a5a3a'; rr(c, -1.4 + i * 1, -.8, .8, .7, .08); c.fill(); c.fillStyle = '#4a3622'; c.fillRect(-1.35 + i * 1, -.25, .7, .12); const t = performance.now() / 300 + i; dot(c, -1 + i, .45 + Math.sin(t) * .05, .2, ['#d8d2c6', '#6b5a48', '#2b2b2b'][i]); } });
  M.prop('snowmach', 2, 1, 'Снегоход', c => { sh(c, 1, .45); c.fillStyle = '#1f4fa0'; rr(c, -.9, -.32, 1.8, .64, .25); c.fill(); c.fillStyle = '#222'; c.fillRect(-.95, -.42, .9, .12); c.fillRect(-.95, .3, .9, .12); c.fillStyle = '#9aa0a6'; c.fillRect(.6, -.45, .12, .9); });
  const plowArt = c => { sh(c, 3.5, 1.4); c.fillStyle = '#f07a1a'; rr(c, -3, -1.2, 5.6, 2.4, .2); c.fill(); c.fillStyle = '#2b2d30'; rr(c, 1.2, -.9, 1.2, 1.8, .15); c.fill(); c.fillStyle = '#9aa0a6'; c.beginPath(); c.moveTo(3.4, -1.5); c.lineTo(3.0, 1.5); c.lineTo(3.3, 1.5); c.lineTo(3.7, -1.5); c.fill(); };
  M.prop('plowtruck', 7, 3, 'Грейдер дорожной службы', plowArt);
  M.prop('cabin', 6, 5, 'Хижина траппера', c => { sh(c, 3, 2.5); c.fillStyle = '#6e4e33'; c.fillRect(-3, -2.5, 6, 5); c.fillStyle = '#eef3f7'; c.fillRect(-3, -2.5, 6, 2.45); c.fillStyle = '#dfe7ee'; c.fillRect(-3, .05, 6, 2.45); c.strokeStyle = 'rgba(0,0,0,.25)'; c.lineWidth = .05; c.beginPath(); c.moveTo(-3, 0); c.lineTo(3, 0); c.stroke(); c.fillStyle = '#555'; c.fillRect(1.6, -1.8, .5, .5); const t = performance.now() / 400; for (let i = 0; i < 4; i++) dot(c, 1.85 + Math.sin(t + i) * .2, -2.2 - i * .5, .18 + i * .07, 'rgba(220,225,230,' + (.5 - i * .1) + ')'); });
  M.prop('runlight', 1, 1, 'Огонь рулёжки', c => { M.beacon(c, 0, 0, 'rgb(120,200,255)', true, .1); }, false);

  // ---------- самолёт сверху ----------
  function plane(c, i, x, y, ang, prop, alt) {
    const p = PLANES[i], L = p.L, Sp = p.S;
    c.save(); c.translate(x + alt * .8, y + alt * 1.1); c.rotate(ang); c.fillStyle = 'rgba(0,0,0,' + Math.max(.08, .3 - alt * .012) + ')';   // тень отстаёт, когда самолёт в воздухе
    c.fillRect(-L / 2, -.5, L, 1); c.fillRect(-.6, -Sp / 2, 1.4, Sp); c.fillRect(-L / 2, -1.8, 1, 3.6); c.restore();
    c.save(); c.translate(x, y); c.rotate(ang); const sc = 1 + alt * .02; c.scale(sc, sc);
    c.fillStyle = p.col2; rr(c, -.9, -Sp / 2, 1.8, Sp, .35); c.fill(); c.fillStyle = p.col; c.fillRect(-.9, -Sp / 2, 1.8, .7); c.fillRect(-.9, Sp / 2 - .7, 1.8, .7);
    c.fillStyle = p.col; c.beginPath(); c.moveTo(L / 2, 0); c.quadraticCurveTo(L / 2 - .2, -.7, L / 2 - 1.4, -.75); c.lineTo(-L / 2 + 1, -.35); c.lineTo(-L / 2, -.2); c.lineTo(-L / 2, .2); c.lineTo(-L / 2 + 1, .35); c.lineTo(L / 2 - 1.4, .75); c.quadraticCurveTo(L / 2 - .2, .7, L / 2, 0); c.fill();
    c.fillStyle = p.col2; c.fillRect(-L / 2 + 1, -.12, L - 2.6, .24);
    c.fillStyle = 'rgba(140,190,230,.85)'; c.fillRect(L / 2 - 2.4, -.5, .8, 1);
    c.fillStyle = p.col2; rr(c, -L / 2 - .1, -Sp * .17, 1.1, Sp * .34, .2); c.fill(); c.fillStyle = p.col; c.fillRect(-L / 2 + .2, -.08, .9, .16);
    const props = p.kind === 'twin' ? [[1.2, -3.2], [1.2, 3.2]] : [[L / 2 + .05, 0]];
    for (const [px, py] of props) {
      if (p.kind === 'twin') { c.fillStyle = '#d0d4d8'; rr(c, -1, py - .45, 2.4, .9, .3); c.fill(); }
      if (prop > .1) { c.fillStyle = 'rgba(40,40,40,' + Math.min(.35, prop * .35) + ')'; c.beginPath(); c.ellipse(px + .1, py, .12, 1.15, 0, 0, 7); c.fill(); }
      else { c.strokeStyle = '#2b2b2b'; c.lineWidth = .12; c.beginPath(); c.moveTo(px + .1, py - 1); c.lineTo(px + .1, py + 1); c.stroke(); }
      dot(c, px + .15, py, .16, '#555');
    }
    if (p.kind === 'beaver') dot(c, L / 2 - .2, 0, .55, '#3a3a3a');   // звездообразный мотор
    if (prop > .1 || alt > 0) { M.beacon(c, 0, -Sp / 2, 'rgb(255,40,40)', true, .12); M.beacon(c, 0, Sp / 2, 'rgb(40,220,90)', true, .12); if (performance.now() % 1000 < 120) M.beacon(c, -L / 2, 0, 'rgb(255,255,255)', true, .14); }
    c.restore();
  }

  // ---------- маршрут: ангар → перрон → переезд → рулёжка → полоса ----------
  const route = i => [[HANG[i], HY + 6], [HANG[i], ST + 9], [XC, ST + 9], [XC, ST + 3], [XC, Y0], [XC, RWY + 2.5], [XC - 3, RWY]];
  function along(pts, d) { for (let k = 0; k < pts.length - 1; k++) { const a = pts[k], b = pts[k + 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (d <= l) { const f = d / l; return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, Math.atan2(b[1] - a[1], b[0] - a[0])]; } d -= l; } const e = pts[pts.length - 1], p = pts[pts.length - 2]; return [e[0], e[1], Math.atan2(e[1] - p[1], e[0] - p[0])]; }
  const plen = pts => { let s = 0; for (let k = 0; k < pts.length - 1; k++) s += Math.hypot(pts[k + 1][0] - pts[k][0], pts[k + 1][1] - pts[k][1]); return s; };

  // ---------- состояние ----------
  const PST = () => { const st = M.st(); return st.pl || (st.pl = { home: [true, true, true], plan: [], ev: null, day: -1, sky: 'snow', moose: null, plow: null }); };
  const SKY = { snow: 'Снег весь день. Дорогу чистит грейдер.', ice: '🧊 Гололёд: клиентов меньше, машины ползут.', storm: '🌨 Буран: видно на полсотни метров, клиентов вдвое меньше.', frost: '🥶 Мороз −40: заводится не у всех, клиентов меньше.', clear: '☀ Ясный морозный день: клиентов больше.', thaw: '💧 Оттепель: слякоть и лужи.', aurora: '🌌 Ясно, ночью будет северное сияние.' };
  const skyW = k => k === 'storm' ? 'blizzard' : ['clear', 'aurora', 'frost'].includes(k) ? 'clear' : k === 'thaw' ? 'cloud' : 'snow';
  function planDay(s) {
    const p = PST(); p.day = s.day; p.plan = [];
    for (let i = 0; i < 3; i++) { const n = U.ri(0, 3); let home = p.home[i]; const ts = []; let t0 = U.ri(390, 700); for (let k = 0; k < n && t0 < 1230; k++) { ts.push(t0); t0 += U.ri(130, 320); } for (const t of ts) { p.plan.push({ i, t: s.day * 1440 + t, kind: home ? 'out' : 'in' }); home = !home; } }
    p.plan.sort((a, b) => a.t - b.t);
    p.sky = U.pick(['snow', 'snow', 'snow', 'ice', 'storm', 'frost', 'clear', 'clear', 'thaw', 'aurora']);
    s.weather = skyW(p.sky);
    p.mooseAt = U.chance(.55) ? s.day * 1440 + U.ri(420, 1200) : null;
    p.plowAt = (p.sky === 'snow' || p.sky === 'storm') ? [s.day * 1440 + 390, s.day * 1440 + 780] : [];
    G.note(SKY[p.sky], p.sky === 'clear' || p.sky === 'aurora' ? 'good' : 'info');
  }
  function startEv(i, kind, t) {
    const p = PST();
    p.ev = { i, kind, t0: t, dur: U.ri(70, 95), L: plen(route(i)) };
    WW.emit('sound', 'bell');
    G.toast(kind === 'out' ? '✈ ' + PLANES[i].n + ' выруливает из ангара — переезд закроется.' : '✈ ' + PLANES[i].n + ' заходит на посадку — скоро перекроют переезд.', 'info');
  }
  // где самолёт: вылет — прогрев, руление через переезд, разбег и взлёт; прилёт — посадка, руление, мотор глохнет
  function evPos(ev, t) {
    const path = route(ev.i), f = (t - ev.t0) / ev.dur, Lp = ev.L;
    if (ev.kind === 'out') {
      if (f < .12) { const q = along(path, 0); return { x: q[0], y: q[1], a: q[2], prop: f / .12, alt: 0, cross: f > .06 }; }
      if (f < .82) { const q = along(path, (f - .12) / .7 * Lp); return { x: q[0], y: q[1], a: q[2], prop: 1, alt: 0, cross: q[1] > ST - 9 }; }
      const g = (f - .82) / .18; return { x: XC - 3 - g * g * 170, y: RWY, a: Math.PI, prop: 1, alt: Math.max(0, (g - .45) * 30), cross: false };
    }
    if (f < .2) { const g = f / .2; return { x: W + 60 - g * (W + 63 - XC), y: RWY, a: Math.PI, prop: 1, alt: Math.max(0, (1 - g * 1.5) * 18), cross: false }; }
    if (f < .9) { const q = along(path, Lp - (f - .2) / .7 * Lp); return { x: q[0], y: q[1], a: q[2] + Math.PI, prop: 1, alt: 0, cross: q[1] > ST - 16 }; }
    const q = along(path, 0); return { x: q[0], y: q[1], a: -Math.PI / 2, prop: Math.max(0, 1 - (f - .9) / .1), alt: 0, cross: false };
  }
  const crossing = () => { const p = PST(); return !!(p.ev && evPos(p.ev, TR.abs()).cross); };
  const skyNow = () => PST().sky;
  const MOOSE = 9, PLOW = 4;   // минут лось на дороге; скорость грейдера, клеток в минуту
  const moosePos = t => { const m = PST().moose; if (!m) return null; const f = (t - m.t0) / MOOSE; return f < 0 || f > 1 ? null : { x: m.x + Math.sin(f * 7) * .6, y: ST - 3 + f * 12, f }; };

  const P5 = [PX(5), PY(5)];
  M.site('fbx', {
    info: { i: '🛩', n: 'Аляска · Chena Ridge Field', d: 'Три самолёта живут своей жизнью: выруливают из ангаров, пересекают дорогу и перекрывают переезд на полчаса. Снег, гололёд, бураны, морозы, лоси. Правый нижний участок — ворота к аэропорту: клиенты едут из гаража терминала.' },
    plotNames: ['нефтебаза Alaska Fuel', 'хижина траппера', 'рулёжка', 'база грейдеров', 'старый ангар-«Квонсет»', 'твой гараж', 'закрытая закусочная', 'рулёжка', 'заметённые машины', 'склад авиазапчастей'],
    rust: 1.3,
    outer: [   // соседи слева: лесопилка, домики-трейлеры, гараж дорожников; за ангарами — стоянка аэропорта
      { x: 5, y: Y0, w: 25, h: PH, k: 'yard', col: '#c9cfd3', snow: 1 }, { x: 5, y: Y0 + PH, w: 25, h: PH, k: 'trailers', col: '#d3d9dd', snow: 1 },
      { x: -20, y: Y0, w: 25, h: PH, k: 'factory', col: '#6b5a4c', snow: 1 }, { x: -20, y: Y0 + PH, w: 25, h: PH, k: 'diner', sign: 'ROADHOUSE', accent: '#1f4fa0', snow: 1 },
      { x: 5, y: ST + 9, w: 25, h: 16, k: 'parking', snow: 1 }, { x: 156, y: ST + 9, w: 25, h: 16, k: 'warehouse', col: '#8f959b', snow: 1 }
    ],
    finish: ['#bcc4c9', '#b3bcc1', '#6b4a35', '#4f555b'],
    dims: { W, H, street: ST, sw: 6, noHouses: 1, plots: { c: 5, r: 2, x0: X0, y0: Y0, pw: PW, ph: PH, own: [5], lock: [0, 2, 3, 7], adj: [[1, 3], [6, 8]] }, joins: {}, pmod: { 1: .7, 4: .85, 6: .75, 8: .7, 9: 1.15 }, spots: M.garageSpots(P5[0], P5[1]) },
    layout(m, k, gate) {
      const at = i => M.at(m, k, gate, PX(i), PY(i));
      // 5 — твой гараж: сруб под профнастилом; у мест во дворе — розетки подогрева двигателя
      M.garage(at(5), q => { q.obj('trophies', 18, 1); q.obj('plant', 23, 1); q.obj('bin_gen', 1, 0); q.obj('tank_oil2', 22, 7); for (const x of [12, 15, 18, 21]) q.obj('plugpost', x, 11); q.obj('snowpile', 0, 2); q.obj('spruce', 0, 5); q.obj('lamp', 0, 9, 3); });
      // 0 — нефтебаза: резервуары, будка, площадка бензовозов
      { const q = at(0); q.obj('tankbig', 1, 1); q.obj('tankbig', 6, 1); q.obj('tankbig', 1, 6); q.box(14, 2, 21, 8, [[17, 8]]); q.fill('road', 0, 11, 24, 17); q.obj('spruce', 22, 9); q.obj('snowpile', 7, 7); }
      // 1 — хижина траппера: собаки, снегоход, дрова
      { const q = at(1); q.obj('cabin', 2, 2); q.obj('kennel', 10, 3); q.obj('snowmach', 3, 9); q.obj('spruce', 17, 1); q.obj('spruce', 20, 6); q.obj('spruce', 15, 11); q.obj('snowpile', 7, 12); q.fill('road', 0, 13, 13, 17); q.obj('yard', 1, 12); q.obj('lumber', 9, 8); }
      // 3 — база грейдеров: гараж на два бокса и стоянка техники
      { const q = at(3); q.box(1, 1, 18, 8, q.gate(4, 8, 8).concat(q.gate(11, 15, 8))); q.fill('road', 0, 9, 24, 17); q.obj('plowtruck', 2, 11); q.obj('plowtruck', 12, 11); q.obj('snowpile', 20, 1); q.obj('snowpile', 20, 5); }
      // 4 — старый «Квонсет»: полукруглый ангар со снегоходами
      { const q = at(4); q.box(2, 1, 17, 8, q.gate(7, 11, 8)); q.fill('road', 0, 9, 24, 17); q.obj('snowmach', 3, 11); q.obj('snowmach', 15, 11); q.obj('spruce', 20, 1); q.obj('yard', 20, 11); }
      // 6 — закрытая закусочная: зал, вывеска, двор с одной машиной
      { const q = at(6); q.box(2, 1, 16, 8, [[9, 8]]); q.fill('road', 0, 9, 24, 17); q.obj('neon', 18, 3); q.obj('yard', 19, 10); q.obj('snowpile', 1, 15); q.obj('spruce', 21, 1); q.obj('bench', 3, 9); }
      // 8 — заметённые машины: четыре места в сугробах
      { const q = at(8); q.fill('road', 0, 13, 24, 17); for (const x of [1, 6, 11, 16]) q.obj('yard', x, 2); q.obj('snowpile', 21, 1); q.obj('snowpile', 21, 6); q.obj('spruce', 21, 10); q.obj('snowpile', 3, 9); }
      // 9 — склад авиазапчастей; справа ворота в заборе аэропорта
      { const q = at(9); q.box(2, 1, 13, 7, [[7, 7]]); q.fill('road', 0, 9, 24, 17); q.fill('road', 14, 2, 24, 8); q.obj('yard', 2, 12); q.obj('tires', 16, 0); q.obj('tires', 17, 0); q.obj('windsock', 22, 0); q.obj('pallets', 15, 10); }
      // рулёжка: синие огни по краям
      for (let y = Y0 + 1; y < ST - 1; y += 4) { k.obj('runlight', ZX[0] - .5, y); k.obj('runlight', ZX[1], y); }
      // аэропорт справа: терминал у полосы, гараж, дорога к воротам. С улицей не связан: вдоль улицы забор.
      k.box(162, 11, 202, 18, [[181, 18], [182, 18]]); k.box(172, 21, 192, 28, gate(180, 183, 28)); k.fill('road', 180, 27, 183, 30); k.fill('road', GATE[0] + 1, 31, 200, 34); k.fill('road', 180, 19, 183, 20);
      k.obj('windsock', 205, 9);
      for (const [x, y] of [[158, 22], [198, 38], [204, 24], [166, 38], [1, 9], [1, 40]]) k.obj('spruce', x, y);
      for (const [x, y] of [[160, 38], [196, 22]]) k.obj('snowpile', x, y);
    },
    road() {
      return {
        tracks: [{ id: 'L0', ax: 'h', c: ST + 1.5, dir: -1, lo: -14, hi: W + 14, rate: .3 }, { id: 'L1', ax: 'h', c: ST + 4.5, dir: 1, lo: -14, hi: W + 14, rate: .3 }],
        holds: () => crossing() ? [{ t: 'L0', s: ZX[1] + 1.5 }, { t: 'L1', s: ZX[0] - 1.5 }] : [],
        speedAt: () => (skyNow() === 'ice' ? .6 : skyNow() === 'storm' ? .55 : 1),
        dens: () => (skyNow() === 'storm' ? .5 : skyNow() === 'frost' ? .7 : 1),
        obst() {
          const p = PST(), o = [], t = TR.abs();
          if (p.ev) { const q = evPos(p.ev, t); if (q.alt === 0 && q.y > ST - 6 && q.y < ST + 12) o.push({ x: q.x, y: ST + 1.5, L: 20, v: 0 }, { x: q.x, y: ST + 4.5, L: 20, v: 0 }); }
          const ms = moosePos(t); if (ms && ms.y > ST - 2 && ms.y < ST + 8) o.push({ x: ms.x, y: ST + 1.5, L: 4, v: 0 }, { x: ms.x, y: ST + 4.5, L: 4, v: 0 });
          if (p.plow) o.push({ x: p.plow.x, y: ST + 1.5, L: 7, v: PLOW });
          return o;
        },
        kind(tr, r) { return r() < .35 ? { opt: { body: /pickup|suv|jeep|wagon/ } } : null; }
      };
    },
    tick(s, st, dt, t) {
      const p = PST(); if (p.day !== s.day) planDay(s);
      if (p.ev && t >= p.ev.t0 + p.ev.dur) { p.home[p.ev.i] = p.ev.kind === 'in'; p.ev = null; }
      if (!p.ev && p.plan.length && t >= p.plan[0].t) { const e = p.plan.shift(); if (p.home[e.i] === (e.kind === 'out')) startEv(e.i, e.kind, t); }
      if (p.mooseAt && t >= p.mooseAt) { p.moose = { t0: t, x: U.rf(20, W - 20) }; p.mooseAt = null; G.toast('🫎 Лось вышел на дорогу. Машины ждут, пока уйдёт.', 'info'); }
      if (p.moose && t > p.moose.t0 + MOOSE) p.moose = null;
      if (!p.plow && p.plowAt && p.plowAt.length && t >= p.plowAt[0]) { p.plowAt.shift(); p.plow = { x: W + 16 }; }
      if (p.plow) { p.plow.x -= PLOW * dt; if (p.plow.x < -16) p.plow = null; }
    },
    blocked: () => crossing(),
    flow: () => ({ ice: .8, storm: .5, clear: 1.15, aurora: 1.05, frost: .85, thaw: 1, snow: .95 })[skyNow()] || 1,
    altClient: () => M.owns(9) && U.chance(.4) ? { from: [181.5, 27.6], exit: [181.5, 27.4, [[181.5, 23]]] } : null,
    zones: () => crossing() ? [[ZX[0], ST, ZX[1], ST + 6]] : [],
    debug: [['plane'], ['moose'], ['plow'], ['ice'], ['storm'], ['frost'], ['clear'], ['thaw'], ['aurora']],
    trigger(s, st, k) {
      const p = PST(), t = TR.abs();
      if (k === 'plane') { if (!p.ev) { const i = U.ri(0, 2); startEv(i, p.home[i] ? 'out' : 'in', t); } return; }
      if (k === 'moose') { p.moose = { t0: t, x: U.rf(40, W - 40) }; return; }
      if (k === 'plow') { p.plow = { x: W + 16 }; return; }
      p.sky = k; s.weather = skyW(k);
    },
    plotCars(PC, s) {
      const pool = Object.values(D.models).filter(m => m.y[0] <= s.year - 2), tough = pool.filter(m => /pickup|suv|wagon|van|jeep/.test(m.body || ''));
      s.plotCars = {};
      for (const [k, n, q] of [[1, 1, 'junk'], [4, 1, 'project'], [6, 1, 'project'], [8, 4, 'junk'], [9, 1, 'project']]) {
        const sl = PC.slotsOf(k).slice(0, n); if (!sl.length) continue;
        s.plotCars[k] = sl.map(x => { const md = U.pick(tough.length ? tough : pool); return PC.make({ model: md.id, year: U.ri(md.y[0], Math.min(s.year - 1, md.y[1] || s.year - 1)), q, note: 'Вместе с участком. Простояла зиму под снегом.' }, x); });
      }
    },
    ground(c, s) {
      const P = s.map.plots, sky = skyNow();
      c.fillStyle = sky === 'thaw' ? '#c3cac6' : '#e9eff3'; c.fillRect(-60, -60, W + 120, H + 120);
      M.speckle(c, -50, -50, W + 100, H + 100, 1500, 'rgba(150,170,190,.16)', .5, 11);
      if (sky === 'thaw') M.speckle(c, -50, -50, W + 100, H + 100, 300, 'rgba(110,95,70,.3)', 1.1, 12);
      // взлётная полоса
      c.fillStyle = '#3f4449'; c.fillRect(-60, -4, W + 120, 11); c.fillStyle = '#f4f6f8'; for (let x = -50; x < W + 50; x += 8) c.fillRect(x, RWY - .12, 4, .24); c.fillRect(-60, -3.6, W + 120, .18); c.fillRect(-60, 6.4, W + 120, .18);
      for (const x0 of [2, W - 12]) for (let k = 0; k < 8; k++) c.fillRect(x0 + (x0 > 9 ? 0 : 0), -2.6 + k * 1.1, 6, .5);   // «зебра» торцов
      c.save(); c.fillStyle = '#f4f6f8'; c.font = '800 3px system-ui'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.translate(12, RWY); c.rotate(Math.PI / 2); c.fillText('09', 0, 0); c.restore(); c.save(); c.fillStyle = '#f4f6f8'; c.font = '800 3px system-ui'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.translate(W - 15, RWY); c.rotate(-Math.PI / 2); c.fillText('27', 0, 0); c.restore();
      for (let x = -50; x < W + 50; x += 6) { M.beacon(c, x, -3.9, 'rgb(255,250,220)', true, .08); M.beacon(c, x, 6.9, 'rgb(255,250,220)', true, .08); }
      // участки
      const tone = { 0: '#d6dde2', 1: '#e3e9ec', 3: '#cfd6db', 4: '#d9e0e5', 6: '#dfe5e9', 8: '#e6ecef', 9: '#d8dfe4' };
      for (let i = 0; i < 10; i++) { if (i === 2 || i === 7) continue; const r0 = N.plotRect(i, s.map); c.fillStyle = P.own.includes(i) ? '#c8cfd4' : tone[i]; c.fillRect(r0[0], r0[1], PW, PH); }
      c.fillStyle = '#dde4e8'; c.fillRect(-60, ST + 6, W + 120, H);   // под дорогой: снежное поле аэродрома
      // рулёжка до полосы и перрон у ангаров, жёлтая осевая
      c.fillStyle = '#596067'; c.fillRect(ZX[0], 6.5, ZX[1] - ZX[0], ST - 6.5); c.fillRect(ZX[0], ST + 6, ZX[1] - ZX[0], 4); c.fillRect(HANG[0] - 6, ST + 7, HANG[2] - HANG[0] + 12, 4); for (const hx of HANG) c.fillRect(hx - 6, ST + 10, 12, HY - ST - 10);
      c.strokeStyle = '#f2c230'; c.lineWidth = .16; c.beginPath(); c.moveTo(XC, 6.6); c.lineTo(XC, ST - .3); c.moveTo(XC, ST + 6.3); c.lineTo(XC, ST + 9); c.moveTo(HANG[0], ST + 9); c.lineTo(HANG[2], ST + 9); for (const hx of HANG) { c.moveTo(hx, ST + 9); c.lineTo(hx, HY); } c.stroke();
      c.strokeStyle = 'rgba(80,90,100,.7)'; c.lineWidth = .08; c.setLineDash([.3, .2]); c.beginPath(); for (const x of [ZX[0] - 1, ZX[1] + 1]) { c.moveTo(x, Y0); c.lineTo(x, ST - .3); } c.stroke(); c.setLineDash([]);
      // дорога: укатанный снег по краям
      c.fillStyle = '#4b5157'; c.fillRect(-60, ST, W + 120, 6); c.fillStyle = 'rgba(240,244,248,.8)'; c.fillRect(-60, ST, W + 120, .45); c.fillRect(-60, ST + 5.55, W + 120, .45);
      c.strokeStyle = '#e8d36a'; c.lineWidth = .12; c.setLineDash([1.4, 1.2]); c.beginPath(); c.moveTo(-60, ST + 3); c.lineTo(ZX[0], ST + 3); c.moveTo(ZX[1], ST + 3); c.lineTo(W + 60, ST + 3); c.stroke(); c.setLineDash([]);
      if (sky === 'ice') { c.fillStyle = 'rgba(190,225,245,.3)'; c.fillRect(-60, ST + .5, W + 120, 5); }
      c.fillStyle = 'rgba(200,40,40,.55)'; for (let x = ZX[0]; x < ZX[1]; x += 1.4) { c.fillRect(x, ST + .2, .7, .5); c.fillRect(x, ST + 5.3, .7, .5); }
      // забор аэропорта: от участков до края, вдоль улицы; ворота у склада запчастей
      c.strokeStyle = 'rgba(70,80,90,.75)'; c.lineWidth = .1; c.setLineDash([.25, .18]); c.beginPath(); c.moveTo(GATE[0] + .5, Y0); c.lineTo(GATE[0] + .5, GATE[1]); c.moveTo(GATE[0] + .5, GATE[2] + 1); c.lineTo(GATE[0] + .5, ST - 1.5); c.lineTo(W + 60, ST - 1.5); c.stroke(); c.setLineDash([]);
      // аэропорт: перрон у терминала, гараж изнутри
      c.fillStyle = '#596067'; c.fillRect(158, 6.5, 50, 4);
    },
    under(c, s) {
      M.parked(c, s, [0, 1, 2, 3, 4, 5].map(i => ({ x: 174.5 + i * 3, y: 24.5, ang: -Math.PI / 2, key: 'airp' + i + ':' + s.day })));
      M.parked(c, s, [{ x: PX(3) + 21, y: PY(3) + 13, ang: Math.PI / 2, key: 'plowpick:' + s.day }, { x: PX(0) + 6, y: PY(0) + 14, ang: 0, key: 'fuel:' + (s.day >> 2) }]);
    },
    over(c, s, st, t) {
      const p = PST(), T = performance.now(), blink = T % 900 < 450, cross = crossing(), sky = skyNow();
      if (p.ev) { const q = evPos(p.ev, t); plane(c, p.ev.i, q.x, q.y, q.a, q.prop, q.alt); M.loop('plane', 'prop', q.prop * Math.max(M.near(q.x, q.y), q.alt > 0 ? .35 : 0)); }
      else M.loop('plane', 'prop', 0);
      // стальные ангары поверх самолёта: внутри не видно
      for (const [i, hx] of HANG.entries()) {
        const open = p.ev && p.ev.i === i && evPos(p.ev, t).y > ST + 9;
        c.fillStyle = 'rgba(0,0,0,.2)'; c.fillRect(hx - 12 + .4, HY + .4, 24, 16);
        c.fillStyle = '#7d868e'; c.fillRect(hx - 12, HY, 24, 16); c.fillStyle = '#939ca4'; for (let x = hx - 12; x < hx + 12; x += 1) c.fillRect(x, HY, .5, 16);
        c.fillStyle = 'rgba(255,255,255,.85)'; c.fillRect(hx - 12, HY, 24, 1.2); M.speckle(c, hx - 12, HY + 1, 24, 3, 40, 'rgba(255,255,255,.8)', .3, 20 + i);
        c.fillStyle = open ? '#24282c' : '#aab3bb'; c.fillRect(hx - 10, HY - .4, 20, .8);
        c.fillStyle = '#c62828'; c.font = '800 1.4px system-ui'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('HANGAR ' + (i + 1), hx, HY + 4);
        if (p.home[i] && !(p.ev && p.ev.i === i)) { c.fillStyle = 'rgba(30,34,38,.75)'; c.font = '700 .9px system-ui'; c.fillText(PLANES[i].n, hx, HY + 6); }
      }
      const fg = c.createLinearGradient(0, HY + 8, 0, H); fg.addColorStop(0, 'rgba(233,239,243,0)'); fg.addColorStop(1, 'rgba(233,239,243,1)'); c.fillStyle = fg; c.fillRect(-60, HY + 8, W + 120, H - HY);
      if (p.ev) { const q = evPos(p.ev, t); if (q.y < HY - 2 || q.alt > 0) M.caption(c, q.x, q.y - 6 - q.alt * .3, '✈ ' + PLANES[p.ev.i].n + (p.ev.kind === 'out' ? ' · вылет' : ' · посадка')); }
      // шлагбаумы и красные огни переезда
      M.gateArm(c, ZX[1] + .8, ST - .5, 3, 1, cross, blink); M.gateArm(c, ZX[0] - .8, ST + 6.5, 3, -1, cross, blink);   // шлагбаумы поперёк полос: справа — для едущих влево, слева — для едущих вправо
      M.loop('akbell', 'bell', cross ? M.near(XC, ST) * .8 : 0);
      if (cross) M.caption(c, XC, ST + 8.5, '⛔ Переезд закрыт: самолёт');
      // лось
      const ms = moosePos(t); if (ms) { c.save(); c.translate(ms.x, ms.y); c.rotate(Math.PI / 2 + Math.sin(ms.f * 7) * .15); sh(c, 1.3, .5); c.fillStyle = '#4a3424'; rr(c, -1.2, -.45, 2.2, .9, .4); c.fill(); dot(c, 1.2, 0, .32, '#3e2b1e'); c.strokeStyle = '#c9b48a'; c.lineWidth = .14; for (const sg of [-1, 1]) { c.beginPath(); c.moveTo(1.1, sg * .2); c.lineTo(1, sg * .75); c.lineTo(1.35, sg * .95); c.stroke(); } c.restore(); if (ms.y > ST - 3 && ms.y < ST + 9) M.caption(c, ms.x, ST - 3.2, '🫎 Лось на дороге'); }
      // грейдер
      if (p.plow) { const x = p.plow.x, y = ST + 1.5; c.save(); c.translate(x, y); c.scale(-1, 1); plowArt(c); c.restore(); M.beacon(c, x - .5, y - 1, 'rgb(255,170,20)', blink, .2); M.beacon(c, x + 1, y - 1, 'rgb(255,170,20)', !blink, .2); M.caption(c, x, y - 3.4, '❄ Грейдер чистит дорогу'); c.fillStyle = 'rgba(255,255,255,.5)'; for (let i = 0; i < 6; i++) dot(c, x - 4 - Math.random() * 1.5, y + (Math.random() - .5) * 2.4, .25, 'rgba(255,255,255,.7)'); M.loop('plow', 'diesel', M.near(x, y) * .8); } else M.loop('plow', 'diesel', 0);
      if (!M.owns(9)) M.caption(c, GATE[0] - 2, GATE[1] - 2, '🔒 ворота к терминалу — купи участок', 'rgba(120,200,255,.9)');
      else { c.fillStyle = 'rgba(120,200,255,.6)'; c.fillRect(GATE[0] + .2, GATE[1], .6, GATE[2] - GATE[1] + 1); }
      // снег, буран, северное сияние
      const cam = R.cam || { x: 0, y: 0, z: 10 }, vw = (innerWidth || 1400) / (cam.z || 10), vh = (innerHeight || 900) / (cam.z || 10), sec = T / 1000;
      if (sky === 'snow' || sky === 'storm') { const n = sky === 'storm' ? 420 : 160, wind = sky === 'storm' ? 9 : 1.5; c.fillStyle = 'rgba(255,255,255,.85)'; for (let i = 0; i < n; i++) { const h1 = ((i * 9301 + 49297) % 233280) / 233280, h2 = ((i * 4447 + 1213) % 1000) / 1000; const x = cam.x - vw / 2 + (((h1 * vw + sec * wind * 3) % vw) + vw) % vw, y = cam.y - vh / 2 + ((h2 * vh + sec * 5) % vh); c.fillRect(x, y, .16, .16); } }
      if (sky === 'storm') { c.fillStyle = 'rgba(232,238,243,.5)'; c.fillRect(cam.x - vw, cam.y - vh, vw * 2, vh * 2); }
      if (sky === 'aurora' && WW.TM && (WW.TM.lit ? WW.TM.lit(s.min) : WW.TM.isNight(s.min))) { c.save(); c.globalCompositeOperation = 'lighter'; for (let k = 0; k < 3; k++) { const g = c.createLinearGradient(0, -24, 0, 14); g.addColorStop(0, 'rgba(60,255,160,0)'); g.addColorStop(.5, 'rgba(60,255,160,' + (.12 + .05 * Math.sin(sec / .9 + k)) + ')'); g.addColorStop(1, 'rgba(120,80,255,0)'); c.fillStyle = g; c.beginPath(); c.moveTo(-60, -24); for (let x = -60; x <= W + 60; x += 10) c.lineTo(x, 4 + Math.sin(x / 17 + sec / 1.4 + k) * 4 + k * 3); c.lineTo(W + 60, -24); c.fill(); } c.restore(); }
    }
  });

  M.tr([
    ['Аляска · Chena Ridge Field', 'Alaska · Chena Ridge Field', 'Alaska · Chena Ridge Field', 'Аляска · Chena Ridge Field'],
    ['Три самолёта живут своей жизнью: выруливают из ангаров, пересекают дорогу и перекрывают переезд на полчаса. Снег, гололёд, бураны, морозы, лоси. Правый нижний участок — ворота к аэропорту: клиенты едут из гаража терминала.', 'Three planes live their own lives: they taxi out of the hangars, cross the road and close the crossing for half an hour. Snow, black ice, blizzards, deep frost, moose. The bottom-right lot has a gate to the airport: customers drive over from the terminal garage.', 'Tres avionetas viven su propia vida: salen de los hangares, cruzan la carretera y cierran el cruce media hora. Nieve, hielo, ventiscas, heladas y alces. El lote inferior derecho tiene una puerta al aeropuerto: clientes desde el estacionamiento de la terminal.', 'Три літаки живуть своїм життям: виїжджають з ангарів, перетинають дорогу й перекривають переїзд на пів години. Сніг, ожеледь, хуртовини, морози, лосі. Права нижня ділянка — ворота до аеропорту: клієнти їдуть з гаража термінала.'],
    ['нефтебаза Alaska Fuel', 'Alaska Fuel tank farm', 'depósito Alaska Fuel', 'нафтобаза Alaska Fuel'], ['хижина траппера', 'trapper’s cabin', 'cabaña del trampero', 'хатина трапера'], ['рулёжка', 'taxiway', 'calle de rodaje', 'руліжна доріжка'], ['база грейдеров', 'snowplow depot', 'base de quitanieves', 'база грейдерів'],
    ['старый ангар-«Квонсет»', 'old Quonset hut', 'viejo hangar Quonset', 'старий ангар «Квонсет»'], ['закрытая закусочная', 'closed roadhouse', 'fonda cerrada', 'закрита закусочна'], ['заметённые машины', 'snowed-in cars', 'autos bajo la nieve', 'занесені снігом машини'], ['склад авиазапчастей', 'aircraft parts shed', 'bodega de refacciones de avión', 'склад авіазапчастин'],
    ['⛔ Переезд закрыт: самолёт', '⛔ Crossing closed: aircraft', '⛔ Cruce cerrado: avión', '⛔ Переїзд закрито: літак'], ['🔒 ворота к терминалу — купи участок', '🔒 terminal gate — buy the lot', '🔒 puerta a la terminal — compra el lote', '🔒 ворота до термінала — купи ділянку'],
    [' · вылет', ' · departure', ' · salida', ' · виліт'], [' · посадка', ' · landing', ' · aterrizaje', ' · посадка'],
    ['🫎 Лось на дороге', '🫎 Moose on the road', '🫎 Alce en la carretera', '🫎 Лось на дорозі'], ['🫎 Лось вышел на дорогу. Машины ждут, пока уйдёт.', '🫎 A moose walked onto the road. Cars wait until it leaves.', '🫎 Un alce salió a la carretera. Los autos esperan a que se vaya.', '🫎 Лось вийшов на дорогу. Машини чекають, поки піде.'],
    ['❄ Грейдер чистит дорогу', '❄ Snowplow clearing the road', '❄ La quitanieves limpia el camino', '❄ Грейдер чистить дорогу'],
    ['Снег весь день. Дорогу чистит грейдер.', 'Snow all day. The plow keeps the road open.', 'Nieva todo el día. La quitanieves limpia el camino.', 'Сніг цілий день. Дорогу чистить грейдер.'],
    ['🧊 Гололёд: клиентов меньше, машины ползут.', '🧊 Black ice: fewer customers, cars crawl.', '🧊 Hielo: menos clientes, los autos van lento.', '🧊 Ожеледь: клієнтів менше, машини повзуть.'],
    ['🌨 Буран: видно на полсотни метров, клиентов вдвое меньше.', '🌨 Blizzard: you can see fifty meters, half the customers.', '🌨 Ventisca: se ve a cincuenta metros, la mitad de clientes.', '🌨 Хуртовина: видно на півсотні метрів, клієнтів удвічі менше.'],
    ['🥶 Мороз −40: заводится не у всех, клиентов меньше.', '🥶 −40 frost: not every car starts, fewer customers.', '🥶 Helada de −40: no todos arrancan, menos clientes.', '🥶 Мороз −40: заводиться не в усіх, клієнтів менше.'],
    ['☀ Ясный морозный день: клиентов больше.', '☀ Clear frosty day: more customers.', '☀ Día despejado y helado: más clientes.', '☀ Ясний морозний день: клієнтів більше.'],
    ['💧 Оттепель: слякоть и лужи.', '💧 Thaw: slush and puddles.', '💧 Deshielo: aguanieve y charcos.', '💧 Відлига: сльота й калюжі.'],
    ['🌌 Ясно, ночью будет северное сияние.', '🌌 Clear skies, northern lights tonight.', '🌌 Despejado, esta noche habrá aurora boreal.', '🌌 Ясно, уночі буде північне сяйво.'],
    ['Вместе с участком. Простояла зиму под снегом.', 'Comes with the lot. Spent the winter under snow.', 'Viene con el lote. Pasó el invierno bajo la nieve.', 'Разом із ділянкою. Простояла зиму під снігом.'],
    ['Ель под снегом', 'Snowy spruce', 'Abeto nevado', 'Ялина під снігом'], ['Сугроб', 'Snowbank', 'Montón de nieve', 'Замет'], ['Розетка подогрева двигателя', 'Block heater outlet', 'Enchufe del calentador', 'Розетка підігріву двигуна'], ['Топливный резервуар', 'Fuel tank', 'Tanque de combustible', 'Паливний резервуар'],
    ['Ветроуказатель', 'Windsock', 'Manga de viento', 'Вітровказівник'], ['Будки ездовых собак', 'Sled dog houses', 'Casetas de perros de trineo', 'Будки їздових собак'], ['Снегоход', 'Snowmobile', 'Motonieve', 'Снігохід'], ['Грейдер дорожной службы', 'DOT snowplow', 'Quitanieves', 'Грейдер дорожньої служби'], ['Хижина траппера', 'Trapper’s cabin', 'Cabaña del trampero', 'Хатина трапера'], ['Огонь рулёжки', 'Taxiway light', 'Luz de rodaje', 'Вогонь руліжки']
  ].concat(PLANES.map(p => ['✈ ' + p.n + ' выруливает из ангара — переезд закроется.', '✈ ' + p.n + ' is taxiing out of the hangar — the crossing will close.', '✈ ' + p.n + ' sale del hangar: van a cerrar el cruce.', '✈ ' + p.n + ' виїжджає з ангара — переїзд закриють.']),
    PLANES.map(p => ['✈ ' + p.n + ' заходит на посадку — скоро перекроют переезд.', '✈ ' + p.n + ' is on final — the crossing will close soon.', '✈ ' + p.n + ' va a aterrizar: pronto cierran el cruce.', '✈ ' + p.n + ' заходить на посадку — скоро перекриють переїзд.'])));
})(globalThis.WW);
