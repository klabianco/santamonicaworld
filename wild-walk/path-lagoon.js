// Terrace Lagoon behind Front Street. The pond at this footbridge
// is separate from both Flamingo Lagoon and the dining counter.
// See docs/zoo/path-lagoon.md for dates, fit and remaining estimates.
const ZooLagoon=(()=>{
 const pool=87.53,deckWidth=2.32
 const start=[144.50,179.21],end=[145.08,188.89]
 const levels=[88.03,88.03,88.03,88.03,88.05,88.13,88.21,88.26,88.30,88.32,88.34,
               88.34,88.33,88.31,88.27,88.22,88.15,88.08,88.07,88.07,88.07]
 const along=(a,b,t)=>a+(b-a)*t
 const at=(t,side=0)=>[along(start[0],end[0],t)+side*east,along(start[1],end[1],t)-side*south]
 const length=Math.hypot(end[0]-start[0],end[1]-start[1])
 const east=(end[1]-start[1])/length,south=(end[0]-start[0])/length
 function connect(d){
   const north=d.paths[24],span=d.paths[40],southWalk=d.paths[41]
   north[1]=southWalk[1]=2.45
   span[1]=deckWidth
   span[3]=levels.map((_,i)=>at(i/(levels.length-1)))
   north[3][north[3].length-1]=span[3][0]
   southWalk[3][0]=span[3].at(-1)
   d.water[0][1]=pool
   // The old estimate used a high point near the centre of the roof
   // for every exterior wall, hiding the pitched garden-side eaves.
   d.blocks[37][1]=92.22
 }
 function grade(d,heights,H,project){
   // The original grid filled the middle of the pond to the old water
   // height. Leave a submerged bed and preserve the two dry abutments.
   const poly=d.water[0][0]
   for(let x=130;x<=157;x++)for(let z=176;z<=198;z++){
     if(!inside(x,z,poly))continue
     const k=(z+300)*1001+x+480
     heights[k]=Math.min(heights[k],Math.round(100*(pool-.66)))
   }
   project(d.paths[24][3],{via:{1:87.78,2:87.94},to:levels[0],blendIn:2.5,allow:(x,z)=>z<180.5})
   project(d.paths[41][3],{from:levels.at(-1),via:{1:88.16,2:88.19,3:87.95},blendOut:2.5,allow:(x,z)=>z>=188})
   for(let x=142;x<=147;x++)for(let z=178;z<=190;z++){
     const dx=x-start[0],dz=z-start[1],s=dx*south+dz*east
     if(Math.abs(dx*east-dz*south)>2.05)continue
     const k=(z+300)*1001+x+480
     if(Math.abs(s)<1.18)heights[k]=Math.round(100*levels[0])
     else if(Math.abs(s-length)<1.18)heights[k]=Math.round(100*levels.at(-1))
     else if(s>0&&s<length)heights[k]=Math.min(heights[k],Math.round(100*(pool-.42)))
   }
 }
 function profile(){return {id:40,y:levels}}
 function bridge(list,face){
   const r=deckWidth/2,top=.97
   const wood=['#bba995','#b2a08d','#bcae9e','#b8a897']
   // The walking surface, crosswise board faces and handrail follow
   // the same measured longitudinal curve. No straight ramp beneath it.
   for(const s of list){
     const {index:i,y0,y1}=s
     function point(f,w,h=0){
       const [x,z]=at((i+f)/list.length,w)
       return [x,along(y0,y1,f)+h,z]
     }
     for(let j=0;j<3;j++){
       const a=j/3,b=a+.317,c=(j+1)/3
       face.quad(wood[(i+j)%4],point(a,-r),point(b,-r),point(b,r),point(a,r))
       face.quad('#796755',point(b,-r),point(c,-r),point(c,r),point(b,r))
     }
     face.quad('#635343',point(0,-r,-.26),point(0,r,-.26),point(1,r,-.26),point(1,-r,-.26))
     for(const side of [-1,1]){
       const edge=r*side,w=1.095*side
       face.quad('#7e6b56',point(0,edge),point(1,edge),point(1,edge,-.26),point(0,edge,-.26))
       // The railing starts on the curved portion. Keep the level
       // concrete on both ends open for the turn into the garden.
       if(i<2||i>=list.length-2)continue
       const a=point(0,w,top),b=point(1,w,top)
       EarthMotion.wall(trailSolids,a[0],a[2],b[0],b[2],Math.min(y0,y1)-.1,Math.max(y0,y1)+top+.05,.045)
       const bar=Q(scene,'#bb4437',(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2,.082,.094,Math.hypot(s.l,y1-y0)+.017)
       bar.rotation.set(-Math.atan2(y1-y0,s.l),Math.atan2(south,east),0,'YXZ')
       for(let j=0;j<3;j++){
         const [x,h,z]=point((j+.5)/3,w)
         Q(scene,'#d9ded9',x,h+top*.5,z,.026,top,.028)
       }
     }
   }
   face.finish()
 }
 const islands=[[138.25,192,2.05,1.69],[138.1,186.2,1.13,1.57],[138.21,181.35,1.88,2.27]]
 const seat=[147.37,195.56,-1.61]
 const lamps=[[137.31,200.84],[140.33,199.55],[143.56,198.30],[144.21,194.74],
   [143.92,190.71],[142.74,179.45],[139.62,174.89],[137.12,174.81]]
 function swim(x,z){
   // Keep a turning mallard clear of the islands, the bridge abutments
   // and the rockwork. The depth check also covers the sloping shoreline.
   return x<142.62&&H(x,z)<pool-.33&&Math.hypot(x-134.5,z-190.7)>.79&&
     Math.hypot(x-132.7,z-191)>1.24&&
     islands.every(([a,b,r,s])=>Math.hypot((x-a)/(r+.54),(z-b)/(s+.54))>=1)
 }
 function paint(a,m,draw,d){
   for(const id of [24,41]){
     const [,w,,p]=d.paths[id]
     draw(a,p,'#c0af9d',w)
     if(m)draw(m,p,'#ff0',w)
   }
 }
 function foliage(cards){
   // Leave a view of the island lantern from the outer bend. A deeper
   // wall of planting separates the water from busy Front Street.
   for(const [x,z,w,h,y] of [
     [138.09,192.36,2,1.89,87.84],[137.24,191.17,1.92,1.13,87.66],
     [138.25,186.23,2.3,1.89,87.61],[138.9,185.66,1.51,1.17,87.61],
     [138.2,181.35,3.6,2.61,87.79],[136.12,180.35,2.01,1.19,87.68],
     [131.81,186.85,2.74,2.49],[131.73,189.82,2.49,1.86],[131.59,194.47,3.15,1.76],
     [135.75,197.41,2.26,1.5],[137.91,198.49,2.13,1.81],[140.89,197.7,1.61,1.24],
     [142.79,195.87,1.79,1.57],[142.36,192.9,1.1,1.37],[142.36,191.36,1.45,1.19],
     [146.69,175.45,3.81,3.41],[149.64,176.95,3.47,3.02],[153.39,180.26,4.18,4.22],
     [149.69,184.90,2.21,2.35],[149.19,187.26,2.27,2.88],[147.88,190.14,2.04,1.9],
     [147.84,198.3,1.66,1.41],[144.33,201.77,1.75,1.51],[141,171.72,2.31,1.94],
     [137.21,192.23,3.88,3.67,88.14],[132.53,190.87,2.41,2.9,87.67],
     [132.07,183.53,3.11,2.71,87.59],[133.56,192.72,2.59,2.1,87.56],
     [135.98,197.6,2.47,2.18,87.64],[148.58,176.9,3.62,5.13,88.8],
     [145.65,170.57,5.26,5.5],[140.51,169.84,4,4.7],[143.36,170.11,4,4.2],
     [151.69,178.97,4.65,4.76,88.73],[154.01,180.87,3.76,5.06,88.79],
     [153.91,183.28,3.71,4.94,88.63],[151.71,185.22,2.87,4.15,88],
     [149.64,186.97,2.28,3.63,88.26],[148.38,189.27,2.24,2.63,88]
   ]){
     const ground=y??Math.max(H(x,z),pool-.05),k=5+Math.abs(Math.floor(x+z))%3
     if(!ZooPaths.clear(x,z,w/2+.07,data))continue
     cards.push([x,ground+h*.43,z,w,h,k],[x+.12,ground+h*.42,z+.14,w*.94,h*.91,7])
   }
 }
 function lamp(x,z,first){
   const y=H(x,z),metal='#393936'
   B(scene,metal,x,y+.41,z,.077,.994,.077,rod)
   B(scene,'#52524e',x,y+.035,z,.109,.075,.109,rod)
   B(scene,'#b4ad95',x,y+.84,z,.078,.192,.078,rod)
   for(let j=0;j<5;j++)B(scene,metal,x,y+.756+.041*j,z,.103,.023,.103,rod)
   B(scene,metal,x,y+.924,z,.103,.103,.103)
   if(first)EarthMotion.addPackSolid(trailSolids,x,z,.101,y-.15,y+1.02)
 }
 function garden(){
   const first=!garden.ready
   garden.ready=true
   for(const [x,z] of lamps)lamp(x,z,first)
   zooBench(...seat)
   gardenBanks()
   gardenWindows()
   waterfall()
 }
 const stone=['#887b6e','#8b7e70','#86796c','#908376','#ad9e8a','#958070']
 let basalt,rounded
 function boulder(){
   const geo=new T.IcosahedronGeometry(1,1),p=geo.attributes.position
   for(let i=0;i<p.count;i++){
     const x=p.getX(i),y=p.getY(i),z=p.getZ(i)
     const r=1+.122*S(x*6.3+2*y-3.3*z)+.11*C(x*3.6-6.2*y+7.51*z)
     p.setXYZ(i,x*r+.19*y,Math.max(-.77,Math.min(.79,y*r)),z*r)
   }
   geo.computeVertexNormals()
   return geo
 }
 function rockAt(x,y,z,w,h,d,j=0){
   basalt??=new T.IcosahedronGeometry(1,0)
   rounded??=boulder()
   const m=B(scene,stone[Math.abs(j)%stone.length],x,y,z,w,h,d,w>.38?rounded:basalt)
   m.rotation.set(.29*S(j*3.8),j*3.41,.27*C(j*5.1))
 }
 function lantern(){
   const g=group(scene,139.4,pool+.21,191.9,.91),lit='#bcb19c',cap='#948977',dark='#50493d'
   function disk(y,a,b,h,col){
     const m=add(g,new T.CylinderGeometry(a,b,h,8),col,0,y,0,1,1,1)
     m.rotation.y=pi/8
   }
   for(let i=0;i<4;i++){
     const a=i*pi/2+pi/4
     L(g,cap,[S(a)*.37,-.12,C(a)*.37],[S(a)*.25,.45,C(a)*.25],.127,box)
   }
   disk(.43,.384,.33,.18,cap)
   disk(.56,.35,.415,.08,lit)
   disk(.625,.455,.455,.085,cap)
   disk(.7,.31,.36,.1,lit)
   disk(.95,.236,.248,.43,dark)
   for(let i=0;i<8;i++){
     const a=pi*i/4,h=group(g,0,0,0,a)
     Q(h,lit,.134,.941,.28,.061,.42,.067)
     L(h,cap,[-.108,.79,.274],[.115,1.046,.274],.018,box)
     L(h,cap,[.108,.79,.274],[-.115,1.046,.274],.018,box)
   }
   disk(1.147,.424,.336,.093,lit)
   disk(1.245,.535,.737,.121,cap)
   disk(1.342,.185,.544,.091,cap)
   disk(1.413,.156,.17,.072,lit)
 }
 function gardenBanks(){
   for(const [x,z,r,s] of islands){
     B(scene,'#786047',x,pool-.115,z,r,.427,s,round)
     for(let i=0;i<42;i++){
       const a=i*tau/42,v=.96+.03*S(i*3),w=.099+.063*C(i*4)
       rockAt(x+v*r*C(a),pool+.031+.028*S(i*7),z+v*s*S(a),w*1.34,w*.7,w,i)
     }
     for(let i=0;i<6;i++){
       const a=tau*i/6
       ZooCanopies.fan(x+r*.56*C(a),pool+.151,z+s*.55*S(a),.74+.31*S(2*i))
     }
   }
   // Retain the two trunks on the street side, including their branches
   // above the public route. Their roots rest on a low planted bank.
   for(const [x,z] of [[132,186],[132.7,191]]){
     B(scene,'#756043',x-.79,pool-.07,z,1.68,.43,1.94,round)
     ZooCanopies.fan(x+.19,pool+.14,z,.93)
   }
   const leaves=['#809043','#758539','#97a648','#a9a645']
   for(let i=0;i<42;i++){
     const a=i*2.4,r=.44+.87*Math.sqrt((i+1)/42)
     const b=[137.15+r*S(a),pool+2.24+.52*C(i*1.43),192.29+r*C(a)]
     if(i%3===0)L(scene,'#645141',[137.09,pool+1.51,192.18],b,.033,cone)
     B(scene,leaves[i%4],...b,.47,.42,.48,basalt).rotation.y=a
   }
   L(scene,'#645141',[137.34,pool+.18,192.33],[136.91,pool+2.17,192.01],.084)
   rockAt(138.63,pool+.44,192.93,.75,.56,.68,4)
   rockAt(137.77,pool+.34,187.03,.92,.56,.64,2)
   lantern()
   // Partly submerged stones and plants soften the old straight bank.
   const poly=data.water[0][0]
   for(let i=1;i<poly.length;i++){
     const [x,z]=poly[i-1],[X,Z]=poly[i],n=Math.ceil(Math.hypot(X-x,Z-z)/.54)
     for(let j=0;j<n;j++){
       const a=along(x,X,j/n),b=along(z,Z,j/n),k=31*i+j
       if(!ZooPaths.clear(a,b,.41,data))continue
       const r=.31+.095*S(4*k)
       rockAt(a,pool+.113+.061*S(k),b,r*1.42,.31+.087*C(k*3.6),r,k)
       if(k%3===0&&ZooPaths.clear(a,b,.79,data))
         ZooCanopies.fan(a,pool+.23,b,.83+.34*S(k))
     }
   }
   for(const [x,z,r] of [[144.05,192.7,.8],[143.42,196.46,.98],[141,198.37,1.26],
     [137.7,199.05,.88],[147.9,198.83,.78],[137.9,175.53,1.23],[142.42,175.06,.88]]){
     if(ZooPaths.clear(x,z,.34,data))ZooCanopies.fan(x,Math.max(pool,H(x,z))-.04,z,r)
   }
 }
 function gardenWindows(){
   const p=data.blocks[37][0],crest=[157.44,94.41,193.5],roof=[]
   const eave=([x,z])=>[x+(x-crest[0])*.068,92.16,z+(z-crest[2])*.068]
   for(let i=1;i<p.length;i++){
     const [x,z]=p[i-1],[X,Z]=p[i],dx=X-x,dz=Z-z,l=Math.hypot(dx,dz)
     const a=eave(p[i-1]),b=eave(p[i])
     roof.push(...a,...crest,...b)
     L(scene,'#594a3f',a,b,.23,box)
     L(scene,'#615044',a,crest,.094,box)
     if(i<4)continue
     // The west face overlooks the path. The hall interior remains
     // closed and its footprint retains the original collision walls.
     const g=group(scene,x,0,z,Math.atan2(-dz,dx))
     Q(g,'#856146',l/2,90.03,-.05,l,4.19,.124)
     Q(g,'#4e3c2c',l/2,91.84,-.14,l,.27,.30)
     const w=(l-1.02)/5
     for(let j=0;j<5;j++){
       const u=.51+w*(j+.5)
       Q(g,'#202a2a',u,90.54,-.135,w-.031,2.18,.099)
       Q(g,'#1a3c43',u,90.54,-.203,w-.105,2.06,.04)
       Q(g,'#614834',u,89.46,-.236,w,.078,.19)
       Q(g,'#745033',u-w*.5,90.46,-.246,.097,2.76,.16)
     }
   }
   const cap=new T.BufferGeometry()
   cap.setAttribute('position',new T.Float32BufferAttribute(roof,3));cap.computeVertexNormals()
   add(scene,cap,'#665b4b',0,0,0,1,1,1)
 }
 // The two birds are a stationary metal sculpture on the stone lip.
 // They are not part of the living flock or the resident checklist.
 function sculpture(g){
   const bronze='#8b9487',light='#b5bab0',green='#73867e'
   const plinth=group(g,.23,87.95,1.24,-.13)
   for(const side of [-1,1]){
     L(plinth,green,[.22*side,0,0],[0,.36,0],.081)
     for(let i=0;i<4;i++)L(plinth,i%2?green:bronze,[0,.26,.02],
       [.07*side*(i+1),.77-.07*i,.17*C(i*2)],.068,cone)
   }
   for(const high of [false,true]){
     const bird=group(plinth,high?.11:-.15,high?.87:.57,high?-.08:.09,high?-.18:.24)
     for(const j of [-1,1]){
       L(bird,green,[-.04,-.13,j*.053],[.057,-.27,j*.06],.019)
       L(bird,green,[.057,-.27,j*.06],[-.03,high?-.51:-.24,j*.078],.014)
     }
     B(bird,bronze,0,0,0,.246,.118,.105).rotation.z=high?-.83:.34
     for(let k=0;k<6;k++){
       const p=[-.079,.07,.021],q=high?[.213-.017*k,-.29+.052*k,.08]:[.24-.018*k,.104+.026*k,.085]
       L(bird,k%2?light:bronze,p,q,.047,cone)
     }
     const spine=high?[[0,.032],[-.11,.206],[-.116,.37],[-.087,.50],[-.05,.56],[-.074,.618],[-.12,.63]]:
       [[-.09,-.05],[-.22,-.126],[-.279,-.075],[-.287,.013],[-.231,.084],[-.14,.159],[-.129,.216],[-.16,.259],[-.233,.282]]
     for(let i=1;i<spine.length;i++){
       const r=.055-.03*i/spine.length
       L(bird,light,[...spine[i-1],0],[...spine[i],0],r)
       B(bird,light,...spine[i],0,r)
     }
     const [x,y]=spine.at(-1)
     B(bird,light,x,y,0,.083,.043,.042)
     L(bird,bronze,[x-.055,y,0],[x-.262,y-(high?.03:.13),0],.027,cone)
   }
 }
 function waterfall(){
   const g=group(scene,151.23,0,181.5,-1.19)
   // A shallow raised basin drains through a gap in the front lip.
   B(g,'#797160',0,87.58,.59,1.82,.53,1.74,round)
   B(g,'#409897',0,88.014,.87,1.74,.043,1.35,round)
   const rock=(x,y,z,w,h,d,i)=>{
     const m=B(g,stone[i%stone.length],x,y,z,w,h,d,rounded)
     m.rotation.set(.2*S(i),.47*i,.17*C(i))
   }
   for(let j=0;j<4;j++)for(let k=-3;k<=3;k++){
     const i=7*j+k+3
     if(j>1&&Math.abs(k)>3.42-.42*j)continue
     rock(k*.53+.12*C(i),87.85+j*.42,-.46+.135*k*k+.18*C(i*4),
       .42+.09*C(i*2),.39+.096*S(i),.51,i)
   }
   for(let j=0;j<14;j++){
     const a=pi*j/13,x=1.74*C(a)
     if(x>.35&&x<1.04)continue
     rock(x,87.81+.052*S(j),.43+1.68*S(a),.37,.35+.12*S(j*2),.38,j)
   }
   rock(-.6,89.10,-.18,.72,.16,.56,4)
   rock(.66,87.89,1.94,.44,.142,.30,1)
   rock(-.42,88.13,.68,.39,.22,.31,5)
   sculpture(g)
   // Fine, tall stalks behind the cascades conceal the blank building.
   for(let k=0;k<94;k++){
     const a=k*2.4,x=2.13*S(a)+.48*S(k*4),z=-1.17+1.74*C(a)
     if(z>-.45&&Math.abs(x)<1.84)continue
     const h=91.6+1.2*C(k*2)
     const X=x+.43*S(k),Z=z+.31*C(k)
     L(g,k%3?'#5e6e38':'#8b8d49',[x,87.45,z],[X,h,Z],.025+.012*S(a))
     for(let j=0;j<6;j++){
       const s=k+j*1.87,tip=[X+.59*S(s),h-.36*j-.39*C(s),Z+.49*C(s)]
       L(g,j%2?'#586933':'#83953c',[X-.072*j*S(k),h-.36*j,Z-.054*j*C(k)],tip,.051,cone)
     }
   }
   for(const [x,z,r] of [[149,178.9,1.81],[152.3,178.5,2.64],[153.4,181.1,2.35],[152.93,183.29,2.6],
     [150.83,184.87,2.19],[149.57,186.15,1.89],[147.91,188.23,1.29],[148.01,190.54,1.68]]){
     ZooCanopies.fan(x,Math.max(87.76,H(x,z)),z,r)
   }
   const flow=group(scene,151.23,0,181.5,-1.19)
   fallingWater(flow,-.57,.32,.75,88.05,89.14,true)
   fallingWater(flow,.67,2.09,.47,pool,88.045,true)
   if(cpu)return
   actor(()=>flow,()=>()=>{})
   const spray=group(scene,134.5,0,190.7),pos=[],seeds=[]
   B(scene,'#404237',134.5,pool,190.7,.18,.068,.18,rod)
   for(let i=0;i<710;i++){
     pos.push(0,pool+.02,0)
     seeds.push((i+.5)/710,i*2.4,1.51+.43*C(i*7.14),3.32+.38*S(i*2.4))
   }
   waterSpray(spray,pos,seeds,true)
   actor(()=>spray,()=>()=>{})
 }
 AREA_HOOKS.push([143,186,garden])
 return {connect,grade,profile,bridge,paint,foliage,swim,lamps,seat}
})()
