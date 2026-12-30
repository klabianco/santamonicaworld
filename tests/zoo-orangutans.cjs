// The orangutans of Orangutan Trail: Karen's stick goes into the mound's holes and to her lips, Labu follows her between
// mounds, Indah and Kaja keep hold of the poles and rope, and nothing jumps, sinks or collides.
const {program,context}=require('./zoo-scene.cjs')(true),vm=require('node:vm'),seed=+(process.env.ZOO_SEED||2718)
program.push(`{
 let k=${seed};const real=Math.random;Math.random=()=>((k=k*16807%2147483647)/2147483647)
 dropActors([...ACTORS]);tileActors=[];orangYard();parts=[];orangGroup()
 const clock=habitatClock;let hour=11;habitatClock=()=>({month:4,hour,second:1})
 const all=[...ACTORS],by=n=>all.find(a=>a.g.userData.name===n).g,K=by('Karen'),L=by('Labu'),I=by('Indah'),J=by('Kaja'),A=by('Aisha');assert.equal(all.length,5)
 const v=new V(),w=new V(),hand=(g,i,y=-.41)=>g.userData.limbs[i].fore.localToWorld(new V(0,i<2?y:-.255,0))
 const joints=all.flatMap(a=>{const u=a.g.userData;return [u.body,u.head,...u.limbs.flatMap(l=>[l.up,l.fore])]}),jq=joints.map(j=>j.quaternion.clone())
 const was=all.map(a=>[a.g.position.clone(),a.g.rotation.y]),r={step:0,turn:0,joint:0,near:9,trips:0,follow:0,licks:0,dips:0,lip:0,hole:-9,grip:0,slide:0,sink:0,pole:0,rope:0,feet:0,climbs:0,mound:9,stick:0,out:0}
 let m=0,eatWas=0,innWas=0,upWas=false,t=1,labAt=0,labWas=0;const stand=new Map(),stickWas=new V(),stickNow=new V()
 const frame=(n,check)=>{t+=1/60;for(const a of all)a.brain(a,t,1/60);for(const a of all)a.g.updateMatrixWorld(true)
  all.forEach((a,i)=>{const p=a.g.position,[q,y]=was[i];if(n>60){r.step=Math.max(r.step,p.distanceTo(q));r.turn=Math.max(r.turn,Math.abs(wrapA(a.g.rotation.y-y)))}q.copy(p);was[i][1]=a.g.rotation.y;if(!insideBy(p.x,p.z,ORANG_YARD,.8))r.out++})
  joints.forEach((j,i)=>{const d=j.quaternion.angleTo(jq[i]);if(n>60&&d>r.joint){r.joint=d;r.who=all[i/10|0].g.userData.name+' '+i%10+' at '+t.toFixed(2)}jq[i].copy(j.quaternion)})
  r.near=Math.min(r.near,Math.hypot(K.position.x-L.position.x,K.position.z-L.position.z),Math.hypot(K.position.x-A.position.x,K.position.z-A.position.z),[L,A].every(g=>Math.hypot(g.position.x-ORANG_HAMMOCK.x,g.position.z-ORANG_HAMMOCK.z)<1.9)?9:Math.hypot(L.position.x-A.position.x,L.position.z-A.position.z))
  for(const g of [K,L])for(const [x,z] of ORANG_MOUNDS){const d=Math.hypot(g.position.x-x,g.position.z-z);if(d<r.mound){r.mound=d;r.md=[g.userData.name,g.position.x,g.position.z,t]}}
  const u=K.userData;stickNow.set(0,.28,0).applyMatrix4(u.stick.matrixWorld);if(n>60)r.stick=Math.max(r.stick,stickNow.distanceTo(stickWas));stickWas.copy(stickNow)
  if(!check)return
  const moving=u.pose.y>.3,tip=v.set(-.012,.56,-.006).applyMatrix4(u.stick.matrixWorld)
  if(!moving&&u.eat>.97&&!u.busy){u.head.localToWorld(w.set(0,.006,.165));r.lip=Math.max(r.lip,w.distanceTo(tip));w.set(0,.2,0).applyMatrix4(u.stick.matrixWorld);r.grip=Math.max(r.grip,hand(K,1).distanceTo(w.set(...u.grip).applyMatrix4(K.matrixWorld)))}
  if(!moving&&u.inn>.98){const [x,z]=ORANG_MOUNDS.reduce((a,b)=>Math.abs(a[0]-K.position.x)<Math.abs(b[0]-K.position.x)?a:b),h=tip.y-H(x,z),d=Math.hypot(tip.x-x,tip.z-z)-orangMound(h);if(d>r.hole){r.hole=d;r.hy=h}}
  if(u.eat>.9&&eatWas<=.9)r.licks++;eatWas=u.eat;if(u.inn>.9&&innWas<=.9)r.dips++;innWas=u.inn
  const side=K.position.x>37.2?1:0;if(!moving&&side!==m){m=side;r.trips++}
  const ls=L.position.x>36.4?1:0;if(L.userData.pose.y<.2&&ls!==labWas){labWas=ls;r.follow++}
  // Feet and fists on the ground stay put while they bear weight.
  for(const g of [K,L])if(g.userData.pose.y>.362)for(let i=0;i<4;i++){const q=hand(g,i),lift=q.y-H(q.x,q.z),key=g.userData.name+i;r.sink=Math.max(r.sink,-lift);if(lift<(i<2?.0352:.0302)*g.scale.x){const s=stand.get(key);if(s){r.slide=Math.max(r.slide,Math.hypot(q.x-s.x,q.z-s.z))}stand.set(key,q.clone())}else stand.delete(key)}else for(let i=0;i<4;i++)stand.delete(g.userData.name+i)
  for(const e of [0,1]){const q=hand(I,e),X=orangPole(q.y-H(ORANG_ROPE.x,ORANG_ROPE.z));r.pole=Math.max(r.pole,Math.abs(Math.abs(q.x-ORANG_ROPE.x)-X))}
  {const c=J.userData.climbing,q=hand(J,1),d=Math.hypot(q.y-orangRope(q.x),q.z-ORANG_ROPE.z);r.rope=Math.max(r.rope,d);if(c>.999)for(const i of [0,2,3]){const q=hand(J,i);r.feet=Math.max(r.feet,Math.abs(q.y-orangRope(q.x)))}
   const up=J.userData.along>3.5;if(up&&!upWas)r.climbs++;upWas=up}
 }
 for(let n=0;n<60*60*12;n++)frame(n,true)
 for(const a of all)a.g.traverse(o=>assert.ok(Number.isFinite(o.position.x+o.quaternion.w+o.scale.z)))
 // After dark the stick stays out of the holes and nobody travels.
 hour=21;for(let n=0;n<60*60*2;n++)frame(n+99,false);const still=all.map(a=>a.g.position.clone());const d0=r.dips;for(let n=0;n<60*60*2;n++)frame(n+99,false)
 r.night=Math.max(...all.filter(a=>a.g!==J).map((a,i)=>a.g.position.distanceTo(still[all.indexOf(a)])))
 hour=11;const T0=r.trips;for(let n=0;n<60*60*6;n++)frame(n+99,true);r.after=r.trips-T0
 console.log('seed',${seed},JSON.stringify(r,(k,x)=>typeof x==='number'?+x.toFixed(3):x))
 assert.ok(r.trips>=4&&r.follow>=r.trips-2,'they move from mound to mound');assert.ok(r.after>=2,'and again the next day');assert.ok(r.licks>40&&r.dips>40,'she fishes all the while')
 assert.ok(r.lip<.05,'the tip is at her lips '+r.lip);assert.ok(r.hole<0,'the tip is inside the mound '+r.hole);assert.ok(r.grip<.03,'her hand is on the stick '+r.grip)
 assert.ok(r.near>1.2&&r.mound>.75,'clear of each other and the mounds');assert.equal(r.out,0);assert.ok(r.climbs>=6,'Kaja climbs')
 assert.ok(r.pole<.05&&r.rope<.05&&r.feet<.06,'they hold on');assert.ok(r.slide<.035&&r.sink<.04,'fists and feet stay put')
 assert.ok(r.step<.03&&r.turn<.06&&r.joint<.25&&r.stick<.06,'nothing jumps');assert.ok(r.night<.05,'quiet at night')
 const props=tileActors;dropActors(props);tileActors=null;habitatClock=clock;Math.random=real
}`)
vm.runInNewContext(program.join('\n'),context)
