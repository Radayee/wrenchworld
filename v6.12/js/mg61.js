// WRENCHWORLD v6.1 — три новые мини-игры хозяина: электрика (предохранители и реле), затяжка колеса звездой, прокачка тормозов.
// Каркас (таймер, правила, отсчёт 10 с, пауза, итог) — в ui3.js; здесь только сами игры и когда они запускаются.
(function (WW) {
  'use strict';
  const U = WW.U, O = WW.O, MG = WW.MG61 = {};
  const NODES = { elec: ['wiring', 'ecu', 'battery', 'alt', 'start', 'ign', 'gauges', 'hl_fl', 'hl_fr', 'tl_rl', 'tl_rr'], torque: ['wheels', 'rims', 'discs', 'fsusp', 'rsusp', 'fshock', 'rshock'], bleed: ['brakes', 'mcyl', 'discs', 'pads'] };
  MG.typeFor = j => { if (!j || !j.node || (j.kind !== 'replace' && j.kind !== 'repair')) return null; for (const t of ['bleed', 'elec', 'torque']) if (NODES[t].includes(j.node)) return t; return null; };
  MG.TITLE = { elec: '⚡ Предохранители и реле', torque: '🔩 Затяжка колеса', bleed: '🛢 Прокачка тормозов' };
  MG.HOW = {
    elec: 'Найди сгоревшие предохранители и реле (тёмные, с оборванной нитью). Клик рукой — вытащить. Возьми внизу баллончик очистителя и зажми мышь над пустым гнездом, пока зелёный налёт не исчезнет. Потом возьми новый предохранитель нужного номинала (цифра над гнездом) или реле и кликни по гнезду. Предохранитель в гнездо реле не встанет, реле в гнездо предохранителя — тоже: ударит током. 30 секунд.',
    torque: 'Затягивай гайки звездой — через одну, а не по кругу. Зажми мышь на гайке: стрелка динамометра ползёт вверх, но неровно — то тянет туго, то проскакивает рывком, у каждой гайки по-своему. Следи за стрелкой и отпускай в зелёной зоне. Перетянул — сорвёшь шпильку, недотянул — колесо «поведёт». 18 секунд.',
    bleed: 'Помощник качает педаль. Зажимай мышь (откручиваешь штуцер), только пока горит «ДАВИТ», и отпускай до «ОТПУСКАЕТ» — иначе шланг засосёт воздух обратно. Качай, пока в шланге не останется пузырей. 18 секунд.'
  };
  // запуск: хозяин сам берётся за электрику, колёса и тормоза
  if (O && O.onJobStart) {
    const baseStart = O.onJobStart; O.onJobStart = function (o, j, p) {
      baseStart.apply(this, arguments);
      const mg = MG.typeFor(j), S = WW.S;
      if (mg && mg !== 'bleed' && p && p.owner && S.set.mg !== false && WW.hasUI && !j.mgDone && j.interv !== 'wait') { j.mgDone = 1; j.interv = 'wait'; j.intervAt = S.min; WW.emit('minigame', { o: o.id, j: j.id, type: mg }); }
    };
  }
  // Check the projected assembly before consuming the last part, whoever is fitting it.
  MG.beforeFinish = function (o, j, car) {
    const s = WW.S, service = x => x.kind === 'svc' && x.key === 'pads';
    const brake = x => service(x) || NODES.bleed.includes(x.node);
    if (!WW.hasUI || s.set.mg === false || j.bleedDone || !brake(j) ||
        (!service(j) && !['replace', 'install', 'repair'].includes(j.kind))) return false;
    if (o.jobs.some(x => x !== j && brake(x) && ['ordered', 'ready', 'doing'].includes(x.status))) return false;
    const item = j.kind === 'install' && s.parts.find(x => x.id === j.item);
    if (j.kind === 'install' && !item) return false;
    const nodes = { ...car.nodes };
    if (['replace', 'install'].includes(j.kind)) nodes[j.node] = { ...nodes[j.node], gone: false, t: item ? item.t : 100 };
    if (!NODES.bleed.every(id => nodes[id] && !nodes[id].gone) || !WW.C.runs({ ...car, nodes })) return false;
    if (WW.MOD && WW.MOD.open) return true;
    if (O.isDud(j)) return false;
    j.bleedDone = 1; j.interv = 'wait'; j.intervAt = s.min;
    WW.emit('minigame', { o: o.id, j: j.id, type: 'bleed' });
    return true;
  };
  const rr = (c, x, y, w, h, r) => { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); };
  const txt = (c, s, x, y, sz, col, al) => { c.fillStyle = col; c.font = '700 ' + sz + 'px system-ui'; c.textAlign = al || 'center'; c.textBaseline = 'middle'; c.fillText(WW.I18n && WW.I18n.text ? WW.I18n.text(s) : s, x, y); };

  // ---------------- электрика ----------------
  MG.elec = function (cv, c) {
    const W = cv.width, H = cv.height, r = Math.random, AMPS = [[10, '#d84343'], [15, '#3b7dd8'], [20, '#e8c43a'], [30, '#4caf50']];
    const cols = 6, rows = 3, slots = [];
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) { const a = AMPS[Math.floor(r() * 4)]; slots.push({ x: 70 + x * 82, y: 70 + y * 92, w: 44, h: 62, amp: a[0], kind: 'fuse', st: 'ok', corr: 0, put: a[0] }); }
    for (let k = 0; k < 3; k++) slots.push({ x: 590, y: 58 + k * 96, w: 92, h: 76, amp: 'R', kind: 'relay', st: 'ok', corr: 0, put: 'R' });
    const fuses = slots.filter(s => s.kind === 'fuse'), bad = [];
    while (bad.length < 4) { const s = U.pick(fuses, r); if (!bad.includes(s)) bad.push(s); }
    bad.push(U.pick(slots.filter(s => s.kind === 'relay'), r)); for (const s of bad) s.st = 'burnt';
    const cleanLimit = .05;
    let pick = null, pen = 0, mxp = 0, myp = 0, mist = [], sparks = [];
    const pal = AMPS.map((a, i) => ({ x: 70 + i * 100, y: 362, w: 84, h: 48, amp: a[0], col: a[1] })).concat([{ x: 470, y: 362, w: 100, h: 48, amp: 'R', col: '#2a2c30' }, { x: 590, y: 356, w: 120, h: 60, amp: 'spray', col: '#c62828' }]);
    const at = (x, y, L) => L.find(s => x >= s.x && x <= s.x + s.w && y >= s.y && y <= s.y + s.h);
    const colOf = a => a === 'R' ? '#2a2c30' : (AMPS.find(z => z[0] === a) || AMPS[0])[1];
    return {
      tl: 30,
      down(mx, my) {
        const x = mx * W, y = my * H, p = at(x, y, pal); if (p) { pick = pick === p.amp ? null : p.amp; WW.A.play('click'); return; }
        const s = at(x, y, slots); if (!s) return;
        if (s.st === 'ok' || s.st === 'burnt' || s.st === 'wrong') { if (s.st === 'ok') pen += .08; s.st = 'empty'; s.corr = s.corr || (bad.includes(s) ? 1 : .2); WW.A.play('stamp'); return; }
        if (s.st === 'empty') {
          if (pick == null || pick === 'spray') return;   // баллончиком не вставишь, пустой рукой тоже
          if ((s.kind === 'relay') !== (pick === 'R')) { pen += .1; WW.A.play('zap'); WW.A.play('bad'); for (let k = 0; k < 14; k++) sparks.push({ x, y, vx: (r() - .5) * 320, vy: (r() - .5) * 320, a: 1 }); s.shock = .5; return; }   // не тот тип: не встаёт и бьёт током
          if (s.corr > cleanLimit) { s.dirtyHint = 1.5; WW.A.play('bad'); return; }
          s.put = pick; s.st = s.kind === 'relay' || pick === s.amp ? 'new' : 'wrong'; if (s.st === 'wrong') { pen += .1; WW.A.play('bad'); } else WW.A.play('click');
        }
      },
      step(dt, down, mx, my) {
        mxp = mx * W; myp = my * H; const s = at(mxp, myp, slots);
        if (down && pick === 'spray' && s && s.st === 'empty') { s.corr = Math.max(0, s.corr - dt * 1.4); if (r() < .7) mist.push({ x: mxp + (r() - .5) * 20, y: myp - 10, vx: (r() - .5) * 60, vy: -40 - r() * 40, a: 1 }); if (r() < .25) WW.A.play('weld'); }
        mist = mist.filter(m => (m.a -= dt * 1.6) > 0); for (const m of mist) { m.x += m.vx * dt; m.y += m.vy * dt; }
        sparks = sparks.filter(m => (m.a -= dt * 3) > 0); for (const m of sparks) { m.x += m.vx * dt; m.y += m.vy * dt; } for (const q of slots) {
          if (q.shock) q.shock = Math.max(0, q.shock - dt);
          if (q.dirtyHint) q.dirtyHint = Math.max(0, q.dirtyHint - dt);
        }
      },
      draw() {
        c.fillStyle = '#1e2024'; c.fillRect(0, 0, W, H);
        c.fillStyle = '#2c2f34'; rr(c, 40, 30, 680, 310, 12); c.fill(); c.strokeStyle = '#3d4147'; c.lineWidth = 3; c.stroke();
        for (const s of slots) {
          txt(c, String(s.amp === 'R' ? 'РЕЛЕ' : s.amp), s.x + s.w / 2, s.y - 10, 13, '#9aa0a6');
          c.fillStyle = '#16181b'; rr(c, s.x - 3, s.y - 3, s.w + 6, s.h + 6, 4); c.fill();
          if (s.st === 'empty') { c.fillStyle = '#b08d57'; c.fillRect(s.x + s.w * .25, s.y + s.h * .3, 6, s.h * .4); c.fillRect(s.x + s.w * .75 - 6, s.y + s.h * .3, 6, s.h * .4); if (s.corr > cleanLimit) { c.fillStyle = 'rgba(120,200,150,' + (.25 + s.corr * .6) + ')'; for (let k = 0; k < 9; k++) { c.beginPath(); c.arc(s.x + s.w * (.2 + (k % 3) * .3), s.y + s.h * (.3 + Math.floor(k / 3) * .2), 4 + s.corr * 3, 0, 7); c.fill(); } } continue; }
          const col = colOf(s.put), burnt = s.st === 'burnt';
          c.fillStyle = burnt ? '#3a2e26' : col; rr(c, s.x, s.y, s.w, s.h, 5); c.fill();
          if (s.kind === 'fuse') { c.fillStyle = 'rgba(255,255,255,.25)'; c.fillRect(s.x + 8, s.y + 6, s.w - 16, s.h * .45); c.strokeStyle = burnt ? '#111' : 'rgba(255,255,255,.7)'; c.lineWidth = 2; c.beginPath(); c.moveTo(s.x + 12, s.y + 20); c.lineTo(s.x + s.w / 2 - (burnt ? 4 : 0), s.y + 30); if (!burnt) c.lineTo(s.x + s.w - 12, s.y + 20); else { c.moveTo(s.x + s.w / 2 + 5, s.y + 27); c.lineTo(s.x + s.w - 12, s.y + 20); } c.stroke(); txt(c, String(s.put), s.x + s.w / 2, s.y + s.h - 14, 14, burnt ? '#6b5a4a' : '#111'); }
          else { c.fillStyle = 'rgba(255,255,255,.1)'; c.fillRect(s.x + 8, s.y + 8, s.w - 16, 10); if (burnt) { c.fillStyle = '#5a3a22'; c.beginPath(); c.ellipse(s.x + s.w * .6, s.y + s.h * .55, 18, 12, .3, 0, 7); c.fill(); } }
          if (burnt) { c.fillStyle = 'rgba(30,20,10,.45)'; c.beginPath(); c.arc(s.x + s.w / 2, s.y + s.h / 2, s.w * .5, 0, 7); c.fill(); }
          if (s.st === 'wrong') { c.strokeStyle = '#ff5a4d'; c.lineWidth = 3; rr(c, s.x - 2, s.y - 2, s.w + 4, s.h + 4, 5); c.stroke(); }
          if (s.st === 'new') { c.strokeStyle = '#6fdc8c'; c.lineWidth = 2; rr(c, s.x - 2, s.y - 2, s.w + 4, s.h + 4, 5); c.stroke(); }
        }
        for (const p of pal) {
          if (p.amp === 'spray') { c.fillStyle = '#2c2f34'; rr(c, p.x, p.y, p.w, p.h, 8); c.fill(); if (pick !== 'spray') { c.fillStyle = '#c62828'; rr(c, p.x + 14, p.y + 16, 30, 40, 5); c.fill(); c.fillStyle = '#ddd'; c.fillRect(p.x + 23, p.y + 8, 12, 9); } txt(c, 'Очиститель', p.x + 80, p.y + 24, 12, '#ddd'); txt(c, 'контактов', p.x + 80, p.y + 40, 12, '#ddd'); if (pick === 'spray') { c.strokeStyle = '#fff'; c.lineWidth = 3; rr(c, p.x, p.y, p.w, p.h, 8); c.stroke(); } continue; }
          c.fillStyle = p.col; rr(c, p.x, p.y, p.w, p.h, 6); c.fill(); if (pick === p.amp) { c.strokeStyle = '#fff'; c.lineWidth = 3; c.stroke(); } txt(c, p.amp === 'R' ? 'РЕЛЕ' : p.amp + ' A', p.x + p.w / 2, p.y + p.h / 2, 16, p.amp === 'R' ? '#ddd' : '#111');
        }
        txt(c, 'взять:', 20, 386, 13, '#9aa0a6', 'left');
        for (const q of slots) if (q.shock) { c.strokeStyle = 'rgba(120,200,255,' + q.shock * 2 + ')'; c.lineWidth = 3; rr(c, q.x - 4, q.y - 4, q.w + 8, q.h + 8, 6); c.stroke(); }
        for (const m of sparks) { c.fillStyle = 'rgba(180,230,255,' + m.a + ')'; c.fillRect(m.x, m.y, 3, 3); }
        for (const m of mist) { c.fillStyle = 'rgba(220,235,255,' + m.a * .5 + ')'; c.beginPath(); c.arc(m.x, m.y, 5 + (1 - m.a) * 10, 0, 7); c.fill(); }
        // что в руке: баллончик, предохранитель, реле или пусто
        if (pick === 'spray') { c.fillStyle = '#c62828'; rr(c, mxp - 7, myp + 6, 14, 26, 3); c.fill(); c.fillStyle = '#ddd'; c.fillRect(mxp - 3, myp, 6, 7); }
        else if (pick === 'R') { c.fillStyle = '#2a2c30'; rr(c, mxp - 16, myp - 13, 32, 26, 4); c.fill(); c.strokeStyle = '#888'; c.lineWidth = 1; c.stroke(); }
        else if (pick != null) { c.fillStyle = colOf(pick); rr(c, mxp - 9, myp - 13, 18, 26, 3); c.fill(); txt(c, String(pick), mxp, myp + 5, 10, '#111'); }
        else { c.strokeStyle = 'rgba(255,255,255,.7)'; c.lineWidth = 2; c.beginPath(); c.arc(mxp, myp, 10, 0, 7); c.stroke(); }
      },
      score() { let s = 0; for (const b of bad) { if (b.st === 'new') s += 1; } return U.clamp(s / bad.length - pen, 0, 1); },
      done() { return bad.every(b => b.st === 'new') && slots.every(s => s.st !== 'empty' && s.st !== 'wrong'); },
      status() { if (slots.some(s => s.dirtyHint && s.st === 'empty' && s.corr > cleanLimit)) return 'Сначала очисти контакты'; const left = bad.filter(b => b.st !== 'new').length; return 'Осталось заменить: ' + left + (pen > 0 ? ' · ошибок ' + Math.round(pen / .09) : ''); }
    };
  };

  // ---------------- затяжка звездой ----------------
  MG.torque = function (cv, c) {
    const W = cv.width, H = cv.height, cx = 300, cy = 216, R0 = 110, nuts = [];
    for (let k = 0; k < 5; k++) { const a = -Math.PI / 2 + k * Math.PI * 2 / 5; nuts.push({ k, x: cx + Math.cos(a) * R0, y: cy + Math.sin(a) * R0, tq: 0, done: false }); }
    for (const n of nuts) n.pf = { a: .6 + Math.random() * .9, f: 1.6 + Math.random() * 3.2, ph: Math.random() * 7, jerk: .4 + Math.random() * 1.2 };   // у каждой гайки свой «характер» хода
    const order = []; let cur = null, tq = 0, stripped = 0, mxp = 0, myp = 0, ht = 0;
    const LO = 80, HI = 95, MAX = 140;
    const at = (x, y) => nuts.find(n => Math.hypot(n.x - x, n.y - y) < 30 && !n.done);
    return {
      tl: 18,
      down(mx, my) { const n = at(mx * W, my * H); if (n) { cur = n; tq = 0; ht = 0; } },
      up() { if (!cur) return; cur.tq = tq; cur.done = true; order.push(cur.k); if (tq > 115) { stripped++; WW.A.play('bad'); } else WW.A.play(tq >= LO && tq <= HI ? 'click' : 'stamp'); cur = null; tq = 0; },
      step(dt, down, mx, my) { mxp = mx * W; myp = my * H; if (cur && down) { ht += dt; const p = cur.pf, k = Math.max(.15, .55 + p.a * Math.sin(p.ph + ht * p.f) * .75); tq = Math.min(MAX, tq + dt * (tq > 60 ? 38 : 70) * k); if (tq > 55 && Math.random() < dt * p.jerk) tq = Math.min(MAX, tq + 5 + Math.random() * 9); } if (cur && !down) this.up(); },
      draw() {
        c.fillStyle = '#1e2024'; c.fillRect(0, 0, W, H);
        c.fillStyle = '#111'; c.beginPath(); c.arc(cx, cy, 200, 0, 7); c.fill(); c.fillStyle = '#9aa0a6'; c.beginPath(); c.arc(cx, cy, 165, 0, 7); c.fill(); c.fillStyle = '#7a7f85'; c.beginPath(); c.arc(cx, cy, 60, 0, 7); c.fill();
        for (let k = 0; k < 5; k++) { const a = -Math.PI / 2 + (k + .5) * Math.PI * 2 / 5; c.fillStyle = '#5a5e62'; c.beginPath(); c.ellipse(cx + Math.cos(a) * 125, cy + Math.sin(a) * 125, 22, 32, a, 0, 7); c.fill(); }
        for (const n of nuts) { const good = n.done && n.tq >= LO && n.tq <= HI; c.fillStyle = n === cur ? '#ffd36b' : n.done ? (n.tq > 115 ? '#c0392b' : good ? '#6fdc8c' : '#e6a23c') : '#c0c4c8'; c.beginPath(); for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3; c[i ? 'lineTo' : 'moveTo'](n.x + Math.cos(a) * 24, n.y + Math.sin(a) * 24); } c.closePath(); c.fill(); c.fillStyle = '#5a5e62'; c.beginPath(); c.arc(n.x, n.y, 9, 0, 7); c.fill(); const oi = order.indexOf(n.k); if (oi >= 0) txt(c, String(oi + 1), n.x, n.y - 38, 16, '#fff'); }
        // динамометр
        const gx = 610, gy = 250; c.fillStyle = '#2c2f34'; c.beginPath(); c.arc(gx, gy, 110, Math.PI, 0); c.fill();
        const ang = v => Math.PI + v / MAX * Math.PI; c.lineWidth = 16; for (const [a, b, col] of [[0, LO, '#5a5e62'], [LO, HI, '#4caf50'], [HI, 115, '#e6a23c'], [115, MAX, '#c0392b']]) { c.strokeStyle = col; c.beginPath(); c.arc(gx, gy, 90, ang(a), ang(b)); c.stroke(); }
        c.strokeStyle = '#fff'; c.lineWidth = 4; c.beginPath(); c.moveTo(gx, gy); c.lineTo(gx + Math.cos(ang(tq)) * 96, gy + Math.sin(ang(tq)) * 96); c.stroke();
        txt(c, Math.round(tq) + ' ft·lb', gx, gy + 26, 20, '#fff'); txt(c, 'зелёная зона ' + LO + '–' + HI, gx, gy + 52, 13, '#9aa0a6');
        c.strokeStyle = 'rgba(255,255,255,.7)'; c.lineWidth = 2; c.beginPath(); c.arc(mxp, myp, 12, 0, 7); c.stroke();
      },
      star() { let ok = 0; for (let i = 1; i < order.length; i++) { const d = (order[i] - order[i - 1] + 5) % 5; if (d === 2 || d === 3) ok++; } return order.length > 1 ? ok / (order.length - 1) : 0; },
      score() { const done = nuts.filter(n => n.done); if (!done.length) return 0; const acc = done.reduce((a, n) => a + (n.tq >= LO && n.tq <= HI ? 1 : n.tq > 115 ? 0 : Math.max(0, 1 - Math.min(Math.abs(n.tq - LO), Math.abs(n.tq - HI)) / 30)), 0) / 5; return U.clamp(acc * .55 + this.star() * .45 * (done.length / 5) - stripped * .15, 0, 1); },
      done() { return nuts.every(n => n.done); },
      status() { return 'Затянуто ' + order.length + ' из 5 · звездой ' + Math.round(this.star() * 100) + '%' + (stripped ? ' · сорвано ' + stripped : ''); }
    };
  };

  // ---------------- прокачка тормозов ----------------
  MG.bleed = function (cv, c) {
    const W = cv.width, H = cv.height, r = Math.random; let ph = 0, bubbles = [], pushed = 0, sucked = 0, open = false, flow = [], lastPress = false, cycleOk = false;
    for (let k = 0; k < 7; k++) bubbles.push({ t: .1 + k * .12 });
    const P_ON = 1.3, P_OFF = 1.1;
    const pressed = () => (ph % (P_ON + P_OFF)) < P_ON;
    return {
      tl: 18,
      down() { }, up() { },
      step(dt, down) {
        ph += dt; const pr = pressed(); open = down;
        if (open && pr) { for (const b of bubbles) b.t += dt * .45; if (r() < .6) flow.push({ t: 0 }); cycleOk = true; if (r() < .1) WW.A.play('weld'); }
        if (open && !pr) { if (r() < dt * 3) { bubbles.push({ t: 0 }); sucked++; WW.A.play('bad'); } }
        if (lastPress && !pr && cycleOk) { pushed++; cycleOk = false; }
        lastPress = pr; bubbles = bubbles.filter(b => b.t < 1); for (const f of flow) f.t += dt * .8; flow = flow.filter(f => f.t < 1);
      },
      draw() {
        c.fillStyle = '#1e2024'; c.fillRect(0, 0, W, H);
        const pr = pressed();
        // педаль и помощник
        c.fillStyle = pr ? '#c62828' : '#2e7d32'; rr(c, 30, 24, 230, 64, 10); c.fill(); txt(c, pr ? 'ДАВИТ' : 'ОТПУСКАЕТ', 145, 56, 26, '#fff');
        const k = (ph % (P_ON + P_OFF)) / (pr ? P_ON : P_OFF); c.fillStyle = 'rgba(255,255,255,.35)'; c.fillRect(40, 80, 210 * (pr ? k : (ph % (P_ON + P_OFF) - P_ON) / P_OFF), 5);
        // суппорт и штуцер
        c.fillStyle = '#5a5e62'; c.beginPath(); c.arc(170, 280, 110, 0, 7); c.fill(); c.fillStyle = '#3a3d42'; c.beginPath(); c.arc(170, 280, 40, 0, 7); c.fill();
        c.fillStyle = '#b3261e'; rr(c, 230, 200, 110, 150, 18); c.fill(); c.fillStyle = '#d0d3d6'; rr(c, 320, 196, 34, 26, 4); c.fill(); c.fillStyle = open ? '#ffd36b' : '#9aa0a6'; c.fillRect(338, 186, 10, 18);
        // шланг и банка
        c.strokeStyle = 'rgba(230,235,240,.35)'; c.lineWidth = 18; c.lineCap = 'round'; c.beginPath(); c.moveTo(343, 186); c.bezierCurveTo(420, 60, 560, 60, 620, 220); c.stroke(); c.lineCap = 'butt';
        const pt = t => { const u = 1 - t; return [u * u * u * 343 + 3 * u * u * t * 420 + 3 * u * t * t * 560 + t * t * t * 620, u * u * u * 186 + 3 * u * u * t * 60 + 3 * u * t * t * 60 + t * t * t * 220]; };
        for (const f of flow) { const p = pt(f.t); c.fillStyle = 'rgba(200,170,60,.75)'; c.beginPath(); c.arc(p[0], p[1], 6, 0, 7); c.fill(); }
        for (const b of bubbles) { const p = pt(b.t); c.fillStyle = 'rgba(255,255,255,.9)'; c.beginPath(); c.arc(p[0], p[1], 7, 0, 7); c.fill(); c.strokeStyle = 'rgba(0,0,0,.3)'; c.lineWidth = 1; c.stroke(); }
        c.fillStyle = 'rgba(200,220,230,.25)'; rr(c, 585, 220, 90, 120, 8); c.fill(); c.fillStyle = 'rgba(200,170,60,.6)'; c.fillRect(590, 340 - Math.min(110, 20 + pushed * 9), 80, Math.min(110, 20 + pushed * 9));
        txt(c, 'Пузырей в шланге: ' + bubbles.length, 470, 380, 18, bubbles.length ? '#ffd36b' : '#6fdc8c'); txt(c, open ? 'штуцер ОТКРЫТ' : 'штуцер закрыт', 345, 160, 14, open ? '#ffd36b' : '#9aa0a6');
      },
      score() { return U.clamp(1 - bubbles.length / 7 - sucked * .06, 0, 1); },
      done() { return bubbles.length === 0; },
      status() { return 'Пузырей ' + bubbles.length + (sucked ? ' · засосало воздух ' + sucked : ''); }
    };
  };
})(globalThis.WW);
