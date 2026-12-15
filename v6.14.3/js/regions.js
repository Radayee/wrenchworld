// WRENCHWORLD v6.14 — от карт 6.13 осталась только учебная заправка Route 12; новые карты живут в m614_*.js.
// Этот модуль держит прежний интерфейс WW.regions, на который опираются очередь клиентов, доставка и поездки.
(function (W) {
  const { D } = W, Z = W.regions = {}, M = () => W.M614;
  D.sites.pops = { i: '⛽', n: 'Route 12 · 1994', d: 'Последняя смена перед сносом.', loan: 1, clients: 1, cars: 0 };
  Z.blocked = special => !!(M() && M().blocked(special));
  Z.rear = () => !!(M() && M().rear());
  Z.right = () => false;
  Z.left = () => 2;
  Z.flow = () => (M() ? M().flow() : 1);
  Z.trigger = (k, i) => M() && M().trigger(k, i);
  Z.debug = () => (M() ? M().debug() : []);
  W.flow = { active: () => false };   // очередь-«поток» 6.13 была только у старых карт
  if (W.UI) W.UI.act.map613 = d => { Z.trigger(d.k); W.MOD.hide(); };
})(globalThis.WW);
