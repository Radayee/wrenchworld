// WRENCHWORLD v6.1 — промзона 3×3: сценарий «Три в одну», покупка соседних участков, размеры карты при загрузке
(function (WW) {
  'use strict';
  const U = WW.U, D = WW.D, G = WW.G, N = WW.N, C = WW.C;
  // 20 новых декораций: красота двора, клиенты в очереди ждут охотнее
  const DD = { g: 'Декор и участок' }, dec = (id, n, i, cost, w, h, beauty, solid, d) => { D.build[id] = Object.assign({ n, i, cost, w, h, beauty, d: d + ' Красота ' + (beauty > 0 ? '+' : '') + beauty + '.' }, DD, solid ? { solid: 1 } : {}); };
  dec('flowerbed', 'Клумба', '🌷', 45, 2, 1, 2, 0, 'Тюльпаны летом, бархатцы осенью.');
  dec('hedge', 'Живая изгородь', '🌿', 60, 3, 1, 1, 1, 'Прячет бочки от глаз клиентов.');
  dec('palm', 'Пальма в кадке', '🌴', 85, 1, 1, 2, 1, 'Немного Флориды в промзоне.');
  dec('hydrant', 'Пожарный гидрант', '🧯', 40, 1, 1, 0, 1, 'Пожарный инспектор доволен.');
  dec('mailbox', 'Почтовый ящик', '📫', 25, 1, 1, 0, 1, 'Счета приходят сами.');
  dec('neon', 'Неоновая вывеска OPEN', '🔆', 240, 2, 1, 2, 1, 'Горит вечером, видно с улицы.');
  dec('flagpole', 'Флагшток', '🏳', 120, 1, 1, 2, 1, 'Звёзды и полосы над мастерской.');
  dec('picnic', 'Стол для пикника', '🧺', 90, 2, 2, 1, 1, 'Обед на свежем воздухе.');
  dec('umbrella', 'Столик под зонтом', '⛱', 130, 2, 2, 2, 1, 'Клиенты пьют кофе в тени.');
  dec('oilcans', 'Пирамида масляных банок', '🛢', 35, 1, 1, 1, 1, 'Витрина и запас сразу.');
  dec('tireplanter', 'Шина-клумба', '🌼', 20, 1, 1, 1, 0, 'Старая покрышка, крашеная в белый.');
  dec('gnome', 'Садовый гном', '🧙', 15, 1, 1, 1, 0, 'Смотрит за двором ночью.');
  dec('bikerack', 'Велопарковка', '🚲', 55, 2, 1, 0, 1, 'Для механиков без машины.');
  dec('phonebooth', 'Телефонная будка', '☎', 160, 1, 1, 1, 1, 'Клиент позвонит жене, что задерживается.');
  dec('newsbox', 'Газетный автомат', '📰', 70, 1, 1, 0, 1, 'Свежий номер за четвертак.');
  dec('sculpture', 'Скульптура из блока V8', '🗿', 300, 1, 1, 3, 1, 'Сварщик постарался.');
  dec('birdbath', 'Поилка для птиц', '🐦', 50, 1, 1, 1, 1, 'Утром тут шумно.');
  dec('lights', 'Гирлянда лампочек', '💡', 75, 3, 1, 2, 0, 'Вечером двор как ярмарка.');
  dec('pallets', 'Штабель поддонов', '🪵', 10, 2, 1, -1, 1, 'Пригодится. Наверное.');
  dec('clock', 'Уличные часы', '🕰', 190, 1, 1, 2, 1, 'Клиенты видят, что ты не опаздываешь.');
  D.DECOR61 = ['flowerbed', 'hedge', 'palm', 'hydrant', 'mailbox', 'neon', 'flagpole', 'picnic', 'umbrella', 'oilcans', 'tireplanter', 'gnome', 'bikerack', 'phonebooth', 'newsbox', 'sculpture', 'birdbath', 'lights', 'pallets', 'clock'];
  // полка с трофеями в зале приёмки: сначала пустая, кубки появляются с достижениями
  D.build.trophies = { n: 'Полка с трофеями', i: '🏆', cost: 140, w: 3, h: 1, solid: 1, beauty: 1, g: 'Мебель', d: 'Стоит в зале приёмки. Каждое достижение — кубок на полке, клиенты видят, к кому приехали.' };
  N.autoTrophies = function () {
    const S = WW.S, m = S.map; if (!m || m.objs.some(o => o.t === 'trophies')) return false;
    const desk = m.objs.find(o => o.t === 'desk'); if (!desk) return false;
    let best = null;
    for (let dy = -6; dy <= 6; dy++) for (let dx = -8; dx <= 8; dx++) for (const r of [0, 1]) {
      const p = N.snap('trophies', desk.x + dx, desk.y + dy, r); if (N.canPlace('trophies', p[0], p[1], r) !== '') continue; const sz0 = N.size('trophies', r); let bad = false; for (let k = 0; k < Math.max(sz0[0], sz0[1]); k++) { const tx = Math.floor(p[0] - sz0[0] / 2 + (sz0[0] > 1 ? k : 0) + .5), ty = Math.floor(p[1] - sz0[1] / 2 + (sz0[1] > 1 ? k : 0) + .5); if (N.isRoad(tx, ty) || N.zoneAt && N.zoneAt(tx, ty) === 'service') bad = true; } if (bad) continue;
      const d = Math.hypot(p[0] - desk.x, p[1] - desk.y) + (N.indoor && !N.indoor(p[0], p[1]) ? 20 : 0); if (!best || d < best.d) best = { p, r, d };
    }
    if (!best) return false;
    const sz = N.size('trophies', best.r); m.objs.push({ id: m.nid++, t: 'trophies', x: best.p[0], y: best.p[1], r: best.r }); N.sync(); return true;
  };
  const baseNew = G.newGame; G.newGame = function (scnId, seed, siteId) {
    const sc = D.scenarios[scnId]; if (sc && sc.site) siteId = sc.site;
    const S = baseNew.call(this, scnId, seed, siteId);
    if (scnId === 'build94') {
      const put = (o, kinds) => { const car = C.gen(Object.assign({ owner: 'player' }, o)); car.note = o.note; car.cost = 0; car.title = o.title || 'clean'; C.reveal(car, { nodes: { panels: 30, interior: 30, wheels: 35 }, rust: { farch: 30, rarch: 30, doors: 30 } }, 10, true); const sl = G.freeSlot(kinds); if (sl) G.place(car, sl.id); return car; };
      put({ model: 'workhorse', year: 1994, quality: 'private', note: 'Рабочий пикап: возить детали, тянуть прицеп. Состояние среднее.' }, ['yard']);
      put({ model: 'n240', year: 1994, quality: 'private', title: 'clean', rustSet: { farch: 16, rarch: 22, sills: 14, floor: 6 }, note: 'Nisora 240 с чистыми документами. Лёгкая ржавчина на арках — это база для сборки.' }, ['proj', 'yard']);
      for (const [k, ins] of [[1, 52], [2, 38]]) put({ model: 'n240', year: 1994, quality: 'junk', title: 'salvage', set: { panels: 6, interior: ins, alt: 86, start: 82, fpump: 80, ign: 84, ecu: 88, battery: 70, gauges: 80, hvac: 75, glass: 40, block: 62 + k * 6, head: 66, gearbox: 70 }, rustSet: { farch: 70, rarch: 78, sills: 82, floor: 60, frame: 35, doors: 65 }, note: 'Донор №' + k + ': кузов в хлам, документы «восстановленная». Навесное живое, салон частично.' }, ['yard']);
      G.note('Цель: собери из трёх Nisora 240 одну на 90–95% — чистые документы у первой, остальное снимай с доноров.', 'story');
    }
    N.autoTrophies();
    return S;
  };
  const baseLoad = G.load; G.load = function () { const r = baseLoad.apply(this, arguments); const S = WW.S; if (S && S.map) N.dims(S.map); if (S && S.set && !S.v61fast) { S.v61fast = 1; S.set.fast = false; N.autoTrophies(); } return r; };   // «срочно» больше не по умолчанию
})(globalThis.WW);
