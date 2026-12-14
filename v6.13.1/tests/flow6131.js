const assert=require('node:assert/strict');
const W=require('./load').load(),{D,G,N,TR,flow:F,regions:Z}=W;
function advance(s,d){
 for(let i=0;i<d*10;i++){Z.tick();F.tick(s,.1);s.min+=.1;
  for(const a of s.region.traffic)for(const b of s.region.traffic){
    if(a===b||a.l!==b.l)continue;
    assert.ok(Math.abs(a.x-b.x)>6,s.site+' stacked '+a.key+'/'+b.key)
  }
 }
}
for(const id of ['ca','ak','co','chi','pops','rail2']){
 const s=G.newGame('build94',56,id);
 assert.ok(TR.freeDock());for(const sl of N.slots()){
   assert.ok(N.reach(...N.roadIn(),null,sl.id),id+' '+sl.id);
   assert.ok(N.route(sl.x,sl.y,sl.id,'exit'));
 }
 if(id==='rail2'){assert.equal(s.map.rail.y-s.map.lot[3],4);assert.equal(N.STREET-s.map.rail.y-3,4)}
}
for(const id of ['ak','chi']){
 const s=G.newGame('build94',55,id);s.region.plan=[];
 Z.trigger(id==='ak'?'plane':'ship');advance(s,19);
 const p=s.region.traffic,q=p.filter(a=>Math.abs(a.x-F.stop(s,a.d))<.01);
 assert.equal(q.length,2);
 if(id==='ak')assert.ok(p.every(a=>a.d===1));
 const keys=q.map(a=>a.key);advance(s,3);assert.ok(keys.every(k=>p.some(a=>a.key===k)));
 s.region.event=null;advance(s,1);
 assert.ok(q.every(a=>(a.x-F.stop(s,a.d))*a.d>2));
 assert.ok(G.load(G.save()));assert.deepEqual(W.S.region.traffic,p)
}
const s=G.newGame('build94',6,'ca');
for(let i=0;i<4;i++){
 const n=Z.left();Z.trigger('barrier');advance(s,.1);
 assert.ok(s.region.work);advance(s,13);assert.ok(!s.region.traffic.some(a=>a.l===1));
 advance(s,38);assert.equal(s.region.split,3-n);assert.ok(!s.region.work);
}
const co=G.newGame('build94',4,'co');advance(co,230);assert.ok(co.region.traffic.every(a=>a.d===F.sign(co)));
const careers=Object.keys(D.scenarios).filter(k=>D.scenarios[k].career);assert.equal(careers.length,10);
for(const id of careers){const s=G.newGame(id,42,'ak');assert.ok(D.scenarios[id].metric(s)<D.scenarios[id].target);assert.ok(Object.values(s.cars).some(c=>c.courier))}
console.log('6.13.1 routes, queues, lane changes and careers passed');
