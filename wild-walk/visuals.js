// Shared tree crowns, palm fronds and understory with alpha cutouts.
const leaves=[],batches=[],patches=[],surfaces={},shadeClock={value:0}
function canopy(kind,variant){
 let c=document.createElement('canvas');c.width=c.height=384
 let a=c.getContext('2d'),leaf=(x,y,l,w,t,color)=>{
 a.save();a.translate(x,y);a.rotate(t);a.beginPath();a.moveTo(0,0);a.quadraticCurveTo(l*.46,-w,l,0);a.quadraticCurveTo(l*.57,w,0,0);a.fillStyle=color;a.fill();a.restore()}
 let greens=['#213b2d','#365533','#4d6939','#6a853f','#90a954','#b1bf66']
 if(kind===0){
 let clusters=[]
 for(let j=0;j<115;j++){
 let t=R()*tau,f=Math.sqrt(R()),x=190+C(t)*f*147,y=193+S(t)*f*140
 clusters.push([x,y,R()*.48+.1+(335-y)/740])}
 clusters.sort((u,v)=>u[2]-v[2])
 for(let [x,y,v] of clusters){
 for(let n=0;n<126;n++){
 let t=R()*tau,d=R()**.65*37,X=x+C(t)*d,Y=y+S(t)*d*.88
 let b=Math.min(5,Math.max(0,Math.floor(v*5-d/22+R()*2.1-1.2)))
 leaf(X,Y,5+R()*11,2+R()*5,t+R(),greens[b])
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
 leaf(192+R()*46-23,364-R()*27,(158+R()*170)*(1-.55*Math.abs(C(t))),9+R()*24,t,greens[Math.floor(R()*5)])
 }}
 let pixels=a.getImageData(0,0,384,384),p=pixels.data
 for(let i=0;i<p.length;i+=4){let f=.88+.22*R();p[i]*=f+variant*.035;p[i+1]*=f;p[i+2]*=f+variant*.15}
 a.putImageData(pixels,0,0)
 let texture=new T.CanvasTexture(c);texture.colorSpace=T.SRGBColorSpace
 leaves.push({texture,pixels:new Uint32Array(p.buffer)})}
// Use the same astronomical sun and moving air as the water. The CPU
// fallback paints the original sprites and never needs these uniforms.
const exhibitSun={value:new THREE.Vector3(38,59,-24).normalize()}, exhibitDay={value:1}
function lightLeaves(shader){
 Object.assign(shader.uniforms,{seconds:shadeClock,leafSun:exhibitSun,leafDay:exhibitDay})
 shader.vertexShader='uniform float seconds,leafDay;uniform vec3 leafSun;varying vec3 canopyLight;\n'+shader.vertexShader.replace('#include <project_vertex>',`
   vec3 base=instanceMatrix[3].xyz;
   float phase=dot(base.xz,vec2(.28,.17));
   float gust=sin(phase+seconds*1.18)+.32*sin(2.4*seconds+phase+base.y);
   transformed.x+=.009*gust*uv.y;
   float warm=pow(max(0.,dot(normalize(base-cameraPosition),leafSun)),3.)*leafDay;
   canopyLight=mix(vec3(.67,.74,.79),vec3(1.08,1.09,.94),uv.y)
     +vec3(.71,.53,.16)*warm*uv.y;
   #include <project_vertex>`)
 shader.fragmentShader='varying vec3 canopyLight;\n'+shader.fragmentShader.replace('#include <color_fragment>',
   '#include <color_fragment>\ndiffuseColor.rgb*=canopyLight;')
}
function makeFoliage(){
 for(let i=0;i<4;i++)canopy(0,i)
 canopy(1,0);canopy(1,1);canopy(2,0);canopy(2,1)
 for(let [x,z,h] of data.trees){
 let palm=(Math.abs(x*71+z*17)%19===1&&h>8)||((x-104)**2+(z-268)**2<540&&h>10&&x%3===0)
 let w=palm?Math.min(8,h*.53):Math.min(11,h*.72),y=H(x,z)
 if(palm)patches.push([x,y+h-w*.41,z,w,w*.85,4+(Math.abs(x)%2)])
 else {
 let a=R()*tau
 for(let i=0;i<3;i++){
 let q=a+2.094*i,k=w*(.74+R()*.21)
 patches.push([x+C(q)*w*.19,y+h*.73+(i-1)*h*.057,z+S(q)*w*.19,k,Math.min(k*1.45,h*.52),Math.floor(R()*4)])}}
 if((x+z)%3!==0)patches.push([x,y+.63,z,2.5+R()*2.6,1.85,6+(Math.abs(x)%2)])
 }
 for(let [x,z,h] of [[153,230,10.6],[148,227,9.5],[117,262,10],[93,263,9.4],[99,259,12.7],[109,258,11.6]]){
 let y=H(x,z);L(scene,'#745e48',[x,y-.4,z],[x+.5,y+h-1,z],1,new T.CylinderGeometry(.15,.29,1,9))
 patches.push([x+.5,y+h-.5,z,6,5,4+Math.floor(R()*2)])}
 bake(scene)
 if(!cpu){
 let plane=new T.PlaneGeometry(1,1),dummy=new T.Object3D()
 for(let idx=0;idx<8;idx++){
 let entries=patches.filter(v=>v[5]===idx),mat=new T.MeshBasicMaterial({map:leaves[idx].texture,alphaTest:.43,side:T.DoubleSide})
 mat.onBeforeCompile=lightLeaves
 let batch=new T.InstancedMesh(plane,mat,entries.length*2)
 batch.frustumCulled=false;batch.castShadow=true;batch.count=0;scene.add(batch)
 batches.push([batch,entries])
 }}
}
function visibleTrees(pos){
 let dummy=new T.Object3D()
 for(let [batch,entries] of batches){
 let i=0
 for(let [x,y,z,w,h] of entries){
 let d2=(pos.x-x)**2+(pos.z-z)**2
 if(d2>16641)continue
 for(let a of [0,pi/2]){
 dummy.position.set(x,y,z);dummy.rotation.set(0,a+x*2.17+z*.9,0);dummy.scale.set(w,h,1);dummy.updateMatrix()
 batch.setMatrixAt(i++,dummy.matrix)}
 }
 batch.count=i;batch.instanceMatrix.needsUpdate=true;batch.boundingSphere=null
 }}
function paintFoliage(buffer,depth,w,h,f,cam){
 let m=cam.matrixWorldInverse.elements
 for(let [x,y,z,W,H,k] of patches){
 let d=-(x*m[2]+y*m[6]+z*m[10]+m[14])
 if(d<.42||d>96)continue
 let s=f/d,X=w*.5+s*(x*m[0]+y*m[4]+z*m[8]+m[12]),Y=h*.5-s*(x*m[1]+y*m[5]+z*m[9]+m[13])
 let a=X-s*W/2,b=Y-s*H/2,L=Math.max(0,Math.ceil(a)),R=Math.min(w,a+s*W),U=Math.max(0,Math.ceil(b)),B=Math.min(h,b+s*H)
 if(R<=L||B<=U)continue
 let pix=leaves[k].pixels,du=384/(s*W),dv=384/(s*H),D=1/d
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
 await Promise.all(['sky','concrete_floor_02','bark_willow_02'].map(async key=>{
 let im=new Image();im.src=key+'.jpg';await im.decode()
 let tex=new T.Texture(im);tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.needsUpdate=true
 if(!cpu){surfaces[key]={tex};return}
 let c=document.createElement('canvas');c.width=im.width;c.height=im.height
 let a=c.getContext('2d');a.drawImage(im,0,0)
 surfaces[key]={tex,pix:new Uint32Array(a.getImageData(0,0,c.width,c.height).data.buffer)}
 }))
 surfaces.sky.tex.colorSpace=T.SRGBColorSpace
 sky.material=new T.MeshBasicMaterial({map:surfaces.sky.tex,side:T.BackSide,fog:false,depthWrite:false})
 sky.rotation.y=1.9;sky.renderOrder=-1
}
function detail(mat,ground=false){
 mat.onBeforeCompile=shader=>{
 Object.assign(shader.uniforms,{stucco:{value:surfaces.concrete_floor_02.tex},grain:{value:surfaces.bark_willow_02.tex},seconds:shadeClock,poolSun:exhibitSun,poolDay:exhibitDay})
 shader.vertexShader='varying vec3 worldP;\n'+shader.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\nworldP=(modelMatrix*vec4(transformed,1.)).xyz;')
 shader.fragmentShader='uniform sampler2D stucco,grain;uniform vec3 poolSun;uniform float seconds,poolDay;varying vec3 worldP;\n'+shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
 vec3 col=diffuseColor.rgb;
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
  diffuseColor.rgb=mix(vec3(.021,.184,.156),vec3(.31,.6,.69),fres)*(.95+.28*r)+vec3(1.,.84,.6)*glint*2.4;
 }else if(distance(col,vec3(.009,.045,.056))<.005){
  // A soft sky gradient reflected in the exhibit glazing.
  vec3 eyeRay=normalize(worldP-cameraPosition);
  float horizon=smoothstep(-.14,.32,eyeRay.y+.09*(noiseV-.5));
  diffuseColor.rgb=mix(vec3(.026,.072,.068),vec3(.14,.235,.3),horizon)+.012*bark;
 }else if(distance(col,vec3(.138,.089,.056))<.014){
  diffuseColor.rgb*=.35+1.85*bark;
 }else{
  float foliage=smoothstep(.02,.13,col.g-max(col.r,col.b));
  vec3 variation=(noiseV-.5)*vec3(.70,.52,.34)+(bark-.42)*vec3(.33,.38,.22);
  diffuseColor.rgb*=clamp(.76+.55*noiseV,.75,1.24)*mix(vec3(1.),1.+variation,foliage);
 }`)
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
 for(let i=0;i<26;i++){
 let a=rand()*pi,X=48+18*C(a),Z=86+15*S(a)
 if(nearest(X,Z).d>3)stone(X,Z,1+rand()*2,1.5+rand()*1.3)
 }
 for(let [X,Z] of [[55,89],[44,91]]){
 let Y=H(X,Z);L(scene,'#856346',[X,Y,Z],[X,Y+4.2,Z],.125)
 for(let y of [3.18,3.64]) B(scene,'#5f5540',X,Y+y,Z,.77,.065,.77,rod)
 for(let j=0;j<12;j++)L(scene,'#766342',[X+.74*C(j*.524),Y+3.16,Z+.74*S(j*.524)],[X+.74*C(j*.524),Y+3.66,Z+.74*S(j*.524)],.018)
 B(scene,'#81903d',X,Y+3.52,Z,.73,.44,.74,round)
 }
 bake(scene)
}
function giraffeCoat(g){
 let honey='#c58a42',cream='#efd197',brown='#864625'
 // Surface patches on tapered sections follow the neck and legs.
 function section(a,b,r0,r1,rows,cols){
 let v=new V(...b).sub(new V(...a)),l=v.length(),q=group(g,...a)
 q.quaternion.setFromUnitVectors(new V(0,1,0),v.normalize())
 B(q,cream,0,l/2,0,1,l,1,new T.CylinderGeometry(r1,r0,1,28))
 for(let j=0;j<rows;j++)for(let k=0;k<cols;k++){
 let s=group(q,0,0,0,(k+(j%2)*.5)*tau/cols)
 let h=l/rows*(j+.5),radius=r0+(r1-r0)*h/l
 let m=B(s,pick([honey,brown,'#a95c29']),0,h,radius*.95,radius*pi/cols*.97,l/rows*(.42+R()*.11),radius*.091,new T.SphereGeometry(1,7,5))
 m.rotation.x=Math.atan2(r1-r0,l);m.rotation.z=(R()-.5)*.47
 }}
 B(g,cream,0,2.09,0,.58,.7,1.18,round)
 for(let e of [-1,1])for(let f of [-1,1]){
 let x=e*.31,z=f*.7
 section([x,.15,z],[x,.95,z+.04],.086,.096,4,4)
 section([x,.95,z+.04],[x,1.97,z],.1,.20,5,4)
 B(g,brown,x,.97,z+.04,.112,.135,.115)
 B(g,'#463127',x,.093,z+.035,.12,.106,.163)}
 section([0,2.35,.59],[0,4.68,1.32],.39,.21,9,6)
 L(g,'#603924',[0,2.62,.27],[0,4.69,1.08],.074)
 for(let j=0;j<7;j++)for(let k=0;k<12;k++){
 let a=tau*(k+.5*(j%2))/12,b=(j-3)*.38
 function point(u,v){return [.594*C(u)*C(v),2.09+.717*S(v),1.209*S(u)*C(v)]}
 let vs=[]
 for(let n=0;n<8;n++){
 let t=tau*n/8,U=a+.235*C(t),V=b+.174*S(t)
 let E=a+.235*C(t+tau/8),F=b+.174*S(t+tau/8)
 vs.push(...point(a,b),...point(E,F),...point(U,V))}
 let geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(vs,3));geo.computeVertexNormals()
 add(g,geo,pick([brown,'#a95c29','#9d572e']),0,0,0,1,1,1)}
 L(g,honey,[0,2.17,-1.12],[.11,1.23,-1.24],.031)
 B(g,dark,.11,1.18,-1.24,.055,.16,.075)}
function groundShade(){
 let canvas=document.createElement('canvas');canvas.width=3000;canvas.height=2700
 let a=canvas.getContext('2d')
 a.drawImage(surface,0,0);a.setTransform(3,0,0,3,1440,900)
 function shadow(x,z,w,h,opacity){
 a.save();a.translate(x,z);a.scale(w,h)
 let g=a.createRadialGradient(0,0,0,0,0,1);g.addColorStop(0,'rgba(18,27,40,'+opacity+')');g.addColorStop(.63,'rgba(16,33,46,'+opacity*.66+')');g.addColorStop(1,'rgba(16,33,46,0)');a.fillStyle=g;a.fillRect(-1,-1,2,2);a.restore()}
 for(let [x,z,h] of data.trees){
 shadow(x,z,1.5,1.4,.48)
 if(cpu)shadow(x-h*.45,z+h*.29,Math.min(6,h*.39),Math.min(6,h*.39),.32)}
 for(let [p,y,c,open] of data.blocks){
 if(open)continue
 for(let [x,z] of p)shadow(x,z,2.5,2.5,.17)
 }
 for(let [i,sz] of [[3,1.18],[4,1.66],[5,2.52],[6,1.4],[7,.7]]){
 let [x,z]=data.stops[i][2];shadow(x,z,sz,sz*.76,.59)}
 for(let p of data.booths){
 let x=(p[0][0]+p[2][0])/2,z=(p[0][1]+p[2][1])/2;shadow(x-.42,z+.2,3.7,3.4,.54)}
 shadow(214.7,246.6,5.2,3.3,.53)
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
