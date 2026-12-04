// WRENCHWORLD — модальные окна: меню, итоги дня, события, аукцион, гонка, «вмешательство мастера».
(function (WW) {
  const U = WW.U, D = WW.D, C = WW.C, G = WW.G, O = WW.O, P = WW.P, M = WW.M, E = WW.E, R = WW.R, UI = WW.UI;
  const MOD = WW.MOD = { open: false, timers: [], key: null };
  const $ = id => document.getElementById(id), h = U.esc, $m = U.money, A = UI.act;
  const KEY = 'ww_release_v513_', PREVS = ['ww_release_v512_', 'ww_release_v511_', 'ww_release_v510_', 'ww_release_v59_', 'ww_release_v58_', 'ww_release_v57_', 'ww_release_v56_', 'ww_release_v55_', 'ww_release_v541_', 'ww_release_v54_', 'ww_release_v53_', 'ww_release_v521_', 'ww_release_v52_', 'ww_release_v51_', 'ww_release_v50_'], SLOTS = ['auto', '1', '2', '3'];
  // v5.9 продолжает сейвы v5.8 (потом v5.7); v5.8 продолжал сейвы v5.7 (потом v5.6 (потом v5.5 (потом v5.4.1 (потом v5.4, v5.3 (а если их нет — v5.2.1, v5.2, потом v5.1 и v5.0): при первом запуске копирует их к себе, оригиналы не трогает
  try { if (!SLOTS.some(sl => localStorage.getItem(KEY + 'save_' + sl))) { const PREV = PREVS.find(pv => SLOTS.some(sl => localStorage.getItem(pv + 'save_' + sl))); if (PREV) for (const sl of SLOTS) for (const k of ['save_', 'meta_']) { const v = localStorage.getItem(PREV + k + sl); if (v != null) try { localStorage.setItem(KEY + k + sl, v); } catch (e) { } } } } catch (e) { }
  MOD.show = function (html, cls, key) { MOD.clear(); const b = $('modalBox'); b.className = cls || ''; b.innerHTML = html; $('modal').classList.remove('hidden'); MOD.open = true; MOD.key = key || null; b.scrollTop = 0; };
  MOD.hide = function () { MOD.clear(); $('modal').classList.add('hidden'); MOD.open = false; MOD.key = null; MOD.onKey = null; };
  MOD.clear = function () { MOD.timers.forEach(t => { clearInterval(t); clearTimeout(t); cancelAnimationFrame(t); }); MOD.timers = []; };
  const every = (f, ms) => { const t = setInterval(f, ms); MOD.timers.push(t); return t; };
  const later = (f, ms) => { const t = setTimeout(f, ms); MOD.timers.push(t); return t; };

  // ---------- сейвы ----------
  MOD.saveTo = function (slot) {
    const S = WW.S; if (!S) return false;
    try { localStorage.setItem(KEY + 'save_' + slot, G.save()); localStorage.setItem(KEY + 'meta_' + slot, JSON.stringify({ date: G.date(), money: Math.round(S.money), rep: Math.round(G.rep()), scn: D.scenarios[S.scn] ? D.scenarios[S.scn].n : '', at: Date.now() })); return true; }
    catch (e) { G.toast('Не удалось сохранить: ' + e.message, 'bad'); return false; }
  };
  MOD.meta = function (slot) { try { return JSON.parse(localStorage.getItem(KEY + 'meta_' + slot)); } catch (e) { return null; } };
  MOD.loadFrom = function (slot) {
    try { const j = localStorage.getItem(KEY + 'save_' + slot); if (!j || !G.load(j)) return false; WW.started = true; MOD.hide(); UI.close(); UI.setSpeed(0); R.fit(); UI.pops(null); UI.hud(true); if (WW.S.phase === 'summary') MOD.summary(); else if (WW.S.phase === 'over') MOD.over(); else if (WW.S.phase === 'race') MOD.race(); G.toast('Игра загружена. Стоит на паузе — жми Пробел.', 'info'); return true; }
    catch (e) { return false; }
  };
  WW.on('save', () => MOD.saveTo('auto'));

  // ---------- меню ----------
  MOD.chooseLanguage = function (launch) {
    MOD.show('<h1>WRENCH<span class="acc">WORLD</span></h1>' +
      '<h2 translate="no"><span lang="en">Choose your language</span> / <span lang="ru">Выбери язык</span></h2>' +
      WW.I18n.controls('chooseLanguage'), '', 'language');
    const box = $('modalBox');
    box.querySelector('[data-lang="' + WW.I18n.preferred + '"]').focus();
    A.chooseLanguage = d => {
      WW.I18n.select(d.lang);
      MOD.hide();
      delete A.chooseLanguage;
      launch();
    };
  };
  // ---------- проверка обновлений: идём по версиям по порядку, непропускаемое окно перед предупреждением ----------
  WW.VERSION = [5, 13]; WW.PAGES = 'https://radayee.github.io/wrenchworld/';
  const vName = v => v[0] + '.' + v[1], vUrl = v => WW.PAGES + 'v' + vName(v) + '/';
  // существует ли версия: GitHub Pages отдаёт index.html только у выпущенных папок
  MOD.hasVersion = async v => { const r = await fetch(vUrl(v) + 'index.html', { method: 'HEAD', cache: 'no-store' }); return r.ok; };
  // последняя версия: v5.12 есть? v5.13 есть? ... нет — пробуем следующую мажорную v6.0, нет и её — остаёмся на найденной. Потолок: 10.30
  MOD.findLatest = async function (cur, onStep) {
    let last = cur, v = cur.slice();
    for (;;) {
      const nextMinor = [v[0], v[1] + 1], nextMajor = [v[0] + 1, 0]; let found = null;
      for (const cand of [nextMinor, nextMajor]) {
        if (cand[0] > 10 || cand[1] > 30) continue;
        if (onStep) onStep(cand); if (await MOD.hasVersion(cand)) { found = cand; break; }
      }
      if (!found) return last; last = v = found;
    }
  };
  MOD.updates = function (next) {
    const cur = WW.VERSION, curN = vName(cur);
    MOD.show(`<h1>WRENCH<span class="acc">WORLD</span></h1><div id="updBody"><h2>Обновления</h2><p class="mut">Ты играешь в версию v${curN}. Проверим, не вышла ли новее.</p><div class="row" style="margin-top:12px"><span style="flex:1"></span><button class="btn pri" data-a="updCheck">Проверить обновления</button></div></div>`, '', 'updates');
    MOD.onKey = null; const body = () => $('updBody'), proceed = () => { delete A.updCheck; delete A.updPlay; delete A.updGo; delete A.updHooray; MOD.hide(); MOD.disclaimer(next); };
    A.updPlay = proceed; let timer = null;
    A.updCheck = async () => {
      body().innerHTML = '<h2>Проверяю…</h2><p class="mut" id="updStep">Смотрю, есть ли новая версия.</p>';
      let latest;
      try { latest = await MOD.findLatest(cur, c => { const e = $('updStep'); if (e) e.textContent = 'Проверяю v' + vName(c) + '…'; }); }
      catch (e) { if (!body()) return; body().innerHTML = '<h2>Не удалось проверить</h2><p class="mut">Нет связи с сервером версий. Можно повторить или играть в эту версию.</p><div class="row" style="margin-top:12px"><span style="flex:1"></span><button class="btn pri" data-a="updCheck">Повторить</button><button class="btn" style="background:#b3261e;border-color:#b3261e;color:#fff" data-a="updPlay">Играть в эту версию</button></div>'; return; }
      if (!body()) return;
      if (latest[0] === cur[0] && latest[1] === cur[1]) {
        let left = 3; body().innerHTML = '<h2>Вы играете в последнюю версию игры!</h2><p class="mut">v' + curN + ' — самая свежая.</p><div class="row" style="margin-top:14px;justify-content:center"><button class="btn pri" data-a="updHooray" style="font-size:30px;padding:14px 48px">УРА <span id="updT" class="sm">(3)</span></button></div>';
        A.updHooray = () => { clearInterval(timer); proceed(); };
        timer = setInterval(() => { left--; const t = $('updT'); if (t) t.textContent = '(' + Math.max(0, left) + ')'; if (left <= 0) { clearInterval(timer); if (A.updHooray) proceed(); } }, 1000);
        return;
      }
      const n = vName(latest); A.updGo = () => { location.href = vUrl(latest); };
      body().innerHTML = '<h2>Вышла новая версия: v' + n + '</h2><p class="mut">Ты играешь в v' + curN + '. Сохранения новой версии подхватят твои, а старые версии остаются доступными.</p><div class="row" style="margin-top:14px"><button class="btn" style="background:#2e7d32;border-color:#2e7d32;color:#fff" data-a="updGo">Перейти к новой версии</button><span style="flex:1"></span><button class="btn" style="background:#b3261e;border-color:#b3261e;color:#fff" data-a="updPlay">Играть в эту версию</button></div>';
    };
  };
  // предупреждение при каждом запуске: игра сделана под ПК
  MOD.disclaimer = function (next) {
    const touch = (window.matchMedia && matchMedia('(pointer: coarse)').matches) || Math.min(window.innerWidth, window.innerHeight) < 700;
    MOD.show(`<h1>WRENCH<span class="acc">WORLD</span></h1><div class="pcwarn"><div class="pcico">🖥️</div><div><h2>Игра сделана под компьютер</h2>
      <p>Дизайн рассчитан на мышь, клавиатуру и большой экран. На телефонах и планшетах кнопки мелкие, панели тесные, а карту и салон неудобно трогать пальцем — это совсем не тот опыт, ради которого стоит играть.</p>
      ${touch ? '<p class="acc"><b>Похоже, ты сейчас с телефона или планшета. Лучше садись за комп.</b></p>' : '<p class="mut">С телефона или планшета — лучше садись за комп.</p>'}</div></div>
      <div class="row" style="margin-top:12px"><span class="mut sm">Это сообщение показывается при каждом запуске.</span><span style="flex:1"></span><button class="btn pri" data-a="pcOk">Понятно, играю</button></div>`, '', 'pcwarn');
    const b = $('modalBox'), ok = b && b.querySelector('[data-a="pcOk"]'); if (ok) ok.focus();
    A.pcOk = () => { delete A.pcOk; MOD.hide(); next(); }; MOD.onKey = k => { if (A.pcOk) A.pcOk(); };
  };
  A.changeLanguage = d => {
    WW.I18n.select(d.lang);
    if (MOD.key === 'menu') MOD.menu();
    else UI.render(true);
  };
  MOD.menu = function () {
    const run = WW.started && WW.S && WW.S.phase !== 'over', am = MOD.meta('auto');
    let s = `<h1>WRENCH<span class="acc">WORLD</span></h1><div class="mut" style="margin-bottom:14px">Колони-сим про собственный автосервис · Rust Belt · v5.2.1 (ранний доступ)</div><div class="menu">`;
    if (run) s += `<button class="btn pri" data-a="mResume">▶ Вернуться в игру</button>`;
    else if (am) s += `<button class="btn pri" data-a="mLoad" data-s="auto">▶ Продолжить <span class="mut sm">— ${h(am.date)} · ${$m(am.money)}</span></button>`;
    s += `<button class="btn" data-a="mNew">Новая игра</button>`;
    if (run) s += `<button class="btn" data-a="mSaves" data-m="save">Сохранить</button>`;
    s += `<button class="btn" data-a="mSaves" data-m="load">Загрузить</button><button class="btn" data-a="mHelp">Как играть</button></div>
      <div class="row" style="margin-top:14px"><span class="mut">Громкость</span><input type="range" min="0" max="100" value="${Math.round(WW.A.vol * 100)}" data-i="vol"><span class="mut sm" style="margin-left:auto">Автосохранение — каждое игровое утро</span></div>`;
    s += `<div class="v5teaser"><span class="pill g">новое</span> <span class="sm">${h(MOD.TEASE[MOD.teaseI])}</span><div class="row" style="margin-top:6px">${btnB('Что нового', 'mNews', 'sm pri')}${btnB('История обновлений', 'mHistory', 'sm')}</div></div>`;
    s += '<h3>Язык</h3>' + WW.I18n.controls('changeLanguage');
    MOD.show(s, '', 'menu');
  };
  // ---------- что нового и история обновлений ----------
  // в меню — одна из новинок v5.0–5.2, при каждом запуске следующая
  MOD.TEASE = [
    'Садись в любую машину на своей площадке и осматривай салон сам: улики против слов продавца сбивают цену.',
    'На стойке приёмки играет радио: выбери станцию — и оно звучит фоном, пока работаешь.',
    'Эфир живой: станции идут по настоящим часам — включил и попал в середину песни.',
    'Песочница: год, участок, касса, ипотека, люди, клиенты, цены и ржавчина — всё настраивается под себя.',
    'Назови мастерскую по-своему: название появится на вывеске, в гонках и над боксами.',
    'Частники ждут прямо на карте города: позвони продавцу и послушай, честен ли он.',
    'Неходовая машина не заведётся и в салоне: щелчок, клин или стартер вхолостую — как в игре.',
    'Куда ушли деньги: разбор каждого наряда и сделки, простой, переделки и замороженные деньги.',
    'На карте всё полезное кликается: станки, стеллажи, ёмкости и стойка открывают свои панели.',
    'Шесть салонов под автопарк: своя посадка, приборы и двери, а печку и радио можно открыть крупным планом.',
    'Фургон с деталями разгружается в зоне выгрузки: размечай её на проезжей части двора, и он не полезет в склад сквозь стены.',
    'Клиент иногда просит вернуть старые детали: отдай без штрафа, а оставишь себе — он обидится.'
  ];
  MOD.teaseI = 0;
  try { MOD.teaseI = ((+localStorage.getItem('ww5_tease') || 0) + 1) % MOD.TEASE.length; localStorage.setItem('ww5_tease', MOD.teaseI); } catch (e) { MOD.teaseI = Math.floor(Math.random() * MOD.TEASE.length); }
  // v5.13 — разборка на запчасти
  MOD.NEWS513 = [
    'Кнопка «Разобрать на запчасти» теперь снимает и кузовные панели (от 30%): капот, крылья, двери, бамперы, багажник, крышу. Раньше брала только узлы. Узел-итог «Кузов: итог по панелям» не снимается.'
  ];
  // v5.12 — проверка обновлений
  MOD.NEWS512 = [
    'Перед предупреждением про ПК появилось окно «Обновления» с кнопкой «Проверить обновления». Пропустить его нельзя.',
    'Проверка идёт по порядку: следующая версия (5.13, 5.14 и так далее), если нет, то следующая мажорная (6.0), и так до 10.30. Нашлась новее: две кнопки, зелёная «Перейти к новой версии» и красная «Играть в эту версию». Не нашлась: «Вы играете в последнюю версию игры!» и большая кнопка УРА, окно закроется само через 3 секунды.',
    'Нет связи с сервером версий: можно повторить проверку или играть в эту версию.'
  ];
  // v5.11 — кузов по панелям
  MOD.NEWS511 = [
    'Кузовные панели можно снять на склад: капот, крылья, двери, бамперы, крышка багажника, крыша. Кнопка 🔧 в блоке «Кузов по панелям», только на своих машинах. Снятая панель лежит на складе и ставится обратно или на другую машину этой модели.',
    'При замене панели выбирается грейд детали: эконом, аналог, OEM, премиум, гоночный. Есть «Б/у по телефону» (открывает обзвон) и «Со склада».',
    'В списке грейдов замены узла появился «Б/у»: выбираешь его и попадаешь в обзвон разборок.',
    'Узел «Панели и краска» теперь называется «Кузов: итог по панелям». Это среднее по всем панелям и отдельно не ремонтируется: все работы идут по панелям.',
    'Объявление в газету про деталь стоит ровно 1$, это написано на складе и в подсказке.'
  ];
  // v5.10 — хлам и газета
  MOD.NEWS510 = [
    'Машина с убитой коробкой, сцеплением, ведущим мостом, рулём или тормозами больше не приезжает и не уезжает сама: только эвакуатор. Тест-драйв на такой тоже не сделать.',
    'Детали с состоянием меньше 15% это хлам: их нельзя чинить, ставить на машину, собирать из двух или продавать, только сдать в лом. Снятые со своей машины хламовые детали сразу уходят в контейнер, узел меньше 15% ремонту не подлежит, только замена.',
    'Детали со склада продаются через объявление в газету (платно, висит 5 дней). Цена на выбор: дёшево, по рынку или дорого. Чем дороже, тем реже приезжает покупатель. Пока деталь в объявлении, она занята и лежит на полке. Объявление можно снять.'
  ];
  // v5.9 — осмотр, оценка, OEM
  MOD.NEWS59 = [
    'Оценка машины при покупке больше не «400–7000»: вилка привязана к цене в объявлении и возрасту и пробегу, а после каждой проверки сужается.',
    'На выезд можно поехать налегке (глаза, толщиномер, салон, тест-драйв на ходу) или взять набор из мастерской: мотор-тестер, компрессия, топливо, охлаждение, электрика. Пока набор в выезде, этих тестов в мастерской нет, а выезд дольше.',
    'Проверки съедают терпение продавца. Кто-то боится, что вы что-нибудь сломаете, кто-то скрывает проблему. Отказ от проверки сам по себе подозрителен и даёт рычаг для торга. Если продавец устал, он может чуть поднять цену.',
    'Новые OEM-детали больше не заказать для машин, снятых с производства больше 10 лет назад. Остаются аналоги, б/у и NOS.',
    'Годы выпуска выверены по рынку США: E3, Roadster, Corsa, S300D, Stahl 944, Model A, Wapiti, Rabbit.'
  ];
  // v5.8 — б/у панели и NOS
  MOD.NEWS58 = [
    'Б/у кузовные панели ищут по телефону так же, как детали: в списке «Нужна деталь» появилась группа «Кузовные панели». Звонишь продавцам, слушаешь, кто врёт, посылаешь человека за панелью.',
    'У привезённой панели есть цвет, и он может не совпасть с машиной. Привезли красную дверь на зелёную машину: или красишь, или ездишь арлекином.',
    'В поиске б/у иногда попадаются NOS: новые детали из старой партии. Цены разные: от бросовых при ликвидации склада до оверпрайса у коллекционеров. NOS приезжает в идеальном состоянии (панель NOS в грунте, без цвета).'
  ];
  // v5.7 — покраска и ДТП
  MOD.NEWS57 = [
    'Покраска стала трёх видов: одна панель, «Покрасить кузов целиком» (все панели за раз, дешевле и быстрее, чем красить по одной) и «Покрасить всю машину» (кузов, проёмы дверей, моторный отсек, самый чистый результат).',
    'У своей машины можно выбрать цвет краски из палитры и сменить цвет авто. Клиентские машины красим в родной цвет.',
    'У каждой панели свой цвет. Машины приезжают и с дверью другого цвета, и с крылом от донора, и совсем редкими «арлекинами». Подержанная панель при замене тоже нередко другого цвета.',
    'Машины после ДТП: хороший кузов, но сильно мятый и со сломанными деталями в зоне удара (радиатор, фары, подвеска), или плохая ржавая и ещё битая. Удар виден в описании и на панелях, мятые места нарисованы на машине.'
  ];
  // v5.6 — места, поездки, салоны
  MOD.NEWS56 = [
    'Места упрощены: остались «двор» и «продажа». Клиентское и проектное места стали обычными дворовыми, старые сейвы переведены сами. Машину можно выставить на продажу и с обычного места. Витринное место стоит дороже, но даёт +4% к цене и больше предложений.',
    'В наряде «Кузов по панелям» теперь выше, чем «Смета и работы» (раньше было наоборот).',
    'Ржавчину можно снять при любом проценте, в том числе 4.9% и 5%: кнопка больше не прячется.',
    'Фургон доставки уезжает за край карты, а не пропадает посреди дороги.',
    'Поездки: на осмотр и за деталями сотрудник едет на машине или на такси, если машины нет. Отметь свою машину галкой «Разъездная» на её странице, и она ездит сама. Без галки спросим: такси или какая машина.',
    'Тест-драйв проводит сотрудник: он уезжает на машине клиента и возвращается с результатом.',
    'Салоны: зеркало заднего вида больше не показывает край отражения и задний ряд, ёлочка и другие аксессуары не оставляют шлейф при движении зеркала, часы везде электронные и стоят на своих местах.'
  ];
  // v5.5 — стройка, мини-игры, фары
  MOD.NEWS55 = [
    'Объекты можно переставлять: в режиме стройки кнопка «Переместить». Кликни по подъёмнику, мусорнику или украшению, затем по новому месту. Бесплатно, R поворачивает, Esc возвращает на место.',
    'Снос объекта теперь спрашивает подтверждение, чтобы случайный клик не убрал подъёмник.',
    'Покраска: ровным слоем считается шире диапазон, а 96% уже даёт 100%. Если слой ровный, мини-игра заканчивается сразу. Раньше 100% было почти недостижимо.',
    'Зачистка ржавчины: когда вся ржа снята, мини-игра завершается сама, ждать конца таймера не надо.',
    'Перегорела фара: теперь клиент жалуется на фару и говорит, что мигают встречные. Про задний фонарь он говорит, только если сломан задний фонарь.',
    'В салоне американского седана и пикапа ключ зажигания больше не лежит на рычаге КПП.'
  ];
  // v5.4.1 — ржавчина
  MOD.NEWS541 = [
    'Пятна ржавчины на кузове рисуются только когда её больше 15%. Раньше крупные пятна было видно даже при 5%.',
    'Ржавчины меньше 5% больше не бывает: после ремонта остаток до 5% округляется до нуля, и убрать её можно полностью. У новых машин тоже.',
    'При загрузке любого сохранения ржавчина 5% и меньше сразу округляется до нуля у всех машин, в том числе у лотов на рынке.',
    'Если ржавчины нет совсем, она появляется снова не мелочью, а сразу заметным пятном: со временем, как и раньше.'
  ];
  // v5.4 — старые детали клиентов
  MOD.NEWS54 = [
    'Старые детали клиентов: отдал — чуть больше доверия и оценка. Оставил себе — никаких штрафов, как раньше случайных жалоб больше нет.',
    'Иногда клиент сам просит: «Старые детали отдайте мне, пожалуйста». Отдать можно без штрафа, а если оставишь себе, клиент останется недоволен: упадут оценка и доверие.',
    'В каждом наряде есть свой выбор: отдать клиенту, оставить себе или в контейнер. Общая настройка в «Отходах» работает по умолчанию, а просьба клиента её переопределяет в пользу «отдать».'
  ];
  // v5.3 — зона выгрузки и мелкие баги
  MOD.NEWS53 = [
    'Зона выгрузки: фургон с деталями теперь заезжает в размеченную жёлтым зону на проезжей части двора. Без зоны он встаёт во дворе под открытым небом и в склад сквозь стены больше не едет.',
    'На стартовых участках зона выгрузки уже размечена, а на своём её можно закрасить самому в стройке, среди зон.',
    'Рихтовку, зачистку ржавчины и покраску панели можно заказать и при малом остатке. Перекраска больше не портит уже хорошую краску, а заплатка на ржавчину зоны не поднимает уровень выше нынешнего.',
    'Ёлочка и кубики в салоне поворачиваются «вглубь» не больше чем на 5° в каждую сторону, а кнопки радио под ними нажимаются как обычно.',
    '«Б/у» убрано из списка грейдов при замене: подержанные детали ищутся по телефону, где видно, у кого они и в каком состоянии.'
  ];
  // v5.2.1 — исправления обучения
  MOD.NEWS521 = [
    'Обучение не торопит: время запускается на обычной скорости, а ускорить Попс просит только там, где правда надо ждать. Шаги, которые проходят сами, не исчезают, пока их не успеешь прочитать.',
    'Попс — твой дед: это он отдаёт тебе заправку и свои старые машины.',
    'В обучении работаем над спорткаром — дедовым Firebolt.',
    'В салоне Попс показывает крупные зоны под машиной — приборы и замок, магнитолу, двери — и сам прокручивает к нужной, а его подсказка не закрывает то, что он подсветил.',
    'Попс сам докручивает длинную панель до кнопки, которую подсветил, и объясняет, куда деваются старые детали клиентов.'
  ];
  // v5.2
  MOD.NEWS52 = [
    'Радио на стойке приёмки: кликни по нему на карте или по «📻 Радио» в полосе новостей — станции и громкость. Играет фоном, пока работаешь, а когда сидишь в машине, его не слышно.',
    'Эфир живой: у каждой станции своё расписание по настоящим часам, и оно идёт само, даже когда радио выключено. Включил — попал в середину песни; у стойки и в машине играет одно и то же. Каждый час на WRNC и 95.5 начинается с новостей.',
    'Европейский салон: центральная панель с радио и климатом стоит ровно, а её ручки крутятся и по кругу, и движением вверх или вправо.',
    '«Школа Попса» учит всему новому: как сесть в салон, открыть бардачок, завести мотор, включить радио и вылезти, как кликать по объектам на карте, где на стойке радио, где держать слитые жидкости, где искать частников и куда смотреть, чтобы понять, куда ушли деньги.',
    '«Что нового» показывает все обновления пятой версии, а не только последнее.'
  ];
  // v5.1
  MOD.NEWS = [
    'В салоне — радио на шесть станций, у каждой свой жанр.',
    'Неходовая машина не заводится и в салоне: щёлкает реле, клинит мотор или стартер крутит вхолостую — как в игре. Если сняты коробка или колёса, мотор заведётся, но осмотр напишет, что своим ходом она не поедет.',
    'В заметках осмотра появилась строка «Двигатель»: как машина повела себя при запуске.',
    'Машина на ходу больше не показывается в салоне «раздетой» с вывезенным аккумулятором.'
  ];
  // что было нового в v5.0 — для тех, кто пришёл сразу в v5.1
  MOD.NEWS50 = [
    'Сесть в салон можно в любую машину на твоей площадке: клиентские в ремонте, свои проекты и витрина. За лобовым — твои боксы и вывеска.',
    'В салоне заработало радио на шесть станций.',
    'Ещё сто новостей на WRNC 98.7.',
    'Песочница: настраивается всё — год, участок, касса, ипотека, машины, люди, репутация, клиенты, цены, ржавчина, события и банкротство.',
    'Своё название мастерской: на вывеске, в гонках и над боксами за лобовым стеклом.',
    'Эвакуатор сгружает машины на площадку, а не в бокс.',
    'На карте проще попасть: рука-курсор меняется на палец над тем, что кликается, люди и машины ловятся с запасом, а станки, ёмкости и стойка открывают свои панели.',
    'Жидкости всегда остаются у нас: нет ёмкости — отработка стоит в старых бутылках, и игра просит купить бочку.',
    'Новая игра: после отказа от обучения сценарии больше не серые, а в обучении можно выбрать только старую заправку.',
    'Город перестроен: 2–4 моста через реку, без тупиков и мерцания карты.',
    'Частные объявления прямо на карте: продавец ждёт на парковке магазина, у дома или на ферме.',
    'Звонок продавцу: по ответам слышно, честный он, хитрит, не разбирается или знает только часть.',
    'Осмотр салона своими руками: шесть интерьеров под автопарк, улики против слов продавца — ложь становится аргументом в торге.',
    'Салоны перерисованы целиком: у каждого своя посадка, стойки, двери, сиденья и консоль. Замок зажигания — крупно, а магнитолу, печку и двери можно открыть крупным планом и крутить прямо там.',
    'Десять новых машин 1970–1990 и перерисованные кузова сверху.',
    'Куда ушли деньги: разбор каждого наряда и сделки, простой, переделки, замороженные деньги и предупреждения заранее.'
  ];
  MOD.HIST = [
    ['v5.13', 'Разборка на запчасти', null, 'Разборка на запчасти снимает и кузовные панели.'],
    ['v5.12', 'Проверка обновлений', null, 'При запуске окно проверки обновлений: новее есть, предложим перейти, нет, скажем, что версия последняя.'],
    ['v5.11', 'Кузов по панелям', null, 'Панели снимаются на склад, при замене выбирается грейд, б/у уводит в обзвон, реклама детали 1$.'],
    ['v5.10', 'Хлам и газета', null, 'Убитая КПП не ездит сама, детали меньше 15% только в лом, продажа деталей через объявление в газету.'],
    ['v5.9', 'Осмотр, оценка, OEM', null, 'Вилка оценки сужается при осмотре, выезд налегке или с набором, терпение и отказы продавцов, OEM-детали исчезают через 10 лет после конца выпуска.'],
    ['v5.8', 'Б/у панели и NOS', null, 'Кузовные панели ищут по телефону, у привезённых панелей свой цвет, в поиске б/у встречаются NOS-детали по разным ценам.'],
    ['v5.7', 'Покраска и ДТП', 'https://radayee.github.io/wrenchworld/v5.7/', 'Покраска панели, кузова и всей машины, выбор цвета, разноцветные панели и арлекины, машины после ДТП разной степени.'],
    ['v5.6', 'Поездки и места', 'https://radayee.github.io/wrenchworld/v5.6/', 'Два вида мест вместо четырёх, поездки на такси или разъездной машине, тест-драйв сотрудником, ржавчина снимается при любом проценте, поправлены зеркало, ёлочка и часы в салонах.'],
    ['v5.5', 'Стройка и мини-игры', 'https://radayee.github.io/wrenchworld/v5.5/', 'Объекты можно переставлять, снос спрашивает подтверждение, покраску можно выполнить на 100%, зачистка ржавчины завершается сама, жалоба на фару по делу.'],
    ['v5.4.1', 'Ржавчина', 'https://radayee.github.io/wrenchworld/v5.4.1/', 'Пятна ржавчины видны только выше 15%, а остаток до 5% после ремонта округляется до нуля.'],
    ['v5.4', 'Старые детали', 'https://radayee.github.io/wrenchworld/v5.4/', 'Старые детали клиентов: отдал — плюс к доверию и оценке, оставил себе — без штрафа, а если клиент просил вернуть и не отдали — недоволен.'],
    ['v5.3', 'Зона выгрузки', 'https://radayee.github.io/wrenchworld/v5.3/', 'Зона выгрузки для фургона с деталями, ржавчина, вмятины и покраска при малом остатке, ёлочка в салоне и «Б/у» не каталожный грейд.'],
    ['v5.2.1', 'Обучение без спешки', 'https://radayee.github.io/wrenchworld/v5.2.1/', 'Обучение на обычной скорости, Попс — твой дед, спорткар вместо жука, зоны салона в подсказках Попса.'],
    ['v5.2', 'Радио на стойке', 'https://radayee.github.io/wrenchworld/v5.2/', 'Радио на стойке приёмки с живым эфиром: станции идут по настоящим часам и играют фоном; ровная панель европейского салона; обучение про салон, радио и клики по карте.'],
    ['v5.1', 'Радио и честный запуск', 'https://radayee.github.io/wrenchworld/v5.1/', 'Радио на шесть станций, неходовые машины не заводятся и в салоне.'],
    ['v5.0', 'Осмотр своими руками', 'https://radayee.github.io/wrenchworld/v5.0/', 'Салоны машин изнутри: шесть интерьеров, улики, ложь продавца в торге, живое радио, звонки продавцам, город с мостами, песочница, своё название мастерской, разбор денег.'],
    ['v4.5m', 'Мобильная версия', 'https://radayee.github.io/wrenchworld/v4.5m/', 'Игра на телефонах и планшетах: жесты на картах, компактный интерфейс, кнопки зума. Обучение рекомендуется при первом запуске. Английский язык и выбор языка.'],
    ['v4', 'Кузовня и город', 'https://radayee.github.io/wrenchworld/v4/', 'Кузовной ремонт и мини-игры, отходы и экоштрафы, город с соседями и поездками сотрудников, больше данных о машинах, обучение «Школа Попса».'],
    ['v3', 'Гонки', 'https://radayee.github.io/wrenchworld/v3/', 'Клубная серия, автокросс и Junkyard 24. Клиенты и машины ведут себя на дорогах умнее, квесты и подсказки на карте, скорости ×1, ×8, ×16 и ×32.'],
    ['v2', 'Вторая сборка', 'https://radayee.github.io/wrenchworld-v2/', 'Доработка первой версии, опубликована отдельным сайтом.'],
    ['v1', 'Первый гараж', 'https://radayee.github.io/wrenchworld/', 'Старая заправка, клиенты и наряды, диагностика сквозь «туман», люди с навыками и характерами, флип машин, склад и станки, стройка и ипотека.']
  ];
  A.mNews = () => MOD.show(`<h2>Что нового</h2><h3 class="newsv">v5.13 · Разборка на запчасти</h3><ul class="newsl">${MOD.NEWS513.map(t => `<li>${h(t)}</li>`).join('')}</ul><h3 class="newsv">v5.12 · Проверка обновлений</h3><ul class="newsl">${MOD.NEWS512.map(t => `<li>${h(t)}</li>`).join('')}</ul><h3 class="newsv">v5.11 · Кузов по панелям</h3><ul class="newsl">${MOD.NEWS511.map(t => `<li>${h(t)}</li>`).join('')}</ul><h3 class="newsv">v5.10 · Хлам и газета</h3><ul class="newsl">${MOD.NEWS510.map(t => `<li>${h(t)}</li>`).join('')}</ul><h3 class="newsv">v5.9 · Осмотр, оценка, OEM</h3><ul class="newsl">${MOD.NEWS59.map(t => `<li>${h(t)}</li>`).join('')}</ul><h3 class="newsv">v5.8 · Б/у панели и NOS</h3><ul class="newsl">${MOD.NEWS58.map(t => `<li>${h(t)}</li>`).join('')}</ul><h3 class="newsv">v5.7 · Покраска и ДТП</h3><ul class="newsl">${MOD.NEWS57.map(t => `<li>${h(t)}</li>`).join('')}</ul><h3 class="newsv">v5.6 · Поездки и места</h3><ul class="newsl">${MOD.NEWS56.map(t => `<li>${h(t)}</li>`).join('')}</ul><h3 class="newsv">v5.5 · Стройка и мини-игры</h3><ul class="newsl">${MOD.NEWS55.map(t => `<li>${h(t)}</li>`).join('')}</ul><h3 class="newsv">v5.4.1 · Ржавчина</h3><ul class="newsl">${MOD.NEWS541.map(t => `<li>${h(t)}</li>`).join('')}</ul><h3 class="newsv">v5.4 · Старые детали</h3><ul class="newsl">${MOD.NEWS54.map(t => `<li>${h(t)}</li>`).join('')}</ul><h3 class="newsv">v5.3 · Зона выгрузки</h3><ul class="newsl">${MOD.NEWS53.map(t => `<li>${h(t)}</li>`).join('')}</ul><h3 class="newsv">v5.2.1 · Обучение без спешки</h3><ul class="newsl">${MOD.NEWS521.map(t => `<li>${h(t)}</li>`).join('')}</ul><h3 class="newsv">v5.2 · Радио на стойке</h3><ul class="newsl">${MOD.NEWS52.map(t => `<li>${h(t)}</li>`).join('')}</ul><h3 class="newsv">v5.1 · Радио и честный запуск</h3><ul class="newsl">${MOD.NEWS.map(t => `<li>${h(t)}</li>`).join('')}</ul><h3 class="newsv">v5.0 · Осмотр своими руками</h3><ul class="newsl">${MOD.NEWS50.map(t => `<li>${h(t)}</li>`).join('')}</ul><div class="row" style="margin-top:12px">${btnB('← Назад', 'mBack')}<span style="flex:1"></span>${btnB('История обновлений', 'mHistory')}</div>`, '', 'sub');
  A.mHistory = () => MOD.show(`<h2>История обновлений</h2><div class="col hist">${MOD.HIST.map(([v, n, url, d]) => `<div class="card"><div class="row"><b>${v}</b> <span class="acc">${h(n)}</span>${url ? `<span style="flex:1"></span><a class="sm acc" href="${url}" target="_blank" rel="noopener">сыграть в эту версию ↗</a>` : '<span class="pill g">текущая</span>'}</div><div class="sm mut">${h(d)}</div></div>`).join('')}</div><div class="row" style="margin-top:12px">${btnB('← Назад', 'mBack')}<span style="flex:1"></span>${btnB('Что нового', 'mNews')}</div>`, '', 'sub');
  A.menu = () => { if (MOD.open && MOD.key === 'menu') { if (WW.started) MOD.hide(); } else if (!MOD.open) MOD.menu(); };
  A.mResume = () => MOD.hide(); A.vol = (d, el) => WW.A.setVol(+el.value / 100);
  A.mLoad = d => { if (!MOD.loadFrom(d.s)) G.toast && WW.S && G.toast('Сейв не найден или повреждён.', 'bad'); };
  A.mSaves = d => {
    const mode = d.m; let s = `<h2>${mode === 'save' ? 'Сохранить игру' : 'Загрузить игру'}</h2><div class="menu">`;
    for (const sl of (mode === 'save' ? ['1', '2', '3'] : ['auto', '1', '2', '3'])) { const m = MOD.meta(sl); s += `<button class="btn" data-a="${mode === 'save' ? 'mSave' : 'mLoad'}" data-s="${sl}" ${!m && mode === 'load' ? 'disabled' : ''}>${sl === 'auto' ? 'Автосейв' : 'Слот ' + sl}: ${m ? h(m.scn) + ' · ' + h(m.date) + ' · ' + $m(m.money) + ' · реп. ' + m.rep + ' <span class="mut sm">(' + new Date(m.at).toLocaleString(WW.I18n.language === 'en' ? 'en-US' : 'ru-RU') + ')</span>' : '<span class="mut">пусто</span>'}</button>`; }
    const empty = mode === 'load' && !['auto', '1', '2', '3'].some(sl => MOD.meta(sl));
    s += `</div>${empty ? '<p class="bad sm" style="margin-top:8px">В этой копии игры слотов нет. Сейвы хранятся в браузере отдельно для каждого сайта: игра на GitHub Pages и игра в артефакте Claude не видят сейвов друг друга. Если ты играл в другом месте, открой там игру и выбери «Перенос сейвов», потом сделай то же здесь.</p>' : ''}<div class="row" style="margin-top:12px">${btnB('← Назад', 'mBack')}${btnB('⇄ Перенос сейвов', 'mTransfer', 'sm')}</div>`;
    MOD.show(s, '', 'sub');
  };
  // перенос сейвов между сайтами: экспорт в текст или файл и импорт обратно. Забирает самые свежие слоты из любых версий, что есть в тексте
  MOD.exportSaves = function () {
    const out = {}; try { for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (/^ww_release_v[\d]+_(save|meta)_(auto|1|2|3)$/.test(k)) out[k] = localStorage.getItem(k); } } catch (e) { }
    return JSON.stringify({ wrenchworld: 1, saves: out });
  };
  MOD.importSaves = function (text) {
    let o; try { o = JSON.parse(text); } catch (e) { return { n: 0, err: 'не похоже на сейвы: ' + e.message }; }
    const src = o && o.saves ? o.saves : o; if (!src || typeof src !== 'object') return { n: 0, err: 'в тексте нет сейвов' };
    const order = [KEY].concat(PREVS), pre = k => (k.match(/^(ww_release_v\d+_)/) || [])[1]; let n = 0;
    for (const sl of SLOTS) {
      const have = order.find(pv => typeof src[pv + 'save_' + sl] === 'string'); if (!have) continue;
      try { localStorage.setItem(KEY + 'save_' + sl, src[have + 'save_' + sl]); if (typeof src[have + 'meta_' + sl] === 'string') localStorage.setItem(KEY + 'meta_' + sl, src[have + 'meta_' + sl]); n++; } catch (e) { return { n, err: 'браузер не дал записать: ' + e.message }; }
    }
    return { n, err: n ? '' : 'в тексте нет ни одного сейва' };
  };
  A.mTransfer = () => {
    const have = ['auto', '1', '2', '3'].filter(sl => MOD.meta(sl)).length;
    MOD.show(`<h2>Перенос сейвов</h2><p class="sm mut">Сейвы живут в браузере и привязаны к сайту. Чтобы перенести их, например из GitHub Pages в артефакт: на старом месте нажми «Скопировать сейвы» (или скачай файл), на новом вставь текст в поле и нажми «Загрузить из текста». Слоты, которые есть в тексте, заменят слоты в этой версии.</p><p class="sm">Сейчас в этой версии слотов: <b>${have}</b>.</p><div class="row" style="gap:6px">${btnB('📋 Скопировать сейвы', 'mExport', 'sm')}${btnB('⬇ Скачать файл', 'mExportFile', 'sm')}${btnB('📂 Выбрать файл', 'mImportFile', 'sm')}</div><textarea id="xferText" rows="6" style="width:100%;margin-top:8px;font:12px monospace" placeholder="Сюда вставь сейвы, если переносишь"></textarea><div class="row" style="margin-top:8px">${btnB('Загрузить из текста', 'mImportText', 'pri')}${btnB('← Назад', 'mSaves', '', { m: 'load' })}</div><div id="xferMsg" class="sm" style="margin-top:6px"></div>`, '', 'sub');
  };
  const xmsg = (t, bad) => { const e = document.getElementById('xferMsg'); if (e) { e.textContent = t; e.className = 'sm ' + (bad ? 'bad' : 'good'); } };
  A.mExport = () => { const t = MOD.exportSaves(), ta = document.getElementById('xferText'); if (ta) { ta.value = t; ta.select(); } let ok = false; try { if (navigator.clipboard) { navigator.clipboard.writeText(t).then(() => xmsg('Скопировано. Текст ещё и в поле ниже.'), () => xmsg('Буфер не дался: выдели текст в поле и скопируй вручную.', true)); ok = true; } } catch (e) { } if (!ok) xmsg('Выдели текст в поле и скопируй вручную.', true); };
  A.mExportFile = () => { try { const b = new Blob([MOD.exportSaves()], { type: 'application/json' }), a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = 'wrenchworld-saves.json'; document.body.appendChild(a); a.click(); a.remove(); xmsg('Файл скачан, если браузер не заблокировал. Иначе используй «Скопировать сейвы».'); } catch (e) { xmsg('Скачать не вышло: ' + e.message, true); } };
  A.mImportText = () => { const ta = document.getElementById('xferText'), r = MOD.importSaves(ta ? ta.value : ''); if (r.err) return xmsg('Не вышло: ' + r.err, true); xmsg('Загружено слотов: ' + r.n + '. Возвращайся назад и выбирай слот.'); };
  A.mImportFile = () => { const i = document.createElement('input'); i.type = 'file'; i.accept = '.json,application/json,text/plain'; i.onchange = () => { const f = i.files && i.files[0]; if (!f) return; const rd = new FileReader(); rd.onload = () => { const r = MOD.importSaves(String(rd.result)); if (r.err) xmsg('Не вышло: ' + r.err, true); else xmsg('Загружено слотов: ' + r.n + '. Возвращайся назад и выбирай слот.'); }; rd.readAsText(f); }; i.click(); };
  A.mSave = d => { if (MOD.saveTo(d.s)) { MOD.hide(); G.toast('Сохранено в слот ' + d.s + '.', 'good'); } };
  A.mBack = () => MOD.menu();
  const btnB = (t, a, cls, data) => `<button class="btn ${cls || ''}" data-a="${a}" ${Object.entries(data || {}).map(([k, v]) => `data-${k}="${h(v)}"`).join(' ')}>${t}</button>`;
  const trainingScenario = () => Object.keys(D.scenarios).find(id => D.scenarios[id].tutor);
  const isTraining = id => !!(D.scenarios[id] && D.scenarios[id].tutor);
  MOD.hasSaves = () => {
    try { return ['auto', '1', '2', '3'].some(slot => !!(localStorage.getItem(KEY + 'save_' + slot) || '').trim()); }
    catch (e) { return false; }
  };
  const recommendTraining = () => !MOD.hasSaves() && !!trainingScenario();
  MOD.confirmNoTraining = (s, site, start) => {
    MOD.pendingScenario = { s, site, start };
    MOD.show(`<h2>Уверен? Может, сначала обучение?</h2>
      <p>У тебя ещё нет сохранений. Обучение покажет, как принимать клиентов, ремонтировать машины и управлять автосервисом.</p>
      <p class="mut">Можно сразу играть в выбранный сценарий — решать тебе.</p>
      <div class="menu">${btnB('Выбрать обучение', 'mChooseTraining', 'pri')}${btnB(start ? 'Играть без обучения' : 'Всё равно выбрать', 'mWithoutTraining')}${btnB('Назад к сценариям', 'mScenarioBack')}</div>`, '', 'sub');
  };
  A.mChooseTraining = () => { const pending = MOD.pendingScenario; MOD.pendingScenario = null; MOD.approvedScenario = null; MOD.declined = false; A.mNew({ s: trainingScenario(), site: 'gas' }); };
  // отказался от обучения — серый фильтр со сценариев снимаем до конца сессии
  A.mWithoutTraining = () => { const pending = MOD.pendingScenario; if (!pending) return; MOD.pendingScenario = null; MOD.approvedScenario = pending.s; MOD.declined = true; if (pending.start) A.mStart(pending); else A.mNew(pending); };
  A.mScenarioBack = () => { MOD.pendingScenario = null; A.mNew(); };
  // ---------- новая игра: название мастерской, сценарий, участок, песочница ----------
  const CO_KEY = 'ww5_coName', coDefault = () => { try { return localStorage.getItem(CO_KEY) || 'Pops Auto'; } catch (e) { return 'Pops Auto'; } };
  const coClean = v => String(v || '').replace(/[<>"'`\\]/g, '').replace(/\s+/g, ' ').trim().slice(0, 20);
  A.coName = (d, el) => { MOD.coName = el.value; const pv = document.getElementById('coPrev'); if (pv) pv.textContent = (coClean(el.value) || 'Pops Auto').toUpperCase(); };
  MOD.SBX0 = { year: 1988, money: 10000, loan: 0, cars: 2, skill: 10, rep: 35, staff: 1, cli: 1, rate: 1, rust: 1, ev: 2, bank: true, upg: false, tips: true, site: 'gas' };
  const sbxCfg = () => (MOD.sbx = Object.assign({}, MOD.SBX0, MOD.sbx || {}));
  A.sbx = (d, el) => { const c = sbxCfg(), k = d.k; c[k] = el.type === 'checkbox' ? el.checked : el.tagName === 'SELECT' && k === 'site' ? el.value : +el.value; const o = document.getElementById('sbxv_' + k); if (o) o.textContent = sbxVal(k, c[k]); };
  const sbxVal = (k, v) => k === 'money' || k === 'loan' ? $m(v) : k === 'cli' || k === 'rate' || k === 'rust' ? '×' + v : String(v);
  function sbxPanel(c) {
    const rng = (k, lab, mn, mx, stp) => `<div class="sbxr"><span>${lab}</span><input type="range" min="${mn}" max="${mx}" step="${stp || 1}" value="${c[k]}" data-i="sbx" data-k="${k}"><b id="sbxv_${k}">${sbxVal(k, c[k])}</b></div>`;
    const sel = (k, lab, opts) => `<div class="sbxr"><span>${lab}</span><select data-i="sbx" data-k="${k}">${opts.map(([v, t]) => `<option value="${v}"${String(c[k]) === String(v) ? ' selected' : ''}>${t}</option>`).join('')}</select></div>`;
    const chk = (k, lab, hint) => `<label class="sbxr sbxc"><input type="checkbox" data-i="sbx" data-k="${k}"${c[k] ? ' checked' : ''}><span>${lab}${hint ? ` <span class="mut sm">— ${hint}</span>` : ''}</span></label>`;
    return `<h3>Настройки песочницы</h3><div class="sbx">
      ${sel('site', 'Участок', Object.keys(D.sites).map(id => [id, D.sites[id].i + ' ' + D.sites[id].n]))}
      ${rng('year', 'Год старта', 1970, 2005)}${rng('money', 'Касса', 0, 300000, 1000)}${rng('loan', 'Ипотека', 0, 100000, 1000)}
      ${rng('cars', 'Машин-проектов на участке', 0, 6)}${rng('skill', 'Навыки хозяина', 0, 20)}${rng('rep', 'Репутация', 0, 100, 5)}${rng('staff', 'Сотрудников на старте', 0, 6)}
      ${sel('cli', 'Поток клиентов', [[0, 'никого'], [.25, '×0.25'], [.5, '×0.5'], [1, 'как обычно'], [1.5, '×1.5'], [2, '×2'], [3, '×3']])}
      ${sel('rate', 'Цена нормо-часа', [[.5, '×0.5'], [.75, '×0.75'], [1, 'рыночная'], [1.25, '×1.25'], [1.5, '×1.5'], [2, '×2']])}
      ${sel('rust', 'Ржавчина на стоянке', [[0, 'не ржавеют'], [.5, '×0.5'], [1, 'обычно'], [2, '×2'], [3, '×3']])}
      ${sel('ev', 'Случайные события', [[0, 'выключены'], [1, 'только хорошие'], [2, 'обычно'], [3, 'часто']])}
      ${chk('bank', 'Банкротство', 'банк может забрать мастерскую')}${chk('upg', 'Всё оборудование уже куплено', 'станки, компрессор, участок, прицеп')}${chk('tips', 'Подсказки Попса')}
    </div>`;
  }
  A.mNew = d => {
    const first = recommendTraining() && !MOD.declined;
    const sel = (d && d.s) || MOD.selScn || (first ? trainingScenario() : 'legacy');
    if (first && !isTraining(sel) && MOD.approvedScenario !== sel) { MOD.confirmNoTraining(sel, (d && d.site) || MOD.selSite || 'gas', false); return; }
    if (isTraining(sel)) MOD.approvedScenario = null;
    const tut = isTraining(sel), sbx = !!(D.scenarios[sel] && D.scenarios[sel].sandbox);
    if (d && d.site && !tut) MOD.selSite = d.site;
    const site = tut ? 'gas' : (MOD.selSite || 'gas');
    MOD.selScn = sel; if (MOD.coName == null) MOD.coName = coDefault();
    const co = coClean(MOD.coName) || 'Pops Auto';
    let s = `<h2>Новая игра</h2><div class="coRow"><label for="coName"><b>Название мастерской</b> <span class="mut sm">— будет на вывеске и в гонках</span></label><div class="row"><input id="coName" type="text" maxlength="20" value="${h(MOD.coName)}" data-i="coName" placeholder="Pops Auto" autocomplete="off"><span class="coSign" id="coPrev">${h(co.toUpperCase())}</span></div></div>`;
    s += '<div class="grid2"><div><h3>Сценарий</h3><div class="col">';
    for (const id in D.scenarios) { const sc = D.scenarios[id]; s += `<div class="card scn ${first && !isTraining(id) ? 'scn-softgate' : ''} ${first && isTraining(id) ? 'scn-recommended' : ''} ${id === sel ? 'on' : ''}" data-a="mNew" data-s="${id}"><b>${h(sc.n)}</b>${first && isTraining(id) ? ' <span class="pill y">Рекомендуем</span>' : ''}${sc.sandbox ? ' <span class="pill g">всё настраивается</span>' : ` <span class="pill">${sc.year}</span> <span class="pill g">${$m(sc.money)}</span>${sc.loan ? `<span class="pill r">ипотека ${$m(sc.loan)}</span>` : ''}`}<div class="sm mut">${h(sc.d)}</div></div>`; }
    s += '</div></div><div>';
    if (sbx) s += sbxPanel(sbxCfg());
    else {
      s += `<h3>Участок</h3>${tut ? '<div class="sm acc" style="margin-bottom:6px">Обучение проходит только на старой заправке — остальные участки откроются в обычной игре.</div>' : ''}<div class="col">`;
      for (const id in D.sites) { const st = D.sites[id], lock = tut && id !== 'gas'; s += `<div class="card scn ${id === site ? 'on' : ''} ${lock ? 'scn-softgate scn-locked' : ''}" ${lock ? 'aria-disabled="true"' : `data-a="mNew" data-s="${sel}" data-site="${id}"`}><b>${st.i} ${h(st.n)}</b> <span class="pill">клиенты ×${st.clients}</span><span class="pill ${st.loan > 1 ? 'r' : 'g'}">кредит ×${st.loan}</span>${lock ? ' <span class="pill">не в обучении</span>' : ''}<div class="sm mut">${h(st.d)}</div></div>`; }
      s += '</div>';
    }
    s += `</div></div><div class="row" style="margin-top:12px">${btnB('← Назад', 'mBack')}<span style="flex:1"></span>${btnB('Начать →', 'mStart', 'pri', { s: sel, site: sbx ? '' : site })}</div>`;
    MOD.show(s, 'mwide', 'sub');
  };
  // песочница: собираем сценарий из настроек и докручиваем мир после старта
  function sbxApply(c) {
    const S = WW.S, g = G, P = WW.P, cl = (v, a, b) => Math.max(a, Math.min(b, +v || 0));
    S.sbx = { cli: cl(c.cli, 0, 3), ev: cl(c.ev, 0, 3) | 0, noBank: !c.bank, rate: cl(c.rate, .5, 2), rust: cl(c.rust, 0, 3) };
    S.set.rate = Math.round(S.set.rate * S.sbx.rate); S.set.rustK = S.sbx.rust; S.set.tut = !!c.tips;
    const r = cl(c.rep, 0, 100); S.rep = { q: r, h: r, s: r, p: r };
    if (c.upg) { for (let k = 0; k < 3; k++) for (const id in D.upg) { const u = D.upg[id]; if (!S.upg[id] && (!u.req || S.upg[u.req])) { S.upg[id] = true; if (id === 'land') WW.N.expand(); } } WW.N.dirty(); }
    const n = cl(c.cars, 0, 6) | 0, pool = Object.values(D.models).filter(m => m.y[0] <= S.year - 3);
    for (let i = 0; i < n && pool.length; i++) { const sl = g.freeSlot(['proj', 'yard']); if (!sl) break; const m = WW.U.pick(pool), barn = WW.U.chance(.5);
      const car = WW.C.gen({ model: m.id, year: Math.max(m.y[0], Math.min(m.y[1] || S.year, S.year - WW.U.ri(3, 16))), quality: barn ? 'barn' : 'private', owner: 'player' }); car.cost = 0; car.title = 'clean';
      car.note = barn ? 'Песочница: стояла в сарае, никто не знает, что с ней.' : 'Песочница: досталась вместе с участком.'; WW.C.reveal(car, { nodes: { panels: 30, interior: 30, wheels: 35 }, rust: { farch: 30, rarch: 30, doors: 30 } }, 10, true); g.place(car, sl.id); }
    const st = cl(c.staff, 0, 6) | 0; if (st) { const was = S.money; if (S.money < 0) S.money = 0; P.refreshCands(true); for (let i = 0; i < st && S.cands.length; i++) P.hire(S.cands[0].id); S.money = was; }
    g.log('Песочница: ' + c.year + ' год, касса ' + $m(c.money) + ', ипотека ' + $m(c.loan) + ', клиентов ×' + S.sbx.cli + ', события ' + ['выключены', 'только хорошие', 'обычно', 'часто'][S.sbx.ev] + (S.sbx.noBank ? ', без банкротства' : '') + '.', 'story');
  }
  A.mStart = d => {
    if (recommendTraining() && !MOD.declined && !isTraining(d.s) && MOD.approvedScenario !== d.s) { MOD.confirmNoTraining(d.s, d.site, true); return; }
    MOD.pendingScenario = null; MOD.approvedScenario = null;
    const co = coClean(MOD.coName != null ? MOD.coName : coDefault()) || 'Pops Auto'; try { localStorage.setItem(CO_KEY, co); } catch (e) { }
    const sc = D.scenarios[d.s], sbx = !!(sc && sc.sandbox); let site = isTraining(d.s) ? 'gas' : d.site;
    if (sbx) { const c = sbxCfg(); site = c.site; Object.assign(sc, { year: Math.max(1970, Math.min(2005, +c.year || 1988)), money: Math.max(0, +c.money || 0), loan: Math.max(0, +c.loan || 0), cars: 0, skill: Math.max(0, Math.min(20, +c.skill || 0)), tut: c.tips ? 1 : 0 }); }
    G.newGame(d.s, null, site); if (WW.S) { WW.S.co = co; if (sbx) sbxApply(sbxCfg()); }
    WW.started = true; UI.buildOff && UI.buildOff(); MOD.hide(); UI.close(); UI.pops(null); R.fit(); UI.setSpeed(1); UI.hud(true); WW.A.play('bell');
  };
  A.mHelp = () => MOD.show(`<h2>Как играть</h2>
    <p>Ты — хозяин гаража, а не механик с ключом. Время идёт само: <kbd>Пробел</kbd> — пауза, <kbd>Q</kbd> <kbd>W</kbd> <kbd>E</kbd> <kbd>R</kbd> — скорость ×1/×8/×16/×32. Карта: колёсико — зум, перетаскивание — сдвиг, клик по машине или человеку — карточка. <kbd>1</kbd>–<kbd>9</kbd> — панели, <kbd>Esc</kbd> — закрыть.</p>
    <h3>Три реки денег</h3>
    <p><b>Сервис.</b> Клиент приезжает с жалобой. Наряд идёт: приём → диагностика → смета → согласование → детали → работа → ОТК → выдача. Что сломано — скрыто туманом: тесты сужают диапазон состояния узлов. Ошибся с диагнозом — поменял не то, клиент вернётся по гарантии.</p>
    <p><b>Флип.</b> В «Рынке» объявления и аукцион. Продавец знает о машине больше тебя: осмотр и отчёт по VIN дают рычаги для торга. Чини, отмывай, выставляй на витрину у дороги. Сток на улице деградирует каждый день.</p>
    <p><b>Склад и станки.</b> Со своих машин детали снимаются (кнопка «С» в наряде) и ложатся на склад. На станке деталь можно починить ремкомплектом или собрать одну из двух дохлых. У ремонта есть шанс успеха — зависит от навыка. Ремонт узла на машине тоже требует станка нужного типа.</p>
    <p><b>Боксы и стройка.</b> Автоматика сама гоняет машины между боксом и стоянкой, но ты можешь приказать: «Взять в работу сейчас» или «На стоянку». Машину не на ходу по участку катят люди с приоритетом «Перегон» — медленно; привозит и увозит её эвакуатор. В «Стройке» ставь подъёмники, места, стены, крышу и станки где хочешь.</p>
    <p><b>Дороги и зоны.</b> Машины ездят только по асфальту, места под машины — тоже проезжие клетки, пока пустые: место за местом запирает дальнюю машину. Зоны красятся по клеткам и работают, когда внутри есть всё нужное (как комнаты в Prison Architect). Кнопки «Зоны» и «Проезд» справа внизу подсвечивают, что не так.</p>
    <p><b>Клиенты.</b> Один доверяет мастеру и согласится обновить полмашины, другой считает каждый цент, а редкий скандалист решит, что его дурят, и откажется от всех допов. Характер видно, если у того, кто принимает, хорошее «Общение».</p>
    <p><b>Гонки.</b> По субботам — брекеты, автокросс, раз в сезон — Junkyard 24. Едет машина из реально установленных деталей и пилот из твоей команды.</p>
    <h3>Люди</h3>
    <p>У каждого навыки 0–20, страсти, 2–3 черты (видна одна), настроение. В «Людях» задаются приоритеты работ 1–3. Время работы = нормо-часы × навык × инструмент × ржавчина × знакомство с платформой × настроение × усталость. Наведи на любую цифру — увидишь «почему?».</p>
    <h3>Деньги</h3>
    <p>Каждый день — коммуналка, по пятницам — зарплата, по воскресеньям — ипотека. Три дня подряд в глубоком минусе или два пропущенных платежа — банкротство.</p>
    <div class="row" style="margin-top:12px">${btnB('← Назад', 'mBack')}</div>`, '', 'sub');

  // ---------- итоги дня ----------
  MOD.summary = function () {
    const S = WW.S, m = S.summary; if (!m) return; UI.close();
    let rows = ''; for (const c in G.catName) { const v = m.fin[c]; if (v && c !== 'taxHeld') rows += `<tr><td>${G.catName[c]}</td><td class="r ${v > 0 ? 'good' : 'bad'}">${$m(v)}</td></tr>`; }
    const st = m.stars, avg = st.length ? (st.reduce((a, b) => a + b, 0) / st.length).toFixed(1) : null, dw = m.day % 7;
    let s = `<div class="row"><h1 style="flex:1">Итоги дня ${m.day + 1}</h1>${m.net >= 0 ? '<span class="stamp">В ПЛЮСЕ</span>' : ''}</div><div class="mut">${D.dow[dw]} · мастерская закрыта, сигнализация включена.</div>
      <div class="grid3" style="margin:12px 0"><div class="card"><div class="mut sm">Доход</div><b class="good big" style="font-size:20px">${$m(m.inc)}</b></div><div class="card"><div class="mut sm">Расход</div><b class="bad big" style="font-size:20px">${$m(m.exp)}</b></div><div class="card"><div class="mut sm">Итог дня</div><b class="big ${m.net >= 0 ? 'good' : 'bad'}" style="font-size:20px">${$m(m.net)}</b></div></div>
      <div class="grid2"><div><h3>По статьям</h3><table>${rows || '<tr><td class="mut">Движений не было.</td></tr>'}</table></div><div><h3>Три реки</h3><table><tr><td>Сервис</td><td class="r">${$m(m.riv.service)}</td></tr><tr><td>Флип</td><td class="r">${$m(m.riv.flip)}</td></tr><tr><td>Мотоспорт</td><td class="r">${$m(m.riv.race)}</td></tr></table>
      <h3>Мастерская</h3><div class="sm col"><div>Закрыто нарядов: <b>${m.closed}</b>${avg ? ' · средняя оценка <span class="acc">' + avg + ' ★</span>' : ''}</div><div>Репутация: <b>${Math.round(m.rep)}</b> · касса: <b class="${m.money < 0 ? 'bad' : ''}">${$m(m.money)}</b></div>${m.wages ? `<div>Пятница: выплачена зарплата ${$m(m.wages * 1.22)}</div>` : ''}${m.mort ? `<div>Воскресенье: платёж по ипотеке ${$m(m.mort)}, остаток ${$m(S.loan.bal)}</div>` : ''}<div>В работе осталось нарядов: ${Object.keys(S.orders).length} · машин на продаже: ${Object.values(S.cars).filter(c => c.sale).length}</div></div></div></div>`;
    if (WW.V5M) s += '<div class="v5sum">' + WW.V5M.sumHtml(m) + '</div>';
    const news = S.log.filter(l => l.d === m.day && (l.k === 'story' || l.k === 'bad')).slice(0, 5).reverse();
    if (news.length) s += '<h3>Что запомнилось</h3>' + news.map(l => `<div class="logl ${l.k}">${h(l.t)}</div>`).join('');
    const dw2 = (dw + 1) % 7, tm = []; if (dw2 === 2 || dw2 === 5) tm.push('аукцион штрафстоянки в 13:00'); if (dw2 === 5) tm.push('вечером гонки'); if (dw2 === 4) tm.push('зарплата'); if (dw2 === 6) tm.push('платёж по ипотеке'); if (S.offers.length) tm.push('покупатели ждут ответа по ' + S.offers.length + ' ' + U.plural(S.offers.length, 'машине', 'машинам', 'машинам'));
    s += `<div class="row" style="margin-top:14px"><span class="mut sm">Завтра: ${D.dow[dw2]}${tm.length ? ' — ' + tm.join(', ') : ''}.</span><span style="flex:1"></span>${btnB('Следующий день → <kbd>Enter</kbd>', 'nextDay', 'pri')}</div>`;
    MOD.show(s, '', 'summary'); MOD.onKey = k => { if (k === 'Enter' || k === ' ') A.nextDay(); };
  };
  A.nextDay = () => { MOD.hide(); G.nextDay(); if (UI.speed === 0) UI.setSpeed(UI.prev || 1); if (WW.pendingAct1) { WW.pendingAct1 = false; MOD.act1(); } };
  WW.on('dayend', () => MOD.summary());
  WW.on('act1', () => { WW.pendingAct1 = true; });
  MOD.act1 = () => MOD.show(`<h1>Акт I пройден 🏆</h1><p>«Заправка Попса» встала на ноги: команда, боксы, репутация, ни цента долга. Дед молча жмёт тебе руку и уходит к своему пикапу. Ключи от заправки теперь только у тебя.</p><p class="mut">Игра продолжается в режиме песочницы: время течёт, новые модели выходят на рынок, эпохи меняются.</p><div class="row" style="margin-top:12px">${btnB('Продолжить', 'mResume', 'pri')}</div>`);
  MOD.over = function () { const S = WW.S; MOD.show(`<h1 class="bad">Банкротство</h1><p>На ${S.day + 1}-й день банк забрал заправку. Попс молча снял вывеску.</p><p class="mut">Закрыто нарядов: ${S.stats.orders} · продано машин: ${S.stats.sold} · лучшая сделка: ${$m(S.stats.best)}</p><div class="menu" style="margin-top:12px">${btnB('Новая игра', 'mNew', 'pri')}${btnB('Загрузить', 'mSaves', '', { m: 'load' })}</div>`, '', 'over'); };
  WW.on('over', () => MOD.over());


  // ---------- какой срок назвать клиенту ----------
  MOD.due = function (id) {
    const S = WW.S, o = S.orders[id]; if (!o || !o.duePending) return; const car = S.cars[o.car], arch = D.arch[o.client.arch], op = O.dueOpts(o), base = op.norm.base;
    const row = (k, extra) => { const d = D.due[k], lc = O.leaveChance(o, d.k); return `<button class="btn" data-a="duePick" data-k="${k}" style="text-align:left"><div class="row"><b style="width:150px">${d.n}</b><span class="pill ${k === 'opt' ? 'g' : k === 'pess' ? 'y' : ''}">${k === 'opt' ? '−25%' : k === 'pess' ? '+50%' : '100%'}</span><b>${UI.fmtWhen(op[k].at)}</b><span class="mut sm">≈ ${U.dur(op[k].mins)} рабочего времени</span></div><div class="sm mut" style="margin-top:2px">${h(d.d)}${lc > 0 ? ' <span class="bad">Шанс, что этот клиент уедет: ' + Math.round(lc * 100) + '%.</span>' : ''}</div></button>`; };
    MOD.show(`<h2>Какой срок назвать?</h2><div class="row"><b>${h(o.client.name)}</b><span class="pill">${arch.n}</span><span class="mut">${h(C.name(car))}</span><span class="pill ${arch.pat < 30 ? 'r' : ''}">терпение: ${arch.pat < 30 ? 'низкое' : arch.pat < 60 ? 'среднее' : 'высокое'}</span></div>
      <div class="quote" style="margin:8px 0">${h(o.complaint)}</div>
      <p class="sm mut">Нормальный срок посчитан из очереди в боксы, типа работы и доставки деталей: ≈ ${U.dur(base)}. Уложился в названный срок — «Скорость» растёт, сделал заметно раньше — бонус. Опоздал — клиент запомнит именно обещание.</p>
      <div class="menu">${row('opt')}${row('norm')}${row('pess')}
      <div class="btn" style="cursor:default"><div class="row"><b style="width:150px">Свой срок</b><input type="number" id="duePct" min="40" max="400" step="5" value="${S.set.duePct || 100}" style="width:70px"> % от нормального <span id="dueCus" class="mut sm"></span><span style="flex:1"></span><button class="btn pri sm" data-a="duePick" data-k="custom">Назвать</button></div></div></div>
      <div class="row" style="margin-top:10px"><label${tip2('Этот вариант будет называться всем следующим клиентам без вопроса. Поменять можно на доске нарядов: «Сроки».')}><input type="checkbox" id="dueRem"> запомнить выбор и больше не спрашивать</label><span style="flex:1"></span><span class="mut sm"><kbd>Enter</kbd> — нормальный</span></div>`, '', 'due');
    const upd = () => { const el = $('duePct'), out = $('dueCus'); if (el && out) { const pc = U.clamp(+el.value || 100, 40, 400); out.textContent = '→ ' + UI.fmtWhen(G.addWork(base * pc / 100)); } };
    upd(); const el = $('duePct'); if (el) el.addEventListener('input', upd);
    A.duePick = d => { const rem = $('dueRem'), pe = $('duePct'), pct = U.clamp(pe ? (+pe.value || 100) : 100, 40, 400); if (rem && rem.checked) { S.set.due = d.k; S.set.duePct = pct; } if (d.k === 'custom') S.set.duePct = pct; MOD.hide(); O.setDue(o, d.k, pct); nextDue(); };
    MOD.onKey = k => { if (k === 'Enter') A.duePick({ k: 'norm' }); };
    WW.A.play('ping');
  };
  const tip2 = t => ' data-tip="' + h(t) + '"';
  function nextDue() { const S = WW.S; for (const id in S.orders) if (S.orders[id].duePending) { MOD.due(+id); return; } }
  WW.on('due', id => { if (!MOD.open) MOD.due(id); });

  // ---------- события с выбором ----------
  WW.on('event', id => {
    const d = E.defs[id];
    MOD.show(`<h2>${h(d.title)}</h2><p>${h(d.text)}</p><div class="menu">${d.choices.map((c, i) => `<button class="btn" data-a="evPick" data-i="${i}"><b>${h(c.t)}</b>${c.d && c.d() ? ' <span class="mut sm">— ' + h(c.d()) + '</span>' : ''}</button>`).join('')}</div>`, '', 'event'); WW.A.play('ping');
  });
  A.evPick = d => { MOD.hide(); E.choose(+d.i); nextDue(); };

  // ---------- «вмешательство мастера»: скилл-чек на тайминг ----------
  WW.on('interv', e => {
    const S = WW.S, o = S.orders[e.o]; if (!o) return; const j = o.jobs.find(x => x.id === e.j), car = S.cars[o.car]; if (!j) return;
    const zc = .38 + Math.random() * .24;
    MOD.show(`<h2>Вмешательство мастера</h2><p><b>${h(j.name)}</b> — ${h(C.name(car))}. Критический шаг: метки ГРМ, момент затяжки, последний слой. Останови маркер в зелёной зоне.</p><div class="ivb"><div class="z1" style="left:${(zc - .17) * 100}%;width:34%"></div><div class="z2" style="left:${(zc - .055) * 100}%;width:11%"></div><div class="mk" id="ivm"></div></div><div class="row"><span class="mut sm">Зелёная зона: +20 к качеству · жёлтая: +10 · мимо: +5. Отключается в «Финансах».</span><span style="flex:1"></span>${btnB('СТОП <kbd>Пробел</kbd>', 'ivStop', 'pri')}</div><div id="ivr" class="big" style="margin-top:10px;min-height:34px"></div>`, '', 'interv');
    const t0 = performance.now(); let pos = 0, done = false;
    const tick = () => { if (done) return; const t = (performance.now() - t0) / 1000; pos = .5 + .5 * Math.sin(t * 3.4 - 1.57); const mk = $('ivm'); if (mk) mk.style.left = 'calc(' + pos * 100 + '% - 2px)'; MOD.timers.push(requestAnimationFrame(tick)); };
    tick();
    A.ivStop = () => { if (done) return; done = true; const d = Math.abs(pos - zc), b = d < .055 ? 20 : d < .17 ? 10 : 5; O.intervDone(e.o, e.j, b); $('ivr').innerHTML = `<span class="${b === 20 ? 'good' : b === 10 ? 'acc' : 'mut'}">+${b} к качеству${b === 20 ? ' — рука мастера!' : ''}</span>`; WW.A.play(b === 20 ? 'win' : 'done'); later(() => MOD.hide(), 900); };
    MOD.onKey = k => { if (k === ' ' || k === 'Enter') A.ivStop(); };
  });

  // ---------- аукцион ----------
  MOD.auction = function () {
    const S = WW.S, a = S.auction; if (!a || a.done) return;
    let li = a.lots.findIndex(l => !l.done); if (li < 0) { M.aucEnd(); return; }
    const feed = []; let left = 7, lot, nextAI = 0;
    const draw = () => {
      lot = a.lots[li]; const car = S.cars[lot.car], v = C.valueRange(car), you = lot.leader === 'you';
      $('modalBox').innerHTML = `<div class="row"><h2 style="flex:1">🔨 Аукцион штрафстоянки · лот ${li + 1} из ${a.lots.length}</h2><span class="mut">в кассе ${$m(S.money)}</span></div>
        <div class="auc"><div><canvas id="aucCv" width="520" height="240"></canvas><div class="sm mut" style="margin-top:4px">${lot.runs ? 'едет' : '<span class="bad">не едет</span>'} · ${D.titles[car.title].n} · ${car.miles.toLocaleString('en-US')} миль</div><div class="sm">Наша оценка вслепую: <b>${$m(v[0])} – ${$m(v[1])}</b></div><div class="sm mut">Кузов ${car.nodes.panels.lo}–${car.nodes.panels.hi}%, салон ${car.nodes.interior.lo}–${car.nodes.interior.hi}%. Остальное — после покупки.</div></div>
        <div><b style="font-size:16px">${h(C.name(car))}</b> <span class="mut">${h(car.colorName)}</span><div style="margin:6px 0">Текущая ставка: <span class="big ${you ? 'good' : ''}">${$m(lot.cur)}</span> <span class="mut">${lot.leader == null ? 'ставок нет' : you ? '— твоя' : '— ' + h(D.bidders[lot.leader].n)}</span></div>
        <div class="timer"><i id="aucT" style="width:${left / 7 * 100}%"></i></div><div class="bids" id="aucF">${feed.slice(-9).map(x => `<div>${x}</div>`).join('')}</div>
        <div class="row" style="margin-top:8px">${btnB('Ставка ' + $m(lot.cur + lot.inc), 'aucBid', 'pri')}${btnB('Пропустить лот', 'aucSkip')}<span style="flex:1"></span>${btnB('Уйти с аукциона', 'aucLeave', 'red')}</div></div></div>`;
      R.drawThumb($('aucCv'), car); const f = $('aucF'); f.scrollTop = 9999;
    };
    const closeLot = () => {
      const who = lot.leader === 'you' ? 'Продано тебе' : lot.leader == null ? 'Нет ставок — лот снят' : 'Продано: ' + D.bidders[lot.leader].n;
      WW.A.play('gavel'); feed.push('<b class="acc">— ' + who + ' за ' + $m(lot.cur) + '!</b>'); M.aucClose(lot);
      li = a.lots.findIndex(l => !l.done); if (li < 0) { M.aucEnd(); MOD.hide(); G.toast('Аукцион окончен.', 'info'); UI.render(true); return; }
      left = 7; nextAI = 1 + Math.random() * 2; feed.push('<span class="mut">Следующий лот…</span>'); draw();
    };
    MOD.show('', 'mwide', 'auction'); nextAI = 1 + Math.random() * 1.5; draw();
    every(() => {
      left -= .1; nextAI -= .1; const t = $('aucT'); if (t) t.style.width = Math.max(0, left / 7 * 100) + '%';
      if (nextAI <= 0) { nextAI = .7 + Math.random() * 2.6; const b = M.aucAI(lot); if (b) { feed.push(`<span style="color:${b.col}">${h(b.n)}</span>: ${$m(lot.cur)}${Math.random() < .3 ? ' <span class="mut">«' + h(b.q) + '»</span>' : ''}`); left = 7; WW.A.play('tab'); draw(); } }
      if (left <= 0) closeLot();
    }, 100);
    A.aucBid = () => { if (M.aucBid(lot)) { feed.push('<b class="good">Ты: ' + $m(lot.cur) + '</b>'); left = 7; nextAI = .6 + Math.random() * 2; draw(); } };
    A.aucSkip = () => { if (lot.leader === 'you') { G.toast('Твоя ставка лидирует — отступать поздно.', 'bad'); return; } while (M.aucAI(lot)) { } feed.push('<span class="mut">Ты пропустил лот.</span>'); closeLot(); };
    A.aucLeave = () => { if (a.lots.some(l => !l.done && l.leader === 'you')) { G.toast('Твоя ставка лидирует — дождись молотка.', 'bad'); return; } MOD.hide(); };
  };

  // ---------- гонка ----------
  MOD.race = function () {
    const S = WW.S, r = S.race; UI.close(); const res = r.res || M.raceSim();
    const fin = () => `<div class="row" style="margin-top:12px"><span class="big ${res.win ? 'good' : ''}">${h(res.text)}</span>${res.prize ? `<span class="pill y">призовые ${$m(res.prize)}</span>` : ''}<span style="flex:1"></span>${btnB('В мастерскую →', 'raceDone', 'pri')}</div>`;
    A.raceDone = () => { MOD.hide(); M.raceFinish(); };
    if (res.type === 'drag') {
      let ri = 0;
      const play = () => {
        const rd = res.rounds[ri], you = rd.you, opp = rd.opp;
        MOD.show(`<h2>${h(r.name)} · ${rd.name}</h2><div class="row sm"><span class="pill b">Ты: ${h(res.car)} — ${h(res.driver)}, dial-in ${you.dial.toFixed(2)}</span><span class="pill r">${h(opp.name)}: ${h(opp.car)}, dial-in ${opp.dial.toFixed(2)}</span></div><canvas class="race" id="rcv" width="900" height="260" style="margin-top:8px"></canvas><div id="rres"></div>`, 'mwide', 'race');
        const cv = $('rcv'), c = cv.getContext('2d'), t0 = performance.now(), K = 2.6, hd = opp.dial - you.dial; // фора: медленный уходит раньше
        const sy = Math.max(0, hd) + 2.2, so = Math.max(0, -hd) + 2.2; let shown = false, lastTree = -1;
        const frame = () => {
          const t = (performance.now() - t0) / 1000 * K; c.fillStyle = '#22252a'; c.fillRect(0, 0, 900, 260); c.fillStyle = '#34383d'; c.fillRect(0, 50, 900, 160);
          c.strokeStyle = '#E8D36A'; c.setLineDash([18, 14]); c.beginPath(); c.moveTo(0, 130); c.lineTo(900, 130); c.stroke(); c.setLineDash([]); c.fillStyle = '#fff'; c.fillRect(70, 50, 3, 160); for (let i = 0; i < 8; i++) { c.fillStyle = i % 2 ? '#fff' : '#111'; c.fillRect(840, 50 + i * 20, 8, 20); }
          const lane = (st, o, y, col, isYou) => {
            const tg = t - st; const lit = tg < -1.5 ? 0 : tg < -1 ? 1 : tg < -.5 ? 2 : tg < 0 ? 3 : 4; if (isYou && lit !== lastTree) { lastTree = lit; if (lit > 0) WW.A.play(lit === 4 ? 'go' : 'tree'); }
            for (let i = 0; i < 3; i++) { c.fillStyle = lit > i && lit < 4 ? '#FBC02D' : '#3a3a30'; c.beginPath(); c.arc(40, y - 16 + i * 12, 4.5, 0, 7); c.fill(); } c.fillStyle = lit === 4 ? (o.red ? '#E53935' : '#4CAF50') : '#2a3a2a'; c.beginPath(); c.arc(40, y + 22, 5.5, 0, 7); c.fill();
            const run = tg - (o.rt - .5); let f = run <= 0 ? 0 : Math.min(1, Math.pow(run / o.et, 1.75)); if (o.dnf) f = Math.min(f, .45);
            const x = 74 + f * 770; c.save(); c.translate(x, y); c.fillStyle = 'rgba(0,0,0,.35)'; c.fillRect(-26, -9, 54, 22); c.fillStyle = col; c.beginPath(); c.roundRect(-28, -11, 54, 22, 6); c.fill(); c.fillStyle = '#1d2a33'; c.fillRect(-8, -8, 16, 16); c.restore();
            if (o.dnf && f >= .45) { c.fillStyle = 'rgba(200,200,200,.5)'; c.beginPath(); c.arc(x - 30 - (t * 20) % 30, y, 10 + (t * 9) % 12, 0, 7); c.fill(); }
            if (run > 0 && f < 1 && f < .12) { c.fillStyle = 'rgba(220,220,220,.4)'; c.beginPath(); c.arc(x - 34, y, 9, 0, 7); c.fill(); }
            return run >= o.et || (o.dnf && run > o.et);
          };
          const a = lane(sy, you, 92, '#3B82F6', true), b = lane(so, opp, 168, '#b0563c', false);
          c.fillStyle = '#fff'; c.font = '12px system-ui'; c.fillText(WW.I18n.text('ТЫ'), 8, 96); c.fillText(WW.I18n.text('СОПЕРНИК'), 8, 240);
          if ((a && b || t > Math.max(sy, so) + Math.max(you.et, opp.et) + 1.5) && !shown) {
            shown = true; WW.A.play(rd.win ? 'win' : 'bad'); const slip = (o, me) => `<td>${me ? 'Ты' : h(opp.name)}</td><td class="r ${o.red ? 'bad' : ''}">${o.rt.toFixed(3)}${o.red ? ' фальстарт' : ''}</td><td class="r">${o.dnf ? 'сход: ' + h(o.dnf) : o.et.toFixed(3)}</td><td class="r">${o.dial.toFixed(2)}</td><td class="r ${o.bo ? 'bad' : ''}">${o.dnf ? '—' : (o.et - o.dial >= 0 ? '+' : '') + (o.et - o.dial).toFixed(3) + (o.bo ? ' брейкаут' : '')}</td><td class="r">${o.dnf ? '—' : o.mph + ' миль/ч'}</td>`;
            $('rres').innerHTML = `<table style="margin-top:8px"><tr><th>Тайм-слип</th><th class="r">Реакция</th><th class="r">Время</th><th class="r">Dial-in</th><th class="r">От прогноза</th><th class="r">Финиш</th></tr><tr>${slip(you, 1)}</tr><tr>${slip(opp, 0)}</tr></table>` + (ri < res.rounds.length - 1 ? `<div class="row" style="margin-top:10px"><span class="big good">Проходим дальше!</span><span style="flex:1"></span>${btnB('Следующий заезд →', 'raceNext', 'pri')}</div>` : fin());
            return;
          }
          MOD.timers.push(requestAnimationFrame(frame));
        };
        frame();
      };
      A.raceNext = () => { ri++; play(); }; play();
    } else if (res.type === 'autox') {
      MOD.show(`<h2>${h(r.name)}</h2><p class="mut">${h(res.car)} · пилот ${h(res.driver)}. Три попытки, в зачёт — лучшая. Сбитый конус: +2 секунды.</p><table id="rt"><tr><th>Попытка</th><th class="r">Время</th><th class="r">Конусы</th><th class="r">В зачёт</th></tr></table><div id="rres"></div>`, '', 'race');
      res.runs.forEach((x, i) => later(() => { $('rt').insertAdjacentHTML('beforeend', `<tr><td>№${i + 1}</td><td class="r">${x.t.toFixed(3)}</td><td class="r ${x.cones ? 'bad' : ''}">${x.cones || '—'}</td><td class="r ${x.tot === res.best ? 'good b' : ''}">${x.tot.toFixed(3)}</td></tr>`); WW.A.play(x.cones ? 'bad' : 'done'); }, 700 + i * 1100));
      later(() => { $('rres').innerHTML = '<h3>Протокол</h3><table>' + res.field.map((f, i) => `<tr class="${f.you ? 'good b' : ''}"><td>${i + 1}</td><td>${h(f.name)}</td><td class="mut">${h(f.car)}</td><td class="r">${f.t.toFixed(3)}</td></tr>`).join('') + '</table>' + fin(); WW.A.play(res.win ? 'win' : 'ping'); }, 700 + 3 * 1100 + 500);
    } else {
      MOD.show(`<h2>${h(r.name)}</h2><p class="mut">${h(res.car)} · за рулём ${h(res.driver)} и вся команда по очереди. 24 часа, 20 экипажей на машинах «за пятьсот долларов».</p><div class="bids" id="jl" style="height:260px"></div><div id="rres"></div>`, '', 'race');
      const lg = [{ t: '10:00 — зелёный флаг! Двадцать вёдер с болтами уходят на первый круг.' }].concat(res.log);
      lg.forEach((x, i) => later(() => { const el = $('jl'); el.insertAdjacentHTML('beforeend', `<div class="${x.bad ? 'bad' : ''}" style="margin:3px 0">${h(x.t)}</div>`); el.scrollTop = 9999; if (x.bad) WW.A.play('bad'); }, 500 + i * 650));
      later(() => { $('rres').innerHTML = `<div class="row sm" style="margin-top:8px"><span class="pill">кругов: ${res.laps}</span><span class="pill">остановок на ремонт: ${res.stops}</span><span class="pill y">место: ${res.place} из 20</span></div>` + fin(); WW.A.play(res.win ? 'win' : 'ping'); }, 700 + lg.length * 650);
    }
  };
  WW.on('race', () => MOD.race());
})(globalThis.WW);
