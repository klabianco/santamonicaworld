// The meerkats scent-mark small stones: sniff, turn about, back up, rub. Nobody jumps, sinks, walks through a stone or gets stuck.
const {program,context}=require('./zoo-scene.cjs')(true),vm=require('node:vm')
const seed=+(process.env.ZOO_SEED||2718)
program.push(`{
 dropActors([...ACTORS]);parts=[];tileActors=[]
 let k=${seed};const real=Math.random;Math.random=()=>((k=k*16807%2147483647)/2147483647)
 AREA_HOOKS.find(([x,z])=>x===33&&z===-193)[2]()
 const N=[...ACTORS].filter(a=>a.g.userData.species==='meerkat'),last=N.map(a=>a.g.position.clone()),yaw=N.map(a=>a.g.rotation.y)
 const markOf=meerkatMark,seen=new Map(),order=[];let now=null,step=0,rise=0,inside_=0,gapMin=9,gapMax=-9,tail=9,low=9,away=9,markedYaw=0
 meerkatMark=(me,...x)=>{const M=me.mark;markOf(me,...x);now=[me,M];if(!seen.has(M))seen.set(M,[]);const L=seen.get(M);if(L.at(-1)!==M.ph)L.push(M.ph)
  if(M.ph==='rub'&&M.k>.4&&M.k<M.for-.4){const g=me.g,[X,Z,w]=M.s,d=Math.hypot(g.position.x-X,g.position.z-Z)-w;gapMin=Math.min(gapMin,d);gapMax=Math.max(gapMax,d);tail=Math.min(tail,g.userData.tail.rotation.x)
   away=Math.min(away,(Math.sin(g.rotation.y)*(g.position.x-X)+Math.cos(g.rotation.y)*(g.position.z-Z))/(d+w))}}
 const mins=40
 for(let i=0;i<60*60*mins;i++){now=null;for(const a of N)a.brain(a,i/60,1/60)
  N.forEach((a,j)=>{const p=a.g.position;assert.ok(Number.isFinite(p.lengthSq()+a.g.rotation.y));step=Math.max(step,Math.hypot(p.x-last[j].x,p.z-last[j].z));rise=Math.max(rise,Math.abs(p.y-last[j].y));last[j].copy(p)
   if(now)markedYaw=Math.max(markedYaw,now[0].g===a.g?Math.abs(wrapA(a.g.rotation.y-yaw[j])):0);yaw[j]=a.g.rotation.y
   for(const [X,Z,w] of MEERKAT_STONES)inside_=Math.max(inside_,w-Math.hypot(p.x-X,p.z-Z))
   assert.ok(insideBy(p.x,p.z,MEERKAT_YARD,.3),'left the yard')})
  if(now&&i%9===0){const g=now[0].g;g.updateMatrixWorld(true);low=Math.min(low,new THREE.Box3().setFromObject(g,true).min.y-H(g.position.x,g.position.z))}}
 const all=[...seen.values()],full=all.filter(l=>l.join()==='go,face,sniff,turn,back,rub').length,sniffs=all.filter(l=>l.join()==='go,face,sniff').length
 console.log('seed',${seed},'visits',all.length,'marks',full,'sniffs',sniffs,'step',step.toFixed(3),'rise',rise.toFixed(3),'turn',markedYaw.toFixed(3),'in stone',inside_.toFixed(3),'gap',gapMin.toFixed(3),gapMax.toFixed(3),'tail',tail.toFixed(2),'low',low.toFixed(3),'away',away.toFixed(2))
 assert.ok(full>=8&&full<=45,'marks '+full);assert.ok(sniffs>=1);assert.ok(all.length-full-sniffs<=all.length*.25,'cut short')
 assert.ok(step<.06&&rise<.12&&markedYaw<.25,'jump');assert.ok(inside_<.03,'through a stone');assert.ok(gapMin>.06&&gapMax<.095&&away>.95&&tail>1,'rub');assert.ok(low>-.025,'sinks')
 Math.random=real
}`)
vm.runInNewContext(program.join('\n'),context)
