// WRENCHWORLD v6.3 — интерфейс клиента: его слова про детали и бюджет, полоса «бюджет / смета», разговор о бюджете.
(function (WW) {
  'use strict';
  const U = WW.U, D = WW.D, O = WW.O, UI = WW.UI, A = UI.act, MOD = WW.MOD, h = U.esc, $m = U.money;
  const tip = t => ' data-tip="' + h(t) + '"';
  UI.budgetBar = function (o) {
    const c = o.client; if (!c || !c.budget) return '';
    const B = O.budgetOf(o), q = O.quoteSum(o), over = q > B, k = Math.min(1, q / Math.max(1, B)), done = o.bt && o.bt.done;
    let s = c.voice ? `<div class="quote sm" style="margin:2px 0 6px;opacity:.9">«${h(c.voice)}»</div>` : '';
    s += `<div class="row sm" style="gap:8px;align-items:center"><span${tip('Сколько клиент готов отдать за ремонт. Он сам это сказал. Что не влезет в бюджет, он, скорее всего, отклонит — сначала рекомендации, потом и нужное.')}>Бюджет: <b>${$m(B)}</b>${o.bext ? ' <span class="good">(+' + Math.round(o.bext * 100) + '% после разговора)</span>' : ''}</span>`;
    s += `<div class="pbar" style="width:140px"><i style="width:${Math.round(k * 100)}%;background:${over ? '#d6574b' : q > B * .85 ? '#e6a23c' : '#5fb36b'}"></i></div><span class="${over ? 'bad' : 'mut'}">в смете ${$m(q)}${over ? ', сверх на ' + $m(q - B) : ''}</span>`;
    if (!done && (o.stage === 'intake' || o.stage === 'approval' || o.stage === 'diag' || o.stage === 'work' || o.stage === 'parts')) s += `<button class="btn sm" data-a="bTalk" data-o="${o.id}"${tip('Мини-игра: три аргумента, клиент реагирует. Угадал, что ему важно, — добавит денег. Давил не тем — обидится. Один раз на заказ.')}>💬 Поговорить о бюджете</button>`;
    else if (done) s += `<span class="mut">разговор был</span>`;
    return s + '</div>';
  };
  function talk(o) {
    const t = o.bt || { log: [], used: [] }, c = o.client;
    let s = `<h2>Разговор о бюджете</h2><p class="sm mut">${h(c.name)} · сказал: «${h(c.voice || '')}»<br>Смета ${$m(O.quoteSum(o))}, бюджет ${$m(O.budgetOf(o))}. У тебя три реплики. Слушай, что ему важно.</p><div class="bids" style="max-height:240px">`;
    for (const l of t.log) { if (l.me) s += `<div><b>Ты:</b> ${h(l.me)}</div>`; s += `<div class="${l.kind === 'good' ? 'good' : l.kind === 'bad' ? 'bad' : 'mut'}"><b>${h(c.name)}:</b> ${h(l.them)}</div>`; }
    s += '</div>';
    if (!t.done) { s += `<div class="row" style="flex-wrap:wrap;gap:6px;margin-top:8px">`; for (const id in D.budgetArgs) { const a = D.budgetArgs[id]; s += `<button class="btn sm" data-a="bArg" data-o="${o.id}" data-k="${id}" ${t.used.includes(id) ? 'disabled' : ''}${tip(a.say)}>${h(a.n)}</button>`; } s += '</div>'; }
    s += `<div class="row" style="margin-top:10px"><span style="flex:1"></span><button class="btn ${t.done ? 'pri' : ''}" data-a="bClose">${t.done ? 'Готово' : 'Закончить разговор'}</button></div>`;
    MOD.show(s, '', 'sub');
  }
  let prac = null, shown = null;   // v6.9.4: тренировочный клиент из обучения, наряда на него нет
  const get = id => id === 'practice' ? prac : WW.S.orders[+id];
  UI.budgetPractice = () => { prac = { id: 'practice', jobs: [{ status: 'prop', total: 320, node: 'pads' }], client: { name: 'Клиент', budget: 200, gp: 'any', voice: 'Мне бы уложиться в двести долларов.' } }; shown = prac; talk(prac); };
  A.bTalk = d => { const o = get(d.o); if (o) { shown = o; talk(o); } };
  A.bArg = d => { const o = get(d.o); if (!o) return; const t = O.budgetTalk(o, d.k); if (t) { WW.A.play(t.log[t.log.length - 1].kind === 'bad' ? 'bad' : 'click'); talk(o); } };
  A.bClose = () => { if (shown && shown === prac) (WW.S.qf = WW.S.qf || {}).mg_talk = 1; shown = null; MOD.hide(); UI.render && UI.render(true); };
})(globalThis.WW);
