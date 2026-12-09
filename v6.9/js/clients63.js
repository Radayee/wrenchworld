// WRENCHWORLD v6.3 — психология клиентов: отношение к деталям и бюджет живут отдельно от типа клиента и от доверия.
// Дед может хотеть только оригинал и при этом быть скрягой; студент — уважать хорошие аналоги. Клиент сам говорит, чего хочет.
// Бюджет: уложился — клиент охотнее соглашается, вылез — отказывает в том, что не влезло (сначала в рекомендациях).
// Разговор о бюджете — мини-игра аргументами: может расширить бюджет, а может обидеть.
// Нашёл оригинал (NOS/OEM) дешевле обычного — рад любой клиент, особенно экономный.
// Жидкости: на замену приезжают отдельно (масло, антифриз, тормозуха, ATF, ГУР); при снятии узла система сливается в отработку и потом заливается заново.
(function (WW) {
  'use strict';
  const U = WW.U, D = WW.D, O = WW.O, C = WW.C, G = WW.G;
  const S = () => WW.S;

  // ---------- отношение к деталям ----------
  D.gprof = {
    oem:    { n: 'Только оригинал', w: 1, x: { used: -2, econ: -1.5, analog: -.6, oem: 1.2, sport: .2, race: -2 }, def: 'oem',
      say: ['Ставьте только оригинал, я эти ваши подделки знаю.', 'Мне нужны родные детали. Пусть дороже, зато как с завода.', 'Аналоги не предлагайте даже. Только оригинал.', 'Я уважаю только оригинал. Остальное — китайская лотерея.', 'Родное, заводское. Иначе не надо.'] },
    analog: { n: 'Хорошие аналоги', w: 1.3, x: { used: -1, econ: -.4, analog: 1, oem: -.2, sport: -1, race: -3 }, def: 'analog',
      say: ['Нафиг мне оригинал за тройную цену? Давайте на хороших аналогах соберём.', 'Ставьте нормальные аналоги, переплачивать за значок не хочу.', 'Хороший аналог не хуже родного, проверено.', 'Мне бы надёжно, но без переплаты за коробку с логотипом.'] },
    cheap:  { n: 'Подешевле', w: 1.2, x: { used: .6, econ: 1, analog: .2, oem: -.9, sport: -1.6, race: -3 }, def: 'econ',
      say: ['Сделайте подешевле, мне лишь бы ездила.', 'Мне подешевле, ладно? Год-два прокатаюсь — и хватит.', 'Самое дешёвое, что встанет. Красоту не надо.', 'Ставьте эконом, я на ней не на свадьбу.'] },
    used:   { n: 'Б/у — нормально', w: .6, x: { used: 1.2, econ: .6, analog: 0, oem: -1, sport: -1.6, race: -3 }, def: 'econ',
      say: ['С разборки тоже нормально, главное — рабочее.', 'Б/у поставьте, у вас же наверняка что-то есть на полке.', 'Новое мне ни к чему, найдите живое с разборки.'] },
    any:    { n: 'Как скажет мастер', w: 1, x: { used: -.4, econ: 0, analog: .3, oem: .4, sport: -.3, race: -2 }, def: 'oem',
      say: ['Как скажете, мастер. Я в этом не разбираюсь.', 'Ставьте то, что сами бы поставили себе.', 'Мне главное, чтобы сделали нормально. Детали на ваше усмотрение.'] },
    sport:  { n: 'Только премиум', w: .35, x: { used: -1.2, econ: -1.5, analog: -.5, oem: .4, sport: 1.3, race: .6 }, def: 'oem',
      say: ['Если менять — то на что-то получше заводского.', 'Мне премиум. Раз уж лезете, ставьте с запасом.', 'Ширпотреб не ставьте, хочу нормальные спортивные детали.'] }
  };
  // тип клиента лишь немного сдвигает вероятности, а не решает за него
  const NUDGE = { retiree: { oem: 1.6, any: 1.3 }, biz: { oem: 2, sport: 1.3 }, student: { cheap: 1.6, used: 1.6 }, petrol: { sport: 3, oem: 1.2 }, mom: { analog: 1.4, oem: 1.2 }, worker: { cheap: 1.3, used: 1.3, analog: 1.2 } };
  D.budgetSay = {
    tight: ['У меня на всё про всё {b}. Ни цента сверху.', 'Больше {b} у меня нет, хоть режьте.', 'Бюджет — {b}. Это всё, что есть до зарплаты.'],
    mid: ['Рассчитываю где-то на {b}.', 'Хотелось бы уложиться в {b}.', 'Думаю, {b} должно хватить, да?'],
    loose: ['Деньги есть, но и вы знайте меру: до {b} нормально.', 'Если нужно — до {b} не вопрос.', 'Ориентируйтесь на {b}, но если что-то важное — скажите.']
  };
  function initClient(client, car) {
    if (!client || client.gp) return;
    const nu = NUDGE[client.arch] || {}; client.gp = U.wpick(Object.keys(D.gprof), k => D.gprof[k].w * (nu[k] || 1));
    const arch = D.arch[client.arch] || { budget: 1 }, wealth = U.rf(.55, 1.6), v = car ? C.value(car, 't') : 2000, px = G.px();
    client.wealth = wealth;
    client.budget = Math.max(Math.round(130 * px / 25) * 25, Math.round(((320 + Math.min(v, 15000) * .08) * px) * (arch.budget || 1) * wealth / 25) * 25);
    const kind = wealth < .85 ? 'tight' : wealth > 1.25 ? 'loose' : 'mid';
    client.voice = U.pick(D.gprof[client.gp].say) + ' ' + U.pick(D.budgetSay[kind]).replace('{b}', U.money(client.budget));
  }
  const baseCreate = O.create; O.create = function (car, client, type) { if (client && type !== 'own') initClient(client, car); return baseCreate.apply(this, arguments); };

  // ---------- бюджет ----------
  O.budgetOf = o => o.client && o.client.budget ? Math.round(o.client.budget * (1 + (o.bext || 0))) : 0;
  O.quoteSum = o => o.jobs.filter(j => j.status !== 'declined' && !j.free).reduce((a, j) => a + j.total, 0);
  O.budgetX = function (o, j) {
    const B = O.budgetOf(o); if (!B || j.free) { j.overB = 0; return 0; }
    const paid = o.jobs.filter(q => q.status !== 'prop' && q.status !== 'declined' && !q.free).reduce((a, q) => a + q.total, 0);
    const props = o.jobs.filter(q => q.status === 'prop' && !q.free).sort((a, b) => (O.isExtra(o, a) ? 1 : 0) - (O.isExtra(o, b) ? 1 : 0));
    let sum = paid; for (const q of props) { sum += q.total; if (q === j) break; }
    const over = sum - B; if (over <= 0) { j.overB = 0; return .35; }
    j.overB = 1; return O.isExtra(o, j) ? -2 - over / B * 2.5 : -.5 - over / B * 1.5;
  };

  // ---------- как клиент смотрит на грейд ----------
  const baseGX = O.gradeX;
  O.nosDeal = function (o, j) { if ((j.cg || j.grade) !== 'oem' || !j.oem) return false; const list = j.oem * (1 + (S().set.markup || 0)); return j.pp > 0 && j.pp < list * .8; };
  O.gradeX = function (o, j, car) {
    let x = 0;
    if (j.grade && (j.kind === 'replace' || j.kind === 'install') && o.client) {
      const p = o.client.gp && D.gprof[o.client.gp];
      if (!p) x = baseGX.apply(this, arguments);
      else {
        const gg = j.cg || j.grade; x = p.x[gg] || 0;
        if (gg !== 'used' && gg !== 'econ') x -= D.gradeCarShock(j.total, C.value(car, 't')) * (o.client.gp === 'cheap' || o.client.gp === 'used' ? 1.3 : .8);
        if ((gg === 'used' || gg === 'econ') && /pads|discs|brakes|steer|mcyl/.test(j.node)) x -= .6;   // тормоза на хламе никто не любит
        if (O.nosDeal(o, j)) x += o.client.gp === 'cheap' || o.client.gp === 'used' ? 1.8 : o.client.gp === 'oem' ? .5 : 1.1;   // оригинал по цене аналога
      }
    }
    return x + (o.client && !j.free ? O.budgetX(o, j) : 0);
  };
  O.gradeWhy = function (o, j, car) {
    if (!o.client || !j.grade) return ''; const x = O.gradeX(o, j, car), p = o.client.gp && D.gprof[o.client.gp];
    const v = x > .8 ? 'обрадуется' : x > .2 ? 'скорее согласится' : x > -.6 ? 'засомневается' : x > -1.6 ? 'скорее откажет' : 'возмутится';
    return 'Как клиент посмотрит на «' + D.grades[j.cg || j.grade].short + '»: ' + v + '.' + (p ? '\nОн сам сказал: «' + p.n.toLowerCase() + '».' : '') + (O.nosDeal(o, j) ? '\nОригинал дешевле обычного — это ему понравится.' : '') + (j.overB ? '\nНе влезает в бюджет ' + U.money(O.budgetOf(o)) + '.' : '') + '\nМашина стоит ≈ ' + U.money(C.value(car, 't')) + ', позиция — ' + U.money(j.total) + '.';
  };
  O.defGrade = function (o) { if (!o.client) return 'oem'; const p = o.client.gp && D.gprof[o.client.gp]; return p ? p.def : 'oem'; };

  // ---------- разговор о бюджете (мини-игра аргументами) ----------
  D.budgetArgs = {
    safety:   { n: 'Это безопасность', say: 'Тормоза и рулевое — не то, на чём экономят. Я за вас переживаю.', likes: { oem: 1, any: 1.2, analog: .6, cheap: -.4, used: -.6, sport: .2 }, arch: { mom: 1, retiree: .6 } },
    later:    { n: 'Потом выйдет дороже', say: 'Сейчас сделать дешевле, чем потом. Через месяц встанет — и будет вдвое.', likes: { oem: .8, any: 1, analog: 1, cheap: .2, used: -.2, sport: .4 }, arch: { worker: .6, biz: .4 } },
    cheaper:  { n: 'Подберу дешевле', say: 'Давайте я поищу аналог или живое б/у — уложимся ближе к вашим деньгам.', likes: { oem: -1.2, any: .3, analog: .8, cheap: 1.3, used: 1.4, sport: -1.4 }, arch: { student: .8 } },
    warranty: { n: 'Дам гарантию', say: 'Даю полгода гарантии на работу. Если что — переделаю бесплатно.', likes: { oem: .5, any: .6, analog: .6, cheap: .4, used: .2, sport: .3 }, temper: { paranoid: 1.2, tight: .8 } },
    value:    { n: 'Машина того стоит', say: 'После ремонта машина будет стоить больше, чем вы вложите.', likes: { oem: 1, any: .4, analog: .2, cheap: -.8, used: -.9, sport: 1.3 }, arch: { petrol: 1, biz: .8, student: -.8 } },
    show:     { n: 'Покажу деталь и замеры', say: 'Пойдёмте, покажу старую деталь и цифры. Сами всё увидите.', likes: { oem: .4, any: .3, analog: .6, cheap: .5, used: .5, sport: .2 }, temper: { paranoid: 1.4, normal: .5 } }
  };
  D.budgetReply = {
    good: ['Хм… ладно, это аргумент.', 'Вот это вы правильно сказали.', 'Ну, если так — можно подумать.', 'Убедительно. Продолжайте.'],
    meh: ['Ну, не знаю…', 'Слышал я такое.', 'Допустим. И что?', 'Это всё понятно, но деньги-то мои.'],
    bad: ['Вот только не надо меня разводить.', 'Мне это не интересно, я же сказал.', 'Вы меня вообще слушали?', 'Ага, началось. Все вы так говорите.']
  };
  O.budgetTalk = function (o, arg) {
    const t = o.bt = o.bt || { r: 0, sc: 0, used: [], log: [] }; if (t.done || t.used.includes(arg)) return null;
    const a = D.budgetArgs[arg], c = o.client, gp = c.gp || 'any';
    let v = (a.likes[gp] || 0) + ((a.arch || {})[c.arch] || 0) + ((a.temper || {})[c.temper] || 0) + U.rf(-.4, .4);
    if (arg === 'safety' && !o.jobs.some(j => /pads|discs|brakes|steer|mcyl|fsusp|rsusp|wheels/.test(j.node || ''))) v -= 1.2;   // про безопасность там, где её нет, — враньё
    if (arg === 'cheaper') t.cheaper = true;
    t.sc += v; t.r++; t.used.push(arg);
    const kind = v > .6 ? 'good' : v > -.1 ? 'meh' : 'bad', reply = U.pick(D.budgetReply[kind]);
    t.log.push({ me: a.say, them: reply, kind });
    if (t.r >= 3) {
      t.done = true; const ext = U.clamp(t.sc * .1, 0, .6);
      if (ext >= .05) { o.bext = Math.round(ext * 100) / 100; t.res = 'Ладно. Готов добавить до ' + U.money(O.budgetOf(o)) + '. Но это предел.'; c.voice = (c.voice || '') + ' Потом согласился на ' + U.money(O.budgetOf(o)) + '.'; }
      else if (t.sc < -1) { o.sat = (o.sat || 0) - 6; t.res = 'Нет. И давить на меня не надо. Бюджет тот же.'; }
      else t.res = 'Понял вас, но бюджет тот же. Что не влезет — потом.';
      t.log.push({ them: t.res, kind: ext >= .05 ? 'good' : 'bad' });
    }
    return t;
  };

  // ---------- жидкости: заказы на замену и слив при снятии узлов ----------
  D.svcW = Object.assign({ oil: 4, tuneup: 1.5, pads: 2, tires: 1.4, align: 1.4, season: 1.2, insp: 1.2 }, { chg_cool: 1.1, chg_brake: 1.2, chg_atf: .9, chg_ps: .5, top_oil: .4 });
  D.SYS = { oil: ['block', 'head', 'gasket', 'lube', 'oilpump', 'turbo'], cool: ['cool', 'wpump', 'thermo', 'head', 'gasket', 'hvac'], brake: ['mcyl', 'brakes'], atf: ['gearbox', 'transfer'], ps: ['pss', 'steer'] };
  const sysOf = node => Object.keys(D.SYS).filter(f => D.SYS[f].includes(node));
  const wasteType = f => f === 'cool' || f === 'brake' ? 'chem' : 'oil';
  // в смету — новая жидкость вместо слитой
  const baseMk = O.mkJob; O.mkJob = function (o, sp) {
    const j = baseMk.apply(this, arguments);
    if (j && j.node && (j.kind === 'replace' || j.kind === 'repair' || j.kind === 'install') && D.fluids) {
      const fs = sysOf(j.node); if (fs.length) { let c = 0; for (const f of fs) { const fd = D.fluids[f]; c += fd.cap * fd.can.p / fd.can.l * G.px(); } j.flAdd = Math.round(c); j.flSys = fs; j.cost += j.flAdd; j.oem += j.flAdd; j.name += ' + ' + fs.map(f => D.fluids[f].short.toLowerCase()).join(', '); O.price(o, j); }
    }
    return j;
  };
  const baseFin = O.finishJob; O.finishJob = function (o, j, p) {
    const s = S(), car = s.cars[o.car], fs = j.node ? sysOf(j.node) : [];
    const pre = car && WW.FL && fs.length ? fs.map(f => [f, WW.FL.get(car)[f].lv]) : [];
    baseFin.apply(this, arguments);
    if (!car || j.status !== 'done' || !pre.length || !(j.kind === 'replace' || j.kind === 'repair' || j.kind === 'install' || j.kind === 'remove')) return;
    const X = WW.X, txt = [];
    for (const [f, lv] of pre) {
      const fd = D.fluids[f], l = Math.round(lv * fd.cap * 10) / 10, fl = WW.FL.get(car)[f];
      if (l > .05 && X && X.add) X.add(wasteType(f), l, car.x, car.y);
      if (j.kind === 'remove') { fl.lv = 0; txt.push(fd.short + ' слили (' + l + ' л в отработку), система пустая'); }
      else { fl.lv = 1; fl.q = 100; txt.push(fd.short + ': слили ' + l + ' л в отработку, залили новую'); }
    }
    if (txt.length) o.notes.push(txt.join('; ') + '.');
  };
})(globalThis.WW);
// v6.4: навесное не ставится в воздух. Добавляешь в наряд ГБЦ, а блока на машине нет, — блок добавится в наряд сам (раньше ГБЦ),
// дальше выбираешь: новый, б/у или со склада.
(function (WW) {
  'use strict';
  const D = WW.D, O = WW.O, G = WW.G;
  D.mount = { head: ['block'], gasket: ['block'], timing: ['block'], oilpump: ['block'], mounts: ['block'], lube: ['block'], wpump: ['block'], thermo: ['block'], alt: ['block'], start: ['block'], clutch: ['block'],
    intake: ['head'], manifold: ['head'], fuel: ['head'], ign: ['head'], plugs: ['head'], turbo: ['manifold'] };
  const baseAdd = O.addJob; O.addJob = function (o, sp) {
    if (sp && sp.node && (sp.kind === 'replace' || sp.kind === 'install') && D.mount[sp.node] && !o.addingBase) {
      const car = WW.S.cars[o.car], added = [];
      const need = id => { for (const b of D.mount[id] || []) { const n = car && car.nodes[b]; if (!n || !n.gone) continue; need(b); if (!o.jobs.some(j => j.node === b && j.status !== 'declined' && (j.kind === 'replace' || j.kind === 'install'))) { o.addingBase = true; const r = baseAdd.call(this, o, { kind: 'replace', node: b, grade: sp.grade || 'oem' }); o.addingBase = false; if (r) added.push(D.nodes[b].n); } } };
      need(sp.node);
      if (added.length && G.toast) G.toast('В наряд добавлено: ' + added.join(', ') + ' — без этого ' + D.nodes[sp.node].n.toLowerCase() + ' ставить не на что. Выбери деталь: новую, б/у или со склада.', 'info', ['order', o.id]);
    }
    return baseAdd.apply(this, arguments);
  };
})(globalThis.WW);
