// Maned wolves: they stay in their yard, stalk and pounce, keep apart, rest, and never slide or jump.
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
 const n0=ACTORS.size,P=[];manedWolf(P,0);manedWolf(P,1);const M=[...ACTORS].slice(n0).filter(a=>a.g.userData.species==='maned wolf');assert.equal(M.length,2)
 const real=habitatClock;let hour=12;habitatClock=()=>({...real(),hour})
 const R0={by:{},pounces:[0,0],naps:[0,0],walks:[0,0],step:0,turn:0,joint:0,basin:9,edge:9,apart:99,foot:[9,-9],slip:0,belly:[9,-9],stuck:0,ground:0},S0=M.map(()=>({m:'',same:0})),w=new T.Vector3(),q=new T.Vector3()
 const N=60*60*20;for(let n=1;n<=N;n++){if(n===N/2)hour=17.5;M.forEach((a,i)=>{const g=a.g,u=g.userData,p=g.position,o=S0[i],bx=p.x,bz=p.z,by=p.y,yaw=g.rotation.y,J=u.stilts.flatMap(l=>[l.up.rotation.x,l.low.rotation.x]);a.brain(a,n/60,1/60)
   if(n<120)return;const d=Math.hypot(p.x-bx,p.z-bz);R0.step=Math.max(R0.step,d);R0.ground=Math.max(R0.ground,Math.abs(p.y-by));R0.turn=Math.max(R0.turn,Math.abs(wrapA(g.rotation.y-yaw)));u.stilts.forEach((l,k)=>{const jm=Math.max(Math.abs(l.up.rotation.x-J[k*2]),Math.abs(l.low.rotation.x-J[k*2+1]));if(jm>(R0.by[u.mode]||0))R0.by[u.mode]=+jm.toFixed(3);R0.joint=Math.max(R0.joint,Math.abs(l.up.rotation.x-J[k*2]),Math.abs(l.low.rotation.x-J[k*2+1]))})
   assert(insideBy(p.x,p.z,MANED_YARD,.5),'left the yard '+p.x+','+p.z);R0.basin=Math.min(R0.basin,Math.hypot(p.x-MANED_BASIN[0],p.z-MANED_BASIN[1]))
   if(u.mode!==o.m){if(u.mode==='pounce')R0.pounces[i]++;if(u.mode==='doze')R0.naps[i]++;if(u.mode==='walk')R0.walks[i]++;o.m=u.mode;o.same=0}else if(u.mode!=='doze')R0.stuck=Math.max(R0.stuck,o.same+=1/60)
   if(n%37===0&&(u.mode==='listen'||u.mode==='walk')&&u.lie<.01){g.updateMatrixWorld(true);let low=[];u.stilts.forEach(l=>{const h=l.hand||l.low;h.localToWorld(w.set(0,l.hand?-.23:-.3,.02));low.push(w.y-H(w.x,w.z))});const m=Math.min(...low);R0.foot=[Math.min(R0.foot[0],m),Math.max(R0.foot[1],m)]}
   if(n%211===0&&u.lie>.99){g.updateMatrixWorld(true);u.body.localToWorld(q.set(0,-.15,0));const h=q.y-H(q.x,q.z);R0.belly=[Math.min(R0.belly[0],h),Math.max(R0.belly[1],h)]}})
   R0.apart=Math.min(R0.apart,Math.hypot(M[0].g.position.x-M[1].g.position.x,M[0].g.position.z-M[1].g.position.z))}
 habitatClock=real;console.log('Maned wolves:',JSON.stringify(R0))
 assert(R0.pounces.every(k=>k>=3)&&R0.naps.every(k=>k>=2)&&R0.walks.every(k=>k>4));assert(R0.stuck<30);assert(R0.step<.06&&R0.turn<.05&&R0.joint<.31&&R0.ground<.05);assert(R0.basin>1.3&&R0.apart>1.8);assert(R0.foot[0]>-.05&&R0.foot[1]<.06);assert(R0.belly[0]>-.09&&R0.belly[1]<.09)
}).toString().slice(5,-1)+'}',context)
