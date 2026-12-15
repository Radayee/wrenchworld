// WRENCHWORLD v6.1 — склад по-настоящему: полки по 20 деталей, лишнее на полу (мешает ходить), перенос на полку,
// очередь «отнести руками» (в лом и покупателю), кладовщик, покупатели приезжают на погрузку,
// «всё неремонтопригодное в лом», умный план «объединить / починить / продать / в лом», оценка склада отнимает время хозяина.
(function (WW) {
  'use strict';
  const U = WW.U, D = WW.D, N = WW.N, O = WW.O, G = WW.G, C = WW.C;
  const ST = WW.ST = {}, S = () => WW.S, P = () => WW.P;
  ST.CAP = 20;
  ST.cap = () => N.objs('shelf').length * ST.CAP;
  ST.free = it => !O.itemBusy(it.id) && !it.haul;
  ST.floorN = () => (S().parts || []).filter(x => x.floor).length;
  // раскладка: сначала то, что уже на полке, потом с пола — по очереди поступления
  ST.restack = function () {
    const s = S(), cap = ST.cap(); let n = 0, moved = 0;
    for (const it of s.parts) if (!it.floor) { if (n < cap) n++; else it.floor = 1; }
    for (const it of s.parts) if (it.floor && n < cap) { it.floor = 0; n++; moved++; }
    if (moved && WW.hasUI) G.toast('Перенесли с пола на полку: ' + moved + ' ' + U.plural(moved, 'деталь', 'детали', 'деталей') + '.', 'info', ['panel', 'stock']);
    return moved;
  };
  // детали на полу: возле склада ходят медленнее (−3% за деталь, до −45%)
  ST.slow = function (p) {
    const k = ST.floorN(); if (!k) return 1; const sp = (WW.D.MAP.spots || {}).store || [5.5, 5.5], sh = N.objs('shelf'), near = sh.concat([{ x: sp[0], y: sp[1] }]).some(o => Math.hypot(o.x - p.x, o.y - p.y) < 4.5);
    return near ? Math.max(.55, 1 - k * .03) : 1;
  };
  // ---------- очередь «отнести руками» ----------
  const Q = () => { const s = S(); s.haulQ = s.haulQ || []; return s.haulQ; };
  const shelfPos = () => { const sh = N.objs('shelf')[0]; if (sh) return [sh.x + .5, sh.y + 1.2]; const sp = D.MAP.spots.store; return [sp[0], sp[1]]; };
  const binPos = () => { const b = WW.S.map.objs.find(o => /^bin|^tank/.test(o.t)); return b ? [b.x + .5, b.y + 1.2] : D.MAP.spots.gate.slice(); };
  ST.push = function (k, item, extra) { const it = O.stockItem(item); if (!it || it.haul) return false; it.haul = k; Q().push(Object.assign({ id: S().nextId++, k, item }, extra || {})); return true; };
  ST.nextHaul = function (kind) {
    const q = Q().find(h => h.k === kind && !h.by);
    if (!q) return null;
    const [x, y] = shelfPos();
    return { id: q.id, x, y };
  };
  ST.haulKind = id => Q().find(h => h.id === id)?.k;
  ST.take = (qid, p) => { const q = Q().find(h => h.id === qid); if (q) q.by = p.id; };
  ST.release = (qid, p) => { const q = Q().find(h => h.id === qid); if (q && q.by === p.id) q.by = null; };
  ST.arrived = function (p, t) {
    const s = S(), q = Q().find(h => h.id === t.q), it = q && O.stockItem(q.item);
    const v = q && q.k === 'sell' && s.veh.find(x => x.id === q.veh && x.st === 'load' && !x.gone);
    if (!q || !it || (q.k === 'sell' && !v)) {
      if (q) s.haulQ = Q().filter(h => h !== q);
      if (it && q.k === 'sell') it.haul = null;
      p.task = null; p.carry = 0; return;
    }
    if (t.ph === 'go') { t.ph = 'carry'; p.carry = 1; const d = v ? [v.x - Math.cos(v.ang) * 2.6, v.y - Math.sin(v.ang) * 2.6] : binPos(); P().goto(p, d[0], d[1]); if (!p.path) ST.arrived(p, t); return; }
    // на месте
    p.carry = 0; p.task = null; s.haulQ = Q().filter(h => h !== q); O.removeStock(it); P().xp(p, 'trade', .1);
    if (q.k === 'scrap') { WW.X.scrap(it.node, 1, p.x, p.y); }
    else { G.money(q.ask, 'misc'); v.got = 1; G.note(p.name + ' вынес покупателю ' + O.partName(it) + ' — ' + U.money(q.ask) + '.', 'good', ['panel', 'stock']); }
    ST.restack();
  };
  // ---------- в лом всё неремонтопригодное ----------
  ST.unfixable = it => O.junkPart(it) || ((!D.nodes[it.node].rep || it.reps <= 0) && it.t < 50);
  ST.scrapJunk = function () { let n = 0; for (const it of S().parts.slice()) if (ST.free(it) && ST.unfixable(it) && ST.push('scrap', it.id)) n++; return n; };
  // ---------- умный план по оценке ----------
  ST.plan = function () {
    const s = S(), r = { merge: 0, fix: 0, sell: 0, scrap: 0, spent: 0 }, used = new Set();
    const pool = s.parts.filter(it => ST.free(it) && O.aprOf(it));
    // объединить: два слабых одинаковых узла одной модели дают один заметно лучше
    const by = {}; for (const it of pool) if (D.nodes[it.node].rep && !O.junkPart(it)) (by[it.node + '|' + it.model] = by[it.node + '|' + it.model] || []).push(it);
    for (const k in by) { const L = by[k].sort((a, b) => a.t - b.t); while (L.length >= 2) { const a = L.shift(), b = L.shift(), bp = P().best(D.nodes[a.node].sk); const t = O.mergeT(a, b, bp ? bp.skills[D.nodes[a.node].sk] : 5); if (t < Math.max(a.t, b.t) + 12 || Math.max(a.t, b.t) > 70) continue; if (!O.benchAdd('merge', a.id, b.id)) { r.merge++; used.add(a.id); used.add(b.id); } } }
    for (const it of pool) { if (used.has(it.id)) continue; const v = O.verdict(it); if (!v) continue;
      if ((v.k === 'scrap' || v.k === 'sell') && ST.keptBy(it)) { r.kept = (r.kept || 0) + 1; continue; }   // запчасть для своей машины
      if (v.k === 'scrap') { if (ST.push('scrap', it.id)) r.scrap++; }
      else if (v.k === 'fix') { const c = O.kitCost(it, v.kit); if (s.money >= c && !O.benchAdd('fix', it.id, null, v.kit)) { r.fix++; r.spent += c; } }
      else if (v.k === 'sell' && !(s.ads || []).some(a => a.item === it.id)) { if (O.advertise(it.id, 'fair') !== false) r.sell++; } }
    return r;
  };
  // ---------- оценка склада руками хозяина: 10 минут – 2 часа ----------
  ST.aprMins = () => U.clamp(Math.round(10 + S().parts.length * 2.5), 10, 120);
  ST.appraise = function () {
    const s = S(), p = s.pawns.find(x => x.owner); if (!p || p.state !== 'work' || p.arriveAt) return { err: 'хозяин сейчас не здесь' };
    if (P().pushing(p)) return { err: 'Сначала нужно докатить машину.' };
    if (p.task && p.task.type === 'apr') return { err: 'хозяин уже пересчитывает склад' };
    if (s.phase !== 'day') return { err: 'склад оценивают днём' };
    P().drop(p); const m = ST.aprMins(), sp = shelfPos(); p.task = { type: 'apr', until: s.min + m }; P().goto(p, sp[0], sp[1]); return { m, p };
  };
  // v6.10: клиент у стойки прервал пересчёт склада — хозяин потом досчитывает оставшееся, а не бросает
  ST.aprResume = function (p, left) { const s = S(); if (s.phase !== 'day') return; const sp = shelfPos(); p.task = { type: 'apr', until: s.min + Math.max(1, left) }; P().goto(p, sp[0], sp[1]); };
  ST.aprDone = function (p) { const r = O.appraise(); if (r) G.toast('Склад оценён: ' + r.n + ' дет. Погрешность ±' + r.sg + '%. Можно запускать план.', 'good', ['panel', 'stock']); };
  // ---------- покупатель по объявлению приезжает на погрузку ----------
  ST.buyerCome = function (a, it) {
    const s = S(); if (!it || it.haul) return false;
    const r = N.roadIn(); let d = N.dropPoint(), pts = N.vehRoute(r[0], r[1], d[0], d[1]); if (!pts) { d = N.streetSpot(); pts = N.vehRoute(r[0], r[1], d[0], d[1]) || [[d[0], d[1]]]; }
    const v = { id: s.nextId++, kind: 'buyer', x: r[0], y: r[1], ang: Math.PI, pts, i: 0, st: 'go', wait: 0, in: pts.map(q => q.slice()), item: it.id, ask: a.ask, col: U.pick(['#5a6b7a', '#7a2331', '#2f5d3a', '#8a7a5a', '#3b4f6b']), waited: 0 };
    s.veh.push(v); if (d[2] === 'dock' && WW.TR && WW.TR.dockEnter) WW.TR.dockEnter(v, d[3]); it.haul = 'sell'; G.toast('Покупатель по объявлению едет за деталью: ' + O.partName(it) + '.', 'info', ['panel', 'stock']); return true;
  };
  ST.cancelBuyer = function (v) {
    const it = O.stockItem(v.item);
    if (it && it.haul === 'sell') it.haul = null;
    S().haulQ = Q().filter(h => h.veh !== v.id);
  };
  // Из старых сейвов могут приехать заявки без машины после закрытия дня.
  const baseMigrate = WW.X.migrate;
  WW.X.migrate = function (s) {
    baseMigrate(s);
    const buyers = (s.veh || []).filter(v => v.kind === 'buyer' && !v.gone && !v.got);
    s.haulQ = (s.haulQ || []).filter(q => q.k !== 'sell' || buyers.some(v => v.id === q.veh));
    for (const it of s.parts.concat(s.panelParts || [])) if (it.haul === 'sell' && !buyers.some(v => v.item === it.id)) it.haul = null;
  };
  ST.buyerWait = function (v, dt) {
    const s = S(); if (!v.asked) { v.asked = 1; const it = O.stockItem(v.item); if (!it) { v.gone = 1; return; } it.haul = null; ST.push('sell', it.id, { veh: v.id, ask: v.ask }); }
    v.waited += dt; if (v.waited > 120 && !v.got) { v.gone = 1; ST.cancelBuyer(v); G.note('Покупатель прождал два часа на погрузке и уехал без детали.', 'bad', ['panel', 'stock']); }
  };
  // раз в игровую минуту — раскладка
  const baseStep = G.step; G.step = function (dt) { const s = S(), m0 = s && s.min; baseStep.apply(this, arguments); if (s && Math.floor(s.min) !== Math.floor(m0)) { ST.restack(); for (const h of Q()) if (h.by) { const p = P().byId(h.by); if (!p || !p.task || p.task.q !== h.id) h.by = null; } } };

  // v6.1: «не продавать детали для машины» — детали, которые подходят к выбранным своим машинам, газета, план и лом не трогают
  ST.keepFor = () => { const S = WW.S; S.keepCars = (S.keepCars || []).filter(id => S.cars[id] && S.cars[id].owner === 'player'); return S.keepCars; };
  ST.keptBy = function (it) { const S = WW.S; for (const id of ST.keepFor()) { const car = S.cars[id]; if (car && C.fits(it, car)) return car; } return null; };
  const baseBulk = O.bulkSell; O.bulkSell = function (lv, smart) {
    const S = WW.S, hide = S.parts.filter(it => ST.keptBy(it)); S.parts = S.parts.filter(it => !hide.includes(it));
    try { const r = baseBulk.apply(this, arguments); if (hide.length) G.toast('Не выставлено ' + hide.length + ' дет.: подходят к машинам, для которых продажа запрещена.', 'info'); return r; } finally { S.parts = S.parts.concat(hide); }
  };
})(globalThis.WW);
