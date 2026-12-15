// WRENCHWORLD v6.14 — каркас карт: регистрация карт, событий, подписей и звуков, перекрытий проезда,
// переводов (ru/en/es/uk) и общих пропов. Сами карты — в m614_*.js.
(function (WW) {
  'use strict';
  const U = WW.U, D = WW.D, N = WW.N, R = WW.R, G = WW.G, O = WW.O, TR = WW.TR;
  const M = WW.M614 = { defs: {} }, S = () => WW.S;
  const def = () => { const s = S(); return s && s.map && s.map.v614 ? M.defs[s.site] : null; };
  M.def = def;

  // ---------- переводы: русская строка → en, es, uk ----------
  M.tr = function (pairs) {
    const full = WW.local613 || (WW.local613 = {}), en = {};
    for (const [ru, e, es, uk] of pairs) { const k = ru.toLowerCase(); full[k] = [e, es || e, uk || e]; en[k] = e; }
    if (WW.I18n && WW.I18n.add) WW.I18n.add(en);
  };
  M.L = (ru, en, es, uk) => { const l = WW.I18n && WW.I18n.language; return l === 'en' ? en : l === 'es' ? (es || en) : l === 'uk' ? (uk || en) : ru; };

  // ---------- пропы: размер, картинка ----------
  R.DEC2 = R.DEC2 || {};
  M.prop = (t, w, h, n, draw, solid) => { D.build[t] = { n, w, h, solid: solid === false ? 0 : 1, hide: 1 }; R.DEC2[t] = draw; };
  const rr = M.rr = (c, x, y, w, h, r) => { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); };
  const dot = M.dot = (c, x, y, r, col) => { c.fillStyle = col; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); };
  const sh = M.sh = (c, w, h, a) => { c.fillStyle = 'rgba(0,0,0,' + (a || .25) + ')'; c.beginPath(); c.ellipse(.12, .14, w, h, 0, 0, 7); c.fill(); };
  M.rnd = seed => U.mk(seed);
  // подпись события на карте — как у поезда: тёмная плашка с иконкой
  M.caption = function (c, x, y, txt, col) {
    const t = WW.I18n && WW.I18n.text ? WW.I18n.text(txt) : txt;
    c.save(); c.translate(x, y); const z = (R.cam && R.cam.z) || 10, s = Math.max(.55, Math.min(1.4, 14 / z)); c.scale(s / 40, s / 40);
    c.font = '700 26px system-ui'; const w = c.measureText(t).width + 28;
    c.fillStyle = 'rgba(14,16,19,.82)'; rr(c, -w / 2, -20, w, 40, 12); c.fill(); c.strokeStyle = col || 'rgba(255,200,80,.9)'; c.lineWidth = 3; c.stroke();
    c.fillStyle = '#f4f1e8'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(t, 0, 1); c.restore();
  };
  // мигалка: оранжевая или красная, с ореолом
  M.beacon = function (c, x, y, col, on, r) { if (!on) { dot(c, x, y, r || .18, 'rgba(90,60,20,.9)'); return; } dot(c, x, y, r || .18, col); c.save(); c.globalCompositeOperation = 'lighter'; const g = c.createRadialGradient(x, y, 0, x, y, (r || .18) * 7); g.addColorStop(0, col.replace(')', ',.55)').replace('rgb', 'rgba')); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.beginPath(); c.arc(x, y, (r || .18) * 7, 0, 7); c.fill(); c.restore(); };

  // ---------- звук: гул моторов, звонки, гудки (поверх WebAudio игры) ----------
  const A = WW.A, loops = {};
  const ac = () => (A && A.on && A.ctx ? A.ctx() : null);
  M.loop = function (key, kind, gain) {   // постоянный звук, громкость gain (0 — выключен)
    const c = ac(); if (!c || c.state !== 'running') return; let L = loops[key];
    if (!L && gain > .001) {
      const g = c.createGain(); g.gain.value = 0; g.connect(A.master ? A.master() : c.destination);
      const src = [];
      if (kind === 'prop') { for (const [f, ty, v] of [[62, 'sawtooth', .5], [124, 'square', .18], [31, 'triangle', .6]]) { const o = c.createOscillator(); o.type = ty; o.frequency.value = f; const gg = c.createGain(); gg.gain.value = v; const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 700; o.connect(lp); lp.connect(gg); gg.connect(g); o.start(); src.push(o); } const lfo = c.createOscillator(), lg = c.createGain(); lfo.frequency.value = 9; lg.gain.value = .35; lfo.connect(lg); lg.connect(g.gain); lfo.start(); src.push(lfo); }
      else if (kind === 'diesel') { for (const [f, ty, v] of [[38, 'sawtooth', .6], [76, 'square', .2]]) { const o = c.createOscillator(); o.type = ty; o.frequency.value = f; const gg = c.createGain(); gg.gain.value = v; const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 420; o.connect(lp); lp.connect(gg); gg.connect(g); o.start(); src.push(o); } }
      else if (kind === 'bell') { const o = c.createOscillator(); o.type = 'square'; o.frequency.value = 880; const gg = c.createGain(); gg.gain.value = 0; const lp = c.createBiquadFilter(); lp.type = 'bandpass'; lp.frequency.value = 1400; o.connect(lp); lp.connect(gg); gg.connect(g); o.start(); src.push(o); const lfo = c.createOscillator(); lfo.type = 'square'; lfo.frequency.value = 3; const lg = c.createGain(); lg.gain.value = .5; lfo.connect(lg); lg.connect(gg.gain); lfo.start(); src.push(lfo); }
      else if (kind === 'beep') { const o = c.createOscillator(); o.type = 'square'; o.frequency.value = 1050; const gg = c.createGain(); gg.gain.value = 0; o.connect(gg); gg.connect(g); o.start(); src.push(o); const lfo = c.createOscillator(); lfo.type = 'square'; lfo.frequency.value = 1.6; const lg = c.createGain(); lg.gain.value = .35; lfo.connect(lg); lg.connect(gg.gain); lfo.start(); src.push(lfo); }
      else if (kind === 'motor') { const o = c.createOscillator(); o.type = 'sawtooth'; o.frequency.value = 55; const gg = c.createGain(); gg.gain.value = .5; const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 300; o.connect(lp); lp.connect(gg); gg.connect(g); o.start(); src.push(o); }
      L = loops[key] = { g, src };
    }
    if (L) { L.g.gain.setTargetAtTime(Math.max(0, gain) * .12, c.currentTime, .15); if (gain <= .001) { clearTimeout(L.kill); L.kill = setTimeout(() => { if (loops[key] === L) { for (const o of L.src) try { o.stop(); } catch (e) { } delete loops[key]; } }, 900); } else clearTimeout(L.kill); }
  };
  M.stopLoops = () => { for (const k in loops) M.loop(k, null, 0); };
  M.horn = function (f1, f2, len) {   // гудок судна или локомотива
    const c = ac(); if (!c || c.state !== 'running') return; const t = c.currentTime;
    for (const f of [f1, f2]) { const o = c.createOscillator(), g = c.createGain(), lp = c.createBiquadFilter(); o.type = 'sawtooth'; o.frequency.value = f; lp.type = 'lowpass'; lp.frequency.value = 900; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.05, t + .15); g.gain.setValueAtTime(.05, t + len); g.gain.linearRampToValueAtTime(0, t + len + .3); o.connect(lp); lp.connect(g); g.connect(A.master ? A.master() : c.destination); o.start(t); o.stop(t + len + .4); }
  };
  // громкость по расстоянию до центра экрана
  M.near = (x, y) => { const cam = R.cam || { x: 0, y: 0, z: 10 }, d = Math.hypot(x - cam.x, y - cam.y); return Math.max(0, 1 - d / 70) * Math.min(1, (cam.z || 10) / 8); };

  // ---------- регистрация карты ----------
  M.site = function (id, d) {
    M.defs[id] = d;
    D.sites[id] = Object.assign({ loan: 1, clients: 1, cars: 0, test: 1 }, d.info, { road: d.road ? s => d.road(s) : null, plotCars: d.plotCars ? (PC, s) => d.plotCars(PC, s) : null });
    N.DIMS[id] = Object.assign({ v614: 1, open: 1 }, d.dims);
    N.SITES[id] = (m, k) => { m.v614 = 1; m.open = 1; if (d.dims.noHouses) m.noHouses = 1; if (d.plotNames) m.plotNames = d.plotNames; d.layout(m, k, N.gate); };
    if (R.FINISH == null) R.FINISH = {}; if (d.finish) R.FINISH[id] = d.finish;
  };

  // ---------- общий ход: события карты, перекрытия, поток клиентов ----------
  let tPrev = null;
  const st = () => { const s = S(); return s.m614 || (s.m614 = {}); };
  M.st = st;
  const baseStep = G.step; G.step = function (dt) {
    const r = baseStep.apply(this, arguments), d = def();
    if (d && d.tick) { const t = TR.abs(); const gdt = tPrev == null || t < tPrev || t - tPrev > 60 ? 0 : t - tPrev; tPrev = t; try { d.tick(S(), st(), gdt, t); } catch (e) { console.error(e); } }
    return r;
  };
  M.blocked = special => { const d = def(); return !!(d && d.blocked && d.blocked(S(), st(), special)); };
  M.rear = () => { const d = def(); return !!(d && d.rear && d.rear(S(), st())); };
  M.rustK = () => { const d = def(); return d && d.rust || 1; };
  M.rustFix = c => { const k = M.rustK(); if (c && c.rust && k !== 1) for (const z in c.rust) { const q = c.rust[z]; if (q && q.r) { q.r = Math.min(100, q.r * k); if (q.r < 5) q.r = 0; q.hi = Math.min(100, Math.ceil(Math.max(q.r, q.hi * Math.min(1, k)))); } } return c; };
  M.flow = () => { const d = def(); return d && d.flow ? d.flow(S(), st()) : 1; };
  M.debug = () => { const d = def(); return d && d.debug ? d.debug.map(q => q[0]) : []; };
  M.trigger = (k, i) => { const d = def(); if (d && d.trigger) d.trigger(S(), st(), k, i); };
  // поток клиентов: меньше единицы — часть не приезжает; больше — приезжают лишние
  const baseArr = O.arrive; O.arrive = function (a) {
    const s = S(), d = def();
    if (d && a && a.type === 'client' && !a.model && !a.extra && !a.fromQ && !a.alt) {
      const k = M.flow(); if (k < 1 && !U.chance(k)) return; if (k > 1 && U.chance(k - 1)) s.arrivals.unshift(Object.assign({}, a, { extra: true }));
      let alt = d.altClient ? d.altClient(s, st(), a) : null; if (alt) { const slot = G.freeSlot(['park', 'yard']); if (slot && N.reach && !N.reach(alt.from[0], alt.from[1], null, slot.id || slot)) alt = null; }
      if (alt) { { TR.nextFrom = alt.from; TR.nextExit = alt.exit; try { if (!G.freeSlot(['park', 'yard'])) return; return baseArr.apply(this, [Object.assign(a, { alt: 1 }, alt.a || {})]); } finally { TR.nextFrom = null; TR.nextExit = null; } } }
    }
    return baseArr.apply(this, arguments);
  };
  // свой выезд для машин, заехавших с другой стороны (аэропорт, боковая улица)
  const baseSend = G.send; G.send = function (car) { N._car = car; try { return baseSend.apply(this, arguments); } finally { N._car = null; } };
  // перекрытия: машины и люди ждут у шлагбаума, пока там самолёт, судно или поезд
  const zonesNow = () => { const d = def(); return d && d.zones ? d.zones(S(), st()) : []; };
  const inside = (z, x, y) => x >= z[0] && x <= z[2] && y >= z[1] && y <= z[3];
  M.hold = (x, y, nx, ny) => zonesNow().some(z => inside(z, nx, ny) && !inside(z, x, y));
  if (WW.RL) { const bh = WW.RL.hold; WW.RL.hold = function (x, y, nx, ny) { return M.hold(x, y, nx, ny) || bh.apply(this, arguments); }; }
  const baseY = G.yieldTo; G.yieldTo = function (o, dt, st0) {
    if (o && o.ang != null && def()) { const ax = o.x + Math.cos(o.ang) * 3.2, ay = o.y + Math.sin(o.ang) * 3.2; if (M.hold(o.x, o.y, ax, ay)) return true; }
    return baseY ? baseY.apply(this, arguments) : false;
  };
  // ---------- рисование: земля под всем, события поверх ----------
  const baseDB = R.districtBase; R.districtBase = function (c, s) { const d = s.map && s.map.v614 ? M.defs[s.site] : null; if (d && d.ground) { try { d.ground(c, s, st()); } catch (e) { console.error(e); } return; } if (baseDB) baseDB.apply(this, arguments); };
  const baseAW = R.afterWorld; R.afterWorld = function (c, s) {
    const d0 = s.map && s.map.v614 ? M.defs[s.site] : null; if (d0 && d0.under) try { d0.under(c, s, st()); } catch (e) { console.error(e); }   // поверх асфальта, под штриховкой чужих участков
    if (baseAW) baseAW.apply(this, arguments);
    const d = s.map && s.map.v614 ? M.defs[s.site] : null; if (!d) { M.stopLoops(); return; }
    if (d.over) try { d.over(c, s, st(), WW.TR.abs()); } catch (e) { console.error(e); }
  };
  // ---------- сейвы: карты 6.13 переделаны с нуля ----------
  const OLD = { ak: ['Аляска', 'Alaska', 'Alaska', 'Аляска'], ca: ['Калифорния', 'California', 'California', 'Каліфорнія'], co: ['Колорадо', 'Colorado', 'Colorado', 'Колорадо'], chi: ['Чикаго', 'Chicago', 'Chicago', 'Чикаго'], rail2: ['Промзона 2.0', 'Industrial Park 2.0', 'Zona industrial 2.0', 'Промзона 2.0'] };
  M.oldSite = data => { try { const j = typeof data === 'string' ? JSON.parse(data) : data; return j && OLD[j.site] ? OLD[j.site] : null; } catch (e) { return null; } };
  const baseLoad = G.load; G.load = function (data) {
    const old = M.oldSite(data);
    if (old) { const nm = M.L(...old); WW.MOD.show(`<h2>${M.L('Карта переделана', 'Map rebuilt', 'Mapa rehecho', 'Мапу перероблено')}</h2><p>${M.L(`Карта «${nm}» в 6.14 нарисована заново, с нуля. Это сохранение в 6.14 не открыть: начни новую игру на новой карте.`, `The ${nm} map was redrawn from scratch in 6.14. This save can’t be opened in 6.14: start a new game on the new map.`, `El mapa ${nm} se rehízo desde cero en 6.14. Esta partida no se puede abrir en 6.14: empieza una nueva en el mapa nuevo.`, `Мапу «${nm}» у 6.14 намальовано заново, з нуля. Це збереження в 6.14 не відкрити: почни нову гру на новій мапі.`)}</p><p class="sm mut">${M.L('Сохранение никуда не делось: оно по-прежнему открывается в версии 6.13.1.', 'The save is still there: it still opens in version 6.13.1.', 'La partida sigue ahí: todavía se abre en la versión 6.13.1.', 'Збереження нікуди не зникло: воно й далі відкривається у версії 6.13.1.')}</p><div class="row"><button class="btn pri" data-a="mBack">${M.L('Понятно', 'Got it', 'Entendido', 'Зрозуміло')}</button></div>`, '', 'sub'); return false; }
    const r = baseLoad.apply(this, arguments); if (r !== false) { tPrev = null; if (WW.RD) WW.RD.reset(); const s = S(); if (s && s.site === 'pops' && !s.region) s.region = { planes: [false, false, false], offset: 0, day: -1, plan: [], traffic: [] }; }
    return r;
  };
  const baseNew = G.newGame; G.newGame = function () { const r = baseNew.apply(this, arguments); tPrev = null; if (WW.RD) WW.RD.reset(); const s = S(); if (s && s.site === 'pops' && !s.region) s.region = { planes: [false, false, false], offset: 0, day: -1, plan: [], traffic: [] }; const d = def(); if (d && d.start) try { d.start(s, st()); } catch (e) { console.error(e); } return r; };

  M.tr([
    ['Карта переделана', 'Map rebuilt', 'Mapa rehecho', 'Мапу перероблено'],
    ['Понятно', 'Got it', 'Entendido', 'Зрозуміло'],
    ['Сохранение никуда не делось: оно по-прежнему открывается в версии 6.13.1.', 'The save is still there: it still opens in version 6.13.1.', 'La partida sigue ahí: todavía se abre en la versión 6.13.1.', 'Збереження нікуди не зникло: воно й далі відкривається у версії 6.13.1.']
  ]);
})(globalThis.WW);
// ---------- общее для карт: стоящие машины соседей, прайс-теги, газон и грунт ----------
(function (WW) {
  const M = WW.M614, R = WW.R, U = WW.U, D = WW.D;
  const cache = {};
  M.spec = (key, year, opt) => cache[key + year] || (cache[key + year] = R.fakeCar(key, year, opt));
  M.parked = function (c, s, list) { for (const p of list) { const sp = p.sp || M.spec(p.key, p.year || s.year); R.drawFake(c, sp, p.x, p.y, p.ang || 0); if (p.tag) { c.save(); c.translate(p.x, p.y); c.fillStyle = '#ffe14d'; c.fillRect(-.35, -.28, .7, .56); c.fillStyle = '#c62828'; c.font = '700 .38px system-ui'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('$', 0, .02); c.restore(); } } };
  M.speckle = function (c, x0, y0, w, h, n, col, rmax, seed) { const r = U.mk(seed); c.fillStyle = col; for (let i = 0; i < n; i++) { c.beginPath(); c.arc(x0 + r() * w, y0 + r() * h, r() * rmax, 0, 7); c.fill(); } };
  M.plotRect = (s, k) => WW.N.plotRect(k, s.map);
  M.owns = k => WW.N.owns(k);
})(globalThis.WW);
// ---------- раскладка: набор инструментов со сдвигом на участок и наш гараж как на промзоне ----------
(function (WW) {
  const M = WW.M614;
  // kit со сдвигом: все координаты — от левого верхнего угла участка
  M.at = function (m, k, gate, px, py) {
    const W = m.W;
    return {
      box: (a, b, c, d, g) => k.box(a + px, b + py, c + px, d + py, (g || []).map(q => [q[0] + px, q[1] + py])),
      gate: (a, b, y) => gate(a + px, b + px, y + py).map(q => [q[0] - px, q[1] - py]),
      fill: (l, a, b, c, d, v) => k.fill(l, a + px, b + py, c + px, d + py, v),
      vwall: (x, y0, y1, gap) => k.vwall(x + px, y0 + py, y1 + py, gap == null ? gap : gap + py),
      wall: (x, y) => k.wall(x + px, y + py),
      obj: (t, x, y, r) => k.obj(t, x + px, y + py, r),
      unwall: (x, y) => { delete m.walls[(y + py) * W + x + px]; },
      unroof: (a, b, c, d) => { for (let y = b; y <= d; y++) for (let x = a; x <= c; x++) delete m.roof[(y + py) * W + x + px]; }
    };
  };
  // наш стартовый гараж — та же планировка, что на промзоне: два поста, приёмка с офисом, двор на 6 мест, выезд к улице.
  // Участок 25×18 клеток, улица сразу под ним. skin — свои мелочи для карты.
  M.garage = function (q, skin) {
    q.box(2, 0, 24, 8, q.gate(4, 8, 8).concat(q.gate(11, 15, 8), [[21, 8]])); q.vwall(10, 1, 7, 4); q.vwall(17, 1, 7);
    q.fill('road', 1, 9, 24, 11); q.fill('road', 4, 7, 8, 8); q.fill('road', 11, 7, 15, 8); q.fill('road', 1, 17, 24, 17); q.fill('road', 8, 12, 10, 17); q.fill('road', 1, 12, 7, 16);
    q.obj('lift', 5, 1); q.obj('lift', 12, 1);
    q.obj('shelf', 3, 1); q.obj('shelf', 3, 3); q.obj('shelf', 3, 5); q.obj('toolbox', 9, 1); q.obj('toolbox', 16, 1); q.obj('b_chassis', 9, 6, 1); q.obj('b_elec', 16, 6, 1);
    q.obj('desk', 18, 4); q.obj('chairs', 23, 5);
    q.obj('dockpad', 2, 12); q.obj('proj', 5, 12); for (const x of [11, 14, 17, 20]) q.obj('yard', x, 12);
    q.fill('zone', 4, 1, 9, 7, 'service'); q.fill('zone', 11, 1, 16, 7, 'service'); q.fill('zone', 3, 1, 3, 6, 'store'); q.fill('zone', 18, 1, 23, 4, 'office'); q.fill('zone', 18, 5, 23, 7, 'wait');
    (skin || (() => { q.obj('trophies', 18, 1); q.obj('plant', 23, 1); q.obj('plant', 22, 7); q.obj('bin_gen', 1, 0); }))(q);
  };
  M.garageSpots = (px, py) => ({ gate: [px + 10.5, py + 17.2], store: [px + 4.5, py + 3], idle: [[px + 12, py + 10.2], [px + 14, py + 10.4], [px + 7, py + 10.3], [px + 18, py + 10.2], [px + 20, py + 10.5]] });
})(globalThis.WW);
