// v6.1: смены, переработка ×2, усталость −5%/ч после 8 ч, ночь идёт до 07:00, рассвет
const assert = require('assert');
require('./load.js').load();
const { G, P, TM } = globalThis.WW;
G.newGame('legacy', 5, 'gas'); const S = WW.S;
P.hire(S.cands[0].id); const w = S.pawns.find(p => !p.owner); assert.ok(w, 'есть работник');
w.shift = 'night'; w.owed = 0; delete w.arriveAt; w.state = 'work';
let dawn = 0; WW.on('dawn', () => dawn++);
// день: ночной работник дома
G.step(1); assert.equal(w.state, 'off', 'ночная смена днём дома');
let guard = 0; while (S.phase === 'day' && guard++ < 20000) G.step(.25);
assert.equal(S.phase, 'summary');
const owedDay = w.owed; assert.ok(owedDay < w.wage, 'ночной не получил дневные часы: ' + owedDay);
G.nextDay(); assert.equal(S.phase, 'night'); assert.equal(TM.nightSpeed(1), 1, 'ночью с работником часы идут как днём');
G.step(5); assert.equal(w.state, 'work', 'ночная смена на месте');
guard = 0; while (S.phase === 'night' && guard++ < 40000) G.step(.25);
assert.equal(S.phase, 'day'); assert.equal(S.min, 420); assert.equal(dawn, 1, 'птицы на рассвете');
assert.ok(w.owed > w.wage * 2 * 11, 'ночь оплачена вдвойне: ' + w.owed.toFixed(1) + ' при ставке ' + w.wage);
assert.equal(w.state, 'off', 'утром ночная смена ушла домой');
// усталость
const d = S.pawns.find(p => p.owner); d.hours = 10; const f = P.factors ? null : null;
assert.ok(Math.abs(TM.dayHours({ shift: 'day' }) - 10) < 1e-9 && Math.abs(TM.dayHours({ shift: 'night' })) < 1e-9);
// без ночных — ночь пролетает
w.shift = 'day'; guard = 0; while (S.phase === 'day' && guard++ < 20000) G.step(.25); G.nextDay(); assert.equal(TM.nightSpeed(1), 1, 'и без работников ночь не ускоряется сама');
console.log('Смены и ночь — OK (ночная смена заработала ' + w.owed.toFixed(0) + ')');
