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
const names=['condorNeck','condorPose','skyBird','legsOf','mallardModel','secretaryActor','tortoiseActor','hornbillActor','flamingoActor','flamingoFeed','flamingoDisplay','flamingoLife','penguinPlumage','penguinFace','penguinTorso','penguinFlipper','penguinFoot','penguinSwimmer','penguinWalker','penguinStep','penguinBow','hummerModel','phoebeModel','lizardModel','butterflyModel','aviaryBird','flitter','gharialActor','perchFlier']
const source=[section(walk,'let seed=','function animal('),section(life,'const ACTORS=','function dropActors('),
 ...names.map(name=>section(life,'function '+name+'(','\nfunction ')),
 section(life,'const CONDOR_MEET=','\nfunction condorNeck('),
 section(life,'function porpoiser(','AREA_HOOKS.push('),
 section(areas,'function perchedBird(','function scrippsAviary('),
 section(areas,'function raptor(','\n}'),'}',
 section(areas,'function basecampTurtle(','function basecamp(){'),
 section(areas,'function westAfricaCichlid(','function westAfricaAviary('),
 section(walk,'function inside(','\nfunction '),
 section(life,'function insideBy(','\nfunction '),
 ';({actor,perchedBird,raptor,porpoiser,basecampTurtle,basecampCrocodile,basecampMarsh,westAfricaCichlid,ACTORS,inside,'+names.join(',')+'})'].join('\n')
const m=vm.runInNewContext(source,{T,V:T.Vector3,scene,H:()=>0,data:require('../wild-walk/map.json'),cpu:false,gameHost:null,detail:x=>x,wrapA:x=>Math.atan2(Math.sin(x),Math.cos(x)),condorMorning:()=>null})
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
// Measure the bill at the end of the curved neck against the 17 cm
// shallow water column rather than allowing it to pass through the bed.
const skull=flamingo.userData.skull
flamingo.updateMatrixWorld(true)
check('Head clearance above lagoon bed',bounds(skull).min.y,.025,.085)
const tip=skull.localToWorld(new T.Vector3(0,-.075,.166))
check('Bill tip underwater',.17-tip.y,.025,.11)
assert(skull.localToWorld(new T.Vector3(0,.02,0)).y<skull.getWorldPosition(new T.Vector3()).y,'head inverted')
const wader=build('flamingoActor',0,0,0,0),legs=wader.userData.legs,lifted=[false,false]
let planted=0,prevFeet
for(let j=0;j<200;j++){
 wader.position.z+=.005
 wader.userData.step(.0125,true,0,0)
 wader.updateMatrixWorld(true)
 const feet=legs.map(l=>bounds(l.userData.foot))
 assert(Math.abs(Math.min(...feet.map(b=>b.min.y)))<.001,'one webbed foot planted through stride')
 for(let i=0;i<2;i++){
   if(feet[i].min.y>.05)lifted[i]=true
   if(j>50&&feet[i].min.y<.00001&&prevFeet[i].min.y<.00001){
     assert(Math.abs(feet[i].min.z-prevFeet[i].min.z)<.0001,'stance foot sliding')
     planted++
   }
 }
 prevFeet=feet
}
assert(lifted.every(Boolean)&&planted>110)
for(const [fold,stamp] of [[1,0],[0,1],[0,-1]]){
 wader.userData.step(.2,false,fold,stamp)
 wader.updateMatrixWorld(true)
 for(const [i,leg] of legs.entries()){
   const pos=o=>o.getWorldPosition(new T.Vector3())
   const {shin,foot}=leg.userData
   assert(Math.abs(pos(leg).distanceTo(pos(shin))-.366)<1e-6)
   assert(Math.abs(pos(shin).distanceTo(pos(foot))-.353)<1e-6)
   assert(Math.abs(bounds(foot).min.y-(i*fold*.61+Math.max(0,i?-stamp:stamp)*.065))<.01)
 }
}
assert.equal(flamingo.userData.head.scale.y,1)
m.flamingoLife(flamingo,0,1,'walk',a)
assert.equal(a.fd,0)
// Group display: a bird that has never twisted keeps a finite neck, and the bill comes to rest on the back.
const dancer=build('flamingoActor',0,0,0,0),bill=()=>{dancer.updateMatrixWorld(true);return dancer.userData.skull.localToWorld(new T.Vector3(0,-.075,.166))}
m.flamingoDisplay(dancer,0,1/60,{seed:0,sk:1})
check('Flamingo bill while head-flagging',bill().y,1.2,1.5)
m.flamingoDisplay(dancer,0,1/60,{seed:0,sk:1,sal:1.5})
check('Flamingo bill in a wing salute',bill().y,1.25,1.6)
m.flamingoDisplay(dancer,0,1/60,{seed:0,sk:1,tw:.8,te:.8,one:true,ts:1})
check('Flamingo bill on its back',bill().y,.8,.93)
assert(bill().z<0&&Math.abs(bill().x)<.2,'head twist reaches the back')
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
// A twig is picked up, then laid on the pair's own nest. A stolen one leaves the other nest.
{
 const g=build('penguinWalker',0,0,0,0),nest=n=>({x:0,z:.5,max:16,mesh:{count:n}}),mine=nest(6),other=nest(6)
 const me={nest:mine,twig:{visible:false},trip:{ph:'fetch',from:other,k:2.6}}
 let low=9
 const bow=()=>{for(let i=0;i<160&&me.trip?.k>0;i++){
   m.penguinBow(me,g,1/60,i/60);g.updateMatrixWorld(true)
   low=Math.min(low,g.userData.head.localToWorld(new T.Vector3(0,.05,.15)).y)}}
 bow()
 assert(me.twig.visible&&other.mesh.count===5&&me.trip.ph==='carry','stolen twig is in the bill')
 me.trip.ph='lay';me.trip.k=2.6;bow()
 assert(!me.twig.visible&&mine.mesh.count===7&&!me.trip,'twig joins the nest')
 check('Penguin bill while bowing to the nest',low,-.02,.13)
}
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
// The California condors meet on a rock: they preen by turns, the bill reaches the other's neck, and nobody jumps.
{
 const perches=[[4,3,0],[-4,1,0],[0,1,0]],busy=new Set([0]);busy.pair={rock:2,birds:[],next:5,seats:[[-.36,.985,0],[.36,.985,0]]}
 const G=[0,1].map(i=>build('raptor',...perches[i],0,'cal'));busy.add(1)
 const B=G.map((g,i)=>m.perchFlier(g,perches,busy,i,0,'cal')),A=G.map((g,i)=>({seed:i})),last=G.map(g=>g.position.clone())
 let meets=0,on=false,step=0,head=0,near=9,reach=[9,9],apart=0;const old=G.map(g=>g.userData.head.position.clone())
 for(let i=0;i<60*1500;i++){
   B.forEach((b,j)=>b(A[j],i/60,1/60))
   const k=Math.max(...G.map(g=>g.userData.meet||0));if(k>0&&!on)meets++;on=k>0
   G.forEach((g,j)=>{step=Math.max(step,g.position.distanceTo(last[j]));last[j].copy(g.position);head=Math.max(head,g.userData.head.position.distanceTo(old[j]));old[j].copy(g.userData.head.position)})
   near=Math.min(near,G[0].position.distanceTo(G[1].position))
   if(k>5&&k<9||k>20&&k<24){const w=busy.pair.on,[y,z]=w.host.role===0?[w.host.g,w.guest.g]:[w.guest.g,w.host.g],a=k<9?y:z,b=k<9?z:y
     if(i%20===0){a.updateWorldMatrix(true,true);b.updateWorldMatrix(true,true)
       const bill=a.userData.head.localToWorld(new T.Vector3(0,-.03,.26)),h=b.userData.head.getWorldPosition(new T.Vector3()),n=b.userData.neck.getWorldPosition(new T.Vector3()),line=new T.Line3(n,h).closestPointToPoint(bill,true,new T.Vector3())
       const q=k<9?0:1;reach[q]=Math.min(reach[q],bill.distanceTo(line));apart=Math.max(apart,bill.distanceTo(line))}}
 }
 console.log('Condor pair: meetings',meets,'nearest',near.toFixed(2),'bill to neck',reach.map(v=>v.toFixed(2)).join(),'to',apart.toFixed(2),'largest step',step.toFixed(3),'head',head.toFixed(3))
 assert(meets>=4&&near>.6&&apart<.24&&step<.2&&head<.03,'condors preen each other')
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

// Exercise both real landing surfaces in the marsh and a whole return trip.
const [pond,water]=require('../wild-walk/map.json').water[3]
const count=m.ACTORS.size
m.basecampMarsh()
const marsh=[...m.ACTORS].slice(count)
assert.equal(marsh.length,6)
const trips=marsh.map((a,i)=>{
 const g=a.g
 assert.equal(g.userData.legs.length,4)
 // Two wood and three spotted turtles, the second starting on the first one's shell, then the crocodilian.
 g.updateMatrixWorld(true)
 const top=water+[.358,.4365,.3715,.401,.3138,.044][i]
 const lowest=Math.min(...g.userData.legs.map(l=>bounds(l).min.y))
 assert(Math.abs(lowest-top)<.022,'feet on basking surface '+i+': '+(lowest-top))
 return {a,origin:g.position.clone(),entered:false,returned:false,paddled:false}
})
// All together, because turtles wait for one another.
for(let tick=0;tick<9000;tick++){
 for(const {a} of trips)a.brain(a,tick*.1,.1)
 for(const q of trips){
   const {x,y,z}=q.a.g.position
   assert(m.inside(x,z,pond),'outside pond at '+x+', '+z)
   if(y<water){
     q.entered=true
     if(Math.abs(q.a.g.userData.legs[0].rotation.y)>.5)q.paddled=true
   }
   if(q.entered&&q.origin.distanceTo(q.a.g.position)<.001)q.returned=true
 }
}
trips.forEach((q,i)=>assert(q.entered&&q.paddled&&q.returned,'move off basking surface and return '+i))
check('Wood turtle',size(build('basecampTurtle',0,0,0,0)).z,.26,.32)
check('Spotted turtle',size(build('basecampTurtle',0,0,0,0,true)).z,.14,.18)
check('Basecamp crocodilian',size(build('basecampCrocodile',0,0,0,0)).z,2.3,2.5)
check('Cichlid',size(build('westAfricaCichlid',0,0,0,0,'#657f89')).z,.19,.23)
for(const [kind,min,max] of [['macaw',.81,.915],['rock',.27,.32],['motmot',.38,.48],['oropendola',.33,.46],['golden',.275,.301],['bishop',.1,.12],['turaco',.38,.43],['goaway',.44,.54],['toucan',.55,.63],['weaver',.13,.18],['hornbill',.49,.62],['starling',.19,.23]]){
 const bird=perched=>build('aviaryBird',0,1.8,0,0,'#503a24','#298a5e','#dd9a1d',0,perched,kind)
 const g=bird(false),b=bird(true)
 check(kind+' length',size(g).z,min,max)
 assert(Math.abs(size(b).z-size(g).z)<.002)
 // Measure the bird on its own. The branch and post stay in the scenery.
 const seated=m.perchedBird(.7,1.45,.4,.83,'#503a24','#298a5e',null,0,kind)
 const root=seated.g,pose=root.quaternion.clone(),foot=1.45-.052*root.scale.x
 let left=0,right=0
 for(let j=0;j<100;j++){
   seated.brain(seated,j*.2,.2)
   const yaw=root.userData.head.rotation.y
   left=Math.min(left,yaw);right=Math.max(right,yaw)
   assert(root.quaternion.equals(pose),'Body rotated on the branch '+kind)
   if(j%10===0)assert(Math.abs(bounds(root).min.y-foot)<.003,'Foot left branch '+kind)
 }
 assert(left<-.4&&right>.4,'No independent head turns '+kind)
 assert(size(b).x<size(g).x*.4,'Perch included in animal width '+kind)
 if(kind==='macaw')check('Macaw span',size(g).x,1.04,1.14)
 const tick=m.flitter(g,[[-6,-6],[6,-6],[6,6],[-6,6]],4)
 let fly=false,rest=false
 for(let i=0;i<200;i++){
   tick({seed:1},i*.05,.05)
   const w=g.userData.legs[0]
   if(w.scale.x===1)fly=true
   if(fly&&w.scale.x<1){
     assert(Math.abs(bounds(g).min.y-(g.position.y-.052*g.scale.y))<.01,'landed with feet on branch '+kind)
     rest=true;break
   }
 }
 assert(fly&&rest)
}

// Close branch at Scripps. Wait, take off and return to the same support.
{
 const g=build('aviaryBird',0,1.8,0,0,'#503a24','#298a5e',null,0,false,'turaco')
 const start=g.position.clone(),tick=m.flitter(g,[[2,-6],[10,-6],[10,6],[2,6]],5,true)
 let flew=false,returned=false
 for(let i=0;i<700;i++){
   tick({seed:1},i*.05,.05)
   const distance=g.position.distanceTo(start)
   if(i<200)assert.equal(distance,0)
   if(distance>2)flew=true
   if(flew&&distance<.001&&g.userData.legs[0].scale.x<1){returned=true;break}
 }
 assert(returned,'Turaco never flew back to its branch')
}

// Exercise the real water build separately from the tile lifecycle. No rail
// geometry here, so the final map seed depends only on water generation.
{
 const hooks=[],map=require('../wild-walk/map.json'),lagoonScene=new T.Scene()
 let tickSeed=47
 const clockRandom=Object.create(Math)
 clockRandom.random=()=>((tickSeed=(Math.imul(1664525,tickSeed)+1013904223)>>>0)/4294967296)
 const rig=vm.runInNewContext([
   read('../js/earth-motion'),
   section(walk,'let seed=','function animal('),
   section(walk,'function H(','\nfunction '),
   section(walk,'function inside(','\nfunction '),
   section(life,'const ACTORS=','const habitatDate='),
   section(life,'function insideBy(','\nfunction '),
   section(life,'function roamer(','function roam(build'),
   section(life,'function roam(build','\nfunction '),
   section(life,'function lifeTick(','function insideBy('),
   section(life,'const wrapA=','\n'),
   section(life,'const FLAMINGO_LAGOON','// Scripps Aviary:'),
   section(read('grounds'),'const lagoonStarts=','function barrier('),
   read('path-plunge'),
   `;({
     water(){seed=38;waterAndFences();return seed},
     build(){seed=577261;tileActors=[];AREA_HOOKS[0][2]();return tileActors},
     get seed(){return seed},lifeTick,dropActors,ACTORS,lagoonStarts,lagoonFooting
   })`
 ].join('\n'),{Math:clockRandom,T,V:T.Vector3,scene:lagoonScene,pi:Math.PI,data:{...map,rails:[]},
   shadeClock:{value:0},exhibitDay:{value:1},
   heights:new Uint16Array(fs.readFileSync(__dirname+'/../wild-walk/ground.bin').buffer),
   AREA_HOOKS:hooks,lifeCam:null,busesMade:true,visitorsMade:true,hummersMade:true,fliesMade:true,lizardsMade:true,skyMade:true,trunkGap:()=>Infinity,barrier(){},cpu:false,gameHost:null,detail:x=>x})
 assert.equal(rig.water(),1824730819,'unchanged seed after water decoration')
 assert.equal(rig.lagoonStarts.length,12)
 assert.equal(rig.ACTORS.size,0)
 assert(lagoonScene.children.filter(o=>o.isMesh)[4].geometry.attributes.position.count<2000,
   'water mesh must contain only water, sand and ripples')
 assert(Math.abs(rig.lagoonFooting(102,266.7)-(map.water[4][1]+.3))<1e-6)
 assert(rig.lagoonFooting(102,271)<map.water[4][1])
 let starts
 for(let pass=0;pass<2;pass++){
   const birds=rig.build()
   assert.equal(rig.seed,1979439969,'unchanged seed after tile flock')
   assert.equal(birds.length,22)
   const positions=birds.map(({g})=>g.position.toArray())
   if(starts)assert.deepEqual(positions,starts)
   starts=positions
   for(const {g} of birds){
     const {x,y,z}=g.position
     assert.equal(y,rig.lagoonFooting(x,z))
     assert.equal(typeof g.userData.curve,'function')
     assert(m.inside(x,z,map.water[4][0]))
   }
   const camera={position:new T.Vector3(100,90,265)}
   for(const t of [6,5.9,6.1])rig.lifeTick(t,camera)
   for(const bird of birds)assert(Number.isFinite(bounds(bird.g).getCenter(new T.Vector3()).y),'lagoon pose after out-of-order animation frame')
   const events=new Set(),bout={stages:new Set(),bite:9,gap:[9,0]}
   for(let j=0;j<(pass?100:3600);j++)for(const bird of birds){
     bird.brain(bird,j*.1,.1)
     const {x,y,z}=bird.g.position
     assert(Math.abs(y-rig.lagoonFooting(x,z))<=.00001)
     // Two neighbours square up, jab at each other's heads without closing in, and part.
     const q=bird.sq
     if(q){
       bout.stages.add(q.stage)
       if(q.stage==='fight'){
         const other=q.birds[q.birds[0]===bird?1:0],d=bird.g.position.distanceTo(other.g.position)
         bout.gap=[Math.min(bout.gap[0],d),Math.max(bout.gap[1],d)]
         bird.g.updateMatrixWorld(true);other.g.updateMatrixWorld(true)
         bout.bite=Math.min(bout.bite,bird.g.userData.skull.localToWorld(new T.Vector3(0,-.02,.14)).distanceTo(other.g.userData.skull.getWorldPosition(new T.Vector3())))
         events.add('squabble')
       }
     }
     if(j%10===0){
       const u=bird.g.userData
       bird.g.updateMatrixWorld(true)
       assert(u.legs.every(l=>Number.isFinite(l.userData.foot.matrixWorld.elements[13])))
       if(bird.sk>.95)events.add('march')
       if(bird.lg===1)events.add('fold')
       if(Math.abs(u.wings[0].rotation.y)>1.05)events.add('salute')
       if(bird.fd===1){
         const tip=u.skull.localToWorld(new T.Vector3(0,-.075,.166))
         assert(tip.y<map.water[4][1]&&tip.y>rig.lagoonFooting(tip.x,tip.z),'feeding bill above bed and below water')
         events.add('feed')
       }
     }
   }
   if(!pass)assert.deepEqual([...events].sort(),['feed','fold','march','salute','squabble'])
   if(!pass){
     assert.deepEqual([...bout.stages].sort(),['fight','meet','part','threat'])
     assert(bout.gap[0]>1.6&&bout.gap[1]<1.85&&bout.bite<.35,'squabbling flamingos stand off and jab at the head')
     console.log('Flamingo squabble: apart',bout.gap.map(v=>v.toFixed(2)).join('-'),'m, bill to head',bout.bite.toFixed(2),'m')
   }
   rig.dropActors(birds)
   assert.equal(rig.ACTORS.size,0)
 }
 console.log('22 live lagoon flamingos, stable seeds, sand contact and clean tile reload')
}

// Simulate walkers and divers against the actual Cape Fynbos terrain.
{
 const data=require('../wild-walk/map.json'),[pool,lvl]=data.water[7]
 const heights=new Uint16Array(fs.readFileSync(__dirname+'/../wild-walk/ground.bin').buffer)
 const original=heights.slice(),random=Object.create(Math)
 let k=365
 random.random=()=>((k=(Math.imul(1664525,k)+1013904223)>>>0)/4294967296)
 const rig=vm.runInNewContext([
   read('../js/earth-motion'),section(walk,'let seed=','function animal('),
   section(walk,'function H(','\nfunction '),section(walk,'function inside(','\nfunction '),
   section(life,'const ACTORS=','function dropActors('),section(life,'function insideBy(','\nfunction '),
   section(life,'function roamer(','function legsOf('),
   section(life,'function penguinPlumage(','// Elephant Odyssey: a small herd'),
   section(areas,'function capeFynbosDepth(','// Gorilla Tropics'),
   ';capeFynbosDepth();capeFynbos(data.blocks[116]);AREA_HOOKS[0][2]();({H,ACTORS,inside,penguinShore})'
 ].join('\n'),{Math:random,T,V:T.Vector3,data,heights,scene:new T.Scene(),cpu:false,gameHost:null,detail:x=>x,
   AREA_HOOKS:[],trunkGap:()=>Infinity,lifeCam:null,habitatClock:()=>({hour:14}),glassRun(){},perimeter(){},keeperFeed(){},trailSolids:{},
   wrapA:x=>Math.atan2(Math.sin(x),Math.cos(x))})
 for(let i=0;i<original.length;i++)if(heights[i]!==original[i])
   assert(rig.inside(i%1001-480,Math.floor(i/1001)-300,pool),'preserve the path and dry bank')
 const birds=[...rig.ACTORS],swimmers=birds.filter(a=>a.g.userData.ring)
 assert.equal(swimmers.length,4)
 assert.equal(birds.length,10)
 const distance=new Map(swimmers.map(a=>[a,0]))
 let dived=false
 for(let j=0;j<600;j++)for(const bird of birds){
   const p=bird.g.position,ox=p.x,oz=p.z
   bird.brain(bird,j*.05,.05)
   const {x,y,z}=p
   if(distance.has(bird)){
     assert(rig.inside(x,z,pool)&&!rig.inside(x,z,rig.penguinShore),'swimmer in pool')
     assert(y>rig.H(x,z)+.14,'diver above pool bed')
     distance.set(bird,distance.get(bird)+Math.hypot(ox-x,oz-z))
     if(y<lvl-.5)dived=true
   }else{
     assert(rig.inside(x,z,rig.penguinShore),'walker on beach')
     assert(Math.abs(y-Math.max(rig.H(x,z),lvl+.15))<.01)
   }
 }
 assert(dived&&[...distance.values()].every(d=>d>15),'swim past glass without sticking at shore')
 console.log('Cape Fynbos beach and pool, 6 walkers and 4 swimmers, 30 simulated seconds')
}

// HG Virtual Tour 05:17–05:19, sign beside the Outback mesh.
// https://www.australiangeographic.com.au/fact-file/gouldian-finch/
// https://australian.museum/learn/animals/birds/wompoo-fruit-dove/
// https://birdlife.org.au/bird-profiles/crested-pigeon/
{
 const profiles={gouldian:[.12,.14],wompoo:[.35,.45],crested:[.30,.35]}
 for(const [kind,[min,max]] of Object.entries(profiles)){
   const bird=perched=>build('aviaryBird',0,0,0,0,null,null,null,0,perched,kind)
   const flying=bird(false),seated=bird(true)
   check(kind+' bill to tail',size(seated).z,min,max)
   assert(Math.abs(size(flying).z-size(seated).z)<.001)
   if(kind==='gouldian')check('Gouldian finch span',size(flying).x,.20,.22)
 }
 // Exercise the production area hook. Compare the feet to the actual
 // level twigs placed by the enclosure builder on the terrain grid.
 const stage=vm.runInNewContext([
   read('../js/earth-motion'),section(walk,'function H(','\nfunction '),source,
   section(read('landmarks'),'function outbackBirds(','\nfunction '),
   `const draw=L,twigs=[]
   L=(parent,color,a,b,r,...args)=>{
     if(color==='#73553d'){
       const center=new V(...a).lerp(new V(...b),.5)
       center.y+=r
       twigs.push(parent.localToWorld(center))
     }
     return draw(parent,color,a,b,r,...args)
   }
   outbackBirds()
   AREA_HOOKS[0][2]()
   ;({twigs,ACTORS,H})`
 ].join('\n'),{T,V:T.Vector3,pi:Math.PI,S:Math.sin,C:Math.cos,scene:new T.Scene(),
   heights:new Uint16Array(fs.readFileSync(__dirname+'/../wild-walk/ground.bin').buffer),
   cpu:false,gameHost:null,detail:x=>x,AREA_HOOKS:[],trailSolids:{},northNet(){},placard(){}})
 assert.equal(stage.twigs.length,6)
 assert.deepEqual([...stage.ACTORS].map(a=>a.g.userData.kind).sort(),Object.keys(profiles).sort())
 for(const bird of stage.ACTORS){
   const g=bird.g,{kind,toes,mantle,legs}=g.userData
   let flights=0,landings=0,airborne=false
   const stops=new Set()
   for(let j=0;j<900&&landings<2;j++){
     const oldX=g.position.x,oldZ=g.position.z
     bird.brain(bird,j*.02,.02)
     const {x,y,z}=g.position
     assert(x>165.2&&x<169&&z>65.4&&z<79.6&&y>stage.H(x,z)+.65,kind+' clears the net and feeder')
     if(!mantle.visible){
       if(!airborne)flights++
       airborne=true
       assert((x-oldX)*Math.sin(g.rotation.y)+(z-oldZ)*Math.cos(g.rotation.y)>0,kind+' flies forward')
       assert(legs.every(w=>w.visible)&&toes.rotation.x>=0)
     }else{
       if(airborne)landings++
       airborne=false
       assert(legs.every(w=>!w.visible)&&toes.rotation.x===0)
       const twig=stage.twigs.find(t=>Math.hypot(x-t.x,z-t.z)<.001)
       assert(twig,kind+' reached branch')
       stops.add(twig)
       g.updateMatrixWorld(true)
       assert(Math.abs(bounds(toes).min.y-twig.y)<.002,kind+' foot contact')
     }
   }
   assert.equal(flights,2)
   assert.equal(landings,2)
   assert.equal(stops.size,2)
 }
 console.log('Three Outback birds landed on both of their own perches')
}
