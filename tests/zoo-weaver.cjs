// The weaver male goes round his day: hangs under the nest beating his wings, strips leaves, weaves, rests. Feet hold on; nothing jumps.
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
 let hour=11;H=()=>0;habitatClock=()=>({month:4,hour});const old=new Set(ACTORS);weaverTree(0,0)
 const N=[...ACTORS].filter(a=>!old.has(a));assert.equal(N.length,1);const a=N[0],g=a.g,u=g.userData,l=g.position.clone(),q=new V(),up=new V(),seen={},time={}
 let step=0,was='',flaps=0,open=0,upside=9,right=-9,perchLow=9,strip=0,last=null,turn=0,lq=g.quaternion.clone()
 for(let n=0;n<60*900;n++){a.brain(a,n/60,1/60);const m=u.mode;if(n)step=Math.max(step,g.position.distanceTo(l));l.copy(g.position);turn=Math.max(turn,g.quaternion.angleTo(lq));lq.copy(g.quaternion)
   if(m!==was){seen[m]=(seen[m]||0)+1;was=m;last=n}time[m]=(time[m]||0)+1/60
   if(u.strip.visible)strip+=1/60
   up.set(0,1,0).applyQuaternion(g.quaternion);if(m==='hang'&&n-last>90){upside=Math.min(upside,9);right=Math.max(right,up.y);if(u.flap>.9)flaps+=1/60;assert.ok(u.wings[0].visible)}
   if(m==='perch'&&n-last>60){perchLow=Math.min(perchLow,up.y);assert.ok(u.folded.visible&&!u.wings[0].visible)}}
 hour=22;for(let n=60*900;n<60*960;n++)a.brain(a,n/60,1/60)
 console.log('Weaver:',JSON.stringify(seen),'beating s',flaps|0,'strip s',strip|0,'hang up.y',right.toFixed(2),'perch up.y',perchLow.toFixed(2),'step',step.toFixed(3),'turn',turn.toFixed(3),'night',u.mode)
 assert.ok(seen.hang>8&&seen.weave>4&&seen.leaf===seen.weave,'displays and builds');assert.ok(flaps>40&&right<-.6,'upside down, wings beating');assert.ok(perchLow>.85&&strip>5,'upright on the twig, carries strips')
 assert.ok(step<.09&&turn<.3,'no jumps');assert.equal(u.mode,'perch')
}).toString().slice(5,-1)+'}',context)
