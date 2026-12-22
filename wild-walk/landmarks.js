// Street furniture is estimated from the photo set, never used as survey control.
// Generated lettering keeps menu data, photos and third-party graphics out of the texture set.
function placard(parent,x,y,z,w,h,background,rows,angle=0){
 if(cpu)return
 const c=document.createElement('canvas')
 c.width=Math.min(1024,Math.max(144,Math.ceil(w*154)))
 c.height=Math.max(42,Math.round(c.width*h/w))
 const a=c.getContext('2d')
 if(background){a.fillStyle=background;a.fillRect(0,0,c.width,c.height)}
 a.textAlign='center';a.textBaseline='middle'
 for(const [label,center,size,ink,font='bold'] of rows){
   a.fillStyle=ink
   a.font=font+' '+Math.round(c.height*size)+'px '+(font.includes('italic')?'Georgia':'Arial')
   a.fillText(label,c.width/2,center*c.height,c.width*.946)
 }
 const tex=new T.CanvasTexture(c)
 tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4
 const mat=new T.MeshLambertMaterial({map:tex,alphaTest:.42,emissiveMap:tex,emissive:0x565046})
 const board=new T.Mesh(new T.PlaneGeometry(w,h),mat)
 board.position.set(x,y,z);board.rotation.y=angle;board.receiveShadow=true
 parent.add(board)
}
function parasol(g,x,y,z,radius,shade){
 const pole='#3d3124',rib='#9e8461'
 L(g,pole,[x,-.32,z],[x,y+.07,z],.036)
 B(g,'#3f3832',x,.025,z,.235,.06,.235,rod)
 const fabric=new T.CylinderGeometry(.038,radius,radius*.29,10,1,true)
 B(g,shade,x,y-radius*.145,z,1,1,1,fabric)
 for(let i=0;i<10;i++){
   const a=i*tau/10,dx=S(a)*radius,dz=C(a)*radius
   L(g,rib,[x,y-.02,z],[x+dx,y-.29*radius,z+dz],.015)
   if(i%2===0)L(g,rib,[x,y-radius*.36,z],[x+.54*dx,y-.155*radius,z+.54*dz],.014)
 }
 B(g,pole,x,y+.04,z,.049,.075,.049)
}
// Rotating displays in the walk show several different offers. Keep the
// category and wildlife artwork, without presenting dated prices as current.
function windowScreen(g,members){
 if(cpu)return
 const c=document.createElement('canvas');c.width=880;c.height=310
 const a=c.getContext('2d')
 const rect=(x,y,w,h,color)=>{a.fillStyle=color;a.fillRect(x,y,w,h)}
 function oval(x,y,w,h,color,angle=0){
   a.fillStyle=color;a.beginPath();a.ellipse(x,y,w,h,angle,0,tau);a.fill()
 }
 function title(text,x,y,size,color){
   a.fillStyle=color;a.font='900 '+size+'px Arial';a.fillText(text,x,y)
 }
 if(members){
   rect(0,0,880,310,'#faf4fc')
   rect(0,0,880,111,'#163d2c')
   title('Membership',226,86,88,'#fffdf6')
   const leaf=(x,y,r,b,f)=>{
     oval(x,y,r,r,b);oval(x,y,r*.91,r*.91,f);oval(x,y,r*.85,r*.85,b)
     oval(x-5,y-5,r*.34,r*.69,f,-.85);oval(x+r*.25,y,r*.17,r*.46,f,.42)
   }
   leaf(163,55,44,'#193829','#faf6f4')
   leaf(105,208,62,'#faf4fc','#426846')
   title('Wildlife Explorer',206,191,59,'#294e37')
   title('Wildlife Protector',206,246,37,'#3b3940')
   rect(205,207,600,2,'#9b9ca1')
   rect(614,262,266,48,'#505760');title('San Diego Zoo',640,297,30,'#ffffff')
 }else{
   // Elephant and calf vignette, HG 02:22. Original painted silhouettes.
   rect(0,0,880,310,'#253b2f')
   for(let k=0;k<80;k++)oval(k*173%880,k*61%310,20+k%21,35+k%30,k%3?'#365037':'#1a3429',k*.34)
   function elephant(x,y,size){
     a.save();a.translate(x,y);a.scale(size,size)
     for(const s of [-1,1]){
       oval(95*s,0,84,119,'#927877',s*.46)
       oval(100*s,-17,71,94,'#b19690',s*.39)
     }
     oval(0,-24,93,118,'#bba49e')
     for(let i=0;i<19;i++)oval(16*Math.sin(i*.2),32+i*9,39-i*.94,16,i%2?'#ad9288':'#987f7a')
     for(const s of [-1,1]){
       oval(56*s,7,9,6,'#362925',-s*.23)
       oval(53*s,69,8,38,'#e1d1b9',s*.14)
     }
     a.restore()
   }
   elephant(635,157,1.26);elephant(354,203,.76)
   title('Tickets',26,64,57,'#fffaf0')
 }
 for(let y=1;y<c.height;y+=4)rect(0,y,880,1,'#15243116')
 const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4
 const screen=new T.Mesh(new T.PlaneGeometry(3.36,1.183),new T.MeshBasicMaterial({map:tex}))
 screen.position.set(0,2.956,1.948);g.add(screen)
}
function ticketWindow(parent,x,z,index){
 const g=group(parent,x,0,z),olive='#89cc5a',trim='#416644',paint='#72ad52'
 Q(g,trim,0,1.52,0,3.62,3.34,3.02)
 Q(g,olive,0,.52,1.54,3.51,.97,.11)
 for(let i=-8;i<=8;i++)Q(g,'#739639',.196*i,.52,1.602,.027,.96,.03)
 Q(g,'#1c2825',0,1.73,1.54,3.31,1.42,.08)
 // Recessed cashier panes, return windows, metal frames and counter ledges.
 for(const side of [-1,1]){
   const pane=group(g,side*1.82,1.68,0,side*pi/2)
   Q(pane,'#222f2a',0,0,0,2.43,1.23,.064)
   for(const k of [-1,0,1])Q(pane,'#463f35',k*1.19,0,.048,.055,1.28,.072)
   Q(pane,'#947f6f',0,-.65,.096,2.56,.082,.29)
   for(let j=0;j<3;j++)Q(g,['#35423c','#2c3c38','#233631'][j],side*(.29+j*.46),1.72,1.585,.448,1.26,.009)
   Q(g,'#494239',side*.835,2.329,1.642,1.646,.074,.082)
   Q(g,'#a1978d',side*.86,1.24,1.605,1.56,.26,.017)
   Q(g,'#272729',side*1.06,1.666,1.608,.79,.46,.017)
   Q(g,'#736d64',side*1.06,1.389,1.619,.087,.16,.024)
   Q(g,'#d6cfbf',side*.4,1.646,1.621,.156,.195,.022)
   for(let j=0;j<3;j++)Q(g,'#756f66',side*.4,1.69-j*.047,1.634,.108,.018,.006)
 }
 for(const dx of [-1.62,0,1.62])Q(g,'#484439',dx,1.69,1.6,.08,1.44,.085)
 for(const dx of [-.89,.89]){
   Q(g,'#172523',dx,1.28,1.61,.44,.36,.16)
   B(g,'#df693c',dx,1.15,1.698,.032,.032,.018)
 }
 Q(g,'#b39776',0,1.03,1.6,3.6,.085,.48)
 placard(g,0,1.198,1.722,.359,.216,'#faf5ee',[['TICKETS',.37,.263,'#3a3027'],['& PASSES',.7,.228,'#b02f41']])
 // HG 02:20–02:21 and 02:32. Numbered pairs, membership panel on
 // the right. Keep changing offers and prices out of the reconstruction.
 Q(g,paint,0,2.964,1.872,3.49,1.19,.128)
 Q(g,trim,0,3.27,.03,3.9,.16,3.42)
 for(const i of [-1,1]){
   Q(g,olive,i*1.76,1.76,1.715,.15,3.61,.45)
   placard(g,i*1.433,2.18,1.614,.29,.27,null,[[String(index+(i<0?1:0)),.5,.91,'white']])
 }
 windowScreen(g,index===7)
 const center=g.localToWorld(new V())
 EarthMotion.addPackOBB(trailSolids,center.x,center.z,-parent.rotation.y,-1.82,1.82,-1.53,1.81,center.y-.6,center.y+3.32)
}
function gateDetails(facade){
 for(const s of [-1,1]){
   ticketWindow(facade,s*5.54,-3.86,s<0?9:7)
   // Separate low silver rails run up to the covered entry, ending
   // before the scanner lanes. Keep more than five metres open between them.
   const rail=group(facade,s*2.78,0,-.94)
   for(const z of [-1.83,0,1.83]){
     L(rail,'#a8a49e',[0,-.1,z],[0,.91,z],.035)
     B(rail,'#827a73',0,.04,z,.096,.04,.096,rod)
   }
   L(rail,'#bcb6ad',[0,.91,-1.87],[0,.91,1.87],.045)
   const rc=rail.localToWorld(new V())
   EarthMotion.addPackOBB(trailSolids,rc.x,rc.z,-facade.rotation.y,-.047,.047,-1.87,1.87,rc.y-.17,rc.y+.96)
   // A bank of fan palms frames the booth exteriors, clear of the queue.
   const palm=group(facade,s*8.29,0,-2.98)
   const ctr=palm.localToWorld(new V()),ground=H(ctr.x,ctr.z)
   palm.position.y=ground-ctr.y
   EarthMotion.addPackSolid(trailSolids,ctr.x,ctr.z,.64,ground-.3,ground+3.3)
   for(let j=0;j<4;j++){
     const a=j*2.4,dx=.65*C(a),dz=.57*S(a),h=[.63,1.33,2.03,3.75][j]
     L(palm,'#795831',[dx*.46,-.1,dz*.46],[dx,h,dz],1,new T.CylinderGeometry(.048,.086,1,8))
     for(let k=0;k<11;k++){
       const branch=group(palm,dx,h,dz,a+k*2.4),len=1.14+.46*S(j+k)
       const pt=(t,w)=>[t*len, (1.78+.61*C(k*2))*t-1.55*t*t-.23*Math.abs(w),w]
       const spines=[]
       for(let i=0;i<10;i++){
         const t=i*.1,b=t+.1,w=.23*S(t*pi)+.03
         for(const edge of [-1,1])spines.push(...pt(t,0),...pt(t+.11,w*edge),...pt(b,0))
       }
       const geo=new T.BufferGeometry()
       geo.setAttribute('position',new T.Float32BufferAttribute(spines,3));geo.computeVertexNormals()
       add(branch,geo,['#4b792f','#2c612c','#84a936','#3b7023'][k%4],0,0,0,1,1,1)
     }
   }
   const x=s*6.9
   for(const z of [4,9]){
     const post=group(facade,x,0,z)
     L(post,'#263230',[0,-.38,0],[0,1.53,0],.034)
     Q(post,'#454632',0,1.12,0,.64,.94,.064)
     placard(post,0,1.12,.038,.58,.88,'#52903d',[
      ['San Diego Zoo',.13,.08,'#e9edc0'],['Entrance',.42,.123,'white'],['↑',.74,.42,'#fff6d7']])
     const q=post.localToWorld(new V())
     EarthMotion.addPackSolid(trailSolids,q.x,q.z,.19,q.y-.45,q.y+1.62)
   }
 }
 arrivalHall(facade)
}
// Green walk-through passage filmed at 02:28–02:30. The folded shade,
// cutout leaves and dangling animals here use original simplified forms.
function arrivalHall(parent){
 const g=group(parent),pine='#46652c',bark='#513427'
 Q(g,bark,0,3.76,-6.2,15.01,.43,7.81)
 Q(g,'#efe2c7',0,3.543,-6.15,8,.042,7.42)
 Q(g,'#7f716e',0,4.02,-3.49,15.1,.18,3.06).rotation.x=.32
 for(const side of [-1,1]){
   const hood=group(g,side*3.59,2.53,-2.4)
   Q(hood,'#413e3f',-side*.43,0,0,.955,.055,1.69).rotation.z=side*.39
   for(const z of [-.78,.78])L(hood,'#aaa29a',[0,-.44,z],[-side*.88,-.196,z],.022)
 }
 for(let i=0;i<8;i++)Q(g,'#544842',0,3.65+i*.119,-2.008-i*.37,15.05,.036,.055)
 for(let j=-21;j<=21;j++)Q(g,'#544842',j*.348,4.112,-3.49,.025,.02,3.06).rotation.x=.32
 Q(g,bark,0,3.414,-1.83,7.58,.268,.274)
 placard(g,0,3.414,-1.683,1.44,.22,null,[['San Diego Zoo',.52,.86,'#ffffe5']])
 for(const s of [-1,1]){
   Q(g,'#bbdf54',s*3.78,1.58,-6.06,.181,3.93,7.97)
   Q(g,'#96bf3e',s*3.69,.45,-6.06,.064,1.45,7.97)
   Q(g,'#765f40',s*3.657,.051,-6.06,.054,.283,7.97)
   Q(g,'#9ebd35',s*3.654,1.198,-6.06,.069,.095,7.97)
   for(const h of [.24,1.16])Q(g,'#c0df60',s*3.639,h,-6.06,.045,.048,7.97)
   const p=g.localToWorld(new V(s*3.78,0,-6.06))
   EarthMotion.addPackOBB(trailSolids,p.x,p.z,-parent.rotation.y,-.13,.13,-3.98,3.98,p.y-.54,p.y+3.55)
   for(const z of [-3.75,-7.58]){
     B(g,'#efe6bf',s*3.594,2.61,z,.159,.113,.227)
     Q(g,'#725c4c',s*3.59,2.705,z,.232,.048,.445)
   }
 }
 // Painted palms on the lime walls. On the left, the inset side
 // counter sits behind the scanner approach (HG 02:30).
 const monitor=group(g,-3.674,0,-7.13,pi/2)
 Q(monitor,bark,0,1.61,0,1.96,1.14,.07)
 Q(monitor,'#264546',0,1.63,.042,1.84,1.02,.038)
 Q(monitor,'#8e7962',0,1.086,.067,2.02,.097,.119)
 Q(monitor,bark,0,1.62,.064,.04,1.05,.041)
 Q(monitor,'#393230',-.53,1.713,.069,.64,.34,.025)
 Q(monitor,'#c9c0b6',.64,1.227,.074,.34,.158,.027)
 const display=group(g,-3.647,1.96,-4.75,pi/2)
 Q(display,'#242427',0,0,0,1.328,.755,.16)
 Q(display,'#254638',0,0,.087,1.28,.702,.025)
 placard(display,0,.011,.106,1.236,.63,'#274d40',[['Welcome to',.24,.16,'#bdd970'],['San Diego Zoo',.53,.235,'white'],['Explore the Zoo',.81,.117,'#fff3e1']])
 for(const side of [-1,1]){
   const mural=group(g,side*3.681,0,-3.49,-side*pi/2)
   for(let j=0;j<9;j++){
     const cx=side*(1.16-j*.17),a=side*(.32+j*.085)
     B(mural,'#8fb83c',cx,2.67,.009,.061,.89,.012).rotation.z=-a
     B(mural,'#94c13e',cx-side*2.81,2.518,.009,.072,1.01,.012).rotation.z=a
   }
 }
 for(const z of [-2.405,-4.91,-7.44,-9.93])Q(g,bark,0,3.403,z,7.4,.245,.21)
 for(let i=0;i<6;i++){
   const x=(i-2.5)*1.22
   for(let k=-2;k<=2;k++)Q(g,i%2?'#4ba487':'#3a9070',x,3.168+k*k*.044,-6.19+.47*k,1.193,.039,.502).rotation.x=-k*.185
 }
 const frond=(x,z,side,ang)=>{
   const fan=group(g,x,z<-4&&z>-7?2.94:3.19,z,ang),stem='#9fc73e'
   for(let j=0;j<8;j++){
     const t=j/8,y=3.2*t*(.52-t)*.32
     const u=(j+1)/8,Y=3.2*u*(.52-u)*.32
     L(fan,stem,[t*side*1.52,y,0],[u*side*1.52,Y,0],.022)
     for(const k of [-1,1]){
       const len=.81-.46*t
       const shape=new T.Shape([new T.Vector2(0,0),new T.Vector2(.112,-.075),new T.Vector2(.165,-len*.51),new T.Vector2(.113,-len),new T.Vector2(.048,-len*.55),new T.Vector2(-.032,-.152)])
       const m=add(fan,new T.ShapeGeometry(shape),j%2?pine:'#739937',side*t*1.52,y,k*.022,side,1,1)
       m.rotation.order='YXZ';m.rotation.y=k*side*.46;m.rotation.x=k*1.01
     }
   }
 }
 for(const z of [-3.06,-5.16,-7.81])for(const s of [-1,1]){
   frond(s*3.65,z,-s,s*.28);frond(s*1.84,z-.25,-s,-s*.41)
 }
 for(const s of [-1,1]){
   const m=group(g,s*2.51,2.81,s<0?-4.91:-7.44,s*.36),fur=s<0?'#b36024':'#78402a'
   B(m,fur,0,.017,0,.12,.225,.128)
   B(m,fur,0,.232,0,.127)
   B(m,'#efba7e',0,.219,.082,.097,.088,.069)
   for(const k of [-1,1]){
     B(m,'#1d201b',k*.047,.241,.145,.017)
     L(m,fur,[0,.118,0],[k*.31,.562,0],.046)
     L(m,fur,[k*.054,-.092,0],[k*.159,-.36,.153],.048)
   }
   L(m,fur,[0,-.142,0],[.308,-.21,-.17],.03)
   L(m,fur,[.308,-.21,-.17],[.383,-.027,-.17],.03)
 }
}

// SDZ walking footage, 00:27. A red counter beside the tour arch, between
// the forest approach and boarding queue. Mapped kiosk footprint #50.
function busWelcome(){
 let g=group(scene,114.34,H(114.34,248.92),248.92,1.01)
 const brick='#924337',shadow='#432634',nut='#754234'
 Q(g,brick,0,1.26,0,3.67,2.58,2.52)
 Q(g,shadow,0,1.66,1.28,3.35,1.25,.15)
 Q(g,'#7a583f',0,1.02,1.4,3.85,.09,.7)
 Q(g,'#502729',0,.22,1.31,3.72,.29,.16)
 for(let i=-2;i<=2;i++){
   Q(g,'#503647',i*.684,.604,1.284,.58,.44,.095)
   Q(g,'#ab6452',i*.684,.88,1.29,.59,.08,.1)
 }
 for(const x of [-1.59,1.59]){
   Q(g,'#af3334',x,1.72,1.4,.29,1.34,.16)
   Q(g,'#d3b177',x,1.42,1.49,.31,.06,.04)
   Q(g,nut,x,2.55,.23,.13,.42,1.96)
 }
 Q(g,'#631e2d',0,2.66,0,4.19,.22,3.74)
 Q(g,'#88293b',0,2.82,1.67,4.22,.45,.16)
 placard(g,0,2.82,1.765,4.15,.34,null,[['TOURS & MEMBERSHIP',.53,.8,'#fffaea']])
 placard(g,0,2.305,1.384,3.46,.32,'#357773',[['San Diego Zoo',.5,.59,'#faf1df']])
 for(const x of [-1,1])Q(g,'#213634',x,1.22,1.39,.38,.32,.2)
 const arch=group(g,4.56,0,1.32,.13)
 for(const x of [-2.19,2.19]){
   L(arch,'#505555',[x,-.52,0],[x,3.43,0],.092)
   Q(arch,'#cb5829',x,1.81,.094,.155,1.04,.045)
   const pt=arch.localToWorld(new V(x,0,0))
   EarthMotion.addPackSolid(trailSolids,pt.x,pt.z,.105,pt.y-.6,pt.y+3.43)
 }
 Q(arch,'#442e22',0,2.96,0,4.41,.52,.11)
 placard(arch,-1.1,2.96,.061,1.62,.5,null,[['B U S',.52,.85,'#f8f6ef']])
 placard(arch,1.14,2.96,.061,1.71,.5,null,[['T O U R',.52,.85,'#f8f6ef']])
 Q(arch,'#e6612e',0,3,.093,.54,.79,.085)
 for(const y of [2.94,3.19])for(const x of [-.123,.123])Q(arch,shadow,x,y,.145,.192,.147,.03)
 for(const x of [-.14,.14])Q(arch,'#38271a',x,2.58,.11,.12,.16,.08)
 EarthMotion.addPackOBB(trailSolids,g.position.x,g.position.z,-g.rotation.y,-1.84,1.84,-1.26,1.74,g.position.y-.4,g.position.y+2.9)
 bake(scene)
}


// A facade faces local +Z. Its footprint and its contact box share a transform.
function streetBuilding(x,z,angle,halfWidth,back,front){
 const g=group(scene,x,H(x,z),z,angle)
 EarthMotion.addPackOBB(trailSolids,x,z,-angle,-halfWidth,halfWidth,-front,back,g.position.y-1.4,g.position.y+7.7)
 return g
}
// The elevation raster falls by over a metre across the bus station.
// Set the two vehicles, wheels and canopy on one paved loading level.
function busBayLevel(){return H(128,191)-.055}
function pavilion(x,z,angle,len,width,loading){
 const g=streetBuilding(x,z,angle,width/2,len/2,len/2)
 const green='#385a51',blue='#567864',putty='#b49c72',ivory='#d2d0ae',deck=3.4
 const n=Math.round(len/3.5),w=width/2
 if(loading){
   g.position.y=busBayLevel()
   Q(g,'#766e64',-.04,-.86,0,width+.15,1.72,len)
   Q(g,'#575854',w+1.66,-.44,0,3.32,.88,len)
   for(const side of [-1,1]){
     // The roadway returns to grade beyond the columns.
     Q(g,'#575854',w+1.66,-.677,side*(len/2+1.63),3.32,.88,3.51).rotation.x=side*.148
   }
 }
 for(let s of [-1,1]){
   const face=group(g,s*w,0,0,s*pi/2)
   Q(face,green,0,deck-.1,0,len+.32,.29,.25)
   Q(face,loading&&s>0?green:putty,0,deck+.45,0,len,1.07,.1)
   for(const y of [deck-.07,deck+.99])Q(face,ivory,0,y,.05,len,.1,.11)
   Q(face,green,0,6.78,0,len+.36,.37,.19)
   for(let i=0;i<=n;i++){
     const q=len*(i/n-.5)
     Q(face,green,q,2.76,0,.18,8.02,.22)
     Q(face,ivory,q,deck+.46,.1,.12,1.07,.14)
     for(let side of [-1,1]){
       if(i===0&&side<0||i===n&&side>0)continue
       L(face,blue,[q,5.68,0],[q+side,6.67,0],.1)
       for(let j=1;j<6;j++)Q(face,green,q+side*j*.16,6.3+j*.046,.02,.061,.74-j*.09,.093)
       L(face,blue,[q,2.38,0],[q+side*.86,3.24,0],.09)
     }
   }
   // The upper screens frame the bus deck, leaving the ground floor shaded and open.
   const end=group(g,0,0,s*len/2,s<0?pi:0)
   Q(end,green,0,6.73,0,width,.34,.21)
   Q(end,putty,0,deck+.41,0,width,1.06,.18)
   for(const y of [deck-.1,deck+.98])Q(end,ivory,0,y,.085,width,.11,.13)
   for(const dx of [-w,0,w])Q(end,ivory,dx,deck+.43,.1,.11,1.06,.12)
   for(let sign of [1,-1]){
     L(end,blue,[sign*w,5.12,0],[0,6.85,0],.109)
     for(let i=1;i<14;i++)Q(end,green,sign*i*w/14,6.74-i*.057,.045,.087,.18+i*.117,.1)
   }
   Q(end,'#674836',0,2.93,.104,width*.78,.57,.14)
   placard(end,0,2.93,.19,width*.75,.49,null,[[loading?'GUIDED BUS TOUR':'AUSTRALIAN OUTBACK',.54,.59,'#f2e8cf']])
 }
 Q(g,'#554438',0,deck,0,width,.2,len)
 Q(g,'#493d32',0,6.99,0,width+1.61,.27,len+1.48)
 Q(g,'#757269',0,7.17,0,width+1.7,.16,len+1.57)
 for(let s of [1,-1])for(let y of [.65,1.05,4.1])Q(g,green,s*(w-1),y,0,.084,.061,len-.25)
 if(loading){
   // HG 03:55–04:08: the roof continues over the parked double decker.
   // A row of timber columns sits between the bus and the clipped hedge.
   const eave=7.03,rise=.75
   Q(g,'#58423a',w+1.58,4.94,0,4.12,.16,len+.84).rotation.z=-.19
   Q(g,'#a4b1a5',eave+.23,4.58,0,.12,.26,len+.84)
   // Seen broadside at 03:59, the row has a wide cabled span beside
   // the burgundy bus, then open bays. The cables carry a small vine.
   const columns=[-len/2,-6.8,2.98,11.54,len/2]
   for(const z of columns){
     const pt=g.localToWorld(new V(eave,0,z)),h=H(pt.x,pt.z)
     L(g,'#997055',[eave,h-pt.y-.26,z],[eave,4.92,z],.159)
     for(let j=0;j<9;j++){
       const a=.62*j,r=.156
       L(g,j%2?'#624538':'#b99176',[eave+r*C(a),.42,z+r*S(a)],[eave+r*C(a),4.67,z+r*S(a)],.008)
     }
     Q(g,green,eave,4.04,z,.32,.43,.34)
     B(g,'#ddd6c4',eave,-.04,z,.239,1.28,.239,rod)
     EarthMotion.addPackSolid(trailSolids,pt.x,pt.z,.21,h-.35,h+4.6)
     L(g,green,[w,4.47+rise,z],[eave+.25,4.47,z],.084)
     L(g,green,[eave,4.41,z],[w,4.41,z],.065)
     L(g,green,[w+.1,4.44,z],[w+1.16,4.99,z],.055)
     Q(g,'#acc4b8',eave,4.52,z,.57,.18,.27)
   }
   for(let i=0;i<columns.length-1;i++){
     const a=columns[i],b=columns[i+1]
     for(const t of [.2,.4,.6,.8]){
       const z=a+(b-a)*t
       L(g,green,[w,5.13,z],[eave,4.47,z],.043)
     }
     for(const z of [a,b])L(g,green,[w,4.99,z],[eave,4.41,(a+b)/2],.058)
   }
   const center=(columns[2]+columns[3])/2,halfSpan=(columns[3]-columns[2])/2
   for(const d of [-1,1]){
     L(g,'#d3ba92',[eave,.52,center+d*halfSpan],[eave,4.54,center-d*halfSpan],.011)
     L(g,green,[eave,4.39,center+d*halfSpan],[w,6.49,center],.112)
     L(g,green,[w,4.35,center+d*halfSpan],[w,6.62,center],.091)
   }
   Q(g,green,w,4.35,center,.32,.25,2*halfSpan)
   // A thin climber follows a diagonal cable and sends out side shoots.
   const blade=new T.OctahedronGeometry(1)
   for(let i=0;i<23;i++){
     const t=.23+i*.017,z=center+halfSpan*(1-2*t),y=.52+4.02*t
     const f=u=>[eave+.04+.086*S(i*7+u),y+u*(.08+.29*C(i*2.7)),z+u*S(i*4.8)*(.2+t)]
     L(g,'#6e7836',f(0),f(1),.008)
     for(let j=0;j<11;j++){
       const [x,h,v]=f(j*.1)
       B(g,['#b2ce3d','#89ad23','#c4d544'][j%3],x,h+.056*C(j*3.3),v,.035,.014,.053,blade).rotation.x=C(i+j)
     }
   }
 }
 for(let dz=1-len/2;dz<len/2;dz+=2.6){
   for(let s of [1,-1])Q(g,green,s*(w-1),.28,dz,.067,1.58,.067)
   Q(g,'#fff3c1',0,3.27,dz,1.13,.067,.28)
 }
}
// Original stylized artwork for the two rear wraps visible from the
// walkway at 03:59 and 04:06. Keep the window silhouettes transparent.
function boardingDecal(f,giraffe){
 const g=group(f,4.48,1.36,.066)
 function shape(color,x,y,r,h,a=0,depth=.01){
   B(g,color,x,y,depth,r,h,.008).rotation.z=a
 }
 if(giraffe){
   const cream='#ffedc7',ochre='#b86c36',ink='#45302a'
   Q(g,cream,.126,-.238,0,.569,1.49,.026).rotation.z=-.203
   for(let i=0;i<6;i++){
     const y=-.84+i*.237
     for(const d of [-1,1])shape(ochre,.126+.206*(y+.238)+d*.13,y+.045*d,.114,.093,i,.023)
   }
   for(const x of [.053,.353]){
     Q(g,ochre,x,.936,.025,.065,.314,.024)
     shape(ink,x,1.084,.067,.061,0,.035)
   }
   shape(cream,-.196,.838,.098,.22,.89,.034)
   shape(ochre,-.196,.838,.062,.176,.89,.048)
   shape(cream,.119,.573,.389,.36,.2,.035)
   shape(ochre,-.063,.506,.419,.236,.702,.053)
   shape(cream,-.331,.262,.258,.157,.617,.064)
   shape(ink,-.469,.311,.044,.027,.6,.077)
   shape(ink,.16,.619,.069,.047,.13,.065)
   shape(cream,.137,.625,.015,.014,0,.079)
   for(const [x,y] of [[.304,.38],[.364,.544],[.298,.763],[.072,.408]])shape(ochre,x,y,.064,.066,0,.075)
 }else{
   for(const [x,y,a] of [[-.29,-.438,.24],[.013,-.715,.56],[.176,-.501,1.01]])shape('#86b33e',x,y,.447,.156,a)
   shape('#8f3432',.176,.13,.32,.7,.27,.03)
   shape('#f6d179',.112,.448,.31,.246,0,.046)
   shape('#ffc841',-.216,.46,.42,.18,.24,.065)
   shape('#2c3634',.108,.5,.054,.052,0,.077)
   shape('#426854',.357,.052,.149,.425,.147,.056)
 }
}
function tourBus(x,z,angle,gg,wrap){
 const g=gg||streetBuilding(x,z,angle,1.24,5.18,5.18)
 if(wrap)g.position.y=busBayLevel()
 const body=gg?'#18517b':wrap==='orange'?'#b94520':'#64243a',rubber='#222728',trim='#ced3c7',seat='#324f52'
 Q(g,body,0,.81,0,2.48,1.03,10.35)
 Q(g,body,0,2.46,0,2.49,.23,10.41)
 Q(g,'#1c393e',0,1.82,4.88,2.32,1.24,.44)
 Q(g,'#bbc5c6',0,.47,5.19,2.42,.16,.12)
 Q(g,'#191f24',0,.95,5.18,.98,.49,.065)
 for(const side of [-1,1]){
   for(const dz of wrap?[-1.36,-.2,4.08]:[-3.29,3.13]){
     const a=g.localToWorld(new V(side*1.18,0,dz)),y=gg ? .47 : wrap ? .5 : H(a.x,a.z)-g.position.y+.47
     for(const [color,w,t] of [[rubber,.51,1.21],[trim,.292,1.32],[seat,.16,1.35]])
       B(g,color,t*side,y,dz,w,.16,w,new T.CylinderGeometry(1,1,1,18)).rotation.z=pi/2
     if(wrap){
       for(let j=0;j<8;j++){
         const a=j*pi/4
         B(g,j%2?'#8b9699':'#cad0c5',side*1.439,y+.212*C(a),dz+.212*S(a),.025,.036,.036)
       }
     }
   }
   const f=group(g,1.243*side,0,0,side*pi/2)
   for(let i=-5;i<=5;i++){
     Q(f,body,i,2.47,0,.068,2.89,.088)
     for(const y of [1.08,2.64]){
       Q(g,seat,side*.76,y+.46,i*.85,.71,.58,.084).rotation.x=-.13
       Q(g,seat,side*.76,y+.21,i*.85+.14,.71,.1,.4)
     }
   }
   for(const y of [2.57,3.29,3.9])Q(f,body,0,y,0,10.1,.077,.078)
   if(gg){
     for(let i=-4.8;i<5;i+=.19)Q(f,trim,i,2.93,.01,.014,.66,.019)
   }else{
     // The loading lane shows silver side panels and two horizontal cables.
     Q(f,'#9b9895',0,2.87,0,9.94,wrap?.37:.59,.054)
     if(wrap){
       Q(f,trim,0,1.61,.045,9.98,.018,.027)
       Q(f,body,0,1.29,.023,10.16,.056,.064)
       Q(f,'#342029',0,2.32,0,10.16,.065,.052)
     }
     for(const y of [3.46,3.69])Q(f,trim,0,y,0,9.98,.021,.024)
     Q(f,trim,0,1.36,0,9.98,.036,.042)
     for(const u of wrap?[-2.63,-1.38]:[-.92,.92])Q(f,rubber,u,.729,.012,1.09,.174,.062)
   }
   if(wrap&&side===1)boardingDecal(f,wrap==='giraffe')
   // Fit the name between the tandem axle and the illustrated tail.
   const position=gg?0:side*(wrap?2.72:2.61)
   placard(f,position,wrap?.938:.88,wrap?.069:.018,gg?4.48:wrap?1.26:2.51,gg?.48:wrap?.22:.38,null,[['San Diego Zoo',.54,.86,'#fff2d9']])
   Q(g,'#fef0be',side*.89,.84,5.21,.35,.19,.064)
   for(const y of [3.28,3.9])Q(g,body,0,y,5*side,2.53,.075,.073)
 }
 if(wrap){
   // Keep the rest of the zoo's random sequence independent of the riders.
   const saved=seed
   if(wrap==='orange')seed=117
   busRiders(g)
   seed=saved
 }
}
function cafeFront(v){
 const {span:w,name:label,sydney,offset,point,a:angle}=v
 const room=ZooVenues.build(v)
 if(label==='Lagoon Terrace')return terraceFront(room,w)
 if(label==='Zootique')return zootiqueFront(room,w)
 if(label==='Sandwich Company')return sandwichFront(room,w,v)
 const [x,z]=point(-offset,0)
 const g=group(scene,x,v.y,z,angle)
 const glaze='#223e3e',frame=sydney?'#225340':'#26695e',roof=sydney?'#923f32':'#662c31'
 const paint=sydney?'#ce8b37':'#b48b56',timber='#674128'
 // The shop's ochre side wall and dark masonry skirt face the approach
 // to red 8. The red awning sits above the teal shop entrance.
 if(!sydney){
   for(const s of [-1,1]){
     const face=group(g,s*(w/2+.016),0,-2.91,s*pi/2)
     Q(face,'#d49531',0,2.34,0,5.72,4.19,.072)
     Q(face,'#805c40',0,.203,.033,5.72,1.19,.084)
     Q(face,'#614434',0,.79,.077,5.81,.109,.121)
     Q(face,'#833635',0,4.44,.094,5.89,.148,.23)
   }
   Q(g,'#d49531',0,3.654,.054,w,1.58,.077)
 }
 const bays=sydney?4:w>13?5:3
 for(let i=0;i<bays;i++){
   const dx=(i+.5-bays/2)*w/bays,bw=w/bays-.38
   if(Math.abs(dx-offset)<.1)continue
   Q(g,frame,dx,1.58,.042,bw,2.77,.17)
   Q(g,glaze,dx,1.69,.136,bw-.18,2.2,.09)
   for(const sx of [-1,0,1])Q(g,frame,dx+bw*.32*sx,1.7,.205,.066,2.26,.09)
   Q(g,timber,dx,1.02,.23,bw+.12,.128,.53)
   Q(g,'#e6cea0',dx,2.54,.19,bw-.1,.055,.03)
   for(let k=-2;k<=2;k++)Q(g,frame,dx+bw*.184*k,.31,.2,bw*.17,1.17,.14)
   L(g,'#394d3c',[dx,3.63,1.1],[dx,3.05,1.1],.018)
   B(g,'#efce89',dx,3.09,1.1,.13,.21,.13,rod)
 }
 for(let i=0;i<=bays;i++){
   const dx=(i/bays-.5)*w
   Q(g,frame,dx,1.31,1.62,.17,4.84,.17)
   L(g,frame,[dx,2.45,1.62],[dx,3.96,0],.1)
   const a=g.localToWorld(new V(dx,0,1.62))
   EarthMotion.addPackSolid(trailSolids,a.x,a.z,.14,a.y-1,a.y+3.6)
 }
 Q(g,roof,0,3.89,-.15,w+1.03,.21,5.37).rotation.x=.24
 Q(g,timber,0,3.23,2.38,w+1.17,.27,.21)
 for(let j=0;j<w+.8;j+=.26)Q(g,roof,j-w*.5-.4,4.02,-.17,.033,.063,5.37).rotation.x=.24
 if(sydney){
   // Two narrow ochre peaks face the approach from Front Street.
   // Only the first bears a teal plaque. Its small lettering is unresolved.
   if(angle>0)SydneyCourt.gables(g,w,paint,roof)
   else Q(g,roof,0,4.48,-3,w,.16,5.77)
 }else{
   Q(g,'#473928',0,3.51,2.43,5.32,.92,.22)
   placard(g,0,3.51,2.56,5.18,.85,'#1d3836',[[label,.5,.66,'#fbd585','bold italic']])
 }
}
// HG 04:38–04:42, just beyond the low edging on the Outback path.
// The post group is fitted to the path edges. Use colour bands and a few
// simple shapes without reproducing the artwork on the painted poles.
function outbackPosts(){
 const colors=['#9b4d38','#325687','#cc8a3c','#7b3136','#dcb883']
 for(const [i,[x,z,h]] of [[164.86,97.34,3.3],[164.42,96.31,3.51],[164.45,95.28,4.08],
   [165.7,94.59,3.68],[165.92,93.71,2.94],[170.44,97.24,3.63]].entries()){
   const y=H(x,z),g=group(scene,x,y,z,-.45)
   B(g,i===5?'#eadcc7':colors[i],0,h/2-.09,0,.163,h+.18,.163,rod)
   EarthMotion.addPackSolid(trailSolids,x,z,.171,y-.32,y+h)
   if(i===5){
     for(const Y of [1.23,3.46])B(g,'#82403b',0,Y,0,.17,.057,.17,rod)
     const title=group(g,0,2.32,.163)
     title.rotation.z=pi/2
     placard(title,0,0,.012,1.92,.31,'#e8dcc4',[['AUSTRALIAN',.24,.486,'#792141'],['OUTBACK',.76,.5,'#a43654']])
     continue
   }
   for(let j=0;j<6;j++){
     const level=h*(j+.55)/6
     B(g,colors[(j+i+2)%5],0,level,0,.167,.262,.167,rod)
     for(const k of [-1,1])B(g,'#f5dfb8',0,level+k*.17,0,.171,.039,.171,rod)
     B(g,'#eab55c',0,level,.167,.087,.087,.017)
   }
 }
}
// HG 04:45–05:43. The visitor rail already follows the path. Fit a net
// and low stone feeding ledge on the other side. The footprint, species
// positions and spacing are estimates from the edited walk.
function outbackBirds(){
 const p=[[169.4,80],[164.8,80],[164.8,65],[169.4,65]],net=[]
 const roof=Math.max(...p.map(a=>H(...a)))+4.7
 for(let i=0;i<4;i++){
   const [x,z]=p[i],[u,v]=p[(i+1)%4],a=H(x,z)-.1,b=H(u,v)-.1
   L(scene,'#393736',[x,a,z],[x,roof,z],.069)
   L(scene,'#393736',[x,roof,z],[u,roof,v],.045)
   net.push(x,a,z,u,b,v,u,roof,v,x,a,z,u,roof,v,x,roof,z,x,roof,z,u,roof,v,167,roof+.8,72.5)
   EarthMotion.wall(trailSolids,x,z,u,v,Math.min(a,b),roof)
 }
 northNet(p,net,true)
 const branches=[]
 for(const [z,kind] of [[68,'crested'],[72.5,'wompoo'],[77,'gouldian']]){
   const y=H(169.4,z)
   L(scene,'#363330',[169.4,y-.33,z],[169.4,roof,z],.053)
   const g=group(scene,167.6,H(167.6,z),z,pi/2)
   for(let i=0;i<9;i++){
     const a=i*2.4,r=.47*Math.sqrt(i)
     B(g,i%2?'#887a69':'#aa9c8b',r*S(a),.08+.051*S(i),r*.56*C(a),.51,.29,.47)
   }
   B(g,'#a1a394',0,.385,0,.187,.078,.187,rod)
   B(g,'#554634',0,.425,0,.17,.015,.17,rod)
   L(g,'#705041',[-1.5,.05,-.71],[.21,1.69,-.46],.088)
   // Attach each level perch from the side so the thicker fork stays
   // clear of both feet. Its top follows the feeder's local ground.
   const r=kind==='gouldian'?.012:.022
   const fork=(offset,h,side)=>{
     L(g,'#654835',[.21,1.69,-.46],[offset+.29,h,side],.031)
     L(g,'#73553d',[offset-.34,h,side],[offset+.34,h,side],r)
     return [167.6+side,g.position.y+h+r,z-offset]
   }
   branches.push([kind,fork(.62,1.48,.81),fork(-.74,2.18,-1.49)])
 }
 AREA_HOOKS.push([167,73,()=>{
   for(const [kind,[x,y,z],other] of branches){
     actor(()=>{
       const bird=aviaryBird(x,y,z,pi/2,null,null,null,0,false,kind)
       bird.position.y+=.052*bird.scale.y
       return bird
     },g=>flitter(g,p,roof-.54,false,[other[0],other[1]+.052*g.scale.y,other[2]]))
   }
 }])
 const board=group(scene,170.09,H(170.09,76),76,pi/2)
 for(const s of [-1,1])L(board,'#603e29',[s*.67,-.19,0],[s*.67,1.13,0],.042)
 const display=group(board,0,1.12,0)
 display.rotation.x=-.795
 Q(display,'#73462f',0,0,0,2.17,.653,.082)
 for(const [i,[name,color]] of [['Gouldian finch','#459556'],['Wompoo fruit-dove','#70873b'],['Crested pigeon','#85857c']].entries()){
   const x=(i-1)*.698
   Q(display,'#f7ebd8',x,0,.052,.663,.548,.032)
   B(display,color,x,.056,.08,.143,.09,.012)
   B(display,i===0?'#b63e2f':'#706466',x+.106,.139,.08,.065,.063,.013)
   Q(display,'#b57840',x+.176,.128,.083,.063,.025,.012)
   B(display,'#182528',x+.127,.15,.095,.012)
   placard(display,x,-.162,.075,.634,.087,null,[[name,.5,.78,'#742632']])
 }
 const sign=group(scene,169.97,H(169.97,68),68,pi/2)
 L(sign,'#643b20',[0,-.21,-.081],[0,1.8,-.081],.063)
 Q(sign,'#8a5939',0,1.48,0,.811,1.095,.072)
 placard(sign,0,1.48,.045,.749,1.036,'#fff3d9',[
   ['WHY',.15,.093,'#9e3527'],['KOOKABURRA',.29,.084,'#9e3527'],
   ['SITS IN THE',.412,.073,'#953421'],['OLD GUM TREE',.515,.081,'#953421']])
 B(sign,'#876649',0,1.19,.062,.115,.128,.012)
 B(sign,'#ceac7c',.049,1.327,.071,.086,.086,.013)
 B(sign,'#132622',.075,1.34,.089,.015)
 Q(sign,'#303b3a',.16,1.308,.079,.134,.028,.014)
}
// The Tasmanian devil wall has two child-height windows separated by
// sculpted rock shelves (HG 06:09–06:23). Retain the working glass and
// contacts on the long edge of DEVIL_YARD and frame it on the public side.
function devilWindows(){
 const [x,z]=DEVIL_YARD[1],[u,v]=DEVIL_YARD[2],len=Math.hypot(u-x,v-z)
 const g=group(scene,(u+x)/2,(H(x,z)+H(u,v))/2,(z+v)/2,Math.atan2(z-v,u-x))
 const stone='#8c7b69',frame='#7c5438'
 for(const s of [-1,1]){
   const X=s*2.28
   Q(g,stone,X,.051,.209,2.31,1.19,.314)
   Q(g,stone,X,2.25,.188,2.38,1.31,.466)
   Q(g,stone,s*(len/2-.336),1.19,.133,.72,3.48,.517)
   for(const k of [-1,1])Q(g,frame,X+k*.994,1.098,.181,.131,1.169,.166)
   for(const h of [.598,1.605])Q(g,frame,X,h,.181,2.09,.158,.164)
 }
 Q(g,'#473f36',0,1.14,.197,2.54,3.46,.294)
 for(let i=0;i<7;i++){
   const y=.066+i*.451
   for(const s of [-1,1]){
     const wobble=.08*C(3*i)
     Q(g,i%2?'#978878':'#897768',s*.629+wobble,y,.341,1.26,.469,.455).rotation.z=.121*S(i+s)
   }
 }
 for(let i=0;i<10;i++)B(g,i%2?stone:'#786858',.778*i-3.47,2.762,.228,.708,.435+.15*S(i),.383)
 for(const [X,Y] of [[-.49,.36],[.675,.94],[-.05,1.486]]){
   B(g,'#443931',X,Y,.57,.386,.24,.072)
   B(g,'#433f33',X,Y-.16,.67,.39,.071,.18)
   const figure=group(g,X,Y-.061,.683,X<0?1.29:-.51)
   B(figure,'#434642',0,0,0,.096,.114,.19)
   B(figure,'#756c52',0,.087,.155,.106)
   B(figure,'#ae905a',0,.058,.24,.062,.045,.057)
   B(figure,'#282723',0,.069,.29,.031,.026,.019)
   for(const s of [-1,1]){
     B(figure,'#53544a',s*.074,.168,.146,.037,.054,.03)
     B(figure,'#221d1b',s*.057,.109,.241,.014)
   }
 }
 Q(g,'#74492d',-.923,1.58,.617,.611,.931,.061)
 placard(g,-.923,1.58,.653,.575,.89,'#fff2d5',[
   ['THE',.12,.105,'#9b4434'],['DEVIL’S',.285,.158,'#9b4434'],['IN THE',.435,.094,'#9b4434'],
   ['DETAILS',.573,.132,'#9b4434'],['Tasmanian devil',.846,.072,'#314236']])
 EarthMotion.addPackOBB(trailSolids,g.position.x,g.position.z,-g.rotation.y,-1.318,1.318,-.84,.18,g.position.y-.62,g.position.y+2.92)
}
function streetArchitecture(){
 outbackPosts()
 outbackBirds()
 devilWindows()
 pavilion(117,185.87,-.024,27.9,7.42,true)
 pavilion(147.24,114.91,-.271,20.54,6.42,false)
 // HG 03:58–04:06 shows two buses facing the entrance in this lane.
 tourBus(122.08,194.26,-.024,null,'giraffe')
 tourBus(122.39,181.11,-.024,null,'orange')
 tourBus(141.22,113.15,-.262)
 bake(scene)
 for(const v of ZooVenues.street)cafeFront(v)
 // Covered passage between the two concessions. The short passage is
 // public up to the gate (OSM 926024978). The closure style is estimated.
 const [[x,z],[u,v]]=data.paths[4][3],y=H(u,v),a=Math.atan2(x-u,z-v)
 const gate=group(scene,u,y,v,a),metal='#344944'
 Q(gate,'#766247',0,3.42,3.4,3.15,.25,7.5)
 for(let s of [-1,1]){
   L(gate,metal,[s*1.48,-.24,0],[s*1.48,3.36,0],.08)
   Q(gate,'#4c6959',s*.745,1,0,1.47,2,.08)
   for(let k=0;k<8;k++)Q(gate,'#607a67',s*(.105+k*.184),1,.054,.152,1.83,.035)
 }
 for(const h of [.13,1.89])Q(gate,metal,0,h,.073,3,.1,.05)
 EarthMotion.addPackOBB(trailSolids,u,v,-a,-1.6,1.6,-.05,.05,y-.35,y+2.05)
 SydneyCourt.build()
 bake(scene)
}


// Keep the taller arched mesh at the western feeding section. Its extent
// and wire spacing are estimates. The main viewing rail is much lower.
function giraffeRail(p){
 GiraffeView.build(p)
 const wire='#343537',iron='#474442',ps=[],uv=[],idx=[]
 let span=0
 {
   const [x,z]=p[3],[u,v]=p[4],length=Math.hypot(x-u,z-v)
   const n=Math.ceil(length/2.64)
   // HG walk at 41:31. A green canopy shades one end of the feeding
   // station. Only the section beside it has curved openings.
   const width=length*3/n,angle=Math.atan2(z-v,u-x)
   const bay=group(scene,x,H(x,z),z,angle)
   const roof=group(bay,width*.57,3.95,1.34)
   roof.rotation.x=.052
   Q(roof,'#246847',0,0,0,width*.73,.086,3.14)
   for(const side of [-1,1]){
     Q(roof,iron,0,-.052,side*1.53,width*.75,.074,.065)
     const post=width*.57+side*width*.34
     L(bay,iron,[post,-.3,.08],[post,3.98,.08],.05)
     L(bay,iron,[post,2.86,.08],[post,3.8,1.64],.039)
   }
   for(let i=-4;i<=4;i++)Q(roof,iron,i*width*.089,-.073,0,.042,.065,3.15)
   for(let k=0;k<n;k++){
     let last=null
     for(let step=0;step<=10;step++){
       const f=(k+step/10)/n,X=x+(u-x)*f,Z=z+(v-z)*f,y=H(X,Z)
       const crest=2.78-(k<3?.87*S(pi*step/10)**2:0)
       const ht=step===0||step===10?2.78:crest,pt=[X,y+ht,Z]
       const a=ps.length/3
       ps.push(X,y-.12,Z,...pt)
       uv.push(span*10,0,span*10,(ht+.12)*10)
       if(step===0){
         L(scene,iron,[X,y-.22,Z],pt,.064)
         B(scene,wire,X,y+ht,Z,.078,.061,.078)
       }else{
         idx.push(a-2,a-1,a+1,a-2,a+1,a)
         L(scene,wire,last,pt,.038)
       }
       last=pt
       if(step<10)span+=length/n/10
     }
     const X=x+(u-x)*k/n,Z=z+(v-z)*k/n,U=X+(u-x)/n,W=Z+(v-z)/n,Y=H(X,Z),D=H(U,W)
     for(const h of [.11,1.01,1.76]){
       L(scene,wire,[X,Y+h,Z],[U,D+h,W],h===1.76?.043:.023)
     }
     if(k>=3){
       const wall=group(scene,(X+U)/2,(Y+D)/2,(Z+W)/2,angle)
       Q(wall,'#c2a78d',0,.19,0,length/n+.01,.68,.23)
     }
     EarthMotion.wall(trailSolids,X,Z,U,W,Math.min(Y,D)-.3,Math.max(Y,D)+2.8,.06)
   }
 }
 if(!cpu){
   const geo=new T.BufferGeometry()
   geo.setAttribute('position',new T.Float32BufferAttribute(ps,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(idx)
   const mat=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,
     vertexShader:'varying vec2 meshUV;void main(){meshUV=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
     fragmentShader:`varying vec2 meshUV;
      void main(){
        vec2 width=max(fwidth(meshUV),vec2(.0001));
        vec2 wire=1.-smoothstep(vec2(.0),width*.83,abs(fract(meshUV-.5)-.5));
        float coverage=max(wire.x,wire.y)*clamp(.047/max(width.x,width.y),.0,.88);
        gl_FragColor=vec4(.135,.134,.106,coverage);
      }`})
   scene.add(new T.Mesh(geo,mat))
 }
 bake(scene)
}


// Planting masses estimated from the imagery and walk. Keep the visitor
// centerlines clear even at the nearest fork. Never seed from wall-clock time.
function visitorGardens(){
 // The welcome-board planter can cut across the right arrow and the
 // map itself. Keep low plants on the garden side of the printed panel.
 const board=ZooSigns.readable.find(p=>p.source==='welcome')
 for(const patch of patches){
   const [x,y,z,w,h]=patch,dx=x-board.x,dz=z-board.z
   if(Math.abs(dx)>5||Math.abs(dz)>5||y-h/2>H(x,z)+2.9)continue
   const f=dx*S(board.angle)+dz*C(board.angle)+w*.5
   if(f<=0||f>2.65||Math.abs(dx*C(board.angle)-dz*S(board.angle))>2.4+w*.5)continue
   patch[0]-=S(board.angle)*f;patch[2]-=C(board.angle)*f
 }
 let state=2497
 const random=()=>((state=state*16807%2147483647)/2147483647)
 const steel='#364b42',slat='#846547'
 function bank(x,z,u,v,w,depth,scale=1){
   const length=Math.hypot(u-x,v-z)
   for(let i=0;i<Math.ceil(length*depth);i++){
     const t=random(),X=x+(u-x)*t+w*(random()-.5),Z=z+(v-z)*t+w*(random()-.5)
     const foot=nearest(X,Z),height=(.84+random()*1.18)*scale
     if(foot.d<foot.s.width*.5+.45||inside(X,Z,data.water[0][0]))continue
     const Y=H(X,Z)
     patches.push([X,Y+height*.42,Z,height*(1+random()*.56),height,6+(i%2)])
     if(i%3===0)patches.push([X,Y+height*.84,Z,height*1.66,height*1.23,i%4])
     if(i%9===1&&height>1.25)patches.push([X,Y+height*.85,Z,height*2.05,height*1.69,4+i%2])
   }
 }
 function palm(x,z,h,radius,trunk='#856345'){
   const y=H(x,z),dx=(random()-.5)*1.54,dz=(random()-.5)*1.25
   const q=nearest(x,z)
   if(q.d<q.s.width*.5+.22)return
   if(!ZooVenues.planted(x,z))return
   EarthMotion.addPackSolid(trailSolids,x,z,.24,y-.3,y+h)
   L(scene,trunk,[x,y-.24,z],[x+dx,y+h,z+dz],1,new T.CylinderGeometry(.17,.29,1,8))
   B(scene,'#634b2f',x+dx,y+h-.39,z+dz,.405,.69,.397)
   patches.push([x+dx,y+h,z+dz,radius*2.2,radius*1.95,4+Math.round(random())])
   patches.push([x+dx,y+h+.51,z+dz,radius*1.52,radius*1.38,4+Math.round(random())])
 }
 function bench(x,z,a){
   const g=group(scene,x,H(x,z),z,a)
   for(let i=0;i<5;i++)Q(g,slat,0,.47,.11*i-.22,1.96,.061,.094)
   for(let i=0;i<4;i++)Q(g,slat,0,.61+.107*i,-.24-.017*i,1.96,.092,.059)
   for(let s of [-.76,.76]){
     L(g,steel,[s,-.12,.19],[s,.46,.19],.038)
     L(g,steel,[s,-.13,-.18],[s,.96,-.31],.04)
     Q(g,steel,s,.409,0,.092,.073,.57)
   }
   EarthMotion.addPackOBB(trailSolids,x,z,-a,-1,1,-.29,.34,g.position.y-.18,g.position.y+1.04)
   globalThis.ZooHands?.bench?.(x,z,a)
 }
 // Backdrop along the pergola and entrance court
 for(const p of [[154,230,11,4],[161,233,9,4],[155,264,10,3],[161,268,8,4],[152,275,12,4],
  [113,243,10.7,4],[119,233,8,4],[110,239,11,3.9],[101,240,15,5]])palm(...p)
 bank(161,213,155,245,6,4.1,1.47);bank(157,264,174,282,9,3.8,1.7)
 bank(110,246,87,242,7,4,1.6);bank(114,253,103,257,3.8,3.2,1.33)
 bank(107,240,112,222,6,4.8,1.45);bank(186,215,194,226,4,3.1)
 bank(108,258,125,268,3.5,3)
 for(const [x,z] of [[133,245],[130,221],[133,226],[116,239]]){
   bank(x-.91,z-1,x+.95,z+1,1.3,7,.68)
   if(!ZooVenues.planted(x,z))continue
   B(scene,'#5a4832',x,H(x,z)-.05,z,1.26,.16,1.24,new T.CylinderGeometry(1,1,1,14))
 }
 bake(scene)
 // The bus stops, water and shaded planting between Upper Center and Front
 bank(137,205,150,210,7,4.3,1.4);bank(131,179,153,174,5,4.3,1.3)
 bank(131.2,185,131.5,198,1.1,3,.72);bank(140,174,124,143,6,4.6,1.75)
 bank(129,147,111,163,8,4.3,1.75);bank(168,141,163,102,8,4.3,1.43)
 for(const p of [[136,202,8.8,4],[132,173,9,3.8],[146,178,8,4.5],[140,173,11.6,5],
   [142,137,11,4],[163,125,12,4],[162,118,9.6,3]])palm(...p)
 bench(132.83,209.24,-1.45);bench(138.46,135.74,1.04)
 const pond=data.water[0][0]
 for(let i=1;i<pond.length;i++){
   const [x,z]=pond[i-1],[u,v]=pond[i]
   if(x>143||z<179)continue
   const y=H(x,z),h=H(u,v)
   if(nearest(x,z).d<2||nearest(u,v).d<2)continue
   L(scene,steel,[x,y-.36,z],[x,y+.98,z],.052)
   for(let level of [.39,.67,.96])L(scene,level===.96?slat:steel,[x,y+level,z],[u,h+level,v],level===.96?.054:.024)
   EarthMotion.wall(trailSolids,x,z,u,v,Math.min(y,h)-.35,Math.max(y,h)+.98,.06)
 }
 bake(scene)
 const vergeStart=patches.length
 bank(172,112,182,49,8,3.2,1.4);bank(157,102,162,22,9,3.3,1.52)
 // Keep low groundcover across the sight lines from the wombat
 // glass and devil windows. Trim after seeding so later beds keep
 // their random sequence. Include overhanging leaves in each test.
 const outbackStart=patches.length
 bank(193,43,184,1,6,3.8,1.6);bank(173,8,171,29,4,3.7,1.36)
 bank(179,-9,161,-12,4,3.2,1.32)
 for(let i=outbackStart;i<patches.length;i++){
   const q=patches[i],[x,,z,w,h]=q,r=.52*w,d=x-181
   const wombat=d+r>0&&d-r<9&&z+r>3.65-.1*d&&z-r<4.4+.65*d
   const devil=z<-4&&z>-10.4&&Math.abs(x-(179.7+.72*(z+2.1)))<1.2+r
   if(!wombat&&!devil)continue
   const height=Math.min(.14,h*.08)
   q[1]=H(x,z)+.42*height;q[3]=height*w/h;q[4]=height
 }
 bank(143,13,151,26,5,4.3,1.44);bank(142,21,141,57,6,3.1,1.12)
 for(const p of [[142.54,1.99,12.3,5,'#999386'],[134,12,13,4.5],[134,6,11,4.89],[131.5,-1.4,10.4,4.23],
  [118,19,13.6,5.1],[105,7,10.8,4],[105,2,14.3,5],[100,-4,13,4.2],[161,9,12.64,4.36],
  [141,-23,10,4],[135,-21,11,4],[128,-26,14,4]])palm(...p)
 bank(103,4,114,-7,4,3.5,.7);bank(135,-26,151,-25,4,3.5,1.27)
 bank(87,17,96,10,2.3,3.5,.96);bank(72,27,78,43,3.1,3.6,1.42)
 bank(39,58,75,41,6,4,1.19);bank(45,97,73,89,5,4.6,1.64)
 bank(25,97,32,84,4,3.6,1.33)
 bake(scene)
 // Planting by Front St. signs, the lamp and yellow hydrant beside 8.
 // Keep these additions last so the existing garden seed stays stable.
 bank(128,238,122,223,3.3,5,.75);bank(137,233,132,222,2.5,5,1.06)
 bank(159,132,158,123,2.4,6,.88);bank(164,129,161,121,4.2,4,1.44)
 bank(144.9,-3,145.6,1,1.55,7,.55);bank(144,1,144,9,3,4.5,1.07)
 bank(127,-74,132,-46,5,4.1,1.5);bank(115,-60,115,-72,3.2,4,1.2)
 bank(116,-80,133,-82,4.5,5.4,1.54)
 for(const p of [[121.6,226,11.8,4],[137,229,10.9,4],[159,123,9.1,4.1],
   [144.03,-1.36,11.8,4.3,'#a49e91'],[143.38,.19,10.1,4.1,'#8e8778'],[125,-80,9.1,3.8]])palm(...p)
 // In the filmed approach, the straight trunk row opposite the hedge
 // gives way to taller understory and deep shade above the shopfront.
 bank(132.5,193.6,133.7,181,1.6,4.4,1.48)
 bank(157.1,104.3,166.7,83,2.3,4,1.36)
 bank(168.5,109,176,90,2.8,4.5,1.56)
 if(typeof ZooPathVerges!=='undefined')ZooPathVerges.trim(patches,vergeStart)
 bank(121.8,227.2,121.6,214.6,1.1,3.4,1.58)
 for(const [x,z,h] of [[132,186,6.5],[132.7,191,7.7],[163,95,7.2],[171.7,98,8.3],[175.28,92,7.1]]){
   const q=nearest(x,z)
   if(q.d<q.s.width*.5+.34)continue
   const y=H(x,z)
   L(scene,'#71503c',[x,y-.28,z],[x-.7,y+h,z-.53],1,new T.CylinderGeometry(.13,.325,1,8))
   EarthMotion.addPackSolid(trailSolids,x,z,.326,y-.28,y+h)
   for(let k=-1;k<2;k++){
     L(scene,'#70553c',[x-.38,y+h*.47,z-.24],[x+k*2.38,y+h-.38,z+1],.106)
     patches.push([x+k*2.38,y+h,z+1,7.7,5.74,k+1])
   }
 }
 const gold='#e3ac1b'
 // HG 03:51–04:08. Repeated slim palms in the hedge lining the bus bay.
 for(const z of [199.1,186.67,180.9,174.7,168.5,162.4])palm(124.99,z,11.4+.85*S(z),4.16,'#aba497')
 for(const [x,z] of [[125.1,183.2],[125.38,175.6]]){
   const y=H(x,z)
   B(scene,steel,x,y+.5,z,.085,1.05,.085,rod)
   for(let i=0;i<4;i++)B(scene,'#202c2a',x,y+.912+i*.041,z,.113,.026,.113,rod)
   B(scene,steel,x,y+1.06,z,.114,.094,.114)
   EarthMotion.addPackSolid(trailSolids,x,z,.12,y-.25,y+1.15)
 }
 // A low overhanging branch frames the start of the approach (03:50).
 L(scene,'#645141',[132.44,H(132.7,191)+2.7,190.82],[129.48,H(129.48,195)+4.11,195],.195,cone)
 for(let i=0;i<5;i++)patches.push([130+.53*i,H(130,194)+4.71,194+i*1.22,5.6,3.3,i%4])
 // The low canopy hooks out from the pond side above the pedestrian lane.
 for(const [z,h] of [[201,4.16],[197,4.63],[190,5.55],[179,5.1],[170,5.45]]){
   const y=H(132,z)
   // Branches on the two surveyed trunks only. Keep their ends inside the crowns.
   if(z===197||z===190){
     const [x0,z0]=z===197?[132.7,191]:[132,186]
     const start=[x0-.31,H(x0,z0)+3.21,z0-.22],bend=[131,y+h-.51,z-1.7]
     L(scene,'#685443',start,bend,.142)
     L(scene,'#685443',bend,[129.52,y+h,z],.112,cone)
   }
   for(let j=0;j<4;j++)patches.push([128.9+j*.96,y+h+.3*S(j),z+.92*C(2*j),4.64,2.28,j])
 }
 // HG 06:37. The palms, lamp and hydrant share the narrow island
 // between the public footway and Upper Center Street.
 for(const [x,z,lamp] of [[144.65,-2.57,true],[145.12,-3.14,false]]){
   const y=H(x,z),g=group(scene,x,y,z)
   EarthMotion.addPackSolid(trailSolids,x,z,.16,y-.3,y+(lamp?4.1:.76))
   if(lamp){
     B(g,steel,0,1.74,0,.061,3.65,.061,rod)
     B(g,steel,0,.31,0,.135,.74,.135,rod)
     B(g,steel,0,3.51,0,.172,.19,.172,rod)
     B(g,'#f2efda',0,3.79,0,.215,.26,.215,round)
   }else{
     B(g,gold,0,.32,0,.138,.81,.138,rod)
     for(const a of [.09,.61,.7])B(g,gold,0,a,0,.166,.049,.166,rod)
     B(g,gold,0,.727,0,.151,.12,.151)
     L(g,gold,[-.21,.45,0],[.21,.45,0],.1)
     L(g,gold,[0,.41,0],[0,.41,.227],.12)
   }
 }
 bake(scene)
}

// The Reptile House (WPA, finished 1937): a long, low Spanish Colonial Revival
// building with an open arcade of round arches under a red clay-tile roof and a
// taller entrance pavilion with one big arch and a curved parapet in the middle,
// from the Zoo's 1936 construction photo. Terrariums set into the arcade's back
// wall, the arcade depth, the heights and the planter's length are estimates.
function reptileHouse([p,roofY,c]){
 const stucco='#ecdfc2',trim='#cdb994',tile='#b5543a',tileDark='#8f3f2c',shade='#6b5a48',glass='#3f6d52'
 const A=p[4],Bp=p[0],ux=(Bp[0]-A[0]),uz=(Bp[1]-A[1]),len=Math.hypot(ux,uz),u=[ux/len,uz/len],n=[u[1],-u[0]]
 const deep=3.4,half=len/2,mid=[(A[0]+Bp[0])/2,(A[1]+Bp[1])/2]
 // The building's own body steps back behind the arcade; the old notch at the door is filled by the pavilion.
 const body=[[Bp[0]-n[0]*deep,Bp[1]-n[1]*deep],[A[0]-n[0]*deep,A[1]-n[1]*deep],...p.slice(5,-1),[Bp[0]-n[0]*deep,Bp[1]-n[1]*deep]]
 block([body,roofY,c,false])
 const W=(x,z)=>[mid[0]-u[0]*x+n[0]*z,mid[1]-u[1]*x+n[1]*z]
 const g=group(scene,mid[0],0,mid[1],Math.atan2(n[0],n[1]))
 const ground=x=>H(...W(x,1.2))
 const eave=Math.max(ground(-half),ground(half))+3.55
 // a wall face with round-arched openings cut through it, extruded toward the path
 const arched=(x0,x1,top,holes,z0,d,col=stucco)=>{
   const lo=Math.min(ground(x0),ground(x1),...holes.map(h=>ground(h[0])))-.7,sh=new T.Shape()
   if(typeof top==='function'){const n=24;sh.moveTo(x0,lo);for(let j=0;j<=n;j++){const x=x0+(x1-x0)*j/n;sh.lineTo(x,top(x))};sh.lineTo(x1,lo)}
   else{sh.moveTo(x0,lo);sh.lineTo(x0,top);sh.lineTo(x1,top);sh.lineTo(x1,lo)}
   sh.lineTo(x0,lo)
   for(const [cx,w,spring] of holes){const y=ground(cx)+.02,r=w/2,h=new T.Path();h.moveTo(cx-r,y);h.lineTo(cx+r,y);h.lineTo(cx+r,spring);h.absarc(cx,spring,r,0,Math.PI,false);h.lineTo(cx-r,y);sh.holes.push(h)}
   add(g,new T.ExtrudeGeometry(sh,{depth:d,bevelEnabled:false,curveSegments:14}),col,0,0,z0,1,1,1)
 }
 const solid=(x,w,top)=>{const [wx,wz]=W(x,0);EarthMotion.addPackSolid(trailSolids,wx,wz,w*.55,ground(x)-.5,top)}
 const pav=3.7,bays=5,pitch=(half-pav)/bays,open=pitch-.82
 for(const side of [-1,1]){
   const holes=[]
   for(let k=0;k<bays;k++){const x=side*(pav+(k+.5)*pitch);holes.push([x,open,eave-.7-open/2])}
   arched(Math.min(side*pav,side*(half+.5)),Math.max(side*pav,side*(half+.5)),eave,holes,-.3,.6)
   for(let k=0;k<=bays;k++){const x=side*(pav+k*pitch);solid(x,.82,eave);Q(g,trim,x,ground(x)+.2,0,.92,.4,.72)}
   for(let k=0;k<bays;k++){
     const x=side*(pav+(k+.5)*pitch),y=ground(x)
     // terrarium window in the back wall, a branch and a rock inside
     Q(g,'#4d3b2c',x,y+1.45,-deep+.05,2.1,1.45,.12)
     Q(g,glass,x,y+1.45,-deep+.12,1.86,1.22,.04)
     L(g,'#6b4b2e',[x-.7,y+1,-deep+.15],[x+.6,y+1.7,-deep+.15],.05)
     B(g,'#8d8574',x+.45,y+.95,-deep+.15,.28,.16,.06)
     placard(g,x,y+2.35,-deep+.13,1.2,.22,'#3a2c20',[[['Lizards','Snakes','Turtles','Frogs','Geckos'][k],.52,.62,'#f3e6c4']])
     // the arcade floor and ceiling
     Q(g,'#cdbfa3',x,y+.02,-deep/2,pitch,.06,deep)
     Q(g,shade,x,eave-.12,-deep/2,pitch,.12,deep)
   }
   // the clay-tile roof sloping up from the arcade eave to the ridge over the front rooms
   const x0=side*pav,x1=side*(half+.5),cx=(x0+x1)/2,w=Math.abs(x1-x0)+.6,run=deep+4.5,rise=1.7,sl=Math.hypot(run,rise),ang=Math.atan2(rise,run)
   const roof=Q(g,tile,cx,eave+rise/2+.1,.5-run/2,w,.14,sl);roof.rotation.x=ang
   for(let x=Math.min(x0,x1)+.15;x<Math.max(x0,x1)+.3;x+=.36)L(g,tileDark,[x,eave+.24,.55],[x,eave+rise+.24,.55-run],.09)
   Q(g,tileDark,cx,eave+.1,.62,w,.16,.24)
 }
 // the entrance pavilion: taller, one big round arch and a curved (shaped) parapet with a tile cap
 const y0=ground(0),ph=eave+2.1,crest=x=>ph+.15+.9*Math.cos(Math.min(1,Math.abs(x)/2.7)*Math.PI/2)-(Math.abs(x)>2.7?.35:0)
 arched(-pav,pav,crest,[[0,4.4,y0+2.5]],-.3,1.1)
 for(const s of [-1,1])solid(s*(pav-.55),1.4,ph)
 for(let j=0;j<=14;j++){const x=-pav+j*pav*2/14;Q(g,tileDark,x,crest(x)+.06,.25,.56,.12,1.22)}
 Q(g,'#2f2a24',0,y0+2.9,-1.4,4.6,5.8,.1);Q(g,'#3b342c',0,y0+4.75,-.85,4.6,.1,1.2)
 for(const s of [-1,1]){Q(g,'#5a4330',s*.66,y0+1.2,-1.3,1.25,2.4,.1);Q(g,'#9fb8b0',s*.66,y0+1.55,-1.24,.8,1.3,.03)}
 Q(g,'#cdbfa3',0,y0+.02,-.4,4.4,.06,3)
 EarthMotion.wall(trailSolids,...W(-2.2,-1.35),...W(2.2,-1.35),y0-.5,ph)
 placard(g,0,ph-.55,.83,4.2,.5,null,[['REPTILE HOUSE',.5,.72,'#5b3a24']])
 // the low stone planter wall in front of the north wing, with succulents
 const pl=[pav+1,half-2]
 for(let x=pl[0];x<pl[1];x+=.5){const y=ground(x);Q(g,'#a49380',x,y+.3,2.6,.52,.62,.3);Q(g,'#a49380',x,y+.3,4.1,.52,.62,.3);Q(g,'#6d5c40',x,y+.5,3.35,.52,.1,1.2)
   if(Math.round(x*2)%3===0)B(g,leaf[Math.round(x*2)%5],x,y+.85,3.35,.5,.42,.5)}
 const [pa,pb]=[W(pl[0],2.6),W(pl[1],2.6)],[pc,pd]=[W(pl[0],4.1),W(pl[1],4.1)]
 EarthMotion.wall(trailSolids,...pa,...pb,ground(pl[0])-.5,ground(pl[0])+.7);EarthMotion.wall(trailSolids,...pc,...pd,ground(pl[0])-.5,ground(pl[0])+.7)
}

// Front Street. See docs/zoo/venues.md for the storefront photographs.
// Geometric panels and typography are drawn locally.
function zootiqueFront(g,w){
 const cream='#e6dfba',ink='#40353a'
 for(let side of [-1,1]){
   for(let k=0;k<17;k++){
     const u=side*(w/4+.93)
     Q(g,k%3?'#d5d0ab':'#cdc9a5',u,.123+k*.25,.064,w/2-1.86,.241,.065)
     for(let j=.21+(k%2)*.22;j<w/2-1.9;j+=.47)
       Q(g,'#aaa788',side*(1.86+j),.123+k*.25,.099,.011,.241,.01)
   }
   Q(g,cream,side*1.86,1.32,.34,.18,2.68,.24)
 }
 Q(g,'#e1d6bb',0,4.28,.46,w+.2,.24,1.36)
 Q(g,ink,0,3.13,.28,5.84,1.4,.28)
 Q(g,'#db6535',0,3.13,.437,2.82,1.02,.056)
 placard(g,0,3.16,.48,2.73,.83,null,[['ZOOTIQUE',.51,.62,'#fff8df']])
 for(const side of [-1,1]){
   for(let i=0;i<2;i++)for(let j=0;j<2;j++){
     const x=side*(1.81+.74*i),y=2.78+.7*j
     Q(g,['#36826e','#b94455','#426ba7','#a681bb'][i+j*2],x,y,.44,.735,.694,.068)
     B(g,[cream,'#f5af58','#e3784a','#7fd6ce'][i+j*2],x,y,.492,.278,.279,.025,round)
     for(const s of [-1,1])B(g,ink,x+s*.11,y+.04,.521,.03,.038,.015)
     Q(g,ink,x,y-.083,.523,.071,.071,.01).rotation.z=pi/4
   }
 }
 for(let i=-2;i<=2;i++){
   B(g,ink,i*1.22,3.96,.92,.113,.307,.113,rod)
   B(g,'#ffeabc',i*1.22,3.80,.92,.094,.025,.094,rod)
 }
 for(let j=0;j<3;j++)for(let i=-5;i<5;i++)
   Q(g,(i+j)%3?'#b87358':'#985d48',i*.424+.212,-.014,.16+.31*j,.414,.043,.302)
}
function sandwichFront(g,w,v){
 const metal='#384843',steel='#929c92',aqua='#5eabae'
 Q(g,metal,0,4.32,0,w+.22,.28,1.1)
 for(const s of [-1,1]){
   const x=s*(w/4+.59),span=w/2-1.18
   Q(g,metal,x,1.69,.12,span,2.06,.17)
   for(let j=0;j<5;j++){
     const u=x+(j-2)*span/5
     Q(g,j%2?'#48706d':'#426662',u,1.69,.217,span/5-.061,1.93,.027)
     Q(g,'#71928c',u,2.43,.24,span/5-.061,.19,.025)
   }
   Q(g,aqua,x,2.93,.65,span,.16,1.62).rotation.x=.35
   Q(g,'#447b7c',x,2.61,1.38,span,.15,.08)
   // Open, aluminium-framed glass doors folded back against the windows.
   const leaf=group(g,s*1.19,0,.24,s*.22)
   for(const u of [0,s*.91])Q(leaf,metal,u,1.23,0,.058,2.44,.071)
   for(const h of [.12,1.05,2.41])Q(leaf,metal,s*.455,h,0,.92,.084,.071)
   Q(leaf,steel,s*.79,1.13,.079,.028,.39,.03)
   if(!cpu){
     const pane=new T.Mesh(new T.PlaneGeometry(.87,2.26),new T.MeshLambertMaterial({
       color:'#8ed4d6',transparent:true,opacity:.42,side:T.DoubleSide,depthWrite:false}))
     pane.position.set(s*.455,1.25,0);leaf.add(pane)
   }
   // The two low cable rails stop short of the cross street.
   let last
   for(let j=0;j<=4;j++){
     const t=.48+j*1.21,u=s*(1.28+.028*t*t)+.21*S(t)
     const [x,z]=v.point(u,t),y=H(x,z)
     L(scene,steel,[x,y-.1,z],[x,y+.99,z],.032)
     if(last){
       const [a,b,h]=last
       EarthMotion.wall(trailSolids,a,b,x,z,y-.2,y+1,.04)
       for(const k of [.22,.42,.62,.82,.99])L(scene,steel,[a,h+k,b],[x,y+k,z],k===.99?.032:.011)
     }
     last=[x,z,y]
     if(s===-1)for(let k=0;k<3;k++){
       const [X,Z]=v.point(u-.54,t-k*.36)
       B(scene,['#6b873a','#58722d','#435b24'][k],X,H(X,Z)+.42,Z,.5,.59+.08*C(j+k),.56)
     }
   }
   L(g,metal,[s*1.75,-.4,5.31],[s*1.75,3.11,5.31],.066)
   EarthMotion.addPackSolid(trailSolids,...v.point(s*1.75,5.31),.08,v.y-.6,v.y+3.14)
 }
 B(g,'#b27c43',0,2.99,5.31,2.56,.81,.124,round)
 B(g,'#382931',0,2.99,5.38,2.47,.755,.116,round)
 placard(g,0,3.17,5.514,4,.83,null,[['Sandwich',.48,.89,'#ffdb79','bold italic']])
 Q(g,'#99302e',0,2.66,5.49,2.26,.31,.05)
 placard(g,0,2.66,5.525,2.1,.32,null,[['C O M P A N Y',.53,.73,'#ffdf8c']])
}
function terraceFront(g,w){
 const shade='#434549'
 Q(g,shade,0,2.92,1.06,w+.12,.13,2.45).rotation.x=.1
 Q(g,shade,0,2.75,2.25,w+.2,.26,.15)
 Q(g,'#533f33',0,3.81,.14,w,.8,.14)
 for(let x=-w*.5;x<w*.5;x+=.128)Q(g,'#ad8765',x,3.91,.25,.084,1.25,.136)
 B(g,shade,0,2.82,2.23,1.44,.76,.081,round)
 Q(g,shade,0,2.78,2.3,2.24,.28,.07)
 placard(g,0,3.028,2.348,2.23,.74,null,[
   ['Lagoon',.29,.47,'#fff6dd','bold italic'],['Terrace',.75,.47,'#fff6dd','bold italic']])
}
