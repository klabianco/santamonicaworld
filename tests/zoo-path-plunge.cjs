// Keep the public underwater route, both galleries and the pool volume
// in agreement. Includes animated geometry, not just the rig's origin.
const vm=require('node:vm')
const {program,context}=require('./zoo-scene.cjs')(true)
function audit(){
 const {room,upper}=ZooPlunge
 const path=data.paths[189][3],plaza=data.paths[190][3]
 const [pool,level]=data.water[5]
 let count=0,peak=0,walked=0
 for(let j=1;j<path.length;j++){
   const [x,z]=path[j-1],dx=path[j][0]-x,dz=path[j][1]-z
   const len=Math.hypot(dx,dz),steps=Math.ceil(len/.14)
   for(const offset of [-.72,0,.72]){
     let last
     for(let i=0;i<=steps;i++){
       const u=x+dx*i/steps+dz*offset/len,v=z+dz*i/steps-dx*offset/len
       const h=H(u,v),q=trailSurface(u,v,h)
       assert.ok(q&&Math.hypot(q.x-u,q.z-v,q.h-h)<.03,'Pinched ramp at '+[u,v])
       if(i)peak=Math.max(peak,Math.abs(q.h-last)*steps/len)
       last=q.h
       count++
     }
   }
 }
 assert.ok(peak<.1,'Unexpected ramp grade '+peak)
 // Aim an eye-height ray at the visitor side of the pane. The glass is
 // an opaque barrier to the reach test. It must still stop a person.
 for(const [f,s,t] of [[room,6.42,1.85],[room,10.2,1.76],[room,14,1.63],
     [upper,1.91,2.14],[upper,5.31,2.14]]){
   const [x,z]=f.xy(s,t),h=H(x,z),eye=h+1.65
   const [u,v]=f.xy(s,.21)
   assert.ok(EarthSight.clear({x,y:eye,z},{x:u,y:eye,z:v},trailSolids,H),'Blocked view at '+s)
   assert.ok((f===room?eye<level-.35:eye>level+.24),'Wrong view of waterline')
   let d=t
   for(let i=0;i<40;i++){
     const hit=trailSurface(...f.xy(s,d-.08),h)
     d=f.local(hit.x,hit.z)[1]
     assert.ok(d>(f===room?.76:.30),'Walked past guard or glass at '+[s,d])
   }
   assert.equal(ZooPlunge.location(x,z,nearest(x,z).s.id),data.stops[6][0])
 }
 const line=[...path,...plaza.slice(1,4),[-354.6,333.65],[-352.8,333.35],[-350.45,333.25],
   upper.xy(5.31,2.15),upper.xy(1.91,2.18),[-349.56,326.67],[-351,325.52],
   [-352.79,323.15],[-355.83,319.68],[-358.24,319.13],plaza[6]]
 for(const reverse of [false,true])for(const brisk of [false,true]){
   const [first,...through]=reverse?line.slice().reverse():line
   const dt=brisk?1/60:1/30
   Object.assign(walker,{x:first[0],y:first[1],gh:H(...first),vx:0,vy:0})
   for(const [u,v] of through)for(let i=0;;i++){
     const dx=u-walker.x,dz=v-walker.y,d=Math.hypot(dx,dz)
     if(d<.085)break
     assert.ok(i<650,'Blocked heading to '+[u,v]+' at '+[walker.x,walker.y])
     const h=walker.gh
     EarthMotion.onFoot(walker,dx/d,dz/d,EarthMotion.footSpeed(brisk),dt)
     walked+=EarthMotion.step(walker,dt,trailSurface,Math.hypot(walker.vx,walker.vy)*dt,.5)
     assert.ok(Math.abs(h-walker.gh)<.033,'Bad gallery step at '+[walker.x,walker.y])
   }
 }
 console.log('Polar Bear Plunge',walked.toFixed(1),'m walked,',count,'ramp probes, peak',(peak*100).toFixed(2)+'%')
 // Exercise the actual swim controller, including normal gliding,
 // turning, dives and voluntary approaches to visitors in both rooms.
 // The shore bear digs a bed, naps in it and leaves without sliding. It stays out of the pool.
 {
   const w=[...ACTORS].find(a=>a.g.userData.species==='polar bear'&&!a.g.userData.ring);assert.ok(w,'no shore bear')
   const real=Math.random;let k=99;Math.random=()=>((k=k*16807%2147483647)/2147483647)
   const p=w.g.position,u=w.g.userData,last=p.clone(),[pool]=data.water[5];let digs=0,was=false,napped=0,step=0,slides=0,ran=0,fast=0,off=0,prior=null;const v9=new T.Vector3(),belly=u.body.children.find(m=>m.isMesh)
   // Start it at the far end, with the pool between it and its beds.
   p.set(-333,H(-333,346),346);last.copy(p)
   let px=p.x,pz=p.z
   for(let i=0;i<60*1200;i++){
     w.brain(w,i/60,1/60);const d=!!(u.dirt&&u.dirt.visible);if(d&&!was)digs++;was=d
     step=Math.max(step,Math.hypot(p.x-last.x,p.z-last.z));last.copy(p);assert.ok(Number.isFinite(p.lengthSq())&&!inside(p.x,p.z,pool),'bear in the pool')
     // It slides on its belly, in contact with the ground, and downhill only.
     if(u.slide==='slide'){if(prior!=='slide'){slides++;ran=p.y}fast=Math.max(fast,Math.hypot(p.x-px,p.z-pz)*60)
       if(i%15===0&&prior==='slide'){let lo=9;w.g.updateWorldMatrix(true,true);const P=belly.geometry.attributes.position;for(let j=0;j<P.count;j++){v9.fromBufferAttribute(P,j).applyMatrix4(belly.matrixWorld);lo=Math.min(lo,v9.y-H(v9.x,v9.z))}off=Math.max(off,Math.abs(lo))}}
     if(prior==='slide'&&u.slide==='rest')assert.ok(ran-p.y>1.2,'slide goes downhill')
     prior=u.slide;px=p.x;pz=p.z
     if(u.bl>.98&&POLAR_BEDS.some(([x,z])=>Math.hypot(p.x-x,p.z-z)<.6))napped+=1/60
   }
   Math.random=real;console.log('Shore bear beds',digs,'naps in them s',napped|0,'largest step',step.toFixed(3),'slides',slides,'top speed',fast.toFixed(2),'belly off the ground',off.toFixed(3))
   assert.ok(slides>=2&&fast>1.8&&off<.06,'polar bear slide')
   assert.ok(digs>=2&&napped>150&&step<.05,'polar bear bed')
   const kept=polarBeds,[tile]=AREA_HOOKS.filter(([x,z])=>x===-337&&z===339),n=scene.children.length,before=new Set(ACTORS);tile[2]()
   assert.ok(polarBeds===kept&&!kept.some(b=>scene.children.filter(c=>c===b.pit).length!==1)&&scene.children.length<=n+1,'beds duplicated on return')
   for(const a of [...ACTORS])if(!before.has(a)){scene.remove(a.g);ACTORS.delete(a)}
 }
 const g=actor(()=>polarSwimmer(-342,334,.4),()=>null).g,v=new T.Vector3()
 let seq=2718
 Math.random=()=>(seq=seq*16807%2147483647)/2147483647
 const tick=swimmer(g,pool,level,{peek:true,clear:ZooPlunge.swimClear,aim:ZooPlunge.swimAim,dive:ZooPlunge.swimDepth})
 const state={seed:.3}
 lifeCam=cam
 let frames=0,checks=0,dives=0,peeks=0,meters=0,low=Infinity,high=-Infinity,minGap=Infinity
 for(let i=0;i<30*300;i++){
   const {x,z}=g.position
   cam.position.set(...(i<4500?room.at(10,1.79,68.96):upper.at(2.5,1.67,69.81)))
   tick(state,i/30,1/30)
   meters+=Math.hypot(x-g.position.x,z-g.position.z)
   if(i%9)continue
   frames++
   if(g.position.y<level-1.3)dives++
   if(g.userData.peeking)peeks++
   low=Math.min(low,g.position.z)
   high=Math.max(high,g.position.z)
   assert.ok(ZooPlunge.swimClear(g.position.x,g.position.z,pool))
   g.updateMatrixWorld(true)
   g.traverseVisible(o=>{
     if(!o.isMesh||o===g.userData.ring)return
     const pos=o.geometry.getAttribute('position')
     for(let j=0;j<pos.count;j+=3){
       v.fromBufferAttribute(pos,j).applyMatrix4(o.matrixWorld)
       // All sampled points must be closer to the origin than the
       // minimum edge clearance, even while the bear is turning.
       assert.ok((v.x-g.position.x)**2+(v.z-g.position.z)**2<1.93**2,'Through the wall')
       minGap=Math.min(minGap,v.y-H(v.x,v.z))
       checks++
     }
   })
 }
 assert.ok(minGap>0,'Swimmer in bed '+minGap)
 assert.ok(dives&&peeks&&meters>110&&low<333&&high>344,'Did not exercise both ends and dive '+[dives,peeks,meters,low,high])
 console.log(frames,'swim poses,',checks,'vertex checks,',meters.toFixed(1),'m swum, minimum sampled floor gap',minGap.toFixed(3),'m')
}
program.push('('+audit.toString()+')()')
vm.runInNewContext(program.join('\n;\n'),context)
