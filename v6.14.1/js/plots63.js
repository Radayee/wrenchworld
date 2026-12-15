// WRENCHWORLD v6.3 — машины на ещё не купленных участках промзоны и поезда «всегда, пока есть рельсы».
// Машины видны с самого начала, но в игре их нет (S.plotCars): покупаешь участок — они становятся твоими и встают на свои места.
(function (WW) {
  'use strict';
  const U = WW.U, D = WW.D, G = WW.G, C = WW.C, N = WW.N;
  const PC = WW.PC = {};
  const S = () => WW.S;
  PC.slotsOf = k => N.allSlots().filter(s => !s.mine && N.plotOf(s.x, s.y) === k);
  function make(spec, slot) {
    const s = S(), car = C.gen({ model: spec.model, year: spec.year, quality: spec.q === 'project' ? 'private' : 'junk', owner: 'player' });
    delete s.cars[car.id];
    car.note = spec.note; car.cost = 0; car.title = spec.q === 'project' ? 'clean' : 'salvage';
    const nd = car.nodes, low = (id, a, b) => { const n = nd[id]; if (!n || n.gone) return; n.t = U.ri(a, b); n.lo = Math.max(0, n.t - 15); n.hi = Math.min(100, n.t + 15); };
    if (spec.q === 'project') { for (const id in nd) if (id !== 'frame') low(id, 22, spec.cheap ? 70 : 62); for (const z in car.rust) if (car.rust[z]) { car.rust[z].r = U.rf(12, spec.cheap ? 30 : 40); } }
    if (spec.vandal) { for (const id of ['panels', 'glass', 'lights', 'interior', 'gauges', 'wheels']) low(id, 2, 9); for (const z in car.rust) if (car.rust[z]) car.rust[z].r = U.rf(45, 75); }
    for (const id of spec.gone || []) { const n = nd[id]; if (!n) continue; n.gone = true; n.t = 0; n.lo = 0; n.hi = 0; n.known = true; }
    if (spec.rusty) for (const z in car.rust) if (car.rust[z]) car.rust[z].r = U.rf(55, 85);   // v6.4.3: убитые старички
    if (spec.rusty) for (const id in nd) if (id !== 'frame' && !nd[id].gone) low(id, 3, 14);
    for (const id of spec.off || []) { const pn = car.body && car.body[id]; if (pn) { pn.off = true; pn.dent = Math.max(pn.dent || 0, 50); } }
    car.faults = (car.faults || []).filter(f => nd[f.node] && !nd[f.node].gone);
    car.pslot = slot.id; car.x = slot.x; car.y = slot.y; car.ang = slot.r % 2 ? 0 : -Math.PI / 2; car.lot = false;
    return car;
  }
  PC.make = make;   // v6.14: карты 6.14 сажают свои машины на участки
  PC.seed = function () {
    const s = S(); if (!s.map || !s.map.plots || s.plotCars) return; s.plotCars = {}; s.pc643 = 1;
    if (D.sites[s.site] && D.sites[s.site].plotCars) { D.sites[s.site].plotCars(PC, s); return; }
    if(!['ind3','rail2'].includes(s.site))return;
    const models=Object.values(D.models).filter(m=>m.y[0]<=1993&&!m.airport);
    for(const k of [0,2,6,8]){
      const slots=PC.slotsOf(k);if(!slots.length)continue;
      s.plotCars[k]=D.plotCars[k].slice(0,slots.length).map((spec,i)=>{
        if(k===2){const c=make(spec,slots[i]);c.title='clean';for(const z of Object.values(c.rust))z.r=U.ri(18,38);c.nodes.frame.t=68;return c}
        const [lo,hi]=k===0?[1700,6600]:k===6?[100,5000]:[0,1249];
        const pool=k===6?models.filter(m=>m.tags?.includes('масл-кар')):models;
        for(let n=0;;n++){
          const m=U.pick(pool),c=make({model:m.id,year:U.ri(m.y[0],Math.min(1993,m.y[1]||1993)),q:k===8&&n%2?'junk':'project',gone:k===0?['battery']:[],note:'Вместе с участком.'},slots[i]);
          if(k===0)for(const nd of Object.values(c.nodes))if(!nd.gone)nd.t=U.ri(36,85);
          const v=C.value(c,'t');if(v>=lo&&v<=hi)return c;
          if(n>128)throw Error('plot valuation '+k);
        }
      });
    }
  };
  PC.unlock = function (k) {
    const s = S(), list = s.plotCars && s.plotCars[k]; if (!list || !list.length) return 0;
    for (const car of list) { for(const nd of Object.values(car.nodes)){nd.lo=Math.round(nd.lo);nd.hi=Math.round(nd.hi)} s.cars[car.id] = car; car.lot = true; car.owner = 'player'; G.place(car, car.pslot); }
    delete s.plotCars[k];
    G.note('Вместе с участком тебе достались машины: ' + list.map(c => (D.models[c.model].n || c.model) + ' ' + c.year).join(', ') + '. Они в «Машинах».', 'good');
    return list.length;
  };
  WW.on('plotbought', k => PC.unlock(k));
  // v6.4.3: на правом верхнем участке теперь жук и Model A; в старых сейвах непроданные машины участка 2 заменяются
  PC.fix643 = function () {
    const s = S(); if (!s || !s.map || !s.map.plots || !s.plotCars || s.pc643) return; s.pc643 = 1;
    if (N.owns(2) || !s.plotCars[2]) return;
    const sl = PC.slotsOf(2); s.plotCars[2] = D.plotCars[2].slice(0, sl.length).map((sp, i) => make(sp, sl[i]));
  };
  const loadPC = G.load; G.load = function () { const r = loadPC.apply(this, arguments); if (r !== false) { try { PC.fix643(); } catch (e) { console.error(e); } } return r; };
  const baseNew = G.newGame; G.newGame = function () { const r = baseNew.apply(this, arguments); PC.seed(); return r; };

  // ---------- поезда: ходят всегда, пока есть рельсы ----------
  // расписание дня создаётся при первой же минуте суток, даже если событие начала дня пропущено; поездов 1–3 в день
  const RL = WW.RL;
  if (RL) {
    RL.plan = function () {
      const s = S(); s.trainPlan = []; s.trainDay = s.day; if (!RL.rail()) return;
      const r = U.r(), n = r < .35 ? 1 : r < .75 ? 2 : 3, ts = [];
      const lo = Math.max(440, Math.ceil(s.min) + 20);
      for (let k = 0, guard = 0; k < n && guard < 60; guard++) { const t = U.ri(lo, 1760); if (ts.every(q => Math.abs(q - t) >= 130)) { ts.push(t); k++; } }
      if (!s.trainFirst) { s.trainFirst = 1; const t0 = Math.ceil(s.min) + U.ri(25, 50); for (let k = ts.length - 1; k >= 0; k--) if (Math.abs(ts[k] - t0) < 130) ts.splice(k, 1); if(ts.length>=3)ts.pop();ts.push(t0); }   // первый поезд — вскоре после начала игры
      s.trainPlan = ts.sort((a, b) => a - b).map(t => ({ t, dur: U.ri(30, 60), dir: U.chance(.5) ? 1 : -1, done: false }));
    };
    const baseTick = RL.tick; RL.tick = function () { const s = S(); if (s && s.map && s.map.rail && s.map.rail.on && s.trainDay !== s.day && !s.train) RL.plan(); return baseTick.apply(this, arguments); };
  }
})(globalThis.WW);
