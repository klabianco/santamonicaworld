// Plaza level, McKinney Family Spineless Marvels. The entry frame is
// registered to map block 82. Gallery dimensions and display placement
// are estimates based on the Zoo's tour (tOR4Tbl1NCY) and Basecamp notes.
// This route returns through the same doorway. No connection is assumed
// to the separate lower exhibits.
const Spineless=(()=>{
 const a=Math.atan2(1.75,16.07)+Math.PI/2,c=Math.cos(a),s=Math.sin(a)
 const x=188.28-c*3.3,z=433.68+s*3.3,y=87.35
 const room={name:'Spineless Marvels',y}
 const point=(u,t)=>[x+c*u+s*t,z-s*u+c*t]
 const across=(X,Z)=>(X-x)*c-(Z-z)*s
 const out=(X,Z)=>(X-x)*s+(Z-z)*c
 function at(X,Z,pad=0){
   const u=across(X,Z),t=out(X,Z)
   if(u>=-8.47-pad&&u<=2.13+pad&&t>=-16-pad&&t<=pad)return room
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
   const [p,h]=data.blocks[82]
   for(let i=0;i<p.length-1;i++)if(i!==7)EarthMotion.wall(trailSolids,...p[i],...p[i+1],y-9,h)
   for(const [u,t,v,k] of [[-12.87,0,-1.1,0],[1.1,0,3.3,0],[-8.47,0,-8.47,-16],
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
   actor(()=>{
     const doors=group(scene,x,y,z,a)
     for(const side of [-1,1])limb(doors,.55*side,0,.32,p=>{
       if(cpu)Q(p,'#334d51',0,1.35,0,1.08,2.65,.04)
       else {
         const glass=new T.Mesh(new T.BoxGeometry(1.08,2.65,.034),new T.MeshPhongMaterial({
           color:0x213c3f,specular:0x9aaeb3,transparent:true,opacity:.64,depthWrite:false}))
         glass.position.y=1.35
         p.add(glass)
       }
       for(const u of [-.52,.52])Q(p,frame,u,1.35,0,.065,2.68,.08)
       for(const h of [.08,2.62])Q(p,frame,0,h,0,1.1,.09,.08)
       for(const h of [1.01,1.123])Q(p,'#78928d',0,h,.024,1.05,.025,.007)
       B(p,'#dbe5cf',0,1.36,.028,.074,.074,.009)
     })
     return doors
   },doors=>()=>{
     const {x:X,z:Z}=lifeCam.position
     // Tie travel to distance on both sides so even a fast walker clears the leaves.
     const slide=Math.max(0,Math.min(1,(4.6-Math.hypot(X-x,Z-z))/2))
     doors.children.forEach((p,i)=>p.position.x=(i?1:-1)*(.55+1.12*slide))
   })
 }
 function flyover(g,first){
   // The meadow goes up both walls and curves overhead. Keep the
   // projected monarchs above the visitors' heads.
   for(const side of [-1,1]){
     const wall=side<0?-8.47:2.13
     Q(g,'#32695d',wall,1.06,-8,.1,2.22,16)
     for(let i=0;i<8;i++){
       const angle=(i+.5)*pi/16
       Q(g,['#4d9471','#72af98','#84bcbd','#79bac7','#6db2c6','#62a9c6','#579aba','#548eb3'][i],
         -3.17+side*5.3*C(angle),2.12+3.5*S(angle),-8,.13,Math.hypot(5.3*S(angle),3.5*C(angle))*pi/16+.03,16)
         .rotation.z=side*Math.atan2(5.3*S(angle),3.5*C(angle))
     }
     for(let i=0;i<50;i++){
       const u=wall-side*.1,t=-.27-i*.31,h=1+.87*S(i*2.2)+.24*C(i*.6)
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
   // The film does not show inside. Keep the existing gallery and improve
   // its projection surround, case depth and the readability of each display.
   for(let i=1;i<16;i++)Q(g,'#364943',-3.17,.021,-i,10.6,.002,.015)
   for(let i=0;i<7;i++)Q(g,'#364943',-7.67+i*1.5,.021,-8,.013,.002,16)
   for(const u of [-8.24,1.90]){
     Q(g,'#203c37',u,.079,-7.43,.24,.164,14.9)
     Q(g,'#dce595',u,.169,-7.43,.055,.013,14.9)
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
 function build([p]){
   const first=!indexedBlocks.has(p);indexedBlocks.add(p)
   // Keep the public side just above the curved exhibit ceiling.
   const h=y+5.91
   roof(p,h,[65,94,77])
   for(let i=0;i<p.length-1;i++){
     if(i===7)continue
     const [X,Z]=p[i],[U,V]=p[i+1]
     Q(scene,i===6||i===5?'#294c3a':'#658578',(X+U)/2,h-10,(Z+V)/2,Math.hypot(U-X,V-Z)+.04,20,.12).rotation.y=Math.atan2(Z-V,U-X)
   }
   const g=group(scene,x,y,z,a)
   // Return the dark ribbed metal around the corner nearest the globe.
   for(let i=0;i<16;i++)Q(g,'#365546',3.36,2.87,-.25-i*.37,.045,5.92,.042)
   entrance(g,first)
   flyover(g,first)
   gallery(g,first)
 }
 return {connect,build,at,point}
})()
