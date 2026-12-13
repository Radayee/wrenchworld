(function({MOD,UI,D,R,B}){
 const tier=window.NG, names=['','01 · Мягкая окраска','02 · Блики и хром','06 · Стекло и салон','XJ · Глубокий лак и отражения'];
 const css=document.createElement('style');
 css.textContent=`
 #modalBox .ng-tests a.btn, #modalBox .ng-tests a.btn:visited {
   display:block; margin:6px 0; text-decoration:none; color:#eeeae1;
   background:#2c3037; border:1px solid #454b54; text-align:left;
 }
 #modalBox .ng-tests a.btn:hover, #modalBox .ng-tests a.btn:focus-visible {
   border-color:#e9b744; background:#393939; color:#ffcd57;
 }
 #modalBox .ng-tests strong {color:#f3bf4a; margin-right:8px}
 #modalBox .ng-tests small {color:#b5bbc3}
 `;
 document.head.appendChild(css);
 const tests='<details class="ng-tests" style="margin:12px 0"><summary class="btn" style="cursor:pointer">🧪 Тестовые версии</summary>'+names.slice(1).map((t,i)=>'<a class="btn" href="../v7.0-NG'+(i+1)+'/"><strong>7.0-NG'+(i+1)+'</strong> '+t+'</a>').join('')+'<small>Новая отрисовка XJ · 10 моделей · отдельные сохранения</small>'+(tier?'<a class="btn" href="../v6.10/">Вернуться в 6.10</a>':'')+'</details>';
 const show=MOD.show;
 MOD.show=function(html,cls,key){
  if(html.includes('id="updBody"')||html.includes('class="menu"'))html=html.replace('</h1>','</h1>'+tests+(tier?'<button class="btn" data-a="ngGarage">Галерея · 10 машин</button>':''));
  return show.call(this,html,cls,key)
 };
 if(!tier)return;
 WW.VERSION=[7,'0-NG'+tier];
 MOD.findLatest=async v=>v;
 let back;
 MOD.updates=next=>{
  back=()=>MOD.updates(next);
  MOD.show('<h1>WRENCHWORLD · 7.0-NG'+tier+'</h1><div id="updBody"><h2>'+names[tier]+'</h2><p>Тестовая сборка на основе 6.10</p><button class="btn pri" data-a="ngStart">Играть</button></div>','','updates');
  UI.act.ngStart=()=>{back=()=>MOD.menu();MOD.hide();MOD.disclaimer(next)}
 };
 const colors={covxj:'#154537',bug:'#eac057',firebolt:'#242328',skarv9:'#792336',haul:'#6596ac',belrey:'#4dafa9',chief:'#ad312e',wapiti:'#c4a47b',roadster:'#c73132',modela:'#24334b'};
 UI.act.ngBack=()=>back();
 UI.act.ngGarage=()=>{
 const ids=Object.keys(colors);
 MOD.show('<button class="btn" data-a="ngBack">← Назад</button><h2>7.0-NG'+tier+' · '+names[tier]+'</h2><select id="ngMode" style="padding:8px;width:100%">'+['В сборе','Без левой фары и фонаря','Сняты капот и крышка багажника','Донорские панели и ржавчина','Без крыши, дверей и салона','Остов с проводкой','Остов без проводки','Трафик','Снят левый задний фонарь','Снят фонарь и проводка'].map(t=>'<option>'+t+'</option>').join('')+'</select><div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;margin-top:12px">'+ids.map(id=>'<div style="font-size:12px">'+D.models[id].make+' '+D.models[id].name+'<canvas style="width:100%;display:block;background:#43454a;border-radius:5px" width="600" height="258" id="ng_'+id+'"></canvas></div>').join('')+'</div>','','sub');
 const sel=document.getElementById('ngMode');
 sel.onchange=()=>ids.forEach((model,i)=>{
  const mode=sel.selectedIndex,car={model,color:colors[model],detail:mode===3 ? .17:.8,seed:80+i};
  if(mode!==7){
   car.body={};car.nodes={};
   for(const k of B.panelIds(car))car.body[k]={paint:100,rust:0,dent:100,off:mode>=5&&mode<=6||mode===2&&['hood','trunk'].includes(k)||mode===4&&/^(roof|d[fr])/.test(k)};
   if(mode===3){Object.assign(car.body.fl,{color:'#9e3030',rust:77,dent:41});Object.assign(car.body.dfr,{color:'#5886b8',paint:21,rust:49});car.body.hood.rust=65}
   for(const k of Object.keys(D.nodes))car.nodes[k]={gone:mode>=8&&(k==='tl_rl'||mode===9&&k==='wiring')||mode>=5&&mode<=6&&(k!=='wiring'||mode===6)||mode===4&&k==='interior'||mode===1&&['hl_fl','tl_rl'].includes(k)}
  }
  let c=document.getElementById('ng_'+model).getContext('2d');c.clearRect(0,0,600,258);c.save();c.translate(300,129);c.scale(-109,-109);R.drawCarTop(c,car,{flat:true});c.restore()
 });sel.onchange()
 }
})(WW);