// Basecamp from both sides of the bridge. The outline of Desert Dunes is
// OSM 1268823845. The individual partitions, roof edges and planting are
// estimates from the walk and HGW's exterior photographs. See public-paths.md.
const DUNES_YARD=[[214.4,442.6],[212.1,441.9],[209.5,443],[207.7,444.6],[207.2,446.7],
 [207.8,448.6],[208.7,450],[210.6,450.8],[212.9,451.2],[214.5,450.8],[216.2,451.5],
 [217.6,452.4],[218.6,453.1],[220.7,452.8],[222.1,452.1],[223.3,450.8],[223.6,449.8],
 [223.5,448.3],[222.8,447],[222.2,446],[221.2,445.7],[219.7,449.5],[216.8,448.4],
 [216.5,449.2],[212.5,447.6],[214.4,442.6]]
const FOX_YARD=[...DUNES_YARD.slice(9,24),[214.5,448.45],DUNES_YARD[9]]
// Suppress automatic trunks in the mesh roofs and directly in front of
// the viewing bench. Surrounding crowns, the real tree gaps and lower
// greenery remain. These returns also include steel posts and the mesh.
GONE_TREES.push([161,468],[166,469],[161,474],[164,476],[173,474],[178,476],[182,474],[219,452])
const ZooCanopies=(()=>{
 const iron='#393a37',bark='#73604b',lip='#54534d'
 const tiers=['#b5916c','#b28a68','#9a7656','#c1a07c','#ceb48e','#ae8c68']
 const made=new Set()
 const midpoint=(a,b,t)=>a.map((v,k)=>v+(b[k]-v)*t)
 function plate(c,a,b,height,width){
   const l=Math.hypot(b[0]-a[0],b[2]-a[2])
   const q=Q(scene,c,(a[0]+b[0])/2,a[1],(a[2]+b[2])/2,width,height,l+.018)
   q.rotation.y=Math.atan2(b[0]-a[0],b[2]-a[2])
 }
 // Each loop has a slightly projecting rolled edge. Under it the columns
 // rake toward the smaller footprint. Planar UVs keep the roof mesh continuous.
 function canopy(net,control,h,links,columns,inset=.9){
   const curve=new T.CatmullRomCurve3(control.map(([x,z])=>new V(x,h,z)),true)
   const n=control.length*4,ring=Array.from({length:n},(_,i)=>curve.getPoint(i/n).toArray())
   const center=ring.reduce((out,p)=>[out[0]+p[0]/n,h,out[2]+p[2]/n],[0,h,0])
   const lower=ring.map(p=>{
     const [x,,z]=midpoint(center,p,inset)
     return [x,H(x,z)-.14,z]
   })
   for(const [i,j] of links)plate(iron,ring[i*4],ring[j*4],.154,.096)
   for(const i of columns){
     const a=lower[i*4],b=ring[i*4]
     L(scene,iron,a,b,.081)
     L(scene,lip,a,midpoint(a,b,.113),.101)
   }
   const poly=ring.map(([x,,z])=>new T.Vector2(x,z))
   if(net)for(const tri of T.ShapeUtils.triangulateShape(poly,[]))net.roof(...tri.map(i=>ring[i]))
   let offset=0
   for(let i=0;i<n;i++){
     const j=(i+1)%n,a=ring[i],b=ring[j],l=Math.hypot(a[0]-b[0],a[2]-b[2])
     plate(iron,a,b,.224,.15)
     plate(lip,a.map((v,k)=>k===1?v+.102:v),b,.034,.176)
     net?.mesh(lower[i],lower[j],b,a,l,h-lower[i][1],offset)
     offset+=l
   }
 }
 // Open, folded leaves with a central rib. Generate only one geometry
 // per clump to keep the exhibit inside the usual streamed tile batch.
 function fan(x,y,z,size,dry=false,trailing=false){
   const colors=dry?['#788652','#94a45c','#65733d']:trailing?['#739341','#9aaa59','#375c33']:['#477035','#769b3f','#305931']
   const groups=[[],[],[]]
   const count=trailing?64:21
   for(let i=0;i<count;i++){
     const a=x+2.4*i,dx=C(a),dz=S(a),t=(i+.5)/count
     const reach=(dry?.59:.84)*size*(.27+.75*t),w=size*(dry?.033:trailing?.057:.087)
     const height=size*(.84-.31*t+.12*S(i*z))
     const drop=trailing?size*t*t*(1.2+.62*C(i*x)):0
     const reachMid=reach*(trailing?.78:.43)
     const origin=[x,y,z],tip=[x+reach*dx,y+height*(dry?1:.76-.32*t)-drop,z+reach*dz]
     const mid=[x+reachMid*dx,y+height*(dry?.63:trailing?.55:.9)-drop*.14,z+reachMid*dz]
     for(const side of [-1,1]){
       const edge=[mid[0]-dz*w*side,mid[1]-w*.55,mid[2]+dx*w*side]
       groups[i%3].push(...origin,...mid,...edge,...mid,...tip,...edge)
     }
   }
   groups.forEach((vertices,i)=>{
     const g=new T.BufferGeometry()
     g.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
     g.computeVertexNormals()
     add(scene,g,colors[i],0,0,0,1,1,1)
   })
 }
 // Irregular horizontal strata instead of a flat wall at the visitor rail.
 function outcrop(x,z,r,h,depth=.83){
   const y=H(x,z)-.25,n=11,count=Math.ceil(3*h)
   const point=(i,j,f)=>{
     const a=i*tau/n,t=j/count,k=r*(1-t*.28+.073*S(i*7+x)+.046*C(i*4+j*1.5))*f
     return [x+k*C(a)+t*.11,y+t*h+.09*S(a+x+z)+.05*C(a*4+j),z+k*S(a)*depth]
   }
   const bands=tiers.map(()=>[])
   for(let j=0;j<count;j++)for(let i=0;i<n;i++){
     const a=point(i,j,.95),b=point(i+1,j,.95),c=point(i+1,j+1,1),d=point(i,j+1,1)
     const u=point(i,j+1,.95),v=point(i+1,j+1,.95)
     bands[(j+Math.floor(x))%tiers.length].push(...a,...b,...c,...a,...c,...d)
     bands[2].push(...d,...c,...v,...d,...v,...u)
     if(j===count-1)bands[4].push(...u,...v,x,y+h,z)
   }
   bands.forEach((positions,i)=>{
     if(!positions.length)return
     const g=new T.BufferGeometry()
     g.setAttribute('position',new T.Float32BufferAttribute(positions,3))
     g.computeVertexNormals()
     add(scene,g,tiers[i],0,0,0,1,1,1)
   })
 }
 function sign(x,z,y,a,lines,accent='#679448',tilt=-.81){
   const g=group(scene,x,y,z,a)
   Q(g,iron,0,.59,0,.045,1.18,.045)
   const face=group(g,0,1.256,0)
   face.rotation.x=tilt
   Q(face,iron,0,0,0,.745,.473,.036)
   placard(face,0,0,.019,.72,.45,'#f8f4e8',lines.map((line,i)=>[line,.31+i*.29,i?.156:.139,'#273f31']))
   Q(face,accent,0,-.187,.02,.721,.069,.007)
 }
 // Dark cables below the curved stainless handhold, with one collision
 // line on the path side. No walls across the two paths at the east fork.
 function gardenEdge(first){
   const p=DUNES_YARD
   for(let i=1;i<=19;i++){
     const [x,z]=p[i-1],[u,v]=p[i],y=H(x,z),b=H(u,v),a=[x,y,z],c=[u,b,v]
     const bar=h=>[[x,y+h,z],[u,b+h,v]]
     if(first)EarthMotion.wall(trailSolids,x,z,u,v,Math.min(y,b)-.12,Math.max(y,b)+1.13,.047)
     for(let j=1;j<=9;j++)L(scene,'#8c958c',...bar(.057+.105*j),.009,box)
     L(scene,'#b9bfb6',...bar(1.105),.042)
     L(scene,iron,a,[x,y+1.102,z],.036)
     if(i===19)L(scene,iron,c,[u,b+1.102,v],.036)
     L(scene,'#957e64',...bar(.052),.14,box)
   }
 }
 function sandFloor(){
   // Subdivide long chords of the curved outline. The ground at the
   // southern viewing rail is a metre lower than at the north rim.
   const outline=DUNES_YARD.slice(0,-1).map(([x,z])=>new T.Vector2(x,z)),points=[]
   const sample=({x,y:z})=>points.push(x,H(x,z)+.2,z)
   const triangle=(a,b,c,n)=>{
     if(!n){sample(a);sample(b);sample(c);return}
     const u=a.clone().lerp(b,.5),v=b.clone().lerp(c,.5),w=c.clone().lerp(a,.5)
     triangle(a,u,w,n-1);triangle(b,v,u,n-1);triangle(c,w,v,n-1);triangle(u,v,w,n-1)
   }
   for(const [a,b,c] of T.ShapeUtils.triangulateShape(outline,[]))triangle(outline[a],outline[b],outline[c],3)
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute(points,3));g.computeVertexNormals()
   const sand='#d8c08e'
   add(scene,g,sand,0,0,0,1,1,1)
   for(const [x,z,r] of prairieHills)B(scene,sand,x,H(x,z),z,r,.5,r*.8,round)
   for(const [x,z] of prairieBurrows){
     const y=H(x,z)+.35
     B(scene,sand,x,y,z,.55,.25,.55,round)
     B(scene,'#473227',x,y+.2,z,.15,.071,.153,round)
   }
 }
 function dunes(){
   const first=!made.has('dunes'),net=first?ZooDecks.fence('#222723',.76):null
   made.add('dunes')
   const roof=[[207.56,444],[209.3,442.7],[212.34,441.68],[214.48,442.46],[215.5,444.17],
     [217.61,444.38],[220.94,444.88],[223.31,446.8],[223.94,449.18],[222.53,451.98],
     [219.3,453.04],[216.22,451.48],[214.23,450.92],[211.57,451.04],[208.5,449.67],[207.01,446.9]]
   canopy(net,roof,91.18,[[0,7],[1,13],[3,12],[5,11],[6,10],[8,15],[9,14]], [0,2,4,6,8,10,12,14],.912)
   net?.finish()
   gardenEdge(first)
   sandFloor()
   if(first){
     sign(210.01,442.57,H(210.01,442.57),-2.74,['Black-tailed','Prairie Dog'],'#b9694e')
     sign(211.99,450.98,H(211.99,450.98),-.19,['Western','Burrowing Owl'],'#c06176')
     sign(223.34,450.36,H(223.34,450.36),1.11,['Desert Dunes','Fennec Fox'],'#ca9649')
   }
   // The rear service block abuts both habitats. Large rocks remain
   // behind the animals and the public handrail follows the mapped curve.
   for(const p of [[213.35,444.31,.94,4.19],[213.2,446.4,1.13,3.63],[213.73,448.37,1.1,2.54],
     ...FENNEC_BUMPS,
     [208.68,445.02,.61,1.04],[209.43,448.87,.67,.86]])outcrop(...p)
   for(const [x,z,r] of [[209.4,443.65,1.05],[211.76,442.86,1.07],[208.36,447.34,.81],
     [212.14,450.06,.75],[214.97,449.69,1.48],[216.39,450.85,.85],[218.06,452.12,.94],
     [222.4,450.45,.82],[222.5,447.84,1.28]])fan(x,H(x,z),z,r,true)
   prairieDogs([[209.86,444.07,3.1,true],[211.58,445.3,2.3,true],[209.17,446.44,1,false],
     [210.54,447.75,3.9,false],[212.1,448.97,.2,true]])
   fennecHollow(221.15,451.2,.3)
   fennecBrother(fennecFox(221.15,451.2,.3,.2))
   const x=210.33,z=449.86,y=H(x,z)
   L(scene,bark,[x,y,z],[x,y+1.1,z],.085)
   burrowingOwl(x,y+1.1,z,-.18)
 }
 // The two rounded viewing bays face three ambassador enclosures.
 // An animal seen here in a recording is not a permanent assignment.
 function rainforest(){
   const first=!made.has('rain'),net=first?ZooDecks.fence('#242522',.79):null
   made.add('rain')
   const bars=[[0,5],[1,6],[2,7],[3,6]]
   canopy(net,[[154.9,468.5],[156.81,466.81],[160.14,467.93],[163.04,470.18],
     [162.98,472.64],[160.64,475.82],[157.87,475.29],[155.44,472.88]],90.62,bars,[1,3,5,7],.86)
   canopy(net,[[162.41,475.77],[163.92,472.18],[165.36,470.94],[169.75,470.88],
     [172.82,473.12],[172.89,477.31],[169.54,479.65],[164.98,478.32]],92.1,bars,[1,3,5,7],.84)
   canopy(net,[[173.97,477.28],[174.29,474.15],[177.29,473.07],[180.15,470.53],
     [182.62,470.45],[183.55,474.21],[180.91,477.13],[177.36,478.63]],90.51,bars,[1,3,5,7],.87)
   net?.finish()
   // Low service wall visible below the mesh. Green cladding on the
   // eastern end echoes the facades at either end of the footbridge.
   const wall=[[153,471.9],[158.21,476.32],[162.14,477.4],[169.65,479.77],[178.39,478.44],[184.69,475.52]]
   for(let i=1;i<wall.length;i++){
     const [x,z]=wall[i-1],[u,v]=wall[i]
     const a=[x,86.77,z],b=[u,86.77,v]
     plate(i===5?'#4e785d':'#836556',a,b,5.33,.25)
     plate('#5b5144',[x,89.41,z],[u,89.41,v],.159,.32)
     if(first)EarthMotion.wall(trailSolids,x,z,u,v,84,89.5,.13)
   }
   // Suspended branches, slatted platforms, ropes and understory are
   // modelled from silhouettes in the 2023 and 2025 views.
   for(const [x,z,a] of [[159.64,470.78,1.52],[167.07,474.89,.36],[178.7,475.11,2.67]]){
     const y=H(x,z),dx=S(a),dz=C(a),at=(w,h,d=0)=>[x+dx*w+dz*d,h,z+dz*w-dx*d]
     L(scene,bark,at(-.85,y-.24),at(-.17,89.43),.164)
     L(scene,'#918269',at(-.56,87.17),at(1.85,89.61,.49),.106)
     L(scene,bark,at(-.22,88.87),at(-1.85,89.76),.11)
     L(scene,'#9e8c76',at(-1.87,88.38),at(1.72,88.51),.136)
     for(let k=0;k<6;k++)L(scene,'#ae906f',at(-1.45,88.64,k*.128),at(-.38,88.64,k*.128),.119,box)
     for(const w of [-1.39,-.44])L(scene,'#574738',at(w,88.52,-.04),at(w,88.52,.69),.055)
     const rope=k=>at(-1.84+k*.37,89.81-.46*S(k*pi/10),.14)
     for(let k=0;k<10;k++)L(scene,'#b9a484',rope(k),rope(k+1),.026)
     for(let k=0;k<7;k++){
       const [u,,v]=at(2.33*S(k*7),0,1.67*C(k*7))
       fan(u,H(u,v),v,1.3+.67*C(k+z))
     }
   }
   // The lower floor also sees planting between the steel supports.
   for(const [x,z,r] of [[163.09,469.05,2.89],[164.5,470.37,1.44],[166.35,470.55,1.13],
     [168.8,470.65,2.39],[171.42,470.62,2.86],[173.5,471.43,1.83],[175.46,473.1,2.1],
     [178.6,472.48,1.7],[180.08,468.7,2.01],[181.26,467.83,2.67]])fan(x,H(x,z),z,r)
   if(first)sign(169.58,469.63,87.97,3.06,['Rainforest','Wildlife Ambassadors'],'#447b49',-.12)
 }
 // The broad airborne returns beside the frames correspond to crowns,
 // not solid posts. Retain overhanging greenery without colliding trunks.
 function foliage(cards){
   for(const [x,z,y,r] of [[154.6,476.22,94.4,9],[159,479,94.6,7.7],
     [162.31,477.7,92.46,6.6],[175.4,478,97.14,10],[179.2,479.7,98.5,9],
     [184.55,474.9,96.35,9.7],[186.9,482,94,6.5]]){
     cards.push([x,y,z,r,r,1],[x-1.36,y-.9,z-.72,.76*r,.81*r,3])
   }
   for(const [x,z,y,r] of [[154.31,471.5,88,5],[156.52,475.5,88,5.8],
     [161.57,475,87.94,5.2],[162.1,476,90.1,3.7],[165.38,477,87.48,4.2],
     [170.91,477.96,87.78,3.9],[173.85,476.95,89.44,6.2],[181.2,476.34,87.67,3.9],
     [182,472,89.04,4.2],[207.91,445.8,86.8,2.3],[212.32,443.49,87.09,2.4],
     [216.12,450.12,86.43,2.0],[222.02,448.21,86.82,2.52]]){
     cards.push([x,y,z,r,r,6],[x+.24,y-.34,z+.15,.83*r,.7*r,7])
   }
 }
 return {dunes,rainforest,foliage,fan}
})()
AREA_HOOKS.push([214,447,ZooCanopies.dunes],[168,471,ZooCanopies.rainforest])
