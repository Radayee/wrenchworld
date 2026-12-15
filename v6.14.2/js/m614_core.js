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
  let frame = 0;
  M.loop = function (key, kind, gain) {   // постоянный звук, громкость gain (0 — выключен); кадр, где его не обновили, — затихает
    const c = ac(); if (!c || c.state !== 'running') return; let L = loops[key];
    if (WW.UI && WW.UI.speed === 0) gain = 0;   // пауза — тишина
    if (!L && gain > .001) {
      const g = c.createGain(); g.gain.value = 0; g.connect(A.master ? A.master() : c.destination);
      const src = [], osc = (type, f, v, lp, to) => { const o = c.createOscillator(); o.type = type; o.frequency.value = f; const gg = c.createGain(); gg.gain.value = v; const fl = c.createBiquadFilter(); fl.type = 'lowpass'; fl.frequency.value = lp; o.connect(fl); fl.connect(gg); gg.connect(to || g); o.start(); src.push(o); return o; };
      if (kind === 'prop') { osc('sawtooth', 48, .35, 260); osc('triangle', 24, .5, 200); const lfo = c.createOscillator(), lg = c.createGain(); lfo.frequency.value = 7; lg.gain.value = .15; lfo.connect(lg); lg.connect(g.gain); lfo.start(); src.push(lfo); }
      else if (kind === 'diesel') { osc('sawtooth', 36, .45, 220); osc('triangle', 72, .2, 260); }
      else if (kind === 'bell') {   // мягкий колокол переезда: короткие «динь» дважды в секунду
        const gg = c.createGain(); gg.gain.value = 0; gg.connect(g); osc('sine', 1180, .5, 3000, gg); osc('sine', 1770, .15, 3000, gg);
        const lfo = c.createOscillator(); lfo.type = 'sawtooth'; lfo.frequency.value = 2; const lg = c.createGain(); lg.gain.value = -.5; const off = c.createConstantSource ? c.createConstantSource() : null;
        lfo.connect(lg); lg.connect(gg.gain); lfo.start(); src.push(lfo); if (off) { off.offset.value = .5; off.connect(gg.gain); off.start(); src.push(off); }
      }
      else if (kind === 'beep') { const gg = c.createGain(); gg.gain.value = 0; gg.connect(g); osc('sine', 980, .5, 2500, gg); const lfo = c.createOscillator(); lfo.type = 'square'; lfo.frequency.value = 1.4; const lg = c.createGain(); lg.gain.value = .25; lfo.connect(lg); lg.connect(gg.gain); lfo.start(); src.push(lfo); }
      else if (kind === 'motor') { osc('sawtooth', 52, .4, 240); }
      L = loops[key] = { g, src, frame };
    }
    if (L) { L.frame = frame; L.want = Math.max(0, gain) * .035; L.g.gain.setTargetAtTime(L.want, c.currentTime, .25); if (gain <= .001) kill(key, L); else clearTimeout(L.kill), L.kill = null; }
  };
  const kill = (key, L) => { if (L.kill) return; L.g.gain.setTargetAtTime(0, ac() ? ac().currentTime : 0, .2); L.kill = setTimeout(() => { if (loops[key] === L) { for (const o of L.src) try { o.stop(); } catch (e) { } delete loops[key]; } }, 1200); };
  M.endFrame = () => { for (const k in loops) if (loops[k].frame !== frame) kill(k, loops[k]); frame++; };
  M._loops = loops;
  M.stopLoops = () => { for (const k in loops) kill(k, loops[k]); };
  M.horn = function (f1, f2, len) {   // гудок судна или локомотива
    const c = ac(); if (!c || c.state !== 'running') return; const t = c.currentTime;
    for (const f of [f1, f2]) { const o = c.createOscillator(), g = c.createGain(), lp = c.createBiquadFilter(); o.type = 'sawtooth'; o.frequency.value = f; lp.type = 'lowpass'; lp.frequency.value = 600; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.018, t + .2); g.gain.setValueAtTime(.018, t + len); g.gain.linearRampToValueAtTime(0, t + len + .3); o.connect(lp); lp.connect(g); g.connect(A.master ? A.master() : c.destination); o.start(t); o.stop(t + len + .4); }
  };
  // громкость по расстоянию до центра экрана
  M.near = (x, y) => { const cam = R.cam || { x: 0, y: 0, z: 10 }, d = Math.hypot(x - cam.x, y - cam.y); return Math.max(0, 1 - d / 70) * Math.min(1, (cam.z || 10) / 8); };

  // ---------- регистрация карты ----------
  M.site = function (id, d) {
    M.defs[id] = d;
    D.sites[id] = Object.assign({ loan: 1, clients: 1, cars: 0, test: 1 }, d.info, { road: d.road ? s => d.road(s) : null, plotCars: d.plotCars ? (PC, s) => d.plotCars(PC, s) : null });
    N.DIMS[id] = Object.assign({ v614: 1, open: 1 }, d.dims);
    N.SITES[id] = (m, k) => { m.v614 = 1; m.open = 1; if (d.dims.noHouses) m.noHouses = 1; if (d.dims.housesN != null) { m.housesN = d.dims.housesN; m.houses614 = 1; } if (d.plotNames) m.plotNames = d.plotNames; d.layout(m, k, N.gate); };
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
  // переезд держим свободным: клиент въезжает, только если за переездом есть место на всю машину
  function roomFor(o, z) {
    const c = Math.cos(o.ang), sn = Math.sin(o.ang), L = 5.2, near = (x, y) => Math.abs(y - o.y) < 1.7;
    const r = Math.abs(c) >= Math.abs(sn) ? (c < 0 ? [z[0] - L - 1.5, z[0]] : [z[2], z[2] + L + 1.5]) : null; if (!r) return true;
    const inZ = (x, y) => x >= z[0] && x <= z[2] && y >= z[1] && y <= z[3], inR = (x, y) => x >= r[0] && x <= r[1] && near(x, y);
    for (const a of (WW.RD ? WW.RD.agents() : [])) { if (a.x == null) continue; if (inZ(a.x, a.y) && a.v < 1 || inR(a.x, a.y) && a.v < 2.5) return false; }
    const S0 = S(); for (const id in S0.cars) { const k = S0.cars[id]; if (k === o || !k.lot) continue; if (inZ(k.x, k.y) && !k.mv || inR(k.x, k.y)) return false; }
    for (const v of S0.veh || []) if (v !== o && (inZ(v.x, v.y) || inR(v.x, v.y))) return false;
    for (const q of S0.street || []) if (q.px != null && inR(q.px, q.py != null ? q.py : WW.TR.streetPos(0)[1])) return false;
    return true;
  }
  const baseY = G.yieldTo; G.yieldTo = function (o, dt, st0) {
    if (o && o.ang != null && def()) { const ax = o.x + Math.cos(o.ang) * 3.2, ay = o.y + Math.sin(o.ang) * 3.2; if (M.hold(o.x, o.y, ax, ay)) return true;
      const d = def(), z = d.keepRect && d.keepRect(S()); if (z && z[0] <= ax && ax <= z[2] && z[1] <= ay && ay <= z[3] && !(z[0] <= o.x && o.x <= z[2] && z[1] <= o.y && o.y <= z[3]) && !roomFor(o, z)) return true; }
    return baseY ? baseY.apply(this, arguments) : false;
  };
  // ---------- рисование: земля под всем, события поверх ----------
  const baseDB = R.districtBase; R.districtBase = function (c, s) { const d = s.map && s.map.v614 ? M.defs[s.site] : null; if (d && d.ground) { try { d.ground(c, s, st()); } catch (e) { console.error(e); } return; } if (baseDB) baseDB.apply(this, arguments); };
  const baseAW = R.afterWorld; R.afterWorld = function (c, s) {
    const d0 = s.map && s.map.v614 ? M.defs[s.site] : null; if (d0 && d0.outer) try { for (const o of d0.outer) M.lot(c, s, o); } catch (e) { console.error(e); } if (d0 && d0.under) try { d0.under(c, s, st()); } catch (e) { console.error(e); }   // поверх асфальта, под штриховкой чужих участков
    if (baseAW) baseAW.apply(this, arguments);
    const d = s.map && s.map.v614 ? M.defs[s.site] : null;
    if (d && d.over) try { d.over(c, s, st(), WW.TR.abs()); } catch (e) { console.error(e); }
    M.endFrame();
  };
  // ---------- сейвы: карты 6.13 переделаны с нуля ----------
  const OLD = { ak: ['Аляска', 'Alaska', 'Alaska', 'Аляска'], ca: ['Калифорния', 'California', 'California', 'Каліфорнія'], co: ['Колорадо', 'Colorado', 'Colorado', 'Колорадо'], chi: ['Чикаго', 'Chicago', 'Chicago', 'Чикаго'], rail2: ['Промзона 2.0', 'Industrial Park 2.0', 'Zona industrial 2.0', 'Промзона 2.0'] };
  M.oldSite = data => { try { const j = typeof data === 'string' ? JSON.parse(data) : data; if (!j) return null; if (OLD[j.site]) return OLD[j.site]; if (j.site === 'fbx' && j.map && j.map.W && j.map.W !== N.DIMS.fbx.W) return OLD.ak; return null; } catch (e) { return null; } };   // v6.14.2: Аляска 6.14/6.14.1 тоже переезжает на новую планировку
  const baseLoad = G.load; G.load = function (data) {
    const old = M.oldSite(data);
    if (old) return M.moveOld(data, baseLoad, this);   // v6.14.2: сейв со старой карты 6.13 переезжает на новую карту того же региона
    const r = baseLoad.apply(this, arguments); if (r !== false) { tPrev = null; M.stopLoops(); if (WW.RD) WW.RD.reset(); const s = S(); if (s && s.site === 'pops' && !s.region) s.region = { planes: [false, false, false], offset: 0, day: -1, plan: [], traffic: [] }; }
    return r;
  };

  // ---------- переезд сейва 6.13 со старой тестовой карты на новую ----------
  const NEWID = { ak: 'fbx', ca: 'sd', co: 'ccc', chi: 'calu', rail2: 'ind2', fbx: 'fbx' };
  const costOf = o => { const b = D.build[o.t]; return b && b.cost ? b.cost : 0; };
  const inOwned = (m, o) => { const P = m.plots; if (!P) return true; return P.own.some(k => { const r = N.plotRect(k, m); return o.x >= r[0] && o.x < r[2] && o.y >= r[1] && o.y < r[3]; }); };
  M.moveOld = function (data, baseLoad, self) {
    const s = typeof data === 'string' ? JSON.parse(data) : data, oldId = s.site, newId = NEWID[oldId], om = s.map || {};
    const oldOwn = om.plots && om.plots.own ? om.plots.own.length : 1;
    const oldCost = (om.objs || []).filter(o => inOwned(om, o)).reduce((a, o) => a + costOf(o), 0);
    // новая карта, всё, что привязано к старой планировке, — заново
    s.site = newId; s.map = N.mk(newId); delete s.region; s.m614 = {}; delete s.plotCars; s.slotCar = {};
    for (const id in s.cars) { const c = s.cars[id]; if (c.lot) { c.slot = null; c.mv = null; c.push = null; c.dest = null; c.lift = 0; c.hood = 0; c.mig614 = 1; } }
    for (const p of s.pawns || []) { p.task = null; p.path = null; p.idle = false; p.x = s.map.spots.gate[0]; p.y = s.map.spots.gate[1]; }
    for (const id in s.orders || {}) { const o = s.orders[id]; o.busy = null; o.desk = null; for (const j of o.jobs || []) if (j.status === 'doing') j.status = 'ready'; }
    s.veh = []; s.vq = []; s.leave = []; s.spills = []; s.visitors = []; for (const q of s.street || []) { q.px = null; q.py = null; q.east = false; }
    const r = baseLoad.apply(self, [s]); if (r === false) return false;
    tPrev = null; M.stopLoops(); if (WW.RD) WW.RD.reset();
    const S0 = S(); if (WW.PC && WW.PC.seed) WW.PC.seed();
    // участков столько же, сколько было: соседние докупаем бесплатно
    const free = k => { const c = N.plotPrice(k), was = S0.money; S0.money = 1e12; const why = N.buyPlot(k); S0.money = was; if (!why) { const f = S0.fin; if (f) { f.today.upgrade = (f.today.upgrade || 0) + c; f.total.upgrade = (f.total.upgrade || 0) + c; } } return !why; };
    const more = () => { const b = N.plotsBuyable(); if (!b.length) return false; const own = S0.map.plots.own, P = S0.map.plots, d = k => Math.min(...own.map(j => Math.abs(j % P.c - k % P.c) + Math.abs(Math.floor(j / P.c) - Math.floor(k / P.c)))); b.sort((a, c) => d(a) - d(c) || N.plotPrice(a) - N.plotPrice(c)); return free(b[0]); };
    let extra = 0; while (S0.map.plots.own.length < oldOwn && more()) extra++;
    // машины ставим во двор, в боксы, на витрину; если места мало — докупаем ещё участок
    const cars = Object.values(S0.cars).filter(c => c.mig614), lost = [];
    for (const c of cars) {
      let sl = G.freeSlot(['yard']) || G.freeSlot(['bay']) || G.freeSlot(['sale']);
      while (!sl && more()) { extra++; sl = G.freeSlot(['yard']) || G.freeSlot(['bay']); }
      delete c.mig614; if (sl) G.place(c, sl.id || sl); else { c.lot = false; c.away = true; c.keep = true; lost.push(c); }
    }
    // постройки, которых на новой планировке нет, возвращаем деньгами (как при сносе — 60%)
    const newCost = S0.map.objs.filter(o => inOwned(S0.map, o)).reduce((a, o) => a + costOf(o), 0), refund = Math.round(Math.max(0, oldCost - newCost) * .6 / 5) * 5;
    if (refund > 0) G.money(refund, 'misc');
    N.dirty();
    const nm = M.L(...(OLD[oldId] || OLD.ak)), site = WW.I18n && WW.I18n.text ? WW.I18n.text(D.sites[newId].n) : D.sites[newId].n;
    const msg = M.L(`Сейв переехал на новую карту «${site}»: деньги, машины, люди, склад, заказы и репутация — твои. Планировка новая: участков столько же${extra ? ` (+${extra} рядом, бесплатно)` : ''}, машины расставлены во дворе и боксах.${refund ? ` За постройки, которых здесь нет, вернули ${U.money(refund)}.` : ''}${lost.length ? ` Не поместились: ${lost.length} — освободи места.` : ''}`,
      `Your save moved to the new ${site} map: money, cars, staff, stock, orders and reputation are all yours. The layout is new: the same number of lots${extra ? ` (+${extra} next door, free)` : ''}, cars placed in the yard and bays.${refund ? ` Buildings that don’t exist here were refunded: ${U.money(refund)}.` : ''}${lost.length ? ` Didn’t fit: ${lost.length} — free up spots.` : ''}`,
      `Tu partida se mudó al nuevo mapa ${site}: dinero, autos, personal, almacén, órdenes y reputación son tuyos. La distribución es nueva: los mismos lotes${extra ? ` (+${extra} al lado, gratis)` : ''}, autos acomodados en el patio y los elevadores.${refund ? ` Lo construido que aquí no existe se devolvió: ${U.money(refund)}.` : ''}${lost.length ? ` No cupieron: ${lost.length}; libera lugares.` : ''}`,
      `Збереження переїхало на нову мапу «${site}»: гроші, машини, люди, склад, замовлення й репутація — твої. Планування нове: ділянок стільки ж${extra ? ` (+${extra} поруч, безкоштовно)` : ''}, машини розставлено у дворі й боксах.${refund ? ` За споруди, яких тут немає, повернули ${U.money(refund)}.` : ''}${lost.length ? ` Не вмістилися: ${lost.length} — звільни місця.` : ''}`);
    G.log && G.log(msg, 'info');
    setTimeout(() => { if (WW.MOD && WW.MOD.show) WW.MOD.show(`<h2>${M.L('Переезд на новую карту', 'Moved to the new map', 'Mudanza al mapa nuevo', 'Переїзд на нову мапу')}</h2><p>${U.esc ? U.esc(msg) : msg}</p><p class="sm mut">${M.L(`Карту «${nm}» в 6.14 нарисовали заново. Оригинал сейва не тронут.`, `The ${nm} map was redrawn in 6.14. The original save is untouched.`, `El mapa ${nm} se rehízo en 6.14. La partida original no se tocó.`, `Мапу «${nm}» у 6.14 намальовано заново. Оригінал збереження не чіпали.`)}</p><div class="row"><button class="btn pri" data-a="mResume">${M.L('Играть', 'Play', 'Jugar', 'Грати')}</button></div>`, '', 'move614'); }, 350);
    return true;
  };
  const baseNew = G.newGame; G.newGame = function () { M.stopLoops(); const r = baseNew.apply(this, arguments); tPrev = null; if (WW.RD) WW.RD.reset(); const s = S(); if (s && s.site === 'pops' && !s.region) s.region = { planes: [false, false, false], offset: 0, day: -1, plan: [], traffic: [] }; const d = def(); if (d && d.start) try { d.start(s, st()); } catch (e) { console.error(e); } return r; };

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
// ---------- шлагбаум поперёк полосы: столб у обочины, стрела перекрывает полосу; поднятая — короткая вдоль обочины ----------
(function (WW) {
  const M = WW.M614;
  M.gateArm = function (c, x, y, len, dir, closed, blink) {   // dir: +1 стрела вниз (через полосу), −1 вверх
    c.fillStyle = 'rgba(0,0,0,.3)'; c.fillRect(x - .25, y - .25, .7, .7); c.fillStyle = '#2b2b2b'; c.fillRect(x - .32, y - .32, .64, .64);
    if (closed) { for (let k = 0; k * .6 < len; k++) { c.fillStyle = k % 2 ? '#fff' : '#d32f2f'; c.fillRect(x - .13, y + dir * (.3 + k * .6), .26, dir * .6); } }
    else { c.fillStyle = 'rgba(0,0,0,.25)'; c.fillRect(x + .2, y - .08, .9, .3); for (let k = 0; k < 2; k++) { c.fillStyle = k % 2 ? '#fff' : '#d32f2f'; c.fillRect(x + .2 + k * .45, y - .13, .45, .26); } }   // вертикальная стрела сверху — короткая
    M.beacon(c, x - .45, y - dir * .55, 'rgb(255,40,30)', closed && blink, .16); M.beacon(c, x + .45, y - dir * .55, 'rgb(255,40,30)', closed && !blink, .16);
  };
})(globalThis.WW);
// ---------- соседние участки вокруг сетки: склады, стоянки, свалки, цеха — у каждого своя жизнь ----------
(function (WW) {
  const M = WW.M614, U = WW.U, R = WW.R, { rr, dot } = M;
  const h01 = (a, b) => { const x = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return x - Math.floor(x); };
  const car = (c, s, key, x, y, a, opt) => R.drawFake(c, M.spec(key, s.year, opt), x, y, a);
  // машина «живёт»: стоит или нет в зависимости от времени суток и дня
  const here = (s, seed, k) => { const slot = Math.floor(((s.min % 1440) + h01(seed, k) * 600) / 140); return h01(seed + slot * 7 + s.day * 13, k) < (s.min % 1440 > 420 && s.min % 1440 < 1200 ? .75 : .35); };
  const fence = (c, x0, y0, w, h, col) => { c.save(); c.strokeStyle = col || 'rgba(185,190,195,.8)'; c.lineWidth = .1; c.setLineDash([.3, .2]); c.strokeRect(x0, y0, w, h); c.restore(); };
  const shed = (c, x, y, w, h, col, roofCol, ribs) => { c.fillStyle = 'rgba(0,0,0,.3)'; c.fillRect(x + .5, y + .5, w, h); c.fillStyle = col; c.fillRect(x, y, w, h); if (ribs) { c.fillStyle = 'rgba(0,0,0,.12)'; for (let k = x + .6; k < x + w; k += 1.1) c.fillRect(k, y, .08, h); } if (roofCol) { c.fillStyle = roofCol; c.fillRect(x, y, w, .35); } };
  const snowOn = (c, s, o, x, y, w, h) => { if (o.snow) M.speckle(c, x, y, w, h, Math.round(w * h * .6), 'rgba(250,252,255,.8)', .35, (o.x * 7 + o.y) | 0); };
  const L = M.LOTS = {
    warehouse(c, s, o) { const { x, y, w, h } = o, bw = w * .74, bh = h * .5; shed(c, x + (w - bw) / 2, y + 1, bw, bh, o.col || '#8f959b', null, 1); snowOn(c, s, o, x + (w - bw) / 2, y + 1, bw, bh);
      c.fillStyle = '#3e4043'; c.fillRect(x + 1, y + bh + 1.3, w - 2, h - bh - 2.3); for (let k = 0; k < 3; k++) { c.fillStyle = '#5a5d61'; c.fillRect(x + (w - bw) / 2 + 2 + k * 5, y + bh + .7, 3, .5); }
      if (here(s, o.seed, 1)) { const tx = x + (w - bw) / 2 + 3.5, ty = y + 1 + bh; c.fillStyle = 'rgba(0,0,0,.3)'; c.fillRect(tx - .9, ty + .4, 2.4, 6); c.fillStyle = '#d8d4c8'; rr(c, tx - 1.2, ty + .1, 2.4, 6, .2); c.fill(); c.fillStyle = ['#c62828', '#1f4fa0', '#2e7d32'][o.seed % 3]; rr(c, tx - 1.15, ty + 6.2, 2.3, 2, .3); c.fill(); }   // фура задом у рампы
      const T = performance.now() / 1000, fx = x + w * .6 + Math.sin(T / 3 + o.seed) * 3; c.fillStyle = '#f2b51a'; rr(c, fx - .6, y + bh + 2.6, 1.2, 1.6, .15); c.fill(); c.fillStyle = '#333'; c.fillRect(fx - .5, y + bh + 2.3, 1, .3);   // погрузчик
      if (here(s, o.seed, 2)) car(c, s, 'wh' + o.seed + s.day, x + w - 4, y + h - 3.5, Math.PI / 2); },
    parking(c, s, o) { const { x, y, w, h } = o; c.fillStyle = '#3e4043'; c.fillRect(x + 1, y + 1, w - 2, h - 2); if (o.snow) M.speckle(c, x + 1, y + 1, w - 2, h - 2, 120, 'rgba(240,244,248,.6)', .4, o.seed);
      c.strokeStyle = 'rgba(232,228,218,.5)'; c.lineWidth = .08; c.beginPath(); const rows = [y + 1.4, y + h - 6.4]; for (const ry of rows) for (let xx = x + 1.5; xx < x + w - 3; xx += 3) { c.moveTo(xx, ry); c.lineTo(xx, ry + 5); } c.stroke();
      let n = 0; for (const ry of rows) for (let xx = x + 1.5; xx < x + w - 4; xx += 3) { if (here(s, o.seed, n)) car(c, s, 'pk' + o.seed + ':' + n + ':' + s.day, xx + 1.5, ry + 2.5, n % 2 ? -Math.PI / 2 : Math.PI / 2); n++; }
      if (o.sign) { c.fillStyle = o.signCol || '#c62828'; rr(c, x + w / 2 - 3, y + h / 2 - .6, 6, 1.2, .2); c.fill(); c.fillStyle = '#fff'; c.font = '700 .7px system-ui'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(o.sign, x + w / 2, y + h / 2); } },
    scrap(c, s, o) { const { x, y, w, h } = o; c.fillStyle = '#5d574a'; c.fillRect(x + .5, y + .5, w - 1, h - 1); fence(c, x + 1, y + 1, w - 2, h - 2);
      for (let j = 0; j < 2; j++) for (let i = 0; i < Math.floor((w - 8) / 4.6); i++) for (let k = 0; k < 3 + ((i + j) % 2); k++) { c.fillStyle = ['#7a4a2e', '#5b6770', '#8a3b2a', '#4a5d45', '#6b5a3a'][(i * 3 + k + j) % 5]; c.fillRect(x + 2.5 + i * 4.6 + k * .1, y + 3 + j * 5 - k * .35, 3.1, 1.6); }
      for (let i = 0; i < 3; i++) { const a = h01(o.seed, i) - .5; c.save(); c.translate(x + 4 + i * 5.5, y + h - 3); c.rotate(a); c.fillStyle = ['#6b3a2a', '#4a5860', '#7a6a3a'][i]; rr(c, -1.8, -.85, 3.6, 1.7, .4); c.fill(); c.restore(); }
      const T = performance.now() / 2600, cx = x + w - 5, cy = y + 4, ang = Math.sin(T + o.seed) * 1.1; c.fillStyle = '#d6a520'; rr(c, cx - 1.4, cy - 1, 2.8, 2, .3); c.fill(); c.strokeStyle = '#c49418'; c.lineWidth = .3; c.beginPath(); c.moveTo(cx, cy); c.lineTo(cx - Math.cos(ang) * 6, cy + Math.sin(ang) * 3 + 3); c.stroke(); dot(c, cx - Math.cos(ang) * 6, cy + Math.sin(ang) * 3 + 3, .7, '#3a3a3a');
      snowOn(c, s, o, x, y, w, h); },
    factory(c, s, o) { const { x, y, w, h } = o, bw = w * .62, bh = h * .55; shed(c, x + 1.5, y + 1, bw, bh, o.col || '#6e5a4a'); c.fillStyle = 'rgba(0,0,0,.18)'; for (let k = 1; k < 4; k++) c.fillRect(x + 1.5, y + 1 + k * bh / 4, bw, .25); snowOn(c, s, o, x + 1.5, y + 1, bw, bh);
      const cx = x + bw + 4, cy = y + 3; dot(c, cx, cy, 1.3, '#5a4a3e'); dot(c, cx, cy, .7, '#2a2420'); const t = performance.now() / 1000; for (let k = 0; k < 6; k++) { const ph = (t * .22 + k / 6) % 1; c.fillStyle = 'rgba(205,205,205,' + (.4 * (1 - ph)) + ')'; c.beginPath(); c.arc(cx - ph * 7, cy - ph * 3.5, .8 + ph * 2, 0, 7); c.fill(); }
      for (let k = 0; k < 3; k++) dot(c, x + w - 2.6, y + bh + 1.5 + k * 2.4, 1, '#8a8d92');
      c.fillStyle = '#3e4043'; c.fillRect(x + 1, y + bh + 1.6, w * .6, h - bh - 2.6); for (let i = 0; i < 4; i++) if (here(s, o.seed, i)) car(c, s, 'fc' + o.seed + i + s.day, x + 3 + i * 3.2, y + h - 3.2, -Math.PI / 2); },
    field(c, s, o) { const { x, y, w, h } = o; c.fillStyle = o.col || '#55663f'; c.fillRect(x + .5, y + .5, w - 1, h - 1); for (let k = 0; k < 40; k++) dot(c, x + 1 + h01(k, o.seed) * (w - 2), y + 1 + h01(o.seed, k) * (h - 2), .5 + h01(k, k) * .7, o.snow ? 'rgba(255,255,255,.5)' : 'rgba(80,110,60,.55)');
      for (let k = 0; k < 5; k++) { const tx = x + 2 + h01(k + 9, o.seed) * (w - 4), ty = y + 2 + h01(o.seed, k + 9) * (h - 4); dot(c, tx + .3, ty + .3, 1.4, 'rgba(0,0,0,.2)'); dot(c, tx, ty, 1.3, o.tree || '#3f6b3a'); } },
    trailers(c, s, o) { const { x, y, w, h } = o; c.fillStyle = o.col || '#8a8270'; c.fillRect(x + .5, y + .5, w - 1, h - 1); c.fillStyle = '#5c5850'; c.fillRect(x + w / 2 - 1.2, y + .5, 2.4, h - 1);
      for (let j = 0; j < 3; j++) for (const side of [-1, 1]) { const tx = x + w / 2 + side * 6.5, ty = y + 2.5 + j * 5.2; c.fillStyle = 'rgba(0,0,0,.25)'; c.fillRect(tx - 4.2, ty - 1.1, 8.6, 2.6); c.fillStyle = ['#e8e2d2', '#cfd8dc', '#d7c4a0', '#b0bec5'][(j * 2 + side + 3) % 4]; rr(c, tx - 4.3, ty - 1.3, 8.6, 2.6, .3); c.fill(); c.fillStyle = 'rgba(0,0,0,.15)'; c.fillRect(tx - 4.3, ty - .1, 8.6, .2); if (here(s, o.seed, j * 2 + side)) car(c, s, 'tp' + o.seed + j + side + s.day, tx, ty + 3, 0); }
      snowOn(c, s, o, x, y, w, h); },
    yard(c, s, o) { const { x, y, w, h } = o; c.fillStyle = o.col || '#6a6558'; c.fillRect(x + .5, y + .5, w - 1, h - 1); fence(c, x + 1, y + 1, w - 2, h - 2);   // штабели: доски, трубы, поддоны
      for (let i = 0; i < Math.floor((w - 4) / 5); i++) for (let j = 0; j < 2; j++) { const px = x + 2 + i * 5, py = y + 2.5 + j * 6, kind = (i + j + o.seed) % 3; if (kind === 0) for (let k = 0; k < 5; k++) { c.fillStyle = k % 2 ? '#c49a63' : '#b5895a'; c.fillRect(px, py + k * .4, 4, .36); } else if (kind === 1) for (let k = 0; k < 6; k++) dot(c, px + .4 + (k % 3) * 1.3, py + .5 + Math.floor(k / 3) * 1.2, .55, '#7f868c'); else { c.fillStyle = '#a07a4a'; c.fillRect(px, py, 3.8, 1.8); c.fillStyle = 'rgba(0,0,0,.2)'; for (let k = 0; k < 5; k++) c.fillRect(px + k * .8, py, .1, 1.8); } }
      if (here(s, o.seed, 5)) car(c, s, 'yd' + o.seed + s.day, x + w - 4, y + h - 4, Math.PI / 2, { body: /pickup/ }); snowOn(c, s, o, x, y, w, h); },
    church(c, s, o) { const { x, y, w, h } = o; c.fillStyle = '#7d8a6a'; c.fillRect(x + .5, y + .5, w - 1, h - 1); shed(c, x + w / 2 - 4, y + 2, 8, 10, '#d8d2c2'); c.fillStyle = '#7a4434'; c.beginPath(); c.moveTo(x + w / 2 - 4, y + 2); c.lineTo(x + w / 2, y + 7); c.lineTo(x + w / 2 + 4, y + 2); c.fill(); c.fillStyle = '#e8e2d2'; c.fillRect(x + w / 2 - .15, y + 12, .3, 2); c.fillRect(x + w / 2 - .7, y + 12.6, 1.4, .3);
      c.fillStyle = '#3e4043'; c.fillRect(x + 1, y + h - 4.5, w - 2, 3.5); for (let i = 0; i < 6; i++) if (here(s, o.seed, i) || (s.day % 7 === 6 && s.min % 1440 > 540 && s.min % 1440 < 780)) car(c, s, 'ch' + o.seed + i + s.day, x + 2.5 + i * 3.4, y + h - 2.8, Math.PI / 2); snowOn(c, s, o, x, y, w, h); },
    diner(c, s, o) { const { x, y, w, h } = o; c.fillStyle = '#4b4d4b'; c.fillRect(x + .5, y + .5, w - 1, h - 1); shed(c, x + 2, y + 2, 13, 6, '#cfd4d8'); c.fillStyle = o.accent || '#c62828'; c.fillRect(x + 2, y + 7.4, 13, .6); c.fillStyle = '#fff'; c.font = '800 .9px system-ui'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(o.sign || 'DINER', x + 8.5, y + 5); snowOn(c, s, o, x + 2, y + 2, 13, 6);
      for (let i = 0; i < 5; i++) if (here(s, o.seed, i)) car(c, s, 'dn' + o.seed + i + s.day, x + 3 + i * 3.4, y + h - 3.5, -Math.PI / 2); }
  };
  // бетонная площадка: швы плит и пятна масла поверх асфальта
  M.slab = (c, x, y, w, h, seed) => { c.strokeStyle = 'rgba(0,0,0,.12)'; c.lineWidth = .05; c.beginPath(); for (let xx = x + 4; xx < x + w; xx += 4) { c.moveTo(xx, y); c.lineTo(xx, y + h); } for (let yy = y + 4; yy < y + h; yy += 4) { c.moveTo(x, yy); c.lineTo(x + w, yy); } c.stroke(); for (let k = 0; k < Math.round(w * h / 40); k++) { c.fillStyle = 'rgba(20,16,10,' + (.12 + h01(k, seed) * .15) + ')'; c.beginPath(); c.ellipse(x + h01(seed, k) * w, y + h01(k + 3, seed) * h, .4 + h01(k, k) * 1.2, .3 + h01(k + 1, k) * .6, k, 0, 7); c.fill(); } };
  M.truck = (c, x, y, ang, col, len) => { c.save(); c.translate(x, y); c.rotate(ang); const L = len || 9; c.fillStyle = 'rgba(0,0,0,.3)'; c.fillRect(-L / 2 + .3, -1.05, L, 2.4); c.fillStyle = '#e4e0d6'; rr(c, -L / 2, -1.2, L - 2.6, 2.4, .15); c.fill(); c.fillStyle = 'rgba(0,0,0,.12)'; for (let k = -L / 2 + 1; k < L / 2 - 3; k += 1.2) c.fillRect(k, -1.2, .06, 2.4); c.fillStyle = col || '#c62828'; rr(c, L / 2 - 2.4, -1.1, 2.4, 2.2, .35); c.fill(); c.fillStyle = 'rgba(40,60,80,.7)'; c.fillRect(L / 2 - .7, -.9, .4, 1.8); c.restore(); };
  M.lot = (c, s, o) => { if (o.seed == null) o.seed = (o.x * 31 + o.y * 17) | 0; (L[o.k] || L.field)(c, s, o); };
})(globalThis.WW);
// ---------- очередь клиентов в кармане, а не в полосе (если карта задаёт карман) ----------
(function (WW) {
  const M = WW.M614, TR = WW.TR;
  const baseQ = TR.animQ; TR.animQ = function (s) { const d = M.def(); if (!d || !d.queue) return baseQ.apply(this, arguments); (s.street || []).forEach((q, i) => { const p = d.queue(i); q.px = p[0]; q.py = p[1]; q.qa = p[2]; }); const st = s.street; s.street = []; try { baseQ.apply(this, arguments); } finally { s.street = st; } };
})(globalThis.WW);
