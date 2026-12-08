// v5.17: салон — слова продавца по телефону, факты в салоне; скрытые беды бьют по цене; находки руками; быстрый осмотр хозяином.
const assert = require('node:assert/strict');
const WW = require('./load.js').load();
const { G, M, C, O, D, V5 } = WW;
G.newGame('legacy', 5, 'gas'); let S = WW.S; S.set.tut = false;
// перекупщик с утопленником: просит как за чистую
let l, car; for (let i = 0; i < 2000; i++) { S.listings = []; l = M.addListing({ seller: 'curb', complete: true }); car = S.cars[l.car]; if (car.hidden.flood) break; delete S.cars[l.car]; }
assert.ok(car.hidden.flood, 'нашёлся утопленник у перекупщика');
assert.ok(C.value(car, 'claim') > C.value(car, 't') * 1.25, 'цена «со слов» заметно выше правды');
const before = C.valueRange(car, l.ask);
// звонок: «заливало?» — только слова
car.known.floodSaid = false; V5.call && 0;
const lev0 = M.levers(l).map(x => x.t).join('|');
car.known.floodSaid = true;
assert.ok(!car.known.flood, 'по телефону факт не записывается');
const half = M.levers(l).find(x => /Со слов продавца: машину заливало/.test(x.t));
assert.ok(half, 'признание по телефону даёт половинный рычаг');
// салон: следы воды против чистого тайтла
const out = V5.apply(car, l, { logged: ['d_fl'], known: [], dos: {}, entries: [] });
assert.ok(car.known.flood && out.includes('следы затопления'), 'в салоне вода доказана');
const full = M.levers(l).find(x => /Следы затопления/.test(x.t));
assert.ok(full && full.v > half.v, 'доказанный рычаг больше признания');
const after = C.valueRange(car, l.ask);
assert.ok(after[1] < before[1], 'вилка оценки опускается, когда вода найдена');
// утопленник гниёт: проводка изнашивается быстрее
{ const a = JSON.parse(JSON.stringify(car)); a.id = 99999; S.cars[a.id] = a; a.nodes.wiring.t = 80; C.decay(a, 20, 1); const b = JSON.parse(JSON.stringify(car)); b.id = 99998; b.hidden.flood = false; S.cars[b.id] = b; b.nodes.wiring.t = 80; C.decay(b, 20, 1); assert.ok(a.nodes.wiring.t < b.nodes.wiring.t - 5, 'после воды проводка гниёт'); delete S.cars[a.id]; delete S.cars[b.id]; }
// находки руками в своей машине
const mine = Object.values(S.cars).find(c => c.owner === 'player');
mine.finds = [{ t: 'money', n: 'смятые купюры', v: 77 }, { t: 'receipts', n: 'пачку сервисных чеков' }, { t: 'key', n: 'запасной ключ' }]; mine.docs.receipts = false; mine.docs.keys = false;
const m0 = S.money, v0 = C.value(mine, 't');
const o2 = V5.apply(mine, null, { logged: ['under', 'rec', 'spare'], known: [], dos: {}, entries: [] });
assert.equal(S.money, m0 + 77, 'деньги из-под коврика в кассе');
assert.ok(mine.docs.receipts && mine.docs.keys && !mine.finds.length, 'чеки и ключ забраны');
assert.ok(C.value(mine, 't') > v0 * 1.04, 'чеки и ключ поднимают цену');
assert.ok(o2.some(x => /^забрали/.test(x)), 'в отчёте видно, что забрали');
// в чужой машине находки не берём
car.finds = [{ t: 'money', n: 'смятые купюры', v: 50 }]; const m1 = S.money; V5.apply(car, l, { logged: ['under'], known: [], dos: {}, entries: [] });
assert.equal(S.money, m1, 'из машины продавца деньги не берём'); assert.equal(car.finds.length, 1);
// машина клиента: хозяин посидел в салоне — осмотр вокруг и электрика засчитаны
const cl = Object.values(S.cars).find(c => c.owner === 'client' && c.order) || (() => { O.arrive({ day: S.day, min: 500, type: 'client' }); return Object.values(S.cars).find(c => c.owner === 'client' && c.order); })();
const ord = S.orders[cl.order]; ord.stage = 'diag'; ord.tests = ['walk', 'elec', 'lift']; ord.done = [];
const o3 = V5.apply(cl, null, { logged: ['a', 'b', 'c'], known: [], dos: { elec: { v: 'ok' } }, entries: [1, 2, 3] });
assert.ok(ord.done.includes('walk') && ord.done.includes('elec') && ord.tests.includes('lift'), 'осмотр вокруг и электрика засчитаны, подъёмник остался');
assert.ok(o3.some(x => /засчитано без механика/.test(x)), 'в отчёте видно, что засчитано');
console.log('Салон — OK (утопленник: просит ' + Math.round(C.value(car, 'claim')) + ', стоит ' + Math.round(C.value(car, 't')) + '; рычаги: со слов ' + half.v + ', доказано ' + full.v + ')');
