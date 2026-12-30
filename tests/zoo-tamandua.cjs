// The tamandua: it feeds at both holes of the mound, stands upright with its paws on the ledge, and keeps its feet and tail on the deck.
const assert=require('node:assert/strict')
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm')
const read=f=>fs.readFileSync(path.join(__dirname,'../wild-walk',f+'.js'),'utf8')
const walk=read('walk'),areas=read('areas'),context=vm.createContext({assert,console})
vm.runInContext(read('three'),context)
vm.runInContext(`
const T=THREE,V=T.Vector3,scene=new T.Scene(),pi=Math.PI,tau=2*pi,C=Math.cos,S=Math.sin,cpu=true,gameHost=null,AREA_HOOKS=[],GiraffeView={rim:[]}
function detail(m){return m}
function H(x,z){return x>9?.1:-.5}
${walk.slice(walk.indexOf('let seed='),walk.indexOf('function animal('))}
${read('life')}
${walk.slice(walk.indexOf('function inside('),walk.indexOf('// Reject distant segments'))}
${areas.slice(areas.indexOf('const tamarinTailPath='),areas.indexOf('// Parker Aviary ('))}
`,context)
vm.runInContext('var nearest=()=>null,habitatObjects=()=>[],trunkGap=()=>9',context)
const seedRandom=n=>vm.runInContext(`{let k=${n};Math.random=()=>((k=k*16807%2147483647)/2147483647)}`,context)
seedRandom(+process.env.ZOO_SEED||2718)
vm.runInContext('{'+(()=>{
 let hour=12;habitatClock=()=>({month:11,hour});H=()=>84
 const A=tamandua(),g=A.g,u=g.userData,p=g.position,D=TAMANDUA_DECK,v=new V(),lp=p.clone(),lq=g.quaternion.clone(),js=()=>[u.body,u.head,...u.tail,...u.bones.flatMap(b=>[b.a,b.b])]
 const r={step:0,turn:0,joint:0,paw:0,gait:0,floor:9,tail:9,edge:9,short:0,nose:[0,0],ledge:0,mound:9,sink:9},n=[0,0],modes={};let on=false,was=js().map(m=>m.quaternion.clone()),feet=u.bones.map(b=>b.f.position.clone()),up=false,fed=false,tongue=0,scrapes=0,sc=false
 const sa=Math.sin(D.a),ca=Math.cos(D.a),own=m=>{const x=m.x-D.x,z=m.z-D.z;return [x*sa+z*ca,m.y-D.y,x*ca-z*sa]}
 const run=(from,to)=>{for(let k=from;k<to;k++){on=k>120;A.brain(A,k/60,1/60);modes[u.mode]=(modes[u.mode]||0)+1/60
   if(on){r.step=Math.max(r.step,p.distanceTo(lp));r.turn=Math.max(r.turn,g.quaternion.angleTo(lq))};lp.copy(p);lq.copy(g.quaternion)
   js().forEach((m,i)=>{const q=m.quaternion.angleTo(was[i]);if(!on);else if(i<7)r.joint=Math.max(r.joint,q);else if(q>r.gait)r.gait=q;was[i].copy(m.quaternion)})
   u.bones.forEach((b,i)=>{r.paw=Math.max(r.paw,b.f.position.distanceTo(feet[i]));feet[i].copy(b.f.position)})
   r.short=Math.max(r.short,u.short);tongue=Math.max(tongue,u.tongue.scale.z)
   const hi=u.rear>.98;if(hi&&!up)n[1]++;up=hi;const lo=!u.hole&&u.reach>.98;if(lo&&!fed)n[0]++;fed=lo
   if(k%5)continue;g.updateMatrixWorld(true)
   for(const b of u.bones){const f=own(b.f.localToWorld(v.set(0,0,0)));r.floor=Math.min(r.floor,f[1]);r.edge=Math.min(r.edge,D.r-Math.max(Math.abs(f[0]),Math.abs(f[2])));if(u.rear>.999&&b.d>0)r.ledge=Math.max(r.ledge,Math.abs(f[1]-TAMANDUA_LEDGE[1]-.02),Math.abs(f[0]-TAMANDUA_LEDGE[0]))}
   u.tail.forEach((l,i)=>{const f=own(l.localToWorld(v.set(0,0,-.1)));r.tail=Math.min(r.tail,f[1]-[.031,.0245,.018,.013,.007][i])})
   const N=own(u.head.localToWorld(v.set(0,-.036,.236)));r.sink=Math.min(r.sink,N[1])
   if(u.reach>.98&&u.off<.02){const [w,h]=TAMANDUA_HOLES[u.hole];r.nose[u.hole]=Math.max(r.nose[u.hole],Math.hypot(N[0]-w,N[1]-h,N[2]));r.mound=Math.min(r.mound,w-N[0])}}}
 run(0,60*1000);hour=22;run(60*1000,60*1150);assert.ok(u.mode==='doze'&&u.low===1,'asleep at night')
 console.log('Tamandua:',JSON.stringify({low:n[0],high:n[1],tongue,r,modes}))
 assert.ok(n[0]>=4&&n[1]>=3,'feeds low and high');assert.ok(tongue>.12,'long tongue')
 assert.ok(r.step<.006&&r.turn<.05&&r.joint<.06&&r.paw<.03&&r.gait<.35,'smooth')
 assert.ok(r.short<.012,'feet reach where they stand');assert.ok(r.floor>.015&&r.tail>-.012&&r.sink>0,'nothing under the deck');assert.ok(r.edge>.02,'stays on the deck')
 assert.ok(r.nose[0]<.05&&r.nose[1]<.05&&r.mound>-.03,'nose at the hole');assert.ok(r.ledge<.02,'paws on the ledge')
}).toString().slice(5,-1)+'}',context)
