// WRENCHWORLD v5.2 — радио на стойке приёмки.
// Эфир общий с магнитолой в салоне: блок «эфир» ниже — тот же файл, что в стенде салона (radio_core.js), без правок.
// Что играет на 101.9 у стойки, то же поймаешь и в машине: расписание считается от настоящих часов.
(function (WW) {
  'use strict';
const mk=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const mf=m=>440*Math.pow(2,(m-69)/12);
let AC=null,NB=null,musicG=null;
function nt(type,f,t,dur,vol,lpf,det,dst,att){if(!(vol>1e-4))return;const o=AC.createOscillator(),g=AC.createGain();o.type=type;o.frequency.value=f;if(det)o.detune.value=det;g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(vol,t+(att||.008));g.gain.exponentialRampToValueAtTime(.0001,t+dur);if(lpf){const b=AC.createBiquadFilter();b.type='lowpass';b.frequency.value=lpf;o.connect(b);b.connect(g)}else o.connect(g);g.connect(dst||musicG);o.start(t);o.stop(t+dur+.05)}
function nz(type,f,q,t,dur,vol){if(!(vol>1e-4))return;const g=AC.createGain(),b=AC.createBiquadFilter();b.type=type;b.frequency.value=f;b.Q.value=q;const s=AC.createBufferSource();s.buffer=NB;s.connect(b);b.connect(g);g.connect(musicG);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(vol,t+.004);g.gain.exponentialRampToValueAtTime(.0001,t+dur);s.start(t,Math.random());s.stop(t+dur+.05)}
// ===================== эфир (из стенда) =====================
// ---- эфир: у каждой станции своя программа, идёт и тогда, когда ты её не слушаешь
// Эфир живой: расписание считается от настоящих часов (Date.now) часовыми блоками и одинаково везде —
// в салоне машины и на стойке приёмки. Включил радио — попал в середину того, что уже играет.
// Каждый час начинается с новостей (WRNC и 95.5); песни никогда не обрезаются: остаток часа добивает диджей или позывной.
// Общий файл для стенда салона и игры: зависимости — AC, NB, musicG, mk, mf, nt, nz.
// Музыкальные станции звучат по-разному: свой жанр, свои инструменты, грув и певцы. Разговорная — только голоса.
const VOW=[[730,1090,2440],[530,1840,2480],[300,2250,3000],[570,840,2410],[320,870,2240],[500,1500,2500],[640,1190,2390]];
const VOWW=[0,3,4,5,6,0,3,4,1,5,6,3];// в речи чаще «а-о-у-ы»: издалека это «бу-бу-бу»
const hashS=t=>{let h=2166136261;for(const ch of String(t)){h^=ch.charCodeAt(0);h=Math.imul(h,16777619)}return h>>>0};
const BLK=3600,BLOCKS={};let FORCE=null;const RSTYLE={country:'country',rock:'rock',soul:'soul',synth:'synth'};
const WMIX=['ballad','rock','soul','ballad','country','synth','ballad','soul'];// WRNC крутит всего понемногу, но больше лёгкого
const VARS={country:['two','two','waltz','blue'],rock:['hard','hard','punk','boogie'],soul:['disco','disco','funk','slow'],synth:['dance','dance','dark','bright'],ballad:['piano','piano','pop']};
const BPMS={two:[96,112],waltz:[132,152],blue:[126,144],hard:[118,138],punk:[166,184],boogie:[112,126],disco:[114,124],funk:[96,108],slow:[64,74],dance:[120,130],dark:[102,112],bright:[124,132],piano:[70,82],pop:[100,112]};
const KEYS={country:[43,50],rock:[40,45],soul:[41,48],synth:[40,47],ballad:[43,50]};
const PRG={country:[[0,5,7,0],[0,0,5,7],[0,5,0,7],[0,7,5,0],[5,0,7,0],[0,9,5,7]],
 rock:[[0,10,5,0],[0,3,5,3],[0,0,10,5],[0,8,10,0],[0,5,7,5],[0,3,10,5]],
 soul:[[0,5,0,5],[0,8,10,5],[0,3,5,10],[0,0,5,7],[5,7,0,0]],
 synth:[[0,8,3,10],[0,10,8,10],[0,3,8,10],[0,8,5,7],[8,10,0,0]],
 ballad:[[0,9,5,7],[0,4,9,5],[0,7,9,5],[5,7,0,9],[0,5,9,7]]};
const SCL={country:[0,2,4,7,9],rock:[0,3,5,7,10],soul:[0,3,5,7,10],synth:[0,2,3,5,7,8,10],ballad:[0,2,4,5,7,9,11]};
function chd(style,d){d=((d%12)+12)%12;if(style==='rock')return[0,7,12];if(style==='country')return d===9||d===2||d===4?[0,3,7]:[0,4,7];
 if(style==='soul')return d===0||d===5?[0,3,7,10]:d===8||d===3?[0,4,7,11]:[0,4,7,10];if(style==='synth')return d===0||d===5||d===7?[0,3,7]:[0,4,7];
 return d===9||d===4||d===2?[0,3,7,10]:[0,4,7,11]}
const SECS={country:[['in',4],['v',8],['c',8],['v',8],['c',8],['brk',4],['c',8],['out',2]],
 rock:[['in',2],['v',8],['c',8],['v',8],['c',8],['solo',8],['c',8],['out',2]],
 soul:[['in',4],['v',8],['c',8],['v',8],['c',8],['brk',8],['c',8],['out',4]],
 synth:[['in',4],['v',8],['c',8],['v',8],['c',8],['brk',4],['c',8],['out',4]],
 ballad:[['in',2],['v',8],['c',8],['v',8],['c',8],['out',2]]};
const SEC_SLOW=[['in',2],['v',8],['c',8],['v',4],['c',8],['out',2]],SEC_WALTZ=[['in',4],['v',16],['c',8],['v',16],['c',8],['brk',8],['c',8],['out',2]];
// певцы: кантри — мужик с «подъездом» к ноте, рок — хрипит, соул — женский с широким вибрато, синти — ровный «роботный»
const SING={country:r=>r()<.7?{g:'m',vib:14,scoop:70,fk:1.03}:{g:'f',vib:18,scoop:50},
 rock:r=>r()<.85?{g:'m',grit:.5,scoop:40,fk:.98}:{g:'f',grit:.35,scoop:30},
 soul:r=>r()<.7?{g:'f',vib:38,scoop:90,fk:1.05}:{g:'m',vib:30,scoop:80,fk:.93},
 synth:r=>r()<.6?{g:'m',src:'square',fk:.97}:{g:'f',src:'square',vib:6},
 ballad:r=>r()<.5?{g:'f',vib:22,scoop:40}:{g:'m',vib:18,scoop:40}};
const VMOT={country:[.5,2,4,.45],rock:[.6,1,2,.35],soul:[.42,3,6,.4],synth:[.62,2,2,.65],ballad:[.4,4,8,.4]};// плотность, длина нот, «стоит на месте»
const LEADS={two:['steel','steel','fiddle'],waltz:['fiddle','steel'],blue:['fiddle'],dance:['saw','bell'],dark:['bell','saw'],bright:['bell']};
const pk=(r,a)=>a[Math.floor(r()*a.length)];
function ri2(r,a,b){return a+Math.floor(r()*(b-a+1))}
function mkSong(r,style){const vr=pk(r,VARS[style]),b=BPMS[vr],bpm=ri2(r,b[0],b[1]),spb=vr==='waltz'||vr==='slow'?12:16,
 key=ri2(r,KEYS[style][0],KEYS[style][1]),sec=vr==='slow'||vr==='piano'?SEC_SLOW:vr==='waltz'?SEC_WALTZ:SECS[style],
 pv=pk(r,PRG[style]);let pc=pk(r,PRG[style]);if(pc===pv)pc=pk(r,PRG[style]);
 const step=vr==='slow'?3:2,mot=(dens,lmin,lmax,stay)=>{const ns=[];let idx=2+Math.floor(r()*3);for(let p=0;p<2*spb-3;p+=step){if(r()<dens){if(r()>stay)idx=Math.max(0,Math.min(9,idx+(r()<.5?-1:1)*(1+Math.floor(r()*2))));ns.push([p,idx,ri2(r,lmin,lmax)])}}
  for(let i=0;i<ns.length;i++){const nx=i+1<ns.length?ns[i+1][0]:2*spb;ns[i][2]=Math.max(1,Math.min(ns[i][2],nx-ns[i][0]))}return ns},
 vm=VMOT[style],bars=sec.reduce((a,x)=>a+x[1],0),stepD=60/bpm/(vr==='slow'?3:4);
 return{style,vr,bpm,key,sec,spb,pv,pc,mv:mot(vm[0],vm[1],vm[2],vm[3]),mc:mot(Math.min(.85,vm[0]*1.25),vm[1],vm[2],vm[3]),ml:mot(.7,1,style==='rock'?2:3,.2),
  bars,stepD,dur:bars*spb*stepD,singer:SING[style](r),harm:style!=='rock'&&style!=='synth'&&r()<.6,lead:LEADS[vr]?pk(r,LEADS[vr]):null,vow:Math.floor(r()*7)}}
function vPitch(sg,idx,root,deg,strong,oct){const sc=SCL[sg.style],n=sc.length;let m=sg.key+oct+sc[idx%n]+12*Math.floor(idx/n);
 if(strong){const ct=chd(sg.style,deg).map(x=>(root+x)%12);let best=m,bd=99;for(let d=-3;d<=3;d++)if(ct.includes(((m+d)%12+12)%12)&&Math.abs(d)<bd){bd=Math.abs(d);best=m+d}m=best}return m}
// ---- инструменты
let BUS={};
function bus(k){if(BUS[k]&&BUS[k].mg===musicG)return BUS[k].n;const ws=AC.createWaveShaper(),c=new Float32Array(1024);for(let i=0;i<1024;i++)c[i]=Math.tanh((i/511.5-1)*6);ws.curve=c;ws.oversample='2x';
 const lp=AC.createBiquadFilter();lp.type='lowpass';lp.frequency.value=2700;const g=AC.createGain();g.gain.value=.2;ws.connect(lp);lp.connect(g);g.connect(musicG);BUS[k]={n:ws,mg:musicG};return ws}
function pad(type,f,t,d,v,lpf,det,att){if(!(v>1e-4))return;const o=AC.createOscillator(),g=AC.createGain();o.type=type;o.frequency.value=f;if(det)o.detune.value=det;g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v,t+(att||.05));g.gain.setValueAtTime(v,t+Math.max(att||.05,d*.8));g.gain.exponentialRampToValueAtTime(.0001,t+d);
 if(lpf){const b=AC.createBiquadFilter();b.type='lowpass';b.frequency.value=lpf;o.connect(b);b.connect(g)}else o.connect(g);g.connect(musicG);o.start(t);o.stop(t+d+.05)}
const PLK={};// щипок: Карплус–Стронг, по буферу на ноту
function plBuf(m){m=Math.round(m);if(PLK[m])return PLK[m];const sr=AC.sampleRate,N=Math.max(2,Math.round(sr/mf(m))),len=Math.round(sr*1.6),b=AC.createBuffer(1,len,sr),d=b.getChannelData(0),ring=new Float32Array(N);
 for(let i=0;i<N;i++)ring[i]=Math.random()*2-1;let p=0;for(let i=0;i<len;i++){const a=ring[p],nx=ring[(p+1)%N];d[i]=a;ring[p]=(a+nx)*.4985;p=(p+1)%N}return PLK[m]=b}
function pl(m,t,v,d,lpf,dst){if(!(v>1e-4))return;const s=AC.createBufferSource();s.buffer=plBuf(m);const g=AC.createGain();g.gain.setValueAtTime(v,t);g.gain.setValueAtTime(v,t+d*.7);g.gain.exponentialRampToValueAtTime(.0001,t+d);
 if(lpf){const b=AC.createBiquadFilter();b.type='lowpass';b.frequency.value=lpf;s.connect(b);b.connect(g)}else s.connect(g);g.connect(dst||musicG);s.start(t);s.stop(t+d+.02)}
function strum(ns,t,v,d,lpf,up){(up?ns.slice().reverse():ns).forEach((n,i)=>pl(n,t+i*.014,v,d,lpf))}
function gl(type,m0,m1,t,d,v,lpf,vib,dst,att){if(!(v>1e-4))return;const o=AC.createOscillator(),g=AC.createGain(),f1=mf(m1);o.type=type;o.frequency.setValueAtTime(mf(m0),t);o.frequency.setTargetAtTime(f1,t+.01,.05);
 if(vib){const l=AC.createOscillator(),lg=AC.createGain();l.frequency.value=5.2;lg.gain.setValueAtTime(0,t);lg.gain.linearRampToValueAtTime(f1*vib,t+d*.6);l.connect(lg);lg.connect(o.frequency);l.start(t);l.stop(t+d+.05)}
 g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v,t+(att||.05));g.gain.setValueAtTime(v,t+Math.max(att||.05,d*.75));g.gain.exponentialRampToValueAtTime(.0001,t+d);
 if(lpf){const b=AC.createBiquadFilter();b.type='lowpass';b.frequency.value=lpf;o.connect(b);b.connect(g)}else o.connect(g);g.connect(dst||musicG);o.start(t);o.stop(t+d+.05)}
function ep(m,t,d,v){const f=mf(m);nt('sine',f,t,d,v);nt('sine',f*2,t,d*.35,v*.22);nt('sine',f*7.02,t,.07,v*.12)}// электропиано
function organ(m,t,d,v){const f=mf(m);pad('sine',f,t,d,v,0,0,.02);pad('sine',f*2,t,d,v*.6,0,0,.02);pad('sine',f*3,t,d,v*.3,0,0,.02)}
function bell(m,t,v){const f=mf(m);nt('sine',f,t,1.1,v);nt('sine',f*3.5,t,.25,v*.35)}
function kk(t,v,f1,f2,d){if(!(v>1e-4))return;const o=AC.createOscillator(),g=AC.createGain();o.type='sine';o.frequency.setValueAtTime(f1,t);o.frequency.exponentialRampToValueAtTime(f2,t+d*.45);
 g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+.004);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g);g.connect(musicG);o.start(t);o.stop(t+d+.05);nz('lowpass',1800,.7,t,.012,v*.25)}
function sn(t,v,f,d,tone){nz('bandpass',f||1800,.8,t,d||.14,v);if(tone)nt('triangle',tone,t,.07,v*.5)}
function hh(t,v,open){nz('highpass',open?6500:8500,.7,t,open?.24:.035,v)}
function cr(t,v){nz('highpass',4500,.4,t,1.6,v)}
function clap(t,v){for(let i=0;i<3;i++)nz('bandpass',1100,1.2,t+i*.011,.02,v*.8);nz('bandpass',1200,1,t+.033,.16,v)}
function brush(t,v,d){nz('bandpass',5200,.5,t,d||.16,v)}
function gate(t,v,hold){if(!(v>1e-4))return;const g=AC.createGain(),b=AC.createBiquadFilter();b.type='bandpass';b.frequency.value=1500;b.Q.value=.5;const s=AC.createBufferSource();s.buffer=NB;s.connect(b);b.connect(g);g.connect(musicG);
 g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+.003);g.gain.setValueAtTime(v*.7,t+hold);g.gain.exponentialRampToValueAtTime(.0001,t+hold+.025);s.start(t,Math.random());s.stop(t+hold+.08);nt('triangle',190,t,.09,v*.5)}// гейтованный малый 80-х
// ---- один шаг песни: свой аранжировщик на каждый жанр
function songStep(sg,k,t){const S=sg.style,vr=sg.vr,spb=sg.spb,bar=Math.floor(k/spb),e=k%spb,q=sg.stepD;let acc=0,sec='in',sl=2;for(const [n,b] of sg.sec){if(bar<acc+b){sec=n;sl=b;break}acc+=b}
 const bs=bar-acc,prog=sec==='c'||sec==='solo'?sg.pc:sg.pv,deg=prog[bar%4],root=sg.key+deg,ch=chd(S,deg),third=root+ch[1],fifth=root+7,F=(sec==='out'?Math.max(.12,1-bs/sl):1)*(S==='country'?1.35:vr==='dance'?.8:1),intro=sec==='in',C=sec==='c',first=bs===0&&e===0,pos=k%(2*spb);
 const lick=(oct,fn)=>{for(const [p,n,len] of sg.ml)if(p===pos)fn(vPitch(sg,n,root,deg,p%4===0,oct),len)};
 if(S==='country'){
  if(vr==='blue'){// блюграсс: без барабанов, банджо катит шестнадцатыми, мандолина «чопает» на слабые доли
   if(e===0||e===8)nt('triangle',mf((e===0?root:fifth)-12),t,q*3,.26*F);
   if(e===4||e===12){strum(ch.map(x=>root+12+x),t,.05*F,.09,3200);nz('bandpass',2400,1,t,.04,.05*F)}
   if(!intro||bs>0)pl([root+12,fifth+12,root+24,third+12,fifth+12,root+24,third+24,fifth+12][e%8],t,.045*F,.4,4200);
   if(sec==='in'||sec==='brk')lick(24,(m,len)=>gl('sawtooth',m-.5,m,t,q*len*1.05,.04*F,2800,.012,null,.03));
  }else{const w=vr==='waltz';
   if(e===0)nt('triangle',mf(root-12),t,q*3,.26*F);if(!w&&e===8)nt('triangle',mf(fifth-12),t,q*3,.22*F);
   if(w?(e===4||e===8):(e===4||e===12)){strum(ch.map(x=>root+12+x).concat([root+24]),t,.065*F,.35,3000);brush(t,.07*F)}
   if(!w&&(e===6||e===14))strum([root+24,third+12,fifth+12],t,.03*F,.2,2600,true);
   if(e===0||(!w&&e===8))kk(t,.22*F,110,60,.16);if(e%2===0)brush(t,.018*F,.05);
   if(sec==='in'||sec==='brk'||sec==='out'||(sec==='v'&&bs%4===3&&e>=spb/2))lick(24,(m,len)=>{if(sg.lead==='steel')gl('triangle',m-2,m,t,q*len*1.1,.07*F,2400,.006,null,.1);else gl('sawtooth',m-.5,m,t,q*len*1.05,.045*F,2800,.012,null,.04)});
  }
 }else if(S==='rock'){const D=bus('dist'),tt=t+(vr==='boogie'&&e%4===2?q*.34:0);
  if(e===0||e===8||(vr!=='punk'&&e===10&&bar%2))kk(tt,.42*F,130,55,.2);if(vr==='punk'&&(e===6||e===14))kk(tt,.3*F,130,55,.16);
  if(e===4||e===12)sn(tt,.3*F,1900,.16,190);if(e%2===0)hh(tt,(C?.045:.07)*F);if(C&&e%4===2)nz('highpass',5200,.5,tt,.3,.045*F);
  if((first&&(C||sec==='solo'||sec==='v'))||(intro&&first))cr(t,.12*F);
  if(e%2===0)nt('sawtooth',mf(root-12+(vr==='boogie'?[0,0,7,9][(e/2)%4]:0)),tt,q*1.7,.08*F,700);
  const pw=[root,root+7,root+12];
  if(vr==='boogie'){if(e%2===0){const x=[7,7,9,9,10,10,9,9][(e/2)%8];[root,root+x].forEach(n=>nt('sawtooth',mf(n+12),tt,q*1.6,.16*F,1400,0,D))}}
  else if(C||sec==='solo'||intro){if(e===0||e===8||(vr==='punk'&&e%2===0))pw.forEach(n=>nt('sawtooth',mf(n+12),t,q*(vr==='punk'?1.8:7.6),.18*F,2600,(n%5)*3,D))}
  else if(e%2===0)pw.forEach(n=>nt('sawtooth',mf(n+12),t,q*1.1,.15*F,900,0,D));// куплет — глушёные восьмые
  if(sec==='solo')lick(24,(m,len)=>gl('sawtooth',m-(len>1?1:0),m,t,q*len,.16*F,3000,.01,D,.01));
 }else if(S==='soul'){
  if(vr==='slow'){// соул-баллада на 12/8: орган, триоли
   if(e===0)ch.forEach(x=>organ(root+12+x,t,q*12,.018*F));
   if(e===0||e===6)nt('sine',mf((e===0?root:fifth)-12),t,q*5,.2*F,600);
   if(e===0||e===7)kk(t,.3*F,120,55,.2);if(e===3||e===9)sn(t,.22*F,1700,.2,180);hh(t,(e%3===0?.04:.022)*F);
   if(e%3===0&&e>0)ep(root+24+ch[(e/3)%ch.length],t,q*2.5,.04*F);
  }else if(vr==='funk'){
   for(const [p,x] of [[0,0],[3,12],[6,7],[8,0],[10,10],[11,12],[14,7]])if(e===p)nt('square',mf(root-12+x),t,q*.9,(p===0?.11:.08)*F,1300);
   if(e===0||e===10)kk(t,.38*F,130,55,.18);if(e===4||e===12)sn(t,.3*F,1900,.14,200);if(e===7||e===15)sn(t,.06*F,2000,.06);hh(t,(e%4===2?.055:.025)*F);
   if(e%4>=2)pl(root+24+ch[(e>>1)%ch.length],t,.05*F,.07,3600);// клавинет
   if(C&&e===6&&bar%2)ch.forEach(x=>nt('sawtooth',mf(root+12+x),t,.2,.04*F,2600));
  }else{// диско: бочка на каждую долю, октавный бас, струнные
   if(e%4===0)kk(t,.4*F,140,52,.2);if(e===4||e===12)clap(t,.2*F);hh(t,(e%4===2?.07:.022)*F,e%4===2);
   if(e%2===0)nt('square',mf(root-12+(e%4===2?12:0)),t,q*1.6,.08*F,900);
   if(e===0)ch.forEach((x,i)=>pad('sawtooth',mf(root+12+x),t,q*16,.012*F,2200,i*6-6,.25));
   if(e%2===1&&!intro)pl(root+24+ch[1],t,.03*F,.05,2600);
   if(C&&e===14&&bar%2===1)ch.forEach(x=>nt('sawtooth',mf(root+12+x),t,.16,.045*F,2800));
   if(C&&bs%4===3&&e===8)for(let i=0;i<6;i++)nt('sawtooth',mf(root+24+i*2),t+i*q*.66,q*.7,.02*F,2400);
  }
 }else if(S==='synth'){const dk=vr==='dark',br=vr==='bright';
  if(e%4===0&&!(dk&&(e===4||e===12)))kk(t,.42*F,dk?110:130,45,.3);if(dk&&e===14)kk(t,.3*F,110,45,.25);
  if(e===4||e===12)gate(t,.22*F,dk?.22:.15);if(!dk)hh(t,(e%4===2?.05:.025)*F,e%4===2);else if(e%2===0)hh(t,.03*F);
  if(!dk||e%2===0)nt('square',mf(root-12+(!dk&&e%2===1?12:0)),t,q*(dk?1.8:.9),.075*F,dk?420:700+((k*37)%900));
  if(e===0)ch.forEach((x,i)=>pad('sawtooth',mf(root+12+x),t,q*16,.011*F,dk?1100:1700,i*7-7,.4));
  if(!intro&&(C||!dk||e%2===0)){const m=root+24+(ch[[0,1,2,1][e%4]]||0)+(e%8>=4&&!dk?12:0);if(br)bell(m+12,t,.03*F);else nt('square',mf(m),t,q*.9,.028*F,2600)}
  if(sec==='in'||sec==='brk'||(C&&bs%2===1))lick(24,(m,len)=>{if(sg.lead==='bell')bell(m+12,t,.05*F);else{gl('sawtooth',m,m,t,q*len,.03*F,2600,.004);gl('sawtooth',m+.12,m+.12,t,q*len,.03*F,2600,.004)}});
 }else{// WRNC: баллада на электропиано или лёгкий поп
  if(vr==='piano'){
   if(e===0)ch.forEach(x=>ep(root+12+x,t,q*14,.035*F));if(e%2===0&&e>0)ep(root+24+ch[(e/2)%ch.length],t,q*4,.03*F);
   if(e===0||e===8)nt('sine',mf(root-12+(e===8?7:0)),t,q*7,.18*F);
   if(!intro){if(e===4||e===12)brush(t,.07*F,.2);if(e===0)kk(t,.16*F,100,55,.2);if(e%2===0)brush(t,.015*F,.05)}
   if(C&&e===0)ch.forEach((x,i)=>pad('sawtooth',mf(root+12+x),t,q*16,.008*F,1400,i*5-5,.6));
  }else{
   if(e===0||e===6||e===10)ch.forEach(x=>ep(root+12+x,t,q*(e===0?6:4),.03*F));
   if(e%2===0)nt('triangle',mf(root-12+(e===14?7:0)),t,q*1.5,.18*F);
   if(e===0||e===8||e===10)kk(t,.3*F,120,55,.18);if(e===4||e===12){nz('bandpass',2600,1.5,t,.05,.18*F);nt('triangle',420,t,.04,.08*F)}if(e%2===0)hh(t,.035*F);
   if(!intro&&e%2===0)pl(root+24+ch[(e/2)%ch.length],t,.035*F,.5,3400);
  }
 }
 // вокал: мотив куплета/припева, в припеве иногда второй голос терцией выше
 if(sec==='v'||sec==='c'){const mo=C?sg.mc:sg.mv,oct=sg.singer.g==='f'?24:12;for(const [p,n,len] of mo)if(p===pos){const m=Math.min(84,vPitch(sg,n,root,deg,p%4===0,oct));sing(t,q*len*.95,m,(sg.vow+p)%7,sg.singer);
  if(C&&sg.harm){const sc=SCL[S],up=sc.includes((m+4-sg.key+120)%12)?4:3;sing(t,q*len*.9,Math.min(87,m+up),(sg.vow+p+2)%7,Object.assign({},sg.singer,{quiet:.45}))}}}}
// ---- голоса
// человек: у каждого свой тон, тембр (форманты), темп и мелодика. Мужчины ниже и ровнее, женщины выше и певучее.
function person(r,g,o){const m=g==='m';return Object.assign({g,f0:m?92+r()*24:192+r()*38,fk:m?.86+r()*.08:1.13+r()*.09,rate:m?.9+r()*.14:1+r()*.14,rng:m?.14+r()*.06:.24+r()*.1,br:m?.02:.07},o||{})}
const HOSTS={};function host(id,k,g,o){const key=id+':'+k;return HOSTS[key]||(HOSTS[key]=person(mk(hashS(key)),g,o))}
const DJS={country:['m',{f0:96,rate:.86}],rock:['m',{f0:122,rate:1.2,rng:.26}],soul:['m',{f0:88,rate:.84,fk:.84}],synth:['f',{rate:1.1}]};
const LEG={m:['m'],f:['f'],n:['m',{rate:.95}],dj:['m',{rate:1.2}],a:['f',{rate:1.3,rng:.36}]};
// разговор: реплики по очереди, паузы между ними
function convo(r,t0,dur,cast,tl,sw,gp){const ph=[];let t=t0,w=0;while(t<dur-1){const L=tl[w%tl.length]||tl[0],d=Math.min(dur-t-.3,L[0]+r()*(L[1]-L[0]));if(d<.6)break;
 ph.push({at:t,dur:d,p:cast[w%cast.length],seed:Math.floor(r()*1e9)});t+=d+gp[0]+r()*(gp[1]-gp[0]);if(cast.length>1&&r()<sw)w++}return ph}
// разговорная станция: только голоса, без музыки и отбивок. Программы идут по кругу, у каждой свои ведущие и свой темп.
const TALKP=['news','show','ad','call','weather','sports','ad','interview','news','call','show','ad'];
function talkSeg(id,i,r,b){b=b||0;const type=TALKP[i%TALKP.length],sd=()=>Math.floor(r()*1e9);let dur,ph;
 if(type==='news'){dur=30+r()*15;const a=(b+Math.floor(i/TALKP.length))%2?host(id,'am','m',{rate:.95}):host(id,'af','f',{rate:1});ph=convo(r,.5,dur,[a],[[3.5,7]],0,[.45,.8])}
 else if(type==='show'){dur=40+r()*20;const m=host(id,'sm','m'),f=host(id,'sf','f');ph=convo(r,.5,dur,[m,f],[[.8,3]],.7,[.15,.35]);
  for(const x of ph)if(r()<.12)x.laugh=1}// утреннее шоу: перебивают друг друга и смеются
 else if(type==='call'){dur=42+r()*14;const h=host(id,'ch','m'),c1=person(r,r()<.5?'m':'f',{phone:1,rate:.85+r()*.25}),c2=person(r,r()<.5?'m':'f',{phone:1,rate:.85+r()*.25}),mid=dur/2;
  ph=convo(r,.5,mid,[h,c1],[[1.5,3],[2.5,6]],.85,[.3,.6]).concat(convo(r,mid+.4,dur,[h,c2],[[1.5,3],[2.5,6]],.85,[.3,.6]))}
 else if(type==='interview'){dur=45+r()*15;const h=host(id,'ih','f'),gs=person(r,r()<.6?'m':'f',{rate:.82+r()*.1});ph=convo(r,.5,dur,[h,gs],[[1.4,3],[5,10]],.92,[.5,.9])}
 else if(type==='sports'){dur=18+r()*8;ph=convo(r,.4,dur,[host(id,'sp','m',{f0:124,rate:1.38,rng:.32})],[[2,5]],0,[.12,.25])}
 else if(type==='weather'){dur=10+r()*4;ph=convo(r,.4,dur,[host(id,'wx','f',{rate:1.15})],[[2.5,4.5]],0,[.25,.4])}
 else{dur=10+r()*4;const a=person(r,r()<.5?'m':'f',{rate:1.3,rng:.36}),cast=[a];if(r()<.4)cast.push(person(r,a.g==='m'?'f':'m',{rate:1.2}));ph=convo(r,.4,dur,cast,[[1.2,3]],.7,[.2,.4])}
 return{type,dur:dur+.6,ph,seed:sd()}}
function progSeg(id,b,i){const r=mk((hashS(id+':'+b)+i*7919)>>>0);if(id==='talk')return talkSeg(id,i,r,b);
 const style=RSTYLE[id],sd=()=>Math.floor(r()*1e9);let type;
 if(id==='wrnc')type=['news','song','dj','song','ad','song'][i%6];else type=i%2===0?'song':i%6===3?'ad':'dj';
 if(type==='song'){const sg=mkSong(r,style||pk(r,WMIX));return{type,dur:sg.dur+.6,song:sg}}
 if(type==='news'){const dur=16+r()*8,a=(b+Math.floor(i/6))%2?host(id,'nm','m',{rate:.95}):host(id,'nf','f');return{type,dur,ph:convo(r,0,dur-.6,[a],[[3,6]],0,[.4,.7]),jingle:1,pips:1,seed:sd()}}
 if(type==='ad')return adSeg(id,r);
 return djSeg(id,b,i,r,6+r()*5)}
function adSeg(id,r){const dur=10+r()*4,a=person(r,r()<.5?'m':'f',{rate:1.3,rng:.36}),cast=[a];if(r()<.4)cast.push(person(r,a.g==='m'?'f':'m',{rate:1.2}));return{type:'ad',dur,ph:convo(r,0,dur-.6,cast,[[1.2,3]],.7,[.2,.4]),jingle:1,bed:1,seed:Math.floor(r()*1e9),style:RSTYLE[id]||'ballad'}}
function djSeg(id,b,i,r,dur){const style=RSTYLE[id],dj=id==='wrnc'?((b+Math.floor(i/6))%2?host(id,'dj','f'):host(id,'dj2','m')):host(id,'dj',DJS[id][0],DJS[id][1]);
 return{type:'dj',dur,ph:convo(r,0,dur-.6,[dj],[[2,4]],0,[.25,.5]),jingle:1,seed:Math.floor(r()*1e9),style:style||'ballad'}}
// остаток часа: диджей или ведущий на ровно оставшееся время, совсем короткий — позывной или тишина
function fillSeg(id,b,i,rem){const r=mk((hashS(id+':fill:'+b)+i)>>>0);
 if(id==='talk'){const a=b%2?host(id,'am','m',{rate:.95}):host(id,'af','f');return{type:'news',dur:rem,ph:rem>2?convo(r,.3,rem,[a],[[2,5]],0,[.3,.5]):[],seed:1}}
 if(rem>=6)return djSeg(id,b,i,r,rem);
 return{type:'id',dur:rem,ph:[],jingle:rem>1.2?1:0,seed:Math.floor(r()*1e9),style:RSTYLE[id]||'ballad'}}
// час эфира станции: всегда одинаковый для одного и того же часа
function progBlock(id,b){const key=id+':'+b;let B=BLOCKS[key];if(B)return B;const segs=[],end=(b+1)*BLK;let t=b*BLK,i=0;
 while(t<end-.05){let sg=progSeg(id,b,i);const rem=end-t;
  // песня не влезает до конца часа: длинный хвост закрываем рекламой и диджеем обычной длины, короткий — одним выходом
  if(t+sg.dur>end){if(id!=='talk'&&rem>22){const r=mk((hashS(id+':tail:'+b)+i)>>>0);sg=i%2?adSeg(id,r):djSeg(id,b,i,r,6+r()*6)}if(t+sg.dur>end)sg=fillSeg(id,b,i,rem)}
  sg.start=t;segs.push(sg);t+=sg.dur;i++}
 B=BLOCKS[key]={b,segs};const keys=Object.keys(BLOCKS);if(keys.length>14)for(const k of keys)if(BLOCKS[k].b<b-1)delete BLOCKS[k];return B}
function progAt(id,T,ahead){if(id==='test'&&FORCE)return{segs:[FORCE]};const b=Math.floor(T/BLK),b2=Math.floor((T+(ahead||0))/BLK);const segs=progBlock(id,b).segs;return{segs:b2!==b?segs.concat(progBlock(id,b2).segs):segs}}
// что сейчас в эфире — для подписи у радио
const VRN={two:'кантри',waltz:'кантри-вальс',blue:'блюграсс',hard:'рок',punk:'панк',boogie:'буги',disco:'диско',funk:'фанк',slow:'соул-баллада',dance:'синти-поп',dark:'тёмный синти',bright:'светлый синти',piano:'баллада',pop:'лёгкий поп'};
const SEGN={news:'новости',show:'утреннее шоу',call:'звонки в студию',interview:'интервью',sports:'спорт',weather:'погода',ad:'реклама',dj:'диджей',id:'позывной'};
function onAir(id,T){const P=progAt(id,T,0);for(const sg of P.segs)if(T>=sg.start&&T<sg.start+sg.dur){const left=Math.max(0,sg.start+sg.dur-T);
  if(sg.type==='song')return{type:'song',label:VRN[sg.song.vr]+(sg.song.singer.g==='f'?', поёт женщина':', поёт мужчина'),left};return{type:sg.type,label:SEGN[sg.type]||sg.type,left}}return null}
let RQ={id:null,last:0,w:null,fresh:false};
// эфирное время: часы компьютера, привязанные к часам звука (сон компьютера и подвисания — пересинхрон)
function wallNow(){const wn=Date.now()/1000-AC.currentTime;if(RQ.w==null||Math.abs(wn-RQ.w)>.35){RQ.w=wn;RQ.id=null}return AC.currentTime+RQ.w}
// голос: пила через три форманты + «тело» из низких гармоник; слоги складываются в слова, интонация падает к концу фразы
function speak(t0,dur,ph){if(!AC||!musicG)return;const L=LEG[ph.v]||LEG.m,p=ph.p||person(mk(hashS(ph.v||'m')),L[0],L[1]),r=mk(ph.seed||1),f0=p.f0*(.97+r()*.06),rate=p.rate;
 const o=AC.createOscillator();o.type='sawtooth';const out=AC.createGain();out.gain.value=0;let dst=musicG;
 if(p.phone){const b1=AC.createBiquadFilter();b1.type='bandpass';b1.frequency.value=1500;b1.Q.value=1.2;b1.connect(musicG);dst=b1}
 out.connect(dst);const F=[0,1,2].map(k=>{const b=AC.createBiquadFilter();b.type='bandpass';b.Q.value=[6,9,11][k];const g=AC.createGain();g.gain.value=[1,.55,.28][k];o.connect(b);b.connect(g);g.connect(out);return b});
 const body=AC.createBiquadFilter();body.type='lowpass';body.frequency.value=f0*3.2;const bg=AC.createGain();bg.gain.value=p.g==='m'?.5:.3;o.connect(body);body.connect(bg);bg.connect(out);
 const ns=AC.createBufferSource();ns.buffer=NB;ns.loop=true;const nb=AC.createBiquadFilter();nb.type='bandpass';nb.frequency.value=2600;nb.Q.value=.9;const ng=AC.createGain();ng.gain.value=0;ns.connect(nb);nb.connect(ng);ng.connect(dst);
 const bn=AC.createGain();bn.gain.value=p.br||0;ns.connect(bn);bn.connect(F[1]);// придыхание
 const G0=(p.phone?.8:.55)*(p.g==='f'?.9:1);let t=t0;const end=t0+dur;o.frequency.setValueAtTime(f0,t0);
 if(ph.laugh){F.forEach((b,k)=>b.frequency.setValueAtTime(VOW[0][k]*p.fk,t0));const n=4+Math.floor(r()*3);for(let i=0;i<n&&t<end-.1;i++){o.frequency.setValueAtTime(f0*(1.35-i*.06),t);out.gain.setValueAtTime(.0001,t);out.gain.linearRampToValueAtTime(G0*.8,t+.02);out.gain.linearRampToValueAtTime(.0001,t+.1);
  ng.gain.setValueAtTime(.06,t);ng.gain.linearRampToValueAtTime(0,t+.05);t+=.15+r()*.04}}
 else{let wl=2+Math.floor(r()*3),si=0;
  while(t<end-.09){const sd=(.095+r()*.1)/rate,vw=VOW[VOWW[Math.floor(r()*VOWW.length)]],pr=(t-t0)/dur;
   F.forEach((b,k)=>b.frequency.setTargetAtTime(vw[k]*p.fk,t,.02));
   o.frequency.setTargetAtTime(f0*(1+p.rng*(.45-pr))*(r()<.18?1+p.rng*.8:1)*(1+(r()-.5)*.05),t,.04);
   if(r()<.5){const plo=r()<.75;nb.frequency.setValueAtTime(plo?1100+r()*900:4200+r()*1200,t);ng.gain.setValueAtTime(0,t);ng.gain.linearRampToValueAtTime(plo?.05:.035,t+.01);ng.gain.linearRampToValueAtTime(0,t+(plo?.03:.06))}
   out.gain.setValueAtTime(.0001,t+.015);out.gain.linearRampToValueAtTime(G0,t+.045);out.gain.setValueAtTime(G0*(.8+r()*.2),t+sd*.7);out.gain.linearRampToValueAtTime(.02,t+sd);
   t+=sd;si++;if(si>=wl){si=0;wl=1+Math.floor(r()*4);t+=.03+r()*.06;if(r()<.12)t+=.12+r()*.2}}
  if(dur>1.6&&r()<.3)o.frequency.setTargetAtTime(f0*(1+p.rng*1.2),end-.25,.05)}// вопрос — подъём в конце
 out.gain.setTargetAtTime(0,end,.03);o.start(t0);o.stop(end+.3);ns.start(t0,r()*1.5);ns.stop(end+.3)}
// пение: тот же голос, но тянет ноту; вибрато, «подъезд» к ноте и хрип — от певца
function sing(t,dur,midi,vw,s){s=s||{};const o=AC.createOscillator(),out=AC.createGain();o.type=s.src||'sawtooth';o.frequency.value=mf(midi);
 if(s.scoop){o.detune.setValueAtTime(-s.scoop,t);o.detune.linearRampToValueAtTime(0,t+.07)}
 if(s.vib&&dur>.25){const l=AC.createOscillator(),lg=AC.createGain();l.frequency.value=5.2+Math.random()*.7;lg.gain.setValueAtTime(0,t);lg.gain.linearRampToValueAtTime(0,t+Math.min(.18,dur*.35));lg.gain.linearRampToValueAtTime(s.vib,t+dur*.8);l.connect(lg);lg.connect(o.detune);l.start(t);l.stop(t+dur+.05)}
 const fk=(s.g==='f'?1.15:.97)*(s.fk||1),V=VOW[vw%VOW.length];[0,1,2].forEach(k=>{const b=AC.createBiquadFilter();b.type='bandpass';b.frequency.value=V[k]*fk;b.Q.value=[6,8,10][k];const g=AC.createGain();g.gain.value=[1,.55,.3][k];o.connect(b);b.connect(g);g.connect(out)});
 if(s.grit){const n=AC.createBufferSource();n.buffer=NB;const nb=AC.createBiquadFilter();nb.type='bandpass';nb.frequency.value=V[1]*fk;nb.Q.value=2;const ng=AC.createGain();ng.gain.value=s.grit*.5;n.connect(nb);nb.connect(ng);ng.connect(out);n.start(t,Math.random());n.stop(t+dur+.05)}
 const v=.4*(s.quiet||1);out.connect(musicG);out.gain.setValueAtTime(.0001,t);out.gain.linearRampToValueAtTime(v,t+.04);out.gain.setValueAtTime(v*.92,t+dur*.8);out.gain.linearRampToValueAtTime(.0001,t+dur);o.start(t);o.stop(t+dur+.05)}
// позывной станции — в её жанре
function jingle(t,seed,style){const r=mk(seed),root=57+Math.floor(r()*7);
 if(style==='country'){[0,4,7,12,16].forEach((n,k)=>pl(root+n,t+k*.08,.06,.6,4000));gl('triangle',root+10,root+12,t+.4,.6,.05,2400,.008,null,.1)}
 else if(style==='rock'){const D=bus('dist');[0,7,12].forEach(n=>nt('sawtooth',mf(root-12+n),t,.9,.18,2600,0,D));cr(t,.12);kk(t,.4,130,55,.2)}
 else if(style==='soul'){[0,4,7,11].forEach(n=>nt('sawtooth',mf(root+n),t,.22,.04,2800));[0,4,7,11].forEach(n=>nt('sawtooth',mf(root+n+2),t+.3,.4,.04,2800));clap(t+.3,.15)}
 else if(style==='synth'){for(let k=0;k<8;k++)nt('square',mf(root+[0,7,12,15,12,7,12,19][k]),t+k*.07,.1,.04,3000);gate(t+.56,.18,.15)}
 else{[0,4,7,12].forEach((n,k)=>{nt('square',mf(root+n),t+k*.11,.22,.05,2400);nt('sine',mf(root+n+12),t+k*.11,.3,.04)});nz('highpass',6000,.7,t+.44,.25,.08)}}
function pips(t){for(let k=0;k<3;k++)nt('sine',1000,t+k*.5,.1,.12)}
function airSched(id,ahead){if(!AC)return;const T0=wallNow(),off=RQ.w,T1=T0+(ahead||.16),P=progAt(id,T0,ahead||.16);if(RQ.id!==id){RQ.id=id;RQ.last=T0;RQ.fresh=true}
 for(const sg of P.segs){if(sg.start+sg.dur<RQ.last||sg.start>T1)continue;
  if(sg.type==='song'){const s0=sg.start+.3,q=sg.song.stepD,N=sg.song.bars*sg.song.spb;let k=Math.max(0,Math.ceil((RQ.last-s0)/q-1e-6));for(;;k++){const ts=s0+k*q;if(ts>T1||k>=N)break;if(ts>RQ.last)songStep(sg.song,k,ts-off)}}
  else{const lead=sg.jingle?.6:0;if(sg.jingle&&sg.start+.05>RQ.last&&sg.start+.05<=T1){if(sg.pips)pips(sg.start+.05-off);else jingle(sg.start+.05-off,sg.seed,sg.style)}
   for(const ph of sg.ph){const ta=sg.start+ph.at+lead;if(ta>RQ.last&&ta<=T1)speak(ta-off,ph.dur,ph);
    // только что включили посреди фразы — договариваем её остаток, а не молчим до следующей
    else if(RQ.fresh&&ta<=RQ.last&&ta+ph.dur>RQ.last+.4)speak(RQ.last-off+.02,ta+ph.dur-RQ.last,ph)}
   if(sg.bed){const s0=sg.start,q=.125;let k=Math.max(0,Math.ceil((RQ.last-s0)/q));for(;;k++){const ts=s0+k*q;if(ts>T1||ts>s0+sg.dur-.3)break;if(ts>RQ.last&&k%4===0)nt('triangle',mf(60+[0,4,7,4][(k/4)%4]),ts-off,.3,.03)}}}}
 RQ.last=T1;RQ.fresh=false}

  // ===================== радио на стойке приёмки =====================
  const UI = WW.UI, h = WW.U.esc;
  const STN = { 88.1: 'country', 92.3: 'rock', 95.5: 'talk', 98.7: 'wrnc', 101.9: 'soul', 104.5: 'synth' };
  const FREQS = [88.1, 92.3, 95.5, 98.7, 101.9, 104.5];
  const SHORT = { country: 'кантри', rock: 'рок', talk: 'новости и разговоры', wrnc: 'WRNC', soul: 'соул и диско', synth: 'синти-поп' };
  const LONG = { country: 'KCTY, кантри и блюграсс', rock: 'классический рок', talk: 'новости и разговоры, без музыки', wrnc: 'WRNC — лёгкая музыка, диджей и новости', soul: 'соул, фанк и диско', synth: 'синти-поп' };
  const KEY = 'ww5_deskRadio';
  const RD = WW.RADIO = { st: { on: false, f: 98.7, vol: .6 }, opened: false };
  try { Object.assign(RD.st, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) { }
  if (!STN[RD.st.f]) RD.st.f = 98.7;
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(RD.st)); } catch (e) { } };
  let out = null, duck = 1, lastLbl = '';
  RD.hasDesk = () => !!(WW.S && WW.started && WW.S.map && WW.S.map.objs.some(o => o.t === 'desk'));
  RD.playing = () => RD.st.on && RD.hasDesk();
  // динамик стойки: обычный приёмник — без «машинной» полосы, чуть шире и теплее
  function chain() {
    if (out) return true; const A = WW.A, c = A.ctx && A.ctx(); if (!c || c.state !== 'running' || !A.master()) return false;
    AC = c; NB = AC.createBuffer(1, AC.sampleRate * 2, AC.sampleRate); const d = NB.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    out = AC.createGain(); out.gain.value = 0; const hp = AC.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 110; const lp = AC.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 5200;
    out.connect(hp); hp.connect(lp); lp.connect(A.master()); retune(); return true;
  }
  // новая станция — новая шина: то, что старая станция уже успела запланировать, гаснет
  function retune() {
    if (musicG) { const old = musicG; old.gain.setTargetAtTime(0, AC.currentTime, .06); setTimeout(() => { try { old.disconnect(); } catch (e) { } }, 2500); }
    musicG = AC.createGain(); musicG.gain.value = 1; musicG.connect(out); BUS = {}; RQ.id = null;
  }
  function crackle() { if (!out) return; const t = AC.currentTime; for (let k = 0; k < 3; k++) { const g = AC.createGain(), b = AC.createBiquadFilter(); b.type = 'bandpass'; b.frequency.value = 1800 + k * 700; b.Q.value = .6; const s = AC.createBufferSource(); s.buffer = NB; s.connect(b); b.connect(g); g.connect(out); g.gain.setValueAtTime(.0001, t + k * .05); g.gain.exponentialRampToValueAtTime(.12, t + k * .05 + .01); g.gain.exponentialRampToValueAtTime(.0001, t + k * .05 + .09); s.start(t + k * .05, Math.random()); s.stop(t + k * .05 + .12); } }
  RD.now = () => { if (!AC && !(WW.A.ctx && WW.A.ctx())) return null; const c = AC || WW.A.ctx(); return onAir(STN[RD.st.f], c.currentTime + (RQ.w != null ? RQ.w : Date.now() / 1000 - c.currentTime)); };
  const mmss = s => Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0');
  RD.label = () => {
    if (!RD.hasDesk()) return '📻 Радио';
    if (!RD.st.on) return '📻 Радио: выкл';
    const n = RD.now(); return '📻 ' + RD.st.f.toFixed(1) + ' · ' + SHORT[STN[RD.st.f]] + (n ? ' — ' + n.label : '');
  };
  RD.tick = function () {
    const want = RD.playing(); const b = document.getElementById('rdBtn');
    if (b) { const l = RD.label(); if (l !== lastLbl) { lastLbl = l; b.textContent = l; } b.classList.toggle('on', want); }
    const now = document.getElementById('rdNow'); if (now) { const n = want && RD.now(); const t = n ? 'В эфире: ' + n.label + ' · до конца ' + mmss(n.left) : RD.hasDesk() ? 'Радио выключено.' : ''; if (now.textContent !== t) now.textContent = t; }
    if (!want && !out) return; if (!chain()) return;
    duck = WW.MOD && WW.MOD.key === 'interior' ? 0 : 1; // сидишь в машине — стойку не слышно
    const lv = want ? (.12 + RD.st.vol * .88) * duck : 0;
    out.gain.setTargetAtTime(lv * .85, AC.currentTime, .15);
    if (lv > 0) airSched(STN[RD.st.f], 1.2); else RQ.id = null; // выключено — эфир всё равно идёт, просто мимо нас
  };
  setInterval(RD.tick, 200);
  RD.tune = f => { f = +f; if (!STN[f]) return; RD.st.f = f; RD.st.on = true; save(); if (out) { retune(); crackle(); } RD.render(); };
  RD.power = () => { RD.st.on = !RD.st.on; save(); WW.A.unlock && WW.A.unlock(); if (RD.st.on && out) { RQ.id = null; crackle(); } RD.render(); };
  RD.vol = v => { RD.st.vol = Math.max(0, Math.min(1, v)); save(); };
  // окошко радио: не модальное, игра идёт дальше
  RD.render = function () {
    const p = document.getElementById('rdPop'); if (!p) return; const s = RD.st, desk = RD.hasDesk();
    p.innerHTML = `<div class="rdh"><b>📻 Радио на стойке приёмки</b><span style="flex:1"></span><button class="btn sm" data-a="rdClose" aria-label="Закрыть">✕</button></div>` +
      (desk ? `<div class="row rdrow"><button class="btn sm ${s.on ? 'pri' : ''}" data-a="rdPower">${s.on ? 'Выключить' : 'Включить'}</button><span class="mut sm">Громкость</span><input type="range" min="0" max="100" value="${Math.round(s.vol * 100)}" data-i="rdVol" aria-label="Громкость радио"></div>
      <div class="rdst">${FREQS.map(f => `<button class="btn sm rdf ${s.on && f === s.f ? 'pri' : ''}" data-a="rdTune" data-f="${f}" title="${h(LONG[STN[f]])}"><b>${f.toFixed(1)}</b><span>${h(SHORT[STN[f]])}</span></button>`).join('')}</div>
      <div class="rdnow" id="rdNow"></div>
      <div class="mut sm">Эфир идёт сам по себе, даже когда радио выключено: включишь — попадёшь в середину того, что сейчас играет. В салоне машины ловятся те же станции.</div>`
        : `<div class="mut">Радио стоит на стойке приёмки. Поставь стойку в «Стройке» — и включай.</div>`);
    lastLbl = ''; RD.tick();
  };
  RD.open = () => {
    let p = document.getElementById('rdPop'); RD.opened = true; WW.A.unlock && WW.A.unlock();
    if (p) { p.remove(); return; } // повторный клик — закрыть
    p = document.createElement('div'); p.id = 'rdPop'; document.body.appendChild(p); RD.render();
  };
  RD.close = () => { const p = document.getElementById('rdPop'); if (p) p.remove(); };
  Object.assign(UI.act, { rdOpen: () => RD.open(), rdClose: () => RD.close(), rdPower: () => RD.power(), rdTune: d => RD.tune(d.f), rdVol: (d, el) => RD.vol(+el.value / 100) });
  // кнопка в полосе новостей
  const strip = document.getElementById('radio');
  if (strip && !document.getElementById('rdBtn')) { const b = document.createElement('button'); b.id = 'rdBtn'; b.className = 'rdbtn'; b.dataset.a = 'rdOpen'; b.title = 'Радио на стойке приёмки: станции и громкость'; b.textContent = '📻 Радио'; strip.appendChild(b); }
  window.addEventListener('keydown', e => { if (e.key === 'Escape' && document.getElementById('rdPop')) { RD.close(); e.stopPropagation(); e.preventDefault(); } }, true);
})(globalThis.WW);
