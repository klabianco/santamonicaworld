// Public walking surfaces. Path indices refer to map.json before UrbanJungle
// adds the customer link. Material tags © OpenStreetMap contributors, ODbL.
// Source matching, photographs and estimated widths in docs/zoo/paths.md.
const ZooPaths=(()=>{
 const tagged={
   asphalt:[0,3,45,51,56,68,139,151,155,158,187,205],
   concrete:[8,9,10,13,14,21,28,29,30,31,32,33,43,46,53,59,60,61,62,63,64,65,66,67,71,73,74,75,76,77,78,79,80,81,82,83,84,85,86,87,88,94,95,96,97,98,99,100,101,102,103,113,114,176,182,185,186,200,201],
   wood:[12,15,58],
   paved:[11,17,52,54,57,69,70,72,188,189,190,191,193,194]
 }
 const finishes=[]
 for(const [material,ids] of Object.entries(tagged))for(const id of ids)finishes[id]=material
 const finish=i=>finishes[i]||'unknown'
 // Keep the parking crossings, perimeter sidewalk and employee connection
 // in the landscape, outside the visitor map and its quick-travel targets.
 const exterior=id=>id===45||id===46||id===49||id===88||id===90||id===138
 // A flat visitor map represents the upper Treetops walk. The two
 // galleries and the flight under it are reached by elevator and stairs.
 const mapped=(id,d)=>!exterior(id)&&id!==d.treeAlberts&&id!==d.treeRoom&&id!==d.treeStair
 function polygon(p,material){
   const xs=p.map(v=>v[0]),zs=p.map(v=>v[1])
   return {p,material,left:Math.min(...xs),right:Math.max(...xs),top:Math.min(...zs),bottom:Math.max(...zs)}
 }
 const contains=(a,x,z)=>x>=a.left&&x<=a.right&&z>=a.top&&z<=a.bottom&&inside(x,z,a.p)
 const key=(x,z)=>Math.floor(x/12)+128*Math.floor(z/12)
 function connect(d){
   // Historical moving walk, OSM 148910130. The connection disappears
   // from the modern zoo maps. Keep its source index and both approaches.
   d.paths[6][3]=[]
   // The northern parking sidewalk (OSM 1119671193) continues beyond
   // our terrain. End on the original alignment with five metres of
   // ground left beyond the centreline. Keep the link to 92 intact.
   const sidewalk=d.paths[90][3],edge=-295
   if(sidewalk[0][1]<edge){
     const i=sidewalk.findIndex(([,z])=>z>=edge)
     const [x,z]=sidewalk[i-1],[u,v]=sidewalk[i]
     sidewalk.splice(0,i,[x+(u-x)*(edge-z)/(v-z),edge])
   }
   // The upper link is on layer 1, spanning the lower walk through Basecamp.
   d.paths[126][2]=true
   // The upper Scripps crossing is clear of the ground inside the aviary.
   d.paths[177][2]=true
   // The gorilla approach stays at deck level over the gully.
   d.paths[42][2]=d.paths[44][2]=true
   for(const id of [20,42,44,177])finishes[id]='concrete'
   ZooGrades.connect(d)
   if(typeof ZooLagoon!=='undefined'){
     ZooLagoon.connect(d)
     finishes[24]=finishes[41]='concrete'
     finishes[40]='wood'
   }
   ZooSkyfari.connect(d)
   ZooBasecamp.connect(d)
   ZooMonkey.connect(d)
   // The upper atrium is continuous over the two lower lobbies.
   // The door spur at 204 is upstairs. The lower door has its own walk.
   ZooTreetops.connect(d)
   d.paths[202][2]=d.paths[204][2]=true
   for(const id of [202,204,d.treeStair])finishes[id]='concrete'
   for(const id of [d.treeAlberts,d.treeRoom,d.treeDeck])finishes[id]='wood'
   finishes[d.marvelsStairs]=finishes[d.marvelsWalk]='concrete'
   finishes[d.monkeyLower]=finishes[d.monkeyUpper]='concrete'
   // Front Street. The centerline of 154 is offset from our estimated
   // doorway. Pass between the signposts and rails at Sandwich Company.
   d.paths[154][3][1]=[138.04,241.62]
   // Stand at the pavilion opening with room for the visitor's body.
   d.paths[156][3][0]=[149.16,121.46]
   // The public side of the covered passage ends at gate 926024978.
   // Leave the rest of the service connection out of pedestrian routing.
   d.paths[4][1]=1.9
   d.paths[4][3].splice(2)
   const main=d.paths[21][3]
   // The open fan between the shopfront and the two trail mouths at 5.
   // End at the pedestrian fork, east of the bus lane. Extents estimated.
   const fork=[main[2],...d.paths[3][3].slice(2),[139,230],[135,229.5],main[4]]
   // The exit apron (OSM 1118497044) shares two edges with the
   // forecourt. Walk outside the turnstiles from 89 back to the entrance.
   const courts=[polygon(d.forecourt,'plaza'),polygon(d.plaza[0],'concrete'),
     polygon(d.plaza[1],'plaza'),polygon(d.plaza[2],'asphalt'),
     polygon(fork,'asphalt'),polygon(d.sydneyCourt,'patio'),polygon(d.sydneyJunction,'asphalt'),polygon(d.giraffeApron,'concrete')]
   // Continue the station paving to the seats and the exposed approach.
   courts.push(polygon([[187.42,369.96],[191.6,368.46],[201.15,368.35],[205.08,375.35],
     [203.7,377.95],[196.93,373.84],[194.42,374.94],[190.08,373.99],[187.42,372.52]],'concrete'))
   courts.push(polygon([[-282.25,247.86],[-284.94,246.51],[-289.26,248.59],[-291.72,251.65],
     [-296.89,253.02],[-298.32,255.5],[-285.23,252.32],[-281.55,250.94]],'concrete'))
   // Fill the concrete passage under the exit canopy between the
   // shop wall, entrance to 149 and outer gate. All three lanes are open.
   const awning=d.blocks[65][0],store=d.blocks[11][0]
   courts.push(polygon([awning[8],awning[4],awning[3],d.paths[149][3].at(-1),
     store[22],store[23],awning[6],awning[7],d.paths[149][3][0]],'concrete'))
   // The trellis and the water globe share a continuous paved apron.
   // Retain all three mapped trail connections through the junction.
   courts.push(polygon([[180.91,411.4],[187.24,407.96],[198.7,419.6],[201.2,425.8],
     [205.7,430.2],[204.4,436.7],[198.4,437.08],[192.1,435.05],[189.3,432.08],
     [188.4,427.7],[188.96,422.6]],'concrete'))
   if(typeof ZooPlunge!=='undefined')ZooPlunge.connect(courts,polygon,d)
   if(typeof ZooRondavel!=='undefined'){
     ZooRondavel.connect(d,courts,polygon)
     finishes[152]=finishes[153]='concrete'
   }
   if(typeof ZooKopje!=='undefined')ZooKopje.connect(courts,polygon,d)
   if(typeof ZooWoods!=='undefined')ZooWoods.connect(courts,polygon)
   if(typeof ZooCourts!=='undefined')ZooCourts.connect(courts,polygon,d)
   if(typeof ZooSabertooth!=='undefined')ZooSabertooth.connect(courts,polygon,d)
   const holes=[polygon(d.garden,'soil'),...d.water.map(([p])=>polygon(p,'water'))]
   // Index only at-grade paths for landscaping. Include 3 m outside the
   // pavement so even the largest low foliage cards clear shoulders.
   const bins=new Map(),lanes=[]
   for(const [id,[,width,bridge,p]] of d.paths.entries()){
     if(bridge||p.length<2)continue
     const radius=width/2,pad=radius+3
     lanes.push({id,p,width,material:finish(id)})
     for(let j=1;j<p.length;j++){
       const [x,z]=p[j-1],[u,v]=p[j],dx=u-x,dz=v-z,len2=dx*dx+dz*dz
       if(!len2)continue
       const s={x,z,dx,dz,len2,radius,id}
       for(let a=Math.floor((Math.min(x,u)-pad)/12);a<=Math.floor((Math.max(x,u)+pad)/12);a++)
         for(let b=Math.floor((Math.min(z,v)-pad)/12);b<=Math.floor((Math.max(z,v)+pad)/12);b++){
           const k=a+128*b
           if(!bins.has(k))bins.set(k,[])
           bins.get(k).push(s)
         }
     }
   }
   d.paving={courts,holes,lanes,bins}
   // Shift grid-rounded canopy samples off walking lanes, including
   // each trunk's contact and baked shadow. The final three follow
   // the south edge of the corrected Monkey Trail bend.
   // Leave actual planted trees in open courts, including the patio, alone.
   const shifts=[[181,8,1,0],[181,10,1,0],[178,19,-1,0],[160,102,-1,0],
     [-238,242,0,-1],[-308,323,-1,0],[-272,454,0,1],
     [-63,335,0,3],[-56,338,0,1],[-50,336,0,2]]
   for(const [x,z,dx,dz] of shifts){
     const t=d.trees.find(t=>t[0]===x&&t[1]===z)
     if(!t||!clear(x+dx,z+dz,Math.min(.39,t[2]*.018)+.2,d))continue
     t[0]+=dx;t[1]+=dz
     // Preserve the original procedural seed coordinates.
     t.push(x,z)
   }
 }
 function inCourt(x,z,d){
   return d.paving.courts.some(a=>contains(a,x,z))&&!d.paving.holes.some(a=>contains(a,x,z))
 }
 function overlaps(s,x,z,pad){
   const a=x-s.x,b=z-s.z,t=Math.max(0,Math.min(1,(a*s.dx+b*s.dz)/s.len2))
   return (a-t*s.dx)**2+(b-t*s.dz)**2<(s.radius+pad)**2
 }
 function clear(x,z,pad,d,except){
   if(inCourt(x,z,d))return false
   const nearby=d.paving.bins.get(key(x,z))
   if(!nearby)return true
   for(const s of nearby)if(s.id!==except&&overlaps(s,x,z,pad))return false
   return true
 }
 // Offset each bend as one continuous verge. Clip it at path mouths instead
 // of letting a hedge or a tube continue across someone's turn. The walking
 // radius already keeps the visitor on the inside of these low edges.
 function build(){
   if(typeof ZooCourts!=='undefined')ZooCourts.build()
   const id=21,[,width,,p]=data.paths[id],radius=width/2
   // Raised paths are absent from the ground paving index. Also leave
   // openings for decks meeting this street at grade, including Rondavel.
   const mouths=[]
   const joins=(x,z,h)=>p.some(([u,v])=>Math.hypot(u-x,v-z)<.01)&&Math.abs(h-H(x,z))<.15
   for(const s of segments)if(s.bridge&&(joins(s.x,s.z,s.y0)||joins(s.x+s.a,s.z+s.b,s.y1))){
     mouths.push({x:s.x,z:s.z,dx:s.a,dz:s.b,len2:s.l*s.l,radius:s.width/2})
   }
   const open=(x,z,pad)=>clear(x,z,pad,data,id)&&!mouths.some(s=>overlaps(s,x,z,pad))
   const stone=new T.IcosahedronGeometry(1,0)
   let state=115
   const random=()=>((state=state*16807%2147483647)/2147483647)
   function normal(i){
     const dx=p[i+1][0]-p[i][0],dz=p[i+1][1]-p[i][1],length=Math.hypot(dx,dz)
     return [-dz/length,dx/length]
   }
   function offset(i,side){
     const [a,b]=normal(i-1),[c,d]=normal(i),k=side*(radius+.09)/(1+a*c+b*d)
     return [p[i][0]+k*(a+c),p[i][1]+k*(b+d)]
   }
   // HG 03:50–04:10. A single clipped bank follows the curb. Build
   // thin leaf pairs in one mesh, keeping the path openings below.
   const tips=[],tints=[]
   function trim(x,h,z,u,k,v,a,b){
     const rise=.75+.035*S(z*2.1),X=(x+u)/2,Z=(z+v)/2,l=Math.hypot(x-u,z-v)
     for(const [height,w,r,c] of [[.33,.78,.5,'#294322'],[.56,.9,.23,'#49632a'],[rise-.08,.75,.16,'#819f32']]){
       const strip=Q(scene,c,X+a*.53,(h+k)/2+height,Z+b*.53,l+.044,r,w)
       strip.rotation.set(0,Math.atan2(z-v,u-x),Math.atan2(k-h,l),'YXZ')
     }
     if(cpu)return
     const color=new T.Color()
     for(let j=0;j<l*270;j++){
       const t=random(),side=j%3!==0,dy=side?random()*.56+.18:rise
       const offset=side?.055+.09*Math.abs(dy-.5)+random()*.045:.1+random()*.84
       const px=x+(u-x)*t+a*offset,py=h+(k-h)*t+dy,pz=z+(v-z)*t+b*offset
       const angle=random()*tau,dx=.054*C(angle),dz=.054*S(angle)
       const bright=dy>.66
       color.set(bright?'#adcc32':'#587c27').multiplyScalar(.36+random()*1.34)
       tips.push(px-dx,py-.046,pz-dz,px+dz,py+.02,pz-dx,px+dx,py+.049,pz+dz,px+dx,py+.049,pz+dz,px-dz,py-.014,pz+dx,px-dx,py-.046,pz-dz)
       for(let i=0;i<6;i++)tints.push(color.r,color.g,color.b)
     }
   }
   const iron='#3f4541'
   const post=([X,Y,Z])=>L(scene,iron,[X,Y-1.05,Z],[X,Y,Z],.038)
   for(const side of [-1,1]){
     let postAt=0,previous=null
     for(let i=7;i<36;i++){
       if(i===24&&side>0&&typeof ZooPathVerges!=='undefined')ZooPathVerges.fence()
       const [ax,az]=offset(i,side),[bx,bz]=offset(i+1,side)
       const length=Math.hypot(bx-ax,bz-az),n=Math.ceil(length/.74)
       const [nx,nz]=normal(i),a=nx*side,b=nz*side
       const station=i<20
       // The existing viewing fence follows the pond. Leave its overlooks
       // clear. The hedge ends before the second shelter at the bend.
       const hedge=side<0?i>=10&&i<18:i>=7&&i<11
       const rail=side<0?i>=24&&i<32:(i>=14&&i<19)||(i>=21&&i<24)
       for(let j=0;j<n;j++){
         const x=ax+(bx-ax)*j/n,z=az+(bz-az)*j/n,u=ax+(bx-ax)*(j+1)/n,v=az+(bz-az)*(j+1)/n
         const X=(x+u)/2,Z=(z+v)/2
         if(!open(X,Z,.65)||!open(X+a*.74,Z+b*.74,.45)||
             data.paving.holes.some(h=>contains(h,X,Z))||(side>0&&i>=11&&i<14)){
           if(previous)post(previous)
           previous=null
           continue
         }
         const h=H(x,z),k=H(u,v),y=(h+k)/2,l=length/n
         const custom=typeof ZooPathVerges!=='undefined'&&ZooPathVerges.edge(i,side,x,h,z,u,k,v,j,n)
         if(!custom&&(station||i===20)){
           const curb=Q(scene,i>=18?'#c5ad88':side<0?'#985f4a':'#a48d71',X,y-.015,Z,Math.hypot(l,k-h)+.014,.255,.20)
           curb.rotation.order='YXZ'
           curb.rotation.set(0,Math.atan2(z-v,u-x),Math.atan2(k-h,l))
         }
         if(hedge){
           trim(x,h,z,u,k,v,a,b)
         }else if(!station&&i>20&&i<34){
           const f=.32+random()*.33,rise=.13+random()*.28
           // Keep the random stream stable when a local edge replaces stones.
           const shade=Math.floor(random()*4),rx=random()*.8,ry=random()*3,rz=random()*.58
           if(custom)continue
           const rock=B(scene,['#9f8772','#715e52','#a48a72','#826b58'][shade],
             X+a*f,y+rise*.33,Z+b*f,f+.12,rise,f+.12,stone)
           rock.rotation.set(rx,ry,rz)
         }
         if(rail){
           const start=[x,h+.91,z],end=[u,k+.91,v]
           if(!previous||postAt<=0){post(start);postAt=2.1}
           L(scene,iron,start,end,.043)
           previous=end;postAt-=l
           if(j===n-1){post(end);postAt=2.1;previous=null}
         }else previous=null
       }
       if(i===13||i===20||i===27||i===35)bake(scene)
     }
   }
   if(tips.length){
     const geo=new T.BufferGeometry()
     geo.setAttribute('position',new T.Float32BufferAttribute(tips,3))
     geo.setAttribute('color',new T.Float32BufferAttribute(tints,3))
     geo.computeVertexNormals()
     const leaves=new T.Mesh(geo,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}))
     leaves.receiveShadow=true
     scene.add(leaves)
   }
 }
 // Intersections in walk order, including multiple doors on a single edge.
 function crossings(p,wall){
   const result=[]
   for(let i=1;i<p.length;i++){
     const [x,z]=p[i-1],dx=p[i][0]-x,dz=p[i][1]-z
     for(let j=1;j<wall.length;j++){
       const [a,b]=wall[j-1],du=wall[j][0]-a,dv=wall[j][1]-b,k=dx*dv-dz*du
       if(Math.abs(k)<1e-6)continue
       const t=((a-x)*dv-(b-z)*du)/k,u=((a-x)*dz-(b-z)*dx)/k
       if(t>=0&&t<1&&u>=0&&u<1)result.push({i,j,x:x+t*dx,z:z+t*dz,dx,dz})
     }
   }
   return result
 }
 // At Basecamp, the ends of two covered public footways are also nodes of
 // retaining wall 1300984780. Render and collide the same wall segments,
 // leaving an estimated 1.9 m opening at each passage.
 function wallSpans(wall,d){
   // In the theater passage a fence crosses at an angle between nodes.
   // Cut a full-width opening instead of discarding an arbitrary post bay.
   const portals=wall===d.rails[0][1]
     ?crossings(d.paths[55][3],wall).map(({x,z,dx,dz,j})=>{
       const du=wall[j][0]-wall[j-1][0],dv=wall[j][1]-wall[j-1][1]
       const sin=Math.abs(dx*dv-dz*du)/Math.hypot(dx,dz)/Math.hypot(du,dv)
       return [x,z,d.paths[55][1]/(2*sin)]
     })
     :[129,144].flatMap(i=>[d.paths[i][3][0],d.paths[i][3].at(-1)])
   const spans=[]
   for(let i=1;i<wall.length;i++){
     const [x,z]=wall[i-1],[u,v]=wall[i],dx=u-x,dz=v-z,len=Math.hypot(dx,dz)
     if(!len)continue
     const point=t=>[x+t*dx/len,z+t*dz/len]
     let intervals=[[0,len]]
     for(const [a,b,r=.95] of portals){
       const at=((a-x)*dx+(b-z)*dz)/len,cross=((a-x)*dz-(b-z)*dx)/len
       if(Math.abs(cross)>=r)continue
       const half=Math.sqrt(r*r-cross**2),lo=at-half,hi=at+half
       intervals=intervals.flatMap(([l,r])=>{
         if(l>=hi||r<=lo)return [[l,r]]
         const pieces=[]
         if(l<lo)pieces.push([l,lo])
         if(r>hi)pieces.push([hi,r])
         return pieces
       })
     }
     for(const [l,r] of intervals)if(r-l>.035)spans.push([point(l),point(r)])
   }
   return spans
 }
 return {connect,polygon,contains,finish,inCourt,clear,build,crossings,wallSpans,exterior,mapped}
})()
