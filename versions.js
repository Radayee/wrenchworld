// WRENCHWORLD: общий поиск последней версии. Идём по порядку: следующая минорная, потом следующая мажорная, пока есть (потолок 10.30).
(function (w) {
  const BASE = 'https://radayee.github.io/wrenchworld/';
  const name = v => v[0] + '.' + v[1] + (v[2] ? '.' + v[2] : ''), url = v => BASE + 'v' + name(v) + '/';
  const has = async v => { const r = await fetch(url(v) + 'index.html', { method: 'HEAD', cache: 'no-store' }); return r.ok; };
  // порядок: до трёх следующих исправлений (6.1.1, 6.1.2, 6.1.3), потом минорные до трёх вперёд (пропущенный номер не рвёт цепочку), потом мажорные до двух вперёд; потолок 10.30
  const cands = v => { const out = [], p = v[2] || 0; for (let k = 1; k <= 3; k++) out.push([v[0], v[1], p + k]); for (let k = 1; k <= 3; k++) out.push([v[0], v[1] + k]); for (let M = 1; M <= 2; M++) out.push([v[0] + M, 0]); return out.filter(c => c[0] <= 10 && c[1] <= 30); };
  async function findLatest(cur, onStep) {
    let last = cur, v = cur.slice();
    for (;;) {
      let found = null;
      for (const c of cands(v)) { if (onStep) onStep(c); if (await has(c)) { found = c; break; } }
      if (!found) return last; last = v = found;
    }
  }
  w.WWV = { BASE, name, url, has, findLatest };
})(window);
