// WRENCHWORLD — утилиты. Все файлы — классические скрипты с общим неймспейсом WW,
// чтобы игра запускалась двойным кликом по index.html и грузилась в Node для тестов.
globalThis.WW = globalThis.WW || {};
(function (WW) {
  const U = WW.U = {};
  U.clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  U.lerp = (a, b, t) => a + (b - a) * t;
  U.sig = x => 1 / (1 + Math.exp(-x));
  // локальный детерминированный генератор (mulberry32) — для машины из сида VIN
  U.mk = function (seed) {
    let a = seed >>> 0;
    return function () {
      a = (a + 0x6D2B79F5) >>> 0; let t = a;
      t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61);
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  };
  // глобальный генератор симуляции: состояние лежит в сейве
  U.r = function () {
    const S = WW.S; let a = S.rng = (S.rng + 0x6D2B79F5) >>> 0; let t = a;
    t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61);
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
  U.rf = (a, b, r) => a + (b - a) * (r || U.r)();
  U.ri = (a, b, r) => Math.floor(U.rf(a, b + 1, r));
  U.pick = (arr, r) => arr[Math.floor((r || U.r)() * arr.length)];
  U.chance = (p, r) => (r || U.r)() < p;
  U.wpick = function (arr, wf, r) {
    let tot = 0; const ws = arr.map(x => { const w = Math.max(0, wf(x)); tot += w; return w; });
    if (tot <= 0) return arr[0];
    let x = (r || U.r)() * tot;
    for (let i = 0; i < arr.length; i++) { x -= ws[i]; if (x <= 0) return arr[i]; }
    return arr[arr.length - 1];
  };
  U.money = n => (n < 0 ? '−' : '') + '$' + Math.abs(Math.round(n)).toLocaleString('en-US');
  U.time = m => { m = Math.floor(m); const h = Math.floor(m / 60) % 24, mm = m % 60; return (h < 10 ? '0' : '') + h + ':' + (mm < 10 ? '0' : '') + mm; };
  U.dur = min => { min = Math.round(min); return min < 60 ? min + ' мин' : (Math.floor(min / 60) + ' ч' + (min % 60 ? ' ' + (min % 60) + ' мин' : '')); };
  U.hash = function (s) { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };
  // кусочно-линейная интерполяция по таблице [[x,y],...]
  U.interp = function (tb, x) {
    if (x <= tb[0][0]) return tb[0][1];
    for (let i = 1; i < tb.length; i++) if (x <= tb[i][0]) {
      const a = tb[i - 1], b = tb[i]; return a[1] + (b[1] - a[1]) * (x - a[0]) / (b[0] - a[0]);
    }
    return tb[tb.length - 1][1];
  };
  U.dist = (ax, ay, bx, by) => Math.hypot(ax - bx, ay - by);
  U.esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  U.plural = (n, a, b, c) => { const m = Math.abs(n) % 100, k = m % 10; return (m > 10 && m < 20) ? c : k === 1 ? a : (k >= 2 && k <= 4) ? b : c; };

  // шина событий: симуляция ничего не знает про интерфейс
  const L = {};
  WW.on = (n, f) => { (L[n] = L[n] || []).push(f); };
  WW.emit = (n, d) => { (L[n] || []).forEach(f => f(d)); };
  // v6.10: перерисовка только по делу. Новая разметка сравнивается с прошлой, и в DOM меняется лишь то, что правда изменилось:
  // кнопки не пересоздаются под пальцем, ничего не мигает, клики не теряются. Сравниваем исходные (русские) строки — перевод поверх не мешает.
  const attrs = n => { const a = {}; for (const x of n.attributes) a[x.name] = x.value; return a; };
  const stamp = n => { if (n.nodeType === 1) { n._att = attrs(n); for (const c of n.childNodes) stamp(c); } else n._src = n.data; };
  const nkey = n => { if (n.nodeType !== 1) return '#' + n.nodeType; const a = n._att || attrs(n); return n.tagName + '|' + (a.id || '') + '|' + (a['data-a'] || a['data-c'] || '') + '|' + (a['data-id'] || '') + '|' + (a['data-k'] || '') + '|' + (a['data-v'] || ''); };
  function patch(o, n) {
    if (o.nodeType !== 1) { if ((o._src != null ? o._src : o.data) !== n.data) o.data = n.data; o._src = n.data; return; }
    const prev = o._att || attrs(o), next = attrs(n);
    for (const k in next) if (prev[k] !== next[k]) {
      const hl = k === 'class' && o.classList.contains('tut-hl'); o.setAttribute(k, next[k]); if (hl) o.classList.add('tut-hl');
      if (k === 'value' && o.tagName === 'INPUT') o.value = next[k];
    }
    for (const k in prev) if (!(k in next)) o.removeAttribute(k);
    o._att = next;
    if (o.tagName === 'CANVAS') return;
    kids(o, n);
    if (o.tagName === 'INPUT' && (o.type === 'checkbox' || o.type === 'radio')) o.checked = 'checked' in next;
    if (o.tagName === 'SELECT' && o !== document.activeElement) { const i = [...o.options].findIndex(x => x.hasAttribute('selected')); o.selectedIndex = i < 0 ? 0 : i; }
  }
  function kids(old, neu) {
    let o = old.firstChild, n = neu.firstChild;
    while (n) {
      const nx = n.nextSibling, k = nkey(n);
      if (o && nkey(o) !== k) { let m = o.nextSibling, i = 0; while (m && i < 8 && nkey(m) !== k) { m = m.nextSibling; i++; } if (m && i < 8) while (o !== m) { const x = o.nextSibling; o.remove(); o = x; } }
      if (o && nkey(o) === k) { patch(o, n); o = o.nextSibling; } else { stamp(n); old.insertBefore(n, o); }
      n = nx;
    }
    while (o) { const x = o.nextSibling; o.remove(); o = x; }
  }
  U.morph = (el, html) => {
    if (el._html === html && (el.firstChild || !html)) return false;
    const t = document.createElement('template'); t.innerHTML = html;
    if (el._html === undefined) { for (const c of t.content.childNodes) stamp(c); el.replaceChildren(t.content); } else kids(el, t.content);
    el._html = html;
    if (WW.I18n && WW.I18n.apply) WW.I18n.apply(el);
    return true;
  };
})(globalThis.WW);

(function installEngine(WW) {
  'use strict';
  const systems = new Map();
  const layers = new Map();
  const effects = new Map();
  function register(group, name, run, order = 0) {
    if (group.has(name)) throw Error('Duplicate system: ' + name);
    const entry = { name, run, order };
    group.set(name, entry);
    return () => {
      if (group.get(name) === entry) group.delete(name);
    };
  }
  function run(group, frame) {
    const entries = [...group.values()].sort((a,b) => a.order - b.order);
    for (const entry of entries) entry.run(frame);
  }
  WW.engine = {
    system: (name, update, order) => register(systems, name, update, order),
    layer: (name, draw, order) => register(layers, name, draw, order),
    effect: (name, draw) => register(effects, name, draw),
    drawEffect(ctx, particle, alpha, dt, zoom) {
      const effect = effects.get(particle.t);
      if (!effect) return;
      ctx.save();
      try { effect.run(ctx, particle, alpha, dt, zoom); }
      finally { ctx.restore(); }
    },
    simulate(dt) {
      const state = WW.S;
      if (!state || !Number.isFinite(dt) || dt <= 0) return;
      const frame = { state, dt, start: state.min };
      run(systems, frame);
    },
    render(frame) {
      run(layers, frame);
    },
    start(host) {
      let previous;
      let pending = 0;
      let current;
      let lastError;
      const running = () => WW.S && !WW.MOD.open && !WW.S.pendingEv &&
        ['day','night'].includes(WW.S.phase) && !WW.UI.tutHold?.() && WW.UI.speed > 0;
      function frame(now) {
        host.requestAnimationFrame(frame);
        const dt = previous === undefined ? 0 : Math.max(0, Math.min(.1, (now - previous) / 1000));
        previous = now;
        if (!WW.started || !WW.S) return;
        if (current !== WW.S || !running()) pending = 0;
        current = WW.S;
        try {
          const speed = running() ? WW.UI.speed : 0;
          const rate = speed && current.phase === 'night' && WW.TM ? WW.TM.nightSpeed(speed) : speed;
          pending = Math.min(8, pending + dt * rate);
          const deadline = host.performance.now() + 12;
          while (pending > 0 && current === WW.S && running()) {
            const slice = Math.min(.25, pending);
            const phase = current.phase;
            WW.G.step(slice);
            pending -= slice;
            if (current.phase !== phase) pending = 0;
            if (host.performance.now() >= deadline) break;
          }
        } catch (error) {
          pending = 0;
          WW.UI.setSpeed(0);
          console.error(error);
          WW.G.toast('Ошибка симуляции: ' + error.message, 'bad');
        }
        try {
          WW.R.frame(dt, running() ? WW.UI.speed : 0);
          WW.UI.tick();
          lastError = null;
        } catch (error) {
          if (String(error) !== lastError) console.error(error);
          lastError = String(error);
        }
      }
      host.document.addEventListener('visibilitychange', () => { previous = undefined; pending = 0; });
      host.requestAnimationFrame(frame);
    }
  };
})(globalThis.WW);
