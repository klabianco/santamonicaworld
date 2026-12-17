// Visitor route compiled from mapped features. X east, Z south, elevations in metres.
// Path indices are the Wild Walk v6 source features. See docs/zoo/accuracy.md.
const UrbanJungle=(()=>{
 const pathWidths={0:5.5,21:5.2,47:8,48:6,51:6.2,91:5.5,159:3.3,160:3.3}
 const dist=(a,b)=>Math.hypot(b[0]-a[0],b[1]-a[1])
 function connect(d){
   // Restore the missing customer pedestrian way, OSM 1481425059.
   // Exclude the two adjacent foot=no service roads from the walking graph.
   GiraffeView.connect(d)
   SydneyCourt.connect(d)
   const paths=d.paths,at=i=>paths[i][3],join=[at(51)[3],[137.5,-15.8],at(157)[0],at(21).at(-1),[156,.4]]
   paths.push(['Front Street',5.5,false,join])
   for(const [i,w] of Object.entries(pathWidths))paths[i][1]=w
   for(const i of [21,47,51])paths[i][0]='Front Street'
   for(const i of [0,159,160])paths[i][0]='Urban Jungle'
   paths[157][0]='Center Street'
   // Set the outside start on the middle scanner lane. The old approach
   // centerline made a straight walk hit the turnstile to the left.
   const spawn=[185.4,244.64]
   at(91).splice(1,0,spawn)
   d.stops[0][1]=spawn
   ZooPaths.connect(d)
   const line=[spawn,...at(48),at(47)[1],...at(21).slice(1),...join.slice(0,3).reverse(),
     ...at(51).slice(0,3).reverse(),...at(0).slice(2,7),d.stops[4][1]]
   // Only offer a way back on mapped branches with an unambiguous
   // connection. Each sequence starts at the junction on the yellow line.
   const branches=[]
   function branch(id,points,name,next){
     branches.push({...track(points),width:paths[id][1],name,next})
   }
   branch(157,at(157).slice(0,4),'Center Street','At red 8, turn left onto Front Street. Keep Sydney’s red sign on your left.')
   branch(51,at(51).slice(3),'Front Street','At the fork, bear right around the patio into Urban Jungle.')
   branch(159,at(159).slice(0,4),'Side path','Turn left by the covered walkway, then take the next left.')
   branch(160,at(160),'Side path','Turn left and follow the curve to the giraffe yard.')
   branch(0,at(0).slice(0,2).reverse(),'Side path','Take the right fork into Urban Jungle.')
   return {...track(line),branches,court:d.sydneyCourt}
 }
 function track(line){
   const meters=[0]
   line.slice(1).forEach((p,i)=>meters.push(meters[i]+dist(line[i],p)))
   return {line,meters,length:meters.at(-1)}
 }
 // Project onto the actual polyline each time the visitor opens the map.
 // No progress saved across teleports and no change to the player's steering.
 function project({line,meters},x,z){
   let offset=Infinity,along=0,end=0
   for(let i=1;i<line.length;i++){
     const [u,v]=line[i-1],a=line[i][0]-u,b=line[i][1]-v
     const t=Math.max(0,Math.min(1,((x-u)*a+(z-v)*b)/(a*a+b*b)))
     const d=Math.hypot(x-u-t*a,z-v-t*b)
     if(d<offset){offset=d;along=meters[i-1]+t*(meters[i]-meters[i-1]);end=i}
   }
   return {offset,along,end}
 }
 function rejoin(route,x,z,main=project(route,x,z)){
   if(main.offset<3.5)return null
   let best=null
   for(const path of route.branches){
     const {offset,along,end}=project(path,x,z)
     if(offset>path.width/2||along<3.5||along>45||best&&best.distance<=along)continue
     const line=path.line.slice(0,end).reverse()
     // On a bend, aim along the next segment instead of turning to
     // face a point immediately under the visitor's feet.
     if(line.length>1&&dist([x,z],line[0])<1.5)line.shift()
     const [u,v]=line[0]
     best={line:[[x,z],...line],distance:along,deg:Math.atan2(u-x,z-v)*180/Math.PI,
       cue:path.name+' · Follow this path back ~'+Math.round(along)+' m. '+path.next}
   }
   return best
 }
 function cue(route,x,z){
   const {length}=route,main=project(route,x,z),{offset,along}=main
   const back=rejoin(route,x,z,main)
   if(back)return back.cue
   if(offset>4&&inside(x,z,route.court))return 'Sydney’s Grill · Return to Front Street between the palms. Keep the tables on your left and turn left beyond the patio.'
   if(offset>9)return 'The yellow line leads from the entrance to the giraffes. Follow Front St. for Outback, then Urban Jungle.'
   if(length-along<6)return 'You’ve reached the giraffe viewing area. Look left for the green name panels beside the hedge.'
   const turns=[
     [49,'Walk through the gates. Turn right on Front St. toward red 5 and Outback.'],
     [106,'Pass the red bus kiosk on your left. Follow Urban Jungle at 5.'],
     [182,'Keep the bus platforms on your left. Look for red 6 past the pond.'],
     [292,'At 6, follow Outback on Front St. toward Sydney’s.'],
     [350,'Bend left around Outback toward Sydney’s Shoppe and red 8.'],
     [398,'At 8, stay on Front St. Keep the red Sydney’s hangout sign on your left. Turn left beyond the patio.'],
     [437,'Continue past the first left path. Keep the covered walkway on your right.'],
     [460,'At the next fork, take the left branch into Urban Jungle.'],
     [493,'Stay on the main path past the left fork. Curve right at the giraffe yard.'],
     [Infinity,'Keep the low rail on your left. Walk to the green giraffe panels.']
   ]
   return '~'+Math.round(length-along)+' m left · '+turns.find(([end])=>along<end)[1]
 }
 // Reading tips live outside the reproduced sign text.
 function signTip(id){
   return ({
     4:'Follow Outback on Front St. past the bus kiosk to red 5.',
     welcome:'From the gates, turn right toward the sandwich shop and red 5. Follow Urban Jungle.',
     5:'Follow Urban Jungle past the tour buses to red 6.',
     6:'Follow Outback toward Sydney’s and red 8.',
     8:'Follow Urban Jungle. Keep Sydney’s red sign on your left. Turn left beyond the patio, pass the first left path and take the next left.'
   })[id]
 }
 function map(c,route,x,z){
   c.save();c.lineJoin=c.lineCap='round'
   for(const [color,width] of [['#164733',10],['#f5c947',6]]){
     c.strokeStyle=color;c.lineWidth=width;line(c,route.line)
   }
   const back=rejoin(route,x,z)
   if(back){
     c.strokeStyle='#164733';c.lineWidth=8;line(c,back.line)
     c.setLineDash([4,5]);c.strokeStyle='#ffdf73';c.lineWidth=5;line(c,back.line)
   }
   c.restore()
 }
 return {connect,map,cue,signTip,rejoin}
})()
