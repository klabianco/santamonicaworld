// The game renders planted volumes. Only the offline software preview
// needs small, camera-facing stamps for its pixel buffer.
let plants
const treeCrowns=new WeakMap()
const leaves=[],batches=[],patches=[],surfaces={},shadeClock={value:0}
function canopy(kind,variant){
 let c=document.createElement('canvas');c.width=c.height=384
 let a=c.getContext('2d'),leaf=(x,y,l,w,t,color)=>{
 a.save();a.translate(x,y);a.rotate(t);a.beginPath();a.moveTo(0,0);a.quadraticCurveTo(l*.46,-w,l,0);a.quadraticCurveTo(l*.57,w,0,0);a.fillStyle=color;a.fill();a.restore()}
 let greens=['#122f29','#254730','#43612c','#688536','#98b747','#c7d868']
 if(kind===0){
 let clusters=[]
 for(let j=0;j<115;j++){
 let t=R()*tau,f=Math.sqrt(R()),lobe=.87+.10*C(5*t+variant)+.07*S(9*t+variant*3)
 let x=190+C(t)*f*151*lobe,y=193+S(t)*f*143*lobe+13*S(3*t)*f
 clusters.push([x,y,R()*.48+.1+(335-y)/740])}
 clusters.sort((u,v)=>u[2]-v[2])
 for(let [x,y,v] of clusters){
 for(let n=0;n<126;n++){
 let t=R()*tau,d=R()**.65*37,X=x+C(t)*d,Y=y+S(t)*d*.88
 let b=Math.min(5,Math.max(0,Math.floor(v*5.45-d/21+R()*2.1-1.2)))
 leaf(X,Y,4+R()*10,2+R()*4,t+R(),greens[b])
 }}}
 else if(kind===1){
 for(let i=0;i<32;i++){
 let angle=i*2.4+R()*.36,reach=78+R()*104,height=R()*90+20
 let path=t=>[192+C(angle)*reach*t,172+S(angle)*reach*.58*t-height*S(t*pi)*.8+58*t*t]
 let [x,y]=path(0);a.beginPath();a.moveTo(x,y)
 for(let j=1;j<42;j++){let [u,v]=path(j/42);a.lineTo(u,v)
 let t=Math.atan2(v-y,u-x)
 for(let s of [-1,1])leaf(u,v,7+S(j*pi/42)*(22+R()*19),2+R()*3,t+s*(.5+R()*.65),greens[Math.floor(R()*3)+(i%3)])
 x=u;y=v}
 a.strokeStyle='#5c6633';a.lineWidth=1.8;a.stroke()}}
 else{
 for(let j=0;j<90;j++){
 let t=-pi/2+(R()-.5)*2.86
 let x=192+R()*46-23,y=364-R()*27,l=(158+R()*170)*(1-.47*Math.abs(C(t))),w=7+R()*18
 let color=greens[Math.floor(R()*5)],u=x+l*C(t),v=y+l*S(t)+62*Math.abs(C(t))
 // Glossy arching blades with a central fold.
 let m=x+l*C(t)*.49,n=y+l*S(t)*.5-42
 a.beginPath();a.moveTo(x,y);a.quadraticCurveTo(m-w,n,u,v);a.quadraticCurveTo(m+w,n,x,y)
 a.fillStyle=color;a.fill()
 a.beginPath();a.moveTo(x,y);a.quadraticCurveTo(m,n,u,v);a.quadraticCurveTo(m+w,n,x,y)
 a.fillStyle='rgba(209,220,102,.20)';a.fill()
 }}
 let pixels=a.getImageData(0,0,384,384),p=pixels.data
 for(let i=0;i<p.length;i+=4){let f=.88+.22*R();p[i]*=f+variant*.035;p[i+1]*=f;p[i+2]*=f+variant*.15}
 a.putImageData(pixels,0,0)
 leaves.push(new Uint32Array(p.buffer))}
// Use the same astronomical sun and moving air as the water. The CPU
// fallback paints the original sprites and never needs these uniforms.
const exhibitSun={value:new THREE.Vector3(38,59,-24).normalize()}, exhibitDay={value:1}
// Coloured floodlights in one grove at a time: centre x and z, reach, strength (habitats/holiday-forest.js).
// grovePaint is a heading: green light left of it, orange right, blue beyond. Zero leaves the whole grove blue.
// groveDance is strength and phase for magenta and teal that change places.
const groveLight={value:new THREE.Vector4(0,0,1,0)},grovePaint={value:new THREE.Vector2()},groveDance={value:new THREE.Vector2()}
function lightLeaves(shader){
 Object.assign(shader.uniforms,{groveLight,grovePaint,groveDance,seconds:shadeClock,leafSun:exhibitSun,leafDay:exhibitDay})
 shader.vertexShader='uniform float seconds,leafDay;uniform vec3 leafSun;uniform vec4 groveLight;uniform vec2 grovePaint,groveDance;varying vec3 canopyLight,groveGlow;\n'+shader.vertexShader.replace('#include <project_vertex>',`
   vec3 base=instanceMatrix[3].xyz;
   float phase=dot(base.xz,vec2(.28,.17));
   float gust=sin(phase+seconds*1.18)+.32*sin(2.4*seconds+phase+base.y);
   float height=position.y+.5;
   float freeEnd=height*height+.64*length(position.xz);
   transformed.x+=.009*gust*freeEnd;
   transformed.z+=.004*sin(phase+seconds*1.74+position.x*4.)*freeEnd;
   // Nonuniform instance scaling needs the inverse transpose for normals.
   float w2=dot(instanceMatrix[0].xyz,instanceMatrix[0].xyz);
   float h2=instanceMatrix[1].y*instanceMatrix[1].y;
   vec3 n=normalize(mat3(instanceMatrix)*(normal/max(vec3(w2,h2,w2),vec3(.0001))));
   float warm=pow(max(0.,dot(normalize(base-cameraPosition),leafSun)),3.)*leafDay;
   float exposure=clamp(1.15*height+.21*dot(n,leafSun)+.075*sin(phase)-.16,0.,1.);
   canopyLight=mix(vec3(.14,.28,.54),vec3(1.49,1.46,1.04),exposure)*(1.+.46*leafDay)
     +vec3(.47,.42,.21)*warm*height;
   canopyLight*=mix(vec3(.86,1.,1.18),vec3(1.19,1.03,.78),.5+.5*sin(5.8*phase));
   float flood=groveLight.w*smoothstep(1.,.45,distance(base.xz,groveLight.xy)/groveLight.z);
   groveGlow=flood*mix(vec3(.16,.86,.52),vec3(.06,.26,2.2),smoothstep(.0,.55,height))*(1.15-.6*height);
   vec2 aside=base.xz-groveLight.xy;
   float along=dot(aside,grovePaint),left=dot(aside,vec2(grovePaint.y,-grovePaint.x)),near=dot(grovePaint,grovePaint)*smoothstep(11.,4.,along);
   groveGlow=mix(groveGlow,flood*vec3(3.3,.55,.05)*(1.1-.5*height),near*smoothstep(-1.,-4.,left));
   groveGlow=mix(groveGlow,flood*mix(vec3(.10,1.7,.45),vec3(.10,.42,2.),smoothstep(.2,.9,height)),near*smoothstep(1.,4.,left));
   float turn=.5+.5*sin(base.x*.55+base.z*.41+height*2.2+groveDance.y);
   groveGlow=mix(groveGlow,flood*mix(vec3(.75,1.3,.16),mix(vec3(.06,1.05,1.35),vec3(2.1,.16,1.55),smoothstep(.2,.8,turn)),smoothstep(1.9,2.6,length(instanceMatrix[1].xyz))),groveDance.x);
   #include <project_vertex>`)
 shader.fragmentShader='varying vec3 canopyLight,groveGlow;\n'+shader.fragmentShader.replace('#include <color_fragment>',
   '#include <color_fragment>\ndiffuseColor.rgb*=canopyLight;diffuseColor.rgb+=groveGlow*dot(diffuseColor.rgb,vec3(.9,1.6,.9));')
}
function makeFoliage(){
 visitorGardens()
 if(cpu){
   for(let i=0;i<4;i++)canopy(0,i)
   canopy(1,0);canopy(1,1);canopy(2,0);canopy(2,1)
 }
 // Preserve the published planting layout independently of texture work.
 seed=417900486
 for(const tree of data.trees){
 const [x,z,h,tx=x,tz=z]=tree,start=patches.length
 let palm=(Math.abs(tx*71+tz*17)%19===1&&h>8)||((tx-104)**2+(tz-268)**2<540&&h>10&&tx%3===0)
 let w=palm?Math.min(8,h*.53):Math.min(11,h*.72),y=H(x,z)
 if(palm)patches.push([x,y+h-w*.41,z,w,w*.85,4+(Math.floor(Math.abs(x))%2)])
 else {
 let a=R()*tau
 for(let i=0;i<3;i++){
 let q=a+2.094*i,k=w*(.74+R()*.21)
 patches.push([x+C(q)*w*.19,y+h*.73+(i-1)*h*.057,z+S(q)*w*.19,k,Math.min(k*1.45,h*.52),Math.floor(R()*4)])}}
 treeCrowns.set(tree,patches.slice(start))
 if((tx+tz)%3!==0){
   const size=2.5+R()*2.6
   if(ZooPaths.clear(x,z,size*.42,data))patches.push([x,y+.63,z,size,1.85,6+(Math.floor(Math.abs(x))%2)])
 }
 }
 for(let [x,z,h] of [[153,230,10.6],[148,227,9.5],[117,262,10],[93,263,9.4],[99,259,12.7],[109,258,11.6]]){
 let y=H(x,z);L(scene,'#745e48',[x,y-.4,z],[x+.5,y+h-1,z],1,new T.CylinderGeometry(.15,.29,1,9))
 patches.push([x+.5,y+h-.5,z,6,5,4+Math.floor(R()*2)])}
 if(typeof goneTree==='function')for(let i=patches.length;i--;){const q=patches[i];if(GONE_TREES.some(([a,b])=>Math.hypot(q[0]-a,q[2]-b)<2.2))patches.splice(i,1)}
 if(typeof bareYardFloor==='function')for(let i=patches.length;i--;){const q=patches[i];if(q[1]-H(q[0],q[2])<2.5&&bareYardFloor(q[0],q[2]))patches.splice(i,1)}
 SydneyCourt.foliage()
 if(typeof ZooKopje!=='undefined')ZooKopje.foliage(patches)
 if(typeof ZooCanopies!=='undefined')ZooCanopies.foliage(patches)
 GiraffeView.addFoliage(data.rails[18][1])
 // Preserve the older seed sequence for all other exhibits.
 for(const [x,z,h] of campTrees){
   const y=H(x,z),palm=z>435&&x<204
   patches.push([x,y+h,z,6.8,palm?5.5:6.8,palm?4:1])
   if(!palm)patches.push([x+.8,y+h-1,z-.6,6.2,5.6,3])
   patches.push([x,y+.83,z,3.6,2.6,7])
 }
 radyPlants()
 // Clear low foliage on the same public aprons as the player.
 for(let i=patches.length;i--;){
   const [x,y,z,w,h]=patches[i]
   if(y-h/2>H(x,z)+2.8)continue
   const r=Math.min(2,w*.37)
   if(!ZooVenues.planted(x,z)||!ZooVenues.planted(x+r,z)||!ZooVenues.planted(x-r,z)||
      !ZooVenues.planted(x,z+r)||!ZooVenues.planted(x,z-r))patches.splice(i,1)
 }
 if(typeof ZooLevels!=='undefined')ZooLevels.trimCanopy(patches)
 if(typeof ibexCrown==='function')ibexCrown(patches)
 if(typeof ZooRondavel!=='undefined')ZooRondavel.foliage(patches)
 if(typeof ZooTreetops!=='undefined')ZooTreetops.foliage?.(patches)
 if(typeof ZooSkyfari!=='undefined')ZooSkyfari.foliage(patches,data.tram)
 // Never grow a bare fork into a gap cleared for a bridge or a cable.
 const kept=new Set(patches)
 for(const tree of data.trees){
   const crowns=treeCrowns.get(tree)
   if(crowns.some(p=>!kept.has(p)))treeCrowns.set(tree,crowns.filter(p=>kept.has(p)))
 }
 bake(scene)
 if(!cpu)plantBatches()
}
// The atlas, material and light tint are shared by all nine draws.
const plantEye=new THREE.Vector3(Infinity,0,Infinity),plantLook=new THREE.Vector3(),facing=new THREE.Vector3()
let plantAspect=0
const plantCell=32,plantRanges=[129,44,17]
function plantBatches(){
 const map=plants.map
 const material=new T.MeshBasicMaterial({map,vertexColors:true,alphaTest:.39,side:T.DoubleSide})
 material.color=canopyTint
 material.onBeforeCompile=lightLeaves
 for(const [type,lo,hi] of [['tree',0,4],['palm',4,6],['blade',6,8]]){
   const grid=new Map()
   for(const patch of patches){
     const [x,,z,,,kind]=patch
     if(kind<lo||kind>=hi)continue
     const a=Math.floor(x/plantCell),b=Math.floor(z/plantCell),key=a+','+b
     if(!grid.has(key))grid.set(key,{x:(a+.5)*plantCell,z:(b+.5)*plantCell,rows:[]})
     grid.get(key).rows.push(patch)
   }
   // A square of side 2r overlaps at most ceil(2r/cell)+1 cells per
   // axis. Even the fullest possible set fits in this instance buffer.
   const cells=[...grid.values()].sort((a,b)=>b.rows.length-a.rows.length)
   const levels=plantRanges.map((radius,detail)=>{
     const count=(Math.ceil(2*radius/plantCell)+1)**2
     const capacity=cells.slice(0,count).reduce((n,cell)=>n+cell.rows.length,0)
     const batch=new T.InstancedMesh(plants.geometry(type,detail),material,capacity)
     batch.instanceMatrix.setUsage(T.DynamicDrawUsage)
     batch.count=0;batch.frustumCulled=false;batch.castShadow=true
     scene.add(batch)
     return batch
   })
   batches.push({levels,cells})
 }
}
function visibleTrees(camera){
 const pos=camera.position
 facing.set(0,0,-1).applyQuaternion(camera.quaternion)
 if(pos.distanceToSquared(plantEye)<2.25&&facing.dot(plantLook)>.985&&plantAspect===camera.aspect)return
 plantEye.copy(pos);plantLook.copy(facing);plantAspect=camera.aspect
 // Leave a generous angular margin for turning and for the entire crown.
 // Keep nearby off-screen trees so they still cast shadows on the trail.
 const diagonal=Math.atan(Math.tan(camera.fov*pi/360)*Math.hypot(1,camera.aspect))
 const limit=C(diagonal+.4)
 const [far,mid,near]=plantRanges
 for(const {levels,cells} of batches){
   for(const mesh of levels)mesh.count=0
   for(const cell of cells){
    if((cell.x-pos.x)**2+(cell.z-pos.z)**2>(far+plantCell*Math.SQRT1_2)**2)continue
    for(const [x,y,z,w,h,k] of cell.rows){
     const dx=x-pos.x,dy=y-pos.y,dz=z-pos.z,ground=dx*dx+dz*dz
     if(ground>far*far)continue
     const distance=Math.sqrt(ground+dy*dy)
     if(distance>72&&facing.x*dx+facing.y*dy+facing.z*dz<distance*limit)continue
     const size=Math.max(w,h)
     const mesh=levels[distance<Math.min(near,2.9*size+2.6)?2:distance<Math.min(mid,8.5*size+5)?1:0]
     const m=mesh.instanceMatrix.array,i=mesh.count++*16
     const a=x*2.17+z*.9+k*.85,c=w*C(a),s=w*S(a)
     m[i]=c;m[i+1]=0;m[i+2]=-s;m[i+3]=0
     m[i+4]=0;m[i+5]=h;m[i+6]=0;m[i+7]=0
     m[i+8]=s;m[i+9]=0;m[i+10]=c;m[i+11]=0
     m[i+12]=x;m[i+13]=y;m[i+14]=z;m[i+15]=1
    }
   }
   for(const mesh of levels){
     const buffer=mesh.instanceMatrix
     buffer.clearUpdateRanges?.()
     if(mesh.count){buffer.addUpdateRange?.(0,mesh.count*16);buffer.needsUpdate=true}
     mesh.boundingSphere=null
   }
 }
}
function paintFoliage(buffer,depth,w,h,f,cam){
 let m=cam.matrixWorldInverse.elements
 for(let [x,y,z,W,H,k] of patches){
 let d=-(x*m[2]+y*m[6]+z*m[10]+m[14])
 if(d<.42||d>96)continue
 let s=f/d,X=w*.5+s*(x*m[0]+y*m[4]+z*m[8]+m[12]),Y=h*.5-s*(x*m[1]+y*m[5]+z*m[9]+m[13])
 let a=X-s*W/2,b=Y-s*H/2,L=Math.max(0,Math.ceil(a)),R=Math.min(w,a+s*W),U=Math.max(0,Math.ceil(b)),B=Math.min(h,b+s*H)
 if(R<=L||B<=U)continue
 let pix=leaves[k],du=384/(s*W),dv=384/(s*H),D=1/d
 for(let j=U;j<B;j++){
 let base=384*Math.floor((j-b)*dv)
 for(let i=L,t=j*w+L;i<R;i++,t++){
 if(depth[t]>=D)continue
 let color=pix[base+Math.floor((i-a)*du)]
 if((color>>>24)<112)continue
 depth[t]=D;buffer[t]=color|0xff000000
 }}}
}
async function materials(){
 const keys=['concrete_floor_02','bark_willow_02']
 if(!worldSky)keys.push('sky')
 await Promise.all(keys.map(async key=>{
 let im=new Image();im.src=key+'.jpg';await im.decode()
 let tex=new T.Texture(im);tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.anisotropy=4;tex.needsUpdate=true
 if(!cpu){surfaces[key]={tex};return}
 let c=document.createElement('canvas');c.width=im.width;c.height=im.height
 let a=c.getContext('2d');a.drawImage(im,0,0)
 surfaces[key]={tex,pix:new Uint32Array(a.getImageData(0,0,c.width,c.height).data.buffer)}
 }))
 if(!worldSky){
  surfaces.sky.tex.colorSpace=T.SRGBColorSpace
  sky=new T.Mesh(new T.SphereGeometry(140,32,24),new T.MeshBasicMaterial({map:surfaces.sky.tex,side:T.BackSide,fog:false,depthWrite:false}))
  sky.rotation.y=1.9;sky.renderOrder=-1;scene.add(sky)
 }
}
function detail(mat,ground=false){
 mat.onBeforeCompile=shader=>{
 Object.assign(shader.uniforms,{stucco:{value:surfaces.concrete_floor_02.tex},grain:{value:surfaces.bark_willow_02.tex},seconds:shadeClock,poolSun:exhibitSun,poolDay:exhibitDay})
 shader.vertexShader='varying vec3 worldP;\n'+shader.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\nworldP=(modelMatrix*vec4(transformed,1.)).xyz;')
 shader.fragmentShader='uniform sampler2D stucco,grain;uniform vec3 poolSun;uniform float seconds,poolDay;varying vec3 worldP;\n'+shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
 vec3 col=diffuseColor.rgb,reflection=vec3(0.);
 vec2 proj=worldP.xz*.34+worldP.y*vec2(.31,-.21);
 float noiseV=texture2D(stucco,proj).r;
 float bark=texture2D(grain,proj*.65).r;
 
 if(distance(col,vec3(.051,.314,.309))<.013){
  float wave=texture2D(stucco,worldP.xz*vec2(.105,.32)+seconds*.012).g;
  float r=sin(worldP.z*9.+wave*16.+seconds)*.33+sin(worldP.x*6.+worldP.z*34.+bark*13.-seconds*1.8)*.31;
  vec3 viewDir=normalize(cameraPosition-worldP);
  float grazing=1.-abs(viewDir.y);
  vec3 ripple=normalize(vec3(r*.18,1.,(wave-.5)*.39));
  float glint=pow(max(0.,dot(reflect(-viewDir,ripple),poolSun)),360.)*poolDay;
  float fres=.03+.97*grazing*grazing*grazing;
  diffuseColor.rgb=mix(vec3(.021,.184,.156),vec3(.31,.6,.69),fres)*(.88+.31*r);
  if(worldP.x>130. && worldP.x<157. && worldP.z>175. && worldP.z<198.){
    diffuseColor.rgb=mix(vec3(.048,.069,.039),vec3(.31,.36,.30),fres)*(.93+.28*r);
  }
  reflection=vec3(1.,.84,.6)*glint*2.4+vec3(.09,.14,.17)*fres*poolDay;
 }else if(distance(col,vec3(.009,.045,.056))<.005){
  // A soft sky gradient reflected in the exhibit glazing.
  vec3 eyeRay=normalize(worldP-cameraPosition);
  float horizon=smoothstep(-.14,.32,eyeRay.y+.09*(noiseV-.5));
  diffuseColor.rgb=mix(vec3(.026,.072,.068),vec3(.14,.235,.3),horizon)+.012*bark;
  reflection=vec3(.043,.067,.093)*horizon*poolDay;
 }else if(distance(col,vec3(.138,.089,.056))<.014){
  float grainV=texture2D(grain,vec2((worldP.x+worldP.z)*.87,worldP.y*.19)).r;
  diffuseColor.rgb*=clamp(.06+1.52*grainV+.56*bark,.26,1.57);
 }else{
  // Mineral staining on the waterfall rocks and retaining walls.
  bool woods=worldP.x>265. && worldP.x<278. && worldP.z>441. && worldP.z<456. && col.r-col.b>.18;
  bool stone=col.r>.23 && col.r<.30 && col.g>.18 && col.g<.24 && col.b>.14 && col.b<.20;
  bool hippoWall=stone && worldP.x> -106. && worldP.x< -67. && worldP.z>407. && worldP.z<426.5 && worldP.y<58.19;
  bool garden=stone && worldP.x>130. && worldP.x<157. && worldP.z>175. && worldP.z<198. && worldP.y<90.2;
  if((distance(worldP.xz,vec2(-105.4,8.6))<13. || woods || hippoWall || garden) && col.r>col.g && col.g>col.b){
    vec2 face=vec2(worldP.x-.57*worldP.z,worldP.y);
    float band=texture2D(grain,face.yx*vec2(.38,.13)).r;
    float veins=texture2D(stucco,face*.68).r;
    float wet=1.-smoothstep(.25,1.46,worldP.y-(garden?87.52:hippoWall?55.7:woods?86.4:67.5)+veins*.43);
    diffuseColor.rgb*=clamp(.93+1.35*(veins-.48)+1.77*(band-.4),.27,1.94)*mix(vec3(1.),vec3(.55,.63,.59),wet);
    if(woods){
      float top=smoothstep(88.55,89.32,worldP.y+.28*(bark-.5));
      // Fractures run down the pale rock. Only the cap has pronounced
      // bedding. Vary the seam spacing around the alcoves and columns.
      vec2 stone=worldP.xz+vec2(.12,-.25)*face.y+.27*(noiseV-.5)+.13*(bark-.4);
      float joint=abs(sin(stone.x*2.6+stone.y+sin(stone.y*4.2)*.73));
      float split=(1.-smoothstep(.023,.106,joint))*smoothstep(.37,.63,veins+.18*sin(stone.x*4.));
      float stratum=sin(21.*worldP.y+4.*bark+7.*band+4.*noiseV+stone.x+sin(stone.y*3.));
      diffuseColor.rgb*=mix(vec3(1.07,1.04,.93),vec3(.98,.76,.62),top);
      diffuseColor.rgb*=mix(1.18-.5*band,.98+.102*stratum,top)*(1.-.59*split);
    }
  }
  float foliage=smoothstep(.02,.13,col.g-max(col.r,col.b));
  vec3 variation=(noiseV-.5)*vec3(.70,.52,.34)+(bark-.42)*vec3(.33,.38,.22);
  diffuseColor.rgb*=clamp(.76+.55*noiseV,.75,1.24)*mix(vec3(1.),1.+variation,foliage);
 }`).replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
 totalEmissiveRadiance+=reflection;`)
 }
 return mat}
function pixels(buffer,depth,w,h,f,cam,ms){
 let m=cam.matrixWorld.elements,photo=surfaces.sky.pix,texels=surfaces.concrete_floor_02.pix,bark=surfaces.bark_willow_02.pix
 let t=ms*.001
 for(let j=0;j<h;j++){
 let v=(h*.5-j)/f,dx=m[4]*v-m[8],dy=m[5]*v-m[9],dz=m[6]*v-m[10]
 for(let i=0,k=j*w;i<w;i++,k++){
 let u=(i-w*.5)/f,c=buffer[k],inv=depth[k],rx=dx+u*m[0],rz=dz+u*m[2]
 if(!inv){
 let a=(Math.atan2(rz,-rx)+1.9)/tau,b=.5-Math.atan2(dy,Math.sqrt(rx*rx+rz*rz))/pi
 let l=photo[(Math.floor(a*2048)&2047)+2048*Math.min(508,Math.max(0,Math.floor(b*1024)))]
 buffer[k]=l;continue}
 let d=1/inv,X=m[12]+d*rx,Z=m[14]+d*rz,Y=m[13]+dy*d
 let idx=(Math.floor(X*169+Y*161)&511)+512*(Math.floor(Z*169-Y*109)&511)
 let n=(texels[idx]&255)/255,light=.89+.275*n
 if(c===0){
 let r=Math.min(2999,Math.max(0,Math.floor((X+480)*3))),s=Math.min(2699,Math.max(0,Math.floor((Z+300)*3)))
 c=colors[r+s*3000]
 light=.78+.46*n
 if(X>144&&X<185&&Z>216&&Z<280){
 let A=(X-170.4)*(-.271)-(Z-248.86)*.963,B=(X-170.4)*.963-(Z-248.86)*.271
 if(B<.5&&B>-12)light*=.68+.25*(Math.abs(S(A*6.545))>.6)
 if(B<7&&B>0&&Math.abs(A)>1.8&&Math.abs(A)<5.7)light*=.76
 }
 }else if(c===1){
 let q0=(texels[(Math.floor(X*47+t*5)&511)+512*(Math.floor(Z*151+t*6)&511)]&255)/255,r=S(Z*9+q0*16+t)*.33+S(X*6+Z*34+(bark[idx]&255)*.051-t*1.8)*.31
 let q=(1-Math.min(1,Math.abs(dy)))**3
 c=0xff000000|((98+q*92)<<16)|((108+q*67)<<8)|(32+q*83)
 light=.85+.17*r+Math.max(0,r*1.53)**14*.44
 }else if(c===2){c=0xff4b4431;light=.55+.67*(Y*.7%1)+n*.13}
 else if(c===3){c=0xff435463;light=.43+(bark[idx]&255)/180}
 let haze=Math.min(.72,d*d*.000076)
 if(i>3&&j>3&&(depth[k-3]>inv*1.02||depth[k-3*w]>inv*1.02))light*=.91
 light*=1-haze
 let red=Math.min(255,(c&255)*light+230*haze),green=Math.min(255,((c>>>8)&255)*light+235*haze),blue=Math.min(255,((c>>>16)&255)*light+242*haze)
 buffer[k]=0xff000000|blue<<16|green<<8|red
 }}
}
function exhibitDetails(){
 let local=38
 function rand(){return (local=local*16807%2147483647)/2147483647}
 function stone(x,z,w,h){
 let geo=new T.IcosahedronGeometry(1,1),p=geo.attributes.position
 for(let j=0;j<p.count;j++){
 let a=p.getX(j),b=p.getY(j),c=p.getZ(j),f=.94+.13*S(a*12+b*9+c*7)
 p.setXYZ(j,a*f,Math.min(b*f,.71)+.18*c,c*f)}
 geo.computeVertexNormals()
 B(scene,pick(['#8d8172','#766f61','#b09d89','#786958']),x,H(x,z),z,w,h,w*.78,geo).rotation.y=rand()*6}
 for(let i=0;i<35;i++){
 let a=pi*(.86+rand()*1.57),k=4+rand()*4,x=-137+C(a)*k,z=283+S(a)*k
 if(nearest(x,z).d<2.1||((x+137)*.8+(z-283)*.6>0&&Math.abs((x+137)*.6-(z-283)*.8)<3))continue
 // Keep seeded boulders and their foliage inside Panda Ridge, clear of
 // the glazing and its interpretive rail. Retain all random draws.
 const outward=(x+135.51)*.812+(z-288.8)*.584,along=(x+135.51)*.584-(z-288.8)*.812
 if(along>-.8&&along<12.75&&outward>-2){x-=(outward+2)*.812;z-=(outward+2)*.584}
 stone(x,z,.62+rand()*1.38,.8+rand()*1.22)
 patches.push([x,H(x,z)+.96,z,2.6,2.9,6+i%2])
 if(i%3===0)for(let j=0;j<7;j++){
 let X=x+rand()-.5,Z=z+rand()-.5,y=H(X,Z),h=2.4+rand()*3.2,b=rand()-.5
 L(scene,pick(['#758334','#496536','#92a43d']),[X,y,Z],[X+b,y+h,Z],.032)
 for(let k=1;k<6;k++){
 let f=k/6;B(scene,'#a5a354',X+b*f,y+f*h,Z,.037,.022,.037,rod)
 }
 patches.push([X+b,y+h-.3,Z,1.15,1.75,6+j%2])
 }}
 let x=-139.95,z=281.16,y=H(x,z)
 for(let i of [-1,1])for(let j of [-1,1])L(scene,'#715237',[x+i*1.22,H(x+i*1.22,z+j*.7)-.15,z+j*.7],[x+i*1.22,y+1.8,z+j*.7],.125)
 for(let i=-4;i<=4;i++)L(scene,'#896946',[x-1.48,y+1.36,z+i*.2],[x+1.48,y+1.36,z+i*.2],.105)
 L(scene,'#735337',[x+1.25,y+1.33,z+.32],[x+3.9,H(x+3.9,z+.32),z+.32],.23)
 bake(scene)
 for(let i=0;i<22;i++){
 let a=i*.15,X=104+14*C(a),Z=268-8.3*S(a)
 stone(X,Z,.5+rand(),.53+rand()*.61)
 patches.push([X,H(X,Z)+1.08,Z,4.2,3.1,i%2+6])
 patches.push([X,H(X,Z)+1.55,Z-1.25,5.5,4,i%4])}
 // (The giraffe yard's feeder is browseFeeder() in life.js, built from a dated photo: wild-walk/habitats/giraffe.md.)
 bake(scene)
}
// Section rings for the chest, neck, muzzle and articulated leg profiles.
// The coat is shaded in bind space, so changing pose never slides the patches.
function giraffeSkin(g,rows,axis,color){
 const n=16,positions=[],idx=[]
 for(const [u,y,r,h,offset=0] of rows){
   for(let j=0;j<n;j++){
     const a=j*tau/n
     if(axis==='z')positions.push(offset+r*C(a),y+h*S(a),u)
     else positions.push(offset+r*C(a),u,y+h*S(a))
   }
 }
 for(let i=1;i<rows.length;i++)for(let j=0;j<n;j++){
   const a=(i-1)*n+j,b=(i-1)*n+(j+1)%n
   if(axis==='y')idx.push(a,b+n,b,a,a+n,b+n)
   else idx.push(a,b,b+n,a,b+n,a+n)
 }
 // A folded joint or a lowered neck can reveal the ends of the skin.
 for(const end of [0,rows.length-1]){
   const [u,y,,,x=0]=rows[end],center=positions.length/3
   if(axis==='z')positions.push(x,y,u)
   else positions.push(x,u,y)
   for(let j=0;j<n;j++){
     const a=end*n+j,b=end*n+(j+1)%n
     if((end>0)===(axis==='z'))idx.push(center,a,b)
     else idx.push(center,b,a)
   }
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(positions,3))
 geo.setIndex(idx);geo.computeVertexNormals()
 add(g,geo,color,0,0,0,1,1,1)
}
// The Masai coat (wild-walk/habitats/giraffe.md): jagged, notched dark chocolate patches packed close, with thin buff lines
// between (matched to S12, Dec 2024), smaller down the
// legs and fading out below the knee. Shaded in body space (`shift` maps a leg limb's vertices back), so walking never
// slides the patches. Only the gold coat is painted: hooves, the ivory muzzle and other parts keep their colour. The head
// gets the same coat at ~2.75x smaller patches (Masai faces carry small dark spots, S12).
function giraffeCoat(mat,offset,shift,scale=1){
 mat.customProgramCacheKey=()=> 'giraffe'
 mat.onBeforeCompile=s=>{
   s.uniforms.coatSeed={value:offset};s.uniforms.coatScale={value:scale};s.uniforms.coatShift={value:new T.Vector3(...shift)}
   s.vertexShader='varying vec3 hideP; uniform vec3 coatShift;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nhideP=position+coatShift;')
   s.fragmentShader='varying vec3 hideP; uniform float coatSeed,coatScale; uniform vec3 coatShift;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
     // Compress the pattern toward the knee while keeping Y monotone.
     float leg=max(0.,2.02-hideP.y);
     vec3 p=hideP;
     p.y-=.38*leg*leg;
     p.xz*=1.+.28*leg*leg;
     p=p*vec3(4.1,3.85,4.25)*coatScale+coatSeed;
     p+=.075*sin(p.zxy*3.)+.05*sin(p.yzx*9.7)+.03*sin(p.xzy*23.);
     vec3 a=floor(p),b=fract(p);
     float near1=9.,near2=9.,tone=0.;
     for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++)for(int k=-1;k<=1;k++){
       vec3 cell=vec3(float(i),float(j),float(k)),key=a+cell;
       vec3 rnd=fract(sin(vec3(dot(key,vec3(17.,7.,63.)),dot(key,vec3(13.,41.,29.)),dot(key,vec3(53.,83.,31.))))*1726.37);
       vec3 delta=cell+.16+.68*rnd-b;
       float q=dot(delta,delta);
       if(q<near1){near2=near1;near1=q;tone=rnd.y;}
       else near2=min(near2,q);
     }
     float edge=sqrt(near2)-sqrt(near1);
     float v=smoothstep(.055,.117,edge)*smoothstep(.85,1.14,hideP.y);
     vec3 chestnut=mix(vec3(.039,.016,.009),vec3(.135,.055,.025),tone);
     vec3 buff=vec3(.74,.574,.39);
     if(coatScale>1.5){
       // S3. Fine dark islands, pale cheeks, eye surrounds and nose.
       vec3 h=hideP-coatShift;
       float eye=length((vec3(abs(h.x),h.yz)-vec3(.217,.123,.21))/vec3(.10,.112,.151));
       v=smoothstep(.108,.18,edge)*smoothstep(.84,1.32,eye)
         *(1.-smoothstep(.30,.62,h.z))*smoothstep(-.23,-.12,h.y);
       buff=vec3(.84,.73,.58);
     }else{
       float belly=(1.-smoothstep(1.61,1.87,hideP.y))*(1.-smoothstep(.38,.7,abs(hideP.z)));
       v*=1.-.92*belly;
     }
     if(diffuseColor.r>.5&&diffuseColor.b<.2)diffuseColor.rgb=mix(buff,chestnut,v);
   `)
 }
}
// Metres in a tall adult's rest frame. Share the hide outline with the mane and throat animation.
const giraffeSkull=[0,4.94,1.49]
const giraffeNeck=[[2.22,.61,.325,.34],[2.61,.66,.4,.485],[2.91,.71,.355,.447],
 [3.17,.79,.286,.368],[3.49,.93,.228,.299],[3.92,1.14,.187,.247],
 [4.36,1.34,.157,.211],[4.72,1.45,.147,.191],[4.97,1.48,.15,.183],[5.065,1.47,.096,.119]]
function giraffeOutline(y,side){
 let i=1
 while(i<giraffeNeck.length-1&&giraffeNeck[i][0]<y)i++
 const a=giraffeNeck[i-1],b=giraffeNeck[i],t=(y-a[0])/(b[0]-a[0])
 return (a[1]+side*a[3])*(1-t)+(b[1]+side*b[3])*t
}
function giraffeBody(g,offset,walk){
 const gold='#d7a46a',darkBrown='#493022'
 giraffeSkin(g,[[-1.22,2.19,.04,.08],[-1.15,2.16,.24,.338],[-.95,2.14,.411,.52],[-.72,2.15,.48,.565],
   [-.4,2.16,.491,.556],[0,2.21,.519,.624],[.35,2.31,.52,.727],[.65,2.39,.48,.78],[.9,2.42,.36,.618],
   [1.08,2.44,.22,.398],[1.14,2.48,.04,.06]],'z',gold)
 const legs=[]
 for(const front of [true,false])for(const s of [-1,1]){
   const dz=front?.72:-.77,ankle=dz+(front?-.025:-.045),x=s*.298
   const knee=dz+(front?.045:-.153)
   const leg=(q,ox,oy,oz)=>{
     const point=(y,z,w,d)=>[y-oy,z-oz,w,d,x-ox]
     const lower=(part,x0,y0,z0)=>{
       const bone=y=>ankle-.036+(knee-ankle+.036)*(y-.227)/.843
       giraffeSkin(part,[[.084,ankle,.072,.082],[.227,ankle-.036,.083,.087],[.351,bone(.351),.054,.065],
         [.76,bone(.76),.062,.07],[.98,knee,.086,.092],[1.07,knee,.097,.102],[1.15,knee,.079,.078]]
         .map(([y,z,r,d])=>[y-y0,z-z0,r,d,x-x0]),'y',gold)
       const toes=(parent,dx,dy,dz)=>{
         for(const side of [-1,1]){
           const hoof=new T.CylinderGeometry(.75,1,.145,10)
           const pos=hoof.attributes.position
           for(let i=0;i<pos.count;i++){
             const x=pos.getX(i),z=pos.getZ(i),high=pos.getY(i)>0
             pos.setXYZ(i,.048*x,pos.getY(i),.125*z+(high?-.028:0))
           }
           hoof.computeVertexNormals()
           add(parent,hoof,darkBrown,dx+.049*side,dy,dz,1,1,1)
         }
       }
       const toe=ankle+.044-z0
       if(walk)q.userData.hoof=limb(part,0,.078-y0,toe,h=>toes(h,0,0,0))
       else toes(part,x-x0,.078-y0,toe)
     }
     if(walk){
       q.userData.shin=limb(q,0,1.07-oy,knee-oz,p=>lower(p,x,1.07,knee))
       q.userData.toe=ankle+.044-knee
     }
     else lower(q,0,0,0)
     giraffeSkin(q,[point(1,knee,.078,.083),point(1.07,knee,.098,.103),
      point(1.25,dz+(front?.019:-.092),.085,.106),point(1.58,dz+(front?-.047:.092),.112,front?.133:.172),
      point(1.82,dz+(front?-.058:.051),.151,front?.203:.252),
      point(2.06,dz,.176,.29),point(2.31,dz,.157,.235),point(2.49,dz,.109,.132)],'y',gold)
   }
   if(walk)legs.push(limb(g,x,2.2,dz,q=>leg(q,x,2.2,dz)))
   else leg(g,0,0,0)
 }
 g.userData.legs=legs
 bake(g)
 if(!cpu){
   giraffeCoat(g.children.at(-1).material,offset,[0,0,0])
   for(const q of legs){
     const shin=q.userData.shin
     giraffeCoat(q.children.at(-1).material,offset,q.position.toArray())
     giraffeCoat(shin.children.at(-1).material,offset,shin.position.clone().add(q.position).toArray())
   }
 }
 // The neck is its own group, hinged at its base (NX,NY,NZ) inside the withers, so it can swing forward when walking.
 const NY=2.4,NZ=.75,N=group(g,0,NY,NZ)
 giraffeSkin(N,giraffeNeck.map(([y,z,r,d])=>[y-NY,z-NZ,r,d]),'y',gold)
 // A continuous chestnut crest with short, uneven hairs along its edge.
 const crest=[]
 for(let j=0;j<=64;j++){
   const y=2.93+j*.031,z=giraffeOutline(y,-1),w=Math.min(1,j/7,(65-j)/6)
   crest.push([y-NY,z-.015-NZ,.043*w,.066*w])
   L(N,j%3?'#854526':'#ac6940',[0,y-NY,z-.033*w-NZ],[.012*S(5*j),y+.039-NY,z-(.09+.009*S(j))*w-NZ],.019*w,cone)
 }
 giraffeSkin(N,crest,'y','#754022')
 bake(N);g.userData.neck=N
 if(!cpu)giraffeCoat(N.children.at(-1).material,offset,[0,NY,NZ])
 const tuft=group(g,0,2.24,-1.14)
 const tail=new T.CatmullRomCurve3([new V(),new V(0,-.14,-.103),new V(0,-.46,-.109),new V(0,-.82,-.154)])
 add(tuft,new T.TubeGeometry(tail,10,.026,7,false),'#936344',0,0,0,1,1,1)
 for(let i=-2;i<=2;i++)L(tuft,darkBrown,[0,-.727,-.136],[i*.021,-1.09+.017*i*i,-.187+.026*S(4*i)],.043,cone)
 bake(tuft);g.userData.tuft=tuft
 const h=group(N,0,giraffeSkull[1]-NY,giraffeSkull[2]-NZ)
 h.scale.setScalar(.84)
 // Reference S3 in habitats/giraffe.md. Deep jaw, prominent brow,
 // narrowing nasal bridge and soft two-lobed lip.
 giraffeSkin(h,[[-.204,.02,.071,.1],[-.097,.032,.2,.247],[.033,.043,.234,.274],
    [.17,.044,.218,.255],[.24,.042,.184,.224],[.323,.004,.158,.183],
    [.455,-.062,.135,.15],[.59,-.106,.144,.128],[.67,-.134,.113,.106]],'z','#c79256')
 B(h,'#bfa88f',0,-.186,.498,.131,.071,.203,round).rotation.x=.11
 B(h,'#584138',0,-.209,.608,.139,.019,.113)
 B(h,'#968376',0,-.122,.604,.15,.097,.125,round)
 for(const s of [-1,1]){
   // Taper the pinna outward and leave a pale rim around the inner ear.
   const ear=group(h,s*.165,.164,-.07)
   ear.rotation.set(.16,s*.32,s*.5)
   const profile=[[0,.04],[.083,.074],[.162,.1],[.238,.09],[.313,.053],[.395,.004]]
   for(const inner of [false,true]){
     const pad=group(ear,0,0,inner?.03:0)
     pad.rotation.y=s*pi/2
     giraffeSkin(pad,profile.map(([u,r])=>[inner?.024+.82*u:u,0,r*(inner?.25:.435),r*(inner?.71:1)]),'z',inner?'#765447':'#f1dfc5')
   }
   giraffeSkin(h,[[.182,-.023,.091,.109,s*.102],[.302,-.035,.067,.072,s*.118],
     [.403,-.061,.041,.047,s*.14],[.49,-.085,.039,.045,s*.147],[.533,-.098,.043,.05,s*.146]],'y','#a27045')
   B(h,darkBrown,s*.146,.538,-.099,.05,.046,.058)
   B(h,'#cbaf8c',s*.194,.118,.179,.063,.068,.105,round)
   B(h,'#1d1512',s*.218,.119,.196,.049,.041,.067,round)
   B(h,'#f7edd7',s*.252,.127,.24,.01)
   for(let j=-2;j<=2;j++)L(h,'#2e201b',[s*.244,.149,.194+j*.021],[s*.283,.169,.193+j*.024],.005,cone)
   B(h,'#493834',s*.11,-.117,.683,.025,.015,.042,round).rotation.set(.06,-s*.65,s*.19)
 }
 bake(h);g.userData.head=h
 if(!cpu)giraffeCoat(h.children.at(-1).material,offset,giraffeSkull,2.75)
 // Walking, a giraffe carries its neck lower and further forward (~55-60 deg from level in S13, Dec 2024, against ~70+
 // standing) and the neck pumps fore and aft with the forelegs' stride. Estimates: the lean (.24 rad) and pump.
 const swish=g.userData.swish=t=>{
   const q=t+offset
   tuft.rotation.z=.13*S(q*1.4)+.46*Math.pow(Math.max(0,C(q*.92)),6)*S(7*q)
 }
 let lastT=null,lx=0,lz=0,lean=0
 ;(walk?(f=>g.userData.idle=f):(f=>moving.push(f)))(t=>{
   const q=t+offset
   if(walk){
     const dt=lastT===null?0:t-lastT,p=g.position
     if(dt>0){const v=Math.hypot(p.x-lx,p.z-lz)/dt/g.scale.x;lean+=((v>.25?.24:0)-lean)*Math.min(1,dt*1.5)}
     lastT=t;lx=p.x;lz=p.z
     // Two oscillations per stride, with extension early in forelimb stance.
     const step=g.userData.step
     N.rotation.x=lean*(1-(step?.weight||0)*.105*C(2*tau*((step?.phase||0)-.22)))
   }
   h.rotation.x=.175+.127*S(q*.84)+.036*S(q*2.16)-N.rotation.x*.6
   h.rotation.y=.24*S(q*.59)+.17*C(q*.29)
   swish(t)
 })
 return g
}

function groundShade(){
 let canvas=document.createElement('canvas');canvas.width=3000;canvas.height=2700
 let a=canvas.getContext('2d')
 a.drawImage(surface,0,0);a.setTransform(3,0,0,3,1440,900)
 paintRoute(a)
 function shadow(x,z,w,h,opacity){
 a.save();a.translate(x,z);a.scale(w,h)
 let g=a.createRadialGradient(0,0,0,0,0,1);g.addColorStop(0,'rgba(18,27,40,'+opacity+')');g.addColorStop(.63,'rgba(16,33,46,'+opacity*.66+')');g.addColorStop(1,'rgba(16,33,46,0)');a.fillStyle=g;a.fillRect(-1,-1,2,2);a.restore()}
 for(const [x,z] of [[157,228],[156,239],[157,267],[120,239],[112,245],[143,174],[149,181],[163,118],[132,7],[136,5],[108,4],[147,-24],[46,98]]){
   shadow(x,z,6,5,.46)
 }
 for(let [x,z,h] of data.trees){
 if(typeof goneTree==='function'&&goneTree([x,z]))continue
 shadow(x,z,1.5,1.4,.48)
 if(cpu)shadow(x-h*.45,z+h*.29,Math.min(6,h*.39),Math.min(6,h*.39),.32)}
 for(let [p,y,c,open] of data.blocks){
 if(open)continue
 for(let [x,z] of p)shadow(x,z,2.5,2.5,.17)
 }
 for(let [i,sz] of [[3,1.18],[5,2.52],[6,1.4],[7,.7]]){
 let [x,z]=data.stops[i][2];shadow(x,z,sz,sz*.76,.59)}
 for(let [i,p] of data.booths.entries()){
 if(i===2||i===3)continue
 let x=(p[0][0]+p[2][0])/2,z=(p[0][1]+p[2][1])/2;shadow(x-.42,z+.2,3.7,3.4,.54)}
 for(const [x,z] of SydneyCourt.tables)shadow(x,z,2.5,2.5,.51)
 shadow(132.6,-3.48,4.2,3.7,.46)
 shadow(214.7,246.6,5.2,3.3,.53)
 shadow(162,251,12,12,.34)
 shadow(116,249,5,6,.38)
 for(const s of [-1,1]){
   shadow(166.68-1.5*s,249.9-5.34*s,3.8,3.6,.75)
   shadow(175-1.54*s,247.6-5.46*s,2.4,2.4,.47)
 }
 return canvas}
function trims(p,y,c){
 for(let j=1;j<p.length;j++){
 let [x,z]=p[j-1],[X,Z]=p[j],l=Math.hypot(X-x,Z-z)
 if(l<1.5)continue
 let g=group(scene,(X+x)/2,y,(Z+z)/2,Math.atan2(z-Z,X-x)),h=y-H((X+x)/2,(Z+z)/2)
 Q(g,'#716352',0,-.17,0,l+.1,.25,.21)
 Q(g,'#958977',0,.012,0,l+.21,.11,.37)
 if(h>2.4)Q(g,'#887963',0,-h+.3,0,l,.61,.145)
 }}
// Draw every ground-level path at its collision width. The red channel is
// the union. Transitions between finishes at a junction have no edge lip.
let routeMask=null
function paintRoute(a){
 const canvas=document.createElement('canvas')
 canvas.width=2000;canvas.height=1800
 const m=cpu?null:canvas.getContext('2d',{alpha:false})
 m?.setTransform(2,0,0,2,960,600)
 function draw(ctx,p,color,width=0){
   ctx.beginPath()
   for(const [x,z] of p)ctx.lineTo(x,z)
   if(width){
     ctx.lineWidth=width;ctx.lineCap=ctx.lineJoin='round';ctx.strokeStyle=color;ctx.stroke()
   }else{ctx.closePath();ctx.fillStyle=color;ctx.fill()}
 }
 // R = public ground, G = concrete (half for timber), B = outer verge. Unknown and
 // paved-only ways get a neutral finish, without inferred slab joints.
 const colors={
   unknown:['#ada69a','#f00'],paved:['#a9a298','#f00'],concrete:['#baab9d','#ff0'],
   asphalt:['#83807d','#f00'],wood:['#9d7d62','#f80'],plaza:['#be8868','#ff0'],
   patio:['#c9ada0','#ff0'],front:['#a3998f','#ff0'],soil:['#654f39','#000'],water:['#545744','#000']
 }
 function surface(p,material,w){
   const [ink,key]=colors[material]
   // Extend the albedo under the outer pixels of the verge mask to keep
   // the old 3 px/m photograph from bleeding back onto the path.
   draw(a,p,ink,w&&m?w+.96:w)
   if(m)draw(m,p,key,w)
 }
 const {lanes,courts,holes}=data.paving
 // OSM attraction 1481448819. Sandy substrate inferred from photos.
 draw(a,[[-24.1,116.3],[-14.8,120.5],[-3.7,120.5],[5.8,115.9],[14.8,103],[26,97.7],[40.8,106.7],
   [92.2,74.1],[84.5,56.3],...data.rails[18][1].slice(0,7)],'#be9f76')
 // Substrate in HG Virtual Tour at 20:22, 27:15 and 56:30.
 draw(a,TORTOISE_YARD,'#c8a47c')
 draw(a,data.rails[0][1].slice(58),'#b49177')
 draw(a,highlandYard(),'#7a9148')
 // The orangutans' lawn.
 draw(a,ORANG_YARD,'#76923f')
 // The aerial photograph shows a white roof where the Amur leopards' yard is now. Soil there, grass for the snow leopards.
 draw(a,[[-214.4,347.7],[-194.7,331.6],[-188.7,330.2],[-181.6,322.5],[-176.6,327],[-179.1,331.7],[-189.7,340.1],[-197.3,342.5],[-206.3,354.3]],'#5a5c36')
 for(const [i,ink] of [[54,'#5b4a38'],[55,'#58702f']]){const p=data.blocks[i][0];draw(a,p,ink);draw(a,p,ink,1.8)}
 // Hide the baked shoulders of the old raster first, so later passes
 // bridge forks and plaza entrances without cutting through either one.
 for(const {p,width} of lanes){
   draw(a,p,'rgba(73,66,45,.38)',width+2.6)
   draw(a,p,'rgba(69,59,40,.82)',width+1.24)
   if(m)draw(m,p,'#00f',width+1.95)
 }
 // The tour lane has no pedestrian coverage in the mask.
 draw(a,[[156,.4],[159.6,14.7],[163.9,36.4],[164.9,56.4],[164.8,64],[161,69.8],[146.8,93.6],
   [143.6,105.6],[138.8,122.7],[133.5,134.4],[123.2,154.9],[122,177.1],[121.8,198.4],
   [120.4,210.9],[118.7,215.7],[123,238.2]],'#666764',6.25)
 // Upper Center Street (OSM 5945212) branches off by marker 8.
 // Service vehicles only. No walk mask, directions or public shortcuts.
 if(typeof ZooPathVerges!=='undefined'){
   const {p,width}=ZooPathVerges.upper
   draw(a,p,'#666764',width)
   if(m)draw(m,p,'#000',width)
 }
 for(const {id,p,material,width} of lanes){
   if(id===21){
     // Front Street changes from reddish concrete by boarding to pale
     // concrete at the Outback bend. Transition point is approximate.
     surface(p.slice(0,21),'front',width)
     surface(p.slice(20),'concrete',width)
   }else surface(p,material,width)
 }
 for(const {p,material} of courts)surface(p,material)
 if(typeof ZooKopje!=='undefined')ZooKopje.paint(a,m,draw)
 if(typeof ZooPathVerges!=='undefined')ZooPathVerges.paint(a,m,draw,data)
 for(const {p,material} of holes)surface(p,material)
 if(m){
   // Green without red marks the bed seen through the underwater window.
   // All other material keys have green <= red, including blended edges.
   draw(m,data.water[5][0],'#0f0')
   draw(m,data.water[5][0].slice(0,10),'#0f0',1.75)
   routeMask=new T.CanvasTexture(canvas)
   routeMask.anisotropy=4
 }
}
function paving(mat){
 mat.customProgramCacheKey=()=> 'zoo-paths-v2'
 mat.onBeforeCompile=s=>{
   Object.assign(s.uniforms,{finishMask:{value:routeMask},aggregate:{value:surfaces.concrete_floor_02.tex},
     plungeLevel:{value:data.water[5][1]},plungeDay:exhibitDay})
   s.vertexShader='varying vec3 pathPos;\n'+s.vertexShader.replace('#include <project_vertex>',
    '#include <project_vertex>\npathPos=(modelMatrix*vec4(transformed,1.)).xyz;')
   s.fragmentShader='uniform sampler2D finishMask, aggregate; uniform float plungeLevel,plungeDay; varying vec3 pathPos;\n'+s.fragmentShader
    .replace('#include <opaque_fragment>',`
     // Soften the sharp shadow boundaries on the submerged one-metre
     // terrain grid. The bear, fish and glass keep their own materials.
     if(finish.g>finish.r && pathPos.y<plungeLevel){
       float d=plungeLevel-pathPos.y;
       float wet=smoothstep(.02,.56,finish.g-finish.r)*smoothstep(.02,.31,d);
       vec3 tint=mix(vec3(.046,.24,.182),vec3(.014,.074,.068),smoothstep(.2,3.4,d));
       outgoingLight=mix(outgoingLight,tint*(.24+.76*plungeDay)*(1.+noiseV*.64),wet);
     }
     #include <opaque_fragment>`)
    .replace('#include <color_fragment>',`#include <color_fragment>
     vec2 pos=pathPos.xz;
     vec2 uvGround=(pos+vec2(480.,300.))/vec2(1000.,900.);
     vec3 finish=texture2D(finishMask,vec2(uvGround.x,1.-uvGround.y)).rgb;
     vec2 rotated=mat2(.9627,.2707,-.2707,.9627)*pos;
     float macro=texture2D(aggregate,pos*.087).g;
     float fine=texture2D(aggregate,rotated*.63).r;
     float speck=texture2D(aggregate,vec2(pos.y,-pos.x)*3.2).r;
     float noiseV=(fine-.5)*.73+(speck-.5)*.67+(macro-.5)*.48;
     vec2 grid=rotated/vec2(2.48,1.84);
     vec2 seam=abs(fract(grid)-.5)/max(fwidth(grid),vec2(.0012));
     float joint=(1.-smoothstep(.0,1.,min(seam.x,seam.y)))*smoothstep(.68,.94,finish.g)
       *(1.-smoothstep(.012,.048,length(fwidth(grid))));
     float board=abs(fract(rotated.x*4.4)-.5);
     float wood=1.-smoothstep(.03,.12,abs(finish.g-.533));
     joint+=wood*(1.-smoothstep(0.,.045,board))*(1.-smoothstep(.02,.16,fwidth(rotated.x)));
     float aa=clamp(.65*fwidth(finish.r),.018,.35);
     float cover=smoothstep(.5-aa,.5+aa,finish.r+noiseV*.022);
     float verge=smoothstep(.07,.42,finish.b)*(1.-cover);
     vec3 soil=mix(vec3(.052,.039,.023),vec3(.111,.092,.061),macro);
     diffuseColor.rgb=mix(diffuseColor.rgb,soil*(.98+noiseV*.82),verge);
     diffuseColor.rgb*=1.-.14*(1.-smoothstep(.035,.11,abs(finish.r-.49)));
     diffuseColor.rgb*=clamp(.99+noiseV*mix(1.14,.82,cover)-.23*joint,.46,1.34);
    `)
    .replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>
     roughnessFactor=clamp(.93-.13*finish.g+.17*noiseV,.57,1.);
    `)
    .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
     float relief=.0035*noiseV-.002*joint;
     vec3 dx=dFdx(vViewPosition),dy=dFdy(vViewPosition);
     vec3 g1=cross(dy,normal),g2=cross(normal,dx);
     float area=dot(dx,g1);
     normal=normalize(normal+clamp((g1*dFdx(relief)+g2*dFdy(relief))*sign(area)/max(abs(area),.000001),vec3(-.14),vec3(.14)));
    `)
 }
 return mat
}

// The herd moves independently of the static daylight shadow map. Keep one
// batch of soft contact patches on the sand and fade each as its foot lifts.
function yardContacts(){
 const geometry=new T.PlaneGeometry(2,2).rotateX(-pi/2)
 const mat=new T.ShaderMaterial({
   transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1,
   vertexShader:`varying vec2 local; varying float weight;
     void main(){
       local=uv*2.-1.;
       weight=instanceColor.r;
       gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);
     }`,
   fragmentShader:`varying vec2 local; varying float weight;
     void main(){
       float f=max(0.,1.-dot(local,local));
       gl_FragColor=vec4(.095,.058,.03,weight*f*f);
     }`
 })
 const spots=new T.InstancedMesh(geometry,mat,40),pose=new T.Object3D(),pt=new V(),shade=new T.Color()
 spots.name='Urban Jungle ground contacts'
 spots.frustumCulled=false;spots.visible=false
 scene.add(spots)
 function patch(x,z,w,d,yaw,opacity){
   if(spots.count>=spots.instanceMatrix.count||opacity<=.001)return
   const s=S(yaw),c=C(yaw)
   const slope=(u,v)=>(yardGround(x+.15*u,z+.15*v)-yardGround(x-.15*u,z-.15*v))/.3
   pose.position.set(x,yardGround(x,z)+.012,z)
   pose.rotation.set(-Math.atan(slope(s,c)),yaw,Math.atan(slope(c,-s)),'YXZ')
   pose.scale.set(w,1,d);pose.updateMatrix()
   spots.setMatrixAt(spots.count,pose.matrix)
   spots.setColorAt(spots.count++,shade.setRGB(opacity,0,0))
 }
 return ()=>{
   spots.count=0
   for(const {g} of ACTORS){
     if(!g.visible)continue
     const u=g.userData,gazelle=u.kind==='soemmerring'
     if(!gazelle&&!u.legs?.[0]?.userData.hoof)continue
     const p=g.position,s=g.scale.x,a=g.rotation.y
     const fade=Math.min(1,(55-Math.hypot(p.x-cam.position.x,p.z-cam.position.z))/14)
     if(fade<=0)continue
     patch(p.x,p.z,(gazelle?.65:1.12)*s,(gazelle?1.2:1.95)*s,a,.24*fade)
     g.updateWorldMatrix(true,true)
     for(const leg of u.legs){
       if(gazelle)pt.set(0,-1,.02).applyMatrix4(leg.matrixWorld)
       else pt.set(0,-.0725,0).applyMatrix4(leg.userData.hoof.matrixWorld)
       const lift=Math.max(0,pt.y-yardGround(pt.x,pt.z))/s
       const w=(gazelle?.205:.32)*s
       patch(pt.x,pt.z,w,w*1.22,a,.52*fade*Math.max(0,1-6*lift))
     }
   }
   spots.visible=spots.count>0
   if(spots.visible)spots.instanceMatrix.needsUpdate=spots.instanceColor.needsUpdate=true
 }
}
