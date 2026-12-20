const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const html = fs.readFileSync(__dirname + '/../index.html', 'utf8');

// Every shared header must name its dialog and have a reachable exit in that dialog.
const panels = html.split(/<div id="([\w-]+)" class="overlay(?: [^"]*)?" hidden>/);
const checked = new Set();
for (let i = 1; i < panels.length; i += 2) {
  const id = panels[i], panel = panels[i+1];
  if (!panel.includes('class="panel sheet')) continue;
  const title = panel.match(/role="dialog" aria-labelledby="([^"]+)"/)?.[1];
  const head = panel.match(/<header class="sheet-head">([\s\S]*?)<\/header>/)?.[1];
  assert(head?.includes('<h2 id="' + title + '"'), id);
  assert(head.includes('aria-label="Close"'), id);
  const target = head.match(/class="sheet-x" (?:data-dismiss|id)="([^"]+)"/)?.[1];
  assert.equal(panel.split('id="' + target + '"').length, 2, id);
  checked.add(id);
}
for (const id of ['boothPanel', 'bagPanel', 'mapPanel', 'panel', 'shopPanel', 'storePanel']) {
  assert(checked.has(id), id);
}

const source = html.slice(html.indexOf('function mapSize('), html.indexOf('function drawCoastMap('));
const {mapSize, mapLabelSpace, paintMapPins} = vm.runInNewContext(
  source + '\n({mapSize, mapLabelSpace, paintMapPins})', {TAU: Math.PI * 2, devicePixelRatio: 3}
);
const cv = {getBoundingClientRect: () => ({width:330, height:240})};
mapSize(cv);
assert.deepEqual([cv.width, cv.height], [660, 480]);
cv.getBoundingClientRect = () => ({width:640, height:210});
mapSize(cv);
assert.deepEqual([cv.width, cv.height], [1280, 420]);

const labels = [], text = [];
const ctx = {
  save(){}, restore(){}, translate(){}, rotate(){}, arc(){}, beginPath(){}, closePath(){},
  fill(){}, stroke(){}, moveTo(){}, lineTo(){}, measureText:s=>({width:s.length * 7}),
  roundRect:(x,y,w,h)=>labels.push([x,y,w,h]), fillText:s=>text.push(s)
};
const pier = {name:'Pier',e:'P'}, town = {name:'Town',em:'T'};
const pins = [[20,20,town], [310,100,town], [115,90,town], [115,90,pier], [205,90,town]];
const visible = paintMapPins(ctx, pins, pier, mapLabelSpace(330,240), 115,120,0);
assert.equal(visible.length, 2);
assert.equal(visible[0][2], pier);
assert(text.includes('Pier') && text.includes('Town'));
const reserved = [[0,0,36,36], [272,0,58,157], [97,102,36,36]];
for (const rect of labels) {
  const [x,y,w,h] = rect;
  for (const [a,b,c,d] of reserved) assert(x+w<=a || a+c<=x || y+h<=b || b+d<=y);
  reserved.push(rect);
}
console.log('Verified', checked.size, 'dialog headers, map rotation, visible pins and label spacing');
