// WRENCHWORLD v6.1 — рынок: ещё 50 продавцов, больше объявлений, некомплектные машины (без мотора, без коробки, без салона…),
// кнопка «вычеркнуть», клиентские барнфайнды «соберите, чтобы поехало».
(function (WW) {
  'use strict';
  const U = WW.U, D = WW.D, G = WW.G, M = WW.M, C = WW.C, O = WW.O;
  const MK = WW.MK61 = {};
  for (const d of WW.SELLERS61_DEF || []) { const x = Object.assign({}, d); delete x.id; D.sellers[d.id] = x; }
  // что может не хватать — реалистичные наборы
  MK.KITS = {
    noengine: { n: 'без двигателя', nodes: ['block', 'head', 'gasket', 'timing', 'intake', 'manifold', 'plugs', 'wpump', 'thermo', 'oilpump', 'mounts', 'turbo'] },
    halfengine: { n: 'без головки и навесного', nodes: ['head', 'gasket', 'timing', 'intake', 'manifold', 'plugs', 'alt', 'start'] },
    nogearbox: { n: 'без коробки', nodes: ['gearbox', 'clutch', 'transfer'] },
    nointerior: { n: 'без салона', nodes: ['interior', 'gauges', 'hvac'] },
    onblocks: { n: 'на кирпичах, без колёс', nodes: ['rims', 'wheels'] },
    stripped: { n: 'разобран навесной', nodes: ['alt', 'start', 'battery', 'ecu', 'fpump', 'fuel', 'ign'] },
    nofront: { n: 'без фар и стекла', nodes: ['hl_fl', 'hl_fr', 'glass'] }
  };
  MK.strip = function (car, kit) {
    const K = MK.KITS[kit]; if (!K) return [];
    const out = [];
    for (const id of K.nodes) { const n = car.nodes[id]; if (!n || n.gone) continue; n.gone = true; n.t = 0; n.lo = 0; n.hi = 0; n.known = true; out.push(id); }
    car.faults = car.faults.filter(f => car.nodes[f.node] && !car.nodes[f.node].gone);
    car.incomplete = kit;
    return out;
  };
  MK.pickKit = () => U.wpick(Object.keys(MK.KITS), k => ({ noengine: 1, halfengine: 1.3, nogearbox: 1, nointerior: .9, onblocks: .8, stripped: 1.2, nofront: .7 })[k]);
  // продавцы: старые шесть плюс пятьдесят новых; состояние зависит от продавца; некомплект — у тех, кто «бросил проект», у разборок, сараев
  const OLDW = { widow: 1, curb: 1.6, fan: 1, moving: 1.3, knowit: 1, farmer: .7 }, QQ = { g: 'good', p: 'private', b: 'barn', j: 'junk' };
  const baseAdd = M.addListing; M.addListing = function (o) {
    o = Object.assign({}, o || {});
    if (!o.seller) o.seller = U.wpick(Object.keys(D.sellers), k => OLDW[k] || .19);
    const sd = D.sellers[o.seller];
    if (!o.quality && sd.q) o.quality = sd.q === 'j' ? (U.chance(.5) ? 'junk' : 'barn') : sd.q === 'g' ? (U.chance(.7) ? 'good' : 'private') : QQ[sd.q];
    const lst = baseAdd.call(this, o); if (!lst) return lst;
    const S = WW.S, car = S.cars[lst.car];
    const p = sd.strip != null ? sd.strip : o.seller === 'farmer' ? .12 : .04;
    if (car && !o.complete && U.chance(p)) {
      const kit = MK.pickKit(), gone = MK.strip(car, kit);
      if (gone.length) {
        const k = Math.max(.25, 1 - gone.reduce((a, id) => a + (D.nodes[id].repl ? .1 : .06) + (id === 'block' ? .18 : 0), 0));
        lst.ask = Math.max(100, Math.round(lst.ask * k / 25) * 25); lst.cur = lst.ask; lst.min = Math.round(lst.ask * U.rf(.75, .9)); lst.runs = C.runs(car);
        lst.text += ' Некомплект: ' + MK.KITS[kit].n + '.'; lst.kit = kit;
      }
    }
    return lst;
  };
  // больше объявлений
  M.LST_MIN = 10;
  const baseNight = M.night; M.night = function () { const r = baseNight.apply(this, arguments), S = WW.S; let add = U.ri(1, 3); while (S.listings.length < M.LST_MIN + (G.rep() > 50 ? 2 : 0) && add-- > 0) M.addListing(); return r; };
  const baseInit = M.init; M.init = function () { baseInit.apply(this, arguments); while (WW.S.listings.length < 8) M.addListing(); };
  // вычеркнуть объявление: больше не мозолит глаза
  M.strike = function (lid) { const S = WW.S, l = S.listings.find(x => x.id === lid); if (!l) return false; if (S.trips.some(t => t.lst === lid)) return false; S.listings = S.listings.filter(x => x !== l); delete S.cars[l.car]; return true; };
  // клиенты: иногда привозят барнфайнд без половины мотора — «соберите, чтобы поехало»
  const baseArrive = O.arrive; O.arrive = function (a) {
    const o = baseArrive.apply(this, arguments);
    if (o && o.type === 'client' && !a.fromBuild) { const S = WW.S, car = S.cars[o.car]; if (car && S.year - car.year >= 18 && U.chance(.035)) { const kit = U.pick(['halfengine', 'stripped', 'nogearbox', 'onblocks']), gone = MK.strip(car, kit); if (gone.length) { o.build = kit; o.note = (o.note ? o.note + ' ' : '') + 'Барнфайнд ' + MK.KITS[kit].n + ': «Соберите, чтобы поехало». Недостающие узлы — в смету.'; G.note('Клиент привёз некомплект (' + MK.KITS[kit].n + '): ' + C.name(car) + '. Хочет, чтобы поехала.', 'info'); } } }
    return o;
  };
  // «предложить по диагнозу» добавляет и установку недостающих узлов
  const baseSug = O.suggest; O.suggest = function (o) { let n = baseSug.apply(this, arguments); const car = WW.S.cars[o.car]; if (car) for (const id of C.missing(car)) if (O.addJob(o, { kind: 'replace', node: id, grade: O.defGrade(o) })) n++; return n; };
})(globalThis.WW);
