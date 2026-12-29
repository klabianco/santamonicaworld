// Butterflies settle gently, hold their wings up at rest, and drink from the firespike with the tongue in the flower.
const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs')
const read=f=>fs.readFileSync(__dirname+'/../wild-walk/'+f+'.js','utf8')
const walk=read('walk'),ctx=vm.createContext({assert,console})
vm.runInContext(read('three'),ctx)
vm.runInContext(`{let k=${+process.env.ZOO_SEED||2718};Math.random=()=>((k=k*16807%2147483647)/2147483647)}
const T=THREE,V=T.Vector3,scene=new T.Scene(),pi=Math.PI,tau=2*pi,C=Math.cos,S=Math.sin,cpu=true,gameHost=null,AREA_HOOKS=[],GiraffeView={rim:[]}
function H(x,z){return .06*x}
function detail(m){return m}
${walk.slice(walk.indexOf('let seed='),walk.indexOf('function animal('))}
${read('life')}
lifeCam={position:new V(0,1.65,0)}
const nearest=(x,z)=>({d:Math.abs(x)}),data={water:[]},inside=()=>false,FIRESPIKE_FLOWERS=[]
for(let i=0;i<24;i++)FIRESPIKE_FLOWERS.push([2+.3*(i%4),1.3+.034*(i%2),1+.2*Math.floor(i/4),i*1.7,.9])
makeFlies()
const A=[...ACTORS].filter(a=>a.g.userData.species==='butterfly'),last=A.map(a=>a.g.position.clone()),still=A.map(()=>0),seen=new Set()
assert.equal(A.length,5)
let step=0,feeds=0,ground=0,reach=0,low=9,high=-9,share=9;const was=A.map(()=>0),jump=[]
for(let n=0;n<60*900;n++){A.forEach((a,i)=>{
 a.brain(a,n/60,1/60);const g=a.g,p=g.position,u=g.userData,d=p.distanceTo(last[i]);last[i].copy(p)
 if(n>5)step=Math.max(step,d)
 still[i]=d===0?still[i]+1:0
 if(still[i]===10){if(p.y<1)ground++;assert.ok(p.y>1||Math.abs(p.y-H(p.x,p.z)-.005)<1e-6,'rests on the ground or a flower, not in the air')}
 if(still[i]>5){const r=u.wings[1].rotation.z;assert.equal(u.wings[0].rotation.z,-r);low=Math.min(low,r);high=Math.max(high,r)}
 if(u.feeding&&!was[i]){feeds++;seen.add(p.x.toFixed(2)+p.z.toFixed(2))
   // The tongue tip lies at the open end of some flower.
   g.updateWorldMatrix(true,true);const tip=u.straw.localToWorld(new V(0,-.0165,.0085))
   reach=Math.max(reach,Math.min(...FIRESPIKE_FLOWERS.map(f=>Math.hypot(tip.x-f[0]-.036*Math.cos(f[3]),tip.y-f[1]-.0252,tip.z-f[2]-.036*Math.sin(f[3])))))}
 if(!still[i])assert.ok(!u.straw.visible,'tongue out in flight')
 was[i]=u.feeding||0})
 if(n%30===0)for(let i=0;i<5;i++)for(let j=0;j<i;j++)if(was[i]&&was[j])share=Math.min(share,last[i].distanceTo(last[j]))}
console.log('Butterflies: drinks',feeds,'at',seen.size,'flowers, ground rests',ground,'largest step',step.toFixed(3),'tongue to flower',reach.toFixed(4),'wings',low.toFixed(2),'to',high.toFixed(2),'closest pair',share.toFixed(3))
assert.ok(feeds>40&&seen.size>10&&ground>5)
assert.ok(step<.05,'no jumps');assert.ok(reach<.012,'tongue in the flower')
assert.ok(low>.05&&high>1.2&&high<1.57,'wings open and close above the back');assert.ok(share>.01,'one butterfly to a flower')
`,ctx)
