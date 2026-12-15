// WRENCHWORLD v6.1 — время: смены, переработка, ночная работа, усталость; ночь не прыгает, а идёт (проматывается ускорением);
// сумерки и рассвет на карте, птицы с первыми лучами.
(function (WW) {
  'use strict';
  const U = WW.U, G = WW.G, D = WW.D;
  const TM = WW.TM = {}, S = () => WW.S, P = () => WW.P;
  const DAWN = 1860;   // 07:00 следующего дня в минутах текущих суток
  // смены: начало и конец в минутах (после 1440 — уже следующие сутки). Часы после 19:00 и до 07:00 — ночные, наёмным ×2.
  TM.SHIFTS = { day: { n: 'Дневная 07–19', a: 420, b: 1140 }, early: { n: 'Ранняя 07–15', a: 420, b: 900 }, late: { n: 'Вечерняя 11–23', a: 660, b: 1380 }, night: { n: 'Ночная 19–07', a: 1140, b: 1860 } };
  TM.OT = [0, 2, 4];
  TM.span = p => { const sh = TM.SHIFTS[p.shift || 'day'] || TM.SHIFTS.day; return [sh.a, Math.min(DAWN, sh.b + (p.ot || 0) * 60)]; };
  TM.on = (p, m) => { const [a, b] = TM.span(p); return m >= a && m < b; };
  TM.nightPay = (p, m) => !p.owner && (m >= 1140 || m < 420);
  TM.workers = () => S().pawns.filter(p => (p.shift && p.shift !== 'day' && p.shift !== 'early') || p.ot);
  // присутствие: вне смены человек дома; пришёл на смену — свежий, если отдыхал 8 часов
  TM.presence = function (dt) {
    const s = S(), m = s.min, gate = D.MAP.spots.gate;
    for (const p of s.pawns) {
      if (p.state === 'absent' || p.state === 'away') continue;
      const on = TM.on(p, m);
      if (p.state === 'work' && !on && !P().pushing(p) && !(p.task && p.task.type === 'ride')) { P().drop(p); p.path = null; p.carry = 0; p.state = 'off'; p.offAt = TM.abs(); }
      else if (p.state === 'off' && on) { p.state = 'work'; if (p.arriveAt <= m || p.shift === 'night') p.arriveAt = 0; p.x = gate[0]; p.y = gate[1]; p.task = null; p.path = null; if (TM.abs() - (p.offAt || -1e9) >= 480) p.hours = 0; }
      if (p.state === 'work' && !p.arriveAt && TM.nightPay(p, m)) p.owed = (p.owed || 0) + p.wage * 2 * dt / 60;
    }
  };
  TM.trafficFactor = min => {
    const t = min % 1440;
    if (t < 360 || t >= 1320) return .25;
    if ((t >= 420 && t < 540) || (t >= 960 && t < 1140)) return 1.75;
    if (t < 420 || t >= 1140) return .65;
    return 1;
  };
  TM.abs = () => S().day * 1440 + S().min;
  // утро: кто не на дневной смене — дома
  const baseStartDay = P().startDay; P().startDay = function () { baseStartDay.apply(this, arguments); const s = S(); for (const p of s.pawns) if (p.state === 'work' && !P().pushing(p) && !TM.on(p, s.min)) { p.state = 'off'; p.arriveAt = 0; p.offAt = TM.abs() - 600; } };
  // ночь: после итогов дня часы не прыгают, а идут до 07:00. Если никто не работает — ночь пролетает за секунды.
  // v6.6.1: ночью время идёт ровно так же, как днём (с выбранной скоростью). Быстро — только по кнопке «⏩ утро» (×32 до утра, потом снова ×1)
  // или с галочкой «автопропуск ночи», когда в гараже никто не работает
  TM.nightSpeed = sp => { const s = S(); if (s.nightSkip) return 32; if (s.set && s.set.nightAuto && !s.pawns.some(p => (p.state === 'work' || p.state === 'off') && TM.on(p, s.min))) return 32; return sp; };
  TM.dayHours = p => { const [a, b] = TM.span(p); return Math.max(0, Math.min(b, 1140) - Math.max(a, 420)) / 60 * 10 / 12; };
  const baseNext = G.nextDay; G.nextDay = function () {
    const s = S(); if (s.phase !== 'summary') return baseNext.apply(this, arguments);
    s.phase = 'night'; s.night = { birds: false }; s.nightSkip = false; s.min = Math.max(s.min, 1140); WW.emit('night');
  };
  TM.dawn = function () { const s = S(); s.night = null; if (s.nightSkip && WW.UI && WW.UI.setSpeed) WW.UI.setSpeed(1); s.nightSkip = false; G.startDay(false); WW.emit('save'); };
  TM.skip = () => { S().nightSkip = true; if (WW.UI && WW.UI.setSpeed) WW.UI.setSpeed(32); };
  // в ночь работают только ночная смена и переработка: ставим их на места
  WW.on('night', () => TM.presence(0));
  const baseTick = WW.P.tick; WW.P.tick = function (dt) { const s = S(); if (s.phase === 'night' || s.phase === 'day') TM.presence(dt); return baseTick.apply(this, arguments); };
  // птицы: на рассвете один раз
  const baseStep2 = G.step; G.step = function (dt) { const r = baseStep2.apply(this, arguments), s = S(); if (s && s.phase === 'night' && s.night && !s.night.birds && s.min >= 1440 + 345) { s.night.birds = true; WW.emit('dawn'); } return r; };
  // сумерки, ночь, рассвет: цвет поверх карты по времени суток (0..1440)
  TM.tint = function (min) {
    const t = ((min % 1440) + 1440) % 1440, K = (a, b, x) => U.clamp((x - a) / (b - a), 0, 1);
    if (t >= 1050 && t < 1140) return [255, 140, 60, .1 * K(1050, 1140, t)];                       // золотой час
    if (t >= 1140 && t < 1230) { const k = K(1140, 1230, t); return [U.lerp(255, 18, k) | 0, U.lerp(120, 26, k) | 0, U.lerp(70, 60, k) | 0, .1 + .42 * k]; }  // закат → ночь
    if (t >= 1230 || t < 330) return [18, 26, 60, .52];                                               // ночь
    if (t >= 330 && t < 420) { const k = K(330, 420, t); return [U.lerp(18, 255, k) | 0, U.lerp(26, 170, k) | 0, U.lerp(60, 150, k) | 0, .52 - .44 * k]; } // рассвет
    if (t >= 420 && t < 470) return [255, 200, 150, .08 * (1 - K(420, 470, t))];
    return null;
  };
  TM.tintOf = () => { const s = S(); return s ? TM.tint(s.min) : null; };
  TM.isNight = min => { const t = ((min % 1440) + 1440) % 1440; return t >= 1170 || t < 360; };
  // птицы: синтезированное чириканье с первыми лучами
  TM.birds = function () {
    const A = WW.A; if (!A || !A.on || !A.ctx) return; const c = A.ctx(); if (!c) return; const out = A.master ? A.master() : c.destination, t0 = c.currentTime + .05;
    for (let b = 0; b < 3; b++) { const base = 2600 + b * 700 + Math.random() * 400; let t = t0 + b * .9 + Math.random() * .4;
      for (let k = 0; k < 5 + (Math.random() * 4 | 0); k++) { const o = c.createOscillator(), g = c.createGain(); o.type = 'sine'; o.frequency.setValueAtTime(base, t); o.frequency.exponentialRampToValueAtTime(base * (1.3 + Math.random() * .5), t + .06); o.frequency.exponentialRampToValueAtTime(base * .9, t + .11);
        g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.06, t + .015); g.gain.exponentialRampToValueAtTime(.001, t + .12); o.connect(g); g.connect(out); o.start(t); o.stop(t + .14); t += .13 + Math.random() * .12; } }
  };
})(globalThis.WW);
