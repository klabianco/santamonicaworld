import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {createLooseSeats} from '../js/loose-seats.js';
const THREE=createRequire(import.meta.url)('../wild-walk/three.js');

// Runtime uses world units for the player and metres for seat geometry.
const st={x:9.1,z:1,y:.45,f:[1,0],order:()=>true};
const map=new Map([['0,0',[st]]]);
const room={};
let occupied=false, clear=true, ridge=false;
const api={
  units:1/40, room:(x,y)=>y<80?room:null, occupied:()=>occupied,
  height:(x,z)=>ridge && z>1.1?.4:0, clear:()=>clear
};
const controller=createLooseSeats(THREE,map,api);
const g=new THREE.Group(), o={x:9.8*40,y:40,gh:0,ang:0,onLand:true};
let obstacle;
st.onSurface=placed=>{obstacle=placed?[st.x,st.z]:null;};
const m=controller.bind(g,[{st,floor:0,room}],new THREE.BoxGeometry(),new THREE.MeshBasicMaterial(),'stool',.2);
const pos=()=>{const mat=new THREE.Matrix4(); m.getMatrixAt(0,mat); return new THREE.Vector3().setFromMatrixPosition(mat);};
assert.deepEqual(obstacle,[9.1,1]);
assert.equal(controller.at(9.1,1,0),st);
assert.equal(controller.at(9.1,1,3),undefined);
for (const props of [{x:0},{y:100},{gh:3}]) assert.equal(controller.lift(st,{...o,...props}),false);
occupied=true;
assert.equal(controller.lift(st,o),false);
occupied=false;
assert.equal(controller.lift(st,o),true);
assert.equal(controller.at(9.1,1,0),undefined);
assert.equal(obstacle,null);
assert.equal(map.size,0);
assert.equal(controller.carry(o),true);
assert.ok(pos().y>.4 && pos().x>10);
for(const prop of ['bike','car','workout']){
  o[prop]={}; assert.equal(controller.carry(o),false); o[prop]=null;
  assert.ok(controller.lift(st,o));
}
ridge=true; assert.equal(controller.drop(o),false); ridge=false;
clear=false; assert.equal(controller.drop(o),false); clear=true;
occupied=true; assert.equal(controller.drop(o),false); occupied=false;
map.set('1,0',[{x:11.5,z:1,y:.45,a:[1,0],len:2}]);
assert.equal(controller.drop(o),false,'no overlap even near one end of a long bench');
map.delete('1,0');
assert.equal(controller.drop(o),true);
assert.equal(o.looseSeat,null);
assert.deepEqual(obstacle,[st.x,st.z]);
assert.equal(map.get('1,0')[0],st);
assert.equal(controller.at(st.x,st.z,0),st);
assert.ok(pos().y===0 && Math.abs(pos().x-st.x)<1e-5);
assert.ok(st.order());
const placed=st.x;
for(const props of [{x:16*40},{y:100},{onLand:false}]){
  assert.ok(controller.lift(st,o));
  const away={...o,...props};
  assert.equal(controller.carry(away),false);
  assert.equal(away.looseSeat,null);
  o.looseSeat=null;
  assert.equal(st.x,placed);
  assert.equal(map.get('1,0').length,1);
}
console.log('Verified public seat pickup, instancing, safe placement, moving between bins, room limits and return');

// A bungalow stool is a local, multi-material group, not a world-space instance.
const unit=new THREE.Group(), stool=new THREE.Group();
unit.position.set(50,4,-20); unit.add(stool); stool.position.set(2,.56,-.58);
const bar={x:52,z:-20.58,y:5.275,f:[0,-1],accessible:(_,x)=>x>51};
const barMap=new Map([['5,-3',[bar]]]);
const stools=createLooseSeats(THREE,barMap,{...api,room:()=>null,height:()=>4.56});
stools.bindObject(bar,stool,4.56,'stool',.22,(x,z)=>z>-20.6);
assert.ok(Math.abs(stool.position.z+.58)<1e-6);
const guest={x:52*40,y:-20*40,ang:0,onLand:true,gh:4.56};
assert.ok(stools.lift(bar,guest));
assert.ok(stools.carry(guest));
assert.equal(stool.rotation.y,-Math.PI/2);
assert.ok(stools.drop(guest));
assert.ok(Math.abs(stool.position.x-2.64)<1e-6);
assert.ok(stools.lift(bar,guest));
guest.x=50*40;
assert.equal(stools.carry(guest),false);
assert.ok(Math.abs(stool.position.x-2.64)<1e-6);
console.log('Verified local stool movement, rotation and automatic return outside bungalow');
