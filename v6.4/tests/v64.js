// v6.4: эвакуатор задом в зону с аварийкой, ГБЦ без блока, викторина «Калейдоскоп».
const assert = require('node:assert/strict'); const WW = require('./load.js').load(); const { G, N, C, O, QZ } = WW;
G.newGame('build94', 5, 'ind3'); let S = WW.S; S.phase = 'day';
// эвакуатор: едет по правой полосе, без разворотов на ходу, сдаёт задом в зону, уезжает
const car = C.gen({ model: 'caprio', quality: 'junk', owner: 'player' }); car.nodes.start.gone = true; car.nodes.start.t = 0;
const y = N.slots().find(s => (s.kind === 'yard' || s.kind === 'proj') && !S.slotCar[s.id]) || N.slots().find(s => s.kind === 'dock');
const v = G.tow(car, 'in', y.id); assert.ok(v.dockScript, 'эвакуатор идёт по сценарию разгрузки');
let maxTurnFwd = 0, prev = v.ang, haz = false, rev = false, lane = true;
for (let i = 0; i < 6000 && S.veh.includes(v); i++) { const i0 = v.i; G.step(.02); const d = Math.abs(((v.ang - prev + Math.PI * 3) % (Math.PI * 2)) - Math.PI); prev = v.ang; if (v.hazard) haz = true; if (v.st === 'go' && v.i >= v.revFrom) rev = true; if (v.st === 'go' && v.i < v.revFrom && v.y > N.STREET + 0.5) maxTurnFwd = Math.max(maxTurnFwd, Math.abs(Math.sin(v.ang))); }
assert.ok(haz, 'аварийка включалась'); assert.ok(rev, 'сдавал задом'); assert.ok(maxTurnFwd < .6, 'по улице ехал без разворота: ' + maxTurnFwd.toFixed(2)); assert.ok(!S.veh.includes(v), 'уехал');
// ГБЦ без блока: блок добавляется сам
const sh = Object.values(S.cars).find(c => c.incomplete === 'noengine'), o = O.create(sh, null, 'own'); O.addJob(o, { kind: 'replace', node: 'head', grade: 'oem' });
assert.deepEqual(o.jobs.map(j => j.node), ['block', 'head'], 'блок встал в наряд перед ГБЦ');
// викторина
S.money = 1000; const i0 = QZ.cur(), m0 = S.money; assert.equal(QZ.call('кто-то не тот').r, 'no'); assert.equal(S.money, m0 - 5, 'звонок стоит $5');
const ans = QZ.SONGS[i0].a[0]; assert.equal(QZ.call('The ' + ans.toUpperCase() + '!').r, 'yes', 'регистр, артикль и знаки не важны'); assert.equal(S.money, m0 - 10 + 100);
assert.equal(QZ.norm('Guns N\' Roses'), QZ.norm('guns n roses')); assert.equal(QZ.norm('The Rolling Stones'), 'rolling stones');
console.log('v6.4 — OK');
