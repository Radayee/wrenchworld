// WRENCHWORLD v6.14.2 — Аляска: Chena Ridge Field под Фэрбанксом. Сверху ВПП и параллельная рулёжка, между участками
// широкий коридор рулёжки к дороге, под дорогой — общая рулёжка и три стальных ангара. Самолёты рулят к любому торцу ВПП,
// взлетают, садятся и возвращаются; переезд закрыт, пока самолёт рядом. Справа аэропорт: терминал, вышка, пожарное депо,
// топливный склад и гараж-«портал» наземной техники: купишь правый нижний участок — клиенты поедут оттуда.
(function (WW) {
  'use strict';
  const M = WW.M614, U = WW.U, D = WW.D, N = WW.N, R = WW.R, TR = WW.TR, G = WW.G;
  const { rr, dot, sh } = M;
  const X0 = 30, Y0 = 36, PW = 25, PH = 18, ST = Y0 + 2 * PH, W = 292, H = 124;
  const PX = i => X0 + (i % 5) * PW, PY = i => Y0 + Math.floor(i / 5) * PH;
  const RWY = 6, TWY = 24, XL = 14, XR = W - 14;                // ВПП и параллельная рулёжка, торцы
  const ZX = [X0 + 2 * PW, X0 + 3 * PW], XC = (ZX[0] + ZX[1]) / 2;   // коридор рулёжки во всю ширину столбца
  const HT = ST + 6 + 12, HY = HT + 12;                         // общая рулёжка у ангаров и ворота ангаров
  const HANG = [55, XC, 130];
  const GATE = X0 + 5 * PW;                                     // забор аэропорта и ворота у участка 9
  const TERM = [246, 38, 284, 55], TWR = [201, 42], FIRE = [160, 36, 182, 44], FUEL = [166, 65], GAR = [160, 52];   // всё — не ближе 37 клеток к оси полосы: крылья рулящих не задевают
  const PLANES = [
    { n: 'Bush 180', L: 7.9, S: 11, col: '#b8392e', col2: '#ece6d8', kind: 'high' },
    { n: 'Northstar D2', L: 9.3, S: 14.6, col: '#d9a52a', col2: '#3a3d40', kind: 'beaver' },
    { n: 'Arctic Twin', L: 15.8, S: 19.8, col: '#e8e4da', col2: '#2b4f86', kind: 'twin' },
    { n: 'Yukon Air 19', L: 14, S: 17.5, col: '#ece8de', col2: '#7a2a22', kind: 'twin' }   // рейсовый у терминала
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
  M.prop('plowtruck', 7, 3, 'Снегоуборочная машина', plowArt);
  M.prop('cabin', 6, 5, 'Хижина траппера', c => { sh(c, 3, 2.5); c.fillStyle = '#6e4e33'; c.fillRect(-3, -2.5, 6, 5); c.fillStyle = '#eef3f7'; c.fillRect(-3, -2.5, 6, 2.45); c.fillStyle = '#dfe7ee'; c.fillRect(-3, .05, 6, 2.45); c.strokeStyle = 'rgba(0,0,0,.25)'; c.lineWidth = .05; c.beginPath(); c.moveTo(-3, 0); c.lineTo(3, 0); c.stroke(); c.fillStyle = '#555'; c.fillRect(1.6, -1.8, .5, .5); const t = performance.now() / 400; for (let i = 0; i < 4; i++) dot(c, 1.85 + Math.sin(t + i) * .2, -2.2 - i * .5, .18 + i * .07, 'rgba(220,225,230,' + (.5 - i * .1) + ')'); });
  M.prop('runlight', 1, 1, 'Огонь рулёжки', c => { M.beacon(c, 0, 0, 'rgb(120,200,255)', true, .1); }, false);

  // ---------- самолёт сверху: в стиле машин игры — мягкая тень, градиент по корпусу, тонкая тёмная обводка, остекление с бликом ----------
  const mix = (h, k) => { const n = parseInt(h.slice(1), 16), f = v => Math.max(0, Math.min(255, Math.round(k < 0 ? v * (1 + k) : v + (255 - v) * k))); return '#' + ((f(n >> 16 & 255) << 16) | (f(n >> 8 & 255) << 8) | f(n & 255)).toString(16).padStart(6, '0'); };
  // геометрия: нос по +x. wx — где крыло по длине, ch — хорда, sp — размах, st — размах стабилизатора
  const GEO = { high: { wx: .9, ch: 1.5, fw: 1.05, st: 3.8, cow: .55 }, beaver: { wx: 1.1, ch: 1.9, fw: 1.3, st: 4.6, cow: .78 }, twin: { wx: 2.2, ch: 2.0, fw: 1.55, st: 6.2, cow: .5 } };
  function planeShapes(c, P, g, fill) {
    const L = P.L, S = P.S, hl = L / 2;
    // крыло: слегка сужается к законцовкам, концы скруглены
    c.beginPath(); c.moveTo(g.wx + g.ch / 2, -S / 2 + .4); c.quadraticCurveTo(g.wx + g.ch / 2 - .1, -S / 2, g.wx + g.ch / 2 - .45, -S / 2); c.lineTo(g.wx - g.ch / 2 + .1, -S / 2); c.quadraticCurveTo(g.wx - g.ch / 2, -S / 2, g.wx - g.ch / 2, -S / 2 + .35);
    c.lineTo(g.wx - g.ch / 2, S / 2 - .35); c.quadraticCurveTo(g.wx - g.ch / 2, S / 2, g.wx - g.ch / 2 + .1, S / 2); c.lineTo(g.wx + g.ch / 2 - .45, S / 2); c.quadraticCurveTo(g.wx + g.ch / 2 - .1, S / 2, g.wx + g.ch / 2, S / 2 - .4); c.closePath(); fill('wing');
    // стабилизатор
    const tx = -hl + .45; c.beginPath(); c.moveTo(tx + .9, -.3); c.lineTo(tx + .55, -g.st / 2); c.lineTo(tx, -g.st / 2); c.lineTo(tx - .1, -.25); c.lineTo(tx - .1, .25); c.lineTo(tx, g.st / 2); c.lineTo(tx + .55, g.st / 2); c.lineTo(tx + .9, .3); c.closePath(); fill('stab');
    // гондолы двигателей у двухмоторного
    if (P.kind === 'twin') for (const sy of [-3.2, 3.2]) { c.beginPath(); c.moveTo(g.wx + 2.3, sy - .42); c.quadraticCurveTo(g.wx + 2.9, sy, g.wx + 2.3, sy + .42); c.lineTo(g.wx - 1.6, sy + .3); c.lineTo(g.wx - 1.6, sy - .3); c.closePath(); fill('nac'); }
    // фюзеляж: капот спереди, к хвосту сужается
    const fw = g.fw / 2; c.beginPath(); c.moveTo(hl, 0); c.bezierCurveTo(hl, -g.cow, hl - .6, -fw, hl - 1.2, -fw); c.lineTo(g.wx - g.ch * .8, -fw); c.bezierCurveTo(-hl * .3, -fw * .95, -hl + 1.2, -fw * .38, -hl, -fw * .22); c.lineTo(-hl, fw * .22); c.bezierCurveTo(-hl + 1.2, fw * .38, -hl * .3, fw * .95, g.wx - g.ch * .8, fw); c.lineTo(hl - 1.2, fw); c.bezierCurveTo(hl - .6, fw, hl, g.cow, hl, 0); c.closePath(); fill('body');
  }
  function plane(c, i, x, y, ang, prop, alt) {
    const P = PLANES[i], g = GEO[P.kind], L = P.L, hl = L / 2, sc = 1 + alt * .018, col = P.col, col2 = P.col2, dk = mix(col, -.5);
    // тень: отстаёт и светлеет, когда самолёт в воздухе
    c.save(); c.translate(x + .2 + alt * .8, y + .25 + alt * 1.1); c.rotate(ang); c.scale(Math.max(.7, 1 - alt * .01), Math.max(.7, 1 - alt * .01)); c.fillStyle = 'rgba(0,0,0,' + Math.max(.06, .3 - alt * .012) + ')'; planeShapes(c, P, g, () => c.fill()); c.restore();
    c.save(); c.translate(x, y); c.rotate(ang); c.scale(sc, sc); c.lineJoin = 'round';
    planeShapes(c, P, g, part => {
      if (part === 'wing') { const gw = c.createLinearGradient(g.wx + g.ch / 2, 0, g.wx - g.ch / 2, 0); gw.addColorStop(0, mix(col2, .15)); gw.addColorStop(.35, col2); gw.addColorStop(1, mix(col2, -.18)); c.fillStyle = gw; c.fill(); c.strokeStyle = mix(col2, -.55); c.lineWidth = .05; c.stroke(); }
      else if (part === 'stab') { c.fillStyle = mix(col2, -.06); c.fill(); c.strokeStyle = mix(col2, -.55); c.lineWidth = .045; c.stroke(); }
      else if (part === 'nac') { const gn = c.createLinearGradient(0, -.4, 0, .4); gn.addColorStop(0, mix(col, -.3)); gn.addColorStop(.5, mix(col, .2)); gn.addColorStop(1, mix(col, -.3)); c.fillStyle = gn; c.fill(); c.strokeStyle = dk; c.lineWidth = .045; c.stroke(); }
      else { const gb = c.createLinearGradient(0, -g.fw / 2, 0, g.fw / 2); gb.addColorStop(0, mix(col, -.35)); gb.addColorStop(.2, col); gb.addColorStop(.5, mix(col, .22)); gb.addColorStop(.8, col); gb.addColorStop(1, mix(col, -.35)); c.fillStyle = gb; c.fill(); c.strokeStyle = dk; c.lineWidth = .05; c.stroke(); }
    });
    // окраска: полоса вдоль фюзеляжа и полосы на законцовках
    c.fillStyle = mix(col2, -.1); c.fillRect(-hl + .4, -.09, L - 2.2, .18);
    c.fillStyle = col; for (const sy of [-1, 1]) c.fillRect(g.wx - g.ch / 2 + .05, sy * (P.S / 2 - .55) - .25, g.ch - .5, .5);
    // панели и элероны
    c.strokeStyle = 'rgba(0,0,0,.16)'; c.lineWidth = .025; c.beginPath(); for (const sy of [-1, 1]) { c.moveTo(g.wx - g.ch / 2 + .3, sy * P.S * .2); c.lineTo(g.wx - g.ch / 2 + .3, sy * (P.S / 2 - .9)); } for (let k = 1; k < 4; k++) { const xx = g.wx - g.ch * .8 - k * (L * .14); c.moveTo(xx, -g.fw * .42); c.lineTo(xx, g.fw * .42); } c.stroke();
    // остекление кабины поверх крыла: тёмное стекло с бликом
    const gx = g.wx + g.ch / 2, gl = c.createLinearGradient(gx + .9, 0, gx - .2, 0); gl.addColorStop(0, '#2a3a46'); gl.addColorStop(.5, '#18232c'); gl.addColorStop(1, '#2a3a46');
    c.fillStyle = gl; rr(c, gx - .1, -g.fw * .36, 1, g.fw * .72, .2); c.fill(); c.fillStyle = 'rgba(255,255,255,.14)'; c.beginPath(); c.moveTo(gx + .75, -g.fw * .3); c.lineTo(gx + .2, -g.fw * .3); c.lineTo(gx + .05, -g.fw * .05); c.closePath(); c.fill();
    if (P.kind === 'twin') { c.fillStyle = 'rgba(30,45,58,.75)'; for (let k = 0; k < 5; k++) { c.fillRect(g.wx - g.ch / 2 - .6 - k * 1.1, -g.fw / 2 + .06, .5, .14); c.fillRect(g.wx - g.ch / 2 - .6 - k * 1.1, g.fw / 2 - .2, .5, .14); } }
    // капот и винты: при работе — полупрозрачный диск, стоит — две лопасти
    const props = P.kind === 'twin' ? [[g.wx + 2.75, -3.2], [g.wx + 2.75, 3.2]] : [[hl + .02, 0]];
    for (const [px, py] of props) {
      dot(c, px - .05, py, P.kind === 'beaver' ? .5 : .3, '#2b2d30'); dot(c, px + .02, py, .14, '#9aa0a6');
      if (prop > .1) { c.fillStyle = 'rgba(60,62,66,' + Math.min(.32, prop * .32) + ')'; c.beginPath(); c.ellipse(px + .08, py, .1, P.kind === 'twin' ? 1.3 : 1.15, 0, 0, 7); c.fill(); c.strokeStyle = 'rgba(240,200,60,' + Math.min(.4, prop * .4) + ')'; c.lineWidth = .04; c.beginPath(); c.ellipse(px + .08, py, .1, P.kind === 'twin' ? 1.3 : 1.15, 0, 0, 7); c.stroke(); }
      else { c.fillStyle = '#2b2d30'; c.save(); c.translate(px + .08, py); c.rotate(.35); rr(c, -.07, -1.1, .14, 2.2, .07); c.fill(); c.fillStyle = '#f2c230'; c.fillRect(-.07, -1.1, .14, .16); c.fillRect(-.07, .94, .14, .16); c.restore(); }
    }
    // навигационные огни
    if (prop > .1 || alt > 0) { M.beacon(c, g.wx, -P.S / 2, 'rgb(255,40,40)', true, .12); M.beacon(c, g.wx, P.S / 2, 'rgb(40,220,90)', true, .12); if (performance.now() % 1000 < 120) M.beacon(c, -hl, 0, 'rgb(255,255,255)', true, .14); }
    c.restore();
  }

  // ---------- техника аэропорта (её можно взять в сервис) ----------
  const gse = {
    fuel(c) { sh(c, 1.3, 3.4); c.fillStyle = '#e8e2d2'; rr(c, -1.2, -3.4, 2.4, 6.8, .3); c.fill(); c.fillStyle = '#c62828'; rr(c, -1.2, 1.8, 2.4, 1.6, .3); c.fill(); c.fillStyle = '#b0b4b8'; rr(c, -1, -3.2, 2, 4.8, .9); c.fill(); c.fillStyle = '#c62828'; c.font = '800 .5px system-ui'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.save(); c.rotate(Math.PI / 2); c.fillText('JET A-1', -.8, 0); c.restore(); },
    tug(c) { sh(c, 1, .7); c.fillStyle = '#f2c230'; rr(c, -1, -.7, 2, 1.4, .25); c.fill(); c.fillStyle = '#2b2d30'; rr(c, -.3, -.5, .8, 1, .15); c.fill(); for (let i = 1; i <= 3; i++) { c.fillStyle = '#7f868c'; rr(c, -1 - i * 2.2, -.65, 1.9, 1.3, .15); c.fill(); c.fillStyle = ['#c62828', '#1f4fa0', '#2e7d32'][i - 1]; c.fillRect(-.9 - i * 2.2, -.45, 1.5, .9); } },
    deicer(c) { sh(c, 1.3, 3); c.fillStyle = '#f07a1a'; rr(c, -1.2, -3, 2.4, 6, .3); c.fill(); c.fillStyle = '#2b2d30'; rr(c, -1, 1.4, 2, 1.4, .2); c.fill(); c.strokeStyle = '#9aa0a6'; c.lineWidth = .3; c.beginPath(); c.moveTo(0, -1); c.lineTo(.8, -3.8); c.stroke(); dot(c, .8, -3.9, .35, '#dfe3e6'); },
    stairs(c) { sh(c, .9, 2); c.fillStyle = '#dfe3e6'; rr(c, -.9, -2, 1.8, 4, .2); c.fill(); c.fillStyle = 'rgba(0,0,0,.25)'; for (let y = -1.7; y < 1.6; y += .4) c.fillRect(-.7, y, 1.4, .1); },
    fire(c) { sh(c, 1.4, 3.6); c.fillStyle = '#d32f2f'; rr(c, -1.3, -3.6, 2.6, 7.2, .35); c.fill(); c.fillStyle = '#f2f0ea'; c.fillRect(-1.3, -.2, 2.6, .4); c.fillStyle = '#2b2d30'; rr(c, -1.1, 1.8, 2.2, 1.4, .2); c.fill(); dot(c, 0, -2, .45, '#b0b4b8'); },
    plow(c) { sh(c, 1.4, 3.6); c.fillStyle = '#f2c230'; rr(c, -1.2, -3, 2.4, 6, .3); c.fill(); c.fillStyle = '#2b2d30'; rr(c, -1, -.2, 2, 1.6, .2); c.fill(); c.fillStyle = '#9aa0a6'; c.beginPath(); c.moveTo(-1.9, 3.1); c.lineTo(1.9, 3.1); c.lineTo(1.5, 3.7); c.lineTo(-1.5, 3.7); c.fill(); }
  };
  for (const [k, n] of [['fuel', 'Топливозаправщик'], ['tug', 'Тягач с багажными тележками'], ['deicer', 'Машина противообледенения'], ['stairs', 'Самоходный трап'], ['fire', 'Пожарная машина аэропорта'], ['plow', 'Аэродромный снегоочиститель']]) M.prop('gse_' + k, 3, 7, n, gse[k]);

  // ---------- маршруты и время ----------
  const segLen = pts => { let s = 0; for (let k = 0; k < pts.length - 1; k++) s += Math.hypot(pts[k + 1][0] - pts[k][0], pts[k + 1][1] - pts[k][1]); return s; };
  function at(pts, d) { d = Math.max(0, d); for (let k = 0; k < pts.length - 1; k++) { const a = pts[k], b = pts[k + 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (d <= l) { const f = l ? d / l : 0; return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f]; } d -= l; } return pts[pts.length - 1].slice(); }
  const dirAt = (pts, d, L) => { const p0 = at(pts, d - 2.5), p1 = at(pts, Math.min(L, d + 2.5)); return Math.atan2(p1[1] - p0[1], p1[0] - p0[0]); };
  const VT = 6, WARM = 5, LINE = 2, SPIN = 3;   // руление, клеток в минуту; прогрев; выравнивание на полосе; остановка винта
  const taxiOut = (i, side) => [[HANG[i], HY + 8], [HANG[i], HT], [XC, HT], [XC, TWY], [side < 0 ? XL : XR, TWY], [side < 0 ? XL : XR, RWY]];
  const taxiIn = (i, side) => [[side < 0 ? XL : XR, RWY], [side < 0 ? XL : XR, TWY], [XC, TWY], [XC, HT], [HANG[i], HT], [HANG[i], HY + 8]];
  // вылет: прогрев в ангаре, руление к торцу (левому или правому), выравнивание, разбег против того торца и взлёт
  // прилёт: заход с любой стороны, посадка, пробег до дальнего торца, руление в ангар
  function plan(ev) {
    if (ev.kind === 'out') { ev.path = taxiOut(ev.i, ev.side); ev.L = segLen(ev.path); ev.tTaxi = WARM; ev.tLine = WARM + ev.L / VT; ev.tRoll = ev.tLine + LINE; ev.tEnd = ev.tRoll + 9; }
    else { ev.path = taxiIn(ev.i, ev.side); ev.L = segLen(ev.path); ev.tTouch = 3; ev.roll = (XR - XL - 30); ev.tRollEnd = ev.tTouch + 2 * ev.roll / (60 + VT); ev.tTaxiEnd = ev.tRollEnd + ev.L / VT; ev.tEnd = ev.tTaxiEnd + SPIN; }
    return ev;
  }
  function evPos(ev, t) {
    const m = t - ev.t0;
    if (ev.kind === 'out') {
      if (m < ev.tTaxi) { const p = ev.path[0]; return { x: p[0], y: p[1], a: -Math.PI / 2, prop: m / WARM, alt: 0, ph: 'warm' }; }
      if (m < ev.tLine) { const d = (m - ev.tTaxi) * VT, p = at(ev.path, d); return { x: p[0], y: p[1], a: dirAt(ev.path, d, ev.L), prop: 1, alt: 0, ph: 'taxi', d }; }
      const head = ev.side < 0 ? 0 : Math.PI, x0 = ev.side < 0 ? XL : XR;
      if (m < ev.tRoll) { const f = (m - ev.tLine) / LINE; let dA = head + Math.PI / 2; dA = Math.atan2(Math.sin(dA), Math.cos(dA)); return { x: x0, y: RWY, a: -Math.PI / 2 + dA * f, prop: 1, alt: 0, ph: 'line' }; }
      const tt = m - ev.tRoll, dist = .5 * 26 * tt * tt; return { x: x0 - ev.side * dist, y: RWY, a: head, prop: 1, alt: Math.max(0, (dist - 110) * .18), ph: 'roll' };
    }
    const dirX = -ev.side;   // садится в сторону того торца, куда потом рулит: пробег к ev.side
    const xT = ev.side > 0 ? XL + 30 : XR - 30, head = ev.side > 0 ? 0 : Math.PI;
    if (m < ev.tTouch) { const f = m / ev.tTouch; return { x: xT - ev.side * (1 - f) * 180, y: RWY, a: head, prop: 1, alt: (1 - f) * 22, ph: 'final' }; }
    if (m < ev.tRollEnd) { const tt = m - ev.tTouch, T = ev.tRollEnd - ev.tTouch, dec = (60 - VT) / T, dist = 60 * tt - .5 * dec * tt * tt; return { x: xT + ev.side * dist, y: RWY, a: head, prop: 1, alt: 0, ph: 'rollout' }; }
    if (m < ev.tTaxiEnd) { const d = (m - ev.tRollEnd) * VT, p = at(ev.path, d); return { x: p[0], y: p[1], a: dirAt(ev.path, d, ev.L), prop: 1, alt: 0, ph: 'taxi', d }; }
    const p = ev.path[ev.path.length - 1]; return { x: p[0], y: p[1], a: Math.PI / 2, prop: Math.max(0, 1 - (m - ev.tTaxiEnd) / SPIN), alt: 0, ph: 'spin' };
    void dirX;
  }
  // переезд закрыт, пока самолёт выруливает из ангара к дороге, пересекает её или подходит к ней с рулёжки
  function crossNow(ev, t) {
    if (!ev) return false; const q = evPos(ev, t);
    if (ev.kind === 'out') return q.ph === 'warm' ? (t - ev.t0) > WARM - 2 : q.ph === 'taxi' && q.y > ST - 14;
    if (q.ph !== 'taxi') return false;
    return (q.y > ST - 14 && q.y < HT + 2) || (Math.abs(q.y - TWY) < 1 && Math.abs(q.x - XC) < 28);
  }

  // ---------- состояние ----------
  const PST = () => { const st = M.st(); return st.pl2 || (st.pl2 = { home: [true, true, true], plan: [], ev: null, day: -1, sky: 'snow', moose: null, plow: null }); };
  const SKY = { snow: 'Снег весь день. Дорогу чистит снегоуборочная машина.', ice: '🧊 Гололёд: клиентов меньше, машины ползут.', storm: '🌨 Буран: видно на полсотни метров, клиентов вдвое меньше.', frost: '🥶 Мороз −40: заводится не у всех, клиентов меньше.', clear: '☀ Ясный морозный день: клиентов больше.', thaw: '💧 Оттепель: слякоть и лужи.', aurora: '🌌 Ясно, ночью будет северное сияние.' };
  const skyW = k => k === 'storm' ? 'blizzard' : ['clear', 'aurora', 'frost'].includes(k) ? 'clear' : k === 'thaw' ? 'cloud' : 'snow';
  function planDay(s) {
    const p = PST(); p.day = s.day; p.plan = [];
    for (let i = 0; i < 3; i++) { const n = U.ri(0, 3); let home = p.home[i], t0 = U.ri(390, 700); for (let k = 0; k < n && t0 < 1230; k++) { p.plan.push({ i, t: s.day * 1440 + t0, kind: home ? 'out' : 'in' }); home = !home; t0 += U.ri(150, 320); } }
    p.plan.sort((a, b) => a.t - b.t);
    p.sky = U.pick(['snow', 'snow', 'snow', 'ice', 'storm', 'frost', 'clear', 'clear', 'thaw', 'aurora']); s.weather = skyW(p.sky);
    p.mooseAt = U.chance(.55) ? s.day * 1440 + U.ri(420, 1200) : null;
    p.plowAt = (p.sky === 'snow' || p.sky === 'storm') ? [s.day * 1440 + 390, s.day * 1440 + 780] : [];
    G.note(SKY[p.sky], p.sky === 'clear' || p.sky === 'aurora' ? 'good' : 'info');
  }
  function startEv(i, kind, t) {
    const p = PST(); p.ev = plan({ i, kind, t0: t, side: U.chance(.5) ? -1 : 1 });
    G.toast(kind === 'out' ? '✈ ' + PLANES[i].n + ' выруливает из ангара — переезд закроется.' : '✈ ' + PLANES[i].n + ' заходит на посадку — скоро перекроют переезд.', 'info');
  }
  const crossing = () => crossNow(PST().ev, TR.abs());
  const skyNow = () => PST().sky;
  const MOOSE = 9;
  const plowKind = { tag: 'plow', vmax: .45, L: 7, W: 2.6, draw: (c, a, x, y, an) => { c.save(); c.translate(x, y); c.rotate(an - Math.PI / 2); gse.plow(c); c.restore(); } };
  const plowGo = () => { PST().plowWant = 1; };   // выезжает, как только на въезде есть место
  const moosePos = t => { const m = PST().moose; if (!m) return null; const f = (t - m.t0) / MOOSE; return f < 0 || f > 1 ? null : { x: m.x + Math.sin(f * 7) * .6, y: ST - 3 + f * 12, f }; };

  const P5 = [PX(5), PY(5)];
  const GZ = [ZX[0], ST, ZX[1], ST + 6];
  M.site('fbx', {
    info: { i: '🛩', n: 'Аляска · Chena Ridge Field', d: 'Три самолёта живут своей жизнью: выруливают из ангаров через дорогу, рулят к любому концу полосы и взлетают, садятся и возвращаются. Пока самолёт на рулёжке — переезд закрыт. Снег, гололёд, бураны, морозы, лоси. Справа целый аэропорт; правый нижний участок открывает ворота к гаражу аэропорта.' },
    plotNames: ['нефтебаза Alaska Fuel', 'хижина траппера', 'рулёжка', 'база снегоуборщиков', 'старый ангар-«Квонсет»', 'твой гараж', 'закрытая закусочная', 'рулёжка', 'заметённые машины', 'склад авиазапчастей'],
    rust: 1.3,
    outer: [
      { x: 5, y: Y0, w: 25, h: PH, k: 'yard', col: '#c9cfd3', snow: 1 }, { x: 5, y: Y0 + PH, w: 25, h: PH, k: 'trailers', col: '#d3d9dd', snow: 1 },
      { x: -20, y: Y0, w: 25, h: PH, k: 'factory', col: '#6b5a4c', snow: 1 }, { x: -20, y: Y0 + PH, w: 25, h: PH, k: 'diner', sign: 'ROADHOUSE', accent: '#1f4fa0', snow: 1 },
      { x: 5, y: ST + 10, w: 25, h: 18, k: 'parking', snow: 1 },
      { x: 158, y: ST + 10, w: 25, h: 18, k: 'warehouse', col: '#8f959b', snow: 1 }, { x: 183, y: ST + 10, w: 25, h: 18, k: 'parking', sign: 'RENTAL CARS', signCol: '#f2c230', snow: 1 },
      { x: 208, y: ST + 10, w: 25, h: 18, k: 'trailers', col: '#d3d9dd', snow: 1 }, { x: 233, y: ST + 10, w: 25, h: 18, k: 'parking', sign: 'LONG TERM', signCol: '#1f4fa0', snow: 1 }, { x: 258, y: ST + 10, w: 25, h: 18, k: 'yard', col: '#c9cfd3', snow: 1 },
      { x: 158, y: ST + 28, w: 25, h: 18, k: 'factory', col: '#5a5f66', snow: 1 }, { x: 183, y: ST + 28, w: 50, h: 18, k: 'field', col: '#dfe6ea', tree: '#2c4a30', snow: 1 }
    ],
    finish: ['#bcc4c9', '#b3bcc1', '#6b4a35', '#4f555b'],
    dims: { W, H, street: ST, sw: 6, noHouses: 1, plots: { c: 5, r: 2, x0: X0, y0: Y0, pw: PW, ph: PH, own: [5], lock: [0, 2, 3, 7], adj: [[1, 3], [6, 8]] }, joins: {}, pmod: { 1: .7, 4: .85, 6: .75, 8: .7, 9: 1.15 }, spots: M.garageSpots(P5[0], P5[1]) },
    layout(m, k, gate) {
      const at2 = i => M.at(m, k, gate, PX(i), PY(i));
      M.garage(at2(5), q => { q.obj('trophies', 18, 1); q.obj('plant', 23, 1); q.obj('bin_gen', 1, 0); q.obj('tank_oil2', 22, 7); for (const x of [12, 15, 18, 21]) q.obj('plugpost', x, 11); q.obj('snowpile', 0, 2); q.obj('spruce', 0, 5); q.obj('lamp', 0, 9, 3); });
      { const q = at2(0); q.obj('tankbig', 1, 1); q.obj('tankbig', 6, 1); q.obj('tankbig', 1, 6); q.box(14, 2, 21, 8, [[17, 8]]); q.fill('road', 0, 11, 24, 17); q.obj('spruce', 22, 9); q.obj('snowpile', 7, 7); }
      { const q = at2(1); q.obj('cabin', 2, 2); q.obj('kennel', 10, 3); q.obj('snowmach', 3, 9); q.obj('spruce', 17, 1); q.obj('spruce', 20, 6); q.obj('spruce', 15, 11); q.obj('snowpile', 7, 12); q.fill('road', 0, 13, 13, 17); q.obj('yard', 1, 12); q.obj('lumber', 9, 8); }
      { const q = at2(3); q.box(1, 1, 18, 8, q.gate(4, 8, 8).concat(q.gate(11, 15, 8))); q.fill('road', 0, 9, 24, 17); q.obj('plowtruck', 2, 11); q.obj('plowtruck', 12, 11); q.obj('snowpile', 20, 1); q.obj('snowpile', 20, 5); }
      { const q = at2(4); q.box(2, 1, 17, 8, q.gate(7, 11, 8)); q.fill('road', 0, 9, 24, 17); q.obj('snowmach', 3, 11); q.obj('snowmach', 15, 11); q.obj('spruce', 20, 1); q.obj('yard', 20, 11); }
      { const q = at2(6); q.box(2, 1, 16, 8, [[9, 8]]); q.fill('road', 0, 9, 24, 17); q.obj('neon', 18, 3); q.obj('yard', 19, 10); q.obj('snowpile', 1, 15); q.obj('spruce', 21, 1); q.obj('bench', 3, 9); }
      { const q = at2(8); q.fill('road', 0, 13, 24, 17); for (const x of [1, 6, 11, 16]) q.obj('yard', x, 2); q.obj('snowpile', 21, 1); q.obj('snowpile', 21, 6); q.obj('spruce', 21, 10); q.obj('snowpile', 3, 9); }
      { const q = at2(9); q.box(2, 1, 13, 7, [[7, 7]]); q.fill('road', 0, 9, 24, 17); q.fill('road', 14, 2, 24, 8); q.obj('yard', 2, 12); q.obj('tires', 16, 0); q.obj('tires', 17, 0); q.obj('pallets', 15, 10); }
      // аэропорт (не продаётся): дорога от ворот участка 9 к гаражу-«порталу» и к стоянке терминала; с улицей не связан
      k.fill('road', GATE, PY(9) + 2, TERM[2] - 2, PY(9) + 5); k.fill('road', GAR[0] + 4, GAR[1] - 2, GAR[0] + 8, PY(9) + 2);   // внутри гаража — под крышей
      for (const [x, y] of [[1, 40], [148, 31]]) k.obj('spruce', x, y);
    },
    road() {
      return {
        tracks: [{ id: 'L0', ax: 'h', c: ST + 1.5, dir: -1, lo: -14, hi: W + 14, rate: .3 }, { id: 'L1', ax: 'h', c: ST + 4.5, dir: 1, lo: -14, hi: W + 14, rate: .3 }],
        holds: () => crossing() ? [{ t: 'L0', s: ZX[1] + 1.5 }, { t: 'L1', s: ZX[0] - 1.5 }] : [],
        keepClear: () => [{ t: 'L0', a: ZX[0] - .5, b: ZX[1] + .5 }, { t: 'L1', a: ZX[0] - .5, b: ZX[1] + .5 }],   // на переезде не стоят никогда
        speedAt: () => (skyNow() === 'ice' ? .6 : skyNow() === 'storm' ? .55 : 1),
        dens: () => (skyNow() === 'storm' ? .5 : skyNow() === 'frost' ? .7 : 1),
        obst() {
          const p = PST(), o = [], t = TR.abs();
          if (p.ev) { const q = evPos(p.ev, t); if (q.alt === 0 && q.y > ST - 11 && q.y < ST + 17) o.push({ x: q.x, y: ST + 1.5, L: 22, v: 0 }, { x: q.x, y: ST + 4.5, L: 22, v: 0 }); }
          const ms = moosePos(t); if (ms && ms.y > ST - 2 && ms.y < ST + 8) o.push({ x: ms.x, y: ST + 1.5, L: 4, v: 0 }, { x: ms.x, y: ST + 4.5, L: 4, v: 0 });
          return o;   // снегоуборщику на поток всё равно — он едет поверх
        },
        kind(tr, r) { return r() < .35 ? { opt: { body: /pickup|suv|jeep|wagon/ } } : null; }
      };
    },
    tick(s, st, dt, t) {
      const p = PST(); if (p.day !== s.day) planDay(s);
      if (p.ev && t >= p.ev.t0 + p.ev.tEnd) { p.home[p.ev.i] = p.ev.kind === 'in'; p.ev = null; }
      if (!p.ev && p.plan.length && t >= p.plan[0].t) { const e = p.plan.shift(); if (p.home[e.i] === (e.kind === 'out')) startEv(e.i, e.kind, t); }
      if (p.ev && !p.ev.bell && crossNow(p.ev, t)) { p.ev.bell = 1; WW.emit('sound', 'bell'); }
      if (p.mooseAt && t >= p.mooseAt) { p.moose = { t0: t, x: U.rf(20, X0 + 5 * PW) }; p.mooseAt = null; G.toast('🫎 Лось вышел на дорогу. Машины ждут, пока уйдёт.', 'info'); }
      if (p.moose && t > p.moose.t0 + MOOSE) p.moose = null;
      if (p.plowAt && p.plowAt.length && t >= p.plowAt[0]) { p.plowAt.shift(); plowGo(); }
      if (p.plowWant && WW.RD) { if (WW.RD.agents().some(a => a.tag === 'plow' && !a.dead)) p.plowWant = 0; else if (WW.RD.inject('L0', plowKind)) p.plowWant = 0; }
    },
    blocked: () => crossing(),
    flow: () => ({ ice: .8, storm: .5, clear: 1.15, aurora: 1.05, frost: .85, thaw: 1, snow: .95 })[skyNow()] || 1,
    altClient: () => M.owns(9) && U.chance(.4) ? { from: [GAR[0] + 6.5, GAR[1] - 1], exit: [GAR[0] + 6.5, GAR[1] - 1, []] } : null,   // выезжает из гаража аэропорта и туда же уезжает
    queue: i => { const g = WW.N.streetSpot ? WW.N.streetSpot()[0] : P5[0] + 10; let x = g + i * 6.5; if (x > ZX[0] - 4) x += ZX[1] - ZX[0] + 8; return [x, ST + 1.5, Math.PI]; },   // очередь не встаёт на переезд
    zones: () => crossing() ? [GZ] : [],
    keepRect: () => GZ,
    debug: [['plane'], ['moose'], ['plow'], ['ice'], ['storm'], ['frost'], ['clear'], ['thaw'], ['aurora']],
    trigger(s, st, k) {
      const p = PST(), t = TR.abs();
      if (k === 'plane') { if (!p.ev) { const i = U.ri(0, 2); startEv(i, p.home[i] ? 'out' : 'in', t); } return; }
      if (k === 'moose') { p.moose = { t0: t, x: U.rf(40, X0 + 5 * PW - 10) }; return; }
      if (k === 'plow') { plowGo(); return; }
      p.sky = k; s.weather = skyW(k);
    },
    plotCars(PC, s) {
      const pool = Object.values(D.models).filter(m => m.y[0] <= s.year - 2), tough = pool.filter(m => /pickup|suv|wagon|van|jeep/.test(m.body || ''));
      s.plotCars = {};
      for (const [k, n, q] of [[1, 1, 'junk'], [4, 1, 'project'], [6, 1, 'project'], [8, 4, 'junk'], [9, 1, 'project']]) {
        const sl = PC.slotsOf(k).slice(0, n); if (!sl.length) continue;
        s.plotCars[k] = sl.map(x => { const md = U.pick(tough.length ? tough : pool); return M.rustFix(PC.make({ model: md.id, year: U.ri(md.y[0], Math.min(s.year - 1, md.y[1] || s.year - 1)), q, note: 'Вместе с участком. Простояла зиму под снегом.' }, x)); });
      }
    },
    ground(c, s) {
      const P = s.map.plots, sky = skyNow();
      c.fillStyle = sky === 'thaw' ? '#c3cac6' : '#e9eff3'; c.fillRect(-60, -60, W + 120, H + 120);
      M.speckle(c, -50, -50, W + 100, H + 100, 2200, 'rgba(150,170,190,.16)', .5, 11);
      if (sky === 'thaw') M.speckle(c, -50, -50, W + 100, H + 100, 400, 'rgba(110,95,70,.3)', 1.1, 12);
      // ВПП, параллельная рулёжка, соединения у торцов
      c.fillStyle = '#3f4449'; c.fillRect(-60, RWY - 5.5, W + 120, 11);
      c.fillStyle = '#f4f6f8'; for (let x = XL + 14; x < XR - 14; x += 8) c.fillRect(x, RWY - .12, 4, .24); c.fillRect(-60, RWY - 5.1, W + 120, .18); c.fillRect(-60, RWY + 4.9, W + 120, .18);
      for (const x0 of [XL - 8, XR + 2]) for (let k = 0; k < 8; k++) c.fillRect(x0, RWY - 4 + k * 1.1, 6, .5);
      c.save(); c.fillStyle = '#f4f6f8'; c.font = '800 3px system-ui'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.translate(XL + 6, RWY); c.rotate(-Math.PI / 2); c.fillText('09', 0, 0); c.restore(); c.save(); c.fillStyle = '#f4f6f8'; c.font = '800 3px system-ui'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.translate(XR - 6, RWY); c.rotate(Math.PI / 2); c.fillText('27', 0, 0); c.restore();
      c.fillStyle = '#596067'; c.fillRect(XL - 3, TWY - 3, XR - XL + 6, 6); for (const x of [XL, XR, XC]) c.fillRect(x - 3, RWY + 5, 6, TWY - RWY - 5);
      c.strokeStyle = '#f2c230'; c.lineWidth = .16; c.beginPath(); c.moveTo(XL, RWY + 5); c.lineTo(XL, TWY); c.lineTo(XR, TWY); c.lineTo(XR, RWY + 5); c.moveTo(XC, RWY + 5); c.lineTo(XC, TWY); c.stroke();
      for (let x = XL; x <= XR; x += 6) { M.beacon(c, x, RWY - 5.6, 'rgb(255,250,220)', true, .08); M.beacon(c, x, RWY + 5.6, 'rgb(255,250,220)', true, .08); M.beacon(c, x, TWY - 3.2, 'rgb(120,200,255)', true, .07); M.beacon(c, x, TWY + 3.2, 'rgb(120,200,255)', true, .07); }
      // участки
      const tone = { 0: '#d6dde2', 1: '#e3e9ec', 3: '#cfd6db', 4: '#d9e0e5', 6: '#dfe5e9', 8: '#e6ecef', 9: '#d8dfe4' };
      for (let i = 0; i < 10; i++) { if (i === 2 || i === 7) continue; const r0 = N.plotRect(i, s.map); c.fillStyle = P.own.includes(i) ? '#c8cfd4' : tone[i]; c.fillRect(r0[0], r0[1], PW, PH); }
      // коридор рулёжки к дороге (во всю ширину столбца — крылья не задевают заборы) и перрон ангаров
      c.fillStyle = '#596067'; c.fillRect(ZX[0], TWY, ZX[1] - ZX[0], ST - TWY); c.fillRect(ZX[0], ST + 6, ZX[1] - ZX[0], HT - ST - 6);
      c.fillRect(HANG[0] - 6, HT - 3, HANG[2] - HANG[0] + 12, 6); for (const hx of HANG) c.fillRect(hx - 6, HT, 12, HY - HT);
      c.strokeStyle = '#f2c230'; c.lineWidth = .16; c.beginPath(); c.moveTo(XC, TWY); c.lineTo(XC, ST - .3); c.moveTo(XC, ST + 6.3); c.lineTo(XC, HT); c.moveTo(HANG[0], HT); c.lineTo(HANG[2], HT); for (const hx of HANG) { c.moveTo(hx, HT); c.lineTo(hx, HY); } c.stroke();
      c.strokeStyle = 'rgba(80,90,100,.7)'; c.lineWidth = .1; c.setLineDash([.3, .2]); c.beginPath(); c.moveTo(-60, Y0 - 1.5); c.lineTo(ZX[0], Y0 - 1.5); c.moveTo(ZX[1], Y0 - 1.5); c.lineTo(W + 60, Y0 - 1.5); for (const x of [ZX[0], ZX[1]]) { c.moveTo(x, Y0 - 1.5); c.lineTo(x, ST - .3); } c.stroke(); c.setLineDash([]);
      for (let y = TWY + 4; y < ST - 1; y += 4) { M.beacon(c, ZX[0] + .6, y, 'rgb(120,200,255)', true, .08); M.beacon(c, ZX[1] - .6, y, 'rgb(120,200,255)', true, .08); }
      // дорога
      c.fillStyle = '#4b5157'; c.fillRect(-60, ST, W + 120, 6); c.fillStyle = 'rgba(240,244,248,.8)'; c.fillRect(-60, ST, W + 120, .45); c.fillRect(-60, ST + 5.55, W + 120, .45);
      c.strokeStyle = '#e8d36a'; c.lineWidth = .12; c.setLineDash([1.4, 1.2]); c.beginPath(); c.moveTo(-60, ST + 3); c.lineTo(ZX[0], ST + 3); c.moveTo(ZX[1], ST + 3); c.lineTo(W + 60, ST + 3); c.stroke(); c.setLineDash([]);
      if (sky === 'ice') { c.fillStyle = 'rgba(190,225,245,.3)'; c.fillRect(-60, ST + .5, W + 120, 5); }
      c.fillStyle = 'rgba(200,40,40,.55)'; for (let x = ZX[0]; x < ZX[1]; x += 1.4) { c.fillRect(x, ST + .2, .7, .5); c.fillRect(x, ST + 5.3, .7, .5); }
      // забор аэропорта: вдоль улицы справа, ворота у склада запчастей
      c.strokeStyle = 'rgba(70,80,90,.75)'; c.lineWidth = .1; c.setLineDash([.25, .18]); c.beginPath(); c.moveTo(GATE + .5, Y0 - 1.5); c.lineTo(GATE + .5, PY(9) + 2); c.moveTo(GATE + .5, PY(9) + 6); c.lineTo(GATE + .5, ST - 1.5); c.lineTo(W + 60, ST - 1.5); c.stroke(); c.setLineDash([]);
      // перроны аэропорта
      c.fillStyle = '#596067'; c.fillRect(214, TWY + 3, TERM[2] - 210, TERM[1] - TWY - 3); c.fillRect(214, TERM[1], TERM[0] - 214, TERM[3] - TERM[1]); c.fillRect(FIRE[0], TWY + 3, FIRE[2] - FIRE[0], FIRE[1] - TWY - 3);   // перрон у терминала и у депо
      c.strokeStyle = '#f2c230'; c.lineWidth = .14; c.beginPath(); c.moveTo(TERM[0] - 13, TWY + 3); c.lineTo(TERM[0] - 13, 36); c.quadraticCurveTo(TERM[0] - 13, 46.5, TERM[0] - 20, 46.5); c.moveTo(214, 46.5); c.lineTo(TERM[0] - 3, 46.5); c.stroke();
    },
    under(c, s) {
      // стоянка у терминала: один ряд, машины встречающих приезжают и уезжают
      M.lot(c, s, { x: 190, y: PY(9) + 6, w: 54, h: 10, k: 'parking', seed: 501 });
      const T = performance.now() / 1000;
      // топливный склад за дорогой
      for (let k = 0; k < 3; k++) { c.save(); c.translate(FUEL[0] + k * 6, FUEL[1]); R.DEC2.tankbig(c); c.restore(); }
      // пожарное депо: два бокса воротами к перрону, машина сбоку
      roofBox(c, FIRE[0], FIRE[1], FIRE[2] - FIRE[0], FIRE[3] - FIRE[1], '#a53a2c', '#8a2e22', 'flat'); for (let k = 0; k < 2; k++) { c.fillStyle = '#e8e2d2'; c.fillRect(FIRE[0] + 3 + k * 9, FIRE[1] - .3, 6, .5); } M.beacon(c, FIRE[2] - 2, FIRE[1] + 1.5, 'rgb(255,60,40)', Math.sin(T * 1.5) > .6, .2);
      c.save(); c.translate(FIRE[2] + 4.5, FIRE[1] + 4); gse.fire(c); c.restore();
      // техника у гаража: топливозаправщик, противообледенитель, снегоочиститель, тягач с тележками
      for (const [k2, x, y] of [['fuel', 192.5, 51.5], ['deicer', 196.5, 51.5], ['plow', 200.5, 51.5], ['tug', 213, 51]]) { c.save(); c.translate(x, y); gse[k2](c); c.restore(); }
      // ЦУП: служебный корпус и вышка с остеклённой кабиной
      roofBox(c, TWR[0] - 9, TWR[1] - 3, 18, 8, '#b8bfc5', '#9aa3ab', 'flat');
      c.fillStyle = 'rgba(0,0,0,.3)'; c.beginPath(); c.arc(TWR[0] + .8, TWR[1] + 1, 4.6, 0, 7); c.fill();
      const oct = r => { c.beginPath(); for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4 + Math.PI / 8; c.lineTo(TWR[0] + Math.cos(a) * r, TWR[1] + Math.sin(a) * r); } c.closePath(); };
      oct(4.6); c.fillStyle = '#4a5056'; c.fill(); oct(4.1); const gT = c.createRadialGradient(TWR[0] - 1, TWR[1] - 1, .5, TWR[0], TWR[1], 4.1); gT.addColorStop(0, 'rgba(150,215,205,.95)'); gT.addColorStop(1, 'rgba(70,140,130,.95)'); c.fillStyle = gT; c.fill();
      c.strokeStyle = '#3a3f44'; c.lineWidth = .12; for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4 + Math.PI / 8; c.beginPath(); c.moveTo(TWR[0] + Math.cos(a) * 2.2, TWR[1] + Math.sin(a) * 2.2); c.lineTo(TWR[0] + Math.cos(a) * 4.1, TWR[1] + Math.sin(a) * 4.1); c.stroke(); }
      oct(2.3); c.fillStyle = '#5a6066'; c.fill(); c.strokeStyle = '#8a8d92'; c.lineWidth = .1; c.beginPath(); c.moveTo(TWR[0], TWR[1]); c.lineTo(TWR[0] + 1.6, TWR[1] - 1.6); c.stroke(); M.beacon(c, TWR[0] + 1.6, TWR[1] - 1.6, 'rgb(255,60,40)', Math.sin(T * 2) > 0, .22);
      // рейсовый борт у терминала: нос к зданию, трап у двери
      plane(c, 3, TERM[0] - 13, 46.5, 0, 0, 0); c.save(); c.translate(TERM[0] - 18, 42.6); gse.stairs(c); c.restore();
      terminal(c, T);
    },
    over(c, s, st, t) {
      const p = PST(), T = performance.now(), blink = T % 900 < 450, cross = crossing(), sky = skyNow();
      if (p.ev) { const q = evPos(p.ev, t); plane(c, p.ev.i, q.x, q.y, q.a, q.prop, q.alt); M.loop('plane', 'prop', q.prop * Math.max(M.near(q.x, q.y), q.alt > 0 ? .3 : 0)); }
      // стальные ангары и гараж аэропорта — поверх: что внутри, не видно
      for (const [i, hx] of HANG.entries()) {
        const open = p.ev && p.ev.i === i && (() => { const q = evPos(p.ev, t); return q.y > HY - 3; })();
        c.fillStyle = 'rgba(0,0,0,.2)'; c.fillRect(hx - 12 + .4, HY + .4, 24, 16);
        c.fillStyle = '#7d868e'; c.fillRect(hx - 12, HY, 24, 16); c.fillStyle = '#939ca4'; for (let x = hx - 12; x < hx + 12; x += 1) c.fillRect(x, HY, .5, 16);
        c.fillStyle = 'rgba(255,255,255,.85)'; c.fillRect(hx - 12, HY, 24, 1.2);
        c.fillStyle = open ? '#24282c' : '#aab3bb'; c.fillRect(hx - 10, HY - .4, 20, .8);
      }
      { const cx0 = TERM[0] + 6, cx1 = TERM[2] - 6; c.fillStyle = 'rgba(0,0,0,.18)'; c.fillRect(cx0 + .5, PY(9) + 1.2, cx1 - cx0, 4); c.fillStyle = '#e8ecef'; c.fillRect(cx0, TERM[3] - .2, cx1 - cx0, 4.2); c.fillStyle = 'rgba(0,0,0,.1)'; for (let x = cx0 + 1; x < cx1; x += 2) c.fillRect(x, TERM[3] - .2, .1, 4.2);   // навес над тротуаром у входа
        c.fillStyle = '#1f4fa0'; rr(c, (cx0 + cx1) / 2 - 9, TERM[3] + 3.1, 18, 1.4, .2); c.fill(); c.fillStyle = '#fff'; c.font = '800 1px system-ui'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('CHENA RIDGE FIELD · TERMINAL', (cx0 + cx1) / 2, TERM[3] + 3.8); }
      roofBox(c, GAR[0], GAR[1] - 6, 26, 10, '#8f959b', '#7d868e', 'ribs'); c.fillStyle = '#2b2f33'; c.fillRect(GAR[0] + 4, GAR[1] + 3.6, 5, .6);   // гараж: ворота внизу, машины ныряют внутрь
      c.fillStyle = '#1f4fa0'; c.font = '800 1px system-ui'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('GROUND EQUIPMENT', GAR[0] + 16, GAR[1] - 1);
      const fg = c.createLinearGradient(0, HY + 8, 0, H); fg.addColorStop(0, 'rgba(233,239,243,0)'); fg.addColorStop(1, 'rgba(233,239,243,1)'); c.fillStyle = fg; c.fillRect(-60, HY + 8, X0 + 5 * PW + 60, H - HY);
      if (p.ev) { const q = evPos(p.ev, t); if (q.y < HY - 2 || q.alt > 0) M.caption(c, U.clamp(q.x, 10, W - 10), q.y - 7 - q.alt * .3, '✈ ' + PLANES[p.ev.i].n + (p.ev.kind === 'out' ? ' · вылет' : ' · посадка')); }
      M.gateArm(c, ZX[1] + .8, ST - .5, 3, 1, cross, blink); M.gateArm(c, ZX[0] - .8, ST + 6.5, 3, -1, cross, blink);
      M.loop('akbell', 'bell', cross ? M.near(XC, ST) * .7 : 0);
      if (cross) M.caption(c, XC, ST + 9.5, '⛔ Переезд закрыт: самолёт');
      const ms = moosePos(t); if (ms) { c.save(); c.translate(ms.x, ms.y); c.rotate(Math.PI / 2 + Math.sin(ms.f * 7) * .15); sh(c, 1.3, .5); c.fillStyle = '#4a3424'; rr(c, -1.2, -.45, 2.2, .9, .4); c.fill(); dot(c, 1.2, 0, .32, '#3e2b1e'); c.strokeStyle = '#c9b48a'; c.lineWidth = .14; for (const sg of [-1, 1]) { c.beginPath(); c.moveTo(1.1, sg * .2); c.lineTo(1, sg * .75); c.lineTo(1.35, sg * .95); c.stroke(); } c.restore(); if (ms.y > ST - 3 && ms.y < ST + 9) M.caption(c, ms.x, ST - 3.2, '🫎 Лось на дороге'); }
      // снегоуборочная машина — обычный участник потока: едет медленно, за ней собирается хвост, на чужие машины не наезжает
      const pl = WW.RD && WW.RD.agents().find(a => a.tag === 'plow' && !a.dead);
      if (pl && pl.x != null) { const x = pl.x, y = pl.y; M.beacon(c, x - .8, y - 1.4, 'rgb(255,170,20)', blink, .22); M.beacon(c, x + .8, y - 1.4, 'rgb(255,170,20)', !blink, .22); M.caption(c, x, y - 3.8, '❄ Снегоуборщик чистит дорогу'); if (pl.v > .5) for (let i = 0; i < 8; i++) dot(c, x + 4.2 + Math.random() * 2, y + (Math.random() - .5) * 3, .25, 'rgba(255,255,255,.75)'); M.loop('plow', 'diesel', M.near(x, y) * .8); } else M.loop('plow', 'diesel', 0);
      if (!M.owns(9)) M.caption(c, GATE - 2, PY(9) + 1, '🔒 ворота к аэропорту — купи участок', 'rgba(120,200,255,.9)');
      else { c.fillStyle = 'rgba(120,200,255,.6)'; c.fillRect(GATE + .2, PY(9) + 2, .6, 4); }
      const cam = R.cam || { x: 0, y: 0, z: 10 }, vw = (innerWidth || 1400) / (cam.z || 10), vh = (innerHeight || 900) / (cam.z || 10), sec = T / 1000;
      if (sky === 'snow' || sky === 'storm') { const n = sky === 'storm' ? 420 : 160, wind = sky === 'storm' ? 9 : 1.5; c.fillStyle = 'rgba(255,255,255,.85)'; for (let i = 0; i < n; i++) { const h1 = ((i * 9301 + 49297) % 233280) / 233280, h2 = ((i * 4447 + 1213) % 1000) / 1000; const x = cam.x - vw / 2 + (((h1 * vw + sec * wind * 3) % vw) + vw) % vw, y = cam.y - vh / 2 + ((h2 * vh + sec * 5) % vh); c.fillRect(x, y, .16, .16); } }
      if (sky === 'storm') { c.fillStyle = 'rgba(232,238,243,.5)'; c.fillRect(cam.x - vw, cam.y - vh, vw * 2, vh * 2); }
      if (sky === 'aurora' && WW.TM && (WW.TM.lit ? WW.TM.lit(s.min) : WW.TM.isNight(s.min))) { c.save(); c.globalCompositeOperation = 'lighter'; for (let k = 0; k < 3; k++) { const g = c.createLinearGradient(0, -24, 0, 14); g.addColorStop(0, 'rgba(60,255,160,0)'); g.addColorStop(.5, 'rgba(60,255,160,' + (.12 + .05 * Math.sin(sec / .9 + k)) + ')'); g.addColorStop(1, 'rgba(120,80,255,0)'); c.fillStyle = g; c.beginPath(); c.moveTo(-60, -24); for (let x = -60; x <= W + 60; x += 10) c.lineTo(x, 4 + Math.sin(x / 17 + sec / 1.4 + k) * 4 + k * 3); c.lineTo(W + 60, -24); c.fill(); } c.restore(); }
    }
  });
  // терминал: зал под фальцевой кровлей со световым фонарём, стеклянная стена к перрону, крыльцо и навес над тротуаром к стоянке
  function terminal(c, T) {
    const [x0, y0, x1, y1] = TERM, w = x1 - x0, h = y1 - y0;
    c.fillStyle = 'rgba(0,0,0,.32)'; c.fillRect(x0 + .7, y0 + .8, w, h);
    c.fillStyle = '#c9cfd4'; c.fillRect(x0, y0, w, h);                                       // парапет
    const gr = c.createLinearGradient(0, y0, 0, y1); gr.addColorStop(0, '#6f7f8f'); gr.addColorStop(.5, '#7d8d9c'); gr.addColorStop(1, '#66788a');
    c.fillStyle = gr; c.fillRect(x0 + .6, y0 + .6, w - 1.2, h - 1.2);
    c.fillStyle = 'rgba(0,0,0,.12)'; for (let x = x0 + 1.2; x < x1 - .6; x += .9) c.fillRect(x, y0 + .6, .07, h - 1.2);   // фальцы
    c.fillStyle = 'rgba(150,200,235,.75)'; c.fillRect(x0 + 4, y0 + h / 2 - 1.1, w - 8, 2.2); c.strokeStyle = 'rgba(40,60,80,.6)'; c.lineWidth = .06; for (let x = x0 + 4; x <= x1 - 4; x += 1.5) { c.beginPath(); c.moveTo(x, y0 + h / 2 - 1.1); c.lineTo(x, y0 + h / 2 + 1.1); c.stroke(); }   // световой фонарь
    c.fillStyle = 'rgba(255,255,255,.25)'; c.fillRect(x0 + 4, y0 + h / 2 - 1.1, w - 8, .3);
    for (const [ux, uy] of [[x0 + 5, y0 + 2.5], [x0 + 9, y0 + 2.5], [x1 - 8, y1 - 4.2]]) { c.fillStyle = '#9aa3ab'; c.fillRect(ux, uy, 2.4, 1.6); c.fillStyle = '#5a6066'; c.beginPath(); c.arc(ux + 1.2, uy + .8, .55, 0, 7); c.fill(); }   // вентиляция
    c.fillStyle = 'rgba(140,200,240,.8)'; c.fillRect(x0 - .3, y0 + 1, .6, h - 2);   // стеклянная стена к перрону
    c.fillStyle = 'rgba(140,200,240,.65)'; for (let x = x0 + 6; x < x1 - 4; x += 4) c.fillRect(x, y1 - .35, 2.6, .5);   // окна к стоянке
  }
  // здание с крышей: двускатная, плоская с парапетом или профнастил
  function roofBox(c, x, y, w, h, col, col2, kind) {
    c.fillStyle = 'rgba(0,0,0,.3)'; c.fillRect(x + .5, y + .6, w, h);
    c.fillStyle = col; c.fillRect(x, y, w, h);
    if (kind === 'gable') { c.fillStyle = col2; c.fillRect(x, y + h / 2, w, h / 2); c.fillStyle = 'rgba(255,255,255,.25)'; c.fillRect(x, y + h / 2 - .1, w, .2); }
    else if (kind === 'ribs') { c.fillStyle = 'rgba(0,0,0,.12)'; for (let k = x + .5; k < x + w; k += 1) c.fillRect(k, y, .45, h); }
    else { c.fillStyle = col2; c.fillRect(x + .4, y + .4, w - .8, h - .8); c.fillStyle = '#8a8d92'; c.fillRect(x + w - 3, y + 1.2, 1.6, 1.2); }
  }

  M.tr([
    ['Аляска · Chena Ridge Field', 'Alaska · Chena Ridge Field', 'Alaska · Chena Ridge Field', 'Аляска · Chena Ridge Field'],
    ['Три самолёта живут своей жизнью: выруливают из ангаров через дорогу, рулят к любому концу полосы и взлетают, садятся и возвращаются. Пока самолёт на рулёжке — переезд закрыт. Снег, гололёд, бураны, морозы, лоси. Справа целый аэропорт; правый нижний участок открывает ворота к гаражу аэропорта.', 'Three planes live their own lives: they taxi out of the hangars across the road, roll to either end of the runway and take off, land and come back. While a plane is on the taxiway the crossing is closed. Snow, black ice, blizzards, deep frost, moose. A whole airport sits to the right; the bottom-right lot opens a gate to the airport garage.', 'Tres avionetas viven su propia vida: salen de los hangares cruzando la carretera, ruedan a cualquier extremo de la pista y despegan, aterrizan y regresan. Mientras una avioneta está en la calle de rodaje el cruce está cerrado. Nieve, hielo, ventiscas, heladas, alces. A la derecha hay todo un aeropuerto; el lote inferior derecho abre una puerta al taller del aeropuerto.', 'Три літаки живуть своїм життям: виїжджають з ангарів через дорогу, рулять до будь-якого кінця смуги й злітають, сідають і повертаються. Поки літак на руліжці — переїзд закрито. Сніг, ожеледь, хуртовини, морози, лосі. Праворуч цілий аеропорт; права нижня ділянка відкриває ворота до гаража аеропорту.'],
    ['нефтебаза Alaska Fuel', 'Alaska Fuel tank farm', 'depósito Alaska Fuel', 'нафтобаза Alaska Fuel'], ['хижина траппера', 'trapper’s cabin', 'cabaña del trampero', 'хатина трапера'], ['рулёжка', 'taxiway', 'calle de rodaje', 'руліжна доріжка'], ['база снегоуборщиков', 'snowplow depot', 'base de quitanieves', 'база снігоприбиральників'],
    ['старый ангар-«Квонсет»', 'old Quonset hut', 'viejo hangar Quonset', 'старий ангар «Квонсет»'], ['закрытая закусочная', 'closed roadhouse', 'fonda cerrada', 'закрита закусочна'], ['заметённые машины', 'snowed-in cars', 'autos bajo la nieve', 'занесені снігом машини'], ['склад авиазапчастей', 'aircraft parts shed', 'bodega de refacciones de avión', 'склад авіазапчастин'],
    ['⛔ Переезд закрыт: самолёт', '⛔ Crossing closed: aircraft', '⛔ Cruce cerrado: avión', '⛔ Переїзд закрито: літак'], ['🔒 ворота к аэропорту — купи участок', '🔒 airport gate — buy the lot', '🔒 puerta al aeropuerto — compra el lote', '🔒 ворота до аеропорту — купи ділянку'],
    [' · вылет', ' · departure', ' · salida', ' · виліт'], [' · посадка', ' · landing', ' · aterrizaje', ' · посадка'],
    ['🫎 Лось на дороге', '🫎 Moose on the road', '🫎 Alce en la carretera', '🫎 Лось на дорозі'], ['🫎 Лось вышел на дорогу. Машины ждут, пока уйдёт.', '🫎 A moose walked onto the road. Cars wait until it leaves.', '🫎 Un alce salió a la carretera. Los autos esperan a que se vaya.', '🫎 Лось вийшов на дорогу. Машини чекають, поки піде.'],
    ['❄ Снегоуборщик чистит дорогу', '❄ Snowplow clearing the road', '❄ La quitanieves limpia el camino', '❄ Снігоприбиральник чистить дорогу'],
    ['Снег весь день. Дорогу чистит снегоуборочная машина.', 'Snow all day. The snowplow keeps the road open.', 'Nieva todo el día. La quitanieves limpia el camino.', 'Сніг цілий день. Дорогу чистить снігоприбиральна машина.'],
    ['🧊 Гололёд: клиентов меньше, машины ползут.', '🧊 Black ice: fewer customers, cars crawl.', '🧊 Hielo: menos clientes, los autos van lento.', '🧊 Ожеледь: клієнтів менше, машини повзуть.'],
    ['🌨 Буран: видно на полсотни метров, клиентов вдвое меньше.', '🌨 Blizzard: you can see fifty meters, half the customers.', '🌨 Ventisca: se ve a cincuenta metros, la mitad de clientes.', '🌨 Хуртовина: видно на півсотні метрів, клієнтів удвічі менше.'],
    ['🥶 Мороз −40: заводится не у всех, клиентов меньше.', '🥶 −40 frost: not every car starts, fewer customers.', '🥶 Helada de −40: no todos arrancan, menos clientes.', '🥶 Мороз −40: заводиться не в усіх, клієнтів менше.'],
    ['☀ Ясный морозный день: клиентов больше.', '☀ Clear frosty day: more customers.', '☀ Día despejado y helado: más clientes.', '☀ Ясний морозний день: клієнтів більше.'],
    ['💧 Оттепель: слякоть и лужи.', '💧 Thaw: slush and puddles.', '💧 Deshielo: aguanieve y charcos.', '💧 Відлига: сльота й калюжі.'],
    ['🌌 Ясно, ночью будет северное сияние.', '🌌 Clear skies, northern lights tonight.', '🌌 Despejado, esta noche habrá aurora boreal.', '🌌 Ясно, уночі буде північне сяйво.'],
    ['Вместе с участком. Простояла зиму под снегом.', 'Comes with the lot. Spent the winter under snow.', 'Viene con el lote. Pasó el invierno bajo la nieve.', 'Разом із ділянкою. Простояла зиму під снігом.'],
    ['Ель под снегом', 'Snowy spruce', 'Abeto nevado', 'Ялина під снігом'], ['Сугроб', 'Snowbank', 'Montón de nieve', 'Замет'], ['Розетка подогрева двигателя', 'Block heater outlet', 'Enchufe del calentador', 'Розетка підігріву двигуна'], ['Топливный резервуар', 'Fuel tank', 'Tanque de combustible', 'Паливний резервуар'],
    ['Ветроуказатель', 'Windsock', 'Manga de viento', 'Вітровказівник'], ['Будки ездовых собак', 'Sled dog houses', 'Casetas de perros de trineo', 'Будки їздових собак'], ['Снегоход', 'Snowmobile', 'Motonieve', 'Снігохід'], ['Снегоуборочная машина', 'Snowplow truck', 'Quitanieves', 'Снігоприбиральна машина'], ['Топливозаправщик', 'Fuel truck', 'Pipa de combustible', 'Паливозаправник'], ['Тягач с багажными тележками', 'Baggage tug with carts', 'Tractor de equipaje con carros', 'Тягач з багажними візками'], ['Машина противообледенения', 'De-icing truck', 'Camión deshielo', 'Машина протиобмерзання'], ['Самоходный трап', 'Air stairs truck', 'Escalera autopropulsada', 'Самохідний трап'], ['Пожарная машина аэропорта', 'Airport fire truck', 'Camión de bomberos del aeropuerto', 'Пожежна машина аеропорту'], ['Аэродромный снегоочиститель', 'Airfield snowplow', 'Quitanieves del aeródromo', 'Аеродромний снігоочисник'], ['Хижина траппера', 'Trapper’s cabin', 'Cabaña del trampero', 'Хатина трапера'], ['Огонь рулёжки', 'Taxiway light', 'Luz de rodaje', 'Вогонь руліжки']
  ].concat(PLANES.map(p => ['✈ ' + p.n + ' выруливает из ангара — переезд закроется.', '✈ ' + p.n + ' is taxiing out of the hangar — the crossing will close.', '✈ ' + p.n + ' sale del hangar: van a cerrar el cruce.', '✈ ' + p.n + ' виїжджає з ангара — переїзд закриють.']),
    PLANES.map(p => ['✈ ' + p.n + ' заходит на посадку — скоро перекроют переезд.', '✈ ' + p.n + ' is on final — the crossing will close soon.', '✈ ' + p.n + ' va a aterrizar: pronto cierran el cruce.', '✈ ' + p.n + ' заходить на посадку — скоро перекриють переїзд.'])));
})(globalThis.WW);
