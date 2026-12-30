// The Chinese giant salamander: it lies still, creeps round its tank, stretches its jaws and rises for air. Nothing jumps, planted
// feet stay put, and no part of it leaves the water or passes through the glass, the wall or the bed.
const {program,context}=require('./zoo-scene.cjs')(true),vm=require('node:vm'),seed=+(process.env.ZOO_SEED||2718)
program.push(`{
 let k=${seed};const real=Math.random;Math.random=()=>((k=k*16807%2147483647)/2147483647)
 dropActors([...ACTORS]);tileActors=[];giantSalamander();parts=[]
 const clock=habitatClock;let hour=11;habitatClock=()=>({month:11,hour,second:1,sun:0})
 const A=giantSalamander.actor,K=HELLTANK,g=A.g,u=g.userData,s=u.st,skin=g.children.find(o=>o.isMesh&&o.geometry.index),pos=skin.geometry.attributes.position,r={step:0,foot:0,slip:0,stretch:0,u:0,v0:9,v1:0,low:9,high:0,moved:0,jaw:0,long:[9,0]};let t=1,old=null
 // Shading isn't under test.
 skin.geometry.computeVertexNormals=()=>{}
 // The place has to be on the gallery floor, against its wall.
 for(const e of [-1.5,0,1.5]){const c=Math.cos(K.a),n=Math.sin(K.a),v=K.deep+.5;assert.ok(Math.abs(Spineless.floor(K.x+e*c+v*n,K.z-e*n+v*c,85)-Spineless.poolLevel)<.05,'visitors can stand in front')}
 const run=sec=>{for(let i=0;i<sec*30;i++){t+=1/30;A.brain(A,t,1/30);const now={p:[0,14,30,64,90,120].map(j=>u.spine[j].p.clone()),f:u.limbs.map(l=>l.foot.position.clone())}
   assert.ok(now.p.every(p=>Number.isFinite(p.x+p.y+p.z))&&now.f.every(p=>Number.isFinite(p.x+p.y+p.z)),'numbers')
   if(old){now.p.forEach((p,j)=>r.step=Math.max(r.step,p.distanceTo(old.p[j])));now.f.forEach((p,j)=>{const d=p.distanceTo(old.f[j]);r.foot=Math.max(r.foot,d);if(p.y<.0131&&old.f[j].y<.0131&&s.up===0&&Math.abs(s.q-old.q)<1)r.slip=Math.max(r.slip,d)});if(s.q!==old.q)r.moved+=1/30}old=now;old.q=s.q
   for(const l of u.limbs)r.stretch=Math.max(r.stretch,l.stretch);r.jaw=Math.max(r.jaw,s.jaw)
   if(i%30===0){const q=pos.array;for(let j=0;j<q.length;j+=3){const x=q[j],y=q[j+1],z=q[j+2];r.u=Math.max(r.u,Math.abs(x));r.v0=Math.min(r.v0,z);r.v1=Math.max(r.v1,z);r.low=Math.min(r.low,y);r.high=Math.max(r.high,y)}for(const f of now.f){r.u=Math.max(r.u,Math.abs(f.x)+.04);r.v0=Math.min(r.v0,f.z-.04);r.v1=Math.max(r.v1,f.z+.04)}
     let L=0;for(let j=1;j<=120;j++)L+=u.spine[j].p.distanceTo(u.spine[j-1].p);r.long=[Math.min(r.long[0],L),Math.max(r.long[1],L)]}}}
 run(60*25);Object.assign(r,{breaths:s.breaths,yawns:s.yawns,laps:s.laps})
 const day=r.moved;r.moved=0;hour=20;run(60*25);r.night=r.moved;r.moved=day
 console.log('seed',${seed},JSON.stringify(r,(k,x)=>typeof x==='number'?+x.toFixed(4):x))
 assert.ok(r.breaths>=4&&r.yawns>=2,'it breathes and stretches its jaws');assert.ok(r.moved>60&&r.moved<1100,'it rests and walks')
 assert.ok(r.step<.012&&r.foot<.02,'nothing jumps');assert.ok(r.slip<.0006,'planted feet stay put');assert.ok(r.stretch<1.12,'legs keep their length')
 assert.ok(r.long[0]>1.12&&r.long[1]<1.3,'the body keeps its length')
 assert.ok(r.u<K.wide-.02&&r.v0>.13&&r.v1<K.deep-.01,'inside the glass');assert.ok(r.low>-.012,'above the bed');assert.ok(r.high<K.water-K.bed+.06,'only the snout breaks the surface')
 dropActors(tileActors);tileActors=null;habitatClock=clock;Math.random=real
}`)
vm.runInNewContext(program.join('\n'),context)
