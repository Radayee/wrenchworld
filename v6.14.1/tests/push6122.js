const assert = require('node:assert/strict');
const W = require('./load').load();
const { G, P, O, ST, T, N, TM } = W;
function begin() {
  G.newGame('build94', 5, 'ind3');
  const s = W.S, p = s.pawns[0], car = T.cars().find(c => !c.courier);
  s.min = 600; s.phase = 'day'; s.arrivals = []; s.set.tut = false;
  p.arriveAt = 0; p.state = 'work'; p.pri.haul = 2; p.pri.clean = 0;
  car.nodes.battery.gone = true;
  const goal = N.slots().filter(q => q.kind === 'yard' && !s.slotCar[q.id] && N.reach(car.x,car.y,car.slot,q.id))
    .sort((a,b) => Math.hypot(b.x-car.x,b.y-car.y)-Math.hypot(a.x-car.x,a.y-car.y))[0];
  assert.ok(G.send(car, goal.id));
  for (let i=0;i<300 && !car.mv?.push;i++) G.step(.25);
  assert.ok(car.mv?.push); assert.equal(G.pushers(car),1);
  return {s,p,car,goal};
}
{
  const {s,p,car,goal} = begin();
  const job = p.task;
  p.pri.desk = 1; p.chk = 0;
  const client = T.cars()[0];
  const urgent = s.orders[999] = {id:999,car:client.id,type:'client',stage:'intake',arrived:true,urgent:true,t0:s.min,t0d:s.day};
  O.takeNow(urgent); P.tick(.25); assert.equal(p.task,job,'desk cannot interrupt');
  delete s.orders[999];
  const it = O.toStock(client,'alt'); it.t=70;
  s.ads=[{id:998,item:it.id,ask:40,at:s.min}]; O.adTick();
  const buyer=s.veh.find(v=>v.item===it.id);
  buyer.st='load'; ST.buyerWait(buyer,.1); p.pri.clean=1;
  P.tick(.25); assert.equal(p.task,job,'buyer cannot interrupt');
  P.rethink(()=>true); assert.equal(p.task,job);
  assert.ok(ST.appraise().err); assert.equal(T.request(p,{k:'inspect'},15),false);
  p.pri.haul=0;
  for(let i=0;i<800 && car.mv;i++) {
    assert.equal(p.task,job); assert.equal(G.pushers(car),1); G.step(.25);
  }
  assert.equal(car.slot,goal.id); assert.equal(s.slotCar[goal.id],car.id);
  assert.ok(!car.push && !car.mv);
  for(let i=0;i<40 && p.task?.type!=='haulp';i++) G.step(.25);
  assert.equal(p.task.type,'haulp','serves buyer after parking');
}
{
  const {s,p,car,goal}=begin();
  p.shift='early'; s.min=900; TM.presence(0);
  assert.equal(p.state,'work'); assert.ok(G.load(G.save()));
  const driver=P.byId(p.id), moving=W.S.cars[car.id];
  for(let i=0;i<800 && moving.mv;i++) G.step(.25);
  assert.equal(moving.slot,goal.id); assert.equal(driver.state,'off');
}
console.log('Uninterrupted push OK');
