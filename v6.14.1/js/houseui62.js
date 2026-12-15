// WRENCHWORLD v6.2 — дома на жилой улице: шесть типов, настоящий подъезд, машина жильцов.
(function (WW) {
  const U = WW.U, D = WW.D, R = WW.R, N = WW.N, HS = WW.HS;
  if (!R || !HS) return;
  const WALL = ['#c9b79c', '#a9c4c9', '#d8c3a5', '#b8a9c9', '#c9a9a0', '#e0d6b8', '#9fb8a0', '#d9d2c4'], ROOF = ['#7a3b2e', '#4b4f55', '#5a4632', '#6b2f2f', '#3f5a6b', '#6b6b4b', '#59606a'];
  function sh(h0, k) { const n = parseInt(h0.slice(1), 16), f = v => Math.max(0, Math.min(255, Math.round(v * (1 + k)))); return '#' + [n >> 16, (n >> 8) & 255, n & 255].map(v => f(v).toString(16).padStart(2, '0')).join(''); }
  const fake = (h) => ({ model: h.model, color: h.col, seed: h.seed, year: h.year, detail: .6, rust: { farch: { r: 0 }, rarch: { r: 0 }, sills: { r: 0 }, floor: { r: 0 }, frame: { r: 0 }, doors: { r: 0 } } });
  function win(c, x, y, w, h, night) { c.fillStyle = night ? 'rgba(255,214,120,.95)' : 'rgba(150,185,210,.95)'; c.fillRect(x, y, w, h); c.strokeStyle = 'rgba(0,0,0,.35)'; c.lineWidth = .04; c.strokeRect(x, y, w, h); }
  // крыши (вид сверху). Типы: 0 двускатный, 1 вальмовый, 2 Г-образный, 3 плоский современный, 4 ранчо с гаражом, 5 коттедж с верандой
  function roofGable(c, x, y, w, h, col) { c.fillStyle = col; c.fillRect(x - .25, y - .25, w + .5, h / 2 + .25); c.fillStyle = sh(col, -.2); c.fillRect(x - .25, y + h / 2, w + .5, h / 2 + .25); c.strokeStyle = 'rgba(0,0,0,.35)'; c.lineWidth = .07; c.beginPath(); c.moveTo(x - .25, y + h / 2); c.lineTo(x + w + .25, y + h / 2); c.stroke(); c.strokeStyle = 'rgba(0,0,0,.12)'; c.lineWidth = .04; c.beginPath(); for (let t = x; t < x + w; t += .7) { c.moveTo(t, y - .2); c.lineTo(t, y + h + .2); } c.stroke(); }
  function roofHip(c, x, y, w, h, col) { c.fillStyle = sh(col, -.1); c.fillRect(x - .25, y - .25, w + .5, h + .5); const k = Math.min(w, h) * .32; c.fillStyle = col; c.beginPath(); c.moveTo(x - .25, y - .25); c.lineTo(x + w + .25, y - .25); c.lineTo(x + w - k, y + k); c.lineTo(x + k, y + k); c.fill(); c.fillStyle = sh(col, -.25); c.beginPath(); c.moveTo(x - .25, y + h + .25); c.lineTo(x + w + .25, y + h + .25); c.lineTo(x + w - k, y + h - k); c.lineTo(x + k, y + h - k); c.fill(); c.strokeStyle = 'rgba(0,0,0,.35)'; c.lineWidth = .06; c.beginPath(); c.moveTo(x + k, y + k); c.lineTo(x + w - k, y + k); c.lineTo(x + w - k, y + h - k); c.lineTo(x + k, y + h - k); c.closePath(); c.moveTo(x - .25, y - .25); c.lineTo(x + k, y + k); c.moveTo(x + w + .25, y - .25); c.lineTo(x + w - k, y + k); c.moveTo(x - .25, y + h + .25); c.lineTo(x + k, y + h - k); c.moveTo(x + w + .25, y + h + .25); c.lineTo(x + w - k, y + h - k); c.stroke(); }
  function drawHouse(c, t, x, y, w, h, wall, roof, night, rnd) {
    c.fillStyle = 'rgba(0,0,0,.25)'; c.fillRect(x + .4, y + .4, w, h);
    c.fillStyle = wall; c.fillRect(x, y, w, h);
    if (t === 0) { roofGable(c, x, y, w, h, roof); }
    else if (t === 1) { roofHip(c, x, y, w, h, roof); }
    else if (t === 2) { const w2 = w * .55, h2 = h * .6; roofGable(c, x, y, w, h2 + .4, roof); c.fillStyle = wall; c.fillRect(x + w - w2, y + h2 - .2, w2, h - h2 + .2); roofGable(c, x + w - w2, y + h2 - .2, w2, h - h2 + .2, sh(roof, .08)); }
    else if (t === 3) { c.fillStyle = '#8b9096'; c.fillRect(x - .1, y - .1, w + .2, h + .2); c.fillStyle = '#a4a9ae'; c.fillRect(x + .35, y + .35, w - .7, h - .7); c.fillStyle = 'rgba(150,200,230,.8)'; c.fillRect(x + 1, y + 1, 1.6, 1.1); c.fillRect(x + w - 2.8, y + h - 2, 1.8, 1.1); c.fillStyle = '#6d7379'; c.fillRect(x + w * .5, y + h * .4, .9, .9); }
    else if (t === 4) { const gw = w * .38; roofGable(c, x, y, w - gw, h, roof); c.fillStyle = sh(roof, -.1); c.fillRect(x + w - gw, y + h * .15, gw, h * .85); c.fillStyle = 'rgba(0,0,0,.3)'; c.fillRect(x + w - gw, y + h * .55, gw, .08); c.fillStyle = '#4a4d52'; c.fillRect(x + w - gw + .3, y + h * .15 - .06, gw - .6, .18); }
    else { roofGable(c, x, y + .9, w, h - .9, roof); c.fillStyle = '#8a6a48'; c.fillRect(x + w * .25, y - .1, w * .5, 1.1); c.fillStyle = sh(roof, .15); c.fillRect(x + w * .25 - .1, y - .2, w * .5 + .2, .3); c.fillStyle = '#6b4a30'; c.fillRect(x + w * .25, y - .1, .15, 1.1); c.fillRect(x + w * .75 - .15, y - .1, .15, 1.1); }
    if (rnd() < .6 && t !== 3) { c.fillStyle = '#6b4a3a'; c.fillRect(x + w * (.62 + rnd() * .2), y + h * .25, .6, .7); c.fillStyle = 'rgba(0,0,0,.4)'; c.fillRect(x + w * .62 + .12, y + h * .25 + .1, .36, .5); }
    for (const wx of [x + .7, x + w - 1.6]) { win(c, wx, y - .1, .9, .2, night); }
    c.fillStyle = '#5a3a2a'; c.fillRect(x + w * (t === 4 ? .22 : .5) - .3, y - .14, .6, .26);
  }
  // раскладка участка дома: общая для рисования и для жильцов (они ходят к машине и к двери)
  R.houseLayout = function (i) {
    const ST = N.STREET, ly = ST + (N.SW || 4) + 1.4, LW = HS.LW;
    const r = U.mk(i * 7919 + 17), x0 = i * LW, left = r() < .5, t = Math.floor(r() * 6);
    const hw = 6 + r() * 1.4, hh = 4.6 + r() * 1.6, dw = 3.4, gap = .5;
    const dx = left ? x0 + .8 : x0 + LW - .8 - dw;
    const hx = left ? x0 + .8 + dw + gap + r() * (LW - 1.6 - dw - gap - hw) : x0 + .8 + r() * (LW - 1.6 - dw - gap - hw);
    const hy = ly + 2.2 + r() * .8, wall = WALL[Math.floor(r() * WALL.length)], roof = ROOF[Math.floor(r() * ROOF.length)];
    const h = HS.spec(i), m = h && !h.none && D.models[h.model], L = m ? m.L : 4.4;
    const carA = ((i * 2654435761) >>> 0) % 2 ? -Math.PI / 2 : Math.PI / 2;   // носом к улице или к дому
    return { r, ly, x0, left, t, hw, hh, dw, dx, hx, hy, wall, roof, doorX: hx + hw * (t === 4 ? .22 : .5), doorY: hy, carX: dx + dw / 2, carY: ly + L / 2 + .9, carA, carL: L };
  };
  R.houses62 = function (c, S, night) {
    const ST = N.STREET, ly = ST + (N.SW || 4) + 1.4, W0 = N.W, LW = HS.LW, n = HS.count();
    c.fillStyle = '#5c7a4a'; c.fillRect(-40, ly, S.map.housesN != null ? n * LW + 40 : W0 + 80, 16);
    for (let i = 0; i < n; i++) {
      const HL = R.houseLayout(i), r = HL.r, x0 = HL.x0, left = HL.left, t = HL.t, hw = HL.hw, hh = HL.hh, dw = HL.dw, dx = HL.dx, hx = HL.hx, hy = HL.hy, wall = HL.wall, roof = HL.roof;
      c.fillStyle = r() < .5 ? '#5c7a4a' : '#567446'; c.fillRect(x0, ly, LW, 16);
      // подъездная дорожка и площадка под машину (длиной под настоящую машину)
      c.fillStyle = '#6b6d6a'; c.fillRect(dx, ly - .1, dw, 7.6); c.fillStyle = '#7b7e7b'; c.fillRect(dx - .25, ly - .1, .25, 1.6); c.fillRect(dx + dw, ly - .1, .25, 1.6);
      c.strokeStyle = 'rgba(0,0,0,.16)'; c.lineWidth = .04; c.beginPath(); for (let y = ly + 1.2; y < ly + 7.6; y += 1.4) { c.moveTo(dx, y); c.lineTo(dx + dw, y); } c.stroke();
      // дорожка к двери
      const doorX = hx + hw * (t === 4 ? .22 : .5); c.fillStyle = '#b9b2a2'; c.fillRect(doorX - .35, ly, .7, hy + hh - ly);
      if (R.nbUnder) R.nbUnder(c, S, i, HL);   // жилец идёт к двери — крыша его накроет
      if (!(R.houseArt && R.houseArt(c, S, i, HL, night))) drawHouse(c, t, hx, hy, hw, hh, wall, roof, night, r);   // v6.14: карта может рисовать свои дома
      // деревья и кусты
      if (r() < .7) { const tx = left ? x0 + LW - 1.2 : x0 + 1.4, ty = ly + 9 + r() * 3; c.fillStyle = 'rgba(0,0,0,.22)'; c.beginPath(); c.arc(tx + .3, ty + .3, 1.5, 0, 7); c.fill(); c.fillStyle = '#3f6b3a'; c.beginPath(); c.arc(tx, ty, 1.4 + r() * .5, 0, 7); c.fill(); c.fillStyle = 'rgba(255,255,255,.08)'; c.beginPath(); c.arc(tx - .3, ty - .3, .6, 0, 7); c.fill(); }
      if (r() < .5) { c.fillStyle = '#4a7a3f'; for (let k = 0; k < 3; k++) { c.beginPath(); c.arc(hx + .6 + k * .9, hy + hh + .5, .45, 0, 7); c.fill(); } }
      // почтовый ящик, штакетник
      const mx = left ? dx + dw + .5 : dx - .75; c.fillStyle = '#dcd6c8'; c.fillRect(mx + .17, ly + .15, .25, .45); c.fillStyle = '#2f5d9e'; c.fillRect(mx, ly + .02, .6, .3);
      if (r() < .45) { c.strokeStyle = '#e8e4da'; c.lineWidth = .08; c.beginPath(); const a1 = left ? x0 + .1 : x0 + .1, b1 = left ? dx - .1 : dx - .1; if (!left) { c.moveTo(x0 + .1, ly + .9); c.lineTo(dx - .1, ly + .9); } else { c.moveTo(dx + dw + .1, ly + .9); c.lineTo(x0 + LW - .1, ly + .9); } c.stroke(); }
      // машина жильцов: настоящая модель и цвет; пока машина в сервисе — место пустое
      const h = HS.spec(i), parked = R.nbParked ? R.nbParked(i) : (h && !h.none && !HS.away(i));
      if (parked && h && !h.none) { const m = D.models[h.model]; if (m) { c.save(); c.translate(HL.carX, HL.carY); c.rotate(HL.carA); R.drawCarTop(c, fake(h), { flat: 1 }); c.restore(); } }
    }
  };
})(globalThis.WW);
