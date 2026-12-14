// WRENCHWORLD v6.0 — данные симулятора: 50 узлов по группам, новые и выверенные поломки, жидкости, расходники,
// зависимости снятия, закисание и крошение. Грузится после data2.js и перестраивает D.
(function (WW) {
  const D = WW.D, N0 = D.nodes;

  // ---------- переименования и сужения старых узлов (id остаются — сейвы и код живут) ----------
  Object.assign(N0.head, { n: 'ГБЦ' });
  Object.assign(N0.cool, { n: 'Радиатор', part: 70, repl: 1.2 });
  Object.assign(N0.lube, { n: 'Уплотнения', rep: 0, repl: 2.6 });            // сальники и прокладки: только замена
  Object.assign(N0.ign, { n: 'Зажигание: трамблёр и катушка', part: 48 });
  Object.assign(N0.fuel, { n: 'Топливная система', part: 95 });
  Object.assign(N0.start, { n: 'Стартер', part: 64, life: 40, age: .6 });
  Object.assign(N0.wiring, { n: 'Проводка', part: 150, repl: 6 });
  Object.assign(N0.wheels, { n: 'Шины', part: 120, rep: 0, repl: .6 });       // резина: только замена
  Object.assign(N0.steer, { n: 'Рулевой механизм' });
  Object.assign(N0.fsusp, { n: 'Передняя подвеска: рычаги и шаровые', part: 120 });
  Object.assign(N0.rsusp, { n: 'Задняя подвеска: рычаги и пружины', part: 90 });
  Object.assign(N0.brakes, { n: 'Суппорты', part: 70 });
  Object.assign(N0.exh, { n: 'Выпуск: трубы и глушитель', part: 90 });
  Object.assign(N0.clutch, { rep: 0 }); Object.assign(N0.pads, { rep: 0 }); Object.assign(N0.gasket, { rep: 0 });

  // ---------- 20 новых узлов ----------
  const NEW = {
    timing:  { n: 'ГРМ: ремень или цепь', g: 'Двигатель', sk: 'eng', rep: 0, repl: 3, part: 75, life: 70, age: .5, w: 1, wear: 1, crit: 1, mat: { metal: .5, rubber: .5 } },
    mounts:  { n: 'Опоры двигателя и КПП', g: 'Двигатель', sk: 'eng', rep: 0, repl: 1.6, part: 60, life: 40, age: .6, w: .5, mat: { metal: .5, rubber: .5 } },
    manifold:{ n: 'Выпускной коллектор', g: 'Двигатель', sk: 'eng', rep: .8, repl: 2.2, part: 110, life: 30, age: .6, w: .6, rusty: 1, mat: { metal: 2 } },
    fpump:   { n: 'Бензонасос', g: 'Двигатель', sk: 'eng', rep: .6, repl: .9, part: 55, life: 50, age: .6, w: .6, wear: 1, mat: { metal: .5, gen: .3 } },
    plugs:   { n: 'Свечи и высоковольтные провода', g: 'Двигатель', sk: 'elec', rep: 0, repl: .5, part: 22, life: 110, age: .4, w: .4, wear: 1, mat: { gen: .3 } },
    wpump:   { n: 'Помпа', g: 'Охлаждение', sk: 'eng', rep: 0, repl: 1.4, part: 48, life: 50, age: .5, w: .7, wear: 1, mat: { metal: .7 } },
    thermo:  { n: 'Термостат', g: 'Охлаждение', sk: 'eng', rep: 0, repl: .5, part: 14, life: 40, age: .7, w: .3, mat: { metal: .2 } },
    oilpump: { n: 'Масляный насос', g: 'Двигатель', sk: 'eng', rep: 1, repl: 2.8, part: 70, life: 25, age: .2, w: .8, crit: 1, mat: { metal: 1 } },
    diff:    { n: 'Дифференциал', g: 'Трансмиссия', sk: 'trans', rep: 2.5, repl: 3, part: 280, life: 22, age: .2, w: 1, mat: { metal: 3 } },
    fshock:  { n: 'Амортизаторы передние', g: 'Подвеска и рулевое', sk: 'chassis', rep: 0, repl: 1.2, part: 70, life: 90, age: .5, w: .6, wear: 1, mat: { metal: 1 } },
    rshock:  { n: 'Амортизаторы задние', g: 'Подвеска и рулевое', sk: 'chassis', rep: 0, repl: .9, part: 60, life: 90, age: .5, w: .5, wear: 1, mat: { metal: 1 } },
    pss:     { n: 'Насос ГУР', g: 'Подвеска и рулевое', sk: 'chassis', rep: .8, repl: 1.1, part: 85, life: 40, age: .5, w: .5, mat: { metal: 1 } },
    mcyl:    { n: 'ГТЦ и тормозные шланги', g: 'Тормоза', sk: 'chassis', rep: .7, repl: 1.3, part: 55, life: 25, age: .9, w: .7, rusty: 1, mat: { metal: .5, rubber: .3 } },
    rims:    { n: 'Диски колёсные', g: 'Колёса', sk: 'chassis', rep: .6, repl: .5, part: 90, life: 8, age: .4, w: .5, rusty: 1, mat: { metal: 2 } },
    alt:     { n: 'Генератор', g: 'Электрика', sk: 'elec', rep: .6, repl: .9, part: 70, life: 45, age: .6, w: .7, wear: 1, mat: { metal: 1 } },
    battery: { n: 'Аккумулятор', g: 'Электрика', sk: 'elec', rep: 0, repl: .3, part: 45, life: 30, age: 3.5, w: .5, wear: 1, mat: { gen: 1, chem: 1 } },
    ecu:     { n: 'ЭБУ и реле', g: 'Электрика', sk: 'elec', rep: 1, repl: .8, part: 160, life: 8, age: .8, w: .6, mat: { gen: .3 } },
    gauges:  { n: 'Приборная панель', g: 'Электрика', sk: 'elec', rep: .8, repl: 1.2, part: 90, life: 10, age: .8, w: .4, mat: { gen: .5, plast: .3 } },
    glass:   { n: 'Стёкла и уплотнители', g: 'Кузов и салон', sk: 'body', rep: .5, repl: 1.5, part: 120, life: 6, age: .9, w: .6, mat: { gen: 1 } },
    hvac:    { n: 'Печка и кондиционер', g: 'Кузов и салон', sk: 'elec', rep: 1.2, repl: 3, part: 140, life: 25, age: .9, w: .6, mat: { metal: 1, gen: .5 } }
  };
  // группы: по размеру и значимости, внутри — от крупного к мелкому
  const GROUPS = [
    ['Двигатель', ['block', 'head', 'gasket', 'timing', 'turbo', 'intake', 'manifold', 'fuel', 'fpump', 'ign', 'plugs', 'mounts']],
    ['Охлаждение', ['cool', 'wpump', 'thermo', 'oilpump', 'lube']],
    ['Трансмиссия', ['gearbox', 'clutch', 'transfer', 'diff', 'drive']],
    ['Подвеска и рулевое', ['fsusp', 'rsusp', 'fshock', 'rshock', 'steer', 'pss']],
    ['Тормоза', ['brakes', 'discs', 'pads', 'mcyl']],
    ['Колёса', ['rims', 'wheels']],
    ['Выпуск', ['exh']],
    ['Электрика', ['wiring', 'ecu', 'alt', 'start', 'battery', 'gauges', 'hl_fl', 'hl_fr', 'tl_rl', 'tl_rr']],
    ['Кузов и салон', ['frame', 'panels', 'interior', 'glass', 'hvac']]
  ];
  const LAY = { 'Двигатель': 'Двигатель', 'Охлаждение': 'Двигатель', 'Трансмиссия': 'Трансмиссия', 'Подвеска и рулевое': 'Ходовая', 'Тормоза': 'Ходовая', 'Колёса': 'Колёса', 'Выпуск': 'Двигатель', 'Электрика': 'Электрика', 'Кузов и салон': 'Кузов' };
  const all = Object.assign({}, N0, NEW);
  D.nodes = {}; D.nodeIds = [];
  for (const [g, ids] of GROUPS) for (const id of ids) { const nd = all[id]; nd.g = id === 'oilpump' || id === 'lube' ? 'Двигатель' : g; nd.lay = LAY[nd.g]; D.nodes[id] = nd; D.nodeIds.push(id); }
  D.groups = GROUPS.map(x => x[0]);
  D.NODES_V6 = D.nodeIds.length;   // 50

  // ---------- тюнинг, жизненно важные, «не докатить», каскады ----------
  Object.assign(D.perfNode, { plugs: 'hp', manifold: 'hp', fshock: 'grip', rshock: 'grip', rims: 'grip', diff: 'grip' });
  Object.assign(D.vital, { timing: 1, fpump: 1, battery: 1, rims: 1, mcyl: 1, oilpump: 1, diff: 1 });
  Object.assign(D.stuck || {}, {});
  Object.assign(D.cascade, { wpump: ['cool', 'gasket'], thermo: ['cool'], timing: ['head'], oilpump: ['block', 'head'], alt: ['battery'], battery: ['start'], mcyl: ['brakes'], pss: ['steer'], fshock: ['fsusp', 'wheels'], rshock: ['rsusp'], diff: ['drive'], plugs: ['ign'], manifold: ['exh'], rims: ['wheels'], mounts: ['drive'], ecu: ['fuel'], hvac: ['interior'], glass: ['interior'] });
  D.FLUID = Object.assign(D.FLUID || {}, { wpump: { chem: 4 }, thermo: { chem: 2 }, oilpump: { oil: 4 }, diff: { oil: 1.5 }, pss: { oil: .8 }, mcyl: { chem: .6 }, hvac: { chem: 1 } });

  // ---------- поломки: выверенные старые ----------
  const S0 = D.sym;
  S0.overheat.c = { cool: 4, wpump: 4, thermo: 4, gasket: 2.5, wiring: .8 };
  S0.no_crank.c = { battery: 5, start: 4, wiring: 2, block: .5 };
  S0.battery.c = { alt: 5, battery: 5, wiring: 2 };
  S0.cold_knock.c = { head: 3, timing: 3, block: 3, manifold: 3 };
  S0.loud_exh.c = { exh: 5, manifold: 4, gasket: 1 };
  S0.play.c = { steer: 5, pss: 3, fsusp: 3 };
  S0.knock_bumps.c = { fsusp: 4, fshock: 3, rsusp: 2, rshock: 2, steer: 1 };
  S0.vibration.c = { wheels: 3, rims: 4, drive: 2, mounts: 1 };
  S0.misfire.c = { plugs: 5, ign: 3, fuel: 2, head: 1.5, intake: 1.5, ecu: 1 };
  S0.no_start.c = { fuel: 3, fpump: 4, ign: 4, timing: 1.5, ecu: 1.5, wiring: 1 };
  S0.gremlin.c = { wiring: 5, ecu: 2, gauges: 2, battery: 1 };
  S0.gauges.c = { gauges: 5, wiring: 2, hvac: 2, thermo: 2 };
  S0.oil_leak.c = { lube: 6, gearbox: 2, diff: 1.5, pss: 1, oilpump: .5 };
  S0.whine.c = { diff: 5, drive: 3, wheels: 1.5, gearbox: 1 };
  S0.brake_bad.c = { pads: 5, discs: 3, brakes: 3, mcyl: 4 };
  S0.brake_vib.c = { discs: 7, rims: 1, fsusp: 1 };
  S0.pull.c = { wheels: 3, brakes: 2, fsusp: 3, steer: 1 };
  S0.damp.c = { glass: 4, hvac: 3, interior: 3, panels: 1 };
  S0.white_smoke.c = { gasket: 6, head: 2, wpump: .5 };

  // ---------- 40 новых поломок ----------
  const add = (id, n, v, c, tests, x) => { S0[id] = Object.assign({ n, v, c }, x || {}); D.symTests[id] = tests; };
  add('belt_squeal', 'Визг ремня на холодную', 'С утра визжит под капотом, потом успокаивается', { alt: 3, wpump: 2, pss: 2 }, ['drive', 'elec']);
  add('temp_low', 'Мотор не прогревается, печка холодная', 'Стрелка температуры еле от нуля отходит', { thermo: 6, gauges: 2 }, ['coolt', 'drive']);
  add('coolant_leak', 'Лужа антифриза под машиной', 'Под мордой зелёная лужица, сладко пахнет', { wpump: 4, cool: 4, hvac: 1.5 }, ['coolt', 'lift'], { puddle: '#3f8f5a' });
  add('heater_dead', 'Печка не греет', 'Зимой в машине как на улице', { hvac: 5, thermo: 3, cool: 1 }, ['coolt', 'elec']);
  add('ac_warm', 'Кондиционер дует тёплым', 'Включаю холод — дует как фен', { hvac: 6, wiring: 1 }, ['elec', 'drive']);
  add('sweet_cabin', 'Сладкий запах в салоне, потеют стёкла', 'Стёкла изнутри мокрые и пахнет сиропом', { hvac: 6, gasket: 1 }, ['coolt', 'walk']);
  add('oil_light', 'Мигает лампа давления масла', 'На светофоре загорается красная маслёнка', { oilpump: 5, block: 3, lube: 1 }, ['compr', 'scan']);
  add('top_tick', 'Цокот в верхней части мотора', 'Сверху тикает, как часы', { head: 4, timing: 2, oilpump: 2 }, ['drive', 'compr']);
  add('timing_rattle', 'Треск на запуске, потом тише', 'Заводишь — секунду трещит, как цепью по ведру', { timing: 6, oilpump: 2 }, ['drive', 'scan']);
  add('backfire', 'Хлопки в глушитель при сбросе газа', 'Бахает сзади, как из ружья', { exh: 3, manifold: 3, ign: 3, fuel: 1.5 }, ['scan', 'fuelp']);
  add('intake_pop', 'Чихает во впуск', 'Под капотом чихает, а машина дёргается', { ign: 4, fuel: 3, intake: 2, timing: 1.5 }, ['scan', 'fuelp']);
  add('stall_idle', 'Глохнет на холостых', 'Подъезжаю к светофору — и глохнет', { fuel: 4, intake: 3, ecu: 2, ign: 1 }, ['scan', 'fuelp']);
  add('hesitation', 'Провал при нажатии на газ', 'Жмёшь газ — она думает, потом едет', { fuel: 4, fpump: 3, ign: 2, intake: 1 }, ['fuelp', 'drive']);
  add('hot_restart', 'На горячую не заводится', 'Заглушил у магазина — и полчаса жду, пока остынет', { fpump: 4, fuel: 3, start: 2, ign: 1 }, ['fuelp', 'elec'], { norun: 1 });
  add('fuel_smell', 'Запах бензина', 'В гараже воняет бензином, жена ругается', { fuel: 5, fpump: 3 }, ['fuelp', 'lift']);
  add('thirsty', 'Ест бензин как не в себя', 'Заправляюсь через день, раньше — раз в неделю', { fuel: 4, ign: 2, thermo: 2, ecu: 2, wheels: 1 }, ['scan', 'fuelp']);
  add('black_smoke', 'Чёрный дым, пахнет бензином', 'Сзади коптит как паровоз', { fuel: 6, ecu: 2, intake: 1 }, ['fuelp', 'scan'], { smoke: '#2b2b2b' });
  add('shift_clunk', 'Удар при включении D или R', 'Ставлю на «драйв» — машину пинает', { mounts: 4, gearbox: 3, diff: 2, drive: 1 }, ['lift', 'drive']);
  add('engine_rock', 'Мотор дёргается при запуске и остановке', 'Глушу — а мотор качает, как лодку', { mounts: 6, ign: 1 }, ['lift', 'walk']);
  add('clutch_pedal', 'Педаль сцепления проваливается', 'Педаль уходит в пол и не возвращается', { clutch: 6, mcyl: 1 }, ['drive', 'lift']);
  add('clutch_judder', 'Дёргает при трогании', 'Трогаюсь — машину трясёт, как телегу', { clutch: 5, mounts: 3, drive: 1 }, ['drive']);
  add('diff_howl', 'Гул сзади на разгоне и сбросе', 'Сзади гудит, как самолёт заходит на посадку', { diff: 6, drive: 2 }, ['drive', 'lift']);
  add('cv_click', 'Щелчки в поворотах', 'На парковке в повороте щёлкает', { drive: 7 }, ['drive', 'lift']);
  add('bouncy', 'Раскачивается на волнах', 'После кочки качается, как на пружинах', { fshock: 4, rshock: 4, fsusp: 1 }, ['drive', 'lift']);
  add('nose_dive', 'Клюёт носом при торможении', 'Притормаживаю — нос в асфальт', { fshock: 6, fsusp: 1 }, ['drive', 'lift']);
  add('rear_sag', 'Зад просел', 'Сзади сидит низко, даже пустая', { rsusp: 5, rshock: 3 }, ['walk', 'lift']);
  add('tire_edge', 'Шины едят по краю', 'Резина стёрлась с одной стороны за полгода', { fsusp: 4, steer: 2, wheels: 2 }, ['lift', 'walk']);
  add('wander', 'Водит по колее, руль «пустой»', 'На трассе руль надо всё время ловить', { steer: 4, fsusp: 3, wheels: 2 }, ['drive', 'lift']);
  add('heavy_steer', 'Тяжёлый руль на парковке', 'Крутить руль — как качаться в спортзале', { pss: 6, steer: 2, wheels: 1 }, ['drive', 'lift']);
  add('hard_pedal', 'Тугая педаль тормоза', 'Тормоз жму двумя ногами', { mcyl: 4, brakes: 2, intake: 1.5 }, ['drive', 'lift']);
  add('brake_grind', 'Скрежет металла при торможении', 'Тормозишь — скрежет, как ножом по тарелке', { pads: 6, discs: 3 }, ['lift', 'drive']);
  add('brake_drag', 'Колесо горячее после поездки, пахнет', 'Одно колесо после города не потрогать', { brakes: 6, mcyl: 1, pads: 1 }, ['lift', 'drive']);
  add('handbrake', 'Ручник не держит', 'На горке ставлю на ручник — катится', { brakes: 4, pads: 2, rsusp: .5 }, ['lift']);
  add('dim_lights', 'Свет тускнеет на холостых', 'На светофоре фары гаснут, газанёшь — ярче', { alt: 5, battery: 2, wiring: 2 }, ['elec', 'scan']);
  add('charge_light', 'Горит лампа зарядки', 'На щитке горит красная батарейка', { alt: 6, wiring: 2 }, ['elec']);
  add('dash_dead', 'Не работает спидометр и приборы', 'Стрелки лежат, еду на глаз', { gauges: 6, wiring: 2, drive: .5 }, ['elec', 'scan']);
  add('fuses', 'Горят предохранители', 'Меняю предохранитель — через день опять', { wiring: 6, hvac: 1, ecu: 1 }, ['elec']);
  add('check_engine', 'Горит «Check Engine»', 'На щитке горит оранжевый моторчик', { ecu: 4, fuel: 2, intake: 2, ign: 1, exh: 1 }, ['scan']);
  add('wind_noise', 'Свист ветра, капает из-под уплотнителя', 'На трассе свистит, после мойки вода на коврике', { glass: 6, panels: 1 }, ['walk']);
  add('windshield_crack', 'Трещина на лобовом стекле', 'Камень прилетел, теперь трещина ползёт', { glass: 8 }, ['walk']);
  D.nodeSyms = {}; for (const s in S0) for (const nd in S0[s].c) (D.nodeSyms[nd] = D.nodeSyms[nd] || []).push(s);
  for (const id of D.nodeIds) D.nodeSyms[id] = D.nodeSyms[id] || [];
  D.NEW_SYMS = 40;

  // ---------- тесты видят новые узлы ----------
  const T = D.tests;
  Object.assign(T.walk.nodes, { rims: 25, glass: 15, battery: 35, rshock: 30, fshock: 35 });
  Object.assign(T.drive.nodes, { mounts: 22, diff: 20, fshock: 20, rshock: 22, pss: 18, mcyl: 24, timing: 30, hvac: 30, gauges: 22 });
  Object.assign(T.lift.nodes, { rims: 12, fshock: 14, rshock: 14, mounts: 14, diff: 16, mcyl: 12, manifold: 14, pss: 16, wpump: 22 });
  Object.assign(T.elec.nodes, { alt: 10, battery: 8, ecu: 16, gauges: 12, hvac: 18 });
  Object.assign(T.fuelp.nodes, { fpump: 8, plugs: 12 });
  Object.assign(T.coolt.nodes, { wpump: 12, thermo: 10, hvac: 16 });
  Object.assign(T.scan.nodes, { plugs: 6, ecu: 8, timing: 12, alt: 10, battery: 10, oilpump: 18 });
  Object.assign(T.compr.nodes, { timing: 14, oilpump: 20 });
  // v6.0: проверка жидкостей — щуп, бачки, цвет и запах
  T.fluids = { n: 'Проверка всех жидкостей', min: 10, nodes: { lube: 30, cool: 30, gasket: 30, mcyl: 25, pss: 25 }, fluids: 1 };
  for (const s of ['overheat', 'white_smoke', 'oil_leak', 'brake_bad', 'play', 'heavy_steer', 'coolant_leak', 'oil_light', 'hard_pedal']) D.symTests[s] = ['fluids'].concat(D.symTests[s] || []);

  // ---------- жидкости ----------
  // cap — литров в средней машине; can — канистра; drum — бочка; цены за единицу в $1988
  D.fluids = {
    oil:   { n: 'Моторное масло', short: 'Масло', cap: 4.5, can: { l: 4, p: 9 }, drum: { l: 200, p: 300 }, c: '#c9a227', node: 'lube' },
    cool:  { n: 'Антифриз', short: 'Антифриз', cap: 8, can: { l: 4, p: 7 }, drum: { l: 200, p: 240 }, c: '#3fa55b', node: 'cool' },
    brake: { n: 'Тормозная жидкость', short: 'Тормозуха', cap: 1, can: { l: 1, p: 4 }, drum: { l: 20, p: 55 }, c: '#d8cf9a', node: 'mcyl' },
    atf:   { n: 'Трансмиссионное масло и ATF', short: 'ATF', cap: 4, can: { l: 4, p: 11 }, drum: { l: 200, p: 360 }, c: '#b4322b', node: 'gearbox' },
    ps:    { n: 'Жидкость ГУР', short: 'ГУР', cap: 1, can: { l: 1, p: 4 }, drum: { l: 20, p: 50 }, c: '#c75a4a', node: 'pss' }
  };
  D.fluidIds = Object.keys(D.fluids);

  // ---------- расходники ----------
  D.cons = {
    wd40:    { n: 'Проникающая смазка WD-40', short: 'WD-40', p: 3, use: 'закисшие гайки и болты' },
    contact: { n: 'Очиститель контактов', short: 'Контакты', p: 4, use: 'электрика: тесты пробником и мотор-тестером, работы по электрике' },
    brakecl: { n: 'Очиститель тормозов', short: 'Тормоза', p: 3, use: 'колодки, диски, суппорты, ГТЦ' },
    silicone:{ n: 'Силиконовая смазка', short: 'Силикон', p: 4, use: 'направляющие суппортов, резинки, уплотнители' },
    carbcl:  { n: 'Очиститель карбюратора', short: 'Карбклинер', p: 3, use: 'топливная система, впуск, проверка топлива' }
  };
  D.consIds = Object.keys(D.cons);
  // сколько баллона уходит на тест / работу
  D.consTest = { elec: { contact: .25 }, scan: { contact: .1 }, fuelp: { carbcl: .2 }, lift: { wd40: .05 } };
  D.consJob = { pads: { brakecl: .35, silicone: .1 }, discs: { brakecl: .35 }, brakes: { brakecl: .4, silicone: .15 }, mcyl: { brakecl: .2 },
    wiring: { contact: .3 }, ecu: { contact: .25 }, gauges: { contact: .2 }, alt: { contact: .15 }, start: { contact: .15 }, battery: { contact: .1 }, ign: { contact: .2 },
    fuel: { carbcl: .4 }, intake: { carbcl: .3 }, fpump: { carbcl: .15 }, glass: { silicone: .3 }, lube: { silicone: .1 }, steer: { silicone: .1 } };

  // ---------- зависимости снятия (симулятор) ----------
  // что надо снять, чтобы добраться до узла. В аркаде не нужно.
  D.deps = {
    block: ['head', 'intake', 'manifold', 'timing', 'fuel', 'ign', 'oilpump', 'mounts', 'clutch'],
    head: ['intake', 'manifold', 'timing', 'fuel', 'ign', 'plugs'], gasket: ['head'], timing: ['wpump'], oilpump: ['timing'],
    turbo: ['manifold'], clutch: ['gearbox'], gearbox: ['drive'], transfer: ['drive'],
    discs: ['rims', 'brakes'], brakes: ['rims'], pads: ['rims'], wheels: ['rims'], fsusp: ['rims'], rsusp: ['rims'], fshock: ['rims'], rshock: ['rims'],
    wpump: ['alt'], thermo: [], cool: [], gauges: [], ecu: [], hvac: ['gauges'], interior: [], glass: []
  };
  // снятие сборкой: снял колесо в сборе — резина поехала вместе с диском, без разбортовки
  D.assembly = { rims: ['wheels'] };
  // закисание и крошение: базовая вероятность при плохом состоянии и что случается
  D.seize = {
    rims: { p: .35, k: 'stuck', t: 'закисли колёсные гайки' }, exh: { p: .55, k: 'crumble', t: 'трубы приварились ржавчиной и ломаются' },
    manifold: { p: .55, k: 'crumble', t: 'шпильки коллектора обламываются' }, discs: { p: .4, k: 'stuck', t: 'диск прикипел к ступице' },
    brakes: { p: .35, k: 'stuck', t: 'направляющие суппорта закисли' }, mcyl: { p: .3, k: 'crumble', t: 'штуцер трубки скругляется' },
    fsusp: { p: .45, k: 'stuck', t: 'болты рычагов прикипели к сайлентблокам' }, rsusp: { p: .4, k: 'stuck', t: 'болты прикипели' },
    fshock: { p: .4, k: 'stuck', t: 'гайка штока проворачивается' }, rshock: { p: .4, k: 'stuck', t: 'нижний болт амортизатора закис' },
    plugs: { p: .2, k: 'crumble', t: 'свеча прикипела, резьба тянется' }, thermo: { p: .25, k: 'crumble', t: 'болты крышки термостата сгнили' },
    head: { p: .2, k: 'stuck', t: 'болт ГБЦ еле поддаётся' }, wpump: { p: .25, k: 'stuck', t: 'помпа прикипела к блоку' },
    drive: { p: .3, k: 'stuck', t: 'ступичная гайка закисла' }, steer: { p: .3, k: 'stuck', t: 'наконечник рулевой тяги прикипел' },
    lube: { p: .2, k: 'crumble', t: 'старая прокладка раскрошилась, пришлось счищать' }, gasket: { p: .3, k: 'crumble', t: 'прокладка пригорела, счищать по кусочку' }
  };

  // ---------- Skarv 9000: ранний CSE с длинной крышей ----------
  if (D.models.skarv9) Object.assign(D.models.skarv9, { name: '9000 CSE', body: 'wagon', y: [1986, 1991], cse: 1 });

  // ---------- миграция старой машины на 50 узлов ----------
  const SRC = { timing: 'head', mounts: 'block', manifold: 'exh', fpump: 'fuel', plugs: 'ign', wpump: 'cool', thermo: 'cool', oilpump: 'lube', diff: 'drive', fshock: 'fsusp', rshock: 'rsusp', pss: 'steer', mcyl: 'brakes', rims: 'wheels', alt: 'start', battery: 'start', ecu: 'wiring', gauges: 'wiring', glass: 'interior', hvac: 'interior' };
  D.SRC6 = SRC;
  D.migrate6 = function (car) {
    const nd = car.nodes; if (!nd || nd.timing || nd.rims) return false;
    const r = WW.U.mk((car.seed || 1) + 606);
    for (const id in SRC) { const s = nd[SRC[id]]; if (!s) continue; const t = Math.max(4, Math.min(99, s.t + (r() - .5) * 24)); nd[id] = { t, lo: Math.max(0, Math.min(s.lo, t) - 6), hi: Math.min(100, Math.max(s.hi, t) + 6), grade: 'oem', reps: 5, orig: true }; if (s.gone && (id === 'rims')) nd[id].gone = true; }
    const o = {}; for (const id of D.nodeIds) if (nd[id]) o[id] = nd[id]; car.nodes = o;
    return true;
  };
})(globalThis.WW);
