// WRENCHWORLD v6.4 — станция «Калейдоскоп» 107.9 в радио на стойке: играют 20 песен (твои файлы или синтез кодом из
// audio/kaleidoscope/songs.js), ты звонишь в эфир ($5) и называешь ГРУППУ играющей песни. Угадал — +$200. Все 20 — трофей «Меломан».
// Нет файла — слот-заглушка: заставка станции + пересказ ведущего (поле h ниже, своими словами).
(function (WW) {
  'use strict';
  const U = WW.U, G = WW.G, E = WW.E, V6 = WW.V6;
  const Q = WW.QZ = {};
  // порядок = порядок слотов в audio/kaleidoscope/songs.js; k — ключ группы (для переноса старых сейвов), a — принимаемые ответы, h/e — подсказка RU/EN
  Q.SONGS = [
    { k: "aha", a: ['a-ha', 'aha', 'a ha'], h: "В клипе норвежского трио девушка попадает внутрь карандашного комикса.", e: "In this Norwegian trio’s video, a woman steps inside a pencil-drawn comic." },
    { k: "cars", a: ['cars'], h: "В этой балладе с Heartbeat City ведущую партию поёт басист Бенджамин Орр.", e: "On this Heartbeat City ballad, bassist Benjamin Orr takes the lead vocal." },
    { k: "stones", a: ['rolling stones', 'stones'], h: "Ситар во вступлении сыграл Брайан Джонс. В этой британской группе пел Мик Джаггер.", e: "Brian Jones played the opening sitar. Mick Jagger sang in this British band." },
    { k: "doors", a: ['doors'], h: "Гроза, электропиано и голос Джима Моррисона. Эта песня закрывает альбом L.A. Woman.", e: "Thunder, electric piano, and Jim Morrison’s voice. This song closes L.A. Woman." },
    { k: "beatles", a: ['beatles'], h: "На записи из всей ливерпульской четвёрки слышен только Пол Маккартни. Ему аккомпанирует струнный квартет.", e: "Paul McCartney is the only member of the Liverpool foursome on the recording, backed by a string quartet." },
    { k: "straits", a: ['dire straits'], h: "Рифф принадлежит Марку Нопфлеру. В клипе с ранней компьютерной графикой рабочие таскают бытовую технику.", e: "That riff is Mark Knopfler’s. In the early CGI video, delivery workers haul appliances." },
    { k: "queen", a: ['queen'], h: "Тихое пианино переходит в оперу, а потом вступает тяжёлый рифф. За голосами в опере стоит Фредди Меркьюри.", e: "Quiet piano turns into opera before a heavy riff takes over. Freddie Mercury is behind the operatic voices." },
    { k: "scorpions", a: ['scorpions'], h: "Тот самый свист во вступлении принадлежит Клаусу Майне, фронтмену немецкой рок-группы.", e: "That famous opening whistle belongs to Klaus Meine, frontman of a German rock band." },
    { k: "police", a: ['police'], h: "За спокойным гитарным перебором Стинг поёт о навязчивом наблюдении. Песня вышла на Synchronicity.", e: "Over a calm guitar figure, Sting sings about obsessive surveillance. The song is on Synchronicity." },
    { k: "nirvana", a: ['nirvana'], h: "Этим риффом открывается Nevermind, альбом с младенцем под водой на обложке.", e: "This riff opens Nevermind, the album with a baby underwater on the cover." },
    { k: "eagles", a: ['eagles'], h: "В финале гитары Дона Фелдера и Джо Уолша сначала отвечают друг другу, а потом играют вместе.", e: "Don Felder and Joe Walsh trade guitar lines in the outro before playing in harmony." },
    { k: "zeppelin", a: ['led zeppelin', 'zeppelin'], h: "Вступление на акустике Джимми Пейджа и блокфлейтах Джона Пола Джонса постепенно разгоняется до тяжёлого финала.", e: "Jimmy Page’s acoustic guitar and John Paul Jones’s recorders gradually give way to a heavy finale." },
    { k: "smiths", a: ['smiths'], h: "Альбом называется The Queen Is Dead. За голосом Моррисси слышна гитара Джонни Марра.", e: "The album is The Queen Is Dead. That’s Johnny Marr’s guitar behind Morrissey’s voice." },
    { k: "depeche", a: ['depeche mode', 'depeche'], h: "В клипе Дэйв Гаан ходит по горам в короне и носит с собой складной стул.", e: "In the video, Dave Gahan roams the mountains in a crown, carrying a folding chair." },
    { k: "floyd", a: ['pink floyd', 'floyd'], h: "На оригинальной записи припев поёт хор учеников лондонской школы. Ищем британскую группу, записавшую The Wall.", e: "London schoolchildren sing the chorus on the original recording. Name the British band behind The Wall." },
    { k: "metallica", a: ['metallica'], h: "Этот рифф открывает Black Album. В песне колыбельная постепенно превращается в кошмар.", e: "This riff opens the Black Album. In the song, a lullaby turns into a nightmare." },
    { k: "kino", a: ['кино', 'kino'], h: "В этой советской рок-группе пел Виктор Цой. Её название — одно слово, связанное с фильмами и большим экраном.", e: "Viktor Tsoi sang in this Soviet rock band. Its name is the Russian word for ‘cinema’, which sounds almost the same in German." },
    { k: "cure", a: ['cure'], h: "Роберт Смит написал эту песню в подарок Мэри Пул к свадьбе. Позже она вошла в Disintegration.", e: "Robert Smith wrote the song as a wedding gift for Mary Poole. It later appeared on Disintegration." },
    { k: "u2", a: ['u2'], h: "Песня с The Joshua Tree. Повторяющийся бас держит весь трек, пока голос Боно набирает силу.", e: "A song from The Joshua Tree. A repeating bass line anchors the track as Bono’s voice builds." },
    { k: "acdc", a: ['acdc', 'ac dc'], h: "Солист-гитарист этой группы, Ангус Янг, выходит на сцену в школьной форме.", e: "The band’s lead guitarist, Angus Young, takes the stage in a school uniform." }
  ];
  const hints = {}; for (const s of Q.SONGS) hints[s.h.toLowerCase()] = s.e;
  if (WW.I18n && WW.I18n.add) WW.I18n.add(hints); else Object.assign(WW.english || (WW.english = {}), hints);
  const FREQ = 107.9;
  Q.FREQ = FREQ;
  Q.norm = t => String(t || '').toLowerCase().replace(/&/g, ' and ').replace(/[’'`]/g, '').replace(/\bn\b/g, 'n').replace(/[^a-zа-яё0-9]+/g, ' ').replace(/^the /, '').replace(/ band$/, '').trim();
  // старый порядок песен (6.4 / 6.4.1): в сейвах угаданные хранятся номерами слотов, при смене порядка переносим по ключу группы
  const OLD = ['kino', 'stones', 'smiths', 'cars', 'queen', 'beatles', 'nirvana', 'zeppelin', 'eagles', 'floyd', 'acdc', 'gnr', 'metallica', 'straits', 'aha', 'depeche', 'police', 'u2', 'scorpions', 'doors'];
  const st = () => {
    const s = WW.S; if (!s.quiz) s.quiz = { solved: [], calls: 0, skip: false, v: 2 }; const q = s.quiz; if (q.skip == null) q.skip = false;
    if (q.v !== 2) { q.solved = (q.solved || []).map(i => Q.SONGS.findIndex(x => x.k === OLD[i])).filter((i, n, a) => i >= 0 && a.indexOf(i) === n); q.v = 2; delete q.ord; delete q.cur; }
    return q;
  };
  Q.info = i => (WW.KALEIDO && WW.KALEIDO[i]) || {};
  // что крутить: все 20 или только неугаданные (чекбокс «не ставить угаданные песни»)
  Q.pool = () => { const q = st(); return Q.SONGS.map((x, i) => i).filter(i => !q.skip || !q.solved.includes(i)); };
  Q.now = null;    // номер играющей сейчас песни или null (пауза между песнями)
  Q.setSkip = v => { st().skip = !!v; };
  // эфир идёт по кругу в порядке слотов (1 — a-ha, 2 — The Cars, …); с галочкой угаданные пропускаются; позиция хранится в сейве
  Q.pick = function () { const p = Q.pool(), q = st(); if (!p.length) return null; const pos = q.pos == null ? -1 : q.pos, i = p.find(x => x > pos); q.pos = i != null ? i : p[0]; return q.pos; };
  // звонок в эфир: отгадывается ТА песня, что играет прямо сейчас
  Q.call = function (text) {
    const s = WW.S, q = st(), i = Q.now; if (i == null) return { r: 'off' };
    const t = Q.norm(text), ok = Q.SONGS[i].a.some(a => Q.norm(a) === t || Q.norm(a).replace(/ /g, '') === t.replace(/ /g, ''));
    if (ok && q.solved.includes(i)) return { r: 'again', i };
    if (s.money < 5) return { r: 'money' };
    G.money(-5, 'misc'); q.calls++;
    if (!ok) return { r: 'no' };
    q.solved.push(i); G.money(200, 'misc'); WW.emit('sound', 'cash');
    if (q.solved.length >= Q.SONGS.length && E && E.achievements) E.achievements();
    return { r: 'yes', n: q.solved.length, i };
  };
  // трофей «Меломан»
  if (E && E.achNames) E.achNames.melo = ['Меломан: угадал все 20 песен «Калейдоскопа»', S => !!(S.quiz && S.quiz.solved.length >= 20)];
  if (V6 && V6.BUFF) V6.BUFF.melo = ['parts', .9, 'детали на 10% дешевле'];
  // раз в пару часов ведущий напоминает о станции (без подсказок)
  const baseStep = G.step; G.step = function () {
    const r = baseStep.apply(this, arguments), s = WW.S;
    if (s && s.phase === 'day' && WW.TR) { const q = st(), t = WW.TR.abs(); if (q.last == null) q.last = t; if (t - q.last > 300 && s.min > 480 && q.solved.length < Q.SONGS.length) { q.last = t; G.radio('🎵 Калейдоскоп WRNC на 107.9: угадай группу, звони в эфир! $5 за звонок, $200 за верный ответ.'); } }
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
  // v6.8: «Калейдоскоп» можно слушать и с магнитолы в машине (салон) — тогда стойка не нужна
  Q.inCar = () => !!(Q.car && Q.car.on && MOD.key === 'interior');
  Q.listening = () => { const r = RD(); return !!(WW.A && WW.A.on && (Q.inCar() || (r && r.playing() && r.st.f === FREQ))); };
  // --- плеер: файл из audio/kaleidoscope/ или синтез кодом, иначе заглушка
  let hintFor = null; const buf = {}; let gain = null, src = null, endAt = 0, gapUntil = 0, busy = false, ph = false, token = 0;
  const now = () => performance.now();
  Q.placeholder = () => Q.now != null && ph;
  function load(i, c) {
    const f = Q.info(i).file; if (!f) return Promise.resolve(null); if (buf[i] !== undefined) return Promise.resolve(buf[i]);
    return fetch('audio/kaleidoscope/' + encodeURIComponent(f)).then(r => { if (!r.ok) throw 0; return r.arrayBuffer(); }).then(b => new Promise((ok, no) => c.decodeAudioData(b, ok, no))).then(x => (buf[i] = x)).catch(() => (buf[i] = null));
  }
  function stopAll() { token++; busy = false; if (src) { try { src.onended = null; src.stop(); } catch (e) { } src = null; } if (gain) { try { gain.disconnect(); } catch (e) { } gain = null; } Q.now = null; ph = false; endAt = 0; }
  function finish() { Q.now = null; ph = false; src = null; endAt = 0; busy = false; gapUntil = now() + 2500; if (gain) Q.jingle(false, gain); }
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
    if (gain) { const lv = Q.inCar() ? Q.car.vol : MOD.key === 'interior' ? 0 : (.12 + r.st.vol * .88); gain.gain.setTargetAtTime(lv * .85, c.currentTime, .15); }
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
    let s = `<div class="row"><input id="qzIn" type="text" name="qz-band-${Date.now()}" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" maxlength="40" placeholder="Введи название группы" style="flex:1"><button class="btn pri" data-a="qzCall">Позвонить — $5</button></div>`;
    if (q.solved.includes(i)) s += '<p class="mut sm">Эту песню ты уже угадал: награды за повтор нет, а звонок бесплатный.</p>';
    if (ph) s += `<div class="quote" style="margin:8px 0">В папке нет записи этой песни, поэтому ведущий просто рассказывает о ней. ${h(Q.SONGS[i].h)}</div>`;
    else if (hintFor === i) s += `<div class="quote" style="margin:8px 0">💡 ${h(Q.SONGS[i].h)}</div>`;
    else s += `<button class="btn sm" data-a="qzHint" style="margin-top:6px">💡 Подсказка</button>`;
    return s;
  }
  function upd() {
    const el = document.getElementById('qzNow'); if (!el) return; const key = (Q.listening() ? 1 : 0) + '|' + Q.now + '|' + ph + '|' + (hintFor === Q.now ? 1 : 0) + '|' + Q.pool().length + '|' + (st().solved.includes(Q.now) ? 1 : 0);
    if (el.dataset.k === key) return; const keep = document.getElementById('qzIn'), v = keep ? keep.value : ''; el.dataset.k = key; el.innerHTML = nowHtml();
    const n = document.getElementById('qzIn'); if (n) { n.value = v; n.onkeydown = e => { if (e.key === 'Enter') A.qzCall(); }; }
  }
  function show(msg, cls) {
    const q = st(), names = q.solved.map(i => Q.info(i).band || Q.SONGS[i].a[0]).join(', ');
    let s = `<button class="btn sm mclose" data-a="qzClose">✕</button><h2>📞 Калейдоскоп WRNC 107.9</h2><p class="sm mut">Правила: назови <b>группу</b> играющей песни. Звонок — $5, верный ответ — +$200. Все 20 — трофей «Меломан»: детали на 10% дешевле.</p>`;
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
  A.qzHint = () => { if (Q.now == null) return; hintFor = Q.now; const el = document.getElementById('qzIn'), v = el ? el.value : ''; const n = document.getElementById('qzNow'); if (n) { n.dataset.k = ''; upd(); const i2 = document.getElementById('qzIn'); if (i2) { i2.value = v; i2.focus(); } } };
  A.qzTune = () => { const r = RD(); if (!r) return; if (!r.hasDesk()) return show('Радио стоит на стойке приёмки. Поставь стойку в «Стройке».', 'bad'); WW.A.unlock && WW.A.unlock(); r.tune(FREQ); show(); };
  A.qzCall = () => {
    const el = document.getElementById('qzIn'), v = el ? el.value : ''; if (!v.trim()) return;
    const r = Q.call(v);
    if (r.r === 'off') return show('Сейчас никто не играет: дождись следующей песни.', 'bad');
    if (r.r === 'money') return show('Не хватает даже на звонок.', 'bad');
    if (r.r === 'again') return show('Да, это она, но ты уже угадал эту песню: повторной награды нет.', 'good');
    if (r.r === 'no') { WW.A.play('bad'); return show('«' + v + '» — нет, не угадал. Пять долларов ушли в фонд радиостанции.', 'bad'); }
    if (r.r === 'yes') { Q.jingle(true); return show('В точку! +$200. ' + (r.n >= Q.SONGS.length ? 'Это была последняя — ты Меломан!' : 'Песня доиграет, и пойдёт следующая.'), 'good'); }
  };
  // кнопка на полосе радио
  const add = () => { const strip = document.getElementById('radio'); if (!strip || document.getElementById('qzBtn')) return; const b = document.createElement('button'); b.id = 'qzBtn'; b.className = 'rdbtn'; b.dataset.a = 'qzOpen'; b.textContent = '📞 Калейдоскоп'; b.dataset.tip = 'Звонок в эфир: угадай группу играющей песни'; strip.appendChild(b); };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', add); else add(); setTimeout(add, 1500);
})(globalThis.WW);
