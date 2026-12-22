// The west terminal has two mapped one-way walks. Keep arriving
// passengers off the boarding switchback. East has one shared approach.
const ZooSkyfari=(()=>{
 const westLevel=83.8
 // Both boarding directions, the moving cars and tree clearance use
 // the same sag. Distances are horizontal metres from Skyfari East.
 function line(route){
  let total=0
  const spans=[]
  for(let j=1;j<route.length;j++){
   const [x,z,y]=route[j-1],[u,v,w]=route[j],dx=u-x,dz=v-z,l=Math.hypot(dx,dz)
   const height=t=>y+(w-y)*t-.084*t*(1-t)*l
   const point=(t,side)=>[x+t*dx+side*dz/l*1.9,height(t),z+t*dz-side*dx/l*1.9]
   spans.push({x,z,dx,dz,l,start:total,height,point,low:.5-(w-y)/(.168*l)})
   total+=l
  }
  return {spans,total}
 }
 // Older tree returns include crowns through the cable near the towers.
 // Keep their bases. Prune only where a moving cabin sweeps the crown.
 function foliage(patches,route){
  const {spans}=line(route)
  for(let i=patches.length;i--;){
   const q=patches[i],[x,y,z,w,h]=q,r=.54*w+1.23
   let top=y+h/2
   const bottom=y-h/2
   for(const s of spans){
    const a=x-s.x,b=z-s.z
    const gap=Math.abs(Math.abs(a*s.dz-b*s.dx)/s.l-1.9)
    if(gap>=r)continue
    const t=(a*s.dx+b*s.dz)/(s.l*s.l),reach=Math.sqrt(r*r-gap*gap)/s.l
    const lo=Math.max(0,t-reach),hi=Math.min(1,t+reach)
    if(lo>hi||bottom>Math.max(s.height(lo),s.height(hi))+.56)continue
    top=Math.min(top,s.height(Math.min(hi,Math.max(lo,s.low)))-3.36)
   }
   if(top>=y+h/2)continue
   if(top-bottom<.2)patches.splice(i,1)
   else {q[1]=(top+bottom)/2;q[4]=top-bottom}
  }
 }
 function connect(d){
  const west=d.paths[62][3],stop=d.stops[17]
  d.paths[61][2]=d.paths[62][2]=true
  d.paths[61][1]=2.28
  d.paths[62][1]=1.96
  const east=d.paths[35][3],eastStop=d.stops[16]
  eastStop[1]=east[3]
  eastStop[2]=east.at(-1)
  eastStop[3]=.10
  stop[1]=west.at(-2)
  stop[2]=west.at(-1).map((v,i)=>v+4*(v-stop[1][i]))
  stop[3]=.05
  // Align the cabin floor with the platform. Cable heights at the
  // bullwheels are estimates, not surveyed suspension points.
  d.tram[0][2]=92.14
  d.tram.at(-1)[2]=westLevel+2.8
 }
 function profile(id,p){
  // Both ramps are distinct bands above the class-2 ground points.
  return {id,panels:[],y:id===61?[westLevel,83.47,83.16,82.83,82.59,82.35,H(...p.at(-1))]:
    [H(...p[0]),81.48,82.48,82.72,westLevel,westLevel]}
 }
 function exit(d,id){return id===17?d.paths[61][3][0]:d.paths[35][3].at(-1)}
 function board(d,x,z,y){
  if(!Number.isFinite(y))return null
  const id=x>0?16:17,pts=d.paths[id===16?35:62][3]
  const [cx,cz]=pts.at(-1)
  if(Math.abs(x-cx)>15||Math.abs(z-cz)>15)return null
  // The queue doubles back less than 2.2 m from the incoming lane.
  // Always use the closest leg, even if two are within reach.
  let best=1.45,leg=-1,along=0
  for(let i=pts.length-2;i>=0;i--){
   const [X,Z]=pts[i],[u,v]=pts[i+1],a=u-X,b=v-Z
   const t=Math.max(0,Math.min(1,((x-X)*a+(z-Z)*b)/(a*a+b*b)))
   const gap=Math.hypot(X+t*a-x,Z+t*b-z)
   if(gap<best){best=gap;leg=i;along=t}
  }
  if(leg<3||leg===3&&id===17&&along<.5)return null
  const landing=nearest(x,z)
  if(landing.s.id!==(id===16?35:62)||Math.abs(landing.Y-y)>=.45)return null
  // The bench beside the East queue is within reach of its centreline.
  // Boarding through a waist-high divider would also steal its sit key.
  return EarthSight.clear({x,z,y:y+.74},{x:landing.X,z:landing.Z,y:landing.Y+.74},trailSolids)?id:null
 }
 function location(d,id,x,z){
  if(id===61||id===62)return d.stops[17][0]
  if(id===35&&x>188)return d.stops[16][0]
 }

 // In the 2017 Lift Blog photographs the arm curves into the centre
 // mast, with sheaves directly under each moving rope. A diagonal all
 // the way down to the pole would cut through the cabin roof.
 function tower(span,next){
  const {dx,dz,l,point}=span
  const [x,y,z]=point(1,0),foot=H(x,z)-y
  const p=group(scene,x,y,z,Math.atan2(dx,dz)),steel='#94a18b',dark='#4c5750'
  L(p,steel,[0,foot-.55,0],[0,-.44,0],.42)
  Q(p,steel,0,-.39,0,1.02,.57,.85)
  const pitch=Math.atan2(next.height(.01)-span.height(.99),.01*(l+next.l))
  for(const s of [-1,1]){
   const arm=[[.32,-1.36],[.49,-.98],[.76,-.66],[1.04,-.5],[1.41,-.43],[1.7,-.43]]
   for(let i=1;i<arm.length;i++){
    const [a,b]=arm[i-1],[u,v]=arm[i]
    L(p,steel,[s*a,b,0],[s*u,v,0],.17)
   }
   const g=group(p,1.9*s,0,0)
   g.rotation.x=-pitch
   Q(g,steel,-.14*s,-.4,0,.2,.173,2.54)
   for(const t of [-1,-.61,-.22,.22,.61,1]){
    B(g,dark,0,-.176,t,.148,.082,.148,rod).rotation.z=pi/2
    B(g,steel,0,-.176,t,.069,.105,.069,rod).rotation.z=pi/2
   }
   L(p,steel,[s*.76,-.42,0],[s*.76,.9,0],.029)
   L(p,dark,[s*.19,foot+.84,-.44],[s*.19,-.21,-.44],.02)
  }
  L(p,steel,[-.76,.9,0],[.76,.9,0],.029)
  for(let h=-.5;h>foot+.8;h-=.38)L(p,steel,[-.2,h,-.45],[.2,h,-.45],.019)
  B(p,steel,0,-2.86,0,1,1,1,new T.TorusGeometry(.9,.032,4,18)).rotation.x=pi/2
  for(const a of [0,pi*.5,pi,pi*1.5])L(p,steel,[0,-2.86,0],[S(a)*.9,-2.86,C(a)*.9],.024)
  L(p,'#e6e6cc',[.46,-3,0],[.66,-3.13,-.38],.25,cone)
 }

 const trim='#554941',ivory='#ece5d6'
 function cabin(g){
  Q(g,'#449ed1',0,-1,0,1.5,.09,1.95)
  Q(g,'#171f27',0,-1.055,0,1.53,.042,1.98)
  Q(g,'#3399ca',0,-2.48,0,1.38,.72,1.82)
  Q(g,'#1c3440',0,-2.10,0,1.42,.09,1.86)
  for(const s of [-1,1]){
   Q(g,'#202e33',0,-2.03,.63*s,1.25,.14,.42)
   Q(g,'#30464c',0,-1.88,.81*s,1.27,.36,.095)
   L(g,'#202e33',[s*.64,-1.86,-.85],[s*.64,-1.86,.85],.023)
  }
  L(g,'#52625d',[0,0,0],[0,-1,0],.065)
  for(const s of [-.63,.63])for(const f of [-.86,.86])L(g,'#52625d',[s,-2.05,f],[s,-1,f],.038)
 }

 // A hipped roof in the station frame. The high returns in the middle
 // of the west terminal belong to the vent above the main ridge.
 function roof(g,left,right,front,back,eave,top){
  const a=[left,eave,front],b=[right,eave,front],c=[right,eave,back],d=[left,eave,back]
  const mid=(left+right)/2,run=Math.min((right-left)/2,(back-front)/2)
  const e=[mid,top,front+run],f=[mid,top,back-run]
  const surface=new T.BufferGeometry()
  surface.setAttribute('position',new T.Float32BufferAttribute([a,b,e,b,c,f,b,f,e,c,d,f,d,a,e,d,e,f].flat(),3))
  surface.computeVertexNormals()
  add(g,surface,'#64574f',0,0,0,1,1,1)
  for(const [u,v] of [[a,b],[b,c],[c,d],[d,a],[a,e],[b,e],[d,f],[c,f],[e,f]]){
   if(u[2]!==v[2]||u[0]!==v[0])L(g,trim,u,v,.115,box)
  }
 }
 // Frame coordinates use s across the cable and f into the station.
 // Anchor the platforms to the mapped ramp endpoints. Roof slopes and
 // extents follow the 2024 returns. Framing and equipment are estimates
 // from Lift Blog's 2017 terminal photographs and the 2016 ride video.
 function station(west){
  const frame=west?'#9faea6':'#5c9789',bar=west?'#47839b':'#527263'
  const route=data.tram,[x,z,h]=west?route.at(-1):route[0]
  const [nx,nz]=west?route.at(-2):route[1],yaw=Math.atan2(x-nx,z-nz)
  const g=group(scene,x,0,z,yaw),y=h-2.8
  const left=west?-5.9:-8.1,right=west?17.9:5.5,eave=west?87.84:93.14
  const at=(s,f)=>[x+C(yaw)*s+S(yaw)*f,z-S(yaw)*s+C(yaw)*f]
  function column(s,f,top=eave,foot=y){
   const [u,v]=at(s,f)
   EarthMotion.addPackSolid(trailSolids,u,v,.102,foot-.4,top)
   Q(g,ivory,s,foot+.32,f,.29,.72,.29)
   L(g,frame,[s,foot,f],[s,top,f],.094)
   for(const side of [-1,1]){
    const knee=[s+side*.2,top-.72,f]
    L(g,frame,[s,top-1.65,f],knee,.035)
    L(g,frame,knee,[s+side*1.18,top,f],.035)
   }
  }
  function divider(s,f,u,v,close=false){
   const segments=Math.ceil(Math.hypot(u-s,v-f)/1.7)
   const point=(t,rise)=>[s+(u-s)*t,y+rise,f+(v-f)*t]
   for(const h of [.13,.93,1.06])L(g,bar,point(0,h),point(1,h),.034)
   for(let k=0;k<=segments;k++)L(g,bar,point(k/segments,-.1),point(k/segments,1.06),.043)
   if(close)for(let k=1;k<segments*10;k++){
    const t=k/(segments*10)
    L(g,bar,point(t,.12),point(t,.96),.034,box)
   }
   EarthMotion.wall(trailSolids,...at(s,f),...at(u,v),y-.25,y+1.12,.05)
  }
  roof(g,left,right,-.6,23.5,eave,west?92.82:95.96)
  Q(g,'#ad9d8b',(left+right)/2,y-.25,11.5,right-left-.6,.5,23.1)
  Q(g,'#ad9d8b',(left+right)/2,y-3.5,11.63,right-left-.9,6.6,22.8)
  for(const f of [1.55,7.7,14.5,21.7]){
   L(g,trim,[left+.12,eave-.1,f],[right-.12,eave-.1,f],.22,box)
   for(const s of [left+1.45,right-1.45])column(s,f)
  }
  Q(g,ivory,(left+right)/2,(eave+y)/2,22.9,right-left-.4,eave-y,.16)
  Q(g,'#725342',(left+right)/2,y+.98,22.79,right-left-.5,1.96,.15)
  Q(g,ivory,left+.51,(eave+y)/2,12,.19,eave-y,22)
  Q(g,'#745d4c',left+.62,y+.99,12,.055,1.97,22)
  // A light strip and rafters continue along each bay under the roof.
  for(let s=left+1.45;s<=right;s+=2.6)Q(g,trim,s,eave-.16,11.62,.112,.19,21.38)
  for(const f of [4,10.5,18.5])for(const s of [-3.75,3.75]){
   Q(g,'#3c443e',s,eave-.29,f,.35,.1,1.63)
   Q(g,'#f5f0d7',s,eave-.35,f,.26,.041,1.56)
  }
  // Painted platform stripe, low aprons and bullwheel.
  for(const k of [-1,1]){
   Q(g,'#594f46',k*1.9,y+.008,5,2.24,.026,10)
   Q(g,'#e4be47',k*3.05,y+.035,5,.095,.035,10)
   L(g,'#424c48',[k*1.9,h,0],[k*1.9,h,9.5],.05)
   for(const f of [.9,7.7,12.3]){
    L(g,frame,[k*.42,y,f],[k*.42,h+.64,f],.13,box)
    L(g,frame,[k*.42,h-1.14,f],[k*1.68,h+.43,f],.09,box)
    Q(g,frame,0,h+.5,f,4.34,.15,.2)
   }
  }
  B(g,'#985c35',0,h,9.5,1.91,.13,1.91,new T.CylinderGeometry(1,1,1,24))
  for(let i=0;i<8;i++)L(g,trim,[0,h-.14,9.5],[S(i*pi/4)*1.87,h-.14,9.5+C(i*pi/4)*1.87],.127,box)
  L(g,frame,[0,h-.17,9.5],[0,eave,9.5],.14)
  Q(g,frame,0,h+.53,6.5,.3,.29,13)
  for(const s of [-1,1]){
   Q(g,frame,2.03*s,h+.32,5.1,.24,.18,10.2)
   for(const f of [1.6,4.6,7.7,9.3])B(g,trim,2.03*s,h+.13,f,.21,.16,.21,rod).rotation.z=pi/2
   divider(3.44*s,1.5,3.44*s,6.2,true)
   divider(3.44*s,9.27,3.44*s,15.72,true)
  }
  // Storage rail stays wholly within the west shed, clear of the old
  // paths on the outside and both passenger lanes on the inside.
  if(west){
   Q(g,'#b49975',6,93.15,11.4,3.44,2.22,3.6)
   Q(g,trim,6,93.8,11.4,3.58,.71,3.73)
   roof(g,3.8,8.2,9.2,13.6,94.17,95.25)
   Q(g,frame,10,h+.09,11.8,.16,.18,14)
   for(const f of [5.6,12,18.32])L(g,frame,[10,h,f],[10,eave,f],.103,box)
   for(let i=0;i<5;i++)cabin(group(g,10,h,6.53+2.53*i))
   Q(g,'#baa885',13.1,y+1.11,.38,8.65,2.22,.23)
   Q(g,bar,7.3,y+.56,.38,2.96,1.13,.14)
   divider(7.91,.45,7.91,18.2,true)
   divider(16.16,2.25,16.16,21.6,true)
  }else{
   // The lighter, low canopy on the east queue is a separate roof.
   Q(g,'#a2ab96',10.72,92.64,5.16,10.7,.17,24.9).rotation.z=-.025
   for(const f of [-6.7,2,10.5,16.9]){
    column(14.94,f,92.47,H(...at(14.94,f)))
    Q(g,trim,10.54,92.45,f,10.6,.15,.17).rotation.z=-.025
   }
   Q(g,'#b2afa3',10.97,y-.29,4.96,9.79,.52,23.2)
   // September 2019 panorama from a cabin and October 2022 departure.
   // Slatted green guards flank the short entry bridge over the bank.
   divider(6.62,-7.5,4.17,.03,true)
   divider(9.04,-7.5,6.46,.16,true)
   const ramp=group(g,6.57,y,-3.71,Math.atan2(-2.52,7.56))
   Q(ramp,'#aa8f71',0,-.136,0,2.34,.27,8.01)
   for(let k=0;k<42;k++)Q(ramp,k%3?'#bca98e':'#b6a28b',0,.004,k*.189-3.87,2.33,.017,.185)
   for(const side of [-1,1])Q(ramp,'#435c4d',side*1.064,-.29,0,.13,.31,7.98)
   for(const [u,v,r] of [[195.84,375.72,1.32],[197.17,376.07,1.51],[198.63,377.18,1.1],
     [200.1,377.24,1.28],[201.5,378.06,1.37],[196.3,377.14,1.2]])ZooCanopies.fan(u,H(u,v),v,r)
   for(const s of [9.63,11.18,12.73,14.28])divider(s,-4.88,s,13)
  }
  const s=west?5.15:7.5,f=west?2.15:-7.14
  Q(g,'#2d4f43',s,y+2.97,f,3.62,.63,.115)
  placard(g,s,y+2.97,f-.06,3.55,.55,'#234c41',[[west?'Skyfari West':'Skyfari East',.53,.64,'#fff6df']],pi)
  for(const j of [-1.4,1.4])L(g,trim,[s+j,y+3.26,f],[s+j,west?eave:92.73,f],.03)
  bake(scene)
 }
 return {connect,exit,board,location,profile,station,cabin,line,foliage,tower}
})()
