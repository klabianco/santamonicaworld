// Hippo Trail, path 182. Con Quests 15:28–16:20 shows a wire overlook,
// planted rock walls around the bend and glass under the lower shelter.
// The yard, water, terrain and public route stay with their original owners.
const ZooHippo=(()=>{
 const metal='#3a3e39',cap='#c0bdb4'
 const guard=[[-79.42,417.25],[-81.66,416.48],[-81.72,413.47],[-81.46,410.01],[-78.12,407.89]]
 const deck=[[-78.92,415.74],[-80.1,415.35],[-79.81,410.86],[-77.66,409.51]]
 function paint(a,m,draw,d){
   const bend=d.paths[182][3].slice(10,18)
   const apron=[[-109.7,400.79],[-108.66,400.59],[-107.69,399.51]]
   const seat=[[-69.96,414.97],[-69.97,417.22]]
   for(const line of [apron,seat]){
     draw(a,line,'#b1a49a',3.62)
     if(m)draw(m,line,'#ff0',2.84)
   }
   draw(a,bend,'#b1a49a',4.58)
   draw(a,deck,'#96897a',4.46)
   if(m){
     draw(m,bend,'#ff0',3.62)
     draw(m,deck,'#f80',3.50)
   }
 }
 // [east, south, crest]. The two sides of the island share one top where
 // the trail doubles back. Keep the original bench in the outer recess.
 const island=[[-103,415.41,56.53],[-100,416.57,57.02],[-94,418.88,57.14],
   [-86.37,421.74,57.44],[-80.23,420.66,57.88],[-77.35,420.26,57.96],
   [-74.33,419.46,57.87],[-72.92,419.05,57.68],[-72.52,418.89,57.61],
   [-72.79,418.78,57.65],[-74.98,418.71,57.83],[-79.42,417.25,58.00]]
 const bank=[[-105.48,418.03,56.61],[-102.19,419.22,57.06],[-94.12,422.26,57.22],
   [-86.69,425.19,57.33],[-76.57,423.52,57.46],[-70.39,421.87,57.86],
   [-69.18,421.25,57.91],[-68.65,420.32,57.95],[-68.05,417.24,57.94],
   [-68.27,415.49,57.94],[-68.55,414.65,57.96],[-68.9,414.26,57.94],
   [-71.17,414.26,57.82],[-72.12,415.52,57.73],[-74.64,415.47,57.86],
   [-78.41,414.19,57.95],[-78.37,411.73,57.95],[-75,409.88,57.86]]
 function stations(line,side,step,visit){
   for(let i=1;i<line.length;i++){
     const [x,z,y]=line[i-1],[u,v,h]=line[i],dx=u-x,dz=v-z,len=Math.hypot(dx,dz)
     const n=Math.ceil(len/step)
     for(let k=i===1?0:1;k<=n;k++){
       const f=k/n
       visit(x+dx*f,z+dz*f,y+(h-y)*f,-side*dz/len,side*dx/len)
     }
   }
 }
 // The 2024 canopy reaches ~6 m above the island and over 10 m on
 // the outer banks. Individual palm positions and lean are estimated.
 const palms=[[-74.1,413.25,6.2,.15,1.4],[-79.54,418.95,4.8,.96,.36],
   [-89.61,425.31,6.1,1.3,-1.1],[-74.1,424.61,5.7,-.27,-1.24],
   [-69.3,422.99,7.6,-1.15,-.66],[-80,425.47,5.18,.28,-1.07],
   [-67,417.48,6.28,-1.34,.12],[-98,416.4,6.52,.34,1.12]]
 function foliage(cards){
   for(const [x,z,h,dx,dz] of palms){
     const y=H(x,z)+h
     cards.push([x+dx,y-.16,z+dz,7.5+.72*C(x),3.92,4+Number(z>420)])
     cards.push([x+dx*.74,y+.19,z+dz*.8,5.4,3.74,4+Number(z<420)])
   }
   for(const [line,side] of [[bank,1],[island,-1]]){
     stations(line,side,1.46,(x,z,y,nx,nz)=>{
       const X=x+nx*.93,Z=z+nz*.93
       if(Math.hypot(X+69.95,Z-414.98)<2.1||!ZooPaths.clear(X,Z,.38,data))return
       const h=1.34+.54*C(x*4+z),w=1.93+.58*S(z*3-x)
       const width=ZooPaths.clear(X,Z,w/2-.28,data)?w:1.24
       cards.push([X,Math.max(y-.23,H(X,Z))+.43*h,Z,width,h,6+(x+z>340?1:0)])
       if(side>0&&z>420||x< -84&&x> -98){
         const u=X+nx*1.2,v=Z+nz*1.2
         if(ZooPaths.clear(u,v,1.34,data))cards.push([u,H(u,v)+1.14,v,3.23,2.85,Math.floor(Math.abs(z))%4])
       }
     })
   }
 }
 function surface(vertices,indices,color){
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
   g.setIndex(indices)
   g.computeVertexNormals()
   add(scene,g,color,0,0,0,1,1,1)
 }
 // Irregular faces and rounded tops on both sides of the planted bank.
 // The contours and contact volumes use the same control line.
 function rockwork(line,side,first){
   const rows=[]
   stations(line,side,.19,(x,z,y,nx,nz)=>{
     const n=rows.length,s=.042*S(5*x+z)+.024*C(13*z+x),lo=H(x,z)-.36
     const h=Math.max(.25,y+s-lo),row=[]
     for(const [u,f] of [[.01,0],[s,.42],[.03-s,.79],[.075,.94],[.18,1],[.43,.95],[.5,.12]]){
       // Break up the cast stone with angled recesses. Keep the most
       // exposed surface within the thickness of the contact strip.
       const seam=Math.abs(S(.55*n+1.94*f+.3*S(n*.76)))
       const jitter=.022*S(n*1.8+5*f)+(f ? .19 : 0)*Math.max(0,1-2.55*seam)
       row.push(x+nx*(u+jitter),lo+h*f,z+nz*(u+jitter))
     }
     rows.push(row)
   })
   const palette=['#887b6e','#8b7e70','#86796c','#908376']
   for(let j=0;j<rows.length-1;j+=6){
     const cut=rows.slice(j,j+7),idx=[]
     for(let k=0;k<cut.length-1;k++)for(let u=0;u<6;u++){
       const i=k*7+u
       idx.push(i,i+7,i+8,i,i+8,i+1)
     }
     for(let k=1;k<6;k++){
       if(j===0)idx.push(0,k,k+1)
       const e=(cut.length-1)*7
       if(j+cut.length===rows.length)idx.push(e,e+k+1,e+k)
     }
     surface(cut.flat(),idx,palette[Math.floor(j/6)%4])
   }
   if(first)for(let i=1;i<line.length;i++){
     const [x,z,y]=line[i-1],[u,v,h]=line[i]
     EarthMotion.wall(trailSolids,x,z,u,v,Math.min(H(x,z),H(u,v))-.6,Math.max(h,y),.073)
   }
 }
 // Folded, arching leaves beside the path. Keep the plate at the water
 // overlook open and the eastern bench free on both sides.
 function plant(x,y,z,size){
   for(let j=0;j<3;j++){
     const pts=[],idx=[]
     for(let k=0;k<4;k++){
       const a=(k*3+j)*2.40+x,l=size*(.55+.38*C(k+j+x)**2),i=pts.length/3
       for(const [t,h,w] of [[0,0,.012],[.42,.76,.075],[.74,.90,.065],[1,.68,.004]]){
         for(const side of [-1,0,1]){
           pts.push(x+l*(t*C(a)-side*w*S(a)),y+l*(h-.041*Math.abs(side)),z+l*(t*S(a)+side*w*C(a)))
         }
       }
       for(let m=i;m<i+9;m+=3)idx.push(m,m+3,m+4,m,m+4,m+1,m+1,m+4,m+5,m+1,m+5,m+2)
     }
     surface(pts,idx,['#456f31','#60843c','#81a33e'][j])
   }
 }
 // A few trailing vines spill down the face at 15:57. Fold leaves
 // around the stem to keep them legible from both walking directions.
 function hanging(x,y,z,nx,nz){
   for(let k=0;k<3;k++){
     const pts=[],idx=[]
     for(let i=-2;i<=2;i++){
       const phase=5.7*x+z+1.56*i,length=.61+.33*S(phase)
       for(let j=0;j<length*19;j++){
         const u=.15*i+.04*C(j*.56+phase),v=-.08+.29*Math.exp(-j*.54)+.021*S(j*.67+i)
         const a=x+u*nz+v*nx,b=z-u*nx+v*nz,h=y+.11-j*.054,n=pts.length/3
         if(k===0){
           pts.push(a,h,b,a+.012*nz,h,b-.012*nx)
           if(j)idx.push(n-2,n-1,n,n-1,n+1,n)
         }else if(j%2===k-1){
           const d=(k===1 ? 1 : -1)*(.106+.04*S(j*4+phase)),drop=.125+.036*C(phase-j)
           pts.push(a,h,b,a+.75*d*nz-.022*nx,h-.01,b-.75*d*nx-.022*nz,
             a+d*nz-.014*nx,h-drop,b-d*nx-.014*nz,a+.12*d*nz-.04*nx,h-.066,b-.12*d*nx-.04*nz)
           idx.push(n,n+1,n+2,n,n+2,n+3)
         }
       }
     }
     surface(pts,idx,['#38542a','#426b33','#6a893c'][k])
   }
 }
 let bendReady=false
 function bend(){
   rockwork(island,-1,!bendReady)
   rockwork(bank,1,!bendReady)
   for(const [line,side] of [[bank,1],[island,-1]]){
     stations(line,side,1.24,(x,z,y,nx,nz)=>{
       if(Math.hypot(x+69.95,z-414.98)<2.08||x> -74&&side<0)return
       plant(x+nx*.29,y-.13,z+nz*.29,.77+.36*S(x*5+z))
       if(y-H(x,z)>.68&&C(2*x+z)>.66)hanging(x,y,z,nx,nz)
     })
   }
   const trunk=new T.CylinderGeometry(.54,1,1,7)
   for(const [x,z,h,dx,dz] of palms){
     const y=H(x,z)
     L(scene,'#71644b',[x,y-.18,z],[x+dx,y+h,z+dz],.14,trunk)
     if(!bendReady)EarthMotion.addPackSolid(trailSolids,x,z,.16,y-.2,y+h)
   }
   for(const [x,z] of [[-78.18,412.55],[-74.17,415.33]]){
     const y=H(x,z)
     B(scene,metal,x,y+.37,z,.078,.82,.078,rod)
     B(scene,metal,x,y+.8,z,.085,.065,.085)
     for(let i=0;i<3;i++)B(scene,'#b7b7a0',x,y+.66+i*.04,z,.079,.019,.079,rod)
     if(!bendReady)EarthMotion.addPackSolid(trailSolids,x,z,.083,y-.1,y+.86)
   }
   bendReady=true
 }
 let overlookReady=false
 function overlook(){
   const wire=overlookReady?null:ZooDecks.fence('#313934',.86)
   const up=([x,y,z],h)=>[x,y+h,z]
   for(let i=1;i<guard.length;i++){
     const [x,z]=guard[i-1],[u,v]=guard[i],len=Math.hypot(u-x,v-z)
     const n=Math.ceil(len/1.82)
     let last
     for(let j=0;j<=n;j++){
       const X=x+(u-x)*j/n,Z=z+(v-z)*j/n,p=[X,H(X,Z),Z]
       if(i===1||j)L(scene,metal,up(p,-.14),up(p,1.065),.073,box)
       if(j){
         L(scene,cap,up(last,1.072),up(p,1.072),.034)
         L(scene,metal,up(last,.07),up(p,.07),.046,box)
         wire?.mesh(up(last,.07),up(p,.07),up(p,1.06),up(last,1.06),len/n,.99)
         if(!overlookReady)EarthMotion.wall(trailSolids,last[0],last[2],X,Z,last[1]-.24,last[1]+1.09,.041)
       }
       last=p
     }
   }
   wire?.finish()
   overlookReady=true
 }
 // The lower panes follow the long east edge of shelter 81, with a
 // short steel rail on the bench end. Tie the tint to the real water
 // polygon and surface height. The original bank and animals stay put.
 let galleryReady=false
 function gallery(){
   const [pool,water]=data.water[2],roof=data.blocks[81][1]-.56
   const [x,z]=pool[17],[u,v]=pool[16],dx=u-x,dz=v-z,len=Math.hypot(dx,dz)
   // Positive offsets extend toward the visitor. The glass is seated
   // 6 cm into the bank at the south edge to leave the right lane open.
   const point=(t,y,s=0)=>[x+dx*t-(s-.06*t)*dz/len,y,z+dz*t+(s-.06*t)*dx/len]
   const foot=56.13,frame='#405553'
   for(let i=0;i<=6;i++){
     const t=i/6
     L(scene,frame,point(t,foot),point(t,roof),(i===0||i===6) ? .096 : .035,box)
     L(scene,frame,point(t,roof),point(t,roof,2.37),.12,box)
     if(i)for(let k=1;k<=3;k++){
       const f=t-k/24
       L(scene,'#879187',point(f,roof+.096),point(f,roof+.096,2.36),.076,box)
     }
   }
   for(const inset of [0,2.32])L(scene,frame,point(0,roof,inset),point(1,roof,inset),.15,box)
   const start=.08,end=.56,rail=(t,y)=>point(t,y,.116-.085*t)
   const top=t=>57.96-.79*t
   for(let i=0;i<=5;i++){
     const t=start+(end-start)*i/5
     L(scene,cap,rail(t,foot),rail(t,top(t)),.028)
   }
   for(const d of [0,.27])L(scene,cap,rail(start,top(start)-d),rail(end,top(end)-d),d ? .012 : .032)
   L(scene,frame,rail(end,top(end)),rail(end,57.84),.027,box)
   L(scene,'#948777',point(0,57.148),point(1,57.148),.107,box)
   if(!galleryReady){
     function contact(a,b,w){
       EarthMotion.wall(trailSolids,a[0],a[2],b[0],b[2],foot,roof,w)
     }
     contact(point(0,0),point(start,0),.018)
     contact(rail(start,0),rail(end,0),.032)
     contact(point(end,0),point(1,0),.018)
     if(!cpu){
       for(const [lo,hi,color,opacity] of [[foot,water,'#1c665c',.49],[water,roof,'#b4dada',.10]]){
         const geom=new T.BufferGeometry()
         geom.setFromPoints([point(0,lo),point(1,lo),point(1,hi),point(0,hi)].map(p=>new V(...p)))
         geom.setIndex([0,1,2,0,2,3])
         scene.add(new T.Mesh(geom,new T.MeshBasicMaterial({color,opacity,transparent:true,depthWrite:false,side:T.DoubleSide})))
       }
       placard(scene,...point(end,57.84,.11),.78,.32,'#126b6d',
         [['Hippopotamus',.31,.28,'#fffeea'],['Hippopotamus amphibius',.68,.19,'#e3edda','italic']],Math.atan2(dx,dz)-pi/2)
     }
     galleryReady=true
   }
 }
 AREA_HOOKS.push([-80,413,overlook],[-81,421,bend],[-106,404,gallery])
 return {paint,foliage}
})()
