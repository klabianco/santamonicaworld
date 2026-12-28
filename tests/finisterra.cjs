// Build both collision maps without a WebGL context. Use the same layout and
// floor-height sampler as the game so furniture changes can't seal a room.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');
const read = file => fs.readFileSync(path.join(__dirname, '..', file), 'utf8');
const html = read('index.html');
const section = (a,b) => html.slice(html.indexOf(a),html.indexOf(b, html.indexOf(a)));
const noop = () => {};
const graphic = new Proxy(function(){return graphic}, {
  get: (_,key) => key === Symbol.toPrimitive ? () => 0 : graphic,
  construct: () => graphic
});
const room = { W:10, D:17.1, floor:0, y2:2.63, mv2Story:true, nx:1, ny:0, ux:0, uy:1, ox:0, oy:0 };
const ctx = { ...require('../js/floors.js'), window:{}, room, graphic, noop, walkRef:room.y2, clamp:(v,a,b)=>Math.max(a,Math.min(b,v)) };
vm.runInNewContext(section('const roomDW =','\n')+'\n'+
  section('function packRoomAt(', 'function packRoomAtWorld(')+
  section('const mvPlans =','function anyRoomAt(')+
  read('places/mv.js').replace('export function build','function build')+
  `\nbuild({},graphic,(x,y,z)=>[x,z,-y],{
    THREE:graphic, std:graphic, canvasTex:graphic, placeTexture:graphic,
    packMask:noop, packGround:()=>0, packE:()=>0, inPoly:noop,
    lerp:(a,b,k)=>a+(b-a)*k, mulberry:()=>()=>.5, TAU:2*Math.PI, addSeat:noop,
    MV_HOME:{room}
  });`,ctx);
const { m,off,cell }=room.grid2;
// The same lock covers jumping, upper level resumes and the garage.
for(const d of [1.85,3.3,4.2,6.6]) for(const w of [.6,1.1,2.15,6.8]){
  ctx.walkRef=0;
  assert.ok(ctx.packRoomH(room,d,w)>3);
  ctx.walkRef=room.y2;
  assert.ok(ctx.packRoomH(room,d,w)>room.y2+3);
}
ctx.walkRef=0;
assert.ok(ctx.packRoomH(room,1.28,2.15)<.1);
assert.ok(ctx.packRoomH(room,.27,6.8)>3);
console.log('Verified closed floor maps, flight, threshold and garage');
