// Wild Woods. OSM 1268823832 and 1300984782 are covered walking
// passages. The open court is accessible through both ends. See
// docs/zoo/public-paths.md for the measurements and footage.
const ZooWoods=(()=>{
 // OSM 1300984774/5 and waterfall node 12050031949. In the video
 // the stream is a dark strip of wet paving with flush nozzles.
 const pads=[
   [[270.56,447.4],[271.71,446.91],[273.08,447.62],[272.37,450.07],[271.44,452.3],
    [271,455.46],[270.02,455.31],[270.13,452.47],[270.62,450.89],[269.75,449.69],[269.85,448.33]],
   [[269.91,458.51],[271.77,459],[271.5,461.24],[270.89,462.44],[269.47,463.63],
    [266.35,464.67],[264.54,466.2],[262.58,468.37],[260.49,469.35],[258.31,468.37],
    [257.21,466.14],[257.6,464.4],[261.32,463.8],[263.73,461.89],[264.98,460.31],
    [265.91,461.89],[267.5,461.95],[269.09,461.18],[269.42,460.2]]
 ]
 const court=[[265.74,452.65],[265.41,446.63],[268.12,442.81],[272.97,441.93],
   [276.26,443.49],[277.18,447.5],[277.22,455.34],[273.99,456.45],
   [271.78,455.78],[269.59,455.48],[269.09,454.19],[267.25,453.72]]
 function connect(courts,polygon){
   courts.push(polygon(court,'concrete'))
   courts.push(polygon(pads[1],'concrete'))
 }
 function wall(a,b){
   const x=(a[0]+b[0])/2,z=(a[1]+b[1])/2
   return x>266.44&&x<276.67&&z<455.61
 }
 // The two simple tube rails, stone apron and small opening under
 // the downhill face are visible at 17:46 in Big Red Journeys.
 function bridge({x,z,a,b,l,width,y0,y1}){
   const p=(s,w,h=0)=>[x+(a*s+b*w)/l,y0+s*(y1-y0)/l+h,z+(b*s-a*w)/l]
   const steel='#888879',r=width/2
   function band(c,s,u,w,depth,h,thick){
     const g=group(scene,...p((s+u)/2,w,h),Math.atan2(a,b))
     g.rotation.x=-Math.atan2(y1-y0,l)
     Q(g,c,0,0,0,depth,thick,(u-s)*Math.hypot(1,(y1-y0)/l))
   }
   band('#a49c90',0,l,0,width,-.203,.33)
   band('#c7bfb3',0,l,0,width+.065,-.024,.048)
   for(const side of [-1,1]){
     const w=side*(r-.071),u=p(.04,w),v=p(l-.04,w)
     EarthMotion.wall(trailSolids,u[0],u[2],v[0],v[2],Math.min(y0,y1)-.1,Math.max(y0,y1)+.97,.043)
     for(const h of [.47,.96])L(scene,steel,p(.025,w,h),p(l-.025,w,h),.029)
     for(const s of [.04,l*.5,l-.04]){
       L(scene,steel,p(s,w),p(s,w,.96),.027)
       B(scene,steel,...p(s,w,.012),.067,.013,.067,rod)
     }
     for(let k=0;k<8;k++)band(['#b7afa1','#b4a99a','#bfb3a8'][k%3],l*k/8+.005,l*(k+1)/8-.005,side*r,.084,-.111,.123)
   }
   // A dark recessed drain face and a radial fan of fitted stones.
   const center=1.43,base=-.275,inner=.141
   const face=(t,d,w)=>p(center+d*C(t),w,base+d*S(t))
   const opening=[]
   for(let i=0;i<11;i++){
     const a=i*pi/11,b=(i+1)*pi/11
     opening.push(...p(center,r+.051,base),...face(a,inner,r+.051),...face(b,inner,r+.051))
     L(scene,i%2?'#978977':'#a59c89',face(a,.18,r+.053),face(b,.18,r+.053),.073,box)
   }
   const geo=new T.BufferGeometry()
   geo.setAttribute('position',new T.Float32BufferAttribute(opening,3));geo.computeVertexNormals()
   add(scene,geo,'#423b32',0,0,0,1,1,1)
 }
 // Use the two terrain triangles, including on the sloping outside
 // edges. A single large fan across this stream floats above path 125.
 function wetLevel(x,z){
   const u=Math.floor(x),v=Math.floor(z),a=x-u,b=z-v
   const y=H(u+1,v),h=H(u,v+1)
   return (a+b<=1?H(u,v)*(1-a-b)+a*y+b*h:H(u+1,v+1)*(a+b-1)+(1-b)*y+(1-a)*h)+.014
 }
 function wetPad(line){
   const coords=line.map(([x,z])=>new T.Vector2(x,z)),pts=[]
   function addTriangle(a,b,c){
     // Bisect only the longest side. This also handles small acute bays.
     const ab=a.distanceToSquared(b),bc=b.distanceToSquared(c),ca=c.distanceToSquared(a)
     if(Math.max(ab,bc,ca)<.052){
       for(const v of [a,b,c])pts.push(v.x,wetLevel(v.x,v.y),v.y)
       return
     }
     if(bc>=ab&&bc>=ca)[a,b,c]=[b,c,a]
     else if(ca>=ab)[a,b,c]=[c,a,b]
     const m=a.clone().lerp(b,.5)
     addTriangle(a,m,c);addTriangle(m,b,c)
   }
   for(const [a,b,c] of T.ShapeUtils.triangulateShape(coords,[]))addTriangle(coords[a],coords[b],coords[c])
   const surf=new T.BufferGeometry()
   surf.setAttribute('position',new T.Float32BufferAttribute(pts,3))
   surf.computeVertexNormals()
   add(scene,surf,'#827e77',0,0,0,1,1,1)
   for(let k=0;k<line.length;k++){
     const [x,z]=line[k],[u,v]=line[(k+1)%line.length]
     const n=Math.ceil(Math.hypot(x-u,z-v)/.31)
     const at=t=>[x+t*(u-x),z+t*(v-z)]
     const p=t=>{const [a,b]=at(t);return [a,wetLevel(a,b),b]}
     for(let i=0;i<n;i++)L(scene,'#c6bdad',p(i/n),p((i+1)/n),.019,box)
   }
 }
 // Ochre shelves above the pale scoured rock, with a recessed band at
 // head height. Vary the fracture spacing along each face. The undersides
 // of the spans are visible from the inside of the grotto.
 const light=['#e4c091','#eac697','#e7c495','#d8b283','#ddbc8d']
 const dark=['#a76b46','#9d6244','#b87b53','#c58c60','#b67c5b']
 function rockwork(first){
   const buckets=new Map()
   function triangle(color,a,b,c){
     let list=buckets.get(color)
     if(!list)buckets.set(color,list=[])
     list.push(...a,...b,...c)
   }
   function strata(line,rings,tones,closed=false){
     const sample=[]
     for(let k=0;k<line.length-(closed?0:1);k++){
       const [x,z]=line[k],[u,v]=line[(k+1)%line.length],l=Math.hypot(u-x,v-z)
       const n=Math.ceil(l/.29)
       for(let i=0;i<n;i++)sample.push([x+(u-x)*i/n,z+(v-z)*i/n,(v-z)/l,(x-u)/l])
     }
     if(!closed)sample.push([...line.at(-1),...sample.at(-1).slice(2)])
     let prev
     for(let i=0;i<rings.length;i++){
       const [height,width]=rings[i]
       const row=sample.map(([x,z,u,v],j)=>{
         const depth=height<89?.064:.027
         const d=width+.085*C(x*2+z*3)+.039*S(j*49.56+i*17.2)+.056*S(j*1.4)+depth*S(i*1.4+x+z*2.7)
         const y=height+.052*S(1.51*x+z)+.034*C(j*.612+i*2.14)+.027*C(j*13.3)+depth*C(i*.7-j*1.7)
         return [x+d*u,y,z+d*v]
       })
       if(prev)for(let j=0;j<row.length-(closed?0:1);j++){
         const k=(j+1)%row.length
         const a=prev[j],b=prev[k],c=row[k],d=row[j]
         const tone=tones[(i+Math.floor((j+.5*C(j))/4)+tones.length)%tones.length]
         triangle(tone,a,b,c);triangle(tone,a,c,d)
       }
       prev=row
     }
   }
   const roof=[[265.66,453.12],[265.25,446.86],[267.75,443.32],[270.11,442.46],
     [273.42,442.19],[276.18,443.71],[277.31,447.76],[277.33,455.65],
     [274.24,455.42],[272.34,454.9],[272.81,452.52],[273.49,450.83],[275.91,450.05],
     [275.98,448.51],[274.64,447.76],[273.1,447.26],[271.87,446.72],
     [270.37,446.55],[269.36,447.21],[269.44,449.63],[269.83,451.28],[269.21,452.53],[267.25,453.12]]
   const contour=roof.map(([x,z])=>new T.Vector2(x,z))
   const point=(i,h)=>[roof[i][0],h,roof[i][1]]
   for(const [a,b,c] of T.ShapeUtils.triangulateShape(contour,[])){
     triangle('#b68966',point(a,89.14),point(b,89.14),point(c,89.14))
     triangle('#b38961',point(a,89.61),point(b,89.61),point(c,89.61))
   }
   strata(roof,[[89.10,-.23],[89.02,.01],[89.18,.13],[89.26,.205],[89.32,.05],[89.43,.18],[89.54,.24],
     [89.62,.18],[89.70,.09],[89.59,-.21]],dark,true)
   // The north and east wall follow behind the covered path. The
   // gap between the two inner buttresses is left open to the water.
   const rim=[[266.36,452.65],[265.86,447.5],[266.88,445.33],[268.56,443.39],[270.34,442.64],
     [272.88,442.43],[275.69,443.89],[276.55,446.93],[276.71,452.81],[276.65,455.45]]
   const grooves=[[85.63,.04],[86.52,.045],[86.94,-.11],[87.72,.07],[88.3,.12],[88.8,-.08],[89.06,-.26],[89.39,-.31]]
   strata(rim,grooves,light)
   if(first)for(let i=1;i<rim.length;i++)EarthMotion.wall(trailSolids,...rim[i-1],...rim[i],85.6,89.55,.17)
   // Rounded sections with narrow waists keep these independent of
   // the service wall. The span between them stays walkable.
   for(const [x,z,r,d] of [[269.78,447.91,.56,.75],[273.23,447.51,.63,.65],
     [269.32,451.45,.57,.94],[272.56,454.48,.55,.88],[273.27,451.22,.44,.64]]){
     const ring=Array.from({length:11},(_,j)=>{
       const a=j*tau/11,b=1+.091*C(j*4.51+x)
       return [x+r*C(a)*b,z+d*S(a)*b]
     })
     strata(ring,[[85.73,.13],[86.56,.07],[86.88,.016],[87.35,-.08],[87.72,-.16],
       [88.17,-.07],[88.44,.054],[88.72,.087],[88.82,.02],[89.06,.23],[89.33,.36]],light,true)
     if(first)for(const offset of [r-d,d-r])EarthMotion.addPackSolid(trailSolids,x,z+offset,r+.096,85.6,89.36)
   }
   for(const [tone,positions] of buckets){
     const g=new T.BufferGeometry()
     g.setAttribute('position',new T.Float32BufferAttribute(positions,3));g.computeVertexNormals()
     add(scene,g,tone,0,0,0,1,1,1)
   }
 }

 // Use one cloud of water droplets driven by the shared surface clock.
 // No stranded meshes after a tile is unloaded. Flow timing is illustrative.
 function jets(group){
   const pos=[],seeds=[],drain=new T.CylinderGeometry(1,1,1,18)
   const sources=[[271.31,448.24],[271.54,449.52],[271.01,450.64],[270.6,452.43],
     [270.52,453.95],[270.57,454.98],[270.63,459.6],[270.21,461.28],[268.98,462.84],
     [266.15,463.79],[263.79,464.34],[261.31,465.16],[259.41,465.38],[260.13,467.34]]
   for(const [i,[x,z]] of sources.entries()){
     const y=wetLevel(x,z)
     for(const [r,h,c] of [[.128,.003,'#b6b3a0'],[.077,.006,'#68645a'],[.027,.009,'#383935']])
       B(scene,c,x,y+h,z,r,.01,r,drain)
     if(cpu)continue
     for(let k=0;k<106;k++){
       pos.push(x-group.position.x,y+.018,z-group.position.z)
       seeds.push((k+.5)/106,k*2.401,i*1.63,1.78+.63*S(i))
     }
   }
   if(cpu)return
   waterSpray(group,pos,seeds)
 }
 function build(){
   const first=!build.ready
   build.ready=true
   rockwork(first)
   for(const [x,z,r] of [[268.2,445.16,1.32],[269.4,444.12,.83],[270.12,443.43,.86],
     [274.5,445.34,1.46],[276.25,450.32,1.12],[276.27,451.59,.88],[267.43,450.28,.9]]){
     ZooCanopies.fan(x,89.57,z,r)
   }
   for(const pad of pads)wetPad(pad)
   // The actor manager culls by root position, including shader effects.
   const g=group(scene,270,0,450)
   jets(g)
   fallingWater(g,1.71,-3.28,1.27,wetLevel(271.71,447.03),89.39,true)
   if(!cpu)actor(()=>g,()=>()=>{})
 }
 AREA_HOOKS.push([262,456,build])
 return {connect,wall,wetLevel,pads,build,bridge}
})()
