// Use the real merged stair and bridge meshes, terrain, spatial index and
// controller. The park-wide continuity suite separately loads every habitat.
const vm=require('node:vm')
const {program,context}=require('./zoo-scene.cjs')()
const at=program.findIndex(s=>s.startsWith('function pathways('))
if(at<0)throw Error('Missing pathway builder')
program.splice(at+1,0,`
const walkMeshes=[]
const createPaths=pathways
const createScripps=scrippsAviary,aviaryMeshes=[]
function captureHabitat(build,meshes){
 const keep=parts.splice(0)
 const before=scene.children.length
 build()
 bake(scene)
 meshes.push(...scene.children.slice(before).filter(m=>m.isMesh))
 parts.push(...keep)
}
scrippsAviary=a=>captureHabitat(()=>createScripps(a),aviaryMeshes)
let beforeSteps,afterSteps
const gradeMonkey=ZooMonkey.grade,connectLevels=ZooLevels.connect
ZooMonkey.grade=()=>{gradeMonkey();beforeSteps=heights.slice()}
ZooLevels.connect=d=>{connectLevels(d);afterSteps=heights.slice()}
pathways=()=>{
 const before=scene.children.length
 createPaths()
 for(const mesh of scene.children.slice(before))if(mesh.isMesh){
   mesh.geometry.computeBoundingBox()
   walkMeshes.push(mesh)
 }
}`)

function check(){
 globalThis.window={ZooHands}
 const steps=[43,78,83,84,128,168,169,170,174,181,data.marvelsStairs,data.treeStair]
 const paths=id=>segments.filter(s=>s.id===id)
 const profiles=segments.filter(s=>s.level)
 const origin=new V(),ray=new T.Raycaster(origin,new V(0,-1,0),0,2.10)
 let risers=0,tower=0,samples=0,walked=0
 assert.ok(walkMeshes.length)
 // A one-cell terrain cut beside 181 used to double the gradient of the
 // adjoining path. Compare every ground centreline before and after cuts,
 // independently of the later deck and venue work.
 assert.ok(beforeSteps&&afterSteps)
 for(const s of segments){
   if(s.level||s.bridge)continue
   const n=Math.ceil(s.l/.15)
   for(let j=0;j<=n;j++){
     const x=480+s.x+s.a*j/n,z=300+s.z+s.b*j/n
     const h=EarthMotion.height(beforeSteps,1001,901,x,z,.01)
     if(Math.abs(EarthMotion.height(afterSteps,1001,901,x,z,.01)-h)>.00001)
       assert.fail('Stair cuts into ground path '+s.id+' near '+[x-480,z-300])
   }
 }
 for(const id of steps){
   const route=paths(id)
   assert.ok(route.length&&route.every(s=>s.level),'Lost stair profile '+id)
   assert.ok(route.some(s=>s.level.legs[s.index].spans.some(t=>t.count)),'Flattened stair '+id)
 }
 for(const id of [74,75,76,77]){
   for(const s of paths(id))assert.ok(s.y0===Bashor.high&&s.y1===Bashor.high,'Tilted elevator lobby')
 }
 // The restaurant and meeting room line up under the bistro. The
 // outside descent to Gorilla Trail is separate from the atrium.
 const [restaurant,room,overflow,bistro]=ZooTreetops.lift.stops.map(o=>o.y)
 assert.deepEqual([restaurant,room,overflow,bistro],[72.55,76.18,78.28,79.86])
 const west=paths(20),treeStairs=paths(data.treeStair)
 const flights=route=>route.flatMap(s=>s.level?s.level.legs[s.index].spans.filter(t=>t.count):[])
 assert.deepEqual(flights(west).map(t=>t.count),[10,10,10,10])
 assert.deepEqual(flights(treeStairs).map(t=>t.count),[12])
 assert.equal(west[0].y0,bistro)
 assert.equal(west[0].y1,overflow)
 assert.ok(west.at(-1).deck&&!west.at(-1).level,'Missing graded finish on 20')
 assert.equal(west.at(-2).y1,west.at(-1).y0)
 assert.equal(west.at(-1).y1,paths(42)[0].y0)
 assert.equal(treeStairs[0].y0,overflow)
 assert.equal(treeStairs.at(-1).y1,room)
 // The two rails on D must meet the guards on the outside walk. A gap
 // on either shoulder is invisible to a successful centerline test.
 for(const [i,[x,z]] of ZooTreetops.guardEnds().entries()){
   const s=west[1-i],d=(i?-.62:.62)/s.l
   const shoulder={x:x+d*s.a,y:z+d*s.b,h:overflow,vx:0,vy:0,rad:.21,hits:0}
   EarthMotion.contacts(shoulder,trailSolids)
   assert.ok(shoulder.hits,'Unprotected edge at Treetops landing '+i)
 }
 for(const [id,y] of [[data.treeAlberts,restaurant],[data.treeRoom,room],[data.treeDeck,overflow],[80,bistro],[204,bistro],[202,bistro]]){
   const line=paths(id)
   assert.ok(line.length&&line.every(s=>s.deck&&!s.level),'Missing Treetops deck '+id)
   for(const s of line){
     assert.equal(s.y0,y)
     if(id!==202||s!==line.at(-1))assert.equal(s.y1,y)
     else assert.ok(Math.abs(s.y1-y)/s.l<.05,'Steep end at the canteen')
     for(const f of [.05,.33,.67,.95])for(const side of [-.42,0,.42]){
       const h=surfaceY(s,f),x=s.x+f*s.a+side*s.b/s.l,z=s.z+f*s.b-side*s.a/s.l
       origin.set(x,h+1.95,z)
       const hit=ray.intersectObjects(walkMeshes,false)[0]
       assert.ok(hit&&Math.abs(hit.point.y-h)<.025,'Treetops floor at '+[id,s.index,f,side])
       samples++
     }
   }
 }
 // The three different floors share a single coordinate in the atrium.
 // Moving on a lower gallery must not lift the walker to the bistro.
 for(const h of [restaurant,room,bistro]){
   const [x,z]=data.paths[80][3][0],foot=trailSurface(x,z,h)
   assert.ok(foot&&Math.abs(foot.h-h)<.01&&Math.hypot(foot.x-x,foot.z-z)<.01,'Wrong atrium floor at '+h)
 }
 const door=approachDoor(nearest(...data.paths[204][3].at(-1),bistro))
 assert.equal(door.s.id,204)
 assert.ok(Math.hypot(door.X-door.s.x,door.Z-door.s.z)<door.s.l-.5,'Landed in the upper facade')
 // Scripps has an elevated walk with stairs outside the west door. At
 // the gorilla junction the same map way becomes a ground path again.
 const aviary=paths(177),outside=paths(178)
 assert.ok(aviary.length&&aviary.every(s=>s.deck),'Missing upper Scripps deck')
 assert.equal(aviary.at(-1).y1,outside[0].y0)
 assert.ok(outside.slice(0,3).every(s=>s.level&&s.y0>s.y1),'Missing Scripps descent')
 assert.ok(outside.slice(3).every(s=>!s.level&&!s.bridge),'Raised lower Scripps approach')
 assert.equal(outside[2].y1,paths(44).at(-1).y1)
 assert.ok(paths(181)[0].y1>paths(181)[0].y0,'Reversed lower Hippo Trail stair')
 for(const s of aviary){
   assert.ok(Math.abs(s.y1-s.y0)/s.l<.09,'Upper deck follows the bank')
   for(const f of [.05,.25,.55,.95]){
     const x=s.x+s.a*f,z=s.z+s.b*f,h=surfaceY(s,f)
     origin.set(x,h+1.95,z)
     const hit=ray.intersectObjects(walkMeshes,false)[0]
     assert.ok(hit&&Math.abs(hit.point.y-h)<.025&&H(x,z)<h+.025,'Scripps deck at '+[s.index,f])
     samples++
   }
 }
 // A traversable centerline can still put the camera inside a boulder
 // or a hanging perch. Cast along both paths through the habitat itself.
 assert.ok(aviaryMeshes.length)
 const view=new T.Raycaster()
 for(const s of [...aviary,...paths(179)]){
   const dir=new V(s.a,s.y1-s.y0,s.b)
   view.far=dir.length()
   dir.normalize()
   for(const offset of [-.75,0,.75]){
     origin.set(s.x+offset*s.b/s.l,s.y0+1.65,s.z-offset*s.a/s.l)
     view.set(origin,dir)
     assert.ok(!view.intersectObjects(aviaryMeshes,false).length,'Blocked eye line at '+[s.id,s.index,offset])
   }
 }
 const turaco=[...ACTORS].find(({g})=>g.position.x===-2.6&&g.position.z===337.8)
 const arrival=nearest(-.26,338.75)
 assert.equal(arrival.s.id,177)
 assert.ok(turaco&&Math.abs(turaco.g.position.y-arrival.Y-1.2)<.05,'Branch below the raised walk')
 // Sample between graded vertices too. The old ground rose 97 cm per
 // metre near Tiger Trail, and the shoulder of 182 doubled in gradient.
 for(const [id,max] of [[179,.08],[180,.24],[182,.24]]){
   for(const s of id===182?paths(id).slice(-1):paths(id)){
     const n=Math.ceil(s.l/.15)
     for(let j=1;j<=n;j++)
       assert.ok(Math.abs(surfaceY(s,j/n)-surfaceY(s,(j-1)/n))*n/s.l<max,'Hippo path spike at '+[id,s.index])
   }
 }
 // A smooth centre can hide a ridge along either shoulder. Sample the
 // metre-grid interpolation in the lane, including the turn by the lion
 // viewing shelter and the ends of both Hippo Trail approaches.
 for(const [id,start,end,max] of [[1,0,1,.05],[11,1,8,.12],[37,0,1,.09],[65,3,9,.09],[69,1,5,.09],
   [94,3,6,.10],[94,13,15,.10],[94,18,26,.12],[157,3,11,.15],[176,0,12,.14],[183,5,7,.09],
   [185,0,5,.14],[182,0,2,.09],[182,11,18,.225]]){
   for(const s of paths(id).slice(start,end))for(const side of [-.8,0,.8]){
     const n=Math.ceil(s.l/.14)
     let last
     for(let j=0;j<=n;j++){
       const x=s.x+j*s.a/n-side*s.b/s.l,z=s.z+j*s.b/n+side*s.a/s.l,y=H(x,z)
       if(j)assert.ok(Math.abs(y-last)*n/s.l<max,'Abrupt grade at '+[id,s.index,side,j])
       last=y
     }
   }
 }
 // At the Hippo Trail hairpin the nearest leg can change within a
 // metre-grid cell. A longitudinal check misses a sideways step here.
 for(const s of paths(182).slice(12,17))for(const side of [-1,1]){
   const n=Math.ceil(s.l/.12)
   for(let j=0;j<=n;j++){
     const x=s.x+j*s.a/n,z=s.z+j*s.b/n
     const at=r=>H(x-side*r*s.b/s.l,z+side*r*s.a/s.l)
     assert.ok(Math.abs(at(1.17)-at(.87))<.11,'Hippo Trail shoulder at '+[s.index,side,j])
   }
 }
 const [,[hx,hz]]=data.stops.find(([name])=>name==='Hippopotamus')
 const viewing=trailSurface(hx,hz,H(hx,hz))
 assert.ok(viewing&&Math.hypot(viewing.x-hx,viewing.z-hz)<.03&&Math.abs(viewing.h-56.66)<.03,
   'Hippo Trail viewing stop obstructed or displaced')
 // The wall-to-wall gap narrows to about 2.05 m at the theatre.
 // Keep room for a walking body on each side of its centreline.
 for(const s of paths(65).slice(3))for(const side of [-.65,.65]){
   const n=Math.ceil(s.l/.10)
   for(let i=0;i<=n;i++){
     const x=s.x+i*s.a/n-side*s.b/s.l,z=s.z+i*s.b/n+side*s.a/s.l
     const foot=trailSurface(x,z,H(x,z))
     assert.ok(foot&&Math.hypot(foot.x-x,foot.z-z)<.01,'Theatre wall clips lane at '+[s.index,side,i])
   }
 }
 // A gentle gradient alone could still follow the wrong surface.
 for(const [id,i,y] of [[1,1,61.03],[11,5,65.07],[37,0,84.09],[65,5,81.71],[94,4,87.17],
   [94,14,83.14],[94,21,79.85],[94,25,78.29],[157,7,76.09],[176,4,84.42],[176,9,81.96],
   [176,10,80.96],[176,11,80.58],[185,3,53.76],[182,1,54.72],
   [182,12,56.06],[182,13,56.35],[182,16,57.51],[182,17,57.69]]){
   assert.ok(Math.abs(H(...data.paths[id][3][i])-y)<.03,'Walk misses elevation control at '+[id,i])
 }
 for(const [x,z,y] of [[-49.1,330.4,78.86],[-65.3,327.3,77.26],[98.7,111.9,74.71],[100,103,76.17]])
   assert.ok(Math.abs(H(x,z)-y)<.025,'Walkway changed habitat bank at '+[x,z])
 const hippo=paths(186)[0]
 assert.ok(hippo.deck&&Math.abs(hippo.y0-54.13)<.025&&Math.abs(hippo.y1-54.46)<.025)
 assert.equal(paths(185).at(-1).y1,hippo.y0)
 assert.equal(paths(182)[0].y0,hippo.y1)
 for(const side of [-1.2,-.8,0,.8,1.2])for(let i=0;i<28;i++){
   const f=(i+.5)/28,x=hippo.x+f*hippo.a-side*hippo.b/hippo.l,z=hippo.z+f*hippo.b+side*hippo.a/hippo.l
   const y=surfaceY(hippo,f)
   origin.set(x,y+1.95,z)
   const hit=ray.intersectObjects(walkMeshes,false)[0]
   assert.ok(hit&&Math.abs(hit.point.y-y)<.005&&H(x,z)<=y+.002,'Hippo bridge surface at '+[side,i])
   if(Math.abs(f-.5)<.04)assert.ok(H(x,z)<y-.3,'Hippo Trail deck buried at midspan')
   samples++
 }
 const marvels=paths(data.marvelsStairs)
 assert.equal(marvels[0].y0,ZooBasecamp.lift.high)
 assert.equal(marvels.at(-1).y1,ZooBasecamp.lift.low)
 // The same point in plan can be reached from either floor. The car
 // moves the visitor between the levels, never the nearest-path query.
 const {lift}=ZooMonkey
 const [xWait,zWait]=ZooMonkey.landing(0,1.15)
 for(const [id,h] of [[data.monkeyLower,lift.low],[data.monkeyUpper,lift.high]]){
   const [s]=paths(id)
   assert.equal(s.y0,h)
   assert.ok(Math.hypot(s.x+s.a-xWait,s.z+s.b-zWait)<.001,'Disconnected Monkey Trail door')
   for(const u of [-.65,0,.65]){
     const [x,z]=ZooMonkey.landing(u,1.15)
     const foot=trailSurface(x,z,h)
     assert.ok(foot&&Math.abs(foot.h-h)<.01&&Math.hypot(x-foot.x,z-foot.z)<.01,'Moved off lift landing '+id)
     origin.set(x,h+1.95,z)
     const hit=ray.intersectObjects(walkMeshes,false)[0]
     assert.ok(hit&&Math.abs(hit.point.y-h)<.02,'Missing lift landing '+id)
   }
 }
 // Lift cars carry their own floor. Check for an obstructing fixed slab
 // at each upper landing independently of the elevator animation.
 for(const id of [75,76,77]){
   const [x,z]=data.paths[id][3][1]
   origin.set(x,Bashor.high+.15,z)
   assert.ok(!ray.intersectObjects(walkMeshes,false).length,'Podium through lift '+id)
 }
 for(const s of profiles){
   const leg=s.level.legs[s.index]
   assert.equal(leg.lo,s.y0)
   assert.equal(leg.hi,s.y1)
   let covered=0
   for(const span of leg.spans){
     const {a,b,y,h,count}=span,n=count||1
     assert.ok(Math.abs(a-covered)<.001,'Gap between flight and landing at '+s.id)
     covered=b
     if(count){
       risers+=count
       if([84,78,83].includes(s.id))tower+=count
       assert.ok(Math.abs(h-y)/count<=.19,'Oversize riser at '+s.id)
       assert.ok((b-a)/count>=.21,'Tiny tread at '+s.id)
     }else assert.equal(y,h,'Tilted stair landing at '+s.id)
     // Ray down through the visitor's full height, not just the floor.
     // This catches a tread buried in a bank or another crossing deck.
     for(let j=0;j<n;j++)for(const fraction of count?[.25,.75]:[.5])for(const offset of count?[-.42,0,.42]:[0]){
       // Probe both sides of each riser, including the first and last.
       const t=(j+fraction)/n,d=a+(b-a)*t,top=y+(h-y)*Math.round(t*n)/n
       const walking=y+(h-y)*t
       const x=s.x+(d*s.a+offset*s.b)/s.l,z=s.z+(d*s.b-offset*s.a)/s.l
       const label=' at '+[s.id,s.index,x.toFixed(2),z.toFixed(2)]
       const foot=trailSurface(x,z,walking)
       if(!offset){
         assert.ok(foot&&Math.abs(foot.h-walking)<.03,'Wrong walking level'+label)
         assert.ok(Math.hypot(foot.x-x,foot.z-z)<.025,'Blocked centreline'+label)
       }
       assert.ok(H(x,z)<top+.025,'Terrain through stair'+label)
       origin.set(x,top+1.95,z)
       const hit=ray.intersectObjects(walkMeshes,false)[0]
       assert.ok(hit&&Math.abs(hit.point.y-top)<(count?.006:.045),'Missing or obstructed floor'+label)
       samples++
     }
   }
   assert.ok(Math.abs(covered-s.l)<.001,'Missing landing at '+s.id)
 }
 // Repeated plan coordinates belong to different flights. The spatial
 // index must keep both, including turns where several segments tie.
 assert.equal(tower,116,'Bashor stair estimate changed')
 const loop=paths(78)
 assert.equal(loop.length,7)
 ZooLevels.connect(data)
 assert.equal(data.paths[78][3].length,8,'Duplicated tower on re-entry')
 for(let i=0;i<3;i++){
   const a=loop[i],b=loop[i+4]
   for(const f of [0,.15,.5,.94,1]){
     const x=a.x+a.a*f,z=a.z+a.b*f
     const high=surfaceY(a,f),low=surfaceY(b,a.l*f/b.l)
     assert.ok(high-low>7.5,'Collapsed return flight')
     for(const h of [high,low]){
       const n=nearest(x,z,h,null,true)
       assert.ok(n.d<.001&&Math.abs(n.Y-h)<.001,'Stair switched floors')
     }
   }
 }
 // A side guard must stop a body on this flight without catching a
 // visitor below it. The path width clamp alone cannot satisfy this.
 const leg=loop[0],f=.42
 const x=leg.x+leg.a*f+.87*leg.b/leg.l,z=leg.z+leg.b*f-.87*leg.a/leg.l
 const body={x,y:z,h:surfaceY(leg,f),vx:0,vy:0,rad:.32,hits:0}
 EarthMotion.contacts(body,trailSolids)
 assert.ok(body.hits&&Math.hypot(body.x-x,body.y-z)>.15,'Walked through stair handrail')
 Object.assign(body,{x,y:z,h:body.h-3.5,hits:0})
 EarthMotion.contacts(body,trailSolids)
 assert.equal(body.hits,0,'Rail obstructs the space below the flight')
 // Perform continuous descents and climbs across path IDs. A step never
 // resets elevation at a corner, shared landing or court.
 for(const route of [[84,78,83],[-80,202],[data.treeAlberts],[data.treeRoom],[data.treeDeck],[data.treeStair],
   [170,-169,168],[174],[128],[181],[43],[175,177,178,179,-180],
   [20,42,44],[109,106,107],[data.marvelsStairs],[data.monkeyLower],[data.monkeyUpper],
   [1],[11],[37],[65],[69],[94],[157],[176],[183],[185,186,182]]){
   for(const ids of [route,route.slice().reverse().map(id=>-id)]){
     let start=true
     for(const id of ids){
       const line=paths(Math.abs(id))
       for(const s of id<0?line.reverse():line){
         if(start){
           const f=id<0?1:0
           Object.assign(walker,{x:s.x+f*s.a,y:s.z+f*s.b,gh:surfaceY(s,f),vx:0,vy:0})
           start=false
         }
         const n=Math.ceil(s.l/.09),dt=1/16
         for(let i=1;i<=n;i++){
           const f=id<0?1-i/n:i/n,x=s.x+s.a*f,z=s.z+s.b*f
           const last=walker.gh
           walker.vx=(x-walker.x)/dt;walker.vy=(z-walker.y)/dt
           const step=EarthMotion.step(walker,dt,walkingSurface,s.l/n,.5)
           assert.ok(step>.001&&Math.hypot(walker.x-x,walker.y-z)<.005,'Stuck on '+[id,s.index,i])
           assert.ok(Math.abs(last-walker.gh)<.11&&Math.abs(walker.gh-surfaceY(s,f))<.03,'Lost floor on '+[id,s.index,i])
           walked+=step
         }
       }
     }
   }
 }
 // Legacy destinations on the disused one-way stairs and both sides of
 // the aviary should return to a public approach facing the right sign.
 for(const [id,pos,target] of [[43,0,9],[43,1,9],[9,1,9],[173,-1,9],[173,10,173],[173,12,173],[161,2,161]]){
   const [x,z]=data.paths[id][3].at(pos),n=visitorPath(x,z),g=visitorLimit(target)
   assert.equal(n.s.id,target,'Wrong landing for '+[id,pos])
   assert.ok(n.gate&&(n.X-g.x)*g.uz-(n.Z-g.z)*g.ux>=(g.screen?2.39:.99),'Behind visitor limit '+id)
 }
 const [fx,fz]=data.paths[173][3][8],fork=visitorPath(fx,fz)
 assert.ok(!fork.gate&&Math.hypot(fork.X-fx,fork.Z-fz)<.001,'Closed through the public fork')
 if(!northDetails.has(OWENS))owensAviary()
 for(const id of [9,173]){
   const gate=visitorLimit(id)
   // Test both shoulders as well as the middle. Spring shoes permit
   // almost 3 m of lift and a second jump can nearly double it.
   for(const side of [-.85,0,.85])for(const lift of [0,3,5.9]){
     const x=gate.x+gate.ux*side+gate.uz*.17,z=gate.z+gate.uz*side-gate.ux*.17
     const p={x,y:z,h:H(x,z)+lift,rad:.32,vx:0,vy:0,hits:0}
     EarthMotion.contacts(p,trailSolids)
     assert.ok((p.x-gate.x)*gate.uz-(p.y-gate.z)*gate.ux>=.32,'Jumped into construction on '+id)
   }
 }
 // Terrain-only crowd steering must not spawn a group under a raised
 // flight or route it up the raw, partly buried terrain beneath a stair.
 let rng=182,seen=0
 Math.random=()=>((rng=rng*16807%2147483647)/2147483647)
 lifeCam=cam
 ZooVisitors.build()
 const parties=[...ACTORS].filter(a=>a.g.userData.people?.[0]?.root)
 for(const id of [78,20,data.treeStair,174,128,43]){
   const s=paths(id)[0]
   cam.position.set(s.x,s.y0+1.65,s.z)
   for(let i=0;i<16;i++)for(const a of parties){
     a.brain(a,i/20,1/20)
     const seg=a.g.userData.seg
     if(!seg)continue
     seen++
     assert.ok(!seg.bridge&&!seg.level,'Crowd routed below a raised walk')
     const gate=visitorLimit(seg.id)
     assert.ok(!gate||seg.index+1<gate.i,'Visitor behind a closed screen')
   }
 }
 assert.ok(seen>100,'Missing simulated visitors around stairways')
 // The former Acacia Woodland pool covered the bridge and the camera
 // went inside a rock at the bend. Check both shoulders at these joins.
 const prior=new Set(ACTORS),acacia=[]
 captureHabitat(westAfricaAviary,acacia)
 assert.ok(acacia.length)
 for(const s of [...paths(109),...paths(106),...paths(107)]){
   const n=Math.ceil(s.l/.24)
   for(let i=0;i<n;i++){
     const f=i/n,h=surfaceY(s,f)
     const dir=new V(s.a/n,surfaceY(s,(i+1)/n)-h,s.b/n)
     view.far=dir.length()
     dir.normalize()
     for(const side of [-.95,0,.95]){
       const x=s.x+s.a*f+side*s.b/s.l,z=s.z+s.b*f-side*s.a/s.l
       if(s.bridge)assert.ok(H(x,z)<h+.02,'Bank above deck '+s.id)
       origin.set(x,h+1.98,z)
       const hit=ray.intersectObjects(acacia,false)[0]
       assert.ok(!hit||hit.point.y<h+.04,'Flooded walk '+s.id)
       for(const lift of [.72,1.65]){
         origin.y=h+lift
         view.set(origin,dir)
         assert.ok(!view.intersectObjects(acacia,false).length,'Obstructed aviary bend '+[s.id,s.index,i,side])
       }
     }
   }
 }
 const cichlids=[...ACTORS].filter(a=>!prior.has(a)&&a.g.userData.tail)
 assert.equal(cichlids.length,7)
 for(const fish of cichlids)for(let t=0;t<48;t++){
   fish.brain(fish,t,1)
   fish.g.updateMatrixWorld(true)
   const bounds=new T.Box3().setFromObject(fish.g,true)
   const {x,z}=fish.g.position
   assert.ok(bounds.max.y<72.15&&bounds.min.y>Math.max(71.86,H(x,z)),'Fish clipped into pool bed or out of the water')
   assert.ok(Math.hypot((x+36.93)/2.08,(z+33.58)/1.43)<.72,'Fish at pond rim')
 }
 console.log(risers+' estimated risers, '+samples+' rendered floor samples, '+walked.toFixed(1)+' m of continuous two-way walks')
}
program.push('('+check.toString()+')()')
vm.runInNewContext(program.join('\n;\n'),context,{timeout:90000})
