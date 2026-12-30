// The rock hyraxes' evening: up on the flat rock in the last sun, down at dusk, asleep by a boulder, out again by day.
const assert=require('node:assert/strict')
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm')
const read=f=>fs.readFileSync(path.join(__dirname,'../wild-walk',f+'.js'),'utf8')
const walk=read('walk'),areas=read('areas'),context=vm.createContext({assert,console})
vm.runInContext(read('three'),context)
vm.runInContext(`
const T=THREE,V=T.Vector3,scene=new T.Scene(),pi=Math.PI,tau=2*pi,C=Math.cos,S=Math.sin,cpu=true,gameHost=null,AREA_HOOKS=[],GiraffeView={rim:[]}
function detail(m){return m}
function H(){return 0}
${walk.slice(walk.indexOf('let seed='),walk.indexOf('function animal('))}
${read('life')}
${walk.slice(walk.indexOf('function inside('),walk.indexOf('// Reject distant segments'))}
${areas.slice(areas.indexOf('const tamarinTailPath='),areas.indexOf('// Parker Aviary ('))}
`,context)
vm.runInContext('var nearest=()=>null,habitatObjects=()=>[],trunkGap=(x,z)=>Math.hypot(x-95.3,z+185.3)-.95',context)
const seedRandom=n=>vm.runInContext(`{let k=${n};Math.random=()=>((k=k*16807%2147483647)/2147483647)}`,context)
seedRandom(+process.env.ZOO_SEED||2718)
vm.runInContext('{'+(()=>{
 let hour=14;lifeCam=null;for(const a of ACTORS)a.g.visible=false
 habitatClock=()=>({hour,month:11,second:1});nearest=(x,z)=>({X:x,Z:-170,d:Math.abs(z+170)})
 const old=new Set(ACTORS),rocks=[[84,-184,2],[100,-191,1.8]],all=[...rocks,[95.3,-185.3,1.2]],yard=[[74,-196],[106,-196],[106,-178],[74,-178],[74,-196]],top=.5
 const make=()=>{const was=new Set(ACTORS);hyraxes([],(x,z)=>z<-179.5&&!all.some(([u,v,s])=>Math.hypot(x-u,(z-v)/.85)<.866*s),all,{x:95.3,z:-185.3,y:top});return [...ACTORS].filter(a=>!was.has(a))}
 const N=make(),last=N.map(a=>a.g.position.clone()),turn=N.map(a=>a.g.rotation.y),r={up:0,sec:0,step:0,turn:0,sink:9,float:0,close:9,hops:0,order:[],inrock:0,out:0};let t=0;const W={}
 const up=a=>a.g.position.y>top-.01&&a.g.userData.eve==='sun',lying=()=>N.filter(up).length
 const run=(s,each)=>{for(let n=0;n<s*60;n++){t+=1/60;N.forEach((a,i)=>{a.brain(a,t,1/60);const p=a.g.position;r.step=Math.max(r.step,p.distanceTo(last[i]));r.turn=Math.max(r.turn,Math.abs(wrapA(a.g.rotation.y-turn[i])));last[i].copy(p);turn[i]=a.g.rotation.y
     const d=Math.hypot((p.x-95.3)/1.12,(p.z+185.3)/.82);if(d<.95&&p.y<top-.05&&!['up','down'].includes(a.g.userData.eve)){r.inrock++;W['rock '+a.g.userData.eve]=(W['rock '+a.g.userData.eve]||0)+1;W.deep=Math.min(W.deep||9,d)}if(a.g.userData.eve&&!insideBy(p.x,p.z,yard,.05)){r.out++;W['out '+a.g.userData.eve]=(W['out '+a.g.userData.eve]||0)+1}})
   if(each&&n%15===0)each()}}
 run(60);assert.ok(N.length===5&&!N.some(a=>a.g.userData.eve),'an ordinary afternoon')
 hour=15.5;let first=null;const from=t;run(240,()=>{if(lying()===5)first??=t-from});r.up=lying();r.sec=first;if(r.up<5)console.log(N.map(a=>[a.g.userData.eve,a.g.position.x.toFixed(2),a.g.position.z.toFixed(2),a.g.userData.lost]).join(' | '))
 const box=new T.Box3();for(const a of N){a.g.updateMatrixWorld(true);const b=box.setFromObject(a.g.userData.body,true);r.sink=Math.min(r.sink,b.min.y-top);assert.ok(Math.abs(wrapA(a.g.rotation.y+1.1))<.2,'they face the sun');for(const c of [[b.min.x,b.min.z],[b.max.x,b.max.z]])r.float=Math.max(r.float,Math.hypot((c[0]-95.3)/1.12,(c[1]+185.3)/.82));for(const b of N)if(b!==a)r.close=Math.min(r.close,b.g.position.distanceTo(a.g.position))}
 const still=N.map(a=>a.g.position.clone());run(60);assert.ok(N.every((a,i)=>a.g.position.distanceTo(still[i])<.02),'they lie still')
 hour=17.5;const seat=N.map(a=>a.g.userData.n);let gone=null;const dusk=t;run(240,()=>{N.forEach((a,i)=>{if(a.g.position.y<.1&&!r.order.includes(seat[i]))r.order.push(seat[i])});if(N.every(a=>a.g.userData.eve==='sleep'))gone??=t-dusk})
 r.bed=gone;for(const a of N){const p=a.g.position;assert.ok(rocks.some(([u,v,s])=>{const q=Math.hypot(p.x-u,(p.z-v)/.85)-.866*s;return q>.1&&q<.4}),'asleep at the foot of a boulder')}
 hour=12.5;const b=N.map(a=>a.g.position.clone());run(300);assert.ok(N.every((a,i)=>!a.g.userData.eve&&a.g.position.y<.1&&a.g.position.distanceTo(b[i])>.3),'out and about again by day')
 hour=16;const M=make();for(const a of M)a.brain(a,t,1/60);assert.ok(M.every(a=>a.g.userData.eve==='sun'),'already settled for a late visitor')
 console.log('Hyrax evening:',JSON.stringify(r),JSON.stringify(W))
 assert.ok(r.up===5&&r.sec<150,'all five on the rock');assert.equal(r.order.join(),'4,3,2,1,0');assert.ok(r.bed&&r.bed<200,'all in bed')
 assert.ok(r.step<.07&&r.turn<.17,'nobody jumps');assert.ok(r.close>.23&&r.sink>-.05&&r.sink<.01&&r.float<1,'close together, lying on the rock');assert.ok(!r.inrock&&!r.out,'round the rock, inside the yard')
}).toString().replace(/^\(\)=>\{/,'').replace(/\}$/,'')+'}',context)
