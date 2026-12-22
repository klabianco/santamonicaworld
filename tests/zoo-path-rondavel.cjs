// Exercise the two distinct approaches beside Terrace Lagoon using the
// real collision grid, terrain, shoulder widths and walking controller.
const vm=require('node:vm')
const {program,context}=require('./zoo-scene.cjs')(false,{foliage:true})
function audit(){
 const road=data.paths[21][3],lower=data.paths[152][3],ramp=data.paths[153][3]
 const decks=segments.filter(s=>s.id===153)
 assert.deepEqual(road[7],lower[0])
 assert.deepEqual(road[9],ramp[0])
 assert.ok(decks.length===4&&decks.every(s=>s.deck&&!s.level))
 assert.ok(Math.abs(H(...lower.at(-1))-86.87)<.03)
 assert.ok(Math.abs(decks.at(-1).y1-89.33)<.02)
 assert.ok(ZooPaths.inCourt(147,207,data))
 assert.ok(!ZooPaths.inCourt(140,212,data),'Unsupported shortcut through the court')
 // A clipped hedge can be visible and still have no contact. Cast
 // below eye height through the actual Front Street verge geometry.
 scene.updateMatrixWorld()
 for(const z of [206.18,206.62,207.12]){
   const ray=new T.Raycaster(new V(129.62,88.22,z),new V(1,0,0),0,3.72)
   assert.ok(!ray.intersectObjects(scene.children,true).length,'Hidden ramp entrance at z='+z)
 }
 const onRamp=(s,t,w)=>[s.x+t*s.a+s.b*w/s.l,s.z+t*s.b-s.a*w/s.l]
 let probes=0,walked=0
 for(const s of segments.filter(s=>[41,152,153].includes(s.id))){
   for(let i=0;i<=50;i++)for(const w of [-.78,0,.78]){
     const t=i/50,[x,z]=onRamp(s,t,w)
     const h=s.deck?surfaceY(s,t):H(x,z),p=trailSurface(x,z,h)
     assert.ok(p&&Math.hypot(p.x-x,p.z-z)<.015&&Math.abs(p.h-h)<.03,'Blocked shoulder '+[s.id,x,z])
     if(s.deck)assert.ok(H(x,z)<h+.02,'Terrain above the deck '+[x,z])
     probes++
   }
 }
 for(const s of decks.slice(1,3))for(const t of [.50,.75]){
   const [x,z]=onRamp(s,t,0),h=surfaceY(s,t)
   assert.ok(h-H(x,z)>.30,'Fill masked the ramp supports')
   for(const side of [-1,1]){
     const [u,v]=onRamp(s,t,1.36*side),y=h+.8
     assert.ok(!EarthSight.clear({x,z,y},{x:u,z:v,y},trailSolids),'Missing ramp rail')
   }
 }
 // Attempt to walk off all four sides. The physical guard should
 // stop the walker before leaving the court snaps them to a distant path.
 for(let k=0;k<24;k++){
   let x=147.48,z=206.24,h=H(x,z)
   for(let i=0;i<65;i++){
     const p=trailSurface(x+.06*C(k*tau/24),z+.06*S(k*tau/24),h)
     assert.ok(p&&Math.hypot(p.x-x,p.z-z)<.11&&Math.abs(p.h-h)<.04,'Missed upper guard at '+[x,z])
     x=p.x;z=p.z;h=p.h
   }
 }
 // Turn on the upper court. Return via Front Street, including the
 // separate lower threshold and the approach to the wooden garden gate.
 const line=[...lower.slice().reverse(),road[8],...ramp,[147,204.89],[147.96,207.49],
   [146.87,208.21],[146.54,206.70],[146.48,205.13],...ramp.slice().reverse(),
   ...data.paths[41][3].slice(2).reverse()]
 for(const reverse of [false,true])for(const brisk of [false,true]){
   const [first,...to]=reverse?line.slice().reverse():line
   const dt=brisk?1/60:1/30
   Object.assign(walker,{x:first[0],y:first[1],gh:H(...first),vx:0,vy:0})
   for(const [u,v] of to)for(let i=0;;i++){
     const dx=u-walker.x,dz=v-walker.y,d=Math.hypot(dx,dz)
     if(d<.085)break
     assert.ok(i<560,'Blocked toward '+[u,v]+' at '+[walker.x,walker.y])
     const h=walker.gh
     EarthMotion.onFoot(walker,dx/d,dz/d,EarthMotion.footSpeed(brisk),dt)
     walked+=EarthMotion.step(walker,dt,trailSurface,Math.hypot(walker.vx,walker.vy)*dt,.5)
     assert.ok(Math.abs(h-walker.gh)<.048,'Abrupt change at '+[walker.x,walker.y,h,walker.gh])
   }
 }
 console.log('Rondavel and restroom approaches',walked.toFixed(1),'m walked,',probes,'surface checks')
}
program.push('('+audit.toString()+')()')
vm.runInNewContext(program.join('\n;\n'),context)
