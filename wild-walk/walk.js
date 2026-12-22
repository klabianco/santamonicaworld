const T=THREE,scene=new T.Scene(),cam=new T.PerspectiveCamera(65,1,.04,190),r=gameHost?.renderer || makeRenderer(),V=T.Vector3,pi=Math.PI,tau=2*pi,S=Math.sin,C=Math.cos
const lookSurface=gameHost?document.createElement('div'):r.domElement
lookSurface.id='look'
document.body.prepend(lookSurface)
function resize(){cam.aspect=innerWidth/innerHeight;cam.fov=cam.aspect<1?78:62;cam.updateProjectionMatrix();if(gameHost)return;r.setPixelRatio(Math.min(devicePixelRatio,1.5));r.setSize(innerWidth,innerHeight)}
onresize=resize;resize()
scene.fog=new T.FogExp2(0xfff3db,.010)
// Only the offline map preview needs its own panorama. The in-game camera
// draws EarthSkip's shared sky, which remains owned by the parent on exit.
const worldSky=gameHost?.sky
let sky=null
const skylight=new T.HemisphereLight(0xe4f1ff,0xcdbb9e,1.98)
scene.add(skylight)
let sun=new T.DirectionalLight(0xfff4e4,4.15);sun.position.set(-32,55,25);scene.add(sun);sun.castShadow=true;Object.assign(sun.shadow.camera,{left:-37,right:37,top:37,bottom:-37,far:130});sun.shadow.mapSize.setScalar(gameHost?.shadowSize||2048);sun.shadow.normalBias=.026;sun.shadow.bias=-.00018;r.shadowMap.enabled=!!r.isWebGLRenderer;scene.add(sun.target);r.shadowMap.type=T.PCFShadowMap;r.shadowMap.autoUpdate=false;r.shadowMap.needsUpdate=true
let seed=38,R=()=>((seed=seed*16807%2147483647)/2147483647),pick=a=>a[Math.floor(R()*a.length)],leaf=['#55852e','#88ae39','#246549','#438238','#99bd46'],rock=['#a58666','#bd9874','#937056'],wood='#824a29',dark='#271e21',milk='#fff5df'
let box=new T.BoxGeometry(),ball=new T.SphereGeometry(1,9,6),round=new T.SphereGeometry(1,18,13),rod=new T.CylinderGeometry(1,1,1,8),cone=new T.CylinderGeometry(.05,1,1,7),parts=[],moving=[]
function group(p,x=0,y=0,z=0,a=0){let g=new T.Group();p.add(g);g.position.set(x,y,z);g.rotation.y=a;return g}
function add(p,g,c,x,y,z,w,h,d){let m=new T.Object3D();p.add(m);m.position.set(x,y,z);m.scale.set(w,h,d);parts.push([m,g,c]);return m}
function B(p,c,x,y,z,w,h=w,d=w,g=ball){return add(p,g,c,x,y,z,w,h,d)}
function Q(p,c,x,y,z,w,h,d){return add(p,box,c,x,y,z,w,h,d)}
function L(p,c,a,b,w,g=rod){let v=new V(...a),t=new V(...b).sub(v);v.addScaledVector(t,.5);let m=add(p,g,c,...v.toArray(),w,t.length(),w);m.quaternion.setFromUnitVectors(new V(0,1,0),t.normalize());return m}
// Preserve source indices. Expanding each triangle to three JS arrays and
// copying them again caused avoidable allocation bursts at tile boundaries.
let tileMaterial
function bake(parent,material){
 if(!parts.length)return
 let nv=0,ni=0
 for(const [,g] of parts){nv+=g.attributes.position.count;ni+=g.index?.count??g.attributes.position.count}
 // THREE checks array types in the renderer's realm. An embedded visit
 // shares the parent renderer, whereas the standalone page uses its own.
 const {Float32Array,Int16Array,Uint8Array,Uint16Array,Uint32Array}=gameHost?window.parent:globalThis
 const ps=new Float32Array(nv*3),ns=cpu?new Float32Array(nv*3):new Int16Array(nv*3)
 const cs=cpu?new Float32Array(nv*3):new Uint8Array(nv*3),indices=nv>=65535?new Uint32Array(ni):new Uint16Array(ni)
 const col=new T.Color(),v=new V(),mat=new T.Matrix4(),nm=new T.Matrix3()
 parent.updateWorldMatrix(true,false)
 const inv=parent.matrixWorld.clone().invert()
 let base=0,index=0
 for(const [m,g,c] of parts){
   m.updateWorldMatrix(true,false)
   if(g===box&&m.parent?.userData.entrance&&m.scale.y>=.6){
     const e=m.matrixWorld.elements,w=m.scale.x/2,d=m.scale.z/2
     EarthMotion.addPackOBB(trailSolids,e[12],e[14],Math.atan2(e[2],e[0]),-w,w,-d,d,e[13]-m.scale.y/2,e[13]+m.scale.y/2)
   }
   mat.multiplyMatrices(inv,m.matrixWorld);nm.getNormalMatrix(mat);col.set(c)
   const attrs=g.attributes,n=attrs.position.count
   const red=cpu?col.r:Math.round(col.r*255),green=cpu?col.g:Math.round(col.g*255),blue=cpu?col.b:Math.round(col.b*255)
   for(let i=0;i<n;i++){
     const at=3*(base+i)
     v.fromBufferAttribute(attrs.position,i).applyMatrix4(mat).toArray(ps,at)
     v.fromBufferAttribute(attrs.normal,i).applyNormalMatrix(nm).multiplyScalar(cpu?1:32767).toArray(ns,at)
     cs[at]=red;cs[at+1]=green;cs[at+2]=blue
   }
   const count=g.index?.count??n
   for(let i=0;i<count;i++)indices[index++]=base+(g.index?g.index.getX(i):i)
   base+=n
   m.removeFromParent()
 }
 parts=[]
 const geo=new T.BufferGeometry()
 geo.setIndex(new T.BufferAttribute(indices,1))
 geo.setAttribute('position',new T.BufferAttribute(ps,3))
 geo.setAttribute('color',new T.BufferAttribute(cs,3,!cpu))
 geo.setAttribute('normal',new T.BufferAttribute(ns,3,!cpu))
 const mesh=new T.Mesh(geo,material||detail(new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})))
 mesh.receiveShadow=mesh.castShadow=true
 parent.add(mesh)
}

function animal(p,i,x,z,s,a){
let g=group(p,x,0,z,a);g.scale.setScalar(s)
let c=['#d7a257',dark,'#908b88',milk,milk,'#997878','#df7b2a','#25262a'][i],b=i===4?dark:c
let head,tail=null
if(i===0){
return giraffeBody(g,x)
}else if(i===1){
B(g,c,0,.56,0,.29,.5,.29);B(g,milk,0,.55,.092,.265,.46,.245);head=group(g,0,.99,.06);B(head,c,0,0,0,.24);L(head,dark,[0,-.04,.12],[0,-.07,.45],.093,cone)
for(let e of [-1,1]){B(g,dark,e*.29,.58,0,.07,.3,.115).rotation.z=e*.4;B(g,'#e49545',e*.13,.076,.13,.1,.066,.19);B(head,milk,e*.178,.02,.13,.045);B(head,dark,e*.19,.025,.156,.033)}
}else if(i===6){
// Sumatran Tiger: golden-orange body, cream underside, black vertical stripes & sweeping striped tail
B(g,'#df7b2a',0,.78,0,.4,.38,1.02,round)
B(g,'#fff1dc',0,.57,.04,.32,.22,.82,round)
for(let k=-3;k<=3;k++)B(g,dark,0,.84,k*.22,.415,.27,.055,round)
for(let e of [-1,1])for(let f of [-1,1]){B(g,'#df7b2a',e*.26,.41,f*.62,.14,.42,.15);B(g,'#fff1dc',e*.26,.1,f*.65,.13,.11,.17);B(g,dark,e*.27,.48,f*.62,.145,.06,.16)}
tail=group(g,0,.78,-.96);L(tail,'#df7b2a',[0,0,0],[0,-.18,-.82],.065);for(let k=1;k<=4;k++)B(tail,dark,0,-.04*k,-.18*k,.07,.07,.05)
head=group(g,0,.96,1.04);B(head,'#df7b2a',0,0,0,.35,.32,.36,round);B(head,'#fff1dc',0,-.09,.24,.24,.17,.19,round);B(head,'#d96c6c',0,-.04,.41,.075,.055,.05)
for(let e of [-1,1]){B(head,'#df7b2a',e*.24,.25,-.04,.1,.11,.08);B(head,'#fff1dc',e*.24,.25,-.09,.06,.06,.05);B(head,dark,e*.22,.08,.26,.042);B(head,dark,e*.26,-.03,.15,.12,.035,.04)}
}else if(i===7){
// Western Lowland Silverback Gorilla: muscular knuckle-walker with broad silver saddle back
B(g,'#25262a',0,.96,0,.56,.52,.66,round)
B(g,'#a2a8ae',0,1.06,-.12,.49,.34,.52,round)
B(g,'#25262a',0,1.16,.38,.52,.42,.38,round)
for(let e of [-1,1]){
  L(g,'#25262a',[e*.48,1.16,.42],[e*.54,.14,.58],.18)
  B(g,'#1b1c20',e*.54,.1,.62,.17,.11,.2)
  L(g,'#25262a',[e*.34,.68,-.44],[e*.36,.12,-.48],.16)
  B(g,'#1b1c20',e*.36,.09,-.44,.15,.1,.22)
}
head=group(g,0,1.44,.62);B(head,'#25262a',0,0,0,.31,.33,.32,round);B(head,'#1b1c20',0,-.05,.2,.24,.22,.22,round);B(head,'#25262a',0,.14,.18,.26,.09,.15)
for(let e of [-1,1]){B(head,'#1b1c20',e*.28,.02,.02,.08,.1,.06);B(head,'#111',e*.1,.04,.36,.032);B(head,'#4b4e54',e*.06,-.07,.39,.03)}
}else{
let h=[0,0,1.68,1,.77,.94][i],w=i===2?.98:i===5?.86:.59
B(g,c,0,h,0,w,h*.72,w*1.52,round)
if(i===4){
 B(g,dark,0,h+.04,.37,w*1.02,h*.79,.33,round)
 for(let side of [-1,1])B(g,dark,side*.34,.62,.46,.25,.45,.285,round)
 B(g,milk,0,.81,-.72,.19,.15,.21)}
if(i===3){B(g,milk,0,.99,.68,.49,.61,.58,round);B(g,milk,0,1.03,-.8,.18,.12,.23)}
for(let e of [-1,1])for(let f of [-1,1]){B(g,b,e*w*.58,h*.5,f*w*.85,w*.34,h*.55,w*.39);B(g,b,e*w*.58,.16,f*w*.85,w*.35,.19,w*.45)}
head=group(g,0,h*1.19,w*1.22);head.scale.setScalar(w);B(head,c,0,0,0,.83,.79,.76,round)
for(let e of [-1,1]){
B(head,b,e*.62,.61,0,i===3?.14:.24,i===3?.16:.25,.185)
if(i===4)B(head,dark,e*.34,.1,.62,.22,.311,.12).rotation.z=e*.45
if(i===2)B(head,c,e*.85,0,-.18,.72,.9,.24)
B(head,dark,e*.35,.14,.69,.09);B(head,milk,e*.35,.166,.78,.019)}
if(i===2){
 let path=new T.CatmullRomCurve3([[0,.26,.43],[0,-.04,.76],[.02,-.69,1.02],[.04,-1.31,1.13],[.16,-1.68,1.32],[.28,-1.71,1.52],[.36,-1.61,1.69]].map(v=>new V(...v)))
 let trunk=new T.TubeGeometry(path,44,1,12,false),pos=trunk.attributes.position
 for(let j=0;j<pos.count;j++){
 let t=Math.floor(j/13)/44,center=path.getPointAt(t),v=new V().fromBufferAttribute(pos,j)
 v.sub(center).multiplyScalar(.315-.212*Math.sqrt(t)+.007*C(t*100)).add(center)
 pos.setXYZ(j,v.x,v.y,v.z)}
 trunk.computeVertexNormals();add(head,trunk,c,0,0,0,1,1,1)
 for(let e of [-1,1]){
 let tusk=new T.CatmullRomCurve3([[e*.34,-.28,.53],[e*.39,-.54,.91],[e*.46,-.65,1.28],[e*.51,-.57,1.53]].map(v=>new V(...v)))
 for(let j=0;j<7;j++)L(head,milk,tusk.getPoint(j/7).toArray(),tusk.getPoint((j+1)/7).toArray(),1,new T.CylinderGeometry(.093*(1-(j+1)/7),.093*(1-j/7),1,8))}}
else if(i===5){B(head,'#b88a81',0,-.29,.69,.85,.51,.67);for(let e of [-1,1])B(head,dark,e*.33,-.03,1.19,.083)}
else{B(head,milk,0,-.17,.66,.39,.32,i===4?.27:.55);B(head,dark,0,-.08,i===4?.91:1.18,.16,.105,.094);L(head,dark,[0,-.1,i===4?.93:1.2],[0,-.285,i===4?.91:1.16],.01)}
}
bake(g);bake(head);if(tail)bake(tail);let phase=R()*6,baseY=g.position.y;moving.push(t=>{
 head.rotation.y=.26*S(t*.85+phase);head.rotation.x=.12+.11*S(t*1.1+phase)
 if(tail)tail.rotation.y=.42*S(t*1.6+phase)
 if(i===1)g.rotation.z=.09*S(t*2.4+phase)
 else if(i===5)g.position.y=baseY+.07*S(t*1.15+phase)
 else g.scale.y=s*(1+.016*S(t*1.4+phase))
});return g}
let yaw=0,pitch=0,id=0,keys={},dx=0,dy=0,drag,joy,px,py
// The parent owns consent, bot filtering and persistence. Only forward
// milestones, never coordinates, key values, or individual pointer events.
let visitSignals
function attachZooVisit(host){
 if(!host?.visitSignal)return
 const sent=new Set(),listeners=new AbortController()
 function emit(event){
   if(event!=='active'){
     if(sent.has(event))return
     sent.add(event)
   }
   try{host.visitSignal(event)}catch{} // telemetry must never stall the renderer
 }
 let foreground=0,active=0,lastFrame=null,activeFrom=0,activeUntil=-Infinity,approach=0
 const paused=()=>document.hidden||guide.open||host.menuOpen
 function intent(e){
   if(!e.isTrusted||paused())return
   if(e.type==='keydown'&&(e.metaKey||e.ctrlKey||e.altKey||!/^(Key[WASDEFGJUMCV]|Arrow(Up|Down|Left|Right)|Space|Home)$/.test(e.code)))return
   if(e.type==='pointermove'&&!e.buttons)return
   if(e.type==='pointerdown'&&e.button!==0)return
   const now=performance.now()
   if(now>activeUntil)activeFrom=now
   activeUntil=now+15000
   emit('input')
 }
 const options={capture:true,passive:true,signal:listeners.signal}
 document.addEventListener('keydown',intent,options)
 // The joystick, jump and run buttons live in the parent dialog.
 for(const target of [document,window.frameElement.parentElement]){
   target.addEventListener('pointerdown',intent,options)
   target.addEventListener('pointermove',intent,options)
 }
 document.addEventListener('visibilitychange',()=>{lastFrame=null;activeUntil=-Infinity},options)
 if(!document.hidden)emit('ready')
 return {
   dispose(){listeners.abort()},
   frame(ms){
     if(!document.hidden&&!sent.has('ready'))emit('ready')
     const start=lastFrame
     lastFrame=paused()?null:ms
     if(start===null||lastFrame===null||ms<=start)return
     foreground+=ms-start
     if(foreground>=60000)emit('60s')
     if(foreground>=300000)emit('5m')
     // Ignore loading, idling and time spent in menus. A trusted control
     // grants at most 15s, even when a slow renderer misses several frames.
     active+=Math.max(0,Math.min(ms,activeUntil)-Math.max(start,activeFrom))
     while(active>=5000){active-=5000;emit('active')}
   },
   arrive(){approach=0},
   step(metres){
     if(!sent.has('input')||document.hidden)return
     approach+=metres
     if(approach>=1.5)emit('move')
   },
   exhibit(){
     if(approach>=1.5&&!paused())emit('exhibit')
   }
 }
}
document.querySelector('#close').onclick=()=>guide.close()
onkeydown=e=>{
 if(e.repeat)return
 if(ZooLifts.active&&!guide.open&&!['KeyM','Escape'].includes(e.code))return
 if(!guide.open&&e.code==='Escape'&&ZooDay.watching){e.preventDefault();ZooDay.leave();return}
 if(!guide.open&&e.code==='KeyT'){e.preventDefault();ZooTours.open();return}
 if(!guide.open&&e.code==='Escape'&&ZooTours.active){e.preventDefault();if(ZooTours.bus)ZooTours.skip();else ZooTours.end();return}
 if(e.code==='Escape' && gameHost && !guide.open){e.preventDefault();gameHost.leave();return}
 if(e.code==='KeyM'){guide.open?guide.close():mapBtn.click();return}
 if(guide.open)return
 if(ZooTours.riding){if(e.code==='KeyE')ZooTours.skip();return}
 if(e.code==='KeyE'&&ZooLifts.use()){e.preventDefault();return}
 if(e.code==='KeyF'&&focusSign){e.preventDefault();showSign(focusSign);return}
 if(e.code==='KeyE'&&ZooDay.interact()){e.preventDefault();return}
 if(e.code==='KeyE'&&!skyRide&&pushGlobe()){e.preventDefault();return}
 if(e.code==='KeyE'&&!skyRide&&window.ZooHands?.toggleSeat()){e.preventDefault();return}
 if(e.code==='KeyE' && (skyRide || nearSkyfari())){e.preventDefault();toggleSkyfari();return}
 if(e.code==='KeyU'&&window.ZooHands?.action()){e.preventDefault();return}
 if(e.code==='KeyG' && !skyRide && window.ZooHands?.use()){e.preventDefault();return}
 if(e.code==='KeyJ' && gameHost && !skyRide){gameHost.jumpKey();return}
 if(e.code==='Space')e.preventDefault()
 if(e.code==='Home'&&gameHost){e.preventDefault();centerView();return}
 if((e.code==='KeyC'||e.code==='KeyV') && gameHost&&!skyRide)viewMode.click()
 keys[e.code]=1
}
onkeyup=e=>delete keys[e.code];onblur=()=>{keys={};reset()}
let cv=lookSurface, goal=null, chaseDistance=4, carryLook=0
const pointers=new Map()
let tap=null,turnDrag=false,manualUntil=0,signTurn=null,signTilt=-.045
function centerView(){
 signTurn=null
 walker.turnTarget=null
 yaw=-walker.ang-pi/2
 pitch=-.09;chaseDistance=4;manualUntil=0
}
// A short tap picks a point on the walking surface. Movement still obeys
// the same trail, gate and obstacle constraints as keyboard movement.
function tapWalk(e){
 if(ZooLifts.active || ZooTours.riding || !data || !tap || Math.hypot(e.clientX-tap.x,e.clientY-tap.y)>7)return
 const ray=new T.Raycaster()
 ray.setFromCamera({x:e.clientX/innerWidth*2-1,y:1-e.clientY/innerHeight*2},cam)
 ray.far=19
 const hit=ray.intersectObjects(ZooSigns.meshes,false)[0]
 const sign=hit?.object.userData.sign
 if(sign&&!skyRide&&inSignRange(sign)&&EarthSight.clear(ray.ray.origin,hit.point,trailSolids,H,sign)){showSign(sign,false,hit.uv);return}
 if(!skyRide&&globeInReach()&&campGlobe.ball&&ray.intersectObject(campGlobe.ball,true).length){pushGlobe();return}
 if(skyRide||window.ZooHands?.tap(ray))return
 const point=pickWalk(ray.ray,roadHeight)
 if(point){goal={x:point.x,z:point.z,stuck:0};return}
 // At the gate the camera looks a little above horizontal. A tap on the
 // distant path can miss the ground entirely. In that narrow band, take
 // a short walk in the tapped direction. Normal collisions still apply.
 const v=ray.ray.direction
 if(v.y>=-.05&&v.y<.205&&e.clientY>=innerHeight*.42){
   goal={x:cam.position.x+v.x*10,z:cam.position.z+v.z*10,stuck:0}
 }
}
function zoomBy(scale){
 if(chase)chaseDistance=Math.min(7,Math.max(2.8,chaseDistance*scale))
}
cv.onwheel=e=>{if(gameHost){e.preventDefault();zoomBy(Math.exp(e.deltaY*.001))}}
cv.onpointerdown=e=>{
 signTurn=null
 drag=e.pointerId;px=e.clientX;py=e.clientY;cv.setPointerCapture(drag)
 pointers.set(drag,[px,py])
 turnDrag=gameHost && chase && pointers.size===1 && EarthMotion.onAvatar(cam,gameHost.model.position,px,py,innerWidth,innerHeight)
 tap=pointers.size===1?{x:px,y:py}:null
}
cv.onpointermove=e=>{
 if(!pointers.has(e.pointerId))return
 if(pointers.size===2){
   const [a,b]=pointers.values(),before=Math.hypot(a[0]-b[0],a[1]-b[1])
   pointers.set(e.pointerId,[e.clientX,e.clientY])
   const [c,d]=pointers.values()
   if(before>0)zoomBy(before/Math.max(1,Math.hypot(c[0]-d[0],c[1]-d[1])))
   tap=null;return
 }
 if(e.pointerId!==drag)return
 pointers.set(drag,[e.clientX,e.clientY])
 if(tap && Math.hypot(e.clientX-tap.x,e.clientY-tap.y)<8)return
 if(tap && Math.abs(e.clientY-tap.y)>Math.abs(e.clientX-tap.x))turnDrag=false
 tap=null
 const angle=EarthMotion.lookDelta(e.clientX-px,innerWidth)
 if(turnDrag){
   goal=null
   walker.turnTarget=(walker.turnTarget??walker.ang)+angle*1.6
 }else{
   yaw-=angle;pitch-=(e.clientY-py)*.003;manualUntil=performance.now()+750
   pitch=Math.max(-1.25,Math.min(chase?.29:1.25,pitch))
 }
 px=e.clientX;py=e.clientY
}
cv.onpointerup=e=>{if(turnDrag&&tap)centerView();else tapWalk(e);tap=null}
cv.onlostpointercapture=e=>{
 pointers.delete(e.pointerId);tap=null
 drag=pointers.keys().next().value
 if(drag!=null)[px,py]=pointers.get(drag)
}
pad.onpointerdown=e=>{joy=e.pointerId;pad.setPointerCapture(joy);pad.onpointermove(e)}
pad.onpointermove=e=>{if(e.pointerId!==joy)return;let b=pad.getBoundingClientRect(),x=e.clientX-b.left-56,y=e.clientY-b.top-56,l=Math.max(34,Math.hypot(x,y));dx=x/l;dy=-y/l;stick.style.transform='translate('+dx*34+'px,'+(-dy*34)+'px)'}
function reset(){signTurn=null;pointers.clear();goal=tap=null;joy=drag=null;dx=dy=0;stick.style.transform=''}
pad.onlostpointercapture=()=>{joy=null;dx=dy=0;stick.style.transform=""}
const mapImage=new Image(),surface=new Image(),cpu=!r.isWebGLRenderer
mapImage.fetchPriority='low'
mapImage.onload=()=>{if(guide.open&&data)paint(atlas,false);if(data)gameHost?.onMapReady?.()}
mapImage.src='aerial.jpg';surface.src='surface.jpg'
let giraffeWalkRoute,data,heights,colors,tex,segments=[],tiles=new Map(),last,walked=0,current,roadHeight,mapTime=0,skyRide=null,entryElev=89
function nearSkyfari(){
 if(!data||!window.SKYFARI||ZooLifts.active||ZooTours.riding||window.ZooHands?.seated)return null
 const {x,z}=cam.position,from=ZooSkyfari.board(data,x,z,roadHeight)
 if(!from||window.ZooHands?.seatReady)return null
 const dir=from===16?1:-1,to=33-from
 return {from,to,dir,side:dir,label:dir===1?'🚡 Ride Skyfari East → West':'🚡 Ride Skyfari West → East'}
}
function arriveSkyfari(i){
 const [x,z]=ZooSkyfari.exit(data,i),[X,Z]=data.paths[i===17?61:35][3][3]
 id=i
 aim(x,z,X,Z,null,-.08)
}
function leaveSkyfari(){
 skyRide=null
 ZooRides.leave()
 if(gameHost){gameHost.model.visible=chase;gameHost.cart(false)}
}
function toggleSkyfari(){
 if(!window.SKYFARI||ZooTours.riding)return
 if(skyRide){
  const dest=skyRide.d>SKYFARI.total*.5?17:16
  const arrived=dest===skyRide.to
  leaveSkyfari()
  return arrived?arriveSkyfari(dest):jump(dest)
 }
 const st=nearSkyfari();if(!st)return
 ZooDay.travel()
 ZooTours.end()
 window.ZooHands?.reset()
 const ticket=ZooRides.board(st.dir>0?'e':'w')
 skyRide={...st,ticket,d:st.dir>0?2:SKYFARI.total-2}
 goal=null;walker.vx=walker.vy=0;tips.style.opacity=0
 yaw=ticket.angle??(st.dir*pi/2-.24);pitch=-.16
 if(gameHost){gameHost.model.visible=false;gameHost.cart(true)}
 updateUI()
}
rideBtn.onclick=()=>{if(!ZooLifts.active&&!ZooLifts.use()&&(skyRide||!pushGlobe()))toggleSkyfari()}
function H(x,z){return EarthMotion.height(heights,1001,901,x+480,z+300,.01)}
const walker={vx:0,vy:0,jumps:0,jumpY:0,jumpV:0}
let nearby=0
const trailSolids={}, indexedBlocks=new WeakSet()
const outerBooths=[]
function indexBooths(){
 // The two inner footprints fall in the open queuing area in the latest photos.
 // Their replacement windows and parasols register their own solids.
 outerBooths.push(...data.booths.filter((p,i)=>i!==2&&i!==3))
}
function perimeter(p,bottom,top){
 for(let i=0;i<p.length;i++){
   const [x,z]=p[i],[u,v]=p[(i+1)%p.length]
   EarthMotion.wall(trailSolids,x,z,u,v,bottom,top)
 }
}
function courtFloor(x,z,h){
 return Spineless.floor(x,z,h)??Bashor.floor(x,z,h)??ZooVenues.floor(x,z,h)??ZooTreetops.floor(x,z,h)??ZooDecks.floor(x,z,h)
}
function pathFloor(n,x,z,court,raised){
 return court??(raised?ZooDecks.underfoot(n.s,x,z,n.Y):H(x,z))
}
// Follow the same level as the walk below the ray. Treating a ramp as
// one horizontal plane sends an uphill tap several metres past the target.
// Sampling must not run contacts, push the avatar or alter its velocity.
function pickWalk(ray,h){
 const point=new V()
 function sample(d){
   const {x,z}=ray.at(d,point),court=courtFloor(x,z,h)
   if(court!=null)return court
   const n=nearest(x,z,h,null,true)
   return pathFloor(n,x,z,court,(n.s.bridge||n.s.level)&&n.d<=n.s.width/2&&Math.abs(n.Y-h)<.6)
 }
 for(let i=1;i<=275;i++){
   const d=i*.2,y=sample(d)
   if(point.y<=y){
     let lo=d-.2,hi=d
     for(let j=0;j<6;j++){
       const mid=(lo+hi)/2,floor=sample(mid)
       if(point.y>floor)lo=mid
       else hi=mid
     }
     return ray.at(hi,point)
   }
   h=y
 }
}
function trailSurface(x,z,h){
 const n=nearest(x,z,h,null,true)
 const court=courtFloor(x,z,h)
 const plaza=court!=null||ZooPaths.inCourt(x,z,data)
 if((x>165&&x<187&&z>210&&z<270&&outerBooths.some(p=>inside(x,z,p)))||Math.hypot(x-214.7,z-246.6)<1.15||inside(x,z,data.garden))return null
 if(!plaza){
   const f=Math.min(1,Math.max(0,n.s.width/2-.32)/(n.d||1))
   x=n.X+(x-n.X)*f;z=n.Z+(z-n.Z)*f
 }
 const raised=(n.s.bridge||n.s.level)&&(!plaza||n.d<=n.s.width/2)
 const ground=pathFloor(n,x,z,court,raised)
 const p={x,y:z,h:walker.jumps?Math.max(ground,walker.jumpY):ground,rad:.32,vx:walker.vx,vy:walker.vy,hits:0}
 EarthMotion.contacts(p,trailSolids)
 if(p.hits){
   walker.vx=p.vx;walker.vy=p.vy
   x=p.x;z=p.y
 }
 return {x,z,h:p.hits?pathFloor(n,x,z,courtFloor(x,z,h),raised):ground,surface:n.s}
}
function walkingSurface(x,z,h){
 const next=trailSurface(x,z,h)
 return window.ZooHands?.held?.big?ZooHands.move(walker,next,trailSurface):next
}
function tile(x,z){
 let a=Math.floor((x+480)/40),b=Math.floor((z+300)/40),key=a+100*b
 if(!tiles.has(key))tiles.set(key,{x:a*40-480,z:b*40-300,objects:[]})
 return tiles.get(key)}
// Fine terrain at the feet, two-metre spacing on distant tiles. Each outer
// edge retains all of its original samples so neighbouring LODs always join.
const farGround=(()=>{
 const a=[]
 for(let y=0;y<40;y+=2)for(let x=0;x<40;x+=2){
   const i=x+y*41
   if(x&&y&&x<38&&y<38){a.push(i,i+82,i+2,i+82,i+84,i+2);continue}
   const ring=[i,...(x===0?[i+41]:[]),i+82,...(y===38?[i+83]:[]),i+84,
     ...(x===38?[i+43]:[]),i+2,...(y===0?[i+1]:[])]
   ring.forEach((v,j)=>a.push(i+42,v,ring[(j+1)%ring.length]))
 }
 return a
})()
function groundLod(t,d){
 if(cpu)return
 const g=t.ground.geometry
 if(d>74&&!gameHost?.explorer?.active)g.setDrawRange(9600,farGround.length)
 else g.setDrawRange(0,9600)
}

// One index layout and one paving material for the whole zoo. Build the
// sampled positions directly instead of making a temporary plane, UVs,
// normals and two large arrays of JS numbers for every streamed tile.
let pavingMaterial
const terrainIndex=(()=>{
 // Use the same array constructors as the WebGL renderer (see bake).
 const {Uint16Array}=gameHost?window.parent:globalThis
 const a=new Uint16Array(9600+farGround.length)
 let k=0
 for(let j=0;j<40;j++)for(let i=0;i<40;i++){
   const p=j*41+i
   a[k++]=p;a[k++]=p+41;a[k++]=p+1
   a[k++]=p+41;a[k++]=p+42;a[k++]=p+1
 }
 a.set(farGround,9600)
 return a
})()
function terrain(t){
 const {Float32Array}=gameHost?window.parent:globalThis
 const g=new T.BufferGeometry(),pos=new Float32Array(41*41*3),uv=new Float32Array(41*41*2)
 let k=0,j=0
 for(let z=t.z;z<=t.z+40;z++)for(let x=t.x;x<=t.x+40;x++){
   pos[k++]=x;pos[k++]=H(x,z);pos[k++]=z
   uv[j++]=(x+480)/1000;uv[j++]=1-(z+300)/900
 }
 g.setAttribute('position',new T.BufferAttribute(pos,3))
 g.setAttribute('uv',new T.BufferAttribute(uv,2))
 // Only the fine grid contributes normals. Each tile owns its GPU
 // attributes so evicting it never invalidates its neighbours.
 g.setIndex(new T.BufferAttribute(terrainIndex.subarray(0,9600),1))
 g.computeVertexNormals()
 if(!cpu)g.setIndex(new T.BufferAttribute(terrainIndex,1))
 pavingMaterial??=cpu?new T.MeshLambertMaterial():paving(new T.MeshStandardMaterial({map:tex,roughness:.9}))
 const m=t.ground=new T.Mesh(g,pavingMaterial)
 m.receiveShadow=true;m.userData.terrain=true;scene.add(m)
 groundLod(t,Math.hypot(cam.position.x-t.x-20,cam.position.z-t.z-20))
}
function block([p,roof,c,open]){
 if(!open)trims(p,roof,c)
 let base=Math.min(...p.map(a=>H(...a)))-.8,shape=new T.Shape(p.map(([x,z])=>new T.Vector2(x,-z)))
 const first=!indexedBlocks.has(p);indexedBlocks.add(p)
 if(first&&!open)perimeter(p,base,roof)
 let geom=new T.ExtrudeGeometry(shape,{depth:open?.42:roof-base,bevelEnabled:false});geom.rotateX(-pi/2);geom.translate(0,open?roof-.42:base,0)
 let col=new T.Color(...c.map(v=>v/255)).convertSRGBToLinear()
 add(scene,geom,col.lerp(new T.Color('#dcc6a2'),.34),0,0,0,1,1,1)
 if(open)for(let j=0;j<p.length-1;j+=3){let [x,z]=p[j];if(nearest(x,z).d>.65){if(first)EarthMotion.addPackSolid(trailSolids,x,z,.19,H(x,z)-.5,roof);L(scene,wood,[x,H(x,z)-.5,z],[x,roof,z],.19)}}
}
const pendingTiles = new Set()
function buildTile(t){
 seed=17001+(t.x+480)*1000+t.z
 terrain(t)
 const first=scene.children.length
 tileActors=t.actors=[];for(let obj of t.objects)obj();tileActors=null
 if(parts.length){
   // Only static tiles share this material. Actors can customize and dispose theirs.
   tileMaterial??=detail(new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}))
   bake(scene,tileMaterial);t.mesh=scene.children.at(-1)
   // Static build helpers are empty after their geometry joins the tile.
   // Remove only the new empty roots. Keep actors and custom scene meshes.
   for(let i=scene.children.length-1;i>=first;i--){
     const root=scene.children[i]
     if(root.isGroup&&!root.children.length)root.removeFromParent()
   }
 }
 r.shadowMap.needsUpdate=true
}
// The trail is surveyed in metres, east along X and south along Z.
// Hosts share sky, sunlight direction and twilight. Keep the existing zoo
// light intensities for its canopy, exhibits and walkable paths.
const lightVector=new V(38,59,-24),canopyTint=new T.Color()
let nextLight=0
function updateZooLight(ms){
 if(!worldSky || (ms<nextLight && !worldSky.dirty))return
 nextLight=ms+10000
 const {day,golden:warm}=worldSky.update(ZooDay.sun||ZooTours.sun)
 lightVector.copy(worldSky.direction).multiplyScalar(72)
 exhibitDay.value=day
 exhibitSun.value.copy(lightVector).normalize()
 sun.position.copy(sun.target.position).add(lightVector)
 // At full daylight the open paths are sunlit while canopy cover
 // retains cool skylight. Leave the twilight and night floors intact.
 sun.intensity=.55+day*3.60
 sun.color.setRGB(.64+day*.36,.73+day*.22-.25*warm,1.-day*.13-.41*warm)
 skylight.intensity=.80+1.18*day
 skylight.color.setRGB(.48+.31*day,.61+.3*day,1.)
 scene.fog.color.setRGB(.049+.78*day+.26*warm,.075+.80*day,.14+.79*day-.11*warm)
 scene.fog.density=.0078
 // The plants have their own light model. Tint them too so the trees don't glow at night.
 canopyTint.setRGB(.15+.85*day,.21+.79*day,.33+.67*day)
 r.shadowMap.needsUpdate=true
}
const tileEye=new V(Infinity,0,Infinity)
let lensDetail=false
function refresh(){
 const p=cam.position,reading=!!gameHost?.explorer?.active
 if(!cpu&&p.distanceToSquared(sun.target.position)>196){
   sun.target.position.copy(p);sun.position.copy(p).add(lightVector);r.shadowMap.needsUpdate=true
 }
 // Walking and collisions are sampled every frame. Only re-evaluate the
 // distant scenery when the eye has moved 25 cm. Pending builds keep
 // running independently on every frame, even at a standstill.
 if(reading===lensDetail&&tileEye.distanceToSquared(p)<.0625)return
 lensDetail=reading
 tileEye.copy(p)
 pendingTiles.clear()
 const range=cpu?94:166
 for(const t of tiles.values()){
   const d2=(p.x-t.x-20)**2+(p.z-t.z-20)**2
   if(d2>211*211&&t.ground){
     if(t.actors){dropActors(t.actors);t.actors=null}
     for(const m of [t.ground,t.mesh])if(m){
       scene.remove(m);m.geometry.dispose()
       if(m.material!==pavingMaterial&&m.material!==tileMaterial)m.material.dispose()
     }
     t.ground=t.mesh=null
   }
   const visible=d2<range*range
   if(visible&&!t.ground){
     if(d2<65*65)buildTile(t)
     else pendingTiles.add(t)
   }
   if(t.ground){
     groundLod(t,Math.sqrt(d2))
     t.ground.visible=visible
     if(t.mesh)t.mesh.visible=visible
   }
 }
}
// Open-ended branches terminate within the crown and trunk.
const trunk=new T.CylinderGeometry(.45,1,1,7,1,true)
const branch=new T.CylinderGeometry(.49,1,1,5,1,true)
function grove(tree){
 const [x,z,h]=tree,crowns=treeCrowns.get(tree)
 const y=H(x,z),w=Math.min(.39,h*.018)
 if(crowns[0]?.[5]>=4){
   // Palm fronds spring from one bud. The last leaf bases cluster
   // around the crownshaft, with no hardwood forks on the stem.
   const top=crowns[0][1]-y
   add(scene,trunk,'#877258',x,y+top*.5-.19,z,w,top+.42,w)
   for(let i=0;i<5;i++){
     const radius=w*(.62+i*.074)
     add(scene,trunk,i%2?'#755831':'#675137',x,y+top-w*(3-i*.68),z,radius,w*1.09,radius)
   }
   return
 }
 let top=h*.78
 if(crowns.length)top=Math.min(top,Math.max(...crowns.map(([,v,,,height])=>v-y+height*.17)))
 add(scene,trunk,'#685443',x,y+top*.5-.21,z,w,top+.42,w)
 if(h>5)for(let i=0;i<crowns.length;i++){
 const [u,v,b]=crowns[i],t=Math.atan2(b-z,u-x),reach=Math.hypot(b-z,u-x)
 const fork=[x,y+h*(.4+.046*i),z],tip=[u,v,b]
 if(h<8){L(scene,'#685443',fork,tip,w*.38,branch);continue}
 const elbow=[x+C(t-.31)*reach*.72,y+h*.58,z+S(t-.31)*reach*.72]
 L(scene,'#685443',fork,elbow,w*.54,branch)
 L(scene,'#685443',elbow,tip,w*.33,branch)
 L(scene,'#685443',elbow,[tip[0]+S(t)*reach*.66,tip[1]-.17,tip[2]-C(t)*reach*.66],w*.21,branch)
 }}
function pathways(){
 Bashor.grade()
 ZooDecks.connect(data.paths)
 ZooLevels.connect(data)
 const decks=[]
 for(const [id,[name,width,bridge,p]] of data.paths.entries()){
   const level=ZooLevels.profile(id,p),deck=bridge&&(!level||level.legs.length<p.length-1)?ZooDecks.profile(id,p):null
   const group=[]
   for(let i=1;i<p.length;i++){
     const [x,z]=p[i-1],[u,v]=p[i],a=u-x,b=v-z,l=Math.hypot(a,b)
     if(l<.001)continue
     // Some ways continue on the ground after their last stair flight.
     const flight=level?.legs[i-1]?level:null
     const y=(flight||deck)?.y
     const y0=flight||deck?y[i-1]:H(x,z),y1=flight||deck?y[i]:H(u,v)
     const s={id,level:flight,deck,index:i-1,name,width,bridge,x,z,a,b,l,y0,y1,
       minX:Math.min(x,u),maxX:Math.max(x,u),minZ:Math.min(z,v),maxZ:Math.max(z,v)}
     segments.push(s);group.push(s)
   }
   if(level){ZooLevels.build(level);bake(scene)}
   if(deck)decks.push(group)
 }
 indexTrails()
 ZooGrades.clearDeck(segments,heights)
 // Build after indexing all the branches. A rail can now stop at a
 // junction even when its connecting path comes later in the map.
 for(const group of decks){ZooDecks.build(group);bake(scene)}
 ZooSkyfari.station(false);ZooSkyfari.station(true)
 ZooTreetops.build();bake(scene)
 ZooMonkey.build();bake(scene)
 ZooLifts.build()
}
function surfaceY(s,f){
 if(s.level)return ZooLevels.height(s,f)
 if(s.deck)return s.y0+(s.y1-s.y0)*f
 return H(s.x+s.a*f,s.z+s.b*f)
}
// Several map ways finish exactly on a facade. A wall contact at the
// centre of the wall can push the visitor to either side. Start a step
// outside on the original approach, even before its building tile loads.
function approachDoor(n){
 const {s,X,Z}=n,p=data.paths[s.id][3]
 for(const first of [false,true]){
   if(s.index!==(first?0:p.length-2))continue
   const [x,z]=first?p[0]:p.at(-1),back=Math.min(1.12,s.l*.92)
   if(Math.hypot(x-X,z-Z)>=back)continue
   if(!data.blocks.some(([ring,,,open])=>!open&&ring.some(([u,v])=>u===x&&v===z)))continue
   if(segments.some(v=>v.id!==s.id&&(v.x===x&&v.z===z||v.x+v.a===x&&v.z+v.b===z)))continue
   const t=first?back/s.l:1-back/s.l
   return {s,X:s.x+t*s.a,Y:surfaceY(s,t),Z:s.z+t*s.b}
 }
 return n
}
// A new habitat can ask thousands of clearance questions when a tile
// loads. Index expanded segment bounds in original order to preserve ties.
const trailCells=new Map(),cellSize=12,localRange=12
function indexTrails(){
 trailCells.clear()
 for(const s of segments){
   const margin=localRange+s.width/2
   const right=Math.floor((s.maxX+margin)/cellSize),bottom=Math.floor((s.maxZ+margin)/cellSize)
   for(let i=Math.floor((s.minX-margin)/cellSize);i<=right;i++){
     for(let j=Math.floor((s.minZ-margin)/cellSize);j<=bottom;j++){
       const key=i+','+j
       let cell=trailCells.get(key)
       if(!cell)trailCells.set(key,cell=[])
       cell.push(s)
     }
   }
 }
}
function inside(x,z,p){
 let v=false
 for(let i=0,j=p.length-1;i<p.length;j=i++){
 let [a,b]=p[i],[c,d]=p[j]
 if((b>z)!=(d>z)&&x<(c-a)*(z-b)/(d-b)+a)v=!v}
 return v}
// Reject distant segments before projection and interpolation. A segment's
// endpoint bounding box provides a conservative lower bound for every score.
function nearest(x,z,y,preferred,walking=false,all=false,publicOnly=false){
 const candidates=all?segments:trailCells.get(Math.floor(x/cellSize)+','+Math.floor(z/cellSize))||segments
 let best=Infinity,hit
 for(const s of candidates){
 if(publicOnly&&!ZooPaths.mapped(s.id,data))continue
 // At a fork, compare distance to the usable edge of each path. A narrower
 // spur may have a closer centreline yet push the walker off a wide trail.
 const radius=walking?Math.max(0,s.width/2-.32):0,reach=best+radius
 if(x<s.minX-reach||x>s.maxX+reach||z<s.minZ-reach||z>s.maxZ+reach)continue
 let f=Math.min(1,Math.max(0,((x-s.x)*s.a+(z-s.z)*s.b)/(s.l*s.l))),X=s.x+f*s.a,Z=s.z+f*s.b,d=Math.hypot(X-x,Z-z)
 if(d>reach)continue
 const Y=surfaceY(s,f)
 let score=Math.max(0,d-radius)+(y==null?0:Math.max(0,Math.abs(Y-y)-.28)*1.8)+(preferred&&s.name!==preferred?8:0)
 if(score<best||score===best&&d<hit.d){best=score;hit={s,X,Y,Z,d}}}
 // Omitted paths are more than localRange from the usable edge. Height
 // and name penalties are nonnegative. If neither proves the local result
 // is best, do the full search (e.g. on a high bridge or beyond the map).
 if(candidates!==segments&&best>=localRange)return nearest(x,z,y,preferred,walking,true,publicOnly)
 return hit}
function visitorPath(x,z,preferred){
 const n=nearest(x,z,null,preferred,false,false,true)
 let gate=visitorLimit(n.s.id)
 if(!gate)return n
 // A pin, saved destination or map tap can be beyond a gate even when
 // the rendered line ends outside. Keep room to see the whole sign.
 const d=g=>Math.hypot(n.X-g.x,n.Z-g.z)
 const back=gate.screen?2.4:1
 if(n.s.index+1<gate.i&&d(gate)>=back)return n
 if(n.s.index+1===gate.i&&(n.X-gate.x)*gate.uz-(n.Z-gate.z)*gate.ux>=back)return n
 if(gate.lower&&d(gate.lower)<d(gate))gate=visitorLimit(9)
 const point=nearest(gate.x+gate.uz*back,gate.z-gate.ux*back)
 return {...point,gate}
}
// Quick travel faces a habitat from a public trail at normal eye height.
// Each record gives the trail point, subject and initial pitch in radians.
// Install after the walking tour has captured its original sign waypoint.
// Moving animals remain free to leave the frame.
function habitatArrivals(stops){
 const views={
   'Giraffe':[[52.13,66.71],[58.5,76],0.11],
   'Elephant':[[-221.93,64.26],[-209,60],0.025],
   'Polar Bear Plunge':[[-343.21,348.84],[-337.13,345.33],.096],
   'African Penguin':[[-96.87,122.62],[-106.9,120.65],0.015],
   'Tiger':[[-4.12,398.7],[11.85,388],0.015],
   'Koala':[[84.88,-24.93],[81.84,-28.3],0.045],
   'Eagle Trail':[[-294.6,434.32],[-293.5,424.6],0.345],
   'Scripps Aviary':[[-0.26,338.75],[-2.6,337.8],-0.12],
   'Gorilla Building':[[-33,328.05],[-37.65,319.5],-0.075],
   'Africa Rocks':[[77.02,-86.64],[69.8,-88.45],-0.1],
   'Asian Leopards':[[-194.7,335.71],[-197.28,330.42],-0.06],
   'Sun Bear Forest':[[-36.92,177.15],[-39.6,168.7],-0.025],
   'Okapi':[[-65.95,404.2],[-66.1,397.6],0.1],
   'Grizzly Bear':[[102.53,115.63],[98.7,111.9],0.11],
   'Cheetah':[[16.92,43.14],[14,34.7],-0.09]
 }
 for(const stop of stops){
   const view=views[stop[0]]
   if(view)stop.splice(1,3,...view)
 }
}
let spawnCheck=false
function separateSpawn(){
 if(!spawnCheck||!gameHost?.hydrated)return
 if(gameHost.explorer?.active||walker.jumps||window.ZooHands?.seated||skyRide||ZooLifts.active){spawnCheck=false;return}
 const p=cam.position
 // Two clients may arrive between presence updates and both choose the
 // same fallback. Recheck once on the next update, before anyone walks.
 if(spawnCheck===true){
   spawnCheck=performance.now()+900
   if(!gameHost.occupied(p.x,p.z,undefined,roadHeight))return
 }else{
   if(performance.now()<spawnCheck)return
   spawnCheck=false
   if(!gameHost.sharesSpawn?.(p.x,p.z,roadHeight))return
 }
 const offset=gameHost.spawnAngle||0,station=ZooSkyfari.board(data,p.x,p.z,roadHeight)
 // A clear endpoint can be behind a window, bench or queue divider.
 // Test the entire short walk on the same floor, including low curbs.
 function reachable(n){
   if(!EarthSight.clear({x:p.x,z:p.z,y:roadHeight+.7},{x:n.x,z:n.z,y:n.h+.7},trailSolids))return false
   const dx=n.x-p.x,dz=n.z-p.z,steps=Math.ceil(Math.hypot(dx,dz)/.18)
   let h=roadHeight
   for(let i=1;i<=steps;i++){
     const x=p.x+dx*i/steps,z=p.z+dz*i/steps,q=trailSurface(x,z,h)
     if(!q||Math.hypot(q.x-x,q.z-z)>.025||Math.abs(q.h-h)>.26)return false
     h=q.h
   }
   return Math.abs(h-n.h)<.05
 }
 // In a narrow space accept a shorter separation before giving up.
 for(const radius of [1.9,1.2])for(let i=0;i<12;i++){
   const a=yaw+offset+i*pi/6
   const n=trailSurface(p.x+radius*C(a),p.z-radius*S(a),roadHeight)
   if(!n||Math.abs(n.h-roadHeight)>.5||gameHost.occupied(n.x,n.z,radius===1.9?undefined:1,n.h))continue
   // Stay in the boarding lane. At East the outer edge of the wider
   // apron is close enough to a bench for Sit to take the action key.
   if(station&&(nearest(n.x,n.z).d>.65||ZooSkyfari.board(data,n.x,n.z,n.h)!==station))continue
   if(!reachable(n))continue
   p.set(n.x,n.h+1.65,n.z);roadHeight=n.h;current=n.surface
   return
 }
}
function aim(x,z,X,Z,pref,tilt,publicCourt=false){
 ZooLifts.cancel()
 VisitGuide.interrupt()
 gameHost?.explorer?.close()
 ZooDay.travel()
 ZooTours.travel()
 // Map and phone jumps end the entrance lesson without faking a walk.
 if(entryCue)endEntryCue()
 visitSignals?.arrive()
 window.ZooHands?.reset();carryLook=0
 if(skyRide)leaveSkyfari()
 signTurn=null
 walker.jumps=walker.jumpV=walker.jumpY=0
 spawnCheck=!!gameHost
 goal=null;walker.vx=walker.vy=0
 let n=Bashor.arrival(visitorPath(x,z,pref))
 if(n.gate){
   X=n.gate.x;Z=n.gate.z
   if(n.gate.screen)tilt=Math.atan2(H(X,Z)+1.32-n.Y-1.65,Math.hypot(n.X-X,n.Z-Z))
 }
 // A planned patio destination can be on a walkable apron between
 // centerlines. Use the normal collision resolver for that last step.
 if(!n.gate&&publicCourt&&ZooPaths.inCourt(x,z,data)){
   const foot=trailSurface(x,z,Spineless.floor(x,z)??H(x,z))
   if(foot)n={s:foot.surface,X:foot.x,Y:foot.h,Z:foot.z}
 }else n=approachDoor(n)
 current=n.s;roadHeight=n.Y;cam.position.set(n.X,n.Y+1.65,n.Z)
 yaw=Math.atan2(n.X-X,n.Z-Z);walker.ang=-yaw-pi/2;walker.turnTarget=null;chaseDistance=4;pitch=tilt??(x===184.6?.225:x===-99.53?.21:x===185.4?.165:x===232?.14:x===9.09?.16:-.09);guide.close();refresh();updateUI()}
function startAtView(key){
 // Permit named public views only. A map link never supplies coordinates,
 // a height or a way to enter a protected area.
 if(!key||!Object.hasOwn(ZooViewpoints,key))return false
 const [x,z,u,v,tilt]=ZooViewpoints[key]
 aim(x,z,u,v,null,tilt,true)
 id=closestStop(cam.position).k
 return true
}
function jump(i){
 if(i===0&&gameHost){
   chase=false
   document.getElementById('viewMode').setAttribute('aria-pressed','false')
 }
 const [name,[x,z],[X,Z],tilt]=data.stops[i]
 id=i;aim(x,z,X,Z,name.includes('Bridge')||name==='Eagle Trail'?name:null,tilt)}
function line(ctx,p){ctx.beginPath();p.forEach(([x,z],i)=>ctx[i?'lineTo':'moveTo'](x,z));ctx.stroke()}
function paint(el,zoom){
 let c=el.getContext('2d'),{x,z}=cam.position;c.save()
 if(zoom){c.translate(140,140);c.scale(2.15,2.15);c.translate(-x,-z)}else c.translate(480,300)
 if(mapImage.naturalWidth)c.drawImage(mapImage,-480,-300,1000,900);else c.drawImage(surface,-480,-300,1000,900);c.fillStyle='#002d2833';c.fillRect(-480,-300,1000,900)
 c.strokeStyle='#d9f6ac';c.lineWidth=2;line(c,data.boundary)
 for(const [i,[n,w,b,p]] of data.paths.entries()){
   if(!ZooPaths.mapped(i,data))continue
   c.lineWidth=zoom?1.65:2.6;c.strokeStyle=b?'#ffb447':'#fff6d8'
   const gate=visitorLimit(i)
   if(!gate)line(c,p)
   else if(gate.i)line(c,[...p.slice(0,gate.i),[gate.x,gate.z]])
 }
 if(data.tram?.length>1){c.save();c.strokeStyle='#38bdf8';c.lineWidth=zoom?2.2:3.6;c.setLineDash([10,7]);line(c,data.tram.map(([tx,tz])=>[tx,tz]));c.restore()}
 if(!zoom&&!VisitGuide.trail(c))UrbanJungle.map(c,giraffeWalkRoute,x,z)
 paintSigns(c,zoom)
 c.save();c.translate(x,z);c.rotate(-yaw);if(zoom)c.scale(.55,.55);c.fillStyle='#ff713f';c.strokeStyle='white';c.lineWidth=3;c.beginPath();c.moveTo(0,-22);c.lineTo(-12,13);c.lineTo(0,8);c.lineTo(12,13);c.closePath();c.fill();c.stroke();c.restore();c.restore()
 if(!zoom){c.fillStyle='white';c.font='bold 22px Arial';c.fillText('↑ N',28,42);c.fillText('100 m',30,851);c.fillRect(30,860,100,5)}}
// The numbered red locations on the zoo's map are junctions. The game's
// quick-travel stops remain separate and can still be selected by name.
const mapPins=[]
function paintSigns(c,zoom){
 if(zoom)return
 mapPins.length=0
 const offsets={1:[-23,0],2:[30,-1],3:[-28,18],4:[-29,-25],5:[39,-16],6:[38,-4],
   8:[45,23],9:[29,5],10:[25,-3],11:[13,25],13:[26,17],14:[31,10],15:[10,22],
   16:[-8,39],17:[-35,0],18:[-2,-42],19:[-34,-11],20:[-16,-38]}
 const pins=ZooSigns.posts.filter(s=>s.id).map(post=>{
   const [dx,dz]=offsets[post.id]
   return {x:post.x+dx,z:post.z+dz,post}
 })
 c.save()
 for(const {x,z,post} of pins){
   c.strokeStyle='#fff9ec';c.lineWidth=3
   line(c,[[x,z],[post.x,post.z]])
 }
 // Name a few widely separated landmarks, keeping the trails visible.
 c.textAlign='center';c.textBaseline='middle'
 const names={0:'Entrance',3:'Panda Ridge',4:'Giraffes',5:'Elephants',6:'Polar bears',8:'Tigers',9:'Koalas'}
 const shifts={0:[125,0],3:[94,9],4:[-19,34],5:[-82,0],6:[-47,-40],8:[61,10],9:[-63,-10]}
 data.stops.forEach(([title,[x,z]],i)=>{
   c.fillStyle='#174d40';c.strokeStyle='#fffdf0';c.lineWidth=3
   c.beginPath();c.arc(x,z,9,0,tau);c.fill();c.stroke()
   mapPins.push({x,z,i,r:15})
   if(!names[i])return
   const [dx,dz]=shifts[i],u=x+dx,v=z+dz
   c.font='bold 21px Arial'
   const w=c.measureText(names[i]).width+19
   c.fillStyle='#123b32';c.beginPath();c.roundRect(u-w/2,v-16,w,32,8);c.fill()
   c.fillStyle='#fffefa';c.fillText(names[i],u,v+1)
   mapPins.push({x:u,z:v,i,w})
 })
 for(const pin of pins){
   const {x,z,post}=pin
   c.fillStyle='#be2245';c.strokeStyle='#fffdf3';c.lineWidth=3
   c.beginPath();c.arc(x,z,19,0,tau);c.fill();c.stroke()
   c.fillStyle='white';c.font='bold 23px Arial';c.fillText(post.id,x,z+1)
   mapPins.push({...pin,r:22})
 }
 c.restore()
}
let focusSign=null
const signHint=document.getElementById('readSign')
const signCard=document.getElementById('signCard')
// The player stays at the eye while the chase camera moves behind them.
// Use the actual rendered projection for both the prompt and the tap ray.
const signEye=new V(),signPoint=new V(),projected=new V()
function inSignRange(p){
 const {x,z}=cam.position
 return Math.hypot(p.x-x,p.z-z)<=(p.range??18)&&Math.abs(H(p.x,p.z)-roadHeight)<=3
}
function lookForSign(){
 focusSign=null
 if(!guide.open&&!gameHost?.menuOpen&&!skyRide){
   let best=Infinity
   signEye.setFromMatrixPosition(cam.matrixWorld)
   for(const p of ZooSigns.readable){
     if(!inSignRange(p))continue
     const dx=signEye.x-p.x,dz=signEye.z-p.z
     if(p.angle!=null&&dx*S(p.angle)+dz*C(p.angle)<=.1)continue
     const dist=Math.hypot(dx,dz),base=H(p.x,p.z)
     function consider(x,h,z){
       signPoint.set(x,base+h,z)
       const score=EarthSight.score(projected.copy(signPoint).project(cam),dist)
       if(score<best&&EarthSight.clear(signEye,signPoint,trailSolids,H,p)){best=score;focusSign=p}
     }
     if(p.title||p===ZooSigns.directory){
       consider(p.x,p.readHeight??(p.angle==null?1.27:1.66),p.z)
     }else{
       // A close viewer can still see a low plate or a blade when the
       // tall red number is beyond the top of the phone screen.
       if(p.id){consider(p.x,1.43,p.z);consider(p.x,3.95,p.z)}
       for(const arm of p.arms){
         const a=arm.deg*pi/180
         consider(p.x+.78*S(a),3.34-.1335*arm.labels.length,p.z-.78*C(a))
       }
     }
   }
 }
 signHint.hidden=!focusSign
 if(focusSign){
   const name=focusSign===ZooSigns.directory?'Zoo map':focusSign.id?'Read sign '+focusSign.id:focusSign.title||'Treetops Way'
   if(signHint.firstChild.nodeValue!==name)signHint.firstChild.nodeValue=name
 }
}
function openGuideCard(){
 keys={};reset()
 signCard.replaceChildren()
 const element=(tag,text,className,root=signCard)=>{
   const n=document.createElement(tag);n.textContent=text;n.className=className;root.append(n);return n
 }
 guide.classList.add('reading')
 if(!guide.open){gameHost?.guide(true);guide.showModal()}
 guide.scrollTop=0
 signHint.hidden=true
 document.getElementById('close').focus({preventScroll:true})
 return element
}
function showSign(p,fromMap=false,uv){
 if(!p||p===ZooSigns.directory){mapBtn.click();return}
 const element=openGuideCard()
 const top=element('h2','','signHeading')
 if(p.id)element('span',p.id,'signDisc',top)
 element('span',p.id?'Map location '+p.id:p.title||'Treetops Way','',top)
 if(p.read)p.read(element,uv)
 else describeDirections(p,fromMap,element)
 element('button',fromMap?'Back to map':'Open zoo map','signMap').onclick=()=>mapBtn.click()
}
function faceDirection(deg,tilt=-.045){
 VisitGuide.pause()
 signTilt=tilt
 walker.vx=walker.vy=0
 walker.turnTarget=null
 signTurn=-deg*pi/180
 guide.close()
}
function describeDirections(p,fromMap,element){
 element('p',fromMap?'Bearings on the north-up map':'Tap an arrow to turn in place.','signNote')
 const dirs=['North','Northeast','East','Southeast','South','Southwest','West','Northwest']
 for(const {deg,street,labels} of p.arms){
   if(!labels.length)continue
   const relative=ZooSigns.relative(deg,fromMap?0:yaw)
   const section=element('div','','signGroup')
   const control=fromMap?section:element('button','','signFace',section)
   if(!fromMap){
     control.setAttribute('aria-label','Face '+labels.join(', '))
     control.onclick=()=>faceDirection(deg)
   }
   const arrow=element('span','↑','signArrow',control)
   arrow.style.transform='rotate('+relative+'deg)'
   const rows=element('div','','signRows',section)
   const label=fromMap?dirs[Math.round(deg/45)%8]:['Ahead','Bear right','Right','Back right','Behind','Back left','Left','Bear left'][(Math.round(relative/45)+8)%8]
   element('b',label,'signHeadingLabel',rows)
   for(const s of street?[street,...labels]:labels){
     const chip=element('span',s,'signStrip',rows)
     const bg=ZooSigns.ink(s,s===street,p.id)
     chip.style.background=bg;chip.style.color=ZooSigns.light(bg)?'#162433':'white'
   }
 }
 const tip=UrbanJungle.signTip(p.id??p.source)
 if(tip)element('p','Giraffe walk · '+tip,'routeTip')
 let note='Based on 2026 walking footage.'
 if(p.source==='sweets')note='2024 footage. Only the street name was visible on the opposite arm.'
 if(p.source==='plaza')note='2024 footage. The left arm is partly hidden. Zoo Exit and Skyfari are estimates.'
 if(p.source==='welcome')note='Directions from 2024 and 2026 footage. Map redrawn for Earthskip.'
 if(p.source==='map')note='Directions reconstructed from the zoo map.'
 if(p.source==='sandwich')note='2026 footage. The partially hidden Outback label is inferred.'
 if(p.source==='kopje')note='The post is visible beside the restrooms in the walkthrough. The labels are estimated from an older photo.'
 if(['archive','center','polar'].includes(p.source))note='Based on an older photograph. Signs may have changed.'
 element('p',note+' Placement estimated.','signNote')
}
signHint.onclick=()=>showSign(focusSign)


const ZOO_ZONES=[['Entrance Plaza',150,260,45],['Reptile Walk',150,335,35],['Lost Forest',-40,385,85],['Asian Passage',-130,280,45],['Asian Passage',-196,334,22],['Northern Frontier',-340,345,55],['Elephant Odyssey',-200,120,85],['Africa Rocks',50,-110,100],['Outback',90,-20,35],['Urban Jungle',40,60,60],['Asian Passage',-40,170,40],['Wildlife Explorers Basecamp',215,450,55],['Lost Forest',-100,325,32],['Lost Forest',-15,225,30]]
const STOP_AREA={0:'Entrance Plaza',15:'Entrance Plaza',1:'Entrance Plaza',3:'Asian Passage',19:'Asian Passage',20:'Asian Passage',2:'Asian Passage',4:'Urban Jungle',5:'Elephant Odyssey',6:'Northern Frontier',7:'Africa Rocks',8:'Lost Forest',9:'Outback',11:'Reptile Walk',12:'Lost Forest',13:'Lost Forest',14:'Lost Forest',18:'Africa Rocks',21:'Lost Forest',23:'Urban Jungle',24:'Wildlife Explorers Basecamp',25:'Africa Rocks'}
function zoneName(x,z){let best='Zoo trails',f=1;for(const [n,cx,cz,r] of ZOO_ZONES){const q=Math.hypot(x-cx,z-cz)/r;if(q<f){f=q;best=n}}
 if(f<1)return best
 let near=60,k=-1,area=null;data.stops.forEach(([,[sx,sz]],i)=>{const d=Math.hypot(x-sx,z-sz);if(d<near&&STOP_AREA[i]){near=d;k=i;area=STOP_AREA[i]}})
 for(const [n,ax,az] of AREA_ANCHORS){const d=Math.hypot(x-ax,z-az);if(d<near){near=d;area=n}}
 return area||best}
const AREA_ANCHORS=[['Elephant Odyssey',-97.7,-64.1],['Asian Passage',-96.8,186.4],['Asian Passage',-89.8,213],['Elephant Odyssey',-166,204],['Africa Rocks',-107,65.2],['Northern Frontier',-365.5,329.7],['Lost Forest',-163,401],['Elephant Odyssey',-142.9,-88.5],['Elephant Odyssey',-201.2,172.2],['Elephant Odyssey',-215,142.1],['Elephant Odyssey',-211.4,-35.5],['Elephant Odyssey',-61.6,-188.3],['Elephant Odyssey',-98.1,-140.7],['Africa Rocks',22.6,-28],['Africa Rocks',53.7,-82.9],['Outback',178.5,-7.9],['Outback',185,5],['Outback',94.9,-32.8],['Urban Jungle',19.8,96.5],['Urban Jungle',-29.7,104.3],['Lost Forest',-64.4,353.6],['Lost Forest',-12.4,262.4],['Asian Passage',-136.3,279.8],['Northern Frontier',-373.4,309.7],['Lost Forest',-93.7,311.1],['Northern Frontier',-292,264.4]]
let entryCue=null
const entrySeen='smw.zoo.entry.v1'
function startEntryCue(){
 if(!gameHost||gameHost.benchmark)return
 try{if(localStorage.getItem(entrySeen))return}catch{}
 const [, [sx,sz], [gx,gz]]=data.stops[0]
 const len=Math.hypot(gx-sx,gz-sz)
 const card=document.getElementById('entryCue')
 const controls=document.getElementById('entryControls')
 controls.textContent=matchMedia('(pointer:coarse)').matches?'Tap the path to walk · Swipe to look':'Hold W to walk · Drag to look'
 entryCue={card,controls,gx,gz,dx:(gx-sx)/len,dz:(gz-sz)/len,left:60,inside:false}
 document.getElementById('entryClose').onclick=endEntryCue
 document.getElementById('entryLagoon').onclick=e=>{
   // The visitor walked through the gate and chose the first exhibit.
   if(e.isTrusted)visitSignals?.exhibit()
   jump(1)
 }
 updateEntryCue()
}
function rememberEntry(){try{localStorage.setItem(entrySeen,'1')}catch{}}
function endEntryCue(){
 entryCue.card.hidden=true
 entryCue=null
 rememberEntry()
}
function updateEntryCue(){
 const e=entryCue
 const {x,z}=cam.position
 // Project onto the entrance axis. The scanners sit 8.24 m behind
 // the facade. Walking around the plaza cannot finish the lesson.
 const depth=(x-e.gx)*e.dx+(z-e.gz)*e.dz
 const side=Math.abs((x-e.gx)*e.dz-(z-e.gz)*e.dx)
 if(!e.inside&&depth>=9&&side<6){
   e.inside=true;e.left=12
   rememberEntry()
   document.getElementById('entryTitle').textContent='You’re inside!'
   document.getElementById('entryDistance').hidden=e.controls.hidden=true
   document.getElementById('entryLagoon').hidden=false
 }else if(!e.inside){
   const distance=document.getElementById('entryDistance')
   const text=Math.ceil(Math.hypot(9-depth,Math.max(0,side-5)))+' m'
   if(distance.textContent!==text)distance.textContent=text
 }
 e.card.hidden=!!(!rideBtn.hidden||document.querySelector('#handActions button:not([hidden])'))
 e.card.classList.toggle('aboveSign',!!focusSign)
}
function closestStop(p){
 let near=Infinity,k=0
 data.stops.forEach(([, [x,z]],i)=>{const d=Math.hypot(x-p.x,z-p.z);if(d<near){near=d;k=i}})
 return {near,k}
}
function publicPlace(id,x,z){
   if(id===149)return 'Zoo Exit'
   if(id===24||id===40||id===41)return 'Terrace Lagoon'
   if(id===21&&z>168&&z<226)return 'Front Street'
   if(id===153&&x>130.6)return 'Rondavel approach'
   if(id===152&&x>130.6)return 'Restrooms'
   if(id>=133&&id<=137||id===139)return 'Reptile Walk'
   if(ZooSabertooth.contains(x,z))return 'Sabertooth Grill'
   if((id>=142&&id<=147||id===129)&&x>258&&z>=440&&z<465)return 'Wild Woods'
   if(id===123)return 'Basecamp · Rainforest'
   if(id===121||id===125||id===126||id===127||id===128||id===148)return 'Wildlife Explorers Basecamp'
   return ZooCourts.location(id,x,z)||ZooPlunge.location(x,z,id)
}
function updateUI(){
 const indicator=document.getElementById('liftStatus')
 indicator.hidden=!ZooLifts.active
 if(ZooLifts.active){
   VisitGuide.draw()
   place.textContent=ZooLifts.title
   indicator.textContent=ZooLifts.status()
   label.hidden=rideBtn.hidden=signHint.hidden=true
   if(gameHost)gameHost.location(place.textContent,walked,roadHeight,nearby,0)
   if(!gameHost)paint(mini,true)
   return
 }
 lookForSign()
 const p=cam.position,{near,k}=closestStop(p)
 if(near<6 && !skyRide)id=k
 // Count reaching a habitat on foot, excluding the gate, bridges, trails,
 // statue, transit stops, general areas and falls. Quick travel resets approach.
 if(visitSignals&&!skyRide&&((near<6&&![0,2,10,15,16,17,18,24,25].includes(k))||Spineless.at(p.x,p.z)))visitSignals.exhibit()
 if(typeof showNext==='function')showNext()
 let elevM=Math.round(roadHeight),elevFt=Math.round(roadHeight*3.28084)
 const key=matchMedia('(pointer:coarse)').matches?'':' [E]'
 const rise=current?.l?surfaceY(current,1)-surfaceY(current,0):0
 let slopePct=current&&current.l>.5?Math.round(Math.abs(rise)/current.l*100):0
 const steps=current?.level?.legs[current.index]?.spans.some(s=>s.count)
 let gradeTxt=steps?'Stairs':slopePct>=9?`Steep · ~${slopePct}% grade`:slopePct>=5?`Gentle · ~${slopePct}%`:'Low grade (est.)'
 if(skyRide){
  const clrM=Math.max(0,Math.round(p.y-H(p.x,p.z))),pct=Math.round(100*skyRide.ticket.d/skyRide.ticket.route.length)
  place.textContent='Skyfari Aerial Tram'
  if(gameHost)gameHost.location('Skyfari Aerial Tram',walked,p.y,nearby,skyRide.ticket.speed||0)
  else stats.innerHTML=`🚡 ${pct}% across canyon<br>~${clrM} m (${Math.round(clrM*3.28)} ft) above ground · Elev ${Math.round(p.y*3.28084)} ft`
  label.hidden=true
  rideBtn.hidden=false
  rideBtn.textContent=(skyRide.ticket.wait?`🚡 ${ZooRides.status()}`:`🚡 Skyfari ${pct}%${ZooRides.status()} · ~${clrM} m high`)+` · Exit${key}`
 }else{
  const onPatio=SydneyCourt.contains(p.x,p.z,data)&&nearest(p.x,p.z).d>3.2
  place.textContent=ZooDay.location()||ZooVenues.at(p.x,p.z,undefined,roadHeight)?.name||ZooLifts.location(p.x,p.z,roadHeight,current?.id)||
    ZooSkyfari.location(data,current?.id,p.x,p.z)||publicPlace(current?.id,p.x,p.z)||
    (onPatio?'Sydney’s Grill':(near<5?data.stops[k][0]:k===0&&near<25?'Main Entrance':current.name)||(near<20?data.stops[k][0]:zoneName(p.x,p.z)))
  if(gameHost)gameHost.location(place.textContent,walked,roadHeight,nearby,Math.hypot(walker.vx,walker.vy))
  else stats.innerHTML=`1∶1 scale · ${walked.toFixed(0)} m walked<br>Elev ${elevFt} ft (${elevM} m) · ${gradeTxt}`+(nearby?'<br>'+nearby+' nearby':'')
  let [n,_,[x,z]]=data.stops[k],angle=yaw-Math.atan2(p.x-x,p.z-z)
  label.hidden=near>26||C(angle)<.83||n===place.textContent||k===0||k===2
  label.textContent=n+'  ·  '+Math.round(Math.hypot(x-p.x,z-p.z))+' m'
  const st=ZooLifts.action()||(globeInReach()?{label:"Spin the water globe"}:nearSkyfari())
  rideBtn.hidden=!st
  if(st)rideBtn.textContent=st.label+key
 }
 VisitGuide.draw()
 if(entryCue)updateEntryCue()
 if(!gameHost)paint(mini,true)}
mapBtn.onclick=mini.onclick=()=>{
 keys={};reset()
 guide.classList.remove('reading')
 signHint.hidden=true
 if(gameHost){
   const summary=document.getElementById('trailSummary')
   summary.textContent=walked.toFixed(1)+' m walked · Approx. elevation '+Math.round(roadHeight)+' m'+(nearby?' · '+nearby+' nearby':'')
   summary.hidden=false
   gameHost.guide(true)
 }
 const listPosts=document.getElementById('signIndex')
 if(!listPosts.childElementCount){
   for(const p of ZooSigns.posts){
     if(!p.id)continue
     const btn=document.createElement('button')
     btn.textContent=String(p.id)
     btn.setAttribute('aria-label','Map location '+p.id)
     btn.onclick=()=>showSign(p,true)
     listPosts.append(btn)
   }
 }
 const closest=skyRide?null:ZooSigns.nearestPost(cam.position.x,cam.position.z,40)
 const nearestBtn=document.getElementById('nearestSign')
 nearestBtn.hidden=!closest
 if(closest){
   nearestBtn.textContent='Read nearby sign '+closest.id+' · ~'+Math.round(Math.hypot(closest.x-cam.position.x,closest.z-cam.position.z))+' m away'
   nearestBtn.onclick=()=>showSign(closest,true)
 }
 const planned=VisitGuide.mapInfo()
 document.getElementById('walkCue').textContent=skyRide?'':planned?.cue||UrbanJungle.cue(giraffeWalkRoute,cam.position.x,cam.position.z)
 const back=skyRide||planned?null:UrbanJungle.rejoin(giraffeWalkRoute,cam.position.x,cam.position.z)
 const face=document.getElementById('faceRoute')
 face.hidden=!back
 face.onclick=back?()=>faceDirection(back.deg):null
 paint(atlas,false)
 if(!guide.open)guide.showModal()
 guide.scrollTop=0
}
guide.onclose=()=>{
 guide.classList.remove('reading')
 gameHost?.guide(false)
}
function clickZooMapAt(el,clientX,clientY){
 let b=el.getBoundingClientRect(),x=(clientX-b.left)*1000/b.width-480,z=(clientY-b.top)*900/b.height-300
 // Keep the visible dots clear of each other. A direct hit beats a
 // label or a near miss. Where touch targets overlap, use distance on
 // screen so tapping a green stop cannot open an adjacent sign.
 let label,near,hit,best=15
 for(const pin of mapPins){
   const dx=pin.x-x,dz=pin.z-z
   if(pin.w){
     if(Math.abs(dx)<=pin.w/2&&Math.abs(dz)<=16)label=pin
     continue
   }
   const gap=Math.hypot(dx,dz)
   if(gap<=pin.r){hit=pin;break}
   if(gap>36)continue
   const pixels=Math.hypot(dx*b.width/1000,dz*b.height/900)
   if(pixels<best){near=pin;best=pixels}
 }
 hit=hit||label||near
 if(hit){
   if(hit.post){showSign(hit.post,true);return 'sign'}
   jump(hit.i);return 'jump'
 }
 const n=visitorPath(x,z),{s,X,Z}=n
 if(n.gate)aim(x,z,n.gate.x,n.gate.z)
 else if(approachDoor(n)!==n)aim(X,Z,X,Z)
 else aim(X,Z,X+s.a,Z+s.b)
 return 'trail'
}
atlas.onclick=e=>clickZooMapAt(atlas,e.clientX,e.clientY)
const STOP_ORDER=[0,15,1,11,16,24,8,12,13,21,14,2,3,19,6,10,17,5,7,25,20,4,23,18,9,22]
// Free exploration jumps directly. Only the visit planner follows
// actual walking routes and budgets time for the return.
function nextStop(){
 const stops=STOP_ORDER.filter(i=>i<data.stops.length)
 return stops[(stops.indexOf(id)+1)%stops.length]
}
let nextShown=-2
function showNext(){
 if(nextShown===id)return
 nextShown=id
 const name=data.stops[nextStop()][0],text=next.firstChild
 if(text?.nodeType===3)text.textContent='Jump to '+name+' '
 gameHost?.nextStop?.(name)
}
next.onclick=()=>jump(nextStop())
// Keep path collisions and the map at the walker's feet in either camera mode.
let chase=false, stride=0, disposed=false
const eye=new V()
const shade=gameHost?.contactShade?.(T,scene)
if(gameHost){
 const model=gameHost.model
 scene.add(model,gameHost.peers)
 chase=!gameHost.first
 document.getElementById('desk').textContent='Click or use WASD to walk · Drag to look'
 document.getElementById('mobile').textContent='Tap to walk · Swipe to look'
 const control=(id,action)=>{
   const button=document.getElementById(id)
   button.hidden=false
   button.onclick=action
   return button
 }
 gameHost.launch=()=>{
   if(ZooLifts.active||ZooTours.riding||skyRide)return
   goal=null;spawnCheck=false
   if(window.ZooHands?.seated){ZooHands.stand();return}
   gameHost.launchFrom(walker,roadHeight)
 }
 gameHost.action=action=>{
   if(gameHost.leaving)return
   gameHost.resume()
   if(ZooLifts.active&&action!=='map'&&action!=='next')return
   if(action==='shows')ZooDay.open()
   if(action==='tours')ZooTours.open()
   if(action==='center')centerView()
   if(action==='next')next.click()
   if(action==='map')mapBtn.click()
   if(action==='view'&&!ZooTours.riding&&!skyRide)viewMode.click()
 }
 const view=control('viewMode',()=>{chase=!chase;centerView();gameHost.setView(chase);view.setAttribute('aria-pressed',String(chase))})
 view.title='Switch first and third person (V)'
 view.setAttribute('aria-pressed',String(chase))
 const detachLens=gameHost.explorer?.attach(cv)
 gameHost.dispose=()=>{
   ZooLifts.cancel()
   detachLens?.()
   visitSignals?.dispose()
   disposed=true
   window.ZooHands?.reset();gameHost.rides=gameHost.zooPose=gameHost.poseTag=gameHost.peerPose=gameHost.releasePeers=null
   // The host removes the shared character before releasing zoo resources.
   const resources=new Set()
   scene.traverse(o=>{
     if(o.isInstancedMesh)resources.add(o)
     if(o.geometry)resources.add(o.geometry)
     for(const mat of [].concat(o.material||[])){
       resources.add(mat)
       for(const v of Object.values(mat))if(v?.isTexture)resources.add(v)
     }
   })
   for(const item of Object.values(surfaces))resources.add(item.tex)
   // A trip releases its own meshes. The street trees still use the
   // parent's leaf texture after the zoo iframe has gone away.
   if(gameHost.plants)resources.delete(gameHost.plants.map)
   for(const item of resources)item?.dispose()
   routeMask?.dispose()
   sun.shadow.dispose()
 }
}
function renderScene(){
 if(worldSky)return worldSky.render(scene,cam)
 sky?.position.copy(cam.position)
 r.render(scene,cam)
}
function drawZoo(origin){
 if(!cpu)visibleTrees(cam)
 if(gameHost?.explorer?.active)gameHost.explorer.draw(scene,cam,origin,gameHost.model,renderScene)
 else renderScene()
 gameHost?.capturePhoto?.()
}
function renderVisit(p,travel,dt){
 const model=gameHost.model, human=model.userData.kind==='swimmer'
 if(model.visible!==chase || (chase && (travel>0 || walker.jumps || walker.turning)))r.shadowMap.needsUpdate=true
 model.visible=chase
 shade?.(p.x,chase?roadHeight:undefined,p.z,walker.ang,walker.jumps?walker.jumpY-roadHeight:0)
 const mps=travel/Math.max(dt,.001)
 stride+=(walker.backing?-1:1)*Math.PI*EarthMotion.cadence(mps)*dt
 model.rotation.set(0,-walker.ang,human?pi/2:0,'YZX')
 model.position.set(p.x,p.y-1.65+(human?1.2:.12),p.z)
 if(!chase){if(model.userData.real)model.userData.real.s.visible=false;window.ZooHands?.carry(model,false);drawZoo();return}
 gameHost.pose(stride,travel>.0001,walker.jumps?walker.jumpV:null,mps,dt,walker)
 window.ZooHands?.carry(model,true)
 eye.copy(p)
 const tilt=Math.max(-1.1,Math.min(.12,pitch-.17))
 cam.rotation.set(tilt,yaw,0,'YXZ')
 cam.translateZ(chaseDistance)
 // Keep the chase view on the visitor's side of the lintel and walls.
 // At arm's length hide the avatar until there's room behind it again.
 if((ZooVenues.at(eye.x,eye.z,chaseDistance)||ZooLifts.near(eye.x,eye.z,chaseDistance))&&!EarthSight.clear(eye,p,trailSolids,H)){
   let lo=0,hi=chaseDistance
   for(let i=0;i<7;i++){
     const m=(lo+hi)/2
     p.copy(eye);cam.translateZ(m)
     if(EarthSight.clear(eye,p,trailSolids,H))lo=m
     else hi=m
   }
   p.copy(eye)
   if(lo<1.35){
     model.visible=false
     if(model.userData.real)model.userData.real.s.visible=false
   }
   else cam.translateZ(lo-.19)
 }
 cam.position.y=Math.max(cam.position.y,H(p.x,p.z)+.55)
 try{drawZoo(eye)}finally{p.copy(eye)}
}
function frame(ms){
 if(disposed)return
 visitSignals?.frame(ms)
 ZooRides.tick()
 ZooDay.tick(ms)
 updateZooLight(ms)
 if(pendingTiles.size){
   const end=performance.now()+2.8
   for(const t of pendingTiles){
     pendingTiles.delete(t);buildTile(t)
     if(performance.now()>=end)break
   }
 }
 const startDistance=walked
 let dt=Math.min(.12,(ms-last)/1000||0);last=ms
 if(entryCue){
   if(guide.open||gameHost.menuOpen)entryCue.card.hidden=true
   else if(!entryCue.card.hidden&&(entryCue.left-=dt)<=0)endEntryCue()
 }
 if(!guide.open&&!gameHost?.menuOpen){
 if(ZooLifts.active){
   VisitGuide.pause()
   ZooLifts.sample(dt)
   const p=cam.position
   cam.rotation.set(pitch,yaw,0,'YXZ');refresh()
   shadeClock.value=ms*.001;moving.forEach(fn=>fn(ms*.001))
   shade?.(p.x,undefined,p.z,walker.ang,0)
   if(gameHost)nearby=gameHost.sync(dt,ms/1000,p.x,p.z,roadHeight,walker.ang)
   if(ms-mapTime>120||!ZooLifts.active){mapTime=ms;updateUI()}
   drawZoo()
   requestAnimationFrame(frame);return
 }
 if(ZooTours.riding){
   VisitGuide.pause()
   ZooTours.drive(dt,ms)
   requestAnimationFrame(frame);return
 }
 if(skyRide&&window.SKYFARI){
  VisitGuide.pause()
  const k=c=>keys[c]||0
  const turn=(k('ArrowRight')||k('KeyD')?1:0)-(k('ArrowLeft')||k('KeyA')?1:0)
  if(turn)yaw-=turn*1.8*dt
  const ticket=skyRide.ticket
  if(ticket.finished){
   const dest=skyRide.to
   leaveSkyfari()
   arriveSkyfari(dest)
  }else{
   if(ZooRides.local){
     skyRide.d=skyRide.dir>0?2+ticket.d:SKYFARI.total-2-ticket.d
     cam.position.copy(ticket.eye)
     walker.ang=ZooRides.local.ang
     roadHeight=ZooRides.local.h
   }
   cam.rotation.set(pitch,yaw,0,'YXZ');refresh()
   shadeClock.value=ms*.001;moving.forEach(fn=>fn(ms*.001))
   if(gameHost)nearby=gameHost.sync(dt,ms/1000,cam.position.x,cam.position.z,roadHeight,walker.ang)
   if(ms-mapTime>120){mapTime=ms;updateUI()}
   drawZoo()
  }
  requestAnimationFrame(frame);return
 }
 const k=c=>keys[c]||0
 const turn=(k('ArrowRight')||gameHost&&k('KeyD')?1:0)-(k('ArrowLeft')||gameHost&&k('KeyA')?1:0)
 if(turn){yaw-=turn*2.25*dt;goal=null}
 // A sign turns the view once without taking a step. Manual steering
 // wins immediately, including a drag or new tap during the turn.
 if(turn||goal||gameHost?.stick.x||gameHost?.stick.y||dx||dy)signTurn=null
 let F=(gameHost?.stick.y??dy)+k('KeyW')-k('KeyS')+k('ArrowUp')-k('ArrowDown'),D=gameHost?gameHost.stick.x:dx+k('KeyD')-k('KeyA')
 if(Math.hypot(F,D)<.15)F=D=0
 if(!F&&!D&&!goal&&gameHost?.runForward)F=1
 if(F||D){goal=null;signTurn=null}
 if(signTurn!=null){
   const delta=Math.atan2(S(signTurn-yaw),C(signTurn-yaw))
   const limit=dt*3.3
   yaw+=Math.max(-limit,Math.min(limit,delta))
   pitch+=(signTilt-pitch)*(1-Math.exp(-dt*10))
   if(chase)walker.turnTarget=-signTurn-pi/2
   if(Math.abs(delta)<=limit){signTurn=null;pitch=signTilt}
 }
 VisitGuide.steer(dt,F||D||turn||gameHost?.running||k('Space'))
 if((F||D||goal)&&window.ZooHands?.seated){
   const destination=goal
   if(!ZooHands.stand()){F=D=0;goal=null}
   else goal=destination
 }
 if(F||D||goal)spawnCheck=false
 else separateSpawn()
 const running=gameHost?.running||k('Space')
 const carrying=window.ZooHands?.held?.big
 let speedMps=carrying?1.18:EarthMotion.footSpeed(running)
 if(goal){
   if(goal.planned)speedMps=Math.min(speedMps,goal.speed)
   const x=goal.x-cam.position.x,z=goal.z-cam.position.z,d=Math.hypot(x,z)
   if(d<.25)goal=goal.next||null
   else{
     D=(C(yaw)*x-S(yaw)*z)/d;F=(-S(yaw)*x-C(yaw)*z)/d
     speedMps=Math.min(speedMps,d/Math.max(dt,.001))
     if(!goal.planned){
       goal.stuck=d>=(goal.last??Infinity)-.0001?goal.stuck+dt:0
       goal.last=d
       if(goal.stuck>.42)goal=null
     }
   }
 }
 let p=cam.position
 const view=-yaw-pi/2, heading=view+Math.atan2(D,F)
 walker.backing=!goal&&F<-.4*Math.hypot(D,F)
 walker.turning=0
 if(turn||F||D)walker.turnTarget=null
 if(gameHost){
   const target=window.ZooHands?.seated?null:!chase&&!goal?view:(F||D)?heading+(walker.backing?pi:0):turn?walker.ang+turn*2.25*dt:walker.turnTarget
   if(target!=null){
     const before=walker.ang
     const alignment=EarthMotion.face(walker,target,dt,carrying?3:5.2)
     if(carrying){
       const requested=walker.ang
       walker.ang=ZooHands.turn(before,requested)
       if(Math.abs(walker.ang-before)<.0001)walker.turning=0
     }
     if(!walker.turning)walker.turnTarget=null
     if(chase) speedMps*=alignment*(walker.backing?.72:1)
   }
   if(goal&&!pointers.size&&ms>manualUntil){
     const delta=Math.atan2(S(walker.ang-view),C(walker.ang-view))
     const change=delta*(chase?1-Math.exp(-dt*2.4):1)
     yaw-=change
     // Keep walking toward the tapped point while the camera catches up.
     const mag=Math.hypot(F,D)
     D=mag*S(heading-view-change);F=mag*C(heading-view-change)
   }
 }
 EarthMotion.onFoot(walker,C(yaw)*D-S(yaw)*F,-S(yaw)*D-C(yaw)*F,speedMps,dt)
 const travel=Math.hypot(walker.vx,walker.vy)*dt
 if(travel>.0001){
   tips.style.opacity=0
   walker.x=p.x;walker.y=p.z;walker.gh=roadHeight;walker.surface=current
   const steps=EarthMotion.substeps(travel,0)
   for(let i=0;i<steps;i++){
     const d=EarthMotion.step(walker,dt/steps,walkingSurface,travel/steps,.5)
     walked+=d
     if(!goal?.planned)visitSignals?.step(d)
     if(!d)break
   }
   current=walker.surface;roadHeight=walker.gh
   p.set(walker.x,roadHeight+1.65,walker.y);refresh()
   VisitGuide.observe(walked-startDistance)
 }
 if(walker.jumps){
   // Keep horizontal collision on the trail, and land on the current deck or slope.
   walker.jumpV-=9.8*dt
   walker.jumpY+=walker.jumpV*dt
   const room=ZooVenues.at(p.x,p.z,.25)
   if(room&&walker.jumpY>room.y+.72){walker.jumpY=room.y+.72;walker.jumpV=Math.min(0,walker.jumpV)}
   if(walker.jumpY<=roadHeight){
     walker.jumps=walker.jumpV=walker.jumpY=0
     r.shadowMap.needsUpdate=true
   }
   p.y=(walker.jumps?walker.jumpY:roadHeight)+1.65
 }
 // A slight downward glance makes the near edge visible at eye level.
 // This changes only the view, never the hands or collision positions.
 carryLook+=((carrying?.145:0)-carryLook)*(1-Math.exp(-dt*13))
 cam.rotation.set(Math.max(-1.32,pitch-(chase?0:carryLook)),yaw,0,'YXZ');shadeClock.value=ms*.001;moving.forEach(fn=>fn(ms*.001))
 if(gameHost){
   nearby=gameHost.sync(dt,ms/1000,p.x,p.z,p.y-1.65,walker.ang)
 }
 if(ms-mapTime>120){mapTime=ms;updateUI()}
 if(ZooTours.active)ZooTours.walk()
 if(gameHost)renderVisit(p,walked-startDistance,dt)
 else {if(!window.ZooHands?.seated)walker.ang=carrying?ZooHands.turn(walker.ang,-yaw-pi/2):-yaw-pi/2;window.ZooHands?.carry(null,false);drawZoo()}}
 else if(gameHost){
   // If the ride ends under a menu, publish the landing now. Keep the
   // menu and camera in place until the player closes it.
   if(ZooRides.finished){
     const [x,z]=skyRide?ZooSkyfari.exit(data,skyRide.to):ZooTours.destination
     gameHost.sync(dt,ms/1000,x,z,skyRide?visitorPath(x,z).Y:H(x,z),walker.ang)
   }else gameHost.sync(dt,ms/1000,cam.position.x,cam.position.z,cam.position.y-1.65,walker.ang)
 }
 requestAnimationFrame(frame)}
async function init(){
 const library=cpu?null:gameHost?.plants??import('../js/foliage.js?v=grove1').then(m=>m.createPlants(T))
 let [d,b,kit]=await Promise.all([fetch('map.json?v=walk2').then(v=>v.json()),fetch('ground.bin').then(v=>v.arrayBuffer()),library,surface.decode(),materials()])
 plants=kit
 data=d;giraffeWalkRoute=UrbanJungle.connect(d);heights=new Uint16Array(b)
 capeFynbosDepth()
 hippoPoolDepth()
 ZooDay.prepare()
 ZooVenues.connect(data,ZooPaths.polygon);gradeRadyPassage();globeCourt();Spineless.connect()
 ZooGrades.apply(data,heights,H)
 const length=giraffeWalkRoute.length
 const walkNote=document.getElementById('walkTitle')
 walkNote.textContent='Giraffes · Yellow route · ~'+Math.round(length)+' m · '+Math.ceil(length/84)+' min walking'
 let shaded=groundShade();tex=new T.Texture(shaded);tex.colorSpace=T.SRGBColorSpace;tex.needsUpdate=true;tex.anisotropy=4
 if(cpu){let c=document.createElement('canvas');c.width=3000;c.height=2700;let ctx=c.getContext('2d');ctx.drawImage(shaded,0,0);colors=new Uint32Array(ctx.getImageData(0,0,3000,2700).data.buffer)}
 pathways();planPatios();ZooPaths.build();exhibitDetails();ZooPlaza.build();makeFoliage();ZooSigns.build();if(window.ZooHands)ZooHands.build()
 source.textContent='Paths use OpenStreetMap and selected 2024 USGS lidar measurements. Trees and roofs rely mostly on 2014 county data. Steps, grades and access are estimates. Check the zoo’s current map before visiting.'
 for(let x=-480;x<520;x+=40)for(let z=-300;z<600;z+=40)tile(x,z)
 for(let a of data.trees)if(!clearOfTrees(a[0],a[1])&&!(a[0]>=169&&a[0]<=179&&a[1]>=230&&a[1]<=260)&&Math.hypot(a[0]-192.1,a[1]-371.1)>=4.5)tile(a[0],a[1]).objects.push(()=>grove(a))
 for(const [x,z,h] of data.trees){
   if(clearOfTrees(x,z)||(x>=169&&x<=179&&z>=230&&z<=260)||Math.hypot(x-192.1,z-371.1)<4.5)continue
   const y=H(x,z)
   EarthMotion.addPackSolid(trailSolids,x,z,Math.min(.39,h*.018),y,y+h*.78)
 }
 indexBooths()
 for(const poly of [...outerBooths,data.garden])perimeter(poly,-Infinity,Infinity)
 EarthMotion.addPackSolid(trailSolids,214.7,246.6,1.15,-Infinity,Infinity)
 entrance()
 busWelcome()
 streetArchitecture()
 for(let [i,a] of data.blocks.entries())if(!data.booths.some(p=>p[0][0]===a[0][0][0]&&p[0][1]===a[0][0][1]))tile(...a[0][0]).objects.push(()=>structure(i,a))
 for(const [x,z,f] of AREA_HOOKS)tile(x,z).objects.push(f)
 moving.push(t=>lifeTick(t,cam))
 if(!cpu)moving.push(yardContacts())
 waterAndFences()
 skyfari()
 habitatArrivals(data.stops)
 ZooTours.init()
 if(gameHost)gameHost.rides=ZooRides
 ZooDay.init()
 entryElev=Math.round(H(...data.stops[0][1]))
 data.stops.forEach(([name,[u,v],[x,z]],i)=>{
 const landing=Bashor.arrival(visitorPath(u,v,name.includes('Bridge')||name==='Eagle Trail'?name:null))
 let eM=Math.round(landing.Y),diff=eM-entryElev
 let badge=(i===16||i===17)?`${eM} m · 🚡 Tram`:diff===0?`${eM} m`:`${eM} m (${diff>0?'+':''}${diff} m)`
 let btn=document.createElement('button');btn.innerHTML=`${name}<span>${badge}</span>`;btn.onclick=()=>jump(i);list.append(btn)
 let kind=({})[i]
 if(kind!=null){
  let ax=i===4?45.6:i===8?8.75:i===13?-44:x,az=i===4?81.3:i===8?386.2:i===13?316:z
  let ang=Math.atan2(u-ax,v-az)+(i===5?.97:i===4?.95:i===8?.55:i===13?.25:.48)
  let drop=i===14?.65:0
  let g=group(scene,0,H(ax,az)-drop,0);animal(g,kind,ax,az,kind===4?.87:kind===7?1.12:1,ang)
  // Populate hero habitats with lively pairs/colonies!
  if(i===3){let x2=ax+2.1,z2=az-1.5;let g2=group(scene,0,H(x2,z2),0);animal(g2,4,x2,z2,.78,ang-1.6)}
  else if(i===4){let x2=ax+4.35,z2=az+2.34;let g2=group(scene,0,H(x2,z2),0);animal(g2,0,x2,z2,.86,ang-.9)}
  else if(i===5){let x2=ax+3.8,z2=az-2.3;let g2=group(scene,0,H(x2,z2),0);animal(g2,2,x2,z2,.72,ang-.7)}
  else if(i===13){let x2=-40.5,z2=319;let g2=group(scene,0,H(x2,z2),0);animal(g2,7,x2,z2,.86,ang-.6)}
  else if(i===14){let x2=ax+2.5,z2=az+1.3;let g2=group(scene,0,H(x2,z2)-.65,0);animal(g2,5,x2,z2,.86,ang-.8)}
 }
 })
 if(disposed)return
 const qStop=new URLSearchParams(location.search).get('stop')
 const startStop=gameHost?.stop??(Number.isFinite(+qStop)?Math.max(0,Math.min(data.stops.length-1,Math.floor(+qStop))):0)
 // A gallery link starts on the approach. A sign number and a
 // quick-travel index are distinct (stop 8 still goes to Tiger).
 if(gameHost?.startSign==='8'){
   aim(...data.paths[21][3].at(-2),SydneyCourt.panel.x,SydneyCourt.panel.z)
   pitch=.064
 }else if(!startAtView(gameHost?.startView)){
   jump(startStop)
   if(startStop===0&&!gameHost?.planned)startEntryCue()
 }
 loading.hidden=true;requestAnimationFrame(frame)
  if(gameHost){
    gameHost.jump=jump;
    gameHost.paintMap=el=>{ if(data&&el) paint(el,false); };
    gameHost.clickMap=(el,cx,cy)=>data&&el?clickZooMapAt(el,cx,cy):null;
    gameHost.getZooStops=()=>({ stops:(data?.stops||[]).map(s=>s[0]), currentId:id });
    VisitGuide.install()
    gameHost.ready();
    visitSignals=attachZooVisit(gameHost)
  }}
init().catch(e=>{loading.textContent='Unable to load the terrain. Refresh to retry.';console.error(e)})
function makeRenderer(){
let canvas=document.createElement('canvas')
if(canvas.getContext('webgl2',{antialias:true}))return new THREE.WebGLRenderer({canvas,antialias:true})
let ctx=canvas.getContext('2d'),w,h,img,data,depth,cache=new WeakMap(),time=-1
function tri(x,y,z,u,v,b,j,k,l,color){
let left=Math.max(0,Math.ceil(Math.min(x,u,j))),right=Math.min(w-1,Math.floor(Math.max(x,u,j))),top=Math.max(0,Math.ceil(Math.min(y,v,k))),bottom=Math.min(h-1,Math.floor(Math.max(y,v,k)))
if(left>right||top>bottom)return
let ax=u-x,ay=v-y,bx=j-x,by=k-y,det=ax*by-ay*bx
if(det>=-.0001)return
let da=by/det,db=-ay/det
for(let Y=top;Y<=bottom;Y++){
let A=((left-x)*by-(Y-y)*bx)/det,B=((Y-y)*ax-(left-x)*ay)/det
for(let X=left,t=Y*w+X;X<=right;X++,t++,A+=da,B+=db){
if(A<0||B<0||A+B>1)continue
let d=z+A*(b-z)+B*(l-z)
if(d>depth[t]){depth[t]=d;data[t]=color}
}}}
function render(scene,camera){
let now=performance.now();if(now-time<42)return;time=now
camera.updateMatrixWorld();scene.updateMatrixWorld()
let mat=new THREE.Matrix4(),f=h/2*camera.projectionMatrix.elements[5],labels=[]
depth.fill(0)
for(let y=0;y<h;y++){let t=Math.min(1,Math.max(0,.56-y/h+camera.rotation.x));data.fill(0xff000000|(224+25*t)<<16|(239-71*t)<<8|245-180*t,y*w,(y+1)*w)}
let frustum=new T.Frustum().setFromProjectionMatrix(new T.Matrix4().multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse))
scene.traverse(m=>{
if(!m.isMesh||m===sky||!m.visible||!m.parent.visible||!frustum.intersectsObject(m))return
let geo=m.geometry
if(!cache.has(m)){
let g=geo.index?geo.toNonIndexed():geo,p=g.attributes.position.array,n=g.attributes.normal.array,c=g.attributes.color?.array,colors=[],q=new THREE.Color(),light=new THREE.Vector3(.51,.8,-.325),normal=new THREE.Vector3()
for(let i=0;i<p.length;i+=9){
if(c)q.fromArray(c,i);else q.copy(m.material.color)
if(m.userData.terrain){colors.push(0);continue}
 let code=q.getHex()
 if(code===0x409897||code===0x183c43||code===0x685443){colors.push(code===0x409897?1:code===0x183c43?2:3);continue}
 let lam=.56+.72*Math.max(0,normal.fromArray(n,i).transformDirection(m.matrixWorld).dot(light))
q.multiplyScalar(lam).convertLinearToSRGB();colors.push(0xff000000|Math.min(255,q.b*255)<<16|Math.min(255,q.g*255)<<8|Math.min(255,q.r*255))}
cache.set(m,[p,new Int32Array(colors)])}
let [p,colors]=cache.get(m),a=mat.multiplyMatrices(camera.matrixWorldInverse,m.matrixWorld).elements
if(m.material.map){
let d=-a[14];if(d>0&&d<14&&a[10]>.48)labels.push([m.material.map.image,w/2+f*a[12]/d,h/2-f*a[13]/d,f/d,a[0]])
return}
for(let i=0;i<p.length;i+=9){
let z=-(a[2]*p[i]+a[6]*p[i+1]+a[10]*p[i+2]+a[14]),b=-(a[2]*p[i+3]+a[6]*p[i+4]+a[10]*p[i+5]+a[14]),l=-(a[2]*p[i+6]+a[6]*p[i+7]+a[10]*p[i+8]+a[14])
if(z>109||Math.max(z,b,l)<.05)continue
if(Math.min(z,b,l)<.05){
 let out=[],vs=[z,b,l].map((d,j)=>{let n=i+3*j;return [a[0]*p[n]+a[4]*p[n+1]+a[8]*p[n+2]+a[12],a[1]*p[n]+a[5]*p[n+1]+a[9]*p[n+2]+a[13],d]})
 function put([X,Y,D]){out.push([w/2+f*X/D,h/2-f*Y/D,1/D])}
 for(let j=0;j<3;j++){
 let A=vs[j],B=vs[(j+1)%3],inside=A[2]>=.05
 if(inside)put(A)
 if(inside!==(B[2]>=.05)){let t=(.05-A[2])/(B[2]-A[2]);put([A[0]+t*(B[0]-A[0]),A[1]+t*(B[1]-A[1]),.05])}}
 for(let j=2;j<out.length;j++)tri(...out[0],...out[j-1],...out[j],colors[i/9])
 continue}
let x=w/2+f*(a[0]*p[i]+a[4]*p[i+1]+a[8]*p[i+2]+a[12])/z,u=w/2+f*(a[0]*p[i+3]+a[4]*p[i+4]+a[8]*p[i+5]+a[12])/b,j=w/2+f*(a[0]*p[i+6]+a[4]*p[i+7]+a[8]*p[i+8]+a[12])/l
if(x<0&&u<0&&j<0||x>w&&u>w&&j>w)continue
let y=h/2-f*(a[1]*p[i]+a[5]*p[i+1]+a[9]*p[i+2]+a[13])/z,v=h/2-f*(a[1]*p[i+3]+a[5]*p[i+4]+a[9]*p[i+5]+a[13])/b,k=h/2-f*(a[1]*p[i+6]+a[5]*p[i+7]+a[9]*p[i+8]+a[13])/l
tri(x,y,1/z,u,v,1/b,j,k,1/l,colors[i/9])
}})
pixels(data,depth,w,h,f,camera,now);paintFoliage(data,depth,w,h,f,camera);ctx.putImageData(img,0,0)
for(let [pic,x,y,s,scale] of labels)ctx.drawImage(pic,x-1.21*s*scale,y-.47*s,2.42*s*scale,.94*s)
}
return {shadowMap:{},domElement:canvas,setPixelRatio(){},setSize(W,H){let s=Math.min(1,940/W);w=canvas.width=Math.round(W*s);h=canvas.height=Math.round(H*s);canvas.style.width='100vw';canvas.style.height='100vh';img=ctx.createImageData(w,h);data=new Uint32Array(img.data.buffer);depth=new Float32Array(w*h)},render}}
