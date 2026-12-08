// WRENCHWORLD v6.2 — фоновое движение на улице: по две полосы в каждую сторону, машины выезжают из тумана и уходят в туман.
// Это только картинка (в сохранение не пишется): положение каждой машины считается по игровому времени.
// Пока на правой полосе стоит очередь клиентов с поворотником или едет наша машина — проезжающие идут по левой, иначе по любой.
(function (WW) {
  const U = WW.U, D = WW.D, R = WW.R, N = WW.N, TR = WW.TR;
  if (!R || !TR) return;
  const V = 8, PER = 6;                        // клеток в игровую минуту; средний интервал между машинами в направлении
  const cache = {};
  function hash(a, b) { let h = (a * 374761393 + b * 668265263) | 0; h = (h ^ (h >>> 13)) * 1274126177 | 0; return ((h ^ (h >>> 16)) >>> 0) / 4294967296; }
  function spec(L, j, year) {
    const key = L + ':' + j + ':' + year; if (cache[key]) return cache[key];
    const rnd = U.mk(Math.floor(hash(L + 11, j) * 2e9) + 3), pool = Object.values(D.models).filter(m => m.y[0] + 1 <= year && m.body !== 'prewar' || m.y[1] < year);
    let m = pool[Math.floor(rnd() * pool.length)] || Object.values(D.models)[0];
    const yHi = Math.min(m.y[1], year - 1), yLo = Math.min(yHi, Math.max(m.y[0], year - 14)), y = yLo + Math.floor(rnd() * (yHi - yLo + 1));
    const pal = D.paint.find(p => y <= p.to) || D.paint[D.paint.length - 1];
    const o = { model: m.id, year: y, color: pal.c[Math.floor(rnd() * pal.c.length)][1], seed: Math.floor(rnd() * 2e9), detail: .5, rust: { farch: { r: 0 }, rarch: { r: 0 }, sills: { r: 0 }, floor: { r: 0 }, frame: { r: 0 }, doors: { r: 0 } } };
    const keys = Object.keys(cache); if (keys.length > 400) for (const k of keys.slice(0, 200)) delete cache[k];
    return cache[key] = o;
  }
  let occ = 0, tPrev = 0;
  R.ambient62 = function (c, S) {
    if (!S.map || !S.map.plots || !TR.abs) return;
    const ST = N.STREET, W = N.W, t = TR.abs(), T = (W + 24) / V, hr = (S.min % 1440) / 60, night = hr < 5.5 || hr > 22;
    const nq = (S.street ? S.street.length : 0) + (S.vq ? S.vq.length : 0);
    const busy = nq > 0 || S.veh.some(v => v.y > ST - 1) || Object.values(S.cars).some(x => x.lot && x.mv && !x.mv.tow && x.y > ST - 1);
    const now = performance.now() / 1000, dt = Math.min(.2, now - tPrev); tPrev = now;
    occ += ((busy ? 1 : 0) - occ) * Math.min(1, dt * 1.6);               // плавный уход с правой полосы на левую и обратно
    // одна цепочка машин на направление, между любыми двумя не меньше ~15 клеток: плавный перестрой не даёт наездов
    for (let d = 0; d < 2; d++) {
      const west = d === 0;
      for (let j = Math.floor((t - T) / PER) - 1; j <= Math.floor(t / PER); j++) {
        const ts = j * PER + hash(d, j) * (PER - 2); if (t < ts || t > ts + T) continue;
        if (hash(d + 5, j) > (night ? .3 : .92)) continue;
        const x = west ? W + 8 - V * (t - ts) : -8 + V * (t - ts), sp = spec(d, j, S.year), m = D.models[sp.model]; if (!m) continue;
        const lane = hash(d + 9, j) < .5 ? 0 : 1; let y = ST + (west ? 0 : 2) + lane + .5;
        if (west && lane === 0) y += occ;                                   // обходит очередь клиентов и наш въезд по левой полосе
        c.save(); c.translate(x, y); c.rotate(west ? Math.PI : 0); R.drawCarTop(c, sp, { flat: 1 }); c.restore();
      }
    }
  };
  const base = R.afterWorld; R.afterWorld = function (c, S) { if (base) base(c, S); R.ambient62(c, S); };
})(globalThis.WW);
