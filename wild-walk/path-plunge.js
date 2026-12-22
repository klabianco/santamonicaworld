// Polar Bear Plunge has a lower viewing room and an open gallery around
// the bend. Both were previously represented by a single opaque high sill.
// Measured approaches, footage and limits in docs/zoo/public-paths.md.
const ZooPlunge=(()=>{
 const teal='#176571',steel='#215873',trim='#e0e2d7'
 const basin=67.31,gallery=68.16
 function frame([x,z],[u,v]){
   const l=Math.hypot(u-x,v-z),a=(u-x)/l,b=(v-z)/l
   return {l,angle:Math.atan2(a,b),
     xy:(s,d)=>[x+s*a-d*b,z+s*b+d*a],
     local:(X,Z)=>[(X-x)*a+(Z-z)*b,(Z-z)*a-(X-x)*b],
     at:(s,d,y)=>[x+s*a-d*b,y,z+s*b+d*a]}
 }
 let room,upper,north,viewing
 function connect(courts,polygon,d){
   const p=d.water[5][0],roof=d.blocks[113][0]
   room=frame(p[10],p[9])
   upper=frame(p[15],p[14])
   north=frame(roof[8],p[15])
   // The underwater path follows OSM 1481677960. The open upper
   // terrace is inferred from the shelter, pool edges and photographs.
   viewing=[polygon([[1.21,.02],[16.84,.02],[16.84,3.72],[5.92,3.72],[5.92,9],
     [1.18,9],[1.21,6.93]].map(([s,v])=>room.xy(s,v)),'concrete'),
     polygon([[-358.83,340.1],[-358.52,335.96],[-355.04,329.55],[-355.41,326.31],
       [-359.33,320.81],[-359.59,318.96],[-358.29,318.76],[-355.1,316.69],
       p[15],p[14],p[13],p[12],p[11],p[10],room.xy(2,.04),
       [-352.92,338.53],[-355.65,339.32]],'concrete')]
   courts.push(...viewing)
 }
 function location(x,z,id){
   if(id===189||viewing?.some(q=>ZooPaths.contains(q,x,z)))return data.stops[6][0]
 }
 // True segment distance also covers diagonal and concave corners. Four
 // samples on the coordinate axes miss those corners along both windows.
 function edgeGap(x,z,pool){
   let d2=Infinity
   for(let i=1;i<pool.length;i++){
     const [a,b]=pool[i-1],dx=pool[i][0]-a,dz=pool[i][1]-b
     const t=Math.max(0,Math.min(1,((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz||1)))
     d2=Math.min(d2,(x-a-t*dx)**2+(z-b-t*dz)**2)
   }
   return Math.sqrt(d2)
 }
 const swimClear=(x,z,pool)=>inside(x,z,pool)&&edgeGap(x,z,pool)>=1.93
 function swimDepth(p,a,pool,deep,float){
   // Begin surfacing before reaching the sloping shelf along the wall.
   // Include the next half second of travel so the pitch can ease out.
   const d=Math.min(edgeGap(p.x,p.z,pool),
     edgeGap(p.x+.6*Math.sin(a),p.z+.6*Math.cos(a),pool))
   return float+(deep-float)*Math.min(1,Math.max(0,(d-1.98)/.98))
 }
 // Look through the dogleg rather than heading straight into the
 // concave rock at the end of the lower window.
 function swimAim(p,goal){
   const a=p.z,b=goal[1]
   const bends=[[-343,338.8],[-342.09,342.5],[-340.6,344.55]]
   if(b<a)bends.reverse()
   return bends.find(([,z])=>b>a?z>a+.65&&z<b-.48:z<a-.65&&z>b+.48)||goal
 }
 // Keep the two entrance elevations. Only interpolate the ramp below
 // the roof. Farther north use the terrace band, not the roof or the
 // pool surface. The floor of the pool is an estimate for swimming.
 function grade(d,heights){
   const [pool,y]=d.water[5]
   const bound=t=>Math.max(0,Math.min(1,t))
   for(let x=-362;x<=-332;x++)for(let z=315;z<360;z++){
     const k=(z+300)*1001+x+480
     const [s,v]=room.local(x,z),[u,w]=upper.local(x,z),[n,m]=north.local(x,z)
     let h=heights[k]*.01
     const mix=(value,t)=>{h+=(value-h)*bound(t)}
     if(s>-2&&s<20&&v>=-1.2&&v<12){
       const rise=bound(((v-2.42)*.066+(5.4-Math.min(s,5.4))*.037)/.56)
       const ramp=basin+rise*.56
       mix(ramp,Math.min((s+2)/1.8,(20-s)/1.5,(12-v)/1.7))
     }
     if(x<=-346&&z>=321&&z<=342&&s<4.2){
       const target=gallery+.012*(x+351)-.019*(z-333)
       mix(target,Math.min((4.2-s)/2.1,(x+359)/3,(342-z)/2.7,(z-321)/4))
     }
     if(n>-1&&n<north.l+.9&&m>=-.86&&m<=5.8){
       mix(gallery+.036*(north.l-n),Math.min((n+1)/1.65,(5.8-m)/2.1))
     }
     if(x<=-350&&z>=342&&z<=347){
       const apron=x<=-354?67.87+.006*(x+354):67.87-.07*(x+354)
       mix(apron,Math.min((347-z)/1.7,(z-342)/1.1,(-349.8-x)/.92))
     }
     if(x>=-344&&x<=-339&&z>=355&&z<=358)mix(67.28,Math.min(1,(359-z)/2))
     if(inside(x,z,pool)){
       // Leave one grid sample behind the windows to carry the paving.
       // Stop the deep cut short of the dry banks and the keeper ledge.
       const edge=edgeGap(x,z,pool)
       const atGlass=v>=-.86&&s>-.6&&s<room.l+.65||w>=-.82&&u>-.48&&u<upper.l+.46
       if(edge>(atGlass?.90:.14))h=y-3.57
       else if(v<-.9&&w<-.85)h=Math.min(h,y-.26)
     }
     heights[k]=Math.round(h*100)
   }
 }
 // A translucent surface and an underwater viewing face share one level.
 // Keep the rock and animal meshes visible through both.
 function water(shape,y){
   const mesh=new T.ExtrudeGeometry(shape,{depth:3.64,bevelEnabled:false})
   mesh.rotateX(-pi/2);mesh.translate(0,y-3.64,0)
   // Show the surface from both above and below. Shade just the front
   // interface of each vertical face. Blending the rear a second time
   // draws dark triangles where it crosses the bank below water.
   const mat=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,
     uniforms:{time:shadeClock,day:exhibitDay,level:{value:y}},
     vertexShader:`varying vec3 locationP;
       void main(){
         locationP=position;
         gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
       }`,
     fragmentShader:`varying vec3 locationP;
       uniform float time,level,day;
       void main(){
         vec3 p=locationP;
         float dist=max(0.,level-p.y);
         if(!gl_FrontFacing && dist>.002)discard;
         float depth=smoothstep(0.,3.6,dist);
         float ripple=.5+.3*sin(p.x*5.+p.z*6.+time)+.2*sin(p.z*20.+p.y*5.-time);
         vec3 c=mix(vec3(.028,.63,.52),vec3(.014,.21,.30),depth);
         float alpha=.40+.32*depth;
         if(dist<.002){
           vec3 dir=normalize(cameraPosition-p);
           float specular=pow(1.-abs(dir.y),5.);
           c=mix(vec3(.11,.36,.35),vec3(.77,.90,.89),specular*ripple);
           alpha=.47+.3*specular;
         }else c*=.89+.19*ripple;
         gl_FragColor=vec4(c*(.25+.75*day),alpha);
       }`})
   const pool=new T.Mesh(mesh,mat)
   pool.renderOrder=1
   scene.add(pool)
 }
 function build(){
   const fresh=!northDetails.has('polar')
   northDetails.add('polar')
   const p=data.water[5][0]
   function beam(f,c,s,d,h,w,height,l){
     Q(scene,c,...f.at(s,d,h),w,height,l).rotation.y=f.angle
   }
   function wall(f,a,b,d,y,h,r=.1){
     if(fresh)EarthMotion.wall(trailSolids,...f.xy(a,d),...f.xy(b,d),y,h,r)
   }
   function pane(f,id,lo,hi,floor,y,count){
     northWindow(id,...f.xy(lo,0),...f.xy(hi,0),floor,y,count,true)
     beam(f,teal,(lo+hi)/2,0,y,.19,.245,hi-lo)
     if(id!=='polarRoom')beam(f,'#228a9b',(lo+hi)/2,0,y+.53,.149,1.15,hi-lo)
     beam(f,'#9b9c8e',(lo+hi)/2,0,data.water[5][1],.043,.025,hi-lo)
   }
   function railing(f,lo,hi,d,h,height){
     const n=Math.ceil((hi-lo)/1.43)
     for(let i=0;i<=n;i++){
       const s=lo+(hi-lo)*i/n
       L(scene,steel,f.at(s,d-.18,h),f.at(s,d,h+height),.033)
     }
     for(const k of [height,height-.18])L(scene,steel,f.at(lo,d,h+k),f.at(hi,d,h+k),.039)
     wall(f,lo,hi,d,h-.36,h+height,.045)
   }
   // Plane fitted to the roof, in metres above NAVD88. The eave on
   // the path side is lower than the one above the glazing.
   function roof(f,start,end,width,h,drop,color){
     const a=f.at(start,-.68,h+.68*drop),b=f.at(end,-.68,h+.68*drop)
     const c=f.at(end,width,h-width*drop),d=f.at(start,width,h-width*drop)
     const g=new T.BufferGeometry()
     g.setAttribute('position',new T.Float32BufferAttribute([a,b,c,a,c,d,d,c,b,d,b,a].flat(),3))
     g.computeVertexNormals()
     add(scene,g,color,0,0,0,1,1,1)
     for(const [u,v] of [[a,b],[c,d],[a,d],[b,c]])L(scene,teal,u,v,.22,box)
     for(let j=start;j<=end;j+=.61)L(scene,trim,f.at(j,-.59,h+.59*drop-.12),f.at(j,width,h-width*drop-.12),.083,box)
   }
   // Covered room. The main window spans one bay without mullions.
   roof(room,-1.08,15.88,9.83,73.64,.253,'#756c61')
   pane(room,'polarRoom',5.88,14.6,basin+.43,70.96,1)
   railing(room,5.82,14.53,.48,basin,.94)
   const rock='#8d7763'
   beam(room,rock,10.2,.04,72.3,.57,2.74,9.12)
   for(const [lo,hi] of [[-.08,5.87],[14.61,16.8]]){
     beam(room,rock,(lo+hi)/2,0,70.21,.59,6.7,hi-lo)
     wall(room,lo,hi,0,66.77,73.77,.275)
     const edge=lo>10?lo:hi
     for(let i=0;i<6;i++){
       const a=edge+(lo>10?.62:-.62)
       northStone(...room.at(a,.015,67.55+i*.89),1.34,1.7,1.31,room.angle,i,i%2?'#826c5e':'#9a816b')
     }
   }
   // Raised seating side of the room with a guard. Leave the mapped
   // route and its westbound ramp free, including either shoulder.
   const wood='#755944'
   beam(room,wood,10.74,6.24,67.4,5.22,1.21,9.58)
   wall(room,5.94,15.56,3.66,67.1,69.16)
   railing(room,5.98,15.48,3.79,68.02,1.02)
   for(const s of [5.95,15.54]){
     const start=s<10?5.58:3.67
     beam(room,'#8b7866',s,(start+9)/2,69.14,9-start,4.63,.27)
     // The sloped gable follows the rise of the roof toward the window.
     for(let j=0;j<10;j++){
       const v=9-(9-start)*(j+.5)/10,top=73.61-v*.253
       beam(room,'#8b7866',s,v,(top+71.42)/2,(9-start)/10,top-71.42,.265)
     }
     if(fresh)EarthMotion.wall(trailSolids,...room.xy(s,3.66),...room.xy(s,8.98),67.1,71.43,.12)
   }
   for(const s of [7.48,11.96])beam(room,trim,s,7.72,69.67,.28,3.6,.27)
   for(let j=0;j<4;j++)L(scene,teal,room.at(6.02,3.67,68.13+.29*j),room.at(6.02,5.61,68.13+.29*j),.023)
   beam(room,'#71695b',10.94,9,69.1,.38,4.77,10.23)
   wall(room,5.825,16.05,9,66.7,71.55)
   // Keep the turn into the open plaza visible at both ends of the ramp.
   beam(room,'#c4bda7',1.21,3.54,69.84,6.93,4.92,.25)
   if(fresh)EarthMotion.wall(trailSolids,...room.xy(1.21,0),...room.xy(1.21,7),66.5,72.8)
   for(let i=0;i<28;i++)L(scene,'#a19b89',room.at(1.37,i*.244,68.4),room.at(1.37,i*.244,71.64),.05,box)
   // Upper viewing shelter around the corner. The waterline here sits
   // lower in the glazing. Its far leg continues past the dry habitat.
   roof(upper,-.19,8.53,5.83,73.64,.37,'#a8a08e')
   roof(north,.15,north.l+.12,4.96,74.1,.32,'#a8a08e')
   pane(upper,'polarGallery',0,upper.l,gallery+.68,72.72,3)
   pane(north,'polarShore',.15,north.l,gallery+.81,72.72,5)
   for(let i=11;i<=14;i++){
     const side=frame(p[i-1],p[i])
     pane(side,'polarBend'+i,0,side.l,gallery+.66,72.7,1)
   }
   for(const [f,start,end,d] of [[upper,.24,upper.l-.24,3.16],[north,.18,north.l-.16,3.38]]){
     const n=f===upper?2:4
     for(let i=0;i<=n;i++){
       const s=start+(end-start)*i/n,[x,z]=f.xy(s,d),h=H(x,z)
       const y=f===upper?73.64-d*.37:74.1-d*.32
       beam(f,trim,s,d,(h+y)/2,.144,y-h,.144)
       for(const k of [-1,1])L(scene,trim,f.at(s,d,y-.74),f.at(s,d+k*1.07,y-.12-k*.32),.076,box)
       if(fresh)EarthMotion.addPackSolid(trailSolids,x,z,.093,h-.31,y)
     }
   }
   for(const s of [1.91,5.31]){
     const [x,z]=upper.xy(s,3.16),y=H(x,z),a=upper.angle+pi/2,g=group(scene,x,y,z,a)
     for(let i=-2;i<=2;i++)Q(g,i%2?'#805939':'#9a704a',0,.465,i*.105,2.05,.065,.094)
     for(const t of [-.76,.76]){
       Q(g,'#43514a',t,.395,0,.085,.08,.55)
       Q(g,'#43514a',t,.09,0,.084,.58,.16)
     }
     if(fresh)EarthMotion.addPackOBB(trailSolids,x,z,-a,-1.03,1.03,-.26,.26,y-.18,y+.5)
     globalThis.ZooHands?.bench?.(x,z,a)
   }
   // Return the glazing around the end pier, then leave a clear opening
   // after the last post for the turn back to the main public trail.
   const back=frame(north.xy(.15,0),north.xy(.15,3.42))
   pane(back,'polarEnd',0,back.l,gallery+.81,72.72,1)
   railing(north,2.35,north.l-1.31,4.92,68.53,.94)
   for(let j=0;j<20;j++){
     const [x,z]=north.xy(2.43+j*.441,5.26+.17*S(j))
     northLeaves(x,H(x,z),z,.79+.12*S(j),j)
   }
 }
 AREA_HOOKS.push([-344,345,build])
 return {connect,grade,water,build,location,swimClear,swimAim,swimDepth,get upper(){return upper},get room(){return room}}
})()
