// Visitor route compiled from mapped features. X east, Z south, elevations in metres.
// Path indices are the Wild Walk v6 source features. See docs/zoo/accuracy.md.
const UrbanJungle=(()=>{
 const pathWidths={0:5.5,21:5.2,47:8,48:6,51:6.2,91:5.5,159:3.3,160:3.3}
 const dist=(a,b)=>Math.hypot(b[0]-a[0],b[1]-a[1])
 function connect(d){
   // Restore the missing customer pedestrian way, OSM 1481425059.
   // Exclude the two adjacent foot=no service roads from the walking graph.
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
   const line=[spawn,...at(48),at(47)[1],...at(21).slice(1),...join.slice(0,3).reverse(),
     ...at(51).slice(0,3).reverse(),...at(0).slice(2,7),d.stops[4][1]]
   const meters=[0]
   line.slice(1).forEach((p,i)=>meters.push(meters[i]+dist(line[i],p)))
   return {line,meters,length:meters.at(-1)}
 }
 // Project onto the actual polyline each time the visitor opens the map.
 // No progress saved across teleports and no change to the player's steering.
 function cue({line,meters,length},x,z){
   let offset=Infinity,along=0
   for(let i=1;i<line.length;i++){
     const [u,v]=line[i-1],a=line[i][0]-u,b=line[i][1]-v
     const t=Math.max(0,Math.min(1,((x-u)*a+(z-v)*b)/(a*a+b*b)))
     const d=Math.hypot(x-u-t*a,z-v-t*b)
     if(d<offset){offset=d;along=meters[i-1]+t*(meters[i]-meters[i-1])}
   }
   if(offset>9)return 'The yellow line connects the main entrance (1) to the giraffes (5).'
   if(length-along<6)return 'You’ve reached the giraffe viewing area. Look across the mesh fence.'
   const turns=[
     [50,'Face the zoo sign, walk through the gates, then turn right onto Front Street.'],
     [110,'Pass the red tour kiosk and head toward the bus station.'],
     [206,'Keep the bus platforms on your left. Follow the pedestrian path past the pond.'],
     [365,'Follow the curve around the Outback toward Sydney’s Shoppe.'],
     [398,'Stay on Front Street past Center Street. Turn left by Sydney’s Grill.'],
     [458,'Walk toward the koalas and take the left branch into Urban Jungle.'],
     [495,'Round the bend to the right. The giraffe fence will be on your left.'],
     [Infinity,'Follow the fence on your left to the viewing area.']
   ]
   return '~'+Math.round(length-along)+' m left · '+turns.find(([end])=>along<end)[1]
 }
 function map(c,route){
   c.save();c.lineJoin=c.lineCap='round'
   for(const [color,width] of [['#164733',10],['#f5c947',6]]){
     c.strokeStyle=color;c.lineWidth=width;line(c,route.line)
   }
   c.restore()
 }
 return {connect,map,cue}
})()
