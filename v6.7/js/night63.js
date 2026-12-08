// WRENCHWORLD v6.3 — ночь и звуки суток.
// Темнота — отдельный слой: в освещённых местах (наши здания изнутри, фонари, окна домов, фары) её просто нет, на границе света — мягкий переход.
// Гирлянды и неон загораются, как только начинает темнеть. Утро: птицы ровно, без ускорения, иногда петух, одна из 30 подписей.
// Вечер: чаще сверчки, иногда филин «ух-ух», одна из 30 подписей.
(function (WW) {
  'use strict';
  const U = WW.U, R = WW.R, N = WW.N, TM = WW.TM, G = WW.G;
  if (!TM) return;
  // свет включают с первыми сумерками и гасят, когда уже совсем светло
  TM.lit = min => { const t = ((min % 1440) + 1440) % 1440; return t >= 1125 || t < 400; };

  // ---------- подписи ----------
  TM.MORNING = [
    '🐦 Рассвет. Птицы проснулись раньше механиков.',
    '🌅 Утро. Солнце встало, кофе ещё нет.',
    '🐓 Где-то за путями заорал петух. Пора открывать ворота.',
    '🌅 Новый день: клиенты уже прогревают свои ведра.',
    '☕ Утро. Первая кружка кофе — святое, вторая — уже работа.',
    '🌤 Рассвет над промзоной. Даже ржавчина сегодня блестит.',
    '🐦 Воробьи делят крошки у гаража. Механики делят ключи на 10.',
    '🌅 Утро. Кто вчера не убрал инструмент — сегодня его ищет.',
    '🚛 С утра по улице пошли грузовики. Значит, город проснулся.',
    '🌄 Новый день, новые стуки в подвеске.',
    '🐦 Птицы поют, компрессор подпевает.',
    '🌅 Утро. Подъёмник скрипит, как будто тоже не выспался.',
    '☀️ Светает. Ночной сторож сдаёт смену коту.',
    '🐓 Петух соседа опять опередил будильник.',
    '🌤 Утро. Роса на капотах, лужи масла на месте.',
    '🌅 Рассвет. Ворота открыты, радио включено.',
    '🐦 Синица села на зеркало чужой машины и долго себя разглядывала.',
    '☕ Утро. Кофеварка в приёмке зашипела раньше всех.',
    '🌄 Солнце встало. Пора узнать, что сломалось за ночь.',
    '🌅 Утро в промзоне: туман, гудок, запах солярки.',
    '🐦 Птицы проснулись. Значит, и тебе пора.',
    '🌤 Новый день. Вчерашние обещания клиентам сегодня надо выполнять.',
    '🚂 Утренний товарняк ещё не прошёл, а птицы уже орут.',
    '🌅 Утро. Газета на крыльце, счёт за свет в почтовом ящике.',
    '☀️ Рассвет. Механики ещё в пути, а работа уже ждёт.',
    '🐓 Кукареку! Даже петух знает, что сегодня будет много работы.',
    '🌄 Утро. Ни одной машины на эвакуаторе — пока.',
    '🐦 С крыши цеха слетела стая голубей. Подъезжает первый клиент?',
    '🌤 Новый день, свежий воздух, старые карбюраторы.',
    '🌅 Утро. Сегодня всё заведётся с первого раза. Наверное.'
  ];
  TM.EVENING = [
    '🌇 Вечер. Солнце садится за промзону.',
    '🦗 Сверчки начали свою смену. Им переработку не платят.',
    '🦉 Где-то на станции ухнул филин.',
    '🌆 Вечереет. Фонари загораются один за другим.',
    '🌇 Закат красит ржавые крыши в золото.',
    '🦗 Стрекочут сверчки. Значит, рабочий день почти всё.',
    '🌆 Вечер. Соседи загоняют машины к домам.',
    '💡 Сумерки. Гирлянда над приёмкой вспыхнула.',
    '🌇 Вечер. Последний клиент торопится забрать машину.',
    '🦉 Филин сел на старый светофор у путей.',
    '🌆 Темнеет. В окнах домов зажигается свет.',
    '🦗 Сверчки под сараем вовсю. Кто-то из механиков подпевает.',
    '🌇 Солнце садится. Пора считать, сколько заработали.',
    '🌆 Вечер. Пахнет ужином из соседних домов и маслом из цеха.',
    '💡 Сумерки. Неон мигает, мотыльки летят.',
    '🌇 Вечер. Улица пустеет, только товарняк гудит вдалеке.',
    '🦗 Сверчки. Тишина. Немного стука из второго бокса.',
    '🌆 Вечереет. Ключи моют, верстаки протирают.',
    '🦉 Ух-ух. Филин тоже вышел на ночную смену.',
    '🌇 Закат. Самое время закрыть ворота и выдохнуть.',
    '🌆 Вечер. Собака соседа облаивает каждый проезжающий пикап.',
    '💡 Зажглись фонари у ворот. Двор стал уютнее.',
    '🌇 Вечер. Кто-то во дворе ещё пытается завести чужую машину.',
    '🦗 Сверчки трещат так, будто тоже меряют зазоры клапанов.',
    '🌆 Сумерки. Механики спорят, кто сегодня больше накосячил.',
    '🌇 Закат над рельсами. Красиво, хоть открытку печатай.',
    '🦉 На станции ухает филин. Говорят, он там с семидесятых.',
    '🌆 Вечер. Касса закрыта, кофе остыл, день прожит.',
    '💡 Гирлянды горят, радио тихо играет кантри.',
    '🌇 Вечер. Завтра будет новый день и новые поломки.'
  ];

  // ---------- звуки ----------
  const ac = () => { const A = WW.A; if (!A || !A.on || !A.ctx) return null; const c = A.ctx(); if (!c) return null; return { c, out: A.master ? A.master() : c.destination }; };
  TM.birds = function () {   // ровное пение: у каждой птицы свой темп, фразы не учащаются; к концу — тише, а не быстрее
    const a = ac(); if (!a) return; const { c, out } = a, t0 = c.currentTime + .05, dur = 6;
    for (let b = 0; b < 4; b++) {
      const base = 2400 + b * 650 + Math.random() * 300, gap = .55 + b * .18 + Math.random() * .15; let t = t0 + b * .35;
      while (t < t0 + dur) {
        const vol = .045 * (1 - (t - t0) / dur * .7);
        for (let k = 0; k < 3; k++) { const o = c.createOscillator(), g = c.createGain(), tt = t + k * .11; o.type = 'sine'; o.frequency.setValueAtTime(base, tt); o.frequency.exponentialRampToValueAtTime(base * 1.35, tt + .05); o.frequency.exponentialRampToValueAtTime(base * .95, tt + .09);
          g.gain.setValueAtTime(0, tt); g.gain.linearRampToValueAtTime(vol, tt + .012); g.gain.exponentialRampToValueAtTime(.0008, tt + .1); o.connect(g); g.connect(out); o.start(tt); o.stop(tt + .11); }
        t += gap;
      }
    }
  };
  TM.rooster = function () {   // «ку-ка-ре-ку»: четыре слога, хриплый тембр
    const a = ac(); if (!a) return; const { c, out } = a; let t = c.currentTime + .1;
    const syl = [[620, 700, .13], [700, 760, .12], [760, 900, .16], [900, 600, .6]];
    for (const [f0, f1, d] of syl) {
      const o = c.createOscillator(), o2 = c.createOscillator(), g = c.createGain(), bp = c.createBiquadFilter(); o.type = 'sawtooth'; o2.type = 'square';
      o.frequency.setValueAtTime(f0, t); o.frequency.linearRampToValueAtTime(f1, t + d); o2.frequency.setValueAtTime(f0 * 1.01, t); o2.frequency.linearRampToValueAtTime(f1 * 1.01, t + d);
      bp.type = 'bandpass'; bp.frequency.value = 1500; bp.Q.value = 1.4; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.07, t + .03); g.gain.setValueAtTime(.07, t + d - .05); g.gain.linearRampToValueAtTime(0, t + d);
      o.connect(bp); o2.connect(bp); bp.connect(g); g.connect(out); o.start(t); o2.start(t); o.stop(t + d + .02); o2.stop(t + d + .02); t += d + .05;
    }
  };
  TM.owl = function () {   // «ух… ух-ух»
    const a = ac(); if (!a) return; const { c, out } = a; let t = c.currentTime + .1;
    for (const [d, gap] of [[.45, .55], [.22, .12], [.5, 0]]) {
      const o = c.createOscillator(), g = c.createGain(); o.type = 'sine'; o.frequency.setValueAtTime(390, t); o.frequency.linearRampToValueAtTime(340, t + d);
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.09, t + .06); g.gain.linearRampToValueAtTime(0, t + d); o.connect(g); g.connect(out); o.start(t); o.stop(t + d + .02); t += d + gap;
    }
  };
  TM.crickets = function () {   // стрекот: пачки коротких высоких импульсов, ровно, секунд шесть
    const a = ac(); if (!a) return; const { c, out } = a, t0 = c.currentTime + .05;
    for (let b = 0; b < 2; b++) { const f = 4300 + b * 450; for (let t = t0 + b * .21; t < t0 + 6; t += .62 + b * .07) for (let k = 0; k < 3; k++) {
      const tt = t + k * .045, o = c.createOscillator(), g = c.createGain(); o.type = 'sine'; o.frequency.value = f; g.gain.setValueAtTime(0, tt); g.gain.linearRampToValueAtTime(.025 * (1 - (t - t0) / 8), tt + .005); g.gain.linearRampToValueAtTime(0, tt + .03); o.connect(g); g.connect(out); o.start(tt); o.stop(tt + .035); } }
  };

  // ---------- события утра и вечера ----------
  const toast = (t) => { if (G.toast) G.toast(t, 'info'); };
  WW.on('dawn', () => { TM.birds(); if (Math.random() < .3) setTimeout(TM.rooster, 2200); toast(U.pick(TM.MORNING)); });
  WW.on('dusk', () => { if (Math.random() < .3) TM.owl(); else TM.crickets(); toast(U.pick(TM.EVENING)); });
  const baseStep = G.step; G.step = function () {
    const s = WW.S, m0 = s && s.min, r = baseStep.apply(this, arguments);
    if (s && s.phase === 'day' && m0 < 1110 && s.min >= 1110 && s.duskDay !== s.day) { s.duskDay = s.day; WW.emit('dusk'); }
    return r;
  };

  // ---------- слой темноты со светом ----------
  if (!R) return;
  let nc = null, nx = null, cacheKey = '', rooms = [];
  function litRooms(S) {   // крыши наших участков, склеенные по строкам: внутри зданий горит свет
    const m = S.map, key = m.ver + ':' + (m.plots ? m.plots.own.join(',') : ''); if (key === cacheKey) return rooms; cacheKey = key; rooms = [];
    const Wd = N.W, own = (x, y) => !m.plots || N.owns(N.plotOf(x, y, m), m), rows = {};
    for (const k in m.roof) { const i = +k, x = i % Wd, y = Math.floor(i / Wd); if (!own(x, y)) continue; (rows[y] = rows[y] || []).push(x); }
    for (const y in rows) { const xs = rows[y].sort((a, b) => a - b); let a = xs[0], p = xs[0]; for (let k = 1; k <= xs.length; k++) { if (k < xs.length && xs[k] === p + 1) { p = xs[k]; continue; } rooms.push([a, +y, p + 1, +y + 1]); if (k < xs.length) { a = p = xs[k]; } } }
    return rooms;
  }
  function glow(ctx, x, y, rad, a) { const g = ctx.createRadialGradient(x, y, 0, x, y, rad); g.addColorStop(0, 'rgba(0,0,0,' + a + ')'); g.addColorStop(.55, 'rgba(0,0,0,' + a * .7 + ')'); g.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = g; ctx.fillRect(x - rad, y - rad, rad * 2, rad * 2); }
  R.nightLayer = function (c, S, W, H) {
    const t = TM.tintOf(); if (!t || t[3] < .03) return;
    if (!nc || nc.width !== Math.ceil(W) || nc.height !== Math.ceil(H)) { nc = document.createElement('canvas'); nc.width = Math.ceil(W); nc.height = Math.ceil(H); nx = nc.getContext('2d'); }
    const ctx = nx, sc = (x, y) => R.toScreen(x, y), z = sc(1, 0)[0] - sc(0, 0)[0], dark = t[3] > .2;
    ctx.globalCompositeOperation = 'source-over'; ctx.filter = 'none'; ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = `rgba(${t[0]},${t[1]},${t[2]},${t[3]})`; ctx.fillRect(0, 0, W, H);
    if (TM.lit(S.min)) {
      ctx.globalCompositeOperation = 'destination-out';
      // внутри наших зданий светло как днём, к стенам — мягкий переход
      ctx.filter = 'blur(' + Math.max(2, z * .7).toFixed(1) + 'px)'; ctx.fillStyle = '#000';
      for (const q of litRooms(S)) { const a = sc(q[0] - .25, q[1] - .25), b = sc(q[2] + .25, q[3] + .25); if (b[0] < 0 || a[0] > W || b[1] < 0 || a[1] > H) continue; ctx.fillRect(a[0], a[1], b[0] - a[0], b[1] - a[1]); }
      ctx.filter = 'none';
      // фонари: наши, уличные вдоль тротуара, у переезда
      for (const o of N.objs('lamp')) { const p = sc(o.x, o.y); glow(ctx, p[0], p[1], 7.5 * z, 1); }
      if (S.map.plots) { const y0 = N.STREET + (N.SW || 4); for (let x = 4; x < N.W; x += 12) { const p = sc(x, y0 - .55); glow(ctx, p[0], p[1], 5 * z, .85); } }
      // окна домов и фары
      if (S.map.plots && R.houseLayout && WW.HS) for (let i = 0; i < WW.HS.count(); i++) { const L = R.houseLayout(i); for (const wx of [L.hx + 1.1, L.hx + L.hw - 1.2]) { const p = sc(wx, L.hy); glow(ctx, p[0], p[1], 2.4 * z, .55); } }
      const cars = (R.streetLights ? R.streetLights() : []).map(a => [a.x, a.y, Math.PI]).concat((R.nb63 ? Object.values(R.nb63) : []).filter(n => n.cx != null).map(n => [n.cx, n.cy, n.ca]), S.veh.map(v => [v.x, v.y, v.ang]), Object.values(S.cars).filter(x => x.lot && x.mv && !x.mv.tow).map(x => [x.x, x.y, x.ang]));
      for (const [x, y, a] of cars) { const f = [Math.cos(a), Math.sin(a)], p = sc(x + f[0] * 5, y + f[1] * 5); glow(ctx, p[0], p[1], 3.8 * z, .7); }
      if (dark) for (const o of N.objs('lights').concat(N.objs('neon'))) { const p = sc(o.x, o.y); glow(ctx, p[0], p[1], 3 * z, .6); }
    }
    ctx.globalCompositeOperation = 'source-over';
    c.drawImage(nc, 0, 0, W, H);
    // тёплый ореол у фонарей
    if (TM.lit(S.min) && dark) { c.save(); c.globalCompositeOperation = 'lighter'; for (const o of N.objs('lamp')) { const p = sc(o.x, o.y), g = c.createRadialGradient(p[0], p[1], 0, p[0], p[1], 4 * z); g.addColorStop(0, 'rgba(255,200,110,.16)'); g.addColorStop(1, 'rgba(255,200,110,0)'); c.fillStyle = g; c.fillRect(p[0] - 4 * z, p[1] - 4 * z, 8 * z, 8 * z); } c.restore(); }
  };
})(globalThis.WW);
