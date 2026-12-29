// Gharials lie still under water, snap at a passing fish, and swallow it or lose it.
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
 nearest=(x,z)=>({X:12,Z:z,d:Math.abs(12-x)});habitatClock=()=>({month:6,hour:12})
 const pool=[[9,-8],[9,8],[-9,8],[-9,-8],[9,-8]],old=new Set(ACTORS);gharials(pool,0,[[10.5,0],[10.5,5]])
 const N=[...ACTORS].filter(a=>!old.has(a)),school=N.find(a=>a.g.userData.fish),G=N.filter(a=>a!==school),F=school.g.userData.fish,v=new V(),q=new V(),box=new T.Box3()
 const lf=F.map(f=>f.p.clone()),lp=G.map(a=>a.g.position.clone()),ly=G.map(a=>a.g.rotation.y),was=G.map(()=>'')
 let strikes=0,caught=0,missed=0,still=0,hit=0,above=-9,under=-9,fish=0,body=0,turn=0,quick=9,up=-9
 for(let n=0;n<60*1500;n++){for(const a of N)a.brain(a,n/60,1/60)
   F.forEach((f,i)=>{if(!f.held&&!(f.gone>0)&&!f.reset)fish=Math.max(fish,f.p.distanceTo(lf[i]));f.reset=f.gone>0||f.held;lf[i].copy(f.p)
     if(!f.held&&!(f.gone>0))above=Math.max(above,f.p.y)})
   G.forEach((a,i)=>{const g=a.g,u=g.userData,h=u.hunt,s=h?h.step:'';body=Math.max(body,g.position.distanceTo(lp[i]));lp[i].copy(g.position);turn=Math.max(turn,Math.abs(wrapA(g.rotation.y-ly[i])));ly[i]=g.rotation.y
     if(s==='still'&&h.k>1){still+=1/60;if(n%60===0)under=Math.max(under,box.setFromObject(g,true).max.y)}
     if(s==='strike'&&was[i]!=='strike')strikes++
     if(s==='gulp'&&was[i]==='strike')caught++;if(s==='miss'&&was[i]==='strike')missed++
     if(s==='strike'&&h.done&&h.hit&&was[i+9]!==h){u.head.updateWorldMatrix(true,false);q.set(0,0,.85).applyMatrix4(u.head.matrixWorld);hit=Math.max(hit,q.distanceTo(h.f.p));quick=Math.min(quick,h.k);was[i+9]=h}
     if(s==='gulp'&&h.k>1&&h.k<4)up=Math.max(up,v.set(0,0,1.18).applyMatrix4((u.head.updateWorldMatrix(true,false),u.head.matrixWorld)).y)
     was[i]=s})}
 console.log('Gharials: strikes',strikes,'caught',caught,'missed',missed,'still s',still|0,'highest part while still',under.toFixed(3),'fish highest',above.toFixed(3),'fish in the jaws',hit.toFixed(3),'snout raised',up.toFixed(2),'fish step',fish.toFixed(3),'body step',body.toFixed(3),'turn',turn.toFixed(3))
 assert.ok(strikes>4&&caught>1&&missed>0&&still>strikes*8,'gharials wait, then strike')
 assert.ok(under<0&&above<-.05,'hidden under the surface');assert.ok(hit<.08&&up>.2,'the fish ends up in the jaws, lifted clear')
 assert.ok(fish<.04&&body<.025&&turn<.011,'smooth')
}).toString().slice(5,-1)+'}',context)
