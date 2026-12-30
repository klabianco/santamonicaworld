// The dwarf mongoose pups: two at a time rear up, grapple, topple and roll, changing places, and the third keeps clear.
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
const yard=areas.match(/const MONGOOSE_YARD=(.*)/)[1],spot=areas.match(/const (MONGOOSE_STONE=.*)/)[1]
vm.runInContext('{const p='+yard+','+spot+';'+(()=>{
 H=()=>88;const [mx,mz,mh]=MONGOOSE_MOUND,top=88+mh+.02,old=new Set(ACTORS)
 mongoosePups(mongoosePack(p,[mx,top,mz],MONGOOSE_STONE,[[mx,mz],[82.7,-188.4],[83.3,-188.2],[84.7,-188.3],[85.1,-189.6],[82.4,-189.9],[83.2,-190.6]]),MONGOOSE_PLAY)
 const N=[...ACTORS].filter(a=>!old.has(a)),pups=N.slice(7),L=pups[0].g.userData.pup;assert.equal(pups.length,3)
 const pos=pups.map(()=>new V()),was=pups.map(()=>new T.Quaternion()),box=new T.Box3(),mid=new V(),o=new V(),tops=new Map()
 const R0={bouts:0,step:0,turn:0,joint:0,floor:9,high:0,out:0,play:0,third:9,adult:9,by:[0,0,0],swaps:0,still:0,rest:0};let last='',side=null,idle=[0,0,0]
 for(let n=0;n<60*900;n++){const J=pups.map(a=>a.g.userData.legs.map(l=>l.rotation.x));pups.forEach((a,i)=>{pos[i].copy(a.g.position);was[i].copy(a.g.quaternion)})
   for(const a of N)a.brain(a,n/60,1/60);if(n<30)continue
   const now=L.mode!=='romp'&&L.mode!=='meet';if(now)R0.play++
   if(L.mode==='rear'&&last!=='rear')L.pair.forEach(m=>R0.by[pups.findIndex(a=>a.g===m.g)]++)
   if(L.mode==='pin'){const s=L.pair[0].g.position.y>L.pair[1].g.position.y;const up=new V(0,1,0).applyQuaternion(L.pair[0].g.quaternion).y>0;if(side!==null&&side!==up)R0.swaps++;side=up}else if(!now)side=null
   last=L.mode
   pups.forEach((a,i)=>{const g=a.g,q=g.position,s=q.distanceTo(pos[i]),w=was[i].angleTo(g.quaternion);R0.step=Math.max(R0.step,s);if(w>R0.turn){R0.turn=w;R0.tm=L.mode}g.userData.legs.forEach((l,j)=>{R0.joint=Math.max(R0.joint,Math.abs(l.rotation.x-J[i][j]))});if(!insideBy(q.x,q.z,p,.1))R0.out++;idle[i]=s>1e-4||now?0:idle[i]+1/60;R0.still=Math.max(R0.still,idle[i])
     if(n%11===0){g.updateMatrixWorld(true);const y=box.setFromObject(g.userData.body,true).min.y-88;if(y<R0.floor){R0.floor=y;R0.fm=L.mode}if(now&&L.pair.some(m=>m.g===g))R0.high=Math.max(R0.high,y)}})
   if(now){const [A,B1]=L.pair;mid.copy(A.g.position).add(B1.g.position).multiplyScalar(.5);for(const a of N)if(a.g!==A.g&&a.g!==B1.g){o.copy(a.g.position).setY(mid.y);const d=o.distanceTo(mid),k=pups.includes(a)?'third':'adult';R0[k]=Math.min(R0[k],d)}}}
 R0.bouts=L.bouts;R0.play/=54000;console.log('Mongoose pups:',JSON.stringify(R0))
 assert(R0.bouts>=30&&R0.by.every(k=>k>=8),'all three wrestle');assert(R0.swaps>40,'they change places');assert.equal(R0.out,0);assert(R0.step<.05&&R0.joint<.55&&R0.turn<.35);assert(R0.floor>-.012,'out of the ground '+R0.floor);assert(R0.high<.09);assert(R0.third>.13&&R0.adult>.1);assert(R0.play>.2&&R0.play<.75);assert(R0.still<4)
}).toString().replace(/^\(\)=>\{/,'').replace(/\}$/,'')+'}',context)
