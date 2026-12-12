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
route('hall entrance',6.1,4.3);
route('deck slider',2.5,4.9);
route('dining',9.9,3.1);
route('kitchen',12.1,1.9);
route('breakfast nook',12.5,4.7);
route('patio',12.5,5.7);
route('bathroom',10.3,4.5);
route('bunk room',10.3,7.5);
route('suite',6.5,7.3);
route('ensuite',7.9,7.3);
route('primary bed aisle',4.1,6.9);
route('primary slider',2.7,7.7);
route('deck',.8,6);
route('bay',1.4,2.3);
assert(height(10.3,2.5)>2);
assert(height(10.3,3.05)<.01);
assert(height(5.1,3.5)>.3);
route('bedside',1.1,3.15);
route('foot of bay bed',.2,1.4);
assert(height(6.5,7.3) > .13);
assert(height(3.8,9.2)>2);
function checkPath(points){
  for(let i=1;i<points.length;i++){
    const [a,b]=points[i-1], [c,d]=points[i];
    const steps=Math.ceil(Math.hypot(c-a,d-b)/(.5*cell));
    for(let j=0;j<=steps;j++){
      const x=a+(c-a)*j/steps, y=b+(d-b)*j/steps;
      assert(Math.abs(height(x,y))<.02,'blocked at '+x+', '+y);
    }
  }
}
// A trip around all four sides of the table, through the doorway and across the deck.
checkPath([[6.7,.8],[6.8,1.03],[7.5,1.03],[7.8,.8],[9.7,.8],[9.7,3.1],[6.85,3.1],[6.85,1.03],[6.7,.8]]);
checkPath([[6.85,3.1],[10.73,3.1]]);
checkPath([[2.65,4.9],[.8,4.9],[.8,7.7],[2.65,7.7]]);
ctx.walkRef=0;
for(let d=.1;d<2.6;d+=cell) assert(ctx.packRoomH(room,d,2.1)<.16,'entry blocked at '+d);

// Exercise the movement guard itself, including the discrete suite step at slow speeds.
const U=1/40;
Object.assign(ctx,{U, SOUTHP:{}, MATTER:{}, anyRoomAt:()=>room, onFreeway:()=>false,
  placeAtX:()=>true, groundAt:(x,y)=>ctx.packRoomH(room,x*U,y*U)});
vm.runInNewContext(section('function steepStop(', 'function walkStep('),ctx);
for(const fps of [30,60,120]){
  const stride=1.35/fps;
  const walk=(a,b,c,d,upper)=>{
    const count=Math.ceil(Math.hypot(c-a,d-b)/stride);
    const o={x:a/U,y:b/U,vx:0,vy:0};
    ctx.walkRef=upper?room.y2:0;
    for(let k=1;k<=count;k++){
      const {x,y}=o;
      o.x=(a+(c-a)*k/count)/U;
      o.y=(b+(d-b)*k/count)/U;
      ctx.steepStop(o,x,y);
      assert(Math.hypot(o.x-(a+(c-a)*k/count)/U,o.y-(b+(d-b)*k/count)/U)<1e-6,
        'blocked at '+[x*U,y*U]+' at '+fps+' fps');
      ctx.walkRef=ctx.groundAt(o.x,o.y);
    }
  };
  walk(2.62,.8,6.73,.8,false);
  walk(6.73,.8,2.62,.8,true);
  walk(6.5,5.48,6.5,7.3,true);
  walk(6.5,7.3,7.9,7.3,true);
  walk(6.85,3.1,10.73,3.1,true);
}
console.log('Verified room access, dining loop, deck sliders, stairs and suite step at 30, 60 and 120 fps');
