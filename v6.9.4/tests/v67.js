// v6.7: пикап в «Трёх донорах» разъездной с первого дня; премия за песню $200
const assert = require('assert'); const WW = require('./load.js').load(); const { G, C } = WW;
G.newGame('build94', 5, 'ind3'); const S = WW.S;
const mine = Object.values(S.cars).filter(c => c.owner === 'player'), pick = mine.filter(c => c.model === 'workhorse');
assert.equal(pick.length, 1, 'у игрока один пикап'); assert.ok(pick[0].courier, 'пикап сразу разъездной');
assert.ok(mine.filter(c => c.model !== 'workhorse').every(c => !c.courier), 'остальные машины не разъездные');
assert.ok(WW.T.cars().some(c => c.courier), 'разъездная машина видна поездкам');
console.log('v67 ok');
