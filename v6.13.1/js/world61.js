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
    if(scnId==="build94"&&!siteId)siteId="ind3";const sc = D.scenarios[scnId]; if (sc && sc.site) siteId = sc.site;
    const S = baseNew.call(this, scnId, seed, siteId);
    if (scnId === 'build94'||sc?.career) {
      // ухудшаем всё, что не мешает ехать, пока машина не станет стоить не больше cap; ходовые узлы держим живыми
      G.cheapen = function (car, cap) {
        const keep = new Set(['block', 'start', 'battery'].concat(Object.keys(D.vital || {}), Object.keys(D.stuck || {}))), ids = Object.keys(car.nodes).filter(id => !keep.has(id));
        const worth = () => Math.max(C.value(car, 't'), C.value(car));
        for (let k = 0; k < 400 && worth() > cap; k++) { const n = car.nodes[U.pick(ids)]; if (n && n.t != null) n.t = Math.max(8, n.t - 12); if (car.rust) for (const rid in car.rust) if (car.rust[rid] && car.rust[rid].r != null && U.chance(.3)) car.rust[rid].r = Math.min(70, car.rust[rid].r + 6); }
        car.faults = car.faults.filter(f => !D.sym[f.sym].norun);
        for (const id of ['block', 'start', 'battery']) if (car.nodes[id] && car.nodes[id].t < 30) car.nodes[id].t = 30;
        for (const id in (D.stuck || {})) { const n = car.nodes[id]; if (n && !n.gone && n.t < D.stuck[id] + 8) n.t = D.stuck[id] + 8; }
        for (const id in (D.vital || {})) { const n = car.nodes[id]; if (n) n.gone = false; }
        return worth();
      };
      const put = (o, kinds) => { const car = C.gen(Object.assign({ owner: 'player' }, o)); car.note = o.note; car.cost = 0; car.title = o.title || 'clean'; C.reveal(car, { nodes: { panels: 30, interior: 30, wheels: 35 }, rust: { farch: 30, rarch: 30, doors: 30 } }, 10, true); const sl = G.freeSlot(kinds); if (sl) G.place(car, sl.id); return car; };
      // v6.1.1: цвет каждой Nisora случайный из палитры 1994 года, у трёх машин он разный; Math.random — чтобы не повторялся от партии к партии
      const pal94 = (D.paint.find(p => 1994 <= p.to) || D.paint[D.paint.length - 1]).c.slice(), colors94 = []; while (colors94.length < 3 && pal94.length) colors94.push(pal94.splice(Math.floor(Math.random() * pal94.length), 1)[0]);
      const tint = (car, i) => { const c = colors94[i % colors94.length]; if (c) { car.colorName = c[0]; car.color = c[1]; } return car; };
      // v6.9.2: рабочий пикап — старый и битый, но на ходу; стоит не больше $3,000
      { const pk = put({model:'goblin',year:1976,quality:'private',title:'salvage',note:'После ДТП. Разъездная машина.'},['yard']);
        pk.courier=true; for(const z of Object.values(pk.rust))z.r=U.ri(35,72);
        for(const [id,color] of Object.entries({hood:'#99513d',fl:'#7096af',dfl:'#ddd7ae'})) if(pk.body?.[id])Object.assign(pk.body[id],{color,orig:false,dent:24,rust:32});
        G.cheapen(pk,950);
      }
      // v6.2: три машины дополняют друг друга, ни одна одна не едет. Чистая — голый неплохой кузов без двигателя и навесного, коробка убита.
      // Донор А — живой двигатель с навесным, но салон и коробка мёртвые. Донор Б — мёртвый двигатель, зато живые коробка и салон. Кузова доноров не восстановить.
      if(!sc?.career){
      const ENG = ['block', 'head', 'gasket', 'timing', 'turbo', 'intake', 'manifold', 'fuel', 'fpump', 'ign', 'plugs', 'mounts', 'cool', 'wpump', 'thermo', 'oilpump', 'lube', 'exh', 'alt', 'start', 'ecu'];
      const shell = tint(put({ model: 'n240', year: 1994, quality: 'private', title: 'clean', set: { panels: 86, interior: 46, glass: 72, gearbox: 16, clutch: 22 }, rustSet: { farch: 14, rarch: 18, sills: 12, floor: 5, doors: 10 }, note: 'Nisora 240 с чистыми документами: хороший кузов без двигателя и навесного, коробка убита. Это база для сборки.' }, ['proj', 'yard']), 0);
      for (const id of ENG) { const n = shell.nodes[id]; if (!n) continue; n.gone = true; n.t = 0; n.lo = 0; n.hi = 0; n.known = true; }
      shell.faults = shell.faults.filter(f => shell.nodes[f.node] && !shell.nodes[f.node].gone); shell.incomplete = 'noengine';
      const DON = {
        1: { set: { panels: 5, interior: 14, gauges: 34, hvac: 30, glass: 24, gearbox: 14, clutch: 18, block: 92, head: 90, gasket: 88, fuel: 90, ign: 93, cool: 88, lube: 86, exh: 80, alt: 92, start: 90, fpump: 92, ecu: 94, turbo: 88, timing: 86, intake: 90, manifold: 88, plugs: 90, wpump: 90, thermo: 90, oilpump: 88, mounts: 82, battery: 40 }, note: 'Донор А: двигатель с навесным живой, но салон и коробка мёртвые, кузов в хлам, документы «восстановленная».' },
        2: { set: { panels: 6, interior: 92, gauges: 90, hvac: 88, glass: 92, gearbox: 93, clutch: 88, block: 8, head: 12, gasket: 5, fuel: 30, ign: 34, cool: 28, lube: 20, exh: 36, alt: 34, start: 26, fpump: 28, ecu: 60, battery: 20 }, note: 'Донор Б: коробка, салон и стёкла живые, двигатель убит, кузов в хлам, документы «восстановленная».' } };
      for (const k of [1, 2]) tint(put({ model: 'n240', year: 1994, quality: 'junk', title: 'salvage', set: DON[k].set, rustSet: { farch: 76, rarch: 82, sills: 86, floor: 72, frame: 58 + k * 2, doors: 72 }, note: DON[k].note }, ['yard']), k);
      if(S.site!=='pops')G.note('Цель: собери из трёх Nisora 240 одну на 90–95%. Кузов с чистыми документами у первой, двигатель с навесным у донора А, коробка и салон у донора Б. Целиком чинить доноров не стоит.', 'story');
    }
    }
    N.autoTrophies();
    return S;
  };
  const baseLoad = G.load; G.load = function () { const r = baseLoad.apply(this, arguments); const S = WW.S; if (S && S.map) N.dims(S.map); if (S && S.set && !S.v61fast) { S.v61fast = 1; S.set.fast = false; N.autoTrophies(); } return r; };   // «срочно» больше не по умолчанию
})(globalThis.WW);
