// All distances in map cells. Sky, roadside scenery and traffic share the world transform.
(function(W){
const {R,N,TR,regions:Z,flow:F}=W,pi=Math.PI;
function tools(c){
 const rect=(x,y,w,h,k)=>{c.fillStyle=k;c.fillRect(x,y,w,h)};
 const circle=(x,y,r,k)=>{c.fillStyle=k;c.beginPath();c.arc(x,y,r,0,7);c.fill()};
 const shape=(k,...pts)=>{c.beginPath();for(let i=0;i<pts.length;i+=2)c.lineTo(pts[i],pts[i+1]);c.closePath();c.fillStyle=k;c.fill()};
 const line=(k,w,...pts)=>{c.strokeStyle=k;c.lineWidth=w;c.beginPath();for(let i=0;i<pts.length;i+=2)c.lineTo(pts[i],pts[i+1]);c.stroke()};
 const sign=(x,y,s,a=1,k='#fff')=>{c.textAlign='center';c.font='bold '+a+'px monospace';c.fillStyle=k;c.fillText(s,x,y)};
 const glow=(x,y,r,k)=>{const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,k+'d0');g.addColorStop(1,k+'00');circle(x,y,r,g);circle(x,y,r*.22,'#fff5ba')};
 const roof=(x,y,w,h,k)=>{
  rect(x+.6,y+.7,w,h,'#17212c66');rect(x,y,w,h,k);
  for(let i=.4;i<w;i+=.7)rect(x+i,y,.09,h,'#0002');
  rect(x,y,w,.22,'#fff5');rect(x,y+h*.51,w,h*.49,'#0002');rect(x,y+h*.5,w,.17,'#fff5');
  for(let i=2;i<w-2;i+=4){
   const b=y+h*.28;
   if((i+x)%3<1){rect(x+i-.7,b-.6,2,2,'#0004');rect(x+i-.9,b-.8,1.8,1.8,'#acafa7');circle(x+i,b,.63,'#404746');circle(x+i,b,.22,'#979990')}
   else{rect(x+i-1,b-.5,2.6,1.1,'#494842');rect(x+i-.9,b-.46,2.4,.81,'#94b5be');rect(x+i+.2,b-.46,.12,.81,'#ebf3ed')}
  }
  for(let i=1;i<w-1;i+=3){rect(x+i,y+h-.4,1.9,.32,'#263b45');rect(x+i+.1,y+h-.4,1.5,.08,'#bbd2d1')}
 };
 const pine=(x,y,r,snow)=>{circle(x+.5,y+.6,r,'#13222a55');for(let i=0;i<9;i++){let a=i*2*pi/9;shape(i%2?'#29483e':'#3e6050',x,y,x+r*Math.cos(a),y+r*Math.sin(a),x+.6*r*Math.cos(a+.95),y+.6*r*Math.sin(a+.95))}circle(x-.12,y-.15,r*.5,snow?'#e9f1ee':'#607951')};
 return {rect,circle,shape,line,sign,glow,roof,pine}
}
const ground={ak:'#cbd9e0',ca:'#a79465',co:'#5b654a',chi:'#606163',pops:'#777472',rail2:'#67634c'};
R.districtBase=(c,s)=>{
 const m=s.map,id=s.site;if(!m.district)return;
 const {rect,circle,shape,line,sign,roof,pine}=tools(c),P=m.plots,w=N.W,y=N.STREET,r=W.U.mk(391);
 c.save();rect(-50,-50,w+100,y+50,ground[id]);
 for(let j=0;j<900;j++)circle(r()*w,r()*y,r()*.27,'#131f2b17');
 for(let j=0;j<P.c*P.r;j++){
   const [x,b,u,v]=N.plotRect(j);
   if(N.owns(j))continue;
   rect(x+.3,b+.3,P.pw-.6,P.ph-.6,['#0001','#fff1','#29374722'][j%3]);
   line('#26293188',.17,x+.2,b+.3,u-.3,b+.3,u-.3,v-.3);
   for(let i=0;i<P.pw-1;i+=2)rect(x+i,b,.25,.45,'#44474b');
   if(j%3===2){for(let i=0;i<4;i++){rect(x+3+i*4,b+11,3.6,.09,'#ddd4a0');rect(x+3+i*4,b+11,.1,4,'#ddd4a0')}}
 }
 if(id==='co'){
   for(const [x0,width] of [[-4,70],[120,42]])for(let j=0;j<84;j++){
     const x=x0+r()*width,b=7+r()*66,a=1.3+r()*4;
     shape('#413d3a',x-a,b,x-a*.6,b-a*.8,x+a*.45,b-a,x+a,b,x+.35*a,b+a,x-a*.7,b+.65*a);
     shape('#857867',x-a,b,x-a*.6,b-a*.8,x+a*.45,b-a,x+.1*a,b);
     shape('#665c50',x-a,b,x+.1*a,b,x+a*.45,b-a,x+a,b,x+.35*a,b+a);
   }
   for(let i=0;i<190;i++)pine(r()>.4?r()*65:122+r()*38,8+r()*66,.65+r()*1.1,false);
   rect(0,2,w,3.5,'#a28b68');for(let j of [2.6,4.45])rect(0,j,w,.37,'#866e57');
   rect(115,3,4,75,'#987e5c');rect(115.6,3,.3,75,'#80654c');rect(118,3,.3,75,'#80654c');
 }else if(id==='ca'){
   rect(-5,-20,180,29,'#547d89');
   for(let j=0;j<120;j++)rect(r()*w,r()*7,1+r()*4,.11,'#d2ebe850');
   for(let j=-1;j<170;j++){let b=6+Math.sin(j*.1);rect(j,b,1.1,5,'#ddc490');rect(j,b,1.1,.46,'#f4ecce')}
   for(let j=0;j<4;j++){const x=j<2?3+j*16:131+(j-2)*13;
      roof(x,16,11,21,j%2?'#b46144':'#d1b598');rect(x,40,11,10,'#6c6961');
      for(let i=0;i<3;i++)R.drawFake(c,R.fakeCar('lot'+j+i,s.year),x+2+3.4*i,44,pi/2)
   }
   rect(126,0,4,55,'#4e5050');for(let i=0;i<55;i+=4)rect(127.95,i,.12,2,'#e4c87a')
 }else if(id==='ak'){
   for(let i=0;i<120;i++)pine(r()>.35?r()*46:169+r()*28,15+r()*38,1+r(),true);
   roof(12,20,17,9,'#8b969b');roof(15,33,11,6,'#ad4834');rect(28,25,3,29,'#8b969c');
   for(let i=0;i<3;i++){circle(36+i*4.2,24,2,'#738490');circle(35.8+i*4.2,23.8,1.8,'#eef4f4')}
 }else if(id==='chi'){
   for(let j=0;j<6;j++){const x=j%2*15+2,b=2+16*Math.floor(j/2);roof(x,b,13,12,['#7f493c','#6b797f','#8a8476'][j%3]);circle(x+4,b+3,2,'#392f2b');circle(x+4,b+3,1.5,'#9e958a')}
   rect(121,-10,22,110,'#2c5663');
   for(let j=0;j<120;j++)rect(121+r()*20,r()*54,r()*2,.08,'#d0e6e62a');
   for(let j=0;j<15;j++)for(let i=0;i<3;i++){const x=144+i*5,b=j*3.3;rect(x,b,4.6,2.9,['#b85e39','#586975','#b09b66','#764940'][Math.floor(r()*4)]);for(let k=0;k<6;k++)rect(x+k*.8,b,.1,2.9,'#0003')}
   for(let y of [11,35]){
    rect(144,y-3,6,7,'#25292888');rect(144,y-3,5,6,'#d39b34');
    rect(137,y-1,17,2,'#313437');for(let i=0;i<16;i++)line('#f4b749',.22,137+i,y-.94,138+i,y+.94);
    for(let h of [-1,1])rect(137,y+h,17,.25,'#f4b749');
    rect(145,y-1.5,3,3,'#f5ce5e');rect(145.2,y-.98,1,2,'#253a46')
   }
 }else if(id==='pops'){
   for(let j=0;j<4;j++){roof(1,2+j*12,12,10,'#a06148');roof(79,2+j*12,12,10,'#7c8387')}
 }
 c.restore()
};
function airplane(c,i,x,y,a,run,t,scale){
 c.save();c.translate(x,y);c.rotate(a);c.scale(scale,scale);
 const {shape,rect,line,circle,sign,glow}=tools(c),k=['#cb4432','#276389','#eea82f'][i],h=['#fff4d9','#e6e9ea','#d1d8da'][i],span=[5.8,7,6.5][i],sweep=[0,.8,.25][i];
 c.shadowColor='#11263470';c.shadowBlur=4;c.shadowOffsetX=3;c.shadowOffsetY=4;
 for(const d of [1,-1]){
  c.save();c.scale(1,d);
  shape(h,-.8,.45,-.5-sweep,span-.3,-.25-sweep,span,.74-sweep,span,1.17-sweep,span-.26,1.55,1);
  line('#82929a',.09,-.36-sweep,span-.5,-.6,1.2);line(k,.6,-.49-sweep,span-.4,.97-sweep,span-.4);
  line(k,.14,-.4-sweep,span-1,1-sweep,span-1);
  shape(k,-4.8,0,-4.95,2.2,-4.2,2.18,-3.05,.3);
  if(i===2){rect(-3.9,1.8,7,.36,'#6b7274');rect(-3.5,1.84,6,.13,'#bec8ca')}
  c.restore()
 }
 c.shadowColor='transparent';
 shape('#7e929c',-5,-.2,-1.3,-.85,2.8,-.82,3.9,-.43,4.15,0,3.9,.43,2.8,.82,-1.3,.85,-5,.2);
 shape(h,-5,-.19,-1,-.74,2.8,-.71,4,-.28,4,.28,2.8,.71,-1,.74,-5,.19);
 shape(k,-5,-.18,-1,.12,3.8,.22,2.7,.68,-2,.42,-5,.18);
 shape('#203e50',1.5,-.61,2.32,-.53,2.73,0,2.32,.53,1.5,.61);
 line('#ced7d7',.1,1.55,0,2.72,0);
 for(let j=0;j<3;j++)for(let d of [-1,1])rect(.65-j*.7,d*.51-.13,.5,.26,'#285064');
 rect(-4.94,-.11,1.9,.22,k);sign(-2.5,.13,['N81','N52','N09'][i],.37,'#303945');
 for(const yy of i===1?[-2.5,2.5]:[0]){
   const xx=i===1?2.85:4.18;
   if(yy){rect(-.77,yy-.43,3.3,.86,k);rect(-.6,yy-.33,2.3,.66,h)}
   circle(xx-.21,yy,.36,k);line('#18262f',.16,xx,yy-1.32,xx,yy+1.32);
   if(run){const f=Math.cos(t*.047);line('#d3dce6aa',.32,xx+.09,yy-1.52*f,xx+.09,yy+1.52*f);rect(xx-.12,yy-1.42,.25,2.84,'#6d839855')}
 }
 if(run){glow(.2-sweep,span,.75,'#42e373');glow(.2-sweep,-span,.75,'#ff2918');if(t%940<150)glow(-3,0,1,'#ff260e')}
 c.restore()
}
let nextSound=0;
function sound(kind,p){
 const A=W.A;if(!kind||!A?.on||!W.UI.speed||W.MOD.open||performance.now()<nextSound)return;
 const ac=A.ctx();if(!ac||ac.state!=='running')return;
 const t=ac.currentTime;
 function note(f,end,d,v,type='sine',delay=0){
   const o=ac.createOscillator(),g=ac.createGain(),at=t+delay;
   o.type=type;o.frequency.setValueAtTime(f,at);o.frequency.linearRampToValueAtTime(end,at+d);
   g.gain.setValueAtTime(0,at);g.gain.linearRampToValueAtTime(v,at+.06);g.gain.linearRampToValueAtTime(0,at+d);
   o.connect(g);g.connect(A.master());o.start(at);o.stop(at+d+.05)
 }
 nextSound=performance.now()+460;
 if(kind==='plane'){const f=66+65*p;note(f,f+5,1,.09,'triangle');note(f*2,f*2.1,1,.035);note(f+8,f+10,1,.052,'triangle')}
 if(kind==='work'){note(51,60,.85,.09,'triangle');note(122,110,.68,.026,'sawtooth');note(870,840,.18,.028)}
 if(kind==='ship'){note(106,100,2,.14);note(158,153,2,.08);note(562,560,.6,.05,'triangle',.2);nextSound+=5200}
 if(kind==='switch'){note(700,710,.2,.06);note(455,455,.3,.04,'sine',.32);nextSound+=1500}
}
const base=R.afterWorld;
R.afterWorld=function(c,s){
 base.apply(this,arguments);
 const z=s.region,id=s.site;if(!z||id==='ind3')return;
 const {rect,circle,shape,line,sign,glow,roof,pine}=tools(c);
 const e=z.event,t=TR.abs(),st=N.STREET,w=N.W,tm=performance.now(),blink=tm%700<350;
 const lang=W.I18n.language,L=(ru,en,es,uk)=>({ru,en,es,uk})[lang]||en;
 const lamp=(x,y,red)=>{rect(x-.6,y-.65,1.2,1.3,'#211e21');glow(x,y,1.3,red?'#ff271e':'#4adc74')};
 const label=(x,y,str)=>{const d=str.length*.62+2;rect(x-d/2,y-1.6,d,2.4,'#131c27ee');rect(x-d/2,y+.65,d,.17,'#f4b841');sign(x,y,str,1.02,'#ffe2a3')};
 c.save();
 if(id==='co'){
   rect(0,st+3,w,22,'#55543e');rect(0,st,w,3,'#393b3c');rect(122,st+3,31,4,'#454641');
   const wood=W.U.mk(746);for(let j=0;j<112;j++)pine(wood()*w,st+8+wood()*16,.8+wood()*1.8,false);
   for(let j=0;j<7;j++)line('#bdb7a5',.13,123+j*4,st+6.5,125+j*4,st+4.2);
   rect(0,st-4,21,11,'#524d44');rect(0,st,22,3,'#121619');
   for(let d of [-1,1]){rect(16,st+1.5+d*2.7-1,6,2,'#908b80');for(let j=0;j<6;j++)rect(21,st+1.5+d*(1.7+j*.34),1,.18,'#322a25')}
   for(let i=0;i<4;i++)circle(5+i*4,st+.28,.18,'#ffcf69');
   const d=F.sign(s),remain=180-(t+z.offset)%180,clearing=z.traffic.some(a=>a.d!==d)||remain<14;
   lamp(23,st-1,d<0||clearing);lamp(135,st-1,d>0||clearing);
   label(79,st+6,L('Реверс','Tunnel','Túnel','Реверс')+' '+(clearing?'●':d>0?'→':'←')+' '+Math.ceil(remain)+' min');
   if(remain<2)sound('switch');
   if(Z.rear()){const wait=z.pass>t;for(let j=0;j<2;j++)R.drawFake(c,R.fakeCar('back'+j,s.year),wait?110+j*5:j?w-(t*6)%w:(t*6)%w,3+j*1.5,j?pi:0)}
 }
 if(id==='ca'){
   const n=z.split||Z.left(),job=z.work;
   rect(0,st,w,12,'#383b3c');
   for(let j=0;j<4;j++)for(let i=1;i<w;i+=6){
     const y=st+3*j,d=j<n?-1:1;
     rect(i,y,3,.1,'#dbd8bf');
     if(i%30===1&&!(j===1&&job)){line('#aaa',.15,i,y+1.5,i+2*d,y+1.5);line('#aaa',.17,i+1.3*d,y+1,i+2*d,y+1.5,i+1.3*d,y+2)}
   }
   for(let i=0;i<w;i+=1.6){
     const u=job?Math.max(0,Math.min(1,(job.x-i+4)/8)):0,y=st+3*(n+(job?job.target-n:0)*u);
     rect(i,y-.27,1.54,.7,'#15181980');rect(i,y-.3,1.52,.46,'#aba698');rect(i,y-.28,1.52,.14,'#f8e9ce');rect(i+.16,y-.25,.15,.25,'#ffaf25')
   }
   if(job){
     const x=job.x,y=st+4.5;
     c.save();c.translate(x,y);
     for(let d of [-1,1])for(let u of [-3.2,-2.1,2.1,3.2])rect(u-.4,d*1.38-.24,.9,.48,'#1b1a1b');
     rect(-4.75,-1.37,9.5,2.74,'#efa72d');rect(-2.7,-1.08,5.4,2.16,'#55504a');
     for(let j=0;j<11;j++)rect(-2.48+j*.46,-.97,.23,1.94,'#b6a89a');
     for(let d of [-1,1]){
       rect(d*3.8-.77,-1.19,1.54,2.38,'#ffe470');rect(d*4.24-.23,-1.07,.46,2.14,'#284458');
       for(let j=0;j<5;j++)line('#312922',.2,d*4.7,-1.24+j*.51,d*4.4,-.97+j*.51);
       if(blink===(d>0))for(let v of [-1,1])glow(d*3.22,v*.85,1.75,'#ff9200')
     }
     c.restore();label(Math.min(w-18,Math.max(18,x)),st-1.5,L('Смена полос','Barrier transfer','Cambio de carril','Зміна смуг')+' · '+job.target+' ←');sound('work')
   }
   lamp(127,53,!N.owns(5));label(128,st+15,'← '+n+'    '+Math.round(Z.flow()*100)+'%    '+(4-n)+' →');
 }
 if(id==='ak'){
   rect(-10,61,w+20,27,'#d8e2e6');rect(0,st,w,6,'#545d64');
   for(let j=0;j<w;j+=5){rect(j,58,2.4,.12,'#fff');if(j%25===0)for(let y of [56.5,59.5])line('#d9e2e4',.16,j,y-.55,j+1,y,j,y+.55)}
   rect(1,3,w-2,8,'#495058');sign(13,8,'09',2);sign(w-13,8,'27',2);
   for(let j=2;j<w;j+=5){if(j>14&&j<w-14)rect(j,7,3,.15,'white');for(let y of [3.2,10.7])circle(j,y,.13,'#fbe987')}
   for(let j=0;j<8;j++){rect(4+j*.8,4,.4,6,'white');rect(w-11+j*.8,4,.4,6,'white')}
   rect(50.5,11,8,56,'#82898a');rect(32,63,45,5,'#84898d');line('#eac44e',.17,54.5,7,54.5,65.5);line('#eac44e',.15,35,65.5,75,65.5);
   for(let x of [50,59]){for(let y of [54,62])lamp(x,y,!!e&&blink);if(e)for(let j=0;j<10;j++)rect(x,55+j*.6,.3,.6,j%2?'#ff4937':'white')}
   for(let i=0;i<3;i++){
     const x=35+i*19.5;roof(x-8.9,69,17.8,16,['#6e8791','#af5342','#74848b'][i]);
     rect(x-7.4,69,14.8,10,'#38414a');rect(x-7,69,14,9,'#7c8385');rect(x-2,68,4,1,'#939691');
     if(e?.i===i){
       let p=(t-e.start)/(e.end-e.start);if(e.landing)p=1-p;
       const pts=[[0,x,74],[.09,x,65.5],[.21,54.5,65.5],[.68,54.5,49],[.84,54.5,7],[1,w+12,7]];
       for(let j=1;j<pts.length;j++)if(p<=pts[j][0]){
         const [u,a,b]=pts[j-1],[v,X,Y]=pts[j],f=(p-u)/(v-u);
         airplane(c,i,a+(X-a)*f,b+(Y-b)*f,Math.atan2(Y-b,X-a)+(e.landing?pi:0),true,tm,1+Math.max(0,p-.91)*4);break
       }
       sound('plane',p);label(54,51,L(e.landing?'Прилёт':'Вылет',e.landing?'Arrival':'Departure',e.landing?'Llegada':'Salida',e.landing?'Приліт':'Виліт')+' H'+(i+1)+' · '+Math.ceil(e.end-t)+' min')
     }else if(!z.planes[i])airplane(c,i,x,74,-pi/2,false,tm,1);
     sign(x,80,'H-'+(i+1),1.35)
   }
   const fog=c.createLinearGradient(0,77,0,85);fog.addColorStop(0,'#d7e4ed00');fog.addColorStop(1,'#d7e4ed');rect(0,77,w,8,fog);
   lamp(165,17,!N.owns(3));label(153,15,'GATE 3');label(96,65,W.I18n.text(Z.climate[z.sky]?.[2]||''));
 }
 if(id==='chi'){
   rect(0,61,w,23,'#63615b');rect(121,-8,22,104,'#2e5663');
   for(let j=0;j<95;j++)rect(122+(j*17+t*.05)%18,j*13%84,1+j%3,.09,'#93b9c344');
   for(let i=0;i<8;i++)roof(i*15,65,13,12,i%2?'#925747':'#757d7b');
   const up=e?Math.min(1,(t-e.start)/5,(e.end-t)/5):0;
   for(const d of [-1,1]){
     const x=132+d*11;
     rect(x,st-1,-d*11*(1-up),8,'#434345');rect(x,st+3,-d*11*(1-up),.12,'#fbce45');
     for(const a of [-1,6]){
       for(let j=0;j<6;j++){const x0=x-d*j*1.8*(1-up);line('#ce7242',.34,x0,st+a,x0-d*.86*(1-up),st+a+.94,x0-d*1.8*(1-up),st+a)}
       rect(x-1.1,st+a-1,2.2,3,'#753e29');circle(x,st+a+.4,.65,'#d4884a')
     }
     lamp(x+d*2,st-.9,!!e);if(e)for(let j=0;j<10;j++)rect(x+d*2,st+j*.6,.28,.6,j%2?'#f34':'white')
   }
   if(e){
     const y=(t-e.start)*115/Math.min(e.end-e.start,70)-18;
     shape('#1b3034',126,y-15,138,y-15,138,y+10,136,y+14,132,y+17,128,y+14,126,y+10);
     rect(126.5,y-14,11,23,'#98523d');rect(127,y-13,10,5,'#efe1c3');rect(128,y-12,8,1,'#243740');circle(132,y-10,1,'#36404a');
     for(let j=0;j<9;j++){let x=127+j%3*3.4,b=y-7+Math.floor(j/3)*5.6;rect(x,b,3.1,5.2,['#748c90','#deb34d','#914b39','#527984'][j%4]);for(let h=0;h<5;h++)rect(x+.2+h*.58,b,.12,5,'#0003')}
     if(e.jam&&t-e.start>10){let x=Math.min(117,81+3*(t-e.start-10));R.drawFake(c,R.fakeCar('crew',s.year,{body:/pickup/,color:'#d8a441'}),x,st-3,0);glow(x,st-3,blink?1.4:.5,'#ffa500');if(x===117)for(let i=0;i<2;i++){circle(119+i,st-2,.48,'#dd7329');circle(119+i,st-2,.29,'#ffde62')}}
     label(130,st-5,(e.jam?L('Ремонт моста','Bridge repair','Reparación','Ремонт мосту'):L('Развод моста','Bridge lift','Puente abierto','Міст піднято'))+' · '+Math.ceil(e.end-t)+' min');sound('ship')
   }
 }
 if(id==='pops'&&s.map.district){
   rect(0,57,92,13,'#746f67');for(let j=0;j<8;j++)roof(j*12,59,11,10,j%2?'#913e31':'#7b8585');
   for(let i=0;i<14;i++)rect(48+i*1.8,49,1.8,.5,i%2?'#ffb41b':'#292e33');
   label(60,47,'DEMOLITION · 1994');
 }
 for(const a of z.traffic||[]){
   const car=R.fakeCar('flow'+a.key,s.year,{traffic:true}),b=st+1.5+a.y*3,angle=(a.d>0?0:pi)+(a.to==null?0:a.d*Math.sign(a.to-a.y)*.23);
   R.drawFake(c,car,a.x,b,angle);if(W.TM.lit(s.min))R.carLights(c,a.x,b,angle,car);
   if(a.to!=null&&blink)glow(a.x-1.8*a.d,b+Math.sign(a.to-a.y)*.8,.7,'#ffb12c')
 }
 if(F.active(s)){TR.draw(c,s);R.flowDepartures?.(c,s,t)}
 if(id==='co'){
   rect(0,st-1,20,5,'#514e42');
   for(let j=0;j<13;j++){circle(j*1.47,st+1+Math.sin(j)*1.24,1.4,'#686353');pine(j*1.45,st+Math.sin(j)*1.5,1+j%3*.3,false)}
   rect(19.7,st-1,1,5,'#a99f88');rect(20.7,st,.4,3,'#302e29')
 }
 if(id==='ak'&&z.sky==='storm')rect(0,0,w,84,'#edf7ff77');
 c.restore()
}
})(globalThis.WW)
