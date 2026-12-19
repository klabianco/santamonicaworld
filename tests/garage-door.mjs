import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {createGarageDoor} from '../js/garage-door.js';
const require=createRequire(import.meta.url);
const THREE=require('../wild-walk/three.js');
require('../js/mv-camera.js');
const root=new THREE.Group();
root.rotation.y=-.6;
root.position.set(120050,24,-150);
const material=new THREE.MeshStandardMaterial();
const grid={off:1,cell:.05,m:200,n:110,top:new Float32Array(22000)};
const crossing=23*grid.m+140;
grid.top[crossing]=.012;
const baseline=grid.top.slice();
let locked=true;
const door=createGarageDoor(THREE,root,{d:.153,w:7,width:4.916,height:2.13,
  camera:MVCamera,material,rideDepth:5.1,locked:()=>locked});
const panels=root.getObjectByName('garage-door').children;
const boxes=door.bounds.slice();
const ray=()=>{
  const from=root.localToWorld(new THREE.Vector3(-2,1.65,7));
  const delta=root.localToWorld(new THREE.Vector3(2,1.65,7)).sub(from);
  return MVCamera.trace(boxes,...from.toArray(),...delta.toArray());
};
assert.equal(door.canRide(1,7),false);
assert.equal(door.canRide(-1,7),true);
assert.equal(door.bind(grid),false);
assert.equal(door.toggle(2,7),false);
assert.equal(door.passable,false);
assert.ok(ray()<.6);
locked=false;
assert.equal(door.bind(grid),true);
assert.equal(door.canRide(.16,7),false);
assert.equal(door.canRide(1,7),true);
assert.equal(door.canRide(1,4),false);
assert.equal(door.canRide(6,7),false);
const backing=new THREE.Mesh(new THREE.PlaneGeometry(4.88,2.13));
root.add(backing);
const fitting=(x,y,w,h)=>{
  const mesh=new THREE.Mesh(new THREE.BoxGeometry(w,h,.04));
  mesh.position.set(x,y,7);
  root.add(mesh);
  return mesh;
};
const release=fitting(.5,1.72,.07,.075);
const cable=fitting(.5,2.02,.02,.55);
const trolley=fitting(.52,2.32,.12,.08);
const linkage=fitting(.42,2.17,.2,.32);
const survey=MVCamera.build(THREE,root),before=survey.length;
door.interior(backing,survey);
assert.equal(survey.length,before-2);
assert.equal(backing.visible,false);
assert.ok(panels.every(m=>m.material[1]===backing.material));
assert.ok(grid.top[crossing]>2);
assert.equal(door.toggle(2,7),true);
for(let i=0;i<165;i++){
  door.tick(1/60,2,7);
  // Hinges must stay joined, including during the turn onto the rails.
  for(let j=1;j<panels.length;j++){
    const a=panels[j-1].localToWorld(new THREE.Vector3(0,2.13/8,0));
    const b=panels[j].localToWorld(new THREE.Vector3(0,-2.13/8,0));
    assert.ok(a.distanceTo(b)<.0001);
  }
}
assert.equal(door.passable,true);
assert.equal(door.canRide(.16,7),true);
assert.equal(ray(),1);
const handle=root.getObjectByName('garage-release-handle');
const cord=root.getObjectByName('garage-release-cord');
const carriage=root.getObjectByName('garage-trolley');
assert.ok([release,cable,trolley,linkage].every(o=>!o.visible),'legacy opener hidden');
assert.ok(handle.position.y>2.1 && cord.scale.y<.25);
assert.ok(carriage.position.x>2.5 && Math.abs(handle.position.x-carriage.position.x)<.1);
assert.deepEqual(grid.top,baseline);
assert.ok(panels.every(m=>m.position.y>2.2 && m.position.y<2.42));
assert.equal(door.toggle(.15,7),false,'cannot close onto a rider');
assert.equal(door.toggle(2,7),true);
door.tick(.1,.15,7);
assert.equal(door.passable,true,'entry immediately after pressing close');
door.toggle(-2,7);
door.tick(.5,-2,7);
const half=door.snapshot();
door.tick(3,-2,7);
assert.equal(door.progress,0);
assert.ok(handle.position.y<1.75 && cord.scale.y>.5 && carriage.position.x<.8);
door.restore(half);
assert.deepEqual(door.snapshot(),half);
door.tick(.1,.2,7);
assert.ok(door.progress>half.progress && door.open,'reverse when obstructed');
door.tick(3,.2,7);
locked=true;
door.tick(.1,3,7);
assert.equal(door.progress,0);
assert.equal(release.position.y,1.72);
assert.equal(cable.scale.y,1);
assert.equal(door.passable,false);
assert.ok([release,cable,trolley,linkage].every(o=>o.visible),'original fittings restored');
assert.equal(root.getObjectByName('garage-opener-rig'),undefined);
assert.ok(panels.every(m=>m.material===material));
assert.deepEqual(grid.top,baseline);
assert.ok(ray()<.6);
console.log('Verified panel hinges, visit isolation, camera clearance and obstruction reversal');

// A furnished floor can still have a static, painted panel. Clear only
// that strip when the actual panel lifts. Never clear nearby furniture.
locked=false;
grid.top.fill(2.13,23*grid.m+91,23*grid.m+189);
grid.top[24*grid.m+140]=2.13;
door.bind(grid);
door.toggle(2,7);
door.tick(3,2,7);
assert.equal(grid.top[crossing],0);
assert.ok(grid.top[24*grid.m+140]>2);
assert.ok(grid.top[23*grid.m+91]>2);
door.toggle(2,7);
assert.ok(grid.top[crossing]>2);
