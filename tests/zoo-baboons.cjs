// The hamadryas troop on two rock piles: it walks round the rocks, climbs them, stays on something solid, and the males yawn.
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
trunkGap=()=>9;inside=(x,z)=>Math.hypot(x,z)<14;insideBy=inside;lifeCam=null
const rocks=[[-4,0,2.6,2.1],[5,3,3,1.2]].map(([x,z,s,h])=>({x,y:H(x,z),z,s,h})),seats=rocks.map(({x,y,z,s,h})=>[x+.16*s,y+h*.993,z-.14*s])
const yard=[[-14,-14],[14,-14],[14,14],[-14,14],[-14,-14]]
// The third animal starts inside a rock and must be moved out.
baboonTroop(yard,(x,z)=>Math.hypot(x,z)<13,seats,['male','female'],[[0,8,'male'],[-4,.5,'female'],[1,-7,'female'],[-2,-8,'gelada']],null,rocks)
const A=[...ACTORS],stone=rockYard(rocks,()=>true,seats).top,last=A.map(a=>a.g.position.clone()),was=A.map(()=>0),high=A.map(()=>false)
assert.equal(A.length,6)
let rump=0,sits=0;const V9=new V(),under=(g,m)=>{g.updateWorldMatrix(true,true);let lo=9;const P=m.geometry.attributes.position;for(let j=0;j<P.count;j+=2){V9.fromBufferAttribute(P,j).applyMatrix4(m.matrixWorld);lo=Math.min(lo,V9.y-H(V9.x,V9.z))}return lo}
let step=0,yawns=0,fangs=0,climbs=0,downs=0,sat=0,snap=0,gaze=0,gazes=0;const head=A.map(()=>[0,0])
for(let n=0;n<60*1200;n++)A.forEach((a,i)=>{
 a.brain(a,n/60,1/60)
 const g=a.g,p=g.position,u=g.userData,ground=H(p.x,p.z),rock=stone(p.x,p.z)
 step=Math.max(step,p.distanceTo(last[i]));last[i].copy(p)
 assert.ok(rock<p.y+.75,'baboon inside a rock '+[p.x,p.y,p.z,rock])
 const on=Math.abs(p.y-seats[0][1])<.05&&rock>ground+.5||Math.abs(p.y-seats[1][1])<.05&&rock>ground+.5
 if(on){sat++;if(!high[i])climbs++}else if(high[i])downs++;high[i]=on
 const y=u.yawn||0
 if(y>0&&!was[i]){yawns++;assert.ok(u.maw,'only males yawn')}
 if(y>.99){fangs++;assert.ok(u.maw.visible&&u.body.rotation.x<-.9,'yawns sitting up')}
 if(y>0||was[i]>0)snap=Math.max(snap,Math.abs(u.head.rotation.x-head[i][0]),Math.abs(u.head.rotation.y-head[i][1]))
 head[i]=[u.head.rotation.x,u.head.rotation.y];was[i]=y
 if(!on&&!u.low&&u.body.rotation.x<-.945&&n%120===0&&p.y<H(p.x,p.z)+.01){sits++;rump=Math.max(rump,Math.abs(under(a.g,u.body.children.find(m=>m.isMesh))))}
 if(on&&!y&&u.body.rotation.x<-.94){gaze+=u.body.rotation.x+u.head.rotation.x;gazes++}
})
console.log('Baboons: climbs',climbs,'downs',downs,'on rock s',sat/60|0,'yawns',yawns,'mouth wide s',(fangs/60).toFixed(1),'largest step',step.toFixed(3),'head',snap.toFixed(3),'sitting gaze',(gaze/gazes).toFixed(2))
console.log('Sitting on the ground',sits,'rump off the ground',rump.toFixed(3))
assert.ok(sits>20&&rump<.04,'a sitting baboon rests on the ground')
assert.ok(climbs>5&&downs>4&&sat>600,'they climb up and down')
assert.ok(yawns>8&&fangs/60/yawns>.8,'the males yawn')
assert.ok(step<.16&&snap<.05,'nobody jumps')
assert.ok(Math.abs(gaze/gazes)<.25,'a sitting baboon looks ahead')
`,ctx)
