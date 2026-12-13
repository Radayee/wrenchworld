// WRENCHWORLD v6.10 — доводка карты в старых сейвах и разнообразие машин у соседей.
// Фонари на наших участках смотрят куда нужно, у улицы нет дыр в асфальте; соседи иногда меняют машину,
// чтобы со временем в клиентах побывали все модели, подходящие по году.
(function (WW) {
  'use strict';
  const U = WW.U, D = WW.D, G = WW.G, N = WW.N, HS = WW.HS;
  const S = () => WW.S, OX = 40;
  // v6.10: английский для новых шагов обучения и плашки в конце
  if (WW.I18n && WW.I18n.add) WW.I18n.add(Object.fromEntries(Object.entries({
    "Детали закажем срочно: магазин привезёт за 1–3 часа, хоть и по рознице. Обычно их везёт дистрибьютор — на 20% дешевле, но только завтра утром, а клиент и ты будете сутки ждать. Включи «⚡ Детали срочно».": "We'll order the parts as a rush: the store brings them in 1–3 hours, at retail price. Normally the distributor brings them, 20% cheaper but only tomorrow morning, and the customer and you would wait a whole day. Turn on \"⚡ Rush parts\".",
    "Дальше всё идёт само: клиент согласует смету, фургон из магазина через пару часов заедет в зону погрузки (жёлтая разметка у ворот), ты поставишь детали, потом проверка и расчёт. За готовой машиной клиент приедет на такси — оно тоже встаёт в зону погрузки. Ускорь время и жди денег.": "From here it runs by itself: the customer approves the estimate, the store van pulls into the loading zone in a couple of hours (the yellow markings by the gate), you fit the parts, then the check and the payment. The customer comes back for the finished car by taxi, and it also stops in the loading zone. Speed up time and wait for the money.",
    "Здесь отходы и жидкости. Подсвеченная настройка — куда деваем старые детали клиентов: себе на склад (так стоит сразу), в коробку клиенту или сразу в контейнеры. Общий мусор вывозят за деньги, а металлолом, шины и пластик сдают за деньги, если есть свои контейнеры. Слитые жидкости всегда остаются у нас, клиенту в багажник их не кладём. Отработку — в ёмкость; нет ёмкости — она стоит в старых бутылках, и я напомню купить бочку. Можно и слить в канаву — но соседи смотрят.": "This is waste and fluids. The highlighted setting is where customers' old parts go: to our own stock (that's the default), in a box for the customer, or straight into the bins. General trash is hauled away for a fee, while scrap metal, tires and plastic earn money if you have your own bins. Drained fluids always stay with us; we never put them in the customer's trunk. Used oil goes into a tank; with no tank it sits in old bottles, and I'll remind you to buy a drum. You could also pour it in the ditch, but the neighbors are watching.",
    "Наведи на контейнер, который только что поставил: курсор стал пальцем. Кликни по нему — откроется его панель. Так же кликаются стеллажи, станки, стойка, подъёмники и всё остальное на участке. Посмотри панель, потом «Далее».": "Hover over the bin you just placed: the cursor turned into a finger. Click it and its panel opens. Shelves, benches, the counter, the lifts and everything else on the lot click the same way. Look at the panel, then \"Next\".",
    "Зоны — как комнаты: работают, когда внутри всё нужное. Нажми «Зоны» справа внизу и посмотри на подписи: сервисный бокс, склад, офис. Красятся они в «Стройке». Посмотрел — «Далее».": "Zones are like rooms: they work when everything needed is inside. Press \"Zones\" at the bottom right and look at the labels: service bay, storage, office. You paint them in \"Construction\". Seen it? Then \"Next\".",
    "Теперь нажми «Проезд» рядом: он покажет, можно ли выехать с каждого места. Машину, которую заперли, не выгнать ни клиенту, ни эвакуатору.": "Now press \"Access\" next to it: it shows whether a car can get out of each spot. A car that is blocked in can be driven out neither by a customer nor by a tow truck.",
    "Видишь рельсы посередине промзоны? Это ветка «Rust Belt»: товарняки ходят 0–3 раза в день по 30–60 минут, гудят и шумят — механикам от шума работается хуже. Через рельсы нельзя ни строить, ни проехать. Когда будут деньги: поставишь переезд за $5 000 — откроется проезд к участкам за путями (пока идёт поезд, шлагбаум закрыт). А разбогатеешь — снесёшь всю ветку за $30 000: ни поездов, ни шума, земля твоя. Всё это в «Стройке», в карточке «🚂 Железная дорога». Жми «Далее».": "See the rails across the middle of the industrial park? That's the Rust Belt line: freight trains run 0–3 times a day for 30–60 minutes, they blow the horn and make noise, and the mechanics work worse in the noise. You cannot build on the rails or drive across them. When you have money: a level crossing for $5,000 opens the way to the lots across the tracks (the barrier is down while a train passes). And once you are rich, you can tear out the whole line for $30,000: no trains, no noise, and the land is yours. All of it is in \"Construction\", on the \"🚂 Railway\" card. Press \"Next\".",
    "Мастерская уже кормит, так что держи от меня $8 000 на расширение. Бери правый участок, с кирпичным цехом: у него общая стена с нашим залом, и в ней откроется проём. Нажми «юго-восток» вверху «Стройки».": "The shop is paying its way, so here's $8,000 from me for expanding. Take the lot on the right, with the brick workshop: it shares a wall with our hall, and an opening will appear in it. Press \"south-east\" at the top of \"Construction\".",
    "Смотри: у гаража собирается очередь — клиентам негде встать, и они ждут на улице с поворотником. Давай расширим парковку. Асфальт перед цехом я уже залил. Выбери «Место во дворе».": "Look: a line is building up at the garage. Customers have nowhere to park, so they wait on the street with the turn signal on. Let's expand the parking. I've already paved the area in front of the workshop. Pick \"Yard space\".",
    "Ставь места в ряд правее наших, по жёлтому пунктиру — штук шесть. Одно место — один клик; машина встаёт носом к проезду. Ошибся — «Снос» вернёт половину денег.": "Put the spaces in a row to the right of ours, along the yellow dashed outlines, six of them. One space, one click; the car parks nose to the driveway. Made a mistake? \"Demolition\" gives back half the money.",
    "На стойке приёмки стоит радио. Кликни по нему на карте или нажми «📻 Радио» в полосе новостей и выбери станцию. Эфир идёт сам по себе: включишь — попадёшь в середину песни. Покрути станции, потом «Далее».": "There's a radio on the front counter. Click it on the map or press \"📻 Radio\" in the news bar and pick a station. The broadcast runs on its own: switch it on and you land in the middle of a song. Try a few stations, then \"Next\".",
    "А теперь — мои старые машины, теперь они твои: три одинаковые Mazura Roadster и рабочий пикап. Из трёх родстеров можно собрать одну отличную машину или две попроще — как решишь, так и будет. Открой «Машины».": "And now my old cars, they're yours now: three identical Mazura Roadsters and a work pickup. From the three Roadsters you can build one excellent car or two simpler ones: your call. Open \"Cars\".",
    "Теперь разборка. Одного донора разберём до болта: всё живое — на склад, на этих деталях потом соберёшь машину или продашь их. Открой «Машины».": "Now teardown. We'll strip one donor down to the last bolt: everything that's still good goes to stock, and later you can build a car from those parts or sell them. Open \"Cars\".",
    "Открой карточку донора, которого не жалко, — я подсветил.": "Open the card of the donor you can spare; I've highlighted it.",
    "Открой на него наряд.": "Open a work order on it.",
    "Нажми «Разобрать на запчасти»: в наряд встанет снятие всех живых узлов (от 30%) и кузовных панелей — капот, крылья, двери, бамперы.": "Press \"Strip for parts\": the order gets removal of every good component (30% and up) and of the body panels: hood, fenders, doors, bumpers.",
    "Отправь в работу: «Заказать детали и в работу».": "Send it to work: \"Order parts and start work\".",
    "Вдвоём со мной — быстро: всё живое снято и лежит на складе, от машины остался голый кузов — остов. Наряд закрылся сам. Детали — в «Склад», там их видно поштучно. Жми «Далее».": "With me helping, it goes fast: everything good is off and sitting in stock, and what's left of the car is a bare body, the shell. The work order closed itself. The parts are in \"Warehouse\", one by one. Press \"Next\".",
    "Остов тоже можно продать. Внизу карточки три пути: «Выставить на продажу» — объявление, покупатель приедет и поторгуется; «Сдать оптом дилеру» — сразу, но дёшево; «В металлолом» — копейки, зато сразу. Попробуем объявление: нажми «Выставить на продажу».": "The shell can be sold too. At the bottom of the card there are three ways: \"List for sale\" is an ad, a buyer comes and haggles; \"Sell wholesale to a dealer\" is money now but cheap; \"Scrap\" is pennies, but right away. Let's try an ad: press \"List for sale\".",
    "Объявление висит. Только кому нужен голый кузов? Покупателя можно ждать неделями, а остов тем временем занимает место во дворе. Не будем ждать: нажми «Снять с продажи».": "The ad is up. But who needs a bare body? You can wait weeks for a buyer, and meanwhile the shell takes up a space in the yard. We won't wait: press \"Remove from sale\".",
    "И сдай его в металлолом: деньги сразу, эвакуатор заберёт сам. Для остова это честная цена — это и есть металлолом.": "And scrap it: money right away, and the tow truck picks it up by itself. For a shell that is a fair price; it's scrap metal anyway.",
    "Город: магазины, свалка, банк, конкурент — и соседи, которые живут своей жизнью. Открой «Город».": "The city: stores, the junkyard, the bank, the competitor, and neighbors living their own lives. Open \"City\".",
    "Это карта города. Машины с ценником — частные объявления: продавец ждёт там, где назначил встречу. Колесо — масштаб, тяни — сдвиг. Жёлтые машины — твои сотрудники в разъездах. Справа — карточка точки. Жми «Далее» — покажу главное.": "This is the city map. Cars with a price tag are private ads: the seller waits where they agreed to meet. Wheel to zoom, drag to move. Yellow cars are your staff out on errands. On the right is the card of the selected place. Press \"Next\" and I'll show you the main places.",
    "Магазин «Эрл и сыновья» — новые детали в розницу, фургон за 1–3 часа. Это и есть «срочно» в наряде. Дистрибьютор «Мидвест Партс» на 20% дешевле, но привозит только утром следующего дня. Жми «Далее».": "The Earl & Sons store: new parts at retail, the van brings them in 1–3 hours. That's the \"rush\" option in a work order. The Midwest Parts distributor is 20% cheaper, but delivers only the next morning. Press \"Next\".",
    "Свалка «Pull-A-Part»: б/у детали за копейки, но состояние — лотерея, чаще меньше 30%. Сюда же уезжает металлолом — как наш остов. Жми «Далее».": "The Pull-A-Part junkyard: used parts for pennies, but their condition is a lottery, usually under 30%. Scrap metal goes here too, like our shell. Press \"Next\".",
    "Окружная штрафстоянка: аукцион по средам и субботам, с 13:00 до 16:00. Осмотр только глазами, ставки вживую. Бывают и находки, и хлам. Жми «Далее».": "The county impound lot: an auction on Wednesdays and Saturdays, from 13:00 to 16:00. You inspect by eye only and bid live. Sometimes you find a gem, sometimes junk. Press \"Next\".",
    "Дилер «Корван-Сити» купит твой сток оптом за 70–80% — быстро и без разговоров. Удобно, когда нужны деньги сегодня. Жми «Далее».": "The Corvan City dealer buys your stock wholesale at 70–80%, fast and with no haggling. Handy when you need money today. Press \"Next\".",
    "Первый городской банк: кредит под залог мастерской и досрочное погашение. Мой кредит теперь твой — не забывай про платежи. Жми «Далее».": "First City Bank: loans secured by the shop, and early repayment. My loan is yours now; don't forget the payments. Press \"Next\".",
    "Big Al’s Auto — конкурент через дорогу: демпингует и халтурит, но механики у него хорошие, их можно переманить. Жми «Далее».": "Big Al’s Auto is the competitor across the road: he undercuts prices and does sloppy work, but his mechanics are good and you can lure them away. Press \"Next\".",
    "Газета «Курьер» — реклама мастерской и объявления о найме. А в профтехучилище — курсы для твоих людей и ученики-выпускники. Жми «Далее».": "The Courier newspaper: ads for the shop and job ads for hiring. And the technical college has courses for your people and graduates looking for an apprenticeship. Press \"Next\".",
    "Здесь календарь этапов и заявка. Выставляешь свою машину на ходу, едет гонщик: дрэг на стрипе «Норвок», автокросс на парковке молла, раз в сезон — Junkyard 24. Перед стартом — сетап и трейлер с запасными деталями, потом живой заезд. Призовые, очки и спонсоры — тут же. Жми «Далее».": "Here's the season calendar and race entry. You enter your own running car and a driver races it: drag at the Norwalk strip, autocross in the mall parking lot, and once a season Junkyard 24. Before the start come the setup and the trailer with spare parts, then the live race. Prize money, points and sponsors are here too. Press \"Next\".",
    "Обучение пройдено!": "Training complete!",
    "Попс доволен: мастерская твоя, участок справа уже твой, доноры ждут во дворе. Играй дальше на этой же карте — ничего не пропадёт.": "Pops is pleased: the shop is yours, the lot on the right is yours too, and the donors are waiting in the yard. Keep playing on this same map; nothing is lost.",
    "▶ Продолжить играть": "▶ Keep playing",
    "Начинать новую игру пока нет смысла: карта в игре одна — промзона, и ты уже на ней. Новые карты появятся в следующих версиях.": "There is no point starting a new game yet: the game has one map, the industrial park, and you are already on it. New maps will come in later versions.",
    "юго-восток": "south-east",
    "юго-запад": "south-west",
    "северо-восток": "north-east",
    "северо-запад": "north-west",
    "север": "north",
    "восток": "east",
    "юг": "south",
    "запад": "west",
    "центр": "center"
  }).map(([k, v]) => [k.toLowerCase(), v])));

  // ---------- сейвы до 6.10 на промзоне: повернуть фонари, залатать асфальт у улицы ----------
  const LAMPS = [[26, 46, 3], [51, 46, 2], [71, 46, 3], [31, 30, 2], [45, 30, 2]];
  function fixMap(s) {
    const m = s && s.map; if (!m || !m.plots || m.W !== 158 || m.v610) return;
    m.v610 = 1;
    for (const [x, y, r] of LAMPS) { const o = m.objs.find(q => q.t === 'lamp' && Math.abs(q.x - (x + OX + .5)) < .01 && Math.abs(q.y - (y + .5)) < .01); if (o) o.r = r; }
    for (const x of [1, 25, 26, 75]) { const i = 54 * m.W + x + OX; if (!m.walls[i]) m.road[i] = 1; }
    if (N.sync) N.sync();
  }
  if (G && G.load) { const base = G.load; G.load = function () { const r = base.apply(this, arguments); if (r !== false) try { fixMap(S()); } catch (e) { console.error(e); } return r; }; }
  if (G && G.newGame) { const base = G.newGame; G.newGame = function () { const r = base.apply(this, arguments); try { if (S() && S().map) S().map.v610 = 1; } catch (e) { } return r; }; }

  // ---------- соседи иногда меняют машину: в клиентах со временем бывают все модели по году ----------
  function eligible(year) { return Object.values(D.models).filter(m => m.y[0] + 2 <= year || m.y[1] < year); }
  function newSpec(s) {
    const onStreet = new Set(Object.values(s.houses || {}).map(h => h && h.model)), enc = s.enc || {};
    let pool = eligible(s.year).filter(m => !onStreet.has(m.id)); if (!pool.length) pool = eligible(s.year);
    const hs = s.hseen || (s.hseen = {}); const m = U.wpick(pool, x => (x.share + 3) / (1 + 2 * (enc[x.id] || 0) + 4 * (hs[x.id] || 0)));   // кого ещё не видели на улице и в мастерской — тех чаще
    hs[m.id] = (hs[m.id] || 0) + 1;
    const yHi = Math.min(m.y[1], s.year - 1), yLo = Math.min(yHi, Math.max(m.y[0], s.year - 14)), year = U.ri(yLo, yHi);
    const pal = D.paint.find(p => year <= p.to) || D.paint[D.paint.length - 1];
    return { model: m.id, year, col: U.pick(pal.c)[1], seed: U.ri(1, 2e9), car: null };
  }
  WW.on && WW.on('daystart', () => {
    const s = S(); if (!s || !s.houses || !HS || !HS.count || s.tutor) return;
    const free = []; for (let i = 0; i < HS.count(); i++) { const h = s.houses[i]; if (h && !h.none && !h.q && !HS.away(i)) free.push(i); }
    if (!free.length) return;
    const i = U.pick(free); s.houses[i] = newSpec(s);
  });
})(globalThis.WW);
