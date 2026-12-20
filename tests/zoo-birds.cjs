// Measure the baked vertices, including every child transform, in metres.
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm')
const T=require('../wild-walk/three.js'),scene=new T.Scene()
const read=file=>fs.readFileSync(__dirname+'/../wild-walk/'+file+'.js','utf8')
const walk=read('walk'),life=read('life'),areas=read('areas')
function section(source,start,end){
 const i=source.indexOf(start),j=source.indexOf(end,i+1)
 assert(i>=0&&j>i,start)
 return source.slice(i,j)
}
const names=['skyBird','legsOf','mallardModel','secretaryActor','tortoiseActor','hornbillActor','flamingoActor','flamingoFeed','flamingoLife','penguinPlumage','penguinFace','penguinTorso','penguinFlipper','penguinFoot','penguinSwimmer','penguinWalker','penguinStep','hummerModel','phoebeModel','lizardModel','butterflyModel','aviaryBird','gharialActor','perchFlier']
const source=[section(walk,'let seed=','function animal('),section(life,'const ACTORS=','function dropActors('),
 ...names.map(name=>section(life,'function '+name+'(','\nfunction ')),
 section(life,'function porpoiser(','AREA_HOOKS.push('),
 section(areas,'function raptor(','\n}'),'}',
 '({actor,raptor,porpoiser,'+names.join(',')+'})'].join('\n')
const m=vm.runInNewContext(source,{T,V:T.Vector3,scene,H:()=>0,inside:()=>true,insideBy:()=>true,cpu:false,gameHost:null,detail:x=>x,wrapA:x=>x,condorMorning:()=>null})
const build=(name,...args)=>m.actor(()=>m[name](...args),()=>null).g
function bounds(g){return new T.Box3().setFromObject(g,true)}
function size(g){return bounds(g).getSize(new T.Vector3())}
function check(name,x,min,max){
 console.log(name,x.toFixed(4),'m')
 assert(x>=min&&x<=max,name+' outside '+min+' to '+max)
}
const flamingo=build('flamingoActor',0,0,0,0),a={seed:0}
check('Flamingo crown',size(flamingo).y,1.31,1.46)
// Verify the neck bends in small increments and retains its length through feeding.
const tube=flamingo.userData.head.children[0].children[0].geometry.attributes.position
for(const phase of [0,.25,.5,.75,1,0]){
 flamingo.userData.curve(phase)
 let prev,dir,arc=0
 for(let i=0;i<tube.count;i+=11){
   const v=new T.Vector3().fromBufferAttribute(tube,i).lerp(new T.Vector3().fromBufferAttribute(tube,i+5),.5)
   if(prev){
     const step=v.clone().sub(prev)
     arc+=step.length()
     if(dir)assert(step.angleTo(dir)<.23,'sudden bend in flamingo neck')
     dir=step
   }
   prev=v
 }
 assert(Math.abs(arc-.805)<.0001,'neck stretched while feeding')
}
for(let i=0;i<45;i++)m.flamingoFeed(flamingo,i/60,1/60,a)
check('Bill depth at shallow edge',bounds(flamingo.userData.head).min.y,-.08,.01)
assert.equal(flamingo.userData.head.scale.y,1)
m.flamingoLife(flamingo,0,1,'walk',a)
assert.equal(a.fd,0)
const walker=build('penguinWalker',0,0,0,0),u=walker.userData
check('Penguin height',size(walker).y,.61,.69)
const raised=[false,false]
for(let frame=0;frame<90;frame++){
 const hip=.55*Math.sin(frame*Math.PI/18)
 u.legs[0].rotation.x=hip;u.legs[1].rotation.x=-hip
 m.penguinStep(u,true,1/60)
 walker.updateMatrixWorld(true)
 const feet=u.legs.map(l=>bounds(l.userData.foot).min.y)
 assert(Math.abs(Math.min(...feet))<.002,'one webbed foot must stay grounded')
 for(const i of [0,1])if(feet[i]>.014)raised[i]=true
}
assert(raised.every(Boolean),'each foot lifts during a stride')
const swim=build('penguinSwimmer',0,0,0)
const ring=swim.userData.ring
ring.removeFromParent()
check('Swimming bill to foot',size(swim).z,.70,.76)
assert(Math.abs(size(swim.userData.head).z-size(walker.userData.head).z)<1e-5,'head matches between land and water')
swim.add(ring)
const lure={on:true,x:0,z:0},aqua={seed:.3}
const tick=m.porpoiser(swim,[[-20,-20],[20,-20],[20,20],[-20,20]],1,{lure})
for(let i=0;i<30;i++){
 tick(aqua,i/60,1/60)
 const [left,right]=swim.userData.legs
 assert.equal(left.rotation.z,-right.rotation.z)
 assert.equal(left.rotation.y,-right.rotation.y)
 assert(Math.abs(ring.getWorldPosition(new T.Vector3()).y-1.03)<1e-5)
}
assert(lure.eaten&&swim.userData.head.rotation.x<-.2,'swimmer raises its bill at the surface')
lure.x=100;lure.on=true
for(let i=30;i<80;i++)tick(aqua,i/60,1/60)
assert(swim.position.y<.5&&Math.abs(swim.userData.head.rotation.x)<.02,'streamline head while diving')
for(const male of [true,false]){
 const h=size(build('hummerModel',male))
 check("Anna's hummingbird",h.z,.097,.103)
 check("Anna's wing span",h.x,.116,.124)
}
check('Phoebe',size(build('phoebeModel')).z,.15,.17)
check('Fence lizard',size(build('lizardModel')).z,.152,.204)
for(const [kind,min,max] of [['monarch',.086,.124],['lady',.051,.073],['white',.045,.058]])
 check(kind,size(build('butterflyModel',kind)).x,min,max)
for(const perched of [true,false])for(const bill of [0,.5]){
 const bird=build('aviaryBird',0,0,0,0,'#fff','#555','#777',bill,perched)
 check('Aviary '+(perched?'rest':'flight'),size(bird).z,bill?.53:.19,bill?.66:.23)
}
for(const [species,min,max] of [['condor',2.9,3.2],['cal',2.5,3],['sea',2.37,2.5],['crowned',1.52,1.8]]){
 const g=build('raptor',0,0,0,0,species)
 const fly=m.perchFlier(g,[[0,0,0]],new Set([0]),0,0,species)
 // One occupied perch forces the spread-wing sunning behaviour.
 fly({seed:0},0,40)
 for(let i=0;i<160;i++)fly({seed:0},0,1/60)
 g.rotation.y=g.userData.head.rotation.y=0
 check(species+' spread',size(g).x,min,max)
}
check('Gharial',size(build('gharialActor',0,0,0,0)).z,4,4.6)

for(const drake of [true,false]){
 const g=build('mallardModel',0,0,0,drake)
 g.rotation.y=0
 check('Mallard length',size(g).z,.5,.65)
 g.userData.spread(1,0)
 check('Mallard wingspan',size(g).x,.82,.95)
 g.userData.spread(0,0)
 assert(size(g).x<.29)
}
check('Secretary bird crown',size(build('secretaryActor',0,0,0)).y,1.2,1.5)
check('Tortoise',size(build('tortoiseActor',0,0,0)).z,1.64,1.83)
check('Hornbill bill to tail',size(build('hornbillActor',0,0,0)).z,.95,1.2)

for(const gull of [true,false]){
 const g=build('skyBird',scene,gull)
 check(gull?'Western gull wingspan':'American crow wingspan',size(g).x,gull?1.2:.85,gull?1.44:1)
 check(gull?'Western gull length':'American crow length',size(g).z,gull?.55:.4,gull?.68:.53)
}
