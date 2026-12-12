// Exercise the actual mesh transforms and camera solver without a WebGL context.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const THREE = require('../wild-walk/three.js');
require('../js/mv-camera.js');
const {build, trace, solve} = MVCamera;
const eye = 1.65;

function wall(group, x,y,z, w,h,d){
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(w,h,d));
  mesh.position.set(x,y,z);
  group.add(mesh);
  return mesh;
}

// A narrow jamb must occlude the boom even if both endpoints clear it.
const fixture = new THREE.Group();
wall(fixture,-1,1.3,0,.08,2.6,4);
const flat = build(THREE,fixture);
const hit = trace(flat,0,eye,0,-2,0,0,.1);
assert.ok(hit>.41 && hit<.45, 'camera passes through thin partition');
assert.equal(trace(flat,0,eye,0,0,0,2,.1),1);
assert.equal(trace(flat,0,eye,0,2,0,0,.1),1);

// The house is offset from the origin and rotated relative to the world.
fixture.rotation.y=.73;
fixture.position.set(12450,17,-4350);
const rotated = build(THREE,fixture);
const f = new THREE.Vector3(-2,0,0).applyQuaternion(fixture.quaternion);
const rotatedHit = trace(rotated,12450,17+eye,-4350,f.x,0,f.z,.1);
assert.ok(Math.abs(rotatedHit-hit)<.001, 'transformed room changes arm clearance');

// Corner of a passage, with an open doorway and a low ceiling.
const hall = new THREE.Group();
wall(hall,-.33,1.3,0,.10,2.6,3);
wall(hall,0,1.3,-.42,4,2.6,.10);
wall(hall,0,2.55,0,5,.10,5);
const corner = build(THREE,hall);
function check(state,x,y,z,yaw){
  for(const key of ['x','y','z','tx','ty','tz','range']) assert.ok(Number.isFinite(state[key]), 'bad '+key);
  const ahead=(state.tx-state.x)*Math.cos(yaw)+(state.tz-state.z)*Math.sin(yaw);
  assert.ok(ahead>0,'orbit reversed the view');
  if (Math.hypot(state.x-x,state.y-y,state.z-z)<.5) assert.ok(state.eyeView,'model blocks close view');
}

// One brief gap in a tight corridor should not flash the avatar.
const steady={};
solve(steady,corner,0,eye,0,0,.14,1,1/60,true);
for(let i=0;i<60;i++){
  solve(steady,i%5 ? [] : corner,0,eye,0,0,.14,1,1/60,false);
  assert.ok(steady.eyeView,'fleeting gap toggled the player model');
}

const recoveries=[];
for (const fps of [30,60,120]){
  const dt=1/fps, s={};
  solve(s,[],0,eye,0,0,.14,1,dt,true);
  const free=s.range;
  assert.ok(!s.eyeView && free>1,'open room should have a third-person view');
  solve(s,corner,0,eye,0,0,.14,1,dt,false);
  check(s,0,eye,0,0);
  assert.ok(s.eyeView && s.x>-.26,'wall behind the player must pull in immediately');
  for(let i=0;i<fps;i++) solve(s,corner,0,eye,0,0,.14,1,dt,false);
  assert.ok(s.range<.01,'tight view did not settle at the eye');
  let prev=s.range;
  for(let i=1;i<=2*fps;i++){
    solve(s,[],0,eye,0,0,.14,1,dt,false);
    assert.ok(s.range>=prev-1e-5,'camera bounces while recovering');
    if(i===1) assert.ok(s.range<free-.05,'camera snapped back out');
    if(i===fps/2) recoveries.push(s.range);
    prev=s.range;
  }
  assert.ok(!s.eyeView && Math.abs(s.range-free)<.05,'camera stuck at eye level');
  for(let i=0;i<=2*fps;i++){
    const yaw=i*Math.PI/fps;
    solve(s,corner,0,eye,0,yaw,.85*Math.sin(yaw),1.5,dt,false);
    check(s,0,eye,0,yaw);
    assert.ok(s.x>-.28 && s.z>-.37 && s.y<2.5,'camera crossed wall or ceiling during orbit');
  }
}
assert.ok(Math.max(...recoveries)-Math.min(...recoveries)<.15,'recovery speed depends on frame rate');

// Also exercise actual house meshes with the player in each of the tight spaces.
function house(){
  const read = file=>fs.readFileSync(path.join(__dirname,'..',file),'utf8');
  const room={W:10,D:17.1,floor:0,y2:2.63,mv2Story:true,nx:1,ny:0,ux:0,uy:-1,ox:0,oy:0};
  const ctx={window:{},room,THREE,MVCamera};
  vm.runInNewContext(
    read('places/mv.js').replace('export function build','function build')+`
    build({},new THREE.Group(),(x,y,z)=>[x,z,-y],{
      MVCamera,THREE,std:color=>new THREE.MeshStandardMaterial({color}),canvasTex:()=>new THREE.Texture(),
      placeTexture:()=>new THREE.Texture(),packMask:()=>0,packGround:()=>0,packE:()=>0,inPoly:()=>false,
      lerp:(a,b,k)=>a+(b-a)*k,mulberry:()=>()=>.5,TAU:2*Math.PI,addSeat:()=>{},
      MV_HOME:{room}
    });`,ctx);
  assert.ok(room.cameraBounds?.length, 'house did not register camera geometry');
  return room.cameraBounds;
}
const boxes=house();
// The closed door stops the camera. Circling on the porch should still
// leave a useful view of the handle.
assert.ok(MVCamera.trace(boxes,.45,1.3,2.15,2,0,0,0)<.7);
const approach=solve({},boxes,1.495,eye,2.15,0,.14,1,1/60,true,0,1);
assert.ok(approach.x<.75 && approach.eyeView,'camera should frame the door without the avatar covering it');
for(const x of [.16,.8,1.38]) {
  const s={};
  for(let i=0;i<120;i++){
    solve(s,boxes,x,eye,2.15,i*Math.PI/60,.14,1,1/60,i===0);
    check(s,x,eye,2.15,i*Math.PI/60);
    assert.ok(s.x<1.66,'camera pushed through the locked door');
  }
}
console.log('Verified the closed door, camera clearance and orbits at 30, 60 and 120 fps');
