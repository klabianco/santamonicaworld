// The adult elephant scratches with a stick: it finds the stick on its own walks, holds one end in its trunk, rubs the
// other on its own side facing the path, and puts the stick back where it lay. Nothing jumps or goes into the ground.
const {program,context}=require('./zoo-scene.cjs')(true),vm=require('node:vm'),seed=+(process.env.ZOO_SEED||2718)
program.push(`{
 let k=${seed};const real=Math.random;Math.random=()=>((k=k*16807%2147483647)/2147483647)
 const clock=habitatClock;let hour=10;habitatClock=()=>({month:4,hour,second:1})
 dropActors([...ACTORS]);tileActors=[];const waiting=parts.length;AREA_HOOKS.find(h=>h[2].toString().includes('elephantBrowse'))[2]();assert.ok(parts.length>=waiting+90,'other scenery stays out of the stick');parts=[]
 const all=[...ACTORS],A=all.find(a=>a.g.userData.itch),g=A.g,u=g.userData,I=u.itch,stick=I.stick,rest=stick.position.clone(),scale=g.scale.x
 const joints=[u.head,...u.trunk,...u.legs],jq=joints.map(j=>j.quaternion.clone()),p0=g.position.clone(),s0=stick.position.clone(),sq=stick.quaternion.clone();let y0=g.rotation.y
 const r={started:0,done:0,hold:0,skin:0,rubs:0,step:0,turn:0,joint:0,stick:0,spin:0,low:9,back:0,own:9,side:9,first:null,longest:0};let t=1,was=null,dirs=0,ly=null,lv=0,since=0
 for(let n=0;n<60*60*30;n++){t+=1/60;for(const a of n%4&&!I.stage?[A]:all)a.brain(a,t,1/60);const q=I.stage
  if(q&&!was){r.started++;r.first??=+(t/60).toFixed(1);since=t}if(!q&&was){r.done++;r.back=Math.max(r.back,stick.position.distanceTo(rest));r.longest=Math.max(r.longest,t-since)}
  if(q==='lift'&&was==='reach')r.grab=Math.max(r.grab||0,I.slip.length());if(q&&was){const ds=stick.position.distanceTo(s0),da=stick.quaternion.angleTo(sq);if(ds>r.stick){r.stick=ds;r.at=q+I.k.toFixed(2)}r.spin=Math.max(r.spin,da);r.step=Math.max(r.step,g.position.distanceTo(p0));r.turn=Math.max(r.turn,Math.abs(wrapA(g.rotation.y-y0)))
   joints.forEach((j,i)=>{const d=j.quaternion.angleTo(jq[i]);if(d>r.joint){r.joint=d;r.who=i+q+I.k.toFixed(2)}})
   if(!['face','reach','rest'].includes(q)){g.updateMatrixWorld(true);const tip=u.trunk[4].localToWorld(new V(0,-.5,.092));for(const e of [-.625,.625]){const v=new V(0,e,0).applyQuaternion(stick.quaternion).add(stick.position);r.low=Math.min(r.low,v.y-H(v.x,v.z))}
    if(I.k>1.5||q!=='lift')r.hold=Math.max(r.hold,tip.distanceTo(I.tip));for(const s of u.trunk.slice(1)){const v=u.head.worldToLocal(s.getWorldPosition(new V()));r.own=Math.min(r.own,Math.hypot(v.x/.72,v.y/.78,(v.z-.32)/.66))}
    if(q==='rub'&&I.k>2.2&&I.k<9.4){const v=g.worldToLocal(I.far.clone()),e=Math.min(((v.x/1.15)**2+((v.y-2.2)/1.15)**2+(v.z/1.9)**2)**.5,((v.x/.98)**2+((v.y-2.25)/1.03)**2+(v.z-1)**2)**.5);r.skin=Math.max(r.skin,Math.abs(e-1)*scale);r.side=Math.min(r.side,v.x*I.side)
     const d=v.y-ly;if(ly!==null&&d*lv<0)dirs++;ly=v.y;if(d)lv=d}}}
  s0.copy(stick.position);sq.copy(stick.quaternion);p0.copy(g.position);y0=g.rotation.y;joints.forEach((j,i)=>jq[i].copy(j.quaternion));was=q}
 r.rubs=dirs/Math.max(1,r.done);hour=12.6;I.due=0;for(let n=0;n<60*60*2;n++){t+=1/60;A.brain(A,t,1/60)}r.nap=!I.stage
 console.log('seed',${seed},JSON.stringify(r,(k,x)=>typeof x==='number'?+x.toFixed(3):x))
 assert.ok(r.done>=2,'it scratches');assert.ok(r.hold<.03&&r.skin<.08&&r.side>.6&&r.rubs>=6,'the stick rubs its side')
 assert.ok(r.low>-.03&&r.back<.001&&r.own>.85&&r.grab<.12,'off the ground, back in place, trunk clear of the head');assert.ok(r.step<.001&&r.turn<.01&&r.joint<.1&&r.stick<.08&&r.spin<.12,'nothing jumps');assert.ok(r.nap&&r.longest<60,'not during the rest')
 dropActors(tileActors);tileActors=null;habitatClock=clock;Math.random=real
}`)
vm.runInNewContext(program.join('\n'),context)
