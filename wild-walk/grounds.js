// Lidar trunks crossing the Cape Fynbos pool, highland overlook and
// Sun Bear viewing wall. Exclude them from collision and vegetation together.
// The former 5.9 m trunk at the East terminal went through the cabin.
// [-43,-12] stood where the vervet yard was built in 2017. The tree list dates from 2014.
// So do [88,-149] and [88,-146], on the bateleur aviary.
// [81,323] stood in front of the crocodile's bank on Tiger Trail (its yard is our estimate).
// [44,307] and [47,312] stood in the pygmy hippo's pool and beach (its yard is our estimate).
GONE_TREES.push([44,307],[47,312],[81,323],[-43,-12],[88,-149],[88,-146],[-101,121],[-104,108],[71,-90],[68,-96],[-38,172],[200,384])
// The orangutans' slope is open grass in the aerial photo. Three trees stay.
GONE_TREES.push([32,212],[17,216],[29,218],[32,218],[37,218],[27,222],[35,222],[40,222],[22,226],[41,227],[44,228],[14,235],[25,235],[31,234],[37,235],[43,236],[49,235],[27,240],[41,238],[45,239])

function structure(i,a){
 if(i===1||i===2)return // Skyfari roofs and ramps use a single frame
 if(i===65)return // the covered exit and turnstiles are in ZooPlaza
 if(i===data.tower)return // permanent, working tower built with the footways
 if(i===82)return Spineless.build(a)
 if(i===84)return Spineless.buildCool(a)
 // Airborne returns on the exposed rear half are below the neighboring
 // trees. Preserve the outline and the green finishes seen from path 123.
 if(i===85)return block([a[0],92.36,[78,116,89],false])
 // The old estimate included the tops of the trees. The service roof
 // behind the Desert Dunes viewing rail sits below the steel canopy.
 if(i===89)return block([a[0],89.48,[168,131,96],false])
 if([4,9,10,36,44,50].includes(i))return
 if(i===0)return reptileHouse(a)
 if(i===35)return koalaCenter(a)
 if(i===19)elephantOdyssey()
 if(i===52){eagleTrail();africanPlains()}
 if(i===108)owensAviary()
 if(i===107)return parkerAviary(a)
 if(i===54)return leopardCage(a,false)
 if(i===55)return leopardCage(a,true)
 if(i===111)swampMonkeys()
 if(i===18)elephantOdysseyCats()
 if(i===6)scrippsAviary(a)
 if(i===116)return capeFynbos(a)
 if(i===39)return gorillaTropics(a)
 if(i===112)return polarBearPlunge(a)
 if(i===113)return // pitched roofs and glazing use the same frame as the gallery
 const venue=ZooVenues.byBlock.get(i)
 if(venue)return ZooVenues.build(venue,i)
 let [p,y,c]=a
 let cut=data.openings.find(o=>o[0]===i)
 if(cut){
 if(!cut[1].length)return
 let level=Math.max(y,...p.map(([x,z])=>H(x,z)+3.7))
 for(let q of cut[1])block([q,level,c,false])
 roof(p,level,c)
 }else if(data.cages.includes(i)){
 let level=Math.max(y,...p.map(([x,z])=>H(x,z)+7)),center=p.reduce((r,v)=>r.map((a,j)=>a+v[j]/p.length),[0,0])
 for(let j=1;j<p.length;j++){
 let [x,z]=p[j-1],[u,v]=p[j]
 L(scene,'#485e54',[x,level,z],[u,level,v],.085)
 if(nearest(x,z).d>1.65)L(scene,'#485e54',[x,H(x,z),z],[x,level,z],.09)
 L(scene,'#636960',[x,level,z],[center[0],level+3,center[1]],.045)
 }
 }else block(a)
}
function roof(p,y,c){
 let s=new T.Shape(p.map(([x,z])=>new T.Vector2(x,-z))),g=new T.ExtrudeGeometry(s,{depth:.29,bevelEnabled:false})
 g.rotateX(-pi/2);g.translate(0,y-.29,0)
 add(scene,g,new T.Color(...c.map(v=>v/255)).convertSRGBToLinear(),0,0,0,1,1,1)
}
// The water build uses the map seed. The living flock is created later by its
// tile hook, so retain only starts and colours here, never a second set of birds.
const lagoonStarts=[]
const lagoonIsland={x:102,z:266.7,rx:5.25,rz:2.54,ry:.49,offset:-.19}
function waterAndFences(){
 lagoonStarts.length=0
 for(let [p,y] of data.water){
 const marsh=p===data.water[3][0]?data.marshPools:null
 const outline=poly=>new T.Shape(poly.map(([x,z])=>new T.Vector2(x,-z)))
 const shape=marsh?marsh.map(outline):outline(p)
 const geo=new T.ShapeGeometry(shape)
 geo.rotateX(-pi/2)
 if(!cpu&&p===data.water[5][0])ZooPlunge.water(shape,y)
 else if(!cpu&&p===data.water[7][0]){
   // Include the glass-facing sides so the pool reads as water from the
   // lower walkway, where visitors see almost directly through the side.
   const surface=new T.ExtrudeGeometry(shape,{depth:1.74,bevelEnabled:false})
   surface.rotateX(-pi/2);surface.translate(0,y-1.74,0)
   const water=new T.MeshBasicMaterial({color:'#32b8b7',transparent:true,opacity:.49,depthWrite:false})
   scene.add(new T.Mesh(surface,water))
 }else if(!cpu&&(marsh||p===data.water[2][0])){
   // Let visitors see the submerged bodies below the surface.
   geo.translate(0,y,0)
   scene.add(new T.Mesh(geo,new T.MeshBasicMaterial({color:marsh?'#295e50':'#38999b',transparent:true,opacity:marsh ? .76 : .51,depthWrite:false,side:T.DoubleSide})))
 }else add(scene,geo,p===data.water[7][0]?'#38b9b1':'#409897',0,y,0,1,1,1)
 let x=p.reduce((s,v)=>s+v[0]/p.length,0),z=p.reduce((s,v)=>s+v[1]/p.length,0)
 for(let j=0;j<95;j++){
 let X=x+R()*30-15,Z=z+R()*24-12
 if(inside(X,Z,p)){
   // Keep the map's random sequence even when the ripple falls in the walk.
   const color=pick(['#6cb4a9','#75bdba','#337f83']),width=.16+R()*.54
   if(!marsh||marsh.some(pool=>insideBy(X,Z,pool,width/2)))Q(scene,color,X,y+.015,Z,width,.008,.035)
 }}
 if(p===data.water[4][0]){
 const bank=lagoonIsland
 B(scene,'#caaa80',bank.x,y+bank.offset,bank.z,bank.rx,bank.ry,bank.rz,round)
 // Keep the original 26 candidate rolls, including the 14 unused slots.
 for(let i=0;i<26;i++){
   const X=96+R()*15,Z=268+R()*4.8
   if(!inside(X,Z,p))continue
   const yaw=R()*6.28,pink=pick(['#f58273','#ff9f89','#ffa996','#e97968'])
   if(i<12)lagoonStarts.push([X,Z,yaw,pink])
 }
 for(let i=3;i<=6;i++)barrier(p[i],p[i+1],'board')}
 bake(scene)
 }
 for(let [kind,p] of data.rails){
 if(p===data.rails[18][1]){giraffeRail(p);p=p.slice(4)}
 if(p===data.rails[0][1]||p===data.rails[22][1]){
   for(const [a,b] of ZooPaths.wallSpans(p,data)){
     // The same retaining wall forms two rock passages behind the
     // splash pad. ZooWoods owns those sections and their contacts.
     if(p===data.rails[22][1]&&typeof ZooWoods!=='undefined'&&ZooWoods.wall(a,b))continue
     barrier(a,b,kind)
   }
 }else for(let j=1;j<p.length;j++)barrier(p[j-1],p[j],kind)
 if(parts.length)bake(scene)}
}
function barrier([x,z],[u,v],kind){
 let dx=u-x,dz=v-z,len=Math.hypot(dx,dz),n=Math.ceil(len/2.55)
 for(let j=0;j<n;j++){
 let X=x+dx*j/n,Z=z+dz*j/n,U=X+dx/n,V=Z+dz/n,Y=H(X,Z),W=H(U,V)
 if(nearest((X+U)/2,(Z+V)/2).d<.71)continue
 const thin=kind==='fence'||kind==='board'
 const height=({fence:1.32,board:1.07,wall:1.74})[kind]??.84
 EarthMotion.wall(trailSolids,X,Z,U,V,Math.min(Y,W)-.1,Math.max(Y,W)+height,thin?.065:.18)
 if(thin){
 let y=kind==='board'?1.07:1.32
 L(scene,'#554535',[X,Y-.1,Z],[X,Y+y,Z],.069)
 for(let h of [.39,.71,y])L(scene,h===y?'#996a41':'#57594b',[X,Y+h,Z],[U,W+h,V],h===y?.063:.025)
 }else{
 let h=kind==='wall'?1.74:.84
 Q(scene,'#af9474',(X+U)/2,(Y+W)/2+h*.38,(Z+V)/2,.36,h*1.24+Math.abs(Y-W),len/n+.05).rotation.y=Math.atan2(dx,dz)
 }}}
function skyfari(){
 const route=data.tram,{spans,total}=ZooSkyfari.line(route)
 for(let j=1;j<route.length;j++){
   const {point}=spans[j-1]
   for(let s of [-1,1])for(let k=0;k<12;k++)L(scene,'#424c48',point(k/12,s),point((k+1)/12,s),.043)
   if(spans[j])ZooSkyfari.tower(spans[j-1],spans[j])
   bake(scene)
 }
 // Twelve departures in flight per side. Replace the scheduled scenery
 // cabin with the passenger cabin whenever that departure has players.
 const speed=2.25,length=total-4,interval=Math.ceil(length/speed/12)
 for(let i=0;i<24;i++){
 let g=group(scene),s=i%2?1:-1
 ZooSkyfari.cabin(g)
 // Riders: most cabins carry one to three visitors sitting on the benches, heads and shoulders above the rim. Guess: how
 // full the cabins run.
 const shirts=['#d9534f','#f0c05a','#5b8bd0','#ffffff','#6aa36f','#2f3640','#e58bb5'],skins=['#f1c9a5','#c68e63','#8d5a3b','#e8b48f']
 for(let k=0;k<[0,1,2,2,3,1][i%6];k++){const x=k===1?.31:-.31,z=k<2?.51:-.51
   Q(g,shirts[(i*3+k)%7],x,-1.79,z,.36,.42,.22)
   B(g,skins[(i+k)%4],x,-1.43,z,.11,.13,.11,round)
   B(g,['#2a211b','#5a3b22','#c9a86a','#111'][(i*5+k)%4],x,-1.37,z-.02,.115,.08,.115,round)}
 bake(g)
 const sw=i*1.7
 moving.push(t=>{
 const slot=Math.floor(ZooRides.now/interval)-Math.floor(i/2)
 const departure=slot*interval,travel=(ZooRides.now-departure)*speed
 g.visible=travel<length&&!ZooRides.occupied(s>0?'e':'w',departure)
 if(!g.visible)return
 const d=s>0?2+travel:total-2-travel
 let span=spans.find(a=>a.start+a.l>=d)||spans.at(-1)
 g.position.set(...span.point((d-span.start)/span.l,s));g.rotation.y=s*pi/2-.24;g.rotation.z=.025*Math.sin(t*1.1+sw);g.rotation.x=.018*Math.sin(t*.8+sw*1.3)
 })
 }
 function cabin(){
 const rideCabin=group(scene)
 ZooSkyfari.cabin(rideCabin)
 bake(rideCabin)
 return rideCabin
 }
 window.SKYFARI={
  spans,total,ends:[route[0],route.at(-1)],
  sample(d,side){
   let clamped=Math.max(.5,Math.min(total-.5,d))
   let span=spans.find(a=>a.start+a.l>=clamped)||spans.at(-1)
   return span.point((clamped-span.start)/span.l,side)
  }
 }
 for(const dir of [1,-1]){
   const angle=dir*pi/2-.24
   // Two benches face each other. The first pair faces down the line.
   const seats=[[-.33,-1.36,.39],[.33,-1.36,.39],[-.33,-1.36,-.39,pi],[.33,-1.36,-.39,pi]]
   ZooRides.register(dir>0?'e':'w',length,speed,interval,seats,cabin,(vehicle,d)=>{
     vehicle.position.set(...SKYFARI.sample(dir>0?2+d:total-2-d,dir))
     vehicle.rotation.y=angle
     return angle
   },0)
 }
}
