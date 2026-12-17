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
 }
 function entrance(g,first){
   const frame='#89968e'
   for(const [lo,hi] of [[-12.87,-1.1],[1.1,3.3]]){
     Q(g,'#2f5242',(lo+hi)/2,2.7,0,hi-lo,14,.13)
   }
   Q(g,'#2f5242',0,6.2,0,2.2,7,.13)
   for(let i=0;i<40;i++){
     const u=3.1-.4*i
     if(Math.abs(u)>1.16)Q(g,'#436450',u,2.7,.09,.042,14,.045)
   }
   for(const side of [-1,1]){
     Q(g,'#1a3233',1.68*side,1.34,.16,1.13,2.7,.08)
     for(const u of [1.13,2.24])Q(g,frame,u*side,1.35,.22,.08,2.7,.08)
   }
   Q(g,'#1c322c',0,4.34,.13,5.54,3.19,.18)
   Q(g,'#29473c',0,6.03,.58,6.17,.21,1.43).rotation.z=.14
   Q(g,frame,0,2.73,.2,4.58,.14,.26)
   if(first){
     placard(g,0,4.42,.24,4.7,2.48,null,[['McKinney Family',.18,.113,'#d9d7b8'],['Spineless',.43,.3,'#f7efda'],['Marvels',.78,.3,'#f7efda']])
     placard(g,0,2.98,-.14,1.5,.4,'#1a614b',[['EXIT',.5,.7,'#ffffff']],pi)
   }
   actor(()=>{
     const doors=group(scene,x,y,z,a)
     for(const side of [-1,1])limb(doors,.55*side,0,.32,p=>{
       Q(p,'#334d51',0,1.35,0,1.08,2.65,.04)
       for(const u of [-.52,.52])Q(p,frame,u,1.35,0,.065,2.68,.08)
       for(const h of [.08,1,2.62])Q(p,frame,0,h,0,1.1,.09,.08)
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
       const flock=group(scene,x,y,z,a),body=group(flock)
       B(body,'#291d17',0,0,0,.048,.05,.34)
       for(const side of [-1,1])limb(body,0,0,0,wing=>{
         for(const [u,t,r] of [[.36,-.18,.39],[.23,.19,.24]]){
           B(wing,'#231615',side*u,0,t,r,.045,.246).rotation.y=side*.28
           B(wing,'#ff8219',side*u,0,t,r*.8,.053,.189).rotation.y=side*.28
         }
         for(let j=0;j<4;j++)B(wing,milk,side*(.52+j*.056),-.026,-.407+j*.044,.024)
       })
       return flock
     },flock=>(actor,t)=>{
       const p=flock.children[0],phase=t*.42+i*2.4
       p.position.set(-3+3.6*S(phase),3.04+.38*C(phase*3),-8+5.7*C(phase+i*.4))
       p.rotation.y=Math.atan2(-3.6*C(phase),5.7*S(phase+i*.4))
       p.children.forEach((wing,j)=>wing.rotation.z=(j?1:-1)*(.22+.67*S(12*t+i)))
     })
   }
 }
 function gallery(g,first){
   Q(g,'#57645a',-3.17,.005,-8,10.6,.03,16)
   for(const u of [-8.1,1.76]){
     Q(g,'#a1ba8a',u,.021,-7.5,.048,.005,14.95)
     Q(g,'#42554b',u,.021,-7.5,.27,.003,14.95)
   }
   Q(g,'#183733',-3.17,1.62,-15.53,10.6,3.35,1.08)
   for(const u of [-8.38,-3.17,2.03])Q(g,'#a78156',u,1.66,-14.94,.22,3.36,.2)
   for(const [u,label] of [[-5.8,'Honey Bees'],[-.55,'Beetles']]){
     Q(g,'#936f44',u,1.56,-14.96,4.87,1.89,.1)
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
     for(const side of [-1,1])B(bee,'#e3e6c1',side*.081,.04,.018,.043,.093,.018).rotation.z=-side*.89
   }
   for(let i=0;i<7;i++){
     const insect=group(g,-2.37+i*.605,1.52+.46*S(i*2),-14.77)
     insect.rotation.z=i*1.71
     for(let j=-1;j<=1;j++)L(insect,dark,[-.21,j*.15,0],[.21,j*.15,0],.016)
     B(insect,'#251d1c',0,.21,0,.086,.088,.07)
     B(insect,'#251d1c',0,0,0,.148,.216,.097)
     for(const s of [-1,1])B(insect,'#edb53e',s*.067,-.014,.039,.052,.148,.065)
   }
 }
 function build([p,h,color]){
   const first=!indexedBlocks.has(p);indexedBlocks.add(p)
   roof(p,h,color)
   for(let i=0;i<p.length-1;i++){
     if(i===7)continue
     const [X,Z]=p[i],[U,V]=p[i+1]
     Q(scene,'#b6cdbb',(X+U)/2,h-10,(Z+V)/2,Math.hypot(U-X,V-Z)+.04,20,.12).rotation.y=Math.atan2(Z-V,U-X)
   }
   const g=group(scene,x,y,z,a)
   entrance(g,first)
   flyover(g,first)
   gallery(g,first)
 }
 return {connect,build,at,point}
})()
