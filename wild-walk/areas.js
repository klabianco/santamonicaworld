// Areas rebuilt one at a time from photos and OpenStreetMap (see tools/zoo/notes.md).

// Koala Center, Conrad Prebys Australian Outback (opened May 2013): a Queenslander-style house (KPBS, the Zoo)
// with a deep veranda along its two west faces, where OpenStreetMap's footway runs through the building, and koala
// yards outside the veranda rail with forked perches at visitor eye level. Guesses: the roof shape and colors, the
// weatherboard and trim colors, where the yards are, the perch spots, glass on the rail, the number of koalas.
function koalaCenter([p,ridge]){
 const N=p[0],E=p[3],S=p[5],Wc=p[7],cx=(N[0]+E[0]+S[0]+Wc[0])/4,cz=(N[1]+E[1]+S[1]+Wc[1])/4
 const corners=[N,E,S,Wc],low=Math.min(...corners.map(c=>H(...c)),H(cx,cz)),eave=ridge-2.9
 const roof='#7f8f86',roofDark='#5f6d66',board='#efe7cf',trimG='#2f5a3e',post='#f6f3ea',lattice='#e9e2cc'
 const at=(c,f)=>[cx+(c[0]-cx)*f,cz+(c[1]-cz)*f]
 // the roof: a hip (pyramid) of corrugated iron with a short flat-topped lantern, ridges and a gutter line
 const r=Math.max(...corners.map(c=>Math.hypot(c[0]-cx,c[1]-cz)))*1.04,g=group(scene,cx,0,cz,Math.atan2(N[0]-cx,N[1]-cz))
 add(g,new T.ConeGeometry(r,ridge-eave,4,1,false),roof,0,(ridge+eave)/2,0,1,1,1)
 add(g,new T.CylinderGeometry(r*.06,r*.06,.9,4),roofDark,0,ridge+.2,0,1,1,1)
 for(let k=0;k<4;k++){const a=k*Math.PI/2;L(g,roofDark,[Math.sin(a)*r,eave,Math.cos(a)*r],[0,ridge,0],.13)}
 for(let k=0;k<4;k++){const a=k*Math.PI/2,b=a+Math.PI/2;L(g,trimG,[Math.sin(a)*r,eave-.08,Math.cos(a)*r],[Math.sin(b)*r,eave-.08,Math.cos(b)*r],.16)}
 // the house: weatherboard walls with dark green trim and tall sash windows, set back behind the veranda
 const inner=corners.map(c=>at(c,.6))
 for(let k=0;k<4;k++){
   const [x,z]=inner[k],[u,v]=inner[(k+1)%4],len=Math.hypot(u-x,v-z),ang=Math.atan2(u-x,v-z)-Math.PI/2,mx=(x+u)/2,mz=(z+v)/2
   const w=group(scene,mx,0,mz,ang)
   for(let y=low-.5;y<eave-.2;y+=.32)Q(w,y%0.64<.32?board:'#e5dcc1',0,y+.16,0,len,.3,.25)
   Q(w,trimG,0,eave-.35,0,len+.3,.3,.32)
   for(let s=-1;s<=1;s+=.5){const wx=s*len*.36;Q(w,trimG,wx,low+2.6,.14,1.3,2.3,.08);Q(w,'#2e3d3a',wx,low+2.6,.18,1.04,2.02,.04);Q(w,trimG,wx,low+2.6,.2,1.04,.07,.05)}
   EarthMotion.wall(trailSolids,x,z,u,v,low-1,eave)
 }
 // the veranda: white posts with brackets, a lattice valance and a rail with glass on the two west faces
 for(const [A,Z] of [[N,Wc],[Wc,S]]){
   const len=Math.hypot(Z[0]-A[0],Z[1]-A[1]),n=Math.ceil(len/2.9)
   for(let k=0;k<=n;k++){
     const f=k/n,x=A[0]+(Z[0]-A[0])*f,z=A[1]+(Z[1]-A[1])*f,y=H(x,z)
     L(scene,post,[x,y,z],[x,eave,z],.17);EarthMotion.addPackSolid(trailSolids,x,z,.14,y-.5,eave)
     if(k<n){
       const u=A[0]+(Z[0]-A[0])*(k+1)/n,v=A[1]+(Z[1]-A[1])*(k+1)/n,y2=H(u,v),open=(k===0&&A===N)||(k===n-1&&Z===S)
       L(scene,lattice,[x,eave-.45,z],[u,eave-.45,v],.06);L(scene,lattice,[x,eave-.2,z],[u,eave-.2,v],.06)
       for(let j=1;j<8;j++){const t=j/8,px=x+(u-x)*t,pz=z+(v-z)*t;L(scene,lattice,[px,eave-.45,pz],[px,eave-.2,pz],.03)}
       if(!open){
         L(scene,post,[x,y+1.05,z],[u,y2+1.05,v],.09);L(scene,post,[x,y+.15,z],[u,y2+.15,v],.07)
         const gx=(x+u)/2,gz=(z+v)/2,gl=Q(scene,'#bcd9d4',gx,(y+y2)/2+.6,gz,.03,.85,Math.hypot(u-x,v-z)-.2);gl.rotation.y=Math.atan2(u-x,v-z)
         EarthMotion.wall(trailSolids,x,z,u,v,Math.min(y,y2)-.5,Math.max(y,y2)+1.1)
       }
     }
   }
 }
 // the koala yards outside the veranda: pale-barked forked perch trees and a few koalas up in the forks
 const out=(A,Z,f,d)=>{const x=A[0]+(Z[0]-A[0])*f,z=A[1]+(Z[1]-A[1])*f,l=Math.hypot(Z[0]-A[0],Z[1]-A[1]),nx=(Z[1]-A[1])/l,nz=-(Z[0]-A[0])/l,s=(cx-x)*nx+(cz-z)*nz>0?-1:1;return [x+nx*d*s,z+nz*d*s]}
 // Lower forks line up with veranda bays. The visitor should see across
 // the rail at the koala, with the paired trunks behind the animal.
 const perches=[[N,Wc,3.5/9,2.3,1],[N,Wc,4.5/9,2.65,1],[N,Wc,.8,4.8,0],[Wc,S,.28,2.6,1],[Wc,S,.61,3.6,1],[Wc,S,.8,5.5,0]]
 const koalaTrees=[]
 perches.forEach(([A,Z,f,d,k],i)=>{
   const [x,z]=out(A,Z,f,d),[vx,vz]=out(A,Z,f,0),y=H(x,z),yaw=Math.atan2(vx-x,vz-z),t=group(scene,x,y,z,yaw)
   const h=H(vx,vz)-y+1.54,tilt=i%2?-.49:.46
   L(t,'#d8d3c6',[0,-.1,0],[0,h+.12,0],.16)
   L(t,'#cfc9ba',[0,h-.2,0],[.91,h+2.85,.15],.111)
   L(t,'#cfc9ba',[0,h-.14,0],[-.74,h+2.73,-.4],.102)
   L(t,'#bdb09d',[0,h-.196,0],[.05,h-.121,.52],.078)
   L(t,'#cfc9ba',[.26,h+.68,.045],[1.4,h+1.69,-.5],.082)
   L(t,'#bdb09d',[.27,h+.591,0],[.39,h+.644,.475],.072)
   // Todd Martin walk, 42:45–43:37. Cut poles under a circular
   // shade with metal tubes of eucalyptus. Sizes and layout estimated.
   const shade='#3a403e',top=h+2.96
   L(t,shade,[0,h-.08,-.11],[0,top,-.11],.095)
   L(t,shade,[0,top,-.11],[0,top+.07,-.11],1.19,new T.CylinderGeometry(1,1,1,24))
   for(let j=0;j<4;j++){
     const a=j*pi/2+.36
     L(t,shade,[0,top-.48,-.11],[.89*Math.sin(a),top,.89*Math.cos(a)-.11],.024)
   }
   for(const [bx,by] of [[-.43,h+.55],[.704,h+1.32]]){
     L(t,'#414844',[bx,by-.49,.15],[bx,by,.15],.072)
     L(t,'#737975',[bx,by-.08,.15],[bx,by-.06,.15],.084)
     L(t,shade,[bx,by-.3,.15],[0,by-.3,-.11],.023)
     for(let j=0;j<5;j++){
       const dx=.26*Math.sin(2.4*j),dz=.22*Math.cos(2.4*j),dy=.32+.12*(j%3)
       L(t,'#87684e',[bx,by-.04,.15],[bx+dx,by+dy,.15+dz],.008)
       for(let m=0;m<5;m++){
         const f=.45+.13*m
         B(t,['#5a7854','#779368','#8a9f70'][m%3],bx+dx*f+.04*Math.sin(m*3),by+dy*f-.06,.15+dz*f,.022,.113,.012).rotation.z=.67*Math.sin(m*2.5+j)
       }
     }
   }
   EarthMotion.addPackSolid(trailSolids,x,z,.25,y-.5,y+h+.8)
   t.updateMatrixWorld(true)
   const w=t.localToWorld(new V(.02,h+.02,.252)),up=t.localToWorld(new V(.331,h+.778,.26))
   // Retain the actual sloping trunk, in world metres, for the climbing grip.
   const stem=new T.Line3(t.localToWorld(new V(0,h-.2,0)),t.localToWorld(new V(.91,h+2.85,.15)))
   const tree={x,z,stem,fork:w.toArray(),up:up.toArray(),yaw:yaw+tilt,busy:!!k};koalaTrees.push(tree)
   if(k)actor(()=>koalaActor(w.x,w.y,w.z,tree.yaw,i===0,i===1),g=>koalaLife(g,tree,koalaTrees))
   if(i%3===2){const [hx,hz]=out(A,Z,f+.08,3.2),h=group(scene,hx,H(hx,hz),hz);L(h,'#6d5a44',[0,0,0],[0,1.6,0],.12);for(let j=0;j<5;j++)B(h,j%2?'#7c9a75':'#5f7f5c',Math.sin(j*1.3)*.3,1.6+j*.12,Math.cos(j*1.3)*.3,.4,.35,.4)}
 })
}
function koala(p,x,y,z,i){
 const fur='#8d8a86',pale='#e9e4dc',nose='#1e1b1a',k=group(p,x,y,z,i*.9)
 B(k,fur,0,.18,0,.26,.3,.24);B(k,pale,0,.14,.15,.17,.2,.08)
 const h=group(k,0,.52,.06);B(h,fur,0,0,0,.2,.18,.18)
 for(const s of [-1,1]){B(h,fur,s*.19,.1,-.02,.11,.11,.05);B(h,pale,s*.19,.1,.01,.075,.075,.03);B(h,nose,s*.075,.03,.16,.025)}
 B(h,nose,0,-.03,.17,.055,.075,.05)
 for(const s of [-1,1]){L(k,fur,[s*.18,.3,.08],[s*.08,.18,.3],.07);L(k,fur,[s*.15,.02,.05],[s*.08,-.08,.27],.08)}
}

// Elephant Odyssey's elephant yard (opened 2009), from the Zoo's opening photo: "utilitrees" (a tall column under a
// round spoked steel shade canopy, for shade, heat and enrichment), big tan boulders, log piles,
// a pale fallen trunk and a sand beach into the pool. Guesses: how many of each and where, sizes, the third elephant.
// Open yards with no trees in them (the elephant yard is bare dirt and sand in the photos).
function clearOfTrees(x,z){return (typeof goneTree==='function'&&goneTree([x,z]))||z>-25&&z<150&&x<-150&&inside(x,z,data.rails[0][1])}
function elephantOdyssey(){
 const yard=data.rails[0][1],pool=data.water[6]
 const ok=(x,z)=>inside(x,z,yard)&&!inside(x,z,pool[0])
 const stone='#938774',steel='#8f908a',steelDark='#504e48',rock=['#cdb08a','#c3a57f','#d6bb96']
 for(const [x,z] of [[-190,62],[-178,101]]){
   if(!ok(x,z))continue
   const y=H(x,z),g=group(scene,x,y,z)
   // HG 20:22–20:48. The upper deck is carried by an open fan of
   // triangular steel trusses above a short collar, with daylight between.
   add(g,new T.CylinderGeometry(1.18,1.31,5.7,18),stone,0,2.85,0,1,1,1)
   add(g,new T.CylinderGeometry(1.64,1.22,.55,18),steelDark,0,5.84,0,1,1,1)
   add(g,new T.CylinderGeometry(4.7,4.7,.12,32),steel,0,7.35,0,1,1,1)
   add(g,new T.CylinderGeometry(4.74,4.74,.28,32,1,true),steelDark,0,7.3,0,1,1,1)
   for(let k=0;k<16;k++){
     const a=k*pi/8,point=(r,h)=>[S(a)*r,h,C(a)*r]
     L(g,steelDark,point(1,5.84),point(4.5,7.25),.105)
     L(g,steelDark,point(1,7.25),point(2.9,6.61),.075)
     L(g,steel,point(3.4,6.8),point(3.4,7.3),.055)
   }
   add(g,new T.CylinderGeometry(1.1,1.05,1.9,16),steelDark,0,6.42,0,1,1,1)
   EarthMotion.addPackSolid(trailSolids,x,z,.9,y-.5,y+6.6)
 }
 // boulders
 for(const [x,z,s,a] of [[-200,70,1.6,.3],[-206,52,1.3,1.2],[-182,117,1.8,2],[-171,111,1.2,.7],[-195,104,1.1,2.6],[-188,40,1.5,1.9],[-175,72,1.25,.4]]){
   if(!ok(x,z))continue
   const y=H(x,z),g=group(scene,x,y,z,a)
   for(let j=0;j<3;j++){
     const slab=add(g,new T.CylinderGeometry(.68,.97,1,7),rock[j],j*.09*s,s*(.11+j*.41),0,s*(1.6-.32*j),.64*s,s*(1.18-.17*j))
     slab.rotation.set(.09*j,j*.39,.13-j*.09)
   }
   for(let j=0;j<13;j++){
     const dx=C(j*2.4)*s*1.62,dz=S(j*2.4)*s*1.62
     B(scene,rock[j%3],x+dx,H(x+dx,z+dz),z+dz,.23+.11*S(j),.12,.19)
   }
   EarthMotion.addPackSolid(trailSolids,x,z,1.4*s,y-.5,y+1.4*s)
 }
 // log piles and a pale fallen trunk with two stub branches
 for(const [x,z,a] of [[-196,92,.4],[-181,50,1.9]]){
   if(!ok(x,z))continue
   const y=H(x,z),g=group(scene,x,y,z,a)
   for(let k=0;k<7;k++){const row=k<4?0:k<6?1:2,off=(k-(row===0?1.5:row===1?4.5:6))*.42;L(g,k%2?'#6e5236':'#7d5d3d',[off,.22+row*.36,-1.3],[off+.1,.22+row*.36,1.3],.2)}
 }
 { const [x,z,u,v]=[-172,58,-181,47];if(ok(x,z)&&ok(u,v)){const y=H(x,z),w=H(u,v);L(scene,'#d9d2c2',[x,y+.35,z],[u,w+.3,v],.32);L(scene,'#d0c8b7',[x-2.6,y+.4,z-3.1],[x-3.6,y+2.2,z-2.4],.13);L(scene,'#d0c8b7',[x-5.5,y+.4,z-6.6],[x-6.8,y+.9,z-8.4],.11)} }
 // Sun-bleached deadwood beside the first utilitree, HG 20:31.
 const limb=(x,z,h)=>[x,H(x,z)+h,z]
 const fork=limb(-199,65,.56),tip=limb(-194,68,.46)
 const root=limb(-205,61,.16),knot=limb(-202,62,.4)
 L(scene,'#af9070',root,knot,.44)
 L(scene,'#c2a885',knot,fork,.38)
 L(scene,'#c4b192',knot,limb(-202,59,.08),.21)
 L(scene,'#b09578',knot,limb(-204,64,.06),.15)
 L(scene,'#beaa8e',fork,tip,.28)
 L(scene,'#d0b997',tip,limb(-192,67,1.36),.17)
 L(scene,'#cfb692',fork,limb(-197,64,2.7),.18)
 L(scene,'#ab9679',fork,limb(-201,67,.17),.17)
 // a sand beach where the yard meets the pool
 const beach=new T.Shape([[-201,119],[-183,118],[-170,124],[-174,130],[-186,128],[-200,126]].map(([x,z])=>new T.Vector2(x,-z))),bg=new T.ShapeGeometry(beach)
 bg.rotateX(-Math.PI/2);add(scene,bg,'#d8c49d',0,pool[1]+.06,0,1,1,1)
 // a third elephant wading in the pool, where it drinks and showers
 { const x=-191,z=131.5;if(inside(x,z,pool[0])){actor(()=>{const g=elephantActor(x,z,.54,1);g.position.y=pool[1]-1.05;return g},g=>(a,t,dt)=>elephantLife(g,t,dt,'look',a))} }
}

// Thin viewing glass follows the terrain between each pair of posts.
// Transparent surfaces live outside the opaque tile batch. Keep one mesh
// per exhibit even when visitors leave and reload its tile repeatedly.
const viewingGlass=new WeakSet()
function glassRun(key,line,bottom,top,openView=false,cap=.036){
 const pos=[]
 for(let i=1;i<line.length;i++){
   const [x,z]=line[i-1],[u,v]=line[i],y=H(x,z),w=H(u,v)
   pos.push(x,y+bottom,z,u,w+bottom,v,u,w+top,v,x,y+bottom,z,u,w+top,v,x,y+top,z)
   if(!openView||z<113||z>124)L(scene,'#959b94',[x,y+top,z],[u,w+top,v],cap)
   L(scene,'#637670',[x,y+bottom,z],[x,y+top,z],openView?.012:.023)
 }
 if(cpu||viewingGlass.has(key))return
 viewingGlass.add(key)
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 scene.add(new T.Mesh(g,new T.MeshBasicMaterial({color:'#a0ddd9',transparent:true,opacity:.105,depthWrite:false,side:T.DoubleSide})))
}

// Cape Fynbos. The map's shallow terrain cap is only 17 cm beneath the surface.
// Carve the basin before tile creation. Samples outside the pool, especially
// the lower visitor path along its eastern side, keep their surveyed height.
function capeFynbosDepth(){habitatDepth(7,-108,107,-98,130,1.72,.88)}
function hippoPoolDepth(){
 // The original bed is only 17 cm under water. Estimate a level walking
 // floor and leave the trail plus all its interpolation neighbours intact.
 const paths=data.paths.filter(([name])=>name==='Hippo Trail')
 const dry=(x,z)=>paths.some(([,width,,line])=>line.some(([u,v],i)=>{
   if(!i)return false
   const [a,b]=line[i-1],dx=u-a,dz=v-b
   const t=Math.max(0,Math.min(1,((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz||1)))
   return Math.hypot(x-a-t*dx,z-b-t*dz)<width/2+Math.SQRT2
 }))
 habitatDepth(2,-116,390,-83,417,2.25,1.83,dry)
}
function habitatDepth(index,x0,z0,x1,z1,deep,edge,dry){
 const [pool,lvl]=data.water[index]
 for(let z=z0;z<=z1;z++)for(let x=x0;x<=x1;x++)if(inside(x,z,pool)&&!(dry&&dry(x,z))){
   const depth=insideBy(x,z,pool,.48)?deep:edge
   heights[(z+300)*1001+x+480]=Math.round((lvl-depth)*100)}
}
const penguinShore=[[-110,109],[-107.52,109.1],[-107.48,111.3],[-106.52,113.1],[-104.76,116.5],
 [-104.78,118.7],[-105.5,120.5],[-106.2,120.9],[-106.2,122.7],[-104.82,123.24],[-104.67,124.78],
 [-105.06,126.31],[-104.5,127.5],[-110,127.5]]
const penguinOutcrops=[[-105.48,116,.55],[-106.04,119.48,.51],[-105.58,124.8,.41],[-105.55,126.27,.49]]
function capeFynbos([p,top]){
 const granite=['#b8b1a5','#a69e92','#c9c2b5','#9b958b'],[pool,lvl]=data.water[7]
 // Weathered granite has sheared faces and a flattened crown.
 const rocks=[0,1,2].map(k=>{
   const g=round.clone(),v=g.attributes.position
   for(let i=0;i<v.count;i++){
     const x=v.getX(i),y=v.getY(i),z=v.getZ(i)
     const d=1+.08*Math.sin(4*x+2*z+k)*Math.cos(3*y-k)+.05*Math.sin(5*y-4*z)
     v.setXYZ(i,Math.min(.91,x*d+.18*y),Math.min(.83+.09*x,y*d),z*d+.11*y)
   }
   g.computeVertexNormals()
   return g
 })
 const base=Math.min(...p.map(a=>H(...a)))-.6
 perimeter(p,base,top)
 // The tall mapped building volume sits behind the exhibit. Face it with
 // irregular low granite shelves, keeping an open beach in front of it.
 const xs=p.map(a=>a[0]),zs=p.map(a=>a[1])
 let n=0
 for(let x=Math.min(...xs);x<=Math.max(...xs);x+=2.6)for(let z=Math.min(...zs);z<=Math.max(...zs);z+=2.6){
   if(!inside(x,z,p))continue
   const y=H(x,z),r=1.3+R()*1.2
   B(scene,granite[n++%4],x,y+.2*r,z,r*1.45,r*.76,r*1.28,rocks[n%3]).rotation.z=(R()-.5)*.42
 }
 const shore=[[-109.8,108.2],[-110.3,112.5],[-110.3,116],[-110.7,121],[-110.2,125.6],[-106.6,130.4],[-103.6,131.3],[-99.7,131.5],[-108.2,104.4],[-106.8,106.6]]
 shore.forEach(([x,z],i)=>{
   const y=Math.max(H(x,z),lvl),s=.86+(i%3)*.32
   B(scene,granite[i%4],x,y+.24*s,z,1.4*s,.79*s,1.32*s,rocks[i%3]).rotation.z=.13*Math.sin(i)
   if(i%2)B(scene,granite[(i+1)%4],x-.69,y+.8*s,z-.6,.8*s,.62*s,.85*s,rocks[(i+1)%3])})
 // HG 35:10–35:18. Dark wet bases, separated clusters and cobbles.
 for(const [x,z,size] of penguinOutcrops){
   B(scene,'#526d62',x,lvl+.02,z,size,.43*size,size*.84)
   B(scene,'#a5a298',x,lvl+.35*size,z,.97*size,.64*size,.82*size,rocks[1]).rotation.z=.19
 }
 const beach=new T.Shape(penguinShore.map(([x,z])=>new T.Vector2(x,-z)))
 const bg=new T.ExtrudeGeometry(beach,{depth:1.95,bevelEnabled:false})
 bg.rotateX(-Math.PI/2);add(scene,bg,'#cbbfa9',0,lvl-1.8,0,1,1,1)
 for(let i=0;i<175;i++){
   const x=-110+R()*5.65,z=109+R()*18
   if(!inside(x,z,penguinShore))continue
   const r=x<-108.55||x>-106.35?.058+R()*.109:.024+R()*.031
   B(scene,pick(['#d8d0c0','#bdb3a2','#a99f8f']),x,lvl+.148,z,r,.43*r,.8*r)}
 // Keep the colony's walking strip behind the waterline and ahead of the granite.
 const lane=[[-108.27,112.4],[-107.28,112.4],[-106.65,114],[-106.68,125.73],[-108.27,125.73]]
 const starts=[[-107.16,115.43,1.8],[-107.59,116.7,1.2],[-107.27,118.34,2.5],[-106.87,121.2,1.15],[-107.46,122.27,2.6],[-106.87,123.39,1]]
 penguinBeach(lane,lvl+.15,starts,starts,bubbleShow(-108.62,lvl+.15,118.4,lvl,-105.6))
 const rail=[[-103,107.6],[-102.6,110.6],[-98.6,111.6],[-97.9,114],[-99.1,118.1],[-99.2,120.4],[-100.3,121.4],[-100,123.6],[-97.4,129.8]]
 glassRun(capeFynbos,rail,.16,1.07,true)
 for(let j=1;j<rail.length;j++){
   const [x,z]=rail[j-1],[u,v]=rail[j],y=H(x,z),w=H(u,v)
   const sill=Q(scene,'#8e8679',(x+u)/2,(y+w)/2-.02,(z+v)/2,.24,.36,Math.hypot(u-x,v-z,w-y)+.03)
   sill.rotation.order='YXZ';sill.rotation.y=Math.atan2(u-x,v-z);sill.rotation.x=Math.atan2(y-w,Math.hypot(u-x,v-z))
   EarthMotion.wall(trailSolids,x,z,u,v,Math.min(y,w)-.5,Math.max(y,w)+1.07)
 }
}

// Gorilla Tropics in the Lost Forest: OpenStreetMap's "Gorillas" habitat west of the "Gorilla Building".
// A grassy rainforest yard with a stream and a waterfall over rockwork, tall grass, fallen logs and a rock
// edge on the visitor sides; the building gets a big viewing window on its yard side. Guesses: the stream's
// course, the waterfall's spot and height, the rock edge, the window, the grass and logs.
const GORILLA_YARD=[[-38,325.7],[-32.3,313.4],[-26.5,312.2],[-23.3,303.8],[-37.6,297.7],[-50.4,308.1],[-67.2,308.1],[-71.2,321.1],[-65.3,327.3],[-49.1,330.4],[-38,325.7]]
function gorillaTropics([p,top,c]){
 block([p,top,c,false])
 const yard=GORILLA_YARD,rock=['#cfccc4','#bdb9b0','#dedbd3']
 // Keep the barrier at the viewing edge, with a low stone sill below
 // the glass so a seated gorilla remains visible from Monkey Trail.
 const bay=Array.from({length:6},(_,i)=>yard[0].map((v,k)=>v+(yard[1][k]-v)*i/5))
 glassRun(gorillaTropics,bay,.19,2.65)
 gorillaClimb()
 // the viewing window on the building's west (yard) face, between its corners (-19.95,301.9) and (-25.05,314.56)
 { const [x,z]=[-19.95,301.9],[u,v]=[-25.05,314.56],len=Math.hypot(u-x,v-z),ang=Math.atan2(u-x,v-z),mx=(x+u)/2-.35,mz=(z+v)/2+.1,y=H(mx,mz)
   const f=Q(scene,'#3b2e24',mx,y+1.9,mz,.3,2.7,len*.8);f.rotation.y=ang
   const g=Q(scene,'#5d7f7b',mx-.06,y+1.9,mz,.12,2.4,len*.76);g.rotation.y=ang }
 // the rock edge along the visitor sides (east and south)
 for(let j=0;j<5;j++){const [x,z]=yard[(j+10-1)%10],[u,v]=yard[j%10];const n=Math.ceil(Math.hypot(u-x,v-z)/1.6)
   for(let k=0;k<n;k++){const t=(k+.5)/n,X=x+(u-x)*t,Z=z+(v-z)*t,y=H(X,Z);const w=1.1+R()*.4,h=.75+R()*.3,d=1+R()*.4
     if(j===1)B(scene,rock[k%3],X,y-.46,Z,w*.79,.74,d*.86,round)
     else B(scene,rock[k%3],X,y+.35,Z,w,h,d,round)}
   EarthMotion.wall(trailSolids,x,z,u,v,Math.min(H(x,z),H(u,v))-.5,Math.max(H(x,z),H(u,v))+1.2)}
 // the waterfall over a rock pile at the west end, and the stream running down to a pool near the south viewing side
 const wf=[-66.5,313.5],wy=H(...wf)
 for(const [dx,dy,dz,s] of [[0,1.2,0,2.6],[1.4,2.6,-.8,2],[-1.1,2.4,1,1.8],[.4,3.8,0,1.6],[2.2,.8,1.8,1.7],[-1.6,.9,-1.7,1.9]])B(scene,rock[(dx>0)+0],wf[0]+dx,wy+dy,wf[1]+dz,s,s*.75,s,round)
 const fall=Q(scene,'#e8f4f6',wf[0]+2.15,wy+2.4,wf[1]+.2,.12,3.6,1.3);fall.rotation.y=.2
 const course=[[-64.3,313.8],[-60,316.5],[-55.5,316],[-51,318.8],[-47,322.5],[-44,325.2]],sh=new T.Shape(),w=1.1
 const left=course.map(([x,z],i)=>{const [u,v]=course[Math.min(i+1,course.length-1)],[a,b]=course[Math.max(i-1,0)],dx=u-a,dz=v-b,l=Math.hypot(dx,dz);return [x-dz/l*w,z+dx/l*w]})
 const right=course.map(([x,z],i)=>{const [u,v]=course[Math.min(i+1,course.length-1)],[a,b]=course[Math.max(i-1,0)],dx=u-a,dz=v-b,l=Math.hypot(dx,dz);return [x+dz/l*w,z-dx/l*w]})
 const pts=[...left,...right.reverse()];sh.moveTo(pts[0][0],-pts[0][1]);for(const [x,z] of pts.slice(1))sh.lineTo(x,-z)
 const sg=new T.ShapeGeometry(sh);sg.rotateX(-Math.PI/2);const pos=sg.attributes.position
 for(let i=0;i<pos.count;i++)pos.setY(i,H(pos.getX(i),pos.getZ(i))+.07)
 add(scene,sg,'#4e8f93',0,0,0,1,1,1)
 B(scene,'#4e8f93',-43.6,H(-43.6,325.6)+.06,325.6,2.4,.04,1.6,round)
 // tall grass clumps and fallen logs
 for(let i=0;i<46;i++){const x=-70+R()*47,z=298+R()*32;if(!inside(x,z,yard))continue;const y=H(x,z),short=x>-42&&z>314;for(let k=0;k<3;k++)L(scene,pick(['#6f8f3a','#86a446','#5c7d33']),[x,y,z],[x+(R()-.5)*.7,y+(.9+R()*.6)*(short?.14:1),z+(R()-.5)*.7],short?.024:.06,cone)}
 for(const [x,z,u,v] of [[-58,322,-53.5,325],[-47,309.5,-42.5,306],[-36,304,-33,308.5]]){const y=H(x,z),w2=H(u,v);L(scene,'#6b513a',[x,y+.3,z],[u,w2+.3,v],.3);EarthMotion.addPackSolid(trailSolids,(x+u)/2,(z+v)/2,.6,Math.min(y,w2)-.5,Math.max(y,w2)+.6)}
}

// Weathered edges and sloping strata shared by the two northern yards.
// Equal positions on adjoining faces get exactly the same displacement.
const northStoneShapes=[],northBlade=new THREE.OctahedronGeometry(1)
function northStone(x,y,z,w,h,d,a,k,c){
 const key=k%5
 if(!northStoneShapes[key]){
   const g=new T.BoxGeometry(1,1,1,3,3,4),p=g.attributes.position
   for(let i=0;i<p.count;i++){
     const X=p.getX(i),Y=p.getY(i),Z=p.getZ(i),n=S(X*19+Y*11+key+Z*15),r=(1+.105*n)/Math.pow((2*X)**6+(2*Y)**6+(2*Z)**6,1/6)
     p.setXYZ(i,X*r+.06*Y*C(key),Y*r+.04*S(Z*8+key),Z*r+.055*Y*S(key))
   }
   g.computeVertexNormals()
   northStoneShapes[key]=g
 }
 const m=B(scene,c,x,y,z,w,h,d,northStoneShapes[key])
 m.rotation.set(.042*S(k*4),a,.055*C(k*3),'YXZ')
}
function northLeaves(x,y,z,size,k){
 for(let i=0;i<11;i++){
   const a=i*2.4+k,h=size*(.43+.15*S(i*5+k)),r=size*(.19+.13*C(i*4))
   B(scene,['#3e692e','#6b9132','#428045','#8eae45'][(i+k)%4],x+r*S(a),y+h*.68,z+r*C(a),size*.106,h,size*.04,northBlade).rotation.set(.37+r/size*2,a,.06,'YXZ')
 }
}
// Polar Bear Plunge. HG 1:06:07–1:06:16 and Commons photos. Narrow pink
// ledges step up to a darker recess under buff overhangs. Rock dimensions,
// den and waterfall locations are estimates. Both active bears live in life.js.
function polarBearPlunge(a){
 block(a)
 const lvl=data.water[5][1],fresh=!northDetails.has('polarCliff')
 northDetails.add('polarCliff')
 const rock=['#b98876','#b09585','#e7bfab','#c89882','#d4af94','#d7b8a6']
 let k=0
 const slab=(x,z,y,w,h,d,ang,c)=>{
   northStone(x,y,z,w,h,d,ang,k,c||rock[k%6])
   k++
 }
 const edge=[[-344.46,325.15],[-340.6,331.4],[-336.79,337.6],[-334.9,342.5],[-333.01,347.51],[-336.2,349.6],[-339.49,351.64]]
 for(let j=1;j<edge.length;j++){
   const [x,z]=edge[j-1],[u,v]=edge[j],len=Math.hypot(u-x,v-z),dx=(u-x)/len,dz=(v-z)/len,ang=Math.atan2(dx,dz)
   for(let s=0;s<len;s+=2.4)for(let row=0;row<3;row++){
     const off=1.35+row*2.3,X=x+dx*(s+1.1)+dz*off,Z=z+dz*(s+1.1)-dx*off
     const top=Math.min(H(X,Z)+.14,lvl+.72+row*.42)
     slab(X,Z,top-.37,2.6+R()*.6,.75,2.5+R()*.5,ang+(R()-.5)*.25)
     if(row===0){
       slab(X-.12*dz,Z+.12*dx,top-.04,2.95,.19,2.75,ang,'#debca5')
       if(j<5)northLeaves(X+.87*dz,top-.08,Z-.87*dx,.55,k)
     }
   }
 }
 // Follow the mapped spur, which juts into the pool between the two
 // longer banks. These courses hug the terrain below the walking bear.
 const spur=data.water[5][0].slice(2,7)
 for(let i=1;i<spur.length;i++){
   const [x,z]=spur[i-1],[u,v]=spur[i],a=Math.atan2(u-x,v-z)
   for(let j=0;j<5;j++){
     const t=.5+.075*S(i*13+j*5),d=.25+j*.076
     slab(x+(u-x)*t+d*C(a),z+(v-z)*t-d*S(a),lvl+.036+j*.166,1.09-.06*j,.245,Math.hypot(u-x,v-z)+.54,a)
   }
   const X=(u+x)*.5+C(a)*1.14,Z=(v+z)*.5-S(a)*1.14
   northLeaves(X,H(X,Z),Z,.52,k)
 }
 const cliff=[[-334,316],[-329,323],[-326.5,331],[-326,339],[-328.5,347],[-332,353]]
 for(let j=1;j<cliff.length;j++){
   const [x,z]=cliff[j-1],[u,v]=cliff[j],len=Math.hypot(u-x,v-z),ang=Math.atan2(u-x,v-z),mx=(x+u)/2,mz=(z+v)/2,y0=H(mx,mz)
   for(let l=0;l<6;l++){
     const h=l%3,t=l<3?.25:.75
     const X=x+(u-x)*t+(R()-.5)*.4,Z=z+(v-z)*t+(R()-.5)*.4
     slab(X,Z,y0+[.7,2.06,3.3][h]+.13*S(j*2+l),2.1+R()*.6+h*.44,[3.29,.81,2.37][h],len*.6+1.3,ang,h===0?'#8b7360':null)
     if(h===1){
       slab(X-C(ang)*.33,Z+S(ang)*.33,y0+1.89,2.61,.27,len*.55,ang,'#685947')
       for(let r=-1;r<=1;r++){
         const d=1.35+.3*S(j+r)
         slab(X-C(ang)*d+r*S(ang),Z+S(ang)*d+r*C(ang),y0+2.97+.28*S(r+j),.76,1.6+.52*C(r+j),1.26,ang)
       }
       northLeaves(X,y0+4,Z,1.14,k)
     }
   }
   if(fresh)EarthMotion.wall(trailSolids,x,z,u,v,y0-1,y0+4.5)
 }
 for(const [x,z] of [[-329,338.5],[-329.2,340.4],[-332,326.8]]){
   for(let i=0;i<8;i++)northLeaves(x+.57*C(i*5),H(x,z)+i*.24,z+.68*S(i*5),1.68,i)
 }
 { const [x,z]=[-330.6,335],y=H(x,z)
   for(const s of [-1,1])for(let l=0;l<3;l++)slab(x,z+s*1.7,y+.32+l*.75,1.65,.98,1.55,(R()-.5)*.2)
   slab(x,z,y+2.65,2.45,.94,5.17,.05)
   slab(x+.4,z,y+3.26,2.05,.74,4.2,-.08)
   Q(scene,'#2f2b27',x+.9,y+1.1,z,.2,2.4,2.3) }
 { const x=-329.4,z=343.5,y=H(x,z)
   for(let i=-3;i<=3;i++)L(scene,i%2?'#bdd5d6':'#d8edec',[x+.44,y+3.54,z+i*.11],[x-.31,y,z+i*.155],.075)
   for(let i=0;i<3;i++)slab(x-.21,z,y-.33+i*.17,2.9-.25*i,.55,2.26,0)
   B(scene,'#5aa3ad',x-.44,y+.31,z,1.1,.075,.81,round) }
}

// Tiger Trail in the Lost Forest (opened 2014): OpenStreetMap's "Tiger" habitat, a strip of hillside between the Hippo Trail
// above and the trail below. Glass viewing panels on the trail side, a mesh fence on the uphill side, a stream with a pool,
// rock outcrops, tall grass and bamboo, a log, and a second tiger resting on a rock. Guesses: where the glass and the stream
// are, the rock spots, how much bamboo; OSM gives only the outline.
const TIGER_YARD=[[-47.7,391.8],[-41.8,393.3],[-37.1,391.8],[-32.8,395.2],[-24.2,397],[-19.5,397.9],[-9.7,396.8],[-.5,398.3],[5.8,393.6],[9.7,391.6],[17.7,392],[20.7,394.3],[23.5,397.4],[33.2,393.8],[32.2,390],[32.3,384.3],[26,380.9],[15.7,375.9],[9.6,374.2],[-.8,380.4],[-9.8,381.6],[-17.1,386.4],[-25.5,387.8],[-34.9,387.9],[-42.3,389.2],[-47.7,391.8]]
function tigerTrail(){
 const first=!tigerTrail.indexed;tigerTrail.indexed=true
 const pane=[],yard=TIGER_YARD,rock=['#8c8173','#9d917f','#7a7064'],n=yard.length-1
 const edge=(a,b,f)=>{for(let j=a;j<b;j++){const [x,z]=yard[j],[u,v]=yard[j+1];f(x,z,u,v)}}
 // glass panels in dark posts along the trail-side edge near the viewing spot, low wall elsewhere on that side
 edge(0,13,(x,z,u,v)=>{const len=Math.hypot(u-x,v-z),ang=Math.atan2(u-x,v-z),y0=H(x,z),y1=H(u,v),mx=(x+u)/2,mz=(z+v)/2,my=(y0+y1)/2,glass=mx>-12&&mx<24
   const w=Q(scene,'#8a7f70',mx,my+.3,mz,.35,.6+Math.abs(y1-y0),len);w.rotation.y=ang
   if(glass){pane.push(x,y0+.6,z,u,y1+.6,v,u,y1+2.6,v,x,y0+.6,z,u,y1+2.6,v,x,y0+2.6,z);L(scene,'#2f3a33',[x,y0+.6,z],[x,y0+2.7,z],.07);L(scene,'#2f3a33',[x,y0+2.65,z],[u,y1+2.65,v],.05)}
   else{L(scene,'#3d4a3f',[x,y0+.6,z],[x,y0+1.9,z],.05);L(scene,'#3d4a3f',[x,y0+1.85,z],[u,y1+1.85,v],.04)}
   if(first)EarthMotion.wall(trailSolids,x,z,u,v,Math.min(y0,y1)-.5,Math.max(y0,y1)+(glass?2.8:1.9))})
 if(first){ const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pane,3));const m=new T.Mesh(g,new T.MeshBasicMaterial({color:'#cfe6e4',transparent:true,opacity:.2,depthWrite:false,side:T.DoubleSide}));scene.add(m) }
 // the mesh fence on the uphill side
 edge(13,n,(x,z,u,v)=>{const len=Math.hypot(u-x,v-z),ang=Math.atan2(u-x,v-z),y0=H(x,z),y1=H(u,v)
   for(const h of [1,2.2,3.4])L(scene,'#4b564c',[x,y0+h,z],[u,y1+h,v],.025)
   L(scene,'#2f3a33',[x,y0,z],[x,y0+3.7,z],.07)
   if(first)EarthMotion.wall(trailSolids,x,z,u,v,Math.min(y0,y1)-.5,Math.max(y0,y1)+3.7)})
 // a stream down the slope into a pool behind the glass
 const course=[[22,381.5],[17,384],[12.5,386.5],[9,390.5]],w=.75,L2=[],R2=[]
 course.forEach(([x,z],i)=>{const [u,v]=course[Math.min(i+1,3)],[a,b]=course[Math.max(i-1,0)],dx=u-a,dz=v-b,l=Math.hypot(dx,dz);L2.push([x-dz/l*w,z+dx/l*w]);R2.push([x+dz/l*w,z-dx/l*w])})
 const pts=[...L2,...R2.reverse()],sh=new T.Shape();sh.moveTo(pts[0][0],-pts[0][1]);for(const [x,z] of pts.slice(1))sh.lineTo(x,-z)
 const sg=new T.ShapeGeometry(sh);sg.rotateX(-Math.PI/2);const pos=sg.attributes.position
 for(let i=0;i<pos.count;i++)pos.setY(i,H(pos.getX(i),pos.getZ(i))+.07)
 add(scene,sg,'#4f8c92',0,0,0,1,1,1)
 B(scene,'#4f8c92',4.2,H(4.2,391.3)+.06,391.3,2.6,.04,1.5,round)
 // The tiger starts in the clearing between these outcrops.
 for(const [x,z,s] of [[-30,391.5,1.6],[-14,390.5,2],[2,388,1.7],[14.5,383,2.2],[24,386,1.5],[28,389.5,1.3]]){
   if(first)yardObstacle(x,z,1.3*s)
   const y=H(x,z);B(scene,rock[(x>0)+0],x,y+s*.3,z,s*1.3,s*.65,s,round);B(scene,rock[2],x+s*.6,y+s*.2,z+.4,s*.7,s*.45,s*.7,round)}
 // tall grass and bamboo clumps, a fallen log
 for(let i=0;i<70;i++){const x=-48+R()*82,z=374+R()*25;if(!inside(x,z,yard))continue;const y=H(x,z)
   if(R()<.3){for(let k=0;k<5;k++){const a=R()*6.3,r=R()*.5;L(scene,pick(['#7a9a3c','#8aa846','#6c8a35']),[x+Math.cos(a)*r,y,z+Math.sin(a)*r],[x+Math.cos(a)*r*1.6,y+3+R()*2.5,z+Math.sin(a)*r*1.6],.05)}}
   else for(let k=0;k<3;k++)L(scene,pick(['#9a9a4a','#86a446','#a8a25a']),[x,y,z],[x+(R()-.5)*.7,y+.8+R()*.6,z+(R()-.5)*.7],.06,cone)}
 { const [x,z,u,v]=[-22,392,-17.5,389.5],y=H(x,z),w2=H(u,v);L(scene,'#6b513a',[x,y+.3,z],[u,w2+.3,v],.3) }
}

function perchedBird(x,y,z,a,body,wing,bill,bl,kind){
 // Keep the support in the terrain tile. Only the bird belongs to the actor.
 const bird=actor(()=>aviaryBird(x,y,z,a,body,wing,bill,bl,true,kind),
   g=>(o,t)=>g.userData.glance(t,o.seed))
 const h=y-.052*bird.g.scale.x-.035
 L(scene,'#6b513a',[x-.6,h,z],[x+.6,h,z],.035)
 L(scene,'#654832',[x-.55,H(x-.55,z),z],[x-.44,h,z],.04)
 return bird
}

// Try two rings around a mapped aviary's seeded perch. Move the perch
// and its supports together without changing the random sequence.
function aviaryPerch(x,z,free){
 if(!free(x,z))for(const radius of [2.8,4.5])for(let k=0;k<12;k++){
   const u=x+radius*C(k*pi/6),v=z+radius*S(k*pi/6)
   if(free(u,v))return [u,v]
 }
 return [x,z]
}

// Scripps Aviary, the walk-through African rainforest aviary on the Hippo Trail (OSM building "Scripps Aviary"). The mapped
// cage frame gets faint netting on its walls and roof, and inside: a waterfall over rocks into a stream and pool, tall
// rainforest plants (palms, broad leaves, ferns) and birds perched and in flight. Guesses: the waterfall's spot, the plant
// spots, which birds (colours stand in for starlings, turacos, weavers, hornbills).
function scrippsAviary([p]){
 const level=Math.max(86.31,...p.map(([x,z])=>H(x,z)+7)),c=p.reduce((r,v)=>r.map((a,j)=>a+v[j]/p.length),[0,0]),net=[]
 // Two mapped routes cross the walls at four doorways. Cut both upper
 // openings at the raised walk, leaving the net below its deck intact.
 // On the lower walk the doors sit on the sloping ground.
 const gates=new Map(),ground=point=>H(...point)-.2
 for(const id of [177,179])for(const [end,inner] of [[0,1],[-1,-2]]){
   const line=data.paths[id][3],[x,z]=line.at(end),[u,v]=line.at(inner)
   const j=p.findIndex(([a,b])=>a===x&&b===z)
   if(j<0)continue
   const length=Math.hypot(u-x,v-z),gate={...nearest(x,z),dx:(u-x)/length,dz:(v-z)/length}
   gates.set(j,gate)
   if(Math.hypot(x-p[j+1][0],z-p[j+1][1])<1.55)gates.set(j+1,gate)
 }
 const panel=([x,z],[u,v],a,b,h)=>net.push(x,a,z,u,b,v,u,h,v,x,a,z,u,h,v,x,h,z)
 // Hold the screened leaves open, parallel to the passage. A metal
 // plate protects the lower part of each leaf as seen at the entrance.
 function leaf([x,z],{Y,dx,dz}){
   const w=1.24,u=x+dx*w,v=z+dz*w,top=Y+2.37
   const metal='#41534f'
   L(scene,metal,[u,Y+.10,v],[u,top,v],.055,box)
   for(const y of [Y+.56,Y+1.04,top])L(scene,metal,[x,y,z],[u,y,v],.047,box)
   Q(scene,'#8f9c96',(x+u)/2,Y+.33,(z+v)/2,.037,.46,w).rotation.y=Math.atan2(dx,dz)
   panel([x,z],[u,v],Y+.56,Y+.56,top)
 }
 for(let j=1;j<p.length;j++){
   const start=p[j-1],end=p[j],[x,z]=start,[u,v]=end
   net.push(x,level,z,u,level,v,c[0],level+3,c[1])
   const gate=gates.get(j-1)||gates.get(j)
   if(!gate){panel(start,end,ground(start),ground(end),level);continue}
   const [a,b]=gates.has(j-1)?[start,end]:[end,start]
   const top=gate.Y+2.48,base=gate.Y-.18
   let edge=b
   if(!gates.has(j-1)||!gates.has(j)){
     // Adjacent polygon edges can meet at a shallow angle to the walk.
     // Keep the full door width clear, including the inside of the turn.
     let lo=0,hi=1
     const at=f=>[a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f]
     for(let k=0;k<11;k++){
       const f=(lo+hi)/2,n=nearest(...at(f))
       if(n.d<1.55)lo=f
       else hi=f
     }
     edge=at(hi)
     panel(edge,b,ground(edge),ground(b),level)
     L(scene,'#5c6969',[edge[0],Math.min(base,ground(edge)),edge[1]],[edge[0],top,edge[1]],.093,box)
     leaf(edge,gate)
   }
   L(scene,'#5c6969',[a[0],top,a[1]],[edge[0],top,edge[1]],.115,box)
   panel(a,edge,top,top,level)
   if(gate.s.bridge)panel(a,edge,Math.min(base,ground(a)),Math.min(base,ground(edge)),base)
 }
 if(!cpu&&!northDetails.has(p)){
   northDetails.add(p)
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute(net,3))
   scene.add(new T.Mesh(g,new T.MeshBasicMaterial({color:'#3c4a44',transparent:true,opacity:.13,depthWrite:false,side:T.DoubleSide})))
 }
 const free=(x,z)=>inside(x,z,p)&&nearest(x,z).d>2.2,rock=['#7d776c','#8f877a','#6d675e']
 // the waterfall at the aviary's narrow south end
 { const [x,z]=[-7.9,358.5],y=H(x,z)
   for(const [dx,dy,dz,s] of [[0,1,0,2.4],[1.3,2.3,.4,1.9],[-1.2,2.1,-.3,1.8],[.2,3.4,.2,1.5],[1.9,.7,-1.4,1.5]])B(scene,rock[(dx>0)+0],x+dx,y+dy,z+dz,s,s*.8,s,round)
   const f=Q(scene,'#eaf4f5',x,y+2.1,z-1.15,1.2,3.4,.1);f.rotation.y=.1
   B(scene,'#4f8c92',x-.4,y+.07,z-2.8,2.3,.04,1.6,round) }
 // rainforest plants
 for(let i=0;i<90;i++){const x=-15+R()*28,z=324+R()*44;if(!free(x,z))continue;const y=H(x,z),r=R()
   const n=nearest(x,z),clear=n.d-n.s.width/2
   if(r<.22){
     // A palm rooted in the gully can reach eye height on the bridge.
     const h=4+R()*4,reach=y+h>n.Y-.35&&y+h<n.Y+3.15?clear:Infinity
     L(scene,'#7a6a52',[x,y,z],[x,y+h,z],.18)
     for(let k=0;k<7;k++){
       const a=k*.9+R(),l=Math.min(reach,1.8+R()*.8)
       L(scene,pick(['#3f7d3a','#4b8a3f']),[x,y+h,z],[x+Math.cos(a)*l,y+h-.6,z+Math.sin(a)*l],.12,cone)
     }
   }
   else if(r<.6){
     const size=Math.min(1,clear/1.7)
     for(let k=0;k<4;k++){
       const a=R()*6.3
       B(scene,pick(['#2f6b34','#3f7f3a','#357a45']),x+Math.cos(a)*.6*size,y+.6+R()*.7,z+Math.sin(a)*.6*size,1.1*size,.08,.45*size,round).rotation.set(0,-a,.55)
     }
   }
   else for(let k=0;k<5;k++){const a=R()*6.3;L(scene,pick(['#4d8a3a','#5f9a43']),[x,y,z],[x+Math.cos(a)*.9,y+.5+R()*.4,z+Math.sin(a)*.9],.08,cone)}}
 // birds: perched on branches and gliding under the netting
 const birds=[['#2b5fa8','#e3a33a'],['#1f7a4b','#c8262a'],['#e8c535','#2b2b2b'],['#2c2c2c','#e5d9b5'],['#7a3fa0','#f0f0f0']]
 // A perch below the upper deck still has suspension wires running up
 // to the roof. Keep both ends of every flight beside the public walks.
 const flyers=[];let nearPerch=false
 for(let i=0;i<22;i++){const u=-13+R()*25,v=326+R()*40;if(!inside(u,v,p))continue
   const [x,z]=aviaryPerch(u,v,free)
   const pair=pick(birds),[body,wing]=pair,kind=['starling','turaco','weaver','hornbill','starling'][birds.indexOf(pair)],y=i%3?H(x,z)+2+R()*(level-H(x,z)-3):H(x,z)+1.2,a=R()*6.3
   if(i%3){flyers.push([x,y,z,a,body,wing,kind]);continue}
   // Keep the original number of birds. One starts by the path and
   // alternates between the low branch and the canopy.
   if(!nearPerch){
     nearPerch=true
     const branch=nearest(-.26,338.75).Y+1.20
     actor(()=>aviaryBird(-2.6,branch,337.8,2.28,body,wing,null,0,false,'turaco'),g=>flitter(g,p,level-1,true,null,free))
   }else perchedBird(x,y,z,a,body,wing,null,0,kind)}
 for(const [x,y,z,a,body,wing,kind] of flyers)actor(()=>aviaryBird(x,y,z,a,body,wing,null,0,false,kind),g=>flitter(g,p,level-1,false,null,free))
 starlingFlock(-4.2,359.75,[-5.2,358.75,.8],[-3.5,358.2,.98])
}

// Eagle Trail, the wooden boardwalk below Polar Bear Plunge: OpenStreetMap maps three bird habitats along it, "Condor",
// "Crowned Eagle" and "Sea Eagle". Each is a tall mesh aviary (dark posts, faint netting, a ridge) with a dead-tree perch,
// rocks, and its bird: an Andean condor (black, white collar, bare head), an African crowned eagle (brown, crest, barred
// chest) and a Steller's sea eagle (dark, white shoulders and tail, huge orange-yellow bill). Guesses: the aviary heights
// and frames, the perches and rocks, one bird per aviary.
const EAGLE_AVIARIES=[
 [[[-268.3,416.4],[-258.7,406.1],[-257.1,402],[-274,391.3],[-285.9,402.7],[-283,405],[-268.3,416.4]],'condor'],
 [[[-283,405],[-291.3,414.1],[-276.8,426.9],[-268.3,416.4],[-283,405]],'crowned'],
 [[[-291.3,414.1],[-303.2,417.5],[-309.2,423.5],[-303.4,432.4],[-288.3,432.4],[-282.1,430],[-276.8,426.9],[-291.3,414.1]],'sea']]
function raptor(x,y,z,a,kind){
 const g=group(scene,x,y,z,a)
 // Perch height and full wingspan are separate constraints. The folded wing tip is .62 below its pivot.
 const [scale,span]={condor:[.97,3.06],cal:[.92,2.84],crowned:[.69,1.72],sea:[.83,2.44]}[kind]
 g.scale.setScalar(scale);g.userData.extension=(span/(2*scale)-.27)/.62
 const c={condor:['#1f1f22','#1f1f22','#b9877a','#f2f0ea','#d9cdb0'],crowned:['#5a4130','#3b2a20','#5a4130','#c9b08f','#2f2a25'],sea:['#2e2a26','#2e2a26','#2e2a26','#f4f2ec','#f0a630'],cal:['#1f1f22','#1f1f22','#d9824a','#1f1f22','#e3d3b0']}[kind]
 const condor=kind==='condor'||kind==='cal',sea=kind==='sea',foot=condor?'#928277':'#d7a241'
 B(g,c[0],0,.556,0,.27,.382,.225,round)
 B(g,c[0],0,.702,.065,.249,.258,.207,round)
 for(const s of [-1,1]){
   B(g,c[0],s*.103,.31,.006,.109,.163,.132,round)
   B(g,c[1],s*.096,.5,-.132,.124,.289,.119).rotation.x=.41
   for(let i=0;i<3;i++)B(g,sea?c[3]:c[1],s*(.016+.041*i),.263,-.212,.056,.248-.014*i,.039).rotation.set(.52,0,s*.129*i)}
 if(kind==='crowned'){
   B(g,c[3],0,.55,.152,.216,.297,.137,round)
   for(let i=-3;i<=3;i++){
     const y=.552+i*.071,z=.152+.137*Math.sqrt(1-(i*.071/.297)**2)
     for(const s of [-1,1])B(g,'#473329',s*.071,y,z-.014,.098,.009,.012).rotation.y=s*.23}}
 if(kind==='condor')for(let j=0;j<10;j++){
   const u=j*Math.PI/5
   B(g,c[3],.145*Math.sin(u),.864,.064+.116*Math.cos(u),.065,.057,.071)}
 g.userData.head=limb(g,0,.914,.089,h=>{
   B(h,c[2],0,.011,.004,.116,.143,.127,round)
   B(h,c[2],0,.081,.041,.121,.125,.142,round)
   B(h,c[4],0,.057,.182,sea?.071:.047,sea?.078:.053,sea?.129:.095,round)
   const hook=sea?.284:.252
   L(h,c[4],[0,.062,hook],[0,-.038,hook+.018],sea?.042:.031,cone)
   for(const s of [-1,1]){
     B(h,'#c69d45',s*.102,.097,.113,.021);B(h,'#111',s*.116,.097,.119,.013)
     B(h,'#f6eed7',s*.124,.1,.122,.004)
     if(!condor)B(h,c[0],s*.095,.123,.116,.036,.012,.072).rotation.x=.18
     if(kind==='crowned')for(let j=0;j<2;j++)B(h,c[1],s*(.025+.025*j),.192,-.044,.025,.095-j*.012,.022).rotation.x=-.65}
   if(kind==='condor')B(h,'#925950',0,.173,.127,.026,.056,.081)})
 // The bare neck, one unit long, drawn only while a California condor stretches it out.
 if(kind==='cal'){g.userData.neck=limb(g,0,.79,.05,n=>{L(n,c[2],[0,0,0],[0,1,0],.078);B(n,'#c46f42',0,.05,0,.105,.09,.1,round)});g.userData.neck.visible=false}
 g.userData.legs=[-1,1].map(s=>{
   const w=limb(g,s*.27,.78,-.05,l=>{
     B(l,c[1],0,-.146,.02,.074,.294,.208,round)
     // Overlapping secondary feathers and separated outer primaries.
     for(let j=-3;j<=3;j++){
       const len=.62-.012*j*j
       B(l,j%2?'#302d2c':c[1],0,-len*.63,.052*j,.034,len*.37,.05,round)}
     if(sea||condor){
       const inside=kind==='cal'
       B(l,'#e9e6d9',(inside?-s:s)*.057,sea?-.021:-.227,sea?.039:-.028,.032,sea?.136:.105,.136,round)}
   })
   w.rotation.order='ZYX';w.rotation.z=s*.12;return w})
 for(const s of [-1,1]){
   const base=[s*.096,.018,.054]
   L(g,foot,[s*.102,.227,-.014],base,.026)
   L(g,foot,base,[s*.096,.012,-.04],.016)
   for(let d=-1;d<=1;d++){
     const toe=[s*.096+d*.046,.016,.145-.014*Math.abs(d)]
     L(g,foot,base,toe,.014)
     L(g,'#292420',toe,[toe[0],-.009,toe[2]+.015],.011,cone)}}
 return g
}
// The trail has square weldmesh (1:03:33), the cat enclosures diamond
// netting (1:02:06). Fade individual strands below one pixel, as on the
// giraffe walk. Compute on the existing triangles without adding wire rods.
function northNet(p,net,diamond,shade=1){
 if(cpu||northDetails.has(p))return
 northDetails.add(p)
 const g=new T.BufferGeometry(),uv=[]
 for(let i=0;i<net.length;i+=9){
   // Two wall triangles share the same aligned horizontal edge. Project
   // the roof directly onto XZ so adjoining facets keep one continuous grid.
   const flat=net[i+1]===net[i+4]&&net[i+1]===net[i+7]
   const dx=net[i+6]-net[i],dz=net[i+8]-net[i+2]
   const ex=dx||dz?dx:net[i+3]-net[i],ez=dx||dz?dz:net[i+5]-net[i+2],len=Math.hypot(ex,ez)||1
   for(let j=i;j<i+9;j+=3){
     const u=flat?net[j]:(net[j]*ex+net[j+2]*ez)/len,v=flat?net[j+2]:net[j+1]
     if(diamond)uv.push((u+v)*9,(u-v)*9)
     else uv.push(u*10,v*15)
   }
 }
 g.setAttribute('position',new T.Float32BufferAttribute(net,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 const m=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,
   vertexShader:'varying vec2 wire;void main(){wire=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
   fragmentShader:`varying vec2 wire;
    void main(){
      vec2 width=max(fwidth(wire),vec2(.0001));
      vec2 strand=1.-smoothstep(vec2(0.),width*.8,abs(fract(wire-.5)-.5));
      float alpha=max(strand.x,strand.y)*clamp(.045/max(width.x,width.y),.0,.76);
      gl_FragColor=vec4(.105,.125,.115,(alpha+.025)*${shade.toFixed(2)});
    }`})
 scene.add(new T.Mesh(g,m))
}
function eagleTrail(list=EAGLE_AVIARIES,face=[-299,434]){
 const post='#3a3f3b',rock=['#857c70','#968c7e']
 for(const [p,kind] of list){
   const top=Math.max(...p.map(([x,z])=>H(x,z)))+9,c=p.slice(0,-1).reduce((r,v,_,a)=>r.map((s,j)=>s+v[j]/a.length),[0,0]),net=[]
   for(let j=1;j<p.length;j++){const [x,z]=p[j-1],[u,v]=p[j],a=H(x,z)-.2,b=H(u,v)-.2
     L(scene,post,[x,a,z],[x,top,z],.16);L(scene,post,[x,top,z],[u,top,v],.1);L(scene,post,[x,top,z],[c[0],top+2,c[1]],.07)
     net.push(x,a,z,u,b,v,u,top,v,x,a,z,u,top,v,x,top,z,x,top,z,u,top,v,c[0],top+2,c[1])
     EarthMotion.wall(trailSolids,x,z,u,v,Math.min(a,b),top)}
   if(list===EAGLE_AVIARIES&&!cpu)northNet(p,net,false)
   else{
     const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(net,3))
     scene.add(tileProp(new T.Mesh(g,new T.MeshBasicMaterial({color:'#2e3532',transparent:true,opacity:.16,depthWrite:false,side:T.DoubleSide}))))
   }
   const [x,z]=c,y=H(x,z)
   L(scene,'#8a7a66',[x,y,z],[x+.4,y+5,z+.3],.32);L(scene,'#8a7a66',[x+.3,y+3.2,z+.2],[x+2.4,y+4.4,z-.6],.16);L(scene,'#8a7a66',[x+.2,y+4.2,z+.2],[x-1.8,y+5.4,z+.9],.14)
   for(const [dx,dz,s] of [[2.5,2,1.3],[-2.6,-1.5,1.6],[-1,3,1]])B(scene,rock[s>1.2?0:1],x+dx,H(x+dx,z+dz)+s*.3,z+dz,s*1.2,s*.6,s,round)
   const fa=Math.atan2(face[0]-x,face[1]-z),perches=[[x+2.3,y+4.515,z-.55],[x-2.6,H(x-2.6,z-1.5)+1.44,z-1.5],[x+2.5,H(x+2.5,z+2)+1.17,z+2]].filter(q=>inside(q[0],q[2],p))
   if(!perches.length)continue
   const busy=new Set([0])
   // The low rock nearer the path has room for two condors, seen in profile.
   if(kind==='cal'&&perches.length>2){const [px,py,pz]=perches[2],h=.36,s=[Math.cos(fa),-Math.sin(fa)]
     busy.pair={rock:2,birds:[],next:30+Math.random()*50,seats:[-1,1].map(e=>[px+s[0]*e*h,py-.015,pz+s[1]*e*h])}
     // They share meat on the side of the same rock that faces the path.
     const D=busy.pair,cy=py-.78;D.top=(X,Z)=>cy+.78*Math.sqrt(Math.max(.1,1-((X-px)/1.56)**2-((Z-pz)/1.3)**2))
     const tx=px+Math.sin(fa)*.55,tz=pz+Math.cos(fa)*.55;D.half=.52;D.axis=s;D.yaw=fa;D.table=[tx,D.top(tx,tz),tz];D.sit=[-1,1].map(e=>{const X=tx+s[0]*e*D.half,Z=tz+s[1]*e*D.half;return [X,D.top(X,Z),Z]});D.meat=condorMeat(D);condorServe(D);if(typeof leafCards==='function')D.pull=condorGarden()}
   actor(()=>raptor(...perches[0],fa,kind),g=>perchFlier(g,perches,busy,0,fa,kind))
   if((kind==='sea'||kind==='cal')&&perches.length>2){busy.add(1);actor(()=>raptor(perches[1][0],perches[1][1],perches[1][2],1.2,kind),g=>perchFlier(g,perches,busy,1,fa,kind))}
 }
}

// The condor habitat's plants, as the zoo lists them: "local cactus, agave, and Tecate cypress" (habitats/california-condor.md).
// Places are guesses, kept clear of the rocks, the trunks and the view of the birds. `pull` is a young cypress that the condors tear.
const CONDOR_PLANTS={pull:[-53.4,-188.7,.95],
 cypress:[[-56.5,-193.5,2.6],[-50.2,-194.8,3.1],[-45.4,-193.4,2.2],[-67,-195,2.8],[-72.5,-189.5,2.4],[-61.5,-197,3]],
 agave:[[-51.3,-189.9,.5],[-57.2,-191,.6],[-47.6,-190.3,.6],[-48.7,-189.3,.4],[-60.3,-193,.55],[-55.4,-191.2,.42],[-66.6,-187,.5],[-69,-188.2,.6]],
 pear:[[-49.4,-192,.8],[-54.2,-195.2,.9],[-59.3,-195.3,.9],[-70.5,-193,.8],[-45.4,-189.5,.65]],
 barrel:[[-50.3,-188.7,.16],[-52.4,-190.9,.2],[-46.4,-188.5,.17],[-56.1,-189.2,.15],[-55.9,-189.6,.19],[-65.2,-193.4,.2]]}
// Feathery bright green sprays on a red-brown trunk, x, z and height h, in p's own space.
function tecateCypress(p,x,y,z,h,seed){
 const rnd=k=>{const v=Math.sin((k+seed*97)*12.9898)*43758.5453;return v-Math.floor(v)},w=h*(.34+.06*rnd(1)),cards=[[],[],[]],n=Math.round(520+h*620),small=h<1.2
 L(p,'#7d4330',[x,y-.05,z],[x+.03*h,y+h*.8,z],small?.016:.018*h)
 B(p,'#4c6f33',x,y+h*.33,z,w*.44,h*.2,w*.44,round);L(p,'#4c6f33',[x,y+h*.36,z],[x,y+h*.92,z],w*.4,cone)
 for(let i=0;i<n;i++){const u=.06+.94*((i*.7549)%1),a=i*.5698%1*tau,edge=.62+.38*rnd(i),r=w*Math.pow(1-u*.97,.75)*Math.min(1,.45+u*4)*edge*(.85+.25*Math.sin(a*3+seed+u*6)),A=[x+Math.cos(a)*r*.8,y+h*(.1+.86*u),z+Math.sin(a)*r*.8],l=(small?.085:.13+.03*h)*(.75+.5*rnd(i+.3))
   for(let j=0;j<3;j++){const q=a+(j-1)*.55;cards[(i+j)%3].push([A,[Math.cos(q)*.75,.75+.35*u,Math.sin(q)*.75],[Math.cos(a)*.9,.55,Math.sin(a)*.9],l*(j===1?1:.72),l*.11])}}
 cards.forEach((c,i)=>leafCards(p,['#6f9a45','#587f38','#86ad55'][i],c,[[0,.4],[.3,1],[.7,.75],[1,0]]))
}
function condorGarden(){
 const G=CONDOR_PLANTS,rnd=k=>{const v=Math.sin(k*12.9898+7.7)*43758.5453;return v-Math.floor(v)}
 G.cypress.forEach(([x,z,h],i)=>tecateCypress(scene,x,H(x,z),z,h,i+1))
 // Agave: a rosette of broad pointed leaves with dark red edges.
 const flesh=[[],[]],rim=[]
 G.agave.forEach(([x,z,w],m)=>{const y=H(x,z);for(let i=0;i<38;i++){const u=i/38,a=i*2.4+m,up=.18+1.5*u*u,l=w*(1.05-.35*u),D=[Math.cos(a),up,Math.sin(a)],N=[-Math.cos(a)*up,1,-Math.sin(a)*up],A=[x+Math.cos(a)*w*.12*(1-u),y+.03+w*.2*u,z+Math.sin(a)*w*.12*(1-u)]
   flesh[i%2].push([A,D,N,l,w*.125],[[A[0]-N[0]*.008,A[1]-.008,A[2]-N[2]*.008],D,N,l,w*.125]);rim.push([[A[0]-N[0]*.004,A[1]-.004,A[2]-N[2]*.004],D,N,l*1.05,w*.137])}})
 flesh.forEach((c,i)=>leafCards(scene,['#6c8a62','#7c9a70'][i],c,[[0,.75],[.3,.85],[.6,1],[.85,.5],[1,0]]));leafCards(scene,'#7a3b34',rim,[[0,.75],[.3,.86],[.6,1],[.85,.52],[1,0]])
 // Prickly pear: flat pads, each growing from the edge of another, with a few dark red fruits.
 G.pear.forEach(([x,z,w],m)=>{const y=H(x,z),pads=[]
   for(let i=0;i<24;i++){const from=i<8?null:pads[(i*3)%8+(i>19?8:0)],a=i*2.4+m,o=from?0:Math.sqrt((i+.5)/8)*w*.75,r=w*(.17+.04*rnd(m*50+i)),lean=from?(i%2?-1:1)*(.35+.4*rnd(m*31+i)):.3*(rnd(m*31+i)-.5),A=from?[from.x+Math.cos(from.a)*from.r*.75*(i%2?1:-1),from.y+from.r*.95,from.z-Math.sin(from.a)*from.r*.75*(i%2?1:-1)]:[x+Math.cos(a)*o,y,z+Math.sin(a)*o],q=from?{x:from.x+Math.cos(from.a)*(from.r*.45+r*.45)*(i%2?1:-1),y:from.y+from.r*.8+r*.72,z:from.z-Math.sin(from.a)*(from.r*.45+r*.45)*(i%2?1:-1),a:from.a+.4*(rnd(i+m*7)-.5),r}:{x:A[0],y:A[1]+r*.85,z:A[2],a,r}
     pads.push(q);B(scene,['#7f9a55','#8fa862','#728c4c'][i%3],q.x,q.y,q.z,r*.8,r*1.08,r*.17,round).rotation.set(0,q.a,-lean)
     if(i>11&&i%3===0)for(const e of [-1,0,1])B(scene,'#8c2f45',q.x+Math.cos(q.a)*r*(.42*e+Math.sin(lean)),q.y+r*(1.08-.18*e*e)*Math.cos(lean)-.42*e*r*Math.sin(lean),q.z-Math.sin(q.a)*r*(.42*e+Math.sin(lean)),.022,.032,.022)}})
 // Coast barrel cactus: a ribbed ball with reddish spines.
 G.barrel.forEach(([x,z,r])=>{const y=H(x,z);B(scene,'#5f7d45',x,y+r*.85,z,r*.93,r*1.05,r*.93,round);for(let i=0;i<14;i++){const a=i*tau/14,c=Math.cos(a),e=Math.sin(a);for(let j=0;j<5;j++){const t=-.5+j*.42,X=Math.cos(t)*r*.97,Y=Math.sin(t)*r*1.08;L(scene,j%2?'#c98a6a':'#a85e4c',[x+c*X,y+r*.85+Y,z+e*X],[x+c*X*1.28-e*.02,y+r*.85+Y*1.12+.02,z+e*X*1.28+c*.02],.006,cone)}B(scene,'#6f8f50',x+c*r*.9,y+r*.85,z+e*r*.9,r*.1,r*.75,r*.1)}})
 // The young cypress, with eight loose sprigs on the side where a condor stands.
 const [x,z,h]=G.pull,holder=tileProp(group(scene,0,0,0,0)),y=H(x,z),plant=limb(holder,x,y,z,p=>tecateCypress(p,0,0,0,h,9)),seat=[x-.76,H(x-.76,z),z]
 const sprigs=Array.from({length:8},(_,i)=>{const a=Math.PI+[-.5,.35,-.1,.6,-.3,.15,.5,-.6][i],u=[.62,.5,.72,.58,.44,.8,.68,.52][i],r=h*.38*Math.pow(1-u,.75)*.72,s=limb(plant,Math.cos(a)*r,h*u,Math.sin(a)*r,p=>{const c=[[],[]];L(p,'#6d5230',[0,0,0],[0,0,.2],.0045);for(let j=0;j<34;j++){const f=j/34,q=j*2.4;c[j%2].push([[0,0,.03+.17*f],[Math.cos(q)*.8,Math.sin(q)*.8,.8],[Math.cos(q)*-.5,Math.sin(q)*-.5+.3,1],.065-.025*f,.0085])}c.forEach((k,j)=>leafCards(p,['#7da34d','#62893f'][j],k,[[0,.4],[.4,1],[1,0]]))})
   s.rotation.set(-.35,Math.atan2(Math.cos(a),Math.sin(a)),0,'YXZ');return {s,at:s.position.clone(),q:s.quaternion.clone(),state:0,v:new V()}})
 holder.traverse(m=>{if(m.isMesh){m.castShadow=false;m.receiveShadow=true}})
 return {holder,plant,sprigs,seat,yaw:Math.PI/2,by:null,k:0,wait:12+Math.random()*20,sway:0,left:8,calm:0,visits:0,torn:0}
}

// The two hoofed-animal habitats beside Eagle Trail that OpenStreetMap maps as "Zebra;Eland" and "Gazelle": dry grassland
// with a few flat-topped trees, rocks, a water trough and a post-and-wire fence where a path runs alongside, and the animals,
// zebras and elands in one, gazelles in the other. Guesses: the fence type, the trees and trough, how many animals.
const PLAINS=[
 [[[-344.2,400.5],[-337.4,397.3],[-328.3,398.3],[-307.7,392.5],[-302.8,389.3],[-297.4,389.5],[-290.1,393],[-290.5,398.4],[-296.8,407.4],[-303.2,409.1],[-312.1,418.4],[-312,427.5],[-327.4,425.6],[-341.1,417.6],[-345.8,405.7],[-344.2,400.5]],[['zebra',4],['eland',2]]],
 [[[-344.2,400.5],[-343,396.5],[-341.9,385.6],[-338.2,376.5],[-320.4,361.6],[-309.1,359],[-296.8,358.4],[-284,360.3],[-283.2,366.5],[-280.7,372.5],[-287.4,387.8],[-290.1,393],[-297.4,389.5],[-302.8,389.3],[-307.7,392.5],[-328.3,398.3],[-337.4,397.3],[-344.2,400.5]],[['gazelle',5]]]]
function hoofed(x,z,kind,a){
 const s={zebra:1,eland:1.25,gazelle:.62}[kind],c={zebra:'#f1efe8',eland:'#b98b5c',gazelle:'#c79a62'}[kind],g=group(scene,x,H(x,z),z,a);g.scale.setScalar(s)
 B(g,c,0,1.15,0,.36,.38,.75,round);B(g,kind==='gazelle'?'#f4efe6':c,0,1.02,0,.3,.22,.6,round)
 L(g,c,[0,1.3,.55],[0,1.75,.8],.17);const h=group(g,0,1.8,.86);B(h,c,0,0,0,.13,.15,.3,round);B(h,'#2b2622',0,-.04,.26,.08,.08,.08)
 for(const sx of [-1,1]){Q(h,c,sx*.1,.12,-.08,.04,.14,.06)
   if(kind==='eland')L(h,'#3a332c',[sx*.05,.12,-.06],[sx*.12,.6,-.2],.04,cone)
   if(kind==='gazelle')L(h,'#2a2420',[sx*.05,.12,-.06],[sx*.08,.5,-.26],.035,cone)}
 for(const [lx,lz] of [[-.2,.48],[.2,.48],[-.2,-.48],[.2,-.48]])L(g,c,[lx,1,lz],[lx,0,lz],.075)
 L(g,c,[0,1.2,-.72],[0,.8,-.85],.03)
 if(kind==='zebra'){for(let k=-3;k<=3;k++){const st=Q(g,'#1f1d1c',0,1.15,k*.2,.74,.06,.06);st.rotation.x=.3}
   for(let k=0;k<3;k++)Q(g,'#1f1d1c',0,1.45+k*.12,.62+k*.07,.36,.04,.04);L(g,'#1f1d1c',[0,1.62,.62],[0,1.98,.85],.06)}
 if(kind==='gazelle')Q(g,'#3b2a20',0,1.02,0,.62,.05,1.1)
 if(kind==='eland')B(g,c,0,1.3,.62,.1,.2,.14,round)
}
function africanPlains(){
 for(const [p,herd] of PLAINS){
   const free=(x,z)=>inside(x,z,p)&&nearest(x,z).d>3,xs=p.map(q=>q[0]),zs=p.map(q=>q[1]),x0=Math.min(...xs),x1=Math.max(...xs),z0=Math.min(...zs),z1=Math.max(...zs)
   for(let j=1;j<p.length;j++){const [x,z]=p[j-1],[u,v]=p[j],mx=(x+u)/2,mz=(z+v)/2;if(nearest(mx,mz).d>4)continue
     const len=Math.hypot(u-x,v-z),n=Math.ceil(len/3)
     for(let k=0;k<=n;k++){const X=x+(u-x)*k/n,Z=z+(v-z)*k/n;L(scene,'#6b5a45',[X,H(X,Z)-.1,Z],[X,H(X,Z)+1.5,Z],.08)}
     for(const h of [.5,1,1.45])L(scene,'#5a5c58',[x,H(x,z)+h,z],[u,H(u,v)+h,v],.02)
     EarthMotion.wall(trailSolids,x,z,u,v,Math.min(H(x,z),H(u,v))-.5,Math.max(H(x,z),H(u,v))+1.5)}
   for(let i=0;i<120;i++){const x=x0+R()*(x1-x0),z=z0+R()*(z1-z0);if(!free(x,z))continue;const y=H(x,z)
     for(let k=0;k<3;k++)L(scene,pick(['#b9a764','#c8b878','#a89a5c']),[x,y,z],[x+(R()-.5)*.6,y+.5+R()*.4,z+(R()-.5)*.6],.05,cone)}
   const trees=[];let t=0,a=0
   for(let i=0;i<60&&t<3;i++){const x=x0+R()*(x1-x0),z=z0+R()*(z1-z0);if(!free(x,z))continue;const y=H(x,z);t++
     trees.push([x,z,y]);L(scene,'#5b4636',[x,y,z],[x+.5,y+3.4,z+.2],.22);B(scene,'#5e7a3a',x+.5,y+3.8,z+.2,3,.55,2.6,round);B(scene,'#6b8742',x+1.2,y+3.5,z-.6,1.8,.45,1.6,round)}
   for(let i=0;i<40&&a<2;i++){const x=x0+R()*(x1-x0),z=z0+R()*(z1-z0);if(!free(x,z))continue;a++;B(scene,'#8b8174',x,H(x,z)+.3,z,1.8,.7,1.4,round)}
   for(let i=0;i<40;i++){const x=x0+R()*(x1-x0),z=z0+R()*(z1-z0);if(!free(x,z))continue;const y=H(x,z);Q(scene,'#7f7a72',x,y+.3,z,2.2,.6,.8);Q(scene,'#4f8c92',x,y+.58,z,2,.04,.6);break}
   plainsHerd(p,herd,free,trees)
 }
}

// The bonobo habitat west of the Scripps Aviary (OpenStreetMap "Bonobo"): a grassy yard with a tall climbing frame of
// poles, platforms and hanging ropes, logs, rocks, a rock edge with collision, and a troop of five bonobos (the dark ape
// model, smaller). Guesses: the climbing frame, the edge, the troop size and spots.
const BONOBO_YARD=[[-77.3,343.7],[-80.6,350.1],[-79.4,355.5],[-77.9,356.7],[-75.8,358.3],[-74.9,357.2],[-64.3,363.5],[-60.8,364.5],[-55.5,364.5],[-48.2,362.6],[-40.9,344.4],[-46.2,347.6],[-52.6,350.3],[-54.5,353.7],[-61.4,352.6],[-65.1,348.9],[-66.3,346.3],[-77.3,343.7]]
function bonoboHabitat(){
 const first=!bonoboHabitat.indexed;bonoboHabitat.indexed=true
 const p=BONOBO_YARD,rock=['#857a6b','#9a8f7e'],wood='#7b6249',rope='#b9a27a'
 for(let j=1;j<p.length;j++){const [x,z]=p[j-1],[u,v]=p[j];if(nearest((x+u)/2,(z+v)/2).d>5)continue
   const n=Math.ceil(Math.hypot(u-x,v-z)/1.5)
   for(let k=0;k<n;k++){const t=(k+.5)/n,X=x+(u-x)*t,Z=z+(v-z)*t;B(scene,rock[k%2],X,H(X,Z)+.3,Z,1+R()*.4,.7+R()*.3,1,round)}
   if(first)EarthMotion.wall(trailSolids,x,z,u,v,Math.min(H(x,z),H(u,v))-.5,Math.max(H(x,z),H(u,v))+1.2)}
 const cx=-66,cz=356.5,y=H(cx,cz),poles=[[-2.5,-2],[2.5,-2],[2.5,2],[-2.5,2],[0,4.5]]
 for(const [dx,dz] of poles)L(scene,wood,[cx+dx,y-.2,cz+dz],[cx+dx,y+6.5,cz+dz],.2)
 Q(scene,wood,cx,y+3,cz,5.4,.15,4.4);Q(scene,wood,cx+1.2,y+5.5,cz+2.6,2.6,.12,2.2)
 for(let k=0;k<poles.length;k++){const [a,b]=poles[k],[c,d]=poles[(k+1)%poles.length];L(scene,rope,[cx+a,y+6.3,cz+b],[cx+c,y+6.3,cz+d],.05)}
 for(const [dx,dz,l] of [[-1.5,-2,2.2],[1,-2,1.6],[2.5,0,2.6],[-2.5,1,1.9]])L(scene,rope,[cx+dx,y+6.3,cz+dz],[cx+dx,y+6.3-l,cz+dz],.04)
 for(const [x,z,u,v] of [[-58,357,-53,359.5],[-72,350,-68.5,347.8]]){const a=H(x,z),b=H(u,v);L(scene,'#6b513a',[x,a+.3,z],[u,b+.3,v],.3)}
 for(const [x,z,s] of [[-50,355,1.4],[-60,360,1.1]])B(scene,rock[0],x,H(x,z)+s*.3,z,s*1.3,s*.6,s,round)
 for(let i=0;i<50;i++){const x=-80+R()*40,z=343+R()*22;if(!inside(x,z,p))continue;const g=H(x,z);for(let k=0;k<3;k++)L(scene,pick(['#6f8f3a','#86a446']),[x,g,z],[x+(R()-.5)*.6,g+.6+R()*.4,z+(R()-.5)*.6],.05,cone)}
}

// From the Skyfari photo "San Diego Zoo Avril 2013 04" (Commons), looking down into the gorilla yard: pale gray-white
// rockwork, a big bare dead-tree climbing structure of leaning trunks, and a strip of red dirt along the viewing side.
// Guesses: the exact spot and number of trunks.
function gorillaClimb(){
 const wood='#cbc2b2',x=-55,z=316,y=H(x,z)
 for(const [dx,dz,h,lx,lz] of [[0,0,6,.8,.3],[1.6,-1,5,2.6,-.4],[-1.4,1.2,4.6,-2.4,.8],[.6,1.8,4,1.4,3],[-.8,-1.6,3.6,-1.8,-2.8]])
   L(scene,wood,[x+dx,y-.2,z+dz],[x+lx,y+h,z+lz],.22)
 for(const [a,b,c,d,e,f] of [[.8,4.5,.3,3,3.6,-1.4],[.4,3.2,.2,-2.6,4,1.6],[1.4,2.4,-.6,-1.2,2.8,2.6],[-.6,5.2,0,2.2,6.2,1.4]])L(scene,wood,[x+a,y+b,z+c],[x+d,y+e,z+f],.12)
 const sh=new T.Shape(),pts=[[-38,325.7],[-32.3,313.4],[-30,313],[-35.5,324.8]];sh.moveTo(pts[0][0],-pts[0][1]);for(const [u,v] of pts.slice(1))sh.lineTo(u,-v)
 const g=new T.ShapeGeometry(sh);g.rotateX(-Math.PI/2);const pos=g.attributes.position
 for(let i=0;i<pos.count;i++)pos.setY(i,H(pos.getX(i),pos.getZ(i))+.05)
 add(scene,g,'#a86a4a',0,0,0,1,1,1)
}

// Owens Aviary (OpenStreetMap relation 20248808), the walk-through rainforest aviary south of the Parker Aviary. Paths run
// through it, so it is a tall mesh frame: dark posts round the outline, a ring and ridges up to a centre mast, one faint
// netting mesh, mesh walls with collision only where no path crosses, a waterfall, rainforest plants and birds. Guesses:
// the height (14 m), the frame, the waterfall spot, the plants and birds. Wikipedia: frame painted dark green, a waterfall
// cascading down the canyon slope into a large pond.
const OWENS=[[-30,218.4],[-19,247.4],[-16,250.9],[-11,250.6],[-6.2,249.4],[-2.5,246.4],[0,243.4],[-10.5,205.6],[-12.3,202.1],[-15.8,200.1],[-19.3,198.6],[-23.8,198.6],[-27.1,199.3],[-30.1,202.6],[-31.3,205.6],[-32.5,209.3],[-31.9,213.5],[-30,218.4]]
// November 2026 visitor map. The trail ends at the fountain and the
// staircase to the former lower entrance has disappeared from the map.
// The precise positions and appearance of construction screens are estimates.
const OWENS_CLOSED=true
// Preserve the underlying walks for reopening. i is the first vertex
// beyond public access, out is a landing a metre back from the limit.
let visitorLimits
function visitorLimit(id){
 if(!visitorLimits){
   function limit(i,x,z,dx,dz){
     const l=Math.hypot(dx,dz),ux=dz/l,uz=-dx/l
     return {i,x,z,ux,uz,out:[x+uz,z-ux]}
   }
   function approach(id,distance){
     const [[x,z],[u,v]]=data.paths[id][3],dx=u-x,dz=v-z
     const t=distance==null?1:distance/Math.hypot(dx,dz)
     return limit(1,x+t*dx,z+t*dz,dx,dz)
   }
   // Visitor access beyond this unclassified building gate is unknown.
   // Stop the guide there without adding a physical barrier.
   visitorLimits={161:approach(161)}
   if(OWENS_CLOSED){
     const [upper,lower]=ZooPaths.crossings(data.paths[173][3],OWENS)
       .map(({i,x,z,dx,dz})=>limit(i,x,z,dx,dz))
     // Leave room to turn between the fountain and the upper gate.
     const fork={...approach(9,2.9),screen:true}
     visitorLimits[9]=fork
     visitorLimits[43]={...fork,i:0}
     visitorLimits[173]={...upper,lower,screen:true}
   }
 }
 return visitorLimits[id]||null
}
function owensClosed({x:cx,z:cz,ux,uz},fresh,id,sign=true){
 const half=data.paths[id][1]/2+.32,y=H(cx,cz)
 const x1=cx-ux*half,z1=cz-uz*half,x2=cx+ux*half,z2=cz+uz*half,ang=Math.atan2(-uz,ux)
 const low=Math.min(H(x1,z1),H(x2,z2),y)-.04,top=y+1.98
 const m=Q(scene,'#2f5a3c',cx,(low+top)/2,cz,half*2,top-low,.05);m.rotation.y=ang
 for(let k=0;k<=Math.ceil(half);k++){const f=k/Math.ceil(half),px=x1+(x2-x1)*f,pz=z1+(z2-z1)*f;L(scene,'#8a8f8c',[px,H(px,pz),pz],[px,top+.06,pz],.03)}
 // The fence is tile geometry. The signs and solid persist across visits.
 if(!fresh)return
 if(sign)placard(scene,cx+uz*.06,y+1.32,cz-ux*.06,1.56,.66,'#f2c230',
   [['Owens Aviary',.32,.32,'#222'],['Closed for renovation',.72,.21,'#222']],ang+Math.PI)
 // This is a closed work area with no public path overhead. A double
 // jump or spring shoes must not strand a player behind the screen.
 EarthMotion.wall(trailSolids,x1,z1,x2,z2,low-.5,Infinity)
}
function owensAviary(){
 const p=OWENS,post='#2f4a3a',c=p.slice(0,-1).reduce((r,v,_,a)=>r.map((s,j)=>s+v[j]/a.length),[0,0]),base=Math.max(...p.map(([x,z])=>H(x,z))),top=base+14,net=[]
 const fresh=!northDetails.has(p)
 northDetails.add(p)
 L(scene,post,[c[0],H(...c)-.2,c[1]],[c[0],top+4,c[1]],.3)
 for(let j=1;j<p.length;j++){const [x,z]=p[j-1],[u,v]=p[j],a=H(x,z)-.2,b=H(u,v)-.2
   L(scene,post,[x,a,z],[x,top,z],.18);L(scene,post,[x,top,z],[u,top,v],.1);L(scene,'#4d5650',[x,top,z],[c[0],top+4,c[1]],.06)
   net.push(x,a,z,u,b,v,u,top,v,x,a,z,u,top,v,x,top,z,x,top,z,u,top,v,c[0],top+4,c[1])
   const n=Math.ceil(Math.hypot(u-x,v-z)/1.5);let open=false;for(let k=0;k<=n;k++)if(nearest(x+(u-x)*k/n,z+(v-z)*k/n).d<2)open=true
   if(!open&&fresh)EarthMotion.wall(trailSolids,x,z,u,v,Math.min(a,b),top)
 }
 // Both portals intersect the same wall. Seal the lower one too, with
 // its sign up at the fork so nobody has to descend to discover it.
 const gate=visitorLimit(173)
 if(gate){
   owensClosed(gate,fresh,173)
   owensClosed(gate.lower,fresh,173,false)
   owensClosed(visitorLimit(9),fresh,9)
 }
 if(fresh&&!cpu){
   const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(net,3))
   scene.add(new T.Mesh(g,new T.MeshBasicMaterial({color:'#2e3532',transparent:true,opacity:.14,depthWrite:false,side:T.DoubleSide})))
 }
 const free=(x,z)=>inside(x,z,p)&&nearest(x,z).d>2.2,rock=['#7d776c','#8f877a']
 { let [x,z]=[-24,208];for(let i=0;i<30&&!free(x,z);i++){x=-30+R()*25;z=200+R()*45}
   const y=H(x,z);for(const [dx,dy,dz,s] of [[0,1,0,2.4],[1.3,2.3,.4,1.9],[-1.2,2.1,-.3,1.8],[.2,3.4,.2,1.5]])B(scene,rock[(dx>0)+0],x+dx,y+dy,z+dz,s,s*.8,s,round)
   Q(scene,'#eaf4f5',x,y+2.1,z+1.15,1.2,3.4,.1);B(scene,'#4f8c92',x,y+.07,z+2.8,2.3,.04,1.6,round)
   for(let k=0;k<20;k++){const px=-30+R()*26,pz=200+R()*40;if(!free(px,pz)||!free(px+3,pz)||!free(px,pz+2.5))continue;B(scene,'#4f8c92',px+1.5,H(px+1.5,pz+1.2)+.06,pz+1.2,4.5,.04,3.2,round);break} }
 for(let i=0;i<110;i++){const x=-33+R()*34,z=198+R()*53;if(!free(x,z))continue;const y=H(x,z),r=R()
   if(r<.2){const h=4+R()*5;L(scene,'#7a6a52',[x,y,z],[x,y+h,z],.18);for(let k=0;k<7;k++){const a=k*.9+R(),l=1.8+R()*.8;L(scene,pick(['#3f7d3a','#4b8a3f']),[x,y+h,z],[x+Math.cos(a)*l,y+h-.6,z+Math.sin(a)*l],.12,cone)}}
   else if(r<.6){for(let k=0;k<4;k++){const a=R()*6.3;B(scene,pick(['#2f6b34','#3f7f3a','#357a45']),x+Math.cos(a)*.6,y+.6+R()*.7,z+Math.sin(a)*.6,1.1,.08,.45,round).rotation.set(0,-a,.55)}}
   else for(let k=0;k<5;k++){const a=R()*6.3;L(scene,pick(['#4d8a3a','#5f9a43']),[x,y,z],[x+Math.cos(a)*.9,y+.5+R()*.4,z+Math.sin(a)*.9],.08,cone)}}
 if(OWENS_CLOSED)return
 const birds=[['#c8262a','#2b5fa8'],['#1f7a4b','#e8c535'],['#e8c535','#2b2b2b'],['#2b5fa8','#f0f0f0'],['#f08a2a','#2c2c2c']]
 for(let i=0;i<26;i++){const x=-32+R()*32,z=200+R()*50;if(!inside(x,z,p))continue
   const [body,wing]=pick(birds),y=i%3?H(x,z)+2+R()*10:H(x,z)+1.4,fa=R()*6.3
   if(i%3){actor(()=>aviaryBird(x,y,z,fa,body,wing),g=>flitter(g,p,top-1));continue}
   perchedBird(x,y,z,fa,body,wing,null,0)}
}

// The Allen's swamp monkey habitat (OpenStreetMap "Swamp Monkey") on Lower Park Way: a mesh-fenced yard with a
// pool and reeds, trees with climbing ropes, a troop of small olive-grey monkeys with long tails and a pair of otters. Guesses: the fence
// height, the pool, ropes and troop size.
const SWAMP_YARD=[[-185.5,367.3],[-192.9,362.2],[-202.5,369.4],[-206.2,374.3],[-209.4,379.4],[-209.3,386.9],[-206.9,392.7],[-201.7,397.5],[-196.7,397.9],[-192.9,399],[-188.7,398.1],[-185.1,391.6],[-182.4,387.4],[-188.7,382.8],[-189.3,373.5],[-185.5,367.3]]
function swampMonkey(x,y,z,a){
 const g=group(scene,x,y,z,a)
 B(g,'#7d7a5a',0,.32,0,.16,.2,.26,round);B(g,'#8a8664',0,.52,.18,.12,.12,.12,round);B(g,'#3d3a30',0,.5,.29,.06,.05,.04)
 for(const [lx,lz] of [[-.08,.12],[.08,.12],[-.08,-.12],[.08,-.12]])L(g,'#6c6a4e',[lx,.3,lz],[lx,0,lz],.035)
 L(g,'#6c6a4e',[0,.34,-.24],[0,.75,-.6],.025)
}
function swampMonkeys(){
 const p=SWAMP_YARD,c=[-196,382]
 for(let j=1;j<p.length;j++){const [x,z]=p[j-1],[u,v]=p[j],a=H(x,z),b=H(u,v)
   L(scene,'#3d443f',[x,a-.1,z],[x,a+3.2,z],.07);for(const h of [.05,1.1,2.2,3.15])L(scene,'#4b524d',[x,a+h,z],[u,b+h,v],.02)
   EarthMotion.wall(trailSolids,x,z,u,v,Math.min(a,b)-.5,Math.max(a,b)+3.2)}
 // A level pool on the flattest ground in the yard, beside the path. The first pool was a sheet lying on the slope.
 const pool={x:-193,z:369.5,r:3.8,mat:[-192.38,373.69]},path=nearest(pool.x,pool.z),toPath=Math.atan2(path.Z-pool.z,path.X-pool.x)
 pool.y=pond(pool.x,pool.z,pool.r,'#4f7f74')
 // Reeds stand on the far banks and leave the visitors' side open.
 for(let i=0;i<14;i++){const a=i/14*6.3,x=pool.x+Math.cos(a)*4.6,z=pool.z+Math.sin(a)*3.6,y=H(x,z),open=Math.cos(a-toPath)>.1||!insideBy(x,z,p,.3)
   for(let k=0;k<4;k++){const tip=[x+(R()-.5)*.5,y+1+R()*.6,z+(R()-.5)*.5];if(!open)L(scene,'#7e9a4a',[x,y,z],tip,.04,cone)}}
 const trees=[[-203,377],[-190,377],[-201,393.5]]
 for(const [x,z] of trees){const y=H(x,z);L(scene,'#6d5a45',[x,y,z],[x,y+5,z],.2);L(scene,'#6d5a45',[x,y+3,z],[x+1.6,y+4.2,z+.6],.1);B(scene,'#4f7a3a',x,y+5.6,z,2.6,1.4,2.6,round)}
 for(let k=0;k<3;k++){const [x,z]=trees[k],[u,v]=trees[(k+1)%3];L(scene,'#b9a27a',[x,H(x,z)+3.6,z],[u,H(u,v)+3.6,v],.04)}
 otterPair(pool)
 swampTroop(trees.map(([x,z])=>[x,H(x,z),z]),pool,(x,z)=>insideBy(x,z,p,1)&&Math.hypot(x-pool.x,(z-pool.z)/.8)>pool.r+.7&&Math.hypot(x-pool.mat[0],z-pool.mat[1])>1.2&&trees.every(([u,v])=>Math.hypot(x-u,z-v)>1))
}

// The African Marsh below Eagle Trail: a hedged lawn with a pond, reeds and a bleached dead tree, home to the white-breasted
// cormorant colony. The lawn, the clipped hedge and the pale snag come from aerial photos; the pond, the reeds and the fine
// netting are estimates. Sources are in habitats/african-marsh.md.
const MARSH_YARD=[[-244.6,424.2],[-247.4,428],[-250.3,431.6],[-252.9,435],[-254.6,438.6],[-255.3,442],[-251.5,445],[-246,444.8],[-241,443.2],[-239.2,438],[-240.4,432],[-242.2,427],[-244.6,424.2]]
const MARSH_POND={x:-248,z:437.6,a:4.1,b:2.6,ux:.62,uz:.785}
function marshEdge(k,q=1){const p=MARSH_POND,c=C(k)*p.a*q,s=S(k)*p.b*q*(1+.09*S(k*3+1));return [p.x+p.ux*c+p.uz*s,p.z+p.uz*c-p.ux*s]}
function africanMarsh(){
 const yard=MARSH_YARD,sh=new T.Shape(),n=36;let lvl=-99
 for(let i=0;i<n;i++)for(const q of [.35,.7,1])lvl=Math.max(lvl,H(...marshEdge(i/n*6.283,q)));lvl+=.05
 for(let i=0;i<n;i++){const [x,z]=marshEdge(i/n*6.283);i?sh.lineTo(x,-z):sh.moveTo(x,-z)}
 add(scene,new T.ShapeGeometry(sh).rotateX(-pi/2),'#4e6d5b',0,lvl,0,1,1,1)
 // A low muddy lip hides the water's edge where the ground dips.
 for(let i=0;i<n;i++){const [x,z]=marshEdge(i/n*6.283,1.05);B(scene,['#7a6f55','#6f644b','#83775c'][i%3],x,lvl-.09,z,.52+.1*(i%2),.12,.44+.08*(i%4),round)}
 // The clipped hedge runs along the visitors' side. A fine net keeps herons and egrets out.
 const top=Math.max(...yard.map(([x,z])=>H(x,z)))+4.6,net=[],post='#4a4f48'
 for(let j=1;j<yard.length;j++){const [x,z]=yard[j-1],[u,v]=yard[j],a=H(x,z),b=H(u,v)
   L(scene,post,[x,a-.2,z],[x,top,z],.035);L(scene,post,[x,top,z],[u,top,v],.018)
   net.push(x,a,z,u,b,v,u,top,v,x,a,z,u,top,v,x,top,z)
   EarthMotion.wall(trailSolids,x,z,u,v,Math.min(a,b)-.5,top)
   if(j>5)continue
   const len=Math.hypot(u-x,v-z),m=Math.ceil(len/.8);for(let k=0;k<m;k++){const X=x+(u-x)*(k+.5)/m+.45,Z=z+(v-z)*(k+.5)/m,h=group(scene,X,H(X,Z),Z,Math.atan2(u-x,v-z));Q(h,k%2?'#48652f':'#4d6b33',0,.22,0,.56,.62,len/m+.12)
     for(let q=0;q<9;q++)B(h,['#5c7d3c','#456029','#54743a'][q%3],-.27+.27*(q%3),.45+.05*(q%2),len/m*((q+.5)/9-.5),.13,.09,.13,round)}}
 if(!cpu)northNet(yard,net,false)
 // Reeds on the far side leave the view from the path open.
 for(let i=0;i<30;i++){const k=.35+i/30*2.5,[x,z]=marshEdge(k,1.1+.14*(i%3)),y=H(x,z);if(!insideBy(x,z,yard,.4)||Math.hypot(x+249.6,z-432.9)<1.1)continue
   for(let q=0;q<7;q++){const a=q*2.4+i,h=.8+.13*((i*3+q*5)%7);L(scene,['#5d8a35','#74a03f','#4d7a30','#8aa552'][(i+q)%4],[x+.16*C(a),y-.05,z+.16*S(a)],[x+.4*C(a),y+h,z+.4*S(a)],.022,cone)}}
 // The bleached snag, with a second pile of dead branches at the water's edge.
 const wood='#b9ae9e',pale='#cfc6b8',y=H(-242.4,437.4),low=H(-249.6,432.9)
 const at=[[-242.9,y+1.62,437.9],[-249.6,low+.62,432.9]]
 for(const [a,b,w] of [[[-242.3,y-.1,437.4],[-242.5,y+1.2,437.6],.13],[[-242.5,y+1.15,437.6],[-243.2,y+1.6,438.2],.075],[[-242.5,y+1.15,437.6],[-242.7,y+1.6,437.5],.07],[[-242.5,y+1.1,437.6],[-241.7,y+2.3,436.8],.08],[[-241.95,y+1.95,437.05],[-240.9,y+2.55,437.2],.05],[[-242.05,y+1.8,437.15],[-242.5,y+2.75,436.3],.045],[[-242.4,y+.7,437.5],[-243.9,y+1.05,436.7],.055],[[-243.2,y+1.6,438.2],[-243.8,y+2.2,438.9],.035],
   [[-250.4,low-.1,432.6],[-249.4,low+.6,433.1],.085],[[-248.9,low-.1,432.5],[-249.8,low+.6,433],.075],[[-249.3,low-.1,433.8],[-249.7,low+.6,432.6],.075],[[-249.5,low+.45,433],[-248.5,low+1.15,433.5],.04],[[-249.5,low+.4,433.1],[-250.2,low+.95,433.9],.035],
   [[-251.6,lvl-.15,435.5],[-250.2,lvl+.5,436.1],.085],[[-250.8,lvl+.2,435.85],[-250.5,lvl+.75,435.2],.035]])L(scene,(w*1000)%2?wood:pale,a,b,w)
 cormorantColony({nests:at,perch:[[-241.7,y+2.38,436.8,-1.9],[-250.35,lvl+.56,436.03,-2.4]],lvl,edge:marshEdge,
   // Pink's round: out over the pond to the lawn, and back in from the water side, clear of the dead branches.
   gift:{nest:1,out:[[-249.42,low+1.3,433.55],[-249.2,low+2,434.9],[-248.1,low+2.4,436.9],[-246.1,low+2.2,437.2],[-244.7,low+1.5,435.7],[-245.1,low+.6,434]],
     back:[[-246.5,low+.75,433.9],[-246.2,low+1.7,435.7],[-247.3,low+2.2,437.5],[-249,low+2.1,436.9],[-249.65,low+1.6,435.3],[-249.55,low+1.05,433.95]],
     spots:[[-246.9,432.6],[-246.5,433.1],[-247.4,432.1],[-246.3,432.2],[-247.2,433.2],[-246.8,431.8]]}})
}

// Golden lion tamarin, facing along a horizontal branch. Anchor the feet
// at its upper surface and drape the non-prehensile tail over one side.
const tamarinTailPath=[[0,0,0],[.045,-.015,-.044],[.077,-.071,-.065],[.083,-.188,-.06],[.074,-.282,-.031]]
function tamarinActor(x,y,z,brush='#c67928'){
 const g=group(scene,x,y,z,Math.PI/2),gold='#e89a32',mane='#f4b548',dark='#39251d'
 const body=g.userData.body=limb(g,0,0,0,b=>B(b,gold,0,.078,0,.042,.046,.091,round))
 g.userData.legs=[[-1,1],[1,1],[-1,-1],[1,-1]].map(([side,k])=>limb(body,side*.022,.081,k*.048,p=>{
   const joint=[side*.007,-.038,-k*.01]
   B(p,gold,0,-.012,0,.018,.028,.024)
   L(p,gold,[0,0,0],joint,.015);B(p,gold,...joint,.015)
   L(p,gold,joint,[0,-.072,k*.016],.01)
   B(p,'#a76429',0,-.078,k*.016+.008,.009,.006,.02)
   for(const i of [-1,0,1])B(p,'#6e381c',i*.005,-.081,k*.016+.024,.0028,.003,.008)
 }))
 g.userData.tail=limb(body,0,.079,-.077,t=>{
   const path=tamarinTailPath
   for(let i=1;i<path.length;i++){L(t,brush,path[i-1],path[i],.013-i*.001);B(t,brush,...path[i],.013-i*.001)}
 })
 g.userData.head=limb(body,0,.112,.081,h=>{
   B(h,mane,0,0,0,.049,.05,.041,round)
   for(let i=0;i<12;i++){
     const a=i*Math.PI/6
     B(h,i%2?mane:'#d7872f',.041*Math.cos(a),.042*Math.sin(a),.006,.013,.017,.021).rotation.z=a-Math.PI/2
   }
   B(h,dark,0,0,.026,.029,.032,.021,round)
   B(h,'#644038',0,-.012,.043,.015,.012,.012)
   for(const e of [-1,1]){
     B(h,'#17100e',e*.012,.006,.045,.006)
     B(h,'#ffdfad',e*.012,.008,.05,.0016)
   }
 })
 return g
}
function tamarinStep(u,distance){
 u.phase=(u.phase||0)+distance*2*Math.PI/.19
 const amp=distance>0?.48:0
 for(const [i,leg] of u.legs.entries())leg.rotation.x=amp*Math.sin(u.phase+(i===0||i===3?0:Math.PI))
 u.tail.rotation.x=amp*.12*Math.sin(u.phase)
 // The paw's contact point follows the surface of the 6 cm radius perch.
 const angle=u.legs[0].rotation.x
 u.body.position.y=.084*(Math.cos(angle)-1)+.041*Math.abs(Math.sin(angle))
}
// A pair of golden lion tamarins in two small trees by the aviary's south mesh, where the path comes closest. They run
// along the branches, leap between them, feel inside bromeliads for food and groom each other. Sources and guesses are in
// habitats/golden-lion-tamarin.md.
// The zoo's pair were told apart by their tails: Penny's was darker and Milo's more golden. A vine loops between the trees
// to a nest box on the left-hand trunk, where they go in at dusk; some evenings one of them stays out late.
const TAMARIN_AT=[-6.2,276.9]
// Each branch runs from its trunk (x along the mesh, height, z towards the path) to its tip.
const TAMARIN_BRANCH=[[0,1.75,.05,2,2.15,.62],[0,2.4,.05,-1.9,2.75,.6],[-3.3,2.05,.02,-2.2,2.4,.55],[3.5,3.2,0,1.3,3.35,.58],[3.5,2.35,0,2.4,2.65,.5],[-3.02,3.2,.34,1,3.5,.76,.42]]
const TAMARIN_VINE=5,TAMARIN_DOOR=[-3.08,3.2,.3,.61]
// Leaps join [branch, how far along] to [branch, how far along].
const TAMARIN_LEAP=[[2,.93,1,.95],[1,.22,3,.95],[3,.5,4,.55],[4,.93,0,.93],[0,.3,1,.4],[1,.93,5,.4],[3,.9,5,.96]]
const TAMARIN_PLANT=[[0,.6],[1,.66],[2,.45],[3,.72],[4,.3]]
function tamarinDark(){const c=habitatClock(),sp=c.sun;return sp&&isFinite(sp.alt)?sp.alt<.1:c.hour>=17||c.hour<7}
function tamarinTrees(cx,cz){
 const base=H(cx,cz),dot=.045
 for(const u of [-3.3,0,3.5]){
   const y=H(cx+u,cz);L(scene,'#6a5743',[cx+u,y-.1,cz],[cx+u,base+4.6,cz],.1)
   for(let k=0;k<9;k++){const a=k*.698+u,l=1.15+.2*Math.sin(k*2+u);L(scene,k%2?'#3f7d3a':'#4b8a3f',[cx+u,base+4.55,cz],[cx+u+Math.cos(a)*l,base+4.5+.25*Math.sin(k*3),cz+Math.sin(a)*l],.13,cone)}}
 const at=(b,q)=>{const m=TAMARIN_BRANCH[b];return new V(cx+m[0]+(m[3]-m[0])*q,base+m[1]+(m[4]-m[1])*q-4*(m[6]||0)*q*(1-q),cz+m[2]+(m[5]-m[2])*q)}
 const long=TAMARIN_BRANCH.map((_,b)=>at(b,0).distanceTo(at(b,1)))
 TAMARIN_BRANCH.forEach((_,b)=>{if(b===TAMARIN_VINE)return;const a=at(b,0),q=at(b,1);L(scene,'#75604a',a.toArray(),q.toArray(),dot);B(scene,'#75604a',...q.toArray(),dot)})
 for(const [b,q] of TAMARIN_PLANT){
   // A bromeliad: a rosette of strap leaves with a red heart, rooted on the side of the branch facing the path.
   const c=at(b,q);c.z+=.1;c.y-=.01
   for(let k=0;k<13;k++){const a=k*2.4,l=.1+.1*k/13;L(scene,k%3?'#5f9a45':'#7fb255',[c.x,c.y,c.z],[c.x+Math.cos(a)*l,c.y+.17-.09*k/13,c.z+.03+Math.sin(a)*l],.021,cone)}
   for(let k=0;k<5;k++){const a=k*1.257;L(scene,'#c8352b',[c.x,c.y+.02,c.z],[c.x+Math.cos(a)*.045,c.y+.13,c.z+Math.sin(a)*.045],.015,cone)}
 }
 // The vine sags between its ends, then climbs on into the crown. The nest box hangs on the trunk, its door turned to the path.
 const strand=(a,b,w)=>L(scene,'#5f6b35',a,b,w),V0=TAMARIN_VINE,thin=.027
 for(let k=0;k<16;k++)strand(at(V0,k/16).toArray(),at(V0,(k+1)/16).toArray(),thin)
 {const a=at(V0,0),b=at(V0,1),up=new T.CatmullRomCurve3([b,new V(cx+1.18,base+3.95,cz+.62),new V(cx+.7,base+4.45,cz+.32),new V(cx+.05,base+4.55,cz+.05)]).getPoints(9).map(q=>q.toArray());for(let k=1;k<10;k++)strand(up[k-1],up[k],.024);strand([a.x,a.y,a.z],[cx-3.27,base+3.02,cz+.12],.024)
  for(let k=0;k<11;k++){const p=at(V0,.07+k*.085),d=k%3?.05:.2;if(d>.1)strand([p.x,p.y,p.z],[p.x+.02,p.y-d,p.z+.03],.007);B(scene,k%2?'#4f8a3c':'#6a9c47',p.x+.02,p.y-d-.03,p.z+.04,.035,.055,.012,round).rotation.set(.4,k,.3)}}
 const [doorX,doorY,doorZ,doorA]=TAMARIN_DOOR,out=[Math.cos(doorA),Math.sin(doorA)],den=d=>new V(cx+doorX+out[0]*d,base+doorY+thin-.003,cz+doorZ+out[1]*d)
 {const q=den(-.2),box=group(scene,q.x,q.y+.05,q.z,Math.PI/2-doorA);Q(box,'#8d6b46',0,0,0,.27,.42,.38);Q(box,'#6f5236',0,.225,.02,.33,.035,.46)
  for(const y of [-.12,.02,.15])Q(box,'#7a5b3a',0,y,.191,.27,.008,.004)
  B(box,'#4d3823',0,.035,.19,.083,.083,.006,round);B(box,'#15100c',0,.035,.194,.07,.07,.006,round)}
 const night={dark:null,late:-1,left:0},pair=[],groom={next:35+Math.random()*30,on:null}
 const stand=(b,q)=>{const p=at(b,q);p.y+=(b===TAMARIN_VINE?thin:dot)-.003;return p}
 // The shortest way from one branch to another, as a list of leaps.
 const route=(from,to)=>{
   const seen=new Set([from]),line=[[from,[]]]
   while(line.length){const [b,way]=line.shift();if(b===to)return way
     for(const [a,p,c,q] of TAMARIN_LEAP)for(const [u,v,w,x] of [[a,p,c,q],[c,q,a,p]])if(u===b&&!seen.has(w)){seen.add(w);line.push([w,[...way,[v,w,x]]])}}
   return []}
 for(let i=0;i<2;i++){const b0=i?3:1
   actor(()=>{const p=stand(b0,.8);return tamarinActor(p.x,p.y,p.z,i?'#e2952f':'#83471f')},g=>{
     const o={i,g,b:b0,q:.8,hold:b0,act:'look',left:1+Math.random()*3,way:[],goal:null,yaw:0,look:0,lx:0,ly:0},u=g.userData
     g.userData.species='golden lion tamarin';g.userData.name=i?'Milo':'Penny';pair[i]=o
     const heading=(b,d)=>{const m=TAMARIN_BRANCH[b];return Math.atan2((m[3]-m[0])*d,(m[5]-m[2])*d)}
     const slope=(b,d,q=0)=>-Math.atan2((TAMARIN_BRANCH[b][4]-TAMARIN_BRANCH[b][1]-4*(TAMARIN_BRANCH[b][6]||0)*(1-2*q))*d,Math.hypot(TAMARIN_BRANCH[b][3]-TAMARIN_BRANCH[b][0],TAMARIN_BRANCH[b][5]-TAMARIN_BRANCH[b][2]))
     o.dir=1;o.yaw=g.rotation.y=heading(b0,1);g.rotation.x=slope(b0,1)
     const free=b=>pair.every(m=>m===o||(m.b!==b&&m.hold!==b))||(groom.on&&groom.on.from===i&&groom.on.b===b)
     // How near a spot is to the other one's leap, from the crouch to the landing.
     const flight=(m,x)=>{let d=9;const p=new V();for(let k=0;k<=10;k++){p.lerpVectors(m.from,m.to,k/10);p.y+=m.rise*.4*k*(1-k/10);d=Math.min(d,p.distanceTo(x))}return d}
     const go=(b,q,then)=>{o.way=route(o.b,b);o.goal={b,q,then};o.act='run'}
     const choose=()=>{
       if(night.dark&&!(night.late===i&&night.left>0)){if(free(TAMARIN_VINE)||o.b===TAMARIN_VINE)return go(TAMARIN_VINE,.015,'den')}
       // A dash along the whole vine.
       else if(Math.random()<.16&&(free(TAMARIN_VINE)||o.b===TAMARIN_VINE)){const w=route(o.b,TAMARIN_VINE);return go(TAMARIN_VINE,(w.length?w.at(-1)[2]:o.q)>.5?.07:.93,'look')}
       const v=Math.random()
       if(v<.62){const [b,q]=TAMARIN_PLANT[Math.floor(Math.random()*TAMARIN_PLANT.length)];if(free(b)||b===o.b)return go(b,q,'probe')}
       const b=Math.floor(Math.random()*TAMARIN_VINE)
       if(free(b)||b===o.b)go(b,.25+Math.random()*.6,'look');else{o.act='look';o.left=1+Math.random()*2}}
     return (a,t,dt)=>{
       const mate=pair[1-i],e=Math.min(1,dt*12),turn=(want,rate=10)=>{const off=wrapA(want-g.rotation.y);g.rotation.y+=Math.max(-rate*dt,Math.min(rate*dt,off));return Math.abs(off)}
       const pose=(l,x,z=0)=>{const q=u.legs[l].rotation;q.x+=(x-q.x)*e;q.z+=(z-q.z)*e}
       const face=(x,y)=>{u.head.rotation.x+=(x-u.head.rotation.x)*e;u.head.rotation.y+=(y-u.head.rotation.y)*e}
       const settle=(y=0,x=0,z=0)=>{u.body.position.y+=(y-u.body.position.y)*e;u.body.rotation.x+=(x-u.body.rotation.x)*e;u.body.rotation.z+=(z-u.body.rotation.z)*e}
       u.tail.rotation.x+=(-u.tail.rotation.x)*e
       if(i===0){
         const d=tamarinDark();if(night.dark===null&&d)for(const m of pair)Object.assign(m,{act:'den',b:-1,hold:-1,k:1,left:5+Math.random()*50})
         if(d&&night.dark===false){night.late=Math.random()<.6?Math.floor(Math.random()*2):-1;night.left=100+Math.random()*200}
         night.dark=d;if(d)night.left-=dt}
       if(o.act==='den'){
         // In through the round door, asleep out of sight, and out again head first in the morning.
         tamarinStep(u,0);const inn=o.b===TAMARIN_VINE
         if(inn&&!o.out){
           const off=turn(Math.atan2(-out[0],-out[1]),7);g.rotation.x+=(0-g.rotation.x)*e;if(off<.2||o.k>0){o.k=Math.min(1,(o.k||0)+dt*1.1);tamarinStep(u,.36*dt*1.1)}
           g.position.lerpVectors(stand(TAMARIN_VINE,.015),den(-.24),o.k);u.tail.rotation.x=.9*Math.sin(Math.PI*Math.min(1,o.k*.9));face(.1,0)
           if(o.k>=1){o.b=o.hold=-1;o.left=5+Math.random()*50}
           return}
         if(!o.out){a.hidden=true;u.den=true;g.position.copy(den(-.24));if(!night.dark&&(o.left-=dt)<=0&&free(TAMARIN_VINE)){o.out=true;o.peek=2+Math.random()*4;o.b=o.hold=TAMARIN_VINE;o.k=1;g.rotation.set(0,Math.atan2(out[0],out[1]),0);u.tail.rotation.x=0}
           return}
         a.hidden=false;u.den=false
         // A look round from the doorway before it comes out.
         const wait=o.k<=.57&&o.peek>0;if(wait)o.peek-=dt;else{o.k=Math.max(0,o.k-dt*.8);tamarinStep(u,.36*dt*.8)}
         g.position.lerpVectors(stand(TAMARIN_VINE,.015),den(-.24),o.k);face(-.1,(wait?.75:.3)*Math.sin(o.peek*2.1));u.tail.rotation.x=.9*o.k
         if(o.k<=0){o.out=false;o.q=.015;o.dir=1;o.act='look';o.left=1+Math.random()*3}
         return}
       if(i===0&&mate&&!groom.on&&(groom.next-=dt)<=0&&o.act==='look'&&mate.act==='look'){
         // One stays where it is and the other comes over to sit beside it.
         const room=(host,guest)=>{const w=route(guest.b,host.b);return host.b!==TAMARIN_VINE&&host.q>.3&&host.q<.85&&Math.abs((w.length?w.at(-1)[2]:guest.q)-host.q)*long[host.b]>.23}
         const by=room(o,mate)?0:room(mate,o)?1:-1
         if(by>=0){const m=pair[by];groom.on={b:m.b,to:by,from:1-by,k:0,swapped:false,left:14+Math.random()*10};m.act='groomed';pair[1-by].act='come'}else groom.next=3}
       const G=groom.on
       if(o.act==='come'&&G){const w=route(o.b,G.b),entry=w.length?w.at(-1)[2]:o.q,m=pair[G.to];G.side=entry>m.q?1:-1;go(G.b,m.q+G.side*.215/long[G.b],'groom')}
       if(o.act==='run'){
         settle();pose(0,u.legs[0].rotation.x);pose(1,u.legs[1].rotation.x)
         const hop=o.way[0],to=hop?hop[0]:o.goal.q,d=(to-o.q)*long[o.b]
         if(Math.abs(d)>.004){
           o.dir=Math.sign(d)
           // There is no passing on a branch.
           const gap=mate&&mate.b===o.b?(mate.q-o.q)*long[o.b]:9
           if(gap*o.dir>0&&Math.abs(gap)<.205){
             // Face to face with the way off between them: after a few tries one backs up to make room.
             const back=o.q-o.dir*.3/long[o.b];if(o.goal.then!=='groom'&&(o.jam=(o.jam||0)+1)>2&&back>.04&&back<.96){o.jam=0;o.way=[];o.goal={b:o.b,q:back,then:'look'};return}
             o.act=o.goal.then==='groom'?'groom':'look';o.left=.8+Math.random()*2;return}
           const off=turn(heading(o.b,o.dir))
           if(off<.5){const v=Math.sign(d)*Math.min(Math.abs(d),1.15*dt)
             // Don't walk into the way of one that is about to leap.
             if(mate&&mate.act==='leap'){const n=flight(mate,stand(o.b,o.q+v/long[o.b]));if(n<.18&&n<flight(mate,g.position)){tamarinStep(u,0);return}}
             o.q+=v/long[o.b];tamarinStep(u,Math.abs(v))}else tamarinStep(u,0)
           g.rotation.x+=(slope(o.b,o.dir,o.q)-g.rotation.x)*e;g.position.copy(stand(o.b,o.q));face(-.05,0);return}
         tamarinStep(u,0)
         if(hop){
           // Wait for the branch to be free and the way there to be clear of the other one.
           const from=stand(o.b,o.q),to=stand(hop[1],hop[2]),dist=from.distanceTo(to),rise=.1+.09*dist,p=new V()
           // One already close behind doesn't hold it back, as long as the leap leads away.
           const room=Math.min(.17,from.distanceTo(mate.g.position)-.003);let open=free(hop[1])&&mate.act!=='leap';for(let k=0;k<=10&&open;k++){p.lerpVectors(from,to,k/10);p.y+=rise*.4*k*(1-k/10);if(p.distanceTo(mate.g.position)<room)open=false}
           if(!open){o.wait=(o.wait||0)+dt;face(-.1,.5*Math.sin(t*2));if(o.wait>3){o.wait=0;o.act='look';o.left=.5+Math.random();if(o.goal.then==='groom'){groom.on=null;groom.next=12;mate.act='look';mate.left=.5}}return}
           o.wait=o.jam=0;o.hold=hop[1];o.from=from;o.to=to;o.span=.24+dist*.17;o.act='leap';o.k=-.35;o.rise=rise;return}
         o.act=o.goal.then;o.left=o.act==='probe'?6+Math.random()*7:1.5+Math.random()*4;o.k=0;return}
       if(o.act==='leap'){
         const dx=o.to.x-o.from.x,dz=o.to.z-o.from.z,dy=o.to.y-o.from.y;o.k+=dt;turn(Math.atan2(dx,dz),14)
         if(o.k<0){settle(-.03,.12);for(let l=0;l<4;l++)pose(l,l<2?-.35:.5);face(-.3,0);return}
         const q=Math.min(1,o.k/o.span);g.position.lerpVectors(o.from,o.to,q);g.position.y+=o.rise*4*q*(1-q)
         const vy=dy+o.rise*4*(1-2*q);g.rotation.x+=(-Math.atan2(vy,Math.hypot(dx,dz))*.8-g.rotation.x)*e
         settle();for(let l=0;l<4;l++)pose(l,l<2?-1.25:q<.6?1.15:-.7);face(-.15,0);u.tail.rotation.x=.9*Math.sin(Math.PI*q)
         if(q>=1){const hop=o.way.shift();o.b=hop[1];o.q=hop[2];o.act='run'}return}
       // Settled on a branch from here on.
       g.position.copy(stand(o.b,o.q))
       if((o.act==='groom'||o.act==='groomed')&&G){
         if(o.act==='groom')G.ready=true
         // The one being groomed faces away from the other. They change places in the middle.
         const side=G.side||0,away=G.swapped?side:-side;if(side)o.dir=away;turn(heading(o.b,o.dir),6);g.rotation.x+=(slope(o.b,o.dir,o.q)-g.rotation.x)*e
         const active=G.swapped?o.act==='groomed':o.act==='groom'
         if(!G.ready){settle();for(let l=0;l<4;l++)pose(l,0);face(0,.6*Math.sin(t*.9+i))}
         else if(active){const c=Math.sin(t*9+i);settle(-.012,-.22);pose(0,-1.05+.28*c);pose(1,-1.05-.28*c);pose(2,.12);pose(3,.12);face(.42+.06*c,.18*Math.sin(t*1.3))}
         else{settle(-.047,0,.12*Math.sin(t*.35));pose(0,-1.25);pose(1,-1.25);pose(2,1.2);pose(3,1.2);face(.12,.25*Math.sin(t*.35))}
         if(o.act==='groomed'&&G.ready){G.k+=dt;if(G.k>G.left){if(!G.swapped){G.swapped=true;G.k=0}else{groom.on=null;groom.next=70+Math.random()*60;for(const m of pair){m.act='look';m.left=1+Math.random()*3}}}}
         return}
       turn(heading(o.b,o.dir),6);g.rotation.x+=(slope(o.b,o.dir,o.q)-g.rotation.x)*e
       o.left-=dt
       if(o.act==='probe'){
         // One arm goes deep into the leaves and feels about. Then the hand comes to the mouth.
         o.k+=dt;const side=-Math.sin(g.rotation.y)>0?1:-1,near=side>0?1:0,eat=o.k%4.2>2.9,c=Math.sin(t*(eat?13:8))
         settle(0,eat?-.2:.06,eat?0:-.2*side)
         pose(near,eat?-1.95+.1*c:-.35+.25*c,eat?-.25*side:side*(1.2+.12*Math.sin(t*5)));pose(1-near,eat?-1.95-.1*c:0,eat?.25*side:0);pose(2,0);pose(3,0)
         face(eat?.3+.07*c:.38,eat?0:side*(.95+.1*Math.sin(t*2.2)))
       }else{
         settle();for(let l=0;l<4;l++)pose(l,0)
         if((o.look-=dt)<=0){o.look=.3+Math.random()*1.2;o.ly=(Math.random()-.5)*2.2;o.lx=(Math.random()-.5)*.6}
         face(o.lx,o.ly)}
       if(o.left<=0)choose()
     }
   })
 }
}
// Parker Aviary (OpenStreetMap 1430020594; Wikipedia: a walk-through aviary of South American birds - Andean
// cock-of-the-rocks, motmots, macaws, oropendolas, Inca terns, toucans, teals, sunbitterns - and golden lion tamarins).
// The mapped box becomes a dark-green mesh aviary with a flat top, plants, a small pond, birds and tamarins. Guesses: the
// height (10 m), the frame, the pond, which birds sit where.
function parkerAviary([p]){
 const post='#2f4a3a',base=Math.max(...p.map(([x,z])=>H(x,z))),top=base+10,net=[]
 const fresh=!northDetails.has(p)
 northDetails.add(p)
 for(let j=1;j<p.length;j++){const [x,z]=p[j-1],[u,v]=p[j],a=H(x,z)-.2,b=H(u,v)-.2,n=Math.ceil(Math.hypot(u-x,v-z)/4)
   for(let k=0;k<n;k++){const X=x+(u-x)*k/n,Z=z+(v-z)*k/n;L(scene,post,[X,H(X,Z)-.2,Z],[X,top,Z],.14)}
   L(scene,post,[x,top,z],[u,top,v],.12);net.push(x,a,z,u,b,v,u,top,v,x,a,z,u,top,v,x,top,z)
   let open=false;for(let k=0;k<=n*2;k++)if(nearest(x+(u-x)*k/n/2,z+(v-z)*k/n/2).d<2)open=true
   if(!open&&fresh)EarthMotion.wall(trailSolids,x,z,u,v,Math.min(a,b),top)}
 const [a,b,c]=[p[0],p[1],p[2]];net.push(a[0],top,a[1],b[0],top,b[1],c[0],top,c[1],a[0],top,a[1],c[0],top,c[1],p[3][0],top,p[3][1])
 for(let t=.25;t<1;t+=.25){L(scene,post,[a[0]+(b[0]-a[0])*t,top,a[1]+(b[1]-a[1])*t],[p[3][0]+(c[0]-p[3][0])*t,top,p[3][1]+(c[1]-p[3][1])*t],.08)}
 if(fresh&&!cpu){
   const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(net,3))
   scene.add(new T.Mesh(g,new T.MeshBasicMaterial({color:'#24382c',transparent:true,opacity:.16,depthWrite:false,side:T.DoubleSide})))
 }
 const free=(x,z)=>inside(x,z,p)&&nearest(x,z).d>2
 B(scene,'#4f8c92',-15,H(-15,272)+.06,272,3.2,.04,2.2,round)
 for(let i=0;i<70;i++){const x=-21+R()*22,z=252+R()*26;if(!free(x,z))continue;const y=H(x,z),r=R()
   if(r<.25){const h=3+R()*4;L(scene,'#7a6a52',[x,y,z],[x,y+h,z],.16);for(let k=0;k<6;k++){const an=k*1.05+R(),l=1.6+R()*.6;L(scene,pick(['#3f7d3a','#4b8a3f']),[x,y+h,z],[x+Math.cos(an)*l,y+h-.5,z+Math.sin(an)*l],.11,cone)}}
   else for(let k=0;k<4;k++){const an=R()*6.3;B(scene,pick(['#2f6b34','#3f7f3a']),x+Math.cos(an)*.6,y+.6+R()*.6,z+Math.sin(an)*.6,1,.08,.42,round).rotation.set(0,-an,.55)}}
 const kinds=[['#1c1c1c','#f08a2a',.5],['#2b5fa8','#e3c23a',.2],['#f06a1a','#f06a1a',.08],['#3d7a3f','#2b5fa8',.1],['#6b3a1e','#e8c535',.12]]
 for(let i=0;i<20;i++){const x=-20+R()*20,z=253+R()*24;if(!inside(x,z,p))continue
   const [body,bill,bl]=kinds[i%5],kind=['toucan','macaw','rock','motmot','oropendola'][i%5],y=H(x,z)+(i%2?2+R()*6:1.4),fa=R()*6.3
   if(i%2){actor(()=>aviaryBird(x,y,z,fa,body,body,bill,bl,false,kind),g=>flitter(g,p,top-1));continue}
   perchedBird(x,y,z,fa,body,body,bill,bl,kind)}
 tamarinTrees(TAMARIN_AT[0],TAMARIN_AT[1])
 motmotBank(-12,277,.5,-13.1,277.7)
 rockLek(-7.5,H(-7.5,278.15)+1.6,278.15)
 toucanPair(-16.2,H(-16.2,277.3)+2.05,277.3)
 oropendolaColony(-19.1,276.3)
 scarletMacaws(-5,H(-5,278.7)+2.15,278.7)
 capuchinCall(-2,H(-2,278.2)+1.55,278.2)
}

// Elephant Odyssey's lion and jaguar habitats either side of its building (block 18), from OpenStreetMap's "Lion" and
// "Jaguar" outlines. Lions: a grassy rise with a rock outcrop to lie on, a shade tree and three lions (a maned male, two
// females). Jaguar: rocks, a pool, a leaning tree and one spotted jaguar. Both get see-through glass with a low wall where a
// path runs alongside and a high rock-and-wire back edge elsewhere. Guesses: everything inside the outlines.
const LION_YARD=[[-208.5,167.4],[-207.6,172.2],[-202.1,184.2],[-195.6,187.2],[-190.5,174.2],[-196.4,162.2],[-200.2,163.2],[-208.5,167.4]]
const JAGUAR_YARD=[[-220.3,133.4],[-221.9,144.3],[-217.8,151.7],[-215,153.7],[-204.2,147.9],[-206.3,145.2],[-211.1,135.4],[-218,133.8],[-220.3,133.4]]
// Rails and glazing persist across tile rebuilds. Some callers redensify
// the outline on each visit, so use the coordinates as the stable key.
const yardWindows=new Set()
function catYard(p){
 const key=JSON.stringify(p),first=!yardWindows.has(key)
 yardWindows.add(key)
 const pane=[],rock=['#a8977c','#b9a88c']
 for(let j=1;j<p.length;j++){const [x,z]=p[j-1],[u,v]=p[j],a=H(x,z),b=H(u,v),near=nearest((x+u)/2,(z+v)/2).d<5
   if(near){
     // Follow the sloped pane instead of leaving a step across the sight line.
     const base=new T.BoxGeometry(.35,.75,Math.hypot(u-x,v-z)),pos=base.attributes.position
     for(let k=0;k<pos.count;k++)pos.setY(k,pos.getY(k)+(pos.getZ(k)<0?a:b)+.225)
     base.computeVertexNormals()
     add(scene,base,'#9c8b72',(x+u)/2,0,(z+v)/2,1,1,1).rotation.y=Math.atan2(u-x,v-z)
     pane.push(x,a+.6,z,u,b+.6,v,u,b+2.8,v,x,a+.6,z,u,b+2.8,v,x,a+2.8,z);L(scene,'#3a3530',[x,a+.6,z],[x,a+2.9,z],.07);L(scene,'#3a3530',[x,a+2.85,z],[u,b+2.85,v],.05)}
   else{const n=Math.ceil(Math.hypot(u-x,v-z)/1.6);for(let k=0;k<n;k++){const t=(k+.5)/n,X=x+(u-x)*t,Z=z+(v-z)*t;B(scene,rock[k%2],X,H(X,Z)+.35,Z,1.2,.75,1.1,round)}
     L(scene,'#3d443f',[x,a,z],[x,a+4.2,z],.07);L(scene,'#4b524d',[x,a+4,z],[u,b+4,v],.025)}
   if(first)EarthMotion.wall(trailSolids,x,z,u,v,Math.min(a,b)-.5,Math.max(a,b)+(near?2.9:4.2))}
 if(first&&pane.length&&!cpu){
   const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pane,3))
   scene.add(new T.Mesh(g,new T.MeshBasicMaterial({color:'#bededc',transparent:true,opacity:.095,depthWrite:false,side:T.DoubleSide})))
 }
 const xs=p.map(q=>q[0]),zs=p.map(q=>q[1])
 for(let i=0;i<70;i++){const x=Math.min(...xs)+R()*(Math.max(...xs)-Math.min(...xs)),z=Math.min(...zs)+R()*(Math.max(...zs)-Math.min(...zs));if(!inside(x,z,p))continue;const y=H(x,z)
   for(let k=0;k<3;k++)L(scene,pick(['#b9a764','#a8a25a','#86a446']),[x,y,z],[x+(R()-.5)*.6,y+.6+R()*.5,z+(R()-.5)*.6],.05,cone)}
}
function elephantOdysseyCats(){
 catYard(LION_YARD);catYard(JAGUAR_YARD)
 const rock=['#a8977c','#b9a88c','#978870']
 { const [x,z]=[-198,175],y=H(x,z);for(const [dx,dy,dz,s] of [[0,.6,0,3],[1.8,.4,1.4,2.2],[-1.6,.3,-1.2,2]])B(scene,rock[(dx>0)+0],x+dx,y+dy,z+dz,s,s*.45,s*.8,round)
   const tx=-204,tz=178,ty=H(tx,tz);L(scene,'#5b4636',[tx,ty,tz],[tx+.3,ty+4,tz],.25);B(scene,'#5e7a3a',tx+.3,ty+4.6,tz,4,.7,3.4,round) }
 { const [x,z]=[-214,140],y=H(x,z);for(const [dx,dy,dz,s] of [[0,.7,0,2.6],[1.4,1.4,.8,1.8],[-1.5,.4,1.6,1.9]])B(scene,rock[2],x+dx,y+dy,z+dz,s,s*.6,s,round)
   B(scene,'#4f8c92',-210.5,H(-210.5,146)+.06,146,2.6,.04,2,round)
   L(scene,'#6b5240',[-217,H(-217,147),147],[-213.5,H(-217,147)+4.2,145],.22)
  }
}

// Areas that aren't tied to a mapped block: [x,z,build] - built with the 40 m tile that holds (x,z).
const AREA_HOOKS=[]
// Keep these yards in the same map tiles as their residents, including
// on devices with the shorter viewing distance.
AREA_HOOKS.push([8,388,tigerTrail],[-60,354,bonoboHabitat],[-247,436,africanMarsh])

// Walkthrough X5ABcCKzKnE, 1:00:31–1:01:44. The entry spans the first
// straight segment of path 33, clear of the public street and standby lane.
// Dimensions and the extent of rail and glazing are estimated. Keep boards,
// transparent panes and solid registrations singletons across tile reloads.
const northDetails=new Set()
function ridgeEntry(){
 const x=-162,z=324.88,a=1.427,y=H(x,z),g=group(scene,x,y,z,a),fresh=!northDetails.has('gate')
 northDetails.add('gate')
 // HG 1:00:30–1:00:36. Two square lanterns hang just inside the masonry
 // opening. The shade umbrella sits on the left outside the entry.
 function lamp(parent,x,y,z){
   Q(parent,'#3a382e',x,y+.18,z,.32,.07,.32)
   Q(parent,'#463f30',x,y-.19,z,.25,.1,.25)
   Q(parent,'#fff2d1',x,y,z,.222,.32,.222)
   for(const i of [-.115,.115])for(const j of [-.115,.115])Q(parent,'#463f30',x+i,y,z+j,.022,.33,.022)
 }
 const shadeX=-163.61,shadeZ=328.51,base=H(shadeX,shadeZ)
 parasol(group(scene,shadeX,base,shadeZ),0,2.78,0,1.69,'#f3e2c5')
 if(fresh)EarthMotion.addPackSolid(trailSolids,shadeX,shadeZ,.17,base-.18,base+2.79)
 for(const side of [-1,1]){
   const dx=side*2.05
   for(let j=0;j<13;j++)Q(g,j%2?'#adab92':'#bcb396',dx,.215*j-.06,0,.87,.21,.77)
   Q(g,'#73984e',dx,1.65,.41,.79,2.31,.1)
   Q(g,'#284f35',dx,1.61,.475,.68,2.2,.045)
   Q(g,'#463f30',side*1.44,2.54,-.06,.024,.13,.024)
   lamp(g,side*1.44,2.31,-.06)
   if(fresh){
     const p=g.localToWorld(new V(dx,0,0))
     EarthMotion.addPackOBB(trailSolids,p.x,p.z,-a,-.44,.44,-.39,.51,y-.3,y+3)
     const words=side<0?'欢迎您':'熊猫岭'
     const title=side<0?'WELCOME TO':'PANDA RIDGE'
     placard(g,dx,1.62,.507,.66,2.1,'#284f35',[[title,.076,.057,'#dce9a5'],...[...words].map((c,i)=>[c,.265+i*.27,.195,'#f6efd1','normal'])])
   }
 }
 Q(g,'#73984e',0,2.79,0,5.05,.48,.85)
 Q(g,'#214c32',0,3.18,0,5.1,.65,.85)
 B(g,'#214c32',0,3.45,0,1.67,.67,.41,round)
 if(fresh){
   placard(g,0,3.18,.445,4.86,.65,'#214c32',[['PANDA      RIDGE',.53,.71,'#fff4dc']])
   placard(g,0,3.78,.448,1.48,.26,'#ede5b9',[['Denny Sanford',.5,.66,'#26382b']])
   placard(g,0,2.77,.44,1.44,.27,'#e3dfb4',[['San Diego Zoo',.52,.6,'#274b2b']])
 }
 // A simple bear portrait between the two words.
 for(const s of [-1,1])B(g,'#24221c',.14*s,3.52,.49,.077,.082,.038)
 B(g,'#fff5df',0,3.38,.505,.225,.19,.045)
 for(const s of [-1,1])B(g,'#24221c',.087*s,3.39,.549,.046,.064,.009).rotation.z=.37*s
 B(g,'#24221c',0,3.315,.55,.039,.023,.01)

 // The surveyed path bends south before turning north along the bamboo.
 // Offset each edge independently so the palms and rail don't cut the bend.
 const left=[[-162.5,326.56],[-163.48,326.42],[-165.2,326.87],[-167.34,327.43],[-169.3,327.75],[-171.02,328.06]]
 const right=[[-160.56,323.4],[-162.5,323.12],[-163.38,323.02],[-165.12,323.42],[-167.35,324],[-169.31,324.36],[-171.02,324.59]]
 for(const edge of [left,right]){
   for(let i=0;i<edge.length;i++){
     const [X,Z]=edge[i],h=H(X,Z)
     L(scene,'#d9a232',[X,h-.15,Z],[X,h+1.1,Z],.055)
     if(!i)continue
     const [u,v]=edge[i-1],b=H(u,v)
     for(const level of [.26,.52,.78,1])L(scene,'#bab9ac',[u,b+level,v],[X,h+level,Z],level===1?.029:.009)
     if(fresh)EarthMotion.wall(trailSolids,u,v,X,Z,Math.min(b,h)-.12,Math.max(b,h)+1.12,.05)
     if(edge===right&&i>=3){
       const slant=Math.atan2(u-X,v-Z),len=Math.hypot(u-X,v-Z)
       const w=group(scene,(u+X)/2,(h+b)/2,(v+Z)/2,slant)
       Q(w,'#726e59',.35,.34,0,.42,1.24,len+.08)
       for(let j=0;j<4;j++)for(let k=0;k<4;k++)Q(w,['#8f8b76','#797969','#989581'][(j+k*2)%3],.13,.09+.24*j,len*((k+.5)/4-.5),.08,.227,len/4-.012)
       Q(w,'#a69e82',.32,.99,0,.55,.095,len+.08)
     }
   }
 }
 // Tall thin culms and small sprays beneath a branching canopy. Place
 // vegetation off both public paths, especially by the switchback.
 for(const [X,Z,h] of [[-163.7,321.61,5.1],[-165.8,322.76,4.25],[-170.1,323.43,4.2],[-167.33,328.74,4.8]]){
   const b=H(X,Z),bark='#584932'
   L(scene,bark,[X,b-.24,Z],[X,b+2.25,Z],.19)
   for(let j=0;j<9;j++){
     const t=j*2.4,r=1.6+(j%4)*.52,Y=b+h+.51*S(3*t),u=X+r*C(t),v=Z+r*S(t)
     if(u>-162.8&&v>322)continue
     L(scene,bark,[X,b+1.94,Z],[u,Y,v],.075)
     B(scene,['#507734','#3d652a','#678739'][j%3],u,Y+.14,v,1.29,.53,1.1)
     for(let k=0;k<4;k++)B(scene,['#5a7f34','#739646','#49762c','#779342'][k],u+1.11*C(k*1.55+t),Y+.22*S(k*8+t),v+.88*S(k*1.55+t),.58,.25,.39).rotation.y=t+k
   }
 }
 for(let i=3;i<175;i++){
   const X=i<130?-161.6-(i%65)*.19:-173.39-.06*(i-130),Z=i<65?327.32+i*.044:i<130?321.46+(i%65)*.04:328.4-(i-130)*.048,q=nearest(X,Z)
   if(q.d<q.s.width/2+.24||Math.hypot(X-shadeX,Z-shadeZ)<.55)continue
   const b=H(X,Z),h=4.8+S(i*8)*1.3+.69*C(i*3),u=X+.27*S(i*4)
   L(scene,['#949046','#ac9251','#657c3d'][i%3],[X,b-.13,Z],[u,b+h,Z],.034)
   if(i%2===0){
     for(let t=.4;t<h;t+=.56)Q(scene,'#a6ae60',X+(u-X)*(t+.13)/(h+.13),b+t,Z,.072,.024,.072)
     if(i%4===0)northLeaves(X,b+1.62+S(i),Z,.77,i)
   }
   for(const d of [-1,1]){
     B(scene,i%2?'#5b7a30':'#78983e',u+d*.22,b+h-.42,Z,.08,.51,.18).rotation.z=-d*.91
     if(i%3===0)B(scene,i%2?'#527532':'#628d35',X+d*.14,b+.34,Z,.29,.51,.12).rotation.set(d*.7,i,.24)
   }
 }
 for(const [X,Z] of [[-162.99,327.41],[-167.36,327.92],[-170,323.98]]){
   const b=H(X,Z)
   L(scene,'#3f382d',[X,b-.1,Z],[X,b+2.55,Z],.052)
   lamp(scene,X,b+2.72,Z)
 }
}
AREA_HOOKS.push([-162,325,ridgeEntry])
function northWindow(id,x,z,u,v,y,top,count,polar){
 const dx=u-x,dz=v-z,len=Math.hypot(dx,dz),angle=Math.atan2(dx,dz)
 const at=(t,h)=>[x+t*dx,h,z+t*dz]
 const depth=polar?1.82:.66
 Q(scene,polar?'#827b72':'#857264',x+dx/2,y-depth/2,z+dz/2,.24,depth,len).rotation.y=angle
 if(polar)Q(scene,'#b0a28d',x+dx/2,y-.04,z+dz/2,.34,.1,len).rotation.y=angle
 for(let i=0;i<=count;i++)L(scene,'#485250',at(i/count,y),at(i/count,top),.024)
 if(northDetails.has(id))return
 northDetails.add(id)
 EarthMotion.wall(trailSolids,x,z,u,v,y-Math.max(1,depth),top)
 const glass=new T.Mesh(new T.PlaneGeometry(len,top-y),new T.MeshBasicMaterial({color:'#aee5dc',transparent:true,opacity:.12,depthWrite:false,side:T.DoubleSide}))
 glass.position.set(x+dx/2,(y+top)/2,z+dz/2);glass.rotation.y=angle-pi/2;scene.add(glass)
}
// HG 1:00:50. Original illustrated end panels around the field label.
function pandaPanel(x,y,z){
 if(cpu)return
 const c=document.createElement('canvas');c.width=1024;c.height=198
 const t=c.getContext('2d')
 t.fillStyle='#fffef8';t.fillRect(0,0,1024,198)
 const oval=(x,y,w,h,a,col)=>{t.fillStyle=col;t.beginPath();t.ellipse(x,y,w,h,a,0,pi*2);t.fill()}
 for(const side of [-1,1]){
   t.save();t.translate(side===1?1024:0,0);t.scale(-side,1)
   for(const [w,col] of [[276,'#21ac74'],[258,'#194d42']]){
     t.fillStyle=col;t.beginPath();t.moveTo(0,0);t.lineTo(w,0);t.bezierCurveTo(w-65,61,w+51,113,w-16,198);t.lineTo(0,198);t.fill()
   }
   for(let i=0;i<30;i++)oval(115+105*C(i*2.4),98+95*S(i*3.9),7,32,i*.51,i%2?'#327559':'#59936a')
   t.translate(119,93);t.rotate(.2*side)
   const ink='#192323'
   oval(4,119,81,101,0,ink)
   for(const d of [-1,1])oval(d*51,-40,21,24,0,ink)
   oval(0,0,70,58,0,'#fffaf0')
   for(const d of [-1,1]){
     oval(d*29,-4,14,23,-d*.49,ink)
     oval(d*24,-8,3,3,0,'#fff')
   }
   oval(0,21,13,8,0,ink)
   t.restore()
 }
 t.textAlign='center';t.fillStyle='#087154';t.font='900 47px sans-serif';t.fillText('GIANT PANDA',512,55)
 t.fillStyle='#253732';t.font='italic 24px serif';t.fillText('Ailuropoda melanoleuca',512,88)
 t.font='600 23px sans-serif';t.fillText('Range: Southwestern China',512,126);t.fillText('Habitat: Temperate forests',512,156)
 for(const [i,col] of ['#1ba66a','#ecc448','#b63849'].entries()){t.fillStyle=col;t.fillRect(330+i*122,173,120,13)}
 const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
 const board=new T.Mesh(new T.PlaneGeometry(2.28,.44),new T.MeshBasicMaterial({map}))
 board.position.set(x+.13,y,z+.09);board.rotation.set(-.18,.947,0,'YXZ');scene.add(board)
}
AREA_HOOKS.push([-132,287,()=>{
 // Glazing and rail follow the visitor side of the habitat, not the
 // standby lane. The yellow posts sit just beyond the trail shoulder.
 const x=-135.51,z=288.8,u=-128.58,v=279.17
 northWindow('panda',x,z,u,v,57.98,60.48,4,false)
 const q=(t,h)=>{const X=x+(u-x)*t+.42,Z=z+(v-z)*t+.31;return [X,H(X,Z)+h,Z]}
 for(let i=0;i<=5;i++){
   L(scene,'#d99f38',q(i/5,-.12),q(i/5,1.08),.062)
   if(i)for(const h of [.28,.54,.8,1])L(scene,'#969995',q((i-1)/5,h),q(i/5,h),h===1?.031:.009)
 }
 const panel=q(.7,1.11)
 Q(scene,'#29483c',panel[0]+.104,panel[1],panel[2]+.074,2.33,.48,.04).rotation.set(-.18,.947,0,'YXZ')
 if(!northDetails.has('pandaBoard')){
   northDetails.add('pandaBoard')
   pandaPanel(...panel)
 }
 // HG 1:01:14–1:01:22. Vegetation and stone terraces behind the log deck.
 for(let i=0;i<12;i++){
   const X=-144.3+i*.64,Z=286.36-i*.93,h=H(X,Z)
   if(nearest(X,Z).d<2.6)continue
   for(let j=0;j<2;j++)northStone(X-.22*j,h+.22+j*.73,Z-.4*j,2.41,1.24,1.7,1.07,i+j,j?'#837665':'#6f6555')
   northLeaves(X,h+1.24,Z,1.57,i)
 }
 for(let i=0;i<21;i++){
   const X=-135.7+i*.35,Z=288.36-i*.481
   if(i>4&&i<12)continue
   northLeaves(X,H(X,Z),Z,.53+.14*C(i),i)
 }
}])
// Africa Rocks' Acacia Woodland aviary (OpenStreetMap 1126820248;
// OSM points inside include cichlids, golden-breasted starlings, white-bellied go-away-birds and yellow-crowned bishops).
// Frame, height, rockwork, pool dimensions, plants and perches are estimates.
const WEST_AFRICA_AVIARY=[[-14.5,-45.8],[-15.5,-42.9],[-18.4,-34.9],[-20.3,-29.6],[-27.5,-32.4],[-31.2,-33.4],[-33.1,-33.4],[-34.6,-33.4],[-38.1,-31],[-39.2,-29.4],[-40.5,-27.3],[-41.7,-22],[-45.4,-16.3],[-51.3,-20.8],[-54.5,-22.5],[-56.7,-26.3],[-55.9,-31.2],[-53.1,-37.8],[-49.1,-43.8],[-44.2,-47],[-36.8,-49],[-32.1,-48],[-28.4,-46.2],[-23.6,-49.6],[-20.3,-50],[-17.7,-49.6],[-15.4,-47.9],[-14.5,-45.8]]
function westAfricaCichlid(x,y,z,a,color){
 const g=group(scene,x,y,z,a)
 B(g,color,0,0,0,.024,.045,.079,round)
 B(g,'#edce93',0,-.021,.012,.021,.025,.057)
 B(g,color,0,.037,-.009,.008,.022,.054)
 for(const s of [-1,1]){
   B(g,'#171c22',s*.016,.012,.053,.006)
   B(g,'#fff8cc',s*.021,.014,.054,.0018)
   for(let j=-1;j<=1;j++)B(g,'#414747',s*(.022-.002*j*j),.005,j*.024-.008,.003,.021,.004)
   B(g,color,s*.024,-.006,.006,.006,.017,.021).rotation.y=s*.44}
 g.userData.tail=limb(g,0,0,-.062,t=>{
   for(const s of [-1,1])B(t,color,0,s*.011,-.03,.006,.015,.036).rotation.x=s*.31})
 return g
}
function westAfricaAviary(){
 const p=WEST_AFRICA_AVIARY,post='#2f3a34',c=[-38,-36],base=Math.max(...p.map(([x,z])=>H(x,z))),top=base+12,net=[]
 const fresh=!northDetails.has(p)
 northDetails.add(p)
 // OSM gate nodes 10303679143–146 sit in the centre of the footways.
 // Carry the mesh over each portal. Frame both jambs, never the centre.
 const gates=new Map([[1,[104,1]],[2,[104,6]],[6,[109,1]],[9,[105,2]]])
 function opening(i){
   if(!gates.has(i))return null
   const [id,index]=gates.get(i)
   const s=segments.find(q=>q.id===id&&q.index===index)
   return {head:s.y0+2.56,half:s.width/2-.08}
 }
 function panel([x,y,z],[u,h,v]){
   net.push(x,y,z,u,h,v,u,top,v,x,y,z,u,top,v,x,top,z)
 }
 for(let j=1;j<p.length;j++){const [x,z]=p[j-1],[u,v]=p[j],a=H(x,z)-.2,b=H(u,v)-.2
   const left=opening(j-1),right=opening(j)
   if(!left)L(scene,post,[x,a,z],[x,top,z],.16)
   L(scene,post,[x,top,z],[u,top,v],.09);if(j%3===0)L(scene,'#4d5650',[x,top,z],[c[0],top+3,c[1]],.06)
   net.push(x,top,z,u,top,v,c[0],top+3,c[1])
   const len=Math.hypot(u-x,v-z)
   function jamb(gate,side){
     const f=side?1:0,i=f+(side?-1:1)*gate.half/len
     const A=x+(u-x)*i,B=z+(v-z)*i,Y=H(A,B)-.2
     const hi=[A,gate.head,B],mid=[side?u:x,gate.head,side?v:z]
     L(scene,post,[A,Y,B],[A,top,B],.075)
     L(scene,post,hi,mid,.083)
     panel(hi,mid)
     if(fresh)EarthMotion.addPackSolid(trailSolids,A,B,.075,Y,top)
     return [A,Y,B]
   }
   panel(left?jamb(left,false):[x,a,z],right?jamb(right,true):[u,b,v])
   const n=Math.ceil(Math.hypot(u-x,v-z)/1.5);let open=false;for(let k=0;k<=n;k++)if(nearest(x+(u-x)*k/n,z+(v-z)*k/n).d<2)open=true
   if(!open&&fresh)EarthMotion.wall(trailSolids,x,z,u,v,Math.min(a,b),top)}
 L(scene,post,[c[0],H(...c),c[1]],[c[0],top+3,c[1]],.25)
 if(fresh&&!cpu){
   const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(net,3))
   scene.add(new T.Mesh(g,new T.MeshBasicMaterial({color:'#2e3532',transparent:true,opacity:.14,depthWrite:false,side:T.DoubleSide})))
 }
 const rock=['#9a8f80','#ab9f8e','#867c6f']
 const px=-36.93,pz=-33.58,py=72.15,rx=2.08,rz=1.43
 const groundClear=(x,z)=>Math.hypot((x-px)/rx,(z-pz)/rz)>1.24&&!(z< -45&&x> -39&&x< -29)
 const free=(x,z)=>inside(x,z,p)&&groundClear(x,z)&&nearest(x,z).d>2.2
 // The north path (106) follows the foot of the rockwork. Flatten the
 // outcrop against the bank so the full path stays open around the bend.
 { const [x,z]=[-34,-47.25],y=H(x,z+1.42)-.46
   const outcrop=new T.DodecahedronGeometry(1,1)
   for(const [dx,dy,dz,s] of [[0,1.5,0,3],[2.2,2.4,.5,2.4],[-2.1,2.1,-.4,2.3],[.4,4,.2,2],[1.3,5.2,-.3,1.5]])
     B(scene,rock[dx>0?1:dx<0?2:0],x+dx,y+dy,z+dz,s,s*.75,s*.47,outcrop).rotation.z=.24*S(dx+dy)
 }
 // OSM 5633330036 is beside the depression between the two bridges.
 // Keep the entire pool here below the deck instead of over the 106/109
 // landing. Bed, water and fish share one estimated level in metres.
 {
   add(scene,new T.CylinderGeometry(1,1.11,1,22),'#497d76',px,py-.69,pz,rx,.8,rz)
   if(fresh&&!cpu){
     const pool=new T.CircleGeometry(1,32)
     pool.rotateX(-pi/2);pool.scale(rx,1,rz);pool.translate(px,py,pz)
     scene.add(new T.Mesh(pool,new T.MeshBasicMaterial({color:'#439a91',transparent:true,opacity:.42,depthWrite:false})))
   }
   for(let k=0;k<19;k++){
     const angle=k*tau/19,r=.4+.079*S(7*k),edge=1+.045*C(3*k)
     B(scene,rock[k%3],px+rx*C(angle)*edge,py-.23,pz+rz*S(angle)*edge,r*1.28,r,r,ball).rotation.y=angle
   }
   for(let k=0;k<7;k++){
     const angle=R()*6.3,r=.47+R()*.64,c=pick(['#d9a23a','#c85a2a','#5a8fc8'])
     actor(()=>westAfricaCichlid(px+Math.cos(angle)*r,py-.13,pz+Math.sin(angle)*r*.7,-angle,c),g=>(a,t)=>{
       const u=angle+t*(.14+.015*k)
       g.position.set(px+Math.cos(u)*r,py-.13+.012*Math.sin(3*u),pz+Math.sin(u)*r*.7)
       g.rotation.y=Math.atan2(-Math.sin(u),.7*Math.cos(u))
       g.userData.tail.rotation.y=.38*Math.sin(t*9+a.seed)})} }

 for(let i=0;i<110;i++){const x=-57+R()*43,z=-50+R()*34;if(!free(x,z))continue;const y=H(x,z),r=R()
   if(r<.2){const h=4+R()*4;L(scene,'#7a6a52',[x,y,z],[x,y+h,z],.18);for(let k=0;k<7;k++){const a=k*.9+R(),l=1.8+R()*.8;L(scene,pick(['#3f7d3a','#4b8a3f']),[x,y+h,z],[x+Math.cos(a)*l,y+h-.6,z+Math.sin(a)*l],.12,cone)}}
   else if(r<.6){for(let k=0;k<4;k++){const a=R()*6.3;B(scene,pick(['#2f6b34','#3f7f3a','#357a45']),x+Math.cos(a)*.6,y+.6+R()*.7,z+Math.sin(a)*.6,1.1,.08,.45,round).rotation.set(0,-a,.55)}}
   else for(let k=0;k<5;k++){const a=R()*6.3;L(scene,pick(['#4d8a3a','#5f9a43']),[x,y,z],[x+Math.cos(a)*.9,y+.5+R()*.4,z+Math.sin(a)*.9],.08,cone)}}
 const birds=[['#1f6a8a','#e3a33a'],['#d8d6cc','#3a3a3a'],['#e8c535','#2b2b2b'],['#2b5fa8','#d23a2a']]
 for(let i=0;i<24;i++){const u=-56+R()*41,v=-49+R()*32;if(!inside(u,v,p))continue
   const [x,z]=aviaryPerch(u,v,free)
   const [body,wing]=birds[i%4],kind=['golden','goaway','bishop','starling'][i%4],y=i%3?H(x,z)+2+R()*8:H(x,z)+1.3,fa=R()*6.3
   if(i%3){actor(()=>aviaryBird(x,y,z,fa,body,wing,null,0,false,kind),g=>flitter(g,p,top-1,false,null,free));continue}
   perchedBird(x,y,z,fa,body,wing,null,0,kind)}
 weaverTree(-34.3,-40.5)
}
AREA_HOOKS.push([-38,-36,westAfricaAviary])

// Rady Madagascar Habitat and Falls. OSM ways 1126820249 (passage),
// 1126820250 (pool) and 1481689957 (cascade). The elevation grid sampled
// the hilltop right over the tunnel. Lower its floor to the pool walkway.
function gradeRadyPassage(){
 const path=data.paths[110][3],level=data.water[1][1]
 for(let z=-1;z<=22;z++)for(let x=-116;x<=-93;x++){
   let dist=Infinity
   for(let i=1;i<path.length;i++){
     const [a,b]=path[i-1],dx=path[i][0]-a,dz=path[i][1]-b
     const t=Math.max(0,Math.min(1,((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz)))
     dist=Math.min(dist,Math.hypot(x-a-t*dx,z-b-t*dz))
   }
   const k=(z+300)*1001+x+480
   if(dist<4)heights[k]=Math.round(Math.min(heights[k],(level+.25+Math.max(0,dist-2.2)**2*2)*100))
   // The far west corner of the lower basin runs up to the wet curb.
   const u=.794*(x+105.4)-.607*(z-8.6),v=.607*(x+105.4)+.794*(z-8.6)
   if(u> -4.68&&u< -2.4&&v> -1.14&&v<1.58)heights[k]=Math.min(heights[k],Math.round((level-.2)*100))
   // The grid samples have the west walkway below the basin surface. Bring
   // its dry side above water up to the turn towards the penguins.
   const bank=v<4 ? -4.55-.21*v : -5.4+.38*(v-4)
   if(v>0&&v<13.8&&u<bank-.12&&u>bank-4.1)heights[k]=Math.max(heights[k],Math.round((level+.16)*100))
 }
 for(const tree of [[-100,8],[-98,10],[-98,1],[-105,-1]])if(!goneTree(tree))GONE_TREES.push(tree)
}
// Droplets for the pulsing play jets and the steady lagoon fountain.
// Fan seeds carry an azimuth, landing radius and vertical launch speed.
function waterSpray(group,pos,seeds,fan=false){
   const geom=new T.BufferGeometry()
   geom.setAttribute('position',new T.Float32BufferAttribute(pos,3))
   geom.setAttribute('seed',new T.Float32BufferAttribute(seeds,4))
   const mat=new T.ShaderMaterial({uniforms:{fan:{value:fan},time:shadeClock,day:exhibitDay},
     transparent:true,depthWrite:false,
     vertexShader:`attribute vec4 seed; uniform float time; uniform bool fan;
       void main(){
         float pulse=smoothstep(-.61,.53,sin(time*1.15+seed.z)+.37*sin(time*1.9));
         float speed=fan?seed.w:mix(.4,seed.w*2.,pulse)*(.9+.1*cos(seed.y));
         float t=fract(time*(fan?4.905/speed:1.49)+seed.x);
         vec3 p=position;
         p.y+=speed*speed*.204*t*(1.-t);
         p.xz+=vec2(cos(seed.y),sin(seed.y))*t*(fan?seed.z:t*speed*.054);
         vec4 pt=modelViewMatrix*vec4(p,1.);
         gl_PointSize=clamp(7.0/max(1.,-pt.z),1.,4.);
         gl_Position=projectionMatrix*pt;
       }`,
     fragmentShader:`uniform float day;
       void main(){
         float k=length(gl_PointCoord-.5);
         gl_FragColor=vec4(mix(vec3(.34,.43,.52),vec3(.91,.97,1.),day),.81*(1.-smoothstep(.24,.5,k)));
       }`})
   group.add(new T.Points(geom,mat))
 }
// Mist where a fall lands: soft puffs roll up from the pool, some drifting out over the water and some back towards the
// path behind the fall, and thin away. Sources and guesses are in habitats/rady-falls.md. falls: [x, z, width], low: the pool.
function fallMist(g,falls,low){
 const at=[],corner=[],seed=[],index=[],pos=[],drops=[]
 let n=0
 for(const [x,z,w] of falls)for(let i=0,k=Math.round(w*9);i<k;i++){
   const px=x+w*((i*.618+.3)%1-.5),pz=z+.12*S(i*5),q=[(i*.381+x)%1,i*2.4,(i*.71)%1,(i*.27)%1].map(Math.abs)
   for(const [a,b] of [[-1,-1],[1,-1],[1,1],[-1,1]]){at.push(px,low,pz);corner.push(a,b);seed.push(...q)}
   index.push(n,n+1,n+2,n,n+2,n+3);n+=4
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(at,3));geo.setAttribute('corner',new T.Float32BufferAttribute(corner,2))
 geo.setAttribute('seed',new T.Float32BufferAttribute(seed,4));geo.setIndex(index)
 geo.computeBoundingSphere();geo.boundingSphere.radius+=3
 const mist=new T.Mesh(geo,new T.ShaderMaterial({uniforms:{time:shadeClock,day:exhibitDay,grain:{value:surfaces.concrete_floor_02.tex}},transparent:true,depthWrite:false,
   vertexShader:`attribute vec2 corner;attribute vec4 seed;uniform float time;varying vec2 p;varying vec2 q;varying float fade,high;
     void main(){
       float t=fract(time/(4.2+2.4*seed.z)+seed.x),size=mix(.35,1.2+.5*seed.w,sqrt(t));
       vec3 c=position;
       // Falling water pushes the air down and outwards, so it rolls out low before it lifts.
       float out_=seed.w>.36?1.:-.62;
       c.z+=out_*(1.-pow(1.-t,1.7))*(1.15+.9*seed.z);
       c.x+=.35*sin(seed.y)*t+.12*sin(time*.5+seed.y);
       c.y+=.1+(.7+1.3*seed.w)*pow(t,1.3);
       vec4 v=modelViewMatrix*vec4(c,1.);
       float turn=seed.y+.25*t*sin(seed.y*3.),cs=cos(turn),sn=sin(turn);
       v.xy+=mat2(cs,sn,-sn,cs)*corner*size*vec2(1.,.8);
       p=corner;q=corner*.16+seed.zx*3.+vec2(.02,.035)*time;
       high=c.y-position.y+(corner.y*cs+corner.x*sn)*size*.8;
       fade=pow(sin(3.14159*t),1.2)*smoothstep(.5,2.2,-v.z);
       gl_Position=projectionMatrix*v;
     }`,
   fragmentShader:`uniform float day;uniform sampler2D grain;varying vec2 p;varying vec2 q;varying float fade,high;
     void main(){
       float d=length(p),cloud=.45+1.1*texture2D(grain,q).g;
       // Thin out before the puff meets the pool, or its flat edge would show.
       float a=.42*fade*cloud*pow(max(0.,1.-d),1.5)*smoothstep(0.,.3,high);
       gl_FragColor=vec4(mix(vec3(.2,.27,.33),vec3(.93,.97,1.),day),a);
     }`}))
 mist.renderOrder=3;g.add(mist)
 for(const [x,z,w] of falls)for(let i=0;i<w*26;i++){pos.push(x+w*((i*.618)%1-.5),low+.03,z+.16*S(i*3));drops.push((i*.37)%1,i*2.4,.12+.42*Math.abs(S(i*1.7)),1.5+1.5*Math.abs(C(i*2.9)))}
 waterSpray(g,pos,drops,true)
}
// A shallow cascade stops on the terrace. Only Rady has the foam curtain.
function fallingWater(g,x,z,w,low,top,shallow=false){
   if(cpu){
     for(let i=0;i<w*11;i++){
       const a=x-w*.5+i/11
       L(g,'#d1e9ee',[a,top,z],[a,low,z+(shallow?.31:.54)],.029+.013*S(i))
     }
   }else{
     const mat=new T.ShaderMaterial({uniforms:{seconds:shadeClock,day:exhibitDay,opacity:{value:shallow?.56:1}},side:T.DoubleSide,transparent:true,depthWrite:false,
       vertexShader:`varying vec2 p;void main(){p=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
       fragmentShader:`varying vec2 p;uniform float seconds,day,opacity;
         float hash(vec2 a){return fract(sin(dot(a,vec2(12.9898,78.233)))*43758.5453);}
         float spray(vec2 uv){
           vec2 i=floor(uv),f=fract(uv);
           f=f*f*(3.-2.*f);
           return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),mix(hash(i+vec2(0.,1.)),hash(i+vec2(1.)),f.x),f.y);
         }
         void main(){
           // A falling thread is continuous at the lip, then breaks up
           // and accelerates as it falls. Keep the passage visible behind it.
           float down=1.-p.y;
           float phase=sqrt(.032+down)-seconds*.81;
           float x=p.x*103.+down*(1.25*sin(phase*21.+p.x*17.)+.35*sin(phase*85.+p.x*29.));
           float thread=spray(vec2(x,phase*2.6));
           float drops=spray(vec2(x*2.2,phase*160.));
           float ripples=spray(vec2(x*.59,phase*31.));
           float streak=mix(thread,.32*thread+.68*drops,smoothstep(.03,.54,down));
           streak+=.12*sin(5.7*x+phase*71.)*down;
           float white=smoothstep(.45,.91,streak+.21*ripples);
           float mist=smoothstep(.7,1.,down)*(.47+.4*ripples);
           float a=.29+.69*white+mist+.52*pow(p.y,20.);
           // The shaded recess is visible between the strands.
           a*=.63+.37*smoothstep(.08,.43,thread);
           gl_FragColor=vec4(mix(vec3(.22,.36,.39),vec3(.98,.99,1.),white+mist*.2)*mix(vec3(.21,.32,.42),vec3(1.),day),
             opacity*min(1.,a)*smoothstep(0.,.034,min(p.x,1.-p.x)));
         }`})
     const sheet=new T.PlaneGeometry(w,top-low+.03,30,16),p=sheet.attributes.position
     for(let i=0;i<p.count;i++){
       const u=sheet.attributes.uv.getX(i),v=sheet.attributes.uv.getY(i)
       p.setZ(i,(shallow?.31:.61)*Math.sqrt(1-v)+.038*S(u*47)+.042*C(u*23))
     }
     const water=new T.Mesh(sheet,mat)
     water.position.set(x,(low+top)*.5,z);water.rotation.y=shallow?0:-.21;g.add(water)
   }
   if(shallow)return
   if(!cpu){
     // A turbulent impact zone, followed by rings of bubbles that disperse
     // over the quiet water. Keep the bed visible beyond the spray.
     const foam=new T.ShaderMaterial({uniforms:{seconds:shadeClock,day:exhibitDay,grain:{value:surfaces.concrete_floor_02.tex}},
       transparent:true,depthWrite:false,side:T.DoubleSide,
       vertexShader:`varying vec2 p;void main(){p=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
       fragmentShader:`varying vec2 p;uniform float seconds,day;uniform sampler2D grain;
       void main(){
         float t=seconds*.18;
         vec2 q=p*vec2(.83,1.);
         float swash=texture2D(grain,q+vec2(.07*t,t)).g;
         float spray=texture2D(grain,q*2.7+vec2(t,-t)).r;
         float d=length(vec2(max(0.,abs(q.x)-.39)*2.3,q.y));
         float ring=.5+.5*sin(51.*d-44.*t+13.*swash);
         float r=d+.32*(swash-.5)+.19*(spray-.5);
         float froth=1.-smoothstep(.03,.48,r+.46*(.5-spray));
         vec3 color=mix(vec3(.45,.74,.64),vec3(1.),froth+.31*ring*spray);
         float alpha=(1.-smoothstep(.24,.96,r))*(.4+.23*ring+froth);
         gl_FragColor=vec4(color*mix(vec3(.22,.33,.38),vec3(1.),day),min(1.,alpha));
       }`})
     const pool=new T.Mesh(new T.PlaneGeometry(w+2.49,3.31),foam)
     pool.rotation.set(-pi/2,-.21,0,'YXZ')
     pool.position.set(x,low+.048,z+.84)
     pool.renderOrder=1
     g.add(pool)
   }else for(let i=0;i<15;i++)B(g,'#e0f4f4',x+w*.48*S(i*7),low+.05,z+.66+.24*C(i)+w*.10*S(i*7),.54,.078+.064*Math.abs(C(i)),.48)
 }

// HG 34:28–34:38. The right bank has a small branching tree behind
// a fern, a trailing bright-green plant and a short band of grasses.
// Place the leaves in the same world batches as the rest of the zoo.
const fallsYaw=Math.atan2(.607,.794)
function radyPlants(){
 const c=C(fallsYaw),s=S(fallsYaw)
 function clump(x,h,z,w,r,index){
   patches.push([-105.4+x*c+z*s,data.water[1][1]+h,8.6-x*s+z*c,w,r,index])
 }
 for(let i=0;i<13;i++){
   const x=-7.8+i*1.34
   if(x<-.9||x>1.72)clump(x,6.16+.44*S(i),-1.16+.48*C(i),3.4,2.52,i%4)
   if(Math.abs(x-1)>1.42)clump(x,9.87+S(i),-4.78,4.5,5.94,i%4)
   if(x<-.6||x>1.36)clump(x,7.24+.75*S(i),-1.77+.42*S(i*6),3.74+.45*C(3*i),4.12,1+i%3)
 }
 for(let i=0;i<6;i++){
   const x=4.21+1.5*C(i),z=3.1+1.35*S(i),h=4.1+.55*C(i*4)
   clump(x,h+.33,z,3.1,3.06,i%4)
   clump(3.87+1.16*S(i),1.03,4.96+1.1*C(i),2.2,1.95,6+i%2)
   clump(3.83+.74*C(i),2.23,2.23+.73*S(i),2.12,2.78,4+i%2)
 }
 for(let i=0;i<7;i++)clump(1.94+.42*C(i),1.37+.19*S(i*4),3.65+.53*S(i),1.12,.99,i%2)
 clump(3.1,1.76,3.91,2.72,2.48,4)
 clump(2.46,1.53,2.34,1.69,1.8,6)
 for(let i=0;i<10;i++){
   const a=i*2.4,x=3.38+1.03*C(a),z=2.2+S(a)
   clump(x,4.72+.57*S(a),z,2.28,2.27,i%4)
   clump(x+.26,3.07+.46*C(a),z,1.83,2.1,4+i%2)
 }
 for(let i=0;i<5;i++)clump(2.28+i*.74,.66,6.48+.55*S(i),1.52,1.52,6+i%2)
}

// HG walkthrough X5ABcCKzKnE 34:04–34:38. The two lower curtains are
// visible from both sides of the limestone lip. Individual drop heights,
// ledge shapes and rail offsets within the mapped footprint are estimates.
// A small beach in the notch of the mapped pool, by the rail, with a log running into the water. The water now reaches the
// rail's kerb: its mapped edge used to hang above the low ground there.
function radyBeach(y){
 const fill=[[-107.26,15.05],[-104.5,16.7],[-103.3,17.5],[-102,18.3],[-100.3,19.25],[-98.8,16.2],[-97.1,13.36],[-99.2,12.6],[-101.5,11.5],[-105,12]]
 const sheet=new T.ShapeGeometry(new T.Shape(fill.map(([x,z])=>new T.Vector2(x,-z))))
 add(scene,sheet.rotateX(-pi/2),'#409897',0,y-.006,0,1,1,1)
 const [bx,bz,rx,rz,h]=[-101.35,16.75,1.75,1.35,.13]
 const mound=new T.SphereGeometry(1,44,20);B(scene,'#b3a27f',bx,y-.2,bz,rx,h+.2,rz,mound);B(scene,'#8f805f',bx,y-.2,bz,rx*1.045,h+.105,rz*1.045,mound)
 for(let i=0;i<34;i++){const a=i*2.4,q=.62+.36*((i*7%11)/11),X=bx+rx*q*C(a),Z=bz+rz*q*S(a),H1=y-.2+(h+.2)*Math.sqrt(1-q*q),r=.035+.03*(i*5%7)/7;if(i%3||Z>bz+.3)B(scene,['#8f8474','#a59a86','#77705f'][i%3],X,H1+r*.25,Z,r*1.3,r*.7,r,round)}
 L(scene,'#5d4a36',[-99.95,y+.1,17.35],[-98.75,y-.09,15.35],.1);L(scene,'#6d5840',[-99.5,y+.06,16.6],[-99.05,y+.2,16.75],.03,cone)
 for(const [x,z] of [[-100.2,17.75],[-102.3,17.75],[-103.2,16.9]])for(let i=0;i<9;i++){const a=i*2.4,q=.12+.1*(i%3);L(scene,i%2?'#6f9440':'#86a650',[x,y+.02,z],[x+q*C(a),y+.38+.1*(i%4),z+q*S(a)],.012,cone)}
 radyTurtles([bx,bz,rx,rz,h,[[-102,16.05,true,false],[-101.25,16.2,false,false],[-100.55,16.25,true,true],[-101.65,16.75,false,true]]],[-103.3,13.1,2.3,1.35],y)
}
function radyFalls(){
 const y=data.water[1][1],g=group(scene,-105.4,y,8.6,fallsYaw),fresh=!radyFalls.built
 radyFalls.built=true
 const colors=['#544d46','#716761','#8d7f71','#b3895d','#655951','#9d978b','#c4b49e']
 // Fractured, horizontally bedded rock. Share the same deformed buffers
 // across the ledges, with separate broad slabs and water-worn boulders.
 function stone(power){
   const geo=new T.SphereGeometry(1,16,11),p=geo.attributes.position
   const square=n=>Math.sign(n)*Math.pow(Math.abs(n),power)
   for(let i=0;i<p.count;i++){
     const x=p.getX(i),y=p.getY(i),z=p.getZ(i)
     const k=1+.07*S(x*16+y*9-z*5)+.068*C(y*18+z*12)+.027*S(y*27+x*14)
     p.setXYZ(i,k*square(x),square(y)+.063*S(6*x+2*z),k*square(z))
   }
   geo.computeVertexNormals()
   return geo
 }
 const slab=stone(.55),boulder=stone(.83)
 function ledge(x,h,z,w,r,d,i,geo=slab){
   const m=B(g,colors[i%colors.length],x,h,z,w,r,d,geo)
   m.rotation.z=.066*S(i*27+x);m.rotation.y=.14*C(i*12+h)
 }
 // The walls recede behind the handrails. Keep the public opening under
 // the broad shelf clear, especially the west turn by the left column.
 for(let i=0;i<10;i++){
   const x=-8+1.8*i,z=-7.2+.055*x*x
   ledge(x,3.7,z-2.6,2.6,5.7,2.35,i%2)
   ledge(x,4.53,z*.53-.44,2.46,1.13+.23*S(i),3.56,i%2)
   ledge(x,5.16,z*.62-.32,2.24,.45,4.05,i%3)
   for(let j=0;j<4;j++){
     const u=x+.6*S(j*15+i),v=z*.53+2.4*C(i+j*6.9)
     L(g,colors[i%3],[u,4.45,v],[u+.08,2.93+.35*S(i*7+j),v],.18+.09*C(j+i),cone)
   }
 }
 for(let i=0;i<9;i++){
   const x=-6.4+i*1.6,z=-6.75+.061*x*x+(x<0 ? .19 : -.026)*x
   for(let j=0;j<3;j++)ledge(x, .36+j*1.43,z,1.51,.9,.76,(i+j)%3)
 }
 // Narrow buttresses flank the falls and split the two lower curtains.
 for(const [x,z,w,d] of [[-3.75,-.18,.47,.49],[.29,.38,.25,.35],[2.67,.65,.88,.68]]){
   for(let i=0;i<6;i++){
     const r=w*(1+.15*C(i+x)+.16*S(i*3))
     ledge(x+.063*S(i+x),.43+i*.88,z,r,.86,d,[3,2,2,1,4,1][i],boulder)
     if(i>2)ledge(x,i*.91,z,r+.056,.088,d+.084,i%2?4:2)
   }
 }
 for(let i=0;i<5;i++){
   ledge(-5.44,3.74+.4*i,-.53,2.31,.34+.08*S(i),1+.23*C(i),[2,0,1,5,1][i])
   ledge(3.3,3.86+.36*i,.04,1.48,.38,1.05,[0,4,2,0,1][i])
 }
 for(const [x,z,w,h,d,k] of [[-1.96,1.44,.39,.78,.43,3],[.55,1.26,.46,.72,.49,3],[2.99,3.15,1.69,.86,1.12,6],[4.7,4.25,.7,.68,.65,5],[1.83,3.66,.68,.68,.86,5],[3.7,5.73,.61,.72,.66,6]]){
   ledge(x,.33,z,w,h,d,k,boulder)
   ledge(x,.04,z,w*1.03,.22,d*1.03,4,boulder)
   if(z<2)ledge(x+.14,.43,z-.07,w*.83,.51,d*.97,2,boulder)
 }
 ledge(2.68,.54,1.86,1.02,.7,.86,2,boulder)
 for(let i=0;i<8;i++){
   const x=-6.6+i*1.9
   ledge(x,8.21,-7.96,2.9,3.74+.48*S(i),3.6,i%3)
   ledge(x,13,-13.9,3.2,6.32+.53*C(i),4.1,i%3)
 }
 for(const [x,h,z,w] of [[-.7,5.32,-.41,2.76],[.86,11.8,-3.2,2.8],[2.55,19.8,-9,2.6]]){
   ledge(x,h-.32,z-1.81,w,.39,1.72,4)
   ledge(x-.1,h-.85,z-2.51,w+.24,.64,2.13,0)
 }
 // The island tree's branch tips align with the clusters in radyPlants.
 L(g,'#706354',[3.91,.2,3.32],[4.28,3.5,3],.143)
 for(let i=0;i<6;i++){
   const x=4.21+1.5*C(i),z=3.1+1.35*S(i),h=4.1+.55*C(i*4)
   L(g,'#877a64',[4.07,2+.22*i,3.19],[x,h,z],.098,cone)
 }
 for(let i=0;i<10;i++){
   const a=i*2.4,x=3.38+1.03*C(a),z=2.2+S(a)
   L(g,'#61503b',[4.12,2.54,3.07],[x,4.77+.57*S(a),z],.071,cone)
 }
 for(let j=0;j<7;j++){
   const x=1.63+.23*j,z=4.05+.41*S(2*j)
   for(let i=0;i<7;i++){
     const h=1.86-.121*i+.14*C(2*j),u=x+.093*S(i*2+j)
     B(g,['#839d20','#a4bf37','#b7c931'][(j+i)%3],u,h,z+.11*i,.166,.034,.113).rotation.set(.68,i*4,.32*C(i))
   }
 }
 // Arcing fronds rise from the light rock on the planted island.
 for(let i=0;i<6;i++){
   const a=i*2.4
   const tip=t=>[3.04+C(a)*t,1.15+1.16*t+.19*S(pi*t),3.98+S(a)*t]
   L(g,'#738641',tip(0),tip(1),.018,cone)
   for(let j=1;j<16;j++){
     const t=j/16,[x,h,z]=tip(t)
     for(const side of [-1,1]){
       const angle=a+side*1.11
       const w=.29*S(pi*t)
       L(g,j%2?'#93b45b':'#8aaa4b',[x,h,z],[x+w*C(angle),h+.13,z+w*S(angle)],.023,cone)
     }
   }
 }
 for(let i=0;i<27;i++){
   const x=1.8+.71*S(i*1.78),h=1.55+.29*C(i*4.7),z=3.72+.72*C(i*1.78)
   B(g,['#779938','#a0b639','#98b44a'][i%3],x,h,z,.21,.053,.16).rotation.set(.59*S(i),i,.35*C(i))
 }
 // Join the mapped pool to the wet curb below the rail at the west turn.
 const edge=[[-5.31,4.01],[-4.81,1.8],[-4.52,-.32],[-3.97,-1.39],[-2.56,-.33],[-2.6,.09],[-3.71,3.16],[-3.62,6.75],[-4.23,6.75]]
 const waterEdge=new T.ShapeGeometry(new T.Shape(edge.map(([x,z])=>new T.Vector2(x,-z))))
 add(g,waterEdge.rotateX(-pi/2),'#409897',0,.009,0,1,1,1)
 // Silver posts, handrails and tension cables at the inside curves.
 function rail(line,green=false){
   let prev
   for(const [x,z] of line){
     const wp=g.localToWorld(new V(x,0,z)),h=Math.max(.11,H(wp.x,wp.z)-y)
     if(green){
       L(g,'#859f5a',[x,h-.26,z],[x,h+1.11,z],.076)
       L(g,'#aac67a',[x,h+1.11,z],[x,h+1.13,z],.079)
     }else if(z<7){
       L(g,'#a9b4b2',[x,h-.21,z],[x,h+.91,z],.044)
       L(g,'#a9b4b2',[x,h+.89,z],[x,h+1.05,z-.085],.043)
     }
     if(prev){
       const [a,b,c,p]=prev
       const base=Q(g,'#827e73',(a+x)/2,(c+h)/2-.15,(b+z)/2,Math.hypot(x-a,z-b)+.07,.48,.24)
       base.rotation.set(0,Math.atan2(b-z,x-a),Math.atan2(h-c,Math.hypot(x-a,z-b)),'YXZ')
       for(const dh of [.16,.28,.4,.52,.64,.79,1.05]){
         const dz=!green&&dh===1.05 ? -.085 : 0
         L(g,green?'#536545':'#a9b4b2',[a,c+dh,b+dz],[x,h+dh,z+dz],!green&&dh>.7 ? .038 : .006)
       }
       if(fresh)EarthMotion.wall(trailSolids,p.x,p.z,wp.x,wp.z,y+Math.min(c,h)-.4,y+Math.max(c,h)+1.05,.04)
     }
     prev=[x,z,h,wp]
   }
 }
 rail([[-5.4,4],[-4.9,1.8],[-4.61,-.34],[-4,-1.58],[-2,-2.57],[.3,-2],[2.5,-1.3],[4.25,-.7],[5.4,1.1],[6.6,3.4],[6.6,5.6],[6.5,7.65]])
 rail([[-7.35,-.6],[-6.54,-3.34],[-4.53,-4.42],[-2.3,-5.4],[.1,-4.84],[2.6,-4.22],[4.4,-3.78],[6.24,-3.15],[7.8,-.86]])
 rail([[-5.4,4],[-4.2,7]])
 rail([[-4.2,7],[-3.73,8.34],[-3.2,9.8],[-2.43,11.63],[.6,10.05],[3.7,8.83],[6.5,7.65]],true)
 const drop=(...args)=>fallingWater(g,...args)
 drop(-1.68,.32,3.59,0,5.32);drop(1.13,.74,1.56,0,5.18)
 drop(.86,-3.2,2.4,5.37,11.8);drop(2.55,-9,2.2,11.8,19.8)
 radyBeach(y)
 if(!cpu)fallMist(g,[[-1.68,.95,3.4],[1.13,1.35,1.45]],.03)
 // Bind the shader meshes to tile visibility and disposal. The global
 // surface clock drives the flow, so no per-frame transform is needed.
 if(!cpu)actor(()=>g,()=>()=>{})
}
AREA_HOOKS.push([-105.4,8.6,radyFalls])

// Africa Rocks' Madagascar forest, around OpenStreetMap's points for ring-tailed lemurs (-69,-2), Coquerel's sifakas (-63,2)
// and the fossa (-53,-9), under the raised walkways. Dry-forest trees with bare climbing branches and poles, rocks, spiny
// shrubs, a troop of ring-tailed lemurs (grey, black-and-white ringed tails), two white-and-chestnut sifakas and a slender
// brown fossa on a log. Guesses: the habitat edges (OSM has points only), the trees, poles and where each animal sits.
function lemur(x,y,z,a,kind){
 const g=group(scene,x,y,z,a),body=kind==='sifaka'?'#efece4':'#a5a19a',face=kind==='sifaka'?'#2b2622':'#f2efe8'
 B(g,body,0,.28,0,.14,.2,.22,round);if(kind==='sifaka')B(g,'#8a4a2a',0,.3,.02,.15,.14,.12,round)
 B(g,face,0,.48,.12,.1,.1,.1,round);B(g,'#2b2622',0,.47,.21,.05,.04,.04,round)
 for(const [lx,lz] of [[-.07,.1],[.07,.1],[-.07,-.1],[.07,-.1]])L(g,body,[lx,.25,lz],[lx,0,lz],.03)
 if(kind==='sifaka')L(g,body,[0,.25,-.18],[0,-.35,-.3],.04)
 else for(let k=0;k<9;k++){const t=k/9;Q(g,k%2?'#1f1d1c':'#f2efe8',0,.3+t*.55,-.2-Math.sin(t*2)*.18,.06,.07,.05)}
}
function fossa(x,y,z,a){
 const g=group(scene,x,y,z,a),c='#8a5a36'
 B(g,c,0,.3,0,.13,.14,.42,round);B(g,c,0,.36,.42,.09,.09,.12,round);for(const s of [-1,1])B(g,c,s*.06,.44,.4,.03,.04,.02)
 for(const [lx,lz] of [[-.08,.25],[.08,.25],[-.08,-.25],[.08,-.25]])L(g,c,[lx,.28,lz],[lx,0,lz],.035)
 L(g,c,[0,.3,-.4],[0,.12,-1],.04)
}
function madagascarForest(){
 const free=(x,z)=>nearest(x,z).d>2.6,trunk='#8b7d6b',rock=['#9a8f80','#ab9f8e']
 const spots=[]
 for(let i=0;i<60&&spots.length<7;i++){const x=-74+R()*30,z=-20+R()*26;if(free(x,z))spots.push([x,z])}
 for(const [x,z] of spots){const y=H(x,z),h=4+R()*2.5
   L(scene,trunk,[x,y,z],[x,y+h,z],.17);for(let k=0;k<4;k++){const a=k*1.6+R(),l=1.3+R();L(scene,trunk,[x,y+h*(.55+k*.1),z],[x+Math.cos(a)*l,y+h*(.68+k*.1),z+Math.sin(a)*l],.07)}
   B(scene,'#6b8a44',x,y+h+.4,z,2.2,.8,2.2,round)}
 for(let i=0;i<40;i++){const x=-74+R()*30,z=-20+R()*26;if(!free(x,z))continue;const y=H(x,z)
   if(i%4===0)B(scene,rock[i%2],x,y+.4,z,1.4+R(),.8,1.2,round)
   else for(let k=0;k<6;k++){const a=R()*6.3;L(scene,'#7d8a52',[x,y,z],[x+Math.cos(a)*.6,y+.7+R()*.5,z+Math.sin(a)*.6],.03,cone)}}
 const perches=spots.map(([x,z],k)=>[x+(k<4?.6:-.5),H(x,z)+(k<4?3+k*.2:3.4),z+(k<4?.2:.3)]),ground=[]
 for(let i=0,n=0;i<60&&n<4;i++){const x=-72+R()*14,z=-12+R()*14;if(!free(x,z))continue;n++;ground.push([x,z])}
 // The tree nearest the east path gets a level bough, side-on to the path, with room for the two sifakas to sit together.
 const [tx,tz]=spots[1],by=perches[1][1],bough=[.45,.87].map(d=>[tx+.34*d,by,tz+.94*d]);perches[1]=bough[0]
 L(scene,trunk,[tx,by+.02,tz],[tx+.34*1.5,by+.02,tz+.94*1.5],.06)
 lemurTroop(perches,ground,free,{seats:bough,face:1.918})
 for(let i=0;i<60;i++){const x=-58+R()*10,z=-14+R()*10;if(!free(x,z))continue;const y=H(x,z);L(scene,'#6b513a',[x-1.6,y+.25,z],[x+1.6,y+.4,z+.4],.25)
   // The fossa climbs a tree in its patch. With none in reach, it gets a bare climbing trunk.
   const patch=fossaPatch(x,z);let tree=spots.filter((q,k)=>k!==1).map(([u,v],k)=>[u,v,2]).find(([u,v])=>{const d=Math.hypot(u-x,v-z);return d>1.9&&d<3.9&&insideBy(u,v,patch,.8)})
   for(let k=0;k<40&&!tree;k++){const a=k*2.4,u=x+Math.cos(a)*(2.3+k*.04),v=z+Math.sin(a)*(2.3+k*.04);if(!free(u,v)||!insideBy(u,v,patch,.8)||Math.abs(v-z)<1.4||spots.some(q=>Math.hypot(q[0]-u,q[1]-v)<1.8))continue
     tree=[u,v,2.1];const w=H(u,v);L(scene,trunk,[u,w-.1,v],[u,w+3.9,v],.17);for(const [b,o,l] of [[.7,3,1.1],[2.9,3.3,.9],[4.8,3.6,.8]])L(scene,trunk,[u,w+o,v],[u+Math.cos(b)*l,w+o+.35,v+Math.sin(b)*l],.07)}
   Object.assign(madagascarForest,{tree,patch,log:[x,z]});fossaLife(x,y,z,free,tree);break}
 ruffedLemurs(spots);bluesBrothers(spots);collaredPair(spots)
}
AREA_HOOKS.push([-60,-8,madagascarForest])

// Africa Rocks' leopard kopje and the cheetah run, at OpenStreetMap's points for leopards (-6,-5)/(11,-2) and the South
// African cheetah (25,26). Leopards: a tall granite kopje (stacked rounded boulders) with a dead tree, one leopard on top and
// one in the shade. Cheetahs: a 10 m strip north of the mapped road-side fence (OSM fence 19), dry grass with a termite mound and two cheetahs. Guesses: habitat edges (points only),
// the kopje's size, the mound, where the cats are.
function leopardKopje(){
 const rock=['#b8ab98','#a89b88','#c8bca8'],free=(x,z)=>nearest(x,z).d>3
 let [kx,kz]=[8,-3];for(let i=0;i<40&&!free(kx,kz);i++){kx=-2+R()*20;kz=-8+R()*12}
 const y=H(kx,kz)
 for(const [dx,dy,dz,s] of [[0,1,0,3.4],[2.4,.8,1.2,2.6],[-2.2,.9,-1,2.8],[.4,2.8,.2,2.6],[1.6,3.6,-.6,1.8],[-1,4.2,.5,1.6]])B(scene,rock[(dy>2)+0],kx+dx,y+dy,kz+dz,s,s*.7,s*.9,round)
 L(scene,'#8a7a66',[kx-2.6,y,kz+1.8],[kx-2.2,y+6,kz+1.6],.2);L(scene,'#8a7a66',[kx-2.3,y+4.4,kz+1.7],[kx-.4,y+5.6,kz+2.4],.1)
 {const poly=[[kx-12,kz-9],[kx+12,kz-9],[kx+12,kz+7],[kx-12,kz+7],[kx-12,kz-9]],ok=(x,z)=>free(x,z)&&Math.hypot(x-kx,z-kz)>4
  leapingCats(poly,[kx+.4,y+4.95,kz+.2],'leopard',{base:[kx+4.4,kz+2.2],tree:[kx-2.6,kz+1.8,.2],treeAn:Math.atan2(-2.6,1.8),open:ok,route:[[kx+2.4,y+1.7,kz+1.2],[kx+1.6,y+4.2,kz-.6],[kx+.4,y+4.95,kz+.2]],
   spot:()=>{for(let i=0;i<40;i++){const x=kx-11+Math.random()*22,z=kz-8+Math.random()*14;if(ok(x,z))return [x,z]}return null}})}
 for(let i=0;i<50;i++){const x=-8+R()*30,z=-12+R()*16;if(!free(x,z))continue;const g=H(x,z);for(let k=0;k<3;k++)L(scene,pick(['#b9a764','#a8a25a']),[x,g,z],[x+(R()-.5)*.6,g+.6+R()*.4,z+(R()-.5)*.6],.05,cone)}
}
function cheetahRun(){
 const f=data.rails[19][1],run=[],off=10
 for(let j=0;j<f.length;j++){const [a,b]=f[Math.max(j-1,0)],[c,d]=f[Math.min(j+1,f.length-1)],l=Math.hypot(c-a,d-b);run.push([f[j][0]+(d-b)/l*off,f[j][1]-(c-a)/l*off])}
 const poly=[...f,...run.slice().reverse(),f[0]],free=(x,z)=>inside(x,z,poly)&&nearest(x,z).d>3
 for(let j=1;j<run.length;j++){const [x,z]=run[j-1],[u,v]=run[j],mx=(x+u)/2,mz=(z+v)/2;if(nearest(mx,mz).d<2.5||nearest(x,z).d<2||nearest(u,v).d<2)continue
   const a=H(x,z),b=H(u,v);L(scene,'#5a4a3a',[x,a-.1,z],[x,a+2.2,z],.07);for(const h of [.4,1.1,1.8])L(scene,'#5a5c58',[x,a+h,z],[u,b+h,v],.02)
   EarthMotion.wall(trailSolids,x,z,u,v,Math.min(a,b)-.5,Math.max(a,b)+2.2)}
 for(let i=0;i<120;i++){const x=-20+R()*95,z=0+R()*50;if(!free(x,z))continue;const g=H(x,z);for(let k=0;k<3;k++)L(scene,pick(['#c8b878','#b9a764','#d2c48a']),[x,g,z],[x+(R()-.5)*.6,g+.5+R()*.4,z+(R()-.5)*.6],.05,cone)}
 for(let i=0;i<60;i++){const x=10+R()*40,z=10+R()*30;if(!free(x,z))continue;const g=H(x,z);L(scene,'#a8744a',[x,g,z],[x,g+2.2,z],.6,cone);B(scene,'#a8744a',x,g+.4,z,1.2,.6,1.2,round);break}
 cheetahs(f,run,poly)
}
AREA_HOOKS.push([5,-3,leopardKopje],[25,20,cheetahRun])

// Africa Rocks' Ethiopian highlands, inside OpenStreetMap's retaining wall around the hamadryas baboon points (54,-107) and
// (81,-110). Tan rock outcrops, dry grass, a troop of hamadryas baboons (silver-maned males, brown females, pink faces)
// and geladas (brown, red chest patch), which share this habitat at the zoo. Guesses: the habitat's open (west) side, rock
// sizes, sharing with geladas (OSM puts a gelada point at (7,-37)), and where each animal sits.
function baboon(x,y,z,a,kind){
 const g=group(scene,x,y,z,a),gel=kind==='gelada',male=kind==='male',c=gel?'#7a5a3c':male?'#b8b4aa':'#8f7f64',face=gel?'#3a2a22':'#d99a8a'
 B(g,c,0,.4,0,.2,.25,.34,round);B(g,c,0,.55,.3,male||gel?.26:.18,male||gel?.24:.17,.2,round)
 if(gel)B(g,'#c23b2e',0,.48,.4,.09,.1,.03,round)
 B(g,face,0,.66,.42,.1,.1,.12,round);B(g,face,0,.6,.54,.07,.06,.08,round)
 for(const [lx,lz] of [[-.1,.2],[.1,.2],[-.1,-.2],[.1,-.2]])L(g,c,[lx,.4,lz],[lx,0,lz+.04],.045)
 L(g,c,[0,.44,-.32],[0,.25,-.75],.03)
}
function highlandYard(){
 const w=data.rails[2][1],cut=w.findIndex(([x,z])=>Math.abs(x-47)<1&&Math.abs(z+79)<1)
 return [...w.slice(0,cut+1),w[0]]
}
function ethiopianHighlands(){
 const poly=highlandYard()
 // At 26:52 the rock divides into glazed viewing bays. The ravine
 // drops away from the public path, so carry the screen above the wall.
 glassRun(ethiopianHighlands,poly.slice(15,22),.76,2.55)
 const free=(x,z)=>inside(x,z,poly)&&nearest(x,z).d>2.5,rock=['#9c806a','#ad9078','#8c7260']
 const sit=[],rocks=ethiopianHighlands.rocks=[]
 for(let i=0,n=0;i<200&&n<9;i++){const x=46+R()*31,z=-117+R()*62;const s=2.5+R()*2.2;if(!free(x,z)||nearest(x,z).d<s+2.5)continue;n++;const y=H(x,z)
   const h=s*(x>67?.39:.82)
   for(let k=0;k<3;k++){
     const ledge=add(scene,new T.CylinderGeometry(.84,1,1,7),rock[(n+k)%3],x+k*.08*s,y+h*(k+.35)/3,z-k*.07*s,s*(1-k*.16),h*.42,s*(.86-k*.1))
     ledge.rotation.y=n+.06*k
   }
   sit.push([x+.16*s,y+h*.993,z-.14*s]);rocks.push({x,y,z,s,h})}
 for(let i=0;i<160;i++){const x=46+R()*31,z=-117+R()*62;if(!free(x,z))continue;const g=H(x,z);for(let k=0;k<3;k++)L(scene,pick(['#769134','#a6b95a','#859948']),[x,g,z],[x+(R()-.5)*.6,g+.45+R()*.4,z+(R()-.5)*.6],.05,cone)}
 const kinds=['male','female','female','gelada','female','male','gelada','female','gelada']
 const grd=[];for(let i=0,n=0;i<120&&n<7;i++){const x=46+R()*31,z=-117+R()*62;if(!free(x,z))continue;grd.push([x,z,['female','gelada','male','female','gelada','female','female'][n++]])}
 // Where the baby's mother sits down with her: ground that shows over the wall, and the spot on the path it shows from.
 baboonTroop(poly,free,sit,kinds,grd,null,rocks,[[69.4,-94.6,77.2,-92.7],[58.8,-113.6,53.7,-119.1],[67.6,-95.2,77.4,-94.2],[60.4,-112.6,53.7,-119.1],[67.6,-81.4,77,-86.6],[70.4,-75.6,80.6,-81.3]])
}
AREA_HOOKS.push([62,-90,ethiopianHighlands])

// Africa Rocks' kopje, at OpenStreetMap's points for klipspringers (80,-189) and rock hyraxes (93,-186) inside the small path
// loop, and southern ground hornbills (95,-153). A granite kopje of stacked rounded boulders with aloes, klipspringers standing
// on the tops, hyraxes sunning on ledges, and black ground hornbills with red faces on the open ground. Guesses: the habitats'
// edges (OSM has points only), the boulders, and where each animal sits.
function klipspringer(x,y,z,a){
 const g=group(scene,x,y,z,a),c='#9a8058'
 B(g,c,0,.48,0,.12,.13,.22,round);B(g,c,0,.68,.2,.07,.08,.08,round);L(g,c,[0,.55,.14],[0,.7,.2],.04)
 for(const s of [-1,1])L(g,'#2b2622',[s*.03,.76,.2],[s*.04,.86,.17],.012)
 for(const [lx,lz] of [[-.05,.14],[.05,.14],[-.05,-.14],[.05,-.14]])L(g,c,[lx,.45,lz],[lx,0,lz],.022)
}
function hyrax(x,y,z,a){const g=group(scene,x,y,z,a);B(g,'#7a6a56',0,.12,0,.12,.11,.18,round);B(g,'#6c5d4b',0,.16,.17,.07,.07,.07,round)}
function groundHornbill(x,y,z,a){
 const g=group(scene,x,y,z,a),k='#1d1c1c'
 B(g,k,0,.6,0,.18,.2,.3,round);L(g,k,[0,.7,.18],[0,.92,.28],.06);B(g,k,0,.95,.3,.08,.08,.09,round)
 B(g,'#c42a22',0,.86,.36,.05,.06,.05,round);L(g,'#2b2826',[0,.95,.36],[0,.86,.56],.03,cone)
 for(const s of [-1,1])L(g,k,[s*.07,.45,0],[s*.07,0,.02],.025)
}
// Aloes in winter bloom (San Diego Zoo "Botanical Tours: Aloes" brochure, July 2021: the aloe tour "begins at the top
// of Africa Rocks ... ending before the Cape Fynbos penguin habitat"; species there bloom "during our winter season",
// "orange-red flowers, starting in January", "orange-red to yellow or bright red flowers", flower shapes "conical to
// cylindrical"; the SDZWA story "Hallowed Aloes", date not seen, has aloes taking "center stage from December through early March"). From December to
// early March, most kopje aloes send up a tall stalk, some branching, each tipped with a conical head of tubular flowers:
// red buds at the top opening to yellow-orange below. Estimates: which aloe species these are, the stalk heights
// (0.8-1.3 m) and branching, the share in flower; the month comes from the visitor's own clock.
const ALOE_SPOTS=[],ALOE_FLOWERS=[]
function aloeBloom(x,y,z){ALOE_SPOTS.push([x,y,z]);const mo=new Date().getMonth();if(!(mo===11||mo<2||mo===2&&new Date().getDate()<15))return
 const h=Math.abs(Math.sin(x*12.9898+z*78.233)*43758.5453)%1;if(h<.25)return
 const top=y+.8+h*.5,n=h>.7?3:h>.45?2:1
 L(scene,'#7d8a62',[x,y+.2,z],[x,top-.25,z],.022)
 for(let k=0;k<n;k++){const a=h*40+k*2.1,o=n>1?.16:0,bx=x+Math.cos(a)*o,bz=z+Math.sin(a)*o,by=top-.25+(n>1?.1:0)-k*.04
   if(n>1)L(scene,'#7d8a62',[x,top-.3,z],[bx,by,bz],.016)
   ALOE_FLOWERS.push([bx,by+.1,bz]);L(scene,'#e8a33a',[bx,by,bz],[bx,by+.16,bz],.038);L(scene,'#d8432a',[bx,by+.14,bz],[bx,by+.3,bz],.032,cone)}
}
function africaKopje(){
 const rock=['#b8ab98','#a89b88','#c8bca8'],free=(x,z,d)=>nearest(x,z).d>d
 // Clear of the mongooses' mound and marking stone.
 const clear=(x,z)=>Math.hypot(x-MONGOOSE_MOUND[0],z-MONGOOSE_MOUND[1])>.75&&Math.hypot(x-MONGOOSE_STONE.x+.3,z-MONGOOSE_STONE.z)>.8&&Math.hypot(x-HYRAX_ROCK[0],z-HYRAX_ROCK[1])>1.3&&Math.hypot(x-MONGOOSE_PLAY[0],z-MONGOOSE_PLAY[1])>1.3&&Math.hypot(x-EVENING_ROCK[0],z-EVENING_ROCK[1])>1.3
 const tops=[],boulders=[]
 for(let i=0,n=0;i<200&&n<7;i++){const x=74+R()*32,z=-196+R()*18,s=1.6+R()*1.6;if(!free(x,z,s+3.8))continue;n++;const y=H(x,z)
   B(scene,rock[n%3],x,y+s*.35,z,s,s*.7,s*.85,round);B(scene,rock[(n+1)%3],x+s*.2,y+s*.85,z+s*.1,s*.65,s*.5,s*.6,round);tops.push([x+s*.2,y+s*1.33,z+s*.1]);boulders.push([x,z,s])
   for(let k=0;k<2;k++){const a=R()*6.3,X=x+Math.cos(a)*(s+.4),Z=z+Math.sin(a)*(s+.4),Y=H(X,Z);for(let m=0;m<7;m++){const b=m*.9;L(scene,'#6f8a5a',[X,Y,Z],[X+Math.cos(b)*.45,Y+.45,Z+Math.sin(b)*.45],.05,cone)}aloeBloom(X,Y,Z)}}
 const hy=tops.filter((q,k)=>k%2).map(([x,y,z],k)=>[x,y+.025,z]);klipspringers(tops.filter((q,k)=>!(k%2)).map(([x,y,z])=>[x,y-.05,z]),{boulders,open:(x,z)=>free(x,z,3.4)&&clear(x,z)&&ALOE_SPOTS.every(([u,,v])=>Math.hypot(u-x,v-z)>.75)})
 hyraxes(hy,(x,z)=>free(x,z,4.5)&&clear(x,z),[...boulders,[MONGOOSE_MOUND[0],MONGOOSE_MOUND[1],.56],[MONGOOSE_STONE.x-.3,MONGOOSE_STONE.z,.68],[HYRAX_ROCK[0],HYRAX_ROCK[1],1.2],[EVENING_ROCK[0],EVENING_ROCK[1],1.2]],{x:EVENING_ROCK[0],z:EVENING_ROCK[1],y:H(EVENING_ROCK[0],EVENING_ROCK[1])+EVENING_ROCK[2]})
 flatRock(...EVENING_ROCK,'#bcae99');hyraxRock()
 groundHornbills((x,z)=>free(x,z,4.5)&&clear(x,z)&&!nearYard(x,z,BATELEUR_YARD,.7))
 mongooseCorner()
}
// The low sunning rock of the hyrax mother and her young: x, z and the height of its flat top above the ground.
const HYRAX_ROCK=[87.9,-187.9,.5]
// The flat rock near the path where the others lie together in the last sun. Its place is a guess.
const EVENING_ROCK=[95.3,-185.3,.5]
function flatRock(x,z,h,color){
 const g=H(x,z),geo=new T.SphereGeometry(1,30,22),q=geo.attributes.position
 for(let i=0;i<q.count;i++){const X=q.getX(i),Y=q.getY(i),Z=q.getZ(i),w=(1+.05*Math.sin(X*5+Y*3)*Math.cos(Z*4-Y*2)+.03*Math.sin(X*8-Z*9))*(Y<0?Math.min(2.4,1/Math.sqrt(1.0001-Y*Y)):1);q.setXYZ(i,X*w,Math.min(.55,Y*w),Z*w)}
 geo.computeVertexNormals();add(scene,geo,color,x,g,z,1.12,h/.55,.82);yardObstacle(x,z,.95);return g}
function hyraxRock(){
 const [x,z,h]=HYRAX_ROCK,g=flatRock(x,z,h,'#b3a591')
 B(scene,'#a89b88',x+.95,g+.04,z-.35,.42,.26,.36,round)
 hyraxFamily(x,g+h,z,Math.PI/2)
}
// The dwarf mongooses' corner, west of the big boulders and close to the path: a termite mound for the lookout, and an upright
// stone they mark with scent. The mound, the stone and their places are guesses. Sources: habitats/dwarf-mongoose.md.
const MONGOOSE_YARD=[[80.9,-191.4],[80.9,-187.5],[85.6,-187.7],[86.4,-188.9],[86.2,-191.4],[80.9,-191.4]]
const MONGOOSE_STONE={x:81.75,z:-188.2,yaw:Math.PI/2},MONGOOSE_MOUND=[83.9,-189.4,.72],MONGOOSE_PLAY=[83.3,-188.45]
function mongooseCorner(){
 const {x,z}=MONGOOSE_STONE,y=H(x,z),grey=['#a39787','#968a7b','#ada193'],[mx,mz,mh]=MONGOOSE_MOUND,my=H(mx,mz)
 // A rounded boulder with one flat upright face, looking toward +x.
 const geo=new T.SphereGeometry(.5,28,20),q=geo.attributes.position
 for(let i=0;i<q.count;i++){const X=q.getX(i),Y=q.getY(i),Z=q.getZ(i),w=1+.07*Math.sin(X*9+Y*5)*Math.cos(Z*8-Y*4);q.setXYZ(i,Math.min(.2,X*w),Y*w*.95,Z*w*1.05)}
 geo.computeVertexNormals();add(scene,geo,grey[0],x-.2,y+.14,z,1,1,1)
 B(scene,grey[1],x-.5,y+.02,z+.38,.26,.17,.22,round);B(scene,grey[2],x-.42,y,z-.55,.2,.12,.17,round)
 const soil=['#96684a','#8a5e43','#a07353'];L(scene,soil[0],[mx,my-.1,mz],[mx,my+mh,mz],1,new T.CylinderGeometry(.13,.42,1,11))
 for(let i=0;i<13;i++){const a=i*2.4,f=.05+i/13*.72,r=.4-.27*f;B(scene,soil[i%3],mx+Math.sin(a)*r,my+mh*f,mz+Math.cos(a)*r,.12-.04*f,.15-.05*f,.12-.04*f,round)}
 L(scene,soil[1],[mx,my+mh-.02,mz],[mx,my+mh+.02,mz],1,new T.CylinderGeometry(.13,.14,1,11))
 for(const a of [.5,2.7])B(scene,'#2c1d14',mx+Math.sin(a)*.4,my+.1,mz+Math.cos(a)*.4,.07,.075,.07,round)
 yardObstacle(mx,mz,.45);yardObstacle(x-.25,z,.34)
 mongoosePups(mongoosePack(MONGOOSE_YARD,[mx,my+mh+.02,mz],MONGOOSE_STONE,[[mx,mz],[82.7,-188.4],[83.3,-188.2],[84.7,-188.3],[85.1,-189.6],[82.4,-189.9],[83.2,-190.6]]),MONGOOSE_PLAY)
}
AREA_HOOKS.push([90,-187,africaKopje])

// Asian Leopards: OpenStreetMap's two long buildings beside the path at (-200,340) are the Amur leopard (block 54, OSM point
// (-202,332)) and snow leopard (block 55, (-188,343)) habitats. Both are now tall dark mesh enclosures instead of solid walls:
// mesh sides and roof, climbing logs and high shelves, rock ledges, plants (grass and shrubs for the Amur, rocks and conifers
// for the snow leopard), and one leopard each. Guesses: the 7 m height, everything inside, and the leopard spots.
// The Amur leopards' passageway: a steel and mesh tunnel from their yard across and above the visitor path to a shut gate
// at the snow leopards' side. Sources and guesses are in habitats/leopard.md. s runs along it from the yard's fence, w across.
const LEOPARD_CHUTE={x:-199.5,z:335.54,ux:.634,uz:.773,y:57.2,half:.85,tall:1.8,ends:[8,9.12],deck:-1.95,base:[-197.8,332.6],turn:6.85,over:[2,3.3]}
const chuteAt=(s,w=0)=>{const D=LEOPARD_CHUTE;return [D.x+D.ux*s+D.uz*w,D.z+D.uz*s-D.ux*w]}
function leopardChute(net,post){
 const D=LEOPARD_CHUTE,{y,half:h,tall}=D,top=y+tall,P=(s,w,v)=>{const [x,z]=chuteAt(s,w);return [x,v,z]}
 const quad=(a,b,c,d)=>net.push(...a,...b,...c,...a,...c,...d)
 const [e0,e1]=D.ends
 for(const [w,e] of [[-h,e0],[h,e1]]){
   quad(P(0,w,y),P(e,w,y),P(e,w,top),P(0,w,top))
   // Round pipe rails at the bottom, lighter ones at the top, and flat posts between them.
   L(scene,post,P(D.deck,w,y-.05),P(e,w,y-.05),.075);L(scene,post,P(0,w,top),P(e,w,top),.045)
   for(let i=0;i<=7;i++){const s=e*i/7;L(scene,post,P(s,w,y-.05),P(s,w,top),i%7?.03:.055)}
 }
 quad(P(0,-h,top),P(e0,-h,top),P(e1,h,top),P(0,h,top));quad(P(0,-h,y),P(e0,-h,y),P(e1,h,y),P(0,h,y))
 for(let i=0;i<=7;i++){const a=P(e0*i/7,-h,top),b=P(e1*i/7,h,top);L(scene,post,a,b,.03);a[1]=b[1]=y-.05;L(scene,post,a,b,.03)}
 // The gate at the far end is shut.
 quad(P(e0,-h,y),P(e1,h,y),P(e1,h,top),P(e0,-h,top));L(scene,post,P((e0+e1)/2,0,y),P((e0+e1)/2,0,top),.03);L(scene,post,P(e0,-h,y+.9),P(e1,h,y+.9),.03)
 // A timber landing inside the yard, level with the tunnel floor.
 const yaw=Math.atan2(D.ux,D.uz),[mx,mz]=chuteAt(D.deck/2),m=B(scene,'#8a7258',mx,y-.06,mz,h*2,.12,-D.deck,box);m.rotation.y=yaw
 for(const w of [-h+.1,h-.1]){const [x,z]=chuteAt(D.deck+.12,w);L(scene,'#5a4a3a',[x,H(x,z)-.2,z],[x,y-.1,z],.11)}
}
// What grows in the leopards' yards: long green grass and pink-flowered shrubs for the snow leopards, thin fine grass and
// plain leafy shrubs on bare soil for the Amurs. Sources and guesses are in habitats/leopard.md. Returns the shrubs, [x, z, r],
// for the cats to walk round.
function leopardPlants(p,snow,rocks,ramps,keep){
 let k=snow?4021:911;const rnd=()=>(k=k*16807%2147483647)/2147483647,rr=(a,b)=>a+rnd()*(b-a)
 const xs=p.map(q=>q[0]),zs=p.map(q=>q[1]),x0=Math.min(...xs),x1=Math.max(...xs),z0=Math.min(...zs),z1=Math.max(...zs)
 const edge=(x,z)=>{let d=1e9;for(let j=1;j<p.length;j++){const [a,b]=p[j-1],u=p[j][0]-a,v=p[j][1]-b,q=Math.max(0,Math.min(1,((x-a)*u+(z-b)*v)/(u*u+v*v)));d=Math.min(d,Math.hypot(x-a-u*q,z-b-v*q))}return d}
 const ramp=(x,z)=>{let d=1e9;for(const [a,,b,X,,Z] of ramps){const u=X-a,v=Z-b,q=Math.max(0,Math.min(1,((x-a)*u+(z-b)*v)/(u*u+v*v)));d=Math.min(d,Math.hypot(x-a-u*q,z-b-v*q))}return d}
 const shrubs=[]
 for(let i=0;i<900&&shrubs.length<(snow?6:4);i++){const x=rr(x0,x1),z=rr(z0,z1),s=rr(.5,.72);if(!inside(x,z,p))continue
   const e=edge(x,z);if(e<s+.2||e>s+.75||rockGap(rocks,x,z)<s+1.5||ramp(x,z)<s+1.3||keep.some(q=>Math.hypot(q[0]-x,q[1]-z)<3)||shrubs.some(q=>Math.hypot(q[0]-x,q[1]-z)<4)||nearest(x,z).d<2)continue
   shrubs.push([x,z,s])}
 if(cpu)return shrubs
 const M=new T.Matrix4(),O=new T.Object3D(),many=(geo,color,list)=>{if(!list.length)return
   const m=new T.InstancedMesh(geo,new T.MeshLambertMaterial({color:'#fff',vertexColors:!!geo.attributes.color,side:T.DoubleSide}),list.length),c=new T.Color()
   list.forEach(([x,y,z,a,b,q,w,tint],i)=>{O.position.set(x,y,z);O.rotation.set(a,b,q,'YXZ');O.scale.setScalar(w);O.updateMatrix();m.setMatrixAt(i,O.matrix);m.setColorAt(i,c.set(pickOf(color,tint)))})
   m.receiveShadow=true;m.frustumCulled=false;m.userData.yardPlants=true;scene.add(m);tileProp(m)}
 const pickOf=(a,t)=>a[Math.floor(t*a.length)]
 // One tuft: thin blades that arch outward, dark at the foot.
 const tuft=(n,tall,lean,w)=>{const pos=[],nor=[],col=[],idx=[]
   for(let i=0;i<n;i++){const a=rnd()*tau,h=tall*rr(.6,1),l=lean*rr(.3,1),bx=rr(-.09,.09),bz=rr(-.09,.09),dx=Math.sin(a),dz=Math.cos(a),b0=pos.length/3
     for(const [q,W,g] of [[0,1,.42],[.45,.85,.78],[.8,.5,1]])for(const e of [-1,1]){pos.push(bx+dx*l*q*q+dz*e*w*W,h*(q-.16*q*q*l/tall),bz+dz*l*q*q-dx*e*w*W);nor.push(dx*.3,.95,dz*.3);col.push(g,g,g)}
     pos.push(bx+dx*l,h*(1-.2*l/tall),bz+dz*l);nor.push(dx*.3,.95,dz*.3);col.push(1.1,1.1,1)
     idx.push(b0,b0+1,b0+2,b0+1,b0+3,b0+2,b0+2,b0+3,b0+4,b0+3,b0+5,b0+4,b0+4,b0+5,b0+6)}
   const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('normal',new T.Float32BufferAttribute(nor,3));g.setAttribute('color',new T.Float32BufferAttribute(col,3));g.setIndex(idx);return g}
 const grass=[],want=snow?1400:330
 for(let i=0;i<want*6&&grass.length<want;i++){const x=rr(x0,x1),z=rr(z0,z1),q=S(x*.55+1)+S(z*.62+x*.2)+S((x-z)*.31)
   if(!inside(x,z,p)||edge(x,z)<.16||rockGap(rocks,x,z)<.03||shrubs.some(q=>Math.hypot(q[0]-x,q[1]-z)<q[2]*.7))continue
   // Bare patches between: small ones among the snow leopards' grass, wide ones on the Amurs' soil.
   if(q<(snow?-1.15:-.1)&&rnd()<.9)continue
   grass.push([x,H(x,z)-.02,z,0,rnd()*tau,0,rr(.7,1.15),rnd()])}
 many(snow?tuft(11,.38,.26,.0095):tuft(17,.5,.42,.0045),snow?['#6f9a35','#7fa83f','#5f8c30','#8bb04a']:['#8a9a55','#9aa866','#7b8f4b'],grass)
 // Shrubs: a dark heart, arching twigs covered in small leaves, and flowers toward the tips.
 const leaf=new T.BufferGeometry();leaf.setAttribute('position',new T.Float32BufferAttribute([0,0,0,.4,.05,.5,0,-.03,1,-.4,.05,.5],3));leaf.setIndex([0,1,2,0,2,3]);leaf.computeVertexNormals()
 const leaves=[],bells=[],stars=[],month=habitatClock().month+1,share=month>=5&&month<=11?1:.25
 for(const [x,z,s] of shrubs){const y=H(x,z);B(scene,'#33472a',x,y+s*.46,z,s*.6,s*.46,s*.6,round)
   const sprig=(X,Y,Z,yaw,pitch,big,tip)=>{leaves.push([X,Y,Z,pitch+rr(-.55,.55),yaw+rr(-1,1),rr(-.6,.6),rr(.06,.1)*big,rnd()])
     if(snow&&rnd()<tip){const t=[X+Math.sin(yaw)*.03,Y+.03,Z+Math.cos(yaw)*.03,rr(-.6,.6),yaw+rr(-.8,.8),0];stars.push([...t,rr(.032,.046),rnd()]);if(rnd()<share)bells.push([t[0],t[1]+.014,t[2],...t.slice(3),rr(.014,.02),rnd()])}}
   // A leafy skin all round the heart, down to the ground, lumpy rather than smooth.
   for(let i=0;i<1050;i++){const v=rnd()*1.5,a=rnd()*tau,q=1+.09*S(a*5+x)+.07*S(v*6+a*3)+rr(-.1,.07),c=Math.cos(v*.98),e=Math.sin(v*.98);sprig(x+Math.sin(a)*s*.86*q*Math.max(c,.05),y+.05+s*1.0*q*e,z+Math.cos(a)*s*.86*q*Math.max(c,.05),a,.95*c,1.45,.16)}
   // Long young twigs that arch up and over beyond it.
   for(let i=0;i<18;i++){const a=rnd()*tau,far=s*rr(.75,1.2),up=s*rr(1.15,1.5);for(let j=5;j<=14;j++){const q=j/14,d=far*q;for(const e of [-1,1])sprig(x+Math.sin(a)*d+Math.cos(a)*e*.025,y+up*S(q*2.1)*(1-.12*q),z+Math.cos(a)*d-Math.sin(a)*e*.025,a+e*.9,.1,1,q>.7?.5:.12)}}}
 many(leaf,snow?['#3f6b2c','#4d7a33','#5b8439','#7a6a3c']:['#4a7a34','#5c8c3c','#6b9a45'],leaves)
 if(snow){many(leaf,['#b5786a','#a86a5e','#c48d7c'],stars);many(new T.ConeGeometry(1,2.4,5).rotateX(Math.PI/2),['#f6e6ea','#f2d3dc','#fbf1f2'],bells)}
 return shrubs
}
function leopardCage([p],snow,who){
 const first=!northDetails.has(p)
 const post='#2b302c',base=Math.min(...p.map(([x,z])=>H(x,z))),top=Math.max(...p.map(([x,z])=>H(x,z)))+7,net=[];let chute=false
 for(let j=1;j<p.length;j++){const [x,z]=p[j-1],[u,v]=p[j],n=Math.max(1,Math.ceil(Math.hypot(u-x,v-z)/4))
   for(let k=0;k<n;k++){const X=x+(u-x)*k/n,Z=z+(v-z)*k/n;L(scene,post,[X,H(X,Z)-.3,Z],[X,top,Z],.12)}
   L(scene,post,[x,top,z],[u,top,v],.1);const a=H(x,z)-.3,b=H(u,v)-.3
   // The passageway opens through one side: mesh to the left, to the right, below and above the hole.
   const D=LEOPARD_CHUTE,len=Math.hypot(u-x,v-z),f=!snow&&!who&&((D.x-x)*(u-x)+(D.z-z)*(v-z))/len/len
   if(f>0&&f<1&&Math.hypot(x+(u-x)*f-D.x,z+(v-z)*f-D.z)<.3){
     const f0=f-D.half/len,f1=f+D.half/len,pt=(q,y)=>[x+(u-x)*q,y,z+(v-z)*q],low=q=>a+(b-a)*q
     for(const [q,w,lo0,lo1,hi] of [[0,f0,low(0),low(f0),top],[f1,1,low(f1),low(1),top],[f0,f1,low(f0),low(f1),D.y],[f0,f1,D.y+D.tall,D.y+D.tall,top]])net.push(...pt(q,lo0),...pt(w,lo1),...pt(w,hi),...pt(q,lo0),...pt(w,hi),...pt(q,hi))
     leopardChute(net,post);chute=true
   }else net.push(x,a,z,u,b,v,u,top,v,x,a,z,u,top,v,x,top,z)
   if(first)EarthMotion.wall(trailSolids,x,z,u,v,Math.min(a,b),top)}
 const sh=new T.Shape();sh.moveTo(p[0][0],-p[0][1]);for(const [x,z] of p.slice(1))sh.lineTo(x,-z)
 const rg=new T.ShapeGeometry(sh);rg.rotateX(-Math.PI/2);const rp=rg.attributes.position,idx=rg.index.array
 for(const i of idx)net.push(rp.getX(i),top,rp.getZ(i))
 if(!who&&!cpu)northNet(p,net,true)
 else if(first){
   northDetails.add(p)
   const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(net,3))
   scene.add(new T.Mesh(g,new T.MeshBasicMaterial({color:'#1e2620',transparent:true,opacity:.2,depthWrite:false,side:T.DoubleSide})))
 }
 const xs=p.map(q=>q[0]),zs=p.map(q=>q[1]),x0=Math.min(...xs),x1=Math.max(...xs),z0=Math.min(...zs),z1=Math.max(...zs)
 const free=(x,z)=>inside(x,z,p)&&nearest(x,z).d>2.2,rp2=()=>[x0+R()*(x1-x0),z0+R()*(z1-z0)]
 // Keep the ground cat's first rest position clear of the outcrops.
 const center=p.slice(0,-1).reduce(([a,b],[x,z],_,v)=>[a+x/v.length,b+z/v.length],[0,0])
 const rocks=[],firs=[],rock=snow||!who?['#9a9a94','#86867f','#a9a8a0']:['#8f7f68','#a08e74','#7d6f5c']
 for(let i=0,n=0;i<80&&n<5;i++){let [x,z]=rp2();if(!free(x,z))continue;n++;const s=1+R()*1.3;
   if(!who&&Math.hypot(x-center[0],z-center[1])<s+1.35)continue
   // Slide a boulder that would poke through the netting back inside.
   if(!who)for(let k=0;k<30;k++){let bd=1e9,X=0,Z=0;for(let j=1;j<p.length;j++){const [a,b]=p[j-1],u=p[j][0]-a,v=p[j][1]-b,f=Math.max(0,Math.min(1,((x-a)*u+(z-b)*v)/(u*u+v*v))),d=Math.hypot(x-a-u*f,z-b-v*f);if(d<bd){bd=d;X=(x-a-u*f)/d;Z=(z-b-v*f)/d}}if(bd>s+.12)break;const m=Math.min(.12,s+.13-bd);x+=X*m;z+=Z*m}
   B(scene,rock[n%3],x,H(x,z)+s*.35,z,s,s*.65,s*.85,round);rocks.push([x,z,s])}
 let shelf=null;const ramps=[]
 for(let i=0,n=0;i<80&&n<3;i++){const [x,z]=rp2();if(!free(x,z))continue;n++;const y=H(x,z),a=R()*6.3,l=4,h=2.5+n*.8
   L(scene,'#7a6650',[x,y,z],[x+Math.cos(a)*l,y+h,z+Math.sin(a)*l],.18);L(scene,'#5a4a3a',[x+Math.cos(a)*l,y,z+Math.sin(a)*l],[x+Math.cos(a)*l,y+h,z+Math.sin(a)*l],.14)
   const X=x+Math.cos(a)*l,Z=z+Math.sin(a)*l;Q(scene,'#8a7258',X,y+h+.05,Z,1.6,.12,1.2);ramps.push([x,y,z,X,y+h+.11,Z]);if(!shelf)shelf=[X,y+h+.11,Z,a]}
 for(let i=0;i<60;i++){const [x,z]=rp2();if(!free(x,z))continue;const y=H(x,z)
   if(snow&&i%5===0){if(rockGap(rocks,x,z)<.3)continue;firs.push([x,z]);L(scene,'#5a4636',[x,y,z],[x,y+1,z],.08);L(scene,'#2f5a3c',[x,y+.6,z],[x,y+3.6,z],.9,cone)}
   else for(let k=0;k<3;k++){const c=pick(snow?['#8a9468','#9aa070']:['#6f8f4a','#7e9a4a','#8aa055']),tip=[x+(R()-.5)*.6,y+.5+R()*.5,z+(R()-.5)*.6];if(who||cpu)L(scene,c,[x,y,z],tip,.05,cone)}}
 const shrubs=who?[]:leopardPlants(p,snow,rocks,ramps,[center,LEOPARD_CHUTE.base,...firs])
 if(!who&&shelf){leapingCats(p,shelf,snow?'snow':'leopard',{start:center,rocks:[...rocks,...shrubs.map(([x,z,r])=>[x,z,r*.8])],firs,ramps,chute:chute&&LEOPARD_CHUTE});return}
 if(who&&who.life){who.life(p,ramps,free);return}
 // Even if a shelf could not be placed, use the same animated ground animal.
 const put=who||((x,y,z,a)=>bigCats([[x,z,a,snow?'snow':'leopard',.85]],p,{speed:.8,pause:[10,30]}))
 if(shelf)put(shelf[0],shelf[1],shelf[2],shelf[3],true)
 {let best=null,bd=1e9;for(let i=0;i<80;i++){const [x,z]=rp2();if(!free(x,z))continue;const d=nearest(x,z).d;if(d>3.2&&d<bd){bd=d;best=[x,z]}}
  if(best){const [x,z]=best,n=nearest(x,z);put(x,H(x,z),z,Math.atan2(n.X-x,n.Z-z),false)}}
}

// Sun Bear Forest (Asian Passage), above the lower stretch of OpenStreetMap's "Sun Bear Trail". The zoo describes a forest
// built for climbers, with waterfalls, streams and three layers of planting, for Malayan sun bears and lion-tailed macaques.
// A low rock wall along the trail, a waterfall and stream, dead-tree climbing frames with platforms, dense palms and ferns,
// two small black sun bears with golden chest crescents, and a few lion-tailed macaques. Guesses: which side of the trail
// the habitat is on, its size, the wall, and where everything sits.
function sunBear(x,y,z,a){
 const g=group(scene,x,y,z,a),k='#1a1816'
 B(g,k,0,.42,0,.28,.28,.45,round);B(g,k,0,.55,.45,.2,.19,.18,round);B(g,'#c9a25a',0,.46,.5,.13,.06,.05,round)
 B(g,'#b8976a',0,.5,.62,.08,.07,.07,round);for(const s of [-1,1])B(g,k,s*.13,.7,.44,.05,.05,.03,round)
 for(const [lx,lz] of [[-.15,.28],[.15,.28],[-.15,-.28],[.15,-.28]])L(g,k,[lx,.4,lz],[lx,0,lz],.08)
}
function liontailMacaque(x,y,z,a){
 const g=group(scene,x,y,z,a),k='#1d1b1a'
 B(g,k,0,.3,0,.13,.17,.22,round);B(g,'#b9b4aa',0,.46,.16,.15,.15,.12,round);B(g,k,0,.46,.24,.07,.07,.06,round)
 for(const [lx,lz] of [[-.07,.12],[.07,.12],[-.07,-.12],[.07,-.12]])L(g,k,[lx,.28,lz],[lx,0,lz],.03);L(g,k,[0,.3,-.2],[0,.1,-.6],.02)
}
function sunBearForest(){
 // Turn the east end back into the habitat before the public switchback on path 7.
 const wall=[[-56,179],[-46,173.5],[-38,171.5],[-29,171.5],[-28,165]],rock=['#7d7366','#8a8072','#6f675b']
 for(let j=1;j<wall.length;j++){const [x,z]=wall[j-1],[u,v]=wall[j],n=Math.ceil(Math.hypot(u-x,v-z)/1.6)
   for(let k=0;k<=n;k++){const X=x+(u-x)*k/n,Z=z+(v-z)*k/n;const sill=X>-44&&X< -32
     B(scene,rock[k%3],X,H(X,Z)+(sill?.04:.15),Z,.95,sill?.28:.5,.7,round)}
   EarthMotion.wall(trailSolids,x,z,u,v,Math.min(H(x,z),H(u,v))-.5,Math.max(H(x,z),H(u,v))+1.6)}
 // HG 36:52–37:13. Glazed shelter with ochre supports and dark
 // exposed rafters. Keep the roof cantilevered clear of the path.
 const bay=[[-44,173],[-41,172.25],[-38,171.5],[-35,171.5],[-32,171.5]]
 glassRun(sunBearForest,bay,.36,3.35)
 const y0=H(-38,171.5),dark='#443a31'
 for(const [x,z] of bay){
   const y=H(x,z)
   Q(scene,'#354239',x,y+1.92,z,.09,3.58,.09)
   if(x===-41||x===-35){
     Q(scene,'#a3602c',x,y+1.82,z,.28,3.73,.27)
     for(const h of [.69,2.86,3.05])Q(scene,dark,x,y+h,z,.31,.073,.31)
     L(scene,dark,[x,y+2.84,z],[x,y0+3.73,z+.95],.095)
   }
   if(x===-44||x===-32){
     Q(scene,'#b77932',x,y+1.81,z,.38,3.78,.38)
     Q(scene,dark,x,y+.46,z,.49,.93,.49)
     L(scene,dark,[x,y+2.26,z],[x,y0+3.75,z+1.75],.12)
   }
   Q(scene,dark,x,y0+3.73,173.35,.16,.26,5)
 }
 Q(scene,dark,-38,y0+3.94,173.35,13,.18,5.12)
 Q(scene,'#65503e',-38,y0+3.68,175.72,13,.36,.24)
 // Fallen climbing logs and a hanging cable on the forest side.
 const a=[-44,H(-44,166)+.26,166],b=[-35,H(-35,164)+1.53,164]
 const joint=[-39.4,(a[1]+b[1])*.5,165]
 L(scene,'#483525',a,joint,.31)
 L(scene,'#59412c',joint,b,.25)
 L(scene,'#392c21',joint,[-40,H(-40,167)+.06,167],.19)
 for(let i=0;i<26;i++){
   const x=-46+i*.57,z=167.9+1.4*S(i*4.5),y=H(x,z)
   if(Math.abs(x+40)<1.4)continue
   B(scene,i%2?'#524c40':'#665e4f',x,y+.05,z,.72,.33+.15*S(i),.63)
   for(let k=0;k<6;k++){
     const angle=k*2.4+i
     L(scene,k%2?'#507939':'#729640',[x,y+.18,z],[x+C(angle)*.56,y+.85+.26*C(k+i),z+S(angle)*.56],.12,cone)
   }
 }
 L(scene,'#59412c',b,[-33,H(-33,163)+.23,163],.18)
 L(scene,'#66503b',joint,[-38,joint[1]+1.15,166],.13)
 for(let i=0;i<10;i++){
   const at=t=>[-46+t*1.4,y0+5.2-.062*t*(10-t),165]
   L(scene,dark,at(i),at(i+1),.032)
 }
 for(const x of [-46,-32])L(scene,dark,[x,H(x,165),165],[x,y0+5.4,165],.14)
 const inH=(x,z)=>x>-58&&x<-20&&z>143&&z<170&&nearest(x,z).d>4.5
 const fx=-40,fz=150,fy=H(fx,fz)
 for(const [dx,dy,s] of [[-1.6,1.2,2.4],[1.8,1,2.2],[0,2.6,2],[-.8,4,1.6],[1,4.4,1.4]])B(scene,pick(rock),fx+dx,fy+dy,fz,s,s*.8,s*.9,round)
 Q(scene,'#cfe6ea',fx,fy+2.6,fz+1.3,1.1,4.6,.12)
 const st=[[fx,fz+2],[-41,156],[-38,161],[-41,166]]
 for(let j=1;j<st.length;j++){const [x,z]=st[j-1],[u,v]=st[j],l=Math.hypot(u-x,v-z);Q(scene,'#4f8c92',(x+u)/2,(H(x,z)+H(u,v))/2+.05,(z+v)/2,1.6,.05,l+.6).rotation.y=Math.atan2(u-x,v-z)}
 const plats=[]
 for(let i=0,n=0;i<80&&n<3;i++){const x=-58+R()*38,z=143+R()*27;if(!inH(x,z)||Math.hypot(x-fx,z-fz)<5)continue;n++;const y=H(x,z),h=3+R()*1.5
   L(scene,'#8b7d6b',[x,y,z],[x,y+h+1.5,z],.2);for(let k=0;k<3;k++){const a=k*2.1+R();L(scene,'#8b7d6b',[x,y+h*.6,z],[x+Math.cos(a)*2,y+h+.6,z+Math.sin(a)*2],.09)}
   Q(scene,'#7a6450',x+.9,y+h,z,1.8,.14,1.5);plats.push([x+.9,y+h+.07,z,x])}
 for(let i=0;i<110;i++){const x=-58+R()*38,z=143+R()*27;if(!inH(x,z)||Math.hypot(x+39.6,z-168.7)<2)continue;const y=H(x,z),r=R()
   if(r<.2){const h=4+R()*4;L(scene,'#7a6a52',[x,y,z],[x,y+h,z],.15);for(let k=0;k<7;k++){const an=k*.9+R(),l=1.8+R()*.6;L(scene,pick(['#3f7d3a','#4b8a3f','#2f6b34']),[x,y+h,z],[x+Math.cos(an)*l,y+h-.6,z+Math.sin(an)*l],.1,cone)}}
   else for(let k=0;k<5;k++){const an=R()*6.3;B(scene,pick(['#2f6b34','#3f7f3a','#4a8a44']),x+Math.cos(an)*.6,y+.5+R()*.5,z+Math.sin(an)*.6,.9,.07,.38,round).rotation.set(0,-an,.6)}}
 if(plats[0])sunBears(plats[0],inH,sunBearNest(-36.4,165.9,[-37.5,173.8]))
 macaqueTroop(plats.slice(1),inH)
}
AREA_HOOKS.push([-40,165,sunBearForest])

// The Andean bear and grizzly bear habitats on OpenStreetMap's outlines (ways 1481448806 and 1481448808) beside the walkway
// that runs north-east from (47,172). Glass and a low wall where the walkway runs alongside, rock and wire elsewhere (catYard).
// Grizzlies: a pool fed by a stream, logs, boulders and conifers, two big brown bears. Andean bears: a steep planted slope
// with climbing trees and logs, two black bears with cream face markings. Guesses: everything inside the outlines.
const ANDEAN_YARD=[[55.4,161.4],[80.2,133.9],[65.2,120.8],[42.6,137.6],[49.9,151.6],[55.4,161.4]]
const GRIZZLY_YARD=[[83.9,104.9],[97,117.5],[109.4,106.1],[122.6,95.2],[110.5,80.7],[83.9,104.9]]
function bear(x,y,z,a,andean,sitting){
 const c=andean?'#1d1b19':'#6b4a2e',g=group(scene,x,y,z,a),s=andean?.75:1.15;g.scale.setScalar(s)
 if(sitting){B(g,c,0,.55,-.1,.38,.48,.38,round);B(g,c,0,1.05,.05,.26,.24,.24,round)}
 else{B(g,c,0,.6,0,.38,.38,.68,round);B(g,c,0,.78,-.1,.34,.3,.3,round);B(g,c,0,.72,.62,.24,.22,.24,round)}
 const hz=sitting?.2:.82,hy=sitting?1.05:.72
 if(!sitting)B(g,c,0,hy,hz,.24,.22,.24,round)
 B(g,andean?'#d8c9a0':'#8a6a48',0,hy-.06,hz+.2,.12,.1,.12,round);B(g,'#141210',0,hy-.04,hz+.31,.05,.04,.03,round)
 if(andean)for(const sx of [-1,1])B(g,'#d8c9a0',sx*.12,hy+.06,hz+.12,.07,.05,.04,round)
 for(const sx of [-1,1])B(g,c,sx*.16,hy+.2,hz-.05,.07,.07,.05,round)
 if(!sitting)for(const [lx,lz] of [[-.22,.42],[.22,.42],[-.22,-.42],[.22,-.42]])L(g,c,[lx,.5,lz],[lx,0,lz],.12)
}
function northBears(){
 for(const [p,andean] of [[GRIZZLY_YARD,false],[ANDEAN_YARD,true]]){
   const dense=[p[0]];for(let j=1;j<p.length;j++){const [x,z]=p[j-1],[u,v]=p[j],n=Math.ceil(Math.hypot(u-x,v-z)/4);for(let k=1;k<=n;k++)dense.push([x+(u-x)*k/n,z+(v-z)*k/n])}
   catYard(dense);const xs=p.map(q=>q[0]),zs=p.map(q=>q[1]),x0=Math.min(...xs),x1=Math.max(...xs),z0=Math.min(...zs),z1=Math.max(...zs)
   const free=(x,z,d)=>inside(x,z,p)&&nearest(x,z).d>d,rp=()=>[x0+R()*(x1-x0),z0+R()*(z1-z0)],rock=['#8a8478','#9a9386','#7c766b']
   // Reserve a clear bank just above the near corner of the pool.
   const bank=[98.7,111.9],nearBank=(x,z)=>!andean&&Math.hypot(x-bank[0],z-bank[1])<3.3
   const wet=(x,z)=>!andean&&Math.hypot(x-100,(z-103)/.7)<6
   const props=[]
   for(let i=0,n=0;i<90&&n<6;i++){const [x,z]=rp();if(!free(x,z,5)||wet(x,z)||nearBank(x,z))continue;n++;const s=1+R()*1.4;props.push([x,z,s]);B(scene,rock[n%3],x,H(x,z)+s*.3,z,s,s*.65,s*.85,round)}
   for(let i=0,n=0;i<90&&n<3;i++){const [x,z]=rp();if(!free(x,z,5)||wet(x,z)||nearBank(x,z))continue;n++;const y=H(x,z),a=R()*6.3;for(const k of [-1.5,-.5,.5,1.5])props.push([x+Math.cos(a)*k,z+Math.sin(a)*k,.6]);L(scene,'#6b5a46',[x-Math.cos(a)*2,y+.3,z-Math.sin(a)*2],[x+Math.cos(a)*2,y+.4,z+Math.sin(a)*2],.3)}
   if(!andean){const cx=100,cz=103,cy=H(cx,cz)+.08,sh=new T.Shape();for(let k=0;k<12;k++){const a=k/12*6.283,r=4.2+(k%3)*.5,X=cx+Math.cos(a)*r,Z=cz+Math.sin(a)*r*.7;k?sh.lineTo(X,-Z):sh.moveTo(X,-Z)}
     const pg=new T.ShapeGeometry(sh);pg.rotateX(-Math.PI/2);pg.translate(0,cy,0);add(scene,pg,'#4f7f86',0,0,0,1,1,1)
     const st=[[110,88],[106,95],[103,99]];for(let j=1;j<st.length;j++){const [x,z]=st[j-1],[u,v]=st[j];Q(scene,'#5a8f96',(x+u)/2,(H(x,z)+H(u,v))/2+.06,(z+v)/2,1.3,.05,Math.hypot(u-x,v-z)+.5).rotation.y=Math.atan2(u-x,v-z)}
     for(let i=0,n=0;i<80&&n<5;i++){const [x,z]=rp();if(!free(x,z,6)||nearBank(x,z)||Math.hypot(x-cx,z-cz)<6)continue;n++;const y=H(x,z);L(scene,'#5a4636',[x,y,z],[x,y+1.2,z],.12);L(scene,'#2f5a3c',[x,y+.8,z],[x,y+6,z],1.4,cone)}}
   else for(let i=0,n=0;i<80&&n<4;i++){const [x,z]=rp();if(!free(x,z,6))continue;n++;const y=H(x,z),h=4+R()*2;props.push([x,z,.25]);L(scene,'#7a6a52',[x,y,z],[x,y+h,z],.2)
     for(let k=0;k<3;k++){const a=k*2.1+R();L(scene,'#7a6a52',[x,y+h*.5+k*.5,z],[x+Math.cos(a)*1.8,y+h*.7+k*.5,z+Math.sin(a)*1.8],.09)}B(scene,'#4b7f3f',x,y+h+.4,z,2,1,2,round)}
   const bears=[]
   const food=andean?null:scatterFeed(p,{n:[4,6],colors:['#b9c3c6','#c0703a','#9a4a5a','#b9c3c6']})
   for(let i=0,n=0;i<300&&n<2;i++){
     let [x,z]=!andean&&i===0?bank:rp()
     if(!free(x,z,4.5)||nearest(x,z).d>9||n&&nearBank(x,z))continue
     n++
     const a=!andean&&i===0?-.65:Math.atan2(70-x,150-z)+R()-.5
     if(andean&&!inside(x,z,ANDEAN_HALF))[x,z]=n===1?[60,150]:[53,143]
     actor(()=>bearActor(x,z,a,andean),g=>{bears.push(g);const o=bearRoam(andean,bears);if(food){o.spot=food.spot(g,o.spot);o.atGoal=food.atGoal;o.interrupt=food.interrupt}return roamer(g,andean?ANDEAN_HALF:p,o)})}
   if(andean){slothDivide();slothFamily(props)}
 }
}
AREA_HOOKS.push([62,140,northBears])
// Native plants on the bank of the elephant pool in Elephant Odyssey: Del Mar manzanita, white sage and coast buckwheat, as the
// zoo lists them (habitats/native-garden.md). The manzanita flowers in winter, and the wild hummingbirds come to it. The mix
// changes with the month: share of flower clusters open, then share of berry clusters.
const NATIVE_BLOOM=[.55,1,1,.4,.06,0,0,0,0,0,0,.14],NATIVE_BERRY=[0,0,0,.25,.7,.8,.7,.55,.4,.25,.1,0]
const NATIVE_BED={manzanita:[[-217.7,110.1,1.3,.95],[-216.1,112.6,1.4,1.05],[-214.2,109.6,1.5,1.15],[-217.1,115.1,1.05,.8],[-211.6,110.9,1.45,1.1]],
 sage:[[-219,109.3,.6],[-217.9,112.4,.55],[-214.4,111.8,.75],[-212.6,113.2,.7],[-215.6,109.9,.6],[-209.9,112.4,.75],[-212.9,109.4,.7]],
 buckwheat:[[-218.8,110.9,.42],[-217.3,113.8,.4],[-215.9,114.7,.45],[-214.4,113.6,.5],[-213,111.6,.48],[-216.9,111.1,.4],[-210.4,110.3,.5]]}
// Many small flat shapes in one mesh, each [root, direction, face normal, length, half width]. outline: [along, half width] steps.
function leafCards(p,color,cards,outline=[[0,.15],[.4,1],[.75,.8],[1,0]]){
 if(!cards.length)return
 const pos=[],nor=[],idx=[],D=new V(),N=new V(),W=new V()
 for(const [a,d,n,len,w] of cards){D.set(...d).normalize();N.set(...n);N.addScaledVector(D,-N.dot(D)).normalize();W.crossVectors(D,N);const k=pos.length/3
   for(const [q,f] of outline)for(const e of f?[-1,1]:[0]){pos.push(a[0]+D.x*len*q+W.x*w*f*e,a[1]+D.y*len*q+W.y*w*f*e,a[2]+D.z*len*q+W.z*w*f*e);nor.push(N.x,N.y,N.z)}
   for(let i=0;i<outline.length-1;i++){const m=k+i*2,T3=outline[i+1][1]?[[m,m+1,m+2],[m+1,m+3,m+2]]:[[m,m+1,m+2]];for(const [x,y,z] of T3)idx.push(x,y,z,x,z,y)}}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('normal',new T.Float32BufferAttribute(nor,3));g.setIndex(idx);add(p,g,color,0,0,0,1,1,1)
}
function nativeGarden(){
 const month=habitatClock().month,open=NATIVE_BLOOM[month],ripe=NATIVE_BERRY[month],rnd=k=>{const v=Math.sin(k*12.9898+4.1)*43758.5453;return v-Math.floor(v)}
 const bead=new T.SphereGeometry(1,5,3),twig=new T.CylinderGeometry(.8,1,1,4,1,true),G=NATIVE_BED,leaf=[[],[],[]],sageLeaf=[[],[]],small=[[],[]],edge=[]
 G.flowers=[]
 // Manzanita: crooked red-brown stems from one base, upright oval leaves at the twig ends, clusters hanging among them.
 G.manzanita.forEach(([x,z,w,h],m)=>{const y=H(x,z)-.03,seed=m*900
   for(let i=0;i<15;i++){const a=i*2.4+m,o=Math.sqrt((i+.6)/15.6),R0=w*.5*o,top=h*(.95-.5*o*o),mid=[x+Math.cos(a+.35)*R0*.55,y+top*.34,z+Math.sin(a+.35)*R0*.55],tip=[x+Math.cos(a)*R0,y+top*.74,z+Math.sin(a)*R0]
     L(scene,'#4f2d24',[x+Math.cos(a)*.05,y,z+Math.sin(a)*.05],mid,.0125,twig);L(scene,'#5e372b',mid,tip,.0085,twig)
     for(let j=0;j<8;j++){const k=seed+100+i*20+j,b=a+(rnd(k)-.5)*3.4,l=.14+.16*rnd(k+.3),from=j%2?tip:[(mid[0]+tip[0])/2,(mid[1]+tip[1])/2,(mid[2]+tip[2])/2],q=[from[0]+Math.cos(b)*l,from[1]+.07+.2*rnd(k+.6),from[2]+Math.sin(b)*l];q[1]=Math.max(q[1],H(q[0],q[2])+.12)
       L(scene,'#7d5b49',from,q,.0045,twig)
       for(let n=0;n<11;n++){const f=n/11,c=n*2.4+k,at=[from[0]+(q[0]-from[0])*(.25+.75*f),from[1]+(q[1]-from[1])*(.25+.75*f),from[2]+(q[2]-from[2])*(.25+.75*f)],D=[Math.cos(c)*.75,.75+.5*f,Math.sin(c)*.75]
         leaf[(n+j+i)%3].push([at,D,[Math.cos(c)*.45,.8,Math.sin(c)*.45],.072+.028*rnd(k+n*.1),.021+.005*rnd(k+n*.2)])}
       const r=rnd(k+.9),flower=r<open*.8,berry=!flower&&r>1-ripe*.55
       if(flower||berry){const e=[q[0]+Math.cos(b)*.035,q[1]+.035,q[2]+Math.sin(b)*.035];L(scene,'#b0705c',q,e,.0032,twig)
         for(let n=0;n<(flower?8:7);n++){const c=n*2.4,d=.008+.022*Math.sqrt(n/11),X=e[0]+Math.cos(c)*d,Z=e[2]+Math.sin(c)*d,Y=e[1]-.008-.03*rnd(k+n*.37)
           if(flower)B(scene,n%4===0?'#eebfc4':n%2?'#fbf1ec':'#f6dcdc',X,Y,Z,.0105,.0132,.0105,bead);else B(scene,['#b98a72','#a8705f','#c2a07e'][n%3],X,Y,Z,.0085,.0078,.0085,bead)}
         if(flower)G.flowers.push([e[0],e[1],e[2]])}}}})
 // White sage: whitish stems, each ending in a rosette of long pale leaves.
 G.sage.forEach(([x,z,w],m)=>{const y=H(x,z)-.02,seed=9000+m*200
   for(let i=0;i<30;i++){const a=i*2.4+m,o=Math.sqrt((i+.5)/30),X=x+Math.cos(a)*w*.55*o,Z=z+Math.sin(a)*w*.55*o,top=[X,y+w*(.85-.42*o*o)*(.8+.35*rnd(seed+i)),Z]
     L(scene,'#b9b9a2',[x+Math.cos(a)*w*.18*o,y,z+Math.sin(a)*w*.18*o],top,.005,twig)
     for(let n=0;n<16;n++){const c=n*2.4+i,u=n/16,D=[Math.cos(c)*(1-.6*u),.12+1.1*u,Math.sin(c)*(1-.6*u)];sageLeaf[n%2].push([[top[0]-(top[0]-x)*.35*(1-u),top[1]-w*.36*(1-u),top[2]-(top[2]-z)*.35*(1-u)],D,[Math.cos(c)*-.35,1,Math.sin(c)*-.35],.14-.055*u,.021])}}})
 // Coast buckwheat: a low mound of tiny leaves under many round flower heads, cream turning pink and then rust as they age.
 G.buckwheat.forEach(([x,z,w],m)=>{const y=H(x,z)-.02,seed=14000+m*300
   for(let i=0;i<34;i++){const a=i*2.4+m,o=Math.sqrt((i+.5)/34),X=x+Math.cos(a)*w*.8*o,Z=z+Math.sin(a)*w*.8*o,Y=Math.max(y,H(X,Z))+w*(.62-.4*o*o),r=rnd(seed+i)
     L(scene,'#8a5a42',[x+Math.cos(a)*w*.25*o,y,z+Math.sin(a)*w*.25*o],[X,Y,Z],.003,twig)
     for(let n=0;n<10;n++){const c=n*2.4+i,f=n/10;small[n%2].push([[X-(X-x)*.5*(1-f),Y-w*.42*(1-f),Z-(Z-z)*.5*(1-f)],[Math.cos(c),.55,Math.sin(c)],[0,1,.2],.045,.0165])}
     if(i%3){const Q0=[X+Math.cos(a)*.03,Y+.07+.05*r,Z+Math.sin(a)*.03];L(scene,'#9a6048',[X,Y,Z],Q0,.0026,twig);const col=r<.5?'#f4e9dc':r<.78?'#e9c9bd':'#a8634a';for(let n=0;n<4;n++){const c=n*1.571;B(scene,col,Q0[0]+Math.cos(c)*.015,Q0[1]+(n%2)*.009,Q0[2]+Math.sin(c)*.015,.018,.0135,.018,bead)}}}})
 leaf.forEach((c,i)=>leafCards(scene,['#6f8258','#83946a','#5f734c'][i],c,[[0,.45],[.55,1],[1,0]]))
 sageLeaf.forEach((c,i)=>leafCards(scene,['#a3b29b','#b7c4ae'][i],c,[[0,.35],[.35,1],[1,0]]))
 small.forEach((c,i)=>leafCards(scene,['#6f8455','#84966a'][i],c,[[0,.4],[.5,1],[1,0]]))
 if(!NATIVE_BED.known){NATIVE_BED.known=true;for(let i=0;i<G.flowers.length;i+=4)ALOE_FLOWERS.push(G.flowers[i])}
}
AREA_HOOKS.push([-214,112,nativeGarden])
// Satellite photos show two yards inside the Andean bear outline, with a spur of tan rockwork between them that runs back to
// the den building they share. The nearer one keeps the Andean bears; the farther one is the sloth bears' (habitats/sloth-bear.md).
function slothDivide(){
 const [x,z]=[69.2,145.4],[u,v]=[57.4,127.4],D=Math.hypot(u-x,v-z),n=17,tan=['#b79f80','#a89072','#c2ab8b'],first=!slothDivide.built,yaw=Math.atan2(u-x,v-z)
 // Long overlapping ledges, each course set back from the one below, and a broken top line.
 for(let i=0;i<n;i++){const q=(i+.5)/n,X=x+(u-x)*q,Z=z+(v-z)*q,y=H(X,Z),h=1.7+.3*Math.sin(i*1.3)+.18*Math.sin(i*2.9)
   for(let k=0;k<4;k++){const w=Math.sin(i*2.7+k*1.9)*.14,f=k/3,m=B(scene,tan[(i+k*2)%3],X+Math.cos(yaw)*w,y+h*(.1+.25*k),Z-Math.sin(yaw)*w,.98-.42*f,h*.19,1.35-.25*f,round);m.rotation.set(.06*Math.sin(i*3+k),yaw+.12*Math.sin(i*4+k*2),.1*Math.sin(i*1.7+k*2.3))}}
 if(first){slothDivide.built=true;for(let i=0;i<4;i++){const f=q=>[x+(u-x)*q,z+(v-z)*q],[a,b]=f(i/4),[c,d]=f((i+1)/4);EarthMotion.wall(trailSolids,a,b,c,d,Math.min(H(a,b),H(c,d))-.5,Math.max(H(a,b),H(c,d))+2.2)}}
}

// Two Tiger Trail neighbours from OpenStreetMap's animal points: Malayan tapirs (48,378) on the trail's west side and the
// fishing cat (75,346) on the east side of its bend. Edges are offsets of the trail (4 m in, 16-18 m out) with glass and a low
// wall by the trail and rock and wire behind (catYard). Tapirs: a muddy pool, palms and ferns, two black tapirs with white
// saddles. Fishing cat: a stream-fed pool with reeds, a log over the water, one small grey spotted cat. Guesses: both edges
// (OSM has points only) and all contents.
const TAPIR_YARD=[[38.1,390.5],[43.7,386.4],[50,378.3],[53.2,371.1],[62,361.1],[51.5,351.8],[41.7,363.1],[38.1,370.8],[33.7,376.6],[29.8,379.1],[38.1,390.5]]
const FISHING_CAT_YARD=[[77,354.6],[75.9,345.7],[67.6,337.6],[75.8,328.9],[86.3,339.8],[88.9,353.6],[77,354.6]]
function tapir(x,y,z,a){
 const g=group(scene,x,y,z,a),k='#1c1b1a'
 B(g,k,0,.62,.3,.4,.42,.4,round);B(g,'#ecebe6',0,.66,-.1,.42,.44,.38,round);B(g,k,0,.6,-.45,.36,.38,.3,round)
 B(g,k,0,.6,.72,.2,.22,.26,round);L(g,k,[0,.55,.92],[0,.38,1.08],.07);for(const s of [-1,1])B(g,'#ecebe6',s*.12,.82,.68,.05,.06,.02,round)
 for(const [lx,lz] of [[-.2,.4],[.2,.4],[-.2,-.45],[.2,-.45]])L(g,k,[lx,.4,lz],[lx,0,lz],.08)
}
// The flattest spot within 10 m of o0 for a pond of radius r whose rim stays where ok(x,z), so ponds don't sit on slopes.
function flatSpot(o0,r,ok){const flat=([cx,cz])=>{let lo=1e9,hi=-1e9;for(let k=0;k<12;k++){const x=cx+Math.cos(k*.52)*r,z=cz+Math.sin(k*.52)*r*.75;if(!ok(x,z))return 1e9;const h=H(x,z);lo=Math.min(lo,h);hi=Math.max(hi,h)}return hi-lo}
 let best=o0,bs=flat(o0);for(let dx=-10;dx<=10;dx++)for(let dz=-10;dz<=10;dz++){const q=[o0[0]+dx,o0[1]+dz],f=flat(q);if(f<bs-.05){bs=f;best=q}}flatSpot.range=bs;return best}
function pond(cx,cz,r,col){let y=H(cx,cz);for(let k=0;k<8;k++)y=Math.max(y,H(cx+Math.cos(k*.785)*r*.8,cz+Math.sin(k*.785)*r*.6));y+=.05;const sh=new T.Shape();for(let k=0;k<12;k++){const a=k/12*6.283,q=r*(1+((k*7)%3-1)*.12),X=cx+Math.cos(a)*q,Z=cz+Math.sin(a)*q*.75;k?sh.lineTo(X,-Z):sh.moveTo(X,-Z)}
 const pg=new T.ShapeGeometry(sh);pg.rotateX(-Math.PI/2);pg.translate(0,y,0);add(scene,pg,col,0,0,0,1,1,1);pond.y=y
 // a muddy bank from the rim down to the ground, so on a slope the pool doesn't float
 const v=[];for(let k=0;k<12;k++){const e=[k,(k+1)%12].map(j=>{const a=j/12*6.283,q=r*(1+((j*7)%3-1)*.12)*1.02,X=cx+Math.cos(a)*q,Z=cz+Math.sin(a)*q*.75;return [X,Z,H(X,Z)-.15]})
   if(Math.max(y-e[0][2],y-e[1][2])<.25)continue;const [[x0,z0,h0],[x1,z1,h1]]=e;v.push(x0,y,z0,x1,y,z1,x1,h1,z1,x0,y,z0,x1,h1,z1,x0,h0,z0,x0,y,z0,x1,h1,z1,x1,y,z1,x0,y,z0,x0,h0,z0,x1,h1,z1)}
 if(v.length){const bg=new T.BufferGeometry();bg.setAttribute('position',new T.Float32BufferAttribute(v,3));bg.computeVertexNormals();add(scene,bg,'#6b5a42',0,0,0,1,1,1)}
 return y}
function tigerTrailNeighbours(){
 for(const [p,cat] of [[TAPIR_YARD,false],[FISHING_CAT_YARD,true]]){
   const dense=[p[0]];for(let j=1;j<p.length;j++){const [x,z]=p[j-1],[u,v]=p[j],n=Math.ceil(Math.hypot(u-x,v-z)/4);for(let k=1;k<=n;k++)dense.push([x+(u-x)*k/n,z+(v-z)*k/n])}
   catYard(dense);const xs=p.map(q=>q[0]),zs=p.map(q=>q[1]),x0=Math.min(...xs),x1=Math.max(...xs),z0=Math.min(...zs),z1=Math.max(...zs)
   const free=(x,z,d)=>inside(x,z,p)&&nearest(x,z).d>d,rp=()=>[x0+R()*(x1-x0),z0+R()*(z1-z0)]
   const pr=cat?3:4,[px,pz]=flatSpot(cat?[80,341]:[44,370],pr,(x,z)=>free(x,z,1.5));pond(px,pz,pr,cat?'#4f7f86':'#6b6a4e')
   for(let i=0;i<70;i++){const [x,z]=rp();if(!free(x,z,4)||Math.hypot(x-px,z-pz)<4.5)continue;const y=H(x,z)
     if(!cat&&i%4===0){const h=4+R()*3;L(scene,'#7a6a52',[x,y,z],[x,y+h,z],.14);for(let k=0;k<7;k++){const an=k*.9+R(),l=1.8+R()*.6;L(scene,pick(['#3f7d3a','#4b8a3f']),[x,y+h,z],[x+Math.cos(an)*l,y+h-.6,z+Math.sin(an)*l],.1,cone)}}
     else for(let k=0;k<4;k++){const an=R()*6.3;L(scene,pick(cat?['#7e9a4a','#8aa055']:['#2f6b34','#3f7f3a']),[x,y,z],[x+Math.cos(an)*.4,y+.8+R()*.6,z+Math.sin(an)*.4],.05,cone)}}
   if(cat){L(scene,'#6b513a',[px-3.5,pond.y+.2,pz-.5],[px+3.5,pond.y+.4,pz+.5],.22);fishingCat(p,px,pz,3,pond.y||H(px,pz),[[px+3.5,pond.y+.4,pz+.5],[px-3.5,pond.y+.2,pz-.5]])}
   else{const st=[];for(let i=0,n=0;i<300&&n<2;i++){const [x,z]=rp();if(!free(x,z,4)||nearest(x,z).d>9)continue;n++;st.push([x,z])}tapirs(p,st,[px,pz,4,pond.y])}
 }
}
AREA_HOOKS.push([60,360,tigerTrailNeighbours])

// Lost Forest's okapi habitat, at OpenStreetMap's okapi point (-72,400) between the Hippo Trail and the path above it, east of
// the hippo pool. Glass and a low wall where a path runs alongside, rock and wire elsewhere (catYard). Shady forest yard with
// broadleaf trees, ferns, a small pool, and two okapis (dark red-brown with striped white legs and rump). Guesses: the edges
// (OSM has a point only) and everything inside.
const OKAPI_YARD=[[-82,406],[-77,404],[-69.5,400.5],[-62,399.5],[-61.8,393],[-62,384],[-72,378],[-83,381],[-85,395],[-82,406]]
function okapi(x,y,z,a){
 const g=group(scene,x,y,z,a),c='#3b2219',w='#ecebe4'
 B(g,c,0,1.15,.1,.3,.32,.62,round);B(g,c,0,1.25,.4,.28,.3,.3,round);L(g,c,[0,1.3,.55],[0,1.75,.8],.12)
 B(g,'#4a2c20',0,1.85,.9,.13,.15,.26,round);B(g,w,0,1.8,1.08,.09,.1,.1,round);for(const s of [-1,1])B(g,c,s*.15,2.0,.82,.09,.05,.04,round)
 for(let k=0;k<5;k++)Q(g,k%2?c:w,0,1.05+k*.06,-.42,.56,.08,.12)
 for(const [lx,lz] of [[-.17,.4],[.17,.4],[-.17,-.38],[.17,-.38]]){for(let k=0;k<4;k++)L(g,k%2?c:w,[lx,.95-k*.2,lz],[lx,.75-k*.2,lz],.06);L(g,w,[lx,.15,lz],[lx,0,lz],.06)}
}
const OKAPI_TRUNKS=[]
function okapiForest(){
 const front=[-66.1,397.6],byFront=(x,z)=>Math.hypot(x-front[0],z-front[1])<2.4
 const p=OKAPI_YARD,dense=[p[0]];for(let j=1;j<p.length;j++){const [x,z]=p[j-1],[u,v]=p[j],n=Math.ceil(Math.hypot(u-x,v-z)/4);for(let k=1;k<=n;k++)dense.push([x+(u-x)*k/n,z+(v-z)*k/n])}
 catYard(dense);const free=(x,z,d)=>inside(x,z,p)&&nearest(x,z).d>d,rp=()=>[-85+R()*24,378+R()*28]
 const [ox,oz]=flatSpot([-76,388],2.6,(x,z)=>free(x,z,1.5));pond(ox,oz,2.6,'#4f7f86')
 for(let i=0,n=0;i<120&&n<6;i++){const [x,z]=rp();if(!free(x,z,5)||byFront(x,z)||Math.hypot(x-ox,z-oz)<4)continue;n++;const y=H(x,z),h=5+R()*3
   L(scene,'#6b5a46',[x,y,z],[x,y+h,z],.2);B(scene,pick(['#3f7d3a','#356f34','#4b8a3f']),x,y+h,z,2.6,1.4,2.6,round);if(!OKAPI_TRUNKS.some(([u,v])=>x===u&&z===v))OKAPI_TRUNKS.push([x,z])}
 for(let i=0;i<60;i++){const [x,z]=rp();if(!free(x,z,4)||byFront(x,z))continue;const y=H(x,z);for(let k=0;k<5;k++){const an=R()*6.3;B(scene,pick(['#2f6b34','#3f7f3a']),x+Math.cos(an)*.5,y+.4+R()*.4,z+Math.sin(an)*.5,.8,.06,.32,round).rotation.set(0,-an,.6)}}
 const st=[[...front,-1.12]]
 for(let i=0;i<300&&st.length<2;i++){
   const [x,z]=rp()
   if(!free(x,z,4.5)||nearest(x,z).d>9||Math.hypot(x-front[0],z-front[1])<4||Math.hypot(x-ox,z-oz)<3.5||trunkGap(x,z)<1.1)continue
   st.push([x,z])
 }
 okapis(p,st)
 duikerHide(...DUIKERS.hide);duikerFamily([ox,oz,2.6])
}
// Arching ferns round the back and ends of the place where the young black duiker tucks in, open toward the visitors.
function duikerHide(x,z,a){
 const leaf=[[],[]],rnd=k=>{const v=Math.sin(k*12.9898+2.3)*43758.5453;return v-Math.floor(v)},open=.8
 for(let m=0;m<8;m++){const q=open+1.45+m*(tau-2.9)/7,r=.5+.12*rnd(m),X=x+Math.cos(q)*r,Z=z+Math.sin(q)*r,y=H(X,Z),tall=.42+.2*rnd(m+9)
   for(let i=0;i<11;i++){const c=i*2.4+m,l=tall*(.8+.35*rnd(m*20+i)),at=k=>[X+Math.cos(c)*l*.95*k,y+l*(1.5*k-1.05*k*k)*1.25,Z+Math.sin(c)*l*.95*k];let from=at(0)
     for(let j=1;j<=13;j++){const to=at(j/13);if(j%4===0||j===13)L(scene,'#4d6b2f',from,to,.004),from=to;const w=.125*Math.sin(Math.PI*Math.min(1,.12+j/14.5))*(l/.5);for(const s of [-1,1])leaf[(i+m)%2].push([to,[-Math.sin(c)*s+.35*Math.cos(c),-.12,Math.cos(c)*s+.35*Math.sin(c)],[Math.cos(c)*.2,1,Math.sin(c)*.2],w,w*.16])}}}
 leaf.forEach((c,i)=>leafCards(scene,['#4f8a3a','#63a047'][i],c,[[0,.8],[.5,1],[1,0]]))
}
AREA_HOOKS.push([-72,392,okapiForest])

// The Guided Bus Tour roads: OpenStreetMap's private service roads inside the zoo (ways 5945208, 5946728, 79141695,
// 590830524, 1074916562 and Upper Park Way 266759303), which the tour buses use through the canyons. Drawn as 5.5 m asphalt
// ribbons that follow the ground (one mesh in all), skipped where a walkway is already drawn, with two parked tour buses.
// Visual only, like the Front Street bus lanes. Guesses: the width, and which service roads the tour actually uses.
const BUS_ROADS=[[[122.6,-73.2],[125.5,-101.3],[127.7,-138.6],[128.9,-157.6],[125.9,-175.7],[118.8,-191.0],[109.8,-198.6],[99.3,-201.9],[85.7,-204.1],[7.3,-204.5],[0.2,-204.5],[-20.1,-204.1],[-31.7,-203.0],[-39.0,-203.9],[-59.1,-210.4],[-68.0,-211.4],[-75.5,-209.4],[-84.3,-205.8],[-92.5,-198.1],[-104.6,-176.7],[-114.7,-158.9],[-130.7,-135.7],[-140.6,-120.1],[-150.8,-110.5],[-183.6,-92.4],[-195.4,-82.9],[-204.3,-71.3],[-212.5,-58.4],[-216.5,-47.3],[-220.7,-30.0],[-225.5,-18.1],[-232.7,-7.7],[-242.7,3.1],[-246.7,9.1],[-248.2,14.9],[-249.0,20.2],[-247.6,29.3],[-242.7,38.4],[-235.5,51.9],[-229.7,72.3],[-228.1,81.3],[-227.4,87.3],[-227.1,96.0],[-227.7,101.8],[-228.6,110.8],[-230.4,121.8],[-228.9,139.1],[-224.5,152.6],[-211.9,176.5],[-204.5,194.7],[-201.3,206.9],[-203.0,223.4],[-205.5,229.8]],[[-219.9,384.5],[-218.3,386.8],[-215.1,391.6],[-210.0,397.8],[-206.5,401.6],[-202.2,403.5],[-193.3,405.1],[-176.5,406.9],[-158.2,409.0],[-140.2,412.4],[-131.7,414.9],[-116.8,420.8],[-95.3,429.9],[-89.7,431.1],[-82.5,431.1],[-74.0,429.4],[-66.9,429.6],[-58.3,431.9],[-56.2,425.2],[-54.3,417.5],[-47.3,409.9],[-37.6,408.9],[-18.6,409.1],[1.4,409.8],[14.0,410.1],[28.4,405.5],[39.0,401.0],[45.6,398.2],[56.1,393.0],[60.3,388.0],[76.1,364.4],[84.3,352.1],[86.8,345.6],[90.6,340.4],[96.1,336.3],[109.4,332.2],[130.0,323.9],[135.2,316.5],[134.6,300.8],[134.5,299.5],[143.2,297.9]],[[-359.8,381.3],[-363.2,378.6],[-370.2,371.4],[-381.9,349.2],[-404.3,298.6],[-406.1,291.0],[-405.1,242.1],[-407.4,214.1],[-407.0,203.8],[-405.8,196.9],[-403.2,190.2],[-398.4,184.6],[-390.3,181.3],[-373.4,180.2],[-357.4,179.9],[-342.7,179.2],[-329.2,183.4],[-319.3,184.4],[-311.1,182.9],[-305.6,180.4],[-301.7,176.3],[-301.5,172.8],[-302.6,169.0],[-304.9,166.6],[-309.6,165.0],[-315.1,165.2],[-328.2,172.2],[-342.7,179.2]],[[121.5,-59.6],[92.9,-60.9],[89.2,-61.1],[86.7,-60.4],[83.8,-58.0],[41.0,-4.2],[35.8,0.3],[27.0,6.0],[14.9,11.8],[1.9,16.9],[-13.0,20.4],[-42.4,25.0],[-51.6,26.7],[-59.8,29.9],[-64.8,33.7],[-68.9,38.7],[-73.9,47.8],[-77.3,58.3],[-79.1,67.2],[-79.6,78.8],[-77.3,94.0],[-77.2,94.5],[-71.8,116.9],[-71.1,123.4],[-72.9,133.7],[-77.1,143.5],[-79.8,152.0],[-84.0,166.6]],[[-88.3,-70.3],[-88.7,-85.7],[-88.8,-88.2],[-87.2,-97.2],[-82.6,-109.9],[-72.8,-125.5],[-55.4,-143.4],[-44.2,-154.5],[-35.5,-168.7],[-23.9,-184.4],[-18.5,-192.9],[-19.0,-198.6],[-20.1,-204.1]],[[-282.2,453.1],[-327.6,457.4],[-337.2,457.6],[-343.0,456.9],[-347.9,454.8],[-352.3,449.5],[-355.2,436.5],[-360.9,391.0],[-359.8,381.3]]]
let busRoadsBuilt=false
function busRoads(){
 if(busRoadsBuilt)return;busRoadsBuilt=true
 const pos=[],w=2.75
 for(const r of BUS_ROADS){
   const pts=[];for(let j=1;j<r.length;j++){const [x,z]=r[j-1],[u,v]=r[j],n=Math.max(1,Math.ceil(Math.hypot(u-x,v-z)/3));for(let k=0;k<n;k++)pts.push([x+(u-x)*k/n,z+(v-z)*k/n])}
   pts.push(r.at(-1))
   const side=pts.map((p,j)=>{const a=pts[Math.max(j-1,0)],b=pts[Math.min(j+1,pts.length-1)],dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz)||1;return [dz/l*w,-dx/l*w]})
   for(let j=1;j<pts.length;j++){const [x,z]=pts[j-1],[u,v]=pts[j];if(nearest((x+u)/2,(z+v)/2).d<3.2)continue
     const [sx,sz]=side[j-1],[tx,tz]=side[j],A=[x+sx,H(x+sx,z+sz)+.07,z+sz],Bq=[x-sx,H(x-sx,z-sz)+.07,z-sz],C=[u+tx,H(u+tx,v+tz)+.07,v+tz],D=[u-tx,H(u-tx,v-tz)+.07,v-tz]
     pos.push(...A,...Bq,...C,...Bq,...D,...C)}
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.computeVertexNormals()
 const m=new T.Mesh(g,new T.MeshLambertMaterial({color:'#6c6e6a',side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}));m.receiveShadow=true;scene.add(m)
}
for(const r of BUS_ROADS)AREA_HOOKS.push([r[0][0],r[0][1],busRoads])

// Bornean binturongs at OpenStreetMap's point (-34,49), just west of the cheetah run and north of the curving path. A small
// tall mesh climbing enclosure (the Asian leopards' build) with logs, shelves and plants, and two binturongs: shaggy black,
// pale whiskered faces and long thick tails. Guesses: the enclosure's outline and height (OSM has a point only).
const BINTURONG_YARD=[[-48,36],[-33,35],[-31,46],[-37,50],[-48,46],[-48,36]]
function binturong(x,y,z,a){
 const g=group(scene,x,y,z,a),k='#1f1d1b'
 B(g,k,0,.32,0,.18,.2,.36,round);B(g,k,0,.4,.36,.13,.13,.14,round);B(g,'#9a948a',0,.38,.48,.07,.06,.07,round)
 for(const s of [-1,1])B(g,'#d8d4c8',s*.1,.52,.34,.04,.04,.03,round)
 for(const [lx,lz] of [[-.1,.22],[.1,.22],[-.1,-.22],[.1,-.22]])L(g,k,[lx,.3,lz],[lx,0,lz],.05)
 L(g,k,[0,.32,-.34],[0,.1,-1],.08)
}
AREA_HOOKS.push([-40,42,()=>leopardCage([BINTURONG_YARD],false,{life:binturongs})])

// HG Virtual Tour 46:30–46:52. The gate faces the open plaza, with
// Spineless Marvels to the right and the water-supported globe ahead.
// Gate, lights and artwork are estimates. The Alliance's Basecamp fact
// sheet gives the stone globe's height as seven feet.
const campTrees=[[183.2,419.2,7.7],[186.6,424,6.7],[194,415,6.8],[198.5,418.5,8.7],[199.4,434.1,5.9],[201.5,435.2,5.2],[207,435.5,7.6],[207,437,8.9],[211.8,436,8.2]]
const campGlobe={x:196.25,z:430.1,r:1.067,speed:0}
function globeInReach(){
 return Math.hypot(cam.position.x-campGlobe.x,cam.position.z-campGlobe.z)<2.35
}
function pushGlobe(){
 if(!globeInReach())return false
 campGlobe.speed=Math.min(1.9,campGlobe.speed+.94)
 return true
}
const campShrubs=[[-3.69,-.37,3.95],[-4.58,-6.16,3.62],[4.3,-9.53,4.46],[4.96,-12.1,3.3]]
const campYaw=Math.atan2(-.61,-.792)
function globeCourt(){
 const {x,z,r}=campGlobe
 // The pre-Basecamp elevation grid dips across the round fountain pad.
 // Blend the surrounding pavement to its centre. Avoid a lip at the rim.
 const level=H(x,z)
 for(let u=191;u<=202;u++)for(let v=425;v<=436;v++){
   const dist=Math.hypot(u-x,v-z)
   if(dist>5.5)continue
   const t=Math.min(1,Math.max(0,(dist-3.65)/1.85)),k=(v+300)*1001+u+480
   heights[k]=Math.round(level*100+(heights[k]-level*100)*t*t*(3-2*t))
 }
 // Supply these crowns to the same cutout foliage pass as the rest of the zoo.
 if(typeof patches!=='undefined'){
   for(const [u,t,h] of campShrubs){
     const x=187.3+C(campYaw)*u+S(campYaw)*t,z=414.95-S(campYaw)*u+C(campYaw)*t
     patches.push([x,H(x,z)+h*.72,z,3.45,h*1.33,1],[x,H(x,z)+h*.61,z+.46,3.18,h*1.16,2])
     patches.push([x,H(x,z)+.74,z,3.4,2.2,6])
   }
   patches.push([199.4,H(199.4,434.1)+2.54,434.1,3.92,3.4,5])
 }
 for(const [u,v,h] of campTrees)EarthMotion.addPackSolid(trailSolids,u,v,.18,H(u,v),H(u,v)+h)
 EarthMotion.addPackSolid(trailSolids,x,z,r,level-.1,level+2.5)
}
// The low play sculptures and fan palm flank the fountain in HG's 46:46–51
// approach. Locations are estimates leaving a full circuit around the stone.
function campSculptures(first){
 const place=(x,z,a,r,h)=>{
   const y=H(x,z),g=group(scene,x,y,z,a)
   if(first)EarthMotion.addPackSolid(trailSolids,x,z,r,y-.12,y+h)
   return g
 }
 const hare=place(191.62,431.79,1.17,.64,1.15),gold='#dfa03b',lit='#efbc60'
 B(hare,gold,0,.39,-.1,.42,.42,.66,round)
 B(hare,lit,0,.58,.47,.296,.297,.306,round)
 B(hare,lit,0,.51,-.74,.142)
 for(const s of [-1,1]){
   B(hare,gold,.31*s,.26,-.27,.18,.258,.34,round)
   B(hare,lit,.28*s,.092,-.03,.15,.097,.285)
   B(hare,lit,.16*s,.208,.325,.12,.205,.13)
   B(hare,lit,.16*s,.085,.405,.127,.077,.212)
   B(hare,lit,s*.156,.943,.325,.12,.365,.076,round).rotation.set(-.49,0,-s*.31)
   B(hare,'#c98443',s*.16,.957,.371,.076,.277,.049,round).rotation.set(-.49,0,-s*.31)
   B(hare,'#835226',.221*s,.625,.661,.035,.045,.041)
   B(hare,'#f1c77c',s*.073,.515,.733,.091,.085,.07)
 }
 B(hare,'#a56532',0,.571,.793,.045,.027,.033)
 const beetle=place(191.39,429.12,.93,.64,.49)
 B(beetle,'#192736',0,.201,-.09,.412,.2,.684,round)
 B(beetle,'#193862',0,.247,.399,.39,.202,.322,round)
 B(beetle,'#172535',0,.22,.663,.287,.163,.166)
 for(const s of [-1,1]){
   B(beetle,'#284c87',s*.179,.282,-.217,.248,.219,.596,round)
   for(let i=-1;i<=1;i++){
     const u=i*.327
     L(beetle,'#152843',[s*.28,.21,u],[s*.515,.31,u+.06],.053)
     L(beetle,'#142032',[s*.515,.31,u+.06],[s*.671,.049,u+.19*i],.048)
     B(beetle,'#142032',s*.68,.055,u+.19*i,.097,.049,.064)
     B(beetle,'#4e6999',s*.231,.482-.071*i*i,u-.214,.048,.029,.058)
   }
 }
 const palm=group(scene,199.4,H(199.4,434.1),434.1)
 for(let i=0;i<12;i++)B(palm,i%2?'#735641':'#644634',0,i*.193,0,.254,.207,.248,rod)
 // Folded, radiating blades share the public tree's trunk and collider.
 const blade=new T.ConeGeometry(1,1,4)
 for(let i=0;i<14;i++){
   const fan=group(palm,0,2.21,0,2.4*i)
   fan.rotation.order='YXZ'
   fan.rotation.x=.37+.98*(i%5)/4
   L(fan,'#85934a',[0,-.09,0],[0,.665,0],.033)
   for(let j=-5;j<=5;j++){
     const a=j*.166,h=1.04+.124*C(j*3+i)
     add(fan,blade,['#66862b','#698c33','#95a934','#44632b'][(j+5+i)%4],.5*h*S(a),.598+.5*h*C(a),.04*C(3*j),.083,h,.029).rotation.z=-a
   }
 }
}
function waterGlobe(){
 const {x,z,r}=campGlobe,y=H(x,z)
 const disk=(top,base,height,mid,color)=>add(scene,new T.CylinderGeometry(top,base,height,48),color,x,y+mid,z,1,1,1)
 disk(3,3,.032,-.002,'#81796c')
 disk(2.96,2.96,.032,.002,'#847f77')
 disk(1.99,1.99,.034,.009,'#494d50')
 disk(1.38,1.38,.04,.012,'#263339')
 disk(.79,.975,.621,.348,'#394042')
 disk(.984,1,.032,.054,'#222a2c')
 disk(.836,.801,.041,.66,'#202e34')
 disk(.824,.824,.016,.687,'#99b5bd')
 for(let i=0;i<12;i++){
   const a=tau*i/12
   B(scene,'#c2cbc9',x+S(a)*1.79,y+.028,z+C(a)*1.79,.069,.006,.069,rod)
 }
 // The speckled blue grain turns with the stone. Each push adds angular
 // velocity. Water drag slows it continuously, independent of frame rate.
 const a=actor(()=>{
   const g=group(scene,x,y+1.398,z),geo=new T.SphereGeometry(r,96,60)
   if(cpu){
     add(g,geo,'#567196',0,0,0,1,1,1)
     for(let i=0;i<44;i++){
       const p=i*2.4,b=i/22-1,k=Math.sqrt(1-b*b)
       B(g,'#4c6385',r*S(p)*k,r*b,r*C(p)*k,.028)
     }
   }else{
     const colors=[],p=geo.attributes.position,c=new T.Color('#5e7faf')
     for(let i=0;i<p.count;i++){
       const X=p.getX(i),Y=p.getY(i),Z=p.getZ(i)
       const vein=S(8*X+3*S(3*Y)+4*Z)+.65*C(13*Y+4*S(5*Z))
       // The polished blue stone picks up the bright sky above a dark horizon.
       const sky=.4+.53*Math.max(0,Y)+.32*Math.exp(-Math.pow(4*Y-2.94,2))
       const f=sky*(1+.06*vein+.08*S(295*X+422*Y+75*Z)+.12*Math.pow(Math.abs(C(vein*4)),21))
       colors.push(c.r*f,c.g*f,c.b*f)
     }
     geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
     const stone=new T.MeshPhongMaterial({vertexColors:true,specular:0xb8cfe6,shininess:36})
     // The stone rolls, the reflected sky does not. Approximate the bright
     // sky and dark tree line without a per-frame cube-camera render.
     stone.onBeforeCompile=shader=>{
       shader.uniforms.daylight=exhibitDay
       shader.fragmentShader='uniform float daylight;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
         vec3 reflection=inverseTransformDirection(reflect(-normalize(vViewPosition),normal),viewMatrix);
         float sky=smoothstep(.19,.86,reflection.y+.05*sin(reflection.z*13.)+.026*cos(reflection.x*24.));
         float glint=pow(max(0.,dot(reflection,normalize(vec3(.39,1.,.14)))),5.);
         outgoingLight+=daylight*(sky*vec3(.096,.175,.284)+glint*vec3(.355,.38,.39));
         #include <opaque_fragment>`)
     }
     g.add(new T.Mesh(geo,stone))
   }
   return g
 },g=>(a,t,dt)=>{
   if(campGlobe.speed<.004)return
   const drag=Math.exp(-.42*dt)
   g.rotation.y+=campGlobe.speed*(1-drag)/.42
   campGlobe.speed*=drag
 })
 campGlobe.ball=a.g
}
function campPlanting(x,z,scale){
 const g=group(scene,x,H(x,z),z,x+z)
 for(let i=0;i<9;i++){
   const a=i*2.4,h=scale*(.7+.29*C(5*i+x+z))
   const blade=B(g,['#678d32','#92a939','#416b30'][i%3],S(a)*h*.47,h*.62,C(a)*h*.47,.16,h*.84,.082)
   blade.rotation.set(.83,a,0,'YXZ')
 }
}
function campAnt(g,x,y){
 const ant=group(g,x,y,.09)
 for(const [dx,size] of [[-.22,.145],[0,.09],[.15,.103]])B(ant,'#763933',dx,0,0,size,size*.77,.09)
 for(const s of [-1,1])for(let i=-1;i<=1;i++){
   const knee=[i*.18,.04,s*.12]
   L(ant,'#4e2c25',[0,0,0],knee,.021)
   L(ant,'#4e2c25',knee,[i*.31,-.17,s*.21],.017)
 }
 for(const s of [-1,1]){
   L(ant,'#462722',[.19,.02,.036*s],[.267,.175,.097*s],.012)
   L(ant,'#462722',[.267,.175,.097*s],[.333,.207,.126*s],.011)
 }
 L(ant,'#496f16',[.21,0,0],[.47,.474,0],.017)
 B(ant,'#a9d52d',.42,.36,0,.17,.32,.035).rotation.z=-.62
}
function basecampGate(){
 const first=!basecampGate.built
 const x=187.3,z=414.95,y=H(x,z),a=campYaw
 const gate=group(scene,x,y,z,a),steel='#393b39',timber='#988578'
 const pair=(u,t)=>[x+C(a)*u+S(a)*t,z-S(a)*u+C(a)*t]
 const ground=(u,t)=>H(...pair(u,t))-y
 // Narrow transverse louvres leave stripes of daylight on the path.
 for(let i=0;i<19;i++)Q(gate,i%3?'#89847e':'#76726c',0,4.61,-i*.325,9.68,.085,.148)
 for(const u of [-4.22,-2.11,0,2.11,4.22])Q(gate,steel,u,4.48,-2.91,.125,.21,6.13)
 for(const t of [0,-2.9,-5.8]){
   Q(gate,steel,0,4.3,t,9.65,.23,.21)
   for(const s of [-1,1]){
     const u=3.95+s*.21,h=ground(u,t)
     L(gate,steel,[u,h-.12,t],[3.95-s*.87,4.3,t],.083)
     B(gate,steel,u,h+.035,t,.145,.11,.145,rod)
     if(first)EarthMotion.addPackSolid(trailSolids,...pair(u,t),.15,y+h-.16,y+4)
   }
 }
 for(let i=0;i<34;i++){
   const t=-.175*i,h=ground(-4.18,t)
   Q(gate,i%2?timber:'#8f7c6d',-4.18,(h+4.07)/2,t,.19,4.56-h,.161)
 }
 for(let j=0;j<5;j++){
   const t=-.56-j*1.14
   Q(gate,'#e4d8c3',-4.05,1.35,t,.11,1.22,1.055)
   Q(gate,steel,-3.97,1.95,t,.09,.32,.63)
   Q(gate,'#dda530',-3.91,1.96,t,.04,.11,.39)
 }
 if(first)EarthMotion.wall(trailSolids,...pair(-4.18,0),...pair(-4.18,-5.8),y-1,y+4,.14)
 Q(gate,'#252923',0,4.55,.12,9.68,.52,.16)
 Q(gate,'#ad4335',-.66,4.04,.13,3.27,.49,.12)
 for(const s of [-1,1]){
   const angle=s>0?0:pi
   if(first)placard(gate,0,4.62,.12+s*.087,6.1,.66,null,[['WILDLIFE EXPLORERS',.5,.79,'#67c747','900']],angle)
   if(first)placard(gate,-.66,4.04,.13+s*.067,3.18,.44,null,[['B A S E C A M P',.51,.68,'#fffdf6']],angle)
   for(const h of [3.86,4.23])B(gate,'#d2c3aa',-.66+s*1.55,h,.2,.026)
 }
 for(const u of [-4.51,-2.96,-1.36,.21,1.75,4.08])campAnt(gate,u,4.99)
 const shade=group(gate,-3.55,ground(-3.55,.44),.44)
 parasol(shade,0,2.58,0,1.85,'#31885f')
 if(first)EarthMotion.addPackSolid(trailSolids,...pair(-3.55,.44),.22,y-.4,y+3)
 // Leafy edges and square lanterns just beyond the pergola.
 for(const s of [-1,1])for(let j=0;j<6;j++){
   const u=s*(4.45+.12*S(3*j)),t=s<0?.9-j*.21:-1-j
   B(gate,['#729535','#4d712c','#89a13e'][j%3],u,ground(u,t)+.74,t,.67,.93+.41*S(j),.69,ball)
 }
 for(const t of [-7.25,-9.95,-12.65]){
   const u=3.28,h=ground(u,t)
   Q(gate,'#827364',u,h+.225,t,.41,.51,.41)
   Q(gate,steel,u,h+1.28,t,.19,1.72,.19)
   for(let k=0;k<7;k++)B(gate,'#d7c9a1',u,h+.64+.205*k,t+.099,.075,.075,.012)
   Q(gate,'#edf0cf',u,h+2.32,t,.23,.46,.23)
   for(const k of [-1,1])for(const m of [-1,1]){
     Q(gate,steel,u+.126*k,h+2.32,t+.126*m,.026,.5,.026)
     Q(gate,steel,u+.088*k,h+1.28,t+.088*m,.035,1.74,.035)
   }
   for(const s of [-1,1])for(let k=0;k<7;k++)
     B(gate,'#ddceb1',u+.099*s,h+.64+.205*k,t,.012,.084,.072)
   for(const s of [-1,1])Q(gate,steel,u,h+2.32+.26*s,t,.33,.065,.33)
   Q(gate,steel,u,h+2.6,t,.71,.04,.71)
   if(first)EarthMotion.addPackSolid(trailSolids,...pair(u,t),.23,y+h-.16,y+h+2.56)
 }
 // Break up the hard edge of the wall with branching, layered foliage.
 for(const [u,t,h] of campShrubs){
   const trunk=group(gate,u,ground(u,t),t)
   if(first)EarthMotion.addPackSolid(trailSolids,...pair(u,t),.13,trunk.position.y+y-.1,trunk.position.y+y+h)
   L(trunk,'#5b4934',[0,-.15,0],[0,h,0],.123)
   for(let j=0;j<9;j++){
     const a=j*2.4,k=.43+.5*(j%5)/5,dx=k*S(a),dz=k*C(a)
     const b=h*(.42+.57*j/9)
     L(trunk,'#665239',[0,b*.72,0],[dx,b,dz],.035)
     // Small solid sprays cover the end of each branch even when the
     // large foliage planes turn edge-on walking under the pergola.
     for(let m=0;m<7;m++){
       const r=2.4*m+a
       const blade=B(trunk,['#669532','#738633','#95af33','#537329'][m%4],dx+.158*S(r),b+.094*C(m),dz+.158*C(r),.087,.29,.055)
       blade.rotation.set(1.06+.56*S(m),r,.19*C(m+j),'YXZ')
     }
   }
 }
 for(let i=0;i<18;i++){
   const s=i%2?1:-1,pos=pair(s*((s<0?5.96:5.05)+.32*C(i)),-3-i*.46)
   if(nearest(...pos).d>2.25)campPlanting(...pos,1.16+.38*C(i*7))
 }
 // Shade and the low stone planter behind the globe. Keep the
 // path from the fountain to the eastern fork open on both sides.
 for(let j=0;j<10;j++){
   const x=198.55+.46*j,z=433.9+.2*j
   B(scene,j%2?'#a28d70':'#bba27e',x,H(x,z)+.2,z,.47,.39,.46)
   campPlanting(x,z+.27,1.47+.53*S(j))
   if(first&&j%2===0)EarthMotion.addPackSolid(trailSolids,x,z,.44,H(x,z)-.4,H(x,z)+.7)
 }
 for(const [x,z,h] of campTrees){
   if(x===199.4)continue // the ringed fan palm below has its own trunk
   L(scene,'#735841',[x,H(x,z)-.21,z],[x,H(x,z)+h,z],.18)
 }

 waterGlobe()
 campSculptures(first)
 for(let i=0;i<8;i++)campPlanting(190.5+.19*i,439.3+i*.9,1+.24*S(i))
 basecampGate.built=true
}
// The wood and spotted turtles of Marsh Meadows. Sources and guesses are in habitats/marsh-turtles.md.
function basecampTurtle(x,y,z,a,spotted=false,size=spotted?.55:1){
 const g=group(scene,x,y,z,a),u=g.userData,skin=spotted?'#23221f':'#4a3a2c',leg=spotted?'#2b2925':'#8a4d25'
 g.scale.setScalar(size)
 const wide=.078,tall=.05,long=.105,base=.04,up=new V(0,1,0)
 // A piece lying on the shell: q and w run from -1 to 1 across and along it.
 const lay=(c,q,w,sx,sy,sz,lift=0,turn=0)=>{const h=Math.sqrt(Math.max(.03,1-q*q-w*w)),n=new V(q/wide,h/tall,w/long).normalize()
   const m=B(g,c,q*wide+n.x*lift,base+h*tall+n.y*lift,w*long+n.z*lift,sx,sy,sz,round);m.quaternion.setFromUnitVectors(up,n);m.rotateY(turn);return m}
 B(g,spotted?'#8d7a4a':'#a98a4c',0,.027,0,.07,.016,.096,round)
 B(g,spotted?'#1d1d1b':'#4b3b28',0,base-.001,-.002,.084,.011,.112,round)
 B(g,spotted?'#262624':'#574428',0,base,0,wide,tall,long,basecampTurtle.dome??=new T.SphereGeometry(1,24,8,0,Math.PI*2,0,Math.PI/2))
 // Seams between the scales: a crooked line either side of the middle row, cross seams, and the rim.
 const at=(q,w,o=.0004)=>{const h=Math.sqrt(Math.max(.02,1-q*q-w*w)),n=new V(q/wide,h/tall,w/long).normalize();return [q*wide+n.x*o,base+h*tall+n.y*o,w*long+n.z*o]}
 const seam=(c,A,b,t,o)=>{for(let i=0;i<3;i++){const m=k=>at(A[0]+(b[0]-A[0])*k/3,A[1]+(b[1]-A[1])*k/3,o);L(g,c,m(i),m(i+1),t)}}
 const line=spotted?'#4a4a43':'#33271a',mid=[[.2,-.9],[.34,-.68],[.27,-.52],[.36,-.27],[.28,-.05],[.36,.17],[.27,.4],[.34,.58],[.2,.88]]
 for(const q of [-1,1]){
   mid.slice(1).forEach((b,i)=>seam(line,[q*mid[i][0],mid[i][1]],[q*b[0],b[1]],.0009))
   for(const [k,e] of [[1,-.6],[3,-.3],[5,.2],[7,.62]])seam(line,[q*mid[k][0],mid[k][1]],[q*(k===1||k===7?.62:.9),e],.0009)
   const rim=Array.from({length:9},(_,i)=>{const v=-1.35+i*2.7/8;return [q*.93*Math.cos(v),.93*Math.sin(v)]})
   rim.slice(1).forEach((b,i)=>seam(line,rim[i],b,.0009))
   // Growth ridges fan out across a wood turtle's scales.
   if(!spotted)for(const [x,z] of [[.62,-.42],[.64,-.05],[.62,.4]])for(let i=0;i<7;i++){const v=i/7*6.283+.3;seam(i%2?'#8d7443':'#46361f',[q*(x+.03*Math.cos(v)),z+.03*Math.sin(v)],[q*(x+.17*Math.cos(v)),z+.15*Math.sin(v)],.0011,0)}
 }
 for(const w of [-.52,-.05,.4])seam(line,[-.28,w],[.28,w],.0009)
 if(!spotted)for(const w of [-.72,-.28,.17,.6])for(let i=0;i<7;i++){const v=i/7*6.283;seam(i%2?'#8d7443':'#46361f',[.03*Math.cos(v),w+.03*Math.sin(v)],[.24*Math.cos(v),w+.16*Math.sin(v)],.0011,0)}
 if(spotted)for(const [q,w] of [[-.62,.3],[-.3,.62],[.12,.72],[.5,.5],[.7,.1],[.36,.16],[.02,.38],[-.2,.08],[-.55,-.12],[-.78,-.05],[-.36,-.42],[.08,-.18],[.44,-.28],[.72,-.34],[.2,-.6],[-.12,-.74],[-.52,-.62],[.5,-.68],[-.1,.88],[.84,.24]])lay('#f2c43c',q,w,.0042,.0012,.0042,.0042)
 u.head=limb(g,0,.036,.073,h=>{
   L(h,skin,[0,-.002,-.045],[0,.017,.036],.0145)
   if(!spotted)L(h,'#8a4d25',[0,-.0055,-.045],[0,.0125,.03],.0135,round)
   B(h,skin,0,.021,.05,.0185,.0155,.027,round);B(h,skin,0,.02,.071,.0115,.0115,.011,round)
   B(h,spotted?'#4a4030':'#7d5128',0,.0125,.0555,.0155,.0075,.0185,round)
   for(const s of [-1,1]){B(h,spotted?'#b98a4a':'#c9b46a',s*.0162,.0255,.06,.0046);B(h,'#0e0d0b',s*.0192,.0258,.0615,.0031)
     if(spotted){B(h,'#f2c43c',s*.0165,.022,.036,.0036);B(h,'#f2c43c',s*.011,.0325,.047,.0024)}}})
 L(g,skin,[0,.031,-.09],[0,.018,-.15],.0085,cone)
 u.legs=[[-1,1],[1,1],[-1,-1],[1,-1]].map(([s,d])=>limb(g,s*.05,.031,d*.06,p=>{
   const foot=[s*.036,-.0225,d*.016]
   L(p,leg,[-s*.012,0,0],[s*.021,-.008,d*.005],.0145);L(p,leg,[s*.021,-.008,d*.005],foot,.0118)
   B(p,skin,...foot,.0145,.0065,.0165,round)
   for(let i=-1;i<=1;i++)L(p,'#a3957a',[foot[0]+s*.006,foot[1],foot[2]+i*.007],[s*(.0555-Math.abs(i)*.003),-.0265,foot[2]+i*.0105],.0021,cone)}))
 // Basking: flat on the lower shell, neck out and up, legs stretched and spread. k runs from standing (0) to this (1).
 u.pose=(k,look=0,tuck=0,ph=0,amp=0,paddle=false)=>{
   u.legs.forEach((l,i)=>{const s=i%2?1:-1,front=i<2,w=Math.sin(ph+(i===0||i===3?0:Math.PI))*amp
     l.rotation.y=(1-k)*w*(paddle?.8:.45)+k*s*(front?-.35:.85)
     l.rotation.x=paddle?-.4*w:0
     l.rotation.z=s*(.17*k+(paddle?0:.3*amp*Math.max(0,Math.cos(ph+(i===0||i===3?0:Math.PI)))))
     l.scale.setScalar(1+.22*k)})
   u.head.position.z=.073+.02*k-.036*tuck;u.head.rotation.set(-.42*k*(1-tuck),look*(1-tuck),0,'YXZ')}
 u.pose(0)
 return g
}
function basecampCrocodile(x,y,z,a){
 const g=group(scene,x,y,z,a),c='#51543a',dark='#343728'
 B(g,c,0,0,0,.225,.13,.625,round)
 for(let i=-4;i<=4;i++)for(const s of [-1,1])B(g,dark,s*.063,.121-i*i*.0025,.114*i,.048,.023,.067)
 g.userData.head=limb(g,0,0,.495,h=>{
   B(h,c,0,.033,.102,.137,.089,.174,round)
   B(h,c,0,.018,.29,.103,.054,.205,round)
   for(const s of [-1,1]){
     B(h,c,s*.074,.106,.138,.044,.039,.046);B(h,'#d5b572',s*.106,.116,.154,.02)
     B(h,'#1a1814',s*.12,.118,.163,.006,.014,.006)
     B(h,dark,s*.032,.064,.427,.019,.014,.021)
     for(let i=0;i<8;i++)L(h,'#e3d8b1',[s*(.089-.001*i*i),-.004,.2+i*.034],[s*(.089-.001*i*i),-.04,.2+i*.034],.008,cone)}})
 g.userData.jaw=limb(g,0,-.024,.505,j=>{B(j,'#87805a',0,-.02,.21,.103,.039,.262,round);B(j,'#aa7966',0,.009,.229,.085,.01,.214)})
 g.userData.tail=limb(g,0,0,-.435,t=>{
   L(t,c,[0,0,0],[0,-.108,-.984],.133,cone)
   for(let j=0;j<9;j++)B(t,dark,0,.119-.025*j,-.102*j,.052-.005*j,.023,.041)})
 g.userData.legs=[[-1,1],[1,1],[-1,-1],[1,-1]].map(([s,d])=>limb(g,s*.145,0,d*.31,p=>{
   const elbow=[s*.124,-.038,-d*.069],foot=[s*.171,-.108,d*.022]
   L(p,c,[0,0,0],elbow,.047);L(p,c,elbow,foot,.032)
   B(p,dark,...foot,.048,.019,.044)
   for(let i=-1;i<=1;i++)L(p,dark,foot,[s*(.21+i*.026),-.129,d*.022+.083],.012,cone)}))
 return g
}
// Turtles sharing one log. Each basks on its seat, plops into the water, paddles about and hauls out again. The young
// spotted turtle also plods along the log and up onto the wood turtle's shell for a better place in the sun.
function marshTurtles([x0,z0,x1,z1,r,rise],wy,a,seats,swims){
 const len=Math.hypot(x1-x0,z1-z0),ex=(x1-x0)/len,ez=(z1-z0)/len,fx=Math.sin(a),fz=Math.cos(a),R=r-.005,all=[],rnd=(a,b)=>a+Math.random()*(b-a)
 const day=()=>{const h=typeof habitatClock==='undefined'?12:habitatClock().hour;return h>=7&&h<18}
 const top=s=>wy+.05+rise*s/len+R,afloat=o=>o.mode==='swim'||o.mode==='back'||o.p.y<wy+.03
 // Down the log's side and out onto the water, k metres from the crown: distance out, height, and slope.
 const B1=1.1,arc=R*B1
 const way=(s,k,deep)=>{const cy=top(s)-R;if(k<arc)return [R*Math.sin(k/R),cy+R*Math.cos(k/R)]
   const q=Math.min(1,(k-arc)/.33),y0=cy+R*Math.cos(B1),u0=R*Math.sin(B1),u1=u0+(y0-deep)/Math.tan(B1),n=1-q;return [n*n*u0+2*n*q*u1+q*q*.52,n*n*y0+2*n*q*deep+q*q*deep]}
 const slope=(s,k,deep)=>{const A=way(s,Math.max(0,k-.02),deep),b=way(s,Math.min(arc+.33,k+.02),deep);return Math.atan2(A[1]-b[1],b[0]-A[0]||1e-6)}
 for(const [q,size,climber] of seats)actor(()=>{const s=q*len;return basecampTurtle(x0+ex*s,top(s),z0+ez*s,a,size<1,size)},g=>{
   const u=g.userData,p=g.position,seat=q*len,me={p,u,size,mode:'bask',left:rnd(40,120),k:1,s:seat,held:false},deep=wy-.042*size,sink=.009*size,end=arc+.33
   all.push(me);u.turtle=me
   const host=climber?all.find(o=>o!==me&&o.size>size):null
   let goal=null,out=0,tau=0,ph=0,look=0,lt=0,ln=0,tuck=0,tilt=0
   // The host's back as the climber feels it: a smooth hump on the log.
   const hump=s=>{if(!host)return 0;const d=Math.abs(s-host.s),w=Math.max(0,Math.min(1,(.12-d)/.05));return w*w*(3-2*w)*(.031+.05*Math.sqrt(1-Math.min(1,d/.078)**2))}
   const place=(s,o,y)=>p.set(x0+ex*s+fx*o,y,z0+ez*s+fz*o),bed=s=>top(s)+hump(s)-sink*me.k
   const turn=(yaw,rate,dt)=>{const d=wrapA(yaw-g.rotation.y);g.rotation.y+=Math.max(-rate*dt,Math.min(rate*dt,d));return Math.abs(d)<.03}
   if(host){me.mode='atop';me.host=host;host.held=true;me.s=host.s;me.left=rnd(60,150);g.rotation.y=a+.3}
   u.pose(1);place(me.s,0,bed(me.s))
   return (A,t,dt)=>{
     me.left-=dt;if((ln-=dt)<=0){ln=rnd(3,9);lt=rnd(-.7,.7)}look+=(lt-look)*Math.min(1,dt*1.2)
     // Whoever is being climbed on draws its head in until the other has settled.
     const trod=all.some(o=>o!==me&&(o.mode==='up'||o.mode==='down')&&o.host===me&&Math.abs(o.s-me.s)<.17);tuck+=((trod?1:0)-tuck)*Math.min(1,dt*(trod?4:.8))
     const rest=on=>me.k=Math.max(0,Math.min(1,me.k+(on?dt/2.5:-dt/.8))),level=()=>{tilt+=Math.max(-1.2*dt,Math.min(1.2*dt,-tilt));g.rotation.x=tilt}
     const mode=me.mode
     if(mode==='bask'||mode==='atop'){
       const up=mode==='atop',set=turn(up?a+.3:a,.5,dt),go=me.left<=0&&!me.held||!day()&&!me.held&&!all.some(o=>o.host===me)
       level();rest(set&&!go);place(me.s,0,bed(me.s));u.pose(me.k,look*.8,tuck,ph,set?0:.6);if(!set)ph+=dt*5
       if(go&&me.k===0){
         if(up){me.mode='down';return}
         if(host&&!me.been&&day()&&host.mode==='bask'&&host.k===1&&host.left>8){me.mode='up';me.host=host;host.held=true;return}
         // Look before leaping: nobody may be paddling where it will land.
         const X=x0+ex*seat+fx*.5,Z=z0+ez*seat+fz*.5;if(all.some(o=>o!==me&&o.mode!=='bask'&&o.mode!=='atop'&&Math.hypot(o.p.x-X,o.p.z-Z)<.3))return
         me.mode='slide';tau=0}
       return}
     if(mode==='up'||mode==='down'){
       // Along the log and over the edge of the shell, nose following the slope.
       const to=mode==='up'?host.s:seat,dir=Math.sign(to-me.s)||1,yaw=Math.atan2(ex*dir,ez*dir),lined=turn(yaw,.6,dt),pace=lined?.028*(1+.35*Math.sin(ph*2)):0
       ph+=dt*(lined?6:5);me.s+=dir*Math.min(Math.abs(to-me.s),pace*dt)
       const n=.034,hf=hump(me.s+dir*n),hb=hump(me.s-dir*n),want=-Math.atan2(hf-hb,2*n);tilt+=Math.max(-2*dt,Math.min(2*dt,want-tilt));g.rotation.x=tilt
       place(me.s,0,top(me.s)+Math.max(hump(me.s)*.96,(hf+hb)/2));u.pose(0,look*.3,0,ph,1)
       if(Math.abs(to-me.s)<1e-4){me.s=to;if(mode==='up'){me.mode='atop';me.been=true;me.left=rnd(90,200)}else{me.mode='bask';me.left=rnd(8,25);host.held=false;me.host=null}}
       return}
     if(mode==='slide'){
       tau+=dt;out=Math.min(end,.03*tau+.24*tau*tau);const w=way(me.s,out,deep);const want=slope(me.s,out,deep)*Math.min(1,tau*3)*Math.min(1,(end-out)*8);tilt+=Math.max(-5*dt,Math.min(5*dt,want-tilt));g.rotation.x=tilt;place(me.s,w[0],w[1]);u.pose(0,0,.5,ph,.3)
       if(out>=end){me.mode='swim';me.left=rnd(15,35);goal=null}
       return}
     if(mode==='climb'){
       const ready=turn(a+Math.PI,1.1,dt);if(ready||out<end)out=Math.max(0,out-.075*(1+.4*Math.sin(ph*2))*dt);ph+=dt*7
       const w=way(me.s,out,deep),want=-slope(me.s,out,deep)*Math.min(1,(end-out)*12);tilt+=Math.max(-3*dt,Math.min(3*dt,want-tilt));g.rotation.x=tilt;place(me.s,w[0],w[1]);u.pose(0,0,0,ph,1,out>arc+.2)
       if(out<=0){me.mode='bask';me.been=false;me.left=host?rnd(10,25):rnd(60,180)}
       return}
     // Paddling, back awash, keeping clear of the others.
     level();const hx=x0+ex*seat+fx*.52,hz=z0+ez*seat+fz*.52
     if(mode==='swim'&&!goal)for(let j=0;j<20;j++){const dx=rnd(-2,2),dz=rnd(-2,2),c=[x0+ex*seat+dx,z0+ez*seat+dz];if(dx*fx+dz*fz>.48&&swims(p,c,.24)&&swims({x:hx,z:hz},c,.24)){goal=c;break}}
     if(mode==='swim'&&me.left<=0&&day()){me.mode='back';goal=[hx,hz]}
     ph+=dt*5;u.pose(0,look*.5,0,ph,1,true)
     if(!goal)return
     const dx=goal[0]-p.x,dz=goal[1]-p.z,d=Math.hypot(dx,dz),v=Math.min(1,.18*dt/(d||1));turn(Math.atan2(dx,dz),1.6,dt)
     let mx=dx*v,mz=dz*v;for(const o of all)if(o!==me&&afloat(o)){const X=p.x-o.p.x,Z=p.z-o.p.z,D=Math.hypot(X,Z)||.01,gap=.15*(size+o.size)+.03;if(D<gap){const f=Math.min(.45,.9*(gap-D)/gap+.03)*dt;mx+=(X/D-Z/D*.5)*f;mz+=(Z/D+X/D*.5)*f}}
     // At the edge of the open water, slide along it.
     const free=[[mx,mz],[mx-fx*(mx*fx+mz*fz),mz-fz*(mx*fx+mz*fz)]].find(([a,b])=>swims(p,[p.x+a,p.z+b],.2))
     if(free){p.x+=free[0];p.z+=free[1]}else if(!all.some(o=>o!==me&&afloat(o)&&Math.hypot(p.x-o.p.x,p.z-o.p.z)<.14*(size+o.size))){
       // Straight on, or at an angle, but never closer to the bank than this.
       const w=[0,.7,-.7,1.3,-1.3].map(b=>[(dx*Math.cos(b)-dz*Math.sin(b))*v,(dx*Math.sin(b)+dz*Math.cos(b))*v]).find(([a,b])=>swims(p,[p.x+a,p.z+b],.187));if(w){p.x+=w[0];p.z+=w[1]}}
     p.y=deep+.004*Math.sin(t*2+q*40)
     if(d<(me.mode==='back'?.002:.025)){goal=null;if(me.mode==='back'){me.mode='climb';out=end}}
   }})
}
function basecampMarsh(){
 const [pond,wy]=data.water[3],pools=data.marshPools||[pond,pond]
 // Keep the whole route, including the slide back to a log, on one side
 // of the submerged gallery. A straight chord can cut across a bend.
 function swims(pool,from,to,margin){
   const dx=to[0]-from.x,dz=to[1]-from.z,n=Math.ceil(Math.hypot(dx,dz)/.18)
   for(let j=1;j<=n;j++){
     const x=from.x+dx*j/n,z=from.z+dz*j/n
     if(!insideBy(x,z,pool,margin))return false
     // Leave turning room for the whole tail at diagonal glass panels.
     const d=margin/Math.SQRT2
     if(!inside(x+d,z+d,pool)||!inside(x+d,z-d,pool)||!inside(x-d,z+d,pool)||!inside(x-d,z-d,pool))return false
   }
   return true
 }
 // Place the feet on the actual log crowns. Each entry supplies positions along the log.
 // Keep both basking logs in the marsh, clear of the glazed walk.
 for(const [x0,z0,x1,z1,r,rise,seats] of [[211,463.9,215.5,466.4,.28,.1,[[.28,1],[.336,.42,true],[.415,.55],[.71,.55]]],[213.45,474.58,216.1,475.16,.24,.07,[[.34,1]]]]){
   const pool=pools.find(poly=>inside(x0,z0,poly))
   L(scene,'#5a4430',[x0,wy+.05,z0],[x1,wy+.05+rise,z1],r)
   const a=Math.atan2(z0-z1,x1-x0)
   const bark=(t,h)=>[x0+t*(x1-x0)+r*Math.sin(a)*Math.cos(h),wy+.05+t*rise+r*Math.sin(h),z0+t*(z1-z0)+r*Math.cos(a)*Math.cos(h)]
   for(let j=0;j<8;j++){
     const t=.17*(j%4),h=.38+.37*j
     L(scene,j%3?'#493623':'#8b6947',bark(t,h),bark(t+.32,h+.08),.011,cone)
   }
   marshTurtles([x0,z0,x1,z1,r,rise],wy,a,seats,(p,q,m)=>swims(pool,p,q,m))
 }
 const x=211.98,z=470.72,a=.74,y=wy+.174
 const bank=group(scene,x,wy-.071,z,a)
 B(bank,'#91846c',0,0,-.24,.78,.119,1.39,round)
 actor(()=>basecampCrocodile(x,y,z,a),g=>{
   const u=g.userData,p=g.position
   let mode='bask',left=20+Math.random()*40,gape=0,goal=null
   return (A,t,dt)=>{
     left-=dt
     const water=mode==='glide'||mode==='home',moving=mode!=='bask'
     u.legs.forEach((l,i)=>l.rotation.y=(i%2?1:-1)*(water?.87:moving?.39*Math.sin(t*5+i*2):0))
     u.tail.rotation.y=water?.34*Math.sin(t*1.6):0
     if(mode==='bask'){
       g.rotation.y+=wrapA(a-g.rotation.y)*Math.min(1,dt*.8)
       if(gape<=0&&Math.random()<dt/25)gape=14
       gape=Math.max(0,gape-dt)
       const open=Math.min(1,gape,14-gape)
       u.head.rotation.x=-.39*open;u.jaw.rotation.x=.095*open
       if(left<=0){mode='in';left=4;u.head.rotation.x=u.jaw.rotation.x=0}
       return}
     if(!water){
       const entering=mode==='in',k=Math.max(0,left/4),f=entering?1-k:k
       p.set(x+Math.sin(a)*1.83*f,y-(y-wy+.076)*f,z+Math.cos(a)*1.83*f)
       g.rotation.y+=wrapA(a+(entering?0:Math.PI)-g.rotation.y)*Math.min(1,dt*2)
       if(left<=0){mode=entering?'glide':'bask';left=entering?20+Math.random()*25:90+Math.random()*120}
       return}
     if(!goal)for(let i=0;i<20;i++){
       const q=[x+.52+Math.random()*1.8,z+.4+Math.random()*1.7]
       const home={x:x+Math.sin(a)*1.83,z:z+Math.cos(a)*1.83}
       if(swims(pools[1],p,q,1.56)&&swims(pools[1],home,q,1.56)){goal=q;break}}
     if(left<=0){mode='home';goal=[x+Math.sin(a)*1.83,z+Math.cos(a)*1.83]}
     if(!goal)return
     const dx=goal[0]-p.x,dz=goal[1]-p.z,d=Math.hypot(dx,dz),v=Math.min(1,.27*dt/(d||1))
     g.rotation.y+=wrapA(Math.atan2(dx,dz)-g.rotation.y)*Math.min(1,dt*2)
     p.x+=dx*v;p.z+=dz*v;p.y=wy-.076
     if(d<.04){goal=null;if(mode==='home'){mode='out';left=4}}
   }})
}
function basecamp(){
 basecampGate()
 basecampMarsh()
 // Low bank planting and sandstone on the landward side of the glass.
 // Keep the mapped route and views of both basking logs open.
 for(const [x,z,r] of [[208,474,.84],[209.8,473.25,1.2],[211.35,474.6,.76],[212.5,477.3,.88],
   [215.7,477.2,1.08],[217.75,476.64,.58],[209.1,461.25,.65],[212,461.2,.78],[215.7,460.95,.68],[218.8,461.4,.76]]){
   B(scene,'#957960',x,H(x,z)+r*.19,z,r*1.17,r*.76,r)
   B(scene,'#b69873',x+.42*r,H(x,z)+r*.64,z-.12*r,r*.92,r*.48,r*.87).rotation.z=-.18
   campPlanting(x-r*.7,z-.47*r,r*1.27)
   campPlanting(x+r*.63,z+.12*r,r*1.5)
 }
 for(let i=0;i<70;i++){const a=i*.09*6.3+R()*.3,r=1+R()*.6,x=215+Math.cos(a)*8.6*r,z=469+Math.sin(a)*7.4*r
   if(nearest(x,z).d<2.4)continue
   // The lower vestibule of Cool Critters cuts into the west bank.
   // Keep the random stream stable for other plantings in this tile.
   const g=H(x,z),building=data.blocks[84][0],interior=inside(x,z,building)||inside(x-.2,z,building)
   for(let k=0;k<3;k++){
     const paint=pick(['#6f8a3c','#8a9a4c']),top=[x+(R()-.5)*.3,g+1+R()*.7,z+(R()-.5)*.3]
     if(!interior)L(scene,paint,[x,g,z],top,.03,cone)
   }
 }
}
AREA_HOOKS.push([200,440,basecamp])

// The Treetops atrium has pale fascia below red eaves. Overhangs and the
// canteen's separate green roof remain estimates. See docs/zoo/path-treetops.md.
function treehouseRoof(p,y,i){
 const cx=p.reduce((s,q)=>s+q[0],0)/p.length,cz=p.reduce((s,q)=>s+q[1],0)/p.length,f=i===40?1.35:1.12
 const eaves=scale=>p.map(([x,z])=>[cx+(x-cx)*scale,cz+(z-cz)*scale])
 if(i!==40)roof(eaves(f-.012),y+.11,[244,232,207])
 roof(eaves(f),y+.35,i===40?[74,92,66]:[151,72,87])
}

// Basecamp's play spots, at OpenStreetMap's three leisure=playground points (198,442), (216,426), (255,455). 2022 coverage shows rope
// climbing paths between log posts; built as a log-post deck with a rope bridge, rope nets and a slide at each, on a soft rubber pad.
// Guesses: every shape, size and colour (no plans or photos of the exact pieces), and each spot's ~3 m footprint.
function playSpot(x,z,a){const log='#8a6a48',rope='#d9c9a3',c=Math.cos(a),s=Math.sin(a),g=H(x,z)
 const P=(u,v)=>[x+c*u+s*v,z-s*u+c*v]
 {const sh=new T.Shape();for(let k=0;k<14;k++){const t=k/14*6.283;sh.lineTo(Math.cos(t)*3.6,Math.sin(t)*2.8)}const gg=new T.ShapeGeometry(sh);gg.rotateX(-Math.PI/2);gg.rotateY(a)
  const ps=gg.attributes.position;for(let i=0;i<ps.count;i++){const X=ps.getX(i)+x,Z=ps.getZ(i)+z;ps.setXYZ(i,X,H(X,Z)+.12,Z)}gg.computeVertexNormals();add(scene,gg,'#5d7a5a',0,0,0,1,1,1)}
 const deck=[[-2.2,-.9],[-.4,-.9],[-.4,.9],[-2.2,.9]],dh=1.4
 for(const [u,v] of deck){const [px,pz]=P(u,v);L(scene,log,[px,H(px,pz),pz],[px,g+dh+1.1,pz],.11)}
 {const [px,pz]=P(-1.3,0),m=Q(scene,'#9a7a52',px,g+dh,pz,1.9,.12,1.9);m.rotation.y=a}
 for(const [u,v] of [[1.8,-.7],[1.8,.7]]){const [px,pz]=P(u,v);L(scene,log,[px,H(px,pz),pz],[px,g+dh+.9,pz],.1)}
 for(const v of [-.7,.7]){const [ax,az]=P(-.4,v),[bx,bz]=P(1.8,v);L(scene,rope,[ax,g+dh+.8,az],[bx,g+dh+.7,bz],.025);L(scene,rope,[ax,g+dh,az],[bx,g+dh-.15,bz],.025)}
 for(let k=0;k<6;k++){const u=-.2+k*.38,[px,pz]=P(u,0),m=Q(scene,'#a8875c',px,g+dh-.08-Math.sin(k/5*3.14)*.15,pz,.3,.06,1.4);m.rotation.y=a}
 for(let k=0;k<5;k++){const v=-.9+k*.45,[ax,az]=P(-2.2,v),[bx,bz]=P(-3.1,v);L(scene,rope,[ax,g+dh,az],[bx,H(bx,bz)+.1,bz],.02)}
 for(let k=0;k<4;k++){const h=.35*k,[ax,az]=P(-2.2,-.9),[bx,bz]=P(-3.1,-.9),[cx,cz]=P(-3.1,.9),[dx,dz]=P(-2.2,.9);const f=k/3.5,y1=g+dh*(1-f)
  L(scene,rope,[ax+(bx-ax)*f,y1,az+(bz-az)*f],[dx+(cx-dx)*f,y1,dz+(cz-dz)*f],.02)}
 {const [ax,az]=P(-1.3,.9),[bx,bz]=P(-1.3,3),m=L(scene,'#d7a33a',[ax,g+dh,az],[bx,H(bx,bz)+.3,bz],.28)}
}
function basecampPlay(){playSpot(198,442,.4);playSpot(216.5,425.5,1.9);playSpot(255,455,-.6)}
AREA_HOOKS.push([216,440,basecampPlay])

// Lagoon Terrace photo: dark moulded chairs with a curved, slatted back
// and round cafe tables. Their spacing and use at other patios are estimates.
let patioTube,patioDisc
// Only the baked tile should stay in the scene after the parts are merged.
function patioFrame(x,y,z,angle=0){
 const g=new T.Group()
 g.position.set(x,y,z);g.rotation.y=angle
 return g
}
function patioChair(x,y,z,angle,deck){
 const g=patioFrame(x,y,z,angle),black='#252935',rim='#313746'
 patioTube??=new T.CylinderGeometry(1,1,1,5,1,true)
 const line=(a,b,w)=>L(g,rim,a,b,w,patioTube)
 const back=u=>[u*.252,.94-.19*u*u,-.297+.095*u*u]
 B(g,black,0,.455,0,.256,.047,.225,rod)
 for(let i=-4;i<4;i++)line(back(i/4),back((i+1)/4),.023)
 for(let i=-3;i<=3;i++){
   const u=i/4
   line([u*.224,.45,-.185+.044*u*u],back(u),.019)
 }
 for(const s of [-1,1]){
   for(const d of [-1,1]){
     const fx=x+s*.22*C(angle)+d*.214*S(angle),fz=z-s*.22*S(angle)+d*.214*C(angle)
     line([s*.22,deck?-.01:H(fx,fz)-y-.02,d*.214],[s*.181,.45,d*.154],.022)
   }
   line([s*.20,.44,-.14],back(s),.023)
   line([s*.2,.442,.15],[s*.24,.635,.148],.018)
   line([s*.24,.635,.148],[s*.25,.65,-.12],.022)
   line([s*.25,.65,-.12],back(s),.022)
 }
}
// Register the physical furniture once, return a builder for streamed tiles.
function patioTable(x,y,z,shade,{angle=pi/2,chairs=2,deck=false,finish='#e6cfac'}={}){
 EarthMotion.addPackSolid(trailSolids,x,z,.56,y-.2,y+.8)
 EarthMotion.addPackSolid(trailSolids,x,z,.045,y+.8,y+2.62)
 const seats=[]
 for(let i=0;i<chairs;i++){
   const a=angle+i*tau/chairs,u=x-.785*S(a),v=z-.785*C(a),h=deck?y:H(u,v)
   seats.push([u,h,v,a])
   EarthMotion.addPackSolid(trailSolids,u,v,.275,h-.09,h+.94)
 }
 return ()=>{
   const g=patioFrame(x,y,z),dark='#252935'
   patioDisc??=new T.CylinderGeometry(1,1,1,24)
   // Match the entrance and Sydney's upright parasols: 2.55 m peak, 2.17 m rim.
   parasol(g,0,2.55,0,1.3,shade)
   B(g,dark,0,.38,0,.068,.76,.068,rod)
   B(g,dark,0,.716,0,.23,.055,.23,rod)
   B(g,finish,0,.766,0,.56,.061,.56,patioDisc)
   for(const [u,h,v,a] of seats)patioChair(u,h,v,a,deck)
 }
}
// Albert’s is on 1, under the public stairs to the gorilla overlook.
// The open-air terrace faces the ravine. Its extent is an estimate.
function albertsDeck(){
 const A=[-112.06,327.43],Bp=[-106.15,336.58],n=[-.84,.543],w=4.2,y=ZooTreetops.lift.low-.09,wood='#7a5a3a',dx=Bp[0]-A[0],dz=Bp[1]-A[1],len=Math.hypot(dx,dz)
 const P=(t,o)=>[A[0]+dx*t+n[0]*o,A[1]+dz*t+n[1]*o],ang=Math.atan2(dx,dz)
 {const [cx,cz]=P(.5,w/2),m=Q(scene,'#8b6a48',cx,y,cz,w,.18,len);m.rotation.y=ang}
 for(const t of [0,.33,.66,1])for(const o of [w*.5,w]){const [x,z]=P(t,o);if(nearest(x,z).d>1.6)L(scene,wood,[x,H(x,z),z],[x,y,z],.14)}
 for(const [a,b] of [[[0,w],[1,w]],[[0,0],[0,w]],[[1,0],[1,w]]]){const [x1,z1]=P(...a),[x2,z2]=P(...b)
   for(const h of [.5,1])L(scene,wood,[x1,y+h,z1],[x2,y+h,z2],.04)
   for(let k=0;k<=6;k++){const f=k/6;L(scene,wood,[x1+(x2-x1)*f,y,z1+(z2-z1)*f],[x1+(x2-x1)*f,y+1.05,z1+(z2-z1)*f],.035)}}
 albertsDeck.tables??=[.2,.5,.8].map(t=>{
   const [x,z]=P(t,w*.55)
   return patioTable(x,y+.09,z,'#2f6b4a',{angle:ang+pi/2,deck:true})
 })
 for(const build of albertsDeck.tables)build()
}
AREA_HOOKS.push([-108,333,albertsDeck])

// Benches along the zoo's paths. OpenStreetMap maps only 7 benches inside the zoo, and the real paths have many more, so these are
// placed every ~55 m on the wider paths, 0.75 m off the edge, facing the path, kept clear of buildings, water, fences, other
// paths and the habitat yards (list made offline from map.json). Guesses: every bench's exact place; the style copies the
// entrance-plaza benches (wood slats on dark steel frames).
const ZOO_BENCHES=[[81.88, 42.65, 1.788], [41.96, 67.81, 0.486], [-6.41, 91.11, 0.192], [-36.05, 63.42, 1.082], [16.35, 47.84, -2.524], [62.47, 18.55, 0.308], [-237.23, 241.17, 0.198], [-309.75, 301.32, 1.626], [-320.57, 348.1, 0.598], [-71.38, 240.71, 1.417], [25.7, 154.41, 0.217], [-18.3, 180.34, 3.039], [-68.9, 179.58, 0.444], [93.76, 245.84, 0.171], [41.06, 250.37, -0.193], [4.18, 280.07, 0.438], [-48.44, 289.13, 0.418], [-362.98, 355.39, 1.931], [-349.83, 407.19, 1.922], [-306.32, 437.18, 2.709], [-24.41, 395.72, -0.23], [25.36, 401.08, -2.708], [65.82, 366.17, -2.29], [79.49, 322.16, -2.139], [62.75, 302.73, 2.726], [81.83, 279.59, -1.056], [-222.07, 359.56, 0.26], [-386.28, 319.05, 1.791], [-218.14, 93.31, -1.741], [-230.96, 39.98, -0.709], [-227.59, -6.21, 0.854], [-201.02, -52.55, -1.524], [110.78, 279.8, 3.109], [129.07, 224.39, -0.787], [130.39, 172.67, -1.584], [153.57, 125.09, -1.783], [175.46, 75.66, -1.571], [187.24, 23.54, -1.456], [154.23, -10.55, 0.588], [109.38, 344.26, 0.555], [98.77, 396.41, 1.17], [103.84, 215.93, -1.201], [104.28, -92.79, -0.49], [-100.4, 28.11, 2.08], [-97.08, 70.18, 0.461], [-92.3, 112.04, 0.845], [-165.19, 314.37, -2.553], [-130.81, 289.9, -2.214], [30.15, 279.15, 0.041], [193.31, 373.73, 2.825], [81.05, -5.85, 2.296], [-42.55, 371.96, 3.109], [479.68, 209.54, -1.649], [482.46, 154.52, -1.597], [480.26, 99.36, -1.49], [473.21, 44.59, -1.383], [461.23, -9.27, -1.278], [443.01, -61.3, -1.209], [422.2, -112.53, -1.065], [395.4, -160.57, -1.058], [368.44, -208.51, -1.058], [342.81, -256.86, -1.174], [305.42, -283.51, 0.331], [253.69, -263.87, 0.551], [238.05, -212.79, 1.56], [235.37, -158.04, 1.492], [227.62, -103.75, 1.427], [109.01, -2.03, -2.447], [124.73, -53.6, -1.648], [61.41, -196.57, 3.142], [-128.05, -61.62, -2.086], [-102.64, -110.33, -1.713], [-66.53, -142.89, -2.343], [-41.74, -176.46, -2.421], [-248.73, 404.29, 1.001], [-274.58, 455.65, -3.048], [-194.54, 338.14, -2.688], [-284.46, 247.55, 0.307], [-186.49, 164.66, 2.284], [302.64, 237.05, 0.025], [201.63, -63.48, 1.241], [192.75, -8.8, 1.419], [180.52, 100.57, -1.708], [170.47, 154.84, 1.526], [204.61, 240.7, -2.81], [187.37, 198.35, -2.796], [112.71, -140.15, -3.121], [78.85, -89.44, -1.75], [78.48, -134.32, -0.427], [36.23, -99.18, 1.79], [13.26, -54.69, 1.658], [-5.41, -14.41, -0.014], [184.86, 416.92, 2.485], [225.97, 443.73, -0.715], [195.12, 447.39, 0.021], [10.56, 471.05, 2.319], [42.74, 453.66, -2.689], [234.6, 480.91, -3.026], [148.06, 406.24, -0.542], [136.98, 270.35, -1.225], [140.23, 323.78, 1.382], [162.56, 374.7, 2.096], [136.89, 25.53, 1.581], [132.05, 78.39, 1.124], [96.77, 118.32, 0.798], [59.29, 158.67, 0.834], [-40.3, 258.58, -1.179], [-7.34, 227.63, -1.571], [-20.06, 326.59, -0.18], [-71.43, 324.28, -0.527], [-157.09, 400.06, 2.882], [-109.7, 400.79, 1.757], [-69.95, 414.98, -0.034], [-187.75, 367.81, 1.056], [-357.31, 315.08, -1.599], [-374.31, 269.38, 0.079], [94.38, -178.88, 2.856]]
function zooBench(x,z,a){
 const yards=[GORILLA_YARD,TIGER_YARD,BONOBO_YARD,SWAMP_YARD,LION_YARD,JAGUAR_YARD,ANDEAN_YARD,GRIZZLY_YARD,TAPIR_YARD,FISHING_CAT_YARD,OKAPI_YARD,BINTURONG_YARD,MEERKAT_YARD,DUNES_YARD]
 if(yards.some(p=>inside(x,z,p)))return
 if((x>40&&x<81&&z>-125&&z<-50)||(x>75&&x<100&&z>-195&&z<-145))return
 const q=nearest(x,z);if(q.d<q.s.width*.5+.3)return
 const slat='#9a7350',steel='#3a3d3a',g=group(scene,x,H(x,z),z,a)
 for(let i=0;i<5;i++)Q(g,slat,0,.47,.11*i-.22,1.96,.061,.094)
 for(let i=0;i<4;i++)Q(g,slat,0,.61+.107*i,-.24-.017*i,1.96,.092,.059)
 for(const s of [-.76,.76]){L(g,steel,[s,-.12,.19],[s,.46,.19],.038);L(g,steel,[s,-.13,-.18],[s,.96,-.31],.04);Q(g,steel,s,.409,0,.092,.073,.57)}
 const key='bench/'+x+'/'+z
 if(northDetails.has(key))return
 northDetails.add(key)
 EarthMotion.addPackOBB(trailSolids,x,z,-a,-1,1,-.29,.34,g.position.y-.18,g.position.y+1.04)
 globalThis.ZooHands?.bench?.(x,z,a)
}
for(const [x,z,a] of ZOO_BENCHES)AREA_HOOKS.push([x,z,()=>zooBench(x,z,a)])

// Restrooms and drinking fountains where OpenStreetMap maps them (amenity=toilets / drinking_water). Restrooms inside a
// building get a green sign post at the edge of the nearest path; fountains are a small steel pedestal beside the path.
// Guesses: the sign and fountain look, and which side of the path they stand on when the mapped point is on the path.
// The Kopje restroom at [3.6,-186.9] has a panel on its facade in path-kopje.js.
const ZOO_RESTROOMS=[[248.6,482.9],[197.4,402],[133.9,216.8],[-96.1,323.5]]
const ZOO_FOUNTAINS=[[-23.3,161.4],[-37.6,243.5],[-101.7,332.4],[-110.7,59.9]]
function besidePath(x,z,gap){
 const q=nearest(x,z);if(!q||q.d>18)return null
 let ux=x-q.X,uz=z-q.Z,l=Math.hypot(ux,uz)
 if(l<.5){const sl=Math.hypot(q.s.a,q.s.b);ux=-q.s.b/sl;uz=q.s.a/sl;l=1}
 ux/=l;uz/=l;const o=q.s.width/2+gap
 return [q.X+ux*o,q.Z+uz*o,Math.atan2(-ux,-uz)]
}
function restroomSign(x,z){
 const p=besidePath(x,z,.45);if(!p)return
 const [sx,sz,a]=p,y=H(sx,sz)
 L(scene,'#2f3a33',[sx,y,sz],[sx,y+2.3,sz],.05)
 const key='restroom/'+x+'/'+z
 if(northDetails.has(key))return
 northDetails.add(key)
 for(const f of [0,Math.PI])placard(scene,sx+Math.sin(a+f)*.06,y+2,sz+Math.cos(a+f)*.06,1.15,.42,'#1f5a3c',[['Restrooms',.54,.5,'#fff']],a+f)
}
function drinkingFountain(x,z){
 let p=besidePath(x,z,.4);if(!p)return
 // A snapped fountain would stand in the Rocks Box queue. Keep its mapped point.
 if(x===-110.7||!ZooVenues.planted(p[0],p[1]))p=[x,z,p[2]]
 const [fx,fz,a]=p,y=H(fx,fz)
 L(scene,'#6f7775',[fx,y,fz],[fx,y+.85,fz],.13)
 B(scene,'#aab2b0',fx,y+.9,fz,.24,.07,.24)
 L(scene,'#cfd6d4',[fx+Math.sin(a)*.08,y+.95,fz+Math.cos(a)*.08],[fx+Math.sin(a)*.16,y+1,fz+Math.cos(a)*.16],.02)
 const key='fountain/'+x+'/'+z
 if(northDetails.has(key))return
 northDetails.add(key)
 EarthMotion.addPackSolid(trailSolids,fx,fz,.22,y-.2,y+1)
}
for(const [x,z] of ZOO_RESTROOMS)AREA_HOOKS.push([x,z,()=>restroomSign(x,z)])
for(const [x,z] of ZOO_FOUNTAINS)AREA_HOOKS.push([x,z,()=>drinkingFountain(x,z)])

// Shade at the food stands: outdoor tables under umbrellas next to the eateries OpenStreetMap maps inside the zoo (Lagoon
// Terrace, Sandwich Company, and The Bridge snack stand at Elephant Odyssey). Tables go on open, fairly flat ground near each
// one, off the paths and out of buildings and water. Guesses: the number of tables, their places and the umbrella colours.
const ZOO_PATIOS=[[142,222,6,'#2f6b4a'],[146,237,4,'#b8452e'],[-166,204,4,'#2f6b4a']]
// Plan all patios in one order so adjacent cafes cannot claim overlapping
// canopies. Rebuilding a scenery tile redraws tables without adding contacts.
function planPatios(){
 const patios=[...ZOO_PATIOS],occupied=[]
 const map=ZooSigns.readable.find(p=>p.source==='welcome')
 function placeTable(x,z,shade,options){
   occupied.push([x,z])
   const make=options?.builder??(options?.picnic?ZooCourts.picnic:patioTable)
   AREA_HOOKS.push([x,z,make(x,H(x,z),z,shade,options)])
 }
 // Keep both sides of the service window accessible from the central aisle.
 const lagoon=ZooVenues.street[1],terrace={angle:lagoon.a,chairs:4}
 placeTable(...lagoon.point(-3.1,4.35),'#2f6b4a',{...terrace,finish:'#664635'})
 placeTable(...lagoon.point(2.7,4.85),'#2f6b4a',terrace)
 for(const [i,v] of ZooVenues.byBlock){
   if(typeof ZooSabertooth!=='undefined'&&ZooSabertooth.patio(i,placeTable))continue
   if(typeof ZooCourts!=='undefined'&&ZooCourts.patio(i,placeTable))continue
   if(!v.shop&&i!==25&&i!==46)patios.push([...v.point(0,4),3,'#2f6b4a'])
 }
 const walls=data.blocks.map(b=>ZooPaths.polygon(b[0]))
 for(const v of ZooVenues.street){
   const left=-v.span/2-v.offset,right=left+v.span
   walls.push(ZooPaths.polygon([v.point(left,1.75),v.point(right,1.75),v.point(right,-5.8),v.point(left,-5.8)]))
 }
 function clipsWall(x,z,{left,right,top,bottom,p}){
   if(x<left-1.4||x>right+1.4||z<top-1.4||z>bottom+1.4)return false
   if(inside(x,z,p))return true
   for(let i=0,j=p.length-1;i<p.length;j=i++){
     const [a,b]=p[j],dx=p[i][0]-a,dz=p[i][1]-b
     const t=Math.max(0,Math.min(1,((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz||1)))
     if(Math.hypot(x-a-dx*t,z-b-dz*t)<1.4)return true
   }
   return false
 }
 for(const [cx,cz,n,top] of patios){
   const y0=H(cx,cz)
   let count=0
   for(let r=4;r<=16&&count<n;r+=2)for(let k=0;k<Math.round(r*1.6)&&count<n;k++){
     const t=k/Math.round(r*1.6)*tau,x=cx+C(t)*r,z=cz+S(t)*r,q=nearest(x,z)
     if(!q||q.d<q.s.width/2+1.4||!ZooVenues.clearPatio(x,z))continue
     const y=H(x,z)
     if(Math.abs(y-y0)>1.5||Math.abs(H(x+1,z)-H(x-1,z))>.5||Math.abs(H(x,z+1)-H(x,z-1))>.5)continue
     if(Math.hypot(map.x-x,map.z-z)<4)continue
     if(occupied.some(([a,b])=>Math.hypot(a-x,b-z)<3.6))continue
     if(walls.some(w=>clipsWall(x,z,w))||data.water.some(w=>inside(x,z,w[0])))continue
     if(data.trees.some(([a,b])=>(x-a)**2+(z-b)**2<1.7**2&&!clearOfTrees(a,b)))continue
     placeTable(x,z,top);count++
   }
 }
}

// Outback neighbours of the Koala Center: the wombat and Tasmanian devil habitats, outlined from OpenStreetMap (ways
// 1481448803 "Wombat" and 1481448802 "Tasmanian Devil"). Each gets the glass-and-low-wall yard used for the cats, a
// hollow log and a dirt burrow mound, two wombats (stocky, grey-brown) and two devils (black with a white chest band
// and pink ears). Guesses: the yard edges' build, the logs and mounds, and how many animals.
const WOMBAT_YARD=[[183.9,-1.9],[191.4,-.6],[189.9,12.8],[180.9,14.3],[180.1,7.4],[183.9,-1.9]]
const DEVIL_YARD=[[167.3,-9.4],[175.1,-6.4],[182.9,-5],[183.9,-1.9],[191.4,-.6],[192.7,-13.1],[174.6,-13.1],[171.2,-12.6],[167.3,-9.4]]
function densePoly(p){const d=[p[0]];for(let j=1;j<p.length;j++){const [x,z]=p[j-1],[u,v]=p[j],n=Math.ceil(Math.hypot(u-x,v-z)/4);for(let k=1;k<=n;k++)d.push([x+(u-x)*k/n,z+(v-z)*k/n])}return d}
function wombat(x,z,a){
 const g=group(scene,x,H(x,z),z,a),c='#7d6c5a'
 B(g,c,0,.32,0,.36,.3,.5,round);B(g,c,0,.33,.48,.24,.22,.22,round);B(g,'#3a302a',0,.3,.68,.1,.08,.06,round)
 for(const s of [-1,1]){B(g,c,s*.12,.53,.46,.06,.07,.04,round);B(g,'#1e1a18',s*.1,.38,.62,.025)}
 for(const [lx,lz] of [[-.2,.3],[.2,.3],[-.2,-.3],[.2,-.3]])L(g,c,[lx,.2,lz],[lx,0,lz],.08)
}
function tasDevil(x,z,a){
 const g=group(scene,x,H(x,z),z,a),c='#1d1b1a'
 B(g,c,0,.25,0,.18,.17,.34,round);Q(g,'#ece6dc',0,.3,.2,.3,.06,.05).rotation.x=.3
 B(g,c,0,.3,.36,.15,.14,.16,round);B(g,'#3a2a2a',0,.25,.5,.07,.06,.06,round)
 for(const s of [-1,1]){B(g,'#d98a8a',s*.09,.43,.33,.05,.06,.02,round)}
 for(const [lx,lz] of [[-.1,.2],[.1,.2],[-.1,-.2],[.1,-.2]])L(g,c,[lx,.15,lz],[lx,0,lz],.05)
 L(g,c,[0,.25,-.3],[0,.15,-.55],.05)
}
function outbackYards(){
 catYard(densePoly(WOMBAT_YARD));catYard(densePoly(DEVIL_YARD))
 for(const [lx,lz,la] of [[186,6,.4],[180,-10,1.2]]){const y=H(lx,lz);const m=L(scene,'#6b5240',[lx-Math.sin(la)*1.2,y+.3,lz-Math.cos(la)*1.2],[lx+Math.sin(la)*1.2,y+.3,lz+Math.cos(la)*1.2],.32)}
 for(const [mx,mz] of [[184.5,10],[188,-9]])B(scene,'#8a6a48',mx,H(mx,mz)+.1,mz,1.4,.55,1.1,round)
 // The log, the mound, and one wombat in a playful mood.
 const solids=[[186-Math.sin(.4)*1.2,6-Math.cos(.4)*1.2,186+Math.sin(.4)*1.2,6+Math.cos(.4)*1.2,.32],[184.5,10,184.5,10,1.2]]
 for(const [x,z,a,playful] of [[189.3,4.5,1.3,true],[188.6,9,2]])if(inside(x,z,WOMBAT_YARD))actor(()=>wombatActor(x,z,a),g=>{const go=roamer(g,WOMBAT_YARD,{spot:()=>wombatSpot(g,WOMBAT_YARD,solids),pivot:true,speed:.45,leg:.2,swing:.5,space:1,bob:.02,graze:.5,pause:[3,10],atGoal:wombatHold,extra:wombatLife,interrupt:()=>{const q=g.userData.fresh;g.userData.fresh=false;return q}});return playful?wombatPlay(g,go,WOMBAT_YARD,solids,(x,z)=>z<7.6):go})
 const devils=devilPair(devilRibs(DEVIL_MEAL.x,DEVIL_MEAL.z,DEVIL_MEAL.n))
 for(const [x,z,a] of [[178,-8.2,.2],[185,-8.6,-.4]])if(inside(x,z,DEVIL_YARD))actor(()=>devilActor(x,z,a),g=>devils(g,roamer(g,DEVIL_YARD,{speed:1,leg:.16,swing:.6,space:.8,bob:.03,graze:.4,pause:[1,5],turn:3,atGoal:devilHold,extra:devilLife})))
}
AREA_HOOKS.push([182,0,outbackYards])

// Elephant Odyssey: the secretarybird and dromedary camel habitats, outlined from OpenStreetMap (ways 1074916560
// "Secretarybird" and 1481685601 "Dromedary"). Both use the zoo's yard edge (glass and a low wall where a path runs
// beside it, rocks and a tall mesh fence elsewhere), sandy ground cover, and the animals: two secretarybirds (grey body,
// black legs and wingtips, a crest of long black head feathers, orange face) and two one-humped camels.
// Guesses: the edge build, the number of animals and where they stand.
const SECRETARY_YARD=[[-211.3,-47.1],[-217.2,-25.2],[-215.4,-25.3],[-214.7,-28],[-209.6,-28.4],[-207.2,-39.3],[-204.8,-43.4],[-211.3,-47.1]]
const CAMEL_YARD=[[-108.5,-125.7],[-103.9,-130.4],[-102.1,-131.5],[-93.6,-131.5],[-87.2,-133.1],[-82.6,-135.3],[-80.5,-137.8],[-79.7,-139.9],[-80.1,-143.8],[-82.8,-147.2],[-92.4,-144.6],[-92.6,-148.7],[-94.2,-150.5],[-96.3,-148.8],[-104,-157.9],[-107.5,-157.4],[-110.3,-149.6],[-114.4,-149.8],[-123.4,-134.9],[-115.1,-130.1],[-108.5,-125.7]]
function secretarybird(x,z,a){
 const g=group(scene,x,H(x,z),z,a),c='#b9bcbc'
 for(const s of [-1,1])L(g,'#1d1d1d',[s*.07,0,0],[s*.07,.62,0],.025)
 B(g,c,0,.78,0,.18,.2,.34,round);B(g,'#222',0,.74,-.3,.12,.1,.3,round)
 L(g,c,[0,.9,.18],[0,1.12,.24],.05);B(g,c,0,1.16,.26,.08,.08,.1,round);B(g,'#e2732a',0,1.15,.33,.05,.05,.06,round)
 for(let k=0;k<5;k++)L(g,'#1d1d1d',[0,1.18,.22],[(k-2)*.04,1.32,.05-k*.02],.012)
}
function dromedary(x,z,a){
 const g=group(scene,x,H(x,z),z,a),c='#b88f5f'
 for(const [lx,lz] of [[-.25,.6],[.25,.6],[-.25,-.6],[.25,-.6]])L(g,c,[lx,1.25,lz],[lx,0,lz],.08)
 B(g,c,0,1.45,0,.42,.42,.95,round);B(g,c,0,1.95,0,.3,.35,.42,round)
 L(g,c,[0,1.6,.8],[0,2.1,1.15],.13);B(g,c,0,2.15,1.35,.13,.15,.32,round);B(g,'#6e5033',0,2.12,1.62,.1,.1,.07,round)
 for(const s of [-1,1])B(g,c,s*.09,2.27,1.2,.035,.06,.035,round)
 L(g,c,[0,1.5,-.92],[0,.9,-1.05],.04)
}
function sandCover(p,n,cols){const xs=p.map(q=>q[0]),zs=p.map(q=>q[1])
 for(let i=0;i<n;i++){const x=Math.min(...xs)+R()*(Math.max(...xs)-Math.min(...xs)),z=Math.min(...zs)+R()*(Math.max(...zs)-Math.min(...zs));if(!inside(x,z,p))continue
   B(scene,pick(cols),x,H(x,z)+.03,z,1+R()*1.6,.05,.8+R()*1.2,round)}}
AREA_HOOKS.push([-212,-36,()=>{catYard(densePoly(SECRETARY_YARD));sandCover(SECRETARY_YARD,12,['#cbb48a','#bfa678']);const pair={on:false,next:75+Math.random()*50,rest:12+Math.random()*15,birds:[],tufts:SECRETARY_TUFTS.map(q=>secretaryTuft(...q)),hop:grasshopperPrey()};[[-211,-37,.3],[-212.5,-31,2.6]].forEach(([x,z,a],i)=>actor(()=>secretaryActor(x,z,a),g=>secretaryBrain(g,SECRETARY_YARD,pair,i)))}])
AREA_HOOKS.push([-100,-141,()=>{catYard(densePoly(CAMEL_YARD));sandCover(CAMEL_YARD,40,['#d1b88b','#c4a979','#cdb27f']);const camel=camelHerd(CAMEL_YARD,{speed:1,leg:1.3,swing:.38,space:3,graze:1.1,pause:[3,9],gait:'pace',atGoal:camelKush,extra:camelLife});for(const [x,z,a,male] of [[-100,-140,1.2,true],[-110,-142,-.6,false]])if(inside(x,z,CAMEL_YARD))camel(()=>camelActor(x,z,a,male))}])

// Reptile Walk: the gharial and Galapagos tortoise habitats, outlined from OpenStreetMap (ways 1300720661 "Gharial"
// and 1300721923 "Tortoise"). The gharial yard gets a pool filling its middle and a sandy bank, with two long-snouted
// gharials (one basking, one in the water); the tortoise yard gets dry ground and four giant domed tortoises.
// Guesses: the pool's size and depth, the edge build, the number of animals and where they lie.
const GHARIAL_YARD=[[12.5,443.5],[12.7,450.7],[8.6,453.2],[7.6,455.5],[9.2,458.2],[7.5,459.4],[7.8,464.7],[9.7,468],[11.4,470.2],[8.8,471.6],[1.6,465.5],[-4.3,460.9],[-7.4,456.6],[-8.1,455.9],[-7.9,452.2],[-.2,445.8],[-.6,443.5],[9.7,438.3],[12.5,443.5]]
const TORTOISE_YARD=[[38.3,455.9],[55.5,447.7],[73.7,439.2],[82.5,433.8],[86.3,437.5],[80.3,444.3],[84.6,448.9],[86.2,454.2],[81,459.5],[76.3,463.4],[74.6,464.3],[72.7,460.4],[58,467.5],[51.1,466.4],[47.3,468.1],[45.1,463.9],[39.5,463.4],[38.3,455.9]]
function gharial(x,y,z,a){
 const g=group(scene,x,y,z,a),c='#5d6b4a'
 B(g,c,0,.14,0,.32,.16,1.5,round);L(g,c,[0,.13,-.7],[0,.08,-2.1],.12)
 B(g,c,0,.17,.85,.2,.14,.28,round);L(g,'#4f5b3e',[0,.15,.95],[0,.1,1.9],.05);B(g,'#6b5a3e',0,.13,1.93,.09,.07,.08,round)
 for(const [lx,lz] of [[-.3,.5],[.3,.5],[-.3,-.5],[.3,-.5]])L(g,c,[lx,.1,lz],[lx*1.7,0,lz+.15],.05)
}
function tortoise(x,z,a){
 const g=group(scene,x,H(x,z),z,a)
 B(g,'#3f3a31',0,.55,0,.62,.45,.78,round);B(g,'#58503f',0,.3,0,.66,.12,.8,round)
 L(g,'#7a6f5c',[0,.35,.65],[0,.45,1.05],.11);B(g,'#7a6f5c',0,.47,1.1,.12,.1,.15,round)
 for(const [lx,lz] of [[-.45,.45],[.45,.45],[-.45,-.45],[.45,-.45]])L(g,'#6e6453',[lx,.3,lz],[lx*1.1,0,lz],.13)
}
// HG 55:50–56:48. A low parapet, cables and a handrail give a clear view
// into the tortoise yard. The exact materials behind the pens are uncertain.
function tortoiseEdge(stone){
 const p=densePoly(TORTOISE_YARD),iron='#444642'
 for(let j=1;j<p.length;j++){
   const [x,z]=p[j-1],[u,v]=p[j],a=H(x,z),b=H(u,v),mx=(x+u)/2,mz=(z+v)/2
   if(nearest(mx,mz).d<5){
     const len=Math.hypot(u-x,v-z),g=new T.Group()
     g.position.set(mx,(a+b)/2,mz);g.rotation.y=Math.atan2(u-x,v-z)
     const slope=group(g);slope.rotation.x=-Math.atan2(b-a,len)
     Q(slope,'#b3967c',0,.12,0,.37,.57,len+.07)
     Q(slope,'#ccb79c',0,.42,0,.4,.064,len+.07)
     L(scene,iron,[x,a+.36,z],[x,a+1.1,z],.041)
     for(const h of [.55,.68,.81,.94,1.07])L(scene,h>1?iron:'#90877c',[x,a+h,z],[u,b+h,v],h>1?.048:.009)
   }else{
     for(let k=0;k<3;k++){
       const t=(k+.5)/3,X=x+(u-x)*t,Z=z+(v-z)*t
       B(scene,['#93725e','#b09378','#a47d68'][k],X,H(X,Z)+.39,Z,.91,.84+.19*S(j+k),.82,stone).rotation.y=j
     }
   }
   // Keep the former containment boundary, including jumps.
   if(!tortoiseEdge.built)EarthMotion.wall(trailSolids,x,z,u,v,Math.min(a,b)-.5,Math.max(a,b)+2.9)
 }
 tortoiseEdge.built=true
}
// HG 56:30–56:52. Shallow rock-lined water basin, barrel cacti and columnar
// succulents. The locations within the mapped enclosure are approximate.
function tortoiseGarden(stone){
 // The aerial shows mud pans about 4 m across, ringed with pale stone. This is the one nearest the path. The stones stop
 // where the tortoises walk in, on the yard side.
 const {x,z,rx,rz,dir}=TORT_PAN
 mudWallow(x,z,1.31,.76)
 for(let i=0;i<24;i++){
   const a=i*tau/24,X=x+(rx+.22)*C(a),Z=z+(rz+.24)*S(a),u=(X-x)*dir[0]+(Z-z)*dir[1],v=(X-x)*dir[1]-(Z-z)*dir[0]
   if(u>0&&Math.abs(v)<.95)continue
   B(scene,i%3?'#c7aa8d':'#b99c80',X,H(X,Z)+.055,Z,.27+.04*S(i*5),.15+.03*C(i*3),.36,stone).rotation.y=-a+.2*S(i*7)
 }
 for(const [u,v] of [[56.3,449.8],[66.1,457.7],[74.7,452.7],[50.9,463.2],[80,447]]){
   const h=H(u,v)
   for(let j=0;j<5;j++){
     const a=j*2.4,d=1.15+.17*S(j)
     B(scene,j%2?'#946f58':'#ab8d74',u+C(a)*.8,h+.38,v+S(a)*.67,.78,.77,.71,stone).rotation.y=a
     const X=u+.45*C(a),Z=v+.42*S(a),top=h+1.8+.89*C(4*j)
     L(scene,'#617544',[X,h+.55,Z],[X,top,Z],.16)
     B(scene,'#6b8046',X,top,Z,.16,.21,.16)
     for(let k=0;k<5;k++){
       const dx=.15*S(k*tau/5),dz=.15*C(k*tau/5)
       L(scene,'#9b9c51',[X+dx,h+.73,Z+dz],[X+dx,top,Z+dz],.011)
     }
     B(scene,'#868c38',u+C(a)*d,h+.87,v+S(a)*d,.22,.24,.22)
   }
 }
}
function gharialPool(){
 const first=!gharialPool.built,pane=[]
 // HG 55:05–55:24. The old water elevation used the lowest corner of
 // the outer yard, burying both water and swimmer under the terrain.
 const pool=[[9,443],[9.5,452],[6.9,456],[5.7,461],[1,461],[-5,456],[-4.5,452],[1,446],[9,443]]
 const w=H(10.6,448.5)-.06
 const geometry=new T.ShapeGeometry(new T.Shape(pool.map(([x,z])=>new T.Vector2(x,-z))))
 geometry.rotateX(-pi/2)
 if(cpu)add(scene,geometry,'#368d77',0,w,0,1,1,1)
 else{
   // Green water you can see a little way into, over a dark bed.
   // It fills the yard's low ground out to the glass, so its edge never hangs above the bed.
   const all=new T.ShapeGeometry(new T.Shape(GHARIAL_YARD.map(([x,z])=>new T.Vector2(x,-z))));all.rotateX(-pi/2)
   const water=new T.Mesh(all,new T.MeshLambertMaterial({color:'#2f7d69',transparent:true,opacity:.66,depthWrite:false}));water.position.y=w;water.receiveShadow=true;scene.add(tileProp(water))
 }
 // Low rock edging and a clear view over the water on the visitor side.
 const edge=densePoly(GHARIAL_YARD),stone=new T.IcosahedronGeometry(1,0)
 for(let j=1;j<edge.length;j++){
   const [x,z]=edge[j-1],[u,v]=edge[j],a=H(x,z),b=H(u,v)
   if(nearest((x+u)/2,(z+v)/2).d<5){
     // 54:58 shows a chest-high glass screen with thin metal trim.
     if(first&&!cpu)pane.push(x,a,z,u,b,v,u,b+1.06,v,x,a,z,u,b+1.06,v,x,a+1.06,z)
     L(scene,'#909e9d',[x,a+1.06,z],[u,b+1.06,v],.032)
     L(scene,'#4e574f',[x,a+.06,z],[u,b+.06,v],.052)
     L(scene,'#373b3a',[x,a-.18,z],[x,a+1.08,z],.048)
   }else{
     B(scene,'#987b5c',x,(a+w)/2,z,1.72,1.1+Math.abs(w-a)*.5,1.74,stone)
   }
   if(first)EarthMotion.wall(trailSolids,x,z,u,v,Math.min(a,b)-.5,Math.max(a,b)+2.9)
 }
 if(pane.length){
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute(pane,3))
   scene.add(new T.Mesh(g,new T.MeshBasicMaterial({color:'#cce2df',transparent:true,opacity:.10,depthWrite:false,side:T.DoubleSide})))
 }
 gharialPool.built=true
 for(const [x,z] of pool.slice(0,-1)){
   B(scene,'#928872',x,w-.26,z,1.12,.39,.7,stone)
 }
 terrapinLog(w,[6.45,w+.1,458.5],[6.95,H(6.95,461.2)+.17,461.2],[5.9,461.45,1.45,1.55])
 gharials(pool,w,[[10.6,448.5],[11.5,455],[-6.5,449],[12,446]].filter(([x,z])=>insideBy(x,z,GHARIAL_YARD,1)&&!inside(x,z,pool)))
}
AREA_HOOKS.push([3,456,gharialPool])
AREA_HOOKS.push([62,452,()=>{
 const stone=new T.IcosahedronGeometry(1,0)
 tortoiseEdge(stone);tortoiseGarden(stone)
 // Food lies about 5 m from the path. The two nearest tortoises start hungry.
 const herd=[],food=tortoiseFood(66.5,446.5),pan=TORT_PAN;pan.busy=null;pan.herd=herd;yardObstacle(pan.x,pan.z,2.2)
 for(const [x,z,a] of [[pan.x,pan.z,Math.atan2(-pan.dir[0],-pan.dir[1])],[66,451,-1],[74,447,2.4],[48,461,1.3]])if(inside(x,z,TORTOISE_YARD)){let me;roam(()=>{const g=me=tortoiseActor(x,z,a);g.userData.hungry=x>62;tortoiseCoat(g);if(x===pan.x){pan.busy=g;tortoiseMuddy(g,60+Math.random()*60,9)}herd.push(g);return g},TORTOISE_YARD,{speed:.12,leg:.32,swing:.3,space:2,bob:.01,graze:.5,pause:[6,20],turn:.4,spot:()=>tortoiseSpot(me,TORTOISE_YARD,food),atGoal:tortoiseStop,rise:tortoiseRise,extra:(g,t,dt,mode)=>{tortoiseLife(g,t,dt,mode,herd);tortoisePan(g,dt)}})}}])

// Mountain lions, peccaries and Visayan warty pigs, outlined from OpenStreetMap (ways 529837548 and 1074916538
// "Mountain Lion(s)", 1481677964 "Peccary", 1481677965 "Visayan Warty Pig"). The cougars reuse the plain tawny big cat;
// the pigs are one simple model: grizzled grey-brown Chacoan peccaries, and dark warty pigs with a
// pale snout band and a spiky crest along the back. Guesses: edge build, the number of animals and where they stand.
const COUGAR_YARDS=[[[-247.2,237.5],[-246.3,241.7],[-258.4,244.3],[-258.6,243.6],[-260.2,236],[-253.9,234.7],[-253,238.8],[-247.2,237.5]],[[-285.4,236.7],[-275.1,235.3],[-268.8,235.6],[-260.6,234],[-260.2,236],[-258.6,243.6],[-262,244.4],[-268.5,243.9],[-277.4,246.1],[-282.1,248.2],[-286.4,246.9],[-285.4,236.7]]]
// Shaded open ground in clear view of the west path, [x, z, heading toward it]: where the herd
// lies down at midday. Searched for with rays in this layout.
const PECCARY_SHADE=[[-298.87,289.69,4.11],[-298.76,290.27,4.58],[-298.78,289.81,4.95],[-298.7,290.09,3.73]]
const PECCARY_YARD=[[-300.9,297.7],[-287.9,296.5],[-287.6,287.7],[-291,284.1],[-295.1,280.1],[-300,275.5],[-303.2,279.6],[-300.9,297.7]]
const WARTY_YARD=[[-300.9,297.7],[-299.5,313.1],[-283.6,311.8],[-285.4,307],[-288,300.9],[-287.9,296.5],[-300.9,297.7]]
// The warty pigs' mud wallow, on open ground beside the path. Its place and size are guesses. See habitats/warty-pig.md.
const WARTY_WALLOW=[-295.5,303.75]
function mudWallow(cx,cz,size=1,flat=.86){
 // Churned mud laid over the ground: trampled lumps round the edge, and a thin wet film in the hollow.
 const pos=[],col=[],ix=[],N=72,M=22,wet=new T.Color('#33271d'),dry=new T.Color('#6a5138')
 const reach=a=>size*(1.45+.13*Math.sin(a*3+1)+.09*Math.sin(a*5)+.03*Math.sin(a*11+2))
 for(let i=0;i<=M;i++)for(let k=0;k<=N;k++){
   const a=k%N/N*Math.PI*2,q=i/M,r=q*reach(a),x=cx+Math.cos(a)*r,z=cz+Math.sin(a)*r*flat
   const lump=(.5+.5*Math.sin(x*15+z*6)*Math.sin(z*17-x*7))*(.35+.65*Math.sin(x*5.3+z*8.1)**2),rough=Math.min(1,Math.max(0,(q-.4)*4))*Math.min(1,(1-q)*7)
   pos.push(x,H(x,z)+(i===M?-.05:.022+.05*rough*lump),z)
   const c=wet.clone().lerp(dry,Math.max(0,Math.min(1,(q-.5)*1.7+(lump-.4)*.5*rough)));col.push(c.r,c.g,c.b)
   if(i<M&&k<N){const o=i*(N+1)+k;ix.push(o,o+1,o+N+1,o+1,o+N+2,o+N+1)}}
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setAttribute('color',new T.Float32BufferAttribute(col,3));geo.setIndex(ix);geo.computeVertexNormals()
 const m=new T.Mesh(geo,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}));m.receiveShadow=true;scene.add(tileProp(m))
}
function pig(x,z,a,c,band,crest){
 const g=group(scene,x,H(x,z),z,a)
 B(g,c,0,.42,0,.26,.26,.5,round);B(g,c,0,.42,.5,.17,.18,.24,round);B(g,'#3a302a',0,.38,.72,.08,.07,.05,round)
 B(g,band,0,.4,.62,.15,.05,.06,round)
 for(const s of [-1,1])B(g,c,s*.1,.6,.45,.04,.07,.03,round)
 if(crest)for(let k=0;k<6;k++)L(g,'#2a2420',[0,.66,.4-k*.14],[0,.82,.35-k*.14],.025)
 for(const [lx,lz] of [[-.15,.3],[.15,.3],[-.15,-.3],[.15,-.3]])L(g,c,[lx,.3,lz],[lx,0,lz],.05)
}
AREA_HOOKS.push([-268,241,()=>{for(const p of COUGAR_YARDS)catYard(densePoly(p))
 bigCats([[-253.5,239.5,-2.6,'cougar',.85]],COUGAR_YARDS[0],{speed:.9,pause:[20,60]});bigCats([[-272,241,1.4,'cougar',.85]],COUGAR_YARDS[1],{speed:.9,pause:[20,60]})}])
AREA_HOOKS.push([-294,296,()=>{catYard(densePoly(PECCARY_YARD));catYard(densePoly(WARTY_YARD))
 sandCover(PECCARY_YARD,12,['#9c8462','#8f7a5a']);sandCover(WARTY_YARD,10,['#8f7a5a','#7f6c50'])
 mudWallow(...WARTY_WALLOW);const wallow=wartyWallow(WARTY_YARD,WARTY_WALLOW),prub=peccaryRub(PECCARY_YARD,PECCARY_SHADE)
 for(const [x,z,a] of [[-299,288,1.4],[-297,293,-2],[-301,283,.4]])if(inside(x,z,PECCARY_YARD))roam(()=>pigActor(x,z,a,'#6f675c','#d8cdb8',false),PECCARY_YARD,{speed:.6,leg:.32,swing:.55,space:1,graze:.7,pause:[2,6],turn:2.5,extra:prub.extra,rise:prub.rise})
 for(const [x,z,a] of [[-297,306,1.6],[-295,301,-.8]])if(inside(x,z,WARTY_YARD))actor(()=>pigActor(x,z,a,'#2e2a27','#d8cdb8',true),g=>roamer(g,WARTY_YARD,{speed:.6,leg:.32,swing:.55,space:1,graze:.7,pause:[2,6],turn:2.5,...wallow(g)}))}])

// Africa Rocks: the gelada and Nubian ibex hillside, outlined from OpenStreetMap (way 1127396131 "Gelada and Ibex").
// It gets the zoo's yard edge, grey rock outcrops on the slope, four Nubian ibex (sandy brown, long backswept ridged
// horns on the males) and four geladas reusing the baboon model. Guesses: outcrop places, the number of animals.
// The grassy slope below the west rail, where the geladas graze. Its use for grazing is a guess.
const GELADA_LAWN=[5,-27.2,4.6,2.9]
const GELADA_IBEX_YARD=[[28,-45.5],[42.4,-36.4],[39.9,-33.4],[42.3,-31.7],[41.2,-30.3],[42.7,-29.1],[42.2,-28.4],[45.2,-26],[42.7,-21.7],[41.4,-22.4],[39.7,-21.9],[34,-18.6],[33,-16.4],[31.6,-16.2],[30.7,-14],[28.6,-12.5],[28,-12],[23.5,-14.8],[21.7,-15.2],[19.8,-16.1],[18.3,-15.5],[17.9,-15.8],[11,-21],[10,-21.2],[10,-22.2],[9.1,-23.3],[7.9,-23],[5.1,-23.1],[2.7,-21.5],[.9,-20.7],[-4.2,-27.5],[2.5,-31.1],[5.4,-35.9],[5.8,-39.4],[3.9,-44.7],[14.6,-48.3],[15.9,-47.6],[16.9,-43.7],[19.4,-42.6],[22.4,-42],[24.4,-42.4],[26.7,-43.6],[28,-45.5]]
function ibex(x,y,z,a,male){
 const g=group(scene,x,y,z,a),c='#a88a62'
 for(const [lx,lz] of [[-.13,.32],[.13,.32],[-.13,-.32],[.13,-.32]])L(g,c,[lx,.55,lz],[lx,0,lz],.04)
 B(g,c,0,.7,0,.2,.22,.48,round);B(g,'#e8dcc6',0,.56,0,.15,.06,.38,round)
 L(g,c,[0,.8,.38],[0,1.02,.5],.07);B(g,c,0,1.04,.6,.08,.09,.16,round)
 if(male){B(g,'#4a3a2a',0,.9,.68,.05,.12,.05,round);for(const s of [-1,1])for(let k=0;k<6;k++){const t=k/5;B(g,'#6a5a46',s*.05,1.14+Math.sin(t*2.2)*.3,.5-t*.5,.035,.04,.04)}}
 else for(const s of [-1,1])L(g,'#6a5a46',[s*.04,1.12,.55],[s*.05,1.32,.45],.02)
}
AREA_HOOKS.push([20,-30,()=>{catYard(densePoly(GELADA_IBEX_YARD))
 const rock=['#9a958b','#8a857a','#aaa498'],tops=[]
 for(const [x,z,s] of [[20,-35,3.2],[12,-30,2.6],[30,-25,2.8],[24,-20,2],[8,-40,2.4],[34,-34,2.2]]){const y=H(x,z);B(scene,rock[tops.length%3],x,y+s*.3,z,s,s*.6,s*.85,round);tops.push([x,y+s*.6,z])}
 klipspringers(tops,{reach:5,walk:2.2,build:(x,y,z,a,i)=>{const g=ibexActor(x,z,a,i%2===0);g.position.y=y;return g}})
 const twigs=ibexTree()
 for(const [i,[x,z,a,m]] of [[5,-25,-.8,true],[9,-23.8,2.4,false]].entries())if(inside(x,z,GELADA_IBEX_YARD))roam(()=>{const g=ibexActor(x,z,a,m);g.userData.browseDue=8+Math.random()*30
   const [u,v]=IBEX_TREE.stands[i];g.userData.browse={at:[u,v],stand:[u,v],twig:twigs[i]};return g},GELADA_IBEX_YARD,{goTo:g=>ibexToTree(g,GELADA_IBEX_YARD),speed:.8,leg:.6,swing:.45,space:1.2,graze:.9,pause:[2,8],atGoal:ibexBed,extra:ibexRest,rise:ibexRise})
 baboonTroop(GELADA_IBEX_YARD,(x,z)=>insideBy(x,z,GELADA_IBEX_YARD,1),[],[],[[15,-24,.4],[26,-30,2],[18,-41,-1],[9,-34,1.2]].filter(([x,z])=>inside(x,z,GELADA_IBEX_YARD)).map(([x,z])=>[x,z,'gelada']),GELADA_LAWN)}])

// Elephant Odyssey's California condor aviary, outlined from OpenStreetMap (way 1481685602 "California Condor"), built
// like the Eagle Trail aviaries: tall mesh on dark posts, a dead-tree perch, rocks and two condors (black, bare orange
// head). Guesses: the aviary height and the number of birds.
const CAL_CONDOR=[[-64.8,-175.2],[-62.3,-178.9],[-60.4,-181.8],[-58.8,-184.1],[-55.5,-186.3],[-48,-187.4],[-43.5,-185.3],[-40.8,-189.1],[-40.2,-197.1],[-47.5,-199.3],[-65.4,-203.8],[-72.8,-203],[-79.4,-202],[-89.3,-188.4],[-78.6,-181.3],[-74.5,-182.1],[-64.8,-175.2]]
AREA_HOOKS.push([-62,-190,()=>eagleTrail([[CAL_CONDOR,'cal']],[-60,-172])])
// A planted case for the Mang Mountain pit viper, across the visitor path from the pandas' glass. Sources and guesses are in
// habitats/mang-mountain-viper.md.
const MANG_CASE={x:-128.86,z:287.43,a:Math.atan2(-.8,-.6),wide:1.22,deep:.46,floor:.78,top:2.02}
function mangViperCase(){
 const K=MANG_CASE,{wide:w,deep:d,floor:f,top}=K,c=Math.cos(K.a),s=Math.sin(K.a),out=(u,v)=>[K.x+u*c+v*s,K.z-u*s+v*c]
 const ends=[[-w,-d],[w,-d],[w,d],[-w,d]].map(q=>out(...q)),lows=ends.map(q=>H(...q)),y=Math.max(...lows),dig=y-Math.min(...lows)+.3,g=group(scene,K.x,y,K.z,K.a),frame='#2f4a3a',stone=['#75665a','#867562','#5f5448']
 Q(g,'#6f6659',0,(f-.06-dig)/2,0,w*2+.1,f-.06+dig,d*2+.1);Q(g,frame,0,f-.03,d+.03,w*2+.16,.07,.1)
 Q(g,'#5e5347',0,(f+top)/2,-d-.02,w*2+.08,top-f,.08);for(const e of [-1,1]){Q(g,'#66594b',e*(w+.01),(f+top)/2,0,.08,top-f,d*2);Q(g,frame,e*(w+.01),(f+top)/2,d+.02,.09,top-f+.08,.06)}
 Q(g,frame,0,top+.04,0,w*2+.24,.1,d*2+.2)
 // Leaf-mould floor and the mossy rock the snake lies on.
 const soil=[],rock=[],nx=44,nz=18,at=(i,j)=>{const u=-w+.02+i*(2*w-.04)/nx,v=-d+.02+j*(2*d-.04)/nz;return [u,rattlerRock(u,v,MANG_ROCKS)>.02?-.02:mangFloor(u,v),v]}
 for(let i=0;i<nx;i++)for(let j=0;j<nz;j++){const q=[at(i,j),at(i,j+1),at(i+1,j+1),at(i+1,j)];soil.push(...q[0],...q[1],...q[2],...q[0],...q[2],...q[3])}
 for(const [u,v,a,b] of MANG_ROCKS){const on=(i,j)=>{const r=(i/11)**.8*1.07,t=j*tau/40,X=u+Math.cos(t)*a*r,Z=v+Math.sin(t)*b*r;return [X,i===11?-.03:rattlerRock(X,Z,MANG_ROCKS)+.004,Z]}
   for(let i=0;i<11;i++)for(let j=0;j<40;j++){const q=[on(i,j),on(i,j+1),on(i+1,j+1),on(i+1,j)];rock.push(...q[0],...q[1],...q[2],...q[0],...q[2],...q[3])}}
 for(const [p,k] of [[soil,'#7a6446'],[rock,'#77654f']]){const G=new T.BufferGeometry();G.setAttribute('position',new T.Float32BufferAttribute(p,3));G.computeVertexNormals();add(g,G,k,0,f,0,1,1,1)}
 // A cave under a ledge on the right, and rockwork up the back.
 const slab=Q(g,stone[1],.58,f+.36,-.27,.95,.1,.44);slab.rotation.set(.08,.06,.03);B(g,stone[0],.5,f+.45,-.32,.4,.12,.19,round);Q(g,'#1c1713',.56,f+.16,-d+.03,.86,.34,.02)
 for(const [u,v,r] of [[.08,-.36,.13],[1.1,-.3,.14],[-1.05,-.4,.16],[-.7,-.44,.14],[-.3,-.44,.12]])B(g,stone[Math.round(r*100)%3],u,f+r*.7,v,r,r*1.1,r*.8,round)
 for(let i=0;i<9;i++)B(g,stone[i%3],-1.05+i*.26,f+.62+.16*Math.sin(i*2.3),-d+.02,.19,.17+.05*Math.sin(i*1.7),.09,round)
 for(const [u,h,v,r] of [[-.98,.02,.28,.13],[-.1,.01,.32,.12],[.98,.02,.3,.12],[.4,.49,-.28,.12],[.75,.42,-.2,.1],[-.96,.16,-.02,.06],[-.3,.12,.33,.07]])B(g,'#53672f',u,f+h,v,r,.022,r*.7,round)
 // Bamboo leaning in, its leaves hanging over the rock, ferns, and fallen leaves.
 for(const [i,[u,v,h]] of [[-1.1,-.3,1.1],[-.92,-.42,1.15],[-.36,-.4,.85],[-1.0,.02,.75],[1.12,-.1,1.05]].entries()){L(g,i%2?'#7c8f45':'#69803c',[u,f,v],[u+.05,f+h,v+.05],.009)
   for(let j=0;j<11;j++){const q=j*2.4+i,h2=f+.3+j*.075,r=.17+.05*Math.sin(j*1.9),X=u+.03,Z=v+.03,tx=Math.max(-w+.04,Math.min(w-.04,X+Math.cos(q)*r)),tz=Math.min(d-.03,Math.max(-d+.02,Z+Math.sin(q)*r)),l=Math.hypot(tx-X,tz-Z)
     // A long flat blade, drooping from the stem.
     B(g,['#5e8a35','#77a345','#4a7430'][(i+j)%3],(X+tx)/2,h2-.045,(Z+tz)/2,.017,.0025,Math.hypot(l,.1)/2+.02,round).rotation.set(Math.atan2(.1,l),Math.atan2(tx-X,tz-Z),0,'YXZ')}}
 for(const [u,v] of [[-.02,-.2],[1.08,.12],[-1.1,.05]])for(let j=0;j<9;j++){const q=j*.7,r=.15+.03*Math.sin(j*3);L(g,j%2?'#4f7a34':'#3f6a2c',[u,f,v],[Math.max(-w+.04,Math.min(w-.04,u+Math.cos(q)*r)),f+.13+.04*Math.sin(j*2.1),Math.max(-d+.03,Math.min(d-.04,v+Math.sin(q)*r))],.008,cone)}
 for(let i=0;i<70;i++){const q=i*2.39996,r=Math.sqrt((i+.5)/70),u=Math.cos(q)*r*(w-.09),v=Math.sin(q)*r*(d-.07),h=mangFloor(u,v);if(Math.hypot((u+.56)/.4,(v-.08)/.3)<1&&i%4)continue
   B(g,['#8a7a45','#6d5a34','#748036','#9b8a55'][i%4],u,f+h+.007,v,.034,.0025,.0085,round).rotation.y=i*1.7}
 if(!mangViperCase.built)for(const [i,j] of [[0,1],[1,2],[2,3],[3,0]])EarthMotion.wall(trailSolids,...ends[i],...ends[j],y-.6,y+top)
 mangViperCase.built=true
 if(!cpu&&!viewingGlass.has(mangViperCase)){viewingGlass.add(mangViperCase)
   const pane=new T.Mesh(new T.PlaneGeometry(w*2,top-f),new T.MeshBasicMaterial({color:'#a0ddd9',transparent:true,opacity:.06,depthWrite:false,side:T.DoubleSide}));pane.position.set(K.x+d*s,y+(f+top)/2,K.z+d*c);pane.rotation.y=K.a;scene.add(pane)}
 mangViper(K.x,y+f,K.z,K.a)
}
AREA_HOOKS.push([-129,287,mangViperCase])
// The rattlesnake case beside the condors (OpenStreetMap node "Rattlesnake" at (-74,-175)). Its front stands nearer the path, whose
// paving here is narrower than the real plaza. Sources and guesses are in habitats/rattlesnake.md.
const RATTLER_CASE={x:-70.15,z:-171.65,a:.899,wide:2.12,deep:.98,floor:.72,top:2.13}
function rattlesnakeCase(){
 const K=RATTLER_CASE,{wide:w,deep:d,floor:f,top}=K,c=Math.cos(K.a),s=Math.sin(K.a),out=(u,v)=>[K.x+u*c+v*s,K.z-u*s+v*c]
 const ends=[[-w,-d],[w,-d],[w,d],[-w,d]].map(q=>out(...q)),lows=ends.map(q=>H(...q)),y=Math.max(...lows),dig=y-Math.min(...lows)+.3
 const g=group(scene,K.x,y,K.z,K.a),clay='#b99b78',dark='#4b443c',rock=['#a98d6d','#b89b79','#94795c'],Y=f
 // Plinth, side and back walls, and a frame open to the sky under mesh.
 Q(g,clay,0,(f-.06-dig)/2,0,w*2+.16,f-.06+dig,d*2+.16);Q(g,'#8d7357',0,f-.03,d+.03,w*2+.22,.07,.16)
 Q(g,clay,0,(f+top)/2,-d-.02,w*2+.12,top-f,.12);for(const e of [-1,1])Q(g,clay,e*(w+.01),(f+top)/2,-.28,.12,top-f,d*2-.52)
 for(const u of [-w,-w/3,w/3,w])L(g,dark,[u,f,d],[u,top,d],.022)
 for(const v of [-d,d])L(g,dark,[-w,top,v],[w,top,v],.035);for(const u of [-w,w])L(g,dark,[u,top,-d],[u,top,d],.035)
 for(let i=1;i<14;i++)L(g,'#5d564c',[-w+i*w/7,top,-d],[-w+i*w/7,top,d],.005);for(let i=1;i<7;i++)L(g,'#5d564c',[-w,top,-d+i*d/3.5],[w,top,-d+i*d/3.5],.005)
 // Sand, and the low rocks the snakes lie on.
 const sand=[],stone=[],nx=74,nz=34,at=(i,j)=>{const u=-w+.02+i*(2*w-.04)/nx,v=-d+.02+j*(2*d-.04)/nz;return [u,rattlerRock(u,v)>.02?-.02:rattlerFloor(u,v),v]}
 for(let i=0;i<nx;i++)for(let j=0;j<nz;j++){const q=[at(i,j),at(i,j+1),at(i+1,j+1),at(i+1,j)];sand.push(...q[0],...q[1],...q[2],...q[0],...q[2],...q[3])}
 for(const [u,v,a,b] of RATTLER_ROCKS){const on=(i,j)=>{const r=(i/11)**.8*1.07,t=j*tau/40,X=u+Math.cos(t)*a*r,Z=v+Math.sin(t)*b*r;return [X,i===11?-.03:rattlerRock(X,Z)+.004,Z]}
   for(let i=0;i<11;i++)for(let j=0;j<40;j++){const q=[on(i,j),on(i,j+1),on(i+1,j+1),on(i+1,j)];stone.push(...q[0],...q[1],...q[2],...q[0],...q[2],...q[3])}}
 for(const [p,k] of [[sand,'#d3b98f'],[stone,'#a88c6c']]){const G=new T.BufferGeometry();G.setAttribute('position',new T.Float32BufferAttribute(p,3));G.computeVertexNormals();add(g,G,k,0,Y,0,1,1,1)}
 // Ledges along the back make three dens beneath them, dark inside.
 for(const [n,[u,r]] of [[-.42,.4],[.44,.36],[1.42,.4]].entries()){
   Q(g,'#2d241c',u,Y+.13,-d+.05,r*1.9,.27,.02)
   for(const e of [-1,1])B(g,rock[(n+(e>0?1:0))%3],u+e*(r+.03),Y+.1,-.76,.13,.2,.2,round)
   const q=Q(g,rock[n],u,Y+.33,-.76,r*2.3,.11,.42);q.rotation.set(.06,.05*(n-1),.03*(1-n));B(g,rock[(n+1)%3],u+.1*(n-1),Y+.44,-.84,r*.8,.13,.13,round)}
 for(const [u,v,r] of [[-1.88,-.72,.24],[-1.55,-.8,.18],[-1.02,-.82,.15],[.93,-.84,.14],[-1.9,.72,.1],[1.94,.74,.11],[-.42,.74,.08],[.86,.02,.07]])B(g,rock[Math.round(r*50)%3],u,Y+r*.45,v,r,r*.75,r*.85,round)
 // A prickly pear, and dry grass.
 for(const [u,h,v,r,t] of [[-1.62,.12,-.5,.13,0],[-1.71,.3,-.52,.105,.45],[-1.53,.31,-.48,.1,-.45],[-1.74,.46,-.52,.07,.1],[-1.47,.46,-.47,.065,-.2]])B(g,'#7d9560',u,Y+h,v,r*.8,r,.022,round).rotation.set(0,.3,t)
 for(let i=0;i<26;i++){const n=i%2,u=(n?.9:-1.92)+.06*Math.sin(i*2.4),v=(n?-.62:.45)+.06*Math.cos(i*2.4);L(g,i%3?'#c3ab72':'#a79459',[u,Y,v],[u+.1*Math.sin(i*1.7),Y+.17+.05*Math.sin(i*3),v+.08*Math.cos(i*1.7)],.0035,cone)}
 // The metal snake on a boulder outside, a decoy.
 const [mx,mz]=out(-w-.95,.62),my=H(mx,mz)-y,bu=-w-.95,bv=.62;B(g,'#a18467',bu,my+.2,bv,.62,.5,.5,round);B(g,'#8f745a',bu+.5,my+.06,bv+.2,.3,.24,.27,round)
 let was=null;for(let i=0;i<=44;i++){const t=i/44,q=t*tau*2.4,r=.26-.17*t,p=t<.86?[bu+Math.cos(q)*r,my+.67+.12*t-.24*Math.max(0,r-.12)**1.2,bv+Math.sin(q)*r*.85]:[bu+Math.cos(.86*tau*2.4)*(.114)+(t-.86)*.35,my+.773+(t-.86)*1.25,bv+Math.sin(.86*tau*2.4)*.097+(t-.86)*.55],R=.013+.02*Math.sin(Math.PI*Math.min(.62,t*1.6));if(was)L(g,i%4<2?'#9aa0a3':'#767c80',was,p,R);B(g,'#8b9194',...p,R,R,R,round);was=p}
 B(g,'#a5abae',was[0]+.01,was[1]+.008,was[2]+.035,.04,.024,.068,round)
 for(const [i,j] of [[0,1],[1,2],[2,3],[3,0]])if(!rattlesnakeCase.built)EarthMotion.wall(trailSolids,...ends[i],...ends[j],y-.6,y+top)
 if(!rattlesnakeCase.built)EarthMotion.addPackSolid(trailSolids,mx,mz,.55,y+my-.5,y+my+.75)
 rattlesnakeCase.built=true
 if(!cpu&&!viewingGlass.has(rattlesnakeCase)){viewingGlass.add(rattlesnakeCase)
   const pane=new T.Mesh(new T.PlaneGeometry(w*2,top-f),new T.MeshBasicMaterial({color:'#a0ddd9',transparent:true,opacity:.07,depthWrite:false,side:T.DoubleSide}));pane.position.set(K.x+d*s,y+(f+top)/2,K.z+d*c);pane.rotation.y=K.a;scene.add(pane)}
 rattlesnakeCase.den=rattlesnakes(K.x,y+f,K.z,K.a)
}
AREA_HOOKS.push([-70,-172,rattlesnakeCase])
// Coral trees in winter bloom by the entrance (San Diego Zoo "Botanical Tours: Coral Trees" brochure, July 2021: the tour
// "begins near the entrance to the Zoofari Party Area and continues across the Front Plaza"; Erythrina x sykesii "is common
// throughout the Zoo grounds, blooming profusely throughout the winter and spring"; Erythrina "means red, referring to red
// flowers common to this genus"). From December to May a few broadleaf trees near the Front Plaza carry upright scarlet
// flower spikes scattered over the top and sides of the crown. Estimates: which trees are coral trees (the plaza's are not
// mapped, so a few are picked), the number and size of spikes, the end of the season (end of May).
const CORAL_SPOTS=[]
function coralBloom(){const mo=new Date().getMonth();if(!(mo===11||mo<5))return
 const out=[];for(const [x,z,h,tx=x,tz=z] of data.trees){if(Math.hypot(x-150,z-262)>40||h<6||h>13||clearOfTrees(x,z))continue
   if((Math.abs(tx*71+tz*17)%19===1&&h>8)||((tx-104)**2+(tz-268)**2<540&&h>10&&tx%3===0))continue
   const n=nearest(x,z);if(!n||n.d<2||n.d>12)continue
   if(Math.abs(Math.sin(x*12.9898+z*78.233)*43758.5453)%1<.45)continue;out.push([x,z,h])}
 for(const [x,z,h] of out.slice(0,6)){const y=H(x,z);CORAL_SPOTS.push([x,y,z,h])
   for(const [px,py,pz,pw,ph] of patches){if(Math.hypot(px-x,pz-z)>h*.25||py<y+h*.5)continue
     for(let k=0;k<70;k++){const ry=(Math.random()<.5?0:Math.PI/2)+px*2.17+pz*.9,u=(Math.random()*2-1)*.4*pw,v=(Math.random()*1.1-.2)*.42*ph
       if((u/(.4*pw))**2+(v/(.42*ph))**2>1)continue;const sd=Math.random()<.5?-.1:.1,nx=Math.sin(ry)*sd,nz=Math.cos(ry)*sd
       add(scene,cone,k%3?'#d4301f':'#e8442a',px+u*Math.cos(ry)+nx,py+v+.15,pz-u*Math.sin(ry)+nz,.08,.32,.08)}}}}
AREA_HOOKS.push([150,262,coralBloom])
// Floss silk trees across from the Zoo exit. They turn pink in autumn, hang green pods in winter, burst into white fluff in
// spring and are green in summer. Sources and guesses: habitats/floss-silk-trees.md.
const FLOSS_TREES=[[232,284,12.5,71],[249,289.5,10.5,29]]
// What is on the tree in each month, 1 to 12: leaves, flowers (shares of a full crown), green pods, split pods.
const FLOSS_YEAR=[0,[.025,0,105,0],[.02,0,98,6],[.08,0,34,52],[.35,0,8,60],[.7,0,0,26],[1,0,0,0],[1,0,0,0],[.9,.04,0,0],[.12,1,0,0],[.06,.9,6,0],[.05,.4,60,0],[.04,0,105,0]]
function flossSilk(cx,cz,tall,seed0,month){
 let k=seed0*7919;const rnd=()=>(k=k*16807%2147483647)/2147483647,rr=(a,b)=>a+rnd()*(b-a),y=H(cx,cz),f=tall/12.5,bark='#83896a',grey='#7f8069'
 const mesh=()=>({p:[],n:[],i:[]}),tri=(m,pts,n)=>{const s=m.p.length/3;for(const q of pts){m.p.push(q.x,q.y,q.z);m.n.push(n.x,n.y,n.z)}for(let j=2;j<pts.length;j++){m.i.push(s,s+j-1,s+j)}}
 const put=(m,c)=>{if(!m.i.length)return;const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(m.p,3));g.setAttribute('normal',new T.Float32BufferAttribute(m.n,3));g.setAttribute('uv',new T.Float32BufferAttribute(new Array(m.p.length/3*2).fill(0),2));g.setIndex(m.i);add(scene,g,c,cx,y,cz,1,1,1)}
 // A bottle trunk, fattest a little above the ground, studded with prickles.
 const prof=[[-.4,.66],[0,.6],[.3,.55],[1,.6],[1.7,.62],[2.5,.54],[3.4,.42],[4.2,.35],[4.9,.3]].map(([h,r])=>[h*f,r*f]),at=h=>{for(let j=1;j<prof.length;j++)if(h<=prof[j][0]){const [a,p]=prof[j-1],[b,q]=prof[j];return p+(q-p)*(h-a)/(b-a)}return prof.at(-1)[1]}
 add(scene,new T.LatheGeometry(prof.map(([h,r])=>new T.Vector2(r,h)),16),bark,cx,y,cz,1,1,1)
 const streak=mesh(),thorn=mesh(),tip=mesh()
 for(let j=0;j<150;j++){const a=rnd()*tau,h=rr(0,4.1)*f,l=rr(.2,.7)*f,w=rr(.004,.009)/.5,p=(u,b)=>new V(Math.cos(b)*(at(u)+.004),u,Math.sin(b)*(at(u)+.004)),n=new V(Math.cos(a),0,Math.sin(a)),mid=h+l/2;for(const [u,v] of [[h,mid],[mid,h+l]])tri(streak,[p(u,a-w),p(v,a-w),p(v,a+w),p(u,a+w)],n)}
 const spike=(o,n,r,l,small)=>{const s=new V(-n.z,0,n.x);if(s.lengthSq()<.01)s.set(1,0,0);s.normalize();const u=new V().crossVectors(n,s),E=o.clone().addScaledVector(n,l),M=[];for(let j=0;j<5;j++){const a=j*tau/5;M.push(o.clone().addScaledVector(s,Math.cos(a)*r).addScaledVector(u,Math.sin(a)*r))}
   for(let j=0;j<5;j++){const a=M[j],b=M[(j+1)%5],c=a.clone().add(b).multiplyScalar(.5).sub(o).normalize().addScaledVector(n,.4).normalize(),A=a.clone().lerp(E,.62),B2=b.clone().lerp(E,.62);if(small){tri(thorn,[a,b,E],c);continue}tri(thorn,[a,b,B2,A],c);tri(tip,[A,B2,E],c)}}
 for(let j=0;j<(f<1?260:620);j++){const h=rr(.12,4.7)*f,a=rnd()*tau,r=at(h)-.006,n=new V(Math.cos(a),rr(-.05,.3),Math.sin(a)).normalize(),z=.6+rnd()*rnd()*1.1;spike(new V(Math.cos(a)*r,h,Math.sin(a)*r),n,.029*z,.062*z)}
 // Wide-spreading limbs, forking three times. Twig ends carry whatever the season brings.
 const ends=[],stick=new T.CylinderGeometry(.62,1,1,6,1,true),rod6=(a,b,w)=>{const v=b.clone().sub(a),m=add(scene,stick,w>.05?bark:grey,cx+(a.x+b.x)/2,y+(a.y+b.y)/2,cz+(a.z+b.z)/2,w,v.length()*1.03,w);m.quaternion.setFromUnitVectors(new V(0,1,0),v.normalize())}
 const twig=new T.CylinderGeometry(.5,1,1,3,1,true),prick=(o,e,w)=>{const v=e.clone().sub(o).normalize(),s=new V(-v.z,0,v.x).normalize(),u=new V().crossVectors(v,s);for(let j=0;j<9;j++){const t=rr(.05,.95),a=rnd()*tau,n=s.clone().multiplyScalar(Math.cos(a)).addScaledVector(u,Math.sin(a));spike(o.clone().lerp(e,t).addScaledVector(n,w*(1-.3*t)-.004),n,.02,.038,true)}}
 const grow=(o,az,el,l,w,d)=>{const go=(p,A,E,m)=>new V(p.x+Math.cos(A)*Math.cos(E)*m,p.y+Math.sin(E)*m,p.z+Math.sin(A)*Math.cos(E)*m)
   if(d>3){const e=go(o,az,el,l),v=e.clone().sub(o),m=add(scene,twig,grey,cx+(o.x+e.x)/2,y+(o.y+e.y)/2,cz+(o.z+e.z)/2,w,l,w);m.quaternion.setFromUnitVectors(new V(0,1,0),v.normalize());ends.push(e,o.clone().lerp(e,.55));return}
   // Each limb rises, then levels off or lifts a little at its elbow.
   const k1=rr(-.22,.22),e1=go(o,az+k1,el+rr(-.02,.25),l*.52),e=go(e1,az-k1*.7,el+rr(-.25,.05),l*.52);rod6(o,e1,w);rod6(e1,e,w*.74);if(d<2){prick(o,e1,w);prick(e1,e,w*.74)}
   if(d>2)ends.push(e1);const c=d>2?3:d>1?2:3
   for(let j=0;j<c;j++)grow(e,az+(j-(c-1)/2)*rr(.5,.85)+rr(-.18,.18),Math.max(-.1,Math.min(1.25,el+rr(-.4,.32)+(j===1?.14:0))),l*rr(.6,.76),w*.55,d+1)
   if(d>0&&d<3)grow(e1,az+(rnd()<.5?-1:1)*rr(.7,1.2),el+rr(-.2,.4),l*rr(.45,.6),w*.42,d+1)}
 for(let j=0;j<6;j++)grow(new V(0,(4.1+.13*j)*f,0),j*tau/6*2+(j>2?tau/6:0)+rr(-.2,.2),rr(.35,.8),2.5*f,.16*f,0)
 grow(new V(0,4.8*f,0),rnd()*tau,1.3,2.2*f,.18*f,0)
 const [leaf,bloom,pods,split]=FLOSS_YEAR[month],mid=new V(0,7.2*f,0),pick=(a=.32)=>{const e=ends[Math.floor(rnd()*ends.length)];return e.clone().add(new V(rr(-a,a),rr(-a*.7,a),rr(-a,a)))}
 // Five leaflets like the fingers of a hand, or five petals round a cream throat.
 const star=(m,o,n,r,w,droop,heart)=>{const s=new V(-n.z+.01,.02,n.x).normalize(),u=new V().crossVectors(n,s),t0=rnd()*tau,dir=a=>s.clone().multiplyScalar(Math.cos(a)).addScaledVector(u,Math.sin(a)),shade=n.clone().add(o.clone().sub(mid).normalize()).normalize()
  const s0=m.p.length/3,put3=q=>{m.p.push(q.x,q.y,q.z);m.n.push(shade.x,shade.y,shade.z)};put3(o)
   for(let j=0;j<5;j++){const a=t0+j*tau/5,D=dir(a),W=dir(a+pi/2),h=o.clone().addScaledVector(D,r*.6).addScaledVector(n,r*.13),q=s0+1+j*3;put3(h.clone().addScaledVector(W,-r*w));put3(o.clone().addScaledVector(D,r).addScaledVector(n,-r*droop));put3(h.addScaledVector(W,r*w));m.i.push(s0,q,q+1,s0,q+1,q+2)}
   if(heart){const q=o.clone().addScaledVector(n,r*.09);tri(heart,[0,1,2,3,4].map(j=>q.clone().addScaledVector(dir(t0+j*tau/5),r*.3)),shade)}}
 const up=o=>o.clone().sub(mid).normalize().add(new V(rr(-.7,.7),rr(-.1,.9),rr(-.7,.7))).normalize()
 const L3=[mesh(),mesh(),mesh()],P3=[mesh(),mesh(),mesh()],heart=mesh(),full=f<1?1500:3200
 for(let j=0;j<full*leaf;j++){const o=pick(.34);star(L3[j%3],o,up(o),rr(.17,.26),.2,.25)}
 for(let j=0;j<full*bloom;j++){const o=pick(.3);star(P3[j%3],o,up(o),rr(.11,.16),.26,-.08,heart)}
 const dry=leaf<.2;L3.forEach((m,j)=>put(m,(dry?['#8f9a45','#a9a34c','#77893d']:['#5c8c34','#6f9d3e','#4b7a2e'])[j]));P3.forEach((m,j)=>put(m,['#e0609a','#ea86b2','#d1487f'][j]));put(heart,'#f6ead0');put(streak,'#6f7f52');put(thorn,'#6f5546');put(tip,'#a88f7a')
 // Pods hang by a stalk under the twigs. Dry ones split and show a ball of white floss.
 const egg=new T.SphereGeometry(1,8,6);for(let j=0;j<pods+split;j++){const o=pick(.05),s=rr(.1,.22),open=j>=pods,z=rr(.85,1.12),px=cx+o.x,py=y+o.y-s,pz=cz+o.z;L(scene,'#6d6a48',[px,y+o.y+.02,pz],[px,py,pz],.008)
   if(!open){B(scene,j%4?'#7d9a4d':'#93a35a',px,py-.095*z,pz,.056*z,.1*z,.056*z,egg);continue}
   const a=rnd()*tau;for(let q=0;q<3;q++)B(scene,'#6b4a30',px+Math.cos(a+q*tau/3)*.075,py-.06,pz+Math.sin(a+q*tau/3)*.075,.022,.085,.022,egg)
   for(let q=0;q<4;q++)B(scene,q%2?'#fbfaf4':'#efece0',px+rr(-.05,.05),py-.1+rr(-.06,.04),pz+rr(-.05,.05),rr(.07,.1),rr(.07,.1),rr(.07,.1),egg)}
 return {ends:ends.length,trunk:.62*f}
}
function flossTrees(){const month=habitatClock().month+1
 for(const [x,z,h,s] of FLOSS_TREES){const t=flossSilk(x,z,h,s,month),y=H(x,z);if(!flossTrees.built)EarthMotion.addPackSolid(trailSolids,x,z,t.trunk,y-.5,y+4.9*h/12.5)}
 flossTrees.built=true}
AREA_HOOKS.push([238,286,flossTrees])
// A ginkgo on the bank of Terrace Lagoon. It turns gold in late autumn, drops its leaves in a yellow ring on the bank and
// the water, stands bare in winter and leafs out in spring. Sources and guesses: habitats/ginkgo.md.
const GINKGO=[137.6,198.4,9.2,37]
// For each month, 1 to 12: leaves (share of a full crown), how gold they are, leaves on the ground.
const GINKGO_YEAR=[0,[.02,1,.6],[0,1,.12],[.1,0,0],[.75,0,0],[1,0,0],[1,0,0],[1,0,0],[1,0,0],[1,.02,0],[1,.12,0],[.97,.7,.12],[.66,1,1]]
function ginkgoTree(cx,cz,tall,seed0,month){
 let k=seed0*7919;const rnd=()=>(k=k*16807%2147483647)/2147483647,rr=(a,b)=>a+rnd()*(b-a),y=H(cx,cz),f=tall/9.2,bark='#83776a',young='#94897a',[leaf,gold,litter]=GINKGO_YEAR[month]
 const mesh=()=>({p:[],n:[],i:[]}),put=(m,c)=>{if(!m.i.length)return;const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(m.p,3));g.setAttribute('normal',new T.Float32BufferAttribute(m.n,3));g.setAttribute('uv',new T.Float32BufferAttribute(new Array(m.p.length/3*2).fill(0),2));g.setIndex(m.i);add(scene,g,c,cx,y,cz,1,1,1)}
 // A straight, lightly furrowed trunk to the top, and limbs that climb steeply in loose tiers.
 const at=h=>[.1*Math.sin(h*.7)*f,h*f,.08*Math.sin(h*.9+1)*f],R1=h=>(.17*(1-h/9.6)+.012)*f,world=p=>[cx+p[0],y+p[1],cz+p[2]],ends=[]
 for(let h=-.3;h<8.8;h+=.65)L(scene,bark,world(at(h)),world(at(h+.68)),R1(h)*1.05)
 for(let j=0;j<5;j++){const a=j*tau/5+.3;L(scene,bark,world([.13*f*Math.cos(a),.42*f,.13*f*Math.sin(a)]),world([.27*f*Math.cos(a),-.08,.27*f*Math.sin(a)]),.06*f)}
 const limb=(o,az,el,l,w,d)=>{const n=d?3:5;let p=o;for(let j=0;j<n;j++){const e=el+.07*j+rr(-.06,.06),a=az+rr(-.14,.14),q=[p[0]+Math.cos(a)*Math.cos(e)*l/n,p[1]+Math.sin(e)*l/n,p[2]+Math.sin(a)*Math.cos(e)*l/n];L(scene,d?young:bark,world(p),world(q),w*(1-.7*j/n));if(d||j)ends.push([p,q]);if(!d&&j)limb(q,az+(j%2?1:-1)*rr(.5,1),el+rr(-.15,.25),l*rr(.3,.46)*(1-.08*j),w*.45,1);p=q}}
 for(let j=0;j<17;j++){const t=j/16,h=2.5+5.7*t;limb(at(h),j*2.4+rr(-.25,.25),rr(.4,.62)+.35*t,(3.05-1.95*t+.35*Math.sin(j*2.1))*f*(j<2?.85:1),R1(h)*.52,0)}
 ends.push([at(7.9),at(8.8)],[at(7.2),at(8)])
 // A fan-shaped leaf on a stalk, notched in the middle, drawn large enough to read from the path.
 const fan=(m,o,n,r,spin)=>{const s=[n[2],0,-n[0]];let l=Math.hypot(...s);if(l<.05){s[0]=1;s[2]=0;l=1}const u=s.map(v=>v/l),v=[n[1]*u[2]-n[2]*u[1],n[2]*u[0]-n[0]*u[2],n[0]*u[1]-n[1]*u[0]],c=Math.cos(spin),q=Math.sin(spin),b=m.p.length/3,P=(a,d,up=0)=>{const A=Math.cos(a)*d,B=Math.sin(a)*d,X=A*c-B*q,Y=A*q+B*c;m.p.push(o[0]+u[0]*X+v[0]*Y+n[0]*up,o[1]+u[1]*X+v[1]*Y+n[1]*up,o[2]+u[2]*X+v[2]*Y+n[2]*up)}
   P(0,0);P(-1,r*.86,r*.12);P(-.45,r);P(0,r*.74,r*.06);P(.45,r);P(1,r*.86,r*.12);for(let j=0;j<6;j++)m.n.push(...n);for(let j=1;j<5;j++)m.i.push(b,b+j,b+j+1)}
 const greens=[mesh(),mesh(),mesh()],golds=[mesh(),mesh(),mesh()],unit=a=>{const l=Math.hypot(...a)||1;return a.map(v=>v/l)},full=8200
 for(let j=0;j<full;j++){const [a,b]=ends[Math.floor(rnd()*ends.length)],t=rnd(),o=[0,1,2].map(i=>a[i]+(b[i]-a[i])*t+rr(-.17,.17)),out=unit([o[0]*.5+rr(-.8,.8),.55+rr(-.4,.8),o[2]*.5+rr(-.8,.8)]),r=rr(.1,.155)*(leaf<.3&&month<5?.5:1),spin=rnd()*tau,on=rnd()<leaf,turned=rnd()<gold
   if(on)fan((turned?golds:greens)[j%3],o,out,r,spin)}
 greens.forEach((m,j)=>put(m,(month===3||month===4?['#94b84c','#86ad45','#a3c25a']:gold>.4?['#a9b340','#98a83c','#b6b944']:['#5f8f3a','#6d9c43','#527f34'])[j]));golds.forEach((m,j)=>put(m,['#fbcb2e','#ffd94a','#efb922'][j]))
 // Fallen leaves: thickest under the crown. Paths are swept; on the pond they float.
 const down=[mesh(),mesh(),mesh()],pond=data.water[0][0],pool=87.53
 for(let j=0;j<1500*litter;j++){const a=rnd()*tau,d=.25+4.6*f*Math.pow(rnd(),.75),x=d*Math.cos(a),z=d*Math.sin(a),X=cx+x,Z=cz+z,wet=inside(X,Z,pond)&&H(X,Z)<pool,q=[rr(-.25,.25),1,rr(-.25,.25)],spin=rnd()*tau,r=rr(.075,.115),near=nearest(X,Z)
   if(near&&near.d<(near.s?.width||2.5)/2+.06)continue
   if(!wet&&inside(X,Z,pond))continue
   const e=.12;if(!wet){q[0]+=(H(X-e,Z)-H(X+e,Z))/(2*e);q[2]+=(H(X,Z-e)-H(X,Z+e))/(2*e)}else q[0]=q[2]=0
   fan(down[j%3],[x,(wet?pool+.034:H(X,Z)+.03)-y,z],unit(q),r,spin)}
 down.forEach((m,j)=>put(m,['#e6b52a','#efc646','#c99a2c'][j]))
 return {ends,trunk:.2*f,y}
}
// In late autumn a leaf or two lets go at a time and flutters down.
function ginkgoFall(cx,cz,tree){
 const m={p:[],i:[]},r=.1;for(const [a,d] of [[0,0],[-1,.86],[-.45,1],[0,.74],[.45,1],[1,.86]])m.p.push(Math.cos(a)*d*r-r*.5,0,Math.sin(a)*d*r);for(let j=1;j<5;j++)m.i.push(0,j+1,j)
 const N=16,pond=data.water[0][0],one=actor(()=>{const g=group(scene,cx,0,cz,0),geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(m.p,3));geo.setIndex(m.i);geo.computeVertexNormals()
   const q=new T.InstancedMesh(geo,new T.MeshLambertMaterial({color:'#f3c832',side:T.DoubleSide}),N);q.frustumCulled=false;g.add(q);g.userData.leaves=q;g.userData.species='Ginkgo leaves';return g},g=>{
   const q=g.userData.leaves,M=new T.Matrix4(),E=new T.Euler(),Q=new T.Quaternion(),P=new V(),one3=new V(1,1,1),none=new V(0,0,0),rnd=(a,b)=>a+Math.random()*(b-a),leaves=Array.from({length:N},()=>({wait:rnd(0,26),y:0,down:0}));g.userData.fall=leaves
   return (a,t,dt)=>{const gust=.5+.5*Math.sin(t*.21)*Math.sin(t*.083+1);for(const [i,f] of leaves.entries()){
     if(f.wait>0){f.wait-=dt*(.4+1.6*gust);if(f.wait<=0){const [p,b]=tree.ends[Math.floor(Math.random()*tree.ends.length)],h=Math.random();f.x=p[0]+(b[0]-p[0])*h;f.z=p[2]+(b[2]-p[2])*h;f.y=tree.y+p[1]+(b[1]-p[1])*h;f.v=0;f.ph=rnd(0,6);f.sw=rnd(1.6,2.6);f.s=rnd(0,6);f.down=0;const X=cx+f.x,Z=cz+f.z;f.dx=rnd(-.1,.32);f.dz=rnd(-.3,.12)}}
     else if(!f.down){f.v+=(.85-f.v)*Math.min(1,dt*2.5);f.ph+=dt*f.sw*2;f.s+=dt*1.7;f.y-=f.v*dt*(1+.45*Math.sin(f.ph*2));f.x+=(f.dx*(.4+gust)+.55*Math.cos(f.ph)*.6)*dt;f.z+=(f.dz*(.4+gust)+.4*Math.sin(f.ph*.7)*.6)*dt
       const X=cx+f.x,Z=cz+f.z,G=inside(X,Z,pond)?Math.max(87.53+.034,H(X,Z)+.03):H(X,Z)+.04;f.tilt=Math.min(1,Math.max(0,(f.y-G)/.4));if(f.y<=G){f.y=G;f.down=rnd(12,30)}}
     else if((f.down-=dt)<=0){f.down=0;f.wait=rnd(2,24)}
     const show=f.wait<=0,c=f.tilt||0;E.set(.75*Math.sin(f.ph||0)*c,f.s||0,.6*Math.cos((f.ph||0)*.8)*c);M.compose(P.set(f.x||0,f.y||0,f.z||0),Q.setFromEuler(E),show?one3:none);q.setMatrixAt(i,M)}
   q.instanceMatrix.needsUpdate=true}})
 one.far=40;return one
}
function lagoonGinkgo(){const month=habitatClock().month+1,[x,z,h,s]=GINKGO,t=ginkgoTree(x,z,h,s,month)
 if(!lagoonGinkgo.built)EarthMotion.addPackSolid(trailSolids,x,z,t.trunk,t.y-.4,t.y+2.6)
 lagoonGinkgo.built=true;if(month>=11)ginkgoFall(x,z,t);return t}
AREA_HOOKS.push([138,197,lagoonGinkgo])
// Firespike in Fern Canyon (San Diego Zoo "Botanical Tours: Fern Canyon" brochure, July 2021: the tour goes "down Fern
// Canyon Trail, ending on Center Street"; stop 12 is Odontonema tubaeforme, "this evergreen shrub thrives in the
// understory. Upright panicles of bright red, waxy flowers bloom from late summer through winter"; "Firespike grows best
// in partial shade. Its red flowers attract hummingbirds and butterflies"). A few dark, glossy-leaved shrubs about waist to
// chest high stand on the shady banks of the trail's lower stretch, and from August to February each carries upright red
// flower spikes. Estimates: exactly where (stop 12 of 13 puts it near the Center Street end), how many, their size.
// Each flower: the point on its spike, and the way it leans out. Butterflies feed at them (life.js).
const FIRESPIKE_SPOTS=[],FIRESPIKE_FLOWERS=[]
function fernFirespike(){FIRESPIKE_SPOTS.length=FIRESPIKE_FLOWERS.length=0;const mo=new Date().getMonth(),bloom=mo>=7||mo<=1,line=[[55.96,188.73],[59.86,195.11],[68.28,202.37]],hs=(x,z)=>Math.abs(Math.sin(x*12.9898+z*78.233)*43758.5453)%1
 for(let j=1;j<line.length&&FIRESPIKE_SPOTS.length<6;j++){const [ax,az]=line[j-1],[bx,bz]=line[j],len=Math.hypot(bx-ax,bz-az),ux=(bx-ax)/len,uz=(bz-az)/len
   for(let d=1.5;d<len&&FIRESPIKE_SPOTS.length<6;d+=2.6){const h=hs(ax+d,az+d*.7),sd=h<.5?-1:1,o=2+h*.9,x=ax+ux*d-uz*o*sd,z=az+uz*d+ux*o*sd
     const n=nearest(x,z);if(!n||n.d<1.7||data.trees.some(t=>Math.hypot(t[0]-x,t[1]-z)<.9))continue
     const y=H(x,z),w=.7+h*.4;FIRESPIKE_SPOTS.push([x,y,z,bloom])
     const leaves=[]
     for(let k=0;k<4;k++){const a=k*1.7+h*9,r=k?w*.3:0,q=[x+Math.cos(a)*r,y+.3+k*.06,z+Math.sin(a)*r,w*(k?.65:.9),.55+h*.25,w*(k?.6:.85)];leaves.push(q);B(scene,k%2?'#2c5528':'#386830',...q,round)}
     // The flower spikes stand clear of the leaves.
     const top=(u,v)=>Math.max(...leaves.map(q=>q[1]+q[4]*Math.sqrt(Math.max(0,1-((u-q[0])/q[3])**2-((v-q[2])/q[5])**2))))
     if(!bloom)continue
     for(let k=0;k<5+Math.floor(h*4);k++){const a=k*2.4+h*7,r=w*(.15+.25*((k*.37+h)%1)),sx=x+Math.cos(a)*r,sz=z+Math.sin(a)*r,sy=top(sx,sz)-.05,tp=sy+.3+((k*.53+h)%1)*.2
       // A thin stem ringed with small tubes, longest at the bottom.
       L(scene,'#8f2a2c',[sx,sy,sz],[sx,tp,sz],.007);L(scene,'#d42a2e',[sx,tp-.01,sz],[sx,tp+.05,sz],.009,cone)
       const rows=Math.floor((tp-sy-.09)/.034)
       for(let q=0;q<rows;q++)for(let e=0;e<4;e++){const fy=sy+.08+q*.034,fa=a+q*.8+e*tau/4,g=1.15-.35*q/rows
         L(scene,(q+e)%3?'#d42a2e':'#e5463c',[sx,fy,sz],[sx+Math.cos(fa)*.04*g,fy+.028*g,sz+Math.sin(fa)*.04*g],.0065)
         if(q>=rows-2)FIRESPIKE_FLOWERS.push([sx,fy,sz,fa,g])}}}}}
AREA_HOOKS.push([62,196,fernFirespike])

// Africa Rocks' vervet monkeys, in the dell between the two footbridges below the Acacia Woodland aviary (OpenStreetMap node
// 5633335036). A netted yard with climbing poles whose seats are level with the bridges. Sources and guesses: habitats/vervet.md.
const VERVET_YARD=[[-41.5,-20.6],[-42.7,-18.2],[-44.5,-16],[-45.2,-14.2],[-44.8,-8.6],[-41.6,-10.4],[-40.7,-11.2],[-41.3,-13.2],[-41.1,-20.6],[-41.5,-20.6]]
// Each pole: x, z and the height of its seat.
const VERVET_POLES=[[-44.2,-11.6,72],[-44.3,-14.1,72.3],[-43.1,-16.7,72.1]]
// A netted yard on thin dark posts, with a flat net roof at the given height.
function netYard(p,top){
 const first=!northDetails.has(p),post='#2b302c',net=[]
 for(let j=1;j<p.length;j++){const [x,z]=p[j-1],[u,v]=p[j],a=H(x,z)-.3,b=H(u,v)-.3
   L(scene,post,[x,a,z],[x,top,z],.055);L(scene,post,[x,top,z],[u,top,v],.045)
   net.push(x,a,z,u,b,v,u,top,v,x,a,z,u,top,v,x,top,z)
   if(first)EarthMotion.wall(trailSolids,x,z,u,v,Math.min(a,b),top)}
 const sh=new T.Shape();sh.moveTo(p[0][0],-p[0][1]);for(const [x,z] of p.slice(1))sh.lineTo(x,-z)
 const rg=new T.ShapeGeometry(sh);rg.rotateX(-Math.PI/2);const rp=rg.attributes.position
 for(const i of rg.index.array)net.push(rp.getX(i),top,rp.getZ(i))
 northNet(p,net,true)
}
function vervetYard(){
 netYard(VERVET_YARD,77)
 const p=VERVET_YARD
 const wood='#8a7053',dark='#6b543d',rope='#b79f74',plats=VERVET_POLES.map(([x,z,y])=>{const g=H(x,z)
   yardObstacle(x,z,.1)
   L(scene,wood,[x,g-.3,z],[x,y-.01,z],.075)
   L(scene,dark,[x+.03,y-.62,z],[x+.75,y-.06,z+.2],.03)
   add(scene,new T.CylinderGeometry(.3,.28,.06,14),dark,x+.8,y-.03,z+.2,1,1,1)
   L(scene,wood,[x,y-.05,z],[x+.8,y-.05,z+.2],.04)
   return [x+.8,y,z+.2,x+.01,z]})
 // Slack ropes from pole to pole.
 for(let i=1;i<VERVET_POLES.length;i++){const [x,z,y]=VERVET_POLES[i-1],[u,v,w]=VERVET_POLES[i];let was=null
   for(let k=0;k<=8;k++){const f=k/8,q=[x+(u-x)*f,y-.14+(w-y)*f-.3*4*f*(1-f),z+(v-z)*f];if(was)L(scene,rope,was,q,.018);was=q}}
 // A male, a female and three sons, sized by age.
 const sizes=[.78,.7,.75,.66,.58];let n=0
 macaqueTroop(plats,(x,z)=>insideBy(x,z,p,.7)&&trunkGap(x,z)>.4,{n:5,poly:p,perch:true,build:(x,z,a)=>vervetActor(x,z,a,sizes[n++%5]),
   spot:()=>{for(let i=0;i<60;i++){const x=-45.2+Math.random()*4.5,z=-20.6+Math.random()*12;if(insideBy(x,z,p,.6)&&trunkGap(x,z)>.35)return [x,z]}return null}})
}
AREA_HOOKS.push([-43,-15,vervetYard])

// The kopje's bateleur eagles, at OpenStreetMap node 5633252491 (87,-149): "separate accommodations from the furry residents".
// A netted aviary with three perches, each with room for two. Sources and guesses: habitats/bateleur.md.
const BATELEUR_YARD=[[83.6,-150],[87.4,-152.6],[93.4,-152.6],[95.2,-149.8],[95.2,-147],[92.2,-145.6],[86,-145.4],[83.6,-147.4],[83.6,-150]]
const nearYard=(x,z,p,m)=>inside(x,z,p)||[0,1,2,3,4,5,6,7].some(k=>inside(x+Math.cos(k*Math.PI/4)*m,z+Math.sin(k*Math.PI/4)*m,p))
// Each perch: x, z, height, and the direction its bough runs.
const BATELEUR_PERCHES=[[91.5,-147.6,86.15,.83],[86.3,-148.6,85.75,1.05],[92.7,-150.2,85.3,.4]]
function bateleurAviary(){
 netYard(BATELEUR_YARD,91)
 const wood='#8d8172',dark='#75695b',rock=['#b8ab98','#a89b88']
 const perches=BATELEUR_PERCHES.map(([x,z,y,a],n)=>{const g=H(x,z),dx=Math.sin(a+Math.PI/2),dz=Math.cos(a+Math.PI/2)
   if(n<2){ // A dead tree with one long level bough.
     const bx=x+dx*1.12,bz=z+dz*1.12;yardObstacle(bx,bz,.16)
     L(scene,wood,[bx+dx*.12,g-.3,bz+dz*.12],[bx,y-.02,bz],.1);L(scene,wood,[x-dx*1.25,y-.055,z-dz*1.25],[bx+dx*.1,y-.055,bz+dz*.1],.055)
     L(scene,dark,[bx+dx*.05,y-.06,bz+dz*.05],[bx+dx*.6,y+.42,bz+dz*.6],.04);L(scene,dark,[x-dx*1.2,y-.06,z-dz*1.2],[x-dx*1.75,y+.16,z-dz*1.75],.028)
   }else{ // Weathered granite with a flat top.
     const h=y-g,geo=new T.SphereGeometry(1,30,22),q=geo.attributes.position
     for(let i=0;i<q.count;i++){const X=q.getX(i),Y=q.getY(i),Z=q.getZ(i),w=1+.06*Math.sin(X*4+Y*3)*Math.cos(Z*5-Y*2)+.03*Math.sin(X*9-Z*7);q.setXYZ(i,X*w,Math.min(.55,Y*w),Z*w)}
     geo.computeVertexNormals();add(scene,geo,rock[0],x,g,z,1.55,h/.55,1.2).rotation.y=a
     B(scene,rock[1],x-dx*1.3+dz*.3,g+.1,z-dz*1.3-dx*.3,.7,.5,.6,round);B(scene,rock[1],x+dx*1.2+dz*.5,g+.05,z+dz*1.2-dx*.5,.5,.36,.45,round)
   }
   return [-1,1].map(s=>[x+s*dx*.68,y,z+s*dz*.68])})
 bateleurPair(perches,[96,-143.6],(x,z)=>insideBy(x,z,BATELEUR_YARD,.85))
}
AREA_HOOKS.push([89,-149,bateleurAviary])

// Absolutely Apes on Orangutan Trail (aerial photo: a grassy slope with three clusters of leaning poles and a walled ditch
// behind). The poles are the green, pale-ringed ones in the zoo's 2025 photos. Guesses are listed in habitats/orangutan.md.
const ORANG_YARD=[[22.5,241.9],[26.2,241.4],[34.9,241.2],[45.3,243.3],[48.5,243.6],[50,232],[47,222],[43.5,215.5],[37,212.5],[30,211.3],[23.5,212],[16.5,215.5],[11,220.5],[8.8,226],[9.5,231.5],[14,236.5],[22.5,241.9]]
const ORANG_POLES=[[16,226],[33.5,219],[40,222]]
function orangYard(){
 const p=ORANG_YARD,first=!orangYard.built,green=['#46803a','#3b7031','#527f45'],ring='#c9cda8',rope='#a7a69b',rock=['#a79d8c','#b8ae9c','#978d7d'];orangYard.built=true
 let k=77;const rnd=()=>(k=k*16807%2147483647)/2147483647,rr=(a,b)=>a+rnd()*(b-a)
 // Glass on a low sill along the trail.
 const front=p.slice(0,5);glassRun(orangYard,front,.24,2.75)
 for(let j=1;j<front.length;j++){const [x,z]=front[j-1],[u,v]=front[j],a=H(x,z),b=H(u,v),n=Math.ceil(Math.hypot(u-x,v-z)/3.7);L(scene,'#8b8474',[x,a+.1,z],[u,b+.1,v],.15,box)
   for(let i=0;i<=n;i++){const q=i/n,X=x+(u-x)*q,Z=z+(v-z)*q,y=H(X,Z);L(scene,'#5f6d63',[X,y-.1,Z],[X,y+2.8,Z],.04)}}
 for(let j=1;j<p.length;j++){const [x,z]=p[j-1],[u,v]=p[j];if(first)EarthMotion.wall(trailSolids,x,z,u,v,Math.min(H(x,z),H(u,v))-.5,Math.max(H(x,z),H(u,v))+2.8)
   if(j<5)continue
   const n=Math.ceil(Math.hypot(u-x,v-z)/1.7);for(let i=0;i<n;i++){const q=(i+.5)/n,X=x+(u-x)*q,Z=z+(v-z)*q;B(scene,rock[(i+j)%3],X,H(X,Z)+.45,Z,rr(1.05,1.4),rr(.9,1.35),rr(.8,1.1),round)}}
 const pole=(a,b,r)=>{L(scene,green[Math.floor(rnd()*3)],a,b,r);const n=Math.floor(Math.hypot(b[0]-a[0],b[1]-a[1],b[2]-a[2])/.95);for(let i=1;i<=n;i++){const f=(i-.45)/n,q=(j,e)=>a[j]+(b[j]-a[j])*(f+e);L(scene,ring,[q(0,0),q(1,0),q(2,0)],[q(0,.005),q(1,.005),q(2,.005)],r+.006)}}
 const line=(a,b,sag,r=.022)=>{let c=a;for(let i=1;i<=8;i++){const f=i/8,d=[a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f-sag*4*f*(1-f),a[2]+(b[2]-a[2])*f];L(scene,rope,c,d,r);c=d}}
 // The three clusters: poles lean across one another like dropped pick-up sticks.
 const tops=[];ORANG_POLES.forEach(([x,z],c)=>{for(let i=0;i<7;i++){const a=i*.9+c+rr(-.2,.2),r=rr(1.5,2.4),l=rr(1.2,2.4),h=rr(4.8,7),X=x+S(a)*r,Z=z+C(a)*r,U=x-S(a+.35)*l,W=z-C(a+.35)*l;pole([X,H(X,Z)-.3,Z],[U,H(x,z)+h,W],.075);if(i%2===0)tops.push([U,H(x,z)+h-.4,W]);if(first)EarthMotion.addPackSolid(trailSolids,X,Z,.1,H(X,Z)-.4,H(X,Z)+1.5)}})
 for(const [a,b,sag] of [[0,5,1.2],[3,4,1.6],[4,8,.7],[5,10,.8],[7,9,.6],[1,2,.4],[6,11,.9]])line(tops[a],tops[b],sag)
 // The gray posts that carry the canvas hammock (life.js hangs it), with a rope to each corner.
 {const K=ORANG_HAMMOCK;for(const e of [-1,1])for(const v of [-1,1]){const [x,y,z]=hammockAt(e,v,0,0),X=K.x+e*(v<0?1.62:1.78),Z=K.z+v*(v<0?1.05:.86),h=v<0?2.5:1.75,at=[X+e*.05,H(X,Z)+h-.25,Z];L(scene,v<0?'#a7a196':'#958e80',[X-e*.06,H(X,Z)-.3,Z],[X+e*.07,H(X,Z)+h,Z],.085);L(scene,'#8b8678',[X+e*.03,H(X,Z)+h*.6,Z],[X+e*.28,H(X,Z)+h*.6+.5,Z+v*.12],.04);L(scene,'#5e6258',[x,y,z],at,.012);B(scene,rope,...at,.1,.04,.1)}}
 // Indah's frame near the glass, with the rope that climbs away to a third pole.
 {const {x,z}=ORANG_ROPE,g=H(x,z),e=6.2;for(const s of [-1,1])pole([x+s*orangPole(-.3),g-.3,z-.02],[x+s*orangPole(e),g+e,z-.02-s*.09],.055)
   const X=x+4.3;pole([X+.5,H(X+.5,z)-.3,z],[X-.25,g+5.6,z],.06);let c=null;for(let i=0;i<=26;i++){const q=x-1.24+i*(4.24+1.24)/26,d=[q,orangRope(q),z];if(c)L(scene,rope,c,d,.019);c=d}
   for(const q of [x-1.2,x+1.2,x+4.2])B(scene,rope,q,orangRope(q),z,.085,.035,.085)
   line([x+.05,g+5,z],[31.6,H(33,220)+4.6,221],1)}
 // The siamangs' frame: two upright poles with a low beam and a rope above it.
 {const F=SIAMANG_FRAME,y=siamangBase();for(const x of [F.x0,F.x1]){pole([x,H(x,F.z)-.3,F.z],[x,y+3.9,F.z],.07);if(first)EarthMotion.addPackSolid(trailSolids,x,F.z,.1,y-.5,y+2)}
   pole([F.x0-.35,y+F.beam,F.z],[F.x1+.35,y+F.beam,F.z],.055);let c=null;for(let i=0;i<=16;i++){const x=F.x0+(F.x1-F.x0)*i/16,d=[x,siamangRope(x),F.z];if(c)L(scene,rope,c,d,.019);c=d}
   for(const x of [F.x0,F.x1])B(scene,rope,x,siamangRope(x),F.z,.095,.045,.095);line([F.x0,y+3.6,F.z],tops[8],.9)}
 // The made-up termite mounds, with dark holes on Karen's side and Labu's.
 // A closed, lumpy skin: round, or drawn up into a spire.
 const lump=(x,y,z,w,h,d,color,spire,n=0)=>{const pos=[],uv=[],idx=[],N=22,M=14;for(let i=0;i<=M;i++)for(let j=0;j<=N;j++){const f=i/M,a=j/N*tau,r=(spire?(1-f)**.62*.62+.38*Math.sqrt(1-f**6):Math.min(1.06,Math.cos(f*pi/2)**.42))*(1+.075*S(a*3+n+f*5)+.055*S(a*7+n*2-f*9)+(f<1?.04*S(a*13+f*31+n):0));pos.push(x+S(a)*r*w+(spire?.05*f*f:0),y+h*(spire?f:S(f*pi/2)*(1+.09*S(a*2+n))),z+C(a)*r*d);uv.push(j/N,f)}
   for(let i=0;i<M;i++)for(let j=0;j<N;j++){const q=i*(N+1)+j;idx.push(q,q+1,q+N+1,q+1,q+N+2,q+N+1)}
   const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();add(scene,g,color,0,0,0,1,1,1)}
 for(const [x,z] of ORANG_MOUNDS){const y=H(x,z);lump(x,y-.06,z,.42,.93,.4,'#8b7d68',true,x)
   for(let i=0;i<30;i++){const a=i*2.4,f=(i*.37)%.85,r=(.42*((1-f)**.62*.62+.38))*.98;B(scene,['#7b6d59','#9c8f78'][i%2],x+S(a)*r+.05*f*f,y-.06+.93*f,z+C(a)*r*.95,.035,.03,.035)}
   for(const [e,h,q] of [[1,.52,.03],[1,.41,-.05],[1,.62,.06],[-1,.47,.03],[-1,.6,-.04]]){const f=(h+.06)/.93,r=orangMound(h),a=(e>0?.82:-.92),l=Math.hypot(a,.12),nx=a/l,nz=.12/l,d=Math.sqrt(r*r-q*q)-.012;B(scene,'#17120e',x+.05*f*f+nx*d-nz*q,y+h,z+nz*d+nx*q,.026,.034,.03,round)}
   B(scene,'#8a7657',x,y-.03,z+.1,1.15,.06,.8,round)
   if(first)EarthMotion.addPackSolid(trailSolids,x,z,.45,y-.3,y+.9)}
 for(const [x,z,w,h,d] of [[19.8,229.3,1.5,.8,1],[34,227.6,1.9,.7,1],[36,228.4,1.1,.5,.8],[42,228.2,1.4,.9,1.1],[13,229.5,1.2,.7,.9]])lump(x,H(x,z)-.25,z,w,h+.1,d,'#a59c8c',false,x)
 if(cpu)return
 // Long grass at the foot of the glass, the mounds and the poles.
 const pos=[],nor=[],idx=[];for(let i=0;i<9;i++){const a=i*2.4,h=.1+.09*((i*.41)%1),dx=S(a),dz=C(a),b=pos.length/3;for(const [q,w] of [[0,.007],[.55,.005]])for(const e of [-1,1]){pos.push(dx*(.03+.07*q*q)+dz*e*w,h*q,dz*(.03+.07*q*q)-dx*e*w);nor.push(0,1,0)}pos.push(dx*.12,h,dz*.12);nor.push(0,1,0);idx.push(b,b+1,b+2,b+1,b+3,b+2,b+2,b+3,b+4)}
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setAttribute('normal',new T.Float32BufferAttribute(nor,3));geo.setIndex(idx)
 const spots=[];for(let i=0;i<9000&&spots.length<2600;i++){const x=rr(12,49),z=rr(222,243.4);if(!inside(x,z,p)||z<230&&rnd()<.6||ORANG_MOUNDS.some(q=>Math.hypot(q[0]-x,(q[1]+.1-z)*1.35)<1.1))continue;spots.push([x,z])}
 const m=new T.InstancedMesh(geo,new T.MeshLambertMaterial({color:'#fff',side:T.DoubleSide}),spots.length),O=new T.Object3D(),col=new T.Color()
 spots.forEach(([x,z],i)=>{O.position.set(x,H(x,z)-.01,z);O.rotation.y=rnd()*tau;O.scale.setScalar(rr(.7,1.3));O.updateMatrix();m.setMatrixAt(i,O.matrix);m.setColorAt(i,col.set(['#7fa043','#8fae52','#6f9138','#a0b765'][i%4]))})
 m.receiveShadow=true;m.frustumCulled=false;m.userData.yardPlants=true;scene.add(m);tileProp(m)
}
// The elephant ears by the hippo pool: a thick bank of big heart-shaped leaves spilling over the stone edge beside the wire
// deck, and three giants on the deck's other side. The photo and the guesses are in habitats/hippo.md.
const EAR_BANK=[[-95.4,401],[-90.2,405.8],[-87.1,407.7],[-84.4,408.1]]
const EAR_GIANTS=[[-84.3,417.7,1.75],[-85.7,418.5,1.6],[-83.2,418.9,1.9]]
function earLeaf(){
 // Rows from the back lobes to the tip: how far along, the inner edge (the notch) and the outer edge.
 const rows=[[-.3,.1,.17],[-.21,.05,.3],[-.06,0,.365],[.11,0,.35],[.28,0,.27],[.45,0,.14],[.62,0,.004]],pos=[],col=[],idx=[],rib=[1.5,1.42,1.3],mid=[.93,.95,.9],rim=[1.05,1.05,1]
 for(const e of [-1,1]){const b=pos.length/3
   rows.forEach(([z,a,o],i)=>{[[a,rib],[a+(o-a)*.2,mid],[a+(o-a)*.62,i%2?rim:mid],[o,rim]].forEach(([x,c])=>{pos.push(e*x,.2*x-.34*Math.max(0,z)**2-.9*x*x+.02*S(i*2.2)*(x/.36),z);col.push(...c)})})
   for(let i=0;i<rows.length-1;i++)for(let j=0;j<3;j++){const q=b+i*4+j;if(e>0)idx.push(q,q+4,q+1,q+1,q+4,q+5);else idx.push(q,q+1,q+4,q+1,q+5,q+4)}}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('color',new T.Float32BufferAttribute(col,3));g.setIndex(idx);g.computeVertexNormals();return g
}
// Where each plant stands: [x, z, size, the way it leans]. In rows back from the water, thickest at the edge.
function earPlants(){
 let k=4177;const rnd=()=>((k=k*16807%2147483647)/2147483647),out=[],pool=data.water[2][0]
 for(let i=1;i<EAR_BANK.length;i++){const [x,z]=EAR_BANK[i-1],[u,v]=EAR_BANK[i],l=Math.hypot(u-x,v-z),nx=(v-z)/l,nz=-(u-x)/l
   for(let row=0;row<4;row++)for(let s=.2+.3*(row%2);s<l;s+=.62){const d=.42+row*.62+(rnd()-.5)*.3,f=s+(rnd()-.5)*.3,X=x+(u-x)*f/l+nx*d,Z=z+(v-z)*f/l+nz*d
     if(inside(X,Z,pool)||!ZooPaths.clear(X,Z,1.15,data)||out.some(q=>Math.hypot(q[0]-X,q[1]-Z)<.36))continue
     out.push([X,Z,.82+.3*rnd()+.07*row,Math.atan2(-nx,-nz)])}}
 for(const [x,z,s] of EAR_GIANTS)out.push([x,z,s,-.7])
 return out
}
function elephantEars(){
 // The low stone edge that holds the bank.
 let c=null;for(let i=1;i<EAR_BANK.length;i++){const [x,z]=EAR_BANK[i-1],[u,v]=EAR_BANK[i],l=Math.hypot(u-x,v-z),n=Math.round(l/.7),y=data.water[2][1]+.07
   for(let j=0;j<n;j++){const f=(j+.5)/n,X=x+(u-x)*f,Z=z+(v-z)*f,q=B(scene,['#b3a78f','#a89b83','#bdb29c'][(i+j*2)%3],X,y-.07+.015*S(j*4+i),Z,.2,.17,l/n*.56,round);q.rotation.y=Math.atan2(u-x,v-z)}}
 if(cpu)return
 let k=91;const rnd=()=>((k=k*16807%2147483647)/2147483647),leaves=[],stems=[],O=new T.Object3D(),col=new T.Color(),a=new V(),b=new V(),up=new V(0,1,0)
 for(const [x,z,s,lean] of earPlants()){const y=H(x,z),n=s>1.5?9:6
   for(let i=0;i<n;i++){const way=lean+(i-(n-1)/2)*(s>1.5?.72:.62)+(rnd()-.5)*.5,h=s*(.62+.62*((i*.618+rnd()*.3)%1)),r=s*(.2+.28*rnd())
     a.set(x+S(way)*.04,y-.06,z+C(way)*.04);b.set(x+S(way)*r,y+h,z+C(way)*r)
     const pale=rnd()<.035,yaw=way+(rnd()-.5)*.5,size=s*(.78+.3*rnd()),pitch=pale?1.5+.3*rnd():.36+.5*rnd()
     // Every leaf hangs clear of the water, also where the ground beside the pool is lower.
     const dip=data.water[2][1]+.1-(b.y-size*(.62*S(pitch)+.16*C(pitch)));if(dip>0)b.y+=dip
     stems.push([a.clone(),b.clone(),.012+.007*s])
     leaves.push([b.clone(),yaw,pitch,(rnd()-.5)*.5,size,pale?'#b3c49c':['#4c8437','#5a9440','#3f7633','#6aa24a','#528b3e'][Math.floor(rnd()*5)]])}}
 const time={value:0},sway=q=>{q.uniforms.earTime=time;q.vertexShader='uniform float earTime;\n'+q.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
  float ep=instanceMatrix[3].x*1.7+instanceMatrix[3].z*2.3;transformed.y+=(.035*sin(earTime*1.1+ep)+.018*sin(earTime*2.7+ep*2.))*position.z;transformed.x+=.02*sin(earTime*.9+ep*1.3)*position.z;`)}
 const leaf=new T.MeshLambertMaterial({color:'#fff',vertexColors:true,side:T.DoubleSide});leaf.onBeforeCompile=sway
 const m=new T.InstancedMesh(earLeaf(),leaf,leaves.length),st=new T.InstancedMesh(new T.CylinderGeometry(.75,1.15,1,5,1,true),new T.MeshLambertMaterial({color:'#7fa35a'}),stems.length)
 O.rotation.order='YXZ';leaves.forEach(([p,yaw,pitch,roll,s,c],i)=>{O.position.copy(p);O.rotation.set(pitch,yaw,roll);O.scale.setScalar(s);O.updateMatrix();m.setMatrixAt(i,O.matrix);m.setColorAt(i,col.set(c))})
 stems.forEach(([p,q,r],i)=>{const d=q.clone().sub(p),l=d.length();O.position.copy(p).addScaledVector(d,.5);O.quaternion.setFromUnitVectors(up,d.normalize());O.scale.set(r,l,r);O.updateMatrix();st.setMatrixAt(i,O.matrix)})
 // A light breeze.
 m.onBeforeRender=()=>{time.value=performance.now()/1000%6283}
 for(const q of [m,st]){q.castShadow=q.receiveShadow=true;q.frustumCulled=false;q.userData.yardPlants=true;scene.add(q);tileProp(q)}
}
AREA_HOOKS.push([-90,404,elephantEars])
