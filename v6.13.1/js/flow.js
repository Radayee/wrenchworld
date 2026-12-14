// Lane occupancy is simulation state. Drawing never removes or replaces a waiting car.
(function(W){
const {N,G,TR,regions:Z}=W,ids=['ak','chi','ca','co'],gap=6.45;
const F=W.flow={active:s=>ids.includes(s.site)};
const left=s=>s.site==='ak'||(s.site==='co'&&Z.right());
F.entry=s=>left(s)?[.5,N.STREET+1.5]:[N.W+4,N.STREET+1.5];
F.sign=s=>left(s)?1:-1;
F.stop=(s,d)=>s.site==='ak'?47:s.site==='chi'?(d===1?117:147):null;
function advance(s,dt){
 const z=s.region,w=N.W,id=s.site,t=TR.abs(),ca=id==='ca',co=id==='co',p=z.traffic;
 z.seq=z.seq||0;
 const rand=()=>((z.rseed=(Math.imul(1664525,z.rseed??s.rng)+1013904223)>>>0)/4294967296);
 const spawn=(x,l,d)=>p.push({key:++z.seq,x,l,y:l,d,v:15,max:15+rand()*6});
 if(ca){
   z.split??=Z.left();
   if(z.split!==Z.left()&&!z.work)z.work={target:Z.left(),x:-8};
   if(z.work){
     const job=z.work,to=z.split===1?2:0;
     // Announce a closure upstream. Reserve both lanes while the car changes lanes.
     for(const a of p)if(a.l===1&&a.to==null){
       if(!p.some(b=>b!==a&&(b.l===to||b.to===to)&&Math.abs(b.x-a.x)<gap+.5))a.to=to;
     }
     if(!p.some(a=>a.l===1))job.x+=dt*5.5;
     if(job.x>w+9){z.split=job.target;delete z.work}
   }
 }
 const dirs=ca?[ -1,z.split===2?-1:1,1,1 ]:co?[F.sign(s)]:id==='ak'?[1,1]:[-1,1];
 const density=(s.set.traffic??1)*(W.TM?.trafficFactor(s.min)??1);
 if(!z.seeded){z.seeded=true;if(density>0)dirs.forEach((d,l)=>{for(let x=8+l*3;x<w;x+=27)if(!Z.blocked()||Math.abs(x-F.stop(s,d))>16)spawn(x,l,d)})}
 const obstacle=[...(s.street||[]),...(s.vq||[])].filter(q=>q.px!=null).map(q=>({x:q.px,y:N.STREET+1.5}));
 obstacle.push(...TR.movers());
 const lanes=(a,l)=>a.l===l||a.to===l;
 const blocked=Z.blocked(),factor=id==='ak'?Z.climate[z.sky]?.[1]||1:1;
 for(const a of p){
   let dist=Infinity;
   for(const b of p)if(a!==b&&(lanes(b,a.l)||a.to!=null&&lanes(b,a.to))){
     const dx=(b.x-a.x)*a.d;if(dx>0)dist=Math.min(dist,dx-gap)
   }
   for(const b of obstacle)if(Math.abs(b.y-(N.STREET+1.5+3*a.y))<2.2){
     const dx=(b.x-a.x)*a.d;if(dx>0)dist=Math.min(dist,dx-6.7)
   }
   if(blocked&&(id==='ak'||id==='chi')){
     const dx=(F.stop(s,a.d)-a.x)*a.d;if(dx>=-.001)dist=Math.min(dist,dx)
   }
   if(ca&&z.work&&a.l===1&&a.to==null)a.v=Math.min(a.v,10);
   const goal=Math.min(a.max*factor,Math.sqrt(Math.max(0,dist)*45));
   a.v+=Math.max(-32*dt,Math.min(14*dt,goal-a.v));
   a.x+=a.d*Math.max(0,Math.min(a.v*dt,dist));
   if(a.to!=null){a.y+=Math.sign(a.to-a.y)*Math.min(dt*1.5,Math.abs(a.to-a.y));if(a.y===a.to){a.l=a.to;delete a.to}}
 }
 for(let i=p.length-1;i>=0;i--)if(p[i].x>w+12||p[i].x< -12)p.splice(i,1);
 dirs.forEach((d,l)=>{
   if(ca&&z.work&&(l===1||l===(z.split===1?2:0)&&p.some(a=>a.l===1)))return;
   if(co&&(p.some(a=>a.d!==d)||180-(t+z.offset)%180<14))return;
   const x=d>0?-8:w+8;
   if(rand()<1-Math.exp(-dt*density*.82)&&!p.some(a=>lanes(a,l)&&Math.abs(a.x-x)<12)&&!obstacle.some(a=>Math.abs(a.x-x)<8))spawn(x,l,d)
 });
}
F.tick=(s,dt)=>{if(!F.active(s)||!s.region)return;for(let t=0;t<dt;t+=.05)advance(s,Math.min(.05,dt-t))};
const step=G.step;G.step=function(dt){const s=W.S;if(s&&['day','night'].includes(s.phase))F.tick(s,dt);return step.apply(this,arguments)};
const start=G.newGame;G.newGame=function(){const s=start.apply(this,arguments);if(F.active(s))advance(s,0);return s};
const yieldTo=G.yieldTo;G.yieldTo=function(o,dt,m){
 const s=W.S;
 if((s.site==='ak'||s.site==='chi')&&Z.blocked()&&o.y>=N.STREET&&o.y<N.STREET+6){
   const d=Math.cos(o.ang)>0?1:-1,dx=(F.stop(s,d)-o.x)*d;
   if(dx>=0&&dx<3)return true
 }
 return yieldTo.apply(this,arguments)
};
})(globalThis.WW);
