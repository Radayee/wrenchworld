// WRENCHWORLD v5.0 — «куда ушли деньги»: невидимые потери (простой, переделки, наряды в минус, замороженные деньги),
// разбор каждой сделки с машиной и каждого наряда, ранние предупреждения. Ничего не меняет в экономике — только считает и объясняет.
(function (WW) {
  const U = WW.U, D = WW.D, C = WW.C, G = WW.G, P = WW.P;
  const M5 = WW.V5M = {};
  const TAXK = 1.22; // зарплата + налоги работодателя (как в пятничной выплате)
  const st = () => { const S = WW.S; if (!S.v5m) S.v5m = { day: {}, week: [], deals: [], ords: [] }; return S.v5m; };
  const day = () => { const m = st(); m.day = m.day || {}; return m.day; };
  const add = (k, v) => { const d = day(); d[k] = (d[k] || 0) + v; };
  const $ = v => U.money(Math.round(v));

  // ---------- учёт времени: кто за что получает деньги ----------
  const tick0 = P.tick;
  P.tick = function (dt) {
    tick0.apply(this, arguments);
    const S = WW.S; if (!S || S.phase !== 'day') return;
    for (const p of S.pawns) {
      if (p.owner || p.state !== 'work') continue;
      const c = p.wage * 10 * TAXK / 720 * dt, t = p.task; // 10 оплачиваемых часов размазаны по 12-часовому дню
      if (!t) { if (p.idle) { add('idle', c); add('idleMin', dt); } continue; }
      if (t.type === 'idle') { add('idle', c); add('idleMin', dt); continue; }
      const o = t.o && S.orders[t.o]; if (!o) continue;
      if (o.type === 'own') { const car = S.cars[o.car]; if (car) { car.labC = (car.labC || 0) + c; car.labMin = (car.labMin || 0) + dt; } continue; }
      o.labC = (o.labC || 0) + c; o.labMin = (o.labMin || 0) + dt;
      const j = t.j != null && o.jobs.find(x => x.id === t.j);
      if (o.type === 'comeback' || (j && j.free)) { add('rework', c); add('reworkMin', dt); }
    }
  };

  // ---------- покупка: запоминаем, сколько отдали и сколько машина стоила на самом деле ----------
  M5.bought = function (car, price) { car.buyP = Math.round(price); car.buyV = Math.round(C.value(car, 't')); car.buyD = WW.S.day; };

  // ---------- разбор закрытого наряда ----------
  M5.order = function (o, inv, car) {
    const S = WW.S, rev = inv.labor + inv.sup + inv.parts + inv.diag, lab = o.labC || 0, margin = rev - inv.cost - lab;
    let hB = 0; for (const j of o.jobs) if (j.status === 'done' && !j.free) hB += j.h || 0;
    const hR = (o.labMin || 0) / 60, why = [];
    if (o.type === 'comeback') why.push('переделка по гарантии — клиент не платит за работу');
    if (o.jobs.some(j => j.status === 'done' && j.free) && o.type !== 'comeback') why.push('часть работ сделана бесплатно');
    if (hB > 0 && hR > hB * 1.3 + .3) why.push('работали ' + hR.toFixed(1) + ' ч, а в чеке ' + hB.toFixed(1) + ' ч по норме');
    if (o.rate && o.rate < D.marketRate(S.year) * .85) why.push('нормо-час ниже рынка');
    if (inv.cost > 0 && inv.parts < inv.cost * 1.1) why.push('детали почти без наценки');
    const r = { d: S.day, id: o.id, car: car ? C.short(car) : '—', cl: o.client && o.client.name, rev, parts: inv.cost, lab: Math.round(lab), margin: Math.round(margin), hB: +hB.toFixed(1), hR: +hR.toFixed(1), why };
    const m = st(); m.ords.unshift(r); if (m.ords.length > 30) m.ords.length = 30;
    add('ordM', margin); add('ordN', 1);
    if (margin < -5) { add('lossN', 1); add('loss', -margin); G.log('Наряд №' + o.id + ' (' + r.car + ') закрыт в минус: ' + $(margin) + '. ' + (why.length ? why.join('; ').replace(/^./, x => x.toUpperCase()) + '.' : 'Зарплата за время работы съела всю маржу.'), 'bad'); }
    return r;
  };

  // ---------- разбор сделки с машиной ----------
  M5.flip = function (car, price, how) {
    const S = WW.S, buy = car.buyP != null ? car.buyP : car.cost, parts = Math.max(0, car.cost - buy), lab = Math.round(car.labC || 0), days = car.buyD != null ? S.day - car.buyD : (car.days || 0);
    const profit = price - car.cost, real = profit - lab, why = [], good = [];
    if (car.buyV && buy > car.buyV * 1.1) why.push('переплатил при покупке: реальная цена была ≈' + $(car.buyV));
    else if (car.buyV && buy < car.buyV * .8) good.push('купил дёшево (реально стоила ≈' + $(car.buyV) + ')');
    if (/оптом/.test(how)) why.push('сдал оптом — дилер платит ~70% цены');
    if (/металлолом/.test(how)) why.push('сдал в металлолом — только цена железа');
    if (days > 14) why.push(days + ' дн. от покупки до продажи — деньги всё это время лежали в машине');
    if (lab > 0 && lab > Math.abs(profit) * .5) why.push('работа механиков на неё ≈' + $(lab) + ' зарплаты — в «прибыли» её не видно');
    if (parts > buy * .8) why.push('детали обошлись в ' + $(parts) + ' — почти как сама машина');
    if (car.v5lies && car.v5lies.length) why.push('продавец соврал: ' + car.v5lies.join(', '));
    const r = { d: S.day, name: C.name(car), buy, parts, lab, days, price: Math.round(price), how, profit: Math.round(profit), real: Math.round(real), why, good };
    const m = st(); m.deals.unshift(r); if (m.deals.length > 20) m.deals.length = 20;
    add('flip', real); add('flipN', 1);
    G.log('Разбор сделки — ' + r.name + ': купил ' + $(buy) + ', на детали ' + $(parts) + ', на зарплату механиков ≈' + $(lab) + ', продал ' + $(price) + '. Чистыми с учётом зарплаты: ' + (real >= 0 ? '+' : '') + $(real) + '.' + (why.length && real < 0 ? ' Почему: ' + why.join('; ') + '.' : ''), real >= 0 ? 'info' : 'bad');
    return r;
  };

  // ---------- деньги, замороженные в железе ----------
  M5.frozen = function () {
    const S = WW.S; let cars = 0, n = 0, parts = 0, old = 0;
    for (const id in S.cars) { const c = S.cars[id]; if (c.owner === 'player') { cars += c.cost || 0; n++; if (c.buyD != null && S.day - c.buyD > 14) old++; } }
    for (const it of S.parts || []) parts += WW.O.partValue ? WW.O.partValue(it) : 0;
    return { cars: Math.round(cars), n, parts: Math.round(parts), old };
  };

  // ---------- обязательные платежи на 7 дней вперёд ----------
  M5.week = function () {
    const S = WW.S, util = G.dailyCost(), owed = S.pawns.reduce((a, p) => a + (p.owed || 0), 0), dw = G.dow(), dl = (4 - dw + 7) % 7;
    const daily = S.pawns.reduce((a, p) => a + (p.owner || p.state === 'absent' ? 0 : p.wage * 10), 0);
    const wages = (owed + daily * (dl + (S.phase === 'day' ? 1 : 0))) * TAXK, mort = S.loan && S.loan.bal > 0 ? S.loan.pay : 0;
    const taxIn = (13 - S.day % 14 + 14) % 14, tax = taxIn < 7 ? (S.taxOwed || 0) : 0;
    return { util: util * 7, wages, mort, tax, total: util * 7 + wages + mort + tax, wDay: dl };
  };

  const CAT = {
    wages: () => { const n = WWS().pawns.filter(p => !p.owner).length; return n + ' ' + U.plural(n, 'наёмный', 'наёмных', 'наёмных') + ' × ставка × 10 ч в день + 22% налогов работодателя. Платишь за все часы, даже если люди стояли без дела.'; },
    utilities: () => 'Свет, вода, страховка, вывоз мусора — каждый день, даже без клиентов. Растёт с числом боксов.',
    partsCost: () => 'Детали под наряды клиентов. Вернутся в чеке с наценкой ' + Math.round(WWS().set.markup * 100) + '% — если клиент заберёт машину.',
    ownParts: () => 'Детали в свои машины. Это не потеря, а вложение — пока машина не продана дешевле, чем в неё вложено.',
    carBuy: () => 'Деньги переехали в машину. Вернутся при продаже — за вычетом ремонта, зарплаты и времени на площадке.',
    mortgage: () => 'Платёж банку: часть — проценты (0.4% долга в неделю), часть гасит сам долг.',
    tax: () => 'Налог с продаж 6%. Ты взял его с клиентов в чеках — это не твои деньги, раз в две недели их забирает штат.',
    upgrade: () => 'Оборудование и стройка — вложение: окупится скоростью и новыми видами работ.',
    marketing: () => 'Реклама: +35% клиентов на 5 дней. Окупается, если есть кому работать.',
    raceFee: () => 'Взнос за гонку. Возвращается призовыми и славой, если машина доедет.',
    fine: () => 'Штрафы, порча машин клиентов и компенсации. Что именно случилось — в «Что запомнилось».',
    misc: () => 'Прочие расходы.'
  };
  const WWS = () => WW.S;
  M5.why = c => CAT[c] ? CAT[c]() : '';

  // ---------- блок «Куда ушли деньги» в итогах дня ----------
  M5.sumHtml = function (m) {
    const S = WW.S, d = day(), h = U.esc || (x => String(x).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]));
    const out = []; for (const c in G.catName) { const v = m.fin[c]; if (v < 0 && c !== 'taxHeld') out.push([c, -v]); }
    out.sort((a, b) => b[1] - a[1]); const mx = Math.max(1, ...out.map(x => x[1]));
    let s = '<h3>Куда ушли деньги</h3>';
    if (!out.length) s += '<div class="sm mut">Сегодня ничего не потратили.</div>';
    s += out.map(([c, v]) => `<div class="v5m"><div class="row"><b style="flex:1">${G.catName[c]}</b><b class="bad">−${$(v)}</b></div><div class="v5bar"><i style="width:${Math.round(v / mx * 100)}%"></i></div><div class="sm mut">${h(M5.why(c))}</div></div>`).join('');
    if (m.fin.taxHeld > 0) s += `<div class="sm mut" style="margin-top:4px">Из сегодняшней выручки ${$(m.fin.taxHeld)} — налог с продаж: лежит в кассе, но он не твой.</div>`;
    const leaks = [];
    if (d.idle > 1) leaks.push(['Простой', d.idle, 'Механики стояли без дела ' + (d.idleMin / 60).toFixed(1) + ' чел.-ч — зарплата ушла ни за что.', 'Бери больше нарядов, купи машину под флип или не нанимай лишних.']);
    if (d.rework > 1) leaks.push(['Переделки', d.rework, 'Бесплатная работа по гарантии и «за свой счёт»: ' + (d.reworkMin / 60).toFixed(1) + ' чел.-ч.', 'Возвраты — от плохого качества: дешёвые детали, усталость, работа не по навыку.']);
    if (d.loss > 0) leaks.push(['Наряды в минус', d.loss, d.lossN + ' ' + U.plural(d.lossN, 'наряд закрыт', 'наряда закрыто', 'нарядов закрыто') + ' так, что зарплата за время работы больше заработка.', 'Смотри нормо-час и наценку в «Финансах», ставь людей на работы по их навыку.']);
    if (d.flip < 0) leaks.push(['Сделки с машинами', -d.flip, 'Продажа принесла меньше, чем вложено в машину вместе с зарплатой механиков.', 'Разбор каждой сделки — в журнале и в «Финансах».']);
    const fr = M5.frozen();
    s += '<h3>Невидимые потери</h3>';
    if (!leaks.length) s += '<div class="sm good">Сегодня без утечек: люди были заняты, переделок и нарядов в минус не было.</div>';
    s += leaks.sort((a, b) => b[1] - a[1]).map(x => `<div class="v5m"><div class="row"><b style="flex:1">${x[0]}</b><b class="bad">≈ −${$(x[1])}</b></div><div class="sm">${x[2]}</div><div class="sm mut">→ ${x[3]}</div></div>`).join('');
    if (fr.cars + fr.parts > 0) s += `<div class="v5m"><div class="row"><b style="flex:1">Заморожено в железе</b><b class="y">${$(fr.cars + fr.parts)}</b></div><div class="sm">${fr.n ? 'своих машин: ' + fr.n + ' — ' + $(fr.cars) : ''}${fr.n && fr.parts ? ', ' : ''}${fr.parts ? 'на складе деталей — ' + $(fr.parts) : ''}. Это не потеря, но на эти деньги нельзя платить зарплату.${fr.old ? ' ' + fr.old + ' ' + U.plural(fr.old, 'машина стоит', 'машины стоят', 'машин стоят') + ' дольше двух недель.' : ''}</div></div>`;
    const w = M5.week();
    s += `<div class="sm ${S.money < w.total ? 'bad' : 'mut'}" style="margin-top:6px">Обязательные платежи на 7 дней: ${$(w.total)} (на зарплату ${$(w.wages)}, на коммуналку ${$(w.util)}${w.mort ? ', банку ' + $(w.mort) : ''}${w.tax ? ', налога с продаж ' + $(w.tax) : ''}). В кассе ${$(S.money)}.</div>`;
    return s;
  };

  // ---------- финансы: потери за неделю, сделки, наряды ----------
  M5.finHtml = function () {
    const S = WW.S, m = st(), wk = m.week.slice(-6).concat([day()]), sum = k => wk.reduce((a, x) => a + (x[k] || 0), 0);
    let s = '<h3>Куда утекают деньги · 7 дней</h3><div class="grid3">';
    const cell = (t, v, sub) => `<div class="card"><div class="mut sm">${t}</div><b class="${v > 0 ? 'bad' : 'good'}">${v > 0 ? '−' + $(v) : '$0'}</b><div class="sm mut">${sub}</div></div>`;
    s += cell('Простой', sum('idle'), (sum('idleMin') / 60).toFixed(1) + ' чел.-ч без работы');
    s += cell('Переделки', sum('rework'), (sum('reworkMin') / 60).toFixed(1) + ' чел.-ч бесплатно');
    s += cell('Наряды в минус', sum('loss'), 'убыточных: ' + sum('lossN') + ', всего закрыто: ' + sum('ordN'));
    s += '</div>';
    const fr = M5.frozen(), w = M5.week();
    s += `<div class="sm col" style="margin-top:6px"><div>Заморожено: в своих машинах <b>${$(fr.cars)}</b>, в деталях на складе <b>${$(fr.parts)}</b>.</div><div>Платежи на 7 дней: <b class="${S.money < w.total ? 'bad' : ''}">${$(w.total)}</b> — на зарплату ${$(w.wages)}, на коммуналку ${$(w.util)}${w.mort ? ', банку ' + $(w.mort) : ''}${w.tax ? ', налога с продаж ' + $(w.tax) : ''}.</div></div>`;
    if (m.deals.length) {
      s += '<h3>Сделки с машинами</h3><table class="v5t"><tr><th>Машина</th><th class="r">Купил</th><th class="r">Детали</th><th class="r">Работа</th><th class="r">Дней</th><th class="r">Продал</th><th class="r">Чистыми</th></tr>';
      s += m.deals.slice(0, 8).map(r => `<tr title="${(r.why.concat(r.good)).join('; ')}"><td>${r.name}${r.why.length ? '<div class="sm mut">' + r.why.join('; ') + '</div>' : ''}</td><td class="r">${$(r.buy)}</td><td class="r">${$(r.parts)}</td><td class="r">${$(r.lab)}</td><td class="r">${r.days}</td><td class="r">${$(r.price)}</td><td class="r ${r.real >= 0 ? 'good' : 'bad'}">${r.real >= 0 ? '+' : ''}${$(r.real)}</td></tr>`).join('') + '</table>';
      s += '<div class="sm mut">«Работа» — зарплата механиков за часы на этой машине. В обычной «прибыли» её не видно, а платишь ты её всё равно.</div>';
    }
    const lo = m.ords.filter(r => r.margin < -5).slice(0, 6);
    if (m.ords.length) {
      const avg = m.ords.slice(0, 15).reduce((a, r) => a + r.margin, 0) / Math.min(15, m.ords.length);
      s += `<h3>Наряды: что остаётся тебе</h3><div class="sm">Средняя маржа последних нарядов после деталей и зарплаты: <b class="${avg >= 0 ? 'good' : 'bad'}">${$(avg)}</b>.</div>`;
      if (lo.length) s += '<table class="v5t"><tr><th>Наряд</th><th class="r">Выручка</th><th class="r">Детали</th><th class="r">Зарплата</th><th class="r">Итог</th></tr>' + lo.map(r => `<tr><td>№${r.id} ${r.car}<div class="sm mut">${r.why.join('; ') || 'долгая работа'}</div></td><td class="r">${$(r.rev)}</td><td class="r">${$(r.parts)}</td><td class="r">${$(r.lab)}</td><td class="r bad">${$(r.margin)}</td></tr>`).join('') + '</table>';
    }
    return s;
  };

  // ---------- ранние предупреждения ----------
  const al0 = G.alerts;
  G.alerts = function () {
    const a = al0.apply(this, arguments), S = WW.S; if (!S || !S.pawns) return a;
    try {
      const w = M5.week(), d = day();
      if (S.money >= 0 && S.money < w.total) a.push({ sev: S.money < w.total * .6 ? 2 : 1, text: 'На 7 дней вперёд обязательных платежей ' + $(w.total) + ', а в кассе ' + $(S.money) + ' — надо заработать ещё ' + $(w.total - S.money), act: ['panel', 'fin'] });
      const acc = S.pawns.reduce((x, p) => x + (p.owner || p.state !== 'work' ? 0 : p.wage * 10 * TAXK / 720 * Math.max(0, S.min - 420)), 0);
      if (S.min > 600 && d.idle > 25 && d.idle > acc * .3) a.push({ sev: 1, text: 'Простой: сегодня механики без дела ' + (d.idleMin / 60).toFixed(1) + ' чел.-ч — это ' + $(d.idle) + ' зарплаты впустую', act: ['panel', 'fin'] });
      for (const id in S.orders) {
        const o = S.orders[id]; if (o.type === 'own' || !o.labC || o.stage === 'intake' || o.stage === 'diag') continue;
        let rev = 0; for (const j of o.jobs) if (j.status !== 'declined' && j.status !== 'prop' && !j.free) rev += (j.labor || 0) + (j.sup || 0) + (j.pp || 0) - (j.cost || 0);
        if (rev > 0 && o.labC > 30 && o.labC > rev) { const car = S.cars[o.car]; a.push({ sev: 1, text: '№' + o.id + (car ? ' ' + C.short(car) : '') + ' уже в минус: зарплата за работу ' + $(o.labC) + ', заработок по смете ' + $(rev), act: ['order', o.id] }); }
      }
      a.sort((x, y) => y.sev - x.sev);
    } catch (e) { }
    return a;
  };

  // ---------- сутки ----------
  WW.on('daystart', () => { const m = st(); if (m.day && Object.keys(m.day).length) { m.day.d = WW.S.day - 1; m.week.push(m.day); if (m.week.length > 14) m.week.shift(); } m.day = {}; });
})(globalThis.WW);
