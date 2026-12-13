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
