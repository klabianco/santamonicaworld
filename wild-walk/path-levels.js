// Vertical profiles for the zoo's mapped steps and the Bashor elevator lobby.
// All reconstructed heights, flight splits and tread counts are estimates.
// See docs/zoo/path-levels.md for the map, photo and terrain evidence.
const ZooLevels=(()=>{
 const profiles=new WeakMap()
 const steel='#31594e',concrete='#c1b7a3',scripps=81.35
 let stripe
 function leg([x,z],[u,v],lo,hi,groups=1,pads,step){
   const l=Math.hypot(u-x,v-z),dx=(u-x)/l,dz=(v-z)/l
   const spans=[],s={x,z,l,dx,dz,lo,hi,spans}
   function span(a,b,y,h,count=0){
     if(b>a+.001)spans.push({a,b,y,h,count})
   }
   if(lo===hi){span(0,l,lo,hi);return s}
   // Split long climbs at level landings. A short rise gets a compact
   // flight between longer pads to keep the treads a normal depth.
   const steps=pads?.[2]||Math.max(1,Math.round(Math.abs(hi-lo)/step))
   const pad=Math.min(1.17,l*.16),gap=groups===1?0:Math.min(2.05,Math.max(.9,(l-2*pad-steps*.32)/(groups-1)))
   const run=pads?l-pads[0]-pads[1]-(groups-1)*gap:Math.min(l-2*pad-(groups-1)*gap,steps*.395)
   let at=pads?pads[0]:(l-run-gap*(groups-1))/2,y=lo
   span(0,at,lo,lo)
   for(let i=0;i<groups;i++){
     const end=Math.round(steps*(i+1)/groups),count=end-Math.round(steps*i/groups)
     const next=at+run*count/steps,h=lo+(hi-lo)*end/steps
     span(at,next,y,h,count)
     if(i+1<groups)span(next,next+gap,h,h)
     y=h;at=next+(i+1<groups?gap:0)
   }
   span(at,l,hi,hi)
   return s
 }
 function floor(s,d){
   for(const t of s.spans)if(d<=t.b){
     // Cross each full tread at its true mid-point height without snapping
     // the camera up or down an entire riser on a single physics frame.
     return t.y+(t.h-t.y)*Math.max(0,(d-t.a)/(t.b-t.a))
   }
   return s.hi
 }
 function height(s,f){return floor(s.level.legs[s.index],s.l*f)}
 // Hippo Trail, below Scripps Aviary. The raw DEM climbs onto the bank
 // behind the Tiger Trail fork and onto the canopy over the lower door.
 // Keep the steep climb in the measured corridor. Under the net the two
 // ends of the passage and the final stair rise are estimates.
 function hippo(grade,points){
   // Short level threshold at the high door. The adjacent bank was
   // clipping the inside edge of the first concrete panel.
   grade(points(175),{via:{1:84.40},to:84.40,blendIn:4,allow:(x,z)=>z<=327})
   grade(points(177).slice(0,2),{from:84.40,to:82.92,blendOut:2.4,allow:(x,z)=>x<=10&&z>=327})
   const outside=points(180),passage=points(179)
   const walk=[...outside,...passage.slice(0,-1).reverse(),...points(178).slice(3,-1).reverse()]
   const east=outside.length-1,west=east+passage.length-1
   // Blend the covered passage into the surrounding banks first. The
   // DEM includes up to four metres of aviary structure at the door.
   grade(walk.slice(east-2,west+3),{from:68.73,to:70.07,via:{2:70.15,[passage.length+1]:69.86},
     radius:8.5,blendIn:6,blendOut:4})
   grade(walk,{blendIn:3.5,to:70.6,via:{
     2:63.43,4:63.57,5:65.34,6:67.62,7:68.18,
     [east]:70.15,[west]:69.86
   }})
 }
 function connect(data){
   const line=id=>data.paths[id][3]
   if(profiles.has(line(74)))return
   const first=id=>H(...line(id)[0]),last=id=>H(...line(id).at(-1))
   // The OSM plan collapses the two stacked circuits into one line. Keep
   // the mapped corners, tower orientation and the lower escape to 83.
   const stair=line(78)
   if(stair.length===4){
     const [a,b,c,e]=stair,d=c.map((v,i)=>v+(e[i]-v)*.765)
     stair.splice(3,0,d,a,b,c)
   }
   const all=[]
   function add(id,y,{groups=[],pads=[],step=.165}={}){
     const p=line(id),width=data.paths[id][1]
     const legs=p.slice(1,y.length).map((v,i)=>leg(p[i],v,y[i],y[i+1],groups[i],pads[i],step))
     const model={id,width,y,legs}
     profiles.set(p,model);all.push(model)
     for(let i=1;i<legs.length;i++)join(legs[i-1],legs[i])
     return legs
   }
   // Each pair of offset rails meets at the intersection of their lines.
   // Mitered landing slabs use the same signed offsets.
   function join(a,b,tail='end',head='start'){
     const sign=tail===head?-1:1
     a[tail]=sign*(a.dx*b.dz-a.dz*b.dx)/(1+sign*(a.dx*b.dx+a.dz*b.dz))
     b[head]=-a[tail]
   }
   add(43,[first(43),77.55,last(43)])
   const deck=Bashor.high
   for(let i=74;i<=77;i++)add(i,line(i).map(()=>deck))
   // A 2021 visitor reports 116 stairs by the elevators. Interpolate that
   // count between the two modeled floors. The landing split is inferred.
   const step=(deck-last(83))/116,landing=n=>deck-n*step
   const top=add(84,[deck,landing(15)],{groups:[2],step})
   const turns=add(78,[15,30,39,54,63,78,88,101].map(landing),{groups:[2,1,2,1,2,1,2],step})
   const exit=add(83,[landing(101),last(83)],{pads:[[.79,.86]],step})
   join(top[0],turns[0]);join(turns.at(-1),exit[0])
   // Repeated lidar bands at 79.86, 78.28, 76.52 and 73.08 m.
   // The drop is on the outer walk. Leave the top landing long enough
   // for the angled atrium deck on 80 to clear the first tread.
   const west=add(20,[ZooTreetops.lift.high,78.28,78.28,78.28,76.52,73.08],{
     groups:[1,1,1,1,2],pads:[[2.04,2.42,10],null,null,[3.5,4.18,10],[3.14,4.51,20]]
   })
   const [u0,v0]=line(20).at(-2),[u1,v1]=line(20).at(-1),len=Math.hypot(u1-u0,v1-v0)
   join(west.at(-1),{dx:(u1-u0)/len,dz:(v1-v0)/len})
   ZooTreetops.levels(add,openings)
   // The intermediate platform is close to 88 m in the 2024 returns.
   // Finish the last riser before the side guard ends at the through walk.
   add(128,[88.60,87.97,last(128)],{pads:[null,[.36,1.45,6]]})
   // Fern Canyon's mapped steps both run uphill. The wider middle walk
   // goes downhill. Taper its end landings to match the narrower flights.
   const upper=add(168,[81.7,82.7,82.7,83.55,last(168),last(168)])
   const canyon=add(169,[81.7,74.7,70.6],{groups:[3,2]})
   const lower=add(170,[first(170),70.6])
   join(upper[0],canyon[0],'start','start')
   join(canyon.at(-1),lower.at(-1),'end','end')
   canyon[0].startWidth=data.paths[168][1]
   canyon.at(-1).endWidth=data.paths[170][1]
   // Keep the upper flight clear of the bend in the boardwalk. The
   // lower flight turns alongside the lift toward the Tiger Trail loop.
   ZooMonkey.grade()
   for(const [id,h] of [[data.monkeyLower,ZooMonkey.lift.low],[data.monkeyUpper,ZooMonkey.lift.high]])add(id,[h,h])
   add(174,[first(174),84.80,ZooDecks.monkeyLanding],{pads:[[1.64,.96,11],[1.03,1.96,16]]})
   // The route map shows stairs at the west door of Scripps. The
   // approach to the other door, after the junction with 44, stays on
   // the ground. The flight splits and number of risers are inferred.
   const rise=(scripps-last(44))/58
   const [head]=add(178,[scripps,scripps-16*rise,scripps-39*rise,last(44)],{
     pads:[[.56,1.08,16],[1.08,.58,23],[.58,.84,19]]
   })
   // Meet the straight end cap of the deck across its full width.
   const [x,z]=line(177).at(-2),u=head.x-x,v=head.z-z
   head.start=(v*head.dx-u*head.dz)/(u*head.dx+v*head.dz)
   add(181,[first(181),last(181)],{pads:[[1.3,1.65]]})
   // Outdoor stairs at Spineless Marvels. Start the second descent
   // before the upper boardwalk crosses the lower landing.
   const {high,low}=ZooBasecamp.lift
   openings[data.marvelsStairs]=[0,.68]
   add(data.marvelsStairs,[high,86.10,86.10,low],{
     pads:[[.26,.24,11],null,[.20,.38,10]]
   })
   const protectedCells=groundCells(data.paving.lanes)
   for(const model of all)if(!isLobby(model.id))clearTreads(model,protectedCells)
 }
 // EarthMotion.height interpolates the four corners around each point.
 // Preserve a grid sample if the open 2 m square around it intersects
 // another path's ground centreline. The loop bounds test X and Z, then
 // the cross product tests separation along the segment's normal.
 function groundCells(lanes){
   const cells=new Set()
   for(const {p} of lanes){
     const flights=profiles.get(p)?.legs.length||0
     for(let i=flights+1;i<p.length;i++){
       const [x,z]=p[i-1],[a,b]=p[i],dx=a-x,dz=b-z,span=Math.abs(dx)+Math.abs(dz)
       for(let u=Math.floor(Math.min(x,a));u<=Math.ceil(Math.max(x,a));u++)
         for(let v=Math.floor(Math.min(z,b));v<=Math.ceil(Math.max(z,b));v++)
           if(Math.abs((u-x)*dz-(v-z)*dx)<span)cells.add(480+u+1001*(300+v))
     }
   }
   return cells
 }
 // Lower only terrain that would project into a flight. Retain the flat
 // elevator lobbies and the spur to Albert's beside the lower landing.
 function clearTreads({legs,width,id},protectedCells){
   const minimum=id===data.marvelsStairs?legs.at(-1).hi:id===174?legs[0].lo:0
   for(const s of legs){
     const {x,z,dx,dz,l}=s,w=width/2+.85
     for(let u=Math.ceil(Math.min(x,x+dx*l)-w);u<=Math.max(x,x+dx*l)+w;u++)
       for(let v=Math.ceil(Math.min(z,z+dz*l)-w);v<=Math.max(z,z+dz*l)+w;v++){
         const k=480+u+1001*(300+v)
         if(protectedCells.has(k))continue
         const t=Math.min(l,Math.max(0,(u-x)*dx+(v-z)*dz))
         if(Math.hypot(u-x-t*dx,v-z-t*dz)>w)continue
         const cut=Math.max(minimum,floor(s,t)-.17)
         heights[k]=Math.min(heights[k],Math.floor(100*cut))
       }
   }
 }
 function rail(a,b){
   const [x,y,z]=a,[u,h,v]=b,l=Math.hypot(u-x,v-z)
   if(l<.005)return
   const n=Math.ceil(l/1.75)
   for(let i=0;i<=n;i++){
     const f=i/n
     Q(scene,steel,x+(u-x)*f,y+(h-y)*f+.49,z+(v-z)*f,.06,1.22,.06)
   }
   for(const offset of cpu?[.38,.72,1.1]:[.18,.36,.54,.72,.9,1.1]){
     const cap=offset===1.1
     L(scene,cap?steel:'#778780',[x,y+offset,z],[u,h+offset,v],cap?.072:.018,box)
   }
   EarthMotion.wall(trailSolids,x,z,u,v,Math.min(y,h)-.1,Math.max(y,h)+1.10,.028)
 }
 // A bank or lower path can carry a crown across a visitor's face on
 // the storey above. Use the same indexed floors as the walking camera.
 // Keep roots and trunks, and preserve the parts above and below the path.
 function trimCanopy(patches){
   for(let i=patches.length-1;i>=0;i--){
     const patch=patches[i],[x,y,z,w,h]=patch
     const nearby=trailCells.get(Math.floor(x/cellSize)+','+Math.floor(z/cellSize))
     if(!nearby)continue
     let r=w*.53,bottom=y-h/2,top=y+h/2
     for(const s of nearby){
       const reach=r+s.width/2
       if(x<s.minX-reach||x>s.maxX+reach||z<s.minZ-reach||z>s.maxZ+reach)continue
       const dx=x-s.x,dz=z-s.z,f=Math.min(1,Math.max(0,(dx*s.a+dz*s.b)/(s.l*s.l)))
       const d=Math.hypot(dx-f*s.a,dz-f*s.b)-s.width/2
       if(d>=r)continue
       const a=surfaceY(s,Math.max(0,f-reach/s.l)),b=surfaceY(s,Math.min(1,f+reach/s.l)),c=surfaceY(s,f)
       const lo=Math.min(a,b,c)+.42,hi=Math.max(a,b,c)+2.16
       if(bottom>hi||top<lo)continue
       // Keep the larger area, by shortening or by narrowing the
       // curved leaf cards. Subsequent tiers can only reduce that area.
       const width=Math.max(d,0),area=width*(top-bottom)
       if((top-hi)*r>=area&&top-hi>=lo-bottom)bottom=hi
       else if((lo-bottom)*r>=area)top=lo
       else r=width
       if(r<.1||top-bottom<.2)break
     }
     if(r<.1||top-bottom<.2)patches.splice(i,1)
     else{
       patch[1]=(top+bottom)/2
       patch[3]=r/.53
       patch[4]=top-bottom
     }
   }
 }
 function podium(){
   // One platform, no rails dividing the three elevator lanes. Leave an
   // opening along the northern edge for the descending stair.
   function at(u,v){
     const [x,z]=Bashor.world(u,v)
     return [x,Bashor.high,z]
   }
   function pad(a,b,c,d){
     const [x,y,z]=at((a+b)/2,(c+d)/2)
     Q(scene,concrete,x,y-.075,z,b-a,.15,d-c).rotation.y=-Math.PI/6
     Q(scene,steel,x,y-.235,z,b-a,.17,d-c).rotation.y=-Math.PI/6
   }
   pad(-6.67,7.45,-8.66,-6.84)
   // The elevator car supplies the floor in the shaft. A solid slab
   // across this rectangle would cut through riders as the lift arrives.
   pad(-6.67,7.45,-4.81,-3.78)
   pad(-6.67,-1.67,-3.78,4.36)
   pad(1.67,7.45,-3.78,4.36)
   pad(-6.67,7.45,4.36,10.24)
   pad(-6.67,-3.85,-6.84,-4.81)
   pad(5.52,7.45,-6.84,-4.81)
   const rim=[[-6.67,10.24],[-6.67,-8.66],[7.45,-8.66],[7.45,10.24],[-3.70,10.24]]
   const slot=[[-3.85,-6.84],[5.52,-6.84],[5.52,-4.81],[-3.85,-4.81]]
   const wire=ZooDecks.fence()
   for(let i=1;i<rim.length;i++)ZooDecks.rail(at(...rim[i]),at(...rim[i-1]),'bashor',wire.mesh)
   wire.finish()
   for(let i=1;i<slot.length;i++)rail(at(...slot[i-1]),at(...slot[i]))
 }
 // Stop the side guards before the through lane at each landing.
 const openings={20:[.73,0],43:[1.3,1],83:[0,1.6],128:[0,1.45],
   174:[1.64,1.4],178:[0,1.5],181:[1.5,1.5]}
 const isLobby=id=>id>=74&&id<=77||id===data.monkeyUpper||id===data.monkeyLower
 function build({id,width,legs}){
   if(isLobby(id)){if(id===74)podium();return}
   const tower=id===78||id===83||id===84
   const landing=id===20&&ZooTreetops.guardEnds().map(([x,z])=>[x,legs[0].hi,z])
   stripe??=new T.PlaneGeometry(1,1)
   for(const s of legs){
     const {x,z,dx,dz,l}=s,angle=Math.atan2(dx,dz)
     const breadth=t=>t===0&&s.startWidth||t===l&&s.endWidth||width
     function edge(t,y,side){
       const r=side*(breadth(t)/2-.05)
       const d=t+r*((t===0?s.start:t===l?s.end:0)||0)
       return [x+dx*d+dz*r,y,z+dz*d-dx*r]
     }
     for(const {a,b,y,h,count} of s.spans){
       const mid=(a+b)/2
       if(count){
         const run=(b-a)/count,rise=(h-y)/count,depth=Math.abs(rise)+.14
         // The landing continues half a tread into the flight at each
         // end. Every vertical face is then a full riser of equal height.
         for(let j=0;j<=count;j++){
           const lo=a+Math.max(0,j-.5)*run,hi=a+Math.min(count,j+.5)*run
           const d=(lo+hi)/2,top=y+j*rise
           Q(scene,concrete,x+dx*d,top-depth/2,z+dz*d,width,depth,hi-lo+.003).rotation.y=angle
           // Mark each descending edge once so sunlit treads stay legible.
           if(rise>0?j===0:j===count)continue
           const e=rise>0?lo+.042:hi-.042
           add(scene,stripe,'#8f887a',x+dx*e,top+.004,z+dz*e,width-.095,.032,1)
             .rotation.set(-Math.PI/2,angle,0,'YXZ')
         }
         if(tower){
           const run=b-a,rise=h-y
           Q(scene,steel,x+dx*mid,(y+h)/2-.29,z+dz*mid,width-.09,.085,Math.hypot(run,rise))
             .rotation.set(-Math.atan2(rise,run),angle,0,'YXZ')
         }
       }else{
         // Only the end of a landing needs beveling. Avoid coplanar slabs
         // at turns and cover the triangular gap at the outside corner.
         const start=a===0&&s.start||0,end=b===l&&s.end||0
         let g=box
         if(start||end){
           g=box.clone()
           const pos=g.attributes.position
           for(let j=0;j<pos.count;j++){
             const z=pos.getZ(j),offset=pos.getX(j)*breadth(z<0?a:b)
             pos.setX(j,offset/width)
             pos.setZ(j,z+offset*(z<0?start:end)/(b-a))
           }
           g.computeVertexNormals()
         }
         add(scene,g,concrete,x+dx*mid,y-.12,z+dz*mid,width,.24,b-a).rotation.y=angle
         if(tower)add(scene,g,steel,x+dx*mid,y-.28,z+dz*mid,width,.08,b-a).rotation.y=angle
       }
       for(const side of [-1,1]){
         const from=edge(a,y,side),to=edge(b,h,side)
         L(scene,steel,[from[0],y-.195,from[2]],[to[0],h-.195,to[2]],.15,box)
         // The slot already has a top-level guard. Start the stair rail
         // at its mouth, keeping the western elevator approach open.
         if(id===84&&a===0)continue
         // The north rail clears both the atrium at the top of the
         // flight and the walk from the rear lift door at the bottom.
         const turn=landing&&side<0
         const start=turn?legs[0].spans[0].b:openings[id]?.[0]||0
         const lo=s===legs[0]?Math.max(a,start):a
         const hi=s===legs.at(-1)?Math.min(b,l-(openings[id]?.[1]||0)):b
         if(hi<=lo)continue
         const A=turn&&s===legs[1]&&a===0?landing[0]:edge(lo,floor(s,lo),side)
         const B=turn&&s===legs[0]&&b===l?landing[1]:edge(hi,floor(s,hi),side)
         if(id===174||id===178)ZooDecks.rail(side>0?B:A,side>0?A:B,'monkey')
         else rail(A,B)
       }
     }
   }
 }
 return {connect,hippo,scripps,trimCanopy,profile:(id,p)=>profiles.get(p)||null,build,height}
})()
