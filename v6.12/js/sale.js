// WRENCHWORLD v5.17 — продажа машины с торгом. У покупателя есть скрытый потолок цены, характер и терпение.
// Игрок называет цену, приводит аргументы (чеки, свежий ремонт, тест-драйв, химчистка, «другой покупатель») и решает, когда соглашаться.
// Перебор злит покупателя, враньё ловится. Скрытые беды (вода, табак, скрученный пробег) покупатель находит сам и объясняет, почему даёт мало.
// Симуляция без DOM, грузится в Node.
(function (WW) {
  const U = WW.U, D = WW.D, C = WW.C, M = WW.M;
  const G = () => WW.G, P = () => WW.P;
  const SL = WW.SL = {};
  const r25 = v => Math.round(v / 25) * 25;

  // R — потолок к оценке машины, open — первое предложение к потолку, pat — терпение, likes — что его убеждает
  D.buyers = {
    low:       { n: 'Лоуболлер с наличкой', R: [.8, .9], open: [.84, .9], pat: [30, 50], likes: { docs: .3, fresh: .3, drive: .5, clean: .3 }, d: 'Наличка сегодня. Торгуется до цента и уходит легко.' },
    serious:   { n: 'Серьёзный покупатель', R: [.96, 1.06], open: [.86, .93], pat: [55, 80], likes: { docs: 1, fresh: 1, drive: 1, clean: .6 }, d: 'Знает, сколько стоит такая машина. Платит за факты.' },
    family:    { n: 'Семейная пара', R: [.93, 1.04], open: [.85, .92], pat: [60, 90], likes: { docs: 1.4, fresh: 1.5, drive: .7, clean: 1.3 }, d: 'Нужна надёжная машина: чеки, свежий ремонт, чистый салон.' },
    worker:    { n: 'Парень с завода', R: [.9, 1], open: [.84, .9], pat: [40, 65], likes: { docs: .4, fresh: .8, drive: 1.6, clean: .3 }, d: 'Лишь бы ехала. Даст прокатиться — решит на месте.' },
    collector: { n: 'Коллекционер из соседнего штата', R: [1, 1.15], open: [.85, .92], pat: [50, 80], likes: { docs: 2, fresh: .5, drive: .8, clean: .7 }, cult: 1, d: 'Платит за историю и оригинальность. Враньё не прощает.' }
  };
  SL.pickBuyer = function (car, low) {
    if (low) return 'low';
    const cult = C.model(car).curve === 'cult';
    return U.wpick(['serious', 'family', 'worker', 'collector'], k => ({ serious: 1.2, family: 1, worker: 1, collector: cult ? 1 : .15 })[k]);
  };
  // предложение покупателя (из ночного обхода рынка). Vb — сколько машина стоит для него
  SL.mkOffer = function (car, Vb, low) {
    const S = WW.S, bt = SL.pickBuyer(car, low), b = D.buyers[bt];
    const R = Math.min(car.sale.ask, Vb * U.rf(b.R[0], b.R[1])), price = r25(Math.min(car.sale.ask, R * U.rf(b.open[0], b.open[1])));
    return { id: S.nextId++, car: car.id, price, until: S.day + 2, who: b.n, bt, R: Math.round(R) };
  };

  // ---------- что у машины есть для аргументов ----------
  SL.fresh = car => Object.keys(car.nodes).filter(id => { const n = car.nodes[id]; return !n.gone && !n.orig && n.grade && n.grade !== 'used' && n.t >= 80; }).length;
  SL.faulty = car => (car.faults || []).length > 0 || Object.keys(car.nodes).some(id => D.vital[id] && car.nodes[id].t < D.FAULT);
  SL.ARGS = [
    ['docs', 'Показать чеки и сервисную книжку'],
    ['fresh', 'Свежий ремонт: показать наряды'],
    ['drive', 'Предложить тест-драйв'],
    ['clean', 'Салон после химчистки'],
    ['rival', '«Есть ещё покупатель»']
  ];

  // ---------- сделка ----------
  SL.start = function (oid) {
    const S = WW.S, of = S.offers.find(o => o.id === oid); if (!of) return null;
    const car = S.cars[of.car]; if (!car || !car.sale) return null;
    if (!of.bt) { of.bt = SL.pickBuyer(car, /лоуболлер/i.test(of.who)); of.R = Math.round(Math.min(car.sale.ask, of.price / U.rf(.86, .92))); }  // старые сейвы
    const b = D.buyers[of.bt];
    const dl = S.deal = { of: of.id, car: car.id, bt: of.bt, R: of.R, cur: of.price, start: of.price, ask: car.sale.ask, pat: U.ri(b.pat[0], b.pat[1]), pat0: 0, used: {}, log: [], done: null };
    dl.pat0 = dl.pat;
    say(dl, 'buyer', 'Посмотрел машину. Готов дать ' + U.money(dl.cur) + '.');
    // покупатель сам находит скрытые беды: цена уже с их учётом, он объясняет почему
    const hid = C.hiddenList(car, 't');
    if (hid.length) say(dl, 'buyer', 'Сразу скажу: ' + hid.join(', ') + '. Поэтому и цена такая.');
    if (car.hidden && car.hidden.rollback && !car.known.rollback) say(dl, 'buyer', 'Пробил VIN: пробег не тот, что на одометре. Считаю по настоящему.');
    if (car.detail < .4) say(dl, 'buyer', 'Салон грязноватый, конечно.');
    return dl;
  };
  function say(dl, who, t) { dl.log.push({ who, t }); }
  const deal = () => WW.S.deal;
  const end = (dl, how) => { dl.done = how; };
  function hurt(dl, v) { dl.pat = Math.max(0, dl.pat - v); if (dl.pat <= 0 && !dl.done) { say(dl, 'buyer', 'Знаешь что, я передумал. Удачи с продажей.'); leave(dl); } }
  function leave(dl) { const S = WW.S; S.offers = S.offers.filter(o => o.id !== dl.of); end(dl, 'left'); }

  // назвать свою цену
  SL.ask = function (price) {
    const dl = deal(); if (!dl || dl.done) return null;
    price = Math.floor(U.clamp(+price || 0, dl.cur + 25, dl.ask) / 25) * 25;
    if (price <= dl.cur) price = dl.cur + 25;
    say(dl, 'me', 'Отдам за ' + U.money(price) + '.');
    if (price <= dl.R + 12) { say(dl, 'buyer', U.pick(['По рукам.', 'Ладно, договорились.', 'Беру. Где подписать?'])); return SL.sell(price); }
    const over = (price - dl.R) / dl.R;
    const step = (dl.R - dl.cur) * U.rf(.35, .65), next = r25(Math.min(dl.R, dl.cur + Math.max(25, step)));
    hurt(dl, 6 + over * 100);
    if (dl.done) return dl;
    if (next > dl.cur) { dl.cur = next; say(dl, 'buyer', (over > .12 ? 'Это уже совсем не те деньги. ' : over > .05 ? 'Многовато. ' : 'Близко, но нет. ') + 'Могу ' + U.money(dl.cur) + '.'); }
    else say(dl, 'buyer', over > .12 ? 'Нет. Больше не дам ни цента.' : 'Это мой потолок, честно.');
    return dl;
  };
  // аргумент: работает, если правда, и если этому покупателю важно
  SL.can = function (id) {
    const S = WW.S, dl = deal(), car = dl && S.cars[dl.car]; if (!car) return false;
    if (id === 'docs') return !!(car.docs.receipts || car.docs.book);
    if (id === 'fresh') return SL.fresh(car) >= 2;
    if (id === 'drive') return C.runs(car);
    if (id === 'clean') return car.detail >= .8;
    return true;
  };
  SL.arg = function (id) {
    const S = WW.S, dl = deal(); if (!dl || dl.done || dl.used[id]) return null;
    const car = S.cars[dl.car], b = D.buyers[dl.bt], lk = (b.likes[id] || .5), ok = SL.can(id), A = SL.ARGS.find(a => a[0] === id);
    dl.used[id] = 1; say(dl, 'me', A ? A[1] + '.' : id);
    const up = k => { const add = Math.round(dl.R * k * lk); dl.R = Math.min(dl.ask, dl.R + add); return add; };
    if (id === 'drive') {
      if (!ok) { say(dl, 'buyer', 'Она же не заводится. Ты серьёзно?'); hurt(dl, 25); return dl; }
      if (SL.faulty(car)) { dl.R = Math.round(dl.R * .94); say(dl, 'buyer', 'Прокатился. Что-то она ' + U.pick(['дёргается', 'стучит', 'тянет в сторону', 'греется']) + '. Цену это не поднимает.'); hurt(dl, 6); return dl; }
      up(.025); say(dl, 'buyer', U.pick(['Едет хорошо, признаю.', 'Мотор ровный. Ладно.'])); hurt(dl, 5); return dl;
    }
    if (id === 'rival') {
      const real = S.offers.some(o => o.car === dl.car && o.id !== dl.of);
      if (real) { up(.04 / Math.max(.3, lk)); say(dl, 'buyer', 'Другой правда есть? Ладно, не хочу её упустить.'); hurt(dl, 4); return dl; }
      if (U.chance(dl.bt === 'collector' ? .25 : .5)) { up(.03 / Math.max(.3, lk)); say(dl, 'buyer', 'Хм. Ну ладно, давай быстрее решать.'); hurt(dl, 6); }
      else { say(dl, 'buyer', 'Ну и продавай ему. Я на враньё не ведусь.'); hurt(dl, dl.bt === 'collector' ? 45 : 30); }
      return dl;
    }
    if (!ok) {  // аргумента нет, а ты его приводишь — это враньё
      say(dl, 'buyer', id === 'docs' ? 'Какие чеки? В бардачке пусто.' : id === 'fresh' ? 'Наряды? Детали тут родные, видно же.' : 'Химчистка? Пахнет как в старом гараже.');
      if (dl.bt === 'collector') dl.R = Math.round(dl.R * .96);
      hurt(dl, 20); return dl;
    }
    const add = up(id === 'docs' ? .025 : id === 'fresh' ? .03 : .015);
    say(dl, 'buyer', add > dl.R * .02 ? U.pick(['Это меняет дело.', 'Вот это я ценю.', 'Хорошо, это аргумент.']) : U.pick(['Ну, допустим.', 'Мне это не так важно.']));
    hurt(dl, 4); return dl;
  };
  // согласиться на текущее предложение покупателя
  SL.take = function () { const dl = deal(); if (!dl || dl.done) return null; say(dl, 'me', 'Согласен на ' + U.money(dl.cur) + '.'); return SL.sell(dl.cur); };
  SL.sell = function (price) {
    const S = WW.S, dl = deal(), of = S.offers.find(o => o.id === dl.of); if (!of) { end(dl, 'left'); return dl; }
    of.price = price; dl.price = price; end(dl, 'sold'); M.accept(of.id); return dl;
  };
  SL.walk = function () { const dl = deal(); if (!dl || dl.done) return null; say(dl, 'me', 'Нет, не продам за эти деньги.'); say(dl, 'buyer', 'Как знаешь.'); leave(dl); dl.done = 'declined'; return dl; };
  // настроение покупателя словами (точнее — если есть кому читать людей)
  SL.mood = function () {
    const dl = deal(); if (!dl) return ''; const tr = Math.max(...WW.S.pawns.filter(p => p.state !== 'absent').map(p => p.skills.trade || 0)), f = dl.pat / Math.max(1, dl.pat0);
    if (tr >= 10) return Math.round(dl.pat) + ' / ' + dl.pat0;
    return f > .7 ? 'спокоен' : f > .4 ? 'начинает нервничать' : f > .15 ? 'вот-вот уйдёт' : 'уже в дверях';
  };
  // покупатели, которых игрок ещё не видел (для окна «есть покупатель»)
  SL.fresh_offers = () => WW.S.offers.filter(o => !o.seen && WW.S.cars[o.car] && WW.S.cars[o.car].sale);
})(globalThis.WW);
