// The Mang Mountain pit viper opposite the pandas: at rest on its rock or in its cave, crawling between them now and then,
// always on the ground, inside its case and in one piece. The case stands clear of both paths and the bench.
const {program,context}=require('./zoo-scene.cjs')(true),vm=require('node:vm'),seed=+(process.env.ZOO_SEED||2718)
program.push(`{
 let k=${seed};const real=Math.random;Math.random=()=>((k=k*16807%2147483647)/2147483647)
 dropActors([...ACTORS]);tileActors=[];mangViperCase();parts=[]
 const clock=habitatClock;let hour=11;habitatClock=()=>({month:11,hour,second:1})
 const K=MANG_CASE,A=[...ACTORS].find(a=>a.g.userData.crawl),u=A.g.userData,st=u.crawl,P=u.P,c=Math.cos(K.a),s=Math.sin(K.a)
 assert.equal(tileActors.length,1);assert.equal(u.species,'Mang Mountain pit viper')
 const r={path:9,bench:9,step:0,head:0,over:0,under:0,edge:9,len:0,out:0};let t=1
 for(let a=-1;a<=1;a+=.25)for(const v of [-1,1]){const x=K.x+a*K.wide*c+v*K.deep*s,z=K.z-a*K.wide*s+v*K.deep*c,n=nearest(x,z);r.path=Math.min(r.path,n.d-n.s.width/2);for(const b of ZOO_BENCHES)r.bench=Math.min(r.bench,Math.hypot(b[0]-x,b[1]-z))}
 const last=P.map(p=>p.clone()),hq=u.head.quaternion.clone(),h=new V(),frame=n=>{t+=1/60;A.brain(A,t,1/60);if(n>5){P.forEach((p,j)=>{r.step=Math.max(r.step,p.distanceTo(last[j]))});r.head=Math.max(r.head,u.head.quaternion.angleTo(hq))}P.forEach((p,j)=>last[j].copy(p));hq.copy(u.head.quaternion);if(st.to===null)r.out+=st.at?0:1/60
  if(n%60===0){let len=0;P.forEach((p,j)=>{if(j)len+=p.distanceTo(P[j-1]);const o=p.y-mangFloor(p.x,p.z);r.under=Math.max(r.under,-o);if(st.to===null&&st.rear<.01)r.over=Math.max(r.over,o);r.edge=Math.min(r.edge,K.wide-Math.abs(p.x)-MANG_VIPER.r,K.deep-Math.abs(p.z)-MANG_VIPER.r)});r.len=Math.max(r.len,Math.abs(len/MANG_VIPER.len-1))}}
 for(let n=0;n<60*60*20;n++)frame(n);r.moves=st.moves;hour=22;for(let n=0;n<60*60*6;n++)frame(n+9);assert.equal(st.at,1,'in the cave after dark');const m=st.moves;for(let n=0;n<60*60*5;n++)frame(n+9);assert.equal(st.moves,m,'and it stays')
 console.log('seed',${seed},JSON.stringify(r,(k,x)=>typeof x==='number'?+x.toFixed(4):x))
 assert.ok(r.path>.2&&r.bench>.9,'clear of the paths and the bench');assert.ok(r.moves>=4&&r.out>200,'it moves now and then');assert.ok(r.step<.02&&r.head<.3,'nothing jumps')
 assert.ok(r.under<.001&&r.over<.03&&r.edge>0,'on the ground, inside the case');assert.ok(r.len<.12,'in one piece')
 dropActors(tileActors);assert.ok(!A.g.parent,'cleaned up');tileActors=null;habitatClock=clock;Math.random=real
}`)
vm.runInNewContext(program.join('\n'),context)
