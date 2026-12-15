(function (WW) {
  const D = WW.D, G = WW.G, N = WW.N, R = WW.R, UI = WW.UI, MOD = WW.MOD, T = WW.TUT;
  if (!T) return;
  const q = s => document.querySelector(s);
  const S = () => WW.S;
  const qf = k => !!(S().qf && S().qf[k]);
  const mine = () => Object.values(S().cars).filter(c => c.owner === 'player' && c.lot);
  const donor = () => mine().find(c => !c.courier && !c.order) || mine().find(c => !c.courier) || mine()[0] || null;
  const practice = (type, t) => ({ t, play: type, prep: () => { if (S().qf) delete S().qf['mg_' + type]; }, free: () => MOD.open && (type === 'talk' ? !!q('#modalBox [data-a="bClose"]') : MOD.key === 'mg'), done: () => qf('mg_' + type) && !MOD.open });
  T.play = type => {
    if (MOD.open) return;
    if (type === 'talk') return UI.budgetPractice();
    const c = donor() || Object.values(S().cars)[0]; if (c) WW.emit('minigame', { type, practice: { car: c } });
  };
  const strip = () => {
    const t = S().tutor; if (t && t.strip && S().cars[t.strip]) return S().cars[t.strip];
    const cand = mine().filter(c => !c.courier && !c.order && !c.sale && c.model === 'n240');
    const pool = cand.filter(c => c.title === 'salvage'); const c = (pool.length ? pool : cand).sort((a, b) => WW.C.value(a, 't') - WW.C.value(b, 't'))[0] || null;
    if (c && t) t.strip = c.id; return c;
  };
  const stripGone = () => { const t = S().tutor, c = t && t.strip && S().cars[t.strip]; return !!(t && t.strip) && (!c || c.owner !== 'player' || !!c.sold); };
  const stripOrd = () => { const c = strip(); return c && c.order ? S().orders[c.order] : null; };
  // Попс помогает: всё, что поставили на снятие, снято сразу (иначе разборка — это полдня игрового времени)
  const tearNow = () => {
    const o = stripOrd(); if (!o) return; const p = S().pawns[0];
    if (WW.P && WW.P.rethink) WW.P.rethink((pw, tk) => tk.o === o.id);
    for (const j of o.jobs.slice()) if (j.status !== 'done' && j.status !== 'declined' && j.status !== 'prop' && S().orders[o.id]) { try { WW.O.finishJob(o, j, p); } catch (e) { console.error(e); } }
    if (S().orders[o.id]) WW.O.setWorkStage(o); if (S().orders[o.id]) WW.O.closeOwn(o);
  };
  const v=key=>UI.view?.p===key,cli=()=>Object.values(S().orders).find(o=>o.tutor);
  const local=t=>t.split('|')[['ru','en','es','uk'].indexOf(WW.I18n?.language)]||t.split('|')[0];
  const step=(text,el,done,prep)=>({t:text,el,done,prep});
  const nav=(key,text)=>step(text,'#nav_'+key,()=>v(key));
  const act=(text,a,prep)=>step(text,'[data-a="'+a+'"]',()=>S().tutor.clicked===S().tutor.i,prep);
  const view=(key,id)=>()=>{UI.setSpeed(0);UI.open(key,id?.())};
  const fresh=()=>{UI.close();UI.setSpeed(0)};
  const shift=()=>q('[data-c="shift"]:not([data-id="'+S().pawns[0].id+'"])');
  const begin=()=>{
    fresh();if(cli())return;
    const o=WW.O.arrive({type:'client',min:S().min,arch:'retiree',model:'caprio',fault:{node:'pads',sym:'brake_bad'}});
    if(o){o.tutor=1;o.client.temper='normal';o.client.read=true;o.client.know=1}
  };
  const course=[
    step('Начни смену. Нажми ▶|Start the shift. Press ▶|Inicia el turno. Pulsa ▶|Почни зміну. Натисни ▶','#tSpeed [data-v="1"]',()=>UI.speed===1,fresh),
    step('Поставь на паузу|Pause the game|Pausa el juego|Зупини час','#tSpeed [data-v="0"]',()=>!UI.speed),
    step('Покажи зоны мастерской|Show shop zones|Muestra las zonas|Покажи зони','#ovl [data-k="zones"]',()=>R.overlay==='zones'),
    step('Проверь выезд с парковок|Check parking access|Revisa las salidas|Перевір виїзди','#ovl [data-k="roads"]',()=>R.overlay==='roads'),
    step('Ускорь время до ×8. Ждём клиента|Press ×8 and wait for the customer|Pulsa ×8 y espera al cliente|Натисни ×8 і дочекайся клієнта','#tSpeed [data-v="8"]',()=>MOD.key==='due',()=>{R.overlay=null;UI.ovl();begin()}),
    step('Назови обычный срок|Choose the normal deadline|Elige el plazo normal|Обери звичайний строк','[data-a="duePick"][data-k="norm"]',()=>!!cli()?.due),
    nav('orders','Открой наряды|Open work orders|Abre las órdenes|Відкрий замовлення'),
    step('Открой наряд клиента|Open the customer’s order|Abre la orden del cliente|Відкрий замовлення клієнта',()=>q('.kc[data-id="'+cli()?.id+'"]'),()=>v('order')),
    step('Нажми ×16 до конца диагностики|Press ×16 to finish diagnosis|Pulsa ×16 para el diagnóstico|Натисни ×16 до кінця діагностики','#tSpeed [data-v="16"]',()=>!!cli()?.decide),
    act('Покажи машину сверху|Select top view|Elige vista superior|Обери вигляд згори','bpView',view('order',()=>cli().id)),
    act('Переключи слой схемы|Toggle a diagram layer|Cambia una capa|Перемкни шар схеми','bpLayer'),
    act('Предложи ремонт по диагнозу|Suggest repairs|Propón reparaciones|Запропонуй ремонт','suggest'),
    step('Включи срочную доставку|Enable express delivery|Activa la entrega urgente|Увімкни термінову доставку','[data-c="ofast"]',()=>cli()?.fast),
    step('Теперь выбери самовывоз|Now choose parts pickup|Ahora elige ir por repuestos|Тепер обери самовивіз','[data-a="orderPickup"]',()=>cli()?.pickupDriver!=null),
    act('Отправь смету клиенту|Send the estimate|Envía el presupuesto|Надішли кошторис','send'),
    step('Нажми ×16 и дождись деталей|Press ×16 until parts arrive|Pulsa ×16 hasta recibir repuestos|Натисни ×16 і дочекайся запчастин','#tSpeed [data-v="16"]',()=>!cli()||cli().jobs.some(j=>j.status==="ready"||j.status==="doing"||j.status==="done"),fresh),
    nav('people','Открой персонал|Open staff|Abre Personal|Відкрий персонал'),
    act('Найми сотрудника|Hire a worker|Contrata a alguien|Найми працівника','hire'),
    step('Поставь новичку ночную смену|Choose a night shift|Elige turno nocturno|Обери нічну зміну',shift,()=>S().pawns.some(p=>!p.owner&&WW.TM.span(p)[1]>1140)),
    act('Измени приоритет сервиса|Change service priority|Cambia la prioridad de servicio|Зміни пріоритет сервісу','pri'),
    nav('build','Открой стройку|Open construction|Abre Construcción|Відкрий будівництво'),
    step('Купи соседний участок|Buy a neighboring lot|Compra el terreno vecino|Купи сусідню ділянку','[data-a="buyPlot"]',()=>S().map.plots.own.length>1,()=>{S().money=Math.max(20000,S().money);UI.render(true)}),
    step('Выбери контейнер для металла|Select a scrap bin|Selecciona el contenedor de metal|Обери бак для металу','.bcard[data-t="bin_metal"]',()=>R.build?.t==='bin_metal'),
    {t:'Поставь его во дворе|Place it in the yard|Colócalo en el patio|Постав його у дворі',map:1,done:()=>N.has('bin_metal')},
    step('Заверши стройку|Exit build mode|Sal de construcción|Заверши будівництво','#buildBar [data-a="buildOff"]',()=>!R.build),
    nav('cars','Открой свои машины|Open your cars|Abre tus autos|Відкрий свої авто'),
    step('Выбери донора для разборки|Select the donor car|Elige un auto donante|Обери донора',()=>q('.lst[data-a="go"][data-id="'+strip()?.id+'"]'),()=>v('car')&&UI.view.id===strip()?.id),
    act('Создай свой наряд|Create a work order|Crea una orden|Створи замовлення','ownOrder'),
    act('Разбери донора на детали|Strip the donor|Desarma el auto|Розбери донора','strip'),
    act('Передай работы механикам|Assign the jobs|Asigna los trabajos|Передай роботи механікам','send'),
    act('Выставь остов на продажу|List the shell for sale|Publica la carrocería|Вистав кузов на продаж','list',()=>{tearNow();UI.open('car',strip().id)}),
    nav('stock','Открой склад|Open inventory|Abre el almacén|Відкрий склад'),
    act('Оцени снятые детали|Appraise the parts|Valora los repuestos|Оціни деталі','stockAppr'),
    practice('rust','Зачисти ржавчину|Remove rust|Quita el óxido|Зачисть іржу'),
    practice('dent','Выправь вмятину|Straighten a dent|Saca la abolladura|Вирівняй вм’ятину'),
    practice('paint','Покрась панель|Paint a panel|Pinta un panel|Пофарбуй панель'),
    practice('elec','Очисти контакты|Clean the contacts|Limpia los contactos|Очисть контакти'),
    practice('torque','Затяни колесо|Tighten the wheel|Aprieta la rueda|Затягни колесо'),
    practice('bleed','Прокачай тормоза|Bleed the brakes|Purga los frenos|Прокачай гальма'),
    practice('talk','Согласуй повышение сметы|Negotiate a higher estimate|Negocia el presupuesto|Узгодь кошторис'),
    nav('market','Открой рынок машин|Browse the car market|Abre el mercado|Відкрий ринок'),
    nav('city','Открой город|Open the city map|Abre la ciudad|Відкрий місто'),
    step('Нажми на здание банка|Click the bank|Pulsa el banco|Натисни на банк',()=>q('#panel canvas'),()=>UI.sub.poi==='bank'),
    nav('fin','Открой финансы|Open finances|Abre Finanzas|Відкрий фінанси'),
    act('Внеси платёж по кредиту|Make a loan payment|Paga una cuota|Сплати внесок','payLoan'),
    nav('race','Проверь календарь гонок|Check the race calendar|Consulta las carreras|Перевір перегони'),
    nav('goals','Открой цели|Open goals|Abre objetivos|Відкрий цілі'),
    step('Нажми на новость|Click the news ticker|Pulsa la noticia|Натисни на новину','#radioText',()=>!!q('.fax'),fresh),
    act('Закрой факс|Close the fax|Cierra el fax|Закрий факс','faxClose'),
    step('Открой радиовикторину|Open the radio quiz|Abre el concurso|Відкрий вікторину','#qzBtn',()=>!!q('[data-a="qzClose"]')),
    act('Закрой радио|Close the radio|Cierra la radio|Закрий радіо','qzClose'),
    {t:'Последняя смена. Заправку сносят, мы закрываемся. Вот твои $5,000. Ищи новое место!|Last shift. They’re tearing down the station. Here’s your $5,000. Find a new place!|Último turno. Van a demoler la gasolinera. Toma tus $5,000 y busca otro local.|Остання зміна. Заправку зносять. Ось твої $5,000. Шукай нове місце!',next:1,fin:1,prep:fresh}
  ];
  course.find(st=>st.el==='[data-a="pri"]').el='[data-a="pri"][data-k="clean"]';
  course.find(st=>st.el==='[data-a="bpView"]').el='[data-a="bpView"][data-v="top"]';
  for(const st of course){const t=st.t;Object.defineProperty(st,'t',{get:()=>local(t)})}
  if(typeof document!=='undefined'&&document.addEventListener)document.addEventListener('click',ev=>{
    if(S()?.scn!=='tutor94'||!S().tutor)return;
    const st=T.cur(),e=st&&T.target(st);if(e?.contains(ev.target)&&!e.disabled)S().tutor.clicked=S().tutor.i
  },true);
  T.migrate=()=>{const t=S()?.tutor;if(S()?.scn==='tutor94'&&t&&t.v!==6131){t.i=0;t.v=6131;t.prep=0}};
  const old=T.steps;Object.defineProperty(T,'steps',{get:()=>S()?.scn==='tutor94'?course:old});
  T.STEPS94=course;
  D.scenarios = Object.assign({ tutor94: { n: 'Route 12 · Обучение', d: 'Route 12 · 1994 · +$5,000', tutor: 2, site: 'pops', year: 1994, money: (D.scenarios.build94 || {}).money, loan: (D.scenarios.build94 || {}).loan } }, D.scenarios);
  if (D.scenarios.tutor) { D.scenarios.tutor.n = '«Школа Попса» на старой заправке'; D.scenarios.tutor.d = 'Старое обучение: заправка, 1988 год.'; }
  const baseNew = G.newGame; G.newGame = function (scn, seed, site) {
    if (scn !== 'tutor94') return baseNew.apply(this, arguments);
    const s = baseNew('build94', seed, 'pops'); s.scn = 'tutor94';s.training613=Date.now()+'-'+Math.random();
    // чистый старт: первый клиент — тот, на котором учимся; чужие наряды, очередь на улице и случайные события убираем
    for (const id in s.orders) { const od = s.orders[id]; if (od.type === 'own') continue; const c = s.cars[od.car]; if (c) { if (c.slot && s.slotCar[c.slot] === c.id) delete s.slotCar[c.slot]; delete s.cars[c.id]; } delete s.orders[id]; }
    s.money=15000;s.arrivals=[];s.co="Route 12";s.street = []; s.vq = []; s.leave = []; s.visitors = []; s.evq = []; s.tutor = { i: 0, v: 6131 }; s.set.tut = false; s.set.due = 'ask'; s.set.mg = true; return s;
  };
})(globalThis.WW);
