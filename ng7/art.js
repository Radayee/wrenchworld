// NG 7: X forward, Y right, metres. No vehicle state mutations.
(function({R,D,U,B}){
const A=R.art, tier=window.NG, cache=new Map();
// rear glass edge, cowl, half greenhouse, corner radius, rear/front glass length, wheelbase
const shape={
covxj:[-1.46,1.02,.672,.075,.42,.5,2.87],
bug:[-1.15,.79,.49,.34,.24,.26,2.4],
firebolt:[-1.66,.67,.676,.18,.68,.49,2.74],
skarv9:[-1.88,1.02,.676,.18,.8,.55,2.67],
haul:[-.47,.97,.66,.09,.13,.37,2.85],
belrey:[-1.29,1.07,.69,.24,.4,.43,2.92],
chief:[-1.89,.99,.715,.075,.23,.37,2.58],
wapiti:[-2.04,.96,.696,.15,.42,.44,2.77],
roadster:[-.99,.71,.61,.29,.16,.44,2.27],
modela:[-1.44,.43,.51,.11,.13,.14,2.63]};
const sides=[-1,1],dark='#13191d',steel='#525e63',silver='#c5cacc';
function render(c,car,o,exterior){
if(car.model==='covxj')return R.xj(c,car,o,exterior);
const id=car.model,m=D.models[id],h=m.L/2,v=m.W/2,[a,b,w,r,rg,fg,wb]=shape[id],
 bug=id==='bug',old=id==='modela',ta=id==='firebolt',saab=id==='skarv9',jag=id==='covxj',bel=id==='belrey',mx=id==='roadster',truck=id==='haul',jeep=id==='chief',eagle=id==='wapiti',
 trim=ta?'#d7aa54':jeep||saab||mx?'#2b3033':silver,
 gone=k=>!exterior&&A.gone(car,k),off=k=>!exterior&&A.off(car,k),wired=!gone('wiring'),col=k=>A.col(car,k),
 split=!/^(bug|firebolt|modela|roadster|haul)$/.test(id),taper=bug||old ? .17:ta ? .085:mx ? .065:jag ? .018:.04;
function fill(f){c.fillStyle=f;c.fill()}
function box(x,y,l,d,f,q=.01){A.rr(c,x,y,l,d,q);fill(f)}
function line(f,t,...p){c.beginPath();c.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);c.strokeStyle=f;c.lineWidth=t;c.stroke()}
function wire(x,y,s){if(!wired)return;for(let i=0;i<2;i++){line(i?'#cf5940':'#ecb14b',.016,x,y+i*.024,x+s*.087,y+.04+i*.035,x+s*.16,y-.033+i*.06);box(x+s*.16-.019,y-.05+i*.06,.038,.036,'#dbca99')}}
function grad(y,d,stops){let g=c.createLinearGradient(0,y,0,y+d);for(let [x,f] of stops)g.addColorStop(x,f);return g}
function panel(k,x,y,l,d,rad,extra,path){
 if(off(k))return;
 const p=car.body?.[k]||(exterior&&car.rust?.farch?.r>15?{dent:100,paint:48,rust:car.rust.farch.r}:null),base=col(k)||car.color,rand=U.mk((car.seed||1)+D.panelIds.indexOf(k)*7837),paint=t=>R.shade(base,t);
 c.save();const outline=path||(()=>A.rr(c,x,y,l,d,rad));outline();c.clip();
 fill(grad(y,d,tier===1?[[0,paint(-.26)],[.46,paint(.13)],[1,paint(-.3)]]:tier===2?[[0,paint(-.42)],[.07,paint(.18)],[.16,paint(.05)],[.55,paint(.17)],[.94,paint(-.13)],[1,paint(-.44)]]:[[0,paint(-.56)],[.04,paint(.26)],[.13,paint(.04)],[.4,paint(.19)],[.69,paint(-.03)],[.87,paint(.09)],[1,paint(-.45)]]));
 if(p?.paint<60)box(x,y,l,d,'rgba(202,198,179,'+(.42*(1-p.paint/60))+')');
 if(extra)extra();
 if(tier===3){
  let glint=c.createLinearGradient(x,y,x+l*.4,y+d);
  for(const [stop,color] of [[0,'#c5e3ff10'],[.31,'#c5e3ff16'],[.32,'#0d1e2816'],[.55,'#0d1e2816'],[.8,'#c5e3ff14'],[1,'#11212b20']])glint.addColorStop(stop,color);
  box(x,y,l,d,glint);
  if(car.detail>=.5)line('#ffffff20',.032,x,y+d*.24,x+l,y+d*.06)
 }
 if(p&&(p.rust>15||p.dent<89||p.paint<65))A.wear(c,p,outline,[x,y,x+l,y+d],rand);
 if(car.detail<.4){box(x,y,l,d,'rgba(111,87,52,'+(.4-car.detail)+')');for(let i=0;i<22;i++)box(x+l*rand(),y+d*rand(),.06,.03,'#64432254')}
 outline();c.strokeStyle='#090e13bc';c.lineWidth=.029;c.stroke();c.restore()
}
function glass(x,y,l,d,q=.055){
 box(x,y,l,d,trim,q);box(x+.016,y+.016,l-.032,d-.032,gone('glass')?'#101416':grad(y,d,[[0,'#12181c'],[.47,tier===1?'#314354':'#233441'],[1,'#11181b']]),q);
 if(tier>1&&!gone('glass'))line('#c7e2f335',.024,x+.036,y+.075,x+l-.034,y+d*.33)
}
c.save();c.lineJoin='round';
if(!o.noShadow)box(-h+.1,-v+.09,2*h-.09,2*v-.06,o.lift?'#0003':'#0006',r+.04);
if(!bug&&!old&&!mx&&!D.panelIds.some(off))box(-h+.135,-v+.094,h*2-.27,2*v-.188,R.shade(car.color,-.29),r);
if(!exterior&&(D.panelIds.some(off)||gone('wheels'))){
 box(-h+.11,-w+.025,2*h-.22,2*w-.05,steel,r);
 box(a,-w+.06,b-a,2*w-.12,'#262c2f');
 for(const s of sides){
  box(a,s*(w+.045)-.065,b-a,.13,steel);
  for(let x=a+.08;x<b;x+=.2)box(x,s*(w+.045),.05,.034,dark);
  for(let j=1;j<5;j++)box(a+.1,s*j*.094,b-a-.2,.025,steel);
  for(const f of sides){
   let x=f*wb/2,y=s*(v-.116);
   if(!gone('wheels'))A.tire(c,x,y,.64,.21);
   else{
    box(x-.125,y-.085,.25,.17,'#c58b30');
    if(!gone(f>0?'fsusp':'rsusp')){
     box(x-.09,y-.05,.18,.1,steel);
     if(!gone('discs'))box(x-.164,y-.026,.328,.052,silver);
     if(!gone('brakes'))box(x-.139,y-.059,.078,.11,'#923f26')
    }
   }
  }
 }
}
if(exterior||(!D.panelIds.some(off)&&!gone('wheels')))for(const s of sides)for(const f of sides)A.tire(c,f*wb/2,s*(v-.116),.64,.21);
if(mx||(!exterior&&(off('roof')||['dfl','dfr','drl','drr'].some(off)))){
 if(!gone('interior')){
  for(let s of sides){
   let leather=mx?'#b98048':jag?'#b99870':A.intCol(car);
   A.seat(c,b-fg-.29,s*w*.48,.51,w*.73,leather);
   if(split||bel)A.seat(c,a+rg+.26,s*w*.48,.46,w*.72,leather);
  }
  box(b-fg-.04,-w+.04,.18,2*w-.08,dark);c.beginPath();c.arc(b-fg-.04,-.31,.144,0,7);c.lineWidth=.032;c.strokeStyle='#08090a';c.stroke()
 }else{wire(b-.28,-.36,-1);wire(a+.15,.13,1)}
}
for(const f of sides){
 const front=f>0,k=front?'hood':'trunk',x=front?b:-h+.106,l=front?h-b-.106:h+a-.106,motor=front!==bug,open=motor&&o.hood,ww=old&&front ? .38:w;
 if(!exterior&&(off(k)||open)){
  box(x,-ww,l,2*ww,steel,r);box(x+.055,-ww+.065,l-.11,2*ww-.13,dark,r);
  if(motor){
   if(!gone('block')){
    if(!gone('head'))A.engine(c,car,x+l/2,0,l*.62,ww*1.13,bug?'flat4':A.kind(m));
    else{box(x+l*.24,-.2,l*.52,.4,steel);for(let i=0;i<4;i++)box(x+l*(.28+i*.117),-.08,.096,.16,dark,.047)}
   }else wire(x+.15,-.18,1);
   if(!bug)A.radiator(c,car,x+l-.14,-ww+.1,ww-.1);
   A.battery(c,car,x+.13,ww-.22)
  }else if(!truck&&l>.64&&!gone('wheels'))A.spare(c,x+l/2,0,.52,.52);
  if(open&&!off(k))panel(k,front?x:x+l-.107,-ww,.107,2*ww,.04)
 }else if(truck&&!front){
  box(x,-w,l,w*2,R.shade(car.color,-.39));for(let i=-5;i<=5;i++)box(x+.06,i*.108,l-.12,.033,'#ffffff35');
  for(let s of sides)box(-wb/2-.34,s*w-.15,.68,.3,R.shade(car.color,-.16),.13);
  panel(k,x,-w,.095,w*2,.03)
 }else panel(k,x,-ww,l,ww*2,bug ? .36:r,()=>{
  if(bug&&front){
    for(let s of sides)line('#39231297',.018,x+.05,s*.375,x+l*.61,s*.304,x+l*.9,s*.115);
  }
  if(front&&ta){
   c.fillStyle='#d8a343';
   for(let s of sides)for(let j=0;j<6;j++){c.beginPath();c.moveTo(x+.42+j*.094,0);c.lineTo(x+.59+j*.098,s*(.33+j*.047));c.lineTo(x+.6+j*.084,s*.18);c.fill()}
   line('#d8a343',.048,x+.62,0,x+1.04,0,x+.98,-.07);
   box(x+.29,-.121,.39,.242,'#141419',.052)
  }else if(!front&&bug){for(let j=0;j<6;j++)box(a-.34+j*.046,-.28,.018,.56,dark)}
  else if(front&&(bug||old||bel))box(x,0,l,.02,silver);
  else if(front)for(let s of sides)line('#ffffff38',.018,x,s*ww*.79,x+l*.88,s*ww*.57);
  if(!front&&(ta||saab))box(x+.075,-ww,.09,2*ww,'#181a1c')
 });
 for(let s of sides){
  let wing=(front?'f':'r')+(s<0?'l':'r'),lamp=(front?'hl_f':'tl_r')+(s<0?'l':'r'),y=s<0?-v:ww-.045,d=v-ww+.045;
  let separate=bug||old;
  panel(wing,x,y,l,d,separate ? .24:r,()=>{
   if(bel&&!front)box(x,y+d*.5,l,.029,silver);
   if(tier>1)line('#ffffff3c',.015,x+.1,y+d*.25,x+l-.13,y+d*.25)
  },bug?()=>{
    c.beginPath();c.moveTo(x+l*.04,s*.37);c.bezierCurveTo(x-l*.18,s*.89,x+l*1.18,s*.89,x+l*.96,s*.37);c.closePath()
  }:old?()=>{c.beginPath();c.ellipse(f*wb*.5,s*.664,.63,.182,0,0,7)}:()=>{
   c.beginPath();c.moveTo(x+(front?0:l),s*(ww-.045));c.lineTo(x+(front?0:l),s*(v-(ta ? .066:0)));c.quadraticCurveTo(x+l*.57,s*(v+.027),f*(h-.21),s*(v-taper));c.lineTo(f*(h-.106),s*(v-taper-.072));c.lineTo(f*(h-.106),s*(ww-.045));c.closePath()
  });
  const px=f*(h-(bug ? .36:old ? .34:.145)),py=s*(v-(bug ? .236:old ? .2:.278)),len=separate ? .145:ta&&!front ? .58:jag ? .351:.272;
  if(separate&&off(wing)){wire(f*(h-.53),s*ww,f);continue}
  box(px-.055,py-len/2,.11,len,'#101114',.027);
  if(gone(lamp)){wire(px,py,-f);continue}
  if(mx&&front)box(px-.26,py-.13,.24,.26,R.shade(col(wing),-.23),.035);
  box(px-.033,py-len/2+.014,.066,len-.028,front?'#ffedbd':'#c62723',.019);
  if(!separate)box(px-.032,py+s*(len/2-.044)-.028,.064,.056,'#df8538')
 }
 let bumper=front?'fbump':'rbump';
 if(off(bumper))box(f*(h-.107)-.026,-w,.052,w*2,steel);
 else panel(bumper,front?h-.102:-h,-v+.11,.102,2*v-.22,.043,()=>box(f*(h-.056)-.016,-v+.13,.032,2*v-.26,trim))
}

for(let s of sides){
 if(old||bug)box(a,s*(v-.095)-.067,b-a,.134,'#222426');
 const side=s<0?'l':'r',mid=(a+b)/2,dy=v-w-(bug||old ? .101:.008);
 for(let [key,x,end] of split?[['dr',a,mid],['df',mid,b]]:[['df',a,b]]){
  const k=key+side,y=s<0?-w-dy:w;
  if(off(k)){
   if(!gone('interior'))box(x+.11,y+.012,.35,dy-.024,A.intCol(car));
   continue
  }
  panel(k,x,y,end-x,dy,.038,()=>{
   if(!mx&&dy>.095){
    const x0=x+(x===a?rg*.74:.035),x1=end-(end===b?fg*.64:.035),top=s*(w+.021),low=s*(w+dy-.04);
    c.beginPath();c.moveTo(x0,low);c.lineTo(x1,low);c.lineTo(x1-(end===b ? .155:0),top);c.lineTo(x0+(x===a ? .157:0),top);c.closePath();fill('#13232f');c.lineWidth=.012;c.strokeStyle=trim;c.stroke();
   }
   box(x+.124,s<0?y+.004:y+dy-.022,.126,.018,trim);
   if(eagle)box(x,s<0?y:y+dy-.052,end-x,.052,'#885834')
  });
  if(key==='df'&&!old)box(b-.23,s*(w+dy)-.084,.098,.168,trim,.035)
 }
}
if(!off('roof')){
 if(!mx)box(a,-w,b-a,2*w,R.shade(col('roof'),-.17),bug ? .21:.055);
 const X=a+rg,L=b-fg-X;
 if(mx)panel('roof',a,-w,rg,2*w,.063);
 else panel('roof',X,-w,L,2*w,bug ? .218:.084,()=>{
  if(ta)for(let s of sides)glass(X+.05,s<0?-w+.044:.052,L-.1,w-.096);
  if(jeep||eagle){
   for(let s of sides)box(X+.08,s*(w-.114),L-.16,.045,dark);
   for(let t of [.17,.78])box(X+t*L,-w+.087,.048,2*w-.174,jeep?dark:silver);
   for(let j=-2;j<=2;j++)box(X+.17,j*.177,L-.34,.02,'#ffffff54')
  }
  if(old)box(X+.06,-w+.057,L-.12,2*w-.114,'#292a2c',.075);
  if(saab||jag&&tier>1)glass(X+L*.51,-.286,L*.31,.572);
  if(bel&&!car.body?.roof?.color)box(X,-w,L,2*w,'#fbefcbaa')
 });
 for(const front of sides){
  if(mx&&front<0)continue;
  const l=front>0?fg:rg,edge=front>0?b:a,delta=old||jeep ? .023:bug ? .13:ta ? .117:.088;
  c.save();c.translate(edge,0);c.scale(-front,1);
  const p=w-.024,z=p-delta;
  c.beginPath();c.moveTo(l,-z);c.lineTo(l,z);c.lineTo(l*.2,p);c.quadraticCurveTo(-l*.14,0,l*.2,-p);c.closePath();
  fill(grad(-p,2*p,[[0,'#0d151a'],[.5,tier===1?'#2a3b4e':'#1c2d39'],[1,'#11191f']]));
  c.strokeStyle=trim;c.lineWidth=.014;c.stroke();c.clip();
  if(tier>1){
    box(0,-w,l,2*w,grad(-w,2*w,[[0,'#90b3cf07'],[.31,'#b5d4ec2a'],[.63,'#82a2cd0a'],[1,'#00000043']]));
    if(front<0&&!old)for(let i=.15;i<.91;i+=.13)line('#c4b38145',.008,i*l,-p,i*l,p);
    if(tier===3&&front>0&&!gone('interior')){c.beginPath();c.arc(l*.81,-.31,.134,0,7);c.strokeStyle='#090908af';c.lineWidth=.024;c.stroke()}
  }
  c.restore()
 }
 if(!gone('glass'))for(let s of sides)line('#10151a',.016,b-.07,s*.18,b-.128,s*.18+.24)
}
c.restore()
}
R.drawCarTop=function(c,car,o={}){
 if(!shape[car.model])return;
 if(!o?.traffic&&(car.body||car.nodes||!o?.flat))return render(c,car,o||{},false);
 const m=D.models[car.model],k=(car.body||car.detail<.4?car.seed+':'+car.detail:'')+car.model+car.color+(car.model==='roadster'?A.intCol(car):'');
 let cv=cache.get(k);
 if(!cv){
  cv=document.createElement('canvas');cv.width=Math.ceil((m.L+.6)*74);cv.height=Math.ceil((m.W+.6)*74);
  const g=cv.getContext('2d');g.translate(cv.width/2,cv.height/2);g.scale(74,74);
  render(g,car,{flat:true},true);if(cache.size>=128)cache.delete(cache.keys().next().value);cache.set(k,cv)
 }
 c.drawImage(cv,-cv.width/148,-cv.height/148,cv.width/74,cv.height/74)
};
})(WW);

// Covington XJ. Source coordinates: nose left, driver's side down.
// Each body panel clips the same lighting field in car space.
(function ({R,U}) {
 const A=R.art, style=window.NG;
 const fine=style>1, deep=style>=3, enamel=style===4;
 let sky;
 function canopy(){
   if(sky)return sky;
   sky=document.createElement('canvas');
   sky.width=1080;sky.height=400;
   const g=sky.getContext('2d'),random=U.mk(420);
   g.scale(2,2);
   function branch(x,y,dir,len,n){
     const u=x+Math.cos(dir)*len,v=y+Math.sin(dir)*len;
     g.strokeStyle='#06120f';g.lineWidth=n*.45;
     g.beginPath();g.moveTo(x,y);g.lineTo(u,v);g.stroke();
     if(n>0){
       for(let d of [-1,1])branch(u,v,dir+d*(.24+random()*.62),len*(.56+random()*.29),n-1);
     }else for(let i=0;i<10;i++){
       g.fillStyle=random()>.5?'#03100dec':'#0b1e16bf';
       g.beginPath();g.ellipse(u+random()*15-7,v+random()*14-7,1+random()*3,1+random()*2,random()*3,0,7);g.fill()
     }
   }
   for(let [x,y,a,l] of [[-9,4,.82,38],[53,220,-1.43,39],[275,222,-1.12,33],[393,224,-1.63,32],[533,-8,2.3,35],[208,-32,1.7,25]])branch(x,y,a,l,6);
   return sky
 }
 const sprites=new WeakMap();
 R.xj=function(c,car,opts,traffic){
   if(traffic||!car.body||opts.noShadow)return draw(c,car,opts,traffic);
   const signature=[car.color,car.seed,Math.round(car.detail*100),opts.hood,
     ...Object.entries(car.body).map(([id,p])=>id+(p&&[p.color,p.off,p.rust,p.dent,p.paint].join('/'))),
     ...Object.keys(car.nodes||{}).filter(k=>goneNode(car,k))].join('|');
   let entry=sprites.get(car);
   if(entry?.signature!==signature){
     const sprite=document.createElement('canvas');
     sprite.width=660;sprite.height=280;
     const g=sprite.getContext('2d');
     g.translate(330,140);g.scale(124,124);
     draw(g,car,opts,false);
     entry={signature,sprite};sprites.set(car,entry)
   }
   c.drawImage(entry.sprite,-330/124,-140/124,660/124,280/124)
 };
 function goneNode(car,key){return A.gone(car,key)}
 function draw(c,car,opts,traffic){
   const gone=id=>!traffic&&A.gone(car,id),off=id=>!traffic&&A.off(car,id);
   const black='#090d0e',edge='#060b0bd9';
   c.save();c.scale(-4.99/540,-1.8/194);c.translate(-270,-100);
   c.lineJoin='round';c.lineCap='round';
   function ramp(x,y,x2,y2,stops){
    const g=c.createLinearGradient(x,y,x2,y2);
    stops.forEach(([p,v])=>g.addColorStop(p,v));return g
   }
   const chrome=ramp(0,0,0,200,[[0,'#616668'],[.08,'#f5f4e4'],[.21,'#737d7e'],[.45,'#efece2'],[.62,'#909c9f'],[.86,'#e8e4d7'],[1,'#444849']]);
   function fill(color){c.fillStyle=color;c.fill()}
   function ink(color,width=1){c.strokeStyle=color;c.lineWidth=width;c.stroke()}
   function rect(x,y,w,h,color,r=1){A.rr(c,x,y,w,h,r);fill(color)}
   function line(color,w,...pts){c.beginPath();c.moveTo(pts[0],pts[1]);for(let i=2;i<pts.length;i+=2)c.lineTo(pts[i],pts[i+1]);ink(color,w)}
   function oval(x,y,w,h,color){c.beginPath();c.ellipse(x,y,w,h,0,0,7);fill(color)}
   function cable(x,y,d){
     if(gone('wiring'))return;
     for(let i=0;i<2;i++){
       c.beginPath();c.moveTo(x,y+4*i);c.bezierCurveTo(x+d*20,y-2,x+d*7,y+17,x+d*24,y+7*i);ink(i?'#e79b3b':'#bd4734',1.55);
       rect(x+d*24-2,y+7*i-2,4,4,'#b7ac8c')
     }
   }
   function reflect(alpha){
     if(!deep)return;
     c.save();c.globalAlpha*=alpha*(enamel?1:.28);
     if(enamel)c.drawImage(canopy(),0,0,540,200);else c.drawImage(canopy(),-44,-18,610,250);c.restore()
   }
   function panel(key,path,bounds,decorate){
    if(off(key))return;
    const paint=A.col(car,key),p=car.body?.[key],shade=n=>R.shade(paint,n);
    const rnd=U.mk((car.seed||1)+key.charCodeAt(0)*713+key.length);
    c.save();path();c.clip();
    const colors=[
      [[0,-.53],[.18,-.21],[.5,.065],[.86,-.25],[1,-.5]],
      [[0,-.69],[.058,.26],[.095,-.31],[.28,-.06],[.48,.095],[.69,-.07],[.9,-.25],[.945,.14],[1,-.65]],
      [[0,-.71],[.055,.22],[.13,-.37],[.36,.06],[.68,-.21],[.9,-.28],[.955,.19],[1,-.71]],
      [[0,-.75],[.046,.32],[.08,-.28],[.15,-.51],[.36,-.22],[.58,.015],[.83,-.42],[.93,-.15],[.96,.24],[1,-.69]]
    ][style-1];
    fill(ramp(0,3,0,197,colors.map(([t,k])=>[t,shade(k)])));
    if(deep){
      rect(0,0,540,200,ramp(80,-15,420,192,[[0,'#050d161a'],[.33,'#c7dbeb26'],[.75,'#070e1520'],[1,'#b0ccea28']]));
      reflect(.82)
    }
    if(decorate)decorate();
    if(p?.paint<60)rect(0,0,540,200,'rgba(184,177,157,'+(.44*(1-p.paint/60))+')');
    if(p&&(p.rust>15||p.dent<89||p.paint<50)){
      const [x,y,u,v]=bounds;
      for(let i=0;i<p.rust*.36;i++){
        const X=x+rnd()*(u-x),Y=y+rnd()*(v-y);
        for(let j=0;j<10;j++)oval(X+rnd()*10-5,Y+rnd()*8-4,.6+rnd()*3,.65+rnd()*2,j%2?'#87412899':'#4e2318ba')
      }
      if(p.dent<89){
       let X=(x+u)/2,Y=(v+y)/2,r=Math.min(28,(100-p.dent)*.45);
       oval(X,Y,r,r*.6,ramp(X,Y-r*.6,X,Y+r*.6,[[0,'#0008'],[.7,'#0001'],[1,'#fff6']]))
      }
    }
    if(car.detail<.35)rect(0,0,540,200,'rgba(105,83,54,'+(.35-car.detail)+')');
    path();ink(edge,1.9);c.restore()
   }
   function pane(path,alpha=.84){
    path();ink(black,4);ink(fine?chrome:'#87928e',1.65);
    if(gone('glass'))return;
    c.save();c.clip();c.globalAlpha*=alpha;
    fill(ramp(0,10,0,190,[[0,'#080b0d'],[.32,fine?'#25313a':'#293137'],[.69,enamel?'#101519':'#1d2831'],[1,'#080a0b']]));
    reflect(.6);c.restore()
   }
   if(!opts.noShadow)rect(4,9,536,190,'#0006',25);
   if(!traffic){
    rect(17,34,506,132,'#313838',14);
    for(let x of [85,400])for(let y of [13,166]){
      if(!gone('wheels'))rect(x,y,64,21,'#111314',6);
      else{
        rect(x+19,y+3,24,14,'#b48431');
        if(!gone(x===85?'fsusp':'rsusp')){
          if(!gone('discs'))rect(x+14,y+7,36,5,chrome);
          if(!gone('brakes'))rect(x+10,y+6,9,9,'#893323')
        }
      }
    }
    for(let y of [21,171])rect(164,y,271,8,'#596164');
    if(off('hood')||opts.hood){
      rect(21,40,140,120,black,10);
      c.save();c.translate(92,100);c.scale(-108,-108);
      if(!gone('block')){
        if(!gone('head'))A.engine(c,car,0,0,.92,.65,'i6');
        else rect(-.38,-.2,.76,.4,'#55595a',.03)
      }
      A.radiator(c,car,.56,-.46,.46);A.battery(c,car,-.48,-.42);c.restore();
      cable(125,49,-1)
    }
    if(off('trunk')){rect(441,39,79,122,black,8);if(!gone('wheels')){oval(479,95,32,32,'#191b1b');oval(479,95,15,15,'#636669')}}
   }
   const leather=ramp(0,25,0,175,[[0,'#423427'],[.36,'#bd9060'],[.51,'#60462d'],[.73,'#c5986b'],[1,'#47321e']]);
   rect(166,28,267,144,'#161819',10);
   if(!gone('interior')&&(!traffic||deep)){
     for(let y of [37,108]){
      for(let x of [222,346]){
       rect(x,y,57,55,leather,9);rect(x+45,y,14,55,'#79573d',6);
       for(let i=8;i<50;i+=7)line('#291b1660',1,x+4,y+i,x+42,y+i)
      }
     }
     rect(172,36,39,128,'#342d26',8);rect(202,37,6,126,'#543821');
     oval(209,131,14,14,'#140e0c');oval(209,131,11,11,'#45382c');
     line('#121211',3,198,131,220,131);line('#121211',3,209,131,209,143)
   }else if(!traffic){for(let y=43;y<165;y+=12)rect(193,y,212,3,'#444949');cable(192,124,1);cable(377,72,-1)}

   if(!off('roof'))for(let y of [34,157])rect(218,y,186,9,A.col(car,'roof'));
   if(!opts.hood)panel('hood',()=>{
    c.beginPath();c.moveTo(12,57);c.quadraticCurveTo(80,42,175,36);c.quadraticCurveTo(151,100,175,164);c.quadraticCurveTo(80,158,12,143);c.closePath()
   },[11,34,175,166],()=>{
    line('#0007',1.6,13,100,163,100);
    line(fine?'#e5ffffa8':'#abbdb244',fine?1.5:.8,13,99,164,99);
    if(fine)for(let d of [-1,1])line('#def5f583',1.2,21,100+d*41,95,100+d*53,172,100+d*61)
   });else if(!off('hood'))rect(146,39,18,122,A.col(car,'hood'));
   panel('trunk',()=>{c.beginPath();c.moveTo(428,33);c.lineTo(527,40);c.quadraticCurveTo(534,102,527,160);c.lineTo(428,167);c.quadraticCurveTo(440,100,428,33);c.closePath()},[428,34,529,165]);
   if(!off('roof')){
    pane(()=>{c.beginPath();c.moveTo(177,29);c.quadraticCurveTo(151,100,177,171);c.lineTo(231,160);c.quadraticCurveTo(215,100,231,40);c.closePath()},deep ? .62:1);
    pane(()=>{c.beginPath();c.moveTo(389,41);c.lineTo(430,29);c.quadraticCurveTo(448,100,430,171);c.lineTo(389,159);c.quadraticCurveTo(402,100,389,41);c.closePath()},deep ? .72:1);
    if(fine)for(let x=401;x<435;x+=4)line('#ccb89033',.65,x-3,39,x,77,x,123,x-3,160);
    if(deep){
      line('#eee8d5a8',1.65,178,30,227,40,280,42,351,42,395,39,430,30);
      line('#eee8d5a8',1.65,178,170,227,160,280,158,351,158,395,161,430,170)
    }
    line(black,2,165,75,177,133);line(black,1.6,171,54,179,104);
    panel('roof',()=>{c.beginPath();c.moveTo(226,37);c.quadraticCurveTo(310,42,395,37);c.quadraticCurveTo(405,100,395,163);c.quadraticCurveTo(310,158,226,163);c.quadraticCurveTo(212,100,226,37);c.closePath()},[218,37,402,163],()=>{
     if(fine){line('#ffffff9a',1.3,226,39,312,41,394,39);line('#ffffff55',1.3,226,161,312,159,394,161)}
     rect(260,56,54,88,'#030908',6);
     rect(262,58,50,84,ramp(262,56,307,143,[[0,'#364345'],[1,'#16211f']]),5);
     if(deep){c.save();c.clip();reflect(.5);c.restore()}
    })
   }
   for(const side of ['r','l']){
    c.save();if(side==='l'){c.translate(0,200);c.scale(1,-1)}
    panel('f'+side,()=>{c.beginPath();c.moveTo(11,56);c.quadraticCurveTo(8,18,23,14);c.bezierCurveTo(63,4,124,4,181,6);c.lineTo(177,36);c.quadraticCurveTo(80,43,11,57);c.closePath()},[14,6,178,50],()=>{
     line('#0007',1.4,18,27,78,18,178,18);
     if(fine)line('#e5ffff88',1,25,25,77,17,175,17)
    });
    panel('r'+side,()=>{c.beginPath();c.moveTo(426,6);c.quadraticCurveTo(501,7,521,15);c.quadraticCurveTo(531,19,528,41);c.lineTo(429,34);c.closePath()},[429,6,525,40],()=>{if(fine)line('#d4dfdf88',1,429,16,518,22)});
    for(let front of [true,false]){
     const x=front?179:303,u=front?303:430,k=(front?'df':'dr')+side;
     panel(k,()=>A.rr(c,x,5,u-x,32,2),[x,5,u,37],()=>{
       const left=front?186:306,right=front?299:425;
       pane(()=>{c.beginPath();c.moveTo(left,12);c.lineTo(right,12);c.lineTo(front?right:387,33);c.lineTo(front?232:left,33);c.closePath()});
       if(!front)line(chrome,1.6,398,12,387,32);
       rect(u-26,6,16,2,chrome)
     });
     if(front&&!off(k)){line(black,4,205,18,212,-1);line(chrome,2,205,18,212,-1);rect(208,-6,6,16,black,3);line(chrome,1.2,209,-4,209,8)}
    }
    for(const front of [true,false]){
      const x=front?7:524,y=front?34:29,id=(front?'hl_f':'tl_r')+side;
      rect(x,y,9,40,'#050709',3);
      if(gone(id)){
        rect(x+2,y+4,4,3,chrome);rect(x+2,y+32,4,3,chrome);
        cable(x+3,y+19,front?1:-1)
      }
      else{
       rect(x+1,y+1,6,38,front?'#f2dfac':'#ad0b15',2);
       rect(x+2,y+2,2,35,front?'#fffbea':'#ff4752');
       if(front)rect(x+1,y,6,6,'#db9137')
      }
    }
    c.restore()
   }
   for(let front of [true,false]){
     const k=front?'fbump':'rbump',x=front?1:532;
     rect(x+1,40,5,120,'#333739');
     panel(k,()=>A.rr(c,x,27,7,146,3),[x,27,x+7,173],()=>{rect(x+1,28,5,144,chrome,2);rect(x+2,28,1,144,'#ffffffcc')})
   }
   c.restore()
 }
})(WW);
