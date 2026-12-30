// Red ruffed lemurs on their bough: they sit, walk, hang head down to feed, and call together. Nothing jumps, their feet
// stay on the bough, legs keep their length, and neighbours never touch.
const {program,context}=require('./zoo-scene.cjs')(true),vm=require('node:vm'),seed=+(process.env.ZOO_SEED||2718)
program.push(`{
 let k=${seed};const real=Math.random;Math.random=()=>((k=k*16807%2147483647)/2147483647)
 // The bough's place is chosen from the yard's own trees; build the whole yard, then the family alone.
 dropActors([...ACTORS]);tileActors=[];madagascarForest();const at=ruffedLemurs.at;assert.ok(at,'a place for the bough');console.log(JSON.stringify(at))
 assert.ok(at.near>2.3,'off the path');dropActors(tileActors.filter(a=>!ruffedLemurs.all.includes(a)));tileActors=[...ruffedLemurs.all];parts=[]
 const clock=habitatClock;let hour=11;habitatClock=()=>({month:11,hour,second:1,sun:0})
 const all=ruffedLemurs.all,{len,pt,song}=ruffedLemurs,S=all.map(a=>a.g.userData.st),r={step:0,turn:0,body:0,foot:0,stretch:0,gap:9,off:0,hang:0,sing:0,both:0,walk:0,low:9},v=new V(),q=new V();let t=1;assert.equal(all.length,4)
 for(const s of [0,len/2,len]){const p=pt(s);r.low=Math.min(r.low,p.y-H(p.x,p.z))}
 const old=all.map(()=>null),run=(sec,note)=>{for(let i=0;i<sec*60;i++){t+=1/60;for(const a of all)a.brain(a,t,1/60)
   all.forEach((a,j)=>{const g=a.g,u=g.userData,st=S[j],b=u.head.parent;const now={p:g.position.clone(),y:st.yaw,h:new V(0,u.hy,u.hz),pi:u.pitch,f:u.limbs.map(l=>l.lo.position.clone())};assert.ok([now.p.x,now.y,now.pi,...now.h.toArray()].every(Number.isFinite),'numbers')
    const o=old[j];if(o){r.step=Math.max(r.step,o.p.distanceTo(now.p));r.turn=Math.max(r.turn,Math.abs(wrapA(now.y-o.y)));r.body=Math.max(r.body,o.h.distanceTo(now.h),Math.abs(o.pi-now.pi)*.3);now.f.forEach((p,m)=>r.foot=Math.max(r.foot,p.distanceTo(o.f[m])))}old[j]=now
    for(const l of u.limbs)r.stretch=Math.max(r.stretch,l.stretch);if(st.h===1)r.hang+=1/60;if(st.v>.05)r.walk+=1/60;if(j)r.gap=Math.min(r.gap,st.s-S[j-1].s);r.off=Math.max(r.off,-st.s,st.s-len)
    if(i%30===0){g.updateMatrixWorld(true);u.limbs.forEach(l=>{if(!l.f||st.go>.05||st.turn>.05)return;v.set(0,l.Bn,0).applyMatrix4(l.lo.matrixWorld);let d=9;for(let s=st.s-.35;s<st.s+.35;s+=.02)d=Math.min(d,v.distanceTo(q.copy(pt(s,0,-RUFFED_R))));r.grip=Math.max(r.grip||0,d)})}})
   const n=S.filter(s=>s.call>.8).length;if(n)r.sing+=1/60;if(n===4)r.both+=1/60}}
 run(60*14);r.songs=song.count
 // After dark nobody hangs or calls.
 hour=21;run(40);const c=song.count;for(let i=0;i<60*240;i++){t+=1/60;for(const a of all)a.brain(a,t,1/60);assert.ok(S.every(s=>s.h===0&&s.call===0),'quiet at night')}assert.equal(song.count,c)
 console.log('seed',${seed},JSON.stringify(r,(k,x)=>typeof x==='number'?+x.toFixed(4):x))
 assert.ok(r.songs>=4&&r.both>20,'all four call together');assert.ok(r.hang>120&&r.walk>20,'they hang and walk');assert.ok(r.low>1.2,'well off the ground')
 assert.ok(r.step<.0065&&r.turn<.04&&r.body<.03&&r.foot<.05,'nothing jumps');assert.ok(r.stretch<1.1,'legs keep their length');assert.ok(r.grip<.1,'feet on the bough');assert.ok(r.gap>.44&&r.off<.01,'room for everyone')
 dropActors(tileActors);tileActors=null;habitatClock=clock;Math.random=real
}`)
vm.runInNewContext(program.join('\n'),context)
