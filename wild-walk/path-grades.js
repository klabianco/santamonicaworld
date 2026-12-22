// Recover the ground beneath a small number of mapped covered walks and
// crossings. Edit the metre grid before making any terrain meshes, trail
// segments or solids so the surface underfoot and the visible path agree.
// Heights between clear approaches are estimates. Path IDs are from map.json.
const ZooGrades=(()=>{
 function connect(data){
   // Extend the Monkey Trail deck along its mapped approach until the
   // full width of each trail fits on a separate strip of terrain.
   const bridge=data.paths[18][3],east=data.paths[19][3]
   if(bridge[0]===east[0])return
   const landing=east[0].map((v,i)=>(v+east[1][i])/2)
   bridge.unshift(landing)
   east[0]=landing
   // At the Basecamp steps, tile 486621 places the level through walk
   // east of the lower flight. Share the bend with the new bottom pad.
   const loop=data.paths[141][3]
   loop[12]=[269.17,472.33]
   loop[13]=data.paths[128][3][2]=[269.91,470.79]
   loop[14]=[270.03,469.01]
   loop[15]=[270.10,467.03]
   // The Hippo Trail bridge runs east of the swamp monkey enclosure.
   // Centre the two shared ends on the raised strip in the point cloud.
   // The west edge of the original walk overlapped the enclosure fence.
   const north=data.paths[185][3],span=data.paths[186][3],south=data.paths[182][3]
   north[4]=[-184.55,368.92]
   north[5]=span[0]=[-186.50,373.44]
   span[1]=south[0]=[-185.72,380.30]
   south[1]=[-179.92,384.65]
   // Stay on the upper side of the gorilla habitat. Only the three
   // western bends shift. Keep the viewing bay and all junctions.
   const monkey=data.paths[176][3]
   monkey[9]=[-43.59,335.10]
   monkey[10]=[-55.26,336.60]
   monkey[11]=[-63.51,335.05]
   // Stay clear of the 4D Theater corner and centre the walk through
   // the 2.05 m gap between the two mapped buildings to the east.
   const cinema=data.paths[65][3]
   cinema[4][1]=264.85
   cinema[5][1]=267.59
   cinema[6][1]=265.45
   cinema[8][0]=-245.34
   cinema[9][0]=-246.83
 }
 const sample=(x,z)=>(z+300)*1001+x+480
 // Project the nearby one-metre samples onto a single segment.
 function cells(x,z,u,v,radius,visit){
   const dx=u-x,dz=v-z,l=Math.hypot(dx,dz)
   if(!l)return 0
   for(let a=Math.ceil(Math.min(x,u)-radius);a<=Math.max(x,u)+radius;a++)
     for(let b=Math.ceil(Math.min(z,v)-radius);b<=Math.max(z,v)+radius;b++){
       const t=Math.min(1,Math.max(0,((a-x)*dx+(b-z)*dz)/(l*l)))
       const d=Math.hypot(a-x-t*dx,b-z-t*dz)
       if(d<radius)visit(sample(a,b),d,t,l,a,b)
     }
   return l
 }
 function apply(data,heights,H){
   const points=id=>data.paths[id][3]
   function grade(line,{from=H(...line[0]),to=H(...line.at(-1)),via={},blendIn=0,blendOut=0,radius=3.4,allow=()=>true}={}){
     // Use distance along the whole walk. Use each cell only once, even at
     // bends, and blend just outside the three-metre pavement to the bank.
     // Intermediate anchors key off local vertices. Endpoint tapers in
     // metres protect the grade of another walk branching off at an angle.
     const samples=new Map(),stops=[[0,from]]
     let length=0
     for(let i=1;i<line.length;i++){
       if(via[i-1]!=null)stops.push([length,via[i-1]])
       length+=cells(...line[i-1],...line[i],radius,(k,d,t,l,x,z)=>{
         if(allow(x,z)&&(!samples.has(k)||samples.get(k).d>d))samples.set(k,{d,along:length+t*l,j:stops.length-1})
       })
     }
     stops.push([length,to])
     for(const [k,{d,along,j}] of samples){
       const [a,y]=stops[j],[b,h]=stops[j+1]
       const f=Math.min(1,(radius-d)/(radius-2.05)),target=100*(y+(h-y)*(along-a)/(b-a))
       const blend=Math.min(1,blendIn?along/blendIn:1,blendOut?(length-along)/blendOut:1)
       heights[k]=Math.round(heights[k]+(target-heights[k])*f*f*(3-2*f)*blend)
     }
   }
   // Concrete bend between 67 and 63. The metre grid drops into a
   // hollow but the pavement returns continue at 81.7 m across it.
   grade(points(65).slice(3,10),{via:{1:81.62,2:81.71,3:81.72,4:81.79,5:81.84},blendIn:2,blendOut:3})
   // On the lower route past Polar Bear Plunge, the east bank and a
   // canopy at the turn pull the original grid above the sloping path.
   grade(points(11).slice(1,9),{via:{1:66.19,2:65.76,3:65.30,4:65.07,6:65.08},blendIn:4,blendOut:2.5})
   // Africa Rocks. Follow the higher concrete through the first turn
   // past the lower bank. Farther on, two dips on the metre grid do
   // not appear in the ground returns across the full walk.
   grade(points(94).slice(3,7),{via:{1:87.17,2:86.60},blendIn:2.3,blendOut:3})
   grade(points(94).slice(13,16),{via:{1:83.14},blendIn:6,blendOut:6})
   grade(points(94).slice(18),{via:{1:81.07,2:80.61,3:79.85,4:79.66,5:79.04,6:78.98,7:78.29,8:77.98},
     blendIn:4,blendOut:4})
   // The covered viewing loop by the lions has a floor near 84 m
   // between the low habitat returns and the 88.7 m roof.
   grade(points(69).slice(1,6),{via:{1:84.02,2:84.09,3:84.06},blendIn:2,blendOut:2})
   grade(points(37).slice(0,2),{from:84.09,blendOut:2})
   // Center Street is a sidewalk. Follow the exposed street edge past
   // the bears instead of the low strip inside the retaining wall.
   grade(points(157).slice(3,12),{via:{1:80.89,2:80.39,3:77.93,4:76.09,5:74.26,6:73.33,7:71.54},
     blendIn:4,blendOut:5,radius:3.2})
   // Fit both legs of the Hippo Trail hairpin together. The anchors at
   // the covered turn interpolate between the exposed approaches.
   grade([[-92.12,421.33],...points(182).slice(12,19)],{
     via:{1:56.06,2:56.35,3:56.73,4:57.08,5:57.51,6:57.69},blendIn:2,blendOut:2,radius:2.9})
   // The two legs run only 3–5 m apart. Join the opposing grades across
   // the inside of the bend instead of switching abruptly at the midline.
   for(let x=-81;x<=-70;x++){
     const top=417+Math.min(0,x+75)/3,bottom=420-(x+70)*.24
     const high=heights[sample(x,Math.floor(top))],low=heights[sample(x,Math.ceil(bottom))]
     for(let z=Math.floor(top)+1;z<bottom;z++){
       const f=(z-top)/(bottom-top)
       heights[sample(x,z)]=Math.round(high+(low-high)*f*f*(3-2*f))
     }
   }
   // Hippo Trail. Low returns trace the ground beside the bridge at
   // 52.2 m. Follow the sloping concrete instead. Interpolate beneath
   // the canopy north of the crossing between the visible approaches.
   grade(points(185),{via:{1:53.30,2:53.51,3:53.76,4:53.94},to:54.13,blendIn:.7})
   grade(points(182).slice(0,3),{from:54.46,via:{1:54.72},blendOut:5})
   // Hua Mei. The short spur ends on paving beneath a higher return.
   grade(points(1),{to:61.03,blendIn:6})
   // Skyfari East. The exposed paving rises from 88.3 to 89.3 m.
   // Estimate the grade at the break and beneath the queue canopy.
   grade(points(35).slice(2),{via:{1:89.18,2:89.34},to:89.34,blendIn:3.1})
   // Keep the estimated seat on the upper apron. The shelf ends at
   // the green guard. The bank below the ramp stays at ground level.
   cells(191.94,373.26,194.4,374.09,1.8,(k,d,t)=>{
     const w=Math.min(1,(1.8-d)/.9)
     heights[k]=Math.round(heights[k]*(1-w)+(8919+6*t)*w)
   })
   // Skyfari West. The broad paved shelf on the south side of the
   // ramp runs near 81.5 m. Bare earth dips below its north edge.
   // Carry that shelf to the fork so the last ramp panel meets it.
   grade(points(60).slice(6,13),{via:{1:81.50,2:81.48,4:81.47,5:81.42},blendIn:3.5,blendOut:2.85})
   // Cinema passage (OSM 1074916512). The raw elevation climbs through
   // the building and onto the bank immediately outside the west portal.
   // Low returns at the two portals in the 2024 San Diego County
   // point cloud give the floor. The dense returns inside are the roof.
   grade([...points(17).slice(-5),points(55)[1],...points(54).slice(1,3)],{via:{4:83.81,5:83.79,6:84.06}})
   // Blend the lower stair landing into the 86.8–87.1 m walk. Level the
   // grid samples shared by the stair toe and the two adjacent approaches.
   grade(points(141).slice(11,17),{via:{1:87.04,2:86.95,3:86.88,4:86.79},to:86.77,
     blendIn:2.4,radius:2.65,allow:(x,z)=>x<=271||z<470})
   for(let x=268;x<=271;x++)for(let z=470;z<=471;z++)heights[sample(x,z)]=8696
   // Both covered portions of the Basecamp loop and the short link between
   // them share a floor below the retaining wall (OSM 1300984780).
   grade([...points(141).slice(15,19),...points(143),...points(144).slice(1),...points(145).slice(1),...points(129).slice(1)],
     {via:{1:86.68,2:86.52,4:86.44,5:86.47,7:86.45,9:86.50,12:86.52,13:86.49},allow:(x,z)=>z<=468})
   // The short stone bridge over the splash pad descends west from
   // the raised walk. Keep the lower spray jets on the downhill side.
   // Run the same plane across the abutment. Cutting every grid
   // cell at the end of the deck leaves a lip on the higher walk.
   cells(...points(142)[0],...points(142)[1],2.8,(k,d,t,l,x,z)=>{
     if(x<270||z<456||z>459||z===459&&x<272)return
     heights[k]=Math.round(8634+(x-272.6)*5+(z-457.79))
   })
   // Basecamp. Carve out the lower path under bridge 119 without lowering
   // its north landing, then carry the upper approach onto bridge 116.
   grade(points(121).slice(4,10),{from:85.55,via:{3:85.55,4:85.84},blendOut:6,allow:(x,z)=>x<229||z>=448||(z===447&&x>=236)})
   grade(points(120),{from:88.60})
   // Rady Falls. Ease the raised waterside path back to the dry
   // junction, preserving the curb and basin above the turn.
   grade(points(112).slice(1),{from:67.66,to:67.35,allow:(x,z)=>x<=-99&&(z>=17||x<=-106&&z>=15)})
   grade(points(31).slice(5,9),{via:{1:67.35},allow:(x,z)=>z>=18&&x>=-102})
   // Tappen Family Marine Care Center. Continue the lower concrete walk
   // through the building to the clear approach on 200. The coarse grid
   // briefly follows the structure more than three metres above the lane.
   grade([points(31).at(-2),...points(201),points(200)[1]],{via:{1:61.17,3:61.17}})
   // Treetops. Cap the terrain below the lowest gallery. The original
   // ground grid mixes returns from the two stacked walks and the bank.
   const gallery=points(data.treeAlberts)
   grade(gallery.slice(-2),{from:72.15,to:72.15})
   grade(points(203),{from:79.90,via:{1:79.84},blendOut:2})
   // Eagle Trail. Blend 58 from the outer junction on 11 and follow
   // the measured descent along the first straight on 15. At 8 m the
   // raw grid is still about 40 cm below the lower ground returns.
   // Allow 1–2 cm at the ends for interpolation onto metre grid cells.
   grade(points(58),{to:55.55,blendIn:6.5,allow:(x,z)=>z<436})
   grade(points(15).slice(0,2),{from:56.99})
   // Blend the bank to the full width of the two sloped bridge ends.
   // Low returns meet the dry walks at 69.2–69.3 m and 86.3–86.5 m.
   grade(points(101).slice(0,3),{from:69.25,via:{1:69.08},blendOut:3})
   grade(points(140),{from:86.34,via:{1:86.48},blendOut:2.6})
   // Acacia Woodland. Follow ground returns around the northern bend
   // from the east bridge to the threshold of the west crossing.
   grade(points(106),{from:73.70,via:{1:73.66,2:73.64,3:73.62}})
   // Low returns at the ends of the southern bend are 73.6–73.7 m.
   // Interpolate beneath the canopy between the two bridge thresholds.
   grade(points(108),{from:73.64,to:73.67})
   // Lift the dry approaches to the pond crossings above the mapped
   // water planes. The deck is 26 cm thick. Stop at the shoreline so
   // these ramps do not fill the pond beneath the middle of each span.
   if(typeof ZooLagoon!=='undefined')ZooLagoon.grade(data,heights,H,grade)
   const above=data.water[6][1]+.36
   grade(points(193).slice(1),{to:above,allow:x=>x>=-209})
   grade(points(17).slice(0,3),{from:above,via:{1:84.25},allow:x=>x<=-218})
   // The glass corridor at Cool Critters is intentionally lower than
   // its pond. Match the dry approach to the building threshold.
   grade(points(130),{to:Spineless.poolLevel,blendIn:1})
   // The coarse bed is only 17 cm below the water. A dabbling bird or
   // turning swimmer needs more clearance. Depth below is estimated.
   const [pond,water]=data.water[3],bounds=ZooPaths.polygon(pond)
   for(let x=Math.ceil(bounds.left);x<bounds.right;x++)for(let z=Math.ceil(bounds.top);z<bounds.bottom;z++){
     if(!inside(x,z,pond))continue
     const k=sample(x,z)
     heights[k]=Math.min(heights[k],Math.round((water-.52)*100))
   }
   // Monkey Trail meets the east end of the bridge above Tiger Trail.
   // Keep the lower trail on its existing grade just west of the landing.
   // Finish on the flat before the lagoon so the bank stays intact.
   const [a,b,c]=points(19)
   grade([a,b,b.map((v,i)=>v+(c[i]-v)/3)],{from:88,allow:x=>x>=83})
   // Monkey Trail. Descend from the eastern bridge towards Treetops
   // through the upper pavement returns. Fill the gaps beneath the
   // canopy and carry the same height through the Hippo Trail fork.
   grade(points(183).slice(5),{via:{1:84.37},to:84.42,blendIn:2})
   grade(points(176),{via:{1:84.88,2:84.83,3:84.78,4:84.42,5:84.10,6:83.59,
     7:83.05,8:82.80,9:81.96,10:80.96,11:80.58},blendIn:2.8,blendOut:1.1})
   ZooLevels.hippo(grade,points)
   if(typeof ZooPlunge!=='undefined')ZooPlunge.grade(data,heights)
   if(typeof ZooCourts!=='undefined')ZooCourts.grade?.(data,heights,H)
   if(typeof ZooReptile!=='undefined')ZooReptile.grade?.(data,heights,H,grade)
   if(typeof ZooRondavel!=='undefined')ZooRondavel.grade()
 }
 // Trim the banks by Treehouse, Acacia Woodland and Hippo Trail where they
 // protrude through the deck. Also cut the dry channel between the
 // windows at Cool Critters below the coarse pond bed.
 function clearDeck(segments,heights){
   for(const s of segments){
     // Taper the cuts at both abutments of the sloping decks. Keep
     // the last dry pavement level with the first board.
     const taper=s.id===107||s.id===105&&s.index===0||s.id===135||s.id===142||s.id===186
     if(!taper&&s.id!==28&&s.id!==132)continue
     const marsh=s.id===132,uphill=s.id===135&&s.index===5
     cells(s.x,s.z,s.x+s.a,s.z+s.b,s.width/2+(marsh?1.45:.75),(k,d,t,l,x,z)=>{
       // Do not cut into the uphill approach beyond the end of 135.
       if(uphill&&t===1||s.id===142&&(t===0||t===1))return
       // Both Hippo Trail approaches turn sharply at the deck. Extend
       // its grade one grid cell so neither shoulder has a lip or gap.
       if(s.id===186){
         const along=((x-s.x)*s.a+(z-s.z)*s.b)/l
         if(Math.min(Math.abs(along),Math.abs(along-l))<1.15)
           heights[k]=Math.floor(100*(s.y0+(s.y1-s.y0)*along/l))
         else if(t>0&&t<1)heights[k]=Math.min(heights[k],Math.floor(100*(s.y0+t*(s.y1-s.y0)-.018)))
         return
       }
       const entry=marsh&&s.index===0&&t===0
       const back=entry?((s.x-x)*s.a+(s.z-z)*s.b)/l:0
       let margin=taper?Math.min(.08,.05*Math.min(t,1-t)*l+.02*d):.04
       if(s.id===142)margin=Math.min(.018,.026*Math.min(t,1-t)*l)
       if(uphill)margin=Math.min(margin,.025*(1-t)*l)
       const cap=s.y0+(s.y1-s.y0)*t+(entry?back*.055:-margin)
       heights[k]=Math.min(heights[k],Math.round(cap*100))
     })
   }
 }
 return {connect,apply,clearDeck}
})()
