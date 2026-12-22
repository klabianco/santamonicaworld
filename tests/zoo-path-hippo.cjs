// Exercise both sides of the Hippo Trail hairpin, the viewing windows,
// and the two existing benches with the actual tile hooks and controller.
const vm=require('node:vm')
const {program,context}=require('./zoo-scene.cjs')()
function check(){
 globalThis.window={ZooHands}
 const hooks=[[-80,413],[-81,421],[-106,404],[-109.7,400.79],[-69.95,414.98]].map(([x,z])=>{
   const found=AREA_HOOKS.filter(([a,b])=>a===x&&b===z)
   assert.equal(found.length,1,'Missing Hippo Trail hook at '+[x,z])
   return found[0][2]
 })
 const pool=JSON.stringify(data.water[2]),seats=[],register=ZooHands.bench
 const count=()=>new Set([...trailSolids.solids.values()].flat()).size
 ZooHands.bench=(...args)=>{seats.push(args);register(...args)}
 function load(){
   parts=[];gameHost={}
   for(const build of hooks)build()
   gameHost=null
 }
 load()
 const once=count()
 load()
 ZooHands.bench=register
 assert.equal(count(),once)
 assert.equal(seats.length,2)
 assert.equal(JSON.stringify(data.water[2]),pool)
 bake(scene);scene.updateMatrixWorld(true)
 const model=scene.children.at(-1)
 const ray=new T.Raycaster()
 function hit(a,b){
   const dir=b.clone().sub(a)
   ray.far=dir.length()
   ray.set(a,dir.normalize())
   return ray.intersectObject(model,false)[0]
 }
 // The lower window and upper rail must let visitors see into the
 // existing pool. A centre mullion used to cross the closest animal.
 const [,stop]=data.stops.find(([name])=>name==='Hippopotamus')
 for(const [[x,z],target] of [[stop,[-101.65,400.4]],[stop,[-102,399.5]],[[-79.98,413.55],[-96.8,406.9]]]){
   const origin=new V(x,H(x,z)+1.65,z)
   assert.ok(!hit(origin,new V(target[0],data.water[2][1]+.18,target[1])),'Blocked view from '+[x,z])
 }
 // Force contact from the public side instead of relying on the walk
 // network clamping a player back to the path. Exercise the top rail,
 // both rock walls, the lower handrail and the unrailed glass.
 const barriers=[[-81.61,412,1,0],[-78,420.35,0,1],[-80,424.09,0,-1],
   [-105.9,402.35,-1,0],[-104.9,407.68,-1,0]]
 for(const [x,z,dx,dz] of barriers){
   const h=H(x+dx,z+dz)
   const body={x:x+.16*dx,y:z+.16*dz,rad:.32,h,hits:0,vx:-dx,vy:-dz}
   EarthMotion.contacts(body,trailSolids)
   assert.ok(body.hits&&(body.x-x)*dx+(body.y-z)*dz>.29,'Missing contact at '+[x,z])
 }
 const cards=[]
 ZooHippo.foliage(cards)
 assert.ok(cards.length)
 for(const [x,y,z,w,h] of cards){
   if(y-h/2<H(x,z)+2.15)assert.ok(ZooPaths.clear(x,z,w/2-.28,data),'Understory inside walking lane at '+[x,z])
 }
 const route=data.paths[182][3].slice(8,20)
 let checks=0
 for(let i=1;i<route.length;i++){
   const [x,z]=route[i-1],[u,v]=route[i],dx=u-x,dz=v-z,l=Math.hypot(dx,dz)
   for(let t=0;t<l;t+=.125)for(const out of [-.80,0,.80]){
     const a=x+(t*dx-out*dz)/l,b=z+(t*dz+out*dx)/l,h=H(a,b)
     const step=trailSurface(a,b,h)
     assert.ok(Math.hypot(step.x-a,step.z-b)<.01,'Blocked shoulder at '+[a,b])
     const trace=hit(new V(a,h+.21,b),new V(a,h+1.96,b))
     assert.ok(!trace,'Clipping the walker at '+[a,b,trace?.point.y-h])
     checks++
   }
 }
 let distance=0,delta=0
 for(const line of [route,route.slice().reverse()])for(const brisk of [false,true]){
   const dt=brisk?1/60:1/30,[x,y]=line[0]
   Object.assign(walker,{x,y,gh:H(x,y),vx:0,vy:0})
   for(const [u,v] of line.slice(1)){
     for(let i=0;;i++){
       const dx=u-walker.x,dz=v-walker.y,d=Math.hypot(dx,dz)
       if(d<.071)break
       assert.ok(i<660,'Blocked approach to '+[u,v]+' at '+[walker.x,walker.y])
       const old=walker.gh
       EarthMotion.onFoot(walker,dx/d,dz/d,EarthMotion.footSpeed(brisk),dt)
       distance+=EarthMotion.step(walker,dt,trailSurface,Math.hypot(walker.vx,walker.vy)*dt,.5)
       delta=Math.max(delta,Math.abs(walker.gh-old))
     }
   }
 }
 assert.ok(delta<.04,'Unexpected height change '+delta)
 for(const [x,z,angle] of seats){
   const a=x+1.22*S(angle),b=z+1.22*C(angle),foot=trailSurface(a,b,H(a,b))
   assert.ok(Math.hypot(foot.x-a,foot.z-b)<.02,'Seat approach '+[x,z])
   gameHost={};roadHeight=foot.h;clockMs+=2500
   cam.position.set(a,foot.h+1.65,b);walker.ang=Math.atan2(z-b,x-a)
   assert.ok(ZooHands.toggleSeat()&&gameHost.seated,'Cannot sit at '+[x,z])
   assert.ok(Math.hypot(cam.position.x-x,cam.position.z-z)<.02)
   assert.ok(ZooHands.stand(true)&&!gameHost.seated,'Cannot stand at '+[x,z])
   assert.ok(Math.hypot(cam.position.x-a,cam.position.z-b)<.02)
 }
 console.log('Hippo Trail '+distance.toFixed(1)+' m both ways, max step '+delta.toFixed(3)+' m, '+checks+' clear shoulder and centre samples')
 console.log('Two benches, five barrier contacts, return loads and three sightlines checked')
}
vm.runInNewContext([...program,'('+check.toString()+')()'].join('\n;\n'),context,{timeout:28000})
