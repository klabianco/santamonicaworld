// Exercise the actual hosted seat registration, streamed props, shared terrain
// and walker without giving a test character permission to walk off the court.
const vm=require('node:vm')
const {program,context}=require('./zoo-scene.cjs')()
const at=program.findIndex(s=>s.startsWith('const publicCourts='))
if(at<0)throw Error('Missing visitor court fixture')
program.splice(at,0,`
const chairs=[],shades=[],planSabertooth=ZooSabertooth.patio
ZooSabertooth.patio=(id,place)=>{
 if(id!==32)return planSabertooth(id,place)
 const host=gameHost,bench=ZooHands.bench
 gameHost={}
 ZooHands.bench=(...q)=>{chairs.push(q);bench(...q)}
 try{return planSabertooth(id,(x,z,...r)=>{shades.push([x,z]);place(x,z,...r)})}
 finally{gameHost=host;ZooHands.bench=bench}
}`)

function audit(){
 globalThis.window={ZooHands}
 const grill=ZooVenues.byBlock.get(32),entry=grill.point(0,grill.reach)
 const ring=publicCourts.find(c=>inside(-116,-43,c.p))
 const approach=data.paths[72][3],view=[-116.8,-31.8]
 assert.ok(ring&&inside(...entry,ring.p))
 assert.equal(grill.name,'Sabertooth Mexican Grill')
 assert.equal(shades.length,16)
 assert.equal(chairs.length,112)
 const routes={
   path:approach,
   order:[approach[5],entry,grill.point(0,.45),grill.point(0,1.55-grill.d)],
   cross:[entry,[-120.8,-43.4],[-116,-33.4],view],
   west:[approach[5],[-111.4,-53.4],[-118.4,-47.8],[-122,-48],[-120.8,-42.6],
     [-122.6,-35.8],[-122,-32],view],
   east:[approach.at(-1),[-100.4,-41.6],[-99,-36],[-99.4,-34.2],[-102.2,-32],[-104.4,-30],view],
   inner:[approach[5],[-121,-58],[-113.6,-48.2],[-115.8,-48.6],[-116.4,-44.8],[-108.4,-37.4]]
 }
 let maxStep=0,walks=0,distance=0
 for(const [name,route] of Object.entries(routes))for(const reverse of [false,true])for(const brisk of [false,true]){
   const points=reverse?route.slice().reverse():route,dt=brisk?1/60:1/30
   const [x,y]=points[0]
   Object.assign(walker,{x,y,gh:H(x,y),vx:0,vy:0})
   for(const [u,v] of points.slice(1)){
     for(let j=0;;j++){
       const dx=u-walker.x,dz=v-walker.y,d=Math.hypot(dx,dz)
       if(d<.075)break
       assert.ok(j<650,'Blocked '+name+' to '+[u,v]+' at '+[walker.x,walker.y])
       const h=walker.gh
       EarthMotion.onFoot(walker,dx/d,dz/d,EarthMotion.footSpeed(brisk),dt)
       distance+=EarthMotion.step(walker,dt,trailSurface,Math.hypot(walker.vx,walker.vy)*dt,.5)
       maxStep=Math.max(maxStep,Math.abs(walker.gh-h))
     }
   }
   walks++
 }
 assert.ok(maxStep<.025,'Height change '+maxStep)
 // No shortcut to the private spur at 72[2], the yard or the kitchen.
 for(const [x,z] of [[-96.99,-85.99],[-112,-22],grill.point(0,-grill.d)]){
   assert.ok(!inside(x,z,ring.p))
   const p=trailSurface(x,z,H(x,z))
   assert.ok(!p||Math.hypot(p.x-x,p.z-z)>.2,'Crossed boundary '+[x,z])
 }
 // Flood the open aisles at 20 cm intervals from the actual path-facing
 // entrance. A sitting spot isolated between solid tables is a failure.
 const walkable=(x,z)=>{
   if(!inside(x,z,ring.p))return false
   const p=trailSurface(x,z,H(x,z))
   return p&&Math.hypot(p.x-x,p.z-z)<.008
 }
 const width=172,grid=new Uint8Array(width*223)
 const cell=(x,z)=>Math.round((x+128)*5)+Math.round((z+67)*5)*width
 for(let k=0;k<grid.length;k++)if(walkable(k%width/5-128,Math.floor(k/width)/5-67))grid[k]=1
 const queue=[cell(...entry)]
 assert.equal(grid[queue[0]],1)
 grid[queue[0]]=2
 for(let i=0;i<queue.length;i++){
   const k=queue[i]
   for(const n of [k-1,k+1,k-width,k+width])if(grid[n]===1){
     grid[n]=2
     queue.push(n)
   }
 }
 assert.equal(grid[cell(...view)],2)
 gameHost={}
 for(const [x,z,a,h] of chairs){
   assert.ok(Math.abs(h-H(x,z))<.01&&inside(x,z,ring.p))
   let sat=false
   for(const forward of [.32,.41,.28,.55])for(const side of [1.22,-1.22,1.05,-1.05,1.15,-1.15,1.28,-1.28,.94,-.94]){
     if(sat)continue
     const u=x+side*C(a)+forward*S(a),v=z-side*S(a)+forward*C(a)
     if(grid[cell(u,v)]!==2||!walkable(u,v))continue
     roadHeight=H(u,v)
     cam.position.set(u,roadHeight+1.65,v)
     walker.ang=Math.atan2(z-v,x-u)
     if(!ZooHands.toggleSeat())continue
     sat=gameHost.seated&&Math.hypot(cam.position.x-x,cam.position.z-z)<.012
     assert.ok(ZooHands.toggleSeat()&&!gameHost.seated,'Cannot stand')
     assert.ok(Math.hypot(cam.position.x-u,cam.position.z-v)<.02,'Wrong exit point')
   }
   assert.ok(sat,'Unreachable chair '+[x,z])
 }
 gameHost=null
 console.log(walks+' Sabertooth walks, '+distance.toFixed(1)+' m, max step '+maxStep.toFixed(3)+' m')
 console.log(shades.length+' shades, '+chairs.length+' usable chairs, private spur and counter checked')
}
vm.runInNewContext([...program,'('+audit.toString()+')()'].join('\n;\n'),context,{timeout:25000})
