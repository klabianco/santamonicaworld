// The two California condors pull a piece of meat apart, swallow their halves and wipe their heads on the rock.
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
const EAGLE_AVIARIES=[],trailSolids=[],EarthMotion={wall(){},addPackSolid(){}}
${areas.slice(areas.indexOf('function raptor('),areas.indexOf('// The trail has square weldmesh'))}
${areas.slice(areas.indexOf('function eagleTrail('),areas.indexOf('// The two hoofed-animal habitats beside Eagle Trail'))}
${areas.match(/^const CAL_CONDOR=.*$/m)[0]}
${areas.slice(areas.indexOf('const tamarinTailPath='),areas.indexOf('// Parker Aviary ('))}
`,context)
vm.runInContext('var nearest=()=>null,habitatObjects=()=>[],trunkGap=()=>9',context)
const seedRandom=n=>vm.runInContext(`{let k=${n};Math.random=()=>((k=k*16807%2147483647)/2147483647)}`,context)
seedRandom(+process.env.ZOO_SEED||2718)
vm.runInContext('{'+(()=>{
 lifeCam=null;for(const a of ACTORS)a.g.visible=false
 habitatClock=()=>({hour:13,month:11})
 let D=null;const old=new Set(ACTORS),keep=condorMeat;condorMeat=d=>{D=d;return keep(d)}
 eagleTrail([[CAL_CONDOR,'cal']],[-60,-172])
 const N=[...ACTORS].filter(a=>!old.has(a)),G=N.map(a=>a.g),r={meals:0,preens:0,step:0,head:0,join:0,grip:0,sway:0,wipe:9,wipeHigh:0,heads:9,lean:0,refills:0},tip=g=>g.userData.head.localToWorld(new V(0,-.038,.27))
 assert.equal(N.length,2)
 let was=0,wasP=0,lp=null,lh=null,had=true,lo=9,hi=-9
 for(let n=0;n<60*3000;n++){const t=n/60;for(const a of N)a.brain(a,t,1/60)
   const k=Math.max(...G.map(g=>g.userData.meal||0)),p=Math.max(...G.map(g=>g.userData.meet||0)),pos=G.map(g=>g.position.clone())
   if(k&&!was)r.meals++;if(p&&!wasP)r.preens++;was=k;wasP=p
   if(D.meat.on&&!had)r.refills++;had=D.meat.on
   if(lp&&k)pos.forEach((v,i)=>r.step=Math.max(r.step,v.distanceTo(lp[i])));lp=pos
   if(!k){lh=null;continue}
   scene.updateMatrixWorld(true);const hs=G.map(g=>g.userData.head.getWorldPosition(new V())),T0=new V(...D.table);if(lh)hs.forEach((v,i)=>r.head=Math.max(r.head,v.distanceTo(lh[i])));lh=hs
   r.lean=Math.max(r.lean,...G.map(g=>Math.abs(g.rotation.x)))
   if(k>1.5)r.heads=Math.min(r.heads,hs[0].distanceTo(hs[1]))
   const m=D.meat.g
   if(k>3.5&&k<10.6){assert.ok(m.every(q=>q.visible));r.join=Math.max(r.join,m[0].position.distanceTo(m[1].position));const x=m[0].position.clone().add(m[1].position).multiplyScalar(.5).sub(T0),v=x.x*D.axis[0]+x.z*D.axis[1];lo=Math.min(lo,v);hi=Math.max(hi,v)
     for(const g of G)r.grip=Math.max(r.grip,Math.min(...m.map(q=>q.position.distanceTo(tip(g)))))}
   if(k>13)assert.ok(m.every(q=>!q.visible),'swallowed')
   if(k>15.4&&k<21.3)hs.forEach((v,i)=>{const gap=v.y-D.top(v.x,v.z);r.wipe=Math.min(r.wipe,gap);r.wipeHigh=Math.max(r.wipeHigh,gap)})
 }
 r.sway=hi-lo;console.log('Condors for 50 minutes:',JSON.stringify(r))
 assert.ok(r.meals>=3&&r.preens>=2&&r.refills>=2,'meals and preening take turns');assert.ok(r.step<.02&&r.head<.05,'no jumps '+r.head)
 assert.ok(r.join<.16&&r.grip<.09&&r.sway>.1&&r.sway<.3,'both hold it and rock back and forth');assert.ok(r.wipe>.03&&r.wipeHigh<.26,'heads on the rock');assert.ok(r.heads>.2,'heads apart')
 // Meat never appears in front of a visitor.
 D.meat.on=false;D.meat.wait=0;D.next=1e9;lifeCam=new T.PerspectiveCamera();lifeCam.position.set(-54,2,-176);lifeCam.lookAt(...D.table);lifeCam.updateMatrixWorld(true)
 for(let n=0;n<600;n++)for(const a of N)a.brain(a,4000+n/60,1/60);assert.ok(!D.meat.on,'not while watched')
 lifeCam.rotateY(Math.PI);lifeCam.updateMatrixWorld(true);for(const a of N)a.brain(a,4011,1/60);assert.ok(D.meat.on,'once the visitor looks away')
}).toString().replace(/^\(\)=>\{/,'').replace(/\}$/,'')+'}',context)
