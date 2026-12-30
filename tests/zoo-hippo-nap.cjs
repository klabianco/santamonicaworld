// Amahle rests her chin on her mother's rump: she comes alongside, head to tail, lays her chin down on the skin and keeps
// it there as they bob, then lifts it and backs away. No jumps, no swimming through each other, and Lupe keeps clear.
const {program,context}=require('./zoo-scene.cjs')(true),vm=require('node:vm')
const seed=+(process.env.ZOO_SEED||2718)
program.push(`{
 let k=${seed};const real=Math.random;Math.random=()=>((k=k*16807%2147483647)/2147483647)
 dropActors([...ACTORS]);tileActors=[];if(typeof hippoPoolDepth==='function'&&!hippoPoolDepth.done)try{hippoPoolDepth()}catch(e){}
 AREA_HOOKS.find(h=>h[0]===-102&&h[1]===400)[2]();parts=[]
 const [pool,lvl]=data.water[2],all=[...ACTORS],hs=all.filter(a=>a.g.userData.species==='hippopotamus'),[F,O,A]=hs.map(a=>a.g),keep=all.find(a=>a.g.userData.arm)
 const last=hs.map(a=>({p:a.g.position.clone(),y:a.g.rotation.y,q:a.g.userData.head.quaternion.clone()})),v=new V()
 const r={naps:0,secs:0,step:0,turn:0,head:0,gap:0,low:9,bodies:9,lupe:9,path:0,foot:9};let on=false,settle=0
 // The two barrels as rows of ovals: the smallest gap between any two points of them, seen from above.
 const line=(g,n)=>{const out=[];for(const [z,o,w] of HIPPO_BARREL)for(const e of [-1,1])out.push(g.localToWorld(new V(e*w,0,z)));return out}
 for(let i=0;i<60*60*30;i++){const t=i/60;for(const a of [...hs,keep])a.brain(a,t,1/60)
  hs.forEach((a,j)=>{const g=a.g,l=last[j],h=g.userData.head;const s=g.position.distanceTo(l.p);if(s>r.step){r.step=s;r.at=j+' '+t.toFixed(1)}r.turn=Math.max(r.turn,Math.abs(wrapA(g.rotation.y-l.y)));const q=h.quaternion.angleTo(l.q);if(q>r.head){r.head=q;r.who=j+' '+t.toFixed(1)}l.p.copy(g.position);l.y=g.rotation.y;l.q.copy(h.quaternion);assert.ok(Number.isFinite(g.position.y+h.rotation.x)&&inside(g.position.x,g.position.z,pool))})
  const u=A.userData;if(u.gap==null||u.gap>.03){settle=0;if(on&&u.gap==null)on=false}else{settle++;if(settle>30){if(!on){on=true;r.naps++;const n=nearest(F.position.x,F.position.z);r.path=Math.max(r.path,n.d)}r.secs+=1/60}}
  if(on&&settle>30){r.gap=Math.max(r.gap,Math.abs(u.gap));A.updateMatrixWorld(true);F.updateMatrixWorld(true);u.head.localToWorld(v.set(.31,.36,.47));r.low=Math.min(r.low,v.y-lvl)
   r.lupe=Math.min(r.lupe,O.position.distanceTo(A.position),O.position.distanceTo(F.position))
   if(i%60===0){for(const p of line(A)){F.worldToLocal(p);if(Math.abs(p.z)<1.5){let w=0;for(let e=1;e<HIPPO_BARREL.length;e++){const a=HIPPO_BARREL[e-1],b=HIPPO_BARREL[e];if(p.z>=a[0]&&p.z<=b[0])w=a[2]+(b[2]-a[2])*(p.z-a[0])/(b[0]-a[0])}r.bodies=Math.min(r.bodies,Math.abs(p.x)-w)}}
    for(const g of [A,F])for(const l of g.userData.legs){l.localToWorld(v.set(0,-.59,0));r.foot=Math.min(r.foot,v.y-H(v.x,v.z))}}}}
 console.log('seed',${seed},JSON.stringify(r,(k,x)=>typeof x==='number'?+x.toFixed(3):x))
 assert.ok(r.naps>=2&&r.secs>120,'they rest together');assert.ok(r.gap<.035,'chin on the skin');assert.ok(r.low>.05,'eyes above the water');assert.ok(r.bodies>-.06&&r.lupe>2.2,'side by side');assert.ok(r.step<.045&&r.turn<.012&&r.head<.07&&r.foot>-.002,'nothing jumps')
 dropActors(tileActors);tileActors=null;Math.random=real
}`)
vm.runInNewContext(program.join('\n'),context)
