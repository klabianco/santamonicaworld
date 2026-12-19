// Exercise the shipping dock, wallet and parking code with deterministic
// footing and a blocked right shoulder. No browser, account or room needed.
const assert=require('node:assert/strict'),vm=require('node:vm')
const text=require('node:fs').readFileSync(__dirname+'/../index.html','utf8')
const part=(from,to)=>{
  const i=text.indexOf(from),j=text.indexOf(to,i+1)
  assert.ok(i>=0&&j>i,from)
  return text.slice(i,j)
}
const THREE=require('../wild-walk/three.js')
const ctx={
  gameplay:require('../js/gameplay.js'),assert,THREE,U:10,METERS:.1,oceanScene:new THREE.Group(),makeBikeMesh:()=>new THREE.Group(),
  ocean:{onLand:true,x:0,y:0,gh:0,ang:0},save:{coins:0},
  bikeObj:null,scooterObj:null,camHead:0,camInit:true,footPitch:0,camPitch:0,walkRef:0,
  heldItem:null,persist(){},sfx(){},coach(){},banner(){return true},cash:x=>x,
  groundAt:()=>0,visibleFloor:()=>.06,anyRoomAt:()=>null,
  moveOnLand(p,dt){p.x+=p.vx*dt;p.y+=p.vy*dt},
  shopGlass(p,x,y){if(p.y>0)p.y=y},pierRail(){}
}
vm.runInNewContext(part('const bikeSlots =','/* Scooters (')+
  'const api={'+part('  releaseBikeSlot(slot){','  sitAt(point,f)')+'};'+`
  function adjustWallet(n){save.coins+=n}
  const o=ocean;
  const indoor=registerParkedBike({id:'home',mesh:new THREE.Group(),x:.23,y:0,h:0,ang:0,reachable:o=>o.inside});
  assert.equal(bikeAction(o),null);
  o.inside=true;
  for(const heading of [0,Math.PI/2,Math.PI,-Math.PI/2]){
    camHead=heading;
    assert.equal(bikeAction(o)?.home.id,'home','approach from any heading');
  }
  o.gh=2.6;
  assert.equal(bikeAction(o),null,'no pickup from upstairs');
  o.gh=0;o.inside=false;
  api.releaseBikeSlot(indoor);
  camHead=0;
  const make=()=>registerParkedBike({id:'source',mesh:new THREE.Group(),x:.1,y:0,h:0,ang:0,cost:5});
  let slot=make();
  o.x=-.085;camHead=Math.PI;
  anyRoomAt=()=>({name:'shop'});
  assert.equal(bikeAction(o),null,'cannot mount through a shop window');
  anyRoomAt=()=>null;
  const oldPrompt=bikeAction(o);
  assert.equal(oldPrompt?.home.id,'source','E from behind a public bike');
  o.looseSeat={};
  assert.equal(bikeAction(o),null,'cannot mount while carrying furniture');
  o.looseSeat=null;
  save.coins=10;o.x=3;
  oldPrompt.go();
  assert.ok(!o.bike && save.coins===10,'stale prompt cannot charge or mount');
  o.x=0;camHead=0;save.coins=0;
  const rent=bikeAction(o);
  assert.equal(gameplay.shortcut(rent),'E');
  assert.equal(gameplay.shortcut(null),'G');
  assert.equal(gameplay.useRideKey('u',o,null,bikeAction,()=>{}),false);
  rent.go();
  assert.ok(!o.bike && slot.mesh.visible);
  save.coins=10;
  assert.equal(gameplay.useRideKey('e',o,null,bikeAction,()=>{}),true);
  rent.go();
  assert.ok(o.bike && !slot.mesh.visible);
  assert.equal(save.coins,5);
  assert.equal(walkRef,.3);
  o.x=1;
  bikeOff(o);
  assert.ok(o.y<0,'step off away from glass');
  assert.equal(slot.loan.mesh.position.y,.06);
  assert.equal(oceanScene.children.length,1);
  slot=make();
  assert.ok(!slot.mesh.visible);
  assert.doesNotMatch(bikeAction(o).label,/Rent/);
  bikeAction(o).go();
  assert.ok(o.bike && !slot.loan.mesh.visible);
  assert.equal(save.coins,5);
  o.x=.1;
  bikeOff(o);
  assert.ok(slot.mesh.visible && !slot.loan);
  assert.equal(oceanScene.children.length,0);
  o.x=0;
  bikeAction(o).go();
  o.x=1;
  bikeOff(o);
  api.releaseBikeSlot(slot);
  assert.ok(!bikeSlots.get(slot.id).mesh,'private display released');
  bikeAction(o).go();
  assert.ok(o.bike);
  slot=make();
  assert.ok(!slot.mesh.visible);
  returnBike(o);
  assert.ok(!o.bike && slot.mesh.visible);
  assert.equal(oceanScene.children.length,0);
  o.bike={slot:slot.id};
  bikeSlots.clear();
  assert.ok(!make().mesh.visible,'late register after restoring rider');
`,ctx)
console.log('Verified single charge, remount, return, safe dismount and slot recovery')
