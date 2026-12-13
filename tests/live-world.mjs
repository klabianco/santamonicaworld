import assert from 'node:assert/strict';
import {releaseWatcher,prepare,versioned,detailLayers,overlayCells,disposeLayer,warmHome} from '../js/live-world.js';
import {details} from '../js/world-details.js';
import {createRequire} from 'node:module';
const THREE=createRequire(import.meta.url)('../wild-walk/three.js');

let tag='v1',visible=true,busy=false,fail=true;
const attempts=[],errors=[];
const check=releaseWatcher(async()=>tag, async (update,url)=>{
  assert.ok(!busy);
  busy=true;
  attempts.push(url);
  await check();
  busy=false;
  if (fail) throw Error('Transient outage');
},()=>visible,(...e)=>errors.push(e));
await check();
await check();
visible=false;
tag='v2';
await check();
assert.equal(attempts.length,0);
visible=true;
await Promise.all([check(),check()]);
assert.equal(errors.length,1);
fail=false;
await check();
await check();
tag='v3';
await check();
assert.deepEqual(attempts,['v2','v2-1','v3']);
assert.equal(versioned('a?v=1','"a"'),'a?v=1&world=%22a%22');
let ticks=0,ms=0;
await prepare([1,2,3,4],()=>ticks++,()=>ms+=2);
assert.equal(ticks,2);
const base=new Map([['a',[1]]]);
const layer=n=>overlayCells(base,new Map([['a',[n]]]));
assert.deepEqual(layer(2).get('a'),[1,2]);
assert.deepEqual(layer(3).get('a'),[1,3]);
assert.deepEqual(base.get('a'),[1]);

const house=new THREE.Group(),updated=new THREE.Group(),street=new THREE.Group();
const name='mv/finisterra/house';
let destroyed=0, night=0;
const scene=detailLayers(details,build=>{
  const root=new THREE.Group();
  build({THREE,root,std:color=>new THREE.MeshStandardMaterial({color}),night:()=>night});
  return root;
},root=>{for(const _ of disposeLayer(root,new Set())){}destroyed++;});
scene.attach(name,house);
scene.attach('world',street);
const lamp=house.children[0];
assert.ok(lamp.children.length);
const pane=lamp.getObjectByName('porch-glass');
assert.deepEqual(lamp.position.toArray(),[1.45,1.77,3.06]);
for (night of [0,.5,1,0]){
  pane.onBeforeRender();
  assert.equal(pane.material.emissiveIntensity,night);
  assert.equal(lamp.children.find(m=>m.material.transparent).material.opacity,night);
}
const release=scene.stage({...details,world:{test({root}){root.name='test';}}},new Map([[name,updated]]));
assert.equal(street.children.length,0);
assert.equal(lamp.parent,house);
release();
assert.equal(street.children[0].name,'test');
assert.equal(lamp.parent,updated);
assert.throws(()=>scene.stage({world:{bad(){throw Error('broken update');}}}));
assert.equal(street.children[0].name,'test');
scene.stage(details)();
assert.equal(street.children.length,0);
assert.equal(destroyed,1);
assert.equal(updated.children[0],lamp);
// Staged graphics must not take ownership of the current view, even if a
// device loses its graphics context while staging.
{
  const world=new THREE.Scene(), light=new THREE.PointLight(), draft=new THREE.Group();
  world.add(light);
  const material=new THREE.MeshBasicMaterial(), camera=new THREE.PerspectiveCamera();
  for(let i=0;i<83;i++) draft.add(new THREE.Mesh(new THREE.BoxGeometry(),material));
  const current={}, uploads=[], seen=new Set();
  let target=current, disposed=0;
  const renderer={
    shadowMap:{autoUpdate:true,needsUpdate:true},
    getRenderTarget:()=>target, setRenderTarget:t=>{target=t;},
    async compileAsync(scene){
      assert.deepEqual(scene.children,[light,draft.children.at(-1)]);
      target.addEventListener('dispose',()=>disposed++);
      await Promise.resolve();
      assert.equal(target,current);
    },
    render(scene){
      assert.notEqual(target,current);
      assert.equal(this.shadowMap.autoUpdate,false);
      assert.equal(this.shadowMap.needsUpdate,false);
      uploads.push(scene.children.length-1);
      for (const o of scene.children.slice(1)){
        assert.notEqual(o.parent,draft);
        seen.add(o.geometry);
      }
    }
  };
  const warm=()=>warmHome(THREE,renderer,draft,world,camera);
  const frame=globalThis.requestAnimationFrame;
  globalThis.requestAnimationFrame=fn=>setImmediate(fn);
  try {
    await warm();
    assert.deepEqual(uploads,[40,40,3]);
    assert.equal(seen.size,83);
    renderer.render=()=>{throw Error('lost context');};
    await assert.rejects(warm(),/lost context/);
    assert.equal(disposed,2);
    assert.deepEqual(renderer.shadowMap,{autoUpdate:true,needsUpdate:true});
    assert.equal(target,current);
    assert.equal(light.parent,world);
    assert.ok(draft.children.every(child=>child.parent===draft));
  } finally { globalThis.requestAnimationFrame=frame; }
}
console.log('Verified release retries, backgrounding, frame slicing, prop replacement and independent detail updates');
