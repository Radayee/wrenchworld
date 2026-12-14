// Regional events use absolute game minutes. Only simulation steps consume random numbers.
(function(W){
 const {G,D,N,U,TR,O}=W, Z=W.regions={}, S=()=>W.S, now=TR.abs;
 for(const [id,i,n,d] of [
 ['ca','🌴','California','Четыре полосы. С 06:00 до 21:00 поток клиентов 50%. Правый нижний участок открывает второй въезд — 125%.'],
 ['ak','🛩','Alaska','Снег, лёд и самолёты на дороге. Верхний правый участок открывает ворота терминала.'],
 ['co','⛰','Colorado','Тоннель меняет направление каждые три часа. Верхний правый участок открывает грунтовку.'],
 ['chi','⚓','Calumet · Chicago, IL','Разводной мост. Баржи останавливают движение. Иногда мост заедает.'],
 ['rail2','🚂','Промзона 2.0-TEST','Один переезд между шоссе и мастерской.'],
 ['pops','⛽','Pops Auto · 1994','Последняя смена перед сносом.']])
 D.sites[id]={i,n,d,loan:1,clients:1,cars:0,test:id!=='pops'};
 const climate=Z.climate={ice:[.67,.52,'Гололёд'],storm:[.35,.28,'Буран'],freeze:[.76,.72,'Мороз'],snow:[.9,.83,'Снег'],sun:[1.2,1,'Ясно'],plow:[1.1,1,'Дороги расчищены']};
 const state=()=>S().region||(S().region={planes:[false,false,false],offset:0,day:-1,plan:[],traffic:[]});
 Z.right=()=>Math.floor((now()+state().offset)/180)%2===1;
 Z.left=()=>state().override||((S().min%1440>=360&&S().min%1440<1260)?1:2);
 Z.rear=()=>S().site==='co'&&N.owns(1)&&S().set.rear;
 Z.flow=()=>S().site==='ca'?N.owns(5)?1.25:Z.left()/2:S().site==='ak'?(climate[state().sky]?.[0]||1):1;
 Z.blocked=(special=false)=>{
   const s=S();if(!s)return false;
   if(s.site==='rail2')return !!s.train;
   if(s.site==='co')return special&&(Z.rear()?state().pass>now():Z.right());
   const e=s.region?.event;return !!e&&now()<e.end&&now()>=e.start;
 };
 Z.trigger=(kind,index)=>{
   const z=state(),t=now();
   if(kind==='train'){if(!W.RL.rail()||S().train)return;if(S().trainDay!==S().day)W.RL.plan();S().trainPlan=S().trainPlan||[];S().trainPlan.unshift({t,dur:45,dir:-1});W.RL.tick();return}
   if(kind==='barrier'){z.override=3-Z.left();z.changed=t;return}
   if(kind==='reverse'){z.offset+=180;for(const q of S().street||[])q.cut=t;return}
   if(climate[kind]){z.sky=kind;S().weather=kind==='storm'?'blizzard':['sun','plow'].includes(kind)?'clear':'snow';return}
   if(kind==='client'){O.arrive({type:'client'});return}
   if(z.event&&kind!=='jam')return;
   if(kind==='plane'){
     const i=index??U.ri(0,2),landing=z.planes[i],dur=U.ri(72,102);
     z.event={kind,i,landing,start:t,end:t+dur};
   }else if(kind==='ship'||kind==='jam'){
     const jam=kind==='jam'||U.chance(.08);
     z.event={kind:'ship',jam,start:t,end:t+(jam?U.ri(180,2160):U.ri(32,74))};
   }
 };
 function tick(){
   const s=S(),z=state(),t=now(),id=s.site;
   if(z.day!==s.day){
     z.day=s.day;z.plan=[];delete z.override;
     if(id==='ak'||id==='chi'){
       const n=U.ri(0,3);
       for(let i=0;i<n;i++)z.plan.push(s.day*1440+U.ri(440+i*440,760+i*440));
       if(id==='ak')Z.trigger(U.pick(['ice','storm','freeze','snow','snow','sun','plow']));
     }
   }
   if(id==='ak')s.weather=z.sky==='storm'?'blizzard':['sun','plow'].includes(z.sky)?'clear':'snow';
   if(z.event&&t>=z.event.end){const e=z.event;if(e.kind==='plane')z.planes[e.i]=!e.landing;z.event=null}
   if(!z.event&&z.plan.length&&t>=z.plan[0]){z.plan.shift();Z.trigger(id==='ak'?'plane':'ship')}
   if(id==='ca'&&z.last!==Z.left()){z.changed=t;z.last=Z.left()}
   if(id==='co'&&Z.rear()&&t>=(z.meet||0)){z.meet=t+U.ri(90,280);z.pass=t+U.ri(5,12)}
   if(Z.blocked(true))for(const r of s.runs||[])if(r.until<=s.min+1){
     r.until=s.min+2;const p=W.P.byId(r.p);if(p)p.awayUntil=r.until;
     for(const d of r.cargo||[]){const j=s.orders[d.o]?.jobs.find(j=>j.id===d.j);if(j?.eta)j.eta.min=r.until}
   }
   if(!Z.blocked(true)&&z.taxis?.length){const o=s.orders[z.taxis.shift()];if(o&&o.stage==='ready'&&!o.clientHere&&!TR.taxiClient(o))o.vis=false}
   if(id==='co'&&s.street)for(const q of s.street)if(q.cut<=t)q.t0=-1e8;
 }
 Z.tick=tick;
 const plan=O.planDay;
 O.planDay=function(){if(S().site==='ak')tick();return plan.apply(this,arguments)};
 const start=G.newGame;
 G.newGame=function(...a){const s=start.apply(this,a);tick();return s};
 const step=G.step;
 G.step=function(dt){if(S()?.map&&D.sites[S().site]?.test)tick();return step.apply(this,arguments)};
 const arrive=O.arrive;
 O.arrive=function(a){
   const s=S(),id=s.site;
   if(id==='ca'&&!a.model&&a.type==='client'&&!a.extra){
     const k=Z.flow();if(k<1&&!U.chance(k))return;
     if(k>1&&U.chance(k-1))s.arrivals.unshift({...a,extra:true});
   }
   if(id==='ak'&&!a.model&&a.type==='client'&&N.owns(3)&&!a.airport&&U.chance(.35)){
      s.arrivals.unshift({...a,model:U.pick(['square','wagonette','workhorse','haul']),airport:true});
   }
   if(id==='ak'&&a.airport&&!a.model){
      a.model=U.pick(['square','wagonette','workhorse','haul']);a.airport=true;
   }
   if(id==='co'&&!a.fromQ&&!a.pops){
     a.fromLeft=Z.right();a.cut=now()+180-(now()+state().offset)%180-15;
     if(a.cut<=now())return;
   }
   if(id==='ak')a.outOfTown=true;
   if(a.fromLeft)TR.nextFrom=[.5,N.STREET+1.5];
   if(a.airport)TR.nextFrom=[164,17];
   if(id==='ca'&&a.extra)TR.nextFrom=[118,2];
   let r;try{r=arrive.apply(this,arguments)}finally{TR.nextFrom=null}
   if(id==='co'){const q=s.street?.find(q=>q.a===a);if(q)q.cut=a.cut}
   return r
 };
 const taxi=TR.taxiClient;
 TR.taxiClient=function(o){
   if(!Z.blocked(true))return taxi.apply(this,arguments);
   const z=state();(z.taxis||(z.taxis=[])).push(o.id);return true
 };
 Z.debug=()=>({ind3:['train'],rail2:['train'],co:['reverse','client'],ak:['plane','ice','storm','freeze','sun','snow','plow'],ca:['barrier','client'],chi:['ship','jam'],pops:['client']}[S().site]||[]);
 if(W.UI){W.UI.act.map613=d=>{Z.trigger(d.k);W.MOD.hide()}}
})(globalThis.WW);
