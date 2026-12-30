// The Siamese crocodile: long gapes on the bank, a walk into the pool with its feet on the sand, floating, and nights in the water.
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
 let hour=12;habitatClock=()=>({month:11,hour});H=(x,z)=>82.1+.05*(x-80)-.09*(z-322)
 const A=siameseCrocodile(),g=A.g,u=g.userData,p=g.position,v=new V(),box=new T.Box3(),w=SIAMESE_WATER
 const joints=[u.head,...u.tail,...u.legs],was=joints.map(j=>j.quaternion.clone()),lp=p.clone(),lq=g.quaternion.clone()
 let step=0,turn=0,joint=0,gapes=0,gapeTime=0,dips=0,open=false,mode='bask',out=0,low=9,high=-9,foot=[9,-9],swimTop=[9,-9],shutWalk=0,tailLow=9
 const run=(from,to)=>{for(let n=from;n<to;n++){A.brain(A,n/60,1/60)
   const on=n>60;if(on)step=Math.max(step,p.distanceTo(lp));lp.copy(p);if(on)turn=Math.max(turn,g.quaternion.angleTo(lq));lq.copy(g.quaternion);joints.forEach((j,i)=>{if(on)joint=Math.max(joint,j.quaternion.angleTo(was[i]));was[i].copy(j.quaternion)})
   if(u.open>.95){gapeTime+=1/60;if(!open){gapes++;open=true}}else if(u.open<.05)open=false
   if(u.mode!==mode){if(u.mode==='swim')dips++;mode=u.mode}
   if(u.v>.01&&u.open>.1)shutWalk++
   if(n%(u.v>.01?20:240))continue
   g.updateMatrixWorld(true);if(!insideBy(p.x,p.z,SIAMESE_YARD,.7))out++;v.set(0,0,.55).applyMatrix4(u.head.matrixWorld);if(!insideBy(v.x,v.z,SIAMESE_YARD,.3))out++
   // Belly and jaw on the sand, never sunk in it.
   if(u.wet<.02){for(const k of [-.5,-.25,0,.25,.45]){v.set(0,.009,k).applyMatrix4(g.matrixWorld);const d=v.y-siameseGround(v.x,v.z);low=Math.min(low,d);high=Math.max(high,d)}
     if(u.goal===null)for(const l of u.legs){box.setFromObject(l,true);const d=box.min.y-siameseGround((box.min.x+box.max.x)/2,(box.min.z+box.max.z)/2);foot=[Math.min(foot[0],d),Math.max(foot[1],d)]}
     for(const q of u.tail){v.set(0,0,-.2).applyMatrix4(q.matrixWorld);tailLow=Math.min(tailLow,v.y-siameseGround(v.x,v.z))}}
   if(u.goal===null&&u.mode==='swim'){box.setFromObject(u.body,true);swimTop=[Math.min(swimTop[0],box.max.y-w),Math.max(swimTop[1],box.max.y-w)]}}}
 run(0,60*2400);const day=u.mode;hour=23;let wetNight=0;run(60*2400,60*2760);for(let n=60*2760;n<60*2880;n++){A.brain(A,n/60,1/60);if(u.mode==='swim'&&u.open<.01)wetNight++}
 console.log('Siamese crocodile:',JSON.stringify({gapes,gapeTime:gapeTime|0,dips,step,turn,joint,out,low,high,foot,tailLow,swimTop,shutWalk,wetNight}))
 assert.ok(gapes>=5&&gapeTime>500&&dips>=2,'long gapes between dips');assert.ok(step<.008&&turn<.02&&joint<.07,'smooth');assert.equal(out,0,'inside its yard');assert.equal(shutWalk,0,'mouth shut before it walks')
 assert.ok(low>-.03&&high<.13,'belly near the sand');assert.ok(foot[0]>-.07&&foot[1]<.05,'feet on the sand');assert.ok(tailLow>-.05,'tail above the sand');assert.ok(swimTop[0]>0&&swimTop[1]<.2,'its back shows');assert.equal(wetNight,60*120,'in the water at night')
}).toString().slice(5,-1)+'}',context)
