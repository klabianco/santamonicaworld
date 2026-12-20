// Test actual route geometry, terrain, walls, tree contacts and acceleration.
// No fake straight line, navmesh shortcuts, graphics driver or network needed.
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm')
const read=f=>fs.readFileSync(__dirname+'/../'+f)
const walk=read('wild-walk/walk.js').toString()
function part(a,b) {
 const from=walk.indexOf(a),to=walk.indexOf(b,from)
 assert.ok(from>=0&&to>from,a)
 return walk.slice(from,to)
}
const context={data:JSON.parse(read('wild-walk/map.json')),heights:new Uint16Array(read('wild-walk/ground.bin').buffer.slice(0)),console:{warn(){},log:console.log},assert}
const program=['js/earth-motion.js','js/earth-sight.js',...['three','letters','sydney','paths','urban','plaza','wayfinding','venue-decor','venues','landmarks','giraffe-view','areas','life','visitors','habitats/giraffe-yard','entry','marvels','grounds','visuals','carry','hands'].map(s=>'wild-walk/'+s+'.js')].map(f=>read(f).toString())
program.push(`const T=THREE,V=T.Vector3,scene=new T.Scene(),pi=Math.PI,tau=2*pi,C=Math.cos,S=Math.sin,cpu=true
const document={getElementById:()=>null},cam=new T.PerspectiveCamera(),guide={open:false},skyRide=null,current={bridge:false}
let clockMs=1,localLayout=null
const localStorage={setItem(k,v){if(k==='zooHands1')localLayout=JSON.parse(v)}}
const performance={now:()=>clockMs}
let roadHeight=0,spawnCheck=false,signTurn=null
const segments=[],tiles=new Map(),r={shadowMap:{}}
let gameHost=null
const giraffeWalkRoute=UrbanJungle.connect(data)
`,part('let seed=','let yaw=0'),part('function H(','function terrain('),part('function block(','const pendingTiles'),part('function pathways(','let spawnCheck='),
`const publicCourts=data.paving.courts.slice()
ZooVenues.connect(data,ZooPaths.polygon);gradeRadyPassage();globeCourt();Spineless.connect();pathways()
{
 const start=AREA_HOOKS.length
 planPatios()
 const tables=AREA_HOOKS.slice(start)
 assert.ok(tables.length>0)
 const welcome=ZooSigns.readable.find(p=>p.source==='welcome')
 for(const [i,[x,z,build]] of tables.entries()){
   assert.ok(Math.hypot(welcome.x-x,welcome.z-z)>=4,'Umbrella blocking the Front Street map')
   assert.ok(ZooVenues.clearPatio(x,z),'Umbrella blocking a doorway')
   assert.ok(tables.slice(0,i).every(([a,b])=>Math.hypot(a-x,b-z)>=3.6),'Overlapping patios')
   const first=parts.length
   build()
   const fabric=parts.slice(first).find(([,g])=>g.parameters?.openEnded&&g.parameters.radiusBottom>1)
   assert.ok(fabric,'Missing canopy')
   const [mesh,geometry]=fabric,positions=geometry.attributes.position
   const height=i=>mesh.localToWorld(new V().fromBufferAttribute(positions,i)).y-H(x,z)
   const peak=height(0),rim=height(positions.count-1)
   assert.ok(peak>rim+.3&&rim>=2.1,'Inverted or low umbrella at '+[x,z])
   parts.length=first
 }
 console.log(tables.length+' upright patio umbrellas clear of doors and each other')
}
ZooPaths.build();exhibitDetails();ZooPlaza.build();visitorGardens();ZooSigns.build();ZooHands.build()`,part(' for(const [x,z,h] of data.trees){',' for(let [i,a] of data.blocks.entries())'),
`for(const [i,building] of data.blocks.entries()){
 if(!data.booths.some(p=>p[0][0]===building[0][0][0]&&p[0][1]===building[0][0][1]))structure(i,building)
}
waterAndFences()
for(const [x,z,build] of AREA_HOOKS){
 if(ZooVenues.at(x,z,18)||giraffeWalkRoute.line.some(([u,v])=>Math.hypot(x-u,z-v)<65))build()
}
// Include grid edges, narrow forks, named paths and elevated crossings.
let probes=0
for(let i=0;i<segments.length;i+=5){
 const s=segments[i]
 const x=s.x+s.a*.37,z=s.z+s.b*.37
 for(const [u,v,h,name,onFoot] of [[x,z,null,null,false],[x+3,z-4,H(x,z),null,true],
   [12*Math.round(x/12),12*Math.floor(z/12),s.y0+9,s.name,true],[x-16,z+7,null,s.name,false]]){
   const near=nearest(u,v,h,name,onFoot),all=nearest(u,v,h,name,onFoot,true)
   assert.equal(near.s,all.s,'Grid changed path at '+[u,v])
   assert.equal(near.d,all.d);assert.equal(near.Y,all.Y);probes++
 }
}
console.log('Local and complete path searches match at '+probes+' samples')
const {line:route,length}=giraffeWalkRoute
// A stop is a quick-travel index, distinct from a red map location.
assert.equal(data.stops[0][0],'Main Entrance')
assert.equal(data.stops[4][0],'Giraffe')
assert.ok(data.stops.length>16&&data.stops[16][0]==='Skyfari East')
assert.ok(Math.abs(length-541.51)<.02)
assert.equal(data.paths.length,206)
assert.equal(data.paving.lanes.length,170)
for(const [i,[,w,bridge,p]] of data.paths.entries()){
 const lane=data.paving.lanes.find(v=>v.id===i)
 assert.equal(Boolean(lane),!bridge,'Raised span painted on ground '+i)
 if(!lane)continue
 assert.equal(lane.width,w)
 assert.equal(lane.p,p)
 for(const [x,z] of p){
   assert.ok(!ZooPaths.clear(x,z,0,data),'Missing at-grade path '+i)
   assert.ok(!data.paving.holes.some(a=>inside(x,z,a.p)),'Way enters water or garden '+i)
 }
}
for(const [material,count] of [['concrete',59],['asphalt',12],['wood',3],['paved',14],['unknown',118]])
 assert.equal(data.paths.filter((_,i)=>ZooPaths.finish(i)===material).length,count,material)
for(const [x,z,h] of data.trees){
 if(!ZooPaths.inCourt(x,z,data)&&!goneTree([x,z]))
   assert.ok(ZooPaths.clear(x,z,Math.min(.39,h*.018),data),'Trunk in lane '+[x,z])
}
assert.ok(ZooPaths.clear(122,188,0,data),'Bus lane')
assert.ok(ZooPaths.inCourt(135,233,data),'Shopfront fork')
for(const i of [144,145,129,146]){
 const path=data.paths[i][3]
 for(let j=1;j<path.length;j++){
   const [a,b]=path[j-1],[c,d]=path[j]
   for(let n=0;n<=50;n++){
     const x=a+(c-a)*n/50,z=b+(d-b)*n/50,s=trailSurface(x,z,H(x,z))
     assert.ok(s&&Math.hypot(s.x-x,s.z-z)<.01,'Blocked Basecamp passage '+[i,x,z])
   }
 }
}
// Official map numbering is sparse and separate from the quick-travel menu.
const markers=ZooSigns.posts.filter(p=>p.id)
assert.equal(markers.map(p=>p.id).join(','),'1,2,3,4,5,6,8,9,10,11,13,14,15,16,17,18,19,20')
for(const p of markers){
 assert.equal(ZooSigns.nearestPost(p.x,p.z),p)
 assert.ok(nearest(p.x,p.z).d<10,'Map location far from any visitor path '+p.id)
 for(const a of p.arms){
   assert.ok((a.labels.length||a.street)&&a.deg>=0&&a.deg<360)
   assert.ok(Math.abs(ZooSigns.relative(a.deg,-a.deg*pi/180))<.001,'Forward arrow')
 }
}
const two=markers.find(p=>p.id===2),four=markers.find(p=>p.id===4)
assert.equal(two.arms[0].labels.join('/'),'Zoo Exit/Outback/Africa Rocks')
assert.equal(two.arms[1].labels.length,0)
assert.equal(four.arms[0].labels.join('/'),'Restrooms/Outback/Africa Rocks')
assert.ok(Math.abs(ZooSigns.relative(four.arms[0].deg,Math.atan2(3.45,9.44)))<1,'Sign 4 misses the right turn')
const board=ZooSigns.readable.find(p=>p.source==='welcome')
assert.equal(board.arms.map(a=>a.labels[0]).join('|'),'Rentals|Rondavel/Restrooms')
const eye={x:150.1,y:H(150.1,254.86)+1.65,z:254.86},face={...board,y:H(board.x,board.z)+1.6}
assert.ok(EarthSight.clear(eye,face,trailSolids,H,board),'Entrance board obstructed')
assert.ok(!EarthSight.clear(eye,face,trailSolids,H),'Entrance board has no contact')
assert.equal(ZooSigns.relative(90,0),90)
assert.equal(ZooSigns.relative(90,pi),-90)
assert.equal(ZooSigns.relative(5,-355*pi/180),10)
assert.equal(ZooSigns.nearestPost(150.84,127.09).arms[0].labels.join('/'),'Outback/Sydney’s Grille/Africa Rocks')
assert.equal(ZooSigns.nearestPost(148.73,-4.18).id,8)
assert.equal(ZooSigns.nearestPost(129.81,228.32).id,5)
assert.ok(ZooSigns.nearestPost(129.81,228.32).arms[0].labels.includes('Rondavel Room'))
// At these junctions the closest centerline belongs to a narrower spur.
// A point inside the wide branch should not slide sideways into the spur.
for(const [x,z] of [[87,39.5],[91,4.5],[96,6.5],[127.5,218],[130,174],[131.5,202.5],[142,-8],[149.5,123],[153.5,250]]){
 const h=H(x,z),foot=trailSurface(x,z,h)
 assert.ok(foot&&Math.hypot(foot.x-x,foot.z-z)<.001,'Unwanted deflection at '+[x,z])
}
// Verify that a new visitor holding forward clears the scanner without
// needing the waypoint steering used for the rest of the route.
const [sx,sz]=route[0], [gx,gz]=data.stops[0][2]
const dx=gx-sx,dz=gz-sz,len=Math.hypot(dx,dz)
assert.ok(Math.abs(Math.atan2(dx,-dz)*180/Math.PI+105.7)<.2)
Object.assign(walker,{x:sx,y:sz,gh:H(sx,sz)})
for(let i=0;i<600;i++){
 const dt=1/30
 EarthMotion.onFoot(walker,dx/len,dz/len,EarthMotion.footSpeed(false),dt)
 EarthMotion.step(walker,dt,trailSurface,Math.hypot(walker.vx,walker.vy)*dt,.5)
}
assert.ok((walker.x-sx)*dx/len+(walker.y-sz)*dz/len>27,'Blocked on the initial walk through the gate')
assert.ok(Math.abs((walker.x-sx)*dz/len-(walker.y-sz)*dx/len)<.7,'Gate pushes player sideways')

// Follow sign 4 as a person would after pressing its Outback button.
// Hold forward, with no automatic steering or position correction.
const forward=four.arms[0].deg*pi/180
const [px,pz]=route[4]
Object.assign(walker,{x:px,y:pz,gh:H(px,pz),vx:0,vy:0})
for(let i=0;i<660;i++){
 const dt=1/30
 EarthMotion.onFoot(walker,Math.sin(forward),-Math.cos(forward),EarthMotion.footSpeed(false),dt)
 EarthMotion.step(walker,dt,trailSurface,Math.hypot(walker.vx,walker.vy)*dt,.5)
}
const nextSign=ZooSigns.nearestPost(walker.x,walker.y,8)
assert.equal(nextSign?.id,5,'Walking forward along the Outback arm of 4 must reach 5')
assert.ok(EarthSight.clear({x:walker.x,y:walker.gh+1.65,z:walker.y},
 {x:nextSign.x,y:H(nextSign.x,nextSign.z)+3.95,z:nextSign.z},trailSolids,H,nextSign),'Cannot see the next number')
console.log('Straight ahead from 4, reached sign 5 within',Math.hypot(nextSign.x-walker.x,nextSign.z-walker.y).toFixed(1),'m')

// Use measured chainage in the model to catch stale turn cues, reversed
// corners or path order changes when a later map export moves a junction.
const bearing=(a,b)=>Math.atan2(b[0]-a[0],a[1]-b[1])*180/Math.PI
for(const [i,meters,change] of [[4,47,89],[40,330,-90],[47,398,-78],[50,457,-74],[54,494,46]]){
 const a=bearing(route[i-1],route[i]),b=bearing(route[i],route[i+1])
 assert.ok(Math.abs(giraffeWalkRoute.meters[i]-meters)<1)
 assert.ok(Math.abs(((b-a+540)%360-180)-change)<2)
}
// Report grade over a running 10 m window. Neither a slope survey nor a
// stroller recommendation can be derived from a smoothed raster alone.
function gradeSample(m){
 const i=giraffeWalkRoute.meters.findIndex(d=>d>=m)
 if(!i)return H(sx,sz)
 const a=route[i-1],b=route[i],t=(m-giraffeWalkRoute.meters[i-1])/(giraffeWalkRoute.meters[i]-giraffeWalkRoute.meters[i-1])
 return H(a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t)
}
const grades=Array.from({length:Math.floor(length)-9},(_,m)=>10*(gradeSample(m+10)-gradeSample(m)))
const peak=Math.max(...grades.map(Math.abs))
assert.ok(Number.isFinite(peak))
console.log('Largest modeled 10 m grade',peak.toFixed(1)+'%, starting at',grades.findIndex(g=>Math.abs(g)===peak),'m')
function walkRoute(points){
 const [x,y]=points[0]
 Object.assign(walker,{x,y,gh:H(x,y),vx:0,vy:0})
 let steps=0,m=0,high=walker.gh,low=high
 for(const [u,v] of points.slice(1)){
   let n=0
   for(;;){
     const dx=u-walker.x,dz=v-walker.y,d=Math.hypot(dx,dz)
     if(d<.09)break
     const dt=1/30
     EarthMotion.onFoot(walker,dx/d,dz/d,EarthMotion.footSpeed(false),dt)
     const stride=Math.hypot(walker.vx,walker.vy)*dt
     m+=EarthMotion.step(walker,dt,trailSurface,stride,.5)
     steps++;high=Math.max(high,walker.gh);low=Math.min(low,walker.gh)
     assert.ok(++n<1700,'blocked walking to '+[u,v]+' near '+[walker.x.toFixed(2),walker.y.toFixed(2)])
   }
 }
 const expected=points.slice(1).reduce((d,[u,v],i)=>d+Math.hypot(u-points[i][0],v-points[i][1]),0)
 assert.ok(Math.abs(expected-m)<Math.min(4,points.length*.1))
 console.log('Route',expected.toFixed(1),'m, walked',m.toFixed(1),'m in',(steps/30).toFixed(1),'s, range',low.toFixed(1),high.toFixed(1))
}
// Walk from existing public ground to each counter and back. Sydney's
// Grill has two approaches. Window service stops outside the staff area.
assert.equal(new Set(ZooVenues.all.map(v=>v.name)).size,18)
assert.equal(ZooVenues.all.filter(v=>v.windowService).length,8)
for(const v of ZooVenues.all){
 const {point,reach,shift,d,name,windowService}=v
 const origin=point(shift,reach),q=nearest(...origin,null,null,true)
 assert.ok(q.d<=q.s.width/2-.32||publicCourts.some(c=>inside(...origin,c.p)),'Disconnected '+name)
 const end=windowService?.46:1.55-d
 const steps=[origin,point(0,.72),point(0,end)]
 walkRoute(steps)
 assert.equal(ZooVenues.at(walker.x,walker.y)?.name,name)
 const [x,z]=point(0,end-.16),limit=trailSurface(x,z,H(x,z))
 assert.ok(limit&&(limit.x-v.x)*v.s+(limit.z-v.z)*v.c>=end-.09,'Crossed counter '+name)
 walkRoute(steps.reverse())
}
for(const [i,n] of [[0,6],[1,10],[2,5]]){
 const v=ZooVenues.street[i]
 const steps=[...route.slice(0,n),v.point(0,v.reach),v.point(0,v.windowService?.45:-2)]
 walkRoute(steps)
 walkRoute(steps.reverse())
}
for(const [u,t] of [[-3.1,4.35],[2.7,4.85]]){
 const ring=Array.from({length:33},(_,i)=>ZooVenues.street[1].point(u+1.52*C(i*pi/16),t+1.52*S(i*pi/16)))
 walkRoute(ring)
 walkRoute(ring.reverse())
}
console.log('18 venues, both directions and terrace chair loops passed')
// Exercise the new barriers on both approaches, with the same motion
// and collision as a visitor. Catch the hill returning over the tunnel.
for(const [x,z,build] of AREA_HOOKS){
 if([radyFalls,sunBearForest,ethiopianHighlands,ridgeEntry,basecamp].includes(build)||(x===-344&&z===345)||(x===-132&&z===287))build()
}
assert.equal(data.stops[25][0],'Rady Falls')
const tunnel=data.paths[110][3].map(([x,z])=>H(x,z))
assert.ok(Math.max(...tunnel)-Math.min(...tunnel)<.5,'Discontinuous floor behind the falls')
for(const [id,start,end] of [[110],[111],[112],[31,3,7],[31,28,33],[17,3,9],[94,3,7],[7,25,29],[131,0,-1],[137],[139],[33,0,6],[189]]){
 const line=data.paths[id][3].slice(start,end)
 walkRoute(line)
 walkRoute(line.reverse())
}
// Reload the polar gallery in host mode. Walk to both slatted seats,
// sit facing the pool, then stand back on the visitor side of the glass.
{
 gameHost={}
 AREA_HOOKS.find(([x,z])=>x===-344&&z===345)[2]()
 const [a,b]=data.water[5][0].slice(9,11),ang=Math.atan2(a[0]-b[0],a[1]-b[1])
 const at=(s,d)=>[b[0]+S(ang)*s-C(ang)*d,b[1]+C(ang)*s+S(ang)*d]
 for(const s of [8.64,11.91]){
   const [x,z]=at(s,2.78),[u,v]=at(s,3.72)
   assert.ok(ZooPaths.inCourt(...at(s,4.57),data),'Gap behind bench')
   assert.ok(!ZooPaths.inCourt(...at(s,-.3),data),'Gallery extends into pool')
   const p=trailSurface(x,z,H(x,z))
   cam.position.set(p.x,p.h+1.65,p.z);roadHeight=p.h;walker.ang=Math.atan2(v-p.z,u-p.x)
   assert.ok(ZooHands.toggleSeat()&&gameHost.seated,'Cannot sit by the polar pool')
   assert.ok(Math.hypot(cam.position.x-u,cam.position.z-v)<.02)
   assert.ok(ZooHands.toggleSeat()&&!gameHost.seated,'Cannot leave gallery bench')
   assert.ok(Math.hypot(cam.position.x-x,cam.position.z-z)<.02)
   const contact=trailSurface(...at(s,.05),p.h),[X,Z]=at(s,0)
   assert.ok((contact.z-Z)*S(ang)-(contact.x-X)*C(ang)>.29,'Passed through the polar window')
 }
 gameHost=null
 console.log('Polar gallery seats, exits and pool barrier passed')
}
// Walk from the southbound gate to the globe, then circle the plinth.
const approach=[[184.6,411.1],[187.9,415.46],[190.6,419.4],[193.2,423.1],[195.2,426],[196.25,428.25]]
const circle=Array.from({length:33},(_,i)=>[196.25+1.85*S(i*pi/16),430.1-1.85*C(i*pi/16)])
for(const points of [approach,circle,data.paths[115][3],data.paths[121][3].slice(-7)]){
 walkRoute(points)
 walkRoute(points.slice().reverse())
}
// Cross the existing globe court, enter through the moving doors,
// visit both displays and retrace the same public route back out.
{
 const [x,z]=Spineless.point(0,0)
 const doors=[...ACTORS].find(({g})=>g.position.x===x&&g.position.z===z&&g.children.length===2)
 assert.ok(doors,'Missing sliding doors')
 lifeCam=cam
 for(const distance of [5,1,-1,-5]){
   const [u,v]=Spineless.point(0,distance)
   cam.position.set(u,H(u,v)+1.65,v)
   doors.brain(doors,0,.08)
   const [left,right]=doors.g.children
   const gap=right.position.x-left.position.x-1.1
   assert.ok(Math.abs(distance)<2?gap>2:Math.abs(gap)<.01,'Door gap at '+distance+' m')
 }
 lifeCam=null
 for(const [u,t] of [[-1.5,0],[1.5,0],[-8.47,-4],[2.13,-5],[0,-14.9]]){
   const [x,z]=Spineless.point(u,t)
   const body={x,y:z,h:H(x,z),rad:.32,vx:0,vy:0,hits:0}
   EarthMotion.contacts(body,trailSolids)
   assert.ok(body.hits,'Missing gallery wall at '+[u,t])
 }
}
const exhibit=[[196.25,431.95],[192.5,434.9],Spineless.point(0,2),Spineless.point(0,-3),
 Spineless.point(-3,-9),Spineless.point(-6,-13.8),Spineless.point(0,-13.8)]
walkRoute(exhibit)
assert.equal(ZooVenues.at(walker.x,walker.y)?.name,'Spineless Marvels')
walkRoute(exhibit.reverse())
assert.ok(!ZooVenues.at(walker.x,walker.y))
console.log('Spineless Marvels gallery and return to the globe passed')
cam.position.set(196.25,89,427)
assert.equal(pushGlobe(),false)
cam.position.z=428.25
assert.equal(pushGlobe(),true)
const stone=[...ACTORS].find(a=>a.g===campGlobe.ball),initial=campGlobe.speed
stone.brain(stone,0,.08)
assert.ok(stone.g.rotation.y>0&&campGlobe.speed<initial)
console.log('Basecamp gate, globe circuit, contact range and spin passed')
console.log('Falls, pool, exhibit approaches and reptile paths walked in both directions')
const cue=(x,z)=>UrbanJungle.cue(giraffeWalkRoute,x,z)
assert.match(cue(...route[0]),/542 m left/)
assert.match(cue(...route[5]),/Urban Jungle at 5/)
assert.match(cue(...route[25]),/At 6/)
assert.match(cue(...route[45]),/At 8.*Sydney/)
assert.match(cue(...route[49]),/past the first left/)
assert.match(cue(...route[50]),/take the left/)
assert.match(cue(...route[52]),/left fork/)
assert.match(cue(...route[54]),/low rail/)
assert.match(cue(...route.at(-1)),/reached.*green name panels/)
assert.match(cue(...data.stops[3][1]),/yellow line/)
walkRoute(route)
walkRoute(route.slice().reverse())
// No return cues on the normal approach. A wrong turn gets directions
// back along the visitor path, following bends rather than cutting across.
const backAt=(x,z)=>UrbanJungle.rejoin(giraffeWalkRoute,x,z)
for(const pos of route)assert.equal(backAt(...pos),null)
assert.equal(backAt(139.51,60.62),null)
assert.equal(backAt(141,12),null)
const wrong=backAt(138.94,7.2)
assert.match(wrong.cue,/Center Street.*17 m.*red 8/)
assert.ok(Math.abs(wrong.deg-bearing([138.94,7.2],[140.95,-.12]))<.01)
// Hold forward once after turning back on Center Street. The street
// curves slightly before the junction, so test this without steering.
Object.assign(walker,{x:138.94,y:7.2,gh:H(138.94,7.2),vx:0,vy:0})
for(let i=0;i<360;i++){
 const dt=1/30,angle=wrong.deg*pi/180
 EarthMotion.onFoot(walker,S(angle),-C(angle),EarthMotion.footSpeed(false),dt)
 EarthMotion.step(walker,dt,trailSurface,Math.hypot(walker.vx,walker.vy)*dt,.5)
}
assert.ok(Math.hypot(walker.x-route[45][0],walker.y-route[45][1])<2,'Forward failed to return to 8')
assert.equal(backAt(walker.x,walker.y),null)
assert.match(cue(walker.x,walker.y),/Sydney/)
assert.match(UrbanJungle.signTip(8),/Urban Jungle.*Sydney/)
for(const [point,index] of [[[138.94,7.2],45],[[119.66,-33.54],47],[[105.13,14.07],49],[[114.43,24.7],49],[[100,33.65],52],[[71.11,19.48],50]]){
 const back=backAt(...point)
 assert.deepEqual(back?.line.at(-1),route[index],'Incorrect rejoin at '+point)
 walkRoute(back.line)
}
assert.ok(ZooSigns.readable.includes(SydneyCourt.panel))
// Walk straight from the preview, then fan out across the open lane
// beside 8. The old centerline gap stopped some of these walks mid-road.
const cafePanel=SydneyCourt.panel,[ax,az]=data.paths[21][3].at(-2)
const headings=[Math.atan2(cafePanel.z-az,cafePanel.x-ax)]
for(let i=0;i<22;i++)headings.push(Math.atan2(-8.1+.25*i-az,139.5-ax))
for(const approach of headings){
 Object.assign(walker,{x:ax,y:az,gh:H(ax,az),vx:0,vy:0})
 for(let i=0;i<330;i++){
  const dt=1/30
  EarthMotion.onFoot(walker,C(approach),S(approach),EarthMotion.footSpeed(false),dt)
  EarthMotion.step(walker,dt,trailSurface,Math.hypot(walker.vx,walker.vy)*dt,.5)
 }
 assert.ok(Math.hypot(walker.x-cafePanel.x,walker.y-cafePanel.z)<10,'Stopped before the café')
 const cafeEye={x:walker.x,y:walker.gh+1.65,z:walker.y}
 for(const side of [-.8,0,.8]){
  const sight={x:cafePanel.x+side*C(cafePanel.angle),z:cafePanel.z-side*S(cafePanel.angle),
    y:H(cafePanel.x,cafePanel.z)+cafePanel.readHeight}
  assert.ok(EarthSight.clear(cafeEye,sight,trailSolids,H,cafePanel),'Landmark blocked on approach')
 }
}
const patioWalk=[[137.5,-15.8],[132.5,-10.7],[130,-10.5],[125,-10.3],[121,-8],[120.89,-4.89],[119,-6],[116,-6],[114,-7],[110.95,-8.2]]
assert.match(cue(120.89,-4.89),/Sydney.*tables/)
walkRoute(patioWalk)
walkRoute(patioWalk.slice().reverse())
// The exact shelf coordinates drive both keyboard use and ray taps. A fitting
// stays on the selected avatar while in the room and never creates a purchase.
{
 const shops=ZooVenues.all.filter(v=>v.shop)
 assert.equal(shops.length,5)
 const model=new T.Group(),body=new T.Group(),headAcc=new T.Group()
 model.userData={kind:'swimmer',body}
 for(const v of shops){
   const hats=v.group.userData.sunHats
   assert.equal(hats.length,6,v.name)
   for(const hat of hats){
     const side=Math.sign(hat.x),[x,z]=v.point(hat.x-side*.85,hat.z)
     const [sx,sz]=v.point(hat.x,hat.z)
     roadHeight=H(x,z)
     cam.position.set(x,roadHeight+1.65,z)
     walker.ang=Math.atan2(sz-z,sx-x)
     assert.ok(ZooHands.use(),v.name+' keyboard fitting')
     ZooHands.carry(model,true)
     const mesh=body.getObjectByName('Shop sun hat')
     assert.ok(mesh?.visible)
     assert.equal(mesh.userData.band.material.color.getHexString(),hat.band.slice(1))
     model.userData.real={s:{visible:true},headAcc}
     ZooHands.carry(model,true)
     assert.equal(mesh.parent,headAcc)
     assert.ok(ZooHands.use())
     assert.ok(!mesh.visible&&!ZooHands.held)
     delete model.userData.real
     assert.ok(ZooHands.tap(new T.Raycaster(cam.position,new V(sx,v.y+1.78,sz).sub(cam.position).normalize())))
     ZooHands.carry(null,false)
     assert.ok(mesh.visible&&mesh.parent===scene)
     cam.position.set(sx+side*v.c*.56,roadHeight+1.65,sz-side*v.s*.56)
     ZooHands.carry(model,true)
     assert.ok(!mesh.visible,'Hat left shop')
     assert.equal(ZooHands.use(),false,'Access through an exterior wall')
   }
 }
 assert.equal(localLayout,null)
 ZooHands.reset()
 console.log('Tried and removed all 30 sun hat displays at five walk-in shops')
}
function reach(x,z,angle){
 roadHeight=H(x,z)
 cam.position.set(x,roadHeight+1.65,z)
 walker.ang=angle
 ZooHands.carry(null,false)
 assert.ok(ZooHands.use(),'Out of reach at '+[x,z])
 return ZooHands.held
}
// Reach from the patio aisle. Jumping, a sip and a seated pose must not
// let another action steal the item or move its resting position.
const drink=reach(120.89,-4.89,Math.atan2(.69,-.74))
assert.equal(drink.kind,'cup')
assert.equal(ZooHands.poseTag(),'zc:0')
ZooHands.reset()
walker.jumps=1
assert.equal(ZooHands.use(),false)
walker.jumps=0
// The touch target is the actual baked mesh. The same ray from farther
// away must leave the prop in place and allow the tap-to-walk fallback.
const patioRay=new T.Raycaster()
function tapProp(p,height){
 scene.updateMatrixWorld(true)
 // The backrest sits behind the seat center. Aim at its middle slat.
 const to=p.g.localToWorld(new V(0,height,p.big?.18:0))
 patioRay.set(cam.position,to.sub(cam.position).normalize())
 return ZooHands.tap(patioRay)
}
cam.position.x+=2
assert.equal(tapProp(drink,.08),false)
cam.position.x-=2
assert.ok(tapProp(drink,.08))
assert.equal(ZooHands.held,drink)
roadHeight=H(120,-5.73)
cam.position.set(120,roadHeight+1.65,-5.73)
walker.ang=pi/2
assert.ok(ZooHands.toggleSeat())
assert.ok(ZooHands.seated&&ZooHands.held===drink)
assert.ok(Math.abs(cam.position.z+5.09)<1e-6)
assert.ok(ZooHands.action())
assert.equal(ZooHands.poseTag(),'zs:6:zc:1150')
clockMs+=580
ZooHands.carry(null,false)
ZooHands.use()
assert.equal(ZooHands.held,drink,'Released cup in middle of sip')
clockMs+=650
assert.ok(ZooHands.stand())
assert.ok(Math.abs(cam.position.z+5.73)<1e-6)
ZooHands.reset()
assert.ok(!ZooHands.held&&drink.rest.distanceTo(drink.g.position)<.001)
// On standing, someone else may have stepped into the original aisle.
assert.ok(ZooHands.toggleSeat())
gameHost={occupied:(x,z,rad)=>Math.hypot(x-120,z+5.73)<rad+.32}
assert.ok(ZooHands.stand())
assert.ok(Math.hypot(cam.position.x-120,cam.position.z+5.73)>.63,'Stood inside a passerby')
gameHost=null
const souvenir=reach(120.89,-4.89,Math.atan2(.69,-.74))
assert.equal(souvenir.kind,'cup')
ZooHands.use()
assert.equal(ZooHands.held,null)
assert.equal(souvenir.g.position.y,H(120,-4)+.8)
const seat=reach(120,-5.73,pi/2)
assert.equal(seat.kind,'chair')
assert.equal(ZooHands.poseTag(),'zh:6')
assert.equal(seat.body.active,false)
ZooHands.use()
assert.equal(ZooHands.held,seat,'Chair placed inside table')
walker.ang=-pi/2
ZooHands.use()
assert.equal(ZooHands.held,null)
assert.equal(seat.body.active,true)
assert.ok(tapProp(seat,.76),'Cannot tap the backrest after moving a chair')
assert.equal(ZooHands.seated,true)
assert.ok(ZooHands.stand())
assert.ok(Math.abs(cam.position.z+5.73)<.001)
const contact=trailSurface(120,-6.32,H(120,-6.32))
assert.ok(Math.abs(contact.z+5.97)<.01,'Moved chair can be walked through')
assert.equal(trailSurface(120,-5.38,H(120,-5.38)).z,-5.38,'Invisible contact at old chair position')
console.log('Patio, return paths, movable chairs and tabletop cup passed')
// The visitor layer has a large world offset. Exercise a handoff in metres
// and check that a remote placement never writes into this device's layout.
{
 const layer=new T.Group(),model=new T.Group()
 layer.position.x=-200000;layer.add(model);model.userData.kind='swimmer'
 const peer={model,l:1},a=-pi/2
 const z=-5.95,support=H(120,z),home=seat.rest.clone()
 const before=JSON.stringify(localLayout)
 model.position.set(200120,support+1.2,z)
 function receive(tag,age=12){
   const fit=ZooHands.peerPose(model.userData,tag,age,peer)
   if(fit)fit(model,a)
   ZooHands.releasePeers()
 }
 for(const tag of ['zh:25','zh:-1','zc:1151','zs:6:zh:6','zd:6:120000:-5950:-1571']){
   receive(tag)
   assert.equal(seat.body.active,true)
   assert.equal(seat.rest.distanceTo(home),0)
   assert.ok(!seat.owner&&!drink.owner)
 }
 receive('zh:6')
 assert.equal(seat.owner,peer)
 assert.equal(seat.body.active,false)
 assert.ok(Math.abs(seat.g.position.z-z+ZooCarry.reach)<1e-5)
 assert.ok(Math.abs(seat.g.position.y-support-ZooCarry.lift)<1e-5)
 assert.equal(tapProp(seat,.76),false,'Took a chair out of another player’s hands')
 receive('zh:6',9500)
 assert.ok(!seat.owner&&seat.body.active)
 assert.equal(seat.g.position.distanceTo(home),0,'Disconnected player left a floating chair')
 receive('zh:6')
 receive('zd:6:140000:-2000:0')
 assert.equal(seat.rest.distanceTo(home),0,'Long-range placement accepted')
 receive('zh:6')
 receive('zd:6:120000:-5950:-1571')
 assert.ok(!seat.owner&&seat.body.active)
 assert.ok(Math.abs(seat.rest.z+6.8)<.001)
 assert.equal(JSON.stringify(localLayout),before,'Peer edited the saved layout')
 const shared=seat.rest.clone()
 receive('zd:6:120000:-5750:-1571')
 assert.equal(seat.rest.distanceTo(shared),0,'Accepted a placement without a new pickup')
 receive('zc:100')
 assert.ok(drink.owner===peer)
 receive('')
 assert.ok(!drink.owner&&drink.g.position.distanceTo(drink.rest)<.001)
 const held=reach(120.89,-4.89,Math.atan2(.69,-.74))
 assert.equal(held,drink)
 receive('zc:0')
 assert.ok(!drink.owner&&ZooHands.held===drink,'Duplicate pickup stole a held cup')
 ZooHands.use()
 assert.deepEqual(localLayout[seat.id],JSON.parse(before)[seat.id],'A later save copied the other player’s chair')
 ZooHands.reset()
 console.log('Shared grip, release, collision, expired and malformed poses and save isolation passed')
 }
assert.equal(nearest(sx,sz).d,0)
// Walk off the mapped centerline to a real reading position, then
// walk back. The inclined tray and the low rail must both stop a run.
const tray=ZooSigns.readable.find(p=>p.source==='giraffe')
assert.ok(tray&&tray.readHeight<1.2)
const across=[Math.sin(tray.angle),Math.cos(tray.angle)]
for(const [x,z,clearance] of [[tray.x,tray.z,.55],[44,75.54,.36],[52,71.26,.36],[65,64.61,.36],[55,69.66,.36],[64,65.1,.36],[28,83.9,.38]]){
 const [dx,dz]=across
 const foot=(d)=>[x+dx*d,z+dz*d]
 const start=foot(4.7)
 assert.ok(inside(...foot(1),data.giraffeApron))
 assert.ok(!inside(...foot(-.85),data.giraffeApron))
 Object.assign(walker,{x:start[0],y:start[1],gh:H(...start),vx:0,vy:0})
 for(const way of [-1,1]){
   for(let i=0;i<45;i++){
     const dt=1/30
     EarthMotion.onFoot(walker,dx*way,dz*way,4.2,dt)
     EarthMotion.step(walker,dt,trailSurface,Math.hypot(walker.vx,walker.vy)*dt,.5)
     const dist=(walker.x-x)*dx+(walker.y-z)*dz
     assert.ok(dist>=clearance-.05,'Crossed rail near '+[x,z,dist])
   }
   const d=Math.hypot(walker.x-x,walker.y-z)
   if(way===-1)assert.ok(d<clearance+.2,'Blocked approach near '+[x,z,d])
   else assert.ok(d>4.5,'Cannot return to loop')
 }
}
for(const p of [[37,81],[54.6,72],[70,65.3]])assert.ok(!inside(...p,GIRAFFE_RANGE),'Animal on viewing strip')
for(const p of [[40,89.5],[51.5,88.5],[58.5,76],[GiraffeView.eastPole.x+2.65,GiraffeView.eastPole.z-.48],[68,74]])assert.ok(inside(...p,GIRAFFE_RANGE),'Animal starts outside yard')
for(const [x,z] of data.blocks[14][0])assert.ok(!inside(x,z,GIRAFFE_RANGE),'Roaming route enters barn')
for(const [x,z] of GiraffeView.rim)assert.ok(!inside(x,z,GIRAFFE_RANGE),'Roaming route reaches retaining edge')
assert.ok(GIRAFFE_FEEDERS.length===3&&GIRAFFE_FEEDERS.every(({x,z})=>inside(x,z,GIRAFFE_RANGE)),'Lost a feeder')
console.log('Visitor apron, sign and rail contacts, return walk and animal boundary passed')
// Seed only this test crowd. Exercise their actual stepping code through a
// change of grade and require continuous steps on public ground.
let rng=194
Math.random=()=>((rng=rng*16807%2147483647)/2147483647)
lifeCam=cam
cam.position.set(128.21,H(128.21,167.26)+1.65,167.26)
ZooVisitors.build()
const parties=[...ACTORS].filter(a=>a.g.userData.people?.[0]?.root)
assert.equal(parties.length,7)
const crowd=parties.flatMap(a=>a.g.userData.people)
const prev=new Map()
let ascent=0,distance=0
for(let frame=0;frame<210;frame++){
 clockMs+=1000/30
 for(const a of parties)a.brain(a,clockMs/1000,1/30)
 for(const p of crowd){
   if(!p.live)continue
   const {x,z,y}=p,old=prev.get(p)
   assert.equal(y,H(x,z))
   assert.ok(!ZooPaths.clear(x,z,-.247*p.scale,data)&&!inside(x,z,data.garden))
   if(old){
     const step=Math.hypot(x-old.x,z-old.z)
     assert.ok(step<=2/30,'Visitor jumped '+step+' m')
     distance+=step;ascent+=Math.abs(y-old.y)
   }
   prev.set(p,{x,z,y})
 }
}
assert.ok(distance>35&&ascent>.25,'Insufficient walking on grades '+[distance,ascent])
const guest=crowd.find(p=>p.live&&p.root.visible&&!p.wave)
assert.ok(guest&&ZooVisitors.occupied(guest.x,guest.z,.29))
assert.ok(ZooVisitors.greet(guest))
assert.ok(guest.wave>clockMs/1000&&guest.group.userData.stop>0)
// A group approaching someone standing still on a 3 m footway should
// pass them, never jump to the other side or walk through the player.
{
const group2=parties.find(a=>a.g.userData.people.length===2)
const u=group2.g.userData
const lane=segments.find(s=>s.x===98.2&&s.z===247.35)
assert.equal(lane.width,3)
for(const p of crowd)p.live=false
const at=d=>[lane.x+lane.a*d/lane.l,lane.z+lane.b*d/lane.l]
Object.assign(u,{seg:lane,dir:1,t:3/lane.l,off:0,v:1.22,stop:0,stalled:0,watch:null,target:null,photo:null,point:false})
for(const [i,p] of u.people.entries()){
 const [x,z]=at(3-i*.72)
 Object.assign(p,{live:true,x,z,y:H(x,z),wave:0})
}
group2.g.position.set(u.people[0].x,u.people[0].y,u.people[0].z)
const [ax,az]=at(8)
cam.position.set(ax,H(ax,az)+1.65,az)
const dx=lane.a/lane.l,dz=lane.b/lane.l
assert.equal(ZooVisitors.near(cam.position,-dx,-dz),null,'Greeting beyond earshot')
Math.random=()=>.99
let closest=10,saw=false,tapped=false
for(let i=0;i<285;i++){
 clockMs+=1000/30;group2.brain(group2,clockMs/1000,1/30)
 if(i<105&&ZooVisitors.near(cam.position,-dx,-dz)){
   saw=true
   if(!tapped){
     scene.updateMatrixWorld(true)
     walker.ang=Math.atan2(-dz,-dx)
     const target=u.people[0].root.localToWorld(new V(0,1.24,0))
     patioRay.set(cam.position,target.sub(cam.position).normalize())
     tapped=ZooHands.tap(patioRay)
     if(tapped){
       assert.equal(crowd.filter(p=>p.wave>clockMs/1000).length,1,'Group greeting')
       assert.ok(ZooHands.poseTag().startsWith('zw:'))
     }
   }
 }
 for(const p of u.people)closest=Math.min(closest,Math.hypot(p.x-ax,p.z-az))
}
assert.ok(saw&&tapped,'Cannot greet a passerby by tapping')
assert.equal(ZooHands.poseTag(),'')
assert.ok(closest>.58,'Cut through the player '+closest)
for(const p of u.people)assert.ok((p.x-ax)*dx+(p.z-az)*dz>2,'Group unable to pass')
console.log('Narrow path passing clearance '+closest.toFixed(2)+' m')
}
console.log('Patio actions and '+prev.size+' visitors passed, '+distance.toFixed(1)+' m walked, '+ascent.toFixed(1)+' m change in elevation')
// Run the opening browse and its return to walking on the actual yard grade.
{
 const f=GIRAFFE_FEEDERS.find(f=>f.x===GiraffeView.eastPole.x&&f.z===GiraffeView.eastPole.z)
 const a=[...ACTORS].find(a=>a.g===f.busy)
 assert(a,'No animal at the east basket')
 // In the 42:19 pan the feeder appears beside the adult's torso, not
 // over its centre. Measure separation across the sight line in metres.
 const dx=f.x-66.28,dz=f.z-62.73
 const across=((a.g.position.x-f.x)*dz-(a.g.position.z-f.z)*dx)/Math.hypot(dx,dz)
 assert(across>1.5,'Giraffe hidden behind feeder pole')
 assert(insideBy(a.g.position.x,a.g.position.z,GIRAFFE_RANGE,1.5),'Feeding pose outside yard')
 const g=a.g,u=g.userData
 const tongue=u.head.children.find(c=>c.isMesh&&c.geometry.type==='TubeGeometry')
 let contacts=0,prevHead,prevNeck
 a.seed=.55
 for(let j=1;j<=650;j++){
   lifeClock=j*.05
   a.brain(a,lifeClock,.05)
   if(tongue.visible&&tongue.scale.z>.99){
     const tip=tongue.localToWorld(tongue.geometry.parameters.path.getPoint(1))
     const dy=tip.y-(f.y-4.6+4.353)
     assert.ok(((tip.x-f.x)**2+(tip.z-f.z)**2)/(.348**2)+(dy/.22)**2<1,'Missed east basket')
     contacts++
   }
   if(j>599&&j<625){
     assert.ok(Math.abs(u.head.rotation.x-prevHead)<.12,'Head jump leaving basket')
     assert.ok(Math.abs(u.neck.rotation.x-prevNeck)<.12,'Neck jump leaving basket')
   }
   prevHead=u.head.rotation.x;prevNeck=u.neck.rotation.x
 }
 assert(contacts>=8)
 assert(!tongue.visible&&!f.busy,'Feeder was not released')
 console.log('East yard feeding and release passed, '+contacts+' tongue contact samples')
}
{
 const top=yardGround(68.5,85.5)
 giraffeSandMound()
 assert.equal(YARD_MOUNDS.length,1)
 assert.equal(yardGround(68.5,85.5),top)
 assert.equal(new Set(YARD_SOLIDS.map(q=>q.join(','))).size,YARD_SOLIDS.length)
 const builds=AREA_HOOKS.filter(([x,z])=>x===8&&z===388)
 assert(builds.some(([,,f])=>f===tigerTrail))
 const before=new Set(ACTORS)
 for(const [,,build] of builds)build()
 const tiger=[...ACTORS].find(a=>!before.has(a)&&a.g.userData.head?.userData.jaw)
 assert(tiger)
 const g=tiger.g,p=g.position
 assert(trunkGap(p.x,p.z)>1.4,'Tiger spawns inside a rock or trunk')
 for(const leg of g.userData.legs){
   const sole=leg.localToWorld(new V(0,-.62,.042))
   const gap=sole.y-H(sole.x,sole.z)
   assert(Math.abs(gap)<.07,'Tiger paw on hillside '+gap)
 }
 console.log('Giraffe mound and tiger hillside passed')
}
{
 const sign=giraffeWalkRoute.line.at(-1).slice()
 const stops=data.stops.map(s=>s.slice())
 habitatArrivals(stops)
 const views=stops.filter(s=>Number.isFinite(s[3]))
 assert.equal(views.length,15)
 assert.equal(new Set(views.map(s=>s[0])).size,views.length)
 for(const [name,[x,z],[u,v],tilt] of views){
   const n=nearest(x,z,null,name==='Eagle Trail'?name:null)
   assert(Math.hypot(n.X-x,n.Z-z)<.05,'Off trail '+name)
   const foot=trailSurface(n.X,n.Z,n.Y)
   assert(foot&&Number.isFinite(foot.h)&&Math.hypot(foot.x-n.X,foot.z-n.Z)<.01,'Obstructed '+name)
   assert(Math.abs(tilt)<.4&&Math.hypot(u-x,v-z)>2,'Invalid view '+name)
 }
 assert.deepEqual(giraffeWalkRoute.line.at(-1),sign)
 assert.notDeepEqual(stops[4][1],sign)
 const walls=()=>[...trailSolids.solids.values()].reduce((n,a)=>n+a.length,0)
 catYard(densePoly(OKAPI_YARD))
 const count=walls(),yards=yardWindows.size
 catYard(densePoly(OKAPI_YARD))
 assert.equal(walls(),count)
 assert.equal(yardWindows.size,yards)
 console.log('15 clear public trail views, original sign route and repeat exhibit walls passed')
}

`)
vm.runInNewContext(program.join('\n;\n'),context,{timeout:30000})


// Keep the planning link, six comparisons, and source captures in step with the game.
const script=file=>read(file).toString().match(/<script>([\s\S]*?)<\/script>/)[1]
const nodes={}
function node(){
 return {options:[],children:[],style:{setProperty(){}},append(child){this.children.push(child)},
   setAttribute(key,val){this[key]=String(val)}}
}
const element=id=>nodes[id]??=node()
const dom={document:{getElementById:element,createElement:node},location:{hash:'',search:'?walk=giraffes'},history:{replaceState(){}},URLSearchParams}
element('minutes').value='60'
vm.runInNewContext(script('zoo.html'),dom)
assert.equal(element('choices').children.length,6)
assert.equal(element('explore3d').href,'./?place=zoo&stop=0')
assert.match(element('walking').textContent,/14 min/)
vm.runInNewContext(script('docs/zoo/index.html'),{...dom})
const choices=element('places').children
assert.equal(choices.length,6)
assert.match(read('docs/zoo/index.html').toString(),/place=zoo&amp;sign=8/)
assert.equal(context.data.stops[8][0],'Tiger')
for(const b of choices){
 b.onclick()
 assert.equal(b['aria-pressed'],'true')
 assert.equal(choices.filter(x=>x['aria-pressed']==='true').length,1)
 for(const [id,directory] of [['old','before'],['new','after']]){
   assert.ok(element(id).src.startsWith(directory+'/'))
   assert.equal(read('docs/zoo/'+element(id).src).readUInt16BE(),0xffd8)
 }
}

// Exercise just the yard hooks with the WebGL fence enabled. Each batch must
// unload with its tile, leaving the same three custom surfaces on the scene.
vm.runInContext(`{
 const AREA_HOOKS=[],cpu=false
 ${read('wild-walk/habitats/giraffe-yard.js')}
 const terrain=()=>{}
 ${part('function buildTile(','// The trail is surveyed')}
 bake(scene)
 const baseline=scene.children.length
 const yard={x:40,z:60,objects:AREA_HOOKS.map(q=>q[2])}
 let retained,vertices
 for(let visit=0;visit<4;visit++){
   buildTile(yard)
   assert(yard.mesh&&yard.mesh.material===tileMaterial,'Missing batched giraffe yard')
   const count=yard.mesh.geometry.attributes.position.count
   if(!visit)vertices=count
   assert.equal(count,vertices,'Lost or duplicated static parts on return')
   scene.remove(yard.mesh);yard.mesh.geometry.dispose();yard.mesh=null
   const live=scene.children.slice(baseline)
   assert.equal(live.length,3,'Only the fence mesh, shade sail and mound should persist')
   if(!visit)retained=live
   live.forEach((mesh,i)=>assert.equal(mesh,retained[i]))
 }
 console.log('Giraffe yard retained only three custom surfaces after four visits')
}`,context)
