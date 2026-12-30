// The hyrax mother on her sunning rock: the young run round her, hop up, lie on her back without sinking in, and get down again.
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
 const old=new Set(ACTORS);hyraxFamily(0,1,0,.7);const [M,...K]=[...ACTORS].filter(a=>!old.has(a));assert.equal(K.length,2)
 const prev=K.map(a=>a.g.position.clone()),yaw=K.map(a=>a.g.rotation.y),was=[false,false],rc=new T.Raycaster(),dn=new V(0,-1,0),box=new T.Box3()
 let step=0,turn=0,ups=0,both=0,on=0,near=9,far=0,low=9,seat=[9,-9],apart=9
 for(let n=0;n<60*900;n++){M.brain(M,n/60,1/60);assert(M.g.position.distanceTo(new V(0,1,0))<1e-6)
   const up=K.map((a,i)=>{a.brain(a,n/60,1/60);const q=a.g.position;step=Math.max(step,q.distanceTo(prev[i]));prev[i].copy(q);turn=Math.max(turn,Math.abs(wrapA(a.g.rotation.y-yaw[i])));yaw[i]=a.g.rotation.y
     far=Math.max(far,Math.hypot(q.x,q.z));low=Math.min(low,q.y);const r=Math.hypot(q.x,q.z);if(q.y<1.02)near=Math.min(near,r);const u=q.y>1.135&&r<.2;if(u&&!was[i])ups++;was[i]=u;return u})
   on+=up[0]||up[1]?1:0;if(up[0]&&up[1])both++
   apart=Math.min(apart,K[0].g.position.distanceTo(K[1].g.position))
   if(n%400===399)K.forEach((a,i)=>{const u=a.g.userData;if(!up[i]||u.body.position.y>-.0445)return;M.g.updateMatrixWorld(true);a.g.updateMatrixWorld(true)
     // Belly against her back.
     box.setFromObject(u.body.children.find(m=>m.isMesh),true);const p=a.g.position;rc.set(new V(p.x,2,p.z),dn);const hit=rc.intersectObject(M.g,true)[0],gap=box.min.y-hit.point.y;seat=[Math.min(seat[0],gap),Math.max(seat[1],gap)]})}
 console.log('Hyrax young:',JSON.stringify({step,turn,ups,both:both/54000,on:on/54000,near,far,low,seat,apart}))
 assert(step<.035);assert(turn<.35);assert(ups>=15);assert(both>5400&&both<43200&&on<52900);assert(near>.2&&far<.45,'on the rock '+far);assert(low>.999);assert(apart>.13,'not inside each other '+apart);assert(seat[0]>-.03&&seat[1]<.012,'lying on her back '+seat)
}).toString().replace(/^\(\)=>\{/,'').replace(/\}$/,'')+'}',context)
