// v5.16–5.17, фаза 0 аудита: бот-отчёт баланса. Гоняет партии ботом (tests/botlib.js) и сверяет с целевыми коридорами.
// Запуск: node tests/balance.js [сидов=3] [дней=112]. Минуты две-пять. Код выхода 1, если провален хоть один критерий.
const { execFile } = require('node:child_process'), path = require('node:path'), os = require('node:os');
const SEEDS = +process.argv[2] || 3, DAYS = +process.argv[3] || 112, BOT = path.join(__dirname, 'botlib.js');
const one = opt => new Promise((ok, no) => execFile('node', [BOT, JSON.stringify(opt)], { maxBuffer: 1 << 26, timeout: 30 * 60e3 }, (e, out) => e ? no(e) : ok(JSON.parse(out.trim().split('\n')[0]))));
async function pool(jobs, n) { const res = new Array(jobs.length); let i = 0; await Promise.all(Array.from({ length: n }, async () => { while (i < jobs.length) { const k = i++; res[k] = await one(jobs[k]); } })); return res; }
const med = a => { const s = a.slice().sort((x, y) => x - y); return s[Math.floor(s.length / 2)]; };
const GROUPS = [
  ['цена ×1.0, наценка 40%', { rateK: 1, markup: .4, staffCap: 2, lifts: 6 }],
  ['цена ×1.2, наценка 40%', { rateK: 1.2, markup: .4, staffCap: 2, lifts: 6 }],
  ['цена ×1.6, наценка 120%', { rateK: 1.6, markup: 1.2, staffCap: 2, lifts: 6 }],
  ['1 наёмный', { staffCap: 1, lifts: 6 }],
  ['2 наёмных', { staffCap: 2, lifts: 6 }],
  ['3 наёмных', { staffCap: 3, lifts: 6 }],
  ['бездействие', { strat: 'idle', days: 300 }],
  ['гараж за домом, 1 наёмный', { site: 'home', staffCap: 1 }]
];
(async () => {
  const jobs = [], idx = [];
  GROUPS.forEach(([name, o], g) => { for (let s = 1; s <= (o.strat === 'idle' ? 1 : SEEDS); s++) { jobs.push(Object.assign({ days: DAYS, seed: s }, o)); idx.push(g); } });
  const t0 = Date.now(), res = await pool(jobs, Math.max(1, Math.min(4, os.cpus().length)));
  const by = GROUPS.map((g, k) => res.filter((r, i) => idx[i] === k));
  const row = (name, rs) => ({ name, cash: med(rs.map(r => r.money)), lo: Math.min(...rs.map(r => r.money)), hi: Math.max(...rs.map(r => r.money)), opd: +med(rs.map(r => r.orders / Math.max(1, r.day))).toFixed(1), bk: rs.filter(r => r.bankrupt).length, bkDay: rs[0].bankrupt, n: rs.length, rep: med(rs.map(r => r.rep)) });
  const R = by.map((rs, k) => row(GROUPS[k][0], rs));
  console.log(`Баланс v5.18 · ${SEEDS} сид(а) × ${DAYS} дней · ${Math.round((Date.now() - t0) / 1000)} с`);
  for (const r of R) console.log(`  ${r.name.padEnd(28)} касса ${String(r.cash).padStart(7)} (${r.lo}…${r.hi})  заказов/день ${r.opd}  репутация ${r.rep}  банкротств ${r.bk}/${r.n}${r.bkDay ? ' (день ' + r.bkDay + ')' : ''}`);
  const [p10, p12, p16, h1, h2, h3, idle, home] = R, checks = [
    ['ставка ×1.6 с наценкой 120% зарабатывает меньше рыночной цены', p16.cash < p10.cash],
    ['небольшая надбавка (×1.2) не хуже рынка: оптимум внутри, а не на краю', p12.cash >= p10.cash * .95],
    ['с людьми растёт число заказов: 3 наёмных дают на 1.5+ заказа в день больше, чем один', h3.opd >= h1.opd + 1.5],
    ['с 1–3 наёмными на заправке нет банкротств', h1.bk + h2.bk + h3.bk === 0],
    ['бездействие на «Наследстве деда» банкротит за 30–80 дней', idle.bkDay >= 30 && idle.bkDay <= 80]
  ];
  let fail = 0; for (const [t, ok] of checks) { console.log((ok ? '  ✔ ' : '  ✘ ') + t); if (!ok) fail++; }
  console.log(`  · для сведения: гараж за домом с 1 наёмным — банкротств ${home.bk}/${home.n} (бот там не строит), заказов в день ${home.opd}`);
  process.exit(fail ? 1 : 0);
})();
