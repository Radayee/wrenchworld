// The selection survives a save, and the actual render draws the selected overlay after lighting.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const WW = require('./load').load();
const { G, N, D, UI } = WW;
const overlayButtons = {};
const document = { getElementById: id => id === 'ovl' ? overlayButtons : null };
const loadUI = name => vm.runInNewContext(fs.readFileSync(path.join(__dirname, '../js', name + '.js'), 'utf8'), {
  WW, document, window: { devicePixelRatio: 1 }, setInterval() {}, performance
});
WW.U.morph = (el, html) => { el.html = html; };
WW.I18n = { text: String };
loadUI('render');
loadUI('ui2');
const R = WW.R;
G.newGame('build94', 5, 'ind3');
const first = WW.S;
const records = [];
const noop = () => {};
const ctx = new Proxy({
  measureText: () => ({ width: 10 }),
  createLinearGradient: () => ({ addColorStop: noop }),
  createRadialGradient: () => ({ addColorStop: noop }),
  strokeRect() { if (this.strokeStyle === '#82dc8b' || this.strokeStyle === '#ff8075') records.push('road'); },
  fillRect() { if (this.globalAlpha === .28 && Object.values(D.zones).some(zone => zone.c === this.fillStyle)) records.push('zone'); }
}, { get: (obj, key) => obj[key] ?? noop });
R.init({ getContext: () => ctx, clientWidth: 820, clientHeight: 600 });
R.fit();
R.screenLayer = () => records.push('lighting');
assert.ok(N.slots().length && N.rooms().length, 'map has both parking and rooms');
UI.act.ovl({ k: 'roads' });
assert.match(overlayButtons.html, /data-k="roads" aria-pressed="true"/);
R.frame(.016, 0);
assert.ok(records.indexOf('road') > records.indexOf('lighting') && records.includes('lighting'));
assert.equal(records.filter(x => x === 'road').length, N.slots().length);
const saved = G.save();
UI.act.ovl({ k: 'zones' });
assert.match(overlayButtons.html, /data-k="zones" aria-pressed="true"/);
records.length = 0;
R.frame(.016, 0);
assert.ok(records.indexOf('zone') > records.indexOf('lighting') && records.includes('lighting'));
assert.ok(!records.includes('road'));
assert.ok(G.load(saved));
assert.notEqual(WW.S, first);
UI.ovl();
assert.equal(R.overlay, 'roads');
assert.match(overlayButtons.html, /data-k="roads" aria-pressed="true"/);
UI.act.ovl({ k: 'roads' });
assert.equal(R.overlay, null, 'the player can still turn the layer off');
G.newGame('build94', 5, 'ind3');
assert.equal(R.overlay, null, 'a new game has no old selection');
console.log('Map overlays persist, stay in sync with the controls, and render above lighting.');
