// ===== v7.0: семь новых салонов. Исходник — interior/kits7.src.js, tools/splice7.py вклеивает его внутрь блока стенда. =====
// saab   — Skarv 9000: торпеда-«крыло» вокруг водителя, консоль развёрнута к водителю, ключ между сиденьями, зелёная подсветка, кнопка «Black panel»
// jag    — Covington XJ (XJ40): шпон корня ореха во всю ширину, хромированные ободки, два больших прибора и столбики-индикаторы, J-образная кулиса
// merc   — Sternberg 124 / 300D / 450SL: строгая чёрная торпеда, узкая полоса зебрано, три круглых прибора, четыре дефлектора, большой руль со звездой
// fifties— Bel Rey, Marathon, Model A: крашеный металл в цвет кузова с хромом, веер спидометра под козырьком, большой тонкий руль с хромовым кольцом
// wrap   — японские спорткары 90-х: кокпит, консоль к водителю, тахометр по центру, трёхспицевый руль с подушкой
// twin   — Vetta, DMC-12: два «кокпита», глубокий колодец приборов, высокая консоль со столбиком маленьких приборов
// bus    — Kombi: сидишь над колесом, плоская железная панель, почти горизонтальный большой руль, рычаг КПП из пола
const BASE7=k=>JSON.parse(JSON.stringify(GEO[k]));
Object.assign(GEO,{
 saab:Object.assign(BASE7('euro'),{cam:{y:1.16,th:20,f:690},DX:.76,BELT:.94,RAIL:1.22,ROOFY:1.24,RX:.68,AZT:1.06,AZB:1.64,
  ws:{by:.95,bz:1.70,bw:.74,tz:1.06,tw:.62},face:{y0:.56,z0:1.40,s:.16},dt:[0,-.02,-.34],whc:[-.37,.78,1.12],wt:28,
  d:{ly:.905,lz:1.36,ft:.875,fb:.56,fbp:.62},m:{clu:[-.37,.775,.8,1.31],glove:[.26,.64,.63,.73],ash:[-.06,.06,.58,.6],mat:[1.0,1.44,.62,1.04],arm:[0,.46,.66]},con:{y:.44,z0:.62,z1:1.12,xw:.13}}),
 jag:Object.assign(BASE7('euro'),{cam:{y:1.13,th:20,f:690},DX:.74,BELT:.92,RAIL:1.18,ROOFY:1.20,RX:.66,
  ws:{by:.93,bz:1.72,bw:.73,tz:1.08,tw:.6},face:{y0:.56,z0:1.42,s:.09},dt:[0,-.025,-.3],whc:[-.36,.77,1.14],wt:27,
  d:{ly:.895,lz:1.42,ft:.865,fb:.56,fbp:.6},m:{clu:[-.36,.77,.82],glove:[.22,.62,.62,.74],ash:[-.06,.06,.575,.6],mat:[1.0,1.44,.62,1.04],arm:[0,.46,.66]},con:{y:.45,z0:.62,z1:1.14,xw:.13}}),
 merc:Object.assign(BASE7('euro'),{d:{ly:.935,lz:1.39,ft:.9,fb:.56,fbp:.6},m:{clu:[-.37,.80,.86,1.33],glove:[.24,.64,.6,.72],ash:[-.06,.06,.575,.6],mat:[1.0,1.44,.62,1.04],arm:[0,.47,.66]}}),
 fifties:Object.assign(BASE7('truck'),{cam:{y:1.24,th:21,f:680},DX:.86,BELT:1.0,RAIL:1.30,ROOFY:1.33,RX:.8,DY0:.2,AZT:1.12,AZB:1.6,vz:1.2,
  ws:{by:1.0,bz:1.62,bw:.82,tz:1.14,tw:.74},face:{y0:.64,z0:1.48,s:.12},dt:[0,-.02,-.24],seat:{o:[-.85,.48,.56],d:[0,.03,1]},floorY:.16,whc:[-.38,.86,1.08],wt:42,
  d:{ly:.965,lz:1.45,ft:.94,fb:.66,fbp:.7},m:{clu:[-.38,.83,.86,1.395],glove:[.3,.7,.7,.84],ash:[-.06,.06,.69,.715],mat:[1.02,1.5,.6,1.02],arm:[0,.52,.66]},con:null}),
 wrap:Object.assign(BASE7('jp'),{cam:{y:1.04,th:21,f:690},BELT:.82,RAIL:1.09,ROOFY:1.11,AZT:.97,AZB:1.70,
  ws:{by:.82,bz:1.76,bw:.69,tz:1.0,tw:.55},face:{y0:.5,z0:1.36,s:.3},dt:[0,-.02,-.45],seat:{o:[-.70,.32,.58],d:[0,.04,1]},whc:[-.36,.68,1.08],wt:27,
  d:{ly:.79,lz:1.26,ft:.765,fb:.52,fbp:.56},m:{clu:[-.36,.74,.68,1.30],glove:[.28,.62,.58,.68],ash:[.15,.25,.555,.575],mat:[.96,1.4,.6,1.06],arm:[0,.38,.64]},con:{y:.38,z0:.62,z1:1.06,xw:.13}}),
 twin:Object.assign(BASE7('muscle'),{cam:{y:.98,th:22,f:660},
  d:{ly:.775,lz:1.17,ft:.76,fb:.5,fbp:.54},m:{clu:[-.39,.64,.7,1.235],glove:[.32,.64,.56,.69],ash:[.2,.28,.55,.57],mat:[.98,1.4,.58,1.08],arm:[0,.4,.62]},con:{y:.44,z0:.62,z1:1.0,xw:.14}}),
 bus:Object.assign(BASE7('small'),{cam:{y:1.42,th:24,f:640},DX:.8,BELT:1.18,RAIL:1.5,ROOFY:1.53,RX:.74,DZ0:.5,DZ1:1.14,DY0:.36,AZT:1.24,AZB:1.18,vz:null,
  ws:{by:1.18,bz:1.20,bw:.78,tz:1.14,tw:.74},face:{y0:.86,z0:1.14,s:.02},dt:[0,-.01,-.05],seat:{o:[-.79,.72,.6],d:[0,.02,1]},floorY:.42,roofZ:.95,whc:[-.42,1.02,.86],wt:62,
  d:{ly:1.16,lz:1.13,ft:1.15,fb:.88,fbp:.9},m:{clu:[-.42,1.03,.78,1.0],glove:[.3,.66,.92,1.06],ash:[-.05,.05,.94,.96],mat:[.82,1.08,.6,1.0],arm:[0,.76,.66]},con:null})
});
Object.assign(SHK,{
 saab:{dash:'saab',door:'cloth',seat:'ribbed',con:'tower',hood:'low',roof:'cloth',pill:'thin',stack:'angled',clim:'rotary'},
 jag:{dash:'jag',door:'wood',seat:'ribbed',con:'wood',hood:'ridge',roof:'cloth',pill:'trim',stack:'angled',clim:'rotary'},
 merc:{dash:'merc',door:'wood',seat:'ribbed',con:'wood',hood:'ridge',roof:'cloth',pill:'trim',stack:'angled',clim:'rotary'},
 fifties:{dash:'fifties',door:'metal',seat:'bench',con:'none',hood:'fifties',roof:'board',pill:'paint',stack:'flat',clim:'levers'},
 wrap:{dash:'wrap',door:'cloth',seat:'sport',con:'tower',hood:'low',roof:'cloth',pill:'thin',stack:'tower',clim:'jpsliders'},
 twin:{dash:'twin',door:'molded',seat:'highback',con:'waterfall',hood:'scoop',roof:'ttop',pill:'dark',stack:'cockpit',clim:'sliders'},
 bus:{dash:'bus',door:'metal',seat:'thin',con:'none',hood:'none',roof:'board',pill:'paint',stack:'small',clim:'tunnel'}});
Object.assign(KITS,{
 saab:{n:'шведский хэтч',dash:'black',strip:'black',cluster:'saab',wheel:'saab',shift:'console',seats:'buckets',pat:'cloth',floor:'carpet',pb:'lever',hood:1},
 jag:{n:'английский седан',dash:'trim',strip:'wood',cluster:'jag',wheel:'jag',shift:'console',seats:'buckets',pat:'leather',floor:'carpet',pb:'lever',hood:0},
 merc:{n:'немецкий седан',dash:'black',strip:'wood',cluster:'merc',wheel:'merc',shift:'console',seats:'buckets',pat:'vinyl',floor:'carpet',pb:'pedal',hood:1},
 fifties:{n:'американец 50-х',dash:'paint',strip:'none',cluster:'fifties',wheel:'fifties',shift:'column',seats:'bench',pat:'vinyl',floor:'rubber',pb:'pedal',hood:0},
 wrap:{n:'японский спорткар',dash:'black',strip:'black',cluster:'jdm',wheel:'jdm',shift:'console',seats:'buckets',pat:'cloth',floor:'carpet',pb:'lever',hood:1},
 twin:{n:'спорткар с двумя кокпитами',dash:'black',strip:'alu',cluster:'twin',wheel:'sport',shift:'console',seats:'buckets',pat:'leather',floor:'carpet',pb:'lever',hood:0},
 bus:{n:'автобус',dash:'paint',strip:'none',cluster:'single',wheel:'bus',shift:'floor',seats:'buckets',pat:'vinyl',floor:'rubber',pb:'lever',hood:0}});
Object.assign(KTRIM,{
 saab:[{id:'gry',n:'серый велюр',c:'#55595f',h:'#b0b3b8'},{id:'blk',n:'чёрная кожа',c:'#26272a',h:'#7b7d81'},{id:'bge',n:'бежевая кожа',c:'#a48c6a',h:'#ddd0bb'},{id:'blu',n:'синий велюр',c:'#2c3a55',h:'#9ba6bb'}],
 jag:[{id:'mag',n:'кожа «магнолия»',c:'#c9b891',h:'#efe6d2'},{id:'bge',n:'бежевая кожа',c:'#a98a5f',h:'#e0cfb2'},{id:'blk',n:'чёрная кожа',c:'#2a2a2c',h:'#7f8084'},{id:'dov',n:'кожа «голубь»',c:'#7d7f7c',h:'#c6c7c3'}],
 merc:[{id:'blk',n:'чёрный MB-Tex',c:'#28292c',h:'#7d7f84'},{id:'pal',n:'MB-Tex «паломино»',c:'#a0703f',h:'#dcc0a0'},{id:'cre',n:'кремовый MB-Tex',c:'#c3b28a',h:'#ece3cc'},{id:'blu',n:'синий MB-Tex',c:'#2f3c56',h:'#a0aabd'}],
 fifties:[{id:'rw',n:'красно-белый винил',c:'#8e2422',h:'#e8e1cf'},{id:'tq',n:'бирюзовый винил',c:'#2e7c7a',h:'#d8ece6'},{id:'bk',n:'чёрно-белый винил',c:'#232426',h:'#e6e2d6'},{id:'tn',n:'бежевый винил',c:'#a5875a',h:'#e9ddc4'}],
 wrap:[{id:'blk',n:'чёрная ткань',c:'#242528',h:'#76787d'},{id:'gry',n:'серая ткань',c:'#4d5157',h:'#a9adb3'},{id:'red',n:'чёрно-красная ткань',c:'#2a2223',h:'#b0443e'},{id:'blu',n:'синяя ткань',c:'#253047',h:'#8e9ab2'}],
 twin:[{id:'blk',n:'чёрная кожа',c:'#26272a',h:'#7b7d81'},{id:'red',n:'красная кожа',c:'#7d2224',h:'#cf9894'},{id:'gry',n:'серая кожа',c:'#5c6066',h:'#b5b8bc'},{id:'tan',n:'кожа «седло»',c:'#8a6646',h:'#d3bb9c'}],
 bus:[{id:'bge',n:'бежевый винил',c:'#b2a17c',h:'#e6dcc4'},{id:'blk',n:'чёрный винил',c:'#2a2b2d',h:'#77797d'},{id:'brn',n:'коричневый винил',c:'#6a4a30',h:'#c8ad90'},{id:'plaid',n:'клетчатый винил',c:'#7a4a2c',h:'#d7b48a'}]});
Object.assign(FLEET,{saab:[['Skarv','9000',1986,1991]],jag:[['Covington','XJ',1988,1991]],merc:[['Sternberg','124',1986,1991],['Sternberg','300D',1977,1985],['Sternberg','450SL',1973,1989]],
 fifties:[['Corvan','Bel Rey',1955,1957],['Chequer','Marathon',1962,1982],['Halford','Model A',1928,1931]],wrap:[['Tomiya','Sora A80',1993,1998],['Nisora','Zeta',1990,1996],['Mazura','Rota 7',1986,1991],['Nisora','240',1989,1994],['Pleiad','Imprex WRX',2002,2007]],
 twin:[['Corvan','Vetta',1968,1982],['Dalmore','DMC-12',1981,1983]],bus:[['Volkswerk','Kombi',1968,1979]]});
// старые киты больше не показывают машины, которые переехали в новые салоны
FLEET.euro=FLEET.euro.filter(m=>!['Skarv','Covington','Sternberg'].includes(m[0]));FLEET.jp=FLEET.jp.filter(m=>m[1]!=='Rota 7');FLEET.us=FLEET.us.filter(m=>m[1]!=='Bel Rey');
// пункты в выборе салона на стенде
{const sel=$('#kitsel');if(sel)for(const [k,n] of [['saab','Skarv 9000'],['jag','Covington XJ'],['merc','Sternberg'],['fifties','50-е: Bel Rey'],['wrap','Японский спорткар'],['twin','Vetta / DMC-12'],['bus','Kombi']]){const op=D.createElement('option');op.value=k;op.textContent=n;sel.appendChild(op)}}

// ---------- общие помощники для новых торпед ----------
const DASH7={},CLU7={},WHEEL7={},DOOR7={},HOOD7={};
const STRIP7={saab:[[-.60,.70,-.14,.86],[-.10,.60,.16,.84]],jag:[[-.60,.68,-.14,.86],[-.12,.60,.12,.84]],merc:[[-.60,.69,-.16,.89],[-.12,.60,.14,.86]],fifties:[[-.62,.76,-.16,.92],[-.12,.72,.12,.9]],
 wrap:[[-.60,.56,-.14,.75],[-.10,.50,.16,.74]],twin:[[-.62,.56,-.16,.76],[-.14,.44,.14,.74]],bus:[[-.62,.9,-.2,1.12],[-.1,.9,.1,1.1]]};
// плита, развёрнутая к водителю вокруг вертикали: центр org, ширина w, высота h по ey, толщина dp вглубь
function slab7(par,org,ang,w,h,ey,dp,cFace,cSide,cTop){const ex=[Math.cos(ang),0,-Math.sin(ang)],nz=nrm(cross(ex,ey)),nn=nz[2]>0?nz.map(v=>-v):nz;
 const A=(u,v,k)=>add(add(add(org,ex,u),ey,v),nn,k||0);
 qd(par,[A(-w/2,h/2,dp),A(-w/2,h/2,0),A(-w/2,-h/2,0),A(-w/2,-h/2,dp)],cSide);qd(par,[A(w/2,h/2,dp),A(w/2,h/2,0),A(w/2,-h/2,0),A(w/2,-h/2,dp)],cSide);
 qd(par,[A(-w/2,h/2,dp),A(w/2,h/2,dp),A(w/2,h/2,0),A(-w/2,h/2,0)],cTop);
 qd(par,[A(-w/2,h/2,dp),A(w/2,h/2,dp),A(w/2,-h/2,dp),A(-w/2,-h/2,dp)],cFace);return{A,ex,ey,nz:nn,front:A(0,0,dp)}}
const exA=a=>[Math.cos(a),0,-Math.sin(a)];
// узор «корень ореха»
function burlDefs(defs){if(D.getElementById('burl'))return;const p=S('pattern',{id:'burl',patternUnits:'userSpaceOnUse',width:160,height:90},defs);S('rect',{width:160,height:90,fill:'#5b3519'},p);
 const r=mk(77);for(let i=0;i<26;i++){const cx=r()*160,cy=r()*90,rx=4+r()*16,ry=2+r()*8;S('ellipse',{cx,cy,rx,ry,fill:'none',stroke:r()<.5?'#3e220e':'#7b4a24','stroke-width':.8+r()*1.6,opacity:.8,transform:`rotate(${r()*180} ${cx} ${cy})`},p)}
 for(let i=0;i<40;i++)S('circle',{cx:r()*160,cy:r()*90,r:.6+r()*1.6,fill:'#2c170a',opacity:.8},p);
 const gl=S('linearGradient',{id:'burlGl',x1:0,y1:0,x2:0,y2:1},defs);S('stop',{offset:0,'stop-color':'#fff','stop-opacity':.22},gl);S('stop',{offset:.4,'stop-color':'#fff','stop-opacity':.04},gl);S('stop',{offset:1,'stop-color':'#000','stop-opacity':.12},gl)}
const woodFace=(par,pts)=>{qd(par,pts,'url(#burl)');qd(par,pts,'url(#burlGl)',{class:'np'})};
// мелкая клавиша с подписью
function key7(par,x,y,w,h,lab,col,fs){const k=G(par,{transform:`translate(${x},${y})`});S('rect',{x:-w/2,y:-h/2,width:w,height:h,rx:5,fill:col||'#151618',stroke:'#3c3e42','stroke-width':2},k);if(lab)txt(k,0,(fs||11)*.38,lab,{'text-anchor':'middle','font-size':fs||11,fill:'#c9ccd0','font-weight':600});return k}
// аналоговые часы декоративные (настоящие часы — clockK)
function anaClock(par,r,face,ink){S('circle',{r:r+5,fill:'none',stroke:E.chrome,'stroke-width':4},par);S('circle',{r,fill:face},par);for(let i=0;i<12;i++){const a=i*Math.PI/6;S('path',{d:`M${Math.cos(a)*r*.8},${Math.sin(a)*r*.8} L${Math.cos(a)*r*.95},${Math.sin(a)*r*.95}`,stroke:ink,'stroke-width':i%3?1.5:3},par)}
 const h=new Date(),ha=(h.getHours()%12+h.getMinutes()/60)*Math.PI/6-Math.PI/2,ma=h.getMinutes()*Math.PI/30-Math.PI/2;S('path',{d:`M0,0 L${Math.cos(ha)*r*.5},${Math.sin(ha)*r*.5}`,stroke:ink,'stroke-width':3.5,'stroke-linecap':'round'},par);S('path',{d:`M0,0 L${Math.cos(ma)*r*.75},${Math.sin(ma)*r*.75}`,stroke:ink,'stroke-width':2.2,'stroke-linecap':'round'},par)}

// ---------- общие куски торпед ----------
const slots7=(dl,x0,x1,st_,z0,z1)=>{const w=GK.ws;for(let x=x0;x<=x1;x+=st_)qd(dl,[[x,w.by-.004,w.bz-z0],[x+st_*.55,w.by-.004,w.bz-z0],[x+st_*.55,w.by-.006,w.bz-z1],[x,w.by-.006,w.bz-z1]],'#0b0b0c',{opacity:.85,class:'np'})};
const lip7=(dl,col)=>{const d=GK.d;qd(dl,[[-DX,d.ly,d.lz],[DX,d.ly,d.lz],fp3(DX,d.ft),fp3(-DX,d.ft)],col)};
function face7(dl,c,o,fill,mat,noGrain){const d=GK.d,face=[fp3(-DX,d.ft),fp3(DX,d.ft),fp3(DX,d.fbp),fp3(.15,d.fbp),fp3(.15,d.fb),fp3(-DX,d.fb)];const fe=qd(dl,face,fill);if(!noGrain)grain(dl,face,.1);faceHot(fe,c,o,mat);return face}
const faceGrad=(o,id,col,a,b,cc)=>{const d=GK.d,fT=P(fp3(0,d.ft)),fB=P(fp3(0,d.fb));return grad(o.defs,id,[[0,sh(col,a)],[.22,sh(col,cc==null?-.06:cc)],[1,sh(col,b)]],0,fT[1],0,fB[1],{u:1})};
// мягкий валик по кромке
function roll7(dl,o,col){const d=GK.d,r=.032,cz=d.lz+.005,cy=d.ly-.012;qd(dl,[[-DX,cy+r,cz],[DX,cy+r,cz],[DX,cy,cz-r],[-DX,cy,cz-r]],grad(o.defs,'roll7',[[0,sh(col,.22)],[1,sh(col,-.25)]],0,P([0,cy+r,cz])[1],0,P([0,cy,cz-r])[1],{u:1}));qd(dl,[[-DX,cy,cz-r],[DX,cy,cz-r],fp3(DX,d.ft),fp3(-DX,d.ft)],sh(col,-.35))}
// колодец приборов с козырьком: x0..x1, верх козырька hb, низ y0, насколько козырёк выступает к водителю — k
function well7(dl,o,x0,x1,y0,hb,k,col,shape){const z1=zf(hb)+.01,z0=zf(y0)-k;qd(dl,fq(x0+.02,x1-.02,y0-.15,y0+.03,.002),'#0c0c0d');clusterK(car,o);
 qd(dl,[[x0,hb,z1],[x1,hb,z1],[x1,hb+.004,z0+.05],[x0,hb+.004,z0+.05]],sh(col,.08));
 qd(dl,[[x0,hb+.004,z0+.05],[x1,hb+.004,z0+.05],[x1,y0+.02,z0],[x0,y0+.02,z0]],grad(o.defs,'well7',[[0,sh(col,.05)],[1,sh(col,-.32)]],0,0,0,1));
 for(const x of [x0,x1])qd(dl,[[x,hb,z1],[x,hb+.004,z0+.05],[x,y0+.02,z0],[x,y0,z0+.01],fp3(x,y0-.01)],sh(col,x<0?-.1:-.35));
 ln(dl,[[x0,hb+.005,z0+.05],[x1,hb+.005,z0+.05]],sh(col,.4),2,{opacity:.6,class:'np'})}
function knee7(dl,col){const d=GK.d;qd(dl,[fp3(-DX+.01,d.fb),fp3(-.16,d.fb),[-.16,d.fb-.08,zf(d.fb)-.03],[-DX+.01,d.fb-.08,zf(d.fb)-.03]],col)}
function tail7(dl,c,o,raceAt){E.ashG=G(dl,{});drawAsh();E.gbG=G(dl,{});drawGlove();E.spareG=G(dl,{});drawSpare();if(o.RACE){podK(dl,c,raceAt);techK(dl,.42,GK.m.glove[2]+.02)}}

// ---------- Skarv 9000: торпеда-крыло вокруг водителя ----------
DASH7.saab=function(c,o){const {T,TD,chrome,defs}=o,dl=L.dash,d=GK.d,s=GK.face.s,ey=nrm([0,1,-s]);
 dashTop(dl,c,o,sh(T,-.04));slots7(dl,-.56,.56,.034,.05,.085);vinK(dl,c);cracksK(dl,o);lip7(dl,sh(T,.1));
 face7(dl,c,o,faceGrad(o,'dface',T,-.22,-.34),'пластик');
 // длинный дефлектор во всю ширину пассажира
 {const g=fpanel(dl,.47,.815),lv=G(g,{});S('rect',{x:-260,y:-16,width:520,height:32,rx:4,fill:'#0e0f10',stroke:sh(T,-.4),'stroke-width':3},g);g.appendChild(lv);for(let i=0;i<3;i++)S('rect',{x:-252,y:-11+i*8,width:504,height:4,fill:'#33363a'},lv);E.ventR=lv;
  drag(g,'pvent',{move(e,p,d){st.vents=cl(st.vents+d[1]*.03,-1,1)},end(e,p,m){A.knob();if(m<6)say('Длинная щель дефлектора через всю панель пассажира.','')}})}
 // крыло водителя: выступающая плита от двери до консоли
 const k=.065,yT=.865,yB=.6;qd(dl,[fp3(-DX,yT),fp3(.1,yT),fp3(.1,yT,k),fp3(-DX,yT,k)],sh(T,.06));
 qd(dl,[fp3(-DX,yT,k),fp3(.1,yT,k),fp3(.1,yB,k),fp3(-DX,yB,k)],faceGrad(o,'wing7',T,-.12,-.3,-.04));grain(dl,[fp3(-DX,yT,k),fp3(.1,yT,k),fp3(.1,yB,k),fp3(-DX,yB,k)],.1);
 ln(dl,[fp3(-DX,yT,k),fp3(.1,yT,k)],sh(T,.35),1.6,{opacity:.6,class:'np'});
 well7(dl,o,-.65,-.1,.7,.95,.17,sh(T,-.02));
 // консоль развёрнута к водителю
 const ang=.26,org=fp3(.07,.69,k+.005),sb=slab7(dl,org,ang,.32,.36,ey,.03,'#141517',sh(T,-.45),sh(T,-.15));
 const sg_=stackMount(dl,o,add(sb.front,sb.nz,.002),exA(ang),ey,.8);S('rect',{x:-180,y:-170,width:360,height:340,rx:10,fill:'#141516',stroke:'#46484c','stroke-width':3},sg_);
 stackBody(sg_,c,o,{rb:'#16171a',rf:'#0e0f10',clim:'rotary'});
 // кнопка «Black panel»: гасит всё, кроме спидометра
 {const g=panel(dl,S3(add(sb.A(-.11,.165,.03),sb.nz,.003),exA(ang),ey),0,0);const k_=key7(g,0,0,92,30,'BLACK PANEL','#151618',10);E.bpLed=S('rect',{x:-40,y:-9,width:6,height:6,rx:1,fill:'#3a2a10'},k_);
  hot(k_,'blackpanel',()=>{A.click();E.bp=!E.bp;E.bpLed.setAttribute('fill',E.bp?'#7fffb0':'#3a2a10');if(E.clP){const kids=E.clP.querySelectorAll('#clIn > g');kids.forEach(n=>{if(!n.contains(E.spdN))n.style.opacity=E.bp?.08:1})}say(E.bp?'«Black panel»: погасли все приборы, кроме спидометра. Так задумано для ночной трассы — меньше бликов в глазах.':'Приборы снова горят все.','')},{clk:1})}
 ventK(dl,[-.7,.8],'rect',T,'lvent');lightsK(dl,[-.7,.66],T,'rotary',o);clockK(dl,c,o,[.34,.88],'digital',.62);
 tail7(dl,c,o,[-.37,.99,1.34]);knee7(dl,sh(T,-.2))};

// ---------- Covington XJ: шпон корня ореха во всю ширину ----------
DASH7.jag=function(c,o){const {T,TD,chrome,defs}=o,dl=L.dash,d=GK.d;burlDefs(defs);
 dashTop(dl,c,o,sh(T,-.1));slots7(dl,-.5,.5,.03,.06,.09);vinK(dl,c);cracksK(dl,o);roll7(dl,o,T);
 const face=[fp3(-DX,d.ft),fp3(DX,d.ft),fp3(DX,d.fbp),fp3(.15,d.fbp),fp3(.15,d.fb),fp3(-DX,d.fb)];woodFace(dl,face);const fe=qd(dl,face,'transparent');faceHot(fe,c,o,'шпон корня ореха');
 for(const y of [d.ft-.004,d.fb+.004])ln(dl,[fp3(-DX,y,.002),fp3(DX,y,.002)],chrome,1.6,{opacity:.8,class:'np'});
 // колодец приборов в дереве с кожаным козырьком
 well7(dl,o,-.66,-.08,.68,.92,.1,T);
 // часы со стрелками посередине, хромированные ободки
 {const g=fpanel(dl,-.0,.815);anaClock(g,44,'#f2ecde','#1a1a1a');hot(g,'anaclock',()=>{A.knob();say('Часы со стрелками в хромированном ободке, посреди шпона. Идут.','')},{clk:1})}
 const sg_=stackMount(dl,o,fp3(0,.67,.012),[1,0,0],nrm([0,1,-GK.face.s]),.74);S('rect',{x:-176,y:-140,width:352,height:300,rx:10,fill:'url(#burl)',stroke:chrome,'stroke-width':3},sg_);S('rect',{x:-160,y:-124,width:320,height:268,rx:6,fill:'#120c08',opacity:.55},sg_);
 stackBody(sg_,c,o,{rb:'#1a1412',rf:'#0e0b09',clim:'rotary'});
 ventK(dl,[-.69,.8],'round',T,'lvent');ventK(dl,[.69,.8],'round',T,'pvent');lightsK(dl,[-.71,.66],T,'chrome',o);clockK(dl,c,o,[.42,.835],'digital',.62);
 tail7(dl,c,o,[-.36,1.0,1.4]);knee7(dl,sh(T,-.15))};

// ---------- Sternberg: строгая чёрная торпеда с полосой зебрано ----------
DASH7.merc=function(c,o){const {T,TD,chrome,defs}=o,dl=L.dash,d=GK.d;
 dashTop(dl,c,o,T);slots7(dl,-.56,.56,.035,.06,.09);vinK(dl,c);cracksK(dl,o);roll7(dl,o,T);
 face7(dl,c,o,faceGrad(o,'dface',T,-.25,-.3,-.08),'мягкий пластик');
 stripK(dl,-DX+.02,DX-.02,.705,.742,o,null);ln(dl,[fp3(-DX+.02,.743,.003),fp3(DX-.02,.743,.003)],chrome,1.2,{opacity:.6,class:'np'});
 well7(dl,o,-.64,-.1,.75,.955,.14,T);
 // четыре дефлектора: два по краям, два над консолью
 ventK(dl,[-.69,.84],'wide',T,'lvent');ventK(dl,[.69,.84],'wide',T,'pvent');
 const sg_=stackMount(dl,o,fp3(0,.74,.012),[1,0,0],nrm([0,1,-GK.face.s]),.8);S('rect',{x:-176,y:-160,width:352,height:322,rx:8,fill:'#141516',stroke:'#4b4d51','stroke-width':3},sg_);
 stackBody(sg_,c,o,{rb:'#141517',rf:'#0e0f10',clim:'rotary'});
 lightsK(dl,[-.71,.65],T,'rotary',o);clockK(dl,c,o,[.48,.84],'black',.86);
 tail7(dl,c,o,[-.37,.99,1.44]);knee7(dl,sh(T,-.15))};

// ---------- 50-е: крашеный металл и хром ----------
DASH7.fifties=function(c,o){const {T,TD,chrome,defs,BAD,NORM}=o,dl=L.dash,d=GK.d,w=GK.ws,pc=c.paint;
 const top=[[-DX+.03,w.by-.002,w.bz-.02],[DX-.03,w.by-.002,w.bz-.02],[DX,d.ly,d.lz],[-DX,d.ly,d.lz]];qd(dl,top,sh(pc,-.2));grain(dl,top,.1);vinK(dl,c);
 S('path',{d:cylPath([-DX,d.ly+.004,d.lz+.004],[DX,d.ly+.004,d.lz+.004],.02),fill:sh(pc,-.35)},dl);
 const face=face7(dl,c,o,faceGrad(o,'dface',pc,.14,-.28,-.02),'крашеный металл');
 if(c.rust>.4||BAD)for(let i=0;i<4;i++)rustL(dl,FACE,rf(.1,2*DX-.1),rf(.05,.2),rf(.01,.025),rf(.008,.02));
 // хромовые полосы через всю панель
 for(const y of [.905,.735])S('path',{d:cylPath(fp3(-DX+.02,y,.006),fp3(DX-.02,y,.006),.007),fill:chrome},dl);
 // козырёк-«бровь» над приборами в цвет кузова
 well7(dl,o,-.66,-.1,.78,1.0,.12,pc);
 // огромная решётка динамика посередине с названием
 {const g=fpanel(dl,.0,.85);S('rect',{x:-120,y:-56,width:240,height:112,rx:20,fill:chrome},g);S('rect',{x:-110,y:-46,width:220,height:92,rx:14,fill:'#1a1b1c'},g);for(let x=-100;x<=100;x+=8)S('rect',{x,y:-42,width:4,height:84,fill:chrome,opacity:.85},g);
  txt(g,0,8,c.mn,{'text-anchor':'middle','font-size':26,fill:'#f1e6c8','font-family':'Special Elite,serif','font-style':'italic'});hot(g,'spkgrille',()=>{A.knob();say('Хромированная решётка динамика во всю середину панели. Под ней один динамик на всю машину.','')},{clk:1})}
 // ламповое радио с хромированными клавишами
 {const g=stackMount(dl,o,fp3(0,.79,.004),[1,0,0],[0,1,-GK.face.s],.62);if(o.RACE)buildStack(c,Object.assign({},o,{stackG:g}));else{const rd=G(g,{});E.zRadio=rd;radioK(rd,c,o,chrome,'#1c1d1f')}}
 lightsK(dl,[-.68,.72],pc,'chrome',o);clockK(dl,c,o,[.5,.79],'white',.7);
 {const g=G(dl,{});S('path',{d:cylPath(fp3(.32,.93,.035),fp3(.7,.93,.035),.009),fill:chrome},g);for(const x of [.32,.7])S('path',{d:cylPath(fp3(x,.93,0),fp3(x,.93,.035),.008),fill:chrome},g);hot(g,'grab',()=>{A.clank();say('Хромированный поручень для пассажира. Держит крепко.','')},{clk:1})}
 tail7(dl,c,o,[-.38,1.05,1.42])};

// ---------- японский спорткар 90-х: кокпит ----------
DASH7.wrap=function(c,o){const {T,TD,chrome,defs}=o,dl=L.dash,d=GK.d,s=GK.face.s,ey=nrm([0,1,-s]);
 dashTop(dl,c,o,sh(T,-.08));slots7(dl,-.5,.5,.04,.08,.12);vinK(dl,c);cracksK(dl,o);lip7(dl,sh(T,.08));
 face7(dl,c,o,faceGrad(o,'dface',T,-.2,-.35),'пластик');
 // кокпит: козырёк приборов переходит в консоль, развёрнутую к водителю
 well7(dl,o,-.64,-.1,.66,.86,.16,sh(T,-.04));
 const ang=.34,org=fp3(.04,.6,.03),sb=slab7(dl,org,ang,.3,.4,ey,.05,'#131416',sh(T,-.45),sh(T,-.15));
 const sg_=stackMount(dl,o,add(sb.front,sb.nz,.002),exA(ang),ey,.76);S('rect',{x:-182,y:-176,width:364,height:350,rx:8,fill:'#18191b',stroke:'#4c4f54','stroke-width':3},sg_);
 stackBody(sg_,c,o,{radio:'lcd',clim:'jpsliders',lx:130,ly:134});
 ventK(dl,[-.69,.7],'round',T,'lvent');ventK(dl,[.66,.7],'rect',T,'pvent');lightsK(dl,[-.7,.58],T,'black',o);clockK(dl,c,o,[.3,.735],'digital',.6);
 tail7(dl,c,o,[-.36,.92,1.3]);knee7(dl,sh(T,-.2))};

// ---------- два кокпита: Vetta, DMC ----------
DASH7.twin=function(c,o){const {T,TD,chrome,defs}=o,dl=L.dash,d=GK.d;
 dashCockpit(c,o);
 // кокпит пассажира: свой козырёк и поручень
 {const x0=.16,x1=DX-.04,hb=.8,z1=zf(hb)+.01,z0=zf(.62)-.12;qd(dl,[[x0,hb,z1],[x1,hb,z1],[x1,hb+.004,z0+.05],[x0,hb+.004,z0+.05]],sh(T,.05));qd(dl,[[x0,hb+.004,z0+.05],[x1,hb+.004,z0+.05],[x1,.64,z0],[x0,.64,z0]],sh(T,-.3));
  const g=G(dl,{});S('path',{d:cylPath([x0+.08,.63,z0-.02],[x1-.08,.63,z0-.02],.011),fill:chrome},g);hot(g,'grab',()=>{A.clank();say('Поручень пассажира прямо под козырьком его «кокпита».','')},{clk:1})}
 // столбик маленьких приборов на консоли между кокпитами
 {const g=fpanel(dl,0,.735);S('rect',{x:-118,y:-34,width:236,height:68,rx:8,fill:'#0f1011',stroke:'#47494d','stroke-width':2},g);[['OIL','#e8e3d4'],['VOLT','#e8e3d4'],['TEMP','#e8e3d4'],['FUEL','#e8e3d4']].forEach(([l,ink],i)=>{const x=-84+i*56;S('circle',{cx:x,cy:-2,r:22,fill:'#111214',stroke:'#6a6d72','stroke-width':2},g);S('path',{d:`M${x-15},${6} A17,17 0 0 1 ${x+15},${6}`,stroke:ink,'stroke-width':1.6,fill:'none'},g);S('path',{d:`M${x},${4} L${x+(i%2?8:-6)},${-14}`,stroke:'#ff6a3d','stroke-width':2},g);txt(g,x,22,l,{'text-anchor':'middle','font-size':8,fill:'#8c8778'})});
  hot(g,'minigauges',()=>say(st.run?'Масло держит, вольтметр на 14, температура ползёт к середине.':'Маленькие приборы между кокпитами: масло, вольты, температура, бензин. Без мотора все лежат.',''),{clk:1})}};

// ---------- Kombi: плоская железная панель ----------
DASH7.bus=function(c,o){const {T,TD,chrome,defs,BAD,NORM}=o,dl=L.dash,d=GK.d,w=GK.ws,pc=c.paint;
 const top=[[-DX+.03,w.by-.002,w.bz-.01],[DX-.03,w.by-.002,w.bz-.01],[DX,d.ly+.012,d.lz+.012],[-DX,d.ly+.012,d.lz+.012]];qd(dl,top,'#1a1b1c');grain(dl,top,.1);vinK(dl,c);
 S('path',{d:cylPath([-DX,d.ly+.006,d.lz+.006],[DX,d.ly+.006,d.lz+.006],.02),fill:'#151617'},dl);
 face7(dl,c,o,faceGrad(o,'dface',pc,.1,-.25,-.02),'крашеный металл');
 if(c.rust>.4||BAD)for(let i=0;i<4;i++)rustL(dl,FACE,rf(.1,2*DX-.1),rf(.05,.2),rf(.01,.025),rf(.008,.02));
 {const cx=-.42,cy=1.03,zr=zf(cy)-.04;S('path',{d:cylPath([cx,cy,zf(cy)],[cx,cy,zr],.1,.1),fill:sh(pc,-.32)},dl);const rim=panel(dl,camF([cx,cy,zr]),0,0);S('circle',{r:100,fill:sh(pc,-.12),stroke:sh(pc,.22),'stroke-width':3},rim)}
 clusterK(c,o);
 {const g=stackMount(dl,o,fp3(.02,1.02,.003),[1,0,0],[0,1,-GK.face.s],.58);if(o.RACE)buildStack(c,Object.assign({},o,{stackG:g}));else{const rd=G(g,{});E.zRadio=rd;radioK(rd,c,o,chrome,'#1c1d1f')}}
 ventK(dl,[-.72,1.08],'round',pc,'lvent');ventK(dl,[.72,1.08],'round',pc,'pvent');lightsK(dl,[-.2,.94],pc,'black',o);clockK(dl,c,o,[.18,1.1],'white',.6);
 tail7(dl,c,o,[-.42,1.22,1.0])};

// ---------- щитки приборов ----------
CLU7.saab=(g,c,h)=>{const sp=h.rg(-96,8,84,'MPH',140,20,'',0),ta=h.rg(96,8,80,'RPM',7000,1000,'x1000',6000);
 {const tb=G(g,{}),cx=0,cy=-58,r=30;S('circle',{cx,cy,r:r+4,fill:'#0d0e0f',stroke:'#2a2b2d','stroke-width':2},tb);const arc=(a0,a1,col)=>{const p=a=>[cx+Math.cos(a)*r*.82,cy+Math.sin(a)*r*.82];S('path',{d:`M${pt(p(a0))} A${r*.82},${r*.82} 0 0 1 ${pt(p(a1))}`,stroke:col,'stroke-width':4,fill:'none'},tb)};
  arc(-3.6,-2.3,'#e8e3d4');arc(-2.3,-1.0,'#e8c43a');arc(-1.0,-.4,'#e0442f');txt(tb,cx,cy+16,'TURBO',{'text-anchor':'middle','font-size':8,fill:'#8c8778'});E.boostN=S('path',{d:`M${cx},${cy} L${cx-20},${cy-8}`,stroke:'#ff6a3d','stroke-width':2.4,'stroke-linecap':'round'},tb);
  E.upd.push(()=>{const v=st.run?cl((st.rpm-800)/4200,0,1):0,a=-3.6+v*2.9;E.boostN.setAttribute('d',`M${cx},${cy} L${cx+Math.cos(a)*24},${cy+Math.sin(a)*24}`)});hot(tb,'boost',()=>say(st.run?'Стрелка наддува шевелится с газом — турбина живая.':'Указатель наддува Saab-стиля: белая, жёлтая и красная зоны. Без мотора лежит.',''),{clk:1})}
 E.gF=h.small(-186,50,19,'FUEL','E','F');E.gT=h.small(186,50,19,'TEMP','C','H');h.lampRow(-140,94,h.L7);return{sp,ta}};
CLU7.jag=(g,c,h)=>{const sp=h.rg(-130,-4,76,'MPH',140,20,'',0),ta=h.rg(130,-4,76,'RPM',7000,1000,'x1000',6000);
 const bars=G(g,{}),labs=['FUEL','TEMP','OIL','BATT'],segs=[];labs.forEach((l,i)=>{const x=-36+i*24;S('rect',{x:x-9,y:-66,width:18,height:110,rx:3,fill:'#050b0a',stroke:'#24302d','stroke-width':1.5},bars);const col=[];for(let k=0;k<10;k++)col.push(S('rect',{x:x-6,y:36-k*10.5,width:12,height:7,rx:1,fill:'#0d1a17'},bars));segs.push(col);txt(bars,x,56,l,{'text-anchor':'middle','font-size':7,fill:'#8c8778'})});
 E.upd.push(()=>{const on=st.ign>=1,v=[on?c.fuel:0,st.run?.55:on?.2:0,st.run?.7:0,on?(c.weakBat?.35:.7):0];segs.forEach((col,i)=>{const n=Math.round(v[i]*10);col.forEach((r,k)=>{const f=k<n?(i===0&&n<=2?'#ffb020':'#5ee3c6'):'#0d1a17';if(r._f!==f){r._f=f;r.setAttribute('fill',f)}})})});
 const dum=G(g,{opacity:0});E.gF={g:bars,n:S('path',{d:'M0,0'},dum),cx:0,cy:0};E.gT={g:bars,n:S('path',{d:'M0,0'},dum),cx:0,cy:0,hide:1};
 {const vc=G(g,{});S('rect',{x:-70,y:72,width:140,height:22,rx:3,fill:'#030707'},vc);E.vcm=txt(vc,0,88,'',{'text-anchor':'middle','font-size':12,fill:'#5ee3c6','font-family':'monospace'});E.upd.push(()=>{const t=st.ign<1?'':c.lowOil&&st.run?'OIL PRESSURE':c.washEmpty?'WASHER LOW':st.run?'SYSTEM OK':'SECURE';if(E.vcm._t!==t){E.vcm._t=t;E.vcm.textContent=t}});
  hot(vc,'vcm',()=>say('Табло VCM: английская электроника пишет буквами, что ей не нравится.'+(c.lowOil?' Если на ходу «OIL PRESSURE» — так и есть.':''),''),{clk:1})}
 h.lampRow(-206,-106,h.L7.slice(0,4));h.lampRow(70,-106,h.L7.slice(4));return{sp,ta}};
CLU7.merc=(g,c,h)=>{const sp=h.rg(0,2,96,'MPH',140,20,'',0),ta=h.rg(152,10,54,'RPM',7000,1000,'x1000',6000);E.gF=h.small(-152,-6,30,'FUEL','0','1/1');E.gT=h.small(-152,62,22,'°C','40','120');h.lampRow(-118,98,h.L7.slice(0,6));return{sp,ta}};
CLU7.fifties=(g,c,h)=>{S('rect',{x:-200,y:-100,width:400,height:200,rx:40,fill:sh(c.paint,-.3)},g);S('rect',{x:-190,y:-90,width:380,height:180,rx:34,fill:'#ece4cf'},g);
 const sp=h.rg(0,10,86,'MPH',120,20,'',0);sp.g.querySelectorAll('circle')[1].setAttribute('fill','#efe7d2');sp.g.querySelectorAll('path,text').forEach(n=>{if(n.getAttribute('stroke')==='#e8e3d4')n.setAttribute('stroke','#2a2622');if(n.getAttribute('fill')==='#e8e3d4')n.setAttribute('fill','#2a2622')});
 E.gF=h.small(-150,22,30,'FUEL','E','F');E.gT=h.small(150,22,30,'TEMP','C','H');h.lampRow(-60,74,[['gen',30,'GEN','#ff4030'],['oil',30,'OIL','#ff4030'],['hi',18,'≡D','#3a7bff']]);return{sp,ta:null}};
CLU7.jdm=(g,c,h)=>{const ta=h.rg(0,4,94,'RPM',9000,1000,'x1000',7000),sp=h.rg(150,12,60,'MPH',180,20,'',0);E.gF=h.small(-152,-24,24,'FUEL','E','F');E.gT=h.small(-152,48,24,'TEMP','C','H');h.lampRow(-150,98,h.L7);return{sp,ta}};
CLU7.twin=(g,c,h)=>{const sp=h.rg(-106,-2,92,'MPH',160,20,'',0),ta=h.rg(106,-2,92,'RPM',7000,1000,'x1000',5300);E.gF=h.small(0,-62,17,'FUEL','E','F');E.gT=h.small(0,40,17,'TEMP','C','H');h.lampRow(-138,100,h.L7);return{sp,ta}};

// ---------- рули ----------
WHEEL7.saab=(rot,c,o,rim,spoke)=>{const R0=186;rim(R0,28,'#1d1e20');for(const a of [165,15])spoke(a,60,R0,26,'#26272a');for(const a of [240,300])spoke(a,60,R0,18,'#26272a');E.hornPad=G(rot,{});S('rect',{x:-92,y:-66,width:184,height:128,rx:40,fill:'#232427'},E.hornPad);S('rect',{x:-78,y:-54,width:156,height:80,rx:30,fill:'#2c2d30'},E.hornPad);S('circle',{cy:36,r:16,fill:'#1a2d5a',stroke:'#c9ccd0','stroke-width':2},E.hornPad);S('path',{d:'M-8,36 h16',stroke:'#e0312a','stroke-width':4},E.hornPad)};
WHEEL7.jag=(rot,c,o,rim,spoke)=>{const R0=196,lc='#2b211b';rim(R0,30,lc);for(const a of [160,20,232,308])spoke(a,64,R0,20,'#2a2b2e');E.hornPad=G(rot,{});S('rect',{x:-96,y:-74,width:192,height:142,rx:40,fill:'#1f2022'},E.hornPad);S('rect',{x:-84,y:-62,width:168,height:96,rx:30,fill:'#29292c'},E.hornPad);S('circle',{cy:2,r:26,fill:'#b8862a',stroke:'#e8d9a8','stroke-width':3},E.hornPad);S('circle',{cy:2,r:17,fill:'#1d1d1f'},E.hornPad);txt(E.hornPad,0,9,'C',{'text-anchor':'middle','font-size':20,fill:'#e8d9a8','font-weight':700})};
WHEEL7.merc=(rot,c,o,rim,spoke)=>{const R0=210;rim(R0,30,'#1c1d1f');for(const a of [158,22,214,326])spoke(a,80,R0,30,'#232427');E.hornPad=G(rot,{});S('rect',{x:-116,y:-86,width:232,height:166,rx:46,fill:'#202124'},E.hornPad);S('rect',{x:-102,y:-74,width:204,height:112,rx:36,fill:'#28292c'},E.hornPad);
 const st_=G(E.hornPad,{transform:'translate(0,6)'});S('circle',{r:22,fill:'none',stroke:'#c9ccd0','stroke-width':3},st_);for(let k=0;k<3;k++){const a=-Math.PI/2+k*2.094;S('path',{d:`M0,0 L${Math.cos(a)*20},${Math.sin(a)*20}`,stroke:'#c9ccd0','stroke-width':3},st_)}};
WHEEL7.fifties=(rot,c,o,rim,spoke)=>{const R0=218,ic='#e6dfcc';rim(R0,15,ic);spoke(200,24,R0,16,ic);spoke(340,24,R0,16,ic);S('path',{d:`M${-150},${30} A152,152 0 0 1 ${150},${30}`,stroke:E.chrome,'stroke-width':7,fill:'none'},rot);E.hornPad=G(rot,{});S('circle',{r:40,fill:E.chrome},E.hornPad);S('circle',{r:28,fill:sh(c.paint,-.05)},E.hornPad);txt(E.hornPad,0,7,c.mk.slice(0,1),{'text-anchor':'middle','font-size':20,fill:'#f1e6c8','font-weight':700})};
WHEEL7.jdm=(rot,c,o,rim,spoke)=>{const R0=176;rim(R0,30,'#202124');spoke(185,58,R0,30,'#26272a');spoke(355,58,R0,30,'#26272a');spoke(90,58,R0,36,'#26272a');E.hornPad=G(rot,{});S('rect',{x:-86,y:-62,width:172,height:118,rx:44,fill:'#2a2b2e'},E.hornPad);S('rect',{x:-72,y:-50,width:144,height:74,rx:34,fill:'#323337'},E.hornPad);txt(E.hornPad,0,-10,'SRS',{'text-anchor':'middle','font-size':12,fill:'#8c8f94','font-weight':700});txt(E.hornPad,0,42,c.mk.toUpperCase(),{'text-anchor':'middle','font-size':11,fill:'#a3a6aa'})};
WHEEL7.bus=(rot,c,o,rim,spoke)=>{const R0=232;rim(R0,18,'#1b1c1e');spoke(195,26,R0,18,'#1f2022');spoke(345,26,R0,18,'#1f2022');E.hornPad=G(rot,{});S('circle',{r:46,fill:'#1f2022'},E.hornPad);S('circle',{r:30,fill:'#2a2b2e'},E.hornPad);S('circle',{r:14,fill:'none',stroke:E.chrome,'stroke-width':3},E.hornPad)};

// ---------- двери ----------
DOOR7.saab=(g,Ds,c)=>{S('path',{d:lq(Ds,[[.22,.40],[1.12,.40],[1.12,.62],[.22,.62]]),fill:'url(#cloth)',opacity:.9},g)};
DOOR7.wrap=DOOR7.saab;
DOOR7.jag=(g,Ds,c)=>{burlDefs(E.defs);S('path',{d:lq(Ds,[[.24,.64],[1.14,.64],[1.14,.69],[.24,.69]]),fill:'url(#burl)'},g);S('path',{d:l3([Ds(.24,.695),Ds(1.14,.695)]),stroke:E.chrome,'stroke-width':2},g);S('path',{d:lq(Ds,[[.3,.22],[1.06,.22],[1.06,.5],[.3,.5]]),fill:'#000',opacity:.1},g);for(let u=.36;u<1.04;u+=.07)S('path',{d:l3([Ds(u,.23),Ds(u,.49)]),stroke:'#000','stroke-width':1.5,opacity:.18},g)};
DOOR7.merc=(g,Ds,c)=>{S('path',{d:lq(Ds,[[.3,.62],[1.1,.62],[1.1,.65],[.3,.65]]),fill:'url(#wood)'},g);S('path',{d:lq(Ds,[[.28,.2],[1.08,.2],[1.08,.5],[.28,.5]]),fill:'#000',opacity:.1},g)};
DOOR7.fifties=(g,Ds,c)=>{S('path',{d:lq(Ds,[[.1,.3],[1.15,.3],[1.15,.55],[.1,.55]]),fill:E.HL,opacity:.9},g);S('path',{d:l3([Ds(.1,.56),Ds(1.15,.56)]),stroke:E.chrome,'stroke-width':3},g);S('path',{d:lq(Ds,[[0,.74],[1.2,.74],[1.2,.81],[0,.81]]),fill:c.paint},g)};
DOOR7.twin=(g,Ds,c)=>{S('path',{d:lq(Ds,[[.2,.52],[1.15,.52],[1.15,.535],[.2,.535]]),fill:E.chrome},g)};
DOOR7.bus=(g,Ds,c)=>{S('path',{d:lq(Ds,[[0,.74],[1.2,.74],[1.2,.83],[0,.83]]),fill:c.paint},g);S('path',{d:l3([Ds(0,.74),Ds(1.2,.74)]),stroke:'#000','stroke-width':2,opacity:.35},g)};

// ---------- капот «50-х»: длинный, с хромовыми «ракетами» ----------
HOOD7.fifties=(h,c,o,gH)=>{const w=GK.ws,pc=c.paint,b=w.by+.015,z0=w.bz+.04;qd(h,[[-.92,b,z0],[.92,b,z0],[.84,b-.05,3.9],[-.84,b-.05,3.9]],gH('hoodG',.3,-.1));
 for(const sg of [-1,1]){const x=sg*.22;qd(h,[[x-.02,b+.01,z0+.5],[x+.02,b+.01,z0+.5],[x+.015,b-.02,z0+1.3],[x-.015,b-.02,z0+1.3]],o.chrome)}
 qd(h,[[-.05,b+.02,3.6],[.05,b+.02,3.6],[.03,b-.03,3.85],[-.03,b-.03,3.85]],o.chrome)};

// ключ зажигания Skarv — на консоли между сиденьями
KITS.saab.keyAt=[.085,.455,.97];KITS.jag.gloveFill='url(#burl)';
window.__ww7={GEO,SHK,KITS,KTRIM,FLEET};
