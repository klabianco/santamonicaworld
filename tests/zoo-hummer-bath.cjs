// The hummingbird at Rady Falls: bathes in the spray, shivers, preens on the upper twig, leaves and returns; none at night.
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
 let hour=11;H=()=>-.2;habitatClock=()=>({month:4,hour});data={water:[[],[[],0]]};const old=new Set(ACTORS);radyBather()
 const N=[...ACTORS].filter(a=>!old.has(a));assert.equal(N.length,1);const [A]=N,g=A.g,u=g.userData,time={},seen={},parts={}
 let was='',last=null,step=0,still=0,shivers=0,sh=0,fluff=0,nightFly=0,hq=null,turn=0,back=0
 for(let n=0;n<60*1200;n++){if(n===60*1000)hour=20;A.brain(A,n/60,1/60);const m=u.mode;time[m]=(time[m]||0)+1/60
   if(m!==was){seen[m]=(seen[m]||0)+1;if(n>60*1060&&m==='fly')nightFly++;was=m}
   if(last&&last.m===m)(m==='fly'?step=Math.max(step,g.position.distanceTo(last.p)):still=Math.max(still,g.position.distanceTo(last.p)));last={m,p:g.position.clone()}
   if(u.shake>sh+.2)shivers++;sh=u.shake;if(m==='bathe')fluff=Math.max(fluff,u.fl);if(u.part>=0)parts[u.part]=1
   const q=u.head.quaternion.clone();if(hq&&u.shake===0)turn=Math.max(turn,q.angleTo(hq));hq=q;if(u.part===2||u.part===3)back=Math.max(back,Math.abs(u.head.rotation.y))}
 console.log('Hummingbird:',JSON.stringify({seen,time,step,still,shivers,fluff,turn,back,parts:Object.keys(parts).length,nightFly}))
 assert(seen.bathe>=8&&Math.abs(seen.bathe-seen.preen)<=1,'every bath is followed by preening');assert(shivers>40);assert(fluff>.9);assert(still<1e-6,'sits still on its twig');assert(step<.3,'flies without jumps '+step);assert(turn<.75);assert(back>1.8,'reaches round to its wing');assert.equal(Object.keys(parts).length,5);assert.equal(nightFly,0);assert.equal(g.visible,false)
}).toString().replace(/^\(\)=>\{/,'').replace(/\}$/,'')+'}',context)
