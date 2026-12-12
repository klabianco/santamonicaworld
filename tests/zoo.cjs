// Exercise the real booth actions without starting the ocean or requiring WebGL.
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const vm = require('node:vm');
const html = readFileSync(__dirname + '/../index.html', 'utf8');
const { stops } = require('../wild-walk/map.json');
const booth = html.slice(html.indexOf('function boothRender()'), html.indexOf("$('boothQ').addEventListener"));
const run = new vm.Script(html.match(/const bnorm = .*/)[0] + '\n' + booth + '\nboothRender()');
function destinations(value, visiting = false) {
  const buttons = [], trips = [];
  const document = { createElement(tag) {
    const node = { appendChild() {} };
    if (tag === 'button') buttons.push(node);
    return node;
  }};
  run.runInNewContext({ document, zooVisit:visiting ? {leave:()=>trips.push("return")} : null, previewTrip() {}, ocean: {}, BOOTH: {}, PHONE_BOOTHS: [], BOOTH_CITIES: {},
    $: () => ({ value, appendChild() {} }), cityOf: () => '', landST: () => [0,0],
    enterZoo: (stop = 0) => trips.push(stop) });
  buttons.forEach(button => button.onclick());
  return trips;
}
assert.deepEqual(destinations(''), [0]);
assert.deepEqual(destinations('',true), ['return',0]);
assert.deepEqual(destinations('Giant Panda',true), [3]);
assert.deepEqual(destinations('San Diego Zoo'), [0]);
assert.deepEqual(destinations('Panda Ridge'), [3]);
assert.deepEqual(destinations('unrelated'), []);
stops.forEach(([name], i) => assert.deepEqual(destinations(name), [i], name));
console.log('Verified the zoo menu and all ' + stops.length + ' destination searches');
