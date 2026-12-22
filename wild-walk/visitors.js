// Pedestrians share the public ground, static solids and movable furniture
// with the player. Their appearance, spacing and behavior are illustrative.
const ZooVisitors=(()=>{
 const walkers=[]
 let lanes=[]
 const choose=a=>a[Math.floor(Math.random()*a.length)]
 const clamp=(x,a,b)=>Math.max(a,Math.min(b,x))
 const approach=(x,target,rate)=>x+clamp(target-x,-rate,rate)
 const face=(x,target,rate)=>x+clamp(wrapA(target-x),-rate,rate)
 function person(parent,kid,host=false){
   const scale=kid?.63+Math.random()*.14:.94+Math.random()*.12
   const shirt=host?'#b3a576':choose(['#ab4d40','#c89241','#467c9b','#e0dbd3','#50816b','#334554','#b15f74','#795878'])
   const pants=choose(['#33425a','#59564f','#ad9178','#252731'])
   const skin=choose(['#dba580','#a46647','#834b32','#edba94']),hair=choose(['#38231c','#684431','#b69360','#241e1a'])
   const pack=choose(['#223e47','#8d4f39','#686645']),shorts=Math.random()<.5
   const root=limb(parent,0,0,0,q=>{
     q.scale.setScalar(scale)
     B(q,shirt,0,1.26,0,.233,.143,.146)
     B(q,shirt,0,1.145,0,.194,.395,.135,new T.CylinderGeometry(1.12,.98,1,12))
     B(q,pants,0,.91,0,.19,.13,.125)
     L(q,skin,[0,1.349,0],[0,1.496,0],.075)
     B(q,skin,0,1.571,.017,.105,.137,.11)
     B(q,hair,0,1.636,-.006,.116,.086,.124)
     B(q,hair,0,1.581,-.07,.099,.093,.064)
     B(q,skin,0,1.558,.122,.016,.022,.018)
     B(q,'#814b3b',0,1.518,.114,.029,.005,.005)
     for(const side of [-1,1]){
       B(q,skin,side*.105,1.56,.004,.016,.029,.016)
       B(q,'#352724',side*.042,1.584,.116,.009,.006,.006)
       B(q,hair,side*.041,1.608,.112,.023,.004,.005)
     }
     if(kid||Math.random()<.37){
       B(q,pack,0,1.669,.005,.122,.061,.132)
       B(q,pack,0,1.639,.124,.117,.012,.089)
     }
     if(Math.random()<.48){
       B(q,pack,0,1.16,-.155,.17,.212,.084)
       Q(q,pack,0,1.09,-.18,.275,.194,.118)
       for(const side of [-1,1])L(q,pack,[side*.13,1.39,.002],[side*.126,1.145,.133],.019)
     }
   })
   const legs=[],arms=[]
   for(const s of [-1,1]){
     const thigh=limb(root,s*.09,.891,0,o=>{
       L(o,pants,[0,0,0],[0,-.41,0],.081)
       B(o,pants,0,-.39,0,.077,.084,.078)
     })
     const shin=limb(thigh,0,-.414,0,o=>{
       L(o,shorts?skin:pants,[0,0,0],[0,-.398,0],.059)
       B(o,'#393938',0,-.411,.044,.068,.053,.136)
       B(o,'#d3cec6',0,-.454,.046,.069,.016,.131)
     })
     legs.push({thigh,shin})
     const upper=limb(root,.209*s,1.327,0,o=>{
       B(o,shirt,0,-.048,0,.071,.099,.073)
       L(o,shirt,[0,0,0],[.019*s,-.187,0],.069)
       L(o,skin,[.019*s,-.18,0],[.025*s,-.295,0],.048)
     })
     const elbow=limb(upper,.025*s,-.295,0,o=>{
       B(o,skin,0,0,0,.048,.05,.05)
       L(o,skin,[0,0,0],[0,-.257,0],.041)
       B(o,skin,0,-.283,.008,.031,.053,.047)
       for(let k=0;k<4;k++){
         const z=.04-.021*k
         B(o,skin,-.006*s,-.34,z,.014,.04-.004*Math.abs(k-1),.012)
       }
       B(o,skin,-.029*s,-.289,.04,.017,.038,.019)
     })
     arms.push({upper,elbow})
   }
   const phone=kid?null:limb(arms[0].elbow,0,-.332,.034,o=>{
     Q(o,'#222529',0,0,0,.082,.156,.014)
     Q(o,'#799795',0,0,-.008,.069,.13,.004)
   })
   if(phone)phone.visible=false
   const shade=gameHost?.contactShade?.(T,parent)
   const p={root,legs,arms,phone,shade,kid,scale,x:0,z:0,y:0,phase:Math.random()*6,pace:0,wave:0,live:false,group:parent}
   if(!host)walkers.push(p)
   return p
 }
 function animate(p,speed,dt,gesture){
   const t=performance.now()/1000
   const wave=clamp((p.wave-t)/1.5,0,1),lift=Math.min(1,wave*6,(1-wave)*6)
   const photo=gesture==='photo'&&p.phone&&!wave,point=gesture==='point'&&!wave
   p.pace=approach(p.pace,Math.min(1,speed/1.1),4.8*dt)
   p.phase+=Math.min(speed,2)*dt*Math.PI/(.735*p.scale)
   const stride=Math.sin(p.phase)*p.pace
   const yaw=p.root.rotation.y,sn=Math.sin(yaw),cs=Math.cos(yaw)
   const close=(lifeCam.position.x-p.x)**2+(lifeCam.position.z-p.z)**2<24**2
   let shift=-.12
   if(p.phone){p.phone.visible=!!photo;p.phone.rotation.x=2.7}
   for(let i=0;i<2;i++){
     const {thigh,shin}=p.legs[i],{upper,elbow}=p.arms[i]
     const s=i?1:-1,knee=.075+.72*Math.max(0,-s*Math.cos(p.phase))**2*p.pace
     thigh.rotation.x=.44*s*stride-knee*.55
     shin.rotation.x=knee
     // Ground the lowest corner of the shoe at its own position on the
     // slope. The straighter, supporting leg sets the height of the hips.
     const hip=thigh.rotation.x,ankle=hip+knee,tip=ankle>0?.17:-.078
     const height=.891-.414*Math.cos(hip)-.4695*Math.cos(ankle)-tip*Math.sin(ankle)
     const fwd=p.scale*(-.414*Math.sin(hip)-.4695*Math.sin(ankle)+tip*Math.cos(ankle))
     const sideStep=s*.09*p.scale
     const rise=close?H(p.x+sn*fwd+cs*sideStep,p.z+cs*fwd-sn*sideStep)-p.y:0
     shift=Math.max(shift,rise-height*p.scale)
     let shoulder=-s*stride*.32,bend=-.22-.16*p.pace,side=s*.058
     if(!i){
       if(wave){shoulder-=.97*lift;bend-=1.85*lift;side-=.46*lift}
       else if(photo){shoulder=-1.21;bend=-1.49;side=.12}
       else if(point){shoulder=-1.54;bend=-.16}
     }
     const blend=Math.min(1,dt*10)
     upper.rotation.x+=(shoulder-upper.rotation.x)*blend
     upper.rotation.z+=(side-upper.rotation.z)*blend
     elbow.rotation.x+=(bend-elbow.rotation.x)*blend
     elbow.rotation.z=i?0:.48*lift*Math.sin(wave*17)
   }
   p.root.position.y=p.y-p.group.position.y+clamp(shift,-.11,.105)
   p.shade?.(p.root.position.x,close&&p.root.visible?p.y-p.group.position.y:undefined,p.root.position.z,Math.PI/2-yaw)
 }
 function occupied(x,z,radius,except,h){
   for(const q of walkers)if(q.live&&q!==except&&(h==null||Math.abs(h-q.y)<1.5)&&(x-q.x)**2+(z-q.z)**2<(radius+.25*q.scale)**2)return true
   return false
 }
 function near(eye,fx,fz,ray){
   let choice=null,best=Infinity
   const now=performance.now()/1000
   function consider(root,x,y,z,local){
     const dx=x-eye.x,dz=z-eye.z,d=Math.hypot(dx,dz)
     if(d<.7||d>4.4||Math.abs(y-eye.y)>1.24)return
     const dot=(fx*dx+fz*dz)/d
     if(dot<(ray?.48:.86))return
     const score=ray?(ray.intersectObject(root,true)[0]?.distance??Infinity):d*(1.7-dot)
     if(score>=best||!EarthSight.clear(eye,{x,y,z},trailSolids,H))return
     best=score;choice=local||{peer:root}
   }
   for(const p of walkers){
     if(!p.live||!p.root.visible||!p.group.visible||p.wave>now)continue
     consider(p.root,p.x,p.y+1.55*p.scale,p.z,p)
   }
   // Remote swimmers sit under a translated parent. Their detailed mesh
   // may be a sibling of the controller rather than a child of it.
   const parent=gameHost?.peers
   if(parent)for(const m of parent.children){
     if(!m.visible||m.userData.kind!=='swimmer')continue
     const {x,y,z}=m.position,rig=m.userData.real?.s
     consider(rig?.visible?rig:m,x+parent.position.x,y+.35,z+parent.position.z)
   }
   return choice
 }
 function greet(p){
   if(p?.peer)return true // A real player decides whether to wave back.
   if(!p?.live||p.wave>performance.now()/1000)return false
   const u=p.group.userData
   // Give companions a short pause without making the whole group turn.
   if(!u.stop)u.stop=1.8
   p.wave=performance.now()/1000+1.79
   return true
 }
 const body={x:0,y:0,h:0,vx:0,vy:0,rad:.24,hits:0}
 function free(p,x,z,spawn=false){
   const h=H(x,z),r=.247*p.scale
   if(!spawn&&Math.abs(h-p.y)>.23)return false
   if(ZooPaths.clear(x,z,-r,data)||inside(x,z,data.garden))return false
   if(occupied(x,z,r,p,h)||ZooHands.blocks(x,z,h,r))return false
   body.x=x;body.y=z;body.rad=r;body.h=h;body.hits=0
   EarthMotion.contacts(body,trailSolids)
   return !body.hits
 }
 function spawn(g,c){
   const u=g.userData
   for(const p of u.people)p.live=false
   u.seg=null;u.stop=0;u.watch=null;u.target=null;u.photo=null;u.point=false;u.stalled=0
   const nearby=[],byKeeper=[]
   for(const s of lanes){
     const x=s.x+s.a/2,z=s.z+s.b/2,d=(x-c.x)**2+(z-c.z)**2
     if(d<12**2||d>60**2)continue
     nearby.push(s)
     for(const k of KEEPERS)if(k.visible&&k.parent&&(k.position.x-x)**2+(k.position.z-z)**2<18**2){byKeeper.push(s);break}
   }
   const options=byKeeper.length&&Math.random()<.5?byKeeper:nearby
   for(let n=0;n<24&&options.length;n++){
     const seg=choose(options),dir=Math.random()<.5?1:-1,t=.1+.8*Math.random()
     const x=seg.x+t*seg.a,z=seg.z+t*seg.b
     if(Math.hypot(x-c.x,z-c.z)<10)continue
     const dx=dir*seg.a/seg.l,dz=dir*seg.b/seg.l
     const off=(Math.random()-.5)*Math.max(0,seg.width-.7*u.people.length)
     let ok=true
     for(const [i,p] of u.people.entries()){
       const offset=off+.68*(i-(u.people.length-1)/2)
       const X=x+dz*offset,Z=z-dx*offset
       if(!free(p,X,Z,true)){ok=false;break}
       p.x=X;p.z=Z;p.y=H(X,Z);p.wave=0;p.root.rotation.y=Math.atan2(dx,dz)
     }
     if(!ok)continue
     Object.assign(u,{seg,dir,t,off,dx,dz,v:1.1+Math.random()*.3})
     for(const p of u.people)p.live=true
     g.position.set(x,H(x,z),z);g.visible=true
     return true
   }
   g.visible=false
   return false
 }
 function next(u){
   const old=u.seg,x=old.x+old.a*u.t,z=old.z+old.b*u.t,links=[]
   for(const s of lanes){
     if(s===old)continue
     if(Math.hypot(s.x-x,s.z-z)<.6)links.push([s,0,1])
     else if(Math.hypot(s.x+s.a-x,s.z+s.b-z)<.6)links.push([s,1,-1])
   }
   if(links.length)[u.seg,u.t,u.dir]=choose(links)
   else u.dir*=-1
   u.off=clamp(u.off,-u.seg.width/2+.97,u.seg.width/2-.97)
 }
 function observe(g,dt){
   const u=g.userData,t=performance.now()/1000
   if(u.stop>0){
     u.stop=Math.max(0,u.stop-dt)
     if(u.watch&&(!u.watch.parent||!u.watch.visible))u.stop=Math.min(1,u.stop)
     if(!u.stop){u.photo=u.watch=u.target=null;u.point=false}
     return
   }
   for(const s of STIRS){
     if(s.until<=t||u.stirred===s||Math.hypot(g.position.x-s.x,g.position.z-s.z)>30)continue
     u.stirred=s;u.stop=s.until-t+2;u.target=s;u.point=true;return
   }
   if(Math.random()>=dt)return
   for(const k of KEEPERS){
     if(!k.parent){KEEPERS.delete(k);continue}
     if(k.visible&&Math.hypot(g.position.x-k.position.x,g.position.z-k.position.z)<22){
       u.watch=k;u.target=k.position;u.stop=22+Math.random()*20;u.point=true;return
     }
   }
   if(Math.random()>.04)return
   let best=32
   for(const [, ,point] of data.stops.slice(1)){
     if(!point)continue
     const d=Math.hypot(point[0]-g.position.x,point[1]-g.position.z)
     if(d<best){best=d;u.target={x:point[0],z:point[1]}}
   }
   if(u.target){
     u.stop=6+Math.random()*12
     u.photo=Math.random()<.45?u.people.find(p=>p.phone):null
   }
 }
 function advance(p,x,z,dt,c,u){
   const beforeX=p.x,beforeZ=p.z,dx=p.x-c.x,dz=p.z-c.z,dist=Math.hypot(dx,dz)
   const close=dist<1.65&&Math.abs(p.y-c.y+1.65)<1.2
   if(close){
     const side=dx*u.dz-dz*u.dx>=0?1:-1,shift=(1.65-dist)*.93
     x+=side*u.dz*shift;z-=side*u.dx*shift
     if(dist<.83){x+=dx/(dist||1)*.55;z+=dz/(dist||1)*.55}
   }
   const vx=x-p.x,vz=z-p.z,d=Math.hypot(vx,vz)
   const step=Math.min(d,dt*(close?1.96:u.v+.33))
   if(d>.014&&step>0){
     const a=vx/d*step,b=vz/d*step
     // Try a straight step, then two short detours. All three keep the
     // person's own radius inside a footway, clear of furniture and walls.
     for(const s of [0,1,-1]){
       const k=s?.62:1,X=p.x+a*k+b*s*.78,Z=p.z+b*k-a*s*.78
       if(close&&dist<.77&&Math.hypot(X-c.x,Z-c.z)<dist)continue
       if(!free(p,X,Z))continue
       p.x=X;p.z=Z;p.y=H(X,Z);break
     }
   }
   const moved=Math.hypot(p.x-beforeX,p.z-beforeZ)
   const target=p.wave>performance.now()/1000?c:u.target
   const aim=target?Math.atan2(target.x-p.x,target.z-p.z):
     moved>.005?Math.atan2(p.x-beforeX,p.z-beforeZ):Math.atan2(u.dx,u.dz)
   p.root.rotation.y=face(p.root.rotation.y,aim,dt*4.2)
   p.root.visible=!(dist<.55&&Math.abs(c.y-p.y-1.65)<.85)
   p.root.position.x=p.x-p.group.position.x;p.root.position.z=p.z-p.group.position.z
   animate(p,dt?moved/dt:0,dt,u.photo===p?'photo':u.point&&(p.kid||!u.watch)?'point':'')
   return d
 }
 function brain(g){
   const u=g.userData
   return (actor,time,dt)=>{
     const c=lifeCam.position
     if(typeof ZooTours!=='undefined'&&ZooTours.quiet){
       g.visible=false
       for(const p of u.people)p.live=false
       u.seg=null
       return
     }
     if(!u.seg||Math.hypot(g.position.x-c.x,g.position.z-c.z)>75){
       if(!spawn(g,c))return
     }
     observe(g,dt)
     if(!u.stop&&u.stalled<.45){
       u.t+=u.dir*u.v*dt/u.seg.l
       if(u.t<0||u.t>1){u.t=clamp(u.t,0,1);next(u)}
     }
     const s=u.seg
     u.dx=u.dir*s.a/s.l;u.dz=u.dir*s.b/s.l
     const x=s.x+s.a*u.t,z=s.z+s.b*u.t
     g.position.set(x,H(x,z),z)
     let backlog=0
     const narrow=s.width<3.25||Math.hypot(x-c.x,z-c.z)<3.2
     for(const [i,p] of u.people.entries()){
       const spread=narrow?.04:(i-(u.people.length-1)/2)*.68
       const lane=clamp(u.off+spread,-s.width/2+.32,s.width/2-.32)
       const behind=narrow?.72*i:0
       const gap=advance(p,x+u.dz*lane-u.dx*behind,z-u.dx*lane-u.dz*behind,dt,c,u)
       backlog=Math.max(gap,backlog)
     }
     u.stalled=backlog>1.45?u.stalled+dt:0
     if(u.stalled>2.4){
       u.dir*=-1;u.stalled=0;u.off=-u.off
       u.stop=0;u.watch=u.target=u.photo=null;u.point=false
     }
   }
 }
 function build(){
   // These groups plant each shoe against the terrain grid. A stair can
   // start on the ground yet rise to a deck, or pass above another lane.
   // Keep group spawns and their next turns on continuous ground paths.
   lanes=segments.filter(s=>{
     if(s.bridge||s.level||ZooPaths.exterior(s.id)||s.width<2)return false
     // Groups can start anywhere on a segment and turn at its far end.
     // Leave the last approach to each construction screen clear.
     const gate=visitorLimit(s.id)
     return !gate||s.index+1<gate.i
   })
   for(let i=0;i<7;i++){
     const a=actor(()=>{
       const g=group(scene),n=1+Math.floor(Math.random()*3)
       g.userData.people=Array.from({length:n},(_,j)=>person(g,n>1&&j===n-1&&Math.random()<.6))
       return g
     },brain)
     a.always=true
   }
 }
 return {build,near,greet,occupied,person,animate}
})()
