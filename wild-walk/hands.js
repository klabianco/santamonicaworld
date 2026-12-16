// Hands: pick things up, carry them, and set them down where you like. Walk up to something you can lift and a button
// appears (G on a keyboard). Small things sit in your right hand; a chair is carried in front with both arms. Set
// down puts it on the ground in front of you, or on a table if one is right there. Where you leave things is
// remembered on this device. The first things you can move are the Sydney's Grill patio chairs and a souvenir cup.
var ZooHands=(()=>{
 const KEY='zooHands1',props=[],tables=[],TABLE_TOP=.8
 let held=null,focus=null,btn=null,saved={},blockedUntil=0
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
 const NAMES={chair:'chair',cup:'cup'}
 function prop(id,kind,x,z,a,y){
   const g=group(scene,x,y??H(x,z),z,a);(kind==='chair'?chair:cup)(g);bake(g)
   const p={id,kind,g,big:kind==='chair',moved:false}
   const s=saved[id];if(s){g.position.set(s[0],s[1],s[2]);g.rotation.y=s[3];p.moved=true}
   if(p.big){
     p.body={kind:'circ',r:.29}
     locate(p)
     trailSolids.dynSolids??=[]
     trailSolids.dynSolids.push(p.body)
   }
   props.push(p);return p
 }
 function build(){
   btn=document.getElementById('handBtn');if(btn)btn.onclick=()=>use()
   SydneyCourt.tables.forEach(([x,z],t)=>{
     tables.push([x,z,H(x,z)+TABLE_TOP])
     for(let i=0;i<4;i++){const a=i*Math.PI/2,cx=x+Math.sin(a)*1.09,cz=z+Math.cos(a)*1.09;prop('syd'+t+'c'+i,'chair',cx,cz,a)}
   })
   prop('syd1cup','cup',120.15,-4.2,0,H(120,-4)+TABLE_TOP)
 }
 const fwd=()=>[Math.cos(walker.ang),Math.sin(walker.ang)]
 function look(){
   focus=null
   if(held||!props.length||skyRide||guide.open||gameHost?.menuOpen)return
   const p=cam.position,[fx,fz]=fwd(),feet=p.y-1.65
   let best=Infinity
   for(const q of props){
     const x=q.g.position.x-p.x,z=q.g.position.z-p.z,d=Math.hypot(x,z)
     if(d>1.7||Math.abs(q.g.position.y-feet)>1.3)continue
     const dot=(x*fx+z*fz)/(d||1)
     if(d>.7&&dot<.35)continue
     const score=d*(1.6-dot)*(q.big?1:.45);if(score<best){best=score;focus=q}
   }
 }
 function label(){
   if(!btn)return
   const t=held&&performance.now()<blockedUntil?'Find a clear spot':held?'Set down '+NAMES[held.kind]:focus?'Pick up '+NAMES[focus.kind]:''
   btn.hidden=!t
   if(t&&btn.firstChild.nodeValue!==t)btn.firstChild.nodeValue=t
 }
 function use(){
   if(held){drop();return true}
   if(focus){
     held=focus;focus=null;blockedUntil=0
     if(held.body)held.body.active=false
     if(gameHost)gameHost.hold=held.big?'big':'small'
     label();return true
   }
   return false
 }
 function drop(){
   const p=cam.position,[fx,fz]=fwd(),reach=held.big?.85:.6
   let x=p.x+fx*reach,z=p.z+fz*reach,y=H(x,z)
   if(!current.bridge)y=Math.max(y,roadHeight-.05)
   else y=roadHeight
   if(held.big){
     const test={x,y:z,h:y,rad:held.body.r,vx:0,vy:0,hits:0}
     EarthMotion.contacts(test,trailSolids)
     if(test.hits){blockedUntil=performance.now()+1200;label();return}
   }
   if(!held.big)for(const [tx,tz,top] of tables)if(Math.hypot(x-tx,z-tz)<.75){x=tx+(x-tx)*.5;z=tz+(z-tz)*.5;y=top;break}
   const g=held.g;g.position.set(x,y,z);g.rotation.set(0,held.big?Math.atan2(-fx,-fz):-walker.ang,0)
   if(held.body)locate(held)
   held.moved=true;held=null;if(gameHost)gameHost.hold=null;save();label()
 }
 let _v=null
 // Called each frame after the character is posed, so the held thing follows the hands.
 function carry(model,chase){
   look();label()
   if(!held)return
   _v=_v||new T.Vector3()
   const g=held.g,p=cam.position,[fx,fz]=fwd(),u=model?.userData
   g.rotation.set(0,held.big?Math.atan2(-fx,-fz):-walker.ang,0)
   if(!chase){
     if(held.big){g.position.set(p.x+fx*.95,p.y-1.2,p.z+fz*.95)}
     else{_v.set(.24,-.3,-.55);cam.localToWorld(_v);g.position.copy(_v);g.position.y-=.12}
     return
   }
   if(u&&u.kind==='swimmer'&&u.arms){
     model.updateMatrixWorld(true)
     if(held.big){const a=u.arms.la.el,b=u.arms.ra.el;a.localToWorld(_v.set(.3,0,0));const ax=_v.x,ay=_v.y,az=_v.z;b.localToWorld(_v.set(.3,0,0));g.position.set((ax+_v.x)/2+fx*.12,(ay+_v.y)/2-.62,(az+_v.z)/2+fz*.12)}
     else{u.arms.ra.el.localToWorld(_v.set(.31,0,0));g.position.set(_v.x,_v.y-.09,_v.z)}
     return
   }
   g.position.set(p.x+fx*.6,roadHeight+(held.big?.25:.7),p.z+fz*.6)
 }
 return {build,use,carry,get held(){return held}}
})()
