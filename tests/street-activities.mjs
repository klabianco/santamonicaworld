import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {createInteractionController} from '../places/street_kit.js';
const THREE = createRequire(import.meta.url)('../wild-walk/three.js');

const keys = new Set(), trips = [], events = [];
let writes = 0, completions = 0, button;
globalThis.document = {
  getElementById:()=>button,
  createElement:()=>({style:{}, set innerHTML(value){ this.label = value; writes++; }}),
  body:{appendChild:el=>{button=el;}}
};
globalThis.window = {
  addEventListener:(_,fn)=>keys.add(fn),
  removeEventListener:(_,fn)=>keys.delete(fn)
};
const press = (repeat=false)=>keys.forEach(fn=>fn({key:'E',repeat}));
const click = ()=>button.onclick({stopPropagation(){}});
const player = {placeId:'town',x:0,y:0};
const api = {player, trackEvt:id=>events.push(id),canvasTex:()=>new THREE.Texture()};
const group = new THREE.Group();
const act = createInteractionController(THREE,group,api,{
  btnId:'town-action',placeId:'town',burst:{count:28},onComplete:()=>completions++
});
const lot = {pt:(r,d)=>[r,d],p3:(r,d,h)=>[r,h,-d]};
for(const [index,id] of ['left','right'].entries()){
  act.addHotspot(lot,id,index,0,0,2,id,()=>trips.push(id));
}
const tick = (dt=.016)=>act.step(dt,1,true,player,1);
tick(); tick();
assert.equal(keys.size,1);
assert.equal(writes,1);
assert.match(button.label,/left.*0\/2/);
press(true);
player.paused=true;
click(); press();
player.paused=false;
player.placeId='away';
press(); click(); tick();
assert.deepEqual(trips,[]);
assert.equal(keys.size,0);
assert.equal(button.style.display,'none');
player.placeId='town';
tick(); press(); tick();
assert.match(button.label,/left.*1\/2/);
player.x=.8;
tick(); click(); tick();
assert.match(button.label,/right.*2\/2/);
assert.deepEqual(trips,['left','right']);
assert.deepEqual(events,['act_left','act_right']);
assert.equal(act.trigger('missing'),false);
assert.equal(act.trigger('right'),true);
assert.equal(completions,1);
player.x=8;
tick();
assert.equal(act.getActiveId(),null);
assert.equal(keys.size,0);
player.x=0;
tick(); tick(); press();
assert.equal(trips.length,4);
act.hide();
assert.equal(keys.size,0);
assert.equal(button.onclick,null);

const particles=group.children.find(m=>m.isPoints);
act.spawnBurst(lot,1,2,3);
assert.equal(particles.geometry.attributes.position.count,28);
assert.equal(particles.visible,true);
tick(2);
assert.equal(particles.visible,false);
console.log('Verified nearest action, keyboard and tap, pausing, travel, progress and particle expiry');
