import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {createRequire} from 'node:module';
import {coastView, vehicleView} from '../js/coast-view.js';
const T = createRequire(import.meta.url)('../wild-walk/three.js');
const view = coastView(T);
const camera = new T.PerspectiveCamera(60, 1, .1, 1000);
function face(z, fog = 500) {
  camera.position.set(0, 2, 0);
  camera.lookAt(0, 2, z);
  view.update(camera, fog, 625);
}

face(-1);
assert.equal(view.vehicle(0,0,-75,4), 2);
assert.equal(view.vehicle(0,0,-150,4), 1);
assert.equal(view.vehicle(0,0,-150,12), 2, 'bus stays detailed longer');
assert.equal(view.vehicle(0,0,-520,4), 0);
assert.equal(view.vehicle(0,0,150,4), 0);
assert.equal(view.vehicle(0,0,20,4), 2, 'keep nearby shadow casters');
assert.equal(view.vehicle(150,0,-70,4), 0);

// A hidden landmark must resume animation with its current transform, while
// individual objects hidden by the game stay hidden.
const site = new T.Group(), ride = new T.Mesh(new T.BoxGeometry());
site.position.z = 180;
site.add(ride);
const gate = view.block(site, 220);
face(-1);
assert.equal(gate.visible, false);
ride.visible = false;
ride.position.x = 3;
gate.updateMatrixWorld(true);
assert.equal(ride.matrixWorld.elements[12], 0);
face(1);
gate.updateMatrixWorld(true);
assert.equal(gate.visible, true);
assert.equal(ride.visible, false);
assert.equal(ride.matrixWorld.elements[12], 3);
face(1, 100);
assert.equal(gate.visible, false);

// Keep a triangle whose centre is out of view but one corner is on screen.
// Reversing the view must restore the other half with its original winding.
for (const indexed of [false, true]) {
  const geo = new T.BufferGeometry();
  const coords = [0,0,-140, 201,0,-140, 201,2,-141, 0,0,150, 1,0,150, 1,1,150];
  const order = Array.from({length:9000}, (_,i) => i%6);
  geo.setAttribute('position', new T.Float32BufferAttribute(indexed ? coords :
    order.flatMap(i => coords.slice(i*3, i*3+3)), 3));
  if (indexed) geo.setIndex(order);
  view.surface(geo);
  assert.equal(geo.index.usage, T.DynamicDrawUsage);
  geo.attributes.position.array = null; // low memory mode releases this on upload
  face(-1);
  assert.equal(geo.drawRange.count, 4500);
  assert.deepEqual([...geo.index.array.slice(0,3)], [0,1,2]);
  const version = geo.index.version;
  face(-1);
  assert.equal(geo.index.version, version, 'unchanged cells need no upload');
  face(1);
  assert.equal(geo.drawRange.count, 4500);
  assert.deepEqual([...geo.index.array.slice(0,3)], [3,4,5]);
  face(1, 60);
  assert.equal(geo.drawRange.count, 0);
  face(-1);
  assert.equal(geo.drawRange.count, 4500);
}

const root = new T.Group();
const geo = {len:4, r:.3, WH:[[-1,-1],[-1,1],[1,-1],[1,1]]};
const mats = {};
for (const k of ['paint','dark','lights','brake','wheel','distant']) {
  geo[k] = new T.BoxGeometry();
  mats[k] = new T.MeshBasicMaterial();
}
const draw = vehicleView(T, root, view, () => geo, mats, 1/40);
const car = (z,color=0xff0000) => ({type:'test',wx:0,wy:40*z,wa:0,wh:2,color,vis:true});
const mesh = k => root.children.find(o => o.geometry === geo[k]);
const red = {...car(-10),brk:true}, blue = car(-20,0x0000ff);
const saved = structuredClone(blue);
const distant = car(-200), scenery = car(200);
draw([red, distant, {...red, gone:true}, {...red, vis:false}], [{row:blue}, {}], [scenery]);
assert.equal(mesh('paint').count, 2);
assert.equal(mesh('wheel').count, 8);
assert.equal(mesh('distant').count, 1);
draw([distant], [{row:blue}], []);
const pose = new T.Matrix4(), color = new T.Color();
mesh('paint').getMatrixAt(0, pose);
assert.deepEqual(pose.elements.slice(12,15), [0,2,-20]);
mesh('paint').getColorAt(0, color);
assert.equal(color.getHex(), 0x0000ff);
mesh('brake').getColorAt(0, color);
assert.equal(color.r,.5, 'no inherited brake lights');
assert.deepEqual(blue, saved);
face(1);
draw([distant], [], [scenery]);
assert.equal(mesh('paint').visible, false, 'boarded car removed');
assert.equal(mesh('wheel').count, 0);
mesh('distant').getMatrixAt(0, pose);
assert.equal(pose.elements[14], 200);
draw(Array.from({length:31}, () => red), [], []);
assert.equal(mesh('wheel').count, 124);
assert.equal(root.children.length, 6, 'resizing releases superseded draws');
assert.equal(mesh('distant').visible, false);

// Exercise the actual coast hooks as well as the render pools.
const source = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
function hook(first, next) {
  const i = source.indexOf('function ' + first + '('), j = source.indexOf('function ' + next + '(',i);
  assert.ok(i >= 0 && j > i);
  return source.slice(i,j);
}
const world = {
  mode:'ocean', METERS:40, landXY:(s,t) => [40*s,40*t], onMainland:()=>true, inHomeBuilding:()=>false, anyRoomAt:()=>null,
  coastCars:{cars:[]}, parked:[], LAND_BOXES:[], BG_TASKS:[], VENICE_TASKS:['canals','boardwalk']
};
runInNewContext(hook('parkInRow','parkRow') + hook('carNear','carKey') + hook('queueVenice','isFastPlaceBoot'), world);
const actor = {onLand:true, x:0,y:0,gh:0};
world.parkInRow(0,2,0,1,0,'test',red.color);
for(const key of ['workout','looseSeat','vehicle','customDrive','skating','landJump'])
  assert.equal(world.carNear({...actor,[key]:true}),null,key);
world.anyRoomAt=()=>({name:'shop'});
assert.equal(world.carNear(actor),null,'cannot board through a shop window');
world.anyRoomAt=()=>null;
const parked = world.carNear(actor);
assert.equal(parked.kind,'parked');
assert.equal(parked.p.row.wy,80);
assert.equal(world.LAND_BOXES.length,1);
world.coastCars.cars.push({...car(1),wh:0,type:'bus'}, {...car(1),wh:4}, {...car(1),wh:0,gone:true});
assert.equal(world.carNear(actor).p,parked.p);
world.coastCars.cars.push({...car(1),wh:0});
assert.equal(world.carNear(actor).kind,'traffic');
world.coastCars.cars.at(-1).vis=false;
world.parked.splice(world.parked.indexOf(parked.p),1);
parked.p.model.removeFromParent();
assert.equal(world.LAND_BOXES.length,0);
assert.equal(world.carNear(actor),null);
world.queueVenice(-450);
assert.equal(world.BG_TASKS.length,0);
world.queueVenice(2300);
world.queueVenice(2300);
assert.deepEqual(world.BG_TASKS,['canals','boardwalk']);
assert.deepEqual(world.VENICE_TASKS,[]);

// Loading stalls must not trigger a graphics switch. A sustained slowdown
// queues each material once and waits until its screen shader is ready.
const work = [], material = new T.MeshBasicMaterial();
const quality = {
  teleporting:false, deferSceneryUntil:-Infinity, performance,
  mode:'ocean', coastGroup:{visible:true, parent:{}}, BG_TASKS:[1], oceanScene:new T.Scene(),
  composer:{readBuffer:{}}, GFX:[{bloom:false},{bloom:true}], gfx:1, gfxCap:1,
  gfxUpAt:-99, frameMs:16, gfxT:0, time:0, displayCadence:{limited:false}, applyGfx(){},
  warmLater(mesh, target, done){work.push({target,done});},
  TOUCH_DEVICE:false, LOADSTAGE:{light:false,tiny:false}, REVEAL:{q:[]}, BATCH:{queue:[],dirty:new Set(),scan:null}, WARMQ:{i:0,q:[]}
};
quality.oceanScene.add(new T.Mesh(geo.paint,material), new T.Mesh(geo.dark,material));
const controller = source.slice(source.indexOf('let coastSlowTime ='),source.indexOf('// Shaders built in the background'));
runInNewContext(controller, quality);
const frames = (n, dt) => { for (let i = 0; i<n; i++){ quality.time+=dt; quality.adaptQuality(dt); } };
frames(40,.05);
assert.equal(quality.gfx,1);
assert.equal(work.length,0);
quality.BG_TASKS.length = 0;
frames(110,1/60);
frames(8,.05);
assert.equal(work.length,0);
frames(21,.05);
assert.equal(work.length,1);
assert.equal(work[0].target,null);
assert.equal(quality.gfx,1);
work.shift().done();
frames(1,.05);
assert.equal(quality.gfx,0);
frames(500,1/60);
assert.equal(work.length,1);
assert.equal(work[0].target,quality.composer.readBuffer);
work.shift().done();
frames(1,1/60);
assert.equal(quality.gfx,1);
// While the city is still being merged, slow frames never cost a computer its shadows.
quality.GFX = Array.from({length:8},()=>({bloom:false}));
Object.assign(quality,{gfx:6,gfxCap:7,gfxT:0,frameMs:16});
quality.BATCH.queue.push(1);
frames(400,.05);
assert.equal(quality.gfx,3);
quality.BATCH.queue.length = 0;
frames(400,.05);
assert.equal(quality.gfx,0);
console.log('Coast visibility, terrain, car boarding, Venice streaming and shader transitions passed');
