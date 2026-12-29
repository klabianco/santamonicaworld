// The turtles below Rady Falls bask, walk down, swim, dive and climb out again without jumps or collisions.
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
 const old=new Set(ACTORS);radyTurtles([-101.35,16.75,1.75,1.35,.13,[[-102,16.05,true,false],[-101.25,16.2,false,false],[-100.55,16.25,true,true],[-101.65,16.75,false,true]]],[-103.3,13.1,2.3,1.35],0)
 const N=[...ACTORS].filter(a=>!old.has(a)),lp=N.map(a=>a.g.position.clone()),ly=N.map(a=>a.g.rotation.y),seen=N.map(()=>new Set())
 let step=0,turn=0,near=9,out=0,high=-9,low=9,rounds=0;const was=N.map(()=>'')
 for(let n=0;n<60*1500;n++){for(const a of N)a.brain(a,n/60,1/60)
   N.forEach((a,i)=>{const p=a.g.position,m=a.g.userData.mode;step=Math.max(step,p.distanceTo(lp[i]));lp[i].copy(p);turn=Math.max(turn,Math.abs(wrapA(a.g.rotation.y-ly[i])));ly[i]=a.g.rotation.y;seen[i].add(m);if(m==='bask'&&was[i]==='out')rounds++;was[i]=m
     if(m==='bask')low=Math.min(low,p.y);high=Math.max(high,p.y);if(p.x< -107||p.x> -98.5||p.z>18||p.z<11)out++
     N.forEach((b,j)=>{if(j>i)near=Math.min(near,p.distanceTo(b.g.position)-(.19*(a.g.scale.x+b.g.scale.x)))})})}
 console.log('Turtles:',N.length,'returns to the beach',rounds,'step',step.toFixed(4),'turn',turn.toFixed(4),'closest gap',near.toFixed(3),'basking height from',low.toFixed(3),'highest',high.toFixed(3),'frames outside',out,seen.map(s=>s.size).join(' '))
 assert.ok(rounds>=6&&seen.every(s=>s.size===4),'every turtle swims and basks');assert.ok(step<.012&&turn<.035,'smooth');assert.ok(out===0&&near>-.06,'in the pool, not on top of each other');assert.ok(low>.025&&high<.14,'on the beach')
}).toString().slice(5,-1)+'}',context)
