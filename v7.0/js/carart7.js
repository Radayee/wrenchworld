// WRENCHWORLD v7.0 — машины сверху, новый движок.
// Каждая модель описана спекой (cars7.js): контур в плане, где кончается капот, где стоит лобовое, ширина крыши и пояса,
// фары, решётка, фонари, бамперы и свои приметы. По спеке строятся настоящие панели (крылья, двери, капот, крышка багажника,
// крыша, бамперы), каждая со своим цветом, вмятинами, выгоревшей краской и ржавчиной — так же, как Жук и Model A в 5.18.
// Снятая панель открывает то, что под ней. Готовая картинка машины кэшируется, поэтому улица с потоком не тормозит.
(function (WW) {
  const U = WW.U, D = WW.D, R = WW.R, A = R.art, shade = R.shade, rr = A.rr;
  const SP = R.spec7 = R.spec7 || {};
  const GLASS = '#1a2630', BAY = '#1c1e21';
  const P7 = R.p7 = {};
  // ---------- геометрия модели (не зависит от экземпляра) ----------
  const GEO = {};
  const pw = (v, n) => Math.pow(Math.max(0, v), n);
  function geom(m, s) {
    const key = m.id; if (GEO[key]) return GEO[key];
    const L = m.L, W = m.W, hl = L / 2, hw = W / 2, X = f => hl - f * L;
    const sepF = s.bf !== 'body', sepR = s.br !== 'body';
    const fbD = s.fb != null ? s.fb : .16, rbD = s.rb != null ? s.rb : .16;
    const xf0 = sepF ? hl - fbD + .05 : hl, xr0 = sepR ? -hl + rbD - .05 : -hl;   // концы кузова без отдельных бамперов
    const xc = (xf0 + xr0) / 2, half = (xf0 - xr0) / 2;
    const nf = s.nf || 9, nr = s.nr || 9, tf = s.tf || 0, tr = s.tr || 0, wa = s.waist || 0, uw = s.uw == null ? 0 : s.uw, flares = s.flares || [];
    const box = s.cf != null, cf = s.cf, cr = s.cr != null ? s.cr : s.cf;
    const e = x => {
      const u = U.clamp((x - xc) / half, -1, 1);
      let b;
      if (box) {   // кирпич: прямые борта, прямой нос и корма, маленькие скругления углов
        let y = hw; const xa = xf0 - cf, xb = xr0 + cr;
        if (x > xa) { const d = Math.min(cf, x - xa); y = hw - cf + Math.sqrt(Math.max(0, cf * cf - d * d)); }
        if (x < xb) { const d = Math.min(cr, xb - x); y = hw - cr + Math.sqrt(Math.max(0, cr * cr - d * d)); }
        b = y / hw;
      } else { const au = Math.abs(u); b = Math.pow(Math.max(0, 1 - Math.pow(au, u >= 0 ? nf : nr)), 1 / (u >= 0 ? nf : nr)); }
      if (u > .3 && tf) b *= 1 - tf * pw((u - .3) / .7, 1.6);
      if (u < -.3 && tr) b *= 1 - tr * pw((-u - .3) / .7, 1.6);
      if (wa) b *= 1 - wa * Math.exp(-Math.pow((u - uw) / .32, 2));
      let y = hw * b; for (const f of flares) y += f[1] * Math.exp(-Math.pow((x - f[0]) / (f[2] || .45), 2)) * Math.min(1, b * 3);
      return y;
    };
    const N = 64, top = [];
    for (let i = 0; i <= N; i++) { const t = Math.PI * i / N, x = xc + half * Math.cos(t); top.push([x, -e(x)]); }
    const outlinePts = top.concat(top.slice().reverse().map(p => [p[0], -p[1]]));
    const g = { L, W, hl, hw, X, e, xf0, xr0, sepF, sepR, fbD, rbD, outlinePts, box };
    g.limF = sepF ? hl - Math.min(fbD - .02, s.bt || .12) - .004 : hl; g.limR = sepR ? -hl + Math.min(rbD - .02, s.bt || .12) + .004 : -hl;
    // где кончается кузов спереди/сзади на заданной полуширине — по этой кромке стоят фары, решётка и фонари
    const FX = {}, RX = {};
    g.frontX = ya => { const k = Math.round(ya * 200); if (FX[k] != null) return FX[k]; let x = xf0; while (x > xc && e(x) < ya) x -= .003; return FX[k] = x; };
    g.rearX = ya => { const k = Math.round(ya * 200); if (RX[k] != null) return RX[k]; let x = xr0; while (x < xc && e(x) < ya) x += .003; return RX[k] = x; };
    g.cowl = X(s.cowl); g.ws1 = X(s.ws); g.roofR = X(s.roof); g.back = X(s.back != null ? s.back : s.roof + .05);
    g.sh = s.sh != null ? s.sh : .17; g.dsh = s.dsh != null ? s.dsh : g.sh;
    g.belt = (s.belt || .84) * hw; g.rw = (s.rw || .68) * hw; g.rwR = (s.rwR || s.rw || .68) * hw;
    g.hf = hl - (s.hf != null ? s.hf : (sepF ? fbD + .07 : .22));   // передний край капота
    g.tb = -hl + (s.tb != null ? s.tb : (sepR ? rbD + .04 : .18));   // задний край крышки багажника
    g.dF = g.cowl - (s.dFo != null ? s.dFo : .04);
    g.four = !!s.four; g.dM = s.dM != null ? X(s.dM) : null; g.dR = X(s.dR);
    g.fa = hl - (s.fa != null ? s.fa : L * .2); g.ra = g.fa - (s.wb || L * .58);
    g.tw = s.tw || .2; g.tl = s.tl || .64; g.tp = s.tp || 0;   // ширина и длина шины, насколько торчит из-под кузова
    return GEO[key] = g;
  }
  P7.geom = geom;
  const poly = (c, pts) => { c.beginPath(); c.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) c.lineTo(pts[i][0], pts[i][1]); c.closePath(); };
  const boxOf = pts => { let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const p of pts) { if (p[0] < x0) x0 = p[0]; if (p[0] > x1) x1 = p[0]; if (p[1] < y0) y0 = p[1]; if (p[1] > y1) y1 = p[1]; } return [x0, y0, x1, y1]; };
  // кусок контура между x0 и x1 по одной стороне (sy) — от x0 к x1
  const edgeRun = (g, x0, x1, sy, n) => { const out = []; n = n || 14; for (let i = 0; i <= n; i++) { const x = x0 + (x1 - x0) * i / n; out.push([x, sy * g.e(x)]); } return out; };
  const seamRun = (g, x0, x1, f, n) => { const out = []; n = n || 10; for (let i = 0; i <= n; i++) { const x = x0 + (x1 - x0) * i / n; out.push([x, f(x)]); } return out; };
  // ---------- панели ----------
  function panelsOf(g, s, car) {
    const P = {}, e = g.e, sh = g.sh, dsh = g.dsh;
    const hoodSeam = x => Math.max(.12, Math.min(e(x) - sh, (s.hoodW || .8) * g.hw + (x - g.cowl) * (s.hoodT || 0)));
    const deckSeam = x => Math.max(.12, Math.min(e(x) - dsh, (s.deckW || .8) * g.hw));
    g.hoodSeam = hoodSeam; g.deckSeam = deckSeam;
    const fEnd = g.sepF ? g.xf0 : g.hl - (s.fb != null ? s.fb : .16), rEnd = g.sepR ? g.xr0 : -g.hl + (s.rb != null ? s.rb : .16);
    g.fEnd = fEnd; g.rEnd = rEnd;
    // капот: от лобового до переднего края, края по линии крыльев, передний край — дугой
    const hp = []; const arcF = s.hoodArc != null ? s.hoodArc : .06;
    for (const p of seamRun(g, g.cowl - .02, g.hf, x => -hoodSeam(x))) hp.push(p);
    for (let i = 1; i < 8; i++) { const t = i / 8, y = -hoodSeam(g.hf) + 2 * hoodSeam(g.hf) * t; hp.push([g.hf + arcF * (1 - Math.pow(2 * t - 1, 2)), y]); }
    for (const p of seamRun(g, g.hf, g.cowl - .02, x => hoodSeam(x))) hp.push(p);
    P.hood = hp;
    // крылья: от передней двери до бампера, внутренняя кромка — шов капота
    for (const sy of [-1, 1]) {
      const pts = edgeRun(g, g.dF, fEnd, sy, 16).concat(seamRun(g, fEnd, g.dF, x => sy * (x > g.hf ? Math.min(hoodSeam(g.hf), e(x) - .03) : x < g.cowl ? Math.min(g.belt, e(x) - .04) : hoodSeam(x)), 12));
      P[sy < 0 ? 'fl' : 'fr'] = pts;
    }
    // двери
    const beltAt = x => Math.min(g.belt, e(x) - .035);
    const door = (x0, x1, sy) => edgeRun(g, x0, x1, sy, 10).concat(seamRun(g, x1, x0, x => sy * beltAt(x), 6));
    if (g.four && g.dM != null) { for (const sy of [-1, 1]) { P[sy < 0 ? 'dfl' : 'dfr'] = door(g.dM, g.dF, sy); P[sy < 0 ? 'drl' : 'drr'] = door(g.dR, g.dM, sy); } }
    else for (const sy of [-1, 1]) P[sy < 0 ? 'dfl' : 'dfr'] = door(g.dR, g.dF, sy);
    // задние крылья: от задней двери до бампера, внутрь до пояса (у стойки) и до шва крышки (у багажника)
    for (const sy of [-1, 1]) {
      const inner = x => sy * (x > g.back ? beltAt(x) : x > g.tb ? deckSeam(x) : Math.min(deckSeam(g.tb), e(x) - .03));
      P[sy < 0 ? 'rl' : 'rr'] = edgeRun(g, rEnd, g.dR, sy, 14).concat(seamRun(g, g.dR, rEnd, inner, 14));
    }
    // крышка багажника (у хэтча и универсала — узкая полоса двери сзади)
    const tp = [], arcR = s.deckArc != null ? s.deckArc : .05;
    for (const p of seamRun(g, g.back, g.tb, x => -deckSeam(x))) tp.push(p);
    for (let i = 1; i < 8; i++) { const t = i / 8, y = -deckSeam(g.tb) + 2 * deckSeam(g.tb) * t; tp.push([g.tb - arcR * (1 - Math.pow(2 * t - 1, 2)), y]); }
    for (const p of seamRun(g, g.tb, g.back, x => deckSeam(x))) tp.push(p);
    P.trunk = tp;
    // бамперы в цвет кузова — это концы контура
    if (!g.sepF) { const pts = edgeRun(g, fEnd, g.hl, -1, 10).concat(edgeRun(g, g.hl, fEnd, 1, 10)); P.fbump = pts; }
    if (!g.sepR) { const pts = edgeRun(g, -g.hl, rEnd, -1, 10).concat(edgeRun(g, rEnd, -g.hl, 1, 10)); P.rbump = pts.reverse(); }
    return P;
  }
  // ---------- рисование ----------
  P7.metal = (car, id) => { const p = A.pan(car, id); return (p && p.color) || car.color; };
  function fillPanel(c, car, id, pts, rnd, sy) {
    const path = () => poly(c, pts), box = boxOf(pts);
    if (car.body && car.body[id]) { if (!A.panel(c, car, id, path, box, rnd, { lw: .022 })) return false; }
    else { path(); c.fillStyle = A.paint(c, car.color, box[1], box[3]); c.fill(); c.strokeStyle = 'rgba(0,0,0,.38)'; c.lineWidth = .02; c.stroke(); }
    if (/^([fr][lr]|d[fr][lr])$/.test(id)) { const sy = id.slice(-1) === 'l' ? -1 : 1, w = box[2] - box[0]; c.save(); path(); c.clip(); c.fillStyle = 'rgba(255,255,255,.13)'; c.beginPath(); c.ellipse((box[0] + box[2]) / 2, sy > 0 ? box[1] + (box[3] - box[1]) * .38 : box[3] - (box[3] - box[1]) * .38, w * .42, .022, 0, 0, 7); c.fill(); c.restore(); }
    return true;
  }
  // шина и колесо целиком (видно из-под кузова у внедорожников и при снятом крыле)
  function wheels(c, car, g, s) {
    const off = A.gone(car, 'wheels'), ty = g.hw - g.tw / 2 + g.tp - .02;
    for (const x of [g.fa, g.ra]) for (const sy of [-1, 1]) {
      if (off) { A.stand(c, x, sy * (g.hw + .02), sy); continue; }
      if (g.tp > 0 || s.wheelsShow) A.tire(c, x, sy * ty, g.tl, g.tw, s.rim);
    }
  }
  // что под снятой панелью / в открытом проёме
  function under(c, car, g, s, id, pts) {
    const m = D.models[car.model], box = boxOf(pts), ic = A.intCol(car);
    c.save(); poly(c, pts); c.fillStyle = BAY; c.fill(); c.clip();
    if (id === 'hood') {
      const rear = m.layout === 'RR' || m.layout === 'MR', cx = (box[0] + box[2]) / 2, len = box[2] - box[0], wid = box[3] - box[1];
      if (rear) { A.spare(c, cx, 0, Math.min(len * .6, .6), Math.min(wid * .6, .58)); if (!A.gone(car, 'fuel')) { c.fillStyle = '#5c6166'; rr(c, box[0] + .06, -wid * .3, len * .25, wid * .6, .04); c.fill(); } }
      else {
        const ek = s.eng || A.kind(m), el = Math.min(len * .55, ek === 'v8' || ek === 'i6' ? .95 : .7), ex = box[0] + .12 + el / 2 + (s.engX || 0);
        A.engine(c, car, ex, 0, el, Math.min(wid * .62, ek === 'v8' ? .72 : .5), ek);
        A.radiator(c, car, box[2] - .09, -wid * .36, wid * .36); A.battery(c, car, box[0] + len * .72, -wid * .32);
        if (!A.gone(car, 'fuel') && ek !== 'v8') { c.fillStyle = '#2b2d30'; c.beginPath(); c.ellipse(box[0] + len * .7, wid * .24, .13, .1, 0, 0, 7); c.fill(); c.strokeStyle = '#6d7277'; c.lineWidth = .015; c.stroke(); }
        c.fillStyle = '#7c8186'; for (const sy of [-1, 1]) { c.beginPath(); c.arc(g.fa + .04, sy * (g.hoodSeam(g.fa) - .07), .07, 0, 7); c.fill(); }   // чашки стоек
        c.fillStyle = '#c9b24a'; c.beginPath(); c.arc(box[0] + len * .3, wid * .3, .03, 0, 7); c.fill();   // бачок
      }
    } else if (id === 'trunk') {
      if (m.layout === 'MR' || m.layout === 'RR') A.engine(c, car, (box[0] + box[2]) / 2, 0, Math.min(box[2] - box[0], .7) * .8, Math.min(box[3] - box[1], .7) * .7, s.eng || A.kind(m));
      else { c.fillStyle = '#25272a'; poly(c, pts); c.fill(); if (box[2] - box[0] > .45) A.spare(c, (box[0] + box[2]) / 2 - .05, (box[3] - .2), Math.min(.6, box[2] - box[0] - .1), .3); c.strokeStyle = 'rgba(255,255,255,.07)'; c.lineWidth = .02; c.beginPath(); c.moveTo(box[0] + .05, 0); c.lineTo(box[2] - .05, 0); c.stroke(); }
    } else if (/^[fr][lr]$/.test(id)) {
      const xc = id[0] === 'f' ? g.fa : g.ra, sy = id[1] === 'l' ? -1 : 1;
      if (!A.gone(car, 'wheels')) A.tire(c, xc, sy * (g.hw - g.tw / 2 - .02), g.tl, g.tw); else A.stand(c, xc, sy * (g.hw - .12), sy);
      c.fillStyle = '#7c8186'; c.fillRect(xc - .05, sy * (g.hw - .38) - .04, .1, .08);
      c.strokeStyle = 'rgba(160,165,170,.4)'; c.lineWidth = .015; c.beginPath(); c.moveTo(box[0] + .05, sy * (g.hw - .42)); c.lineTo(box[2] - .05, sy * (g.hw - .42)); c.stroke();
    } else if (/^d/.test(id)) {
      if (!A.gone(car, 'interior')) A.seat(c, (box[0] + box[2]) / 2 - .05, (box[1] + box[3]) / 2, (box[2] - box[0]) * .5, (box[3] - box[1]) * 1.4, ic);
      c.fillStyle = '#6d7277'; c.fillRect(box[2] - .06, (box[1] + box[3]) / 2 - .03, .04, .06);
    } else if (/bump/.test(id)) { c.fillStyle = '#2e3134'; poly(c, pts); c.fill(); }
    c.restore();
  }
  // салон: сиденья, торпеда, руль (сквозь стекло — приглушённо, без крыши — как есть)
  function cabin(c, car, g, s, open) {
    if (A.gone(car, 'interior')) { c.fillStyle = '#121315'; rr(c, g.back + .05, -g.belt + .04, g.cowl - g.back - .1, 2 * g.belt - .08, .1); c.fill(); return; }
    const ic = A.intCol(car), x0 = g.cowl, sy0 = g.belt * .48, bench = s.bench;
    c.fillStyle = '#141517'; rr(c, g.back + .02, -g.belt + .03, g.cowl - g.back, 2 * g.belt - .06, .12); c.fill();
    c.fillStyle = shade(ic, -.45); rr(c, x0 - .32, -g.belt + .05, .3, 2 * g.belt - .1, .06); c.fill();   // торпеда
    const fx = x0 - (s.seatF || .95), rx = x0 - (s.seatR || 1.75);
    if (bench) A.seat(c, fx, 0, .44, 2 * g.belt - .2, ic); else for (const sy of [-1, 1]) A.seat(c, fx, sy * sy0, .46, g.belt * .74, ic);
    if (!s.two && rx > g.back + .25) A.seat(c, rx, 0, .42, 2 * g.belt - .18, ic);
    if (s.tunnel) { c.fillStyle = shade(ic, -.35); rr(c, rx + .2, -.07, fx - rx + .2, .14, .04); c.fill(); }
    // руль слева
    c.strokeStyle = '#0d0d0e'; c.lineWidth = .04; c.beginPath(); c.ellipse(x0 - .48, -sy0, .06, .19, 0, 0, 7); c.stroke();
    c.lineWidth = .025; c.beginPath(); c.moveTo(x0 - .48, -sy0 - .18); c.lineTo(x0 - .48, -sy0 + .18); c.stroke();
    if (open) { c.fillStyle = 'rgba(255,255,255,.06)'; rr(c, fx - .2, -sy0 - .18, .4, .14, .04); c.fill(); }
  }
  // остекление и крыша: кабина — часть кузова в цвет машины, стёкла в неё врезаны, стойки — кузов между стёклами
  function greenhouse(c, car, g, s, rnd) {
    const B = g.belt, rw = g.rw, rwR = g.rwR, ws1 = g.ws1, rf = g.roofR, cw = g.cowl, bk = g.back;
    const wb0 = s.wrapWs ? B - .02 : Math.min(B - .02, g.hoodSeam(cw) + .04), wbB = Math.min(B - .02, Math.max(rwR, g.deckSeam(bk) + (s.bkW || 0) + .04));
    const sg = s.sg != null ? g.X(s.sg) : rf - .05, sgR = Math.max(bk + .12, Math.min(sg, ws1 - .3));
    const aw = s.aw || .065, cpw = s.cpw || .09, gap = .028, sIn = .035, box = g.box;
    const p = A.pan(car, 'roof'), roofOff = !!(p && p.off), pilCol = P7.metal(car, 'roof'), blackTrim = s.pillar === 'black';
    const rcol = (p && p.color) || car.color2 || s.color2 || car.color;
    // край крыши/заднего стекла по длине (для верхней кромки боковых окон)
    const rE = x => x >= rf ? rwR + (rw - rwR) * (x - rf) / Math.max(.01, ws1 - rf) : rwR + (wbB - rwR) * (rf - x) / Math.max(.01, rf - bk);
    // кабина
    const cab = [[cw, -wb0], [cw - .16, -B], [bk + .1, -B], [bk, -wbB], [bk, wbB], [bk + .1, B], [cw - .16, B], [cw, wb0]];
    poly(c, cab); c.fillStyle = A.paint(c, pilCol, -B, B); c.fill(); c.strokeStyle = 'rgba(0,0,0,.42)'; c.lineWidth = .02; c.stroke();
    // стекло
    const glassFill = (x0, x1) => { const gr = c.createLinearGradient(x0, 0, x1, 0); gr.addColorStop(0, '#3a5060'); gr.addColorStop(.35, '#1b2731'); gr.addColorStop(1, '#141c23'); return gr; };
    const trim = s.chromeTrim ? '#cfd3d6' : blackTrim ? '#141517' : 'rgba(0,0,0,.6)';
    const glass = (pts, x0, x1) => { poly(c, pts); c.fillStyle = glassFill(x0, x1); c.fill(); c.strokeStyle = trim; c.lineWidth = s.chromeTrim ? .014 : blackTrim ? .022 : .01; c.stroke(); };
    // лобовое: трапеция между A-стойками, сверху упирается в крышу
    const wsP = [[cw - .01, -(wb0 - aw)], [ws1 + .005, -(rw - .012)], [ws1 + .005, rw - .012], [cw - .01, wb0 - aw]];
    glass(wsP, cw, ws1);
    c.fillStyle = 'rgba(255,255,255,.13)'; c.beginPath(); c.moveTo(cw - .02, -(wb0 - aw) * .6); c.lineTo(ws1 + .01, -(rw - .012) * .78); c.lineTo(ws1 + .01, -(rw - .012) * .42); c.lineTo(cw - .02, -(wb0 - aw) * .2); c.closePath(); c.fill();
    // заднее: трапеция между C-стойками
    const bw = Math.max(.22, wbB - cpw), bkP = [[rf - .005, -(rwR - .012)], [bk + .015, -bw], [bk + .015, bw], [rf - .005, rwR - .012]];
    glass(bkP, rf, bk);
    c.fillStyle = 'rgba(255,255,255,.08)'; c.beginPath(); c.moveTo(rf - .02, -(rwR - .02) * .7); c.lineTo(bk + .03, -bw * .7); c.lineTo(bk + .03, -bw * .3); c.lineTo(rf - .02, -(rwR - .02) * .35); c.closePath(); c.fill();
    // боковые окна: полоса между краем крыши и поясом, передняя кромка параллельна A-стойке
    for (const sy of [-1, 1]) {
      const yT = x => rE(x) + gap, yB = B - sIn, xF = ws1 - .02, xFB = cw - .17, xR = sgR + .02;
      if (yB - yT(xF) < .03) continue;
      const pts = [[xF, sy * yT(xF)], [xFB, sy * yB], [xR, sy * yB], [xR, sy * Math.min(yB - .02, yT(xR))]];
      if (xR < rf) pts.splice(3, 0, [rf, sy * yT(rf)]);
      const P = pts.slice(); if (xR < rf) { P.length = 0; P.push([xF, sy * yT(xF)], [xFB, sy * yB], [xR, sy * yB], [xR, sy * Math.min(yB - .02, yT(xR))], [rf, sy * yT(rf)]); }
      poly(c, P); c.fillStyle = glassFill(xF, xR); c.fill(); c.strokeStyle = trim; c.lineWidth = s.chromeTrim ? .012 : blackTrim ? .02 : .008; c.stroke();
      // B-стойка (и стойка между дверью и форточкой у универсалов)
      const bxs = []; if (s.bp !== 0) { const bx = s.bp != null ? g.X(s.bp) : (g.four && g.dM != null ? g.dM + .02 : null); if (bx != null && bx < xF - .15 && bx > xR + .15) bxs.push(bx); }
      for (const bx of bxs) { c.fillStyle = s.bpBlack || s.pillar === 'black' ? '#141517' : pilCol; c.fillRect(bx - .04, sy > 0 ? yT(bx) - .01 : -yB - .01, .08, yB - yT(bx) + .02); }
    }
    // крыша — панель между лобовым и задним стеклом, по краям водосток
    const r = s.rr != null ? s.rr : box ? .04 : .1;
    const roofP = () => { c.beginPath(); c.moveTo(rf + r, -rwR); c.lineTo(ws1 - r, -rw); c.quadraticCurveTo(ws1, -rw, ws1, -rw + r); c.lineTo(ws1, rw - r); c.quadraticCurveTo(ws1, rw, ws1 - r, rw); c.lineTo(rf + r, rwR); c.quadraticCurveTo(rf, rwR, rf, rwR - r); c.lineTo(rf, -rwR + r); c.quadraticCurveTo(rf, -rwR, rf + r, -rwR); c.closePath(); };
    const rbox = [rf, -Math.max(rw, rwR), ws1, Math.max(rw, rwR)];
    if (roofOff) {   // крышу сняли: виден салон
      c.save(); roofP(); c.fillStyle = '#121315'; c.fill(); c.clip(); cabin(c, car, g, s, 1); c.restore(); c.strokeStyle = 'rgba(160,165,170,.45)'; c.lineWidth = .015; roofP(); c.stroke(); return;
    }
    if (s.soft) {
      const cv = (p && p.color) || ['#232426', '#7a6a50', '#2b2c2f'][(car.seed >>> 5) % 3]; roofP(); c.fillStyle = A.paint(c, cv, rbox[1], rbox[3], p); c.fill(); c.strokeStyle = 'rgba(0,0,0,.5)'; c.lineWidth = .018; c.stroke();
      c.strokeStyle = 'rgba(255,255,255,.07)'; c.lineWidth = .018; for (let k = 1; k < 4; k++) { const x = rf + (ws1 - rf) * k / 4; c.beginPath(); c.moveTo(x, -rw + .03); c.lineTo(x, rw - .03); c.stroke(); }
      if (p) A.wear(c, p, roofP, rbox, rnd); return;
    }
    roofP(); c.fillStyle = A.paint(c, rcol, rbox[1], rbox[3], p); c.fill(); c.strokeStyle = s.chromeTrim ? 'rgba(220,224,226,.7)' : 'rgba(0,0,0,.45)'; c.lineWidth = .016; c.stroke();
    if (p) A.wear(c, p, roofP, rbox, rnd);
    c.fillStyle = 'rgba(255,255,255,.11)'; c.beginPath(); c.ellipse((rf + ws1) / 2, -rw * .4, (ws1 - rf) * .38, .045, 0, 0, 7); c.fill();
    // винил, люк, T-top, тарга, багажник на крыше
    const vinyl = s.vinyl === 0 ? false : car.vinyl != null ? car.vinyl : (car.vinyl = !!s.vinyl && (s.vinyl === 2 || (car.year < 1980 && rnd() < .45)));
    if (vinyl) { c.save(); roofP(); c.clip(); c.fillStyle = 'rgba(24,22,20,.86)'; c.fillRect(rf - .05, -rw - .1, (ws1 - rf) * (s.landau ? .55 : 1.2), 2 * rw + .2); c.strokeStyle = 'rgba(255,255,255,.06)'; c.lineWidth = .012; for (let k = -.6; k <= .6; k += .3) { c.beginPath(); c.moveTo(rf, k * rw); c.lineTo(ws1, k * rw); c.stroke(); } c.restore(); }
    if (s.ttop) { for (const sy of [-1, 1]) { const P = [[rf + .2, sy * .07], [ws1 - .08, sy * .07], [ws1 - .08, sy * (rw - .06)], [rf + .2, sy * (rwR - .06)]]; glass(P, ws1, rf); } c.fillStyle = pilCol; c.fillRect(rf + .2, -.07, ws1 - rf - .28, .14); }
    else if (s.targa) { c.fillStyle = '#1a1b1d'; rr(c, rf + .06, -rw + .04, ws1 - rf - .12, 2 * rw - .08, .04); c.fill(); }
    else if (s.sunroof === 1 || (s.sunroof !== 0 && (car.sunroof != null ? car.sunroof : (car.sunroof = car.year >= 1980 && rnd() < (s.sunroof || .15))))) { const L_ = Math.min(.55, (ws1 - rf) * .45); glass([[ws1 - .16, -.28], [ws1 - .16, .28], [ws1 - .16 - L_, .28], [ws1 - .16 - L_, -.28]], ws1, rf); }
    if (s.rack) { c.strokeStyle = s.rack === 2 ? '#c9ccce' : '#202123'; c.lineWidth = .04; for (const sy of [-1, 1]) { c.beginPath(); c.moveTo(rf + .1, sy * (rwR - .07)); c.lineTo(ws1 - .25, sy * (rw - .07)); c.stroke(); } c.lineWidth = .028; for (const x of [rf + .35, ws1 - .5]) { c.beginPath(); c.moveTo(x, -rw + .08); c.lineTo(x, rw - .08); c.stroke(); } }
    if (s.roofExtra) s.roofExtra(c, car, g, s, rnd);
  }
  // ---------- фары, решётка, фонари: сверху видна только полоса стекла на кромке носа и кормы ----------
  // полоса вдоль кромки кузова: front — нос или корма, y0..y1 — поперёк машины, dp — на сколько уходит внутрь
  function strip(g, front, y0, y1, dp, n) { n = n || 16; const out = [], inn = [], dir = front ? 1 : -1;
    const F = y => { const ya = Math.abs(y); return front ? Math.min(g.frontX(ya), g.limF) : Math.max(g.rearX(ya), g.limR); };
    for (let i = 0; i <= n; i++) { const y = y0 + (y1 - y0) * i / n, X = F(y), d = (F(y + .01) - F(y - .01)) / .02;   // наклон кромки
      let nx = dir, ny = -d * dir; const l = Math.hypot(nx, ny); nx /= l; ny /= l;   // наружу по нормали
      out.push([X + nx * .006, y + ny * .006]); inn.push([X - nx * dp, y - ny * dp]); }
    return out.concat(inn.reverse()); }
  P7.strip = strip;
  const HEAD = ['#fbf7e2', '#d6cfab'], TAIL = ['#d8392f', '#7a1713'];
  function lampStrip(c, g, front, y0, y1, dp, cols, bez) { const pts = strip(g, front, y0, y1, dp), cx = front ? g.frontX(Math.abs((y0 + y1) / 2)) : g.rearX(Math.abs((y0 + y1) / 2));
    poly(c, pts); c.fillStyle = bez || '#1d1e20'; c.fill();
    const lp = strip(g, front, y0 + Math.sign(y1 - y0) * .012, y1 - Math.sign(y1 - y0) * .012, dp - .016); const gr = c.createLinearGradient(cx, 0, cx - (front ? 1 : -1) * dp, 0); gr.addColorStop(0, cols[0]); gr.addColorStop(1, cols[1]);
    poly(c, lp); c.fillStyle = gr; c.fill(); c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = .008; c.beginPath(); for (let i = 0; i < lp.length / 2; i++) { const q = lp[i]; i ? c.lineTo(q[0] - (front ? .012 : -.012), q[1]) : c.moveTo(q[0] - (front ? .012 : -.012), q[1]); } c.stroke(); }
  // круглая фара сверху: стекло на кромке шириной с фару, блик кругом
  function lampRound(c, g, front, yc, w, dp, cols) { lampStrip(c, g, front, yc - w / 2, yc + w / 2, dp, cols); const X = front ? Math.min(g.frontX(Math.abs(yc)), g.limF) : Math.max(g.rearX(Math.abs(yc)), g.limR), dir = front ? 1 : -1;
    c.strokeStyle = 'rgba(0,0,0,.35)'; c.lineWidth = .01; c.beginPath(); c.ellipse(X - dir * dp * .45, yc, dp * .32, w * .34, 0, 0, 7); c.stroke(); }
  // аэро-фара: стекло на скруглённом углу, толщина по оси X (не тонкий серп), внутри проектор
  function aeroLamp(c, g, yi, yo, dp, sy) { const F = y => Math.min(g.frontX(Math.abs(y)), g.limF), n = 14;
    { const x0 = F(yi); while (Math.abs(yo - yi) > .12 && F(yo) < x0 - .2) yo -= sy * .01; }   // не заворачивать фару на бок
    const P = (ins, ix) => { const o = [], u = [];
      for (let i = 0; i <= n; i++) { const t = i / n, y = yi + (yo - yi) * t + (i === 0 ? sy * ins : i === n ? -sy * ins : 0), X = F(y);
        o.push([X - ix, y]); u.push([X - dp * (1 - .3 * t) + ins, y]); }
      return o.concat(u.reverse()); };
    poly(c, P(0, -.004)); c.fillStyle = '#202326'; c.fill();
    const cx = F((yi + yo) / 2); const gr = c.createLinearGradient(cx, 0, cx - dp, 0); gr.addColorStop(0, '#f6f3e4'); gr.addColorStop(1, '#a9b2b0');
    poly(c, P(.014, .012)); c.fillStyle = gr; c.fill();
    const ym = yi + (yo - yi) * .35, xm = F(ym) - dp * .5; c.fillStyle = '#fffbea'; c.strokeStyle = 'rgba(30,32,34,.55)'; c.lineWidth = .01;
    c.beginPath(); c.ellipse(xm, ym, dp * .26, dp * .26, 0, 0, 7); c.fill(); c.stroke();
    c.strokeStyle = 'rgba(255,255,255,.5)'; c.lineWidth = .008; c.beginPath(); const q = P(.014, .012); for (let i = 0; i <= n; i++) { const p = q[i]; i ? c.lineTo(p[0] - .01, p[1]) : c.moveTo(p[0] - .01, p[1]); } c.stroke(); }
  function headlamps(c, car, g, s) {
    const H = s.hl || { t: 'rect' }, hw = g.hw;
    for (const sy of [-1, 1]) {
      const id = sy < 0 ? 'hl_fl' : 'hl_fr', yc = sy * (H.y != null ? H.y * hw : hw - .3), X = g.frontX(Math.abs(yc));
      if (A.gone(car, id)) { A.lamp(c, car, id, X - .07, yc, .09); continue; }
      const w = H.h || (H.t === 'round' ? .2 : H.t === 'round2' || H.t === 'rect2' ? .17 : H.t === 'aero' ? .4 : .3), dp = H.d || (H.t === 'aero' ? .1 : .1);
      if (H.t === 'round') lampRound(c, g, true, yc, w, dp, HEAD);
      else if (H.t === 'round2') { lampRound(c, g, true, yc, w, dp, HEAD); lampRound(c, g, true, yc - sy * (H.gap || .2), w, dp, HEAD); }
      else if (H.t === 'rect') lampStrip(c, g, true, yc - w / 2, yc + w / 2, dp, HEAD);
      else if (H.t === 'rect2') { lampStrip(c, g, true, yc - w / 2, yc + w / 2, dp, HEAD); const y2 = yc - sy * (H.gap || .2); lampStrip(c, g, true, y2 - w / 2, y2 + w / 2, dp, HEAD); }
      else if (H.t === 'aero') aeroLamp(c, g, yc - sy * w / 2, sy * hw * .9, H.d || .15, sy);
      else if (H.t === 'popup') { const pw_ = H.h || .32, pd = H.w || .3, x1 = X - .05; c.strokeStyle = 'rgba(0,0,0,.42)'; c.lineWidth = .016; rr(c, x1 - pd, yc - pw_ / 2, pd, pw_, .03); c.stroke(); c.strokeStyle = 'rgba(255,255,255,.12)'; c.lineWidth = .01; rr(c, x1 - pd + .02, yc - pw_ / 2 + .02, pd - .04, pw_ - .04, .02); c.stroke(); }
      else if (H.t === 'cover') { const cw = H.h || .26, cd = H.w || .2, x0 = X - cd / 2 - .03; c.fillStyle = 'rgba(40,55,65,.7)'; c.beginPath(); c.ellipse(x0, yc, cd / 2, cw / 2, 0, 0, 7); c.fill(); c.fillStyle = '#efe8c4'; c.beginPath(); c.ellipse(x0 + .02, yc, cd / 3, cw / 3, 0, 0, 7); c.fill(); c.strokeStyle = 'rgba(255,255,255,.45)'; c.lineWidth = .014; c.beginPath(); c.ellipse(x0, yc, cd / 2, cw / 2, 0, 0, 7); c.stroke(); }
      if (H.sig) lampStrip(c, g, true, sy * (hw - .13), sy * hw * .985, .05, ['#f3b440', '#b97a18']);
    }
  }
  // решётка между фарами — тоже полоса на кромке
  function grille(c, car, g, s) {
    const G = s.gr; if (!G || G.t === 'none') return; const w = (G.w || .5) * g.hw, d = G.d || .07, X = g.frontX(0);
    const ch = G.chrome || G.t === 'egg' || G.t === 'cross';
    if (G.t === 'kidney') { for (const sy of [-1, 1]) { const y0 = sy * .03, y1 = sy * .17; const P = strip(g, true, Math.min(y0, y1), Math.max(y0, y1), .07); poly(c, P); c.fillStyle = A.chrome(c, X - .07, 0, X, 0); c.fill(); const Q = strip(g, true, Math.min(y0, y1) + .015, Math.max(y0, y1) - .015, .055); poly(c, Q); c.fillStyle = '#121314'; c.fill(); } }
    else if (G.t === 'upright') { c.fillStyle = A.chrome(c, X - .12, 0, X + .02, 0); rr(c, X - .13, -w, .14, 2 * w, .03); c.fill(); c.fillStyle = '#17181a'; for (let k = -w + .035; k < w - .02; k += .045) c.fillRect(X - .11, k, .1, .02);
      if (G.star) { const sx = X - .24; c.strokeStyle = A.chrome(c, sx - .05, -.05, sx + .05, .05); c.lineWidth = .016; c.beginPath(); c.arc(sx, 0, .05, 0, 7); c.stroke(); c.beginPath(); for (let a = 0; a < 3; a++) { const t = -Math.PI / 2 + a * 2.094; c.moveTo(sx, 0); c.lineTo(sx + Math.cos(t) * .05, Math.sin(t) * .05); } c.stroke(); } }
    else {
      const P = strip(g, true, -w, w, d); poly(c, P); c.fillStyle = ch ? A.chrome(c, X - d, 0, X, 0) : '#17181a'; c.fill();
      const Q = strip(g, true, -w + .015, w - .015, d - .016); poly(c, Q); c.fillStyle = '#0e0f10'; c.fill();
      c.strokeStyle = ch ? 'rgba(210,212,214,.7)' : 'rgba(255,255,255,.08)'; c.lineWidth = .01;
      if (G.t === 'egg' || G.t === 'cross') for (let k = -w + .05; k < w - .03; k += .055) { const xx = g.frontX(Math.abs(k)); c.beginPath(); c.moveTo(xx, k); c.lineTo(xx - d + .02, k); c.stroke(); }
      if (G.t === 'cross') { c.fillStyle = A.chrome(c, X - d, 0, X, 0); c.fillRect(X - d + .01, -.012, d - .01, .024); }
      if (G.t === 'split') { const sp = strip(g, true, -.06, .06, d + .02); poly(c, sp); c.fillStyle = P7.metal(car, 'hood'); c.fill(); }
    }
    if (G.badge) { c.fillStyle = A.chrome(c, X - .06, -.03, X, .03); c.beginPath(); c.arc(X - .035, 0, .028, 0, 7); c.fill(); }
  }
  function taillamps(c, car, g, s) {
    const T = s.tl7 || { t: 'block' }, hw = g.hw;
    for (const sy of [-1, 1]) {
      const id = sy < 0 ? 'tl_rl' : 'tl_rr', h = T.h || .36, yc = sy * (T.y != null ? T.y * hw : hw - h / 2 - .05), dp = Math.max(.09, T.w || .09);
      if (A.gone(car, id)) { A.lamp(c, car, id, g.rearX(Math.abs(yc)) + .06, yc, .07, 1); continue; }
      if (T.t === 'block') lampStrip(c, g, false, yc - h / 2, yc + h / 2, dp, TAIL);
      else if (T.t === 'wrap') { const yi = yc - sy * h / 2, yo = sy * hw * .95; lampStrip(c, g, false, Math.min(yi, yo), Math.max(yi, yo), dp, TAIL); }
      else if (T.t === 'round') lampRound(c, g, false, yc, .16, .07, TAIL);
      else if (T.t === 'round2') { lampRound(c, g, false, yc, .15, .065, TAIL); lampRound(c, g, false, yc - sy * (T.gap || .2), .15, .065, TAIL); }
      else if (T.t === 'vert') lampStrip(c, g, false, sy > 0 ? hw - .24 : -hw * .985, sy > 0 ? hw * .985 : -hw + .24, .13, TAIL);
    }
    if (T.t === 'bar') { const h = (T.h || .9) * hw; lampStrip(c, g, false, -h, h, T.w || .07, TAIL); c.strokeStyle = 'rgba(0,0,0,.35)'; c.lineWidth = .01; const X = g.rearX(0); c.beginPath(); c.moveTo(X + .01, -.18); c.lineTo(X + .07, -.18); c.moveTo(X + .01, .18); c.lineTo(X + .07, .18); c.stroke(); }
    if (T.bar) lampStrip(c, g, false, -hw * T.bar, hw * T.bar, .04, ['#9a2520', '#5a1210']);
  }
  // бамперы отдельными деталями: дуга по углам кузова, хром трубкой с бликом, резина, сталь
  function bumpers(c, car, g, s, rnd) {
    for (const end of ['f', 'r']) {
      const sep = end === 'f' ? g.sepF : g.sepR; if (!sep) continue; const id = end + 'bump', dir = end === 'f' ? 1 : -1;
      const d = end === 'f' ? g.fbD : g.rbD, k = (end === 'f' ? s.bf : s.br) || (car.year < 1974 ? 'chrome' : car.year < 1984 ? 'chrome5' : 'black');
      const bt = Math.min(d - .02, s.bt || (k === 'chrome' ? .1 : .12)), x1 = dir * g.hl, xe = dir > 0 ? g.xf0 : g.xr0, wrap = s.wrap != null ? s.wrap : .22, shift = (x1 - dir * bt / 2) - xe;
      if (A.off(car, id)) { c.fillStyle = '#3a3d40'; for (const sy of [-1, 1]) c.fillRect(Math.min(x1 - dir * d, x1 - dir * .02), sy * (g.hw - .45) - .025, d - .02, .05); continue; }
      // средняя линия бампера — контур носа (кормы) кузова, сдвинутый наружу: бампер повторяет форму машины
      const N = 22, side = []; for (let i = 0; i <= N; i++) { const t = i / N, x = xe - dir * wrap * (1 - t) * (1 - t); side.push([x + shift * Math.min(1, t * 2.2), g.e(x) + bt * .25]); }
      const yMax = (s.bw || .97) * g.hw; for (const q of side) q[1] = Math.min(q[1], yMax);
      const path = () => { c.beginPath(); c.moveTo(side[0][0], -side[0][1]); for (const q of side) c.lineTo(q[0], -q[1]); for (let i = side.length - 1; i >= 0; i--) c.lineTo(side[i][0], side[i][1]); };
      const xc = x1 - dir * bt / 2, yS = yMax - bt / 2;
      const p = A.pan(car, id), alu = k === 'alu', chrome = k === 'chrome' || k === 'chrome5' || alu;
      c.lineCap = 'round'; c.lineJoin = 'round';
      const base = alu ? '#8e9296' : chrome ? '#8b9095' : k === 'steel' ? '#2a2c2f' : k === 'gray' ? '#56595d' : k === 'black' ? '#1d1e20' : shade((p && p.color) || car.color, -.15);
      const d0 = d; { const d = bt; path(); c.strokeStyle = 'rgba(0,0,0,.45)'; c.lineWidth = d + .02; c.stroke();
      path(); c.strokeStyle = base; c.lineWidth = d; c.stroke();
      if (alu) { path(); c.strokeStyle = '#b9bcbf'; c.lineWidth = d * .6; c.stroke(); }
      else if (chrome) { path(); c.strokeStyle = '#d9dcde'; c.lineWidth = d * .55; c.stroke(); c.save(); c.translate(dir * d * .12, 0); path(); c.strokeStyle = '#ffffff'; c.lineWidth = d * .14; c.stroke(); c.restore(); }
      else if (k === 'body') { path(); c.strokeStyle = (p && p.color) || car.color; c.lineWidth = d * .6; c.stroke(); c.save(); c.translate(dir * d * .1, 0); path(); c.strokeStyle = 'rgba(255,255,255,.22)'; c.lineWidth = d * .12; c.stroke(); c.restore(); }
      else { c.save(); c.translate(dir * d * .15, 0); path(); c.strokeStyle = 'rgba(255,255,255,.1)'; c.lineWidth = d * .18; c.stroke(); c.restore(); }
      if (k === 'chrome5' || alu || s.bstrip) { c.save(); c.translate(dir * d * .05, 0); path(); c.strokeStyle = '#1a1b1d'; c.lineWidth = d * .26; c.stroke(); c.restore(); }
      if (s.bchrome && !chrome) { c.save(); c.translate(-dir * d * .22, 0); path(); c.strokeStyle = '#cfd2d4'; c.lineWidth = .018; c.stroke(); c.restore(); }
      } c.lineCap = 'butt';
      if (s.guards && !(s.guardsF && end === 'r')) for (const sy of [-1, 1]) { c.fillStyle = s.guards === 'black' ? '#1b1c1e' : A.chrome(c, x1 - dir * .1, 0, x1 + dir * .04, 0); rr(c, xc - .055, sy * (s.guardY || .34) * g.hw - .05, .11, .1, .03); c.fill(); }
      if (p && p.dent < 75) { c.strokeStyle = 'rgba(0,0,0,.6)'; c.lineWidth = .016; c.beginPath(); c.moveTo(xc + dir * .03, -yS * .3); c.lineTo(xc - dir * .03, -yS * .15); c.lineTo(xc + dir * .02, 0); c.stroke(); }
      if (p && p.rust > 40 && chrome) { c.fillStyle = 'rgba(130,64,24,.6)'; for (let i = 0; i < 3; i++) { c.beginPath(); c.ellipse(xc, (rnd() - .5) * yS * 1.6, .03, .07, 0, 0, 7); c.fill(); } }
    }
  }
  // мелочи: дворники, зеркала, ручки, антенна, лючок бака
  function details(c, car, g, s) {
    const mcol = s.mirror === 'chrome' || (s.mirror == null && car.year < 1980) ? A.chrome(c, 0, -g.hw, 0, g.hw) : s.mirror === 'body' ? P7.metal(car, 'dfl') : '#17181a';
    c.strokeStyle = '#0d0e0f'; c.lineWidth = .028; c.beginPath(); const wb0 = Math.min(g.belt, g.hoodSeam(g.cowl));
    if (s.mono) { c.moveTo(g.cowl + .03, 0); c.lineTo(g.cowl - .14, -wb0 * .7); } else if (s.wipers !== 0) { c.moveTo(g.cowl + .03, -wb0 * .85); c.lineTo(g.cowl - .1, -wb0 * .05); c.moveTo(g.cowl + .03, wb0 * .1); c.lineTo(g.cowl - .1, wb0 * .85); } c.stroke();
    if (s.mirror !== 'none') for (const sy of (s.mirror1 ? [-1] : [-1, 1])) { const mx = s.mirX != null ? g.X(s.mirX) : g.dF - .12, my = g.e(mx); c.fillStyle = 'rgba(0,0,0,.35)'; c.fillRect(mx - .02, sy * (my - .02), .04, sy * .08); c.fillStyle = mcol; c.beginPath(); c.ellipse(mx - .02, sy * (my + .07), .06, .045, 0, 0, 7); c.fill(); }
    const hc = car.year < 1980 || s.chromeTrim ? '#d9dbdc' : '#1f2022';
    const doorsX = g.four && g.dM != null ? [g.dM, g.dR] : [g.dR];
    for (const sy of [-1, 1]) for (const x of doorsX) if (!A.off(car, (x === g.dR && g.four ? 'dr' : 'df') + (sy < 0 ? 'l' : 'r'))) { const y = sy * (g.e(x + .2) - .045); c.fillStyle = hc; c.fillRect(x + .12, y - .011, .13, .022); }
    if (s.antenna !== 0) { const ax = s.antX != null ? g.X(s.antX) : g.cowl + .2, ay = (g.e(ax) - .08); c.fillStyle = '#0e0f10'; c.beginPath(); c.arc(ax, ay, .018, 0, 7); c.fill(); }
    const fx = g.ra + .45, fy = (s.fuelR ? 1 : -1) * (g.e(fx) - .06); if (!s.noFuelDoor) { c.strokeStyle = 'rgba(0,0,0,.35)'; c.lineWidth = .012; rr(c, fx - .07, fy - .05, .14, .1, .02); c.stroke(); }
  }
  // ржавчина порогов и арок, видная сверху у края
  function rustEdge(c, car, g, rnd) {
    if (!car.rust) return; const blot = (x, sy, Rv, n) => { const a = U.clamp((Rv - 15) / 70, 0, .85); if (Rv <= 15) { for (let i = 0; i < n * 3; i++) rnd(); return; } for (let i = 0; i < n; i++) { const bx = x + (rnd() - .5) * .7, by = sy * (g.e(bx) - .04 - rnd() * .05), br = .05 + rnd() * .1 * (Rv / 60); c.fillStyle = 'rgba(' + (118 + rnd() * 30 | 0) + ',62,22,' + a + ')'; c.beginPath(); c.ellipse(bx, by, br * 1.5, br * .55, 0, 0, 7); c.fill(); } };
    for (const sy of [-1, 1]) { blot(g.fa, sy, car.rust.farch ? car.rust.farch.r : 0, 3); blot(g.ra, sy, car.rust.rarch ? car.rust.rarch.r : 0, 4); blot((g.fa + g.ra) / 2, sy, car.rust.sills ? car.rust.sills.r : 0, 4); }
  }
  // ---------- машина целиком ----------
  function draw(c, car, o, s) {
    if (s.byYear) s = Object.assign({}, s, s.byYear(car.year || 1985, car));
    if (s.steel) car = Object.assign(Object.create(car), { color: '#b3b7ba', color2: null });   // нержавейка без краски (крашеные панели — своим цветом)
    const m = D.models[car.model], g = geom(m, s), rnd = U.mk(car.seed || 1), P = panelsOf(g, s, car);
    const outline = () => poly(c, g.outlinePts);
    c.save(); c.lineJoin = 'round';
    // тень
    if (!o.noShadow) { c.save(); c.fillStyle = 'rgba(0,0,0,' + (o.lift ? .2 : .32) + ')'; const so = o.lift ? .34 : .14; c.translate(so, so); outline(); c.fill(); rr(c, -g.hl + .05, -g.hw * .92, g.L - .1, g.hw * 1.84, .3); c.fill(); c.restore(); }
    wheels(c, car, g, s);
    if (s.under) s.under(c, car, g, s, rnd);
    // основа кузова
    outline(); c.fillStyle = A.paint(c, car.color, -g.hw, g.hw); c.fill();
    // панели по очереди; снятые — показывают, что под ними
    const order = ['fbump', 'rbump', 'fl', 'fr', 'rl', 'rr', 'dfl', 'dfr', 'drl', 'drr', 'trunk', 'hood'];
    const hoodOpen = o.hood && !A.off(car, 'hood');
    for (const id of order) { const pts = P[id]; if (!pts) continue;
      if (id === 'hood' && hoodOpen) { under(c, car, g, s, id, pts); continue; }
      if (s.bed && id === 'trunk') continue;
      if (!fillPanel(c, car, id, pts, rnd)) under(c, car, g, s, id, pts);
    }
    outline(); c.strokeStyle = shade(car.color, -.55); c.lineWidth = .028; c.stroke();
    if (s.wood) s.wood(c, car, g, s, P);
    if (s.bed) bed(c, car, g, s, rnd, P);
    // капот: рельеф, воздухозаборники, наклейки
    if (!A.off(car, 'hood') && !hoodOpen) { if (s.hoodX) s.hoodX(c, car, g, s, rnd); else { c.strokeStyle = 'rgba(255,255,255,.14)'; c.lineWidth = .025; c.beginPath(); c.moveTo(g.cowl - .1, -.12); c.lineTo(g.hf - .2, -.08); c.moveTo(g.cowl - .1, .12); c.lineTo(g.hf - .2, .08); c.stroke(); } }
    if (s.deckX && !A.off(car, 'trunk')) s.deckX(c, car, g, s, rnd);
    c.save(); outline(); c.clip(); headlamps(c, car, g, s); grille(c, car, g, s); c.restore();
    if (!s.noGH) greenhouse(c, car, g, s, rnd);
    if (!s.bed) { c.save(); outline(); c.clip(); taillamps(c, car, g, s); c.restore(); }   // фонари после кабины: у универсалов они на задних стойках
    if (s.extra) s.extra(c, car, g, s, rnd);
    details(c, car, g, s);
    bumpers(c, car, g, s, rnd);
    if (s.bed) { c.save(); c.beginPath(); c.rect(-g.hl - .1, -g.hw - .1, g.L + .2, g.W + .2); c.clip(); taillamps(c, car, g, s); c.restore(); }
    rustEdge(c, car, g, rnd);
    if (car.detail != null && car.detail < .35) { c.fillStyle = 'rgba(86,70,48,' + (.35 - car.detail) * .55 + ')'; outline(); c.fill(); }
    if (car.detail > .75 && !o.flat) { c.fillStyle = 'rgba(255,255,255,.1)'; c.beginPath(); c.ellipse(0, -g.hw * .4, g.L * .3, .07, 0, 0, 7); c.fill(); }
    // открытый капот на подъёмнике: крышка откинута к лобовому (или вперёд)
    if (hoodOpen) { const hx = s.hingeF ? g.hf : g.cowl; c.save(); c.translate(hx, 0); c.scale(.2, 1); c.translate(-hx, 0); fillPanel(c, car, 'hood', P.hood, U.mk((car.seed || 1) + 5)); c.restore(); c.fillStyle = 'rgba(0,0,0,.35)'; c.fillRect(s.hingeF ? hx - .02 : hx + .04, -g.hoodSeam(hx), .04, 2 * g.hoodSeam(hx)); }
    c.restore();
  }
  P7.draw = (c, car, o, s) => s.custom ? s.custom(c, car, o) : draw(c, car, o, s);
  // кузов пикапа: борта, пол с рёбрами, колёсные арки, задний борт
  function bed(c, car, g, s, rnd, P) {
    const x0 = g.tb - .02, x1 = g.X(s.bedF || .55), bw = g.hw - (s.bedWall || .1);
    c.fillStyle = '#1d1f22'; rr(c, x0, -bw, x1 - x0, 2 * bw, .04); c.fill();
    c.fillStyle = s.bedliner ? '#151617' : shade(car.color, -.55); rr(c, x0 + .02, -bw + .02, x1 - x0 - .04, 2 * bw - .04, .03); c.fill();
    c.fillStyle = 'rgba(0,0,0,.28)'; for (let y = -bw + .12; y < bw - .08; y += .16) c.fillRect(x0 + .04, y, x1 - x0 - .08, .05);
    for (const sy of [-1, 1]) { c.fillStyle = shade(car.color, -.42); rr(c, g.ra - .42, sy > 0 ? bw - .2 : -bw, .84, .2, .08); c.fill(); }
    c.fillStyle = shade(P7.metal(car, 'hood'), -.2); c.fillRect(x1 - .05, -bw, .06, 2 * bw);
    // задний борт — это «крышка багажника»
    const tg = [[-g.hl + .02, -bw - .02], [x0 + .03, -bw - .02], [x0 + .03, bw + .02], [-g.hl + .02, bw + .02]];
    if (!fillPanel(c, car, 'trunk', tg, rnd)) { c.fillStyle = '#101113'; poly(c, tg); c.fill(); }
    else { c.fillStyle = 'rgba(0,0,0,.3)'; c.fillRect(x0 - .02, -bw * .5, .02, bw); }
    if (s.bedRails) { c.fillStyle = A.chrome(c, 0, -g.hw, 0, g.hw); for (const sy of [-1, 1]) c.fillRect(x0, sy * (g.hw - .06) - .015, x1 - x0, .03); }
    if (s.toolbox) { c.fillStyle = A.chrome(c, x1 - .3, 0, x1, 0); rr(c, x1 - .34, -bw + .02, .3, 2 * bw - .04, .03); c.fill(); c.strokeStyle = 'rgba(0,0,0,.3)'; c.lineWidth = .01; for (let y = -bw + .06; y < bw; y += .05) { c.beginPath(); c.moveTo(x1 - .33, y); c.lineTo(x1 - .05, y); c.stroke(); } }
  }
  P7.bed = bed;

  // ---------- кэш готовых картинок ----------
  const CACHE = new Map(); let hits = 0;
  P7.cacheOn = true;
  function sig(car, o) {
    let k = car.model + '|' + car.color + '|' + (car.color2 || '') + '|' + (car.seed || 0) + '|' + (car.year || 0) + '|' + (car.detail != null ? Math.round(car.detail * 10) : '') + '|' + (o.lift ? 1 : 0) + (o.hood ? 1 : 0) + (o.noShadow ? 1 : 0) + (o.flat ? 1 : 0);
    if (car.body) for (const id in car.body) { const p = car.body[id]; k += id + (p.off ? 'x' : (p.dent | 0) / 8 + ',' + (p.rust | 0) / 8 + ',' + (p.paint | 0) / 10 + (p.color || '')); }
    if (car.nodes) for (const id of ['wheels', 'block', 'interior', 'hl_fl', 'hl_fr', 'tl_rl', 'tl_rr', 'cool', 'start', 'fuel']) if (car.nodes[id] && car.nodes[id].gone) k += '-' + id;
    if (car.rust) k += '|' + ['farch', 'rarch', 'sills'].map(z => car.rust[z] ? (car.rust[z].r / 10 | 0) : 0).join('');
    return k;
  }
  P7.drawCached = function (c, car, o, s) {
    if (!P7.cacheOn || !c.getTransform) return P7.draw(c, car, o, s);
    const t = c.getTransform(), sc = Math.hypot(t.a, t.b); if (!(sc > 0)) return;
    const q = Math.pow(1.25, Math.ceil(Math.log(Math.min(sc, 260)) / Math.log(1.25)));   // шаг масштаба
    const m = D.models[car.model], pad = .55, cw = Math.ceil((m.L + 2 * pad) * q), ch = Math.ceil((m.W + 2 * pad) * q);
    if (cw * ch > 4e6) return P7.draw(c, car, o, s);
    const key = sig(car, o) + '@' + q; let e = CACHE.get(key);
    if (!e) {
      const cv = typeof OffscreenCanvas !== 'undefined' ? new OffscreenCanvas(cw, ch) : Object.assign(document.createElement('canvas'), { width: cw, height: ch });
      const x = cv.getContext('2d'); x.translate(cw / 2, ch / 2); x.scale(q, q); P7.draw(x, car, o, s);
      e = { cv, cw, ch, q }; CACHE.set(key, e); if (CACHE.size > 260) CACHE.delete(CACHE.keys().next().value);
    } else { CACHE.delete(key); CACHE.set(key, e); hits++; }
    c.drawImage(e.cv, -e.cw / 2 / e.q, -e.ch / 2 / e.q, e.cw / e.q, e.ch / e.q);
  };
  P7.clearCache = () => CACHE.clear();
  P7.stats = () => ({ size: CACHE.size, hits });

  // ---------- подключение ----------
  const prev = R.drawCarTop;
  R.drawCarTop = function (c, car, o) {
    o = o || {}; const m = car && D.models[car.model]; if (!m) return;
    const s = SP[car.model];
    if (s) return P7.drawCached(c, car, o, s);
    return prev(c, car, o);
  };
})(globalThis.WW);
