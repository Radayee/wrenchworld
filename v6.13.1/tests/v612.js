const assert = require('node:assert/strict');
const W = require('./load').load();
const { G, O, B, C, P, D, ST, N } = W;
require('../js/mg61');
G.newGame('legacy', 33, 'gas');
const S = W.S, p = S.pawns[0];
S.money = 100000; S.phase = 'day'; S.min = 600; S.set.interv = false; S.set.mg = true;
const car = Object.values(S.cars).find(c => c.owner === 'player' && c.slot && C.runs(c));
const o = O.newOwn(car);
const pads = O.addJob(o, { kind:'replace', node:'pads', grade:'oem' });
const it = O.toStock(car, 'brakes'); it.t = 80;
const last = O.addJob(o, { kind:'install', item:it.id, node:'brakes' });
assert.ok(pads && last); W.hasUI = true;
const games = []; W.on('minigame', e => games.push(e));
p.state = 'work'; p.arriveAt = 0; p.path = null; p.owner = false;
o.stage = 'work'; last.status = 'ordered';
function work(j) {
  j.status = 'doing'; j.tot = j.left = 60; j.dud = 1; o.busy = p.id;
  p.task = { type:'job', ph:'do', j:j.id, o:o.id };
  O.onJobStart(o, j, p); assert.equal(games.length, 0);
  j.left = .1; P.tick(.25);
}
work(pads); assert.equal(pads.status, 'done'); assert.equal(games.length, 0);
car.nodes.brakes.gone = true;
work(last); assert.equal(games.length, 1); assert.equal(games[0].type, 'bleed');
assert.ok(car.nodes.brakes.gone && S.parts.includes(it));
P.tick(.25); assert.equal(games.length, 1); B.mgResult(o.id, last.id, .8); P.tick(.25);
assert.equal(last.status, 'done'); assert.ok(!car.nodes.brakes.gone && !S.parts.includes(it));
const check = W.MG61.beforeFinish;
for (const node of ['mcyl','pads','discs','brakes']) {
  const j = {node,kind:'replace',status:'doing',grade:'used'};
  assert.equal(check({jobs:[j]},j,car), true);
  assert.equal(check({jobs:[j]},j,car), false);
}
for (const missing of ['mcyl','brakes','battery']) {
  car.nodes[missing].gone = true;
  assert.equal(check({jobs:[]},{kind:'replace',node:'pads'},car),false);
  car.nodes[missing].gone = false;
}
assert.equal(check({jobs:[]},{kind:'remove',node:'pads'},car),false);
assert.equal(check({jobs:[]},{kind:'svc',key:'pads'},car),true);
assert.equal(check({jobs:[]},{kind:'replace',node:'pads',grade:'oem',dudRoll:true},car),false);
W.hasUI = false; p.owner = true;
const panel = { id:S.nextId++, model:car.model, panel:'hood', truth:3, dent:24, rust:30, paint:12, price:0 };
S.panelParts = [panel]; const color = D.paintColors.find(c => c[1] !== car.color)[1];
const bench = N.bench; N.bench = sk => sk === 'body' ? {} : bench(sk);
for (const k of ['dent','derust','paint']) {
  const before = S.money;
  assert.equal(B.workStock(panel.id,k,k === 'paint' ? color : null),'');
  assert.equal(S.money,before-B.stockCost(k)); assert.equal(O.advertise(panel.id,'fair'),false);
  O.benchDone(S.bench[0],p);
}
N.bench = bench;
assert.equal(panel.dent,100); assert.equal(panel.rust,0); assert.equal(panel.color,color);
const spare = {...panel,id:S.nextId++}; S.panelParts.push(spare);
const order = O.newOwn(car);
const swap = {kind:'body',key:'swap',panel:'hood',grade:'used',panelPart:panel.id};
assert.ok(O.advertise(panel.id,'fair')); assert.ok(O.why(order,swap));
const ad = S.ads[0]; ad.at = S.min; O.adTick();
const v = S.veh.find(v=>v.item===panel.id); assert.ok(v); v.st='load'; ST.buyerWait(v,.1);
const cash = S.money; ST.arrived(p,{q:S.haulQ.find(q=>q.item===panel.id).id,ph:'carry'});
assert.equal(S.money,cash+ad.ask); assert.ok(!O.stockItem(panel.id));
const j = O.addJob(order,{...swap,panelPart:spare.id}); assert.ok(j);
assert.equal(O.advertise(spare.id,'fair'),false);
O.finishJob(order,j,p);
assert.equal(car.body.hood.color,color); assert.equal(car.body.hood.paint,spare.paint);
assert.equal(car.body.hood.rust,0);
const oldTimer = global.setInterval; global.setInterval = () => 0;
require('../js/ui'); require('../js/ui2'); require('../js/clientsui63');
global.setInterval = oldTimer;
const { UI } = W;
W.started = true;
global.document = {getElementById: () => ({dataset: {news:'0',full:'WRNC 98.7: '+W.E.NEWS_ME[0]}})};
UI.fax(); UI.fax(); assert.deepEqual(S.redNews.got,[0]);
delete global.document;
assert.match(UI.budgetBar({id:1,client:{budget:500},stage:'intake',jobs:[]}), /data-a="bTalk"/);
assert.match(UI.views.people(), /sm pri" data-a="ad"/);
const before = S.money; UI.act.ad(); assert.equal(S.money,before-500);
S.panelParts.push({...spare,id:S.nextId++});
assert.match(UI.views.stock(), /data-a="panelWork"/);
console.log('6.12 OK');
