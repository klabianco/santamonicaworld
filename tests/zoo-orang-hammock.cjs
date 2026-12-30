// Labu and Aisha share the hammock: he climbs in, she comes over by herself and lies down beside him, then leaves first. They lie
// on the canvas without going through it or each other, and nothing jumps.
const {program,context}=require('./zoo-scene.cjs')(true),vm=require('node:vm'),seed=+(process.env.ZOO_SEED||2718)
program.push(`{
 let k=${seed};const real=Math.random;Math.random=()=>((k=k*16807%2147483647)/2147483647)
 dropActors([...ACTORS]);tileActors=[];orangYard();parts=[]
 const make=orangHammock;let ham=null;orangHammock=()=>ham=make();orangGroup();orangHammock=make
 const clock=habitatClock;let hour=11;habitatClock=()=>({month:4,hour,second:1})
 const all=[...ACTORS].filter(a=>a.brain),by=n=>all.find(a=>a.g.userData.name===n).g,L=by('Labu'),A=by('Aisha'),K=by('Karen'),J=[L,A].map(g=>[g.userData.body,g.userData.head,...g.userData.limbs.flatMap(l=>[l.up,l.fore])]),q=J.map(l=>l.map(j=>j.quaternion.clone())),pos=[L,A].map(g=>g.position.clone()),yaw=[L.rotation.y,A.rotation.y]
 const T=ORANG_HAMMOCK,v=new V(),up=g=>Math.abs(g.position.x-T.x)<.7&&g.position.z<T.z+.3
 const r={him:0,both:0,shared:0,secs:0,first:0,step:0,turn:0,joint:0,hip:9,foot:9,apart:9,shoulders:9,grip:0,near:9,swing:0,karen:9};let t=1,inL=false,inA=false
 // How far a point is above the canvas.
 const above=(p,load,sw)=>{let u=(p.x-T.x)/T.wide,w=(p.z-T.z)/T.deep;for(let i=0;i<4;i++){const c=hammockAt(u,w,load,sw);u+=(p.x-c[0])/T.wide;w+=(p.z-c[2])/T.deep}return Math.abs(u)>1||Math.abs(w)>1?9:p.y-hammockAt(u,w,load,sw)[1]}
 const duoK=g=>[g.position.y-H(T.x,T.z),g.position.z-T.z,v.y-H(T.x,T.z),v.z-T.z].map(x=>x.toFixed(2)).join();const step=n=>{t+=1/60;for(const a of all)a.brain(a,t,1/60)
  ;[L,A].forEach((g,i)=>{if(n>60){const d=g.position.distanceTo(pos[i]);if(d>r.step){r.step=d;r.where=g.userData.name+t.toFixed(1)}r.turn=Math.max(r.turn,Math.abs(wrapA(g.rotation.y-yaw[i])));J[i].forEach((j,m)=>{const d=j.quaternion.angleTo(q[i][m]);if(d>r.joint){r.joint=d;r.who=g.userData.name+m+' '+t.toFixed(2)}})}pos[i].copy(g.position);yaw[i]=g.rotation.y;J[i].forEach((j,m)=>q[i][m].copy(j.quaternion))})}
 for(let n=0;n<60*60*30;n++){step(n);r.swing=Math.max(r.swing,Math.abs(ham.swing))
  const a=up(L),b=up(A);if(a&&!inL)r.him++;if(b&&!inA)r.both++;if(!a&&inL&&inA)r.first++;inL=a;inA=b;if(a&&b)r.secs+=1/60
  r.near=Math.min(r.near,Math.hypot(L.position.x-A.position.x,L.position.z-A.position.z));if(n%6)continue
  r.karen=Math.min(r.karen,...[L,A].map(g=>Math.hypot(g.position.x-K.position.x,g.position.z-K.position.z)))
  for(const g of [L,A]){if(!up(g))continue;const u=g.userData,s=g.scale.x;g.updateMatrixWorld(true);u.body.localToWorld(v.set(0,.02,0));r.hip=Math.min(r.hip,above(v,ham.load,ham.swing)-.16*s)
   for(const i of [2,3]){u.limbs[i].fore.localToWorld(v.set(0,-.25,0));const d=above(v,ham.load,ham.swing);if(d<r.foot){r.foot=d;r.fw=g.userData.name+i+' '+t.toFixed(2)+' '+(duoK(g)||'')}}}
  if(a&&b&&ham.load>.98){const s=[L,A].map((g,i)=>g.userData.body.localToWorld(new V((i?1:-1)*.225,.35,0)));r.shoulders=Math.min(r.shoulders,s[0].x-s[1].x)}}
 // At dusk they climb out and go home.
 hour=11;for(let n=0;n<60*60*12&&!(up(L)&&up(A));n++)step(n+99);hour=21;for(let n=0;n<60*100;n++)step(n+99);r.night=up(L)||up(A)||ham.load>.05
 console.log('seed',${seed},JSON.stringify(r,(k,x)=>typeof x==='number'?+x.toFixed(3):x))
 assert.ok(r.him>=3&&r.both>=3&&r.secs>180,'they share it now and then');assert.equal(r.first,0,'she leaves first');assert.ok(r.hip>-.06&&r.foot>-.03,'on the canvas, not through it')
 assert.ok(r.shoulders>-.02&&r.near>.6&&r.karen>1.2,'side by side, clear of each other');assert.ok(r.step<.05&&r.turn<.06&&r.joint<.25,'nothing jumps');assert.ok(r.swing>.02&&r.swing<.25,'it swings a little');assert.ok(!r.night,'empty at night')
 dropActors(tileActors);tileActors=null;habitatClock=clock;Math.random=real
}`)
vm.runInNewContext(program.join('\n'),context)
