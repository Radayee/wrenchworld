// v5.16: один загрузчик симуляции для всех node-тестов и бота баланса.
// Грузит те же модули и в том же порядке, что index.html, кроме интерфейса. v5market и v5money
// регистрируют кнопки интерфейса, поэтому им подставляются пустые заглушки, а таймер опроса отключается.
const path = require('path');
const JS = path.join(__dirname, '..', 'js');
const SIM = ['util', 'bidders61', 'data', 'sellers61', 'data2', 'data6', 'data63', 'map', 'car', 'sim', 'pawns', 'orders', 'market', 'events', 'race', 'waste', 'body', 'demand', 'sale', 'travel', 'sim6', 'store61', 'time61', 'night63', 'world61', 'market61', 'traffic61', 'rail62', 'house62', 'plots63', 'clients63', 'city', 'v5market', 'v5money', 'radio64', 'regions','careers','flow'];
function load() {
  if (globalThis.WW && globalThis.WW.__simLoaded) return globalThis.WW;
  const si = globalThis.setInterval; globalThis.setInterval = () => 0;
  try {
    for (const f of SIM) {
      if (f === 'v5market') { const W = globalThis.WW; W.UI = W.UI || { act: {}, render() {}, views: {} }; W.MOD = W.MOD || { hide() {}, show() {} }; }
      if (f === 'radio64') require(path.join(JS, '..', 'audio', 'kaleidoscope', 'songs.js'));
      require(path.join(JS, f + '.js'));
    }
  } finally { globalThis.setInterval = si; }
  globalThis.WW.__simLoaded = true;
  return globalThis.WW;
}
module.exports = { load, SIM };
