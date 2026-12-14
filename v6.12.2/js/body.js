// WRENCHWORLD — кузов по панелям, кузовные работы, мини-игры хозяина, поиск б/у деталей по телефону.
(function (WW) {
  const U = WW.U, D = WW.D, C = WW.C, N = WW.N, O = WW.O, M = WW.M, B = WW.B = {};
  const G = () => WW.G, P = () => WW.P;
  const TWO = { coupe: 1, hatch: 1, roadster: 1, bug: 1, prewar: 1, jeep: 1, pickup: 1 };
  B.panelIds = car => D.panelIds.filter(id => !(TWO[D.models[car.model].body] && (id === 'drl' || id === 'drr')));
  B.cond = p => p.off ? 0 : U.clamp(Math.min(p.dent, p.paint * .6 + 40) - p.rust * .7, 0, 100);

  // ---------- кузов экземпляра ----------
  B.gen = function (car, r) {
    if (car.body) return; r = r || Math.random; const age = Math.max(0, WW.S.year - car.year), body = {};
    for (const id of B.panelIds(car)) {
      const z = D.panels[id].zone, zr = z ? car.rust[z].r : 0;
      body[id] = { dent: U.clamp(100 - (r() < .25 ? 15 + r() * 40 : r() * 12), 5, 100), paint: U.clamp(100 - age * 2.2 - r() * 20 + (car.detail || 0) * 10, 8, 100), rust: z ? U.clamp(zr * (.6 + r() * .8), 0, 100) : (r() < .1 ? r() * 20 : 0), grade: 'oem', orig: true };
    }
    if (car.hidden && car.hidden.accident) { const map = { farch: ['fl', 'fr'], rarch: ['rl', 'rr'], doors: ['dfl', 'dfr', 'trunk'] }, ids = (map[car.hidden.accident] || ['fl']).filter(x => body[x]); const id = ids[Math.floor(r() * ids.length)] || 'fl'; if (body[id]) { body[id].orig = false; body[id].paint = Math.max(body[id].paint, 70); if (!car.hidden.bondo) body[id].dent = Math.min(body[id].dent, 55); } }
    car.body = body; B.sync(car);
  };
  // кузовной узел «Панели и краска» = среднее состояние панелей; косметическая ржавчина зон = средняя ржавчина их панелей
  // ржавчины меньше 5% не бывает: после ремонта и при создании округляем до нуля
  B.snapRust = function (car) {
    if (car.rust) for (const z in car.rust) { const R = car.rust[z]; if (R.r <= 5) { R.r = 0; R.lo = 0; R.hi = Math.min(R.hi, 1); } }
    if (car.body) for (const id in car.body) { if (car.body[id].rust <= 5) car.body[id].rust = 0; if (car.body[id].dent < 100 && car.body[id].dent >= 95) car.body[id].dent = 100; }   // вмятин меньше 5% не бывает: считаем панель ровной
  };
  B.sync = function (car) {
    if (!car.body) return; const n = car.nodes.panels, zs = {}; let s = 0, k = 0;
    for (const id in car.body) { const p = car.body[id]; s += B.cond(p); k++; const z = D.panels[id].zone; if (z) (zs[z] = zs[z] || []).push(p.rust); }
    if (n && !n.gone && k) { const was = n.t; n.t = U.clamp(s / k, 1, 100); if (n.hi - n.lo < 12 || Math.abs(was - n.t) > 1) { n.lo = Math.max(0, Math.floor(n.t) - 3); n.hi = Math.min(100, Math.ceil(n.t) + 3); } }
    for (const z in zs) { const R = car.rust[z]; R.r = zs[z].reduce((a, b) => a + b, 0) / zs[z].length; if (R.r <= 5) R.r = 0; if (R.lo > R.r) R.lo = Math.floor(R.r); if (R.hi < R.r) R.hi = Math.ceil(R.r); }
  };
  // ---------- разноцветные панели и машины после ДТП ----------
  const WZ = {
    front: { pan: ['hood', 'fbump', 'fl', 'fr'], near: ['dfl', 'dfr'], nodes: ['cool', 'hl_fl', 'hl_fr'], heavy: ['fsusp', 'steer', 'start'], n: 'спереди' },
    rear:  { pan: ['trunk', 'rbump', 'rl', 'rr'], near: ['drl', 'drr'], nodes: ['tl_rl', 'tl_rr', 'exh'], heavy: ['rsusp', 'fuel'], n: 'сзади' },
    sideL: { pan: ['dfl', 'drl', 'fl', 'rl'], near: ['roof'], nodes: ['wheels'], heavy: ['fsusp', 'rsusp', 'steer'], n: 'слева' },
    sideR: { pan: ['dfr', 'drr', 'fr', 'rr'], near: ['roof'], nodes: ['wheels'], heavy: ['fsusp', 'rsusp', 'steer'], n: 'справа' }
  };
  B.wreck = function (car, r, force) {
    const kind = force && force.k || U.pick(['front', 'front', 'rear', 'sideL', 'sideR'], r), z = WZ[kind], heavy = force && force.sev ? force.sev === 'heavy' : r() < .45, good = force && force.base ? force.base === 'good' : r() < .6;
    const pans = z.pan.filter(id => car.body[id]), near = z.near.filter(id => car.body[id]);
    for (const id in car.body) {
      const p = car.body[id], zn = D.panels[id].zone;
      if (good) { p.dent = U.rf(90, 100, r); p.paint = U.rf(78, 98, r); p.rust = 0; }
      else if (zn) { const R = Math.max(car.rust[zn].r, U.rf(25, 65, r)); car.rust[zn].r = R; p.rust = U.clamp(R * U.rf(.6, 1.4, r), 0, 100); p.paint = U.rf(10, 45, r); }
      else { p.rust = r() < .5 ? U.rf(0, 30, r) : 0; p.paint = U.rf(10, 50, r); }
    }
    if (good) for (const zn in car.rust) if (['farch', 'rarch', 'doors'].includes(zn)) car.rust[zn].r = 0;
    for (const id of pans) { const p = car.body[id]; p.dent = heavy ? U.rf(4, 26, r) : U.rf(30, 58, r); p.paint = Math.min(p.paint, U.rf(18, 55, r)); p.orig = true; }
    for (const id of near) { const p = car.body[id]; p.dent = Math.min(p.dent, heavy ? U.rf(45, 75, r) : U.rf(70, 92, r)); p.paint = Math.min(p.paint, U.rf(35, 70, r)); }
    const brk = z.nodes.concat(heavy ? z.heavy.filter(() => r() < .6) : []);
    for (const id of brk) if (car.nodes[id]) { car.nodes[id].t = U.rf(3, id.startsWith('hl_') || id.startsWith('tl_') ? 12 : 26, r); car.nodes[id].lo = 0; car.nodes[id].hi = 100; }
    if (car.nodes.frame && (heavy || r() < .2)) car.nodes.frame.t = Math.max(8, Math.min(car.nodes.frame.t, U.rf(28, 62, r)));
    if (!car.nodes.frame.gone && heavy && r() < .6) car.title = 'salvage';
    car.wreck = { k: kind, sev: heavy ? 'heavy' : 'mild', base: good ? 'good' : 'bad' };
    B.sync(car); B.snapRust(car); C.refreshFaults(car);
  };
  B.wreckText = function (car) { const w = car.wreck; if (!w) return ''; return 'Битая: удар ' + WZ[w.k].n + ', ' + (w.sev === 'heavy' ? 'сильный' : 'лёгкий') + (w.base === 'good' ? '; остальной кузов в хорошем состоянии.' : '; к тому же кузов пожил: ржавчина и облезлая краска.'); };
  const baseStory = C.story; C.story = (car, full) => baseStory(car, full) + (car.wreck ? ' ' + B.wreckText(car) : '');
  // разноцветные панели: дверь от донора, крыло другого цвета, редкий «арлекин»
  B.patchwork = function (car, r, harl) {
    const ids = B.panelIds(car).filter(id => id !== 'fbump' && id !== 'rbump'), n = harl ? U.ri(4, 7, r) : U.ri(1, 2, r), pool = D.paintColors.filter(c => c[1] !== car.color);
    for (let i = 0; i < n; i++) { const id = U.pick(ids, r), c = U.pick(pool, r); car.body[id].color = c[1]; car.body[id].paint = Math.max(car.body[id].paint, U.rf(55, 90, r)); }
    car.patch = harl ? 'harl' : 'mix';
  };
  const baseGen = C.gen; C.gen = function (o) {
    const car = baseGen(o); B.gen(car, U.mk(car.seed + 7)); B.snapRust(car);
    const r = U.mk(car.seed + 311), q = o.quality || 'private', pw = o.wreck != null ? (typeof o.wreck === 'object' ? 1 : o.wreck) : ({ auction: .2, private: .08, junk: .12, client: .05, barn: .03, good: 0 })[q] || .06;
    if (r() < pw && car.body) B.wreck(car, r, typeof o.wreck === 'object' ? o.wreck : null);
    if (car.body && q !== 'good') { const pm = o.patch != null ? o.patch : (r() < .025 ? 2 : r() < .12 ? 1 : 0); if (pm) B.patchwork(car, r, pm === 2); }
    return car;
  };
  const baseDecay = C.decay; C.decay = function (car, days, k) {
    if (!car.body) B.gen(car); const before = {}; for (const z of ['farch', 'rarch', 'doors']) before[z] = car.rust[z].r;
    baseDecay(car, days, k);
    for (const id in car.body) { const z = D.panels[id].zone, p = car.body[id]; if (z) p.rust = U.clamp(p.rust + (car.rust[z].r - before[z]) * (.6 + Math.random() * .8), 0, 100); p.paint = Math.max(5, p.paint - .03 * days * k); }
    B.sync(car);
  };
  const baseAddFault = C.addFault; C.addFault = function (car, node, sym, t) {
    baseAddFault(car, node, sym, t);
    if (node === 'panels' && car.body) { const ids = Object.keys(car.body), id = ids[Math.floor(Math.random() * ids.length)]; car.body[id].dent = U.clamp(t + Math.random() * 20, 8, 60); car.body[id].paint = Math.min(car.body[id].paint, 55); }
  };

  // ---------- кузовные работы в наряде ----------
  const baseMk = O.mkJob; O.mkJob = function (o, sp) {
    if (sp.grade === 'oem' && (sp.kind === 'replace' || sp.kind === 'repair' || (sp.kind === 'body' && sp.key === 'swap')) && C.noOEM(WW.S.cars[o.car])) sp = Object.assign({}, sp, { grade: 'analog' });   // оригинал давно не выпускают
    if (sp.kind !== 'body') { const j0 = baseMk(o, sp); if (sp.kind === 'own' && sp.key === 'paint') { j0.color = B.chosen(o, sp); if (j0.color) j0.name += ' — ' + j0.color[0].toLowerCase(); O.price(o, j0); } return j0; }
    if (sp.key === 'paintall') {
      const S = WW.S, car = S.cars[o.car], px = G().px(), w = D.bodyWork.paintall, n = B.panelIds(car).length;
      const j = { id: S.nextId++, kind: 'body', key: 'paintall', panel: '*', grade: null, status: 'prop', left: null, q: null, free: o.type === 'comeback', sk: 'body', mg: w.mg, color: B.chosen(o, sp) };
      j.name = w.n + (j.color ? ' — ' + j.color[0].toLowerCase() : ''); j.h = w.h * (.8 + n * .02); j.oem = w.part * px * (.85 + n * .03); j.cost = Math.round(j.oem); j.cons = 1; O.price(o, j); return j;
    }
    const S = WW.S, car = S.cars[o.car], m = C.model(car), px = G().px(), w = D.bodyWork[sp.key], pd = D.panels[sp.panel], gr = D.grades[sp.grade || 'oem'];
    const j = { id: S.nextId++, kind: 'body', key: sp.key, panel: sp.panel, grade: sp.key === 'swap' ? (sp.grade || 'oem') : null, status: 'prop', left: null, q: null, free: o.type === 'comeback', sk: 'body', mg: w.mg };
    if (sp.key === 'paint') j.color = B.chosen(o, sp);
    if (sp.key === 'swap' && sp.panelPart != null) { const pp = (S.panelParts || []).find(x => x.id === sp.panelPart); if (pp) { j.panelPart = pp.id; j.grade = pp.nos ? 'oem' : 'used'; j.name = w.n + ': ' + pd.n.toLowerCase() + (pp.nos ? ' (NOS' : ' (привезённая, ' + Math.round(pp.truth) + '%') + ')'; j.h = w.h * (pd.part > 150 ? 1.25 : 1); j.oem = pp.price; j.cost = o.type === 'own' ? 0 : Math.round(pp.price); j.cons = 0; O.price(o, j); return j; } }
    j.name = w.n + ': ' + pd.n.toLowerCase() + (sp.key === 'swap' ? ' (' + gr.short + ')' : (j.color ? ' — ' + j.color[0].toLowerCase() : ''));
    j.h = w.h * (pd.part > 150 ? 1.25 : 1); j.oem = (sp.key === 'swap' ? pd.part * m.pm : w.part) * px; j.cost = Math.round(j.oem * (sp.key === 'swap' ? gr.price : 1)); j.cons = sp.key !== 'swap' ? 1 : 0;
    O.price(o, j); return j;
  };
  const baseWhy = O.why; O.why = function (o, sp) {
    if (sp.kind !== 'body') return baseWhy(o, sp);
    const car = WW.S.cars[o.car];
    if (sp.key === 'paintall') {
      if (!car.body) return 'нет данных о кузове'; if (o.jobs.some(j => j.kind === 'body' && j.key === 'paintall' && j.status !== 'declined' && j.status !== 'done')) return 'уже в наряде';
      const col = B.chosen(o, sp), same = !col || col[1] === car.color, ids = B.panelIds(car);
      if (same && ids.every(id => car.body[id].paint >= Math.min(99, B.paintCap()) - .5 && car.body[id].rust <= 0 && (!car.body[id].color || car.body[id].color === car.color))) return 'краска в порядке';
      return '';
    }
    if (!car.body || !car.body[sp.panel]) return 'у этой машины нет такой панели';
    if (o.jobs.some(j => j.kind === 'body' && j.panel === sp.panel && j.key === sp.key && j.status !== 'declined' && j.status !== 'done')) return 'уже в наряде';
    const p = car.body[sp.panel];
    if (sp.key === 'remove') { if (o.type !== 'own') return 'снимать панели можно только со своих машин'; if (p.off) return 'уже снята'; return ''; }
    if (p.off && sp.key !== 'swap') return 'панель снята: сначала поставь её или другую';
    if (sp.key === 'swap' && sp.panelPart != null) {
      const x = O.stockItem(sp.panelPart);
      if (!x || x.model !== car.model || x.panel !== sp.panel || O.junkPart(x) || x.haul || O.itemBusy(x.id)) return 'Панель недоступна';
    }
    if (sp.key === 'swap' && sp.grade === 'used' && sp.panelPart == null) return 'б/у панель ищут по телефону';
    // порог «нечего делать» — доли процента: остаток 5% тоже можно выправить, зачистить и перекрасить
    if (sp.key === 'dent' && p.dent >= 99.95) return 'вмятин нет'; if (sp.key === 'derust' && p.rust <= 0) return 'ржавчины нет';   // чинить можно при любом проценте, даже 0.1%
    const wantCol = sp.key === 'paint' ? B.chosen(o, sp) : null, recolor = !!(wantCol ? wantCol[1] !== (p.color || car.color) : (p.color && p.color !== car.color));
    if (sp.key === 'paint' && !recolor && p.paint >= Math.min(99, B.paintCap()) - .5 && p.rust <= 0) return 'краска в порядке' + (p.paint >= B.paintCap() - .5 && B.paintCap() < 98 ? ': без покрасочного поста лучше не выйдет' : '');
    return '';
  };
  // цвет, в который красим: у своей машины выбираем свободно, у клиентской — только родной
  B.chosen = function (o, sp) { if (sp && sp.color) return sp.color; if (o.type !== 'own') return null; const h = WW.UI && WW.UI.paintHex; if (!h) return null; return D.paintColors.find(c => c[1] === h) || null; };
  B.stockState = x => ({
    dent: x.dent ?? x.truth, rust: x.rust ?? 0,
    paint: x.paint ?? (x.nos ? 20 : Math.max(0, (x.truth - 40) / .6))
  });
  B.stockCost = key => Math.round(D.bodyWork[key].part * G().px());
  B.workStock = function (id, key, color) {
    const s = WW.S, x = O.stockItem(id);
    if (!x || !x.panel || x.haul || O.itemBusy(id)) return 'Деталь уже занята';
    if (!['dent', 'derust', 'paint'].includes(key)) return 'Нет такой работы';
    if (!N.bench('body')) return 'Нужен станок: ' + D.build[D.benchOf('body')].n;
    const state = B.stockState(x), swatch = D.paintColors.find(c => c[1] === color);
    if (key === 'dent' && state.dent >= 100) return 'Вмятин нет';
    if (key === 'derust' && !state.rust) return 'Ржавчины нет';
    if (key === 'paint' && !swatch) return 'Выбери цвет';
    const cost = B.stockCost(key), w = D.bodyWork[key];
    if (s.money < cost) return 'Не хватает денег.';
    G().money(-cost, 'ownParts');
    s.bench.push({ id: s.nextId++, kind: 'panel', key, color, cost, a: id, sk: 'body', status: 'wait',
      h: w.h, name: w.n + ' · ' + O.partName(x) + (swatch ? ' · ' + swatch[0] : '') });
    return '';
  };
  B.finishStock = function (b, p) {
    const s = WW.S, x = O.stockItem(b.a);
    if (!x || !s.bench.includes(b)) return;
    s.bench = s.bench.filter(y => y !== b);
    Object.assign(x, B.stockState(x));
    if (b.key === 'dent') x.dent = 100;
    if (b.key === 'derust') { x.rust = 0; x.paint = Math.min(x.paint, 35); }
    if (b.key === 'paint') { x.color = b.color; x.paint = B.paintCap(); }
    x.truth = Math.round(B.cond(x));
    P().xp(p, 'body', b.h); WW.emit('sound', 'done');
    G().note(b.name + ' · ' + x.truth + '%', 'good', ['panel', 'stock']);
  };
  B.paintCap = () => N.has('paintbooth') ? 98 : 72;
  const baseFin = O.finishJob; O.finishJob = function (o, j, p) {
    baseFin(o, j, p); { const c0 = WW.S.cars[o.car]; if (c0) B.snapRust(c0); }
    if (j.kind === 'own' && j.key === 'paint') {   // вся машина: все панели одним цветом, максимум качества краски
      const c1 = WW.S.cars[o.car]; if (c1 && c1.body) { for (const id in c1.body) { const q1 = c1.body[id]; q1.color = null; q1.paint = Math.max(q1.paint, Math.min(B.paintCap(), 62 + (j.q || 50) * .36)); } c1.color2 = null; B.sync(c1); }
      return;
    }
    if (j.kind !== 'body') return;
    const car = WW.S.cars[o.car]; if (!car || !car.body) return; const pn = car.body[j.panel], Q = j.q;
    if (j.key === 'paintall') {
      if (j.color) { car.color = j.color[1]; car.colorName = j.color[0]; }
      let rusty = 0; for (const id in car.body) { const q1 = car.body[id]; q1.color = null; q1.paint = Math.max(q1.paint, Math.min(B.paintCap(), 55 + Q * .45)); if (q1.rust > 25) { q1.rust *= 1.05; rusty++; } }
      car.color2 = null; car.detail = Math.max(car.detail, .7); WW.X.add('gen', .8, car.x, car.y);
      if (rusty) G().toast('Покрасили поверх ржавчины на ' + rusty + ' панелях: через сезон пузыри вылезут снова.', 'bad', ['car', car.id]);
      B.sync(car); C.refreshFaults(car); return;
    }
    if (j.key === 'remove') {
      const L = WW.S.panelParts = WW.S.panelParts || [], truth = Math.round(B.cond(pn));
      L.push({ id: WW.S.nextId++, panel: j.panel, model: car.model, truth, dent: pn.dent, paint: pn.paint, rust: pn.rust, color: pn.color || car.color, nos: false, from: 'снято с ' + C.name(car), price: 0 }); pn.off = true; WW.X.add('gen', .1, car.x, car.y);
    }
    else if (j.key === 'dent') { pn.dent = Math.min(100, pn.dent + (100 - pn.dent) * (.5 + .45 * Q / 100)); if (pn.dent >= 95) pn.dent = 100; }
    else if (j.key === 'derust') { pn.rust = Math.max(0, pn.rust * (.45 - .4 * Q / 100)); if (pn.rust <= 5) pn.rust = 0; pn.paint = Math.min(pn.paint, 35); WW.X.add('metal', .4, car.x, car.y); WW.X.add('gen', .3, car.x, car.y); }
    else if (j.key === 'paint') { pn.paint = Math.max(pn.paint, Math.min(B.paintCap(), 55 + Q * .45)); pn.color = (j.color && j.color[1] !== car.color) ? j.color[1] : null; if (pn.rust > 25) pn.rust *= 1.05; car.detail = Math.max(car.detail, .7); WW.X.add('gen', .4, car.x, car.y); }
    else if (j.key === 'swap' && j.panelPart != null) {
      const L = WW.S.panelParts || [], pp = L.find(x => x.id === j.panelPart); WW.X.scrap('panels', .4, car.x, car.y);
      if (pp) {
        Object.assign(pn, B.stockState(pp));
        pn.color = pp.color && pp.color !== car.color ? pp.color : null;
        pn.grade = pp.nos ? 'oem' : 'used'; O.removeStock(pp);
      }
      pn.orig = false; pn.off = false;
    }
    else if (j.key === 'swap') { WW.X.scrap('panels', .4, car.x, car.y); const gr = D.grades[j.grade]; pn.dent = Math.min(100, U.rf(gr.st[0], gr.st[1]) + 3); pn.rust = 0; pn.paint = j.grade === 'used' ? U.rf(30, 80) : 20; pn.grade = j.grade; pn.color = (j.grade === 'used' && U.chance(.55)) ? U.pick(D.paintColors)[1] : null;  pn.orig = false; pn.off = false; }   // б/у панель от донора часто другого цвета
    B.sync(car); C.refreshFaults(car);
  };

  // «Разобрать на запчасти»: снять все живые узлы (известно, что от 30%) и все кузовные панели от 30%
  O.stripJobs = function (o) {
    const car = WW.S.cars[o.car]; let nodes = 0, panels = 0;
    for (const id of C.nodeIds(car)) if (id !== 'frame' && id !== 'panels' && !car.nodes[id].gone && car.nodes[id].hi >= 30 && O.addJob(o, { kind: 'remove', node: id })) nodes++;
    if (car.body) for (const pid of B.panelIds(car)) { const p = car.body[pid]; if (p && !p.off && B.cond(p) >= 30 && O.addJob(o, { kind: 'body', key: 'remove', panel: pid })) panels++; }
    return { nodes, panels };
  };
  // ---------- мини-игры хозяина ----------
  const baseStart = O.onJobStart; O.onJobStart = function (o, j, p) {
    baseStart(o, j, p);
    const mg = j.kind === 'body' ? j.mg : j.kind === 'rust' ? 'rust' : (j.kind === 'own' && j.key === 'paint') ? 'paint' : null;
    if (mg && p.owner && WW.S.set.mg !== false && WW.hasUI && !j.mgDone) { j.mgDone = 1; j.interv = 'wait'; j.intervAt = WW.S.min; WW.emit('minigame', { o: o.id, j: j.id, type: mg }); }
  };
  B.mgResult = function (oid, jid, score) {
    const o = WW.S.orders[oid]; if (!o) return; const j = o.jobs.find(x => x.id === jid); if (!j) return;
    j.interv = 'done'; j.qb = Math.round(score * 22); if (score > .5 && j.left) j.left *= 1 - (score - .5) * .5;
    j.mgScore = score; if (score > .85) { WW.G.repAdd('q', .3); WW.G.toast('Рука мастера: качество +' + j.qb + ', работа быстрее.', 'good'); }
  };

  // ---------- поиск б/у по телефону ----------
  const NAMES = ['Разборка «Ржавый Пит»', 'Гараж Сэла', 'Pull-A-Part, стол заказов', 'Частник с Оук-стрит', 'Фермер Хендерсон', 'Разборка «Две собаки»', 'Ларри из объявления', 'Вдова Ковальски', 'Студент с объявления', 'Мастерская Дюка'];
  const LINES = { liar: ['Да как новая! Муха не сидела, брал под себя.', 'Ресурс — во! Сам бы ставил, да машину продал.', 'Не сомневайся, бери — потом спасибо скажешь.'], pess: ['Ну… потёртая. Не знаю, сколько протянет.', 'Честно? Снял с битой, не проверял.', 'Старенькая, но вроде живая.'], honest: ['Снимал сам, проверял на машине. Состояние примерно такое.', 'Есть фото, можно приехать посмотреть.', 'Пробег у донора известен, вот и считай.'] };
  const NOSN = ['Склад старой партии', 'Коллекционер NOS', 'Дилер, закрывавший магазин', 'Наследство гаражного мастера', 'Склад возле порта'];
  const NOSL = ['Новая, в заводской упаковке, никогда не стояла. Цену не обсуждаю.', 'Старая партия, нашли на складе. Коробка, бирка, всё как тогда.', 'NOS, родная. Редкость — сам знаешь, сколько такие стоят.', 'Ликвидирую склад, отдам быстро и недорого.'];
  // NOS: новая деталь из старой партии, цена от бросовой до коллекционной
  B.nosPrice = r => { const x = r(); return x < .22 ? U.rf(.25, .6, r) : x < .55 ? U.rf(.8, 1.4, r) : x < .85 ? U.rf(1.5, 2.6, r) : U.rf(2.8, 4.5, r); };
  // r — генератор: B.offersToday даёт свой, с сидом «сейв + день + модель + деталь», чтобы набор на сутки был один и тот же
  B.offers = function (model, node, car, r) {
    r = r || U.r;
    const S = WW.S, mm = D.models[model], n = U.ri(3, 6, r), out = [], left = NAMES.slice(), nosLeft = NOSN.slice(), take = (a, all) => a.length ? a.splice(Math.floor(r() * a.length), 1)[0] : U.pick(all, r), isP = node.startsWith('p:'), pid = isP ? node.slice(2) : null, base = (isP ? D.panels[pid].part : D.nodes[node].part) * mm.pm * G().px();
    const col = () => { const x = r(), pc = U.pick(D.paintColors, r)[1]; return car && x < .35 ? car.color : pc; };   // всегда два броска: набор не зависит от того, есть ли машина
    for (let i = 0; i < n; i++) {
      if (i > 0 && U.chance(.1, r)) {   // NOS
        const k = B.nosPrice(r); out.push({ id: S.nextId++, model, node: isP ? null : node, panel: pid, nos: true, who: take(nosLeft, NOSN), kind: 'honest', truth: 100, stated: 100, price: Math.max(6, Math.round(base * .3 * 1.35 * k)), dist: U.ri(10, 40, r), called: false, line: U.pick(NOSL, r), haggled: false, color: isP ? car && car.color : null });
        continue;
      }
      const kind = U.wpick(['honest', 'liar', 'pess'], k => ({ honest: 5, liar: 3, pess: 2 })[k], r);
      const truth = U.chance(.6, r) ? U.rf(18, 55, r) : U.rf(55, 88, r), stated = kind === 'liar' ? Math.min(92, truth + U.rf(25, 50, r)) : kind === 'pess' ? Math.max(10, truth - U.rf(15, 30, r)) : truth + U.rf(-6, 6, r);
      const color = isP ? col() : null;
      out.push({ id: S.nextId++, model, node: isP ? null : node, panel: pid, color, who: take(left, NAMES), kind,   /* v5.18: без двойников в одном списке */ truth: Math.round(truth), stated: Math.round(U.clamp(stated, 5, 95)), price: Math.max(4, Math.round(base * .3 * (.35 + stated / 100) * U.rf(.75, 1.25, r))), dist: U.ri(8, 32, r), called: false, line: U.pick(LINES[kind], r), haggled: false });
    }
    return out;
  };
  // насколько слова продавца выдают его: «Торговля» хозяина ловит интонацию
  B.roll = (of, salt) => U.mk(U.hash(String(of.slot || of.id) + '|' + salt))();   // v5.18: тот же продавец в тот же день отвечает одинаково
  B.read = function (of) { const sk = (WW.S.pawns.find(p => p.owner) || {}).skills || {}; const acc = .45 + (sk.trade || 5) * .025; if (B.roll(of, 'read') >= acc) return 'не понять, врёт или нет'; return of.kind === 'liar' ? 'слишком уж нахваливает…' : of.kind === 'pess' ? 'похоже, сам не уверен' : 'звучит честно'; };
  B.haggle = function (of) { if (of.haggled || of.taken) return false; of.haggled = true; const sk = (WW.S.pawns.find(p => p.owner) || {}).skills.trade || 5; if (B.roll(of, 'hag') < .35 + sk * .025) { of.price = Math.max(3, Math.round(of.price * (.7 + B.roll(of, 'cut') * .15))); return true; } return false; };
  // ---------- заказ б/у: сразу меняем позицию в наряде, везём по плану ----------
  // есть разъездная машина — едет сотрудник, бесплатно; нет — продавец или курьер привозит завтра утром за деньги
  B.courier = () => !!(WW.T && WW.T.cars().some(c => c.courier));
  B.deliveryFee = of => Math.max(12, Math.round(WW.T.fare(of.dist * 2 + 15) * 1.2));
  // контакты неизменны сутки: тот же набор продавцов, пока не наступит новый день.
  // v5.18: набор выводится из сида сейва, дня, модели и детали — даже без кэша (загрузка, другая версия) он тот же:
  // те же люди, те же проценты, то же число. Купленное у продавца не исчезает из списка, а помечается «уже заказали».
  B.daySeed = () => { const S = WW.S; if (S.useSeed == null) S.useSeed = (U.r() * 4294967296) >>> 0; return S.useSeed; };
  B.taken = () => { const S = WW.S; if (!S.usedTaken || S.usedTaken.day !== S.day) S.usedTaken = { day: S.day, keys: [] }; return S.usedTaken.keys; };
  B.offersToday = function (model, node, car) {
    const S = WW.S; S.offerCache = S.offerCache || {}; const key = model + '|' + node, c = S.offerCache[key];
    if (c && c.day === S.day) return c.offers;
    for (const k in S.offerCache) if (S.offerCache[k].day !== S.day) delete S.offerCache[k];
    const offers = B.offers(model, node, car, U.mk(U.hash(B.daySeed() + '|' + S.day + '|' + key))), gone = B.taken();
    offers.forEach((of, i) => { of.slot = S.day + '|' + key + '#' + i; if (gone.includes(of.slot)) of.taken = true; });
    S.offerCache[key] = { day: S.day, offers }; return offers;
  };
  B.forget = function (of) {
    const S = WW.S; of.taken = true; if (of.slot && of.slot.startsWith(S.day + '|')) { const g = B.taken(); if (!g.includes(of.slot)) g.push(of.slot); }
    if (S.offerCache) for (const k in S.offerCache) for (const x of S.offerCache[k].offers) if (x.id === of.id) x.taken = true;
  };
  // позиция в наряде ждёт эту деталь: показываем б/у (или NOS), цена по предложению продавца
  B.markWait = function (o, j, of, eta) {
    const nd = of.panel ? null : D.nodes[of.node], pn = of.panel ? D.panels[of.panel] : null;
    if (j.status === 'ready' && j.cost) { WW.G.money(j.cost, o.type === 'own' ? 'ownParts' : 'partsCost'); if (o.type === 'own') WW.S.cars[o.car].cost -= j.cost; }   // новую деталь уже оплатили: возвращаем, ждём б/у
    if (j.status === 'ready') { j.status = 'ordered'; O.setWorkStage(o); }
    j.wait = of.id; j.eta = eta; j.cons = 0; j.used = !of.nos; j.nos = !!of.nos; j.grade = of.nos ? 'oem' : 'used'; j.cg = j.grade;
    j.cost = Math.round(of.price); if (!of.panel) j.oem = Math.max(j.oem || 0, nd.part * WW.C.model(WW.S.cars[o.car]).pm * WW.G.px());
    const tag = of.nos ? 'NOS, заказана' : 'б/у, заказана, со слов ' + of.stated + '%';
    j.name = of.panel ? D.bodyWork.swap.n + ': ' + pn.n.toLowerCase() + ' (' + tag + ')' : nd.n + ': замена (' + tag + ')';
    if (j.fetched != null) j.fetched = false; O.price(o, j);
  };
  B.fetch = function (of, pid, oid, jid, reserved = false) {
    const S = WW.S, g = G(), o = S.orders[oid], j = o && jid != null ? o.jobs.find(x => x.id === jid && (x.status === 'prop' || (x.status === 'ready' && x.left == null) || (reserved && x.status === 'ordered' && x.usedOf))) : null;
    if (of.taken && !reserved) { g.toast('Уже заказано: «' + of.who + '».', 'bad'); return false; }
    if (S.money < of.price) { g.toast('Не хватает денег.', 'bad'); return false; }
    const trip = of.dist * 2 + 15, cour = B.courier();
    if (!cour) {   // доставка: платная, плановая, привезут завтра утром
      const fee = B.deliveryFee(of); if (S.money < of.price + fee) { g.toast('Не хватает денег: деталь ' + U.money(of.price) + ' и доставка ' + U.money(fee) + '.', 'bad'); return false; }
      g.money(-fee, 'misc'); const eta = { day: S.day + 1, min: Math.round(U.rf(540, 600)) };
      S.usedTrips = S.usedTrips || []; S.usedTrips.push({ day: eta.day, until: eta.min, of, p: null, o: oid, j: jid, fee }); if (j) B.markWait(o, j, of, eta);
      B.forget(of); g.toast('Доставка от «' + of.who + '» заказана: ' + U.money(fee) + ', привезут ' + (eta.day > S.day ? 'завтра ' : '') + U.time(eta.min) + '.', 'info'); return true;
    }
    if (S.phase !== 'day' || S.min + trip > 1125) {   // поздно: поедут утром
      S.usedQueue = S.usedQueue || []; const eta = { day: S.day + 1, min: 480 + trip }; S.usedQueue.push({ of, pid, o: oid, j: jid, day: S.day }); if (j) B.markWait(o, j, of, eta);
      B.forget(of); g.toast('Сегодня уже не успеть: за деталью от «' + of.who + '» поедут завтра утром.', 'info'); return true;
    }
    const p = P().byId(pid); if (!p || p.state !== 'work' || p.arriveAt) { g.toast('Этот человек сейчас не может поехать.', 'bad'); return false; }
    if (!WW.T.request(p, { k: 'fetch', of, o: oid, j: jid }, trip)) return false;
    if (j) B.markWait(o, j, of, { day: S.day, min: Math.min(1439, S.min + trip) }); B.forget(of); return true;
  };
  // утренний выезд за деталями, заказанными поздно
  B.morning = function () {
    const S = WW.S; if (!S.usedQueue || !S.usedQueue.length || S.phase !== 'day' || S.min < 450) return;
    for (let i = S.usedQueue.length - 1; i >= 0; i--) {
      const q = S.usedQueue[i]; if (S.day <= q.day) continue;
      let p = P().byId(q.pid); if (!p || p.state !== 'work' || p.arriveAt) p = S.pawns.find(x => x.state === 'work' && !x.arriveAt && !x.task);
      if (!p) continue;
      S.usedQueue.splice(i, 1);
      if (!WW.T.request(p, { k: 'fetch', of: q.of, o: q.o, j: q.j }, q.of.dist * 2 + 15)) S.usedQueue.splice(i, 0, q);
    }
  };
  // привезли: позиция в наряде становится «со склада» на месте, без повторного согласования
  B.arrive = function (t) {
    const S = WW.S, g = G(), of = t.of; g.money(-of.price, 'ownParts');
    const diff = of.truth - of.stated, o = S.orders[t.o], j = o && o.jobs.find(x => x.id === t.j && x.wait === of.id);
    const tone = (!of.nos && diff < -15) ? 'bad' : (of.nos || diff > 12) ? 'good' : 'info', verdict = diff < -15 ? '. Развели!' : diff > 12 ? '. Приятный сюрприз!' : '.';
    if (of.panel) {
      S.panelParts = S.panelParts || []; const pp = { id: S.nextId++, panel: of.panel, model: of.model, truth: of.truth, color: of.color, nos: !!of.nos, from: of.who, price: of.price }; S.panelParts.push(pp);
      g.note('Привезли ' + (of.nos ? 'NOS ' : 'б/у ') + D.panels[of.panel].n.toLowerCase() + ' от «' + of.who + '». ' + (of.nos ? 'Новая, в заводской упаковке.' : 'По телефону — ' + of.stated + '%, на деле ' + of.truth + '%' + verdict), tone, ['panel', 'stock']);
      if (j) { j.panelPart = pp.id; delete j.wait; j.eta = null; j.cost = 0; j.name = D.bodyWork.swap.n + ': ' + D.panels[of.panel].n.toLowerCase() + (of.nos ? ' (NOS)' : ' (привезённая, ' + Math.round(of.truth) + '%)'); if (j.status === 'ordered') { j.status = 'ready'; O.setWorkStage(o); } }
      else if (o && !t.j) { /* без позиции: просто на склад */ }
      return;
    }
    const it = { id: S.nextId++, node: of.node, model: of.model, grade: of.nos ? 'oem' : 'used', t: of.truth, reps: of.nos ? 5 : U.ri(1, 3), from: of.who, nos: !!of.nos };
    S.parts.push(it);
    g.note(of.nos ? 'Привезли NOS: ' + D.nodes[of.node].n.toLowerCase() + ' от «' + of.who + '». Новая, из старой партии.' : 'Привезли б/у: ' + D.nodes[of.node].n.toLowerCase() + ' от «' + of.who + '». По телефону — ' + of.stated + '%, на деле ' + of.truth + '%' + verdict, tone, ['panel', 'stock']);
    if (j) {
      const nd = D.nodes[of.node], car = S.cars[o.car];
      j.kind = 'install'; j.item = it.id; j.itemT = Math.round(it.t); j.grade = it.grade; j.used = !of.nos; j.cg = j.used ? 'used' : 'oem'; delete j.wait; j.eta = null; j.cost = 0;
      j.name = 'Со склада: ' + nd.n + ' (' + (of.nos ? 'NOS' : D.grades[j.cg].short) + ', ' + Math.round(it.t) + '%)'; j.h = (nd.repl || nd.rep) * (car.nodes[of.node] && car.nodes[of.node].gone ? .6 : 1);
      if (j.status === 'ordered') { j.status = 'ready'; O.setWorkStage(o); }
    }
  };
  B.tick = function () {
    const S = WW.S; B.morning(); if (!S.usedTrips || !S.usedTrips.length) return;
    for (let i = S.usedTrips.length - 1; i >= 0; i--) {
      const t = S.usedTrips[i]; if (t.day != null ? (S.day < t.day || (S.day === t.day && S.min < t.until)) : S.min < t.until) continue; S.usedTrips.splice(i, 1);
      B.arrive(t);
    }
  };
  const baseMTick = M.tick; M.tick = function (dt) { baseMTick(dt); B.tick(); };

  // миграция: кузов у всех машин
  const baseMig = WW.X.migrate; WW.X.migrate = function (s) { baseMig(s); for (const id in s.cars) if (!s.cars[id].body) { const c = s.cars[id]; const S0 = WW.S; WW.S = s; B.gen(c); WW.S = S0; } };
  D.build.paintbooth = { n: 'Покрасочный пост с вытяжкой', i: '🎨', cost: 900, w: 3, h: 2, solid: 1, g: 'Станки', d: 'Без него покраска не лучше 72%: пыль, потёки, соринки. С постом — до 98%.' };
})(globalThis.WW);
