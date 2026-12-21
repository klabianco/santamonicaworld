// Lidar trunks crossing the Cape Fynbos pool, highland overlook and
// Sun Bear viewing wall. Exclude them from collision and vegetation together.
GONE_TREES.push([-101,121],[-104,108],[71,-90],[68,-96],[-38,172])

function structure(i,a){
 if(i===82)return Spineless.build(a)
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
 }else if(i===data.tower){
 roof(p,84.7,[140,149,133])
 for(let [x,z] of p.slice(0,-1))L(scene,'#6e7b74',[x,H(x,z),z],[x,84.6,z],.35)
 for(let [x,z] of [[-89.23,256.79],[-87.88,254.09],[-86.79,251.93]]){
 let m=Q(scene,'#536965',x,71,z,2.28,22,2.08);m.rotation.y=-.51}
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
 let shape=new T.Shape(p.map(([x,z])=>new T.Vector2(x,-z))),geo=new T.ShapeGeometry(shape)
 geo.rotateX(-pi/2)
 if(!cpu&&p===data.water[7][0]){
   // Include the glass-facing sides so the pool reads as water from the
   // lower walkway, where visitors see almost directly through the side.
   const surface=new T.ExtrudeGeometry(shape,{depth:1.74,bevelEnabled:false})
   surface.rotateX(-pi/2);surface.translate(0,y-1.74,0)
   const water=new T.MeshBasicMaterial({color:'#32b8b7',transparent:true,opacity:.49,depthWrite:false})
   scene.add(new T.Mesh(surface,water))
 }else if(!cpu&&p===data.water[2][0]){
   // Keep the submerged shoulder and muzzle visible through the surface.
   geo.translate(0,y,0)
   scene.add(new T.Mesh(geo,new T.MeshBasicMaterial({color:'#38999b',transparent:true,opacity:.51,depthWrite:false,side:T.DoubleSide})))
 }else add(scene,geo,p===data.water[7][0]?'#38b9b1':'#409897',0,y,0,1,1,1)
 let x=p.reduce((s,v)=>s+v[0]/p.length,0),z=p.reduce((s,v)=>s+v[1]/p.length,0)
 for(let j=0;j<95;j++){
 let X=x+R()*30-15,Z=z+R()*24-12
 if(inside(X,Z,p))Q(scene,pick(['#6cb4a9','#75bdba','#337f83']),X,y+.015,Z,.16+R()*.54,.008,.035)}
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
 if(p===data.rails[22][1]){
   for(const [a,b] of ZooPaths.wallSpans(p,data))barrier(a,b,kind)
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
 let route=data.tram,spans=[],total=0,steel='#52625d'
 for(let j=1;j<route.length;j++){
 let [x,z,y]=route[j-1],[u,v,w]=route[j],dx=u-x,dz=v-z,l=Math.hypot(dx,dz)
 function point(t,side){return [x+t*dx+side*dz/l*1.9,y+(w-y)*t-4*t*(1-t)*l*.021,z+t*dz-side*dx/l*1.9]}
 spans.push({l,start:total,point});total+=l
 for(let s of [-1,1])for(let k=0;k<12;k++)L(scene,'#424c48',point(k/12,s),point((k+1)/12,s),.043)
 if(j<route.length-1){
 L(scene,steel,[u,H(u,v)-.55,v],[u,w-.2,v],.46)
 L(scene,steel,point(1,-1),point(1,1),.24)
 for(let s of [-1,1]){
 L(scene,steel,[u,w-2.2,v],point(1,s),.14)
 for(let k=-1;k<=1;k++){
 let [X,Y,Z]=point(1,s);B(scene,'#334641',X+dx/l*k*.52,Y,Z+dz/l*k*.52,.28,.28,.17)
 }}}
 bake(scene)}
 for(let end of [0,1]){
 let idx=end?route.length-1:0,[x,z,y]=route[idx],next=route[end?idx-1:1],a=x-next[0],b=z-next[1],l=Math.hypot(a,b)
 a/=l;b/=l
 let X=x+5*a,Z=z+5*b
 for(let side of [-1,1]){
 L(scene,'#424c48',[x+side*b*1.9,y,z-side*a*1.9],[X+side*b*1.9,y,Z-side*a*1.9],.05)
 for(let k of [1,5,9]){
 let u=x+a*k+side*b*3.7,v=z+b*k-side*a*3.7
 L(scene,steel,[u,H(u,v)-.3,v],[u,y+1.8,v],.16)
 }}
 B(scene,steel,X,y,Z,1.91,.19,1.91,new T.CylinderGeometry(1,1,1,24))
 L(scene,steel,[X,y-.12,Z],[X,y+2,Z],.24)
 L(scene,steel,[X+b*3.7,y+.72,Z-a*3.7],[X-b*3.7,y+.72,Z+a*3.7],.22)
 bake(scene)
 }
 // Twelve departures in flight per side. Replace the scheduled scenery
 // cabin with the passenger cabin whenever that departure has players.
 const speed=2.25,length=total-4,interval=Math.ceil(length/speed/12)
 for(let i=0;i<24;i++){
 let g=group(scene),s=i%2?1:-1
 L(g,steel,[0,0,0],[0,-1,0],.065)
 Q(g,'#228dc3',0,-1,0,1.81,.14,1.39)
 Q(g,'#1676a4',0,-2.42,0,1.7,.76,1.27)
 Q(g,'#eff0e7',0,-2,0,1.74,.09,1.31)
 for(let x of [-.79,.79])for(let z of [-.57,.57])L(g,steel,[x,-2,z],[x,-1,z],.039)
 Q(g,'#434946',0,-1.98,0,1.49,.17,.15)
 // Riders: most cabins carry one to three visitors sitting on the benches, heads and shoulders above the rim. Guess: how
 // full the cabins run.
 const shirts=['#d9534f','#f0c05a','#5b8bd0','#ffffff','#6aa36f','#2f3640','#e58bb5'],skins=['#f1c9a5','#c68e63','#8d5a3b','#e8b48f']
 for(let k=0;k<[0,1,2,2,3,1][i%6];k++){const x=[-.45,.45,0][k],z=[.32,-.32,.32][k]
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
 g.position.set(...span.point((d-span.start)/span.l,s));g.rotation.y=-.24;g.rotation.z=.025*Math.sin(t*1.1+sw);g.rotation.x=.018*Math.sin(t*.8+sw*1.3)
 })
 }
 function cabin(){
 const rideCabin=group(scene)
 Q(rideCabin,'#228dc3',0,-1,0,1.5,.14,1.95)
 Q(rideCabin,'#1676a4',0,-2.48,0,1.38,.72,1.82)
 Q(rideCabin,'#eff0e7',0,-2.05,0,1.42,.09,1.86)
 L(rideCabin,steel,[0,0,0],[0,-1,0],.065)
 for(let x of [-.63,.63])for(let z of [-.86,.86])L(rideCabin,steel,[x,-2.05,z],[x,-1,z],.038)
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
