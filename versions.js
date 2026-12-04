// WRENCHWORLD: общий поиск последней версии. Идём по порядку: следующая минорная, потом следующая мажорная, пока есть (потолок 10.30).
(function (w) {
  const BASE = 'https://radayee.github.io/wrenchworld/';
  const name = v => v[0] + '.' + v[1], url = v => BASE + 'v' + name(v) + '/';
  const has = async v => { const r = await fetch(url(v) + 'index.html', { method: 'HEAD', cache: 'no-store' }); return r.ok; };
  async function findLatest(cur, onStep) {
    let last = cur, v = cur.slice();
    for (;;) {
      let found = null;
      for (const c of [[v[0], v[1] + 1], [v[0] + 1, 0]]) {
        if (c[0] > 10 || c[1] > 30) continue;
        if (onStep) onStep(c); if (await has(c)) { found = c; break; }
      }
      if (!found) return last; last = v = found;
    }
  }
  w.WWV = { BASE, name, url, has, findLatest };
})(window);
