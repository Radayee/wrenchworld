// WRENCHWORLD v5.6 — поездки: своя машина (галка «разъездная») или такси; тест-драйв сотрудником на машине клиента
(function (WW) {
  'use strict';
  const T = WW.T = {}, U = WW.U, D = WW.D, N = WW.N, C = WW.C;
  const S = () => WW.S, G = () => WW.G, P = () => WW.P;
  const money = n => WW.U.money ? WW.U.money(n) : '$' + n;

  // своя машина, на которой сейчас можно уехать: на ходу, стоит на месте, без наряда, не на витрине, не занята другой поездкой
  T.usable = function (c) {
    return c && c.owner === 'player' && c.lot && c.slot && !c.mv && !c.order && !c.push && !c.sale && !c.away && !c.keep && !c.res && C.runs(c) && !!N.route(c.x, c.y, c.slot, 'exit');
  };
  T.cars = () => Object.values(S().cars).filter(T.usable);
  T.fare = dur => Math.max(8, Math.round((6 + dur * .22) * G().px() / 2) * 2);

  // ---------- запрос поездки ----------
  // trip: { k: 'inspect', lid } | { k: 'fetch', of, o, j }; dur — минут туда-обратно
  T.request = function (p, trip, dur) {
    const s = S(), g = G(), list = T.cars(), cour = list.filter(c => c.courier);
    if (s.phase !== 'day' || p.state !== 'work' || p.arriveAt || P().pushing(p) || (p.task && p.task.type === 'ride')) { g.toast(p.name + ' сейчас не может поехать.', 'bad'); return false; }
    if (cour.length) return T.go(p, trip, dur, 'car', cour[0].id);
    if (!list.length) {
      const fare = T.fare(dur); if (s.money < fare) { g.toast('Своей машины нет, а на такси не хватает денег: ' + money(fare) + '.', 'bad'); return false; }
      return T.go(p, trip, dur, 'taxi');
    }
    T.pending = { pid: p.id, trip, dur }; T.ask(); return true;
  };
  T.ask = function () {
    const pd = T.pending, s = S(), p = pd && P().byId(pd.pid); if (!p || !WW.MOD) return;
    const fare = T.fare(pd.dur), list = T.cars(), btn = (t, a, cls, d) => `<button class="btn ${cls || ''}" data-a="${a}" ${Object.entries(d || {}).map(([k, v]) => `data-${k}="${v}"`).join(' ')}>${t}</button>`;
    const lab = ({ inspect: 'осмотр машины', fetch: 'забрать деталь' })[pd.trip.k] || 'поездка';
    WW.MOD.show(`<h2>Как поедет ${WW.U.esc ? WW.U.esc(p.name) : p.name}?</h2><p>${lab[0].toUpperCase() + lab.slice(1)}: в пути около ${Math.round(pd.dur)} мин туда и обратно.</p><div class="menu">${btn('🚕 Такси — ' + money(fare), 'tpick', s.money >= fare ? 'pri' : '', { m: 'taxi' })}${list.map(c => btn('🚗 ' + C.short(c), 'tpick', '', { m: 'car', c: c.id })).join('')}${btn('Отмена', 'tpick', '', { m: 'no' })}</div><p class="mut sm">Чтобы машина ехала сама, без вопросов, отметь её «Разъездная» на странице машины.</p>`, '', 'trip');
  };
  T.pick = d => {
    const pd = T.pending; T.pending = null; WW.MOD && WW.MOD.hide(); if (!pd || d.m === 'no') return;
    const p = P().byId(pd.pid); if (!p) return;
    if (d.m === 'taxi') { const fare = T.fare(pd.dur); if (S().money < fare) { G().toast('Не хватает денег на такси.', 'bad'); return; } T.go(p, pd.trip, pd.dur, 'taxi'); }
    else { const c = S().cars[+d.c]; if (!T.usable(c)) { G().toast('Эта машина уже занята.', 'bad'); return; } T.go(p, pd.trip, pd.dur, 'car', c.id); }
  };

  // ---------- выход к транспорту ----------
  const side = (car, p) => { const sx = -Math.sin(car.ang), sy = Math.cos(car.ang), k = p.id % 2 ? 1.75 : -1.75; return [car.x + sx * k, car.y + sy * k]; };
  T.go = function (p, trip, dur, mode, carId) {
    if (P().pushing(p)) { G().toast('Сначала нужно докатить машину.', 'info'); return false; }
    const s = S(); P().drop(p);
    const car = mode === 'car' ? s.cars[carId] : null; if (car) car.res = true;
    if (trip.k === 'inspect') { const l = WW.M.lst(trip.lid); if (l) l.pend = true; }
    p.task = { type: 'ride', ph: 'go', mode, car: carId || null, trip, dur, w: 0 };
    const gt = WW.D.MAP.spots.gate, to = car ? side(car, p) : gt;
    P().goto(p, to[0], to[1]); if (!p.path && trip.k !== 'pickup') T.board(p);
    return true;
  };
  T.cancel = function (p, why) {
    const t = p.task; p.task = null; p.path = null;
    if (t && t.car) { const c = S().cars[t.car]; if (c) c.res = false; }
    if (t && t.trip && t.trip.k === 'inspect') { const l = WW.M.lst(t.trip.lid); if (l) l.pend = false; }
    if (why) G().toast(why, 'bad');
  };
  T.board = function (p) {
    const s = S(), g = G(), t = p.task; if (!t || t.type !== 'ride') return false;
    if(WW.regions?.blocked(true))return false;let car = null, mode = t.mode;
    if (mode === 'car') {
      car = s.cars[t.car]; if (car) car.res = false;
      if (t.trip.k === 'pickup') return g.departPickup(p, car, t.trip);
      if (!T.usable(car)) { if (T.cars().length === 0 && s.money >= T.fare(t.dur)) mode = 'taxi'; else { T.cancel(p, 'Машина стала недоступна — поездка отменена.'); return false; } }
    }
    if (mode === 'taxi') { const fare = T.fare(t.dur); if (s.money < fare) { T.cancel(p, 'Не хватает денег на такси.'); return false; } g.money(-fare, 'misc'); g.toast('Такси: ' + money(fare) + '.', 'info'); if (g.taxi) g.taxi(); }
    const until = s.min + t.dur;
    if (mode === 'car') {
      const out = N.route(car.x, car.y, car.slot, 'exit'); car.home = car.slot; car.keep = true; s.slotCar[car.home] = car.id; car.slot = null; car.dest = 'exit'; car.mv = { pts: out, i: 0 }; WW.emit('sound', 'engine');
      s.runs.push({ until, p: p.id, car: car.id, cargo: [], quiet: 1 }); p.driving = car.id;
    }
    p.task = null; p.path = null; p.state = 'away'; p.awayUntil = until; p.mode = mode;
    T.start(p, t.trip, until);
    return true;
  };
  T.start = function (p, trip, until) {
    const s = S(), g = G();
    if (trip.k === 'inspect') {
      const l = WW.M.lst(trip.lid); if (l) l.pend = false; if (!l) { p.awayUntil = s.min + 10; return; }
      s.trips.push({ until, lst: trip.lid, p: p.id, kit: !!trip.kit }); delete s.kitOut;   // v5.18: набор считается по выездам (M.kitAway), отдельной метки нет
      g.toast(p.name + ' уехал смотреть ' + C.short(s.cars[l.car]) + (p.mode === 'car' ? ' на своей машине' : ' на такси') + (trip.kit ? ', взял набор инструментов из мастерской' : ' налегке') + '. Вернётся к ' + U.time(until) + '.', 'info');
    } else if (trip.k === 'fetch') {
      s.usedTrips = s.usedTrips || []; s.usedTrips.push({ until, of: trip.of, p: p.id, o: trip.o, j: trip.j });
      g.toast(p.name + ' поехал за деталью к «' + trip.of.who + '»' + (p.mode === 'car' ? ' на своей машине' : ' на такси') + '. Вернётся к ' + U.time(until) + '.', 'info');
    }
  };
  T.kitPending = () => S().pawns.some(q => q.task && q.task.type === 'ride' && q.task.trip && q.task.trip.k === 'inspect' && q.task.trip.kit) || !!(T.pending && T.pending.trip.k === 'inspect' && T.pending.trip.kit);
  // вызывается из кадра сотрудника, когда он дошёл до машины или ворот
  T.arrived = p => { if (p.task && p.task.type === 'ride') T.board(p); };
  T.walking = (p, dt) => { const t = p.task; if (!t || t.type !== 'ride') return; t.w = (t.w || 0) + dt; if (t.trip.k === 'pickup' || t.w > 10) T.board(p); };

  // ---------- тест-драйв: сотрудник уезжает на машине и возвращается ----------
  // возвращает true, если машина уехала; false — тест проведут на месте
  T.testDrive = function (p, task, o) {
    const s = S(), car = s.cars[o.car], d = D.tests[task.test];
    if (!car || !d || !d.run || s.phase !== 'day') return false;
    if (!car.lot || !car.slot || car.mv || car.push || car.away || car.keep || !C.runs(car)) return false;
    const dur = d.min * (1.35 - p.skills.diag * .03), until = s.min + dur; if (until > 1120) return false;
    const out = N.route(car.x, car.y, car.slot, 'exit'); if (!out) return false;
    car.home = car.slot; car.keep = true; s.slotCar[car.home] = car.id; car.slot = null; car.dest = 'exit'; car.mv = { pts: out, i: 0 }; WW.emit('sound', 'engine');
    p.task = null; p.path = null; p.state = 'away'; p.awayUntil = until; p.driving = car.id; p.mode = 'car';
    s.runs.push({ until, p: p.id, car: car.id, cargo: [], quiet: 1, test: { o: o.id, t: task.test } });
    G().toast(p.name + ' уехал на тест-драйве на ' + C.short(car) + '. Вернётся к ' + U.time(until) + '.', 'info');
    return true;
  };
  // машина вернулась с тест-драйва: закрываем диагностику
  T.testBack = function (r) {
    const s = S(), o = s.orders[r.test.o], p = P().byId(r.p); if (!o) return;
    o.busy = null; if (p && o.tests.includes(r.test.t)) WW.O.testDone(o, r.test.t, p);
  };
})(globalThis.WW);
