// WRENCHWORLD v7.0 — спеки машин для нового рисовальщика (carart7.js).
// Доли (cowl — основание лобового, ws — верх лобового, roof — конец крыши, back — низ заднего стекла, dR/dM — швы дверей, sg — конец бокового окна)
// считаются от переднего края машины в долях длины. belt/rw/rwR — полуширина по поясу и крыше в долях полуширины. Остальное — метры.
(function (WW) {
  const U = WW.U, D = WW.D, R = WW.R, A = R.art, P7 = R.p7, S = R.spec7, shade = R.shade, rr = A.rr;
  const off = A.off;
  // ---------- общие приметы ----------
  const line = (c, pts, col, w) => { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) c.lineTo(pts[i][0], pts[i][1]); c.stroke(); };
  const crease = (c, g, k, a, b) => { a = a != null ? a : g.cowl - .08; b = b != null ? b : g.hf - .12; for (const sy of [-1, 1]) { line(c, [[a, sy * k[0]], [b, sy * k[1]]], 'rgba(0,0,0,.24)', .016); line(c, [[a, sy * (k[0] - .025)], [b, sy * (k[1] - .025)]], 'rgba(255,255,255,.16)', .016); } };
  const bulge = (c, car, x0, x1, w, col) => { const g = c.createLinearGradient(0, -w, 0, w); g.addColorStop(0, shade(col, -.25)); g.addColorStop(.5, shade(col, .22)); g.addColorStop(1, shade(col, -.25)); c.fillStyle = g; rr(c, x0, -w, x1 - x0, 2 * w, Math.min(w, .1)); c.fill(); c.strokeStyle = 'rgba(0,0,0,.25)'; c.lineWidth = .014; c.stroke(); };
  const scoop = (c, x, w, l, col, open) => { c.fillStyle = shade(col, -.2); rr(c, x - l, -w, l, 2 * w, .05); c.fill(); c.strokeStyle = 'rgba(0,0,0,.35)'; c.lineWidth = .014; c.stroke(); c.fillStyle = '#0c0c0d'; rr(c, x - .06, -w + .03, .05, 2 * w - .06, .02); c.fill(); if (open) { c.fillStyle = 'rgba(255,255,255,.14)'; c.fillRect(x - l + .04, -w + .03, l - .14, .03); } };
  const louvers = (c, x0, x1, y0, y1, n, col) => { c.fillStyle = col || 'rgba(0,0,0,.5)'; const h = (y1 - y0) / (n * 2 - 1); for (let i = 0; i < n; i++) c.fillRect(x0, y0 + i * 2 * h, x1 - x0, h); };
  const wing = (c, g, x, w, col, stands) => { c.fillStyle = 'rgba(0,0,0,.35)'; rr(c, x - .1, -w - .02, .2, 2 * w + .04, .05); c.fill(); const gr = c.createLinearGradient(x - .1, 0, x + .1, 0); gr.addColorStop(0, shade(col, -.35)); gr.addColorStop(.6, shade(col, .15)); gr.addColorStop(1, shade(col, -.1)); c.fillStyle = gr; rr(c, x - .09, -w, .17, 2 * w, .05); c.fill(); c.strokeStyle = 'rgba(0,0,0,.45)'; c.lineWidth = .014; c.stroke(); if (stands) for (const sy of [-1, 1]) { c.fillStyle = shade(col, -.3); c.fillRect(x - .05, sy * (w - .25) - .03, .1, .06); } };
  const flaresBlack = (c, g, car, w, len) => { for (const x of [g.fa, g.ra]) for (const sy of [-1, 1]) { const y = sy * g.e(x); c.fillStyle = '#18191b'; c.beginPath(); c.moveTo(x - len / 2, y - sy * .02); c.quadraticCurveTo(x, y + sy * w * 1.5, x + len / 2, y - sy * .02); c.closePath(); c.fill(); c.strokeStyle = 'rgba(255,255,255,.08)'; c.lineWidth = .01; c.stroke(); } };
  const cladding = (c, g, col, w) => { for (const sy of [-1, 1]) { c.fillStyle = col; c.beginPath(); for (let i = 0; i <= 24; i++) { const x = g.ra - .45 + (g.fa - g.ra + .9) * i / 24; const y = sy * g.e(x); i ? c.lineTo(x, y) : c.moveTo(x, y); } for (let i = 24; i >= 0; i--) { const x = g.ra - .45 + (g.fa - g.ra + .9) * i / 24; c.lineTo(x, sy * (g.e(x) - w)); } c.closePath(); c.fill(); } };
  // деревянные борта (универсалы и Wagoneer): плёнка «под дерево» с рамкой
  const woodSides = (c, car, g, s, P) => { const ids = ['dfl', 'dfr', 'drl', 'drr', 'rl', 'rr']; for (const id of ids) { const pts = P[id]; if (!pts || off(car, id)) continue;
    c.save(); c.beginPath(); c.moveTo(pts[0][0], pts[0][1]); for (const p of pts) c.lineTo(p[0], p[1]); c.closePath(); c.clip();
    const sy = /l$/.test(id) ? -1 : 1; let x0 = 1e9, x1 = -1e9; for (const p of pts) { x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); }
    c.fillStyle = '#6b4124'; c.fillRect(x0, -g.hw, x1 - x0, g.W); c.strokeStyle = 'rgba(30,15,6,.45)'; c.lineWidth = .012; for (let y = -g.hw; y < g.hw; y += .035) { c.beginPath(); c.moveTo(x0, y); c.bezierCurveTo(x0 + (x1 - x0) * .3, y + .02, x0 + (x1 - x0) * .6, y - .02, x1, y); c.stroke(); }
    c.strokeStyle = '#d8c7a0'; c.lineWidth = .03; c.beginPath(); for (let i = 0; i <= 10; i++) { const x = x0 + (x1 - x0) * i / 10; const y = sy * (g.e(x) - .03); i ? c.lineTo(x, y) : c.moveTo(x, y); } c.stroke(); c.restore(); } };
  // гоночные полосы через капот, крышу и багажник
  const stripes = (c, car, g, col, w, gap) => { c.fillStyle = col; for (const sy of [-1, 1]) { const y0 = sy * gap, y1 = sy * (gap + w); if (!off(car, 'hood')) c.fillRect(g.cowl - .02, Math.min(y0, y1), g.hf - g.cowl, w); } };
  P7.fx = { line, crease, bulge, scoop, louvers, wing, flaresBlack, cladding, woodSides, stripes };
  const def = (id, o) => { S[id] = o; };
  const D4 = (o) => Object.assign({ four: 1 }, o);
  const old = (c, car, o) => R.drawCarTopOld(c, car, o);
  // ---------- машины, нарисованные вручную в 5.18 ----------
  def('modela', { custom: old }); def('bug', { custom: old }); def('c7', { custom: old });

  // ======================================================================
  // 50-е и 60-е
  // ======================================================================
  // Corvan Bel Rey (Chevy Bel Air '55–57): панорамное лобовое, «ракеты» на капоте, плавники с фонарями, двухцветная окраска, хром везде
  def('belrey', D4({ cowl: .335, ws: .43, roof: .64, back: .73, sg: .64, dM: .52, dR: .65, belt: .87, rw: .68, rwR: .66, wrapWs: 1,
    nf: 6, nr: 18, fb: .2, rb: .2, bf: 'chrome', br: 'chrome', bt: .13, guards: 'chrome', guardY: .36, sh: .22, hoodW: .7,
    hl: { t: 'round', x: .2, y: .84 }, gr: { t: 'bar', x: .12, w: .7, d: .07, chrome: 1 }, tl7: { t: 'round', x: .1, y: .84 },
    fa: 1.12, wb: 2.92, chromeTrim: 1, bench: 1, mirror: 'chrome', mirror1: 1, sunroof: 0, eng: 'v8',
    hoodX: (c, car, g) => { for (const sy of [-1, 1]) { c.fillStyle = A.chrome(c, 0, sy * .2, 0, sy * .26); rr(c, g.hf - .55, sy * .23 - .025, .4, .05, .02); c.fill(); } c.fillStyle = A.chrome(c, g.hf - .2, -.04, g.hf, .04); rr(c, g.hf - .3, -.03, .26, .06, .03); c.fill(); },
    extra: (c, car, g) => { for (const sy of [-1, 1]) { const x0 = g.xr0 + .08, x1 = g.dR - .1, yo = x => sy * (g.e(x) - .07);
      c.strokeStyle = 'rgba(0,0,0,.35)'; c.lineWidth = .03; c.beginPath(); c.moveTo(x1, yo(x1) - sy * .02); c.lineTo(x0, yo(x0) - sy * .03); c.stroke();
      c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = .025; c.beginPath(); c.moveTo(x1, yo(x1)); c.lineTo(x0, yo(x0)); c.stroke();
      c.fillStyle = A.chrome(c, 0, sy * (g.hw - .1), 0, sy * g.hw); c.beginPath(); c.moveTo(x0 - .04, sy * (g.e(x0) - .01)); c.lineTo(x0 + .55, sy * (g.e(x0 + .55) - .02)); c.lineTo(x0 + .02, sy * (g.e(x0) - .13)); c.closePath(); c.fill();
      c.fillStyle = A.chrome(c, 0, -.01, 0, .01); c.fillRect(g.dR, sy * (g.e(g.dR) - .015) - .006, g.fa - g.dR - .3, .012); } } }));

  // Chequer Marathon (Checker, 1961–82): вечное такси — прямоугольник, четыре круглые фары, хромированная сетка, тяжёлые бамперы
  def('chequer', D4({ cf: 0.14, cr: 0.14, cowl: .3, ws: .4, roof: .7, back: .78, sg: .71, dM: .53, dR: .7, belt: .86, rw: .74, rwR: .74,
    nf: 12, nr: 12, fb: .2, rb: .2, bf: 'chrome', br: 'chrome', bt: .14, guards: 'chrome', sh: .21, hoodW: .72, hf: .2,
    hl: { t: 'round2', x: .18, y: .8, gap: .2 }, gr: { t: 'egg', x: .13, w: .44 }, tl7: { t: 'round', y: .78 },
    fa: 1.03, wb: 3.07, chromeTrim: 1, bench: 1, seatR: 1.85, mirror: 'chrome', sunroof: 0, eng: 'i6', rr: .1,
    roofExtra: (c, car, g) => { if ((car.seed >>> 2) % 3) return; c.fillStyle = '#e8c33a'; rr(c, (g.ws1 + g.roofR) / 2 - .12, -.25, .24, .5, .05); c.fill(); c.fillStyle = '#1b1c1d'; c.fillRect((g.ws1 + g.roofR) / 2 - .03, -.2, .06, .4); } }));

  // Monarch Chaser (Dodge Charger '68–70): скрытые фары за чёрной решёткой во всю ширину, «туннельное» заднее стекло между контрфорсами,
  // талия «кока-кола», круглые фонари парами, полоса «шмель» на корме
  def('chaser', { cowl: .37, ws: .47, roof: .655, back: .72, sg: .64, dR: .62, belt: .84, rw: .64, rwR: .6,
    nf: 9, nr: 12, waist: .05, uw: .05, flares: [[-1.25, .03, .5]], fb: .14, rb: .14, bf: 'chrome', br: 'chrome', bt: .08, brc: .2, sh: .2, hoodW: .72,
    hl: { t: 'none' }, gr: { t: 'slot', x: .09, w: .9, d: .08 }, tl7: { t: 'round2', y: .74, gap: .22 },
    fa: 1.18, wb: 2.97, chromeTrim: 1, two: 0, mirror: 'chrome', mirror1: 1, sunroof: 0, vinyl: 1, eng: 'v8', bkW: -.1,
    hoodX: (c, car, g) => { for (const sy of [-1, 1]) { c.fillStyle = '#121314'; rr(c, g.cowl + .35, sy * .3 - .07, .32, .14, .03); c.fill(); for (let k = 0; k < 4; k++) c.fillRect(g.cowl + .37 + k * .08, sy * .3 - .055, .04, .11); } },
    deckX: (c, car, g) => { if ((car.seed >>> 4) % 2) return; c.fillStyle = (car.seed >>> 6) % 2 ? '#f1efe6' : '#141516'; for (const k of [0, 1]) c.fillRect(-g.hl + .45 + k * .14, -g.hw + .03, .08, g.W - .06); } });

  // Volkswerk Kombi (VW Type 2 «бас», 1968–79): мотор сзади, нос — сразу лобовое, белая крыша, сдвижная дверь справа
  def('kombi', D4({ cf: 0.38, cr: 0.2, cowl: .045, ws: .13, roof: .955, back: .975, sg: .9, dM: .2, dR: .52, belt: .9, rw: .82, rwR: .82,
    nf: 5, nr: 12, fb: .1, rb: .1, bf: 'chrome', br: 'chrome', bt: .07, sh: .12, hoodW: .7, hf: .04, tb: .09, deckW: .86,
    hl: { t: 'round', x: .1, y: .74 }, gr: { t: 'none' }, tl7: { t: 'round', y: .8 },
    fa: .42, wb: 2.4, tp: .02, pillar: 'body', bp: .22, mirror: 'chrome', antenna: 0, sunroof: 0, eng: 'flat4', seatF: .55, seatR: 1.6, bench: 1, rr: .2,
    byYear: y => ({}),
    hoodX: (c, car, g) => { c.fillStyle = A.chrome(c, g.hl - .1, -.08, g.hl, .08); c.beginPath(); c.arc(g.hl - .07, 0, .06, 0, 7); c.fill(); },
    roofExtra: (c, car, g) => { c.fillStyle = 'rgba(0,0,0,.18)'; for (let x = g.roofR + .2; x < g.ws1 - .2; x += .5) c.fillRect(x, -g.rw + .03, .02, 2 * g.rw - .06); },
    extra: (c, car, g) => { c.fillStyle = 'rgba(0,0,0,.5)'; for (const sy of [-1, 1]) for (let k = 0; k < 7; k++) c.fillRect(-g.hl + .35 + k * .05, sy * (g.e(-g.hl + .5) - .035) - .035, .025, .07); } }));
  S.kombi.color2 = '#ece9df';

  // ======================================================================
  // 70-е
  // ======================================================================
  // Bellmore Firebolt T/A (Pontiac Firebird Trans Am, 2-е поколение): клюв с разделённой решёткой, «шейкер» на капоте, наклейка-птица,
  // расширители арок, утиный хвост, T-top, панель фонарей во всю корму
  def('firebolt', { cowl: .41, ws: .51, roof: .69, back: .79, sg: .7, dR: .66, belt: .82, rw: .6, rwR: .56,
    nf: 6, nr: 10, tf: .08, waist: .04, uw: -.05, flares: [[1.35, .03, .35], [-1.4, .03, .4]], fb: .14, rb: .14, bf: 'body', br: 'body', sh: .2, hoodW: .7, hf: .18,
    byYear: y => ({ hl: y < 1977 ? { t: 'round', x: .2, y: .74 } : { t: 'rect2', x: .2, y: .78, gap: .2 } }),
    gr: { t: 'split', x: .12, w: .34, d: .08 }, tl7: { t: 'bar', h: .9, w: .06 },
    fa: 1.25, wb: 2.75, two: 0, pillar: 'body', mirror: 'body', sunroof: 0, ttop: 1, eng: 'v8',
    hoodX: (c, car, g) => { const col = P7.metal(car, 'hood'); scoop(c, g.cowl + .75, .17, .5, '#151617', 1); if ((car.seed >>> 3) % 3) { c.fillStyle = 'rgba(205,160,40,.85)'; c.beginPath(); c.moveTo(g.hf - .25, 0); c.bezierCurveTo(g.hf - .55, -.55, g.cowl + .4, -.6, g.cowl + .15, -.2); c.lineTo(g.cowl - .05, -.1); c.lineTo(g.cowl - .05, .1); c.lineTo(g.cowl + .15, .2); c.bezierCurveTo(g.cowl + .4, .6, g.hf - .55, .55, g.hf - .25, 0); c.fill(); scoop(c, g.cowl + .75, .17, .5, '#151617', 1); } },
    deckX: (c, car, g) => { c.fillStyle = shade(P7.metal(car, 'trunk'), -.3); rr(c, -g.hl + .2, -g.hw + .14, .14, g.W - .28, .04); c.fill(); } });

  // Corvan Vetta (Corvette C3, 1968–82): острый нос со скрытыми фарами, огромные бугры передних крыльев, узкая талия, T-top,
  // вертикальное заднее стекло между контрфорсами, четыре круглых фонаря
  def('vetta', { cowl: .5, ws: .6, roof: .72, back: .76, sg: .71, dR: .69, belt: .74, rw: .56, rwR: .54,
    nf: 3.4, nr: 7, tf: .2, waist: .06, uw: .1, flares: [[1.2, .05, .45], [-1.25, .05, .42]], fb: .1, rb: .1, bf: 'body', br: 'body', sh: .26, hoodW: .52, hoodT: .06, hf: .3,
    hl: { t: 'popup', x: .45, y: .55, w: .32, h: .24 }, gr: { t: 'slot', x: .06, w: .5, d: .05 }, tl7: { t: 'round2', x: .08, y: .64, gap: .2 },
    fa: 1.05, wb: 2.49, two: 1, seatF: .5, pillar: 'body', mirror: 'body', ttop: 1, sunroof: 0, eng: 'v8', bkW: -.15,
    hoodX: (c, car, g) => { bulge(c, car, g.cowl - .05, g.cowl + .85, .22, P7.metal(car, 'hood')); for (const sy of [-1, 1]) { c.fillStyle = 'rgba(0,0,0,.55)'; for (let k = 0; k < 4; k++) c.fillRect(g.cowl + .12 + k * .07, sy * (g.e(g.cowl + .2) - .09) - .04, .035, .08); } } });

  // Ameri Goblin (AMC Gremlin): длинный капот и обрубленная корма-«камм» с вертикальной дверью
  def('goblin', { cf: 0.14, cr: 0.06, cowl: .37, ws: .48, roof: .79, back: .9, sg: .74, dR: .66, belt: .86, rw: .7, rwR: .7,
    nf: 10, nr: 18, fb: .15, rb: .15, bf: 'chrome', br: 'chrome', sh: .2, hoodW: .74, hf: .13, tb: .1, deckW: .82,
    hl: { t: 'round', x: .16, y: .8 }, gr: { t: 'egg', x: .1, w: .5 }, tl7: { t: 'vert' }, fa: .95, wb: 2.44, chromeTrim: 1, mirror: 'chrome', mirror1: 1, sunroof: 0, eng: 'i6',
    hoodX: (c, car, g) => crease(c, g, [.3, .26]) });

  // Halford Pony (Ford Pinto): маленький фастбэк, круглые фары по краям узкой решётки, хромированные бамперы
  def('pony', { cf: 0.2, cr: 0.12, cowl: .37, ws: .48, roof: .7, back: .9, sg: .7, dR: .64, belt: .85, rw: .66, rwR: .62,
    nf: 7, nr: 10, fb: .15, rb: .15, bf: 'chrome', br: 'chrome', sh: .18, hoodW: .78, hf: .13, tb: .12,
    byYear: y => ({ hl: y < 1977 ? { t: 'round', x: .15, y: .74 } : { t: 'rect', x: .15, y: .74, w: .1, h: .22 }, bf: y < 1974 ? 'chrome' : 'chrome5', br: y < 1974 ? 'chrome' : 'chrome5' }),
    gr: { t: 'cross', x: .1, w: .38, chrome: 1 }, tl7: { t: 'block', w: .06, h: .34 }, fa: .92, wb: 2.39, chromeTrim: 1, mirror: 'chrome', mirror1: 1, sunroof: 0, eng: 'i4' });

  // Monarch Valiance (Plymouth Valiant '70–76): простой длинный седан, одиночные круглые фары, хром
  def('valiance', D4({ cf: 0.14, cr: 0.12, cowl: .32, ws: .42, roof: .65, back: .74, sg: .65, dM: .52, dR: .65, belt: .87, rw: .7, rwR: .68,
    nf: 12, nr: 13, fb: .17, rb: .17, bf: 'chrome', br: 'chrome', sh: .2, hoodW: .78,
    hl: { t: 'round', x: .15, y: .8 }, gr: { t: 'cross', x: .11, w: .5, chrome: 1 }, tl7: { t: 'block', w: .06, h: .4 },
    fa: 1.08, wb: 2.82, chromeTrim: 1, bench: 1, mirror: 'chrome', mirror1: 1, sunroof: 0, vinyl: 1, eng: 'i6' }));

  // Halford Bronc (Ford Bronco '78–86): двухдверная коробка, съёмный белый верх, круглые или прямоугольные фары, хром
  def('bronc', { cf: 0.08, cr: 0.06, cowl: .29, ws: .37, roof: .93, back: .97, sg: .93, dR: .55, belt: .9, rw: .8, rwR: .8,
    nf: 18, nr: 20, fb: .16, rb: .14, bf: 'chrome', br: 'chrome', bt: .12, sh: .22, hoodW: .76, hf: .13, tb: .09, deckW: .86,
    byYear: y => ({ hl: y < 1980 ? { t: 'round', x: .13, y: .8 } : { t: 'rect', x: .13, y: .8, w: .1, h: .24 } }),
    gr: { t: 'cross', x: .09, w: .5, chrome: 1, badge: 1 }, tl7: { t: 'vert' }, fa: .98, wb: 2.67, tp: .04, tw: .26, tl: .76,
    pillar: 'body', bp: .55, mirror: 'chrome', bench: 1, sunroof: 0, eng: 'v8', rr: .06,
    });
  S.bronc.color2 = '#ebe9e2';

  // Sternberg 300D (Mercedes W123): вертикальная хромированная решётка со звездой, сдвоенные круглые фары (США), хром с резиной
  def('s300d', D4({ cf: 0.16, cr: 0.14, cowl: .32, ws: .43, roof: .7, back: .79, sg: .71, dM: .54, dR: .7, belt: .87, rw: .68, rwR: .66,
    nf: 11, nr: 12, fb: .17, rb: .17, bf: 'chrome5', br: 'chrome5', sh: .18, hoodW: .76, hf: .16,
    hl: { t: 'round2', x: .14, y: .76, gap: .2 }, gr: { t: 'upright', x: .14, w: .24, star: 1 }, tl7: { t: 'block', w: .07, h: .46 },
    fa: .97, wb: 2.8, chromeTrim: 1, mirror: 'chrome', mirror1: 1, eng: 'i6',
    hoodX: (c, car, g) => crease(c, g, [.28, .2]), deckX: (c, car, g) => { c.fillStyle = 'rgba(0,0,0,.35)'; for (const sy of [-1, 1]) for (let k = 0; k < 4; k++) c.fillRect(-g.hl + .05, sy * (g.hw - .12 - k * .07), .06, .02); } }));

  // Sternberg 450SL (Mercedes R107): родстер с жёстким съёмным верхом, широкая решётка с большой звездой, хромированные «пятимильные» бамперы
  def('sl450', { cf: 0.2, cr: 0.16, cowl: .38, ws: .48, roof: .65, back: .69, sg: .66, dR: .62, belt: .84, rw: .64, rwR: .62,
    nf: 9, nr: 10, fb: .2, rb: .2, bf: 'chrome5', br: 'chrome5', bt: .13, sh: .19, hoodW: .74, hf: .16,
    hl: { t: 'round2', x: .14, y: .76, gap: .19 }, gr: { t: 'upright', x: .14, w: .42, star: 1 }, tl7: { t: 'block', w: .07, h: .5 },
    fa: 1.1, wb: 2.46, chromeTrim: 1, two: 1, mirror: 'chrome', eng: 'v8', sunroof: 0, rr: .12,
    hoodX: (c, car, g) => { crease(c, g, [.34, .26]); crease(c, g, [.14, .12], g.cowl + .1, g.hf - .3); } });

  // Nisora Z-Car (Datsun 240Z, 1970–78): длинный капот, фары в «вёдрах» под колпаками, фастбэк с дверью, маленькие хромированные бамперы
  def('zcar', { cowl: .44, ws: .54, roof: .7, back: .86, sg: .7, dR: .66, belt: .82, rw: .6, rwR: .52,
    nf: 5, nr: 8, tf: .12, waist: .04, fb: .1, rb: .1, bf: 'chrome', br: 'chrome', bt: .07, sh: .22, hoodW: .66, hoodT: .03, hf: .16, tb: .1, deckW: .7,
    hl: { t: 'cover', x: .24, y: .66, w: .2, h: .26 }, gr: { t: 'bar', x: .06, w: .44, d: .05 }, tl7: { t: 'block', w: .05, h: .5 },
    fa: 1.02, wb: 2.3, two: 1, seatF: .5, pillar: 'body', chromeTrim: 1, mirror: 'chrome', sunroof: 0, eng: 'i6', guards: 'black', guardY: .3,
    hoodX: (c, car, g) => { bulge(c, car, g.cowl - .05, g.hf - .4, .2, P7.metal(car, 'hood')); for (const sy of [-1, 1]) { c.fillStyle = 'rgba(0,0,0,.5)'; for (let k = 0; k < 5; k++) c.fillRect(g.cowl + .05 + k * .05, sy * .36 - .02, .025, .04); } } });

  // Tomiya Trekker (Toyota Land Cruiser FJ40): короткая коробка, белая жёсткая крыша, круглые фары в решётке, запаска на задней двери
  def('trekker', { cf: 0.05, cr: 0.05, cowl: .33, ws: .38, roof: .94, back: .97, sg: .93, dR: .55, belt: .92, rw: .86, rwR: .86,
    nf: 20, nr: 24, fb: .12, rb: .1, bf: 'steel', br: 'steel', bt: .1, sh: .26, hoodW: .7, hf: .1, tb: .06, deckW: .9,
    hl: { t: 'round', x: .1, y: .66 }, gr: { t: 'cross', x: .07, w: .48 }, tl7: { t: 'vert' }, fa: .82, wb: 2.29, tp: .06, tw: .26, tl: .76,
    pillar: 'body', bp: .56, mirror: 'black', bench: 0, sunroof: 0, eng: 'i6', rr: .04,
    hoodX: (c, car, g) => { c.fillStyle = 'rgba(0,0,0,.25)'; c.fillRect(g.cowl - .05, -.01, g.hf - g.cowl, .02); },
    extra: (c, car, g) => { const x = g.xr0 - .03; c.fillStyle = '#121314'; rr(c, x - .2, -.68, .2, .62, .06); c.fill(); c.strokeStyle = 'rgba(255,255,255,.1)'; c.lineWidth = .012; for (let y = -.64; y < -.1; y += .06) { c.beginPath(); c.moveTo(x - .19, y); c.lineTo(x - .01, y + .02); c.stroke(); } c.fillStyle = '#5c6166'; c.fillRect(x - .04, -.45, .05, .16); } });
  S.trekker.color2 = '#ece9df';

  // ======================================================================
  // 80-е
  // ======================================================================
  def('caprio', D4({ cf: 0.1, cr: 0.1, cowl: .32, ws: .42, roof: .66, back: .75, sg: .66, dM: .52, dR: .66, belt: .88, rw: .7, rwR: .7,
    nf: 14, nr: 14, fb: .19, rb: .19, bf: 'chrome5', br: 'chrome5', sh: .2, hoodW: .78, guards: 'black',
    byYear: y => ({ hl: y < 1980 ? { t: 'rect2', x: .17, y: .78, gap: .22 } : { t: 'rect2', x: .17, y: .78, gap: .22 } }),
    gr: { t: 'cross', x: .12, w: .38, chrome: 1, badge: 1 }, tl7: { t: 'block', w: .07, h: .42 },
    fa: 1.12, wb: 2.94, chromeTrim: 1, vinyl: 1, landau: 1, bench: 1, mirror: 'chrome', mirror1: 1, eng: 'v8',
    hoodX: (c, car, g) => { c.fillStyle = 'rgba(255,255,255,.12)'; c.fillRect(g.cowl - .05, -.012, g.hf - g.cowl - .1, .024); } }));

  def('square', { cf: 0.08, cr: 0.05, cowl: .27, ws: .33, roof: .47, back: .5, sg: .47, dR: .47, belt: .9, rw: .78, rwR: .78,
    nf: 16, nr: 22, fb: .18, rb: .14, bf: 'chrome', br: 'chrome', bt: .12, sh: .22, hoodW: .78, hf: .14, tb: .1,
    hl: { t: 'rect2', x: .14, y: .8, gap: .22 }, gr: { t: 'cross', x: .1, w: .52, chrome: 1, badge: 1 }, tl7: { t: 'vert' },
    fa: .95, wb: 3.33, tp: .03, tw: .24, chromeTrim: 1, bench: 1, two: 1, mirror: 'chrome', bed: 1, bedF: .52, sunroof: 0, eng: 'v8', rr: .05,
    hoodX: (c, car, g) => crease(c, g, [.42, .42]) });

  def('workhorse', { cf: 0.1, cr: 0.05, cowl: .27, ws: .33, roof: .47, back: .5, sg: .46, dR: .47, belt: .9, rw: .78, rwR: .78,
    nf: 14, nr: 22, fb: .18, rb: .14, bf: 'chrome', br: 'chrome', bt: .12, sh: .22, hoodW: .78, hf: .14, tb: .1,
    byYear: y => ({ hl: y < 1987 ? { t: 'rect', x: .14, y: .76, w: .1, h: .26 } : { t: 'aero', x: .16, y: .72, w: .16, h: .42 }, gr: y < 1987 ? { t: 'cross', x: .1, w: .46, chrome: 1, badge: 1 } : { t: 'egg', x: .1, w: .42, badge: 1 } }),
    tl7: { t: 'vert' }, fa: .95, wb: 3.32, tp: .03, tw: .24, chromeTrim: 1, bench: 1, two: 1, mirror: 'chrome', bed: 1, bedF: .52, sunroof: 0, eng: 'i6', rr: .08,
    hoodX: (c, car, g) => crease(c, g, [.36, .3]) });

  def('haul', { cf: 0.08, cr: 0.05, cowl: .26, ws: .33, roof: .45, back: .47, sg: .45, dR: .45, belt: .9, rw: .78, rwR: .78,
    nf: 14, nr: 22, fb: .15, rb: .12, bf: 'chrome', br: 'steel', bt: .1, sh: .2, hoodW: .8, hf: .12, tb: .08,
    hl: { t: 'rect', x: .12, y: .76, w: .1, h: .26 }, gr: { t: 'cross', x: .09, w: .46, badge: 1 }, tl7: { t: 'vert' },
    fa: .88, wb: 2.62, tp: .02, chromeTrim: 0, bench: 1, two: 1, mirror: 'chrome', bed: 1, bedF: .5, sunroof: 0, eng: 'i4', rr: .06 });

  // Corvan El Paso (El Camino '78–87): нос седана, кабина и короткий кузов-пикап
  def('elpaso', { cf: 0.12, cr: 0.08, cowl: .34, ws: .44, roof: .58, back: .6, sg: .57, dR: .56, belt: .87, rw: .7, rwR: .7,
    nf: 12, nr: 18, fb: .17, rb: .15, bf: 'chrome5', br: 'chrome', sh: .2, hoodW: .78, hf: .14, tb: .1,
    hl: { t: 'rect2', x: .15, y: .78, gap: .21 }, gr: { t: 'egg', x: .1, w: .38, badge: 1 }, tl7: { t: 'block', w: .06, h: .3 },
    fa: 1.1, wb: 2.97, chromeTrim: 1, bench: 1, two: 1, mirror: 'chrome', bed: 1, bedF: .62, bedWall: .12, sunroof: 0, eng: 'v8', bedRails: 1,
    hoodX: (c, car, g) => crease(c, g, [.36, .32]) });

  def('volund240', D4({ cf: 0.07, cr: 0.05, cowl: .3, ws: .4, roof: .94, back: .975, sg: .9, dM: .53, dR: .7, belt: .9, rw: .78, rwR: .78,
    nf: 16, nr: 24, fb: .2, rb: .2, bf: 'alu', br: 'alu', bt: .13, sh: .18, hoodW: .8, hf: .14, tb: .08, deckW: .86,
    hl: { t: 'rect', x: .13, y: .72, w: .1, h: .36, sig: 1 }, gr: { t: 'egg', x: .1, w: .32, badge: 1 }, tl7: { t: 'vert' },
    fa: 1.0, wb: 2.64, pillar: 'body', bp: .54, mirror: 'black', rack: 1, eng: 'i4', rr: .06,
    hoodX: (c, car, g) => { crease(c, g, [.3, .3]); c.fillStyle = A.chrome(c, 0, -.4, 0, .4); c.save(); c.translate(g.hf - .03, 0); c.rotate(-.55); c.fillRect(-.012, -.2, .024, .4); c.restore(); } }));

  // Monarch Wagonette (Dodge Caravan '84–95): короткий наклонный нос, длинная крыша, сдвижная дверь
  def('wagonette', D4({ cf: 0.22, cr: 0.08, cowl: .21, ws: .35, roof: .95, back: .98, sg: .92, dM: .4, dR: .66, belt: .9, rw: .8, rwR: .78,
    nf: 7, nr: 16, tf: .05, fb: .13, rb: .13, bf: 'gray', br: 'gray', sh: .17, hoodW: .8, hf: .13, tb: .06, deckW: .88,
    hl: { t: 'rect', x: .12, y: .72, w: .1, h: .36 }, gr: { t: 'cross', x: .09, w: .34, chrome: 1, badge: 1 }, tl7: { t: 'vert' },
    fa: .82, wb: 2.85, pillar: 'black', bp: .4, mirror: 'black', eng: 'i4', rr: .14, seatF: .75, seatR: 1.65,
    wood: (c, car, g, s, P) => { if ((car.seed >>> 3) % 4 === 0) P7.fx.woodSides(c, car, g, s, P); } }));

  def('chief', D4({ cf: 0.07, cr: 0.06, cowl: .27, ws: .37, roof: .95, back: .975, sg: .92, dM: .53, dR: .72, belt: .9, rw: .8, rwR: .8,
    nf: 18, nr: 22, fb: .14, rb: .14, bf: 'black', br: 'black', sh: .17, hoodW: .82, hf: .11, tb: .07, deckW: .88,
    hl: { t: 'rect', x: .1, y: .76, w: .09, h: .28 }, gr: { t: 'slot', x: .08, w: .44, d: .06 }, tl7: { t: 'vert' },
    fa: .82, wb: 2.58, tp: .02, tw: .24, pillar: 'black', bp: .55, mirror: 'black', rack: 1, eng: 'i6', rr: .04,
    extra: (c, car, g) => { flaresBlack(c, g, car, .045, .95); c.fillStyle = '#d6d8d9'; for (let k = -3; k <= 3; k++) c.fillRect(g.hl - .12, k * .095 - .03, .05, .06); } }));

  def('wapiti', D4({ cf: 0.12, cr: 0.08, cowl: .3, ws: .4, roof: .92, back: .96, sg: .88, dM: .53, dR: .7, belt: .88, rw: .74, rwR: .74,
    nf: 12, nr: 18, fb: .18, rb: .18, bf: 'chrome5', br: 'chrome5', sh: .18, hoodW: .78, hf: .14, tb: .08, deckW: .84,
    hl: { t: 'rect2', x: .15, y: .78, gap: .21 }, gr: { t: 'cross', x: .1, w: .42, chrome: 1 }, tl7: { t: 'vert' },
    fa: 1.0, wb: 2.78, tp: .04, tw: .24, chromeTrim: 1, mirror: 'chrome', rack: 2, eng: 'i6', rr: .08,
    extra: (c, car, g) => flaresBlack(c, g, car, .05, 1.0),
    wood: (c, car, g, s, P) => { if ((car.seed >>> 3) % 3 === 0) P7.fx.woodSides(c, car, g, s, P); } }));

  def('stallion', { cf: 0.18, cr: 0.12, cowl: .37, ws: .48, roof: .68, back: .87, sg: .66, dR: .64, belt: .84, rw: .64, rwR: .58,
    nf: 8, nr: 12, tf: .06, fb: .13, rb: .13, bf: 'body', br: 'body', sh: .17, hoodW: .8, hf: .14, tb: .12, deckW: .8,
    byYear: y => (y < 1987 ? { hl: { t: 'rect2', x: .15, y: .76, gap: .2 }, gr: { t: 'egg', x: .1, w: .34 } } : { hl: { t: 'aero', x: .17, y: .7, w: .18, h: .38 }, gr: { t: 'slot', x: .07, w: .3, d: .04 } }),
    tl7: { t: 'block', w: .07, h: .5 }, fa: .95, wb: 2.55, pillar: 'black', mirror: 'black', ttop: 0, eng: 'v8',
    hoodX: (c, car, g) => { if (car.year >= 1987) bulge(c, car, g.cowl - .05, g.cowl + .7, .16, P7.metal(car, 'hood')); if (car.year >= 1982 && car.year < 1987) { c.fillStyle = '#121314'; rr(c, g.hf - .62, -.14, .06, .28, .02); c.fill(); } },
    extra: (c, car, g) => { if (!off(car, 'trunk')) wing(c, g, -g.hl + .23, g.hw * .72, P7.metal(car, 'trunk'), 0); } });

  def('stinger', { cf: 0.22, cr: 0.14, cowl: .42, ws: .52, roof: .66, back: .87, sg: .65, dR: .63, belt: .82, rw: .6, rwR: .55,
    nf: 5, nr: 12, tf: .14, waist: .03, fb: .12, rb: .12, bf: 'body', br: 'body', sh: .2, hoodW: .7, hf: .16, tb: .1, deckW: .76,
    hl: { t: 'rect2', x: .17, y: .66, gap: .14 }, gr: { t: 'slot', x: .06, w: .44, d: .05 }, tl7: { t: 'bar', w: .06, h: .9 },
    fa: 1.25, wb: 2.56, pillar: 'body', mirror: 'body', ttop: 1, sunroof: 0, eng: 'v8', bkW: .05,
    hoodX: (c, car, g) => { bulge(c, car, g.cowl - .05, g.cowl + .7, .2, P7.metal(car, 'hood')); for (const sy of [-1, 1]) { c.fillStyle = '#111'; c.fillRect(g.cowl + .45, sy * .1 - .04, .2, .08); } },
    extra: (c, car, g) => { if (!off(car, 'trunk')) { c.fillStyle = shade(P7.metal(car, 'trunk'), -.25); rr(c, -g.hl + .14, -g.hw + .12, .1, g.W - .24, .03); c.fill(); } } });

  def('arrow', { cf: 0.14, cr: 0.1, cowl: .36, ws: .46, roof: .62, back: .7, sg: .6, dR: .61, belt: .8, rw: .6, rwR: .58,
    nf: 4, nr: 12, tf: .18, fb: .1, rb: .12, bf: 'body', br: 'body', sh: .16, hoodW: .74, hf: .1, tb: .1, deckW: .78,
    hl: { t: 'popup', x: .38, y: .58, w: .3, h: .26 }, gr: { t: 'slot', x: .05, w: .5, d: .04 }, tl7: { t: 'bar', w: .06, h: .86 },
    fa: .84, wb: 2.37, two: 1, seatF: .55, pillar: 'black', mirror: 'black', sunroof: 0, eng: 'v8',
    deckX: (c, car, g) => { c.fillStyle = 'rgba(0,0,0,.45)'; for (let k = 0; k < 6; k++) c.fillRect(g.back - .12 - k * .07, -.3, .035, .6); },
    extra: (c, car, g) => { for (const sy of [-1, 1]) { c.fillStyle = '#121314'; c.beginPath(); c.moveTo(g.dR - .02, sy * (g.e(g.dR) - .02)); c.lineTo(g.dR - .35, sy * (g.e(g.dR - .35) - .02)); c.lineTo(g.dR - .3, sy * (g.e(g.dR) - .08)); c.closePath(); c.fill(); } } });

  def('montaro', { cf: 0.22, cr: 0.12, cowl: .36, ws: .46, roof: .66, back: .75, sg: .66, dR: .64, belt: .86, rw: .66, rwR: .62,
    nf: 6, nr: 13, tf: .08, fb: .13, rb: .16, bf: 'body', br: 'chrome5', sh: .2, hoodW: .78, hf: .14,
    hl: { t: 'rect2', x: .18, y: .74, gap: .2 }, gr: { t: 'egg', x: .11, w: .3, badge: 1 }, tl7: { t: 'block', w: .07, h: .5 },
    fa: 1.15, wb: 2.74, chromeTrim: 1, two: 0, pillar: 'body', mirror: 'body', eng: 'v8',
    extra: (c, car, g) => { if (!off(car, 'trunk')) wing(c, g, -g.hl + .32, g.hw * .7, P7.metal(car, 'trunk'), 0); } });

  def('nocturne', { cf: 0.12, cr: 0.12, cowl: .35, ws: .45, roof: .66, back: .75, sg: .63, dR: .63, belt: .86, rw: .64, rwR: .6,
    nf: 12, nr: 14, fb: .16, rb: .18, bf: 'chrome5', br: 'chrome5', sh: .2, hoodW: .78, hf: .16,
    hl: { t: 'rect2', x: .18, y: .76, gap: .2 }, gr: { t: 'upright', x: .14, w: .3 }, tl7: { t: 'block', w: .07, h: .52 },
    fa: 1.15, wb: 2.74, pillar: 'body', mirror: 'body', eng: 'v8', vinyl: 0,
    hoodX: (c, car, g) => bulge(c, car, g.cowl - .05, g.cowl + .8, .2, P7.metal(car, 'hood')) });

  def('devore', D4({ cf: 0.1, cr: 0.1, cowl: .3, ws: .41, roof: .67, back: .76, sg: .66, dM: .52, dR: .67, belt: .88, rw: .7, rwR: .7,
    nf: 14, nr: 16, fb: .18, rb: .18, bf: 'chrome5', br: 'chrome5', sh: .2, hoodW: .76, hf: .16, guards: 'chrome',
    hl: { t: 'rect', x: .14, y: .74, w: .1, h: .34 }, gr: { t: 'egg', x: .11, w: .32 }, tl7: { t: 'vert' },
    fa: .97, wb: 2.81, chromeTrim: 1, bench: 1, vinyl: 2, landau: 1, mirror: 'chrome', eng: 'v8',
    hoodX: (c, car, g) => { crease(c, g, [.2, .18]); c.fillStyle = A.chrome(c, g.hf - .06, -.03, g.hf, .03); c.beginPath(); c.arc(g.hf - .04, 0, .03, 0, 7); c.fill(); } }));

  def('kay', D4({ cf: 0.1, cr: 0.1, cowl: .33, ws: .44, roof: .7, back: .78, sg: .7, dM: .54, dR: .69, belt: .87, rw: .72, rwR: .7,
    nf: 14, nr: 15, fb: .15, rb: .15, bf: 'chrome5', br: 'chrome5', sh: .18, hoodW: .8, hf: .13,
    hl: { t: 'rect', x: .13, y: .72, w: .1, h: .3 }, gr: { t: 'cross', x: .09, w: .36, chrome: 1, badge: 1 }, tl7: { t: 'block', w: .06, h: .42 },
    fa: .9, wb: 2.54, chromeTrim: 0, bench: 1, mirror: 'black', mirror1: 1, eng: 'i4' }));

  def('meridian', D4({ cowl: .32, ws: .45, roof: .7, back: .79, sg: .75, dM: .55, dR: .7, belt: .86, rw: .66, rwR: .62,
    nf: 4.5, nr: 7, tf: .08, fb: .14, rb: .14, bf: 'body', br: 'body', sh: .16, hoodW: .82, hf: .12,
    hl: { t: 'aero', x: .15, y: .64, w: .18, h: .42 }, gr: { t: 'bar', x: .07, w: .26, d: .04 }, tl7: { t: 'bar', w: .06, h: .9 },
    fa: .95, wb: 2.69, pillar: 'black', bp: .55, mirror: 'black', eng: 'v8' }));

  def('camria', D4({ cf: 0.14, cr: 0.12, cowl: .33, ws: .45, roof: .7, back: .79, sg: .72, dM: .55, dR: .7, belt: .87, rw: .7, rwR: .67,
    nf: 9, nr: 11, fb: .14, rb: .14, bf: 'body', br: 'body', sh: .16, hoodW: .82, hf: .12,
    hl: { t: 'aero', x: .14, y: .68, w: .14, h: .4, k: .03 }, gr: { t: 'slot', x: .07, w: .28, d: .05 }, tl7: { t: 'block', w: .06, h: .5 },
    fa: .92, wb: 2.6, pillar: 'black', bp: .55, mirror: 'black', eng: 'i4' }));

  def('concord', D4({ cf: 0.18, cr: 0.14, cowl: .34, ws: .45, roof: .7, back: .79, sg: .71, dM: .55, dR: .7, belt: .86, rw: .68, rwR: .66,
    nf: 7, nr: 11, tf: .06, fb: .13, rb: .13, bf: 'body', br: 'body', sh: .16, hoodW: .82, hf: .12,
    byYear: y => (y < 1990 ? { hl: { t: 'popup', x: .3, y: .66, w: .26, h: .36 }, gr: { t: 'slot', x: .06, w: .36, d: .04 } } : { hl: { t: 'aero', x: .15, y: .66, w: .16, h: .4 }, gr: { t: 'slot', x: .07, w: .26, d: .05, badge: 1 } }),
    tl7: { t: 'block', w: .06, h: .56 }, fa: .92, wb: 2.6, pillar: 'black', bp: .55, mirror: 'black', eng: 'i4' }));

  def('stern124', D4({ cf: 0.2, cr: 0.16, cowl: .32, ws: .44, roof: .71, back: .79, sg: .72, dM: .55, dR: .71, belt: .87, rw: .68, rwR: .66,
    nf: 9, nr: 10, fb: .15, rb: .15, bf: 'body', br: 'body', sh: .17, hoodW: .78, hf: .15,
    hl: { t: 'aero', x: .13, y: .7, w: .14, h: .38, k: .015, k2: .015 }, gr: { t: 'upright', x: .13, w: .22, star: 1 }, tl7: { t: 'block', w: .07, h: .5 },
    fa: .95, wb: 2.8, pillar: 'black', mirror: 'body', mono: 1, eng: 'i6',
    hoodX: (c, car, g) => crease(c, g, [.26, .2]),
    extra: (c, car, g) => { for (const sy of [-1, 1]) { c.fillStyle = 'rgba(90,92,96,.55)'; c.fillRect(g.ra + .4, sy * (g.e(0) - .03) - .015, g.fa - g.ra - .8, .03); } },
    deckX: (c, car, g) => { c.fillStyle = 'rgba(0,0,0,.35)'; for (const sy of [-1, 1]) for (let k = 0; k < 5; k++) c.fillRect(-g.hl + .05, sy * (g.hw - .1 - k * .06), .06, .02); } }));

  def('skarv9', D4({ cf: 0.1, cr: 0.1, cowl: .33, ws: .45, roof: .8, back: .93, sg: .83, dM: .55, dR: .73, belt: .88, rw: .72, rwR: .68,
    nf: 10, nr: 9, tf: .03, fb: .16, rb: .16, bf: 'body', br: 'body', sh: .16, hoodW: .82, hf: .2, tb: .14, deckW: .8,
    hl: { t: 'rect', x: .13, y: .64, w: .11, h: .46, sig: 1 }, gr: { t: 'egg', x: .1, w: .17, badge: 1 }, tl7: { t: 'bar', w: .07, h: .92 },
    fa: .98, wb: 2.67, pillar: 'black', bp: .58, mirror: 'black', hingeF: 1, eng: 'i4', wipers: 1,
    extra: (c, car, g) => { for (const x of [g.hl - .09, -g.hl + .08]) { c.fillStyle = '#6a6e73'; c.fillRect(x - .014, -g.hw * .86, .028, g.hw * 1.72); } } }));

  def('covxj', D4({ cf: 0.2, cr: 0.16, cowl: .315, ws: .43, roof: .69, back: .775, sg: .7, dM: .53, dR: .68, belt: .86, rw: .66, rwR: .62,
    nf: 7, nr: 8, tf: .06, tr: .04, fb: .17, rb: .17, bf: 'chrome', br: 'chrome', bstrip: 1, bt: .11, sh: .19, hoodW: .74,
    hl: { t: 'round2', x: .2, y: .76, gap: .21 }, gr: { t: 'upright', x: .14, w: .26, badge: 1 }, tl7: { t: 'wrap', h: .42, w: .07 },
    fa: 1.0, wb: 2.87, chromeTrim: 1, mirror: 'body', antX: .2, eng: 'i6',
    hoodX: (c, car, g) => { crease(c, g, [.34, .2]); c.fillStyle = A.chrome(c, g.hf - .1, -.02, g.hf, .02); rr(c, g.hf - .12, -.02, .1, .04, .02); c.fill(); },
    deckX: (c, car, g) => { c.fillStyle = A.chrome(c, 0, -.4, 0, .4); c.fillRect(-g.hl + .22, -.45, .025, .9); } }));

  def('e3', D4({ cf: 0.12, cr: 0.1, cowl: .33, ws: .45, roof: .7, back: .79, sg: .71, dM: .55, dR: .7, belt: .87, rw: .68, rwR: .66,
    nf: 11, nr: 11, fb: .15, rb: .15, sh: .15, hoodW: .82, hf: .12,
    byYear: y => ({ bf: y < 1988 ? 'chrome5' : 'black', br: y < 1988 ? 'chrome5' : 'black' }),
    hl: { t: 'round2', x: .12, y: .76, gap: .18 }, gr: { t: 'kidney', x: .08 }, tl7: { t: 'block', w: .06, h: .38 },
    fa: .82, wb: 2.57, pillar: 'black', mirror: 'black', eng: 'i6', bchrome: 1 }));

  def('rabbit', { cf: 0.1, cr: 0.08, cowl: .37, ws: .48, roof: .82, back: .93, sg: .76, dR: .68, belt: .87, rw: .72, rwR: .7,
    nf: 14, nr: 16, fb: .13, rb: .13, sh: .16, hoodW: .82, hf: .1, tb: .1, deckW: .82,
    byYear: y => ({ bf: y < 1978 ? 'chrome5' : 'black', br: y < 1978 ? 'chrome5' : 'black', hl: y < 1981 ? { t: 'round', x: .1, y: .72 } : { t: 'rect', x: .1, y: .72, w: .09, h: .26 } }),
    gr: { t: 'bar', x: .06, w: .42, d: .05, badge: 1 }, tl7: { t: 'block', w: .06, h: .42 },
    fa: .82, wb: 2.4, pillar: 'black', mirror: 'black', eng: 'i4', rr: .08 });

  def('corsa', { cf: 0.1, cr: 0.1, cowl: .37, ws: .48, roof: .74, back: .91, sg: .72, dR: .66, belt: .86, rw: .68, rwR: .62,
    nf: 12, nr: 14, fb: .13, rb: .13, bf: 'black', br: 'black', sh: .16, hoodW: .8, hf: .11, tb: .1, deckW: .8,
    hl: { t: 'popup', x: .27, y: .64, w: .24, h: .3 }, gr: { t: 'slot', x: .05, w: .42, d: .04 }, tl7: { t: 'block', w: .06, h: .5 },
    fa: .86, wb: 2.4, pillar: 'black', mirror: 'black', eng: 'i4' });

  def('rota7', { cowl: .4, ws: .5, roof: .66, back: .88, sg: .66, dR: .64, belt: .82, rw: .6, rwR: .54,
    nf: 4.5, nr: 9, tf: .14, flares: [[-1.15, .04, .4]], fb: .12, rb: .12, bf: 'body', br: 'body', sh: .18, hoodW: .74, hf: .1, tb: .1, deckW: .76,
    hl: { t: 'popup', x: .38, y: .6, w: .3, h: .28 }, gr: { t: 'slot', x: .05, w: .5, d: .04 }, tl7: { t: 'bar', w: .06, h: .88 },
    fa: .95, wb: 2.43, two: 1, seatF: .5, pillar: 'black', mirror: 'body', eng: 'rotor', bkW: .05,
    hoodX: (c, car, g) => { c.fillStyle = '#121314'; rr(c, g.cowl + .35, -.16, .16, .32, .04); c.fill(); } });

  def('stahl944', { cowl: .4, ws: .5, roof: .64, back: .9, sg: .64, dR: .62, belt: .8, rw: .58, rwR: .52,
    nf: 5, nr: 8, tf: .12, flares: [[1.25, .06, .35], [-1.2, .07, .4]], fb: .12, rb: .12, bf: 'body', br: 'body', sh: .22, hoodW: .66, hf: .1, tb: .12, deckW: .74,
    hl: { t: 'popup', x: .4, y: .58, w: .28, h: .3 }, gr: { t: 'slot', x: .05, w: .5, d: .04 }, tl7: { t: 'bar', w: .06, h: .9 },
    fa: .9, wb: 2.4, two: 1, seatF: .5, pillar: 'black', mirror: 'body', eng: 'i4', bkW: .04,
    extra: (c, car, g) => { if (!off(car, 'trunk')) { c.fillStyle = '#121314'; rr(c, -g.hl + .16, -g.hw * .7, .07, g.hw * 1.4, .03); c.fill(); } } });

  // Dalmore DMC-12 (DeLorean): нержавейка без краски, двери-«крылья чайки», жалюзи на заднем стекле, мотор сзади
  def('dmc', { cf: 0.12, cr: 0.1, steel: 1, cowl: .42, ws: .52, roof: .66, back: .86, sg: .66, dR: .64, belt: .8, rw: .58, rwR: .56,
    nf: 9, nr: 12, tf: .1, fb: .12, rb: .12, bf: 'black', br: 'black', sh: .2, hoodW: .74, hf: .12, tb: .12, deckW: .78,
    hl: { t: 'rect2', x: .15, y: .72, gap: .17 }, gr: { t: 'slot', x: .07, w: .3, d: .05 }, tl7: { t: 'bar', w: .07, h: .9 },
    fa: .94, wb: 2.41, two: 1, seatF: .5, pillar: 'black', bp: 0, mirror: 'body', eng: 'v8', sunroof: 0,
    hoodX: (c, car, g) => { c.strokeStyle = 'rgba(0,0,0,.2)'; c.lineWidth = .012; c.beginPath(); c.moveTo(g.cowl - .05, 0); c.lineTo(g.hf - .1, 0); c.stroke(); },
    roofExtra: (c, car, g) => { c.strokeStyle = 'rgba(0,0,0,.4)'; c.lineWidth = .016; c.beginPath(); c.moveTo(g.roofR + .05, 0); c.lineTo(g.ws1 - .05, 0); c.stroke(); },
    extra: (c, car, g) => { c.save(); c.beginPath(); for (const p of g.outlinePts) c.lineTo(p[0], p[1]); c.closePath(); c.clip(); c.strokeStyle = 'rgba(255,255,255,.07)'; c.lineWidth = .006; for (let y = -g.hw; y < g.hw; y += .018) { c.beginPath(); c.moveTo(-g.hl, y); c.lineTo(g.hl, y + .01); c.stroke(); } c.restore(); c.fillStyle = '#16171a'; for (let k = 0; k < 7; k++) c.fillRect(g.roofR - .12 - k * .085, -g.rwR * .85, .04, g.rwR * 1.7); } });

  def('montaroX', null);

  // ======================================================================
  // 90-е и 2000-е
  // ======================================================================
  def('roadster', { cowl: .4, ws: .5, roof: .66, back: .7, sg: .66, dR: .64, belt: .8, rw: .58, rwR: .56,
    nf: 3.4, nr: 4.2, fb: .1, rb: .1, bf: 'body', br: 'body', sh: .18, hoodW: .7, hf: .12, tb: .1,
    hl: { t: 'popup', x: .32, y: .6, w: .26, h: .28 }, gr: { t: 'slot', x: .04, w: .34, d: .05 }, tl7: { t: 'block', w: .07, h: .46 },
    fa: .85, wb: 2.27, two: 1, seatF: .55, pillar: 'body', mirror: 'body', soft: 1, eng: 'i4', rr: .14 });

  def('n240', { cowl: .38, ws: .49, roof: .68, back: .84, sg: .68, dR: .64, belt: .83, rw: .62, rwR: .56,
    nf: 6, nr: 9, tf: .08, fb: .12, rb: .12, bf: 'body', br: 'body', sh: .17, hoodW: .78, hf: .1, tb: .1, deckW: .78,
    hl: { t: 'popup', x: .32, y: .62, w: .28, h: .3 }, gr: { t: 'slot', x: .05, w: .4, d: .04 }, tl7: { t: 'bar', w: .06, h: .9 },
    fa: .92, wb: 2.47, pillar: 'black', mirror: 'body', eng: 'i4' });

  def('civa', { cowl: .37, ws: .5, roof: .83, back: .95, sg: .8, dR: .69, belt: .85, rw: .66, rwR: .62,
    nf: 5, nr: 9, fb: .12, rb: .12, bf: 'body', br: 'body', sh: .15, hoodW: .82, hf: .1, tb: .08, deckW: .82,
    hl: { t: 'aero', x: .14, y: .66, w: .18, h: .4, k: .08 }, gr: { t: 'slot', x: .05, w: .3, d: .04 }, tl7: { t: 'block', w: .07, h: .46 },
    fa: .85, wb: 2.57, pillar: 'black', mirror: 'body', eng: 'i4', rr: .14 });

  def('sovereign', D4({ cowl: .31, ws: .42, roof: .65, back: .75, sg: .66, dM: .51, dR: .65, belt: .87, rw: .7, rwR: .68,
    nf: 6, nr: 8, fb: .15, rb: .15, bf: 'body', br: 'body', sh: .2, hoodW: .76, hf: .14,
    byYear: y => (y < 1998 ? { hl: { t: 'aero', x: .15, y: .68, w: .16, h: .4 }, gr: { t: 'egg', x: .09, w: .3 } } : { hl: { t: 'aero', x: .15, y: .68, w: .18, h: .42 }, gr: { t: 'egg', x: .1, w: .36, badge: 1 } }),
    tl7: { t: 'bar', w: .07, h: .9 }, fa: 1.05, wb: 2.91, pillar: 'black', bp: .51, mirror: 'black', bench: 1, eng: 'v8',
    hoodX: (c, car, g) => crease(c, g, [.24, .22]) }));

  def('sora', { cowl: .4, ws: .51, roof: .68, back: .79, sg: .68, dR: .65, belt: .8, rw: .58, rwR: .52,
    nf: 3.6, nr: 7, waist: .035, uw: -.05, flares: [[-1.2, .05, .45]], fb: .12, rb: .12, bf: 'body', br: 'body', sh: .2, hoodW: .74, hf: .1, tb: .1,
    hl: { t: 'aero', x: .2, y: .62, w: .26, h: .36, k: .1 }, gr: { t: 'slot', x: .04, w: .4, d: .05 }, tl7: { t: 'round2', x: .1, y: .62, gap: .22 },
    fa: .92, wb: 2.55, two: 1, pillar: 'black', mirror: 'body', eng: 'i6', targa: 0,
    byYear: y => ({}),
    hoodX: (c, car, g) => { for (const sy of [-1, 1]) { c.fillStyle = '#141516'; rr(c, g.cowl + .25, sy * .16 - .05, .22, .1, .03); c.fill(); } },
    extra: (c, car, g) => { if (!off(car, 'trunk')) wing(c, g, -g.hl + .2, g.hw * .86, P7.metal(car, 'trunk'), 1); } });
  S.sora.byYear = (y, car) => ({ targa: (car.seed >>> 2) % 2 });

  def('zeta', { cowl: .41, ws: .52, roof: .68, back: .8, sg: .68, dR: .65, belt: .8, rw: .58, rwR: .54,
    nf: 6, nr: 8, fb: .1, rb: .1, bf: 'body', br: 'body', sh: .2, hoodW: .72, hf: .1, tb: .1,
    hl: { t: 'aero', x: .22, y: .62, w: .28, h: .32, k: .12 }, gr: { t: 'slot', x: .04, w: .44, d: .04 }, tl7: { t: 'bar', w: .06, h: .92 },
    fa: .88, wb: 2.45, pillar: 'black', mirror: 'body', ttop: 1, sunroof: 0, eng: 'v8',
    hoodX: (c, car, g) => { for (const sy of [-1, 1]) line(c, [[g.cowl - .05, sy * .28], [g.hf - .2, sy * .18]], 'rgba(0,0,0,.25)', .016); } });

  def('pilgrim', D4({ cowl: .33, ws: .44, roof: .92, back: .97, sg: .87, dM: .55, dR: .73, belt: .85, rw: .68, rwR: .66,
    nf: 4, nr: 12, waist: .06, uw: .4, flares: [[1.3, .05, .5]], fb: .12, rb: .12, bf: 'body', br: 'body', sh: .24, hoodW: .66, hoodT: .05, hf: .1, tb: .07, deckW: .84,
    hl: { t: 'aero', x: .3, y: .72, w: .2, h: .26 }, gr: { t: 'upright', x: .06, w: .24 }, tl7: { t: 'vert' },
    fa: .86, wb: 2.62, pillar: 'black', bp: .57, mirror: 'black', eng: 'i4', rr: .16,
    hoodX: (c, car, g) => { c.fillStyle = A.chrome(c, 0, -.02, 0, .02); c.fillRect(g.cowl + .05, -.012, g.hf - g.cowl - .2, .024); } }));

  def('imprex', D4({ cowl: .34, ws: .46, roof: .71, back: .79, sg: .72, dM: .55, dR: .7, belt: .85, rw: .66, rwR: .62,
    nf: 5.5, nr: 8, fb: .12, rb: .12, bf: 'body', br: 'body', sh: .18, hoodW: .78, hf: .1, tb: .1,
    byYear: y => ({ hl: y < 2004 ? { t: 'cover', x: .2, y: .64, w: .24, h: .3 } : { t: 'aero', x: .17, y: .64, w: .2, h: .4, k: .08 } }),
    gr: { t: 'egg', x: .06, w: .22 }, tl7: { t: 'block', w: .07, h: .5 }, fa: .88, wb: 2.52, pillar: 'black', bp: .56, mirror: 'body', eng: 'flat4',
    hoodX: (c, car, g) => scoop(c, g.cowl + .55, .26, .4, P7.metal(car, 'hood'), 1),
    extra: (c, car, g) => { if (!off(car, 'trunk')) wing(c, g, -g.hl + .25, g.hw * .74, P7.metal(car, 'trunk'), 1); } }));

  def('outrider', D4({ cowl: .32, ws: .43, roof: .94, back: .975, sg: .9, dM: .54, dR: .71, belt: .88, rw: .74, rwR: .72,
    nf: 7, nr: 14, fb: .13, rb: .13, bf: 'gray', br: 'gray', sh: .17, hoodW: .8, hf: .1, tb: .07, deckW: .86,
    hl: { t: 'aero', x: .14, y: .66, w: .16, h: .4, k: .05 }, gr: { t: 'egg', x: .07, w: .26, badge: 1 }, tl7: { t: 'vert' },
    fa: .9, wb: 2.63, tp: .01, pillar: 'black', bp: .54, mirror: 'black', rack: 1, eng: 'flat4', rr: .12,
    extra: (c, car, g) => cladding(c, g, 'rgba(88,90,94,.9)', .05) }));

  def('gwag', D4({ cf: 0.07, cr: 0.06, cowl: .29, ws: .38, roof: .95, back: .975, sg: .93, dM: .53, dR: .72, belt: .9, rw: .8, rwR: .8,
    nf: 16, nr: 22, fb: .17, rb: .17, bf: 'chrome5', br: 'chrome5', sh: .19, hoodW: .8, hf: .14, tb: .07, deckW: .88,
    hl: { t: 'rect2', x: .14, y: .78, gap: .21 }, gr: { t: 'egg', x: .1, w: .44 }, tl7: { t: 'vert' },
    fa: .93, wb: 2.76, tp: .02, tw: .24, chromeTrim: 1, bp: .53, mirror: 'chrome', rack: 2, bench: 1, eng: 'v8', rr: .05,
    wood: (c, car, g, s, P) => P7.fx.woodSides(c, car, g, s, P) }));
  delete S.montaroX;
})(globalThis.WW);
