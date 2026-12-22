// The landing coordinates are local metres, with yaw measured from south.
// Field references and elevation estimates in docs/zoo/basecamp-bridge.md.
const ZooBasecamp=(()=>{
 const lift={x:168.81,z:459.65,a:.084,low:84.38,high:88.02}
 const bridgeLevels=[lift.high,87.81]
 const landing=(u,t)=>[lift.x+u*C(lift.a)+t*S(lift.a),lift.z-u*S(lift.a)+t*C(lift.a)]
 function connect(d){
   if(d.marvelsStairs!=null)return
   // A grid-rounded canopy point otherwise puts a full trunk on
   // both elevator landings. Keep its original procedural seed.
   const trunk=d.trees.find(([x,z])=>x===170&&z===461)
   if(trunk){trunk.splice(0,2,173,456);trunk.push(170,461)}
   // Keep the corner entrance node on 122, and insert a junction
   // on the last straight before it. No existing path changes index.
   const approach=d.paths[122][3],a=approach.at(-1),b=approach.at(-2)
   const junction=a.map((v,i)=>v+.4*(b[i]-v))
   approach.splice(-1,0,junction)
   const stairs=[[170.82,461.19],[174.12,461.58],[175.63,461.72],[178.59,463.8]]
   const line=[landing(0,1.15),[167.16,463.15],[167.76,465.75],[170.47,467.38],
     [173.99,467.84],[176.64,466.31],stairs.at(-1),[181.77,463.1],[183.87,460.7],
     [183.8,456.84],[185.97,454.02],[188.21,452.87],[191.33,451.24],junction]
   d.marvelsStairs=d.paths.push(['',2.22,false,stairs])-1
   d.marvelsWalk=d.paths.push(['',3.15,false,line])-1
 }
 // The upper landing overlaps a ground-level walk. The early part of
 // the latter is hidden in the airborne data and follows the upper bend.
 let apron,rails
 function floor(x,z,h){
   if(!apron||!ZooPaths.contains(apron,x,z))return
   if(h==null||Math.abs(h-lift.high)<1)return lift.high
   if(Math.abs(h-lift.low)<1)return lift.low
 }
 function grade(){
   const line=data.paths[data.marvelsWalk][3]
   // The interpolated terrain under the deck is up to 1.6 m below the
   // lower visitor walk. Keep its approaches on the surveyed lower level.
   for(let x=163;x<=195;x++)for(let z=447;z<=471;z++){
     let d=Infinity
     for(let j=1;j<line.length;j++){
       const [u,v]=line[j-1],[a,b]=line[j],dx=a-u,dz=b-v
       const t=Math.max(0,Math.min(1,((x-u)*dx+(z-v)*dz)/(dx*dx+dz*dz)))
       d=Math.min(d,Math.hypot(x-u-t*dx,z-v-t*dz))
     }
     if(d>=3.4)continue
     const at=(z+300)*1001+x+480,k=Math.min(1,(3.4-d)/1.15)
     heights[at]=Math.round(heights[at]*(1-k)+100*lift.low*k)
   }
   // Lower the last covered grid row below the car floor. The silver
   // sill and the apron begin exactly at the front of the well.
   for(let x=167;x<=170;x++){
     const i=759*1001+x+480
     heights[i]=Math.min(heights[i],Math.round(100*(lift.low-.12)))
   }
   // Extend the walk court to overlap the deck's interior. The visible
   // slab only extends to the edge of the concrete.
   apron=ZooPaths.polygon([[166.35,459.86],landing(2.1,0),[170.95,460.09],
     [170.69,462.29],[170.04,462.76],[166.35,462.89]],'concrete')
   data.paving.courts.push(apron)
   // Fixed shaft returns leave a 2.26 m × 2.48 m clear car well.
   for(const [u,t,v,w] of [[-1.19,0,-1.19,-2.55],[1.19,0,1.19,-2.55],
     [-1.19,-2.55,1.19,-2.55],[-1.19,0,1.19,0]]){
     EarthMotion.wall(trailSolids,...landing(u,t),...landing(v,w),lift.low-1,lift.high+4.5,.06)
   }
   rails=lowerGuards(line)
   for(const [edges,y] of [[guards(),lift.high],[rails,lift.low]]){
     for(const [a,b] of edges)EarthMotion.wall(trailSolids,...a,...b,y-.06,y+1.12,.05)
   }
   for(const [x,z,w] of [[164.25,464.85,2.4],[163.2,462.3,3.2],[173.11,464.04,1.78],
     [172.1,464.03,2.06],[171.7,457.85,2.2],[187.62,460.42,2.8],[188.0,455.42,2.3],
     [186.87,463.36,2.6],[186.32,464.27,1.96],[180.4,457.8,2.7]]){
     const h=H(x,z)
     patches.push([x,h+.86,z,w,2.73,7],[x+.16,h+1.45,z,w*.97,3.26,6])
   }
 }
 function lowerGuards(line){
   // Offset both rails as a single connected strip around each bend.
   // The inside rail ends before the common landing with the stairs.
   const normals=line.slice(1).map(([x,z],i)=>{
     const [u,v]=line[i],d=Math.hypot(x-u,z-v)
     return [(v-z)/d,(x-u)/d]
   })
   const ranges=[]
   for(const side of [-1,1]){
     const rail=[]
     for(let i=0;i<=(side<0?5:8);i++){
       const [x,z]=line[i],a=normals[Math.max(0,i-1)],b=normals[i]
       const r=side*1.55/(1+a[0]*b[0]+a[1]*b[1]),trim=i?0:1.08
       const q=[x+(a[0]+b[0])*r+b[1]*trim,z+(a[1]+b[1])*r-b[0]*trim]
       if(i)ranges.push([rail.at(-1),q])
       rail.push(q)
     }
   }
   return ranges
 }
 function guards(){
   const p=apron.p
   return [[p[1],p[2]],[p[3],p[4]],[p[4],[167.3,462.88]]]
 }
 function rail(a,b,y){
   const count=Math.ceil(Math.hypot(a[0]-b[0],a[1]-b[1])/1.75)
   const at=(t,h)=>[a[0]*(1-t)+b[0]*t,y+h,a[1]*(1-t)+b[1]*t]
   for(let i=0;i<=count;i++)L(scene,'#384240',at(i/count,0),at(i/count,1.12),.047)
   L(scene,'#a6aba4',at(0,1.12),at(1,1.12),.049)
   L(scene,'#706e64',at(0,.07),at(1,.07),.135,box)
   for(let i=2;i<11;i++)L(scene,'#68756f',at(0,.1*i),at(1,.1*i),.01)
 }
 // Leaf inlays beside the public elevator. The film at 00:52 gives
 // the order of the colours and the first turn, not surveyed sizes.
 function inlays(g){
   const y=lift.high-lift.low
   const path=new T.Shape()
   path.moveTo(1.51,-2.55)
   path.bezierCurveTo(1.6,-2.22,1.58,-1.02,.45,-1.01)
   path.bezierCurveTo(-.59,-1,-.38,-2.26,-1.01,-2.26)
   path.bezierCurveTo(-1.28,-2.26,-1.22,-1.89,-1.43,-1.7)
   path.bezierCurveTo(-1.39,-1.81,-1.32,-2.45,-.98,-2.45)
   path.bezierCurveTo(-.16,-2.45,-.23,-1.27,.47,-1.27)
   path.bezierCurveTo(1.2,-1.28,1.23,-2.08,1.28,-2.60)
   path.closePath()
   add(g,new T.ShapeGeometry(path).rotateX(-pi/2),'#91889e',0,y+.012,0,1,1,1)
   const tail=new T.Shape()
   tail.moveTo(-1.55,-1.11)
   tail.bezierCurveTo(-1.1,-1.56,-1.24,-2.2,-1.03,-2.2)
   tail.bezierCurveTo(-.74,-2.2,-.64,-1.74,-.57,-1.65)
   tail.bezierCurveTo(-.88,-2,-.96,-2.17,-1.06,-1.77)
   tail.lineTo(-1.55,-1.11)
   add(g,new T.ShapeGeometry(tail).rotateX(-pi/2),'#b78075',0,y+.013,0,1,1,1)
   for(const side of [-1,1]){
     const leaf=new T.Shape()
     leaf.moveTo(-.5,0)
     leaf.bezierCurveTo(-.65,.36,.09,.37,.57,0)
     leaf.bezierCurveTo(.09,-.37,-.65,-.36,-.5,0)
     const blade=add(g,new T.ShapeGeometry(leaf).rotateX(-pi/2),'#839d84',side*1.03,y+.015,.67,1,1,1)
     blade.rotation.y=side*.26
     Q(g,'#c7c8ad',side*1.03,y+.017,.67,.85,.002,.012).rotation.y=side*.26
   }
 }
 function shaft(){
   const {x,z,a,low,high}=lift
   const g=group(scene,x,low,z,a),height=high-low
   for(const side of [-1,1]){
     Q(g,'#d5c6a7',side*1.19,3.64,-1.23,.12,9.14,2.6)
     Q(g,'#cabea4',side*.97,3.64,.044,.34,9.14,.088)
   }
   Q(g,'#5e6963',0,3.64,-2.56,2.46,9.14,.14)
   Q(g,'#9b9e94',0,-.015,.51,2.36,.053,1.02)
   Q(g,'#c2c8c3',0,.013,.105,1.7,.008,.21)
   for(const [bottom,top] of [[-1,0],[2.4,height],[height+2.4,8.32]]){
     Q(g,'#cabea4',0,(bottom+top)/2,.044,1.62,top-bottom,.088)
   }
   const p=apron.p.slice()
   p[0]=[167.16,459.79];p[p.length-1]=[167.26,462.88]
   const shape=new T.Shape(p.map(([X,Z])=>new T.Vector2(X,-Z)))
   const slab=new T.ExtrudeGeometry(shape,{depth:.24,bevelEnabled:false})
   slab.rotateX(-pi/2)
   add(scene,slab,'#bab8ad',0,high-.24,0,1,1,1)
   for(const [a,b] of guards())rail(a,b,high)
   for(const [a,b] of rails)rail(a,b,low)
   inlays(g)
 }
 return {connect,lift,bridgeLevels,landing,grade,floor,shaft}
})()
