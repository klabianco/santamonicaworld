// Build the real house, including all fixtures, with the same handedness as
// the game. Only the renderer, sound, inventory and UI are stubbed out.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createRequire} from 'node:module';
import {runInNewContext} from 'node:vm';
import {installFixtures,step} from '../places/mv-home.js';
import {build} from '../places/mv.js';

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
room.actions=installFixtures(room,api);
const {select}=room.actions;
// Read visible faces from the meshes. This catches a drift in the wall or
// object itself even if the corresponding collision map still passes.
{
  const get=name=>room.homeGroup.getObjectByName(name);
  const face=(name,axis,side)=>{
    const mesh=get(name);
    mesh.geometry.computeBoundingBox();
    return mesh.position[axis]+mesh.geometry.boundingBox[side][axis];
  };
  const inches=(span,want,label)=>assert.ok(Math.abs(span/.0254-want)<.001,label+' measured '+span/.0254);
  inches(get('front-door').children[0].geometry.parameters.width,36,'door slab');
  inches(get('tread-nosing').geometry.parameters.depth,36.5,'stair');
  inches(face('primary-header','z','min')-face('gallery-wall','z','max'),37.5,'hall');
  inches(face('primary-header','z','min')-face('landing-post','z','max'),192,'door to gate');
  inches(face('sofa-back','x','max')-face('bay-door-header','x','max'),192,'sofa to bay door');
  inches(face('lamp-wall','z','min')-face('poncho-wall','z','max'),144,'primary width');
  inches(face('suite-step','x','min')-face('primary-slider-header','x','max'),192,'primary depth');
  console.log('Verified the seven measured distances on the house geometry');
}
// Both leaves must clear the player, even on a fast approach or after
// an interior update puts the player in the middle of the opening.
{
  const gate=room.homeGroup.getObjectByName('stair-gate');
  const door=room.homeGroup.getObjectByName('foyer-garage-door');
  const slider=room.homeGroup.getObjectByName('nook-slider');
  const {start,end}=room.homeGroup.userData.nookSlider;
  const bunk=room.homeGroup.getObjectByName('bunk-slider');
  const bath=room.homeGroup.getObjectByName('hall-bath-door');
  const suite=room.homeGroup.getObjectByName('suite-bath-door');
  const shower=room.homeGroup.getObjectByName('ensuite-slider');
  const {tick}=room.actions;
  for(const fps of [30,60,120]){
    const dt=1/fps;
    const reset=()=>{
      for(let i=0;i<2*fps;i++) tick(dt,3,.75,1);
      assert.equal(gate.rotation.y,0);
      assert.equal(door.rotation.y,Math.PI/2);
      assert.equal(slider.position.x,start);
      assert.equal(bunk.position.z,8.516);
      assert.equal(bath.rotation.y,0);
      assert.equal(suite.rotation.y,Math.PI/2);
      assert.ok(Math.abs(shower.position.x-9.025)<1e-6);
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
      reset();
      for(let i=0;i<=Math.ceil(4*fps/speed);i++){
        const offset=sign*(i*dt*speed-2);
        tick(dt,12.52,slider.position.z+offset,2);
        if(Math.abs(offset)<.45) assert.equal(slider.position.x,end);
      }
    }
    // The first frame after a live swap must already clear an occupant.
    reset();
    tick(dt,10.28,5.092,2);assert.ok(bath.rotation.y>3);
    tick(dt,9.486,4.7,2);assert.ok(bath.rotation.y>3);
    tick(dt,8.305,7.48,2);assert.equal(suite.rotation.y,0);
    tick(dt,9.41,8.4,2);assert.ok(shower.position.x<8.35);
    tick(dt,12.67,8.1,2);assert.ok(bunk.position.z<7.65);
    tick(dt,2.317,7.71,2);assert.ok(room.homeGroup.getObjectByName('bedroom-slider').position.z>=8.2);
    tick(dt,2.317,4.9,2);assert.ok(room.homeGroup.getObjectByName('living-slider').position.z>=5.3);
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
  for(const [name,d,w,level] of [['entry-mirror',2.53,1.65,1],['dining-mirror',8.72,1.75,2],
    ['sink-mirror',12.68,2.75,2],['mantel-mirror',5.76,2.08,2],
    ['hall-mirror',10.26,4.47,2],['vanity-mirror',9.08,7.39,2],
    ['closet-mirror',7.665,6.61,2],['bedroom-mirror',6.00,8.04,2]]){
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
    const {radius,width=2*radius,height=2*radius}=pane.geometry.parameters;
    const corner=pane.localToWorld(new THREE.Vector3(width/2,height/2,0)).project(view);
    assert.ok(Math.abs(corner.x+1)<1e-6 && Math.abs(corner.y-1)<1e-6);
  }
  console.log('Verified door, gate and slider clearance and all eight mirror projections');
}
// A live upgrade must accept the original idle timestamp. Keep the string
// positions finite even if the guitar has never been played.
const stringsOf=r=>r.homeGroup.getObjectByName('mv-guitar').children.find(m=>m.isLineSegments).geometry;
room.actions.restore(new Map([['guitar',[0,Infinity,0,false]]]));
assert.ok(stringsOf(room).attributes.position.array.every(Number.isFinite));
const spots={
  coffee:[12.92,1.67,-.48],pancakes:[12.64,1.88,-1.57],'kitchen-tap':[12.70,2.16,.14],pizza:[12.01,2.88,.08],
  guitar:[3.04,5.1,2.24],piano:[4.37,5.14,1.13],story:[6.91,4.12,.17],
  'light-kitchen':[9.74,3.03,-.87],'light-foyer':[2.75,3.09,1.24,1],
  'marble-run':[11.40,7.39,-.14],office:[5.18,4.3,0,1],'suite-tap':[9.08,7.39,-1.56],'hall-tap':[10.26,4.47,-.12],
  'light-garage':[3.03,5.05,-1.57,1],'light-living':[5.91,5.4,1.93],'light-suite':[7.87,6.66,Math.PI]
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
  ['light-kitchen',10.80,2.42,2],['piano',4.74,6.65,2],['story',8.31,4.20,2],
  ['marble-run',12.92,7.27,2],['light-suite',6.53,6.62,2],['coffee',11.5,2.88,2]
]){
  const a=approach(target);
  const eye=new THREE.Vector3(...world(room.ox+d*c-w*s,room.oy-d*s-w*c,player.h+1.65));
  const ray=new THREE.Ray(eye,a.point.clone().sub(eye).normalize());
  assert.notEqual(select(d,w,level,theta+Math.atan2(a.w-w,a.d-d),ray)?.id,target,'blocked tap on '+target);
}
assert.equal(select(12.79,1.74,2,theta-.51).id,'coffee');
assert.equal(select(12.79,1.74,2,theta-1.73).id,'pancakes');
assert.equal(select(12.79,1.74,2,theta+.56).id,'kitchen-tap');
assert.notEqual(select(11.52,1.85,2,theta-1.57)?.id,'coffee','old counter has no stale coffee prompt');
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
const pizza=approach('pizza');
full=true; pizza.go(); full=false;
assert.equal(room.actions.snapshot().get('pizza')[0],4);
pizza.go();
assert.equal(items.at(-1).n,'Pizza slice');
assert.equal(room.actions.snapshot().get('pizza')[0],3);
// Looking across the room at the bed should not bring up a prompt for
// the glass track beside the player's shoulder.
assert.notEqual(select(12.417,7.99,2,theta+3.28)?.id,'marble-run');
const run=approach('marble-run');
const ball=r=>r.homeGroup.getObjectByName('bunk-marble').position;
const startBall=ball(room).clone();
run.go();wait(.55);
assert.match(run.label(),/Reset/);
assert.ok(ball(room).z>startBall.z && ball(room).y<startBall.y);
run.go();assert.ok(ball(room).equals(startBall));
run.go();wait(4);
assert.match(run.label(),/Roll/);
assert.ok(ball(room).y<startBall.y-.4 && ball(room).z>7.5);
console.log('Verified all 16 house actions, direct taps, reach, floor and wall occlusion, timing and inventory');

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
draft.actions=update.installFixtures(draft,staged);
approach('guitar').go();
approach('piano').go();
wait(.09);
run.go();wait(.18);
draft.actions.restore(room.actions.snapshot());
assert.ok(ball(room).equals(ball(draft)));
assert.deepEqual(stringsOf(draft).attributes.position.array,stringsOf(room).attributes.position.array);
const litKeys=r=>r.homeGroup.children.filter(m=>m.visible && m.material?.color?.getHex()===0xffb13d).map(m=>m.position.x);
assert.ok(litKeys(room).length>0);
assert.deepEqual(litKeys(draft),litKeys(room));
const after=id=>{
  const [d,w,yaw,level=2]=spots[id];
  return draft.actions.select(d,w,level,theta+yaw);
};
assert.equal(after('light-kitchen').label(),lamp.label());
assert.match(after('coffee').label(),/Brewing/);
assert.match(after('pancakes').label(),/Cooking/);
assert.equal(draft.actions.snapshot().get('pizza')[0],3);
const carton=after('pizza'),before=items.length;
for(let i=0;i<4;i++) carton.go();
assert.equal(items.length,before+3);
assert.notEqual(after('pizza')?.id,'pizza');
for(let i=0;i<90;i++)update.step(1/60,staged);
assert.deepEqual(draft.actions.snapshot().get('pizza'),[0,0]);
assert.match(after('coffee').label(),/Take coffee/);
assert.match(after('pancakes').label(),/Flip pancake/);
console.log('Verified in-progress coffee, pancake and light state across a staged house update');
