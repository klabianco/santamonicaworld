// Follow the actual arrival path, including the street mesh, indexed sidewalks,
// building contacts, module props and the entrance to the walkable interior.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { runInNewContext } from 'node:vm';
import { footprintBounds, indexFootprint, registerRoom } from '../js/footprints.js';
import { syncGarageWall } from '../js/garage-door.js';
import * as floors from '../js/floors.js';
import { build, step, resumePoint } from '../places/mv-home.js';
const require=createRequire(import.meta.url);
const THREE=require('../wild-walk/three.js');
require('../js/earth-motion.js');
require('../js/mv-camera.js');
globalThis.window={};
const read=file=>readFileSync(new URL('../'+file,import.meta.url),'utf8');
const html=read('index.html');
const part=(a,b='\n')=>{
  const start=html.indexOf(a),end=html.indexOf(b,start);
  assert.ok(start>=0 && end>start,a);
  return html.slice(start,end)+'\n';
};
const P={id:'mv',style:'mv',X:120008.025,Z:0},D=JSON.parse(read('places/mv.json'));
const placement=runInNewContext(part('const roomXY =')+part('function finisterraPlacement()', 'const PLACES =')+'finisterraPlacement()');
const pk={id:'finisterra',place:P,data:D,roomCells:new Map(),rooms:[],...placement};
const {ang}=pk;
D.E.h=Float32Array.from(D.E.h);
const W3=(x,y,h)=>[P.X+x,h,P.Z-y];
const ctx={...floors,footprintBounds,indexFootprint,registerRoom,window,P,pk,D,W3,THREE,EarthMotion,console,U:1/40,METERS:40,
  lerp:(a,b,k)=>a+(b-a)*k,clamp:(v,a,b)=>Math.max(a,Math.min(b,v)),
  prepPackRooms(){},packAt:()=>pk,packAtWorld:()=>pk,placeAtX:()=>P,
  SOUTHP:{},MATTER:{},looseSeats:{at:()=>null},onFreeway:()=>false,coastX:()=>0,walkRef:0,
  parked:[],coastCars:{cars:[]},solidPush(){},walkable:true
};
const run=src=>runInNewContext(src,ctx,{filename:'finisterra-test.js'});
run(part('function inPoly(')+part('const smooth =')+part('const placeLocal =')+
    part('function packE(')+part('function packMask(')+
    part('function packGround(','const wallCache =')+
    part('const wallCache =','function placeName(')+
    part('const roomXY =')+part('const roomDW =')+
    part('function packRoomAt(','function packRoomAtWorld(')+
    part('const mvPlans =','function anyRoomAt(')+
    part('const MV_HOME =','// Mission Viejo builder moved')+
    part('const ROADW_P =')+part('const roadW =')+
    part('function steepStop(','function walkStep(')+
    part('function shopGlass(','  const [s1, t1] = landST(o.x, o.y);')+'}\n'+
    'function groundAt(x,z){return placeWalkH(P,x*U,z*U)}\n'+
    'function anyRoomAt(x,z,inside){return packRoomAt(pk,...placeLocal(P,x*U,z*U),inside)}\n'+
    'function setup(){'+part('  pk.cells = new Map(); pk.blds = [];','/* ---------- Portable Walk-In')+
    'setup();\n'+part('  { const asph = [], stone = []','    const add = (arr, m, withUv = false)')+
    'pk.pavement=[asph,stone].map(list=>indexPavement(new Float32Array(list)));}\n'+
    'Object.assign(this,{roomXY,roomDW,MV_HOME});');
const room=ctx.MV_HOME.room,root=new THREE.Group();
const api={...ctx,MVCamera,TAU:2*Math.PI,mulberry:()=>()=>.5,addSeat(){},
  std:color=>new THREE.MeshStandardMaterial({color}),
  canvasTex:()=>new THREE.Texture({getContext:()=>new Proxy({},{get:()=>()=>{}})}),
  placeTexture:()=>new THREE.Texture()};
build(pk,root,W3,api);
// A material shared with a tinted landing used to paint the sloping
// approach black when that mesh had no per-vertex colours.
root.traverse(o=>{
  if(o.isMesh && o.material.vertexColors && !o.isInstancedMesh)
    assert.equal(o.geometry.attributes.color?.count,o.geometry.attributes.position.count);
});
ctx.autoSolidPackProps(pk,root);
for (const dx of [-.52,.52]) for (const dy of [-.52,.52])
  EarthMotion.addPackSolid(pk,pk.booth[0]+pk.boothOffset[0]+dx,pk.booth[1]+pk.boothOffset[1]+dy,.05,room.floor-1,room.floor+3);
step(0,api);
const local=(x,z)=>[x/40-P.X,P.Z-z/40];
const dw=(x,z)=>ctx.roomDW(room,...local(x,z));
const start={x:(P.X+pk.booth[0])*40,y:(P.Z-pk.booth[1])*40};
const point=(s,a=ang)=>[start.x+40*s*Math.cos(a),start.y+40*s*Math.sin(a)];
function walk([x,y],heading,fps,run,metres){
  const speed=EarthMotion.footSpeed(run);
  const o={x,y,gh:ctx.groundAt(x,y),vx:0,vy:0};
  const steps=Math.ceil((metres/speed+.45)*fps);
  for(let i=0;i<steps;i++){
    const {x,y}=o;
    ctx.walkRef=o.gh;
    EarthMotion.onFoot(o,Math.cos(heading),Math.sin(heading),speed,1/fps,40);
    ctx.moveOnLand(o,1/fps);
    ctx.shopGlass(o,x,y);
    o.gh=ctx.groundAt(o.x,o.y);
  }
  return dw(o.x,o.y);
}
function fromRoom(d,w){
  const [x,y]=ctx.roomXY(room,d,w);
  return [(P.X+x)*40,(P.Z-y)*40];
}
// Count from the fixed mapped end, independent of the room's moving origin.
const [A,B]=D.b[275].p.slice(2,4);
const bearing=Math.atan2(B[1]-A[1],B[0]-A[0]);
function distanceFromGateEnd(w){
  const [x,y]=ctx.roomXY(room,0,w);
  return 4.5+(x-A[0])*Math.cos(bearing)+(y-A[1])*Math.sin(bearing);
}
for(const [w,expected] of [[room.rowMax,0],[room.W,10],[0,20],[room.rowMin,60]])
  assert.ok(Math.abs(distanceFromGateEnd(w)-expected)<.01,'six homes, 27826 second from the gate');
const [d0,w0]=dw(...point(0));
assert.ok(d0 < -4 && d0 > -8 && Math.abs(w0-room.door)<.02,'arrive on the street facing the door');
run(part('const landST =')+part('const landXY =')+
    'const [s,t]=landST((P.X+pk.booth[0])/U,(P.Z-pk.booth[1])/U), PHONE_BOOTHS=[{s,t,pack:pk}];\n'+
    part('const boothAt =','\n};')+'\n}; this.boothAt=boothAt;');
const canTeleport=([x,y])=>ctx.boothAt({x,y,gh:ctx.groundAt(x,y)})?.pack===pk;
assert.ok(canTeleport(point(0)) && canTeleport(fromRoom(-12.6,-21)),'teleport on arrival and in the red frame');
assert.ok(!canTeleport(fromRoom(1,room.door)),'no teleport prompt in the porch');
for(const fps of [30,60,120]) for(const run of [false,true]){
  const label=(run?'run':'walk')+' at '+fps+' fps';
  // Direct arrival, teleport offset and resuming on the apron.
  for(const start of [-1.2,0,.58,-2.4-d0]){
    const [d,w]=walk(point(start),ang,fps,run,3-d0-start);
    assert.ok(d>1.28 && d<1.56 && w>1.7 && w<2.61,label+' should stop at the locked door, stopped at '+[d,w]);
    assert.equal(room.actions.select(d,w,1,ang)?.id,'front-door');
  }
  const [back]=walk(fromRoom(1,2.15),ang+Math.PI,fps,run,12);
  assert.ok(back< -8 && back> -10.1,label+' return to the opposite hedge, stopped at '+back);
  // The fourth unit is now a closed home. Its former arrival path across
  // the far curb must remain passable without leaving a phantom door.
  const [former]=walk(fromRoom(-11.85,-20+room.door),ang,fps,run,16);
  assert.ok(former>0 && former<1.6,label+' former entry, stopped at '+former);
  const [garage]=walk(fromRoom(-4.5,6.9),ang,fps,run,7);
  assert.ok(garage<0,label+' should stop at the closed garage');
  const [hedge]=walk(fromRoom(-6,6),ang+Math.PI,fps,run,7);
  assert.ok(hedge> -10.1,label+' should stop at the hedge');
}
console.log('Verified Finisterra second unit, teleport, curb recovery, front door, return, garage and hedge at 30/60/120 fps');

// The roof extends in front of the enclosed grid. Exercise both a cold
// restore and the recovery used by existing tabs with the old highest-floor lookup.
ctx.walkRef=1e9;
const oldRoof=ctx.groundAt(...fromRoom(-1.15,room.door));
assert.ok(oldRoof>room.floor+6);
pk.mod={resumePoint};
ctx.camHead=0;
run(part('function restoreFooting(o)', 'function startOcean('));
for(const [d,w,h] of [[2,7,0],[9,4,room.y2],[-1.15,room.door,7.3],[-.87,7,7.3]]){
  const [x,y]=fromRoom(d,w),o={x,y,gh:room.floor+h,onLand:true,tapGoal:{x,y}};
  ctx.walkRef=1e9;
  assert.equal(ctx.restoreFooting(o),true);
  const [depth,width]=dw(o.x,o.y);
  assert.ok(depth< -2.4 && Math.abs(width-room.door)<.01);
  assert.ok(Math.abs(o.gh-room.floor)<.6);
  assert.equal(o.tapGoal,null);
  ctx.walkRef=1e9;
  assert.ok(Math.abs(ctx.groundAt(o.x,o.y)-room.floor)<.6,'safe even with highest-floor lookup');
  assert.equal(ctx.restoreFooting(o),false,'no recovery loop');
  assert.ok(walk([o.x,o.y],ang,60,false,5)[0]>1.28,'walk from recovery to front door');
}
for(const [d,w] of [[1.1,room.door],[-1.15,room.door],[-1,7],[-6,7]]){
  assert.equal(resumePoint(room,...ctx.roomXY(room,d,w),room.floor),null);
}
console.log('Verified garage, upstairs and rooftop saves return to street level');

// Exercise a disposable floor for an open visit. No fixture or key is
// needed to test the public geometry, collision grids and dynamic solids.
const entry=room.homeGroup.entry, garage=entry.garage;
assert.ok(garage && !garage.passable);
assert.equal(garage.toggle(-2,7),false);
entry.locked=false;
assert.equal(resumePoint(room,...ctx.roomXY(room,2,7),room.floor),null);
[room.grid]=entry.floors();
garage.bind(room.grid);
function ride(d,w,heading,fps){
  const [x,y]=fromRoom(d,w);
  const rider={x,y,gh:ctx.groundAt(x,y),bike:{},vx:270*Math.cos(heading),vy:270*Math.sin(heading)};
  for(let i=0;i<fps;i++){
    const {x,y}=rider;
    ctx.walkRef=rider.gh;
    ctx.moveOnLand(rider,1/fps);
    ctx.shopGlass(rider,x,y);
    rider.gh=ctx.groundAt(rider.x,rider.y);
  }
  return dw(rider.x,rider.y);
}
for(const fps of [30,60,120]){
  const out=ang+Math.PI;
  assert.ok(ride(2.5,7,out,fps)[0]>.4,'closed panel stops wheels inside');
  garage.toggle(2.5,7);
  garage.tick(1,2.5,7);
  assert.ok(ride(-4.25,7,ang,fps)[0]<0,'lifting door still blocks the street');
  garage.tick(2,2.5,7);
  assert.ok(garage.passable);
  if(fps===30){
    // A tab can load a replacement house while the old street is still
    // indexed. Reproduce the invisible wall before applying its migration.
    EarthMotion.wall(pk,...ctx.roomXY(room,.1,4),...ctx.roomXY(room,.1,10),room.floor-.25,room.floor+2.45);
    assert.ok(walk(fromRoom(2,7),out,fps,false,6)[0]>.4);
    syncGarageWall(room);
  }
  for(const w of [5.3,7,8.7]){
    for(const running of [false,true]){
      const [exit]=walk(fromRoom(2.5,w),out,fps,running,7);
      assert.ok(exit< -4,'walk out at '+fps+' fps, stopped at '+[exit,w]);
    }
    const [a,b]=ride(2.5,w,out,fps),[c,e]=ride(-4.25,w,ang,fps);
    assert.ok(a< -4.2 && Math.abs(b-w)<.01,'ride out at '+fps+' fps, stopped at '+[a,b]);
    assert.ok(c>2.45 && Math.abs(e-w)<.01,'return at '+fps+' fps, stopped at '+[c,e]);
  }
  assert.ok(walk(fromRoom(-3,7),ang,fps,false,4.7)[0]>1.6,'walk into open garage');
  assert.ok(ride(-4.25,13,ang,fps)[0]<0,'adjacent garage stays closed');
  garage.toggle(-4,7);
  garage.tick(3,-4,7);
  assert.ok(ride(-4.25,7,ang,fps)[0]<0,'lowered door blocks access again');
}
garage.reset();
entry.locked=true;
Object.assign(room,entry.closed);
assert.equal(garage.passable,false);
assert.ok(ride(-4.25,7,ang,30)[0]<0,'relocked garage stays closed');
console.log('Verified riding out, returning and closing the garage at 30/60/120 fps');
