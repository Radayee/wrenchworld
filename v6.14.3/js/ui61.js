// WRENCHWORLD v6.1 — интерфейс: склад (полки, пол, лом, умный план, оценка руками хозяина), детали на полу на карте.
(function (WW) {
  const U = WW.U, D = WW.D, O = WW.O, G = WW.G, N = WW.N, R = WW.R, UI = WW.UI, ST = WW.ST, X = WW.X;
  const A = UI.act, V = UI.views, h = U.esc, tip = t => ' data-tip="' + h(t) + '"';
  const btn = (label, a, data, cls, dis) => `<button class="btn ${cls || ''}" data-a="${a}" ${Object.entries(data || {}).map(([k, v]) => `data-${k}="${h(v)}"`).join(' ')} ${dis ? 'disabled' + tip(dis === true ? '' : dis) : ''}>${label}</button>`;

  // ---------- склад ----------
  const baseStock = V.stock; V.stock = function () {
    const S = WW.S, cap = ST.cap(), fl = ST.floorN(), onSh = S.parts.length - fl, junk = S.parts.filter(it => ST.free(it) && ST.unfixable(it)).length, q = (S.haulQ || []).length;
    const own = S.pawns.find(p => p.owner), busy = own && own.task && own.task.type === 'apr', apr = S.stockApr && S.stockApr.day === S.day;
    let s = `<div class="card" style="margin:4px 0 10px;padding:8px 10px"><div class="row" style="gap:10px"><b>Склад</b><span${tip('Каждый стеллаж держит ' + ST.CAP + ' деталей. Лишнее кладут на пол вокруг стеллажей: там ходят медленнее, а если на полу больше 10 деталей, старые детали клиентов сразу отдаём клиенту.')}>полки: <b>${Math.min(onSh, cap)}/${cap}</b></span><span class="${fl ? (fl > 10 ? 'bad' : 'acc') : 'mut'}">на полу: <b>${fl}</b>${fl > 10 ? ' — старые детали отдаём клиентам' : ''}</span>${q ? `<span class="mut">отнести руками: ${q}</span>` : ''}</div>`;
    s += `<div class="row" style="gap:6px;margin-top:6px">${btn('🗑 Всё неремонтопригодное в лом (' + junk + ')', 'stScrapJunk', {}, 'sm', junk ? null : 'Нечего: всё либо чинится, либо ещё живое.')}${btn(busy ? '🔎 Хозяин считает склад…' : '🔎 Оценить склад (~' + ST.aprMins() + ' мин хозяина)', 'stAppr', {}, 'sm', busy ? 'Уже считает' : null)}${btn('🧠 Умный план: объединить, починить, продать, в лом', 'stPlan', {}, 'sm pri', apr ? null : 'Сначала оценка склада')}</div>`;
    s += '<p class="sm mut" style="margin:6px 0 0">В лом и покупателю детали носят руками: кладовщик, а без него — подсобник или любой свободный. Покупатель по объявлению приезжает на «Погрузку/выгрузку» и ждёт до двух часов.</p></div>';
    return s + baseStock();
  };
  A.stScrapJunk = () => { const n = ST.scrapJunk(); G.toast(n ? 'В лом: ' + n + ' ' + U.plural(n, 'деталь', 'детали', 'деталей') + '. Отнесут руками.' : 'Нечего выносить.', n ? 'info' : 'info'); };
  A.stAppr = () => { const r = ST.appraise(); if (r.err) G.toast('Нельзя: ' + r.err + '.', 'bad'); else G.toast('Хозяин ушёл пересчитывать склад: около ' + r.m + ' мин. Своими делами он в это время не занят.', 'info'); };
  A.stockAppr = A.stAppr;
  A.stPlan = () => { const r = ST.plan(); G.toast('План склада: объединить ' + r.merge + ', починить ' + r.fix + (r.spent ? ' (комплекты ' + U.money(r.spent) + ')' : '') + ', продать ' + r.sell + ', в лом ' + r.scrap + '.', 'good'); };
  // одиночное «в контейнер» тоже несут руками
  const baseTrash = X.trashPart; X.trashPart = function (id) { if (ST.push('scrap', id)) { G.toast('Отнесут в лом руками.', 'info'); return; } return baseTrash.apply(this, arguments); };

  // ---------- детали на полу: коробки вокруг стеллажей ----------
  R.afterWorld = function (c, S) {
    const fl = (S.parts || []).filter(x => x.floor); if (!fl.length) return; const sh = N.objs('shelf'); if (!sh.length) return;
    fl.forEach((it, i) => { const o = sh[i % sh.length], r = U.mk(it.id), a = r() * 6.28, d = 1.1 + r() * .9, x = o.x + .5 + Math.cos(a) * d, y = o.y + 1 + Math.sin(a) * d;
      c.save(); c.translate(x, y); c.rotate(r() * 1.4); c.fillStyle = 'rgba(0,0,0,.3)'; c.fillRect(-.2, -.15, .46, .36); c.fillStyle = r() < .5 ? '#b08d57' : '#8a6d45'; c.fillRect(-.24, -.2, .46, .36); c.strokeStyle = 'rgba(0,0,0,.4)'; c.lineWidth = .03; c.strokeRect(-.24, -.2, .46, .36); c.restore(); });
  };

  // ---------- «не продавать детали для машины» ----------
  const baseStock2 = V.stock; V.stock = function () {
    const S = WW.S, mine = Object.values(S.cars).filter(c => c.owner === 'player'), keep = WW.ST.keepFor();
    let t = `<div class="card" style="margin:6px 0 10px;padding:8px 10px;border-left:3px solid var(--acc,#e0a030)"><b>Не продавать в газете детали для своей машины:</b> <span class="sm mut">купил пять машин, чтобы собрать одну? Отметь проект — подходящие к нему детали не уйдут в массовую рассылку, в план и в лом.</span><div class="row" style="gap:6px;margin-top:6px;flex-wrap:wrap">`;
    t += mine.length ? mine.map(c => { const on = keep.includes(c.id), n = S.parts.filter(it => WW.C.fits(it, c)).length; return `<button class="btn sm ${on ? 'on' : ''}" data-a="keepCar" data-id="${c.id}">${on ? '🔒 ' : ''}${h(WW.C.name(c))}${n ? ' · ' + n + ' дет.' : ''}</button>`; }).join('') : '<span class="sm mut">Своих машин нет.</span>';
    t += '</div></div>';
    const s = baseStock2.apply(this, arguments), j = s.indexOf('<h3>На складе');
    return j >= 0 ? s.slice(0, j) + t + s.slice(j) : t + s;
  };
  A.keepCar = d => { const S = WW.S, id = +d.id, L = WW.ST.keepFor(); const i = L.indexOf(id); if (i >= 0) L.splice(i, 1); else L.push(id); S.keepCars = L; G.toast(i >= 0 ? 'Детали для этой машины снова можно продавать.' : 'Детали для ' + WW.C.name(S.cars[id]) + ' не уйдут в газету и в лом.', 'info'); };
  // в карточке детали — пометка
  // ---------- 6.1: совет начать заново на новой карте (3 секунды нельзя закрыть) ----------
  const MOD = WW.MOD, baseMenu = MOD.menu;
  MOD.menu = function () {
    const r = baseMenu.apply(this, arguments);
    let seen = false; try { seen = !!localStorage.getItem('ww62_restart_tip'); } catch (e) { }
    let hasSave = false; try { for (let i = 0; i < localStorage.length; i++) if (/^ww_release_v\d+_save_/.test(localStorage.key(i)) && !/^ww_release_v62_/.test(localStorage.key(i))) hasSave = true; } catch (e) { }   // v6.2: напоминаем тем, у кого остались сейвы прошлых версий
    // v6.3: при входе просто открывается меню; о сейвах прошлых версий говорит карточка в самом меню
    return r;
  };
  MOD.restart61 = function () {
    let left = 3;
    const body = () => `<div class="restart61"><h2>Версия 6.2: длинная улица, поезда и дома</h2><p>Карта и правила изменились, поэтому <b>сейвы 6.1 и старше здесь не открываются</b>. Они целы: играй в них в папке своей версии, например в <b>v6.1</b>. А в 6.2 советуем начать новую игру на <b>«Промзоне 3×3»</b>: улица до тумана, железная дорога, дома с настоящими машинами.</p><p class="sm mut">Не чисти старые сейвы кнопкой «удалить старые версии», пока они нужны.</p>${left > 0 ? `<div class="cd">${left}</div>` : ''}<div class="row" style="gap:8px;margin-top:10px"><button class="btn" data-a="r61old" ${left > 0 ? 'disabled' : ''}>Открыть v6.1</button><span style="flex:1"></span><button class="btn pri" data-a="r61new" ${left > 0 ? 'disabled' : ''}>★ Новая игра на промзоне</button></div></div>`;
    MOD.show(body(), '', 'sub'); MOD.lock61 = true;
    const t = setInterval(() => { left--; const el = document.querySelector('.restart61'); if (!el) { clearInterval(t); return; } el.outerHTML = body(); if (left <= 0) { clearInterval(t); MOD.lock61 = false; } }, 1000);
  };
  const done61 = () => { try { localStorage.setItem('ww62_restart_tip', '1'); } catch (e) { } MOD.lock61 = false; };
  A.r61old = () => { if (MOD.lock61) return; done61(); location.href = (WW.PAGES || 'https://radayee.github.io/wrenchworld/') + 'v6.1/'; };
  A.r61new = () => { if (MOD.lock61) return; done61(); MOD.selScn = 'build94'; MOD.selSite = 'ind3'; A.mNew({ s: 'build94', site: 'ind3' }); };
  if (MOD.hide) { const baseHide = MOD.hide; MOD.hide = function () { if (MOD.lock61) return; return baseHide.apply(this, arguments); }; }
  // ---------- рынок: вычеркнуть объявление, пометка «некомплект» ----------
  if (WW.V5 && WW.V5.lstPanel) { const baseLP = WW.V5.lstPanel; WW.V5.lstPanel = function (l, compact) {
    let s = baseLP.apply(this, arguments); const trip = WW.S.trips.some(t => t.lst === l.id);
    const strike = trip ? '' : `<button class="btn sm" style="margin-left:auto" data-a="strikeLst" data-id="${l.id}"${tip('Вычеркнуть: объявление пропадёт и больше не будет мозолить глаза')}>✕ вычеркнуть</button>`;
    const pill = l.kit ? `<span class="pill r"${tip('Некомплект: ' + WW.MK61.KITS[l.kit].n)}>некомплект</span>` : '';
    return s.replace('<div class="row"><b style="font-size:14px">', '<div class="row">' + strike.replace('margin-left:auto', 'order:9;margin-left:auto') + pill + '<b style="font-size:14px">');
  }; }
  A.strikeLst = d => { if (WW.M.strike(+d.id)) G.toast('Объявление вычеркнуто.', 'info'); else G.toast('Нельзя: к продавцу уже кто-то едет.', 'bad'); };
  // ---------- смены и переработка ----------
  const TM = WW.TM, P = WW.P;
  const basePeople = V.people; V.people = function () {
    const S = WW.S; let s = basePeople();
    let t = `<h3>Смены</h3><p class="sm mut">Часы с 19:00 до 07:00 наёмным платятся вдвойне, хозяин работает бесплатно. После восьмого часа работы — минус 5% скорости за каждый час. Восемь часов отдыха — снова свежий. Ночь после итогов дня идёт сама: если в ночную никого нет — пролетает за секунды.</p><table class="tbl"><tr><th>Кто</th><th>Смена</th><th>Переработка</th><th>Часы сегодня</th><th>Сейчас</th></tr>`;
    for (const p of S.pawns) {
      const sp = TM.span(p), tired = p.hours > 8 ? Math.round(Math.min(50, (p.hours - 8) * 5)) : 0;
      t += `<tr><td><b>${h(p.name)}</b></td><td><select data-c="shift" data-id="${p.id}">${Object.keys(TM.SHIFTS).map(k => `<option value="${k}" ${(p.shift || 'day') === k ? 'selected' : ''}>${TM.SHIFTS[k].n}</option>`).join('')}</select></td>`;
      t += `<td>${TM.OT.map(n => `<button class="btn sm ${(p.ot || 0) === n ? 'on' : ''}" data-a="ot" data-id="${p.id}" data-n="${n}">${n ? '+' + n + ' ч' : 'нет'}</button>`).join(' ')}</td>`;
      t += `<td class="sm">${(p.hours || 0).toFixed(1)} ч${tired ? ` <span class="bad"${tip('Устал: работает медленнее')}>−${tired}%</span>` : ''}<div class="mut">${U.time(sp[0])}–${U.time(sp[1])}</div></td>`;
      t += `<td class="sm mut">${p.state === 'off' ? 'дома, не его смена' : p.state === 'absent' ? 'нет на работе' : p.state === 'away' ? 'в отъезде' : 'на месте'}</td></tr>`;
    }
    t += '</table>';
    const i = s.indexOf('<h3>Команда</h3>'); return i > 0 ? s.slice(0, i) + t + s.slice(i) : s + t;
  };
  A.shift = (d, el) => { const p = WW.S.pawns.find(x => x.id === +d.id); if (!p) return; p.shift = el.value; G.toast(p.name + ': смена «' + TM.SHIFTS[p.shift].n + '».', 'info'); };
  A.ot = d => { const p = WW.S.pawns.find(x => x.id === +d.id); if (!p) return; p.ot = +d.n; G.toast(p.name + (p.ot ? ': переработка +' + p.ot + ' ч' + (p.owner ? ' (хозяину не платим)' : ' по двойной ставке') : ': без переработки') + '.', 'info'); };
  A.nightSkip = () => { TM.skip(); };
  A.nightAuto = (d, el) => { const s = WW.S; if (!s) return; s.set.nightAuto = !!el.checked; G.toast(s.set.nightAuto ? 'Автопропуск ночи включён: если в гараже пусто, ночь идёт на ×32.' : 'Автопропуск ночи выключен.', 'info'); };
  // ---------- ночь: затемнение, свет в окнах, полоса «ночь» ----------
  // v6.8.1: было R.overlay — то же имя, что у режимов «Зоны»/«Проезд»: кнопка затирала функцию строкой, кадр падал, и пропадала половина слоёв
  R.screenLayer = function (c, S, W, H, T) {
    // v6.8: туман за краями карты снова с мягкой границей: за краем улица ещё видна и плавно тонет в тумане, дальше — сплошной
    { const N0 = WW.N, F = 7, a0 = R.toScreen(0, 0)[0], a1 = R.toScreen(-F, 0)[0], b0 = R.toScreen(N0.W, 0)[0], b1 = R.toScreen(N0.W + F, 0)[0], fog = 'rgba(126,134,128,';
      if (a0 > 0) { const g = c.createLinearGradient(a1, 0, a0, 0); g.addColorStop(0, fog + '1)'); g.addColorStop(.6, fog + '.55)'); g.addColorStop(1, fog + '0)'); c.fillStyle = fog + '1)'; c.fillRect(0, 0, Math.max(0, a1), H); c.fillStyle = g; c.fillRect(Math.max(0, a1), 0, a0 - Math.max(0, a1), H); }
      if (b0 < W) { const g = c.createLinearGradient(b0, 0, b1, 0); g.addColorStop(0, fog + '0)'); g.addColorStop(.4, fog + '.55)'); g.addColorStop(1, fog + '1)'); c.fillStyle = g; c.fillRect(b0, 0, Math.min(W, b1) - b0, H); if (b1 < W) { c.fillStyle = fog + '1)'; c.fillRect(b1, 0, W - b1, H); } } }
    if (R.nightLayer) R.nightLayer(c, S, W, H, T);   // v6.3: темнота со светом
  };
  WW.on('night', () => { const n = TM.workers().filter(p => p.state !== 'absent').length; G.toast(n ? '🌙 Ночь. На смене остались: ' + n + ' чел.' : (WW.S.set.nightAuto ? '🌙 Ночь. В сервисе пусто, мотаю до утра на ×32.' : '🌙 Ночь. В сервисе пусто. «⏩ утро» — промотать до рассвета.'), 'info'); });
  // часы рисуются за один проход вместе с кнопкой: иначе кнопка пересоздавалась каждые 180 мс, мигала и теряла клики
  UI.clockHtml = S => S.phase === 'night' ? '🌙 ' + U.time(S.min) + ' <button class="btn sm" data-a="nightSkip"' + tip('Промотать ночь до утра на ×32, после неё скорость снова ×1') + '>⏩ утро</button>' : U.time(S.min);
  const baseHud = UI.hud; UI.hud = function () { const r = baseHud.apply(this, arguments), S = WW.S, el = document.getElementById('tClock'); if (S) { let nb = document.getElementById('nightAutoBox'); if (!nb && el) { nb = document.createElement('label'); nb.id = 'nightAutoBox'; nb.className = 'sm hidden'; nb.style.cssText = 'display:inline-flex;gap:4px;align-items:center;margin-left:8px;cursor:pointer;white-space:nowrap'; nb.dataset.tip = 'Если ночью в гараже никого нет, ночь идёт на ×32. Если кто-то на смене — с обычной скоростью.'; nb.innerHTML = '<input type="checkbox" data-c="nightAuto"> <span>автопропуск ночи</span>'; el.insertAdjacentElement('afterend', nb); } if (nb) { const on = S.phase === 'night'; nb.classList.toggle('hidden', !on); const cb = nb.firstChild; if (on && cb.checked !== !!S.set.nightAuto && document.activeElement !== cb) cb.checked = !!S.set.nightAuto; } } return r; };

  // ---------- промзона 3×3: участки, рельсы, жилая улица напротив ----------
  const N_ = WW.N, PLN = ['северо-запад', 'север', 'северо-восток', 'запад', 'центр', 'восток', 'юго-запад', 'юг', 'юго-восток'];
  const baseBuild = V.build; V.build = function () {
    const m = WW.S.map; let s = '';
    if (m.plots) {
      const b = N_.plotsBuyable();
      s += `<div class="card" style="margin:4px 0 10px;padding:8px 10px"><b>Участки промзоны</b> <span class="sm mut">${m.plots.own.length}/9. Купить можно только соседний с твоими. Старые постройки и деревья переходят вместе с землёй.</span><div class="row" style="gap:6px;margin-top:6px;flex-wrap:wrap">`;
      s += b.length ? b.map(k => btn('🏗 ' + (WW.S.map.plotNames?WW.S.map.plotNames[k]:WW.S.map.district?'#'+(k+1):PLN[k]) + ' — ' + U.money(N_.plotPrice(k)), 'buyPlot', { k }, 'sm', WW.S.money < N_.plotPrice(k))).join('') : '<span class="sm mut">Вся промзона твоя.</span>';
      s += '</div></div>';
    }
    return s + baseBuild.apply(this, arguments);
  };
  A.buyPlot = d => { const k = +d.k, why = N_.buyPlot(k); if (why) G.toast('Нельзя: ' + why + '.', 'bad'); else { G.note('Куплен участок «' + (WW.S.map.plotNames?WW.S.map.plotNames[k]:WW.S.map.district?'#'+(k+1):PLN[k]) + '». Двор стал больше.', 'good'); WW.emit('mapchange'); } };
  const baseNb = R.drawNeighbors; R.drawNeighbors = function (c, S) { if (S.map.plots) return; if (baseNb) baseNb(c, S); };
  const hcol = ['#c9b79c', '#a9c4c9', '#d8c3a5', '#b8a9c9', '#c9a9a0', '#e0d6b8', '#9fb8a0'], rcol = ['#7a3b2e', '#4b4f55', '#5a4632', '#6b2f2f', '#3f5a6b', '#6b6b4b'];
  function street(c, S) {
    const m = S.map, ST = N_.STREET, y0 = ST + (N_.SW || 4), W0 = N_.W, night = TM && TM.isNight(S.min);
    const swW = m.housesN != null ? m.housesN * 13 + 40 : W0 + 80; c.fillStyle = '#9a9890'; c.fillRect(-40, y0, swW, 1.4);   // тротуар (под туманом за краями)
    c.strokeStyle = 'rgba(0,0,0,.12)'; c.lineWidth = .04; c.beginPath(); for (let x = -40; x < swW - 40; x += 1.5) { c.moveTo(x, y0); c.lineTo(x, y0 + 1.4); } c.stroke();
    if (R.houses62) R.houses62(c, S, night);   // v6.2: дома, подъезды и настоящие машины жильцов
    if (night) { c.fillStyle = 'rgba(255,220,140,.12)'; for (let x = 4; x < W0; x += 12) { c.beginPath(); c.arc(x, y0 + .3, 2.2, 0, 7); c.fill(); } }
  }
  function shadeHex(h0, k) { const n = parseInt(h0.slice(1), 16), f = v => Math.max(0, Math.min(255, Math.round(v * (1 + k)))); return '#' + [n >> 16, (n >> 8) & 255, n & 255].map(v => f(v).toString(16).padStart(2, '0')).join(''); }
  function plots(c, S) {
    const m = S.map, P = m.plots, buy = N_.plotsBuyable();
    for (let k = 0; k < P.c * P.r; k++) {
      const r = N_.plotRect(k, m);
      if (N_.owns(k, m)) {   // v6.4: пунктир только по внешней границе своих земель — между купленными участками его нет
        const cx = k % P.c, cy = Math.floor(k / P.c), own = (x, y) => x >= 0 && y >= 0 && x < P.c && y < P.r && N_.owns(y * P.c + x, m);
        c.strokeStyle = 'rgba(255,255,255,.28)'; c.lineWidth = .08; c.setLineDash([.6, .4]); c.beginPath();
        if (!own(cx, cy - 1)) { c.moveTo(r[0], r[1]); c.lineTo(r[2], r[1]); } if (!own(cx, cy + 1)) { c.moveTo(r[0], r[3]); c.lineTo(r[2], r[3]); }
        if (!own(cx - 1, cy)) { c.moveTo(r[0], r[1]); c.lineTo(r[0], r[3]); } if (!own(cx + 1, cy)) { c.moveTo(r[2], r[1]); c.lineTo(r[2], r[3]); }
        c.stroke(); c.setLineDash([]); continue; }
      if (P.lock && P.lock.includes(k)) continue;   // v6.14.2: непродаваемые участки — без серой штриховки, это просто соседи
      c.fillStyle = 'rgba(20,24,20,.28)'; c.fillRect(r[0], r[1], r[2] - r[0], r[3] - r[1]);
      c.strokeStyle = 'rgba(0,0,0,.18)'; c.lineWidth = .05; c.beginPath(); for (let t = r[0] - (r[3] - r[1]); t < r[2]; t += 1.6) { c.moveTo(Math.max(r[0], t), Math.max(r[1], r[1] + (r[0] - t))); c.lineTo(Math.min(r[2], t + (r[3] - r[1])), Math.min(r[3], r[3] - Math.max(0, t + (r[3] - r[1]) - r[2]))); } c.stroke();
      c.strokeStyle = 'rgba(160,160,150,.6)'; c.lineWidth = .1; c.strokeRect(r[0] + .1, r[1] + .1, r[2] - r[0] - .2, r[3] - r[1] - .2);   // забор
    }
  }
  // v6.8: табличка «ПРОДАЁТСЯ» на КАЖДОМ участке, который можно купить (центральный тоже), поверх машин и построек.
  // Место ищем вдоль забора: снизу по центру, снизу слева/справа, сверху, по бокам — где не мешает ни постройке, ни машине
  function signSpot(k, m, S) {
    const r = N_.plotRect(k, m), W = 5.4, H = 2.6, cx0 = (r[0] + r[2]) / 2, cy0 = (r[1] + r[3]) / 2;
    const cands = [[cx0, r[3] - 1.5], [r[0] + 3.2, r[3] - 1.5], [r[2] - 3.2, r[3] - 1.5], [cx0, r[1] + 1.6], [r[0] + 3.2, r[1] + 1.6], [r[2] - 3.2, r[1] + 1.6], [r[0] + 3.2, cy0], [r[2] - 3.2, cy0], [cx0, cy0]];
    const hit = (x, y) => { const a = [x - W / 2, y - H / 2, x + W / 2, y + H / 2];
      for (const o of m.objs) { const q = N_.rect(o); if (q[0] < a[2] && q[2] > a[0] && q[1] < a[3] && q[3] > a[1]) return true; }
      for (const id in S.cars) { const c = S.cars[id]; if (c.x == null) continue; if (Math.abs(c.x - x) < W / 2 + 2.3 && Math.abs(c.y - y) < H / 2 + 1.1) return true; }
      return false; };
    for (const p of cands) if (!hit(p[0], p[1])) return p;
    return cands[0];
  }
  R.saleSigns = function (c, S) {
    const m = S.map; if (!m || !m.plots) return; const buy = N_.plotsBuyable(); const cache = R._sgn || (R._sgn = {});
    for (const k of buy) {
      const key = k + '|' + m.objs.length + '|' + Math.floor(Date.now() / 2000); let p = cache[k]; if (!p || p.key !== key) { const q = signSpot(k, m, S); p = cache[k] = { key, x: q[0], y: q[1] }; }
      const cx = p.x, cy = p.y;
      c.fillStyle = 'rgba(0,0,0,.25)'; c.fillRect(cx - 2.5, cy - .9, 5.2, 2.1);
      c.fillStyle = '#5a4a32'; c.fillRect(cx - 2.2, cy + .9, .22, .5); c.fillRect(cx + 2, cy + .9, .22, .5);   // ножки
      c.fillStyle = '#e9e2cf'; c.fillRect(cx - 2.6, cy - 1, 5.2, 2); c.fillStyle = '#b8392e'; c.fillRect(cx - 2.6, cy - 1, 5.2, .5);
      c.strokeStyle = 'rgba(0,0,0,.35)'; c.lineWidth = .05; c.strokeRect(cx - 2.6, cy - 1, 5.2, 2);
      c.fillStyle = '#2a2c30'; c.font = '600 .55px system-ui'; c.textAlign = 'center'; c.fillText(WW.I18n ? WW.I18n.text('ПРОДАЁТСЯ') : 'ПРОДАЁТСЯ', cx, cy + .2); c.font = '600 .5px system-ui'; c.fillText(U.money(N_.plotPrice(k)), cx, cy + .8);
    }
  };
  const baseAW2 = R.afterWorld; R.afterWorld = function (c, S) { if (S.map.plots) { plots(c, S); if(!['ak','co','chi','pops'].includes(S.site)&&(!S.map.v614||S.map.houses614))street(c,S); } if (baseAW2) baseAW2(c, S); };
})(globalThis.WW);
