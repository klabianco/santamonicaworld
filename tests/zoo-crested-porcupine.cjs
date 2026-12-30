// The crested porcupine: quills folded while it feeds, up and rattling for the display, feet down, inside its pen.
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
 H=()=>0;const P=PORCUPINE_PEN,A=crestedPorcupine(P),g=A.g,u=g.userData,p=g.position,v=new V(),box=new T.Box3(),lp=p.clone(),joints=[u.head,...u.crest,...u.rows.flatMap(r=>[r.top,r.left,r.right])],was=joints.map(j=>j.quaternion.clone())
 const seen={},shots={},tall=[9,-9],wide=[9,-9];let mode='',step=0,turn=0,joint=0,out=0,rattle=0,foot=[9,-9],y0=g.rotation.y,mouth=9,den=9,lowUp=0
 for(let n=0;n<60*1800;n++){A.brain(A,n/60,1/60);if(u.mode!==mode){mode=u.mode;seen[mode]=(seen[mode]||0)+1}
   if(n>60){step=Math.max(step,p.distanceTo(lp));turn=Math.max(turn,Math.abs(wrapA(g.rotation.y-y0)));joints.forEach((j,i)=>joint=Math.max(joint,j.quaternion.angleTo(was[i])))}
   lp.copy(p);y0=g.rotation.y;joints.forEach((j,i)=>was[i].copy(j.quaternion));if(u.rattle)rattle+=1/60
   if(u.mode!=='show'&&u.up>.6)lowUp++
   if(n%45)continue;g.updateMatrixWorld(true);if(!insideBy(p.x,p.z,P,.6))out++
   for(const [X,Z] of [[0,.45],[0,-.62],[.32,-.3],[-.32,-.3]]){v.set(X,0,Z).applyMatrix4(g.matrixWorld);if(!inside(v.x,v.z,P))out++;den=Math.min(den,Math.hypot(v.x+35.7,v.z-50.75))}
   for(const l of u.legs){box.setFromObject(l,true);foot=[Math.min(foot[0],box.min.y),Math.max(foot[1],box.min.y)]}
   const S0=u.up>.98?'hi':u.up<.02?'lo':0;if(S0&&(shots[S0]=(shots[S0]||0)+1)<=6){let h=-9;for(const j of joints){box.setFromObject(j,true);h=Math.max(h,box.max.y)}const r=u.up>.5?tall:wide;r[0]=Math.min(r[0],h);r[1]=Math.max(r[1],h)}
   if(u.mode==='gnaw'&&u.v<.01){v.set(0,-.05,.17).applyMatrix4(u.head.matrixWorld);mouth=Math.min(mouth,Math.hypot(v.x-PORCUPINE_CORN[0],v.z-PORCUPINE_CORN[1]))}}
 console.log('Crested porcupine:',JSON.stringify({seen,step,turn,joint,out,rattle:rattle|0,foot,up:tall,folded:wide,mouth,den}))
 assert.ok(seen.show>=8&&seen.gnaw>=5&&rattle>25,'it feeds and displays');assert.ok(step<.008&&turn<.03&&joint<.1,'smooth');assert.equal(out,0,'inside the pen');assert.equal(lowUp,0)
 assert.ok(foot[0]>-.02&&foot[1]<.06,'feet down');assert.ok(tall[0]>wide[1]+.12,'quills stand up');assert.ok(mouth<.12,'its mouth reaches the corn');assert.ok(den>.62,'clear of the den')
}).toString().slice(5,-1)+'}',context)
