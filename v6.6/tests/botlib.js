// v5.16: бот баланса. Играет без графики и пишет метрики по дням. Одна переменная за раз:
// staffCap (сколько нанимать), rateK (ставка к рынку), markup, grade, lifts (сколько подъёмников строить на заправке),
// contracts (подписывать ли контракты), flip ('truth' — знает правду, 'est' — только вилку игры).
const WW = require('./load.js').load();
const { G, O, P, M, C, D } = WW;
function run(opt) {
  opt = Object.assign({ days: 112, scn: 'legacy', site: 'gas', seed: 1, strat: 'honest', staffCap: 1, rateK: 1, markup: null, grade: 'econ', lifts: 2, contracts: true, flip: false }, opt);
  G.newGame(opt.scn, opt.seed, opt.site);
  const S0 = WW.S; S0.set.tut = false; S0.set.fast = opt.fast !== false; S0.set.rate = Math.round(S0.set.rate * opt.rateK); if (opt.markup != null) S0.set.markup = opt.markup;
  const daily = [];
  while (WW.S.day < opt.days && WW.S.phase !== 'over') {
    const S = WW.S;
    if (S.phase === 'summary') {
      bot(opt, true); const sm = S.summary || {}, dm = WW.DM ? WW.DM.st() : null;
      daily.push({ d: S.day, money: Math.round(S.money), net: Math.round(sm.net || 0), rep: +G.rep().toFixed(1), closed: sm.closed || 0, staff: P.staff().length,
        bays: G.slotList().filter(s => s.kind === 'bay').length, regs: dm ? dm.regs.length : 0, con: dm ? dm.con.map(c => c.id).join(',') : '', walk: dm ? +dm.day.walk.toFixed(2) : 0, lost: dm ? +dm.day.lost.toFixed(2) : 0, regIn: dm ? dm.day.regs : 0, conIn: dm ? dm.day.con : 0, away: S.log.filter(l => l.d === S.day && /развернул/.test(l.t)).length, open: Object.keys(S.orders).length, fine: Math.round((sm.fin || {}).fine || 0) });
      G.nextDay(); continue;
    }
    if (S.phase === 'race') { M.raceSim(); M.raceFinish(); continue; }
    G.step(1);
    if (Math.floor(S.min) % 15 === 0) bot(opt, false);
  }
  const S = WW.S, st = S.stats.stars;
  return { opt, day: S.day, money: Math.round(S.money), bankrupt: S.phase === 'over' ? S.day : null, orders: S.stats.orders, stars: st.length ? +(st.reduce((a, b) => a + b, 0) / st.length).toFixed(2) : 0,
    rep: +G.rep().toFixed(1), staff: P.staff().length, comebacks: S.stats.comebacks, flip: Math.round(S.stats.flipProfit), bought: S.stats.bought, total: Object.fromEntries(Object.entries(S.fin.total).map(([k, v]) => [k, Math.round(v)])), daily };
}
function bot(opt, night) {
  const S = WW.S;
  if (opt.strat === 'idle') { S.pawns[0].pri = { desk: 0, diag: 0, mech: 0, body: 0 }; return; }
  S.set.autoDiag = true;
  for (const id in S.orders) {
    const o = S.orders[id];
    if (o.type !== 'own' && o.stage === 'diag' && o.decide) O.autoEstimate(o);
    if (o.findings && o.findings.length && o.stage !== 'ready' && o.stage !== 'qc') { const n = o.findings[0]; if (O.addJob(o, { kind: 'replace', node: n, grade: opt.grade, finding: 1 })) { if (o.stage !== 'diag') o.stage = 'approval'; else O.send(o); } else o.findings.shift(); }
  }
  for (const of of S.offers.slice()) { const car = S.cars[of.car]; if (car && of.price >= car.sale.ask * .85) M.accept(of.id); }
  if (!night) return;
  const px = G.px();
  if (opt.contracts && WW.DM) for (const of of WW.DM.st().offers.slice()) WW.DM.sign(of.id);
  // нанимаем, только когда есть работа: очередь нарядов или развороты у въезда (как разумный игрок)
  const pressure = () => { const away = S.log.filter(l => l.d === S.day && /развернул/.test(l.t)).length, open = Object.values(S.orders).filter(o => o.type !== 'own').length; return open >= 2 * (P.staff().length + 1) || away >= 2; };
  if (opt.hire === 'eager' ? S.money > 1500 * px : (S.money > 2500 * px && pressure() && S.day - (opt._hired || -99) >= 5)) if (P.staff().length < opt.staffCap) { opt._hired = S.day;  const c = S.cands.find(c => c.role === 'mech') || S.cands[0]; if (c) P.hire(c.id); }
  // отходы: живой игрок ставит ёмкости и баки, иначе экоштрафы забивают все сравнения
  { const N = WW.N; for (const b of ['tank_oil', 'tank_chem', 'bin_gen', 'bin_metal', 'bin_rubber', 'bin_plast']) { if (N.has(b) || S.money < D.build[b].cost * px + 600) continue; let ok = false;
      for (let y = 16; y < 29 && !ok; y++) for (let x = 0; x < 3 && !ok; x++) { if (N.place(b, x, y, 0) === '') ok = true; } break; } }
  // места во дворе: клиенты разворачиваются — достраиваем (как сделал бы игрок)
  if (opt.yard !== false && S.site === 'gas') { const N = WW.N, away = S.log.filter(l => l.d === S.day && /развернул/.test(l.t)).length;
    const YARDS = [[27.5, 16.5], [33.5, 16.5], [20.5, 16.5], [16.5, 22.5], [19.5, 23.5], [22.5, 23.5], [25.5, 23.5]];  // вне дороги, доступны
    if (away >= 2 && S.money > 600 * px) for (const Y of YARDS) if (N.place('yard', Y[0], Y[1], 0) === '') break; }
  for (const u of ['compr', 'air', 'shelf', 'tester', 'sign']) if (!S.upg[u] && S.money > D.upg[u].cost * px * 1.8 + 800) { G.buyUpg(u); break; }
  if (S.site === 'gas') { const N = WW.N;
    const LIFTS = [[23.5, 6.5, 0], [39.5, 3.5, 1], [13.5, 19.5, 0], [38.5, 22.5, 0], [43.5, 22.5, 0]];  // проверено: доступны с дороги и не перекрывают её
    const bays = G.slotList().filter(s => s.kind === 'bay').length;
    for (const b of ['b_eng', 'b_trans']) if (!N.has(b)) { if (S.money > D.build[b].cost * px * 1.8 + 1200) { const q = N.snap(b, b === 'b_eng' ? 9.5 : 15.5, 8, 1); N.place(b, q[0], q[1], 1); } break; }
    if (N.has('b_eng') && N.has('b_trans') && bays < opt.lifts && P.staff().length + 1 > bays && S.money > D.build.lift.cost * px * 1.8 + 1200) {
      const k = bays - 2, L = LIFTS[k];
      if (L) { if (k === 0) for (let y = 9; y <= 10; y++) for (let x = 22; x <= 24; x++) N.place('road', x, y, 0); N.place('lift', L[0], L[1], L[2]); }
    } }
  for (const id in S.cars) {
    const car = S.cars[id]; if (car.owner !== 'player' || car.mv) continue;
    if (!car.order && !car.sale) {
      if (!car.botDone) { const o = O.newOwn(car); if (!o) continue; car.botDone = 1;
        for (const f of car.faults) O.addJob(o, { kind: D.nodes[f.node].repl ? 'replace' : 'repair', node: f.node, grade: opt.grade });
        O.addJob(o, { kind: 'own', key: 'detail' }); if (S.money > 400) O.send(o); else O.closeOwn(o);
      } else M.list(car, Math.round(C.value(car, 't') * 1.05));
    } else if (car.sale && S.day - car.sale.day > 8) car.sale.ask = Math.round(car.sale.ask * .93);
  }
}
module.exports = { run };
if (require.main === module) { const r = run(JSON.parse(process.argv[2] || '{}')); const { daily, ...rest } = r; console.log(JSON.stringify(rest)); if (process.argv.includes('--days')) for (const d of daily) console.log(JSON.stringify(d)); }
