// The palm cockatoos: he trims a stick and drums on the stump with his left foot; his mate and the chick next door watch.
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
 let hour=11;H=()=>0;habitatClock=()=>({month:4,hour});const [D,M,K]=palmCockatoos(0,0,0,[.1,1.5,3.1,-2.5]),A=[D,M,K],u=D.g.userData,st=u.st,k=K.g.userData,{cz,rad}=u.stump,v=new V(),q=new V()
 const joints=A.flatMap(a=>{const w=a.g.userData;return [w.body,w.head,w.left,...w.crest]}),was=joints.map(j=>j.quaternion.clone())
 const r={bouts:0,beats:[],hit:[9,-9],through:9,swing:0,trim:0,nib:0,joint:0,crest:[9,0],flush:0,drumming:0,gap:0};let mode='',lows=[],prev=9,falling=false
 const run=(from,to)=>{for(let n=from;n<to;n++){for(const a of A)a.brain(a,n/60,1/60)
   if(n>120)joints.forEach((j,i)=>r.joint=Math.max(r.joint,j.quaternion.angleTo(was[i])));joints.forEach((j,i)=>was[i].copy(j.quaternion))
   const m=st.mode;if(m!==mode){if(mode==='drum')r.beats.push(st.beats);if(m==='drum')r.bouts++;mode=m;prev=9;falling=false}
   if(m==='trim'&&st.k>1.2&&n%7===0){D.g.updateMatrixWorld(true);u.beak.getWorldPosition(v);let d=9;for(let z=-.05;z<.15;z+=.01)d=Math.min(d,v.distanceTo(u.stick.localToWorld(q.set(0,0,z))));r.trim=Math.max(r.trim,d)}
   if(m==='drum'){r.drumming+=1/60;D.g.updateMatrixWorld(true);u.tip.getWorldPosition(v);const d=Math.hypot(v.x,v.z-cz)-rad;r.through=Math.min(r.through,d);r.gap=Math.max(r.gap,d)
     if(st.k>1.2){if(d>prev&&falling&&prev<.03){r.hit=[Math.min(r.hit[0],prev),Math.max(r.hit[1],prev)];r.swing++}falling=d<prev;prev=d;r.crest=[Math.min(r.crest[0],u.crest[0].rotation.x),Math.max(r.crest[1],u.crest[0].rotation.x)]}r.flush=Math.max(r.flush,u.flush.scale.y)}
   if(k.nib&&k.nut.visible&&-k.left.rotation.x>1.78&&n%9===0){K.g.updateMatrixWorld(true);r.nib=Math.max(r.nib,k.beak.getWorldPosition(v).distanceTo(k.nut.getWorldPosition(q)))}}}
 run(0,60*600);const total=r.beats.reduce((a,b)=>a+b,0);r.total=total;console.log('Palm cockatoos:',JSON.stringify(r))
 assert.ok(r.bouts>=6&&r.beats.every(b=>b>=25&&b<=61),'he drums every minute or so');assert.ok(r.swing>total*.8,'each beat is a knock');assert.ok(r.hit[1]<.02&&r.through>-.012,'the stick meets the stump without passing into it');assert.ok(r.gap>.03,'the stick draws back between knocks')
 assert.ok(r.trim<.02,'the bill is on the stick while he trims it');assert.ok(r.nib>0&&r.nib<.02,'the chick brings the nut to her bill');assert.ok(r.flush>.9&&r.crest[1]>1.8,'crest up and cheeks flushed');assert.ok(r.joint<.13,'no jumps')
 hour=22;run(60*600,60*760);assert.ok(A.every(a=>a.g.userData.lids.visible)&&st.mode==='idle','asleep at night')
}).toString().slice(5,-1)+'}',context)
