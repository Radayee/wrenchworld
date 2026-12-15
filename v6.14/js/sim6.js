// WRENCHWORLD v6.0 — логика симулятора: режим, миграция на 50 узлов, жидкости и их склад, расходники,
// закисание и крошение при снятии, зависимости и снятие сборкой, рекомендации, б/у после согласования,
// гарантия и «уладить с клиентом», достижения с баффами, кнопка «разрулить затор».
(function (WW) {
  'use strict';
  const U = WW.U, D = WW.D, C = WW.C, G = WW.G, O = WW.O, B = WW.B, E = WW.E;
  const V6 = WW.V6 = {};
  const S = () => WW.S, P = () => WW.P;
  V6.sim = () => (S().set.mode || 'sim') === 'sim';

  // =====================================================================
  // жидкости
  // =====================================================================
  const FL = WW.FL = {};
  FL.init = function (car) {
    if (car.fl) return car.fl; const r = U.mk((car.seed || 7) + 4242), n = id => (car.nodes[id] && !car.nodes[id].gone) ? car.nodes[id].t : 60;
    const age = Math.max(0, S().year - car.year), care = car.detail != null ? .7 + car.detail * .6 : 1;
    const lv = (leak) => U.clamp(1 - Math.max(0, 55 - leak) / 55 * (.4 + r() * .7) - r() * .08, .05, 1);
    const q = () => U.clamp(100 - age * (3 + r() * 5) / care - r() * 25, 5, 100);
    car.fl = { oil: { lv: lv(n('lube')), q: q() }, cool: { lv: lv(Math.min(n('cool'), n('wpump'))), q: q() }, brake: { lv: lv(n('mcyl')), q: q() }, atf: { lv: lv(Math.min(n('gearbox'), n('lube') + 20)), q: q() }, ps: { lv: lv(n('pss')), q: q() }, known: false };
    return car.fl;
  };
  FL.get = car => car.fl || FL.init(car);
  FL.word = f => f.lv < .25 ? 'почти пусто' : f.lv < .5 ? 'ниже нормы' : f.lv < .85 ? 'в норме, чуть ниже' : 'полный';
  FL.qword = f => f.q < 25 ? 'грязная, пора менять' : f.q < 55 ? 'потемнела' : 'чистая';
  FL.low = car => { const f = FL.get(car); return D.fluidIds.filter(id => f[id].lv < .5); };
  // сервис: долить и заменить каждую жидкость
  for (const id of D.fluidIds) {
    const fd = D.fluids[id], sk = id === 'brake' || id === 'ps' ? 'chassis' : id === 'atf' ? 'trans' : 'eng';
    D.svc['top_' + id] = { n: 'Долить: ' + fd.n.toLowerCase(), h: .2, part: fd.can.p / fd.can.l * 1.2, sk, fx: {}, fl: id, mode: 'top' };
    if (id !== 'oil') D.svc['chg_' + id] = { n: 'Замена: ' + fd.n.toLowerCase(), h: id === 'atf' ? 1.0 : id === 'cool' ? .8 : .6, part: fd.can.p / fd.can.l * fd.cap, sk, fx: {}, fl: id, mode: 'chg' };
  }
  D.svc.oil.fl = 'oil'; D.svc.oil.mode = 'chg';
  D.svc.season.fl = 'cool'; D.svc.season.mode = 'top';
  // склад жидкостей: литры; расходники: баллоны
  V6.stock = () => { const s = S(); s.flSt = s.flSt || { oil: 8, cool: 8, brake: 1, atf: 4, ps: 1 }; s.cons = s.cons || { wd40: 1, contact: 1, brakecl: 1, silicone: 1, carbcl: 1 }; return s; };
  V6.buyFluid = function (id, big) { const s = V6.stock(), fd = D.fluids[id], pk = big ? fd.drum : fd.can, price = Math.round(pk.p * G.px()); if (s.money < price) { G.toast('Не хватает денег.', 'bad'); return false; } G.money(-price, 'ownParts'); const t = V6.shipTime(); s.deliveries.push({ fl: id, l: pk.l, src: 'store', day: t.day, min: t.min }); G.toast('Заказано: ' + fd.n.toLowerCase() + ', ' + pk.l + ' л за ' + U.money(price) + '. Привезёт фургон из магазина ' + t.txt + '.', 'good'); return true; };
  V6.buyCons = function (id, n) { const s = V6.stock(), cd = D.cons[id], price = Math.round(cd.p * (n || 1) * G.px()); if (s.money < price) { G.toast('Не хватает денег.', 'bad'); return false; } G.money(-price, 'ownParts'); const t = V6.shipTime(); s.deliveries.push({ cons: id, n: n || 1, src: 'store', day: t.day, min: t.min }); G.toast('Заказано: ' + cd.n + ' ×' + (n || 1) + ' за ' + U.money(price) + '. Привезёт фургон из магазина ' + t.txt + '.', 'good'); return true; };
  // v6.1: жидкости и расходники не появляются в гараже сами — их привозит фургон магазина (1–2 часа, вечером — утром)
  V6.shipTime = function () { const s = S(); let day = s.day, min = s.min + U.ri(50, 110); if (min > 1080) { day++; min = 470 + U.ri(0, 40); } return { day, min, txt: day > s.day ? 'завтра к ' + U.time(min) : 'к ' + U.time(min) }; };
  V6.inbound = function () { const s = S(), r = { fl: {}, cons: {} }, add = d => { if (d.fl) r.fl[d.fl] = (r.fl[d.fl] || 0) + d.l; if (d.cons) r.cons[d.cons] = (r.cons[d.cons] || 0) + d.n; }; (s.deliveries || []).forEach(add); for (const v of s.veh || []) (v.cargo || []).forEach(add); return r; };
  const baseUnload = G.unload; G.unload = function (cargo) { const s = V6.stock(), rest = []; let got = 0; for (const d of cargo) { if (d.fl) { s.flSt[d.fl] = (s.flSt[d.fl] || 0) + d.l; got++; } else if (d.cons) { s.cons[d.cons] = (s.cons[d.cons] || 0) + d.n; got++; } else rest.push(d); } if (got && !rest.length) WW.emit('sound', 'box'); if (got) G.note('Фургон привёз жидкости и расходники: ' + got + ' поз. — уже на складе.', 'good'); return baseUnload.call(this, rest); };
  // взять жидкость со склада; недостача докупается в магазине втридорога
  V6.useFluid = function (id, liters) { const s = V6.stock(), fd = D.fluids[id], have = s.flSt[id] || 0, take = Math.min(have, liters), short = liters - take; s.flSt[id] = Math.round((have - take) * 10) / 10; if (short > .05) { const c = Math.round(short * fd.can.p / fd.can.l * 1.6 * G.px()); G.money(-c, 'partsCost'); return { short, cost: c }; } return { short: 0, cost: 0 }; };
  // расходник: хватило ли (частичный баллон тоже идёт в дело)
  V6.useCons = function (map) { if (!map) return []; const s = V6.stock(), miss = []; for (const id in map) { const have = s.cons[id] || 0; if (have >= map[id] - 1e-6) s.cons[id] = Math.round((have - map[id]) * 100) / 100; else { s.cons[id] = 0; miss.push(id); } } return miss; };

  // =====================================================================
  // новая игра и загрузка: режим, 50 узлов, жидкости
  // =====================================================================
  const prep = function () { const s = S(); s.set.mode = s.set.mode || 'sim'; V6.stock(); s.v6 = 1; for (const id in s.cars) { const car = s.cars[id]; if (D.migrate6(car)) C.refreshFaults(car); FL.get(car); } for (const it of s.parts || []) if (it.node === 'wheels' && it.rimFix == null) it.rimFix = 1; };
  const baseNew = G.newGame; G.newGame = function () { const r = baseNew.apply(this, arguments); prep(); if (V6.nextMode) { S().set.mode = V6.nextMode; } return r; };
  const baseLoad = G.load; G.load = function () { const r = baseLoad.apply(this, arguments); if (r !== false && S()) prep(); return r; };
  const baseGen = C.gen; C.gen = function (o) { const car = baseGen.apply(this, arguments); if (car && car.nodes) { FL.init(car); // низкий уровень жидкости даёт свою жалобу
      const f = car.fl, add = (cond, node, sym) => { if (cond && car.nodes[node] && !car.nodes[node].gone && !car.faults.some(x => x.sym === sym) && D.sym[sym]) C.addFault(car, node, sym, Math.min(car.nodes[node].t, U.rf(18, 40))); };
      if (o && o.quality !== 'good') { add(f.cool.lv < .25, 'wpump', 'overheat'); add(f.oil.lv < .2, 'oilpump', 'oil_light'); add(f.brake.lv < .25, 'mcyl', 'hard_pedal'); add(f.ps.lv < .25, 'pss', 'heavy_steer'); } }
    return car; };

  // =====================================================================
  // тесты: проверка жидкостей; расходники на тестах
  // =====================================================================
  const baseTD = O.testDone; O.testDone = function (o, t, p) {
    const car = S().cars[o.car], miss = V6.useCons(D.consTest[t]);
    baseTD.apply(this, arguments);
    if (D.tests[t] && D.tests[t].fluids) { FL.get(car).known = true; const low = FL.low(car); G.note('Жидкости ' + C.short(car) + ': ' + (low.length ? 'ниже нормы — ' + low.map(id => D.fluids[id].short.toLowerCase()).join(', ') + '.' : 'всё в норме.'), low.length ? 'info' : 'good', ['order', o.id]); }
    if (miss.length) { for (const id in (D.tests[t] || {}).nodes || {}) { const n = car.nodes[id]; if (n && !n.gone) { n.lo = Math.max(0, Math.min(n.lo, n.t) - 6); n.hi = Math.min(100, Math.max(n.hi, n.t) + 6); } }
      G.toast('Нет: ' + miss.map(id => D.cons[id].short).join(', ') + '. Тест «' + D.tests[t].n + '» прошёл грязнее, вилка шире.', 'bad', ['panel', 'stock']); }
  };

  // =====================================================================
  // работы: доступ (что снять), закисание, расходники, жидкости
  // =====================================================================
  V6.depsOf = function (car, node) { const out = [], seen = {}; const go = id => { for (const d of D.deps[id] || []) { if (seen[d]) continue; seen[d] = 1; if (car.nodes[d] && !car.nodes[d].gone) out.push(d); go(d); } }; go(node); return out; };
  const accessH = (car, list) => list.reduce((s, d) => s + (D.nodes[d].repl || D.nodes[d].rep || .5) * .45, 0);
  const baseMk = O.mkJob; O.mkJob = function (o, sp) {
    const j = baseMk.apply(this, arguments), car = S().cars[o.car];
    if (V6.sim() && j.node && (j.kind === 'replace' || j.kind === 'repair')) {
      const dl = V6.depsOf(car, j.node); if (dl.length) { const ex = accessH(car, dl); j.h += ex; j.access = dl; j.accH = Math.round(ex * 10) / 10; j.name += ' · доступ +' + (Math.round(ex * 10) / 10) + ' ч'; O.price(o, j); }
    }
    if (j.kind === 'svc' && D.svc[j.key] && D.svc[j.key].fl) j.fl = D.svc[j.key].fl;   // жидкость: при работе берём со склада, а за купленную в магазине деньги вернутся
    return j;
  };
  // снятие в симуляторе: сначала то, что мешает; колесо снимается в сборе с резиной
  const baseAdd = O.addJob; O.addJob = function (o, sp) {
    const car = o && S().cars[o.car];
    if (car && V6.sim() && sp.kind === 'remove' && sp.node && !O.why(o, sp)) {
      const dl = V6.depsOf(car, sp.node).reverse().filter(d => d !== sp.node && !o.jobs.some(j => j.node === d && j.status !== 'declined' && j.status !== 'done'));
      for (const d of dl) if (!(D.assembly[d] || []).includes(sp.node)) { const why = O.why(o, { kind: 'remove', node: d }); if (!why) baseAdd.call(this, o, { kind: 'remove', node: d }); }
    }
    return baseAdd.apply(this, arguments);
  };
  const baseStart = O.onJobStart; O.onJobStart = function (o, j, p) {
    baseStart.apply(this, arguments);
    if (j.v6s) return; j.v6s = 1; const car = S().cars[o.car]; if (!car) return;
    // расходники под работу
    if (j.node && D.consJob[j.node] && j.kind !== 'svc') { const miss = V6.useCons(D.consJob[j.node]); if (miss.length) { const ex = j.left * .15; j.left += ex; j.tot += ex; j.qpen = 6; o.notes.push('Нет расходника: ' + miss.map(id => D.cons[id].short).join(', ') + '. Работа дольше и чуть хуже.'); if (S().consWarn !== S().day) { S().consWarn = S().day; G.toast('Кончились расходники: ' + miss.map(id => D.cons[id].short).join(', ') + '. Купи на складе.', 'bad', ['panel', 'stock']); } } }
    // закисание и крошение: сам узел и всё, что снимаем ради доступа
    if (j.node && (j.kind === 'remove' || j.kind === 'replace' || j.kind === 'repair')) {
      const list = [j.node].concat(j.access || []), ar = car.rust ? (car.rust.sills.r + car.rust.floor.r + car.rust.frame.r) / 300 : 0;
      for (const id of list) {
        const sz = D.seize[id], n = car.nodes[id]; if (!sz || !n) continue;
        const pr = sz.p * Math.pow(Math.max(0, 100 - n.t) / 100, 1.3) * (D.nodes[id].rusty ? 1 + ar * 1.5 : 1) * (V6.sim() ? 1 : .5);
        if (!U.chance(pr)) continue;
        let ex, txt;
        if (sz.k === 'stuck') { const miss = V6.useCons({ wd40: .3 }); if (!miss.length) { ex = j.left * .25; txt = D.nodes[id].n + ': ' + sz.t + '. WD-40 помогла, плюс ' + U.dur(ex) + '.'; } else { ex = j.left * .7; txt = D.nodes[id].n + ': ' + sz.t + '. WD-40 нет — грели горелкой и ломали воротком, плюс ' + U.dur(ex) + '.'; } }
        else { ex = j.left * .4; const c = Math.round(U.rf(4, 15) * G.px()); G.money(-c, 'partsCost'); txt = D.nodes[id].n + ': ' + sz.t + '. Новый крепёж ' + U.money(c) + ', плюс ' + U.dur(ex) + '.'; }
        j.left += ex; j.tot += ex; j.seized = (j.seized || 0) + 1; o.notes.push(txt); G.toast('№' + o.id + ': ' + txt, 'bad', ['order', o.id]); break;
      }
    }
  };
  const baseFin = O.finishJob; O.finishJob = function (o, j, p) {
    const s = S(), car = s.cars[o.car], it = j.kind === 'install' && j.item ? s.parts.find(x => x.id === j.item) : null, tire = it && it.tire;
    baseFin.apply(this, arguments);
    if (!car || j.status !== 'done') return;
    if (j.qpen && j.node && car.nodes[j.node] && !car.nodes[j.node].gone) car.nodes[j.node].t = Math.max(1, car.nodes[j.node].t - j.qpen * .5);
    // колесо в сборе: диск снимается вместе с резиной, ставится тоже вместе
    if (j.kind === 'remove' && j.node === 'rims' && car.nodes.wheels && !car.nodes.wheels.gone) { const rim = s.parts.filter(x => x.node === 'rims').pop(); if (rim) { const w = car.nodes.wheels; rim.tire = { t: w.t, grade: w.grade, reps: w.reps }; w.gone = true; w.t = 0; w.lo = 0; w.hi = 0; } }
    if (j.kind === 'install' && j.node === 'rims' && tire && car.nodes.wheels && car.nodes.wheels.gone) Object.assign(car.nodes.wheels, { gone: false, t: tire.t, grade: tire.grade, reps: tire.reps, lo: Math.max(0, tire.t - 2), hi: Math.min(100, tire.t + 2) });
    // жидкости
    if (j.kind === 'svc' && j.fl) { const f = FL.get(car)[j.fl], sv = D.svc[j.key], need = sv.mode === 'chg' ? D.fluids[j.fl].cap : Math.max(.2, (1 - f.lv) * D.fluids[j.fl].cap); const st = V6.stock().flSt, take = Math.min(st[j.fl] || 0, need); st[j.fl] = Math.round(((st[j.fl] || 0) - take) * 10) / 10; f.lv = 1; if (sv.mode === 'chg') f.q = 100;
      if (take > 0 && j.cost > 0) { const back = Math.round(j.cost * take / need); G.money(back, 'partsCost'); o.notes.push(D.fluids[j.fl].n + ': ' + take.toFixed(1) + ' л со своего склада — в магазине не покупали (' + U.money(back) + ' осталось в кассе).'); } }
    // замена узла, который течёт, не доливает жидкость сама — но после замены радиатора, помпы и ГТЦ жидкость новая
    if ((j.kind === 'replace' || j.kind === 'install') && j.node) { const map = { cool: 'cool', wpump: 'cool', mcyl: 'brake', pss: 'ps', gearbox: 'atf', oilpump: 'oil' }, fid = map[j.node]; if (fid) { const f = FL.get(car)[fid], u = V6.useFluid(fid, Math.round(D.fluids[fid].cap * .8 * 10) / 10); f.lv = 1; f.q = 100; if (u.short) o.notes.push(D.fluids[fid].n + ': залили купленной, ' + U.money(u.cost) + '.'); } }
  };

  // =====================================================================
  // рекомендации: ремонт или замена — что выгоднее клиенту
  // =====================================================================
  V6.recOpts = function (o, node) {
    const s = S(), car = s.cars[o.car], nd = D.nodes[node], n = car.nodes[node], m = C.model(car), px = G.px(), rate = o.rate || s.set.rate, mk = 1 + s.set.markup;
    const noOEM = C.noOEMModel && C.noOEMModel(car.model), gr = noOEM ? 'analog' : 'oem';
    const repl = nd.repl ? Math.round(nd.repl * rate + nd.part * m.pm * px * D.grades[gr].price * mk) : null;
    const rep = nd.rep && n.t >= (O.JUNK_T || 15) ? Math.round(nd.rep * rate + nd.part * m.pm * px * .12 * mk) : null;
    let better = repl == null ? 'repair' : rep == null ? 'replace' : null, why = '';
    if (!better) { const pricey = nd.part * m.pm > 220; if (noOEM && n.t >= 30) { better = 'repair'; why = 'новой оригинальной детали уже нет, а родную можно восстановить'; } else if (pricey && n.t >= 25) { better = 'repair'; why = 'узел дорогой, а ремкомплект вернёт ему почти весь ресурс за малую долю цены'; } else { better = 'replace'; why = 'ремонт почти не дешевле, а новая деталь прослужит дольше'; } }
    return { rep, repl, better, why, gr };
  };
  V6.recommend = function (o, node, kind) { const opt = V6.recOpts(o, node), sp = kind === 'repair' ? { kind: 'repair', node, grade: 'oem' } : { kind: 'replace', node, grade: opt.gr }; const why = O.why(o, sp); if (why) return why; const j = O.addJob(o, sp); if (!j) return 'недоступно на этой стадии'; j.rec = 1; j.name = '💡 ' + j.name; return ''; };
  // кандидаты в рекомендации: известно, что узел плох, но клиент приехал не с этим
  V6.recCands = function (o) { const car = S().cars[o.car], claimed = new Set(car.faults.filter(f => (o.syms || []).includes(f.sym)).map(f => f.node)); return C.nodeIds(car).filter(id => id !== 'panels' && id !== 'frame' && !claimed.has(id) && !car.nodes[id].gone && car.nodes[id].hi < 50 && !o.jobs.some(j => j.node === id && j.status !== 'declined')); };

  // =====================================================================
  // б/у: сначала согласовать с клиентом, потом ехать
  // =====================================================================
  const baseFetch = B.fetch; B.fetch = function (of, pid, oid, jid) {
    const s = S(), o = s.orders[oid], j = o && jid != null ? o.jobs.find(x => x.id === jid) : null;
    if (o && o.type !== 'own' && j && j.status === 'prop') {
      if (of.taken || j.usedOf || j.wait) return false;
      j.usedOf = JSON.parse(JSON.stringify(of)); j.usedPid = pid; j.grade = of.nos ? 'oem' : 'used'; j.cg = j.grade; j.used = !of.nos; j.nos = !!of.nos; j.cost = Math.round(of.price);
      if (!of.panel) j.oem = Math.max(j.oem || 0, D.nodes[of.node].part * C.model(s.cars[o.car]).pm * G.px());
      const nm = of.panel ? D.bodyWork.swap.n + ': ' + D.panels[of.panel].n.toLowerCase() : D.nodes[of.node].n + ': замена';
      j.name = nm + ' (' + (of.nos ? 'NOS' : 'б/у, со слов ' + of.stated + '%') + ', ждёт согласования)'; O.price(o, j); B.forget(of);
      G.toast('«' + of.who + '» отложил деталь. Поедем, когда клиент согласует смету.', 'info', ['order', o.id]); return true;
    }
    return baseFetch.apply(this, arguments);
  };
  function bookReservedPart(o, j) {
    const s = S(), of = j.usedOf, courier = B.courier();
    if (s.money < of.price + (courier ? 0 : B.deliveryFee(of))) return;
    const available = p => p.state === 'work' && !p.arriveAt && !(p.task && p.task.type === 'ride');
    const worker = courier && (s.pawns.find(p => p.id === j.usedPid && available(p)) || s.pawns.find(available));
    if (courier && !worker && s.phase === 'day' && s.min + of.dist * 2 + 15 <= 1125) return;
    if (baseFetch.call(B, of, worker ? worker.id : null, o.id, j.id, true)) {
      delete j.usedOf;
      delete j.usedPid;
    }
  }
  const baseOP = O.orderPart; O.orderPart = function (o, j) {
    if (!j.usedOf || j.wait) return baseOP.apply(this, arguments);
    j.status = 'ordered';
    bookReservedPart(o, j);
  };
  const baseUsedTick = O.tick; O.tick = function (dt) {
    const result = baseUsedTick.apply(this, arguments), s = S();
    if (Math.floor(s.min) !== Math.floor(s.min - dt)) {
      for (const o of Object.values(s.orders)) {
        for (const j of o.jobs) if (j.status === 'ordered' && j.usedOf && !j.wait) bookReservedPart(o, j);
      }
    }
    return result;
  };

  // =====================================================================
  // гарантия: уладить с клиентом
  // =====================================================================
  const LINES = {
    open: ['«Я неделю назад отдал вам кучу денег, и опять то же самое!»', '«Вы вообще знаете, что делаете? Мне на работу ездить!»', '«Жена говорит: езди к Big Al’s. Убедите меня, что она неправа.»'],
    calm: ['«Ладно. Посмотрим, как сделаете в этот раз.»', '«Ну хоть по-человечески разговариваете.»', '«Окей. Но это последний шанс.»'],
    angry: ['«Не надо мне сказки рассказывать!»', '«То есть я ещё и виноват?»', '«Это всё, что вы можете предложить?»']
  };
  V6.TALK = {
    sorry: { n: 'Извиниться и признать ошибку', f: (o, p) => 6 + p.skills.talk * .5 - (o.tSorry++ ? 6 : 0) },
    explain: { n: 'Объяснить, что случилось', f: (o, p) => U.chance(.35 + p.skills.talk * .03) ? 9 : -7 },
    disc15: { n: 'Скидка 15% на детали', f: o => { const was = o.disc || 0; o.disc = Math.max(was, .15); return was >= .15 ? 0 : 10; } },
    disc30: { n: 'Скидка 30% на детали', f: o => { const was = o.disc || 0; o.disc = Math.max(was, .3); return was >= .3 ? 0 : (was ? 8 : 17); } },
    wash: { n: 'Бесплатно помыть и пропылесосить', f: o => o.tWash++ ? 0 : 6 },
    blame: { n: 'Сказать, что это не наша вина', f: (o, p) => U.chance(.15 + p.skills.talk * .01) ? 4 : -14 }
  };
  V6.talk = function (o, key) {
    const s = S(), p = s.pawns.find(x => x.owner) || s.pawns[0], a = V6.TALK[key]; if (!a || (o.talkN || 0) >= 3) return null;
    o.tSorry = o.tSorry || 0; o.tWash = o.tWash || 0; const d = Math.round(a.f(o, p)); o.calm = U.clamp((o.calm || 0) + d, -20, 40); o.talkN = (o.talkN || 0) + 1;
    if (key === 'wash') { const car = s.cars[o.car]; if (car) car.detail = Math.min(1, (car.detail || 0) + .25); }
    o.jobs.forEach(j => O.price(o, j)); P().xp(p, 'talk', .4);
    return { d, line: U.pick(d >= 5 ? LINES.calm : d < 0 ? LINES.angry : LINES.calm.concat(LINES.angry)) };
  };
  V6.talkOpen = () => U.pick(LINES.open);

  // =====================================================================
  // сроки, предлагаемые клиенту: ×1.5
  // =====================================================================
  const baseNorm = O.normMins; O.normMins = function () { return Math.round(baseNorm.apply(this, arguments) * 1.5); };

  // =====================================================================
  // достижения: проверка каждый час, баффы, Junkyard 24
  // =====================================================================
  V6.BUFF = { faxall: ['clients', 1.03, '+3% клиентов: тебя узнают'], first: ['clients', 1.02, '+2% клиентов'], fifty: ['tools', .97, 'работа на 3% быстрее'], flip: ['parts', .98, 'детали на 2% дешевле'], bigflip: ['parts', .98, 'детали на 2% дешевле'],
    boss: ['tools', .98, 'работа на 2% быстрее'], crew: ['tools', .97, 'работа на 3% быстрее'], rich: ['delivery', .93, 'доставка на 7% быстрее'], racer: ['clients', 1.03, '+3% клиентов'],
    collector: ['parts', .97, 'детали на 3% дешевле'], master: ['clients', 1.03, '+3% клиентов'], free: ['delivery', .95, 'доставка на 5% быстрее'], stars: ['clients', 1.04, '+4% клиентов'],
    center: ['tools', .97, 'работа на 3% быстрее'], junkwin: ['parts', .97, 'детали на 3% дешевле'], champ: ['clients', 1.05, '+5% клиентов'] };
  const baseMod = G.mod; G.mod = function (key) { let v = baseMod.apply(this, arguments); const a = S() && S().ach; if (a) for (const id in a) { const b = V6.BUFF[id]; if (b && b[0] === key) v *= b[1]; } return v; };
  const baseAch = E.achievements; E.achievements = function () { const s = S(), had = Object.assign({}, s.ach); baseAch.apply(this, arguments); for (const id in s.ach) if (!had[id]) WW.emit('trophy', { id }); };
  const baseRF = WW.M.raceFinish; WW.M.raceFinish = function () { const s = S(), r = s.race, type = r && r.type; const out = baseRF.apply(this, arguments); if (type === 'junk' && r && r.res && r.res.win && !s.ach.junkwin) { s.ach.junkwin = s.day + 1; WW.emit('trophy', { id: 'junkwin' }); } return out; };

  // =====================================================================
  // затор: если что-то стоит больше двух игровых часов — кнопка «Разрулить»
  // =====================================================================
  const baseStep = G.step; G.step = function (dt) {
    const s = S(), m0 = s && s.min; baseStep.apply(this, arguments);
    if (!s || s.phase !== 'day' || Math.floor(s.min) === Math.floor(m0)) return;
    if (Math.floor(s.min / 60) !== Math.floor(m0 / 60)) E.achievements();
    let worst = 0;
    const chk = o => { const k = 'p' + o.id; const last = V6.jamPos[k]; if (last && Math.hypot(last[0] - o.x, last[1] - o.y) < .08) last[2] += s.min - m0; else V6.jamPos[k] = [o.x, o.y, 0]; worst = Math.max(worst, V6.jamPos[k][2]); };
    for (const id in s.cars) { const c = s.cars[id]; if (c.mv && !c.mv.tow && c.lot) chk(c); }
    for (const v of s.veh) chk({ id: 'v' + v.id, x: v.x, y: v.y });
    V6.jam = worst;
  };
  V6.jamPos = {}; V6.jam = 0;
  V6.unjam = function () {
    const s = S(), N = WW.N; let n = 0;
    for (const v of s.veh.slice()) { const car = v.car && s.cars[v.car];
      if (v.kind === 'tow' && car) { if (v.mode === 'in') G.place(car, v.dest); else { if (car.slot && s.slotCar[car.slot] === car.id) delete s.slotCar[car.slot]; car.lot = false; car.slot = null; if (car.keep) car.away = true; else delete s.cars[car.id]; } car.mv = null; }
      if (v.kind === 'van' && v.cargo) { G.unload(v.cargo); v.cargo = null; }
      n++; }
    s.veh = [];
    for (const id in s.cars) { const c = s.cars[id]; if (!c.mv || !c.lot || c.mv.queued) continue; n++;
      if (c.dest === 'exit') { c.mv = null; c.push = null; if (c.slot && s.slotCar[c.slot] === c.id) delete s.slotCar[c.slot]; c.lot = false; c.slot = null; if (c.keep) { c.away = true; c.dest = null; } else delete s.cars[c.id]; }
      else if (c.dest && N.slot(c.dest)) { c.mv = null; c.push = null; G.place(c, c.dest); c.dest = null; }
      else c.mv = null; }
    for (const p of s.pawns) if (p.task && p.task.type === 'push') { p.task = null; p.path = null; }
    V6.jamPos = {}; V6.jam = 0; G.toast('Разрулили: кто ехал — доехал, кто уезжал — уехал' + (n ? ' (' + n + ')' : '') + '.', 'good');
    return n;
  };
})(globalThis.WW);
