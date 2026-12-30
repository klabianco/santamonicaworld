// The greater one-horned rhino: lip meets the browse, planted feet hold, no jumps, clear of the post, soaks, sleeps at night.
const assert=require('node:assert/strict')
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm')
const read=f=>fs.readFileSync(path.join(__dirname,'../wild-walk',f+'.js'),'utf8')
const walk=read('walk'),areas=read('areas'),context=vm.createContext({assert,console})
vm.runInContext(read('three'),context)
vm.runInContext(`
const T=THREE,V=T.Vector3,scene=new T.Scene(),pi=Math.PI,tau=2*pi,C=Math.cos,S=Math.sin,cpu=true,gameHost=null,AREA_HOOKS=[],GiraffeView={rim:[]}
function detail(m){return m}
function H(x,z){return .02*x}
${walk.slice(walk.indexOf('let seed='),walk.indexOf('function animal('))}
${read('life')}
${walk.slice(walk.indexOf('function inside('),walk.indexOf('// Reject distant segments'))}
${areas.slice(areas.indexOf('const tamarinTailPath='),areas.indexOf('// Parker Aviary ('))}
`,context)
vm.runInContext('var nearest=()=>null,habitatObjects=()=>[],trunkGap=()=>9',context)
const seedRandom=n=>vm.runInContext(`{let k=${n};Math.random=()=>((k=k*16807%2147483647)/2147483647)}`,context)
seedRandom(+process.env.ZOO_SEED||2718)
vm.runInContext('{'+(()=>{
 let hour=11;habitatClock=()=>({month:4,hour});const old=new Set(ACTORS);rhinoYard();const N=[...ACTORS].filter(a=>!old.has(a));assert.equal(N.length,1)
 const [A]=N,g=A.g,u=g.userData,v=new V(),w=new V(),seen={},[bx,bz,ba]=RHINO_BROWSE,fx=bx+2.55*Math.sin(ba),fz=bz+2.55*Math.cos(ba)
 let was='',gap=0,grips=0,step=0,yaw=0,slip=0,post=9,west=99,east=-99,north=99,south=-99,eaten=0,soaked=0,top=0,last=null,ly=0,feet=[],turn=0,lh=null
 for(let n=0;n<60*1500;n++){if(n===60*1200)hour=22;A.brain(A,n/60,1/60);g.updateMatrixWorld(true);const m=u.mode,s=m+':'+u.st,p=g.position
   if(s!==was){seen[s]=(seen[s]||0)+1;if(was==='browse:grip'){u.tip.getWorldPosition(v);w.copy(u.twig.at);w.y-=.5;gap=Math.max(gap,v.distanceTo(w));grips++;}if(was==='browse:chew')eaten++;was=s}
   if(last){step=Math.max(step,p.distanceTo(last));yaw=Math.max(yaw,Math.abs(wrapA(g.rotation.y-ly)))}last=p.clone();ly=g.rotation.y
   const q=[u.head.rotation.x,u.head.rotation.y];if(lh)turn=Math.max(turn,Math.abs(q[0]-lh[0]),Math.abs(q[1]-lh[1]));lh=q
   u.legs.forEach((l,i)=>{v.set(0,-.86,0).applyMatrix4(l.matrixWorld);const o=feet[i],f=l.position.y-.86*Math.cos(l.rotation.x);if(o&&f<.001&&o.f<.001&&u.spd>.5&&u.wet<.01&&Math.abs(wrapA(g.rotation.y-o.a))<.0005)slip=Math.max(slip,Math.hypot(v.x-o.x,v.z-o.z)*60);feet[i]={x:v.x,z:v.z,f,a:g.rotation.y}})
   for(const z of [.3,.6,.86]){v.set(0,-.05,z);u.head.localToWorld(v);post=Math.min(post,Math.hypot(v.x-fx,v.z-fz))}
   west=Math.min(west,p.x);east=Math.max(east,p.x);north=Math.min(north,p.z);south=Math.max(south,p.z);if(m==='soak'&&u.spd<.01&&u.drop>.05){soaked+=1/60;top=Math.max(top,p.y+1.8-H(p.x,p.z))}}
 console.log('Rhino:',JSON.stringify(seen),JSON.stringify({gap,grips,eaten,soaked,step,yaw,turn,slip,post,west,east,north,south,top}))
 assert(grips>8&&eaten>8,'eats');assert(gap<.12,'lip meets the twig '+gap);assert(soaked>30,'soaks');assert(top<1.2,'sits low in the water');assert(step<.03,'no jumps');assert(yaw<.012,'turns gently');assert(turn<.06,'head moves smoothly');assert(slip<.12,'planted feet hold '+slip);assert(post>.25,'clear of the post '+post);assert(west>13&&east<30&&north>51&&south<63,'stays in the western yard');assert.equal(u.mode,'sleep')
}).toString().replace(/^\(\)=>\{/,'').replace(/\}$/,'')+'}',context)
