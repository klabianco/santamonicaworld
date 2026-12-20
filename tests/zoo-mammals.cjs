// Measure actual baked zoo geometry in world metres. See docs/zoo/animal-mammals.md.
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm')
const T=require('../wild-walk/three.js'),read=f=>fs.readFileSync(__dirname+'/../wild-walk/'+f+'.js','utf8')
const walk=read('walk'),life=read('life'),areas=read('areas')
function fn(name){
 const start=life.indexOf('function '+name+'(')
 assert(start>=0,name)
 let n=1,end=life.indexOf('{',start)+1
 while(n&&end<life.length){const c=life[end++];n+=(c==='{')-(c==='}')}
 return life.slice(start,end)
}
const names=['mammalContour','mammalTail','limb','hippoActor','hippoLife','elephantActor','elephantDoze','catActor','catLife','snowTail','bearActor','pandaActor','pandaSupport','pandaFeet','pandaLife','pandaMark','fossaActor','fennecFox','fennecRun','binturongActor','meerkatActor']
let fox
const ctx={T,V:T.Vector3,scene:new T.Scene(),H:()=>0,detail:m=>m,cpu:true,gameHost:null,
 actor:build=>fox=build(),fennecAwake:()=>true,wrapA:a=>a,inside:()=>true,insideBy:()=>true,stir:()=>{}}
vm.runInNewContext([walk.slice(walk.indexOf('let seed='),walk.indexOf('function animal(')),
 life.match(/let catSpot.*/)[0],...names.map(fn)].join('\n'),ctx)
function model(name,...args){
 const g=ctx[name](0,0,0,...args)||fox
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
assert(areas.includes('elephantActor(x,z,2.2,1)'))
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
 ['cougar',.85,.86,1.55,.7,.81],['fishing',.45,.57,1.15,.33,.37],['cheetah',.85,1,1.4,.63,.94]
]){
 const g=model('catActor',kind,s),life=ctx.catLife()
 measure(kind,g,min,max,lo,hi)
 for(const mode of ['look','rise','walk'])for(let i=0;i<80;i++)life(g,i/20,.05,mode,seed)
 assert(Math.abs(g.userData.body.position.y)<.001)
 bounds(g)
}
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
console.log('Panda floor contact, feeding grips, rest, rise and gait passed')
