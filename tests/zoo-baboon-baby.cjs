// Baby Makeda rides on her mother's back, climbs off to play where visitors can see, first held by the tail, and climbs back on.
const {program,context}=require('./zoo-scene.cjs')(true),vm=require('node:vm'),seed=+(process.env.ZOO_SEED||2718)
program.push(`{
 let k=${seed};const real=Math.random;Math.random=()=>((k=k*16807%2147483647)/2147483647)
 dropActors([...ACTORS]);tileActors=[];ethiopianHighlands();parts=[]
 const clock=habitatClock;let hour=11;habitatClock=()=>({month:11,hour,second:1})
 const all=[...ACTORS],moms=all.filter(a=>a.g.userData.kid),ma=moms[0],g=ma.g,K=g.userData.kid,p=K.g,rocks=rockYard(ethiopianHighlands.rocks,()=>true,[]).top
 assert.equal(moms.length,1);assert.equal(g.userData.species,'baboon')
 const w=new V(),lw=new V(),q=new T.Quaternion(),lq=new T.Quaternion(),lg=new V(),lh=new V(),end=new V(),J=[...K.legs,K.body,K.tail,...g.userData.legs,g.userData.body,g.userData.head],jq=J.map(o=>o.quaternion.clone())
 const r={visits:0,step:0,turn:0,joint:0,mom:0,hold:0,low:9,tail:0,near:9,other:9,far:0,sink:0,ride:0,walk:0,seen:0,wait:0,feet:0};let t=1,was='ride',since=0,ok=1
 const frame=n=>{t+=1/60;for(const a of all)a.brain(a,t,1/60);g.updateMatrixWorld(true);const s=K.at;p.getWorldPosition(w);p.getWorldQuaternion(q)
  if(n>90){const d=w.distanceTo(lw)-(s==='ride'?g.position.distanceTo(lg):0);if(d>r.step){r.step=d;r.stepAt=s+K.k.toFixed(2)}const e=q.angleTo(lq);if(e>r.turn){r.turn=e;r.turnAt=s+K.k.toFixed(2)}
   J.forEach((o,i)=>{const d=o.quaternion.angleTo(jq[i]);if((i<6||s!=='ride')&&d>r.joint){r.joint=d;r.who=i+' '+s+K.k.toFixed(2)}});if(s!=='ride'){r.mom=Math.max(r.mom,g.position.distanceTo(lg));r.handStep=Math.max(r.handStep||0,K.hand.distanceTo(lh))}}
  J.forEach((o,i)=>jq[i].copy(o.quaternion));lw.copy(w);lq.copy(q);lg.copy(g.position);lh.copy(K.hand)
  if(s==='ride'&&w.distanceTo(g.position)>1e-3){r.ride=Math.max(r.ride,w.distanceTo(g.userData.body.getWorldPosition(new V())));since+=1/60;r.wait=Math.max(r.wait,since)}else since=0
  if(s==='held'&&K.k>.3){end.set(0,0,-INFANT_TAIL);K.tail.localToWorld(end);r.hold=Math.max(r.hold,end.distanceTo(K.hand));r.low=Math.min(r.low,K.hand.y-H(K.hand.x,K.hand.z));r.long=Math.max(r.long||0,K.tail.scale.z);r.short=Math.min(r.short||9,K.tail.scale.z)}
  if(['held','loose','home'].includes(s)){r.near=Math.min(r.near,Math.hypot(w.x-g.position.x,w.z-g.position.z));r.far=Math.max(r.far,Math.hypot(w.x-g.position.x,w.z-g.position.z));assert.ok(inside(w.x,w.z,highlandYard()),'in the yard');assert.ok(rocks(w.x,w.z)<w.y+.02,'not in a rock')
   for(const a of all)if(a!==ma){const d=Math.hypot(a.g.position.x-w.x,a.g.position.z-w.z);r.other=Math.min(r.other,d)}
   if(n%5===0)for(const l of K.legs){const e=l.localToWorld(new V(0,-.118,.01));r.sink=Math.max(r.sink,H(e.x,e.z)-e.y)}}
  if(was==='ride'&&s==='off'){r.visits++;const c=nearest(g.position.x,g.position.z);r.path=Math.max(r.path||0,c.d)}was=s}
 for(let n=0;n<60*60*20;n++)frame(n)
 const v=r.visits,hops=K.hops;hour=21;for(let n=0;n<60*90;n++)frame(n+99);const m=r.visits;for(let n=0;n<60*60*5;n++)frame(n+99)
 console.log('seed',${seed},'visits',v,'hops',hops,'tugs',K.tugs,'held s',K.held.toFixed(0),JSON.stringify(r,(k,x)=>typeof x==='number'?+x.toFixed(3):x))
 assert.ok(v>=4&&r.wait<600,'she comes down to play often enough');assert.equal(r.visits,m,'not after dark');assert.ok(hops>1&&K.tugs>v,'hops, and tugs on the tail');assert.ok(r.path<13,'where the path can see')
 assert.ok(r.hold<.01&&r.low>.02&&r.long<1.4&&r.short>.65,'the tail stays in her hand');assert.ok(r.near>.33&&r.far<1.3&&r.other>.25,'close to her mother, clear of the rest');assert.ok(r.sink<.045,'on the ground')
 assert.ok(r.step<.06&&r.turn<.35&&r.joint<.3&&r.mom<.012&&r.handStep<.04,'nothing jumps')
 dropActors(tileActors);assert.ok(!g.parent,'cleaned up');tileActors=null;habitatClock=clock;Math.random=real
}`)
vm.runInNewContext(program.join('\n'),context)
