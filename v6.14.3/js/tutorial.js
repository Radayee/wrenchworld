// WRENCHWORLD — «Школа Попса»: обучающий сценарий. Пока он идёт, игра пускает только туда, куда показывает Попс,
// и ведёт по всем механикам: время, приём и сроки, диагностика и схема, грейды и смета, работа и оплата,
// старые детали и отходы, люди, стройка и зоны, клики по карте, радио на стойке, свои машины, салон изнутри (ключ, ручки, радио), кузов с мини-игрой,
// б/у по телефону, рынок с частниками и звонками продавцам, город, гонки, финансы с разбором денег.
(function (WW) {
  const U = WW.U, D = WW.D, C = WW.C, G = WW.G, O = WW.O, N = WW.N, R = WW.R, UI = WW.UI, MOD = WW.MOD, P = WW.P;
  const $ = id => document.getElementById(id), h = U.esc, A = UI.act;
  const T = WW.TUT = {};
  D.scenarios = Object.assign({ tutor: { n: '«Школа Попса» — обучение', d: 'Рекомендуем начать с него. Старая заправка, 1988 год. Попс за руку проведёт по всем механикам: пока обучение не пройдено, жать можно только то, что он показывает.', year: 1988, money: 3000, loan: 20000, cars: 3, skill: 10, tut: 0, tutor: 1 } }, D.scenarios);
  const q = s => document.querySelector(s);
  const ord = () => Object.values(WW.S.orders).find(o => o.type !== 'own' && o.tutor);
  const own = () => Object.values(WW.S.orders).find(o => o.type === 'own');
  const qf = k => !!(WW.S.qf && WW.S.qf[k]);
  // спорткар деда, на котором учимся: Firebolt, а если его нет — первая своя машина
  const sport = () => { const my = Object.values(WW.S.cars).filter(c => c.owner === 'player'); return my.find(c => c.model === 'firebolt') || my[0] || null; };
  const V5 = () => WW.V5 || { iev: {}, hl() {} }, iev = k => !!V5().iev[k], inInt = () => MOD.key === 'interior';
  // шаг: t — текст; el — что подсветить; done — когда шаг выполнен; run — скорость времени; next — кнопка «Далее»; prep — подготовка; map — разрешить карту;
  // inside — шаг внутри салона (ihl — какую деталь там подсветить); вылез из машины раньше времени — Попс попросит сесть обратно
  T.steps = [
    { t: 'Ну, здравствуй! Это я, Попс, твой дед. Отдаю тебе свою заправку — вместе с кредитом, уж не обессудь. Над боксами уже висит вывеска с названием твоей мастерской. Покажу всё, что знаю сам: жми то, что я подсвечиваю, — подсказка пойдёт дальше сама.', next: 1 },
    { t: 'Время в мастерской идёт само. Наверху — дата, часы, погода, деньги и скорость. Запусти время: нажми «▶» — обычная скорость. Ускорять будем, когда придётся ждать; пауза — пробел.', el: '#tSpeed [data-v="1"]', done: () => UI.speed > 0, prep: () => { UI.setSpeed(0); } },
    { t: 'Слышишь колокольчик? Едет первый клиент. Пока он дойдёт до стойки и я его выслушаю, пройдёт время — ускорь его: нажми «×8».', el: '#tSpeed [data-v="8"]', run: 1, wait: 1, done: () => MOD.key === 'due', prep: () => { if (!ord()) { const o = O.arrive({ type: 'client', min: WW.S.min, arch: 'retiree', model: 'caprio', fault: { node: 'pads', sym: 'brake_bad' } }); if (o) { o.tutor = 1; o.client.temper = 'normal'; o.client.read = true; } } } },
    { t: 'Клиент ждёт, когда починим. Срок называешь ты: оптимистичный радует, но опоздание бьёт сильнее; пессимистичный — с запасом, но нетерпеливые уезжают. Сейчас выбери «Нормальный».', el: '[data-a="duePick"][data-k="norm"]', done: () => ord() && ord().due },
    { t: 'Вся работа — на доске нарядов. Открой «Наряды». Следующим клиентам срок я буду называть сам — «нормальный»; поменять можно на доске.', el: '#nav_orders', done: () => UI.view && UI.view.p === 'orders', prep: () => { UI.setSpeed(0); WW.S.set.due = 'norm'; } },
    { t: 'Вот карточка клиента. Нажми на неё.', el: () => ord() && q('.kc[data-id="' + ord().id + '"]'), done: () => UI.view && UI.view.p === 'order' },
    { t: 'Клиент называет симптом, а что сломано — знает только машина. Я сам гоняю тесты, это пара часов — нажми «×8», чтобы не ждать.', el: '#tSpeed [data-v="8"]', run: 1, wait: 1, done: () => ord() && ord().decide, map: 1 },
    { t: 'Это заказ-наряд. Схема машины показывает состояние узлов цветом: серое — неизвестно, от красного к зелёному — от убитого к целому. Посмотри машину сверху.', el: '[data-a="bpView"][data-v="top"]', done: () => UI.sub.bpView === 'top', prep: () => UI.setSpeed(0) },
    { t: 'Слои включают и выключают кузов, двигатель, трансмиссию, подвеску и электрику. Выключи «Кузов», чтобы заглянуть внутрь.', el: '[data-a="bpLayer"][data-v="body"]', done: () => !UI.sub.bpL.body },
    { t: 'Ниже — гипотезы: какие узлы вероятнее всего виноваты. Точность зависит от навыка «Диагностика»: новичок может прочитать прибор неверно. Нажми «Предложить по диагнозу».', el: '[data-a="suggest"]', done: () => ord() && ord().jobs.some(j => j.status === 'prop') },
    { t: 'Грейд детали решает всё: эконом-аналог, аналог, OEM, премиум, гоночный. Б/у здесь не выбирают: подержанные детали ищут по телефону, дальше покажу. Смайлик рядом — как клиент на него посмотрит: пенсионер хочет оригинал, студент — подешевле, а OEM на ведро за $500 его возмутит. Наведи на смайлик, потом жми «Далее».', el: () => q('select[data-c="grade"]'), next: 1 },
    { t: 'Отправляй смету клиенту.', el: '[data-a="send"]', done: () => ord() && ord().stage !== 'diag' },
    { t: 'Дальше всё идёт само: клиент согласует смету, фургон привезёт детали, ты сам их поставишь, потом ОТК и расчёт. Старые детали по умолчанию кладём клиенту в коробку — это доверие. Ждать долго: нажми «×16» и смотри на мастерскую.', el: '#tSpeed [data-v="16"]', run: 1, wait: 1, done: () => WW.S.stats.orders >= 1, map: 1, prep: () => UI.close() },
    { t: 'Первые деньги! Теперь склад: открой «Склад».', el: '#nav_stock', done: () => UI.view && UI.view.p === 'stock', prep: () => UI.setSpeed(0) },
    { t: 'Здесь отходы и жидкости. Подсвеченная настройка — куда деваем старые детали клиентов: в коробку клиенту, себе на склад или сразу в контейнеры. Общий мусор вывозят за деньги, а металлолом, шины и пластик сдают за деньги, если есть свои контейнеры. Слитые жидкости всегда остаются у нас, клиенту в багажник их не кладём. Отработку — в ёмкость; нет ёмкости — она стоит в старых бутылках, и я напомню купить бочку. Можно и слить в канаву — но соседи смотрят.', el: () => q('[data-c="set"][data-k="oldParts"]'), next: 1 },
    { t: 'Одному не справиться. Открой «Люди».', el: '#nav_people', done: () => UI.view && UI.view.p === 'people' },
    { t: 'Найми кого-нибудь — видна одна черта, остальные вылезут в работе.', el: () => q('[data-a="hire"]'), done: () => WW.S.stats.hired >= 1 },
    { t: 'Специализация — готовый набор приоритетов: моторист, ходовик, электрик, кузовщик, приёмщик. Цифры 1–3 в таблице — что он делает в первую очередь. Выбери специализацию новенькому.', el: () => q('select[data-c="spec"]:not([data-id="' + WW.S.pawns[0].id + '"])'), next: 1 },
    { t: 'Теперь стройка: открой «Стройка».', el: '#nav_build', done: () => UI.view && UI.view.p === 'build' },
    { t: 'Поставим контейнер для металлолома — за старые железки нам будут платить. Выбери его.', el: () => q('.bcard[data-t="bin_metal"]'), done: () => R.build && R.build.t === 'bin_metal' },
    { t: 'Кликни на свободное место на участке — например, у ворот склада. R поворачивает, Esc — выход. Всё строится строго по клеткам.', map: 1, done: () => N.has('bin_metal'), prep: () => { if (WW.S.money < 500) G.money(500, 'misc'); } },
    { t: 'Готово. Выйди из стройки.', el: '#buildBar [data-a="buildOff"]', done: () => !R.build },
    { t: 'На карте кликается всё полезное: над станком, стеллажом, ёмкостью или стойкой курсор становится пальцем, а клик открывает их панель. Кликни по контейнеру, который только что поставил.', map: 1, done: () => qf('objClick'), prep: () => { if (WW.S.qf) WW.S.qf.objClick = 0; } },
    { t: 'А на стойке приёмки стоит радио. Кликни по нему на карте или по «📻 Радио» в полосе новостей и выбери станцию. Эфир идёт сам по себе: включишь — попадёшь в середину песни.', el: '#rdBtn', next: 1, done: () => !!(WW.RADIO && WW.RADIO.opened), prep: () => { if (WW.RADIO) WW.RADIO.opened = false; } },
    { t: 'Зоны — как комнаты: работают, когда внутри всё нужное. Нажми «Зоны» справа внизу.', el: '#ovl [data-k="zones"]', done: () => R.overlay === 'zones' },
    { t: 'Видишь подписи: сервисный бокс, склад, офис. Красятся в «Стройке». А теперь — мои старые машины, теперь они твои. Открой «Машины».', el: '#nav_cars', done: () => UI.view && UI.view.p === 'cars' },
    { t: 'Открой карточку моего Firebolt — это спорткар, с ним и поработаем.', el: () => { const c = sport(); return c ? q('#panel .lst[data-a="go"][data-id="' + c.id + '"]') : q('#panel .lst[data-a="go"]'); }, done: () => UI.view && UI.view.p === 'car' && (!sport() || UI.view.id === sport().id) },
    { t: 'В любую машину на своей площадке можно сесть и осмотреть её изнутри. Нажми «🔍 Сесть в салон».', el: () => q('#panel [data-a="v5int"]'), done: () => inInt() },
    { t: 'Ты в салоне, и здесь всё трогается мышью: тяни — ручки крутятся, рычаги ходят, двери, стёкла, козырьки и бардачок открываются. Ниже, под машиной, те же детали лежат крупно, по зонам: приборы и замок, педали, КПП, двери, магнитола, печка. Тыкать можно и там и там, но мне, старику, в зонах удобнее. Открой бардачок — я подсветил его в машине и в зоне «Правая сторона».', inside: 1, ihl: 'glove', next: 1, done: () => iev('t_glove') },
    { t: 'Теперь ключ. Крупно он в зоне «Приборы и замок зажигания» — я туда прокрутил. Потяни ключ по часовой — ACC, ON — и подержи в START. Заведётся или нет, услышишь сам: мотор, стартер вхолостую или один щелчок. Неходовая машина и здесь не заведётся.', inside: 1, ihl: 'key', iscroll: 1, done: () => iev('crankHeld') || iev('run') },
    { t: 'Включи радио. В зоне «Магнитола и часы» есть кнопка «Вкл», а «◄ ►» и 1–5 переключают станции. В самой машине то же: левая ручка магнитолы — громкость, правая — настройка. У каждой станции свой жанр.', inside: 1, ihl: 'radioPwr', iscroll: 1, next: 1, done: () => iev('radio') },
    { t: 'Всё, что заметишь, — износ, запахи, улики, как повёл себя мотор, — пишется в «Журнал осмотра». У продавца эти улики против его слов — аргумент в торге. Вылезай: «Закончить осмотр».', el: '#intDone', done: () => !inInt() },
    { t: 'Открой на неё наряд.', el: '[data-a="ownOrder"]', done: () => UI.view && UI.view.p === 'order' && own() },
    { t: 'Сначала осмотр: поставь тест «Осмотр вокруг машины».', el: '[data-a="test"][data-t="walk"]', done: () => own() && (own().tests.includes('walk') || own().done.includes('walk')) },
    { t: 'Кузов разобран по панелям: вмятины, краска, ржавчина. Кузовные работы, которые делаешь ты сам, — это мини-игры с бонусом к качеству. Нажми 🎨 у любой панели, и я дам тебе её покрасить.', el: () => q('[data-a="bjob"][data-k="paint"]:not([disabled])') || q('[data-a="bjob"][data-k="dent"]:not([disabled])'), done: () => own() && own().jobs.some(j => j.kind === 'body') },
    { t: 'Отправь работы в дело: «Заказать детали и в работу».', el: '[data-a="send"]', done: () => own() && own().stage === 'work' },
    { t: 'Когда дойдёшь до кузова, откроется мини-игра. Не хочешь — пропусти, бонуса не будет. Время пошло — нажми «×8», чтобы не ждать.', el: '#tSpeed [data-v="8"]', run: 1, wait: 1, done: () => qf('mg') || (own() && own().jobs.every(j => j.kind !== 'body' || j.status === 'done')), map: 1, free: () => MOD.key === 'mg' },
    { t: 'Отлично. Б/у детали ищут по телефону: обзвони продавцов, послушай, кто врёт, и пошли человека забрать. Открой наряд и нажми «Обзвонить».', el: '[data-a="usedOpen"]', done: () => MOD.key === 'used', prep: () => { UI.setSpeed(0); const o = own(); if (o) UI.open('order', o.id); } },
    { t: 'Позвони кому-нибудь.', el: () => q('[data-a="uCall"]'), done: () => !!q('[data-a="uGet"]') },
    { t: 'Состояние «со слов» — не факт: могут сказать 80%, а там 30%. Или наоборот. Закрой окно — покупать сейчас не будем.', el: () => q('#modalBox [data-a="mResume"]'), done: () => !MOD.open },
    { t: 'Перекуп — в «Рынке»: объявления, осмотр, торг, аукцион штрафстоянки. Частники ждут прямо на карте города: продавцу можно позвонить и сесть в его машину — пойманная ложь сбивает цену. Открой.', el: '#nav_market', done: () => UI.view && UI.view.p === 'market' },
    { t: 'Город: магазины, свалка, банк, конкурент — и живущие своей жизнью соседи. Открой «Город».', el: '#nav_city', done: () => UI.view && UI.view.p === 'city' },
    { t: 'По субботам — гонки клубной серии: сетап, трейлер с запчастями, живой заезд. Открой «Гонки».', el: '#nav_race', done: () => UI.view && UI.view.p === 'race' },
    { t: 'И последнее — «Финансы»: прибыль по трём рекам, ставки, кредит в банке и разбор, куда ушли деньги по каждому наряду и сделке.', el: '#nav_fin', done: () => UI.view && UI.view.p === 'fin' },
    { t: 'Всё. Ты знаешь всё, что знаю я, — дальше сам, мастерская твоя. Держи $500 на удачу и не забывай: деньги в стоке зарплату не платят!', next: 1, fin: 1 }
  ];
  T.on = () => WW.S && WW.S.tutor && WW.started;
  // v6.9.3: в обучении мир стоит, пока открыт наряд. Нажал скорость или пробел — время идёт, пока наряд не закроют.
  let freed = null;
  UI.tutHold = () => { const v = UI.view; if (!(T.on() && v && v.p === 'order')) { freed = null; return false; } return freed !== v.id; };
  UI.tutFree = () => { const v = UI.view; if (v && v.p === 'order') freed = v.id; };
  T.cur = () => T.on() ? T.steps[WW.S.tutor.i] : null;
  T.target = function (st) { if (!st || !st.el) return null; const e = typeof st.el === 'function' ? st.el() : q(st.el); return e || null; };
  // Guidance highlights the next action without intercepting normal input.
  T.tick = function () { if(MOD.key==="identify")return;
    let b = $('tutBubble');
    if (!T.on()) { if (b) b.remove(); document.querySelectorAll('.tut-hl').forEach(x => x.classList.remove('tut-hl')); return; }
    if (T.migrate) T.migrate();
    const S = WW.S, st = T.cur(); if (!st) return;
    // v6.9.4: отметка времени шага из сейва относится к прошлому запуску страницы — без этого шаги ожидания зависали после загрузки
    if (T.atRef !== S.tutor) { T.atRef = S.tutor; S.tutor.at = performance.now(); }
    if (!S.tutor.prep) {
      S.tutor.prep = 1; S.tutor.at = performance.now(); if (st.close) { if (MOD.open && MOD.key !== 'interior' && MOD.hide) MOD.hide(); if (UI.close) UI.close(); } if (st.prep) st.prep();
      // Set the suggested pace once; respect subsequent player speed/pause changes.
      if (st.run) { if (!MOD.open && (UI.speed || 0) < st.run) UI.setSpeed(st.run); } // не тормозим, если игрок уже ускорил
      else if (!st.el || !/tSpeed/.test(st.el)) { if (UI.speed && !(st.done && st.done.toString().includes('UI.speed'))) UI.setSpeed(0); }
    }
    // шаги в салоне: подсветка детали внутри; вылез раньше времени — садись обратно
    const away = st.inside && !inInt();
    V5().hl(st.inside && !away ? st.ihl : null, false, !!st.iscroll);
    const t = away ? q('#panel [data-a="v5int"]') : T.target(st);
    document.querySelectorAll('.tut-hl').forEach(x => { if (x !== t) x.classList.remove('tut-hl'); }); if (t) t.classList.add('tut-hl');
    // подсвеченное за краем прокрутки (длинный наряд) — докручиваем ОДИН раз на шаг и экран; дальше игрок листает сам
    const sk_ = t && !MOD.open ? S.tutor.i + '|' + (UI.view ? UI.view.p + ':' + UI.view.id : '') + '|' + (t.id || t.dataset.a || '') : null;
    if (sk_ && T.scrolledKey !== sk_) { T.scrolledKey = sk_; const r = t.getBoundingClientRect(), H = window.innerHeight; if (r.bottom > H - 70 || r.top < 50) t.scrollIntoView({ block: 'center', behavior: 'auto' }); }
    if (!b) { b = document.createElement('div'); b.id = 'tutBubble'; document.body.appendChild(b); }
    const stuck = performance.now() - (S.tutor.at || 0) > 90000;
    // поверх всплыло окно, которого шаг не ждёт (итоги дня и т. п.) — сначала его закрыть
    const mb = $('modalBox'), block = !away && MOD.open && MOD.key !== 'interior' && !(st.free && st.free()) && !(t && mb && mb.contains(t)) && !(st.done && st.done());
    const showNext = !away && (st.next || (st.stay && st.done && st.done()));   // v6.9.2: «stay» — сделал, осмотрись, потом «Далее»
    const html = `<div class="av">👴</div><div><div class="qh">Школа Попса · ${S.tutor.i + 1}/${T.steps.length}</div>${h(away ? 'Ты вылез из машины раньше, чем я договорил. Садись обратно: «🔍 Сесть в салон».' : block ? (MOD.key === 'mg' ? 'Сначала доделай мини-игру или пропусти её — потом продолжим.' : 'Сначала закрой окно, что открылось поверх, — потом продолжим.') : st.t)}${showNext ? `<div><button class="btn pri sm" id="tutNext">${st.fin ? 'Начать играть' : 'Далее →'}</button></div>` : ''}${st.play && !away && !block && !MOD.open ? '<div><button class="btn pri sm" id="tutPlay">▶ Сыграть</button></div>' : ''}${stuck ? '<div><a href="#" id="tutSkip" class="sm">застрял? пропустить шаг</a></div>' : ''}</div>`;
    const bk = S.tutor.i + ':' + stuck + ':' + away + ':' + block + ':' + showNext + ':' + !!MOD.open; if (b.dataset.k !== bk) { b.innerHTML = html; b.dataset.k = bk; const nb = $('tutNext'); if (nb) nb.onclick = () => T.next(); const pl = $('tutPlay'); if (pl) pl.onclick = () => T.play(st.play); const sk = $('tutSkip'); if (sk) sk.onclick = ev => { ev.preventDefault(); T.next(); }; }
    // v6.9.4: пузырь не должен лежать поверх мини-игры и разговора с клиентом
    b.style.display = MOD.open && (MOD.key === 'mg' || (st.play === 'talk' && !block)) ? 'none' : '';
    // позиция: рядом с целью, но не поверх неё
    const vv = window.visualViewport, vw = vv ? vv.width : window.innerWidth, vh = vv ? vv.height : window.innerHeight;
    const ox = vv ? vv.offsetLeft : 0, oy = vv ? vv.offsetTop : 0, bw = Math.min(380, vw - 20);
    b.style.width = bw + 'px';
    const bh = Math.min(b.offsetHeight || 150, vh - 20), nav = $('nav');
    let x = ox + (vw - bw) / 2, y = nav ? nav.getBoundingClientRect().top - bh - 12 : oy + vh - bh - 12;
    if (t) { const r = t.getBoundingClientRect(); x = r.left + r.width / 2 - bw / 2; y = r.bottom + 14; if (y + bh > oy + vh - 10) y = r.top - bh - 14; }
    else if (st.inside && !away) {
      // в салоне: рядом с тем, что подсвечено внутри (салон сообщает, где оно), но не поверх; иначе — в углу над лобовым
      const fr = $('intFrame'), hr = V5().hlRect;
      if (fr && hr) { const f = fr.getBoundingClientRect(), r = { left: f.left + hr[0], top: f.top + hr[1], width: hr[2], height: hr[3] }; r.right = r.left + r.width; r.bottom = r.top + r.height;
        x = r.left + r.width / 2 - bw / 2; y = r.bottom + 14; if (y + bh > oy + vh - 10) y = r.top - bh - 14; if (y < f.top + 4) { y = Math.max(f.top + 4, r.top); x = r.right + 16 > ox + vw - bw - 10 ? r.left - bw - 16 : r.right + 16; } }
      else { x = ox + 40; y = oy + 118; }
    }
    // v6.10: на компьютере окно Попса живёт в правом верхнем углу; если там то, что он подсвечивает, или окошко радио — уходит в другой угол
    if (vw >= 760 && !(st.inside && !away)) {
      const rb = $('radio'), top = (rb ? rb.getBoundingClientRect().bottom : oy + 70) + 8, nv = $('nav'), bot = (nv ? nv.getBoundingClientRect().top : oy + vh) - bh - 10;
      const avoid = []; if (t) avoid.push(t.getBoundingClientRect()); const rp = $('rdPop'); if (rp) avoid.push(rp.getBoundingClientRect());
      const controls = $('ovl'); if (controls) avoid.push(controls.getBoundingClientRect());
      const hit = (cx, cy) => avoid.some(r => r.width && cx < r.right + 6 && cx + bw > r.left - 6 && cy < r.bottom + 6 && cy + bh > r.top - 6);
      const right = ox + vw - bw - 10, cands = [[right, top], [right, rp ? rp.getBoundingClientRect().bottom + 10 : top], [right, bot], [ox + 10, bot], [ox + (vw - bw) / 2, bot], [ox + 10, top]];
      const ok = cands.find(([cx, cy]) => cy + bh <= oy + vh - 4 && !hit(cx, cy)); [x, y] = ok || cands[0];
    } else if (!(st.inside && !away)) {
      // телефон: высокую цель (карточка в городе) не закрываем сверху — окно над нижней панелью; окошко радио — не перекрываем
      const nv = $('nav'), bot = (nv ? nv.getBoundingClientRect().top : oy + vh) - bh - 8, rp = $('rdPop');
      if (t) { const r = t.getBoundingClientRect(); if (r.height > vh * .45) y = bot; }
      if (rp) { const r = rp.getBoundingClientRect(); if (y < r.bottom + 6 && y + bh > r.top - 6) y = r.bottom + 8 + bh <= oy + vh - 4 ? r.bottom + 8 : bot; }
      const controls = $('ovl');
      if (controls) {
        const r = controls.getBoundingClientRect();
        if (r.height && y < r.bottom + 6 && y + bh > r.top - 6) y = r.top - bh - 8;
      }
    }
    x = U.clamp(x, ox + 10, ox + vw - bw - 10);
    y = U.clamp(y, oy + 10, Math.max(oy + 10, oy + vh - bh - 10));
    b.style.left = x + 'px'; b.style.top = y + 'px';
    // шаги ожидания проходят сами — но не раньше, чем текст успеют прочитать
    const minRead = st.wait ? Math.min(8000, Math.max(3500, 1500 + st.t.length * 35)) : 0;
    if (!away && !st.stay && st.done && st.done() && performance.now() - (S.tutor.at || 0) >= minRead) T.next();
  };
  T.next = function () {
    const S = WW.S, st = T.cur(); if (!st) return; WW.A.play('ping');
    V5().hl(null);
    if (st.fin) { S.tutor = null; if(S.training613)try{const k='ww_release_v613_done_'+S.training613;if(!localStorage.getItem(k)){localStorage.setItem('ww_release_v613_bonus','1');localStorage.setItem(k,'1')}}catch{} S.ach.tutor = S.day; UI.setSpeed(0); const b = $('tutBubble'); if (b) b.remove(); document.querySelectorAll('.tut-hl').forEach(x => x.classList.remove('tut-hl')); if(WW.MOD?.afterTutor)WW.MOD.afterTutor(); return; }
    S.tutor.i++; S.tutor.prep = 0;
  };
  WW.on('minigame', () => { if (WW.S) { WW.S.qf = WW.S.qf || {}; WW.S.qf.mg = 1; } });
  WW.on('tutorEnd', () => { const b = $('tutBubble'); if (b) b.remove(); });
  setInterval(T.tick, 150);
  // старт сценария
  const baseNew = G.newGame; G.newGame = function (scn, seed, site) { const tut = scn === 'tutor'; const S = baseNew(tut ? 'legacy' : scn, seed, tut ? 'gas' : site); if (tut) { S.scn = 'tutor'; S.tutor = { i: 0 }; S.set.tut = false; S.set.due = 'ask'; S.set.mg = true; } return S; };
})(globalThis.WW);
