// Validate the same call buttons, animation, landings and collision grid
// used in the game. Close the whole scene between independent test runs.
const vm=require('node:vm')
const {program,context}=require('./zoo-scene.cjs')(true)
program.push(`
globalThis.window={ZooHands}
let keys={},goal=null,yaw=0,pitch=0,onCart=false
const noop=()=>{},reset=()=>{goal=null},updateUI=noop
const ZooTours={riding:false,lift:active=>{ZooTours.paused=active}},ZooDay={watching:false,travel:noop},VisitGuide={interrupt:noop}
gameHost={model:{visible:true},cart:active=>{onCart=active}}
`)
function verify(){
 const car=scene.getObjectByName('Zoo elevator cabin')
 assert.ok(car)
 const eye=cam.position
 const epsilon=.011
 let runs=0,samples=0
 function place(x,z,h){
   eye.set(x,h+1.65,z)
   roadHeight=h
   current=nearest(x,z,h,null,true).s
 }
 function clean(x,z,h){
   const out=trailSurface(x,z,h)
   assert.ok(out&&Math.hypot(x-out.x,z-out.z,out.h-h)<.055,'Clear landing at '+[x,z,h])
 }
 for(const spec of [Bashor,ZooMonkey,ZooBasecamp]){
   const tower=spec===Bashor,{low,high}=spec.lift||spec
   for(const bay of tower?[3,0,-2.43]:[0])for(const from of [low,high]){
     const to=from===low?high:low
     const at=d=>tower?Bashor.world(d,bay):spec.landing(0,d)
     const [x,z]=at(tower?2.98:1.15)
     place(x,z,from)
     clean(x,z,from)
     walker.jumps=1
     assert.equal(ZooLifts.action(),undefined)
     walker.jumps=0
     const {site}=ZooLifts.action()
     assert.equal(site.low,low)
     assert.equal(site.high,high)
     assert.equal(ZooLifts.location(x,z,from),site.target(from))
     // A closed door has contact on both floors. Initial apertures are
     // narrow enough for these probes to stay on the passenger side.
     const [u,v]=at(tower?1.78:.09)
     const blocked=trailSurface(u,v,from)
     assert.ok(!blocked||Math.hypot(blocked.x-u,blocked.z-v)>.19,site.title+' open shaft')
     assert.ok(ZooLifts.use()&&onCart&&car.visible)
     assert.ok(ZooTours.paused)
     assert.equal(ZooLifts.use(),false)
     let prev=roadHeight,sec=0,maxDelta=0,boarded=false
     for(;ZooLifts.active;){
       assert.ok(sec<45,'Lift failed to arrive')
       const dt=[1/24,1/60,.11,.083][samples%4]
       ZooLifts.sample(dt)
       sec+=dt;samples++
       assert.ok((to-from)*(roadHeight-prev)>=-1e-7)
       maxDelta=Math.max(maxDelta,Math.abs(roadHeight-prev)/dt)
       prev=roadHeight
       assert.ok(Math.abs(eye.y-roadHeight-1.65)<epsilon)
       assert.ok(Math.abs(car.position.y-roadHeight)<epsilon)
       if(Math.abs(roadHeight-from)>.03&&Math.abs(roadHeight-to)>.03){
         assert.ok(Math.hypot(eye.x-car.position.x,eye.z-car.position.z)<.25)
         if(!boarded){
           car.updateWorldMatrix(true,true)
           const down=new T.Raycaster(eye,new V(0,-1,0),0,2)
           const slab=down.intersectObject(car,true)[0]
           assert.ok(slab&&Math.abs(slab.point.y-roadHeight)<.016,'No moving floor')
           boarded=true
         }
       }
     }
     assert.ok(boarded&&maxDelta<1.3)
     assert.ok(!onCart&&!car.visible&&!ZooTours.paused)
     const [X,Z]=at(tower?-2.89:1.15)
     assert.ok(Math.hypot(X-eye.x,Z-eye.z,to-roadHeight)<epsilon,'Wrong exit')
     clean(X,Z,to)
     assert.equal(ZooLifts.location(X,Z,to),site.target(to))
     runs++
     place(x,z,from)
     ZooLifts.use()
     for(let i=0;i<110;i++)ZooLifts.sample(.1)
     assert.ok(ZooLifts.active)
     ZooLifts.cancel()
     assert.ok(!onCart&&!car.visible&&!ZooLifts.active&&!ZooTours.paused)
   }
 }
 // Three public front stops and one rear deck. Test all twelve
 // directions, including returning from D and passing D without opening.
 const {stops}=ZooTreetops.lift
 assert.deepEqual(stops.map(s=>s.number),['1','2','D','3'])
 for(const from of stops)for(const dest of stops){
   if(dest===from)continue
   const [x,z]=ZooTreetops.landing(0,1.15,from.side)
   place(x,z,from.y)
   clean(x,z,from.y)
   assert.equal(ZooLifts.action()?.enter,from.side)
   assert.equal(ZooLifts.use(from.number),false)
   assert.equal(ZooLifts.use('B'),false)
   assert.equal(ZooLifts.location(x,z,from.y),from.name)
   const [u,v]=ZooTreetops.landing(0,.08,from.side)
   const guard=trailSurface(u,v,from.y)
   assert.ok(!guard||Math.hypot(guard.x-u,guard.z-v)>.18,'Unprotected shaft on '+from.number)
   assert.ok(ZooLifts.use(dest.number)&&car.visible&&onCart)
   let prev=roadHeight,frames=0,moved=false,arriving=false
   while(ZooLifts.active){
     const dt=[.062,1/24,1/60,.1][frames%4]
     const status=ZooLifts.status()
     assert.ok(status.startsWith(dest.name))
     if(status.includes('Arriving'))arriving=true
     ZooLifts.sample(dt)
     assert.ok(++frames<950,'Trip stuck at '+from.number)
     assert.ok(Math.abs(eye.y-roadHeight-1.65)<epsilon)
     assert.ok((dest.y-from.y)*(roadHeight-prev)>=-1e-6&&Math.abs(roadHeight-prev)<1.31*dt)
     if(Math.abs(prev-roadHeight)>.001){
       assert.ok(Math.hypot(eye.x-car.position.x,eye.z-car.position.z)<.25)
       moved=true
     }
     prev=roadHeight;samples++
   }
   const [X,Z]=ZooTreetops.landing(0,1.15,dest.side)
   assert.ok(moved&&arriving&&!onCart&&!car.visible)
   assert.ok(Math.hypot(eye.x-X,eye.z-Z,roadHeight-dest.y)<epsilon,'Wrong door at '+dest.number)
   clean(X,Z,dest.y)
   assert.equal(ZooLifts.action()?.enter,dest.side)
   runs++
 }
 // There must be an unobstructed walking route around the through bank.
 for(const h of [Bashor.high,Bashor.low]){
   const [x,z]=Bashor.world(-2.89,-2.43)
   place(x,z,h)
   const a=ZooLifts.action()
   let X=x,Z=z
   for(let g=a.path;g;g=g.next){
     const n=Math.ceil(Math.hypot(g.x-X,g.z-Z)/.08)
     for(let i=1;i<=n;i++){
       const u=X+(g.x-X)*i/n,v=Z+(g.z-Z)*i/n
       const step=trailSurface(u,v,h)
       assert.ok(step&&Math.hypot(step.x-u,step.z-v)<.03&&Math.abs(step.h-h)<.5,'Blocked lobby at '+[u,v,h])
     }
     X=g.x;Z=g.z
   }
   place(X,Z,h)
   assert.ok(ZooLifts.action().to)
 }
 for(const id of [45,46,49,88,138]){
   const [x,z]=data.paths[id][3][0]
   assert.ok(!ZooPaths.exterior(visitorPath(x,z).s.id),'Visitor arrival outside the park')
 }
 for(const id of [75,76,77,85,86,87]){
   const [x,z]=data.paths[id][3][1]
   const n=Bashor.arrival(nearest(x,z,id<80?Bashor.high:Bashor.low))
   clean(n.X,n.Z,n.Y)
   place(n.X,n.Z,n.Y)
   assert.ok(ZooLifts.action()?.to)
 }
 console.log(runs+' rides, '+samples+' in-motion checks, level exits, door collisions, return walks and interruptions')
}
program.push('('+verify.toString()+')()')
vm.runInNewContext(program.join('\n;\n'),context,{timeout:90000})
