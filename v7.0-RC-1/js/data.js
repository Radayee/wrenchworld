// WRENCHWORLD — данные (defs): узлы, симптомы, тесты, модели, люди, апгрейды, карта.
(function (WW) {
  const D = WW.D = {};

  // ---------- 24 узла v1 (GDD, раздел 5) ----------
  // rep/repl — нормо-часы ремонта и замены; part — цена OEM-детали в $1988 для «средней» машины
  // life — износ на 100 тыс. миль; age — износ в год; w — вес в классе состояния
  D.nodes = {
    block:   { n: 'Блок и ШПГ', g: 'Двигатель', sk: 'eng', rep: 8, repl: 14, part: 620, life: 30, age: .2, w: 3, crit: 1 },
    head:    { n: 'ГБЦ и ГРМ', g: 'Двигатель', sk: 'eng', rep: 3.5, repl: 6, part: 230, life: 32, age: .3, w: 2, crit: 1 },
    gasket:  { n: 'Прокладка ГБЦ', g: 'Двигатель', sk: 'eng', rep: 0, repl: 5.5, part: 48, life: 34, age: .4, w: 1.5, crit: 1 },
    fuel:    { n: 'Топливная система', g: 'Двигатель', sk: 'eng', rep: 1.2, repl: 1.6, part: 115, life: 42, age: .6, w: 1, wear: 1 },
    ign:     { n: 'Зажигание', g: 'Двигатель', sk: 'elec', rep: .6, repl: .9, part: 58, life: 60, age: .5, w: 1, wear: 1 },
    cool:    { n: 'Охлаждение', g: 'Двигатель', sk: 'eng', rep: 1, repl: 1.8, part: 96, life: 45, age: .7, w: 1, wear: 1 },
    lube:    { n: 'Смазка и уплотнения', g: 'Двигатель', sk: 'eng', rep: 1.5, repl: 3, part: 62, life: 45, age: .7, w: 1 },
    exh:     { n: 'Впуск и выпуск', g: 'Двигатель', sk: 'chassis', rep: 1, repl: 1.6, part: 125, life: 50, age: 1.0, w: 1, wear: 1, rusty: 1 },
    turbo:   { n: 'Турбина', g: 'Двигатель', sk: 'eng', rep: 2.5, repl: 3.5, part: 520, life: 55, age: .4, w: 1.5, only: 'turbo' },
    clutch:  { n: 'Сцепление', g: 'Трансмиссия', sk: 'trans', rep: 0, repl: 4, part: 145, life: 58, age: .1, w: 1, wear: 1 },
    gearbox: { n: 'Коробка', g: 'Трансмиссия', sk: 'trans', rep: 5, repl: 6, part: 490, life: 34, age: .2, w: 2.5, crit: 1 },
    drive:   { n: 'Привод', g: 'Трансмиссия', sk: 'trans', rep: 1.5, repl: 2.5, part: 155, life: 30, age: .2, w: 1 },
    transfer:{ n: 'Раздатка', g: 'Трансмиссия', sk: 'trans', rep: 2, repl: 3.5, part: 310, life: 26, age: .2, w: 1, only: '4x4' },
    fsusp:   { n: 'Передняя подвеска', g: 'Ходовая', sk: 'chassis', rep: 1.5, repl: 2.8, part: 165, life: 50, age: .5, w: 1, rusty: 1 },
    rsusp:   { n: 'Задняя подвеска', g: 'Ходовая', sk: 'chassis', rep: 1, repl: 1.8, part: 112, life: 40, age: .5, w: 1, rusty: 1 },
    steer:   { n: 'Рулевое', g: 'Ходовая', sk: 'chassis', rep: 1.2, repl: 2.5, part: 172, life: 36, age: .3, w: 1 },
    brakes:  { n: 'Тормоза', g: 'Ходовая', sk: 'chassis', rep: .8, repl: 1.6, part: 88, life: 62, age: .6, w: 1.2, wear: 1, rusty: 1 },
    start:   { n: 'Пуск и зарядка', g: 'Электрика', sk: 'elec', rep: .5, repl: .8, part: 76, life: 50, age: 1.2, w: 1, wear: 1 },
    wiring:  { n: 'Проводка и ЭБУ', g: 'Электрика', sk: 'elec', rep: 2, repl: 5, part: 205, life: 12, age: 1.0, w: 1 },
    lights:  { n: 'Свет и приборы', g: 'Электрика', sk: 'elec', rep: .5, repl: .8, part: 42, life: 20, age: .8, w: .6 },
    panels:  { n: 'Кузов: итог по панелям', g: 'Кузов', sk: 'body', stat: 1, rep: 0, repl: 0, part: 260, life: 14, age: 1.4, w: 2.5 },
    frame:   { n: 'Силовой кузов и рама', g: 'Кузов', sk: 'body', rep: 6, repl: 0, part: 500, life: 0, age: 0, w: 3 },
    interior:{ n: 'Салон', g: 'Кузов', sk: 'body', rep: 2, repl: 4, part: 185, life: 22, age: 1.1, w: 1.5 },
    wheels:  { n: 'Колёса и шины', g: 'Колёса', sk: 'chassis', rep: .5, repl: .8, part: 185, life: 62, age: .9, w: 1, wear: 1 }
  };
  D.nodeIds = Object.keys(D.nodes);
  D.groups = ['Двигатель', 'Трансмиссия', 'Ходовая', 'Электрика', 'Кузов', 'Колёса'];

  // ржавчина по 6 зонам
  D.rust = {
    farch: { n: 'Передние арки и крылья', bias: 1.0 },
    rarch: { n: 'Задние арки и крылья', bias: 1.25 },
    sills: { n: 'Пороги', bias: 1.3, struct: 1 },
    floor: { n: 'Пол', bias: .9, struct: 1 },
    frame: { n: 'Рама и лонжероны', bias: .75, struct: 1 },
    doors: { n: 'Низ дверей и багажника', bias: 1.0 }
  };
  D.rustIds = Object.keys(D.rust);

  // состояние: метка и цвет заливки
  D.cond = [
    { min: 85, n: 'Отлично', c: '#4CAF50' }, { min: 60, n: 'Норма', c: '#9CCC65' }, { min: 40, n: 'Изношен', c: '#FBC02D' },
    { min: 20, n: 'Плохо', c: '#FB8C00' }, { min: 1, n: 'Критично', c: '#E53935' }, { min: -1, n: 'Сломано', c: '#212121' }
  ];
  D.condOf = v => D.cond.find(c => v >= c.min);
  D.FAULT = 45; // ниже — узел даёт симптом

  // грейды деталей (Автотамагочи + GDD раздел 11)
  D.grades = {
    used:  { n: 'Б/у с разборки', short: 'Б/у', c: '#9AA0A6', icon: '▢', price: .3, st: [18, 85], wear: 2.0, reps: 3, gain: [1, 30], bq: -5, dud: .1 },
    econ:  { n: 'Эконом', short: 'Эконом', c: '#cfcfc4', icon: '◻', price: .65, st: [76, 95], wear: 1.3, reps: 4, gain: [15, 40], bq: 0, dud: .07 },
    oem:   { n: 'OEM (стандарт)', short: 'OEM', c: '#F2F2F2', icon: '◇', price: 1.0, st: [92, 100], wear: 1.0, reps: 5, gain: [20, 50], bq: 5, dud: .015 },
    sport: { n: 'Премиум', short: 'Премиум', c: '#3B82F6', icon: '◆', price: 2.1, st: [98, 100], wear: .75, reps: 7, gain: [40, 70], bq: 8, dud: 0 },
    race:  { n: 'Гоночный', short: 'Гонка', c: '#D4A72C', icon: '★', price: 4.5, st: [100, 100], wear: .5, reps: 10, gain: [60, 90], bq: 8, dud: 0 }
  };


  // ---------- симптомы → вероятные причины (GDD раздел 6) ----------
  D.sym = {
    blue_smoke: { n: 'Синий дым из выхлопа', v: 'Дымит сзади, сосед уже ругается', c: { block: 5, head: 3, lube: 1, turbo: 3 }, smoke: '#7d8fb8' },
    white_smoke:{ n: 'Белый сладкий дым, уходит антифриз', v: 'Из трубы пар, а печка чем-то сладким пахнет', c: { gasket: 6, head: 2, cool: 1 }, smoke: '#f0f0f0' },
    overheat:   { n: 'Перегрев', v: 'Стрелка лезет в красное, из-под капота пар', c: { cool: 6, gasket: 3, start: 1 }, steam: 1 },
    cold_knock: { n: 'Стук на холодную', v: 'С утра что-то стучит, потом вроде проходит', c: { block: 3, head: 4, exh: 3 } },
    no_start:   { n: 'Крутит, но не заводится', v: 'Жужжит-жужжит и не схватывает', c: { fuel: 5, ign: 5, wiring: 2, block: 1 }, norun: 1 },
    no_crank:   { n: 'Не крутит стартером', v: 'Поворачиваю ключ — и тишина', c: { start: 6, wiring: 3, block: .8 }, norun: 1 },
    misfire:    { n: 'Троит, трясётся на холостых', v: 'Трясётся как стиральная машина', c: { ign: 6, fuel: 3, head: 2, wiring: 1 }, shake: 1 },
    oil_leak:   { n: 'Течь масла', v: 'На подъездной дорожке пятна', c: { lube: 6, block: 1.5, gearbox: 2, steer: 1.5 }, puddle: '#4a3524' },
    loud_exh:   { n: 'Громкий выхлоп', v: 'Ревёт как трактор', c: { exh: 6, head: 2, gasket: 1.5 } },
    slip:       { n: 'Пробуксовка: обороты растут, машина не едет', v: 'Газую, а она не едет', c: { clutch: 6, gearbox: 4 } },
    gear_grind: { n: 'Рывки и хруст при переключении', v: 'Передачи втыкаются с хрустом', c: { gearbox: 6, clutch: 3 } },
    whine:      { n: 'Вой на скорости', v: 'Сзади воет, чем быстрее — тем громче', c: { drive: 6, wheels: 2, gearbox: 1 } },
    knock_bumps:{ n: 'Стук на ямах', v: 'На кочках гремит, будто в багажнике кастрюли', c: { fsusp: 6, rsusp: 3, steer: 2 } },
    pull:       { n: 'Уводит в сторону', v: 'Отпускаю руль — едет в кювет', c: { wheels: 4, brakes: 3, fsusp: 2, steer: 2 } },
    vibration:  { n: 'Вибрация на 60 миль/ч', v: 'На трассе руль бьёт в руки', c: { wheels: 6, drive: 3, fsusp: 1 } },
    play:       { n: 'Люфт руля, воет ГУР', v: 'Руль болтается и воет', c: { steer: 6, fsusp: 3, wheels: 1.5 } },
    brake_bad:  { n: 'Скрип тормозов, педаль проваливается', v: 'Тормозит через раз и скрипит', c: { brakes: 6, wheels: 2, fsusp: 1.5, steer: 1 } },
    battery:    { n: 'Садится аккумулятор', v: 'Каждое утро прикуриваю', c: { start: 6, wiring: 3, lights: 1 } },
    gremlin:    { n: 'Плавающий глюк электрики', v: 'Дворники включаются сами, это нормально?', c: { wiring: 6, lights: 3, start: 1 } },
    lights_out: { n: 'Не горит свет, врут приборы', v: 'Фара не горит и бензин всегда «полный»', c: { lights: 7, wiring: 3 } },
    no_4wd:     { n: 'Не включается полный привод', v: 'Рычаг дёргаю, а толку нет', c: { transfer: 6, drive: 3, wiring: 2 } },
    body_dmg:   { n: 'Вмятины и сколы', v: 'Притёрли на парковке', c: { panels: 7, lights: 2, frame: 1 } },
    damp:       { n: 'Сырость и запах в салоне', v: 'Пахнет как в подвале', c: { interior: 6, panels: 2, cool: 2 } },
    no_boost:   { n: 'Нет наддува, свист', v: 'Раньше вжимало в кресло, теперь свистит', c: { turbo: 6, exh: 2, wiring: 1.5 } }
  };
  // обратный индекс: узел → симптомы
  D.nodeSyms = {};
  for (const s in D.sym) for (const nd in D.sym[s].c) (D.nodeSyms[nd] = D.nodeSyms[nd] || []).push(s);
  D.nodeSyms.frame = []; D.nodeSyms.interior = D.nodeSyms.interior || [];
  // каскады: поломка корня тянет за собой соседний узел — всплывает только при разборке
  D.cascade = { cool: ['gasket', 'head'], gasket: ['head', 'cool'], head: ['block', 'gasket'], clutch: ['gearbox'], gearbox: ['clutch', 'drive'], start: ['wiring'], fsusp: ['wheels', 'steer'], brakes: ['wheels'], lube: ['block'], fuel: ['ign'], ign: ['wiring'], drive: ['rsusp'], steer: ['fsusp'], turbo: ['lube'], exh: ['head'], wiring: ['lights', 'start'], rsusp: ['drive'], wheels: ['fsusp'], transfer: ['drive'] };

  // ---------- методы осмотра и тесты (туман над машиной) ----------
  D.tests = {
    walk:  { n: 'Осмотр вокруг машины', min: 10, nodes: { panels: 25, interior: 25, wheels: 25, lights: 20, lube: 30 }, rust: { farch: 22, rarch: 22, doors: 22, sills: 30 } },
    drive: { n: 'Тест-драйв', min: 20, run: 1, nodes: { block: 20, gearbox: 20, clutch: 20, drive: 20, fsusp: 20, rsusp: 22, steer: 20, brakes: 20, transfer: 20, exh: 22, turbo: 20 } },
    lift:  { n: 'Осмотр на подъёмнике', min: 30, bay: 1, nodes: { frame: 10, lube: 10, exh: 10, fsusp: 10, rsusp: 10, drive: 10, steer: 10, brakes: 10, transfer: 12, gearbox: 25, wheels: 10 }, rust: { sills: 8, floor: 8, frame: 8, farch: 12, rarch: 12, doors: 12 } },
    compr: { n: 'Компрессия и тест утечки', min: 40, tool: 'compr', nodes: { block: 8, head: 8, gasket: 8 } },
    elec:  { n: 'Проверка электрики пробником', min: 20, nodes: { start: 12, wiring: 14, lights: 10, ign: 16 } },
    fuelp: { n: 'Манометр топлива и искра', min: 15, nodes: { fuel: 10, ign: 10 } },
    coolt: { n: 'Опрессовка охлаждения', min: 20, nodes: { cool: 8, gasket: 16 } },
    scan:  { n: 'Мотор-тестер', min: 15, tool: 'tester', nodes: { ign: 5, fuel: 6, wiring: 7, start: 5, head: 15, turbo: 10 } },
    gauge: { n: 'Толщиномер', min: 10, tool: 'gauge', nodes: { panels: 4 }, special: 'accident' }
  };
  // стандартный набор тестов под симптом (для автодиагностики)
  D.symTests = {
    blue_smoke: ['drive', 'compr', 'lift'], white_smoke: ['coolt', 'compr'], overheat: ['coolt', 'elec'], cold_knock: ['drive', 'compr', 'lift'],
    no_start: ['fuelp', 'elec', 'scan'], no_crank: ['elec'], misfire: ['fuelp', 'scan', 'elec', 'compr'], oil_leak: ['lift'], loud_exh: ['lift', 'compr'],
    slip: ['drive'], gear_grind: ['drive', 'lift'], whine: ['drive', 'lift'], knock_bumps: ['lift'], pull: ['lift', 'drive'], vibration: ['lift', 'drive'],
    play: ['lift', 'drive'], brake_bad: ['lift', 'drive'], battery: ['elec', 'scan'], gremlin: ['elec', 'scan'], lights_out: ['elec'], no_4wd: ['lift', 'drive'],
    body_dmg: ['walk'], damp: ['walk'], no_boost: ['drive', 'scan']
  };

  // ---------- регламентные работы (без диагностики) ----------
  D.svc = {
    oil:    { n: 'Замена масла и фильтров', h: .5, part: 14, sk: 'eng', fx: { lube: [6, 96] } },
    tuneup: { n: 'ТО зажигания: свечи, провода, крышка', h: .9, part: 32, sk: 'elec', fx: { ign: [40, 90] } },
    pads:   { n: 'Тормозные колодки и прокачка', h: 1.2, part: 34, sk: 'chassis', fx: { brakes: [35, 92] } },
    tires:  { n: 'Комплект шин с балансировкой', h: 1.0, part: 190, sk: 'chassis', fx: { wheels: [70, 97] } },
    align:  { n: 'Балансировка и сход-развал', h: .8, part: 6, sk: 'chassis', fx: { wheels: [14, 90] } },
    season: { n: 'Подготовка к сезону: антифриз, АКБ, ремни', h: 1.1, part: 68, sk: 'eng', fx: { cool: [18, 92], start: [30, 90] } },
    insp:   { n: 'Осмотр перед дальней дорогой', h: .6, part: 0, sk: 'diag', fx: {}, inspect: 1 }
  };
  // работы только для своих машин
  D.own = {
    detail: { n: 'Детейлинг: мойка, химчистка, полировка', h: 2.5, part: 18, sk: 'body' },
    paint:  { n: 'Покраска всей машины: кузов, проёмы, моторный отсек', h: 16, part: 240, sk: 'body' },
    rust:   { n: 'Заплатка ржавчины', h: 2.6, part: 38, sk: 'body' }
  };
  // тюнинг v1
  D.tune = {
    intake:  { n: 'Впуск: коллектор и фильтр нулевого сопротивления', h: 1.5, part: 180, sk: 'eng', hp: .05, val: .025 },
    exhaust: { n: 'Выпуск: «паук» и прямоток', h: 2.5, part: 320, sk: 'chassis', hp: .07, val: .03 },
    carb:    { n: 'Четырёхкамерный карбюратор / чип', h: 2, part: 260, sk: 'eng', hp: .09, val: .03 },
    susp:    { n: 'Спортивная подвеска', h: 4, part: 420, sk: 'chassis', hp: 0, grip: .08, val: .035 },
    tires:   { n: 'Липкие шины', h: 1, part: 360, sk: 'chassis', hp: 0, grip: .1, val: .02 },
    diet:    { n: 'Снятие лишнего веса', h: 3, part: 0, sk: 'body', wt: -.06, val: -.02 }
  };

  // ---------- кривые стоимости (% от цены новой) ----------
  D.curves = {
    // v5.18: машина этого же года на вторичке уже не стоит как в салоне (−12–15% при выезде со стоянки дилера)
    cult: [[0, 86], [1, 78], [2, 70], [3, 60], [5, 46], [7, 36], [10, 26], [12, 22], [15, 20], [18, 22], [20, 26], [25, 38], [30, 55], [35, 70], [40, 80], [60, 96]],
    util: [[0, 88], [1, 83], [2, 76], [3, 69], [5, 58], [7, 49], [10, 38], [12, 33], [15, 27], [18, 24], [20, 22], [25, 20], [30, 20], [35, 21], [40, 22]],
    mass: [[0, 85], [1, 78], [2, 68], [3, 58], [5, 44], [7, 33], [10, 22], [12, 17], [15, 12], [18, 9], [20, 8], [25, 6], [30, 6], [35, 7], [40, 8]],
    // v5.18: люкс-седаны, которые падают в цене быстрее всех и так и не стали классикой (Jaguar XJ40: $44 000 новым, сегодня типично $6–11 тыс.)
    lux: [[0, 82], [1, 70], [2, 59], [3, 49], [4, 42], [5, 36], [7, 27], [10, 17], [12, 13], [15, 10], [18, 8], [20, 7], [25, 7], [30, 7], [40, 8]]
  };
  D.curveName = { cult: 'культовая', util: 'утилитарная', mass: 'массовая', lux: 'люкс, быстро дешевеет' };
  D.titles = {
    clean: { n: 'clean (чистый)', k: 1.0 }, rebuilt: { n: 'rebuilt (восстановлен)', k: .7 },
    salvage: { n: 'salvage (списан страховой)', k: .45 }, tmu: { n: 'TMU (пробег недостоверен)', k: .75 }
  };
  // $-индекс эпохи относительно 1988
  D.infl = y => Math.pow(1.035, y - 1988);
  D.marketRate = y => Math.round(40 * D.infl(y));

  // ---------- псевдо-марки и 20 машин v1 (GDD раздел 22) ----------
  // new88 — «цена новой» в долларах 1988 года; pm — множитель цены деталей; share — доля в парке
  const M = (id, make, name, y, body, o) => Object.assign({ id, make, name, y, body, layout: 'FR', curve: 'mass', pm: 1, share: 1, rust: 1, L: 4.6, W: 1.75, sig: [], tags: [] }, o);
  // Sprite order is shared by the four art sets. Keep retired definitions for old saves.
  D.fleet = Object.freeze(['covxj','belrey','bug','chief','firebolt','wapiti','skarv9','roadster','haul','modela']);
  D.models = {};
  const catalog = [
    M('modela', 'Halford', 'Model A', [1928, 1931], 'prewar', { eng: 'I4 3.3', hp: 40, wt: 2250, new88: 12500, curve: 'cult', pm: 1.6, rare: 1, share: .15, L: 3.9, W: 1.7,
      sig: [{ n: 'block', w: 3, t: 'залитые баббитом вкладыши' }, { n: 'brakes', w: 3, t: 'механические тормоза' }], tags: ['хот-род', 'находка в сарае'], role: 'находка в сарае, основа хот-рода' }),
    M('bug', 'Volkswerk', 'Bug', [1950, 1979], 'bug', { layout: 'RR', eng: 'оппозит 1.6 возд.', hp: 50, wt: 1800, new88: 7500, curve: 'cult', pm: .8, share: 3, L: 4.08, W: 1.55,
      sig: [{ n: 'cool', w: 3, t: 'ремень генератора крутит и вентилятор: порвался — перегрев' }, { n: 'frame', w: 2, t: 'ржавчина пола' }], tags: ['народный', 'учебная машина'], role: 'дешёвый вход, учебная машина' }),
    M('belrey', 'Corvan', 'Bel Rey', [1955, 1957], 'fin', { eng: 'V8 4.3', hp: 180, wt: 3300, new88: 24000, curve: 'cult', pm: 1.5, rare: 1, share: .15, L: 4.98, W: 1.88, two: 1,
      sig: [{ n: 'gearbox', w: 2, t: 'двухступенчатая АКПП' }, { n: 'frame', w: 3, t: 'ржавчина низа крыльев и пола' }], tags: ['классика', 'аукцион'], role: 'реставрация, аукцион классики' }),
    M('firebolt', 'Bellmore', 'Firebolt T/A', [1970, 1981], 'coupe', { eng: 'V8 6.6', hp: 200, wt: 3600, new88: 16000, curve: 'cult', pm: 1.1, share: 1.4, L: 5.0, W: 1.86, ttop: 1, decal: 1,
      sig: [{ n: 'interior', w: 3, t: 'течи съёмной крыши T-top' }, { n: 'panels', w: 2, t: 'ржавчина задних крыльев' }], tags: ['масл-кар', 'дрэг'], role: 'флип на моде, дрэг' }),
    M('square', 'Corvan', 'Square', [1973, 1987], 'pickup', { eng: 'V8 5.7', hp: 165, wt: 4100, new88: 11500, curve: 'util', pm: .9, share: 8, L: 5.4, W: 2.0, rust: 1.2,
      sig: [{ n: 'frame', w: 3, t: 'ржавчина углов кабины и порогов' }], tags: ['пикап', 'рабочая лошадка'], role: 'рабочая лошадка, кузовные работы' }),
    M('volund240', 'Volund', '240', [1975, 1993], 'wagon', { eng: 'I4 2.3', hp: 114, wt: 2950, new88: 17000, curve: 'util', pm: 1.3, share: 3, L: 4.79, W: 1.71, rust: .8,
      sig: [{ n: 'lube', w: 3, t: 'забитая вентиляция картера → течи масла' }], tags: ['кирпич', 'Junkyard 24'], role: 'постоянный клиент, Junkyard 24' }),
    M('c7', 'Trailmark', 'C7', [1976, 1986], 'jeep', { layout: '4x4', eng: 'I6 4.2', hp: 115, wt: 2700, new88: 11000, curve: 'util', pm: 1.0, share: 2, L: 3.9, W: 1.66, rust: 1.3,
      sig: [{ n: 'frame', w: 3, t: 'гниющая рама' }, { n: 'fuel', w: 2, t: 'капризный карбюратор' }], tags: ['внедорожник'], role: 'сезонный спрос, лифт-киты' }),
    M('caprio', 'Corvan', 'Caprio', [1977, 1990], 'sedan', { eng: 'V8 5.0', hp: 170, wt: 3650, new88: 13500, curve: 'mass', pm: .85, share: 12, L: 5.4, W: 1.92,
      sig: [{ n: 'gearbox', w: 3, t: 'ранние 4-ступенчатые АКПП' }, { n: 'lube', w: 1, t: 'течь прокладки впуска' }], tags: ['такси', 'полицейская', 'база лоурайдера'], role: 'такси, полиция, лоурайдер' }),
    M('stallion', 'Halford', 'Stallion', [1979, 1993], 'hatch', { eng: 'V8 5.0', hp: 205, wt: 3000, new88: 12500, curve: 'cult', pm: .9, share: 6, L: 4.56, W: 1.73, spoiler: 1,
      sig: [{ n: 'gearbox', w: 3, t: 'слабая 5-ступенчатая МКПП' }, { n: 'frame', w: 2, t: 'отрыв усилителей пола' }], tags: ['масл-кар', 'дрэг', 'тюнинг'], role: 'тюнинг, дрэг' }),
    M('haul', 'Tomiya', 'Haul', [1979, 1995], 'pickup', { eng: 'I4 2.4', hp: 100, wt: 2700, new88: 8500, curve: 'util', pm: 1.0, share: 5, L: 4.7, W: 1.69, rust: 1.1,
      sig: [{ n: 'head', w: 3, t: 'направляющие цепи ГРМ' }], tags: ['пикап', 'вечная'], role: 'надёжный флип, антипод детройтских' }),
    M('e3', 'Isar', 'E3', [1984, 1991], 'sedan', { eng: 'I6 2.5', hp: 168, wt: 2650, new88: 24000, curve: 'cult', pm: 1.7, share: 2, L: 4.33, W: 1.65, sport: 1,
      sig: [{ n: 'head', w: 3, t: 'ремень ГРМ рядной шестёрки' }, { n: 'cool', w: 1, t: 'пластиковый радиатор' }], tags: ['евро', 'автокросс'], role: 'евро-сервис, автокросс' }),
    M('wagonette', 'Monarch', 'Wagonette', [1984, 1995], 'van', { layout: 'FF', eng: 'I4 2.5', hp: 100, wt: 3100, new88: 12000, curve: 'mass', pm: .9, share: 9, L: 4.47, W: 1.77,
      sig: [{ n: 'gearbox', w: 3, t: 'электронная 4-ступенчатая АКПП' }], tags: ['минивэн', 'семейная'], role: 'семейный клиент, поток работы' }),
    M('chief', 'Trailmark', 'Chief', [1984, 2001], 'suv', { layout: '4x4', eng: 'I6 4.0', hp: 173, wt: 3100, new88: 15500, curve: 'util', pm: 1.0, share: 5, L: 4.24, W: 1.72,
      sig: [{ n: 'lube', w: 3, t: 'течь заднего сальника' }, { n: 'exh', w: 2, t: 'трещины выпускного коллектора' }], tags: ['SUV'], role: 'SUV-бум 90-х' }),
    M('roadster', 'Mazura', 'Roadster', [1990, 1997], 'roadster', { eng: 'I4 1.6', hp: 116, wt: 2150, new88: 14000, curve: 'cult', pm: 1.1, share: 3, L: 3.95, W: 1.67, popup: 1,
      sig: [{ n: 'block', w: 3, t: '«короткий носок» коленвала ранних моторов' }], tags: ['родстер', 'автокросс'], role: 'автокросс, спрос весной' }),
    M('n240', 'Nisora', '240', [1989, 1994], 'coupe', { eng: 'I4 2.4', hp: 140, wt: 2700, new88: 14500, curve: 'cult', pm: 1.1, share: 3, L: 4.52, W: 1.69, popup: 1,
      sig: [{ n: 'head', w: 3, t: 'успокоители цепи ГРМ' }], tags: ['JDM', 'дрифт'], role: 'свапы, тюнер-бум' }),
    M('civa', 'Hikari', 'Civa', [1992, 2000], 'hatch', { layout: 'FF', eng: 'I4 1.6', hp: 106, wt: 2300, new88: 11000, curve: 'cult', pm: .9, share: 8, L: 4.07, W: 1.7,
      sig: [{ n: 'wiring', w: 2, t: 'следы угона и «незаявленные» свапы' }], tags: ['тюнер'], role: 'дешёвый тюнинг, краденая история' }),
    M('sovereign', 'Halford', 'Sovereign', [1992, 2011], 'sedan', { eng: 'V8 4.6', hp: 200, wt: 4000, new88: 20000, curve: 'mass', pm: .9, share: 7, L: 5.39, W: 1.98,
      sig: [{ n: 'exh', w: 3, t: 'трещины пластикового впускного коллектора' }], tags: ['полиция', 'такси'], role: 'флоты, аукцион списанных' }),
    M('sora', 'Tomiya', 'Sora A80', [1993, 1998], 'coupe', { eng: 'I6 3.0 твин-турбо', hp: 320, wt: 3400, new88: 40000, curve: 'cult', pm: 1.8, share: .5, L: 4.51, W: 1.81, turbo: 1, spoiler: 1,
      sig: [{ n: 'turbo', w: 3, t: 'вакуумные шланги и клапаны системы двух турбин' }], tags: ['JDM', 'суперкар'], role: 'долгий флип, кино-бум' }),
    M('pilgrim', 'Monarch', 'Pilgrim', [2001, 2010], 'wagon', { layout: 'FF', eng: 'I4 2.4', hp: 150, wt: 3100, new88: 17000, curve: 'mass', pm: .9, share: 6, L: 4.29, W: 1.7,
      sig: [{ n: 'head', w: 3, t: 'ремень ГРМ' }, { n: 'gasket', w: 2, t: 'прокладка ГБЦ' }, { n: 'fsusp', w: 2, t: 'втулки передней подвески' }], tags: ['ретро-хэтч'], role: 'сервис 2000-х, ловушка для флиппера' }),
    M('imprex', 'Pleiad', 'Imprex WRX', [2002, 2007], 'sedan', { layout: '4x4', eng: 'оппозит 2.0 турбо', hp: 227, wt: 3100, new88: 24000, curve: 'cult', pm: 1.3, share: 2, L: 4.41, W: 1.73, turbo: 1, scoop: 1, spoiler: 1,
      sig: [{ n: 'gasket', w: 3, t: 'прокладки ГБЦ оппозита' }, { n: 'clutch', w: 2, t: 'износ сцепления' }], tags: ['ралли'], role: 'тюнинг 2000-х, автокросс' })
    ,M('stinger', 'Corvan', 'Stinger', [1982, 1992], 'coupe', { eng: 'V8 5.0', hp: 190, wt: 3300, new88: 14500, curve: 'cult', pm: .9, share: 5, L: 4.87, W: 1.85, ttop: 1, spoiler: 1,
      sig: [{ n: 'gearbox', w: 2, t: 'слабая АКПП за V8' }, { n: 'interior', w: 2, t: 'течи T-top и рассыпающийся пластик' }], tags: ['масл-кар', 'дрэг'], role: 'дешёвый масл-кар 80-х' }),
    M('arrow', 'Bellmore', 'Arrow', [1984, 1988], 'coupe', { layout: 'MR', eng: 'V6 2.8', hp: 135, wt: 2750, new88: 11500, curve: 'cult', pm: 1.1, share: 1.5, L: 4.2, W: 1.75, popup: 1,
      sig: [{ n: 'cool', w: 3, t: 'длинные трубки охлаждения: перегрев и пожары ранних моторов' }, { n: 'wiring', w: 2, t: 'проводка в моторном отсеке' }], tags: ['среднемоторная', 'кит-кар'], role: 'странный и культовый' }),
    M('workhorse', 'Halford', 'Workhorse', [1980, 1996], 'pickup', { eng: 'I6 4.9', hp: 150, wt: 4000, new88: 12000, curve: 'util', pm: .85, share: 10, L: 5.4, W: 2.0, rust: 1.2,
      sig: [{ n: 'frame', w: 2, t: 'ржавчина арок и углов кабины' }, { n: 'fuel', w: 2, t: 'двойные баки: клапан переключения' }], tags: ['пикап', 'рабочая лошадка'], role: 'самый массовый пикап' }),
    M('meridian', 'Halford', 'Meridian', [1986, 1995], 'sedan', { layout: 'FF', eng: 'V6 3.0', hp: 140, wt: 3100, new88: 13500, curve: 'mass', pm: .85, share: 9, L: 4.79, W: 1.8,
      sig: [{ n: 'gearbox', w: 3, t: 'АКПП сыплется к 80 тыс. миль' }, { n: 'gasket', w: 2, t: 'прокладки ГБЦ V6 3.8' }], tags: ['семейная', 'флот'], role: 'поток работы 90-х' }),
    M('wapiti', 'Ameri', 'Wapiti', [1980, 1988], 'wagon', { layout: '4x4', eng: 'I6 4.2', hp: 110, wt: 3400, new88: 12500, curve: 'cult', pm: 1.2, share: 1, L: 4.72, W: 1.83, rust: 1.3,
      sig: [{ n: 'transfer', w: 3, t: 'вакуумное включение переднего моста' }, { n: 'fuel', w: 2, t: 'карбюратор с электроникой' }], tags: ['4x4', 'странная'], role: 'первый кроссовер, культ' }),
    M('devore', 'Cadmont', 'DeVore', [1985, 1993], 'sedan', { layout: 'FF', eng: 'V8 4.5', hp: 155, wt: 3500, new88: 26000, curve: 'mass', pm: 1.5, share: 2.5, L: 5.2, W: 1.86,
      sig: [{ n: 'gasket', w: 3, t: 'алюминиевый V8: прокладки и антифриз в масле' }, { n: 'wiring', w: 2, t: 'цифровая приборка и климат' }], tags: ['люкс', 'пенсионер'], role: 'дорогой клиент, капризный V8' }),
    M('kay', 'Monarch', 'Kay', [1981, 1989], 'sedan', { layout: 'FF', eng: 'I4 2.2', hp: 90, wt: 2400, new88: 8500, curve: 'mass', pm: .75, share: 9, L: 4.48, W: 1.74,
      sig: [{ n: 'head', w: 2, t: 'прокладка и трещины ГБЦ 2.2' }, { n: 'fuel', w: 2, t: 'электронный карбюратор' }], tags: ['эконом', 'ведро'], role: 'студенческое ведро' }),
    M('zeta', 'Nisora', 'Zeta', [1990, 1996], 'coupe', { eng: 'V6 3.0 твин-турбо', hp: 300, wt: 3500, new88: 34000, curve: 'cult', pm: 1.7, share: .8, L: 4.3, W: 1.79, turbo: 1, ttop: 1,
      sig: [{ n: 'head', w: 3, t: 'ремень ГРМ: мотор интерференционный' }, { n: 'turbo', w: 2, t: 'турбины в тесном отсеке' }], tags: ['JDM', 'спорткар'], role: 'дорогой и тесный под капотом' }),
    M('camria', 'Tomiya', 'Camria', [1987, 1996], 'sedan', { layout: 'FF', eng: 'I4 2.0', hp: 115, wt: 2800, new88: 13000, curve: 'util', pm: 1.0, share: 9, L: 4.6, W: 1.71, rust: .9,
      sig: [{ n: 'lube', w: 2, t: 'течь прокладки клапанной крышки' }], tags: ['вечная', 'семейная'], role: 'приезжает только на ТО' }),
    M('concord', 'Hikari', 'Concord', [1986, 1993], 'sedan', { layout: 'FF', eng: 'I4 2.0', hp: 110, wt: 2600, new88: 12500, curve: 'util', pm: 1.0, share: 8, L: 4.56, W: 1.7, popup: 1, rust: 1.2,
      sig: [{ n: 'frame', w: 2, t: 'ржавчина задних арок' }, { n: 'ign', w: 2, t: 'трамблёр и главное реле' }], tags: ['надёжная', 'тюнер'], role: 'надёжный клиент, гниёт сзади' }),
    M('stern124', 'Sternberg', '124', [1986, 1995], 'sedan', { eng: 'I6 3.0', hp: 177, wt: 3300, new88: 36000, curve: 'cult', pm: 1.9, share: 1.5, L: 4.74, W: 1.74,
      sig: [{ n: 'wiring', w: 3, t: 'биоразлагаемая проводка моторного жгута (с 1993)' }, { n: 'gasket', w: 2, t: 'прокладка ГБЦ рядной шестёрки' }], tags: ['евро', 'вечный седан'], role: 'бизнесмен на немце, дорогие детали' }),
    M('skarv9', 'Skarv', '9000', [1986, 1998], 'hatch', { layout: 'FF', eng: 'I4 2.0 турбо', hp: 160, wt: 3000, new88: 24000, curve: 'cult', pm: 1.6, share: 1, L: 4.62, W: 1.76, turbo: 1,
      sig: [{ n: 'ign', w: 3, t: 'кассета прямого зажигания' }, { n: 'turbo', w: 2, t: 'клапан управления наддувом' }], tags: ['евро', 'турбо'], role: 'турбо-хэтч с авиационным характером' }),
    M('covxj', 'Covington', 'XJ', [1988, 1994], 'sedan', { eng: 'I6 3.6', hp: 195, wt: 3900, new88: 44000, curve: 'lux', pm: 2.0, share: .7, L: 4.99, W: 1.8,
      sig: [{ n: 'wiring', w: 3, t: 'английская электрика: плавающие глюки' }, { n: 'rsusp', w: 2, t: 'самовыравнивающаяся задняя подвеска' }], tags: ['евро', 'люкс'], role: 'английская роскошь и электрика' }),
    M('rabbit', 'Volkswerk', 'Rabbit', [1975, 1984], 'hatch', { layout: 'FF', eng: 'I4 1.8', hp: 100, wt: 2200, new88: 10500, curve: 'cult', pm: 1.1, share: 4, L: 3.99, W: 1.67, rust: 1.1,
      sig: [{ n: 'fuel', w: 3, t: 'механический впрыск: дозатор и подсос воздуха' }, { n: 'wiring', w: 2, t: 'блок предохранителей под течью лобового' }], tags: ['хот-хэтч', 'автокросс'], role: 'народный хэтч, автокросс' }),
    M('outrider', 'Pleiad', 'Outrider', [1995, 1999], 'wagon', { layout: '4x4', eng: 'оппозит 2.5', hp: 155, wt: 3200, new88: 19000, curve: 'util', pm: 1.2, share: 4, L: 4.72, W: 1.72,
      sig: [{ n: 'gasket', w: 3, t: 'прокладки ГБЦ оппозита 2.5' }, { n: 'drive', w: 2, t: 'пыльники ШРУСов' }], tags: ['4x4', 'универсал'], role: 'полноприводный универсал 90-х' })
    // ---------- v5.0: ещё десять машин 1970–1990 ----------
    ,M('goblin', 'Ameri', 'Goblin', [1970, 1978], 'hatch', { eng: 'I6 3.8', hp: 110, wt: 2800, new88: 7000, curve: 'cult', pm: .9, share: 2.5, L: 4.1, W: 1.8, rust: 1.3,
      sig: [{ n: 'frame', w: 2, t: 'ржавчина задних арок и пола' }, { n: 'gearbox', w: 1, t: 'трёхступенчатый автомат' }], tags: ['странная', '70-е'], role: 'дешёвая и странная классика' }),
    M('pony', 'Halford', 'Pony', [1971, 1980], 'hatch', { eng: 'I4 2.3', hp: 88, wt: 2400, new88: 5500, curve: 'mass', pm: .7, share: 6, L: 4.1, W: 1.76, rust: 1.3,
      sig: [{ n: 'fuel', w: 3, t: 'бензобак за мостом — при ударе сзади беда' }, { n: 'frame', w: 2, t: 'гниют пороги' }], tags: ['эконом', '70-е'], role: 'дешёвое ведро 70-х' }),
    M('valiance', 'Monarch', 'Valiance', [1970, 1976], 'sedan', { eng: 'I6 3.7', hp: 105, wt: 3000, new88: 7500, curve: 'util', pm: .7, share: 4, L: 4.98, W: 1.9, rust: 1.2,
      sig: [{ n: 'brakes', w: 2, t: 'барабанные тормоза по кругу' }], tags: ['вечная', 'пенсионер'], role: 'мотор, который не убить' }),
    M('nocturne', 'Brookline', 'Grand Nocturne', [1982, 1987], 'coupe', { eng: 'V6 3.8 турбо', hp: 245, wt: 3500, new88: 15000, curve: 'cult', pm: 1.2, share: .8, L: 5.08, W: 1.82, turbo: 1,
      sig: [{ n: 'turbo', w: 3, t: 'турбина без интеркулера: масло и трещины корпуса' }, { n: 'cool', w: 2, t: 'перегрев в пробке' }], tags: ['масл-кар', 'турбо', 'дрэг'], role: 'чёрный турбо-купе для дрэга' }),
    M('montaro', 'Corvan', 'Montaro SS', [1983, 1988], 'coupe', { eng: 'V8 5.0', hp: 180, wt: 3300, new88: 13000, curve: 'cult', pm: .9, share: 3, L: 5.1, W: 1.83, spoiler: 1,
      sig: [{ n: 'gearbox', w: 2, t: 'автомат 200-4R' }, { n: 'interior', w: 1, t: 'трескается торпеда' }], tags: ['масл-кар', 'NASCAR'], role: 'купе с овала' }),
    M('bronc', 'Halford', 'Bronc', [1978, 1986], 'suv', { layout: '4x4', eng: 'V8 5.8', hp: 156, wt: 4600, new88: 13500, curve: 'cult', pm: 1.0, share: 3, L: 4.8, W: 2.0, rust: 1.3,
      sig: [{ n: 'frame', w: 2, t: 'ржавчина рамы и съёмной крыши' }, { n: 'transfer', w: 2, t: 'раздатка с цепью' }], tags: ['4x4', 'внедорожник'], role: 'большой внедорожник 80-х' }),
    M('corsa', 'Tomiya', 'Corsa GT-S', [1984, 1987], 'hatch', { eng: 'I4 1.6 твинкам', hp: 112, wt: 2300, new88: 10000, curve: 'cult', pm: 1.0, share: 2, L: 4.18, W: 1.63, popup: 1, sport: 1,
      sig: [{ n: 'head', w: 2, t: 'ремень ГРМ твинкама' }, { n: 'frame', w: 1, t: 'ржавчина задних арок' }], tags: ['JDM', 'дрифт'], role: 'лёгкий заднеприводный хэтч для дрифта' }),
    M('rota7', 'Mazura', 'Rota 7', [1986, 1991], 'coupe', { eng: 'роторный 1.3', hp: 146, wt: 2700, new88: 15000, curve: 'cult', pm: 1.3, share: 1.5, L: 4.29, W: 1.69, popup: 1,
      sig: [{ n: 'block', w: 3, t: 'уплотнители ротора: компрессия и расход масла' }, { n: 'cool', w: 2, t: 'перегрев и прокладки ротора' }], tags: ['JDM', 'ротор'], role: 'роторное купе для понимающих' }),
    M('s300d', 'Sternberg', '300D', [1977, 1985], 'sedan', { eng: 'I5 3.0 дизель', hp: 77, wt: 3500, new88: 26000, curve: 'cult', pm: 1.7, share: 2, L: 4.73, W: 1.79, rust: .9,
      sig: [{ n: 'fuel', w: 2, t: 'ТНВД и свечи накала' }, { n: 'wiring', w: 1, t: 'вакуумный центральный замок' }], tags: ['евро', 'дизель', 'вечный седан'], role: 'дизель на миллион миль' }),
    M('stahl944', 'Stahl', '944', [1983, 1991], 'coupe', { eng: 'I4 2.5', hp: 150, wt: 2800, new88: 22000, curve: 'cult', pm: 1.8, share: 1, L: 4.2, W: 1.73, popup: 1, sport: 1,
      sig: [{ n: 'head', w: 3, t: 'ремень ГРМ и балансирных валов' }, { n: 'clutch', w: 2, t: 'сцепление в трансакселе' }], tags: ['евро', 'спорткар'], role: 'спорткар с мотором спереди' })
  ];
  for (const model of catalog) {
    if (D.fleet.includes(model.id)) D.models[model.id] = model;
    else Object.defineProperty(D.models, model.id, {value: model});
  }
  D.fleetModel = function (id, year) {
    if (D.fleet.includes(id)) return id;
    const source = D.models[id];
    const date = year || WW.S?.year || 1988;
    const available = D.fleet.map(key => D.models[key]).filter(m => m.y[0] <= date);
    const sameBody = available.filter(m => m.body === source?.body);
    const pool = sameBody.length ? sameBody : available;
    if (id === 'n240' && date >= 1990) return 'roadster';
    if (!pool.length) return 'modela';
    return pool.reduce((best, m) => {
      const distance = candidate => Math.abs(candidate.L - (source?.L || 4.5));
      return distance(m) < distance(best) ? m : best;
    }).id;
  };
  D.wmi = { Brookline: '1G4', Stahl: 'WP0', Halford: '1HF', Corvan: '1CV', Bellmore: '2BM', Volkswerk: 'WVW', Volund: 'YV1', Trailmark: '1TM', Tomiya: 'JT2', Isar: 'WBA', Monarch: '2MN', Mazura: 'JM1', Nisora: 'JN1', Hikari: 'JHM', Pleiad: 'JF1', Ameri: '1AM', Cadmont: '1CD', Sternberg: 'WDB', Skarv: 'YS3', Covington: 'SAJ' };

  D.paint = [
    { to: 1959, c: [['Чёрный', '#23262b'], ['Бордо', '#6e2430'], ['Кремовый', '#e6dcc0'], ['Бирюзовый', '#5fb3ab'], ['Коралловый', '#dd7a68'], ['Небесный', '#8fb8d8']] },
    { to: 1979, c: [['Горчичный', '#c9a227'], ['Табачный', '#7a5230'], ['Оливковый', '#6b7a3a'], ['Оранжевый', '#d9662b'], ['Белый', '#e9e7e0'], ['Синий', '#2e5d8f'], ['Красный', '#b4322b'], ['Чёрный', '#202327']] },
    { to: 1989, c: [['Бордо', '#7a2331'], ['Серебро', '#b5b9bd'], ['Тёмно-синий', '#253a5e'], ['Белый', '#e9e7e0'], ['Чёрный', '#1f2226'], ['Бежевый', '#c8b48a'], ['Красный', '#b4322b'], ['Серо-голубой', '#7f9bb0']] },
    { to: 1999, c: [['Тёмно-зелёный', '#1f4d3a'], ['Тил', '#1f7a7a'], ['Фиолетовый', '#4b2d6b'], ['Красный', '#b4322b'], ['Белый', '#e9e7e0'], ['Чёрный', '#1f2226'], ['Серебро', '#b5b9bd']] },
    { to: 2100, c: [['Серебро', '#b9bdc1'], ['Чёрный', '#1c1e21'], ['Ярко-синий', '#1f55c4'], ['Белый', '#ecebe6'], ['Графит', '#4b4f55'], ['Красный', '#a82a24']] }
  ];

  // владельцы в истории экземпляра
  D.owners = {
    retiree: { n: 'пенсионер', care: 1.35, mpy: 5, garage: 1 }, family: { n: 'семья', care: 1.0, mpy: 12 }, student: { n: 'студент', care: .6, mpy: 11 },
    worker: { n: 'работяга', care: .8, mpy: 16 }, taxi: { n: 'таксопарк', care: .75, mpy: 32 }, rental: { n: 'прокат', care: .7, mpy: 20 },
    police: { n: 'полиция', care: .9, mpy: 24 }, fan: { n: 'энтузиаст', care: 1.45, mpy: 5, garage: 1 }, barn: { n: 'стояла в сарае', care: 1.0, mpy: .2, garage: 1 }
  };
  D.regions = [['Огайо', 2.0, 5], ['Мичиган', 2.0, 4], ['Пенсильвания', 1.8, 3], ['Индиана', 1.7, 2], ['Флорида', .6, 1], ['Аризона', .2, .7], ['Техас', .5, .8], ['Калифорния', .2, .7]];
  D.finds = [
    { t: 'money', n: 'смятые купюры' }, { t: 'tape', n: 'кассету с подписью «Лето-79»' }, { t: 'receipts', n: 'пачку сервисных чеков' },
    { t: 'key', n: 'запасной ключ' }, { t: 'photo', n: 'фото семьи прежнего владельца' }, { t: 'tape', n: 'кассету «Motor City Rock»' }, { t: 'coin', n: 'горсть четвертаков из пепельницы' }
  ];

  // ---------- клиенты ----------
  D.arch = {
    student: { n: 'Студент на ведре', budget: .55, pat: 55, know: .2, tipk: 0, col: '#6b8f5a', pref: { bug: 3, caprio: 2, civa: 3, n240: 2, stallion: 1.5, kay: 4, rabbit: 3, concord: 1.5, pony: 3, goblin: 2, corsa: 2 }, old: 1.6 },
    mom:     { n: 'Мама на минивэне', budget: .9, pat: 28, know: .12, tipk: .4, col: '#c77f9a', pref: { wagonette: 5, volund240: 3, pilgrim: 3, chief: 2, meridian: 3, camria: 3, outrider: 3, wapiti: 1.5 }, old: .6 },
    worker:  { n: 'Работяга с пикапом', budget: .85, pat: 18, know: .5, tipk: .6, col: '#b0763c', pref: { square: 5, haul: 4, c7: 2, chief: 1.5, workhorse: 5, bronc: 3 }, old: 1 },
    retiree: { n: 'Пенсионер с седаном', budget: 1.25, pat: 80, know: .5, tipk: .8, col: '#8d8fa8', pref: { caprio: 4, volund240: 2, sovereign: 3, belrey: 1.2, devore: 4, meridian: 2, camria: 2, valiance: 3, s300d: 2 }, old: 1, sells: 1 },
    biz:     { n: 'Бизнесмен на немце', budget: 1.8, pat: 16, know: .2, tipk: .2, col: '#3f4a5c', pref: { e3: 8, sovereign: 1.5, sora: 3, stern124: 8, covxj: 6, skarv9: 4, devore: 2, s300d: 4, stahl944: 4 }, old: .4 },
    petrol:  { n: 'Петролхед-тюнер', budget: 1.0, pat: 40, know: .9, tipk: .5, col: '#c0392b', pref: { stallion: 4, firebolt: 4, c7: 2, roadster: 3, n240: 3, imprex: 4, civa: 2, stinger: 4, arrow: 3, zeta: 3, rabbit: 2, skarv9: 2, nocturne: 4, montaro: 3, corsa: 3, rota7: 3, stahl944: 2, bronc: 2 }, old: 1.2 }
  };
  // как клиент относится к рекомендациям сверх жалобы
  D.temper = {
    trusting: { n: 'Доверяет мастеру', w: 2, hint: 'кивает, не глядя в смету: «Делайте, как надо»', d: 'Согласится почти на всё, что ты порекомендуешь, — хоть полмашины. Не злоупотребляй: если узел был живой, слух разойдётся.' },
    normal:   { n: 'Обычный', w: 6, hint: 'внимательно читает смету', d: 'Согласится на разумное: чем понятнее показан дефект, тем охотнее.' },
    tight:    { n: 'Считает каждый цент', w: 1.6, hint: 'спрашивает цену раньше, чем здоровается', d: 'Только то, без чего машина не поедет. На допы почти всегда «нет».' },
    paranoid: { n: 'Уверен, что его дурят', w: .5, hint: 'записывает номер наряда на руке и фотографирует прейскурант', d: 'Любая рекомендация сверх жалобы — скандал, отказ от всех допов и плохой отзыв. Чини ровно то, с чем приехал.' }
  };
  D.sellers = {
    widow:  { n: 'Вдова владельца', ask: [.76, .97], min: [.82, .93], rounds: [4, 6], hid: .15, txt: ['Муж её очень любил. Я в машинах не понимаю, хочу, чтобы попала в хорошие руки.', 'Стояла в гараже после Фрэнка. Заводил сосед — вроде работает.'] },
    curb:   { n: 'Перекуп под видом частника', ask: [1.0, 1.18], min: [.72, .85], rounds: [3, 5], hid: .8, lie: 1, txt: ['Бабушкина машина, только в церковь ездила! Вложений не требует, сел и поехал.', 'Мотор шепчет, коробка как часы. Продаю, потому что жена пилит.'] },
    fan:    { n: 'Честный энтузиаст', ask: [1.05, 1.2], min: [.88, .95], rounds: [3, 4], hid: .08, docs: 1, txt: ['Все чеки с первого дня в папке. Масло каждые 3000 миль. Знаю каждый болт.', 'Продаю, чтобы купить следующий проект. Недостатки перечислю по телефону честно.'] },
    moving: { n: 'Срочно, переезд', ask: [.8, .98], min: [.78, .9], rounds: [3, 5], hid: .3, txt: ['Через неделю уезжаю в Аризону. Нужны наличные, торг у капота.', 'Забирайте сегодня — уступлю. Тайтл на руках.'] },
    knowit: { n: '«Я знаю, сколько она стоит»', ask: [1.3, 1.5], min: [.72, .8], rounds: [2, 4], hid: .3, txt: ['Такие сейчас только дорожают. Лоуболлеров прошу не беспокоить.', 'В журнале такая же стоит вдвое дороже. Цена окончательная (почти).'] },
    farmer: { n: 'Фермер', ask: [.7, 1.0], min: [.78, .92], rounds: [3, 6], hid: .4, txt: ['Стоит за сараем лет шесть. Заводилась, когда ставил.', 'Отец на ней ездил. Забирай, пока куры в салоне не поселились.'] }
  };
  D.bidders = [
    { n: 'Оптовик Фрэнк', k: [.6, .78], col: '#5d7a99', q: 'Мой потолок известен.' },
    { n: 'Азартный Ленни', k: [.7, 1.12], col: '#b0563c', q: 'Ещё полтинник, и она моя!' },
    { n: 'Коллекционер Док', k: [.5, 1.25], cult: 1, col: '#8a6fb0', q: 'Таких уже не делают…' },
    { n: 'Экспортёр Мигель', k: [.65, .9], col: '#4f9a6a', q: 'Беру под контейнер.' }
  ];

  // ---------- люди ----------
  D.skills = { eng: 'Двигатель', trans: 'Трансмиссия', chassis: 'Ходовая и тормоза', elec: 'Электрика', diag: 'Диагностика', body: 'Кузов и покраска', talk: 'Общение', trade: 'Торговля', drive: 'Вождение' };
  D.skillIds = Object.keys(D.skills);
  D.roles = {
    owner: { n: 'Хозяин', col: '#e0a030', pri: { desk: 1, diag: 1, mech: 1, body: 2 } },
    mech:  { n: 'Механик', col: '#2F5D9E', pri: { desk: 0, diag: 2, mech: 1, body: 3 }, sk: { eng: [6, 13], trans: [4, 12], chassis: [6, 13], elec: [3, 10], diag: [3, 10], body: [0, 5], talk: [1, 6], trade: [0, 4], drive: [3, 9] }, wage: [8, 13] },
    appr:  { n: 'Ученик', col: '#5b8fd0', pri: { desk: 3, diag: 3, mech: 2, body: 3 }, sk: { eng: [0, 4], trans: [0, 3], chassis: [1, 5], elec: [0, 4], diag: [0, 3], body: [0, 4], talk: [1, 6], trade: [0, 3], drive: [2, 8] }, wage: [4, 5.5] },
    recep: { n: 'Приёмщик', col: '#C9A66B', pri: { desk: 1, diag: 0, mech: 0, body: 0 }, sk: { eng: [0, 3], trans: [0, 2], chassis: [0, 3], elec: [0, 3], diag: [2, 8], body: [0, 2], talk: [8, 15], trade: [5, 12], drive: [2, 6] }, wage: [6.5, 9] },
    store: { n: 'Кладовщик', col: '#6d8a4a', pri: { desk: 0, diag: 0, mech: 0, body: 0 }, sk: { eng: [0, 3], trans: [0, 2], chassis: [0, 3], elec: [0, 2], diag: [0, 3], body: [0, 2], talk: [2, 8], trade: [4, 11], drive: [3, 8] }, wage: [5, 7] },
    body:  { n: 'Кузовщик', col: '#7A7F85', pri: { desk: 0, diag: 3, mech: 2, body: 1 }, sk: { eng: [1, 6], trans: [0, 4], chassis: [3, 8], elec: [1, 5], diag: [1, 6], body: [8, 15], talk: [1, 6], trade: [0, 4], drive: [3, 8] }, wage: [9, 13] }
  };
  D.traits = {
    perf:   { n: 'Перфекционист', d: 'качество +10, время ×1.15' }, sloppy: { n: 'Халтурщик', d: 'время ×0.85, качество −10, ошибки ×2' },
    fast:   { n: 'Быстрые руки', d: 'время ×0.9' }, clumsy: { n: 'Неуклюжий', d: 'уронить и поцарапать ×2' },
    brute:  { n: 'Брутал', d: 'срыв резьбы ×2, но ржавое откручивает быстрее' }, workah: { n: 'Трудоголик', d: 'не устаёт к вечеру, короткий обед' },
    lazy:   { n: 'Лентяй', d: 'время ×1.15, любит опоздать' }, lark: { n: 'Жаворонок', d: '+10% скорости утром, −8% вечером' },
    owl:    { n: 'Сова', d: '+10% скорости вечером, −8% утром' }, soul: { n: 'Душа компании', d: '+настроение всем вокруг' },
    grump:  { n: 'Ворчун', d: '−настроение соседям, клиенты недовольны' }, drunk: { n: 'Пьющий', d: 'бывает с похмелья: качество −12, время ×1.2' },
    honest: { n: 'Честняга', d: 'на приёмке растит репутацию «Честность»' }, pusher: { n: 'Впаривала', d: 'клиенты чаще соглашаются, но «Честность» под риском' },
    vet:    { n: 'Ветеран', d: 'не опаздывает, спокоен в аврал' }, petrol: { n: 'Петролхед', d: 'счастлив на проектах и гонках, скучает на ТО' },
    mentor: { n: 'Наставник', d: 'ученики рядом учатся ×1.5' }, selft: { n: 'Самоучка', d: 'опыт ×2' }
  };
  D.traitIds = Object.keys(D.traits);
  D.first = ['Рэй', 'Эдди', 'Фрэнк', 'Тони', 'Майк', 'Дуэйн', 'Хэнк', 'Лу', 'Карл', 'Бобби', 'Стэн', 'Уолт', 'Джо', 'Винс', 'Отис', 'Гас', 'Дэнни', 'Ларри', 'Марв', 'Пит', 'Донна', 'Рита', 'Глория', 'Лоис', 'Дорис', 'Пэм', 'Джуди', 'Шерил', 'Конни', 'Бетти', 'Арт', 'Эрл', 'Норм', 'Чак', 'Рон'];
  D.female = { 'Донна': 1, 'Рита': 1, 'Глория': 1, 'Лоис': 1, 'Дорис': 1, 'Пэм': 1, 'Джуди': 1, 'Шерил': 1, 'Конни': 1, 'Бетти': 1 };
  D.last = ['Ковальски', 'Миллер', 'Новак', 'О’Брайен', 'Шмидт', 'Джексон', 'Руссо', 'Вуйчик', 'Петерсон', 'Хоффман', 'Ди Марко', 'Салливан', 'Вашингтон', 'Дженкинс', 'Крамер', 'Яблонски', 'Маккензи', 'Бейкер', 'Купер', 'Гарсия', 'Томпсон', 'Риччи', 'Собчак', 'Харрис', 'Фишер', 'Мёрфи', 'Зелински', 'Картер', 'Бруно', 'Уэллс'];

  // ---------- апгрейды мастерской ----------
  D.upg = {
    air:     { n: 'Компрессор и пневмоинструмент', cost: 620, d: 'f_tools: ×1.3 → ×1.0 для всех работ. Гайковёрт вместо баллонника.', g: 'Оборудование' },
    compr:   { n: 'Компрессометр и тестер утечек', cost: 65, d: 'Открывает тест «Компрессия»: блок, ГБЦ, прокладка ±8.', g: 'Оборудование' },
    tester:  { n: 'Мотор-тестер', cost: 480, d: 'Открывает тест «Мотор-тестер»: зажигание, топливная система, проводка ±5–7. Качество электрики +3.', g: 'Оборудование' },
    gauge:   { n: 'Толщиномер', cost: 120, d: 'Находит перекрасы и шпатлёвку — скрытые ДТП при покупке.', g: 'Оборудование' },
    sign:    { n: 'Неон на вывеске и покраска фасада', cost: 450, d: 'Поток клиентов +15%, покупатели чаще заезжают на сток.', g: 'Клиенты' },
    shelf:   { n: 'Запас ходовых деталей и расходников', cost: 380, d: 'Срочные детали из магазина приходят вдвое быстрее, −10% к цене расходников.', g: 'Оборудование' },
    alarm:   { n: 'Забор, фонари и сигнализация', cost: 520, d: 'Ночные взломы почти исключены, страховка дешевле.', g: 'Мастерская' },
    land:    { n: 'Докупить соседний участок', cost: 1800, d: 'Граница участка расширяется на всю карту: место под новые боксы, дороги и стоянки.', g: 'Участок', site: 1 },
    trailer: { n: 'Прицеп-платформа', cost: 700, d: 'Неходовые покупки привозишь сам — без $35 за эвакуатор. Нужен для гонок Junkyard 24.', g: 'Гонки' }
  };

  // ---------- карта «Заправка Попса» (тайл = 1 м) ----------
  const MAP = D.MAP = {
    W: 46, H: 30, lane1: 12.2, lane2: 25.6, vx: 31.2, roadY: 28,
    rooms: {
      storage: { x: 4, y: 3, w: 4, h: 7, n: 'Склад' }, bay1: { x: 9, y: 3, w: 5, h: 7, n: 'Бокс 1' }, bay2: { x: 15, y: 3, w: 5, h: 7, n: 'Бокс 2' },
      bay3: { x: 21, y: 3, w: 5, h: 7, n: 'Бокс 3', upg: 'bay3' }, office: { x: 27, y: 3, w: 6, h: 7, n: 'Офис' }
    },
    slots: [
      { id: 'bay1', kind: 'bay', x: 11.5, y: 6.5, lane: 12.2, n: 'Бокс 1' }, { id: 'bay2', kind: 'bay', x: 17.5, y: 6.5, lane: 12.2, n: 'Бокс 2' },
      { id: 'bay3', kind: 'bay', x: 23.5, y: 6.5, lane: 12.2, n: 'Бокс 3', upg: 'bay3' }, { id: 'bay4', kind: 'bay', x: 19.5, y: 17.5, lane: 12.2, n: 'Бокс 4', upg: 'bay4', open: 1 },
      { id: 'yard1', kind: 'yard', x: 36.2, y: 6.2, lane: 12.2 }, { id: 'yard2', kind: 'yard', x: 38.7, y: 6.2, lane: 12.2 },
      { id: 'yard3', kind: 'yard', x: 41.2, y: 6.2, lane: 12.2 }, { id: 'yard4', kind: 'yard', x: 43.7, y: 6.2, lane: 12.2 },
      { id: 'park1', kind: 'park', x: 37, y: 17.6, lane: 12.2 }, { id: 'park2', kind: 'park', x: 39.8, y: 17.6, lane: 12.2 }, { id: 'park3', kind: 'park', x: 42.6, y: 17.6, lane: 12.2 },
      { id: 'proj1', kind: 'proj', x: 3.6, y: 16.4, lane: 12.2 }, { id: 'proj2', kind: 'proj', x: 6.4, y: 16.4, lane: 12.2 }, { id: 'proj3', kind: 'proj', x: 9.2, y: 16.4, lane: 12.2 },
      { id: 'proj4', kind: 'proj', x: 12.0, y: 16.4, lane: 12.2, upg: 'lot2' },
      { id: 'sale1', kind: 'sale', x: 3.6, y: 22.3, lane: 25.6 }, { id: 'sale2', kind: 'sale', x: 6.4, y: 22.3, lane: 25.6 }, { id: 'sale3', kind: 'sale', x: 9.2, y: 22.3, lane: 25.6 },
      { id: 'sale4', kind: 'sale', x: 12.0, y: 22.3, lane: 25.6, upg: 'lot2' }
    ],
    spots: { desk: [30.5, 4.4], client: [30.5, 6.8], chairs: [[32.4, 7.5], [32.4, 8.5], [32.4, 9.3]], rest: [[27.7, 3.7], [28.6, 3.6], [27.6, 4.8]], store: [5.5, 5.5], door: [29.5, 11.2], gate: [33.5, 26.2], idle: [[24, 12.6], [26, 13], [22.5, 13.2], [27.5, 12.4], [20.5, 12.8], [25, 14]] }
  };
  // стены: полные тайлы; ворота и двери — проёмы
  D.blocked = function (x, y, upg) {
    if (x < 0 || y < 0 || x >= MAP.W || y >= MAP.H) return true;
    if (y < 2 || y > 10 || x < 3 || x > 33) return false;
    const b3 = upg && upg.bay3;
    if (!b3 && x > 20 && x < 26) return false;
    if (y === 2) return true;
    if (y === 10) { if ((x >= 10 && x <= 12) || (x >= 16 && x <= 18) || (b3 && x >= 22 && x <= 24) || x === 29 || x === 6) return false; return true; }
    if (x === 3 || x === 33) return true;
    if (x === 8 || x === 14) return y !== 6;
    if (x === 20) return !(b3 && y === 6);
    if (x === 26) return !(b3 && y === 7);
    return false;
  };

  // ---------- режим стройки: объекты на сетке ----------
  // slot — объект создаёт место под машину; bench — станок для ремонта узлов этого навыка; paint — рисуется по тайлам
  D.build = {
    lift:    { n: 'Подъёмник — рабочий пост', i: '🛠', cost: 1900, slot: 'bay', g: 'Посты и места', d: 'Новый бокс, 3×5 клеток. К нему должна вести дорога. Под крышей работа не зависит от погоды.' },
    park:    { hide: 1, n: 'Клиентская парковка', i: '🅿', cost: 60, slot: 'park', g: 'Посты и места', d: 'Сюда встают приехавшие клиенты. Место — тот же тайл дороги: пустое проезжается насквозь, занятое — нет.' },
    yard:    { n: 'Место во дворе', i: '⬜', cost: 60, slot: 'yard', g: 'Посты и места', d: 'Любая машина: очередь в бокс, готовые, клиенты, проекты и доноры. Продавать можно и отсюда, но у дороги продаётся лучше.' },
    dockpad: { n: 'Погрузка/выгрузка', i: '📦', cost: 90, slot: 'dock', g: 'Посты и места', d: 'Место 3×5 для фургонов, эвакуатора и покупателей деталей. Пока пустое — это обычная дорога, по нему ездят. Эвакуатор сгружает сюда машины не на ходу — их потом откатывают на место. Занято машиной — фургоны встают в очередь.' },
    proj:    { hide: 1, n: 'Место под проект или донора', i: '🧰', cost: 80, slot: 'proj', g: 'Посты и места', d: 'Свои машины: покупки, проекты, доноры на разборку.' },
    sale:    { n: 'Витрина — место на продажу', i: '💲', cost: 320, slot: 'sale', g: 'Посты и места', d: 'Ставь у дороги: покупатели видят сток. Бонус: покупатели появляются чаще и дают цену выше (+4%), а клиенты на витрине не стоят на дороге. Обычное место во дворе тоже годится, но продаётся хуже.' },
    road:    { n: 'Дорога (асфальт)', i: '▦', cost: 6, paint: 1, g: 'Дороги и здание', d: 'Машины ездят только по дороге. Тяни мышью. Места под машины тоже проезжие, пока пустые: поставишь место за местом — дальнюю машину не достать.' },
    wall:    { n: 'Стена', i: '▮', cost: 12, paint: 1, g: 'Дороги и здание', d: 'Тяни мышью. Люди и машины обходят стены — оставляй проёмы под ворота (3 клетки) и двери (1 клетка).' },
    roof:    { n: 'Крыша и пол цеха', i: '▤', cost: 8, paint: 1, g: 'Дороги и здание', d: 'Пост под крышей не боится дождя, снега и жары. Сток под крышей ржавеет медленнее.' },
    b_eng:   { n: 'Моторный стенд и мойка деталей', i: '⚙', cost: 520, bench: 'eng', w: 2, h: 1, g: 'Станки', d: 'Ремонт узлов двигателя: блок, ГБЦ, топливная система, охлаждение, смазка, турбина.' },
    b_trans: { n: 'Пресс и верстак трансмиссии', i: '⚙', cost: 460, bench: 'trans', w: 2, h: 1, g: 'Станки', d: 'Ремонт коробок, привода, раздатки.' },
    b_chassis: { n: 'Тормозной станок и пресс ходовой', i: '⚙', cost: 380, bench: 'chassis', w: 2, h: 1, g: 'Станки', d: 'Ремонт подвески, рулевого, тормозов, выпуска, колёс.' },
    b_elec:  { n: 'Стенд электрика', i: '⚙', cost: 340, bench: 'elec', w: 2, h: 1, g: 'Станки', d: 'Ремонт зажигания, стартеров, генераторов, проводки, приборов.' },
    b_body:  { n: 'Сварочный пост и рихтовка', i: '⚙', cost: 480, bench: 'body', w: 2, h: 1, g: 'Станки', d: 'Сварка силового кузова, рихтовка панелей, перетяжка салона.' },
    shelf:   { n: 'Стеллаж склада', i: '📦', cost: 90, w: 1, h: 2, solid: 1, g: 'Мебель', d: 'За деталью идут к ближайшему стеллажу. Ближе к боксам — меньше беготни.' },
    toolbox: { n: 'Ящик с инструментом', i: '🧰', cost: 120, w: 1, h: 1, solid: 1, g: 'Мебель', d: 'Пост в 5 клетках от ящика работает на 5% быстрее. Нужен зоне «Сервисный бокс».' },
    desk:    { n: 'Стойка приёмки', i: '🛎', cost: 150, w: 3, h: 1, solid: 1, g: 'Мебель', d: 'Здесь принимают клиентов, звонят и рассчитывают. Нужна хотя бы одна.' },
    chairs:  { n: 'Зона ожидания: стулья, кофе, ТВ', i: '🪑', cost: 220, w: 1, h: 3, g: 'Мебель', d: 'Терпение клиентов +50%, первое впечатление лучше.' },
    sofa:    { n: 'Уголок отдыха: диван и холодильник', i: '🛋', cost: 340, w: 2, h: 1, g: 'Мебель', d: 'Настроение команды +5, обед восстанавливает лучше.' },
    vending: { n: 'Автомат с газировкой', i: '🥤', cost: 180, w: 1, h: 1, solid: 1, beauty: 1, g: 'Мебель', d: 'Настроение +2, и каждый день приносит пару долларов.' },
    lamp:    { n: 'Фонарь', i: '💡', cost: 70, w: 1, h: 1, beauty: 1, light: 1, g: 'Декор и участок', d: 'Свет вечером. Освещённый двор реже грабят и приятнее клиентам.' },
    billboard: { n: 'Рекламный щит', i: '🪧', cost: 260, w: 3, h: 1, solid: 1, beauty: 1, ad: 1, g: 'Декор и участок', d: 'Каждый щит у дороги: +4% к потоку клиентов (до трёх щитов).' },
    pump:    { n: 'Бензоколонка (ретро)', i: '⛽', cost: 150, w: 1, h: 2, solid: 1, beauty: 2, g: 'Декор и участок', d: 'Давно не работает, но Americana продаёт: красота +2.' },
    plant:   { n: 'Кадка с туей', i: '🪴', cost: 35, w: 1, h: 1, beauty: 1, g: 'Декор и участок', d: 'Красота +1.' },
    tree:    { n: 'Дерево', i: '🌳', cost: 90, w: 2, h: 2, solid: 1, beauty: 2, g: 'Декор и участок', d: 'Красота +2. Тень и листья по осени.' },
    bench:   { n: 'Скамейка', i: '🪑', cost: 55, w: 2, h: 1, beauty: 1, g: 'Декор и участок', d: 'Красота +1. Клиенты курят здесь, пока ждут.' },
    flags:   { n: 'Гирлянда флажков', i: '🚩', cost: 80, w: 3, h: 1, beauty: 2, g: 'Декор и участок', d: 'Красота +2. Над витриной: покупатели заезжают чаще.' },
    tires:   { n: 'Стопка старых шин', i: '⚫', cost: 15, w: 1, h: 1, solid: 1, beauty: -1, g: 'Декор и участок', d: 'Атмосфера гаража. Красота −1 — зато честно.' },
    barrel:  { n: 'Бочка с отработкой', i: '🛢', cost: 20, w: 1, h: 1, solid: 1, beauty: -1, g: 'Декор и участок', d: 'Красота −1.' },
    oldcar:  { n: 'Ржавый остов на кирпичах', i: '🚙', cost: 40, w: 2, h: 4, solid: 1, beauty: -2, g: 'Декор и участок', d: 'Памятник несбывшимся проектам. Красота −2.' }
  };
  // зоны-комнаты: красятся по клеткам, работают только когда выполнены требования
  D.zones = {
    service: { n: 'Сервисный бокс', c: '#E3B23C', roof: 1, need: [{ t: ['lift'], label: 'подъёмник' }, { t: ['toolbox'], label: 'ящик с инструментом' }], fx: 'Работа на посту ×0.93, качество +3.' },
    machine: { n: 'Станочный цех', c: '#8a6fb0', roof: 1, need: [{ t: ['b_eng', 'b_trans', 'b_chassis', 'b_elec', 'b_body'], label: 'хотя бы один станок' }], fx: 'Шанс успешного ремонта на станке +6%.' },
    store:   { n: 'Склад', c: '#b08d57', roof: 1, need: [{ t: ['shelf'], n: 2, label: 'два стеллажа' }], fx: 'Деталь со стеллажа берут втрое быстрее; срочная доставка быстрее на 15%.' },
    dock:    { n: 'Зона выгрузки', c: '#d6a52f', roof: 0, need: [], extra: ['проезжая часть, минимум 4 клетки, проезд с улицы'], fx: 'Сюда заезжает фургон с деталями и выгружается быстрее. Без зоны он встаёт во дворе, а в закрытое здание не лезет.' },
    office:  { n: 'Приёмка и офис', c: '#3B82F6', roof: 1, need: [{ t: ['desk'], label: 'стойка приёмки' }], fx: 'Приём, звонки и расчёт на 20% быстрее; клиент довольнее.' },
    wait:    { n: 'Зона ожидания', c: '#2e9a8a', roof: 0, need: [{ t: ['chairs', 'bench'], label: 'стулья или скамейка' }], fx: 'Терпение ожидающих ещё +25%.' },
    rest:    { n: 'Комната отдыха', c: '#c77f9a', roof: 1, need: [{ t: ['sofa'], label: 'диван' }], fx: 'Настроение команды ещё +3.' }
  };
  D.benchOf = sk => 'b_' + sk;
  D.gradeRank = { used: 0, econ: 1, oem: 2, sport: 3, race: 4 };
  // узлы, без которых машина не поедет
  D.vital = { block: 1, head: 1, gasket: 1, fuel: 1, ign: 1, cool: 1, clutch: 1, gearbox: 1, drive: 1, steer: 1, brakes: 1, start: 1, wiring: 1, wheels: 1, fsusp: 1, rsusp: 1 };

  // ---------- специализации: готовые наборы приоритетов ----------
  D.priKeys = { desk: 'Приёмка', diag: 'Диагностика', eng: 'Мотор и КПП', chassis: 'Ходовая', elec: 'Электрика', body: 'Кузов', haul: 'Перегон', clean: 'Уборка' };
  D.priOf = sk => sk === 'trans' ? 'eng' : sk;
  D.specs = {
    general: { n: 'Мастер-универсал', col: '#2F5D9E', pri: { desk: 0, diag: 2, eng: 2, chassis: 2, elec: 2, body: 3, haul: 3, clean: 3 } },
    engine:  { n: 'Моторист', col: '#8a3d2f', pri: { desk: 0, diag: 3, eng: 1, chassis: 3, elec: 0, body: 0, haul: 3, clean: 0 } },
    chassis: { n: 'Ходовик', col: '#3d6f8a', pri: { desk: 0, diag: 3, eng: 3, chassis: 1, elec: 0, body: 0, haul: 2, clean: 0 } },
    elec:    { n: 'Электрик-диагност', col: '#b58a1f', pri: { desk: 0, diag: 1, eng: 0, chassis: 0, elec: 1, body: 0, haul: 3, clean: 0 } },
    body:    { n: 'Кузовщик', col: '#7A7F85', pri: { desk: 0, diag: 0, eng: 0, chassis: 3, elec: 0, body: 1, haul: 3, clean: 3 } },
    desk:    { n: 'Приёмщик', col: '#C9A66B', pri: { desk: 1, diag: 0, eng: 0, chassis: 0, elec: 0, body: 0, haul: 0, clean: 3 } },
    store:   { n: 'Кладовщик', col: '#6d8a4a', pri: { desk: 0, diag: 0, eng: 0, chassis: 0, elec: 0, body: 0, haul: 1, clean: 2 } },
    runner:  { n: 'Подсобник', col: '#5b8fd0', pri: { desk: 3, diag: 0, eng: 3, chassis: 3, elec: 0, body: 3, haul: 1, clean: 1 } },
    owner:   { n: 'Хозяин: всё сам', col: '#e0a030', pri: { desk: 1, diag: 1, eng: 2, chassis: 2, elec: 2, body: 3, haul: 2, clean: 3 } }
  };
  D.roleSpec = { owner: 'owner', mech: 'general', appr: 'runner', recep: 'desk', body: 'body', store: 'store' };

  // ---------- сроки на приёмке ----------
  D.due = {
    opt:  { n: 'Оптимистичный', k: .75, sat: 6, d: '−25% от нормального. Клиент доволен сразу, но опоздание бьёт по «Скорости» сильнее.' },
    norm: { n: 'Нормальный', k: 1, sat: 0, d: 'Расчёт по очереди в боксы, нормо-часам и доставке деталей.' },
    pess: { n: 'Пессимистичный', k: 1.5, sat: -5, d: '+50% к нормальному. Запас на сюрпризы, но нетерпеливые клиенты могут уехать к Big Al’s. Сделал раньше срока — бонус.' }
  };

  // ---------- город: точки интереса (x, y на карте 100×70; t — минут в одну сторону) ----------
  D.city = {
    // v6.9: мастерская в городе зовётся так, как ты её назвал (на старой заправке — по-старому)
    home:  { get n() { const S = globalThis.WW && WW.S; return S && S.co ? S.co : S && S.map && !S.map.plots ? 'Заправка Попса' : 'Твоя мастерская'; }, i: '🏠', x: 50, y: 40, t: 0, d: 'Твоя мастерская.' },
    store: { n: 'Магазин «Эрл и сыновья»', i: '🔩', x: 62, y: 28, t: 12, d: 'Новые детали в розницу. Доставка фургоном за 1–3 часа или самовывоз.' },
    dist:  { n: 'Дистрибьютор «Мидвест Партс»', i: '🏭', x: 84, y: 18, t: 28, d: 'Опт: −20% к рознице, привозят утром следующего дня.' },
    junk:  { n: 'Свалка «Pull-A-Part»', i: '♻', x: 18, y: 58, t: 22, d: 'Б/у детали за копейки: состояние не выше 80%, чаще ниже 30%. Сюда же сдают металлолом.' },
    pound: { n: 'Окружная штрафстоянка', i: '🔨', x: 80, y: 56, t: 20, d: 'Аукцион по средам и субботам, 13:00–16:00.' },
    dealer:{ n: 'Дилер «Корван-Сити»', i: '🚗', x: 32, y: 16, t: 18, d: 'Купит твой сток оптом за 70–80% без разговоров.' },
    strip: { n: 'Дрэг-стрип «Норвок»', i: '🏁', x: 92, y: 40, t: 30, d: 'Субботние брекеты. Раз в сезон — Junkyard 24.' },
    mall:  { n: 'Молл «Вестгейт»', i: '🛍', x: 12, y: 28, t: 20, d: 'По субботам через неделю — автокросс на парковке.' },
    bank:  { n: 'Первый городской банк', i: '🏦', x: 46, y: 20, t: 10, d: 'Кредит под залог мастерской и досрочное погашение.' },
    bigal: { n: 'Big Al’s Auto', i: '🧢', x: 60, y: 50, t: 5, d: 'Конкурент через дорогу: демпинг, халтура и хорошие механики, которых можно переманить.' },
    paper: { n: 'Газета «Курьер»', i: '📰', x: 38, y: 32, t: 8, d: 'Реклама мастерской и объявления о найме.' },
    school:{ n: 'Профтехучилище', i: '🎓', x: 28, y: 46, t: 15, d: 'Курсы для сотрудников и выпускники-ученики.' }
  };

  D.dow = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'];
  D.seasons = ['Весна', 'Лето', 'Осень', 'Зима'];
  D.weather = { clear: { n: 'ясно', i: '☀' }, cloud: { n: 'облачно', i: '☁' }, rain: { n: 'дождь', i: '🌧' }, snow: { n: 'снег', i: '❄' }, heat: { n: 'жара', i: '🔥' }, blizzard: { n: 'метель', i: '🌨' } };

  // стартовые участки (GDD раздел 7)
  D.sites = {
    gas:   { n: 'Старая заправка', i: '⛽', d: 'Два бокса, склад, офис и бывшие колонки. Видна с дороги — поток клиентов нормальный. Классика.', clients: 1, loan: 1, cars: 0 },
    home:  { n: 'Гараж за домом', i: '🏡', d: 'Бокс в гараже и подъёмник прямо во дворе — в дождь там работать тяжко. Ипотека вдвое меньше, но с улицы тебя не видно: клиентов −25%. Участок можно докупить.', clients: .75, loan: .5, cars: 0 },
    depot: { n: 'Склад в промзоне', i: '🏭', d: 'Огромная коробка под крышей с двумя подъёмниками. Простор для роста, но случайных клиентов −15%, а кредит на 20% больше.', clients: .85, loan: 1.2, cars: 0 },
    barn:  { n: 'Амбар на ферме', i: '🌾', d: 'Дёшево: кредит −40%. Асфальта почти нет — дороги класть самому, второй подъёмник под открытым небом. Клиентов −30%, зато в амбаре стоят две находки.', clients: .7, loan: .6, cars: 2 },
    ind3:  { n: 'Промзона 3×3', i: '🏗', d: 'Девять участков по 25×18 м: твой снизу посередине, рядом цех, слева полузаброшенное здание, в центре станция и железная дорога с товарняками, наверху свалка и недострой. Улица тянется до тумана в обе стороны.', clients: .95, loan: 1.2, cars: 0 },
  };
  D.speeds = [1, 8, 16, 32];

  // стартовые сценарии (GDD раздел 14)
  D.scenarios = {
    legacy: { n: '«Наследство деда»', d: 'Кампания. Rust Belt, 1988. Старая заправка на 2 бокса, три машины-проекта и ипотека $20,000. Попс учит ремеслу.', year: 1988, money: 3000, loan: 20000, cars: 3, skill: 10, tut: 1 },
    jobless: { n: '«Безработный механик»', d: '1988. $2,000, никаких машин, зато руки золотые: навыки хозяина 11–13. Ипотека $12,000.', year: 1988, money: 2000, loan: 12000, cars: 0, skill: 12 },
    heir: { n: '«Богатый наследник»', d: '1988. $60,000 и ноль умений: навыки хозяина 1–3. Без людей ты ничего не починишь.', year: 1988, money: 60000, loan: 0, cars: 1, skill: 2 },
    malaise: { n: '«Эпоха упадка»', d: 'Песочница, 1978. Карбюраторы, душеные V8, впереди топливный шок. $4,000, ипотека $14,000.', year: 1978, money: 4000, loan: 14000, cars: 2, skill: 8 },
    sandbox: { n: 'Песочница', d: 'Настраиваешь всё сам: год, участок, кассу, ипотеку, машины, людей, репутацию, поток клиентов, цены, ржавчину, события и банкротство.', year: 1988, money: 10000, loan: 0, cars: 0, skill: 10, sandbox: 1 },
    build94: { n: '«Три донора»', d: '1994. Промзона 3×3 с настоящей жизнью: по железной дороге каждый день ходят поезда, на односторонней улице живой поток, соседи уезжают на работу, вечером загораются гирлянды и фары, а по ночам играет радио «Калейдоскоп». Свой участок снизу посередине, соседние докупаются. В гараже стоят пикап и три одинаковые Mazura Roadster, каждая со своей бедой: присмотрись, может, из трёх получится одна, а то и две. $5,000, ипотека $24,000.', year: 1994, money: 5000, loan: 24000, cars: 0, skill: 9, site: 'ind3' },
    digital: { n: '«Цифровой век»', d: 'Песочница, 1999. OBD-II, тюнер-бум, на рынке все машины, выпущенные до 1999 года. $9,000, ипотека $45,000.', year: 1999, money: 9000, loan: 45000, cars: 2, skill: 8 }
  };
})(globalThis.WW);
