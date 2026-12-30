// The painted terrapin basks on its log: neck slowly out and in, never jerking, feet on the log, tucked in at night.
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
 let hour=11;H=()=>.3;habitatClock=()=>({month:1,hour});const old=new Set(ACTORS);terrapinLog(0,[0,.1,0],[.5,.47,2.7],null)
 const N=[...ACTORS].filter(a=>!old.has(a));assert.equal(N.length,1);const a=N[0],g=a.g,u=g.userData,q=new V(),l=new V(),p=g.position.clone(),box=new T.Box3()
 let step=0,high=-9,low=9,ups=0,was=0,gap=0,foot=0
 const tick=n=>{a.brain(a,n/60,1/60);g.updateMatrixWorld(true);q.set(0,.012,.078).applyMatrix4(u.head.matrixWorld);if(n)step=Math.max(step,q.distanceTo(l));l.copy(q)}
 for(let n=0;n<60*900;n++){tick(n);const y=q.y-g.position.y;high=Math.max(high,y);low=Math.min(low,y);if(u.up>.95&&was<=.95)ups++;was=u.up
   if(n%30===0){gap=Math.max(gap,u.head.position.distanceTo(new V(0,0,1).applyMatrix4(u.neck.matrix)));u.legs.forEach(k=>foot=Math.max(foot,Math.abs(k.position.y-k.scale.y+.028)))}}
 hour=22;for(let n=60*900;n<60*960;n++)tick(n)
 console.log('Terrapin: stretches',ups,'snout high',high.toFixed(3),'low',low.toFixed(3),'step',step.toFixed(4),'neck gap',gap.toFixed(4),'foot off',foot.toFixed(4),'at night',u.up.toFixed(3))
 assert.ok(ups>=4&&ups<16&&high>.25&&low<.13,'cranes up and rests');assert.ok(step<.004,'slow');assert.ok(gap<.001&&foot<.001,'joined up');assert.ok(u.up<.01&&u.lids.visible&&g.position.equals(p),'tucked in at night')
}).toString().slice(5,-1)+'}',context)
