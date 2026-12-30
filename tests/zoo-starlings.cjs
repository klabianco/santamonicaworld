// The emerald starling flock: hops and pecks on the ground, flies up to the limb together, comes back down.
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
 let hour=11;H=()=>0;habitatClock=()=>({month:4,hour});const old=new Set(ACTORS),N=starlingFlock(0,0,[-.9,-1,.8],[.8,-1.55,.98]);assert.equal([...ACTORS].filter(a=>!old.has(a)).length,5)
 let step=0,turn=0,close=9,far=0,low=9,ups=0,allUp=0,was=false,wasAll=false,walk=0,last=N.map(()=>null),lq=N.map(()=>null);const pecks=N.map(()=>0),busy=N.map(()=>false)
 for(let n=0;n<60*600;n++){for(const a of N)a.brain(a,n/60,1/60);let sit=0
   N.forEach((a,i)=>{const p=a.g.position,u=a.g.userData;if(last[i])step=Math.max(step,p.distanceTo(last[i]));last[i]=p.clone();if(lq[i])turn=Math.max(turn,a.g.quaternion.angleTo(lq[i]));lq[i]=a.g.quaternion.clone();low=Math.min(low,p.y)
     const b=u.body.rotation.x>.55;if(b&&!busy[i])pecks[i]++;busy[i]=b;if(u.mode==='sit')sit++
     if(!/rise|drop|sit/.test(u.mode)){far=Math.max(far,Math.hypot(p.x,p.z));for(let j=0;j<i;j++){const q=N[j].g;if(!/rise|drop|sit/.test(q.userData.mode))close=Math.min(close,q.position.distanceTo(p))}}})
   if(sit&&!was)ups++;was=sit>0;if(sit===5&&!wasAll)allUp++;wasAll=sit===5}
 hour=22;for(let n=60*600;n<60*640;n++)for(const a of N)a.brain(a,n/60,1/60)
 const night=N.map(a=>a.g.userData.mode)
 console.log('Starlings: pecks',pecks,'flights up',ups,'all five up',allUp,'step',step.toFixed(3),'turn',turn.toFixed(3),'closest on ground',close.toFixed(2),'farthest',far.toFixed(2),'lowest',low,'night',night.join())
 assert.ok(Math.min(...pecks)>60&&allUp>8,'feeds, then flies up together');assert.ok(step<.08&&turn<.2&&low>=0,'no jumps');assert.ok(close>.08&&far<1.2,'stays in the patch');assert.ok(night.every(m=>m==='sit'))
}).toString().slice(5,-1)+'}',context)
