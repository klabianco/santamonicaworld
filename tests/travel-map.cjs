const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const html = fs.readFileSync(__dirname + '/../index.html', 'utf8');
const bind = html.slice(html.indexOf('function bindTravelMap('), html.indexOf('function boothMountLocalMap('));
const maps = html.match(/bindTravelMap\(cv, tip, mkZ, v, draw, \{[\s\S]*?\n\s*\}\);/g);
assert.equal(maps.length, 2);

for (const source of maps) {
  const sm = source.includes('boothZapSmPlace');
  const buttons = {}, events = {}, tip = {}, trips = [];
  const pin = {name:'Nearby', go:()=>trips.push('pack')};
  const v = {x:0, y:0, sc:1, hits:[[29,20,{name:'Farther'}], [20,20,pin]]};
  const cv = {
    style:{}, setPointerCapture(){}, getBoundingClientRect:()=>({left:50, top:100}),
    addEventListener:(event, fn)=>{ events[event] = fn; }
  };
  vm.runInNewContext(bind + '\n' + source, {
    cv, tip, v, mkZ:(_,name,fn)=>{ buttons[name] = fn; }, draw(){},
    requestAnimationFrame:fn=>fn(), clamp:(x,a,b)=>Math.min(b,Math.max(a,x)),
    METERS:40, o:{x:3,y:7}, px:4, py:8, boothZapSmPlace:p=>trips.push(p.name)
  });
  const pointer = (type, id=1, x=70, y=120)=>events['pointer'+type]({pointerId:id,clientX:x,clientY:y});
  pointer('move');
  assert.match(tip.textContent, /Nearby/);
  pointer('down'); pointer('move',1,80,125); pointer('up');
  assert.deepEqual([v.x,v.y], sm ? [-400,-200] : [-10,5]);
  pointer('down'); pointer('cancel'); pointer('up');
  pointer('down'); pointer('down',2,90); pointer('up',2); pointer('up');
  pointer('down'); pointer('down',2,90); pointer('move',2,110);
  assert.equal(v.sc,2);
  pointer('up'); pointer('up',2);
  assert.deepEqual(trips,[]);
  events.wheel({preventDefault(){},deltaY:-1});
  assert.equal(v.sc,2.32);
  for(let i=0;i<20;i++) buttons['Zoom in']();
  assert.equal(v.sc,sm ? 8 : 5);
  for(let i=0;i<20;i++) buttons['Zoom out']();
  assert.equal(v.sc,sm ? .04 : .08);
  buttons['Center on me']();
  assert.deepEqual([v.x,v.y,v.sc],sm ? [3,7,.52] : [4,8,.08]);
  pointer('down'); pointer('up');
  assert.deepEqual(trips,[sm ? 'Nearby' : 'pack']);
}
console.log('Verified travel map gestures and pin selection in both coordinate systems');
