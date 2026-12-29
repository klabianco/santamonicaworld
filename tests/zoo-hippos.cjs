// Run the actual stop 14 hook, terrain grid and three baked hippos together.
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm')
const T=require('../wild-walk/three.js'),data=require('../wild-walk/map.json')
const read=file=>fs.readFileSync(__dirname+'/../wild-walk/'+file+'.js','utf8')
const walk=read('walk'),life=read('life'),areas=read('areas'),[pool,lvl]=data.water[2]
function section(source,start,end){
 const i=source.indexOf(start),j=source.indexOf(end,i+1)
 assert(i>=0&&j>i,start)
 return source.slice(i,j)
}
const heights=new Uint16Array(fs.readFileSync(__dirname+'/../wild-walk/ground.bin').buffer)
const original=heights.slice(),random=Object.create(Math)
let k=365
random.random=()=>((k=(Math.imul(1664525,k)+1013904223)>>>0)/4294967296)
const {H,inside,ACTORS}=vm.runInNewContext([
 read('../js/earth-motion'),section(walk,'let seed=','function animal('),
 section(walk,'function H(','\nfunction '),section(walk,'function inside(','\nfunction '),
 section(life,'const ACTORS=','function dropActors('),section(life,'function insideBy(','\nfunction '),
 section(life,'function waterRing(','function polarSwimmer('),
 section(life,'function mammalContour(','function elephantActor('),
 section(areas,'function capeFynbosDepth(','const penguinShore'),
 section(life,'function hippoActor(','// Gorilla Tropics:'),
 ';hippoPoolDepth();AREA_HOOKS[0][2]();({H,ACTORS,inside})'
].join('\n'),{Math:random,T,V:T.Vector3,data,heights,scene:new T.Scene(),cpu:false,gameHost:null,
 nearest:(x,z)=>({d:Math.hypot(x+105.5,z-410.9)}),
 detail:x=>x,AREA_HOOKS:[],stir(){},keeperFeed(){},wrapA:x=>Math.atan2(Math.sin(x),Math.cos(x))})
for(let i=0;i<original.length;i++)if(heights[i]!==original[i])
 assert(inside(i%1001-480,Math.floor(i/1001)-300,pool),'preserve the bank')
for(const [name,width,,line] of data.paths)if(name==='Hippo Trail'){
 for(let j=1;j<line.length;j++){
   const [x,z]=line[j-1],dx=line[j][0]-x,dz=line[j][1]-z,len=Math.hypot(dx,dz)
   for(let f=0;f<=1;f+=.1/len)for(let e=-width/2;e<=width/2;e+=.25){
     const a=Math.floor(x+dx*f+dz*e/len)+480,b=Math.floor(z+dz*f-dx*e/len)+300
     for(const i of [0,1,1001,1002])assert.equal(heights[b*1001+a+i],original[b*1001+a+i],'trail interpolation')
   }
 }
}
const school=[...ACTORS].find(a=>a.g.userData.fish),hippos=[...ACTORS].filter(a=>a!==school)
assert.equal(hippos.length,3)
const bed=lvl-2.25
for(const a of hippos){
 const g=a.g,p=g.position,s=g.scale.x,head=g.userData.head,start=p.clone()
 assert(Math.abs(H(p.x,p.z)-bed)<.001)
 assert(head.localToWorld(new T.Vector3(.21,.315,1.168)).y>lvl,'breathing at the surface')
 let grounded=false,moved=false
 for(let i=0;i<4200;i++){
   a.brain(a,i*.1,.1)
   if(i%5)continue
   const gap=p.y-.88*s-bed
   if(gap<.004)grounded=true
   if(Math.hypot(p.x-start.x,p.z-start.z)>.5)moved=true
   assert(inside(p.x,p.z,pool))
   for(const leg of g.userData.legs){
     const foot=leg.localToWorld(new T.Vector3(0,-.59,0))
     assert(foot.y>=H(foot.x,foot.z)-.002,'foot through bed')
   }
 }
 assert(grounded&&moved,'bottom contact and travel')
}
// The cichlids keep with the hippos, peck at them from outside the skin, and stay in the water.
{const F=school.g.userData.fish,last=F.map(f=>f.p.clone()),l=new T.Vector3()
 let pecks=0,near=0,n=0,step=0,deep=0,in_=0,spin=0;const yaw=F.map(f=>f.yaw)
 for(let i=0;i<60*180;i++){const t=500+i/60;for(const a of hippos){a.brain(a,t,1/60);a.g.updateMatrixWorld(true)}school.brain(school,t,1/60)
   F.forEach((f,j)=>{step=Math.max(step,f.p.distanceTo(last[j]));last[j].copy(f.p);spin=Math.max(spin,Math.abs(Math.atan2(Math.sin(f.yaw-yaw[j]),Math.cos(f.yaw-yaw[j]))));yaw[j]=f.yaw
     assert(f.p.y<lvl-.09&&f.p.y>lvl-2.25&&inside(f.p.x,f.p.z,pool),'fish in the water')
     if(i<600||i%6)return;n++;if(f.on)pecks++
     let best=9;for(const a of hippos){l.copy(f.p);a.g.worldToLocal(l);best=Math.min(best,Math.hypot(Math.max(0,Math.abs(l.x)-.8),l.y>.8?l.y:0,Math.max(0,Math.abs(l.z)-1.6)))
       if(Math.abs(l.z)<1&&Math.hypot(l.x,l.y)<.6)deep++}
     if(best<1)near++})}
 console.log('Cichlids:',F.length,'with a hippo',(near/n).toFixed(2),'pecking',(pecks/n).toFixed(2),'inside a hippo',(deep/n).toFixed(4),'largest step',step.toFixed(3),'turn',spin.toFixed(3))
 assert(near/n>.6&&pecks/n>.08,'cichlids clean the hippos');assert(deep/n<.01,'fish stay outside');assert(step<.03&&spin<.13,'fish swim smoothly')}
console.log('Hippo pool, unchanged trail heights, nostril clearance and seven simulated minutes per animal passed')
