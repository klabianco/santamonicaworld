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
const program=['js/earth-motion.js','js/earth-sight.js',...['three','letters','urban','plaza','wayfinding','landmarks','giraffe-view','areas','life','habitats/giraffe-yard','entry','grounds','visuals'].map(s=>'wild-walk/'+s+'.js')].map(f=>read(f).toString())
program.push(`const T=THREE,V=T.Vector3,scene=new T.Scene(),pi=Math.PI,tau=2*pi,C=Math.cos,S=Math.sin,cpu=true
const segments=[],tiles=new Map(),r={shadowMap:{}},gameHost=null
const giraffeWalkRoute=UrbanJungle.connect(data)
`,part('let seed=','let yaw=0'),part('function H(','function terrain('),part('function block(','const pendingTiles'),part('function pathways(','let spawnCheck='),
`pathways();exhibitDetails();ZooPlaza.build();visitorGardens();ZooSigns.build()`,part(' for(const [x,z,h] of data.trees){',' for(let [i,a] of data.blocks.entries())'),
`for(const [i,building] of data.blocks.entries()){
 if(!data.booths.some(p=>p[0][0]===building[0][0][0]&&p[0][1]===building[0][0][1]))structure(i,building)
}
waterAndFences()
for(const [x,z,build] of AREA_HOOKS){
 if(giraffeWalkRoute.line.some(([u,v])=>Math.hypot(x-u,z-v)<65))build()
}
const {line:route,length}=giraffeWalkRoute
// A stop is a quick-travel index, distinct from a red map location.
assert.equal(data.stops[0][0],'Main Entrance')
assert.equal(data.stops[4][0],'Giraffe')
assert.ok(data.stops.length>16&&data.stops[16][0]==='Skyfari East')
assert.ok(Math.abs(length-541.51)<.02)
assert.equal(data.paths.length,206)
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
 assert.ok(Math.abs(length-m)<4)
 console.log('Route',length.toFixed(1),'m, walked',m.toFixed(1),'m in',(steps/30).toFixed(1),'s, range',low.toFixed(1),high.toFixed(1))
}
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
for(const p of [[40,89.5],[51.5,88.5],[58.5,76],[56,88],[68,74]])assert.ok(inside(...p,GIRAFFE_RANGE),'Animal starts outside yard')
for(const [x,z] of data.blocks[14][0])assert.ok(!inside(x,z,GIRAFFE_RANGE),'Roaming route enters barn')
for(const [x,z] of GiraffeView.rim)assert.ok(!inside(x,z,GIRAFFE_RANGE),'Roaming route reaches retaining edge')
assert.ok(GIRAFFE_FEEDERS.length>=2&&GIRAFFE_FEEDERS.every(({x,z})=>inside(x,z,GIRAFFE_RANGE)),'Lost a feeder')
console.log('Visitor apron, sign and rail contacts, return walk and animal boundary passed')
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
for(const b of choices){
 b.onclick()
 assert.equal(b['aria-pressed'],'true')
 assert.equal(choices.filter(x=>x['aria-pressed']==='true').length,1)
 for(const [id,directory] of [['old','before'],['new','after']]){
   assert.ok(element(id).src.startsWith(directory+'/'))
   assert.equal(read('docs/zoo/'+element(id).src).readUInt16BE(),0xffd8)
 }
}
