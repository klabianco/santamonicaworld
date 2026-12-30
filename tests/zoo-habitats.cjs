// Test each herd against a second load, just as a player retracing the trail
// would evict and reload the tile. No GPU or network required.
const assert = require('node:assert/strict');
const vm = require('node:vm');
const fs = require('node:fs');
const read = name => fs.readFileSync(__dirname + '/../wild-walk/' + name + '.js', 'utf8');
const life = read('life'), areas = read('areas');
const part = (s,a,b) => s.slice(s.indexOf(a),s.indexOf(b,s.indexOf(a)));
const noOp = () => {};
let now = Date.parse('2026-01-01T07:30:00Z'), samples = 0;
const gameHost = {sunPosition(){samples++;return {alt:.32};}};
const ACTORS = new Set();
const {clock,drop} = vm.runInNewContext(part(life,'function dropActors(', 'let lifeCam=')+
  '({clock:habitatClock,drop:dropActors})',{ACTORS,gameHost,Date:{now:()=>now}});
assert.equal(clock().month,11);
assert.equal(clock().hour,23.5);
assert.equal(samples,1,'one sun sample shared by all actors per second');
now += 1000;
gameHost.zooHour = '12.75';
assert.equal(clock().hour,12.75);

let disposed = 0;
function mesh(){
  const res = {dispose(){disposed++;}};
  return {isMesh:true,parent:{},removeFromParent(){this.parent=null;},material:res,geometry:res};
}
const mist = {...mesh(),isMesh:false,isPoints:true};
const actor = {g:{...mesh(),traverse(fn){fn(this);fn(mist);},userData:{rg:mesh(),scrape:mesh()}}};
ACTORS.add(actor);
drop([actor]);
assert.equal(ACTORS.size,0);
assert.equal(disposed,8,'release the three meshes, hippo mist and their materials');
assert.equal(actor.g.userData.rg.parent,null);
assert.equal(actor.g.userData.scrape.parent,null);

function pig(){
  return {userData:{head:{rotation:{}},tail:{rotation:{}},legs:[]},position:{x:0,z:0},rotation:{y:0}};
}
const wartyPigLife = vm.runInNewContext(part(life,'function wartyPigLife(', 'function wombatActor(')+'wartyPigLife',
 {insideBy:()=>true, trunkGap:()=>1, H:()=>0});
const g = pig(), step = wartyPigLife([]);
g.userData.head.rotation = {x:0,y:0};
for(let i=0;i<20;i++) step(g,i*.1,.1,'graze',{seed:1});
assert(g.userData.head.rotation.x>1,'snout lowered to root');
g.userData.trot=2;
for(let i=0;i<10;i++) step(g,i*.1,.1,'walk',{seed:1});
assert(g.position.z>0 && g.userData.tail.rotation.x<.5,'loose tail during a trot');

const seen = [];
const bearRoam = vm.runInNewContext(part(life,'function bearRoam(', '// Bears nap')+'bearRoam',{
 GRIZZLY_YARD:[[0,0]],data:{trees:[]},bearLife:()=>noOp,grizzlyWet:()=>false,
 grizzlyPlay:(g,t,dt,mode,a,bears)=>seen.push(bears)
});
for(let visit=0;visit<2;visit++){
  const herd = [];
  for(let i=0;i<2;i++){
    const bear = {...pig(),scale:{x:1,setScalar(n){this.x=n;}}};
    herd.push(bear);
    bearRoam(false,herd).extra(bear,0,.1,'look',{});
    assert.equal(bear.scale.x,i===0?1:1.05,'one Montana each visit');
    assert.equal(seen.at(-1),herd);
  }
}

const AREA_HOOKS = [], animals = [];
vm.runInNewContext(part(life,'function tortoiseLife(', '// Secretarybird preening')+
 part(areas,'AREA_HOOKS.push([62,452,', '// Mountain lions, peccaries'),{
  AREA_HOOKS, T:{IcosahedronGeometry:class{}}, tortoiseEdge:noOp,tortoiseGarden:noOp,inside:()=>true,
  TORT_PAN:{x:60.3,z:449.6,dir:[.3,.954]},yardObstacle:noOp,tortoiseCoat:noOp,tortoiseMuddy:noOp,tortoisePan:noOp,tortoiseClear:()=>true,
  tortoiseStop:noOp,tortoiseSpot:noOp,tortoiseFood:noOp,tortoiseRise:noOp,TORTOISE_YARD:[],H:()=>0,
  tortoiseActor(x,z){
    const g=pig();
    g.position={x,z};
    g.scale={x:.86,y:.86,z:.86};
    Object.assign(g.userData.head,{position:{set:noOp},scale:{setScalar:noOp}});
    return g;
  },
  roam(build,poly,opts){const g=build();animals.push({g,tick:()=>opts.extra(g,0,.1,'look')});}
});
const build = AREA_HOOKS[0][2];
build();
animals.forEach(a=>a.tick());
animals.length=0;
build();
animals[0].g.userData.foN = 0;
animals[0].tick();
const partner=animals[0].g.userData.fo.b;
assert(animals.some(a=>a.g===partner),'neck contest selects a partner from this visit');
console.log('Verified San Diego clock, habitat cleanup, pig foraging, grizzly and tortoise reloads');
