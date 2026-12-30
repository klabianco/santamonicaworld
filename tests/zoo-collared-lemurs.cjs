// Pierre and Zaza on their rock wall: most of the time they hug with their tails wrapped round each other. Nothing jumps, limbs and
// tails keep their length, the tails wrap only once the arms are round, and the wall stays clear of the path and the other animals.
const {program,context}=require('./zoo-scene.cjs')(true),vm=require('node:vm'),seed=+(process.env.ZOO_SEED||2718)
program.push(`{
 let k=${seed};const real=Math.random;Math.random=()=>((k=k*16807%2147483647)/2147483647)
 dropActors([...ACTORS]);tileActors=[];madagascarForest();const at=collaredPair.at;assert.ok(at,'a place for the wall');console.log(JSON.stringify(at))
 const ca=Math.cos(at.a),sa=Math.sin(at.a),old=[null,null];for(const X of [-1.6,-.8,0,.8,1.6])for(const Z of [-1.25,0,.95]){const x=at.x+X*ca+Z*sa,z=at.z-X*sa+Z*ca,m=nearest(x,z);assert.ok(!m?.s||m.d-m.s.width/2>.2,'off the path')}
 assert.ok(Math.hypot(at.x+105,at.z-8.6)>Math.hypot(bluesBrothers.at.x+105,bluesBrothers.at.z-8.6)+15,'far from the waterfall')
 assert.ok(!insideBy(at.x,at.z,madagascarForest.patch,0),'not in with the fossa')
 dropActors(tileActors.filter(a=>!collaredPair.all.includes(a)));tileActors=[...collaredPair.all];parts=[]
 const clock=habitatClock;let hour=11;habitatClock=()=>({month:11,hour,second:1,sun:0})
 const {all,band}=collaredPair,r={step:0,turn:0,head:0,body:0,foot:0,tail:0,stretch:0,piece:0,low:9,front:-9,side:0,hug:0,apart:0,asleep:0,reach:9};let t=1
 const run=sec=>{for(let i=0;i<sec*60;i++){t+=1/60;for(const a of all)a.brain(a,t,1/60)
   all.forEach((a,j)=>{const g=a.g,u=g.userData,w=v=>v.clone().applyAxisAngle(new V(0,1,0),g.rotation.y).add(g.position),now={p:g.position.clone(),y:g.rotation.y,h:new V(0,u.hy,u.hz),pi:u.pitch,n:u.head.rotation.x,l:u.head.rotation.y,f:u.limbs.map(l=>l.foot.position.clone()),e:u.tips.map(w)};assert.ok([now.y,now.pi,...now.p.toArray(),...now.f[0].toArray(),...now.e[11].toArray()].every(Number.isFinite))
     const o=old[j];if(o){r.step=Math.max(r.step,o.p.distanceTo(now.p));r.turn=Math.max(r.turn,Math.abs(wrapA(now.y-o.y)));r.head=Math.max(r.head,Math.abs(now.l-o.l),Math.abs(now.n-o.n));r.body=Math.max(r.body,o.h.distanceTo(now.h),Math.abs(o.pi-now.pi)*.2);now.f.forEach((p,m)=>{const q=p.distanceTo(o.f[m]);if(q>r.foot){r.foot=q;r.at=band.act+' '+band.k.toFixed(2)+' '+m}});now.e.forEach((p,m)=>{const q=p.distanceTo(o.e[m]);if(q>r.tail){r.tail=q;r.t=band.act+' '+band.k.toFixed(2)+' '+band.wrap.toFixed(2)+' '+m}})};old[j]=now
     for(const l of u.limbs)if(l.stretch>r.stretch){r.stretch=l.stretch;r.in=band.act+' '+band.k.toFixed(2)+' '+l.f}
     u.tips.forEach((p,m)=>{if(m)r.piece=Math.max(r.piece,Math.abs(p.distanceTo(u.tips[m-1])-.046))});r.low=Math.min(r.low,...now.f.map(p=>p.y),...u.tips.map(p=>p.y))
     for(const p of [now.p,...now.e]){const dx=p.x-at.x,dz=p.z-at.z;r.front=Math.max(r.front,dx*sa+dz*ca);r.back=Math.min(r.back??9,dx*sa+dz*ca);r.side=Math.max(r.side,Math.abs(dx*ca-dz*sa))}})
   if(band.wrap>0)assert.ok(band.k>.79,'arms first, then tails')
   if(band.wrap===1){r.hug+=1/60;if(i%30===0)all.forEach((a,j)=>{const own=a.g.position,away=Math.max(...old[j].e.map(p=>(p.x-own.x)*Math.sin(a.g.rotation.y)+(p.z-own.z)*Math.cos(a.g.rotation.y)));r.reach=Math.min(r.reach,away)})}
   if(all.every(a=>a.g.userData.st.a==='sit'&&a.g.userData.st.b==='sit'))r.apart+=1/60;if(all.every(a=>a.g.userData.st.doze>.95))r.asleep+=1/60}}
 run(60*12);r.hugs=band.hugs;const day=[r.hug/720,r.apart/720];hour=21;run(90);const from=r.asleep;run(90);assert.ok(r.asleep-from>89,'asleep in the hug at night')
 console.log('seed',${seed},JSON.stringify(day.map(x=>+x.toFixed(2))),JSON.stringify(r,(k,x)=>typeof x==='number'?+x.toFixed(4):x))
 assert.ok(day[0]>.5&&day[1]>.08&&r.hugs>=4,'mostly hugging');assert.ok(r.reach>.19,'each tail reaches round the other')
 assert.ok(r.step<.008&&r.turn<.04&&r.head<.04&&r.body<.02&&r.foot<.03&&r.tail<.04,'nothing jumps');assert.ok(r.stretch<1.08&&r.piece<.001,'limbs and tails keep their length');assert.ok(r.low>-.001,'on the ledge');assert.ok(r.back>-.62&&r.front<.44&&r.side<1.3,'tails clear the wall and the edge')
 dropActors(tileActors);tileActors=null;habitatClock=clock;Math.random=real
}`)
vm.runInNewContext(program.join('\n'),context)
