// The colobus troop: leaps between beams, seats, and the white baby handed from lap to lap without being dropped.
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
 H=()=>86;const C=colobusShare(),M=[0,1,2,3,4].map(i=>colobus(C,i)),K=colobusBaby(C),all=[...M,K],v=new V(),box=new T.Box3(),joints=M.flatMap(m=>{const u=m.g.userData;return [u.body,u.head,u.tail,u.tip,...u.legs,...u.cape]})
 C.to.forEach((l,i)=>assert.ok(l.length,'seat '+i+' can be reached'))
 const pos=all.map(a=>a.g.position.clone()),yaw=all.map(a=>a.g.rotation.y),was=joints.map(j=>j.quaternion.clone()),held=new Set(),visits=new Set()
 let step=0,turn=0,joint=0,baby=0,leaps=0,meals=0,out=0,near=9,lap=[9,-9],seatGap=[9,-9],same=0,shots=0,wait=0,longest=0,tail=9,trunk=9
 for(let n=0;n<60*1500;n++){for(const a of all)a.brain(a,n/60,1/60);held.add(C.hold.i);wait=C.take&&!C.k?wait+1/60:0;longest=Math.max(longest,wait)
   for(const m of M){const u=m.g.userData,p=m.g.position;visits.add(u.at);if(u.mode==='leap'&&u.was!=='leap')leaps++;if(u.eat>1.5&&!(u.wasEat>1.5))meals++;u.was=u.mode;u.wasEat=u.eat;if(!inside(p.x,p.z,COLOBUS_YARD))out++;for(const [x,z] of [[14,293],[17,302],[19,307],[13,307]])trunk=Math.min(trunk,Math.hypot(p.x-x,p.z-z))}
   for(let i=0;i<5;i++)for(let j=0;j<i;j++)near=Math.min(near,M[i].g.position.distanceTo(M[j].g.position))
   if(n>60){all.forEach((a,i)=>{const d=a.g.position.distanceTo(pos[i]),y=Math.abs(wrapA(a.g.rotation.y-yaw[i]));if(i<5){step=Math.max(step,d);turn=Math.max(turn,y)}else baby=Math.max(baby,d)});joints.forEach((j,i)=>joint=Math.max(joint,j.quaternion.angleTo(was[i])))}
   all.forEach((a,i)=>{pos[i].copy(a.g.position);yaw[i]=a.g.rotation.y});joints.forEach((j,i)=>was[i].copy(j.quaternion))
   if(n%60||C.k||n<240)continue
   const h=C.hold.g;h.userData.lap.getWorldPosition(v);const d=v.distanceTo(K.g.position);lap=[Math.min(lap[0],d),Math.max(lap[1],d)]
   for(const m of M)if(m.g.userData.sit>.995&&m.g.userData.eat<0&&shots++<60){m.g.updateMatrixWorld(true);box.setFromObject(m.g.userData.body.children.find(o=>o.isMesh),true);const q=COLOBUS_BEAMS[COLOBUS_SEATS[m.g.userData.at][0]][4]+.062;seatGap=[Math.min(seatGap[0],box.min.y-q),Math.max(seatGap[1],box.min.y-q)]
     box.setFromObject(m.g.userData.tip,true);tail=Math.min(tail,q-box.min.y)}}
 console.log('Colobus:',JSON.stringify({passes:C.passes,held:[...held],visits:visits.size,leaps,meals,step,turn,joint,baby,out,near,trunk,lap,seatGap,tail,longest}))
 assert.ok(C.passes>=10&&held.size>=4,'the troop shares the baby');assert.ok(leaps>60&&meals>10&&visits.size>=13,'they leap and feed');assert.ok(longest<35,'nobody is stuck on the way')
 assert.ok(step<.14&&turn<.1&&joint<.36,'smooth');assert.ok(baby<.03&&lap[1]<.02,'the baby is always in a lap or in their hands');assert.equal(out,0);assert.ok(near>.3&&trunk>.3,'they keep clear of each other and the trunks')
 assert.ok(seatGap[0]>-.06&&seatGap[1]<.03,'they sit on the beams');assert.ok(tail>.3,'tails hang down')
}).toString().slice(5,-1)+'}',context)
