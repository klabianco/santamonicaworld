// Numbers are the venue's November 2026 map locators, never indices into stops.
// Coordinates are reconstructed local metres. Bearings point down a path,
// clockwise from north, independent of the approach. See docs/zoo/signs.md.
const ZooSigns=(()=>{
 const posts=[]
 function post(id,x,z,source,...arms){
   posts.push({id,x,z,source,arms:arms.map(([deg,street,...labels])=>({deg,street,labels}))})
 }
 const front='FRONT ST.',park='PARK WAY',lower='LOWER PARK WAY',upper='UPPER PARK WAY'
 post(1,166.2,379,'map',[69,'','Skyfari East'],[336,front,'Reptile House','Zoo Exit'],[159,'','Wildlife Explorers Basecamp'])
 // Filmed from the west in September 2024. The opposite header has
 // no visible destinations. A header alone isn't a turn suggestion.
 post(2,148.6,311.4,'sweets',[351,front,'Zoo Exit','Outback','Africa Rocks'],[171,front])
 post(3,137.5,297.9,'map',[165,'','Reptile House'],[269,'MONKEY TRAIL','Lost Forest'],[340,front,'Zoo Exit'])
 // The camera comes through the gates facing west. The only confirmed
 // street on this pole is Front St. Keep the partly hidden left arm separate.
 post(4,124.7,258.1,'plaza',[340,front,'Restrooms','Outback','Africa Rocks'],[160,front,'Zoo Exit','Skyfari'])
 // The Treetops blade is photographed separately from the numbered locator.
 post(null,121.6,252,'treetops',[261,'TREETOPS WAY','Panda Ridge','Tiger Trail','Lost Forest','Treetops Room','Albert’s Restaurant'])
 // Restrooms is on a separate dark arm. Outback is obscured by this arm.
 post(5,124.6,227.45,'sandwich',[10,front,'Outback','Urban Jungle','Africa Rocks','Rondavel Room'],[190,front,'Zoo Exit'],[68,'','Restrooms'])
 post(6,154.35,127.5,'front',[26,front,'Outback','Sydney’s Grille','Africa Rocks'],[206,front,'Lost Forest','Zoo Exit','Restrooms'])
 post(8,144.75,-3.85,'sydney',[325,front,'Africa Rocks','Urban Jungle','Restrooms','Elephant Odyssey'])
 post(9,105.7,-88.9,'map',[314,'','Africa Rocks','Elephant Odyssey'],[142,front,'Outback','Zoo Exit'])
 // HG 12:04–12:07. At the break in the road guard opposite the
 // restrooms. Four blades point back towards the Kopje windows.
 post(10,12.7,-200.96,'kopje',[90,front,'Outback','Urban Jungle','Zoo Exit'])
 post(11,46.2,171.1,'center',[48,'CENTER ST.','Outback','Urban Jungle','Zoo Exit'],[264,'','Sun Bear Trail','Asian Passage','Africa Rocks','Restrooms'])
 post(13,-69.5,198.1,'map',[213,'LOWER CENTER ST.','Panda Ridge','Lost Forest'],[330,'','Africa Rocks'],[67,'','Sun Bear Trail','Zoo Exit'])
 post(14,-172.9,341.4,'map',[137,'HIPPO TRAIL','Lost Forest'],[42,lower,'Panda Ridge','Asian Passage'],[222,lower,'Eagle Trail'])
 post(15,-216,376.5,'map',[219,lower,'Eagle Trail'],[39,lower,'Panda Ridge','Hippo Trail'])
 post(16,-302.6,437.7,'map',[280,upper,'Polar Bear Plunge','Skyfari West'],[40,'EAGLE TRAIL','Panda Ridge'])
 post(17,-350.6,370.6,'polar',[162,park,'Lost Forest','Panda Canyon','Hippo Trail'],[55,park,'Skyfari','Elephant Odyssey','Africa Rocks'])
 post(18,-296.8,260,'map',[277,'','Skyfari West'],[185,upper,'Polar Bear Plunge'],[76,upper,'Elephant Odyssey','Bashor Bridge'])
 post(19,-208.5,228.1,'map',[251,upper,'Skyfari West','Polar Bear Plunge'],[71,upper,'Elephant Odyssey','Bashor Bridge'])
 post(20,-181.4,219.3,'map',[207,upper,'Skyfari West','Polar Bear Plunge'],[342,'','Elephant Odyssey'],[119,'BASHOR BRIDGE','Lost Forest','Zoo Exit'])
 // The gate directory is a map, not another numbered junction.
 const directory={x:149.3,z:251.87,source:'directory',arms:[]}
 // A distinct timber sign at the end of the pedestrian stretch. The red
 // number farther along the trail is not printed on this board.
 const detour={x:123.35,z:-76.65,source:'timber',title:'Africa Rocks',arms:[
   {deg:265,street:'',labels:['Africa Rocks','Elephant Odyssey']}
 ]}
 const board={x:144.36,z:251.46,angle:.72,source:'welcome',title:'Front Street map',arms:[
   {deg:165,street:'',labels:['Rentals']},{deg:342,street:'',labels:['Rondavel/Restrooms']}
 ]}
 const readable=[...posts,directory,detour,board]
 const palette={
   'Outback':'#63334b','Sydney’s Grille':'#63334b','Urban Jungle':'#a73e19',
   'Panda Ridge':'#5556a5','Panda Canyon':'#733632','Asian Passage':'#514980',
   'Africa Rocks':'#555c37','Elephant Odyssey':'#785136','Skyfari':'#207c90',
   'Skyfari West':'#207c90','Skyfari East':'#207c90','Wildlife Explorers Basecamp':'#ad4d27',
   'Tiger Trail':'#e3ce99','Sun Bear Trail':'#e3ce99','Hippo Trail':'#e3ce99',
   'Reptile Walk':'#9e3931','Reptile House':'#9e3931','Polar Bear Plunge':'#397592',
   'Restrooms':'#f6f5f1','Rondavel Room':'#f6f5f1','Zoo Exit':'#f6f5f1','Bus Tour':'#843829'
 }
 const ink=(title,street,id)=>street?'#f0cd65':title==='Restrooms'&&(id===4||id===5)?'#392e49':id===4&&title==='Skyfari'?'#853146':palette[title]||'#196862'
 const light=bg=>['#f0cd65','#e3ce99','#f6f5f1'].includes(bg)
 const relative=(deg,yaw)=>((deg+yaw*180/Math.PI)%360+540)%360-180
 function nearestPost(x,z,max=18){
   let hit=null
   for(const p of posts)if(p.id){
     const d=Math.hypot(x-p.x,z-p.z)
     if(d<max){hit=p;max=d}
   }
   return hit
 }
 // Single atlas. Keep directional letters upright on both sides of each
 // blade. The pointed end stays in the same place when read from behind.
 const meshes=[]
 let sheet,pen,material,labels,row
 function startSheet(){
   sheet=document.createElement('canvas');sheet.width=sheet.height=2048
   pen=sheet.getContext('2d')
   labels=new Map();row=0
   const t=new T.CanvasTexture(sheet)
   t.colorSpace=T.SRGBColorSpace;t.anisotropy=4
   material=new T.MeshLambertMaterial({map:t,emissiveMap:t,emissive:0x87847c,alphaTest:.46})
 }
 function labelTile(title,street,id){
   const bg=ink(title,street,id)
   const key=bg+title
   if(labels.has(key))return labels.get(key)
   const left=row%4*512+4,top=Math.floor(row++/4)*96+4,w=504,h=88
   if(top+h>1250)throw Error('Zoo sign lettering atlas is full')
   pen.fillStyle=bg;pen.fillRect(left,top,w,h)
   pen.fillStyle=light(bg)?'#19202a':'#fffdfa'
   pen.font='bold '+(street?53:50)+'px Arial'
   pen.textAlign='center';pen.textBaseline='middle'
   pen.fillText(title,left+w*(title==='Restrooms' ? .405 : .5),top+h*.52,w-33)
   if(title==='Restrooms'){
     for(let i=0;i<2;i++){
       const x=left+365+40*i,y=top+21
       pen.beginPath();pen.arc(x,y,7,0,tau);pen.fill()
       pen.fillRect(x-10,y+9,20,19)
       if(i){pen.beginPath();pen.moveTo(x,y+5);pen.lineTo(x-15,y+33);pen.lineTo(x+15,y+33);pen.fill()}
       for(const side of [-1,1])pen.fillRect(x+5*side-3,y+22,6,24)
     }
   }
   const area=[left+2,top+2,w-4,h-4]
   labels.set(key,area);return area
 }
 function plate(ctx,id,x,y,r){
   const disk=(radius,color)=>{ctx.fillStyle=color;ctx.beginPath();ctx.arc(x,y,r*radius,0,tau);ctx.fill()}
   disk(1,'#822836');disk(.94,'#ba2542');disk(.74,'#f0c3ae');disk(.716,'#b31e3a')
   ctx.fillStyle='#fffdf7';ctx.textAlign='center';ctx.textBaseline='middle'
   ctx.font='bold '+r*(id<10?1.12:.90)+'px Arial'
   ctx.fillText(id,x,y+.035*r)
   ctx.font='bold '+r*.168+'px Arial'
   for(const [text,sign] of [['MAP',1],['LOCATION',-1]]){
     Array.from(text).forEach((c,i)=>{
       ctx.save();ctx.translate(x,y);ctx.rotate((i-(text.length-1)*.5)*.206*sign)
       ctx.fillText(c,0,-sign*r*.832);ctx.restore()
     })
   }
 }
 function graphic(p){
   const pos=[],uv=[]
   function face(x,y,z,deg,w,h,area,depth=.024,frontOnly=false){
     // Local +X points along the arm. Its broad face looks 90° to the right.
     const a=deg*pi/180,dx=S(a),dz=-C(a)
     const [l,t,ww,hh]=area
     for(const side of frontOnly?[1]:[1,-1]){
       for(const [u,v] of [[0,0],[1,0],[1,1],[0,0],[1,1],[0,1]]){
         const s=(u-.5)*w*side
         pos.push(x+s*dx-depth*side*dz,y+(v-.5)*h,z+s*dz+depth*side*dx)
         uv.push((l+u*ww)/2048,1-(t+(1-v)*hh)/2048)
       }
     }
   }
   function commit(){
     if(!pos.length)return
     const geo=new T.BufferGeometry()
     geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
     geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
     geo.computeVertexNormals()
     const mesh=new T.Mesh(geo,material)
     mesh.userData.sign=p
     mesh.receiveShadow=true
     scene.add(mesh);meshes.push(mesh)
   }
   return {face,commit}
 }
 function makePost(p){
   const {x,z,id}=p,y=H(x,z),steel='#939899',band='#34373c'
   const top=3.34, cap=top+.61
   const g=group(scene,x,y,z)
   const cylinder=(col,h,r,dy)=>B(g,col,0,h,0,r,dy,r,rod)
   cylinder(steel,1.69,.082,3.91);cylinder(band,.043,.142,.115)
   cylinder(band,top+.175,.091,.06)
   EarthMotion.addPackSolid(trailSolids,x,z,.091,y-.3,y+cap)
   const paint=cpu?null:graphic(p)
   const rows=Math.max(...p.arms.map(a=>a.labels.length+!!a.street))
   for(let j=0;j<rows;j++)cylinder(band,top-j*.267,.092,.117)
   for(const [i,{deg,street,labels}] of p.arms.entries()){
     const a=deg*pi/180,arm=group(g,0,0,0,pi/2-a)
     const names=street?[street,...labels]:labels
     names.forEach((title,j)=>{
       const road=!!street&&j===0
       // Mount secondary turn-offs below the main pair of street blades.
       const height=top-(j+(i>=2?(id===5?1.36:rows):0))*.267
       const w=road?1.33:1.37,cy=.09+w/2
       Q(arm,band,cy,height,0,w+.012,.252,.038)
       Q(arm,ink(title,road,id),cy,height,0,w,.234,.042)
       if(!road){
         const head=new T.ConeGeometry(.173,.188,4)
         head.scale(.958,1,.15).rotateZ(-pi/2)
         B(arm,'#30303a',w+.18,height,0,1,1,1,head)
       }
       Q(arm,band,.096,height,.008,.087,.103,.054)
       if(paint)paint.face(x+cy*S(a),y+height,z-cy*C(a),deg,w,.234,labelTile(title,road,id))
     })
   }
   if(id){
     // The discs face the arriving visitor even where the blades follow
     // the route straight ahead. The low plate straddles the post.
     // At 8 both discs share the blade face toward the approach (HG 06:38).
     const facing=id===5?37:id===10?0:p.arms[0].deg
     const a=facing*pi/180
     for(const [h,r,depth] of [[cap,.334,.097],[1.43,.132,.19]]){
       if(id===10&&h!==cap)continue
       B(g,'#8e2734',0,h,0,r,depth,r,new T.CylinderGeometry(1,1,1,28)).rotation.set(pi/2,pi/2-a,0,'YXZ')
       if(paint){
         const u=(id-1)%10*204+2,v=1260+Math.floor((id-1)/10)*204
         if(h===cap)plate(pen,id,u+100,v+100,100)
         paint.face(x,y+h,z,facing,2*r,2*r,[u,v,200,200],depth/2+.003)
       }
     }
   }
   bake(scene);paint?.commit()
 }
 function directoryBoard(){
   const p=directory,{x,z}=p,y=H(x,z),angle=1.84
   const g=group(scene,x,y,z,angle),frame='#536259',foot='#293734'
   const panel=cpu?null:graphic(p)
   for(const s of [-1,1]){
     const u=.422*s
     Q(g,frame,u,1.14,0,.803,1.96,.068)
     for(const side of [-1,1]){
       Q(g,foot,u+.308*side,.09,0,.035,.28,.039)
       Q(g,foot,u+.308*side,.027,0,.066,.06,.53)
     }
     if(!panel)continue
     const cx=1330+(s+1)*162,cy=1690
     pen.save();pen.translate(cx,cy);pen.scale(.485,.485)
     pen.fillStyle=s<0?'#65a443':'#fdfaf0';pen.fillRect(0,0,300,720)
     pen.textAlign='center';pen.textBaseline='middle'
     function title(t,yy,size,col){pen.fillStyle=col;pen.font='bold '+size+'px Arial';pen.fillText(t,150,yy,283)}
     if(s<0){
       title('Looking',65,59,'white');title('for a',125,59,'white');title('Map?',190,65,'white')
       pen.fillStyle='#214f38';pen.fillRect(0,244,300,476)
       pen.save();pen.translate(156,462);pen.rotate(.21);pen.fillStyle='#142927';pen.beginPath()
       pen.roundRect(-102,-180,204,356,27);pen.fill();pen.fillStyle='#fbfdf4';pen.fillRect(-93,-152,186,302)
       pen.scale(.226,.226);pen.translate(54,-80);pen.strokeStyle='#3f8842';pen.lineWidth=11
       for(const [,,,path] of data.paths)line(pen,path)
       pen.restore();title('Open the map',674,30,'white')
     }else{
       pen.fillStyle='#207c5a';pen.fillRect(0,0,300,128)
       const circle=(u,v,r,col)=>{pen.fillStyle=col;pen.beginPath();pen.arc(u,v,r,0,tau);pen.fill()}
       for(const i of [-1,1])circle(150+i*58,83,29,'#18251e')
       circle(150,132,77,'#faf8eb')
       for(const i of [-1,1]){
         pen.save();pen.translate(150+29*i,132);pen.rotate(-i*.54);pen.scale(.75,1.25);circle(0,0,21,'#162c23');circle(i*3,-4,5,'#faf8eb');pen.restore()
       }
       circle(150,159,9,'#162c23')
       title('P A N D A',240,47,'#143126');title('R I D G E',293,44,'#143126')
       title('Check today’s',414,32,'#196843');title('access at the',458,32,'#196843');title('entrance',502,32,'#196843')
       pen.fillStyle='#207c5a';pen.fillRect(0,646,300,74)
     }
     pen.restore()
     panel.face(x+u*C(angle),y+1.14,z-u*S(angle),90-angle*180/pi,.761,1.91,[cx,cy,145,349],.037)
   }
   EarthMotion.addPackOBB(trailSolids,x,z,-angle,-.83,.83,-.19,.19,y-.2,y+2.1)
   bake(scene);panel?.commit()
 }
 function timberBoard(){
   const p=detour,{x,z}=p,y=H(x,z)
   const g=group(scene,x,y,z),crimson='#a81734'
   for(let i=-8;i<=8;i++){
     const h=2.72+.045*S(i*4.1)
     Q(g,['#bb9c86','#c0a592','#c7ac99'][(i+8)%3],i*.187,h/2,.01,.185,h,.12)
     for(const l of [.19,h-.24])B(g,'#615344',i*.187,l,.074,.01,.01,.006)
   }
   for(const u of [-1.11,1.11])Q(g,'#554841',u,1.1,-.088,.12,2.46,.14)
   const head=new T.ConeGeometry(.24,.455,4)
   head.scale(1,1,.13).rotateZ(pi/2)
   Q(g,crimson,.185,2.25,.102,1.61,.241,.059)
   B(g,crimson,-.844,2.25,.103,1,1,1,head)
   EarthMotion.addPackOBB(trailSolids,x,z,0,-1.59,1.59,-.15,.15,y-.25,y+2.77)
   bake(scene)
   if(cpu)return
   const graphicLayer=graphic(p)
   pen.save()
   pen.textAlign='center';pen.textBaseline='middle'
   for(const [str,cy,sz,color] of [['AFRICA ROCKS',1758,94,'#133152'],['Elephant',1881,81,'#442e30'],['Odyssey',1972,81,'#442e30']]){
     pen.font='900 '+sz+'px Arial'
     pen.fillStyle=color;pen.fillText(str,400,cy,627)
   }
   pen.restore()
   graphicLayer.face(x,y+1.06,z,90,3.1,1.65,[4,1668,792,380],.08)
   graphicLayer.commit()
 }
 function build(){
   if(!cpu)startSheet()
   posts.forEach(makePost)
   directoryBoard()
   timberBoard()
   ZooPlaza.directory(board,cpu?null:graphic(board),pen)
   if(material)material.map.needsUpdate=true
 }
 return {posts,readable,build,directory,meshes,relative,nearestPost,ink,light}
})()
