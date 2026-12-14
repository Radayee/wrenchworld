const assert=require('node:assert/strict'),W=require('./load').load(),{G,C,N,D,regions:Z,TR,O}=W;
assert.equal(D.cases613.length,40);
for(const [n,k] of D.cases613)assert.ok(D.nodes[n]&&D.sym[k].c[n]);
const value=l=>l.reduce((a,c)=>a+C.value(c,'t'),0);
for(let i=1;i<=60;i++){
 const s=G.newGame('build94',i,'ind3'),p=s.plotCars;
 assert.ok(C.runs(Object.values(s.cars).find(c=>c.courier)));
 assert.ok(value(p[8])<=2500&&p[8].length===2);
 assert.ok(value(p[6])>=100&&value(p[6])<=5000&&D.models[p[6][0].model].tags.includes('масл-кар'));
 assert.ok(value(p[0])>=5000&&value(p[0])<=20000&&p[0].every(c=>!C.runs(c)));
 assert.ok(p[2].every(c=>c.title==='clean'));assert.deepEqual(p[2].map(c=>c.model),['bug','modela']);
 s.money=100000;N.buyPlot(8);
 for(const c of Object.values(s.cars).filter(c=>c.pslot))for(const n of Object.values(c.nodes))assert.ok(Number.isInteger(n.lo)&&Number.isInteger(n.hi));
}
let s=G.newGame('build94',7,'ak');assert.deepEqual(s.map.plots.own,[4]);
s.region.plan=[];Z.trigger('plane',1);const d=s.region.event.end-s.region.event.start;assert.ok(d>=72&&d<=102);
assert.ok(Z.blocked());assert.ok(G.load(G.save()));s=W.S;
s.min+=d;Z.tick();assert.deepEqual(s.region.planes,[false,true,false]);Z.trigger('plane',1);assert.ok(s.region.event.landing);
s=G.newGame('build94',8,'ca');assert.equal(Z.flow(),.5);s.min=1260;assert.equal(Z.flow(),1);s.map.plots.own.push(5);assert.equal(Z.flow(),1.25);
s=G.newGame('build94',9,'chi');Z.trigger('jam');const wait=s.region.event.end-TR.abs();assert.ok(wait>=180&&wait<=2160);
G.van([],'store');assert.equal(s.vq.length,1);TR.tickVans();assert.equal(s.vq.length,1);
s=G.newGame('build94',10,'co');s.min=500;O.arrive({type:'client'});O.arrive({type:'client'});assert.equal(s.street.length,1);
s.min=524;TR.tickStreet();assert.equal(s.street.length,1);s.min=525;TR.tickStreet();assert.equal(s.street.length,0);
s=G.newGame('build94',11,'rail2');assert.equal(N.objs('crossing').length,1);Z.trigger('train');assert.ok(s.train&&Z.blocked(true));
console.log('6.13 regional scenarios passed');
