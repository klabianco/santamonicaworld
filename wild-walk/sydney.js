// Public side of the Front St. / Center St. junction. The aerial and 2026
// walk support the open patio and red landmark. See docs/zoo/sydney.md for
// which positions and dimensions are estimates.
const SydneyCourt=(()=>{
 // Preserve the existing chair IDs. The two parasols beyond the first
 // aisle are visible to the right of the red panel at 06:43.
 const tables=[[116,-1],[120,-4],[124,-6],[128,-7.8],[121.4,-15.2],[118.3,-11.9]]
 const panel={x:132.6,z:-4.3,angle:2.02,readHeight:2.23,range:17,
   title:'Sydney’s hangout',source:'hangout',arms:[],read}
 // Keep the tables and the actual mesh on the same side of the collision
 // boundary. Follow the two mapped road edges, then the restaurant face.
 function connect(d){
   const [a,b]=d.paths[157][3]
   const [, ,west,corner]=d.paths[51][3]
   // The centerlines make a sharp V at 8. The inside of that bend is
   // continuous asphalt in the walking footage, up to the planted island.
   const approach=d.paths[21][3]
   d.sydneyJunction=[a,b,[143.94,-4.62],[146.6,-4.06],approach.at(-1),
     approach.at(-2),[154.52,-11.04],[145.59,-11.12]]
   d.sydneyCourt=[corner,[137.5,-15.8],a,b,[137.85,3.2],[131,1.4],[130.8,6.9],
     [125.48,7.39],[120.03,1.17],[108.16,11.5],[106.6,-4.58],west]
 }
 function contains(x,z,d){
   return x>106&&x<145&&z>-23&&z<12&&inside(x,z,d.sydneyCourt)
 }
 function onJunction(x,z,d){
   return x>140&&x<157&&z>-12&&z<0&&inside(x,z,d.sydneyJunction)
 }
 function read(element){
   element('p','Sydney’s Grill · Australian Outback','signNote')
   const copy=element('canvas','','hangoutArt')
   copy.width=512;copy.height=486;copy.setAttribute('aria-label','Red Sydney’s hangout sign')
   copy.setAttribute('role','img')
   copy.getContext('2d').drawImage(panel.art||artwork(),0,0)
   element('p','Giraffe walk · From red 8, stay on Front Street with the umbrellas on your left. Take the left fork just beyond the patio.','routeTip')
   element('p','Sign wording from a 2026 walk. Illustration and placement reconstructed.','signNote')
 }
 // A hand-drawn interpretation of the red panel, with an original
 // koala illustration. Do not put travel directions on the real sign.
 function artwork(){
   const sheet=document.createElement('canvas')
   sheet.width=512;sheet.height=486
   const c=sheet.getContext('2d')
   const bg=c.createLinearGradient(0,0,346,486)
   bg.addColorStop(0,'#8b302f');bg.addColorStop(1,'#ba4542')
   c.fillStyle=bg;c.fillRect(0,0,512,486)
   const ellipse=(x,y,w,h,col,angle=0)=>{
     c.beginPath();c.ellipse(x,y,w,h,angle,0,Math.PI*2);c.fillStyle=col;c.fill()
   }
   const ivory='#fff5d4',brown='#572520'
   c.textAlign='center';c.shadowColor='#451d18';c.shadowOffsetY=5;c.shadowOffsetX=3
   c.strokeStyle=ivory;c.lineWidth=20;c.lineCap='round'
   c.beginPath();c.moveTo(94,54);c.bezierCurveTo(100,16,38,32,69,74)
   c.bezierCurveTo(112,124,36,144,43,104);c.stroke()
   c.fillStyle='#412128';c.font='bold 70px Georgia';c.fillText('YDNEY’S',288,112,362)
   c.lineCap='round';c.strokeStyle=ivory;c.lineWidth=11
   c.beginPath();c.moveTo(120,143);c.bezierCurveTo(210,178,324,142,395,170);c.stroke()
   c.lineWidth=22;c.strokeStyle=brown
   c.beginPath();c.moveTo(158,161);c.quadraticCurveTo(148,284,248,270)
   c.quadraticCurveTo(370,275,352,164);c.stroke()
   c.font='bold italic 110px "Brush Script MT", Georgia';c.fillStyle=ivory;c.fillText('hangout',254,417,465)
   c.shadowColor='transparent'
   for(const s of [-1,1]){
     ellipse(255+s*98,160,24,16,ivory,.15*s)
     ellipse(255+s*69,233,39,39,brown);ellipse(255+s*69,233,26,26,ivory)
   }
   ellipse(255,261,80,72,brown);ellipse(255,260,70,61,'#eee1be')
   for(const s of [-1,1])ellipse(255+s*35,249,6,9,brown)
   ellipse(255,272,20,25,brown);ellipse(249,263,6,4,ivory)
   c.lineWidth=4;c.beginPath();c.arc(255,282,24,.25*Math.PI,.75*Math.PI);c.stroke()
   return sheet
 }
 function sign(){
   const p=panel,{x,z,angle,readHeight:h}=p,y=H(x,z),g=group(scene,x,y,z,angle)
   for(const u of [-.66,.66])Q(g,'#3a3731',u,.98,-.09,.08,2.21,.08)
   Q(g,'#a73730',0,h,0,2.1,2,.15)
   // Corrugated metal return at the outside edge.
   for(let i=0;i<10;i++){
     const x=1.072+(i%2)*.024
     Q(g,i%2?'#d6d4c5':'#b3b2ab',x,h-.9+.2*i,-.045,.134,.21,.24).rotation.z=i%2?.12:-.12
   }
   EarthMotion.addPackOBB(trailSolids,x,z,-angle,-1.05,1.16,-.19,.1,y-.3,y+h+1)
   ZooSigns.readable.push(p)
   if(cpu)return
   p.art=artwork()
   const tex=new T.CanvasTexture(p.art)
   tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4
   const mesh=new T.Mesh(new T.PlaneGeometry(2.1,2),new T.MeshLambertMaterial({
     map:tex,emissiveMap:tex,emissive:0x625658
   }))
   mesh.position.set(0,h,.079);mesh.userData.sign=p;mesh.receiveShadow=true
   g.add(mesh);ZooSigns.meshes.push(mesh)
 }
 function gables(g,w,paint,roof){
   const span=w/4,rise=3.19,pitch=Math.atan2(rise,span),length=Math.hypot(span,rise)
   const end=new T.Shape([new T.Vector2(-span,4.24),new T.Vector2(span,4.24),new T.Vector2(0,4.24+rise)])
   const wall=new T.ExtrudeGeometry(end,{depth:5.94,bevelEnabled:false})
   for(const x of [-span,span]){
     add(g,wall,paint,x,0,-5.65,1,1,1)
     for(let j=-10;j<=10;j++){
       const h=rise*(1-Math.abs(j)/11)
       Q(g,'#b07733',x+j*span/11,4.24+h/2,.297,.017,h,.016)
     }
     for(const side of [-1,1]){
       const u=x+side*span*.5
       Q(g,'#e7d9b7',u,4.24+rise*.5,-2.53,length+.14,.12,6.34).rotation.z=-side*pitch
       Q(g,'#423236',u,4.24+rise*.5,.68,length+.14,.15,.12).rotation.z=-side*pitch
     }
   }
   // HG 06:40–43. A brick stack in the valley and a narrow metal hood
   // below the plaque sit above the brighter red veranda.
   Q(g,roof,.25,5.15,-2.15,.56,2.12,.73)
   Q(g,'#603b35',.25,6.24,-2.15,.69,.14,.85)
   Q(g,'#99564c',-span,4.27,.72,2*span+.3,.095,.95).rotation.x=.24
   Q(g,'#483138',-span,4.13,1.18,2*span+.34,.13,.075)
   Q(g,'#ba5347',0,3.59,1.7,w+1.06,.054,1.78).rotation.x=.24
   for(let i=-13;i<=13;i++)
     Q(g,'#d57158',i*.52,3.63,1.7,.027,.05,1.78).rotation.x=.24
   // Indicate the small panel without inventing a second restaurant sign.
   Q(g,'#345b55',-span,5.3,.36,1.24,1.49,.12)
   B(g,'#6f907e',-span,5.53,.433,.31,.29,.02)
   for(const a of [-1,1])B(g,'#829884',-span+.23*a,5.72,.43,.14,.14,.02)
   B(g,'#395956',-span,5.48,.45,.087,.125,.02)
 }
 function garden(){
   // Rust-coloured kerb, clipped shrubs between the palms and the sign.
   const edge=[[129.45,-3.88],[131.5,-5.87],[134.87,-7.12],[135.14,-3.5],
     [135.66,-1.73],[132.22,-.41],[129.56,-1.28]]
   const shrub=new T.IcosahedronGeometry(1,1)
   for(let i=0;i<edge.length;i++){
     const [x,z]=edge[i],[u,v]=edge[(i+1)%edge.length],d=Math.hypot(u-x,v-z)
     const y=H(x,z),h=H(u,v),n=Math.ceil(d/.46)
     EarthMotion.wall(trailSolids,x,z,u,v,Math.min(y,h)-.2,Math.max(y,h)+.91,.07)
     for(let j=0;j<n;j++){
       const t=(j+.5)/n,X=x+t*(u-x),Z=z+t*(v-z),Y=H(X,Z)
       Q(scene,j%3?'#b07d60':'#bc886a',X,Y+.015,Z,d/n-.01,.26,.18).rotation.y=Math.atan2(z-v,u-x)
       const a=.21+.04*S(i*9+j)
       const sx=X*(1-a)+132.5*a,sz=Z*(1-a)-3.2*a
       B(scene,j%2?'#3c5025':'#53682e',sx,Y+.56,sz,.4,.41+.09*C(j),.39,shrub)
       patches.push([sx,Y+.69,sz,1.39,1.37+.16*C(i+j),j%4])
     }
   }
 }
 function lights(a,b){
   const [x,z,h]=a,[u,v,k]=b
   const n=Math.ceil(Math.hypot(u-x,v-z)/1.42)
   const bulb=new T.OctahedronGeometry(.071)
   let last
   for(let j=0;j<=n;j++){
     const f=j/n,pt=[x+(u-x)*f,h+(k-h)*f-.78*4*f*(1-f),z+(v-z)*f]
     if(j)L(scene,'#403a33',last,pt,.009)
     if(j&&j<n){
       L(scene,'#423e30',pt,[pt[0],pt[1]-.132,pt[2]],.023)
       B(scene,'#ffedbb',pt[0],pt[1]-.17,pt[2],1,1.4,1,bulb)
     }
     last=pt
   }
 }
 const palms=[[134.26,-6.38,14.3],[127.7,-12.55,12],[116.5,-8.65,11.4]]
 // A second row rises behind the gables in the 06:40 view. Keep it in
 // the narrow strip between the mapped rear wall and the service path.
 function skyline(){
   // Reuse one arched, split frond. The paired leaflets narrow toward the tip.
   const vertices=[],leaf=(t,w=0)=>[t,1.45*t*(1-t)-.56*Math.abs(w),w]
   for(let i=0;i<10;i++){
     const t=i*.1,u=t+.1,w=.15*S(pi*(t+.05))
     for(const s of [-1,1]){
       vertices.push(...leaf(t),...leaf(u),...leaf(Math.min(1,t+.16),s*w))
     }
   }
   const frond=new T.BufferGeometry()
   frond.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
   frond.computeVertexNormals()
   const stem=new T.CylinderGeometry(.17,.27,1,8)
   for(const [x,z,h] of [[104,9.71,11.7],[108.9,15.3,13.2],[112.6,19.52,11.8],[116.4,23.84,12.8]]){
     const nearby=nearest(x,z)
     if(nearby.d<nearby.s.width*.5+.3||!ZooVenues.planted(x,z))continue
     const y=H(x,z),crown=group(scene,x,y+h,z,x)
     L(scene,'#67513b',[x,y-.25,z],[x,y+h,z],1,stem)
     EarthMotion.addPackSolid(trailSolids,x,z,.27,y-.25,y+h)
     B(crown,'#614b2e',0,-.26,0,.38,.78,.38)
     for(let j=0;j<26;j++){
       const a=2.4*j,d=3.36+.37*S(3*j)
       const blade=add(crown,frond,['#384223','#56612b','#77833b'][j%3],0,0,0,d,d,d)
       blade.rotation.set(0,a,-.72+j*.057,'YXZ')
     }
   }
 }
 function planter(x,z,depth){
   const y=H(x,z),g=group(scene,x,y,z)
   Q(g,'#ae7558',0,.13,0,2.42,.5,depth-.1)
   Q(g,'#d69b79',0,.4,0,2.51,.11,depth)
   Q(g,'#55402e',0,.46,0,2.26,.035,depth-.25)
   for(let i=0;i<14;i++){
     const a=i*tau/14,dx=.92*C(a),dz=(depth/2-.31)*S(a)
     B(g,i%2?'#617633':'#445628',dx,.62,dz,.26,.23+.09*C(3*a),.28)
     patches.push([x+dx,y+.83,z+dz,1.18,1.11+.24*C(i),i%4])
   }
   EarthMotion.addPackOBB(trailSolids,x,z,0,-1.25,1.25,-depth/2,depth/2,y-.25,y+.85)
 }
 function foliage(){
   for(const [x,z,h] of palms){
     const y=H(x,z)+h
     patches.push([x,y,z,9.1,7.2,4],[x,y+.52,z,7.53,6,5])
   }
   // Vegetation against the sloping side of Center Street, keeping the
   // red panel and the pedestrian gap between the two beds visible.
   for(let j=0;j<41;j++){
     const x=131.45+j*.076+1.13*Math.sin(2.4*j),z=2.38+j*.17+.54*Math.cos(2.4*j)
     const h=1.32+.54*S(j*4.1)+(j%5===0?1.63:0)
     patches.push([x,H(x,z)+h*.51,z,h*1.18,h,j%4])
   }
   for(let i=0;i<22;i++){
     const a=i*2.4,d=Math.sqrt(i/22)
     const x=132.5+2.68*d*C(a),z=-3.06+2.1*d*S(a)
     patches.push([x,H(x,z)+.8,z,2.18,1.62,i%4])
   }
 }
 function build(){
   sign();garden();skyline()
   if(typeof ZooPathVerges!=='undefined')ZooPathVerges.junction()
   // Palm trunks at the ends of the two light strands.
   const [a,b,c]=palms.map(([x,z],j)=>[x,z,H(x,z)+[5.65,5.94,5.5][j]])
   for(const [x,z,h] of palms){
     const y=H(x,z)
     L(scene,'#564331',[x,y-.3,z],[x,y+h,z],1,new T.CylinderGeometry(.21,.37,1,10))
     for(let i=0;i<h;i+=.26){
       const width=.37-.16*i/h
       const r=width+.024+.013*S(i*7)
       B(scene,'#685442',x,y+i,z,r,.083,r,rod).rotation.set(.22*S(i*9),i,.21*C(i*4))
     }
     EarthMotion.addPackSolid(trailSolids,x,z,.38,y-.25,y+h)
   }
   planter(b[0],b[1]-.94,3.43)
   planter(c[0],c[1],1.55)
   lights(a,b);lights(b,c)
   for(const [i,[x,z]] of tables.entries()){
     const g=group(scene,x,H(x,z),z)
     const fabric=i%2?'#cf5839':'#543439'
     parasol(g,0,2.7,0,1.82,fabric)
     B(g,fabric,0,2.69,0,1,1,1,new T.CylinderGeometry(.045,.49,.164,10,1,true))
     B(g,fabric,0,2.127,0,1,1,1,new T.CylinderGeometry(1.82,1.82,.095,10,1,true))
     B(g,'#634732',0,.76,0,.76,.091,.76,rod)
     B(g,'#4c4036',0,.356,0,.095,.7,.095,rod)
     for(const a of [0,pi/2])Q(g,'#4c4036',0,.064,0,1.15,.083,.07).rotation.y=a
     EarthMotion.addPackSolid(trailSolids,x,z,.78,g.position.y-.45,g.position.y+1)
   }
 }
 return {connect,contains,onJunction,build,foliage,tables,panel,gables}
})()
