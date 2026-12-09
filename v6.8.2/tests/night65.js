// v6.5: ночь не пролетает сама; галочка «автопропуск ночи» ускоряет её, только если в гараже никто не работает
const assert = require('assert'); const WW = require('./load.js').load();
const { G, TM } = WW; G.newGame('build94', 5, 'ind3'); const S = WW.S;
S.phase = 'summary'; G.nextDay(); assert.equal(S.phase, 'night');
for (const p of S.pawns) p.state = 'off';
assert.ok(!TM.workers().some(p => p.state === 'work'));
assert.equal(TM.nightSpeed(1), 1, 'без галочки ночь идёт с выбранной скоростью'); assert.equal(TM.nightSpeed(8), 8);
S.set.nightAuto = true; assert.equal(TM.nightSpeed(1), 32, 'с галочкой и пустым гаражом — ×32');
const p0 = S.pawns[0]; p0.shift = 'night'; p0.state = 'work'; assert.ok(TM.workers().some(p => p.state === 'work'));
assert.equal(TM.nightSpeed(1), 1, 'есть рабочий — ночь идёт как днём, без ускорения'); assert.equal(TM.nightSpeed(16), 16);
S.set.nightAuto = false; TM.skip(); assert.equal(TM.nightSpeed(1), 32, 'кнопка «утро» — ×32'); TM.dawn(); assert.equal(S.nightSkip, false);
console.log('night65 ok');
