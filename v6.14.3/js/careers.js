(function(W){
 const {D,G,UI,C}=W;
 const rows=[
 ['taxi94','Таксопарк|Taxi fleet|Flota de taxis|Таксопарк','Закрой 12 заказов|Complete 12 orders|Completa 12 órdenes|Виконай 12 замовлень',6500,16000,8,12,s=>s.stats.orders,'caprio'],
 ['lot94','Автосалон|Used car dealer|Autos usados|Автосалон','Продай 4 машины|Sell 4 cars|Vende 4 autos|Продай 4 авто',9200,29000,6,4,s=>s.stats.sold,'bug'],
 ['race94','Четверть мили|Quarter mile|Cuarto de milla|Чверть милі','Выиграй гонку|Win a race|Gana una carrera|Виграй перегони',4200,18000,11,1,s=>s.stats.wins,'firebolt'],
 ['lone94','Последний доллар|Last dollar|Último dólar|Останній долар','Накопи $10,000|Save $10,000|Ahorra $10,000|Накопич $10,000',750,0,14,10000,s=>s.money],
 ['empire94','Землевладелец|Land baron|Terrateniente|Землевласник','Владей 4 участками|Own 4 lots|Compra hasta tener 4 lotes|Володій 4 ділянками',13500,36000,7,4,s=>s.map.plots.own.length],
 ['debt94','Банк требует своё|The bank calls|Deuda bancaria|Банк вимагає своє','Выплати весь кредит|Repay the entire loan|Paga toda la deuda|Погаси кредит',8500,46000,12,1,s=>+(s.loan.bal<=0)],
 ['team94','Вторая смена|Second shift|Segundo turno|Друга зміна','Найми 3 ночных работников|Employ 3 night workers|Contrata a 3 empleados nocturnos|Найми 3 нічних працівників',16000,18000,5,3,s=>s.pawns.filter(p=>!p.owner&&W.TM.span(p)[1]>1140).length],
 ['stars94','Пять звёзд|Five stars|Cinco estrellas|П’ять зірок','Подними репутацию до 80|Reach 80 reputation|Alcanza 80 de reputación|Підніми репутацію до 80',7000,14000,12,80,()=>Math.floor(G.rep())],
 ['rust94','Со свалки|Salvage yard|Desguace|Зі звалища','Заработай $5,000 на перепродаже|Earn $5,000 flipping cars|Gana $5,000 revendiendo autos|Зароби $5,000 на перепродажі',4600,9000,10,5000,s=>s.stats.flipProfit,'stallion'],
 ['shop94','Сеть мастерских|Shop expansion|Expansión|Розширення','Поставь 5 подъёмников|Own 5 lifts|Instala 5 elevadores|Встанови 5 підйомників',11000,22000,9,5,()=>W.N.objs('lift').length]
 ];
 const local=v=>v.split('|')[['ru','en','es','uk'].indexOf(W.I18n?.language)]||v.split('|')[0];
 for(const [id,title,goal,money,loan,skill,target,metric,car] of rows)D.scenarios[id]={career:true,get n(){return local(title)},get d(){return local(goal)+(car?' · '+D.models[car].name:'')},year:1994,money,loan,skill,cars:0,target,metric,car};
 const start=G.newGame;G.newGame=function(id,...args){
   const s=start.call(this,id,...args),sc=D.scenarios[id];if(!sc?.career)return s;
   if(sc.car){
     const m=D.models[sc.car],count=id==='lot94'?3:id==='rust94'?2:1;
     for(let j=0;j<count;j++){
       const slot=G.freeSlot(['yard']);if(!slot)break;
       const c=C.gen({model:m.id,year:Math.min(m.y[1]||1992,1992),quality:id==='rust94'?'barn':'private',owner:'player'});
       c.title='clean';c.cost=Math.round(C.value(c,'t')*.65);G.place(c,slot.id)
     }
   }
   if(id==='stars94')s.rep={q:13,h:20,s:20,p:17};
   if(id==='taxi94')s.adDays=14;
   if(id==='team94')s.set.nightAuto=false;
   return s
 };
 const step=G.step;G.step=function(){
   const result=step.apply(this,arguments),s=W.S,sc=D.scenarios[s?.scn];
   if(sc?.career&&!s.careerDone&&sc.metric(s)>=sc.target){s.careerDone=true;G.note('🏆 '+sc.n+' · '+sc.d,'good');W.emit('sound','bell')}
   return result
 };
 if(UI?.views?.goals){const goals=UI.views.goals;UI.views.goals=function(){const s=W.S,sc=D.scenarios[s.scn];return (sc?.career?'<div class="card"><b>'+sc.n+'</b> · '+sc.d+' · '+(s.careerDone?'🏆':Math.floor(sc.metric(s))+' / '+sc.target)+'</div>':'')+goals.apply(this,arguments)}}
})(globalThis.WW);
