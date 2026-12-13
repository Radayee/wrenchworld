// WRENCHWORLD v5.17 — интерфейс продажи: неубираемое окно «есть покупатель» и экран торга.
(function (WW) {
  const U = WW.U, C = WW.C, D = WW.D, M = WW.M, UI = WW.UI, MOD = WW.MOD, SL = WW.SL, A = UI.act;
  const h = U.esc, $m = U.money;
  const tip = t => ' data-tip="' + h(t) + '"';
  const btn = (label, a, data, cls, dis) => `<button class="btn ${cls || ''}" data-a="${a}" ${Object.entries(data || {}).map(([k, v]) => `data-${k}="${h(v)}"`).join(' ')} ${dis ? 'disabled' + tip(dis === true ? '' : dis) : ''}>${label}</button>`;
  const ARGTIP = {
    docs: 'Работает, если в машине есть чеки или сервисная книжка (их находят в бардачке). Нет бумаг — это враньё, покупатель обидится.',
    fresh: 'Работает, если на машине минимум две новые детали в хорошем состоянии. Семьи ценят это больше всех.',
    drive: 'Покупатель едет сам. Если машина исправна — цена растёт, если что-то стучит или не заводится — падает.',
    clean: 'Работает после детейлинга (подача от 80%). Без химчистки покупатель почувствует запах.',
    rival: 'Если на машину правда есть второе предложение — сильный аргумент. Если нет — блеф: может сработать, а может разозлить.'
  };

  // окно «есть покупатель»: без крестика, Esc не закрывает, единственная кнопка — перейти к продаже
  MOD.buyer = function (of) {
    const S = WW.S, car = S.cars[of.car]; if (!car) return;
    const b = D.buyers[of.bt] || {};
    MOD.show(`<h2>💲 Есть покупатель</h2><p><b>${h(of.who)}</b> хочет купить <b>${h(C.name(car))}</b>.</p><p class="sm mut">${h(b.d || '')}</p>
      <div class="grid3" style="margin:10px 0"><div class="card"><div class="mut sm">Ты просишь</div><b>${$m(car.sale.ask)}</b></div><div class="card"><div class="mut sm">Он начинает с</div><b class="good">${$m(of.price)}</b></div><div class="card"><div class="mut sm">Вложено в машину</div><b>${$m(car.cost)}</b></div></div>
      <p class="sm">Цену можно поднять торгом. Покупатель ждёт ответа.</p><div class="row" style="margin-top:10px"><span style="flex:1"></span>${btn('Перейти к продаже →', 'saleGo', { id: of.id }, 'pri')}</div>`, '', 'buyer');
  };
  A.saleGo = d => { const S = WW.S, of = S.offers.find(o => o.id === +d.id); if (!of) { MOD.hide(); return; } of.seen = 1; if (!SL.start(of.id)) { MOD.hide(); return; } MOD.sale(); };

  // экран торга
  MOD.sale = function () {
    const S = WW.S, dl = S.deal; if (!dl) return;
    const car = S.cars[dl.car], b = D.buyers[dl.bt] || {}, v = car ? C.valueRange(car) : [0, 0];
    let s = `<h2>💲 Продажа: ${h(car ? C.name(car) : '')}</h2><div class="sm mut">Ты просишь ${$m(dl.ask)} · оценка ${$m(v[0])}–${$m(v[1])} · вложено ${$m(car ? car.cost : 0)}</div>
      <div class="card" style="margin:8px 0"><div class="row"><b>${h(b.n || '')}</b><span style="flex:1"></span><span class="sm"${tip('Терпение покупателя. Перебор с ценой и враньё его тратят. Точное число видно, если у кого-то в мастерской «Торговля» от 10.')}>настроение: <b>${h(SL.mood())}</b></span></div><div class="sm mut">${h(b.d || '')}</div></div>`;
    if (!dl.done) s += `<div class="row" style="margin:6px 0"><span>Сейчас даёт:</span> <b class="good" style="font-size:22px">${$m(dl.cur)}</b><span class="sm mut">${dl.cur > dl.start ? ' (начинал с ' + $m(dl.start) + ')' : ''}</span></div>`;
    s += `<div id="saleLog" class="col sm" style="max-height:190px;overflow:auto;border:1px solid #2a2e34;border-radius:6px;padding:6px 8px;margin-bottom:8px">${dl.log.slice(-10).map(l => `<div class="${l.who === 'me' ? 'acc' : ''}">${l.who === 'me' ? 'Ты' : 'Покупатель'}: ${h(l.t)}</div>`).join('')}</div>`;
    if (!dl.done) {
      const sug = Math.round(Math.min(dl.ask, dl.cur + Math.max(25, (dl.ask - dl.cur) / 2)) / 25) * 25;
      s += `<div class="row"><input type="number" id="saleP" value="${sug}" min="${dl.cur + 25}" max="${dl.ask}" step="25" style="width:110px">${btn('Назвать цену', 'saleAsk', {}, 'pri', dl.cur >= dl.ask ? 'Он уже даёт твою цену' : null)}<span class="sm mut">выше его потолка — встречное и минус терпение</span></div>`;
      s += `<div class="row" style="margin-top:6px;flex-wrap:wrap">${SL.ARGS.map(([id, n]) => `<span${tip(ARGTIP[id])}>${btn(n, 'saleArg', { id }, 'sm', dl.used[id] ? 'уже было' : null)}</span>`).join('')}</div>`;
      s += `<div class="row" style="margin-top:10px">${btn('Согласиться на ' + $m(dl.cur), 'saleTake', {}, 'pri')}<span style="flex:1"></span>${btn('Отказать покупателю', 'saleWalk', {}, 'red')}</div>`;
    } else {
      const sold = dl.done === 'sold', gain = sold ? dl.price - dl.start : 0;
      s += `<div class="card" style="margin-top:6px">${sold ? `Продано за <b class="good">${$m(dl.price)}</b>${gain > 0 ? ` · торг принёс <b class="good">+${$m(gain)}</b> к первому предложению` : ''} · прибыль <b class="${dl.price - (car ? car.cost : 0) >= 0 ? 'good' : 'bad'}">${$m(dl.price - (car ? car.cost : 0))}</b>.` : dl.done === 'left' ? '<b class="bad">Покупатель ушёл.</b> Машина остаётся на продаже.' : 'Ты отказал. Машина остаётся на продаже.'}</div>
        <div class="row" style="margin-top:10px"><span style="flex:1"></span>${btn('Готово', 'saleClose', {}, 'pri')}</div>`;
    }
    MOD.show(s, '', 'sale');
    const lg = document.getElementById('saleLog'); if (lg) lg.scrollTop = lg.scrollHeight;
  };
  A.saleAsk = () => { const el = document.getElementById('saleP'); SL.ask(el ? +el.value : 0); MOD.sale(); };
  A.saleArg = d => { SL.arg(d.id); MOD.sale(); };
  A.saleTake = () => { SL.take(); MOD.sale(); };
  A.saleWalk = () => { SL.walk(); MOD.sale(); };
  A.saleClose = () => { WW.S.deal = null; MOD.hide(); UI.render(true); };

  // следим: незаконченный торг возвращается на экран, новый покупатель показывается окном
  setInterval(() => {
    try {
      const S = WW.S; if (!WW.started || !S || S.phase !== 'day' || MOD.open || S.tutor) return;
      if (S.deal && S.deal.done) { S.deal = null; }
      if (S.deal) { MOD.sale(); return; }
      const of = SL.fresh_offers()[0]; if (of) MOD.buyer(of);
    } catch (e) { console.error(e); }
  }, 500);
})(globalThis.WW);
