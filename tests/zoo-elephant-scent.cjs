// Something is going on: a grown elephant stops, spreads its ears, lifts its trunk and swivels the tip, and the other joins
// in. It turns only where it has room, the hay and the calf's greeting wait, and nothing jumps.
const {program,context}=require('./zoo-scene.cjs')(true),vm=require('node:vm'),seed=+(process.env.ZOO_SEED||2718)
program.push(`{
 let k=${seed};const real=Math.random;Math.random=()=>((k=k*16807%2147483647)/2147483647)
 const clock=habitatClock;let hour=10;habitatClock=()=>({month:4,hour,second:1})
 dropActors([...ACTORS]);tileActors=[];AREA_HOOKS.find(h=>h[2].toString().includes('elephantBrowse'))[2]();parts=[]
 const all=[...ACTORS],es=all.filter(a=>a.g.userData.species==='elephant'),grown=es.filter(a=>a.g.scale.x>.6),v=new V(),q0=new T.Quaternion()
 assert.equal(grown.length,2);const J=g=>[g.userData.head,...g.userData.trunk,...g.userData.ears,...g.userData.legs,g.userData.tail]
 const last=es.map(a=>({p:a.g.position.clone(),y:a.g.rotation.y,j:J(a.g).map(o=>o.quaternion.clone())}))
 const r={times:0,both:0,tip:9,ears:9,sweep:0,step:0,turn:0,joint:0,twist:0,seen:0,shows:0,moved:0,own:9,room:0,longest:0};let t=1,on=new Map(),started=0
 for(let n=0;n<60*60*40;n++){t+=1/60;for(const a of es)a.brain(a,t,1/60)
  let up=0;es.forEach((a,i)=>{const g=a.g,u=g.userData,l=last[i],q=u.sniff,live=q&&q.on
   const was=on.get(g);if(live&&!was){r.times++;on.set(g,{t,lo:9,hi:-9,x:g.position.clone(),y:g.rotation.y})}if(!live&&was){r.longest=Math.max(r.longest,t-was.t);r.sweep=Math.max(r.sweep,was.hi-was.lo);r.after=t;on.set(g,null);r.twist=Math.max(r.twist,Math.abs(u.trunk[3].rotation.y));last[i].since=t}
   // Every frame while it scents, and for two seconds after.
   if(live||l.since&&t-l.since<2){J(g).forEach((o,m)=>{const d=o.quaternion.angleTo(l.j[m]);if(d>r.joint){r.joint=d;r.who=m+(live?'on':'after')+(q?q.k.toFixed(2):'')}});if(live){r.moved=Math.max(r.moved,g.position.distanceTo(on.get(g).x));r.turn=Math.max(r.turn,Math.abs(wrapA(g.rotation.y-l.y)))}}
   if(live&&q.w>.985){up++;g.updateMatrixWorld(true);u.trunk[4].localToWorld(v.set(0,-.47,.09));r.tip=Math.min(r.tip,(v.y-g.position.y)/g.scale.y);r.ears=Math.min(r.ears,...u.ears.map(e=>Math.abs(e.rotation.y)));g.worldToLocal(v);const w=on.get(g),x=Math.atan2(v.x,v.z-1.95);w.lo=Math.min(w.lo,x);w.hi=Math.max(w.hi,x)
     for(const s of u.trunk.slice(2)){const p=u.head.worldToLocal(s.getWorldPosition(new V()));r.own=Math.min(r.own,Math.hypot(p.x/.72,p.y/.78,(p.z-.32)/.66))}
     if(q.k>5&&!w.did){w.did=1;r.seen++;if(Math.abs(wrapA(q.face-w.y))>.01&&!grown[0].x){let ok=true;const e=ELE_FIXED.every(([a,b,c])=>[-1.5,-.7,0,.7,1.5].every(m=>Math.hypot(a-g.position.x-Math.sin(g.rotation.y)*m,b-g.position.z-Math.cos(g.rotation.y)*m)>c+.5));if(!e)r.room++}
       const f=nearest(g.position.x,g.position.z),d=Math.abs(wrapA(Math.atan2(f.X-g.position.x,f.Z-g.position.z)-g.rotation.y));if(d<2)r.shows++}}
   l.p.copy(g.position);l.y=g.rotation.y;J(g).forEach((o,m)=>l.j[m].copy(o.quaternion))});if(up===2)r.both++}
 hour=12.6;for(let n=0;n<60*20;n++){t+=1/60;for(const a of es)a.brain(a,t,1/60)}r.nap=grown.every(a=>!a.g.userData.sniff)
 console.log('seed',${seed},JSON.stringify(r,(k,x)=>typeof x==='number'?+x.toFixed(3):x))
 assert.ok(r.times>=5,'it happens now and then');assert.ok(r.both>60,'both at once, sometimes');assert.ok(r.tip>2.9&&r.ears>.85,'trunk high and ears spread');assert.ok(r.sweep>.8,'the tip sweeps round')
 assert.ok(r.moved<.02&&r.turn<.009&&r.joint<.11&&r.twist<.02,'nothing jumps');assert.ok(r.own>.95,'trunk clear of the head');assert.equal(r.room,0,'room to turn');assert.ok(r.shows>=r.seen*.6,'mostly in view');assert.ok(r.nap&&r.longest<26,'not during the rest')
 dropActors(tileActors);tileActors=null;habitatClock=clock;Math.random=real
}`)
vm.runInNewContext(program.join('\n'),context)
