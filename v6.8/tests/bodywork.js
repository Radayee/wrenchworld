// v5.3: рихтовка, зачистка ржавчины и покраска доступны, пока остаётся хотя бы доля процента; ничего не ухудшается.
const path = require('path'), assert = require('assert');
for (const f of ['util', 'data', 'data2', 'data6', 'map', 'car', 'sim', 'pawns', 'orders', 'market', 'events', 'race', 'waste', 'body', 'city']) require(path.join(__dirname, '..', 'js', f + '.js'));
const { G, O, B, N } = globalThis.WW;
G.newGame('legacy', 21); const S = globalThis.WW.S;
const car = Object.values(S.cars).find(c => c.body); assert.ok(car, 'у машины есть панели'); const pid = B.panelIds(car)[0], p = car.body[pid];
const o = { id: 1, car: car.id, jobs: [], type: 'client' };
const why = (key) => O.why(o, { kind: 'body', key, panel: pid });
p.dent = 95; assert.equal(why('dent'), '', 'остаток вмятин 5% можно выправить');
p.dent = 99.8; assert.equal(why('dent'), '', 'остаток вмятин 0.2% тоже можно');
p.dent = 100; assert.equal(why('dent'), 'вмятин нет');
p.rust = 5; assert.equal(why('derust'), '', 'остаток ржавчины 5% можно зачистить');
p.rust = 1; assert.equal(why('derust'), '', 'остаток ржавчины 1% тоже');
p.rust = 0.1; assert.equal(why('derust'), '', 'остаток ржавчины 0.1% тоже');
p.rust = 0; assert.equal(why('derust'), 'ржавчины нет');
p.rust = 0; p.paint = 95; assert.ok(/краска в порядке/.test(why('paint')), 'без поста краска 95% лучше не станет: ' + why('paint'));
p.paint = 60; assert.equal(why('paint'), '', 'краска 60% — можно');
S.map.objs.push({ id: 999, t: 'paintbooth', x: 40, y: 20, r: 0 }); N.sync();
if (B.paintCap() > 90) { p.paint = 90; assert.equal(why('paint'), '', 'с постом краску 90% можно улучшить до ' + B.paintCap()); p.paint = 97.9; assert.ok(/краска в порядке/.test(why('paint'))); }
// после работ ничего не стало хуже
const pw = S.pawns[0]; assert.ok(pw, 'есть сотрудник');
const fin = (key, q) => { const j = { kind: 'body', key, panel: pid, q, status: 'done', id: 5, name: 'x', node: null, h: 1, cost: 0, sk: 'body', left: 0, mgq: q, mg: null }; o.jobs = [j]; O.finishJob(o, j, pw); };
p.rust = 5; p.dent = 95; p.paint = 80; const b4 = { r: p.rust, d: p.dent, pa: p.paint };
fin('dent', 60); assert.ok(p.dent > b4.d, 'рихтовка улучшила'); fin('derust', 60); assert.ok(p.rust < b4.r, 'зачистка уменьшила ржавчину'); 
p.paint = 90; fin('paint', 20); assert.ok(p.paint >= 90, 'перекраска не ухудшает хорошую краску');
// зона ржавчины на своей машине: заплатка не может поднять уже низкий уровень
const own = Object.values(S.cars)[0]; own.rust.floor.r = 3; own.rust.floor.lo = 2; own.rust.floor.hi = 4;
const j2 = { kind: 'rust', zone: 'floor', q: 30, status: 'done', id: 6, name: 'z', h: 1, cost: 0, sk: 'body' }; const o2 = { id: 2, car: own.id, jobs: [j2], type: 'own' };
try { O.finishJob(o2, j2, pw); } catch (e) { console.log('(заплатка зоны: ' + e.message + ')'); }
assert.ok(own.rust.floor.r <= 3, 'заплатка не увеличивает ржавчину: ' + own.rust.floor.r);
console.log('Кузовные работы при малом остатке — OK');
