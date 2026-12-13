// WRENCHWORLD v6.3 — сцена промзоны: рельсы и поезд поверх штриховки чужих участков, окрестные (декоративные) участки вокруг 3×3,
// машины на ещё не купленных участках, декорации пустырей, настоящие машины вместо упрощённых (такси, покупатели, очередь), эвакуатор и фургон.
(function (WW) {
  'use strict';
  const U = WW.U, D = WW.D, R = WW.R, N = WW.N, RL = WW.RL;
  if (!R) return;
  const rr = (c, x, y, w, h, r) => { r = Math.min(r, Math.abs(w) / 2, Math.abs(h) / 2); c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); };
  const hash = (a, b) => { let h = (a * 374761393 + b * 668265263) | 0; h = (h ^ (h >>> 13)) * 1274126177 | 0; return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
  const sh = (h0, k) => { const n = parseInt(h0.slice(1), 16), f = v => Math.max(0, Math.min(255, Math.round(v * (1 + k)))); return '#' + [n >> 16, (n >> 8) & 255, n & 255].map(v => f(v).toString(16).padStart(2, '0')).join(''); };

  // ---------- настоящая машина для любой «болванки» ----------
  const RUST0 = { farch: { r: 0 }, rarch: { r: 0 }, sills: { r: 0 }, floor: { r: 0 }, frame: { r: 0 }, doors: { r: 0 } };
  const fcache = new Map();
  R.fakeCar = function (key, year, opt) {
    opt = opt || {}; const k = key + ':' + year + ':' + (opt.body || ''); if (fcache.has(k)) return fcache.get(k);
    const rnd = U.mk(Math.floor(hash(String(key).length * 31 + (typeof key === 'number' ? key : [...String(key)].reduce((a, ch) => a * 33 + ch.charCodeAt(0), 7) | 0), 17) * 2e9) + 1);
    let pool = Object.values(D.models).filter(m => m.y[0] <= year - 1 && m.body !== 'prewar' && (!opt.body || opt.body.test(m.body)));
    if (!pool.length) pool = Object.values(D.models).filter(m => m.y[0] <= year);
    let tot = pool.reduce((a, m) => a + m.share + 3, 0), x = rnd() * tot, m = pool[0]; for (const q of pool) { x -= q.share + 3; if (x <= 0) { m = q; break; } }   // v6.10: +3 к доле — редкие модели тоже ездят
    const yHi = Math.min(m.y[1], year - 1), yLo = Math.min(yHi, Math.max(m.y[0], year - 15)), y = yLo + Math.floor(rnd() * (yHi - yLo + 1));
    const pal = D.paint.find(p => y <= p.to) || D.paint[D.paint.length - 1];
    const car = { model: m.id, year: y, color: opt.color || pal.c[Math.floor(rnd() * pal.c.length)][1], seed: Math.floor(rnd() * 2e9), detail: .55, rust: RUST0 };
    if (fcache.size > 600) fcache.clear(); fcache.set(k, car); return car;
  };
  const drawAt = (c, car, x, y, a, o) => { c.save(); c.translate(x, y); c.rotate(a); R.drawCarTop(c, car, o || { flat: 1 }); c.restore(); };
  R.drawFake = drawAt;

  // ---------- такси, покупатель, эвакуатор, фургон ----------
  function wheels(c, xs, hw) { c.fillStyle = '#141516'; for (const x of xs) for (const s of [-1, 1]) { rr(c, x - .42, s * hw - .16, .84, .32, .08); c.fill(); } }
  // v6.4.2: кабина эвакуатора рисуется ПОВЕРХ перевозимой машины, чтобы длинные машины не нависали над кабиной
  R.towCab = function (c, v) {
    c.save(); c.translate(v.x, v.y); c.rotate(v.ang);
      c.fillStyle = '#c9861a'; rr(c, 1.3, -1.12, 2.4, 2.24, .3); c.fill(); c.fillStyle = sh('#c9861a', -.25); rr(c, 1.3, -1.12, .9, 2.24, .2); c.fill();   // кабина
      c.fillStyle = '#1d2a33'; rr(c, 2.35, -.95, .6, 1.9, .12); c.fill(); c.fillStyle = 'rgba(255,255,255,.18)'; c.fillRect(2.45, -.85, .12, 1.7);
      c.fillStyle = '#2b2d31'; c.fillRect(2.25, -1.32, .18, .2); c.fillRect(2.25, 1.12, .18, .2);                // зеркала
      const on = Math.sin(performance.now() / 1000 * 14) > 0; c.fillStyle = on ? '#ffb300' : '#7a5a10'; rr(c, 1.55, -.75, .3, 1.5, .08); c.fill();
      c.fillStyle = '#f4efe0'; c.fillRect(3.6, -.95, .1, .35); c.fillRect(3.6, .6, .1, .35);
      if (v.hazard && Math.sin(performance.now() / 1000 * 9) > 0) { c.fillStyle = '#ffb300'; for (const [hx, hy] of [[3.6, -1.05], [3.6, 1.05], [-3.75, -1.05], [-3.75, 1.05]]) { c.beginPath(); c.arc(hx, hy, .22, 0, 7); c.fill(); } }   // аварийка
    c.restore();
  };
  R.vehArt = function (c, v) {
    const S = WW.S, yr = S ? S.year : 1990;
    if (v.kind === 'taxi' || v.kind === 'buyer') {
      const car = v.spec || (v.spec = R.fakeCar('veh' + v.id, yr, v.kind === 'taxi' ? { body: /sedan|wagon/, color: '#e2b02c' } : {}));
      c.save(); c.translate(v.x, v.y); c.rotate(v.ang); R.drawCarTop(c, car, { flat: 1 });
      if (v.kind === 'taxi') { c.fillStyle = '#1f2226'; rr(c, -.45, -.32, .9, .64, .08); c.fill(); c.fillStyle = '#ffe28a'; rr(c, -.36, -.24, .72, .48, .06); c.fill(); c.fillStyle = '#1f2226'; c.font = '700 .26px system-ui'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('TAXI', 0, .01); }
      c.restore(); return true;
    }
    if (v.kind === 'tow') {
      c.save(); c.translate(v.x, v.y); c.rotate(v.ang);
      c.fillStyle = 'rgba(0,0,0,.3)'; rr(c, -3.8 + .15, -1.15 + .15, 7.4, 2.3, .25); c.fill();
      wheels(c, [2.4, -1.3, -2.5], 1.08);
      c.fillStyle = '#3a3d42'; rr(c, -3.8, -1.12, 5.1, 2.24, .12); c.fill();                                  // платформа
      c.strokeStyle = 'rgba(255,255,255,.08)'; c.lineWidth = .05; c.beginPath(); for (let x = -3.6; x < 1.2; x += .45) { c.moveTo(x, -1.05); c.lineTo(x, 1.05); } c.stroke();
      c.fillStyle = '#d9a21c'; for (let i = 0; i < 5; i++) { c.save(); c.beginPath(); c.rect(-3.8, -1.12, .35, 2.24); c.clip(); c.fillRect(-3.8, -1.12 + i * .5, .35, .25); c.restore(); }
      c.fillStyle = '#2b2d31'; c.fillRect(.95, -.25, .45, .5); c.fillStyle = '#8a8d92'; c.fillRect(-3.4, -.06, 4.3, .12);   // лебёдка и трос
      // кабина и аварийка рисуются вторым проходом (R.towCab) поверх перевозимой машины
      c.restore(); return true;
    }
    if (v.kind === 'van') {
      const col = v.src === 'junk' ? '#6b7a3a' : v.src === 'dist' ? '#2e5d8f' : v.src === 'store' ? '#b8392e' : '#e9e7e0';
      c.save(); c.translate(v.x, v.y); c.rotate(v.ang);
      c.fillStyle = 'rgba(0,0,0,.3)'; rr(c, -3.2 + .15, -1.1 + .15, 6.6, 2.2, .25); c.fill();
      wheels(c, [2.2, -1.9], 1.04);
      c.fillStyle = '#ecebe6'; rr(c, -3.2, -1.1, 4.5, 2.2, .1); c.fill(); c.fillStyle = 'rgba(0,0,0,.08)'; for (let x = -3; x < 1.2; x += .55) c.fillRect(x, -1.08, .05, 2.16);
      c.fillStyle = col; c.fillRect(-3.2, -.35, 4.5, .7); c.fillStyle = 'rgba(0,0,0,.25)'; c.fillRect(-3.2, -1.1, .12, 2.2);
      c.fillStyle = sh(col === '#e9e7e0' ? '#9aa0a6' : col, -.1); rr(c, 1.35, -1.02, 2.05, 2.04, .35); c.fill();
      c.fillStyle = '#1d2a33'; rr(c, 2.3, -.86, .62, 1.72, .14); c.fill(); c.fillStyle = 'rgba(255,255,255,.16)'; c.fillRect(2.4, -.78, .1, 1.56);
      c.fillStyle = '#2b2d31'; c.fillRect(2.15, -1.22, .18, .2); c.fillRect(2.15, 1.02, .18, .2); c.fillStyle = '#f4efe0'; c.fillRect(3.3, -.85, .1, .3); c.fillRect(3.3, .55, .1, .3);
      c.restore(); return true;
    }
    return false;
  };

  // ---------- декорации пустырей и путей ----------
  R.DEC2 = R.DEC2 || {};
  Object.assign(R.DEC2, {
    sleepers(c) { c.fillStyle = 'rgba(0,0,0,.25)'; c.fillRect(-1.4, -.35, 3, .9); for (let i = 0; i < 4; i++) { c.fillStyle = i % 2 ? '#4f3b2b' : '#5c4532'; c.fillRect(-1.5, -.45 + i * .22, 3, .2); } c.fillStyle = 'rgba(255,255,255,.06)'; c.fillRect(-1.5, -.45, 3, .05); },
    gravel(c) { c.fillStyle = 'rgba(0,0,0,.2)'; c.beginPath(); c.ellipse(.1, .15, 1, .85, 0, 0, 7); c.fill(); c.fillStyle = '#8b857a'; c.beginPath(); c.ellipse(0, 0, .95, .8, 0, 0, 7); c.fill(); c.fillStyle = '#a39d91'; c.beginPath(); c.ellipse(-.15, -.15, .55, .45, 0, 0, 7); c.fill(); for (let i = 0; i < 26; i++) { const a = hash(i, 3) * 7, r = hash(i, 9) * .8; c.fillStyle = i % 3 ? '#6e695f' : '#b8b2a6'; c.fillRect(Math.cos(a) * r, Math.sin(a) * r * .8, .07, .07); } },
    signal(c, o, S) { const t = performance.now() / 1000, tr = S && S.train; c.fillStyle = '#2a2c30'; c.beginPath(); c.arc(0, 0, .3, 0, 7); c.fill(); c.fillStyle = tr ? (Math.floor(t * 2) % 2 ? '#ff3b30' : '#5a1a16') : '#2ecc71'; c.beginPath(); c.arc(0, 0, .14, 0, 7); c.fill(); },
    container(c, o) { const cols = ['#8a3b2a', '#2f5d8f', '#3f6b3a', '#b0762c', '#6b6f75'], col = cols[o.id % cols.length]; c.fillStyle = 'rgba(0,0,0,.28)'; c.fillRect(-2.9, -.85, 6, 2); c.fillStyle = col; c.fillRect(-3, -1, 6, 2); c.fillStyle = 'rgba(0,0,0,.14)'; for (let x = -2.8; x < 3; x += .3) c.fillRect(x, -1, .1, 2); c.fillStyle = 'rgba(90,50,30,.45)'; c.fillRect(-1.2, -.3, 1.4, .7); c.fillRect(1.6, .4, .8, .4); c.strokeStyle = 'rgba(0,0,0,.35)'; c.lineWidth = .06; c.strokeRect(-3, -1, 6, 2); },
    wagon_old(c) { c.fillStyle = '#6b6559'; c.fillRect(-5.5, -1.2, 11, 2.4); c.fillStyle = '#4f3b2b'; for (let x = -5.4; x < 5.5; x += .6) c.fillRect(x, -1.1, .22, 2.2); c.fillStyle = '#9aa0a6'; c.fillRect(-5.5, -.75, 11, .1); c.fillRect(-5.5, .65, 11, .1);
      c.fillStyle = 'rgba(0,0,0,.3)'; c.fillRect(-4.8, -1, 9.8, 2.2); c.fillStyle = '#7a4a2e'; c.fillRect(-4.9, -1.15, 9.8, 2.3); c.fillStyle = 'rgba(0,0,0,.18)'; for (let x = -4.6; x < 4.9; x += .7) c.fillRect(x, -1.15, .08, 2.3); c.fillStyle = 'rgba(120,70,40,.6)'; c.fillRect(-2, -.4, 2.2, .9); c.fillStyle = '#c8b48a'; c.font = '700 .5px system-ui'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('RUST BELT RR', 0, 0); }
  });

  // ---------- рельсы и поезд: рисуются поверх штриховки участков ----------
  R.drawRail = () => { }; R.drawTrain = () => { };     // старые вызовы v6.2 — не нужны
  function rails(c, S) {
    const rl = S.map.rail; if (!rl || !rl.on) return;
    const Wd = N.W, y0 = rl.y, h = rl.h, cy = y0 + h / 2, x0 = -42, x1 = Wd + 42;
    c.fillStyle = '#7a7366'; c.fillRect(x0, y0, x1 - x0, h);                                        // балласт
    c.fillStyle = 'rgba(0,0,0,.16)'; c.fillRect(x0, y0, x1 - x0, .22); c.fillRect(x0, y0 + h - .22, x1 - x0, .22);
    for (let x = Math.floor(x0); x < x1; x++) for (let k = 0; k < 4; k++) { const hx = hash(x, k), hy = hash(k + 7, x); c.fillStyle = k % 2 ? 'rgba(40,36,30,.35)' : 'rgba(200,192,178,.35)'; c.fillRect(x + hx, y0 + .15 + hy * (h - .3), .09, .09); }
    for (let x = x0; x < x1; x += .62) { c.fillStyle = '#4b392a'; c.fillRect(x, cy - 1.22, .24, 2.44); c.fillStyle = 'rgba(255,255,255,.06)'; c.fillRect(x, cy - 1.22, .24, .06); }   // шпалы
    for (const ry of [cy - .74, cy + .62]) { c.fillStyle = '#3d3f42'; c.fillRect(x0, ry - .03, x1 - x0, .18); c.fillStyle = '#b9bec4'; c.fillRect(x0, ry, x1 - x0, .07); }        // рельсы
    for (const o of S.map.objs) if (o.t === 'crossing' && R.DEC2.crossing) { c.save(); c.translate(o.x, o.y); c.rotate((o.r || 0) * Math.PI / 2); R.DEC2.crossing(c, o, S); c.restore(); }
  }
  const WAG = ['box', 'tank', 'hopper', 'flat', 'box', 'gondola', 'tank', 'box'];
  const WCOL = ['#7a4a2e', '#5b6770', '#8a3b2a', '#4a5d45', '#6b5a3a', '#2f4a6b', '#7d7a70'];
  function train(c, S) {
    const b = RL && RL.body(); if (!b || !RL.rail()) return;
    const tr = S.train, rl = S.map.rail, cy = rl.y + rl.h / 2, dir = tr.dir, Wd = N.W, hw = 1.25;
    const seg = (x0, w, f) => { const lx = dir < 0 ? x0 : x0 - w; if (lx > Wd + 44 || lx + w < -44) return; c.save(); c.translate(lx + w / 2, cy); if (dir > 0) c.scale(-1, 1); c.fillStyle = 'rgba(0,0,0,.3)'; c.fillRect(-w / 2 + .15, -hw + .2, w, hw * 2); f(w); c.restore(); };
    // локомотив (голова слева при движении влево)
    let x = b.front; const st = dir < 0 ? 1 : -1;
    seg(x, 16, w => {
      if (R.prop?.(c,3,-w/2,-hw,w,hw*2)) return;
      const L = -w / 2; c.fillStyle = '#2f4a6b'; rr(c, L, -hw, w, hw * 2, .25); c.fill();
      c.fillStyle = '#d6b53a'; c.fillRect(L, -hw, .5, hw * 2); c.fillStyle = 'rgba(0,0,0,.25)'; c.fillRect(L + .5, -hw, .08, hw * 2);
      c.fillStyle = '#25384f'; rr(c, L + 1, -hw + .15, 2.6, hw * 2 - .3, .2); c.fill(); c.fillStyle = '#cfe3f7'; c.fillRect(L + 1.15, -.75, .5, 1.5); c.fillStyle = 'rgba(255,255,255,.3)'; c.fillRect(L + 1.2, -.7, .12, 1.4);
      c.fillStyle = '#3b5a80'; rr(c, L + 3.8, -.85, w - 4.6, 1.7, .2); c.fill();
      for (let k = 0; k < 4; k++) { c.fillStyle = '#1e2a38'; c.beginPath(); c.arc(L + 5.2 + k * 2.4, 0, .55, 0, 7); c.fill(); c.strokeStyle = '#5a7090'; c.lineWidth = .06; c.beginPath(); c.moveTo(L + 4.7 + k * 2.4, 0); c.lineTo(L + 5.7 + k * 2.4, 0); c.moveTo(L + 5.2 + k * 2.4, -.5); c.lineTo(L + 5.2 + k * 2.4, .5); c.stroke(); }
      c.fillStyle = '#d6b53a'; c.fillRect(L, -hw, w, .1); c.fillRect(L, hw - .1, w, .1);
      if (Math.sin(performance.now() / 160) > 0) { c.fillStyle = 'rgba(255,240,170,.9)'; c.beginPath(); c.arc(L + .15, -.6, .12, 0, 7); c.arc(L + .15, .6, .12, 0, 7); c.fill(); }
    });
    x += st * 16.6;
    for (let i = 0, n = Math.ceil((RL.length() - 16) / 13.4); i < n; i++) {
      const t = WAG[(i * 5 + 3) % WAG.length], col = WCOL[(i * 7 + 2) % WCOL.length];
      seg(x, 12.8, w => {
        const L = -w / 2;
        if (t === 'box') { c.fillStyle = col; rr(c, L, -hw, w, hw * 2, .12); c.fill(); c.fillStyle = 'rgba(255,255,255,.1)'; c.fillRect(L, -hw, w, .3); c.fillStyle = 'rgba(0,0,0,.18)'; for (let k = L + .7; k < -L; k += .9) c.fillRect(k, -hw, .06, hw * 2); c.fillStyle = 'rgba(0,0,0,.25)'; c.fillRect(-1.2, -hw, 2.4, .12); }
        else if (t === 'tank') { c.fillStyle = '#2a2c30'; c.fillRect(L, -hw + .1, w, hw * 2 - .2); const g = c.createLinearGradient(0, -1.1, 0, 1.1); g.addColorStop(0, '#9aa0a6'); g.addColorStop(.45, '#e0e3e6'); g.addColorStop(1, '#6b7077'); c.fillStyle = g; rr(c, L + .4, -1.1, w - .8, 2.2, 1.05); c.fill(); c.fillStyle = '#5b6066'; c.beginPath(); c.arc(0, 0, .42, 0, 7); c.fill(); c.fillStyle = '#b8392e'; c.fillRect(L + 1.4, -.12, 2, .24); }
        else if (t === 'hopper') { c.fillStyle = '#7d7a70'; rr(c, L, -hw, w, hw * 2, .12); c.fill(); c.fillStyle = 'rgba(0,0,0,.22)'; for (let k = 0; k < 4; k++) c.fillRect(L + .6 + k * 3, -hw + .2, 2.4, hw * 2 - .4); c.fillStyle = 'rgba(255,255,255,.12)'; c.fillRect(L, -.05, w, .1); }
        else if (t === 'gondola') { c.fillStyle = col; rr(c, L, -hw, w, hw * 2, .1); c.fill(); c.fillStyle = '#1e1f22'; c.fillRect(L + .25, -hw + .25, w - .5, hw * 2 - .5); for (let k = 0; k < 30; k++) { c.fillStyle = k % 3 ? '#2b2c30' : '#3a3b40'; c.beginPath(); c.arc(L + .5 + hash(k, i) * (w - 1), -hw + .5 + hash(i, k) * (hw * 2 - 1), .25, 0, 7); c.fill(); } }
        else { c.fillStyle = '#4a4d52'; c.fillRect(L, -hw + .2, w, hw * 2 - .4); const cc = ['#b8392e', '#2f5d8f', '#d9a21c'][i % 3]; c.fillStyle = cc; c.fillRect(L + .3, -1.15, 5.9, 2.3); c.fillStyle = sh(cc, -.25); c.fillRect(L + 6.5, -1.15, 5.9, 2.3); c.fillStyle = 'rgba(0,0,0,.15)'; for (let k = L + .5; k < -L; k += .35) c.fillRect(k, -1.15, .05, 2.3); }
      });
      x += st * 13.4;
    }
  }

  // ---------- окрестные участки: декорация вокруг промзоны 3×3 ----------
  const LOTS = ['warehouse', 'parking', 'scrap', 'factory', 'field', 'garage', 'parking', 'warehouse', 'scrap', 'field', 'factory', 'garage'];
  function lot(c, S, x0, y0, w, h, kind, seed, railY) {
    const r = U.mk(seed), noRail = (y, hh) => !railY || y + hh < railY - .5 || y > railY + 3.5;
    c.fillStyle = R.material(c, kind === 'field' ? 0 : kind === 'scrap' ? 3 : 1, '#4b4d4b'); c.fillRect(x0 + .3, y0 + .3, w - .6, h - .6);
    c.strokeStyle = 'rgba(160,160,150,.55)'; c.lineWidth = .1; c.strokeRect(x0 + .3, y0 + .3, w - .6, h - .6);
    const yy = [y0 + 1.5, y0 + h - 1.5]; const usable = railY ? (railY - y0 > h / 2 ? [y0 + 1, railY - 1] : [railY + 4, y0 + h - 1]) : [y0 + 1, y0 + h - 1];
    const ua = usable[0], ub = usable[1], uh = ub - ua; if (uh < 3) return;
    if (kind === 'warehouse' || kind === 'garage') {
      const bw = w * (kind === 'garage' ? .5 : .72), bh = Math.min(uh - 1.5, h * .55), bx = x0 + (w - bw) / 2, by = ua + .5;
      c.fillStyle = 'rgba(0,0,0,.3)'; c.fillRect(bx + .5, by + .5, bw, bh);
      c.fillStyle = kind === 'garage' ? '#7a4a3a' : '#8f959b'; c.fillRect(bx, by, bw, bh); c.fillStyle = 'rgba(0,0,0,.12)'; for (let x = bx + .6; x < bx + bw; x += 1.2) c.fillRect(x, by, .08, bh);
      c.fillStyle = 'rgba(190,215,235,.55)'; for (let k = 0; k < Math.floor(bw / 5); k++) c.fillRect(bx + 1.5 + k * 5, by + bh / 2 - .5, 2.4, 1);
      R.prop?.(c,kind === 'garage' ? 1 : 2,bx,by,bw,bh);
      c.fillStyle = R.material(c,1,'#3e4043'); c.fillRect(x0 + 1, by + bh + .3, w - 2, Math.max(0, ub - by - bh - .3));
      for (let k = 0; k < Math.floor(bw / 4); k++) { c.fillStyle = '#5a5d61'; c.fillRect(bx + 1 + k * 4, by + bh - .2, 2.6, .35); }
      if (r() < .7 && ub - by - bh > 3.2) drawAt(c, R.fakeCar('lot' + seed, S.year, { body: /pickup|van|wagon/ }), bx + bw * .3, by + bh + 2.2, 0);
    } else if (kind === 'parking') {
      c.fillStyle = R.material(c,1,'#3e4043'); c.fillRect(x0 + 1, ua, w - 2, uh);
      c.strokeStyle = 'rgba(232,228,218,.5)'; c.lineWidth = .08; c.beginPath(); const rows = uh > 12 ? [ua + .3, ua + uh - 5.3] : [ua + (uh - 5) / 2];
      for (const ry of rows) for (let x = x0 + 1.5; x < x0 + w - 3; x += 3) { c.moveTo(x, ry); c.lineTo(x, ry + 5); } c.stroke();
      let n = 0; for (const ry of rows) for (let x = x0 + 1.5; x < x0 + w - 4; x += 3) { if (hash(seed + n, 11) < .62) drawAt(c, R.fakeCar('pk' + seed + ':' + n, S.year), x + 1.5, ry + 2.5, hash(n, seed) < .5 ? -Math.PI / 2 : Math.PI / 2); n++; }
    } else if (kind === 'scrap') {
      // v6.5: автосвалка читается сразу: забор-рабица, жёлто-чёрный щит, стопки раздавленных машин, остовы, покрышки, бочки и пресс
      const fx0 = x0 + 1.2, fx1 = x0 + w - 1.2, fy0 = ua + .6, fy1 = ua + uh - .4;
      c.fillStyle = 'rgba(28,22,14,.38)'; for (let k = 0; k < 7; k++) { c.beginPath(); c.ellipse(fx0 + 2 + hash(k, seed) * (w - 6), fy0 + 1 + hash(seed, k) * (uh - 3), 1.2 + hash(k, k + 3) * 1.3, .6 + hash(k + 5, k) * .5, 0, 0, 7); c.fill(); }
      const crushed = (px, py, n) => { for (let k = 0; k < n; k++) { const ox = k * .1, oy = -k * .3; c.fillStyle = 'rgba(0,0,0,.28)'; c.fillRect(px + ox + .25, py + oy + .25, 3.1, 1.7); c.fillStyle = ['#7a4a2e', '#5b6770', '#8a3b2a', '#4a5d45', '#6b5a3a', '#7d7a70'][(k * 2 + (px * 3 | 0)) % 6]; c.fillRect(px + ox, py + oy, 3.1, 1.7); c.fillStyle = 'rgba(0,0,0,.22)'; c.fillRect(px + ox, py + oy + .62, 3.1, .12); c.fillRect(px + ox, py + oy + 1.2, 3.1, .12); c.fillStyle = 'rgba(255,255,255,.1)'; c.fillRect(px + ox, py + oy, 3.1, .14); } };
      const wreck = (px, py, an, col, wheels) => { c.save(); c.translate(px, py); c.rotate(an); c.fillStyle = 'rgba(0,0,0,.3)'; rr(c, -1.7, -.8, 3.6, 1.8, .4); c.fill(); c.fillStyle = col; rr(c, -1.8, -.9, 3.6, 1.8, .4); c.fill(); c.fillStyle = 'rgba(0,0,0,.35)'; rr(c, -.6, -.7, 1.5, 1.4, .25); c.fill(); c.fillStyle = 'rgba(160,185,200,.5)'; c.fillRect(.9, -.62, .3, 1.24); c.fillStyle = 'rgba(0,0,0,.3)'; c.fillRect(-1.8, -.9, .5, 1.8); if (wheels) { c.fillStyle = '#17181a'; for (const sx of [-1.1, 1.1]) for (const sy of [-1, 1]) c.fillRect(sx - .35, sy * 1.0 - .12, .7, .24); } c.fillStyle = 'rgba(120,60,30,.55)'; c.beginPath(); c.arc(-.9, .3, .4, 0, 7); c.fill(); c.restore(); };
      const tires = (px, py) => { for (let k = 0; k < 6; k++) { const tx = px + (k % 3) * .85 + (k > 2 ? .4 : 0), ty = py + (k > 2 ? .8 : 0); c.fillStyle = '#17181a'; c.beginPath(); c.arc(tx, ty, .5, 0, 7); c.fill(); c.fillStyle = '#34363a'; c.beginPath(); c.arc(tx, ty, .24, 0, 7); c.fill(); } };
      // ряды раздавленных машин
      const rows = uh > 12 ? 2 : 1;
      for (let j2 = 0; j2 < rows; j2++) for (let i2 = 0; i2 < 3; i2++) crushed(fx0 + 1.6 + i2 * 4.6, fy0 + 2.9 + j2 * 3.8, 3 + ((i2 + j2 + (seed & 3)) % 3));
      // пресс-подборщик с жёлтой полосой
      const bx = fx1 - 5.4, by = fy0 + 1.2; c.fillStyle = 'rgba(0,0,0,.3)'; c.fillRect(bx + .35, by + .35, 4.6, 2.8); c.fillStyle = '#6f777d'; c.fillRect(bx, by, 4.6, 2.8); c.fillStyle = '#8c959c'; c.fillRect(bx, by, 4.6, .5); c.fillStyle = '#1d1f21'; c.fillRect(bx + .5, by + .8, 2.4, 1.6); c.fillStyle = '#d9a21c'; c.fillRect(bx + 3.2, by, .6, 2.8); c.fillStyle = '#222'; for (let k = 0; k < 3; k++) c.fillRect(bx + 3.2, by + k * .95 + .15, .6, .35);
      // бочки
      for (const [dx, dy, col] of [[1.2, 4.4, '#2f5d8a'], [2.1, 4.9, '#8a3b2a'], [.9, 5.5, '#4d555b']]) { c.fillStyle = 'rgba(0,0,0,.3)'; c.beginPath(); c.arc(bx + dx + .12, by + dy + .12, .42, 0, 7); c.fill(); c.fillStyle = col; c.beginPath(); c.arc(bx + dx, by + dy, .42, 0, 7); c.fill(); c.strokeStyle = 'rgba(255,255,255,.25)'; c.lineWidth = .06; c.beginPath(); c.arc(bx + dx, by + dy, .26, 0, 7); c.stroke(); }
      // остовы внизу и покрышки
      const wy = fy1 - 1.6; wreck(fx0 + 2.6, wy, .08, '#7a4a2e', true); wreck(fx0 + 7.6, wy - .2, -.12, '#5b6770', false); wreck(fx0 + 12.4, wy + .1, .2, '#8a3b2a', false); tires(fx1 - 6.5, fy1 - 2.3);
      // забор-рабица: пунктир и столбы, щит у входа
      c.save(); c.strokeStyle = '#b9bfc3'; c.lineWidth = .12; c.setLineDash([.3, .22]); c.strokeRect(fx0 - .3, fy0 - .3, fx1 - fx0 + .6, fy1 - fy0 + .6); c.restore();
      c.fillStyle = '#8d949a'; for (let px = fx0 - .3; px <= fx1 + .4; px += 3.7) { c.fillRect(px - .12, fy0 - .42, .24, .24); c.fillRect(px - .12, fy1 + .18, .24, .24); }
      const sx = fx0 + 1.2, sy = fy0 + 2.1; c.fillStyle = '#d9a21c'; c.fillRect(sx, sy - 1.6, 3.4, 1.1); c.fillStyle = '#1d1f21'; for (let k = 0; k < 5; k++) { c.beginPath(); c.moveTo(sx + k * .7, sy - 1.6); c.lineTo(sx + k * .7 + .35, sy - 1.6); c.lineTo(sx + k * .7 + .05, sy - .5); c.lineTo(sx + k * .7 - .3, sy - .5); c.closePath(); c.fill(); }
    } else if (kind === 'factory') {
      const bw = w * .6, bh = Math.min(uh - 1, 8), bx = x0 + 2, by = ua + .5; c.fillStyle = 'rgba(0,0,0,.3)'; c.fillRect(bx + .5, by + .5, bw, bh); c.fillStyle = '#6e5a4a'; c.fillRect(bx, by, bw, bh);
      c.fillStyle = 'rgba(0,0,0,.18)'; for (let k = 0; k < 4; k++) { c.beginPath(); c.moveTo(bx, by + k * bh / 4); c.lineTo(bx + bw, by + k * bh / 4); c.stroke(); c.fillRect(bx, by + k * bh / 4, bw, .25); }
      const cx = bx + bw + 3, cyy = by + 2; c.fillStyle = '#5a4a3e'; c.beginPath(); c.arc(cx, cyy, 1.3, 0, 7); c.fill(); c.fillStyle = '#2a2420'; c.beginPath(); c.arc(cx, cyy, .7, 0, 7); c.fill();
      const t = performance.now() / 1000; for (let k = 0; k < 5; k++) { const ph = (t * .25 + k / 5) % 1; c.fillStyle = 'rgba(200,200,200,' + (.35 * (1 - ph)) + ')'; c.beginPath(); c.arc(cx - ph * 6, cyy - ph * 3, .8 + ph * 1.8, 0, 7); c.fill(); }
      for (let k = 0; k < 3; k++) { c.fillStyle = '#8a8d92'; c.beginPath(); c.arc(x0 + w - 3, ua + 2 + k * 2.6, 1.1, 0, 7); c.fill(); }
    } else {
      for (let k = 0; k < 40; k++) { c.fillStyle = k % 2 ? 'rgba(80,110,60,.6)' : 'rgba(110,130,70,.45)'; c.beginPath(); c.arc(x0 + 1 + hash(k, seed) * (w - 2), ua + hash(seed, k) * uh, .5 + hash(k, k) * .8, 0, 7); c.fill(); }
      for (let k = 0; k < 4; k++) { const tx = x0 + 2 + hash(k + 9, seed) * (w - 4), ty = ua + 1 + hash(seed, k + 9) * (uh - 2); c.fillStyle = 'rgba(0,0,0,.22)'; c.beginPath(); c.arc(tx + .3, ty + .3, 1.4, 0, 7); c.fill(); c.fillStyle = '#3f6b3a'; c.beginPath(); c.arc(tx, ty, 1.3, 0, 7); c.fill(); }
    }
  }
  function around(c, S) {
    const P = S.map.plots; if (!P) return; const rl = S.map.rail && S.map.rail.on ? S.map.rail.y : null;
    const cols = [P.x0 - 2 * P.pw, P.x0 - P.pw, P.x0 + P.c * P.pw, P.x0 + (P.c + 1) * P.pw];
    cols.forEach((x0, ci) => { for (let ry = 0; ry < P.r; ry++) { const y0 = P.y0 + ry * P.ph, id = ci * 3 + ry; lot(c, S, x0, y0, P.pw, P.ph, LOTS[id % LOTS.length], 9100 + id * 37, rl != null && rl >= y0 && rl < y0 + P.ph ? rl : null); } });
  }

  // ---------- машины на чужих участках ----------
  function plotCars(c, S) {
    if (!S.plotCars) return;
    for (const k in S.plotCars) for (const car of S.plotCars[k]) {
      c.save(); c.translate(car.x, car.y); c.rotate(car.ang); R.drawCarTop(c, car, {}); c.restore();
    }
  }

  // ---------- общий порядок рисования ----------
  const base = R.afterWorld;
  R.afterWorld = function (c, S) {
    if (S.map && S.map.plots) { around(c, S); plotCars(c, S); }   // v6.4: машины чужих участков — под штриховкой
    if (base) base.apply(this, arguments);
    if (S.map && S.map.rail) { rails(c, S); train(c, S); if (R.drawCrossingGear) R.drawCrossingGear(c, S, performance.now() / 1000); }
  };
})(globalThis.WW);
