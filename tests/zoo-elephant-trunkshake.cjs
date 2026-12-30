// The trunkshake: the adult walks up to the mother, they stand face to face and wind their trunks round each other. The trunks
// go round without passing through each other or a head, nothing jumps, and it waits for the herd's rest.
const {program,context}=require('./zoo-scene.cjs')(true),vm=require('node:vm'),seed=+(process.env.ZOO_SEED||2718)
program.push(`{
 let k=${seed};const real=Math.random;Math.random=()=>((k=k*16807%2147483647)/2147483647)
 const clock=habitatClock;let hour=10;habitatClock=()=>({month:4,hour,second:1})
 dropActors([...ACTORS]);tileActors=[];AREA_HOOKS.find(h=>h[2].toString().includes('elephantBrowse'))[2]();parts=[]
 const all=[...ACTORS],es=all.filter(a=>a.g.userData.species==='elephant'),grown=es.filter(a=>a.g.scale.x>.6),young=es.find(a=>a.g.scale.x<.6).g,[M,A]=grown.map(a=>a.g),v=new V()
 const J=g=>[g.userData.head,...g.userData.trunk,...g.userData.ears,...g.userData.legs,g.userData.tail],last=grown.map(a=>({p:a.g.position.clone(),y:a.g.rotation.y,j:J(a.g).map(o=>o.quaternion.clone())}))
 const radii=[.315,.245,.207,.171,.135,.106],dz=[.162,.068,-.052,-.144,.092]
 const line=g=>{g.updateMatrixWorld(true);const o=[];g.userData.trunk.forEach((s,i)=>{for(let f=i?.25:0;f<=1;f+=.25)o.push([s.localToWorld(new V(0,-.45*f,dz[i]*f)),(radii[i]+(radii[i+1]-radii[i])*f)*g.scale.x])});return o}
 const r={times:0,gap:9,head:9,wind:0,least:999,step:0,turn:0,joint:0,calf:9,side:0,level:0,far:0,apart:9};let t=1,on=false,since=-9
 const inHead=(p,g)=>{const q=g.userData.head.worldToLocal(v.copy(p[0]));return (Math.hypot(q.x/.72,q.y/.78,(q.z-.32)/.66)-1)*.68*g.scale.x-p[1]}
 const step=()=>{t+=1/60;for(const a of es)a.brain(a,t,1/60)
  const m=M.userData.meet,live=!!m&&m.stage!=='come';if(live)since=t
  grown.forEach((a,i)=>{const g=a.g,l=last[i];if(t-since<2){J(g).forEach((o,n)=>{const d=o.quaternion.angleTo(l.j[n]);if(d>r.joint){r.joint=d;r.who=(i?'adult':'mom')+n+' '+(m?m.stage+m.k.toFixed(2):'after'+(t-since).toFixed(2))}})
     r.step=Math.max(r.step,g.position.distanceTo(l.p));r.turn=Math.max(r.turn,Math.abs(wrapA(g.rotation.y-l.y)))}
   l.p.copy(g.position);l.y=g.rotation.y;J(g).forEach((o,n)=>l.j[n].copy(o.quaternion))});return m}
 let n=0;for(;n<60*60*40;n++){const m=step(),tw=!!m&&m.stage==='twine'
  if(m)r.apart=Math.min(r.apart,Math.hypot(M.position.x-A.position.x,M.position.z-A.position.z))
  if(m&&m.stage!=='come')r.calf=Math.min(r.calf,Math.hypot(young.position.x-A.position.x,young.position.z-A.position.z))
  if(tw&&!on){r.times++;r.level=Math.max(r.level,Math.abs(m.tilt));const f=nearest(M.position.x,M.position.z),s=Math.abs(wrapA(Math.atan2(f.X-M.position.x,f.Z-M.position.z)-M.rotation.y));if(s>.6&&s<2.55)r.side++;r.far=Math.max(r.far,Math.hypot(f.X-M.position.x,f.Z-M.position.z));r.at=(r.at||'')+[M.position.x,M.position.z,M.rotation.y].map(x=>x.toFixed(1))+' '}
  on=tw
  if(tw&&n%4===0){const a=line(M),b=line(A);for(const p of a)for(const q of b){const d=p[0].distanceTo(q[0])-p[1]-q[1];if(d<r.gap){r.gap=d;r.when=m.k.toFixed(2)}}
   for(const p of a)r.head=Math.min(r.head,inHead(p,A));for(const p of b)r.head=Math.min(r.head,inHead(p,M))
   if(m.k>7.2&&m.k<6.8+m.hold){ // How far one goes round the other, seen along the line between them.
     const f=new V().subVectors(b[0][0],a[0][0]).normalize(),x=new V(0,1,0).cross(f).normalize(),y=new V().crossVectors(f,x),D=b[0][0].distanceTo(a[0][0]);let tot=0,was=null
     for(const p of a){const z=v.subVectors(p[0],a[0][0]).dot(f);if(z<.26||z>D-.26)continue;let q=null,e=9;for(const c of b){const d=Math.abs(new V().subVectors(c[0],a[0][0]).dot(f)-z);if(d<e){e=d;q=c}}const w=new V().subVectors(p[0],q[0]),h=Math.atan2(w.dot(y),w.dot(x));if(was!=null)tot+=wrapA(h-was);was=h}
     r.wind=Math.max(r.wind,Math.abs(tot)*57.3);r.least=Math.min(r.least,Math.abs(tot)*57.3)}}}
 // The herd's rest ends one early.
 for(let i=0;i<60*60*15&&!(M.userData.meet&&M.userData.meet.stage==='twine'&&M.userData.meet.k>8);i++)step();hour=12.6;for(let i=0;i<60*20;i++)step();r.nap=!M.userData.meet&&!A.userData.meet
 console.log('seed',${seed},JSON.stringify(r,(k,x)=>typeof x==='number'?+x.toFixed(3):x))
 assert.ok(r.times>=3,'it happens now and then');assert.ok(r.least>200,'wound round each other');assert.ok(r.gap>-.03&&r.head>-.02,'not through each other')
 assert.ok(r.step<.03&&r.turn<.02&&r.joint<.115,'nothing jumps');assert.ok(r.calf>2,'clear of the calf');assert.ok(r.apart>4.3,'they stop face to face');assert.ok(r.side>=r.times*.5,'mostly side on to visitors');assert.ok(r.nap,'not during the rest')
 dropActors(tileActors);tileActors=null;habitatClock=clock;Math.random=real
}`)
vm.runInNewContext(program.join('\n'),context)
