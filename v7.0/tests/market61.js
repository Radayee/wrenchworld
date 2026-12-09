// v6.1: 50 новых продавцов (100 реплик), некомплект без перекоса в хлам, больше объявлений, вычеркнуть, «соберите, чтобы поехало»
const assert = require('assert');
require('./load.js').load();
const { G, M, C, D, O, MK61 } = globalThis.WW;
G.newGame('jobless', 11, 'gas'); const S = WW.S;
const nw = Object.values(D.sellers).filter(s => s.v61); assert.equal(nw.length, 50); assert.equal(nw.reduce((a, s) => a + s.txt.length, 0), 100);
assert.ok(S.listings.length >= 8, 'объявлений больше');
let inc = 0, nr = 0, n = 400;
for (let i = 0; i < n; i++) { const l = M.addListing(); if (l.kit) { inc++; const car = S.cars[l.car]; assert.ok(C.missing(car).length > 0); } if (!l.runs) nr++; M.strike(l.id); }
assert.ok(inc / n > .04 && inc / n < .2, 'некомплект ' + inc); assert.ok(nr / n < .45, 'не на ходу ' + nr);
const l = M.addListing(); const id = l.car; assert.ok(M.strike(l.id)); assert.ok(!S.listings.includes(l) && !S.cars[id], 'вычеркнули');
// клиентский некомплект: в смету попадает установка недостающего
const car = C.gen({ model: 'bug', quality: 'barn', owner: 'client' }); S.cars[car.id] = car; MK61.strip(car, 'halfengine');
const o = { id: 999, car: car.id, jobs: [], findings: [], syms: [], tests: [], type: 'client', stage: 'diag', rate: 40, fast: false, client: {} };
S.orders[999] = o; car.order = 999; const k = O.suggest(o); assert.ok(o.jobs.some(j => j.node === 'head' && j.kind === 'replace'), 'головка в смете: ' + k);
console.log('Рынок v6.1 — OK (некомплект ' + (inc / n * 100).toFixed(0) + '%, не на ходу ' + (nr / n * 100).toFixed(0) + '%)');
