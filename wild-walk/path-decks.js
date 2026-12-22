// Walking surfaces in metres. The named joins use shared OSM nodes, not
// every crossing in plan. Heights between measured approaches are estimates.
// Reference photos, mapped ways and assumptions in docs/zoo/public-paths.md.
const ZooDecks=(()=>{
 const steel='#126154',silver='#b4bfb8',wood='#766250',base='#555e53'
 const monkeyLanding=87.70,treeTops=79.88
 const lookoutLevel=87.97,gorilla=72.86,gorillaWalk=[20,42,44],bistroWalk=[80,28]
 // Keep the Basecamp bridge continuous across its two mapped splits,
 // including the outside bends above the lower footpath.
 const campWalk=[116,126,127],chains=[gorillaWalk,bistroWalk,campWalk]
 const chain=id=>chains.find(ways=>ways.includes(id))
 let lookout
 const length=(a,b)=>Math.hypot(b[0]-a[0],b[1]-a[1])

 // Add vertical control points along the surveyed alignment without
 // changing the endpoints or the plan distances of the source ways.
 function connect(paths){
   function split(id,index,run){
     const p=paths[id][3],a=p[index],b=p[index+1]
     p.splice(index+1,0,mix(a,b,run/length(a,b)))
   }
   if(paths[12][3].length===7)split(12,2,4.48)
   if(paths[32][3].length===2)split(32,0,78.76)
   // Allow the inside of the first bend to pass behind the seat.
   const walk=paths[123][3]
   walk[2]=[166.96,465.42];walk[3]=[168.57,466.26]
 }

 // Heights here are the finished walking surface, including the boards.
 // Keep the centreline, crosswalk and branch on one plane at each fork.
 function profile(id,p){
   if(id===40&&typeof ZooLagoon!=='undefined')return ZooLagoon.profile()
   if(id===153&&typeof ZooRondavel!=='undefined')return ZooRondavel.profile(p)
   if(id===61||id===62)return ZooSkyfari.profile(id,p)
   const gallery=ZooTreetops.profile(id,p)
   if(gallery)return gallery
   if([28,79,80,202,204].includes(id)){
     const y=p.map(()=>ZooTreetops.lift.high)
     if(id===28)y[y.length-1]=treeTops
     if(id===202)y[y.length-1]=H(...p.at(-1))
     return {id,y}
   }
   const end=p.length-1,run=[0]
   for(let i=1;i<p.length;i++)run.push(run[i-1]+length(p[i],p[i-1]))
   const anchors=new Map([[0,H(...p[0])],[end,H(...p[end])]])
   const join=(index,h)=>anchors.set(index,h)
   if(id===8){join(2,treeTops);join(3,79.97);join(4,80.78);join(5,81.1);join(6,Bashor.high);join(7,Bashor.high)}
   // The last eight metres are level at the Elephant Odyssey side.
   if(id===32){join(0,Bashor.high);join(1,83.86)}
   // Eagle Trail rises onto a level viewing deck by the aviaries.
   if(id===12)[57.24,58.32,58.80,58.80,58.73,57.22].forEach((h,i)=>join(i+1,h))
   // The last, gently sloping span follows the four stair flights.
   if(id===20){join(5,73.08);join(end,gorilla)}
   if(id===42){join(0,gorilla);join(end,gorilla)}
   // Upper Scripps Aviary passage. Stay above the bank and meet the
   // first stair landing outside the west door.
   if(id===177)join(end,ZooLevels.scripps)
   // The flat walk continues from 42. The eastern half of the span
   // slopes down toward the stairs outside Scripps Aviary.
   if(id===44){for(let i=0;i<=3;i++)join(i,gorilla);join(4,72.19)}
   if(id===18){
     // Across Tiger Trail, both crossings of the lower loop, the stair
     // to the loop, then a shallow crest over the rise in Lost Forest.
     const [x,z]=data.paths[174][3].at(-1)
     const turn=p.findIndex(([a,b])=>x===a&&z===b)
     // Nov 2024 returns show the crown before the staircase. Hold the
     // raised crossing clear of the lower loop and descend after the turn.
     join(1,88.18);join(4,88.27);join(6,88.65);join(8,88.59)
     join(turn-3,88.2);join(turn-2,ZooMonkey.lift.high)
     join(turn,monkeyLanding);join(turn+1,87.05);join(turn+2,86.97);join(turn+3,86.82);join(turn+8,86.24)
   }
   if(id===95){join(3,73.72);join(4,73.52)}
   // The walkway stays above the cichlid pool, then meets the graded
   // threshold on 106. The DEM includes the bank next to the bridge.
   if(id===109){join(0,73.72);join(1,73.78);join(2,73.79);join(3,73.79)}
   if(id===105)join(end,73.52)
   if(id===103){join(1,77.56);join(2,77.16)}
   if(id===104){join(0,77.56);join(end,77.16)}
   if(campWalk.includes(id)){join(0,88.6);join(end,88.6)}
   if(id===123){
     join(0,ZooBasecamp.bridgeLevels[0]);join(1,lookoutLevel)
     join(8,lookoutLevel);join(end,ZooBasecamp.bridgeLevels[1])
   }
   if(id===132)return {id,y:p.map(()=>Spineless.poolLevel)}
   const y=[]
   for(let i=0,j=1;i<end;i=j,j++){
     while(!anchors.has(j))j++
     for(let k=i;k<=j;k++)y[k]=anchors.get(i)+(anchors.get(j)-anchors.get(i))*(run[k]-run[i])/(run[j]-run[i])
   }
   // Where a rounded hill just touches a bridge, keep the deck above its
   // intermediate ground samples without changing an actual landing.
   for(let k=1;k<end;k++)if(!anchors.has(k))y[k]=Math.max(y[k],H(...p[k])+.065)
   return {id,y}
 }

 // A cross-section shared by the two adjacent segments makes the outer
 // corner continuous. Do not let an acute inside corner fold past a post.
 function cuts(p,id,inset=0){
   const route=chain(id),k=route?.indexOf(id)
   const before=k>0&&data.paths[route[k-1]][3].at(-2)
   const after=route&&k+1<route.length&&data.paths[route[k+1]][3][1]
   const normal=(a,b)=>[(b[1]-a[1])/length(a,b),(a[0]-b[0])/length(a,b)]
   return p.map((v,i)=>{
     const a=i?normal(p[i-1],v):before&&normal(before,v)
     const b=i+1<p.length?normal(v,p[i+1]):after&&normal(v,after)
     if(!a||!b)return a||b
     // The 2 m lift walk turns onto a 3 m deck at 28. Intersect the two
     // offset edges so both slabs, and their inset guards, meet exactly.
     if(route===bistroWalk&&(!i||i===p.length-1)){
       const radius=n=>data.paths[n][1]/2-inset
       const r=radius(80),s=radius(28),dot=a[0]*b[0]+a[1]*b[1]
       return a.map((n,j)=>(n*(r-s*dot)+b[j]*(s-r*dot))/(radius(id)*(1-dot*dot)))
     }
     const d=Math.max(.64,1+a[0]*b[0]+a[1]*b[1])
     return [(a[0]+b[0])/d,(a[1]+b[1])/d]
   })
 }

 // One set of batched strips per path. Keeping board seams in this mesh
 // avoids several thousand objects and boxes with buried side faces.
 function surfaces(){
   const panels=new Map()
   function quad(c,a,b,d,e){
     let v=panels.get(c)
     if(!v)panels.set(c,v=[])
     v.push(...a,...b,...d,...a,...d,...e)
   }
   function finish(){
     for(const [c,v] of panels){
       const g=new T.BufferGeometry()
       g.setAttribute('position',new T.Float32BufferAttribute(v,3))
       g.computeVertexNormals()
       add(scene,g,c,0,0,0,1,1,1)
     }
   }
   return {quad,finish}
 }
 const mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t)
 // A mitred ramp can have very different runs on the two sides of
 // a switchback. Keep the walker's feet on the actual top triangles.
 // The central seam preserves the surveyed heights down the middle.
 function panel(panels,[x,y,z],[u,h,v],[p,k,q]){
   u-=x;v-=z;p-=x;q-=z
   const det=u*q-v*p
   if(Math.abs(det)<1e-8)return
   panels.push({x,z,y,ux:q/det,uz:-p/det,vx:-v/det,vz:u/det,h:h-y,k:k-y})
 }
 function underfoot(s,x,z,fallback){
   if(!s.deck?.panels)return fallback
   for(const p of s.deck.panels){
     const dx=x-p.x,dz=z-p.z
     const a=dx*p.ux+dz*p.uz,b=dx*p.vx+dz*p.vz
     if(a>=-1e-6&&b>=-1e-6&&a+b<=1.000001)return p.y+a*p.h+b*p.k
   }
   return fallback
 }
 const raise=([x,y,z],h)=>[x,y+h,z]
 const move=([x,y,z],dx,dz)=>[x+dx,y,z+dz]

 // Look only at the mouths of paths which physically join this one.
 // The lower trail at an overpass cannot cut a gap in the upper guard.
 function neighbors(s){
   // Two consecutive junctions can be closer together than a path is wide.
   const connects=(a,b)=>Math.hypot(a-s.x,b-s.z)<s.width||Math.hypot(a-s.x-s.a,b-s.z-s.b)<s.width
   const shared=chain(s.id)
   return segments.filter(q=>q.id!==s.id&&!shared?.includes(q.id)&&
     (connects(q.x,q.z)||connects(q.x+q.a,q.z+q.b)))
 }
 function ranges(a,b,branches){
   if(!branches.length)return [[0,1]]
   const span=Math.hypot(b[0]-a[0],b[2]-a[2]),n=Math.ceil(span/.075)
   const open=([x,y,z])=>branches.some(s=>{
     const dot=((x-s.x)*s.a+(z-s.z)*s.b)/s.l
     // The door itself is inside the width of path 28. Continue this
     // short spur through the adjacent rail to the bistro threshold.
     if(dot<-.15||dot>s.l+(s.id===79?.82:.15))return false
     const f=Math.min(1,Math.max(0,dot/s.l))
     return Math.hypot(x-s.x-s.a*f,z-s.z-s.b*f)<s.width/2+.035&&Math.abs(surfaceY(s,f)-y)<.65
   })
   const out=[]
   for(let i=0,start=0;i<=n;i++){
     if(i<n&&!open(mix(a,b,(i+.5)/n)))continue
     if((i-start)*span/n>.12)out.push([start/n,i/n])
     start=i+1
   }
   return out
 }

 // Do not install a post on the footpath below, including switchbacks.
 function pier(a,width,color){
   const [x,y,z]=a,h=H(x,z)
   if(y-h<.52||!ZooPaths.clear(x,z,width+.2,data))return false
   for(const q of segments){
     if(!q.bridge&&!q.level)continue
     const f=Math.max(0,Math.min(1,((x-q.x)*q.a+(z-q.z)*q.b)/(q.l*q.l)))
     if(Math.hypot(x-q.x-q.a*f,z-q.z-q.b*f)>q.width/2+width+.08)continue
     const g=surfaceY(q,f)
     if(g>h-.1&&g<y-.34)return false
   }
   L(scene,color,[x,h-.18,z],a,width)
   EarthMotion.addPackSolid(trailSolids,x,z,width,h-.18,y)
   return true
 }
 function rail(a,b,style,mesh){
   const length=Math.hypot(b[0]-a[0],b[2]-a[2])
   if(length<.09)return
   const bridge=style==='bashor',planks=style==='monkey'||style==='eagle',camp=style==='rainforest'
   const tram=style==='skyfari'
   const paint=bridge?steel:camp?'#374647':planks?'#839492':tram?'#47839b':base
   const count=Math.ceil(length/(bridge?1.85:planks?1.93:2.32))
   const dx=(b[2]-a[2])/length,dz=(a[0]-b[0])/length
   const top=bridge?1.23:1.15
   if(tram){
     for(let j=1,n=Math.ceil(length/.145);j<n;j++){
       const p=mix(a,b,j/n)
       L(scene,paint,raise(p,.08),raise(p,top),.026,box)
     }
     L(scene,paint,raise(a,.13),raise(b,.13),.047,box)
   }else if(bridge)mesh(raise(a,.095),raise(b,.095),raise(b,1.18),raise(a,1.18),length)
   else{
     const wires=camp?12:planks?10:4
     for(let k=1;k<=wires;k++){
       const h=.095+k*(top-.12)/(wires+1)
       L(scene,camp?'#87938f':planks?'#94a29c':'#69776b',raise(a,h),raise(b,h),camp?.012:planks?.012:.025,box)
     }
   }
   // Low kickboard and continuous handrail, both following the slope.
   L(scene,planks?'#857e6e':bridge?steel:'#7b796b',raise(a,.061),raise(b,.061),.11,box)
   const cap=bridge||planks||camp?.12:0
   const hand=p=>move(raise(p,top),dx*cap,dz*cap)
   L(scene,bridge||planks||camp?silver:paint,hand(a),hand(b),.042)
   for(let k=0;k<=count;k++){
     const f=k/count,q=mix(a,b,f),foot=raise(q,-.055)
     if(bridge||planks||camp){
       const neck=raise(q,top-.24),elbow=move(raise(q,top-.09),dx*.047,dz*.047)
       L(scene,paint,foot,neck,.044)
       L(scene,paint,neck,elbow,.044)
       L(scene,paint,elbow,hand(q),.044)
     }else L(scene,paint,foot,hand(q),.047)
     if(k===count)break
     const r=mix(a,b,(k+1)/count)
     EarthMotion.wall(trailSolids,q[0],q[2],r[0],r[2],Math.min(q[1],r[1])-.10,Math.max(q[1],r[1])+top,.05)
   }
 }

 // Diamond wire on the Bashor span. A single repeated cutout avoids
 // thousands of individual wires, and recedes with the mipmaps.
 function fence(color='#475555',opacity=.87){
   const verts=[],uv=[]
   function mesh(a,b,c,d,len,height=1.085,offset=0){
     if(cpu)return
     verts.push(...a,...b,...c,...a,...c,...d)
     const u=offset+len
     uv.push(offset,0,u,0,u,height,offset,0,u,height,offset,height)
   }
   function roof(a,b,c){
     if(cpu)return
     for(const p of [a,b,c]){verts.push(...p);uv.push(p[0],p[2])}
   }
   function finish(){
     if(!verts.length)return
     const canvas=document.createElement('canvas')
     canvas.width=canvas.height=64
     const c=canvas.getContext('2d')
     c.beginPath();c.moveTo(0,0);c.lineTo(64,64);c.moveTo(0,64);c.lineTo(64,0)
     c.lineWidth=2.65;c.strokeStyle='#fff';c.stroke()
     const map=new T.CanvasTexture(canvas)
     map.wrapS=map.wrapT=T.RepeatWrapping;map.repeat.set(10,9);map.anisotropy=4
     const g=new T.BufferGeometry()
     g.setAttribute('position',new T.Float32BufferAttribute(verts,3))
     g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
     g.computeVertexNormals()
     const wire=new T.MeshBasicMaterial({color,map,transparent:true,opacity,depthWrite:false,side:T.DoubleSide})
     wire.forceSinglePass=true
     const screen=new T.Mesh(g,wire)
     scene.add(screen)
     return screen
   }
   return {mesh,roof,finish}
 }

 // The lower Cool Critters walk passes between two tanks. The teal
 // sections in FCShq8NNCNg at 15:02–15:24 are sills behind a black
 // handrail. The waterline is above the pavement. Dimensions estimated.
 function marshGallery(p,edges,radius,face){
   const [pond,water]=data.water[3],y=Spineless.poolLevel,height=2.31
   const dark='#273737',teal='#216375',cap='#b5c6c4',glass=[],wet=[]
   const side=(sign,w)=>p.map(([x,z],i)=>[x+sign*w*edges[i][0],z+sign*w*edges[i][1]])
   const point=([x,z],h)=>[x,y+h,z]
   function pane(vertices,a,b,lo,hi){
     const A=point(a,lo),B=point(b,lo),C=point(b,hi),D=point(a,hi)
     vertices.push(...A,...B,...C,...A,...C,...D)
   }
   function sheet(vertices,color,opacity){
     if(cpu)return
     const geo=new T.BufferGeometry()
     geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
     const mat=new T.MeshBasicMaterial({color,opacity,transparent:true,depthWrite:false,side:T.DoubleSide})
     scene.add(new T.Mesh(geo,mat))
   }
   // Intersect each glazing line with the actual shoreline. These same
   // two polygons drive water meshes, ripples and swimming bounds.
   const pools=[]
   for(const sign of [-1,1]){
     const wall=side(sign,radius-.05),rail=side(sign,radius-.28)
     const line=wall.slice()
     line[0]=mix(wall[0],wall[1],-.15)
     line[line.length-1]=mix(wall.at(-1),wall.at(-2),-.15)
     const [a,b]=ZooPaths.crossings(line,pond)
     const edge=[[a.x,a.z],...wall.slice(1,-1),[b.x,b.z]]
     pools.push(sign<0?[...pond.slice(0,a.j),...edge,...pond.slice(b.j)]:
       [...pond.slice(a.j,b.j),...edge.reverse()])
     for(let i=0;i<wall.length-1;i++){
       const start=wall[i],end=wall[i+1],span=length(start,end)
       const bars=Math.ceil(span/1.65),panels=Math.ceil(span/1.95)
       const A=rail[i],B=rail[i+1]
       const beam=(paint,a,b,h,w)=>L(scene,paint,point(a,h),point(b,h),w,box)
       const upright=(paint,a,h,w)=>L(scene,paint,point(a,0),point(a,h),w,box)
       pane(glass,start,end,0,height)
       pane(wet,start,end,0,water-y)
       beam(cap,start,end,height,.046)
       // A varying solid base leaves low viewing windows into the water.
       for(let j=0;j<panels;j++){
         const u=mix(start,end,j/panels),v=mix(start,end,(j+1)/panels)
         const high=i===0&&j===0 ? .80 : i===0&&j===1 ? .44 : .22
         const left=mix(u,mix(A,B,j/panels),.64),right=mix(v,mix(A,B,(j+1)/panels),.64)
         face.quad(teal,point(left,0),point(right,0),point(right,high),point(left,high))
         face.quad('#397c85',point(left,high),point(right,high),point(v,high+.04),point(u,high+.04))
         for(const [q,r] of [[u,left],[v,right]])face.quad(teal,point(r,0),point(q,0),point(q,high+.04),point(r,high))
         upright(cap,u,height,.025)
       }
       if(i===wall.length-2)upright(cap,end,height,.025)
       for(const h of [.29,.57])beam('#77877f',A,B,h,.011)
       beam(dark,A,B,.91,.046)
       beam(cap,A,B,.937,.031)
       for(let j=0;j<bars;j++)upright(dark,mix(A,B,j/bars),.93,.039)
       if(i===rail.length-2)upright(dark,B,.93,.039)
       EarthMotion.wall(trailSolids,...A,...B,y-.15,y+height,.025)
     }
   }
   data.marshPools=pools
   sheet(glass,'#b9e2df',.11)
   sheet(wet,'#236e60',.56)
   // Draw the three teaching panels and pavement stencils together.
   // Original illustrations and prompts, placed from the 15:02 view.
   if(!cpu){
     const canvas=document.createElement('canvas'),c=canvas.getContext('2d')
     canvas.width=768;canvas.height=576
     const pictures=[
       ['What Is a','Reptile?','Find the patterned shell.','#cf8450','#6f834d',
         'M-73 13Q-64 -41 -10 -41Q43 -41 59 -2Q71 -21 87 -10Q107 12 72 16L57 21L66 35H42L34 19H-29L-39 35H-60L-50 18L-89 8Z'],
       ['What Is a','Fish?','How many fins can you see?','#5f9cb2','#8c773d',
         'M-96 -34L-53 -7Q-30 -35 2 -34L-11 -54Q23 -52 36 -29Q73 -21 96 0Q59 30 20 29L-8 50L-3 27Q-34 19 -53 7L-96 34L-81 0Z'],
       ['What Is an','Amphibian?','Look at the long back legs.','#ad5764','#3b476b',
         'M-23 -47Q-36 -74 -7 -59L7 -59Q35 -74 23 -47Q31 -36 27 -22L56 -5L72 17L85 18L72 22L78 33L66 25L64 34L61 20L31 1L27 24L61 9Q79 14 53 38L30 49L59 71L74 72L64 77L70 86L58 80L52 85L51 73L13 52L11 35Q0 44 -11 35L-13 52L-51 73L-52 85L-58 80L-70 86L-64 77L-74 72L-59 71L-30 49L-53 38Q-79 14 -61 9L-27 24L-31 1L-61 20L-64 34L-66 25L-78 33L-72 22L-85 18L-72 17L-56 -5L-27 -22Q-31 -36 -23 -47Z']
     ]
     const xyz=[],uv=[]
     function print(i,board,a,b,d,e){
       const left=(i*256+1)/768,right=(i*256+255)/768
       const top=board?1:1/3,bottom=board ? .36 : 0
       xyz.push(...a,...b,...d,...a,...d,...e)
       uv.push(left,bottom,right,bottom,right,top,left,bottom,right,top,left,top)
     }
     c.textAlign='center'
     pictures.forEach(([a,b,note,bg,ink,path],i)=>{
       const x=128+256*i,icon=new Path2D(path)
       c.fillStyle='#eee7cc';c.fillRect(x-128,0,256,370)
       c.fillStyle=bg;c.fillRect(x-128,0,256,137)
       c.fillStyle='#772d30';c.fillRect(x-117,29,234,86)
       c.fillStyle='#fff';c.font='bold 32px Arial'
       c.fillText(a,x,64);c.fillText(b,x,99,220)
       c.fillStyle='#273737';c.font='bold 16px Arial';c.fillText(note,x,333,226)
       c.save();c.translate(x,223);c.fillStyle=ink;c.fill(icon)
       c.strokeStyle='#eee7cc';c.lineWidth=3
       if(i===0)c.stroke(new Path2D('M-59 -7L-26 -18L-6 4L16 -18L43 -8M-26 -18L-20 -40M16 -18L10 -40M-6 4V16'))
       if(i===1)c.stroke(new Path2D('M54 -23Q30 0 54 23M27 -4Q20 15 2 10Z'))
       c.translate(0,257);c.fill(icon);c.restore()
       // Keep the panel backs flush with the handrail.
       const sign=i?-1:1,[start,end]=side(sign,radius-.31),span=length(start,end)
       const at=i===0?3.3:i===1?2.25:1.18
       const l=mix(start,end,(at-sign*.48)/span),r=mix(start,end,(at+sign*.48)/span)
       print(i,true,point(l,.05),point(r,.05),point(r,1.42),point(l,1.42))
     })
     function stencil(i,k,t,offset,turn,size){
       const [x,z]=mix(p[k],p[k+1],t),[dx,dz]=edges[k],a=Math.atan2(dz,dx)+Math.PI+turn
       const v=(u,w)=>[x+offset*dx+size*(C(a)*u-S(a)*w),y+.006,z+offset*dz+size*(S(a)*u+C(a)*w)]
       print(i,false,v(-.5,.375),v(.5,.375),v(.5,-.375),v(-.5,-.375))
     }
     stencil(2,0,.53,0,.06,1.26)
     stencil(1,1,.38,.45,.95,1.05)
     stencil(1,1,.58,-.42,1.45,1.18)
     stencil(1,1,.84,.21,.7,.82)
     stencil(2,2,.37,.43,.38,.96)
     const map=new T.CanvasTexture(canvas),geo=new T.BufferGeometry()
     map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
     geo.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
     geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
     geo.computeVertexNormals()
     const ink=new T.MeshLambertMaterial({map,alphaTest:.42})
     const signs=new T.Mesh(geo,ink);signs.receiveShadow=true;scene.add(signs)
   }
   for(const i of [1,2]){
     const a=point(side(-1,radius-.1)[i],.001),b=point(side(1,radius-.1)[i],.001)
     L(scene,'#464d4a',a,b,.045,box)
   }
 }


 // The boardwalk flares out at two bends. The 2024 point cloud gives
 // the approximate deck edges. The seat position and inlay are estimated
 // from Zoo Tours at 11:01. Carry both levels through the same plan area.
 function rainforest(p,edges,r){
   const y=lookoutLevel
   const at=i=>[p[i][0]-edges[i][0]*r,p[i][1]-edges[i][1]*r]
   const rim=[at(1),[164.59,465.46],[164.88,466.35],[165.55,467.43],[166.25,468.12],
     [167.05,468.77],[168.06,469.21],[169.34,469.55],[170.2,469.42],[171.55,469.2],
     [172.7,469.44],[173.55,469.98],[174.34,471.03],[175.18,471.72],[176.38,471.96],
     [177.47,471.7],[178.34,471.06],[178.87,470.03],[178.95,468.63],[179.26,467.22],at(8)]
   const strip=[...rim,...[7,6,5,4,3,2].map(at)]
   lookout=ZooPaths.polygon([...rim,...p.slice(1,9).reverse()],'concrete')
   const shape=new T.Shape(strip.map(([x,z])=>new T.Vector2(x,-z)))
   const pad=new T.ExtrudeGeometry(shape,{depth:.26,bevelEnabled:false})
   pad.rotateX(-pi/2)
   add(scene,pad,'#bdb8a8',0,y-.26,0,1,1,1)
   const edge=([x,z])=>[x,y,z]
   for(let j=1;j<rim.length;j++)rail(edge(rim[j-1]),edge(rim[j]),'rainforest')
   for(const [x,z] of [[165.65,466.92],[168.35,468.8],[174.53,470.35],[178.24,469.96]]){
     pier([x,y-.21,z],.145,'#6b756f')
   }
   // Contrasting curved bands cast into the concrete by the caracal view.
   const inlay=surfaces()
   for(const [x,z,rx,rz] of [[167.64,467.04,1.77,1.23],[176.1,469.65,1.97,1.55]]){
     const point=(a,f)=>[x+rx*C(a)*f,y+.006,z+rz*S(a)*f]
     for(let i=0;i<40;i++){
       const a=i*tau/40,b=(i+1)*tau/40
       inlay.quad('#486d96',point(a,1),point(b,1),point(b,.78),point(a,.78))
       inlay.quad('#64a5a3',point(a,.78),point(b,.78),point(b,.73),point(a,.73))
       inlay.quad('#789c4d',point(a,.42),point(b,.42),point(b,0),point(a,0))
     }
   }
   inlay.finish()
   const x=167.52,z=467.54,a=-.64,g=group(scene,x,y,z,a),metal='#484e49'
   for(const s of [-1,1]){
     Q(g,metal,s*.72,.231,0,.088,.454,.224)
     Q(g,metal,s*.72,.035,0,.236,.053,.414)
     Q(g,metal,s*.72,.713,-.22,.075,.594,.081).rotation.x=-.13
   }
   for(let i=0;i<5;i++){
     const tone=i%2?'#837c6f':'#999281'
     Q(g,tone,0,.471,-.19+.098*i,1.97,.058,.089)
     Q(g,tone,0,.581+.1*i,-.202-.014*i,1.97,.081,.052).rotation.x=-.137
   }
   EarthMotion.addPackOBB(trailSolids,x,z,-a,-.985,.985,-.24,.28,y-.1,y+1.01)
   globalThis.ZooHands?.bench?.(x,z,a,y)
 }
 function floor(x,z,h){
   if(lookout&&Math.abs(h-lookoutLevel)<.3&&ZooPaths.contains(lookout,x,z))return lookoutLevel
 }
 function build(list){
   const {id,width}=list[0],p=data.paths[id][3],edges=cuts(p,id)
   if(id===142)return ZooWoods.bridge(list[0])
   if(id===40&&typeof ZooLagoon!=='undefined')return ZooLagoon.bridge(list,surfaces())
   if(id===153&&typeof ZooRondavel!=='undefined')return ZooRondavel.bridge(list,surfaces(),edges)
   if(id===data.treeAlberts||id===data.treeRoom||id===data.treeDeck)return
   const inset=.066,guards=chain(id)===bistroWalk?cuts(p,id,inset):edges
   const style=id===32?'bashor':id===18?'monkey':id===12?'eagle':id===123?'rainforest':ZooPaths.finish(id)
   const boards=style==='monkey'||style==='wood'||style==='eagle',r=width/2
   const face=surfaces(),wire=fence()
   if(id===123)rainforest(p,edges,r)
   if(id===132)marshGallery(p,edges,r,face)
   const palette=style==='monkey'?['#b6aea0','#c1b9ab','#aca89c','#beb5a7','#b8b3a8']:['#987861','#a48669','#8d705b','#a18168','#9f8268']
   for(const s of list){
     if(s.level)continue
     const {x,z,a,b,l,index:i,y0,y1}=s
     function point(t,w=0,h=0,sections=edges){
       const [dx,dz]=mix(sections[i],sections[i+1],t)
       return [x+t*a+w*dx,y0+t*(y1-y0)+h,z+t*b+w*dz]
     }
     const shell=boards?wood:'#a09886',trim=id===32||id===8?steel:shell
     // Form a single continuous soffit, two exposed sides and end caps.
     face.quad(shell,point(0,-r,-.26),point(0,r,-.26),point(1,r,-.26),point(1,-r,-.26))
     if(i===0)face.quad(shell,point(0,-r),point(0,r),point(0,r,-.26),point(0,-r,-.26))
     if(i===list.length-1)face.quad(shell,point(1,r),point(1,-r),point(1,-r,-.26),point(1,r,-.26))
     const panels=s.deck.panels
     const n=Math.ceil(l/(boards?.193:panels?.65:3.65))
     for(let j=0;j<n;j++){
       const t=j/n,u=(j+1)/n,e=u-(boards?.009:.015)/l
       const color=boards?palette[(j+i)%palette.length]:id===132?'#9baba8':style==='concrete'||id===32||id===123?'#c0b8a9':'#bcaa8d'
       const core=id===12?r-.23:r
       if(panels){
         for(const w of [-core,0])for(const [start,end,c] of [[t,e,color],[e,u,'#85816f']]){
           const a=point(start,w),b=point(end,w),d=point(end,w+core),f=point(start,w+core)
           face.quad(c,a,b,d,f)
           panel(panels,a,b,d);panel(panels,a,d,f)
         }
         continue
       }
       face.quad(color,point(t,-core),point(e,-core),point(e,core),point(t,core))
       if(id===12)for(const s of [-1,1])face.quad('#985357',point(t,s*core),point(e,s*core),point(e,s*r),point(t,s*r))
       face.quad(boards?'#6a6152':'#85816f',point(e,-r),point(u,-r),point(u,r),point(e,r))
     }
     const branches=neighbors(s)
     for(const sign of [-1,1]){
       const side=r*sign
       face.quad(trim,point(0,side),point(1,side),point(1,side,-.26),point(0,side,-.26))
       const edge=side-inset*sign,start=point(0,edge,0,guards),end=point(1,edge,0,guards)
       if(id===123&&sign<0&&i>=1&&i<8)continue
       if(id===80&&i===1&&sign>0)continue // Elevator lobby
       if(id===202&&i===3)continue // Open plaza at the canteen
       // The entire 1.13 m Treetops doorway spur lies within its approach.
       for(const [lo,hi] of id===79||id===132?[]:ranges(start,end,branches)){
         // Keep the first three metres open onto the Spineless Marvels
         // lift landing. The same gap applies to guard and collision.
         const t=id===123&&!i&&sign>0?Math.max(lo,3/s.l):lo
         if(t>=hi)continue
         const a=point(t,edge,0,guards),b=point(hi,edge,0,guards)
         // Curve both rows of posts toward the visitor.
         const guard=id===177||gorillaWalk.includes(id)?'monkey':id===61||id===62?'skyfari':style
         if(sign>0)rail(b,a,guard,wire.mesh)
         else rail(a,b,guard,wire.mesh)
       }
     }
     if(id===132)continue
     if(id===32){
       if(i===0){
         // One set of trusses and baskets over the full bridge. Sample
         // the level approach too, not an extrapolation of the long ramp.
         const last=list.at(-1),total=s.l+last.l
         bashor(s,(t,w,h)=>{
           const d=total*t
           if(d<=s.l)return point(d/s.l,w,h)
           const f=(d-s.l)/last.l
           return [last.x+f*last.a+w*last.b/last.l,last.y0+f*(last.y1-last.y0)+h,last.z+f*last.b-w*last.a/last.l]
         })
       }
     }
     else{
       const count=Math.max(1,Math.ceil(l/9)),color=id===8?steel:style==='monkey'?'#706a5b':'#787970'
       for(let j=0;j<count;j++){
         const t=(j+.5)/count
         // The atrium already has its own green framing around the
         // restaurant signs and the two intermediate lift landings.
         if(id===8&&l<6||id===80||id===202&&i<2)continue
         for(const side of [-1,1]){
           const a=point(t,side*(r-.27),-.22)
           pier(a,id===8?.16:.11,color)
         }
       }
       if(id===8)for(const side of [-1,1])L(scene,steel,point(0,side*1.27,-.37),point(1,side*1.27,-.37),.32,box)
     }
   }
   face.finish();wire.finish()
 }

 // HGW and KPFF project views. Two green braced bents under the main
 // crossing, slim uprights, paired hanging baskets and silver top rails.
 // Piers and bay spacing are inferred from photos, not an engineering plan.
 function bashor(s,point){
   const r=s.width/2,n=24,length=86.69
   const pot=new T.CylinderGeometry(.49,.282,.423,13)
   const hoop=new T.TorusGeometry(1,.029,4,13)
   const lamp=new T.CylinderGeometry(.234,.314,.178,12)
   const light=new T.CylinderGeometry(.278,.185,.20,12)
   for(const side of [-1,1]){
     const at=(bay,w,h)=>point(bay/n,side*w,h)
     for(const h of [-.32,-.61])L(scene,steel,at(0,r-.31,h),at(n,r-.31,h),.27,box)
     const depth=i=>-.52-2.58*(1-Math.min(Math.abs(i-4),Math.abs(i-20))/8)**2
     for(let i=0;i<n;i++){
       const a=at(i,r-.31,depth(i)),b=at(i+1,r-.31,depth(i+1))
       L(scene,steel,a,b,.18,box)
       L(scene,steel,a,at(i,r-.31,-.32),.143,box)
       L(scene,steel,a,at(i+.5,r-.31,-.48),.13,box)
       L(scene,steel,b,at(i+.5,r-.31,-.48),.13,box)
     }
     for(const i of [4,20]){
       const col=at(i,r-.31,-2.93)
       if(pier(col,.27,steel)){
         const foot=H(col[0],col[2])
         L(scene,'#938976',[col[0],foot-.53,col[2]],[col[0],foot+.64,col[2]],.47)
         for(const j of [-1,1]){
           L(scene,steel,raise(col,-.87),at(i+j*1.6,r-.31,-.36),.153)
           L(scene,steel,raise(col,-.16),at(i+j*1.6,r-.31,-.36),.122)
         }
       }
     }
     // Seven matching crowns on each side in the 2024 point cloud.
     // Upper lights sit farther out than the pair of hanging planters.
     for(let i=0;i<7;i++){
       const d=4.13+10.97*i
       const mast=h=>point(d/length,side*2.61,h)
       L(scene,steel,point(d/length,side*(r-.31),-.32),mast(-.32),.214,box)
       L(scene,steel,mast(-.43),mast(3.78),.214,box)
       L(scene,steel,mast(3.63),mast(3.83),.129)
       add(scene,light,'#f6f0d5',...mast(3.92),1,1,1)
       add(scene,lamp,steel,...mast(4.085),1,1,1)
       B(scene,steel,...mast(4.18),.23,.047,.23)
       for(const j of [-1,1]){
         const basket=h=>point((d+j*.875)/length,side*2.09,h)
         L(scene,steel,mast(2.62),basket(2.62),.113,box)
         L(scene,steel,mast(2.22),basket(2.62),.07,box)
         add(scene,pot,'#584d39',...basket(2.895),1,1,1)
         for(const [h,r] of [[2.69,.29],[2.9,.40],[3.105,.50]]){
           add(scene,hoop,'#243e37',...basket(h),r,r,r).rotation.x=pi/2
         }
         const [x,y,z]=basket(3.085)
         for(let k=0;k<10;k++){
           const a=k*tau/10
           L(scene,'#22453a',[x+.284*C(a),y-.4,z+.284*S(a)],[x+.499*C(a),y+.02,z+.499*S(a)],.014,box)
         }
         ZooCanopies.fan(x,y,z,1.02+.116*S(i*x),false,true)
       }
     }
   }
 }
 return {connect,profile,build,fence,rail,floor,underfoot,monkeyLanding}
})()
