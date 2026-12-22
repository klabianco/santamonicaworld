// The lift beside Monkey Trail and its lower Tiger Trail loop. Coordinates
// combine the public map, 2024 lidar and the two views in path-levels.md.
const ZooMonkey=(()=>{
 // Centre of the door face. Positive local v points away from the shaft.
 const lift={x:29.16,z:282.40,a:Math.PI/3,low:82.80,high:88.12}
 const c=Math.cos(lift.a),s=Math.sin(lift.a)
 const landing=(u,v)=>[lift.x+u*c+v*s,lift.z-u*s+v*c]
 const width=2.90,run=3.73
 function connect(d){
   if(d.monkeyUpper!=null)return
   const upper=d.paths[18][3],lower=d.paths[34][3],stairs=d.paths[174][3]
   // The eastern end of 18 may have an additional node at grade. Find
   // the surveyed bend by its old shared node, independent of that edit.
   const k=upper.findIndex(([x,z])=>x===stairs[2][0]&&z===stairs[2][1])
   upper[k-2]=landing(0,run)
   upper[k-1]=[29.47,289.80]
   upper[k]=stairs[2]=[25.25,291.42]
   stairs[1]=[24.60,284.10]
   // Follow the low returns east of the stair toe. The original acute
   // turn sent the inner shoulder of Tiger Trail up the first risers.
   lower[3]=[28.70,286.86]
   lower[4]=stairs[0]=[29.80,284.97]
   lower[5]=landing(0,1.95)
   // Both lines stop on the public side of the door. Identical waiting
   // positions in plan are a full storey apart, with no walk through it.
   const wait=landing(0,1.15)
   d.monkeyLower=d.paths.push(['Tiger Trail',width,false,[lower[5],wait]])-1
   d.monkeyUpper=d.paths.push(['Monkey Trail',width,true,[upper[k-2],wait]])-1
 }
 function grade(){
   // Under the overlapping landings the DEM is interpolated. Level the
   // sill and the approach, blending into the lower loop.
   const [u,v]=landing(0,1.35)
   for(let x=25;x<=35;x++)for(let z=278;z<=288;z++){
     const d=Math.hypot(x-u,z-v)
     if(d>4.2)continue
     const i=(z+300)*1001+x+480,w=Math.min(1,(4.2-d)/1.45)
     heights[i]=Math.round(heights[i]*(1-w)+100*lift.low*w)
   }
 }
 // Estimated canopy tops in world metres from the filtered first returns.
 // The videos show dense bamboo here but do not identify individual plants.
 // Leave the well-lit outer arc open and keep stalks off BOTH trail levels.
 const groves=[
   [24,281,95],[25,279,97],[28.5,278.4,97],[30,279.1,97],
   [22,284.2,97],[21.3,289.8,93],[22,292.2,92],[19.7,283.4,98],
   [36,286,101],[40.1,289.7,103],[37.1,277.7,97],[44.9,281.9,99],
   [45,293.7,100],[42.8,292.1,100],[53.6,288.8,98],[56.2,290,99],
   [62,291.4,99],[69.5,299.8,95],[71,291,97],[74,298,95],
   [77,284.3,96],[86.2,289.5,102],[91.3,280.5,103],[87.35,275.15,96],
   [75.1,281,96],[73.5,287,95],[79,300,96],[89.6,297.2,98],[90.7,287.3,103]
 ]
 // A single arching side branch with alternating tapered leaves.
 function spray(){
   const p=[],g=new T.BufferGeometry()
   const stem=t=>[t,.3*t-.36*t*t,0]
   for(let i=0;i<8;i++){
     const t=i*.1,a=stem(t),b=stem(t+.1),side=i%2?1:-1
     const [x,y]=a,l=.32-.12*t
     p.push(...a,...b,x,y-.018,0)
     const tip=[x+l,y-.16,l*side]
     p.push(...a,x+.09,y+.035,l*side*.56,...tip,
       ...a,...tip,x+.21,y-.015,l*side*.35)
   }
   g.setAttribute('position',new T.Float32BufferAttribute(p,3))
   g.computeVertexNormals()
   return g
 }
 function bamboo(){
   // Local variation must not change the random sequence for animals.
   let seed=494
   const rnd=()=>((seed=seed*16807%2147483647)/2147483647)
   const cane=new T.CylinderGeometry(.65,1,1,5,1,true)
   const node=new T.CylinderGeometry(.94,1,1,5,1,true),twig=spray()
   const greens=['#456832','#536a32','#638239','#7f9045','#748241']
   const nearby=segments.filter(s=>s.minX<102&&s.maxX>9&&s.minZ<320&&s.maxZ>250)
   for(const [x,z,top] of groves){
     const y=H(x,z),h=top-y
     const gap=Math.min(...nearby.map(s=>{
       const f=Math.max(0,Math.min(1,((x-s.x)*s.a+(z-s.z)*s.b)/(s.l*s.l)))
       return Math.hypot(x-s.x-s.a*f,z-s.z-s.b*f)-s.width/2
     }))
     if(gap<.8)continue
     // Reuse the park's moving canopy and understory. Keep the underside
     // of the broad crowns well above the sightline on the high deck.
     const crown=Math.min(6,top-91.35)
     if(crown>1.2)patches.push([x,top-crown*.5,z,7.7,crown,Math.floor(rnd()*4)])
     const w=Math.min(2.8,gap)
     for(let j=0;j<3;j++){
       const a=j*2.1+rnd()*.55,u=x+w*.27*C(a),v=z+w*.27*S(a)
       const length=.88+rnd()*.82
       patches.push([u,H(u,v)+length*.41,v,w,length,6+j%2])
     }
     for(let i=0;i<6;i++){
       const a=i*2.4+rnd()*.45,r=Math.min(.54,gap*.45)*Math.sqrt(rnd())
       const length=h*(.72+rnd()*.17),radius=.032+rnd()*.03
       const point=t=>[x+C(a)*r*(1+t),y-.42+t*length,z+S(a)*r*(1+t)]
       L(scene,greens[Math.floor(rnd()*greens.length)],point(0),point(1),radius,cane)
       // Narrow collars on the culms nearest eye level.
       if(i<2)for(let d=.85;d<Math.min(8.3,length);d+=.64){
         L(scene,'#99a261',point(d/length),point((d+.042)/length),radius*(1.16-.33*d/length),node)
       }
       const t=.18+.68*rnd(),size=Math.min(gap*.55,.8+rnd()*.64)
       add(scene,twig,greens[i%5],...point(t),size,size,size).rotation.y=-a*.8
     }
   }
 }
 function build(){
   function slab(y,depth){
     const [x,z]=landing(0,depth/2)
     Q(scene,'#b9b4a7',x,y-.097,z,width,.19,depth).rotation.y=lift.a
   }
   slab(lift.high,run)
   slab(lift.low+.009,1.95)
   // Stop both side guards exactly at the existing deck, even on the
   // inside of the bend. This leaves the full width of 18 walkable.
   const deck=segments.filter(s=>s.id===18)
   const point=(u,v)=>{
     const [x,z]=landing(u,v)
     return [x,lift.high,z]
   }
   for(const u of [-1.41,1.41]){
     let v=.10
     for(;v<run;v+=.04){
       const [x,z]=landing(u,v)
       if(deck.some(s=>{
         const f=Math.min(1,Math.max(0,((x-s.x)*s.a+(z-s.z)*s.b)/(s.l*s.l)))
         return Math.hypot(x-s.x-s.a*f,z-s.z-s.b*f)<s.width/2
       }))break
     }
     ZooDecks.rail(point(u,u>0?v:0),point(u,u>0?0:v),'monkey')
   }
   // Drain across the lower threshold, visible from inside the car.
   const [x,z]=landing(0,.95)
   Q(scene,'#5f6059',x,lift.low+.010,z,2.65,.004,.062).rotation.y=lift.a
   bamboo()
 }
 return {lift,landing,connect,grade,build}
})()
