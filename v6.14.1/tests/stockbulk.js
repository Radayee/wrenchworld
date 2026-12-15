// v5.15: оценка склада, умный ремонт, массовые продажа и ремонт
const path = require('path'), assert = require('assert');
for (const f of ['util', 'data', 'data2', 'data6', 'map', 'car', 'sim', 'pawns', 'orders', 'market', 'events', 'race', 'waste', 'body', 'city', 'travel', 'sim6']) require(path.join(__dirname, '..', 'js', f + '.js'));
const { G, C, D, O, N, U } = globalThis.WW; G.newGame('legacy', 5, 'gas'); const S = globalThis.WW.S; S.money = 1e5; S.min = 600; S.phase = 'day';
const model = Object.keys(D.models).find(m => !C.noOEMModel(m) && D.models[m].y[0] <= S.year);
const mk = (node, t, grade, reps) => { const it = { id: S.nextId++, node, model, grade: grade || 'oem', t, reps: reps == null ? 3 : reps, from: 'тест' }; S.parts.push(it); return it; };
const repNode = D.nodeIds.find(n => D.nodes[n].rep && D.nodes[n].repl && n !== 'frame');
// 1) без оценки вердикта нет
S.parts = []; const a = mk(repNode, 40), b = mk(repNode, 92), j = mk(repNode, 9);
assert.equal(O.verdict(a), null, 'до оценки вердикта нет');
// 2) навык диагностики: чем выше, тем точнее
const w = O.appraiseWho(); assert.ok(w, 'есть оценщик');
const sig = k => O.aprSigma(k); assert.ok(sig(0) > sig(10) && sig(10) > sig(20), 'ошибка падает с навыком'); assert.equal(sig(20), 2); assert.equal(sig(0), 18);
function err(skill) { w.p.skills.diag = skill; let sum = 0, n = 0; for (let i = 0; i < 300; i++) { S.parts = []; const x = mk(repNode, 50); O.appraise(); sum += Math.abs(x.apr.est - 50); n++; } return sum / n; }
const e0 = err(0), e20 = err(20); assert.ok(e0 > e20 * 3, 'новичок ошибается сильно больше мастера: ' + e0.toFixed(1) + ' vs ' + e20.toFixed(1));
// 3) хлам — в лом, высокое состояние — не ремонтируем, оценка устаревает после ремонта
w.p.skills.diag = 20; S.parts = []; const A = mk(repNode, 40), B = mk(repNode, 92), J = mk(repNode, 9); const r = O.appraise(); assert.equal(r.n, 3);
assert.equal(O.verdict(J).k, 'scrap'); assert.notEqual(O.verdict(B).k, 'fix', 'выше ' + O.SMART_MAX + '% не чиним'); assert.equal(O.verdict(B).k, 'sell');
A.t += 5; assert.equal(O.verdict(A), null, 'после изменения детали оценка устарела');
// 4) экономика: дорогая деталь окупает ремонт, дешёвая нет, комплект не дороже выигрыша
w.p.skills.diag = 20; let fixes = 0, sells = 0, pricey = null, cheap = null;
for (const nid of D.nodeIds) { const nd = D.nodes[nid]; if (!nd.rep || !nd.repl) continue; S.parts = []; const x = mk(nid, 35); O.appraise(); const v = O.verdict(x); if (v.k === 'fix') { fixes++; assert.ok(v.net > 0 && v.cost < v.asIs * 3, 'ремонт окупается: ' + nid); if (!pricey || nd.part > D.nodes[pricey].part) pricey = nid; } else { sells++; if (!cheap || nd.part < D.nodes[cheap].part) cheap = nid; } }
assert.ok(fixes > 0 && sells > 0, 'есть и то, что чинят, и то, что нет: ' + fixes + '/' + sells);
if (cheap && pricey) assert.ok(D.nodes[cheap].part <= D.nodes[pricey].part, 'дешёвое не чинится, дорогое чинится');
// комплект подобран разумно: никогда не дороже, чем деталь целиком стоила бы как есть + выигрыш
S.parts = []; for (const nid of D.nodeIds) if (D.nodes[nid].rep && D.nodes[nid].repl) mk(nid, 30 + (nid.length % 3) * 10); O.appraise();
for (const it of S.parts) { const v = O.verdict(it); if (v.k === 'fix') { assert.ok(v.cost <= O.partWorth({ ...it, t: 96 }) * 1.01, 'комплект не дороже конечной цены детали: ' + it.node); assert.ok(!(v.kit === 'oem' && C.noOEMModel(it.model))); } }
// 5) массовый умный ремонт: ставит на станок только fix, деньги списывает, остальное не трогает
N.bench = N.bench || (() => ({}));
const orig = N.bench; N.bench = () => ({ x: 0, y: 0 }); N.roomOk = () => true;
const m0 = S.money, snap = S.parts.map(it => [it.id, O.verdict(it).k, O.verdict(it).kit]); const res = O.bulkFix(null, true);
const wantFix = snap.filter(x => x[1] === 'fix').length; assert.ok(wantFix > 2 && snap.filter(x => x[1] === 'sell').length > 2, 'в выборке есть и чинить, и продавать: ' + snap.map(x => x[1]).join()); assert.equal(res.n, wantFix, 'на станок ровно те, кого рекомендовали'); assert.ok(res.spent > 0 && Math.round(m0 - S.money) === res.spent, 'комплекты оплачены');
assert.equal(S.bench.length, wantFix); for (const bj of S.bench) assert.equal(bj.kit, snap.find(x => x[0] === bj.a)[2], 'комплект как по вердикту');
// 6) умная продажа: только sell, $1 за каждое, деталь потом занята газетой; «всё в газету» берёт остальных
const sellN = snap.filter(x => x[1] === 'sell').length, m1 = S.money; S.parts.forEach(it => { if (!O.itemBusy(it.id)) O.aprOf(it); });
const rs = O.bulkSell('fair', true); assert.equal(rs.n, sellN, 'продаём только «как есть»'); assert.equal(Math.round(m1 - S.money), sellN * O.adFee());
const left = S.parts.filter(it => !O.itemBusy(it.id) && !O.junkPart(it)).length; const ra = O.bulkSell('cheap', false); assert.equal(ra.n, left, 'всё в газету берёт остальные'); assert.ok(S.parts.every(it => O.junkPart(it) || O.itemBusy(it.id)), 'свободных годных не осталось');
// 7) «чинить всё» ремонтирует без оглядки на выгоду, но хлам и OEM для снятых с производства обходит
S.bench = []; S.ads = []; S.parts = []; const c1 = mk(repNode, 80), c2 = mk(repNode, 10), c3 = mk(repNode, 96);
const rf = O.bulkFix('analog', false); assert.equal(rf.n, 1, 'чинится только годная неотремонтированная'); assert.ok(O.itemBusy(c1.id) && !O.itemBusy(c2.id) && !O.itemBusy(c3.id));
N.bench = orig; console.log('Оценка склада, умный ремонт и массовые действия — OK');
