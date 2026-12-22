// Drive the actual first- and third-person frame step without rendering.
// Use all habitat walls, signs, shop entrances, chairs and landscape collisions.
const assert=require('node:assert/strict'),vm=require('node:vm')
const {read,part,context,program}=require('./zoo-scene.cjs')(true)
const {parsePlan,choices}=require('../js/zoo-plan.js')
const {createGuide}=require('../js/zoo-guide.js')
const exhaustive=process.argv.includes('--all-pairs')
Object.assign(context,{createGuide,parsePlan,choices,showErrors:!!process.env.SHOW_BLOCKS,exhaustive})
program.push(part('function separateSpawn()','function aim('),`
document.getElementById=()=>({hidden:true})
let goal=null,yaw=0,pitch=0,chase=false,signTilt=-.045,keys={},dx=0,dy=0,manualUntil=0,walked=0
const pointers=new Map(),ZooTours={active:false},ZooDay={watching:false}
globalThis.window={ZooHands}
const tips={style:{}},visitSignals=null
const report=[]
const walkedPairs=new Set()
gameHost={stick:{x:0,y:0},planner:{arrived(){},lookAt:id=>choices[id]?.look,angle:id=>choices[id]?.tilt??-.02}}
function refresh(){}
function faceDirection(deg,tilt){signTurn=-deg*pi/180;signTilt=tilt}
`,read('wild-walk/visit-guide.js').toString(),`
VisitGuide.install()
function step(dt,ms){
 const startDistance=walked
 ${part(" const k=c=>keys[c]||0\n const turn=(k('ArrowRight')||gameHost"," if(walker.jumps){\n   // Keep horizontal collision")}
}
// Check the player's actual trajectory at the two scanner banks. A list
// of correct waypoints alone cannot detect a cut through open paving.
function scanner(id,events){
 const p=data.paths[id][3],[x,z]=p[1],[u,v]=p[2]
 const l=Math.hypot(u-x,v-z),dx=(u-x)/l,dz=(v-z)/l
 const along=point=>(point.x-x)*dx+(point.z-z)*dz
 let previous=along(cam.position)
 return point=>{
   const now=along(point)
   if((previous>=0)!==(now>=0)){
     const side=(point.x-x)*dz-(point.z-z)*dx
     if(Math.abs(side)<7){
       assert.ok(now>previous,'Wrong direction at scanner '+id)
       assert.ok(Math.abs(side)<.4,'Missed centre scanner lane at '+[id,side])
       events.push(id)
     }
   }
   previous=now
 }
}
function testRoute(ids,pace,hz,third) {
 const active=gameHost.planner.guide=createGuide(parsePlan('walk='+ids+'&pace='+pace))
 const [x,z]=active.leg.line[0]
 Object.assign(walker,{x,y:z,gh:H(x,z),vx:0,vy:0,ang:2.84,jumps:0})
 cam.position.set(x,H(x,z)+1.65,z);roadHeight=H(x,z)
 goal=null;walked=0;signTurn=null;current=nearest(x,z).s;chase=third;yaw=1.845
 for(const leg of active.trip.legs){
   assert.ok(active.begin(cam.position.x,cam.position.z),'Cannot begin '+ids+' '+leg.from+' to '+leg.to)
   const before=walked
   const dt=1/hz
   const limit=Math.ceil((leg.length/active.trip.speed*1.4+20)*hz)
   const gates=[],enter=scanner(48,gates),exit=scanner(149,gates)
   for(let frame=0;frame<limit&&active.stage==='walking';frame++){
     step(dt,1+1000*dt*frame)
     enter(cam.position);exit(cam.position)
   }
   const [u,v]=leg.line.at(-1)
   const where=[cam.position.x.toFixed(2),cam.position.z.toFixed(2)]
   const descr=ids+' '+leg.from+' to '+leg.to+' '+pace+' '+hz+' Hz camera '+(chase?3:1)+' at '+where
   assert.equal(active.stage,'arrived',descr+' '+active.stage)
   assert.deepEqual(gates,leg.from==='gate'?[48]:leg.to==='gate'?[149]:[],descr+' scanner crossing')
   assert.ok(Math.hypot(cam.position.x-u,cam.position.z-v)<.33,descr+' missed endpoint')
   assert.ok(Math.abs(walked-before-leg.length)<Math.max(1.5,.02*leg.length),descr+' extra distance')
   if(leg.to==='skyfari'){
     const [rx,rz]=ZooSkyfari.exit(data,16)
     assert.equal(ZooSkyfari.board(data,cam.position.x,cam.position.z,roadHeight),16,'Cannot ride from the planner stop')
     assert.ok(Math.hypot(u-rx,v-rz)<.01,'Wrong East return walk')
     // A round trip interrupts steering at the station. The player can
     // start the next walk from the actual East arrival, without a jump.
     VisitGuide.interrupt()
     assert.equal(active.state(rx,rz).away,false,'Jump back after a round trip')
   }
   walkedPairs.add(leg.from+'-'+leg.to)
   for(let i=0;i<hz*2;i++)step(dt,999999)
 }
 assert.equal(active.results.length,active.trip.legs.length)
 assert.ok(active.results.every(value=>value==='arrived'))
 console.log('Walked '+ids+' and back, '+pace+', '+hz+' Hz, '+walked.toFixed(1)+' m')
}
const specs=Object.keys(choices).map(id=>[id,'regular',18,false])
// Check every possible sign approach against the actual post locations.
const visited=new Set()
for(const id of Object.keys(choices))for(const to of Object.keys(choices)){
 if(id===to)continue
 const trip=createGuide(parsePlan('walk='+id+','+to)).trip
 for(const leg of trip.legs){
   const pair=leg.from+'-'+leg.to
   if(visited.has(pair))continue
   visited.add(pair)
   function contains(points){
     return leg.line.some((_,i)=>points.every(([x,z],j)=>{
       const p=leg.line[i+j]
       return p&&Math.hypot(p[0]-x,p[1]-z)<.01
     }))
   }
   for(const [id,needed] of [[48,leg.from==='gate'],[149,leg.to==='gate']]){
     const line=data.paths[id][3]
     assert.equal(contains(line),needed,pair+' misses or misuses gate '+id)
     assert.equal(contains(line.slice().reverse()),false,pair+' wrong way at gate '+id)
   }
   if(leg.to==='gate'){
     assert.ok(contains([data.paths[89][3].at(-1),[190,295.7],[191.5,289]]),pair+' misses exit apron')
     assert.ok(contains([[186.1,255],[186.1,248.5],data.stops[0][1]]),pair+' misses entrance meeting point')
   }
   for(const t of leg.turns){
     const [x,z]=t.point
     const ground=trailSurface(x,z,H(x,z))
     assert(ground&&Math.hypot(x-ground.x,z-ground.z)<.4,pair+' blocked turn '+t.index)
     if(!t.sign)continue
     const post=ZooSigns.posts.find(p=>p.id===t.sign)
     const d=Math.hypot(post.x-x,post.z-z)
     assert(d>2&&d<26,pair+' red '+t.sign+' at '+d+' m')
   }
 }
}
assert.equal(visited.size,132)
specs.push(['flamingos,gorillas,tigers,basecamp,skyfari','relaxed',13,true],
  ['lunch,giraffes,koalas,africa','easy',21,false],
  ['sunbears,pandas,giraffes','regular',12,true])
for(const spec of specs){
 try{testRoute(...spec)}
 catch(e){console.log('FAIL',e.message);report.push(e.message);if(showErrors)throw e}
}
assert.deepEqual(report,[])
if(exhaustive){
 // Pack missing directed legs into valid trips without repeating a stop.
 // Each trip walks from the gate and back using the full movement controller.
 const names=Object.keys(choices)
 let n=0
 const open=(a,b)=>a!==b&&!walkedPairs.has(a+'-'+b)
 for(const start of names)while(names.some(b=>open(start,b))){
   const route=[start]
   while(true){
     const next=names.find(b=>!route.includes(b)&&open(route.at(-1),b))
     if(!next)break
     route.push(next)
   }
   testRoute(route.join(','),['regular','relaxed','easy'][n%3],12+n%5,n++%2===0)
 }
 assert.equal(walkedPairs.size,visited.size)
 console.log('All '+walkedPairs.size+' directed legs walked using the actual game controller')
}
`)
vm.runInNewContext(program.join('\n;\n'),context,{timeout:exhaustive?900000:180000})
