// Visitor courts in Asian Passage, Africa Rocks and Reptile Walk. Mapped perimeter
// © OpenStreetMap contributors, ODbL. See docs/zoo/path-courts.md.
const ZooCourts=(()=>{
 // Centennial Plaza. The lighter apron at Wegeforth Bowl shares its
 // curved edge with the asphalt. Stop before the slope into the seats.
 // See the 2024 intensity break and HG 51:29–51:37 in path-courts.md.
 const seam=[[98.26,403.3],[102,400.93],[105.2,399.82],[113,399.24],[119.37,398.72],[121.87,398.74],[122.2,400.18]]
 const centennial=[[102.04,378.68],[104.63,383.45],[104.89,385.62],[107.66,388.13],
   [110.78,390.63],[113.61,392.32],[118.59,392.78],[121.52,392.54],[124.38,395.49],
   [128.51,396.66],[132.44,397.98],[135.51,399.53],[136.84,402.42],[135.39,403.75],
   [129.08,401.93],...seam.slice().reverse(),[100.3,398.57],[103.95,389.95],[102.2,379.81]]
 const bowl=[...seam,[121.82,402.38],[110.06,402.42],[102.02,404.44],[99.46,404.74]]
 // 1481689969. The two re-entrant sides follow the shop and café walls.
 const huaMei=[[-84.52,179.56],[-80.13,177.58],[-75.73,189.59],[-72.29,198.09],
   [-79.44,214.58],[-84.05,215.41],[-85.95,215.76],[-86.94,211.05],[-84.98,210.66],
   [-85.97,205.61],[-100.05,208.32],[-97.39,221.93],[-98.61,224.31],[-103.42,221.57],
   [-113.7,215.8],[-113.6,211.25],[-110.85,209.9],[-110,206.62],
   [-108.95,203.26],[-107.74,195.84],[-105.16,190.84],[-92.91,196.76]]
 // 1481689961. Path 198 runs through the outdoor seating to Rocks Box.
 const rocks=[[-109.35,51.29],[-109.21,47.91],[-101.81,44.47],[-95.38,43.44],
   [-95.65,49.21],[-95.72,50.64],[-95.81,52.57],[-97.62,52.77],[-96.04,55.64],
   [-95.97,60.45],[-102.16,65.06],[-104.82,64.33],[-110.39,62.78],
   [-111.04,60.52],[-111.03,59.06],[-109.55,58.6]]
 function connect(courts,polygon){
   courts.push(polygon(centennial,'asphalt'),polygon(bowl,'patio'))
   courts.push(polygon(huaMei,'concrete'),polygon(rocks,'front'))
   // Low crowns from the old canopy grid occupy the centre of the open
   // paved approaches. Retain the trees in the raised beds at the edges.
   if(typeof goneTree==='function')for(const p of [[-81,187],[-82,211]])if(!goneTree(p))GONE_TREES.push(p)
 }
 function grade(data,heights,H){
   // Extend the pavement under the Rocks Box shade. The metre grid was
   // following the planted bank along the west edge and at the fountain.
   const index=(x,z)=>(z+300)*1001+x+480
   for(let x=-112;x<=-95;x++)for(let z=43;z<=65;z++){
     if(!inside(x,z,rocks)&&!inside(x+1,z,rocks)&&!inside(x-1,z,rocks)&&
       !inside(x,z+1,rocks)&&!inside(x,z-1,rocks))continue
     heights[index(x,z)]=Math.round(6658.5-.64*(x+110)-1.02*(z-44))
   }
   // Blend the flat service sill back into the measured fall to the
   // southwest. Keep the passable street on the east side unchanged.
   const v=typeof ZooVenues!=='undefined'&&ZooVenues.byBlock.get(8)
   if(!v)return
   for(let x=-94;x<=-81;x++)for(let z=181;z<=196;z++){
     const u=(x-v.x)*v.c-(z-v.z)*v.s,t=(x-v.x)*v.s+(z-v.z)*v.c
     if(t<-.95||t>4||Math.abs(u)>7.5)continue
     const a=Math.min(1,(4-t)*.4,(7.5-Math.abs(u))*.65)
     const h=v.y-.025+Math.min(1,Math.max(0,Math.abs(u)-1.5,t*.55))*(.022*u-.035*t)
     heights[index(x,z)]=Math.round(100*(H(x,z)*(1-a)+h*a))
   }
 }
 // The shade centres are estimates from the 2024 point cloud. Omit the
 // two eastern crowns too close to the through route on path 50.
 const east=[[-84.85,190.06],[-80.90,191.88],[-84.57,194.4],[-80.59,196.31],
   [-88.55,198.09],[-84.1,198.77]]
 const west=[[-107.25,205.51],[-102.48,208.42],[-107.72,210.84],[-104.13,213.08],
   [-110.14,215.28],[-106.31,217.36],[-102.62,219.53]]
 function patio(i,place){
   if(i===43)return true // One overhead shade covers the three Rocks Box tables.
   if(i!==8)return false
   for(const rows of [east,west])for(const [j,[x,z]] of rows.entries()){
     place(x,z,j%3===1?'#dbbd91':'#9d442e',{picnic:true,angle:rows===east?-.45:-.51})
   }
   return true
 }
 // Fixed picnic benches, with one contact per bench and one for the
 // tabletop. The feet follow the local grade when the tile is rebuilt.
 function picnic(x,y,z,shade,{angle}){
   const c=C(angle),s=S(angle),frame='#383632',slab=shade?'#c9b294':'#a48a70'
   const floor=(u,v)=>H(x+c*u+s*v,z-s*u+c*v)
   EarthMotion.addPackOBB(trailSolids,x,z,-angle,-.86,.86,-.36,.36,y-.12,y+.8)
   if(shade)EarthMotion.addPackSolid(trailSolids,x,z,.046,y+.79,y+2.63)
   for(const sign of [-1,1]){
     const v=sign*.73,h=floor(0,v)
     EarthMotion.addPackOBB(trailSolids,x,z,-angle,-.85,.85,-v-.16,-v+.16,h-.12,h+.48)
     globalThis.ZooHands?.bench?.(x+s*v,z+c*v,angle+(sign>0?pi:0),h)
   }
   return ()=>{
     const g=patioFrame(x,y,z,angle)
     if(shade)parasol(g,0,2.62,0,1.65,shade)
     Q(g,slab,0,.758,0,1.72,.076,.72)
     for(const sign of [-1,1]){
       const v=sign*.73,h=floor(0,v)-y
       Q(g,slab,0,h+.432,v,1.69,.07,.32)
       Q(g,frame,0,h+.378,v,1.59,.054,.087)
       for(const u of [-.61,.61]){
         L(g,frame,[u,floor(u,v)-y-.038,v],[u,h+.41,v],.061,box)
         L(g,frame,[u,h+.24,v],[u,.24,0],.058,box)
         L(g,frame,[u,.24,0],[u,.721,v*.34],.064,box)
       }
     }
   }
 }
 function build(){
   // The continuous band over the mapped outdoor seating falls towards
   // the counter. Estimate the four support locations outside path 198.
   // Keep the southwest support on the canopy's western edge so the
   // stand sign stays visible on the approach and the fountain path open.
   const corners=[[-108.91,71.31,51.83],[-97.27,70.21,53.17],[-96.34,70.23,60.07],[-106.82,69.67,59.43]]
   const fabric=[],steel='#524f45'
   for(let i=0;i<4;i++){
     const [x,y,z]=corners[i],h=H(x,z)
     L(scene,steel,[x,h-.14,z],[x,y+.08,z],.067)
     EarthMotion.addPackSolid(trailSolids,x,z,.067,h-.14,y+.08)
     L(scene,steel,corners[i],corners[(i+1)%4],.021)
   }
   const point=(u,v)=>corners[0].map((a,i)=>{
     const b=corners[1][i],c=corners[2][i],d=corners[3][i]
     return (a*(1-u)+b*u)*(1-v)+(d*(1-u)+c*u)*v-(i===1?2.2*u*(1-u)*v*(1-v):0)
   })
   for(let i=0;i<6;i++)for(let j=0;j<5;j++){
     const a=point(i/6,j/5),b=point((i+1)/6,j/5),c=point((i+1)/6,(j+1)/5),d=point(i/6,(j+1)/5)
     fabric.push(...a,...d,...c,...a,...c,...b)
   }
   const geo=new T.BufferGeometry()
   geo.setAttribute('position',new T.Float32BufferAttribute(fabric,3))
   geo.computeVertexNormals()
   add(scene,geo,'#ceb68e',0,0,0,1,1,1)
   for(const [x,z] of [[-105.35,54.04],[-104.92,57.18],[-98.34,58.69]]){
     picnic(x,H(x,z),z,null,{angle:-.08})()
   }
 }
 function location(id,x,z){
   if((id===22&&z>=378.68&&z<=399)||(z>=378&&z<406&&x>97&&x<137&&inside(x,z,centennial)))return 'Centennial Plaza'
   if(x< -74&&z>=180&&z<=222&&inside(x,z,huaMei))return 'Hua Mei Café terrace'
   if(x< -95&&z>=43&&z<=66&&inside(x,z,rocks))return 'Rocks Box'
 }
 return {connect,grade,patio,picnic,build,location}
})()
