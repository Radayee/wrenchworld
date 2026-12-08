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
    0: [{ model: 'caprio', year: 1980, q: 'junk', gone: ['wheels', 'block', 'head', 'gearbox', 'interior'], note: 'Брошена на стоянке: без колёс, мотора и коробки, салон выпотрошен. Годится на запчасти.' },
        { model: 'valiance', year: 1974, q: 'junk', gone: ['glass', 'lights', 'interior', 'battery', 'alt'], note: 'Сгнившая на стоянке Valiance: стёкол и света нет, кузов в дырах. Донор.' },
        { model: 'pony', year: 1976, q: 'junk', gone: ['block', 'head', 'gasket', 'fuel', 'wheels'], note: 'Пустой кузов Pony на кирпичах: мотор и колёса кто-то снял до тебя.' }],
    2: [{ model: 'belrey', year: 1956, q: 'project', note: 'Belrey 56 под рваной плёнкой в недострое: культовая машина, ржавая, но целая. Восстановимо.' },
        { model: 's300d', year: 1982, q: 'project', note: 'Люксовый дизельный седан простоял в недострое лет пять: сел, закис, но кузов живой.' }],
    6: [{ model: 'firebolt', year: 1979, q: 'wreck', vandal: 1, note: 'Остался в шоуруме бывшего дилера: спортивный Firebolt, разбит вандалами — стёкла, фары, салон, панели. Хлам, но с характером.' }],
    8: [{ model: 'rabbit', year: 1981, q: 'project', cheap: 1, note: 'Дешёвый старый эконом, стоял в цеху соседа. Ничего особенного, но на ходу будет быстро.' },
        { model: 'kay', year: 1983, q: 'project', cheap: 1, note: 'Обычный Kay 83, брошен в цеху соседа. Простой, дешёвый, чинится легко.' }]
  };
})(globalThis.WW);
