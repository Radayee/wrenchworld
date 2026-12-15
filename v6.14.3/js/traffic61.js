// WRENCHWORLD v6.1 — движение: «Погрузка/выгрузка» как место-модуль (пустое — это дорога), очередь клиентов на улице
// с поворотником (2 часа терпения), фургоны ждут свободной зоны сколько угодно (через 2 часа водитель ругается),
// эвакуатор сдаёт задом в зону погрузки, все уступают дорогу, грузовикам нужна дорога шириной 3 клетки.
(function (WW) {
  'use strict';
  const U = WW.U, D = WW.D, G = WW.G, N = WW.N, O = WW.O, R = WW.R, MAP = D.MAP;
  const TR = WW.TR = {}, S = () => WW.S;
  const PATIENCE = 120, NAG = 120;
  TR.abs = () => S().day * 1440 + S().min;

  // ---------- модуль «Погрузка/выгрузка» ----------
  if (D.build.dock) D.build.dock.n = 'Погрузка/выгрузка (разметка)';
  TR.docks = () => N.slots().filter(s => s.kind === 'dock');
  TR.dockVan = id => S().veh.some(v => (v.kind === 'van' || v.kind === 'buyer' || v.kind === 'taxi') && v.dockId === id && v.st !== 'leave');
  // v6.6: фургон и покупатель заезжают в модуль так же, как эвакуатор: правая полоса, объезд очереди слева, аварийка, пауза и задом в зону
  TR.dockEnter = function (v, id) {
    const s = S(), sl = N.slot(id); if (!v || !sl || sl.kind !== 'dock') return v;
    v.dockId = id; v.dock = true;
    if (s.map && s.map.plots && (N.SW || 4) >= 6) TR.towScript(v, sl); else if (v.pts && v.pts.length > 2) v.revFrom = Math.max(1, v.pts.length - 3);
    return v;
  };
  // свободный модуль, до которого грузовик доедет (дорога шириной 3); busy — доехать можно, но все такие заняты
  TR.dockState = function () { if(WW.regions?.blocked(true))return {busy:true};
    const r = N.roadIn(); let busy = false;
    for (const s of TR.docks()) { const sc = S().slotCar[s.id]; if (sc && !S().cars[sc]) delete S().slotCar[s.id]; const a = {}; a[s.id] = 1; if (!N.vehRoute(r[0], r[1], s.x, s.y, a, true)) continue; if (S().slotCar[s.id] || TR.dockVan(s.id)) { busy = true; continue; } return { free: s, busy: false }; }
    return { free: null, busy };
  };
  TR.freeDock = () => TR.dockState().free;
  // куда подъезжает фургон или покупатель: свободный модуль; модули есть, но заняты — 'busy' (фургон встанет в очередь)
  const baseDrop = N.dropPoint; N.dropPoint = function () {
    const st = TR.dockState(); if (st.free) return [st.free.x, st.free.y, 'dock', st.free.id];
    if (st.busy) return N.streetSpot().concat(['busy']);
    return baseDrop.apply(this, arguments);
  };

  // ---------- фургоны: очередь к занятой зоне ----------
  const baseVan = G.van; G.van = function (cargo, src) {
    const s = S(); if (!s.vq) s.vq = [];
    const d = N.dropPoint();
    if (WW.regions?.blocked(true)||s.vq.length || d[2] === 'busy') { const q = { id: s.nextId++, cargo, src: src || 'store', t0: TR.abs(), nag: 0, px: s.map && s.map.plots ? N.W + 9 : null }; s.vq.push(q); if (s.vq.length === 1) G.toast('Фургон с деталями ждёт у въезда: зона погрузки/выгрузки занята.', 'bad', ['panel', 'build']); return q; }
    const v = baseVan.call(this, cargo, src);
    if (v && d[2] === 'dock') TR.dockEnter(v, d[3]);
    return v;
  };
  function queueTow(car, mode, dest) {
    const s = S(), line = s.vq || (s.vq = []);
    const q = { id: s.nextId++, kind: 'tow', mode, car: car.id, dest, t0: TR.abs(), nag: 0, px: N.W + 9 };
    line.push(q);
    if (mode === 'in') car.mv = { tow: q.id, queued: true };
    else { car.outTow = q.id; car.wantExit = false; }
    return q;
  }
  TR.tickVans = function () {
    const s = S(); if (!s.vq || !s.vq.length) return;
    const now = TR.abs(), q = s.vq[0];
    if (!TR.dockState().busy) {
      s.vq.shift();
      if (q.kind === 'tow') {
        const car = s.cars[q.car]; if (!car) return;
        if (q.mode === 'in') {
          if (car.mv?.tow === q.id) dispatchTow(car, 'in', q.dest);
        } else if (car.outTow === q.id) {
          car.outTow = null;
          if (!TR.towOut(car, true)) baseSend(car, 'exit');
        }
        return;
      }
      const d = N.dropPoint(), v = baseVan(q.cargo, q.src); if (v && d && d[2] === 'dock') TR.dockEnter(v, d[3]); return; }
    for (const x of s.vq) if (now - x.t0 >= NAG * (x.nag + 1)) { x.nag++; G.note('Водитель доставки: «Освободи зону погрузки/выгрузки! Стою уже ' + Math.floor((now - x.t0) / 60) + ' ч.»', 'bad', ['panel', 'build']); }
  };

  // ---------- эвакуатор: сдаёт задом в зону погрузки ----------
  const baseTow = G.tow;
  G.tow = function (car, mode, dest) {
    if (mode === 'in' && (S().vq?.length || TR.dockState().busy)) return queueTow(car, mode, dest);
    return dispatchTow(car, mode, dest);
  };
  function dispatchTow(car, mode, dest) {
    const s = S();
    if (mode === 'in' && dest) {
      const dk = TR.freeDock();
      if (dk && dk.id !== dest) { s.slotCar[dk.id] = car.id; car.after = dest; dest = dk.id; }
    }
    const v = baseTow.call(this, car, mode, dest);
    const sl = mode === 'in' && N.slot(dest);
    if (v && sl && sl.kind === 'dock' && s.map.plots && (N.SW || 4) >= 6) TR.towScript(v, sl);   // v6.4: встал в правой полосе, аварийка, задом в зону
    else if (mode === 'in' && v && v.pts && v.pts.length > 2) v.revFrom = Math.max(1, v.pts.length - 3);   // последние метры — задом
    return v;
  };
  // v6.4: эвакуатор едет по правой полосе (очередь объезжает по левой), встаёт за зоной, включает аварийку и аккуратно сдаёт задом
  const bez = (a, b, c, u) => [(1 - u) * (1 - u) * a[0] + 2 * (1 - u) * u * b[0] + u * u * c[0], (1 - u) * (1 - u) * a[1] + 2 * (1 - u) * u * b[1] + u * u * c[1]];
  TR.towScript = function (v, sl) {
    const yR = N.STREET + 1.5, yL = N.STREET + 4.5, stopX = sl.x - 6.5, pts = [[N.W + 4, yR]], s = S();
    if(s.site==='ak'){
      pts[0]=[-5,yR];pts.push([sl.x-6,yR],[sl.x,yR],[sl.x,sl.y]);v.x=-5;v.y=yR;v.ang=0;v.pts=pts;v.i=1;v.in=pts.map(p=>p.slice());v.revFrom=3;return
    }else if(WW.regions?.rear()){
      pts[0]=[N.W+4,4];pts.push([117,4],[117,75],[116,yR]);
    }else if(s.site==='rail2'){
      const cr=N.objs('crossing')[0]?.x||76;pts.push([cr,yR],[cr,52],[sl.x,52],[sl.x,sl.y]);v.x=pts[0][0];v.y=yR;v.pts=pts;v.i=1;v.in=pts.map(p=>p.slice());v.revFrom=2;return;
    }else if (!['ca','co'].includes(s.site)&&s.street && s.street.length) { const h0 = TR.streetPos(0)[0], h1 = TR.streetPos(s.street.length - 1)[0]; pts.push([h1 + 12, yR], [h1 + 6, yL], [h0 - 6, yL], [Math.max(stopX + 6, h0 - 12), yR]); }
    pts.push([stopX + 4, yR], [stopX, yR]);
    v.revFrom = pts.length;
    const P0 = [stopX, yR], P1 = [sl.x, yR], P2 = [sl.x, sl.y]; for (let k = 1; k <= 12; k++) pts.push(bez(P0, P1, P2, k / 12));
    v.x = pts[0][0]; v.y = pts[0][1]; v.pts = pts; v.i = 1; v.in = pts.map(q => q.slice()); v.dockScript = { x: sl.x, y: sl.y, stopX };
  };
  TR.towLeave = function (v) { const yR = N.STREET + 1.5, d = v.dockScript, P0 = [d.x, d.y], P1 = [d.x, yR], P2 = [d.x - 6, yR], pts = []; for (let k = 1; k <= 10; k++) pts.push(bez(P0, P1, P2, k / 10)); pts.push([-8, yR]); return pts; };
  // v6.7: на свалку и дилеру оптом машину забирает эвакуатор, который встаёт в зону погрузки как при привозе.
  // Дальше машину на платформу перегоняют (на ходу) или затаскивают толканием (не на ходу); эвакуатор стоит с аварийкой и ждёт.
  // Нет доступной по дороге зоны — по-старому (на ходу уезжает сама, неходовую забирает эвакуатор прямо во дворе).
  // v6.8: клиент за готовой машиной приезжает на жёлтом американском седане-такси: такси встаёт в зону погрузки
  // (как фургон), клиент выходит и идёт в офис к стойке, такси уезжает. Нет свободной зоны — высаживает у въезда
  const TAXI = ['caprio', 'meridian', 'sovereign', 'kay', 'valiance', 'devore'];
  TR.taxiClient = function (o) {
    const s = S(); if (!s.map || !s.map.plots || (N.SW || 4) < 6) return false;
    const r = N.roadIn(), dk = TR.freeDock(), d = dk ? [dk.x, dk.y] : N.dropPoint(); if (!d) return false;
    const a = {}; if (dk) a[dk.id] = 1; const pts = N.vehRoute(r[0], r[1], d[0], d[1], a, !!dk); if (!pts) return false;
    const pool = TAXI.filter(id => WW.D.models[id] && WW.D.models[id].y[0] <= s.year), mid = pool.length ? pool[o.id % pool.length] : 'caprio', m = WW.D.models[mid];
    const R0 = { r: 0 }, v = { id: s.nextId++, kind: 'taxi', x: r[0], y: r[1], ang: Math.PI, pts, i: 0, st: 'go', wait: 0, in: pts.map(q => q.slice()), fare: o.id,
      spec: { model: mid, year: Math.min(m.y[1], s.year - 1), color: '#e2b02c', seed: o.id * 97 + 5, detail: .55, rust: { farch: R0, rarch: R0, sills: R0, floor: R0, frame: R0, doors: R0 } } };
    if (dk) TR.dockEnter(v, dk.id); s.veh.push(v); WW.emit('sound', 'engine'); return true;
  };
  // такси встало: пассажир выходит с правой стороны и идёт к стойке
  TR.taxiArrive = function (v) {
    const s = S(), o = s.orders[v.fare]; v.fare = null; if (!o || o.stage !== 'ready' || o.clientHere) return;
    const a = WW.D.arch[o.client.arch] || {}, sx = v.x - Math.sin(v.ang) * 1.6, sy = v.y + Math.cos(v.ang) * 1.6;
    let w = G.visitorOf(o.id); if (!w) w = G.visitor({ x: sx, y: sy, order: o.id, col: a.col, f: o.client.f }); else { w.x = sx; w.y = sy; }
    const cs = N.spot('client', 0, 0, o.id); G.vGo(w, cs[0], cs[1], 'here');
  };
  TR.towOut = function (car, fromQueue) {
    const s = S(); if (!s.map || !s.map.plots || (N.SW || 4) < 6) return false;
    if (!car.lot || (car.mv && car.mv.tow) || car.outTow) return false;
    if (!fromQueue && (s.vq?.length || TR.dockState().busy)) return !!queueTow(car, 'out');
    const dk = TR.freeDock(); if (!dk || !N.reach(car.x, car.y, car.slot, dk.id)) return false;
    const r = N.roadIn(), v = { id: s.nextId++, kind: 'tow', x: r[0], y: r[1], ang: Math.PI, car: car.id, mode: 'out', dest: dk.id, st: 'go', i: 0, wait: 3, fetch: 1 };
    s.slotCar[dk.id] = car.id; car.outTow = v.id; car.push = null; car.wantExit = false;
    TR.towScript(v, dk); s.veh.push(v); WW.emit('sound', 'engine');
    return true;
  };
  // true — эвакуатор ещё ждёт машину на платформе; при первом вызове отправляет машину в зону
  TR.towWait = function (v, car) {
    if (!car) return false;
    if (car.slot === v.dest && !car.mv && !car.push) return false;   // машина на платформе: цепляем и уезжаем
    if (!v.fetched) {
      v.fetched = true; v.hazard = true;
      const run = WW.C.runs(car);
      if (!G.send(car, v.dest)) { v.fetch = 0; const s = S(); if (s.slotCar[v.dest] === car.id) delete s.slotCar[v.dest]; return false; }   // не пробиться к зоне — грузим прямо с места, как раньше
      G.note(WW.C.short(car) + (run ? ' — эвакуатор встал в зону погрузки: машину перегоняют на платформу.' : ' — эвакуатор встал в зону погрузки: машину толкают на платформу, эвакуатор ждёт.'), 'info', ['car', car.id]);
    }
    return true;
  };
  const baseSend = G.send; G.send = function (car, dest) {
    if (dest === 'exit' && car && (car.viaDock || !WW.C.runs(car)) && (car.outTow || TR.towOut(car))) return true;
    return baseSend.apply(this, arguments);
  };
  const basePlace = G.place; G.place = function (car, slotId) {
    basePlace.apply(this, arguments);
    const sl = N.slot(slotId), s = S();
    if (sl && sl.kind === 'dock' && car.after) {
      const to = car.after; car.after = null;
      if (s.slotCar[to] === car.id) delete s.slotCar[to];
      if (car.leaveAfter) return;
      if (!N.slot(to) || s.slotCar[to] || !G.send(car, to)) { const f = G.freeSlot(['yard', 'park'], car); if (!f || !G.send(car, f.id)) G.note(WW.C.short(car) + ' стоит в зоне погрузки/выгрузки: откатить некуда. Фургоны встанут в очередь.', 'bad'); }
    }
  };

  // ---------- клиенты: очередь на улице с поворотником ----------
  const baseArrive = O.arrive; O.arrive = function (a) {
    const s = S();
    if (!s.street) s.street = [];
    if (a.type === 'comeback' || a.fromQ || ((a.airport||!WW.regions?.blocked())&&!s.street.length && G.freeSlot(['park', 'yard']))) return baseArrive.apply(this, arguments);   // в очереди — по порядку, без обгона
    if(s.street.length>=6){if(WW.regions?.blocked())return;return baseArrive.apply(this,arguments)}   // очередь до перекрёстка — разворачиваются сразу
    // v6.3: в очереди стоит настоящая машина того дома, откуда клиент
    if (WW.HS && s.map && s.map.plots && !a.model && a.type !== 'regular' && !a.con && a.hi == null) { const hi = O.customerHouse(a, WW.D.arch[a.arch]); if (hi != null) { WW.HS.spec(hi).q = 1; a.hi = hi; } }
    s.street.push({ id: s.nextId++, a, t0: TR.abs(), px: s.map && s.map.plots ? N.W + 9 : null });   // v6.6: машина подъезжает по улице и встаёт за предыдущей
    if (s.street.length === 1) G.toast('Клиент ждёт на улице с поворотником: во дворе нет места. Подождёт 2 часа.', 'bad', ['panel', 'build']);
    return null;
  };
  TR.tickStreet = function () {
    const s = S(); if (!s.street || !s.street.length) return;
    const now = TR.abs();
    while (s.street.length && !WW.regions?.blocked() && !(s.street[0].cut<=now) && G.freeSlot(['park', 'yard'])) { const q = s.street.shift(); q.a.fromQ = true; { const p0 = TR.streetPos(0); TR.nextFrom = [q.px != null ? Math.min(q.px, p0[0] + 8) : p0[0], p0[1]]; } if(q.a.fromLeft||s.site==='ak')TR.nextFrom=[q.px??.5,N.STREET+1.5];if(q.a.airport)TR.nextFrom=[164,17];if(q.py!=null)TR.nextFrom=[q.px,q.py];   /* v6.14: из кармана ожидания */ baseArrive(q.a); TR.nextFrom = null; }
    for (let i = s.street.length - 1; i >= 0; i--) {
      const q = s.street[i]; if ((q.cut?q.cut>now:now - q.t0 < PATIENCE) && s.phase === 'day' && s.min < 1140) continue;
      s.street.splice(i, 1); const a = q.a; TR.release(q, i);
      if (a.type === 'regular') { const DM = WW.DM, r = DM && DM.regOf(a.reg); if (r) r.next = s.day + 1; G.note('Постоянный клиент прождал на улице два часа и уехал. Приедет завтра.', 'bad', ['panel', 'build']); }
      else { G.note(a.con ? 'Машина по контракту простояла у въезда два часа и уехала. Заказчик это запомнит.' : 'Клиент простоял на улице с поворотником два часа и уехал.', 'bad', ['panel', 'build']); G.repAdd('s', a.con ? -1.2 : -.8); }
    }
  };
  // v6.3: уехавший из очереди не исчезает: перестраивается в левую полосу и уезжает в туман
  TR.release = function (q, i) { const s = S(); const p = TR.streetPos(i || 0); if (!s.leave) s.leave = []; s.leave.push({ east:q.east||q.a.fromLeft||s.site==='ak', x: q.px != null ? q.px : p[0], y: q.py != null ? q.py : p[1], t0: TR.abs(), spec: TR.qSpec(q) }); const h = q.a.hi != null && WW.HS ? WW.HS.spec(q.a.hi) : null; if (h) h.q = 0; };
  TR.qSpec = function (q) { const h = q.a.hi != null && WW.HS ? WW.HS.spec(q.a.hi) : null; return h && !h.none ? { model: h.model, year: h.year, color: h.col, seed: h.seed } : { key: 'q' + q.id }; };
  // v6.2: очередь стоит у самого въезда в правой полосе (ряд у участка) с поворотником; поток объезжает по левой полосе
  TR.streetPos = i => { if (S().map && S().map.plots) { const p0 = N.streetSpot(); return [p0[0] + i * 6.5, p0[1]]; } return [N.W - 2 - i * 5.6, MAP.roadY + 2.1]; };

  // ---------- уступить дорогу ----------
  // перед собой в конусе ±35° ближе 2.6 м кто-то движется или стоит — ждём; взаимная блокировка — через минуту едет тот, у кого id меньше
  TR.movers = function () {
    const s = S(), L = [];
    for (const v of s.veh) if (v.st !== 'load') L.push(v);
    for (const id in s.cars) { const c = s.cars[id]; if (c.lot && c.mv && !c.mv.tow) L.push(c); }
    return L;
  };
  G.yieldTo = function (o, dt, st) {
    if (st.grace > 0) { st.grace -= dt; return false; }
    const cx = Math.cos(o.ang), cy = Math.sin(o.ang), rev = st.rev || (st.revFrom != null && st.i >= st.revFrom) || st.revSeg === st.i, f = rev ? -1 : 1;
    for (const x of TR.movers()) {
      if (x === o || (o.car && x.id === o.car) || (x.mv && x.mv.tow === o.id) || x.carry) continue;
      const dx = x.x - o.x, dy = x.y - o.y, along = (dx * cx + dy * cy) * f, side = Math.abs(-dx * cy + dy * cx);
      if (along > .5 && along < 2.8 + (o.kind === 'tow' || o.dockScript ? 1.5 : 0) && side < 1.6) {
        st.yT = (st.yT || 0) + dt;
        if (st.yT > 1 + ((o.id || 0) % 5) * .25) { st.yT = 0; st.grace = 1.2; return false; }
        return true;
      }
    }
    st.yT = 0; return false;
  };

  // ---------- шаг ----------
  const baseStep = G.step; G.step = function (dt) {
    const r = baseStep.apply(this, arguments), s = S();
    if (s && (s.phase === 'day' || s.phase === 'night') && Math.floor(s.min) !== s.trMin) { s.trMin = Math.floor(s.min); TR.tickVans(); TR.tickStreet(); }
    return r;
  };
  // конец дня: очередь на улице разъезжается без штрафа (клиенты знают, что сервис закрыт)
  const baseEnd = G.endDay; G.endDay = function () { const s = S(); if (s.street) s.street.forEach((q, qi) => { const a = q.a; TR.release(q, qi); if (a.type === 'regular') { const DM = WW.DM, rr = DM && DM.regOf(a.reg); if (rr) rr.next = s.day + 1; } }); s.street = []; return baseEnd.apply(this, arguments); };

  // ---------- картинка: машины в очереди мигают поворотником, фургоны ждут с аварийкой ----------
  // v6.6: очередь живая: подъезжает по правой полосе, встаёт ровно за предыдущей (шаг 5.6) и подвигается вперёд, только когда впереди освободилось место
  TR.animQ = function (s) {
    if (!s.map || !s.map.plots) return;
    const list = (s.street || []).concat(s.vq || []), t = TR.abs(); let g = TR.qT == null ? 0 : t - TR.qT; TR.qT = t; if (g < 0 || g > 6) g = 99;
    let prev = null;
    list.forEach((q, i) => {
      const stop=s.site==='chi'?147:s.site==='co'?124:s.site==='ak'?47:TR.streetPos(0)[0];
      const tx=WW.regions?.blocked(!!q.kind||!!q.cargo)?stop+5.6*i:TR.streetPos(i)[0];
      if(s.site==='ak'||q.a?.fromLeft){
        const head=s.site==='ak'&&WW.regions.blocked()?47:s.map.plots.x0+4;
        if(!q.east){q.px=-8-i*7;q.east=true}
        q.px=Math.min(head-i*6.6,q.px+g*16);return
      }
      if (q.px == null || g === 99 || q.px < tx) q.px = tx; else q.px = Math.max(tx, q.px - 16 * g);
      if (prev != null) q.px = Math.max(q.px, prev + 6.5);
      if (q.kind === 'tow' && q.mode === 'in') {
        const car = s.cars[q.car];
        if (car && car.mv?.tow === q.id) { car.x = q.px + .9; car.y = TR.streetPos(i)[1]; }
      }
      prev = q.px;
    });
  };
  TR.draw = function (c, s) {
    const T = performance.now() / 1000, blink = Math.sin(T * 9) > 0; TR.animQ(s);
    (s.street || []).forEach((q, i) => {
      const p = [q.px != null ? q.px : TR.streetPos(i)[0], q.py != null ? q.py : TR.streetPos(i)[1]], sp = TR.qSpec(q), car = sp.key ? R.fakeCar(sp.key, s.year) : Object.assign({ detail: .6, rust: { farch: { r: 0 }, rarch: { r: 0 }, sills: { r: 0 }, floor: { r: 0 }, frame: { r: 0 }, doors: { r: 0 } } }, sp);
      R.drawFake(c, car, p[0], p[1], q.qa != null ? q.qa : q.east?0:Math.PI); const m = WW.D.models[car.model], hl = m ? m.L / 2 : 2.2, hw = m ? m.W / 2 : .9;
      if (blink) { c.fillStyle = '#ffb300'; c.beginPath(); c.arc(p[0] - hl + .25, p[1] - hw + .1, .2, 0, 7); c.arc(p[0] + hl - .25, p[1] - hw + .1, .2, 0, 7); c.fill(); }   // поворотник направо (к участку)
    });
    (s.vq || []).forEach((q, i) => {
      const p = [q.px != null ? q.px : TR.streetPos((s.street || []).length + i)[0], TR.streetPos(0)[1]], v = { kind: q.kind || 'van', src: q.src, x: p[0], y: p[1], ang: Math.PI }; R.vehicle(c, v);
      if (blink) { c.fillStyle = '#ffb300'; for (const yy of [-.9, .9]) for (const xx of [-2.8, 2.9]) { c.beginPath(); c.arc(p[0] + xx, p[1] + yy, .2, 0, 7); c.fill(); } }
    });
    for (const sl of TR.docks()) {   // разметка модуля
      const r = sl.rect; c.save(); c.strokeStyle = 'rgba(214,165,47,.8)'; c.lineWidth = .12; c.setLineDash([.5, .35]); c.strokeRect(r[0] + .1, r[1] + .1, r[2] - r[0] - .2, r[3] - r[1] - .2); c.setLineDash([]);
      c.fillStyle = 'rgba(214,165,47,.12)'; c.fillRect(r[0], r[1], r[2] - r[0], r[3] - r[1]);
      c.strokeStyle = 'rgba(214,165,47,.35)'; c.lineWidth = .1; for (let k = r[1] + .8; k < r[3]; k += 1.1) { c.beginPath(); c.moveTo(r[0] + .3, k); c.lineTo(r[2] - .3, k - .6); c.stroke(); }
      c.restore();
    }
  };
  if (R) { const baseAW = R.afterWorld; R.afterWorld = function (c, s) { if (baseAW) baseAW(c, s); if(!WW.flow?.active(s))TR.draw(c, s); }; }
})(globalThis.WW);
