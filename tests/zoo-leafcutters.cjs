// Leafcutter ants in Spineless Marvels: empty ants go out, leaves come home, the trail never jams, and no ant walks
// through another, jumps, or changes lanes where a visitor could see it.
const {program,context}=require('./zoo-scene.cjs')(true),vm=require('node:vm'),seed=+(process.env.ZOO_SEED||2718)
program.push(`{
 let k=${seed};const real=Math.random;Math.random=()=>((k=k*16807%2147483647)/2147483647)
 dropActors([...ACTORS]);tileActors=[];leafcutters();parts=[];assert.equal(tileActors.length,1)
 const A=tileActors[0],u=A.g.userData,{ants,lanes,L,body,sail}=u,K=ANT_CASE,r={step:0,turn:0,gap:9,swaps:0,slow:9,sails:0,off:0},M=new T.Matrix4(),p=new V(),q=new T.Quaternion(),s=new V(),last=ants.map(()=>({p:new V(),q:new T.Quaternion(),k:-1}));let t=1
 for(const e of [-1,0,1]){const x=K.x+e*K.wide,f=Spineless.floor(x,K.z+.5,88);assert.ok(Math.abs(f-K.y)<.14,'near the floor '+f);assert.ok(Spineless.floor(x,K.z+K.deep+1.3,88)!=null,'room to walk by')}
 const total=ants.length,count=[0,0];let moved=0
 for(let i=0;i<60*60*6;i++){t+=1/60;A.brain(A,t,1/60)
  for(const [n,l] of lanes.entries())for(let j=1;j<l.length;j++){const g=(l[j-1].s-l[j].s)*(n?-1:1);if(l[j].s>.03&&l[j].s<L-.03)r.gap=Math.min(r.gap,g/((l[j].size+l[j-1].size)/2))}
  ants.forEach((o,j)=>{body.getMatrixAt(j,M);M.decompose(p,q,s);const b=last[j];if(b.k>=0&&b.k!==o.k){r.swaps++;count[o.k]++;assert.ok(o.s<.004||o.s>L-.004,'out of sight')}
   else if(b.k>=0){r.step=Math.max(r.step,p.distanceTo(b.p));if(o.s>.05&&o.s<L-.05)r.turn=Math.max(r.turn,q.angleTo(b.q))}
   b.p.copy(p);b.q.copy(q);b.k=o.k;moved+=o.v;if(i%600===0){sail.getMatrixAt(j,M);const has=Math.abs(M.determinant())>1e-12;assert.equal(has,o.k===1,'leaves only come home');r.sails+=has?1:0;r.off=Math.max(r.off,Math.abs(p.x)/K.wide,Math.abs(p.z-.2)/.25)}})
  if(i%3600===3599){r.slow=Math.min(r.slow,moved/3600/total);moved=0}}
 r.out=count[0];r.home=count[1];r.sails/=36
 console.log('seed',${seed},total,JSON.stringify(r,(k,x)=>typeof x==='number'?+x.toFixed(4):x))
 assert.equal(lanes[0].length+lanes[1].length,total,'every ant accounted for');assert.ok(r.out>60&&r.home>60&&r.slow>.008,'the trail keeps moving');assert.ok(r.sails>35,'plenty of leaves')
 assert.ok(r.gap>.0085,'nobody walks through another');assert.ok(r.step<.002&&r.turn<.12,'nothing jumps');assert.ok(r.off<1,'inside the case')
 dropActors(tileActors);tileActors=null;Math.random=real
}`)
vm.runInNewContext(program.join('\n'),context)
