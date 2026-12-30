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
function holidayForest(){
 if(cpu||!forestUp(forestDay()))return
 const lit={value:0},time={value:0},day=exhibitDay;let balls,check=0,on=false
 actor(()=>{
   const x=-358.7,z=306.6,g=group(scene,x,H(x,z)+5,z)
   balls=MIRROR_BALLS.map(b=>mirrorBall(g,time,lit,day,b));return g
 },()=>(a,t)=>{
   if(t>=check){check=t+2;on=forestLit(forestDay(),habitatClock().hour)}
   const night=on?1-.9*Math.min(1,exhibitDay.value):0
   lit.value=night
   // Once a minute, about the speed of a small mirror-ball motor.
   time.value=(t*tau/60)%tau
   groveLight.value.set(-358.7,303,24,night)
   for(const b of balls){b.ball.rotation.y=time.value;b.halo.visible=b.flecks.visible=night>.02}
 })
}
AREA_HOOKS.push([-358.7,306.6,holidayForest])
