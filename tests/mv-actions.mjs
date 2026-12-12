// Build the real house, including all fixtures, with the same handedness as
// the game. Only the renderer, sound, inventory and UI are stubbed out.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createRequire} from 'node:module';
import {runInNewContext} from 'node:vm';
import {build,step} from '../places/mv-home.js';

const require=createRequire(import.meta.url);
const THREE=require('../wild-walk/three.js');
require('../js/mv-camera.js');
globalThis.window={};
const html=readFileSync(new URL('../index.html',import.meta.url),'utf8');
const constants=runInNewContext(html.slice(html.indexOf('const MV_STAIR ='),html.indexOf('function packRoomH('))+'\n({MV_STAIR,MV_DINE})');
const theta=.624, c=Math.cos(theta), s=Math.sin(theta);
const room={W:10,D:17.1,floor:7.8,y2:2.63,mv2Story:true,nx:c,ny:-s,ux:-s,uy:-c,ox:35,oy:-26};
const player={placeId:'mv',mode:'ocean',paused:false};
const items=[],tones=[];
let book,full=false;
const api={
  THREE,MVCamera:globalThis.MVCamera,player,MV_HOME:{room},...constants,
  std:color=>new THREE.MeshStandardMaterial({color}),
  canvasTex:()=>new THREE.Texture({getContext:()=>new Proxy({},{get:()=>()=>{}})}),
  placeTexture:()=>new THREE.Texture(),packMask:()=>0,packGround:()=>0,packE:()=>0,inPoly:()=>false,
  lerp:(a,b,k)=>a+(b-a)*k,mulberry:()=>()=>.5,TAU:2*Math.PI,addSeat:()=>{},
  homeFood:item=>full ? false : items.push(item),homeRead:id=>book=id,sfx:f=>tones.push(f),banner:()=>{}
};
const world=(x,y,h)=>[90000+x,h,-y];
build({},new THREE.Group(),world,api);
const {select}=room.actions;
// Both leaves must clear the player, even on a fast approach or after
// an interior update puts the player in the middle of the opening.
{
  const gate=room.homeGroup.getObjectByName('stair-gate');
  const door=room.homeGroup.getObjectByName('foyer-garage-door');
  const {tick}=room.actions;
  for(const fps of [30,60,120]){
    const dt=1/fps;
    const reset=()=>{
      for(let i=0;i<2*fps;i++) tick(dt,3,.75,1);
      assert.equal(gate.rotation.y,0);
      assert.equal(door.rotation.y,Math.PI/2);
    };
    for(const speed of [1.35,5]) for(const sign of [1,-1]){
      reset();
      for(let i=0;i<=Math.ceil(4*fps/speed);i++){
        const offset=sign*(i*dt*speed-2);
        tick(dt,gate.parent.position.x+offset,.75,offset<-.9?1:2);
        if(Math.abs(offset)<.45) assert.equal(gate.rotation.y,-Math.PI/2);
      }
      reset();
      for(let i=0;i<=Math.ceil(4*fps/speed);i++){
        const offset=sign*(i*dt*speed-2);
        tick(dt,2.45,room.homeGroup.userData.garageEntry.w+offset,1);
        if(Math.abs(offset)<.45) assert.equal(door.rotation.y,0);
      }
    }
    reset();
    tick(dt,gate.parent.position.x,.75,2);
    tick(dt,7.8,2.8,2);
    assert.equal(gate.rotation.y,-Math.PI/2);
    reset();
  }
  // An off-centre eye should see the opposite corner at the exact edge
  // of the mirror. Check both orientations and the main pass afterwards.
  const scene=new THREE.Scene(),eye=new THREE.PerspectiveCamera(),main={};
  room.homeGroup.updateWorldMatrix(true,true);
  for(const [name,d,w,level] of [['entry-mirror',2.53,1.65,1],['dining-mirror',8.72,1.75,2]]){
    const pane=room.homeGroup.getObjectByName(name);
    eye.position.copy(pane.localToWorld(new THREE.Vector3(.18,.29,1.4)));
    eye.updateMatrixWorld();
    let target=main,view;
    const renderer={shadowMap:{autoUpdate:true},getRenderTarget:()=>target,
      setRenderTarget:t=>target=t,clear(){},render(s,camera){view=camera;}};
    tick(.016,d,w,3-level);
    pane.onBeforeRender(renderer,scene,eye);
    assert.equal(view,undefined);
    tick(.016,d,w,level);
    pane.onBeforeRender(renderer,scene,eye);
    assert.equal(target,main);
    assert.ok(pane.visible && renderer.shadowMap.autoUpdate && scene.matrixWorldAutoUpdate);
    assert.equal(pane.material.map.repeat.x,-1);
    view.updateMatrixWorld();
    assert.ok(pane.worldToLocal(view.position.clone()).distanceTo(new THREE.Vector3(.18,.29,-1.4))<1e-6);
    const {width,height}=pane.geometry.parameters;
    const corner=pane.localToWorld(new THREE.Vector3(width/2,height/2,0)).project(view);
    assert.ok(Math.abs(corner.x+1)<1e-6 && Math.abs(corner.y-1)<1e-6);
  }
  console.log('Verified gate and garage clearance in both directions, mirror projection and renderer restoration');
}
const spots={
  coffee:[11.52,1.85,-1.57],pancakes:[12.64,1.88,-1.57],'kitchen-tap':[12.70,2.16,.14],
  guitar:[3.04,5.1,2.24],piano:[4.37,5.14,1.13],story:[6.11,4.12,.17],
  'light-kitchen':[9.74,3.03,-.87],'light-foyer':[2.75,3.09,1.24,1],
  office:[5.18,4.3,0,1],'suite-tap':[7.83,7.39,-1.56],'hall-tap':[10.26,4.47,-.12],
  'light-garage':[3.03,5.05,-1.57,1],'light-living':[5.91,5.4,1.93],'light-suite':[6.45,6.66,Math.PI]
};
function approach(id){
  const [d,w,yaw,level=2]=spots[id];
  player.x=room.ox+d*c-w*s;
  player.y=room.oy-d*s-w*c;
  player.h=room.floor+(level===2 ? room.y2 : 0);
  const g=level===1 ? room.grid : room.grid2;
  const clearance=g.top[Math.floor((d+g.off)/g.cell)*g.m+Math.floor(w/g.cell)];
  const a=select(d,w,level,theta+yaw);
  assert.ok(clearance<=.2,'walkable approach to '+id);
  assert.equal(a?.id,id,'HUD action at '+id);
  const eye=new THREE.Vector3(...world(player.x,player.y,player.h+1.65));
  const ray=new THREE.Ray(eye,a.point.clone().sub(eye).normalize());
  assert.equal(select(d,w,level,theta+yaw,ray)?.id,id,'direct tap on '+id);
  assert.notEqual(select(d,w,3-level,theta+yaw,ray)?.id,id);
  return a;
}
for(const id of Object.keys(spots)) approach(id);
const wait=seconds=>{for(let i=0;i<Math.ceil(seconds*60);i++) step(1/60,api);};
// Even explicit taps cannot cross a wall or the floor. The two switches in
// the garage doorway are less than 20 cm apart, on opposite sides.
for(const [target,d,w,level] of [
  ['light-garage',3.08,3.41,1],['light-foyer',3.01,4.43,1],
  ['light-kitchen',10.80,2.42,2],['piano',4.74,6.65,2],['story',7.51,4.20,2],
  ['light-suite',5.11,6.62,2],['coffee',11.5,2.88,2]
]){
  const a=approach(target);
  const eye=new THREE.Vector3(...world(room.ox+d*c-w*s,room.oy-d*s-w*c,player.h+1.65));
  const ray=new THREE.Ray(eye,a.point.clone().sub(eye).normalize());
  assert.notEqual(select(d,w,level,theta+Math.atan2(a.w-w,a.d-d),ray)?.id,target,'blocked tap on '+target);
}
assert.equal(select(12,1.64,2,theta-2.1).id,'coffee');
assert.equal(select(12,1.64,2,theta-1.01).id,'pancakes');
const switches=Object.keys(spots).filter(id=>id.startsWith('light-')).map(approach);
const lamps=room.homeGroup.children.filter(o=>o.isPointLight);
const powers=lamps.map(l=>l.intensity);
const changed=new Set();
for(const sw of switches){
  assert.match(sw.label(),/off$/);
  sw.go();
  const off=lamps.filter((l,i)=>l.intensity!==powers[i]);
  assert.equal(off.length,1);
  changed.add(off[0]);
  assert.match(sw.label(),/on$/);
  sw.go();
  assert.deepEqual(lamps.map(l=>l.intensity),powers);
}
assert.equal(changed.size,5);
for(const target of ['coffee','pancakes','kitchen-tap']){
  const station=approach(target);
  const prompt=station.label();
  station.go();
  if(target==='pancakes'){
    wait(1.7); assert.match(station.label(),/Flip pancake/);
    station.go(); assert.match(station.label(),/Flipping/);
  }
  wait(2.5);
  assert.match(station.label(),/Take /);
  full=true; station.go(); full=false;
  assert.match(station.label(),/Take /,'preserve item when the bag is full');
  station.go();
  assert.equal(station.label(),prompt);
}
assert.deepEqual(items.map(it=>it.act),['drink','eat','drink']);
for(const name of ['suite-tap','hall-tap']){
  const tap=approach(name);
  tap.go(); wait(.2); assert.match(tap.label(),/off/);
  tap.go(); assert.match(tap.label(),/on/);
  tap.go(); wait(8.1); assert.match(tap.label(),/on/);
  tap.go(); approach('piano'); wait(.1); assert.match(tap.label(),/on/);
  approach(name); tap.go(); player.placeId='sf'; wait(.1); player.placeId='mv';
  assert.match(tap.label(),/on/);
}
for(const name of ['piano','guitar']){
  const inst=approach(name);
  for(const chord of ['Cmaj7','Am7','Fmaj7','G6','Cmaj7']){
    assert.ok(inst.label().endsWith(chord));
    const n=tones.length; inst.go();
    assert.ok(tones.length>=n+4);
    const count=tones.length; inst.go();
    assert.equal(tones.length,count);
    wait(.19);
  }
}
approach('story').go();
assert.equal(book,'goodnight');
const office=approach('office');
office.go(); office.go(); assert.match(office.label(),/early/);
office.go(); wait(3.6); assert.match(office.label(),/Tap now/);
office.go(); assert.match(office.label(),/ms · Replay/);
approach('coffee'); wait(.1); assert.match(office.label(),/Play Reflex/);
console.log('Verified all 14 house actions, direct taps, reach, floor and wall occlusion, timing and inventory');

// Stage a second copy while the first is still playable. Make another input
// partway through staging and transfer the state only on the actual swap.
const update=await import('../places/mv-home.js?world=test-2');
const draft={...room,homeGroup:null,grid:null,grid2:null,actions:null};
const staged={...api,liveStage:true,MV_HOME:{room:draft}};
const lamp=approach('light-kitchen');
lamp.go();
approach('coffee').go(); wait(.45);
let slices=0;
for (const _ of update.build({},new THREE.Group(),world,staged)){
  slices++;
  if (slices===7){approach('pancakes').go();approach('coffee');}
  wait(.01);
}
assert.ok(slices>=24);
assert.notEqual(draft.homeGroup,room.homeGroup);
assert.equal(window.__MVrg,room.homeGroup);
draft.actions=update.installActions(draft,staged);
draft.actions.restore(room.actions.snapshot());
const after=id=>{
  const [d,w,yaw,level=2]=spots[id];
  return draft.actions.select(d,w,level,theta+yaw);
};
assert.equal(after('light-kitchen').label(),lamp.label());
assert.match(after('coffee').label(),/Brewing/);
assert.match(after('pancakes').label(),/Cooking/);
for(let i=0;i<90;i++)update.step(1/60,staged);
assert.match(after('coffee').label(),/Take coffee/);
assert.match(after('pancakes').label(),/Flip pancake/);
console.log('Verified in-progress coffee, pancake and light state across a staged house update');
