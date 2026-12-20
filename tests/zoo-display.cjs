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
 section(life,'function peafowlActor(','function peaDark('),
 section(life,'function burrowingOwl(','function squirrelActor('),
 section(read('areas'),'const tamarinTailPath=','// Parker Aviary ('),
 '({ACTORS,actor,peafowlActor,peaFan,burrowingOwl,tamarinActor,tamarinTailPath})'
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
