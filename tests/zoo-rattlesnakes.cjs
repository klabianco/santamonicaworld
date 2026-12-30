// The three rattlesnakes in the case by the condors: coiled in the sun, moving one at a time, rattling when a visitor
// comes close. Their bodies keep their length, stay on the sand and rocks and inside the case, and never jump.
const {program,context}=require('./zoo-scene.cjs')(true),vm=require('node:vm'),seed=+(process.env.ZOO_SEED||2718)
program.push(`{
 let k=${seed};const real=Math.random;Math.random=()=>((k=k*16807%2147483647)/2147483647)
 dropActors([...ACTORS]);tileActors=[];rattlesnakeCase();parts=[]
 const clock=habitatClock,cam0=lifeCam;let hour=11;habitatClock=()=>({month:11,hour,second:1})
 const K=RATTLER_CASE,den=rattlesnakeCase.den,all=[...ACTORS].filter(a=>a.g.userData.state),c={position:new V(K.x+30,H(K.x,K.z)+1.6,K.z)};lifeCam=c
 assert.equal(all.length,3);assert.equal(tileActors.length,3)
 const n0=nearest(K.x,K.z);for(const u of [-K.wide,0,K.wide]){const x=K.x+u*Math.cos(K.a)+K.deep*Math.sin(K.a),z=K.z-u*Math.sin(K.a)+K.deep*Math.cos(K.a),n=nearest(x,z);assert.ok(n.d-n.s.width/2>.4,'the case stands clear of the path '+(n.d-n.s.width/2))}
 const r={step:0,tail:0,bend:0,over:0,under:0,edge:9,gap:9,two:0,head:0,idle:0,len:0};let t=1
 const last=all.map(a=>a.g.userData.P.map(p=>p.clone())),hq=all.map(a=>a.g.userData.head.quaternion.clone()),rest=all.map(()=>0)
 const frame=n=>{t+=1/60;for(const a of all)a.brain(a,t,1/60);if(all.filter(a=>a.g.userData.state.to!==null).length>1)r.two++
  all.forEach((a,i)=>{const u=a.g.userData,st=u.state,P=u.P,rad=RATTLERS[u.kind].r
   if(n>5){P.forEach((p,j)=>{r.step=Math.max(r.step,p.distanceTo(last[i][j]))});r.head=Math.max(r.head,u.head.quaternion.angleTo(hq[i]))}
   P.forEach((p,j)=>last[i][j].copy(p));hq[i].copy(u.head.quaternion)
   if(n%90===0){let len=0;P.forEach((p,j)=>{if(j)len+=p.distanceTo(P[j-1]);const f=rattlerFloor(p.x,p.z),o=p.y-f;r.under=Math.max(r.under,-o);if(st.to===null&&!st.shake&&!st.rear)r.over=Math.max(r.over,o);r.edge=Math.min(r.edge,K.wide-Math.abs(p.x)-rad,K.deep-Math.abs(p.z)-rad)});r.len=Math.max(r.len,Math.abs(len/RATTLERS[u.kind].len-1))
    for(let m=i+1;m<3;m++)for(let e=0;e<97;e+=4)for(let w=0;w<97;w+=4){const p=P[e],q=all[m].g.userData.P[w];r.gap=Math.min(r.gap,Math.hypot(p.x-q.x,p.z-q.z)-rad-RATTLERS[all[m].g.userData.kind].r)}}})}
 for(let n=0;n<60*60*14;n++)frame(n)
 r.moves=den.moves;assert.equal(den.rattles||0,0,'quiet when nobody is near')
 // A visitor walks up to the glass, stays, and later leaves.
 c.position.set(K.x+1.9*Math.sin(K.a),H(K.x,K.z)+1.6,K.z+1.9*Math.cos(K.a));let shook=0,quiet=0,q=null
 for(let n=0;n<60*20;n++){frame(n+9);const s=all.find(a=>a.g.userData.state.shake>.9);if(s){shook+=1/60;q=s;r.rear=Math.max(r.rear||0,s.g.userData.state.rear);const P=s.g.userData.P;r.up=Math.max(r.up||0,P[0].y-rattlerFloor(P[0].x,P[0].z))}}
 for(const a of all)assert.ok(a.g.userData.state.shake===0,'it settles');r.shook=shook;r.rattles=den.rattles
 for(let n=0;n<60*110;n++)frame(n+9);assert.equal(den.rattles,1,'one warning for one visit')
 c.position.x+=20;for(let n=0;n<60*60;n++)frame(n+9);hour=21;for(let n=0;n<60*60*8;n++)frame(n+9);assert.ok(all.every(a=>a.g.userData.state.at===1),'in the dens at night')
 console.log('seed',${seed},JSON.stringify(r,(k,x)=>typeof x==='number'?+x.toFixed(4):x))
 assert.ok(r.moves>=4&&r.moves<20&&r.two===0,'one moves at a time');assert.ok(r.step<.02&&r.head<.3,'nothing jumps')
 assert.ok(r.under<.001&&r.over<.03,'on the sand and rocks');assert.ok(r.edge>.005&&r.gap>.02,'inside the case and apart');assert.ok(r.len<.12,'the body keeps its length')
 assert.ok(shook>3&&shook<9&&r.up>.05&&r.rear>.9,'the tail goes up and shakes')
 dropActors(tileActors);assert.ok(all.every(a=>!a.g.parent),'cleaned up');tileActors=null;lifeCam=cam0;habitatClock=clock;Math.random=real
}`)
vm.runInNewContext(program.join('\n'),context)
