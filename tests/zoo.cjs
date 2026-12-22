// Exercise the real booth actions without starting the ocean or requiring WebGL.
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const vm = require('node:vm');
const html = readFileSync(__dirname + '/../index.html', 'utf8');
const { stops } = require('../wild-walk/map.json');
const booth = html.slice(html.indexOf('function bindTravelMap('), html.indexOf("$('boothQ').addEventListener"));
const run = new vm.Script(html.match(/const bnorm = .*/)[0] + '\n' + booth + '\nboothRender()');
function destinations(value, visiting = false) {
  const buttons = [], trips = [], counts = [];
  const document = { createElement(tag) {
    const node = { appendChild() {}, setAttribute() {}, addEventListener() {}, classList: {add() {}} };
    if (tag === 'button') buttons.push(node);
    return node;
  }};
  run.runInNewContext({ document, visitors:{count:(...args)=>counts.push(args)}, zooVisit:visiting ? {leave:()=>trips.push("return")} : null, previewTrip() {}, ocean: {}, BOOTH: {}, PHONE_BOOTHS: [], BOOTH_CITIES: {},
    requestAnimationFrame() {}, primeTrip() {}, window: {open(url,tab,features){
      assert.equal(tab,'_blank');
      assert.equal(features,'noopener,noreferrer');
      trips.push(url);
    }}, coastX: () => 0, landXY: () => [0,0], htmlText: s=>s,
    mapPlaces: () => [{name:'Rent a bike',e:'🚲'}, {name:'Teleport to a bike',booth:{}}, {name:'Drinking fountain',more:'water'}],
    boothZapSmPlace: place => trips.push(place.name),
    $: () => ({ value, appendChild() {} }), cityOf: () => 'sm', landST: () => [0,0],
    enterZoo: (stop = 0) => trips.push(stop) });
  for (const button of buttons){
    if (visiting || button.className?.startsWith('btn ')) button.onclick();
  }
  assert.deepEqual(counts, !visiting && !value ? [['feature','zoo']] : []);
  return trips;
}
assert.deepEqual(destinations(''), [0]);
const local = destinations('', true);
assert.equal(local.shift(), 'return');
assert.deepEqual(local.sort((a,b)=>a-b), stops.map((_,i)=>i));
assert.deepEqual(destinations('bike',true), ['Rent a bike']);
assert.deepEqual(destinations('fountain'), []);
assert.deepEqual(destinations('Giant Panda',true), [3]);
assert.deepEqual(destinations('San Diego Zoo'), [0,'./zoo.html']);
assert.deepEqual(destinations('plan visit'), ['./zoo.html']);
assert.deepEqual(destinations('itinerary',true), ['./zoo.html']);
assert.deepEqual(destinations('Panda Ridge'), [3]);
assert.deepEqual(destinations('unrelated'), []);
stops.forEach(([name], i) => assert.deepEqual(destinations(name), [i], name));
console.log('Verified the zoo menu and all ' + stops.length + ' destination searches');

// Exercise the same jump impulse and landing used on a raised zoo trail.
const walk = readFileSync(__dirname + '/../wild-walk/walk.js','utf8');
const launch = html.slice(html.indexOf('const landJumpV ='),html.indexOf('function landJump(o)'));
// Stop at the jump block's closing brace, independent of the camera code.
const physics = walk.match(/^ if\(walker\.jumps\)\{[\s\S]*?^ \}$/m)?.[0];
assert.ok(launch && physics);
for (const springs of [false,true]){
  const walker={}, roadHeight=89, p={};
  const step = vm.runInNewContext(launch + '\nlaunchLandJump(walker,roadHeight); (dt)=>{' + physics + '}',
    {walker,roadHeight,p,ZooVenues:{at:()=>null},springShoes:()=>springs,sfx(){},r:{shadowMap:{}}});
  let peak=0;
  for(let i=0;i<120;i++){step(1/60);peak=Math.max(peak,p.y-roadHeight-1.65);}
  assert.ok(springs ? peak>2.8 && peak<3 : peak>.9 && peak<1);
  assert.equal(walker.jumps,0);
  assert.equal(p.y,roadHeight+1.65);
}
console.log('Verified jump height and landing with and without spring shoes');
