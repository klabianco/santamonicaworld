// G lifts or sets down a prop. E sits or stands. U sips or greets a visitor.
// Chair transforms are local to this device. A carried item keeps its
// last supported transform until the player places it somewhere safe.
var ZooHands=(()=>{
 const KEY='zooHands1',props=[],tables=[],targets=[],palms=[],TABLE_TOP=.8
 const right=new THREE.Vector3(),tip=new THREE.Vector3()
 let held=null,focus=null,btn=null,actBtn=null,saved={},blockedUntil=0
 let openHand=null,seat=null,chairTarget=null,seatBtn=null,visitor=null,waveUntil=0,sipUntil=0
 try{saved=JSON.parse(localStorage.getItem(KEY)||'{}')}catch(e){}
 const save=()=>{const o={};for(const p of props)if(p.moved)o[p.id]=[+p.g.position.x.toFixed(2),+p.g.position.y.toFixed(2),+p.g.position.z.toFixed(2),+p.g.rotation.y.toFixed(3)];try{localStorage.setItem(KEY,JSON.stringify(o))}catch(e){}}
 function chair(g){
   for(const s of [-1,1]){
     Q(g,'#383633',s*.213,.22,-.19,.039,.44,.039)
     Q(g,'#383633',s*.213,.455,.21,.039,.91,.039)
     Q(g,'#383633',s*.213,.404,0,.045,.055,.47)
   }
   for(let i=0;i<5;i++)Q(g,i%2?'#875838':'#976746',0,.45,i*.098-.202,.512,.043,.09)
   for(let i=0;i<3;i++)Q(g,i%2?'#875838':'#976746',0,.654+.106*i,.18,.51,.092,.031)
 }
 function locate(p){
   const {x,y,z}=p.g.position
   Object.assign(p.body,{x,y:z,z0:y-.06,z1:y+.91,active:true})
 }
 function cup(g){
   B(g,'#2f8f6a',0,.075,0,.042,.15,.042,rod);B(g,'#f4efe2',0,.155,0,.045,.012,.045,rod);L(g,'#e8e2d4',[.01,.16,0],[.02,.26,0],.004)
   B(g,'#f6d34a',0,.09,.04,.02,.03,.006)
 }
 function prop(id,kind,x,z,a,y){
   const g=group(scene,x,y??H(x,z),z,a);(kind==='chair'?chair:cup)(g);bake(g)
   const p={id,kind,g,big:kind==='chair',moved:false}
   const s=saved?.[id];if(Array.isArray(s)&&s.length===4&&s.every(Number.isFinite)&&Math.abs(s[0]+480)<1000&&s[0]>=-480&&s[2]>=-300&&s[2]<600&&Math.abs(H(s[0],s[2])-s[1])<12){g.position.set(s[0],s[1],s[2]);g.rotation.y=s[3];p.moved=true}
   if(p.big){
     p.body={kind:'circ',r:.29}
     locate(p)
     trailSolids.dynSolids??=[]
     trailSolids.dynSolids.push(p.body)
   }
   p.rest=g.position.clone();p.rotation=g.rotation.clone()
   g.traverse(m=>{if(m.isMesh){m.userData.prop=p;targets.push(m)}})
   props.push(p);return p
 }
 function build(){
   btn=document.getElementById('handBtn');if(btn)btn.onclick=()=>use()
   actBtn=document.getElementById('peopleBtn');if(actBtn)actBtn.onclick=()=>action()
   seatBtn=document.getElementById('sitBtn');if(seatBtn)seatBtn.onclick=()=>toggleSeat()
   if(gameHost){
     gameHost.zooPose=pose
     gameHost.waveTag=waveTag
     gameHost.peerPose=peerPose
   }
   // Hand meshes for the eye-level camera only. Bake each grip once.
   // The cup is held vertically in the right hand.
   {
     const side=1,h=group(scene),skin='#bb835e'
     B(h,skin,.007*side,0,.016,.034,.061,.047)
     for(let k=0;k<4;k++){
       const y=.032-k*.021
       L(h,skin,[.009*side,y,-.007],[-.024*side,y,-.041],.011)
       B(h,skin,-.029*side,y,-.042,.021,.011,.012)
     }
     L(h,skin,[.009*side,.014,.042],[-.041*side,.043,.043],.016)
     B(h,skin,-.04*side,.043,.043,.017,.014,.014)
     L(h,skin,[.015*side,-.031,.039],[.105*side,-.137,.24],.041)
     bake(h);h.visible=false;h.traverse(m=>{m.castShadow=false});palms.push(h)
   }
   // A different grip wraps over the top rail. With local +Z toward
   // the viewer, fingers curl down its far side and the thumbs stay near.
   for(const side of [1,-1]){
     const h=group(scene),skin='#bb835e'
     B(h,skin,0,.019,.047,.048,.025,.062,round)
     for(let i=0;i<4;i++){
       const x=side*(i-1.5)*.021,r=.011-i*.0005
       const knuckle=[x,.021,.006],bend=[x,.016,-.025]
       const tip=[x,-.027+Math.abs(i-1)*.006,-.029]
       L(h,skin,[x,.018,.052],knuckle,r*1.12)
       B(h,skin,...knuckle,r*1.15)
       L(h,skin,knuckle,bend,r);B(h,skin,...bend,r)
       L(h,skin,bend,tip,r);B(h,skin,...tip,r)
     }
     const joint=[-.046*side,-.006,.043],tip=[-.059*side,-.033,.034]
     L(h,skin,[-.024*side,.007,.07],joint,.016);B(h,skin,...joint,.016)
     L(h,skin,joint,tip,.014);B(h,skin,...tip,.014)
     B(h,skin,.01*side,.005,.084,.038,.029,.042)
     L(h,skin,[.097*side,-.164,.306],[.01*side,.005,.085],.035,new T.CylinderGeometry(.91,1.42,1,12))
     bake(h);h.visible=false;h.traverse(m=>{m.castShadow=false});palms.push(h)
   }
   // An open right hand for greeting. Model the back of the hand, knuckles,
   // unequal finger lengths and the relaxed outward curve of the thumb.
   const skin='#bb835e',h=openHand=group(scene)
   B(h,skin,0,.041,0,.046,.061,.022,round)
   for(const [i,len] of [.077,.086,.079,.06].entries()){
     const x=(i-1.5)*.021,r=i===3?.0085:.01
     const base=[x,.076,0],knuckle=[x*1.20,.076+len*.54,-.002],tip=[x*1.44,.076+len,-.012]
     B(h,skin,...base,r*1.08)
     L(h,skin,base,knuckle,r);B(h,skin,...knuckle,r)
     L(h,skin,knuckle,tip,r*.92);B(h,skin,...tip,r*.92)
     B(h,'#d7a482',tip[0],tip[1]-.004,tip[2]+r*.92,.006,.008,.002)
   }
   L(h,skin,[-.021,.019,0],[-.061,.051,-.009],.015)
   B(h,skin,-.061,.051,-.009,.015)
   L(h,skin,[-.061,.051,-.009],[-.076,.082,-.024],.012)
   B(h,skin,-.076,.082,-.024,.012)
   B(h,skin,0,.006,0,.035,.038,.028)
   L(h,skin,[.055,-.265,.07],[0,0,0],.035,new T.CylinderGeometry(.92,1.45,1,12))
   bake(h);h.visible=false;h.traverse(m=>{m.castShadow=false})
   SydneyCourt.tables.forEach(([x,z],t)=>{
     tables.push([x,z,H(x,z)+TABLE_TOP])
     for(let i=0;i<4;i++){const a=i*Math.PI/2,cx=x+Math.sin(a)*1.09,cz=z+Math.cos(a)*1.09;prop('syd'+t+'c'+i,'chair',cx,cz,a)}
   })
   prop('syd1cup','cup',120.15,-4.2,0,H(120,-4)+TABLE_TOP)
 }
 const fwd=()=>[Math.cos(walker.ang),Math.sin(walker.ang)]
 function reachable(q,aim=true){
   const p=cam.position,u=q.g.position,x=u.x-p.x,z=u.z-p.z,d=Math.hypot(x,z)
   if(d>(q.big?1.36:1.38)||Math.abs(u.y-roadHeight)>1.12||q===seat?.chair)return Infinity
   const [fx,fz]=fwd(),dot=(x*fx+z*fz)/(d||1)
   if(aim&&dot<.26)return Infinity
   // Test the line to the grip, above the tabletop for a standing cup.
   const top={x:u.x,y:u.y+(q.big?.80:.21),z:u.z}
   if(!EarthSight.clear(p,top,trailSolids,H))return Infinity
   // The sight grid contains fixed solids. Check movable chair backs
   // between our hands and the target too, especially for a low cup.
   for(const item of props){
     const b=item.body
     if(!b?.active||item===q||item===seat?.chair)continue
     const k=((b.x-p.x)*x+(b.y-p.z)*z)/(d*d||1)
     if(k<=0||k>=1||p.y+(top.y-p.y)*k>b.z1)continue
     if((p.x+k*x-b.x)**2+(p.z+k*z-b.y)**2<b.r*b.r)return Infinity
   }
   return d*(1.6-dot)*(q.big?1:.44)
 }
 function occupied(x,z,h,r){
   return !!gameHost?.occupied?.(x,z,r+.32)||ZooVisitors.occupied(x,z,r,null,h)
 }
 function inWay(x,z,h,a){
   const d=ZooCarry.reach
   return occupied(x+Math.cos(a)*d,z+Math.sin(a)*d,h,.33)
 }
 function blocks(x,z,h,r){
   // Leave enough room for a seated visitor to get back up.
   if(seat&&Math.abs(h-seat.h)<1.1&&Math.hypot(x-seat.x,z-seat.z)<r+.32)return true
   const p=cam.position
   return !!held?.big&&Math.abs(h-roadHeight)<1.18&&ZooCarry.covers(p.x,p.z,walker.ang,x,z,r)
 }
 function turn(from,to){
   const {x,z}=cam.position
   return ZooCarry.pivot(x,z,roadHeight,from,to,trailSolids,inWay)
 }
 function move(body,next,surface){
   return ZooCarry.move(body,next,surface,trailSolids,inWay)
 }
 function available(){return !skyRide&&!guide.open&&!gameHost?.menuOpen&&!walker.jumps}
 function look(){
   focus=visitor=chairTarget=null
   if(!available()||held?.big)return
   let best=Infinity,closestSeat=Infinity
   for(const q of props){
     if(seat&&q.big||held&&!q.big)continue
     const score=reachable(q)
     if(!held&&score<best){best=score;focus=q}
     if(q.big&&score<closestSeat){closestSeat=score;chairTarget=q}
   }
   if(!held&&typeof ZooVisitors!=='undefined'&&performance.now()>waveUntil){
     const [x,z]=fwd()
     visitor=ZooVisitors.near(cam.position,x,z)
   }
 }
 function caption(button,text){
   if(!button)return
   if(button.hidden===!!text)button.hidden=!text
   if(text&&button.firstChild.nodeValue!==text)button.firstChild.nodeValue=text
 }
 function label(){
   const show=available(),now=performance.now()
   const lift=now<blockedUntil&&!seat?'Make room':held?'Set down '+held.kind:focus?'Pick up '+focus.kind:''
   const act=held&&!held.big?(now<sipUntil?'Sipping…':'Sip'):visitor?'Wave':''
   caption(btn,show?lift:'');caption(actBtn,show?act:'')
   caption(seatBtn,show?(seat?now<blockedUntil?'Exit blocked':'Stand up':chairTarget?'Sit':''):'')
 }
 function invalidate(){
   r.shadowMap.needsUpdate=true
   look();label()
 }
 function pickUp(q){
   if(q.big){
     const {x,z}=cam.position,a=walker.ang
     if(occupied(q.g.position.x,q.g.position.z,q.g.position.y,.27)||
        ZooCarry.contact(x,z,roadHeight,a,trailSolids,q.body)||inWay(x,z,roadHeight,a)){
       blockedUntil=performance.now()+1000;label();return
     }
     // A chair takes both hands. Slow an existing run immediately.
     const k=Math.min(1,1.18/(Math.hypot(walker.vx,walker.vy)||1))
     walker.vx*=k;walker.vy*=k
   }
   held=q;focus=visitor=null;blockedUntil=waveUntil=0
   if(q.body)q.body.active=false
   invalidate()
 }
 function use(){
   if(!available())return false
   if(held){if(performance.now()>=sipUntil)drop();return true}
   look()
   if(!focus)return false
   pickUp(focus);return true
 }
 function stopFeet(){
   walker.vx=walker.vy=walker.turning=0;walker.turnTarget=null
   if(typeof goal!=='undefined')goal=null
 }
 function sit(q){
   const u=q.g.position,a=q.g.rotation.y
   if(held?.big||seat||!q.big||!Number.isFinite(reachable(q,false)))return false
   if(occupied(u.x,u.z,u.y,.29))return false
   seat={chair:q,x:cam.position.x,y:cam.position.y,z:cam.position.z,h:roadHeight,ang:-Math.PI/2-a}
   spawnCheck=false;signTurn=null
   stopFeet();walker.ang=seat.ang;waveUntil=0
   roadHeight=u.y
   cam.position.set(u.x,u.y+1.26,u.z)
   if(typeof yaw!=='undefined'){yaw=a;pitch=-.12}
   if(gameHost)gameHost.seated=true
   invalidate();return true
 }
 function exitSpot(){
   // A multiplayer visitor can enter the space we used to sit down.
   // Check the entry side first, then the two sides of the chair.
   if(!occupied(seat.x,seat.z,seat.h,.32))return seat
   const u=seat.chair.g.position
   const aim=Math.atan2(seat.z-u.z,seat.x-u.x)
   for(const off of [1,-1,2,-2,3,-3,4,-4]){
     const a=aim+off*Math.PI/6
     const x=u.x+.81*Math.cos(a),z=u.z+.81*Math.sin(a)
     const n=trailSurface(x,z,u.y)
     if(!n||Math.hypot(n.x-x,n.z-z)>.02||Math.abs(n.h-u.y)>.18||occupied(x,z,n.h,.32))continue
     if(EarthSight.clear(cam.position,{x,y:n.h+.48,z},trailSolids,H))return {x,z,h:n.h,y:n.h+1.65}
   }
   return null
 }
 function stand(force=false){
   if(!seat)return false
   const exit=force?seat:exitSpot()
   if(!exit){blockedUntil=performance.now()+800;label();return false}
   cam.position.set(exit.x,exit.y,exit.z);roadHeight=exit.h;blockedUntil=0
   seat=null;stopFeet()
   if(gameHost)gameHost.seated=false
   invalidate();return true
 }
 function toggleSeat(){
   if(!available())return false
   if(seat)return stand()
   look();return !!chairTarget&&sit(chairTarget)
 }
 function action(){
   if(!available())return false
   look()
   const now=performance.now()
   if(held&&!held.big){
     if(now>=sipUntil)sipUntil=now+1150
     label();return true
   }
   return wave(visitor)
 }
 function wave(person){
   const now=performance.now()
   if(held||now<waveUntil||!person||!ZooVisitors.greet(person))return false
   waveUntil=now+1650;visitor=null;label();return true
 }
 function tap(ray){
   if(!available()||held?.big)return false
   const hit=ray.intersectObjects(targets,false).find(h=>h.object.userData.prop!==held)
   if(!hit){
     if(held)return false
     const [x,z]=fwd()
     const person=ZooVisitors.near(cam.position,x,z,ray)
     return !!person&&(performance.now()<waveUntil||wave(person))
   }
   const q=hit.object.userData.prop
   if(!q||!Number.isFinite(reachable(q,false)))return false
   if(q.big)return sit(q)
   if(held)return false
   pickUp(q);return true
 }
 function reset(){
   stand(true)
   // Travel leaves carried scenery at the last supported position.
   if(held){
     held.g.position.copy(held.rest);held.g.rotation.copy(held.rotation)
     if(held.body)locate(held)
     held=null
   }
   waveUntil=sipUntil=blockedUntil=0;visitor=focus=null
   if(openHand)openHand.visible=false
   for(const h of palms)h.visible=false
   caption(btn,'');caption(actBtn,'');caption(seatBtn,'')
   r.shadowMap.needsUpdate=true
 }
 function drop(){
   const p=cam.position,[fx,fz]=fwd(),reach=held.big?.85:.62
   let x=p.x+fx*reach,z=p.z+fz*reach,y=H(x,z)
   const refuse=()=>{blockedUntil=performance.now()+1100;label()}
   const radius=held.big?held.body.r:.053
   const n=nearest(x,z,roadHeight,null,true)
   const court=ZooPaths.inCourt(x,z,data)
   const table=!held.big&&tables.find(([tx,tz,top])=>Math.hypot(x-tx,z-tz)<.76&&Math.abs(top-roadHeight-.8)<.42)
   if(table){
     const [tx,tz,top]=table
     // Stay clear of the parasol pole and keep the base inside the rim.
     const d=Math.hypot(x-tx,z-tz)
     const f=Math.max(.17,Math.min(d,.64))
     x=tx+(d?(x-tx)/d:-fx)*f;z=tz+(d?(z-tz)/d:-fz)*f;y=top
   }else{
     if(!court&&n.d+radius>n.s.width/2)return refuse()
     if(inside(x,z,data.garden)||data.water.some(([poly])=>inside(x,z,poly)&&!n.s.bridge))return refuse()
     if(!court&&n.s.bridge)y=n.Y
     if(Math.abs(y-roadHeight)>.27)return refuse()
     if(held.big){
       if(!court&&n.s.bridge)return refuse()
       const feet=[H(x+.21,z+.19),H(x-.21,z+.19),H(x+.21,z-.19),H(x-.21,z-.19)]
       if(Math.max(...feet)-Math.min(...feet)>.105)return refuse()
     }
     const test={x,y:z,h:y,rad:radius,vx:0,vy:0,hits:0}
     EarthMotion.contacts(test,trailSolids)
     if(test.hits||occupied(x,z,y,radius))return refuse()
     if(held.big&&ZooCarry.contact(x,z,y,walker.ang,trailSolids,null,0,0))return refuse()
   }
   if(!EarthSight.clear(p,{x,y:y+(table?.225:held.big?.48:.07),z},trailSolids,H))return refuse()
   for(const q of props){
     if(q===held)continue
     const a=q.g.position
     if(Math.abs(a.y-y)<.5&&Math.hypot(a.x-x,a.z-z)<radius+(q.big?.29:.055))return refuse()
   }
   const g=held.g
   g.position.set(x,y,z);g.rotation.set(0,held.big?Math.atan2(-fx,-fz):-walker.ang,0)
   held.rest.copy(g.position);held.rotation.copy(g.rotation)
   if(held.body)locate(held)
   held.moved=true;held=null;blockedUntil=0;save();invalidate()
 }
 const sip=()=>Math.sin(Math.PI*Math.max(0,sipUntil-performance.now())/1150)**2
 // Share a bounded time remaining through the existing pose tag. No
 // absolute clock, recipient identity or extra network message is needed.
 function waveTag(){
   const left=Math.ceil(waveUntil-performance.now())
   return left>0?'zw:'+left:''
 }
 function waveArm(a,ms){
   if(!a||!(ms>0&&ms<=1650))return
   const t=ms/1650,k=Math.min(1,t*5,(1-t)*5)
   a.sh.rotation.set(0,.57*k,Math.PI+1.19*k)
   a.el.rotation.set(0,k*(.1+.38*Math.sin(t*18)),.18+1.96*k)
 }
 function peerPose(u,tag,age){
   if(typeof tag!=='string'||!/^zw:[0-9]{1,4}$/.test(tag))return
   const duration=Number(tag.slice(3))
   if(duration<=1650&&age>=0)waveArm(u.arms?.ra,duration-age)
 }
 // Apply before the host retargets its visible skeleton to the avatar.
 function pose(u){
   if(!u.arms)return
   if(seat){
     for(const key of ['ll','rl']){
       u.legs[key].hp.rotation.set(0,0,1.5)
       u.legs[key].kn.rotation.set(0,0,-1.5)
     }
     for(const arm of [u.arms.la,u.arms.ra]){
       arm.sh.rotation.set(0,0,Math.PI+.07)
       arm.el.rotation.set(0,0,1.03)
     }
   }
   const a=u.arms.ra
   if(held?.big){
     for(const arm of [u.arms.la,a]){
       arm.sh.rotation.set(0,0,Math.PI+.923)
       arm.el.rotation.set(0,0,1.422)
     }
   }else if(held){
     const t=sip()
     const reach=seat?.56:.22,bend=seat?1.66:1.35
     a.sh.rotation.set(0,.12-.01*t,Math.PI+reach+(.53-reach)*t)
     a.el.rotation.set(0,-.76*t,bend+(2.60-bend)*t)
   }else waveArm(a,waveUntil-performance.now())
 }
 function palmPosition(model,out){
   const u=model.userData,rig=u.real,B=rig?.B
   const hand=B?.rh,finger=B?.rf2
   if(rig?.s?.visible&&hand&&finger){
     hand.getWorldPosition(out)
     return out.lerp(finger.getWorldPosition(tip),.77)
   }
   return u.arms.ra.el.localToWorld(out.set(.355,0,0))
 }
 // The detailed avatar uses local +X from the wrist to the middle
 // knuckle and +Y for flexion. Its normal pose pass restores every bone
 // from rest each frame, so these adjustments never build up or leak.
 const targetPalm=new THREE.Quaternion(),parentQ=new THREE.Quaternion()
 const gripAxes=new THREE.Euler(0,0,0,'YZX')
 function graspChair(rig){
   if(!rig?.s.visible)return
   targetPalm.setFromEuler(gripAxes.set(Math.PI,-walker.ang,-.075,'YZX'))
   for(const hand of [rig.B.lh,rig.B.rh]){
     hand.parent.getWorldQuaternion(parentQ)
     hand.quaternion.copy(parentQ.invert().multiply(targetPalm))
     for(const base of hand.children){
       const finger=Number(base.name.slice(-1))
       if(!base.isBone||!(finger>=1&&finger<=4))continue
       const mid=base.children[0],tip=mid?.children[0]
       if(!tip?.isBone)continue
       base.rotateZ(finger===4?.35:finger===3?.69:.89)
       mid.rotateZ(.59);tip.rotateZ(.28)
     }
     hand.updateMatrixWorld(true)
   }
 }
 function carry(model,chase){
   look();label()
   for(const h of palms)h.visible=false
   const wave=(waveUntil-performance.now())/1650
   const span=cam.aspect<1?Math.tan(cam.fov*Math.PI/360)*cam.aspect:1
   openHand.visible=!chase&&wave>0
   if(openHand.visible){
     const lift=Math.min(1,wave*5,(1-wave)*5)
     cam.localToWorld(openHand.position.set(Math.min(.19,.285*span),-.57+.46*lift,-.51))
     openHand.quaternion.copy(cam.quaternion)
     openHand.rotateZ(.06+.32*Math.sin(18*wave))
   }
   if(!held)return
   const g=held.g,p=cam.position,[fx,fz]=fwd(),t=sip()
   g.rotation.set(0,held.big?Math.atan2(-fx,-fz):Math.PI-walker.ang,0)
   if(held.big){
     // Camera changes cannot move a chair through a wall. The two grips
     // define this same transform on the avatar, including in portrait.
     g.position.set(p.x+fx*ZooCarry.reach,p.y-1.65+ZooCarry.lift,p.z+fz*ZooCarry.reach)
   }
   if(!chase){
     // Keep the drink upright when looking down. The straw travels to the
     // mouth rather than tipping the whole cup like an open mug.
     if(!held.big){
       const across=Math.min(.205,.31*span)*(1-t)+.007*t,d=.49-.375*t
       const y=p.y-.36+.072*t
       g.position.set(p.x+fx*d-fz*across,y,p.z+fz*d+fx*across)
     }
     for(const [i,h] of palms.entries()){
       if(held.big?i===0:i>0)continue
       h.visible=true
       h.rotation.set(0,Math.atan2(-fx,-fz),0)
       const across=held.big?(i===1?1:-1)*Math.min(.21,.29*span):.056,back=held.big?.18:.006
       h.position.set(g.position.x-fz*across-fx*back,g.position.y+(held.big?.912:.085),g.position.z+fx*across-fz*back)
     }
   }else if(held.big){
     graspChair(model?.userData.real)
   }else if(model?.userData.kind==='swimmer'&&model.userData.arms){
     model.updateMatrixWorld(true)
     palmPosition(model,right)
     g.position.copy(right);g.position.y-=.087
   }else g.position.set(p.x+fx*.6,roadHeight+.7,p.z+fz*.6)
 }
 return {build,use,action,carry,pose,waveTag,peerPose,tap,reset,stand,toggleSeat,move,turn,blocks,get seated(){return !!seat},get held(){return held}}
})()
