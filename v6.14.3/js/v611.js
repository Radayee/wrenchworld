// WRENCHWORLD v6.11 — пост разборки и окрасочная камера, остов и разборчивый дилер, удобства для ПК.
(function (WW) {
  'use strict';
  const U = WW.U, D = WW.D, N = WW.N, P = WW.P, B = WW.B, C = WW.C, M = WW.M;
  const S = () => WW.S, px = () => WW.G.px();

  // ---------- окрасочная камера и пост разборки ----------
  // цены заданы в долларах 1988; в 1994 году камера — $5 000, пост — $2 500
  D.build.paintbooth = { n: 'Окрасочная камера', i: '🎨', cost: 4070, w: 3, h: 2, solid: 1, g: 'Станки', d: 'Без камеры покраска не лучше 80%: пыль, потёки, соринки. С камерой — до 100%, и красят на 60% быстрее.' };
  D.build.stripbench = { n: 'Пост разборки', i: '🔧', cost: 2035, w: 3, h: 2, solid: 1, g: 'Станки', d: 'Кран-балка, тележки и ящики под крепёж: снятие узлов и панелей на склад вдвое быстрее. Снятое сразу уходит на стеллажи.' };
  B.paintCap = () => N.has('paintbooth') ? 100 : 80;
  const isRemove = j => j.kind === 'remove' || (j.kind === 'body' && j.key === 'remove');
  const isPaint = j => (j.kind === 'body' && (j.key === 'paint' || j.key === 'paintall')) || (j.kind === 'own' && j.key === 'paint');
  const baseT = P.tfact; P.tfact = function (p, o, job) {
    const r = baseT.apply(this, arguments);
    if (isRemove(job) && N.has('stripbench')) { r.f.push(['Пост разборки', .5]); r.h *= .5; }
    if (isPaint(job) && N.has('paintbooth')) { r.f.push(['Окрасочная камера', 1 / 1.6]); r.h /= 1.6; }
    return r;
  };
  // картинки: камера — белый бокс с решёткой вытяжки; пост разборки — верстак, кран-балка и ящики
  const rr = (c, x, y, w, h, r) => { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); };
  WW.R.DEC2 = WW.R.DEC2 || {};
  WW.R.DEC2.paintbooth = c => {
    c.fillStyle = '#d9dde2'; rr(c, -1.45, -.95, 2.9, 1.9, .08); c.fill(); c.strokeStyle = '#8f969e'; c.lineWidth = .06; c.stroke();
    c.fillStyle = '#b9c0c8'; for (let i = 0; i < 5; i++) c.fillRect(-1.2 + i * .5, -.7, .38, .55);
    c.strokeStyle = '#7d858d'; c.lineWidth = .03; for (let i = 0; i < 5; i++) for (let k = 0; k < 4; k++) { c.beginPath(); c.moveTo(-1.2 + i * .5, -.7 + k * .14); c.lineTo(-.82 + i * .5, -.7 + k * .14); c.stroke(); }
    c.fillStyle = '#c0392b'; c.beginPath(); c.arc(.95, .45, .16, 0, 7); c.fill(); c.fillStyle = '#2b2f33'; c.fillRect(.55, .38, .38, .14);
    c.fillStyle = '#f0c419'; c.fillRect(-1.3, .55, .9, .14);
  };
  WW.R.DEC2.stripbench = c => {
    c.fillStyle = '#5a4b3a'; rr(c, -1.45, -.95, 2.9, 1.9, .06); c.fill();
    c.fillStyle = '#7b6650'; rr(c, -1.35, -.85, 1.6, .9, .05); c.fill();
    c.strokeStyle = '#e0a526'; c.lineWidth = .12; c.beginPath(); c.moveTo(.4, -.8); c.lineTo(1.3, -.8); c.lineTo(1.3, .8); c.stroke();
    c.strokeStyle = '#2b2f33'; c.lineWidth = .04; c.beginPath(); c.moveTo(.85, -.8); c.lineTo(.85, -.2); c.stroke(); c.fillStyle = '#9aa1a8'; c.beginPath(); c.arc(.85, -.12, .1, 0, 7); c.fill();
    const box = ['#2f5d8f', '#a8392e', '#3f6b3a']; for (let i = 0; i < 3; i++) { c.fillStyle = box[i]; c.fillRect(-1.3 + i * .55, .25, .45, .5); c.fillStyle = 'rgba(0,0,0,.25)'; c.fillRect(-1.3 + i * .55, .25, .45, .1); }
    c.fillStyle = '#c9ccd0'; c.beginPath(); c.arc(-.9, -.4, .14, 0, 7); c.arc(-.4, -.45, .1, 0, 7); c.fill();
  };

  // ---------- остов и дилер ----------
  // остов — машина, с которой снято больше половины узлов: по объявлению такую не продашь
  C.isShell = car => { const ids = Object.keys(car.nodes || {}); return ids.length > 0 && C.missing(car).length / ids.length >= .5; };
  // дилер берёт только ликвидное: не на ходу и в плохом состоянии (или остов) — отказ
  M.dealerNo = car => {
    if (C.isShell(car)) return 'Дилер не берёт остовы: это металлолом';
    if (!C.runs(car) && C.score(car, 't') < 40) return 'Дилер не берёт хлам не на ходу: состояние ниже 40%';
    return null;
  };
  const baseW = M.wholesale; M.wholesale = car => { let v = baseW(car); if (!C.runs(car)) v *= .75; const sc = C.score(car, 't'); if (sc < 60) v *= .7 + .3 * sc / 60; return Math.max(0, Math.round(v / 5) * 5); };
  const baseQ = M.quickSell; M.quickSell = function (car) { const no = M.dealerNo(car); if (no) { WW.G.toast && WW.G.toast(no); return; } return baseQ.apply(this, arguments); };
  const baseL = M.list; M.list = function (car, ask) { if (C.isShell(car)) { WW.G.toast && WW.G.toast('Остов по объявлению не продашь — только в металлолом'); return; } return baseL.apply(this, arguments); };

  // ---------- ПК: отмена в стройке (Ctrl+Z) — последние постройки, деньги назад полностью ----------
  const UI = WW.UI, R = WW.R, G = WW.G, O = WW.O, A = UI.act, MOD = WW.MOD, $ = id => document.getElementById(id);
  const undo = []; let lastAt = 0;
  const baseP = N.place; N.place = function (t, x, y, r) {
    const m = S().map, d = D.build[t], key = t === 'wall' ? 'walls' : t, nid = m.nid, c = N.cost(t), i = Math.floor(y) * m.W + Math.floor(x), hadRoad = !!m.road[i];
    const w = baseP.apply(this, arguments); if (w) return w;
    const now = performance.now(), it = d.paint ? { k: 'tile', key, i, road: t === 'wall' && hadRoad, c } : { k: 'obj', id: nid, c };
    const g = undo[undo.length - 1];
    if (g && d.paint && g.t === t && now - lastAt < 1500) g.items.push(it); else { undo.push({ t, day: S().day, items: [it] }); if (undo.length > 30) undo.shift(); }
    lastAt = now; return w;
  };
  UI.undoBuild = function () {
    const g = undo.pop(); if (!g) { G.toast('Отменять нечего: в этой сессии ты ещё ничего не строил.', 'info'); return; }
    const m = S().map; let back = 0, n = 0, left = 0;
    for (const it of g.items.slice().reverse()) {
      if (it.k === 'obj') { const o = m.objs.find(q => q.id === it.id); if (!o) continue; const ds = D.build[o.t]; if (ds.slot && S().slotCar['s' + o.id]) { left++; continue; } if (ds.bench && S().bench && S().bench.some(b => b.sk === ds.bench && b.status === 'doing')) { left++; continue; } m.objs = m.objs.filter(q => q !== o); }
      else { if (!m[it.key] || !m[it.key][it.i]) continue; delete m[it.key][it.i]; if (it.road) m.road[it.i] = 1; }
      back += it.c; n++;
    }
    if (back) G.money(back, 'upgrade'); if (N.sync) N.sync();
    G.toast(n ? 'Отменено: ' + D.build[g.t].n + (n > 1 ? ' ×' + n : '') + ', вернули ' + U.money(back) + '.' + (left ? ' Занятое машиной или работой не трогали.' : '') : 'Отменить нельзя: там уже стоит машина или идёт работа.', n ? 'info' : 'bad');
  };

  // ---------- ПК: горячие клавиши ----------
  const KEYS = [['Пробел', 'пауза'], ['Q / W / E / R', 'скорость ×1 / ×8 / ×16 / ×32'], ['1–9, 0, −', 'панели: наряды, машины, люди, рынок, склад, город, стройка, финансы, гонки, летопись, цели'],
    ['B', 'стройка'], ['Z', 'показать зоны'], ['X', 'показать проезд'], ['Ctrl+Z', 'отменить последнюю постройку'], ['F', 'вся карта'], ['ПКМ по машине, человеку, предмету', 'меню действий'], ['Esc', 'закрыть / меню'], ['H или ?', 'эта шпаргалка']];
  UI.keysHelp = () => MOD.show('<h2>⌨ Горячие клавиши</h2><table>' + KEYS.map(([k, t]) => `<tr><td style="white-space:nowrap"><b>${k}</b></td><td>${t}</td></tr>`).join('') + '</table>', '', 'sub');
  document.addEventListener('keydown', e => {
    if (!WW.started || /INPUT|SELECT|TEXTAREA/.test(e.target.tagName) || MOD.open) return;
    const k = e.key.toLowerCase();
    if ((e.ctrlKey || e.metaKey) && (k === 'z' || k === 'я')) { e.preventDefault(); UI.undoBuild(); return; }
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (k === 'b' || k === 'и') { if (R.build) UI.buildOff(); else UI.act.panel({ p: 'build' }); }
    else if (k === 'z' || k === 'я') A.ovl({ k: 'zones' });
    else if (k === 'x' || k === 'ч') A.ovl({ k: 'roads' });
    else if (k === 'h' || k === 'р' || e.key === '?') UI.keysHelp();
    else return;
    e.preventDefault(); UI.hud && UI.hud(true);
  }, true);
  window.addEventListener('load', () => { const hn = $('hint'); if (hn) hn.textContent = 'Пробел — пауза · Q/W/E/R — скорость · 1–9 — панели · B — стройка · Ctrl+Z — отмена · ПКМ — меню · H — все клавиши'; });

  // ---------- ПК: меню по правому клику ----------
  function ctxClose() { const m = $('ctxMenu'); if (m) m.remove(); }
  function ctxOpen(x, y, title, items) {
    ctxClose(); const m = document.createElement('div'); m.id = 'ctxMenu';
    m.style.cssText = 'position:fixed;z-index:80;background:#1d2024;border:1px solid #3a3f46;border-radius:8px;padding:4px;min-width:190px;box-shadow:0 6px 24px rgba(0,0,0,.5);font-size:13px';
    m.innerHTML = `<div style="padding:4px 8px;color:#9aa1a8;font-size:12px">${U.esc ? U.esc(title) : title}</div>` + items.map((it, i) => it ? `<div class="ctxI" data-i="${i}" style="padding:6px 10px;border-radius:5px;cursor:pointer;${it.dis ? 'opacity:.45;cursor:default' : ''}"${it.dis ? ` title="${it.dis}"` : ''}>${it.t}</div>` : '<div style="height:1px;background:#3a3f46;margin:3px 0"></div>').join('');
    document.body.appendChild(m); if (WW.I18n && WW.I18n.apply) WW.I18n.apply(m);
    const r = m.getBoundingClientRect(); m.style.left = Math.min(x, innerWidth - r.width - 6) + 'px'; m.style.top = Math.min(y, innerHeight - r.height - 6) + 'px';
    m.addEventListener('mouseover', e => { const d = e.target.closest('.ctxI'); for (const q of m.querySelectorAll('.ctxI')) q.style.background = q === d && !items[+q.dataset.i].dis ? '#2c3137' : ''; });
    m.addEventListener('click', e => { const d = e.target.closest('.ctxI'); if (!d) return; const it = items[+d.dataset.i]; if (it.dis) return; ctxClose(); it.f(); UI.hud && UI.hud(true); });
  }
  document.addEventListener('mousedown', e => { if (!e.target.closest || !e.target.closest('#ctxMenu')) ctxClose(); }, true);
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && $('ctxMenu')) { ctxClose(); e.stopPropagation(); } }, true);
  UI.ctxAt = function (cx, cy) {
    const cv = $('world'); if (!cv || !WW.started || !S()) return false; const r = cv.getBoundingClientRect(), pk = R.pick(cx - r.left, cy - r.top); if (!pk) return false;
    if (pk.t === 'c') {
      const car = pk.o, mine = car.owner === 'player', o = car.order && S().orders[car.order], kind = G.kindOf ? G.kindOf(car) : null, moving = car.sale || !car.lot;
      const items = [{ t: '📋 Карточка машины', f: () => UI.open('car', car.id) }, o ? { t: '🔧 Наряд №' + o.id, f: () => UI.open('order', o.id) } : mine ? { t: '🔧 Открыть наряд', f: () => A.ownOrder({ id: car.id }), dis: car.sale ? 'Сначала сними с продажи' : null } : null];
      if (mine) items.push(null, { t: '↦ В бокс', f: () => O.carTo(car, 'bay'), dis: kind === 'bay' ? 'Уже в боксе' : moving ? 'Машина в продаже или не на участке' : null }, { t: '↦ Во двор', f: () => O.carTo(car, 'yard'), dis: kind === 'yard' ? 'Уже во дворе' : moving ? 'Машина в продаже или не на участке' : null }, { t: '↦ На витрину', f: () => O.carTo(car, 'sale'), dis: kind === 'sale' ? 'Уже на витрине' : moving ? 'Машина в продаже или не на участке' : null }, null, { t: '💲 Продать…', f: () => UI.open('car', car.id) });
      ctxOpen(cx, cy, WW.C.name(car), items.filter((x, i, a) => x !== null || (i > 0 && a[i - 1] !== null)));
      return true;
    }
    if (pk.t === 'p') { const p = pk.o; ctxOpen(cx, cy, p.name, [{ t: '👤 Карточка сотрудника', f: () => UI.go(['pawn', p.id]) }, { t: '👥 Все люди', f: () => UI.open('people') }]); return true; }
    if (pk.t === 'o' && pk.o && D.build[pk.o.t]) {
      const ob = pk.o, d = D.build[ob.t], half = Math.round(N.cost(ob.t) * .5);
      ctxOpen(cx, cy, d.n, [pk.go === 'radio' ? { t: '📻 Радио', f: () => WW.RADIO.open() } : { t: '📂 Открыть', f: () => UI.go(['panel', pk.go || 'build']) },
        { t: '✋ Перенести', f: () => { UI.buildOn('move'); const lw = N.canLift(ob); if (lw) { G.toast('Нельзя перенести: ' + lw + '.', 'bad'); return; } R.build.carry = ob; R.build.r = ob.r || 0; UI.buildBar(); } },
        { t: '🧨 Снести (вернётся ' + U.money(half) + ')', f: () => { if (!confirm(WW.I18n.text('Снести объект: ' + d.n + '?\nВернётся половина цены: ' + U.money(half) + '.'))) return; const w = N.removeAt(ob.x, ob.y); G.toast(w ? 'Снос: ' + w + '.' : 'Снесено: ' + d.n + '.', w ? 'bad' : 'info'); } }]);
      return true;
    }
    return false;
  };
  window.addEventListener('load', () => { const cv = $('world'); if (cv) cv.addEventListener('contextmenu', e => { if (R.build) return; e.preventDefault(); UI.ctxAt(e.clientX, e.clientY); }, true); });

  // ---------- ПК: массовые действия на складе ----------
  const psel = () => (UI.psel = UI.psel || new Set());
  const freePart = it => !O.itemBusy(it.id) && !(S().ads || []).some(a => a.item === it.id);
  A.psel = (d, el) => { const id = +d.id; if (el.checked) psel().add(id); else psel().delete(id); };
  A.pselAll = () => { for (const it of S().parts) if (freePart(it)) psel().add(it.id); };
  A.pselJunk = () => { psel().clear(); for (const it of S().parts) if (freePart(it) && O.junkPart(it)) psel().add(it.id); };
  A.pselNone = () => psel().clear();
  A.pselSell = () => {
    const lv = ($('psel_lv') || {}).value || 'fair'; let n = 0, junk = 0;
    for (const id of [...psel()]) { const it = S().parts.find(x => x.id === id); if (!it || !freePart(it)) continue; if (O.junkPart(it)) { junk++; continue; } if (O.advertise(id, lv, true)) { n++; psel().delete(id); } }
    G.toast(n ? 'Объявлений в газету: ' + n + ' (по ' + U.money(O.adFee()) + ').' + (junk ? ' Хлам (' + junk + ') не продаётся — только в лом.' : '') : 'Нечего продавать' + (junk ? ': выбранное — хлам, только в лом.' : '.'), n ? 'info' : 'bad');
  };
  A.pselScrap = () => {
    const ids = [...psel()].filter(id => { const it = S().parts.find(x => x.id === id); return it && freePart(it); }); if (!ids.length) return;
    if (!confirm(WW.I18n.text('Сдать в лом выбранные детали: ' + ids.length + ' шт.?'))) return;
    const t0 = WW.G.toast; WW.G.toast = () => {}; try { for (const id of ids) WW.X.trashPart(id); } finally { WW.G.toast = t0; } psel().clear(); WW.G.toast('Выбранное отнесут в лом руками: ' + ids.length + ' шт.', 'info');
  };

  // ---------- лист осмотра: независимая проверка перед продажей, покупатели меньше сбивают цену ----------
  M.inspFee = () => Math.round(45 * px() / 5) * 5;
  A.insp = d => {
    const car = S().cars[+d.id]; if (!car || car.owner !== 'player' || car.insp) return; const fee = M.inspFee();
    if (S().money < fee) { G.toast('Не хватает денег на лист осмотра.', 'bad'); return; }
    G.money(-fee, 'misc'); for (const id in car.nodes) C.exact(car, id); car.insp = { day: S().day };
    G.toast('Лист осмотра готов: состояние каждого узла записано. Покупатели будут торговаться меньше.', 'info');
  };
  if (WW.SL && WW.SL.mkOffer) { const baseO = WW.SL.mkOffer; WW.SL.mkOffer = function (car) { const of = baseO.apply(this, arguments); if (car && car.insp && car.sale) { of.R = Math.round(Math.min(car.sale.ask, of.R * 1.06)); of.price = Math.min(car.sale.ask, Math.round(of.price * 1.07 / 25) * 25); } return of; }; }
})(globalThis.WW);
// v6.14: переводы всего, что пришло из 6.11 (камера, пост разборки, хоткеи, ПКМ-меню, склад, лист осмотра)
if (globalThis.WW && WW.M614) WW.M614.tr([
  ['Окрасочная камера', 'Paint booth', 'Cabina de pintura', 'Фарбувальна камера'],
  ['Без камеры покраска не лучше 80%: пыль, потёки, соринки. С камерой — до 100%, и красят на 60% быстрее.', 'Without a booth paint tops out at 80%: dust, runs, specks. With the booth it goes up to 100%, and painting is 60% faster.', 'Sin cabina la pintura no pasa del 80%: polvo, escurridos, basuritas. Con cabina llega al 100% y se pinta 60% más rápido.', 'Без камери фарбування не краще 80%: пил, патьоки, смітинки. З камерою — до 100%, і фарбують на 60% швидше.'],
  ['Пост разборки', 'Teardown station', 'Puesto de desarme', 'Пост розбирання'],
  ['Кран-балка, тележки и ящики под крепёж: снятие узлов и панелей на склад вдвое быстрее. Снятое сразу уходит на стеллажи.', 'Hoist, dollies and fastener bins: pulling parts and panels for stock is twice as fast. Removed parts go straight to the shelves.', 'Polipasto, carritos y cajas para tornillería: desmontar piezas y paneles para el almacén es el doble de rápido. Lo desmontado va directo a los estantes.', 'Кран-балка, візки й ящики під кріплення: зняття вузлів і панелей на склад удвічі швидше. Зняте одразу йде на стелажі.'],
  ['Дилер не берёт остовы: это металлолом', 'The dealer doesn’t take shells: that’s scrap metal', 'El concesionario no acepta carcasas: eso es chatarra', 'Дилер не бере остови: це металобрухт'],
  ['Дилер не берёт хлам не на ходу: состояние ниже 40%', 'The dealer doesn’t take non-running junk: condition below 40%', 'El concesionario no acepta chatarra que no arranca: estado por debajo del 40%', 'Дилер не бере непрацюючий мотлох: стан нижче 40%'],
  ['Остов по объявлению не продашь — только в металлолом', 'A shell won’t sell through an ad — scrap only', 'Una carcasa no se vende con anuncio: solo como chatarra', 'Остов за оголошенням не продаси — тільки на металобрухт'],
  ['Отменять нечего: в этой сессии ты ещё ничего не строил.', 'Nothing to undo: you haven’t built anything this session.', 'No hay nada que deshacer: no has construido nada en esta sesión.', 'Нема чого скасовувати: цієї сесії ти ще нічого не будував.'],
  ['Отменено: ', 'Undone: ', 'Deshecho: ', 'Скасовано: '], [', вернули ', ', refunded ', ', se devolvieron ', ', повернули '],
  [' Занятое машиной или работой не трогали.', ' Anything with a car or a job on it was left alone.', ' No se tocó lo que tenía un auto o un trabajo.', ' Зайняте машиною чи роботою не чіпали.'],
  ['Отменить нельзя: там уже стоит машина или идёт работа.', 'Can’t undo: there’s already a car or a job there.', 'No se puede deshacer: ahí ya hay un auto o un trabajo.', 'Скасувати не можна: там уже стоїть машина або йде робота.'],
  ['скорость ×1 / ×8 / ×16 / ×32', 'speed ×1 / ×8 / ×16 / ×32', 'velocidad ×1 / ×8 / ×16 / ×32', 'швидкість ×1 / ×8 / ×16 / ×32'],
  ['панели: наряды, машины, люди, рынок, склад, город, стройка, финансы, гонки, летопись, цели', 'panels: work orders, cars, people, market, stock, city, build, finances, races, chronicle, goals', 'paneles: órdenes, autos, personal, mercado, almacén, ciudad, construcción, finanzas, carreras, crónica, metas', 'панелі: наряди, машини, люди, ринок, склад, місто, будівництво, фінанси, перегони, літопис, цілі'],
  ['показать зоны', 'show zones', 'mostrar zonas', 'показати зони'], ['показать проезд', 'show driving paths', 'mostrar accesos', 'показати проїзд'], ['отменить последнюю постройку', 'undo the last build', 'deshacer la última construcción', 'скасувати останню побудову'],
  ['вся карта', 'whole map', 'todo el mapa', 'уся мапа'], ['ПКМ по машине, человеку, предмету', 'right-click a car, person or object', 'clic derecho en un auto, persona u objeto', 'ПКМ по машині, людині, предмету'], ['меню действий', 'action menu', 'menú de acciones', 'меню дій'],
  ['закрыть / меню', 'close / menu', 'cerrar / menú', 'закрити / меню'], ['H или ?', 'H or ?', 'H o ?', 'H або ?'], ['эта шпаргалка', 'this cheat sheet', 'esta guía', 'ця шпаргалка'],
  ['<h2>⌨ Горячие клавиши</h2><table>', '<h2>⌨ Hotkeys</h2><table>', '<h2>⌨ Atajos de teclado</h2><table>', '<h2>⌨ Гарячі клавіші</h2><table>'], ['Горячие клавиши', 'Hotkeys', 'Atajos de teclado', 'Гарячі клавіші'],
  ['Пробел — пауза · Q/W/E/R — скорость · 1–9 — панели · B — стройка · Ctrl+Z — отмена · ПКМ — меню · H — все клавиши', 'Space — pause · Q/W/E/R — speed · 1–9 — panels · B — build · Ctrl+Z — undo · Right-click — menu · H — all keys', 'Espacio — pausa · Q/W/E/R — velocidad · 1–9 — paneles · B — construir · Ctrl+Z — deshacer · Clic derecho — menú · H — todas las teclas', 'Пробіл — пауза · Q/W/E/R — швидкість · 1–9 — панелі · B — будівництво · Ctrl+Z — скасувати · ПКМ — меню · H — усі клавіші'],
  ['Сначала сними с продажи', 'Take it off sale first', 'Primero quítalo de la venta', 'Спершу зніми з продажу'], ['Машина в продаже или не на участке', 'The car is on sale or not on the lot', 'El auto está en venta o fuera del lote', 'Машина в продажу або не на ділянці'],
  ['↦ Во двор', '↦ To the yard', '↦ Al patio', '↦ У двір'], ['Уже во дворе', 'Already in the yard', 'Ya está en el patio', 'Уже у дворі'], ['↦ На витрину', '↦ To the showcase', '↦ A la exhibición', '↦ На вітрину'], ['Уже на витрине', 'Already on the showcase', 'Ya está en exhibición', 'Уже на вітрині'],
  ['💲 Продать…', '💲 Sell…', '💲 Vender…', '💲 Продати…'], ['👤 Карточка сотрудника', '👤 Employee card', '👤 Ficha del empleado', '👤 Картка працівника'], ['👥 Все люди', '👥 All people', '👥 Todo el personal', '👥 Усі люди'], ['📂 Открыть', '📂 Open', '📂 Abrir', '📂 Відкрити'], ['✋ Перенести', '✋ Move', '✋ Mover', '✋ Перенести'],
  ['Нельзя перенести: ', 'Can’t move: ', 'No se puede mover: ', 'Не можна перенести: '], ['🧨 Снести (вернётся ', '🧨 Demolish (refund ', '🧨 Demoler (se devuelve ', '🧨 Знести (повернеться '], ['Снести объект: ', 'Demolish: ', 'Demoler: ', 'Знести об’єкт: '], ['Вернётся половина цены: ', 'Half the price comes back: ', 'Se devuelve la mitad del precio: ', 'Повернеться половина ціни: '],
  ['Снос: ', 'Demolition: ', 'Demolición: ', 'Знесення: '], ['Снесено: ', 'Demolished: ', 'Demolido: ', 'Знесено: '], ['Объявлений в газету: ', 'Newspaper ads: ', 'Anuncios en el periódico: ', 'Оголошень у газету: '],
  [') не продаётся — только в лом.', ') won’t sell — scrap only.', ') no se vende: solo chatarra.', ') не продається — тільки на брухт.'], [' Хлам (', ' Junk (', ' Chatarra (', ' Мотлох ('], ['Нечего продавать', 'Nothing to sell', 'No hay nada que vender', 'Нема чого продавати'],
  [': выбранное — хлам, только в лом.', ': the selection is junk, scrap only.', ': lo seleccionado es chatarra, solo para desguace.', ': вибране — мотлох, тільки на брухт.'], ['Сдать в лом выбранные детали: ', 'Scrap the selected parts: ', 'Mandar a chatarra las piezas seleccionadas: ', 'Здати на брухт вибрані деталі: '], [' шт.?', ' pcs?', ' pzs?', ' шт.?'],
  ['Не хватает денег на лист осмотра.', 'Not enough money for an inspection sheet.', 'No alcanza para la hoja de inspección.', 'Не вистачає грошей на лист огляду.'],
  ['Лист осмотра готов: состояние каждого узла записано. Покупатели будут торговаться меньше.', 'Inspection sheet ready: every component’s condition is written down. Buyers will haggle less.', 'Hoja de inspección lista: se anotó el estado de cada componente. Los compradores regatearán menos.', 'Лист огляду готовий: стан кожного вузла записано. Покупці торгуватимуться менше.'],
  ['Выбранное отнесут в лом руками: ', 'The selection will be carried to scrap: ', 'Lo seleccionado se llevará a chatarra: ', 'Вибране віднесуть на брухт: '], [' шт.', ' pcs', ' pzs', ' шт.'],
  ['Пять карт с нуля', 'Five maps from scratch', 'Cinco mapas desde cero', 'П’ять мап з нуля'],
  ['Карты переделаны с нуля: Калифорния (шоссе с передвижным барьером и светофором на Palomar St), Аляска (три самолёта перекрывают переезд, ворота к аэропорту), Колорадо (каньон с движением по очереди, камнепады, тоннель), Чикаго (разводной мост, баржи и сухогрузы), Промзона 2.0 (магистраль и один переезд на всех). У соседей свои здания, машины и жизнь. Покрасочная камера и пост разборки, остов — только в лом, дилер не берёт хлам. Горячие клавиши, меню по правой кнопке, отмена в стройке, массовые действия на складе, график в финансах, лист осмотра. Мини-игры покраски и ржавчины — мельче кисть, без пикселей. Сохранения на старых тестовых картах открываются в 6.13.1.', 'The maps were rebuilt from scratch: California (a highway with a moving barrier and a traffic light at Palomar St), Alaska (three planes close the crossing, a gate to the airport), Colorado (a canyon with one-way-at-a-time traffic, rockfalls, a tunnel), Chicago (a bascule bridge, barges and lake freighters), Industrial Park 2.0 (a main line and one crossing for everyone). Neighbors have their own buildings, cars and life. Paint booth and teardown station, shells go to scrap only, the dealer refuses junk. Hotkeys, right-click menu, undo in build mode, bulk actions in stock, a finance chart, inspection sheets. Paint and rust minigames: a smaller brush, no pixels. Saves on the old test maps still open in 6.13.1.', 'Los mapas se rehicieron desde cero: California (autopista con barrera móvil y semáforo en Palomar St), Alaska (tres avionetas cierran el cruce, puerta al aeropuerto), Colorado (cañón con paso alternado, derrumbes, túnel), Chicago (puente levadizo, barcazas y cargueros), Zona industrial 2.0 (vía principal y un solo cruce para todos). Los vecinos tienen sus edificios, autos y vida. Cabina de pintura y puesto de desarme, las carcasas solo a chatarra, el concesionario rechaza la chatarra. Atajos de teclado, menú con clic derecho, deshacer en construcción, acciones en lote en el almacén, gráfica de finanzas, hoja de inspección. Minijuegos de pintura y óxido: pincel más chico, sin píxeles. Las partidas en los mapas de prueba viejos siguen abriéndose en 6.13.1.', 'Мапи перероблено з нуля: Каліфорнія (шосе з пересувним бар’єром і світлофором на Palomar St), Аляска (три літаки перекривають переїзд, ворота до аеропорту), Колорадо (каньйон з рухом по черзі, обвали, тунель), Чикаго (розвідний міст, баржі й суховантажі), Промзона 2.0 (магістраль і один переїзд на всіх). У сусідів свої будівлі, машини й життя. Фарбувальна камера й пост розбирання, остов — тільки на брухт, дилер не бере мотлох. Гарячі клавіші, меню правою кнопкою, скасування в будівництві, масові дії на складі, графік у фінансах, лист огляду. Міні-ігри фарбування й іржі — дрібніший пензель, без пікселів. Збереження на старих тестових мапах відкриваються у 6.13.1.'],
  ['Соседи и переезды', 'Neighbors and crossings', 'Vecinos y cruces', 'Сусіди й переїзди'],
  ['Вокруг каждой карты свои соседние участки: склады, свалки, цеха, стоянки, трейлерные парки, закусочные, церкви — с машинами, фурами и погрузчиками. Шлагбаумы на Аляске, в Чикаго и на Промзоне 2.0 перекрывают дорогу, а не рулёжку. Звуки самолётов, мостов и переездов в разы тише и мягче, выключаются на паузе и при смене карты. Калифорния: разрыв барьера на перекрёстке — машины с Palomar St больше не едут сквозь блоки. Колорадо: клиенты ждут в кармане у площадки для цепей, а не в полосе; грунтовка буквой Г — на север и на запад, со съездом к верхнему правому участку. Чикаго: машины едут по мосту под фермами, эстакада выше всего, у реки кирпичные дома со своими жильцами. Промзона 2.0: ветка к тупику заходит слева и не идёт через твой участок, больше жизни на участках. Сейвы 6.14 переносятся.', 'Every map now has its own neighbor lots: warehouses, scrapyards, factories, parking lots, trailer parks, diners, churches — with cars, trucks and forklifts. The gates in Alaska, Chicago and Industrial Park 2.0 close the road, not the taxiway. Plane, bridge and crossing sounds are much quieter and softer, and stop on pause and when you change maps. California: the barrier has a gap at the intersection, so Palomar St traffic no longer drives through the blocks. Colorado: customers wait in the pull-out by the chain-up area, not in the lane; the dirt road is L-shaped — north and west, with a turnoff to the top-right lot. Chicago: cars drive on the bridge under the trusses, the elevated line is on top, and brick houses by the river have their own residents. Industrial Park 2.0: the spur enters from the left and no longer crosses your lot; more life on the lots. 6.14 saves carry over.', 'Cada mapa tiene ahora sus lotes vecinos: bodegas, yonkes, fábricas, estacionamientos, parques de casas rodantes, fondas, iglesias, con autos, tráileres y montacargas. Las plumas en Alaska, Chicago y la Zona industrial 2.0 cierran la calle, no la pista de rodaje. Los sonidos de avionetas, puentes y cruces son mucho más bajos y suaves, y se apagan en pausa y al cambiar de mapa. California: la barrera tiene un hueco en el cruce, así que el tráfico de Palomar St ya no atraviesa los bloques. Colorado: los clientes esperan en el apartadero junto a la zona de cadenas, no en el carril; la terracería es en L, al norte y al oeste, con entrada al lote superior derecho. Chicago: los autos pasan por el puente bajo las armaduras, el tren elevado queda arriba de todo y junto al río hay casas de ladrillo con sus vecinos. Zona industrial 2.0: el ramal entra por la izquierda y ya no cruza tu lote; más vida en los lotes. Las partidas de 6.14 se conservan.', 'Навколо кожної мапи тепер свої сусідні ділянки: склади, звалища, цехи, стоянки, трейлерні парки, закусочні, церкви — з машинами, фурами й навантажувачами. Шлагбауми на Алясці, у Чикаго й на Промзоні 2.0 перекривають дорогу, а не руліжку. Звуки літаків, мостів і переїздів набагато тихіші й м’якші, вимикаються на паузі та при зміні мапи. Каліфорнія: розрив бар’єра на перехресті — машини з Palomar St більше не їдуть крізь блоки. Колорадо: клієнти чекають у кишені біля майданчика для ланцюгів, а не в смузі; ґрунтовка літерою Г — на північ і на захід, із з’їздом до верхньої правої ділянки. Чикаго: машини їдуть мостом під фермами, естакада вища за все, біля річки цегляні будинки зі своїми мешканцями. Промзона 2.0: гілка до тупика заходить зліва й не йде через твою ділянку, більше життя на ділянках. Збереження 6.14 переносяться.'],
  ['Аэродром как надо', 'A proper airfield', 'Un aeródromo como se debe', 'Аеродром як слід'],
  ['Аляска переделана: ВПП на 20 клеток выше, вдоль неё параллельная рулёжка. Самолёт рулит к левому или правому торцу, разворачивается и взлетает; садится с любой стороны и возвращается в ангар. Коридор к дороге во всю ширину — крылья ничего не задевают; ангары ниже, общая рулёжка в 12 клетках от дороги и от ворот, надписи с ангаров убраны. Справа аэропорт на три участка: терминал с крышей и рейсовым бортом, вышка, пожарное депо, топливный склад, гараж наземной техники — клиенты выезжают из него и скрываются в нём. Снегоуборочная машина едет поверх потока. Переезд никто не занимает: машина въезжает, только если за ним есть место. Если клиент ждёт въезда, поток объезжает его по встречке, а встречных становится меньше. Непродаваемые участки без серой штриховки. Пароль отладки и имя хозяина — чёрным по светлому. Сейвы 6.14.1 переносятся; на Аляске деньги, машины и люди переезжают на новую планировку.', 'Alaska rebuilt: the runway sits 20 cells higher with a parallel taxiway. A plane taxis to the left or right end, turns and takes off; it lands from either side and taxis back to its hangar. The corridor to the road is full width so wings clear everything; hangars moved lower, the shared hangar taxiway is 12 cells from the road and from the doors, hangar labels removed. A three-lot airport on the right: a terminal with a roof and an airliner, a tower, a fire station, a fuel farm and a ground-equipment garage — customers drive out of it and disappear into it. The snowplow drives over traffic. Nobody stops on the crossing: a car enters only if there is room past it. While a customer waits to turn in, traffic goes around through the oncoming lane and oncoming traffic thins out. Lots that are not for sale no longer have the grey hatching. The debug password and owner name are black on light. 6.14.1 saves carry over; on Alaska your money, cars and staff move to the new layout.', 'Alaska rehecha: la pista está 20 celdas más arriba, con una calle de rodaje paralela. La avioneta rueda al extremo izquierdo o derecho, gira y despega; aterriza por cualquier lado y vuelve a su hangar. El pasillo hacia la carretera ocupa todo el ancho, así que las alas no tocan nada; los hangares bajaron, la calle común está a 12 celdas de la carretera y de las puertas, sin letreros en los hangares. A la derecha, un aeropuerto de tres lotes: terminal con techo y avión de línea, torre, estación de bomberos, depósito de combustible y taller de equipo de tierra: los clientes salen de él y desaparecen dentro. La quitanieves pasa por encima del tráfico. Nadie se queda en el cruce: un auto entra solo si hay lugar después. Mientras un cliente espera para entrar, el tráfico lo rodea por el carril contrario y hay menos autos de frente. Los lotes que no se venden ya no tienen el rayado gris. La contraseña de depuración y el nombre del dueño se ven en negro sobre claro. Las partidas de 6.14.1 se conservan; en Alaska tu dinero, autos y personal se mudan a la nueva distribución.', 'Аляску перероблено: ЗПС на 20 клітинок вище, уздовж неї паралельна руліжка. Літак рулить до лівого чи правого торця, розвертається й злітає; сідає з будь-якого боку й повертається в ангар. Коридор до дороги на всю ширину — крила нічого не зачіпають; ангари нижче, спільна руліжка за 12 клітинок від дороги й від воріт, написи з ангарів прибрано. Праворуч аеропорт на три ділянки: термінал з дахом і рейсовим бортом, вежа, пожежне депо, паливний склад, гараж наземної техніки — клієнти виїжджають з нього й зникають у ньому. Снігоприбиральна машина їде поверх потоку. Переїзд ніхто не займає: машина в’їжджає, лише якщо за ним є місце. Поки клієнт чекає на в’їзд, потік об’їжджає його зустрічною, а зустрічних меншає. Ділянки не на продаж без сірого штрихування. Пароль налагодження та ім’я власника — чорним на світлому. Збереження 6.14.1 переносяться; на Алясці гроші, машини й люди переїжджають на нове планування.'],
  ['Аэропорт и снегоуборщик', 'Airport and snowplow', 'Aeropuerto y quitanieves', 'Аеропорт і снігоприбиральник'],
  ['Снегоуборщик теперь едет в потоке: медленно, за ним собирается хвост, на машины не наезжает. Аэропорт разложен заново: депо и рейсовый борт отодвинуты от рулёжки, у терминала настоящее здание — фальцевая кровля, световой фонарь, стеклянная стена к перрону, навес над входом. Вышка ЦУП крупнее, топливный склад за дорогой и ничего не перекрывает, стоянка у терминала — в один ряд без наложений. Все самолёты перерисованы в стиле машин игры. С участков убран «запёкшийся» снег, с нефтебазы и базы снегоуборщиков — лишние машины, с торца полосы — ёлка.', 'The snowplow now drives in traffic: slowly, with a tail of cars behind it, without running over anyone. The airport is re-laid: the fire station and the airliner moved away from the taxiway, and the terminal is a real building — standing-seam roof, skylight, glass wall to the apron, canopy over the entrance. The control tower is bigger, the fuel farm sits across the road and covers nothing, terminal parking is one row with no overlaps. All planes are redrawn in the style of the game’s cars. Baked-on snow is gone from the lots, extra cars are gone from the fuel depot and snowplow base, and the tree at the runway end is gone.', 'La quitanieves ahora va con el tráfico: despacio, con fila de autos detrás, sin pasar por encima de nadie. El aeropuerto se reorganizó: la estación de bomberos y el avión de línea se alejaron de la calle de rodaje, y la terminal es un edificio de verdad: techo de lámina engargolada, tragaluz, muro de vidrio hacia la plataforma, marquesina sobre la entrada. La torre de control es más grande, el depósito de combustible está al otro lado del camino y no tapa nada, el estacionamiento de la terminal es de una fila sin encimarse. Todas las avionetas se redibujaron con el estilo de los autos del juego. Se quitó la nieve pegada en los lotes, los autos sobrantes del depósito de combustible y de la base de quitanieves, y el árbol al final de la pista.', 'Снігоприбиральник тепер їде в потоці: повільно, за ним збирається хвіст, на машини не наїжджає. Аеропорт розкладено заново: депо й рейсовий борт відсунуто від руліжки, у терміналу справжня будівля — фальцева покрівля, світловий ліхтар, скляна стіна до перону, навіс над входом. Вежа диспетчерів більша, паливний склад за дорогою й нічого не перекриває, стоянка біля термінала — в один ряд без накладань. Усі літаки перемальовано в стилі машин гри. З ділянок прибрано «запечений» сніг, з нафтобази й бази снігоприбиральників — зайві машини, з торця смуги — ялинку.'],
  ['📋 Лист осмотра', '📋 Inspection sheet', '📋 Hoja de inspección', '📋 Лист огляду'], ['Выбранные в лом', 'Scrap selected', 'Chatarra lo seleccionado', 'Вибрані на брухт']
]);
