// Karen lays her stick down, walks to the sway pole, takes hold, kicks off and twirls round it, and goes back to her stick.
// Her fists stay on the pole while it bends, her feet are off the ground while she turns, and nothing jumps.
const {program,context}=require('./zoo-scene.cjs')(true),vm=require('node:vm'),seed=+(process.env.ZOO_SEED||2718)
program.push(`{
 let k=${seed};const real=Math.random;Math.random=()=>((k=k*16807%2147483647)/2147483647)
 dropActors([...ACTORS]);tileActors=[];orangYard();parts=[];orangGroup()
 const clock=habitatClock;let hour=11;habitatClock=()=>({month:4,hour,second:1})
 const all=[...ACTORS],by=n=>all.find(a=>a.g.userData.name===n).g,K=by('Karen'),L=by('Labu'),A=by('Aisha'),u=K.userData,Y=u.twirl,[X,Z]=SWAY_POLES[0]
 const pole=tileActors.map(a=>a.g).find(m=>m.isMesh&&Math.hypot(m.position.x-X,m.position.z-Z)<1e-6),P=pole.geometry.attributes.position,tip=()=>{const n=P.count-1;return new V(P.getX(n),0,P.getZ(n))},grounded=[]
 const J=[u.body,u.head,...u.limbs.flatMap(l=>[l.up,l.fore])],jq=J.map(o=>o.quaternion.clone()),lp=K.position.clone(),stick=new V(),ls=new V(),lt=tip()
 const r={visits:0,turns:0,step:0,joint:0,stick:0,rest:0,grip:0,feet:9,sink:0,slide:0,bend:0,pole:0,near:9,other:9,fast:0,wait:0,mid:0};let t=1,was=null,turn=0,la=0,longest=0,since=0
 const frame=n=>{t+=1/60;for(const a of all)a.brain(a,t,1/60);K.updateMatrixWorld(true);const s=Y.stage
  const step=K.position.distanceTo(lp);J.forEach((o,i)=>{const d=o.quaternion.angleTo(jq[i]);if(n>60&&s&&d>r.joint){r.joint=d;r.who=i+' '+s+Y.k.toFixed(2)}jq[i].copy(o.quaternion)})
  u.stick.getWorldPosition(stick);const tp=tip()
  if(n>60){if(s)r.step=Math.max(r.step,step);if(s)r.stick=Math.max(r.stick,stick.distanceTo(ls));r.pole=Math.max(r.pole,tp.distanceTo(lt))}
  if(['go','rise','spin','back'].includes(s))r.rest=Math.max(r.rest,Math.abs(stick.y-H(stick.x,stick.z)-.03),was===s?stick.distanceTo(ls)*100:0)
  lp.copy(K.position);ls.copy(stick);lt.copy(tp)
  if(s){r.near=Math.min(r.near,Math.hypot(K.position.x-L.position.x,K.position.z-L.position.z),Math.hypot(K.position.x-A.position.x,K.position.z-A.position.z));for(const [x,z] of SWAY_POLES.slice(1))r.other=Math.min(r.other,Math.hypot(K.position.x-x,K.position.z-z))}
  if(s==='spin'){const a=Math.atan2(K.position.x-X,K.position.z-Z);if(was==='spin'){turn+=wrapA(a-la);r.fast=Math.max(r.fast,Math.abs(wrapA(a-la))*60)}la=a;r.bend=Math.max(r.bend,tp.length())
   for(const i of [0,1]){const q=u.limbs[i].fore.localToWorld(new V(0,-.41,0)),y=q.y-pole.position.y;let c=9;for(let j=0;j<P.count;j+=10){const d=Math.abs(P.getY(j)-y);if(d<.1){let x=0,z=0;for(let m=0;m<9;m++){x+=P.getX(j+m)/9;z+=P.getZ(j+m)/9}c=Math.min(c,Math.hypot(X+x-q.x,Z+z-q.z))}}r.grip=Math.max(r.grip,c)}
   u.limbs.slice(2).forEach((l,i)=>{const q=l.fore.localToWorld(new V(0,-.255,0)),y=q.y-H(q.x,q.z);r.sink=Math.max(r.sink,-y);if(Y.k>.2&&Y.k<.8)r.feet=Math.min(r.feet,y);if(Y.k<=0){if(grounded[i])r.slide=Math.max(r.slide,q.distanceTo(grounded[i]));grounded[i]=q.clone()}else grounded[i]=null})}
  if(was==='spin'&&s==='back'){r.visits++;r.turns+=turn/6.283;turn=0}
  if(!s)since+=1/60;else{longest=Math.max(longest,since);since=0}was=s}
 for(let n=0;n<60*60*16;n++)frame(n)
 r.longest=longest;const v=r.visits;hour=21;for(let n=0;n<60*60;n++)frame(n+99);const w=r.visits;for(let n=0;n<60*60*4;n++)frame(n+99);r.night=r.visits-w;r.still=tip().length()
 console.log('seed',${seed},JSON.stringify(r,(k,x)=>typeof x==='number'?+x.toFixed(3):x))
 assert.ok(v>=3&&Math.abs(r.turns/r.visits-2.5)<=.51,'she comes back to it');assert.ok(r.longest<420,'and not too rarely');assert.equal(r.night,0,'not after dark')
 assert.ok(r.grip<.05,'fists on the pole');assert.ok(r.feet>.08&&r.sink<.02&&r.slide<.01,'feet up while she turns, planted before');assert.ok(r.bend>.25&&r.bend<.9&&r.still<.01,'the pole bends and comes to rest')
 assert.ok(r.near>1&&r.other>1,'clear of the others and their poles');assert.ok(r.fast<3.6&&r.step<.04&&r.joint<.25&&r.stick<.07&&r.pole<.09,'nothing jumps');assert.ok(r.rest<.06,'the stick lies still')
 const props=tileActors.map(a=>a.g);dropActors(tileActors);assert.ok(props.every(o=>!o.parent),'cleaned up');tileActors=null;habitatClock=clock;Math.random=real
}`)
vm.runInNewContext(program.join('\n'),context)
