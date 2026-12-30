// Mealtime for the Urban Jungle flamingos: all of them ring the feed tub with their bills in it, then drift off again.
const assert=require('node:assert/strict')
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm')
const read=f=>fs.readFileSync(path.join(__dirname,'../wild-walk',f+'.js'),'utf8')
const walk=read('walk'),context=vm.createContext({assert,console})
vm.runInContext(read('three'),context)
vm.runInContext(`
const T=THREE,V=T.Vector3,scene=new T.Scene(),pi=Math.PI,tau=2*pi,C=Math.cos,S=Math.sin,cpu=true,gameHost=null,AREA_HOOKS=[],GiraffeView={rim:[]}
function detail(m){return m}
const data={trees:[],water:[]}
${walk.slice(walk.indexOf('function inside('),walk.indexOf('// Reject distant segments'))}
function H(x,z){return 80+.09*(x+30)-.04*(z-104)}
${walk.slice(walk.indexOf('let seed='),walk.indexOf('function animal('))}
${read('life')}
`,context)
vm.runInContext(`{let k=${+process.env.ZOO_SEED||2718};Math.random=()=>((k=k*16807%2147483647)/2147483647)}`,context)
vm.runInContext('{'+(()=>{
 const old=new Set(ACTORS);flamingoTub(...FLAMINGO_TUB);flock(FLAMINGO_YARD,8,H,[],FLAMINGO_TUB);const F=[...ACTORS].filter(a=>!old.has(a)),[tx,tz]=FLAMINGO_TUB
 assert.equal(F.length,8);const r={meals:0,full:0,wait:0,arrive:0,step:0,spin:0,near:9,bill:[9,-9],reach:0,away:9,head:0,stuck:0},last=[],was=[],hw=[],bill=new V();let on=false,since=0
 for(let f=0;f<60*900;f++){const t=f/60;for(const a of F)a.brain(a,t,1/60)
   const eating=F.filter(a=>a.ml),busy=eating.length>0;since++
   if(busy&&!on){r.meals++;r.wait=Math.max(r.wait,since/60);since=0}if(!busy&&on)since=0;on=busy
   if(busy&&since/60>90)r.stuck++
   if(eating.length===8&&F.every(a=>a.ml.stage==='eat'&&a.ml.k>1)){if(!r.full)r.arrive=since/60;r.full++}
   F.forEach((a,i)=>{const p=a.g.position,d=Math.hypot(p.x-tx,p.z-tz)
     assert.ok(inside(p.x,p.z,FLAMINGO_YARD),'stays in the yard');r.away=Math.min(r.away,d)
     if(last[i]){r.step=Math.max(r.step,Math.hypot(p.x-last[i][0],p.z-last[i][1]));r.spin=Math.max(r.spin,Math.abs(wrapA(a.g.rotation.y-was[i])));{const h=Math.abs(a.g.userData.head.rotation.x-hw[i]);if(h>r.head){r.head=h;r.how=[i,f,a.fm,!!a.ml,a.sk?.toFixed(2),(a.sl||0).toFixed(2),hw[i].toFixed(2)].join(' ')}}}
     last[i]=[p.x,p.z];was[i]=a.g.rotation.y;hw[i]=a.g.userData.head.rotation.x
     if(a.ml)for(let j=0;j<i;j++)if(F[j].ml)r.near=Math.min(r.near,p.distanceTo(F[j].g.position))
     if(a.mk>=1&&f%11===0){a.g.updateMatrixWorld(true);a.g.userData.skull.localToWorld(bill.set(0,-.03,.12));const y=bill.y-H(tx,tz)-TUB_DEEP;r.bill=[Math.min(r.bill[0],y),Math.max(r.bill[1],y)];r.reach=Math.max(r.reach,Math.hypot(bill.x-tx,bill.z-tz))}})}
 console.log('Flamingo meal:',JSON.stringify(r))
 assert.ok(r.meals>=3&&r.wait<330,'they come to the tub every few minutes');assert.ok(r.full>60*10*r.meals&&r.arrive<25,'the whole flock eats together');assert.equal(r.stuck,0,'every meal ends')
 assert.ok(r.bill[0]>-.07&&r.bill[1]<.05&&r.reach<.46,'bills are in the food');assert.ok(r.away>.62,'nobody walks through the tub');assert.ok(r.near>.3,'they crowd without merging')
 assert.ok(r.step<.022&&r.spin<.06&&r.head<.16,'no jumps')
}).toString().slice(5,-1)+'}',context)
