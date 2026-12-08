// v5.5: перенос объектов в режиме стройки (id сохраняется, бесплатно) и жалоба на фару по месту поломки.
const path = require('path'), assert = require('assert');
for (const f of ['util', 'data', 'data2', 'data6', 'map', 'car', 'sim', 'pawns', 'orders', 'market', 'events', 'race', 'waste', 'body', 'city']) require(path.join(__dirname, '..', 'js', f + '.js'));
const { G, N, O, D, U } = globalThis.WW; G.newGame('legacy', 51); const S = globalThis.WW.S;
const objs = S.map.objs; const free = (t) => { for (let y = 3; y < 24; y++) for (let x = 3; x < 40; x++) { const p = N.snap(t, x, y, 0); if (!N.canPlace(t, p[0], p[1], 0)) return p; } return null; };
const t = Object.keys(D.build).find(k => !D.build[k].paint && !D.build[k].slot && k !== 'desk'); assert.ok(t, 'есть тип без слота: ' + t);
const spot = free(t); assert.ok(spot); S.money = 1e6; assert.equal(N.place(t, spot[0], spot[1], 0), '');
const o = objs.find(q => q.t === t && q.x === spot[0] && q.y === spot[1]); const id = o.id, money = S.money;
// переносим на другое свободное место
const old = [o.x, o.y]; let dest = null; for (let y = 3; y < 24 && !dest; y++) for (let x = 3; x < 40; x++) { const p = N.snap(t, x, y, 0); if ((p[0] !== old[0] || p[1] !== old[1]) && !N.canMove(o, p[0], p[1], 0)) { dest = p; break; } }
assert.ok(dest, 'нашли место'); assert.equal(N.moveTo(o, dest[0], dest[1], 0), ''); assert.equal(o.x, dest[0]); assert.equal(o.r, 0); assert.equal(o.id, id); assert.equal(S.money, money, 'перенос бесплатный');
assert.equal(objs.filter(q => q.id === id).length, 1, 'объект один');
// нельзя на занятое: возвращается причина и объект остаётся
const other = objs.find(q => q !== o && !D.build[q.t].paint); const why = N.moveTo(o, other.x, other.y, 0); assert.ok(why, 'занято: ' + why); assert.equal(o.x, dest[0]);
// брошенное на самого себя (сдвиг на клетку) допустимо
const here = [o.x, o.y]; assert.equal(N.canMove(o, here[0], here[1], o.r), '', 'на своё же место можно');
// забронированное место переносить нельзя
const slot = objs.find(q => D.build[q.t].slot); S.slotCar['s' + slot.id] = 99999; assert.ok(N.canLift(slot)); delete S.slotCar['s' + slot.id]; assert.equal(N.canLift(slot) === '' || typeof N.canLift(slot) === 'string', true);
// фара: жалоба соответствует месту поломки
const sym = D.sym.lights_out; for (const n of ['hl_fl', 'hl_fr', 'tl_rl', 'tl_rr']) assert.ok(sym.vn[n], 'есть текст для ' + n);
assert.ok(/фара/.test(sym.vn.hl_fl) && !/сзади|задн/i.test(sym.vn.hl_fl), 'фара — не про задний'); assert.ok(/задн/.test(sym.vn.tl_rl));
let bad = 0, n = 0; for (let i = 0; i < 400; i++) { const a = O.arrive({ type: 'client', min: 500 }); if (!a) { S.orders = {}; continue; } for (const f of (S.cars[a.car].faults || [])) if (f.sym === 'lights_out' && f.node && /^hl_/.test(f.node)) { n++; if (/Сзади мигнули — говорят, фонарь не горит/.test(a.complaint || '')) bad++; } S.orders = {}; S.cars = {}; }
console.log('фара-жалоб:', n, 'неверных:', bad); assert.equal(bad, 0);
console.log('Перенос объектов и жалоба на фару — OK');
