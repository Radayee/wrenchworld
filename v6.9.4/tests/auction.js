// v6.1: аукцион — старт $100, 60 участников по 20 реплик, разброс: хорошая машина может уйти дёшево, хлам — дорого
const assert = require('assert');
require('./load.js').load(); require('../js/bidders61.js');
const { G, M, C } = globalThis.WW;
G.newGame('legacy', 8, 'gas'); const S = WW.S;
assert.equal(WW.BIDDERS61.length, 60); assert.ok(WW.BIDDERS61.every(b => b.lines.length + b.outs.length >= 20 && b.outs.length >= 1 && b.lines.length >= 12)); assert.ok(WW.BIDDERS61.some(b => /Грузи|Тбилиси/.test(b.n)));
let steals = 0, overpay = 0, n = 0, ratio = [];
for (let k = 0; k < 120; k++) { M.mkAuction(); for (const lot of S.auction.lots) { assert.equal(lot.cur, 100); const car = S.cars[lot.car], V = C.value(car, 't'); while (M.aucAI(lot)) { } n++; const r = lot.cur / Math.max(1, V); ratio.push(r); if (r < .35 && V > 1500) steals++; if (r > 1.1) overpay++; delete S.cars[lot.car]; } }
ratio.sort((a, b) => a - b); const med = ratio[ratio.length >> 1];
assert.ok(steals > 5 && overpay > 5, 'бывает и дёшево, и переплата: ' + steals + '/' + overpay);
assert.ok(med < .8, 'в среднем ниже рынка: ' + med.toFixed(2));
console.log('Аукцион — OK (лотов ' + n + ', медиана цена/стоимость ' + med.toFixed(2) + ', дёшево ' + steals + ', переплата ' + overpay + ')');
