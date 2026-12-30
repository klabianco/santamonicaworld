// Measure actual baked vertices in metres, with the same pivots the walk uses.
// The long simulations run as separate processes side by side. ZOO_PART=main, zebra or peccary runs one alone.
const PARTS=['main','zebra','peccary'],PART=process.env.ZOO_PART,part=p=>PART===p
if(!PART){
 const {spawn}=require('node:child_process')
 for(const p of PARTS){let out='';const c=spawn(process.execPath,[__filename],{env:{...process.env,ZOO_PART:p}});c.stdout.on('data',d=>out+=d);c.stderr.on('data',d=>out+=d)
   c.on('close',(code,signal)=>{process.stdout.write(out);if(code!==0){console.log('FAILED part '+p,code,signal||'');process.exitCode=1}})}
 return
}
if(!PARTS.includes(PART))throw Error('Unknown ZOO_PART '+PART)
const assert=require('node:assert/strict')
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm')
const read=f=>fs.readFileSync(path.join(__dirname,'../wild-walk',f+'.js'),'utf8')
const walk=read('walk'),areas=read('areas'),context=vm.createContext({assert,console})
vm.runInContext(read('three'),context)
vm.runInContext(`
const T=THREE,V=T.Vector3,scene=new T.Scene(),pi=Math.PI,tau=2*pi,C=Math.cos,S=Math.sin,cpu=true,gameHost=null,AREA_HOOKS=[],GiraffeView={rim:[]}
function detail(m){return m}
function H(){return 0}
${walk.slice(walk.indexOf('let seed='),walk.indexOf('function animal('))}
${read('life')}
${areas.slice(areas.indexOf('const tamarinTailPath='),areas.indexOf('// Parker Aviary ('))}
`,context)
if(part('main'))vm.runInContext(`
function measure(label,g,ground=true){
 bake(g)
 const box=new T.Box3().setFromObject(g,true),size=box.getSize(new V())
 const body=g.userData.body||g.userData.rig||g
 const torso=new T.Box3().setFromObject(body.children.find(m=>m.isMesh),true)
 const dims={height:size.y,length:size.z,width:size.x,floor:box.min.y,back:torso.max.y}
 console.log(label,...Object.values(dims).map(x=>x.toFixed(3)))
 assert.ok(Object.values(dims).every(Number.isFinite),label+' geometry')
 if(ground)assert.ok(Math.abs(dims.floor)<.012,label+' ground')
 return dims
}
function check(n,min,max){assert.ok(n>=min&&n<=max,n+' outside '+min+'..'+max)}
console.log('animal height length width floor back')
for(const [kind,min,max] of [['zebra',1.3,1.5],['eland',1.6,1.8],['gazelle',.8,.92],['soemmerring',.8,.92]]){
 const animal=hoofedActor(0,0,kind,0)
 check(measure(kind,animal).back,min,max)
 animal.userData.head.rotation.x=1.9
 const nose=new T.Box3().setFromObject(animal.userData.head,true)
 check(nose.min.y,-.01,.05)
}
check(measure('okapi',okapiActor(0,0,0)).back,1.45,1.57)
// Sweep the same opposing diagonal swings used by roamer. Verify baked
// sole vertices after pitch and global foal scaling, independent of the solver.
// An okapi's tongue wipes over its eye and reaches its ear, then goes away; its ears turn separately.
for(const seed of [1,8]){
 const o=okapiActor(0,0,0),u=o.userData,a={seed},sd=seed>4.5?1:-1,tip=new THREE.Vector3(),q=new THREE.Vector3();u.gr=.01
 let eye=9,ear=9,split=0,n=0
 for(let i=0;i<60*8.5;i++){okapiGroom(o,i/60,1/60,'look',a);if(!u.tongue[7].visible)continue
   o.updateMatrixWorld(true);u.tongue[7].localToWorld(tip.set(0,0,1));eye=Math.min(eye,tip.distanceTo(u.head.localToWorld(q.set(sd*.147,.574,.416))));ear=Math.min(ear,tip.distanceTo(u.head.localToWorld(q.set(sd*.069,.645,.271))))}
 assert.ok(eye<.03&&ear<.13,'okapi tongue reach '+eye+' '+ear)
 okapiGroom(o,9,1/60,'walk',a);assert.ok(u.tongue.every(p=>!p.visible),'tongue left out')
 for(let i=0;i<60*120;i++){okapiEars(o,i/60,1/60,'look');const [l,r]=u.ears.map(e=>Math.abs(e.rotation.y));assert.ok(Number.isFinite(l+r)&&l<2.9&&r<2.9);n++;if(Math.abs(l-r)>.8)split++}
 assert.ok(split/n>.2&&split/n<.8,'okapi ears '+split/n)
}
for(const [animal,swing,scale] of [[okapiActor(0,0,0),.35,1],[hoofedActor(0,0,'zebra',0),.32,1],[hoofedActor(0,0,'zebra',0),.36,.62]]){
 bake(animal);animal.scale.setScalar(scale)
 for(let step=0;step<=24;step++){
   const phase=step*tau/24
   animal.userData.legs.forEach((leg,i)=>leg.rotation.x=swing*S(phase+(i===0||i===3?0:pi)))
   plantHooves(animal);animal.updateMatrixWorld(true)
   const soles=animal.userData.legs.map(leg=>new T.Box3().setFromObject(leg,true).min.y)
   check(Math.min(...soles),-.003,.003)
   check(Math.max(...soles),-.003,.032)
 }
}
const tapir=measure('tapir',tapirActor(0,0,0))
check(tapir.length,1.9,2.4);check(tapir.back,.8,1)
check(measure('camel',camelActor(0,0,0)).length,2.2,3.4)
measure('ibex',ibexActor(0,0,0,true))
const wombat=wombatActor(0,0,0)
check(measure('wombat',wombat).length,.735,.83)
wombat.userData.ww='flop';wombat.userData.wd=5
wombatLife(wombat,0,.5,'look')
wombatLife(wombat,.6,.1,'walk')
assert.ok(wombat.userData.legs.every(l=>l.rotation.z===0))
for(let pass=0;pass<2;pass++){
 const mother=koalaActor(0,0,0,0,true),male=koalaActor(0,0,0,0,false,true)
 check(measure('koala',koalaActor(0,0,0,0),false).height,.6,.81)
 assert.ok(mother.userData.joey&&male.userData.male&&!male.userData.joey)
 joeyLife(mother,1,1,true)
 check(mother.userData.joey.rotation.x,.59,.61)
 check(measure('koala with joey',mother,false).width,.48,.69)
 measure('male koala',male,false)
}
for(const scale of [.8,.9,.95,1,1.1]){
 const kangaroo=kangarooActor(0,0,0,scale),state={seed:1,kx:0,kz:0,hd:0}
 measure('kangaroo',kangaroo)
 let highest=0
 for(let i=1;i<=48;i++){
   kangaroo.position.z=i*1.25*scale/48
   kangarooLife(kangaroo,i/90,1/90,'walk',state)
   const floor=new T.Box3().setFromObject(kangaroo,true).min.y
   highest=Math.max(highest,floor)
   assert.ok(floor>-.045,'buried kangaroo foot or tail '+floor)
 }
 check(highest/scale,.24,.41)
}
const gorilla=apeActor(0,0,0,1.05,true)
check(measure('silverback',gorilla).width,.7,1)
const bonobo=apeActor(0,0,0,.62,false,true)
check(measure('bonobo',bonobo).length,.83,.95)
// The play pose lays the hand across the eyes, just ahead of the brow.
{const u=bonobo.userData,arm=u.legs[1]
 arm.rotation.set(...HAND_ON_EYES[0]);arm.userData.forearm.rotation.set(...HAND_ON_EYES[1]);bonobo.updateMatrixWorld(true)
 const hand=arm.userData.forearm.localToWorld(new V(-.067,-.575,.193)),eyes=u.head.localToWorld(new V(0,.067,.42))
 check(hand.distanceTo(eyes)/bonobo.scale.x,.02,.14)
 arm.rotation.set(0,0,0);arm.userData.forearm.rotation.set(0,0,0)}
const female=apeActor(0,0,0,.82,false)
babyOnBack(female);measure('female with infant',female)
const infant=new T.Box3().setFromObject(female.userData.baby,true)
const motherTorso=new T.Box3().setFromObject(female.userData.body.children.find(m=>m.isMesh),true)
assert.ok(infant.intersectsBox(motherTorso))
for(const s of [.8,.84,.55])measure('gorilla',apeActor(0,0,0,s,false))
measure('peccary',pigActor(0,0,0,'#6f675c','#d8cdb8',false))
measure('warty pig',pigActor(0,0,0,'#2e2a27','#d8cdb8',true))
const devil=devilActor(0,0,0)
check(measure('devil',devil).length,.81,.92)
const tail=new T.Box3().setFromObject(devil.userData.tail,true)
const rump=new T.Box3().setFromObject(devil.children.find(m=>m.isMesh),true)
const head=new T.Box3().setFromObject(devil.userData.head,true)
check(head.max.z-rump.min.z,.57,.65)
check(rump.min.z-tail.min.z,.24,.26)
devil.userData.dn=0;devilLife(devil,1,1,'look')
assert.ok(devil.userData.jaw.rotation.x>1)
devilLife(devil,3,2,'walk')
check(devil.userData.jaw.rotation.x,-.01,.01)
for(const [female,scale] of [[false,1],[true,.95],[true,.7]]){
 const gibbon=gibbonActor(0,0,0,female,scale)
 measure('gibbon',gibbon,false)
 const torso=new T.Box3().setFromObject(gibbon.userData.rig.children.find(m=>m.isMesh),true)
 for(const part of [gibbon.userData.head,...gibbon.userData.arms,...gibbon.userData.lgs]){
   const contact=new T.Box3().setFromObject(part,true).intersect(torso)
   assert.ok(!contact.isEmpty()&&contact.max.y-contact.min.y>.006,'gap at gibbon limb or neck')
 }
}
// A gibbon swinging along a rope keeps its hand on it, flies between holds and never jumps.
for(const [scale,to] of [[1,[4,4.5,6]],[.7,[0,3.6,5]],[.95,[1,4.2,1]]]){
 const g=gibbonActor(0,0,0,false,scale),from=[0,4.2,0],q=gibbonRoute(from,to,scale),u=g.userData
 const rope=new T.Line3(new V(0,5.1,0),new V(to[0],to[1]+.9,to[2])),spot=new V(),near=new V(),hip=new V(),last=new V()
 let flights=0,was=false,top=0
 for(let i=0;i<=q.time*120;i++){
   const air=gibbonSwing(g,q,i/120);g.updateMatrixWorld(true)
   const gap=Math.min(...u.arms.map(l=>{l.localToWorld(spot.set(0,-.6,.02));rope.closestPointToPoint(spot,true,near);return spot.distanceTo(near)}))
   if(!air)check(gap,0,.09)
   if(air&&!was)flights++
   was=air
   u.rig.localToWorld(hip.set(0,-.75,0))
   if(i)top=Math.max(top,hip.distanceTo(last)*120)
   last.copy(hip)
 }
 console.log('gibbon rope',q.len.toFixed(2),'m swing',q.step.toFixed(2),'m top speed',top.toFixed(1),'m/s')
 assert.equal(flights,q.n-1);check(q.step,0,3);check(top,1,7.5)
}
// Running along the top of the rope: the standing foot stays put on it, and the arms are held out.
for(const [scale,to] of [[1,[4,4.5,6]],[.7,[0,3.6,5]],[.95,[1,4.2,1]]]){
 const g=gibbonActor(0,0,0,false,scale),from=[0,4.2,0],q=gibbonWalkRoute(from,to,scale),u=g.userData
 const rope=new T.Line3(new V(0,5.1,0),new V(to[0],to[1]+.9,to[2])),spot=new V(),near=new V(),hip=new V(),last=new V(),feet=[new V(),new V()]
 let top=0,worst=0,slip=0,frames=0
 for(let i=0;i<=q.time*120;i++){
   gibbonWalk(g,q,i/120,i/120);g.updateMatrixWorld(true)
   let low=9,moved=9
   u.lgs.forEach((l,j)=>{l.localToWorld(spot.set(0,-.325,0));rope.closestPointToPoint(spot,true,near);low=Math.min(low,spot.distanceTo(near));moved=Math.min(moved,spot.distanceTo(feet[j]));feet[j].copy(spot)})
   worst=Math.max(worst,low)
   u.rig.localToWorld(hip.set(0,-.75,0))
   if(i){top=Math.max(top,hip.distanceTo(last)*120);if(i>80&&i<q.time*120-80){slip+=moved;frames++}}
   last.copy(hip)
   for(const l of u.arms){l.localToWorld(spot.set(0,-.6,.02));l.localToWorld(near.set(0,0,0));assert.ok(spot.y>near.y,'arms out')}
 }
 console.log('gibbon on foot',q.len.toFixed(2),'m top speed',top.toFixed(2),'m/s foot off rope',worst.toFixed(3),'m slip',(slip/frames*120).toFixed(2),'m/s')
 check(worst,0,.07);check(top,.8,2.2);if(frames>60)check(slip/frames*120,0,.35)
}
measure('macaque',macaqueActor(0,0,0))
measure('swamp monkey',macaqueActor(0,0,0,'#76735a','#a9a688',.62))
const tamarin=tamarinActor(0,0,0)
measure('tamarin',tamarin,false)
for(let i=0;i<=24;i++){
 tamarinStep(tamarin.userData,i?.19/24:0)
 tamarin.updateMatrixWorld(true)
 const feet=tamarin.userData.legs.map(l=>new T.Box3().setFromObject(l,true).min.y)
 check(Math.min(...feet),-.006,.004)
}
const maleBaboon=measure('baboon',baboonActor(0,0,0,0,'male'))
const femaleBaboon=measure('female baboon',baboonActor(0,0,0,0,'female'))
assert.ok(femaleBaboon.length<maleBaboon.length*.9)
measure('gelada',baboonActor(0,0,0,0,'gelada'))
measure('klipspringer',klipActor(0,0,0,0))
measure('hyrax',hyraxActor(0,0,0,0))
measure('prairie dog',prairieDogActor(0,0,0,0))
measure('squirrel',squirrelActor(0,0,0))
const sloth=slothActor(0,0,0)
check(measure('sloth',sloth,false).length,.54,.74)
// All four hooks reach around a 6 cm radius horizontal rail at rest.
for(const leg of sloth.userData.lmb){
 const top=new T.Box3().setFromObject(leg,true)
 check(top.max.y,.06,.09)
 assert.ok(top.min.x<0&&top.max.x>0)
}
measure('sifaka',lemurActor(0,0,0,0,'sifaka'),false)
const ring=lemurActor(0,0,0,0,'ring')
measure('lemur',ring)
check(new T.Box3().setFromObject(ring.userData.body,true).getSize(new V()).z,.38,.46)
globalThis.stir=()=>{};Math.random=()=>.5
// A screenshot tick can precede delivery of an earlier frame timestamp.
// Running the sleep blend backwards used to poison the entire troop.
for(const [x,z,a,size,m,baby] of gorillaStarts){
 const g=apeActor(x,z,a,size,m)
 if(baby)babyOnBack(g)
 const brain=apeLife(m,true),state={seed:3}
 for(const dt of [-.01,0,.016,.1]){
   brain(g,1,dt,'look',state)
   assert.ok(Number.isFinite(new T.Box3().setFromObject(g,true).getCenter(new V()).y))
 }
}
const state={},display=apeLife(true,false)
for(let i=0;i<2750;i++){
 display(gorilla,i*.1,.1,'look',state)
 if(gorilla.userData.body.rotation.x<=-1.24)break
}
check(measure('standing',gorilla).height,1.50,1.76)
`,context)
// Build the active exhibit on its mapped footprint to check both veranda
// bays. Check sight lines against the opaque roof, trunks and rails.
context.map=require('../wild-walk/map.json')
vm.runInContext(`
const EarthMotion={wall(){},addPackSolid(){}},trailSolids=[]
${walk.slice(walk.indexOf('function inside('),walk.indexOf('// Reject distant segments'))}
`,context)
if(part('main'))vm.runInContext(`
${areas.slice(areas.indexOf('function koalaCenter('),areas.indexOf('function koala('))}
${areas.match(/const GORILLA_YARD=.*/)[0]}
for(const [x,z] of [...gorillaStarts,...gorillaBrowse])assert.ok(insideBy(x,z,GORILLA_YARD,1),'outside gorilla bank '+x+' '+z)
const prior=new Set(ACTORS)
const koalaStart=koalaLife,perches=new Map()
koalaLife=(g,tree,trees)=>{perches.set(g,tree);return koalaStart(g,tree,trees)}
koalaCenter([map.blocks[35][0],8])
koalaLife=koalaStart
bake(scene)
const family=[...ACTORS].filter(a=>!prior.has(a))
assert.equal(family.length,4)
for(const a of family.slice(0,2)){
 const pos=a.g.position,eye=new V(pos.x+3.03,1.65,pos.z+3.36)
 const at=pos.clone().add(new V(0,.433,0)),v=at.clone().sub(eye)
 const ray=new T.Raycaster(eye,v.clone().normalize(),0,v.length()-.14)
 const exhibit=scene.children.filter(m=>m.isMesh)
 assert.equal(ray.intersectObjects(exhibit,false).length,0,'blocked view through veranda')
 check(pos.y,1.5,1.65)
}
assert.ok(family[0].g.userData.joey&&family[1].g.userData.male)
// Exercise the real angled branch from its lower fork, up and back again.
{
 const male=family[1],g=male.g,u=g.userData,tree=perches.get(g),random=Math.random
 let samples=0,up=false,back=false,maxGap=-1
 Math.random=()=>.61
 try{
   for(let i=0;i<600;i++){
     male.brain(male,i*.05,.05)
     if(i===40){
       assert(u.browse.visible)
       const mouth=u.head.localToWorld(new V(0,-.01,.178))
       u.browse.updateWorldMatrix(true,true)
       assert(new T.Box3().setFromObject(u.browse,true).distanceToPoint(mouth)<.01,'leaves out of reach')
     }
     const step=(g.position.y-tree.fork[1])/(tree.up[1]-tree.fork[1])
     if(step>.999)up=true
     if(up&&step<.001){back=true;break}
     if(step<.01||step>.99)continue
     assert(!u.browse.visible)
     const paws=[...u.arms,...u.feet].map((leg,k)=>{
       const paw=leg.localToWorld(new V((k%2?-1:1)*.081,k<2?-.12:-.1,.22))
       return tree.stem.closestPointToPoint(paw,true,new V()).distanceTo(paw)-.111
     })
     maxGap=Math.max(maxGap,Math.min(paws[0],paws[1]),Math.min(paws[2],paws[3]))
     samples++
   }
 }finally{Math.random=random}
 assert(back&&samples>120,'missing climb or return')
 assert(maxGap<.04,'gripping paws miss branch '+maxGap)
 console.log('Koala branch contact over '+samples+' samples, largest gripping paw centre gap '+maxGap.toFixed(3)+' m')
}
// The silverback drums, charges a short way over clear ground, slaps it and sits. No pose may snap.
{
 const [x,z,a,s]=gorillaStarts[0],g=apeActor(x,z,a,s,true),u=g.userData,state={seed:3},random=Math.random,gap=trunkGap;bake(scene);u.yard=GORILLA_YARD
 Math.random=()=>.5;trunkGap=()=>9
 const life=apeLife(true,false),from=new V(),last=g.position.clone();let pop=0,old=0,step=0,ran=0,slapped=0,low=9,sat=9,drummed=false
 for(let i=0;i<60*200;i++){
   life(g,i/60,1/60,'look',state)
   if(i>200)pop=Math.max(pop,Math.abs(u.body.rotation.x-old));old=u.body.rotation.x
   if(u.body.rotation.x<-1.2)drummed=true
   if(!u.charge)from.copy(ran?from:g.position);else{ran=g.position.distanceTo(from);assert.ok(drummed&&insideBy(g.position.x,g.position.z,GORILLA_YARD,1.5));if(i%6===0){const y=new T.Box3().setFromObject(g,true).min.y;if(u.body.rotation.x>-.2)low=Math.min(low,y);else sat=Math.min(sat,y)}}
   if(u.slap&&ran)slapped++
   step=Math.max(step,g.position.distanceTo(last));last.copy(g.position)
 }
 Math.random=random;trunkGap=gap
 console.log('Silverback charge',ran.toFixed(2),'m, fastest',(step*60).toFixed(1),'m/s, largest pitch step',pop.toFixed(3),'lowest point',low.toFixed(3),'while still rising from its seat',sat.toFixed(3))
 assert.ok(ran>=2.8&&ran<5.7&&step*60<4.4&&slapped>90&&pop<.12&&low>-.06,'silverback charge')
 assert.ok(Math.abs(u.body.rotation.x+.75)<.02&&g.rotation.x===0,'does not sit down again')
 scene.remove(g)
}
// The joey bobs for leaves: three misses that push the sprig away, a fourth that gets it, and back to its mother's back.
{
 const g=koalaActor(0,0,0,0,true),u=g.userData,j=u.joey,at=j.position.clone(),seat=u.joeyBody.position.clone();bake(scene)
 let misses=0,away=false,jerk=0,far=0,old=0
 for(let i=0;i<=60*JOEY_MEAL;i++){
   const k=i/60;joeyBob(g,k,k,1/60)
   jerk=Math.max(jerk,Math.abs(j.rotation.x-old));old=j.rotation.x
   if(u.meal.a<-.35&&!away){misses++;away=true}if(u.meal.a>-.1)away=false
   if(k>7.5&&k<10.5&&i%15===0){
     g.updateWorldMatrix(true,true);assert.ok(u.sprig.visible)
     const nose=j.localToWorld(new V(0,-.03,.11));far=Math.max(far,new T.Box3().setFromObject(u.sprig,true).distanceToPoint(nose))
   }
 }
 for(let i=0;i<90;i++){u.arms[1].rotation.x*=.95}
 console.log('Koala joey: misses',misses,'leaf gap while chewing',far.toFixed(3),'largest nod per frame',jerk.toFixed(3))
 assert.equal(misses,3);assert.ok(far<.03&&jerk<.05,'joey misses its leaves')
 assert.ok(j.position.distanceTo(at)<.002&&u.joeyBody.position.distanceTo(seat)<.002,'joey does not settle back')
 scene.remove(g)
}
`,context)
// Earlier checks pin Math.random to one value. The behaviour runs below need varied but repeatable numbers.
// Later tests swap in simple yards. The peccary test puts the real fence functions back.
vm.runInContext('globalThis.REAL_YARD=[inside,insideBy]',context)
const seedRandom=n=>vm.runInContext(`{let k=${n};Math.random=()=>((k=k*16807%2147483647)/2147483647)}`,context)
seedRandom(+process.env.ZOO_SEED||2718)
// Geladas graze sitting down on their lawn and shuffle along without standing up. They never walk through each other.
if(part('main'))vm.runInContext(`{
 for(const a of [...ACTORS])ACTORS.delete(a)
 trunkGap=()=>9;inside=(x,z)=>Math.hypot(x,z)<12;insideBy=inside;lifeCam=null
 const lawn=[0,0,4.6,2.9],yard=[[-12,-12],[12,-12],[12,12],[-12,12],[-12,-12]]
 baboonTroop(yard,(x,z)=>Math.hypot(x,z)<11,[],[],[[8,0,'gelada'],[-8,2,'gelada'],[3,8,'gelada'],[0,-8,'gelada']],lawn)
 const L=[...ACTORS];assert.equal(L.length,4)
 const last=L.map(a=>a.g.position.clone());let sat=0,moved=0,near=9,plucks=0,together=0,flashes=0,bare=0;const lit=[0,0,0,0]
 for(let n=0;n<60*900;n++){
   let k=0
   L.forEach((a,i)=>{
     a.brain(a,n/60,1/60);const g=a.g,u=g.userData,step=g.position.distanceTo(last[i]);last[i].copy(g.position)
     assert.ok(step<.06,'gelada jumped '+step)
     if(u.low&&u.legs[2].position.y<.2){
       k++;sat++;moved+=step
       assert.ok(u.body.position.y<.3&&step<.02,'grazing gelada stays seated')
       assert.ok(Math.hypot(g.position.x/4.6,g.position.z/2.9)<1.1,'grazing on the lawn')
       if(u.blade.some(b=>b.visible))plucks++
     }
     const on=u.lids.visible;if(on){bare++;assert.ok(u.low,'eyelid flash away from a meal')}if(on&&!lit[i])flashes++;lit[i]=on
     for(let j=0;j<i;j++)near=Math.min(near,last[i].distanceTo(last[j]))
   })
   if(k>2)together++
 }
 console.log('Gelada grazing s',sat/60|0,'shuffled m',moved.toFixed(1),'three together s',together/60|0,'closest m',near.toFixed(2),'eyelid flashes',flashes)
 assert.ok(flashes>15&&bare/flashes>10&&bare/flashes<35,'gelada eyelid flash')
 assert.ok(sat>60*600&&moved>10&&plucks>5000&&together>60*60&&near>.3)
}`,context)
seedRandom(+process.env.ZOO_SEED||2718)
// Snow leopards go round the boulders, spring onto the big one and leap about 6 m down from it, over and over.
if(part('main'))vm.runInContext(`{
 for(const a of [...ACTORS])ACTORS.delete(a)
 inside=(x,z)=>Math.abs(x)<13&&Math.abs(z)<5;insideBy=(x,z,p,m)=>Math.abs(x)<13-m&&Math.abs(z)<5-m;globalThis.nearest=()=>({d:3})
 const yard=[[-13,-5],[13,-5],[13,5],[-13,5],[-13,-5]],rocks=[[0,.4,2.26],[-8,-2,1.2]]
 leapingCats(yard,[9,3,-2,0],'snow',{start:[5,2],rocks,firs:[[3,-4]],ramps:[]})
 const L=[...ACTORS];assert.equal(L.length,2)
 const last=L.map(a=>a.g.position.clone()),was=['',''],from=[];let leaps=0,since=0,gap=0,far=0,step=0,rock=9
 for(let n=0;n<60*1200;n++){since++;L.forEach((a,i)=>{
   a.brain(a,n/60,1/60);const g=a.g,p=g.position,s=g.userData.leap||'',d=p.distanceTo(last[i])
   assert.ok(Number.isFinite(p.lengthSq()+g.rotation.y),'snow leopard position')
   if(s==='down'&&was[i]!=='down')from[i]=[p.x,p.z]
   if(s==='land'&&was[i]==='down'){leaps++;gap=Math.max(gap,since);since=0;far=Math.max(far,Math.hypot(p.x-from[i][0],p.z-from[i][1]))}
   if(s||was[i])step=Math.max(step,d)
   if(!s&&p.y<.1)for(const [x,z,r] of rocks)rock=Math.min(rock,Math.hypot((p.x-x)/r,(p.z-z)/(r*.85)))
   last[i].copy(p);was[i]=s})}
 console.log('Snow leopard leaps',leaps,'longest wait s',gap/60|0,'reach m',far.toFixed(1),'fastest m/s',(step*60).toFixed(1),'closest to a boulder',rock.toFixed(2))
 assert.ok(leaps>=5&&gap<60*420,'leaps keep coming');assert.ok(far>4&&far<6.7,'leap length');assert.ok(step*60<14,'smooth flight');assert.ok(rock>.85,'walks round boulders')
}`,context)
seedRandom(+process.env.ZOO_SEED||2718)
// Zebras rest in pairs, head to tail, each with its chin just over the other's back.
if(part('zebra'))vm.runInContext(`{
 for(const a of [...ACTORS])ACTORS.delete(a)
 inside=(x,z)=>Math.abs(x)<12&&Math.abs(z)<12;insideBy=inside;trunkGap=()=>9;stir=()=>{};globalThis.nearest=()=>({d:3})
 plainsHerd([[-12,-12],[12,-12],[12,12],[-12,12],[-12,-12]],[['zebra',3]],inside,[[0,0,0]])
 const Z=[...ACTORS].filter(a=>a.g.scale.x===1);assert.equal(Z.length,3)
 const last=Z.map(a=>a.g.position.clone()),head=new V(),chin=[],was=[0,0,0];let rests=0,on=0,rolls=0,overs=0,deep=9,float=-9,skyward=9
 for(let n=0;n<60*2400;n++)Z.forEach((a,i)=>{
   a.brain(a,n/60,1/60);const g=a.g,u=g.userData,G=u.gr;if(n)assert.ok(g.position.distanceTo(last[i])<.12,'zebra jumped '+g.position.distanceTo(last[i]));last[i].copy(g.position)
   if(u.roll>0){
     if(u.roll<.05){rolls++;if(u.plan.over)overs++}
     if(n%12===0){g.updateMatrixWorld(true);const y=new T.Box3().setFromObject(g.userData.body,true).min.y;deep=Math.min(deep,y);float=Math.max(float,y)
       if(u.roll>6&&u.roll<11){const feet=Math.min(...u.legs.map(l=>l.localToWorld(head.set(0,-.95,0)).y));skyward=Math.min(skyward,feet)}}
   }else if(was[i]>0&&Math.abs(u.body.rotation.z)+Math.abs(u.body.position.y)>1e-6)assert.fail('zebra left tilted')
   was[i]=u.roll||0
   if(!G||!G.rest||!(G.lay>8)||G.left<4)return
   on++;if(!G.seen){G.seen=true;rests++}
   const o=G.o;assert.ok(Math.cos(g.rotation.y-o.rotation.y)<-.98,'zebras stand head to tail')
   if(n%30)return
   g.updateMatrixWorld(true);o.updateMatrixWorld(true);o.worldToLocal(u.head.localToWorld(head.set(0,.56,.8)))
   chin.push(head.y);assert.ok(Math.abs(head.x)<.3&&Math.abs(head.z)<.7,'head is over the partner '+head.x.toFixed(2)+' '+head.z.toFixed(2))
 })
 const low=Math.min(...chin),high=Math.max(...chin);console.log('Zebra rests',rests/2,'for s',on/120|0,'head height over the ground m',low.toFixed(2),high.toFixed(2))
 console.log('Zebra dust baths',rolls,'right over',overs,'lowest point m',deep.toFixed(3),'most lifted',float.toFixed(3),'feet in the air above m',skyward.toFixed(2))
 assert.ok(rolls>=6&&overs>=1&&deep>-.05&&float<.09&&skyward>.9,'zebra dust bath')
 assert.ok(rests>=6&&on>120*120);assert.ok(low>1.45&&high<1.75,'chin on the back')
}`,context)
// Peccaries hop, bound round in a circle and settle. They stay in the yard, clear of each other and off the ground only in hops.
seedRandom(+process.env.ZOO_SEED||2718)
if(part('peccary'))vm.runInContext('{'+(()=>{
 ;[inside,insideBy]=REAL_YARD;trunkGap=()=>9
 if(insideBy(.5,8,[[0,0],[14,0],[14,16],[0,16],[0,0]],1)||!insideBy(1.5,8,[[0,0],[14,0],[14,16],[0,16],[0,0]],1))throw Error('fence margin not tested')
 habitatClock=()=>({hour:9,month:11,second:1}) // Midday naps are in zoo-peccary.
 const poly=[[0,0],[14,0],[14,16],[0,16],[0,0]],rub=peccaryRub(poly),old=new Set(ACTORS),N=[]
 for(const a of old)a.g.visible=false
 for(const [x,z,a] of [[4,5,1],[9,11,-2],[4,12,.4]])N.push(roam(()=>pigActor(x,z,a,'#6f675c','#d8cdb8',false),poly,{speed:.6,leg:.32,swing:.55,space:1,graze:.7,pause:[2,6],turn:2.5,extra:rub.extra,rise:rub.rise}))
 let runs=0,laps=0,top=0,high=0,low=9,near=9,step=0,was=null,turn=0
 const last=N.map(a=>a.g.position.clone()),box=new T.Box3()
 for(let n=0;n<60*1200;n++){
   let on=null
   N.forEach((a,i)=>{a.brain(a,n/60,1/60);const p=a.g.position,d=Math.hypot(p.x-last[i].x,p.z-last[i].z)
     if(a.g.userData.frisk&&!insideBy(p.x,p.z,poly,1))throw Error('peccary frolicked over the fence')
     step=Math.max(step,d);if(a.g.userData.frisk){on=a;top=Math.max(top,d*60)}last[i].copy(p)})
   if(on){if(on!==was){runs++}
     high=Math.max(high,on.g.position.y);turn=Math.max(turn,on.g.userData.frisk.s/on.g.userData.frisk.ring.R/6.283)
     for(const b of N)if(b!==on)near=Math.min(near,b.g.position.distanceTo(on.g.position))
     if(n%7===0){on.g.updateMatrixWorld(true);low=Math.min(low,box.setFromObject(on.g,true).min.y)}}
   else if(was){const g=was.g;if(Math.abs(g.rotation.x)+Math.abs(g.rotation.z)>1e-6)throw Error('peccary left tilted')}
   was=on
 }
 console.log('Peccary frolics',runs,'most laps',turn.toFixed(1),'top speed m/s',top.toFixed(1),'highest hop m',high.toFixed(2),'lowest foot',low.toFixed(3),'nearest herd-mate m',near.toFixed(2),'largest step',step.toFixed(3))
 if(runs<6||turn<1||top<2||top>3||high<.1||high>.25||low<-.03||near<.6||step>.06)throw Error('peccary frolic')
 for(const a of N)ACTORS.delete(a)
 for(const a of old)a.g.visible=true
}).toString().replace(/^\(\)=>\{/,'').replace(/\}$/,'')+'}',context)
