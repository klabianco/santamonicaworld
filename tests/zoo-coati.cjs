// Coatis: each climbs the forked trunk, rests, and comes down headfirst; they stay in, keep apart, and nothing snaps.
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
 const C=coatiShare(),n0=ACTORS.size;for(let i=0;i<3;i++)coati(C,i);const M=[...ACTORS].slice(n0)
 for(const w of C.ways)assert(insideBy(...w.foot,COATI_YARD,.42),'a way starts outside')
 for(const [dx,dz] of COATI_WAYS)assert(insideBy(COATI_TRUNK[0]-dx*2,COATI_TRUNK[1]-dz*2,COATI_YARD,.2),'bough through the net')
 const R0={downs:0,by:M.map(()=>0),step:0,turn:0,joint:0,near:9,out:0,stuck:0,head:9,feet:0,on:0,root:0,modes:{}},S0=M.map(()=>({m:'',s:0})),w=new T.Vector3(),q=new T.Quaternion(),f=new T.Vector3(),k=new T.Vector3()
 for(let n=1;n<=60*60*15;n++){M.forEach((a,i)=>{const g=a.g,u=g.userData,p=g.position,o=S0[i];w.copy(p);q.copy(g.quaternion);const J=[...u.legs,u.tail,u.body,u.head].map(l=>l.rotation.x);a.brain(a,n/60,1/60);if(n<90)return
   R0.step=Math.max(R0.step,w.distanceTo(p));const an=q.angleTo(g.quaternion);if(an>R0.turn){R0.turn=an;R0.tm=u.mode}[...u.legs,u.tail,u.body,u.head].forEach((l,j)=>{const d=Math.abs(l.rotation.x-J[j]);if(d>R0.joint){R0.joint=d;R0.jm=u.mode+j}})
   if(u.mode!==o.m){if(u.mode==='down')R0.by[i]++;o.m=u.mode;o.s=0}else if((o.s+=1/60)>R0.stuck){R0.stuck=o.s;R0.sm=u.mode}
   // On the trunk going down, the nose is below the tail and the hind toes point back up.
   if(u.mode==='down'&&u.on>.95&&u.s<2.6&&u.s>1.7){g.updateMatrixWorld(true);u.head.getWorldPosition(f);u.tail.getWorldPosition(k);R0.head=Math.min(R0.head,k.y-f.y);R0.on++;for(const l of u.legs.slice(2)){const F=l.userData.foot;f.set(0,0,1).applyQuaternion(F.getWorldQuaternion(q));R0.feet+=f.y>.6?1:0}}
   if(u.mode==='root')R0.root++
   if(!insideBy(p.x,p.z,COATI_YARD,.3))R0.out++
   for(let j=0;j<i;j++){const d=p.distanceTo(M[j].g.position);if(d<R0.near){R0.near=d;R0.nm=u.mode+' '+M[j].g.userData.mode}}})}
 R0.downs=C.downs;R0.feet/=2*R0.on;console.log('Coatis:',JSON.stringify(R0))
 assert(R0.by.every(k=>k>=4)&&R0.root>9000);assert.equal(R0.out,0);assert(R0.head>.2,'headfirst');assert(R0.feet>.9,'hind feet turned');assert(R0.step<.03&&R0.turn<.2&&R0.joint<.26);assert(R0.stuck<90);assert(R0.near>.5)
}).toString().slice(5,-1)+'}',context)
