// WRENCHWORLD — карта как данные, строго по сетке (тайл = 1 м):
// стены, крыша, дорога и зоны по тайлам; объекты и места под машины; пути людей и машин; стройка; участки.
// Машины ездят ТОЛЬКО по тайлам дороги. Место под машину — тоже проезжий тайл, пока оно пустое.
(function (WW) {
  const U = WW.U, D = WW.D, MAP = D.MAP, N = WW.N = {};
  // v6.1: размер карты берётся из сейва (промзона 3×3 больше старых участков); улица — 4 ряда от STREET, ниже — тротуар и дома
  let W = MAP.W, H = MAP.H, STREET = 26, SW = 4; const I = (x, y) => y * W + x;
  let cache = null;
  N.dirty = () => { cache = null; };
  N.W = W; N.H = H; N.STREET = STREET;
  const DEF = { W: MAP.W, H: MAP.H, spots: JSON.parse(JSON.stringify(MAP.spots)) };
  N.dims = function (m) {
    W = m.W || DEF.W; H = m.H || DEF.H; STREET = m.street || H - 4; SW = m.sw || 4;
    // v6.3: на промзоне улица односторонняя справа налево, две полосы по 3 клетки; машины идут по центру правой (верхней) полосы
    N.W = MAP.W = W; N.H = MAP.H = H; N.STREET = STREET; N.SW = SW; MAP.roadY = m.plots ? STREET + (SW >= 6 ? 1 : 0) : STREET + 2;
    const sp = m.spots || DEF.spots; for (const k in DEF.spots) MAP.spots[k] = JSON.parse(JSON.stringify(sp[k] || DEF.spots[k]));
    if (m.plots && MAP.spots.gate && MAP.spots.gate[1] >= STREET) { MAP.spots.gate[1] = STREET - .8; if (m.spots && m.spots.gate) m.spots.gate[1] = STREET - .8; }   // v6.8: старые сейвы — ворота с проезжей части на участок
    cache = null;
  };
  const M = () => { const m = WW.S.map; if ((m.W || DEF.W) !== W || (m.H || DEF.H) !== H || (m.street || (m.H || DEF.H) - 4) !== STREET) N.dims(m); return m; };
  // участки-клетки: m.plots = { c, r, x0, y0, pw, ph, own: [индексы] }
  N.plotOf = function (x, y, m) { m = m || M(); const P = m.plots; if (!P) return -1; const cx = Math.floor((x - P.x0) / P.pw), cy = Math.floor((y - P.y0) / P.ph); if (cx < 0 || cy < 0 || cx >= P.c || cy >= P.r) return -1; return cy * P.c + cx; };
  N.plotRect = (k, m) => { const P = (m || M()).plots; const cx = k % P.c, cy = Math.floor(k / P.c); return [P.x0 + cx * P.pw, P.y0 + cy * P.ph, P.x0 + (cx + 1) * P.pw, P.y0 + (cy + 1) * P.ph]; };
  N.owns = (k, m) => { const P = (m || M()).plots; return !!P && P.own.includes(k); };
  N.lotBox = function (m) { const P = m.plots; let b = [1e9, 1e9, -1e9, -1e9]; for (const k of P.own) { const r = N.plotRect(k, m); b = [Math.min(b[0], r[0]), Math.min(b[1], r[1]), Math.max(b[2], r[2]), Math.max(b[3], r[3])]; } return b; };
  N.plotsBuyable = function () { const m = M(), P = m.plots; if (!P) return []; const out = [], lock = P.lock || [], adj = P.adj || [];
    const near = (k, o) => { const cx = k % P.c, cy = Math.floor(k / P.c); return Math.abs(o % P.c - cx) + Math.abs(Math.floor(o / P.c) - cy) === 1 || adj.some(([a0, b0]) => (a0 === k && b0 === o) || (b0 === k && a0 === o)); };
    for (let k = 0; k < P.c * P.r; k++) { if (P.own.includes(k) || lock.includes(k)) continue; if (P.own.some(o => near(k, o))) out.push(k); } return out; };   // v6.14: участки «не продаётся» и соседство через рулёжку
  N.plotPrice = k => { const m = M(), P = m.plots; return Math.round((6500 + 2500 * (P.own.length - 1) + (Math.floor(k / P.c) === P.r - 1 ? 2000 : 0)) * ((m.pmod && m.pmod[k]) || 1) * WW.G.px() / 100) * 100; };
  N.RAIL_COST = 30000; N.CROSS_COST = 5000;
  N.removeRail = function () { const m = M(); if (!m.rail || !m.rail.on) return 'рельсов уже нет'; if (WW.S.money < N.RAIL_COST) return 'не хватает денег'; WW.G.money(-N.RAIL_COST, 'upgrade'); for (const o of m.objs.filter(q => q.t === 'crossing')) tiles(o, (x, y) => { m.road[I(x, y)] = 1; }); m.objs = m.objs.filter(q => q.t !== 'crossing'); m.rail.on = 0; m.ver++; cache = null; if (WW.S.train) { WW.S.train = null; } return ''; };
  N.buyPlot = function (k) { const m = M(); if (!N.plotsBuyable().includes(k)) return 'этот участок не граничит с твоими'; const c = N.plotPrice(k); if (WW.S.money < c) return 'не хватает денег'; WW.G.money(-c, 'upgrade'); m.plots.own.push(k); for (const j of (m.joins && m.joins[k]) || []) for (let y = j[1]; y <= j[3]; y++) for (let x = j[0]; x <= j[2]; x++) delete m.walls[I(x, y)]; m.lot = N.lotBox(m); m.ver++; cache = null; WW.emit('plotbought', k); return ''; };

  // размеры объекта в тайлах с учётом поворота
  N.size = function (t, r) { const d = D.build[t]; let w = d.slot ? 3 : (d.w || 1), h = d.slot ? 5 : (d.h || 1); if ((r || 0) % 2) { const q = w; w = h; h = q; } return [w, h]; };
  N.rect = function (o) { const s = N.size(o.t, o.r); return [o.x - s[0] / 2, o.y - s[1] / 2, o.x + s[0] / 2, o.y + s[1] / 2]; };
  const tiles = function (o, f) { const q = N.rect(o); for (let y = Math.round(q[1]); y < Math.round(q[3]); y++) for (let x = Math.round(q[0]); x < Math.round(q[2]); x++) f(x, y); };

  // ---------- стартовые участки ----------
  function kit(m) {
    const k = {
      wall(x, y) { m.walls[I(x, y)] = 1; },
      box(x0, y0, x1, y1, gaps) { for (let x = x0; x <= x1; x++) { k.wall(x, y0); k.wall(x, y1); } for (let y = y0; y <= y1; y++) { k.wall(x0, y); k.wall(x1, y); } for (const g of gaps || []) delete m.walls[I(g[0], g[1])]; k.fill('roof', x0, y0, x1, y1); },
      vwall(x, y0, y1, gap) { for (let y = y0; y <= y1; y++) if (y !== gap) k.wall(x, y); },
      fill(layer, x0, y0, x1, y1, v) { x0 = Math.floor(x0); y0 = Math.floor(y0); x1 = Math.floor(x1); y1 = Math.floor(y1); for (let y = Math.max(0, y0); y <= y1; y++) for (let x = Math.max(0, x0); x <= x1; x++) if (!m.W || x < m.W) m[layer][I(x, y)] = v || 1; },   /* v6.14: за краем карты не заворачивает на соседний ряд */
      obj(t, tx, ty, r) { const s = N.size(t, r || 0); m.objs.push({ id: m.nid++, t, x: tx + s[0] / 2, y: ty + s[1] / 2, r: r || 0 }); }
    };
    return k;
  }
  const gate = (x0, x1, y) => { const a = []; for (let x = x0; x <= x1; x++) a.push([x, y]); return a; };
  const SITES = {
    gas(m, k) { // старая заправка: два бокса, склад, офис, колонки
      k.box(3, 2, 20, 10, gate(10, 12, 10).concat(gate(16, 18, 10), [[6, 10]])); k.vwall(8, 3, 9, 6); k.vwall(14, 3, 9, 6);
      k.box(26, 2, 33, 10, [[29, 10]]);
      k.fill('road', 3, 11, 44, 14); k.fill('road', 10, 9, 12, 10); k.fill('road', 16, 9, 18, 10); k.fill('road', 30, 15, 32, 25); k.fill('road', 34, 10, 44, 10);
      k.obj('lift', 10, 4); k.obj('lift', 16, 4);
      for (const x of [35, 38, 41]) { k.obj('yard', x, 5); k.obj('yard', x, 15); }
      for (const x of [3, 6, 9]) { k.obj('yard', x, 15); k.obj('sale', x, 21); }
      k.obj('shelf', 4, 3); k.obj('shelf', 4, 5); k.obj('shelf', 4, 7); k.obj('shelf', 7, 3); k.obj('shelf', 7, 8);
      k.obj('desk', 28, 5); k.obj('toolbox', 13, 3); k.obj('toolbox', 19, 3); k.obj('b_chassis', 9, 4, 1); k.obj('b_elec', 15, 4, 1);
      k.obj('pump', 17, 17); k.obj('pump', 22, 17); k.obj('bin_gen', 1, 9); k.obj('tank_oil', 7, 5); k.obj('billboard', 34, 22); k.obj('tires', 21, 4); k.obj('barrel', 22, 3); k.obj('lamp', 2, 20); k.obj('lamp', 34, 20); k.obj('tree', 40, 22); k.obj('bench', 27, 22); k.obj('lamp', 25, 15);
      k.fill('zone', 9, 3, 13, 9, 'service'); k.fill('zone', 15, 3, 19, 9, 'service'); k.fill('zone', 4, 3, 7, 9, 'store'); k.fill('zone', 3, 12, 8, 13, 'dock'); k.fill('zone', 27, 3, 32, 9, 'office');
    },
    home(m, k) { // гараж за домом: один бокс, тесный двор
      m.lot = [12, 4, 35, STREET];
      k.box(18, 6, 25, 14, gate(20, 22, 14)); k.fill('road', 20, 13, 22, 25); k.fill('road', 13, 23, 33, 24);
      k.obj('lift', 20, 8); k.obj('yard', 14, 18); k.obj('yard', 17, 18); k.obj('yard', 23, 18); k.obj('lift', 26, 18); k.obj('sale', 29, 18); k.obj('yard', 32, 18);
      k.obj('shelf', 19, 7); k.obj('desk', 22, 7); k.obj('toolbox', 19, 10); k.obj('b_chassis', 24, 9, 1); k.obj('b_elec', 24, 11, 1);
      k.obj('tree', 13, 5); k.obj('tree', 31, 6); k.obj('bin_gen', 13, 15); k.obj('plant', 26, 15); k.obj('billboard', 30, 16); k.obj('barrel', 17, 15); k.obj('lamp', 27, 15);
      k.fill('zone', 19, 7, 24, 13, 'service'); k.fill('zone', 14, 23, 19, 24, 'dock');
    },
    depot(m, k) { // склад в промзоне: большая пустая коробка
      k.box(6, 3, 30, 17, gate(10, 12, 17).concat(gate(20, 22, 17), [[26, 17]]));
      k.fill('road', 10, 11, 12, 25); k.fill('road', 20, 11, 22, 25); k.fill('road', 10, 19, 41, 20);
      k.obj('lift', 10, 6); k.obj('lift', 20, 6); for (const x of [32, 35, 38]) { k.obj('yard', x, 14); k.obj('yard', x, 21); } k.obj('yard', 24, 21); k.obj('yard', 27, 21); k.obj('sale', 14, 21); k.obj('sale', 17, 21);
      k.obj('shelf', 7, 4); k.obj('shelf', 7, 6); k.obj('shelf', 7, 8); k.obj('desk', 25, 5); k.obj('toolbox', 13, 6); k.obj('b_chassis', 14, 4); k.obj('b_elec', 17, 4);
      k.obj('barrel', 28, 15); k.obj('barrel', 29, 15); k.obj('bin_gen', 5, 20); k.obj('tank_oil', 8, 15); k.obj('tires', 28, 13); k.obj('lamp', 31, 18); k.obj('billboard', 42, 22); k.obj('lamp', 5, 18);
      k.fill('zone', 9, 5, 13, 11, 'service'); k.fill('zone', 19, 5, 23, 11, 'service'); k.obj('toolbox', 23, 6); k.fill('zone', 7, 4, 8, 10, 'store'); k.fill('zone', 23, 4, 29, 8, 'office'); k.fill('zone', 14, 19, 19, 20, 'dock');
    },
    barn(m, k) { // амбар на ферме: грунт, асфальта почти нет
      k.box(8, 4, 20, 15, gate(13, 15, 15)); k.fill('road', 13, 12, 15, 25); k.fill('road', 9, 17, 31, 18);
      k.obj('lift', 13, 7); k.obj('yard', 9, 19); k.obj('yard', 17, 19); k.obj('yard', 20, 19); k.obj('sale', 23, 19); k.obj('lift', 22, 12); k.obj('yard', 26, 12); k.obj('yard', 26, 19); k.obj('yard', 29, 12);
      k.obj('shelf', 9, 5); k.obj('shelf', 9, 7); k.obj('desk', 17, 5); k.obj('toolbox', 16, 8); k.obj('b_chassis', 18, 8, 1); k.obj('b_elec', 18, 11, 1);
      k.obj('tree', 3, 5); k.obj('tree', 30, 4); k.obj('bin_gen', 7, 16); k.obj('tree', 36, 14); k.obj('barrel', 10, 10); k.obj('oldcar', 34, 20); k.obj('billboard', 30, 23); k.obj('tree', 40, 21);
      k.fill('zone', 12, 6, 16, 12, 'service'); k.fill('zone', 26, 17, 31, 18, 'dock');
    }
  };
  // v6.2: промзона 3×3 на карте шириной 158: улица и рельсы идут далеко за участки до тумана. Координаты ниже в «старой» сетке участков (x0 = 1), kk сдвигает вправо на OX.
  // Участки: 0 свалка-парковка, 1 пусто, 2 недострой / 3 земля с рельсами, 4 станция, 5 земля с рельсами / 6 полузаброшенное здание, 7 наш, 8 цех справа.
  const OX = 40;
  SITES.ind3 = function (m, k) {
    const kk = { box: (a, b, c, d, g) => k.box(a + OX, b, c + OX, d, (g || []).map(q => [q[0] + OX, q[1]])), fill: (l, a, b, c, d, v) => k.fill(l, a + OX, b, c + OX, d, v), vwall: (x, y0, y1, gap) => k.vwall(x + OX, y0, y1, gap), wall: (x, y) => k.wall(x + OX, y), obj: (t, x, y, r) => k.obj(t, x + OX, y, r), unwall: (x, y) => { delete m.walls[y * 158 + x + OX]; }, unroof: (a, b, c, d) => { for (let y = b; y <= d; y++) for (let x = a; x <= c; x++) delete m.roof[y * 158 + x + OX]; } };
    // стартовый участок 7 (x 26..50, y 37..54): одно здание — мастерская на 2 поста и приёмка в одном зале; ниже парковка, зазор в клетку и улица
    kk.box(28, 37, 50, 45, gate(30, 34, 45).concat(gate(37, 41, 45), [[47, 45]])); kk.vwall(36, 38, 44, 41); kk.vwall(43, 38, 44);   // v6.4.1: стена между мастерской и приёмкой с офисом (вход в офис — снаружи, через ворота справа)
    kk.fill('road', 27, 46, 50, 48); kk.fill('road', 30, 44, 34, 45); kk.fill('road', 37, 44, 41, 45); kk.fill('road', 27, 54, 50, 54); kk.fill('road', 34, 49, 36, 54); kk.fill('road', 27, 49, 33, 53);
    kk.obj('lift', 31, 38); kk.obj('lift', 38, 38);
    kk.obj('shelf', 29, 38); kk.obj('shelf', 29, 40); kk.obj('shelf', 29, 42); kk.obj('toolbox', 35, 38); kk.obj('toolbox', 42, 38); kk.obj('b_chassis', 35, 43, 1); kk.obj('b_elec', 42, 43, 1);
    kk.obj('trophies', 44, 38); kk.obj('desk', 44, 41); kk.obj('chairs', 49, 42); kk.obj('plant', 49, 38); kk.obj('plant', 48, 44); kk.obj('bin_gen', 27, 37);
    kk.obj('dockpad', 28, 49); kk.obj('proj', 31, 49); for (const x of [37, 40, 43, 46]) kk.obj('yard', x, 49);
    kk.obj('lamp', 26, 46, 3); kk.obj('lamp', 51, 46, 2);   // v6.10: наш фонарь смотрит влево, левый на правом участке — вниз
    kk.fill('zone', 30, 38, 35, 44, 'service'); kk.fill('zone', 37, 38, 42, 44, 'service'); kk.fill('zone', 29, 38, 29, 43, 'store'); kk.fill('zone', 44, 38, 49, 41, 'office'); kk.fill('zone', 44, 42, 49, 44, 'wait');
    if(!['ind3','rail2','pops'].includes(m.site))return;
    // 8: кирпичный цех справа, общая стена с нашим зданием (купишь участок — в стене откроется проём)
    kk.box(50, 37, 70, 45, gate(58, 63, 45)); kk.fill('road', 51, 46, 70, 48); kk.fill('road', 51, 54, 75, 54); kk.fill('road', 1, 54, 1, 54); kk.fill('road', 25, 54, 26, 54);   /* v6.10: асфальт у улицы без дыр по краям участков */ kk.fill('road', 58, 49, 63, 53); kk.obj('lamp', 71, 46, 3); kk.obj('tree', 72, 38); kk.obj('tree', 73, 44); for (const x of [53, 65]) kk.obj('yard', x, 39);
    // 6: полузаброшенное здание: стоит, но дыры в стенах, перегородки где попало, хлам; перестраивать удобнее, чем жить
    kk.box(3, 38, 21, 50, gate(9, 11, 50)); kk.vwall(9, 39, 49, 46); kk.vwall(15, 39, 49, 41); for (let x = 3; x <= 9; x++) kk.wall(x, 45); for (let x = 15; x <= 21; x++) kk.wall(x, 43);
    for (const [x, y] of [[3, 41], [3, 42], [21, 46], [21, 47], [12, 38], [13, 38], [7, 50], [17, 50]]) kk.unwall(x, y);
    kk.unroof(14, 39, 20, 42);
    kk.fill('road', 8, 51, 12, 54); kk.fill('road', 2, 54, 24, 54);
    kk.obj('barrel', 4, 40); kk.obj('barrel', 5, 40); kk.obj('tires', 17, 40); kk.obj('shelf', 4, 46); kk.obj('shelf', 4, 48);
    // v6.3: правый нижний угол — бывший шоурум дилера: широкие ворота и место на продажу, там стоит разбитая спортивная машина
    for (let x = 16; x <= 20; x++) kk.unwall(x, 50); kk.fill('road', 16, 51, 20, 53); kk.obj('sale', 16, 44); kk.obj('bin_gen', 11, 40);  kk.obj('tree', 22, 40); kk.obj('tree', 23, 47);
    // 0: свалка-парковка: брошенные машины на разбитом асфальте
    kk.fill('road', 2, 3, 24, 16); for (const [x, y] of [[3, 4], [8, 5], [14, 4], [19, 6], [20, 11]]) kk.obj('oldcar', x, y); for (const x of [3, 8, 13]) kk.obj('yard', x, 10); kk.obj('tires', 22, 15); kk.obj('tires', 23, 15); kk.obj('barrel', 5, 17); kk.obj('tree', 22, 3);
    // 1: пусто
    // v6.4: 1 — заброшенная автомойка: бетонная площадка, три мойки без ворот, пылесосные стойки, хлам и бурьян (без рекламного щита)
    kk.fill('road', 29, 4, 47, 15); for (let x = 31; x <= 43; x++) kk.wall(x, 5); for (const x of [31, 35, 39, 43]) kk.vwall(x, 6, 11); kk.unwall(37, 5); kk.unwall(41, 6);
    kk.obj('tires', 33, 8); kk.obj('barrel', 37, 9); kk.obj('pallets', 40, 7); kk.obj('gravel', 45, 12); kk.obj('container', 30, 16); kk.obj('sleepers', 41, 13);
    for (const x of [33, 37, 41]) kk.obj('bin_gen', x, 13); kk.obj('tree', 27, 3); kk.obj('tree', 48, 9); kk.obj('tree', 47, 15); kk.obj('hedge', 28, 12); kk.obj('hedge', 46, 3);
    // 2: недострой: стены не доведены, крыши нет, бетонная плита и строительный хлам
    kk.fill('road', 55, 5, 70, 14); for (let x = 55; x <= 70; x++) if (x < 61 || x > 66) kk.wall(x, 4); for (let y = 4; y <= 9; y++) kk.wall(55, y); for (let y = 4; y <= 14; y += 2) kk.wall(70, y); for (let x = 55; x <= 59; x++) kk.wall(x, 14);
    for (const x of [58, 63]) kk.obj('yard', x, 6); kk.obj('tires', 72, 6); kk.obj('barrel', 53, 12); kk.obj('barrel', 53, 13); kk.obj('tree', 73, 16); kk.obj('tree', 53, 2);
    // 3 и 5: земля с рельсами
    kk.obj('tree', 3, 21); kk.obj('sleepers', 6, 27); kk.obj('sleepers', 6, 29); kk.obj('gravel', 12, 26); kk.box(17, 21, 21, 24, [[19, 24]]); kk.obj('signal', 23, 29); kk.obj('barrel', 10, 29); kk.obj('hedge', 4, 35); kk.obj('hedge', 14, 35);
    kk.obj('container', 53, 21); kk.obj('container', 53, 24, 0); kk.obj('container', 61, 21); kk.obj('wagon_old', 58, 28); kk.obj('pallets', 70, 22); kk.obj('tree', 72, 34); kk.obj('signal', 52, 29); kk.obj('gravel', 68, 26);
    // 4: станция — полуразрушенное здание у путей и перрон
    kk.box(30, 21, 46, 29, gate(36, 38, 29)); kk.vwall(38, 22, 28, 25); for (const [x, y] of [[33, 21], [34, 21], [35, 21], [46, 23], [46, 24], [30, 25], [30, 26], [41, 29], [42, 29]]) kk.unwall(x, y);
    kk.unroof(40, 22, 45, 25); kk.unroof(31, 26, 36, 28);
    kk.obj('bench', 32, 30); kk.obj('bench', 40, 30); kk.obj('lamp', 31, 30, 2); kk.obj('lamp', 45, 30, 2); kk.obj('barrel', 44, 27); kk.obj('tires', 32, 27);
    m.rail = { y: 31, h: 3, on: 1 };
  };
  const DIMS = { ind3: { W: 158, H: 80, street: 55, sw: 6, plots: { c: 3, r: 3, x0: 1 + OX, y0: 1, pw: 25, ph: 18, own: [7] }, joins: { 8: [[50 + OX, 38, 50 + OX, 40]] }, pmod: { 0: .9, 2: .7, 4: .75, 6: .85, 3: 1.1, 5: 1.1 },
    spots: { gate: [36.5 + OX, 54.2],   // v6.8: ворота — на нашем участке, а не на проезжей части (люди появлялись и стояли прямо в полосе)
    store: [30.5 + OX, 40], idle: [[38 + OX, 47.2], [40 + OX, 47.4], [33 + OX, 47.3], [44 + OX, 47.2], [46 + OX, 47.5]] } } };
  // Independent parcel plans. Coordinates below are local to each lot.
  for(const [id,c,r,x0,y0,pw,ph,own,sw,width,height,bays,office,dock] of [
    ['pops',2,2,15,3,31,24,2,6,92,69,[[1,1],[9,3]],[21,1],1],
  ]){
    const street=y0+r*ph+(id==='rail2'?11:0),X=x0+own%c*pw,Y=y0+Math.floor(own/c)*ph;
    const spots={gate:[X+dock+4.5,Y+ph-.6],idle:[[X+9,Y+10],[X+13,Y+10],[X+6,Y+10]],store:[X+bays[0][0]+1.5,Y+bays[0][1]+4]};
    DIMS[id]={W:width,H:height,street,sw,plots:{c,r,x0,y0,pw,ph,own:[own]},spots,joins:{},pmod:{}};
    SITES[id]=(m,k)=>{
      m.district=1;
      const obj=(t,x,y,a)=>k.obj(t,X+x,Y+y,a);
      k.fill('road',X,Y+8,X+pw-1,Y+ph-1);
      bays.forEach(([a,b],i)=>{
        const x=X+a,y=Y+b;
        const [wide,deep]=({co:[8,10],ca:[8,9],ak:[7,9],chi:i?[7,8]:[9,10],rail2:[7,8],pops:i?[7,8]:[7,10]})[id];
        const shift=wide===9?1:0;
        k.box(x,y,x+wide,y+deep,gate(x+2+shift,x+6+shift,y+deep));
        k.fill('zone',x+1,y+1,x+wide-1,y+deep-1,'service');
        k.fill('road',x+2+shift,y+6,x+6+shift,y+deep+1);
        k.obj('lift',x+3+shift,y+1);k.obj('toolbox',x+2+shift,y+1);
        k.obj('shelf',x+1,y+1);k.obj('shelf',x+1,y+3);
        k.fill('zone',x+1,y+1,x+1,y+4,'store');
        k.obj(i?'b_elec':'b_chassis',x+1,y+5,1);
      });
      const [a,b]=office,x=X+a,y=Y+b;
      k.box(x,y,x+7,y+6,[[x+3,y+6],[x+4,y+6]]);
      k.fill('zone',x+1,y+1,x+6,y+3,'office');k.fill('zone',x+1,y+4,x+6,y+5,'wait');
      obj('desk',a+2,b+2);obj('chairs',a+6,b+3);obj('plant',a+1,b+1);obj('trophies',a+4,b+1);
      obj('dockpad',dock,ph-5);
      const places=({ak:[1,4,7,10,13],co:[0,3,6,9,12],chi:[4,7,10,13,16],ca:[7,10,13,16,19,22],pops:[6,9,12,15,18,21],rail2:[10,13,16,19,22]})[id];
      places.forEach((v,i)=>obj(i===1?'proj':'yard',v,ph-5));
      obj('bin_gen',0,10);obj('lamp',pw-1,10,2);
      if(id==='ak'){obj('tank_oil',16,0);obj('barrel',17,0);obj('b_eng',19,0);obj('tires',22,0)}
      if(id==='co'){obj('tree',22,1);obj('tree',20,3);obj('b_elec',12,7);obj('oldcar',18,1);obj('bench',10,7)}
      if(id==='ca'){for(const u of [0,8,28])obj('palm',u,9);obj('umbrella',2,10);obj('bench',4,10);obj('neon',26,3);obj('sale',26,17)}
      if(id==='chi'){obj('b_eng',10,1,1);obj('barrel',11,3);obj('pallets',10,6);obj('sale',23,13)}
      if(id==='pops'){for(const u of [24,27]){obj('pump',u,14);obj('pump',u,18)}obj('phonebooth',29,3);obj('newsbox',29,5);obj('flagpole',29,13);obj('b_body',17,3)}
      if(id==='rail2'){m.rail={y:59,h:3,on:1};k.obj('crossing',71,59);k.fill('road',71,54,74,66);obj('signal',7,16);obj('tires',1,7)}
      if(id==='ak')k.fill('road',163,17,166,55);
      if(id==='ca')k.fill('road',126,0,129,55);
      for(let n=0;n<c*r;n++){
        if(n===own)continue;
        const x=x0+n%c*pw,y=y0+Math.floor(n/c)*ph,q=(n*5+own)%7;
        const place=(t,a,b,r)=>k.obj(t,x+a,y+b,r);
        const trees=id==='ca'?'palm':'tree';
        if(q===0||q===3||q===6){
          const end=q===0?14:10;
          k.box(x+1,y+1,x+end,y+9,gate(x+3,x+7,y+9));
          k.fill('road',x+3,y+9,x+8,y+ph-1);
          place('shelf',2,2);place('tires',end-2,3);place('pallets',end-3,6);place('barrel',end-1,2);
          if(id==='ak')place('tank_oil',end-1,5);
          if(q===3)place('oldcar',5,3);
          place('container',16,3,1);
        }else if(q===1||q===4){
          for(let i=0;i<3;i++){place(id==='rail2'?'wagon_old':'container',2,2+i*3);place('pallets',14,2+i*3)}
          place('barrel',17,4);place('tires',19,7);
          k.fill('road',x+1,y+9,x+pw-2,y+ph-1);
        }else{
          for(let i=0;i<5;i++)place(trees,1+i*4,1+(i*n)%4);
          for(let i=0;i<3;i++)place(q===2?'oldcar':'bench',2+i*5,6,q===2?1:0);
          place('hydrant',19,9);
        }
        place(trees,pw-3,2);place('lamp',pw-2,9,2);
        if(id==='rail2'&&[0,2,6,8].includes(n)){
          k.fill('road',x,y+10,x+pw-1,y+17);
          for(let i=0;i<({0:3,2:2,6:1,8:2})[n];i++)place('yard',1+i*4,13);
        }
      }
    };
  }
  N.SITES = SITES; N.DIMS = DIMS; N.kit = kit; N.gate = gate;   // v6.14: карты из maps614.js регистрируются сюда
  N.mk = function (site) {
    const m = { ver: 1, site: SITES[site] ? site : 'gas', walls: {}, roof: {}, road: {}, zone: {}, dirt: {}, objs: [], nid: 1 };
    const dm = DIMS[m.site]; if (dm) Object.assign(m, JSON.parse(JSON.stringify(dm)));
    N.dims(m); m.lot = m.plots ? N.lotBox(m) : [1, 1, W - 1, STREET];
    SITES[m.site](m, kit(m)); return m;
  };

  // ---------- кэш производных данных ----------
  function get() {
    const S = WW.S; M(); if (cache && cache.S === S && cache.ver === S.map.ver) return cache;
    const m = S.map, slots = [], walk = new Uint8Array(W * H), car = new Uint8Array(W * H), slotAt = new Int16Array(W * H); let nb = 0;
    for (const k in m.walls) walk[+k] = 1;
    const wallN = (x, y) => m.walls[I(x, y)] || (x > 0 && m.walls[I(x - 1, y)]) || (x < W - 1 && m.walls[I(x + 1, y)]) || (y > 0 && m.walls[I(x, y - 1)]) || (y < H - 1 && m.walls[I(x, y + 1)]);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = I(x, y); if (y >= STREET + SW) continue; if (y < STREET && m.plots && !N.owns(N.plotOf(x,y,m),m)&&!((m.district||m.open)&&N.plotOf(x,y,m)<0&&m.road[i])) continue; if ((y >= STREET || m.road[i] || m.roof[i]) && !wallN(x, y)) car[i] = 1; }
    for (const o of m.objs) {
      const d = D.build[o.t];
      if (d.slot) {
        const s = { id: 's' + o.id, obj: o.id, kind: d.slot === 'park' || d.slot === 'proj' ? 'yard' : d.slot, x: o.x, y: o.y, r: o.r || 0, tx: Math.floor(o.x), ty: Math.floor(o.y), n: d.slot === 'bay' ? 'Бокс ' + (++nb) : null, rect: N.rect(o), indoor: !!m.roof[I(Math.floor(o.x), Math.floor(o.y))] };
        s.mine = !m.plots || N.owns(N.plotOf(o.x, o.y, m), m); slots.push(s); tiles(o, (x, y) => { if (!m.walls[I(x, y)] && s.mine) { car[I(x, y)] = 1; slotAt[I(x, y)] = slots.length; } }); s.axis = (o.r || 0) % 2 ? [1, 0] : [0, 1];
      }
    }
    for (const o of m.objs) if (!D.build[o.t].slot) tiles(o, (x, y) => { car[I(x, y)] = 0; if (D.build[o.t].solid) walk[I(x, y)] = 1; });
    // v6.2: рельсы непроходимы для машин и людей, кроме переездов
    if (m.rail && m.rail.on) { for (let y = m.rail.y; y < m.rail.y + m.rail.h; y++) for (let x = 0; x < W; x++) { car[I(x, y)] = 0; walk[I(x, y)] = 1; } for (const o of m.objs) if (o.t === 'crossing') tiles(o, (x, y) => { car[I(x, y)] = 1; walk[I(x, y)] = 0; }); }
    // края дороги чуть «дороже»: машины держатся середины
    const edge = new Uint8Array(W * H);
    for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) if (car[I(x, y)] && (!car[I(x + 1, y)] || !car[I(x - 1, y)] || !car[I(x, y + 1)] || !car[I(x, y - 1)])) edge[I(x, y)] = 1;
    let beauty = 0; for (const o of m.objs) if (!m.plots || N.owns(N.plotOf(o.x, o.y, m), m)) beauty += D.build[o.t].beauty || 0;
    cache = { S, ver: m.ver, slots, walk, car, slotAt, edge, beauty: Math.min(12, beauty), rooms: null };
    return cache;
  }
  N.slots = () => get().slots.filter(s => s.mine);   // v6.3: места на чужих участках появятся после покупки
  N.allSlots = () => get().slots;
  N.slot = id => get().slots.find(s => s.id === id);
  const mine = (o, m) => (o.t==="crossing"&&m.site==="rail2") || !m.plots || N.owns(N.plotOf(o.x, o.y, m), m);   // v6.1: чужие участки — не наши объекты
  N.has = t => { const m = M(); return m.objs.some(o => o.t === t && mine(o, m)); };
  N.objs = t => { const m = M(); return m.objs.filter(o => o.t === t && mine(o, m)); };
  N.indoor = (x, y) => !!M().roof[I(Math.floor(x), Math.floor(y))];
  N.wall = (x, y) => !!M().walls[I(x, y)];
  N.isRoad = (x, y) => x >= 0 && y >= 0 && x < W && y < H && !!get().car[I(x, y)];
  N.beauty = () => get().beauty;
  N.bench = function (sk, x, y) { const l = N.objs(D.benchOf(sk)); if (!l.length) return null; if (x == null) return l[0]; return l.slice().sort((a, b) => U.dist(a.x, a.y, x, y) - U.dist(b.x, b.y, x, y))[0]; };
  N.nearTool = (x, y) => N.objs('toolbox').some(o => U.dist(o.x, o.y, x, y) <= 5.5);
  N.inLot = function (x, y) { const m0 = M(); if (m0.plots) return y < STREET && N.owns(N.plotOf(x, y, m0), m0); const l = m0.lot; return x >= l[0] && y >= l[1] && x < l[2] && y < l[3]; };

  // ---------- зоны-комнаты: требования как в Prison Architect ----------
  // какие проезжие тайлы достижимы с улицы (въезд справа); считается раз на версию карты
  function reachSet(c) {
    if (c.reach) return c.reach;
    const r = new Uint8Array(W * H), st = [I(W - 1, MAP.roadY)]; c.reach = r; if (!c.car[st[0]]) return r; r[st[0]] = 1;
    while (st.length) { const i = st.pop(), x = i % W, y = Math.floor(i / W); for (const v of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const nx = x + v[0], ny = y + v[1]; if (nx < 0 || ny < 0 || nx >= W || ny >= H) continue; const ni = I(nx, ny); if (!r[ni] && c.car[ni]) { r[ni] = 1; st.push(ni); } } }
    return r;
  }
  N.rooms = function () {
    const c = get(); if (c.rooms) return c.rooms;
    const m = M(), seen = {}, rooms = [];
    for (const k in m.zone) {
      if (seen[k]) continue; const t = m.zone[k], q = [+k], ts = []; seen[k] = 1;
      while (q.length) { const i = q.pop(), x = i % W, y = Math.floor(i / W); ts.push(i); for (const v of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const nx = x + v[0], ny = y + v[1]; if (nx < 0 || ny < 0 || nx >= W || ny >= H) continue; const ni = I(nx, ny); if (!seen[ni] && m.zone[ni] === t) { seen[ni] = 1; q.push(ni); } } }
      const set = new Set(ts), inside = m.objs.filter(o => set.has(I(Math.floor(o.x), Math.floor(o.y)))), def = D.zones[t], miss = [];
      if (!def) continue;
      for (const rq of def.need) { const n = inside.filter(o => rq.t.includes(o.t)).length; if (n < (rq.n || 1)) miss.push(rq.label); }
      if (def.roof && ts.some(i => !m.roof[i])) miss.push('крыша над всей зоной');
      if (ts.length < 4) miss.push('минимум 4 клетки');
      if (t === 'dock') { const rs = reachSet(c); if (ts.some(i => !c.car[i])) miss.push('только на проезжей части'); else if (ts.some(i => c.slotAt[i])) miss.push('не на местах под машины'); else if (!ts.some(i => rs[i])) miss.push('проезд с улицы'); }
      let sx = 0, sy = 0; for (const i of ts) { sx += i % W + .5; sy += Math.floor(i / W) + .5; }
      rooms.push({ t, tiles: ts, set, ok: !miss.length, miss, x: sx / ts.length, y: sy / ts.length });
    }
    c.rooms = rooms; return rooms;
  };
  N.roomAt = function (x, y) { const i = I(Math.floor(x), Math.floor(y)); return N.rooms().find(r => r.set.has(i)) || null; };
  N.roomOk = function (x, y, t) { const r = N.roomAt(x, y); return !!(r && r.t === t && r.ok); };
  N.anyRoom = t => N.rooms().some(r => r.t === t && r.ok);

  // ---------- грязь ----------
  N.addDirt = function (x, y, amt) { const m = M(); for (let k = 0; k < 3; k++) { const tx = Math.floor(x + (U.r() - .5) * 4), ty = Math.floor(y + (U.r() - .5) * 5); if (tx < 0 || ty < 0 || tx >= W || ty >= STREET || m.walls[I(tx, ty)]) continue; m.dirt[I(tx, ty)] = Math.min(1, (m.dirt[I(tx, ty)] || 0) + amt); } };
  N.dirtAround = function (x, y, r) { const m = M(); let s = 0, n = 0; for (let ty = Math.floor(y - r); ty <= y + r; ty++) for (let tx = Math.floor(x - r); tx <= x + r; tx++) { n++; s += m.dirt[I(tx, ty)] || 0; } return n ? s / n : 0; };
  N.dirtiest = function () { const m = M(); let b = null, bv = .25; for (const k in m.dirt) if (m.dirt[k] > bv) { bv = m.dirt[k]; b = +k; } return b == null ? null : [b % W + .5, Math.floor(b / W) + .5, bv]; };
  N.clean = function (x, y) { const m = M(); for (let ty = Math.floor(y) - 1; ty <= Math.floor(y) + 1; ty++) for (let tx = Math.floor(x) - 1; tx <= Math.floor(x) + 1; tx++) delete m.dirt[I(tx, ty)]; };
  N.dirtTotal = () => Object.values(M().dirt).reduce((a, b) => a + b, 0);

  // ---------- точки, куда ходят люди ----------
  function freeNear(x, y) { const g = get().walk; for (const d of [[0, 0], [0, 1], [1, 0], [-1, 0], [0, -1], [1, 1], [-1, 1], [1, -1], [-1, -1], [0, 2], [2, 0], [-2, 0], [0, -2]]) { const tx = Math.floor(x + d[0]), ty = Math.floor(y + d[1]); if (tx >= 0 && ty >= 0 && tx < W && ty < H && !g[I(tx, ty)]) return [tx + .5, ty + .5]; } return [x, y]; }
  N.spot = function (name, x, y, k) {
    const desk = N.objs('desk')[0], gt = MAP.spots.gate;
    if (name === 'desk') return desk ? freeNear(desk.x, desk.y - 1) : gt.slice();
    if (name === 'client') return desk ? freeNear(desk.x + ((k || 0) % 3 - 1), desk.y + 1) : [gt[0] + 1, gt[1] - 1];
    if (name === 'chair') { const c = N.objs('chairs')[0]; if (c) return [c.x, c.y + ((k || 0) % 3 - 1) * .9]; return desk ? freeNear(desk.x + 2, desk.y + 2) : gt.slice(); }
    if (name === 'rest') { const s = N.objs('sofa')[0] || N.objs('vending')[0]; if (s) return freeNear(s.x + ((k || 0) % 3 - 1) * .7, s.y + 1); return desk ? freeNear(desk.x - 2 + (k || 0) % 3, desk.y - 1) : gt.slice(); }
    if (name === 'store') { const l = N.objs('shelf'); if (!l.length) return N.spot('desk'); const s = l.slice().sort((a, b) => U.dist(a.x, a.y, x, y) - U.dist(b.x, b.y, x, y))[0]; const g = get().walk; for (const dx of [1, -1]) { const tx = Math.floor(s.x + dx), ty = Math.floor(s.y); if (tx >= 0 && tx < W && !g[I(tx, ty)]) return [tx + .5, ty + .5]; } return freeNear(s.x, s.y + 1.5); }
    if (name === 'bench') { const b = N.bench(k, x, y); if (!b) return N.spot('store', x, y); const g = get().walk; for (const d of [[0, 1], [0, -1], [1, 0], [-1, 0]]) { const s = N.size(b.t, b.r), tx = Math.floor(b.x + d[0] * (s[0] / 2 + .5)), ty = Math.floor(b.y + d[1] * (s[1] / 2 + .5)); if (tx >= 0 && ty >= 0 && tx < W && ty < H && !g[I(tx, ty)]) return [tx + .5, ty + .5]; } return [b.x, b.y]; }
    return gt.slice();
  };

  // ---------- A* ----------
  function astar(ok, cost, sx, sy, tx, ty) {
    const Nn = W * H, gs = new Float32Array(Nn).fill(1e9), from = new Int32Array(Nn).fill(-1), closed = new Uint8Array(Nn), open = [];
    const s = I(sx, sy), t = I(tx, ty); gs[s] = 0; open.push(s);
    const h = i => { const dx = Math.abs(i % W - tx), dy = Math.abs(Math.floor(i / W) - ty); return Math.max(dx, dy) + .414 * Math.min(dx, dy); };
    let found = false;
    while (open.length) {
      let bi = 0, bf = 1e9; for (let i = 0; i < open.length; i++) { const f = gs[open[i]] + h(open[i]); if (f < bf) { bf = f; bi = i; } }
      const cur = open.splice(bi, 1)[0]; if (cur === t) { found = true; break; }
      if (closed[cur]) continue; closed[cur] = 1;
      const cx = cur % W, cy = Math.floor(cur / W);
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
        if (!dx && !dy) continue; const nx = cx + dx, ny = cy + dy; if (nx < 0 || ny < 0 || nx >= W || ny >= H) continue;
        const ni = I(nx, ny); if (closed[ni] || (!ok(ni) && ni !== t)) continue;
        if (dx && dy && (!ok(I(nx, cy)) || !ok(I(cx, ny)))) continue;
        const ng = gs[cur] + (dx && dy ? 1.414 : 1) + (cost ? cost(ni) : 0); if (ng < gs[ni]) { gs[ni] = ng; from[ni] = cur; open.push(ni); }
      }
    }
    if (!found) return null;
    const pts = []; let c = t; while (c !== -1 && c !== s) { pts.push([c % W + .5, Math.floor(c / W) + .5]); c = from[c]; }
    return pts.reverse();
  }
  const cl = (v, m) => U.clamp(Math.floor(v), 0, m - 1);
  function carCells(ax, ay, bx, by) {
    const S = WW.S; if (!S || !S.cars) return null; let b = null;
    for (const id in S.cars) {
      const c = S.cars[id]; if (!c.lot || c.x == null || (c.mv && c.mv.tow)) continue; const m = D.models[c.model]; if (!m) continue;
      if (U.dist(c.x, c.y, ax, ay) < 3.2 || U.dist(c.x, c.y, bx, by) < 3.2) continue;   // к этой машине идём или от неё — не мешает
      const hl = m.L / 2 + .15, hw = m.W / 2 + .15, ca = Math.cos(c.ang || 0), sa = Math.sin(c.ang || 0), R0 = Math.ceil(hl + 1);
      for (let y = Math.floor(c.y - R0); y <= c.y + R0; y++) for (let x = Math.floor(c.x - R0); x <= c.x + R0; x++) {
        if (x < 0 || y < 0 || x >= W || y >= H) continue; const dx = x + .5 - c.x, dy = y + .5 - c.y, u = dx * ca + dy * sa, v = -dx * sa + dy * ca;
        if (Math.abs(u) < hl && Math.abs(v) < hw) { if (!b) b = new Uint8Array(W * H); b[I(x, y)] = 1; }
      }
    }
    if (b) { b[I(cl(ax, W), cl(ay, H))] = 0; b[I(cl(bx, W), cl(by, H))] = 0; }
    return b;
  }
  N.path = function (ax, ay, bx, by) {
    const g = get().walk, sx = cl(ax, W), sy = cl(ay, H), tx = cl(bx, W), ty = cl(by, H);
    if (sx === tx && sy === ty) return [[bx, by]];
    // v6.8: люди обходят машины — клетки под кузовами закрыты (кроме окрестностей начала и цели: к машине подходят вплотную)
    const blk = carCells(ax, ay, bx, by);
    let p = blk ? astar(i => !g[i] && !blk[i], null, sx, sy, tx, ty) : null;
    if (!p) p = astar(i => !g[i], null, sx, sy, tx, ty); if (!p) return [[bx, by]];
    p[p.length - 1] = [bx, by]; return p;
  };
  // проезжаемость тайла: дорога или пустое место; allow — места, сквозь которые можно (откуда и куда едем)
  function carOk(allow) { const c = get(), S = WW.S; return i => { if (!c.car[i]) return false; const si = c.slotAt[i]; if (!si) return true; const s = c.slots[si - 1]; return !S.slotCar[s.id] || !!allow[s.id]; }; }
  function smooth(pts, ok) {
    const los = (a, b) => { const d = U.dist(a[0], a[1], b[0], b[1]), n = Math.ceil(d / .3); for (let i = 1; i < n; i++) { const x = a[0] + (b[0] - a[0]) * i / n, y = a[1] + (b[1] - a[1]) * i / n; if (x < 0 || x >= W) continue; if (!ok(I(Math.floor(x), cl(y, H)))) return false; } return true; };
    const out = [pts[0]]; let i = 0; while (i < pts.length - 1) { let j = Math.min(pts.length - 1, i + 12); while (j > i + 1 && !los(pts[i], pts[j])) j--; out.push(pts[j]); i = j; } return out;
  }
  // маршрут машины: from — id места или null (тогда от x,y; x > W — въезд с улицы); dest — id места или 'exit'. null — проезда нет.
  // v6.2: улица — две полосы в каждую сторону; на запад едем по правой (ряд у участка), левая — для обгона. Восточные ряды для нашей техники закрыты
  const laneCost = i => { const m = WW.S && WW.S.map; if (!m || !m.plots) return 0; const y = (i / W) | 0; if (y < STREET) return 0; if (SW >= 6) { const s = WW.S, qh = s.street && s.street.length ? N.queueHead() : null, x = i % W; if (qh && x > qh[0] - 4 && y < STREET + 3) return 4; return y === STREET + 1 ? 0 : y < STREET + 3 ? .5 : y === STREET + 4 ? (qh && x > qh[0] - 4 ? 0 : 1.2) : 9; } return y === STREET ? 0 : y === STREET + 1 ? .7 : 9; };
  // v6.3: очередь ждущих клиентов: правая полоса у правого края самого правого купленного участка, хвост вправо
  N.queueHead = () => { const m = WW.S && WW.S.map; if (!m || !m.plots) return [W - 3.5, MAP.roadY + .5]; const b = N.lotBox(m); return [b[2] - 3, MAP.roadY + .5]; };
  N.streetSpot = () => { const m = WW.S && WW.S.map; return m && m.plots ? N.queueHead() : [W - 3.5, MAP.roadY + .5]; };
  N.route = function (x, y, from, dest) {
    const c = get(), allow = {}; if (from) allow[from] = 1; if (dest !== 'exit') allow[dest] = 1;
    const ok = carOk(allow), cost = i => (c.slotAt[i] ? 2.5 : 0) + (c.edge[i] ? .35 : 0) + laneCost(i), off = x > W - 1;
    let sx, sy, pre = [];
    if (off) { sx = W - 1; sy = MAP.roadY; } else { sx = cl(x, W); sy = cl(y, H); }
    let tx, ty, post = [];
    if(dest==='exit'&&N._car&&N._car.exitTo){const e=N._car.exitTo;tx=e[0];ty=e[1];post=e[2]||[]}   // v6.14: свой выезд (гараж аэропорта, боковая улица)
    else if(dest==='exit'&&N.exitAlt){const e=N.exitAlt();if(e){tx=e[0];ty=e[1];post=e[2]||[]}else{tx=0;ty=MAP.roadY;post=[[-6,MAP.roadY+.5]]}}
    else if (dest === 'exit') { tx = 0; ty = MAP.roadY; post = [[-6, MAP.roadY + .5]]; } else { const s = N.slot(dest); if (!s) return null; tx = s.tx; ty = s.ty; }
    if (!off && !ok(I(sx, sy))) { // стоим не на дороге — до ближайшей дороги по прямой
      let best = null, bd = 1e9; for (let yy = 0; yy < H; yy++) for (let xx = 0; xx < W; xx++) if (ok(I(xx, yy))) { const d = U.dist(xx, yy, sx, sy); if (d < bd) { bd = d; best = [xx, yy]; } }
      if (!best) return null; pre.push([best[0] + .5, best[1] + .5]); sx = best[0]; sy = best[1];
    }
    const p = (sx === tx && sy === ty) ? [] : astar(ok, cost, sx, sy, tx, ty); if (!p) return null;
    let all = [off ? [W - .5, MAP.roadY + .5] : [x, y]].concat(pre, p);
    // выезд из места — вдоль его оси; заезд — с прямого подхода вдоль оси места
    const axisPt = (s0, near) => { if (!s0) return null; const ax = s0.axis || [0, 1]; let best = null, bd = 1e9; for (const sg of [-1, 1]) { const px = s0.x + ax[0] * sg * 3.6, py = s0.y + ax[1] * sg * 3.6, tx2 = Math.floor(px), ty2 = Math.floor(py); if (tx2 < 0 || ty2 < 0 || tx2 >= W || ty2 >= H || !ok(I(tx2, ty2))) continue; const d = near ? U.dist(px, py, near[0], near[1]) : 0; if (d < bd) { bd = d; best = [px, py]; } } return best; };
    if (from) { const s0 = N.slot(from), ap = axisPt(s0, all[Math.min(2, all.length - 1)]); if (ap) all.splice(1, 0, ap); }
    if (dest !== 'exit') { const s1 = N.slot(dest), ap = axisPt(s1, all[Math.max(0, all.length - 3)]); if (ap) { all.splice(all.length - 1, 0, ap); all[all.length - 1] = [s1.x, s1.y]; } }
    let out = smooth(all, ok);
    // плавные дуги вместо ломаных: два прохода Чайкина, концы и подходы к местам сохраняем
    for (let k = 0; k < 2; k++) { const nn = [out[0]]; for (let i2 = 0; i2 < out.length - 1; i2++) { const a = out[i2], b = out[i2 + 1]; if (i2 === out.length - 2) { nn.push(b); break; } const q = [a[0] * .75 + b[0] * .25, a[1] * .75 + b[1] * .25], r2 = [a[0] * .25 + b[0] * .75, a[1] * .25 + b[1] * .75]; if (i2 > 0) nn.push(q); nn.push(r2); } out = nn; }
    return (off ? out : out.slice(1)).concat(post);
  };
  N.reach = (x, y, from, dest) => !!N.route(x, y, from, dest);
  N.roadIn = () => WW.S?.site==="ak"?[.5,MAP.roadY+.5]:[W + 4, MAP.roadY + .5];
  // куда подъезжает фургон: ближайший к складу тайл дороги
  // куда подъезжает фургон: рабочая зона выгрузки; без неё — ближайшее к складу место во дворе под открытым небом, до которого есть проезд; иначе — у въезда с улицы.
  // Внутрь крытых зданий и сквозь стены фургон не едет никогда.
  N.dropPoint = function () {
    const c = get(), m = M(), rs = reachSet(c), sh = N.objs('shelf')[0] || N.objs('desk')[0] || { x: W / 2, y: 12 };
    let best = null, bd = 1e9;
    for (const r of N.rooms()) if (r.t === 'dock' && r.ok) for (const i of r.tiles) { const x = i % W, y = Math.floor(i / W), d = U.dist(x, y, sh.x, sh.y); if (d < bd) { bd = d; best = [x + .5, y + .5, 'dock']; } }
    if (best) return best;
    for (let y = 1; y < STREET; y++) for (let x = 0; x < W; x++) { const i = I(x, y); if (!c.car[i] || c.slotAt[i] || m.roof[i] || !rs[i]) continue; const d = U.dist(x, y, sh.x, sh.y); if (d < bd) { bd = d; best = [x + .5, y + .5, 'yard']; } }
    return best || N.streetSpot().concat(['street']);
  };
  // маршрут техники до тайла дороги (или 'exit'); allow — места, в которые можно заехать
  // v6.1: wide — грузовику нужна дорога шириной 3 клетки (по одной из осей)
  N.vehRoute = function (x, y, tx, ty, allow, wide) {
    const c = get(), ok0 = carOk(allow || {}), ok = !wide ? ok0 : (i => ok0(i) && ((i % W > 0 && i % W < W - 1 && ok0(i - 1) && ok0(i + 1)) || (ok0(i - W) && ok0(i + W)) || Math.floor(i / W) >= STREET)), cost = i => (c.slotAt[i] ? 2.5 : 0) + (c.edge[i] ? .35 : 0) + laneCost(i), off = x > W - 1;
    const sx = off ? W - 1 : cl(x, W), sy = off ? MAP.roadY : cl(y, H), st = off ? [W - .5, MAP.roadY + .5] : [x, y];
    if(tx==='exit'&&(WW.S.site==='ak'||WW.S.site==='co'&&WW.regions.right())){const p=astar(ok,cost,sx,sy,W-1,MAP.roadY)||[];return smooth([st].concat(p),ok).slice(1).concat([[W+7,MAP.roadY+.5]])}
    if (tx === 'exit') { const p = astar(ok, cost, sx, sy, 0, MAP.roadY) || []; return smooth([st].concat(p), ok).slice(off ? 0 : 1).concat([[-7, MAP.roadY + .5]]); }
    const gx = cl(tx, W), gy = cl(ty, H), p = (sx === gx && sy === gy) ? [] : astar(ok, cost, sx, sy, gx, gy); if (!p) return null;
    return smooth([st].concat(p), ok).slice(off ? 0 : 1);
  };

  // ---------- стройка ----------
  N.objAt = function (x, y) { const m = M(); for (let i = m.objs.length - 1; i >= 0; i--) { const q = N.rect(m.objs[i]); if (x >= q[0] && x < q[2] && y >= q[1] && y < q[3]) return m.objs[i]; } return null; };
  N.snap = function (t, x, y, r) { const d = D.build[t]; if (!d || d.paint) return [Math.floor(x), Math.floor(y)]; const s = N.size(t, r); return [Math.round(x - s[0] / 2) + s[0] / 2, Math.round(y - s[1] / 2) + s[1] / 2]; };
  N.canPlace = function (t, x, y, r) {
    const S = WW.S, m = M(), d = D.build[t]; r = r || 0;
    const onRail = (tx, ty) => !!(m.rail && m.rail.on && ty >= m.rail.y && ty < m.rail.y + m.rail.h);
    if (d.paint) {
      if (!N.inLot(x, y)) return 'за границей участка';
      if (onRail(x, y)) return 'здесь рельсы: строить поверх нельзя';
      const i = I(x, y);
      if (t === 'wall') { if (m.walls[i]) return 'здесь уже стена'; if (N.objAt(x + .5, y + .5)) return 'мешает объект'; for (const id in S.cars) { const c = S.cars[id]; if (c.lot && Math.abs(c.x - x - .5) < 1.6 && Math.abs(c.y - y - .5) < 2.6) return 'здесь машина'; } }
      if (t === 'roof' && m.roof[i]) return 'здесь уже крыша';
      if (t === 'road') { if (m.road[i]) return 'здесь уже дорога'; if (m.walls[i]) return 'здесь стена'; const o = N.objAt(x + .5, y + .5); if (o && !D.build[o.t].slot) return 'мешает объект'; }
      return '';
    }
    const o = { t, x, y, r }; let why = '';
    tiles(o, (tx, ty) => { if (why) return; if (!N.inLot(tx, ty)) why = 'за границей участка'; else if (t === 'crossing' ? !onRail(tx, ty) : onRail(tx, ty)) why = t === 'crossing' ? 'переезд ставится только на рельсы' : 'здесь рельсы: строить поверх нельзя'; else if (m.walls[I(tx, ty)]) why = 'мешает стена'; else if (N.objAt(tx + .5, ty + .5)) why = 'место занято'; });
    if (why) return why;
    if (d.slot) { /* подъезд не обязателен: проезд видно в оверлее «Проезд» */ }
    else for (const id in S.cars) { const c = S.cars[id]; if (c.lot && Math.abs(c.x - x) < 2 && Math.abs(c.y - y) < 3 && N.isRoad(Math.floor(x), Math.floor(y))) return 'здесь машина'; }
    return '';
  };
  // перенос объекта: id сохраняется, поэтому брони мест и привязки остаются; бесплатно
  N.canLift = function (o) {
    const S = WW.S, d = D.build[o.t];
    if (!mine(o, M())) return 'участок не куплен';   // v6.4.3
    if (d.slot && S.slotCar['s' + o.id]) return 'место занято или забронировано машиной';
    if (d.bench && S.bench && S.bench.some(b => b.sk === d.bench && b.status === 'doing')) return 'на станке идёт работа';
    return '';
  };
  N.canMove = function (o, x, y, r) { const m = M(), keep = m.objs; m.objs = keep.filter(q => q !== o); try { return N.canPlace(o.t, x, y, r); } finally { m.objs = keep; } };
  N.moveTo = function (o, x, y, r) {
    const m = M(), why = N.canMove(o, x, y, r); if (why) return why;
    o.x = x; o.y = y; o.r = r || 0; sync(); return '';
  };
  N.cost = t => { const d = D.build[t], px = WW.G.px(); return d.paint ? Math.round(d.cost * px) : Math.round(d.cost * px / 5) * 5; };
  function sync() { const S = WW.S; S.map.ver++; cache = null; S.upg.waiting = N.has('chairs'); S.upg.rest = N.has('sofa'); WW.emit('mapchange'); }
  N.sync = sync;
  N.place = function (t, x, y, r) {
    const S = WW.S, m = M(), why = N.canPlace(t, x, y, r); if (why) return why;
    const c = N.cost(t); if (S.money < c) return 'не хватает денег';
    WW.G.money(-c, 'upgrade'); WW.emit('q', 'build');
    if (D.build[t].paint) m[t === 'wall' ? 'walls' : t][I(x, y)] = 1; else m.objs.push({ id: m.nid++, t, x, y, r: r || 0 });
    if (t === 'wall') delete m.road[I(x, y)];
    sync(); return '';
  };
  N.setZone = function (x, y, t) { const m = M(); if (!N.inLot(x, y)) return; if (t) m.zone[I(x, y)] = t; else delete m.zone[I(x, y)]; m.ver++; cache = null; };
  // снос: объект под курсором, иначе стена, дорога, крыша; за объекты возвращается половина цены
  N.removeAt = function (x, y) {
    const S = WW.S, m = M(), o = N.objAt(x, y), G = WW.G;
    if (o) {
      const d = D.build[o.t];
      if (!mine(o, m)) return 'участок не куплен';   // v6.4.3: на чужих участках ничего не сносим
      if (d.slot) { const sid = 's' + o.id; if (S.slotCar[sid]) return 'место занято или забронировано машиной'; if (d.slot === 'bay' && N.slots().filter(s => s.kind === 'bay').length <= 1) return 'последний пост сносить нельзя'; }
      if (o.t === 'desk' && N.objs('desk').length <= 1) return 'нужна хотя бы одна стойка';
      if (d.bench && S.bench && S.bench.some(b => b.sk === d.bench && b.status === 'doing')) return 'на станке идёт работа';
      m.objs = m.objs.filter(q => q !== o); G.money(Math.round(N.cost(o.t) * .5), 'upgrade'); sync(); return '';
    }
    const tx = Math.floor(x), ty = Math.floor(y), i = I(tx, ty);
    if (!N.inLot(tx, ty)) return 'за границей участка';
    if (m.walls[i]) { delete m.walls[i]; sync(); return ''; }
    if (m.road[i]) { for (const id in S.cars) { const c = S.cars[id]; if (c.lot && Math.abs(c.x - tx - .5) < 1.2 && Math.abs(c.y - ty - .5) < 1.2) return 'здесь машина'; } delete m.road[i]; sync(); return ''; }
    if (m.roof[i]) { delete m.roof[i]; sync(); return ''; }
    return 'здесь нечего сносить';
  };
  N.expand = function () { const m = M(); if (m.plots) return; m.lot = [1, 1, W - 1, STREET]; sync(); };
  N.lotFull = () => { if (M().plots) return true; const l = M().lot; return l[0] <= 1 && l[1] <= 1 && l[2] >= W - 1 && l[3] >= STREET; };

  // старые сейвы (v2, v3): карта была не по сетке — заправка строится заново, машины пересаживаются, докупленное ставится на свободные места
  N.migrate = function (S) {
    const old = S.map, oldSlots = [], extra = {};
    if (old && old.objs) { for (const o of old.objs) { const d = D.build[o.t]; if (!d) continue; if (d.slot) oldSlots.push({ id: 's' + o.id, kind: d.slot }); else extra[o.t] = (extra[o.t] || 0) + 1; } }
    else for (const s of D.MAP.slots) if (!s.upg || S.upg[s.upg]) oldSlots.push({ id: s.id, kind: s.kind });
    const cnt = kk => oldSlots.filter(s => s.kind === kk).length, lifts = cnt('bay');
    if (S.upg.waiting) extra.chairs = Math.max(1, extra.chairs || 0); if (S.upg.rest) extra.sofa = Math.max(1, extra.sofa || 0);
    const m = S.map = N.mk('gas'), k = kit(m); cache = null;
    const have = t => m.objs.filter(o => o.t === t).length;
    if (lifts >= 3) { k.obj('lift', 22, 4); k.fill('road', 22, 9, 24, 10); m.objs = m.objs.filter(o => !(o.t === 'tires' || o.t === 'barrel')); }
    if (lifts >= 4) { m.objs = m.objs.filter(o => !(o.t === 'pump' && o.x < 19)); k.obj('lift', 16, 16); k.fill('road', 16, 15, 18, 15); }
    const spots = { b_eng: [21, 3, 0], b_trans: [24, 3, 0], b_body: [25, 5, 1], chairs: [32, 6, 0], sofa: [27, 3, 0] };
    for (const t in spots) if ((extra[t] || 0) > have(t)) k.obj(t, spots[t][0], spots[t][1], spots[t][2]);
    if (cnt('proj') > 3) k.obj('yard', 12, 15); if (cnt('sale') > 3) k.obj('sale', 12, 21);
    cache = null; S.slotCar = {};
    const fresh = {}; for (const s of N.slots()) (fresh[s.kind] = fresh[s.kind] || []).push(s);
    const take = kinds => { for (const kk of kinds) for (const s of fresh[kk] || []) if (!S.slotCar[s.id]) return s; return null; };
    const kindOf = {}; for (const s of oldSlots) kindOf[s.id] = s.kind;
    for (const id in S.cars) {
      const c = S.cars[id], kk = c.slot ? kindOf[c.slot] : (c.dest && c.dest !== 'exit' ? kindOf[c.dest] : null), was = c.lot || c.slot || c.mv;
      c.mv = null; c.push = null; c.dest = null; c.home = null; c.slot = null;
      if (!((was || kk) && !c.away && (c.owner === 'player' || c.owner === 'client'))) { c.lot = false; continue; }
      const order = { bay: ['bay', 'yard', 'park', 'proj'], yard: ['yard', 'park', 'proj'], park: ['park', 'yard', 'proj'], proj: ['proj', 'yard', 'park', 'sale'], sale: ['sale', 'proj', 'yard'] }[kk || (c.owner === 'player' ? 'proj' : 'park')];
      const s = take(order);
      if (s) { c.slot = s.id; S.slotCar[s.id] = c.id; c.x = s.x; c.y = s.y; c.ang = s.r ? 0 : -Math.PI / 2; c.lot = true; const o = c.order && S.orders[c.order]; if (o) o.arrived = true; }
      else { if (c.order && S.orders[c.order]) delete S.orders[c.order]; if (c.owner === 'client') delete S.cars[id]; else c.lot = false; }
    }
    delete S.upg.bay3; delete S.upg.bay4; delete S.upg.lot2; S.upg.waiting = N.has('chairs'); S.upg.rest = N.has('sofa');
  };
})(globalThis.WW);
