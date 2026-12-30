// The vervet troop: forages, climbs the poles, sits level on its seat, watches a nearby visitor, stays in its yard.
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
const yard=areas.match(/const VERVET_YARD=(.*)/)[1],poles=areas.match(/const VERVET_POLES=(.*)/)[1]
vm.runInContext('{const p='+yard+',poles='+poles+';'+(()=>{
 H=()=>69;habitatClock=()=>({month:4,hour:11});const old=new Set(ACTORS),plats=poles.map(([x,z,y])=>[x+.8,y,z+.2,x+.01,z]),sizes=[.78,.7,.75,.66,.58];let n0=0
 for(const [x,,z] of plats)assert(insideBy(x,z,p,.4),'seats clear the net '+x+' '+z)
 for(const [x,z] of poles)assert(insideBy(x-.17,z,p,.3),'poles clear the net '+x+' '+z)
 const eye=lifeCam={position:new V(-47.6,72.9,-13.6)}
 macaqueTroop(plats,(x,z)=>insideBy(x,z,p,.7),{n:5,poly:p,perch:true,build:(x,z,a)=>vervetActor(x,z,a,sizes[n0++%5]),spot:()=>{for(let i=0;i<60;i++){const x=-45.2+Math.random()*4.5,z=-20.6+Math.random()*12;if(insideBy(x,z,p,.6))return [x,z]}return null}})
 const N=[...ACTORS].filter(a=>!old.has(a));assert.equal(N.length,5)
 const prev=N.map(a=>a.g.position.clone());let step=0,ups=0,watch=0,facing=0,out=0,low=9,shared=0,groom=0,rump=[9,-9];const high=N.map(()=>false),box=new T.Box3()
 for(let n=0;n<60*900;n++){if(n===60*800)eye.position.x=200
   N.forEach((a,i)=>{a.brain(a,n/60,1/60);const q=a.g.position,u=a.g.userData;step=Math.max(step,q.distanceTo(prev[i]));prev[i].copy(q)
     if(!insideBy(q.x,q.z,p,.03))out++;const up=q.y>71.5;if(up&&!high[i])ups++;high[i]=up;if(u.grooming)groom++
     if(!up)low=Math.min(low,q.y-69)
     if(u.seen&&up){watch++;if(Math.abs(wrapA(Math.atan2(eye.position.x-q.x,eye.position.z-q.z)-a.g.rotation.y))<.1)facing++
       if(watch%100===99&&u.tailAt[1]<-1.24){a.g.updateMatrixWorld(true);box.setFromObject(u.body.children.find(m=>m.isMesh),true);const s=plats.find(s=>Math.hypot(s[0]-q.x,s[2]-q.z)<.3);rump=[Math.min(rump[0],box.min.y-s[1]),Math.max(rump[1],box.min.y-s[1])]}}
     if(n>60*802)assert(!u.seen,'nobody to watch')})
   for(let i=0;i<5;i++)for(let j=0;j<i;j++)if(high[i]&&high[j]&&N[i].g.position.distanceTo(N[j].g.position)<.4)shared++}
 console.log('Vervets:',JSON.stringify({step,ups,watch:watch/60|0,facing:facing/watch,out,low,shared,groom:groom/60|0,rump}))
 assert(ups>=12&&watch>60*60&&facing/watch>.55&&groom>60*20);assert.equal(out,0);assert.equal(shared,0);assert(step<.06);assert(low>-.17);assert(rump[0]>-.05&&rump[1]<.06,'sits on the seat '+rump)
}).toString().replace(/^\(\)=>\{/,'').replace(/\}$/,'')+'}',context)
