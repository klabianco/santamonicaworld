// Golden orb weavers in Spineless Marvels: they hang head down, run to a caught fly, wrap it and carry it back to the hub,
// never leave the web, never jump, and keep their feet on it. The display stands clear of the way through the corridor.
const {program,context}=require('./zoo-scene.cjs')(true),vm=require('node:vm'),seed=+(process.env.ZOO_SEED||2718)
program.push(`{
 let k=${seed};const real=Math.random;Math.random=()=>((k=k*16807%2147483647)/2147483647)
 dropActors([...ACTORS]);tileActors=[];orbWeavers();parts=[];assert.equal(tileActors.length,2)
 const K=ORB_WALL,r={step:0,turn:0,foot:0,edge:9,reach:0,off:0,fly:0,male:9,rest:0,tilt:0,seen:{}};let t=1
 for(const e of [-1,0,1]){const z=K.z+e*K.wide,f=Spineless.floor(K.x-.6,z,88);assert.ok(Math.abs(f-K.y)<.08,'on the floor '+f);assert.ok(Spineless.floor(K.x-K.deep-1.6,z,88)!=null,'room to walk by')}
 tileActors.forEach((A,n)=>{const st=A.g.userData.st,w=ORB_WEBS[n],fly=A.g.userData.fly;let last=null,shown=false;const at=new V()
  for(let i=0;i<60*60*14;i++){t+=1/60;A.brain(A,t,1/60);r.seen[st.job]=1
   const now=[st.x,st.y,st.th,st.now.map(p=>[...p])];assert.ok(now.flat(3).every(Number.isFinite),'numbers')
   if(last){r.step=Math.max(r.step,Math.hypot(st.x-last[0],st.y-last[1]));r.turn=Math.max(r.turn,Math.abs(Math.atan2(Math.sin(st.th-last[2]),Math.cos(st.th-last[2]))));now[3].forEach((p,j)=>r.foot=Math.max(r.foot,Math.hypot(...p.map((v,m)=>v-last[3][j][m]))));if(shown&&fly.visible)r.fly=Math.max(r.fly,fly.position.distanceTo(at))}
   last=now;shown=fly.visible;at.copy(fly.position);r.edge=Math.min(r.edge,orbReach(w,Math.atan2(st.y,st.x))-Math.hypot(st.x,st.y));if(n===0)r.male=Math.min(r.male,Math.hypot(st.x-.012,st.y-.092))
   st.feet.forEach((f,j)=>{const hip=ORB_LEGS[f.i],c=Math.cos(st.th),s=Math.sin(st.th),hx=st.x+f.s*hip[0]*c+hip[1]*s,hy=st.y+f.s*hip[0]*s-hip[1]*c,p=st.now[j];r.reach=Math.max(r.reach,Math.hypot(hx-p[0],hy-p[1],.0111)/(hip[4]*1.02*A.g.userData.she.size))
    if(st.job==='rest'&&st.next>1&&f.k===1&&st.sway<.001&&st.pluck===0)r.off=Math.max(r.off,p[2])})
   if(st.job==='rest'){r.rest++;r.tilt=Math.max(r.tilt,Math.abs(st.th))}}
  r['meals'+n]=st.meals})
 console.log('seed',${seed},JSON.stringify(r,(k,x)=>typeof x==='number'?+x.toFixed(4):x))
 for(const j of ['rest','fly','caught','run','wrap','home','turn'])assert.ok(r.seen[j],j)
 assert.ok(r.meals0>=2&&r.meals1>=2,'they catch flies');assert.ok(r.rest>60*60*20,'and mostly hang still');assert.ok(r.tilt<.001,'head down at rest')
 assert.ok(r.step<.004&&r.turn<.06&&r.foot<.012&&r.fly<.02,'nothing jumps');assert.ok(r.edge>.05&&r.male>.03,'on the web, clear of the male');assert.ok(r.reach<1.12,'legs keep their length');assert.ok(r.off<.012,'feet on the threads')
 dropActors(tileActors);tileActors=null;Math.random=real
}`)
vm.runInNewContext(program.join('\n'),context)
