// Measure actual baked zoo geometry in world metres. See docs/zoo/animal-mammals.md.
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm')
const T=require('../wild-walk/three.js'),read=f=>fs.readFileSync(__dirname+'/../wild-walk/'+f+'.js','utf8')
const walk=read('walk'),life=read('life'),areas=read('areas')
function fn(name){
 const start=life.indexOf('function '+name+'(')
 assert(start>=0,name)
 let n=1,end=life.indexOf('){',start)+2
 while(n&&end<life.length){const c=life[end++];n+=(c==='{')-(c==='}')}
 return life.slice(start,end)
}
const names=['pandaWad','fennecActor','trunkReach','elephantHug','elephantEat','trunkDip','monkeyLeg','macaqueActor','monkeyMeet','prideWave','roarLife','lionBelly','lionUp','pandaHandstand','mammalContour','mammalTail','smallPaw','mammalStep','waterRing','limb','hippoActor','hippoLife','elephantActor','elephantDoze','elephantBrowse','elephantFeet','rollDust','calfRoll','stockProfile','hoofHide','stockSole','clovenLeg','pigActor','pigMud','pigBath','otterActor','otterDry','otterPair','bearNest','andeanClimb','catDive','catCoat','catFeet','catActor','catLife','snowTail','bearActor','bearLife','polarSwimmer','swimmer','pandaActor','mammalSupport','bearFeet','pandaLife','pandaMark','fossaActor','fennecFox','fennecRun','binturongActor','meerkatActor']
let fox
let seedValue=2718
const stableMath=Object.create(Math)
stableMath.random=()=>((seedValue=seedValue*16807%2147483647)/2147483647)
const TRUNK_CURL=life.match(/const TRUNK_CURL=\[(.*)\]/)[1].split(',').map(Number)
const HIPPO_BARREL=JSON.parse(life.match(/const HIPPO_BARREL=(\[\[[\s\S]*?\]\])/)[1].replace(/([\[,-])\./g,'$10.'))
const ctx={HIPPO_BARREL,TRUNK_CURL,Math:stableMath,T,V:T.Vector3,scene:new T.Scene(),H:()=>0,detail:m=>m,cpu:true,gameHost:null,
 actor:build=>fox=build(),fennecAwake:()=>true,wrapA:a=>a,inside:()=>true,insideBy:()=>true,stir:()=>{}}
vm.runInNewContext([walk.slice(walk.indexOf('let seed='),walk.indexOf('function animal(')),
 'const pi=Math.PI,tau=2*pi,S=Math.sin,C=Math.cos,CALF_ROLL=17,MUD_BATH=27;let dustMat=null;const BEAR_NEST={see:[62,159],high:3.3,busy:null},NEST_MOUNT=2,NEST_OVER=2.6,nestClimb=()=>(BEAR_NEST.high+.15)/.36,nestUp=()=>NEST_MOUNT+nestClimb()+NEST_OVER',...names.map(fn)].join('\n'),ctx)
function model(name,...args){
 const g=ctx[name](0,0,0,...args)||fox
 g.rotation.order="YXZ"
 ctx.bake(g)
 return g
}
function bounds(g,skip=[]){
 const b=new T.Box3(),v=new T.Vector3()
 g.updateWorldMatrix(true,true)
 function visit(m){
   if(skip.includes(m)||!m.visible||m.material?.transparent)return
   if(m.isMesh){
     const p=m.geometry.attributes.position
     for(let i=0;i<p.count;i++)b.expandByPoint(v.fromBufferAttribute(p,i).applyMatrix4(m.matrixWorld))
   }
   m.children.forEach(visit)
 }
 visit(g)
 assert(Number.isFinite(b.max.y))
 return b
}
function within(name,v,min,max){
 assert(v>=min&&v<=max,name+' '+v+' outside '+min+'–'+max)
}
function measure(name,g,min,max,lo,hi){
 const u=g.userData,b=bounds(g,[u.tail]),length=b.max.z-b.min.z
 const shoulder=bounds(g,[u.head,u.tail]).max.y-b.min.y
 console.log(name,length.toFixed(3),shoulder.toFixed(3))
 within(name+' length',length,min,max)
 within(name+' back height',shoulder,lo,hi)
 assert.equal(u.legs.length,4)
 for(const leg of u.legs)within(name+' foot',bounds(leg).min.y,name==='hippo'?-.89:-.005,name==='hippo'?-.87:.005)
}
const seed={seed:.1}
for(const scale of [1,1.05,.5]){
 const e=model('elephantActor',scale)
 measure('elephant',e,3.5*scale,4.1*scale,2.35*scale,2.55*scale)
 for(let i=0;i<200;i++)ctx.elephantDoze(e,i/30,1/30,seed)
 assert.equal(e.userData.trunk.length,5)
 within('dozing trunk',bounds(e.userData.trunk[0]).min.y,-.06,.25)
}
assert(areas.includes('elephantActor(x,z,.54,1)'))
const hip=model('hippoActor',1)
measure('hippo',hip,3.3,5,1.45,1.6)
const lure={on:false,x:0,z:0},brain=ctx.hippoLife(hip,[[-8,-8],[8,-8],[8,8],[-8,8]],0,lure)
brain(seed,0,.05)
assert(bounds(hip.userData.head).max.y>0)
lure.on=true
for(let i=0;i<40;i++)brain(seed,i*.05,.05)
assert(hip.userData.head.userData.jaw.rotation.x>1)
assert(bounds(hip.userData.head).max.y>.6)
for(const [kind,s,min,max,lo,hi] of [
 ['tiger',1.35,1.5,2.9,1,1.15],['male',1.3,1.7,2.5,1.4,1.6],['female',1.1,1.4,1.7,.95,1.05],
 ['jaguar',1,1.1,1.8,.85,.96],['leopard',.85,.92,1.9,.7,.81],['snow',.85,.99,1.3,.57,.64],
 ['female',.42,.54,.68,.31,.40],['cougar',.85,.86,1.55,.7,.81],['fishing',.45,.57,1.15,.33,.37],['cheetah',.85,1,1.4,.63,.94]
]){
 const g=model('catActor',kind,s),life=ctx.catLife(),a={seed:.3},name=s===.42?'lion cub':kind
 measure(name,g,min,max,lo,hi)
 for(const mode of ['look','rise','walk'])for(let i=0;i<80;i++){
   if(mode==='walk')g.userData.legs.forEach((leg,j)=>leg.rotation.x=.38*Math.sin(i*.25+(j===1||j===2?Math.PI:0)))
   life(g,i/20,.05,mode,a)
   within(name+' '+mode+' floor',bounds(g).min.y,-.001,.001)
   within(name+' '+mode+' stance',Math.min(...g.userData.legs.map(l=>bounds(l).min.y)),-.001,.001)
 }
 assert(Math.abs(g.userData.body.position.y)<.001)
 bounds(g)
}
// One lion's roar, yawn or grooming spreads to the resting pride, and only from the lion that began it.
const rolling=stableMath.random
stableMath.random=()=>.5 // nobody starts anything by chance
for(const what of ['roar','yawn','groom']){
 const pride=[],cats=[['male',1.3],['female',1.1],['female',1.1]].map(([kind,s],i)=>{
   const g=model('catActor',kind,s);g.position.x=i*3;g.userData.pride=pride
   return {g,a:{seed:i},life:ctx.roarLife(i>0)}
 })
 let t=0
 const run=n=>{for(let i=0;i<n;i++){t+=.05;for(const c of cats)c.life(c.g,t,.05,'look',c.a)}}
 run(100);assert.equal(pride.length,3)
 cats.forEach(c=>{c.a.echo=null;c.a.gr=0})
 ctx.prideWave(cats[0].g,cats[0].a,t,what)
 assert(!cats[0].a.echo&&cats[1].a.echo&&cats[2].a.echo)
 const seen=new Set()
 for(let i=0;i<110;i++){run(1);cats.forEach((c,j)=>{if(what==='roar'?c.a.roaring:what==='yawn'?c.a.yawning:c.a.gr>0)seen.add(j)})}
 assert(seen.has(1)&&seen.has(2),what+' reaches both lionesses')
}
stableMath.random=rolling
// A lion rolls onto its back: something always rests on the ground and nothing sinks into it.
for(const [kind,s] of [['male',1.3],['female',1.1]])for(const side of [-1,1]){
 const g=model('catActor',kind,s),u=g.userData,N={k:0,dur:9,side,go:0,tw:99},life=ctx.catLife()
 for(let i=0;i<60;i++)life(g,0,.1,'look',{seed:.3})
 assert(u.body.position.y<-.26,'a settled cat is low enough to start a roll (lionNap, the tiger)')
 for(let i=0;i<539;i++){
   ctx.lionBelly(g,1/60,i/60,N,{})
   if(i%9)continue
   const n=kind+' belly-up '+(i/60).toFixed(2)+' s ',body=bounds(u.body,[u.head,...u.legs,u.tail]).min.y
   within(n+'body',body,-.09,.07) // the male's mane squashes under him
   within(n+'head',bounds(u.head).min.y,-.07,.36)
   within(n+'tail',bounds(u.tail).min.y,-.03,.2)
   for(const l of u.legs)within(n+'paw',bounds(l).min.y,-.05,.55)
   if(i===270)for(const l of u.legs)assert(bounds(l).max.y>.45*s,n+'paws in the air')
 }
 ctx.lionBelly(g,1/60,9,N,{});assert(!u.nap&&u.body.rotation.z===0&&u.legs.every(l=>l.rotation.z===0))
 for(let i=0;i<5;i++)life(g,9+i/60,1/60,'look',{seed:.3})
 within(kind+' back on its belly',bounds(g).min.y,-.001,.001)}
measure('polar',model('bearActor',false,false,true),1.8,2.7,1.5,1.7)
measure('grizzly',model('bearActor'),1.8,3,.9,1.2)
measure('sun bear',model('bearActor',false,true),1.1,1.4,.6,.8)
measure('Andean bear',model('bearActor',true),1.5,1.8,.6,.9)
measure('giant panda',model('pandaActor'),1.5,1.8,.7,.8)
measure('fossa',model('fossaActor'),.7,.8,.28,.36)
const f=model('fennecFox')
ctx.fennecRun(f,f.userData,0,.8,[0,0,0],()=>0)
measure('fennec',f,.29,.41,.23,.26)
measure('binturong',model('binturongActor'),.6,.9,.45,.53)
measure('meerkat',model('meerkatActor'),.24,.29,.06,.1)

// Real mesh contact in a flat reference yard, including both sides of the
// feeding cycle, the rise, swing/stance phases and the marking animation.
for(const pose of ['sit','peel','recline','rest']){
 const g=model('pandaActor'),u=g.userData,life=ctx.pandaLife()
 const a={seed:.2,recl:pose==='recline',rest:true,pl:pose==='peel',pc:50}
 function onStalk(part,x,y,z){
   const grip=part.localToWorld(new T.Vector3(x,y,z))
   const p=u.bam.worldToLocal(grip)
   within(pose+' stalk length',p.x,-.21,.67)
   within(pose+' grip offset',Math.hypot(p.y,p.z),0,.001)
 }
 for(let j=0;j<195;j++){
   life(g,j*.05,.05,j>=150?'rise':pose==='rest'?'look':'graze',a)
   within(pose+' support',bounds(g,[u.bam]).min.y,-.001,.001)
   if(j===120){
     within(pose+' torso',bounds(u.body,[u.bam,...u.legs]).min.y,-.001,.003)
     assert.equal(u.bam.visible,pose!=='rest')
     if(u.bam.visible){
       onStalk(u.head,0,-.14,.35)
       onStalk(u.legs[0],0,-.431,.082)
       if(pose==='peel')onStalk(u.legs[1],0,-.431,.082)
     }
   }
 }
 assert(!u.bam.visible)
}
{
 const g=model('pandaActor'),u=g.userData,life=ctx.pandaLife(),a={seed:0}
 for(let i=0;i<48;i++){
   u.legs.forEach((leg,j)=>leg.rotation.x=.35*Math.sin(i*Math.PI/12+(j%2)*Math.PI))
   life(g,i/30,1/30,'walk',a)
   const soles=u.legs.map(leg=>bounds(leg).min.y)
   within('panda walking support',Math.min(...soles),-.001,.001)
   within('panda step clearance',Math.max(...soles),-.001,.04)
 }
 u.mark={k:0,dur:8,tr:.3,away:0,tx:0,tz:0}
 for(let i=0;i<80;i++){
   ctx.pandaMark(g,i*.1,.1,'look')
   within('panda marking',bounds(g).min.y,-.01,.001)
 }
}
{
 // The male backs up to a trunk, walks his hind feet up it, holds his rump high, and comes down as he was.
 const g=model('pandaActor'),u=g.userData,tr=.25,rest=u.legs.map(l=>l.position.clone()),neck=u.head.position.clone()
 g.position.set(.2,0,1.3);g.rotation.y=2.2
 u.mark={k:0,dur:9,tr,away:0,tx:0,tz:0,hand:true}
 let last=g.position.clone(),step=0,rump=0,held=0,i=0
 for(;u.mark&&i<60*40;i++){
   const M=u.mark;ctx.pandaHandstand(g,i/60,1/60,'look');g.updateMatrixWorld(true)
   step=Math.max(step,g.position.distanceTo(last));last.copy(g.position)
   if(i%12)continue
   const front=u.legs.slice(0,2).map(l=>bounds(l).min.y);within('panda handstand forepaws',Math.min(...front),-.02,.03);within('panda handstand other forepaw',Math.max(...front),-.02,.08)
   within('panda handstand head clear of the ground',bounds(u.head).min.y,.005,1)
   if(u.handstand>.98){
     held+=.2;rump=Math.max(rump,bounds(u.body,[...u.legs,u.head,u.bam]).max.y)
     for(const l of u.legs.slice(2)){const b=bounds(l);within('panda hind foot on the bark',b.min.z,tr-.1,tr+.05);within('panda hind foot height',b.min.y,.45,1.1)}
   }
 }
 assert(!u.mark,'panda finishes its handstand');assert(step<.02,'panda handstand moves smoothly '+step)
 assert(rump>1.1&&held>3,'panda holds its rump high '+rump+' '+held)
 u.legs.slice(2).forEach((l,j)=>assert(l.position.distanceTo(rest[j+2])<1e-6));assert(u.head.position.distanceTo(neck)<1e-6)
 console.log('Panda handstand: rump',rump.toFixed(2),'m up, held',held.toFixed(1),'s, largest step',step.toFixed(3),'m')
}
console.log('Panda floor contact, feeding grips, rest, rise and gait passed')

for(const args of [[],[true],[false,true],[false,false,true]]){
 const g=model('bearActor',...args),life=ctx.bearLife(),a={seed:0,bm:'look',blie:true}
 for(const mode of ['look','rise','walk'])for(let i=0;i<48;i++){
   if(mode==='walk')g.userData.legs.forEach((leg,j)=>leg.rotation.x=.4*Math.sin(i*.25+(j%2)*Math.PI))
   life(g,i*.05,.05,mode,a)
   within('bear '+mode+' floor',bounds(g).min.y,-.001,.001)
 }
}
// The ripple remains level with the water and the bear is the same size as
// its land counterpart, including the paws and claws.
{
 const g=model('polarSwimmer'),land=model('bearActor',false,false,true),u=g.userData
 const size=bounds(g).getSize(new T.Vector3()),other=bounds(land).getSize(new T.Vector3())
 assert(size.distanceTo(other)<1e-5)
 const poly=[[-8,-8],[8,-8],[8,8],[-8,8],[-8,-8]]
 const swim=ctx.swimmer(g,poly,0,{every:[0,60]})
 let depth=0
 for(let i=0;i<190;i++){
   swim(seed,i*.05,.05)
   if(u.ring.visible){
     const edge=u.ring.localToWorld(new T.Vector3(.81,-.72,0))
     within('polar surface ripple',edge.y,.039,.041)
   }
   if(i===0)assert(bounds(u.head).max.y>0&&bounds(g).min.y<0)
   depth=Math.min(depth,bounds(g).max.y)
 }
 assert(depth<-.3,'fully submerged polar dive')
 assert(bounds(u.head).max.y>0&&u.ring.visible)
}
for(const s of [.97,.9]){
 const g=model('hippoActor',s)
 const b=bounds(g,[g.userData.tail])
 within('hippo herd length',b.max.z-b.min.z,3.3,5)
 within('hippo feet',b.min.y,-.89*s,-.87*s)
}
assert(areas.includes("snow?'snow':'leopard',.85"))
assert(areas.includes("'cougar',.85"))
console.log('Cat variants, bear poses, polar dive, hippo herd and enclosure checks passed')

for(const [g,swing,offset=0] of [[model('elephantActor',1),.3],[model('elephantActor',.5),.3],[model('fossaActor'),.45],[model('binturongActor'),.4],[f,.55,.09]]){
 const legs=g.userData.legs
 for(let i=0;i<48;i++){
   legs.forEach((l,j)=>l.rotation.x=swing*Math.sin(i*.25+(j%2)*Math.PI))
   ctx.mammalStep(legs,true,swing,.024,offset)
   within('stance support',Math.min(...legs.map(l=>bounds(l).min.y)),-.001,.001)
 }
}
console.log('Elephant, calf, fossa, binturong and fennec stance passed')

// An Andean bear climbs to the platform, sits on it and comes back down to the same place.
{
 ctx.data={trees:[[57,152,11.4]]}
 const g=model('bearActor',true),u=g.userData,n=ctx.bearNest(),head=new T.Vector3(),last=new T.Vector3()
 let step=0,trunk=0,frames=0,sat=null
 u.nest={k:0,eat:8,stay:22}
 while(u.nest&&frames++<6000){
   ctx.andeanClimb(g,frames/60,1/60);g.updateMatrixWorld(true);u.head.getWorldPosition(head)
   if(frames>1)step=Math.max(step,head.distanceTo(last));last.copy(head)
   const k=u.nest?.k
   if(k>3&&k<10)trunk=Math.max(trunk,Math.hypot(g.position.x-57,g.position.z-152))
   if(k>18&&!sat)sat={y:g.position.y,x:Math.hypot(g.position.x-n.seat[0],g.position.z-n.seat[1]),low:bounds(g).min.y}
 }
 within('bear head step',step,0,.06)
 within('bear to trunk centre',trunk,0,.2)
 within('bear on the platform',sat.x+Math.abs(sat.y-n.y),0,.01)
 within('bear seat',sat.low-n.y,-.12,.06)
 within('bear back at the foot',Math.hypot(g.position.x-n.base[0],g.position.z-n.base[1])+Math.abs(g.position.y),0,.001)
 console.log('Andean bear climb passed')
}

// The calf rolls right over and gets up where it lay down, without a jump on the way.
{
 const g=model('elephantActor',.5),u=g.userData,last=g.position.clone()
 let on=true,over=0,step=0,low=9,frames=0
 u.roll=0
 while(on&&frames++<1200){
   on=ctx.calfRoll(g,frames/60,1/60)
   over=Math.max(over,g.rotation.z);step=Math.max(step,g.position.distanceTo(last));last.copy(g.position)
   if(frames%30===0)low=Math.min(low,bounds(g,u.ears).min.y)
 }
 within('calf roll length',frames/60,16.9,17.1)
 within('calf roll angle',over,1.9,2.4)
 within('calf roll step',step,0,.05)
 within('calf lowest point',low,-.12,.02)
 within('calf back on its feet',Math.hypot(...g.position)+Math.abs(g.rotation.z),0,.001)
 console.log('Calf dust roll passed')
}

// Elephant Odyssey. Use the actual height field and the original stop's
// nearest-path position so the herd stays visible even from the old approach.
{
 const map=require('../wild-walk/map.json'),bytes=fs.readFileSync(__dirname+'/../wild-walk/ground.bin')
 const grid=new Uint16Array(bytes.buffer,bytes.byteOffset,bytes.length/2)
 const world={}
 vm.runInNewContext(fs.readFileSync(__dirname+'/../js/earth-motion.js','utf8'),world)
 const height=ctx.H=(x,z)=>world.EarthMotion.height(grid,1001,901,x+480,z+300,.01)
 const inPoly=vm.runInNewContext('('+walk.slice(walk.indexOf('function inside('),walk.indexOf('// Reject distant'))+')')
 const {mom,calf,adult,hay}=ctx.elephantBrowse(),yard=map.rails[0][1]
 for(const [x,z] of [mom,calf,adult,...hay]){
   assert(inPoly(x,z,yard)&&!inPoly(x,z,map.water[6][0]))
   for(const [bx,bz,r] of [[-206,52,1.3],[-200,70,1.6],[-190,62,1.31]])assert(Math.hypot(x-bx,z-bz)>r+1.8)
 }
 for(const at of [mom,calf,adult]){
   const [x,z,a,s]=at,g=ctx.elephantActor(...at)
   ctx.bake(g);ctx.elephantFeet(g,false)
   for(const foot of g.userData.legs){
     const sole=foot.localToWorld(new T.Vector3(0,-1.7,0))
     within('elephant grade',sole.y-height(sole.x,sole.z),-.003,.003)
   }
   const camera=new T.Vector3(-224.294,87.246,52.845)
   const target=new T.Vector3(x,height(x,z)+1.55*s,z)
   for(let i=1;i<40;i++){
     const q=camera.clone().lerp(target,i/40)
     assert(q.y>height(q.x,q.z)+.3,'terrain blocks elephant')
   }
 }
 within('family viewing distance',Math.hypot(mom[0]+224.294,mom[1]-52.845),17,25)
 within('browse placement',Math.hypot(mom[0]-hay[0][0],mom[1]-hay[0][1]),2,2.3)
 console.log('Elephant Odyssey grade, browse and approach passed')
}
ctx.trunkTmp={p:null}
// The calf greets its mother: its trunk tip goes to her mouth, hers to its neck, and neither passes through her own head.
for(const side of [-1,1])for(const drop of [-.2,0,.15]){
 const m=model('elephantActor',1),c=model('elephantActor',.5),tip=u=>u.trunk[4].localToWorld(new T.Vector3(0,-.47,.092))
 m.position.set(0,0,0);c.position.set(1.42*side,drop,2.02);c.rotation.y=-side*Math.PI/2
 const mh=m.userData.hug={o:c,w:0,side,mother:true},ch=c.userData.hug={o:m,w:0,side};let jerk=0,far=0,own=9
 for(let i=0;i<60*11;i++){
   const t=i/60,was=[m,c].flatMap(g=>g.userData.trunk.map(s=>s.rotation.x));mh.w=ch.w=Math.min(1,t/1.2)
   ctx.elephantHug(m,t,1/60,true);ctx.elephantHug(c,t,1/60,false)
   ;[m,c].flatMap(g=>g.userData.trunk.map(s=>s.rotation.x)).forEach((x,j)=>jerk=Math.max(jerk,Math.abs(x-was[j])))
   if(i>240&&i%10===0){m.updateWorldMatrix(true,true);c.updateWorldMatrix(true,true)
     far=Math.max(far,tip(c.userData).distanceTo(m.userData.head.localToWorld(new T.Vector3(0,-.72,.66))))
     for(const g of [m,c])for(const s of g.userData.trunk.slice(1)){const p=g.userData.head.worldToLocal(s.getWorldPosition(new T.Vector3()));own=Math.min(own,Math.hypot(p.x/.72,p.y/.78,(p.z-.32)/.66))}}
 }
 console.log('calf greeting',side,drop,far.toFixed(2),own.toFixed(2),jerk.toFixed(3))
 within('trunk tip to mouth',far,0,.22);within('trunk outside its own head',own,.9,9);assert(jerk<.12,'trunk jerks '+jerk)
}
// Eating hay: the trunk tip reaches the pile, carries a bunch to the mouth, and lets go of it only there.
{const flat=ctx.H
for(const drop of [-.15,0,.15])for(const dist of [1.86,2.3]){
 ctx.H=(x,z)=>drop*z/2
 const g=model('elephantActor',1),u=g.userData,tip=()=>u.trunk[4].localToWorld(new T.Vector3(0,-.47,.092)),mouth=()=>u.head.localToWorld(new T.Vector3(0,-.72,.42))
 g.position.set(0,0,0);u.pile=[0,dist];let jerk=0,own=9,bites=0,held=false,took=9,gave=0,sink=0,stage=''
 const slow={}
 for(let i=0;i<60*60;i++){
   const was=u.trunk.map(q=>q.rotation.x);ctx.elephantEat(g,i/60,1/60,i<60*56);g.updateWorldMatrix(true,true)
   u.trunk.forEach((q,j)=>jerk=Math.max(jerk,Math.abs(q.rotation.x-was[j])))
   if(u.meal.stage!==stage){stage=u.meal.stage}slow[stage]=Math.max(slow[stage]||0,u.meal.k)
   if(i<60)continue
   const p=tip();sink=Math.min(sink,p.y-ctx.H(p.x,p.z))
   if(u.wisp.visible!==held){held=u.wisp.visible;if(held)took=Math.max(took===9?0:took,p.y-ctx.H(p.x,p.z));else if(i<60*56){bites++;gave=Math.max(gave,p.distanceTo(mouth()))}}
   for(const q of u.trunk.slice(1)){const v=u.head.worldToLocal(q.getWorldPosition(new T.Vector3()));own=Math.min(own,Math.hypot(v.x/.72,v.y/.78,(v.z-.32)/.66))}
 }
 console.log('hay',drop,dist,'bites',bites,'took',took.toFixed(2),'gave',gave.toFixed(2),'sink',sink.toFixed(2),'own',own.toFixed(2),'jerk',jerk.toFixed(3),JSON.stringify(slow))
 assert(bites>=7&&bites<=15,'bites '+bites);within('hay taken off the pile',took,-.05,.25);within('hay put in the mouth',gave,0,.2)
 within('trunk tip above the ground',sink,-.08,9);within('trunk outside its own head',own,.85,9);assert(jerk<.12,'trunk jerks '+jerk)
 assert(!u.wisp.visible&&u.meal.w===0&&u.head.rotation.x===0,'left tidy')
}ctx.H=flat}
// In the pool: the trunk tip dips just under the surface at any depth, and swings up clear of its own head to spray.
for(const depth of [.6,.8,1.05,1.3]){
 const g=model('elephantActor',1),u=g.userData,tip=()=>u.trunk[4].localToWorld(new T.Vector3(0,-.47,.092));g.position.set(0,-depth,0)
 const set=q=>{u.trunk.forEach((s,i)=>s.rotation.set(q[i],0,0));g.updateWorldMatrix(true,true)}
 set(ctx.trunkDip(g,0));const y=tip().y;within('trunk dip at '+depth,y,-.25,.02)
 const over=life.match(/const TRUNK_OVER=\[(.*)\]/)[1].split(',').map(Number);set(over)
 const p=u.head.worldToLocal(tip()),head=q=>Math.hypot(q.x/.72,q.y/.78,(q.z-.32)/.66)
 assert(p.y>.5&&head(p)>1.2,'trunk clear of the head '+head(p));for(const q of u.trunk.slice(1))assert(head(u.head.worldToLocal(q.getWorldPosition(new T.Vector3())))>.95)
 const back=u.trunk[4].localToWorld(new T.Vector3(0,-1.47,.092));assert(back.z<tip().z-.4,'sprays toward its back')
}
// The otters stay in their yard, dive for less than 20 seconds, never jump, and visit both water and bank.
{
 const before=ctx.actor,flat=ctx.H,pair=[];ctx.H=()=>0
 Object.assign(ctx,{SWAMP_YARD:[],nearest:()=>({X:7,Z:0}),trunkGap:()=>9,actor:(build,brain)=>{const g=build();pair.push({g,step:brain(g),seed:1})}})
 ctx.otterPair({x:0,z:0,r:3.8,y:.05})
 assert.equal(pair.length,2)
 const last=pair.map(o=>o.g.position.clone()),down=[0,0],toys=[null,null];let dives=0,land=0,lying=0,tosses=0,up=0,high=0,paw=0,face=9,plop=0,spins=0
 for(let n=0,t=0;n<60*600;n++){
   t+=1/60;for(const o of pair)o.step(o,t,1/60)
   pair.forEach((o,i)=>{
     const p=o.g.position,e=Math.hypot(p.x/3.8,p.z/2.85),u=o.g.userData
     // On its back with a stick: tossed clear of the water, caught again in both paws, and the last one thrown in.
     if(u.toy&&!toys[i])tosses++;if(u.toy&&u.toy.up>.99){up=Math.max(up,Math.abs(Math.abs(u.roll)-Math.PI));high=Math.max(high,u.high)
       if(!u.toy.fly&&!u.toy.from&&n%9===0){o.g.updateWorldMatrix(true,true);for(const l of u.legs.slice(0,2))paw=Math.max(paw,u.stick.getWorldPosition(new T.Vector3()).distanceTo(l.localToWorld(new T.Vector3(0,-.104,.022))));face=Math.min(face,u.head.localToWorld(new T.Vector3(0,0,.1)).y)}
       if(u.toy.wet)plop++}
     if(u.toy)assert(e<1,'toy on dry land');if(!u.toy&&Math.abs(u.roll)>3&&Math.abs(u.roll)<3.3)spins++;if(!u.toy)assert(!u.stick.visible)
     toys[i]=u.toy
     assert(Number.isFinite(p.x+p.y+p.z)&&p.distanceTo(last[i])<.07,'otter jumped '+p.distanceTo(last[i]));last[i].copy(p)
     assert(e<1.6,'otter left the pool side')
     if(e<.8&&p.y<-.3){if(!down[i]++)dives++;assert(down[i]<20*60,'dive too long')}else down[i]=0
     if(e>1.1)land++
     if(o.g.userData.legs[0].position.y<.07)lying++
   })
 }
 console.log('otter play',{tosses,up,high,paw,face,plop,spins})
 assert(tosses>=4&&plop>0&&spins>5,'otters toss and twirl');assert(up<.035);within('toss height',high,.3,.65);within('stick in the paws',paw,0,.1);within('face over the water',face,.05,.3)
 assert(dives>10&&land>600&&lying>600,'otter activities '+[dives,land,lying])
 // An otter leaves the water to greet a monkey: up on its hind legs, noses close but not through each other, then back.
 pair.length=0
 const pool={x:0,z:0,r:3.8,y:.05},mk=model('macaqueActor','#76735a','#a9a688',.62);mk.position.set(6.5,0,1);mk.rotation.y=2;mk.userData.gm='look'
 const m={g:mk,mode:'ground',floor:()=>0};pool.troop=[m];ctx.otterPair(pool)
 const was=pair.map(o=>o.g.position.clone()),a=new T.Vector3(),b=new T.Vector3();let greets=0,on=false,gap=9,low=9,step=0,tall=0
 for(let n=0,t=0;n<60*500;n++){
   t+=1/60;for(const o of pair)o.step(o,t,1/60);if(m.meet)ctx.monkeyMeet(m,t,1/60)
   pair.forEach((o,i)=>{step=Math.max(step,o.g.position.distanceTo(was[i]));was[i].copy(o.g.position)})
   const o=pair.find(o=>o.g.userData.greeting);if(o&&!on)greets++;on=!!o
   if(o&&n%5===0){o.g.updateWorldMatrix(true,true);mk.updateWorldMatrix(true,true)
     gap=Math.min(gap,o.g.userData.head.localToWorld(a.set(0,0,.125)).distanceTo(mk.userData.head.localToWorld(b.set(0,-.034,.16))))
     low=Math.min(low,bounds(o.g,[o.g.userData.ring]).min.y,bounds(mk).min.y);tall=Math.max(tall,a.y)}
 }
 console.log('otter greetings',{greets,gap,low,step,tall})
 assert(greets>1&&!m.meet===!on);within('nose to nose',gap,.005,.12);within('greeting floor',low,-.03,.01);within('otter stands',tall,.6,.9);assert(step<.08,'otter jumped '+step)
 assert(pair.every(o=>!o.g.userData.greeting)||on)
 ctx.actor=before;ctx.H=flat
 console.log('Otter dives, tag, bank rests and smooth movement passed')
}
// The warty pig's mud bath: down on its side, back on its feet where it started, no jumps, and mud left on its coat.
{
 const flat=ctx.H;ctx.H=(x,z)=>.12*x-.08*z
 for(const side of [-1,1]){
   const g=ctx.pigActor(0,0,.7,'#2e2a27','#d8cdb8',true);g.rotation.order='YXZ';ctx.bake(g)
   const u=g.userData,last=g.position.clone();let most=0,turn=0,n=0
   u.bath={k:0,side,at:g.position.clone(),hx:0,hy:0}
   while(u.bath&&n++<3000){
     ctx.pigBath(g,n/60,1/60);assert(g.position.distanceTo(last)<.03,'pig jumped');last.copy(g.position)
     assert(Math.abs(g.rotation.z-turn)<.08,'pig snapped over');turn=g.rotation.z;most=Math.max(most,side*turn)
     // Centre of the body: never sunk into the ground, never floating.
     const c=g.localToWorld(new T.Vector3(0,.42,0));within('bathing pig height',c.y-ctx.H(c.x,c.z),.15,.46)
   }
   within('mud bath seconds',n/60,26,28);within('pig lies on its side',most,1.2,2)
   assert(g.rotation.z===0&&g.position.length()<1e-6,'pig stands where it started')
   assert(u.wet>.9&&u.mud.material.transparent,'mud stays on the coat')
 }
 ctx.H=flat
 console.log('Warty pig mud bath passed')
}
{
 // The fishing cat walks out on its log, stares, dives in headfirst, swims a loop and shakes itself dry on the bank.
 const g=ctx.catActor(0,0,0,'fishing',.45),py=.05,exit=[.1,-2.7],floor=(x,z)=>0
 ctx.bake(g);g.rotation.order='YXZ';g.position.set(4,0,.6)
 const dive=ctx.catDive(g,0,0,3,py,[[3.5,py+.4,.5],[-3.5,py+.2,-.5]],exit,floor,()=>true),u=g.userData,at={},nose=new T.Vector3(),rump=new T.Vector3()
 let done='',t=0,step=0,was=g.position.clone(),n=0,head=9,low=9,prev=''
 for(;!done&&n<60*90;n++){t+=1/60;done=dive(t,1/60);const s=u.diving;if(s)at[s]=(at[s]||0)+1/60
  if(s!=='dive'&&s!=='under'&&prev!=='under')step=Math.max(step,g.position.distanceTo(was));was.copy(g.position)
  assert(Number.isFinite(g.position.lengthSq()+g.rotation.x),'fishing cat position')
  g.updateMatrixWorld(true);nose.set(0,.7,.95).applyMatrix4(g.matrixWorld);rump.set(0,.6,-.7).applyMatrix4(g.matrixWorld)
  if(s==='dive'&&nose.y<py&&head===9)head=rump.y-nose.y
  if(s==='swim'&&at.swim>1)low=Math.min(low,nose.y-py);prev=s}
 assert.equal(done,'fish');for(const s of ['walk','log','stare','dive','under','swim','shake'])assert(at[s]>.4,'fishing cat '+s)
 assert(head>.3,'fishing cat enters the water headfirst '+head);assert(low>0,'fishing cat swims with its nose out '+low)
 assert(step<.06,'fishing cat moves smoothly '+step);assert(Math.hypot(g.position.x-exit[0],g.position.z-exit[1])<.15,'fishing cat climbs out')
 console.log('Fishing cat dive: rump above nose on entry',head.toFixed(2),'m, nose clear of water by',low.toFixed(2),'m, largest step',step.toFixed(3),'m')
}
