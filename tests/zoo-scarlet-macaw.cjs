// The scarlet macaw pair: they sidestep together along the limb, take turns combing each other's crown, and part again.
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
 let hour=11;H=()=>0;habitatClock=()=>({month:4,hour});const old=new Set(ACTORS);scarletMacaws(0,2,0)
 const N=[...ACTORS].filter(a=>!old.has(a));assert.equal(N.length,2);const U=N.map(a=>a.g.userData),st=()=>U[0].st,v=new V(),q=new V(),joints=U.flatMap(u=>[u.body,u.head,u.jaw]),was=joints.map(j=>j.quaternion.clone())
 const r={come:0,part:0,combs:[0,0],combing:0,step:0,joint:0,tip:[9,0],heads:9,slip:0,out:0,gap:9,lift:0};let mode='',lx=N.map(a=>a.g.position.x),lf=null
 const run=(from,to)=>{for(let n=from;n<to;n++){for(const a of N)a.brain(a,n/60,1/60);const m=st().mode
   if(m!==mode){if(m==='come')r.come++;if(m==='part')r.part++;if(m==='preen')r.combs[st().who]++;mode=m}if(m==='preen')r.combing+=1/60
   const feet=U.flatMap((u,i)=>u.feet.map(f=>[N[i].g.position.x+f.position.x,f.position.y]))
   if(n>120){joints.forEach((j,i)=>r.joint=Math.max(r.joint,j.quaternion.angleTo(was[i])));N.forEach((a,i)=>r.step=Math.max(r.step,Math.abs(a.g.position.x-lx[i])))
     feet.forEach((f,i)=>{r.lift=Math.max(r.lift,f[1]);if(f[1]<.0005&&lf[i][1]<.0005)r.slip=Math.max(r.slip,Math.abs(f[0]-lf[i][0]))})}
   lf=feet;joints.forEach((j,i)=>was[i].copy(j.quaternion));N.forEach((a,i)=>lx[i]=a.g.position.x)
   r.gap=Math.min(r.gap,N[1].g.position.x-N[0].g.position.x);if(N.some(a=>Math.abs(a.g.position.x)>.5))r.out++
   if(m==='preen'&&st().k>3&&n%20===0){const w=st().who;N.forEach(a=>a.g.updateMatrixWorld(true));const d=U[w].tip.getWorldPosition(v).distanceTo(U[1-w].nape.getWorldPosition(q));r.tip=[Math.min(r.tip[0],d),Math.max(r.tip[1],d)];r.heads=Math.min(r.heads,U[w].head.getWorldPosition(v).distanceTo(U[1-w].head.getWorldPosition(q)))}}}
 run(0,60*1200);hour=22;run(60*1200,60*1290);console.log('Scarlet macaws:',JSON.stringify(r))
 assert.ok(U.every(u=>u.lids.visible)&&N[1].g.position.x-N[0].g.position.x<.21,'asleep side by side at night')
 assert.ok(r.come>=2&&r.part>=2&&r.combs[0]>=2&&r.combs[1]>=2,'both take turns');assert.ok(r.combing>120&&r.combing<800,'combing is part of the day')
 assert.ok(r.tip[1]<.07&&r.heads>.09,'the bill reaches the crown without the heads merging');assert.ok(r.step<.008&&r.joint<.12&&r.slip<.004,'smooth, planted steps');assert.ok(!r.out&&r.gap>.19&&r.lift<.02,'on the limb')
}).toString().slice(5,-1)+'}',context)
