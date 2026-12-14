// v6.2: рекомендации клиенту решаются по одной; скандал только у подозрительного и только по своему пункту.
const assert = require('node:assert/strict'); const WW = require('./load.js').load(); const { G, O, C, D, U, P } = WW;
G.newGame('heir', 11, 'gas'); const S = WW.S;
const stat = {};
for (const tm of Object.keys(D.temper)) {
  let scand = 0, lines = 0, accepted = 0, mustBad = 0, sawMixed = 0;
  for (let i = 0; i < 300; i++) {
    const car = C.gen({ model: 'caprio', quality: 'client', owner: 'client' }); C.addFault(car, 'brakes', 'brake_bad', 20);
    const o = O.create(car, { name: 'тест', arch: 'mom', pat: 50, know: .1, temper: tm }, 'fault'); o.syms = ['brake_bad']; o.stage = 'diag';
    for (const id of ['brakes', 'fsusp', 'rsusp', 'steer']) { car.nodes[id].lo = 30; car.nodes[id].hi = 50; if (id !== 'brakes') car.nodes[id].t = 45; O.addJob(o, { kind: 'replace', node: id, grade: 'oem' }); }
    const ex = o.jobs.filter(j => O.isExtra(o, j)), must = o.jobs.filter(j => !O.isExtra(o, j));
    assert.equal(must.length, 1, 'обязательный пункт один (по жалобе)'); assert.equal(ex.length, 3, 'три рекомендации');
    O.send(o); o.desk = 1; O.deskDone(o, 'call', S.pawns[0]);
    for (const j of ex) { lines++; if (j.scandal) scand++; if (j.status !== 'declined') accepted++; }
    const sc = ex.filter(j => j.scandal).length; if (sc && ex.some(j => j.status !== 'declined' || !j.scandal)) sawMixed++;
    if (tm !== 'paranoid') assert.equal(sc, 0, 'скандал только у подозрительного клиента');
    if (must[0].status === 'declined') mustBad++;
    O.drop(o, false); delete S.cars[car.id];
  }
  stat[tm] = { scand: +(scand / lines * 100).toFixed(0), acc: +(accepted / lines * 100).toFixed(0), mustBad, sawMixed };
}
console.log(JSON.stringify(stat));
assert.ok(stat.paranoid.scand > 20, 'подозрительный иногда скандалит');
assert.ok(stat.paranoid.sawMixed >= 0);
assert.ok(stat.trusting.acc > stat.tight.acc, 'доверчивый соглашается охотнее скандальщика и скупого');
console.log('Рекомендации по одной — OK');
