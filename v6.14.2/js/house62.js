// WRENCHWORLD v6.2 — дома на жилой улице: у каждого дома своя настоящая машина.
// Клиент приезжает на машине своего дома; пока машина в сервисе, у дома пусто; уехала навсегда — машина снова стоит у дома.
(function (WW) {
  const U = WW.U, D = WW.D, HS = WW.HS = {};
  HS.LW = 13;   // ширина участка дома, клеток
  HS.count = () => WW.S && WW.S.map && WW.S.map.housesN != null ? WW.S.map.housesN : WW.S && WW.S.map && WW.S.map.noHouses ? 0 : Math.max(0, Math.floor(WW.N.W / HS.LW));   // v6.14: на некоторых картах вместо домов ангары и стена
  function pick(S) {
    const pool = Object.values(D.models).filter(m => m.y[0] + 2 <= S.year || m.y[1] < S.year);
    // v6.10: у соседей разные машины, редкие модели тоже попадаются
    const used = new Set(Object.values(S.houses || {}).map(x => x && x.model)), left = pool.filter(x => !used.has(x.id));
    const m = U.wpick(left.length ? left : pool, x => Math.sqrt(x.share + 3));
    const yHi = Math.min(m.y[1], S.year - 1), yLo = Math.min(yHi, Math.max(m.y[0], S.year - 14)), year = U.ri(yLo, yHi);
    const pal = D.paint.find(p => year <= p.to) || D.paint[D.paint.length - 1];
    return { model: m.id, year, col: U.pick(pal.c)[1], seed: U.ri(1, 2e9), car: null };
  }
  HS.spec = function (i) {
    const S = WW.S; if (!S) return null; if (!S.houses) S.houses = {};
    if (!S.houses[i]) S.houses[i] = U.chance(.18) ? { none: 1 } : pick(S);
    return S.houses[i];
  };
  HS.away = function (i) { const S = WW.S, h = S.houses && S.houses[i]; return !!(h && h.car && S.cars[h.car]); };
  HS.free = function () { const out = []; for (let i = 0; i < HS.count(); i++) { const h = HS.spec(i); if (h && !h.none && !h.q && !HS.away(i)) out.push(i); } return out; };
  // v6.3: картинка может подсказать, у каких домов машина сейчас в разъездах — такие берём первыми (машина не исчезает с подъезда на глазах)
  HS.prefer = null;
  // выбрать дом для нового клиента: чем больше машина подходит типу клиента, тем вероятнее
  HS.take = function (arch) {
    const f = HS.free(); if (!f.length) return null;
    const i = U.wpick(f, k => ((arch && arch.pref[HS.spec(k).model]) || .5) * (HS.prefer && HS.prefer(k) ? 20 : 1));
    return i;
  };
  HS.bind = function (i, car) { const h = HS.spec(i); h.q = 0; h.car = car.id; car.house = i; car.color = h.col; car.seed = h.seed; };
})(globalThis.WW);
