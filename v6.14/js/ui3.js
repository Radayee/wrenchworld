// WRENCHWORLD — интерфейс v5: заказ-наряд с 5 проекциями и слоями, кузов по панелям, тюнинг грейдами,
// мини-игры хозяина, поиск б/у по телефону, дебаг-меню.
(function (WW) {
  const U = WW.U, D = WW.D, C = WW.C, G = WW.G, O = WW.O, P = WW.P, R = WW.R, N = WW.N, B = WW.B, UI = WW.UI, MOD = WW.MOD;
  const A = UI.act, V = UI.views, $ = id => document.getElementById(id), h = U.esc, $m = U.money;
  const tip = t => ' data-tip="' + h(t) + '"';
  const btn = (label, a, data, cls, dis) => `<button class="btn ${cls || ''}" data-a="${a}" ${Object.entries(data || {}).map(([k, v]) => `data-${k}="${h(v)}"`).join(' ')} ${dis ? 'disabled' + tip(dis === true ? '' : dis) : ''}>${label}</button>`;

  // =====================================================================
  // заказ-наряд: 5 проекций, слои, состояние узлов цветом (как в Project Zomboid)
  // =====================================================================
  const BOX = {
    block: [[.08, .24, .3, .7, .28, .55]], head: [[.08, .24, .3, .7, .56, .66]], gasket: [[.08, .24, .3, .7, .54, .57]], intake: [[.1, .22, .62, .82, .5, .68]],
    fuel: [[.12, .2, .2, .38, .55, .68], [.74, .88, .3, .7, .16, .26]], ign: [[.05, .11, .25, .75, .5, .62]], cool: [[.005, .05, .15, .85, .3, .6]], lube: [[.08, .24, .32, .68, .19, .27]],
    exh: [[.2, .99, .36, .46, .1, .16]], turbo: [[.18, .24, .14, .3, .4, .55]], clutch: [[.24, .29, .38, .62, .25, .45]], gearbox: [[.29, .42, .4, .6, .2, .4]],
    drive: [[.42, .82, .46, .54, .15, .22], [.8, .88, .4, .6, .14, .28]], transfer: [[.42, .48, .4, .6, .18, .3]],
    fsusp: [[.12, .24, .06, .18, .15, .45], [.12, .24, .82, .94, .15, .45]], rsusp: [[.76, .88, .06, .18, .15, .45], [.76, .88, .82, .94, .15, .45]], steer: [[.16, .24, .2, .8, .25, .32]],
    pads: [[.16, .2, .02, .07, .17, .3], [.16, .2, .93, .98, .17, .3], [.8, .84, .02, .07, .17, .3], [.8, .84, .93, .98, .17, .3]],
    discs: [[.14, .22, .01, .04, .1, .36], [.14, .22, .96, .99, .1, .36], [.78, .86, .01, .04, .1, .36], [.78, .86, .96, .99, .1, .36]],
    brakes: [[.3, .36, .2, .3, .55, .62], [.2, .8, .08, .1, .2, .22]], wheels: [[.12, .26, 0, .1, 0, .3], [.12, .26, .9, 1, 0, .3], [.76, .9, 0, .1, 0, .3], [.76, .9, .9, 1, 0, .3]],
    start: [[.04, .1, .7, .86, .4, .55]], wiring: [[.3, .4, .2, .8, .55, .68], [.05, .95, .48, .52, .3, .32]],
    hl_fl: [[0, .04, .05, .2, .4, .5]], hl_fr: [[0, .04, .8, .95, .4, .5]], tl_rl: [[.96, 1, .05, .2, .42, .52]], tl_rr: [[.96, 1, .8, .95, .42, .52]],
    frame: [[.05, .95, .15, .25, .07, .13], [.05, .95, .75, .85, .07, .13]], interior: [[.34, .72, .14, .86, .3, .78]],
    // v6.0: новые узлы симулятора
    timing: [[.04, .08, .3, .7, .45, .68]], mounts: [[.15, .2, .2, .3, .25, .35], [.15, .2, .7, .8, .25, .35]], manifold: [[.12, .24, .72, .82, .38, .52]], fpump: [[.76, .82, .4, .5, .12, .2]],
    plugs: [[.1, .22, .3, .36, .66, .7]], wpump: [[.02, .06, .4, .6, .38, .5]], thermo: [[.06, .09, .42, .5, .58, .64]], oilpump: [[.1, .2, .42, .58, .14, .2]], diff: [[.8, .88, .42, .58, .14, .26]],
    fshock: [[.18, .22, .12, .18, .3, .62], [.18, .22, .82, .88, .3, .62]], rshock: [[.8, .84, .14, .2, .3, .58], [.8, .84, .8, .86, .3, .58]], pss: [[.03, .07, .68, .78, .42, .52]], mcyl: [[.28, .32, .22, .3, .6, .66]],
    rims: [[.15, .23, .02, .08, .06, .24], [.15, .23, .92, .98, .06, .24], [.79, .87, .02, .08, .06, .24], [.79, .87, .92, .98, .06, .24]], alt: [[.03, .08, .2, .3, .5, .6]], battery: [[.04, .12, .78, .9, .45, .58]],
    ecu: [[.32, .36, .7, .78, .55, .62]], gauges: [[.34, .38, .25, .45, .66, .74]], glass: [[.3, .36, .1, .9, .75, .95], [.9, .96, .15, .85, .6, .75]], hvac: [[.3, .34, .4, .6, .5, .6]]
  };
  const PBOX = { hood: [0, .3, .08, .92, .6, .65], roof: [.36, .72, .12, .88, .93, 1], trunk: [.82, 1, .1, .9, .6, .67], fl: [0, .3, 0, .07, .25, .62], fr: [0, .3, .93, 1, .25, .62],
    rl: [.72, 1, 0, .07, .25, .66], rr: [.72, 1, .93, 1, .25, .66], dfl: [.3, .51, 0, .06, .2, .72], dfr: [.3, .51, .94, 1, .2, .72], drl: [.51, .72, 0, .06, .2, .72], drr: [.51, .72, .94, 1, .2, .72], fbump: [0, .03, .04, .96, .14, .3], rbump: [.97, 1, .04, .96, .14, .3] };
  const LAYER = { 'Двигатель': 'eng', 'Трансмиссия': 'trans', 'Ходовая': 'susp', 'Колёса': 'susp', 'Электрика': 'elec', 'Кузов': 'body' };
  const LAYERS = [['body', 'Кузов'], ['eng', 'Двигатель'], ['trans', 'Трансмиссия'], ['susp', 'Подвеска и тормоза'], ['elec', 'Электрика']];
  const VIEWS = [['left', 'Слева'], ['right', 'Справа'], ['top', 'Сверху'], ['front', 'Спереди'], ['rear', 'Сзади']];
  const col = (mid, fog, gone) => gone ? '#1b1b1b' : fog > 60 ? '#6b7280' : 'hsl(' + Math.round(U.clamp(mid, 0, 100) * 1.2) + ',72%,46%)';
  UI.sub.bpView = UI.sub.bpView || 'left'; UI.sub.bpL = UI.sub.bpL || { body: 1, eng: 1, trans: 1, susp: 1, elec: 1 };
  R.drawBlueprint = function (cv, car) {
    const c = cv.getContext('2d'), w = cv.width, hh = cv.height, m = D.models[car.model], view = UI.sub.bpView, L = UI.sub.bpL;
    c.fillStyle = '#1E3A5F'; c.fillRect(0, 0, w, hh); c.strokeStyle = 'rgba(207,227,247,.06)'; c.lineWidth = 1; for (let x = 0; x < w; x += 20) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, hh); c.stroke(); } for (let y = 0; y < hh; y += 20) { c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke(); }
    const Hm = /pickup|suv|van|jeep/.test(m.body) ? 1.8 : m.body === 'roadster' ? 1.25 : 1.4, dims = { left: [m.L, Hm], right: [m.L, Hm], top: [m.L, m.W], front: [m.W, Hm], rear: [m.W, Hm] }[view];
    const sc = Math.min((w - 60) / dims[0], (hh - 50) / dims[1]), ox = (w - dims[0] * sc) / 2, oy = (hh - dims[1] * sc) / 2 + 8;
    // проекция бокса [x0,x1,y0,y1,z0,z1] в прямоугольник экрана
    const proj = b => { let a0, a1, b0, b1; if (view === 'left') { a0 = b[0] * m.L; a1 = b[1] * m.L; b0 = (1 - b[5]) * Hm; b1 = (1 - b[4]) * Hm; } else if (view === 'right') { a0 = (1 - b[1]) * m.L; a1 = (1 - b[0]) * m.L; b0 = (1 - b[5]) * Hm; b1 = (1 - b[4]) * Hm; } else if (view === 'top') { a0 = b[0] * m.L; a1 = b[1] * m.L; b0 = b[2] * m.W; b1 = b[3] * m.W; } else if (view === 'front') { a0 = (1 - b[3]) * m.W; a1 = (1 - b[2]) * m.W; b0 = (1 - b[5]) * Hm; b1 = (1 - b[4]) * Hm; } else { a0 = b[2] * m.W; a1 = b[3] * m.W; b0 = (1 - b[5]) * Hm; b1 = (1 - b[4]) * Hm; } return [ox + a0 * sc, oy + b0 * sc, Math.max(2, (a1 - a0) * sc), Math.max(2, (b1 - b0) * sc)]; };
    const depth = b => view === 'left' ? -(b[2] + b[3]) : view === 'right' ? (b[2] + b[3]) : view === 'top' ? (b[4] + b[5]) : view === 'front' ? -(b[0] + b[1]) : (b[0] + b[1]);
    // силуэт
    c.strokeStyle = '#CFE3F7'; c.lineWidth = 2; c.fillStyle = 'rgba(207,227,247,.07)';
    if (view === 'left' || view === 'right') { const sp = (R.SIDE && R.SIDE[m.body]) || [[0, .55], [.02, .74], [.27, .84], [.38, 1.34], [.68, 1.36], [.8, .9], [.98, .88], [1, .6]]; c.beginPath(); sp.forEach((p, i) => { const fx = view === 'left' ? p[0] : 1 - p[0], X = ox + fx * m.L * sc, Y = oy + (Hm - p[1] * Hm / 1.45) * sc; i ? c.lineTo(X, Y) : c.moveTo(X, Y); }); c.lineTo(ox + (view === 'left' ? 1 : 0) * m.L * sc, oy + Hm * sc * .85); c.lineTo(ox + (view === 'left' ? 0 : 1) * m.L * sc, oy + Hm * sc * .85); c.closePath(); c.fill(); c.stroke(); }
    else if (view === 'top') { c.beginPath(); c.roundRect(ox, oy, m.L * sc, m.W * sc, 18); c.fill(); c.stroke(); }
    else { c.beginPath(); c.moveTo(ox, oy + Hm * sc * .85); c.lineTo(ox, oy + Hm * sc * .45); c.lineTo(ox + m.W * sc * .14, oy + Hm * sc * .08); c.lineTo(ox + m.W * sc * .86, oy + Hm * sc * .08); c.lineTo(ox + m.W * sc, oy + Hm * sc * .45); c.lineTo(ox + m.W * sc, oy + Hm * sc * .85); c.closePath(); c.fill(); c.stroke(); }
    // узлы и панели
    const items = [];
    for (const id in car.nodes) { if (id === 'panels' || !BOX[id]) continue; const nd = D.nodes[id]; if (!L[LAYER[nd.lay || nd.g]]) continue; const n = car.nodes[id]; for (const b of BOX[id]) items.push({ b, id, n, name: nd.n, mid: (n.lo + n.hi) / 2, fog: n.hi - n.lo, gone: n.gone, body: id === 'frame' || id === 'interior' }); }
    if (L.body && car.body) for (const pid in car.body) { const p = car.body[pid], cnd = B.cond(p); items.push({ b: PBOX[pid] || PBOX.hood, id: pid, name: D.panels[pid].n, mid: cnd, fog: 0, panel: p, body: 1 }); }
    items.sort((a, b2) => (a.panel ? 0 : 1) - (b2.panel ? 0 : 1) || depth(a.b) - depth(b2.b));
    UI.bpHits = [];
    for (const it of items) {
      const r = proj(it.b); c.globalAlpha = it.panel ? .38 : .9; c.fillStyle = col(it.mid, it.fog, it.gone); c.fillRect(r[0], r[1], r[2], r[3]);
      if (it.fog > 25 && it.fog <= 60) { c.save(); c.beginPath(); c.rect(r[0], r[1], r[2], r[3]); c.clip(); c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = 1; for (let x = r[0] - r[3]; x < r[0] + r[2]; x += 5) { c.beginPath(); c.moveTo(x, r[1] + r[3]); c.lineTo(x + r[3], r[1]); c.stroke(); } c.restore(); }
      c.globalAlpha = 1; c.strokeStyle = 'rgba(10,20,35,.7)'; c.lineWidth = 1; c.strokeRect(r[0] + .5, r[1] + .5, r[2] - 1, r[3] - 1);
      if (it.gone) { c.strokeStyle = '#ff5a4d'; c.beginPath(); c.moveTo(r[0], r[1]); c.lineTo(r[0] + r[2], r[1] + r[3]); c.moveTo(r[0] + r[2], r[1]); c.lineTo(r[0], r[1] + r[3]); c.stroke(); }
      UI.bpHits.push({ r, it });
    }
    c.fillStyle = '#CFE3F7'; c.font = '11px system-ui'; c.textAlign = 'left'; c.fillText(WW.I18n.text(m.make.toUpperCase() + ' ' + m.name.toUpperCase() + ' · ' + car.year + ' · ' + VIEWS.find(v => v[0] === view)[1].toUpperCase()), 10, 15);
    c.textAlign = 'right'; c.fillText(WW.I18n.text('VIN ' + car.vin), w - 10, 15);
    // легенда
    const lg = [['#6b7280', 'неизвестно'], ['hsl(0,72%,46%)', '0%'], ['hsl(60,72%,46%)', '50%'], ['hsl(120,72%,46%)', '100%']]; let lx = 10; c.textAlign = 'left';
    for (const g of lg) { c.fillStyle = g[0]; c.fillRect(lx, hh - 16, 12, 10); c.fillStyle = '#CFE3F7'; c.fillText(WW.I18n.text(g[1]), lx + 16, hh - 7); lx += 26 + c.measureText(WW.I18n.text(g[1])).width; }
    // v6.4: клик по узлу на схеме — перейти к нему в списке узлов наряда и мигнуть рамкой
    if (!cv.dataset.clk) { cv.dataset.clk = 1; cv.style.cursor = 'pointer'; cv.addEventListener('click', e => { const rc = cv.getBoundingClientRect(), x = (e.clientX - rc.left) * cv.width / rc.width, y = (e.clientY - rc.top) * cv.height / rc.height; let hit = null; for (const k of UI.bpHits || []) if (x >= k.r[0] && x <= k.r[0] + k.r[2] && y >= k.r[1] && y <= k.r[1] + k.r[3]) hit = k; if (!hit || hit.it.body) return; const root = cv.closest('.panel, #panel, .pbody') || document; const el = root.querySelector('[data-nd="' + hit.it.id + '"]') || document.querySelector('[data-nd="' + hit.it.id + '"]'); if (!el) return; el.scrollIntoView({ behavior: 'smooth', block: 'center' }); el.classList.remove('ndblink'); void el.offsetWidth; el.classList.add('ndblink'); setTimeout(() => el.classList.remove('ndblink'), 2200); }); }
    if (!cv.dataset.hov) { cv.dataset.hov = 1; cv.addEventListener('mousemove', e => { const rc = cv.getBoundingClientRect(), x = (e.clientX - rc.left) * cv.width / rc.width, y = (e.clientY - rc.top) * cv.height / rc.height; let hit = null; for (const k of UI.bpHits || []) if (x >= k.r[0] && x <= k.r[0] + k.r[2] && y >= k.r[1] && y <= k.r[1] + k.r[3]) hit = k; if (!hit) { cv.dataset.tip = ''; return; } const it = hit.it; cv.dataset.tip = it.panel ? it.name + ' — ' + Math.round(it.mid) + '%\nВмятины: ' + Math.round(100 - it.panel.dent) + '% · краска ' + Math.round(it.panel.paint) + '% · ржавчина ' + Math.round(it.panel.rust) + '%' : it.name + ' — ' + (it.gone ? 'снят' : it.fog > 60 ? 'состояние неизвестно' : Math.round(it.n.lo) + '–' + Math.round(it.n.hi) + '%') + (it.n && it.n.grade ? '\nГрейд: ' + D.grades[it.n.grade].n : ''); }); }
  };
  UI.bpControls = function () {
    return `<div class="row sm" style="margin:6px 0 4px">${VIEWS.map(v => `<button class="btn sm ${UI.sub.bpView === v[0] ? 'on' : ''}" data-a="bpView" data-v="${v[0]}">${v[1]}</button>`).join('')}<span style="width:10px"></span><span class="mut">Слои:</span>${LAYERS.map(l => `<button class="btn sm ${UI.sub.bpL[l[0]] ? 'on' : ''}" data-a="bpLayer" data-v="${l[0]}">${l[1]}</button>`).join('')}</div>`;
  };
  A.bpView = d => { UI.sub.bpView = d.v; }; A.bpLayer = d => { UI.sub.bpL[d.v] = UI.sub.bpL[d.v] ? 0 : 1; };
  const baseCar = V.car; V.car = function (id) { return baseCar(id).replace(/<canvas class="bp" data-bp="(\d+)" width="700" height="250"[^>]*><\/canvas>/, (s0, cid) => UI.bpControls() + `<canvas class="bp" data-bp="${cid}" width="760" height="300" style="margin:2px 0 8px"></canvas>`); };

  // =====================================================================
  // наряд: проекции, кузов по панелям, тюнинг грейдами, б/у по телефону
  // =====================================================================
  const baseOrder = V.order;
  // выбор цвета краски (только у своих машин; клиентские красим в родной цвет)
  UI.paintPick = o => {
    if (o.type !== 'own') return '<span class="mut sm">Цвет у клиентской машины — родной.</span>';
    const car = WW.S.cars[o.car], cur = UI.paintHex || '';
    return `<label class="sm">Цвет краски: <select data-c="pcol"><option value="">как у кузова (${h(car.colorName || 'родной')})</option>${D.paintColors.map(c => `<option value="${c[1]}" ${cur === c[1] ? 'selected' : ''}>${h(c[0])}</option>`).join('')}</select></label>${cur ? `<span style="display:inline-block;width:14px;height:14px;border-radius:3px;border:1px solid #888;background:${cur};vertical-align:middle"></span>` : ''}`;
  };
  A.pcol = (d, el) => { UI.paintHex = el.value || null; };
  V.order = function (id) {
    const S = WW.S, o = S.orders[id]; let s = baseOrder(id); if (!o) return s; const car = S.cars[o.car];
    s = s.replace('<h3>Гипотезы</h3>', `<h3>Заказ-наряд: схема машины</h3>${UI.bpControls()}<canvas class="bp" data-bp="${car.id}" width="760" height="280" style="margin:2px 0 6px"></canvas><h3>Гипотезы</h3>`);
    if (!o.syms.length && s.indexOf('data-bp=') < 0) s = s.replace('<h3>Узлы: известное состояние</h3>', `<h3>Заказ-наряд: схема машины</h3>${UI.bpControls()}<canvas class="bp" data-bp="${car.id}" width="760" height="280"></canvas><h3>Узлы: известное состояние</h3>`);
    if (s.indexOf('data-bp=') < 0) s = s.replace('<h3>Узлы', `<h3>Заказ-наряд: схема машины</h3>${UI.bpControls()}<canvas class="bp" data-bp="${car.id}" width="760" height="280"></canvas><h3>Узлы`);
    const edit = o.type === 'own' || o.stage === 'diag' || o.stage === 'work' || o.stage === 'parts';
    // кузов
    if (car.body && edit) {
      const s0 = s;   // блок «Кузов по панелям» ставим перед сметой, а не после неё
      s = '';
      s += `<h3>Кузов по панелям</h3><div class="row sm" style="flex-wrap:wrap;gap:6px">${UI.paintPick(o)}${btn('🎨 Покрасить кузов целиком', 'bjob', { o: o.id, k: 'paintall', p: '*' }, 'sm pri').replace('<button', '<button' + tip(D.bodyWork.paintall.d + '\nПоэтому дешевле и быстрее, чем красить каждую панель отдельно.' + (O.why(o, { kind: 'body', key: 'paintall', panel: '*' }) ? '\n⛔ ' + O.why(o, { kind: 'body', key: 'paintall', panel: '*' }) : '')))}</div><table class="sm"><tr><th>Панель</th><th>Вмятины</th><th>Краска</th><th>Ржавчина</th><th>Итог</th><th>Работы</th></tr>`;
      for (const pid of B.panelIds(car)) { const p = car.body[pid]; if (!p) continue; const cnd = B.cond(p), bar = (v, good) => `<div class="bar" style="width:56px"><i style="left:0;width:${v}%;background:${good ? D.condOf(v).c : D.condOf(100 - v).c}"></i></div>`;
        const b2 = (key, lbl) => { const why = O.why(o, { kind: 'body', key, panel: pid }); return `<button class="btn sm" data-a="bjob" data-o="${o.id}" data-k="${key}" data-p="${pid}" ${why ? 'disabled' : ''}${tip(D.bodyWork[key].n + ': ' + D.bodyWork[key].d + (why ? '\n⛔ ' + why : '') + (D.bodyWork[key].mg ? '\nЕсли работает хозяин — мини-игра, за хороший результат бонус к качеству.' : ''))}>${lbl}</button>`; };
        s += `<tr><td>${p.color && p.color !== car.color ? `<span title="Другой цвет" style="display:inline-block;width:11px;height:11px;border-radius:2px;border:1px solid #888;background:${p.color};margin-right:4px"></span>` : ''}${h(D.panels[pid].n)}${p.off ? ' <span class="bad">снята</span>' : ''}${p.orig ? '' : ' <span class="mut"' + tip('Не родная: ' + D.grades[p.grade || 'oem'].n) + '>◇</span>'}</td><td>${bar(100 - p.dent, false)}</td><td>${bar(p.paint, true)}</td><td>${bar(p.rust, false)}</td><td><b style="color:${D.condOf(cnd).c}">${Math.round(cnd)}%</b></td><td>${b2('dent', '🔨')}${b2('derust', '🧽')}${b2('paint', '🎨')}${b2('swap', '⇄')}${(() => { const k = (WW.S.panelParts || []).filter(x => x.model === car.model && x.panel === pid && !x.haul && !O.itemBusy(x.id) && x.truth >= O.JUNK_T).length; return `<button class="btn sm" data-a="bjob" data-o="${o.id}" data-k="swap" data-p="${pid}" ${k ? '' : 'disabled'}${tip(k ? 'Поставить панель со склада: ' + k + ' шт. подходит к этой машине.' : 'На складе нет подходящей панели. Снять её можно с другой своей машины кнопкой 🔧.')}>📦${k ? ' ' + k : ''}</button>`; })()}${o.type === 'own' ? b2('remove', '🔧') : ''}</td></tr>`; }
      s += `</table><div class="sm mut">🔨 рихтовка · 🧽 зачистка ржавчины · 🎨 покраска (без покрасочного поста не выше ${B.paintCap()}%) · ⇄ заменить панель (новая, б/у по телефону или со склада) · 📦 поставить панель со склада (число — сколько подходит) · 🔧 снять панель на склад. Мини-игры: ${WW.S.set.mg === false ? 'выключены' : 'включены'} — ${btn(WW.S.set.mg === false ? 'включить' : 'выключить', 'mgToggle', {}, 'sm')}</div>`;
      s = s0.indexOf('<h3>Смета и работы</h3>') >= 0 ? s0.replace('<h3>Смета и работы</h3>', s + '<h3>Смета и работы</h3>') : s0 + s;
    }
    if (C.noOEM(car) && s.indexOf('<h3>Смета и работы</h3>') >= 0) s = s.replace('<h3>Смета и работы</h3>', `<div class="sm" style="margin:6px 0;padding:6px 8px;border:1px solid var(--ln);border-radius:6px">⚠ Для ${h(D.models[car.model].make + ' ' + D.models[car.model].name)} новые OEM-детали больше не делают: модель снята с производства в ${D.models[car.model].y[1]} году, прошло больше ${C.OEM_YEARS} лет. Остались аналоги, б/у и NOS по телефону.</div><h3>Смета и работы</h3>`);
    // тюнинг — детали другого грейда
    if (o.type === 'own') {
      s += '<h3>Тюнинг: детали премиум и гоночного грейда</h3><div class="sm mut" style="margin-bottom:4px">Тюнинг — это не «плюс к мощности», а другие детали для этой же машины: премиум даёт +4% мощности или сцепления на узел, гоночный — +8%, но жёстче, громче и дороже.</div><table class="sm">';
      for (const nid in D.perfNode) { const n = car.nodes[nid]; if (!n) continue; const pr = gr => Math.round(D.nodes[nid].part * C.model(car).pm * G.px() * D.grades[gr].price); s += `<tr><td>${h(D.nodes[nid].n)}</td><td><span class="pill" style="border-color:${D.grades[n.grade].c}">${D.grades[n.grade].icon} ${D.grades[n.grade].short}</span></td><td class="mut">${{ hp: 'мощность', grip: 'сцепление', brake: 'торможение' }[D.perfNode[nid]]}</td><td>${['sport', 'race'].map(gr => btn(D.grades[gr].short + ' ' + $m(pr(gr)), 'tuneJob', { o: o.id, n: nid, g: gr }, 'sm', n.grade === gr ? 'уже стоит' : O.why(o, { kind: 'replace', node: nid }) || null)).join(' ')}</td></tr>`; }
      s += '</table>';
    }
    // б/у по телефону
    if (edit) s += `<h3>Б/у по телефону</h3><div class="row sm">Нужна деталь: <select id="useNode"><optgroup label="Узлы">${C.nodeIds(car).filter(nid => D.nodes[nid].repl).map(nid => `<option value="${nid}">${h(D.nodes[nid].n)}</option>`).join('')}</optgroup>${car.body ? `<optgroup label="Кузовные панели">${B.panelIds(car).map(pid => `<option value="p:${pid}">${h(D.panels[pid].n)}</option>`).join('')}</optgroup>` : ''}</select>${btn('📞 Обзвонить разборки и объявления', 'usedOpen', { o: o.id }, 'sm pri')}<span class="mut">по телефону могут и приврать — в обе стороны</span></div>`;
    return s;
  };
  // замена панели: окно выбора, что ставить: со склада, новую (грейд) или б/у по телефону
  MOD.swap = function (o, pid) {
    const S = WW.S, car = S.cars[o.car], m = C.model(car), pd = D.panels[pid], px = G.px();
    const stock = (S.panelParts || []).filter(x => x.model === car.model && x.panel === pid && !x.haul && !O.itemBusy(x.id)).sort((a, b) => b.truth - a.truth);
    const gs = ['econ', 'analog', 'oem', 'sport'].concat(o.type === 'own' ? ['race'] : []).filter(g => !(g === 'oem' && C.noOEM(car)));
    let s = `<h2>⇄ ${h(pd.n)} на ${h(C.short(car))}</h2><p class="sm mut">Что ставим вместо текущей панели?</p><h3>📦 Со склада</h3>`;
    if (stock.length) {
      s += '<table class="sm">';
      for (const x of stock) { const junk = x.truth < O.JUNK_T; s += `<tr><td>${x.color ? `<span style="display:inline-block;width:12px;height:12px;border-radius:3px;border:1px solid #888;background:${x.color};vertical-align:middle"></span> ` : ''}<b>${x.nos ? 'NOS, новая' : Math.round(x.truth) + '%'}</b> <span class="mut">${h(x.from || '')}</span></td><td>${btn('Поставить', 'swStock', { o: o.id, p: pid, id: x.id }, 'sm pri', junk ? 'сначала восстанови панель на складе' : null)}</td></tr>`; }
      s += '</table>';
    } else s += '<p class="sm mut">Подходящих панелей на складе нет. Снять панель со своей машины можно кнопкой 🔧, привезти б/у можно обзвоном.</p>';
    s += '<h3>Новая деталь</h3><table class="sm">';
    for (const g of gs) { const gr = D.grades[g], price = Math.round(pd.part * m.pm * px * gr.price), why = O.why(o, { kind: 'body', key: 'swap', panel: pid, grade: g }); s += `<tr><td><span class="pill" style="border-color:${gr.c}">${gr.icon} ${gr.short}</span></td><td class="mut">состояние ≈ ${gr.st[0]}–${gr.st[1]}%</td><td>${$m(price)}</td><td>${btn('Заказать', 'swGrade', { o: o.id, p: pid, g }, 'sm', why || null)}</td></tr>`; }
    s += '</table>';
    s += `<h3>📞 Б/у</h3><div class="row sm">Обзвон разборок и частников: могут приврать, бывает NOS.<span style="flex:1"></span>${btn('Обзвонить', 'swPhone', { o: o.id, p: pid }, 'sm pri')}</div><div class="row" style="margin-top:10px"><span style="flex:1"></span>${btn('Закрыть', 'mResume')}</div>`;
    MOD.show(s, 'mwide', 'swap');
  };
  const swapAdd = (o, sp) => { const why = O.why(o, sp); if (why || !O.addJob(o, sp)) { G.toast('Нельзя: ' + (why || 'недоступно на этой стадии') + '.', 'bad'); return; } MOD.hide(); };
  A.swStock = d => { const o = WW.S.orders[+d.o]; if (o) swapAdd(o, { kind: 'body', key: 'swap', panel: d.p, grade: 'used', panelPart: +d.id }); };
  A.swGrade = d => { const o = WW.S.orders[+d.o]; if (o) swapAdd(o, { kind: 'body', key: 'swap', panel: d.p, grade: d.g }); };
  A.swPhone = d => { const o = WW.S.orders[+d.o]; if (o) MOD.used(o, 'p:' + d.p); };
  A.bjob = d => {
    const o0 = WW.S.orders[+d.o];
    if (o0 && d.k === 'swap') { MOD.swap(o0, d.p); return; }
    {
    } const o = WW.S.orders[+d.o]; if (!o) return; const sp = { kind: 'body', key: d.k, panel: d.p, grade: d.k === 'swap' ? (UI.swapGrade || (o.type === 'own' ? 'oem' : O.defGrade(o))) : null }; const why = O.why(o, sp); if (why || !O.addJob(o, sp)) G.toast('Нельзя: ' + (why || 'недоступно на этой стадии') + '.', 'bad'); };
  A.tuneJob = d => { const o = WW.S.orders[+d.o]; if (!o) return; const sp = { kind: 'replace', node: d.n, grade: d.g }; const why = O.why(o, sp); if (why || !O.addJob(o, sp)) G.toast('Нельзя: ' + (why || 'недоступно') + '.', 'bad'); };
  A.mgToggle = () => { WW.S.set.mg = WW.S.set.mg === false; };
  A.usedOpen = d => { const o = WW.S.orders[+d.o], el = $('useNode'); if (o && el) MOD.used(o, el.value); };

  // ---------- модалка поиска б/у ----------
  MOD.used = function (o, node) {
    const S = WW.S, car = S.cars[o.car], offers = B.offersToday(car.model, node, car), cour = B.courier(), ppl = S.pawns.filter(p => p.state === 'work' && !p.arriveAt), isP = node.startsWith('p:'), pid = isP ? node.slice(2) : null;
    const job = isP ? o.jobs.find(j => j.kind === 'body' && j.key === 'swap' && j.panel === pid && (j.status === 'prop' || j.status === 'ready')) : o.jobs.find(j => j.node === node && j.kind === 'replace' && (j.status === 'prop' || j.status === 'ready'));
    const draw = () => {
      let s = `<h2>📞 Б/у: ${h(isP ? D.panels[pid].n : D.nodes[node].n)} на ${h(C.short(car))}</h2><p class="sm mut">Звонок — бесплатно. Продавцы называют состояние на глаз, а некоторые — врут. «Торговля» хозяина помогает услышать фальшь. Контакты неизменны до конца дня. ${cour ? 'Есть разъездная машина: деталь заберёт сотрудник, бесплатно. Поздно вечером поедет утром.' : 'Разъездной машины нет: привезут завтра утром, доставка платная.'}${job ? ' Позиция в наряде сразу станет «б/у, заказана», а после привоза деталь встанет на машину.' : ''}</p><table class="sm"><tr><th>Кто</th><th>Езды</th><th>Состояние со слов</th><th>Цена</th><th></th></tr>`;
      for (const of of offers) {
        s += `<tr${of.taken ? ' class="mut"' : ''}><td><b>${h(of.who)}</b>${of.called && of.nos ? ' <span class="pill g">NOS</span>' : ''}${of.called && of.panel && of.color ? ` <span title="Цвет" style="display:inline-block;width:12px;height:12px;border-radius:3px;border:1px solid #888;background:${of.color};vertical-align:middle"></span> <span class="mut">${h((D.paintColors.find(c => c[1] === of.color) || ['цвет'])[0])}</span>` : ''}${of.called ? `<div class="mut">«${h(of.line)}» — <i>${h(of.read)}</i></div>` : ''}</td><td>${of.dist} мин</td><td>${of.called ? (of.nos ? '<b>новая</b>' : '<b>' + of.stated + '%</b>') : '—'}</td><td>${of.called ? $m(of.price) : '—'}</td><td>${of.taken ? '<span class="pill g">уже заказали</span>' : of.called ? btn('Сбить цену', 'uHag', { id: of.id }, 'sm', of.haggled ? 'уже торговались' : null) + ' ' + btn(cour ? 'Забрать' : 'Доставка ' + $m(B.deliveryFee(of)), 'uGet', { id: of.id }, 'sm pri', cour && !ppl.length ? 'некого послать' : null) : btn('📞 Позвонить', 'uCall', { id: of.id }, 'sm')}</td></tr>`;
      }
      s += `</table><div class="row" style="margin-top:8px">${cour ? `Кто поедет: <select id="uWho">${ppl.map(p => `<option value="${p.id}">${h(p.name)}</option>`).join('')}</select>` : ''}<span style="flex:1"></span>${btn('Закрыть', 'mResume')}</div>`;
      MOD.show(s, 'mwide', 'used');
    };
    A.uCall = d => { const of = offers.find(x => x.id === +d.id); if (of) { of.called = true; of.read = B.read(of); WW.A.play('ping'); } draw(); };
    A.uHag = d => { const of = offers.find(x => x.id === +d.id); if (of) G.toast(B.haggle(of) ? 'Уступили: теперь ' + $m(of.price) + '.' : '«Не, дешевле не отдам».', 'info'); draw(); };
    A.uGet = d => { const of = offers.find(x => x.id === +d.id), w = $('uWho'); if (of && !of.taken && (w || !cour) && B.fetch(of, w ? +w.value : null, o.id, job && job.id)) MOD.hide(); };
    draw();
  };

  // =====================================================================
  // мини-игры хозяина: покраска, ржавчина, рихтовка
  // =====================================================================
  const GW = 128, GH = 72;   // v6.11: сетка вдвое мельче — картинка гладкая, кисть точнее
  // v6.1: цвет — настоящий цвет машины (панели), рихтовка снова пиксельная, при покраске старый слой светлее, новый темнее,
  // потёки — тёмный оттенок выбранного цвета. Первая встреча с игрой (в каждой мажорной версии) — правила и отсчёт 10 с; пауза открывает правила.
  const hex2 = h0 => { const n = parseInt(String(h0 || '#b4322b').replace('#', '').padEnd(6, '0').slice(0, 6), 16); return [n >> 16, (n >> 8) & 255, n & 255]; };
  const mixC = (c0, k) => { const [r0, g0, b0] = hex2(c0), f = v => Math.round(k >= 0 ? v + (255 - v) * k : v * (1 + k)); return `rgb(${f(r0)},${f(g0)},${f(b0)})`; };
  const MGKEY = t => 'ww_mg_seen_v' + (WW.VERSION ? WW.VERSION[0] : 6) + '_' + t;
  WW.on('minigame', e => {
    const S = WW.S, prac = e.practice;   // v6.9.4: тренировка из обучения — без наряда, результат никуда не идёт
    const o = prac ? null : S.orders[e.o], j = prac ? { name: 'тренировка' } : o && o.jobs.find(x => x.id === e.j); if (!j) return; const car = prac ? prac.car : S.cars[o.car];
    const played = () => { (WW.S.qf = WW.S.qf || {})['mg_' + e.type] = 1; };
    const M6 = WW.MG61 || {}, NEW = M6[e.type] && M6.HOW && M6.HOW[e.type];
    const title = NEW ? M6.TITLE[e.type] : { paint: '🎨 Покраска', rust: '🧽 Зачистка ржавчины', dent: '🔨 Рихтовка' }[e.type];
    const how = NEW ? M6.HOW[e.type] : { paint: 'Зажми мышь и води пистолетом. Старый слой — светлый, новая краска ложится темнее. Нужен ровный слой без светлых проплешин; самые тёмные пятна — потёки. Если слой ровный, можно отпустить мышь — игра закончится досрочно. 20 секунд.', rust: 'Зажми мышь и води болгаркой по рыжим пятнам. Не задерживайся на чистом металле — прожжёшь насквозь. Сняла всю ржу — игра закончится сама. 16 секунд.', dent: 'Бей молотком (клик) в центр вмятины — тёмные пятна. Удар мимо вмятины выбивает горб (светлое пятно). 12 секунд.' }[e.type];
    MOD.show(`<div class="row"><h2 style="flex:1">${title}: ${h(j.name)}</h2><span class="pill">${h(C.short(car))}</span></div><div class="row" style="gap:8px;align-items:flex-start"><p class="sm" style="flex:1;margin:4px 0">${how} <span class="mut">${prac ? 'Это тренировка: результат никуда не идёт.' : 'Это делает хозяин сам — за чистую работу бонус к качеству и скорости. Выключить мини-игры можно в наряде или в «Финансах».'}</span></p><button class="btn" id="mgPause" data-a="mgPause" title="Пауза: правила">⏸ Пауза</button></div><canvas id="mg" width="768" height="432" style="width:100%;border-radius:8px;background:#22252a;cursor:crosshair;touch-action:none;image-rendering:pixelated"></canvas><div class="timer"><i id="mgT" style="width:100%"></i></div><div class="row"><span id="mgS" class="b"></span><span style="flex:1"></span>${btn(prac ? 'Пропустить' : 'Пропустить (без бонуса)', 'mgSkip', {}, 'sm')}</div>`, 'mwide', 'mg');
    const cv = $('mg'), c = cv.getContext('2d'), cw = cv.width / GW, ch = cv.height / GH, cells = new Float32Array(GW * GH), heat = new Float32Array(GW * GH), BRX = e.type === 'paint' ? 12 : 9, BRY = e.type === 'paint' ? 8.3 : 6.2;   // v6.11: кисть меньше прежней (была 1/8 ширины панели, стала около 1/11)  // у краскопульта кисть шире: панель целиком красится за 9–11 с
    const G6 = NEW ? M6[e.type](cv, c, car, j) : null, tl = G6 ? G6.tl : e.type === 'rust' ? 16 : e.type === 'paint' ? 20 : 12;
    let down = false, mx = 0, my = 0, done = false, holes = 0, bulges = 0, hits = 0, play = 0, last = performance.now();
    // правила: новичку — 10 секунд на чтение, поле заблокировано; пауза — в любой момент
    let seen = false; try { seen = !!localStorage.getItem(MGKEY(e.type)); localStorage.setItem(MGKEY(e.type), '1'); } catch (er) { }
    let intro = seen ? 0 : 10, paused = false;
    const hold = () => intro > 0 || paused;
    A.mgPause = () => { if (done || intro > 0) return; paused = !paused; down = false; const b = $('mgPause'); if (b) b.textContent = paused ? '▶ Продолжить' : '⏸ Пауза'; };
    WW.mgCells = cells;   // для тестов: можно обнулить ржу и проверить досрочное завершение
    const r = Math.random;
    const pc = j.panel && car.body && car.body[j.panel] && car.body[j.panel].color, baseCol = pc || car.color || '#b4322b';
    const newCol = j.color ? (Array.isArray(j.color) ? j.color[1] : j.color) : baseCol;
    const PAINT = { old: mixC(baseCol, .45), thin: mixC(newCol, .2), good: mixC(newCol, -.12), thick: mixC(newCol, -.35), run: mixC(newCol, -.62) };
    const rgbA = s0 => { const m0 = /rgb\((\d+),(\d+),(\d+)\)/.exec(s0); return m0 ? [+m0[1], +m0[2], +m0[3]] : hex2(s0); }, lerpC = (a0, b0, k) => [a0[0] + (b0[0] - a0[0]) * k, a0[1] + (b0[1] - a0[1]) * k, a0[2] + (b0[2] - a0[2]) * k];
    const rrPath = (cc, x, y, w, hh, rad) => { cc.beginPath(); cc.moveTo(x + rad, y); cc.arcTo(x + w, y, x + w, y + hh, rad); cc.arcTo(x + w, y + hh, x, y + hh, rad); cc.arcTo(x, y + hh, x, y, rad); cc.arcTo(x, y, x + w, y, rad); cc.closePath(); };
    const offCv = document.createElement('canvas'); offCv.width = GW; offCv.height = GH; const off = offCv.getContext('2d');
    const noise = new Float32Array(GW * GH); { const n0 = new Float32Array(GW * GH).map(() => Math.random() - .5); for (let yy = 0; yy < GH; yy++) for (let xx = 0; xx < GW; xx++) { let a0 = 0, k0 = 0; for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) { const X = xx + dx, Y = yy + dy; if (X >= 0 && Y >= 0 && X < GW && Y < GH) { a0 += n0[Y * GW + X]; k0++; } } noise[yy * GW + xx] = a0 / k0 * 2.2; } }   // зерно ржавчины крупнее клетки
    const grain = document.createElement('canvas'); grain.width = cv.width; grain.height = cv.height; { const gc = grain.getContext('2d'), gd = gc.createImageData(grain.width, grain.height); for (let k = 0; k < gd.data.length; k += 4) { const v0 = Math.random() < .5 ? 0 : 255; gd.data[k] = gd.data[k + 1] = gd.data[k + 2] = v0; gd.data[k + 3] = Math.random() * 14; } gc.putImageData(gd, 0, 0); }
    // форма панели — скруглённый прямоугольник; клетки вне формы не считаются
    const inside = (gx, gy) => { const x = (gx + .5) / GW, y = (gy + .5) / GH; return x > .06 && x < .94 && y > .08 && y < .92; };
    const dents = [], drips = [];
    if (e.type === 'rust') for (let k = 0; k < 7; k++) { const cx = .12 + r() * .76, cy = .15 + r() * .7, rad = .05 + r() * .08; for (let gy = 0; gy < GH; gy++) for (let gx = 0; gx < GW; gx++) { const dx = (gx + .5) / GW - cx, dy = ((gy + .5) / GH - cy) * .56, d2 = Math.hypot(dx, dy); if (d2 < rad && inside(gx, gy)) cells[gy * GW + gx] = Math.max(cells[gy * GW + gx], 1 - d2 / rad * .5); } }
    if (e.type === 'dent') for (let k = 0; k < 5; k++) { const dx = .15 + r() * .7, dy = .2 + r() * .6; dents.push({ x: dx, y: dy, d: .6 + r() * .4, rad: .06 + r() * .05 }); }
    const wasR = Uint8Array.from(cells, v => v > 0 ? 1 : 0);
    const total = (() => { let n = 0; for (let gy = 0; gy < GH; gy++) for (let gx = 0; gx < GW; gx++) if (inside(gx, gy)) n++; return n; })(), rust0 = cells.reduce((a, b) => a + b, 0);
    const pos = ev => { const rc = cv.getBoundingClientRect(); mx = (ev.clientX - rc.left) / rc.width; my = (ev.clientY - rc.top) / rc.height; };
    cv.addEventListener('pointerdown', ev => { pos(ev); if (hold() || done) return; down = true; if (G6) G6.down(mx, my); else if (e.type === 'dent') hammer(); });
    const upH = () => { if (down && G6 && G6.up) G6.up(); down = false; }; window.addEventListener('pointerup', upH); cv.addEventListener('pointermove', pos);
    function hammer() {
      hits++; WW.A.play('stamp'); let any = false;
      for (const dn of dents) { const d = Math.hypot(mx - dn.x, (my - dn.y) * .56); if (d < dn.rad * 1.4) { any = true; dn.d = Math.max(0, dn.d - (.42 * (1 - d / (dn.rad * 1.4))) - .05); } }
      if (!any) { bulges++; dents.push({ x: mx, y: my, d: -.35, rad: .03 }); }
    }
    const score = () => {
      if (G6) return G6.score();
      if (e.type === 'paint') { let good = 0, runs = 0; for (let i = 0; i < cells.length; i++) { const gx = i % GW, gy = Math.floor(i / GW); if (!inside(gx, gy)) continue; if (cells[i] > .7 && cells[i] < 1.8) good++; if (cells[i] > 2.2) runs++; } return U.clamp((good / total - runs / total * 2) / .96, 0, 1); }  // 96% ровного слоя уже считается за 100%
      if (e.type === 'rust') { const left = cells.reduce((a, b) => a + b, 0); return U.clamp((left <= 0 ? 1 : Math.min(.99, 1 - left / Math.max(1, rust0))) - holes * .07, 0, 1); }
      let res = 0; for (const dn of dents) res += Math.abs(dn.d); return U.clamp(1 - res / 4 - bulges * .06, 0, 1);
    };
    const finish = sc => { if (done) return; done = true; window.removeEventListener('pointerup', upH); played(); if (!prac) B.mgResult(e.o, e.j, sc); const tx = sc > .85 ? 'Шедевр!' : sc > .65 ? 'Хорошо' : sc > .4 ? 'Сойдёт' : 'Так себе'; $('mgS').textContent = tx + ' — ' + Math.round(sc * 100) + '%' + (prac ? '' : '. Качество +' + Math.round(sc * 22)); WW.A.play(sc > .65 ? 'win' : 'done'); setTimeout(() => MOD.hide(), 1100); };
    A.mgSkip = () => { if (done) return; done = true; window.removeEventListener('pointerup', upH); played(); const o2 = prac ? null : WW.S.orders[e.o], j2 = o2 && o2.jobs.find(x => x.id === e.j); if (j2) j2.interv = 'done'; MOD.hide(); };
    const rulesOverlay = () => {
      c.fillStyle = 'rgba(10,12,14,.82)'; c.fillRect(0, 0, cv.width, cv.height);
      c.fillStyle = '#ffd36b'; c.font = '800 22px system-ui'; c.textAlign = 'center'; c.textBaseline = 'top'; c.fillText(I18 ? I18('Правила') : 'Правила', cv.width / 2, 28);
      c.fillStyle = '#e9e7e0'; c.font = '500 17px system-ui'; c.textAlign = 'left'; const words = (I18 ? I18(how) : how).split(' '); let line = '', y = 70;
      for (const w of words) { const t = line ? line + ' ' + w : w; if (c.measureText(t).width > cv.width - 120) { c.fillText(line, 60, y); y += 24; line = w; } else line = t; } if (line) c.fillText(line, 60, y);
      if (intro > 0) { c.fillStyle = '#ffb300'; c.font = '900 120px system-ui'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(String(Math.ceil(intro)), cv.width / 2, cv.height - 110); c.fillStyle = '#9aa0a6'; c.font = '600 14px system-ui'; c.fillText(I18 ? I18('Игра начнётся через') : 'Игра начнётся через', cv.width / 2, cv.height - 190); }
      else { c.fillStyle = '#9aa0a6'; c.font = '600 16px system-ui'; c.textAlign = 'center'; c.fillText(I18 ? I18('Пауза. Нажми «Продолжить».') : 'Пауза. Нажми «Продолжить».', cv.width / 2, cv.height - 60); }
    };
    const I18 = WW.I18n && WW.I18n.text ? (t => WW.I18n.text(t)) : null;
    MOD.timers.push(setInterval(() => {
      if (done) return; const now = performance.now(), dtr = Math.min(.1, (now - last) / 1000); last = now;
      if (intro > 0) intro = Math.max(0, intro - dtr); else if (!paused) play += dtr;
      const el = play, dt = .033; $('mgT').style.width = Math.max(0, 100 - el / tl * 100) + '%';
      const gx = Math.floor(mx * GW), gy = Math.floor(my * GH), on = down && !hold();
      if (G6) { if (!hold()) G6.step(dtr, on, mx, my); G6.draw(); }
      else {
        if (on && e.type !== 'dent') for (let yy = gy - Math.ceil(BRY); yy <= gy + Math.ceil(BRY); yy++) for (let xx = gx - BRX; xx <= gx + BRX; xx++) { if (xx < 0 || yy < 0 || xx >= GW || yy >= GH || !inside(xx, yy)) continue; const d = Math.hypot((xx - gx) / BRX, (yy - gy) / BRY); if (d > 1) continue; const i = yy * GW + xx;
          if (e.type === 'paint') { cells[i] += dt * 5 * (1 - d * d * .85); /* v6.11: мягкий край факела */ if (cells[i] > 2.4 && !drips.some(q => Math.abs(q.x - xx) < 7 && Math.abs(q.y0 - yy) < 6) && r() < .012) drips.push({ x: xx, y0: yy, len: 1, w: .7 + r() * .6 }); }
          else { if (cells[i] > 0) cells[i] = Math.max(0, cells[i] - dt * 2.2 * (1 - d * .6)); else if (d < .5) { heat[i] += dt * 1.3; if (heat[i] > 1 && heat[i] < 50) { heat[i] = 99; holes += .25; if (Math.abs(holes - Math.round(holes)) < .01) WW.A.play('bad'); } } } }
        if (e.type === 'rust' && on && Math.random() < .5) WW.A.play('weld');
        for (const q of drips) if (q.len < 13 && r() < .09) q.len++;
        // v6.11: рисование гладкое: поле считается в маленьком холсте и растягивается со сглаживанием, сверху металл — блик, зерно и тень кромки
        const img = off.createImageData(GW, GH), px8 = img.data, cOld = rgbA(PAINT.old), cThin = rgbA(PAINT.thin), cGood = rgbA(PAINT.good), cThick = rgbA(PAINT.thick), cRun = rgbA(PAINT.run), cBase = rgbA(baseCol);
        const hgt = e.type === 'dent' ? new Float32Array(GW * GH) : null;
        if (hgt) for (const dn of dents) { const R0 = dn.rad * 1.4, x0 = Math.max(0, Math.floor((dn.x - R0) * GW)), x1 = Math.min(GW - 1, Math.ceil((dn.x + R0) * GW)), y0 = Math.max(0, Math.floor((dn.y - R0 / .56) * GH)), y1 = Math.min(GH - 1, Math.ceil((dn.y + R0 / .56) * GH));
          for (let yy = y0; yy <= y1; yy++) for (let xx = x0; xx <= x1; xx++) { const d = Math.hypot((xx + .5) / GW - dn.x, ((yy + .5) / GH - dn.y) * .56); if (d < R0) { const k = Math.cos(d / R0 * Math.PI / 2); hgt[yy * GW + xx] -= dn.d * k * k; } } }
        for (let yy = 0; yy < GH; yy++) for (let xx = 0; xx < GW; xx++) {
          const i = yy * GW + xx, v = cells[i], o4 = i * 4; let col;
          if (e.type === 'paint') { // плавный переход между слоями: тонко → ровно → толсто → потёк
            col = v < .3 ? lerpC(cOld, cThin, v / .3) : v < .7 ? lerpC(cThin, cGood, (v - .3) / .4) : v < 1.8 ? cGood : v < 2.2 ? lerpC(cGood, cThick, (v - 1.8) / .4) : lerpC(cThick, cRun, Math.min(1, (v - 2.2) / .6));
          } else if (e.type === 'rust') {
            if (heat[i] > 50) col = [14, 12, 11]; else if (v > 0) { const n = noise[i]; col = [110 + v * 60 + n * 30, 58 + v * 18 + n * 12, 20 + n * 8]; } else if (heat[i] > .5 || wasR[i]) { const n = noise[i]; col = [168 + n * 30, 172 + n * 28, 176 + n * 26]; } else col = cBase;
          } else { // рихтовка: свет сверху-слева, наклон вмятины даёт тень и блик
            const hx = (hgt[yy * GW + Math.min(GW - 1, xx + 1)] - hgt[yy * GW + Math.max(0, xx - 1)]), hy = (hgt[Math.min(GH - 1, yy + 1) * GW + xx] - hgt[Math.max(0, yy - 1) * GW + xx]), sh = U.clamp((hx + hy) * 3.2, -1, 1);
            col = sh > 0 ? lerpC(cBase, [255, 255, 255], sh * .45) : lerpC(cBase, [0, 0, 0], -sh * .55);
          }
          px8[o4] = col[0]; px8[o4 + 1] = col[1]; px8[o4 + 2] = col[2]; px8[o4 + 3] = 255;
        }
        { // сглаживание 3×3 по полю: края пятен и слоёв мягкие, без «лесенки»
          const src = Uint8ClampedArray.from(px8);
          for (let yy = 0; yy < GH; yy++) for (let xx = 0; xx < GW; xx++) { let r0 = 0, g0 = 0, b0 = 0, n0 = 0; for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const X = xx + dx, Y = yy + dy; if (X < 0 || Y < 0 || X >= GW || Y >= GH) continue; const k = (Y * GW + X) * 4, wgt = dx || dy ? 1 : 2; r0 += src[k] * wgt; g0 += src[k + 1] * wgt; b0 += src[k + 2] * wgt; n0 += wgt; } const k = (yy * GW + xx) * 4; px8[k] = r0 / n0; px8[k + 1] = g0 / n0; px8[k + 2] = b0 / n0; }
        }
        off.putImageData(img, 0, 0);
        c.fillStyle = '#22252a'; c.fillRect(0, 0, cv.width, cv.height);
        const X0 = .06 * cv.width, Y0 = .08 * cv.height, PW = .88 * cv.width, PH = .84 * cv.height;
        c.save(); rrPath(c, X0, Y0, PW, PH, 18); c.clip();
        c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high'; c.drawImage(offCv, 0, 0, GW, GH, 0, 0, cv.width, cv.height);
        if (e.type === 'paint') for (const q of drips) { // потёк: от толстого слоя вниз стекает струйка, внизу собирается капля; мокрый блик сбоку
          const x = (q.x + .5) * cw, y = (q.y0 - .5) * ch, L = Math.max(1.5, q.len) * ch, w = q.w * cw * 1.25;
          c.fillStyle = PAINT.run; c.globalAlpha = .9; c.beginPath(); c.moveTo(x - w * 1.2, y); c.quadraticCurveTo(x - w * .4, y + L * .3, x - w * .42, y + L * .85); c.lineTo(x + w * .42, y + L * .85); c.quadraticCurveTo(x + w * .4, y + L * .3, x + w * 1.2, y); c.closePath(); c.fill(); c.beginPath(); c.arc(x, y + L * .85, w * .72, 0, 7); c.fill();
          c.globalAlpha = .35; c.fillStyle = '#fff'; c.beginPath(); c.ellipse(x - w * .3, y + L * .82, w * .22, w * .35, 0, 0, 7); c.fill(); c.globalAlpha = 1; }
        c.globalAlpha = .55; c.drawImage(grain, 0, 0, cv.width, cv.height); c.globalAlpha = 1;
        const gl = c.createLinearGradient(X0, Y0, X0 + PW * .7, Y0 + PH); gl.addColorStop(0, 'rgba(255,255,255,.16)'); gl.addColorStop(.35, 'rgba(255,255,255,.03)'); gl.addColorStop(.36, 'rgba(255,255,255,0)'); gl.addColorStop(1, 'rgba(0,0,0,.18)'); c.fillStyle = gl; c.fillRect(X0, Y0, PW, PH);
        c.restore();
        c.strokeStyle = 'rgba(0,0,0,.55)'; c.lineWidth = 3; rrPath(c, X0, Y0, PW, PH, 18); c.stroke(); c.strokeStyle = 'rgba(255,255,255,.12)'; c.lineWidth = 1; rrPath(c, X0 + 2, Y0 + 2, PW - 4, PH - 4, 16); c.stroke();
        // курсор: конус краскопульта, диск болгарки, боёк молотка
        const cx0 = mx * cv.width, cy0 = my * cv.height;
        if (e.type === 'paint') { if (on) { c.fillStyle = 'rgba(255,255,255,.12)'; c.beginPath(); c.ellipse(cx0, cy0, BRX * cw, BRY * ch, 0, 0, 7); c.fill(); } c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = 1.5; c.setLineDash([5, 4]); c.beginPath(); c.ellipse(cx0, cy0, BRX * cw, BRY * ch, 0, 0, 7); c.stroke(); c.setLineDash([]); }
        else if (e.type === 'rust') { c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = 2; c.beginPath(); c.arc(cx0, cy0, BRY * ch, 0, 7); c.stroke(); c.beginPath(); c.arc(cx0, cy0, 4, 0, 7); c.stroke(); if (on) { c.strokeStyle = 'rgba(255,190,80,.8)'; c.lineWidth = 1; for (let k = 0; k < 5; k++) { const a0 = r() * 7, l0 = BRY * ch; c.beginPath(); c.moveTo(cx0 + Math.cos(a0) * l0, cy0 + Math.sin(a0) * l0); c.lineTo(cx0 + Math.cos(a0) * (l0 + 10 + r() * 14), cy0 + Math.sin(a0) * (l0 + 10 + r() * 14)); c.stroke(); } } }
        else { c.strokeStyle = 'rgba(255,255,255,.8)'; c.lineWidth = 2; c.beginPath(); c.arc(cx0, cy0, 11, 0, 7); c.moveTo(cx0 - 16, cy0); c.lineTo(cx0 + 16, cy0); c.moveTo(cx0, cy0 - 16); c.lineTo(cx0, cy0 + 16); c.stroke(); }
      }
      if (hold()) rulesOverlay();
      const sc = score(); $('mgS').textContent = hold() ? (intro > 0 ? 'Читай правила — старт через ' + Math.ceil(intro) + ' с' : 'Пауза') : G6 ? G6.status() + ' · ' + Math.round(sc * 100) + '%' : (e.type === 'paint' ? 'Ровный слой: ' : e.type === 'rust' ? 'Зачищено: ' : 'Выправлено: ') + Math.round(sc * 100) + '%' + (holes ? ' · прожогов ' + Math.ceil(holes) : '') + (bulges ? ' · горбов ' + bulges : '');
      if (hold()) return;
      if (el >= tl || (G6 && G6.done()) || (!G6 && e.type === 'dent' && dents.every(dn => Math.abs(dn.d) < .06)) || (!G6 && e.type === 'rust' && cells.every(v => v <= 0)) || (!G6 && e.type === 'paint' && sc >= 1 && !down)) finish(!G6 && e.type === 'rust' ? Math.max(sc, 1 - holes * .07) : sc);
    }, 33));
    MOD.onKey = k => { if (hold()) return; if (k === ' ') down = !down; };
  });

  // =====================================================================
  // дебаг-меню: ` или Ё
  // =====================================================================
  const DBG = WW.DBG = {};
  DBG.ok = () => { try { return sessionStorage.getItem('ww_dbg') === '1'; } catch (e) { return !!DBG.mem; } };
  DBG.open = function () {
    if (!WW.S || !WW.started) return;
    if (!DBG.ok()) { MOD.show(`<h2>🔧 Дебаг-меню</h2><p class="sm mut">Только для тестирования. Введи пароль.</p><div class="row"><input type="password" id="dbgPw" style="width:140px" autofocus> ${btn('Открыть', 'dbgPw', {}, 'pri')}</div><div id="dbgErr" class="bad sm"></div>`, '', 'dbg'); setTimeout(() => { const el = $('dbgPw'); if (el) { el.focus(); el.addEventListener('keydown', ev => { if (ev.key === 'Enter') A.dbgPw(); }); } }, 30); return; }
    const S = WW.S, sel = WW.R.sel && WW.R.sel[0] === 'c' ? S.cars[+WW.R.sel.slice(1)] : null;
    const b = (t, a, data) => btn(t, a, data || {}, 'sm');
    MOD.show(`<h2>🔧 Дебаг-меню</h2><div class="col"><div>${WW.regions.debug().map(k=>b("▶ "+k,"map613",{k})).join(" ")}</div>
      <div class="row"><b style="width:90px">Деньги</b>${b('+$1 000', 'dbg', { k: 'm1' })}${b('+$10 000', 'dbg', { k: 'm10' })}${b('Долг = 0', 'dbg', { k: 'loan' })}</div>
      <div class="row"><b style="width:90px">Время</b>${b('→ 12:00', 'dbg', { k: 't12' })}${b('→ 18:55', 'dbg', { k: 't19' })}${b('Следующий день', 'dbg', { k: 'day' })}${b('→ суббота', 'dbg', { k: 'sat' })}</div>
      <div class="row"><b style="width:90px">Клиенты</b>${Object.keys(D.arch).map(k => b(D.arch[k].n.split(' ')[0], 'dbg', { k: 'cl', a: k })).join('')}</div>
      <div class="row"><b style="width:90px">Симптом</b><select id="dbgSym">${Object.keys(D.sym).map(k => `<option value="${k}">${h(D.sym[k].n)}</option>`).join('')}</select>${b('Клиент с этим', 'dbg', { k: 'sym' })}</div>
      <div class="row"><b style="width:90px">Машины</b>${b('Своя машина в проекты', 'dbg', { k: 'car' })}${b('Наводка на сарай', 'dbg', { k: 'barn' })}${b('Аукцион сейчас', 'dbg', { k: 'auc' })}</div>
      <div class="row"><b style="width:90px">Выбранная</b>${sel ? h(C.short(sel)) : '<span class="mut">кликни машину на карте</span>'} ${b('Всё известно', 'dbg', { k: 'reveal' })}${b('Узлы 100%', 'dbg', { k: 'fix' })}${b('Узлы 15%', 'dbg', { k: 'wreck' })}</div>
      <div class="row"><b style="width:90px">Люди</b>${b('Навыки 20', 'dbg', { k: 'skills' })}${b('+3 кандидата', 'dbg', { k: 'cands' })}${b('Настроение 90', 'dbg', { k: 'mood' })}</div>
      <div class="row"><b style="width:90px">Репутация</b>${b('100', 'dbg', { k: 'rep' })}${b('Событие', 'dbg', { k: 'ev' })}</div>
      <div class="row"><b style="width:90px">Склад</b>${b('+5 б/у деталей', 'dbg', { k: 'parts' })}${b('+все запчасти в трейлер', 'dbg', { k: 'spares' })}${b('Отходы ×20', 'dbg', { k: 'waste' })}</div>
      <div class="row"><b style="width:90px">Мини-игры</b>${b('Покраска', 'dbg', { k: 'mg', a: 'paint' })}${b('Ржавчина', 'dbg', { k: 'mg', a: 'rust' })}${b('Рихтовка', 'dbg', { k: 'mg', a: 'dent' })}${b('Электрика', 'dbg', { k: 'mg', a: 'elec' })}${b('Колесо', 'dbg', { k: 'mg', a: 'torque' })}${b('Тормоза', 'dbg', { k: 'mg', a: 'bleed' })}</div>
      <div class="row"><b style="width:90px">Прочее</b>${b('Гонка сегодня', 'dbg', { k: 'race' })}${b('Бесплатная стройка: ' + (S.freeBuild ? 'вкл' : 'выкл'), 'dbg', { k: 'free' })}${b('Пропустить обучение', 'dbg', { k: 'tut' })}</div>
      </div><div class="row" style="margin-top:10px"><span class="mut sm">Горячая клавиша: \` или Ё</span><span style="flex:1"></span>${btn('Закрыть', 'mResume')}</div>`, 'mwide', 'dbg');
    DBG.sel = sel;
  };
  const pwHash = t => { let a = 0xdeadbeef, b = 0x41c6ce57; for (let i = 0; i < t.length; i++) { const k = t.charCodeAt(i); a = Math.imul(a ^ k, 2654435761); b = Math.imul(b ^ k, 1597334677); } a = Math.imul(a ^ (a >>> 16), 2246822507) ^ Math.imul(b ^ (b >>> 13), 3266489909); b = Math.imul(b ^ (b >>> 16), 2246822507) ^ Math.imul(a ^ (a >>> 13), 3266489909); return (4294967296 * (2097151 & b) + (a >>> 0)).toString(36); };
  A.dbgPw = () => { const el = $('dbgPw'); if (el && pwHash('wrench-dbg:' + el.value) === '1m7dygpedr5') { try { sessionStorage.setItem('ww_dbg', '1'); } catch (e) { DBG.mem = 1; } DBG.open(); } else { const er = $('dbgErr'); if (er) er.textContent = 'Неверный пароль.'; } };
  A.dbg = d => {
    const S = WW.S, k = d.k, car = DBG.sel, px = G.px();
    if (k === 'm1') G.money(1000, 'misc'); if (k === 'm10') G.money(10000, 'misc'); if (k === 'loan') S.loan.bal = 0;
    if (k === 't12') S.min = Math.max(S.min, 720); if (k === 't19') S.min = 1135; if (k === 'day') { MOD.hide(); S.min = 1139.9; return; }
    if (k === 'sat') { while (G.dow() !== 5) { S.day++; } WW.M.mkRace(); G.toast('Перемотали на субботу (день ' + (S.day + 1) + ').', 'info'); }
    if (k === 'cl') O.arrive({ type: 'client', min: S.min, arch: d.a });
    if (k === 'sym') { const sym = $('dbgSym').value, nd = Object.keys(D.sym[sym].c)[0]; O.arrive({ type: 'client', min: S.min, fault: { node: nd, sym } }); }
    if (k === 'car') { const sl = G.freeSlot(['proj', 'yard']); if (sl) { const c2 = C.gen({ model: U.pick(Object.keys(D.models).filter(id => D.models[id].y[0] <= S.year)), quality: 'private', owner: 'player' }); c2.cost = 0; G.send(c2, sl.id); } }
    if (k === 'barn') WW.E.defs.barn.run(); if (k === 'auc') { WW.M.mkAuction(); S.auction.open = S.min; S.auction.close = S.min + 180; }
    if (car && k === 'reveal') { for (const id in car.nodes) C.exact(car, id); for (const z of D.rustIds) { car.rust[z].lo = Math.floor(car.rust[z].r); car.rust[z].hi = Math.ceil(car.rust[z].r); } car.known.vin = car.known.accident = car.known.rollback = true; }
    if (car && (k === 'fix' || k === 'wreck')) { for (const id in car.nodes) { if (car.nodes[id].gone) continue; car.nodes[id].t = k === 'fix' ? 100 : 15; C.exact(car, id); } if (car.body) for (const pid in car.body) Object.assign(car.body[pid], k === 'fix' ? { dent: 100, paint: 100, rust: 0 } : { dent: 30, paint: 20, rust: 60 }); B.sync(car); C.refreshFaults(car); }
    if (k === 'skills') for (const p of S.pawns) for (const s in p.skills) p.skills[s] = 20;
    if (k === 'cands') { for (let i = 0; i < 3; i++) S.cands.push(P.mk(U.pick(['mech', 'body', 'recep', 'appr']))); }
    if (k === 'mood') for (const p of S.pawns) P.think(p, 'dbg', 'Дебаг-радость', 40, 3);
    if (k === 'rep') for (const r in S.rep) S.rep[r] = 100;
    if (k === 'ev') { const ids = Object.keys(WW.E.defs); WW.E.fire(U.pick(ids)); }
    if (k === 'parts') for (let i = 0; i < 5; i++) S.parts.push({ id: S.nextId++, node: U.pick(D.nodeIds.filter(n => D.nodes[n].repl && !D.nodes[n].stat)), model: U.pick(Object.keys(D.models)), grade: 'used', t: U.rf(10, 80), reps: 2, from: 'дебаг' });
    if (k === 'spares') { const ch = WW.RC.champ(); for (const s2 in D.spares) ch.spares[s2] = (ch.spares[s2] || 0) + 3; }
    if (k === 'waste') for (const t in D.waste) WW.X.add(t, 20);
    if (k === 'mg') { MOD.hide(); const o = Object.values(S.orders)[0] || O.create(Object.values(S.cars).find(c2 => c2.owner === 'player') || Object.values(S.cars)[0], null, 'own'); const j = { id: S.nextId++, kind: 'body', key: d.a, name: 'Тест мини-игры', panel: 'dfl', status: 'doing', sk: 'body' }; o.jobs.push(j); WW.emit('minigame', { o: o.id, j: j.id, type: d.a }); setTimeout(() => { o.jobs = o.jobs.filter(x => x !== j); if (!o.jobs.length && o.type === 'own') O.drop(o, false); }, 60000); return; }
    if (k === 'race') { const r = S.race || (WW.M.mkRace(), S.race); r.day = S.day; G.toast('Этап клубной серии перенесён на сегодня.', 'info'); }
    if (k === 'free') S.freeBuild = !S.freeBuild;
    if (k === 'tut') { S.tutor = null; S.set.tut = false; WW.emit('tutorEnd'); }
    G.toast('Дебаг: готово.', 'info'); DBG.open();
  };
  document.addEventListener('keydown', e => { if ((e.key === '`' || e.key === 'ё' || e.key === 'Ё') && !/INPUT|SELECT|TEXTAREA/.test(e.target.tagName)) { e.preventDefault(); e.stopPropagation(); if (MOD.open && MOD.key === 'dbg') MOD.hide(); else if (!MOD.open) DBG.open(); } }, true);
  // бесплатная стройка из дебага
  const basePlace = N.place; N.place = function (t, x, y, r) { if (WW.S && WW.S.freeBuild) { const m = WW.S.money; WW.S.money = 1e9; const w = basePlace(t, x, y, r); WW.S.money = m; return w; } return basePlace(t, x, y, r); };
})(globalThis.WW);
