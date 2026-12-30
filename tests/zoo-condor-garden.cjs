// The condor habitat's plants stand inside the aviary, clear of rocks, trunks and paths. The condors take turns at the young cypress:
// one at a time, four sprigs a visit, nothing jumps, the litter lies on the ground, and it is only made good while no one looks.
const {program,context}=require('./zoo-scene.cjs')(true),vm=require('node:vm'),seed=+(process.env.ZOO_SEED||2718)
program.push(`{
 let k=${seed};const real=Math.random;Math.random=()=>((k=k*16807%2147483647)/2147483647)
 const clock=habitatClock,camera=lifeCam;lifeCam=null;habitatClock=()=>({month:11,hour:13,second:1,sun:0})
 const G=CONDOR_PLANTS,rocks=[[-58.86,-187.07,1.56,1.3],[-63.96,-190.57,1.92,1.6],[-62.36,-186.07,1.2,1]]
 for(const [kind,list] of Object.entries({cypress:[...G.cypress,G.pull],agave:G.agave,pear:G.pear,barrel:G.barrel}))for(const [x,z,w] of list){const r=kind==='cypress'?w*.36:w,n=nearest(x,z)
  assert.ok(insideBy(x,z,CAL_CONDOR,Math.min(.9,r)),kind+' inside the aviary '+[x,z]);assert.ok(!n?.s||n.d-n.s.width/2>1,'off the path');assert.ok(trunkGap(x,z)>.35,kind+' clear of trunks '+[x,z,trunkGap(x,z)])
  for(const [X,Z,a,b] of rocks)assert.ok(Math.hypot((x-X)/(a+r*.6),(z-Z)/(b+r*.6))>1,kind+' clear of the rocks '+[x,z])}
 dropActors([...ACTORS]);tileActors=[];eagleTrail([[CAL_CONDOR,'cal']],[-60,-172]);parts=[]
 const N=[...ACTORS].filter(a=>a.g.userData.neck),r={step:0,head:0,turn:0,bill:0,visits:0,two:0,low:9,float:0,refills:0,meets:0,fly:0};assert.equal(N.length,2)
 let D=null;const find=o=>N[0].pull;let t=1,P=null,was=null,left=8,met=0;const tip=g=>g.userData.head.localToWorld(new V(0,.012,.255))
 const seenTear=condorTear;condorTear=(p,g,q,dt,T)=>{P=p;p.bird=g;return seenTear(p,g,q,dt,T)}
 for(let n=0;n<60*2400;n++){t+=1/60;if(P)P.bird=null;for(const a of N)a.brain(a,t,1/60)
  const m=Math.max(...N.map(a=>a.g.userData.meet||0,...N.map(a=>a.g.userData.meal||0)));if(m&&!met)r.meets++;met=m
  if(!P)continue;if(P.left>left){r.refills++;assert.ok(!P.by,'never while a condor is there')}left=P.left
  const near=N.filter(a=>Math.hypot(a.g.position.x-P.seat[0],a.g.position.z-P.seat[2])<.6&&a.g.position.y<P.seat[1]+.2);r.two=Math.max(r.two,near.length)
  const g=P.bird;if(g){g.updateMatrixWorld(true);const h=g.userData.head.getWorldPosition(new V()),now={h,p:g.position.clone(),y:g.rotation.y,x:g.userData.head.rotation.x,z:g.userData.head.rotation.z};if(was&&was.g===g){if(was.h.distanceTo(h)>r.head){r.head=was.h.distanceTo(h);r.at=P.k}r.step=Math.max(r.step,was.p.distanceTo(now.p));r.turn=Math.max(r.turn,Math.abs(was.x-now.x),Math.abs(was.z-now.z))}was={g,...now}
   if(P.k>1.3&&P.k<3.2){const v=P.now.s.localToWorld(new V(0,0,.13));r.bill=Math.max(r.bill,v.distanceTo(g.userData.head.localToWorld(new V(0,-.038,.27))))}
   if(P.k>3.6&&P.k<4.8)r.bill=Math.max(r.bill,P.now.s.localToWorld(new V(0,0,.13)).distanceTo(tip(g)))}else was=null
  if(n%20===0)for(const S of P.sprigs)if(S.state===3&&S.flat===1){for(const e of [0,.2]){const v=S.s.localToWorld(new V(0,0,e)),q=v.y-H(v.x,v.z);r.low=Math.min(r.low,q);r.float=Math.max(r.float,q)}}
 }
 r.visits=P.visits;r.torn=P.torn;console.log('seed',${seed},JSON.stringify(r,(k,x)=>typeof x==='number'?+x.toFixed(3):x))
 assert.ok(r.visits>=5&&Math.abs(r.torn-4*r.visits)<=4,'four sprigs a visit');assert.ok(r.two===1,'one at a time');assert.ok(r.meets>=2,'they still meet');assert.ok(r.refills>=2,'made good')
 assert.ok(r.step<.01&&r.head<.045&&r.turn<.16,'nothing jumps');assert.ok(r.bill<.05,'the sprig is in the bill');assert.ok(r.low>-.03&&r.float<.12,'litter on the ground')
 // A visitor looking at the bush never sees it made good.
 P.left=0;P.calm=99;P.by=null;P.wait=1e9;lifeCam=new T.PerspectiveCamera();lifeCam.position.set(-54,89.2,-176);lifeCam.lookAt(...P.seat);lifeCam.updateMatrixWorld(true);for(let n=0;n<300;n++)condorLitter(P,1/60);assert.equal(P.left,0,'not while watched')
 lifeCam.rotateY(Math.PI);lifeCam.updateMatrixWorld(true);condorLitter(P,1/60);assert.equal(P.left,8,'once the visitor looks away')
 condorTear=seenTear;dropActors(tileActors);tileActors=null;lifeCam=camera;habitatClock=clock;Math.random=real
}`)
vm.runInNewContext(program.join('\n'),context)
