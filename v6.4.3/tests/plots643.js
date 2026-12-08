// v6.4.3: на некупленных участках нельзя сносить и переставлять; на участке 2 — жук и Model A, без плёнки
const assert = require('assert'); const WW = require('./load.js').load();
const { G, N, D } = WW;
G.newGame('build94', 5, 'ind3');
const S = WW.S, m = S.map;
assert(m.plots, 'нужна карта с участками');
// объект на чужом участке 0
const x = m.plots.x0 + 5, y = m.plots.y0 + 5; assert(!N.owns(N.plotOf(x, y)), 'участок 0 не куплен');
const o = { id: m.nid++, t: 'wall' === 'x' ? 'x' : Object.keys(D.build).find(k => !D.build[k].paint && !D.build[k].slot && !D.build[k].bench), x: x + .5, y: y + .5, r: 0 };
m.objs.push(o);
assert(/не куплен/.test(N.canLift(o)), 'переносить нельзя');
assert(/не куплен/.test(N.removeAt(o.x, o.y)), 'сносить нельзя'); assert(m.objs.includes(o), 'объект на месте');
// участок 2: жук и Model A
const pc = S.plotCars && S.plotCars[2]; assert(pc && pc.length === 2, 'на участке 2 две машины');
assert.deepStrictEqual(pc.map(c => c.model).sort(), ['bug', 'modela']);
const a = pc.find(c => c.model === 'modela'); for (const id of ['head', 'intake', 'ign']) assert(a.nodes[id].gone, id + ' снято'); assert(!a.nodes.block.gone, 'блок на месте');
assert(a.body.hood.off, 'капота нет');
console.log('plots643 ok');
// старый сейв: на участке 2 лежали Belrey/S300D и флага нет → после загрузки заменяются
const j = G.save ? null : null;
S.pc643 = 0; S.plotCars[2] = [{ model: 'belrey' }]; WW.PC.fix643(); assert(S.plotCars[2].map(c => c.model).sort().join() === 'bug,modela', 'миграция участка 2'); assert(S.pc643 === 1);
console.log('migration ok');
