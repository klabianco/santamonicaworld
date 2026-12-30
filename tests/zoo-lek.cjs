// The cock-of-the-rock face-off: glare, call, frenzy, stop; feet stay on the limbs and the males keep apart.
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
 let hour=11;H=()=>0;habitatClock=()=>({month:4,hour});const old=new Set(ACTORS);rockLek(0,2,0)
 const N=[...ACTORS].filter(a=>!old.has(a));assert.equal(N.length,3);const [A,C2,F]=N,u=A.g.userData,seen={},gl={near:0,far:0,nn:0,nf:0}
 let was='',step=0,turn=0,apart=9,low=9,off=0,hops=0,flap=[0,0],inHop=false,last=N.map(a=>null),lq=N.map(()=>null),span=[9,-9],since=0,nearAt=false
 for(let n=0;n<60*900;n++){for(const a of N)a.brain(a,n/60,1/60);const m=u.mode
   if(m!==was){if(was==='frenzy'){const k=nearAt?'near':'far';gl[k]+=(n-since)/60;gl[k==='near'?'nn':'nf']++}seen[m]=(seen[m]||0)+1;was=m;since=n;nearAt=F.g.userData.near}
   N.forEach((a,i)=>{if(last[i])step=Math.max(step,a.g.position.distanceTo(last[i]));last[i]=a.g.position.clone();const q=a.g.quaternion.clone().multiply(a.g.userData.body.quaternion).multiply(a.g.userData.head.quaternion);if(lq[i])turn=Math.max(turn,q.angleTo(lq[i]));lq[i]=q})
   apart=Math.min(apart,C2.g.position.x-A.g.position.x);[A,C2].forEach((a,i)=>{low=Math.min(low,a.g.position.y);if(!a.g.userData.hop)off=Math.max(off,Math.abs(a.g.position.y-2));if(m==='frenzy'&&a.g.userData.flap>.6)flap[i]+=1/60})
   if(u.hop&&!inHop)hops++;inHop=u.hop;const p=F.g.userData.p;if(p!=null)span=[Math.min(span[0],p),Math.max(span[1],p)]}
 hour=22;for(let n=60*900;n<60*990;n++)for(const a of N)a.brain(a,n/60,1/60)
 console.log('Lek:',JSON.stringify(seen),'mean frenzy s near',(gl.near/gl.nn).toFixed(1),'far',(gl.far/gl.nf).toFixed(1),'hops',hops,'flapping s',flap.map(v=>v|0),'step',step.toFixed(3),'turn',turn.toFixed(3),'apart',apart.toFixed(2),'female',span.map(v=>v.toFixed(2)).join('..'),'night',u.mode)
 assert.ok(seen.frenzy>25&&seen.call>=seen.frenzy&&hops>60&&Math.min(...flap)>40,'glare, call, frenzy');assert.ok(gl.near/gl.nn>gl.far/gl.nf+2,'they try harder when she is close')
 assert.ok(step<.05&&turn<.25&&apart>.7&&low>=2&&off<1e-6,'no jumps, no collisions, feet on the limb');assert.ok(span[0]>=.1&&span[1]<=.65);assert.equal(u.mode,'glare')
}).toString().slice(5,-1)+'}',context)
