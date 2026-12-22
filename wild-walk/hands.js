// G handles a prop or tries on a shop hat. E sits or stands. U sips, changes shoes when seated or greets a visitor.
// A nearby player's use is temporary. The last supported transform in the
// scene can differ from the layout this player saved on the device.
var ZooHands=(()=>{
 const KEY='zooHands1',props=[],tables=[],targets=[],palms=[],TABLE_TOP=.8
 const right=new THREE.Vector3(),tip=new THREE.Vector3()
 let held=null,focus=null,btn=null,actBtn=null,saved={},blockedUntil=0
 let openHand=null,seat=null,chairTarget=null,seatBtn=null,visitor=null,waveUntil=0,sipUntil=0
 try{if(!gameHost?.benchmark)saved=JSON.parse(localStorage.getItem(KEY)||'{}')}catch(e){}
 let placed=null,drinkProp=null,hatTarget=null,trying=null,sunHat=null
 // These are shop samples. A fitting stays local to the room and never
 // changes inventory, currency, saved outfits or multiplayer prop indices.
 function findHat(ray){
   if(typeof ZooVenues==='undefined'||held||seat||gameHost?.model&&gameHost.model.userData.kind!=='swimmer')return null
   const p=cam.position,v=ZooVenues.at(p.x,p.z,0)
   if(!v?.shop||v.windowService||Math.abs(v.y-roadHeight)>.3)return null
   let best=Infinity,match=null
   for(const h of v.group?.userData.sunHats||[]){
     const [x,z]=v.point(h.x,h.z),dx=x-p.x,dz=z-p.z,d=Math.hypot(dx,dz)
     if(d>1.32)continue
     const target=new THREE.Vector3(x,v.y+1.78,z)
     const facing=(dx*Math.cos(walker.ang)+dz*Math.sin(walker.ang))/(d||1)
     if(ray?ray.ray.distanceToPoint(target)>.2:facing<.18)continue
     const score=d*(1.6-facing)
     if(score<best&&EarthSight.clear(p,target,trailSolids,H,v)){
       best=score;match={room:v,band:h.band}
     }
   }
   return match
 }
 function removeHat(){
   trying=null
   if(sunHat){
     sunHat.visible=false
     if(sunHat.parent!==scene)scene.add(sunHat)
   }
 }
 function fitHat(sample){
   if(!sunHat){
     sunHat=new THREE.Group()
     sunHat.name='Shop sun hat'
     const section=(top,bottom,height,y,color)=>{
       const m=new THREE.Mesh(new THREE.CylinderGeometry(top,bottom,height,24),new THREE.MeshStandardMaterial({color,roughness:.85}))
       m.position.y=y;m.castShadow=m.receiveShadow=true
       sunHat.add(m);return m
     }
     section(.19,.195,.014,0,'#e0ab6a')
     section(.097,.115,.125,.068,'#ecd39c')
     sunHat.userData.band=section(.113,.117,.035,.027,sample.band)
   }
   sunHat.userData.band.material.color.set(sample.band)
   trying=sample
   sunHat.visible=true
 }
 function wearHat(model,chase){
   if(!trying)return
   const p=cam.position
   if(ZooVenues.at(p.x,p.z,0)!==trying.room){
     removeHat();r.shadowMap.needsUpdate=true;return
   }
   const u=model?.userData,rig=u?.real
   const mount=chase&&(rig?.s.visible?rig.headAcc:u?.body)
   const parent=mount||scene
   if(sunHat.parent!==parent)parent.add(sunHat)
   if(!mount){
     // At eye level only the underside of the brim enters the top of view.
     cam.localToWorld(sunHat.position.set(0,.17*Math.tan(cam.fov*Math.PI/360)+.007,0))
     sunHat.quaternion.copy(cam.quaternion)
   }else if(mount===u.body){
     sunHat.position.set(.69,.01,0)
     sunHat.rotation.set(0,0,-Math.PI/2)
   }else{
     sunHat.position.set(0,.037,-.005)
     sunHat.rotation.set(0,0,0)
   }
 }
 const borrowed=new Set()
 function save(p){
   if(gameHost?.benchmark)return
   const {x,y,z}=p.rest
   p.saved=[+x.toFixed(2),+y.toFixed(2),+z.toFixed(2),+p.rotation.y.toFixed(3)]
   const layout={}
   for(const item of props)if(item.saved)layout[item.id]=item.saved
   try{localStorage.setItem(KEY,JSON.stringify(layout))}catch(e){}
 }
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
   const p={id,kind,g,big:kind==='chair',slot:props.length}
   const s=saved?.[id];if(Array.isArray(s)&&s.length===4&&s.every(Number.isFinite)&&Math.abs(s[0]+480)<1000&&s[0]>=-480&&s[2]>=-300&&s[2]<600&&Math.abs(H(s[0],s[2])-s[1])<12){g.position.set(s[0],s[1],s[2]);g.rotation.y=s[3];p.saved=s}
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
     gameHost.poseTag=poseTag
     gameHost.releasePeers=releasePeers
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
   drinkProp=prop('syd1cup','cup',120.15,-4.2,0,H(120,-4)+TABLE_TOP)
 }
 // Fixed benches face local +Z. Their seats stay out of the movable
 // prop protocol, and reloading a scenery tile reuses the same entry.
 const benches=new Map()
 function bench(x,z,a,floor=H(x,z)){
   if(!gameHost)return
   const key=x+','+z
   if(benches.has(key))return
   const position=new THREE.Vector3(x,floor,z)
   benches.set(key,{fixed:true,big:true,g:{position,rotation:{y:a+Math.PI}}})
 }
 const fwd=()=>[Math.cos(walker.ang),Math.sin(walker.ang)]
 function reachable(q,aim=true){
   if(q.owner)return Infinity
   const p=cam.position,u=q.g.position,x=u.x-p.x,z=u.z-p.z,d=Math.hypot(x,z)
   if(d>(q.big?1.36:1.38)||Math.abs(u.y-roadHeight)>1.12||q===seat?.chair)return Infinity
   const [fx,fz]=fwd()
   let dot=(x*fx+z*fz)/(d||1)
   // In third person, a visitor can walk along a gallery and then
   // turn the camera toward the bench without turning their avatar.
   // The front, height, line of sight and occupancy checks still apply.
   if(q.fixed&&typeof chase!=='undefined'&&chase&&typeof yaw==='number'){
     dot=Math.max(dot,(-x*Math.sin(yaw)-z*Math.cos(yaw))/(d||1))
   }
   if(aim&&dot<.26)return Infinity
   if(q.fixed){
     // Approach the seat from its open side, never through the back rail.
     const a=q.g.rotation.y
     if(x*Math.sin(a)+z*Math.cos(a)<.26 || Math.abs(u.y-roadHeight)>.35)return Infinity
     if(!EarthSight.clear(p,{x:u.x,y:u.y+1.11,z:u.z},trailSolids,H))return Infinity
     return d*(1.6-dot)
   }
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
   return !!gameHost?.occupied?.(x,z,r+.32,h)||ZooVisitors.occupied(x,z,r,null,h)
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
 function available(){return !skyRide&&!(typeof ZooLifts!=='undefined'&&ZooLifts.active)&&!guide.open&&!gameHost?.menuOpen&&!walker.jumps}
 function look(){
   focus=visitor=chairTarget=hatTarget=null
   if(!available()||held?.big)return
   if(!trying)hatTarget=findHat()
   let best=Infinity,closestSeat=Infinity
   for(const q of props){
     if(seat&&q.big||held&&!q.big)continue
     const score=reachable(q)
     if(!held&&score<best){best=score;focus=q}
     if(q.big&&score<closestSeat){closestSeat=score;chairTarget=q}
   }
   if(!seat)for(const q of benches.values()){
     if(Math.abs(q.g.position.x-cam.position.x)>1.36 || Math.abs(q.g.position.z-cam.position.z)>1.36)continue
     const score=reachable(q)
     if(score<closestSeat){closestSeat=score;chairTarget=q}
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
   const lift=now<blockedUntil&&!seat?'Make room':held?'Set down '+held.kind:trying?'Remove sun hat':hatTarget?'Try on sun hat':focus?'Pick up '+focus.kind:''
   const act=held&&!held.big?(now<sipUntil?'Sipping…':'Sip'):gameHost?.shoeAction||(visitor?'Wave':'')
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
   held=q;placed=null;focus=visitor=null;blockedUntil=waveUntil=0
   if(q.body)q.body.active=false
   invalidate()
 }
 function use(){
   if(!available())return false
   if(held){if(performance.now()>=sipUntil)drop();return true}
   look()
   if(trying){removeHat();invalidate();return true}
   if(hatTarget){fitHat(hatTarget);invalidate();return true}
   if(!focus)return false
   pickUp(focus);return true
 }
 function stopFeet(){
   walker.vx=walker.vy=walker.turning=0;walker.turnTarget=null
   if(typeof goal!=='undefined')goal=null
 }
 function sit(q,reserved=false){
   const u=q.g.position,a=q.g.rotation.y
   if(held?.big||seat||!q.big||(!reserved&&!Number.isFinite(reachable(q,false))))return false
   if(occupied(u.x,u.z,u.y,.29))return false
   placed=null
   seat={chair:q,x:cam.position.x,y:cam.position.y,z:cam.position.z,h:roadHeight,ang:-Math.PI/2-a}
   spawnCheck=false;signTurn=null
   stopFeet();walker.ang=seat.ang;waveUntil=0
   roadHeight=u.y
   cam.position.set(u.x,u.y+1.26,u.z)
   if(typeof yaw!=='undefined'){yaw=a;pitch=-.12}
   if(gameHost)gameHost.seated=true
   invalidate();return true
 }
 // A reserved bleacher seat has a known approach on the center aisle.
 function bowlSeat(x,z,h,a){
   return sit({fixed:true,big:true,g:{position:{x,z,y:h},rotation:{y:a}}},true)
 }
 function tableSeat(x,z,a){
   bench(x,z,a)
   return sit(benches.get(x+','+z))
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
   if(seat && gameHost?.changeShoes?.()){invalidate();return true}
   return wave(visitor)
 }
 function wave(person){
   const now=performance.now()
   if(held||now<waveUntil||!person||!ZooVisitors.greet(person))return false
   waveUntil=now+1650;visitor=null;label();return true
 }
 function tap(ray){
   if(!available()||held?.big)return false
   const sample=findHat(ray)
   if(sample){if(trying)removeHat();else fitHat(sample);invalidate();return true}
   const hit=ray.intersectObjects(targets,false).find(h=>h.object.userData.prop!==held&&!h.object.userData.prop.owner)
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
   removeHat();hatTarget=null
   stand(true)
   // Travel leaves carried scenery at the last supported position.
   if(held){
     held.g.position.copy(held.rest);held.g.rotation.copy(held.rotation)
     if(held.body)locate(held)
     held=null
   }
   placed=null;waveUntil=sipUntil=blockedUntil=0;visitor=focus=null
   if(openHand)openHand.visible=false
   for(const h of palms)h.visible=false
   caption(btn,'');caption(actBtn,'');caption(seatBtn,'')
   r.shadowMap.needsUpdate=true
 }
 // Only this path can create a new resting position, whether the action
 // came from a local button or a player we actually saw carry the item.
 function setDown(item,p,a,floor){
   const fx=Math.cos(a),fz=Math.sin(a),reach=item.big?.85:.62
   let x=p.x+fx*reach,z=p.z+fz*reach,y=H(x,z)
   const radius=item.big?item.body.r:.053
   const n=nearest(x,z,floor,null,true)
   const court=ZooPaths.inCourt(x,z,data)
   const table=!item.big&&tables.find(([tx,tz,top])=>Math.hypot(x-tx,z-tz)<.76&&Math.abs(top-floor-.8)<.42)
   if(table){
     const [tx,tz,top]=table
     // Stay clear of the parasol pole and keep the base inside the rim.
     const d=Math.hypot(x-tx,z-tz)
     const f=Math.max(.17,Math.min(d,.64))
     x=tx+(d?(x-tx)/d:-fx)*f;z=tz+(d?(z-tz)/d:-fz)*f;y=top
   }else{
     if(!court&&n.d+radius>n.s.width/2)return false
     if(inside(x,z,data.garden)||data.water.some(([poly])=>inside(x,z,poly)&&!n.s.bridge))return false
     if(!court&&n.s.bridge)y=n.Y
     if(Math.abs(y-floor)>.27)return false
     if(item.big){
       if(!court&&n.s.bridge)return false
       const feet=[H(x+.21,z+.19),H(x-.21,z+.19),H(x+.21,z-.19),H(x-.21,z-.19)]
       if(Math.max(...feet)-Math.min(...feet)>.105)return false
     }
     const test={x,y:z,h:y,rad:radius,vx:0,vy:0,hits:0}
     EarthMotion.contacts(test,trailSolids)
     if(test.hits||occupied(x,z,y,radius)||item.owner&&Math.hypot(cam.position.x-x,cam.position.z-z)<radius+.32)return false
     if(item.big&&ZooCarry.contact(x,z,y,a,trailSolids,null,0,0))return false
   }
   if(!EarthSight.clear(p,{x,y:y+(table?.225:item.big?.48:.07),z},trailSolids,H))return false
   for(const q of props){
     if(q===item)continue
     const a=q.g.position
     if(Math.abs(a.y-y)<.5&&Math.hypot(a.x-x,a.z-z)<radius+(q.big?.29:.055))return false
   }
   const g=item.g
   g.position.set(x,y,z);g.rotation.set(0,item.big?Math.atan2(-fx,-fz):-a,0)
   item.rest.copy(g.position);item.rotation.copy(g.rotation)
   if(item.body)locate(item)
   return true
 }
 function drop(){
   const p=cam.position,a=walker.ang
   if(!setDown(held,p,a,roadHeight)){
     blockedUntil=performance.now()+1100;label();return
   }
   // The grip alone is shared everywhere. Only reproduce a set-down on
   // the patio where the visible table and surface are known to both games.
   placed=SydneyCourt.contains(p.x,p.z,data)?{
     tag:['zd',held.slot,Math.round(p.x*1000),Math.round(p.z*1000),Math.round(Math.atan2(Math.sin(a),Math.cos(a))*1000)].join(':'),
     until:performance.now()+4000
   }:null
   save(held);held=null;blockedUntil=0;invalidate()
 }
 const sipAmount=ms=>Math.sin(Math.PI*Math.max(0,ms)/1150)**2
 const sip=()=>sipAmount(sipUntil-performance.now())
 // Use the existing 40-character presence field. Times are milliseconds
 // remaining, so a missed end packet never leaves a gesture looping.
 function poseTag(){
   const now=performance.now()
   if(held?.big)return 'zh:'+held.slot
   const act=held?'zc:'+Math.max(0,Math.ceil(sipUntil-now)):waveUntil>now?'zw:'+Math.ceil(waveUntil-now):''
   // A seated put-down still carries l=4 in the host packet.
   if(!act&&placed&&now<placed.until)return placed.tag
   return seat&&!seat.chair.fixed?'zs:'+seat.chair.slot+(act?':'+act:''):act
 }
 function waveArm(a,ms){
   if(!a||!(ms>0&&ms<=1650))return
   const t=ms/1650,k=Math.min(1,t*5,(1-t)*5)
   a.sh.rotation.set(0,.57*k,Math.PI+1.19*k)
   a.el.rotation.set(0,k*(.1+.38*Math.sin(t*18)),.18+1.96*k)
 }
 // Borrow the existing item instead of creating a second copy over its
 // original collider. A local hand, occupied seat or earlier claim wins.
 function claim(q,owner){
   if(!q||q===held||q===seat?.chair||q.owner&&q.owner!==owner)return false
   if(!q.owner){borrowed.add(q);q.owner=owner;r.shadowMap.needsUpdate=true}
   q.inUse=true
   return true
 }
 function releasePeers(){
   for(const q of borrowed){
     if(q.inUse){q.inUse=false;continue}
     q.owner=null;borrowed.delete(q)
     q.g.position.copy(q.rest);q.g.rotation.copy(q.rotation)
     if(q.body)locate(q)
     r.shadowMap.needsUpdate=true
   }
 }
 function remoteDrop(tag,o){
   const m=/^zd:(\d{1,2}):(\d{6}):(-?\d{1,5}):(-?\d{1,4})$/.exec(tag)
   if(!m||!o?.model)return
   const q=props[+m[1]],x=+m[2]/1000,z=+m[3]/1000,a=+m[4]/1000
   if(!q||q.owner!==o||q.inUse||!q.lifted||Math.abs(a)>3.142||!SydneyCourt.contains(x,z,data))return
   const pos=o.model.getWorldPosition(right),floor=H(x,z)
   if(Math.hypot(pos.x-x,pos.z-z)>1.9||Math.abs(pos.y-floor)>2||
       Math.hypot(q.g.position.x-x,q.g.position.z-z)>2.25)return
   setDown(q,{x,y:floor+(o.l===4?1.26:1.65),z},a,floor)
 }
 function peerPose(u,tag,age,o){
   if(typeof tag!=='string'||tag.length>40||!(age>=0&&age<9000))return
   if(tag.startsWith('zd:')){remoteDrop(tag,o);return}
   const match=/^(?:zs:(\d{1,2})(?::|$))?(?:(zw|zc|zh):(\d{1,4}))?$/.exec(tag)
   if(!match||!tag||tag.endsWith(':'))return
   const [,slot,kind,value]=match,n=Number(value)
   const seated=slot!=null
   if(seated&&(!o?.model||o.l!==4||kind==='zh'||!props[+slot]?.big))return
   if(kind==='zw'&&n>1650||kind==='zc'&&n>1150||kind==='zh'&&!props[n]?.big)return
   if(seated){
     const q=props[+slot]
     const p=o.model.getWorldPosition(right)
     if(Math.hypot(q.rest.x-p.x,q.rest.z-p.z)<.42&&claim(q,o)){
       q.lifted=false;q.g.position.copy(q.rest);q.g.rotation.copy(q.rotation);locate(q)
     }
   }
   if(kind==='zc'||kind==='zh'){
     const q=kind==='zc'?drinkProp:props[n]
     if(!o?.model||!q||q.big!==(kind==='zh')||!claim(q,o))return
     q.lifted=true
     if(q.body)q.body.active=false
     const drink=kind==='zc'?sipAmount(n-age):0
     poseArms(u,seated,q,drink,0)
     // The host has to align the detailed skeleton before its hands can
     // be sampled. World coordinates also remove the multiplayer offset.
     return (model,a)=>fitItem(q,model,model.getWorldPosition(peerBase),a,drink)
   }
   if(seated)poseArms(u,true,null,0,0)
   if(kind==='zw')waveArm(u.arms?.ra,n-age)
 }
 const peerBase=new THREE.Vector3()
 function pose(u){
   poseArms(u,!!seat,held,sip(),waveUntil-performance.now())
 }
 function poseArms(u,sitting,item,drink,wave){
   if(!u.arms)return
   if(sitting){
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
   if(item?.big){
     for(const arm of [u.arms.la,a]){
       arm.sh.rotation.set(0,0,Math.PI+.923)
       arm.el.rotation.set(0,0,1.422)
     }
   }else if(item){
     const t=drink
     const reach=sitting?.56:.22,bend=sitting?1.66:1.35
     a.sh.rotation.set(0,.12-.01*t,Math.PI+reach+(.53-reach)*t)
     a.el.rotation.set(0,-.66*t,bend+(2.60-bend)*t)
   }else waveArm(a,wave)
 }
 // The detailed avatar uses local +X from the wrist to the middle
 // knuckle and +Y for flexion. Its normal pose pass restores every bone
 // from rest each frame, so these adjustments never build up or leak.
 const targetPalm=new THREE.Quaternion(),parentQ=new THREE.Quaternion()
 const gripAxes=new THREE.Euler(0,0,0,'YZX')
 function graspChair(rig,angle){
   if(!rig?.s.visible)return
   targetPalm.setFromEuler(gripAxes.set(Math.PI,-angle,-.075,'YZX'))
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
 // Orient the fingers along the cup wall. The drink's centre is inside
 // the arc of the fingers, 57 mm in from the palm plane. The forearm and
 // wrist turn together to bring the straw in front of the lips.
 const flex=new THREE.Quaternion(),acrossHand=new THREE.Vector3(0,0,1),palmNormal=new THREE.Vector3(0,1,0)
 const wrap=[1.14,.63,.65,.48,.045],rise=[-.49,-.28,-.16,.035,.22]
 function graspCup(rig,angle,t,out){
   const hand=rig.B.rh
   targetPalm.setFromEuler(gripAxes.set(-Math.PI/2,-angle+.69*t,.035,'YZX'))
   targetPalm.multiply(flex.setFromAxisAngle(palmNormal,-.52*t))
   hand.parent.getWorldQuaternion(parentQ)
   hand.quaternion.copy(parentQ.invert().multiply(targetPalm))
   for(const base of hand.children){
     const i=Number(base.name.slice(-1)),mid=base.children[0]
     if(!base.isBone||!mid?.isBone||wrap[i]==null)continue
     base.quaternion.premultiply(flex.setFromAxisAngle(acrossHand,wrap[i]+t*rise[i]))
     if(i){
       mid.rotateZ(i===4?.46:.56)
       mid.children[0]?.rotateZ(.37)
     }
   }
   hand.updateMatrixWorld(true)
   return hand.getWorldPosition(out).add(tip.set(.066,.057,.003).applyQuaternion(targetPalm))
 }
 function fitItem(item,model,base,angle,drink){
   const {g}=item,fx=Math.cos(angle),fz=Math.sin(angle),human=model?.userData.kind==='swimmer'
   const floor=base.y-(human?1.2:.12)
   g.rotation.set(0,item.big?Math.atan2(-fx,-fz):Math.PI-angle,0)
   if(item.big){
     g.position.set(base.x+fx*ZooCarry.reach,floor+ZooCarry.lift,base.z+fz*ZooCarry.reach)
     graspChair(model?.userData.real,angle)
   }else if(human&&model.userData.arms){
     if(model.userData.real?.s.visible)graspCup(model.userData.real,angle,drink,right)
     else model.userData.arms.ra.el.localToWorld(right.set(.355,0,0))
     g.position.copy(right);g.position.y-=.087
   }else g.position.set(base.x+fx*.6,floor+.7,base.z+fz*.6)
 }
 function carry(model,chase){
   wearHat(model,chase)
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
   if(chase&&model)return fitItem(held,model,model.position,walker.ang,sip())
   const g=held.g,p=cam.position,[fx,fz]=fwd(),t=sip()
   g.rotation.set(0,held.big?Math.atan2(-fx,-fz):Math.PI-walker.ang,0)
   if(held.big){
     // Camera changes cannot move a chair through a wall. The two grips
     // define this same transform on the avatar, including in portrait.
     g.position.set(p.x+fx*ZooCarry.reach,p.y-1.65+ZooCarry.lift,p.z+fz*ZooCarry.reach)
   }else{
     // The straw travels to the mouth while the cup stays upright.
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
 }
 return {build,bench,bowlSeat,tableSeat,use,action,carry,pose,poseTag,peerPose,releasePeers,tap,reset,stand,toggleSeat,move,turn,blocks,
   get seatReady(){return !!chairTarget&&available()&&Number.isFinite(reachable(chairTarget))},
   get seated(){return !!seat},get held(){return held}}
})()
