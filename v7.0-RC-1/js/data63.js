// WRENCHWORLD v6.3 — данные: декорации пустырей и путей (не строятся игроком), машины на чужих участках.
(function (WW) {
  const D = WW.D;
  Object.assign(D.build, {
    sleepers:  { n: 'Штабель старых шпал', w: 3, h: 1, solid: 1, hide: 1 },
    gravel:    { n: 'Куча щебня', w: 2, h: 2, solid: 1, hide: 1 },
    signal:    { n: 'Железнодорожный светофор', w: 1, h: 1, solid: 1, hide: 1 },
    container: { n: 'Ржавый морской контейнер', w: 6, h: 2, solid: 1, hide: 1 },
    wagon_old: { n: 'Брошенный товарный вагон', w: 10, h: 2, solid: 1, hide: 1 }
  });
  // машины на ещё не купленных участках промзоны: видны сразу, достаются вместе с участком (все не моложе 1984 года)
  D.plotCars = {
    0: [{ model: 'wapiti', year: 1980, q: 'junk', gone: ['wheels', 'block', 'head', 'gearbox', 'interior'], note: 'Брошена на стоянке: без колёс, мотора и коробки, салон выпотрошен. Годится на запчасти.' },
        { model: 'firebolt', year: 1974, q: 'junk', gone: ['glass', 'lights', 'interior', 'battery', 'alt'], note: 'Сгнившая на стоянке Firebolt: стёкол и света нет, кузов в дырах. Донор.' },
        { model: 'bug', year: 1976, q: 'junk', gone: ['block', 'head', 'gasket', 'fuel', 'wheels'], note: 'Пустой кузов Bug на кирпичах: мотор и колёса кто-то снял до тебя.' }],
    2: [{ model: 'bug', year: 1961, q: 'wreck', rusty: 1, gone: ['glass', 'interior', 'hl_fl', 'battery', 'gauges', 'wheels'], off: ['hood', 'fr', 'dfl', 'rbump'], note: 'Жук без капота, правого крыла и левой двери: стёкол, салона и колёс нет, весь в ржавчине. Стоит в недострое с шестидесятых. Донор и память.' },
        { model: 'modela', year: 1929, q: 'wreck', rusty: 1, gone: ['head', 'gasket', 'intake', 'manifold', 'fuel', 'ign', 'plugs', 'glass', 'interior'], off: ['hood', 'fl', 'dfr', 'trunk'], note: 'Самая старая машина в округе: Model A 1929 без капота и без всего, что выше блока цилиндров — головки, впуска, карбюратора и зажигания. Кузов в дырах. Музейный хлам.' }],
    6: [{ model: 'firebolt', year: 1979, q: 'wreck', vandal: 1, note: 'Остался в шоуруме бывшего дилера: спортивный Firebolt, разбит вандалами — стёкла, фары, салон, панели. Хлам, но с характером.' }],
    8: [{ model: 'haul', year: 1981, q: 'project', cheap: 1, note: 'Дешёвый старый эконом, стоял в цеху соседа. Ничего особенного, но на ходу будет быстро.' },
        { model: 'wapiti', year: 1983, q: 'project', cheap: 1, note: 'Обычный Wapiti 83, брошен в цеху соседа. Простой, дешёвый, чинится легко.' }]
  };
})(globalThis.WW);
