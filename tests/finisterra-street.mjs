// Follow the actual arrival path, including the street mesh, indexed sidewalks,
// building contacts, module props and the entrance to the walkable interior.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { runInNewContext } from 'node:vm';
import { build, step } from '../places/mv-home.js';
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
const ctx={P,pk,D,W3,THREE,EarthMotion,console,U:1/40,METERS:40,
  lerp:(a,b,k)=>a+(b-a)*k,clamp:(v,a,b)=>Math.max(a,Math.min(b,v)),
  prepPackRooms(){},packAt:()=>pk,packAtWorld:()=>pk,placeAtX:()=>P,
  SOUTHP:{},MATTER:{},onFreeway:()=>false,coastX:()=>0,walkRef:0,
  parked:[],coastCars:{cars:[]},solidPush(){},walkable:true
};
const run=src=>runInNewContext(src,ctx,{filename:'finisterra-test.js'});
run(part('function inPoly(')+part('const smooth =')+part('const placeLocal =')+
    part('function packE(')+part('function packMask(')+
    part('function packGround(','function addPackDynSolid(')+
    part('const wallCache =','function placeName(')+
    part('const roomXY =')+part('const roomDW =')+
    part('function packRoomAt(','function packRoomAtWorld(')+
    part('const MV_STAIR =','function anyRoomAt(')+
    part('const MV_HOME =','// Mission Viejo builder moved')+
    part('const ROADW_P =')+part('const roadW =')+
    part('function steepStop(','function walkStep(')+
    part('function shopGlass(','  const [s1, t1] = landST(o.x, o.y);')+'}\n'+
    'function groundAt(x,z){return placeWalkH(P,x*U,z*U)}\n'+
    'function anyRoomAt(x,z,inside){return packRoomAt(pk,...placeLocal(P,x*U,z*U),inside)}\n'+
    'function setup(){'+part('  pk.cells = new Map(); pk.blds = [];','/* ---------- Portable Walk-In')+
    'setup();\n'+part('  { const asph = [], stone = []','    const add = (arr, m, withUv = false)')+
    'pk.pavement=[asph,stone].map(list=>indexPavement(new Float32Array(list)));}\n'+
    'Object.assign(this,{roomXY,roomDW,MV_HOME,MV_STAIR,MV_DINE});');
const room=ctx.MV_HOME.room,root=new THREE.Group();
const api={...ctx,MVCamera,TAU:2*Math.PI,mulberry:()=>()=>.5,addSeat(){},
  std:color=>new THREE.MeshStandardMaterial({color}),
  canvasTex:()=>new THREE.Texture({getContext:()=>new Proxy({},{get:()=>()=>{}})}),
  placeTexture:()=>new THREE.Texture()};
build(pk,root,W3,api);
const front=room.actions.select(.85,room.door,1,ang);
assert.ok(room.homeGroup.entry.locked);
assert.match(front.label(),/Unlock/);
assert.equal(room.actions.select(.85,room.door,2,ang),null);
assert.equal(room.actions.select(1.9,room.door,1,ang),null);
assert.equal(room.actions.snapshot().size,0);
assert.ok(room.grid2.top.every(h=>h>3),'the locked upper floor cannot be entered');
const eye=room.homeGroup.localToWorld(new THREE.Vector3(.85,1.5,room.door));
const aim=new THREE.Ray(eye,front.point.clone().sub(eye).normalize());
assert.equal(room.actions.select(.85,room.door,1,ang,aim),front,'the door can be tapped');
const {verifyDoor}=await import('../js/front-door.js?v=1');
assert.equal(await verifyDoor('deliberately-invalid'),false);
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
assert.ok(canTeleport(point(0)) && canTeleport(fromRoom(-8.55,-.75)),'teleport on arrival and in the red frame');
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
