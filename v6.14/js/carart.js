// WRENCHWORLD v5.18 — машины сверху, часть 2.
// Жук, Model A и C7 нарисованы заново по панелям: у каждой панели своя форма, свой цвет, вмятины, выгоревшая краска и ржавчина.
// Снятая панель открывает то, что под ней: под капотом мотор, под крылом колесо, без двери видно сиденье, без крыши — салон.
// Снятые узлы тоже видно: колёса (машина на подставках), фары и фонари (пустые гнёзда), мотор (пустой моторный отсек).
// Общие помощники (R.art) использует и основной рисовальщик кузовов в render.js.
(function (WW) {
  const U = WW.U, D = WW.D, R = WW.R, shade = R.shade;
  function rr(c, x, y, w, h, r) { if (w < 0) { x += w; w = -w; } if (h < 0) { y += h; h = -h; } r = Math.min(r, w / 2, h / 2); c.beginPath(); c.moveTo(x + r, y); c.lineTo(x + w - r, y); c.quadraticCurveTo(x + w, y, x + w, y + r); c.lineTo(x + w, y + h - r); c.quadraticCurveTo(x + w, y + h, x + w - r, y + h); c.lineTo(x + r, y + h); c.quadraticCurveTo(x, y + h, x, y + h - r); c.lineTo(x, y + r); c.quadraticCurveTo(x, y, x + r, y); c.closePath(); }
  const A = R.art = {};
  A.rr = rr;
  A.gone = (car, id) => !!(car.nodes && car.nodes[id] && car.nodes[id].gone);
  A.pan = (car, id) => car.body && car.body[id];
  A.off = (car, id) => { const p = A.pan(car, id); return !!(p && p.off); };
  A.col = (car, id) => { const p = A.pan(car, id); return (p && p.color) || car.color; };
  A.intCol = car => ['#5a4632', '#3b3c40', '#6e2b27', '#2f3b4c', '#b8a47e', '#4a4f3a'][(car.seed >>> 3) % 6];
  const GLASS = '#18232c', CHROME = ['#8d9296', '#f2f3f4', '#8d9296'], DARK = '#15171a', BAY = '#1c1e21';
  A.chrome = (c, x0, y0, x1, y1) => { const g = c.createLinearGradient(x0, y0, x1, y1); g.addColorStop(0, CHROME[0]); g.addColorStop(.5, CHROME[1]); g.addColorStop(1, CHROME[2]); return g; };
  // краска панели: объём поперёк машины (у борта темнее), а выгоревшая краска матовая и светлая
  A.paint = (c, col, y0, y1, p) => { const g = c.createLinearGradient(0, y0, 0, y1), fade = p && p.paint < 45 ? (45 - p.paint) / 45 : 0, cc = fade ? shade(col, fade * .18) : col;
    g.addColorStop(0, shade(cc, -.3)); g.addColorStop(.25, cc); g.addColorStop(.55, shade(cc, .18 - fade * .1)); g.addColorStop(.8, cc); g.addColorStop(1, shade(cc, -.3)); return g; };
  // вмятины, облезлая краска и ржавчина поверх уже залитой панели (путь — текущий контур)
  A.wear = function (c, p, path, box, rnd) {
    if (!p) return; const [x0, y0, x1, y1] = box, w = x1 - x0, h = y1 - y0;
    c.save(); path(); c.clip();
    const dm = (100 - p.dent) / 100;
    if (dm > .12) {
      const cx = x0 + w * (.3 + rnd() * .4), cy = y0 + h * (.3 + rnd() * .4), rad = Math.max(.14, Math.min(Math.max(w, .4), Math.max(h, .4)) * (.3 + dm * .5));
      const g = c.createRadialGradient(cx, cy, rad * .1, cx, cy, rad); g.addColorStop(0, 'rgba(0,0,0,' + Math.min(.55, dm * .7) + ')'); g.addColorStop(.7, 'rgba(0,0,0,' + dm * .18 + ')'); g.addColorStop(1, 'rgba(0,0,0,0)');
      c.fillStyle = g; c.fillRect(x0, y0, w, h);
      c.strokeStyle = 'rgba(255,255,255,' + Math.min(.4, dm * .55) + ')'; c.lineWidth = .02; c.beginPath(); c.arc(cx - rad * .12, cy - rad * .12, rad * .6, 3.4, 5.2); c.stroke();
      if (dm > .45) { c.strokeStyle = 'rgba(15,12,10,.55)'; c.lineWidth = .016; c.beginPath(); for (let k = 0; k < 3; k++) { let x = cx, y = cy; c.moveTo(x, y); for (let s = 0; s < 3; s++) { x += (rnd() - .5) * rad * .7; y += (rnd() - .5) * rad * .7; c.lineTo(x, y); } } c.stroke(); }
    } else { rnd(); rnd(); rnd(); }
    if (p.paint < 35) { const n = 1 + Math.round((35 - p.paint) / 12); for (let i = 0; i < n; i++) { c.fillStyle = 'rgba(205,200,190,' + (.06 + (35 - p.paint) / 400) + ')'; c.beginPath(); c.ellipse(x0 + rnd() * w, y0 + rnd() * h, .05 + rnd() * .14, .03 + rnd() * .07, rnd() * 3, 0, 7); c.fill(); } }
    if (p.rust > 15) { const a = U.clamp((p.rust - 15) / 70, .15, .9), n = 2 + Math.round(p.rust / 18);
      for (let i = 0; i < n; i++) { const edge = rnd() < .5, bx = x0 + rnd() * w, by = edge ? (rnd() < .5 ? y0 + rnd() * h * .2 : y1 - rnd() * h * .2) : y0 + rnd() * h, br = .03 + rnd() * .07 * (p.rust / 50);
        c.fillStyle = 'rgba(' + (118 + rnd() * 30 | 0) + ',60,22,' + a + ')'; c.beginPath(); c.ellipse(bx, by, br * 1.5, br * .8, rnd() * 3, 0, 7); c.fill(); }
      if (p.rust > 60) { c.fillStyle = 'rgba(20,14,10,.7)'; c.beginPath(); c.ellipse(x0 + w * (.2 + rnd() * .6), y0 + h * (.2 + rnd() * .6), .04, .025, 0, 0, 7); c.fill(); }
    }
    c.restore();
  };
  // залить панель: если снята — false, рисует вызывающий (что под ней)
  A.panel = function (c, car, id, path, box, rnd, opt) {
    const p = A.pan(car, id); if (p && p.off) return false;
    path(); c.fillStyle = A.paint(c, A.col(car, id), box[1], box[3], p); c.fill();
    c.strokeStyle = 'rgba(0,0,0,.42)'; c.lineWidth = (opt && opt.lw) || .025; c.stroke();
    A.wear(c, p, path, box, rnd); return true;
  };
  // ---------- то, что под панелями ----------
  A.tire = function (c, x, y, len, wid, wheelCol) {
    c.fillStyle = '#141516'; rr(c, x - len / 2, y - wid / 2, len, wid, Math.min(.08, wid * .45)); c.fill();
    c.strokeStyle = 'rgba(255,255,255,.08)'; c.lineWidth = .012; for (let k = -len / 2 + .06; k < len / 2 - .03; k += .07) { c.beginPath(); c.moveTo(x + k, y - wid / 2 + .02); c.lineTo(x + k + .03, y + wid / 2 - .02); c.stroke(); }
    c.fillStyle = wheelCol || 'rgba(190,195,200,.55)'; c.fillRect(x - len * .22, y - .012, len * .44, .024);
  };
  // колесо снято: тормозной барабан на ступице и жёлтая подставка
  A.stand = function (c, x, y, sy) {
    c.fillStyle = '#d8a920'; rr(c, x - .12, y - .07, .24, .14, .02); c.fill(); c.strokeStyle = 'rgba(0,0,0,.45)'; c.lineWidth = .015; c.stroke();
    c.fillStyle = '#6f7378'; rr(c, x - .15, y - (sy > 0 ? 0 : .1), .3, .1, .03); c.fill(); c.fillStyle = '#9aa0a5'; c.beginPath(); c.arc(x, y, .045, 0, 7); c.fill();
  };
  A.seat = function (c, x, y, len, wid, col) {
    c.fillStyle = shade(col, -.25); rr(c, x - len / 2, y - wid / 2, len, wid, .07); c.fill();
    c.fillStyle = col; rr(c, x - len / 2 + .03, y - wid / 2 + .03, len - .06, wid - .06, .06); c.fill();
    c.strokeStyle = 'rgba(0,0,0,.25)'; c.lineWidth = .012; c.beginPath(); c.moveTo(x - len * .1, y - wid / 2 + .05); c.lineTo(x - len * .1, y + wid / 2 - .05); c.stroke();
  };
  A.bay = function (c, x0, y0, x1, y1, r) { c.fillStyle = BAY; rr(c, x0, y0, x1 - x0, y1 - y0, r == null ? .06 : r); c.fill(); c.strokeStyle = 'rgba(255,255,255,.07)'; c.lineWidth = .015; c.stroke(); };
  // мотор сверху: тип по раскладке модели; если блок снят — пустое место и подушки
  A.engine = function (c, car, cx, cy, len, wid, kind) {
    if (A.gone(car, 'block')) { c.fillStyle = '#2a2c30'; for (const sy of [-1, 1]) { rr(c, cx - .05, cy + sy * wid * .35 - .04, .1, .08, .02); c.fill(); } c.strokeStyle = 'rgba(200,170,60,.5)'; c.lineWidth = .012; c.beginPath(); c.moveTo(cx - len * .4, cy - wid * .3); c.quadraticCurveTo(cx, cy - wid * .5, cx + len * .3, cy - wid * .2); c.stroke(); return; }
    const blk = kind === 'flat4' ? '#5d6166' : kind === 'ford' ? '#3f5348' : '#4d5157', vc = kind === 'v8' ? '#8a2b22' : kind === 'i6' ? '#2f4f7a' : '#6b6f74';
    if (kind === 'flat4') {   // оппозитник «Жука»: кожух вентилятора посередине, головки по бокам
      c.fillStyle = blk; for (const sy of [-1, 1]) { rr(c, cx - len * .45, cy + sy * wid * .3 - wid * .14, len * .7, wid * .28, .03); c.fill(); c.strokeStyle = 'rgba(0,0,0,.35)'; c.lineWidth = .012; for (let k = 0; k < 5; k++) { const xx = cx - len * .4 + k * len * .13; c.beginPath(); c.moveTo(xx, cy + sy * wid * .17); c.lineTo(xx, cy + sy * wid * .43); c.stroke(); } }
      c.fillStyle = '#25272b'; rr(c, cx - len * .05, cy - wid * .22, len * .38, wid * .44, .08); c.fill();
      c.fillStyle = '#7c8186'; c.beginPath(); c.arc(cx + len * .14, cy, wid * .12, 0, 7); c.fill(); c.fillStyle = '#c9a227'; c.fillRect(cx + len * .3, cy - .03, .06, .06);
      c.fillStyle = '#121314'; c.beginPath(); c.arc(cx - len * .25, cy - wid * .02, wid * .11, 0, 7); c.fill(); c.strokeStyle = '#a7abae'; c.lineWidth = .015; c.stroke();
      return;
    }
    c.fillStyle = blk; rr(c, cx - len / 2, cy - wid / 2, len, wid, .05); c.fill();
    if (kind === 'v8') for (const sy of [-1, 1]) { c.fillStyle = vc; rr(c, cx - len * .42, cy + sy * wid * .28 - wid * .12, len * .84, wid * .24, .03); c.fill(); }
    else { c.fillStyle = vc; rr(c, cx - len * .44, cy - wid * .22, len * .88, wid * .44, .04); c.fill(); c.fillStyle = 'rgba(255,255,255,.25)'; const n = kind === 'i6' ? 6 : 4; for (let k = 0; k < n; k++) c.fillRect(cx - len * .38 + k * len * .76 / (n - 1) - .015, cy + wid * .24, .03, .05); }
    if (kind === 'ford') { c.fillStyle = '#25282b'; c.beginPath(); c.arc(cx - len * .1, cy - wid * .62, wid * .16, 0, 7); c.fill(); c.fillStyle = '#8a8f93'; c.beginPath(); c.arc(cx + len * .32, cy + wid * .6, wid * .14, 0, 7); c.fill(); return; }
    c.fillStyle = '#17181a'; c.beginPath(); c.arc(cx, cy, Math.min(wid, len) * .33, 0, 7); c.fill(); c.strokeStyle = '#a7abae'; c.lineWidth = .02; c.stroke();
  };
  A.radiator = (c, car, x, y0, y1) => { if (A.gone(car, 'cool')) return; c.fillStyle = '#2b2f33'; c.fillRect(x - .04, y0, .08, y1 - y0); c.strokeStyle = 'rgba(255,255,255,.12)'; c.lineWidth = .008; for (let y = y0 + .03; y < y1; y += .04) { c.beginPath(); c.moveTo(x - .04, y); c.lineTo(x + .04, y); c.stroke(); } };
  A.battery = (c, car, x, y) => { if (A.gone(car, 'start')) return; c.fillStyle = '#121314'; rr(c, x - .1, y - .07, .2, .14, .02); c.fill(); c.fillStyle = '#b3261e'; c.beginPath(); c.arc(x + .05, y - .03, .018, 0, 7); c.fill(); c.fillStyle = '#9aa0a5'; c.beginPath(); c.arc(x - .05, y - .03, .018, 0, 7); c.fill(); };
  A.spare = (c, x, y, len, wid) => { c.fillStyle = '#141516'; c.beginPath(); c.ellipse(x, y, len / 2, wid / 2, 0, 0, 7); c.fill(); c.fillStyle = '#6d7277'; c.beginPath(); c.ellipse(x, y, len * .24, wid * .24, 0, 0, 7); c.fill(); };
  // фара: целая, или пустое гнездо со жгутом
  A.lamp = function (c, car, id, x, y, r, rear) {
    if (A.gone(car, id)) { c.fillStyle = '#0d0e10'; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); c.strokeStyle = 'rgba(200,170,60,.6)'; c.lineWidth = .012; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + r * .8, y + r * .5, x + r * .3, y + r * 1.4); c.stroke(); return; }
    c.fillStyle = A.chrome(c, x - r, y - r, x + r, y + r); c.beginPath(); c.arc(x, y, r, 0, 7); c.fill();
    c.fillStyle = rear ? '#b3261e' : '#f6edc0'; c.beginPath(); c.arc(x, y, r * .72, 0, 7); c.fill(); c.fillStyle = 'rgba(255,255,255,.4)'; c.beginPath(); c.arc(x - r * .25, y - r * .25, r * .2, 0, 7); c.fill();
  };
  A.shadow = function (c, o, path) { if (o.noShadow) return; c.save(); c.fillStyle = 'rgba(0,0,0,' + (o.lift ? .2 : .32) + ')'; const so = o.lift ? .34 : .14; c.translate(so, so); path(); c.fill(); c.restore(); };
  A.dirt = function (c, car, path, o) { if (car.detail < .35) { c.fillStyle = 'rgba(86,70,48,' + (.35 - car.detail) * .55 + ')'; path(); c.fill(); } if (car.detail > .75 && !o.flat) { c.fillStyle = 'rgba(255,255,255,.12)'; c.beginPath(); c.ellipse(.1, -.3, 1.2, .08, 0, 0, 7); c.fill(); } };

  // =====================================================================
  // Volkswerk Bug: обтекаемый корпус, болтовые крылья с фарами, подножки, мотор сзади, багажник спереди
  // =====================================================================
  function bug(c, car, o) {
    const m = D.models[car.model], L = m.L, hl = L / 2, hw = m.W / 2, rnd = U.mk(car.seed), col = car.color, ic = A.intCol(car), wx = 1.2, ty = .64, wheelsOff = A.gone(car, 'wheels');
    const tub = () => { c.beginPath(); c.moveTo(1.96, 0); c.bezierCurveTo(1.96, -.3, 1.7, -.44, 1.3, -.5); c.bezierCurveTo(.6, -.62, -.5, -.66, -1.2, -.6); c.bezierCurveTo(-1.75, -.52, -1.98, -.3, -1.98, 0); c.bezierCurveTo(-1.98, .3, -1.75, .52, -1.2, .6); c.bezierCurveTo(-.5, .66, .6, .62, 1.3, .5); c.bezierCurveTo(1.7, .44, 1.96, .3, 1.96, 0); c.closePath(); };
    const outline = () => { c.beginPath(); c.ellipse(0, 0, hl, hw, 0, 0, 7); };
    c.save(); c.lineJoin = 'round';
    A.shadow(c, o, outline);
    if (wheelsOff) for (const sx of [wx, -wx]) for (const sy of [-1, 1]) A.stand(c, sx, sy * (hw + .02), sy);
    // корпус и подножки
    tub(); c.fillStyle = A.paint(c, col, -.66, .66); c.fill(); c.strokeStyle = shade(col, -.55); c.lineWidth = .03; c.stroke();
    for (const sy of [-1, 1]) { const y0 = sy * .58, y1 = sy * .76; c.fillStyle = '#1d1e20'; rr(c, -.62, Math.min(y0, y1), 1.2, .18, .03); c.fill(); c.strokeStyle = 'rgba(255,255,255,.1)'; c.lineWidth = .01; for (let x = -.55; x < .55; x += .07) { c.beginPath(); c.moveTo(x, y0 + sy * .02); c.lineTo(x, y1 - sy * .03); c.stroke(); } c.fillStyle = A.chrome(c, 0, y1 - .01, 0, y1 + .01); c.fillRect(-.62, y1 - sy * .02 - .006, 1.2, .012); }
    // крылья: что под крылом, если его сняли
    const fender = (id, front, sy) => {
      const x0 = front ? .52 : -.58, x1 = front ? 1.99 : -2.0, xc = front ? wx : -wx, dir = front ? 1 : -1;
      const path = () => { c.beginPath(); c.moveTo(x0, sy * .57); c.lineTo(x0, sy * .74); c.quadraticCurveTo(xc - dir * .45, sy * .79, xc, sy * .785); c.quadraticCurveTo(xc + dir * .6, sy * .78, x1 - dir * .1, sy * .64); c.quadraticCurveTo(x1 + dir * .02, sy * .56, x1 - dir * .12, sy * .46); c.quadraticCurveTo(xc + dir * .2, sy * .42, x0 + dir * .2, sy * .5); c.closePath(); };
      if (!A.panel(c, car, id, path, [Math.min(x0, x1), Math.min(sy * .42, sy * .79), Math.max(x0, x1), Math.max(sy * .42, sy * .79)], rnd)) {
        A.bay(c, Math.min(xc - .42, xc + .42), Math.min(sy * .46, sy * .76), Math.max(xc - .42, xc + .42), Math.max(sy * .46, sy * .76), .12);
        if (!wheelsOff) A.tire(c, xc, sy * ty, .62, .17); else A.stand(c, xc, sy * ty, sy);
        c.strokeStyle = 'rgba(160,165,170,.5)'; c.lineWidth = .02; c.beginPath(); for (let k = -.5; k <= .5; k += .25) { c.moveTo(xc + k * .8, sy * .5); c.lineTo(xc + k * .8 + .02, sy * .52); } c.stroke();   // болты крепления крыла
        if (front) { c.strokeStyle = 'rgba(200,170,60,.6)'; c.lineWidth = .012; c.beginPath(); c.moveTo(1.6, sy * .5); c.quadraticCurveTo(1.75, sy * .56, 1.7, sy * .62); c.stroke(); }   // провод фары висит
        return;
      }
      // фара в переднем крыле, фонарь — в заднем
      if (front) A.lamp(c, car, sy < 0 ? 'hl_fl' : 'hl_fr', 1.8, sy * .6, .1); else { const id2 = sy < 0 ? 'tl_rl' : 'tl_rr'; if (A.gone(car, id2)) A.lamp(c, car, id2, -1.82, sy * .6, .06, 1); else { c.fillStyle = '#b3261e'; c.beginPath(); c.ellipse(-1.82, sy * .6, .08, .05, 0, 0, 7); c.fill(); c.fillStyle = A.chrome(c, -1.9, 0, -1.74, 0); c.fillRect(-1.89, sy * .6 - .008, .14, .016); } }
      c.fillStyle = 'rgba(255,255,255,.14)'; c.beginPath(); c.ellipse(xc, sy * .62, .4, .04, 0, 0, 7); c.fill();
    };
    for (const sy of [-1, 1]) { fender(sy < 0 ? 'fl' : 'fr', true, sy); fender(sy < 0 ? 'rl' : 'rr', false, sy); }
    // двери: узкая полоса борта под стеклом
    for (const sy of [-1, 1]) {
      const id = sy < 0 ? 'dfl' : 'dfr', path = () => { c.beginPath(); c.moveTo(.5, sy * .47); c.lineTo(.5, sy * .6); c.quadraticCurveTo(0, sy * .63, -.56, sy * .62); c.lineTo(-.56, sy * .49); c.quadraticCurveTo(0, sy * .5, .5, sy * .47); c.closePath(); };
      if (!A.panel(c, car, id, path, [-.56, Math.min(sy * .47, sy * .63), .5, Math.max(sy * .47, sy * .63)], rnd)) { path(); c.fillStyle = '#101113'; c.fill(); if (!A.gone(car, 'interior')) A.seat(c, -.05, sy * .5, .46, .14, ic); c.fillStyle = '#6d7277'; c.fillRect(.44, sy * .54 - .02, .05, .04); c.fillRect(.44, sy * .5 - .02, .05, .04); }
      else { c.fillStyle = A.chrome(c, 0, 0, .1, 0); c.fillRect(-.42, sy * .565 - .01, .11, .02); }
    }
    // стёкла и крыша
    c.fillStyle = GLASS; c.beginPath(); c.moveTo(.78, -.46); c.quadraticCurveTo(.86, 0, .78, .46); c.lineTo(.42, .5); c.lineTo(-1.0, .5); c.quadraticCurveTo(-1.28, .36, -1.28, 0); c.quadraticCurveTo(-1.28, -.36, -1.0, -.5); c.lineTo(.42, -.5); c.closePath(); c.fill();
    c.fillStyle = 'rgba(255,255,255,.1)'; c.beginPath(); c.moveTo(.76, -.38); c.quadraticCurveTo(.8, -.1, .74, .05); c.lineTo(.5, .02); c.lineTo(.52, -.4); c.closePath(); c.fill();
    const roofP = () => { c.beginPath(); c.moveTo(.44, -.42); c.quadraticCurveTo(.5, 0, .44, .42); c.quadraticCurveTo(-.3, .47, -.95, .4); c.quadraticCurveTo(-1.08, 0, -.95, -.4); c.quadraticCurveTo(-.3, -.47, .44, -.42); c.closePath(); };
    if (!A.panel(c, car, 'roof', roofP, [-1.08, -.47, .5, .47], rnd)) { roofP(); c.fillStyle = '#101113'; c.fill(); if (!A.gone(car, 'interior')) { for (const sy of [-1, 1]) A.seat(c, .05, sy * .2, .4, .3, ic); A.seat(c, -.7, 0, .32, .7, ic); } c.fillStyle = '#26282b'; c.fillRect(.36, -.4, .08, .8); c.strokeStyle = '#0c0c0d'; c.lineWidth = .03; c.beginPath(); c.arc(.3, -.22, .1, 0, 7); c.stroke(); }
    else { c.fillStyle = 'rgba(255,255,255,.12)'; c.beginPath(); c.ellipse(-.25, -.15, .5, .08, 0, 0, 7); c.fill(); }
    // передняя крышка (багажник с запаской и бензобаком)
    const hoodP = () => { c.beginPath(); c.moveTo(.8, -.48); c.quadraticCurveTo(1.45, -.46, 1.78, -.28); c.quadraticCurveTo(1.92, 0, 1.78, .28); c.quadraticCurveTo(1.45, .46, .8, .48); c.quadraticCurveTo(.86, 0, .8, -.48); c.closePath(); };
    const frontOpen = A.off(car, 'hood');
    if (frontOpen) { hoodP(); c.fillStyle = BAY; c.fill(); if (!A.gone(car, 'fuel')) { c.fillStyle = '#6a6f74'; rr(c, .9, -.34, .42, .68, .05); c.fill(); c.fillStyle = '#2b2d30'; c.beginPath(); c.arc(1.2, .22, .05, 0, 7); c.fill(); } A.spare(c, 1.55, 0, .34, .62); A.battery(c, car, .95, .25); }
    else { A.panel(c, car, 'hood', hoodP, [.8, -.48, 1.92, .48], rnd); c.strokeStyle = A.chrome(c, 0, -.02, 0, .02); c.lineWidth = .025; c.beginPath(); c.moveTo(.95, 0); c.lineTo(1.7, 0); c.stroke(); c.fillStyle = A.chrome(c, 1.75, -.05, 1.85, .05); rr(c, 1.74, -.05, .1, .1, .03); c.fill(); }
    // задняя крышка (мотор)
    const lidP = () => { c.beginPath(); c.moveTo(-1.3, -.38); c.quadraticCurveTo(-1.33, 0, -1.3, .38); c.quadraticCurveTo(-1.78, .38, -1.94, .16); c.quadraticCurveTo(-1.99, 0, -1.94, -.16); c.quadraticCurveTo(-1.78, -.38, -1.3, -.38); c.closePath(); };
    const engOpen = A.off(car, 'trunk') || o.hood;
    if (engOpen) { lidP(); c.fillStyle = BAY; c.fill(); A.engine(c, car, -1.62, 0, .55, .62, 'flat4');
      if (o.hood && !A.off(car, 'trunk')) { c.save(); c.translate(-1.3, 0); c.scale(.35, 1); c.translate(1.3, 0); A.panel(c, car, 'trunk', lidP, [-1.99, -.38, -1.3, .38], U.mk(car.seed + 5)); c.restore(); c.fillStyle = 'rgba(0,0,0,.35)'; c.fillRect(-1.58, -.36, .08, .72); } }
    else { A.panel(c, car, 'trunk', lidP, [-1.99, -.38, -1.3, .38], rnd); c.fillStyle = 'rgba(0,0,0,.55)'; for (const sy of [-1, 1]) for (let k = 0; k < 4; k++) c.fillRect(-1.4 - k * .045, sy > 0 ? .05 : -.25, .022, .2); c.fillStyle = A.chrome(c, -1.95, -.04, -1.88, .04); rr(c, -1.95, -.05, .06, .1, .02); c.fill(); }
    // бамперы-лезвия с клыками
    const blade = (id, x, dir) => { if (A.off(car, id)) { c.fillStyle = '#3a3d40'; for (const sy of [-1, 1]) c.fillRect(x - dir * .1, sy * .33 - .02, .12, .04); return; } c.fillStyle = A.chrome(c, 0, -.02, 0, .04); rr(c, x - .035, -.62, .07, 1.24, .035); c.fill(); for (const sy of [-1, 1]) { c.fillStyle = A.chrome(c, x - .08, 0, x + .08, 0); rr(c, x - .08, sy * .33 - .025, .16, .05, .02); c.fill(); } const p = A.pan(car, id); if (p && p.dent < 80) { c.strokeStyle = 'rgba(0,0,0,.5)'; c.lineWidth = .015; c.beginPath(); c.moveTo(x - .03, -.2); c.lineTo(x + .02, -.1); c.stroke(); } };
    blade('fbump', 1.99, 1); blade('rbump', -2.0, -1);
    // ржавчина порогов и днища видна из-под подножек
    if (car.rust) for (const sy of [-1, 1]) { const a = U.clamp((car.rust.sills.r - 15) / 70, 0, .8); if (a > 0) for (let k = 0; k < 4; k++) { c.fillStyle = 'rgba(' + (120 + rnd() * 30 | 0) + ',62,22,' + a + ')'; c.beginPath(); c.ellipse(-.5 + rnd() * 1.0, sy * .58, .08 + rnd() * .06, .03, 0, 0, 7); c.fill(); } }
    A.dirt(c, car, tub, o);
    c.restore();
  }

  // =====================================================================
  // Halford Model A, 1928–31: длинный узкий капот, хромированная облицовка радиатора, фары на поперечине,
  // крылья-«велосипедки», подножки, кабина с тканевой вставкой крыши, запаска сзади
  // =====================================================================
  function prewar(c, car, o) {
    const m = D.models[car.model], hl = m.L / 2, hw = m.W / 2, rnd = U.mk(car.seed), col = car.color, ic = A.intCol(car), wx = 1.28, ty = .71, wheelsOff = A.gone(car, 'wheels'), blackF = '#1c1d20';
    const outline = () => { rr(c, -hl + .05, -hw + .02, 2 * hl - .1, 2 * hw - .04, .3); };
    c.save(); c.lineJoin = 'round';
    A.shadow(c, o, outline);
    // колёса со спицами торчат из-под узких крыльев
    for (const sx of [wx, -wx]) for (const sy of [-1, 1]) { if (wheelsOff) A.stand(c, sx, sy * ty, sy); else A.tire(c, sx, sy * ty, .74, .14, 'rgba(200,205,210,.7)'); }
    // рама видна под кабиной между подножками
    c.fillStyle = '#18191b'; c.fillRect(-1.7, -.5, 3.3, 1.0);
    // подножки
    for (const sy of [-1, 1]) { c.fillStyle = '#1f2022'; rr(c, -.86, Math.min(sy * .58, sy * .82), 1.44, .24, .03); c.fill(); c.fillStyle = A.chrome(c, 0, sy * .8, 0, sy * .83); c.fillRect(-.86, sy * .81 - .008, 1.44, .016); c.strokeStyle = 'rgba(255,255,255,.08)'; c.lineWidth = .01; for (let x = -.8; x < .55; x += .1) { c.beginPath(); c.moveTo(x, sy * .61); c.lineTo(x, sy * .79); c.stroke(); } }
    // крылья: у «Форда» они чёрные, не в цвет кузова (если панель не перекрашена)
    const fender = (id, front, sy) => {
      const xc = front ? wx : -wx, dir = front ? 1 : -1, xa = front ? .5 : -.8, xb = front ? 1.93 : -1.9;
      const path = () => { c.beginPath(); c.moveTo(xa, sy * .58); c.lineTo(xa, sy * .83); c.quadraticCurveTo(xc - dir * .2, sy * .87, xc + dir * .2, sy * .85); c.quadraticCurveTo(xb, sy * .82, xb, sy * .7); c.quadraticCurveTo(xb - dir * .04, sy * .58, xc + dir * .3, sy * .57); c.quadraticCurveTo(xc - dir * .4, sy * .56, xa, sy * .58); c.closePath(); };
      const p = A.pan(car, id); if (p && p.off) { c.strokeStyle = 'rgba(160,165,170,.55)'; c.lineWidth = .02; c.beginPath(); c.moveTo(xc - .3, sy * .58); c.lineTo(xc + .3, sy * .58); c.stroke(); return; }
      path(); c.fillStyle = A.paint(c, (p && p.color) || blackF, Math.min(sy * .56, sy * .87), Math.max(sy * .56, sy * .87), p); c.fill(); c.strokeStyle = 'rgba(0,0,0,.6)'; c.lineWidth = .02; c.stroke();
      A.wear(c, p, path, [Math.min(xa, xb), Math.min(sy * .56, sy * .87), Math.max(xa, xb), Math.max(sy * .56, sy * .87)], rnd);
      c.fillStyle = 'rgba(255,255,255,.18)'; c.beginPath(); c.ellipse(xc, sy * .72, .45, .025, 0, 0, 7); c.fill();
      if (!front && sy < 0) A.lamp(c, car, 'tl_rl', -1.72, sy * .75, .055, 1); if (!front && sy > 0) A.lamp(c, car, 'tl_rr', -1.72, sy * .75, .045, 1);
    };
    for (const sy of [-1, 1]) { fender(sy < 0 ? 'fl' : 'fr', true, sy); fender(sy < 0 ? 'rl' : 'rr', false, sy); }
    // кабина: корпус в цвет
    const cab = () => { rr(c, -1.5, -.6, 2.08, 1.2, .14); };
    cab(); c.fillStyle = A.paint(c, col, -.6, .6); c.fill(); c.strokeStyle = shade(col, -.55); c.lineWidth = .025; c.stroke();
    // двери (тудор: по одной с борта)
    for (const sy of [-1, 1]) {
      const id = sy < 0 ? 'dfl' : 'dfr', path = () => { rr(c, -.34, Math.min(sy * .5, sy * .6), .76, .1, .02); };
      if (!A.panel(c, car, id, path, [-.34, Math.min(sy * .5, sy * .6), .42, Math.max(sy * .5, sy * .6)], rnd)) { path(); c.fillStyle = '#101113'; c.fill(); if (!A.gone(car, 'interior')) A.seat(c, .05, sy * .52, .4, .1, ic); }
      else { c.fillStyle = A.chrome(c, 0, 0, .1, 0); c.fillRect(-.26, sy * .55 - .01, .09, .02); }
    }
    // крыша с тканевой вставкой
    const roofP = () => { rr(c, -1.1, -.5, 1.52, 1.0, .12); };
    if (!A.panel(c, car, 'roof', roofP, [-1.1, -.5, .42, .5], rnd)) { roofP(); c.fillStyle = '#101113'; c.fill(); if (!A.gone(car, 'interior')) { A.seat(c, .05, 0, .38, .86, ic); A.seat(c, -.72, 0, .38, .86, ic); } c.strokeStyle = '#0c0c0d'; c.lineWidth = .03; c.beginPath(); c.arc(.32, -.25, .11, 0, 7); c.stroke(); }
    else { c.fillStyle = '#1b1b1c'; rr(c, -.92, -.34, 1.16, .68, .08); c.fill(); c.strokeStyle = 'rgba(255,255,255,.06)'; c.lineWidth = .01; for (let x = -.88; x < .22; x += .06) { c.beginPath(); c.moveTo(x, -.32); c.lineTo(x, .32); c.stroke(); } }
    // лобовое стекло стоит вертикально — сверху видна только рамка и козырёк
    c.fillStyle = shade(col, -.25); c.fillRect(.42, -.55, .1, 1.1); c.fillStyle = GLASS; c.fillRect(.53, -.5, .04, 1.0); c.fillStyle = A.chrome(c, .57, 0, .6, 0); c.fillRect(.57, -.52, .02, 1.04);
    // задняя панель и запаска
    const backP = () => { rr(c, -1.5, -.56, .38, 1.12, .12); };
    if (!A.panel(c, car, 'trunk', backP, [-1.5, -.56, -1.12, .56], rnd)) { backP(); c.fillStyle = '#101113'; c.fill(); if (!A.gone(car, 'interior')) A.seat(c, -1.28, 0, .18, .9, shade(ic, -.15)); if (!A.gone(car, 'fuel')) { c.fillStyle = '#5c6166'; rr(c, -1.46, -.4, .1, .3, .02); c.fill(); } }
    c.fillStyle = '#141516'; rr(c, -1.68, -.36, .17, .72, .06); c.fill(); c.fillStyle = A.chrome(c, -1.66, 0, -1.56, 0); c.beginPath(); c.ellipse(-1.6, 0, .035, .12, 0, 0, 7); c.fill();
    // капот: две половины на центральной петле, жалюзи по бокам
    const hoodP = () => { rr(c, .6, -.34, 1.02, .68, .05); };
    const half = sy => () => { c.beginPath(); c.rect(.6, sy < 0 ? -.34 : 0, 1.02, .34); };
    c.fillStyle = shade(col, -.2); c.fillRect(.5, -.34, .12, .68);   // торпедо/кожух бака
    if (A.off(car, 'hood')) { hoodP(); c.fillStyle = BAY; c.fill(); if (!A.gone(car, 'fuel')) { c.fillStyle = '#6a6f74'; rr(c, .58, -.3, .14, .6, .03); c.fill(); } A.engine(c, car, 1.1, 0, .66, .24, 'ford'); A.battery(c, car, .78, .25); }
    else if (o.hood) {   // «бабочка»: левая половина откинута на правую
      c.fillStyle = BAY; rr(c, .6, -.34, 1.02, .34, .03); c.fill(); A.engine(c, car, 1.1, -.02, .66, .24, 'ford');
      A.panel(c, car, 'hood', half(1), [.6, 0, 1.62, .34], rnd); c.save(); c.translate(0, .02); A.panel(c, car, 'hood', half(1), [.6, 0, 1.62, .34], U.mk(car.seed + 3)); c.restore(); c.fillStyle = 'rgba(0,0,0,.25)'; c.fillRect(.6, .2, 1.02, .16);
    } else { A.panel(c, car, 'hood', hoodP, [.6, -.34, 1.62, .34], rnd); c.fillStyle = A.chrome(c, 0, -.015, 0, .015); c.fillRect(.6, -.012, 1.02, .024); c.fillStyle = 'rgba(0,0,0,.45)'; for (const sy of [-1, 1]) for (let k = 0; k < 7; k++) c.fillRect(.68 + k * .06, sy * .27 - .035, .02, .07); }
    // облицовка радиатора с термометром на крышке
    c.fillStyle = A.chrome(c, 1.6, -.32, 1.78, .32); rr(c, 1.6, -.33, .18, .66, .07); c.fill(); if (!A.gone(car, 'cool')) { c.fillStyle = '#25282b'; rr(c, 1.63, -.27, .12, .54, .04); c.fill(); } else { c.fillStyle = '#0d0e10'; rr(c, 1.63, -.27, .12, .54, .04); c.fill(); }
    c.fillStyle = A.chrome(c, 1.64, -.05, 1.72, .05); c.beginPath(); c.arc(1.68, 0, .045, 0, 7); c.fill();
    // фары на поперечине
    c.strokeStyle = A.chrome(c, 0, -.5, 0, .5); c.lineWidth = .025; c.beginPath(); c.moveTo(1.76, -.48); c.lineTo(1.76, .48); c.stroke();
    for (const sy of [-1, 1]) A.lamp(c, car, sy < 0 ? 'hl_fl' : 'hl_fr', 1.76, sy * .48, .12);
    // бамперы: спереди два хромированных прутка, сзади раздельные клыки
    if (!A.off(car, 'fbump')) { c.fillStyle = A.chrome(c, 0, -.02, 0, .02); for (const x of [1.87, 1.93]) rr(c, x - .015, -.78, .03, 1.56, .015), c.fill(); for (const sy of [-1, 1]) { c.fillStyle = '#9aa0a5'; c.fillRect(1.84, sy * .5 - .02, .1, .04); } } else { c.fillStyle = '#3a3d40'; for (const sy of [-1, 1]) c.fillRect(1.8, sy * .5 - .02, .08, .04); }
    if (!A.off(car, 'rbump')) for (const sy of [-1, 1]) { c.fillStyle = A.chrome(c, 0, sy * .3, 0, sy * .75); rr(c, -1.94, Math.min(sy * .3, sy * .76), .04, .46, .02); c.fill(); } else { c.fillStyle = '#3a3d40'; for (const sy of [-1, 1]) c.fillRect(-1.9, sy * .5 - .02, .1, .04); }
    if (car.rust) for (const sy of [-1, 1]) { const a = U.clamp((car.rust.sills.r - 15) / 70, 0, .8); if (a > 0) for (let k = 0; k < 4; k++) { c.fillStyle = 'rgba(' + (120 + rnd() * 30 | 0) + ',62,22,' + a + ')'; c.beginPath(); c.ellipse(-1.2 + rnd() * 1.4, sy * .58, .07 + rnd() * .06, .03, 0, 0, 7); c.fill(); } }
    A.dirt(c, car, cab, o);
    c.restore();
  }

  // =====================================================================
  // Trailmark C7: открытая ванна кузова, плоский капот на защёлках, решётка с круглыми фарами,
  // плоские крылья с расширителями, мягкий верх с дугами, запаска на задней двери
  // =====================================================================
  function jeep(c, car, o) {
    const m = D.models[car.model], hl = m.L / 2, hw = m.W / 2, rnd = U.mk(car.seed), col = car.color, ic = A.intCol(car), wx = 1.19, ty = .66, wheelsOff = A.gone(car, 'wheels');
    const outline = () => { rr(c, -hl + .05, -hw + .03, 2 * hl - .1, 2 * hw - .06, .12); };
    c.save(); c.lineJoin = 'round';
    A.shadow(c, o, outline);
    for (const sx of [wx, -wx]) for (const sy of [-1, 1]) { if (wheelsOff) A.stand(c, sx, sy * ty, sy); else A.tire(c, sx, sy * ty, .74, .26); }
    // ванна кузова
    const tub = () => { rr(c, -1.86, -.71, 2.32, 1.42, .1); };
    tub(); c.fillStyle = A.paint(c, col, -.71, .71); c.fill(); c.strokeStyle = shade(col, -.55); c.lineWidth = .03; c.stroke();
    // задние расширители арок
    for (const sy of [-1, 1]) { const id = sy < 0 ? 'rl' : 'rr', path = () => { c.beginPath(); c.moveTo(-.72, sy * .7); c.quadraticCurveTo(-1.2, sy * .86, -1.66, sy * .7); c.closePath(); };
      if (!A.panel(c, car, id, path, [-1.66, Math.min(sy * .7, sy * .86), -.72, Math.max(sy * .7, sy * .86)], rnd)) { A.bay(c, -1.6, Math.min(sy * .5, sy * .7), -.78, Math.max(sy * .5, sy * .7), .08); if (!wheelsOff) A.tire(c, -wx, sy * .6, .7, .24); } }
    // двери (полудвери мягкого верха)
    for (const sy of [-1, 1]) { const id = sy < 0 ? 'dfl' : 'dfr', path = () => { rr(c, -.3, Math.min(sy * .6, sy * .71), .7, .11, .02); };
      if (!A.panel(c, car, id, path, [-.3, Math.min(sy * .6, sy * .71), .4, Math.max(sy * .6, sy * .71)], rnd)) { path(); c.fillStyle = '#121315'; c.fill(); } }
    // мягкий верх (крыша) или открытый салон
    const topP = () => { rr(c, -1.8, -.66, 2.2, 1.32, .08); };
    const topOn = !A.off(car, 'roof');
    if (!topOn || o.flat === 2) {
      c.fillStyle = '#1a1b1d'; rr(c, -1.78, -.62, 2.16, 1.24, .06); c.fill();
      if (!A.gone(car, 'interior')) { for (const sy of [-1, 1]) A.seat(c, 0, sy * .3, .42, .38, ic); A.seat(c, -1.15, 0, .38, 1.06, ic); }
      c.strokeStyle = '#0c0c0d'; c.lineWidth = .06; c.beginPath(); c.moveTo(-.55, -.66); c.lineTo(-.55, .66); c.stroke();   // дуга
      c.strokeStyle = '#0c0c0d'; c.lineWidth = .03; c.beginPath(); c.arc(.25, -.3, .11, 0, 7); c.stroke(); c.fillStyle = '#26282b'; c.fillRect(.34, -.62, .06, 1.24);
    } else {
      const p = A.pan(car, 'roof'), cv = (p && p.color) || ['#232426', '#8a7a5a', '#d6d1c4'][(car.seed >>> 5) % 3];   // мягкий верх: чёрный, бежевый или белый
      topP(); c.fillStyle = A.paint(c, cv, -.66, .66, p); c.fill(); c.strokeStyle = 'rgba(0,0,0,.5)'; c.lineWidth = .02; c.stroke();
      c.strokeStyle = 'rgba(255,255,255,.08)'; c.lineWidth = .025; for (const x of [-1.4, -.85, -.3, .15]) { c.beginPath(); c.moveTo(x, -.64); c.quadraticCurveTo(x + .03, 0, x, .64); c.stroke(); }
      A.wear(c, p, topP, [-1.8, -.66, .4, .66], rnd);
      c.fillStyle = 'rgba(40,55,65,.55)'; rr(c, -1.78, -.4, .12, .8, .03); c.fill();   // заднее окно-плёнка
    }
    // рамка лобового стекла
    c.fillStyle = shade(col, -.18); c.fillRect(.38, -.7, .1, 1.4); c.fillStyle = GLASS; c.fillRect(.48, -.64, .05, 1.28);
    // передние крылья: плоские полки над колёсами
    for (const sy of [-1, 1]) { const id = sy < 0 ? 'fl' : 'fr', path = () => { c.beginPath(); c.moveTo(.5, sy * .56); c.lineTo(.5, sy * .74); c.quadraticCurveTo(wx, sy * .87, 1.72, sy * .76); c.lineTo(1.72, sy * .56); c.closePath(); };
      if (!A.panel(c, car, id, path, [.5, Math.min(sy * .56, sy * .87), 1.72, Math.max(sy * .56, sy * .87)], rnd)) { A.bay(c, .62, Math.min(sy * .54, sy * .8), 1.7, Math.max(sy * .54, sy * .8), .05); if (!wheelsOff) A.tire(c, wx, sy * ty, .74, .26); else A.stand(c, wx, sy * ty, sy); }
      else { c.fillStyle = 'rgba(0,0,0,.25)'; c.fillRect(.55, sy * .6 - .012, 1.1, .024); }
    }
    // капот на защёлках
    const hoodP = () => { rr(c, .5, -.56, 1.24, 1.12, .04); };
    if (A.off(car, 'hood') || o.hood) {
      hoodP(); c.fillStyle = BAY; c.fill(); A.engine(c, car, 1.05, 0, .72, .3, 'i6'); A.radiator(c, car, 1.66, -.4, .4); A.battery(c, car, .7, -.38);
      if (o.hood && !A.off(car, 'hood')) { c.save(); c.translate(.5, 0); c.scale(.22, 1); c.translate(-.5, 0); A.panel(c, car, 'hood', hoodP, [.5, -.56, 1.74, .56], U.mk(car.seed + 5)); c.restore(); }
    } else { A.panel(c, car, 'hood', hoodP, [.5, -.56, 1.74, .56], rnd); c.fillStyle = '#121314'; for (const sy of [-1, 1]) rr(c, 1.0, sy * .55 - .04, .12, .08, .02), c.fill(); c.strokeStyle = 'rgba(0,0,0,.25)'; c.lineWidth = .015; c.beginPath(); c.moveTo(.6, -.3); c.lineTo(1.65, -.3); c.moveTo(.6, .3); c.lineTo(1.65, .3); c.stroke(); }
    // решётка с прорезями и круглые фары
    c.fillStyle = shade(col, -.12); rr(c, 1.72, -.6, .12, 1.2, .03); c.fill(); c.fillStyle = '#0f1011'; for (let k = -3; k <= 3; k++) c.fillRect(1.76, k * .07 - .02, .06, .04);
    for (const sy of [-1, 1]) A.lamp(c, car, sy < 0 ? 'hl_fl' : 'hl_fr', 1.79, sy * .44, .09);
    // задняя дверь с запаской, фонари
    const gateP = () => { rr(c, -1.92, -.62, .1, 1.24, .02); };
    if (!A.panel(c, car, 'trunk', gateP, [-1.92, -.62, -1.82, .62], rnd)) { gateP(); c.fillStyle = '#101113'; c.fill(); }
    else { c.fillStyle = '#141516'; rr(c, -1.97, .06, .16, .52, .06); c.fill(); c.fillStyle = '#6d7277'; c.beginPath(); c.ellipse(-1.89, .32, .03, .1, 0, 0, 7); c.fill(); }
    for (const sy of [-1, 1]) A.lamp(c, car, sy < 0 ? 'tl_rl' : 'tl_rr', -1.86, sy * .64, .045, 1);
    // бамперы: стальная балка спереди с крюками, уголки сзади
    if (!A.off(car, 'fbump')) { c.fillStyle = '#1d1e20'; rr(c, 1.84, -.8, .1, 1.6, .02); c.fill(); c.fillStyle = '#5a5e62'; for (const sy of [-1, 1]) rr(c, 1.86, sy * .55 - .04, .08, .08, .02), c.fill(); } else { c.fillStyle = '#3a3d40'; for (const sy of [-1, 1]) c.fillRect(1.8, sy * .5 - .025, .1, .05); }
    if (!A.off(car, 'rbump')) for (const sy of [-1, 1]) { c.fillStyle = '#1d1e20'; rr(c, -1.96, Math.min(sy * .5, sy * .76), .08, .26, .02); c.fill(); }
    if (car.rust) for (const sy of [-1, 1]) { const a = U.clamp((car.rust.sills.r - 15) / 70, 0, .8); if (a > 0) for (let k = 0; k < 4; k++) { c.fillStyle = 'rgba(' + (120 + rnd() * 30 | 0) + ',62,22,' + a + ')'; c.beginPath(); c.ellipse(-1.5 + rnd() * 1.8, sy * .69, .08 + rnd() * .06, .03, 0, 0, 7); c.fill(); } }
    A.dirt(c, car, tub, o);
    c.restore();
  }

  // ---------- основной рисовальщик кузовов (render.js): что под снятой панелью ----------
  A.kind = m => /V8/.test(m.eng) ? 'v8' : /I6|I5/.test(m.eng) ? 'i6' : /оппозит/.test(m.eng) ? 'flat4' : 'i4';
  R.underPanel = function (c, car, id, q, g) {
    const m = D.models[car.model], x0 = q[0], y0 = q[1], x1 = q[2], y1 = q[3], w = x1 - x0, h = y1 - y0, sy = (y0 + y1) / 2 < 0 ? -1 : 1, ic = A.intCol(car);
    if (id === 'fbump' || id === 'rbump') { c.fillStyle = '#3a3d40'; const x = id === 'fbump' ? x1 - .1 : x0; for (const s2 of [-1, 1]) c.fillRect(x, s2 * (g.hw - .45) - .025, .1, .05); return; }
    c.fillStyle = BAY; c.fillRect(x0, y0, w, h); c.strokeStyle = 'rgba(255,255,255,.1)'; c.lineWidth = .015; c.strokeRect(x0 + .01, y0 + .01, w - .02, h - .02);
    if (id === 'hood') {
      const rear = m.layout === 'RR' || m.layout === 'MR';
      if (!rear) { A.engine(c, car, x0 + w * .45, 0, w * .55, Math.min(h * .75, .7), A.kind(m)); A.radiator(c, car, x1 - .06, y0 + .08, y1 - .08); A.battery(c, car, x0 + .2, y0 + .18); }
      else A.spare(c, x0 + w * .55, 0, Math.min(w * .6, .55), Math.min(h * .7, .55));
    } else if (id === 'trunk') {
      if (m.layout === 'MR' || m.layout === 'RR') A.engine(c, car, x0 + w * .5, 0, w * .6, Math.min(h * .7, .6), A.kind(m));
      else { if (w > .5) A.spare(c, x0 + w * .5, 0, Math.min(w * .7, .6), Math.min(h * .55, .55)); c.strokeStyle = 'rgba(255,255,255,.06)'; c.lineWidth = .02; c.beginPath(); c.moveTo(x0 + .05, 0); c.lineTo(x1 - .05, 0); c.stroke(); }
    } else if (/^[fr][lr]$/.test(id)) {
      const xc = id[0] === 'f' ? g.L * .31 : -g.L * .31, ty = sy * (g.hw - .22);
      if (!A.gone(car, 'wheels')) A.tire(c, xc, ty, .66, .22); else A.stand(c, xc, ty, sy);
      c.fillStyle = '#7c8186'; c.fillRect(xc - .05, sy * (g.hw - .42) - .04, .1, .08);   // стойка подвески
      c.strokeStyle = 'rgba(160,165,170,.45)'; c.lineWidth = .015; c.beginPath(); c.moveTo(x0 + .05, sy * (g.hw * .62)); c.lineTo(x1 - .05, sy * (g.hw * .62)); c.stroke();
    } else if (/^d/.test(id)) {
      if (!A.gone(car, 'interior')) A.seat(c, (x0 + x1) / 2, (y0 + y1) / 2 + sy * h * .15, w * .6, h * .55, ic);
      c.fillStyle = '#6d7277'; c.fillRect(x1 - .06, (y0 + y1) / 2 - .03, .04, .06);   // петли
    }
  };

  const before = R.drawCarTopOld;
  R.drawCarTopOld = function (c, car, o) {
    const m = D.models[car.model]; o = o || {};
    if (m && m.body === 'bug') return bug(c, car, o);
    if (m && m.body === 'prewar') return prewar(c, car, o);
    if (m && m.body === 'jeep') return jeep(c, car, o);
    return before(c, car, o);
  };
})(globalThis.WW);
