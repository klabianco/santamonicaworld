// Metres from baked geometry. These are species-range checks. Plumage,
// individual ages and the dimensions of the display branches are estimates.
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm')
const T=require('../wild-walk/three.js'),scene=new T.Scene()
const read=name=>fs.readFileSync(__dirname+'/../wild-walk/'+name+'.js','utf8')
function section(src,a,b){
 const from=src.indexOf(a),to=src.indexOf(b,from)
 assert(from>=0&&to>from,a)
 return src.slice(from,to)
}
const life=read('life')
const rig=vm.runInNewContext([
 section(read('walk'),'let seed=','function animal('),
 section(life,'const ACTORS=','function dropActors('),
 'let hour=10;function habitatClock(){return {hour,month:11}}','const wrapA=d=>Math.atan2(Math.sin(d),Math.cos(d))',
 section(life,'function peafowlActor(','function peaDark('),
 section(life,'const OWL_BLUFF=','function squirrelActor('),
 section(read('areas'),'const tamarinTailPath=','// Parker Aviary ('),
 '({ACTORS,actor,peafowlActor,peaFan,burrowingOwl,owlBluff,tamarinActor,tamarinTailPath,tamarinTrees,TAMARIN_BRANCH,TAMARIN_VINE,setHour(h){hour=h},seed(k){Math.random=()=>((k=k*16807%2147483647)/2147483647)}})'
].join('\n'),{T,V:T.Vector3,H:()=>0,scene,cpu:false,gameHost:null,detail:x=>x})
function bounds(g){
 g.updateWorldMatrix(true,true)
 const b=new T.Box3()
 g.traverseVisible(m=>{if(m.isMesh)b.expandByObject(m,true)})
 return b
}
function range(name,n,lo,hi){
 console.log(name,n.toFixed(3),'m')
 assert(n>=lo&&n<=hi,name+' outside '+lo+'–'+hi)
}
// https://animals.sandiegozoo.org/animals/peafowl
// Display width 1.8–2.1 m, train 1.4–1.6 m, male length 1.8–2.5 m.
for(const male of [true,false]){
 const bird=rig.actor(()=>rig.peafowlActor(0,0,0,male),()=>null).g
 const {wings,train}=bird.userData
 range('Folded length',bounds(bird).getSize(new T.Vector3()).z,male?1.8:.9,male?2.5:1.1)
 wings.forEach(w=>w.visible=true)
 range('Wingspan',bounds(bird).getSize(new T.Vector3()).x,male?1.3:.8,male?1.6:1.3)
 if(!male)continue
 range('Folded train clearance',bounds(train).min.y,.01,.11)
 for(let j=0;j<=20;j++){
   rig.peaFan(train,j/20,j*.1)
   assert(bounds(train).min.y>=0)
 }
 rig.peaFan(train,1,0)
 range('Open fan width',bounds(train).getSize(new T.Vector3()).x,1.8,2.1)
 const center=train.userData.f[5]
 assert(center.children[0].isMesh)
 // Longest feather measured along its own axis.
 const shape=center.children[0].geometry
 shape.computeBoundingBox()
 range('Train length',shape.boundingBox.getSize(new T.Vector3()).y,1.4,1.6)
}
// https://www.allaboutbirds.org/guide/Burrowing_owl/id
// The 19–25 cm length is a rough size proxy for this upright perched pose.
rig.burrowingOwl(0,0,0,0)
const owl=Array.from(rig.ACTORS).at(-1)
range('Burrowing owl height',bounds(owl.g).max.y,.19,.25)
range('Owl foot contact',bounds(owl.g).min.y,-.003,.003)
// Bluffing: wings out and drooping, feet still on the post, no wing tip through it, and the folded shape comes back exactly.
{
 const rest=bounds(owl.g).getSize(new T.Vector3());let low=9,wide=0
 for(let i=0;i<=120;i++)for(const look of [-.7,0,.7]){
   rig.owlBluff(owl.g,1,i/30,look);const b=bounds(owl.g);wide=Math.max(wide,look?0:b.getSize(new T.Vector3()).x)
   for(const w of owl.g.userData.fans)low=Math.min(low,bounds(w).min.y)
   assert(Math.abs(b.min.y)<.003,'owl leaves its post')
 }
 range('Bluffing owl width',wide,.2,.45);range('Lowest wing tip',low,.004,.12)
 rig.owlBluff(owl.g,0,0,0);assert(bounds(owl.g).getSize(new T.Vector3()).distanceTo(rest)<.002,'owl does not fold up again')
}
// https://nationalzoo.si.edu/animals/golden-lion-tamarin
// Head + body 15–25 cm, tail 32–40 cm.
const monkey=rig.actor(()=>rig.tamarinActor(0,0,0),()=>null).g
const tail=monkey.userData.tail
tail.visible=false
range('Tamarin head and body',bounds(monkey).getSize(new T.Vector3()).x,.15,.25)
range('Tamarin branch contact',bounds(monkey).min.y,-.006,.001)
tail.visible=true
const line=rig.tamarinTailPath.map(p=>new T.Vector3(...p))
range('Tamarin tail along curve',line.reduce((d,v,i)=>i?d+v.distanceTo(line[i-1]):0,0),.32,.4)
assert(bounds(tail).min.y<-.18)
// The tamarin pair: always on a branch, the vine or in a short leap, never through each other, and both busy. At dusk both
// go into the nest box by its door, sometimes one long after the other, and they come out again after dawn.
for(const seed of process.env.ZOO_SEED?process.env.ZOO_SEED.split(',').map(Number):[853,11,77,1070,1721,1749]){
 rig.seed(seed)
 for(const a of [...rig.ACTORS])rig.ACTORS.delete(a)
 rig.setHour(10);rig.tamarinTrees(0,0)
 const pair=[...rig.ACTORS];assert.equal(pair.length,2)
 assert.deepEqual(pair.map(a=>a.g.userData.name),['Penny','Milo'])
 const perch=[];for(const [a,b,c,d,e,f,sag=0] of rig.TAMARIN_BRANCH)for(let k=0;k<=40;k++){const q=k/40;perch.push(new T.Vector3(a+(d-a)*q,b+(e-b)*q-4*sag*q*(1-q),c+(f-c)*q))}
 for(let k=0;k<=6;k++)perch.push(new T.Vector3(-3.08-.0328*k,3.224,.3-.0229*k)) // the doorway
 const far=p=>{let m=9;for(const q of perch)m=Math.min(m,q.distanceTo(p));return m}
 const last=pair.map(a=>a.g.position.clone()),air=[0,0],leaps=[0,0],probe=[0,0],vine=[0,0],inAt=[[],[]],outAt=[[],[]],was=[false,false];let near=9,beside=0,worst='',shown=0
 const day=2400,dusk=900,total=3*(day+dusk)
 for(let n=0;n<30*total;n++){const s=n/30,cyc=s%(day+dusk);if(n%30===0)rig.setHour(cyc<day?10:19)
   pair.forEach((a,i)=>{
     a.brain(a,s,1/30);const p=a.g.position,u=a.g.userData
     assert(p.distanceTo(last[i])<.18,'tamarin jumped a frame');last[i].copy(p)
     if(a.hidden!==!!u.den&&u.den!==undefined)shown++
     if(u.den&&!was[i])inAt[i].push(cyc-day);if(!u.den&&was[i])outAt[i].push(cyc);was[i]=!!u.den
     if(u.den){air[i]=0;return}
     if(far(p)>.09){if(!air[i]++)leaps[i]++;assert(air[i]<60,'tamarin hung in the air '+p.toArray())}else air[i]=0
     if(p.y>2.9&&p.x>-2.9&&p.x<.9&&p.z>.33&&p.z<.77)vine[i]++
     if(u.legs.some(l=>Math.abs(l.rotation.z)>1))probe[i]++
   })
   if(was[0]||was[1])continue
   const d=last[0].distanceTo(last[1]);if(d<near){near=d;worst=n+' '+last.map(p=>p.toArray().map(x=>x.toFixed(2)))+' air '+air};if(d<.25)beside++
 }
 console.log('Tamarins',seed,'leaps',leaps,'probing s',probe.map(n=>n/30|0),'on the vine s',vine.map(n=>n/30|0),'side by side s',beside/30|0,'closest',near.toFixed(3),worst,'in after dusk',JSON.stringify(inAt.map(l=>l.map(Math.round))),'out after dawn',JSON.stringify(outAt.map(l=>l.map(Math.round))))
 assert(Math.min(...leaps)>100&&Math.min(...probe)>900&&Math.min(...vine)>60&&beside>600,'tamarins busy')
 assert(near>.12,'tamarins passed through each other');assert.equal(shown,0)
 for(const i of [0,1]){assert.equal(inAt[i].length,3,'in every evening');assert.equal(outAt[i].length,2,'out every morning');assert(inAt[i].every(v=>v>=0&&v<500));assert(outAt[i].every(v=>v<180))}
}
