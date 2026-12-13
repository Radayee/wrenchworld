const assert = require('node:assert/strict');
const WW = require('./load.js').load();
const {G,D,M,CITY,DM} = WW;
const active = new Set(['covxj','bug','firebolt','chief','wapiti','haul','roadster','modela','belrey','skarv9']);
assert.deepEqual(new Set(Object.keys(D.models)), active);
function check(obj) {
  if (obj?.model) assert(active.has(obj.model), obj.model);
}
Object.values(D.plotCars).flat().forEach(check);
for (const scenario of Object.keys(D.scenarios)) {
  G.newGame(scenario, 19);
  for (let i=0;i<40;i++) M.addListing();
  CITY.get().cars.forEach(check);
  for (const id of Object.keys(D.contracts)) check(DM.conModel(id));
  for (let i=0;i<80;i++) G.step(.25);
  const cars = Object.values(WW.S.cars);
  cars.forEach(check);
  for (const car of cars) assert(car.year <= WW.S.year, scenario + ' ' + car.model + ' ' + car.year);
  WW.S.arrivals.forEach(check);
  Object.values(WW.S.houses || {}).forEach(check);
  if (scenario === 'build94') {
    assert.equal(cars.filter(c => c.owner === 'player' && c.model === 'roadster').length,3);
    assert(cars.some(c => c.owner === 'player' && c.model === 'haul'));
  }
  const state = JSON.parse(G.save());
  state.arrivals.push({model:'caprio',year:1978});
  G.load(state);
  WW.S.arrivals.forEach(check);
}
console.log('Fleet OK',Object.keys(D.scenarios).length, 'scenarios');