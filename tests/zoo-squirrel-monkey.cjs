// Squirrel monkeys: all of them use the hanging feeders in turn, none share a perch, and nothing snaps or drifts.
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
 const C=saimiriShare(),n0=ACTORS.size;saimiriFeeder(C,0);saimiriFeeder(C,1);for(let i=0;i<5;i++)saimiri(C,i);const all=[...ACTORS].slice(n0),M=all.slice(2)
 assert(C.feeders.every(f=>f.near.length>=3)&&C.to.every(t=>t.length))
 for(const [x,,z,u,,v] of SAIMIRI_BRANCHES)assert(insideBy(x,z,SAIMIRI_YARD,.3)&&insideBy(u,v,SAIMIRI_YARD,.3),'branch end outside the dome')
 const R0={turns:0,by:M.map(()=>0),seats:M.map(()=>new Set()),ate:M.map(()=>0),step:0,turn:0,joint:0,near:9,swing:0,out:0,stuck:0,grip:0,modes:{}},S0=M.map(()=>({m:'',s:0,e:-1})),w=new T.Vector3()
 for(let n=1;n<=60*60*15;n++){for(const f of all.slice(0,2))f.brain(f,n/60,1/60);M.forEach((a,i)=>{const g=a.g,u=g.userData,p=g.position,o=S0[i];w.copy(p);const yaw=g.rotation.y,J=[...u.legs,u.tail,u.body,u.head].map(l=>l.rotation.x);a.brain(a,n/60,1/60);if(n<90)return
   R0.step=Math.max(R0.step,w.distanceTo(p));R0.turn=Math.max(R0.turn,Math.abs(wrapA(g.rotation.y-yaw)));[...u.legs,u.tail,u.body,u.head].forEach((l,k)=>{const d=Math.abs(l.rotation.x-J[k]);R0.joint=Math.max(R0.joint,d);if(d>(R0.modes[u.mode]||0))R0.modes[u.mode]=+d.toFixed(2)})
   if(u.mode!==o.m){if(u.mode==='cling')R0.by[i]++;o.m=u.mode;o.s=0}else R0.stuck=Math.max(R0.stuck,o.s+=1/60);if(u.eat>=0&&o.e<0)R0.ate[i]++;o.e=u.eat;if(u.at>=0)R0.seats[i].add(u.at)
   if(!insideBy(p.x,p.z,SAIMIRI_YARD,.12))R0.out++
   for(let j=0;j<i;j++)R0.near=Math.min(R0.near,p.distanceTo(M[j].g.position))})
   for(const F of C.feeders)R0.swing=Math.max(R0.swing,F.pos.distanceTo(F.rest));assert(C.feeders.every(F=>!F.user||C.all.includes(F.user)))
   const at=C.all.filter(m=>m.at>=0).map(m=>m.at);assert.equal(new Set(at).size,at.length,'two on one perch')}
 R0.turns=C.turns;R0.seats=R0.seats.map(s=>s.size);console.log('Squirrel monkeys:',JSON.stringify(R0))
 assert(R0.by.every(k=>k>=6)&&R0.ate.every(k=>k>=6)&&R0.seats.every(k=>k>=8));assert.equal(R0.out,0);assert(R0.step<.12&&R0.turn<.25&&R0.joint<.45);assert(R0.swing>.06&&R0.swing<.45);assert(R0.stuck<45);assert(R0.near>.18)
}).toString().slice(5,-1)+'}',context)
