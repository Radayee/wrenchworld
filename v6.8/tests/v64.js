// v6.4: эвакуатор задом в зону с аварийкой, ГБЦ без блока, викторина «Калейдоскоп».
const assert = require('node:assert/strict'); const WW = require('./load.js').load(); const { G, N, C, O, QZ } = WW;
G.newGame('build94', 5, 'ind3'); let S = WW.S; S.phase = 'day';
// эвакуатор: едет по правой полосе, без разворотов на ходу, сдаёт задом в зону, уезжает
const car = C.gen({ model: 'caprio', quality: 'junk', owner: 'player' }); car.nodes.start.gone = true; car.nodes.start.t = 0;
const y = N.slots().find(s => (s.kind === 'yard' || s.kind === 'proj') && !S.slotCar[s.id]) || N.slots().find(s => s.kind === 'dock');
const v = G.tow(car, 'in', y.id); assert.ok(v.dockScript, 'эвакуатор идёт по сценарию разгрузки');
let maxTurnFwd = 0, prev = v.ang, haz = false, rev = false, lane = true;
for (let i = 0; i < 6000 && S.veh.includes(v); i++) { const i0 = v.i; G.step(.02); const d = Math.abs(((v.ang - prev + Math.PI * 3) % (Math.PI * 2)) - Math.PI); prev = v.ang; if (v.hazard) haz = true; if (v.st === 'go' && v.i >= v.revFrom) rev = true; if (v.st === 'go' && v.i < v.revFrom && v.y > N.STREET + 0.5) maxTurnFwd = Math.max(maxTurnFwd, Math.abs(Math.sin(v.ang))); }
assert.ok(haz, 'аварийка включалась'); assert.ok(rev, 'сдавал задом'); assert.ok(maxTurnFwd < .6, 'по улице ехал без разворота: ' + maxTurnFwd.toFixed(2)); assert.ok(!S.veh.includes(v), 'уехал');
// ГБЦ без блока: блок добавляется сам
const sh = Object.values(S.cars).find(c => c.incomplete === 'noengine'), o = O.create(sh, null, 'own'); O.addJob(o, { kind: 'replace', node: 'head', grade: 'oem' });
assert.deepEqual(o.jobs.map(j => j.node), ['block', 'head'], 'блок встал в наряд перед ГБЦ');
// «Калейдоскоп»: звонок отгадывает играющую песню
S.money = 1000; assert.equal(QZ.now, null); assert.equal(QZ.call('кино').r, 'off', 'ничего не играет: звонить нельзя'); assert.equal(S.money, 1000, 'и деньги не списываются');
QZ.now = 4; const m0 = S.money; assert.equal(QZ.call('кто-то не тот').r, 'no'); assert.equal(S.money, m0 - 5, 'звонок стоит $5');
const ans = QZ.SONGS[4].a[0]; assert.equal(QZ.call('The ' + ans.toUpperCase() + '!').r, 'yes', 'регистр, артикль и знаки не важны'); assert.equal(S.money, m0 - 10 + 200);
assert.equal(QZ.call(ans).r, 'again', 'повтор: без награды'); assert.equal(S.money, m0 - 10 + 200, 'и бесплатно');
// эфир идёт по кругу в порядке слотов: 1 a-ha, 2 The Cars, ... 17 Кино
S.quiz.pos = undefined; S.quiz.solved = []; assert.equal(QZ.SONGS[0].k, 'aha'); assert.equal(QZ.SONGS[1].k, 'cars'); assert.equal(QZ.SONGS[16].k, 'kino');
assert.equal(QZ.pick(), 0); assert.equal(QZ.pick(), 1); assert.equal(QZ.pick(), 2); S.quiz.pos = 19; assert.equal(QZ.pick(), 0, 'после 20-й снова первая');
// чекбокс «не ставить угаданные»: угаданные выпадают из круга
S.quiz.solved = [4]; assert.equal(QZ.pool().length, 20); QZ.setSkip(true); assert.equal(QZ.pool().length, 19); assert.ok(!QZ.pool().includes(4));
S.quiz.pos = 3; assert.equal(QZ.pick(), 5, 'слот 4 (индекс 4) пропущен'); QZ.setSkip(false); S.quiz.pos = 3; assert.equal(QZ.pick(), 4);
for (let i = 0; i < 20; i++) if (!S.quiz.solved.includes(i)) S.quiz.solved.push(i); QZ.setSkip(true); assert.equal(QZ.pick(), null, 'все угаданы и галочка стоит: эфир молчит'); QZ.setSkip(false); assert.ok(QZ.pick() != null);
// сейвы 6.4/6.4.1: номера угаданных переносятся по группе (старый порядок: 0 Кино, 3 The Cars, 11 Guns N' Roses выбыли, 14 a-ha)
S.quiz = { solved: [0, 3, 11, 14], calls: 2, skip: false }; QZ.call('zzz'); assert.equal(S.quiz.v, 2); assert.deepEqual(S.quiz.solved.slice().sort((x, y) => x - y), [0, 1, 16], 'a-ha→0, The Cars→1, Кино→16, GNR пропал');
// подсказки: у каждой песни RU и EN
assert.ok(QZ.SONGS.every(x => x.h.length > 20 && x.e.length > 20 && x.a.length && x.k));
// 20 слотов под файлы
assert.equal(WW.KALEIDO.length, 20); for (const x of WW.KALEIDO) assert.ok(x.file && require('fs').existsSync(require('path').join(__dirname, '..', 'audio', 'kaleidoscope', x.file)), 'нет файла ' + x.file); assert.ok(WW.KALEIDO.every((x, i) => x.n === i + 1 && x.band && x.title && 'file' in x));
assert.equal(QZ.norm('Guns N\' Roses'), QZ.norm('guns n roses')); assert.equal(QZ.norm('The Rolling Stones'), 'rolling stones');
console.log('v6.4 — OK');
