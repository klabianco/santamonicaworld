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
 function polygon(p,material){
   const xs=p.map(v=>v[0]),zs=p.map(v=>v[1])
   return {p,material,left:Math.min(...xs),right:Math.max(...xs),top:Math.min(...zs),bottom:Math.max(...zs)}
 }
 const contains=(a,x,z)=>x>=a.left&&x<=a.right&&z>=a.top&&z<=a.bottom&&inside(x,z,a.p)
 const key=(x,z)=>Math.floor(x/12)+128*Math.floor(z/12)
 function connect(d){
   const main=d.paths[21][3]
   // The open fan between the shopfront and the two trail mouths at 5.
   // End at the pedestrian fork, east of the bus lane. Extents estimated.
   const fork=[main[2],...d.paths[3][3].slice(2),[139,230],[135,229.5],main[4]]
   const courts=[polygon(d.forecourt,'plaza'),polygon(d.plaza[1],'plaza'),polygon(d.plaza[2],'asphalt'),
     polygon(fork,'asphalt'),polygon(d.sydneyCourt,'patio'),polygon(d.sydneyJunction,'asphalt'),polygon(d.giraffeApron,'concrete')]
   // The trellis and the water globe share a continuous paved apron.
   // Retain all three mapped trail connections through the junction.
   courts.push(polygon([[180.91,411.4],[187.24,407.96],[198.7,419.6],[201.2,425.8],
     [205.7,430.2],[204.4,436.7],[198.4,437.08],[192.1,435.05],[189.3,432.08],
     [188.4,427.7],[188.96,422.6]],'concrete'))
   // HG 1:06:31. The Polar Bear Plunge shelter has a continuous floor
   // between the glass and the fern railing, including behind the seats.
   // Follow path 189 at both ends. Stop short of the open pool corners.
   courts.push(polygon([[-345.54,341.34],[-339.49,351.64],[-341.74,353.81],
     [-344.77,353.16],[-348.1,347.6],[-350.04,344.66]],'paved'))
   const holes=[polygon(d.garden,'soil'),...d.water.map(([p])=>polygon(p,'water'))]
   // Index only at-grade paths for landscaping. Include 3 m outside the
   // pavement so even the largest low foliage cards clear shoulders.
   const bins=new Map(),lanes=[]
   for(const [id,[,width,bridge,p]] of d.paths.entries()){
     if(bridge)continue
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
   // Seven grid-rounded lidar trunks clip the outside of a ground lane.
   // Move each by one grid cell, including its contact and baked shadow.
   // Leave actual planted trees in open courts, including the patio, alone.
   const shifts=[[181,8,1,0],[181,10,1,0],[178,19,-1,0],[160,102,-1,0],
     [-238,242,0,-1],[-308,323,-1,0],[-272,454,0,1]]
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
 function clear(x,z,pad,d,except){
   if(inCourt(x,z,d))return false
   const nearby=d.paving.bins.get(key(x,z))
   if(!nearby)return true
   for(const s of nearby){
     if(s.id===except)continue
     const a=x-s.x,b=z-s.z,t=Math.max(0,Math.min(1,(a*s.dx+b*s.dz)/s.len2))
     if((a-t*s.dx)**2+(b-t*s.dz)**2<(s.radius+pad)**2)return false
   }
   return true
 }
 // Offset each bend as one continuous verge. Clip it at path mouths instead
 // of letting a hedge or a tube continue across someone's turn. The walking
 // radius already keeps the visitor on the inside of these low edges.
 function build(){
   const id=21,[,width,,p]=data.paths[id],radius=width/2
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
         if(!clear(X,Z,.65,data,id)||!clear(X+a*.74,Z+b*.74,.45,data,id)||
             data.paving.holes.some(h=>contains(h,X,Z))||(side>0&&i>=11&&i<14)){
           if(previous)post(previous)
           previous=null
           continue
         }
         const h=H(x,z),k=H(u,v),y=(h+k)/2,l=length/n
         if(station||i===20){
           const curb=Q(scene,i>=18?'#c5ad88':side<0?'#985f4a':'#a48d71',X,y-.015,Z,Math.hypot(l,k-h)+.014,.255,.20)
           curb.rotation.order='YXZ'
           curb.rotation.set(0,Math.atan2(z-v,u-x),Math.atan2(k-h,l))
         }
         if(hedge){
           trim(x,h,z,u,k,v,a,b)
         }else if(!station&&i>20&&i<34){
           const f=.32+random()*.33,rise=.13+random()*.28
           const rock=B(scene,['#9f8772','#715e52','#a48a72','#826b58'][Math.floor(random()*4)],
             X+a*f,y+rise*.33,Z+b*f,f+.12,rise,f+.12,stone)
           rock.rotation.set(random()*.8,random()*3,random()*.58)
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
 // At Basecamp, the ends of two covered public footways are also nodes of
 // retaining wall 1300984780. Render and collide the same wall segments,
 // leaving an estimated 1.9 m opening at each passage.
 function wallSpans(wall,d){
   const portals=[129,144].flatMap(i=>[d.paths[i][3][0],d.paths[i][3].at(-1)])
   const spans=[]
   for(let i=1;i<wall.length;i++){
     const [x,z]=wall[i-1],[u,v]=wall[i],dx=u-x,dz=v-z,len=Math.hypot(dx,dz)
     if(!len)continue
     const point=t=>[x+t*dx/len,z+t*dz/len]
     let intervals=[[0,len]]
     for(const [a,b] of portals){
       const at=((a-x)*dx+(b-z)*dz)/len,cross=((a-x)*dz-(b-z)*dx)/len
       if(Math.abs(cross)>=.95)continue
       const half=Math.sqrt(.95**2-cross**2),lo=at-half,hi=at+half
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
 return {connect,polygon,finish,inCourt,clear,build,wallSpans}
})()
