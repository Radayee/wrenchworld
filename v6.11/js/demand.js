// WRENCHWORLD v5.16 — спрос. Три источника клиентов вместо одного:
// 1) случайные клиенты с улицы: их поток режет цена (индекс ставки и наценки к рынку), и чем ниже репутация, тем сильнее;
// 2) постоянные клиенты: довольный клиент возвращается со своей машиной, которую ты уже знаешь;
// 3) контракты: таксопарк, дилер, окружная служба. Открываются числом боксов и репутацией, дают поток по фиксированной ставке.
// Симуляция без DOM, грузится в Node.
(function (WW) {
  const U = WW.U, D = WW.D, C = WW.C, N = WW.N;
  const G = () => WW.G, O = () => WW.O;
  const DM = WW.DM = {};

  DM.st = () => { const S = WW.S; if (!S.dem) S.dem = { regs: [], con: [], offers: [], seen: {}, day: { walk: 0, lost: 0, regs: 0, con: 0 } }; return S.dem; };

  // ---------- цена ----------
  // индекс: 1.0 — ставка рынка и наценка 40%. Веса — доли в среднем счёте: детали чуть больше половины.
  DM.priceIndex = function () { const S = WW.S, mr = D.marketRate(S.year); return .45 * S.set.rate / mr + .55 * (1 + S.set.markup) / 1.4; };
  // чувствительность: при репутации 30 клиенты бегут от цены быстрее, при 90 — терпят дороже
  DM.priceK = rep => 1.8 - .5 * (rep == null ? G().rep() : rep) / 100;
  DM.priceF = (P, rep, soft) => U.clamp(Math.exp(-DM.priceK(rep) * (soft || 1) * ((P == null ? DM.priceIndex() : P) - 1)), .08, 1.35);
  DM.priceWhy = function () {
    const P = DM.priceIndex(), f = DM.priceF(P), rep = Math.round(G().rep());
    return 'Индекс цены ' + P.toFixed(2) + ' (1.00 — ставка рынка и наценка 40%).\nПри репутации ' + rep + ' поток с улицы ×' + f.toFixed(2) + '.\n'
      + (f < 1 ? 'Часть клиентов спрашивает цену по телефону и едет в Big Al’s.' : 'Дешевле рынка: приезжают и те, кто обычно ездит в Big Al’s.') + '\nПостоянные клиенты к цене вдвое терпимее, контракты идут по своей ставке.';
  };

  // ---------- постоянные клиенты ----------
  DM.regCap = () => 12 + Math.floor(G().rep() / 4);
  DM.regOf = carId => DM.st().regs.find(r => r.car === carId);
  DM.forget = carId => { const d = DM.st(); d.regs = d.regs.filter(r => r.car !== carId); };
  function dropReg(r, why) {
    const S = WW.S, d = DM.st(), car = S.cars[r.car];
    d.regs = d.regs.filter(x => x !== r);
    if (car) { car.reg = 0; car.keep = false; if (car.away && !car.order) delete S.cars[car.id]; }
    if (why) G().log(why, 'bad');
  }
  // машина постоянного клиента ждёт в сейве до следующего визита: округляем числа и обрезаем историю, чтобы сейв не пух
  function slim(car) {
    for (const id in car.nodes) { const n = car.nodes[id]; if (typeof n.t === 'number') n.t = Math.round(n.t * 10) / 10; }
    for (const z in car.rust || {}) { const R = car.rust[z]; if (typeof R.r === 'number') R.r = Math.round(R.r * 10) / 10; if (typeof R.acc === 'number') R.acc = Math.round(R.acc * 100) / 100; }
    if (car.hist && car.hist.length > 8) car.hist = car.hist.slice(-8);
  }
  // вызывается из выдачи машины клиенту, до отправки машины к выезду
  DM.paid = function (o, car, stars, late) {
    const S = WW.S, g = G(), d = DM.st();
    if (o.con) return conPaid(o, late);
    if (!o.client || o.type === 'own') return;
    const r = DM.regOf(car.id);
    if (r) {
      r.visits++; r.last = S.day;
      if (stars <= 2) { dropReg(r, o.client.name + ' больше не постоянный клиент: «' + (late ? 'Опять тянули с машиной.' : 'Раньше было лучше.') + '»'); return; }
      r.next = S.day + U.ri(8, 20); car.keep = true; slim(car); return;
    }
    if (o.type === 'comeback' || stars < 4 || d.regs.length >= DM.regCap()) return;
    if (!U.chance(stars >= 5 ? .4 : .25)) return;
    d.regs.push({ car: car.id, client: Object.assign({}, o.client), since: S.day, last: S.day, next: S.day + U.ri(8, 20), visits: 1 });
    car.keep = true; car.reg = 1; slim(car);
    g.note(o.client.name + ' теперь постоянный клиент: будет приезжать на ' + C.short(car) + '. Машину ты уже знаешь, диагностика пойдёт быстрее.', 'good');
  };

  // ---------- контракты ----------
  D.contracts = {
    taxi: { n: 'Таксопарк «Жёлтый кэб»', need: { bays: 3, rep: 45 }, per: [1, 2], rateK: .9, days: 28, models: ['caprio', 'meridian', 'sovereign', 'camria'], arch: 'worker', svc: .55,
      d: 'Машины такси на обслуживание и ремонт: 1–2 в день по ставке рынка −10%. Срок нормальный, торговаться клиент не будет. Три опоздания — разрыв.' },
    dealer: { n: 'Дилер «Корван-Сити»: гарантия', need: { bays: 4, rep: 60 }, per: [1, 3], rateK: 1.05, days: 28, make: 'Corvan', newest: 7, arch: 'mom', svc: .3, grade: 'oem',
      d: 'Дилер не справляется с гарантийным ремонтом: 1–3 свежих машины Corvan в день, детали только OEM, ставка рынка +5%. Три опоздания — разрыв.' },
    county: { n: 'Округ: полиция и коммунальщики', need: { bays: 5, rep: 70, h: 60 }, per: [2, 3], rateK: 1, days: 56, models: ['caprio', 'sovereign', 'square', 'workhorse', 'chief', 'c7'], arch: 'worker', svc: .5,
      d: 'Патрульные седаны и рабочие пикапы округа: 2–3 машины в день по ставке рынка на 56 дней. Нужна честная репутация. Три опоздания — разрыв.' }
  };
  DM.bays = () => G().slotList().filter(s => s.kind === 'bay').length;
  DM.canOffer = function (id) {
    const S = WW.S, c = D.contracts[id], n = c.need;
    return DM.bays() >= n.bays && G().rep() >= n.rep && (!n.h || S.rep.h >= n.h);
  };
  DM.needText = id => { const n = D.contracts[id].need; return 'боксов: ' + n.bays + ', репутация ' + n.rep + (n.h ? ', «Честность» ' + n.h : ''); };
  DM.active = id => DM.st().con.find(c => c.id === id);
  DM.morning = function () {
    const S = WW.S, g = G(), d = DM.st();
    d.day = { walk: 0, lost: 0, regs: 0, con: 0 };
    d.offers = d.offers.filter(o => o.until >= S.day);
    for (const c of d.con.slice()) {
      if (c.until >= S.day) continue;
      d.con = d.con.filter(x => x !== c); d.seen[c.id] = S.day - 7;
      g.note('Контракт «' + D.contracts[c.id].n + '» закончился: машин ' + c.done + ', опозданий ' + c.miss + '.' + (c.miss < 2 ? ' Заказчик доволен и готов продлить.' : ''), c.miss < 2 ? 'good' : 'info', ['panel', 'fin']);
    }
    for (const id in D.contracts) {
      if (DM.active(id) || d.offers.some(o => o.id === id) || (d.seen[id] != null && S.day - d.seen[id] < 7) || !DM.canOffer(id)) continue;
      d.offers.push({ id, until: S.day + 5 }); d.seen[id] = S.day;
      g.note('Предложение контракта: ' + D.contracts[id].n + '. Подписать можно в «Финансах» в течение 5 дней.', 'good', ['panel', 'fin']);
    }
  };
  DM.sign = function (id) {
    const S = WW.S, d = DM.st(), c = D.contracts[id]; if (!c || !d.offers.some(o => o.id === id) || DM.active(id)) return false;
    d.offers = d.offers.filter(o => o.id !== id);
    d.con.push({ id, since: S.day, until: S.day + c.days - 1, done: 0, miss: 0 });
    G().note('Подписан контракт: ' + c.n + '. Срок ' + c.days + ' дн., первые машины приедут завтра.', 'good', ['panel', 'fin']); return true;
  };
  DM.decline = function (id) { const d = DM.st(); d.offers = d.offers.filter(o => o.id !== id); d.seen[id] = WW.S.day; };
  function conPaid(o, late) {
    const g = G(), c = DM.active(o.con); if (!c) return;
    c.done++; if (!late) return;
    c.miss++;
    if (c.miss >= 3) { const d = DM.st(); d.con = d.con.filter(x => x !== c); d.seen[c.id] = WW.S.day + 14; g.repAdd('s', -3); g.note('Контракт «' + D.contracts[c.id].n + '» разорван: третье опоздание. «Скорость» −3, новое предложение не раньше чем через 3 недели.', 'bad', ['panel', 'fin']); }
    else g.note('Контракт «' + D.contracts[c.id].n + '»: опозданий ' + c.miss + '/3.', 'bad', ['panel', 'fin']);
  }
  // модель машины по контракту
  DM.conModel = function (id) {
    const S = WW.S, c = D.contracts[id], ok = m => m && m.y[0] + 1 <= S.year && m.y[1] >= S.year - (c.newest || 25);
    let pool = c.make ? Object.values(D.models).filter(m => m.make === c.make && ok(m)) : (c.models || []).map(k => D.models[k]).filter(ok);
    if (!pool.length) pool = Object.values(D.models).filter(m => m.y[0] + 1 <= S.year && m.y[1] >= S.year - 8);
    if (!pool.length) pool = Object.values(D.models).filter(m => m.y[0] <= S.year);
    const m = U.pick(pool), yHi = Math.min(m.y[1], S.year - 1), yLo = Math.min(yHi, Math.max(m.y[0], S.year - (c.newest || 8)));
    return { model: m.id, year: U.ri(yLo, yHi) };
  };

  // ---------- план дня: добавляем постоянных и контракты ----------
  DM.plan = function (walkRate, f) {
    const S = WW.S, d = DM.st(), dow = G().dow();
    d.day.walk = walkRate; d.day.lost = walkRate / Math.max(.01, f) * (1 - f);
    // v5.18: репутация упала ниже числа постоянных — лишние, кто дольше не заезжал, уходят (не трогаем тех, кто сейчас в мастерской)
    if (d.regs.length > DM.regCap()) { const out = d.regs.filter(r => { const c = S.cars[r.car]; return !(c && (c.lot || c.order || c.mv)); }).sort((a, b) => a.last - b.last); while (d.regs.length > DM.regCap() && out.length) { const r = out.shift(); dropReg(r, r.client.name + ': репутация сервиса упала, больше не постоянный клиент.'); } }
    for (const r of d.regs.slice()) {
      if (r.next > S.day) continue;
      const car = S.cars[r.car];
      if (!car) { d.regs = d.regs.filter(x => x !== r); continue; }
      if (car.lot || car.order || car.mv) { r.next = S.day + 1; continue; }
      if (U.chance(.06)) { dropReg(r, r.client.name + ' уезжает в другой штат: одним постоянным клиентом меньше.'); continue; }
      // цена: постоянные терпимее вдвое; дорого — визит откладывается
      if (!U.chance(Math.min(1, DM.priceF(null, null, .5)))) { r.next = S.day + U.ri(2, 5); continue; }
      r.next = S.day + 999; d.day.regs++;
      S.arrivals.push({ day: S.day, min: U.rf(450, 900), type: 'regular', reg: r.car });
    }
    if (dow !== 6) for (const c of d.con) {
      const def = D.contracts[c.id], n = U.ri(def.per[0], def.per[1]);
      for (let i = 0; i < n; i++) { d.day.con++; S.arrivals.push({ day: S.day, min: U.rf(450, 840), type: 'client', con: c.id }); }
    }
  };
  // машина постоянного клиента вернулась: время её поносило
  DM.regArrive = function (a) {
    const S = WW.S, r = DM.regOf(a.reg), car = r && S.cars[a.reg];
    if (!r || !car) return null;
    if (car.lot || car.order || car.mv) { r.next = S.day + 1; return null; }
    C.decay(car, Math.max(1, S.day - (r.last || r.since)), .6);
    car.away = false; car.keep = true; car.reg = 1;
    const arch = D.arch[r.client.arch] || D.arch.worker;
    const client = Object.assign({}, r.client, { pat: arch.pat * U.rf(1.1, 1.5), regular: 1 });
    return { car, client, aid: r.client.arch };
  };
  // клиент по контракту
  DM.conClient = function (id) {
    const c = D.contracts[id], fn = U.pick(D.first);
    return { temper: 'normal', name: (D.female[fn] ? 'миссис ' : 'мистер ') + U.pick(D.last), first: fn, arch: c.arch, pat: 90, know: .3, f: !!D.female[fn], con: id };
  };

  // грейд по умолчанию: у дилера только OEM
  { const dg = O().defGrade; if (dg) O().defGrade = o => (o && o.con && D.contracts[o.con] && D.contracts[o.con].grade) || dg(o); }

})(globalThis.WW);
