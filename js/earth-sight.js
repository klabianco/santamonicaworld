// Line of sight for objects in EarthMotion's local metre grid. The world
// uses (x, height, z), while the collision grid uses (x, z, height).
const EarthSight=(()=>{
 // Clip a sight line to each solid instead of testing a visitor-sized
 // capsule at fixed intervals. Thin rails can fall between samples.
 function crosses(from,to,solid){
   let a=0,b=1
   function clip(start,delta,lo,hi){
     if(Math.abs(delta)<1e-9)return start>=lo&&start<=hi
     const x=(lo-start)/delta,y=(hi-start)/delta
     a=Math.max(a,Math.min(x,y));b=Math.min(b,Math.max(x,y))
     return a<b
   }
   if(!clip(from.y,to.y-from.y,solid.z0,solid.z1))return false
   const dx=to.x-from.x,dz=to.z-from.z
   if(solid.kind==='circ'){
     const x=from.x-solid.x,z=from.z-solid.y
     const t=Math.max(a,Math.min(b,-(dx*x+dz*z)/(dx*dx+dz*dz||1)))
     return (x+dx*t)**2+(z+dz*t)**2<solid.r**2
   }
   const x=from.x-solid.cx,z=from.z-solid.cy
   const c=Math.cos(solid.ry),s=Math.sin(solid.ry)
   return clip(c*x+s*z,c*dx+s*dz,solid.lx0,solid.lx1)&&
     clip(s*x-c*z,s*dx-c*dz,solid.lz0,solid.lz1)
 }
 function clear(from,to,grid,height,owner){
   const dx=to.x-from.x,dz=to.z-from.z,dist=Math.hypot(dx,dz)
   if(height)for(let m=.45;m<dist;m+=.45){
     const t=m/dist
     if(height(from.x+dx*t,from.z+dz*t)>from.y+t*(to.y-from.y))return false
   }
   if(!grid?.solids)return true
   const ix=Math.floor(Math.min(from.x,to.x)/12),ex=Math.floor(Math.max(from.x,to.x)/12)
   const iz=Math.floor(Math.min(from.z,to.z)/12),ez=Math.floor(Math.max(from.z,to.z)/12)
   for(let x=ix;x<=ex;x++)for(let z=iz;z<=ez;z++){
     const group=grid.solids.get(x+','+z)
     if(!group)continue
     for(const c of group){
       if(c.active===false)continue
       if(owner&&(c.cx??c.x)===owner.x&&(c.cy??c.y)===owner.z)continue
       if(crosses(from,to,c))return false
     }
   }
   return true
 }
 // A point in normalized device coordinates, projected by the renderer.
 // Weight the middle of the screen more strongly than a near edge.
 function score(ndc,meters){
   if(!(Math.abs(ndc.x)<=1&&Math.abs(ndc.y)<=1&&Math.abs(ndc.z)<=1))return Infinity
   return ndc.x**2+ndc.y**2+meters*.012
 }
 return {clear,score}
})()
