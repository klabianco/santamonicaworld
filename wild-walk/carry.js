// The patio chair is 51.2 cm wide and 47 cm deep. Test its footprint at
// hand height in both views, including the space swept by a turn. All
// coordinates here are in metres in the zoo's horizontal x,z plane.
const ZooCarry=(()=>{
 const reach=.654,lift=.506
 const size={L:.48,W:.52}
 const box={kind:'obb',lx0:-size.L/2,lx1:size.L/2,lz0:-size.W/2,lz1:size.W/2}
 const obstacle={L:0,W:0}
 function setBox(x,z,a,offset){
   box.cx=x+Math.cos(a)*offset;box.cy=z+Math.sin(a)*offset;box.ry=a
 }
 function covers(x,z,a,px,pz,r){
   setBox(x,z,a,reach)
   return !!EarthMotion.resolveCircleVsSolid(px,pz,r,box)
 }
 function hit(c){
   if(c.kind==='circ'){
     const h=EarthMotion.resolveCircleVsSolid(c.x,c.y,c.r,box)
     if(h){h.nx=-h.nx;h.ny=-h.ny}
     return h
   }
   // An oriented wall box need not be centred on its local origin.
   const dir=c.ry||0,cs=Math.cos(dir),sn=Math.sin(dir)
   const u=(c.lx0+c.lx1)/2,v=(c.lz0+c.lz1)/2
   obstacle.L=c.lx1-c.lx0;obstacle.W=c.lz1-c.lz0
   return EarthMotion.carContact(box.cx-c.cx-u*cs-v*sn,box.cy-c.cy-u*sn+v*cs,box.ry,size,dir,obstacle)
 }
 function contact(x,z,h,a,grid,ignore,offset=reach,bottom=lift){
   setBox(x,z,a,offset)
   let best=null
   const y=h+bottom
   function check(list){
     if(!list)return
     for(const c of list){
       if(c===ignore||c.active===false||y+.92<=c.z0||y>=c.z1)continue
       const q=hit(c)
       if(q&&q.pen>.00001&&(!best||q.pen>best.pen))best=q
     }
   }
   // Same 12 m bins as EarthMotion. The chair's half diagonal is 35.4 cm.
   if(grid.solids){
     const right=Math.floor((box.cx+.36)/12),far=Math.floor((box.cy+.36)/12)
     for(let i=Math.floor((box.cx-.36)/12);i<=right;i++)
       for(let j=Math.floor((box.cy-.36)/12);j<=far;j++)check(grid.solids.get(i+','+j))
   }
   check(grid.dynSolids)
   return best
 }
 function pivot(x,z,h,from,to,grid,people){
   const da=Math.atan2(Math.sin(to-from),Math.cos(to-from))
   if(Math.abs(da)<.00001)return to
   const steps=Math.ceil(Math.abs(da)/.068)
   let angle=from
   for(let i=1;i<=steps;i++){
     const a=from+da*i/steps
     if(contact(x,z,h,a,grid)||people?.(x,z,h,a))break
     angle=a
   }
   return angle
 }
 function move(body,next,surface,grid,people){
   if(!next)return null
   const distance=Math.hypot(next.x-body.x,next.z-body.y)
   // Correct only the component pushing the chair into the solid. Run
   // the feet through the normal path and wall checks again after sliding.
   for(let i=0;i<4;i++){
     const q=contact(next.x,next.z,next.h,body.ang,grid)
     if(!q)break
     if(q.pen>distance+.001)return null
     const inward=Math.min(0,q.nx*body.vx+q.ny*body.vy)
     body.vx-=inward*q.nx;body.vy-=inward*q.ny
     next=surface(next.x+q.pen*q.nx,next.z+q.pen*q.ny,body.gh)
     if(!next)return null
   }
   if(contact(next.x,next.z,next.h,body.ang,grid))return null
   if(people?.(next.x,next.z,next.h,body.ang)&&!people(body.x,body.y,body.gh,body.ang))return null
   return next
 }
 return {reach,lift,contact,pivot,move,covers}
})()
