// WRENCHWORLD v6.2 — железная дорога: рисование рельсов, поезда, переезда с шлагбаумом и кнопка сноса.
(function (WW) {
  'use strict';
  const U = WW.U, D = WW.D, G = WW.G, N = WW.N, R = WW.R, UI = WW.UI, RL = WW.RL, A = UI.act, V = UI.views, h = U.esc;
  const S = () => WW.S, rail = RL.rail;
  const tip = t => ' data-tip="' + h(t) + '"';
  const btn = (label, a, data, cls, dis) => `<button class="btn ${cls || ''}" data-a="${a}" ${Object.entries(data || {}).map(([k, v]) => `data-${k}="${h(v)}"`).join(' ')} ${dis ? 'disabled' + tip(dis === true ? '' : dis) : ''}>${label}</button>`;
  // переезд на карте: асфальт, рельсы поверх, доски
  R.DEC2 = R.DEC2 || {};
  R.DEC2.crossing = function (c, o) {
    const w = 4, hh = 3;
    c.fillStyle = '#3E4043'; c.fillRect(-w / 2, -hh / 2, w, hh);
    c.fillStyle = '#5a4a3a'; for (let i = 0; i < 8; i++) c.fillRect(-w / 2 + .1 + i * .5, -hh / 2 + .3, .36, hh - .6);
    c.fillStyle = '#a3a8ae'; c.fillRect(-w / 2, -hh / 2 + .55, w, .16); c.fillRect(-w / 2, hh / 2 - .71, w, .16);
    c.strokeStyle = 'rgba(232,211,106,.7)'; c.lineWidth = .08; c.setLineDash([.5, .4]); c.beginPath(); c.moveTo(0, -hh / 2); c.lineTo(0, -hh / 2 + .3); c.moveTo(0, hh / 2 - .3); c.lineTo(0, hh / 2); c.stroke(); c.setLineDash([]);
  };
  // ---------- рисование ----------
  const wagCol = ['#7a4a2e', '#5b6770', '#8a3b2a', '#4a5d45', '#6b5a3a'];
  R.drawRail = function (c, S0) {
    const m = S0.map, rl = m.rail; if (!rl || !rl.on) return;
    const Wd = N.W, y0 = rl.y, h = rl.h;
    c.fillStyle = '#6b6559'; c.fillRect(-40, y0, Wd + 80, h);
    c.fillStyle = 'rgba(0,0,0,.18)'; for (let x = -40; x < Wd + 40; x += 1.4) c.fillRect(x, y0 + .15, .5, h - .3);
    c.fillStyle = '#5a4332'; for (let x = -40; x < Wd + 40; x += .9) c.fillRect(x, y0 + .3, .3, h - .6);
    c.fillStyle = '#a3a8ae'; c.fillRect(-40, y0 + .55, Wd + 80, .16); c.fillRect(-40, y0 + h - .71, Wd + 80, .16);
    c.fillStyle = 'rgba(0,0,0,.25)'; c.fillRect(-40, y0 - .1, Wd + 80, .1); c.fillRect(-40, y0 + h, Wd + 80, .1);
  };
  const tailLampX = b => (b.dir < 0 ? b.hi : b.lo) + b.dir * .3;
  // v6.9.1: ночная светотехника поезда. Точки для слоя темноты: [x, y, радиус, сила]
  R.trainLights = function (S0) {
    const b = RL.body(); if (!b || !rail() || !WW.TM || !WW.TM.lit(S0.min)) return [];
    const rl = S0.map.rail, cy = rl.y + rl.h / 2, d = b.dir, f = b.front;
    return [[f + d * 4, cy, 5, .95], [f + d * 10, cy, 6.5, .8], [f + d * 17, cy, 6, .55], [f - d * 2, cy, 1.8, .7], [tailLampX(b), cy, 1.6, .6]];
  };
  // поверх ночной темноты, в координатах экрана: луч прожектора, сами прожектора, окно кабины, хвостовые огни
  R.trainGlowTop = function (c, S0, sc, z) {
    const b = RL.body(); if (!b || !rail() || !WW.TM || !WW.TM.lit(S0.min)) return;
    const rl = S0.map.rail, cy = rl.y + rl.h / 2, d = b.dir, f = b.front, P = (x, y) => sc(x, y);
    c.save(); c.globalCompositeOperation = 'lighter';
    const a = P(f, cy), e = P(f + d * 20, cy), g = c.createLinearGradient(a[0], 0, e[0], 0); g.addColorStop(0, 'rgba(255,236,190,.5)'); g.addColorStop(1, 'rgba(255,236,190,0)');
    const p1 = P(f, cy - .8), p2 = P(f + d * 20, cy - 3.2), p3 = P(f + d * 20, cy + 3.2), p4 = P(f, cy + .8);
    c.fillStyle = g; c.beginPath(); c.moveTo(p1[0], p1[1]); c.lineTo(p2[0], p2[1]); c.lineTo(p3[0], p3[1]); c.lineTo(p4[0], p4[1]); c.closePath(); c.fill();
    const dot = (x, y, r, col, halo) => { const p = P(x, y), h = c.createRadialGradient(p[0], p[1], 0, p[0], p[1], halo * z); h.addColorStop(0, col); h.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = h; c.beginPath(); c.arc(p[0], p[1], halo * z, 0, 7); c.fill(); c.fillStyle = col; c.beginPath(); c.arc(p[0], p[1], r * z, 0, 7); c.fill(); };
    for (const yy of [cy - .75, cy + .75]) dot(f - d * .15, yy, .28, 'rgba(255,248,220,1)', 1.4);   // прожектора
    { const w0 = P(d < 0 ? f + 1.2 : f - 2.6, cy - .8), w1 = P(d < 0 ? f + 2.6 : f - 1.2, cy + .8); c.fillStyle = 'rgba(255,200,120,.55)'; c.fillRect(w0[0], w0[1], w1[0] - w0[0], w1[1] - w0[1]); }   // окно кабины
    for (const yy of [cy - .85, cy + .85]) dot(tailLampX(b), yy, .2, 'rgba(255,40,25,1)', .9);   // хвост
    c.restore();
  };
  R.drawTrain = function (c, S0) {
    const b = RL.body(); if (!b || !rail()) return;
    const tr = S0.train, rl = S0.map.rail, cy = rl.y + rl.h / 2, dir = tr.dir, Wd = N.W;
    const part = (x0, w, col, loco) => {   // x0 — край ближе к голове
      const lx = dir < 0 ? x0 : x0 - w; if (lx > Wd + 4 || lx + w < -4) return;
      c.fillStyle = 'rgba(0,0,0,.3)'; c.fillRect(lx + .1, cy - 1.0, w, 2.2);
      c.fillStyle = col; c.fillRect(lx, cy - 1.15, w, 2.3);
      c.fillStyle = 'rgba(255,255,255,.12)'; c.fillRect(lx, cy - 1.15, w, .35);
      c.fillStyle = 'rgba(0,0,0,.28)'; c.fillRect(lx + .25, cy - .55, w - .5, .08); c.fillRect(lx + .25, cy + .45, w - .5, .08);
      if (loco) { c.fillStyle = '#d6b53a'; c.fillRect(dir < 0 ? lx : lx + w - .5, cy - 1.15, .5, 2.3); c.fillStyle = '#cfe3f7'; c.fillRect(dir < 0 ? lx + 1.2 : lx + w - 2.6, cy - .8, 1.4, 1.6); c.fillStyle = 'rgba(255,255,255,.1)'; c.fillRect(lx + 4, cy - .7, w - 8, 1.4); }
    };
    let x = b.front; const step = dir < 0 ? 1 : -1;
    part(x, RL.locomotiveLength, '#2f4a6b', true);
    x += step * (RL.locomotiveLength + RL.couplerGap);
    for (let i = 0, n = RL.wagonCount(); i < n; i++) {
      part(x, RL.wagonLength, wagCol[(i * 7 + 3) % wagCol.length], false);
      x += step * (RL.wagonLength + RL.couplerGap);
    }

  };
  // шлагбаум и огни на переезде
  R.drawCrossingGear = function (c, S0, T) {
    if (!rail()) return;
    for (const o of RL.crossings()) {
      const q = N.rect(o), closed = RL.closedAt(o.x), blink = closed && Math.floor(T * 2) % 2 === 0;
      for (const yy of [q[1] - .35, q[3] + .35]) {
        c.fillStyle = '#2a2a2a'; c.fillRect(q[0] - .3, yy - .25, .5, .5); c.fillRect(q[2] - .2, yy - .25, .5, .5);
        c.fillStyle = blink ? '#ff3b30' : '#5a1a16'; c.beginPath(); c.arc(q[0] - .05, yy, .17, 0, 7); c.fill(); c.fillStyle = blink ? '#5a1a16' : (closed ? '#ff3b30' : '#5a1a16'); c.beginPath(); c.arc(q[2] + .05, yy, .17, 0, 7); c.fill();
        if (closed) { for (let i = 0; i < 8; i++) { c.fillStyle = i % 2 ? '#f4f4f4' : '#d63a2e'; c.fillRect(q[0] + .2 + i * (q[2] - q[0] - .4) / 8, yy - .08, (q[2] - q[0] - .4) / 8, .16); } }
        else { c.fillStyle = '#f4f4f4'; c.fillRect(q[0] - .1, yy - .08, .6, .16); c.fillRect(q[2] - .5, yy - .08, .6, .16); }
      }
    }
  };
  const baseAW = R.afterWorld; R.afterWorld = function (c, S0) {
    if (S0.map && S0.map.rail) R.drawRail(c, S0);
    if (baseAW) baseAW.apply(this, arguments);
    if (S0.map && S0.map.rail) { R.drawTrain(c, S0); R.drawCrossingGear(c, S0, performance.now() / 1000); }
  };

  // ---------- интерфейс: снос дороги ----------
  const baseBuild = V.build; V.build = function () {
    const m = WW.S.map; let s = '';
    if (m.rail) {
      const cr = RL.crossings().length;
      s += `<div class="card" style="margin:4px 0 10px;padding:8px 10px"><b>🚂 Железная дорога</b> <span class="sm mut">${m.rail.on ? 'Идёт по средним участкам. Поверх неё нельзя строить, и ехать через неё нельзя, кроме переезда ($5 000, раздел «Дороги и здание»). Товарняки идут 0–3 раза в день по 30–60 минут, перекрывают переезд, гудят и шумят на механиков. Сейчас переездов: ' + cr + '.' : 'Дорогу убрали: поездов и шума больше нет, земля свободна.'}</span>`;
      if (m.rail.on) s += `<div class="row" style="margin-top:6px">${btn('Убрать железную дорогу — ' + U.money(N.RAIL_COST), 'railRemove', {}, 'sm red', WW.S.money < N.RAIL_COST)}<span class="sm mut">Убирает рельсы, поезда и шум насовсем. Назад не вернуть.</span></div>`;
      s += '</div>';
    }
    return s + baseBuild.apply(this, arguments);
  };
  A.railRemove = () => {
    const MOD = WW.MOD;
    MOD.show(`<h2>Убрать железную дорогу?</h2><p>Это стоит <b>${U.money(N.RAIL_COST)}</b> и необратимо: рельсы, поезда и шум уйдут навсегда, переезды станут обычной дорогой. Земля на месте путей освободится.</p><div class="row" style="margin-top:12px"><span style="flex:1"></span>${btn('Отмена', 'mResume')}${btn('Убрать за ' + U.money(N.RAIL_COST), 'railRemoveGo', {}, 'pri red')}</div>`, '', 'railrm');
  };
  A.railRemoveGo = () => { const why = N.removeRail(); WW.MOD.hide(); if (why) G.toast('Нельзя: ' + why + '.', 'bad'); else { G.note('Железную дорогу убрали. Поездов и шума больше не будет.', 'good'); WW.emit('mapchange'); } };
})(globalThis.WW);
