// WRENCHWORLD v6.4 — «Калейдоскоп WRNC»: ведущий рассказывает о песне своими словами (без текста и мелодии песни),
// а ты звонишь в эфир ($5 за звонок) и называешь ГРУППУ. Угадал — +$100. Все 20 — трофей «Меломан»: детали на 10% дешевле.
// Позывной заставки — собственная 8-битная мелодия игры.
(function (WW) {
  'use strict';
  const U = WW.U, G = WW.G, E = WW.E, V6 = WW.V6;
  const Q = WW.QZ = {};
  Q.SONGS = [
    { a: ['кино', 'kino'], h: 'Ленинград, 1988. Тихая песня-колыбельная для засыпающего города, в котором кто-то всё равно не спит. Лидер группы потом стал иконой целого поколения.', e: 'Leningrad, 1988. A quiet lullaby for a city falling asleep while someone stays awake. The band leader later became the icon of a whole generation.' },
    { a: ['rolling stones', 'stones'], h: 'Лондон, 1966. Ситар, тяжёлое настроение: герою хочется, чтобы всё вокруг стало одного тёмного цвета.', e: 'London, 1966. A sitar and a heavy mood: the hero wants everything around him to turn one dark colour.' },
    { a: ['smiths'], h: 'Манчестер, 1986. Мрачно-романтичная песня о ночной поездке вдвоём, где даже столкновение с двухэтажным автобусом звучит как признание в любви.', e: 'Manchester, 1986. A dark romantic song about a night drive for two, where even a crash with a double-decker bus sounds like a declaration of love.' },
    { a: ['cars'], h: 'Бостон, новая волна, 1984. Тихая баллада: кто-то спрашивает, кто же сегодня отвезёт тебя домой. Клип снимал актёр Тимоти Хаттон.', e: 'Boston new wave, 1984. A quiet ballad asking who is going to take you home tonight. The video was directed by actor Timothy Hutton.' },
    { a: ['queen'], h: 'Британцы, 1975. Шесть минут: баллада, опера и хард-рок в одной песне. Продюсеры говорили, что по радио такое не поставят.', e: 'British, 1975. Six minutes: a ballad, an opera and hard rock in one song. Producers said radio would never play it.' },
    { a: ['beatles'], h: 'Ливерпуль, 1965. Одна гитара и струнный квартет. Мелодия приснилась автору, и он долго думал, что где-то её украл.', e: 'Liverpool, 1965. One guitar and a string quartet. The tune came to the writer in a dream and he long thought he had stolen it.' },
    { a: ['nirvana'], h: 'Сиэтл, 1991. Название взяли из надписи про дезодорант, а песня стала гимном поколения в клетчатых рубашках.', e: 'Seattle, 1991. The title came from a scribble about a deodorant, and the song became the anthem of the flannel generation.' },
    { a: ['led zeppelin', 'zeppelin'], h: 'Британский хард-рок, 1971. Восемь минут: от тихой гитары и флейт до соло. В гитарных магазинах её запрещали играть покупателям.', e: 'British hard rock, 1971. Eight minutes from a quiet guitar and recorders to a solo. Guitar shops banned customers from playing it.' },
    { a: ['eagles'], h: 'Лос-Анджелес, 1976. История про отель, откуда невозможно уехать, и длинное двойное гитарное соло в конце.', e: 'Los Angeles, 1976. A story about a hotel you can never leave, with a long twin-guitar solo at the end.' },
    { a: ['pink floyd', 'floyd'], h: 'Британцы, 1979. Школьный хор поёт против учителей — часть большой рок-оперы про стену.', e: 'British, 1979. A school choir sings against the teachers — part of a big rock opera about a wall.' },
    { a: ['acdc', 'ac dc'], h: 'Австралийцы, 1979. Песня про бесконечные гастроли по дорогам; вокалист вскоре погиб.', e: 'Australians, 1979. A song about endless touring on the road; the singer died soon after.' },
    { a: ['guns n roses', 'guns and roses', 'guns n\' roses', 'gnr'], h: 'Лос-Анджелес, 1987. Гитарный рифф начинался как разминка для пальцев, а стал самым узнаваемым в десятилетии.', e: 'Los Angeles, 1987. The guitar riff started as a finger warm-up and became the most recognisable of the decade.' },
    { a: ['metallica'], h: 'Калифорнийский метал, 1991. Страшная колыбельная о ночных кошмарах с «чёрного альбома».', e: 'California metal, 1991. A scary lullaby about nightmares from the "black album".' },
    { a: ['dire straits'], h: 'Британцы, 1985. Грузчик из магазина бытовой техники смотрит музыкальное ТВ и завидует рок-звёздам. Один из первых компьютерных клипов.', e: 'British, 1985. A guy hauling appliances watches music TV and envies rock stars. One of the first computer-animated videos.' },
    { a: ['a-ha', 'aha', 'a ha'], h: 'Норвежцы, 1985. Клип, где девушку затягивает в карандашный комикс, а вокалист берёт очень высокую ноту.', e: 'Norwegians, 1985. A video where a girl is pulled into a pencil-drawn comic, and the singer hits a very high note.' },
    { a: ['depeche mode', 'depeche'], h: 'Британский синти-поп, 1990. В клипе король бродит по горам и пляжам со складным стулом.', e: 'British synth-pop, 1990. In the video a king wanders mountains and beaches with a folding chair.' },
    { a: ['police'], h: 'Британское трио, 1983. Звучит как песня о любви, а на деле она о навязчивой слежке.', e: 'A British trio, 1983. It sounds like a love song, but it is really about obsessive watching.' },
    { a: ['u2'], h: 'Дублин, 1987. Бесконечная звенящая гитара и песня о том, что жить нельзя ни с ней, ни без неё.', e: 'Dublin, 1987. An endless ringing guitar and a song about not being able to live with her or without her.' },
    { a: ['scorpions'], h: 'Немцы, 1990. Свист и песня о прогулке по Москве и переменах после падения стены.', e: 'Germans, 1990. Whistling and a song about walking through Moscow and the changes after the wall fell.' },
    { a: ['doors'], h: 'Лос-Анджелес, 1971. Шум дождя, гроза и электроорган — последняя запись с этим вокалистом.', e: 'Los Angeles, 1971. The sound of rain, thunder and an electric organ — the last recording with that singer.' }
  ];
  const E_ = WW.english || (WW.english = {}); for (const s of Q.SONGS) E_[s.h.toLowerCase()] = s.e;
  Q.norm = t => String(t || '').toLowerCase().replace(/&/g, ' and ').replace(/[’'`]/g, '').replace(/\bn\b/g, 'n').replace(/[^a-zа-яё0-9]+/g, ' ').replace(/^the /, '').replace(/ band$/, '').trim();
  const st = () => { const s = WW.S; if (!s.quiz) { const ord = Q.SONGS.map((x, i) => i); for (let i = ord.length - 1; i > 0; i--) { const j = Math.floor(U.r() * (i + 1)); [ord[i], ord[j]] = [ord[j], ord[i]]; } s.quiz = { ord, solved: [], calls: 0, last: -1e9 }; } return s.quiz; };
  Q.cur = () => { const q = st(), i = q.ord.find(k => !q.solved.includes(k)); return i == null ? null : i; };
  Q.call = function (text) {
    const s = WW.S, q = st(), i = Q.cur(); if (i == null) return { r: 'done' };
    if (s.money < 5) return { r: 'money' };
    G.money(-5, 'misc'); q.calls++;
    const t = Q.norm(text), ok = Q.SONGS[i].a.some(a => Q.norm(a) === t || Q.norm(a).replace(/ /g, '') === t.replace(/ /g, ''));
    if (!ok) return { r: 'no' };
    q.solved.push(i); G.money(100, 'misc'); WW.emit('sound', 'cash');
    if (q.solved.length >= Q.SONGS.length && E && E.achievements) E.achievements();
    return { r: 'yes', n: q.solved.length };
  };
  // трофей «Меломан»
  if (E && E.achNames) E.achNames.melo = ['Меломан: угадал все 20 песен «Калейдоскопа»', S => !!(S.quiz && S.quiz.solved.length >= 20)];
  if (V6 && V6.BUFF) V6.BUFF.melo = ['parts', .9, 'детали на 10% дешевле'];
  // ведущий объявляет загадку раз в пару часов
  const baseStep = G.step; G.step = function () {
    const r = baseStep.apply(this, arguments), s = WW.S;
    if (s && s.phase === 'day' && WW.TR) { const q = st(), t = WW.TR.abs(); if (t - q.last > 150 && s.min > 480) { q.last = t; const i = Q.cur(); if (i != null) { G.radio('🎵 Калейдоскоп WRNC: назови группу! ' + Q.SONGS[i].h + ' Звони в эфир: $5 за звонок, $100 за верный ответ.'); if (Q.jingle) Q.jingle(); } } }
    return r;
  };
  // собственная заставка: короткое 8-битное арпеджио (не мелодия чужой песни)
  Q.jingle = function (win) {
    const A = WW.A; if (!A || !A.on || !A.ctx) return; const c = A.ctx(); if (!c) return; const out = A.master ? A.master() : c.destination; let t = c.currentTime + .05;
    const notes = win ? [523, 659, 784, 1047, 784, 1047] : [392, 523, 659, 523, 587, 784];
    for (const f of notes) { const o = c.createOscillator(), g = c.createGain(); o.type = 'square'; o.frequency.value = f; g.gain.setValueAtTime(.05, t); g.gain.exponentialRampToValueAtTime(.001, t + .12); o.connect(g); g.connect(out); o.start(t); o.stop(t + .13); t += .11; }
  };
  // ---------- интерфейс ----------
  const UI = WW.UI, MOD = WW.MOD; if (!UI || !MOD || typeof document === 'undefined') return;
  const A = UI.act, h = U.esc;
  function show(msg, cls) {
    const q = st(), i = Q.cur();
    let s = `<button class="btn sm mclose" data-a="qzClose">✕</button><h2>📞 Калейдоскоп WRNC 98.7</h2><p class="sm mut">Правила: ведущий рассказывает о песне. Назови <b>группу</b>, которая её исполняет, по-английски (или как она пишется, например «Кино»). Регистр и артикль «The» не важны. Звонок в эфир — $5, верный ответ — +$100. Угадаешь все 20 — трофей «Меломан»: детали на 10% дешевле.</p>`;
    s += `<div class="row sm"><span>Угадано: <b>${q.solved.length}/${Q.SONGS.length}</b></span><span class="mut">звонков: ${q.calls}</span></div>`;
    if (i == null) s += '<p class="good">Все песни угаданы. Ведущий передаёт привет самому меломанскому автосервису округа!</p>';
    else s += `<div class="quote" style="margin:8px 0">${h(Q.SONGS[i].h)}</div><div class="row"><input id="qzIn" type="text" maxlength="40" placeholder="Группа, например The Rolling Stones" style="flex:1"><button class="btn pri" data-a="qzCall">Позвонить — $5</button></div>`;
    if (msg) s += `<p class="${cls || ''}" style="margin-top:8px">${h(msg)}</p>`;
    MOD.show(s, '', 'sub'); const el = document.getElementById('qzIn'); if (el) { el.focus(); el.onkeydown = e => { if (e.key === 'Enter') A.qzCall(); }; }
  }
  A.qzOpen = () => show();
  A.qzClose = () => MOD.hide();
  A.qzCall = () => {
    const el = document.getElementById('qzIn'), v = el ? el.value : ''; if (!v.trim()) return;
    const r = Q.call(v);
    if (r.r === 'money') return show('Не хватает даже на звонок.', 'bad');
    if (r.r === 'no') { WW.A.play('bad'); return show('«' + v + '» — нет, не угадал. Пять долларов ушли в фонд радиостанции.', 'bad'); }
    if (r.r === 'yes') { Q.jingle(true); return show('В точку! +$100. ' + (r.n >= Q.SONGS.length ? 'Это была последняя — ты Меломан!' : 'Следующая загадка уже в эфире.'), 'good'); }
  };
  // кнопка на полосе радио
  const add = () => { const strip = document.getElementById('radio'); if (!strip || document.getElementById('qzBtn')) return; const b = document.createElement('button'); b.id = 'qzBtn'; b.className = 'rdbtn'; b.dataset.a = 'qzOpen'; b.textContent = '📞 Калейдоскоп'; b.dataset.tip = 'Звонок в эфир: угадай группу по рассказу ведущего'; strip.appendChild(b); };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', add); else add(); setTimeout(add, 1500);
})(globalThis.WW);
