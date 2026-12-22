// Run the real quick travel and crowd offsets with all visitor barriers
// present. A valid endpoint alone can be on the wrong side of a handrail.
const vm=require('node:vm')
const {read,part,context,program}=require('./zoo-scene.cjs')(true)
// The embedded game registers the queue benches as usable seats during
// scene construction. A nearby Sit prompt has priority over boarding.
const setup=program.findIndex(src=>src.includes('const publicCourts='))
if(setup<0)throw Error('Missing zoo scene setup')
program.splice(setup,0,'globalThis.window={ZooHands,parent:globalThis};gameHost={}')
program.push(read('data/zoo-views.js').toString(),
 part('function habitatArrivals(', 'let spawnCheck='),
 part('function separateSpawn()', 'function line(ctx,p)'),
 part('function closestStop(', 'function publicPlace('),
 part('function nearSkyfari()', 'function leaveSkyfari('),
 `
 const VisitGuide={interrupt(){}},ZooDay={travel(){}},ZooTours={travel(){}}
 const entryCue=null,visitSignals=null
 window.SKYFARI=true
 let id=0,goal=null,yaw=0,pitch=0,chase=false,chaseDistance=4,carryLook=0
 document.getElementById=()=>({setAttribute(){}})
 guide.close=()=>{}
 function refresh(){}
 function updateUI(){}
 habitatArrivals(data.stops)
 `)

function audit(){
 const destinations=[
   ...data.stops.map(([name],i)=>[name,()=>jump(i),i===16||i===17?i:null]),
   ...Object.keys(ZooViewpoints).map(key=>[key,()=>assert.ok(startAtView(key))]),
   ...[16,17].map(i=>['Skyfari exit '+i,()=>arriveSkyfari(i)])
 ]
 const errors=[]
 let count=0
 for(const [name,arrive,station] of destinations){
   // Simulate both a previously published position and two players who
   // chose the same empty spot just before their first network packets.
   // The player can turn between the initial jump and a delayed update.
   // Include the angles between multiplayer offsets at the queue benches.
   const step=station?5:30
   for(const late of [false,true])for(let deg=0;deg<360;deg+=step){
     const tag=name+' offset '+deg+'°'+(late?' retry':'')
     const check=(valid,reason)=>{if(!valid)errors.push(tag+' '+reason)}
     let peer
     const occupied=(x,z,r=1.65,h)=>!!peer&&Math.abs(h-peer.h)<=2&&Math.hypot(x-peer.x,z-peer.z)<r
     gameHost={hydrated:true,spawnAngle:deg*tau/360,occupied,sharesSpawn:(x,z,h)=>occupied(x,z,.65,h)}
     arrive()
     const {x,z}=cam.position,h=roadHeight
     if(late){
       separateSpawn()
       assert.ok(cam.position.x===x&&cam.position.z===z&&roadHeight===h,tag+' moved without a peer')
       clockMs+=1000
     }
     peer={x,z,h}
     separateSpawn()
     const p=cam.position,foot=trailSurface(p.x,p.z,roadHeight)
     check(!occupied(p.x,p.z,undefined,roadHeight),'still overlapping')
     check(Math.abs(p.y-roadHeight-1.65)<.001&&Math.abs(h-roadHeight)<=.5,'changed floor')
     check(ZooPaths.mapped(current.id,data),'left visitor paths')
     check(foot&&Math.hypot(foot.x-p.x,foot.z-p.z,foot.h-roadHeight)<.04,'unstable footing')
     check(EarthSight.clear({x,z,y:h+.7},{x:p.x,z:p.z,y:roadHeight+.7},trailSolids),'crossed barrier')
     // Independently sample the swept body width, including low rail feet.
     for(let k=1;k<16;k++){
       const u=x+(p.x-x)*k/16,v=z+(p.z-z)*k/16
       const q=trailSurface(u,v,h+(roadHeight-h)*k/16)
       if(q&&Math.hypot(q.x-u,q.z-v)<.04)continue
       check(false,'no walking clearance at '+[u,v])
       break
     }
     if(name==='Polar Bear Plunge'||name==='bearwindow'){
       const [,d]=ZooPlunge.room.local(p.x,p.z)
       check(d>.76&&d<3.35,'behind glass guard or inside raised seating at '+d.toFixed(2))
     }
     if(station){
       ZooHands.carry(null,false)
       check(nearSkyfari()?.from===station,'lost boarding prompt')
     }
     count++
   }
 }
 assert.equal(errors.length,0,errors.length+' arrival issues\n'+errors.slice(0,16).join('\n'))
 // An occupied gate surrounded by a group has room for a shorter step.
 // A crowded outer ring must not push the late arrival across the group.
 jump(0)
 const {x,z}=cam.position
 const group=[[x,z]]
 for(let j=0;j<12;j++)group.push([x+2.7*C(j*tau/12),z+2.7*S(j*tau/12)])
 gameHost.occupied=(u,v,r=1.65)=>group.some(([a,b])=>Math.hypot(a-u,b-v)<r)
 separateSpawn()
 const gap=Math.hypot(cam.position.x-x,cam.position.z-z)
 assert.ok(gap>=1&&gap<=1.25&&!gameHost.occupied(cam.position.x,cam.position.z,1),'Crowded gate fallback')
 // A late presence update cannot relocate an occupied chair or a jump.
 for(const action of ['jump','sit','lens']){
   jump(0)
   walker.jumps=action==='jump'?1:0
   window.ZooHands={seated:action==='sit'}
   gameHost.explorer={active:action==='lens',close(){}}
   separateSpawn()
   assert.ok(!spawnCheck&&cam.position.x===x&&cam.position.z===z,'Moved during '+action)
   window.ZooHands=ZooHands
 }
 console.log(destinations.length+' zoo destinations, '+count+' same-floor co-player arrivals')
}
program.push('('+audit.toString()+')()')
vm.runInNewContext(program.join('\n;\n'),context,{timeout:90000})
