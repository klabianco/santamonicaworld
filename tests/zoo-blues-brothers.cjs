// Aykroyd and Belushi on their party rock: they sit, scent-mark together and nap in a pile. Nothing jumps, legs keep their length,
// they stay on the rock, and Belushi climbs on only when Aykroyd is lying down.
const {program,context}=require('./zoo-scene.cjs')(true),vm=require('node:vm'),seed=+(process.env.ZOO_SEED||2718)
program.push(`{
 let k=${seed};const real=Math.random;Math.random=()=>((k=k*16807%2147483647)/2147483647)
 dropActors([...ACTORS]);tileActors=[];madagascarForest();const at=bluesBrothers.at;assert.ok(at,'a place for the rock');console.log(JSON.stringify(at))
 for(let q=0;q<16;q++){const m=nearest(at.x+Math.cos(q*tau/16)*1.3,at.z+Math.sin(q*tau/16)*1.3);assert.ok(!m?.s||m.d-m.s.width/2>.2,'off the path')}
 dropActors(tileActors.filter(a=>!bluesBrothers.all.includes(a)));tileActors=[...bluesBrothers.all];parts=[]
 const clock=habitatClock;let hour=11;habitatClock=()=>({month:11,hour,second:1,sun:0})
 const {all,band}=bluesBrothers,S=all.map(a=>a.g.userData.st),r={step:0,turn:0,body:0,foot:0,stretch:0,gap:9,edge:0,low:9,both:0,pile:0,asleep:0};let t=1;const old=[null,null],c=Math.cos(at.a),n=Math.sin(at.a)
 const run=sec=>{for(let i=0;i<sec*60;i++){t+=1/60;for(const a of all)a.brain(a,t,1/60)
   all.forEach((a,j)=>{const g=a.g,u=g.userData,s=S[j],now={p:g.position.clone(),y:s.yaw,h:new V(0,u.hy,u.hz),pi:u.pitch,f:u.limbs.map(l=>l.foot.position.clone())};assert.ok([now.p.x,now.p.z,now.y,now.pi,...now.h.toArray(),...now.f[0].toArray()].every(Number.isFinite),'numbers')
    const o=old[j];if(o){r.step=Math.max(r.step,o.p.distanceTo(now.p));r.turn=Math.max(r.turn,Math.abs(wrapA(now.y-o.y)));r.body=Math.max(r.body,o.h.distanceTo(now.h),Math.abs(o.pi-now.pi)*.2);now.f.forEach((p,m)=>{const q=p.distanceTo(o.f[m]);if(q>r.foot){r.foot=q;r.footIn=s.a+'>'+s.b+' '+m}})}old[j]=now
    for(const l of u.limbs){if(l.stretch>r.stretch){r.stretch=l.stretch;r.in=s.a+'>'+s.b+' '+l.f}}
    const dx=now.p.x-at.x,dz=now.p.z-at.z,X=dx*c-dz*n,Z=dx*n+dz*c;r.edge=Math.max(r.edge,Math.hypot(X/.86,Z/.57));r.low=Math.min(r.low,...now.f.map(p=>p.y))})
   if(S[1].slide>0)assert.ok(S[0].a==='lie'&&S[0].b==='lie','one lies down first');else r.gap=Math.min(r.gap,all[0].g.position.distanceTo(all[1].g.position))
   if(S[0].rub>.9&&S[1].rub>.9)r.both+=1/60;if(S[1].a==='drape')r.pile+=1/60;if(S.every(s=>s.doze>.95))r.asleep+=1/60}}
 run(60*14);Object.assign(r,{naps:band.naps,marks:band.marks});hour=21;run(60);const from=r.asleep;run(120);assert.ok(r.asleep-from>119,'asleep all night')
 console.log('seed',${seed},JSON.stringify(r,(k,x)=>typeof x==='number'?+x.toFixed(4):x))
 assert.ok(r.marks>=4&&r.both>25,'they scent-mark together');assert.ok(r.naps>=4&&r.pile>200,'they nap in a pile')
 assert.ok(r.step<.008&&r.turn<.045&&r.body<.03&&r.foot<.03,'nothing jumps');assert.ok(r.stretch<1.1,'legs keep their length');assert.ok(r.low>-.001,'feet on the rock');assert.ok(r.edge<1,'on the rock');assert.ok(r.gap>.3,'room for both')
 dropActors(tileActors);tileActors=null;habitatClock=clock;Math.random=real
}`)
vm.runInNewContext(program.join('\n'),context)
