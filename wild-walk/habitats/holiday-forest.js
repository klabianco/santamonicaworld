// Jungle Bells' Holiday Forest by Polar Bear Plunge: two mirror balls hang over the wooded path from Polar Bear Plunge's
// south side, throwing slow flecks of light across the ground and up into blue-lit trees. The zoo's page and its photo
// are quoted, with every estimate, in habitats/holiday-forest.md.
// Published for December 19, 2026 to January 3, 2027, 5-8 p.m., and not December 24. Update the dates each season.
const HOLIDAY_FOREST={first:20261219,last:20270103,not:[20261224],from:17,to:20}
const forestDate=new Intl.DateTimeFormat('en-US',{timeZone:'America/Los_Angeles',year:'numeric',month:'2-digit',day:'2-digit'})
function forestDay(now=Date.now()){
 const p=Object.fromEntries(forestDate.formatToParts(now).map(q=>[q.type,+q.value]))
 return p.year*10000+p.month*100+p.day
}
const forestUp=day=>day>=HOLIDAY_FOREST.first&&day<=HOLIDAY_FOREST.last
const forestLit=(day,hour)=>forestUp(day)&&!HOLIDAY_FOREST.not.includes(day)&&hour>=HOLIDAY_FOREST.from&&hour<HOLIDAY_FOREST.to
// Each ball: where it hangs over the path, and the two trees that hold its cable.
const MIRROR_BALLS=[[-358.1,301.9,[-353,300],[-364,304]],[-359.3,311.4,[-355,313],[-364,310]]]
const BALL_R=.3,BALL_UP=5,BALL_REACH=13
const pathTop=(x,z)=>{const n=nearest(x,z),h=H(x,z);return n&&n.d<n.s.width/2?Math.max(h,n.Y):h}
function mirrorBall(g,time,lit,day,[x,z,a,b]){
 const o=g.position,ground=pathTop(x,z),y=ground+BALL_UP,at=[x-o.x,y-o.y,z-o.z],tie=[at[0],at[1]+1.1,at[2]]
 for(const [u,v] of [a,b])L(g,'#24272a',[u-o.x,H(u,v)+7.4-o.y,v-o.z],tie,.012)
 L(g,'#24272a',tie,[at[0],at[1]+BALL_R-.02,at[2]],.01)
 add(g,round,'#3a3d40',at[0],at[1]+BALL_R+.01,at[2],.05,.035,.05)
 // Flat facets: every triangle carries one normal.
 const geo=new T.SphereGeometry(BALL_R,30,17).toNonIndexed();geo.computeVertexNormals()
 const ball=new T.Mesh(geo,new T.ShaderMaterial({uniforms:{lit,day},
   vertexShader:`varying vec3 vN,vP;void main(){vec4 w=modelMatrix*vec4(position,1.);vP=w.xyz;vN=mat3(modelMatrix)*normal;gl_Position=projectionMatrix*viewMatrix*w;}`,
   fragmentShader:`uniform float lit,day;varying vec3 vN,vP;
     void main(){vec3 n=normalize(vN),r=reflect(normalize(vP-cameraPosition),n);
       float cell=fract(sin(dot(floor(r*5.),vec3(12.99,78.23,37.72)))*43758.5);
       vec3 sky=mix(vec3(.04,.06,.1),vec3(.52,.64,.78),day)*(.55+.45*r.y)+cell*mix(.03,.2,day);
       gl_FragColor=vec4(sky+lit*vec3(.80,.92,1.)*(.24+1.1*cell*cell),1.);}`}))
 ball.position.set(...at);g.add(ball)
 // A faint glow round the lit ball.
 const halo=new T.Mesh(new T.PlaneGeometry(2.2,2.2),new T.ShaderMaterial({uniforms:{lit},transparent:true,depthWrite:false,blending:T.AdditiveBlending,
   vertexShader:`varying vec2 q;void main(){q=uv*2.-1.;vec4 m=modelViewMatrix*vec4(0.,0.,0.,1.);m.xy+=position.xy;gl_Position=projectionMatrix*m;}`,
   fragmentShader:`uniform float lit;varying vec2 q;void main(){float k=max(0.,1.-length(q));gl_FragColor=vec4(vec3(.42,.68,1.)*k*k*k*.62*lit,1.);}`}))
 halo.position.set(...at);g.add(halo)
 // The ground as heights below the ball, so that the flecks follow the slope and the path.
 const n=40,half=new Uint16Array((n+1)**2)
 for(let j=0;j<=n;j++)for(let i=0;i<=n;i++)half[j*(n+1)+i]=T.DataUtils.toHalfFloat(pathTop(x+(i/n*2-1)*BALL_REACH,z+(j/n*2-1)*BALL_REACH)-y)
 const heights=new T.DataTexture(half,n+1,n+1,T.RedFormat,T.HalfFloatType)
 heights.minFilter=heights.magFilter=T.LinearFilter;heights.needsUpdate=true
 // The nearest leafy crowns catch the rest.
 const crowns=patches.filter(p=>p[5]<6&&Math.hypot(p[0]-x,p[2]-z)<BALL_REACH).sort((p,q)=>Math.hypot(p[0]-x,p[2]-z)-Math.hypot(q[0]-x,q[2]-z)).slice(0,18)
 const mid=[],rad=[];for(let i=0;i<18;i++){const p=crowns[i];mid.push(p?new V(p[0]-x,p[1]-y,p[2]-z):new V(0,99,0));rad.push(p?new V(p[3]*.36,p[4]*.34,p[3]*.36):new V(1,1,1))}
 // One fleck per lattice step, like the rows of mirror tiles.
 const dirs=[],rnd=k=>{const s=Math.sin(k*127.1)*43758.5;return s-Math.floor(s)}
 for(let row=0;row<17;row++){const e=-1.42+row*.135,m=Math.max(3,Math.round(25*Math.cos(e)))
   for(let i=0;i<m;i++){const k=row*31+i,q=(i+.5*(row%2)+.35*rnd(k))/m*tau,f=e+(rnd(k+.5)-.5)*.07;dirs.push(Math.cos(f)*Math.cos(q),Math.sin(f),Math.cos(f)*Math.sin(q),.6+.8*rnd(k+.25))}}
 const fg=new T.InstancedBufferGeometry(),pl=new T.PlaneGeometry(1,1);fg.index=pl.index;fg.setAttribute('position',pl.attributes.position)
 fg.setAttribute('ray',new T.InstancedBufferAttribute(new Float32Array(dirs),4));fg.instanceCount=dirs.length/4
 const flecks=new T.Mesh(fg,new T.ShaderMaterial({uniforms:{time,lit,heights:{value:heights},mid:{value:mid},rad:{value:rad}},
   transparent:true,depthWrite:false,blending:T.AdditiveBlending,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-6,side:T.DoubleSide,
   vertexShader:`attribute vec4 ray;uniform float time,lit;uniform sampler2D heights;uniform vec3 mid[18],rad[18];varying vec2 q;varying float bright;
     float land(vec2 p){return texture2D(heights,(p/${BALL_REACH.toFixed(1)}*.5+.5)*${(n/(n+1)).toFixed(5)}+${(.5/(n+1)).toFixed(5)}).r;}
     void main(){q=position.xy*2.;float s=sin(time),c=cos(time);vec3 d=vec3(ray.x*c+ray.z*s,ray.y,ray.z*c-ray.x*s);
       float far=${BALL_REACH.toFixed(1)},t=far;bool leaf=false;
       if(d.y<-.03){float u=min(far,5./-d.y);for(int i=0;i<5;i++)u=clamp(land(d.xz*u)/d.y,0.,far);if(u<far)t=u;}
       for(int i=0;i<18;i++){vec3 o=-mid[i]/rad[i],k=d/rad[i];float A=dot(k,k),B=dot(o,k),D=B*B-A*(dot(o,o)-1.);
         if(D>.22*A){float u=(-B-sqrt(D))/A;if(u>.4&&u<t){t=u;leaf=true;}}}
       vec3 p=d*t;float size=(.05+.017*t)*ray.w;bright=t>far-.2?0.:lit*(leaf?.62:.5)*(1.-.55*t/far);
       vec4 m;
       if(leaf){m=modelViewMatrix*vec4(p,1.);m.xy+=position.xy*size*vec2(1.5,1.);}
       else{vec2 f=normalize(d.xz+vec2(1e-4)),w=vec2(-f.y,f.x);float l=min(4.,1./max(.05,-d.y));
         vec2 e=p.xz+f*position.y*size*l+w*position.x*size;m=modelViewMatrix*vec4(e.x,land(e)+.03,e.y,1.);}
       gl_Position=bright>0.?projectionMatrix*m:vec4(0.,0.,-9.,1.);}`,
   fragmentShader:`varying vec2 q;varying float bright;void main(){float k=smoothstep(1.,.45,length(q));gl_FragColor=vec4(vec3(.74,.88,1.)*k*bright,1.);}`}))
 flecks.position.set(...at);flecks.frustumCulled=false;g.add(flecks)
 geo.addEventListener('dispose',()=>heights.dispose())
 return {ball,halo,flecks}
}
// How brightly the lights show: full in the dark, faint against a bright sky.
let forestCheck=-9,forestOn=false
function forestGlow(t){
 if(t>=forestCheck||t<forestCheck-3){forestCheck=t+2;forestOn=forestLit(forestDay(),habitatClock().hour)}
 return forestOn?1-.9*Math.min(1,exhibitDay.value):0
}
// The leaves share one floodlit grove, so the one nearest the guest has it. They are over 300 m apart.
function paintGrove(x,z,reach,night,dx,dz,dance=0,phase=0){
 if(lifeCam&&Math.hypot(lifeCam.position.x-x,lifeCam.position.z-z)>150)return
 groveLight.value.set(x,z,reach,night);grovePaint.value.set(dx,dz);groveDance.value.set(dance,phase)
}
function holidayForest(){
 if(cpu||!forestUp(forestDay()))return
 const lit={value:0},time={value:0},day=exhibitDay;let balls
 actor(()=>{
   const x=-358.7,z=306.6,g=group(scene,x,H(x,z)+5,z)
   balls=MIRROR_BALLS.map(b=>mirrorBall(g,time,lit,day,b));return g
 },()=>(a,t)=>{
   const night=forestGlow(t)
   lit.value=night
   // Once a minute, about the speed of a small mirror-ball motor.
   time.value=(t*tau/60)%tau
   paintGrove(-358.7,303,24,night,0,0)
   for(const b of balls){b.ball.rotation.y=time.value;b.halo.visible=b.flecks.visible=night>.02}
 })
}
AREA_HOOKS.push([-358.7,306.6,holidayForest])
// Light on one trunk: a skin just over the bark, brightest low down on the side the lamps are (ax,az).
function floodTrunk(tree,o,lit,c,ax,az){
   const [u,v,h]=tree,crowns=treeCrowns.get(tree)||[],w=Math.min(.39,h*.018),y=H(u,v);let top=h*.78
   if(crowns.length)top=crowns[0][5]>=4?crowns[0][1]-y:Math.min(top,Math.max(...crowns.map(q=>q[1]-y+q[4]*.17)))
   const skin=new T.CylinderGeometry(.475*w,1.03*w,top,12,1,true)
   const m=new T.Mesh(skin,new T.ShaderMaterial({uniforms:{lit,c:{value:c},toward:{value:new V(ax,0,az).normalize()}},transparent:true,depthWrite:false,blending:T.AdditiveBlending,
     vertexShader:`varying vec3 n;varying vec2 q;void main(){n=normal;q=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
     fragmentShader:`uniform float lit;uniform vec3 c,toward;varying vec3 n;varying vec2 q;
       float h(vec2 p){return fract(sin(dot(p,vec2(12.99,78.23)))*43758.5);}
       float grain(vec2 p){vec2 i=floor(p),f=smoothstep(0.,1.,fract(p));return mix(mix(h(i),h(i+vec2(1.,0.)),f.x),mix(h(i+vec2(0.,1.)),h(i+1.),f.x),f.y);}
       void main(){float bark=.45+.75*grain(q*vec2(34.,11.))*(.6+.6*grain(q*vec2(9.,37.)));
       gl_FragColor=vec4(c*lit*.52*bark*(1.-.75*q.y)*smoothstep(-.55,.9,dot(normalize(n),toward)),1.);}`}))
   m.position.set(u-o[0],y+top/2-o[1],v-o[2]);return m
}
// Holiday Light Discovery on Tiger Trail: an arch of small lights over the path, and floodlit trees: green to the left,
// orange to the right, blue beyond. (dx,dz) is the way the trail runs through the arch.
const LIGHT_ARCH={x:48.69,z:386.5,dx:.6105,dz:-.792,half:1.95,leg:1.05}
function tigerLights(){
 if(cpu||!forestUp(forestDay()))return
 const {x,z,dx,dz,half,leg}=LIGHT_ARCH,lit={value:0},floor=pathTop(x,z),o=[x,floor+1,z]
 // side: metres to the left; on: metres along the trail.
 const at=(side,on,up)=>[x+dz*side+dx*on-o[0],floor+up-o[1],z-dx*side+dz*on-o[2]],low=(side,on)=>H(x+dz*side+dx*on,z-dx*side+dz*on)-floor
 const glow=new T.Group()
 actor(()=>{
   const g=group(scene,...o),pts=[],tint=[],led=(p,c)=>{pts.push(...p);tint.push(...c)}
   // Both feet reach the ground, which slopes across the trail.
   const curve=[[half,low(half,0)-.05],[half,leg]];for(let i=1;i<18;i++)curve.push([half*Math.cos(i/18*pi),leg+half*Math.sin(i/18*pi)]);curve.push([-half,leg],[-half,low(-half,0)-.05])
   for(let i=1;i<curve.length;i++)L(g,'#23262b',at(curve[i-1][0],0,curve[i-1][1]),at(curve[i][0],0,curve[i][1]),.035)
   for(let i=1;i<curve.length;i++){const [a,b]=curve[i-1],[c,d]=curve[i],n=Math.max(1,Math.round(Math.hypot(c-a,d-b)/.1))
     for(let k=0;k<n;k++)for(const f of [-.045,.045])led(at(a+(c-a)*k/n,f,b+(d-b)*k/n),[.70,.66,1])}
   // Upright strings among the plants.
   for(const [side,on,tall,c] of [[2.5,.9,1.5,[.45,.62,1]],[2.35,-1.1,1.25,[.45,.62,1]],[-2.7,1.3,1.6,[1,.24,.10]],[-3.1,3.1,1.4,[1,.24,.10]]]){
     const y=low(side,on);L(g,'#23262b',at(side,on,y-.05),at(side,on,y+tall),.016)
     for(let k=0;k<tall/.07;k++)for(const f of [-.025,.025])led(at(side,on+f,y+.08+k*.07),c)}
   // Two lamps on stakes, aimed up into the trees.
   for(const [side,on] of [[2.7,-3],[-2.8,-2.4]]){const y=low(side,on);L(g,'#23262b',at(side,on,y-.05),at(side,on,y+.42),.018)
     const q=Q(g,'#1d2023',...at(side,on,y+.5),.3,.2,.12);q.rotation.set(-.6,Math.atan2(dz*side,-dx*side),0,'YXZ')
     led(at(side*1.05,on,y+.56),[.25,1,.45])}
   const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pts,3));geo.setAttribute('tint',new T.Float32BufferAttribute(tint,3))
   glow.add(new T.Points(geo,new T.ShaderMaterial({uniforms:{lit},transparent:true,depthWrite:false,blending:T.AdditiveBlending,
     vertexShader:`attribute vec3 tint;varying vec3 c;void main(){c=tint;vec4 m=modelViewMatrix*vec4(position,1.);gl_PointSize=clamp(62./max(.6,-m.z),2.6,26.);gl_Position=projectionMatrix*m;}`,
     fragmentShader:`uniform float lit;varying vec3 c;void main(){float k=max(0.,1.-2.*length(gl_PointCoord-.5));gl_FragColor=vec4((c*k*k*1.1+vec3(.8)*pow(k,5.))*lit,1.);}`})))
   for(const tree of data.trees){const [u,v,h]=tree,ex=u-x,ez=v-z,on=ex*dx+ez*dz,side=ex*dz-ez*dx
     if(h<5||Math.hypot(ex,ez)>19)continue
     glow.add(floodTrunk(tree,o,lit,new T.Color(...on>8?[.10,.20,.95]:side>0?[.08,.85,.22]:[1,.33,.05]),-ex-dx*2,-ez-dz*2))}
   // Coloured pools on the path and soil, following the slope.
   const N=36,R0=9,pool=new T.PlaneGeometry(R0*2,R0*2,N,N),pp=pool.attributes.position,col=new Float32Array(pp.count*3)
   for(let i=0;i<pp.count;i++){const a=pp.getX(i),b=pp.getY(i),X=x+a,Z=z+b,on=a*dx+b*dz,side=a*dz-b*dx,k=Math.max(0,1-Math.hypot(a,b)/R0)**.8*(.7+.3*Math.sin(X*1.3)*Math.sin(Z*1.1+1))
     pp.setXYZ(i,a,pathTop(X,Z)+.04-o[1],b)
     const s=Math.max(0,Math.min(1,.5-side/3.2)),c=on>5?[.05,.09,.36]:[.10+.38*s,.07,.30-.22*s];for(let j=0;j<3;j++)col[i*3+j]=c[j]*k}
   pool.setAttribute('tint',new T.BufferAttribute(col,3))
   glow.add(new T.Mesh(pool,new T.ShaderMaterial({uniforms:{lit},transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-6,
     vertexShader:`attribute vec3 tint;varying vec3 c;void main(){c=tint;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
     fragmentShader:`uniform float lit;varying vec3 c;void main(){gl_FragColor=vec4(c*lit,1.);}`})))
   g.add(glow);return g
 },()=>(a,t)=>{const night=forestGlow(t);lit.value=night;glow.visible=night>.02;paintGrove(x,z,26,night,dx,dz)})
}
AREA_HOOKS.push([48.69,386.5,tigerLights])
// Holiday Light Symphony in the Africa Rocks garden. The pale, bare-branched trees in the zoo's photo stand there all
// year; in the season their light, and that on the trees around them, drifts between magenta, violet and teal.
const ROCKS_GARDEN={x:77,z:-132,reach:22},PALE_TREES=[[73.5,-136.6,6.8,1],[79.4,-136.2,5.6,2],[81,-125.7,7.4,3]]
// Each limb: from, to, and its radius at the foot and the tip.
function paleTree([x,z,h,k]){
 const rnd=i=>{const v=Math.sin(i*91.7+k*17.3)*43758.5;return v-Math.floor(v)},y=H(x,z),limbs=[],top=[x+.25*(rnd(1)-.5)*h*.3,y+h,z+.25*(rnd(2)-.5)*h*.3]
 const mid=t=>[x+(top[0]-x)*t,y-.1+(h+.1)*t,z+(top[2]-z)*t],R=t=>h*.026*(1-.78*t)*(1+.45*Math.exp(-t*7))
 for(let i=0;i<7;i++)limbs.push([mid(i/7),mid((i+1)/7),R(i/7),R((i+1)/7)])
 for(let i=0;i<17;i++){const t=.3+.66*i/16,a=i*2.4+k,l=h*(.36-.24*t)*(.8+.4*rnd(i+5)),b=mid(t),c=[b[0]+Math.cos(a)*l*.6,b[1]+l*.22,b[2]+Math.sin(a)*l*.6],e=[b[0]+Math.cos(a+.2)*l,b[1]+l*(.5+.3*rnd(i+30)),b[2]+Math.sin(a+.2)*l],r=R(t)*.5
   limbs.push([b,c,r,r*.66],[c,e,r*.66,r*.3])
   for(let j=0;j<3;j++){const q=a+(j-1)*.9,m=l*(.3+.15*rnd(i*3+j)),f=j===1?e:c;limbs.push([f,[f[0]+Math.cos(q)*m,f[1]+m*(.4+.4*rnd(i+j*7)),f[2]+Math.sin(q)*m],r*.34,r*.14])}}
 return limbs
}
const limbShape=(a,b,p,q,grow=1)=>{const l=Math.hypot(b[0]-a[0],b[1]-a[1],b[2]-a[2]),g=new T.CylinderGeometry(q*grow,p*grow,l*(grow>1?1:1.02),p>.05?9:5,1,true)
 g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new V(0,1,0),new V(b[0]-a[0],b[1]-a[1],b[2]-a[2]).divideScalar(l)));g.translate((a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2);return g}
AREA_HOOKS.push([ROCKS_GARDEN.x,ROCKS_GARDEN.z,()=>{for(const p of PALE_TREES)for(const [a,b,r,q] of paleTree(p))add(scene,limbShape(a,b,r,q),r>.05?'#b3a48b':'#9c8d76',0,0,0,1,1,1)}])
function rocksLights(){
 if(cpu||!forestUp(forestDay()))return
 const {x,z,reach}=ROCKS_GARDEN,lit={value:0},phase={value:0},o=[x,H(x,z)+1,z],glow=new T.Group(),trunks=[]
 actor(()=>{
   const g=group(scene,...o),pos=[],nor=[],up=[]
   for(const p of PALE_TREES){const y=H(p[0],p[1]);for(const [a,b,r,q] of paleTree(p)){const s=limbShape(a,b,r,q,1.05).toNonIndexed(),v=s.attributes.position,n=s.attributes.normal
     for(let i=0;i<v.count;i++){pos.push(v.getX(i)-o[0],v.getY(i)-o[1],v.getZ(i)-o[2]);nor.push(n.getX(i),n.getY(i),n.getZ(i));up.push((v.getY(i)-y)/p[2],p[3])}}}
   const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setAttribute('normal',new T.Float32BufferAttribute(nor,3));geo.setAttribute('up',new T.Float32BufferAttribute(up,2))
   const n=nearest(x,z)
   glow.add(new T.Mesh(geo,new T.ShaderMaterial({uniforms:{lit,phase,toward:{value:new V(n.X-x,-2,n.Z-z).normalize()}},transparent:true,depthWrite:false,blending:T.AdditiveBlending,
     vertexShader:`attribute vec2 up;varying vec2 h;varying vec3 n;void main(){h=up;n=normal;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
     fragmentShader:`uniform float lit,phase;uniform vec3 toward;varying vec2 h;varying vec3 n;
       void main(){float s=.5+.5*sin(phase+h.y*2.1);vec3 low=mix(vec3(1.,.16,.20),vec3(.14,.10,1.),s),high=mix(vec3(.62,.03,.78),vec3(.95,.05,.22),s);
         gl_FragColor=vec4(mix(low,high,smoothstep(.1,.75,h.x))*lit*.72*smoothstep(-.6,.9,dot(normalize(n),toward)),1.);}`})))
   for(const tree of data.trees){const ex=tree[0]-x,ez=tree[1]-z;if(tree[2]<5||Math.hypot(ex,ez)>reach*.7||goneTree(tree))continue
     const c=new T.Color();trunks.push([c,ex*.55+ez*.41]);const q=nearest(tree[0],tree[1]);glow.add(floodTrunk(tree,o,lit,c,q.X-tree[0],q.Z-tree[1]))}
   g.add(glow);return g
 },()=>(a,t)=>{
   const night=forestGlow(t);lit.value=night;glow.visible=night>.02
   // One slow change of colour every 24 s.
   phase.value=(t*tau/24)%tau;paintGrove(x,z,reach,night,0,0,1,phase.value)
   if(glow.visible)for(const [c,k] of trunks){const s=.5+.5*Math.sin(k+phase.value);c.setRGB(.08+.72*s,.55-.45*s,.62)}
 })
}
AREA_HOOKS.push([ROCKS_GARDEN.x,ROCKS_GARDEN.z,rocksLights])
