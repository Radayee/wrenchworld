// v6.6: очередь клиентов на улице подъезжает и встаёт за предыдущей без наложения, подвигается вперёд, когда место освободилось
const assert = require('assert'); const WW = require('./load.js').load(); const { G, TR, N } = WW;
G.newGame('build94', 5, 'ind3'); const S = WW.S; S.phase = 'day'; S.min = 600; S.street = [];
const add = () => S.street.push({ id: S.nextId++, a: {}, t0: TR.abs(), px: N.W + 9 });
const tick = (n, dm) => { let minGap = 1e9; for (let k = 0; k < n; k++) { S.min += dm; TR.animQ(S); for (let i = 1; i < S.street.length; i++) minGap = Math.min(minGap, S.street[i].px - S.street[i - 1].px); } return minGap; };
TR.animQ(S); add(); tick(120, .1); assert.ok(Math.abs(S.street[0].px - TR.streetPos(0)[0]) < .01, 'первая встала у въезда');
add(); add(); const g = tick(200, .1); assert.ok(g >= 5.6 - 1e-6, 'машины не налезают друг на друга: зазор ' + g.toFixed(2));
S.street.forEach((q, i) => assert.ok(Math.abs(q.px - TR.streetPos(i)[0]) < .01, 'встали на свои места'));
// головная уехала: остальные подвинулись вперёд на освободившееся место, но не плотнее шага
const second = S.street[1]; S.street.shift(); const before = second.px; const g2 = tick(3, .1); assert.ok(second.px < before, 'подвинулась вперёд'); assert.ok(g2 >= 5.6 - 1e-6);
tick(200, .1); assert.ok(Math.abs(S.street[0].px - TR.streetPos(0)[0]) < .01);
// ещё одна приезжает, пока предыдущая не успела доехать: не перегоняет и не накладывается
add(); add(); const g3 = tick(2, .05); assert.ok(g3 >= 5.6 - 1e-6, 'новая не наложилась на ту, что ещё в пути');
console.log('queue66 ok');
