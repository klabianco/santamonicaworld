// Plaza level, McKinney Family Spineless Marvels. The entry frame is
// registered to map block 82. Gallery dimensions and display placement
// are estimates based on the Zoo's tour (tOR4Tbl1NCY) and Basecamp notes.
// Upper public passages to the Rainforest bridge. The lower exhibits are
// separate. Door evidence and estimates in docs/zoo/basecamp-bridge.md.
const Spineless=(()=>{
 const a=Math.atan2(1.75,16.07)+Math.PI/2,c=Math.cos(a),s=Math.sin(a)
 const x=188.28-c*3.3,z=433.68+s*3.3,y=87.35
 const room={name:'Spineless Marvels',y}
 const poolLevel=84.12 // The lower Cool Critters entrance is below the waterline.
 const {lift,bridgeLevels}=ZooBasecamp
 const halls=new Map(),shells=new Map()
 const inset=(a,b,d)=>a.map((v,k)=>v+d*(b[k]-v)/Math.hypot(b[0]-a[0],b[1]-a[1]))
 // Leave a side opening near the back of the gallery, off the display wall.
 const gap=[9.92,13.22],leftWall=[[0,gap[0]],[gap[1],16]]
 function passage(X,Z,h){
   if(X<160||X>209||Z<445||Z>482)return
   for(const hall of halls.values()){
     if(h!=null&&Math.abs(h-hall.room.y)>1)continue
     if(ZooPaths.contains(hall,X,Z))return hall
   }
 }
 function floor(X,Z,h){
   return ZooBasecamp.floor(X,Z,h)??passage(X,Z,h)?.at(X,Z)
 }
 const point=(u,t)=>[x+c*u+s*t,z-s*u+c*t]
 const across=(X,Z)=>(X-x)*c-(Z-z)*s
 const out=(X,Z)=>(X-x)*s+(Z-z)*c
 function at(X,Z,pad=0){
   const u=across(X,Z),t=out(X,Z)
   if(u>=-8.47-pad&&u<=2.13+pad&&t>=-16-pad&&t<=pad)return room
   const hall=passage(X,Z,roadHeight)||passage(X,Z)
   return hall&&{name:hall.room.name,y:hall.at(X,Z)}
 }
 // The same edges drive the visible walls and their contact strips.
 // Keep the lower and upper rooms separate where their plans overlap.
 function connectShell(id,outline,doors){
   const h=data.blocks[id][1],outside=[]
   for(let i=0;i<outline.length-1;i++){
     if(id===82&&i===7)continue // existing Spineless entrance
     const a=outline[i],b=outline[i+1]
     const A=doors.has(i)?inset(a,b,1.12):a,B=doors.has(i+1)?inset(b,a,1.12):b
     // The elevator opens beside the upper doorway. Split the exterior
     // here and let the shaft surround span both levels.
     const spans=id===82&&i===10?[[A,ZooBasecamp.landing(1.15,0)],[ZooBasecamp.landing(-1.15,0),B]]:[[A,B]]
     for(const [a,b] of spans){
       outside.push([a,b,i])
       EarthMotion.wall(trailSolids,...a,...b,poolLevel-8,h,.06)
     }
   }
   for(const [index,[angle,level]] of doors){
     for(const [lo,hi] of [[poolLevel-8,level-.05],[level+2.7,h]])
       EarthMotion.addPackOBB(trailSolids,...outline[index],-angle,-1.15,1.15,-.1,.1,lo,hi)
   }
   shells.set(id,{outline,doors,outside})
 }
 function connectPassage(id,space,poly,open){
   const court=ZooPaths.polygon(poly,'concrete'),insideWalls=[]
   for(let i=0;i<poly.length;i++){
     if(open.includes(i))continue
     const a=poly[i],b=poly[(i+1)%poly.length]
     insideWalls.push([a,b])
     EarthMotion.wall(trailSolids,...a,...b,space.y-.15,space.y+3.38,.075)
   }
   // The two upper floors grade into their measured outdoor landings.
   // Use the same triangles for the walker and the visible room surface.
   const clamp=t=>Math.max(0,Math.min(1,t))
   const offset=(x,z)=>id===82?(bridgeLevels[0]-y)*clamp((176-x+.8*(z-448))/16.6):
     id===84?(bridgeLevels[1]-space.y)*clamp((202-x)/10):0
   const shape=new T.Shape(poly.map(([x,z])=>new T.Vector2(x,-z)))
   const ceiling=new T.ShapeGeometry(shape).rotateX(-pi/2),surface=ceiling.clone()
   const v=surface.attributes.position,idx=surface.index.array
   for(let i=0;i<v.count;i++)v.setY(i,offset(v.getX(i),v.getZ(i)))
   surface.computeVertexNormals()
   const triangles=[]
   for(let i=0;i<idx.length;i+=3){
     const [a,b,c]=[idx[i],idx[i+1],idx[i+2]]
     const x=v.getX(a),z=v.getZ(a),h=v.getY(a)
     const u=v.getX(b)-x,t=v.getZ(b)-z,r=v.getX(c)-x,s=v.getZ(c)-z,det=u*s-r*t
     if(Math.abs(det)<1e-8)continue
     triangles.push((X,Z)=>{
       const k=((X-x)*s-(Z-z)*r)/det,l=((Z-z)*u-(X-x)*t)/det
       if(k>=-.0001&&l>=-.0001&&k+l<=1.0001)return h+k*(v.getY(b)-h)+l*(v.getY(c)-h)
     })
   }
   const at=(x,z)=>{
     for(const sample of triangles){
       const d=sample(x,z)
       if(d!=null)return space.y+d
     }
     return space.y+offset(x,z)
   }
   halls.set(id,{...court,room:space,insideWalls,surface,ceiling,at})
   data.paving.courts.push(court)
 }
 function connect(){
   // Join the globe court to the gallery independently of trail snapping.
   for(const p of [[[-8.47,-16],[2.13,-16],[2.13,.3],[-8.47,.3]],
     [[-2,0],[2.6,0],[5,5],[0,6],[-2,3]]]){
     data.paving.courts.push(ZooPaths.polygon(p.map(v=>point(...v)),'concrete'))
   }
   // The pre-Basecamp terrain falls several metres across the room.
   for(let X=168;X<=194;X++)for(let Z=432;Z<=451;Z++){
     const u=across(X,Z),t=out(X,Z)
     const gap=Math.max(-8.47-u,u-2.13,-16-t,t)
     if(gap>3)continue
     const k=(Z+300)*1001+X+480,f=Math.min(1,(3-gap)/2)
     heights[k]=Math.round(heights[k]*(1-f)+100*y*f)
   }
   // OSM 1268823824 runs between the upper doors. The lower door
   // shares the outline of the pool, simplified out of the building.
   const [b,h]=data.blocks[82],c=data.blocks[84][0]
   const pool=data.paths[132][3].at(-1),top=H(...data.paths[141][3][0])
   ZooBasecamp.grade()
   connectShell(82,b,new Map([[11,[.084,bridgeLevels[0]]]]))
   connectShell(84,[...c.slice(0,7),pool,...c.slice(7)],
     new Map([[19,[-pi/2,bridgeLevels[1]]],[13,[.018,top]],[7,[pi/2+.015,poolLevel]]]))
   connectPassage(82,room,[point(-8.47,-gap[0]),[179.88,448.66],[178.76,449.59],
     [169.1,450.29],[167.16,451.85],inset(b[11],b[10],1.4),b[11],b[12],
     [162.05,448.35],[163.22,446.97],[172.34,446.24],[173,447.18],point(-8.47,-gap[1])],
     [5,6,12])
   connectPassage(84,{name:'Cool Critters',y:top},
     [inset(c[18],c[19],3.07),[193.35,468.78],[195.3,467.35],[200.62,467.26],
       [204.22,469.16],[206.51,472.58],[206.6,477.4],[207.77,478.81],
       inset(c[12],c[11],2.45),c[12],inset(c[12],c[13],2.42),[202.65,477.78],
       [200.77,475.52],[196.5,475.63],[193.62,474.59],inset(c[18],c[17],2.75),c[18]],
     [8,9,15,16])
   // The aquarium floor is inset below the old terrain. Cut only the
   // covered cells and the threshold. Leave the pool to the deck builder.
   for(let X=190;X<=207;X++)for(let Z=460;Z<=472;Z++){
     if(X<207&&!inside(X,Z,c))continue
     if(X===207&&(Z<464||Z>471))continue
     const i=(Z+300)*1001+X+480
     heights[i]=Math.min(heights[i],Math.round((poolLevel-.08)*100))
   }
   connectPassage(132,{name:'Cool Critters',y:poolLevel},[
     inset(pool,c[6],2.56),pool,inset(pool,c[7],2.7),[203.3,470.3],[200.4,469.36],
     [197.5,469.81],[195.48,471.04],[192.71,470.65],[191.64,467.71],[191.9,464.01],
     [194.23,462.31],[197.69,461.91],[200.55,462.42],[202.64,464.47],[204.56,465.09]],
     [0,1])
   // Keep the layered palms beyond the outer bend of the deck.
   for(const [X,Z,w,h] of [[174.6,455.96,4.2,4.8],[178,455.8,3.1,4.9],[180.2,454.06,3.2,4.4],
     [188.08,458.1,3.9,4.8],[181.7,470.1,3.2,4.9],[185.7,475.85,3.8,5.2]]){
     const base=H(X,Z)
     patches.push([X,base+h,Z,w,w*.93,4],[X,base+1.12,Z,w,2.9,7])
   }
   for(const [u,t,v,k] of [[-12.87,0,-1.1,0],[1.1,0,3.3,0],...leftWall.map(([lo,hi])=>[-8.47,-lo,-8.47,-hi]),
     [2.13,0,2.13,-16],[-8.47,-14.9,2.13,-14.9]]){
     EarthMotion.wall(trailSolids,...point(u,t),...point(v,k),y-9,h)
   }
   EarthMotion.addPackOBB(trailSolids,x,z,-a,-1.1,1.1,-.12,.12,y+2.7,h)
   for(const side of [-1,1])EarthMotion.wall(trailSolids,...point(side*2.815,0),...point(side*2.815,1),y-.1,h,.06)
 }
 // HG Virtual Tour 46:46–51 shows the offset lettering, raised butterfly,
 // pitched fascia and paired silver door frames. The tour turns away here.
 function facadeButterfly(g){
   const emblem=group(g,1.14,4.65,.37)
   emblem.rotation.z=-.49
   for(const side of [-1,1]){
     const wing=group(emblem)
     wing.rotation.y=-side*.28
     for(const [u,v,w,h] of [[.392,.29,.297,.588],[.28,-.179,.264,.296]]){
       const lobe=group(wing,side*u,v,0)
       lobe.rotation.z=-side*.66
       B(lobe,'#321f27',0,0,0,w,h,.042,round)
       B(lobe,'#b14c33',0,0,.018,w*.86,h*.87,.045,round)
       for(const k of [-1,0,1])B(lobe,'#e79c62',k*w*.38,h*.15,.061,w*.103,h*.37,.018)
       for(let k=-2;k<=2;k++)B(lobe,'#ffe1a0',S(.45*k)*w*.88,C(.45*k)*h*.87,.04,.025)
     }
     L(emblem,'#b58452',[0,.18,.09],[side*.19,.43,.12],.012)
   }
   B(emblem,'#523429',0,0,.08,.069,.351,.067)
 }
 function entrance(g,first){
   const frame='#98a39f'
   for(const [lo,hi] of [[-12.87,-1.1],[1.1,3.3]]){
     Q(g,'#2c5040',(lo+hi)/2,.79,0,hi-lo,10.2,.13)
   }
   Q(g,'#2f5242',0,4.29,0,2.2,3.2,.13)
   for(let i=0;i<40;i++){
     const u=3.1-.4*i
     if(Math.abs(u)>1.16)Q(g,'#436450',u,.79,.09,.042,10.2,.045)
   }
   for(const side of [-1,1]){
     Q(g,'#1a3233',1.68*side,1.34,.16,1.13,2.7,.08)
     for(const u of [1.13,2.24])Q(g,frame,u*side,1.35,.22,.08,2.7,.08)
   }
   Q(g,'#241f25',0,3.92,.13,5.54,2.4,.18)
   // Angled fascia over a recessed entrance. Fill the triangular reveal.
   const wedge=new T.Shape()
   wedge.moveTo(-2.77,5.11);wedge.lineTo(2.77,5.11);wedge.lineTo(2.77,6.58)
   wedge.closePath()
   add(g,new T.ExtrudeGeometry(wedge,{depth:.18,bevelEnabled:false}),'#241f25',0,0,.04,1,1,1)
   Q(g,'#416549',0,5.86,.47,5.91,.18,1.39).rotation.z=.26
   Q(g,'#17382f',0,5.777,.91,5.91,.08,.49).rotation.z=.26
   for(const side of [-1,1]){
     const h=5.86+side*.735
     Q(g,'#1b3b2e',side*2.815,h/2,.492,.116,h,1.08)
     Q(g,frame,side*1.66,2.39,.232,1.07,.215,.07)
     if(first)placard(g,side*1.66,2.39,.277,.86,.202,'#e0e4db',[[side<0?'EXIT':'ENTER',.52,.64,'#202827']])
   }
   facadeButterfly(g)
   Q(g,frame,0,2.73,.2,4.58,.14,.26)
   if(first){
     placard(g,-1.13,4.64,.24,2.39,.34,null,[['McKinney Family',.5,.663,'#f1e9d6']])
     placard(g,-.68,4.063,.24,3.32,.851,null,[['Spineless',.51,.89,'#fffdf7']])
     placard(g,.379,3.33,.24,3.14,.841,null,[['Marvels',.5,.89,'#fffdf7']])
     placard(g,0,2.98,-.14,1.5,.4,'#1a614b',[['EXIT',.5,.7,'#ffffff']],pi)
   }
   glassDoors(x,y,z,a)
 }
 function glassDoors(x,y,z,a,hinged=false){
   const frame=hinged?'#77837f':'#98a39f'
   actor(()=>{
     const doors=group(scene,x,y,z,a)
     doors.userData.glassDoors=true
     for(const side of [-1,1])limb(doors,.55*side,0,.32,p=>{
       if(cpu)Q(p,'#334d51',0,1.35,0,1.08,2.65,.04)
       else {
         const glass=new T.Mesh(new T.BoxGeometry(1.08,2.65,.034),new T.MeshPhongMaterial({
           color:0x213c3f,specular:0x9aaeb3,transparent:true,opacity:.64,depthWrite:false}))
         glass.position.y=1.35
         p.add(glass)
       }
       if(hinged)for(const side of [-1,1])Q(p,'#abc1bb',0,2.32,.045*side,1.1,.095,.03)
       for(const u of [-.52,.52])Q(p,frame,u,1.35,0,.065,2.68,.08)
       for(const h of [.08,2.62])Q(p,frame,0,h,0,1.1,.09,.08)
       for(const h of [1.01,1.123])Q(p,'#78928d',0,h,.024,1.05,.025,.007)
       B(p,'#dbe5cf',0,1.36,.028,.074,.074,.009)
     })
     return doors
   },doors=>()=>{
     const {x:X,z:Z}=lifeCam.position
     // Tie travel to distance on both sides so even a fast walker clears the leaves.
     const slide=Math.abs(lifeCam.position.y-y-1.65)>2?0:Math.max(0,Math.min(1,(4.6-Math.hypot(X-x,Z-z))/2))
     doors.children.forEach((p,i)=>{
       const side=i?1:-1
       if(!hinged){p.position.x=side*(.55+1.12*slide);return}
       const angle=slide*1.55
       p.position.x=side*(1.1-.55*C(angle))
       p.position.z=.04-.55*S(angle)
       p.rotation.y=-side*angle
     })
   })
 }
 function flyover(g,first){
   // The meadow goes up both walls and curves overhead. Keep the
   // projected monarchs above the visitors' heads.
   for(const side of [-1,1]){
     const wall=side<0?-8.47:2.13
     for(const [lo,hi] of side<0?leftWall:[[0,16]])Q(g,'#32695d',wall,1.06,-(lo+hi)/2,.1,2.22,hi-lo)
     for(let i=0;i<8;i++){
       const angle=(i+.5)*pi/16
       Q(g,['#4d9471','#72af98','#84bcbd','#79bac7','#6db2c6','#62a9c6','#579aba','#548eb3'][i],
         -3.17+side*5.3*C(angle),2.12+3.5*S(angle),-8,.13,Math.hypot(5.3*S(angle),3.5*C(angle))*pi/16+.03,16)
         .rotation.z=side*Math.atan2(5.3*S(angle),3.5*C(angle))
     }
     for(let i=0;i<50;i++){
       const u=wall-side*.1,t=-.27-i*.31,h=1+.87*S(i*2.2)+.24*C(i*.6)
       if(side<0&&-t>gap[0]-.2&&-t<gap[1]+.2)continue
       L(g,'#8ec651',[u,.02,t],[u,h,t+.14],.018)
       B(g,'#8bbe42',u,h*.57,t-.02,.035,.22,.07).rotation.x=-.72
       if(i%3)continue
       for(let j=0;j<6;j++)B(g,i%2?'#fea962':'#fff4de',u,h+.11*C(j*pi/3),t+.14+.11*S(j*pi/3),.03,.096,.096)
       B(g,'#ffcf24',u-side*.025,h,t+.14,.04,.083,.083)
     }
   }
   Q(g,'#234942',-3.17,2.85,-15.93,10.7,5.8,.17)
   if(first)placard(g,-3.17,4.25,-15.7,6,.83,'#173633',[['Migration Flyover',.5,.68,'#fff4d0']])
   for(let i=0;i<8;i++){
     actor(()=>{
       // This is a projected image in the gallery. Use the outdoor
       // monarch rig at the display's enlarged projection size.
       const flock=group(scene,x,y,z,a),image=butterflyModel('monarch')
       image.scale.setScalar(15)
       flock.add(image)
       return flock
     },flock=>(actor,t)=>{
       const p=flock.children[0],phase=t*.42+i*2.4
       p.position.set(-3+3.6*S(phase),3.04+.38*C(phase*3),-8+5.7*C(phase+i*.4))
       p.rotation.y=Math.atan2(3.6*C(phase),-5.7*S(phase+i*.4))
       p.userData.wings.forEach((wing,j)=>wing.rotation.z=(j?1:-1)*(.22+.67*S(12*t+i)))
     })
   }
 }
 function gallery(g,first){
   Q(g,'#40544f',-3.17,.005,-8,10.6,.03,16)
   // Existing exhibit cases flanking the projection area.
   for(let i=1;i<16;i++)Q(g,'#364943',-3.17,.021,-i,10.6,.002,.015)
   for(let i=0;i<7;i++)Q(g,'#364943',-7.67+i*1.5,.021,-8,.013,.002,16)
   for(const u of [-8.24,1.90]){
     for(const [lo,hi] of u<0?leftWall:[[0,16]]){
       const end=Math.min(14.9,hi)
       Q(g,'#203c37',u,.079,-(lo+end)/2,.24,.164,end-lo)
       Q(g,'#dce595',u,.169,-(lo+end)/2,.055,.013,end-lo)
     }
   }
   for(const u of [-8.1,1.76]){
     Q(g,'#a1ba8a',u,.021,-7.5,.048,.005,14.95)
     Q(g,'#42554b',u,.021,-7.5,.27,.003,14.95)
   }
   Q(g,'#183733',-3.17,1.62,-15.53,10.6,3.35,1.08)
   for(const u of [-8.38,-3.17,2.03])Q(g,'#a78156',u,1.66,-14.94,.22,3.36,.2)
   for(const [u,label] of [[-5.8,'Honey Bees'],[-.55,'Beetles']]){
     Q(g,'#936f44',u,1.56,-14.96,4.87,1.89,.1)
     for(const h of [.588,2.54]){
       Q(g,'#775134',u,h,-14.82,4.91,.11,.48)
       Q(g,'#cda274',u,h,-14.575,4.91,.055,.014)
     }
     for(const side of [-1,1])Q(g,'#825936',u+side*2.392,1.56,-14.82,.119,1.9,.48)
     Q(g,'#fff1a8',u,2.473,-14.64,4.68,.024,.069)
     Q(g,'#264239',u,.299,-14.81,4.59,.591,.27)
     Q(g,u< -3?'#621b26':'#43653e',u,1.56,-14.89,4.69,1.71,.07)
     if(first)placard(g,u,2.85,-14.94,3.85,.48,'#244d41',[[label,.5,.78,'#fff7d6']])
   }
   const hex=new T.CylinderGeometry(1,1,1,6)
   for(let i=-7;i<=7;i++)for(let j=-2;j<=2;j++){
     const u=-5.85+.285*i+.142*(j&1),h=1.57+.247*j
     for(const r of [.163,.13])add(g,hex,r>.15?'#ea7838':(i+3*j)%5?'#99302a':'#ffc45e',u,h,-14.75-r*.52,r,.16,r).rotation.x=pi/2
   }
   for(let i=0;i<10;i++){
     const bee=group(g,-7.65+.41*i,1.57+.5*S(3.8*i+.7),-14.63)
     bee.rotation.z=2.37*i
     B(bee,dark,0,.098,0,.062,.061,.04)
     B(bee,'#ffb232',0,-.038,0,.071,.111,.047)
     for(const h of [-.075,-.01])B(bee,dark,0,h,0,.071,.021,.052)
     B(bee,'#a87539',0,.035,.014,.067,.057,.045)
     for(const side of [-1,1]){
       B(bee,dark,side*.041,.108,.027,.02,.032,.019)
       L(bee,dark,[side*.016,.13,.012],[side*.046,.184,.018],.006)
       for(let j=-1;j<=1;j++){
         const joint=[side*.079,.02+.038*j,0]
         L(bee,dark,[side*.032,.028+.015*j,0],joint,.009)
         L(bee,dark,joint,[side*.112,.004+.078*j,.007],.006)
       }
       B(bee,'#cbbd92',side*.076,.016,.037,.042,.071,.011).rotation.z=-side*1.48
       B(bee,'#e3e6c1',side*.092,.067,.047,.043,.093,.014).rotation.z=-side*1.04
     }
   }
   for(let i=0;i<7;i++){
     const insect=group(g,-2.37+i*.605,1.52+.46*S(i*2),-14.77)
     insect.rotation.z=i*1.71
     for(const s of [-1,1]){
       for(let j=-1;j<=1;j++){
         const k=[s*.183,.14*j,.016]
         L(insect,dark,[0,.065*j,0],k,.016)
         L(insect,dark,k,[s*.23,j*.218-.034,.019],.013)
       }
       L(insect,dark,[0,.209,0],[s*.118,.353,.03],.009)
     }
     B(insect,'#251d1c',0,.21,0,.086,.088,.07)
     B(insect,'#251d1c',0,0,0,.148,.216,.097)
     for(const s of [-1,1]){
       B(insect,['#edb53e','#69b09b','#d0593a','#85a3c9'][i%4],s*.067,-.014,.039,.061,.17,.079,round)
       for(let j=-1;j<=1;j++)B(insect,i%2?'#bda447':'#382d29',s*.076,.095*j,.114,.017)
     }
   }
 }
 function passageShell(id,top,first){
   const {outside,outline,doors}=shells.get(id)
   const wallPaint=id===82?'#527c62':'#4e7964'
   for(const [[X,Z],[U,V],i] of outside){
     const paint=id===82&&(i===6||i===5)?'#294c3a':wallPaint
     const len=Math.hypot(U-X,V-Z),g=group(scene,(X+U)/2,top,(Z+V)/2,Math.atan2(Z-V,U-X))
     Q(g,paint,0,-10,0,len+.04,20,.12)
     // Vertical panels above the doors, as seen from the pool walk.
     if(id===84&&len>.7){
       const count=Math.ceil(len/.47),w=len/count
       for(let j=0;j<count;j++)Q(g,['#669777','#457165','#568873','#457e72','#8ba675'][(i+j)%5],
         (j+.5)*w-len/2,-1.91,-.086,w-.014,3.82,.08)
     }
   }
   // Each vestibule meets its approach at the finished deck level.
   // Use a continuous slab across each threshold, even on a skewed wall.
   for(const [index,[angle,level]] of doors){
     const [X,Z]=outline[index],g=group(scene,X,level,Z,angle)
     Q(g,wallPaint,0,-5,0,2.35,9.96,.16)
     Q(g,wallPaint,0,(top-level+2.7)/2,0,2.35,top-level-2.7,.16)
     Q(g,'#7a8581',0,-.02,0,2.33,.088,.46)
     const pool=level===poolLevel,wide=pool?7.2:4.8
     // Zoo Tours, 12:31 and 15:24. The upper entry is shaded by a
     // steel overhang. Only the pool entrance has a timber sun screen.
     const cladding=id===82?'#344f44':'#543932'
     Q(g,cladding,0,3.74,.165,wide,2.08,.18)
     for(const side of [-1,1])Q(g,cladding,side*1.52,1.34,.136,.56,2.7,.16)
     for(let i=.12;i<wide/2;i+=.24)for(const side of [-1,1])
       Q(g,id===82?'#405e4e':'#63453b',side*i,3.74,.27,.032,2.08,.053)
     if(pool){
       Q(g,'#574636',0,2.95,2.08,wide,.11,.16)
       for(let i=-10;i<=10;i++)Q(g,'#995e38',i*.34,2.95,1.08,.095,.21,2.05)
     }else Q(g,'#364745',0,4.36,1.14,wide,.19,2.26)
     if(first&&id===84&&(pool||angle<0)){
       placard(g,0,pool?4.49:3.28,.31,pool?4.08:2.2,pool?.65:.38,null,[['Cool Critters',.5,.78,'#fffaf2']])
     }
     for(const side of [-1,1]){
       Q(g,'#243330',side*1.14,1.34,0,.09,2.7,.18)
       Q(g,'#9da8a1',side*1.24,1.34,0,.083,2.7,.16)
       Q(g,'#cfd3ac',0,2.66,.166*side,1.73,.024,.11)
     }
     glassDoors(X,level,Z,angle,true)
   }
   passageInterior(id)
   if(id===84)passageInterior(132)
 }
 function passageInterior(id){
   const court=halls.get(id),level=court.room.y
   const pool=id===132,tree=id===82
   add(scene,court.surface,pool?'#198b9f':tree?'#636c47':'#644936',0,level+.015,0,1,1,1)
   add(scene,court.ceiling,tree?'#a39c83':'#19202b',0,level+3.38,0,1,1,1)
   for(const [i,[[X,Z],[U,V]]] of court.insideWalls.entries()){
     const len=Math.hypot(U-X,V-Z)
     const g=group(scene,(X+U)/2,level,(Z+V)/2,Math.atan2(Z-V,U-X))
     const frame=pool?'#1d5775':tree?'#335542':'#393637'
     // Keep the same full contact plane in front of recessed glazing.
     if(tree&&i===5||id===84&&i===2||pool&&[1,3,5,7,8,9].includes(i)){
       windowWall(g,id,len,frame,i)
       continue
     }
     const mid=pool?'#225971':tree?'#436752':'#425854'
     Q(g,mid,0,1.67,0,len+.08,3.42,.13)
     Q(g,frame,0,.17,0,len+.054,.34,.17)
     Q(g,tree?'#65806b':pool?'#316c8c':'#a89173',0,.34,0,len+.046,.045,.18)
     Q(g,tree?'#adad92':pool?'#1a334b':'#272929',0,3.13,0,len+.046,.44,.19)
     const n=Math.ceil(len/1.4)
     for(let j=0;j<n;j++)Q(g,frame,len*(j/n-.5),1.67,0,.037,2.62,.16)
   }
   if(pool){waterLights(level);return}
   const lights=tree?[[178,448],[174,448.45],[169.5,448.74],[165.4,450],[165.23,453.71],[165.43,457.66]]:
     [[190.7,471.89],[194.16,471.63],[198.55,471.37],[202.53,472.25],[204.47,475.6],[205.2,479.82]]
   for(const [X,Z] of lights){
     if(tree){
       B(scene,'#596450',X,level+3.34,Z,.163,.083,.163,rod)
       B(scene,'#fff5c4',X,level+3.29,Z,.12,.05,.12,rod)
     }else {
       const g=group(scene,X,level,Z,Z>474?0:pi/2)
       for(let j=-2;j<=2;j++)Q(g,'#292b29',0,3.28,.61*j,3.19,.17,.09)
       Q(g,'#ffefd3',0,3.17,0,1.93,.066,.087)
     }
   }
 }
 // A recess behind the original walking boundary. The glazing is
 // represented by mullions and a sill, with no extra transparent layers.
 function windowWall(g,id,len,frame,index){
   const tree=id===82,pool=id===132
   const w=tree?5.45:len-.31,h=tree?.45:pool?.25:.84,d=tree?1.92:1.04
   for(const side of [-1,1]){
     Q(g,frame,side*(w+len)/4,1.67,0,(len-w)/2+.08,3.44,.14)
     Q(g,frame,side*w/2,1.67,-d/2,.068,3.44,d)
   }
   Q(g,frame,0,h/2,0,w,h,.19)
   Q(g,'#a7ada5',0,h,0,w,.064,.26)
   Q(g,frame,0,3.18,0,w,.49,.19)
   Q(g,pool?'#9f7852':tree?'#729483':'#e2d6ad',0,1.684,-d,w,3.39,.1)
   Q(g,pool?'#263e3e':tree?'#64503a':'#7a735e',0,h,-d/2,w,.07,d)
   Q(g,'#dec492',0,2.95,-d/2,w,.08,d)
   for(let j=1,n=Math.ceil(w/1.47);j<n;j++)Q(g,'#4e6669',w*(j/n-.5),1.67,0,.026,2.64,.04)
   if(tree){
     // Buttressed tree and hanging roots next to the upper exit (10:25).
     for(let i=-2;i<=2;i++){
       const tip=[i*.36,2.03+.09*i,-.9+.22*S(i)]
       L(g,'#726453',[1.1*i,h,-1.16],tip,.152)
       L(g,'#635744',tip,[i*1.08,3.09,-1.14],.12)
       for(let j=0;j<6;j++){
         const x=i*.93+S(j)*.44
         B(g,['#63853b','#879e4e','#425d39'][j%3],x,2.74+C(j)*.24,-.63-.095*j,.24,.086,.15).rotation.z=.4*S(i+j)
         L(g,'#8e8563',[x,2.74,-.84],[x+.07,2.38+.3*S(j-i),-.81],.017)
       }
     }
   }else if(pool){
     // The lower windows have a shallow waterline, exposed stone,
     // a fallen trunk and trailing foliage (15:28 through 15:40).
     Q(g,'#214747',0,.56,-.64,w,.54,.69)
     Q(g,'#48968b',0,.831,-.6,w,.023,.76)
     for(let i=0;i<5;i++){
       const x=w*(i/5-.4),k=.74+.31*C(i+index)
       B(g,i%2?'#b48660':'#c79b70',x,1.39+k*.62,-.95,.23*w,k,.29)
       if(S(i*3+index)<-.26)continue
       for(let j=0;j<3;j++)B(g,['#507744','#89a456','#5a8837'][j],x+.11*j,1.24+.29*S(i+index),-.51,.09,.36,.085).rotation.z=(j-1)*.84+.21
     }
     const slope=.73*S(index*1.32)
     L(g,'#6f4f35',[-w*.43,1.17-slope,-.38],[w*.39,1.19+slope,-.49],.105)
     L(g,'#806042',[-.01,1.19,-.37],[-w*.26,1.78+slope*.36,-.34],.067)
   }else {
     // Pair of incubators behind the glass counter near the upper entry.
     for(const side of [-1,1]){
       Q(g,'#dedbd1',.41*side,1.2,-.54,.74,.68,.58)
       Q(g,'#454f58',.41*side,1.19,-.24,.57,.51,.04)
       Q(g,'#697e80',.41*side,1.48,-.24,.39,.042,.04)
     }
   }
 }
 function waterLights(level){
   // Flowing ceiling strips in the pool gallery. One indexed mesh keeps
   // the fine bends out of the draw-call and object counts.
   const points=[],faces=[]
   for(let j=-6;j<=6;j++)for(let i=0;i<=80;i++){
     const t=i/80,x=206.65-13.2*t,z=467.6-1.85*S(t*2.85)+.18*j+.36*S(t*22+j*.22)
     const k=points.length/3
     points.push(x,0,z-.026,x,0,z+.026)
     if(i)faces.push(k-2,k,k+1,k-2,k+1,k-1)
   }
   const strips=new T.BufferGeometry()
   strips.setAttribute('position',new T.Float32BufferAttribute(points,3))
   strips.setIndex(faces)
   strips.computeVertexNormals()
   add(scene,strips,'#4ce8ff',0,level+3.28,0,1,1,1)
 }
 function buildCool([p,h]){
   roof(p,h,[83,111,96])
   passageShell(84,h,!indexedBlocks.has(p))
   indexedBlocks.add(p)
 }
 function build([p]){
   const first=!indexedBlocks.has(p);indexedBlocks.add(p)
   // Keep the public side just above the curved exhibit ceiling.
   const h=y+5.91
   roof(p,h,[65,94,77])
   passageShell(82,h,first)
   ZooBasecamp.shaft()
   const g=group(scene,x,y,z,a)
   // Return the dark ribbed metal around the corner nearest the globe.
   for(let i=0;i<16;i++)Q(g,'#365546',3.36,2.87,-.25-i*.37,.045,5.92,.042)
   entrance(g,first)
   flyover(g,first)
   gallery(g,first)
 }
 return {connect,build,buildCool,at,point,floor,poolLevel,lift,bridgeLevels}
})()
