// WRENCHWORLD v5.0 — частник по телефону, места встречи, осмотр салона (как в Papers, Please) и пойманная ложь.
// Правда о машине живёт в car.hidden, продавец говорит о ней своим голосом: честный, темнила, не шарит или «чот понимает, а чот нет».
(function (WW) {
  const U = WW.U, D = WW.D, C = WW.C, M = WW.M, G = () => WW.G, UI = () => WW.UI, CT = WW.CITY, O = () => WW.O;
  const V5 = WW.V5 = {};
  const h = U.esc, $m = U.money;
  const tip = t => ' data-tip="' + h(t) + '"';
  const btn = (label, a, data, cls, dis) => `<button class="btn ${cls || ''}" data-a="${a}" ${Object.entries(data || {}).map(([k, v]) => `data-${k}="${h(v)}"`).join(' ')} ${dis ? 'disabled' + tip(dis === true ? '' : dis) : ''}>${label}</button>`;

  // ---------- скрытые факты, которых раньше не было: курили, топили, лампа Check Engine, чужой VIN ----------
  const ENG = ['block', 'head', 'gasket', 'fuel', 'ign', 'cool', 'lube', 'turbo', 'start'], DRV = ['gearbox', 'clutch', 'drive', 'transfer', 'brakes', 'steer', 'fsusp', 'rsusp'];
  V5.extra = function (car, seller) {
    const hd = car.hidden; if (hd.v5) return hd; hd.v5 = 1; const r = U.mk((car.seed || 1) + 4049);
    const smokers = (car.owners || []).filter(o => ['worker', 'taxi', 'student', 'police'].includes(o.type)).length;
    hd.smoker = r() < 1 - Math.pow(.7, smokers) + .08;
    hd.flood = r() < (car.title === 'salvage' ? .3 : .045);
    const fault = ['ign', 'fuel', 'wiring'].some(k => car.nodes[k] && car.nodes[k].t < 40);
    hd.celOut = fault && seller === 'curb' && r() < .6;
    hd.vinBad = seller === 'curb' && r() < .09;
    return hd;
  };
  const baseAdd = M.addListing;
  M.addListing = function (o) { const l = baseAdd(o); if (l) { V5.extra(WW.S.cars[l.car], l.st); V5.voice(l); } return l; };

  // ---------- голоса продавцов ----------
  const VOICE = { fan: 'honest', curb: 'shady', widow: 'clueless', farmer: 'partial', moving: 'partial', knowit: 'partial' };
  V5.voice = l => l.voice || (l.voice = VOICE[l.st] || 'partial');
  V5.voiceName = { honest: 'говорит прямо, с цифрами и датами', shady: 'уходит от ответов и торопит', clueless: 'в машинах не разбирается', partial: 'в чём-то понимает, в чём-то нет' };
  const SYM = {
    block: ['стучит снизу мотора, на прогреве громче', 'мотор постукивает'], head: ['цокают клапаны на холодную', 'что-то цокает под капотом'],
    gasket: ['уходит антифриз, с утра белый дым', 'иногда парит из трубы'], fuel: ['глохнет на холостых, карбюратор капризный', 'бывает, глохнет на светофоре'],
    ign: ['троит, трясёт на холостых', 'потряхивает, когда стоит'], cool: ['греется в пробках', 'стрелка температуры гуляет'],
    lube: ['течёт масло с прокладок', 'в гараже капает'], turbo: ['турбина свистит и дымит', 'свистит что-то на разгоне'],
    start: ['стартер еле крутит, аккумулятор дохлый', 'с утра заводится не сразу'], gearbox: ['коробка пинается при переключении', 'переключается с толчком'],
    clutch: ['сцепление буксует', 'на подъёме чем-то воняет'], drive: ['хрустит ШРУС в поворотах', 'что-то хрустит в поворотах'],
    transfer: ['полный привод не включается', 'рычаг полного привода не идёт'], brakes: ['педаль тормоза мягкая, проваливается', 'тормозит так себе'],
    steer: ['люфт в руле', 'руль болтается'], fsusp: ['стучит передняя подвеска', 'спереди стучит на кочках'], rsusp: ['стучит задняя подвеска', 'сзади стучит']
  };
  const ZONE = { farch: 'переднее крыло', rarch: 'заднее крыло', doors: 'дверь' };
  const BRAND = { salvage: 'SALVAGE — после страховой списали', rebuilt: 'REBUILT — восстановлена после списания', tmu: 'TMU — пробег неизвестен' };
  V5.truth = function (l) {
    const car = WW.S.cars[l.car], N = car.nodes; V5.extra(car, l.st);
    const list = [...ENG, ...DRV].filter(k => N[k] && SYM[k]).map(k => [k, N[k].t]).sort((a, b) => a[1] - b[1]);
    return { car, roll: !!car.hidden.rollback, acc: car.hidden.accident, bondo: car.hidden.bondo, rustS: Math.max(car.rust.floor.r, car.rust.sills.r, car.rust.frame.r),
      rustA: Math.max(car.rust.farch.r, car.rust.rarch.r, car.rust.doors.r), worst: list[0] && list[0][1] < D.FAULT ? list[0][0] : null, runs: l.runs, title: car.title,
      smoke: !!car.hidden.smoker, flood: !!car.hidden.flood, docs: car.docs.book || car.docs.receipts, miles: car.miles.toLocaleString('en-US') };
  };
  V5.QS = [
    ['why', 'Почему продаёте?'], ['miles', 'Пробег родной?'], ['crash', 'Была битой или крашеной?'], ['rust', 'Ржавчина есть? Пол, пороги?'],
    ['run', 'Как заводится и едет? Что-нибудь стучит, течёт?'], ['title', 'Тайтл чистый? На вас оформлен?'], ['inside', 'В салоне курили? Не заливало?'],
    ['docs', 'Чеки, сервисная книжка есть?'], ['price', 'Торг уместен?']
  ];
  const pk = (r, a) => a[Math.floor(r() * a.length)];
  // ответ: a — текст, tell — ремарка о том, как он это сказал, claim — что он утверждает (для пойманной лжи), fx — что мы узнали
  function answer(l, q) {
    const v = V5.voice(l), T = V5.truth(l), car = T.car, r = U.mk((l.id * 131 + q.length * 17 + (l.callN || 0) * 7) >>> 0);
    const out = { a: '', tell: '', claim: null, fx: null };
    const sy = k => SYM[k] ? SYM[k][v === 'honest' ? 0 : 1] : 'что-то не так';
    if (q === 'why') {
      out.a = v === 'honest' ? pk(r, ['Покупаю следующий проект — эта своё у меня отработала. Скрывать нечего, приезжайте, всё покажу.', 'Места в гараже на две не хватает. Машину знаю до болта, спрашивайте что угодно.'])
        : v === 'shady' ? pk(r, ['Жена пилит, места в гараже нет… Да вы приезжайте, чего по телефону-то.', 'Да… бабушкина машина, бабушке уже не надо. Приезжайте сегодня, а то тут ещё люди звонят.'])
        : v === 'clueless' ? pk(r, ['Это машина мужа. Фрэнка нет уже два года, а она стоит в гараже. Мне она ни к чему, я и водить её боюсь.', 'Сын уехал в колледж и оставил. Я в этом ничего не понимаю, вы уж меня не обманывайте.'])
        : l.st === 'farmer' ? 'Стоит без дела. Мне трактор нужнее, а эта только место занимает.' : l.st === 'moving' ? 'Уезжаю в Аризону в пятницу. Тащить с собой не буду.' : 'Нашёл вариант поинтереснее. Эта своих денег стоит, торг без фантазий.';
      if (v === 'shady') out.tell = '(отвечает быстро, будто заученно)';
    } else if (q === 'miles') {
      if (v === 'honest') { out.a = T.roll ? `На одометре ${T.miles}, но врать не буду: брал уже с этими цифрами, книжки от прошлых владельцев нет. Не поручусь.` : `Родной, ${T.miles}. В папке чеки с заменой масла — по ним видно, как набегал.`; out.tell = T.roll ? '(вздыхает)' : '(шуршит бумагами — ищет чек)'; }
      else if (v === 'shady') { out.a = pk(r, [`Конечно родной! ${T.miles} миль, бабушка только в церковь ездила.`, `${T.miles}, родные, муха не сидела. Да вы на педали посмотрите — как новые!`]); out.tell = '(слишком быстро)'; out.claim = ['miles', true]; }
      else if (v === 'clueless') out.a = 'Ой, я на эти цифры не смотрю. Фрэнк говорил, что ездил мало… хотя на рыбалку в Канаду он гонял каждое лето.';
      else { out.a = `${T.miles} на спидометре — значит, столько и есть. А что, их разве крутят?`; out.tell = '(искренне удивляется)'; out.claim = ['miles', true]; }
    } else if (q === 'crash') {
      if (v === 'honest') { out.a = T.acc ? `Был удар: ${ZONE[T.acc] || 'крыло'}, ещё до меня. ${T.bondo ? 'Выправляли со шпаклёвкой — магнитом найдёте.' : 'Деталь меняли и красили, рама целая.'}` : 'Не бита. Краска родная, кроме капота — там подкрашивал сколы от камней.'; if (T.acc) out.fx = 'acc'; }
      else if (v === 'shady') { out.a = 'Ни царапины! Родная краска по всему кругу, хоть толщиномером меряйте.'; out.tell = T.acc ? '(смеётся чуть громче, чем надо)' : '(смеётся)'; out.claim = ['crash', false]; }
      else if (v === 'clueless') { out.a = T.acc ? 'Фрэнк как-то въехал в ворота гаража… или это ворота въехали в него? Её потом долго чинили у знакомого.' : 'Вроде никуда не попадали. Я бы знала — он бы неделю ругался.'; if (T.acc) out.fx = 'accHint'; }
      else { out.a = T.acc ? (T.bondo ? 'Не бита. Ну, крыло подкрашивали, но это так — царапина.' : 'Мелочь была, бампер поцарапали. Ерунда.') : 'Не битая, точно. Я бы знал.'; out.tell = T.acc ? '(уверенно — похоже, сам верит)' : ''; if (T.acc) out.claim = ['crash', false]; }
    } else if (q === 'rust') {
      if (v === 'honest') { out.a = T.rustS > 45 ? `Пороги и пол подгнили: с водительской стороны заварено латкой, с пассажирской ещё нет. Арки ${T.rustA > 40 ? 'тоже цветут' : 'пока держатся'}.` : T.rustS > 20 ? 'Рыжики на арках, пол крепкий — сам лазил под низ с отвёрткой.' : 'Чистая. Машина из сухого штата, снизу заводская мастика.'; out.fx = 'rust'; }
      else if (v === 'shady') { out.a = pk(r, ['Какая ржавчина, она гаражная! Пороги как новые.', 'Ну, кто сейчас без ржавчины… но эта — нет, эта чистая.']); out.tell = '(слышно, как он прикрывает трубку рукой)'; out.claim = ['rust', 'none']; }
      else if (v === 'clueless') { out.a = T.rustS > 45 ? 'Сосед говорил, что «днище надо варить». Я не знаю, что это значит, но звучало дорого.' : 'Снаружи она красивая, я её мыла по субботам.'; if (T.rustS > 45) out.fx = 'rustHint'; }
      else out.a = T.rustA > 35 ? 'Арки рыжие, не скрою — видно же. А низ… под низ я не лазил, но не гремит.' : 'Сверху чистая. Под низ не заглядывал.';
    } else if (q === 'run') {
      if (v === 'honest') { out.a = !T.runs ? `Не на ходу: ${T.worst ? sy(T.worst) : 'не заводится'}. Повезёте на эвакуаторе.` : T.worst ? `Заводится и едет, но честно: ${sy(T.worst)}. Чинить — это к вам.` : 'Заводится с пол-оборота, ничего не течёт, масло меняю каждые 3000.'; out.fx = 'run'; }
      else if (v === 'shady') { out.a = !T.runs ? 'Не заводится? Да аккумулятор подсел, просто постояла. Прикурите — и поедет.' : 'Мотор шепчет, коробка как часы. Сел и поехал!'; out.tell = '(торопливо)'; out.claim = ['run', 'ok']; }
      else if (v === 'clueless') { out.a = !T.runs ? 'Не заводится. Сосед пробовал, сказал «надо смотреть».' : T.worst ? `Сосед заводил — ${sy(T.worst)}. Сказал «надо смотреть». И в гараже лужица под ней.` : 'Сосед заводил на прошлой неделе — завелась, поездил вокруг квартала.'; if (T.worst) out.fx = 'runHint'; }
      else { const eng = T.worst && ['cool', 'lube', 'start'].includes(T.worst); out.a = !T.runs ? 'Стоит, не заводится. Но мотор живой, я уверен.' : eng ? `${sy(T.worst)[0].toUpperCase() + sy(T.worst).slice(1)}, но это ерунда — подливаю, и всё.` : T.worst ? 'Едет! Коробка? Переключает же. А что ей будет.' : 'Заводится, едет. Что ещё надо.'; if (eng) out.fx = 'runHint'; else if (T.worst) out.claim = ['run', 'ok']; }
    } else if (q === 'title') {
      const brand = BRAND[T.title];
      if (v === 'honest') out.a = brand ? `Тайтл ${brand}. Говорю сразу — цена с этим учтена.` : 'Тайтл чистый, на меня, лежит в бардачке.';
      else if (v === 'shady') { out.a = 'Чистый, всё на руках. На кого? (пауза) На брата… он в армии, я за него продаю. Подпишет, не волнуйтесь.'; out.tell = '(заминка на вопросе «на вас?»)'; out.claim = ['title', 'mine']; out.fx = 'curbHint'; }
      else if (v === 'clueless') out.a = 'Бумаги в бардачке, Фрэнк всё хранил. Какой-то тайтл там есть, розовый такой.';
      else out.a = brand ? 'Тайтл… там написано что-то вроде REBUILT, но это формальность — машину просто покрасили.' : 'Тайтл есть, нормальный.';
    } else if (q === 'inside') {
      if (v === 'honest') { out.a = (T.smoke ? 'Курил, не скрою — пепельницу вычистил, но запах в потолке остался. ' : 'Не курю и никому не давал. ') + (T.flood ? 'И был случай: весной гараж залило по пороги. Ковры сушил, проводку смотрел.' : 'Не топили.'); out.fx = 'inside'; }
      else if (v === 'shady') { out.a = 'Не курили, не топили — салон как с завода!'; out.tell = T.flood || T.smoke ? pk(r, ['(на фоне кто-то говорит: «скажи, что ёлочку только повесили»)', '(долгая пауза перед ответом)']) : ''; out.claim = ['inside', 'clean']; }
      else if (v === 'clueless') { out.a = (T.smoke ? 'Фрэнк курил, конечно, как все. Но только с открытым окном! ' : 'Никто не курил. ') + (T.flood ? 'Однажды гараж затопило — он потом неделю ругался и всё сушил.' : ''); if (T.smoke || T.flood) out.fx = 'inside'; }
      else { out.a = (T.smoke ? 'Курил, ну а кто не курит. Выветрится. ' : 'Не курил. ') + (T.flood ? 'Сырость? Ну, бывает, стёкла изнутри запотевают. Так у всех.' : ''); if (T.flood) out.tell = '(отвечает про запотевание, хотя об этом не спрашивали)'; }
    } else if (q === 'docs') {
      out.a = v === 'honest' ? (T.docs ? 'Папка с чеками с первого дня, сервисная книжка, мануал — всё отдам.' : 'Чеков нет, всё делал сам. Могу рассказать, что менял и когда.')
        : v === 'shady' ? 'Чеки? Э-э… где-то были. Да зачем они вам, машина сама за себя говорит.' : v === 'clueless' ? (T.docs ? 'Фрэнк всё складывал в бардачок, там целая пачка.' : 'Не знаю, я бумаги не трогала.') : 'Пара чеков есть, остальное не хранил.';
      if (v === 'shady') out.tell = '(меняет тему)';
    } else if (q === 'price') {
      if (v === 'honest') { out.a = `Просил ${$m(l.ask)}. Меньше ${$m(Math.round(l.min / 25) * 25)} не отдам, но после осмотра разумный торг — да.`; out.fx = 'min'; }
      else if (v === 'shady') { out.a = 'Торг у капота, но не сильно — уже трое звонили, один с задатком едет.'; out.tell = '(давит)'; }
      else if (v === 'clueless') out.a = 'Мне сказали, что столько она стоит… Я не разбираюсь. Если вы честный человек — договоримся.';
      else out.a = l.st === 'farmer' ? 'Сколько дадите? Наличными — и забирайте.' : l.st === 'moving' ? 'Мне в пятницу уезжать. Наличными сегодня — скину.' : 'Цена окончательная. Почти. Смотря что вы там найдёте.';
    }
    return out;
  }
  function applyFx(l, fx) {
    const car = WW.S.cars[l.car]; if (!fx) return '';
    if (fx === 'acc') { car.known.accident = true; return 'Узнали: машина была в ДТП.'; }
    if (fx === 'accHint') { C.reveal(car, { nodes: { panels: 25 } }, 10, true); return 'Похоже, после удара её чинили.'; }
    if (fx === 'rust') { C.reveal(car, { rust: { floor: 12, sills: 12, farch: 15, rarch: 15 } }, 14, true); return 'Ржавчина: продавец описал честно.'; }
    if (fx === 'rustHint') { C.reveal(car, { rust: { floor: 25 } }, 10, true); return 'Днище, похоже, гнилое.'; }
    if (fx === 'run' || fx === 'runHint') { const T = V5.truth(l); if (T.worst) C.reveal(car, { nodes: { [T.worst]: fx === 'run' ? 10 : 22 } }, 12, true); return T.worst ? 'Узнали о неисправности: ' + D.nodes[T.worst].n.toLowerCase() + '.' : ''; }
    // v5.17: по телефону — только слова. Факт (и полная цена рычага) — после осмотра салона.
    if (fx === 'inside') { if (car.hidden.smoker) car.known.smokeSaid = true; if (car.hidden.flood) car.known.floodSaid = true; return 'Со слов продавца: ' + (car.hidden.smoker ? 'курили в салоне' : '') + (car.hidden.smoker && car.hidden.flood ? ', ' : '') + (car.hidden.flood ? 'машину заливало' : '') + '. Проверить можно в салоне.'; }
    if (fx === 'curbHint') { l.hintCurb = true; return 'Тайтл не на продавца.'; }
    if (fx === 'min') { l.minKnown = Math.round(l.min / 25) * 25; return 'Продавец назвал свой минимум.'; }
    return '';
  }

  // ---------- звонок ----------
  V5.canCall = l => l.callDay !== WW.S.day;
  V5.call = function (lid) {
    const S = WW.S, l = M.lst(lid); if (!l) return; const MOD = WW.MOD;
    if (!V5.canCall(l)) { G().toast(l.name.split(' ')[0] + ' сегодня уже говорил с тобой. Перезвони завтра.', 'info'); return; }
    l.callDay = S.day; l.callN = (l.callN || 0) + 1; l.calls = l.calls || []; const asked = new Set(l.calls.map(x => x.q)); let left = 4;
    const lines = [`<div class="logl mut">☎ Набираешь номер из объявления… Трубку берёт ${h(l.name)}.</div>`];
    const best = Math.max(...S.pawns.filter(p => p.state !== 'absent').map(p => p.skills.trade || 0));
    const draw = () => {
      const qs = V5.QS.filter(x => !asked.has(x[0]));
      const imp = best >= 8 && l.calls.length >= 2 ? `<div class="sm acc" style="margin-top:6px"${tip('Навык «Торговля» лучшего сотрудника: ' + best)}>Чутьё торговца: продавец ${V5.voiceName[V5.voice(l)]}.</div>` : '';
      MOD.show(`<h2>📞 ${h(l.name)} · ${h(C.name(S.cars[l.car]))}</h2><div class="sm mut">Объявление: «${h(l.text)}» · встреча ${h(CT.meetText(l))}</div>
        <div id="callLog" class="col" style="margin:10px 0;max-height:46vh;overflow:auto;gap:6px">${lines.join('')}</div>${imp}
        <div class="sm mut" style="margin:6px 0">${left > 0 ? 'Вопросов до того, как он заторопится: ' + left : 'Продавец торопится — «приезжайте, сами посмотрите».'}</div>
        <div class="row" style="flex-wrap:wrap;gap:6px">${left > 0 ? qs.map(x => `<button class="btn sm" data-a="v5ask" data-id="${l.id}" data-q="${x[0]}">${h(x[1])}</button>`).join('') : ''}</div>
        <div class="row" style="margin-top:12px"><span style="flex:1"></span>${btn('Положить трубку', 'v5hang', {}, 'pri')}</div>`, '', 'sub');
      const lg = document.getElementById('callLog'); if (lg) lg.scrollTop = lg.scrollHeight;
    };
    V5._ask = q => {
      if (left <= 0 || asked.has(q)) return; asked.add(q); left--;
      const ans = answer(l, q), qt = (V5.QS.find(x => x[0] === q) || [q, q])[1];
      if (ans.claim) { l.claims = l.claims || {}; l.claims[ans.claim[0]] = ans.claim[1]; }
      const fx = applyFx(l, ans.fx);
      l.calls.push({ q, a: ans.a, tell: ans.tell, fx, d: S.day });
      lines.push(`<div class="sm"><b class="acc">Ты:</b> ${h(qt)}</div><div class="quote sm"><b>${h(l.name.split(' ')[0])}:</b> ${h(ans.a)}${ans.tell ? ` <i class="mut">${h(ans.tell)}</i>` : ''}</div>${fx ? `<div class="sm good">✎ ${h(fx)}</div>` : ''}`);
      S.min += 2; draw();
    };
    draw(); WW.A.play && WW.A.play('click');
  };
  UI().act.v5ask = d => V5._ask && V5._ask(d.q);
  UI().act.v5hang = () => { WW.MOD.hide(); UI().render(true); };
  UI().act.v5call = d => V5.call(+d.id);

  // ---------- пойманная ложь и находки осмотра — рычаги торга ----------
  V5.lies = function (l) {
    const car = WW.S.cars[l.car], cl = l.claims || {}, k = car.known, out = [];
    const anyFault = [...ENG, ...DRV].some(id => car.nodes[id] && car.nodes[id].hi < D.FAULT);
    if (cl.miles && k.rollback) out.push(['пробег', 'сказал «родной» — а одометр скручен']);
    if (cl.crash === false && k.accident && car.hidden.accident) out.push(['ДТП', 'сказал «не бита» — а она крашена после удара']);
    if (cl.rust === 'none' && (car.rust.floor.lo > 35 || car.rust.sills.lo > 35)) out.push(['ржавчину', 'сказал «гаражная» — а пол и пороги гнилые']);
    if (cl.run === 'ok' && anyFault) out.push(['техническое состояние', 'сказал «сел и поехал» — а неисправность нашлась']);
    if (cl.inside === 'clean' && (k.smoke || k.flood)) out.push(['салон', k.flood ? 'сказал «не топили» — а следы воды в салоне' : 'сказал «не курили» — а салон прокурен']);
    if (cl.title === 'mine' && k.curb) out.push(['тайтл', 'тайтл открытый — он не владелец']);
    return out;
  };
  const baseLevers = M.levers;
  M.levers = function (l) {
    const out = baseLevers(l), car = WW.S.cars[l.car], k = car.known, a = l.ask;
    // v5.17: доказанное в салоне весит полностью, признание по телефону — вполовину
    if (k.flood && car.hidden.flood) out.push({ t: 'Следы затопления в салоне', v: Math.round(a * .25) }); else if (k.floodSaid) out.push({ t: 'Со слов продавца: машину заливало', v: Math.round(a * .12) });
    if (k.smoke && car.hidden.smoker) out.push({ t: 'Прокуренный салон', v: Math.round(a * .05) }); else if (k.smokeSaid) out.push({ t: 'Со слов продавца: курили в салоне', v: Math.round(a * .025) });
    if (k.vinBad) out.push({ t: 'VIN в тайтле не совпадает с машиной', v: Math.round(a * .25) });
    if (k.curb) out.push({ t: 'Открытый тайтл: продаёт перекуп', v: Math.round(a * .05) });
    if (k.celOut) out.push({ t: 'Лампу Check Engine выкрутили', v: Math.round(a * .06) });
    if (k.heater) out.push({ t: 'Течёт радиатор печки', v: Math.round(340 * G().px()) });
    for (const x of V5.lies(l)) out.push({ t: 'Соврал про ' + x[0], v: Math.round(a * .05) });
    return out;
  };

  // ---------- осмотр салона: стенд в iframe ----------
  const KIT = { caprio: 'us', sovereign: 'us', devore: 'us', meridian: 'us', kay: 'us', belrey: 'us', pilgrim: 'us', goblin: 'us', pony: 'us', valiance: 'us',
    firebolt: 'muscle', stallion: 'muscle', stinger: 'muscle', arrow: 'muscle', montaro: 'muscle', nocturne: 'muscle',
    square: 'truck', workhorse: 'truck', c7: 'truck', chief: 'truck', wapiti: 'truck', wagonette: 'truck', haul: 'truck', bronc: 'truck',
    camria: 'jp', concord: 'jp', civa: 'jp', n240: 'jp', zeta: 'jp', sora: 'jp', roadster: 'jp', imprex: 'jp', outrider: 'jp', corsa: 'jp', rota7: 'jp',
    stern124: 'euro', e3: 'euro', covxj: 'euro', skarv9: 'euro', volund240: 'euro', s300d: 'euro', stahl944: 'euro',
    bug: 'small', rabbit: 'small', modela: 'small' };
  // v7.0: семь новых салонов
  Object.assign(KIT, { skarv9: 'saab', covxj: 'jag', stern124: 'merc', s300d: 'merc', sl450: 'merc', belrey: 'fifties', chequer: 'fifties', modela: 'fifties',
    sora: 'wrap', zeta: 'wrap', rota7: 'wrap', n240: 'wrap', imprex: 'wrap', vetta: 'twin', dmc: 'twin', zcar: 'twin', kombi: 'bus',
    chaser: 'muscle', trekker: 'truck', gwag: 'truck', elpaso: 'us' });
  V5.kitOf = id => KIT[id] || ({ pickup: 'truck', jeep: 'truck', suv: 'truck', van: 'truck', coupe: 'muscle' })[(D.models[id] || {}).body] || 'us';
  const STC = { 'Огайо': 'OH', 'Мичиган': 'MI', 'Пенсильвания': 'PA', 'Индиана': 'IN', 'Флорида': 'FL', 'Аризона': 'AZ', 'Техас': 'TX', 'Калифорния': 'CA' };
  V5.wearOf = function (car) {
    const n = car.nodes, avg = ['interior', 'panels', 'wiring', 'lights'].filter(k => n[k]).reduce((s, k, i, a) => s + n[k].t / a.length, 0);
    if ((car.mods || []).some(m => /cage|race|каркас/i.test(typeof m === 'string' ? m : (m.id || m.n || '')))) return 'race';
    if (n.interior && n.interior.t < 14 && car.milesTrue > 120000 && !C.runs(car)) return 'stripped'; // «раздетая» = без аккумулятора, такая не заводится
    return avg > 72 ? 'good' : avg > 46 ? 'normal' : 'bad';
  };
  // почему машина не на ходу — салон должен вести себя так же, как машина в игре
  V5.noRun = function (car) {
    const n = car.nodes, gone = id => n[id] && n[id].gone, fs = new Set((car.faults || []).map(f => f.sym));
    if (gone('block') || gone('start') || gone('wiring') || (n.start && n.start.t <= 8) || fs.has('no_crank')) return { k: 'nocrank' };
    if (n.block && n.block.t <= 5) return { k: 'seized' };
    if (gone('head') || gone('gasket') || gone('fuel') || gone('ign') || fs.has('no_start')) return { k: 'nocatch' };
    if (!C.runs(car)) { const miss = Object.keys(D.vital).filter(id => gone(id)).map(id => D.nodes[id].n.toLowerCase()); return { k: 'nodrive', why: miss.length ? 'снято: ' + miss.join(', ') : 'неисправна ходовая' }; }
    return null;
  };
  V5.spec = function (car, l) {
    const m = C.model(car); V5.extra(car, l && l.st);
    const own = car.owners && car.owners[car.owners.length - 1], hd = car.hidden, n = car.nodes, low = k => n[k] && n[k].t < D.FAULT;
    const nr = V5.noRun(car);
    return { lang: WW.I18n ? WW.I18n.language : 'ru', id: car.id, seed: car.seed, kit: V5.kitOf(car.model), state: V5.wearOf(car), make: m.make, name: m.name, year: car.year, color: car.color, colorName: car.colorName,
      miles: car.milesTrue, odo: car.miles % 100000, roll: !!hd.rollback, rust: Math.max(car.rust.floor.r, car.rust.sills.r) / 100, flood: !!hd.flood, smoker: !!hd.smoker,
      fault: low('ign') || low('fuel') || low('wiring'), misfire: low('ign'), celOut: !!hd.celOut, turnOut: low('lights'), heater: n.cool && n.cool.t < 34, weakBat: low('start'), lowOil: n.lube && n.lube.t < 25,
      vinBad: !!hd.vinBad, title: car.title, curb: !!(l && l.st === 'curb'), seller: l ? l.name : car.owner === 'client' && car.order && WW.S.orders[car.order] ? WW.S.orders[car.order].client.name : 'ты', st: own && STC[own.region] || 'OH', vin: car.vin, rec: !!car.docs.receipts, book: !!car.docs.book,
      finds: (car.finds || []).map(f => f.t), manual: !!car.manual, int: n.interior ? n.interior.t : 60, manualT: !!car.manual, tc4: m.layout === '4x4', now: WW.S.year, lang: WW.I18n ? WW.I18n.language : 'ru', mine: car.owner === 'player', place: V5.atShop(car) && !l ? 'shop' : 'lot', shop: WW.S.co || 'Pops Auto', client: car.owner === 'client' && car.order && WW.S.orders[car.order] ? WW.S.orders[car.order].client.name : null, noRun: nr ? nr.k : null, noDrive: nr && nr.k === 'nodrive' ? nr.why : null };
  };
  // что нашёл игрок — в знания игры
  V5.apply = function (car, l, res) {
    const ids = new Set([].concat(res.logged || [], res.known || [])), k = car.known, out = []; // улики стенд кладёт и в logged (что трогали), и в known (что поняли)
    const has = (...a) => a.some(x => ids.has(x));
    if (has('d_t', 'd_r', 'd_s', 'd_sc') && car.hidden.rollback) { k.rollback = true; out.push('одометр скручен'); }
    if (has('d_vin')) { k.vinBad = true; out.push('VIN в тайтле чужой'); }
    if (has('d_fl', 'floodsign', 'condens', 'waterline', 'mustyvent') && car.hidden.flood) { k.flood = true; out.push('следы затопления'); }
    if (has('smoke', 'smokevent', 'ashfull', 'freshnew') && car.hidden.smoker) { k.smoke = true; out.push('курили в салоне'); }
    if (has('curb')) { k.curb = true; out.push('открытый тайтл'); }
    if (has('celout')) { k.celOut = true; C.reveal(car, { nodes: { ign: 14, fuel: 18, wiring: 18 } }, 14, true); out.push('выкручена лампа Check Engine'); }
    if (has('d_hc', 'sweet')) { k.heater = true; C.reveal(car, { nodes: { cool: 14 } }, 14, true); out.push('течёт печка'); }
    if (has('floorrust', 'floorhole', 'rotvis', 'floorok')) C.reveal(car, { rust: { floor: 8 } }, 16, true);
    if (has('floorhole', 'rotvis')) out.push('пол сгнил');
    if (has('wires', 'radiogone', 'bulbs', 'domeout')) C.reveal(car, { nodes: { wiring: 18, lights: 14 } }, 12, true);
    if (has('sag', 'd_p', 'd_p2', 'pedals', 'wheelwear')) C.reveal(car, { nodes: { interior: 10 } }, 14, true);
    const dos = res.dos || {}; if (dos.elec) C.reveal(car, { nodes: { start: 16, ign: 18 } }, 12, true);
    if (dos.eng) C.reveal(car, { nodes: { block: 22, head: 22, cool: 20, lube: 20 } }, 10, true);
    // v5.17: чеки из бардачка — история обслуживания: туман по узлам сужается
    if (has('rec', 'd_r') && car.finds && car.finds.some(f => f.t === 'receipts')) { C.reveal(car, { nodes: Object.fromEntries(Object.keys(car.nodes).map(id => [id, 26])) }, 12, true); car.known.receipts = true; out.push('пачка сервисных чеков: история обслуживания'); }
    // находки руками: забираем только из своей машины, в чужой — оставляем хозяину
    const mine = car.owner === 'player', g = G();
    if (mine && car.finds && car.finds.length) {
      const took = [];
      for (const f of car.finds.slice()) {
        const by = f.t === 'key' ? has('spare', 'sparek', 'sparetag') : f.t === 'receipts' ? has('rec', 'd_r') : f.t === 'tape' || f.t === 'photo' ? has('photo', 'tape', 'under') : has('under', 'coin', 'ash', 'armrest');
        if (!by) continue;
        car.finds = car.finds.filter(x => x !== f);
        if (f.v) { g.money(f.v, 'misc'); took.push(f.n + ' (' + U.money(f.v) + ')'); }
        else if (f.t === 'receipts') { car.docs.receipts = true; took.push(f.n + ' — документы, цена +3%'); }
        else if (f.t === 'key') { car.docs.keys = true; took.push(f.n + ' — без него покупатель снимает 2%'); }
        else took.push(f.n);
      }
      if (took.length) out.push('забрали: ' + took.join('; '));
    }
    // v5.17: машина клиента или своя — хозяин посидел в салоне: осмотр вокруг (и электрика, если включал) засчитаны, механику не тратить время
    const o = !l && car.order && WW.S.orders[car.order], looked = (res.entries || []).length >= 3 || ids.size >= 3;
    if (o && looked && (o.stage === 'diag' || o.type === 'own')) {
      const owner = WW.S.pawns.find(p => p.owner), done = [];
      for (const t of ['walk', dos.elec ? 'elec' : null, dos.eng ? 'scan' : null]) {
        if (!t || !o.tests.includes(t) || WW.S.pawns.some(p => p.task && p.task.type === 'test' && p.task.o === o.id && p.task.test === t)) continue;
        if (t === 'scan' && !(WW.S.upg && WW.S.upg.tester)) continue;
        O().testDone(o, t, owner); done.push(D.tests[t].n.toLowerCase());
      }
      if (done.length) out.push('засчитано без механика: ' + done.join(', '));
    }
    car.interior = { d: WW.S.day, n: (res.entries || []).length, ent: (res.entries || []).slice(0, 40) };
    if (l) l.intDone = true;
    return out;
  };
  // что игрок делал в салоне — для обучения (в сейв не пишется)
  V5.iev = {};
  V5.ev = function (d) {
    const k = String(d.k || ''); V5.iev[k] = (V5.iev[k] || 0) + 1;
    if (k === 'touch' && d.id) V5.iev['t_' + String(d.id).replace(/-?\d+$/, '')] = 1;
    if (k === 'crank' && +d.id >= 700) V5.iev.crankHeld = 1;
  };
  // подсветить деталь внутри салона (обучение показывает, что трогать)
  V5.hlId = null; V5.hlScroll = false; V5.hlRect = null;
  V5.hl = function (id, force, scroll) {
    if (!force && id === V5.hlId && !!scroll === V5.hlScroll) return; V5.hlId = id || null; V5.hlScroll = !!scroll; if (!id) V5.hlRect = null;
    const fr = document.getElementById('intFrame'); if (fr && fr.contentWindow) try { fr.contentWindow.postMessage({ type: 'ww-hl', id: V5.hlId, scroll: V5.hlScroll }, '*'); } catch (e) {}
  };
  V5.openInterior = function (carId, lid) {
    const S = WW.S, car = S.cars[carId], l = lid ? M.lst(lid) : null, MOD = WW.MOD; if (!car) return;
    const spec = V5.spec(car, l);
    const who = l ? 'продавец ' + h(l.name) + ' ждёт снаружи · ' : car.owner === 'client' && spec.client ? 'машина клиента ' + h(spec.client) + ', стоит у нас · ' : car.owner === 'player' ? 'своя машина, стоит у нас · ' : '';
    MOD.show(`<div class="intwrap"><div class="inthead"><b>🔍 Салон: ${h(C.name(car))}</b><span class="mut sm">${who}время в игре стоит</span><span style="flex:1"></span><span id="intKz" class="row sm" style="display:none;gap:6px;align-items:center"></span><button class="btn pri" id="intDone">Закончить осмотр</button></div><iframe id="intFrame" src="interior/index.html?embed=1&v=70a" title="Осмотр салона"></iframe></div>`, 'intbox', 'interior');
    const fr = document.getElementById('intFrame'); let ready = false;
    const send = () => { try { fr.contentWindow.postMessage({ type: 'ww-car', spec }, '*'); } catch (e) {} };
    fr.addEventListener('load', () => { send(); setTimeout(send, 300); });
    const finish = res => {
      window.removeEventListener('message', onMsg); if (WW.QZ) WW.QZ.car = null; const found = V5.apply(car, l, res || {}); MOD.hide();
      G().note('Осмотр салона ' + C.short(car) + ': ' + (found.length ? 'нашли — ' + found.join(', ') + '.' : 'явных улик не нашли.') + (l && V5.lies(l).length ? ' Продавец пойман на лжи: ' + V5.lies(l).map(x => x[0]).join(', ') + '.' : ''), found.length ? 'info' : 'good', l ? ['lst', l.id] : ['car', car.id]);
      UI().render(true);
    };
    const onMsg = e => { const d = e.data; if (!d || typeof d !== 'object') return; if (d.type === 'ww-ready') { ready = true; send(); V5.hl(V5.hlId, true, V5.hlScroll); } if (d.type === 'ww-done') finish(d); if (d.type === 'ww-ev') V5.ev(d); if (d.type === 'ww-hlrect') V5.hlRect = d.r || null; if (d.type === 'ww-kaleido' && WW.QZ) { WW.QZ.car = { on: !!d.on, vol: +d.vol || 0 }; V5.kzBar(); } };
    window.addEventListener('message', onMsg);
    document.getElementById('intDone').onclick = () => { try { fr.contentWindow.postMessage({ type: 'ww-finish' }, '*'); } catch (e) {} setTimeout(() => { if (WW.MOD.key === 'interior') finish({}); }, 600); };
  };
  // v6.8: настроился в машине на 107.9 — звонок в «Калейдоскоп» прямо из салона
  V5.kzBar = function (msg) {
    const el = document.getElementById('intKz'), Q = WW.QZ; if (!el || !Q) return;
    if (!Q.car || !Q.car.on) { el.style.display = 'none'; el.innerHTML = ''; return; }
    el.style.display = 'flex';
    if (!el.dataset.on) { el.dataset.on = 1; el.innerHTML = `<span>📞 107.9</span><input id="intKzIn" type="text" name="kz-${Date.now()}" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" maxlength="40" placeholder="Группа" style="width:130px"><button class="btn sm" id="intKzGo">Позвонить — $5</button><span id="intKzMsg" class="mut"></span>`;
      const go = () => { const i = document.getElementById('intKzIn'), v = i ? i.value : ''; if (!v.trim()) return; const r = Q.call(v);
        const t = r.r === 'off' ? 'Сейчас пауза между песнями.' : r.r === 'money' ? 'Не хватает даже на звонок.' : r.r === 'again' ? 'Это она, но её ты уже угадал.' : r.r === 'no' ? '«' + v + '» — мимо, −$5.' : r.r === 'yes' ? 'В точку! +$200.' : '';
        if (r.r === 'yes') Q.jingle(true); else if (r.r === 'no') WW.A.play('bad'); V5.kzBar(t); if (i && r.r !== 'no') i.value = ''; };
      document.getElementById('intKzGo').onclick = go; document.getElementById('intKzIn').onkeydown = e => { e.stopPropagation(); if (e.key === 'Enter') go(); };
    }
    if (msg != null) { const m = document.getElementById('intKzMsg'); if (m) m.textContent = msg; }
  };
  UI().act.v5int = d => V5.openInterior(+d.car, d.id ? +d.id : null);

  // сотрудник приехал на место встречи — предлагаем осмотреть салон самому
  V5.watch = function () {
    const S = WW.S; if (!S || !WW.started || WW.MOD.open || S.phase !== 'day' || !CT.trips) return;
    for (const t of CT.trips()) {
      if (t.state !== 'there' || t.lst == null) continue; const tr = (S.trips || []).find(x => x.lst === t.lst && x.p === t.p); if (!tr || tr.asked) continue; tr.asked = true;
      const l = M.lst(t.lst), p = WW.P.byId(t.p); if (!l || l.intDone) continue; const car = S.cars[l.car];
      WW.MOD.show(`<h2>📍 ${h(p ? p.name : 'Сотрудник')} на месте</h2><p>${h(C.name(car))} стоит ${h(CT.meetText(l))}. ${h(l.name)} протягивает ключи: «Смотрите, не жалко».</p><p class="sm mut">Можно сесть в салон самому — щупать, крутить, читать бумаги, ловить продавца на вранье. Или пусть ${h(p ? p.name.split(' ')[0] : 'сотрудник')} посмотрит сам — по навыку диагностики.</p>
        <div class="row" style="margin-top:10px">${btn('🔍 Сесть в салон', 'v5int', { car: car.id, id: l.id }, 'pri')}${btn('Пусть смотрит сам', 'v5skip', {})}</div>`, '', 'sub');
      return;
    }
  };
  UI().act.v5skip = () => WW.MOD.hide();
  setInterval(() => { try { V5.watch(); } catch (e) { console.error(e); } }, 400);

  // ---------- карточка объявления: для карты города и рынка ----------
  V5.lstPanel = function (l, compact) {
    const S = WW.S, car = S.cars[l.car], v = C.valueRange(car, l.cur || l.ask), lv = M.levers(l), trip = S.trips.find(t => t.lst === l.id), rd = M.read(l), lies = V5.lies(l);
    const there = trip && CT.trips().find(t => t.lst === l.id && t.state === 'there');
    let s = `<div class="card lst" style="${l.barn ? 'border-color:var(--acc)' : ''}"><div><canvas data-th="${car.id}" width="300" height="148"></canvas><div class="sm mut" style="margin-top:3px">${l.days} дн. осталось</div></div><div>
      <div class="row"><b style="font-size:14px">${h(C.name(car))}</b>${l.barn ? '<span class="pill y">наводка на сарай</span>' : ''}<span class="mut sm">${h(car.colorName)} · ${car.miles.toLocaleString('en-US')} миль${car.known.rollback ? ' <span class="bad">скручен</span>' : ''}</span>${l.runs ? '' : '<span class="pill r">не на ходу</span>'}${car.title !== 'clean' ? `<span class="pill r">${D.titles[car.title].n}</span>` : ''}</div>
      <div class="quote sm" style="margin:4px 0">${h(l.text)} <span class="mut">— ${h(l.name)}</span></div>
      <div class="sm">📍 Встреча: <b>${h(CT.meetText(l))}</b> · ${l.dist} мин езды</div>
      <div class="row"><span>Просит <b>${$m(l.ask)}</b>${l.cur < l.ask ? ` → уступил до <b class="good">${$m(l.cur)}</b>` : ''}</span><span${tip('Оценка по тому, что известно. Чем больше тумана — тем шире вилка.\nИзвестно о машине: ' + Math.round(C.known(car) * 100) + '%')}>наша оценка: <b>${$m(v[0])} – ${$m(v[1])}</b></span></div>
      <div class="row" style="margin-top:5px">${btn('📞 Позвонить', 'v5call', { id: l.id }, 'sm', V5.canCall(l) ? null : 'Сегодня уже звонил — перезвони завтра')}
        ${l.insp ? '<span class="pill g"' + tip('Сделано: ' + ((l.done || []).map(k => (D.tests[k] || { n: k }).n).join(', ') || 'осмотр') + (l.refused && l.refused.length ? '\nОтказался: ' + l.refused.map(k => D.tests[k].n).join(', ') : '') + (l.told && l.told.length ? '\n' + l.told.join('\n') : '')) + '>осмотрена</span>' : there ? btn('🔍 Сесть в салон', 'v5int', { car: car.id, id: l.id }, 'sm pri') : trip ? `<span class="pill y">осмотр, вернётся к ${U.time(trip.until)}</span>` : `<select id="who_${l.id}">${S.pawns.filter(p => p.state === 'work').map(p => `<option value="${p.id}">${h(p.name.split(' ')[0])} (диагн. ${p.skills.diag})</option>`).join('')}</select><select id="kit_${l.id}"${tip('Налегке: глаза, толщиномер, салон и тест-драйв, если на ходу. С набором: ещё мотор-тестер, компрессия, электрика, топливо и охлаждение, но пока он в выезде, этих тестов в мастерской нет. Каждая проверка съедает терпение продавца, а кто-то вообще не даст что-то проверять.')}><option value="0">налегке</option><option value="1">с набором из мастерской</option></select>${btn('Поехать на встречу ~' + (35 + l.dist * 2) + ' мин', 'inspect', { id: l.id }, 'sm')}`}
        ${car.known.vin ? '<span class="pill g">VIN проверен</span>' : btn('Отчёт по VIN ' + $m(15 * G().px()), 'vin', { id: l.id }, 'sm')}${btn('Карточка', 'go', { k: 'car', id: car.id }, 'sm')}</div>`;
    if (l.calls && l.calls.length) s += `<details class="sm" style="margin-top:4px"><summary>☎ Разговоры: ${l.calls.length}</summary>${l.calls.map(c => `<div style="margin:3px 0"><span class="mut">${h((V5.QS.find(x => x[0] === c.q) || [0, c.q])[1])}</span> — «${h(c.a)}»${c.tell ? ' <i class="mut">' + h(c.tell) + '</i>' : ''}</div>`).join('')}</details>`;
    if (lies.length) s += `<div class="sm bad" style="margin-top:4px">🤥 Пойман на лжи: ${lies.map(x => h(x[1])).join('; ')}.</div>`;
    if (l.minKnown) s += `<div class="sm acc">Свой минимум он назвал сам: ${$m(l.minKnown)}.</div>`;
    s += lv.length ? `<div class="sm" style="margin-top:4px">Рычаги торга: ${lv.map(x => `<span class="pill y">${h(x.t)} ≈ ${$m(x.v)}</span>`).join(' ')}</div>` : (l.insp ? '<div class="sm mut" style="margin-top:4px">Явных дефектов не нашли — торговаться нечем.</div>' : '');
    s += `<div class="row" style="margin-top:6px"><input type="number" id="off_${l.id}" value="${Math.round(l.cur * .85 / 25) * 25}" step="25">${btn('Предложить', 'offer', { id: l.id })}${btn('Купить за ' + $m(l.final || l.cur), 'buy', { id: l.id }, 'pri')}<span class="sm mut"${tip('Навык «Торговля» (' + rd.trade + ') показывает температуру продавца и сужает оценку его минимума.')}>терпения на ${Math.max(0, l.rounds)} ${U.plural(l.rounds, 'раунд', 'раунда', 'раундов')} · минимум ≈ ${$m(rd.lo)}–${$m(rd.hi)}</span></div>
      ${l.said.length ? `<div class="sm acc" style="margin-top:3px">${h(l.said[l.said.length - 1])}</div>` : ''}</div></div>`;
    return s;
  };
  // осмотр салона своей машины — из карточки
  // в салон можно сесть в любую машину, что стоит у нас: свои проекты, витрина и машины клиентов
  V5.atShop = car => !!(car && car.lot && !car.away && !car.mv && (car.owner === 'player' || car.owner === 'client'));
  V5.carButton = (car, cls) => V5.atShop(car) ? btn('🔍 Сесть в салон', 'v5int', { car: car.id }, cls || 'sm') : '';
  {
    const VW = UI().views, _car = VW.car, _ord = VW.order;
    // кнопка — в шапке карточки машины и наряда, рядом с «Показать на карте» / названием
    if (_car) VW.car = function (id) { const S = WW.S, car = S.cars[id]; let s = _car.apply(this, arguments); if (!car || !V5.atShop(car)) return s; return s.replace('</div>', ' <span style="flex:1"></span>' + V5.carButton(car, 'sm pri') + '</div>'); };
    if (_ord) VW.order = function (id) { const S = WW.S, o = S.orders[id]; let s = _ord.apply(this, arguments); const car = o && S.cars[o.car]; if (!car || !V5.atShop(car)) return s; const k = s.indexOf('Показать на карте'); if (k < 0) return s; const e = s.indexOf('</button>', k) + 9; return s.slice(0, e) + V5.carButton(car) + s.slice(e); };
  }
})(globalThis.WW);
