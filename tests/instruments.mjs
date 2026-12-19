import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {installInstruments} from '../js/instruments.js';

const THREE = createRequire(import.meta.url)('../wild-walk/three.js');
class Element extends EventTarget {
  style = {};
  dataset = {};
  classList = {add(){},remove(){},toggle(){}};
  setAttribute(){}
  appendChild(){}
  contains(){return true;}
  querySelector(){return new Element();}
  remove(){}
}
globalThis.document = {createElement:()=>new Element(),head:new Element(),body:new Element()};
const listeners = new Map();
globalThis.window = {
  addEventListener(name,fn){assert(!listeners.has(name));listeners.set(name,fn);},
  removeEventListener(name,fn){assert.equal(listeners.get(name),fn);listeners.delete(name);}
};

// An outdoor group never gains the private room's fallback instruments.
const empty = new THREE.Group();
const outdoors = installInstruments(THREE,empty,null,{});
assert.equal(outdoors.play(),false);
assert.equal(outdoors.select(4.75,5.5,2,0),null);
assert.equal(outdoors.select(2.56,5.53,2,0),null);
assert.equal(empty.children.length,0);

for (const kind of ['piano','guitar','ukulele']){
  const group = new THREE.Group();
  group.position.set(350,8.5,-100);
  group.rotation.y = Math.PI/2;
  const geometry = kind==='piano' ? new THREE.BoxGeometry(.4,.06,1.1) : new THREE.BoxGeometry(.12,.85,.3);
  const mesh = new THREE.Mesh(geometry,new THREE.MeshBasicMaterial());
  mesh.userData.instrument=kind;
  mesh.position.set(.52,1.02,0);
  group.add(mesh);
  let stopped=0;
  const rig = installInstruments(THREE,group,null,{stopWalking:()=>stopped++});
  assert.equal(listeners.size,0);
  const action = rig.select(1.5,0,1,Math.PI/2);
  assert.match(action.label(),new RegExp(kind,'i'));
  if(kind==='piano'){
    const height=action.point.y-group.position.y;
    assert(height>1.05 && height<1.16,'keyboard action should sit just above the slab');
  }
  assert(rig.play());
  assert.equal(rig.play(),false);
  assert.equal(stopped,1);
  assert.equal(listeners.size,5);
  assert.equal(window.WORLD_INSTRUMENT_OPEN,true);
  assert.equal(rig.select(1.5,0,1,Math.PI/2),null);
  rig.tick(.031,1.5,0,1);
  assert(rig.active);
  outdoors.dispose();
  assert(window.WORLD_INSTRUMENT_OPEN,'disposing an idle rig must not unblock play');
  listeners.get('keydown')({code:'Escape',preventDefault(){},stopImmediatePropagation(){},stopPropagation(){}});
  assert.equal(rig.active,false);
  assert.equal(listeners.size,0);
  assert(rig.play());
  rig.tick(.031,5,0,1);
  assert.equal(rig.active,false,'leaving reach dismisses the HUD');
  assert(rig.play());
  rig.dispose();
  assert.equal(listeners.size,0);
  assert.equal(window.WORLD_INSTRUMENT_OPEN,false);
  assert.deepEqual(group.children,[mesh]);
  assert.equal(mesh.children.length,0);
}
console.log('Public piano, guitar, ukulele, placement and input lifecycle OK');
