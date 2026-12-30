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
let k=+process.env.ZOO_SEED||365
random.random=()=>((k=(Math.imul(1664525,k)+1013904223)>>>0)/4294967296)
const {H,inside,ACTORS}=vm.runInNewContext([
 read('../js/earth-motion'),section(walk,'let seed=','function animal('),
 section(walk,'function H(','\nfunction '),section(walk,'function inside(','\nfunction '),
 section(life,'const ACTORS=','function dropActors('),section(life,'function insideBy(','\nfunction '),
 section(life,'function waterRing(','function polarSwimmer('),
 section(life,'function mammalContour(','function elephantActor('),
 section(areas,'function capeFynbosDepth(','const penguinShore'),
 section(life,'const HIPPO_BARREL=','// Gorilla Tropics:'),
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
const school=[...ACTORS].find(a=>a.g.userData.fish),tigers=[...ACTORS].find(a=>a.g.userData.tigers),hippos=[...ACTORS].filter(a=>a!==school&&a!==tigers)
assert.equal(hippos.length,3)
const bed=lvl-2.25
// The herd lives together: Funani and Amahle wait for each other, so all three move at once.
const life3=hippos.map(a=>{const p=a.g.position
 assert(Math.abs(H(p.x,p.z)-bed)<.001)
 assert(a.g.userData.head.localToWorld(new T.Vector3(.21,.315,1.168)).y>lvl,'breathing at the surface')
 return {a,g:a.g,p,s:a.g.scale.x,start:p.clone(),grounded:false,moved:false}})
for(let i=0;i<9000;i++){
 for(const h of life3)h.a.brain(h.a,i*.1,.1)
 if(i%5)continue
 for(const h of life3){const {g,p,s,start}=h
   if(p.y-.88*s-bed<.004)h.grounded=true
   if(Math.hypot(p.x-start.x,p.z-start.z)>.5)h.moved=true
   assert(inside(p.x,p.z,pool))
   for(const leg of g.userData.legs){
     const foot=leg.localToWorld(new T.Vector3(0,-.59,0))
     assert(foot.y>=H(foot.x,foot.z)-.002,'foot through bed')
   }
 }
}
for(const h of life3)assert(h.grounded&&h.moved,'bottom contact and travel')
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
// The tigerfish patrol the glass together, turning back if a hippo fills the way, clear of the hippos, the walls and each other.
{const F=tigers.g.userData.tigers,l=new T.Vector3(),last=F.map(f=>f.p.clone()),yaw=F.map(f=>f.yaw),spin=F.map(f=>f.w),still=F.map(()=>0)
 const r={step:0,turn:0,jerk:0,inside:0,close:0,gap:9,from:99,to:-99,spread:0,still:0,speed:0};let n=0
 for(let i=0;i<60*600;i++){const t=900+i/60;for(const a of hippos){a.brain(a,t,1/60);a.g.updateMatrixWorld(true)}tigers.brain(tigers,t,1/60)
   F.forEach((f,j)=>{r.step=Math.max(r.step,f.p.distanceTo(last[j]));last[j].copy(f.p);r.turn=Math.max(r.turn,Math.abs(f.yaw-yaw[j]));yaw[j]=f.yaw;r.jerk=Math.max(r.jerk,Math.abs(f.w-spin[j]));spin[j]=f.w
     assert(f.p.y<lvl-.19&&f.p.y>H(f.p.x,f.p.z)+.2&&inside(f.p.x,f.p.z,pool),'tigerfish in the water');assert(f.s>=.6&&f.s<=.8,'tigerfish keep their size');still[j]=f.v<.03?still[j]+1/60:0;r.still=Math.max(r.still,still[j])})
   if(i%30)continue;n++;const mx=F.reduce((q,f)=>q+f.p.x,0)/7,mz=F.reduce((q,f)=>q+f.p.z,0)/7;r.spread+=F.reduce((q,f)=>q+Math.hypot(f.p.x-mx,f.p.z-mz),0)/7;{const q=mz;r.from=Math.min(r.from===99?q:r.from,q);r.to=Math.max(r.to,q)}
   F.forEach((f,j)=>{for(const a of hippos){l.copy(f.p);a.g.worldToLocal(l);if(Math.abs(l.z)<1&&Math.hypot(l.x,l.y)<.62)r.inside++}F.forEach((o,k)=>{if(k>j){const d=f.p.distanceTo(o.p);r.gap=Math.min(r.gap,d);if(d<.14)r.close++}})})}
 r.spread/=n;r.inside/=n*7;r.close/=n*21;console.log('Tigerfish:',JSON.stringify(r))
 assert(r.to-r.from>8,'patrol the glass');assert(r.spread<3,'stay in a group');assert(r.step<.03&&r.turn<.03&&r.jerk<.06,'swim smoothly');assert(r.inside<.004&&r.close<.004,'keep clear');assert(r.still<8,'never stuck')}
console.log('Hippo pool, unchanged trail heights, nostril clearance and fifteen simulated minutes together passed')
