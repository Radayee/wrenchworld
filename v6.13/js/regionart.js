(function(W){
 const {R,N,TR,regions:Z}=W,pi=Math.PI;
 const prev=R.afterWorld;
 R.afterWorld=function(c,s){
   prev.apply(this,arguments);
   const id=s.site,z=s.region;if(!z||id==='ind3')return;
   const t=TR.abs(),e=z.event,st=N.STREET,w=N.W,blink=Math.sin(performance.now()/130)>0;
   c.save();
   const box=(x,y,a,b,k)=>{c.fillStyle=k;c.fillRect(x,y,a,b)};
   const dot=(x,y,r,k)=>{c.fillStyle=k;c.beginPath();c.arc(x,y,r,0,7);c.fill()};
   const text=(x,y,str,k='#fff',size=1)=>{c.font='bold '+size+'px monospace';c.textAlign='center';c.fillStyle=k;c.fillText(W.I18n.text(str),x,y)};
   const car=(x,y,a,key,pickup=false)=>R.drawFake(c,R.fakeCar('r'+key,s.year,pickup?{body:/pickup/,color:'#de982b'}:{traffic:true}),x,y,a);
   const road=(x,y,a,b)=>{box(x,y,a,b,'#46494b');for(let j=3;j<b;j+=3)for(let i=x;i<x+a;i+=5)box(i,y+j,2,.09,'#d6ccab')};
   const lamp=(x,y,red)=>{box(x-.65,y-.65,1.3,1.3,'#222');dot(x,y,.42,red?'#f43':'#5f9');dot(x,y,1,red?'#ff331133':'#44ff7733')};
   function stream(lane,dir,speed,stop){
     const y=st+1.5+lane*3;
     for(let j=0;j<9;j++){
       let x=((t*speed+j*(w+18)/9)%(w+18))-9;
       if(dir<0)x=w-x;
       if(stop&&x>stop-3&&x<stop+4)continue;
       if(e&&stop&&x>stop)continue;
       car(x,y,dir>0?0:pi,j+lane*9);
     }
     if(e&&stop)for(let j=0;j<Math.min(8,1+Math.floor((t-e.start)/7));j++)car(stop+5.5*j,y+3,pi,30+j);
   }
   if(id==='ca'){
     road(0,st,w,12);
     const n=Z.left(),p=Math.min(1,(t-z.changed)/32),x=p*w;
     for(let j=0;j<4;j++)stream(j,j<n?-1:1,2.5+j*.23);
     for(let i=0;i<w;i+=2){const y=st+3*(i<x?n:3-n);box(i,y-.22,1.94,.44,'#878278');box(i,y-.2,1.9,.18,'#ddd4bc')}
     if(p<1){box(x-4,st+3,8,3,'#dfad32');box(x+1,st+3.25,1.7,2.5,'#32495c');for(let i=-3;i<1;i++)box(x+i,st+3,.35,3,'#49391b')}
     box(116,1,4,54,'#565759');box(113,52,7,3,'#565759');lamp(112,53,!N.owns(5));
     text(85,st+14,'← '+n+'  /  '+(4-n)+' →    '+Z.flow()*100+'%');
     for(let i=0;i<16;i++){const x=5+i*9;dot(x,st+17,1.5,'#334831');dot(x-.7,st+16.7,.87,'#69803f')}
   }
   if(id==='ak'){
     box(0,0,w,19,'#dce6ed');box(0,19,67,36,'#d5e3ec');box(163,19,w-163,36,'#d5e3ec');box(0,61,w,25,'#dae6ec');
     for(let i=0;i<46;i++){let x=i*37%43,y=17+i*73%37;dot(x,y,1,'#526d67');dot(x-.25,y-.2,.74,'#a3b7ba')}
     road(1,4,w-2,6);for(let i=0;i<8;i++)box(3+i*.55,4.4,.29,5.2,'white');text(12,8,'09');
     box(51,10,7,58,'#7b8489');box(35,64,39,4,'#7b8489');road(51,55,7,6);
     for(let y=11;y<65;y+=2)box(54.45,y,.1,1.8,'#e0c05e');
     for(const x of [49,60]){lamp(x,54,!!e);lamp(x,62,!!e);if(e)for(let j=0;j<8;j++)box(x,55+.75*j,.28,.75,j%2?'#c23':'white')}
     stream(0,-1,2.1*Z.climate[z.sky][1],64);
     text(80,64,Z.climate[z.sky][2],'#294257',1.4);
     box(163,17,4,38,"#727a7e");box(156,16,7,3,'#404951');text(159.5,18,'GATE 3');lamp(156,18,!N.owns(3));
     function plane(i,x,y,a){
       c.save();c.translate(x,y);c.rotate(a);c.scale([.8,1,.93][i],1);
       const k=['#c14831','#23537c','#e8b536'][i],snow='#f6f5ea';
       box(-.95,-5,1.7,10,'#28354144');box(-.85,-5.8,1.65,11.6,snow);
       for(const d of [-1,1]){box(-.85,d*5-.4,1.65,.8,k);if(i===1){box(-.9,d*2-.43,2.9,.86,k);box(2,d*2-1.1,.18,2.2,'#333')}}
       box(-4,-2,1.1,4,k);box(-4,-.46,6.6,.92,snow);box(-2,-.8,5,1.6,snow);dot(3,0,.8,k);box(.8,-.69,1.1,1.38,'#263f52');box(-4,-.12,4,.24,k);
       if(i!==1)box(3.8,-1.4,.17,2.8,'#374451');if(i===2){box(-2,-4.8,.55,9.6,k);box(-4,-2,2,.25,k);box(-4,1.75,2,.25,k)}
       c.restore()
     }
     for(let i=0;i<3;i++){
       const hx=36+i*18.5;
       box(hx-8,69,16,16,'#36404c');box(hx-7,69,14,13,'#78858c');box(hx-8,77,16,9,'#aebdc8');text(hx,80,'HANGAR '+(i+1),'#3b4952');
       if(e?.i===i){let p=(t-e.start)/(e.end-e.start);if(e.landing)p=1-p;
         const pts=[[0,hx,73],[.1,hx,66],[.24,54.5,66],[.69,54.5,47],[.84,54.5,7],[1,w+10,7]];
         for(let j=1;j<pts.length;j++)if(p<=pts[j][0]){
           let [u,x,y]=pts[j-1],[v,X,Y]=pts[j],f=(p-u)/(v-u);
           plane(i,x+(X-x)*f,y+(Y-y)*f,Math.atan2(Y-y,X-x)+(e.landing?pi:0));break
         }
       }else if(!z.planes[i])plane(i,hx,73,-pi/2)
     }
     const fog=c.createLinearGradient(0,76,0,82);fog.addColorStop(0,'#dae6ec00');fog.addColorStop(1,'#dae6ec');box(0,76,w,7,fog);
     if(z.sky==='storm')box(0,0,w,82,'rgba(236,247,255,.48)');
   }
   if(id==='co'){
     for(let i=0;i<55;i++){const x=i*41%61,y=i*59%74;dot(x,y,4,'#534e49');dot(x-1,y-1,3.5,'#80786d')}
     if(N.owns(1)){box(115,3,4,75,'#977654');lamp(116,6,!Z.rear())}
     box(0,2,w,3.6,'#977654');road(0,st,w,3);box(0,st+3,w,3,'#786b57');box(121,st+3,30,4,'#555');
     box(13,st-3,8,9,'#88837a');box(14,st-.4,7,4,'#191e22');lamp(22,st-.8,!Z.right());lamp(135,st-.8,Z.right());
     stream(0,Z.right()?1:-1,2.5);
     if(Z.rear()){const wait=z.pass>t;car(wait?109:(t*.85)%w,wait?3:4,0,74);car(wait?114:w-(t*.85)%w,wait?4.7:4,pi,75)}
     if(Z.blocked(true))for(let i=0;i<(s.vq||[]).length;i++)car(125+6*i,st+5,pi,80+i,true);
     text(81,st+5.1,(Z.right()?'→ ':'← ')+Math.ceil(180-(t+z.offset)%180)+' min');
   }
   if(id==='chi'){
     box(122,0,20,82,'#375861');for(let i=0;i<69;i++)box(122+i*29%17,i*17%80,.7+i%3,.1,'#78989a');
     const up=e?Math.min(1,(t-e.start)/6,(e.end-t)/6):0;
     for(const d of [-1,1]){const x=132+d*10;box(x,st,-d*10*(1-up),6,'#717276');for(let j=0;j<12;j++)box(x-d*j*.8*(1-up),st,.13,6,'#353b3b');lamp(x+d,st-.8,!!e)}
     if(e){
       const y=(t-e.start)*96/Math.min(80,e.end-e.start)-9;
       box(128,y-9,8,19,'#253641');dot(132,y+9,4,'#253641');box(128.4,y-8,7.2,4,'#eeeece');
       for(let j=0;j<6;j++)box(128.6+j%2*3.5,y-3+Math.floor(j/2)*4,3.2,3.8,['#aa513b','#aa8847','#668396'][j%3]);
       if(e.jam&&t-e.start>12){const cx=Math.min(120,80+(t-e.start-12)*2);car(cx,st-3,0,96,true);dot(cx,st-3,.6,blink?'yellow':'orange');if(cx===120)for(let j=0;j<2;j++){dot(120+j,st-1,.45,'#e68d32');dot(120+j,st-1,.26,'#ffda51')}}
     }
     stream(0,-1,2,146);
   }
   if(id==='pops'){
     for(let j=0;j<6;j++){
       const x=43+j*13;
       box(x,65,12,12,'#774d42');box(x+.35,65.4,11.3,11.2,'#908980');box(x+1,67,3,3,'#686663');
       for(let i=0;i<5;i++)box(x+.7+i*2.2,65,1.2,.3,'#b9c8cb');
     }
     box(67,45,23,.55,'#c0472d');text(79,44.9,'POPS  •  GAS & SERVICE','#ffdd85',1.25);
     for(const x of [62,65]){box(x,49,1.6,3,'#b73725');box(x,49,1.6,1.4,'#eee4cf');box(x+.2,49.2,1.2,.6,'#303339')}
     box(64,62,26,4,'#efc259');text(77,64.6,'DEMOLITION  •  1994','#332c22',1.65);
   }
   c.restore()
 };
})(globalThis.WW);
