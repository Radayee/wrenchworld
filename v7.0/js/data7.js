// WRENCHWORLD v7.0 — десять новых машин. Рисуются новым рисовальщиком (cars7.js), салоны — в interior/.
(function (WW) {
  const D = WW.D;
  const M = (id, make, name, y, body, o) => Object.assign({ id, make, name, y, body, layout: 'FR', curve: 'mass', pm: 1, share: 1, rust: 1, L: 4.6, W: 1.75, sig: [], tags: [] }, o);
  [
    M('chequer', 'Chequer', 'Marathon', [1961, 1982], 'sedan', { eng: 'I6 4.1', hp: 110, wt: 3800, new88: 16000, curve: 'util', pm: .9, share: 1.2, L: 5.1, W: 1.94, rust: 1.1,
      sig: [{ n: 'frame', w: 3, t: 'ржавчина рамы и порогов после такси' }, { n: 'gearbox', w: 2, t: 'автомат после миллиона миль такси' }], tags: ['такси', 'вечная'], role: 'бывшее такси, бронебойный кузов' }),
    M('chaser', 'Monarch', 'Chaser', [1968, 1970], 'coupe', { eng: 'V8 7.2', hp: 375, wt: 3600, new88: 26000, curve: 'cult', pm: 1.6, rare: 1, share: .3, L: 5.28, W: 1.95, rust: 1.2,
      sig: [{ n: 'frame', w: 3, t: 'ржавчина низа задних крыльев и днища' }, { n: 'wiring', w: 2, t: 'вакуумный привод скрытых фар' }], tags: ['масл-кар', 'аукцион', 'дрэг'], role: 'икона масл-каров, дорогая реставрация' }),
    M('vetta', 'Corvan', 'Vetta', [1968, 1982], 'coupe', { eng: 'V8 5.7', hp: 190, wt: 3400, new88: 22000, curve: 'cult', pm: 1.4, share: 1.2, L: 4.7, W: 1.75, rust: .35, ttop: 1, popup: 1,
      sig: [{ n: 'frame', w: 3, t: 'рама гниёт под стеклопластиком' }, { n: 'wiring', w: 2, t: 'вакуумный привод фар и дворников' }], tags: ['спорткар', 'стеклопластик'], role: 'стеклопластиковый спорткар, рама под ним' }),
    M('kombi', 'Volkswerk', 'Kombi', [1968, 1979], 'van', { layout: 'RR', eng: 'оппозит 2.0 возд.', hp: 67, wt: 2800, new88: 9500, curve: 'cult', pm: .9, share: 1.5, L: 4.5, W: 1.72, rust: 1.3,
      sig: [{ n: 'cool', w: 3, t: 'перегрев оппозита под нагрузкой' }, { n: 'frame', w: 3, t: 'гниль порогов и пола под ковриком' }], tags: ['кемпер', 'народный'], role: 'культовый автобус для кемперов и сёрферов' }),
    M('trekker', 'Tomiya', 'Trekker', [1960, 1984], 'suv', { layout: '4x4', doors: 2, eng: 'I6 4.2', hp: 135, wt: 3500, new88: 12000, curve: 'cult', pm: 1.2, share: 1, L: 3.84, W: 1.67, rust: 1.5,
      sig: [{ n: 'frame', w: 3, t: 'ржавчина пола, арок и заднего борта' }, { n: 'transfer', w: 2, t: 'раздатка и шкворни' }], tags: ['4x4', 'внедорожник', 'вечная'], role: 'неубиваемый внедорожник, цена растёт' }),
    M('zcar', 'Nisora', 'Z-Car', [1970, 1978], 'coupe', { eng: 'I6 2.4', hp: 150, wt: 2350, new88: 12000, curve: 'cult', pm: 1.2, share: 1.2, L: 4.14, W: 1.63, rust: 1.4,
      sig: [{ n: 'frame', w: 3, t: 'ржавчина пола и чашек стоек' }, { n: 'fuel', w: 2, t: 'два карбюратора: синхронизация' }], tags: ['JDM', 'спорткар', 'классика'], role: 'доступный японский GT, ржавеет' }),
    M('dmc', 'Dalmore', 'DMC-12', [1981, 1983], 'coupe', { layout: 'RR', eng: 'V6 2.85', hp: 130, wt: 2700, new88: 25000, curve: 'cult', pm: 2.2, rare: 1, share: .2, L: 4.27, W: 1.86, rust: .05,
      sig: [{ n: 'wiring', w: 3, t: 'реле и проводка: сыплется всё' }, { n: 'frame', w: 2, t: 'трескается эпоксидное покрытие рамы' }], tags: ['нержавейка', 'кино'], role: 'нержавейка, двери-крылья и кинобум' }),
    M('sl450', 'Sternberg', '450SL', [1972, 1989], 'roadster', { eng: 'V8 4.5', hp: 190, wt: 3700, new88: 38000, curve: 'cult', pm: 1.9, share: 1, L: 4.6, W: 1.79, rust: .9,
      sig: [{ n: 'fuel', w: 3, t: 'механический впрыск: дозатор и подсос' }, { n: 'head', w: 2, t: 'цепь ГРМ и успокоители' }], tags: ['евро', 'родстер', 'люкс'], role: 'родстер богатых пенсионеров' }),
    M('gwag', 'Trailmark', 'Grand Wagoneer', [1984, 1991], 'suv', { layout: '4x4', eng: 'V8 5.9', hp: 144, wt: 4500, new88: 24000, curve: 'cult', pm: 1.2, share: 1.2, L: 4.75, W: 1.9, rust: 1.3,
      sig: [{ n: 'frame', w: 3, t: 'ржавчина под деревянной плёнкой' }, { n: 'fuel', w: 2, t: 'карбюратор и бензонасос' }], tags: ['4x4', 'люкс', 'деревянный'], role: 'роскошь загородного клуба' }),
    M('elpaso', 'Corvan', 'El Paso', [1978, 1987], 'pickup', { eng: 'V8 5.0', hp: 150, wt: 3200, new88: 11000, curve: 'cult', pm: .9, share: 3, L: 5.1, W: 1.84,
      sig: [{ n: 'frame', w: 2, t: 'ржавчина низа дверей и пола кузова' }, { n: 'gearbox', w: 2, t: 'автомат 200-4R' }], tags: ['пикап', 'лоурайдер'], role: 'наполовину машина, наполовину пикап' })
  ].forEach(m => D.models[m.id] = m);
  // пятидверный Skarv и двухдверный Bronc
  D.models.skarv9.doors = 4; D.models.bronc.doors = 2;
  D.wmi.Chequer = '1CK'; D.wmi.Dalmore = 'SCE';
  D.v7cars = ['chequer', 'chaser', 'vetta', 'kombi', 'trekker', 'zcar', 'dmc', 'sl450', 'gwag', 'elpaso'];
})(globalThis.WW);
