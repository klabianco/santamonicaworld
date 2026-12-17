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
 function mount(){
   const p=sign,{x,z,angle,readHeight:h}=p,y=H(x,z),w=3.12,d=.55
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
     for(let i=-2;i<=2;i++)Q(frame,'#719e4c',i*w/5,0,.006,w/5-.01,d,.01)
     return
   }
   const tex=new T.CanvasTexture(p.art=paint())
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
   let k=0
   eachSpan(edge.slice(0,4),.43,(x,z,dx,dz)=>{
     const l=Math.hypot(dx,dz)
     for(const offset of [.57,1.12,1.76]){
       const u=x+dx/2+dz*offset/l,v=z+dz/2-dx*offset/l
       patches.push([u,H(u,v)+.61+.02*S(k*1.3),v,.93,.74+.05*C(k),k++%4])
     }
     // HG 42:12–42:20. Orange new growth is concentrated above a clipped hedge.
     if(x>59&&x<68){
       const u=x+dz/l,v=z-dx/l,h=1.32+.79*S(k*.19)**2
       patches.push([u,H(u,v)+h*.6,v,1.46,h,k%4])
       for(let j=-2;j<=2;j++){
         const g=group(scene,u+j*.16,H(u,v)+h*.78+.13*S(j+k),v+j*.09,k+j)
         L(g,'#684d36',[0,-.8,0],[.14,.27,0],.012)
         for(let i=0;i<8;i++){
           const stem=group(g,.015*i,i*.052-.09,0,i*2.4)
           B(stem,['#798630','#ac8a36','#df822e','#ce4930'][i>>1],.062,0,0,.135,.019,.047,bud).rotation.z=.88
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
   const front=edge.slice(0,4),iron='#373739'
   let state=351
   const random=()=>((state=state*16807%2147483647)/2147483647)
   const shrub=new T.IcosahedronGeometry(1,0)
   eachSpan(front,2.35,(x,z,dx,dz)=>{
     const u=x+dx,v=z+dz,y=H(x,z),h=H(u,v),len=Math.hypot(dx,dz),a=Math.atan2(-dz,dx)
     L(scene,iron,[x,y-.12,z],[x,y+1.09,z],.036)
     for(const [level,width] of [[.37,.018],[.83,.034],[1.05,.006]]){
       L(scene,level>1?'#968d7b':iron,[x,y+level,z],[u,h+level,v],width)
     }
     EarthMotion.wall(trailSolids,x,z,u,v,Math.min(y,h)-.16,Math.max(y,h)+1.09,.042)
     const g=group(scene,(x+u)/2,(h+y)/2,(v+z)/2,a)
     Q(g,'#bba488',0,-.065,-.24,len+.01,.38,.38)
     Q(g,'#344721',0,.23,-1.22,len+.04,.48,1.56)
     // Stagger the crowns along both the front face and the top.
     for(let i=0;i<6;i++){
       const t=(i+.5)/6-.5
       for(const side of [.68,1.26,1.74]){
         const col=['#47572b','#516529','#556f2d','#3c562c','#495922'][Math.floor(random()*5)]
         B(g,col,t*len,.4+(h-y)*t+random()*.06,-side,.42,.15,.49,shrub).rotation.y=random()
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
   mount()
 }
 return {connect,onApron,build,rim,addFoliage}
})()
