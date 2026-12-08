// WRENCHWORLD v6.4 — станция «Калейдоскоп» 107.9 в радио на стойке: играют 20 песен (твои файлы или синтез кодом из
// audio/kaleidoscope/songs.js), ты звонишь в эфир ($5) и называешь ГРУППУ играющей песни. Угадал — +$100. Все 20 — трофей «Меломан».
// Нет файла — слот-заглушка: заставка станции + пересказ ведущего (поле h ниже, своими словами).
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
  const FREQ = 107.9;
  Q.FREQ = FREQ;
  Q.norm = t => String(t || '').toLowerCase().replace(/&/g, ' and ').replace(/[’'`]/g, '').replace(/\bn\b/g, 'n').replace(/[^a-zа-яё0-9]+/g, ' ').replace(/^the /, '').replace(/ band$/, '').trim();
  const st = () => { const s = WW.S; if (!s.quiz) s.quiz = { solved: [], calls: 0, skip: false }; if (s.quiz.skip == null) s.quiz.skip = false; return s.quiz; };
  Q.info = i => (WW.KALEIDO && WW.KALEIDO[i]) || {};
  // что крутить: все 20 или только неугаданные (чекбокс «не ставить угаданные песни»)
  Q.pool = () => { const q = st(); return Q.SONGS.map((x, i) => i).filter(i => !q.skip || !q.solved.includes(i)); };
  Q.now = null;    // номер играющей сейчас песни или null (пауза между песнями)
  Q.setSkip = v => { st().skip = !!v; };
  Q.pick = function () { const p = Q.pool(); if (!p.length) return null; const c = p.length > 1 ? p.filter(i => i !== Q.prev) : p; return c[Math.floor(U.r() * c.length)]; };
  // звонок в эфир: отгадывается ТА песня, что играет прямо сейчас
  Q.call = function (text) {
    const s = WW.S, q = st(), i = Q.now; if (i == null) return { r: 'off' };
    const t = Q.norm(text), ok = Q.SONGS[i].a.some(a => Q.norm(a) === t || Q.norm(a).replace(/ /g, '') === t.replace(/ /g, ''));
    if (ok && q.solved.includes(i)) return { r: 'again', i };
    if (s.money < 5) return { r: 'money' };
    G.money(-5, 'misc'); q.calls++;
    if (!ok) return { r: 'no' };
    q.solved.push(i); G.money(100, 'misc'); WW.emit('sound', 'cash');
    if (q.solved.length >= Q.SONGS.length && E && E.achievements) E.achievements();
    return { r: 'yes', n: q.solved.length, i };
  };
  // трофей «Меломан»
  if (E && E.achNames) E.achNames.melo = ['Меломан: угадал все 20 песен «Калейдоскопа»', S => !!(S.quiz && S.quiz.solved.length >= 20)];
  if (V6 && V6.BUFF) V6.BUFF.melo = ['parts', .9, 'детали на 10% дешевле'];
  // раз в пару часов ведущий напоминает о станции (без подсказок)
  const baseStep = G.step; G.step = function () {
    const r = baseStep.apply(this, arguments), s = WW.S;
    if (s && s.phase === 'day' && WW.TR) { const q = st(), t = WW.TR.abs(); if (q.last == null) q.last = t; if (t - q.last > 300 && s.min > 480 && q.solved.length < Q.SONGS.length) { q.last = t; G.radio('🎵 Калейдоскоп WRNC на 107.9: угадай группу, звони в эфир! $5 за звонок, $100 за верный ответ.'); } }
    return r;
  };
  // заставка станции: короткое 8-битное арпеджио (собственное, не мелодия чужой песни); dst — куда играть
  Q.jingle = function (win, dst) {
    const A = WW.A; if (!A || !A.on || !A.ctx) return; const c = A.ctx(); if (!c) return; const out = dst || (A.master ? A.master() : c.destination); if (!out) return; let t = c.currentTime + .05;
    const notes = win ? [523, 659, 784, 1047, 784, 1047] : [392, 523, 659, 523, 587, 784];
    for (const f of notes) { const o = c.createOscillator(), g = c.createGain(); o.type = 'square'; o.frequency.value = f; g.gain.setValueAtTime(.05, t); g.gain.exponentialRampToValueAtTime(.001, t + .12); o.connect(g); g.connect(out); o.start(t); o.stop(t + .13); t += .11; }
  };
  // ---------- интерфейс и проигрыватель ----------
  const UI = WW.UI, MOD = WW.MOD; if (!UI || !MOD || typeof document === 'undefined') return;
  const A = UI.act, h = U.esc, RD = () => WW.RADIO;
  Q.listening = () => { const r = RD(); return !!(r && r.playing() && r.st.f === FREQ && WW.A && WW.A.on); };
  // --- плеер: файл из audio/kaleidoscope/ или синтез кодом, иначе заглушка
  const buf = {}; let gain = null, src = null, endAt = 0, gapUntil = 0, busy = false, ph = false, token = 0;
  const now = () => performance.now();
  Q.placeholder = () => Q.now != null && ph;
  function load(i, c) {
    const f = Q.info(i).file; if (!f) return Promise.resolve(null); if (buf[i] !== undefined) return Promise.resolve(buf[i]);
    return fetch('audio/kaleidoscope/' + encodeURIComponent(f)).then(r => { if (!r.ok) throw 0; return r.arrayBuffer(); }).then(b => new Promise((ok, no) => c.decodeAudioData(b, ok, no))).then(x => (buf[i] = x)).catch(() => (buf[i] = null));
  }
  function stopAll() { token++; busy = false; if (src) { try { src.onended = null; src.stop(); } catch (e) { } src = null; } if (gain) { try { gain.disconnect(); } catch (e) { } gain = null; } Q.now = null; ph = false; endAt = 0; }
  function finish() { Q.prev = Q.now; Q.now = null; ph = false; src = null; endAt = 0; busy = false; gapUntil = now() + 2500; if (gain) Q.jingle(false, gain); }
  function next(c) {
    const i = Q.pick(); if (i == null) return; const my = ++token; busy = true; Q.now = i; ph = false;
    if (!gain) { gain = c.createGain(); gain.gain.value = 0; gain.connect(WW.A.master()); }
    const inf = Q.info(i);
    if (typeof inf.synth === 'function') { try { const d = inf.synth(c, gain, c.currentTime + .05); endAt = now() + Math.max(2, +d || 0) * 1000; busy = false; } catch (e) { ph = true; endAt = now() + 20000; busy = false; } return; }
    load(i, c).then(b => {
      if (my !== token) return;
      if (b) { src = c.createBufferSource(); src.buffer = b; src.connect(gain); src.onended = () => { if (my === token) finish(); }; src.start(c.currentTime + .05); busy = false; }
      else { ph = true; Q.jingle(false, gain); endAt = now() + 24000; busy = false; }
    });
  }
  Q.tick = function () {
    const A_ = WW.A, r = RD(); const on = Q.listening();
    if (!on) { if (Q.now != null || gain) stopAll(); return upd(); }
    const c = A_.ctx && A_.ctx(); if (!c || c.state !== 'running' || !A_.master()) return;
    if (Q.now == null && !busy && now() >= gapUntil) next(c);
    if (gain) { const duck = MOD.key === 'interior' ? 0 : 1; gain.gain.setTargetAtTime((.12 + r.st.vol * .88) * duck * .85, c.currentTime, .15); }
    if (endAt && now() >= endAt && !src) finish();
    upd();
  };
  setInterval(Q.tick, 250);
  // --- окно звонка
  function nowHtml() {
    const q = st(), i = Q.now;
    if (!Q.listening()) return `<p class="mut sm">Станция 107.9 не включена. Настрой радио на стойке приёмки на «Калейдоскоп» — и звони.</p><button class="btn" data-a="qzTune">📻 Настроить на 107.9</button>`;
    if (!Q.pool().length) return '<p class="good">Все песни угаданы, а «не ставить угаданные» включено — в эфире тишина. Сними галочку, чтобы слушать их снова.</p>';
    if (i == null) return '<p class="mut sm">Пауза между песнями…</p>';
    let s = `<div class="row"><input id="qzIn" type="text" maxlength="40" placeholder="Группа, например The Rolling Stones" style="flex:1"><button class="btn pri" data-a="qzCall">Позвонить — $5</button></div>`;
    if (q.solved.includes(i)) s += '<p class="mut sm">Эту песню ты уже угадал: награды за повтор нет, а звонок бесплатный.</p>';
    if (ph) s += `<div class="quote" style="margin:8px 0">В папке нет записи этой песни, поэтому ведущий просто рассказывает о ней. ${h(Q.SONGS[i].h)}</div>`;
    return s;
  }
  function upd() {
    const el = document.getElementById('qzNow'); if (!el) return; const key = (Q.listening() ? 1 : 0) + '|' + Q.now + '|' + ph + '|' + Q.pool().length + '|' + (st().solved.includes(Q.now) ? 1 : 0);
    if (el.dataset.k === key) return; const keep = document.getElementById('qzIn'), v = keep ? keep.value : ''; el.dataset.k = key; el.innerHTML = nowHtml();
    const n = document.getElementById('qzIn'); if (n) { n.value = v; n.onkeydown = e => { if (e.key === 'Enter') A.qzCall(); }; }
  }
  function show(msg, cls) {
    const q = st(), names = q.solved.map(i => Q.info(i).band || Q.SONGS[i].a[0]).join(', ');
    let s = `<button class="btn sm mclose" data-a="qzClose">✕</button><h2>📞 Калейдоскоп WRNC 107.9</h2><p class="sm mut">Правила: на станции 107.9 играют песни. Назови <b>группу</b>, которая исполняет песню в эфире, по-английски (или как она пишется, например «Кино»). Регистр и артикль «The» не важны. Звонок в эфир — $5, верный ответ — +$100. Угадаешь все 20 — трофей «Меломан»: детали на 10% дешевле.</p>`;
    s += `<div class="row sm"><span>Угадано: <b>${q.solved.length}/${Q.SONGS.length}</b></span><span class="mut">звонков: ${q.calls}</span></div>`;
    if (names) s += `<p class="sm mut">${h(names)}</p>`;
    s += `<label class="sm" style="display:block;margin:6px 0"><input type="checkbox" id="qzSkip" ${q.skip ? 'checked' : ''}> Не ставить угаданные песни</label>`;
    s += `<div id="qzNow"></div>`;
    if (msg) s += `<p class="${cls || ''}" style="margin-top:8px">${h(msg)}</p>`;
    MOD.show(s, '', 'sub'); const sk = document.getElementById('qzSkip'); if (sk) sk.onchange = () => { Q.setSkip(sk.checked); upd(); };
    upd(); const el = document.getElementById('qzIn'); if (el) el.focus();
  }
  A.qzOpen = () => show();
  A.qzClose = () => MOD.hide();
  A.qzTune = () => { const r = RD(); if (!r) return; if (!r.hasDesk()) return show('Радио стоит на стойке приёмки. Поставь стойку в «Стройке».', 'bad'); WW.A.unlock && WW.A.unlock(); r.tune(FREQ); show(); };
  A.qzCall = () => {
    const el = document.getElementById('qzIn'), v = el ? el.value : ''; if (!v.trim()) return;
    const r = Q.call(v);
    if (r.r === 'off') return show('Сейчас никто не играет: дождись следующей песни.', 'bad');
    if (r.r === 'money') return show('Не хватает даже на звонок.', 'bad');
    if (r.r === 'again') return show('Да, это она, но ты уже угадал эту песню: повторной награды нет.', 'good');
    if (r.r === 'no') { WW.A.play('bad'); return show('«' + v + '» — нет, не угадал. Пять долларов ушли в фонд радиостанции.', 'bad'); }
    if (r.r === 'yes') { Q.jingle(true); return show('В точку! +$100. ' + (r.n >= Q.SONGS.length ? 'Это была последняя — ты Меломан!' : 'Песня доиграет, и пойдёт следующая.'), 'good'); }
  };
  // кнопка на полосе радио
  const add = () => { const strip = document.getElementById('radio'); if (!strip || document.getElementById('qzBtn')) return; const b = document.createElement('button'); b.id = 'qzBtn'; b.className = 'rdbtn'; b.dataset.a = 'qzOpen'; b.textContent = '📞 Калейдоскоп'; b.dataset.tip = 'Звонок в эфир: угадай группу играющей песни'; strip.appendChild(b); };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', add); else add(); setTimeout(add, 1500);
})(globalThis.WW);
