// Shared physical scene for walking tests, with streamed habitat barriers
// optionally installed across the whole park.
const assert=require('node:assert/strict'),fs=require('node:fs')
const read=f=>fs.readFileSync(__dirname+'/../'+f)
const walk=read('wild-walk/walk.js').toString()
function part(a,b) {
 const from=walk.indexOf(a),to=walk.indexOf(b,from)
 assert.ok(from>=0&&to>from,a)
 return walk.slice(from,to)
}
module.exports=function zooScene(full=false,{foliage=false}={}){
const context={full,data:JSON.parse(read('wild-walk/map.json')),heights:new Uint16Array(read('wild-walk/ground.bin').buffer.slice(0)),console:{warn(){},log:console.log},assert}
const program=['js/earth-motion.js','js/earth-sight.js',...['three','letters','sydney','path-grades','path-monkey','bashor','elevators','paths','path-levels','path-decks','path-verges','path-courts','path-sabertooth','urban','plaza','wayfinding','venue-decor','venues','landmarks','giraffe-view','areas','path-reptile','path-hippo','path-lagoon','path-gates','path-rondavel','life','path-kopje','visitors','habitats/giraffe-yard','entry','path-treetops','path-skyfari','path-basecamp','path-canopies','path-woods','path-plunge','marvels','grounds','visuals','carry','hands'].map(s=>'wild-walk/'+s+'.js')].map(f=>read(f).toString())
program.push(`const T=THREE,V=T.Vector3,scene=new T.Scene(),pi=Math.PI,tau=2*pi,C=Math.cos,S=Math.sin,cpu=true
const document={getElementById:()=>null},cam=new T.PerspectiveCamera(),guide={open:false},skyRide=null
let current={bridge:false}
let clockMs=1,localLayout=null
const localStorage={setItem(k,v){if(k==='zooHands1')localLayout=JSON.parse(v)}}
const performance={now:()=>clockMs}
let roadHeight=0,spawnCheck=false,signTurn=null
const segments=[],tiles=new Map(),r={shadowMap:{}}
let gameHost=null
const giraffeWalkRoute=UrbanJungle.connect(data)
`,part('let seed=','let yaw=0'),part('function H(','function terrain('),part('function block(','const pendingTiles'),part('function pathways(','let spawnCheck='),
`const publicCourts=data.paving.courts.slice()
ZooVenues.connect(data,ZooPaths.polygon);gradeRadyPassage();globeCourt();Spineless.connect()
ZooGrades.apply(data,heights,H);pathways()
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
ZooPaths.build();exhibitDetails();ZooPlaza.build()
${foliage?'canopy=()=>{};makeFoliage()':'visitorGardens()'}
ZooSigns.build();ZooHands.build()`,part(' for(const [x,z,h] of data.trees){',' for(let [i,a] of data.blocks.entries())'),
`for(const [i,building] of data.blocks.entries()){
 if(!data.booths.some(p=>p[0][0]===building[0][0][0]&&p[0][1]===building[0][0][1]))structure(i,building)
}
waterAndFences()
for(const [x,z,build] of AREA_HOOKS){
 if(full||ZooVenues.at(x,z,18)||giraffeWalkRoute.line.some(([u,v])=>Math.hypot(x-u,z-v)<65))build()
}
`)
return {read,part,context,program}
}
