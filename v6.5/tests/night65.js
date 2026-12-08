// v6.5: ночь не пролетает сама; галочка «автопропуск ночи» ускоряет её, только если в гараже никто не работает
const assert = require('assert'); const WW = require('./load.js').load();
const { G, TM } = WW; G.newGame('build94', 5, 'ind3'); const S = WW.S;
S.phase = 'summary'; G.nextDay(); assert.equal(S.phase, 'night');
for (const p of S.pawns) p.state = 'off';
assert.ok(!TM.workers().some(p => p.state === 'work'));
assert.equal(TM.nightSpeed(1), 1, 'без галочки ночь идёт с выбранной скоростью'); assert.equal(TM.nightSpeed(8), 8);
S.set.nightAuto = true; assert.equal(TM.nightSpeed(1), 60, 'с галочкой и пустым гаражом — быстро');
const p0 = S.pawns[0]; p0.shift = 'night'; p0.state = 'work'; assert.ok(TM.workers().some(p => p.state === 'work'));
assert.equal(TM.nightSpeed(1), 6, 'есть рабочий — ночь идёт как обычно, не быстрее'); assert.equal(TM.nightSpeed(16), 16);
console.log('night65 ok');
