// The playful wombat bounces off all four feet, gallops and stops, stays in its yard, and nobody walks through the log.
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
trunkGap=()=>9;lifeCam=null
const inside=(x,z,p)=>{let c=false;for(let i=0,j=p.length-1;i<p.length;j=i++){const [a,b]=p[i],[e,f]=p[j];if((b>z)!==(f>z)&&x<(e-a)*(z-b)/(f-b)+a)c=!c}return c}
insideBy=(x,z,p,m)=>inside(x,z,p)&&inside(x+m,z,p)&&inside(x-m,z,p)&&inside(x,z+m,p)&&inside(x,z-m,p)
const yard=[[-5,-7],[5,-7],[5,7],[-5,7],[-5,-7]],solids=[[-1.2,0,1.2,0,.32],[-2,4.5,-2,4.5,1.2]]
const both=[[3,-2,true],[2,3,false]].map(([x,z,playful])=>actor(()=>wombatActor(x,z,0),g=>{const go=roamer(g,yard,{spot:()=>wombatSpot(g,yard,solids),pivot:true,speed:.45,leg:.2,swing:.5,space:1,bob:.02,graze:.5,pause:[3,10],atGoal:wombatHold,extra:wombatLife,interrupt:()=>{const q=g.userData.fresh;g.userData.fresh=false;return q}});return playful?wombatPlay(g,go,yard,solids):go}))
const was=both.map(a=>a.g.position.clone()),yaw=both.map(a=>a.g.rotation.y),v=new V(),kinds=new Set()
let step=0,turn=0,log=0,plays=0,prev=null,fly=0,fast=0,deep=0,waddle=0,played=0,near=9
const sole=g=>{let m=9;g.updateWorldMatrix(true,true);for(const l of g.userData.legs)l.userData.paw.traverse(q=>{if(!q.isMesh)return;const P=q.geometry.attributes.position;for(let i=0;i<P.count;i+=3){v.fromBufferAttribute(P,i).applyMatrix4(q.matrixWorld);m=Math.min(m,v.y-H(v.x,v.z))}});return m}
for(let n=0;n<60*1200;n++){both.forEach((a,i)=>{a.brain(a,n/60,1/60);const g=a.g,p=g.position,u=g.userData,d=p.distanceTo(was[i]),q=Math.abs(wrapA(g.rotation.y-yaw[i]));was[i].copy(p);yaw[i]=g.rotation.y
   if(n){step=Math.max(step,d);turn=Math.max(turn,q)}
   assert.ok([p.x,p.y,p.z,g.rotation.x,g.rotation.z].every(Number.isFinite));assert.ok(inside(p.x,p.z,yard),'out of the yard')
   if(Math.abs(p.x)<1.2&&Math.abs(p.z)<.4)log++
   if(!u.play&&d>.004)waddle=Math.max(waddle,Math.abs(g.rotation.z))
   if(i===1)assert.ok(!u.play)
   if(u.play){played++;kinds.add(u.play);fast=Math.max(fast,d*60);if(n%5===0||u.play==='hop'){const s=sole(g);deep=Math.min(deep,s);if(u.play==='hop')fly=Math.max(fly,s)}}
   if(i===0){if(u.play&&!prev)plays++;prev=u.play||null}})
 near=Math.min(near,was[0].distanceTo(was[1]))}
console.log('Wombats: bursts',plays,'seconds',Math.round(played/60),'top speed',fast.toFixed(2),'highest hop',fly.toFixed(3),'deepest paw',deep.toFixed(4),'step',step.toFixed(3),'turn',turn.toFixed(3),'waddle',waddle.toFixed(3),'in log',log,'nearest',near.toFixed(2),[...kinds].join(' '))
assert.ok(plays>4);for(const k of ['still','jerk','toss','hop','dash','stop','spin'])assert.ok(kinds.has(k),k)
assert.ok(fly>.08,'all four feet leave the ground');assert.ok(fast>2);assert.ok(deep>-.02,'paws underground');assert.ok(step<.06&&turn<.13,'no jumps');assert.ok(waddle>.04);assert.equal(log,0);assert.ok(near>.6)
`,ctx)
