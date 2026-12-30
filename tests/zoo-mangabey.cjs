// Mangabeys: they tear bark, pick at the wood, fill their cheeks, keep their order along the log, and never slide or jump.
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
 const M={all:[],strips:[],log:null},n0=ACTORS.size;mangabeyLog(M);mangabey(M,0);mangabey(M,1);const A=[...ACTORS].slice(n0+1);assert.equal(A.length,2)
 const w=new T.Vector3(),q=new T.Vector3(),R0={torn:[0,0],tops:[0,0],visits:[[],[]],renewed:0,step:0,turn:0,joint:0,apart:9,grip:[0,0,0],low:9,strips:[9,-9],food:[1,0],stuck:0,by:{}},S0=[{m:'',s:0},{m:'',s:0}];let on=M.strips.map(()=>true)
 for(let n=1;n<=60*60*20;n++){for(const [i,a] of A.entries()){const g=a.g,u=g.userData,p=g.position,o=S0[i];w.copy(p);const yaw=g.rotation.y,J=[...u.legs,u.tail,u.body,u.head].map(l=>l.rotation.x);a.brain(a,n/60,1/60);if(n<120)continue
   R0.step=Math.max(R0.step,w.distanceTo(p));R0.turn=Math.max(R0.turn,Math.abs(wrapA(g.rotation.y-yaw)));[...u.legs,u.tail,u.body,u.head].forEach((l,k)=>{const d=Math.abs(l.rotation.x-J[k]);R0.joint=Math.max(R0.joint,d);if(d>(R0.by[u.mode]||0))R0.by[u.mode]=+d.toFixed(3)})
   if(u.mode!==o.m){if(u.mode==='drop')R0.torn[i]++;if(u.mode==='top')R0.tops[i]++;o.m=u.mode;o.s=0}else R0.stuck=Math.max(R0.stuck,o.s+=1/60);if(!R0.visits[i].includes(u.at))R0.visits[i].push(u.at);R0.food=[Math.min(R0.food[0],u.food),Math.max(R0.food[1],u.food)]
   if(u.mode==='pull'&&o.s>.2){g.updateMatrixWorld(true);M.log.updateMatrixWorld(true);M.strips[u.at].limb.localToWorld(q.set(.2,.155,0));const l=u.legs[0];l.localToWorld(w.set(0,-.3,.03));w.z=q.z;const d=w.distanceTo(q);R0.grip[0]=Math.max(R0.grip[0],d);R0.grip[1]+=d;R0.grip[2]++}
   if(n%31===0&&u.mode==='look'&&u.sit>.99){g.updateMatrixWorld(true);u.body.localToWorld(q.set(0,-.1,.0));R0.low=Math.min(R0.low,q.y-H(q.x,q.z))}}
   R0.apart=Math.min(R0.apart,Math.abs(A[0].g.position.z-A[1].g.position.z));assert(A[0].g.position.z<A[1].g.position.z,'they swapped places')
   M.strips.forEach((s,k)=>{if(s.on&&!on[k])R0.renewed++;on[k]=s.on;if(n%300===0&&!s.on&&s.fall>=1){M.log.updateMatrixWorld(true);s.limb.localToWorld(q.set(.137,.09,0));const h=q.y-H(q.x,q.z);R0.strips=[Math.min(R0.strips[0],h),Math.max(R0.strips[1],h)]}})}
 R0.grip[1]/=R0.grip[2];console.log('Mangabeys:',JSON.stringify(R0))
 assert(R0.torn.every(k=>k>=5)&&R0.tops.every(k=>k>=2)&&R0.renewed>=5);assert(R0.visits.every(v=>v.length>=3));assert(R0.step<.06&&R0.turn<.08&&R0.joint<.2);assert(R0.apart>.5);assert(R0.grip[1]<.07&&R0.grip[0]<.16);assert(R0.strips[0]>-.03&&R0.strips[1]<.14);assert(R0.stuck<40&&R0.food[1]>.9)
}).toString().slice(5,-1)+'}',context)
