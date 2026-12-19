const fs=require('node:fs'), vm=require('node:vm'), assert=require('node:assert/strict');
const THREE=require('../wild-walk/three.js');
const src=fs.readFileSync(__dirname+'/../index.html','utf8');
const part=(a,b)=>src.slice(src.indexOf(a),src.indexOf(b,src.indexOf(a)));
const {add,tick,doors}=vm.runInNewContext(part('const shopDoors=', 'let PACK_OPEN_TEX')+
  '({add:addShopDoor,tick:tickShopDoors,doors:shopDoors})',{THREE,U:.1,canvasTex:()=>new THREE.Texture()});
const g=new THREE.Group(),room={};
for(let i=0;i<3;i++)add(g,room,[3,7,4],[4.2,7,5.6],2.4);
assert.equal(g.children.length,1,'split window sections cannot each add the same door');
const d=doors.get(room);
const approach=(m,floor=7,steps=20)=>{
  while(steps--)tick({x:(3.6+m*.8)*10,y:(4.8-m*.6)*10,gh:floor},.04);
  return d.open;
};
assert.equal(approach(1,10),0,'upstairs occupant');
assert.equal(approach(2),1,'approach from outside');
assert.equal(approach(.1),1);
assert.equal(approach(-2),1,'stays clear on exit');
assert.equal(approach(-4),0,'closes behind you');
assert.equal(approach(-.2,7,1),1,'fast crossing or spawn in doorway');
assert.equal(approach(4),0);
assert.equal(d.root.children.length,2);
assert(d.root.children.every(m=>m.userData.noBatch));
assert(Math.abs(d.root.children[1].position.x-.5)<.001);

const car={x:0,y:0,h:2,ang:0,type:'van'};
const env={ocean:{car},myCar:{visible:true},U:1,METERS:1,walkRef:2.6,vehicleSize:()=>({W:2,L:5}),
 carGround:()=>2,groundAt:()=>2,landST:()=>[13,1],fenceCross:()=>false,parkCar(){},sfx(){},engineSound(){},
 bodyContacts(o){o.y+=.5;},banner(){},camInit:true};
vm.runInNewContext(part('function getOutOfCar(', 'function carHits('),env);
env.getOutOfCar();
assert(env.ocean.car&&env.myCar.visible,'stay in a boxed-in car');
env.bodyContacts=o=>{if(o.y<0)o.y+=.5;};
env.getOutOfCar();
assert.equal(env.ocean.car,null);
assert(env.ocean.y>1.5,'choose the free passenger side');
console.log('Verified paired automatic doors from both sides and blocked car exits');
