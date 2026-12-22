// Door positions, interior layouts and connecting pavement are estimates.
// One local frame per room: +Z points out to the trail, -Z to the counter.
const ZooVenues=(()=>{
 const all=[],byBlock=new Map(),street=[]
 const windows=new Set(['Lagoon Terrace','Jungle Snacks','Hua Mei Café','Safari Kitchen',
   'Treetops Canteen','The Bridge','Tundra Treats','Rocks Box'])
 // Front Street and the Outback use hand-built facades. Keep the two
 // Sydney's Grill entrances in opposite bays away from the shared corner.
 // Name, facade centre, yaw, frontage, length of public approach, bay offset.
 const fronts=[
   ['Sandwich Company',144.32,239.64,-1.305,13.75,11],
   // Leave the mapped passage to the service gate clear of the end wall.
   ['Lagoon Terrace',140.42,225.35,-1.305,10.46,12],
   ['Zootique',151.87,270,-1.305,12,15],
   ['Sydney’s Grill',114.17,6.59,-2.282,14.62,4,1],
   ['Sydney’s Shoppe',152.93,-16.84,-.796,9.34,12],
   ['Sydney’s Grill',124.84,6.63,2.30,13.65,4,-1]
 ]
 // map.json block, front edge, clear room width/depth, approach length
 // and lateral displacement at the trail. Edges are zero-based.
 const buildings=[
   ['Hua Mei Café',8,2,9.5,5.3,2.7],
   ['Treetops Bistro',22,7,4.2,4.4,1.15],
   ['Treetops Canteen',40,3,3.2,4.7,2.1],
   ['Jungle Snacks',26,4,5.8,3.3,2],
   ['Sabertooth Mexican Grill',32,13,7,5.3,3],
   ['Panda Shop',24,7,3.45,5,4.5],
   ['Safari Kitchen',12,2,6,5.3,10],
   ['Kids Store',11,1,4.45,5.3,4],
   ['Tundra Treats',29,2,6,4.1,2],
   ['Ituri Forest Outpost',63,3,4.8,4.3,3],
   ['Rocks Box',43,0,5.3,4,4.5],
   ['Albert’s Restaurant',25,1,7.5,5.3,1.15],
   ['The Bridge',46,3,4.7,5.2,2.5]
 ]
 function connect(data,polygon){
   for(const [name,x,z,a,span,reach,bay] of fronts){
     const offset=bay?bay*span/8:0
     const v=room(name,x+offset*C(a),z-offset*S(a),a,bay?5.4:8,bay?4.1:5.5,reach)
     Object.assign(v,{span,offset,sydney:!!bay})
     street.push(v)
   }
   for(const [name,i,j,w,d,reach,shift] of buildings){
     // Treetops and Rocks Box have an approach vertex in the middle
     // of the frontage. Keep the two adjacent wall spans together.
     const raised=i===22||i===25,split=raised||i===43,p=data.blocks[i][0],[x,z]=p[j],[u,v]=p[j+(split?2:1)]
     const [X,Z]=split?p[j+1]:[(x+u)/2,(z+v)/2]
     let a=Math.atan2(z-v,u-x)
     if(inside(X+S(a)*.1,Z+C(a)*.1,p))a+=pi
     const r=room(name,X,Z,a,w,d,reach,shift)
     r.edge=j
     if(raised)r.level=i===25?ZooTreetops.lift.low:ZooTreetops.lift.high
     if(split){
       r.offset=(X-(x+u)/2)*r.c-(Z-(z+v)/2)*r.s
       r.faceWidth=Math.hypot(x-u,z-v)
     }
     byBlock.set(i,r)
   }
   const courts=data.paving.courts
   for(const v of all){
     const {point,w,d,x,z,reach,shift}=v
     const court=(p,material)=>{if(!v.level)courts.push(polygon(p,material))}
     court([point(-w/2,-d),point(w/2,-d),point(w/2,.5),point(-w/2,.5)],'wood')
     const half=v.span?2.5:1.55
     const approach=[point(-half,-.25),point(half,-.25),point(half,.7),
       point(shift+half,reach),point(shift-half,reach),point(-half,.7)]
     v.approach=approach
     court(approach,'concrete')
     if(v.name==='Lagoon Terrace'){
       v.terrace=[point(-5.2,0),point(5.2,0),point(5.2,7),point(-5.2,7)]
       court(v.terrace,'patio')
     }
     // Grade just the floor in the shared one-metre terrain grid. Both
     // collision and the tiled mesh then meet the same level threshold.
     const grade=Math.round(H(x,z)*100)
     v.y=v.level??(grade/100+.025)
     for(let i=Math.floor(x)-9;i<=x+9;i++)for(let j=Math.floor(z)-9;j<=z+9;j++){
       if(contains(v,i,j,.85)||v.terrace&&inside(i,j,v.terrace)){
         const k=(j+300)*1001+i+480
         heights[k]=v.level?Math.min(heights[k],Math.floor((v.level-.18)*100)):grade
       }
     }
     for(const [tx,tz] of data.trees){
       if((contains(v,tx,tz,.5)||inside(tx,tz,approach)||v.terrace&&inside(tx,tz,v.terrace))&&!goneTree([tx,tz]))GONE_TREES.push([tx,tz])
     }
   }
 }
 function room(name,x,z,a,w,d,reach,shift=0){
   const c=C(a),s=S(a),point=(u,t)=>[x+c*u+s*t,z-s*u+c*t]
   const v={name,x,z,a,c,s,point,w,d,reach,shift,windowService:windows.has(name),shop:/Shop|Store|Outpost|Zootique/.test(name)}
   all.push(v)
   return v
 }
 function contains(v,x,z,pad=0){
   const dx=x-v.x,dz=z-v.z
   if(Math.abs(dx)>9+pad||Math.abs(dz)>9+pad)return false
   const t=dx*v.s+dz*v.c
   return t<=pad&&t>=-v.d-pad&&Math.abs(dx*v.c-dz*v.s)<=v.w/2+pad
 }
 const at=(x,z,pad,h)=>all.find(v=>(h==null||!v.level||Math.abs(v.level-h)<.55)&&contains(v,x,z,pad??(v.windowService?1.2:0)))||Spineless.at(x,z,pad)
 function floor(x,z,h){
   if(x< -114||x> -84||z<294||z>335)return
   for(const id of [22,25]){
     const v=byBlock.get(id)
     if(v&&Math.abs(v.level-h)<.5&&(contains(v,x,z,.12)||inside(x,z,v.approach)))return v.level
   }
 }
 function planted(x,z){
   return !all.some(v=>Math.abs(x-v.x)<18&&Math.abs(z-v.z)<18&&
     (contains(v,x,z,.75)||inside(x,z,v.approach)||v.terrace&&inside(x,z,v.terrace)))
 }
 function clearPatio(x,z){
   return all.every(v=>{
     const dx=x-v.x,dz=z-v.z,t=dx*v.s+dz*v.c
     if(t< -1||t>v.reach+1)return true
     return Math.abs(dx*v.c-dz*v.s-v.shift*t/v.reach)>2.45
   })
 }
 // Split both masonry and contact surfaces at the door. Never open
 // the rest of a mapped footprint or the space behind the counter.
 function build(v,i){
   const {x,z,a,w,d,y,point,name,shop}=v
   const first=!v.built
   if(v.group){
     scene.remove(v.group)
     v.group.traverse(m=>{
       if(!m.isMesh)return
       m.material.map?.dispose();m.material.dispose();m.geometry.dispose()
     })
   }
   const g=v.group=group(scene,x,y,z,a)
   const lagoon=name==='Lagoon Terrace',boutique=name==='Zootique'
   const timber='#59402d',trim=v.level?'#f2e6ce':boutique?'#ded6ad':shop?'#25564e':'#743f31'
   const gap=v.windowService?(lagoon?3.4:Math.min(w/2-.13,i===8?4.56:2.5)):boutique?1.78:1.13
   v.gap=gap
   const solid=(left,right,front,back,height=4.5)=>{
     if(first)EarthMotion.addPackOBB(trailSolids,x,z,-a,left,right,-front,-back,y-1.5,y+height)
   }
   let span=v.span,top=4.46,base=-1.06,paint=v.sydney?'#ce8b37':'#b48b56'
   if(i!=null){
     const [p,h,color]=data.blocks[i],tree=[22,25,40].includes(i)
     const level=Math.max(h,y+3.55)
     top=level-y
     base=Math.min(-1,...p.map(q=>H(...q)-y-1))
     paint=v.level?'#286356':tree?'#805f41':new T.Color(...color.map(n=>n/255)).convertSRGBToLinear().lerp(new T.Color('#dcc6a2'),.34)
     roof(p,level,color)
     if(tree)treehouseRoof(p,level,i)
     for(let j=0;j<p.length-1;j++){
       const [b,c]=p[j],[u,t]=p[j+1],len=Math.hypot(u-b,t-c)
       if(j===v.edge){span=v.faceWidth||len;continue}
       if(v.faceWidth&&j===v.edge+1)continue
       const wall=group(g,0,0,0,Math.atan2(c-t,u-b)-a)
       wall.position.copy(g.worldToLocal(new V((b+u)/2,y,(c+t)/2)))
       Q(wall,paint,0,(top+base)/2,0,len+.07,top-base,.14)
       Q(wall,v.level?trim:timber,0,top-.23,0,len+.14,.19,.23)
       if(i===22&&j===9||i===25&&j===3)ZooTreetops.siding(wall,0,len,base,top,.077)
       if(i===22&&j===9){
         ZooTreetops.shutters(wall,.54,ZooTreetops.lift.stops[1].y+1.62-y)
         ZooTreetops.shutters(wall,-.91,1.55)
       }
       if(first)EarthMotion.wall(trailSolids,b,c,u,t,y+base,level,.07)
     }
     if(i===8||i===43){
       paint=i===8?'#c84324':'#954736'
       venueCourtFront(g,i,span,top,gap,v.offset)
     }else{
       Q(g,trim,0,2.95,.15,Math.min(span+.18,5.4),.73,.27)
       const board=({26:'#613721',29:'#1b5276',46:'#53291b'})[i]||'#23423b'
       if(name!=='Panda Shop'&&name!=='Kids Store')
         placard(g,0,2.95,.297,Math.min(span,5.25),.68,board,[[name,.5,.57,'#ffe4ad','bold italic']])
       if(v.windowService)paint=({26:'#8dada0',46:'#bf7142'})[i]||paint
       Q(g,timber,0,3.38,.32,Math.min(span+.28,5.6),.13,.93)
     }
     if(v.level){
       if(i===25){
         // The lower bridge ends one stride short of the restaurant.
         Q(g,'#886847',0,-.088,.625,2.32,.176,1.28)
         for(const u of [-1.127,1.127]){
           L(g,'#30564d',[u,1.05,0],[u,1.05,1.26],.045)
           if(first)EarthMotion.wall(trailSolids,...point(u,0),...point(u,1.26),y-.06,y+1.1,.045)
         }
         if(first)EarthMotion.wall(trailSolids,...p[v.edge],...p[v.edge+2],y+2.55,level,.08)
         placard(g,0,ZooTreetops.lift.high-y+1.59,.093,1.68,.57,'#23433a',[
           ['Albert’s Restaurant',.34,.32,'#fff4dc','bold italic'],['Elevator to level 1',.73,.22,'white']])
       }
       // Close the bottom of the wall beneath the elevated threshold.
       Q(g,paint,0,(base-.16)/2,-.045,gap*2,-base-.16,.17)
     }
   }else{
     if(boutique)paint='#d7d3ad'
     if(lagoon)paint='#92856b'
     const offset=v.offset
     for(const s of [-1,1]){
       const u=s*(span/2-.08)-offset
       Q(g,paint,u,1.7,-2.88,.16,5.52,5.76)
       solid(u-.08,u+.08,0,-5.76)
     }
     Q(g,paint,-offset,1.7,-5.7,span,5.52,.15)
     solid(-span/2-offset,span/2-offset,-5.62,-5.78)
     Q(g,paint,-offset,4.39,-2.87,span,.14,5.74)
   }
   for(const s of [-1,1]){
     const end=s*span/2-(v.offset||0),u=(end+s*gap)/2,len=Math.abs(end)-gap
     Q(g,paint,u,(top+base)/2,-.045,len,top-base,.17)
     if(v.level)ZooTreetops.siding(g,u,len,base,top,.046)
     solid(u-len/2,u+len/2,v.span?.39:.05,-.15)
     Q(g,trim,s*(gap+.06),1.33,.043,.15,2.68,.23)
     if(!v.windowService&&!boutique)Q(g,'#e5bd72',s*(gap+.06),1.34,.165,.055,2.62,.025)
     Q(g,'#eac890',s*w/2,1.51,-d/2,.14,3.1,d)
     solid(s*w/2-(shop?.35:.15),s*w/2+(shop?.35:.15),0,-d)
   }
   Q(g,paint,0,(top+2.52)/2,-.045,2*gap,top-2.52,.17)
   if(v.level)ZooTreetops.siding(g,0,2*gap,2.52,top,.046)
   Q(g,trim,0,2.55,.04,2*gap+.29,.16,.25)
   Q(g,'#fff0cf',0,3.12,-d/2,w,.14,d)
   if(first){
     // The same sight grid shortens the orbit before a low lintel or ceiling.
     EarthMotion.addPackOBB(trailSolids,x,z,-a,-gap,gap,-.16,.16,y+2.47,y+top)
     EarthMotion.addPackOBB(trailSolids,x,z,-a,-w/2,w/2,0,d,y+3.05,y+top)
   }
   Q(g,timber,0,1.52,-d,w,3.1,.12)
   Q(g,'#c48d59',0,-.08,-d/2,w,.16,d)
   if(!v.windowService){
     Q(g,boutique?'#524d4c':trim,0,.008,-.36,2.15,.016,.72)
     for(const s of [-1,1])Q(g,'#f4ce81',s*.97,.019,-.36,.04,.012,.64)
   }
   if(v.windowService){
     solid(-w/2,w/2,.08,-d)
     const width=gap*2+.15
     venueDecor(group(g,0,0,d-1.3),name,false,width,d,true)
     Q(g,'#3b2f28',0,.5,-.056,width,1,.17)
     for(let j=0;j<9;j++)Q(g,j%2?'#704332':'#834e34',0,.1+j*.105,.045,width,.094,.06)
     Q(g,i===43?'#b8bdbf':'#29272b',0,1,i===43?.12:.009,width+.07,.084,i===43?.47:.31)
     if(i===26)Q(g,'#25726d',0,2.52,.45,width+.22,.12,1.14).rotation.x=.19
   }else{
     // The dining tables block feet, but leave a clear sight line to the seats.
     if(name==='Albert’s Restaurant'){
       solid(-w/2,w/2,1.15-d,-d,1.04)
       solid(-w/2,w/2,.1-d,-d)
     }else solid(-w/2,w/2,1.15-d,-d)
     venueDecor(g,name,shop,w,d)
     if(shop&&!boutique)venueShopFront(g,name,w)
   }
   v.built=true
   return g
 }
 return {all,street,byBlock,connect,build,at,floor,clearPatio,planted}
})()
