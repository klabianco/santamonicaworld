// Front Street, looking out from the main gates. See docs/zoo/signs.md.
// Offsets are fitted to the mapped paths and video, not survey coordinates.
const ZooPlaza=(()=>{
 // Share the sign atlas. Reserve 512 × 358 between the timber sign and
 // green folding panels. The drawing uses the same paths as the walk.
 function directory(p,paint,c){
   const {x,z,angle}=p,y=H(x,z),g=group(scene,x,y,z,angle)
   const stone='#a6937d',iron='#2a3532'
   for(const [h,w,d,t,color] of [[.25,4.56,.78,.74,stone],[.61,4.59,.82,.067,'#b8a78e'],
     [1.56,4.39,.18,1.87,iron],[2.51,4.44,.22,.067,iron]])Q(g,color,0,h,0,w,t,d)
   for(const u of [-2.17,-1.08,1.08,2.17])Q(g,iron,u,1.6,.095,.04,1.8,.052)
   EarthMotion.addPackOBB(trailSolids,x,z,-angle,-2.29,2.29,-.41,.41,y-.4,y+2.57)
   // Low masonry returns into the planting. The footway passes between
   // this corner and the edge of the tour queue.
   for(const side of [-1,1]){
     Q(g,stone,side*2.19,.26,-.9,.25,.73,1.8)
     Q(g,'#b8a78e',side*2.19,.61,-.9,.28,.07,1.88)
     EarthMotion.addPackOBB(trailSolids,x,z,-angle,side*2.19-.14,side*2.19+.14,0,1.84,y-.5,y+.66)
   }
   bake(scene)
   if(!paint)return
   c.save();c.translate(806,1678)
   function box(x,y,w,h,color){c.fillStyle=color;c.fillRect(x,y,w,h)}
   function title(s,x,y,size,w,color='#fff'){
     c.font='bold '+size+'px Arial';c.fillStyle=color;c.textAlign='center';c.textBaseline='middle';c.fillText(s,x,y,w)
   }
   const purple='#453264',leaf='#156642'
   box(0,72,512,218,'#eceada');box(0,266,512,24,purple)
   box(122,72,266,194,leaf);box(126,78,258,182,'#fffdf1')
   // The zoo entrance belongs at the bottom of this physical board.
   c.save();c.beginPath();c.rect(126,78,258,182);c.clip()
   c.translate(302,162);c.rotate(Math.PI*.5);c.scale(.194,.303)
   c.strokeStyle='#29704f';c.lineWidth=5
   line(c,data.boundary);c.fillStyle='#7caa66';c.fill()
   for(const [poly] of data.water){c.strokeStyle='#468385';line(c,poly);c.fillStyle='#58a8b5';c.fill()}
   for(const [,,,points] of data.paths){c.strokeStyle='#fffce4';c.lineWidth=6;line(c,points)}
   for(const q of ZooSigns.posts)if(q.id){
     c.beginPath();c.arc(q.x,q.z,8,0,tau);c.fillStyle='#a92437';c.fill()
   }
   c.restore()
   // These panels change. Use categories from the filmed notices and
   // avoid displaying old opening times, dated offers or a false QR code.
   box(0,72,122,32,purple);title('ZOO HOURS',61,88,14,112)
   for(const [i,name] of ['Skyfari Aerial Tram','Guided Bus Tour','Panda Ridge','Miniature Train'].entries()){
     title(name,60,126+i*31,11.8,109,leaf)
     box(12,140+i*31,96,1,'#b2b1a3')
   }
   box(388,72,124,194,'#7c2b23')
   title('Animals',450,97,22,106);title('in Action',450,121,22,106)
   c.save();c.beginPath();c.arc(450,186,49,0,tau);c.clip()
   // Original small illustration in place of the photographed advert.
   box(394,134,112,112,'#97b2b0');box(394,170,112,78,'#aa9c62')
   const oval=(x,y,rx,ry,angle,fill)=>{
     c.beginPath();c.ellipse(x,y,rx,ry,angle,0,tau);c.fillStyle=fill;c.fill()
   }
   for(let i=0;i<16;i++)oval(402+i*6,163+5*C(i),11,9,0,i%2?'#516337':'#667149')
   for(const u of [414,424,449,456])box(u,197,6,23,'#61554e')
   oval(435,189,32,19,0,'#756962');oval(457,187,13,19,-.54,'#83756b')
   oval(471,195,16,10,.49,'#91847a');oval(461,178,3,6,-.35,'#655750')
   c.fillStyle='#e2d9bf';c.beginPath();c.moveTo(476,192);c.lineTo(489,180);c.lineTo(484,197);c.fill()
   oval(469,190,1.7,1.7,0,'#191d19')
   c.restore()
   title('Urban Jungle',450,249,14,105)
   title('← Rentals',61,278,16,107)
   title('Rondavel/Restrooms →',420,278,15,170)
   c.shadowColor='#163d26';c.shadowOffsetY=2;c.shadowBlur=2
   title('San Diego Zoo',256,49,48,359,'#e9f1db')
   c.shadowBlur=0;c.shadowOffsetY=0
   title('San Diego Zoo',256,47,46,355,'#258344')
   c.restore()
   const deg=90-angle*180/pi
   // The black frame blocks the reverse face. Only the plaza side is printed.
   paint.face(x+.14*S(angle),y+1.842,z+.14*C(angle),deg,4.34,2.46,[806,1678,512,290],.012,true)
   paint.commit()
 }
 // The front-plaza gorilla bronzes are useful fixed landmarks. Model
 // only the names we can read. The casting profiles and spacing are estimates.
 function bronze(x,z,angle,name){
   const base=H(x,z),g=group(scene,x,base,z,angle)
   const stone='#af8f72',metal='#35433f',patina='#46534e',shadow='#232e2c'
   Q(g,'#735844',0,.43,0,1.04,1.22,.84)
   for(const [i,w] of [1.1,1.16,1.21].entries())Q(g,i===1?'#99785f':stone,0,.99+i*.055,0,w,.082,w-.19)
   Q(g,'#452f27',0,.56,.435,.61,.66,.041)
   placard(g,0,.77,.459,.54,.105,null,[[name,.5,.85,'#edd5a6']])
   EarthMotion.addPackOBB(trailSolids,x,z,-angle,-.6,.6,-.51,.51,base-.36,base+2.06)
   const head=group(g,0,1.14,0,name==='MBONGO'?-.19:.17)
   // An elliptical loft gives the bronze a flat contact patch and a
   // continuous taper from shoulder to brow. The face looks over the rim.
   const v=[],ix=[],n=22
   for(const [i,[h,w,d,offset]] of [[0,.47,.311,-.022],[.13,.48,.32,-.03],[.304,.446,.31,-.046],
     [.44,.36,.276,-.071],[.565,.24,.238,-.082],[.756,.199,.196,-.042],[.84,.134,.143,-.055],[.879,0,0,-.056]].entries()){
     for(let j=0;j<n;j++){
       const a=j*tau/n,t=i*n+j,k=i*n+(j+1)%n
       v.push(w*S(a),h,d*C(a)+offset)
       if(i)ix.push(t-n,k-n,t,t,k-n,k)
     }
   }
   const body=new T.BufferGeometry()
   body.setAttribute('position',new T.Float32BufferAttribute(v,3));body.setIndex(ix);body.computeVertexNormals()
   B(head,metal,0,0,0,1,1,1,body)
   B(head,metal,0,.542,.125,.212,.223,.176,round)
   B(head,patina,0,.38,.263,.155,.117,.124,round)
   B(head,metal,0,.31,.277,.13,.079,.097,round)
   B(head,shadow,0,.334,.376,.092,.009,.01)
   B(head,patina,0,.495,.314,.119,.072,.079,round)
   for(const s of [-1,1]){
     B(head,shadow,.054*s,.479,.385,.025,.014,.011).rotation.z=s*.58
     B(head,shadow,.088*s,.563,.285,.038,.022,.014)
     B(head,metal,.088*s,.601,.27,.116,.045,.066,round).rotation.z=-s*.17
     B(head,metal,s*.31,.178,.124,.106,.178,.086,round).rotation.z=s*.3
   }
 }
 function lamp(x,z){
   const y=H(x,z),g=group(scene,x,y,z),paint='#243d35'
   for(const [h,r,t] of [[.08,.4,.21],[.217,.24,.11],[.415,.166,.37],[.63,.143,.07],[2.27,.077,3.29],[3.95,.161,.14],[4.54,.14,.045]])
     B(g,h<.1?'#bca990':paint,0,h,0,r,t,r,rod)
   B(g,'#f6f1dc',0,4.248,0,.195,.293,.195,round)
   B(g,paint,0,4.62,0,.063,.092,.063)
   EarthMotion.addPackSolid(trailSolids,x,z,.408,y-.3,y+4.67)
 }
 function build(){
   // Move the coarse three-metre canopy behind the map, keeping the
   // foliage and the trunk contact together, clear of the printed face.
   const tree=data.trees.find(([x,z,h])=>x===146&&z===250&&h===3)
   if(tree){tree[0]=144;tree[1]=249}
   bronze(138.4,264.12,1.96,'MBONGO')
   bronze(133.67,265.84,1.82,'NGAGI')
   lamp(136.57,263.9)
   lamp(137.36,276.56)
   for(const [x,z] of [[137.36,264.03],[135.54,264.51],[138.08,275.53]]){
     const y=H(x,z),g=group(scene,x,y,z)
     B(g,'#bd8a51',0,.353,0,.352,.79,.352,new T.CylinderGeometry(1,.61,1,12))
     B(g,'#d3a568',0,.716,0,.37,.076,.37,rod)
     patches.push([x,y+1.022,z,1.08,1.12,6])
     for(let j=0;j<8;j++)B(g,j%3?'#ece7d2':'#b34366',.27*C(j*2.4),.947+.07*C(j),.27*S(j*2.4),.054)
     EarthMotion.addPackSolid(trailSolids,x,z,.365,y-.21,y+.86)
   }
   // Thick planting behind and beside sign 4, divided by the actual
   // Treetops path. Keep the two approaches open at foot and eye level.
   for(const [x,z,h] of [[120,261,4.6],[121.8,263.8,3.7],[120.9,258.9,4.3],[120,251,4],[117,251,5.8],[142.9,249.9,4.2],[144.1,249.5,5]]){
     const y=H(x,z)
     for(let j=0;j<6;j++)patches.push([x+1.2*S(j),y+1.02+.3*C(j),z+C(j),3.15,3.36,6+j%2])
     L(scene,'#796449',[x,y-.25,z],[x+.28,y+h,z],.18)
     patches.push([x+.28,y+h,z,6.25,5.49,5],[x,y+h*.71,z,4.85,4.5,4])
     EarthMotion.addPackSolid(trailSolids,x,z,.18,y-.3,y+h)
   }
   bake(scene)
 }
 return {directory,build}
})()
