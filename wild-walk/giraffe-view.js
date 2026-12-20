// Visitor side of Urban Jungle. See docs/zoo/visitor-rail.md for the
// dated panel reference, walk frames and uncertainties in both edges.
const GiraffeView=(()=>{
 // East to west, between the two ends of the sidewalk rail. The aerial
 // shows a second line inside the yard. Treat its exact setback as inferred.
 const rim=[[79.1,64.4],[65.3,70.7],[54.6,75.8],[34.4,85.8]]
 const profiles=[
   ['Mawe'],['Harriet'],['Saba','July 2017'],['Nicky','May 1997'],['Chifu','December 2009']
 ]
 const sign={title:'Meet the giraffes',source:'giraffe',x:37.36,z:78.42,angle:-2.65,
   readHeight:1.02,range:10,read:readProfiles,arms:[]}
 // Use the same polygon for paving and walking. Both ends taper back
 // into the public path. No change to the mapped route or the bus lane.
 function connect(d){
   // Old lidar points straddle the rail where the walk shows a low
   // hedge. Use the shared exclusion list so collision, shading and
   // foliage agree, without reseeding vegetation elsewhere in the zoo.
   for(const tree of [[52,72],[65,65],[69,65],[33,84]])if(!goneTree(tree))GONE_TREES.push(tree)
   const loop=d.paths[0][3],edge=d.rails[18][1]
   const mix=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t]
   const shadeEnd=mix(edge[3],edge[4],3/7)
   d.giraffeApron=[...loop.slice(5,8),mix(loop[7],loop[8],.24),shadeEnd,...edge.slice(0,4).reverse()]
   d.stops[4][2]=[sign.x,sign.z]
 }
 function onApron(x,z,d){
   return x>18&&x<84&&z>51&&z<86&&inside(x,z,d.giraffeApron)
 }
 // S11/S15 show five separate leaves on one pair of posts. Original
 // illustrations only. Do not infer the missing birth dates or markings.
 function paint(){
   const canvas=document.createElement('canvas'),c=canvas.getContext('2d')
   canvas.width=1500;canvas.height=264
   let state=2727
   const random=()=>((state=state*16807%2147483647)/2147483647)
   const shape=(color,path)=>{c.fillStyle=color;c.fill(new Path2D(path))}
   function oval(color,x,y,w,h,angle=0){
     c.fillStyle=color;c.beginPath();c.ellipse(x,y,w,h,angle,0,2*Math.PI);c.fill()
   }
   profiles.forEach(([name,born],i)=>{
     c.save();c.translate(300*i,0)
     c.beginPath();c.rect(0,0,300,264);c.clip()
     const bg=c.createLinearGradient(80,0,220,250)
     bg.addColorStop(0,'#0c7669');bg.addColorStop(.6,'#9ac753');bg.addColorStop(1,'#478e4b')
     c.fillStyle=bg;c.fillRect(0,0,300,264)
     for(let j=0;j<80;j++){
       oval(j%2?'#00534722':'#f4d65c22',300*random(),264*random(),8+random()*12,32+random()*34,random()*3)
     }
     // Long neck, dark mane, paired ossicones, swept ears and pale muzzle.
     c.save()
     c.translate(i===3?50:249,91)
     c.scale(i===3?-1:1,1);c.rotate([.15,-.04,.04,.07,-.25][i])
     const spots=['#8f4c25','#814425','#985128','#59382d','#97552b'][i],cream='#f8dfae'
     shape('#52392a','M9 -10 Q45 32 81 213 L53 215 L-3 11Z')
     const neck=new Path2D('M-24 14 Q-8 97 -20 214 L70 214 Q45 50 14 -7Z')
     c.fillStyle=cream;c.fill(neck);c.save();c.clip(neck)
     for(let y=22;y<201;y+=25)for(let x=-24;x<=62;x+=26){
       c.save();c.translate(x+random()*6,y+random()*6);c.rotate(.25*random())
       shape(spots,'M-11 -6 L-4 -12 L10 -9 L12 4 L4 12 L-9 8Z');c.restore()
     }
     c.restore()
     shape(cream,'M-25 -24 Q-32 -57 -65 -45 Q-60 -21 -25 -14 M8 -20 Q22 -52 56 -42 Q47 -12 8 -8')
     shape('#b77d55','M-27 -26 L-56 -41 Q-50 -26 -27 -26 M10 -19 L46 -38 Q41 -22 10 -19')
     for(const x of [-25,0]){
       c.fillStyle=spots;c.fillRect(x-4,-55,9,37)
       oval('#452a1e',x,-55,8,10)
     }
     shape(cream,'M-32 -30 Q6 -48 21 -10 Q28 18 -23 38 L-66 57 L-84 33Z')
     shape(spots,'M-31 -23 Q-5 -44 15 -14 L-4 -5 L-25 -8Z M-7 7 L15 -6 L9 11 L-11 23Z M-50 3 L-40 -11 L-34 7 L-49 17Z')
     oval('#4b2d20',-23,-1,12,10,-.32);oval('#1b1711',-24,-1,8,8)
     oval('white',-27,-4,2.6,2.6);oval('#d6b28d',-68,43,24,18,-.53)
     oval('#4a3123',-80,39,6,3,-.5)
     shape('#593928','M-85 54 Q-72 54 -53 43 Q-68 57 -85 56Z')
     c.restore()
     c.translate(i===3?143:14,46)
     c.fillStyle='#fffdf3';c.fillRect(0,0,143,85)
     c.fillStyle='#674533';c.fillRect(0,0,143,27);c.fillRect(0,81,143,4)
     c.fillStyle='white';c.font='bold 18px Arial';c.textAlign='center';c.fillText('HELLO',71,20)
     c.fillStyle='#212b26';c.font='italic bold 35px Georgia';c.fillText(name,71,65,135)
     if(born){
       c.textAlign='left';c.fillStyle='#163626';c.font='bold 16px Arial';c.fillText('BORN',3,116)
       c.font='bold 20px Arial';c.fillText(born,3,141,138)
     }
     c.restore()
     c.fillStyle='#213328';c.fillRect(i*300,0,3,264)
   })
   return canvas
 }
 function readProfiles(element,uv){
   element('p','These five names appear on the December 2024 panels. The herd may have changed.','signNote')
   const row=element('div','','profileList'),card=element('canvas','','profileCard')
   card.width=300;card.height=264;card.setAttribute('role','img')
   const caption=element('p','','profileCaption')
   caption.setAttribute('aria-live','polite')
   const art=sign.art||paint()
   for(const [i,[name,born]] of profiles.entries()){
     const button=element('button',name,'',row)
     button.onclick=()=>{
       for(const b of row.children)b.setAttribute('aria-pressed',String(b===button))
       card.getContext('2d').drawImage(art,300*i,0,300,264,0,0,300,264)
       card.setAttribute('aria-label','Illustrated panel for '+name)
       caption.textContent=name+(born?' · Born '+born:'')
     }
   }
   // The whole tray shares a single texture and a single draw call.
   // A tap picks the printed column. Keyboard readers start in the middle.
   const idx=Math.min(profiles.length-1,Math.floor((uv?.x??.5)*profiles.length))
   row.children[idx].click()
   element('p','Look at the patches on two giraffes. Where do their patterns differ?','routeTip')
   element('p','Earthskip illustrations. Panel position estimated.','signNote')
 }
 // HG at 42:19 and 42:36–37 shows a lime three-section tray, distinct
 // from the dated five-name tray above. The headings are visible, but
 // its exact location and body copy are not. Use original spotting cues.
 const species=[
   ['Masai giraffe calf','Look for a smaller giraffe with the same long neck and dark patches as the adults.'],
   ['Masai giraffe','Follow the edges of the brown patches. Can you find two patches with exactly the same outline?'],
   ['Nubian Soemmerring’s gazelle','Look low across the sand for a pale belly, dark stripes on the face and curved horns.']
 ]
 const guideSign={title:'Giraffes and gazelles',source:'giraffe-species',
   x:62.12,z:66.39,angle:-2.687,readHeight:1.19,range:7,arms:[],
   read(element,uv){
     const buttons=element('div','','profileList')
     const card=element('canvas','','profileCard')
     card.width=440;card.height=276;card.setAttribute('role','img')
     const cue=element('p','','profileCaption')
     cue.setAttribute('aria-live','polite')
     for(const [i,[name,tip]] of species.entries()){
       const button=element('button',['Calf','Giraffe','Gazelle'][i],'',buttons)
       button.onclick=()=>{
         for(const b of buttons.children)b.setAttribute('aria-pressed',String(b===button))
         card.getContext('2d').drawImage(guideSign.art,440*i,0,440,276,0,0,440,276)
         card.setAttribute('aria-label',name);cue.textContent=name+' · '+tip
       }
     }
     buttons.children[Math.min(2,Math.floor((uv?.x??.5)*3))].click()
     element('p','EarthSkip field guide based on the exhibit panels.','signNote')
   }}
 function paintSpecies(){
   const canvas=document.createElement('canvas'),c=canvas.getContext('2d')
   canvas.width=1320;canvas.height=276
   const oval=(ink,x,y,w,h,a=0)=>{
     c.fillStyle=ink;c.beginPath();c.ellipse(x,y,w,h,a,0,tau);c.fill()
   }
   for(const [i,[label,tip]] of species.entries()){
     c.save();c.translate(i*440,0)
     c.beginPath();c.rect(0,0,440,276);c.clip()
     const wash=c.createLinearGradient(0,0,0,276)
     wash.addColorStop(0,'#cdf885');wash.addColorStop(1,'#86c94b')
     c.fillStyle=wash;c.fillRect(0,0,440,276)
     c.fillStyle='#31814b';c.fillRect(172,14,255,74);c.fillRect(0,0,4,276)
     c.fillStyle='#fbffe6';c.font='bold 24px Arial';c.textAlign='center'
     if(i<2)c.fillText(label,299,59,233)
     else{c.fillText('Nubian Soemmerring’s',299,45,236);c.fillText('gazelle',299,72)}
     c.textAlign='left';c.fillStyle='#203a20';c.font='bold 17px Arial';c.fillText('LOOK FOR',184,119)
     c.font='18px Arial'
     let line='',y=147
     for(const word of tip.split(' ')){
       if(c.measureText(line+' '+word).width>232){c.fillText(line,184,y);line='';y+=22}
       line+=(line?' ':'')+word
     }
     c.fillText(line,184,y)
     c.translate(68,i===0?125:81)
     if(i===2){
       // The profile and recurved horns distinguish the gazelle at rail distance.
       oval('#c09065',-26,145,56,90,.39);oval('#f7ebce',1,114,31,96,.34)
       for(const offset of [0,12]){
         c.fillStyle='#222e30'
         c.fill(new Path2D('M'+offset+' 4 q-11 -41 -57 -56 q23 -13 53 12 q15 14 18 44 Z'))
       }
       oval('#997451',-21,-9,33,10,.57);oval('#c59a77',33,24,65,25,.58)
       oval('#fff4e5',42,34,50,13,.55);oval('#392e29',51,30,42,5,.62)
     }else{
       oval('#543129',-27,113,36,123,.19);oval('#fce2af',-9,124,33,148,.21)
       for(let j=0;j<8;j++)for(const side of [-1,1])
         oval('#91502a',16+side*14-6*j,36+28*j,12,14,.77*j)
       for(const k of [-13,15]){
         oval('#d39b56',k,-30,6,23);oval('#543129',k,-52,10,9)
         oval('#f2b870',k*2.58,-15,11,27,k*.069)
       }
       oval('#f6d6a1',25,24,64,32,.6)
       for(const k of [-1,0,1])oval('#93572f',27+k*14,19+k*16,9,12,k*.8)
     }
     oval('#462f24',20,14,10,9);oval('white',23,12,2,2)
     oval('#775646',72,58,21,14,.62);oval('#201d18',83,56,5,3)
     c.restore()
   }
   return canvas
 }
 // In the HG pan the nearest basket is to the left of the faux-rock wall
 // with a second cap toward the barn. S16 in habitats/giraffe.md places
 // two possible cap centres near (72,70) and (73,73). Use one between
 // those marks. The exact support geometry and placement are inferred.
 const eastPole={x:72.4,z:71.25}
 function eastBasket(){
   const {x,z}=eastPole,y=H(x,z),steel='#40392f'
   if(!insideBy(x,z,GIRAFFE_RANGE,1.65))return
   const g=group(scene,x,y,z)
   L(g,steel,[0,-.17,0],[0,5.41,0],.098)
   const ring=new T.CylinderGeometry(1,1,1,8)
   B(g,'#dac092',0,5.355,0,1.375,.085,1.375,ring)
   B(g,'#594534',0,5.418,0,1.41,.076,1.41,ring)
   for(let i=0;i<4;i++){
     const r=1.41-.302*i
     add(g,new T.CylinderGeometry(r-.35,r,.17,8),'#866c49',0,5.532+.145*i,0,1,1,1)
   }
   for(let i=0;i<20;i++){
     const a=i*tau/20
     L(g,steel,[.17*S(a),4.04,.17*C(a)],[.706*S(a),4.83,.706*C(a)],.012)
   }
   for(let i=0;i<=3;i++){
     const r=.17+.178*i
     B(g,steel,0,4.04+.263*i,0,1,1,1,new T.TorusGeometry(r,.018,4,20)).rotation.x=pi/2
   }
   B(g,'#a38745',0,4.353,0,.348,.22,.348)
   YARD_SOLIDS.push([x,z,.25])
   giraffeFeeder(x,z,y)
   // Stripped browse tied beside the kerb, just beyond the clipped hedge.
   for(const [x,z] of [[68.92,69.14],[65.4,70.85]]){
     const rack=group(scene,x,H(x,z),z,.44)
     L(rack,steel,[0,-.16,0],[0,.9,0],.047)
     L(rack,steel,[-.37,.87,0],[.37,.87,0],.029)
     for(let j=-2;j<=2;j++){
       const dx=j*.215,h=1.68-.129*Math.abs(j),dz=S(2.6*j)*.29
       L(rack,'#68503f',[0,.02,0],[dx,h,dz],.022)
       L(rack,'#755c42',[dx*.65,h*.65,dz*.65],[dx+.177,h-.14,dz-.14],.012)
     }
     YARD_SOLIDS.push([x,z,.145])
   }
 }
 function mount(p,paintPanel,w,d,count){
   const {x,z,angle,readHeight:h}=p,y=H(x,z)
   const g=group(scene,x,y,z,angle),frame=group(g,0,h,0)
   frame.rotation.x=-.84
   for(const u of [-1.02,1.02]){
     Q(g,'#272727',u,h/2-.12,0,.085,h+.04,.09)
     Q(frame,'#272727',u,0,-.084,.116,.22,.07)
   }
   Q(frame,'#242721',0,0,-.025,w+.04,d+.04,.05)
   EarthMotion.addPackOBB(trailSolids,x,z,-angle,-w/2,w/2,-.23,.23,y-.2,y+h+.2)
   ZooSigns.readable.push(p)
   if(cpu){
     for(let i=0;i<count;i++)Q(frame,'#89be47',((i+.5)/count-.5)*w,0,.006,w/count-.01,d,.01)
     return
   }
   const tex=new T.CanvasTexture(p.art=paintPanel())
   tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4
   const front=new T.Mesh(new T.PlaneGeometry(w,d),
     new T.MeshLambertMaterial({map:tex,emissiveMap:tex,emissive:0x555555}))
   front.position.z=.004;front.receiveShadow=true
   front.userData.sign=p;frame.add(front);ZooSigns.meshes.push(front)
 }
 function eachSpan(points,maxLength,f){
   for(let i=1;i<points.length;i++){
     const [x,z]=points[i-1],[u,v]=points[i],n=Math.ceil(Math.hypot(x-u,z-v)/maxLength)
     const dx=(u-x)/n,dz=(v-z)/n
     for(let j=0;j<n;j++)f(x+j*dx,z+j*dz,dx,dz)
   }
 }
 // Reuse the existing animated leaf atlas and culling batches. Add
 // these after the bare-sand filter, which covers the old yard polygon.
 function addFoliage(edge){
   // The palm and narrow trunk interrupt the hedge beside the bend.
   for(const [x,z,h,r] of [[68.7,64.3,6.4,.158],[60.18,68.54,8.7,.114]]){
     const y=H(x,z)
     L(scene,'#7d6954',[x,y,z],[x+.28,y+h,z],1,new T.CylinderGeometry(r*.76,r,1,9))
     for(let i=0;i<10;i++)B(scene,'#75614a',x+.28*i/10,y+h*i/10,z,r*(1.06-.025*i),.08,r*(1.06-.025*i),rod)
     patches.push([x+.28,y+h,z,4.86,4.72,4])
   }
   let k=0
   eachSpan(edge.slice(0,4),.43,(x,z,dx,dz)=>{
     const l=Math.hypot(dx,dz)
     for(const offset of [.57,1.12,1.76]){
       const u=x+dx/2+dz*offset/l,v=z+dz/2-dx*offset/l
       patches.push([u,H(u,v)+.61+.02*S(k*1.3),v,.93,.74+.05*C(k),k++%4])
     }
     // HG 42:12–42:20. Orange new growth is concentrated above a clipped hedge.
     if(x>68.8&&x<73.5){
       const u=x+dz/l,v=z-dx/l,h=1.52+1.06*S(k*.19)**2
       patches.push([u,H(u,v)+h*.6,v,1.46,h,k%4])
       for(let j=-2;j<=2;j++){
         const g=group(scene,u+j*.16,H(u,v)+h*.78+.13*S(j+k),v+j*.09,k+j)
         L(g,'#684d36',[0,-.8,0],[.14,.27,0],.012)
         for(let i=0;i<8;i++){
           const stem=group(g,.015*i,i*.052-.09,0,i*2.4)
           B(stem,['#718635','#af8835','#ef9441','#d44830'][i>>1],.062,0,0,.135,.019,.047,bud).rotation.z=.88
         }
       }
     }
   })
 }
 const bud=new THREE.OctahedronGeometry(1)
 function build(edge){
   // HG walk 42:12–42:20. Thin upper cable, round steel handrail, clipped
   // planting behind it. A solid only as high as the actual rail leaves
   // the line of sight to the habitat unobstructed.
   const front=edge.slice(0,4),iron='#464349'
   let state=351
   const random=()=>((state=state*16807%2147483647)/2147483647)
   const shrub=new T.IcosahedronGeometry(1,0)
   // A clipped crown of small opposed leaves. Reuse the same geometry
   // in the static rail batch, with no per-leaf meshes at render time.
   const tuft=new T.BufferGeometry(),vertices=[]
   for(let i=0;i<6;i++){
     const a=2.4*i,l=.075+.062*C(i*4),x=.114*S(a*3),z=.119*C(a*3),y=.029*C(a)
     const u=l*S(a),v=l*C(a)
     vertices.push(x,y,z,x+u*.5+.044*C(a),y+.036,z+v*.5-.044*S(a),x+u,y+.058,z+v,
       x,y,z,x+u,y+.058,z+v,x+u*.5-.044*C(a),y+.036,z+v*.5+.044*S(a))
   }
   tuft.setAttribute('position',new T.Float32BufferAttribute(vertices,3));tuft.computeVertexNormals()
   eachSpan(front,2.35,(x,z,dx,dz)=>{
     const u=x+dx,v=z+dz,y=H(x,z),h=H(u,v),len=Math.hypot(dx,dz),a=Math.atan2(-dz,dx)
     L(scene,iron,[x,y-.12,z],[x,y+1.09,z],.036)
     B(scene,'#676168',x,y+1.094,z,.041,.015,.041,rod)
     B(scene,'#2f2e2c',x,y+.137,z,.063,.036,.063,rod)
     for(const [level,width] of [[.37,.013],[.597,.006],[.83,.038],[1.05,.006]]){
       L(scene,width<.01?'#b2a893':iron,[x,y+level,z],[u,h+level,v],width)
     }
     EarthMotion.wall(trailSolids,x,z,u,v,Math.min(y,h)-.16,Math.max(y,h)+1.09,.042)
     const g=group(scene,(x+u)/2,(h+y)/2,(v+z)/2,a)
     Q(g,'#bba488',0,-.065,-.24,len+.01,.38,.38)
     Q(g,'#4f6025',0,.31,-1.22,len+.04,.62,1.56)
     // Stagger the crowns along both the front face and the top.
     for(let i=0;i<6;i++){
       const t=(i+.5)/6-.5
       for(const side of [.68,1.26,1.74]){
         const col=['#47572b','#516529','#556f2d','#3c562c','#495922'][Math.floor(random()*5)]
         B(g,col,t*len,.563+(h-y)*t+random()*.045,-side,.42,.126,.49,shrub).rotation.y=random()
         for(let j=0;j<3;j++){
           const k=i*.37+j*2+.52*side
           B(g,['#718f29','#9db93b','#a9bc45','#87993b','#667c2d'][(i+j)%5],t*len+.16*C(k),.681+(h-y)*t+.023*S(k*3),-side+.21*S(k),1,1,1,tuft).rotation.y=k
         }
       }
     }
   })
   const back=[front[0],...rim,front.at(-1)]
   eachSpan(back,2.9,(x,z,dx,dz)=>{
     const u=x+dx,v=z+dz,y=H(x,z),h=H(u,v)
     const g=group(scene,x+dx/2,(y+h)/2,z+dz/2,Math.atan2(-dz,dx))
     Q(g,'#ac9176',0,.015,0,Math.hypot(dx,dz)+.02,.53,.32)
     Q(g,'#d1b596',0,.29,0,Math.hypot(dx,dz)+.02,.06,.36)
   })
   mount(sign,paint,3.12,.55,5)
   mount(guideSign,paintSpecies,2.56,.535,3)
   eastBasket()
 }
 return {connect,onApron,build,rim,addFoliage,eastPole}
})()
