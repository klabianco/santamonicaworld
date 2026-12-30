// Pink fetches a pink feather and Yellow tucks it into their nest. She flies clear of the branches, the net and the other birds,
// the feather goes from the lawn to her bill, to his, to the nest without leaping, and nothing jumps.
const {program,context}=require('./zoo-scene.cjs')(true),vm=require('node:vm'),seed=+(process.env.ZOO_SEED||2718)
program.push(`{
 let k=${seed};const real=Math.random;Math.random=()=>((k=k*16807%2147483647)/2147483647)
 dropActors([...ACTORS]);tileActors=[];const line=L,twigs=[];L=(p,c,a,b,w,...r)=>{if(p===scene&&w>.03&&w<.14&&['#b9ae9e','#cfc6b8'].includes(c))twigs.push([new V(...a),new V(...b),w]);return line(p,c,a,b,w,...r)};africanMarsh();L=line;parts=[]
 const all=[...ACTORS].filter(a=>a.brain),nests=all.map(a=>a.g).filter(g=>g.userData.pair),home=nests.find(g=>g.userData.errand),E=home.userData.errand,[him,her]=home.userData.pair,others=all.map(a=>a.g).filter(g=>!g.userData.pair)
 const v=new V(),q=new V(),seg=(p,a,b)=>{const d=new V().subVectors(b,a),t=Math.max(0,Math.min(1,new V().subVectors(p,a).dot(d)/d.lengthSq()));return a.clone().addScaledVector(d,t).distanceTo(p)}
 const J=b=>[b.userData.body,b.userData.neck,b.userData.up,b.userData.head,...b.userData.legs],last=[him,her].map(b=>J(b).map(o=>o.quaternion.clone())),lp=new V(),lf=E.all.map(f=>f.position.clone())
 const r={trips:0,step:0,joint:0,turn:0,twig:9,net:9,bird:9,high:0,feather:0,ground:9,pick:0,swap:0,nest:0,fast:0,time:0,heads:9};let t=1,ly=0,was=null
 const bill=u=>{u.head.updateWorldMatrix(true,false);return u.head.localToWorld(new V(0,0,.12))}
 home.updateMatrixWorld(true);her.getWorldPosition(lp)
 for(let n=0;n<60*60*14;n++){t+=1/60;for(const a of all)a.brain(a,t,1/60)
  const s=E.stage;home.updateMatrixWorld(true);her.getWorldPosition(v);if(s){r.time+=1/60;r.step=Math.max(r.step,v.distanceTo(lp));r.turn=Math.max(r.turn,Math.abs(wrapA(her.rotation.y-ly)))}
  if(s==='fly'||s==='fly2')r.fast=Math.max(r.fast,v.distanceTo(lp)*60)
  lp.copy(v);ly=her.rotation.y
  ;[him,her].forEach((b,i)=>J(b).forEach((o,m)=>{const d=o.quaternion.angleTo(last[i][m]);if(s&&d>r.joint){r.joint=d;r.who=i+' '+m+' '+s+E.k.toFixed(2)}last[i][m].copy(o.quaternion)}))
  E.all.forEach((f,i)=>{r.feather=Math.max(r.feather,f.position.distanceTo(lf[i]));lf[i].copy(f.position)})
  if(s==='fly'||s==='fly2'){const c=v.clone().add(new V(0,.2,0));r.high=Math.max(r.high,v.y-home.position.y);r.net=Math.min(r.net,...MARSH_YARD.slice(1).map((p,i)=>{const a=MARSH_YARD[i],dx=p[0]-a[0],dz=p[1]-a[1],k=Math.max(0,Math.min(1,((v.x-a[0])*dx+(v.z-a[1])*dz)/(dx*dx+dz*dz)));return Math.hypot(a[0]+dx*k-v.x,a[1]+dz*k-v.z)}))
   for(const [a,b,w] of twigs){const d=seg(c,a,b)-w;if(d<r.twig){r.twig=d;r.at=s+E.k.toFixed(2)}}for(const o of others){const d=c.distanceTo(o.getWorldPosition(q).setY(q.y+.25));r.bird=Math.min(r.bird,d)}
   const f=s==='fly'?E.out:E.back;if(f.s>.6&&f.len-f.s>.8)r.ground=Math.min(r.ground,v.y-H(v.x,v.z))}
  if(s==='lift'&&was==='pick'){r.pick=Math.max(r.pick,bill(her.userData).distanceTo(E.f.position))}
  if(s==='swap'&&was==='give'){r.swap=Math.max(r.swap,bill(her.userData).distanceTo(bill(him.userData)))}
  if(s==='swap')r.heads=Math.min(r.heads,him.userData.head.getWorldPosition(new V()).distanceTo(her.userData.head.getWorldPosition(new V())))
  if(s==='tuck'&&E.k>1.7&&E.k<1.72)r.nest=Math.max(r.nest,bill(him.userData).distanceTo(E.f.position))
  if(!s&&was){r.trips++;r.end=Math.max(r.end||0,home.worldToLocal(E.all[r.trips-1].position.clone()).setY(0).length());r.back=Math.max(r.back||0,her.position.distanceTo(new V(.235,.07,-.05)))}
  was=s}
 console.log('seed',${seed},'twigs',twigs.length,JSON.stringify(r,(k,x)=>typeof x==='number'?+x.toFixed(3):x))
 assert.ok(r.trips>=4&&r.time/r.trips<50,'she goes again and again');assert.ok(r.fast>3&&r.high>1.5&&r.ground>.2,'a real flight');assert.ok(r.twig>.1&&r.net>.8&&r.bird>.9,'clear of branches, net and birds')
 assert.ok(r.pick<.07&&r.swap<.09&&r.nest<.06&&r.heads>.08,'bill to feather, bill to bill');assert.ok(r.end<.36&&r.back<.02,'in the nest, and she is back')
 assert.ok(r.step<.075&&r.turn<.09&&r.joint<.2&&r.feather<.12,'nothing jumps')
 dropActors(tileActors);tileActors=null;Math.random=real
}`)
vm.runInNewContext(program.join('\n'),context)
