// One tortoise at a time soaks in the mud pan, sinks to its shell rim, walks out through the gap and dries off.
const assert=require('node:assert/strict')
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm')
const read=f=>fs.readFileSync(path.join(__dirname,'../wild-walk',f+'.js'),'utf8')
const walk=read('walk'),areas=read('areas'),context=vm.createContext({assert,console})
vm.runInContext(read('three'),context)
vm.runInContext(`
const T=THREE,V=T.Vector3,scene=new T.Scene(),pi=Math.PI,tau=2*pi,C=Math.cos,S=Math.sin,cpu=true,gameHost=null,AREA_HOOKS=[],GiraffeView={rim:[]}
function detail(m){return m}
function H(x,z){return .08*x}
${walk.slice(walk.indexOf('let seed='),walk.indexOf('function animal('))}
${read('life')}
${walk.slice(walk.indexOf('function inside('),walk.indexOf('// Reject distant segments'))}
${areas.slice(areas.indexOf('const tamarinTailPath='),areas.indexOf('// Parker Aviary ('))}
`,context)
vm.runInContext('var nearest=()=>null,habitatObjects=()=>[],trunkGap=()=>9',context)
const seedRandom=n=>vm.runInContext(`{let k=${n};Math.random=()=>((k=k*16807%2147483647)/2147483647)}`,context)
seedRandom(+process.env.ZOO_SEED||2718)
vm.runInContext('const tortoiseEdge=()=>{},tortoiseGarden=()=>{}\n'+areas.slice(areas.indexOf('const TORTOISE_YARD='),areas.indexOf('function gharial('))+areas.slice(areas.indexOf('AREA_HOOKS.push([62,452,'),areas.indexOf('// Mountain lions, peccaries')),context)
vm.runInContext('{'+(()=>{
 nearest=()=>({X:0,Z:0,d:99});trunkGap=(x,z)=>Math.min(9,...YARD_SOLIDS.map(([u,v,r])=>Math.hypot(x-u,z-v)-r))
 let hour=13;habitatClock=()=>({month:6,hour})
 const old=new Set(ACTORS);AREA_HOOKS.at(-1)[2]()
 const N=[...ACTORS].filter(a=>!old.has(a)),P=TORT_PAN,lp=N.map(a=>a.g.position.clone()),ly=N.map(a=>a.g.rotation.y),lh=N.map(a=>a.g.userData.head.position.y)
 const soaks=N.map(()=>0),was=N.map(()=>0);let step=0,turn=0,neck=0,two=0,deep=9,close=9,dry=0,side=0,shut=0,night=0,who='',longest=0
 for(let n=0;n<60*3600;n++){if(n===60*2700)hour=22;let k=0;N.forEach((a,i)=>{a.brain(a,n/60,1/60);const g=a.g,u=g.userData,p=g.position,r=Math.hypot(p.x-P.x,p.z-P.z)
   if(n>5)step=Math.max(step,p.distanceTo(lp[i]));lp[i].copy(p);turn=Math.max(turn,Math.abs(wrapA(g.rotation.y-ly[i])));ly[i]=g.rotation.y;if(n)neck=Math.max(neck,Math.abs(u.head.position.y-lh[i]));lh[i]=u.head.position.y
   if(u.soak>.99){k++;deep=Math.min(deep,p.y+.357*.86-H(p.x,p.z));if(!u.coat.visible)shut++;longest=Math.max(longest,u.wal?.left||0)}
   if(u.soak>.99&&!was[i]){soaks[i]++;if(hour===22)night++}was[i]=u.soak>.99
   // Crossing the stone ring happens only at the gap.
   if(r>1.7&&r<2.3&&((p.x-P.x)*P.dir[0]+(p.z-P.z)*P.dir[1])/r<.8)side++
   if(!u.pan&&!u.coat.visible&&soaks[i])dry=1
   for(const b of N)if(b!==a&&(u.pan||b.g.userData.pan)){const d=b.g.position.distanceTo(p);if(d<close){close=d;who=[n/60|0,u.wal?'soaking '+u.wal.k.toFixed(0):u.out?'leaving':u.md,b.g.userData.fo?'contest':b.g.userData.md,r.toFixed(1)].join()}}});if(k>1)two++}
 console.log('Tortoise mud: soaks',soaks.join(' '),'at night',night,'longest s',longest|0,'rim over the ground m',deep.toFixed(3),'step',step.toFixed(3),'turn',turn.toFixed(3),'neck',neck.toFixed(3),'closest',close.toFixed(2),who,'over the stones',side,'two at once',two)
 assert.ok(soaks.reduce((a,b)=>a+b)>=4&&soaks.filter(Boolean).length>1,'several take turns');assert.equal(two,0);assert.equal(side,0,'uses the gap');assert.equal(shut,0,'muddy while soaking');assert.ok(dry,'the mud dries off')
 assert.ok(deep>-.03&&deep<.12,'mud reaches the shell rim');assert.ok(step<.02&&turn<.02&&neck<.02,'smooth');assert.ok(close>1.15,'nobody walks into the soaker '+close)
}).toString().slice(5,-1)+'}',context)
