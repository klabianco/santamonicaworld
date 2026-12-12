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
const ctx = { window:{}, room, graphic, noop, walkRef:room.y2, clamp:(v,a,b)=>Math.max(a,Math.min(b,v)) };
vm.runInNewContext(section('const roomDW =','\n')+'\n'+
  section('function packRoomAt(', 'function packRoomAtWorld(')+
  section('const MV_STAIR =','function anyRoomAt(')+
  read('places/mv.js').replace('export function build','function build')+
  `\nbuild({},graphic,(x,y,z)=>[x,z,-y],{
    THREE:graphic, std:graphic, canvasTex:graphic, placeTexture:graphic,
    packMask:noop, packGround:()=>0, packE:()=>0, inPoly:noop,
    lerp:(a,b,k)=>a+(b-a)*k, mulberry:()=>()=>.5, TAU:2*Math.PI, addSeat:noop,
    MV_HOME:{room}, MV_STAIR, MV_DINE
  });`,ctx);
const { m,off,cell }=room.grid2;
const key=(d,w)=>Math.floor((d+off)/cell)*m+Math.floor(w/cell);
const height=(d,w)=>ctx.packRoomH(room,d,w)-room.y2;
const queue=[key(6.7,.7)], seen=new Set(queue);
for(const k of queue){
  for(const p of [k+1,k-1,k+m,k-m]){
    if(seen.has(p)) continue;
    const d=(Math.floor(p/m)+.5)*cell-off, w=(p%m+.5)*cell;
    if(d<-.85 || d>16.9 || w<.25 || w>9.7 || (d<-.2 && (w<.65 || w>3.85))) continue;
    if(w<1.4 && d>1.85 && d<6.55 || Math.abs(height(d,w))>.161) continue;
    seen.add(p); queue.push(p);
  }
}
function route(name,d,w){
  assert(seen.has(key(d,w)), name+" is unreachable from the landing");
}
route('living room',4,1.9);
route('hall entrance',6.89,4.3);
route('deck slider',2.5,4.9);
route('dining',9.9,3.1);
route('kitchen',12.1,1.9);
route('breakfast nook',12.5,4.7);
route('patio',12.5,5.7);
route('bathroom',10.3,4.5);
route('bunk room',11.55,7.5);
route('suite',7.75,7.3);
route('ensuite',9.15,7.3);
route('hall tub',9.47,4.705);
route('shower threshold',9.41,8.25);
assert(height(8.92,8.41)>2,'walked through the fixed side of the shower');
assert(height(9.46,4.21)>.4,'walked through the toilet');
assert(height(12.62,7.15)>2,'walked through the marble run');
route('primary bed aisle',4.59,7.20);
route('primary slider',2.7,7.7);
route('deck',.8,6);
route('bay',1.4,2.3);
assert(height(10.3,2.5)>2);
assert(height(10.3,3.05)<.01);
assert(height(5.94,3.5)>.3);
route('bedside',1.1,3.15);
route('foot of bay bed',.2,1.4);
assert(height(7.75,7.3) > .13);
assert(height(4.3,9.9)>2);
// Room coordinates are in metres. Exercise the game's floor switching and
// movement guard without resetting the floor reference at each waypoint.
const U=1/40;
const pack={roomCells:new Map([['-1,0',[room]],['0,0',[room]]])};
Object.assign(ctx,{U, SOUTHP:{}, MATTER:{}, onFreeway:()=>false, placeAtX:()=>true,
  anyRoomAt:(x,y)=>ctx.packRoomAt(pack,x*U,y*U,true),
  groundAt:(x,y)=>ctx.packRoomH(room,x*U,y*U)});
vm.runInNewContext(section('function steepStop(', 'function walkStep('),ctx);

function roundTrip(name, points, fps, startFloor=room.y2, destination=room.y2) {
  const stride=1.35/fps;
  const [x0,y0]=points[0], o={x:x0/U, y:y0/U, vx:0, vy:0};
  ctx.walkRef=startFloor;
  const startHeight=ctx.groundAt(o.x,o.y);
  ctx.walkRef=startHeight;
  const path=points.concat(points.slice(0,-1).reverse());
  for(let i=1; i<path.length; i++){
    const [a,b]=path[i-1], [c,d]=path[i];
    const frames=Math.ceil(Math.hypot(c-a,d-b)/stride);
    for(let k=1; k<=frames; k++){
      const {x,y}=o;
      const tx=(a+(c-a)*k/frames)/U, ty=(b+(d-b)*k/frames)/U;
      o.x=tx; o.y=ty;
      ctx.steepStop(o,x,y);
      if(Math.hypot(o.x-tx,o.y-ty)>1e-6 || !ctx.anyRoomAt(o.x,o.y))
        assert.fail(name+' blocked at '+[tx*U,ty*U]+' at '+fps+' fps');
      const next=ctx.groundAt(o.x,o.y);
      assert(Math.abs(next-ctx.walkRef)<=.161, name+' sudden height change');
      ctx.walkRef=next;
    }
    if(i===points.length-1)
      assert(Math.abs(ctx.walkRef-destination)<.01,name+' missed its destination floor');
  }
  assert(Math.abs(ctx.walkRef-startHeight)<.01, name+' ended on the wrong floor');
}

for(const fps of [30,60,120]){
  roundTrip('porch to landing', [[-1.3,2.1],[2.55,2.1],[2.62,.8],[6.73,.8]],fps,0);
  roundTrip('foyer to garage', [[2.55,2.1],[2.92,2.28],[2.92,2.95],[2.45,3.48],[2.45,4.9]],fps,0,0);
  roundTrip('direct turn to garage', [[2.64,2.1],[2.64,3.52],[2.48,3.82],[2.48,4.9]],fps,0,0);
  roundTrip('dining loop', [[6.7,.8],[6.8,1.03],[7.5,1.03],[7.8,.8],[9.7,.8],
    [9.7,3.1],[6.85,3.1],[6.85,1.03],[6.7,.8]],fps);
  roundTrip('kitchen doorway', [[6.85,3.1],[10.73,3.1],[11.55,2.9],[12.1,1.9]],fps);
  roundTrip('nook to patio', [[11.55,2.95],[11.85,3.43],[12.28,3.48],[12.34,3.84],[12.5,4.7],[12.5,5.7]],fps);
  roundTrip('deck sliders', [[2.65,4.9],[.8,4.9],[.8,7.7],[2.65,7.7]],fps);
  roundTrip('bay bedroom', [[6.1,1.95],[3.4,1.95],[2.45,2.22],[1.25,2.22],[1.1,3.15]],fps);
  roundTrip('hall to bathroom', [[6.89,4.3],[6.89,5.55],[10.3,5.55],[10.3,4.5]],fps);
  roundTrip('past the bathroom door to the tub',[[10.29,5.55],[10.29,4.704],[9.48,4.704]],fps);
  roundTrip('marble run',[[10.29,5.55],[11.54,5.55],[11.54,7.25],[12.037,7.25]],fps);
  roundTrip('behind sofa to hall', [[6.72,.75],[6.89,1.95],[6.89,4.3],[6.89,5.55],[7.75,5.55]],fps);
  roundTrip('slider to guitar and piano', [[2.65,4.9],[3.04,5.1],[4.37,5.14]],fps);
  roundTrip('range to coffee and sink', [[12.1,1.9],[12.64,1.88],[12.92,1.67],[12.7,2.16]],fps);
  roundTrip('bunk room to patio', [[11.55,5.55],[11.55,7.5],[11.9,8.1],[13.08,8.1],[13.08,5.68],[12.5,5.68],[12.5,4.7]],fps);
  roundTrip('primary suite and bath', [[7.75,5.48],[7.75,7.3],[6.04,7.3],[9.15,7.3]],fps,room.y2,room.y2+.14);

  roundTrip('bedroom footboard to deck',[[7.68,7.385],[5.95,7.385],[5.95,7.15],[2.93,7.15],[2.93,7.7],[1.25,7.7]],fps,room.y2+.14);
  roundTrip('ensuite shower',[[7.76,7.29],[9.414,7.29],[9.414,8.759]],fps,room.y2+.14,room.y2+.21);

  // Straddle a range of walking lines. At the edges the wall and rail must
  // stay above step height, even when the active floor changes mid-flight.
  for(const w of [.45,.55,.65,.75,.85,.96])
    roundTrip('stair flight', [[2.88,w],[6.73,w]],fps,0);
  for(let d=2.94;d<6.55;d+=1.35/fps){
    const stair=ctx.packRoomH(room,d,.8);
    ctx.walkRef=stair;
    for(const w of [.41,1.0,1.16,1.32])
      assert(ctx.packRoomH(room,d,w)-stair>.3, 'missing stair guard at '+[d,w]);
  }
}
console.log('Verified room access, doorway turns, stairs, guards and suite step at 30, 60 and 120 fps');
