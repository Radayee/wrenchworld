const assert = require('node:assert/strict');
const W = require('./load').load(), { G, P, O, T } = W;
W.R = { nodeNums: {} };
const timer = global.setInterval; global.setInterval = () => 0;
require('../js/ui'); require('../js/ui2'); global.setInterval = timer;
const UI = W.UI;
G.newGame('build94',5,'ind3');
let s = W.S; s.money = 100000; s.min = 600; s.phase = 'day'; s.arrivals = [];
P.hire(s.cands[0].id);
const [owner, employee] = s.pawns;
for (const p of s.pawns) { p.arriveAt = 0; p.state = 'work'; }
owner.pri.clean = 2; employee.pri.clean = 1;
const car = T.cars().find(c=>c.courier), home = car.slot, miles = car.miles, t = car.nodes.wheels.t;
const orders = T.cars().filter(c=>!c.courier).slice(0,2).map(c=>O.newOwn(c));
const [a,b] = orders;
for (const o of orders) {
  for (const node of ['pads','brakes']) {
    const job = O.addJob(o,{kind:'replace',node,grade:'oem'});
    O.orderPart(o,job);
  }
  o.stage='parts'; o.hold=true;
}
assert.equal(s.deliveries.length,4);
car.courier=false;
assert.match(UI.orderPickup(a),/недоступна/);
assert.equal(G.pickup(0,null,a.id),false);
car.courier=true;
assert.match(UI.orderPickup(a),/option value="0">По приоритету/);
assert.match(UI.views.order(a.id), /data-a="orderPickup"/);
assert.match(UI.orderPickup(a),/data-a="orderPickup"/);
employee.pri.clean=0; assert.equal(G.autoDriver(G.pickupDrivers()),owner);
employee.pri.clean=1; employee.state='away'; assert.equal(G.autoDriver(G.pickupDrivers()),owner);
employee.state='work';
UI.render=()=>{};global.document={getElementById:id=>({value:'0'})};
UI.act.orderPickup({o:String(a.id)}); delete global.document;
assert.equal(G.pickupWalker(),employee);assert.equal(s.runs.length,0);
G.step(.01);
const added=O.addJob(a,{kind:'replace',node:'discs',grade:'oem'});O.orderPart(a,added);
function leave(){for(let i=0;i<500&&!s.runs.length;i++)G.step(.05);assert.ok(s.runs.length)}
leave();
assert.ok(W.CITY.trips().some(t => t.p === employee.id && t.total === 30));
assert.equal(s.runs.length,1); assert.equal(s.runs[0].cargo.length,3);
assert.equal(employee.driving,car.id); assert.equal(employee.state,'away');
assert.equal(employee.awayUntil,s.min+30); assert.equal(s.slotCar[home],car.id);
assert.ok(s.deliveries.every(d=>d.o===b.id)); assert.equal(s.deliveries.length,2);
assert.equal(G.pickup(0,null,b.id),false);
assert.match(UI.orderPickup(a),/Самовывоз/);
G.step(12); assert.ok(G.load(G.save())); s=W.S;
G.step(17.75); assert.equal(P.byId(employee.id).state,'away');
assert.ok(s.orders[a.id].jobs.every(j=>j.status==='ordered'));
G.step(.25); assert.equal(P.byId(employee.id).state,'work');
assert.equal(s.runs.length,0);
assert.ok(s.orders[a.id].jobs.every(j=>j.status==='ready'));
assert.ok(s.orders[b.id].jobs.every(j=>j.status==='ordered'));
const returned=s.cars[car.id];
assert.equal(returned.miles,miles+10); assert.equal(returned.milesTrue,car.milesTrue+10);
assert.ok(returned.nodes.wheels.t<t && returned.nodes.wheels.t>t-.02);
G.step(15); assert.equal(returned.slot,home);
assert.ok(G.pickup(owner.id,null,b.id)); leave();assert.equal(s.runs[0].p,owner.id);
assert.equal(G.pickup(0,null,b.id),false);
console.log('Order pickup OK');
