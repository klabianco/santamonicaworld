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
function ticketWindow(parent,x,z,index){
 const g=group(parent,x,0,z),olive='#668948',trim='#243633',paint='#acbd6f'
 Q(g,trim,0,1.52,0,3.62,3.34,3.02)
 Q(g,olive,0,.52,1.54,3.51,.97,.11)
 for(let i=-8;i<=8;i++)Q(g,'#547539',.196*i,.52,1.602,.027,.96,.03)
 Q(g,'#1b3031',0,1.73,1.54,3.31,1.42,.08)
 for(const dx of [-1.62,0,1.62])Q(g,'#484439',dx,1.69,1.6,.08,1.44,.085)
 for(const dx of [-.89,.89]){
   Q(g,'#172523',dx,1.28,1.61,.44,.36,.16)
   B(g,'#df693c',dx,1.15,1.698,.032,.032,.018)
 }
 Q(g,'#b39776',0,1.03,1.6,3.6,.085,.48)
 Q(g,paint,0,2.77,1.53,3.49,.75,.12)
 Q(g,trim,0,3.27,.03,3.9,.16,3.42)
 for(let i of [-1,1])Q(g,olive,i*1.76,1.53,1.6,.15,3.16,.16)
 placard(g,0,2.77,1.61,3.22,.71,'#246581',[
  ['SAN DIEGO ZOO',.26,.23,'#bee3df'],['Tickets & Tours',.68,.47,'#fffdf1']])
 if(index)placard(g,1.43,2.18,1.61,.25,.26,trim,[[String(index),.5,.81,'white']])
 const center=g.localToWorld(new V())
 EarthMotion.addPackOBB(trailSolids,center.x,center.z,-parent.rotation.y,-1.82,1.82,-1.53,1.81,center.y-.6,center.y+3.32)
}
function gateDetails(facade){
 for(const s of [-1,1]){
   ticketWindow(facade,s*5.54,-3.86,s<0?null:7)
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
   for(const y of [3.03,3.5,3.91]){
     Q(facade,'#524637',s*5.2,y,-8.63,5.6,.12,.31)
   }
 }
 for(let z=-.2;z>-10;z-=1.18)Q(facade,'#f3efdc',0,4.53,z,16,.14,.115)
 for(let x=-8;x<=8;x+=4)Q(facade,'#cfcbbc',x,4.63,-5,.11,.18,10)
 for(let x=-5;x<=5;x+=2){
   Q(facade,'#393731',x,4.41,-5,.38,.14,.36)
   B(facade,'#fff6c2',x,4.33,-5,.145,.04,.145,rod)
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
function pavilion(x,z,angle,len,width,loading){
 const g=streetBuilding(x,z,angle,width/2,len/2,len/2)
 const green='#385a51',blue='#567864',putty='#b49c72',ivory='#d2d0ae',deck=3.4
 const n=Math.round(len/3.5),w=width/2
 for(let s of [-1,1]){
   const face=group(g,s*w,0,0,s*pi/2)
   Q(face,green,0,deck-.1,0,len+.32,.29,.25)
   Q(face,putty,0,deck+.45,0,len,1.07,.1)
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
 for(let dz=1-len/2;dz<len/2;dz+=2.6){
   for(let s of [1,-1])Q(g,green,s*(w-1),.28,dz,.067,1.58,.067)
   Q(g,'#fff3c1',0,3.27,dz,1.13,.067,.28)
 }
}
function tourBus(x,z,angle,gg){
 const g=gg||streetBuilding(x,z,angle,1.24,5.18,5.18)
 const blue='#18517b',rubber='#222728',trim='#ced3c7',seat='#324f52'
 Q(g,blue,0,.81,0,2.48,1.03,10.35)
 Q(g,blue,0,2.46,0,2.49,.23,10.41)
 Q(g,'#1c393e',0,1.82,4.88,2.32,1.24,.44)
 Q(g,'#bbc5c6',0,.47,5.19,2.42,.16,.12)
 Q(g,'#191f24',0,.95,5.18,.98,.49,.065)
 for(const side of [-1,1]){
   for(const dz of [-3.29,3.13]){
     const a=g.localToWorld(new V(side*1.18,0,dz)),y=H(a.x,a.z)-g.position.y+.47
     for(const [color,w,t] of [[rubber,.51,1.21],[trim,.292,1.32],[seat,.16,1.35]])
       B(g,color,t*side,y,dz,w,.16,w,new T.CylinderGeometry(1,1,1,18)).rotation.z=pi/2
   }
   const f=group(g,1.243*side,0,0,side*pi/2)
   for(let i=-5;i<=5;i++){
     Q(f,blue,i,2.47,0,.068,2.89,.088)
     for(const y of [1.08,2.64]){
       Q(g,seat,side*.76,y+.46,i*.85,.71,.58,.084).rotation.x=-.13
       Q(g,seat,side*.76,y+.21,i*.85+.14,.71,.1,.4)
     }
   }
   for(const y of [2.57,3.29,3.9])Q(f,blue,0,y,0,10.1,.077,.078)
   for(let i=-4.8;i<5;i+=.19)Q(f,trim,i,2.93,.01,.014,.66,.019)
   placard(f,0,.88,.018,4.48,.48,null,[['San Diego Zoo',.54,.86,'#fff2d9']])
   Q(g,'#fef0be',side*.89,.84,5.21,.35,.19,.064)
   for(const y of [3.28,3.9])Q(g,blue,0,y,5*side,2.53,.075,.073)
 }
}
function cafeFront(x,z,angle,w,label,sydney=false){
 const g=streetBuilding(x,z,angle,w*.5,5.8,.38)
 const glaze='#183c43',frame=sydney?'#225340':'#39524a',roof=sydney?'#854733':'#4d4733'
 const paint=sydney?'#ce8b37':'#b48b56',timber='#674128'
 Q(g,paint,0,1.7,-2.88,w,5.52,5.78)
 const bays=Math.max(2,Math.round(w/3.6))
 for(let i=0;i<bays;i++){
   const dx=(i+.5-bays/2)*w/bays,bw=w/bays-.38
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
   for(const s of [-1,1]){
     const pitch=s*.62
     Q(g,roof,s*w*.24,5.59,-2.22,w*.64,.21,6.28).rotation.z=-pitch
   }
   const triangle=new T.Shape([new T.Vector2(-w/2,4.03),new T.Vector2(w/2,4.03),new T.Vector2(0,5.59+w*.17)])
   add(g,new T.ExtrudeGeometry(triangle,{depth:.26,bevelEnabled:false}),paint,0,0,.18,1,1,1)
   placard(g,0,5.37,.48,2.3,1.4,'#265d52',[['Sydney’s',.43,.34,'#fff5c8','bold italic'],['G R I L L',.76,.16,'#fff5c8']])
 }else{
   Q(g,'#473928',0,3.51,2.43,5.32,.92,.22)
   placard(g,0,3.51,2.56,5.18,.85,'#1d3836',[[label,.5,.66,'#fbd585','bold italic']])
 }
}
function streetArchitecture(){
 pavilion(117,185.87,-.024,27.9,7.42,true)
 pavilion(147.24,114.91,-.271,20.54,6.42,false)
 tourBus(122.45,188.8,pi-.018)
 tourBus(141.22,113.15,-.262)
 bake(scene)
 // West face of the actual entrance footprint, leaving the open gate passage.
 cafeFront(144.32,239.64,-1.305,13.75,'Sandwich Company')
 cafeFront(140.72,226.45,-1.305,10.46,'Lagoon Terrace')
 cafeFront(151.87,270,-1.305,12,'Zootique')
 bake(scene)
 cafeFront(114.17,6.59,-2.282,14.62,'Sydney’s Grill',true)
 cafeFront(152.93,-16.84,-.796,9.34,'Sydney’s Shoppe')
 // The second gable and return of the dining pavilion face the footbridge.
 cafeFront(124.84,6.63,2.30,13.65,'Sydney’s Grill',true)
 for(let i=0;i<4;i++){
   const [x,z]=[[112,2.1],[127,3.5],[133,-5],[140,-20]][i]
   const g=group(scene,x,H(x,z),z)
   B(g,'#825738',0,.36,0,.77,.92,.77,new T.CylinderGeometry(1,.63,1,10))
   for(let j=0;j<11;j++){
     const a=j*2.4
     B(g,j%2?'#436428':'#608636',C(a)*.38,.98+S(j)*.26,S(a)*.38,.53,.47,.54)
   }
 }
 for(const [x,z] of [[116,-1],[120,-4],[124,-6],[128,-7.8]]){
   const g=group(scene,x,H(x,z),z)
   parasol(g,0,2.54,0,1.76,'#994934')
   B(g,'#634732',0,.76,0,.76,.091,.76,rod)
   EarthMotion.addPackSolid(trailSolids,x,z,.78,g.position.y-.45,g.position.y+1)
   for(let i=0;i<4;i++){
     const chair=group(g,S(i*pi/2)*.96,0,C(i*pi/2)*.96,i*pi/2)
     Q(chair,'#47382f',0,.45,0,.54,.12,.52)
     Q(chair,'#624932',0,.66,.236,.54,.58,.074)
     for(const s of [-1,1])Q(chair,'#383633',s*.21,.14,0,.066,.65,.43)
   }
 }
 bake(scene)
}


// Mapped fence #18 follows the south side of the public loop. The arched
// feeding section and 10 cm mesh pitch are photographic approximations.
function giraffeRail(p){
 const wire='#343537',iron='#474442',ps=[],uv=[],idx=[]
 let span=0
 for(let j=1;j<=4;j++){
   const [x,z]=p[j-1],[u,v]=p[j],length=Math.hypot(x-u,z-v)
   const n=Math.ceil(length/2.64)
   for(let k=0;k<n;k++){
     let last=null
     for(let step=0;step<=10;step++){
       const f=(k+step/10)/n,X=x+(u-x)*f,Z=z+(v-z)*f,y=H(X,Z)
       const inBay=X>37&&X<51,crest=inBay?2.78-.87*S(pi*step/10)**2:2.78
       const ht=step===0||step===10?2.78:crest,pt=[X,y+ht,Z]
       const a=ps.length/3
       ps.push(X,y-.12,Z,...pt)
       uv.push(span*10,0,span*10,(ht+.12)*10)
       if(step===0){
         L(scene,iron,[X,y-.22,Z],pt,.064)
         B(scene,wire,X,y+ht,Z,.078,.061,.078)
       }else{
         idx.push(a-2,a-1,a+1,a-2,a+1,a)
         if(inBay)L(scene,wire,last,pt,.038)
       }
       last=pt
       if(step<10)span+=length/n/10
     }
     const X=x+(u-x)*k/n,Z=z+(v-z)*k/n,U=X+(u-x)/n,W=Z+(v-z)/n,Y=H(X,Z),D=H(U,W)
     for(const h of [.11,1.01,1.76]){
       L(scene,wire,[X,Y+h,Z],[U,D+h,W],h===1.76?.043:.023)
     }
     if(X<=37||X>=51)L(scene,wire,[X,Y+2.78,Z],[U,D+2.78,W],.044)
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
 const g=group(scene,49.5,H(49.5,72.35),72.35,-2.65)
 Q(g,'#473831',0,1.2,0,1.53,.82,.124)
 placard(g,0,1.2,.068,1.42,.713,'#944822',[['U R B A N   J U N G L E',.24,.106,'#ffe2a0'],['Giraffe',.54,.35,'white','bold italic'],['Giraffa camelopardalis',.829,.105,'#ffe2a0']])
 for(const x of [-.53,.53])L(g,iron,[x,-.15,0],[x,1.25,0],.05)
 bake(scene)
 // The public view is bounded on the back by the keeper structure.
 const house=group(scene,39,H(39,93.2),93.2,-2.11)
 for(let x=-6;x<=6;x+=3){
   Q(house,'#644c38',x,2.28,0,.3,5.6,.3)
   if(x<6){
     Q(house,'#453b31',x+1.5,2.26,0,2.79,5.32,.12)
     for(let j=1;j<10;j++)Q(house,'#988871',x+j*.3,2.11,.12,.046,5.3,.043)
   }
 }
 Q(house,'#78624b',0,5,0,13,.26,1.88)
 bake(scene)
}


// Planting masses estimated from the imagery and walk. Keep the visitor
// centerlines clear even at the nearest fork. Never seed from wall-clock time.
function visitorGardens(){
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
 function palm(x,z,h,radius){
   const y=H(x,z),dx=(random()-.5)*1.54,dz=(random()-.5)*1.25
   const q=nearest(x,z)
   if(q.d<q.s.width*.5+.22)return
   EarthMotion.addPackSolid(trailSolids,x,z,.24,y-.3,y+h)
   L(scene,'#856345',[x,y-.24,z],[x+dx,y+h,z+dz],1,new T.CylinderGeometry(.17,.29,1,8))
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
   B(scene,'#5a4832',x,H(x,z)-.05,z,1.26,.16,1.24,new T.CylinderGeometry(1,1,1,14))
 }
 bake(scene)
 // The bus stops, water and shaded planting between Upper Center and Front
 bank(137,205,150,210,7,4.3,1.4);bank(131,179,153,174,5,4.3,1.3)
 bank(131.2,185,131.5,198,1.1,3,.72);bank(140,174,124,143,6,4.6,1.75)
 bank(129,147,111,163,8,4.3,1.75);bank(168,141,163,102,8,4.3,1.43)
 for(const p of [[136,202,8.8,4],[132,173,9,3.8],[146,178,8,4.5],[140,173,11.6,5],
   [142,137,11,4],[163,125,12,4],[162,118,9.6,3]])palm(...p)
 bench(132.83,207.52,-1.45);bench(138.46,135.74,1.04)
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
 bank(172,112,182,49,8,3.2,1.4);bank(157,102,162,22,9,3.3,1.52)
 bank(193,43,184,1,6,3.8,1.6);bank(173,8,171,29,4,3.7,1.36)
 bank(179,-9,161,-12,4,3.2,1.32)
 bank(143,13,151,26,5,4.3,1.44);bank(142,21,141,57,6,3.1,1.12)
 for(const p of [[144,1,12.3,5],[134,12,13,4.5],[134,6,11,4.89],[131.5,-1.4,10.4,4.23],
  [118,19,13.6,5.1],[105,7,10.8,4],[105,2,14.3,5],[100,-4,13,4.2],[161,9,12.64,4.36],
  [141,-23,10,4],[135,-21,11,4],[128,-26,14,4]])palm(...p)
 bank(103,4,114,-7,4,3.5,.7);bank(135,-26,151,-25,4,3.5,1.27)
 bank(87,17,96,10,2.3,3.5,.96);bank(72,27,78,43,3.1,3.6,1.42)
 bank(39,58,75,41,6,4,1.19);bank(45,97,73,89,5,4.6,1.64)
 bank(25,97,32,84,4,3.6,1.33)
 bench(80,52,.06)
 bake(scene)
 // Planting by Front St. signs, the lamp and yellow hydrant beside 8.
 // Keep these additions last so the existing garden seed stays stable.
 bank(128,238,122,223,3.3,5,.75);bank(137,233,132,222,2.5,5,1.06)
 bank(159,132,158,123,2.4,6,.88);bank(164,129,161,121,4.2,4,1.44)
 bank(144.9,-3,145.6,1,1.55,7,.55);bank(144,1,144,9,3,4.5,1.07)
 bank(127,-74,132,-46,5,4.1,1.5);bank(115,-60,115,-72,3.2,4,1.2)
 bank(116,-80,133,-82,4.5,5.4,1.54)
 for(const p of [[121.6,226,11.8,4],[137,229,10.9,4],[159,123,9.1,4.1],
   [145.4,-1.9,11.8,4.3],[146.9,-1.3,10.1,4.1],[125,-80,9.1,3.8]])palm(...p)
 const gold='#e3ac1b'
 for(const [x,z,lamp] of [[146.1,-1.32,true],[146.52,-3.44,false]]){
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
