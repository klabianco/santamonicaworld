// Watermelon for Funani: she waits by the glass with her mouth wide open and the keeper tosses it in.
const {program,context}=require('./zoo-scene.cjs')(true),vm=require('node:vm')
const seed=+(process.env.ZOO_SEED||2718)
program.push(`{
 let k=${seed};const real=Math.random;Math.random=()=>((k=k*16807%2147483647)/2147483647)
 dropActors([...ACTORS]);tileActors=[];if(typeof hippoPoolDepth==='function'&&!hippoPoolDepth.done)try{hippoPoolDepth()}catch(e){}
 AREA_HOOKS.find(h=>h[0]===-102&&h[1]===400)[2]();parts=[]
 const [pool,lvl]=data.water[2],all=[...ACTORS],H3=all.filter(a=>a.g.userData.species==='hippopotamus'),F=H3[0].g,keep=all.find(a=>a.g.userData.arm);assert.equal(H3.length,3)
 let wedge;keep.g.traverse(o=>{if(o.isGroup&&o.children.length===17)wedge=o});assert.ok(wedge)
 const head=F.userData.head,jaw=head.userData.jaw,v=new V(),w=new V(),q=new V(),last={y:F.position.y,h:head.rotation.x,j:jaw.rotation.x,r:F.rotation.x,p:F.position.clone(),m:null},r={step:0,head:0,jaw:0,pitch:0,fly:0,miss:0,lip:9,foot:9,sight:9,throw:0,near:9}
 let t1=false,caught=0,wide=0,was=false,hid=true,gapes=0,open=false,bed=lvl-2.25
 const run=[H3[0],H3[1],H3[2],keep]
 for(let i=0;i<60*60*22;i++){const t=i/60;for(const a of run)a.brain(a,t,1/60)
  const p=F.position;r.step=Math.max(r.step,p.distanceTo(last.p));last.p.copy(p);r.head=Math.max(r.head,Math.abs(head.rotation.x-last.h));last.h=head.rotation.x;r.jaw=Math.max(r.jaw,Math.abs(jaw.rotation.x-last.j));last.j=jaw.rotation.x;r.pitch=Math.max(r.pitch,Math.abs(F.rotation.x-last.r));last.r=F.rotation.x
  assert.ok(inside(p.x,p.z,pool)&&Number.isFinite(p.y+jaw.rotation.x))
  const vis=wedge.visible&&!keep.hidden
  if(vis){keep.g.updateMatrixWorld(true);wedge.getWorldPosition(v);if(last.m)r.fly=Math.max(r.fly,v.distanceTo(last.m));last.m=(last.m||new V()).copy(v)
    F.updateMatrixWorld(true);jaw.localToWorld(w.set(0,.2,.4));const d=v.distanceTo(w);if(d<.06){if(!was){caught++;was=true;r.throw=Math.max(r.throw,Math.hypot(p.x-keep.g.position.x,p.z-keep.g.position.z));const n=nearest(p.x,p.z);r.sight=Math.min(r.sight,n.d);r.far=Math.max(r.far||0,n.d)}}else if(was)r.miss=Math.max(r.miss,d)}
  else{last.m=null;was=false}
  t1=!keep.hidden
  if(jaw.rotation.x>1.05&&F.rotation.x<-.15){wide++;if(!open){open=true;gapes++}F.updateMatrixWorld(true);jaw.localToWorld(w.set(0,.1,1));r.lip=Math.min(r.lip,w.y-lvl)
    for(const l of F.userData.legs.slice(2)){l.localToWorld(q.set(0,-.59,0));r.foot=Math.min(r.foot,q.y-H(q.x,q.z))}for(const a of H3.slice(1))r.near=Math.min(r.near,a.g.position.distanceTo(p))}else if(jaw.rotation.x<.3)open=false}
 console.log('seed',${seed},'caught',caught,'gapes',gapes,'wide s',(wide/60).toFixed(0),Object.entries(r).map(([a,b])=>a+' '+b.toFixed(3)).join(' '))
 assert.ok(caught>=3&&(caught%3===0||t1),'caught '+caught);assert.ok(r.step<.045&&r.head<.07&&r.jaw<.11&&r.pitch<.02,'jump');assert.ok(r.fly<.35&&r.miss<.2,'melon');assert.ok(r.lip>0,'lip under water');assert.ok(r.foot>0,'foot through the bed')
 dropActors(tileActors);tileActors=null;Math.random=real
}`)
vm.runInNewContext(program.join('\n'),context)
