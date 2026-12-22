// Sabertooth Grill's outdoor dining terrace. Perimeter from OpenStreetMap
// way 1074916566 © OpenStreetMap contributors, ODbL. This is a side court
// off path 72, independent of the restaurant entrance and staff gates.
const ZooSabertooth=(()=>{
 const terrace=[[-118.69,-66.05],[-120.55,-63.19],[-125.56,-55.35],[-126.73,-51.96],
   [-126.04,-48.51],[-123.8,-46.12],[-122.63,-43.74],[-122.84,-41.93],
   [-124.97,-33.67],[-124.43,-29.8],[-123.16,-28.2],[-120.28,-26.56],
   [-116.82,-25.3],[-114.64,-25.51],[-109.52,-25.98],[-105.15,-27.15],
   [-100.79,-29.95],[-95.94,-37.58],[-96.53,-44.43]]
 function connect(courts,polygon){
   courts.push(polygon(terrace,'patio'))
   // The low crowns in these cells are shade fabric and the gap between
   // adjacent canopies. Keep the actual trees on the elephant side.
   if(typeof goneTree==='function')for(const p of [[-116,-43],[-106,-34],[-99,-37]]){
     if(!goneTree(p))GONE_TREES.push(p)
   }
 }
 // Centres fitted to the 2024 USGS returns, in metres. The western shade
 // is smaller. The tables follow the rows, leaving the door aisle clear.
 // A third value puts the table on only one side of the mast. This keeps
 // a cross aisle from the door to the viewpoint and avoids the eastern bed.
 const poles=[[-123.34,-52.60],[-118.89,-51.51],[-114.81,-55.30],[-110.99,-51.31,1],
   [-115.01,-47.39,1],[-107.06,-47.07],[-119.28,-43.62,1],[-111.34,-43.29],
   [-103.43,-42.98],[-97.46,-40.69,-1],[-115.51,-39.37],[-107.59,-39.06],
   [-101.76,-36.83],[-119.58,-35.74],[-111.64,-35.35],[-105.81,-33.08]]
 function patio(i,place){
   if(i!==32)return false
   for(const [j,[x,z,side]] of poles.entries()){
     place(x,z,'#49312a',{builder:shadeGroup,small:j===0,side})
   }
   return true
 }
 const alloy='#9d9fa0',dark='#3a3937',bronze='#443630',angle=-.8
 let canopy
 function umbrella(g,shade,small){
   const peak=small?3.16:3.59,r=small?1.95:2.5,drop=small?.55:1
   canopy??=new T.CylinderGeometry(.045,2.5,1,8,1,true)
   B(g,shade,0,peak-drop/2,0,r/2.5,drop,r/2.5,canopy)
   B(g,bronze,0,peak/2,0,.048,peak+.12,.048,rod)
   B(g,dark,0,.025,0,.2,.08,.2,rod)
   B(g,bronze,0,peak+.07,0,.07)
   for(let i=0;i<8;i++){
     const a=i*pi/4,u=r*S(a),v=r*C(a)
     L(g,bronze,[0,peak-.06,0],[u,peak-drop-.024,v],.019,box)
     L(g,bronze,[0,peak-drop-.035,0],[.52*u,peak-.52*drop-.06,.52*v],.023,box)
   }
 }
 // The same footprint and floor support the physical seat, slatted chair
 // and interaction. Only geometry is rebuilt when the tile streams back.
 function chair(x,y,z,a){
   const g=patioFrame(x,y,z,a)
   Q(g,dark,0,.459,0,.445,.04,.42)
   for(const side of [-1,1]){
     for(const end of [-1,1]){
       const u=.21*side,v=.205*end
       const foot=H(x+C(a)*u+S(a)*v,z-S(a)*u+C(a)*v)-y-.023
       L(g,alloy,[u,foot,v],[u,end<0?.86:.63,end<0?-.227:.18],.027,box)
     }
     Q(g,alloy,.21*side,.635,-.01,.032,.032,.41)
   }
   for(const h of [.58,.69,.8])Q(g,dark,0,h,-.221,.41,.079,.027)
 }
 function shadeGroup(x,y,z,shade,{small,side}){
   EarthMotion.addPackSolid(trailSolids,x,z,.20,y-.1,y+.09)
   EarthMotion.addPackSolid(trailSolids,x,z,.048,y,y+(small?3.2:3.64))
   const tables=[],seats=[]
   for(const sign of side?[side]:[-1,1]){
     const u=x+sign*1.42*C(angle),v=z-sign*1.42*S(angle),h=H(u,v)
     tables.push([u,h,v])
     EarthMotion.addPackOBB(trailSolids,u,v,-angle,-.46,.46,-.46,.46,h-.12,h+.79)
     for(let i=0;i<4;i++){
       const a=angle+i*pi/2,cx=u-.8*S(a),cz=v-.8*C(a),cy=H(cx,cz)
       seats.push([cx,cy,cz,a])
       EarthMotion.addPackSolid(trailSolids,cx,cz,.273,cy-.1,cy+.86)
       globalThis.ZooHands?.bench?.(cx,cz,a,cy)
     }
   }
   return ()=>{
     umbrella(patioFrame(x,y,z),shade,small)
     for(const [u,h,v] of tables){
       const g=patioFrame(u,h,v,angle)
       Q(g,'#72665d',0,.756,0,.914,.054,.914)
       Q(g,dark,0,.36,0,.096,.75,.096)
       Q(g,dark,0,.035,0,.69,.083,.08)
       Q(g,dark,0,.035,0,.08,.083,.69)
     }
     for(const p of seats)chair(...p)
   }
 }
 const contains=(x,z)=>z>=-66.05&&z<=-25.3&&x>=-126.73&&x<=-95.94&&inside(x,z,terrace)
 return {connect,patio,contains}
})()
