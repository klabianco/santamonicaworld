// An otter leaves the pool, rubs its neck along the grass and rolls on its back to dry its fur, and nobody jumps or sinks.
const {program,context}=require('./zoo-scene.cjs')(true),vm=require('node:vm')
const seed=+(process.env.ZOO_SEED||2718)
program.push(`{
 dropActors([...ACTORS]);parts=[];tileActors=null
 let k=${seed};const real=Math.random;Math.random=()=>((k=k*16807%2147483647)/2147483647)
 otterPair({x:-193,z:369.5,r:3.8,y:pond(-193,369.5,3.8,'#4f7f74'),mat:[-192.38,373.69],troop:[]})
 const N=[...ACTORS],last=N.map(a=>a.g.position.clone()),c=new V();let dries=0,on=[0,0],step=0,turn=0,low=9,high=-9,back=0,wr=0,zl=[0,0],spots=[],end=0,clash=9
 for(let i=0;i<60*60*20;i++){N.forEach((a,j)=>a.brain(a,i/60,1/60))
  N.forEach((a,j)=>{const g=a.g,u=g.userData,p=g.position;assert.ok(Number.isFinite(p.lengthSq()+g.rotation.z+u.head.rotation.x));u.body.getWorldPosition(c)
   if(u.dry&&!on[j]){dries++;spots.push([p.x.toFixed(1),p.z.toFixed(1)].join());assert.ok(insideBy(p.x,p.z,SWAMP_YARD,.4))}
   if(!u.dry&&on[j])end++
   if(u.dry||on[j]){step=Math.max(step,p.distanceTo(last[j]));turn=Math.max(turn,Math.abs(g.rotation.z-zl[j]))}
   if(u.dry){const D=u.dry.D;clash=Math.min(clash,Math.hypot(N[0].g.position.x-N[1].g.position.x,N[0].g.position.z-N[1].g.position.z));if(D.wrig>.9){wr++;back=Math.max(back,Math.abs(Math.abs(g.rotation.z)-Math.PI))}
    // The lowest point against the ground right under it.
    if(i%11===0){g.updateMatrixWorld(true);let m=9;g.traverse(o=>{if(!o.isMesh||o===u.ring||o.parent===u.stick)return;const A=o.geometry.attributes.position;for(let v=0;v<A.count;v+=3){c.fromBufferAttribute(A,v).applyMatrix4(o.matrixWorld);m=Math.min(m,c.y-H(c.x,c.z))}});low=Math.min(low,m);high=Math.max(high,m)}}
   on[j]=!!u.dry;zl[j]=g.rotation.z;last[j].copy(p)})}
 console.log('seed',${seed},'dries',dries,'ended',end,'spot',spots[0],'step',step.toFixed(3),'turn',turn.toFixed(3),'low',low.toFixed(3),'high',high.toFixed(3),'off its back',back.toFixed(2),'closest',clash.toFixed(2))
 assert.ok(dries>=4&&dries<=25&&end>=dries-1,'dries');assert.ok(step<.05&&turn<.15,'jump');assert.ok(low>-.045&&high<.035,'floor');assert.ok(back<.36&&wr>100);assert.ok(clash>.7,'crowded')
 Math.random=real
}`)
vm.runInNewContext(program.join('\n'),context)
