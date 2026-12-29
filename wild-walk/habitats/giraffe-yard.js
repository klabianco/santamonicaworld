// Urban Jungle giraffe yard: the back fence. Dated photos (wild-walk/habitats/giraffe.md: S1, S6, S7, S9; 2009-2022)
// show the yard closed at the back by galvanised pipe-framed welded-mesh panels standing on a grey board wall.
// S13 (Dec 2024) shows the current form: one top pipe rail only, posts ~4 m apart, and a warm-grey ribbed wall.
// Built along GIRAFFE_YARD's back edges (life.js), not along the visitor side, which is rail 18 (landmarks.js).
// The western lobe (x < 15) has no photo and is left open. Estimates, not measurements: wall ~0.8 m, top rail ~3.2 m
// (from the wall:mesh ratio of about 1:3 in S13), posts every ~4 m, ribs every ~0.6 m, mesh pitch ~10 cm.
// Yard floors that photos show bare: no understory bush at the foot of the (lidar) trees standing in them.
// The giraffe yard is bare sand and packed dirt in every dated photo, 2007-2022 (S1, S6-S10).
// Lidar "trees" (map.json) that the sharp satellite view (S16) shows aren't there, in the yard's western lobe: three
// 13-15 m trees where it shows open sand with no canopy (they were likely cut after the lidar flight; its date and
// S16's are unknown), and five 3.6-6.4 m points that are the flat roofs of the low buildings along its south side.
// Those buildings aren't modelled: no photo shows them. They stay in data.trees, so the shared builders draw the global
// R() the same number of times and every other destination keeps its look; clearOfTrees (areas.js) skips their trunks
// and solids, visuals.js drops their canopy patches and ground shadows, and life.js their collision trunks.
const GONE_TREES=[[-19,108],[-13,107],[-4,106],[-13,115],[-7,116],[-3,116],[-16,118],[-5,118],
 // On the African Marsh lawn, open in aerial photos.
 [-247,432],[-242,442]]
function goneTree([x,z]){return GONE_TREES.some(([a,b])=>a===x&&b===z)}
function bareYardFloor(x,z){return x>14&&inside(x,z,GIRAFFE_YARD)}
// Tile builds batch all ordinary parts into one disposable mesh. Only the
// custom wire, sail and sand surfaces persist across visits.
function giraffeBackFence(){
 const P=GIRAFFE_YARD,start=P.findIndex(([x,z])=>x===14.8&&z===103.1),end=P.findIndex(([x,z])=>x===80.6&&z===57)
 if(start<0||end<start)return
 const pipe='#a9aeab',board='#a8a097',rib='#958d84',wall=.8,top=3.2,ps=[],uv=[],idx=[]
 let span=0
 for(let i=start;i<end;i++){
   const [x,z]=P[i],[u,v]=P[i+1],n=Math.max(1,Math.round(Math.hypot(u-x,v-z)/4))
   for(let k=0;k<n;k++){
     const X=x+(u-x)*k/n,Z=z+(v-z)*k/n,U=x+(u-x)*(k+1)/n,W=z+(v-z)*(k+1)/n,Y=H(X,Z),D=H(U,W),len=Math.hypot(U-X,W-Z)
     const mx=(X+U)/2,mz=(Z+W)/2,my=(Y+D)/2,a=Math.atan2(U-X,W-Z)
     Q(scene,board,mx,my+wall/2-.15,mz,.12,wall+.3,len).rotation.y=a
     L(scene,pipe,[X,Y,Z],[X,Y+top+.05,Z],.04)
     L(scene,pipe,[X,Y+top,Z],[U,D+top,W],.03)
     for(let r=.3;r<len;r+=.6){const f=r/len,rx=X+(U-X)*f,rz=Z+(W-Z)*f,ry=Y+(D-Y)*f;Q(scene,rib,rx,ry+wall/2-.15,rz,.14,wall+.3,.05).rotation.y=a}
     const a0=ps.length/3
     ps.push(X,Y+wall,Z,U,D+wall,W,U,D+top,W,X,Y+top,Z)
     uv.push(span*10,0,(span+len)*10,0,(span+len)*10,(top-wall)*10,span*10,(top-wall)*10)
     idx.push(a0,a0+1,a0+2,a0,a0+2,a0+3)
     span+=len
   }
 }
 { const [x,z]=P[end];L(scene,pipe,[x,H(x,z),z],[x,H(x,z)+top+.05,z],.04) }
 if(cpu||giraffeBackFence.built)return
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(ps,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(idx)
 const mat=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,
   vertexShader:'varying vec2 meshUV;void main(){meshUV=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
   fragmentShader:`varying vec2 meshUV;
    void main(){
      vec2 width=max(fwidth(meshUV),vec2(.0001));
      vec2 wire=1.-smoothstep(vec2(.0),width*.83,abs(fract(meshUV-.5)-.5));
      float coverage=max(wire.x,wire.y)*clamp(.04/max(width.x,width.y),.0,.8);
      gl_FragColor=vec4(.62,.64,.62,coverage);
    }`})
 scene.add(new T.Mesh(geo,mat))
 giraffeBackFence.built=true
}
AREA_HOOKS.push([50,85,giraffeBackFence])
// Positions read off the sharp satellite view (S16) are shifted by (-1.5,+3) m into the world's OSM frame: that offset
// lines S16's barn roof up with the OSM barn outline (block 14), so the fixtures keep their measured distances to it.
// The yard's water basin (S11, Dec 2024: a round shallow concrete basin with a pale rim, a rock and a short standpipe
// in it). Placed at the pale curved rim in the sharp satellite view (S16) at about (48.6,81.3), a few metres in
// front of the barn's north-east corner (S16 coordinates; built at (47.1,84.3) after the S16-to-OSM offset below), as in S17 (2014) and S18 (2019). It was first put at (64,78) from a blurry
// aerial square, which S16 shows is the faux-rock structure. Estimates: diameter ~4 m, rim height ~0.25 m, the rock
// and pipe sizes; the position is good to ~1-2 m (imagery georeferencing).
// Colours: the water is shallow and brownish, with the sandy floor showing (S11 overcast #79644f, S18 sunny #9c7f50),
// and the rim is warm pale tan (S11 #a3907b, S18 #d1ad83).
function giraffeWaterBasin(){
 const x=47.1,z=84.3,y=H(x,z)
 if(!inside(x,z,GIRAFFE_YARD))return
 B(scene,'#c9b89c',x,y+.05,z,2.05,.3,2.05,new T.CylinderGeometry(1,1.06,1,28))
 B(scene,'#7d6a52',x,y+.21,z,1.78,.02,1.78,new T.CylinderGeometry(1,1,1,28))
 B(scene,'#b9ae9a',x-.35,y+.3,z+.15,.5,.32,.42,round)
 B(scene,'#cbc6ba',x+.35,y+.35,z-.2,.16,.35,.16,new T.CylinderGeometry(1,1,1,12))
 yardObstacle(x,z,2.1)
 if(typeof GIRAFFE_WATER!=='undefined')GIRAFFE_WATER[0]={x,z,y:y+.22,r:1.78}
}
AREA_HOOKS.push([47.1,84.3,giraffeWaterBasin])
// The yard's second feeder pole (S6 2022, S7 2018, S11 2024 all show two thatch-capped poles). In S11 and S18 it
// stands left of the basin, beyond it, near the faux-rock structure's west end. Placed on the ~2 m round cap in S16
// at about (55.2,76.5). Its basket joins GIRAFFE_FEEDERS, so the adults browse at either pole. Estimates: that the
// disc is this pole's cap (S16 also shows discs at ~(73,67-77), not seen in any photo).
AREA_HOOKS.push([53.7,79.5,()=>{const x=53.7,z=79.5;if(insideBy(x,z,GIRAFFE_YARD,3)){feederPole(x,z,H(x,z));giraffeFeeder(x,z,H(x,z))}}])
// The red-brown shade sail over the giraffe barn's yard side (S12, Dec 2024): a fabric sail tensioned from the barn's
// eave out over the yard, sagging between its corners, its outer edge above an adult giraffe's head. The barn is OSM
// building block 14 (data.blocks[14], roof at 94.83 m); its yard-facing wall runs (31.18,87.36)-(46.63,96.63).
// Estimates: which stretch of that wall it covers (the middle 13.2 m), its reach (~4.6 m), heights, sag, and the two
// outer steel posts (S12 crops the outer corners).
function giraffeShadeSail(){
 const [ax,az]=[31.18,87.36],[bx,bz]=[46.63,96.63],len=Math.hypot(bx-ax,bz-az)
 const dx=(bx-ax)/len,dz=(bz-az)/len,nx=dz,nz=-dx,mx=(ax+bx)/2,mz=(az+bz)/2
 const top=Math.min(94.83,H(mx,mz)+6)-.55
 for(const s of [-6.6,6.6]){const x=mx+dx*s+nx*4.75,z=mz+dz*s+nz*4.75;L(scene,'#3b3e3d',[x,H(x,z)-.2,z],[x,top-.3,z],.07);yardObstacle(x,z,.3)}
 if(giraffeShadeSail.built)return
 const ps=[],idx=[],N=8,M=4
 for(let i=0;i<=N;i++)for(let j=0;j<=M;j++){
   const u=i/N,v=j/M,s=-6.6+13.2*u,o=.15+4.6*v
   const sag=.42*Math.sin(Math.PI*u)*(.35+.65*v)+.25*Math.sin(Math.PI*v)
   ps.push(mx+dx*s+nx*o,top-.35*v-sag,mz+dz*s+nz*o)
 }
 for(let i=0;i<N;i++)for(let j=0;j<M;j++){const a=i*(M+1)+j;idx.push(a,a+M+1,a+1,a+1,a+M+1,a+M+2)}
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(ps,3));geo.setIndex(idx);geo.computeVertexNormals()
 const sail=new T.Mesh(geo,new T.MeshLambertMaterial({color:'#8d4c3e',side:T.DoubleSide}))
 sail.castShadow=!cpu;scene.add(sail)
 giraffeShadeSail.built=true
}
AREA_HOOKS.push([39,93,giraffeShadeSail])
// The barn's yard-facing wall (S12, S13, Dec 2024): pinkish-tan concrete block, faint horizontal coursing, vertical
// steel channels every few metres, and a dark timber eave with rafter tails above a steel band. The barn itself is
// OSM block 14 (plain render in the shared building code); this faces only its yard wall. Colour sampled from S12's
// shaded wall and lifted for sunlight. Estimates: channel spacing (~3 m), eave depth and band heights.
function giraffeBarnWall(){
 const [ax,az]=[31.18,87.36],[bx,bz]=[46.63,96.63],len=Math.hypot(bx-ax,bz-az)
 const dx=(bx-ax)/len,dz=(bz-az)/len,nx=dz,nz=-dx,roof=94.83
 const at=(s,o,y)=>[ax+dx*s+nx*o,y,az+dz*s+nz*o]
 const n=Math.round(len/3)
 for(let k=0;k<n;k++){
   const s0=k*len/n,s1=(k+1)*len/n,sm=(s0+s1)/2,[x,,z]=at(sm,.05,0),g=Math.min(H(...at(s0,0,0).filter((_,i)=>i!==1)),H(...at(s1,0,0).filter((_,i)=>i!==1)))-.3
   const p=Q(scene,'#c9a48d',x,(g+roof-.5)/2,z,s1-s0+.02,roof-.5-g,.06);p.rotation.y=Math.atan2(-dz,dx)
   for(let c=1;c<9;c++){const y=g+.3+c*.6;if(y<roof-.9){const l=Q(scene,'#b8937d',x+nx*.035,y,z+nz*.035,s1-s0,.02,.01);l.rotation.y=p.rotation.y}}
 }
 for(let k=0;k<=n;k++){const [x,,z]=at(k*len/n,.09,0);L(scene,'#5d5c58',[x,H(x,z)-.2,z],[x,roof-.55,z],.075)}
 const [ex,,ez]=at(len/2,.12,0)
 const band=Q(scene,'#55524d',ex,roof-.62,ez,len,.22,.1);band.rotation.y=Math.atan2(-dz,dx)
 const eave=Q(scene,'#5b4636',ex+nx*.35,roof-.32,ez+nz*.35,len,.12,.75);eave.rotation.y=band.rotation.y
 for(let s=.4;s<len;s+=.9){const [x,,z]=at(s,.55,0);const r=Q(scene,'#4e3b2d',x,roof-.44,z,.09,.14,.8);r.rotation.y=band.rotation.y}
}
AREA_HOOKS.push([39,92,giraffeBarnWall])
// The faux-rock tree stump by the raised hay trough (S11, S12, Dec 2024): a broad grey sculpted "stump" about as tall
// as an adult giraffe's chest (~2.1 m), with a jagged broken top and deep vertical bark grooves. It stands just in
// front of the trough as seen from the visitor side, near the viewing spot (it fills the right edge of S11 and S12;
// right foreground in S18). Estimates: its size and exact spot (~2 m north-west of the trough), and its outline.
// Colour: dark grey-brown, sampled from its sunlit side in S12 (#645e58); S11 and S18 show it darker still in shade.
function giraffeFauxStump(){
 const x=41.9,z=85.4,y=H(x,z)
 if(!inside(x,z,GIRAFFE_YARD))return
 const geo=new T.CylinderGeometry(.95,1.12,2.2,20,5),p=geo.attributes.position
 for(let i=0;i<p.count;i++){
   const a=Math.atan2(p.getZ(i),p.getX(i)),h=p.getY(i)
   const k=1+.09*Math.sin(a*7+h*.8)+.06*Math.sin(a*13+1.7)+.04*Math.sin(a*23+h*3)
   p.setX(i,p.getX(i)*k);p.setZ(i,p.getZ(i)*k)
   if(h>1.05)p.setY(i,h+.22*Math.sin(a*3+.6)+.12*Math.sin(a*5))
 }
 geo.computeVertexNormals()
 B(scene,'#665e56',x,y+1.02,z,1,1,1,geo).rotation.y=.7
 yardObstacle(x,z,1.25)
}
AREA_HOOKS.push([50,91,giraffeFauxStump])
// A sand mound in front of the back fence (S13, Dec 2024; also S6, 2022): a low rounded heap of yard sand, about
// knee-high on an adult giraffe (~0.6 m) and ~6 m across, with the fence and eucalyptus behind it. In S13 two pale
// trunks stand just behind the fence above it, the left one guarded; the lidar pair behind the fence at (70,91) and
// (73,89) fits, so it's placed ~3.7 m inside the fence in front of them, east of the rock structure. Estimates: that
// pairing, its size and shape. S16 shows only canopy shadow there. Giraffes walk over it (YARD_MOUNDS).
function giraffeSandMound(){
 // The mesh and height sampler persist independently of the tile.
 if(giraffeSandMound.built)return
 const x=68.5,z=85.5,R=3.1,h=.62
 if(!insideBy(x,z,GIRAFFE_YARD,R))return
 const rim=a=>1+.12*Math.sin(a*3+.4)+.06*Math.sin(a*5)
 const ring=new T.BufferGeometry(),ps=[],idx=[],N=28,M=6
 for(let j=0;j<=M;j++)for(let i=0;i<N;i++){
   const r=j/M,a=i/N*Math.PI*2,X=x+Math.cos(a)*R*r*rim(a)*1.15,Z=z+Math.sin(a)*R*r*rim(a)*.9
   ps.push(X,H(X,Z)+h*Math.pow(Math.cos(r*Math.PI/2),1.6)-.04,Z)
 }
 for(let j=0;j<M;j++)for(let i=0;i<N;i++){const a=j*N+i,b=j*N+(i+1)%N,c=a+N,d=b+N;idx.push(a,b,c,b,d,c)}
 ring.setAttribute('position',new T.Float32BufferAttribute(ps,3));ring.setIndex(idx);ring.computeVertexNormals()
 const m=new T.Mesh(ring,new T.MeshLambertMaterial({color:'#bb9a70'}));m.receiveShadow=true;scene.add(m)
 // Giraffes walk over the mound, not around it (S13, Dec 2024: an adult striding across its top): its height, the same
 // profile as the mesh, is added to their ground.
 giraffeSandMound.built=true
 YARD_MOUNDS.push((X,Z)=>{const u=(X-x)/1.15,v=(Z-z)/.9,r=Math.hypot(u,v)/R/rim(Math.atan2(v,u));return r<1?Math.max(0,h*Math.pow(Math.cos(r*Math.PI/2),1.6)-.04):0})
}
AREA_HOOKS.push([68.5,85.5,giraffeSandMound])
// Browse: dry, stripped branches (S11, S12, S13, Dec 2024). Leafless grey-brown branches lie scattered on the yard
// floor where keepers' browse has been eaten, and a bundle of bare branches stands up beside the raised trough.
// Estimates: how many (8 on the floor), their spots (seeded, spread over the eastern yard the photos show) and
// sizes. Seeded locally so the world's shared random stream is untouched.
function giraffeBrowse(){
 let seed=9241;const rnd=()=>(seed=seed*16807%2147483647)/2147483647
 const wood='#86735f',twig='#9a8670'
 const branch=(x,z,y,a,len,lift)=>{
   const ex=x+Math.cos(a)*len,ez=z+Math.sin(a)*len,ey=y+lift
   L(scene,wood,[x,y,z],[ex,ey,ez],.035)
   for(let k=0;k<4;k++){
     const f=.25+k*.18,bx=x+(ex-x)*f,bz=z+(ez-z)*f,by=y+(ey-y)*f,b=a+(k%2?.7:-.7)+(rnd()-.5)*.4,l=len*(.25+rnd()*.2)
     L(scene,twig,[bx,by,bz],[bx+Math.cos(b)*l,by+.08+rnd()*.15,bz+Math.sin(b)*l],.016)
   }
 }
 for(let i=0,n=0;i<40&&n<8;i++){
   const x=34+rnd()*48,z=66+rnd()*34
   if(!insideBy(x,z,GIRAFFE_YARD,2)||YARD_SOLIDS.some(([sx,sz,r])=>Math.hypot(sx-x,sz-z)<r+1.5))continue
   branch(x,z,H(x,z)+.04,rnd()*6.28,1.2+rnd()*1.3,.06+rnd()*.12);n++
 }
 const tx=43.2,tz=84,ty=H(tx,tz)
 for(let k=0;k<5;k++){
   const a=k*1.3,lean=.18+rnd()*.15,h=1.5+rnd()*.7
   const top=[tx+Math.cos(a)*lean*h,ty+h,tz+Math.sin(a)*lean*h]
   L(scene,wood,[tx,ty-.1,tz],top,.025)
   for(let j=0;j<3;j++){const f=.45+j*.18,p=[tx+(top[0]-tx)*f,ty+(top[1]-ty)*f,tz+(top[2]-tz)*f],b=a+(j%2?1:-1)*.9;L(scene,twig,p,[p[0]+Math.cos(b)*.35,p[1]+.25,p[2]+Math.sin(b)*.35],.012)}
 }
}
AREA_HOOKS.push([58,84,giraffeBrowse])
// The tall trees standing in the yard are eucalyptus: smooth pale grey-pink trunks, bare to a high crown (S13, S11,
// S14; overcast trunk pixels ~(183,169,160) lit, ~(120-140) shaded). The shared tree builder (grove, walk.js) gives
// every tree the same brown trunk, so this sleeves the yard's tall lidar trees (> 20 m) in eucalyptus bark, matching
// grove's trunk size. Estimates: which trees are eucalyptus (the tall ones; a few palms and others are left as they
// are), the colour.
// The tall eucalyptus just outside the back fence are pale too, and S13 shows one wearing a guard: a pale tan sleeve
// in two stacked sections from just above the fence top to ~5.7 m (scaled from the 3.2 m fence top in the same frame;
// sleeve ~0.7 m across), where giraffes reach over to strip bark. Trees within 3 m outside the back fence get bark
// and the guard. Estimates: which trees are guarded (one is seen; the rest follow the same reach rule), the sizes.
// Inside the yard, no guard is seen in the photos, so none is modelled there.
// One hook per 40 m world tile, each sleeving only its own tile's trees so a sleeve loads and unloads with its trunk.
function giraffeEucalyptus(hx,hz){
 const k=(x,z)=>Math.floor((x+480)/40)+','+Math.floor((z+300)/40)
 for(const [x,z,h] of data.trees){
   if(h<=20||k(x,z)!==k(hx,hz))continue
   const inYard=bareYardFloor(x,z),reach=!inYard&&x>14&&giraffeFenceDist(x,z)<3
   if(!inYard&&!reach)continue
   const y=H(x,z),w=Math.min(.39,h*.018)*1.06,top=h*.78
   add(scene,new T.CylinderGeometry(w*.45,w,top+.42,7,1,true),'#c4b6aa',x,y+top*.5-.21,z,1,1,1)
   if(reach)for(const [a,b,c] of [[2.8,4.15,'#bba789'],[4.22,5.7,'#bba789']]){
     const r=w*(1-.55*(a+b)/2/(top+.42))+.1
     add(scene,new T.CylinderGeometry(r,r,b-a,9,1,true),c,x,y+(a+b)/2,z,1,1,1)
   }
 }
}
function giraffeFenceDist(x,z){
 const P=GIRAFFE_YARD,i0=P.findIndex(([a,b])=>a===14.8&&b===103.1),i1=P.findIndex(([a,b])=>a===80.6&&b===57)
 let m=1e9
 for(let i=i0;i<i1;i++){
   const [a,b]=P[i],[c,e]=P[i+1],dx=c-a,dz=e-b,t=Math.max(0,Math.min(1,((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz)))
   m=Math.min(m,Math.hypot(a+t*dx-x,b+t*dz-z))
 }
 return m
}
for(const [x,z] of [[86,72],[60,90],[25,97],[19,105],[56,100]])AREA_HOOKS.push([x,z,()=>giraffeEucalyptus(x,z)])
// Faux-rock structure in the yard (S11, Dec 2024; S18, 2019; S19, 2016): a curving wall of big sculpted tan slabs in
// two courses, ~2.8 m tall, around a small shelter whose grey hip roof peeks over it. Two grey metal trays are fixed
// high on its west face. It stands inside the yard east of the basin, in front of the back fence. S16 shows its
// rocky footprint at ~(58.5-65.5,76-86) in the OSM frame. Built as an ellipse (3.5 x 5 m radii) open to the east.
// Estimates: the plan (the east side isn't seen in any photo), height, slab sizes, roof size, trays (~2.4 m). Colour
// from S11 pixels ~(164,137,118) lit and ~(118,92,77) shaded.
// Colours (S11, Dec 2024, overcast): the slabs are grey-beige, a little darker and greyer than the yard sand
// (slab #8b7667 vs sand #9c7f68). The hip roof is brown shingle or thatch in S18, not grey.
function giraffeRockWall(){
 const cx=62,cz=81,rx=3.5,rz=5
 if(!inside(cx-rx-2,cz,GIRAFFE_YARD))return
 let seed=5113;const rnd=()=>(seed=seed*16807%2147483647)/2147483647
 // Each slab is a box with rounded edges and a lumpy face, so the courses read as sculpted rock, not panels.
 const slab=(l,h,d)=>{
   const g=new T.BoxGeometry(l,h,d,8,6,2),p=g.attributes.position
   for(let i=0;i<p.count;i++){
     const x=p.getX(i),y=p.getY(i),z=p.getZ(i),ax=Math.abs(2*x/l),ay=Math.abs(2*y/h),az=Math.abs(2*z/d)
     const n=.07*Math.sin(x*2.3+y*1.7+seed%7)+.05*Math.sin(x*5.1-y*3.7)+.04*Math.sin(y*7.3+x*.9)
     p.setX(i,x*(1-.04*Math.pow(ay,8)-.03*Math.pow(az,8)))
     p.setY(i,y*(1-.03*Math.pow(ax,8)-.03*Math.pow(az,8)))
     p.setZ(i,z*(1-.1*Math.pow(ax,8)-.08*Math.pow(ay,8))+(z>0?n:0))
   }
   g.computeVertexNormals();return g}
 // The wall's plan: an ellipse around (cx,cz), open on the east (back-fence) side, from 50 to 310 degrees.
 const pt=a=>[cx+Math.cos(a)*rx,cz+Math.sin(a)*rz],a0=50*Math.PI/180,a1=310*Math.PI/180,arc=[[a0,0]]
 for(let k=1;k<=260;k++){const a=a0+(a1-a0)*k/260,[x,z]=pt(a),[px,pz]=pt(arc.at(-1)[0]);arc.push([a,arc.at(-1)[1]+Math.hypot(x-px,z-pz)])}
 const at=s=>{const k=arc.findIndex(q=>q[1]>=s),a=arc[Math.max(0,k)][0],[x,z]=pt(a),tx=-Math.sin(a)*rx,tz=Math.cos(a)*rz,l=Math.hypot(tx,tz);return [x,z,tz/l,-tx/l]}
 const total=arc.at(-1)[1]
 const course=(seg,y0,hh,dd,start)=>{
   for(let s=start;s<total-.3;s+=seg){
     const l=Math.min(seg,total-s),[x,z,nx,nz]=at(s+l/2),h=hh+(rnd()-.5)*.3,d=dd+(rnd()-.5)*.2
     const m=B(scene,'#b2a08a',x+nx*(rnd()-.5)*.2,H(x,z)+y0+h/2,z+nz*(rnd()-.5)*.2,1,1,1,slab(l-.04,h,d))
     m.rotation.y=Math.atan2(nx,nz)+(rnd()-.5)*.14;m.rotation.z=(rnd()-.5)*.05
   }}
 course(2,-.1,1.15,1.4,0)
 course(2.1,1.0,1.75,1.2,.9)
 // The roof of the shelter inside: a low grey hip roof whose peak shows ~0.6 m above the wall (S19, S18).
 const gy=Math.max(...arc.filter((q,k)=>k%20===0).map(([a])=>H(...pt(a))))
 B(scene,'#86775f',cx+.6,gy+2.5+.65,cz,2.6*1.41,1.3,3.8*1.41,new T.CylinderGeometry(0,1,1,4,1).rotateY(Math.PI/4))
 for(const s of [total*.42,total*.58]){
   const [x,z,nx,nz]=at(s)
   B(scene,'#8d8f8c',x+nx*.85,H(x,z)+2.35,z+nz*.85,.75,.12,.42,box).rotation.y=Math.atan2(nx,nz)
 }
 for(let s=.5;s<total;s+=1.6){const [x,z]=at(s);yardObstacle(x,z,1.05)}
 yardObstacle(cx,cz,Math.min(rx,rz))
}
AREA_HOOKS.push([62,81,giraffeRockWall])
// A Canary Island date palm just behind the back fence (S11, Dec 2024: a stout palm with a big round crown, its
// fronds drooping to about the fence top; also S6 2022, S18 2019, S12). The lidar misses it under the eucalyptus
// canopy, and the shared tree builder's palm sprite is too small for it, so it is modelled here. Solving S11's camera
// against the yard fixtures puts it at about (38,79.5), heading ~30 deg. The palm's bearing (~28.5 deg) crosses the
// back fence at about (62.7,92.9); with S11's crown sitting just over the fence, it is placed ~3 m behind the fence
// there. Estimates: the spot (±4 m), total height ~11 m (S11: ~10 m at the fence's distance, a little more behind
// it), crown ~8 m across, trunk ~0.9 m thick.
function giraffePalm(){
 const x=64.2,z=94.6,y=H(x,z),top=6.6,rnd=(s=>()=>(s=s*16807%2147483647)/2147483647)(91)
 const trunk=new T.CylinderGeometry(.48,.55,top,10,4),p=trunk.attributes.position
 for(let i=0;i<p.count;i++){const k=1+.06*Math.sin(p.getY(i)*9)
   p.setX(i,p.getX(i)*k);p.setZ(i,p.getZ(i)*k)}
 trunk.computeVertexNormals()
 B(scene,'#7d6b55',x,y+top/2,z,1,1,1,trunk)
 B(scene,'#44602e',x,y+top+.4,z,2.1,1.5,2.1,round)
 for(let i=0;i<44;i++){
   const a=i*2.4+rnd()*.3,up=i<10?.6:i<24?.12:-.42-rnd()*.25,len=4.4+rnd()*1.1
   const r=Math.cos(up)*len/2
   B(scene,i%3?'#4e6a34':'#5c7a3a',x+Math.sin(a)*r,y+top+.4+Math.sin(up)*len/2,z+Math.cos(a)*r,.6,.08,len/2,round).rotation.set(-up,a,0,'YXZ')}
}
AREA_HOOKS.push([64.2,94.6,giraffePalm])
