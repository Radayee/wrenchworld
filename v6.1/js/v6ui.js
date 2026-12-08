// WRENCHWORLD v6.0 — интерфейс симулятора: жидкости в наряде и на странице машины, склад жидкостей и расходников,
// рекомендации «ремонт или замена», «уладить с клиентом» по гарантии, полка трофеев, кнопка «разрулить затор».
(function (WW) {
  const U = WW.U, D = WW.D, C = WW.C, G = WW.G, O = WW.O, UI = WW.UI, MOD = WW.MOD, V6 = WW.V6, FL = WW.FL, E = WW.E;
  const A = UI.act, V = UI.views, h = U.esc, $m = U.money, tip = t => ' data-tip="' + h(t) + '"';
  const btn = (label, a, data, cls, dis) => `<button class="btn ${cls || ''}" data-a="${a}" ${Object.entries(data || {}).map(([k, v]) => `data-${k}="${h(v)}"`).join(' ')} ${dis ? 'disabled' + tip(dis === true ? '' : dis) : ''}>${label}</button>`;
  const editable = o => o.type === 'own' || o.stage === 'diag' || o.stage === 'work' || o.stage === 'parts';

  // ---------- жидкости ----------
  function fluidsBlock(car, o) {
    const f = FL.get(car), known = !!f.known;
    let s = `<h3>Жидкости${known ? '' : ' <span class="mut sm">— не проверяли</span>'}</h3><div class="col" style="gap:3px">`;
    for (const id of D.fluidIds) {
      const x = f[id], fd = D.fluids[id], lv = Math.round(x.lv * 100);
      s += `<div class="row sm" style="gap:6px"><span style="width:150px">${h(fd.n)}</span>` + (known
        ? `<div class="pbar" style="width:120px"${tip('Уровень ' + lv + '% · ' + FL.word(x) + ' · жидкость ' + FL.qword(x))}><i style="width:${lv}%;background:${x.lv < .5 ? '#e53935' : fd.c}"></i></div><span class="mut" style="width:110px">${h(FL.qword(x))}</span>`
        : `<div class="pbar" style="width:120px;opacity:.35"><i style="width:0"></i></div><span class="mut" style="width:110px">?</span>`);
      if (o && editable(o)) { const top = 'top_' + id, chg = id === 'oil' ? 'oil' : 'chg_' + id; s += btn('Долить', 'v6fl', { o: o.id, k: top }, 'sm', O.why(o, { kind: 'svc', key: top }) || null) + ' ' + btn('Заменить', 'v6fl', { o: o.id, k: chg }, 'sm', O.why(o, { kind: 'svc', key: chg }) || null); }
      s += '</div>';
    }
    s += '</div>';
    if (!known) s += `<p class="sm mut">Уровни покажет тест «${h(D.tests.fluids.n)}» (10 мин).</p>`;
    return s;
  }
  A.v6fl = d => { const o = WW.S.orders[+d.o]; if (!o) return; const sp = { kind: 'svc', key: d.k }, why = O.why(o, sp); if (why || !O.addJob(o, sp)) G.toast('Нельзя: ' + (why || 'недоступно на этой стадии') + '.', 'bad'); };

  // ---------- рекомендации ----------
  function recBlock(o) {
    const car = WW.S.cars[o.car], list = V6.recCands(o); if (!list.length || !editable(o) || o.type === 'own') return '';
    let s = '<h3>💡 Рекомендации клиенту</h3><p class="sm mut">Приехал с одним, а нашлось другое. Можно предложить, решать клиенту. Правдивая рекомендация бережёт честность, лишняя — бьёт по ней, если всплывёт.</p>';
    for (const id of list.slice(0, 6)) {
      const n = car.nodes[id], op = V6.recOpts(o, id), mid = Math.round((n.lo + n.hi) / 2);
      s += `<div class="card" style="padding:5px 8px;margin:4px 0"><div class="row sm"><b style="flex:1">${h(D.nodes[id].n)}</b><span class="mut">≈${mid}% (${n.lo}–${n.hi})</span></div>`;
      s += `<div class="row sm" style="gap:6px;margin-top:3px">${op.rep != null ? btn((op.better === 'repair' ? '★ ' : '') + 'Ремонт ≈' + $m(op.rep), 'v6rec', { o: o.id, n: id, k: 'repair' }, 'sm' + (op.better === 'repair' ? ' pri' : '')) : ''}${op.repl != null ? btn((op.better === 'replace' ? '★ ' : '') + 'Замена ≈' + $m(op.repl), 'v6rec', { o: o.id, n: id, k: 'replace' }, 'sm' + (op.better === 'replace' ? ' pri' : '')) : ''}<span class="mut">выгоднее ${op.better === 'repair' ? 'ремонт' : 'замена'}: ${h(op.why)}</span></div></div>`;
    }
    return s;
  }
  A.v6rec = d => { const o = WW.S.orders[+d.o]; if (!o) return; const w = V6.recommend(o, d.n, d.k); if (w) G.toast('Нельзя: ' + w + '.', 'bad'); else G.toast('Рекомендация добавлена в смету.', 'info'); };

  // ---------- доступ к узлу ----------
  function accessBlock(o) {
    const js = o.jobs.filter(j => j.access && j.access.length && j.status !== 'done' && j.status !== 'declined'); if (!js.length) return '';
    return '<h3>Чтобы добраться</h3>' + js.map(j => `<div class="sm"><b>${h(D.nodes[j.node].n)}</b>: снять и поставить ${j.access.map(id => h(D.nodes[id].n.toLowerCase())).join(', ')} <span class="mut">(+${j.accH} ч)</span></div>`).join('');
  }

  // ---------- гарантия: уладить ----------
  function talkBlock(o) {
    if (o.type !== 'comeback') return '';
    const done = (o.talkN || 0) >= 3, dsc = o.disc ? ' · скидка на детали ' + Math.round(o.disc * 100) + '%' : '';
    return `<h3>🤝 Гарантия</h3><p class="sm mut">Работа по гарантии бесплатна, детали оплачивает клиент. Можно уладить: извиниться, объяснить, дать скидку — от этого зависит оценка.${h(dsc)}</p>` +
      (done ? `<p class="sm ${o.calm > 0 ? 'good' : 'bad'}">Разговор окончен: настроение ${o.calm > 0 ? '+' : ''}${o.calm || 0}.</p>` : btn('🤝 Уладить с клиентом', 'v6talk', { o: o.id }, 'pri'));
  }
  function talkDraw(o, last) {
    const n = o.talkN || 0, mood = U.clamp(35 + (o.calm || 0), 0, 100);
    let s = `<h2>🤝 ${h(o.client.name)} у стойки</h2><p><i>${h(last || o.talkOpen)}</i></p><div class="row sm" style="gap:6px"><span>Настроение</span><div class="pbar" style="width:220px"><i style="width:${mood}%;background:${mood < 35 ? '#e53935' : mood < 60 ? '#fbc02d' : '#4caf50'}"></i></div><span class="mut">реплик ${n}/3</span></div>`;
    if (n < 3) s += '<div class="col" style="gap:5px;margin-top:10px">' + Object.keys(V6.TALK).map(k => btn(V6.TALK[k].n, 'v6say', { o: o.id, k }, '')).join('') + '</div>';
    else s += `<p class="${o.calm > 0 ? 'good' : 'bad'}" style="margin-top:10px">${o.calm > 10 ? 'Клиент оттаял. Оценка будет заметно лучше.' : o.calm > 0 ? 'Чуть успокоился.' : 'Только хуже сделали.'}${o.disc ? ' Скидка на детали: ' + Math.round(o.disc * 100) + '%.' : ''}</p>`;
    s += `<div class="row" style="margin-top:10px"><span style="flex:1"></span>${btn('Закрыть', 'mResume')}</div>`;
    MOD.show(s, '', 'talk');
  }
  A.v6talk = d => { const o = WW.S.orders[+d.o]; if (!o) return; o.talkOpen = o.talkOpen || V6.talkOpen(); talkDraw(o); };
  A.v6say = d => { const o = WW.S.orders[+d.o]; if (!o) return; const r = V6.talk(o, d.k); if (r) WW.A.play(r.d >= 0 ? 'ping' : 'bad'); talkDraw(o, r ? r.line + ' (' + (r.d >= 0 ? '+' : '') + r.d + ')' : null); };

  // ---------- наряд и машина ----------
  const baseOrder = V.order; V.order = function (id) {
    let s = baseOrder(id); const o = WW.S.orders[id]; if (!o) return s; const car = WW.S.cars[o.car]; if (!car) return s;
    return s + talkBlock(o) + accessBlock(o) + recBlock(o) + fluidsBlock(car, o);
  };
  const baseCar = V.car; V.car = function (id) { const s = baseCar(id), car = WW.S.cars[id]; return car ? s + fluidsBlock(car, null) : s; };

  // ---------- склад: жидкости и расходники ----------
  const baseStock = V.stock; V.stock = function () {
    const S = WW.S, st = V6.stock(), px = G.px();
    let s = '<h3>Жидкости</h3><table class="sm"><tr><th>Жидкость</th><th>На складе</th><th></th></tr>';
    const inb = V6.inbound();
    for (const id of D.fluidIds) { const fd = D.fluids[id]; s += `<tr><td>${h(fd.n)}</td><td>${(st.flSt[id] || 0).toFixed(1)} л${inb.fl[id] ? ` <span class="sm mut">+${inb.fl[id]} л в пути 🚚</span>` : ''}</td><td>${btn('Канистра ' + fd.can.l + ' л · ' + $m(fd.can.p * px), 'v6buyF', { f: id, b: 0 }, 'sm')} ${btn((fd.drum.l >= 100 ? 'Бочка ' : 'Канистра ') + fd.drum.l + ' л · ' + $m(fd.drum.p * px), 'v6buyF', { f: id, b: 1 }, 'sm')}</td></tr>`; }
    s += '</table><h3>Расходники</h3><table class="sm"><tr><th>Баллон</th><th>Есть</th><th>Для чего</th><th></th></tr>';
    for (const id of D.consIds) { const cd = D.cons[id], n = st.cons[id] || 0; s += `<tr><td>${h(cd.n)}</td><td class="${n < .3 ? 'bad' : ''}">${n.toFixed(2)}${inb.cons[id] ? ` <span class="sm mut">+${inb.cons[id]} в пути 🚚</span>` : ''}</td><td class="mut">${h(cd.use)}</td><td>${btn('1 · ' + $m(cd.p * px), 'v6buyC', { c: id, n: 1 }, 'sm')} ${btn('6 · ' + $m(cd.p * 6 * px), 'v6buyC', { c: id, n: 6 }, 'sm')}</td></tr>`; }
    s += '</table><p class="sm mut">Без расходников тесты дают вилку шире, а работы идут дольше и хуже. Без WD-40 закисшая гайка отнимает втрое больше времени.</p>';
    return s + baseStock();
  };
  A.v6buyF = d => V6.buyFluid(d.f, d.b === '1'); A.v6buyC = d => V6.buyCons(d.c, +d.n || 1);

  // ---------- полка трофеев ----------
  const TROPHY = (id, i, got) => {
    const metal = ['#d4a72c', '#b9c0c6', '#b0703a'][i % 3], m = got ? metal : '#3a3d42', base = got ? '#5a3a22' : '#2a2c30', kind = i % 4;
    const cup = kind === 0 ? `<path d="M14 8 h20 v6 q0 12 -10 14 q-10 -2 -10 -14z" fill="${m}"/><path d="M14 10 q-6 0 -6 5 q0 5 7 6 M34 10 q6 0 6 5 q0 5 -7 6" fill="none" stroke="${m}" stroke-width="2.2"/>`
      : kind === 1 ? `<circle cx="24" cy="18" r="9" fill="${m}"/><path d="M18 6 l6 7 l6 -7" fill="none" stroke="#7a2331" stroke-width="3"/><circle cx="24" cy="18" r="5" fill="none" stroke="rgba(0,0,0,.25)" stroke-width="1.5"/>`
      : kind === 2 ? `<path d="M24 5 l4.5 9 l10 1.5 l-7.2 7 l1.7 10 l-9 -4.7 l-9 4.7 l1.7 -10 l-7.2 -7 l10 -1.5z" fill="${m}"/>`
      : `<path d="M17 6 h14 l-2 16 h-10z" fill="${m}"/><rect x="20" y="22" width="8" height="5" fill="${m}"/><path d="M15 12 h-4 v4 q0 3 5 3 M33 12 h4 v4 q0 3 -5 3" fill="none" stroke="${m}" stroke-width="2"/>`;
    return `<svg viewBox="0 0 48 44" width="54" height="50">${cup}<rect x="21" y="28" width="6" height="5" fill="${m}"/><rect x="14" y="33" width="20" height="7" rx="1.5" fill="${base}"/>${got ? '' : '<text x="24" y="22" text-anchor="middle" font-size="12" fill="#6b7076">?</text>'}</svg>`;
  };
  function shelf() {
    const S = WW.S, ids = Object.keys(E.achNames), per = 5;
    let s = `<h3>Полка трофеев <span class="mut sm">${ids.filter(id => S.ach[id]).length} из ${ids.length}</span></h3><div style="background:#2b211a;border-radius:8px;padding:8px 10px 2px">`;
    for (let r = 0; r < ids.length; r += per) {
      s += '<div class="row" style="gap:4px;justify-content:space-around;align-items:flex-end;border-bottom:7px solid #6b4a2e;box-shadow:0 4px 0 #3d2a1a;margin-bottom:12px;padding-top:4px">';
      for (const id of ids.slice(r, r + per)) { const got = !!S.ach[id], b = V6.BUFF[id], i = ids.indexOf(id); s += `<div style="text-align:center;width:72px"${tip((got ? '🏆 ' : '🔒 ') + E.achNames[id][0] + (b ? ' · бафф: ' + b[2] : '') + (got ? ' · получено на день ' + S.ach[id] : ''))}>${TROPHY(id, i, got)}<div class="sm ${got ? '' : 'mut'}" style="font-size:10px;line-height:1.1;min-height:22px">${h(E.achNames[id][0])}</div></div>`; }
      s += '</div>';
    }
    return s + '</div>';
  }
  const baseGoals = V.goals; V.goals = function () { const s = baseGoals(), a = s.indexOf('<h3>Достижения</h3>'), b = s.indexOf('<h3>Статистика</h3>'); return a >= 0 && b > a ? s.slice(0, a) + shelf() + s.slice(b) : s + shelf(); };
  // трофей получен: баннер сверху на пять секунд
  WW.on('trophy', e => {
    if (!WW.hasUI || typeof document === 'undefined') return; const nm = E.achNames[e.id], b = V6.BUFF[e.id]; if (!nm) return;
    const el = document.createElement('div'); el.className = 'v6trophy';
    el.style.cssText = 'position:fixed;left:50%;top:70px;transform:translateX(-50%);z-index:9000;background:#2b211a;border:2px solid #d4a72c;border-radius:10px;padding:10px 16px;display:flex;gap:12px;align-items:center;color:#f3e3b5;box-shadow:0 8px 30px rgba(0,0,0,.5);font:600 15px system-ui';
    el.innerHTML = TROPHY(e.id, Object.keys(E.achNames).indexOf(e.id), true) + '<div><div style="font-size:12px;opacity:.7">Новый трофей на полке</div><div>' + h(nm[0]) + '</div>' + (b ? '<div style="font-size:12px;color:#9fd18a">Бафф: ' + h(b[2]) + '</div>' : '') + '</div>';
    document.body.appendChild(el); if (WW.A && WW.A.play) WW.A.play('win'); setTimeout(() => { el.style.transition = 'opacity .6s'; el.style.opacity = '0'; }, 4500); setTimeout(() => el.remove(), 5200);
  });

  // ---------- затор: кнопка «Разрулить», если машины стоят больше двух часов ----------
  let jamBtn = null;
  const baseHud = UI.hud; UI.hud = function () {
    const r = baseHud.apply(this, arguments);
    if (typeof document === 'undefined') return r;
    const show = WW.S && V6.jam >= 120;
    if (show && !jamBtn) { jamBtn = document.createElement('button'); jamBtn.className = 'btn pri'; jamBtn.style.cssText = 'position:absolute;left:50%;bottom:64px;transform:translateX(-50%);z-index:50;box-shadow:0 4px 14px rgba(0,0,0,.5)'; jamBtn.textContent = '🚦 Затор больше двух часов — разрулить'; jamBtn.onclick = () => A.v6unjam(); const st = document.getElementById('stage'); (st || document.body).appendChild(jamBtn); }
    if (!show && jamBtn) { jamBtn.remove(); jamBtn = null; }
    return r;
  };
  A.v6unjam = () => {
    const ov = document.createElement('div'); ov.style.cssText = 'position:fixed;inset:0;background:#000;opacity:0;z-index:9999;transition:opacity .35s'; document.body.appendChild(ov);
    requestAnimationFrame(() => { ov.style.opacity = '1'; }); setTimeout(() => { V6.unjam(); UI.hud(true); ov.style.opacity = '0'; }, 420); setTimeout(() => ov.remove(), 900);
  };
})(globalThis.WW);
