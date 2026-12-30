// Shala and her cubs: they ride whenever she walks, climb down at a log and back up before she leaves, nothing jumps, and the
// sloth bears and Andean bears each keep to their own yard.
const {program,context}=require('./zoo-scene.cjs')(true),vm=require('node:vm'),seed=+(process.env.ZOO_SEED||2718)
program.push(`{
 let k=${seed};const real=Math.random;Math.random=()=>((k=k*16807%2147483647)/2147483647)
 dropActors([...ACTORS]);tileActors=[];northBears();parts=[]
 const F=slothFamily,{mom,cubs,state:S,logs}=F;assert.equal(logs.length,2,'two logs');assert.equal(cubs.length,2)
 const andean=tileActors.filter(a=>a.g.userData.species==='Andean bear');assert.equal(andean.length,2)
 for(const l of logs)for(const q of [-1.27,0,1.27]){const p=l.at(q,.98),n=nearest(...p);assert.ok(inside(p[0],p[1],SLOTH_YARD),'log in the yard');assert.ok(n.d-n.s.width/2>.8,'log off the path')}
 const r={step:0,turn:0,cub:0,cturn:0,pitch:0,left:0,apart:9,trunk:9,sink:0,up:0,digs:0,down:0,low:9},all=[mom,...cubs.map(c=>c.a),...andean];let t=1,old=null,wasDown=[0,0]
 for(let i=0;i<60*60*14;i++){t+=1/60;for(const a of all)a.brain(a,t,1/60)
  const now=[mom,...cubs.map(c=>c.a)].map(a=>({p:a.g.position.clone(),y:a.g.rotation.y,x:a.g.rotation.x,h:a.g.userData.head.rotation.clone(),l:a.g.userData.legs.map(m=>[m.rotation.x,m.rotation.z])}))
  for(const n of now)assert.ok([n.p.x,n.p.y,n.p.z,n.y,n.x,n.h.x].every(Number.isFinite),'finite')
  if(old){const d=now.map((n,j)=>n.p.distanceTo(old[j].p));r.step=Math.max(r.step,d[0]);r.cub=Math.max(r.cub,d[1],d[2])
   now.forEach((n,j)=>{const w=Math.abs(wrapA(n.y-old[j].y));if(j)r.cturn=Math.max(r.cturn,w);else r.turn=Math.max(r.turn,w);r.pitch=Math.max(r.pitch,Math.abs(n.x-old[j].x),Math.abs(n.h.x-old[j].h.x));n.l.forEach((q,m)=>{const v=Math.max(Math.abs(q[0]-old[j].l[m][0]),Math.abs(q[1]-old[j].l[m][1]));if(v>(r.leg||0)){r.leg=v;r.legAt=[j,m]}})})
   if(cubs.some(c=>c.k>0)&&!S.log)r.left=Math.max(r.left,d[0])}
  old=now
  cubs.forEach((c,j)=>{if(c.k>=1){wasDown[j]=1;r.down+=1/60;r.sink=Math.max(r.sink,Math.abs(c.a.g.position.y-H(c.a.g.position.x,c.a.g.position.z)));assert.ok(inside(c.a.g.position.x,c.a.g.position.z,SLOTH_YARD),'cub in the yard')}else if(c.k<=0&&wasDown[j]){wasDown[j]=0;r.up++}})
  r.apart=Math.min(r.apart,cubs[0].a.g.position.distanceTo(cubs[1].a.g.position));r.trunk=Math.min(r.trunk,trunkGap(mom.g.position.x,mom.g.position.z))
  assert.ok(inside(mom.g.position.x,mom.g.position.z,SLOTH_YARD),'mother in the yard');for(const a of andean)assert.ok(inside(a.g.position.x,a.g.position.z,ANDEAN_HALF),'Andean bears in theirs')}
 r.digs=S.digs;console.log('seed',${seed},JSON.stringify(r,(k,x)=>typeof x==='number'?+x.toFixed(4):x))
 assert.ok(r.digs>=5&&r.up>=8&&r.down>200,'logs visited, cubs down and up again');assert.ok(r.left<.0005,'she never leaves a cub behind')
 assert.ok(r.step<.016&&r.turn<.03,'mother moves smoothly');assert.ok(r.cub<.02&&r.cturn<.06&&r.pitch<.06&&r.leg<.14,'cubs move smoothly')
 assert.ok(r.apart>.28,'cubs do not overlap');assert.ok(r.trunk>.2,'clear of trunks');assert.ok(r.sink<.01,'cubs on the ground')
 dropActors(tileActors);tileActors=null;Math.random=real
}`)
vm.runInNewContext(program.join('\n'),context)
