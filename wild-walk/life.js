// Living zoo: animals that walk around their habitats. An actor is one animal baked into its own small meshes (a body,
// plus one mesh per swinging leg and one for the head) so it can move every frame. Actors are dropped when their map
// tile unloads and rebuilt with it. The roamer walks an animal to random spots inside its real (OpenStreetMap) habitat
// outline, swinging its legs in a diagonal gait, then pauses to graze, look around or, for secretarybirds, stamp.
// Speeds, stride lengths and pause times are guesses tuned by eye.
// Habitat rays have no camera. Never raycast multiplayer name sprites,
// and don't let passing vehicles or their passengers determine perches.
function habitatObjects(){
 return scene.children.filter(o=>!o.userData?.zooVehicle && (typeof gameHost==='undefined'||o!==gameHost?.peers))
}
// Species describe the models on screen, including representative animals.
// The glasses read the hit mesh's ancestors, never the nearest habitat name.
const ACTORS=new Set()
let tileActors=null,lifeClock=0
function limb(parent,x,y,z,build){const keep=parts.splice(0),p=group(parent,x,y,z);build(p);bake(p);parts.push(...keep);return p}
// Whole-animal pitch (rotation.x) must tilt about the animal's own side-to-side axis, so actors yaw first (YXZ order).
function actor(build,brain){
 const keep=parts.splice(0),g=build();bake(g);parts.push(...keep);g.rotation.order='YXZ'
 g.traverse(m=>{if(m.isMesh)m.castShadow=false})
 const a={g,brain:brain(g),seed:Math.random()*9};ACTORS.add(a);if(tileActors)tileActors.push(a);return a
}
function dropActors(list){
 const dispose=m=>{if(m.isMesh||m.isPoints){m.geometry.dispose();m.material.dispose()}}
 for(const a of list){
   ACTORS.delete(a);const g=a.g
   if(g.userData.head&&g.userData.neck)for(const f of GIRAFFE_FEEDERS)if(f.busy===g)f.busy=null
   g.removeFromParent();g.traverse(dispose)
   // Ripples and ground marks are world-space meshes outside the actor.
   for(const m of [g.userData.rg,g.userData.scrape])if(m){m.removeFromParent();dispose(m)}
 }
}
// The guest's time zone must not shift a habitat's daily schedule. Reuse
// the same sun and local time for all animals, including the game's hour override.
const habitatDate=new Intl.DateTimeFormat('en-US',{timeZone:'America/Los_Angeles',
 month:'numeric',hour:'numeric',minute:'numeric',second:'numeric',hourCycle:'h23'})
let habitatTime=null
function habitatClock(){
 const now=Date.now(),second=Math.floor(now/1000)
 if(habitatTime?.second===second)return habitatTime
 const host=typeof gameHost==='undefined'?null:gameHost
 const parts=Object.fromEntries(habitatDate.formatToParts(now).map(p=>[p.type,+p.value]))
 if(!host){ // The standalone preview has no game clock.
   const d=new Date(now)
   return habitatTime={second,hour:d.getHours()+d.getMinutes()/60+d.getSeconds()/3600,month:d.getMonth()}
 }
 const override=host.zooHour
 const hour=override!=null&&Number.isFinite(+override)?((+override%24)+24)%24:
   parts.hour+parts.minute/60+parts.second/3600
 return habitatTime={second,hour,month:parts.month-1,sun:host?.sunPosition?.()}
}
let lifeCam=null
function lifeTick(t,cam){
 // A delayed animation callback can carry an older timestamp after a
 // manual tick. Never integrate a negative step or rewind the clock.
 t=Math.max(t,lifeClock)
 const dt=Math.min(.1,t-(lifeClock||t));lifeClock=t
 lifeCam=cam
 if(!busesMade&&typeof BUS_ROADS!=='undefined'){busesMade=true;makeBuses()}
 if(!visitorsMade&&segments.length){visitorsMade=true;const keep=tileActors;tileActors=null;makeVisitors();tileActors=keep}
 if(!hummersMade&&segments.length){hummersMade=true;const keep=tileActors;tileActors=null;makeHummers();tileActors=keep}
 if(!fliesMade&&segments.length){fliesMade=true;const keep=tileActors;tileActors=null;makeFlies();tileActors=keep}
 if(!lizardsMade&&segments.length){lizardsMade=true;const keep=tileActors;tileActors=null;makeLizards();tileActors=keep}
 if(!skyMade){skyMade=true;const keep=tileActors;tileActors=null;makeSky();tileActors=keep}
 for(const a of ACTORS){const g=a.g,d=Math.hypot(g.position.x-cam.position.x,g.position.z-cam.position.z);g.visible=d<(a.far||120)&&!a.hidden;if(d<120||a.always)a.brain(a,t,dt)}
}
function insideBy(x,z,p,m){return inside(x,z,p)&&inside(x+m,z,p)&&inside(x-m,z,p)&&inside(x,z+m,p)&&inside(x,z-m,p)}
// Tree trunks inside the yards: roaming animals steer around them instead of walking into them. trunkGap gives the
// distance from a point to the nearest trunk surface (trunk radius as the walk's own collision uses).
let TRUNKS=null
function trunkGap(x,z){
 if(!TRUNKS){TRUNKS=new Map();for(const [tx,tz,h] of data.trees)if(h>4&&!(typeof goneTree==='function'&&goneTree([tx,tz]))){const k=Math.floor(tx/4)+','+Math.floor(tz/4);(TRUNKS.get(k)||TRUNKS.set(k,[]).get(k)).push([tx,tz,Math.min(.39,h*.018)])}}
 let m=9;const cx=Math.floor(x/4),cz=Math.floor(z/4)
 for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){const L=TRUNKS.get((cx+i)+','+(cz+j));if(L)for(const [tx,tz,r] of L)m=Math.min(m,Math.hypot(tx-x,tz-z)-r)}
 for(const [tx,tz,r] of YARD_SOLIDS)if(Math.abs(tx-x)<r+9&&Math.abs(tz-z)<r+9)m=Math.min(m,Math.hypot(tx-x,tz-z)-r)
 return m
}
// Other things standing in yards that animals walk around like trunks (a basin, a feeder post): [x, z, radius].
const YARD_SOLIDS=[]
function yardObstacle(x,z,r){
 if(!YARD_SOLIDS.some(([u,v,d])=>x===u&&z===v&&r===d))YARD_SOLIDS.push([x,z,r])
}
// Low ground features animals walk over, not around (a sand mound): functions (x,z) -> height above the terrain.
// yardGround is the terrain plus those, for a roamer's o.ground.
const YARD_MOUNDS=[]
function yardGround(x,z){let y=H(x,z);for(const f of YARD_MOUNDS)y+=f(x,z);return y}
// Animals notice their visitors: now and then a resting animal within about 14 m turns its head to look at you for a few
// seconds (if you're not behind it), then goes back to looking about. Guesses: how often (about every 15 s of rest).
function roamer(g,poly,o={}){
 const {speed=.6,pause=[2,7],swing=.45,bob=.03,graze=0,stomp=false,turn=1.6}=o,legs=g.userData.legs||[],head=g.userData.head
 const stride=o.leg?4*o.leg*g.scale.x*Math.sin(swing):o.stride||1.4,space=o.space||2*g.scale.x
 const xs=poly.map(q=>q[0]),zs=poly.map(q=>q[1]),x0=Math.min(...xs),x1=Math.max(...xs),z0=Math.min(...zs),z1=Math.max(...zs)
 const spot=o.spot||(()=>{for(let i=0;i<40;i++){const x=x0+Math.random()*(x1-x0),z=z0+Math.random()*(z1-z0);if(insideBy(x,z,poly,1))return [x,z]}return null})
 let goal=null,wait=Math.random()*5,mode='look',phase=0,hx=0,hy=0,cur=0,gaze=0
 const gy=o.ground||H,lift=o.ground?0:g.position.y-H(g.position.x,g.position.z)
 const blocked=(a,h=g.rotation.y)=>{const p=g.position,fx=Math.sin(h),fz=Math.cos(h)
   for(const b of ACTORS){if(b===a||!b.g.visible)continue;const dx=b.g.position.x-p.x,dz=b.g.position.z-p.z,d=Math.hypot(dx,dz);if(d<space&&d>.01&&(dx*fx+dz*fz)/d>.5)return true}return false}
 const stop=()=>{const at=goal;goal=null;wait=pause[0]+Math.random()*(pause[1]-pause[0]);const r=Math.random();mode=stomp&&r<.4?'stomp':graze&&r<.6?'graze':'look'
   const f=o.atGoal&&o.atGoal(at,g);if(f>0){mode='graze';wait=f}else if(f<0){mode='look';wait=-f}}
 return (a,t,dt)=>{
   const e=Math.min(1,dt*3)
   if(wait>0){
     wait-=dt;cur=0;if(mode!=='rise')for(const l of legs)l.rotation.x*=1-Math.min(1,dt*5)
     if(wait<=0&&o.rise&&mode!=='rise'){const r=o.rise(g,mode);if(r>0){wait=r;mode='rise'}}
     if(stomp&&mode==='stomp'&&legs[0])legs[0].rotation.x=-.9*Math.max(0,Math.sin(t*5))
     hx=mode==='graze'?graze:0;hy=mode==='look'?.7*Math.sin(t*.45+a.seed):0
     if(mode==='look'&&lifeCam&&head){const c=lifeCam.position,p=g.position,dx=c.x-p.x,dz=c.z-p.z,d=Math.hypot(dx,dz)
       if(gaze<=0&&d<14&&Math.random()<dt/15)gaze=2.5+Math.random()*3
       if(gaze>0){gaze-=dt;const rel=Math.atan2(Math.sin(Math.atan2(dx,dz)-g.rotation.y),Math.cos(Math.atan2(dx,dz)-g.rotation.y))
         if(Math.abs(rel)<2){hy=Math.max(-1.1,Math.min(1.1,rel));hx=Math.max(-.35,Math.min(.25,-.6*Math.atan2(c.y-p.y-1,d)))}else gaze=0}}
     else gaze=0
   }else{
     if(goal&&o.interrupt&&o.interrupt(g))goal=null
     // o.goTo: a place this animal wants to be now, before any chance spot.
     if(!goal){goal=o.goTo&&o.goTo(g)||spot();if(goal&&trunkGap(goal[0],goal[1])<.7*g.scale.x)goal=null}
     if(!goal){wait=4;return}
     const dx=goal[0]-g.position.x,dz=goal[1]-g.position.z,dist=Math.hypot(dx,dz)
     if(dist<.4){stop();return}
     const want=Math.atan2(dx,dz),off=Math.atan2(Math.sin(want-g.rotation.y),Math.cos(want-g.rotation.y))
     const rot=Math.max(-turn*dt,Math.min(turn*dt,off));g.rotation.y+=rot
     // o.pivot: turn on the spot before setting off, so a trunk beside the animal can't pin it.
     const hold=o.pivot&&Math.abs(off)>.4,target=hold?0:speed*Math.max(0,Math.cos(off))*Math.min(1,dist/(1.5*g.scale.x)+.25)
     cur+=(target-cur)*Math.min(1,dt*(target>cur?1.2:3))
     if(blocked(a,want)){goal=null;wait=1+Math.random()*2;mode='look';return}
     const v=hold?0:cur*dt,nx=g.position.x+Math.sin(g.rotation.y)*v,nz=g.position.z+Math.cos(g.rotation.y)*v
     if(!(o.margin?insideBy(nx,nz,poly,o.margin):inside(nx,nz,poly))){goal=null;return}
     const fx=Math.sin(g.rotation.y),fz=Math.cos(g.rotation.y),N=.7*g.scale.x,px=g.position.x,pz=g.position.z
     const gn=Math.min(trunkGap(nx,nz),trunkGap(nx+fx*N,nz+fz*N))
     if(gn<.3*g.scale.x&&gn<Math.min(trunkGap(px,pz),trunkGap(px+fx*N,pz+fz*N))){goal=null;wait=.5+Math.random();mode='look';return}
     phase+=(v+Math.abs(rot)*.25*stride)/stride*Math.PI*2
     g.position.x=nx;g.position.z=nz;g.position.y=gy(nx,nz)+lift+bob*Math.min(1,cur/speed)*Math.abs(Math.sin(phase))
     const amp=swing*Math.min(1,.35+cur/speed)
     legs.forEach((l,i)=>l.rotation.x=amp*Math.sin(phase+(legs.length===2||o.gait==='pace'?(i%2)*Math.PI:(i===0||i===3)?0:Math.PI)))
     hx=.07*Math.min(1,cur/speed)*Math.sin(phase*2);hy=0
   }
   if(head){head.rotation.x+=(hx-head.rotation.x)*e;head.rotation.y+=(hy-head.rotation.y)*e}
   if(legs[0]?.userData?.sole&&!g.userData.kk&&!g.userData.ibexLie&&!g.userData.bath)plantStockFeet(g,gy,lift)
   if(o.extra)o.extra(g,t,dt,wait>0?mode:'walk',a)
   return true // The pose was updated. A rejected destination skips this frame.
 }
}
function roam(build,poly,o){return actor(build,g=>roamer(g,poly,o))}
function legsOf(g,c,hip,len,w,feet,hoof){return feet.map(([x,z])=>limb(g,x,hip,z,p=>{L(p,c,[0,0,0],[0,-len,0],w);if(hoof)B(p,hoof,0,-len+.03,.03,w*1.1,.04,w*1.5,round)}))}

function camelActor(x,z,a,male=false){
 const c='#b88f5f',g=group(scene,x,H(x,z),z,a);g.userData.male=male
 // The dromedary's hump rises continuously out of the back.
 const barrel=new T.SphereGeometry(1,28,20),pos=barrel.attributes.position
 for(let i=0;i<pos.count;i++){
   const y=pos.getY(i),z=pos.getZ(i)
   if(y>0)pos.setY(i,y+1.1*y*y*Math.exp(-((z+.1)**2)/.104))
 }
 barrel.computeVertexNormals()
 B(g,c,0,1.405,0,.42,.39,1.02,barrel)
 g.userData.tail=limb(g,0,1.5,-.96,p=>{
   L(p,c,[0,0,0],[0,-.6,-.09],.04);B(p,'#65462b',0,-.66,-.1,.053,.12,.046)
 })
 g.userData.head=limb(g,0,1.6,.8,p=>{
   const neck=new T.CatmullRomCurve3([new V(0,-.18,-.17),new V(0,-.086,.12),new V(0,.11,.26),new V(0,.38,.295),new V(0,.54,.42)])
   add(p,new T.TubeGeometry(neck,15,.128,10,false),c,0,0,0,1,1,1)
   B(p,c,0,-.112,.017,.195,.195,.25,round)
   B(p,c,0,.55,.55,.13,.15,.32,round)
   for(const side of [-1,1])B(p,'#281c16',side*.125,.59,.545,.021)
   g.userData.nose=limb(p,0,.52,.8,n=>{B(n,'#94744e',0,0,.02,.1,.094,.07,round)
     for(const s of [-1,1])B(n,'#432b1d',s*.063,.025,.063,.018,.012,.022)})
   for(const s of [-1,1])B(p,'#38281e',s*.046,.451,.801,.049,.008,.069)
   g.userData.ears=[-1,1].map(s=>limb(p,s*.08,.62,.4,n=>{B(n,c,s*.01,.05,0,.035,.06,.035,round).rotation.z=-s*.3}))
   g.userData.jaw=limb(p,0,.44,.42,j=>B(j,'#a8814f',0,-.03,.2,.085,.05,.24,round))})
 g.userData.legs=[[-.25,.6],[.25,.6],[-.25,-.6],[.25,-.6]].map(([lx,lz])=>limb(g,lx,1.3,lz,p=>{
   const knee=lz>0?.025:-.115
   B(p,c,0,-.12,0,.138,.313,.188,round)
   L(p,c,[0,-.16,0],[0,-.59,knee],1,new T.CylinderGeometry(.077,.111,1,10))
   B(p,c,0,-.58,knee,.09,.103,.095)
   p.userData.sole=true
   p.userData.shin=limb(p,0,-.58,knee,q=>{
     L(q,c,[0,0,0],[0,-.64,-.028-knee],1,new T.CylinderGeometry(.055,.069,1,10))
     B(q,c,0,-.597,-.018-knee,.073,.079,.074)
     for(const side of [-1,1]){
       B(q,'#8a6a48',side*.052,-.667,.045-knee,.059,.053,.139)
       B(q,'#563d2c',side*.061,-.67,.161-knee,.037,.032,.032)
     }
   })
 }))
 g.userData.species='camel'
 return g
}
// Camels pace (both legs on one side swing together) and now and then kneel down to rest the way camels "kush": front
// knees fold first so the body tips forward, then the hind legs fold and it settles flat with legs tucked under, head
// up, chewing. It gets up hind end first, then the front. Guesses: how often and how long they lie down.
// Chewing the cud (SDZWA fact sheet "Camels", Behavior & Ecology, updated 2026-09-22: "Browse or graze 6-8 hours and chew
// cud another 6-8 hours each day"). Lying or standing about (not grazing or walking), a camel works its cud: the lower
// jaw swings round and side to side about once a second, and every half minute or so it pauses, swallows and starts a
// fresh bolus. Estimates: the sideways grinding stroke (how camelids chew, not stated in the fact sheet), the rate, the
// pauses, that they chew whenever they rest or stand about.
// Poll-gland rubbing (SDZWA fact sheet "Camels", Behavior & Ecology, Smell and scent marking, read 2026-12-17: "Male rubs
// back of head against shoulders (occipital gland)"). The first camel is taken to be the male. Now and then, at a stop and no
// more than every 3-6 minutes, he throws his neck up and back so the back of his head lies against the front of his hump
// and rubs it there, side to side, for 6-10 s, then brings his head down. Estimates: which camel is male, how often, how
// long, the stroke. The rut's head-high display, roar and spitting (also on the sheet) are not shown.
function camelKush(at,g){const u=g.userData;if(Math.random()<.3){u.kush=45+Math.random()*60;return u.kush}
 const now=performance.now()/1000;if(u.male&&now>=(u.rubT??now+60*Math.random())&&Math.random()<.25){u.rub={k:0,dur:6+Math.random()*4};u.rubT=now+180+Math.random()*180;return u.rub.dur+1.5}
 if(u.male&&u.rubT==null)u.rubT=now+60*Math.random();return 0}
function camelLife(g,t,dt,mode){const u=g.userData,legs=u.legs,h=u.head;u.kk=u.kk||0
 {const j=u.jaw,on=mode!=='walk'&&(mode!=='graze'||u.kush>0);u.cb=(u.cb??Math.random()*30)-dt;if(u.cb<-2.5)u.cb=25+Math.random()*15
   const ch=on&&u.cb>0;u.chew=ch?1:0;if(j){if(ch){u.cp=(u.cp||0)+dt*6.6;j.rotation.y=.14*Math.sin(u.cp);j.rotation.x=.07*(1+Math.cos(u.cp))}else{j.rotation.y*=.85;j.rotation.x*=.85}}}
 if(u.rub){const R=u.rub;R.k+=dt;const w=mode==='walk'?0:Math.max(0,Math.min(1,R.k/1.2,(R.dur-R.k)/1.2)),e=w*w*(3-2*w)
   h.rotation.x=-1.6*e;h.rotation.z=.3*Math.sin(R.k*3.2)*e;h.rotation.y=.15*Math.sin(R.k*1.6)*e;u.rubbing=e>.9?1:0
   if(R.k>=R.dur||mode==='walk'){u.rub=null;u.rubbing=0;h.rotation.set(0,0,0)}}
 if(mode==='walk'&&!u.kk){u.kush=0;return}
 if(u.kush>0)u.kush-=dt
 if(!u.kush&&!u.kk)return
 const want=mode!=='walk'&&u.kush>3.5?1:0
 u.kk+=Math.sign(want-u.kk)*Math.min(Math.abs(want-u.kk),dt/3)
 const k=u.kk,fr=Math.min(1,k*1.3),bk=Math.max(0,k*1.3-.3)
 g.rotation.x=.46*(fr-bk);u.tail.rotation.x=.97*bk
 for(const [i,l] of legs.entries()){
   l.rotation.x=i<2?-1.18*fr:1.24*bk
   l.userData.shin.rotation.x=i<2?2.84*fr:-2.68*bk
 }
 // Rest on the lowest pad, folded knee or chest. Evaluate only during
 // the kneel and rise, and keep the same support height while settled.
 u.hold=(u.hold??h.rotation.x);u.hold+=(-.15*k-u.hold)*Math.min(1,dt*2.5);h.rotation.x=u.hold
 if(k!==u.lastFold){
   u.lastFold=k;u.support=stockSupport(g)
 }
 g.position.y=H(g.position.x,g.position.z)-u.support
 if(!k){u.kush=0;u.hold=null}
}
// A greeting (San Diego Zoo camel page, read 2026-12-29: "A friendly way one camel may greet another is by blowing in its
// face"; "ears forward indicates alertness"). Every few minutes one camel walks up to the other, which turns to meet it.
// They stand muzzle to muzzle, ears forward; the first blows two or three times, the other draws its head up a little and
// blows back; then the visitor backs off. Estimates and checks are in habitats/camel.md.
const CAMEL_MEET=3.62
function camelHerd(poly,o){
 const herd=[],due={t:25+Math.random()*50};let meet=null
 const calm=g=>{const u=g.userData;return !u.kk&&!(u.kush>0)&&!u.rub}
 const clear=(a,b)=>{const dx=b.x-a.x,dz=b.z-a.z,d=Math.hypot(dx,dz);if(d<4.6||d>26)return false
   for(let s=0;s<d;s+=.5){const x=a.x+dx*s/d,z=a.z+dz*s/d;if(!insideBy(x,z,poly,.6)||trunkGap(x,z)<1)return false}return true}
 const turn=(g,want,rate,dt)=>{const off=wrapA(want-g.rotation.y),r=Math.max(-rate*dt,Math.min(rate*dt,off));g.rotation.y+=r;return [off,r]}
 // Pace v metres (backwards if negative), or shuffle round on the spot.
 const pace=(g,v,r,dt)=>{const u=g.userData,p=g.position,moving=Math.min(1,(Math.abs(v)+Math.abs(r)*.6)/dt/.5);u.gp=(u.gp||0)+(v+Math.abs(r)*.5)/1.93*2*Math.PI
   u.ga=(u.ga||0)+(moving-(u.ga||0))*Math.min(1,dt*4);p.x+=Math.sin(g.rotation.y)*v;p.z+=Math.cos(g.rotation.y)*v
   u.legs.forEach((l,i)=>{const w=.38*u.ga*Math.min(1,.3+Math.abs(v)/dt)*Math.sin(u.gp+(i%2)*Math.PI);l.rotation.x+=(w-l.rotation.x)*Math.min(1,dt*10)});plantStockFeet(g,H)}
 // A puff: the nostrils swell and the head nudges forward, 0 to 1 and back in .55 s.
 const puff=(k,times)=>{let v=0;for(const s of times){const q=(k-s)/.55;if(q>0&&q<1)v=Math.sin(q*Math.PI)}return v}
 const pose=(g,nod,ear,blow,dt)=>{const u=g.userData,e=Math.min(1,dt*3.5),h=u.head;h.rotation.x+=(nod-h.rotation.x)*e;h.rotation.y*=1-e;h.rotation.z*=1-e
   for(const l of u.ears)l.rotation.x+=(ear-l.rotation.x)*e
   u.blow=blow;u.nose.scale.set(1+.3*blow,1+.22*blow,1+.14*blow);u.jaw.rotation.x=.1*blow;u.jaw.rotation.y*=1-e;u.chew=0}
 const brain=(g,base)=>(a,t,dt)=>{
   const u=g.userData
   if(!meet){
     if(u.ears[0].rotation.x>.001)for(const l of u.ears)l.rotation.x*=1-Math.min(1,dt*3)
     if(g===herd[0]&&herd.length>1&&(due.t-=dt)<=0){const i=Math.random()<.5?1:0,from=herd[i],to=herd[1-i]
       due.t=6;if(herd.every(calm)&&clear(from.position,to.position)){meet={from,to,k:0,ph:'come',back:0,n:2+(Math.random()<.5?1:0)}}}
     if(!meet)return base(a,t,dt)
   }
   const M=meet,other=g===M.from?M.to:M.from,p=g.position,q=other.position,dx=q.x-p.x,dz=q.z-p.z,d=Math.hypot(dx,dz),want=Math.atan2(dx,dz)
   u.meet=M.ph
   // Raise or lower the muzzles to one height on the slope.
   const level=Math.max(-.22,Math.min(.22,(p.y-q.y)*.5/.9))
   if(g===M.from){
     M.k+=dt
     if(M.ph==='come'){const [off,r]=turn(g,want,.8,dt),aim=d>CAMEL_MEET?Math.max(0,Math.cos(off))**3*Math.min(1,(d-CAMEL_MEET)/1.2+.12):0
       M.v=(M.v||0)+(aim-(M.v||0))*Math.min(1,dt*2);pace(g,Math.min(Math.max(0,d-CAMEL_MEET),M.v*dt),r,dt);pose(g,d<6?level:.05*Math.sin(u.gp*2),d<8?.5:0,0,dt)
       if(d<CAMEL_MEET+.02&&Math.abs(off)<.06&&M.ready){M.ph='greet';M.k=0}else if(M.k>60){M.ph='part';M.k=0}}
     else if(M.ph==='greet'){const b=puff(M.k,[1.3,2.5,3.7].slice(0,M.n)),b2=puff(M.k,[5.6,6.8]);pace(g,0,0,dt);pose(g,level+.10+.07*b-.13*b2,.6,b,dt);if(M.k>8.6){M.ph='part';M.k=0}}
     else{const v=M.back<.8?-Math.min(.45,.1+M.k*.5):0;M.back-=v*dt;pace(g,v*dt,0,dt);pose(g,0,.2,0,dt);if(M.back>=.8&&M.k>3){for(const h of herd)h.userData.meet=null;meet=null;due.t=100+Math.random()*120}}
   }else{
     if(M.ph==='come'){const [off,r]=turn(g,want,.45,dt);pace(g,0,r,dt);M.ready=Math.abs(off)<.06;pose(g,d<7?level:0,.6,0,dt)}
     else{const b=M.ph==='greet'?puff(M.k,[5.6,6.8]):0,b2=M.ph==='greet'?puff(M.k,[1.3,2.5,3.7].slice(0,M.n)):0;pace(g,0,0,dt);pose(g,M.ph==='greet'?level+.08+.07*b-.13*b2:0,.6,b,dt)}
   }
   return true
 }
 return build=>actor(()=>{const g=build();herd.push(g);return g},g=>brain(g,roamer(g,poly,o)))
}
function stockSupport(g){
 g.updateWorldMatrix(true,true)
 let min=Infinity
 g.traverseVisible(m=>{
   if(!m.isMesh)return
   const p=m.geometry.attributes.position,e=m.matrixWorld.elements
   for(let i=0;i<p.count;i++)min=Math.min(min,e[1]*p.getX(i)+e[5]*p.getY(i)+e[9]*p.getZ(i)+e[13])
 })
 return min-g.position.y
}
// A longitudinal profile over the same ring builder as the zebra. Rows are
// [forward, height, half-width, half-depth, colour from this ring onward].
function stockProfile(g,c,rows){
 const b=group(g);b.rotation.x=-pi/2
 hoofHide(b,rows.map(([z,y,w,d,color])=>[-z,y,w,d,color||c]))
}
// The cloven hoof lands on two flat toe rims. Above it, the cannon leads
// to the carpus in front or the projecting hock behind.
function clovenLeg(g,x,z,h,r,fur,sock=fur){
 return limb(g,x,h,z,l=>{
   const hind=z<0,knee=hind?-.092*h:.018*h,thigh=hind?.06*h:-.023*h
   hoofHide(l,[[.27*h,0,.001,.002,fur],[.12*h,0,2.18*r,2.55*r,fur],
     [-.06*h,thigh*.65,2.32*r,(hind?3.47:2.65)*r,fur],[-.22*h,thigh,1.85*r,2.37*r,fur],
     [-.4*h,knee*.68,1.14*r,1.39*r,fur],[-.47*h,knee,1.25*r,1.37*r,sock],
     [-.55*h,knee*.92,.87*r,1.02*r,sock],[-.79*h,knee*.43,.75*r,.87*r,sock],
     [-.853*h,-.2*r,.97*r,1.15*r,sock],[-.94*h,.14*r,.76*r,.9*r,sock]])
   for(const sign of [-1,1]){
     const toe=group(l,sign*.57*r,0,0);toe.rotation.y=sign*.08
     hoofHide(toe,[[-h+.089*h,.21*r,.53*r,.92*r,'#49382a'],[-h+.018*h,.52*r,.59*r,1.4*r,'#281e17'],
       [-h,.52*r,.59*r,1.4*r,'#281e17'],[-h,.52*r,0,0,'#281e17']])
   }
   l.userData.sole=true
 })
}
// At the first step cache the lowest part of each baked foot in the
// leg's own frame. Rounded pads and cloven toes have different contact
// points as the leg swings. The ordinary gait only rotates about X.
function stockSole(leg){
 const points=[],h=leg.position.y
 leg.traverse(m=>{
   if(!m.isMesh)return
   const p=m.geometry.attributes.position,offset=m.parent===leg?null:m.parent.position
   for(let i=0;i<p.count;i++){
     const y=p.getY(i)+(offset?.y||0)
     if(y<-.82*h)points.push([y,p.getZ(i)+(offset?.z||0)])
   }
 })
 // Whatever the leg's angle, the lowest point is a corner of the convex outline. Keep only those.
 points.sort((a,b)=>a[0]-b[0]||a[1]-b[1])
 const half=list=>{const o=[];for(const q of list){for(let n=o.length;n>1&&(o[n-1][0]-o[n-2][0])*(q[1]-o[n-2][1])-(o[n-1][1]-o[n-2][1])*(q[0]-o[n-2][0])<=0;n=o.length)o.pop();o.push(q)}return o}
 return [...half(points),...half([...points].reverse())].flat()
}
function plantStockFeet(g,ground,lift=0){
 let reach=-Infinity
 for(const leg of g.userData.legs){
   const points=leg.userData.contact??=stockSole(leg)
   const c=C(leg.rotation.x),s=S(leg.rotation.x)
   for(let i=0;i<points.length;i+=2)
     reach=Math.max(reach,s*points[i+1]-c*points[i]-leg.position.y)
 }
 const p=g.position;p.y=ground(p.x,p.z)+lift+reach*g.scale.y
}
function ibexActor(x,z,a,male){
 const c=male?'#aa7b46':'#b79469',pale='#eddbb5',g=group(scene,x,H(x,z),z,a)
 if(!male)g.scale.setScalar(.83)
 const body=g.userData.body=limb(g,0,0,0,b=>{
   stockProfile(b,c,[[-.48,.724,.012,.019],[-.415,.7,.143,.151],[-.28,.686,.186,.208],
     [-.06,.682,.201,.212],[.18,.704,.191,.211],[.327,.733,.162,.187],[.46,.744,.012,.02]])
   B(b,pale,0,.525,0,.14,.063,.313,round)
   L(b,'#62422b',[0,.881,-.275],[0,.903,.245],.017)
   L(b,'#493527',[0,.78,-.4],[0,.864,-.55],.035,cone)
 })
 g.userData.head=limb(body,0,.8,.32,p=>{
   hoofHide(p,[[-.16,-.006,.13,.145,c],[.02,.023,.132,.165,c],[.156,.115,.093,.113,c],[.26,.158,.076,.086,c]])
   stockProfile(p,c,[[.074,.237,.015,.02],[.138,.244,.085,.11],[.22,.238,.092,.096],[.325,.204,.063,.065],[.383,.182,.056,.046,'#3b291e'],[.401,.176,.04,.036]])
   if(male)B(p,'#3c2a1e',0,.102,.281,.041,.105,.042,round).rotation.x=-.23
   for(const side of [-1,1]){
     B(p,'#271a11',side*.082,.256,.254,.015,.013,.017)
     B(p,c,side*.102,.286,.134,.066,.029,.03,round).rotation.z=side*.47
     B(p,pale,side*.112,.287,.152,.046,.017,.02).rotation.z=side*.47
     B(p,'#221812',side*.033,.183,.39,.013,.008,.01)
     // The ridges follow the outer arc rather than floating above the horn.
     const horn=t=>[side*(.04+(male?.106:.042)*t),.305+S(t*2.65)*(male?.365:.199),.18-(male?.576:.212)*t]
     const n=male?15:9
     for(let k=0;k<n;k++){
       const r=(male?.046:.022)*(1-.88*k/n)
       L(p,'#665139',horn(k/n),horn((k+1)/n),1,new T.CylinderGeometry(k===n-1?.001:r*.89,r,1,8))
       B(p,'#493a2c',...horn(k/n),r*1.09,r*1.05,r*1.09)
     }
   }
 })
 g.userData.legs=[[-.113,.306],[.113,.306],[-.113,-.291],[.113,-.291]].map(([x,z])=>clovenLeg(body,x,z,.61,.043,c,'#e4cda4'))
 g.userData.species='ibex'
 return g
}
function pigActor(x,z,a,c,band,crest){
 const g=group(scene,x,H(x,z),z,a)
 // High shoulders and a shallow rump, with bristles following the back.
 stockProfile(g,c,[[-.503,.427,.012,.022],[-.43,.409,.156,.169],[-.29,.394,.227,.226],
   [-.062,.404,.239,.252],[.17,.428,.234,.263],[.314,.437,.199,.238],[.444,.421,.121,.132],[.47,.422,.02,.024]])
 if(!crest){
   for(const side of [-1,1]){
     // The collar lies on the coat, from behind the withers round to the throat.
     const rings=[[-.062,.404,.239,.252],[.17,.428,.234,.263],[.314,.437,.199,.238],[.444,.421,.121,.132]]
     const collar=new T.CatmullRomCurve3(Array.from({length:12},(_,i)=>{
       const f=i/11,z=.06+.29*f,w=.25+2.45*f,j=z<.17?0:z<.314?1:2,q=(z-rings[j][0])/(rings[j+1][0]-rings[j][0]),[y,rx,ry]=[1,2,3].map(k=>rings[j][k]+(rings[j+1][k]-rings[j][k])*q)
       return new V(side*(rx-.012)*Math.sin(w),y+(ry-.012)*Math.cos(w),z)
     }))
     add(g,new T.TubeGeometry(collar,28,.026,7,false),band,0,0,0,1,1,1)
   }
 }
 const bristle=crest?'#292221':'#544c43'
 for(let i=0;i<22;i++){
   const z=.357-i*.033,y=.682-.21*(z-.167)**2,h=(crest?.125:.042)*(.8+.16*S(i*3)+.25*S(2+i*.23))
   L(g,bristle,[0,y-.089,z],[.011*C(i*2),y+h,z-.077],.041,cone)
 }
 if(crest)g.userData.tail=limb(g,0,.54,-.426,p=>{
   const curve=new T.CatmullRomCurve3([new V(),new V(0,-.065,-.097),new V(.013,-.21,-.097),new V(0,-.3,-.068)])
   add(p,new T.TubeGeometry(curve,10,.013,7,false),c,0,0,0,1,1,1);B(p,'#2a2420',0,-.302,-.064,.021,.044,.021)
 })
 g.userData.head=limb(g,0,.424,.371,p=>{
   stockProfile(p,c,[[-.111,.02,.064,.091],[-.018,.035,.148,.157],[.089,.024,.154,.159],
    [.161,.006,.132,.126],[.212,-.027,.107,.098,crest?band:c],[.25,-.04,.094,.082],
    [.323,-.061,.079,.07],[.357,-.068,.076,.065,'#48372f'],[.383,-.066,.081,.069,'#59453c'],[.392,-.066,.064,.054,'#59453c'],[.392,-.066,0,0]])
   for(const side of [-1,1]){
     const pinna=group(p,side*.101,.138,.058);pinna.rotation.z=-side*.46
     B(pinna,c,0,.026,0,.042,.086,.025,round)
     B(pinna,'#815f52',0,.035,.012,.029,.057,.016,round)
     B(p,'#171311',side*.124,.041,.164,.019,.017,.02)
     B(p,'#ddd4c4',side*.135,.047,.175,.004)
     B(p,'#181414',side*.033,-.057,.392,.013,.019,.007)
     if(crest)B(p,c,side*.104,-.021,.225,.031,.026,.029)
   }
 })
 g.userData.legs=[[-.142,.283],[.142,.283],[-.142,-.302],[.142,-.302]].map(([x,z])=>clovenLeg(g,x,z,.34,.045,c,'#473e36'))
 g.userData.species=crest?'warty pig':'peccary'
 return g
}
// Chacoan peccaries mark each other (SDZWA fact sheet "Chacoan Peccary", Behavior & Ecology, updated 2026-01-14: "herd
// members often scent mark one another. This mutual rubbing is done as two animals stand side-by-side, in opposite
// direction, and each simultaneously rubs one cheek on the other's scent gland"; the gland is on the rump). Now and then
// an idle peccary walks up beside a resting herd-mate, turns to stand head to tail with it, and the two rub their cheeks
// on each other's rump for 8-15 s, heads turned in and working side to side, then wander off. Estimates: how often,
// how long, the spacing (bodies about 0.55 m apart), the rubbing motion.
// Now and then one breaks into a frolic: two springy hops on the spot, a bounding run in a circle or two, a last hop and
// a shake of the head, while the others stand and watch. Sources and guesses are in habitats/chacoan-peccary.md.
const FRISK_AIR=.32,FRISK_STEP=.46
function peccaryRing(g,poly){const p=g.position.clone()
 for(let i=0;i<24;i++){
   const a=g.rotation.y+(Math.random()-.5)*(1+i*.2),side=Math.random()<.5?1:-1,R=2-.04*i,at=s=>{const h=a+side*s/R;return [p.x+side*R*(Math.cos(a)-Math.cos(h)),p.z+side*R*(Math.sin(h)-Math.sin(a)),h]}
   let ok=true
   for(let k=0;k<20&&ok;k++){const [x,z]=at(k*.05*6.283*R);ok=insideBy(x,z,poly,1.3)&&trunkGap(x,z)>.6
     for(const b of ACTORS){if(!ok)break;if(b.g!==g&&b.g.visible&&Math.hypot(b.g.position.x-x,b.g.position.z-z)<1.05)ok=false}}
   if(ok)return {a,side,R,at}
 }
 return null
}
function peccaryFrisk(g,F,dt){
 const u=g.userData,p=g.position;F.t+=dt;F.left-=dt
 const q=(F.t%FRISK_STEP)/FRISK_AIR,air=q<1,st=air?0:(F.t%FRISK_STEP-FRISK_AIR)/(FRISK_STEP-FRISK_AIR),hop=Math.floor(F.t/FRISK_STEP)
 let v=0,h=0,lean=0
 if(hop<2){
   // Hops on the spot, all four feet at once, turning in the air.
   h=.15;if(air){const w=q*q*(3-2*q);g.rotation.y=hop?F.mid+wrapA(F.ring.a-F.mid)*w:F.from+wrapA(F.mid-F.from)*w}
 }else if(!F.done){
   for(const b of ACTORS)if(b.g!==g&&b.g.visible&&!F.cut){const dx=b.g.position.x-p.x,dz=b.g.position.z-p.z,d=Math.hypot(dx,dz);if(d<1.1&&(dx*Math.sin(g.rotation.y)+dz*Math.cos(g.rotation.y))/d>.3){F.cut=1;F.len=Math.min(F.len,F.s+F.v*F.v/14)}}
   F.v=Math.min(2.7,F.v+4.5*dt,Math.sqrt(9*Math.max(0,F.len-F.s)));v=F.v;F.s=Math.min(F.len,F.s+v*dt)
   const [x,z,a]=F.ring.at(F.s);p.x=x;p.z=z;g.rotation.y=a;h=.05+.07*Math.min(1,v/1.8);lean=-F.ring.side*.11*v/2.7
   if(F.len-F.s<.02&&!air){F.done=1;F.end=hop+2}
 }else if(hop<F.end){h=hop===F.end-1?.13:0}
 else{F.shake=(F.shake||0)+dt}
 // Legs swing back on the ground and forward in the air, the hind pair a little behind the front.
 const amp=Math.asin(Math.min(.8,v*(FRISK_STEP-FRISK_AIR)/.68)),on=h>0?1:0
 u.legs.forEach((l,i)=>{const k=i<2?amp:amp*1.1;l.rotation.x=air?k*Math.cos(Math.PI*q):-k*Math.cos(Math.PI*st)})
 plantStockFeet(g,H)
 const rock=(v>.3?.15:.05)*on;g.rotation.x=air?-rock*Math.cos(Math.PI*q):rock*Math.cos(Math.PI*st);g.rotation.z+=(lean-g.rotation.z)*Math.min(1,dt*8)
 p.y+=(air?4*h*q*(1-q):0)+.36*Math.abs(Math.sin(g.rotation.x))+.13*Math.abs(Math.sin(g.rotation.z))
 const sh=F.shake?Math.max(0,1-F.shake/.8):0
 u.head.rotation.x=-.16*on-g.rotation.x*.6;u.head.rotation.y=F.shake?.45*sh*Math.sin(F.shake*24):F.ring.side*.2*Math.min(1,v);u.head.rotation.z=.25*sh*Math.sin(F.shake*24+1||0)
 return !(F.shake>.8)
}
// How much of a tree's shade falls on a spot: 0 in the open, up to 1 under the middle of a crown. The crown is taken as a
// ball a fifth of the tree's height across each way, three quarters of the way up.
function treeShade(x,z){
 const l=typeof lightVector==='undefined'?[38,59,-24]:[lightVector.x,lightVector.y,lightVector.z],n=Math.hypot(...l),[lx,ly,lz]=l.map(v=>v/n);if(ly<.15)return 1
 let best=0;const y=H(x,z)
 for(const [tx,tz,h] of data.trees){if(h<4||Math.abs(tx-x)>30||Math.abs(tz-z)>30)continue
   const dx=tx-x,dy=H(tx,tz)+.75*h-y,dz=tz-z,k=dx*lx+dy*ly+dz*lz;best=Math.max(best,1-Math.hypot(dx-lx*k,dy-ly*k,dz-lz*k)/(.24*h))}
 return best
}
// Peccaries lie close together in the shade through the heat of the day. The herd files in side by side, folds down onto
// its bellies and dozes. Now and then one lifts its head or nuzzles its neighbour. Sources and guesses are in
// habitats/chacoan-peccary.md.
function peccaryNap(poly,herd,spots){
 const N={on:false,next:5+Math.random()*10,end:0,seat:[]},ease=v=>{v=Math.max(0,Math.min(1,v));return v*v*(3-2*v)}
 const hot=()=>{const h=habitatClock().hour;return h>=11&&h<15}
 N.start=t=>{
   if(N.on||t<N.next||herd.length<2)return false;N.next=t+10;if(!hot())return false
   const c=herd.reduce((q,g)=>[q[0]+g.position.x/herd.length,q[1]+g.position.z/herd.length],[0,0]);const found=[]
   for(let i=0;i<(spots?spots.length:260);i++){
     const q=poly[Math.floor(Math.random()*(poly.length-1))],k=Math.random()*.95,[x,z,a]=spots?spots[i]:[c[0]+(q[0]-c[0])*k,c[1]+(q[1]-c[1])*k,Math.random()*6.283],sn=Math.sin(a),cs=Math.cos(a),wide=herd.length*.27
     let ok=true,flat=0;for(const [u,v] of [[0,0],[wide,.7],[-wide,.7],[wide,-.7],[-wide,-.7],[wide+.9,-1.6],[-wide-.9,-1.6],[0,-1.8]]){const X=x+cs*u+sn*v,Z=z-sn*u+cs*v;if(!insideBy(X,Z,poly,.7)||trunkGap(X,Z)<.45){ok=false;break}if(Math.abs(v)<1)flat=Math.max(flat,Math.abs(H(X,Z)-H(x,z)))}
     if(!ok||flat>.3)continue
     const shade=[-1,0,1].reduce((m,u)=>m+Math.min(.5,treeShade(x+cs*u*wide,z-sn*u*wide)),0),n=nearest(x,z),w=shade*8-(n?n.d*.25:0)-flat*4-Math.abs(wrapA(Math.atan2(x-c[0],z-c[1])-a))*.3
     found.push([w,x,z,a])}
   if(!found.length)return false
   const best=found.reduce((p,q)=>q[0]>p[0]?q:p).slice(1)
   const [x,z,a]=best,sn=Math.sin(a),cs=Math.cos(a),side=g=>(g.position.x-x)*cs-(g.position.z-z)*sn
   N.seat=[...herd].sort((p,q)=>side(p)-side(q)).map((g,i)=>{const u=(i-(herd.length-1)/2)*.53,v=(i%2?.16:-.06)+Math.random()*.08;return {g,u,x:x+cs*u+sn*v,z:z-sn*u+cs*v,a:a+(Math.random()-.5)*.12,k:0,step:0,nod:2+Math.random()*6,pose:0}})
   N.at=best;N.on=true;N.from=t;N.end=t+150+Math.random()*120;return true}
 N.left=t=>N.on?Math.max(.5,N.end-t+8):0
 N.live=(g,t,dt,mode)=>{
   const s=N.seat.find(q=>q.g===g);if(!N.on||!s||s.gone)return false
   if(mode==='walk')return false
   const u=g.userData,p=g.position,e=Math.min(1,dt*5),[cx,cz,a]=N.at,sn=Math.sin(a),cs=Math.cos(a)
   if(t>N.end&&s.k===0||t>N.end+20&&!s.down){s.gone=true;g.rotation.x=g.rotation.z=0;if(N.seat.every(q=>q.gone)){N.on=false;N.next=t+70+Math.random()*60}return true}
   if(!s.down){
     // Round the side of the group if it comes from the front, then up from behind into its place.
     const f=(p.x-cx)*sn+(p.z-cz)*cs,back=[s.x-sn*1.35,s.z-cs*1.35];let to=[s.x,s.z]
     const inLine=Math.abs((p.x-s.x)*cs-(p.z-s.z)*sn)<.12
     if(!(inLine&&f<.4)){to=back;if(f>-1){const w=(s.u||((p.x-cx)*cs-(p.z-cz)*sn))<0?-1:1,U=herd.length*.27+.9;to=[cx+cs*w*U-sn*1.5,cz-sn*w*U-cs*1.5];if(f>.9&&Math.abs((p.x-cx)*cs-(p.z-cz)*sn)<U-.25)to=[cx+cs*w*U+sn*1.1,cz-sn*w*U+cs*1.1]}}
     const dx=to[0]-p.x,dz=to[1]-p.z,d=Math.hypot(dx,dz),last=to[0]===s.x&&to[1]===s.z,off=wrapA((last&&d<.25?s.a:Math.atan2(dx,dz))-g.rotation.y)
     g.rotation.y+=Math.max(-2.4*dt,Math.min(2.4*dt,off));// Give way to a herd-mate just ahead that is still walking in.
     const i=N.seat.indexOf(s),wait=N.seat.some((q,j)=>{const X=q.g.position.x-p.x,Z=q.g.position.z-p.z,l=Math.hypot(X,Z);return j<i&&!q.down&&l<1.1&&l>.01&&(X*dx+Z*dz)/(l*(d||1))>.2})&&(s.held=(s.held||0)+dt)<9
     const v=wait?0:Math.min(d,.6*dt*Math.max(last&&d<.25?.5:.1,Math.cos(off)));if(d>.01){p.x+=dx/d*v;p.z+=dz/d*v;p.y=H(p.x,p.z)}
     s.step+=v/.3*Math.PI+Math.abs(off)*dt*2;u.legs.forEach((l,i)=>l.rotation.x=.5*Math.min(1,d*4+Math.abs(off)*3)*Math.sin(s.step+(i===0||i===3?0:Math.PI)));u.head.rotation.x+=(.1-u.head.rotation.x)*e;u.head.rotation.y*=1-e
     if(last&&d<.02&&Math.abs(off)<.03){s.down=true;s.y=g.rotation.y}
     return true}
   // Front knees first, then the haunches. Up again the same end first.
   const up=t>N.end+s.nod*.25;s.k=Math.max(0,Math.min(2.6,s.k+(up?-dt:dt)))
   const front=up?ease((s.k-1.1)/1.4):ease(s.k/1.3),hind=up?ease(s.k/1.4):ease((s.k-1)/1.5),fold=(front+hind)/2
   const c=Math.cos(g.rotation.y),n=Math.sin(g.rotation.y),roll=Math.atan2(H(p.x+c*.2,p.z-n*.2)-H(p.x-c*.2,p.z+n*.2),.4),pitch=Math.atan2(H(p.x+n*.35,p.z+c*.35)-H(p.x-n*.35,p.z-c*.35),.7)
   g.rotation.x=.42*(front-hind)-pitch*fold;g.rotation.z=roll*fold;p.y=H(p.x,p.z)-.185*fold
   u.legs.forEach((l,i)=>{const w=i<2?1.45*front:-1.45*hind;l.rotation.x+=(w-l.rotation.x)*Math.min(1,dt*9)})
   // Doze with the chin low, look up, or nuzzle the neighbour.
   s.nod-=dt;if(s.nod<=0){const i=N.seat.indexOf(s),m=[N.seat[i-1],N.seat[i+1]].filter(q=>q&&q.k>2.5),x=Math.random();s.pose=s.pose?0:x<.45&&m.length?2:1;s.nod=s.pose===0?8+Math.random()*16:s.pose===2?3.5+Math.random()*3:2+Math.random()*3;if(s.pose===2)s.to=Math.sign(m[Math.floor(Math.random()*m.length)].u-s.u);s.look=(Math.random()-.5)*1.2}
   const pose=s.k<2.5?1:s.pose,w=Math.sin(t*4.5),hx=pose===0?.34:pose===2?.12+.1*w:-.05,hy=pose===2?s.to*(.95+.12*w):pose===1&&s.k>2.5?s.look:0,q=Math.min(1,dt*(pose===2?4:2.5))
   // Kept here, because the walking code eases the head back to the middle every frame.
   const m=s.head=s.head||[u.head.rotation.x,u.head.rotation.y,0];[hx-g.rotation.x*.7,hy,pose===2?.18*w:0].forEach((v,i)=>m[i]+=(v-m[i])*q);u.head.rotation.set(...m)
   return true}
 return N
}
function peccaryRub(poly,spots){const herd=[],nap=peccaryNap(poly,herd,spots);let play=null,calm=20+Math.random()*40,now=0
 const frisk=(g,dt,mode)=>{const u=g.userData
  if(play===g){if(peccaryFrisk(g,u.frisk,dt))return true
   u.frisk=play=null;u.head.rotation.z=0;g.rotation.x=g.rotation.z=0;calm=Math.random()<.35?3:50+Math.random()*80;return true}
  if(play){const q=g.position,o=play.position,rel=wrapA(Math.atan2(o.x-q.x,o.z-q.z)-g.rotation.y);if(mode!=='walk'&&mode!=='graze')u.head.rotation.y+=(Math.max(-1,Math.min(1,rel))-u.head.rotation.y)*Math.min(1,dt*6);return false}
  calm-=dt/Math.max(1,herd.length)
  if(calm>0||mode==='walk'||mode==='rise'||herd.some(o=>o.userData.pr))return false
  // Nobody nearby may be on the move.
  if(herd.some(o=>o!==g&&o.userData.pm==='walk'&&o.position.distanceTo(g.position)<8)){calm=.5;return false}
  const ring=peccaryRing(g,poly);if(!ring){calm=2;return false}
  const len=(1.3+Math.random()*1.2)*6.283*ring.R;g.rotation.order='YXZ'
  u.frisk={ring,len,t:0,s:0,v:0,from:g.rotation.y,mid:g.rotation.y+(Math.random()<.5?-1:1)*(.5+Math.random()*.4),left:len/2.7+5.2};play=g;return true}
 const reset=g=>{const u=g.userData;u.pr=null;u.head.rotation.z=0}
 const extra=(g,t,dt,mode)=>{const u=g.userData,q=g.position;if(!herd.includes(g))herd.push(g);u.pm=mode;now=t
  if(g===herd[0]&&!play&&!herd.some(o=>o.userData.pr))nap.start(t)
  u.nap=nap.on;if(nap.on&&nap.live(g,t,dt,mode))return
  if(nap.on&&(mode==='walk'||!u.pr))return
  if(frisk(g,dt,mode))return
  if(!u.pr){if(play||mode==='walk'||mode==='rise'||Math.random()>=dt/70)return
   const o=herd.find(h=>h!==g&&!h.userData.pr&&h.userData.pm&&h.userData.pm!=='walk'&&h.position.distanceTo(q)<6);if(!o)return
   const ra=o.rotation.y,s=(q.x-o.position.x)*Math.cos(ra)-(q.z-o.position.z)*Math.sin(ra)<0?-1:1,tx=o.position.x+Math.cos(ra)*.55*s,tz=o.position.z-Math.sin(ra)*.55*s
   if(!insideBy(tx,tz,poly,.4))return
   const dur=8+Math.random()*7;u.pr={o,lead:1,go:12,tx,tz,dur,k:0,ph:0};o.userData.pr={o:g,lead:0,dur,k:0};return}
  const P=u.pr,o=P.o,op=o.userData.pr,e=Math.min(1,dt*4);if(!op||op.o!==g){reset(g);return}
  const fo=[Math.sin(o.rotation.y),Math.cos(o.rotation.y)],rx=o.position.x-fo[0]*.42,rz=o.position.z-fo[1]*.42
  const look=()=>{const rel=Math.max(-.9,Math.min(.9,wrapA(Math.atan2(rx-q.x,rz-q.z)-g.rotation.y)));u.head.rotation.y+=(rel-u.head.rotation.y)*e;return rel}
  if(P.lead&&P.go>0){P.go-=dt;if(P.go<=0){reset(g);reset(o);return}
   const dx=P.tx-q.x,dz=P.tz-q.z,d=Math.hypot(dx,dz)
   if(d>.06){g.rotation.y+=wrapA((d>.4?Math.atan2(dx,dz):o.rotation.y+Math.PI)-g.rotation.y)*Math.min(1,dt*3);const v=Math.min(d,.5*dt);q.x+=dx/d*v;q.z+=dz/d*v;q.y=H(q.x,q.z);P.ph+=v/.3*Math.PI;u.legs.forEach((l,i)=>l.rotation.x=.5*Math.sin(P.ph+((i===0||i===3)?0:Math.PI)));return}
   const off=wrapA(o.rotation.y+Math.PI-g.rotation.y);g.rotation.y+=off*Math.min(1,dt*3);u.legs.forEach(l=>l.rotation.x*=1-e);if(Math.abs(off)<.06)P.go=0;return}
  if(!P.lead&&o.userData.pr.go>0){look();return}
  P.k+=dt;const w=Math.min(1,P.k/.8,(P.dur-P.k)/.8),rel=look()
  u.head.rotation.z=.3*w*Math.sin(P.k*5+(P.lead?0:1.3));u.head.rotation.x+=(.15*w-u.head.rotation.x)*e;u.head.rotation.y=rel+.12*w*Math.sin(P.k*5+(P.lead?0:1.3))
  u.legs.forEach(l=>l.rotation.x*=1-e);u.pr.rub=1
  if(P.k>=P.dur){reset(g);if(o.userData.pr&&o.userData.pr.o===g)reset(o)}}
 return {extra,rise:g=>{const P=g.userData.pr;if(nap.on)return nap.left(now);if(play)return Math.max(.3,play.userData.frisk.left);return P?(P.lead&&P.go>0?P.go:Math.max(.5,P.dur-P.k))+.3:0}}}
// The Visayan warty pigs forage standing up, nosing through soil. A short
// trot and a loose tail flick are estimates. See habitats/warthog.md.
function wartyPigLife(poly){return (g,t,dt,mode,a)=>{const u=g.userData
 if(mode==='walk'&&u.wm!=='walk'&&Math.random()<.35)u.trot=3+Math.random()*3
 u.wm=mode
 if(mode!=='walk')u.trot=0
 if(u.trot>0){
   u.trot-=dt
   const v=.95*dt,nx=g.position.x+Math.sin(g.rotation.y)*v,nz=g.position.z+Math.cos(g.rotation.y)*v
   if(insideBy(nx,nz,poly,.8)&&trunkGap(nx,nz)>.6){
     g.position.x=nx;g.position.z=nz;g.position.y=H(nx,nz)+.03*Math.abs(Math.sin(t*9))
     u.tp=(u.tp||0)+dt*9;u.legs.forEach((l,i)=>l.rotation.x=.6*Math.sin(u.tp+((i===0||i===3)?0:Math.PI)))
   }else u.trot=0
 }
 const flick=Math.max(0,Math.sin(t*1.7+a.seed))**8
 u.tail.rotation.x=.12*flick+(u.trot>0?.25:0)
 u.tail.rotation.z=.32*Math.sin(t*7+a.seed)*flick
 u.root=Math.max(0,Math.min(1,(u.root||0)+(mode==='graze'?dt/.65:-dt/.4)))
 if(u.root>0){
   const k=u.root*u.root*(3-2*u.root)
   u.head.rotation.x+=(1.28+.10*Math.sin(t*5)-u.head.rotation.x)*k
   u.head.rotation.y+=(.25*Math.sin(t*2.8)-u.head.rotation.y)*k
 }
}}
// A mud bath: the pig roots and paws at the wallow, kneels, flops on its side, wriggles, gets up and shakes.
// The mud stays on its coat and wears off over a few minutes. Sources and guesses are in habitats/warty-pig.md.
const MUD_BATH=27
function pigMud(g){
 // A thin coat just outside the body. It covers the belly and most of the flank the pig lay on.
 const rings=[[-.49,.427,.03,.04],[-.43,.409,.156,.169],[-.29,.394,.227,.226],[-.062,.404,.239,.252],[.17,.428,.234,.263],[.314,.437,.199,.238],[.42,.424,.14,.155]]
 const pos=[],col=[],ix=[],N=28,M=30,c=new T.Color('#7a614a')
 for(let i=0;i<=M;i++){
   const f=i/M*(rings.length-1),j=Math.min(rings.length-2,Math.floor(f)),q=f-j,[z,y,a,b]=rings[j].map((v,k)=>v+(rings[j+1][k]-v)*q)
   for(let k=0;k<=N;k++){
     const w=k/N*Math.PI*2,x=Math.sin(w),h=-Math.cos(w)
     const line=.1+.6*x+.16*Math.sin(z*9+x*4)+.1*Math.sin(z*23-h*7),bare=Math.sin(z*19+h*6)*Math.sin(h*9-z*8+x*4),v=Math.max(0,Math.min(1,(line-h)/.22))*Math.max(0,Math.min(1,1.25-1.5*Math.max(0,bare)))
     pos.push(x*(a+.011),y+h*(b+.011),z);col.push(c.r,c.g,c.b,v*.9)
     if(i<M&&k<N){const o=i*(N+1)+k;ix.push(o,o+1,o+N+1,o+1,o+N+2,o+N+1)}
   }
 }
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setAttribute('color',new T.Float32BufferAttribute(col,4));geo.setIndex(ix);geo.computeVertexNormals()
 const m=new T.Mesh(geo,new T.MeshLambertMaterial({vertexColors:true,transparent:true,opacity:0,depthWrite:false,side:T.DoubleSide}))
 m.visible=false;g.add(m);return m
}
function pigBath(g,t,dt,u=g.userData){
 const b=u.bath,k=b.k+=dt,ease=(a,z)=>{const v=Math.max(0,Math.min(1,(k-a)/(z-a)));return v*v*(3-2*v)}
 const front=ease(4.2,5.5)*(1-ease(21.4,22.5)),hind=ease(5.1,6.6)*(1-ease(22.1,23.6)),fold=(front+hind)/2
 const over=ease(6.6,7.9)*(1-ease(19.4,21)),rub=ease(8.2,9.2)*(1-ease(12.6,13.4))+ease(14.8,15.6)*(1-ease(18.4,19.2))
 const paw=ease(.3,1)*(1-ease(3.6,4.2)),shake=ease(23.8,24.1)*(1-ease(25.2,25.8))
 const wave=Math.sin((k-8.2)*3.1),d=b.side,yaw=g.rotation.y,c=Math.cos(yaw),n=Math.sin(yaw),at=b.at
 // Lie along the slope of the ground and settle a little way into the mud.
 const roll=Math.atan2(H(at.x+c*.25,at.z-n*.25)-H(at.x-c*.25,at.z+n*.25),.5),pitch=Math.atan2(H(at.x+n*.35,at.z+c*.35)-H(at.x-n*.35,at.z-c*.35),.7)
 const tilt=d*(1.38*over+rub*(.16+.2*wave))+roll*fold+.1*shake*Math.sin(k*34)
 const high=.42-.2*fold+.05*over*(1-over)*4-.012*over,side=.42*Math.sin(tilt)
 g.rotation.z=tilt;g.rotation.x=.5*(front-hind)-pitch*fold
 g.position.set(at.x+c*side,H(at.x,at.z)+high-.42*Math.cos(tilt),at.z-n*side)
 const e=Math.min(1,dt*8)
 u.legs.forEach((l,i)=>{
   const f=i<2,down=f?-1.35*front:1.3*hind,kick=(f?-.35:.35)+rub*.42*Math.sin(k*5+i*1.9)
   const dig=f?paw*-.75*Math.max(0,Math.sin(k*7+(k%2<1?0:9)))*((Math.floor(k)%2)===i?1:0):0
   l.rotation.x+=(down*(1-over)+kick*over+dig-l.rotation.x)*e
   l.position.y+=(.34-l.position.y)*e
 })
 b.hx+=((1.12*paw+.1*paw*Math.sin(k*6)-.35*front*(1-hind)-.2*over+.16*rub*wave)-b.hx)*Math.min(1,dt*6)
 b.hy+=((.25*paw*Math.sin(k*2.6)+.3*rub*Math.sin(k*2.3))-b.hy)*Math.min(1,dt*6)
 u.head.rotation.x=b.hx;u.head.rotation.y=b.hy;u.head.rotation.z=.22*shake*Math.sin(k*34+1)
 u.tail.rotation.z=.4*Math.sin(k*8)*Math.max(rub,shake,paw*.6);u.tail.rotation.x=0
 if(over>0){u.mud=u.mud||pigMud(g);u.mud.scale.x=d;u.wet=Math.max(u.wet||0,over*Math.min(1,(k-6.6)/6))}
 if(k>=MUD_BATH){g.rotation.x=g.rotation.z=0;u.head.rotation.z=0;g.position.set(at.x,H(at.x,at.z),at.z);u.bath=null}
}
function wartyWallow(poly,[wx,wz]){
 const dig=wartyPigLife(poly),xs=poly.map(q=>q[0]),zs=poly.map(q=>q[1]);let busy=null,first=true
 const x0=Math.min(...xs),z0=Math.min(...zs),dx=Math.max(...xs)-x0,dz=Math.max(...zs)-z0
 const any=()=>{for(let i=0;i<40;i++){const x=x0+Math.random()*dx,z=z0+Math.random()*dz;if(insideBy(x,z,poly,1)&&Math.hypot(x-wx,z-wz)>1.5)return [x,z]}return null}
 return g=>{
     const u=g.userData;u.due=first?12+Math.random()*15:80+Math.random()*60;first=false
     return {spot(){if(u.due<=0&&(!busy||busy===g)){busy=g;return [wx,wz]}return any()},
       atGoal:at=>{if(busy!==g||at[0]!==wx||at[1]!==wz)return 0
         u.trot=0;u.root=0;u.bath={k:0,side:Math.random()<.5?1:-1,at:g.position.clone(),hx:0,hy:0};return -(MUD_BATH+.4)},
       extra:(q,t,dt,mode,a)=>{
         if(u.bath){pigBath(g,t,dt);if(!u.bath){busy=null;u.due=150+Math.random()*120}}
         else{u.due-=dt;if(busy===g&&u.due<-45){busy=null;u.due=30}dig(q,t,dt,mode,a)}
         // Wet mud is dark. It dries paler and flakes off.
         if(u.wet>0&&u.mud){if(!u.bath)u.wet-=dt/240;u.mud.visible=u.wet>0;u.mud.material.opacity=Math.min(1,Math.max(0,u.wet)*1.5)
           u.mud.material.color.setScalar(.62+.45*(1-Math.max(0,u.wet)))}}}
 }
}
// Retain the shoulder pivots used by the digging and sunning poses.
// Wombat forepaws are especially broad, with projecting digging claws.
function marsupialFeet(g,c,wombat){
 const hip=wombat?.2:.16,w=wombat?.2:.1,d=wombat?.3:.2
 return [[-w,d],[w,d],[-w,-d],[w,-d]].map(([x,z])=>limb(g,x,hip,z,l=>{
   const fore=z>0,r=wombat?.075:.045,fur=wombat?'#584b3f':'#2c2621'
   B(l,c,0,.018,0,1.29*r,.68*hip,1.43*r)
   L(l,c,[0,0,fore?-.02:.02],[0,-hip*.73,0],r*.82)
   l.userData.paw=limb(l,0,-hip+r*.6,0,p=>{
     B(p,fur,0,0,.035,1.1*r,r*.6,r*1.44)
     const count=fore?5:4
     for(let i=0;i<count;i++){
       const t=i-(count-1)/2,x=t*r*.44,z=.035+r*(1.18-.072*t*t)
       B(p,fur,x,-.24*r,z,.26*r,.35*r,.49*r)
       if(fore)L(p,wombat?'#d0ba98':'#8f7d65',[x,-.25*r,z+.28*r],[x,-.5*r,z+.77*r],.144*r,cone)
     }
   })
 }))
}
// Level each paw at its ankle. Tilting the entire paw with the upper leg
// drove the long front claws underground and buried the rear feet at rest.
let PAW_LEVEL=null,PAW_TURN=null
function outbackPaws(g,wombat,walk,rest=0,dig=0){
 PAW_LEVEL=PAW_LEVEL||new T.Quaternion();PAW_TURN=PAW_TURN||new T.Euler()
 const u=g.userData,p=g.position,hip=wombat?.2:.16,s=g.scale.x
 const f=(wombat?.3:.2)*s,w=(wombat?.2:.1)*s,a=S(g.rotation.y),b=C(g.rotation.y)
 const pitch=Math.atan((H(p.x-a*f,p.z-b*f)-H(p.x+a*f,p.z+b*f))/(2*f))
 const roll=Math.atan((H(p.x+b*w,p.z-a*w)-H(p.x-b*w,p.z+a*w))*C(pitch)/(2*w))
 const sway=wombat&&walk&&!u.play?.115*u.legs[0].rotation.x:0,level=(u.rock||0)+(u.tip||0)
 g.rotation.x=pitch+.105*dig+(u.rock||0)
 // Wombats walk with a waddle: the barrel rolls from side to side over the planted feet.
 g.rotation.z=roll+(u.wside?1:-1)*.04*dig+sway
 p.y=H(p.x,p.z)-(wombat?.034:.08)*s*rest
 const v=u.pawPoint??=new V()
 for(const leg of u.legs){
   const paw=leg.userData.paw
   paw.quaternion.copy(leg.quaternion).invert()
   if(sway||level)paw.quaternion.multiply(PAW_LEVEL.setFromEuler(PAW_TURN.set(-level,0,-sway)))
   leg.position.y=hip
   v.copy(paw.position).applyQuaternion(leg.quaternion).add(leg.position)
   v.y-=hip+paw.position.y
   v.z+=.035
   v.multiplyScalar(s).applyQuaternion(g.quaternion).add(p)
   const x=leg.rotation.x,delta=(leg.userData.lastAngle??x)-x
   leg.userData.lastAngle=x
   const lift=dig?paw.position.y*(C(x)-1)+.01*dig:
     walk&&delta>0?.019*Math.max(0,1-(x/(wombat?.5:.6))**2):0
   leg.position.y+=((H(v.x,v.z)-v.y)/s+lift)/(C(g.rotation.x)*C(g.rotation.z))
 }
}
function wombatActor(x,z,a){
 const c='#7d6c5a',g=group(scene,x,H(x,z),z,a);g.scale.setScalar(.64)
 B(g,c,0,.32,0,.332,.286,.5,round)
 g.userData.head=limb(g,0,.33,.4,p=>{
   B(p,c,0,0,.08,.24,.22,.22,round);B(p,'#3a302a',0,-.03,.28,.1,.08,.06,round)
   for(const s of [-1,1]){
     B(p,c,s*.133,.181,.06,.062,.078,.043,round)
     B(p,'#4c3f35',s*.133,.192,.092,.04,.048,.016)
     B(p,'#978170',s*.093,-.084,.231,.077,.063,.071)
     B(p,'#1e1a18',s*.133,.05,.254,.024)
     B(p,'#211c19',s*.047,-.045,.332,.015,.01,.009)
   }})
 g.userData.legs=marsupialFeet(g,c,true)
 g.userData.species='wombat'
 return g
}
// Wombats at rest: now and then one digs, front feet scratching fast in turn with the nose down and loose dirt flying
// back between its hind legs (wombats are powerful diggers); other times it flops flat on its belly with legs splayed to
// doze. Guesses: how often, how long.
// Digging style (SDZWA fact sheet "Wombats", Behavior & Ecology, updated 2026-01-14: "Digs several strokes with one
// forefoot then switches sides"): four quick strokes with one front foot, the other planted and the body leaning a
// little onto it, then four with the other, the dirt flying back on the digging side. Estimates: strokes per side,
// stroke rate (about 2.5 a second), the lean.
let wombatDirt=null
function wombatHold(at,g){const u=g.userData;if(Math.random()<.5){u.ww=Math.random()<.55?'dig':'flop';u.wd=u.ww==='dig'?7+Math.random()*8:20+Math.random()*30;return u.wd+.3}return 0}
function wombatLife(g,t,dt,mode){const u=g.userData,L4=u.legs,h=u.head
 if(mode==='walk'||!u.ww||(u.wd-=dt)<=0){
   if(u.ww){u.ww=null;u.wk=0;for(const l of L4){l.rotation.z=0;if(mode!=='walk')l.rotation.x=0}if(u.dirt)u.dirt.visible=false}
   return outbackPaws(g,true,mode==='walk')
 }
 u.wk=Math.min(1,(u.wk||0)+dt*2,u.wd*2)
 if(u.ww==='dig'){const sr=t*2.5+(u.wo??(u.wo=Math.random()*8)),side=Math.floor(sr/4)%2;u.wside=side;h.rotation.x=.5*u.wk;L4[side].rotation.x=-.9*Math.max(0,Math.sin((sr%1)*Math.PI*2))*u.wk;L4[1-side].rotation.x=0
   if(!u.dirt){wombatDirt=wombatDirt||new T.MeshLambertMaterial({color:'#7a5e43'});const d=u.dirt=new T.Group();for(let i=0;i<5;i++){const m=new T.Mesh(new T.SphereGeometry(.035,5,3),wombatDirt);m.userData.o=i/5;d.add(m)}g.add(d)}
   u.dirt.visible=true;u.dirt.children.forEach(m=>{const q=(t*1.6+m.userData.o)%1;m.position.set((m.userData.o-.4)*.2+(side?.1:-.1),.05+.5*q-.9*q*q,.25-1.1*q)})}
 else{h.rotation.x=.15;L4.forEach((l,i)=>{l.rotation.z=(i%2?1:-1)*.62*u.wk;l.rotation.x=(i<2?-.4:.4)*u.wk})}
 outbackPaws(g,true,false,u.ww==='flop'?u.wk:0,u.ww==='dig'?u.wk:0)
}
// Somewhere to stroll to in a straight line without going through the log or the mound. solids: [ax,az,bx,bz,r]
function wombatGap(x,z,solids){let m=9;for(const [a,b,c,d,r] of solids){const ex=c-a,ez=d-b,f=Math.max(0,Math.min(1,((x-a)*ex+(z-b)*ez)/(ex*ex+ez*ez||1)));m=Math.min(m,Math.hypot(x-a-ex*f,z-b-ez*f)-r)}return m}
function wombatSpot(g,poly,solids){
 const p=g.position,xs=poly.map(q=>q[0]),zs=poly.map(q=>q[1]),x0=Math.min(...xs),x1=Math.max(...xs),z0=Math.min(...zs),z1=Math.max(...zs)
 for(let i=0;i<60;i++){const x=x0+Math.random()*(x1-x0),z=z0+Math.random()*(z1-z0);if(!insideBy(x,z,poly,1)||wombatGap(x,z,solids)<.3||g.userData.eager&&i<40&&!g.userData.eager(x,z))continue
   const d=Math.hypot(x-p.x,z-p.z);let ok=true;for(let r=.4;r<d&&ok;r+=.2)ok=wombatGap(p.x+(x-p.x)*r/d,p.z+(z-p.z)*r/d,solids)>.24
   if(ok)return [x,z]}
 return null
}
// A wombat's burst of play: it freezes on stiff front legs, jerks its head and shoulders up, tosses its head, bounces off
// all four feet, gallops across the yard, stops dead and races back, and chases its own tail. Sources and guesses are in
// habitats/wombat.md. solids: [ax,az,bx,bz,r] the log and the mound. stage: the open ground where visitors can see it.
function wombatPlay(g,wander,poly,solids,stage=()=>true){
 const u=g.userData,p=g.position,ease=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)}
 let next=15+Math.random()*35,seq=null,k=0,i=0,goal=null,v=0,ph=0,way=1,yaw=0
 const open=(x,z)=>{
   if(!insideBy(x,z,poly,.55)||!stage(x,z)||trunkGap(x,z)<.45)return false
   if(wombatGap(x,z,solids)<.32)return false
   for(const o of ACTORS)if(o.g!==g&&o.g.visible&&o.g.userData.species==='wombat'&&Math.hypot(o.g.position.x-x,o.g.position.z-z)<1.1)return false
   return true}
 const lane=()=>{for(let n=0;n<40;n++){const a=Math.random()*6.3,d=2.4+Math.random()*4.5,sx=Math.sin(a),sz=Math.cos(a);let ok=true;for(let r=.2;r<=d+.3&&ok;r+=.2)ok=open(p.x+sx*r,p.z+sz*r);if(ok)return [p.x+sx*d,p.z+sz*d]}return null}
 const legs=(f,h,e)=>u.legs.forEach((l,j)=>l.rotation.x+=((j<2?f:h)-l.rotation.x)*e)
 const step=()=>{i++;k=0;goal=null}
 return (a,t,dt)=>{
   next-=dt;u.eager=next<=0&&stage
   if(!seq){if(next>0||u.ww||!open(p.x,p.z))return wander(a,t,dt)
     seq=['still','jerk','toss','hop','dash','stop','dash','stop',...(Math.random()<.6?['spin']:['hop']),'dash','stop','hop','rest'];i=0;k=0;v=0}
   const e=Math.min(1,dt*18),h=u.head,m=seq[i];k+=dt;u.play=m
   let lift=0,tilt=0,rest=0,run=false,hx=0,hy=0,hz=0
   if(m==='still'){legs(-.12,.05,e);hx=.12;if(k>1.3)step()}
   else if(m==='jerk'){const q=Math.sin(Math.PI*Math.min(1,(k%.42)/.3));tilt=-.24*q;hx=-.4*q;legs(-.12-.3*q,.05,e);if(k>.84)step()}
   else if(m==='toss'){hz=.35*Math.sin(k*13);hy=.5*Math.sin(k*13+.6);hx=-.2;legs(-.1,.05,e);if(k>1)step()}
   else if(m==='hop'){if(k===dt){way=Math.random()<.5?1:-1;yaw=0}
     const f=(k-.14)/.34;if(f<0){rest=.9*ease(k/.14);legs(-.25,.25,e)}else if(f<1){lift=.6*f*(1-f);tilt=-.16*Math.cos(Math.PI*f);legs(-.65*Math.sin(Math.PI*f),.75*Math.sin(Math.PI*f),e);const y=way*.7*ease(f);g.rotation.y+=y-yaw;yaw=y;hz=.25*way}else legs(0,0,e)
     if(k>.62)step()}
   else if(m==='dash'){if(!goal){goal=lane();if(!goal){step();return outbackPaws(g,true,false)}}
     const dx=goal[0]-p.x,dz=goal[1]-p.z,d=Math.hypot(dx,dz),off=wrapA(Math.atan2(dx,dz)-g.rotation.y);g.rotation.y+=Math.max(-7*dt,Math.min(7*dt,off))
     v=Math.abs(off)>.35?v*.8:Math.min(2.8,v+7*dt,Math.sqrt(2*13*d)+.1);const s=Math.min(d,v*dt);if(d>.001){p.x+=dx/d*s;p.z+=dz/d*s}
     run=true;ph+=dt*(9+6*v);if(d<.04||k>6){v=0;step()}}
   else if(m==='stop'){tilt=.1*Math.sin(Math.PI*Math.min(1,k/.3));legs(-.4*(1-ease((k-.3)/.3)),0,e);hx=-.15;if(k>.75)step()}
   else if(m==='spin'){if(k===dt){way=Math.random()<.5?1:-1}
     const w=5.2*ease(k/.4)*ease((2.7-k)/.4);g.rotation.y+=way*w*dt;p.x+=Math.sin(g.rotation.y)*w*.13*dt;p.z+=Math.cos(g.rotation.y)*w*.13*dt;hy=way*.85*Math.min(1,w);run=true;ph+=dt*(5+2.4*w);if(k>=2.7)step()}
   else{legs(0,0,Math.min(1,dt*6));if(k>1){seq=null;u.play=null;u.rock=u.tip=0;next=75+Math.random()*110;u.fresh=true;return wander(a,t,dt)}}
   const c=Math.min(1,dt*20);h.rotation.x+=(hx-h.rotation.x)*c;h.rotation.y+=(hy-h.rotation.y)*c;h.rotation.z+=(hz-h.rotation.z)*c
   u.rock=0
   if(run){const n=.75*Math.min(1,.35+v/2);u.legs.forEach((l,j)=>l.rotation.x+=(n*Math.sin(ph+(j<2?0:2.5)+(j%2)*.45)-l.rotation.x)*Math.min(1,dt*30));u.rock=.07*Math.cos(ph)*Math.min(1,v);lift=.035*Math.min(1,v)*Math.max(0,Math.sin(ph+1))}
   u.tip=tilt;outbackPaws(g,true,run,rest)
   // Tip about the feet that stay down, then leave the ground.
   g.rotation.x+=tilt;p.y+=.3*g.scale.x*Math.abs(Math.sin(tilt))*(lift?0:1)+lift
 }
}
function devilActor(x,z,a){
 const c='#211e1d',g=group(scene,x,H(x,z),z,a);g.scale.setScalar(.695)
 B(g,c,0,.25,0,.18,.17,.34,round)
 for(const side of [-1,1]){
   B(g,'#e3dfd4',side*.112,.222,.241,.04,.106,.029,round).rotation.x=-.38
   B(g,'#e3dfd4',side*.056,.15,.248,.079,.036,.034).rotation.z=.47*side
 }
 g.userData.tail=limb(g,0,.257,-.294,t=>{
   L(t,c,[0,0,0],[0,-.055,-.185],.041);B(t,c,0,-.055,-.185,.042)
   L(t,c,[0,-.055,-.178],[0,-.082,-.403],.042,cone)
 })
 g.userData.head=limb(g,0,.3,.3,p=>{
   B(p,c,0,0,.06,.15,.14,.16,round)
   B(p,'#362c2b',0,-.028,.191,.084,.054,.095,round)
   B(p,'#0d0d0d',0,-.018,.273,.047,.031,.021)
   for(const s of [-1,1]){
     B(p,'#85563a',s*.095,.034,.178,.018);B(p,'#160f11',s*.099,.035,.188,.013)
   }})
 // The ears are a part of their own, with their own material, so they can flush (devilEars).
 g.userData.ears=limb(g.userData.head,0,0,0,p=>{for(const s of [-1,1]){
   B(p,'#803834',s*.097,.121,.019,.051,.066,.024,round)
   B(p,'#d98a8a',s*.097,.128,.035,.039,.051,.016)
 }})
 g.userData.jaw=limb(g.userData.head,0,-.058,.098,j=>{
   B(j,c,0,-.027,.077,.087,.037,.106,round);B(j,'#c4667a',0,-.002,.078,.074,.019,.094)
   for(const s of [-1,1])L(j,'#f2eee4',[s*.049,0,.127],[s*.043,.044,.127],.013,cone)
 })
 g.userData.legs=marsupialFeet(g,c,false)
 g.userData.species='Tasmanian devil'
 return g
}
// The Tasmanian devil's famous gape: now and then, at rest, one opens its jaws astonishingly wide in a huge "yawn" that
// shows the pink mouth and teeth (more a display of unease than tiredness), holds it a moment, then snaps shut.
// Guesses: how often, how long.
// Devils lie in the sun (SDZWA fact sheet "Tasmanian Devil", Behavior & Ecology, updated 2026-01-14, Activity Cycle:
// "Usually nocturnal; will come out during the day to lie in sun"). About one stop in three, a devil flops down flat on
// its belly, forelegs stretched out in front and hind legs out behind, chin low, and lies there in the sun for a minute
// or two before scrambling up again. Estimates: how often, how long, the pose.
// The devils' face-off: sources and guesses are in habitats/tasmanian-devil.md. One walks up to the other nose to nose,
// their ears flush red, one sneezes, both gape, and most times they stand up on hind legs and tails, forepaws on each
// other, and wrestle with open jaws. Then the loser trots off.
function devilEars(u){
 for(const m of u.ears.children){if(!m.isMesh)continue
   if(!u.earMat){const o=m.material,c=u.earMat=o.clone();c.onBeforeCompile=o.onBeforeCompile;c.customProgramCacheKey=o.customProgramCacheKey}
   m.material=u.earMat;const f=u.flush||0;m.material.color.setRGB(1+.12*f,1-.6*f,1-.62*f)}
}
function devilStep(me,x,z,v,t,dt,a){
 const g=me.g,u=g.userData,p=g.position,dx=x-p.x,dz=z-p.z,d=Math.hypot(dx,dz),off=wrapA(Math.atan2(dx,dz)-g.rotation.y)
 g.rotation.y+=Math.max(-3.2*dt,Math.min(3.2*dt,off))
 const m=Math.min(d,v*dt*Math.max(0,Math.cos(off)));if(d>.001){p.x+=dx/d*m;p.z+=dz/d*m}
 me.ph=(me.ph||0)+(m+Math.abs(off)*dt*.1)/.36*Math.PI*2
 u.legs.forEach((l,i)=>l.rotation.x=.6*Math.min(1,.35+m/dt)*Math.sin(me.ph+(i===0||i===3?0:Math.PI)))
 u.head.rotation.x*=.9;u.head.rotation.y*=.9;devilLife(g,t,dt,'walk');return d
}
function devilRoom(x,z){return insideBy(x,z,DEVIL_YARD,.7)&&trunkGap(x,z)>.6&&Math.hypot(x-180,z+10)>1.7&&Math.hypot(x-188,z+9)>1.5}
function devilStart(pair){
 const k=Math.random()<.5?0:1,A=pair[k],B=pair[1-k],p=A.g.position,q=B.g.position,d=Math.hypot(p.x-q.x,p.z-q.z)
 if(d<1||d>11)return false
 const n=[(p.x-q.x)/d,(p.z-q.z)/d]
 for(let r=-.5;r<d;r+=.4)if(!devilRoom(q.x+n[0]*r,q.z+n[1]*r))return false
 const S={A,B,k:-1,go:0,n,q:[q.x,q.z],M:[q.x+n[0]*.43,q.z+n[1]*.43],wr:Math.random()<.75?6+Math.random()*4:0,loser:Math.random()<.5?A:B}
 for(const w of [A,B]){w.sp=S;w.g.userData.sun=0;w.g.userData.dy=0;w.to=null}
 return true
}
function devilSpar(S,me,t,dt,a){
 const g=me.g,u=g.userData,p=g.position,lead=me===S.A,dir=lead?-1:1,e=Math.min(1,dt*6),s=g.scale.x,sm=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)}
 const face=Math.atan2(S.n[0]*dir,S.n[1]*dir);u.dn=20+Math.random()*20
 if(S.k<0){
   if(lead&&u.sk>0){u.head.rotation.x*=1-e;devilLife(g,t,dt,'look')} // up from sunbathing first
   else if(lead){S.go+=dt;if(devilStep(me,S.q[0]+S.n[0]*.86,S.q[1]+S.n[1]*.86,.8,t,dt,a)<.015)S.k=0;else if(S.go>20)devilPart(S)}
   else{g.rotation.y+=Math.max(-2*dt,Math.min(2*dt,wrapA(face-g.rotation.y)));u.legs.forEach(l=>l.rotation.x*=1-e);u.head.rotation.x+=(.1-u.head.rotation.x)*e;u.head.rotation.y*=1-e;devilLife(g,t,dt,'look')}
   return}
 if(lead)S.k+=dt
 const k=S.k,W=7.2,end=W+S.wr
 if(k>=end&&me===S.loser&&!me.to){me.to=[p.x,p.z];for(const an of [0,.6,-.6,1.2,-1.2]){const x=p.x-Math.sin(face+an)*3,z=p.z-Math.cos(face+an)*3;if(devilRoom(x,z)&&devilRoom((x+p.x)/2,(z+p.z)/2)){me.to=[x,z];break}}}
 if(me.to){if(devilStep(me,me.to[0],me.to[1],1.2,t,dt,a)<.05||k>end+5)devilPart(S);return}
 // Nose to nose, ears flushing.
 u.flush=Math.max(u.flush||0,sm((k-.6)/2.2));g.rotation.y+=wrapA(face-g.rotation.y)*e
 u.legs.forEach(l=>l.rotation.x*=1-e);u.head.rotation.y*=1-e;u.head.rotation.z*=1-e;devilLife(g,t,dt,'look')
 const off=lead?0:.9,sn=k-1.7-off*1.2,sneeze=sn>0&&sn<.5?Math.sin(Math.PI*Math.min(1,sn/.18))*(sn<.18?-.25:0)+(sn>=.18?.45*Math.sin(Math.PI*(sn-.18)/.32):0):0
 const gp=sm((k-3.9-off)/.5)*sm((7-k)/.4),up=S.wr?sm((k-W+.3)/.9)*sm((end-k)/.6):0
 const w=k-W,push=.07*Math.sin(w*1.9)+.03*Math.sin(w*4.3),th=up*(1.02+.07*Math.sin(w*2.6+off*3))
 u.head.rotation.x=(.12+sneeze)*(1-gp)*(1-up)-.42*gp*(1-up)+(th*.8-.05+.12*Math.sin(w*3.1+off*2))*up
 u.head.rotation.y=(.4+.16*Math.sin(w*2.3))*up;u.head.rotation.z=.3*Math.sin(w*2.3+off)*up
 u.jaw.rotation.x=1.2*gp*(1-up)+(.75+.3*Math.sin(w*5.2+off*4))*up
 // Up on its hind legs: the hind paws stay planted, a little closer to the other devil than when it stood on all fours.
 const D=(1.138+(.52-1.138)*up)/2,hx=S.M[0]-S.n[0]*dir*D+S.n[0]*push*up,hz=S.M[1]-S.n[1]*dir*D+S.n[1]*push*up,h=.16,sn1=Math.sin(th),cs=Math.cos(th),fw=(.2+h*sn1-.2*(1-cs))*s
 p.x=hx+S.n[0]*dir*fw;p.z=hz+S.n[1]*dir*fw
 if(up>0){
   p.y=H(hx,hz)+(h-h*cs+.2*sn1)*s;g.rotation.x=g.rotation.x*(1-up)-th
   u.legs.forEach((l,i)=>{const paw=l.userData.paw;l.position.y+=(h-l.position.y)*up;l.rotation.x=i>1?th:(-.35+.22*Math.sin(w*4.6+i*2+off))*up;paw.rotation.x=i>1?0:.35*up})
   u.tail.rotation.x=th+.12*up;u.tail.rotation.y*=1-up
 }else u.tail.rotation.x=0
}
function devilPart(S){for(const w of [S.A,S.B]){w.sp=null;w.to=null;const u=w.g.userData;u.tail.rotation.x=0;u.head.rotation.z=0;for(const l of u.legs)l.rotation.x=0;outbackPaws(w.g,false,false)}S.pair.next=150+Math.random()*180}
function devilPair(){
 const pair=[];pair.next=40+Math.random()*60
 return (g,brain)=>{const me={g};pair.push(me);devilEars(g.userData)
   return (a,t,dt)=>{const u=g.userData
     if(u.flush>0){u.flush=Math.max(0,u.flush-dt/25);devilEars(u)}
     if(me.sp){devilSpar(me.sp,me,t,dt,a);return}
     brain(a,t,dt)
     if(me===pair[0]&&pair.length>1){pair.next-=dt;if(pair.next<=0){if(devilStart(pair))pair[0].sp.pair=pair;else pair.next=3}}}}
}
function devilHold(at,g){const u=g.userData;if(Math.random()<.35){u.sun=40+Math.random()*80;return u.sun+.6}return 0}
function devilLife(g,t,dt,mode){const u=g.userData;u.tail.rotation.y=(mode==='walk'?.24:.065)*Math.sin(t*(mode==='walk'?6:1.8));u.dn=(u.dn??10+Math.random()*30)-dt;u.dy=u.dy||0
 if(mode==='walk'){if(u.sk){u.sk=0;u.legs.forEach(l=>l.rotation.x=0);u.head.rotation.x=0}u.sun=0}
 else if(u.sun>0||u.sk>0){u.sun-=dt;u.sk=Math.max(0,Math.min(1,(u.sk||0)+(u.sun>0?dt*1.5:-dt*2.5)));const k=u.sk*u.sk*(3-2*u.sk)
   u.legs.forEach((l,i)=>l.rotation.x=(i<2?-1.15:1.15)*k);u.head.rotation.x=.3*k+.02*Math.sin(t*1.3)*k}
 outbackPaws(g,false,mode==='walk',(u.sk||0)**2*(3-2*(u.sk||0)))
 if(mode!=='walk'&&u.dn<=0&&!u.dy){u.dy=2.2;u.dn=25+Math.random()*45}
 if(u.dy>0){u.dy=Math.max(0,u.dy-dt);const k=Math.sin(Math.PI*Math.min(1,(2.2-u.dy)/2.2));u.jaw.rotation.x=1.25*Math.min(1,k*1.4);u.head.rotation.x=-.45*k}else u.jaw.rotation.x*=.8}
function tortoiseActor(x,z,a){
 const g=group(scene,x,H(x,z),z,a)
 g.scale.setScalar(.86)
 B(g,'#3f3a31',0,.49,0,.62,.43,.773,round);B(g,'#58503f',0,.3,0,.64,.12,.8,round)
 for(let j=0;j<20;j++){
   const a=j*Math.PI/10
   B(g,j%2?'#635442':'#584e40',.59*Math.sin(a),.357,.757*Math.cos(a),.115,.055,.046).rotation.y=a}
 for(let i=-2;i<=2;i++){
   const z=i*.249
   B(g,'#524b3d',0,.875-.025*i*i,z,.23,.06,.151,round).rotation.x=i*.18
   for(const s of [-1,1]){const plate=B(g,'#494337',s*.34,.807-.035*i*i,z,.185,.06,.165,round)
     plate.rotation.set(i*.24,0,-s*.51)}}
 g.userData.head=limb(g,0,.35,.62,p=>{B(p,'#716451',0,.042,.152,.145,.13,.254,round).rotation.x=-.2
   for(let i=0;i<4;i++)B(p,'#81715e',0,.070+.011*i,.232+.047*i,.12-.006*i,.111-.004*i,.078)
   B(p,'#7a6f5c',0,.12,.48,.118,.099,.15,round)
   B(p,'#574833',0,.083,.544,.082,.015,.082)
   g.userData.jaw=limb(p,0,.075,.46,j=>{B(j,'#94836a',0,-.009,.07,.081,.026,.082)
   })
   g.userData.bit=limb(g.userData.jaw,0,.022,.13,j=>B(j,'#7d9c4e',0,0,0,.05,.016,.045));g.userData.bit.visible=false
   for(const s of [-1,1]){B(p,'#211e19',s*.101,.14,.55,.017);B(p,'#332c24',s*.033,.136,.621,.009)}})
 g.userData.legs=[[-1,1],[1,1],[-1,-1],[1,-1]].map(([s,d])=>limb(g,s*.385,.32,d*.438,l=>{
   const fore=d>0,x=s*(fore?.137:.078),z=fore?.127:-.059
   B(l,'#655b4b',s*.043,-.035,d*.035,.128,.165,.132).rotation.z=s*.49
   B(l,'#746955',x*.78,-.146,z*.72,.115,.148,.122).rotation.x=fore?-.47:.22
   B(l,'#655b4b',x,-.254,z,.119,.066,.138,round)
   for(let i=-2;i<=2;i++)B(l,'#baa887',x+i*.036,-.288,z+.117-.008*i*i,.017,.023,.028)
   if(fore)for(let i=-1;i<=1;i++)B(l,'#84745d',x*.67+i*.052,-.128,z+.074-.009*i*i,.033,.046,.028)
 }))
 g.userData.species='Galápagos tortoise'
 return g
}
// Galapagos tortoises at rest: now and then one rises up tall, legs straightened under the shell and neck stretched
// high (their dominance display, and how they stand for a keeper's neck scratch), holds it, then sinks back down; or it
// draws its head back into the shell and dozes for a while. Guesses: how often and how long.
// Long rests (SDZWA fact sheet "Galapagos Tortoises", Behavior & Ecology, updated 2026-01-14: "Rest about 16 hours per
// day"; "Rest in sun/shade for much of the day"; resting, they "Rest plastron on ground", "Relax limbs", "Rest head on
// plastron or on ground"; "Warmer hours: head and limbs extended"; "Cooler hours: head and limbs withdrawn"). Half the
// time it stops, a tortoise settles its shell flat on the ground for a few minutes. In the warm middle of the day (on the
// zoo clock) its legs sprawl out and its neck lies stretched along the ground; in the cooler morning and late
// afternoon it pulls head and legs in. Estimates: the warm hours (11:00-16:00, 10:00-17:00 from May to October), how often
// and how long they rest, the poses.
function tortoiseWarm(){const {month:m,hour:h}=habitatClock();return m>=4&&m<=9?h>=10&&h<17:h>=11&&h<16}
function tortoiseHold(at,g){const u=g.userData;if(Math.random()<.5){u.rest=120+Math.random()*240;u.warm=tortoiseWarm();return u.rest+1.6}return 0}
// Neck contests (same fact sheet, Social Behavior, Dominance behaviors, read 2026-12-18: "Establish dominance ranks by
// stretching necks and comparing neck lengths (Schafer 1982; Orenstein 2012) 'He who can stretch his neck highest wins.'
// Observed in both saddleback and domed GGTs"; "Compete for food, mates, and resting sites"). Every few minutes a tortoise
// that has stopped plods up to another stopped tortoise within 10 m (either one gets up first if it was resting), which
// turns to face it; head to head,
// both push up tall on straightened legs and stretch their necks as high as they go, heads swaying a little, for 8-14 s.
// Then the loser drops its neck, pulls its head in and turns away, and the winner sinks back down. Estimates: how often,
// the distances, how long, the poses, who wins (chance).
function tortoiseRise(g){const F=g.userData.fo,W=g.userData.wal;if(W)return Math.max(.05,W.T-W.k+.05);return F?Math.max(1,(F.ph==='approach'?110-F.k:0)+F.dur+6-(F.ph==='approach'?0:F.k)):0}
function tortoiseFaceOff(g,t,dt,mode,u,h){const F=u.fo,me=F.a===g,o=me?F.b:F.a,p=g.position,q=o.position,e=Math.min(1,dt*3)
 if(mode==='walk'||o.userData.md==='walk'||o.userData.fo!==F){u.fo=null;u.facing=0;return false}
 if(me){F.k+=dt;if(F.ph==='approach'&&F.k>110){u.fo=o.userData.fo=null;return false}}
 const face=Math.atan2(q.x-p.x,q.z-p.z),d=Math.hypot(q.x-p.x,q.z-p.z)
 let up=0,tuck=0
 if(F.ph==='approach'){g.rotation.y+=Math.max(-.4*dt,Math.min(.4*dt,wrapA(face-g.rotation.y)))
   if(me){if(d>1.5&&Math.abs(wrapA(face-g.rotation.y))<.5){const v=Math.min(d-1.5,.12*dt);p.x+=Math.sin(g.rotation.y)*v;p.z+=Math.cos(g.rotation.y)*v;u.legs.forEach((l,i)=>l.rotation.x=.3*Math.sin(t*2.2+(i===0||i===3?0:Math.PI)))}
     else u.legs.forEach(l=>l.rotation.x*=1-e)
     if(d<=1.52&&Math.abs(wrapA(face-g.rotation.y))<.15&&Math.abs(wrapA(face+Math.PI-o.rotation.y))<.25){F.ph='face';F.k=0}}}
 else{const k=F.k,D=F.dur,lose=F.win!==g,end=lose?D-3.5:D,r=Math.max(0,Math.min(1,k/1.5,(end+1.5-k)/1.5));up=r*r*(3-2*r)
   if(lose&&k>D-3.5){const w=Math.min(1,(k-D+3.5)/1.5);tuck=w*w*(3-2*w);g.rotation.y+=Math.max(-.4*dt,Math.min(.4*dt,wrapA(face+Math.PI-g.rotation.y)))}
   else g.rotation.y+=wrapA(face-g.rotation.y)*e
   u.legs.forEach(l=>l.rotation.x*=1-e);u.facing=up>.9?1:0
   if(me&&k>D+1.6){for(const x of [g,o]){const v=x.userData;v.fo=null;v.facing=0;v.tw=null;v.tk=F.win===x?0:1;v.last='tuck';v.foN=240+Math.random()*300}return true}}
 const sw=.08*Math.sin(t*1.3+(me?0:1.7))*up
 // Ease out of standing tall, or out of the shell, if it was doing either when the contest began.
 u.tk=Math.max(0,(u.tk||0)-dt/1.5);const was=u.tk*u.tk*(3-2*u.tk),hi=u.last==='tall'?was:0,tu=Math.max(tuck,u.last==='tuck'?was:0)
 g.position.y=H(p.x,p.z)+(.22*up+.18*hi-.128*tu)*g.scale.y;u.legs.forEach(l=>l.scale.y=1+.6875*up+.56*hi-.4*tu)
 h.position.set(0,.35+.18*up+.12*hi,.62+.14*up+.08*hi-.3*tu);h.rotation.x=-1.15*up-.85*hi+sw+.2*tu;h.rotation.y=.15*Math.sin(t*.7+(me?0:2))*up;h.scale.setScalar(1-.3*tu)
 return true}
// Feeding (sources in habitats/galapagos-tortoise.md): cactus pads and romaine lie on the ground, and a tortoise plods up to
// one, reaches down, clamps it in its beak, tugs a piece off and gulps it, until that one is gone.
// Wallowing (sources in the same file): a stone-ringed mud pan. A tortoise plods in through the gap on the yard side, so it
// faces the path, shuffles down until the mud reaches the rim of its shell, soaks, and leaves with the mud drying on it.
const TORT_PAN={x:60.3,z:449.6,rx:1.9,rz:1.45,dir:[.3,.954],busy:null}
TORT_PAN.gate=[TORT_PAN.x+3.2*TORT_PAN.dir[0],TORT_PAN.z+3.2*TORT_PAN.dir[1]]
function tortoiseCoat(g){const c=g.userData.coat=limb(g,0,0,0,p=>{B(p,'#4d3b2b',0,.31,0,.715,.15,.835,round)
   // A smear follows the shell and ends in an uneven tide line.
   const m=new T.SphereGeometry(1,60,8,0,tau,1.12,.75),q=m.attributes.position
   for(let i=0;i<q.count;i++){const a=Math.atan2(q.getX(i),q.getZ(i)),y=q.getY(i),top=Math.max(0,(y+.29)/.73),Y=y+top*(.13*Math.sin(a*5+1)+.09*Math.sin(a*11)+.05*Math.sin(a*23+2)),R=Math.sqrt(1-Y*Y);q.setXYZ(i,R*Math.sin(a),Y,R*Math.cos(a))}
   m.computeVertexNormals();add(p,m,'#544230',0,.49,0,.652,.452,.805)});c.visible=false;return c}
function tortoiseMuddy(g,left=90+Math.random()*110,k=0){const p=g.position,h=g.userData.head.position;g.userData.wal={k,left,p:p.clone(),yaw:g.rotation.y,ph:0,by:p.y-H(p.x,p.z),hy:h.y-.35,hz:h.z-.62,ls:g.userData.legs[0].scale.y-1};g.userData.wet=g.userData.wet||0;return g.userData.wal}
function tortoiseWallow(g,t,dt){const u=g.userData,W=u.wal,p=g.position,P=TORT_PAN,h=u.head,sm=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)}
 const dx=P.x-W.p.x,dz=P.z-W.p.z,d=Math.hypot(dx,dz),want=d>.05?Math.atan2(dx,dz):W.yaw,off=wrapA(want-W.yaw),T1=Math.abs(off)/.3,T2=d/.12,T3=9,end=T1+T2+T3+W.left,T4=3;W.T=end+T4;W.k+=dt;const k=W.k
 const go=Math.max(0,Math.min(d,(k-T1)*.12)),moving=k<T1+T2;p.x=W.p.x+dx*(d?go/d:0);p.z=W.p.z+dz*(d?go/d:0);g.rotation.y=W.yaw+off*(T1?Math.min(1,k/T1):1)
 W.ph+=moving?dt*.12/(4*.32*g.scale.x*Math.sin(.3))*tau:0;const a=moving?.3*Math.min(1,k,(T1+T2-k)*1.5):0
 const q=k-T1-T2,set=sm(q/T3)*(1-sm((k-end)/T4)),rock=q>0&&q<T3?Math.sin(q*2.1)*Math.sin(Math.PI*q/T3):0
 // Whatever pose it arrived in eases away first.
 const was=1-sm(k/1.5)
 u.legs.forEach((l,i)=>{l.rotation.x=a*Math.sin(W.ph+(i===0||i===3?0:Math.PI));l.rotation.z=0;l.scale.y=1-.45*set+W.ls*was})
 p.y=H(p.x,p.z)-(.175*g.scale.y+.06)*set+W.by*was;g.rotation.z=.045*rock
 // Neck out over the mud, chin low, with a slow look from side to side.
 h.scale.setScalar(1);h.position.set(0,.35+.12*set+W.hy*was,.62+.02*set+W.hz*was);h.rotation.x+=(-.12*set-h.rotation.x)*Math.min(1,dt*3);h.rotation.y+=((q>T3?.5*Math.sin(k*.21)*Math.sin(k*.077+1):0)-h.rotation.y)*Math.min(1,dt*1.5)
 u.soak=set;if(set>.5)u.wet=1
 if(k>=W.T){u.wal=null;u.soak=0;u.out=true;g.rotation.z=0;u.tk=0;u.tw=null;u.due=240+Math.random()*300}}
// Clear to walk in: no other tortoise beside the line from here to the pan.
function tortoiseWay(g){const P=TORT_PAN,p=g.position,dx=P.x-p.x,dz=P.z-p.z;return (P.herd||[]).every(o=>{if(o===g)return true;const q=o.position,k=Math.max(0,Math.min(1,((q.x-p.x)*dx+(q.z-p.z)*dz)/(dx*dx+dz*dz||1)));return Math.hypot(p.x+dx*k-q.x,p.z+dz*k-q.z)>1.9})}
function tortoisePan(g,dt){const u=g.userData,P=TORT_PAN,r=Math.hypot(g.position.x-P.x,g.position.z-P.z),k=Math.max(0,Math.min(1,(1.9-r)/1.1))
 u.pan=r<3;g.position.y-=.1*k*k*(3-2*k);u.due=(u.due??50+Math.random()*200)-dt
 if(P.busy===g&&!u.wal&&(u.out?r>2.7:u.due<-240)){P.busy=null;u.out=false;u.due=Math.max(u.due,60)}
 // The mud dries, shrinks and flakes away over a few minutes.
 if(u.coat&&u.wet>0){if(!u.wal)u.wet-=dt/260;const w=Math.max(0,u.wet);u.coat.visible=w>0;u.coat.scale.set(.89+.11*Math.min(1,w*2),.8+.2*Math.min(1,w*2),.89+.11*Math.min(1,w*2))}}
function tortoiseMudTime(){const h=habitatClock().hour;return tortoiseWarm()?1:h<6.5||h>=18.5?2:0}
function tortoiseFood(x,z){const L=[]
 for(let i=0;i<10;i++){const a=i*2.4,d=.55+.5*Math.sqrt(i),X=x+d*Math.cos(a)*1.5,Z=z+d*Math.sin(a),pad=i%5<3,g=group(scene,X,H(X,Z)+.03,Z,a*1.7)
   g.rotation.order='YXZ';g.rotation.x=Math.atan((H(X-.2*Math.sin(a*1.7),Z-.2*Math.cos(a*1.7))-H(X+.2*Math.sin(a*1.7),Z+.2*Math.cos(a*1.7)))/.4)
   if(pad){B(g,'#6f9150',0,0,0,.105,.022,.155,round);B(g,'#7a9c58',.09,.024,.12,.085,.02,.12,round).rotation.y=.8
     for(let k=0;k<7;k++)B(g,'#c9c08a',.06*Math.cos(k*2.4)*(k%3)/1.4,.021,.09*Math.sin(k*2.4)*(k%3)/1.4,.007)}
   else for(let k=0;k<5;k++){const r=(k-2)*.38,s=limb(g,0,.004*k,-.13,q=>{B(q,k%2?'#86b24c':'#74a343',0,.012,.17,.055,.014,.16,round);B(q,'#e3ebc4',0,.022,.12,.012,.008,.12)});s.rotation.y=r}
   L.push({g,x:X,z:Z,left:1,pad,who:null})}
 return L}
function tortoiseSpot(g,poly,food){const u=g.userData,p=g.position,P=TORT_PAN
 if(P.busy===g&&(u.out||!u.fd))return P.gate
 if(!P.busy&&u.coat&&!u.hungry&&!u.fd&&u.due<=0&&tortoiseMudTime()){P.busy=g;return P.gate}
 if(u.fd){if(u.fd.f.who===g)u.fd.f.who=null;u.fd=null}
 if(lifeCam&&Math.hypot(lifeCam.position.x-food[0].x,lifeCam.position.z-food[0].z)>70&&food.every(f=>!f.left))for(const f of food){f.left=1;f.g.visible=true;f.g.scale.setScalar(1)}
 if(u.hungry||Math.random()<.5){const L=food.filter(f=>f.left&&!f.who).map(f=>[Math.hypot(f.x-p.x,f.z-p.z),f]).filter(q=>q[0]>1.1).sort((a,b)=>a[0]-b[0])
   if(L.length){const [d,f]=L[0],k=.56/d,q=[f.x+(p.x-f.x)*k,f.z+(p.z-f.z)*k];if(insideBy(q[0],q[1],poly,.5)){f.who=g;u.fd={f,at:q,on:false,k:0,w:0,dur:0};return q}}}
 const xs=poly.map(q=>q[0]),zs=poly.map(q=>q[1])
 for(let i=0;i<40;i++){const x=Math.min(...xs)+Math.random()*(Math.max(...xs)-Math.min(...xs)),z=Math.min(...zs)+Math.random()*(Math.max(...zs)-Math.min(...zs));if(insideBy(x,z,poly,1)&&Math.hypot(x-P.gate[0],z-P.gate[1])>2.6)return [x,z]}return null}
function tortoiseStop(at,g){const F=g.userData.fd
 if(at===TORT_PAN.gate&&TORT_PAN.busy===g){if(g.userData.out)return -1;if(!tortoiseWay(g))return -(5+Math.random()*4);const W=tortoiseMuddy(g,(tortoiseMudTime()===2?300:90)+Math.random()*110),d=Math.hypot(TORT_PAN.x-W.p.x,TORT_PAN.z-W.p.z);return -(Math.abs(wrapA(Math.atan2(TORT_PAN.x-W.p.x,TORT_PAN.z-W.p.z)-W.yaw))/.3+d/.12+9+W.left+3.05)}
 if(F&&at===F.at){F.on=true;F.n=8+Math.floor(Math.random()*4);F.p=6.5+Math.random()*1.5;F.dur=F.n*F.p;g.userData.hungry=false;return -(F.dur+2.5)}
 return tortoiseHold(at,g)}
function tortoiseEat(g,t,dt,u,h){const F=u.fd,f=F.f,p=g.position,sm=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)}
 F.k+=dt;const done=F.k>=F.dur,s=g.scale.y,i=Math.min(F.n-1,Math.floor(F.k/F.p)),c=done?1:F.k/F.p-i
 F.w=Math.max(0,Math.min(1,F.w+(done?-dt:dt)/1.4));const w=sm(F.w)
 const off=wrapA(Math.atan2(f.x-p.x,f.z-p.z)-g.rotation.y);g.rotation.y+=Math.max(-.25*dt,Math.min(.25*dt,off))
 // The pitch that brings the beak down to the food, and how far the neck must stretch.
 const dy=Math.max(-.56,Math.min(0,(f.g.position.y+.045-H(p.x,p.z))/s-.35)),q=Math.asin(-dy/.585),far=Math.max(-.16,Math.min(.16,Math.hypot(f.x-p.x,f.z-p.z)/s-.62-.585*Math.cos(q)))
 const down=sm(c/.2)*(1-sm((c-.3)/.2)),tug=sm((c-.26)/.06)*(1-sm((c-.5)/.12))*(.7+.3*Math.sin((c-.26)*F.p*7)),up=sm((c-.5)/.14)*(1-sm((c-.9)/.1))
 const chew=c>.58&&c<.86?Math.max(0,Math.sin((c-.58)*F.p*6.5)):0,open=sm((c-.1)/.08)*(1-sm((c-.2)/.04))
 p.y=H(p.x,p.z);u.legs.forEach(l=>{l.scale.y=1;l.rotation.z=0})
 h.scale.setScalar(1);h.position.set(0,.35,.62+w*(far*(.4+.6*down)-.09*tug));h.rotation.x=w*(.3+(.128+q-.3)*down-.12*tug-.28*up);F.hy=(F.hy??h.rotation.y)*(1-Math.min(1,dt*3));h.rotation.y=F.hy
 u.jaw.rotation.x=w*(.5*open+.32*chew);u.bit.visible=!done&&c>.27&&c<.8;u.eating=w>.99&&!done?1:0;u.reach=down
 const left=Math.max(0,1-(i+sm((c-.26)/.08))/F.n);if(left<f.left){f.left=left;f.g.scale.setScalar(.3+.7*left);if(left===0)f.g.visible=false}
 if(done&&F.w===0){f.who=null;u.fd=null;u.eating=0;u.jaw.rotation.x=0;u.tk=0;u.tw=null}}
// A walk between two tortoises must not cut across the mud pan.
function tortoiseClear(a,b){const P=TORT_PAN,dx=b.x-a.x,dz=b.z-a.z,k=Math.max(0,Math.min(1,((P.x-a.x)*dx+(P.z-a.z)*dz)/(dx*dx+dz*dz||1)));return Math.hypot(a.x+dx*k-P.x,a.z+dz*k-P.z)>4}
function tortoiseLife(g,t,dt,mode,herd){const u=g.userData,h=u.head
 u.md=mode
 if(u.wal){tortoiseWallow(g,t,dt);return}
 if(u.fd&&u.fd.on){if(mode!=='walk'){tortoiseEat(g,t,dt,u,h);return}u.fd.f.who=null;u.fd=null;u.eating=0;u.bit.visible=false}
 if(u.fo&&!(u.rk>0&&u.fo.ph==='approach')){if(tortoiseFaceOff(g,t,dt,mode,u,h))return;h.rotation.y=0}
 if(mode!=='walk'&&!u.fo&&!u.pan){u.foN=(u.foN??60+Math.random()*120)-dt
   if(u.foN<=0){u.foN=5;const o=herd.find(o=>{const v=o.userData,d=Math.hypot(o.position.x-g.position.x,o.position.z-g.position.z);return o!==g&&!v.fo&&!v.fd&&!v.wal&&!v.pan&&tortoiseClear(g.position,o.position)&&v.md!=='walk'&&d>1.8&&d<10})
     if(o){const F={a:g,b:o,k:0,ph:'approach',dur:8+Math.random()*6,win:Math.random()<.5?g:o};u.fo=o.userData.fo=F;u.tw=o.userData.tw=null;u.rest=o.userData.rest=0}}}
 if(mode==='walk'){u.rest=0;if(u.rk){u.rk=0;u.legs.forEach(l=>{l.rotation.z=0;l.scale.y=1})}}
 else if(u.rest>0||u.rk>0){u.rest-=dt;u.rk=Math.max(0,Math.min(1,(u.rk||0)+(u.rest>0?dt/1.5:-dt/1.5)));const k=u.rk*u.rk*(3-2*u.rk),w=u.warm?1:0
   // If it had been standing tall, it sinks from there.
   u.tk=Math.max(0,(u.tk||0)-dt/1.5);const e=u.last==='tall'?u.tk*u.tk*(3-2*u.tk):0,d=u.last==='tuck'?u.tk*u.tk*(3-2*u.tk)*(1-k):0
   g.position.y=H(g.position.x,g.position.z)+(.18*e-.175*k-.128*d)*g.scale.y;u.legs.forEach((l,i)=>{l.rotation.z=(i%2?1:-1)*1.1*k*w;l.scale.y=1+.56*e-.4*d-.55*k*(1-w)})
   h.position.set(0,.35+.12*e-.12*k*w,.62+.12*k*w-.3*k*(1-w));h.rotation.x=(.35*w+.2*(1-w))*k;h.scale.setScalar(1-.3*k*(1-w));return}
 u.tn=(u.tn??20+Math.random()*40)-dt;u.tk=u.tk||0
 if(mode==='walk'){u.tw=null;u.tk=Math.max(0,u.tk-dt)}
 else if(!u.tw&&u.tn<=0&&u.tk===0){u.tw=Math.random()<.45?'tall':'tuck';u.td=u.tw==='tall'?7+Math.random()*6:20+Math.random()*25}
 if(u.tw){u.td-=dt;u.tk=Math.min(1,u.tk+dt/1.5);if(u.td<=0){u.tw=null;u.tn=30+Math.random()*50}}else u.tk=Math.max(0,u.tk-dt/1.5)
 const k=u.tk*u.tk*(3-2*u.tk),tall=u.tw==='tall'||(!u.tw&&u.last==='tall'),tk=tall?k:0,tu=tall?0:k;if(u.tw)u.last=u.tw
 g.position.y=H(g.position.x,g.position.z)+(.18*tk-.128*tu)*g.scale.y;u.legs.forEach(l=>l.scale.y=1+.56*tk-.4*tu)
 h.position.set(0,.35+.12*tk,.62+.08*tk-.3*tu);h.rotation.x=mode==='walk'?h.rotation.x:-.85*tk+.2*tu;h.scale.setScalar(1-.3*tu)}
// Secretarybird preening (SDZWA fact sheet "Secretarybird", Behavior & Ecology, updated 2026-01-14: "Spend time preening
// and warming in the sun"; "Take breaks to preen, rest, dust bathe, and drink"). About a quarter of the times a bird stops
// walking it stands and preens for 8-14 s: the long neck bends down and round so the bill reaches back into the
// feathers of one wing, nibbling along them, now and then switching sides. Estimates: how often, how long, the motion.
function secretaryPreenHold(at,g){const u=g.userData;if(Math.random()<.25){u.pr=8+Math.random()*6;u.ps=Math.random()<.5?1:-1;return -(u.pr+.4)}return 0}
function secretaryPreen(g,t,dt,mode){const u=g.userData,h=u.head;h.rotation.order='YXZ'
 if(mode==='walk')u.pr=0
 if(u.pr>0){u.pr-=dt;if(Math.random()<dt/5)u.ps=-u.ps}
 u.pk=Math.max(0,Math.min(1,(u.pk||0)+(u.pr>0?dt/.7:-dt/.5)));const k=u.pk*u.pk*(3-2*u.pk);u.preen=u.pr>0?1:0
 if(k<=0)return;u.py=(u.py||u.ps||1)+((u.ps||1)-(u.py||1))*Math.min(1,dt*2)
 h.rotation.x=h.rotation.x*(1-k)+(1.25+.12*Math.sin(t*7.5))*k;h.rotation.y=h.rotation.y*(1-k)+u.py*(2.5+.12*Math.sin(t*2.7))*k}
function secretaryActor(x,z,a){
 const c='#b9bcbc',g=group(scene,x,H(x,z),z,a)
 B(g,c,0,.78,0,.18,.2,.34,round);B(g,'#222',0,.74,-.3,.12,.1,.3,round)
 g.userData.head=limb(g,0,.9,.18,p=>{L(p,c,[0,0,0],[0,.22,.06],.05);B(p,c,0,.26,.08,.08,.08,.1,round);B(p,'#e2732a',0,.25,.15,.062,.052,.059,round)
   for(const s of [-1,1])B(p,'#141416',s*.057,.265,.155,.013)
   B(p,'#8a8274',0,.246,.207,.025,.022,.042)
   L(p,'#544b45',[0,.248,.231],[0,.207,.244],.016,cone)
   g.userData.crest=limb(p,0,.28,.04,q=>{for(let k=-3;k<=3;k++){
     const tip=[k*.024,.128+.019*k,-.211+.008*k]
     L(q,'#1d1d1d',[0,0,0],tip,.005)
     B(q,'#242428',...tip,.011,.012,.053).rotation.x=.61}})})
 g.userData.folded=limb(g,0,0,0,p=>{for(const s of [-1,1]){
   B(p,'#979b9e',s*.13,.8,-.067,.062,.141,.276,round)
   for(let i=0;i<4;i++)B(p,'#29272b',s*(.111+i*.012),.727+i*.022,-.285,.018,.034,.204-i*.017).rotation.x=-.23}})
 // Open wings, hidden until the pair runs: pale grey coverts ahead of black flight feathers.
 g.userData.wings=[-1,1].map(s=>{const w=limb(g,s*.1,.9,.06,p=>{
   B(p,'#b9bcbc',s*.24,0,.03,.27,.022,.1,round);B(p,'#a9adae',s*.54,0,.03,.2,.016,.075,round)
   for(let i=0;i<11;i++)B(p,'#29272b',s*(.06+i*.066),-.006,-.17+.004*i,.046,.006,.19-.004*i).rotation.y=s*i*.075})
   w.visible=false;return w})
 for(const s of [-1,1]){
   B(g,'#28262b',s*.026,.731,-.482,.031,.014,.289).rotation.x=-.12}
 g.userData.legs=[-1,1].map(s=>limb(g,s*.07,.64,0,p=>{
   B(p,'#1d1d1d',0,-.062,0,.049,.128,.06)
   L(p,'#ceae94',[0,-.12,0],[0,-.33,-.033],.022);L(p,'#ceae94',[0,-.33,-.033],[0,-.63,0],.016)
   for(let i=-1;i<=1;i++)L(p,'#a98c78',[0,-.63,0],[i*.035,-.633,.08],.008)}))
 g.userData.species='secretarybird'
 return g
}

// The crest lifts while a bird stamps or runs ("Often, the bird hunts with its crest feathers raised"), and now and then
// the two run together the length of the yard, wings held up over their backs ("Sometimes pairs run over grassland with
// wings held above the back"). Sources and guesses are in habitats/secretarybird.md.
function secretaryPose(g,dt,crest,open){
 const u=g.userData,e=Math.min(1,dt*5)
 u.ck=(u.ck||0)+((crest?1:0)-(u.ck||0))*e
 u.crest.rotation.x=.55*u.ck;u.crest.scale.x=1+1.1*u.ck
 u.wk=Math.max(0,Math.min(1,(u.wk||0)+(open?dt/.5:-dt/.6)))
 const k=u.wk*u.wk*(3-2*u.wk)
 u.folded.visible=k<.25
 u.wings.forEach((w,i)=>{const s=i?1:-1
   w.visible=k>=.25;w.scale.x=.35+.65*k
   w.rotation.set(0,s*.5*(1-k),s*(.15+.85*k))})
}
const SECRETARY_ENDS=[[-208.9,-42.6],[-212.5,-30.6]]
function secretaryBrain(g,poly,pair,slot){
 const u=g.userData,stroll=roamer(g,poly,{speed:.7,leg:.64,swing:.35,space:1,stomp:true,pause:[1,4],atGoal:secretaryPreenHold,extra:(g,t,dt,mode)=>{
   secretaryPreen(g,t,dt,mode);secretaryPose(g,dt,mode==='stomp',false)}})
 pair.birds[slot]=g
 let v=0,phase=0
 return (a,t,dt)=>{
   if(slot===0){
     if(!pair.on&&(pair.next-=dt)<=0){
       // Run toward the farther end, then usually back again.
       const d=SECRETARY_ENDS.map(([x,z])=>Math.hypot(x-g.position.x,z-g.position.z))
       pair.end=d[0]>d[1]?0:1;pair.legs=Math.random()<.7?2:1;pair.on=true;pair.t=0
       for(const b of pair.birds)if(b)b.userData.pr=0
     }
     if(pair.on&&(pair.t+=dt)>9){pair.t=0;pair.legs--;pair.end=1-pair.end
       if(pair.legs<=0){pair.on=false;pair.next=100+Math.random()*140}}
   }
   if(!pair.on){v=0;return stroll(a,t,dt)}
   const p=g.position,mate=pair.birds[1-slot],[ex,ez]=SECRETARY_ENDS[pair.end]
   // Side by side: each aims for its own point across the end of the run.
   const side=(slot?1:-1)*.65,gx=ex+side*.96,gz=ez+side*.28,dx=gx-p.x,dz=gz-p.z,dist=Math.hypot(dx,dz)
   // Take the clear heading closest to the goal: not into a trunk, the yard's edge or the other bird.
   const aim=Math.atan2(dx,dz),here=trunkGap(p.x,p.z)
   const clear=(x,z)=>{const gap=trunkGap(x,z);return (insideBy(x,z,poly,.5)||!insideBy(p.x,p.z,poly,.5)&&inside(x,z,poly))&&(gap>.45||gap>here+.02)&&
     !(mate&&Math.hypot(mate.position.x-x,mate.position.z-z)<Math.min(.95,Math.hypot(mate.position.x-p.x,mate.position.z-p.z)))}
   let head=null
   for(const d of [0,.3,-.3,.6,-.6,.95,-.95,1.35,-1.35,1.8,-1.8]){
     const h=aim+d,sx=Math.sin(h),sz=Math.cos(h)
     if([.35,.8].every(q=>clear(p.x+sx*q,p.z+sz*q))){head=h;break}
   }
   const off=head===null?0:wrapA(head-g.rotation.y),near=dist<.5
   if(!near)g.rotation.y+=Math.max(-2.6*dt,Math.min(2.6*dt,off))
   const fx=Math.sin(g.rotation.y),fz=Math.cos(g.rotation.y)
   let want=near||head===null||pair.t<.25*slot?0:2.5*Math.max(.12,Math.cos(off))*Math.min(1,dist/1.6+.2)
   v+=(want-v)*Math.min(1,dt*(want>v?3:5))
   const nx=p.x+fx*v*dt,nz=p.z+fz*v*dt
   if(clear(nx,nz)){p.x=nx;p.z=nz;phase+=v*dt/1.35*2*Math.PI}else v=0
   const go=Math.min(1,v/1.2)
   p.y=H(p.x,p.z)+.045*go*Math.abs(Math.sin(phase))
   u.legs.forEach((l,i)=>l.rotation.x=.55*go*Math.sin(phase+i*Math.PI))
   u.head.rotation.x+=(.12*go-u.head.rotation.x)*Math.min(1,dt*4);u.head.rotation.y*=1-Math.min(1,dt*4)
   secretaryPose(g,dt,true,v>.7||u.wk>0&&v>.25)
   return true
 }
}

// Polar Bear Plunge: a polar bear swimming laps of the pool (OpenStreetMap water outline), paddling with its big front
// paws, head up, with a ripple ring around it at the surface. Every so often it dives, glides underwater past the
// viewing glass and bursts back up in a ring of splash. Real polar bears swim with their front paws and dive for a
// minute or less; the timing and depths here are guesses. Stroke (SDZWA fact sheet "Polar Bear", Behavior, updated
// 2026-03-31): "forelimbs and large forepaws propel animal forward with a stroke like a dog swimming", "hind limbs trail
// behind serving as a rudder", "head and shoulders held above water". So the forepaws reach and pull in turn while the
// hind legs stream out behind, barely moving. Estimates: stroke rate and reach, the hind legs' small rudder sway.
// Cancel the swimmer's pitch so the ring stays on the water plane.
function waterRing(g,ring,height){
 const x=g.rotation.x
 ring.rotation.x=-Math.PI/2-x
 ring.position.set(0,height*Math.cos(x),-height*Math.sin(x))
}
function polarSwimmer(x,z,a){
 // The waterline goes through the torso, while the ripple stays in world
 // metres. Keep the same proportions and animated joints as the shore bear.
 const g=group(scene,x,0,z,a),rig=bearActor(x,z,0,false,false,true)
 g.add(rig);rig.position.set(0,-.848,0)
 Object.assign(g.userData,rig.userData)
 const ring=new T.Mesh(new T.RingGeometry(.9,1.15,24),new T.MeshBasicMaterial({color:'#ffffff',transparent:true,opacity:.35,depthWrite:false}))
 ring.rotation.x=-Math.PI/2;g.add(ring);g.userData.ring=ring
 return g
}
// Coming over to look at the visitor (San Diego Zoo Animals & Plants "Polar Bear", read 2026-12-17: "From the underwater
// viewing room, you can see how agile and playful these Arctic bruins really are. In fact, they're known to swim right up
// to the glass to check out all the humans on display"). With o.peek, when the visitor stands within about 9 m of the
// pool's edge, every 20-40 s there is an even chance the bear swims over to the edge nearest them and stops there
// about 2 m out, turned to face them with its head raised, paddling slowly in place for 6-12 s, then swims off.
// Estimates: how often, how long, how close, the reach of 9 m.
function poolPeekSpot(poly,c,clear){let best=null,bd=1e9;for(let j=1;j<poly.length;j++){const [x,z]=poly[j-1],[u,v]=poly[j],dx=u-x,dz=v-z,L2=dx*dx+dz*dz||1
   const k=Math.max(0,Math.min(1,((c.x-x)*dx+(c.z-z)*dz)/L2)),qx=x+dx*k,qz=z+dz*k,d=Math.hypot(c.x-qx,c.z-qz);if(d<bd){bd=d;best=[qx,qz]}}
 if(!best||bd>9)return null;const ix=best[0]-c.x,iz=best[1]-c.z,il=Math.hypot(ix,iz)||1
 for(const r of [2,2.3,2.6]){const x=best[0]+ix/il*r,z=best[1]+iz/il*r;if(clear(x,z,poly))return [x,z]}return null}
function swimmer(g,poly,lvl,o={}){
 const {speed=.9,float=-.18,deep=-1.7,every=[20,40]}=o,legs=g.userData.legs,head=g.userData.head,ring=g.userData.ring
 const xs=poly.map(q=>q[0]),zs=poly.map(q=>q[1]),x0=Math.min(...xs),x1=Math.max(...xs),z0=Math.min(...zs),z1=Math.max(...zs)
 const clear=o.clear||((x,z,p)=>insideBy(x,z,p,1.3))
 const spot=()=>{for(let i=0;i<40;i++){const x=x0+Math.random()*(x1-x0),z=z0+Math.random()*(z1-z0);if(clear(x,z,poly))return [x,z]}return null}
 let goal=null,depth=float,dive=every[0]*Math.random()+4,under=0,splash=0
 g.position.y=lvl+float
 return (a,t,dt)=>{
   const lure=o.lure&&o.lure.on?o.lure:null
   if(lure){goal=[lure.x,lure.z];if(Math.hypot(lure.x-g.position.x,lure.z-g.position.z)<1.6&&under<=0){under=2.5;lure.on=false;lure.eaten=true}}
   if(o.peek&&!lure&&typeof lifeCam!=='undefined'&&lifeCam){const c=lifeCam.position,u=g.userData
     if(u.pk>0){u.pk-=dt;g.rotation.y+=wrapA(Math.atan2(c.x-g.position.x,c.z-g.position.z)-g.rotation.y)*Math.min(1,dt*1.5);depth+=(float-depth)*Math.min(1,dt*2.2)
       g.position.y=lvl+depth+.05*Math.sin(t*1.8+a.seed);g.rotation.x=-.12;legs.forEach((l,i)=>l.rotation.x=i<2?-.25+.35*Math.sin(t*1.6+(i%2)*Math.PI):1.25)
       head.rotation.x+=(-.5-head.rotation.x)*Math.min(1,dt*2);ring.visible=true;waterRing(g,ring,lvl-g.position.y+.04);ring.scale.set(1,1,1);u.peeking=1;if(u.pk<=0){u.peeking=0;goal=null;u.pg=null;dive=Math.max(dive,6)}return}
     u.pn=(u.pn??10+Math.random()*15)-dt
     if(u.pn<=0&&under<=0){u.pn=20+Math.random()*20;const q=Math.random()<.5&&poolPeekSpot(poly,c,clear);if(q){goal=q;u.pg=q}}
     if(u.pg&&goal===u.pg&&Math.hypot(goal[0]-g.position.x,goal[1]-g.position.z)<1.1){u.pk=6+Math.random()*6;u.pg=null;return}}
   if(!goal)goal=spot()
   if(goal){const target=o.aim?o.aim(g.position,goal):goal,dx=target[0]-g.position.x,dz=target[1]-g.position.z
     if(target===goal&&Math.hypot(dx,dz)<1)goal=null
     else{const want=Math.atan2(dx,dz),off=Math.atan2(Math.sin(want-g.rotation.y),Math.cos(want-g.rotation.y))
       g.rotation.y+=Math.max(-.9*dt,Math.min(.9*dt,off))
       const v=speed*dt*(under>0?1.3:lure?1.8:1)*Math.max(.3,Math.cos(off)),nx=g.position.x+Math.sin(g.rotation.y)*v,nz=g.position.z+Math.cos(g.rotation.y)*v
       if(clear(nx,nz,poly)){g.position.x=nx;g.position.z=nz}
       else if(Math.abs(off)<.26)goal=null}}
   dive-=dt
   if(dive<=0&&under<=0){under=3+Math.random()*3;dive=every[0]+Math.random()*(every[1]-every[0])}
   if(under>0){under-=dt;if(under<=0)splash=1}
   const want=under>0?(o.dive?o.dive(g.position,g.rotation.y,poly,deep,float):deep):float
   depth+=(want-depth)*Math.min(1,dt*(want<depth?1.2:3.1))
   g.position.y=lvl+depth+.05*Math.sin(t*1.8+a.seed)
   g.rotation.x=under>0?.25:(depth<float-.2?-.3:-.08)
   legs.forEach((l,i)=>l.rotation.x=i<2?-.25+.7*Math.sin(t*3.2+(i%2)*Math.PI):1.25+.08*Math.sin(t*1.6+(i%2)*Math.PI))
   head.rotation.x+=((under>0?.2:-.25)-head.rotation.x)*Math.min(1,dt*2)
   splash=Math.max(0,splash-dt*.6)
   const atTop=depth>float-.5
   ring.visible=atTop;waterRing(g,ring,lvl-g.position.y+.04)
   const s=1+splash*2.5+.08*Math.sin(t*3);ring.scale.set(s,s,1);ring.material.opacity=.28+splash*.5
 }
}
// A floating enrichment ball in the polar bear pool (keepers give the bears big floating toys): it bobs and drifts, and
// when the swimming bear bumps into it, it's shoved off ahead of the bear, rolling and rocking, and slows in the water
// till the bear comes round again. Guesses: the toy (a blue ball about 0.9 m across), the drift.
function bearBall(poly,lvl,bear){const ball=new T.Mesh(new T.SphereGeometry(.45,14,10),new T.MeshLambertMaterial({color:'#2f7fc4'}))
 const band=new T.Mesh(new T.TorusGeometry(.45,.05,6,18),new T.MeshLambertMaterial({color:'#f2efe6'}));ball.add(band)
 actor(()=>{const g=group(scene,0,0,0);g.add(ball);const c=poly.slice(0,-1).reduce((r,q,_,A)=>[r[0]+q[0]/A.length,r[1]+q[1]/A.length],[0,0]);g.position.set(c[0],lvl,c[1]);return g},g=>{let vx=0,vz=0
   return (a,t,dt)=>{const p=g.position,b=bear.g.position,dx=p.x-b.x,dz=p.z-b.z,d=Math.hypot(dx,dz)
     if(d<1.3&&d>.01){const push=(1.3-d)*3;vx+=dx/d*push*dt*4;vz+=dz/d*push*dt*4}
     vx*=1-Math.min(1,dt*.5);vz*=1-Math.min(1,dt*.5);vx+=Math.sin(t*.1)*.01*dt;vz+=Math.cos(t*.13)*.01*dt
     const nx=p.x+vx*dt,nz=p.z+vz*dt;if(insideBy(nx,nz,poly,.6)){p.x=nx;p.z=nz}else{vx*=-.5;vz*=-.5}
     p.y=lvl+.12+.04*Math.sin(t*1.7);const sp=Math.hypot(vx,vz);ball.rotation.x+=vz*dt/.45;ball.rotation.z-=vx*dt/.45;ball.rotation.y+=.05*sp*dt}})}
AREA_HOOKS.push([-341,338,()=>{
 const [poly,lvl]=data.water[5],lure={on:false}
 const bear=actor(()=>polarSwimmer(-342,334,.4),g=>swimmer(g,poly,lvl,
   {lure,peek:true,clear:ZooPlunge.swimClear,aim:ZooPlunge.swimAim,dive:ZooPlunge.swimDepth}))
 keeperFeed(poly,lvl,lure,{margin:2.45})
 bearBall(poly,lvl,bear)
}])

// Cape Fynbos, Africa Rocks: African penguins swimming in the pool (OpenStreetMap water outline). They "fly" fast with
// beating flippers, glide underwater past the viewing glass, and porpoise: short leaps clean out of the water with a
// splash ring at each end, as African penguins do at speed. Speeds, leap height and timing are guesses.
// Rings run from tail to neck. Markings follow the skin along arcs measured from the
// breast, so the flank bands meet at the collar and stay flush as the bird moves.
function penguinPlumage(p,rows,colors,side=1){
 const vertices=[],indices=[],samples=[8,4,5,8]
 // Round the profile and the boundaries of the crest with one pass of corner cutting.
 if(colors.length>1){
   const smooth=[rows[0]]
   for(let i=1;i<rows.length;i++)for(const t of [.25,.75])
     smooth.push(rows[i].map((x,j)=>rows[i-1][j]*(1-t)+x*t))
   smooth.push(rows[rows.length-1]);rows=smooth
 }
 for(let band=0;band<colors.length;band++){
   const count=samples[band]
   vertices.length=indices.length=0
   rows.forEach(([y,rx,z,rz,...arcs],i)=>{
     const lo=arcs[band-1]??0,hi=arcs[band]??Math.PI
     for(let j=0;j<=count;j++){
       const a=lo+(hi-lo)*j/count
       vertices.push(side*rx*Math.sin(a),y,z+rz*Math.cos(a))
       if(i&&j){
         const d=vertices.length/3-1,b=d-count-1
         if(side===1)indices.push(b-1,b,d,b-1,d,d-1)
         else indices.push(b-1,d,b,b-1,d-1,d)
       }
     }
   })
   const geom=new T.BufferGeometry()
   geom.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
   geom.setIndex(indices.slice());geom.computeVertexNormals()
   add(p,geom,colors[band],0,0,0,1,1,1)
 }
}
function penguinFace(h){
 const k='#1c1c21',w='#f6f3ec'
 for(const s of [-1,1]){
   penguinPlumage(h,[
     [-.046,.001,0,.001,0,1.65],[-.034,.048,-.006,.043,0,1.65],[-.008,.068,-.008,.069,.18,1.94],
     [.009,.073,-.005,.078,1.11,2.06],[.032,.076,.002,.085,1.57,2.16],
     [.062,.076,.007,.09,1.68,2.24],[.089,.069,.005,.079,1.51,2.19],
     [.109,.056,.002,.064,1.12,2.06],[.124,.036,0,.041,.02,1.88],
     [.133,.001,0,.001,.01,.02]
   ],[k,w,k],s)
   B(h,'#dca7a8',s*.05,.086,.052,.009,.011,.028,round).rotation.y=-s*.87
   B(h,'#dab6ac',s*.062,.076,.052,.0125,.012,.014)
   B(h,'#161419',s*.066,.076,.053,.009,.0095,.012,round)
   B(h,'#fcfcf4',s*.073,.08,.057,.0021)}
 // A deep bill base tapers to a small downturned hook. The jaw opens during the bray.
 const bill=group(h,0,.056,.067)
 bill.rotation.x=Math.PI/2
 for(const s of [-1,1])penguinPlumage(bill,[
   [0,.031,0,.026],[.035,.022,-.003,.017],[.073,.018,0,.014],
   [.087,.014,.004,.012],[.096,.009,.011,.009],[.098,.001,.018,.001]
 ],['#222328'],s)
 h.userData.jaw=limb(h,0,.043,.061,j=>{
   L(j,'#17181d',[0,0,0],[0,-.001,.096],.015,cone)
   B(j,'#2a2226',0,-.004,.048,.017,.008,.045)
   B(j,'#a67673',0,.003,.047,.013,.002,.037)})
}
function penguinTorso(p,swimming,seed){
 const k='#25272c',w='#f5f2eb'
 // y, half width, centre, depth, then the three edges of the breast pattern.
 const rows=[
   [-.039,.001,-.067,.001,.44,.47,.98],[-.033,.036,-.063,.042,.44,.47,.98],[-.021,.079,-.041,.072,.7,.76,1.21],
   [.012,.109,-.027,.095,.84,1.03,1.35],[.083,.132,-.016,.122,.9,1.23,1.5],
   [.17,.137,.006,.137,.89,1.32,1.56],[.239,.132,.027,.134,.86,1.31,1.52],
   [.298,.119,.045,.121,.82,1.22,1.44],[.342,.105,.059,.107,.74,1.1,1.37],
   [.384,.09,.07,.093,.48,.89,1.25],[.397,.086,.073,.089,0,.73,1.22],
   [.413,.082,.077,.083,0,.39,1.27],[.421,.079,.079,.08,0,0,1.36],
   [.448,.074,.083,.076,0,0,1.65],[.469,.066,.085,.065,0,0,1.86],
   [.482,.048,.085,.048,0,0,1.93],[.496,.001,.085,.001,0,0,1.93]]
 if(swimming)for(const row of rows)row[2]=0
 for(const s of [-1,1]){
   penguinPlumage(p,rows,[w,k,w,k],s)
   // Individual fleck placement depends on the spawn coordinates, independent of map RNG.
   for(let i=0;i<4;i++){
     const u=rows[3+i],a=s*(.39+.3*Math.sin(seed+i*7.17+s*2))
     B(p,'#353237',Math.sin(a)*(u[1]-.002),u[0],u[2]+Math.cos(a)*(u[3]-.002),.004,.0057,.0038)}
   for(let i=0;i<3;i++){
     const feather=B(p,'#252327',s*(.008+i*.013),swimming?-.045:.002,swimming?-.048:-.131+i*.009,.019,.022,.085-i*.007)
     feather.rotation.x=swimming?1.08:-.47
   }
 }
}
function penguinFlipper(p,s){
 const rows=[[-.27,.001,-.065,.002],[-.24,.007,-.059,.019],[-.17,.01,-.045,.035],
   [-.098,.014,-.018,.046],[-.047,.016,-.007,.049],[0,.019,0,.037],[.026,.009,0,.011]]
 penguinPlumage(p,rows,['#202127'],s)
 penguinPlumage(p,rows.map(([y,x,z,r])=>[y,x,z,r,.42,2.58]),['#242329','#e5e2d7','#29282a'],-s)
}
function penguinFoot(f,s){
 const k='#27262a',web=group(f)
 web.rotation.x=Math.PI/2
 for(const side of [-1,1])penguinPlumage(web,[
   [-.02,.011,0,.006],[0,.024,0,.014],[.04,.029,.004,.01],[.082,.043,.007,.007],
   [.096,.033,.008,.005],[.104,.002,.008,.002]
 ],[k],side)
 for(let i=-1;i<=1;i++){
   const toe=[i*.039,-.008,.118-.014*Math.abs(i)]
   L(f,'#393539',[0,0,.012],toe,.006)
   L(f,'#151518',toe,[toe[0]+i*.005,-.013,toe[2]+.012],.005,cone)}
 f.rotation.y=s*.1
}
function penguinSwimmer(x,z,a){
 const g=group(scene,x,0,z,a)
 const torso=group(g,0,.026,-.21)
 torso.rotation.x=Math.PI/2
 penguinTorso(torso,true,x*11+z)
 g.userData.head=limb(g,0,.005,.245,penguinFace)
 for(const s of [-1,1]){
   const foot=group(g,s*.056,-.013,-.203)
   foot.rotation.y=Math.PI+s*.1
   penguinFoot(group(foot),s)}
 g.userData.legs=[-1,1].map(s=>limb(g,s*.106,.026,.097,p=>{
   const blade=group(p)
   blade.rotation.z=s*Math.PI/2
   penguinFlipper(blade,s)}))
 const ring=new T.Mesh(new T.RingGeometry(.35,.5,20),new T.MeshBasicMaterial({color:'#ffffff',transparent:true,opacity:0,depthWrite:false}))
 ring.rotation.x=-Math.PI/2;g.add(ring);g.userData.ring=ring
 g.userData.species='African penguin'
 return g
}
// Penguin Beach: the African penguins standing about on the cobble beach now live. They waddle in short quick steps
// with the body rocking side to side and flippers held out a little, stand and look about, preen (head turned under a
// flipper), stretch and shake their flippers, and now and then one throws its head back, flippers out, beak open, in the
// loud donkey-like "ecstatic display" bray that gave them the old name jackass penguin. Guesses: walking speed, how
// often they bray and preen.
// Mates preen each other (SDZWA African penguin fact sheet, Behavior & Ecology, updated 2026-01-14: "mutual preening between
// chicks, chicks and parents, breeding pairs, and colony members", "believed to reduce aggression"). Now and then a
// penguin walks up to a standing neighbour, faces it and nibbles through the feathers of its head and nape with quick
// little bill movements while the other bows its head and turns it aside, for several seconds. Estimates: how often (1 in 10
// walks, when a neighbour within 5 m is free), how long (6-11 s), which birds pair up (any two; real pairs are fixed).
// Penguins doze standing up: head turned right round with the bill tucked into the back feathers, flippers close in,
// for half a minute or so. Guesses: how often (about every 80 s of standing), how long.
function penguinWalker(x,y,z,a){
 const g=group(scene,x,y,z,a)
 const body=g.userData.body=limb(g,0,.08,0,b=>penguinTorso(b,false,x*11+z))
 g.userData.head=limb(body,0,.46,.085,penguinFace)
 g.userData.flips=[-1,1].map(s=>{
   const f=limb(body,s*.107,.308,.052,p=>{
     const blade=group(p)
     blade.rotation.z=s*.244
     penguinFlipper(blade,s)})
   f.rotation.z=s*.04
   return f})
 g.userData.legs=[-1,1].map(s=>{
   const leg=limb(g,s*.053,.08,0,l=>{
     B(l,'#2d2c32',0,-.029,-.005,.031,.041,.039)
     B(l,'#f0ede5',0,.012,.014,.032,.061,.035).rotation.x=.22})
   leg.userData.foot=limb(leg,0,-.066,0,f=>penguinFoot(f,s))
   return leg})
 g.userData.species='African penguin'
 return g
}
// The roamer drives hip pitch. Counter-rotate the sole while planted and lift only
// the foot moving forward. Body lean transfers weight onto the opposite leg.
function penguinStep(u,walking,dt){
 const [left,right]=u.legs
 const rate=(left.rotation.x-(u.lastHip??0))/Math.max(.001,dt)
 u.lastHip=left.rotation.x
 const shift=walking?Math.max(-1,Math.min(1,rate/5)):0
 u.shift=(u.shift||0)+(shift-(u.shift||0))*Math.min(1,dt*21)
 for(const leg of u.legs){
   const angle=leg.rotation.x,foot=leg.userData.foot
   const lift=Math.max(0,leg===left?-u.shift:u.shift)
   foot.rotation.x=-angle-.094*lift
   leg.position.y=.014+.066*Math.cos(angle)+.022*lift
 }
 u.body.rotation.z=.107*u.shift
 u.body.position.y=.08+.007*Math.abs(u.shift)
}
// Nest building, by day. Both parents collect twigs, and material "may be stolen from other nests". Two pairs each keep
// a small ring of twigs on the beach. A bird waddles off, bows to pick up a twig, carries it back crosswise in its bill
// and bows to lay it down. Now and then it takes one from the other pair's nest while they are away.
// Sources and guesses are in habitats/penguin.md.
const PENGUIN_NESTS=[[-107.7,117.4,[1,2]],[-107.7,121.9,[4,5]]],NEST_BOW=2.6
function penguinNest(x,y,z){
 const max=16,geo=new T.CylinderGeometry(.007,.01,.25,5);geo.rotateZ(Math.PI/2)
 const mesh=new T.InstancedMesh(geo,new T.MeshLambertMaterial({color:'#6d553b'}),max),m=new T.Object3D()
 for(let i=0;i<max;i++){
   const a=i*2.4,d=.15+.05*Math.sin(i*5)
   const dx=Math.sin(a)*d,dz=Math.cos(a)*d
   m.position.set(dx,Math.max(0,H(x+dx,z+dz)-y)+.012+.0045*i,dz);m.rotation.set(0,a+.5*Math.sin(i*7),.12*Math.sin(i*3));m.updateMatrix();mesh.setMatrixAt(i,m.matrix)
 }
 mesh.position.set(x,y,z);mesh.count=6;scene.add(mesh)
 return {x,z,mesh,max,birds:[]}
}
function penguinTrip(me,poly,nests){
 const T_=me.trip,rim=n=>{
   // The nearest side of the nest with nobody standing on it.
   let best=null,score=1e9
   for(let i=0;i<10;i++){
     const a=i*.628,x=n.x+Math.sin(a)*.5,z=n.z+Math.cos(a)*.5
     if(!insideBy(x,z,poly,.08))continue
     let d=Math.hypot(x-me.g.position.x,z-me.g.position.z)
     for(const b of me.flock)if(b!==me&&b.g&&Math.hypot(b.g.position.x-x,b.g.position.z-z)<.5)d+=5
     if(d<score){score=d;best=[x,z]}
   }
   return best||[n.x,n.z+.5]}
 if(T_){
   // A blocked walk asks again. Step aside first, so two birds meeting head-on can pass. Give up on a source after
   // several tries, but always bring a twig home.
   T_.tries++
   if(T_.ph==='fetch'&&T_.tries>12){me.trip=null;return null}
   if(T_.ph==='carry')T_.at=rim(me.nest)
   if(T_.tries%2===0)return T_.at
   const p=me.g.position
   for(let i=0;i<16;i++){
     const a=Math.random()*6.283,fx=Math.sin(a),fz=Math.cos(a),x=p.x+fx*1.1,z=p.z+fz*1.1
     if(insideBy(x,z,poly,.1)&&me.flock.every(b=>{if(b===me||!b.g)return true
       const u=b.g.position.x-p.x,v=b.g.position.z-p.z,d=Math.hypot(u,v);return d>1.5||(u*fx+v*fz)/Math.max(.01,d)<.3}))return T_.aside=[x,z]
   }
   return T_.at
 }
 const h=habitatClock().hour
 if(!me.g||!me.nest||me.nest.mesh.count>=me.nest.max||h<7||h>=18||Math.random()>.6)return null
 const other=nests.find(n=>n!==me.nest)
 const away=other.birds.every(b=>!b.g||Math.hypot(b.g.position.x-other.x,b.g.position.z-other.z)>.9)
 const steal=other.mesh.count>3&&away&&Math.random()<.6
 let at=steal?rim(other):null
 for(let i=0;!at&&i<20;i++){
   const x=-108.2+Math.random()*1.6,z=112.8+Math.random()*12.6
   if(insideBy(x,z,poly,.15)&&nests.every(n=>Math.hypot(n.x-x,n.z-z)>1))at=[x,z]
 }
 if(!at)return null
 me.trip={ph:'fetch',at,steal,from:steal?other:null,tries:0,k:0}
 return at
}
// Bow to the ground and pick up or lay down the twig halfway through.
function penguinBow(me,g,dt,t){
 const u=g.userData,trip=me.trip,nest=trip.ph==='lay'?me.nest:trip.from,[fl,fr]=u.flips
 trip.k-=dt
 const v=Math.max(0,Math.min(1,Math.min(NEST_BOW-trip.k,trip.k)*1.6)),w=v*v*(3-2*v)
 if(nest)g.rotation.y+=wrapA(Math.atan2(nest.x-g.position.x,nest.z-g.position.z)-g.rotation.y)*Math.min(1,dt*5)
 u.body.rotation.x=1.12*w;u.body.rotation.z*=.85
 u.head.rotation.set(.42*w+.09*Math.sin(t*8)*w,u.head.rotation.y*.85,0)
 fl.rotation.z+=(-.45*w-.08-fl.rotation.z)*Math.min(1,dt*8);fr.rotation.z+=(.45*w+.08-fr.rotation.z)*Math.min(1,dt*8)
 if(!trip.done&&trip.k<NEST_BOW/2){
   trip.done=true
   if(trip.ph==='lay'){me.twig.visible=false;me.nest.mesh.count=Math.min(me.nest.max,me.nest.mesh.count+1)}
   else if(!trip.from)me.twig.visible=true
   else if(trip.from.mesh.count>3){trip.from.mesh.count--;me.twig.visible=true}
 }
 if(trip.k<=0){
   if(trip.ph==='lay'||!me.twig.visible)me.trip=null
   else{trip.ph='carry';trip.done=false;trip.tries=1}
 }
}
function penguinBeach(poly,y,starts,stage){
 const xs=poly.map(q=>q[0]),zs=poly.map(q=>q[1])
 const spot=()=>{if(stage&&Math.random()<.75){const [x,z]=pick(stage),X=x+(Math.random()-.5)*.8,Z=z+(Math.random()-.5)*.8;if(inside(X,Z,poly))return [X,Z]}
   for(let i=0;i<30;i++){const x=Math.min(...xs)+Math.random()*(Math.max(...xs)-Math.min(...xs)),z=Math.min(...zs)+Math.random()*(Math.max(...zs)-Math.min(...zs));if(insideBy(x,z,poly,.6))return [x,z]}return null}
 const pens=[],nests=starts===stage&&starts.length>5?PENGUIN_NESTS.map(([x,z])=>penguinNest(x,y,z)):[]
 for(const [x,z,a] of starts){let bray=0,preen=0,shake=0,nap=0;const me={g:null,stand:false,ap:0,hold:0,pal:null,want:null};pens.push(me)
   const own=nests.findIndex((n,i)=>PENGUIN_NESTS[i][2].includes(pens.length-1))
   if(own>=0){me.nest=nests[own];me.nest.birds.push(me);me.flock=pens}
   const pairSpot=()=>{if(!me.g||me.trip||me.ap>0||me.hold>0||Math.random()>.1)return null;const p=me.g.position,c=pens.filter(q=>q!==me&&q.g&&q.stand&&!(q.ap>0)&&!(q.hold>0)&&Math.hypot(q.g.position.x-p.x,q.g.position.z-p.z)<5);if(!c.length)return null
     const q=pick(c),an=Math.atan2(p.x-q.g.position.x,p.z-q.g.position.z),X=q.g.position.x+Math.sin(an)*.55,Z=q.g.position.z+Math.cos(an)*.55;if(!inside(X,Z,poly))return null;me.want=q;return [X,Z]}
   roam(()=>{const g=penguinWalker(x,Math.max(H(x,z),y),z,a)
     if(me.nest){
       me.twig=limb(g.userData.head,0,.05,.145,p=>L(p,'#6d553b',[-.12,-.006,0],[.13,.008,.012],.008));me.twig.visible=false
       // The nest is not part of a bird. dropActors removes it with the pair's first bird.
       if(me.nest.birds[0]===me)g.userData.scrape=me.nest.mesh
     }
     return g},poly,{speed:.3,leg:.08,swing:.55,bob:0,pause:[4,14],turn:2.4,space:.38,spot:()=>me.nest&&penguinTrip(me,poly,nests)||pairSpot()||spot(),ground:(x,z)=>Math.max(H(x,z),y),rise:()=>Math.max(me.ap,me.hold),
     atGoal:at=>{const T_=me.trip;if(!T_)return 0;if(at===T_.aside)return -.3;if(at!==T_.at)return 0;if(T_.ph==='carry')T_.ph='lay';else if(T_.ph!=='fetch')return 0;T_.k=NEST_BOW;T_.done=false;return -(NEST_BOW+.3)},
     extra:(g,t,dt,mode,o)=>{const u=g.userData,body=u.body,head=u.head,[fl,fr]=u.flips
       penguinStep(u,mode==='walk',dt)
       head.userData.jaw.rotation.x=bray>0?.31+.08*Math.sin(t*14):0
       me.g=g;u.pg=me;me.stand=mode!=='walk'&&!me.trip
       // Edge round a neighbour instead of passing through it. A preening pair may stand close.
       const near=mode==='walk'?.34:.28,at=g.position
       for(const b of pens)if(b!==me&&b.g&&!((me.ap>0||me.hold>0)&&b===me.pal)){
         const dx=at.x-b.g.position.x,dz=at.z-b.g.position.z,d=Math.hypot(dx,dz)
         if(d<near&&d>.001){const v=Math.min(near-d,.4*dt)/d,X=at.x+dx*v,Z=at.z+dz*v;if(inside(X,Z,poly)){at.x=X;at.z=Z;at.y=Math.max(H(X,Z),y)}}}
       if(me.trip?.k>0&&mode!=='walk'&&!(me.ap>0)&&!(me.hold>0)){bray=preen=nap=shake=0;o.pk=0;penguinBow(me,g,dt,t);return}
       if(me.want&&mode!=='walk'){const q=me.want;me.want=null;if(q.stand&&!(q.ap>0)&&!(q.hold>0)&&Math.hypot(q.g.position.x-g.position.x,q.g.position.z-g.position.z)<.9){me.ap=6+Math.random()*5;me.pal=q;q.hold=me.ap;q.pal=me}}
       if(me.ap>0||me.hold>0){const q=me.pal,pp=g.position;if(me.ap>0)me.ap-=dt;else me.hold-=dt;bray=preen=nap=shake=0;body.rotation.z*=.85;body.rotation.x*=.9
         if(q&&q.g){const dx=q.g.position.x-pp.x,dz=q.g.position.z-pp.z,d=Math.hypot(dx,dz);if(me.ap>0){g.rotation.y+=wrapA(Math.atan2(dx,dz)-g.rotation.y)*Math.min(1,dt*4);if(d>.34){const v=Math.min(d-.34,.25*dt);pp.x+=dx/d*v;pp.z+=dz/d*v;pp.y=Math.max(H(pp.x,pp.z),y)}}
           else g.rotation.y+=wrapA(Math.atan2(dx,dz)+.6-g.rotation.y)*Math.min(1,dt*2)}
         const tx=me.ap>0?.45+.12*Math.sin(t*13):.6,ty=me.ap>0?.25*Math.sin(t*2.3):-.7;head.rotation.x+=(tx-head.rotation.x)*Math.min(1,dt*6);head.rotation.y+=(ty-head.rotation.y)*Math.min(1,dt*6)
         fl.rotation.z+=(-.05-fl.rotation.z)*Math.min(1,dt*8);fr.rotation.z+=(.05-fr.rotation.z)*Math.min(1,dt*8);if(me.ap<=0&&me.hold<=0){me.ap=me.hold=0;me.pal=null}return}
       if(mode==='walk'){
         body.rotation.x*=.85;head.rotation.z*=.85
         fl.rotation.z=-.32+.085*u.shift;fr.rotation.z=.32+.085*u.shift
         bray=preen=nap=shake=0;return}
       body.rotation.z*=.85
       if(!bray&&!preen&&!shake&&!nap){const r=Math.random();if(r<dt/80)nap=20+Math.random()*40;else if(r<dt/80+dt/45)bray=3.2;else if(r<dt/45+dt/20)preen=4+Math.random()*4;else if(r<dt/45+dt/20+dt/30)shake=1}
       let fz=.08,hx=head.rotation.x,hy=head.rotation.y
       if(bray>0){bray=Math.max(0,bray-dt);const q=Math.min(1,Math.min(3.2-bray,bray)*3);hx=-1.3*q;body.rotation.x=.38*q;body.position.y-=.02*q;fz=.08+1*q;head.rotation.z=.05*Math.sin(t*14)*q}
       else if(nap>0){nap-=dt;const side=Math.sin(o.seed*3)>0?1:-1;hx=.65;hy=side*2.5;fz=.03;if(nap<=0)nap=0}
       else if(preen>0){preen-=dt;const side=Math.sin(o.seed)>0?1:-1;hx=.7;hy=side*1.3+.15*Math.sin(t*6);if(preen<=0)preen=0}
       else{body.rotation.x*=.9;head.rotation.z*=.9}
       if(shake>0){shake-=dt;fz=.5+.35*Math.sin(t*30);if(shake<=0)shake=0}
       o.pk=Math.max(0,Math.min(1,(o.pk||0)+(bray>0||preen>0||nap>0?dt*(nap>0?1.5:5):-dt*4)));if(o.pk>0){if(bray>0||preen>0||nap>0){o.phx=hx;o.phy=hy}const k=o.pk*o.pk*(3-2*o.pk);head.rotation.x+=((o.phx||0)-head.rotation.x)*k;head.rotation.y+=((o.phy||0)-head.rotation.y)*k}
       fl.rotation.z+=(-fz-fl.rotation.z)*Math.min(1,dt*8);fr.rotation.z+=(fz-fr.rotation.z)*Math.min(1,dt*8)}})}
}
function porpoiser(g,poly,lvl,o={}){
 const flips=g.userData.legs,ring=g.userData.ring
 const xs=poly.map(q=>q[0]),zs=poly.map(q=>q[1]),x0=Math.min(...xs),x1=Math.max(...xs),z0=Math.min(...zs),z1=Math.max(...zs)
 const spot=()=>{
   // Swim broad loops past the viewing glass, interrupted by food or turns.
   if(o.lane){
     o.next=((o.next||0)+1)%o.lane.length
     const [x,z]=o.lane[o.next]
     return [x+(Math.random()-.5)*.38,z+(Math.random()-.5)*.55]}
   for(let i=0;i<40;i++){const x=x0+Math.random()*(x1-x0),z=z0+Math.random()*(z1-z0);if(insideBy(x,z,poly,.8))return [x,z]}return null}
 let goal=null,mode='surface',left=3+Math.random()*5,leap=0,splash=0,depth=.012,splashAt=[0,0]
 return (a,t,dt)=>{
   const lure=o.lure&&o.lure.on?o.lure:null
   if(lure){goal=[lure.x,lure.z];if(mode==='surface'){mode='under';left=3}if(Math.hypot(lure.x-g.position.x,lure.z-g.position.z)<.5){lure.on=false;lure.eaten=true;mode='surface';left=2;splash=1;splashAt=[g.position.x,g.position.z]}}
   const speed=lure?2.8:mode==='leap'?2.6:mode==='under'?2:1.1
   if(!goal)goal=spot()
   if(goal){const dx=goal[0]-g.position.x,dz=goal[1]-g.position.z
     if(Math.hypot(dx,dz)<.6)goal=null
     else{const want=Math.atan2(dx,dz),off=Math.atan2(Math.sin(want-g.rotation.y),Math.cos(want-g.rotation.y))
       g.rotation.y+=Math.max(-3*dt,Math.min(3*dt,off))
       const v=speed*dt*Math.max(0,Math.cos(off)),nx=g.position.x+Math.sin(g.rotation.y)*v,nz=g.position.z+Math.cos(g.rotation.y)*v
       if(insideBy(nx,nz,poly,.42)){g.position.x=nx;g.position.z=nz}else goal=null}}
   left-=dt
   if(mode!=='leap'&&left<=0){const r=Math.random();if(r<.12&&!lure&&mode==='surface'){mode='leap';leap=0;splash=1;splashAt=[g.position.x,g.position.z]}else{mode=mode==='under'||r>.68?'surface':'under';left=mode==='under'?1.6+Math.random()*2:3+Math.random()*4}}
   if(mode==='leap'){leap+=dt/.55;const s=Math.min(1,leap);depth=.55*Math.sin(Math.PI*s)-.06;g.rotation.x=-1.1*Math.cos(Math.PI*s)
     if(leap>=1){splash=1;splashAt=[g.position.x,g.position.z];leap=0;mode=Math.random()<.25?'leap':'under';left=1+Math.random()*3;if(mode==='leap')left=0}}
   else{depth+=((mode==='under'?-.7:.012)-depth)*Math.min(1,dt*3);g.rotation.x*=1-Math.min(1,dt*4)}
   g.position.y=lvl+depth
   const surface=mode==='surface',glide=mode==='leap'
   a.stroke=(a.stroke??a.seed)+dt*(surface?4:9)
   const phase=a.stroke,drive=glide?0:surface?.39:.76,e=Math.min(1,dt*13)
   g.userData.head.rotation.x+=((surface?-.32:0)-g.userData.head.rotation.x)*e
   flips.forEach((f,i)=>{
     const s=i?1:-1
     f.rotation.z+=(s*drive*Math.sin(phase)-f.rotation.z)*e
     f.rotation.y+=(s*(glide?1.12:.26+.22*Math.cos(phase))-f.rotation.y)*e
     f.rotation.x+=(-drive*.45*Math.cos(phase)-f.rotation.x)*e
   })
   splash=Math.max(0,splash-dt*1.4);ring.visible=splash>0&&mode!=='under'
   if(ring.visible){
     const [x,z]=splashAt
     ring.position.set(x,lvl+.03,z)
     g.worldToLocal(ring.position)
     ring.rotation.x=-Math.PI/2-g.rotation.x
   }
   const s=1+(1-splash)*2.2;ring.scale.set(s,s,1);ring.material.opacity=splash*.6
 }
}
AREA_HOOKS.push([-103,117,()=>{const [poly,lvl]=data.water[7],lure={on:false}
 // Northwest and southeast ends narrow abruptly. Break the return course
 // into short legs so no swimmer steers through the point of the beach.
 const circuit=[[-103.68,113.4],[-100.64,114.2],[-101.08,119.4],[-102.4,121.6],[-101.14,126.56],[-103.35,125.3],[-103.68,120.1],[-103.62,116.4]]
 for(const start of [0,2,3,5]){
   const [x,z]=circuit[start],[u,v]=circuit[(start+1)%circuit.length]
   actor(()=>{const g=penguinSwimmer(x,z,Math.atan2(u-x,v-z));g.position.y=lvl+.012;g.userData.ring.visible=false;return g},
     g=>porpoiser(g,poly,lvl,{lure,lane:circuit,next:start}))}
 keeperFeed(poly,lvl,lure,{n:[6,10],gap:[1,2.5],arc:1.6,margin:.8})}])

// Elephant Odyssey: a small herd of African elephants that walks the yard (and wades into the pool when a walk takes
// them there): two adults and a calf that keeps close to its mother. Each has a jointed trunk that swings as it walks,
// curls up to the mouth to eat when it stops, and lifts to sniff the air; the big ears fan slowly to cool, and the tail
// swishes. Guesses: the herd size, speeds, how often each behaviour happens.
// The centreline, width and depth of each cross section are in rig coordinates.
// Keep these skins in the same bake as the joint they move with.
function mammalContour(p,c,rows,horizontal=false){
 const pos=[],idx=[],n=16
 rows.forEach(([at,offset,w,d],i)=>{
   for(let j=0;j<n;j++){
     const a=j*2*Math.PI/n,x=w*Math.cos(a),q=offset+d*Math.sin(a)
     pos.push(x,horizontal?q:at,horizontal?at:q)
     if(i){const u=(i-1)*n+j,v=(i-1)*n+(j+1)%n
       idx.push(u,v,u+n,v,v+n,u+n)}
   }
 })
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setIndex(idx);geo.computeVertexNormals()
 add(p,geo,c,0,0,0,1,1,1)
}
function mammalTail(p,c,points,base,tip){
 const path=new T.CatmullRomCurve3(points.map(q=>new V(...q))),n=20,sides=9
 const geo=new T.TubeGeometry(path,n,1,sides,false),pos=geo.attributes.position,v=new V()
 for(let i=0;i<=n;i++){
   const f=i/n,center=path.getPointAt(f),r=base+(tip-base)*f
   for(let j=0;j<=sides;j++){
     const k=i*(sides+1)+j
     v.fromBufferAttribute(pos,k).sub(center).multiplyScalar(r).add(center)
     pos.setXYZ(k,v.x,v.y,v.z)
   }
 }
 add(p,geo,c,0,0,0,1,1,1)
 B(p,c,...points[points.length-1],tip)
}
function elephantActor(x,z,a,s){
 const c='#8f8a86',g=group(scene,x,H(x,z),z,a);g.scale.setScalar(.74*s)
 g.userData.species='elephant'
 B(g,c,0,2.2,0,1.15,1.15,1.9,round);B(g,c,0,2.38,-.4,1,.97,1.2,round);B(g,c,0,2.25,1,.98,1.03,1,round)
 g.userData.legs=[[-.6,1.1],[.6,1.1],[-.6,-1.1],[.6,-1.1]].map(([lx,lz])=>limb(g,lx,1.7,lz,p=>{
   const hind=lz<0
   mammalContour(p,c,[[.85,0,.02,.02],[.5,0,.36,.41],[.08,0,.44,hind?.55:.45],
     [-.34,hind?.064:-.025,.39,.41],[-.62,hind?.08:-.04,.346,.36],[-.96,hind?-.06:0,.285,.315],
     [-1.16,hind?-.08:.025,.272,.29],[-1.32,0,.284,.307],[-1.49,.042,.34,.394],[-1.64,.05,.354,.405],
     [-1.7,.05,.317,.37],[-1.7,.05,0,0]])
   for(const i of [-1,0,1])B(p,'#b4a89c',i*.16,-1.61,.4-.04*Math.abs(i),.071,.068,.05)}))
 const head=g.userData.head=limb(g,0,2.7,1.95,p=>{B(p,c,0,0,.32,.72,.78,.66,round);for(const k of [-1,1]){
   B(p,'#625956',k*.527,.034,.766,.075,.061,.058)
   B(p,'#211d1a',k*.547,.03,.797,.044);B(p,'#ebe3d3',k*.563,.04,.832,.011)
   B(p,c,k*.5,.106,.776,.104,.049,.076,round).rotation.z=-.38*k
   if(s>.6)mammalTail(p,'#efe6d2',[[k*.25,-.39,.71],[k*.298,-.572,.94],[k*.359,-.648,1.211],[k*.42,-.545,1.502]],.092,.008)
 }})
 g.userData.ears=[-1,1].map(k=>limb(head,k*.55,.15,.05,p=>{
   const skin=new T.SphereGeometry(1,22,16),v=skin.attributes.position
   for(let i=0;i<v.count;i++){
     const y=v.getY(i),x=v.getX(i)
     v.setX(i,x*(1+.32*y)+k*(.23*y-.08*y*y))
     v.setZ(i,v.getZ(i)-k*x*2-.52*Math.sin(y*5))
   }
   skin.computeVertexNormals()
   B(p,'#867b75',k*.474,-.21,-.13,.636,.889,.087,skin)
 }))
 const trunk=[];let par=head,y0=-.35,z0=.8
 const radii=[.315,.245,.207,.171,.135,.106],bend=[.162,.068,-.052,-.144,.092]
 for(let i=0;i<5;i++){
   const r=radii[i],end=radii[i+1],dz=bend[i],seg=limb(par,0,y0,z0,p=>{
     B(p,c,0,0,0,r,r*.88,r,round)
     const rows=[]
     for(let j=0;j<=8;j++){
       const f=j/8,w=(r+(end-r)*f)*(j%2?.975:1)
       rows.push([-.45*f,dz*f+(i===4?-.057:.018)*Math.sin(Math.PI*f),w,w])
     }
     mammalContour(p,c,rows)
     if(i===4){B(p,c,0,-.45,dz,end,.062,end,round);for(const side of [-1,1])B(p,'#433f3b',side*.044,-.49,dz+.044,.027,.018,.035)}
   })
   trunk.push(seg);par=seg;y0=-.45;z0=dz
 }
 g.userData.trunk=trunk
 // A bunch of hay held in the curl of the trunk tip.
 const wisp=g.userData.wisp=limb(trunk[4],0,-.45,.1,p=>{for(let i=0;i<17;i++){const a=i*2.4,y=1.5*Math.sin(i*1.7),r=.26+.05*(i%4),c=Math.cos(y)*r,n=Math.sin(y)*r,d=.03+.012*(i%5)
   L(p,['#c9b06a','#b89c58','#d7be73'][i%3],[-c+.04*Math.sin(a),-d,-n+.04*Math.cos(a)],[c,-d-.07-.03*(i%3),n],.016)}})
 wisp.visible=false
 g.userData.tail=limb(g,0,2.5,-1.85,p=>{L(p,c,[0,0,0],[0,-1,-.1],.05);B(p,'#2b2724',0,-1.02,-.1,.07,.14,.07,round)})
 return g
}
// Now and then (every several minutes) a standing elephant trumpets: head up, ears flared wide, trunk raised high and
// curled forward, tail up, for a couple of seconds. Guesses: how often and the pose.
// Elephants greet: now and then a resting elephant reaches its trunk out to the face of a herd-mate standing close in
// front of it, and often the other reaches back, for a few seconds, as elephants do. Guesses: how often, reach, timing.
// The early-afternoon rest (SDZWA fact sheet "African Elephant", Behavior & Ecology, updated 2026-11-17: "Commonly
// rest/sleep ... during the early afternoon (hottest time of day)"; "usually rest standing up during the day"; "For
// groups, sleeping and waking often synchronized within the herd"; "rest for short periods several times a day").
// Between 12:30 and 14:30 on the zoo clock the whole herd rests together in three spells of about 25 minutes
// (12:30, 13:10, 13:50), stopping where it stands: heads a little lowered, trunks hanging limp with the tips just curled,
// ears laid back against the body with a slow flap now and then, tails still; no trumpeting, greeting or dust bathing.
// Estimates: the hours, the spell lengths, the pose.
const elephantNap=()=>{const m=(habitatClock().hour-12.5)*60;return m>=0&&m<120&&m%40<25?(25-m%40)*60:0}
function elephantDoze(g,t,dt,a){const u=g.userData,k=u.nk=Math.min(1,(u.nk||0)+dt/4),e=Math.min(1,dt*1.5)
 u.tp=null;u.gt=null;if(u.meal){u.meal.w=0;u.wisp.visible=false}if(u.spray)u.spray.m.visible=false;if(u.dOn){u.dOn=false;u.dNext=60+Math.random()*120;if(u.dust)u.dust.visible=false}
 u.trunk.forEach((q,i)=>{q.rotation.x+=([.08,.04,.04,.1,.3][i]-q.rotation.x)*e;q.rotation.z+=(.04*Math.sin(t*.2+a.seed)-q.rotation.z)*e})
 if(u.head){u.head.rotation.x+=(.14-u.head.rotation.x)*e;u.head.rotation.y*=1-.5*k}
 const f=Math.pow(Math.max(0,Math.sin((t+a.seed*7)*.22)),30)
 u.ears.forEach((ear,i)=>ear.rotation.y+=((i?-1:1)*(.04+.5*f)-ear.rotation.y)*Math.min(1,dt*4))
 u.tail.rotation.z+=(.04*Math.sin(t*.4+a.seed)-u.tail.rotation.z)*e;u.tail.rotation.x+=(-.05-u.tail.rotation.x)*e}
// Bend the trunk so its tip reaches a point in the world. Each frame every joint tries a small turn either way and keeps
// what brings the tip closer without a sharp kink or going through `ball` ([centre, radius], in the world).
const trunkTmp={p:null}
function trunkReach(g,target,w,dt,ball){
 const u=g.userData,Z=trunkTmp;if(!Z.p){Z.p=new V();Z.v=new V();Z.t=new V();Z.tip=new V(0,-.47,.092);Z.b=new V();Z.q=new T.Quaternion();Z.r=new T.Quaternion();Z.e=new T.Euler()}
 u.head.updateWorldMatrix(true,false);u.head.worldToLocal(Z.t.copy(target));let br=0
 if(ball){u.head.worldToLocal(Z.b.copy(ball[0]));br=ball[1]/g.scale.x}
 const q=u.reach||(u.reach=(ball?[-1.1,-.2,.15,.35,.45]:[-.75,-.35,-.25,-.15,-.1]).map(x=>[x,ball?.24*u.hug.side:0]))
 const cost=()=>{Z.p.copy(u.trunk[0].position);Z.q.identity();let c=0
   for(let i=0;i<5;i++){Z.q.multiply(Z.r.setFromEuler(Z.e.set(q[i][0],0,q[i][1])))
     Z.p.add(Z.v.copy(i<4?u.trunk[i+1].position:Z.tip).applyQuaternion(Z.q))
     // Stay out of its own head, and of the other's.
     if(i){const d=.86-Math.hypot(Z.p.x/1.02,Z.p.y,Z.p.z-.3);if(d>0)c+=6*d*d}
     if(br&&i<4){const d=br-Z.p.distanceTo(Z.b);if(d>0)c+=4*d*d}
     if(i){const a=q[i][0]-q[i-1][0],b=q[i][1]-q[i-1][1];c+=.012*(a*a+b*b)}}
   return c+Z.p.distanceToSquared(Z.t)}
 let c=cost()
 for(let n=0;n<2;n++)for(let i=0;i<5;i++)for(let k=0;k<2;k++){
   const was=q[i][k],d=Math.min(1.1*dt,.1*Math.sqrt(c)+.0004),lim=k?.75:1.25,top=i||k?lim:.12
   for(const s of [d,-d]){q[i][k]=Math.max(-lim,Math.min(top,was+s));const v=cost();if(v<c){c=v;break}q[i][k]=was}}
 u.trunk.forEach((s,i)=>{s.rotation.x+=(q[i][0]-s.rotation.x)*w;s.rotation.z+=(q[i][1]-s.rotation.z)*w})
 return Math.sqrt(c)
}
// The calf greets its mother: trunk tip in her mouth, while she lowers her head and strokes its crown with her trunk.
// hug = {o: the other, k: seconds, w: 0 to 1, side}. Sources and guesses are in habitats/elephant.md.
const CALF_HUG=13
function elephantHug(g,t,dt,mother){
 const u=g.userData,h=u.hug,o=h.o.userData,w=h.w,e=w*Math.min(1,dt*4),at=u.hugAt||(u.hugAt=new V()),mid=u.hugMid||(u.hugMid=new V())
 u.head.rotation.x+=((mother?.3+.03*Math.sin(t*.8):-.34)-u.head.rotation.x)*e
 u.head.rotation.y+=((mother?.3*h.side:0)-u.head.rotation.y)*e
 o.head.updateWorldMatrix(true,false);o.head.localToWorld(mid.set(0,0,.32))
 if(mother)o.head.localToWorld(at.set(0,.95-.1*Math.abs(Math.sin(t*1.25)),.1-.38*Math.sin(t*1.25)))
 else o.head.localToWorld(at.set(-.0,-.72,.66))
 trunkReach(g,at,Math.min(1,w*w*(dt*7+w**6)),dt,mother?[mid,.84*h.o.scale.x]:null)
 u.ears.forEach((ear,i)=>ear.rotation.y+=((i?-1:1)*(mother?.12+.16*Math.max(0,Math.sin(t*1.1)):.3+.3*Math.sin(t*4.2))-ear.rotation.y)*w)
}
// Eating hay: the trunk gathers a bunch off the pile, curls under to put it in the mouth, and hangs while the elephant
// chews. u.pile is the pile in front, or null. Sources and guesses are in habitats/elephant.md.
const hayAhead=(g,piles)=>{let best=null,bd=9;const p=g.position,k=g.scale.x/.74
 for(const [x,z] of piles){const dx=x-p.x,dz=z-p.z,d=Math.hypot(dx,dz);if(d>1.3*k&&d<2.75*k&&d<bd&&Math.abs(wrapA(Math.atan2(dx,dz)-g.rotation.y))<.6){bd=d;best=[x,z]}}return best}
// The curl that brings the trunk tip to the elephant's own mouth.
const TRUNK_CURL=[-.36,.22,.65,1.25,1.25]
// Swung up and back over the head, tip toward the tail.
const TRUNK_OVER=[-1.35,-.75,-.75,-.75,-.8]
// In water: the bend that puts the tip a hand's depth under the surface, worked out once for each depth.
function trunkDip(g,level){
 const u=g.userData,key=Math.round((level-g.position.y)*10);if(u.dipKey===key)return u.dip
 const was=u.reach,x=u.head.rotation.x,at=new V(0,(level-.1-g.position.y)/g.scale.y,3.05);u.head.rotation.x=0;g.updateWorldMatrix(true,false);g.localToWorld(at)
 u.reach=[-.5,.1,.2,.25,.2].map(v=>[v,0]);for(let i=0;i<220;i++)trunkReach(g,at,0,1/30)
 u.dip=u.reach.map(q=>q[0]);u.dipKey=key;u.reach=was;u.head.rotation.x=x;return u.dip
}
// Drops blown out of the trunk: they fall on the back, and some run off down the sides.
function trunkSpray(g,dt,on,level){
 const u=g.userData,N=620;let q=u.spray
 if(!q){if(!on||cpu)return
   const geo=new T.BufferGeometry();geo.setAttribute('position',new T.BufferAttribute(new Float32Array(N*3).fill(-99),3));geo.setAttribute('big',new T.BufferAttribute(new Float32Array(N).map(()=>.22+.75*Math.random()**3),1))
   const m=new T.Points(geo,new T.ShaderMaterial({uniforms:{day:exhibitDay},transparent:true,depthWrite:false,
     vertexShader:`attribute float big;void main(){vec4 m=modelViewMatrix*vec4(position,1.);gl_PointSize=clamp(88.*big/max(.6,-m.z),2.3,15.);gl_Position=projectionMatrix*m;}`,
     fragmentShader:`uniform float day;void main(){float k=1.-2.*length(gl_PointCoord-.5);if(k<0.)discard;gl_FragColor=vec4(vec3(.87,.94,.98)*mix(.3,1.,day),.9*smoothstep(0.,.4,k));}`}))
   m.frustumCulled=false;g.add(m);q=u.spray={m,v:Array.from({length:N},()=>null),next:0,due:0,tip:new V(),dir:new V(),inv:new T.Matrix4()}}
 const p=q.m.geometry.attributes.position,low=(level-g.position.y)/g.scale.y;let live=0
 if(on){
   u.trunk[4].updateWorldMatrix(true,false);q.inv.copy(g.matrixWorld).invert()
   q.tip.set(0,-.48,.09);q.dir.set(0,-1.48,.13);for(const v of [q.tip,q.dir])u.trunk[4].localToWorld(v).applyMatrix4(q.inv);q.dir.sub(q.tip)
   q.due+=dt*680;for(;q.due>1;q.due--){const i=q.next=(q.next+1)%N,k=2.8+Math.random()*4.6,r=()=>(Math.random()-.5)*(1+Math.random()*1.4)
     q.v[i]=[q.dir.x*k+r(),q.dir.y*k+1+r()*.6,q.dir.z*k+r(),0];p.setXYZ(i,q.tip.x,q.tip.y,q.tip.z)}}
 for(let i=0;i<N;i++){const v=q.v[i];if(!v)continue
   v[1]-=9.8/g.scale.y*dt;let x=p.getX(i)+v[0]*dt,y=p.getY(i)+v[1]*dt,z=p.getZ(i)+v[2]*dt
   // The back is an oval about 1.1 to either side. Some drops run off it.
   if(z>-2.1&&z<1.7&&Math.abs(x)<1.1&&v[1]<0&&!v[3]&&y<2.25+1.12*Math.sqrt(1-(x/1.12)**2)){
     if(Math.random()<.35){v[3]=1;x=(x<0?-1:1)*(1.12+Math.random()*.12);y=2.3+Math.random()*.5;v[0]=v[2]=0;v[1]=-.4}else y=-99}
   if(y<low){q.v[i]=null;y=-99}else live++
   p.setXYZ(i,x,y,z)}
 p.needsUpdate=true;q.m.visible=live>0
}
function elephantEat(g,t,dt,on){
 const u=g.userData,M=u.meal||(u.meal={w:0,k:0,at:new V(),mouth:new V()})
 if(!M.w){if(!on)return;M.q=u.trunk.map(s=>[s.rotation.x,s.rotation.z]);M.stage='down';M.k=0;M.spot=null}
 M.w=Math.max(0,Math.min(1,M.w+(on?dt/.8:-dt/.7)));M.k+=dt
 const w=M.w*M.w*(3-2*M.w),to=q=>{M.stage=q;M.k=0},scale=g.scale.x
 if(!M.spot&&u.pile){
   // A fresh place on the pile each time, no nearer than the trunk hangs.
   const [x,z]=u.pile,a=Math.random()*tau,r=.32*Math.random(),dx=x+r*Math.sin(a)-g.position.x,dz=z+r*Math.cos(a)-g.position.z,d=Math.hypot(dx,dz),far=Math.max(2.55*scale,Math.min(3.1*scale,d))
   M.spot=[g.position.x+dx/d*far,g.position.z+dz/d*far];M.chew=1.8+Math.random()*1.8}
 const low=M.stage==='down'||M.stage==='grab'
 u.head.rotation.x+=((low?.2:M.stage==='lift'?-.05:.03+.025*Math.sin(M.k*7.5))*w-u.head.rotation.x)*Math.min(1,dt*3)
 u.head.rotation.y*=1-Math.min(1,dt*3)
 u.head.updateWorldMatrix(true,false)
 if(low&&M.spot){const [x,z]=M.spot,c=M.stage==='grab'?.09*Math.sin(M.k*6):0;M.at.set(x+c*Math.cos(g.rotation.y),H(x,z)+.07*scale/.74,z-c*Math.sin(g.rotation.y))}
 else u.head.localToWorld(M.at.set(.06*Math.sin(t*.9),-2.25,1.15))
 const pull=Math.min(1,w*(dt*7+w**6)),was=u.reach;let off=0
 if(M.stage==='lift'){
   const f=Math.min(1,M.k/1.5),k=f*f*(3-2*f)
   if(!M.from)M.from=M.q.map(q=>[...q])
   M.q.forEach((q,i)=>{q[0]=M.from[i][0]+(TRUNK_CURL[i]-M.from[i][0])*k;q[1]=M.from[i][1]*(1-k);const s=u.trunk[i].rotation;s.x+=(q[0]-s.x)*pull;s.z+=(q[1]-s.z)*pull})
 }else{M.from=null;u.reach=M.q;off=trunkReach(g,M.at,pull,dt);u.reach=was}
 if(M.stage==='down'){if(off<.1||M.k>2)to('grab')}
 else if(M.stage==='grab'){if(M.k>.45)u.wisp.visible=on&&off<.4;if(M.k>1.1)to('lift')}
 else if(M.stage==='lift'){if(M.k>1.75){to('chew');u.wisp.visible=false;M.spot=null}}
 else if(M.k>M.chew)to('down')
 if(!M.w||!on&&low)u.wisp.visible=false
 if(!M.w)u.head.rotation.x=0
}
function mammalStep(legs,walking,swing,clearance,offset=0){
 for(const leg of legs){
   const x=leg.rotation.x,last=leg.userData.last??x
   leg.position.y=mammalSupport(leg,x)-offset+(walking&&x<last?clearance*Math.max(0,1-(x/swing)**2):0)
   leg.userData.last=x
 }
}
// HG Virtual Tour 20:38 shows an elephant standing clear of the forked
// log on the rise. The exact browsing area and schedule are estimates.
function elephantBrowse(){
 const x=-202.65,z=57.48,a=-2.42
 return {mom:[x,z,a,1],calf:[x+2.2*Math.cos(a)-1.2*Math.sin(a),z-2.2*Math.sin(a)-1.2*Math.cos(a),a,.5],
   adult:[-194.65,61.05,-1.96,1.05],
   hay:[[x+2.15*Math.sin(a),z+2.15*Math.cos(a)],[-198.5,53.8],[-193.8,54.2],[-194.65,61.05],[-200,58.45]]}
}
function elephantFeet(g,walking){
 mammalStep(g.userData.legs,walking,.32,.076)
 // Keep contact on the shallow slope without stretching a foot down
 // into a ditch. Wading uses the existing pool depth and pose.
 const p=g.position,c=Math.cos(g.rotation.y),s=Math.sin(g.rotation.y),ground=H(p.x,p.z)
 if(Math.abs(p.y-ground)>.2)return
 for(const leg of g.userData.legs){
   const dx=leg.position.x*g.scale.x,dz=(leg.position.z-1.7*Math.sin(leg.rotation.x))*g.scale.z
   const y=H(p.x+c*dx+s*dz,p.z-s*dx+c*dz)
   leg.position.y+=Math.max(-.19,Math.min(.19,(y-ground)/g.scale.y))
 }
}
function elephantLife(g,t,dt,mode,a){
 elephantFeet(g,mode==='walk')
 if(mode!=='walk'&&elephantNap()){elephantDoze(g,t,dt,a);return}
 if(g.userData.nk){g.userData.nk=0;if(g.userData.head)g.userData.head.rotation.x=0}
 const tr=g.userData.trunk,e=Math.min(1,dt*2),q=t+a.seed
 let curl=0,lift=0,sway=.18*Math.sin(q*.9)
 if(mode==='walk')sway=.3*Math.sin(q*1.6)
 else if(mode==='graze'){const c=Math.max(0,Math.sin(q*.7));curl=1.2*c;sway=.06*Math.sin(q*2)}
 else if(Math.sin(q*.23)>.6)lift=1
 const D=dustBath(g,t,dt,mode,a),u=g.userData
 if(u.tpN==null)u.tpN=120+Math.random()*300
 if(u.tp==null){if(mode==='look'&&!D){u.tpN-=dt;if(u.tpN<=0){u.tp=0;u.tpN=240+Math.random()*360;stir(g.position.x,g.position.z,4)}}}else{u.tp+=dt;if(u.tp>3.2||mode==='walk'||D)u.tp=null}
 const T=u.tp==null?0:Math.min(1,u.tp/.5,(3.2-u.tp)/.6)
 const relTo=o=>wrapA(Math.atan2(o.position.x-g.position.x,o.position.z-g.position.z)-g.rotation.y)
 if(u.gt==null&&mode==='look'&&!D&&u.tp==null&&Math.random()<dt/40){for(const b of ACTORS){const o=b.g;if(o===g||!o.userData.trunk||!o.visible)continue
   if(o.position.distanceTo(g.position)<4.5*g.scale.x&&Math.abs(relTo(o))<1){u.gt=0;u.gw=o;const w=o.userData;if(w.gt==null&&w.tp==null&&!w.dOn){w.gt=-.6;w.gw=g}break}}}
 if(u.gt!=null){u.gt+=dt;if(u.gt>4.5||mode==='walk'||D||u.tp!=null||!u.gw)u.gt=null}
 const G=u.gt==null||u.gt<0?0:Math.min(1,u.gt/.8,(4.5-u.gt)/.8),gr=G?Math.max(-1,Math.min(1,relTo(u.gw))):0
 const dc=!D&&!T&&!G&&mode!=='walk'&&inside(g.position.x,g.position.z,data.water[6][0])?(t+a.seed*3)%5.5:-1,W=dc<0?null:dc<2.6?trunkDip(g,data.water[6][1]):dc<3?null:TRUNK_CURL
 if(W&&u.head&&dc>=3)u.head.rotation.x+=(-.2-u.head.rotation.x)*e
 tr.forEach((s,i)=>{const wx=D?D[i]:T>0?[-1.15,-.55,-.45,-.35,-.6][i]*T:G>0?[-.85,-.3,-.15,-.05,.15][i]*G:W?W[i]:dc>=0?s.rotation.x:lift?[-1.1,-.3,-.2,-.1,0][i]:curl*[.1,.25,.45,.6,.7][i]+(mode==='walk'?.05*Math.sin(q*3-i):0),wz=D||dc>=0?0:G>0?gr*.22*G:sway*(1+i*.4)*Math.sin(1+i*.5)
   s.rotation.x+=(wx-s.rotation.x)*(D?Math.min(1,dt*6):e);s.rotation.z+=(wz-s.rotation.z)*e})
 g.userData.ears.forEach((ear,i)=>ear.rotation.y=(i?-1:1)*((.15+.3*Math.max(0,Math.sin(q*1.4)))*(1-T)+1*T))
 if(T>0&&u.head){u.head.rotation.x=-.3*T;u.head.rotation.y*=1-T}
 if(G>0&&u.head)u.head.rotation.y+=(gr*.5-u.head.rotation.y)*G*Math.min(1,dt*4)
 g.userData.tail.rotation.z=.35*Math.sin(q*2.3);g.userData.tail.rotation.x=-.15+.5*T
 elephantEat(g,t,dt,mode==='graze'&&!!u.pile)
 if(u.hug)elephantHug(g,t,dt,u.hug.mother)
}
// Dust bathing: now and then a standing elephant sweeps its trunk tip along the ground to gather loose dirt, then swings
// the trunk up and back to toss it over its head and back in a puff of dust, two or three tosses in a row, as elephants do
// to keep off sun and insects. Guesses: how often (every couple of minutes while standing) and the toss timing.
// Standing in the pool, the same move becomes a shower: the trunk sucks up water and blows it back over the head and
// back (trunkSpray), which they do far more often in water. Elephants now wade in now and then. Guesses: how often they go in and shower.
// Between showers an elephant in the pool drinks: trunk tip down in the water sucking up a trunkful, then the trunk curls
// back under to pour it into the mouth with the head tipped up, sip after sip. Guesses: sip timing (about 5 s a sip).
let dustMat=null
function dustBath(g,t,dt,mode,a){
 const u=g.userData;if(u.dNext===undefined)u.dNext=40+Math.random()*120
 const wet=inside(g.position.x,g.position.z,data.water[6][0])
 if(!u.dOn){if(u.spray?.m.visible)trunkSpray(g,dt,false,data.water[6][1]);if(mode==='walk'||mode==='graze'&&!wet)return null;u.dNext-=dt*(wet?5:1);if(u.dNext>0)return null;u.dOn=true;u.dT=0;u.dN=2+Math.floor(Math.random()*2)}
 if(mode==='walk'){u.dOn=false;u.dNext=60+Math.random()*120;if(u.dust)u.dust.visible=false;return null}
 if(!u.dust){dustMat=dustMat||new T.MeshLambertMaterial({color:'#c4a77c',transparent:true,opacity:0,depthWrite:false});const d=u.dust=new T.Group();for(let k=0;k<7;k++){const m=new T.Mesh(new T.SphereGeometry(.35,6,4),dustMat.clone());m.userData.v=[(Math.random()-.5)*1.4,.3+Math.random()*.5,-.7-Math.random()*1.5];d.add(m)}d.visible=false;g.add(d)}
 u.dT+=dt;const c=u.dT%3.2,d=u.dust
 if(wet)trunkSpray(g,dt,c>2.1&&c<2.85,data.water[6][1])
 else if(c>2.1&&c-dt<=2.1){d.visible=true;u.trunk[4].updateWorldMatrix(true,false);g.worldToLocal(u.trunk[4].localToWorld(d.position.set(0,-.47,.09)));d.userData.k=0;d.children.forEach(m=>m.position.set(0,0,0))}
 if(d.visible){d.userData.k+=dt;const k=d.userData.k;d.children.forEach(m=>{const v=m.userData.v;m.position.set(v[0]*k,v[1]*k-.5*k*k,v[2]*k);m.scale.setScalar(1+k*1.4);m.material.opacity=Math.max(0,.55*(1-k/2.2))});if(k>2.2)d.visible=false}
 if(u.dT>u.dN*3.2+.6){u.dOn=false;u.dNext=90+Math.random()*150;return null}
 if(c<1.3)return wet?trunkDip(g,data.water[6][1]):[.15,-.25,-.2,-.15,-.1]
 if(c<1.55)return [-.3,.05,.05,.05,.05]
 return TRUNK_OVER
}
function follower(g,mom,o={}){
 const {speed=1.2,stride=1.2,swing=.4,off=[2.2,-1.2]}=o,legs=g.userData.legs
 let phase=0,vm=0,px=mom.position.x,pz=mom.position.z
 const lift=g.position.y-H(g.position.x,g.position.z)
 return (a,t,dt)=>{
   if(dt>0){vm+=(Math.hypot(mom.position.x-px,mom.position.z-pz)/dt-vm)*Math.min(1,dt*3);px=mom.position.x;pz=mom.position.z}
   const of=o.state&&o.state.off||off,m=mom.position,ra=mom.rotation.y,tx=m.x+Math.cos(ra)*of[0]+Math.sin(ra)*of[1],tz=m.z-Math.sin(ra)*of[0]+Math.cos(ra)*of[1]
   const at=o.state&&o.state.at,dx=(at?at[0]:tx)-g.position.x,dz=(at?at[1]:tz)-g.position.z,d=Math.hypot(dx,dz),held=!!(o.state&&o.state.held),moving=d>.8&&!held
   if(moving){const want=Math.atan2(dx,dz),diff=Math.atan2(Math.sin(want-g.rotation.y),Math.cos(want-g.rotation.y));g.rotation.y+=Math.max(-2*dt,Math.min(2*dt,diff))
     const top=Math.max(speed*1.6,vm*1.15),v=Math.min(d,dt*Math.min(top,Math.max(speed,vm)*d/1.5)),nx=g.position.x+Math.sin(g.rotation.y)*v,nz=g.position.z+Math.cos(g.rotation.y)*v,lope=legs.length===4&&v>speed*2.2*dt
     phase+=v/(lope?stride*2.2:stride)*Math.PI*2;g.position.x=nx;g.position.z=nz;g.position.y=H(nx,nz)+lift+(lope?.05*Math.abs(Math.sin(phase)):0)
     legs.forEach((l,i)=>l.rotation.x=lope?swing*1.6*Math.sin(phase-[.3,.55,0,.3][i]*Math.PI*2):swing*Math.sin(phase+(o.gait==='pace'?(i%2)*Math.PI:(i===0||i===3)?0:Math.PI)))}
   else if(!held){for(const l of legs)l.rotation.x*=.9;const fa=ra+(o.state&&o.state.face||0),diff=Math.atan2(Math.sin(fa-g.rotation.y),Math.cos(fa-g.rotation.y));g.rotation.y+=diff*Math.min(1,dt)}
   if(o.extra)o.extra(g,t,dt,moving?'walk':'look',a)
 }
}
AREA_HOOKS.push([-186,70,()=>{const yard=data.rails[0][1],eo={speed:1.1,leg:1.7,swing:.3,bob:0,graze:.15,space:5,pause:[5,14],turn:.7,extra:elephantLife}
 const hay=scatterFeed(yard,{n:[3,4],size:3,colors:['#c9b06a','#b89c58'],face:2.6})
 const browse=elephantBrowse()
 // Loose hay on the shelf, in the same tile as the family. Keep the
 // seeded stream for the rest of the exhibits unchanged.
 for(const [x,z] of browse.hay){
   for(let i=0;i<18;i++){
     const a=i*2.4,r=.1+.59*i/18,X=x+r*Math.sin(a),Z=z+r*Math.cos(a)
     B(scene,['#a19249','#b69c57','#d7be73'][i%3],X,H(X,Z)+.035,Z,.07,.06+.09*(1-r),.26).rotation.y=a+.8
   }
 }
 const ele=(x,z,a,s,family=false)=>actor(()=>elephantActor(x,z,a,s),g=>{const wade=()=>{const P=data.water[6][0];for(let i=0;i<60;i++){const x=-215+Math.random()*60,z=95+Math.random()*50;if(insideBy(x,z,P,2)&&insideBy(x,z,yard,1))return [x,z]}return null}
   const def=()=>{for(let i=0;i<40;i++){const xs=yard.map(q=>q[0]),zs=yard.map(q=>q[1]),x=Math.min(...xs)+Math.random()*(Math.max(...xs)-Math.min(...xs)),z=Math.min(...zs)+Math.random()*(Math.max(...zs)-Math.min(...zs));if(insideBy(x,z,yard,1))return [x,z]}return null}
   // Let the independent adult continue the full-yard and pool circuit.
   // The pair feed together at several points on the dry shelf. Keep the
   // calf away from the west ditch and park boundary beyond the north gate.
   let next=0
   const forage=()=>{
     // Stop short of the food by the distance to the trunk tip. The
     // roamer stops up to 40 cm before its target.
     for(let i=0;i<12;i++){
       next=(next+1+Math.floor(Math.random()*(browse.hay.length-1)))%browse.hay.length
       const [x,z]=browse.hay[next],dx=g.position.x-x,dz=g.position.z-z,d=Math.hypot(dx,dz)
       if(d>3.2)return [x+dx*1.86/d,z+dz*1.86/d]
     }
     return here()
   }
   const food=hay.spot(g,def)
   const here=()=>{const a=Math.random()*6.3;return [g.position.x+Math.sin(a)*.3,g.position.z+Math.cos(a)*.3]}
   const roam=roamer(g,yard,{...eo,spot:()=>elephantNap()?here():family?forage():Math.random()<.2&&wade()||food(),atGoal:(at,g)=>{const n=elephantNap();return n?-(n+1):family?(Math.random()<.2?-15:20+Math.random()*26):inside(g.position.x,g.position.z,data.water[6][0])?20+Math.random()*25:hay.atGoal(at,g)},interrupt:g=>elephantNap()?!g.userData.napGo&&(g.userData.napGo=1):(g.userData.napGo=0,!family&&!!(hay.interrupt&&hay.interrupt(g)))})
   let meal=family?24:0
   return (state,t,dt)=>{
     g.userData.pile=hayAhead(g,[...browse.hay,...hay.pieces.filter(q=>q.by===g).map(q=>[q.x,q.z])])
     if(g.userData.hug){elephantLife(g,t,dt,'look',state);return}
     if(meal>0){meal-=dt;elephantLife(g,t,dt,'graze',state);return}
     roam(state,t,dt)
   }
 })
 const mom=ele(...browse.mom,true)
 ele(...browse.adult)
 const st={food:hay,mom:mom.g,yard}
 actor(()=>elephantActor(...browse.calf),g=>follower(g,mom.g,{stride:1.3,speed:1.3,state:st,extra:calfLife(st)}))}])
// The calf nurses: every few minutes, when its mother stands still, the calf goes to her side, stands facing her foreleg
// with its head raised and trunk curled up over its forehead out of the way, and suckles for half a minute or so, as
// elephant calves do (they suckle with the mouth, not the trunk). If she walks off it follows. Guesses: how often and
// how long.
// The calf rolls in the dust. It folds its legs, flops on its side with its back to its mother, rubs its back to and fro
// with its legs waving, then gathers its legs and gets up. Sources and guesses are in habitats/elephant.md.
const CALF_ROLL=17
// Dust round a rolling animal: `rate` puffs a second, `size` 1 for the elephant calf.
function rollDust(g,u,dt,at,rate,size){
 if(!u.puff){
   dustMat=dustMat||new T.MeshLambertMaterial({color:'#c4a77c',transparent:true,opacity:0,depthWrite:false})
   u.puff=group(g)
   for(let i=0;i<24;i++){const m=new T.Mesh(new T.SphereGeometry(.34*size,8,6),dustMat.clone());m.material.color.set('#e2c3a4');m.userData.age=9;u.puff.add(m)}
 }
 const p=u.puff;p.visible=true
 // The puffs stay level in the yard while the animal turns.
 p.quaternion.copy(g.quaternion).invert();g.updateMatrixWorld();p.position.copy(g.worldToLocal(new V(at.x,at.y,at.z)))
 u.puffIn=(u.puffIn||0)-dt*rate
 for(const m of p.children){
   const w=m.userData;w.age+=dt
   if(w.age>1.7&&u.puffIn<0){
     u.puffIn+=1;w.age=0
     const a=Math.random()*6.283;w.v=[Math.sin(a)*.6*size,(.6+Math.random()*.7)*size,Math.cos(a)*.8*size]
     w.from=[Math.sin(a)*1.1*size,.15,Math.cos(a)*1.9*size]
   }
   m.visible=w.age<1.7
   if(m.visible){const q=w.age;m.position.set(w.from[0]+w.v[0]*q,w.from[1]+w.v[1]*q,w.from[2]+w.v[2]*q);m.scale.setScalar(.7+q*1.5);m.material.opacity=.38*Math.min(1,q*6)*(1-q/1.7)}
 }
}
function calfRoll(g,t,dt,u=g.userData){
 const k=u.roll+=dt,s=g.scale.y,ease=(a,b)=>{const v=Math.max(0,Math.min(1,(k-a)/(b-a)));return v*v*(3-2*v)}
 const fold=ease(0,2.2)*(1-ease(14.6,16.8)),over=ease(1.9,3.3)*(1-ease(12.8,14.5)),rub=ease(3.3,4.3)*(1-ease(11.6,12.8))
 const wave=Math.sin((k-3.3)*1.9)
 // Turn about the middle of the body, not about the feet, and keep the lowest part of the body on the ground.
 if(!u.rollAt)u.rollAt=g.position.clone()
 const at=u.rollAt,high=2.2-1.02*fold+1.75*fold*(1-fold)+2.4*over*(1-over),c=Math.cos(g.rotation.y),n=Math.sin(g.rotation.y)
 // Lie along the slope of the ground.
 const slope=Math.atan(H(at.x+c*.5,at.z-n*.5)-H(at.x-c*.5,at.z+n*.5)),tilt=(1.42+slope)*over+rub*(.42+.42*wave),side=2.2*Math.sin(tilt)*s
 g.rotation.z=tilt
 g.position.set(at.x+c*side,at.y+s*(high-2.2*Math.cos(tilt)),at.z-n*side)
 u.legs.forEach((leg,i)=>{
   const front=i<2,down=(front?-1.38:1.38)*fold*(1-over),kick=over*((front?-.5:.45)+rub*.5*Math.sin(k*3.1+i*1.7))
   leg.rotation.x+=(down+kick-leg.rotation.x)*Math.min(1,dt*8)
   leg.position.y+=(1.7-leg.position.y)*Math.min(1,dt*5)
 })
 const e=Math.min(1,dt*5),reach=Math.min(1,fold*2.5)*(1-over)
 u.head.rotation.x+=((-.25*over+.12*rub*wave)-u.head.rotation.x)*e
 u.head.rotation.y+=((.22*rub*Math.sin(k*1.3))-u.head.rotation.y)*e
 u.ears.forEach((ear,i)=>ear.rotation.y+=((i?1:-1)*.75*over-ear.rotation.y)*e)
 u.trunk.forEach((q,i)=>{
   // Held out in front while kneeling, clear of the ground.
   q.rotation.x+=((-.25-.12*i)*over+[-1.05,-.3,-.1,0,.1][i]*reach+rub*.22*Math.sin(k*2.3-i*.7)-q.rotation.x)*e
   q.rotation.z+=(rub*.16*Math.sin(k*1.7-i)-q.rotation.z)*e
 })
 u.tail.rotation.z+=(.5*rub*Math.sin(k*4)-u.tail.rotation.z)*e
 // Dust comes up when it flops down and again on each rub.
 rollDust(g,u,dt,at,k>2.7&&k<12.5?(k<3.8?16:4+5*Math.abs(wave)):0,1)
 if(k<CALF_ROLL)return true
 g.position.copy(at);g.rotation.z=0;u.puff.visible=false;u.roll=u.rollAt=null
 return false
}
function calfLife(st){let next=40+Math.random()*80,nurse=0,walkT=0,roll=20+Math.random()*30,hug=35+Math.random()*40,still=0,go=0;const was=new V()
 // Where the calf stands to greet: beside her face, clear of food, trunks and the fence.
 const place=k=>{const m=st.mom.position,y=st.mom.rotation.y,c=Math.cos(y),n=Math.sin(y),x=m.x+c*1.42*k+n*2.02,z=m.z-n*1.42*k+c*2.02
   return insideBy(x,z,st.yard,.9)&&trunkGap(x,z)>.9&&Math.abs(H(x,z)-m.y)<.4?[x,z]:null}
 const part=(g,far)=>{const m=st.mom.userData;for(const u of [g.userData,m]){u.hug=null;u.reach=null;u.head.rotation.x=0}st.off=null;st.face=0;go=0;hug=far?110+Math.random()*110:25}
 // Bare dirt on the visitors' side of the hay, clear of the boulders and the fallen tree.
 const spot=[-208.6,57.8]
 const back=()=>{st.at=null;st.face=0;roll=150+Math.random()*150}
 const open=()=>Math.hypot(st.mom.position.x-spot[0],st.mom.position.z-spot[1])<11&&st.food.pieces.every(q=>Math.hypot(spot[0]-q.x,spot[1]-q.z)>1.6)
 return (g,t,dt,mode,a)=>{
   if(st.held){next-=dt;st.held=calfRoll(g,t,dt);if(!st.held)back();return}
   still=was.distanceTo(st.mom.position)<.002?still+dt:0;was.copy(st.mom.position);hug-=dt
   const K=g.userData.hug
   if(K||go>0){
     const m=st.mom,mu=m.userData
     if(!K){ // on its way round to her face
       go+=dt;elephantLife(g,t,dt,mode,a)
       if(go>14||elephantNap()||still<=0)part(g,false)
       else if(mode==='look'){
         const [x,z]=st.spot,dx=x-g.position.x,dz=z-g.position.z,d=Math.hypot(dx,dz),off=wrapA(m.rotation.y+st.face-g.rotation.y)
         if(d>.04||Math.abs(off)>.06){const v=Math.min(d,.45*dt);if(d>.001){g.position.x+=dx/d*v;g.position.z+=dz/d*v}g.position.y=H(g.position.x,g.position.z)
           g.rotation.y+=Math.max(-.9*dt,Math.min(.9*dt,off));g.userData.legs.forEach((l,i)=>l.rotation.x=.2*Math.sin(t*4.5+(i===0||i===3?0:Math.PI)));elephantFeet(g,true)}
         else{g.userData.hug={o:m,k:0,w:0,side:st.side};mu.hug={o:g,k:0,w:0,side:st.side,mother:true}}}
       return}
     K.k+=dt;const f=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)};K.w=mu.hug.w=f(K.k/1.2)*f((CALF_HUG-K.k)/1.5)
     elephantLife(g,t,dt,'look',a);if(K.k>=CALF_HUG)part(g,true)
     return}
   if(hug<=0&&still>3&&!nurse&&!st.at&&mode==='look'&&roll>16&&!elephantNap()&&!g.userData.dOn&&!st.mom.userData.dOn){
     const m=st.mom,side=Math.cos(m.rotation.y)*(g.position.x-m.position.x)-Math.sin(m.rotation.y)*(g.position.z-m.position.z)>0?1:-1
     for(const k of [side,-side]){const p=place(k);if(p){st.spot=p;st.side=k;st.off=[1.42*k,2.02];st.face=-k*Math.PI/2;go=.001;break}}
     if(!go)hug=12;else{elephantLife(g,t,dt,mode,a);return}}
   roll-=dt
   if(st.at){
     // Turn side on to the path, then go down.
     st.face=wrapA(Math.PI-st.mom.rotation.y)
     if(roll<-25||elephantNap())back()
     else if(mode==='look'&&Math.abs(wrapA(g.rotation.y-Math.PI))<.25){st.held=true;g.userData.roll=0;return}
   }else if(roll<=0&&mode==='look'&&!nurse&&!elephantNap()&&!g.userData.dOn&&open()){st.at=spot;roll=0}
   elephantLife(g,t,dt,mode,a);next-=dt;walkT=mode==='walk'?walkT+dt:0
   if(!nurse&&next<=0&&mode!=='walk'&&!st.at){nurse=30+Math.random()*25;st.off=[1.25,.95];st.face=-Math.PI/2}
   if(nurse>0){nurse-=dt;if(walkT>3)nurse=0
     if(mode!=='walk'){const h=g.userData.head;h.rotation.x=-.35;g.userData.trunk.forEach((p,i)=>p.rotation.x=i<3?-.9:-.4)}
     if(nurse<=0){nurse=0;st.off=null;st.face=0;next=150+Math.random()*150}}}}

// Urban Jungle: giraffes walking their yard (OpenStreetMap way 1481448819 "Giraffe"), using the zoo's spotted giraffe
// with a lateral sequence walk. The forefoot follows the hindfoot on each side. Speed and stride are estimates.
const GIRAFFE_YARD=[[-24.1,116.4],[-14.8,120.5],[-3.7,120.5],[5.8,116],[14.8,103.1],[26,97.8],[40.8,106.8],[92.2,74.1],[84.4,56.3],[80.6,57],[57.7,68.2],[31.1,82.5],[15.3,89.9],[-8.2,101.7],[-17.9,106.9],[-19.9,106.6],[-24.1,116.4]]
// Keep the original outer polygon for fixtures. Route animal centres
// around block 14 rather than through it. The four offset corners allow
// about 2 m for a giraffe's neck along the mapped front and sides.
const GIRAFFE_RANGE=[
 ...GIRAFFE_YARD.slice(0,6),[25.5,92.5],[30.48,84.55],[49.43,95.92],[44.59,104.15],
 ...GIRAFFE_YARD.slice(7,10),...GiraffeView.rim.map(([x,z])=>[x,z+.9]),
 ...GIRAFFE_YARD.slice(11)
]
// Giraffes lie down to rest and chew the cud (S7, June 2018: two adults lying in the yard while others feed): the front
// legs fold first so the chest drops, then the hind end settles, and it rests sternal, legs tucked under and neck held
// upright. Getting up is hind end first, then the front. Not at a feeder. Estimates: how often (about 1 stop in 8) and
// how long (1-2.5 minutes); real bouts can be much longer.
function giraffeLie(at,g){if(GIRAFFE_FEEDERS.some(f=>Math.hypot(f.x-g.position.x,f.z-g.position.z)<5))return 0
 if(Math.random()<.12){g.userData.lie=60+Math.random()*90;return g.userData.lie}return 0}
// Basu et al., J Exp Biol 2019, doi:10.1242/jeb.159277. Average stance
// fraction .70, same-side lag .14 stride. The phase follows distance travelled,
// so planted feet hold the same world position through changes in speed.
function giraffeStep(g,dt,walking){
 const u=g.userData,p=g.position,s=g.scale.x,yaw=g.rotation.y,sy=S(yaw),cy=C(yaw)
 let step=u.step
 if(!step||Math.hypot(p.x-step.x,p.z-step.z)>.6*s){
   step=u.step={phase:.16,weight:0,distance:0,x:p.x,z:p.z,yaw,feet:[],stop:1}
 }
 const dx=(p.x-step.x)/s,dz=(p.z-step.z)/s,turn=wrapA(yaw-step.yaw)
 // A pivot moves the legs even when the centre of the body stands still.
 // Use shorter steps for the first stride, and step more often in a tight turn.
 const travel=Math.hypot(dx,dz,2.1*turn),moving=walking&&travel>1e-7
 step.x=p.x;step.z=p.z;step.yaw=yaw
 if(moving){
   if(step.stop>0){
     // Start with a fresh phase on acceleration, including a quick
     // restart while the final pair of feet is still settling.
     step.distance=step.lead=step.curve=0
     step.phase=.16
   }
   step.distance+=travel
   const stride=2.08*Math.min(1,.32+.68*step.distance/1.05)
   step.phase=(step.phase+travel/stride)%1
   step.stop=0
   const change=Math.min(1,dt*14)
   step.lead+=(stride*(sy*dx+cy*dz)/travel-step.lead)*change
   step.curve+=(stride*turn/travel-step.curve)*change
 }else{
   if(step.stop===0){
     // At most two legs lift at once. Give feet already in flight
     // the first landing slot, otherwise settle diagonal pairs.
     let first=2
     for(const f of step.feet)if(f.air>0){f.delay=0;first--}
     for(const i of [0,3,1,2])if(!step.feet[i].air){
       step.feet[i].delay=first>0?0:.32
       first--
     }
   }
   step.stop+=dt
   if(step.stop>=.65)step.phase=.16
 }
 step.weight=Math.max(0,Math.min(1,step.weight+(moving?1:-1)*dt*3))
 const w=step.weight
 p.y=yardGround(p.x,p.z)-s*w*(.042+.025*C(2*tau*(step.phase-.10)))
 for(let i=0;i<4;i++){
   const l=u.legs[i],{shin,hoof}=l.userData,front=i<2
   const phase=(step.phase+1+(i%2)*.5-(front?.14:0))%1,duty=front?.72:.68
   const x=l.position.x,along=l.position.z+shin.position.z+hoof.position.z
   const restX=p.x+s*(cy*x+sy*along),restZ=p.z+s*(cy*along-sy*x)
   const f=step.feet[i]??={x:restX,z:restZ,yaw,air:0}
   // Hold each contact in world coordinates. On stopping, finish the
   // current swing and step back under the body in two pairs.
   const settling=!moving&&step.stop<.65
   const swing=moving?Math.max(0,(phase-duty)/(1-duty)):
     settling?Math.max(0,Math.min(1,(step.stop-f.delay)/.32)):0
   if(!moving&&!f.resting){
     f.resting=true;f.fromX=f.x;f.fromZ=f.z;f.fromYaw=f.yaw;f.startLift=f.air
     f.shift=Math.min(1,Math.hypot(restX-f.x,restZ-f.z)/(.25*s))
   }
   if(moving)f.resting=false
   if(moving&&swing>0&&!f.swinging){f.fromX=f.x;f.fromZ=f.z;f.fromYaw=f.yaw}
   // Project a half stance ahead along the current arc. The foot only
   // changes its heading while airborne, including turns through +/- pi.
   // When the preceding sample already reached the sole, keep that
   // exact landing rather than moving the target forward one more tick.
   if(moving&&(swing>0||(f.swinging&&f.air>.001))){
     const a=step.curve*duty*.5,forward=step.lead*duty*.5
     const landX=p.x+s*(C(yaw+a)*x+S(yaw+a)*along+S(yaw+a*.5)*forward)
     const landZ=p.z+s*(C(yaw+a)*along-S(yaw+a)*x+C(yaw+a*.5)*forward)
     const t=swing?swing*swing*(3-2*swing):1
     f.x=f.fromX+(landX-f.fromX)*t;f.z=f.fromZ+(landZ-f.fromZ)*t
     f.yaw=f.fromYaw+wrapA(yaw+a-f.fromYaw)*t
   }else if(!moving){
     const t=settling?swing*swing*(3-2*swing):1
     f.x=f.fromX+(restX-f.fromX)*t;f.z=f.fromZ+(restZ-f.fromZ)*t
     f.yaw=f.fromYaw+wrapA(yaw-f.fromYaw)*t
   }
   f.swinging=moving&&swing>0
   const lift=S(pi*swing)**2
   f.air=moving?Math.max(lift,f.air-10*dt):settling?Math.min(1,f.startLift*(1-swing)+.58*f.shift*lift):0
   const bend=(front?.55:-.4)*f.air
   // Solve fore/aft pitch first, then roll the leg laterally under the
   // shoulder. Counter-rotate the hoof in reverse order before applying yaw.
   const offX=(f.x-p.x)/s,offZ=(f.z-p.z)/s
   const z=sy*offX+cy*offZ-l.position.z,side=cy*offX-sy*offZ-x
   const y0=shin.position.y+hoof.position.y*C(bend)-hoof.position.z*S(bend)
   const z0=shin.position.z+hoof.position.y*S(bend)+hoof.position.z*C(bend)
   const upper=Math.atan2(z0,-y0)-Math.asin(Math.max(-1,Math.min(1,z/Math.hypot(y0,z0))))
   const dy=y0*C(upper)-z0*S(upper)
   const roll=Math.asin(Math.max(-1,Math.min(1,side/Math.max(.001,-dy))))
   l.rotation.set(upper,0,roll,'ZXY');shin.rotation.x=bend
   hoof.rotation.set(-upper-bend+.32*f.air,wrapA(f.yaw-yaw),-roll,'XZY')
   const sand=yardGround(f.x,f.z)
   l.position.y=.078+.16*f.air-dy*C(roll)+Math.max(-.19,Math.min(.19,(sand-p.y)/s))
 }
}
function giraffeResetFeet(u){
 for(const l of u.legs){
   l.position.y=2.2
   l.rotation.set(0,0,0,'XYZ');l.userData.shin.rotation.x=0
   l.userData.hoof.rotation.set(0,0,0,'XYZ')
 }
 u.step=null
}
function giraffeLife(g,t,dt,mode){const u=g.userData,legs=u.legs;u.idle(t);u.lk=u.lk||0
 if((u.lie>0||u.drink>0)&&u.step?.stop<.65){
   // Finish the last stride before asking the resting or drinking rig
   // to take over. The lie timer includes the settling interval.
   giraffeStep(g,dt,false)
   if(u.lie>0)u.lie=Math.max(0,u.lie-dt)
   return
 }
 if(!u.lk&&!u.lie){
   if(!u.drink&&!u.spread)giraffeStep(g,dt,mode==='walk')
   else if(u.step)giraffeResetFeet(u)
   return
 }
 if(u.step)giraffeResetFeet(u)
 if(mode==='walk')u.lie=0
 if(u.lie>0)u.lie-=dt;const want=u.lie>4?1:0
 u.lk+=Math.sign(want-u.lk)*Math.min(Math.abs(want-u.lk),dt/4);const k=u.lk,fr=Math.min(1,k*1.26),bk=Math.max(0,k*1.26-.26)
 legs.forEach((l,i)=>{
   const front=i<2,f=front?fr:bk
   // Fold the carpus back and hock forward. The hooves rest alongside the belly.
   l.rotation.x=(front?-.99:1.06)*f
   l.rotation.z=(i%2?1:-1)*.15*f
   l.userData.shin.rotation.x=(front?2.63:-2.36)*f
 })
 giraffeSupport(g,k)
 u.tuft.rotation.x=.84*bk
 if(u.lie<=0&&u.lk<=0)u.lie=0}
function giraffeSupport(g,k){
 const u=g.userData,legs=u.legs,p=g.position
 // Support the changing weight on a hoof or folded joint throughout the bend.
 // Work in metres in the body frame, independent of the animal's heading.
 const joint=u.joint||(u.joint=new V())
 const support=(leg,pitch)=>{
   const shin=leg.userData.shin
   joint.copy(shin.position).applyQuaternion(leg.quaternion).add(leg.position)
   const a=pitch+leg.rotation.x,b=shin.rotation.x,c=Math.cos(a)*Math.cos(leg.rotation.z),d=-Math.sin(a)
   const y=c*Math.cos(b)+d*Math.sin(b),z=d*Math.cos(b)-c*Math.sin(b)
   const hoof=-.992*y+leg.userData.toe*z-.0725*Math.abs(y)-.127*Math.abs(z)
   const ankle=-.843*y+(leg.userData.toe-.08)*z-.087
   return joint.y*Math.cos(pitch)-joint.z*Math.sin(pitch)+Math.min(hoof,ankle,-.105)
 }
 const low=(i,a)=>Math.min(support(legs[i],a),support(legs[i+1],a))
 g.rotation.x=k?Math.max(0,Math.min(.29,(low(0,0)-low(2,0))/2)):0
 const drop=Math.min(low(0,g.rotation.x),low(2,g.rotation.x))-.0055-k*.0025
 p.y=yardGround(p.x,p.z)-g.scale.x*drop
}
// Solve the neck hinge for a point on the muzzle at a specified height. The head
// pitch is absolute so the jaw stays level with its target as the torso tilts.
function giraffeReach(g,height,pitch,y,z,baseY=g.position.y){
 const {neck,head}=g.userData,s=g.scale.x,a=g.rotation.x
 const base=neck.position,d=head.position,scale=head.scale.y
 const rise=base.y*Math.cos(a)-base.z*Math.sin(a)
 const lip=scale*(y*Math.cos(pitch)-z*Math.sin(pitch))
 const h=((height-baseY)/s-rise-lip)/Math.hypot(d.y,d.z)
 const angle=Math.acos(Math.min(1,Math.max(-1,h)))-Math.atan2(d.z,d.y)
 const reach=base.y*Math.sin(a)+base.z*Math.cos(a)+d.y*Math.sin(angle)+d.z*Math.cos(angle)
 return {neck:angle-a,head:pitch-angle,z:s*(reach+scale*(y*Math.sin(pitch)+z*Math.cos(pitch)))}
}
// Giraffes drinking at the yard's water basin (giraffe-yard.js). The zoo's own giraffe fact sheet (SDZWA, Diet &
// Feeding, "Water", citing Dagg 2014): giraffes "must spread forelegs wide or kneel to reach water while drinking", and
// in the dry season drink up to 38 litres at a time. Now and then one walks to the
// basin, plants its forelegs wide apart, lowers the long neck down to the water and drinks for a few seconds, then
// swings its head back up to look around before dipping again, two or three times, and walks off. Estimates: how often
// (about 1 walk in 10 heads to the water), the stance width, the timings (lower ~1.5 s, drink ~4 s, up ~0.8 s).
const GIRAFFE_WATER=[]
function giraffeDrinkSpot(s){if(!GIRAFFE_WATER.length||Math.random()>.1)return null;const w=GIRAFFE_WATER[0]
 for(let k=0;k<8;k++){const a=Math.random()*6.283,r=w.r+2.49*s,q=[w.x+Math.sin(a)*r,w.z+Math.cos(a)*r]
   if(insideBy(q[0],q[1],GIRAFFE_RANGE,1.5)&&!YARD_SOLIDS.some(([x,z,R])=>R<w.r&&Math.hypot(x-q[0],z-q[1])<R+2.2)){q.drink=w;return q}}return null}
// Chewing the cud. The zoo's giraffe fact sheet (SDZWA, Diet & Feeding / Behavior, citing Dagg 2014): food is "quickly
// swallowed, partially digested, and later regurgitated" and chewed again "like other ruminants"; they "can chew cud at
// any time of the day" and spend the "hottest part of the day ... resting and ruminating". On a giraffe's long neck the
// returning cud can be seen: a lump that rides up the throat (Londolozi blog, 2024-02-07: you can "literally witness
// these contractions"). So a resting giraffe now and then sends a lump up the front of its neck, chews with the lower jaw
// grinding side to side, then swallows and the lump slides back down. Estimates: the lump's size and place (front of the
// throat), travel times (up ~1.6 s, down ~1.1 s), ~40-55 s of chewing a bolus at ~1.2 chews/s, and how many rest
// spells include it (about half).
let cudMat=null,jawMat=null
function giraffeCud(g,t,dt,mode){const u=g.userData
 if(!u.cud){cudMat=cudMat||new T.MeshLambertMaterial({color:'#b5874f'})
   const m=new T.Mesh(new T.SphereGeometry(1,8,6),cudMat);m.scale.set(.075,.12,.06);m.visible=false;u.neck.add(m)
   const j=new T.Mesh(new T.BoxGeometry(.12,.045,.2),jawMat=jawMat||new T.MeshLambertMaterial({color:'#8c7c70'}));j.position.set(0,-.235,.55);u.head.add(j)
   u.cud={m,j,k:0,ph:3,left:Math.random()*20,on:false,mode:null}}
 const c=u.cud;if(mode!==c.mode){c.mode=mode;if(mode!=='walk')c.on=Math.random()<.55}
 const busy=mode==='walk'||u.drink>0||u.dn>0||!c.on
 const at=s=>{const n=u.neck.position,y=n.y+Math.max(0,Math.min(1,s))*(u.head.position.y-.12)
   c.m.position.set(0,y-n.y,giraffeOutline(y,1)-n.z+.018)}
 if(c.ph===3){c.m.visible=false;if(!busy){c.left-=dt;if(c.left<=0){c.ph=0;c.k=0}}}
 else if(c.ph===0){c.k+=dt/1.6;c.m.visible=true;at(.05+.92*c.k);if(c.k>=1){c.ph=1;c.k=0;c.m.visible=false;c.left=40+Math.random()*15}}
 else if(c.ph===1){c.left-=dt;if(c.left<=0){c.ph=2;c.k=0}}
 else{c.k+=dt/1.1;c.m.visible=true;at(.97-.92*c.k);if(c.k>=1){c.ph=3;c.m.visible=false;c.left=3+Math.random()*4}}
 const chew=c.ph===1&&mode!=='walk'?1:0;c.jw=(c.jw||0)+(chew-(c.jw||0))*Math.min(1,dt*4);const w=t*7.5
 c.j.position.x=.016*Math.sin(w)*c.jw;c.j.position.y=-.235-.012*(1+Math.sin(w*2))*.5*c.jw}
function giraffeRoamSpot(){for(let i=0;i<40;i++){const x=-24+Math.random()*116,z=56+Math.random()*65;if(insideBy(x,z,GIRAFFE_RANGE,1))return [x,z]}return null}
function giraffeAtGoal(at,g){if(at&&at.drink){const u=g.userData;u.drink=10+Math.random()*10;u.water=at.drink;u.dc=0;return u.drink+1.6}return giraffeLie(at,g)}
function giraffeDrink(g,t,dt){const u=g.userData,legs=u.legs,N=u.neck,h=u.head,s=g.scale.x,p=g.position;u.dsp=u.dsp||0;u.dn=u.dn||0
 if(u.drink>0&&u.step)return
 if(u.drink>0){u.drink-=dt;u.dc+=dt;const w=u.water,off=wrapA(Math.atan2(w.x-p.x,w.z-p.z)-g.rotation.y);g.rotation.y+=Math.max(-.6*dt,Math.min(.6*dt,off))}
 const aim=u.drink>0&&Math.abs(wrapA(Math.atan2(u.water.x-p.x,u.water.z-p.z)-g.rotation.y))<.15
 const wantS=aim&&u.drink>1.2?1:0;u.dsp+=Math.sign(wantS-u.dsp)*Math.min(Math.abs(wantS-u.dsp),dt/1.1)
 const c=u.dc%8,wantN=u.dsp>.95&&u.drink>2.2&&c>1&&c<6.5?1:0
 u.dn+=Math.sign(wantN-u.dn)*Math.min(Math.abs(wantN-u.dn),dt/(wantN?1.6:.8))
 if(!u.dsp&&!u.dn&&!u.spread)return
 const sp=u.dsp,dn=u.dn,e=dn*dn*(3-2*dn)
 u.spread=sp>0
 // Pitch at the hind feet. Counter-rotate each hoof so the two toe
 // rims meet the ground together, even with the forelegs splayed.
 g.rotation.x=.093*sp*sp;p.y=yardGround(p.x,p.z)-.077*s*sp*sp
 for(const [i,l] of legs.entries()){
   const {hoof}=l.userData
   l.rotation.z=i<2?(i?1:-1)*.38*sp:0
   l.position.y=2.2
   hoof.rotation.set(-g.rotation.x,0,-l.rotation.z,'ZXY')
   if(sp){
     const ankle=hoof.getWorldPosition(new V())
     l.position.y+=(yardGround(ankle.x,ankle.z)+.078*s-ankle.y)/(s*C(g.rotation.x))
   }
 }
 const pose=giraffeReach(g,u.water.y,1.14+.024*Math.sin(t*7),-.20,.704)
 N.rotation.x+=(pose.neck-N.rotation.x)*e
 h.rotation.x+=(pose.head-h.rotation.x)*e;h.rotation.y*=1-e
 if(u.drink<=0)u.drink=0}
function giraffeActor(x,z,a,s){const g=group(scene,x,H(x,z),z,a);g.scale.setScalar(s);giraffeBody(g,x,true);g.userData.species='giraffe';return g}
// The herd: five giraffes, as on the yard's "Hello" ID panels in Dec 2024 (habitats/giraffe.md, S15): Nicky (born
// May 1997), Harriet, Chifu (Dec 2009), Saba (July 2017) and Mawe, the youngest (born about 2021; the year is hard to
// read). No young calf is listed. Estimates: sizes (adults 0.86-1.0, Mawe ~0.78 of a tall adult), who is which,
// starting spots. The adults take turns at the feeders.
AREA_HOOKS.push([46,82,()=>{const o={ground:yardGround,speed:1.1,leg:2.2,swing:.3,bob:0,space:4,pause:[4,12],turn:.8,atGoal:(at,g)=>giraffeAtGoal(at,g),spot:()=>giraffeDrinkSpot(.78)||giraffeRoamSpot(),extra:(g,t,dt,mode)=>{giraffeLife(g,lifeClock,dt,mode);giraffeDrink(g,lifeClock,dt);giraffeCud(g,lifeClock,dt,mode)}}
 const feed=browseFeeder()
 // The walkthrough at 42:19 shows an adult already feeding at the east pole.
 // The adult stands broadside to visitors, left of the pole in the pan.
 // Estimate the starting bearing only. The animal leaves after its first bout.
 const east=GiraffeView.eastPole
 for(const [x,z,a,s,feeding] of [[40,89.5,2.4,1],[51.5,88.5,1.5,.86],[58.5,76,-1,.94],
     [east.x+2.65,east.z-.48,-1.39,.87,true],[68,74,2,.78]]){
   if(!inside(x,z,GIRAFFE_RANGE))continue
   const build=()=>giraffeActor(x,z,a,s)
   if(feed&&s>.8)actor(build,g=>browser(g,o,feeding?giraffeFeeder(east.x,east.z,H(east.x,east.z)):feed,s,feeding))
   else roam(build,GIRAFFE_RANGE,o)
 }
}])
// Soemmerring's gazelles share the giraffe yard (San Diego Zoo Animals & Plants "Giraffe", page undated, read 2026-12-18:
// "Our giraffes share their space with much smaller Soemmerring's gazelles, graceful antelope native to Africa"). Three
// gazelles graze and wander the yard among the giraffes, standing well under a giraffe's belly (about 0.9 m at the
// shoulder): pale fawn with a white belly and white rump, no dark flank band, a dark stripe down each side of the face, and lyre-
// shaped horns that sweep back and then curve up and in. They graze head-down, walk on and swish their tails. Estimates:
// how many, their coat details (from general descriptions of the species, not zoo photos), speeds, where they go.
function gazelleGround(g){
 // Match the shoulder and hip line to the sand under the hooves. On
 // level legs a grazing muzzle otherwise cuts into the uphill face of
 // the mound. Keep the stride lift already applied by plantStockFeet.
 const p=g.position,s=S(g.rotation.y),c=C(g.rotation.y)
 const f=.48*g.scale.z,w=.137*g.scale.x
 const front=yardGround(p.x+s*f,p.z+c*f),rear=yardGround(p.x-s*f,p.z-c*f)
 const right=yardGround(p.x+c*w,p.z-s*w),left=yardGround(p.x-c*w,p.z+s*w)
 g.rotation.x=Math.atan((rear-front)/(2*f))
 g.rotation.z=Math.atan((right-left)*C(g.rotation.x)/(2*w))
 p.y+=(front+rear)*.5-yardGround(p.x,p.z)
}
AREA_HOOKS.push([46,82,()=>{for(const [x0,z0,a] of [[45,88,1],[60,79,-2],[52,84,2.6]]){const st=inside(x0,z0,GIRAFFE_RANGE)?[x0,z0]:giraffeRoamSpot();if(!st)continue
   roam(()=>{const g=hoofedActor(st[0],st[1],'soemmerring',a);g.position.y=yardGround(st[0],st[1]);return g},GIRAFFE_RANGE,{ground:yardGround,speed:.9,pause:[4,12],leg:1,swing:.32,bob:.03,graze:1.9,turn:1,space:2.2,spot:giraffeRoamSpot,
     extra:(g,t,dt)=>{gazelleGround(g);const u=g.userData;u.sw=(u.sw||0)-dt;if(u.sw<=0)u.sw=2+Math.random()*5;u.tail.rotation.z=u.sw<.8?.5*Math.sin(t*9):0}})}}])
// The yard's feeder, as photographed in Feb 2014 and Dec 2024 (wild-walk/habitats/giraffe.md, S1, S11, S12): a dark steel
// pole under a round thatched cap, with a conical wire hay basket at an adult's head height, and a grey hay trough
// raised on a post a few metres away (top ~1.45 m, estimated against the giraffes in S12). Now and then
// an adult walks over, raises its head to the basket and curls its long dark tongue around the hay, chewing between,
// then wanders off. One giraffe at a time. Estimates, not measurements: basket ~4.4 m, cap ~5.4-6.4 m and ~2.8 m wide
// (scaled from the giraffes in S1); where it stands; how often they come.
// One thatch-capped feeder pole with its wire hay basket (see browseFeeder). Used for each pole in the yard.
function feederPole(X,z,y){
 const steel='#3b3e3d'
 L(scene,steel,[X,y-.2,z],[X,y+5.5,z],.1)
 B(scene,'#d9cfb6',X,y+5.42,z,1.3,.05,1.3,new T.CylinderGeometry(1,1,1,14))
 B(scene,'#9b8560',X,y+5.95,z,1.42,1,1.42,new T.CylinderGeometry(.12,1,1,14))
 B(scene,'#8a7452',X,y+5.3,z,1.45,.42,1.45,new T.CylinderGeometry(1,1.04,1,14,1,true))
 for(let k=0;k<10;k++){const a=k*Math.PI/5;L(scene,steel,[X+Math.cos(a)*.22,y+4.05,z+Math.sin(a)*.22],[X+Math.cos(a)*.72,y+4.7,z+Math.sin(a)*.72],.012)}
 for(const [h,r] of [[4.05,.22],[4.38,.47],[4.7,.72]])B(scene,steel,X,y+h,z,r,r,r,new T.TorusGeometry(1,.022/r,4,18)).rotation.x=Math.PI/2
 B(scene,'#c4ad6c',X,y+4.5,z,.5,.2,.5,round)
 yardObstacle(X,z,.25)
}
function browseFeeder(){
 // The near pole stands on the ~2 m round cap in the sharp satellite view (habitats/giraffe.md S16; (44.3,88) in the OSM frame), with
 // the raised trough ~3 m in front of it on the visitor side (S11, S12, S18). Later entries are fallbacks for other yards.
 const at=[[42.8,88,-.3,-3.3],[44,92,2.6,1.4],[36,96,2.6,1.4],[60,80,2.6,1.4],[52,86,2.6,1.4]].find(([x,z])=>insideBy(x,z,GIRAFFE_YARD,6)&&insideBy(x+1.5,z,GIRAFFE_YARD,6))
 if(!at)return null
 const [x,z,ox,oz]=at,y=H(x,z)
 const X=x+1.5,steel='#3b3e3d'
 feederPole(X,z,y)
 { const tx=X+ox,tz=z+oz,ty=H(tx,tz)
   L(scene,steel,[tx,ty-.2,tz],[tx,ty+1.02,tz],.05)
   B(scene,'#9a9f9d',tx,ty+1.24,tz,1.25,.46,.6,new T.CylinderGeometry(.5,.36,1,4,1).rotateY(Math.PI/4).scale(1.41,1,1.41))
   B(scene,'#c4ad6c',tx,ty+1.43,tz,.5,.08,.22,round)
   yardObstacle(tx,tz,.75) }
 return giraffeFeeder(X,z,y)
}
// Every hay basket in the yard, including the east basket in giraffe-view.js. A giraffe wanting hay walks to
// one nobody is using. The poles carry wire hay baskets (S6, S11); whether both are stocked at once is a guess.
const GIRAFFE_FEEDERS=[]
function giraffeFeeder(x,z,base){
 let feed=GIRAFFE_FEEDERS.find(f=>f.x===x&&f.z===z)
 if(!feed){feed={x,z,y:base+4.6,busy:null};GIRAFFE_FEEDERS.push(feed)}
 return feed
}
function giraffeBrowsePose(g,feed){
 // Shorter adults tip the chin up. Taller animals reach forward below the thatch.
 // Plan for the final standing height, independent of the step's vertical motion.
 const floor=yardGround(g.position.x,g.position.z)
 const pitch=Math.max(-.7,Math.min(0,(floor+4.5*g.scale.x-feed.y)*1.36+.29))
 const pose=giraffeReach(g,feed.y-.19,pitch,-.205,.68,floor)
 // The east pole holds a narrower, lower bundle than the two conical baskets.
 const east=feed.x===GiraffeView.eastPole.x&&feed.z===GiraffeView.eastPole.z
 pose.stand=pose.z+(east?.65:.77)
 pose.lick=east?.14:-.2
 return pose
}
let tongueMat=null
function browser(g,o,feed,s,feeding=false){
 const head=g.userData.head
 tongueMat=tongueMat||new T.MeshLambertMaterial({color:'#3a2a3e'})
 // A dark prehensile tongue emerges between the lips and curls up at
 // the tip. Keep its centreline available for contact checks in both baskets.
 const curve=new T.CatmullRomCurve3([new V(),new V(0,-.018,.125),new V(.014,-.042,.325),
   new V(.019,-.026,.462),new V(0,0,.53)])
 const tongue=new T.Mesh(new T.TubeGeometry(curve,15,.031,8,false),tongueMat)
 tongue.position.set(0,-.205,.68);tongue.visible=false;head.add(tongue)
 let release=null
 let want=false,mode='roam',left=30+Math.random()*60,dir=Math.random()*6.3
 if(feeding&&!feed.busy){
   mode='browse';feed.busy=g;left=30
   const pose=giraffeBrowsePose(g,feed)
   g.rotation.y=Math.atan2(feed.x-g.position.x,feed.z-g.position.z)
   g.userData.neck.rotation.x=pose.neck;head.rotation.x=pose.head
 }
 let target=null
 const ground=roamer(g,GIRAFFE_RANGE,{...o,spot:()=>{
   if(want){
     const distance=giraffeBrowsePose(g,feed).stand
     for(let k=0;k<8;k++){
       const q=[feed.x-Math.sin(dir)*distance,feed.z-Math.cos(dir)*distance]
       if(insideBy(q[0],q[1],GIRAFFE_RANGE,1.5)&&trunkGap(...q)>.7*s)return target=q
       dir+=.8
     }
     want=false;feed.busy=null
   }
   return giraffeDrinkSpot(s)||giraffeRoamSpot()
 },atGoal:(at,g)=>at===target?1:o.atGoal(at,g)})
 return (a,t,dt)=>{
   left-=dt
   if(mode==='roam'){
     const posed=ground(a,t,dt)
     if(release){
       // Ease back from the feeder over one second, including the first
       // walking step. The normal idle controller supplies the moving target.
       // If the next step was blocked, avoid blending a second time into
       // the previous frame's already blended head and neck.
       if(!posed)g.userData.idle(lifeClock)
       release.t=Math.min(1,release.t+dt)
       const k=release.t*release.t*(3-2*release.t),neck=g.userData.neck
       neck.rotation.x=release.neck+(neck.rotation.x-release.neck)*k
       head.rotation.x=release.head+(head.rotation.x-release.head)*k
       head.rotation.y*=k
       if(k===1)release=null
     }
     if(!want&&left<=0){const free=GIRAFFE_FEEDERS.filter(f=>!f.busy);if(free.length){feed=free[Math.floor(Math.random()*free.length)];feed.busy=g;want=true;target=null;left=60}else left=20}
     if(want){
       if(target&&Math.hypot(target[0]-g.position.x,target[1]-g.position.z)<.4){mode='browse';left=20+Math.random()*25}
       else if(left<=0){want=false;feed.busy=null;left=40}
     }
     return}
   const p=g.position,neck=g.userData.neck,k=Math.min(1,dt*3)
   g.userData.swish(t)
   const off=wrapA(Math.atan2(feed.x-p.x,feed.z-p.z)-g.rotation.y);g.rotation.y+=Math.max(-.7*dt,Math.min(.7*dt,off))
   const pose=giraffeBrowsePose(g,feed)
   // Settle the last fraction of a step left by the walker's stopping radius.
   const gap=Math.hypot(feed.x-p.x,feed.z-p.z),step=Math.max(-dt*.32,Math.min(dt*.32,gap-pose.stand))
   p.x+=(feed.x-p.x)*step/gap;p.z+=(feed.z-p.z)*step/gap;p.y=yardGround(p.x,p.z)
   giraffeStep(g,dt,Math.abs(step)>.001||Math.abs(off)>.001)
   const ready=Math.abs(off)<.05&&Math.abs(pose.neck-neck.rotation.x)<.04&&Math.abs(step)<.001&&g.userData.step.weight===0
   const c=(t+a.seed)%3,lick=ready&&c<1.1?Math.sin(Math.PI*c/1.1):0
   neck.rotation.x+=(pose.neck-neck.rotation.x)*k
   head.rotation.x+=(pose.head+.04*Math.sin(t*5)*(c>1.1)-head.rotation.x)*k;head.rotation.y*=1-k
   tongue.visible=lick>.02;tongue.scale.set(1,.74+.26*lick,Math.max(.01,lick))
   tongue.rotation.x=pose.lick-neck.rotation.x-head.rotation.x
   if(left<=0)release={t:0,neck:neck.rotation.x,head:head.rotation.x}
   if(left<=0){mode='roam';want=false;feed.busy=null;tongue.visible=false;left=60+Math.random()*90}
 }
}

// Flamingos: Caribbean flamingos wading in Flamingo Lagoon by the entrance (OpenStreetMap water "Flamingo Lagoon") and
// in Urban Jungle's flamingo habitat (way 1481448818). They step slowly through the shallows, feed with the head down
// and the bill in the water, rest on one leg, and now and then the whole flock does the group display flamingos are
// known for: necks stretched straight up, heads flagging side to side. Guesses: flock sizes, depths, timing.
const FLAMINGO_LAGOON=[[117.7,265.8],[113.8,260.4],[104.6,261],[96.1,261.5],[89.7,266],[92,273.9],[104.7,276.2],[113.5,272.9],[117.7,265.8]]
const FLAMINGO_YARD=[[-19.9,106.6],[-24.1,116.4],[-26.3,115.4],[-36.5,111.7],[-41.4,106],[-38.4,98.1],[-36.2,93.4],[-35.2,92.3],[-30.7,96.2],[-26.1,102.5],[-21.2,106.4],[-19.9,106.6]]
function flamingoActor(x,y,z,a,pink=pick(['#f2876f','#ef7d6a','#f59a7e'])){
 const g=group(scene,x,y,z,a)
 B(g,pink,0,.74,0,.15,.14,.29,round);
 g.userData.tail=limb(g,0,.76,-.15,p=>B(p,'#e2675e',0,-.01,-.08,.099,.06,.12))
 g.userData.wings=[-1,1].map(s=>limb(g,s*.115,.78,.08,p=>{
   B(p,'#e2675e',s*.012,0,-.13,.04,.097,.235,round)
   B(p,'#1e1c1c',s*.002,-.028,-.315,.03,.046,.115)
   B(p,pink,s*.025,.02,-.11,.034,.08,.214,round)}))
 // Fixed-length leg segments. Solve the backward-projecting ankle for
 // each foot target instead of shrinking a rigid leg to simulate folding.
 const upper=.366,lower=.353
 const legs=g.userData.legs=[-1,1].map(s=>limb(g,s*.047,.705,0,p=>{
   L(p,'#ec8f86',[0,0,0],[0,-upper,0],.012);B(p,'#dc766d',0,-upper,0,.018)
   p.userData.shin=limb(p,0,-upper,0,q=>{
     L(q,'#ec8f86',[0,0,0],[0,-lower,0],.011)
     p.userData.foot=limb(q,0,-lower,0,f=>{
       B(f,'#e07a72',0,0,.039,.037,.01,.055)
       for(const toe of [-1,0,1])L(f,'#da746c',[0,0,0],[toe*.035,0,.105-.016*Math.abs(toe)],.007)
     })
   })
 }))
 let lastX=x,lastZ=z,lastYaw=g.rotation.y,phase=0,pace=0
 g.userData.step=(dt,walking,fold,stamp,ground)=>{
   const p=g.position,yaw=g.rotation.y,turn=Math.abs(yaw-lastYaw)
   const distance=Math.hypot(p.x-lastX,p.z-lastZ)
   lastX=p.x;lastZ=p.z;lastYaw=yaw
   // One stance covers 26 cm. The stance target travels backwards at
   // body speed, and the opposite foot clears the bed on its return.
   phase=(phase+(distance+.06*turn)/.52)%1
   pace+=((walking?Math.min(1,(distance+.1*turn)/Math.max(.001,.12*dt)):0)-pace)*Math.min(1,dt*10)
   for(let i=0;i<2;i++){
     const leg=legs[i],f=(phase+i*.5)%1,tuck=i?fold:0
     const move=fold||stamp?0:pace,z=(Math.abs(2*f-1)-.5)*.26*move-.025*tuck
     const raise=(f>.5?.085*Math.sin((f-.5)*2*Math.PI)*move:0)+.61*tuck+
       .065*Math.max(0,i?-stamp:stamp)
     let bed=0
     if(ground){
       const side=leg.position.x,s=Math.sin(yaw),c=Math.cos(yaw)
       bed=ground(p.x+side*c+z*s,p.z-side*s+z*c)-p.y
     }
     const down=.695-raise-bed,d=Math.max(.04,Math.min(upper+lower,Math.hypot(down,z)))
     const bend=Math.acos(Math.max(-1,Math.min(1,(d*d-upper*upper-lower*lower)/(2*upper*lower))))
     const angle=Math.atan2(lower*Math.sin(bend),upper+lower*Math.cos(bend))-Math.atan2(z,down)
     leg.rotation.x=angle
     leg.userData.shin.rotation.x=-bend
     leg.userData.foot.rotation.x=bend-angle-.42*tuck
   }
 }
 g.userData.step(0,false,0,0)
 // Bend one tapered tube. The tangent turns smoothly along a fixed-length spine.
 const neck=g.userData.head=group(g,0,.82,.22),steps=32,sides=10
 neck.rotation.order='YXZ'
 B(g,pink,0,.82,.22,.041)
 const tube=limb(neck,0,0,0,p=>add(p,new T.CylinderGeometry(1,1,1,sides,steps,true),pink,0,0,0,1,1,1))
 const geo=tube.children[0].geometry,{position,normal}=geo.attributes
 const skull=limb(neck,0,0,0,h=>{
   B(h,pink,0,0,.019,.044,.049,.063,round)
   for(const s of [-1,1]){B(h,'#ffe79f',s*.039,.01,.04,.009);B(h,'#222',s*.046,.01,.04,.004)}
   L(h,'#ffd5bc',[0,0,.06],[0,-.007,.125],.025)
   B(h,'#272323',0,-.012,.124,.025)
   L(h,'#1c1919',[0,-.013,.126],[0,-.075,.166],.024,cone)})
 let previous
 g.userData.curve=k=>{
   if(previous===k)return
   previous=k
   let y=0,z=0
   const angle=i=>(.12+1.095*Math.cos(2*Math.PI*i/steps))*(1-k)
   for(let i=0;i<=steps;i++){
     if(i){const a=angle(i-.5);y+=Math.cos(a)*.805/steps;z+=Math.sin(a)*.805/steps}
     const a=angle(i),sn=Math.sin(a),cs=Math.cos(a),r=.036-.012*i/steps
     for(let j=0;j<=sides;j++){
       const u=j*2*Math.PI/sides,x=Math.sin(u),q=Math.cos(u),index=(steps-i)*(sides+1)+j
       position.setXYZ(index,r*x,y-r*q*sn,z+r*q*cs)
       const n=normal.array,scale=normal.normalized?32767:1,at=3*index
       n[at]=scale*x;n[at+1]=-scale*q*sn;n[at+2]=scale*q*cs
     }
   }
   normal.needsUpdate=position.needsUpdate=true
   geo.boundingBox=geo.boundingSphere=null
   skull.position.set(0,y,z);skull.rotation.x=.08*k
 }
 g.userData.skull=skull
 g.userData.curve(0)
 g.userData.species='flamingo'
 return g
}
// At rest a flamingo stands on one leg, the other folded up into its belly feathers.
// Resting on one leg, a flamingo often sleeps: neck laid back along its body and head tucked into its back feathers.
// Guess: how often (about 2 rests in 5).
// Awake at rest, flamingos preen a lot: the neck curves back and round to one side and the bill combs quickly through
// the back and wing feathers, that wing eased up a little. Guesses: how often (every 20 s or so of rest), how long.
// Feeding (SDZWA American flamingo fact sheet, Diet & Feeding, citing Rooth 1965): the head is "held upside down in
// shallow water (beak parallel to waterline), sweeping side to side", and some birds feed by "stamping - 'marking
// time': standing in one place, lifting feet up and down; in muddy bottoms; flushes out prey". So while one feeds, the
// lowered head sweeps slowly side to side, and in about a third of feeding bouts the bird also marks time with its feet.
// To reach the water the neck straightens out of its S-curve and the bill dips in.
// Estimates: the sweep width and pace (~0.35 rad, ~0.5 s each way), the stamping rate (~1.5 steps/s) and how often.
function flamingoFeed(g,t,dt,a){
 const u=g.userData,neck=u.head
 a.fd=Math.min(1,(a.fd||0)+dt*1.5);const k=a.fd*a.fd*(3-2*a.fd)
 a.lg=0
 // Keep the head just under the surface, with an inverted bill. The
 // neck still has its full 80.5 cm arc length throughout the sweep.
 const pitch=Math.acos((Math.max(.06,Math.min(.29,(a.depth??.17)-.056))-.82)/.805)
 neck.rotation.y=.35*Math.sin(t*3.1+a.seed*5)*k
 neck.rotation.x+=(pitch-neck.rotation.x)*k
 u.curve(k);u.skull.rotation.x=(2.72-pitch)*k
}
function flamingoLife(g,t,dt,mode,a){
 const neck=g.userData.head,e=Math.min(1,dt*3)
 if(mode!==a.fm){a.fm=mode;a.slp=mode==='look'&&Math.random()<.4;a.stp=mode==='graze'&&Math.random()<.35}
 if(mode==='graze'&&!(Math.sin(t*.05)>.96)){flamingoFeed(g,t,dt,a);return}
 if(a.fd>0){a.fd=Math.max(0,a.fd-dt*2);g.userData.curve(a.fd*a.fd*(3-2*a.fd))}
 const flag=Math.sin(t*.05)>.96;a.nx=(a.nx||0)+((flag?-.35:mode==='look'?-.15:0)-(a.nx||0))*e
 a.lg=Math.max(0,Math.min(1,(a.lg||0)+(mode==='look'?dt*1.5:-dt*3)))
 a.sl=Math.max(0,Math.min(1,(a.sl||0)+(mode==='look'&&a.slp?dt/1.5:-dt/.8)));if(a.sl>0){const k=a.sl*a.sl*(3-2*a.sl);neck.rotation.x=-1.75*k;neck.rotation.y*=1-k*.1;if(mode==='look'){if(a.pk){a.pk=0;g.userData.wings.forEach(w=>w.rotation.z=0)}return}}
 if(mode==='look'||flag)neck.rotation.x=a.nx;else a.nx=neck.rotation.x
 if(flag)neck.rotation.y=.9*Math.sin(t*5+a.seed*.3)
 if(mode==='look'&&!a.slp&&!flag){if(!(a.pr>0)&&Math.random()<dt/20){a.pr=5+Math.random()*4;a.ps=Math.random()<.5?1:-1}}else a.pr=0
 if(a.pr>0)a.pr-=dt;a.pk=Math.max(0,Math.min(1,(a.pk||0)+(a.pr>0?dt*2:-dt*2)))
 if(a.pk>0){const k=a.pk*a.pk*(3-2*a.pk),j=.07*Math.sin(t*15);neck.rotation.x=neck.rotation.x*(1-k)+(-1.35+j)*k;neck.rotation.y=neck.rotation.y*(1-k)+(a.ps*.7+j)*k;g.userData.wings[a.ps>0?1:0].rotation.z=a.ps*.25*k}
}
// Flamingo group display: every few minutes the flock bunches up and "marches", the whole group walking together in a
// tight pack, necks stretched straight up, heads flicking side to side (head-flagging). In a wing salute the wings are
// "spread for a few seconds", neck stretched out and tail flipped up, "usually followed by head twist to the back".
// A salute spreads: "One does it, then another", faster and faster. Some birds stop to twist-preen, "rapidly alternating
// between stretching neck forward and twisting head around to the back, bill touching shoulders".
// Sources and guesses are in habitats/flamingo.md.
// Blend the display poses. sal and tw count down; te is time into the twist; one marks the single twist after a salute.
function flamingoDisplay(g,t,dt,a){
 const u=g.userData,neck=u.head,ease=k=>{k=Math.max(0,Math.min(1,k));return k*k*(3-2*k)}
 const sal=a.sal>0?ease(Math.min(3-a.sal,a.sal)*2.5):0
 let env=0,back=1
 if(a.tw>0){
   a.te+=dt;a.tw-=dt;env=ease(Math.min(a.te,Math.max(0,a.tw))*4)
   if(!a.one)back=ease(.5-.9*Math.cos(a.te*5.2))
 }
 // Reach forward at one end of the twist and lay the bill on the shoulder at the other.
 const mix=(rest,fore,aft)=>rest+((fore+(aft-fore)*back)-rest)*env
 const k=a.sk*mix(.08+.3*sal,.62,0)
 u.curve(k)
 neck.rotation.x=a.sk*mix(-.13+.2*sal,.62,-1.48)
 neck.rotation.y=a.sk*mix(.8*Math.sin(t*2.2+a.seed*.11)*(1-sal),0,(a.ts||0)*.3)
 u.skull.rotation.x=.08*k+1.6*env*back*a.sk
}
// Neighbours squabble: they face each other with necks stretched out, jab at each other's heads, and one gives way.
// Sources and guesses are in habitats/flamingo.md. q is shared by the pair: k time in the stage, stage, loser.
const SPAT_GAP=1.75
function flamingoSpat(g,t,dt,a,ground){
 const q=a.sq,me=q.birds[0]===a?0:1,o=q.birds[1-me].g.position,u=g.userData,p=g.position,neck=u.head,e=Math.min(1,dt*6)
 const dx=o.x-p.x,dz=o.z-p.z,d=Math.hypot(dx,dz),lost=q.stage==='part'&&q.loser===me
 let want=Math.atan2(dx,dz),go=0,curve=0,pitch=0,yaw=0,wing=0
 if(q.stage==='meet'){curve=.35;pitch=.2;if(d>SPAT_GAP)go=Math.min(.35,(d-SPAT_GAP)*2+.04)}
 else if(q.stage==='threat'){curve=.8;pitch=.58+.05*Math.sin(t*4+me*2);yaw=.07*Math.sin(t*3+me);wing=.12}
 else if(q.stage==='fight'){
   // They jab by turns; the one being jabbed at draws its head back and aside.
   const w=q.k*5.4+.9*Math.sin(q.k*1.7),jab=i=>Math.max(0,Math.sin(w+i*Math.PI))**1.5,mine=jab(me),his=jab(1-me)
   curve=.72+.28*mine-.2*his;pitch=.56+.4*mine-.24*his;yaw=.1+.08*Math.sin(t*2.3+me*2)-.2*his;wing=.16+.14*mine
 }else if(lost){want=q.away;curve=0;pitch=-.05;if(q.walk>0&&Math.abs(wrapA(want-g.rotation.y))<.7)go=.5}
 else if(q.k<2.2){curve=.75;pitch=.12;wing=.12}
 const off=wrapA(want-g.rotation.y);g.rotation.y+=Math.max(-1.7*dt,Math.min(1.7*dt,off))
 a.go=(a.go||0)+(go*Math.max(0,Math.cos(off))-(a.go||0))*Math.min(1,dt*5)
 if(a.go>.01){const v=a.go*dt;p.x+=Math.sin(g.rotation.y)*v;p.z+=Math.cos(g.rotation.y)*v;p.y=ground(p.x,p.z);if(lost)q.walk-=v}
 a.lg=Math.max(0,(a.lg||0)-dt*3);a.fd=a.sl=a.pk=a.pr=a.nx=0
 a.cv+=(curve-a.cv)*e;u.curve(a.cv)
 neck.rotation.x+=(pitch-neck.rotation.x)*e;neck.rotation.y+=(yaw-neck.rotation.y)*e
 // Keep the bill level while the neck leans out.
 u.skull.rotation.x+=(-.8*Math.max(0,neck.rotation.x)*Math.min(1,a.cv*2)-u.skull.rotation.x)*Math.min(1,dt*12)
 u.wings.forEach((w,i)=>{w.rotation.z+=((i?1:-1)*wing-w.rotation.z)*e;w.rotation.x*=1-e;w.rotation.y*=1-e})
 u.tail.rotation.x*=1-e
 u.step(dt,true,a.lg*a.lg*(3-2*a.lg),0,ground)
}
function flock(poly,n,ground,starts=[]){
 const xs=poly.map(q=>q[0]),zs=poly.map(q=>q[1]),rnd=()=>{for(let i=0;i<40;i++){const x=Math.min(...xs)+Math.random()*(Math.max(...xs)-Math.min(...xs)),z=Math.min(...zs)+Math.random()*(Math.max(...zs)-Math.min(...zs));if(insideBy(x,z,poly,1.2))return [x,z]}return null}
 // The Zoo describes the flock marching together and reversing direction.
 // https://ielc.libguides.com/sdzg/factsheets/americanflamingo/behavior
 const lagoon=poly===FLAMINGO_LAGOON
 const show={on:0,heat:0,next:60+Math.random()*90,boss:null,leg:0,version:0,dir:1}
 const reverse=()=>{
   show.dir*=-1;show.version++;show.leg=9
 }
 const march=(i)=>{
   const x=(lagoon?103:-31)+show.dir*1.5+(i%5-2)*.78
   const z=(lagoon?270.6:105)+(Math.floor(i/5)-2)*.78
   return insideBy(x,z,poly,.48)?[x,z]:rnd()
 }
 const extra=(g,t,dt,mode,a)=>{
   if(!show.boss)show.boss=a
   if(show.boss===a){
     if(show.on>0){show.on-=dt;show.leg-=dt;if(show.leg<=0)reverse()}
     show.heat*=Math.exp(-dt/5)
     if(show.on<=0&&(show.next-=dt)<=0){show.heat=0;show.on=36+Math.random()*6;show.next=150+Math.random()*150;reverse()}
   }
   const u=g.userData,[wl,wr]=u.wings,neck=u.head
   a.depth=lagoon?data.water[4][1]-g.position.y:0
   // A dry island or yard is a resting place, never a feeding pool.
   if(mode==='graze'){
     // Test the whole feeding sweep, not just the feet. A bird on the
     // edge can still be facing uphill into the sand island.
     if(a.depth<.11)mode='look'
     else{
       const {x,z}=g.position,s=Math.sin(g.rotation.y),c=Math.cos(g.rotation.y)
       for(const reach of [.4,.65,.78])for(const side of [-.17,0,.17]){
         const X=x+s*reach+c*side,Z=z+c*reach-s*side
         if(!inside(X,Z,poly)||ground(X,Z)>data.water[4][1]-.14)mode='look'
       }
     }
   }
   // Let a bird finish a salute or twist it has begun when the flock's display ends.
   const display=show.on>0||a.sk>0&&(a.tw>0||a.sal>0)
   a.sk=(a.sk||0)+((display?1:0)-(a.sk||0))*Math.min(1,dt*3)
   if(display){
     a.fd=a.lg=a.sl=a.pk=0
     if(show.on>0&&!a.sal&&!(a.tw>0)){
       if(u.twist){u.twist=false;a.tw=3+Math.random()*1.5;a.te=0;a.one=false;a.ts=Math.random()<.5?1:-1}
       // Each salute makes the next one likelier while the wave runs.
       else if(Math.random()<dt*(.012+.03*Math.min(4,show.heat))){a.sal=3;show.heat++}
     }
     flamingoDisplay(g,t,dt,a)
   }else{
     a.tw=0;u.twist=false
     if(a.sk>.001&&!a.fd)u.curve(.08*a.sk)
     flamingoLife(g,t,dt,mode,a)
   }
   const fold=a.lg||0,stamp=mode==='graze'&&a.stp?(a.fd||0)*Math.sin(t*4.7+a.seed):0
   u.step(dt,mode==='walk',fold*fold*(3-2*fold),stamp,ground)
   if(a.sal>0){
     a.sal=Math.max(0,a.sal-dt)
     const q=Math.min(1,Math.min(3-a.sal,a.sal)*2.5),k=q*q*(3-2*q)
     u.tail.rotation.x=.95*k
     if(!a.sal&&show.on>0&&Math.random()<.8){a.tw=1.6;a.te=0;a.one=true;a.ts=Math.random()<.5?1:-1}
     wl.rotation.y=1.25*k;wr.rotation.y=-1.25*k
     wl.rotation.z=-.53*k;wr.rotation.z=.53*k
     wl.rotation.x=wr.rotation.x=.27*k
   }else if(!(a.pk>0)){wl.rotation.z*=.8;wr.rotation.z*=.8}
 }
 // Every minute or so two neighbours that aren't asleep or walking fall out.
 const birds=[],spat={next:20+Math.random()*50,on:null}
 const roomy=(x,z,X,Z,skip)=>insideBy(X,Z,poly,.6)&&!birds.some(b=>{if(skip.includes(b))return false
   const p=b.g.position,l=(X-x)**2+(Z-z)**2||1,k=Math.max(0,Math.min(1,((p.x-x)*(X-x)+(p.z-z)*(Z-z))/l));return Math.hypot(x+(X-x)*k-p.x,z+(Z-z)*k-p.z)<.7})
 const quarrel=dt=>{
   const q=spat.on
   if(!q){spat.next-=dt;if(spat.next>0)return
     spat.next=4
     if(show.on>0||show.next<25)return
     const idle=birds.filter(a=>a.g.visible&&(a.fm==='look'||a.fm==='graze')&&!(a.sl>0)&&!(a.sk>.02)),pairs=[]
     for(const A of idle)for(const B of idle)if(A!==B){const p=A.g.position,o=B.g.position,d=Math.hypot(p.x-o.x,p.z-o.z);if(d>SPAT_GAP&&d<3&&roomy(p.x,p.z,o.x,o.z,[A,B]))pairs.push([A,B])}
     if(!pairs.length)return
     const pair=pairs[Math.floor(Math.random()*pairs.length)]
     spat.on={birds:pair,stage:'meet',k:0,loser:Math.random()<.5?0:1,threat:1.6+Math.random()*1.4,fight:3.5+Math.random()*4.5}
     for(const a of pair){const f=a.fd||0;a.cv=f*f*(3-2*f);a.go=0;a.sq=spat.on}
     return}
   q.k+=dt
   const [A,B]=q.birds,p=A.g.position,o=B.g.position,to=(s)=>{q.stage=s;q.k=0}
   if(q.stage==='meet'){const face=(a,m,n)=>Math.abs(wrapA(Math.atan2(n.x-m.x,n.z-m.z)-a.g.rotation.y))<.12
     if(p.distanceTo(o)<SPAT_GAP+.05&&face(A,p,o)&&face(B,o,p))to('threat');else if(q.k>8){q.walk=0;q.loser=-1;to('part')}}
   else if(q.stage==='threat'&&q.k>q.threat)to('fight')
   else if(q.stage==='fight'&&q.k>q.fight){to('part')
     const l=q.birds[q.loser],w=q.birds[1-q.loser].g.position,m=l.g.position,back=Math.atan2(m.x-w.x,m.z-w.z);q.away=back;q.walk=0
     for(const far of [2.4,1.6,1])for(const c of [0,.5,-.5,1,-1])if(!q.walk&&roomy(m.x,m.z,m.x+Math.sin(back+c)*far,m.z+Math.cos(back+c)*far,q.birds)){q.away=back+c;q.walk=far}}
   else if(q.stage==='part'&&q.k>3.4&&(!(q.walk>0)||q.k>9)){for(const a of q.birds)a.sq=null;spat.on=null;spat.next=45+Math.random()*60}
 }
 const positions=[]
 function spawn(x,z,yaw,pink){
   // Do not spend extra random numbers on separation. Keep the original
   // location whenever it is clear, otherwise fan out over nearby shallows.
   const clear=(px,pz)=>positions.every(([u,v])=>Math.hypot(u-px,v-pz)>=.62)
   if(!clear(x,z))for(let j=1;j<=80;j++){
     const r=.18*Math.sqrt(j),a=2.4*j,u=x+r*Math.sin(a),v=z+r*Math.cos(a)
     if(insideBy(u,v,poly,.38)&&clear(u,v)){x=u;z=v;break}}
   const slot=positions.length
   let version=show.version
   const spot=()=>{version=show.version;return show.on>0?march(slot):rnd()}
   positions.push([x,z])
   const bird=roam(()=>flamingoActor(x,ground(x,z),z,yaw,pink),poly,{speed:.4,leg:.705,swing:.3,bob:0,graze:2.5,space:.6,pause:[3,12],turn:1.2,ground,extra,spot,interrupt:()=>show.on>0&&version!==show.version,atGoal:(at,g)=>{
     if(show.on<=0)return 0
     // About one arrival in three, a bird stands to twist-preen.
     g.userData.twist=Math.random()<.35
     return g.userData.twist?-5:-(.3+Math.random()*1.2)
   }})
   birds.push(bird)
   const walk=bird.brain,first=birds.length===1
   bird.brain=(a,t,dt)=>{if(first)quarrel(dt);if(a.sq){flamingoSpat(a.g,t,dt,a,ground);return true}return walk(a,t,dt)}
 }
 for(let i=0,k=0;i<60&&k<n;i++){
   const x=Math.min(...xs)+R()*(Math.max(...xs)-Math.min(...xs)),z=Math.min(...zs)+R()*(Math.max(...zs)-Math.min(...zs))
   if(!insideBy(x,z,poly,1.2))continue
   spawn(x,z,R()*6.3);k++}
 for(const start of starts)spawn(...start)
}
function lagoonFooting(x,z){
 const water=data.water[4][1],b=lagoonIsland
 const floor=Math.max(H(x,z),water-.38)
 const d=1-((x-b.x)/b.rx)**2-((z-b.z)/b.rz)**2
 return d>0?Math.max(floor,water+b.offset+b.ry*Math.sqrt(d)):floor
}
AREA_HOOKS.push([104,268,()=>flock(FLAMINGO_LAGOON,10,lagoonFooting,lagoonStarts)])
AREA_HOOKS.push([-30,104,()=>flock(FLAMINGO_YARD,8,H)])

// Emerald starlings in Scripps Aviary: a small flock picks fallen figs beside the lower walk and flies up to a low limb
// together. Their colour shifts with the angle you see them from. Sources and guesses: habitats/emerald-starling.md.
function starlingGloss(g){
 // Thin layers in the feathers reflect: green face on, sliding to blue toward the edges, with a glint on the sunny side.
 let gloss=null
 g.traverse(m=>{if(!m.isMesh)return
   if(!gloss){const o=m.material;gloss=o.clone();gloss.customProgramCacheKey=()=>'emerald-starling-1'
     gloss.onBeforeCompile=s=>{o.onBeforeCompile(s)
       s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
 vec3 eyeV=normalize(vViewPosition);float facing=abs(dot(normal,eyeV));
 float greenF=step(vColor.r*2.,vColor.g)*step(vColor.b*1.3,vColor.g),purpleF=step(vColor.g*2.,vColor.b);
 // What the feather reflects: open sky above, dark ground below.
 float sky=smoothstep(-.25,.95,dot(reflect(-eyeV,normal),normalize((viewMatrix*vec4(0.,1.,0.,0.)).xyz)));
 vec3 greenC=mix(vec3(.004,.02,.075),mix(vec3(.002,.1,.085),vec3(.006,.12,.03),smoothstep(.45,.9,facing)),smoothstep(.1,.55,facing))*(.35+3.4*sky*sky);
 vec3 purpleC=mix(vec3(.012,.012,.07),vec3(.075,.012,.085),smoothstep(.2,.8,facing))*(.5+2.6*sky);
 diffuseColor.rgb=mix(mix(diffuseColor.rgb,greenC,greenF),purpleC,purpleF);`).replace('#include <opaque_fragment>',`
 #if NUM_DIR_LIGHTS > 0
 {vec3 halfV=normalize(directionalLights[0].direction+eyeV);float gl=max(0.,dot(normal,halfV)),lit=clamp(dot(reflectedLight.directDiffuse,vec3(3.)),0.,1.);
 outgoingLight+=lit*(greenF*(vec3(.12,.95,.42)*.42*pow(gl,18.)+vec3(1.,.95,.6)*.8*pow(gl,110.))+purpleF*vec3(.85,.3,.95)*.45*pow(gl,16.));}
 #endif
 #include <opaque_fragment>`)}}
   m.material=gloss})
}
function emeraldStarlingActor(x,y,z,a){
 // The origin is at the feet; the body tips at the hips to peck.
 const g=group(scene,x,y,z,a),u=g.userData,gr='#0f8a45',pu='#5a1f7a',bk='#141316'
 for(const s of [-1,1]){L(g,bk,[s*.012,.036,-.002],[s*.013,.004,.002],.0026);for(const k of [-1,0,1])L(g,bk,[s*.013,.003,.002],[s*.013+k*.006,.0015,.019],.0018);L(g,bk,[s*.013,.003,.002],[s*.013,.001,-.012],.0018)}
 u.body=limb(g,0,.036,0,p=>{B(p,gr,0,.026,0,.03,.029,.05,round).rotation.x=-.42;B(p,pu,0,.014,.008,.027,.025,.042,round).rotation.x=-.42;B(p,gr,0,.052,.034,.021,.023,.024,round)
   L(p,gr,[0,.008,-.038],[0,-.012,-.1],.0125);B(p,gr,0,-.014,-.103,.016,.004,.012,round)
   u.fold=limb(p,0,0,0,w=>{for(const s of [-1,1])B(w,gr,s*.026,.022,-.014,.008,.019,.047,round).rotation.x=-.42})})
 u.head=limb(u.body,0,.066,.042,h=>{B(h,gr,0,.006,0,.0185,.0175,.0205,round);for(const s of [-1,1]){B(h,pu,s*.0125,.003,.002,.008,.0085,.012,round);B(h,'#1a1512',s*.0172,.0085,.0095,.0032)}L(h,bk,[0,.004,.017],[0,.001,.04],.0048,cone)})
 u.wings=[-1,1].map(s=>limb(u.body,s*.022,.036,.004,p=>{B(p,gr,s*.045,0,-.008,.046,.005,.026,round);for(let i=0;i<5;i++)B(p,gr,s*(.078-.003*(i-1)**2),-.001,-.032+.01*i,.03,.0025,.0065,round).rotation.y=s*.3}))
 u.wings.forEach(w=>w.visible=false);u.species='Emerald starling';return g}
function starlingFlock(cx,cz,limbA,limbB){
 // limbA and limbB are the ends of a low limb behind the fig patch.
 const rnd=(a,b)=>a+Math.random()*(b-a),sm=q=>q*q*(3-2*q),wood='#6d5b45',ends=[limbA,limbB].map(([x,z,h])=>[x,H(x,z)+h,z]);L(scene,wood,[limbA[0]-.38,H(limbA[0]-.38,limbA[1])-.12,limbA[1]-.1],[limbA[0]+.02,ends[0][1]+.005,limbA[1]],.05);L(scene,wood,ends[0],ends[1],.017);L(scene,wood,ends[0],[limbA[0]+.16,ends[0][1]+.42,limbA[1]-.2],.016);L(scene,wood,ends[1],[limbB[0]+.42,ends[1][1]+.2,limbB[1]-.02],.011);L(scene,wood,ends[1],[limbB[0]+.3,ends[1][1]-.09,limbB[1]+.12],.008);for(let j=0;j<7;j++)B(scene,j%2?'#3f7f3a':'#5a9a45',limbB[0]+.2+.045*j,ends[1][1]+.12+.05*Math.sin(j*2.1),limbB[1]+.09*Math.cos(j*2.4),.022,.004,.05,round).rotation.set(.3*Math.sin(j),j*1.3,.3)
 const figs=[];for(let i=0;i<16;i++){const q=i*2.4,r=1.05*Math.sqrt((i+.5)/16),x=cx+r*Math.cos(q),z=cz+.8*r*Math.sin(q);figs.push([x,z]);B(scene,['#6b2f4a','#8a4a3a','#7d8a3a'][i%3],x,H(x,z)+.009,z,.013,.012,.013,round)}
 const st={up:false,left:rnd(14,26)},all=[]
 for(let i=0;i<5;i++){const q=i*1.26,x0=cx+.55*Math.cos(q),z0=cz+.5*Math.sin(q),f=(i+.8)/5.6,seat=[0,1,2].map(j=>ends[0][j]+(ends[1][j]-ends[0][j])*f);seat[1]+=.016
   all.push(actor(()=>emeraldStarlingActor(x0,H(x0,z0),z0,q*2),g=>{const u=g.userData,me={x:x0,z:z0,tx:x0,tz:z0,nx:x0,nz:z0};u.me=me;let mode='peck',k=0,left=rnd(.3,1.5),pecks=2,ry=q*2,hop=1,hx0=0,hz0=0,hx1=0,hz1=0,lag=0,tip=0,hd=0,hy=0,ph=Math.random()*6,A=null,Bp=null,T0=1
     const spot=()=>{for(let n=0;n<12;n++){const s=figs[Math.floor(Math.random()*figs.length)],b=Math.random()*6.283,x=s[0]+.05*Math.cos(b),z=s[1]+.05*Math.sin(b);if(all.every(o=>o.g===g||Math.hypot(o.g.userData.me.tx-x,o.g.userData.me.tz-z)>.24&&Math.hypot(o.g.userData.me.nx-x,o.g.userData.me.nz-z)>.2)){me.tx=x;me.tz=z;return}}}
     const fly=(to,m)=>{A=g.position.clone();Bp=new V(...to);T0=.35+A.distanceTo(Bp)/2.6;mode=m;if(m==='drop'){me.nx=me.tx;me.nz=me.tz}else me.nx=me.nz=1e6;k=0;u.wings.forEach(w=>w.visible=true);u.fold.visible=false}
     return (a,t,dt)=>{k+=dt
       if(i===0){st.left-=dt;const h=habitatClock().hour,day=h>6.5&&h<18;if(st.left<=0||(!day&&!st.up)){st.up=!st.up||!day;st.left=st.up?rnd(7,14):rnd(24,45)}}
       let T1=0,H1=0,Y1=0
       if(mode==='rise'||mode==='drop'){const q=Math.min(1,k/T0),e=sm(q);g.position.lerpVectors(A,Bp,e);g.position.y+=.22*Math.sin(Math.PI*q);const w=Math.atan2(Bp.x-A.x,Bp.z-A.z),aim=mode==='rise'&&q>.65?u.seatY:w,o=wrapA(aim-ry)*Math.min(1,dt*9);ry+=Math.max(-8*dt,Math.min(8*dt,o));T1=-.25*Math.sin(Math.PI*q);const fl=Math.sin(t*68+ph);u.wings.forEach((l,j)=>l.rotation.z=(j?1:-1)*(.12+.85*fl))
         if(q>=1){u.wings.forEach(l=>l.visible=false);u.fold.visible=true;me.x=me.tx;me.z=me.tz;const was=mode;mode=was==='rise'?'sit':'peck';k=0;left=rnd(.4,1.2);pecks=1;lag=rnd(.05,.9)}}
       else if(mode==='sit'){const w=t*1.1+ph,q=Math.tanh(5*Math.sin(w));Y1=.75*q*Math.max(0,Math.sin(w*.41));H1=.1;const o=wrapA(u.seatY-ry)*Math.min(1,dt*4);ry+=o;if(!st.up&&(lag-=dt)<=0){spot();fly([me.tx,H(me.tx,me.tz),me.tz],'drop')}}
       else{
         if(st.up&&hop>=1&&(lag-=dt)<=0){u.seatY=(i%2?1:-1)*.35+Math.atan2(ends[1][2]-ends[0][2],-(ends[1][0]-ends[0][0]));fly(seat,'rise')}
         else if(hop<1){hop=Math.min(1,hop+dt/.17);const e=sm(hop);me.x=hx0+(hx1-hx0)*e;me.z=hz0+(hz1-hz0)*e}
         else if(mode==='go'){const dx=me.tx-me.x,dz=me.tz-me.z,d=Math.hypot(dx,dz);if(d<.012){mode='peck';k=0;pecks=1+Math.floor(Math.random()*4);left=rnd(.35,.6)}
           else{const o=wrapA(Math.atan2(dx,dz)-ry);ry+=Math.max(-8*dt,Math.min(8*dt,o*Math.min(1,dt*12)));if(Math.abs(o)<.3&&(left-=dt)<=0){const s=Math.min(1,.105/d),X=me.x+dx*s,Z=me.z+dz*s;if(all.some(o=>{const w=o.g.userData.me,n=Math.hypot(w.nx-X,w.nz-Z);return o.g!==g&&n<.15&&n<Math.hypot(w.nx-me.x,w.nz-me.z)})){spot();left=rnd(.15,.4)}else{hx0=me.x;hz0=me.z;me.nx=hx1=X;me.nz=hz1=Z;hop=0;left=rnd(.03,.12)}}}}
         else if(mode==='peck'){const q=k/.42;T1=q<1?.85*Math.sin(Math.PI*q):0;H1=q<1?.35*Math.sin(Math.PI*q):0;if(k>.42+(pecks?.12:0)){k=0;if(--pecks<=0){mode='look';left=rnd(.5,2.2)}}}
         else{Y1=.7*Math.tanh(5*Math.sin(t*1.7+ph));if((left-=dt)<=0){spot();mode='go';left=.05}}
         if(mode!=='rise')g.position.set(me.x,H(me.x,me.z)+(hop<1?.028*Math.sin(Math.PI*hop):0),me.z)}
       const e=Math.min(1,dt*15);tip+=(T1-tip)*e;hd+=(H1-hd)*e;hy+=(Y1-hy)*Math.min(1,dt*9);u.body.rotation.x=tip;u.head.rotation.set(hd,hy,0,'YXZ');g.rotation.set(0,ry,0);u.mode=mode;u.hop=hop<1}}))}
 if(!cpu)for(const a of all)starlingGloss(a.g)
 return all
}
// Andean cocks-of-the-rock in Parker Aviary: two males face off on a limb in bursts of bowing, bouncing and flapping while
// a brown female looks on. Sources and guesses: habitats/cock-of-the-rock.md.
function rockCockActor(x,y,z,a,hen){
 // The origin is at the feet. The male's round crest hides most of his bill.
 const g=group(scene,x,y,z,a),u=g.userData,co=hen?'#7d4527':'#f0561a',lt=hen?'#8c5230':'#fb6d26',bk=hen?'#5d3320':'#1b1a1d',gy=hen?'#6d412a':'#aeb1b3',lg=hen?'#5a4a2a':'#e8a33a'
 for(const s of [-1,1]){L(g,lg,[s*.016,.045,0],[s*.017,.006,.003],.0042);for(const k of [-1,0,1])L(g,lg,[s*.017,.005,.003],[s*.017+k*.007,.002,.024],.003);L(g,lg,[s*.017,.005,.003],[s*.017,.001,-.014],.003)}
 u.body=limb(g,0,.042,0,p=>{B(p,co,0,.045,.004,.047,.048,.074,round).rotation.x=-.55;B(p,lt,0,.06,.034,.038,.042,.04,round);B(p,co,0,.092,.044,.03,.036,.032,round)
   L(p,bk,[0,.018,-.055],[0,-.025,-.135],.018);B(p,bk,0,-.028,-.14,.023,.006,.02,round).rotation.x=-.5
   u.fold=[-1,1].map(s=>limb(p,0,0,0,w=>{B(w,bk,s*.043,.036,-.022,.012,.026,.064,round).rotation.x=-.6;B(w,gy,s*.034,.06,-.036,.017,.01,.032,round).rotation.x=-.6}))})
 u.head=limb(u.body,0,.118,.052,h=>{B(h,co,0,.008,0,.026,.025,.029,round)
   if(hen){B(h,co,0,.03,.02,.007,.016,.02,round);L(h,'#4a3a22',[0,.004,.024],[0,-.002,.05],.006,cone)}
   else{L(h,'#e8a33a',[0,.0,.024],[0,-.006,.05],.0062,cone);B(h,lt,0,.031,.022,.0095,.034,.041,round);B(h,'#c23f12',0,.034,.023,.0102,.0265,.0325,round);B(h,lt,0,.033,.0225,.0108,.024,.03,round)}
   for(const s of [-1,1]){B(h,hen?'#c9c2b0':'#f4e7b4',s*.0232,.01,.012,.0042,.0066,.0066,round);B(h,'#121011',s*.0262,.01,.0127,.0032)}})
 u.jaw=limb(u.head,0,-.004,.022,j=>L(j,hen?'#4a3a22':'#d88f2c',[0,-.002,0],[0,-.004,.022],.0045,cone))
 u.wings=[-1,1].map(s=>limb(u.body,s*.036,.066,-.004,p=>{B(p,bk,s*.07,0,-.014,.07,.008,.042,round);B(p,gy,s*.045,.006,-.03,.034,.006,.024,round);B(p,co,s*.03,.004,.012,.034,.008,.02,round);for(let i=0;i<5;i++)B(p,bk,s*(.115-.004*(i-1)**2),-.001,-.052+.015*i,.042,.004,.0095,round).rotation.y=s*.3}))
 u.wings.forEach(w=>w.visible=false);u.species=hen?'Andean cock-of-the-rock female':'Andean cock-of-the-rock male';return g}
function rockLek(x,y,z){
 // A limb along x for the two males, and a second one above and behind for the female. y is the top of the males' limb.
 const wood='#6a5a45',G=H(x-1.15,z-.15);L(scene,wood,[x-1.15,G-.15,z-.15],[x-1.08,y+1.05,z-.1],.05);L(scene,wood,[x-1.1,y-.03,z-.1],[x+1.05,y-.019,z],.019);L(scene,wood,[x+1.05,y-.019,z],[x+1.4,y+.12,z-.1],.011)
 L(scene,wood,[x-1.09,y+.5,z-.11],[x+.55,y+.585,z-.42],.015);L(scene,wood,[x+.55,y+.585,z-.42],[x+.85,y+.78,z-.5],.009)
 const rnd=(a,b)=>a+Math.random()*(b-a),st={mode:'glare',k:0,left:rnd(4,8),lead:0,near:false},HOME=[-.5,.5],YAW=[1.25,-1.25],sm=q=>q*q*(3-2*q)
 const male=i=>g=>{const u=g.userData,s=i?-1:1;let off=0,o0=0,o1=0,hop=9,wait=0,bow=.3,hx=.1,hy=0,up=0,jaw=0,flap=0,ph=Math.random()*6,yaw=YAW[i]
   return (a,t,dt)=>{
     if(i===0){st.k+=dt;const h=habitatClock().hour,go=(m,l)=>{st.mode=m;st.k=0;st.left=l};if(st.k>st.left){
       if(st.mode==='glare'){if(h>6.5&&h<18){st.lead=Math.random()<.5?0:1;go('call',2.2)}else go('glare',5)}
       else if(st.mode==='call')go('frenzy',st.near?rnd(8,12):rnd(4,7));else go('glare',rnd(4,st.near?7:11))}}
     // The one who calls first starts a beat before the other joins in.
     const m=st.mode,k=st.k-(st.lead===i?0:m==='call'?.8:.15);let B0=.42,X=-.12,Y=0,U=0,J=0,F=0,f=6
     if(m==='glare'){B0=.62;X=-.38;Y=.12*Math.tanh(4*Math.sin(t*.7+ph));U=-.012}
     else if(m==='call'&&k>0){const q=(k%.75)/.75;f=11;B0=q<.45?.15:.7;X=q<.45?-.35:.1;J=q<.45?.5:0;U=q<.45?.008:-.01}
     else if(m==='frenzy'&&k>0){f=12;const w=k*(6.4+.5*i)+ph,c=Math.sin(k*1.15+ph*.5);B0=c>.1?.75+.22*Math.sin(w):.28+.12*Math.sin(w);X=.42*Math.sin(w*1.5);Y=.3*Math.sin(w*.5);U=.013*Math.sin(w*2);J=Math.sin(w*.5)>.3?.4:0;F=c>-.35?1:0
       if((wait-=dt)<=0&&hop>=1){wait=rnd(.55,1.3);o0=off;o1=Math.max(-.13,Math.min(.13,off+(Math.random()<.5?-1:1)*rnd(.07,.14)));hop=0}}
     if(hop<1){hop=Math.min(1,hop+dt/.26);off=o0+(o1-o0)*sm(hop);F=1}
     const e=Math.min(1,dt*f);bow+=(B0-bow)*e;hx+=(X-hx)*e;hy+=(Y-hy)*e;up+=(U-up)*e;jaw+=(J-jaw)*Math.min(1,dt*15);flap+=(F-flap)*Math.min(1,dt*9);const tw=m==='frenzy'?.22*Math.sin(t*2.3+ph):0;yaw+=(YAW[i]+tw-yaw)*Math.min(1,dt*5)
     g.position.set(x+HOME[i]+off,y+(hop<1?.055*Math.sin(Math.PI*hop):0),z);g.rotation.set(0,yaw,0);u.body.rotation.x=bow;u.body.position.y=.042+up;u.head.rotation.set(hx-bow*.55,hy,0,'YXZ');u.jaw.rotation.x=jaw
     const open=flap>.12;u.wings.forEach((w,j)=>{const q=j?1:-1;w.visible=open;w.scale.setScalar(.35+.65*flap);w.rotation.set(0,-q*.35*(1-flap),q*(.35+.6*Math.sin(t*44+ph))*flap)});u.fold.forEach(w=>w.visible=!open)
     u.mode=m;u.off=off;u.hop=hop<1;u.flap=flap}}
 // The female works her way along the upper limb in hops, closer when she is curious, then away again.
 const at=q=>[x-.75+1.2*q,y+.518+.0622*q+.016,z-.174-.227*q],hen=g=>{const u=g.userData;let p=.15,p0=.15,p1=.15,hop=1,wait=2,aim=.15,rest=rnd(6,14),hx=0,hy=0,ph=Math.random()*6
   return (a,t,dt)=>{if((rest-=dt)<=0){st.near=!st.near;aim=st.near?.62:.12;rest=st.near?rnd(18,32):rnd(16,30)}
     if(hop>=1&&(wait-=dt)<=0&&Math.abs(aim-p)>.02){p0=p;p1=p+Math.max(-.12,Math.min(.12,aim-p));hop=0;wait=rnd(.5,1.4)}
     if(hop<1){hop=Math.min(1,hop+dt/.28);p=p0+(p1-p0)*sm(hop)}
     const v=at(p);g.position.set(v[0],v[1]+(hop<1?.05*Math.sin(Math.PI*hop):0),v[2])
     const w=t*.75+ph,q=Math.tanh(5*Math.sin(w)),busy=st.mode==='frenzy';hx+=((busy?.5:.15)-hx)*Math.min(1,dt*5);hy+=(.55*q-hy)*Math.min(1,dt*7);u.head.rotation.set(hx-.05,hy,.12*q,'YXZ');u.body.rotation.x=.1+(busy?.2:0)*Math.min(1,hx*2);u.jaw.rotation.x=0;u.near=st.near;u.p=p}}
 const birds=[0,1].map(i=>actor(()=>rockCockActor(x+HOME[i],y,z,YAW[i],false),male(i)));birds.push(actor(()=>rockCockActor(...at(.15),.35,true),hen));return birds
}
// Crested oropendolas in Parker Aviary weave long hanging nests. One female strips bark from the trunk and works it into an
// unfinished bag; another drops into a finished one, which swings while she is inside. Sources and guesses: habitats/oropendola.md.
function oropendolaActor(x,y,z,a){
 // The origin is at the feet. The body leans from the hips.
 const g=group(scene,x,y,z,a),u=g.userData,bk='#1d1917',br='#2b221d',ch='#6a2a17',ye='#e6c52c',iv='#efe3ba',lg='#23262b'
 u.legs=limb(g,0,0,0,p=>{for(const s of [-1,1]){L(p,bk,[s*.02,.08,-.002],[s*.021,.045,.002],.012);L(p,lg,[s*.021,.05,.002],[s*.022,.008,.004],.005);for(const k of [-1,0,1])L(p,lg,[s*.022,.007,.004],[s*.022+k*.01,.003,.032],.0038);L(p,lg,[s*.022,.007,.004],[s*.022,.001,-.018],.004)}})
 u.body=limb(g,0,.07,0,p=>{B(p,bk,0,.036,0,.043,.045,.082,round).rotation.x=-.5;B(p,bk,0,.075,.05,.033,.04,.036,round);B(p,ch,0,.006,-.066,.03,.026,.045,round).rotation.x=-.45
   B(p,bk,0,-.016,-.135,.013,.006,.075,round).rotation.x=-.32;for(const s of [-1,1]){B(p,ye,s*.014,-.021,-.133,.013,.005,.08,round).rotation.set(-.32,s*.05,0)}})
 u.fold=limb(u.body,0,0,0,p=>{for(const s of [-1,1]){B(p,br,s*.039,.034,-.034,.011,.03,.078,round).rotation.x=-.42;for(let i=0;i<3;i++)L(p,'#3b302a',[s*.049,.034-.011*i,-.02],[s*.034,-.006-.006*i,-.108],.003)}})
 u.head=limb(u.body,0,.112,.066,h=>{B(h,bk,0,.004,.004,.022,.0225,.028,round);L(h,iv,[0,.004,.018],[0,-.005,.078],.0135,cone);B(h,iv,0,.013,.022,.009,.009,.013,round);for(const k of [0,1])L(h,bk,[0,.02,-.012],[.004-.008*k,.031,-.042-.008*k],.0022,cone)
   for(const s of [-1,1]){B(h,'#5f9fe6',s*.0203,.008,.012,.0036,.0056,.0056,round);B(h,'#0b0a0a',s*.0226,.008,.0125,.0026)}})
 u.strip=limb(u.head,0,-.004,.07,h=>{L(h,'#a88a55',[-.004,0,0],[-.05,-.06,.006],.0026);L(h,'#a88a55',[-.05,-.06,.006],[-.035,-.17,0],.0026);L(h,'#a88a55',[.004,0,0],[.045,-.045,-.006],.0026);L(h,'#a88a55',[.045,-.045,-.006],[.06,-.14,0],.0022)});u.strip.visible=false
 u.wings=[-1,1].map(s=>limb(u.body,s*.03,.06,0,p=>{B(p,br,s*.07,0,-.012,.07,.006,.04,round);for(let i=0;i<6;i++)B(p,i%2?bk:br,s*(.13-.005*(i-1)**2),-.001,-.056+.015*i,.052,.004,.01,round).rotation.y=s*.3}))
 u.open=on=>{u.fold.visible=!on;u.wings.forEach(w=>w.visible=on)};u.open(false);u.species='Crested oropendola';return g}
// A nest hangs from the origin by a strap on its back rim; the mouth is at the top. An unfinished one stops short, open below.
const ORO_BAG=[[-.17,.08,.078],[-.3,.076,.07],[-.48,.066,.078],[-.66,.056,.108],[-.82,.05,.136],[-.95,.048,.134],[-1.05,.046,.094],[-1.1,.045,.03]]
function oropendolaNest(p,done,tone=0){
 const c=[['#86703f','#6b5630','#a48c55'],['#75603a','#594828','#94804f']][tone],rows=done?ORO_BAG:ORO_BAG.slice(0,3),low=rows[rows.length-1][0]
 const at=(q,y,k=1.03)=>{let i=0;while(i<rows.length-2&&y<rows[i+1][0])i++;const a=rows[i],b=rows[i+1],f=Math.max(0,Math.min(1,(y-a[0])/(b[0]-a[0]))),m=j=>a[j]+(b[j]-a[j])*f;return [m(2)*k*Math.sin(q),y,m(1)+m(2)*k*Math.cos(q)]}
 hoofHide(p,[[-.169,.08,.0,.0,'#17120b'],[-.17,.08,.07,.07,'#17120b'],...rows.map(r=>[r[0],r[1],r[2],r[2],c[1]]),[low-.004,rows[rows.length-1][1],0,0,done?c[1]:'#17120b']])
 add(p,new T.TorusGeometry(1,.13,6,18).rotateX(Math.PI/2),c[2],0,-.168,.08,.078,.078,.078)
 for(let i=0;i<9;i++){const q=Math.PI+(i-4)*.22;L(p,c[i%3],[.008*(i%3-1),.012,0],at(q,-.18),.0055)}
 B(p,c[0],0,.012,0,.03,.022,.03,round)
 // Two sets of strands spiral opposite ways down the bag; short ends work loose here and there.
 const top=-.172,end=low+.006,N=done?13:6;for(let i=0;i<26;i++){const w=i%2?1:-1,q0=i*.4833+.09*Math.sin(i*5),turn=(done?2.6:1.3)+.3*Math.sin(i*3);let A=at(q0,top,1.05);for(let j=1;j<=N;j++){const f=j/N,E=at(q0+w*turn*f+.05*Math.sin(i+j*2.3),top+(end-top)*f,1.05);L(p,c[(i+(j>>2))%3],A,E,.0042);A=E}}
 for(let i=0;i<(done?16:8);i++){const q=i*2.4,y=-.22+(low+.3)*((i*7%16)/16),s0=at(q,y,1.04),e0=at(q+.25,y-.05,1.18);L(p,c[2],s0,e0,.0026)}
 for(let i=0;i<(done?16:26);i++){const q=i*2.4,y=done?-.75-.02*i:low+.01,s=at(q,Math.max(low+.02,y)),l=done?.05:.07+.035*(i%4);L(p,c[i%3],s,[s[0]*1.12+.014*Math.cos(i),s[1]-l,s[2]+.012*Math.sin(i*1.7)],.0024)}}
function oropendolaColony(x,z){
 const y=H(x,z),bark='#75644e',up=(a,b,c)=>[x+a,y+b,z+c],rnd=(a,b)=>a+Math.random()*(b-a),sm=q=>{q=Math.max(0,Math.min(1,q));return q*q*(3-2*q)}
 L(scene,bark,up(0,-.2,0),up(.04,3.1,0),.092);L(scene,bark,up(.04,3.05,0),up(.1,5.1,.04),.084);L(scene,bark,up(.1,5.05,.04),up(.05,6.7,-.1),.05)
 // Each limb: start on the trunk, its high point, and the tip a nest hangs from.
 const ARMS=[[[.09,4.75,.03],[.42,5.2,.8],[.75,4.75,1.5]],[[.08,4.6,.03],[-.15,5.1,.9],[-.38,4.7,1.65]],[[.1,4.95,.04],[.85,5.45,.35],[1.5,4.95,.65]],[[.09,4.9,.02],[-.55,5.45,.4],[-1.05,5,.85]],[[.08,5.2,0],[.45,5.75,-.35],[.8,5.4,-.75]]]
 ARMS.forEach(([a,b,c],k)=>{L(scene,bark,up(...a),up(...b),.034);L(scene,bark,up(...b),up(...c),.021)
   for(let i=0;i<7;i++){const q=.12+.13*i,P=b.map((v,j)=>v+(c[j]-v)*q),w=i*2.4+k,E=[P[0]+.3*Math.cos(w),P[1]+.16+.05*(i%2),P[2]+.3*Math.sin(w)];L(scene,bark,up(...P),up(...E),.006)
     for(let m=0;m<4;m++){const r=w+(m-1.5)*.8;B(scene,['#4f8a3c','#5f9b46','#3f7534'][(i+m+k)%3],...up(E[0]+.09*Math.cos(r),E[1]-.03+.02*(m%2),E[2]+.09*Math.sin(r)),.085,.004,.024,round).rotation.set(0,-r,-.35)}}})
 for(let i=0;i<34;i++){const q=i*2.4,r=.9*Math.sqrt((i+.5)/34),P=[.05+r*Math.cos(q),6.5+.35*Math.sin(i*1.7)-.3*r,-.1+r*Math.sin(q)];if(i%3===0)L(scene,bark,up(.06,6.1,-.06),up(...P),.012);for(let m=0;m<4;m++){const w=q+m*1.6;B(scene,['#4f8a3c','#5f9b46','#3f7534','#6ba850'][(i+m)%4],...up(P[0]+.1*Math.cos(w),P[1]-.02*m,P[2]+.1*Math.sin(w)),.11,.004,.032,round).rotation.set(0,-w,-.3)}}
 const FACE=[1.07,1.35,.5,-.6,2.2],nests=ARMS.map((a,k)=>{const n=limb(scene,...up(...a[2]),p=>oropendolaNest(p,k!==1,k%2));n.rotation.order='YXZ';n.rotation.y=FACE[k];return n}),sw=nests.map(()=>[0,0])
 for(let i=0;i<9;i++)L(scene,i%2?'#a88a55':'#8d7447',up(.145+.012*(i%3),3.75-.05*i,.05-.02*(i%4)),up(.165+.02*(i%2),3.55-.06*i,.06-.02*(i%4)),.005)
 // Feet positions, as [nest, local point] or a fixed point, then which way she faces and how far she tips.
 const SPOT={weave:[1,[0,-.44,.15]],mouth:[0,[0,-.165,.165]],bark:up(.155,3.42,.02),limb:up(.85,5.485,.35)},YAW={weave:FACE[1]+Math.PI,mouth:FACE[0]+Math.PI,bark:-1.57,limb:.7},TIP={weave:-.52,mouth:-.35,bark:-.7,limb:-.05},D=new V(),v=new V()
 const spot=(m,o)=>{const s=SPOT[m];if(s.length===2)return o.set(...s[1]).applyEuler(nests[s[0]].rotation).add(nests[s[0]].position);return o.set(...s)}
 const bird=(home,away)=>g=>{const u=g.userData,A=new V(),from=new V();let mode=away,next=null,k=0,left=rnd(1,4),len=1,ry=YAW[away],rx=TIP[away],flap=0,ph=0,hx=0,hy=0,bx=0,strip=0,inside=0,aim=0,aw=0;spot(away,A)
   const go=m=>{next=m;k=0;from.copy(A);len=Math.max(.4,from.distanceTo(spot(m,D)))}
   return (a,t,dt)=>{k+=dt;const h=habitatClock().hour,day=h>6.5&&h<18;let HX=0,HY=0,BX=0,f=8,S=strip
     if(home==='weave')nests.forEach((n,i)=>{const w=sw[i];w[1]+=(-w[0]*9-w[1]*.9)*dt;w[0]+=w[1]*dt;n.rotation.x=w[0]+.014*Math.sin(t*1.15+i*1.9);n.rotation.z=.4*w[0]+.012*Math.sin(t*.9+i)})
     if(next){const q=Math.min(1,k/(.3+len/2.4)),s=sm(q);spot(next,D);A.lerpVectors(from,D,s);A.y+=.16*Math.sin(Math.PI*q)*Math.min(1,len);const ty=q<.72?Math.atan2(D.x-from.x,D.z-from.z):YAW[next],o=wrapA(ty-ry);ry+=Math.max(-7*dt,Math.min(7*dt,o*Math.min(1,dt*9)));rx+=((q<.72?.2:TIP[next])-rx)*Math.min(1,dt*7);flap=1
       if(q===1){mode=next;next=null;k=0;const s=SPOT[mode];if(s.length===2)sw[s[0]][1]+=.35;left=mode==='weave'?rnd(16,28):mode==='bark'?rnd(5,8):mode==='mouth'?rnd(1.5,3):rnd(8,18)}}
     else{flap=0;spot(mode,A);ry+=wrapA(YAW[mode]-ry)*Math.min(1,dt*8);rx+=(TIP[mode]-rx)*Math.min(1,dt*6)
       if((aw-=dt)<=0){aw=rnd(.6,2.2);aim=rnd(-.9,.9)}
       if(mode==='weave'){
         // Push the end in, reach round, draw it through and pull it tight.
         const c=(k%2.8)/2.8,n=Math.floor(k/2.8),side=n%2?1:-1;S=Math.max(0,1-k/(left*.8));if(c<.22){BX=.3;HX=.35;HY=.15*side}else if(c<.5){BX=.26;HX=.15+.12*Math.sin(k*16);HY=.55*side}else if(c<.78){BX=-.16;HX=-.3;HY=.25*side;if(c<.55)sw[1][1]-=.5*dt}else{HX=.1;HY=-.3*side}
         if(k>left)go(away)}
       else if(mode==='bark'){const c=(k%1.7)/1.7;if(c<.35){BX=.25;HX=.3+.1*Math.sin(k*19)}else if(c<.75){BX=-.2;HX=-.35;HY=.3}S=k>left*.55?1:0;if(k>left&&day)go(home)}
       else if(mode==='limb'){HY=aim;HX=.1;if(k>left&&day)go(home)}
       else if(mode==='mouth'){
         // In over the rim, down the neck, a spell inside, then back out the way she came.
         if(!inside){HX=.25;HY=.4*aim;if(k>left){inside=1;k=0;left=rnd(14,26);}}
         else if(inside===1){const p=sm(k/1.1),d=sm((k-.9)/1.3);A.copy(v.set(0,-.165+.05*Math.sin(Math.PI*p)-.56*d,.165+.07*Math.sin(Math.PI*p)+.004*p-.022*d).applyEuler(nests[0].rotation)).add(nests[0].position);rx=TIP.mouth+(1.5-TIP.mouth)*p;BX=.7*p;if(k>2.4){sw[0][1]+=dt*(.3*Math.sin(k*3.6)+.6*Math.sin(k*1.3)*(Math.sin(k*.7)>.2?1:0));u.hid=true}if(k>left){inside=2;k=0;u.hid=false}}
         else if(inside===2){const d=1-sm(k/1.2),p=1-sm((k-1)/1);A.copy(v.set(0,-.165+.05*Math.sin(Math.PI*p)-.56*d,.165+.07*Math.sin(Math.PI*p)+.004*p-.022*d).applyEuler(nests[0].rotation)).add(nests[0].position);rx=TIP.mouth+(1.5-TIP.mouth)*p;BX=.7*p;if(k>2.1){inside=3;k=0;left=rnd(1.5,3.5)}}
         else{HY=aim;if(k>left){inside=0;go(away)}}}
       else if(k>left)go(home)}
     const e=Math.min(1,dt*f);hx+=(HX-hx)*e;hy+=(HY-hy)*e;bx+=(BX-bx)*e;strip=S;u.open(!!next);u.legs.visible=!(inside===1&&k>1.05)&&!(inside===2&&k<1.1);u.strip.visible=strip>.05;u.strip.scale.setScalar(.35+.65*strip)
     ph+=dt*8*6.2832*(flap?1:0);u.wings.forEach((w,i)=>{const s=i?1:-1;w.rotation.set(0,0,s*(.2+.85*Math.sin(ph)))});u.body.rotation.x=bx;u.head.rotation.set(hx-rx*.35*(inside===1||inside===2?0:1),hy,0,'YXZ');g.rotation.set(rx,ry,0);g.position.copy(A);u.mode=next?'fly':mode;u.inside=inside;u.carry=strip;u.nests=nests;u.sway=sw}}
 return [actor(()=>oropendolaActor(...SPOT.bark,YAW.bark),bird('weave','bark')),actor(()=>oropendolaActor(...SPOT.limb,YAW.limb),bird('mouth','limb'))]
}
// Two capuchinbirds in Parker Aviary: each breathes in, leans back and "moos" with the cowl fluffed out round its bare blue
// face, one answering the other. The world has no sound yet, so only the posture shows. Sources and guesses: habitats/capuchinbird.md.
function capuchinActor(x,y,z,a){
 // The origin is at the feet. The body leans from the hips; the cowl, chest and undertail puffs scale as he displays.
 const g=group(scene,x,y,z,a),u=g.userData,co='#935a24',dk='#84501f',or='#b9561d',bk='#29272a',sk='#a3bdd3',lg='#7f8b93'
 for(const s of [-1,1]){L(g,co,[s*.024,.085,-.004],[s*.025,.05,.002],.014);L(g,lg,[s*.025,.055,.002],[s*.026,.008,.004],.0056);for(const k of [-1,0,1])L(g,lg,[s*.026,.007,.004],[s*.026+k*.011,.003,.034],.0042);L(g,lg,[s*.026,.007,.004],[s*.026,.001,-.02],.0042)}
 u.body=limb(g,0,.075,0,p=>{B(p,co,0,.042,-.006,.056,.056,.098,round).rotation.x=-.62;B(p,or,0,.012,.004,.045,.04,.07,round).rotation.x=-.5
   for(const s of [-1,1]){B(p,bk,s*.05,.03,-.045,.013,.034,.09,round).rotation.x=-.6;B(p,dk,s*.049,.063,.004,.014,.028,.042,round).rotation.x=-.6;for(let i=0;i<4;i++)L(p,'#3b383b',[s*.058,.034-.012*i,-.02-.004*i],[s*.03,-.036-.006*i,-.128-.002*i],.004)}
   L(p,bk,[0,-.018,-.085],[0,-.062,-.142],.024);B(p,bk,0,-.066,-.146,.034,.007,.026,round).rotation.x=-.7})
 u.puffs=limb(u.body,0,-.022,-.072,p=>{for(const s of [-1,1])B(p,'#e07420',s*.021,-.004,0,.021,.023,.021,round)})
 u.chest=limb(u.body,0,.078,.048,p=>{B(p,co,0,0,0,.05,.054,.05,round);B(p,'#a2571f',0,-.018,.016,.036,.036,.034,round)})
 u.cowl=limb(u.body,0,.118,.052,p=>{B(p,co,0,.002,-.004,.043,.044,.04,round);B(p,dk,0,.022,-.014,.034,.03,.03,round)
   for(let i=0;i<34;i++){const q=i*.1848,r=i%2?.034:.031,w=i%2?.002:.012;L(p,i%2?co:'#9d6229',[(r-.014)*Math.sin(q),.003+(r-.014)*Math.cos(q),w+.006],[(r+.013)*Math.sin(q),.003+(r+.013)*Math.cos(q),w+.004],.0072,cone)}})
 u.head=limb(u.body,0,.128,.082,h=>{B(h,sk,0,0,0,.0215,.022,.027,round);B(h,'#8fa6ba',0,.012,.002,.017,.013,.022,round)
   L(h,'#5c676f',[0,.002,.018],[0,-.001,.068],.0105,cone);L(h,'#3a4047',[0,.006,.02],[0,.003,.055],.0062,cone)
   for(const s of [-1,1]){B(h,'#2c3238',s*.0185,.004,.007,.0045,.0068,.0075,round);B(h,'#0c0b0b',s*.0208,.004,.0075,.0045);B(h,'#dfe8ee',s*.0244,.0062,.0092,.0012)}})
 u.jaw=limb(u.head,0,-.005,.014,j=>L(j,'#8b979f',[0,0,0],[0,-.002,.047],.007,cone))
 u.species='Capuchinbird';return g}
function capuchinCall(x,y,z){
 const wood='#6d5a44',G=H(x-.95,z-.12);L(scene,wood,[x-.95,G-.15,z-.12],[x-.9,y+.7,z-.1],.05);L(scene,wood,[x-.92,y-.045,z-.1],[x+.85,y-.021,z],.021);L(scene,wood,[x+.85,y-.021,z],[x+1.15,y+.12,z-.08],.012);L(scene,wood,[x-.9,y+.45,z-.1],[x-.45,y+.72,z-.2],.013)
 // One moo: breathe in, lean back and call, settle. A bout is two to four of them; the second bird comes in part way through.
 const rnd=(a,b)=>a+Math.random()*(b-a),sm=q=>{q=Math.max(0,Math.min(1,q));return q*q*(3-2*q)},st={k:0,rest:rnd(2,5),lead:0,left:0,on:false,n:0},HOME=[-.3,.36],YAW=[.95,-.7],LEN=5.4
 const bird=i=>g=>{const u=g.userData,ph=Math.random()*6;let lean=0,air=0,ruff=0,jaw=0,hx=0,hy=0,yaw=YAW[i],tw=0,run=-1,done=0
   return (a,t,dt)=>{
     if(i===0){st.k+=dt;const h=habitatClock().hour;if(!st.on){if(st.k>st.rest){st.k=0;if(h>6.5&&h<18){st.on=true;st.lead=Math.random()<.5?0:1;st.left=2+Math.floor(Math.random()*3);st.n++}}}else if(st.k>LEN+.25){st.k=0;if(--st.left<=0){st.on=false;st.rest=rnd(7,14)}else st.n++}}
     // The other bird comes in 1.9 s behind the leader and finishes his own call.
     if(run>=0&&(run+=dt)>=LEN)run=-1;if(st.on&&run<0&&st.n!==done&&st.k>=(st.lead===i?0:1.9)){run=0;done=st.n}
     const q=run;let L0=0,A=0,F=0,J=0,HX=0,HY=.6*Math.tanh(4*Math.sin(t*.45+ph)),f=4
     if(q>=0&&q<LEN){HY=0;f=5
       if(q<1.7){const w=sm(q/1.6);L0=.34*w;A=.75*w;F=.35*w;HX=.18*w}
       else if(q<4.3){const w=sm((q-1.7)/.7);L0=.34-.98*w;A=.75+.25*w-.6*sm((q-2.6)/1.6);F=1;J=q>2?.32*sm((q-2)/.3)*(1-sm((q-4)/.3)):0;HX=.5*w;tw=.012*Math.sin(t*34)*(J>0?1:0)}
       else{const w=1-sm((q-4.3)/.9);L0=-.64*w;F=w;A=.15*w;HX=.5*w}}
     if(q<0||q>=LEN)tw=0
     const e=Math.min(1,dt*f);lean+=(L0-lean)*e;air+=(A-air)*e;ruff+=(F-ruff)*e;jaw+=(J-jaw)*Math.min(1,dt*10);hx+=(HX-hx)*e;hy+=(HY-hy)*e
     const br=.012*Math.sin(t*2.6+ph);u.body.rotation.x=lean+tw;u.head.rotation.set(hx-lean*.55,hy,0,'YXZ');u.head.position.set(0,.128+.006*ruff,.082+.013*ruff);u.jaw.rotation.x=jaw
     u.cowl.scale.set(1+.42*ruff,1+.4*ruff,1+.18*ruff);const c=1+br+.3*air;u.chest.scale.set(c,1+br+.24*air,1+.22*air);u.puffs.scale.setScalar(.45+.6*ruff);g.rotation.set(0,yaw,0)
     u.q=q>=0&&q<LEN?q:-1;u.ruff=ruff;u.lean=lean;u.st=st}}
 return [0,1].map(i=>actor(()=>capuchinActor(x+HOME[i],y-(i?.006:.014),z,YAW[i]),bird(i)))
}
// A pair of keel-billed toucans in Parker Aviary toss a fruit to each other, bill to bill, until one of them eats it.
// Sources and guesses: habitats/toucans.md.
function keelToucanActor(x,y,z,a){
 // The origin is at the feet. The body leans from the hips, and the bill has a lower half that opens.
 const g=group(scene,x,y,z,a),u=g.userData,bk='#17171b',ye='#f2d432',bl='#4f86b8'
 for(const s of [-1,1]){L(g,bl,[s*.02,.06,.002],[s*.021,.008,.004],.0052);for(const k of [-1,1])L(g,bl,[s*.021,.006,.004],[s*.021+k*.008,.002,.03],.004);L(g,bl,[s*.021,.006,.004],[s*.021,.001,-.018],.004)}
 u.body=limb(g,0,.055,0,p=>{B(p,bk,0,.05,.004,.052,.056,.086,round).rotation.x=-.75;B(p,bk,0,.115,.05,.038,.05,.042,round);B(p,ye,0,.092,.07,.036,.046,.03,round).rotation.x=-.35;B(p,'#c9302c',0,.053,.071,.026,.008,.018,round)
   for(const s of [-1,1]){B(p,'#1d1d23',s*.046,.045,-.018,.014,.034,.074,round).rotation.x=-.8;B(p,'#efeade',s*.017,.006,-.062,.016,.012,.024,round)}
   B(p,'#b8262a',0,-.022,-.05,.02,.012,.026,round);L(p,bk,[0,.01,-.07],[0,-.09,-.165],.019);B(p,bk,0,-.095,-.17,.024,.006,.022,round).rotation.x=-.7})
 u.head=limb(u.body,0,.15,.056,h=>{B(h,bk,0,.014,-.006,.033,.031,.036,round);B(h,ye,0,-.008,.014,.031,.026,.027,round)
   for(const s of [-1,1]){B(h,'#a9c83a',s*.026,.012,.014,.009,.014,.015,round);B(h,'#141312',s*.0335,.013,.016,.0052);B(h,'#f5f1e2',s*.0378,.0155,.0185,.0014)}
   // Upper bill: green, an orange blaze along the side, a red tip that hooks down.
   L(h,bk,[0,.006,.026],[0,.006,.032],.021);const up='#8fc13e';B(h,up,0,.012,.075,.0125,.0165,.052,round);B(h,up,0,.009,.115,.0098,.0125,.038,round);B(h,'#e7d93f',0,.0235,.08,.005,.0055,.045,round)
   for(const s of [-1,1])B(h,'#ef8a2c',s*.0075,.006,.078,.0068,.0065,.034,round);B(h,'#b5262c',0,.003,.148,.0068,.0085,.017,round)})
 u.jaw=limb(u.head,0,-.002,.03,j=>{B(j,'#7db64a',0,-.006,.034,.0098,.0085,.036,round);B(j,'#4aa3b5',0,-.007,.066,.0084,.0072,.03,round);B(j,'#b5262c',0,-.005,.1,.0056,.0052,.018,round)})
 u.tip=limb(u.head,0,-.004,.153,()=>{});u.gape=limb(u.head,0,-.006,.04,()=>{});u.species='Keel-billed toucan';return g}
function toucanPair(x,y,z){
 // A dead snag with one level limb along x, seen from the path to the south. y is the top of the limb.
 const wood='#75624b',G=H(x+1.05,z-.1);L(scene,wood,[x+1.05,G-.15,z-.12],[x+.98,y+.75,z-.05],.055);L(scene,wood,[x+1,y-.05,z-.06],[x-.95,y-.021,z],.021);L(scene,wood,[x-.95,y-.021,z],[x-1.25,y+.16,z-.08],.013);L(scene,wood,[x+1,y+.5,z-.05],[x+1.35,y+.95,z+.1],.02)
 const st={mode:'rest',k:0,left:4+Math.random()*5,who:0,passes:0},rnd=(a,b)=>a+Math.random()*(b-a),from=new V(),to=new V(),mid=new V(),fruit=limb(scene,x,y-9,z,p=>{B(p,'#c8402b',0,0,0,.0165,.0165,.0165,round);B(p,'#5c7a34',0,.0155,0,.004,.004,.004)});fruit.visible=false
 const birds=[],YAW=[1.12,-1.12],PICK={hx:.75,hy:.3,lean:.78},FLY=.44
 const build=i=>()=>{const g=keelToucanActor(x+(i?.42:-.42),y,z,YAW[i]);g.userData.side=i;return g}
 const brain=i=>g=>{const u=g.userData;let hx=0,hy=0,lean=0,jaw=0;const ph=Math.random()*6
   return (a,t,dt)=>{
     if(i===0){st.k+=dt;const h=habitatClock().hour,go=m=>{st.mode=m;st.k=0}
       if(st.mode==='rest'){if(st.k>st.left&&h>7&&h<18){st.who=Math.random()<.5?0:1;st.passes=Math.floor(rnd(3,8));go('pick')}}
       else if(st.mode==='pick'){if(st.k>1.9){st.left=rnd(.8,1.6);go('hold')}}
       else if(st.mode==='hold'){if(st.k>st.left){if(st.passes-->0)go('toss');else go('eat')}}
       else if(st.mode==='toss'){if(st.k>.42){from.copy(fruit.position);go('fly')}}
       else if(st.mode==='fly'){if(st.k>=FLY){st.who=1-st.who;st.left=rnd(.7,1.7);go('hold')}}
       else if(st.k>1.7){fruit.visible=false;st.left=rnd(9,22);go('rest')}}
     const mine=st.who===i,m=st.mode,k=st.k,s=i?-1:1;let X=.05,Y=-s*.42,Le=0,J=0,f=7
     if(m==='rest'){const c=t*.8+ph,q=Math.tanh(4*Math.sin(c))*Math.max(0,Math.sin(c*.53));Y=-s*.1+.8*q;X=.08}
     else if(m==='pick'){if(mine){const q=k>.25&&k<1.25;Le=q?PICK.lean:0;X=q?PICK.hx:.05;Y=q?s*PICK.hy:-s*.2;J=k>.45&&k<.95?.3:.1}}
     else if(m==='hold'){X=mine?.02:.0;J=mine?.13:0}
     else if(m==='toss'){f=mine?11:7;if(mine){X=k<.24?.42:-.6;Le=k<.24?.1:-.08;J=k<.36?.13:.3}else{X=-.12;J=.1}}
     else if(m==='fly'){if(mine){X=k<.15?-.45:0;J=k<.2?.3:0}else{f=12;X=-.3+.32*k/FLY;J=k<.38?.42:.2;Le=.06}}
     else if(mine){f=9;X=k<1.1?-1.05:.05;J=k<.9?.34:0;Y=-s*.2}
     const e=Math.min(1,dt*f);hx+=(X-hx)*e;hy+=(Y-hy)*Math.min(1,dt*(f*.8));lean+=(Le-lean)*Math.min(1,dt*(f*.7));jaw+=(J-jaw)*Math.min(1,dt*14)
     u.body.rotation.x=lean+.012*Math.sin(t*2.1+ph);u.head.rotation.set(hx-lean*.35,hy,0,'YXZ');u.jaw.rotation.x=jaw
     // Each bird places the fruit while it has it; the thrower places it in the air, ending in the other's open bill.
     if(mine&&m!=='rest'&&(m!=='pick'||k>.75)){
       if(m==='fly'){const o=birds[1-i];o.g.updateMatrixWorld(true);o.g.userData.tip.getWorldPosition(to);const q=Math.min(1,k/FLY);fruit.position.lerpVectors(from,to,q);fruit.position.y+=.24*4*q*(1-q)}
       else{g.updateMatrixWorld(true);u.tip.getWorldPosition(to);if(m==='eat'){u.gape.getWorldPosition(mid);const q=Math.max(0,Math.min(1,(k-.5)/.35));to.lerp(mid,q*q);fruit.visible=q<1}else fruit.visible=true
         if(m==='pick'&&k<1)fruit.position.copy(st.at[i]);else fruit.position.lerp(to,Math.min(1,dt*22))}}
     u.mode=m;u.mine=mine}}
 for(const i of [0,1])birds.push(actor(build(i),brain(i)))
 // Hang a few fruits exactly where each bird's bill reaches when it leans to pick.
 st.at=birds.map((b,i)=>{const u=b.g.userData,s=i?-1:1;u.body.rotation.x=PICK.lean;u.head.rotation.set(PICK.hx-PICK.lean*.35,s*PICK.hy,0,'YXZ');b.g.updateMatrixWorld(true);const p=u.tip.getWorldPosition(new V());u.body.rotation.x=0;u.head.rotation.set(0,0,0)
   const e=i?-1:1,X=p.x+e*.09;L(scene,'#6d5a3f',[X+e*.03,y-.03,z],[X,p.y+.035,p.z-.03],.006);L(scene,'#6d5a3f',[X,p.y+.035,p.z-.03],[p.x,p.y+.014,p.z],.003);L(scene,'#6d5a3f',[X,p.y+.035,p.z-.03],[X-e*.02,p.y-.1,p.z-.01],.0035)
   for(let j=0;j<6;j++){const q=j*2.4;B(scene,j%2?'#c8402b':'#d9632f',X-e*.02+.022*Math.cos(q),p.y-.03-.016*j,p.z-.01+.022*Math.sin(q),.0155,.0155,.0155,round)}
   for(let j=0;j<5;j++)B(scene,j%2?'#3f7f3a':'#5a9a45',X+e*(.02+.025*j),p.y-.035-.018*(j%3),p.z-.045+.012*j,.016,.045,.005,round).rotation.set(.2,.3*j,e*(.3+.25*j))
   return p})
 return birds
}
// A blue-crowned motmot in Parker Aviary digs its nest burrow into a low bank, then rests on a stick with its long
// racket-tipped tail swinging like a pendulum. Sources and guesses: habitats/motmot.md.
function motmotActor(x,y,z,a){
 const g=group(scene,x,y,z,a),u=g.userData,gr='#4f8a4b',dk='#2f6d5a',bk='#17191c',bl='#2aa9cf',bu='#a9924f'
 B(g,gr,0,.004,-.004,.041,.041,.074,round);B(g,bu,0,-.008,.018,.036,.036,.056,round);B(g,gr,0,.016,-.05,.03,.024,.05,round)
 for(const s of [-1,1]){B(g,dk,s*.036,.006,-.02,.012,.029,.06,round);L(g,'#1f8f95',[s*.046,-.004,.012],[s*.04,-.01,-.07],.0045);L(g,'#6a6258',[s*.016,-.034,.004],[s*.017,-.068,.006],.0032);for(const k of [-1,0,1])L(g,'#6a6258',[s*.017,-.068,.006],[s*.017+k*.007,-.071,.024],.0022)}
 L(g,bk,[-.004,-.026,.062],[.004,-.034,.064],.0055)
 u.head=limb(g,0,.036,.05,h=>{B(h,gr,0,.006,.006,.03,.028,.034,round);B(h,bu,0,-.012,.012,.024,.018,.026,round);B(h,bl,0,.02,.01,.0265,.0185,.031,round);B(h,bk,0,.029,.008,.0185,.0125,.022,round)
   L(h,bk,[0,.004,.034],[0,-.002,.07],.0105);L(h,bk,[0,-.002,.068],[0,-.01,.092],.0095,cone)
   for(const s of [-1,1]){B(h,bk,s*.0215,.005,.013,.009,.0085,.026,round);L(h,bl,[s*.027,-.004,.028],[s*.027,-.003,-.01],.0024);B(h,'#b8321f',s*.0285,.009,.02,.0056);B(h,'#0b0a0a',s*.0325,.0092,.021,.003)}})
 u.tail=limb(g,0,.002,-.07,p=>{for(const s of [-1,1]){B(p,dk,s*.009,0,-.05,.012,.004,.06,round);B(p,'#2b8f9c',s*.007,.001,-.1,.008,.003,.05,round);L(p,'#26343a',[s*.006,0,-.13],[s*.009,0,-.205],.0016);B(p,'#2187a8',s*.011,0,-.222,.0105,.003,.02,round);B(p,bk,s*.011,.0008,-.236,.009,.003,.0085,round)}})
 u.wings=[-1,1].map(s=>limb(g,s*.032,.018,.01,p=>{B(p,gr,s*.075,0,-.006,.072,.007,.04,round);for(let i=0;i<5;i++)B(p,i%2?dk:'#1f8f95',s*(.118-.004*(i-1)**2),-.001,-.048+.015*i,.048,.003,.0095,round).rotation.y=s*.3}))
 u.wings.forEach(w=>w.visible=false);u.species='Blue-crowned motmot';return g}
function motmotBank(x,z,face,sx,sz){
 // The bank: a turfed hump whose bare earth side faces the path, with the hole and a fan of fresh dirt below it.
 const y=H(x,z)-.06,c=Math.cos(face),s=Math.sin(face),P=(a,b,d)=>[x+a*c+d*s,y+b,z-a*s+d*c],turn=(m,q=0)=>{m.rotation.y=face+q;return m}
 turn(B(scene,'#7a6a4b',...P(0,0,0),1.05,.62,.72,new T.SphereGeometry(1,26,14)));turn(B(scene,'#6f8a4c',...P(0,.05,-.14),1.12,.63,.68,new T.SphereGeometry(1,26,14)))
 for(let i=0;i<26;i++){const q=i*2.4,r=.25+.7*((i*7%26)/26),X=r*Math.cos(q),Z=-.14+.62*r*Math.sin(q),Y=.05+.63*Math.sqrt(Math.max(0,1-(X/1.12)**2-((Z+.14)/.68)**2));if(Y>.34)L(scene,i%2?'#5f8a3c':'#7ba24d',P(X,Y-.02,Z),P(X+.03*Math.cos(i),Y+.09+.03*(i%3),Z+.05*Math.sin(i)),.006,cone)}
 for(const [a,b,d,r] of [[-.6,.12,.62,.07],[.52,.1,.66,.055],[.78,.06,.5,.08],[-.34,.36,.55,.04]])B(scene,'#8d8472',...P(a,b,d),r*1.3,r,r,round)
 turn(B(scene,'#5a4632',...P(0,.225,.655),.092,.088,.03,round));turn(B(scene,'#0f0c09',...P(0,.225,.675),.068,.066,.02,round))
 const lip=.155;turn(B(scene,'#8d7049',...P(0,.0,.9),.22,lip,.34,round));turn(B(scene,'#8d7049',...P(.02,-.01,1),.36,.1,.42,round))
 for(let i=0;i<16;i++){const q=i*2.4,r=.12+.3*((i*5%16)/16);B(scene,i%2?'#a08158':'#77593a',...P(r*Math.cos(q),.075+.03*(1-r),1.02+r*Math.sin(q)*.9),.018,.012,.016,round)}
 // His stick, set in the ground beside the bank.
 const G=H(sx,sz),wood='#6b553d';L(scene,wood,[sx,G-.1,sz],[sx+.05,G+.72,sz],.018);L(scene,wood,[sx+.05,G+.64,sz],[sx-.42,G+.87,sz+.05],.012);L(scene,wood,[sx+.05,G+.69,sz],[sx+.24,G+.94,sz-.1],.008)
 const at={perch:new V(sx-.24,G+.794,sz+.03),door:new V(...P(0,lip,.8)),inside:new V(...P(0,lip+.012,.52))},Y={perch:.95,door:face+Math.PI,inside:face+Math.PI},X={perch:-.62,door:.12,inside:.02}
 const dirt=limb(scene,...P(0,lip+.02,.72),()=>{});dirt.rotation.y=face;const clods=Array.from({length:22},(_,i)=>{const m=limb(dirt,0,0,0,p=>B(p,i%2?'#9a7b52':'#6f5437',0,0,0,.011+.004*(i%3),.009,.01,round));m.visible=false;return {m,k:9,v:new V()}})
 const rnd=(a,b)=>a+Math.random()*(b-a),sm=q=>{q=Math.max(0,Math.min(1,q));return q*q*(3-2*q)}
 return actor(()=>motmotActor(...at.perch.toArray(),Y.perch),g=>{const u=g.userData,A=at.perch.clone(),from=new V(),v=new V(),R0=new T.Euler(0,0,0,'YXZ');let mode='perch',next=null,k=0,left=rnd(4,10),len=1,ry=Y.perch,rx=X.perch,ph=0,tail=0,side=0,bout=0,n=0,spit=0,stage='bill',bob=0
   const go=m=>{next=m;k=0;from.copy(A);len=from.distanceTo(at[m]);if(len>.6)u.wings.forEach(w=>w.visible=true)}
   const fling=()=>{const c=clods.find(c=>!c.m.visible);if(!c)return;const deep=mode==='inside';c.k=0;c.m.visible=true;c.m.position.set(rnd(-.03,.03),0,deep?-.02:.06);c.v.set(rnd(-.35,.35),rnd(.5,1.15),rnd(.7,1.5))}
   return (a,t,dt)=>{k+=dt;const h=habitatClock().hour,day=h>7&&h<18;let kick=0,stab=0
     if(next){const flying=len>.6,q=Math.min(1,k/(flying?.3+len/2.4:1.1)),w=Math.atan2(at[next].x-from.x,at[next].z-from.z);A.lerpVectors(from,at[next],sm(q));if(flying)A.y+=.18*Math.sin(Math.PI*q)
       const o=wrapA((flying&&q<.6?w:Y[next])-ry)*Math.min(1,dt*8);ry+=Math.max(-7*dt,Math.min(7*dt,o));rx+=((flying&&q<.7?-.05:X[next])-rx)*Math.min(1,dt*7);ph+=dt*8*6.2832
       u.wings.forEach((l,i)=>{const s=i?1:-1;l.rotation.z=s*(.15+.8*Math.sin(ph))});tail+=(0-tail)*Math.min(1,dt*6);u.head.rotation.set(0,0,0)
       if(q>=1){const was=mode;mode=next;next=null;k=0;u.wings.forEach(w=>w.visible=false);if(mode==='perch')left=rnd(12,28);else if(mode==='inside')left=rnd(8,14);else if(was==='inside')left=.8;else{n=Math.floor(rnd(2,4));stage='bill';left=99}}}
     else{A.copy(at[mode]);{const o=wrapA(Y[mode]-ry)*Math.min(1,dt*6);ry+=Math.max(-7*dt,Math.min(7*dt,o))}rx+=(X[mode]-rx)*Math.min(1,dt*6);left-=dt
       if(mode==='perch'){
         // The tail ticks from side to side in bouts, then hangs still, often cocked to one side.
         if((bout-=dt)<=0){bout=rnd(5,10);side=rnd(-.35,.35)}const on=bout>2.2;tail+=((on?.62*Math.sin(t*5.2):side)-tail)*Math.min(1,dt*(on?9:3))
         const c=t*.9,s=Math.tanh(4*Math.sin(c))*Math.max(0,Math.sin(c*.53));u.head.rotation.set(.45,.8*s,.1*s,'YXZ');if(left<=0&&day)go('door')}
       else if(mode==='door'){tail+=(0-tail)*Math.min(1,dt*5)
         if(stage==='bill'){stab=Math.max(0,Math.sin(k*9));if(k>rnd(3.2,4.4)){stage='kick';k=0}}
         else if(stage==='kick'){kick=1;if(k>1.7){k=0;if(--n>0)stage='bill';else{stage='done';go('inside')}}}
         else if(left<=0)go('perch')}
       else{kick=Math.sin(k*1.7)>.1?1:0;tail+=(.22*Math.sin(k*8)*kick-tail)*Math.min(1,dt*8);if(left<=0){stage='done';go('door')}}
       if(mode!=='perch')u.head.rotation.set(.75*stab,.2*Math.sin(k*2.3)*(stage==='bill'?1:0),0)}
     bob+=((kick?.07*Math.sin(k*26):.16*stab)-bob)*Math.min(1,dt*18)
     if(kick&&(spit-=dt)<=0){spit=.07;fling()}
     for(const c of clods)if(c.m.visible){c.k+=dt;c.v.y-=5.5*dt;c.m.position.addScaledVector(c.v,dt);const f=-.03-.13*Math.max(0,c.m.position.z-.2);if(c.v.y<0&&c.m.position.y<f){c.m.position.y=f;c.v.set(0,0,0);if(c.k>1.4)c.m.visible=false}}
     u.tail.rotation.set(mode==='perch'&&!next?-.12:.05,tail,0);u.mode=next?'fly':mode;u.stage=stage;u.kick=kick
     g.rotation.set(rx+bob,ry,0,'YXZ');v.set(0,-.071,.006).applyEuler(R0.set(rx+bob,ry,0,'YXZ'));g.position.copy(A).sub(v)}})
}
// Black-headed weavers in Africa Rocks' Acacia Woodland aviary. The male weaves hanging nests from strips of leaf, then
// hangs upside down below the entrance and beats his wings to win a female. Sources and guesses: habitats/weaver.md.
function weaverActor(x,y,z,a){
 const g=group(scene,x,y,z,a),u=g.userData,ye='#f0c419',bk='#1d1a18',br='#4a3b22'
 B(g,ye,0,0,.002,.027,.027,.05,round);B(g,'#e0ae17',0,.012,-.018,.024,.018,.036,round);B(g,'#b9a22c',0,.004,-.052,.014,.011,.022,round)
 for(const s of [-1,1]){B(g,bk,s*.013,.024,-.006,.006,.006,.026,round);B(g,'#a4932f',s*.005,-.001,-.078,.0065,.0025,.032,round);L(g,'#a5705a',[s*.011,-.02,.002],[s*.012,-.045,.004],.0022);for(const k of [-1,0,1])L(g,'#a5705a',[s*.012,-.045,.004],[s*.012+k*.005,-.047,.016],.0015)}
 u.head=limb(g,0,.016,.034,h=>{B(h,bk,0,.007,.012,.0195,.019,.0225,round);B(h,'#8a4a1c',0,.011,-.004,.0185,.0165,.015,round);B(h,bk,0,-.009,.004,.015,.015,.014,round);L(h,'#0f0e0d',[0,.004,.029],[0,-.001,.052],.0078,cone)
   for(const s of [-1,1]){B(h,'#c5281c',s*.0165,.0105,.019,.0042);B(h,'#0a0808',s*.0195,.0107,.0198,.0022)}})
 u.strip=limb(u.head,0,-.001,.047,h=>{L(h,'#7fa03a',[-.055,-.012,0],[0,0,0],.0022);L(h,'#7fa03a',[0,0,0],[.06,-.016,-.004],.0022)});u.strip.visible=false
 u.folded=limb(g,0,0,0,p=>{for(const s of [-1,1]){B(p,br,s*.025,.006,-.02,.007,.018,.042,round);for(let i=0;i<4;i++)L(p,ye,[s*.0315,.016-.007*i,-.004-.006*i],[s*.0295,.013-.007*i,-.048],.0012)}})
 u.wings=[-1,1].map(s=>limb(g,s*.02,.014,.004,p=>{B(p,br,s*.055,.002,-.01,.052,.004,.03,round);B(p,ye,s*.04,-.003,-.002,.038,.004,.02,round);for(let i=0;i<5;i++)B(p,i%2?bk:br,s*(.088-.004*(i-1)**2),0,-.036+.011*i,.034,.0025,.0065,round).rotation.y=s*.3}))
 u.open=on=>{u.folded.visible=!on;u.wings.forEach(w=>w.visible=on)};u.open(false);u.species='Black-headed weaver';return g}
// stage 0: a ring; 1: ring with the roof begun; 2: finished, with its entrance underneath. old: dried to straw.
function weaverNest(p,x,y,z,a,stage,old=false){
 const n=group(p,x,y,z,a),[c,d,e]=old?['#9c8250','#7d6539','#b79c65']:['#93a04a','#5f6e30','#b1bb66'],ring=(X,Y,Z,r,t,col)=>add(n,new T.TorusGeometry(1,t/r,6,18).rotateY(Math.PI/2),col,X,Y,Z,r,r,r)
 L(n,d,[0,0,0],[0,-.05,0],.006);ring(0,-.112,.012,.062,.009,c);ring(.004,-.112,.012,.06,.006,e)
 const O=new V(0,-.108,-.022),rx=.064,ry=.066,rz=.078,pt=(q,h)=>{const k=Math.sqrt(1-h*h);return [O.x+rx*k*Math.cos(q)*1.075,O.y+ry*h*1.075,O.z+rz*k*Math.sin(q)*1.075]}
 if(stage===2){B(n,d,O.x,O.y,O.z,rx,ry,rz,round);B(n,d,0,-.128,.042,.044,.05,.036,round);B(n,'#1d1a12',0,-.172,.044,.026,.012,.022,round)
   add(n,new T.TorusGeometry(1,.2,6,16).rotateX(Math.PI/2),d,0,-.171,.044,.03,.03,.026)}
 if(stage)for(let i=0;i<(stage>1?60:26);i++){const q=i*2.4,h=stage>1?-.8+1.6*((i*17%60)/60):.15+.75*((i*11%26)/26);if(stage===1&&Math.sin(q)>.35)continue
   const w=.5+.25*(i%3),k=.32*(i%2?1:-1),A=pt(q,h),M=pt(q+w*.5,Math.max(-.95,Math.min(.95,h+k*.6))),E=pt(q+w,Math.max(-.95,Math.min(.95,h+k)));const o=stage>1?[c,e,old?'#d2ba83':'#c3c987'][i%3]:[c,d,e][i%3];L(n,o,A,M,.0034);L(n,o,M,E,.0034)}
 for(let i=0;i<(stage>1?9:6);i++){const q=i*2.4+.5,s=stage?pt(q,-.55+.12*i):[0,-.112+.062*Math.sin(q),.012+.062*Math.cos(q)];L(n,i%2?e:d,s,[s[0]*1.35+.012*Math.cos(i),s[1]-.03-.006*(i%3),s[2]*1.3],.0019)}
 return n}
function weaverTree(x,z){
 const y=H(x,z),bark='#6f5f4c',up=(a,b,c)=>[x+a,y+b,z+c]
 L(scene,bark,up(0,-.2,0),up(-.12,1.25,.05),.07);L(scene,bark,up(-.12,1.2,.05),up(-.62,2.35,-.12),.045);L(scene,bark,up(-.12,1.2,.05),up(.55,2.4,.2),.042)
 const tips=[]
 for(const [f,m,t] of [[[-.62,2.35,-.12],[-1.35,2.82,-.35],[-1.95,2.6,-.4]],[[-.62,2.35,-.12],[-1.2,2.95,.5],[-1.7,2.72,.85]],[[-.45,2,-.06],[-.75,2.7,-.85],[-1.05,2.58,-1.45]],[[.55,2.4,.2],[1.15,2.95,-.25],[1.75,2.74,-.45]],[[.55,2.4,.2],[.95,2.95,.75],[1.25,2.8,1.25]]]){
   L(scene,bark,up(...f),up(...m),.024);L(scene,bark,up(...m),up(...t),.017);tips.push(up(...t))
   for(let i=0;i<4;i++){const q=.25+.2*i,P=m.map((v,j)=>v+(t[j]-v)*q);L(scene,bark,up(...P),up(P[0]+.16*Math.cos(i*2.4),P[1]+.13,P[2]+.16*Math.sin(i*2.4)),.007)}}
 // Flat-topped crown of thin twigs carrying rows of tiny leaflets, open enough to see the nests.
 const leaflet=new T.OctahedronGeometry(1,0)
 for(let i=0;i<30;i++){const q=i*2.4,r=1.6*Math.sqrt((i+.5)/30),Y=3.3+.14*Math.sin(i*1.7)-.08*r,P=[r*Math.cos(q)*1.15,Y,r*Math.sin(q)*.9];if(i%3===0)L(scene,bark,up(P[0]*.42,2.6+.1*(i%2),P[2]*.42),up(...P),.013)
   for(let k=0;k<3;k++){const w=q+k*2.1+.4,dx=Math.cos(w),dz=Math.sin(w),l=.34;L(scene,bark,up(...P),up(P[0]+dx*l,P[1]+.04,P[2]+dz*l),.0045)
     for(let m=0;m<6;m++)for(const e of [-1,1]){const f=.07+.055*m;B(scene,['#6f8f45','#86a355','#5d7d3a','#94ad5f'][(i+m+k)%4],...up(P[0]+dx*f-dz*e*.045,P[1]+.006+.12*f,P[2]+dz*f+dx*e*.045),.021,.004,.048,leaflet).rotation.set(0,Math.atan2(-dz*e,dx*e),.1*e)}}}
 const hang=(i,f)=>[tips[i][0],tips[i][1]-.012,tips[i][2],f]
 weaverNest(scene,...hang(1,2.2),2,true);weaverNest(scene,...hang(3,-.9),2,false);weaverNest(scene,...hang(4,.6),0)
 const [n0,n1]=[[0,-1.2],[2,-2.2]].map(([i,f],k)=>limb(scene,...hang(i,f).slice(0,3),p=>weaverNest(p,0,0,0,0,k?1:2)));n0.rotation.order=n1.rotation.order='YXZ';n0.rotation.y=-1.2;n1.rotation.y=-2.2
 // Where his feet hold on: a twig, below the finished nest, on the unfinished ring, and a leafy spray he strips.
 const at={perch:up(-1.6,2.747,-.371),leaf:up(.95,3.0,-.12)},v=new V(),R0=new T.Euler(0,0,0,'YXZ'),rnd=(a,b)=>a+Math.random()*(b-a),sm=q=>{q=Math.max(0,Math.min(1,q));return q*q*(3-2*q)}
 const hold=(m,o)=>{if(m==='hang')o.set(0,-.178,.052).applyEuler(n0.rotation).add(n0.position);else if(m==='weave')o.set(0,-.168,.026).applyEuler(n1.rotation).add(n1.position);else o.set(...at[m]);return o}
 const yaw={hang:-1.2,weave:-2.2+Math.PI,perch:-1.9,leaf:.8},pitch={hang:.5,weave:-.75,perch:-.15,leaf:.1}
 return actor(()=>weaverActor(...at.perch,yaw.perch),g=>{const u=g.userData,A=new V(),D=new V(),from=new V();let mode='perch',next=null,k=0,left=rnd(2,6),flip=0,ry=yaw.perch,rx=pitch.perch,sw=0,swv=0,ph=0,flap=0,carry=false,len=1
   hold('perch',A)
   const go=m=>{next=m;k=0;from.copy(A);len=Math.max(.35,from.distanceTo(hold(m,D)));u.open(true)}
   return (a,t,dt)=>{k+=dt;const h=habitatClock().hour,day=h>7&&h<18;let bob=0,beat=0
     if(next){const q=Math.min(1,k/(.25+len/2.6)),s=sm(q);hold(next,D);A.lerpVectors(from,D,s);A.y+=Math.sin(Math.PI*q)*(next==='hang'||mode==='hang'?-.16:.12)*Math.min(1,len)
       const w=Math.atan2(D.x-from.x,D.z-from.z),ty=q<.75?w:yaw[next];{const o=wrapA(ty-ry)*Math.min(1,dt*9);ry+=Math.max(-8*dt,Math.min(8*dt,o))}rx+=((q<.75?-.12:pitch[next])-rx)*Math.min(1,dt*7);flap=1;beat=11
       {const o=(next==='hang'&&q>.72?1:0)-flip;flip+=Math.max(-3.2*dt,Math.min(3.2*dt,o*Math.min(1,dt*12)))};if(q>=1){mode=next;next=null;k=0;left=mode==='hang'?rnd(9,15):mode==='weave'?rnd(8,15):mode==='leaf'?rnd(2.5,4.5):rnd(4,11);if(mode==='hang')swv+=.9;if(mode!=='hang')u.open(false)}}
     else{left-=dt;hold(mode,A);{const o=wrapA(yaw[mode]-ry)*Math.min(1,dt*6);ry+=Math.max(-8*dt,Math.min(8*dt,o))}rx+=(pitch[mode]-rx)*Math.min(1,dt*6);{const o=(mode==='hang'?1:0)-flip;flip+=Math.max(-3.2*dt,Math.min(3.2*dt,o*Math.min(1,dt*12)))}
       if(mode==='hang'){const c=k%2.6,on=k>.4&&c<1.75&&left>.5;flap+=((on?1:0)-flap)*Math.min(1,dt*10);beat=6.5;u.open(true);if(on)swv+=Math.sin(k*5.2)*dt*1.6;u.head.rotation.set(-.25+.12*Math.sin(k*7)*flap,.35*Math.sin(k*1.3),0)}
       else if(mode==='weave'||mode==='leaf'){const tug=Math.max(0,Math.sin(k*(mode==='weave'?5.5:4)));u.head.rotation.set(.5*tug-.1,.55*Math.sin(k*1.9),.3*Math.sin(k*2.7));bob=.05*tug}
       else{const c=t*1.1,s=Math.tanh(4*Math.sin(c))*Math.max(0,Math.sin(c*.53));u.head.rotation.set(0,.7*s,.1*s,'YXZ')}
       if(left<=0&&(day||mode!=='perch')){if(mode==='perch')go(Math.random()<.62?'hang':'leaf');else if(mode==='leaf'){carry=true;go('weave')}else{carry=false;go('perch')}}
       if(mode==='weave'&&left<1.5)carry=false}
     u.strip.visible=carry;u.mode=next?'fly':mode;u.flap=flap
     if(mode!=='hang'&&!next)flap=0
     ph+=dt*beat*6.2832;u.wings.forEach((w,i)=>{const s=i?1:-1,b=Math.sin(ph);w.rotation.set(0,s*(1-flap)*1.1,s*(flap*(.25+.85*b)-(1-flap)*.25),'YXZ')})
     // The nest swings under him and settles again when he leaves.
     swv+=(-sw*26-swv*1.5)*dt;sw+=swv*dt;sw=Math.max(-.22,Math.min(.22,sw));n0.rotation.x=sw+.012*Math.sin(t*1.3);n0.rotation.z=sw*.4;n1.rotation.x=.012*Math.sin(t*1.1+1)+(mode==='weave'&&!next?.03*Math.sin(k*5.5):0)
     g.rotation.set(rx+bob,ry,Math.PI*flip,'YXZ');v.set(0,-.046,.006).applyEuler(R0.set(rx+bob,ry,Math.PI*flip,'YXZ'));g.position.copy(A).sub(v)
   }})
}
// Scripps Aviary: the small rainforest birds that were frozen mid-air now really fly. Like the aviary's starlings and
// weavers, each makes short flights between perch spots: a burst of quick wingbeats with brief glides (bounding
// flight), banking into turns, then it lands, folds its wings, looks about for a few seconds and goes again. They stay
// inside the aviary outline and under the netting. Guesses: flight speed, flap rate, perch times, how many fly.
// Shared by static perches and flying actors. A longer bill selects a larger tropical bird.
function aviaryBird(x,y,z,a,body,wing,bill,bl=0,perched=false,kind){
 const g=group(scene,x,y,z,a)
 kind=kind||(bl>=.4?'toucan':'small')
 // Local profiles share a 20.7 cm passerine base. Each variant sets its own tail,
 // bill and scale. The species represented are estimates for these aviaries.
 const finch=kind==='gouldian',dove=kind==='wompoo',pigeon=kind==='crested',outback=finch||dove||pigeon
 const [scale,tail,coat,primaries,beak,breast]={
   // HG 05:17–05:19. Red-headed finch and two distinct pigeon profiles.
   gouldian:[.56,.134,'#299350','#244745','#f1e0b9','#f3cf2d'],
   wompoo:[1.85,.118,'#447736','#214d36','#db4824','#832d58'],
   crested:[1.46,.132,'#a49b92','#4b4757','#373935','#bba6a5'],
   small:[bl>=.2?1.55:1,.111,body,wing,bill||'#d2a338'],
   toucan:[2.49,.111,'#1f1e24','#24242c','#f58a23','#f3eed4'],
   macaw:[2.85,.204,'#217da8','#245084','#292931','#f0ae2e'],
   rock:[1.5,.111,'#ea561e','#372e32','#eaa435'],
   motmot:[1.35,.208,'#527950','#20827e','#232628','#b8945b'],
   oropendola:[1.56,.153,'#352922','#45362a','#efcf96'],
   turaco:[1.6,.16,'#598735','#394777','#bb452c'],
   goaway:[1.85,.168,'#918e83','#433f40','#252224','#f4f2e9'],
   golden:[1.19,.153,'#2d8274','#295290','#212125','#e5a829'],
   bishop:[.58,.088,'#f6d639','#302d24','#322d26','#262323'],
   weaver:[.79,.098,'#ecc83d','#70603a','#34302b'],
   hornbill:[1.92,.171,'#383634','#292725','#e8ae57','#efe1b9'],
   starling:[1,.111,body,wing,'#312b25']
 }[kind]
 g.scale.setScalar(scale)
 if(outback){
   g.userData.kind=kind
   g.userData.hz=finch?8.4:dove?4.7:5.4
 }
 B(g,coat,0,0,0,.034,.034,.061,round)
 B(g,coat,0,.019,.035,.027,.03,.036)
 if(breast)B(g,breast,0,-.009,.024,.031,.031,.045,round)
 if(finch){
   B(g,'#743588',0,.002,.038,.032,.02,.042,round)
   B(g,'#36b1c7',0,.018,-.048,.022,.01,.017)
 }else if(dove){
   B(g,'#852650',0,.011,.043,.035,.038,.037,round)
   B(g,'#f6d63f',0,-.021,-.014,.031,.021,.049,round)
 }
 // The crest, bill and eyes turn together around the base of the skull.
 const head=g.userData.head=limb(g,0,.023,.037,p=>{
   const q=group(p,0,-.023,-.037)
   B(q,finch?'#1f2129':dove?'#c4c4bb':pigeon?'#96969e':coat,0,.033,.052,.024,.024,.028,round)
   if(finch){
     B(q,'#4bcaca',0,.033,.038,.025,.025,.019)
     B(q,'#cc2821',0,.038,.061,.024,.022,.022,round)
     B(q,'#191826',0,.02,.059,.02,.013,.02)
     L(q,beak,[0,.034,.074],[0,.03,.097],.012,cone)
     B(q,'#d55536',0,.03,.095,.003)
   }else if(dove){
     B(q,beak,0,.03,.08,.009,.01,.014)
     L(q,'#edb830',[0,.03,.086],[0,.026,.098],.007,cone)
   }else if(pigeon){
     L(q,'#272432',[0,.046,.042],[0,.09,.019],.008,cone)
     L(q,beak,[0,.031,.071],[0,.027,.095],.007,cone)
     B(q,'#b9b4aa',0,.035,.078,.007,.005,.006)
   }else if(kind==='toucan'||kind==='hornbill'){
     B(q,breast,0,.015,.055,.025,.031,.022)
     B(q,beak,0,.035,.094,.016,.021,.038,round)
     if(kind==='hornbill')B(q,beak,0,.053,.09,.011,.011,.026)
     B(q,'#27252a',0,.031,.123,.012,.016,.011)
     L(q,'#2a2524',[0,.019,.08],[0,.025,.126],.002)}
   else if(kind==='macaw'){
     B(q,'#398758',0,.05,.059,.021,.012,.02)
     B(q,beak,0,.03,.083,.016,.019,.018,round)
     L(q,beak,[0,.032,.094],[0,.008,.094],.009,cone)}
   else L(q,beak,[0,.032,.068],[0,.028,.096+(kind==='small'?bl*.14:0)],kind==='bishop'||kind==='weaver'?.013:.008,cone)
   if(kind==='motmot')B(q,'#2bbcc1',0,.054,.052,.018,.005,.02)
   if(kind==='rock')B(q,coat,0,.048,.06,.013,.031,.032,round)
   if(kind==='goaway'||kind==='turaco')for(let j=-1;j<=1;j++)B(q,coat,j*.008,.062,.034,.007,.024,.009).rotation.x=-.55
   for(const s of [-1,1]){
     if(kind==='macaw'||kind==='turaco'||kind==='toucan')
       B(q,kind==='toucan'?'#459ab1':'#efeade',s*.019,.036,.059,.008,.011,.017)
     if(['motmot','bishop','weaver'].includes(kind))B(q,'#272626',s*.017,.034,.06,.01,.009,.021)
     if(pigeon||dove)B(q,pigeon?'#cd5e40':'#e1a853',s*.022,.038,.062,.005,.008,.008)
     B(q,'#171515',s*.024,.038,.062,.0047)
     B(q,'#faf4dd',s*.027,.039,.064,.0016)
   }
 })
 // Short glances separated by still intervals. Keep the feet planted.
 g.userData.glance=(t,phase)=>{
   const cycle=t*(.83+.07*phase)+phase*3
   const turn=Math.tanh(4*Math.sin(cycle))*Math.max(0,Math.sin(cycle*.53))
   head.rotation.set(.27*Math.max(0,Math.sin(cycle*1.84))**4,.68*turn,.095*turn,'YXZ')
 }
 for(const s of [-1,1]){
   if(kind==='motmot'){
     L(g,primaries,[s*.006,0,-.034],[s*.009,-.009,-.195],.002)
     B(g,primaries,s*.009,-.008,-.19,.008,.004,.018)}
   else{
     const len=(tail-.033)/2
     B(g,kind==='oropendola'?'#f4cd38':primaries,s*.008,-.009,-.033-len,.014,.007,len,round)}
   if(finch)L(g,'#202030',[s*.004,-.009,-.08],[s*.004,-.009,-tail],.002,cone)
   if(pigeon)B(g,'#ebe8dc',s*.008,-.01,-tail+.003,.012,.006,.006)
 }
 const feet=p=>{
   for(const s of [-1,1]){
     const c=dove||pigeon?'#b75458':'#65523a'
     L(p,c,[s*.013,-.026,0],[s*.013,-.05,0],.0028)
     for(const j of [-1,1])L(p,outback?c:'#695438',[s*.013,-.05,0],[s*.013+j*.006,-.051,.012],.0016)
     if(outback)L(p,c,[s*.013,-.05,0],[s*.013,-.051,-.009],.0016)
   }
 }
 const folded=p=>{
   for(const s of [-1,1]){
     B(p,primaries,s*.027,.004,-.023,.011,.026,.061)
     for(let j=0;j<3;j++)B(p,kind==='rock'?'#a3a5a2':coat,s*.033,.012-j*.009,-.018,.005,.007,.024)
     if(dove)L(p,'#ebc342',[s*.038,.021,-.024],[s*.038,-.009,-.045],.004)
     if(pigeon){
       B(p,'#366a65',s*.037,.005,-.039,.004,.01,.018)
       B(p,'#694e79',s*.037,-.007,-.037,.004,.005,.012)
       for(let j=0;j<4;j++)L(p,'#373537',[s*.038,.021-j*.006,-.012],[s*.038,.019-j*.006,.004],.0017)
     }
   }
 }
 if(perched||!outback)feet(g)
 else{
   const toes=g.userData.toes=limb(g,0,0,0,feet)
   const mantle=g.userData.mantle=limb(g,0,0,0,folded)
   mantle.visible=false
   toes.rotation.x=1.05
 }
 if(perched)folded(g)
 if(!perched) g.userData.legs=[-1,1].map(s=>limb(g,s*.026,.014,0,p=>{
   B(p,primaries,s*.064,0,-.009,.071,.009,.038,round)
   for(let i=0;i<5;i++)B(p,kind==='turaco'?'#b73433':primaries,s*(.12-.002*(i-2)**2),0,-.046+i*.014,.044,.005,.009).rotation.y=s*.32
   B(p,coat,s*.037,.005,.002,.046,.007,.026)
   if(dove)B(p,'#ebc342',s*.071,.01,-.007,.004,.002,.028)
   if(pigeon){
     B(p,'#366a65',s*.083,.01,-.016,.018,.003,.014)
     for(let i=0;i<4;i++)B(p,'#363336',s*(.03+i*.009),.012,.009,.002,.002,.015)
   }
 }))
 g.userData.species=({gouldian:'Gouldian finch',wompoo:'wompoo fruit dove',crested:'crested pigeon',small:'bird',rock:'cock-of-the-rock',goaway:'go-away-bird',golden:'golden-breasted starling',bishop:'bishop bird'})[kind]||kind
 return g
}
function flitter(g,poly,ceiling,lowBranch=false,returnSeat=null,clearSeat=null){
 const wings=g.userData.legs,neutral=new T.Quaternion()
 const xs=poly.map(q=>q[0]),zs=poly.map(q=>q[1]),x0=Math.min(...xs),x1=Math.max(...xs),z0=Math.min(...zs),z1=Math.max(...zs)
 const spot=()=>{
   for(let i=0;i<40;i++){
     const x=x0+Math.random()*(x1-x0),z=z0+Math.random()*(z1-z0)
     if(!insideBy(x,z,poly,1.5)||clearSeat&&!clearSeat(x,z))continue
     const f=H(x,z)
     return [x,Math.min(ceiling,f+1.2+Math.random()*Math.max(.5,ceiling-f-2)),z]
   }
   return null
 }
 // Give each flying bird real perches at the ends of its flights.
 const start=g.position.toArray(),other=returnSeat||spot(),seats=other?[start,other]:[start]
 for(const seat of returnSeat?[]:seats){
   const [x,y,z]=seat
   const h=y-.052*g.scale.y-.017
   if(lowBranch&&seat===start){
     L(scene,'#5c462e',[x-.65,H(x-.65,z),z],[x-.5,h,z],.068)
     L(scene,'#70543a',[x-.53,h,z],[x+.36,h,z],.017)
     continue
   }
   L(scene,'#70543a',[x-.38,h,z],[x+.38,h,z],.017)
   for(const s of [-1,1])L(scene,'#685a43',[x+s*.34,h,z],[x+s*.34,ceiling+.85,z],.005)}
 // Outback perches are part of the enclosure. Match the folded profile
 // on both landings, and pull the feet clear while in flight.
 const {mantle,toes,hz}=g.userData
 function land(){
   mantle.visible=true;toes.rotation.x=0
   for(const w of wings)w.visible=false
   g.rotation.x=g.rotation.z=0
 }
 if(mantle)land()
 let from=null,to=null,u=0,len=1,rest=(lowBranch?10:.5)+Math.random()*3,roll=0,at=0
 return (a,t,dt)=>{
   const p=g.position
   if(rest>0){
     // Pivot before pushing off. Otherwise the bird flies backwards at
     // the start of each return flight while its heading catches up.
     if(returnSeat&&rest<.58){
       const next=seats[1-at],turn=Math.atan2(next[0]-p.x,next[2]-p.z)-g.rotation.y
       g.rotation.y+=Math.atan2(Math.sin(turn),Math.cos(turn))*Math.min(1,dt/rest)
     }
     rest-=dt
     if(!mantle)wings.forEach((w,i)=>{
       w.rotation.set(0,(i?1:-1)*1.49,(i?1:-1)*1.35,'ZYX')
       w.scale.x=.49})
     g.rotation.z=g.rotation.x=0
     g.userData.glance(t,a.seed)
     if(rest<=0){at=1-at;to=seats[at];if(!to){rest=2;return}from=[p.x,p.y,p.z];u=0;len=Math.hypot(to[0]-p.x,to[1]-p.y,to[2]-p.z)}
     return}
   g.userData.head.quaternion.rotateTowards(neutral,dt*5)
   u=Math.min(1,u+dt*(returnSeat?2.4:4.5)/Math.max(1,len));const k=u*u*(3-2*u)
   const nx=from[0]+(to[0]-from[0])*k,nz=from[2]+(to[2]-from[2])*k,ny=Math.min(ceiling,from[1]+(to[1]-from[1])*k+Math.sin(Math.PI*u)*Math.min(1.5,len*.15))
   const head=Math.atan2(nx-p.x,nz-p.z),turn=Math.atan2(Math.sin(head-g.rotation.y),Math.cos(head-g.rotation.y))
   if(Math.hypot(nx-p.x,nz-p.z)>.001){g.rotation.y+=turn*Math.min(1,dt*10)}
   roll+=(-turn*3-roll)*Math.min(1,dt*6);g.rotation.z=Math.max(-.6,Math.min(.6,roll))
   g.rotation.x=Math.max(-.5,Math.min(.5,-(ny-p.y)/Math.max(.001,dt)*.08));p.set(nx,ny,nz)
   if(mantle){
     mantle.visible=false;toes.rotation.x=1.05*Math.min(1,u*5,(1-u)*5)
     for(const w of wings)w.visible=true
   }
   const flapping=!!mantle||Math.sin(t*2.2+a.seed)>-.3||u<.2||u>.8
   wings.forEach((w,i)=>{w.scale.x=1;w.rotation.set(0,0,(i?-1:1)*(flapping?.75*Math.sin(t*(hz?hz*2*Math.PI:28)+a.seed):-.1))})
   if(u>=1){if(mantle)land();rest=(lowBranch&&at===0?10:2)+Math.random()*6}
 }
}

// Eagle Trail and the California condor habitat: the big raptors live like real aviary birds. Mostly they sit still on
// their perch, turning their heads slowly to watch. Now and then a condor or eagle stands with wings spread wide for a
// while, sunning and drying as vultures and eagles do. Rarely (every minute or two) one launches, crosses the aviary
// with a few slow, deep wingbeats and a glide, and lands on another free perch. Guesses: how often they fly or spread
// their wings, flight speed, the wing length when spread.
const wrapA=d=>Math.atan2(Math.sin(d),Math.cos(d))
// California condors gather the sun (SDZWA fact sheet "California Condor", Behavior & Ecology, updated 2026-05-01:
// "During the morning hours, California Condors are often observed with their wings open, oriented towards the sun",
// to dry their feathers and warm up after cool nights; Activity Cycle: "Extend wings in the morning sun"). In the
// morning (sun low in the east, or 7:30-10:30 when the sun position is unknown) a condor resting on its perch turns
// to face the sun and holds its wings open for 40-120 s, most rests, and flies less. Estimates: the hours, how long,
// how often, facing the sun rather than turning its back to it.
function condorMorning(){const sp=habitatClock().sun
 if(sp&&isFinite(sp.alt))return sp.alt>.03&&sp.alt<.6&&Math.sin(sp.az)>0?Math.atan2(Math.sin(sp.az),-Math.cos(sp.az)):null
 const h=habitatClock().hour;return h>=7.5&&h<10.5?1.9:null}
// The two California condors meet on the low rock: one flies in beside the other, they preen each other's necks by
// turns and rub heads with necks crossed, then one leaves. Sources and guesses are in habitats/california-condor.md.
const CONDOR_MEET=27
function condorNeck(g,q,dt){
 const u=g.userData,h=u.head,c=u.nk||(u.nk=[0,0,0,0,0,0]),e=Math.min(1,dt*3.2);let far=0
 for(let i=0;i<6;i++){c[i]+=((q?q[i]:0)-c[i])*e;far=Math.max(far,Math.abs(c[i]))}
 if(!q&&far<.004){h.position.set(0,.914,.089);h.rotation.z=0;u.neck.visible=false;u.nk=null;return}
 h.position.set(c[0],.914+c[1],.089+c[2]);h.rotation.set(c[3],c[4],c[5])
 const n=u.neck,d=u.nd||(u.nd=new V());d.set(c[0],.914+c[1]-.79,.089+c[2]-.05);n.visible=true;n.scale.set(1,Math.max(.05,d.length()),1);n.quaternion.setFromUnitVectors(u.up||(u.up=new V(0,1,0)),d.normalize())
}
// i: which seat, 0 or 1. Each preens while the other bows its head, with the crossed necks in between.
function condorPose(i,k,t){
 const turn=k>2&&k<10?0:k>=17.5&&k<25?1:-1,n=Math.sin(t*13)
 if(turn===i)return [.03,.015+.03*Math.sin(t*.9),.175+.012*n,.62+.09*n,.22*Math.sin(t*.7),.3]
 if(turn===1-i)return [-.035,-.055,.055,.75+.05*Math.sin(t*.8),.15,-.42+.1*Math.sin(t*.7)]
 if(k>=10&&k<17.5){const w=Math.sin(t*1.7);return [.085,.05+.035*w*(i?1:-1),.2,.18+.12*w,-.25,.16*w]}
 return null
}
function perchFlier(g,perches,busy,at,face,kind){
 const pair=busy.pair,me=pair&&{g,i:pair.birds.length,fly:null,at:()=>at};if(me)pair.birds.push(me)
 const [wl,wr]=g.userData.legs,head=g.userData.head,big=kind==='condor'||kind==='cal'
 let rest=8+Math.random()*30,sun=0,spread=0,fly=null,u=0,yaw=g.rotation.y
 const wings=(o,flap)=>{spread+=(o-spread)*Math.min(1,flap?1:.05);const f=flap||0
   wl.rotation.z=-.12-spread*1.45+f;wr.rotation.z=.12+spread*1.45-f;wl.scale.y=wr.scale.y=1+spread*(g.userData.extension-1)
   // Roll the blade about its long axis as the torso pitches forward in flight.
   wl.rotation.y=-g.rotation.x;wr.rotation.y=g.rotation.x;head.rotation.x=-.85*g.rotation.x}
 return (a,t,dt)=>{
   const p=g.position
   if(me){
     // The first bird keeps the time for both.
     const D=pair,o=D.birds[1-me.i];me.free=!fly&&sun<=0&&spread<.05
     if(me.i===0&&o){
       if(D.on){const m=D.on;m.k+=dt;if(m.ph==='come'&&m.here===2){m.ph='meet';m.k=0}else if(m.ph==='meet'&&m.k>CONDOR_MEET){D.on=null;D.next=140+Math.random()*160;m.guest.go=true}else if(m.ph==='come'&&m.k>40){D.on=null;D.next=30;for(const b of D.birds){b.role=null;b.go=true}}}
       else if((D.next-=dt)<=0){if(me.free&&o.free){const host=o.at()===D.rock?o:me.at()===D.rock?me:!busy.has(D.rock)?D.birds[Math.random()*2|0]:null;if(host){const guest=D.birds[1-host.i];D.on={k:0,ph:'come',here:0,host,guest};const w=guest.g.position,away=q=>Math.hypot(q[0]-w.x,q[2]-w.z);guest.role=away(D.seats[0])<away(D.seats[1])?0:1;host.role=1-guest.role}else D.next=10}else D.next=3}
     }
     if(D.on&&me.role!=null&&!fly){
       const m=D.on,seat=D.seats[me.role],dx=seat[0]-p.x,dz=seat[2]-p.z,d=Math.hypot(dx,dz)
       if(d>1){ // The host lands first.
         if(me===m.host||m.landed){if(me===m.host)busy.add(D.rock);busy.delete(at);at=me===m.host?D.rock:-1;fly={from:[p.x,p.y,p.z],to:seat,len:Math.max(1,d)};u=0}
         else{wings(0);condorNeck(g,null,dt);return}
       }else{
         if(me===m.host&&d<.01)m.landed=true
         if(d>.004){const v=Math.min(d,.3*dt);p.x+=dx/d*v;p.z+=dz/d*v}p.y=seat[1]+(d>.02?.03*Math.abs(Math.sin(t*7)):0)
         const q=D.seats[1-me.role],off=wrapA(Math.atan2(q[0]-seat[0],q[2]-seat[2])-g.rotation.y);g.rotation.y+=Math.max(-1.1*dt,Math.min(1.1*dt,off));g.rotation.x*=.9;wings(0)
         if(!me.set&&d<.01&&Math.abs(off)<.05&&spread<.1){me.set=true;m.here++}
         condorNeck(g,m.ph==='meet'?condorPose(me.role,m.k,t):null,dt);g.userData.meet=m.ph==='meet'?m.k:0
         return}}
     else if(!D.on&&me.role!=null&&!fly){ // The guest flies off. The host steps back to the middle.
       g.userData.meet=0;me.set=false
       if(g.userData.neck.visible||!me.go&&o.role!=null){condorNeck(g,null,dt);wings(0);return}
       if(me.go){const free=perches.map((q,i)=>i).filter(i=>!busy.has(i));if(!free.length)free.push(0);const to=free[Math.random()*free.length|0];me.go=false;me.role=null;busy.delete(at);busy.add(to);fly={from:[p.x,p.y,p.z],to:perches[to],len:Math.hypot(perches[to][0]-p.x,perches[to][2]-p.z)};at=to;u=0;rest=40+Math.random()*70}
       else{const q=perches[D.rock],dx=q[0]-p.x,dz=q[2]-p.z,d=Math.hypot(dx,dz),v=Math.min(d,.25*dt);if(d>.004){p.x+=dx/d*v;p.z+=dz/d*v;p.y=q[1]+.03*Math.abs(Math.sin(t*7));wings(0);return}p.set(...q);me.role=null;rest=Math.max(rest,20)}
     }
   }
   if(!fly){
     head.rotation.y=.9*Math.sin(t*.23+a.seed)*Math.max(0,Math.sin(t*.07+a.seed*2))
     if(kind==='cal'&&(a.mc=(a.mc||0)-dt)<=0){a.mc=5;a.mo=condorMorning()}
     const sy=sun>0&&a.mo!=null?a.mo:null;g.userData.sunning=sy!=null
     g.rotation.y+=wrapA((sy??face+Math.sin(a.seed*5)*.6)-g.rotation.y)*Math.min(1,dt*(sy!=null?.5:.8));g.rotation.x*=.9
     if(sun>0){sun-=dt;wings(1)}else wings(0)
     rest-=dt
     if(rest<=0){const free=perches.map((q,i)=>i).filter(i=>!busy.has(i))
       if(free.length&&Math.random()<(a.mo!=null?.2:.6)){const to=free[Math.floor(Math.random()*free.length)];busy.delete(at);busy.add(to)
         fly={from:[p.x,p.y,p.z],to:perches[to],len:Math.hypot(perches[to][0]-p.x,perches[to][2]-p.z)};at=to;u=0}
       else sun=a.mo!=null?40+Math.random()*80:5+Math.random()*10
       rest=40+Math.random()*70}
     return}
   u=Math.min(1,u+dt*(big?3.5:4.5)/Math.max(2,fly.len));const k=u*u*(3-2*u),f=fly.from,q=fly.to
   p.set(f[0]+(q[0]-f[0])*k,f[1]+(q[1]-f[1])*k+Math.sin(Math.PI*u)*Math.min(2.5,fly.len*.25),f[2]+(q[2]-f[2])*k)
   g.rotation.y+=wrapA(Math.atan2(q[0]-f[0],q[2]-f[2])-g.rotation.y)*Math.min(1,dt*6)
   g.rotation.x=1.31*Math.min(1,u*5,(1-u)*4)
   const flapping=u<.3||u>.8
   spread=1;wings(1,flapping?.55*Math.sin(t*(big?6:8)):.05)
   if(u>=1){fly=null;spread=1}
 }
}

// Hippo Trail: river hippos the way visitors actually see them. They float low with just the back, eyes, ears and
// nostrils above water, drifting slowly and flicking their ears. Every minute or so one sinks out of sight and walks the
// pool bottom (hippos can't swim; they bounce along the floor), then comes up somewhere else with a snort of spray and a
// ripple, ears flicking water off. Rarely one gives the famous wide-open yawn, showing its tusks. Guesses: how long they stay under (real adults up to ~5 min; shortened), how often they yawn.
function hippoActor(x,z,a,s){
 const g=group(scene,x,0,z,a),c='#7a6a68',pink='#c98f88';g.scale.setScalar(s)
 // The waterline is relative to the middle of the barrel. Feet are .88 m below the origin.
 mammalContour(g,c,[[-1.58,.01,0,0],[-1.52,0,.327,.342],[-1.327,-.027,.57,.552],[-.992,-.023,.704,.661],
   [-.632,-.018,.777,.722],[-.217,-.021,.792,.731],[.232,-.012,.748,.702],[.53,-.009,.695,.682],
   [.791,.035,.607,.562],[1.042,.112,.473,.364],[1.239,.142,0,0]],true)
 g.userData.legs=[[-.39,.49],[.39,.49],[-.39,-.97],[.39,-.97]].map(([lx,lz])=>limb(g,lx,-.29,lz,p=>{
   B(p,c,0,-.14,0,.25,.39,.27,round);B(p,c,0,-.46,.035,.2,.13,.23,round)
   for(const i of [-1.5,-.5,.5,1.5])B(p,'#61524f',i*.083,-.536,.226-.03*Math.abs(i),.046,.048,.07)}))
 g.userData.tail=limb(g,0,.15,-1.49,p=>L(p,c,[0,0,0],[0,-.33,-.13],.045))
 const head=g.userData.head=limb(g,0,.27,.92,h=>{
   B(h,c,0,0,.28,.55,.46,.59,round)
   mammalContour(h,c,[[.353,.032,.382,.267],[.61,.027,.467,.243],[.815,.016,.539,.241],[1.053,0,.532,.228],[1.238,-.015,.433,.187],[1.317,-.02,.28,.145],[1.35,-.027,0,0]],true)
   for(const side of [-1,1])for(let i=0;i<5;i++)B(h,'#524441',side*(.212+i*.049),-.046+.037*(i%2),1.327-.017*i,.011)
   for(const e of [-1,1]){
     B(h,c,e*.31,.36,.47,.126,.147,.15,round);B(h,'#1c1a19',e*.366,.414,.584,.045)
     B(h,c,e*.21,.22,1.1,.13,.12,.14,round);B(h,'#3a2f2e',e*.21,.315,1.168,.064,.035,.052)}})
 head.userData.ears=[-1,1].map(e=>limb(head,e*.36,.31,.05,q=>{B(q,c,e*.023,.069,0,.094,.14,.048,round);B(q,pink,e*.03,.09,.035,.058,.084,.022)}))
 head.userData.jaw=limb(head,0,-.185,.31,j=>{B(j,c,0,-.067,.55,.52,.16,.51,round);B(j,pink,0,.055,.55,.445,.051,.445,round)
   for(const e of [-1,1])mammalTail(j,'#efe8d8',[[e*.36,0,.77],[e*.376,.141,.826],[e*.371,.265,.776]],.061,.012)})
 const ring=new T.Mesh(new T.RingGeometry(.97,1,48),new T.MeshBasicMaterial({color:'#ffffff',transparent:true,opacity:0,depthWrite:false}))
 ring.rotation.x=-Math.PI/2;g.add(ring);g.userData.ring=ring
 // Two small sprays follow the nostrils, including during a sleeping breath.
 const mist=[]
 for(const side of [-1,1])for(let i=0;i<12;i++)mist.push(side*(.21+.085*Math.sin(i*2)),.035+i*.016,.08*Math.cos(i*4))
 const spray=new T.BufferGeometry();spray.setAttribute('position',new T.Float32BufferAttribute(mist,3))
 const puff=new T.Points(spray,new T.PointsMaterial({size:.026,transparent:true,opacity:0,depthWrite:false}))
 puff.visible=false;puff.position.set(0,.32,1.16);head.add(puff);g.userData.puff=puff
 g.userData.species='hippopotamus'
 return g
}
// The herd (SDZWA story "Every Day's a Pool Party", 2026-07-01): three adult females, "the bloat". Funani is the matriarch;
// Amahle, her daughter, was born in 2020 and is the youngest; Lupe ("Guadelupe") is an unrelated adult "in her 20s".
// "Funani can often be found where she can keep an eye on both Amahle and Lupe", "Funani and Lupe often keep their
// distance from each other, but Amahle has the best of both worlds with them." So Amahle is adult-sized now (no calf),
// Funani and Lupe pick spots well apart (at least ~7 m where the pool allows), Amahle often settles near one or the other,
// and Funani, resting at the surface, slowly turns to face the other two. Estimates: sizes (Funani 1, Lupe 0.97, Amahle
// 0.9 at six years old), the spacing distances, how often Amahle goes to each, and which starting spot is whose.
function hippoSpot(g,herd,free){const i=herd.list.indexOf(g),n=herd.names[i],by=k=>herd.list[herd.names.indexOf(k)]
 let best=null
 for(let k=0;k<14;k++){const q=free();if(!q)continue
   if(n==='Amahle'){const m=by(Math.random()<.5?'Funani':'Lupe');if(!m)return q;const d=Math.hypot(q[0]-m.position.x,q[1]-m.position.z);if(d>2.5&&d<6)return q;if(!best||Math.abs(d-4)<best[2])best=[q[0],q[1],Math.abs(d-4)];continue}
   const o=by(n==='Funani'?'Lupe':'Funani');if(!o)return q;const d=Math.hypot(q[0]-o.position.x,q[1]-o.position.z);if(d>=7)return q;if(!best||-d<best[2])best=[q[0],q[1],-d]}
 return best?[best[0],best[1]]:free()}
// Dozing under water (San Diego Zoo Animals & Plants "Hippo": "they can hold their breath for five minutes or longer when
// submerged. Hippos can even sleep underwater, using a reflex that allows them to bob up, take a breath, and sink back down
// without waking up"). Sometimes, instead of walking off under water, a resting hippo sinks where it is and dozes for 2-4
// minutes; every minute or so it rises in the same spot, head tipped up, until just the nostrils and eyes break the surface, snorts a little
// spray, and sinks back without moving off. Keeper feeding wakes it. Estimates: how often they doze (40% of dives), how long,
// the breath interval (shortened from the real five minutes or more, as the other dives are).
function hippoLife(g,poly,lvl,lure,herd){
 const head=g.userData.head,[el,er]=head.userData.ears,jaw=head.userData.jaw,ring=g.userData.ring,puff=g.userData.puff,s=g.scale.x
 const xs=poly.map(q=>q[0]),zs=poly.map(q=>q[1]),x0=Math.min(...xs),x1=Math.max(...xs),z0=Math.min(...zs),z1=Math.max(...zs)
 // Keep the footprint on the level part of the bed even when turning.
 const floor=herd?H(g.position.x,g.position.z):lvl-2.25
 const clear=(x,z)=>{
   if(!insideBy(x,z,poly,2.2*s))return false
   if(herd)for(let i=0;i<8;i++){
     const a=i*Math.PI/4
     if(H(x+1.52*s*Math.cos(a),z+1.52*s*Math.sin(a))>floor+.005)return false
   }
   return true
 }
 const free=()=>{for(let i=0;i<40;i++){const x=x0+Math.random()*(x1-x0),z=z0+Math.random()*(z1-z0);if(clear(x,z))return [x,z]}return null}
 const spot=()=>herd?hippoSpot(g,herd,free):free()
 const top=-.49*s,low=floor-lvl+.88*s
 g.position.y=lvl+top;head.rotation.x=-.10
 let surfacing=false,doze=0,breath=0,nextB=0,goal=null,depth=top,up=20+Math.random()*50,under=0,splash=0,flick=0,yawn=0,nextYawn=60+Math.random()*120
 return (a,t,dt)=>{
   const p=g.position
   const want=lure&&lure.on&&!lure.eaten&&(!lure.by||lure.by===a)
   if(want){lure.by=a;under=0;goal=[lure.x,lure.z];const d=Math.hypot(lure.x-g.position.x,lure.z-g.position.z)
     if(d<2.2*s&&yawn<=0){yawn=4;lure.chomp=2.2}}
   if(lure&&lure.by===a&&lure.chomp>0){lure.chomp-=dt;if(lure.chomp<=0){lure.eaten=true;lure.by=null;splash=.6}}
   if(lure&&lure.by===a&&!lure.on)lure.by=null
   if(want)doze=0
   if(want);else if(doze>0){doze-=dt;nextB-=dt;goal=null;if(nextB<=0&&breath<=0&&doze>5){breath=4;nextB=50+Math.random()*50}
     if(breath>0){breath-=dt;if(breath<2.4&&breath+dt>=2.4){splash=.6;flick=.8}}
     if(doze<=0){up=45+Math.random()*60;breath=0}}
   else if(under>0){under-=dt;if(!goal)goal=spot()
     if(under<=0){surfacing=true;up=45+Math.random()*60}}
   else{up-=dt;nextYawn-=dt
     if(up<=0&&yawn<=0){if(Math.random()<.4){doze=120+Math.random()*120;nextB=40+Math.random()*30;goal=null}else{under=15+Math.random()*20;goal=spot()}}
     if(nextYawn<=0&&yawn<=0&&depth>top-.1){yawn=4;nextYawn=150+Math.random()*150;stir(g.position.x,g.position.z,4)}
     if(Math.random()<dt/6)flick=.5}
   const spd=under>0||want?.6:.12
   if(goal){const dx=goal[0]-p.x,dz=goal[1]-p.z
     if(Math.hypot(dx,dz)<(want?1.6*s:.8))goal=null
     else{const off=wrapA(Math.atan2(dx,dz)-g.rotation.y);g.rotation.y+=Math.max(-.4*dt,Math.min(.4*dt,off))
       const v=spd*dt*Math.max(0,Math.cos(off)),nx=p.x+Math.sin(g.rotation.y)*v,nz=p.z+Math.cos(g.rotation.y)*v
       if(clear(nx,nz)){p.x=nx;p.z=nz}else goal=null}}
   else if(under<=0&&doze<=0&&!want&&Math.random()<dt/25)goal=spot()
   else if(herd&&herd.watch===g&&under<=0&&doze<=0&&!want&&yawn<=0){const o=herd.list.filter(q=>q!==g);if(o.length===2){const mx=(o[0].position.x+o[1].position.x)/2,mz=(o[0].position.z+o[1].position.z)/2,off=wrapA(Math.atan2(mx-p.x,mz-p.z)-g.rotation.y);g.rotation.y+=Math.max(-.15*dt,Math.min(.15*dt,off))}}
   const dz=doze>0&&!want,want2=under>0?low:dz?(breath>0?top-.24*s:low):top
   depth+=(want2-depth)*Math.min(1,dt*(under>0?.6:dz?(breath>0?1.6:.8):.9));g.userData.doze=dz?(breath>0?2:1):0
   // Take short steps on the bottom. Settle flat while resting and
   // fade surface bobbing out as the feet touch the bed.
   const stride=goal?.24*Math.sin(t*3):0
   g.userData.legs.forEach((leg,i)=>leg.rotation.x=stride*(i===1||i===2?1:-1))
   const foot=Math.max(.59,.246*Math.abs(Math.sin(stride))+.536*Math.cos(stride)+.048)
   p.y=lvl+Math.max(low+(foot-.59)*s,depth+.03*Math.sin(t*.7+a.seed)*Math.min(1,(depth-low)*3))
   if(yawn>0){yawn-=dt;const k=Math.sin(Math.PI*Math.min(1,(4-yawn)/4));head.rotation.x=-.10-.65*k;jaw.rotation.x=1.25*k}
   else if(dz&&breath>0){head.rotation.x+=(-.35-head.rotation.x)*Math.min(1,dt*2)}
   else{head.rotation.x+=(-.10-head.rotation.x)*Math.min(1,dt*3);jaw.rotation.x*=.9}
   if(flick>0){flick-=dt;const f=.7*Math.sin(t*30);el.rotation.z=f;er.rotation.z=-f}else{el.rotation.z*=.8;er.rotation.z*=.8}
   if(surfacing&&p.y+.68*s>lvl){surfacing=false;splash=1;flick=1.2}
   splash=Math.max(0,splash-dt*.5);ring.visible=depth>top-.6;waterRing(g,ring,(lvl-p.y)/s+.03)
   const r=1+(1-splash)*.32+.03*Math.sin(t*2);ring.scale.set(r*.87,r*1.68,1);ring.material.opacity=.09+splash*.32
   puff.visible=splash>.4;puff.material.opacity=Math.max(0,(splash-.4)*1.2);puff.position.y=.32+(1-splash)*.58
 }
}
// The cleaning crew: bright cichlids swim round the hippos and peck their skin clean. Most of the school keeps with one
// hippo or another, and a few loiter by the glass. Sources and guesses are in habitats/hippo.md.
function cichlidShape(){const pos=[],col=[],put=(a,k)=>{pos.push(...a);col.push(k,k,k)}
 const body=new T.SphereGeometry(1,10,8).toNonIndexed().attributes.position
 for(let i=0;i<body.count;i++){const x=body.getX(i),y=body.getY(i),z=body.getZ(i),w=1-.45*Math.max(0,-z)**2;put([x*.021*w,y*.041*w,z*.078],1-.28*Math.max(0,y)-(z>.72?.12:0))}
 const fin=(a,b,c,k)=>{for(const q of [a,b,c])put(q,k)}
 fin([0,0,-.062],[0,.04,-.112],[0,-.04,-.112],.8);fin([0,.012,-.066],[0,-.012,-.066],[0,0,-.105],.8)
 fin([0,.03,.035],[0,.066,-.05],[0,.02,-.062],.62);fin([0,-.03,-.012],[0,-.06,-.055],[0,-.018,-.062],.7)
 for(const e of [-1,1]){fin([e*.018,-.004,.03],[e*.046,-.022,-.004],[e*.018,-.018,.012],.75)
   fin([e*.0175,.017,.055],[e*.0175,.017,.043],[e*.0185,.006,.049],.08)}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('color',new T.Float32BufferAttribute(col,3));g.computeVertexNormals();return g}
// How wide a hippo's barrel is at z along it, as a share of its widest.
function hippoGirth(z){return Math.sqrt(Math.max(0,1-(z/1.6)**4))}
function cichlids(poly,lvl,herd){
 const N=78,cx=-100,cz=403,F=[],xs=poly.map(q=>q[0]),zs=poly.map(q=>q[1]),rnd=(a,b)=>a+Math.random()*(b-a)
 const wet=(x,z)=>insideBy(x,z,poly,.35)&&H(x,z)<lvl-.5
 const open=()=>{let best=null;for(let i=0;i<30;i++){const x=rnd(Math.min(...xs),Math.max(...xs)),z=rnd(Math.min(...zs),Math.max(...zs));if(!wet(x,z))continue;const d=nearest(x,z)?.d??9;if(!best||d<best[1])best=[[x,rnd(Math.max(H(x,z),lvl-2.2)+.25,lvl-.3),z],d];if(d<3.5)break}return best&&best[0]}
 const shoal={at:null,next:0}
 let mesh
 actor(()=>{const g=group(scene,cx,lvl,cz,0);mesh=new T.InstancedMesh(cichlidShape(),new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}),N)
   mesh.frustumCulled=false;mesh.raycast=()=>{};const c=new T.Color()
   for(let i=0;i<N;i++)mesh.setColorAt(i,c.set(['#ffd21f','#2f8dff','#ff8a1f','#ffd21f','#58b9ff','#f4f0dc'][(i*5+(i/6|0))%6]))
   g.add(mesh);g.userData.species='cichlid';g.userData.fish=F;g.userData.school=mesh;return g},()=>{
   for(let i=0;i<N;i++){const near=i%13<9?herd.list[i%herd.list.length]:null,q=open()||[cx,lvl-.8,cz],p=near?near.localToWorld(new V((i%2?1:-1)*rnd(1,1.5),rnd(-.7,.2),rnd(-1.4,1))):new V(...q)
     if(!wet(p.x,p.z))p.set(...q)
     F.push({p,v:new V(),yaw:Math.random()*6.3,pit:0,s:rnd(1,1.5),near,at:null,next:0,peck:0,ph:Math.random()*6.3,side:i%2?1:-1,a:0,z:0,off:.4,swap:rnd(20,70)})}
   const want=new V(),l=new V(),n=new V(),m=new T.Matrix4(),Q=new T.Quaternion(),E=new T.Euler(0,0,0,'YXZ'),sc=new V()
   return (a,t,dt)=>{shoal.next-=dt;if(shoal.next<=0||!shoal.at){shoal.at=open()||shoal.at;shoal.next=rnd(12,28)}
    for(let i=0;i<N;i++){const f=F[i],h=f.near
     f.next-=dt;f.swap-=dt
     if(f.swap<=0){f.swap=rnd(25,80);f.near=Math.random()<.3?null:herd.list[Math.floor(Math.random()*herd.list.length)];f.next=0;f.peck=0;f.at=null;continue}
     if(h){
       if(f.next<=0){f.peck=!f.peck&&Math.random()<.6?1:0;f.next=f.peck?rnd(3,5.5):rnd(1.2,3.5);if(Math.random()<.15)f.side=-f.side
         f.a=rnd(-.95,.3);f.z=rnd(-1.15,.75);f.off=f.peck?0:rnd(.2,.75)}
       // A place on the hippo's side, and the way out from the skin there.
       const w=hippoGirth(f.z),b=Math.cos(f.a)*f.side,q=Math.sin(f.a)
       n.set(b/.8,q/.74,0).normalize().transformDirection(h.matrixWorld)
       want.set(b*.79*w,q*.73*w-.02,f.z).applyMatrix4(h.matrixWorld).addScaledVector(n,f.off+(f.peck?.082*f.s+.012*Math.sin(t*13+f.ph):0))
       want.y=Math.min(want.y,lvl-.13)
     }else{if(f.next<=0||!f.at||f.sh!==shoal.at){f.sh=shoal.at;if(!f.sh)continue;const x=f.sh[0]+rnd(-1.5,1.5),z=f.sh[2]+rnd(-1.5,1.5);f.at=wet(x,z)?[x,f.sh[1]+rnd(-.5,.5),z]:[...f.sh];f.next=rnd(2,6)}want.set(...f.at)}
     l.copy(want).sub(f.p);const d=l.length(),top=h?Math.min(1.3,.22+d*.75):.24,sp=Math.min(top,d*2.2);if(d>1e-5)l.multiplyScalar(sp/d)
     f.v.lerp(l,Math.min(1,dt*(d<.25?6:2.6)));n.multiplyScalar(-1)
     let x=f.p.x+f.v.x*dt,y=f.p.y+f.v.y*dt,z=f.p.z+f.v.z*dt
     // Round the hippos, not through them.
     for(const o of herd.list){if(Math.abs(x-o.position.x)>2.6||Math.abs(z-o.position.z)>2.6)continue
       l.set(x,y,z);o.worldToLocal(l);const k=l.z<1.05?.79*hippoGirth(Math.max(-1.55,l.z))+.05:0,r=Math.hypot(l.x,(l.y+.02)*1.07)
       if(l.z>-1.6&&k&&r<k){const g=(k-r)*Math.min(1,dt*9),e=r||1;l.x+=l.x/e*g;l.y+=l.y/e*g;o.localToWorld(l);x=l.x;y=l.y;z=l.z}
       else if(l.z>=1.05&&l.z<2.35){const u=Math.hypot(l.x/.62,(l.y-.2)/.5);if(u<1){const g=(1-u)*Math.min(1,dt*9);l.x+=(l.x<0?-1:1)*.62*g;l.y-=.4*g;o.localToWorld(l);x=l.x;y=l.y;z=l.z}}}
     {const e=Math.hypot(x-f.p.x,y-f.p.y,z-f.p.z),k=Math.min(1,1.5*dt/(e||1));x=f.p.x+(x-f.p.x)*k;y=f.p.y+(y-f.p.y)*k;z=f.p.z+(z-f.p.z)*k}
     if(wet(x,z)){f.p.x=x;f.p.z=z}else{f.v.x*=.5;f.v.z*=.5;if(!h)f.at=null}
     f.p.y=Math.max(Math.max(H(f.p.x,f.p.z),lvl-2.25)+.08,Math.min(lvl-.1,y))
     const pecking=h&&f.peck&&d<.16,X=pecking?n.x:f.v.x,Y=pecking?n.y:f.v.y,Z=pecking?n.z:f.v.z,g=Math.hypot(X,Z);f.on=!!pecking
     if(g>.02){const off=wrapA(Math.atan2(X,Z)-f.yaw);f.yaw+=Math.max(-7*dt,Math.min(7*dt,off*Math.min(1,dt*9)));f.pit+=(Math.max(-.75,Math.min(.75,-Math.atan2(Y,g)))-f.pit)*Math.min(1,dt*6)}
     const go=Math.min(1,f.v.length()/.5);f.ph+=dt*(7+15*go)
     E.set(f.pit,f.yaw+(.1+.13*go)*Math.sin(f.ph),0);Q.setFromEuler(E);sc.setScalar(f.s);l.copy(f.p);l.x-=cx;l.y-=lvl;l.z-=cz;mesh.setMatrixAt(i,m.compose(l,Q,sc))}
     mesh.instanceMatrix.needsUpdate=true}})
}
AREA_HOOKS.push([-102,400,()=>{const [poly,lvl]=data.water[2]
 const lure={on:false},herd={list:[],names:[]}
 for(const [x,z,a,s,n] of [[-101.65,400.4,-.96,1,'Funani'],[-97,405,-1.2,.97,'Lupe'],[-93,410,2.2,.9,'Amahle']])if(inside(x,z,poly)){const A=actor(()=>hippoActor(x,z,a,s),g=>hippoLife(g,poly,lvl,lure,herd));herd.list.push(A.g);herd.names.push(n);if(n==='Funani')herd.watch=A.g}
 if(herd.list.length)cichlids(poly,lvl,herd)
 keeperFeed(poly,lvl,lure,{n:[3,5],gap:[3,6],arc:2.4,margin:2.5,food:'#7fb04a',big:2.2})}])

// Gorilla Tropics: a western lowland gorilla troop that moves like real gorillas. They knuckle-walk on their long arms,
// slowly (about a slow human stroll), and spend most of their time sitting: looking about, or foraging, picking food from
// the ground and lifting it to the mouth. The silverback, bigger and with a grey saddle, now and then rises on his legs
// and drums his chest for a couple of seconds, then drops back down. Guesses: troop size and ages, how often he drums,
// rest lengths.
// Gorillas nap through the middle of the day: now and then one lies down on its side on the grass, legs drawn up a
// little, breathing slowly, for a minute or so, and gets up before it walks off. Guesses: how often, how long, the pose.
function apeActor(x,z,a,s,male,bonobo=false){
 const g=group(scene,x,H(x,z),z,a),c=bonobo?'#292526':'#3d3a3d',face='#282328'
 const build=bonobo?.73:male?1:.88
 g.scale.setScalar(s*(bonobo?.716:.675))
 const body=g.userData.body=limb(g,0,0,0,b=>{
   B(b,c,0,.95,.02,.475*build,.525*build,.8,round)
   B(b,c,0,1.1,.43,.59*build,.462*build,.44,round)
   B(b,c,0,.76,-.4,.4*build,.424*build,.395,round)
   if(male)B(b,'#96928d',0,1.182,-.154,.459,.312,.65,round)
   if(bonobo)B(b,'#e5dfcf',0,.646,-.74,.102,.062,.063)})
 g.userData.head=limb(body,0,1.24,.735,h=>{
   B(h,c,0,.05,.12,.252,.275,.261,round)
   if(male)B(h,c,0,.21,.042,.18,.179,.22,round)
   if(bonobo)for(const sign of [-1,1])B(h,'#211d1c',sign*.111,.204,.111,.146,.121,.207,round).rotation.z=-sign*.72
   B(h,face,0,-.025,.322,.194,.2,.105,round)
   B(h,face,0,-.105,.393,.139,.106,.097,round)
   B(h,'#1c191a',0,.006,.418,.087,.048,.053)
   B(h,face,0,.124,.36,.19,.048,.06,round)
   B(h,bonobo?'#986f67':'#151314',0,-.127,.485,.093,.012,.009)
   for(const e of [-1,1]){
     B(h,face,e*.241,.04,.099,bonobo?.061:.038,.065,.041)
     B(h,'#110e0e',e*.035,0,.465,.015)
     B(h,'#744c32',e*.081,.067,.409,.022);B(h,'#100f0f',e*.081,.067,.423,.016)
     B(h,'#e4dccf',e*.084,.073,.436,.004)
   }})
 const arm=sx=>limb(body,sx*.436*build,1.18,.55,q=>{
   const elbow=[sx*.067,-.51,-.084]
   L(q,c,[0,0,0],elbow,.155*build);B(q,c,...elbow,.149*build);B(q,c,0,-.156,0,.188*build,.268,.183*build)
   q.userData.forearm=limb(q,...elbow,f=>{
     L(f,c,[0,0,0],[-sx*.067,-.55,.171],.12*build)
     B(f,face,-sx*.067,-.575,.193,.115*build,.095,.144,round)
     for(let i=-1.5;i<=1.5;i++)B(f,face,i*.047*build-sx*.067,-.618,.263,.025*build,.052,.072)
   })
 })
 const leg=sx=>limb(body,sx*.274*build,.72,-.45,q=>{
   B(q,c,0,-.163,.035,.182*build,.28,.199)
   L(q,c,[0,-.15,.057],[0,-.64,-.043],.111*build)
   B(q,face,0,-.66,.066,.12*build,.06,.187,round)
   for(let k=-2;k<=2;k++)B(q,face,k*.039*build,-.685,.217-.01*Math.abs(k),.024*build,.035,.077)
 })
 g.userData.legs=[arm(-1),arm(1),leg(-1),leg(1)]
 g.userData.species=bonobo?'bonobo':'gorilla'
 return g
}
// The midday rest (SDZWA fact sheet "Western Lowland Gorilla", Behavior & Ecology, updated 2026-01-14: "Morning and
// afternoon feeding periods with a long mid-day rest in between"; "Weather influences length of rest period (longer on
// cooler days); a nest is usually not constructed"). Between 11:30 and 14:30 on the zoo clock the troop's naps come
// often and last 3-7 minutes, so most of the gorillas are lying down; the rest of the day they are rare and short, and
// the troop forages. Estimates: the hours, how often and how long; weather isn't modelled.
// The end of the silverback's display (same fact sheet: "Ritualized display beginning with series of soft hoots,
// escalating to climax"; "Animal rises up to bipedal position just before climax"; "Running, slapping/tearing/throwing
// vegetation can occur"). Half the times he drums, as he drops back onto all fours he slaps the ground hard with one
// hand, twice, the arm swinging high and coming down fast, then settles. Estimates: the share, the slap timing, the
// side; running and throwing vegetation are not modelled.
// About half the time he ends the display with a short charge on all fours (gorillaLane finds him clear ground, toward the
// visitor if it can), pulls up and slaps the ground. Sources and guesses are in habitats/gorilla.md.
function gorillaLane(g,yard){
 const p=g.position,c=lifeCam&&lifeCam.position,to=c&&Math.hypot(c.x-p.x,c.z-p.z)<45?Math.atan2(c.x-p.x,c.z-p.z):g.rotation.y
 let best=null
 for(const off of [0,.35,-.35,.7,-.7,1.05,-1.05,1.5,-1.5]){
   const w=to+off,sx=Math.sin(w),cz=Math.cos(w);let d=0,y=H(p.x,p.z)
   for(let k=.4;k<=5.6;k+=.4){const x=p.x+sx*k,z=p.z+cz*k,h=H(x,z)
     if(!insideBy(x,z,yard,1.6)||trunkGap(x,z)<.95||Math.abs(h-y)>.16||GORILLA_KEEP.some(([u,v,q])=>Math.hypot(x-u,z-v)<q))break
     let near=false;for(const b of ACTORS)if(b.g!==g&&b.g.userData.species==='gorilla'&&Math.hypot(b.g.position.x-x,b.g.position.z-z)<1.7)near=true
     if(near)break;d=k;y=h}
   if(d>=3&&(!best||d>best.d+.9))best={yaw:w,d}
 }
 return best
}
const gorillaSiesta=()=>{const h=habitatClock().hour;return h>=11.5&&h<14.5}
function apeLife(male,naps){
 let sit=0,eat=0,drum=0,nextDrum=90+Math.random()*180,lane=null,run=0,gone=0
 return (g,t,dt,mode,a)=>{
   // An older frame timestamp must never advance the wake-up blend
   // backwards and start a nap with an undefined left/right direction.
   dt=Math.max(0,dt)
   const body=g.userData.body,[al,ar,ll,lr]=g.userData.legs,head=g.userData.head
   if(g.userData.baby)babyPlay(g,t,dt,mode,a)
   if(g.userData.babyHead){const bh=g.userData.babyHead;bh.rotation.y=.7*Math.sin(t*.45+a.seed)+.3*Math.sin(t*1.3);bh.rotation.x=.2*Math.sin(t*.3)}
   nextDrum-=dt
   if(male&&mode!=='walk'&&nextDrum<=0&&drum<=0&&!(a.nk>0)){drum=3.2;nextDrum=180+Math.random()*240;lane=g.userData.yard&&Math.random()<.55?gorillaLane(g,g.userData.yard):null;stir(g.position.x,g.position.z,5)}
   g.userData.show=Math.max(0,drum)+(lane?4.6:0)+(a.slap>0?a.slap:0)
   const want=mode==='walk'?0:1;sit+=(want-sit)*Math.min(1,dt*1.5)
   if(lane&&drum<=0){
     // Off the mark fast, then hard on the brakes. The arms and legs keep step with the ground covered.
     // He pulls up short if one of the troop steps into his path.
     for(const b of ACTORS)if(b.g!==g&&b.g.userData.species==='gorilla'){const q=b.g.position,x=q.x-g.position.x,z=q.z-g.position.z,on=x*Math.sin(lane.yaw)+z*Math.cos(lane.yaw),by=Math.abs(x*Math.cos(lane.yaw)-z*Math.sin(lane.yaw));if(on>-.5&&on<3&&by<1.5)lane.d=Math.min(lane.d,gone+Math.max(0,on-1.7))}
     run+=dt;const left=lane.d-gone,v=Math.max(.25,Math.min(4.2,run*7,Math.sqrt(Math.max(0,left)*9))),m=Math.min(left,v*dt),k=Math.min(1,v/2.5)
     gone+=m;g.position.x+=Math.sin(lane.yaw)*m;g.position.z+=Math.cos(lane.yaw)*m;g.position.y=H(g.position.x,g.position.z)
     // Lie along the slope he runs over.
     const fx=Math.sin(lane.yaw)*.5,fz=Math.cos(lane.yaw)*.5,p=g.position;g.rotation.x+=(-Math.atan2(H(p.x+fx,p.z+fz)-H(p.x-fx,p.z-fz),1)-g.rotation.x)*Math.min(1,dt*8)
     sit*=1-Math.min(1,dt*7);const ph=gone/(1.75*g.scale.x)*Math.PI,sw=.55*k
     body.rotation.x=-.75*sit+.035*k*Math.sin(ph*2);body.position.y=-.1*sit+k*(.045+.05*Math.abs(Math.sin(ph)))
     // A bounding gait: hands land nearly together, then the feet.
     al.rotation.x=sw*Math.sin(ph)+.55*sit;ar.rotation.x=sw*Math.sin(ph-.5)+.5*sit;ll.rotation.x=sw*Math.sin(ph+2.6)-1.2*sit;lr.rotation.x=sw*Math.sin(ph+2.2)-1.2*sit
     head.rotation.x=-.12*k;head.rotation.y*=.9;g.userData.charge=1
     if(left-m<.01){lane=null;g.userData.charge=0;a.slap=1.7;a.sls=Math.random()<.5?1:-1}
     return}
   if(g.rotation.x)g.rotation.x=Math.abs(g.rotation.x)<.001?0:g.rotation.x*(1-Math.min(1,dt*2.5))
   if(a.slap>0){a.slap-=dt;const f=((1.7-a.slap)%.85)/.85,k=Math.min(1,(1.7-a.slap)*4,a.slap*4),sa=a.sls>0?ar:al
     body.rotation.x=(-.75+.35*k)*sit;body.position.y=-.1*sit;ll.rotation.x=lr.rotation.x=-1.2*sit;(sa===al?ar:al).rotation.x=.3*sit
     sa.rotation.x=(f<.65?-2.3*Math.sin(Math.PI*.5*f/.65):-2.3+2.75*Math.min(1,(f-.65)/.12))*k;head.rotation.x=.35*k
     if(f>=.77&&!a.sld){a.sld=1;stir(g.position.x,g.position.z,4)}else if(f<.77)a.sld=0;g.userData.slap=1;return}
   g.userData.slap=0
   if(drum>0){drum-=dt;if(lane){run=0;gone=0;g.rotation.y+=Math.max(-1.6*dt,Math.min(1.6*dt,wrapA(lane.yaw-g.rotation.y)));if(drum<=0)g.rotation.y=lane.yaw}
     else if(drum<=0&&male&&Math.random()<.5){a.slap=1.7;a.sls=Math.random()<.5?1:-1}const k=Math.max(0,Math.min(1,Math.min(3.2-drum,drum)*3))
     // Counter-rotate the feet and keep the hip pivot 72 cm above the soles in rig space.
     const lift=1.25*k
     // Rise out of the sitting pose and sink back into it.
     const down=sit*(1-k);body.rotation.x=-lift-.75*down;body.position.y=.72*(1-C(lift))+.45*S(lift)-.1*down;ll.rotation.x=lr.rotation.x=lift-1.2*down
     const beat=Math.sin(t*22)
     for(const side of [-1,1]){
       const arm=side===1?ar:al
       arm.rotation.set(.52*down,0,side*.53*k)
       arm.userData.forearm.rotation.z=-side*(1.62+.23*beat*side)*k
     }
     head.rotation.x=.9*k+.6*down;return}
   body.rotation.x=-.75*sit;body.position.y=-.1*sit
   if(sit>.05){ll.rotation.x=lr.rotation.x=-1.2*sit;ar.rotation.x=.5*sit
     if(mode==='graze'){eat+=dt;const r=Math.max(0,Math.sin(eat*1.3));al.rotation.x=(.3-2.1*r)*sit}else al.rotation.x=.55*sit
     head.rotation.x=(mode==='graze'?.25:.6)*sit+head.rotation.x*(1-sit)}
   if(naps){if(mode==='look'&&!(a.nap>0)&&!(a.nk>0)){if((a.sc=(a.sc||0)-dt)<=0){a.sc=10;a.si=gorillaSiesta()}
       if(Math.random()<dt/(a.si?10:200)){a.nap=a.si?180+Math.random()*240:40+Math.random()*50;a.ns=Math.random()<.5?1:-1}}
     if(a.nap>0&&(a.nap-=dt,mode==='walk'||mode==='graze'))a.nap=0;g.userData.nap=a.nap
     a.nk=Math.max(0,Math.min(1,(a.nk||0)+(a.nap>0?dt/2.5:-dt/1.6)))
     if(a.nk>0){const k=a.nk*a.nk*(3-2*a.nk),ns=a.ns
       body.rotation.x*=1-k;body.rotation.z=ns*1.45*k;body.position.x=ns*.95*k;body.position.y=body.position.y*(1-k)+(.36+.012*Math.sin(t*1.3))*k
       ll.rotation.x=ll.rotation.x*(1-k)-.85*k;lr.rotation.x=lr.rotation.x*(1-k)-.6*k;al.rotation.x=al.rotation.x*(1-k)-.5*k;ar.rotation.x=ar.rotation.x*(1-k)+.35*k;head.rotation.x=head.rotation.x*(1-k)+.15*k}
     else if(body.rotation.z){body.rotation.z=0;body.position.x=0}}
 }
}
// A baby gorilla rides on its mother's back, as infants do from a few months old: lying along her back gripping her fur,
// riding along as she knuckle-walks and staying on when she sits, its head turning to look about. Guess: which female
// has the infant (the zoo's troop has had several babies).
function babyOnBack(g){const c='#4a4446',face='#2c2829'
 const root=g.userData.baby=limb(g.userData.body,0,1.496,-.12,q=>{B(q,c,0,0,0,.2,.16,.28,round);B(q,'#e8e4da',0,.04,-.27,.05,.05,.05,round)
   for(const sx of [-1,1]){
     L(q,c,[sx*.14,.02,.15],[sx*.314,-.172,.2],.053);B(q,face,sx*.309,-.194,.2,.053)
     L(q,c,[sx*.12,0,-.16],[sx*.232,-.24,-.12],.057);B(q,face,sx*.231,-.264,-.097,.059,.051,.074)
   }})
 root.rotation.x=.25;g.userData.babyHead=limb(root,0,.12,.3,h=>{B(h,c,0,0,0,.14,.14,.13,round);B(h,face,0,-.02,.1,.1,.09,.05,round)
   B(h,'#161416',0,-.013,.149,.032,.016,.011)
   for(const side of [-1,1]){
     B(h,face,side*.126,.004,.04,.029,.038,.021)
     B(h,'#0f0e0d',side*.042,.016,.14,.015)
   }})}
// Now and then, while its mother sits, the baby climbs down and plays on the ground beside her: tottering about on all
// fours, rolling over, bouncing, never more than an arm's reach away, then climbs back onto her back before she moves on.
// Guesses: how often and how long it plays.
function babyPlay(g,t,dt,mode,a){const u=g.userData,r=u.baby;if(!r)return
 u.bt=(u.bt??60+Math.random()*60)-dt;u.bf=u.bf||0
 const want=mode==='walk'||u.bt>0?0:1;if(u.bt<-45)u.bt=90+Math.random()*120
 u.bf+=(want-u.bf)*Math.min(1,dt*(want?.6:2.5));const f=u.bf,k=f*f*(3-2*f)
 const px=.85+.25*Math.sin(t*.7),gz=.35+.3*Math.sin(t*.43),gy=.17+.08*Math.abs(Math.sin(t*3.1))*(Math.sin(t*.9)>.3?1:0)
 const bx=u.body.rotation.x,dy=gy-u.body.position.y,py=dy*Math.cos(bx)+gz*Math.sin(bx),pz=gz*Math.cos(bx)-dy*Math.sin(bx)
 r.position.set(px*k,1.496+(py-1.496)*k,-.12+(pz+.12)*k);r.rotation.x=.25+.5*k;r.rotation.z=k*(Math.sin(t*.5)>.85?Math.sin(t*4)*1.2:.15*Math.sin(t*2))
 r.rotation.y=k*(.8*Math.sin(t*.3))}
// Two of the younger gorillas romp. The zoo's bachelor gorillas "spend much of their time chasing, wrestling, and
// foraging" (story of July 2, 2026), and its fact sheet lists "Social play - wrestling, mock biting". They meet on the
// open bank, one chases the other round, they sit and grapple with their muzzles at each other's necks, and one goes
// over on its back, kicking, while the other mouths its belly. Sources and guesses are in habitats/gorilla.md.
// Open, dry, fairly level ground seen from the paths: x, z. They take the first that no other gorilla is using.
const GORILLA_ROMP=[[-46,319],[-60,313],[-41,314]]
// The body's three big parts [y, z, half height, half length]: they decide how high it rests at any pitch.
const APE_TRUNK=[[.76,-.4,.373,.395],[.95,.02,.462,.8],[1.1,.43,.407,.44]]
function apeRest(p){const c=Math.cos(p),s=Math.sin(p);return -Math.min(...APE_TRUNK.map(([y,z,h,l])=>y*c-z*s-Math.hypot(h*c,l*s)))}
// Shoulder and elbow angles that bring a hand to a point given in the body's own space.
function apeReach(arm,q){
 const dx=q.x-arm.position.x,dy=q.y-arm.position.y,dz=q.z-arm.position.z,far=Math.hypot(dx,dy,dz)||1,U=.52,F=.58,d=Math.max(.45,Math.min(1.08,far))
 const bend=Math.acos(Math.max(-1,Math.min(1,(d*d-U*U-F*F)/(2*U*F))))
 return [Math.atan2(-dz,-dy)+Math.atan2(F*Math.sin(bend),U+F*Math.cos(bend)),Math.asin(Math.max(-.95,Math.min(.95,dx/far))),-bend]
}
function gorillaRomp(food){
 const r=1.7;let cx,cz,along
 const R={who:[],call:false,ready:[],wait:35+Math.random()*50,ph:null,k:0,rounds:0,spots:[]}
 const place=([x,z])=>{cx=x;cz=z;const gx=H(x+1,z)-H(x-1,z),gz=H(x,z+1)-H(x,z-1),l=Math.hypot(gx,gz)||1;along=[-gz/l,gx/l];R.spots=[[x+along[0]*r,z+along[1]*r],[x-along[0]*r,z-along[1]*r]]}
 const crowd=d=>[...ACTORS].some(b=>b.g.userData.species==='gorilla'&&!R.who.some(w=>w.g===b.g)&&Math.hypot(b.g.position.x-cx,b.g.position.z-cz)<d)
 const other=i=>R.who[1-i],phase=n=>{R.ph=n;R.k=0}
 // Walk straight there if no trunk stands in the way, else by way of a spot with two clear legs.
 const open=(a,b)=>{const d=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.ceil(d/.4);for(let k=1;k<=n;k++){const x=a[0]+(b[0]-a[0])*k/n,z=a[1]+(b[1]-a[1])*k/n;if(!insideBy(x,z,GORILLA_YARD,.4)||trunkGap(x,z)<.6)return false}return true}
 R.goTo=i=>{if(!R.call)return null;const p=R.who[i].g.position,a=[p.x,p.z],b=R.spots[i];if(open(a,b))return b
   for(let k=0;k<40;k++){const q=[-71+48*Math.random(),298+32*Math.random()];if(insideBy(...q,GORILLA_YARD,1.6)&&GORILLA_KEEP.every(([x,z,d])=>Math.hypot(q[0]-x,q[1]-z)>d)&&open(a,q)&&open(q,b)){R.who[i].via=q;return q}}
   return b}
 R.atGoal=(at,i)=>{if(R.call&&at&&at===R.who[i].via)return -.3;if(!R.call||!at||Math.hypot(at[0]-R.spots[i][0],at[1]-R.spots[i][1])>.01)return 0;R.ready[i]=true;return -40}
 // Runs once a frame, from the first youngster.
 const plan=dt=>{
   R.k+=dt
   if(R.ph)return
   if(!R.call){R.wait-=dt;if(R.wait<=0&&R.who.length===2){if(food.pieces.length||!GORILLA_ROMP.some(q=>{place(q);return !crowd(r+1.6)})){R.wait=8;return}
       const [a,b]=R.who.map(w=>w.g.position),D=(p,q)=>Math.hypot(p.x-q[0],p.z-q[1]);if(D(a,R.spots[0])+D(b,R.spots[1])>D(a,R.spots[1])+D(b,R.spots[0]))R.spots.reverse()
       R.call=true;R.ready=[];R.k=0}return}
   if(R.k>150||food.pieces.length){R.call=false;R.wait=15+Math.random()*20;return}
   // Close enough will do once they have had time to settle: they can stand in each other's way on the last steps.
   if((R.ready[0]&&R.ready[1]||R.k>25&&R.who.every(w=>Math.hypot(w.g.position.x-cx,w.g.position.z-cz)<3.6))&&R.who.every(w=>!(w.a.nk>0))&&!crowd(r+1.3)){
     R.call=false;R.rounds=2+Math.floor(Math.random()*2);R.lead=Math.random()<.5?0:1;R.dir=Math.random()<.5?1:-1;for(const w of R.who)w.o=null;chase()}
 }
 const chase=()=>{phase('chase');for(const w of R.who){w.run=0;w.v=0}}
 const step=(i,t,dt)=>{
   const w=R.who[i],g=w.g,u=g.userData,p=g.position,s=g.scale.x,body=u.body,[al,ar,ll,lr]=u.legs,head=u.head,m=other(i),q=m.g.position,lead=i===R.lead
   if(!w.o)w.o={w:Math.max(0,Math.min(1,body.rotation.x/-.75)),ph:0}
   const o=w.o,face=(yaw,v)=>{const off=wrapA(yaw-g.rotation.y),n=Math.max(-v*dt,Math.min(v*dt,off));g.rotation.y+=n;return Math.abs(off)}
   // P is this frame's target pose: pitch, seated share, limb angles [shoulder, spread, elbow], legs, head, sway.
   const P={p:0,w:0,al:[0,0,0],ar:[0,0,0],ll:0,lr:0,hx:0,hy:0,z:0},reach=(sx,up,ahead=0)=>{
     const T0=m.g.userData.body.localToWorld(new T.Vector3(-sx*.33,1.42,.42+ahead));T0.y+=up;return apeReach(sx<0?al:ar,body.worldToLocal(T0))}
   let slope=0
   if(R.ph==='chase'){
     const f=Math.atan2(p.x-cx,p.z-cz),fo=Math.atan2(q.x-cx,q.z-cz);let gap=(lead?f-fo:fo-f)*R.dir;gap=((gap%tau)+tau)%tau*r;if(!lead)R.gap=gap
     // Up on all fours first. The one behind is quicker, and lets the first get away.
     const go=1-o.w,sp=lead?1.65:R.k<.9?0:gap<1.3?1.55:2.1,ahead=.75/r,aim=[cx+r*Math.sin(f+R.dir*ahead),cz+r*Math.cos(f+R.dir*ahead)]
     const off=face(Math.atan2(aim[0]-p.x,aim[1]-p.z),4.2),want=go>.8?sp*Math.max(.12,Math.cos(Math.min(1.45,off))):0
     w.v+=Math.max(-6*dt,Math.min(3.4*dt,want-w.v));const d=w.v*dt;p.x+=Math.sin(g.rotation.y)*d;p.z+=Math.cos(g.rotation.y)*d;w.run+=d
     o.ph+=(d+(off>.05?.25*dt:0))/(1.75*s)*Math.PI;const k=Math.min(1,.25+w.v/1.6),sw=.55*k
     P.al[0]=sw*Math.sin(o.ph);P.ar[0]=sw*Math.sin(o.ph-.5);P.ll=sw*Math.sin(o.ph+2.6);P.lr=sw*Math.sin(o.ph+2.2);P.p=.035*k*Math.sin(o.ph*2);P.hop=k*(.03+.05*Math.abs(Math.sin(o.ph)));P.hx=-.1
     if(!lead)P.hy=0;else P.hy=.5*Math.sin(t*1.7)
     const fx=Math.sin(g.rotation.y)*.4,fz=Math.cos(g.rotation.y)*.4;slope=-Math.atan2(H(p.x+fx,p.z+fz)-H(p.x-fx,p.z-fz),.8)
     if(i===1){const L=R.who[R.lead],y=L.g.rotation.y,flat=Math.abs(Math.sin(y)*along[1]-Math.cos(y)*along[0])
       if(L.run>8&&R.gap<1.45&&flat<.2||R.k>26||crowd(r+.7)){
         const sg=Math.sin(y)*along[0]+Math.cos(y)*along[1]>0?1:-1;R.ax=[along[0]*sg,along[1]*sg]
         const a=L.g.position,b=other(R.lead).g.position;R.mid=[(a.x+b.x)/2,(a.z+b.z)/2];R.for=7+Math.random()*5;R.stop=crowd(r+.7)||R.k>26;phase('grapple')}}
   }else{
     // Seats on the bank's level line, set by where the rumps rest. The one on top shifts in over the other.
     const sg=lead?1:-1,yaw=Math.atan2(-R.ax[0]*sg,-R.ax[1]*sg),pin=R.ph==='pin',under=pin&&g.scale.x<m.g.scale.x,on=pin&&!under
     const apart=.43+.42*(R.ph==='part'?.6:R.ph==='up'?1:1-o.w)-(on?.2*Math.min(1,R.k/1.2)*Math.min(1,Math.max(0,(R.for-R.k)/1)):0)
     const X=R.mid[0]+R.ax[0]*sg*(apart-.81*s),Z=R.mid[1]+R.ax[1]*sg*(apart-.81*s),dx=X-p.x,dz=Z-p.z,d=Math.hypot(dx,dz),off=face(yaw,4.6)
     const near=d<.12&&off<.25;w.v+=Math.max(-7*dt,Math.min(3*dt,(off<1.2||d<.4?Math.min(1.5,d*3.2):0)-w.v));w.v=Math.max(0,w.v)
     if(d>1e-4){const n=Math.min(d,w.v*dt);p.x+=dx/d*n;p.z+=dz/d*n;o.ph+=n/(1.75*s)*Math.PI}
     if(near)w.sat=true;if(R.k<.05)w.sat=o.w>.5
     if(!w.sat){const k=Math.min(1,.35+w.v);P.al[0]=.45*k*Math.sin(o.ph+t*4);P.ar[0]=-P.al[0];P.ll=-P.al[0];P.lr=P.al[0]}
     else{
       P.w=1;const push=Math.sin(t*2.3+(lead?0:Math.PI)),bite=Math.max(0,Math.sin(t*1.45+(lead?0:2.2)))
       if(R.ph==='part'){P.p=-.75;P.rest=1;P.al=[.55,0,0];P.ar=[.5,0,0];P.ll=P.lr=-1.2;P.hx=.6;P.hy=0}
       else{
         P.p=under?-2.95:on?-.5+.06*push:-.85+.13*push;P.z=under?.13*Math.sin(t*3.1):.07*Math.sin(t*1.9+i*2)
         P.hx=under?.55:on?.95+.3*bite:.85+.3*bite;P.hy=under?.35*Math.sin(t*2.7):on?.3*Math.sin(t*2.2):.45*(lead?1:-1)*(.5+.5*bite)
         const met=other(i).sat
         // Mock bites: the head dips to the side of the other's neck, or to its belly when it is down.
         if(met&&!under){const T1=body.worldToLocal(m.g.userData.body.localToWorld(new T.Vector3(on?0:.24,on?.62:1.2,on?.2:.6))),hx=T1.x,hy=T1.y-1.24,hz=T1.z-.735,k=on?.55+.45*bite:bite
           P.hx+=(Math.max(-.3,Math.min(1.4,Math.atan2(-hy,Math.hypot(hx,hz))))-P.hx)*k;P.hy+=(Math.max(-.9,Math.min(.9,Math.atan2(hx,Math.max(.1,hz))))-P.hy)*k}
         // Hands on the other's shoulders; now and then one lifts and swats.
         for(const [sx,key] of [[-1,'al'],[1,'ar']]){const c=(t*.62+i*.31+(sx>0?.5:0))%1,swat=c<.3?Math.sin(Math.PI*c/.3):0
           P[key]=met?reach(sx,swat*.2,on?-.35:0):[-.6-.3*swat,sx*.15,-.5]}
         if(under){P.ll=.25+.5*Math.sin(t*5.2);P.lr=.25+.5*Math.sin(t*5.2+2.4)}
       }}
     if(i===1){const both=R.who.every(x=>x.sat);if(!both&&R.ph==='grapple'&&(R.hold=(R.hold||0)+dt)<6)R.k=Math.min(R.k,.5);else R.hold=0
       if(R.ph==='grapple'&&R.k>(R.stop?1:R.for)){if(R.stop)phase('part');else{R.for=5+Math.random()*4;phase('pin')}}
       else if(pin&&R.k>R.for){R.rounds--;if(R.rounds>0&&!food.pieces.length&&!crowd(r+1)){phase('up')}else phase('part')}
       else if(R.ph==='up'&&R.k>1.5){if(Math.random()<.5)R.lead=1-R.lead;const L=R.who[R.lead],y=L.g.rotation.y+Math.PI,e=Math.atan2(L.g.position.x-cx,L.g.position.z-cz);R.dir=Math.sin(y)*Math.cos(e)-Math.cos(y)*Math.sin(e)>0?1:-1;chase()}
       else if(R.ph==='part'&&R.k>3){R.over=true}}
   }
   // Ease every joint toward the pose, and rest the body on the ground at whatever pitch it has reached.
   const e=Math.min(1,dt*(R.ph==='part'?4.5:6)),e2=Math.min(1,dt*11),to=(j,v,k=e2)=>j+(v-j)*k
   o.w+=Math.max(-dt/.55,Math.min(dt/.7,P.w-o.w));const sm=o.w*o.w*(3-2*o.w),b=body.rotation.x+=Math.max(-3*dt,Math.min(3*dt,(P.p-body.rotation.x)*e)),c=Math.cos(b),n=Math.sin(b)
   o.rest=to(o.rest??1,P.rest||0,Math.min(1,dt*3));const y=apeRest(b)*(1-o.rest)-.1*o.rest
   o.hop=to(o.hop||0,P.hop||0);body.position.y=y*sm+o.hop*(1-sm);body.position.z=sm*(-.81-(.76*n-.4*c));body.position.x=to(body.position.x,0);body.rotation.z=to(body.rotation.z,P.z,e)
   for(const [l,v] of [[al,P.al],[ar,P.ar]]){const cap=x=>Math.max(-7*dt,Math.min(7*dt,x*e2));l.rotation.x+=cap(wrapA(v[0]-l.rotation.x));l.rotation.z+=cap(v[1]-l.rotation.z);const fa=l.userData.forearm.rotation;fa.x+=cap(v[2]-fa.x);fa.z=to(fa.z,0)}
   // Seated, the feet reach the ground in front; on its back they kick in the air.
   let L1=P.ll,L2=P.lr;if(P.w&&!P.rest&&b>-1.7){const hip=body.position.y+.72*c+.45*n;L1=L2=-Math.acos(Math.max(-.2,Math.min(1,hip/.7)))-b}
   ll.rotation.x=to(ll.rotation.x,L1);lr.rotation.x=to(lr.rotation.x,L2);head.rotation.x=to(head.rotation.x,P.hx,e);head.rotation.y=to(head.rotation.y,P.hy,e)
   g.rotation.x=to(g.rotation.x,slope,e);const back=.81*s*sm*(1-o.rest);p.y=H(p.x-Math.sin(g.rotation.y)*back,p.z-Math.cos(g.rotation.y)*back)
   u.romp=R.ph
   // Hand them back in exactly the sitting pose the ordinary day starts from.
   if(R.over){R.over=false;R.ph=null;R.wait=90+Math.random()*110;for(const x of R.who){const v=x.g.userData;v.romp='';x.g.rotation.x=0;v.body.position.set(0,-.1,0);v.body.rotation.set(-.75,0,0);for(const l of v.legs.slice(0,2)){l.rotation.z=0;l.userData.forearm.rotation.set(0,0,0)}}}
 }
 R.wrap=(g,i,roam)=>(a,t,dt)=>{
   const w=R.who[i]||(R.who[i]={g,a});dt=Math.min(.1,Math.max(0,dt));if(i===0)plan(dt)
   if(R.call&&a.nap>0)a.nap=0
   if(!R.ph)return roam(a,t,dt)
   step(i,t,dt);return true}
 return R
}
// Starting forage groups on the visitor bank and on the far side of
// the stream. Keep the ground positions clear of the plunge pool and logs.
const gorillaStarts=[[-37.52,319.06,.51,1.05,true],[-41.6,320.13,.89,.82,false,true],[-58,312,1,.8,false],[-62,320,-.5,.84,false],[-36.22,316.66,.27,.55,false]]
// The plunge pool and the logs: x, z, clearance.
const GORILLA_KEEP=[[-43.6,325.6,3.2],[-55,316,3.3],[-66.5,313.5,4]]
const gorillaBrowse=[[-38.84,318.2],[-40.12,317],[-37.45,316.18],[-36.72,319.2],[-40.33,320.26]]
AREA_HOOKS.push([-50,315,()=>{
 const food=scatterFeed(GORILLA_YARD),romp=gorillaRomp(food),young=[2,4]
 for(const [n,[x,z,a,s,m,baby]] of gorillaStarts.entries()){
   if(!inside(x,z,GORILLA_YARD))continue
   actor(()=>{const g=apeActor(x,z,a,s,m);g.userData.yard=GORILLA_YARD;if(baby)babyOnBack(g);return g},g=>{
     let first=true
     const youth=young.indexOf(n),clear=q=>youth>=0||Math.hypot(q[0]-GORILLA_ROMP[0][0],q[1]-GORILLA_ROMP[0][1])>4
     const def=()=>{
       if(x>-43&&(first||Math.random()<.48)){
         first=false
         const offset=Math.floor(Math.random()*gorillaBrowse.length)
         for(let i=0;i<gorillaBrowse.length;i++){
           const q=gorillaBrowse[(i+offset)%gorillaBrowse.length]
           if(Math.hypot(q[0]-g.position.x,q[1]-g.position.z)>1.6&&trunkGap(...q)>.95)return q
         }
       }
       for(let i=0;i<40;i++){
         const u=-71+48*Math.random(),v=298+32*Math.random()
         if(insideBy(u,v,GORILLA_YARD,1.6)&&GORILLA_KEEP.every(([x,z,d])=>Math.hypot(u-x,v-z)>d)&&clear([u,v]))return [u,v]
       }
       return null
     }
     const roam=roamer(g,GORILLA_YARD,{speed:.6,leg:1,swing:.38,bob:.04,pause:[8,25],graze:.2,turn:.9,space:2,extra:apeLife(m,true),goTo:youth<0?null:()=>romp.goTo(youth),rise:g=>g.userData.show>0?g.userData.show:g.userData.nap>0?g.userData.nap+2.2:Math.abs(g.userData.body.rotation.z)>.2?2.2:0,spot:food.spot(g,def),atGoal:(at,g)=>youth>=0&&romp.atGoal(at,youth)||food.atGoal(at,g),interrupt:food.interrupt})
     return youth<0?roam:romp.wrap(g,youth,roam)
   })
 }
}])

// The bonobo habitat: a troop of five bonobos (slimmer, smaller apes, here the ape model at bonobo size) that roam the
// grass knuckle-walking and sitting to forage, and climb. Now and then one walks to a corner pole of the climbing frame,
// climbs it hand over hand (arms reaching up in turn, feet gripping), sits up on the platform looking about for a while,
// then climbs back down. Guesses: climbing speed, how often and how long they stay up, troop size.
// Bonobos carry food upright (SDZWA bonobo fact sheet, Behavior & Ecology, updated 2026-01-14: "When carrying food or other
// objects, tripedal (one hand down on ground) and bipedal gaits are used"; "Most long-distance travel is done on the ground,
// using 'knuckle-walk'"). Every few minutes a bonobo on the ground stoops to pick up a leafy bit of browse, carries it a few
// metres either upright on two legs or on three with one hand down and the food held to its chest, then sits and eats it,
// hand to mouth. Estimates: how often, the food (a leafy sprig), carry distance (3-7 m), walking speed, eating time.
function bonoboCarry(g,dt,t,c,poly){const body=g.userData.body,[al,ar,ll,lr]=g.userData.legs,p=g.position,u=g.userData
 if(!u.food){u.food=[ar,al].map(l=>limb(l,0,-1.12,.2,q=>{L(q,'#5d7a3a',[0,0,0],[0,-.05,.35],.025);for(let k=0;k<5;k++)B(q,k%2?'#6f9a45':'#4f7a33',(k-2)*.06,-.02+(k%2)*.05,.12+k*.05,.09,.05,.12,round)}));u.food.forEach(f=>f.visible=false)}
 c.k+=dt
 if(c.ph==='pick'){const k=Math.min(1,c.k/.6,(1.6-c.k)/.6);body.rotation.x=.35*k;ar.rotation.x=-.5*k;if(c.k>.9)u.food[0].visible=true;if(c.k>=1.6){c.ph='carry';c.k=0}return true}
 if(c.ph==='carry'){const dx=c.to[0]-p.x,dz=c.to[1]-p.z,d=Math.hypot(dx,dz),off=wrapA(Math.atan2(dx,dz)-g.rotation.y);g.rotation.y+=Math.max(-1.6*dt,Math.min(1.6*dt,off))
   if(d<.2||c.k>20){c.ph='eat';c.k=0;c.end=14+Math.random()*16;return true}
   const sp=(c.bi?.45:.55)*Math.max(.25,Math.cos(off)),v=Math.min(d,sp*dt);p.x+=Math.sin(g.rotation.y)*v;p.z+=Math.cos(g.rotation.y)*v;p.y=H(p.x,p.z)
   const ph=c.k*(c.bi?4.6:4.2),sw=Math.sin(ph),up=Math.min(1,c.k/.5)
   if(c.bi){body.rotation.x=-1.2*up;body.position.y=(.15+.025*Math.abs(Math.cos(ph)))*up;body.rotation.z=.06*sw*up;ll.rotation.x=1.15+.42*sw;lr.rotation.x=1.15-.42*sw;al.rotation.x=1.05-.25*sw;ar.rotation.x=.2}
   else{body.rotation.x=-.3*up;body.position.y=0;body.rotation.z=0;ll.rotation.x=.3+.4*sw;lr.rotation.x=.3-.4*sw;al.rotation.x=.3-.45*sw;ar.rotation.x=-.75}
   return true}
 if(c.ph==='eat'){body.rotation.z=0;body.position.x=0;const sit=Math.min(1,c.k/.6);body.rotation.x=-.75*sit;body.position.y=-.1*sit;ll.rotation.x=lr.rotation.x=-1.2*sit;al.rotation.x=.55*sit
   const r=Math.max(0,Math.sin(c.k*1.2));ar.rotation.x=(.3-2.1*r)*sit;g.userData.head.rotation.x=.25*sit
   if(c.k>=c.end){u.food[0].visible=false;return false}return true}
 return false}
// The zoo describes a game "where young bonobos cover their eyes with their hands and run around chasing each other".
// The two youngsters meet, one lays a hand over its eyes and gropes after the other on three limbs, and the other
// scampers round it just out of reach. Then they swap. Sources and guesses are in habitats/bonobo.md.
// Open ground between the fallen log and the visitor side of the yard.
const BONOBO_PLAY=[-53.2,361.4]
// Gap to the log and the two boulders built by bonoboHabitat in areas.js.
function bonoboProps(x,z){
 const k=Math.max(0,Math.min(1,((x+58)*5+(z-357)*2.5)/31.25))
 return Math.min(Math.hypot(x+58-5*k,z-357-2.5*k)-.55,Math.hypot((x+50)/1.3,z-355)-1.65,Math.hypot((x+60)/1.3,z-360)-1.35)
}
const HAND_ON_EYES=[[-1.55,.43,.19],[.13,-.19,-1.4]]
// Walking distance to the play spot on a half-metre grid, so a youngster finds its way there from any part of the yard.
function bonoboField(poly,frame){
 const N=90,M=50,x0=-82,z0=342,far=new Float32Array(N*M).fill(Infinity)
 const open=(x,z)=>insideBy(x,z,poly,.7)&&Math.hypot(x-frame.x,z-frame.z)>3.4&&trunkGap(x,z)>.4&&bonoboProps(x,z)>0
 const at=(x,z)=>Math.round((x-x0)*2)+N*Math.round((z-z0)*2),free=[]
 for(let i=0;i<N*M;i++)free.push(open(x0+(i%N)/2,z0+Math.floor(i/N)/2))
 const queue=[at(...BONOBO_PLAY)];far[queue[0]]=0
 for(let n=0;n<queue.length;n++){const i=queue[n]
   for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]]){
     const u=i%N+a,v=Math.floor(i/N)+b,j=u+N*v,d=far[i]+Math.hypot(a,b)/2
     if(u>=0&&u<N&&v>=0&&v<M&&free[j]&&d<far[j]-.01){far[j]=d;queue.push(j)}}}
 // The heading toward the reachable grid point that is nearest to the play spot from here.
 const heading=(x,z)=>{let best=Infinity,aim=null
   for(let r=1;r<9&&aim===null;r++)for(let a=-r;a<=r;a++)for(let b=-r;b<=r;b++){
     const X=x0+Math.round((x-x0)*2)/2+a/2,Z=z0+Math.round((z-z0)*2)/2+b/2,j=at(X,Z)
     if(X<x0||X>=x0+N/2||j<0||j>=N*M)continue
     const d=far[j]+(r>1?2:1)*Math.hypot(X-x,Z-z);if(d<best&&Math.hypot(X-x,Z-z)>.2){best=d;aim=Math.atan2(X-x,Z-z)}}
   return aim}
 return {open,heading,far:(x,z)=>far[at(x,z)]}
}
function bonoboGame(g,dt,t,game,me,poly,frame){
 const u=g.userData,p=g.position,field=game.field??=bonoboField(poly,frame),mate=game.kids[1-me],q=mate.position,body=u.body,[al,ar,ll,lr]=u.legs
 const dx=q.x-p.x,dz=q.z-p.z,d=Math.hypot(dx,dz)||.01,to=Math.atan2(dx,dz)
 const blind=game.ph==='blind'&&game.it===me
 let aim=to,want=0
 if(game.ph==='meet'){
   const mx=BONOBO_PLAY[0]+(me?.7:-.7)-p.x,mz=BONOBO_PLAY[1]-p.z,m=Math.hypot(mx,mz)
   if(m>.5){aim=m<1.6?Math.atan2(mx,mz):field.heading(p.x,p.z)??Math.atan2(mx,mz);want=1}
 }
 else if(blind){aim=to+.9*Math.sin(game.t*.9)+.5*Math.sin(game.t*2.3);want=game.t>1.2&&Math.sin(game.t*.8+1)>-.55?.45:0}
 else{
   // Circle just out of reach, stopping now and then to be found.
   const out=d<1.5?1.15:d>2.2?-.75:0
   aim=to+Math.PI*.5*game.dir+out*game.dir
   want=d<1.2||d>2.2||Math.sin(game.t*1.1+2)>-.2?1.2:0
 }
 const leash=(x,z)=>Math.hypot(x-BONOBO_PLAY[0],z-BONOBO_PLAY[1]),far=leash(p.x,p.z),stuck=!field.open(p.x,p.z)
 const clear=(x,z)=>(field.open(x,z)||stuck&&inside(x,z,poly))&&(game.ph==='meet'||leash(x,z)<Math.max(2.9,far))&&
   [...ACTORS].every(({g:b})=>b===g||!b.userData.body||Math.hypot(b.position.x-x,b.position.z-z)>Math.min(.75,Math.hypot(b.position.x-p.x,b.position.z-p.z)))
 let head=null
 if(want)for(const k of [0,.4,-.4,.8,-.8,1.3,-1.3,1.9,-1.9,2.6,-2.6])if(clear(p.x+Math.sin(aim+k)*.45,p.z+Math.cos(aim+k)*.45)){head=aim+k;break}
 if(head===null)want=0
 // A sitting partner turns to watch.
 const off=wrapA((head??to)-g.rotation.y),turn=blind?1.6:3.4
 if(want||!blind)g.rotation.y+=Math.max(-turn*dt,Math.min(turn*dt,off))
 u.gv=(u.gv||0)+(want*Math.max(.15,Math.cos(off))-(u.gv||0))*Math.min(1,dt*4)
 const x=p.x+Math.sin(g.rotation.y)*u.gv*dt,z=p.z+Math.cos(g.rotation.y)*u.gv*dt
 if(clear(x,z)){p.x=x;p.z=z}else u.gv=0
 u.gp=(u.gp||0)+u.gv*dt*8.5
 const go=Math.min(1,u.gv/.35),sw=Math.sin(u.gp)*go,e=Math.min(1,dt*6)
 p.y=H(p.x,p.z)+(blind?0:.05*go*Math.abs(Math.sin(u.gp)))
 u.eyes=Math.max(0,Math.min(1,(u.eyes||0)+(blind?dt/.6:-dt/.5)))
 const k=u.eyes*u.eyes*(3-2*u.eyes)
 body.position.y+=(0-body.position.y)*e;body.position.x=0
 body.rotation.x+=(-.3*k-body.rotation.x)*e;body.rotation.z=.07*sw*k
 ll.rotation.x=.3*k+.42*sw;lr.rotation.x=.3*k-.42*sw;al.rotation.x=.3*k-.42*sw
 ar.rotation.set(.42*sw*(1-k)+HAND_ON_EYES[0][0]*k,HAND_ON_EYES[0][1]*k,HAND_ON_EYES[0][2]*k)
 ar.userData.forearm.rotation.set(...HAND_ON_EYES[1].map(v=>v*k))
 u.head.rotation.x+=(.15*k-u.head.rotation.x)*e
 u.head.rotation.y+=((blind?0:Math.max(-.9,Math.min(.9,wrapA(to-g.rotation.y))))-u.head.rotation.y)*e
}
// One youngster keeps the time for both. Returns whether a game is on.
function bonoboGameClock(game,dt){
 const [a,b]=game.kids
 if(!a||!b)return
 if(!game.ph){
   if((game.next-=dt)<=0){
     if(a.userData.free&&b.userData.free){game.ph='meet';game.t=0;game.left=2+Math.floor(Math.random()*2);game.it=Math.random()<.5?0:1}
     else game.next=3
   }
   return
 }
 game.t+=dt
 const d=Math.hypot(a.position.x-b.position.x,a.position.z-b.position.z)
 if(game.ph==='meet'){
   if([a,b].every(g=>Math.hypot(g.position.x-BONOBO_PLAY[0],g.position.z-BONOBO_PLAY[1])<1.9)){game.ph='blind';game.t=0;game.dir=Math.random()<.5?1:-1;game.end=12+Math.random()*7}
   else if(game.t>50)game.ph='stop'
 }else if(game.ph==='blind'&&(game.t>game.end||game.t>9&&d<.85)){
   game.t=0;game.dir*=-1;game.it=1-game.it;game.end=12+Math.random()*7
   if(--game.left<=0)game.ph='stop'
 }else if(game.ph==='stop'&&game.t>.9){game.ph=null;game.next=70+Math.random()*110}
}
function climberApe(g,poly,frame,game,me){
 if(game)game.kids[me]=g
 const ground=roamer(g,poly,{speed:.7,leg:1,swing:.4,bob:.04,pause:[5,15],graze:.2,turn:1.2,space:1.2,extra:apeLife(false)})
 const sitPose=apeLife(false),body=g.userData.body,[al,ar,ll,lr]=g.userData.legs,s=g.scale.x
 let state='ground',timer=8+Math.random()*30,pole=null,h=0,over=null,seat=null,look=0,carry=null,carryN=40+Math.random()*150
 // Blend from the climb into sitting or walking.
 let ease=1
 const blend=(dt,pose)=>{if(ease>=1){pose();return}
   ease=Math.min(1,ease+dt*1.2);const w=Math.min(1,dt*5+ease**3),L=g.userData.legs,x=body.rotation.x,y=body.position.y,q=L.map(l=>l.rotation.x);pose()
   body.rotation.x=x+(body.rotation.x-x)*w;body.position.y=y+(body.position.y-y)*w;L.forEach((l,i)=>l.rotation.x=q[i]+(l.rotation.x-q[i])*w)}
 return (a,t,dt)=>{
   const p=g.position
   if(state==='carry'){let on;const was=carry.ph;blend(dt,()=>{on=bonoboCarry(g,dt,t,carry,poly)});if(carry.ph!==was)ease=0;if(!on){state='ground';ease=0;carry=null;carryN=120+Math.random()*240};return}
   if(game){
     if(me===0)bonoboGameClock(game,dt)
     g.userData.free=state==='ground'
     if(game.ph){bonoboGame(g,dt,t,game,me,poly,frame);timer=Math.max(timer,6);carryN=Math.max(carryN,20);return}
   }
   if(state==='ground'){blend(dt,()=>ground(a,t,dt));timer-=dt;carryN-=dt
     if(carryN<=0&&timer>3){for(let i=0;i<12;i++){const an=Math.random()*6.283,L_=3+Math.random()*4,x=p.x+Math.sin(an)*L_,z=p.z+Math.cos(an)*L_;if(insideBy(x,z,poly,1.2)&&Math.hypot(x-frame.x,z-frame.z)>3.5&&Math.hypot((x+p.x)/2-frame.x,(z+p.z)/2-frame.z)>3.5){carry=g.userData.carry={ph:'pick',k:0,to:[x,z],bi:Math.random()<.5};state='carry';ease=0;break}}
       if(!carry)carryN=20;return}
     if(timer<=0){const [dx,dz]=pick(frame.poles);pole=[frame.x+dx*1.12,frame.z+dz*1.12,Math.atan2(-dx,-dz)];state='go'}
     return}
   if(state==='go'){const dx=pole[0]-p.x,dz=pole[1]-p.z,d=Math.hypot(dx,dz)
     const off=wrapA(Math.atan2(dx,dz)-g.rotation.y);g.rotation.y+=Math.max(-1.5*dt,Math.min(1.5*dt,off))
     if(d<.15){const o=wrapA(pole[2]-g.rotation.y);g.rotation.y+=Math.max(-1.5*dt,Math.min(1.5*dt,o))-Math.max(-1.5*dt,Math.min(1.5*dt,off));if(Math.abs(o)<.04){state='up';h=0}return}
     const v=Math.min(d,.7*dt*Math.max(.2,Math.cos(off)));p.x+=Math.sin(g.rotation.y)*v;p.z+=Math.cos(g.rotation.y)*v;p.y=H(p.x,p.z)
     const ph=t*4.4;body.rotation.x*=.9;[al,ar,ll,lr].forEach((l,i)=>l.rotation.x=.4*Math.sin(ph+((i===0||i===3)?0:Math.PI)));return}
   if(state==='up'||state==='down'){const top=frame.y+3.08-H(pole[0],pole[1]);h+=(state==='up'?1:-1)*.45*dt
     body.rotation.x+=(-1.45-body.rotation.x)*Math.min(1,dt*4);const ph=h/.35*Math.PI
     al.rotation.x=-2.7+.45*Math.sin(ph);ar.rotation.x=-2.7-.45*Math.sin(ph);ll.rotation.x=lr.rotation.x=.9+.35*Math.sin(ph+1)
     p.x+=(pole[0]-p.x)*Math.min(1,dt*5);p.z+=(pole[1]-p.z)*Math.min(1,dt*5);p.y=H(pole[0],pole[1])+Math.max(0,h)-.3*s*Math.min(1,Math.max(0,h)*2)
     if(state==='up'&&h>=top){const c=Math.atan2(frame.x-pole[0],frame.z-pole[1]);seat=[pole[0]+Math.sin(c)*1.1,frame.y+3.08,pole[1]+Math.cos(c)*1.1]
       state='over';over=overEdge([pole[0],p.y,pole[1]],seat,pole[2],-1.45,2.2,.6,false)}
     if(state==='down'&&h<=0)state='land'
     return}
   if(state==='land'){if(climbDown(g,H(pole[0],pole[1]),dt)){state='ground';ease=0;timer=30+Math.random()*60}return}
   if(state==='over'){g.userData.standY=0;if(climbOver(g,over,t,dt,6)){if(over.out){state='down';h=frame.y+3.08-H(pole[0],pole[1])}else{state='top';ease=0;timer=12+Math.random()*30;look=g.rotation.y+Math.PI*(Math.random()-.5)}}return}
   if(state==='top'){blend(dt,()=>sitPose(g,t,dt,'look',a));g.userData.head.rotation.y=.8*Math.sin(t*.4+a.seed);timer-=dt
     const o=wrapA(look-g.rotation.y);g.rotation.y+=Math.max(-dt,Math.min(dt,o))
     if(timer<=0){state='over';over=overEdge([pole[0],frame.y+3.08-.3*s,pole[1]],seat,pole[2],-1.45,2.4,.6,true)}}
 }
}
AREA_HOOKS.push([-60,354,()=>{const fx=-66,fz=356.5,frame={x:fx,z:fz,y:H(fx,fz),poles:[[-2.5,-2],[2.5,-2],[2.5,2],[-2.5,2]]}
 const game={kids:[],ph:null,next:25+Math.random()*50}
 for(const [x,z,a,kid] of [[-56,358,1.2],[-52.5,356,-.8],[-71,352,3],[-60,360,2,0],[-73,350,.4,1]])if(inside(x,z,BONOBO_YARD))actor(()=>apeActor(x,z,a,kid===undefined?.62:.45,false,true),g=>climberApe(g,BONOBO_YARD,frame,kid===undefined?null:game,kid))}])

// The big cats: Elephant Odyssey's lions and jaguar and the Sumatran tiger on Tiger Trail. They move as real cats do: an
// unhurried walk with head low, patrolling along the edge of the habitat, then lying down for long spells, head up and
// watching, the tail tip twitching. Lions rest most of the day, so they lie longest. Once in a while one gives a huge
// yawn, head back and jaws wide. Guesses: walk speeds, rest lengths, how often they yawn, the patrol routes.
// Use the same sections for the skin and the coat pattern. Strokes follow
// the actual flank and continue up over the spine, including on narrow cats.
function catCoat(b,rows,tig,rings,jag,cub,fish){
 const positions=[],indices=[]
 function point(side,z,angle){
   let i=1
   while(i<rows.length-1&&rows[i][0]<z)i++
   const a=rows[i-1],d=rows[i],f=(z-a[0])/(d[0]-a[0]),r=j=>a[j]+f*(d[j]-a[j])
   const w=r(2)+.003,y=r(1),h=r(3)+.003
   // Interpolate on the polygon edges, matching mammalContour's sixteen sides.
   const t=angle*8/Math.PI,k=Math.floor(t)*Math.PI/8,l=k+Math.PI/8,m=t-Math.floor(t)
   positions.push(side*w*((1-m)*Math.cos(k)+m*Math.cos(l)),y+h*((1-m)*Math.sin(k)+m*Math.sin(l)),z)
 }
 function strip(side,n,build){
   const off=positions.length/3
   for(let j=0;j<=n;j++){
     build(j/n)
     if(!j)continue
     const q=off+2*j
     if(side>0)indices.push(q-2,q-1,q,q-1,q+1,q)
     else indices.push(q-2,q,q-1,q-1,q,q+1)
   }
 }
 for(const side of [-1,1]){
   if(tig){
     for(let j=-5;j<=5;j++){
       const z=j*.122+.019*Math.sin(j*23),end=-.23-.62*Math.abs(Math.sin(j*2+side))
       strip(side,14,f=>{
         const a=Math.PI/2+(end-Math.PI/2)*f,c=z+.044*Math.sin(f*5+j)*f+.025*f*side,w=.031*(1-f*f)
         point(side,c-w,a);point(side,c+w,a)
       })
       if(j%2)strip(side,7,f=>{
         const c=z+.021*Math.sin(2.5+j)+.081*f*side,w=.018*(1-f)
         point(side,c-w,.67-f);point(side,c+w,.67-f)
       })
     }
   }else for(let j=-4;j<=4;j++)for(let i=-2;i<=3;i++){
     const z=j*.143+.039*Math.sin(i*10+j*3+side),a=i*.422+.09*Math.cos(j*7+i*4+side)+.069*(j%2)
     const r=(rings?.039:cub?.024:.022)*(1+.26*Math.cos(11*i+4*j+side))
     const spot=(ri,ro)=>strip(side,8,f=>{
       const t=f*Math.PI*2+.41*j,da=Math.sin(t)*(fish?2.65:3.6)*r,dz=Math.cos(t)*r*(fish?1.5:1)
       point(side,z+ri*dz,a+ri*da);point(side,z+ro*dz,a+ro*da)
     })
     spot(rings?.55:0,1)
     if(jag)spot(0,.19)
   }
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(positions,3));geo.setIndex(indices);geo.computeVertexNormals()
 add(b,geo,cub?'#976436':'#251e1c',0,0,0,1,1,1)
}
function catActor(x,z,a,kind,s){
 const tig=kind==='tiger',ch=kind==='cheetah',snow=kind==='snow',fish=kind==='fishing',jag=kind==='jaguar',male=kind==='male',cub=kind==='female'&&s<.6
 const rosettes=jag||kind==='leopard'||snow,c=fish?'#918972':tig?'#db7425':jag?'#cd9038':kind==='leopard'?'#e2b36a':snow?'#d8d6cf':ch?'#deb262':kind==='cougar'?'#b58762':'#c99a5a',cream=snow?'#fbf9f2':'#efdfc0',dk='#2b2420',h=.62
 const g=group(scene,x,H(x,z),z,a)
 g.userData.species=kind
 g.scale.set(s,s*(snow?.78:fish?.85:tig?.9:cub?.9:1),s*(snow?.84:ch?.9:kind==='cougar'?.94:kind==='female'?.85:1))
 const body=g.userData.body=limb(g,0,0,0,b=>{
   const w=ch?.207:jag?.321:fish?.278:.263,belly=ch?.461:jag?.293:.324
   const rows=[[-.75,.623,0,0],[-.701,.626,w*.52,.157],[-.58,.614,w*.86,.242],[-.443,.61,w,.278],
     [-.25,.625,w*.94,.268],[-.057,(.892+belly)/2,w*.9,(.892-belly)/2],[.177,.602,w,.293],[.39,.599,w,.321],
     [.51,.631,w*.92,.295],[.619,.68,w*.72,.25],[.751,.742,w*.59,.174],[.819,.758,0,0]]
   mammalContour(b,c,rows,true)
   if(tig||rosettes||fish||ch||cub)catCoat(b,rows,tig,rosettes,jag,cub,fish)
   B(b,cream,0,.406,.346,w*.56,.138,.223,round)
   if(male){
     B(b,'#82522f',0,.769,.513,.306,.371,.289,round)
     for(let i=-3;i<=3;i++)B(b,'#633c23',i*.061,.594+.014*Math.abs(i),.643,.091,.21-.024*Math.abs(i),.12,round)
   }
 })
 const head=g.userData.head=limb(body,0,h+.149,.734,hd=>{
   mammalContour(hd,c,[[-.217,0,0,0],[-.146,.016,.15,.153],[-.042,.012,.205,.2],[.046,.006,.202,.184],
     [.13,-.005,.168,.139],[.179,-.023,.127,.101],[.215,-.042,.081,.068],[.223,-.054,0,0]],true)
   if(male){
     B(hd,'#82502a',0,.03,-.104,.3,.302,.171,round)
     for(let i=0;i<17;i++){const a=i*Math.PI*2/17
       B(hd,i%3?'#764322':'#89542b',.204*Math.cos(a),.222*Math.sin(a)-.014,-.025,.078,.102+.04*Math.sin(i*7),.067).rotation.z=a-1.571}
   }
   for(const e of [-1,1]){
     const ear=B(hd,dk,e*.151,.164,-.047,cub?.071:.058,cub?.077:.067,.044,round);ear.rotation.z=-e*.41
     B(hd,'#b88968',e*.154,.166,-.014,.038,.045,.017).rotation.z=-e*.41
     B(hd,cream,e*.088,.037,.172,.055,.037,.018).rotation.z=e*.32
     B(hd,dk,e*.09,.042,.184,.035,.023,.016,round).rotation.z=e*.23
     B(hd,'#bd8739',e*.09,.042,.196,.019,.016,.011)
     B(hd,dk,e*.09,.042,.202,.011,.015,.007)
     B(hd,cream,e*.085,.048,.208,.004)
     B(hd,cream,e*.048,-.063,.197,.074,.053,.076,round)
     for(let i=0;i<3;i++)B(hd,'#695240',e*(.066+i*.013),-.061-i*.006,.269-.009*i,.004)
     if(ch||kind==='cougar')L(hd,dk,[e*.069,.034,.193],[e*.111,-.085,.226],ch?.013:.008)
     if(tig||rosettes||fish||ch){
       for(let i=0;i<3;i++)B(hd,dk,e*.193,.045-i*.048,.011+i*.026,.014,.011,tig?.082:.021).rotation.x=.32
       for(let i=0;i<3;i++)B(hd,dk,e*(.034+i*.029),.152-i*.022,.102+i*.015,tig||fish?.014:.009,.016,tig||fish?.048:.014).rotation.x=.81
     }
   }
   B(hd,dk,0,-.025,.253,.052,.024,.024,round);B(hd,dk,0,-.049,.255,.017,.026,.014)
   B(hd,dk,0,-.104,.195,.092,.021,.065,round)
 })
 head.scale.set(cub?1.25:ch?.86:jag||tig?1.09:1,cub?1.2:ch?.9:1,cub?1.11:ch?.91:1)
 head.userData.jaw=limb(head,0,-.097,.107,j=>{B(j,cream,0,-.032,.083,.097,.039,.075,round);B(j,'#b05a5a',0,-.003,.071,.067,.019,.078)})
 g.userData.legs=[[-.16,.463],[.16,.463],[-.16,-.47],[.16,-.47]].map(([lx,lz])=>limb(body,lx*(ch?.71:1),h,lz,l=>{
   const hind=lz<0,w=ch?.086:jag?.131:.115,e=Math.sign(lx)
   mammalContour(l,c,[[.228,0,0,0],[.164,0,w*.74,.11],[.056,0,w,hind?.191:.133],[-.125,hind?.045:-.027,w,hind?.169:.123],
     [-.256,hind?.065:-.049,w*.727,.085],[-.371,hind?-.011:-.024,w*.56,.069],[-.454,hind?-.063:0,w*.484,.06],[-.555,0,.046,.051],[-.6,.025,0,0]])
   B(l,snow?cream:c,0,-.57,.042,.077,.05,.098,round)
   for(const i of [-1,0,1])B(l,cream,i*.038,-.589,.107-.011*Math.abs(i),.029,.03,.043)
   if(tig||rosettes||ch||fish||cub)for(let j=0;j<4;j++){
     B(l,cub?'#976436':dk,e*w*[.973,.899,.719,.586][j],-.083-j*.081,hind?[.039,.051,.065,.03][j]:-.026,.013,.014,tig?.076:.022)
   }
 }))
 if(kind==='snow'){const tw=g.userData.tail=limb(body,0,h,-.72,()=>{});let par=tw;const seg=g.userData.tailSeg=[]
   for(let i=0;i<5;i++){const r=.078-i*.004,sg=limb(par,0,0,i?-.23:0,q=>{L(q,c,[0,0,0],[0,0,-.25],r);B(q,c,0,0,-.23,r,r,r,round);if(i>1)B(q,'#4a4440',0,r*.55,-.12,r*.8,r*.5,.05,round);if(i===4)B(q,'#3b3632',0,0,-.25,r*1.05,r*1.05,.07,round)});seg.push(sg);par=sg}
   snowTail(g,0,{seed:0});return g}
 g.userData.tail=limb(body,0,h,-.72,t=>{
   const len=fish?.45:jag?.68:ch?.94:.83,r=fish?.051:jag?.047:.039
   const pts=[[0,0,0],[.021,-.086,-.16*len],[.034,-.253,-.43*len],[0,-.34,-.742*len],[-.025,-.32,-.93*len],[-.032,-.245,-len]]
   mammalTail(t,c,pts,r,r*.77)
   if(tig||ch||rosettes||fish){
     const path=new T.CatmullRomCurve3(pts.map(p=>new V(...p)))
     for(let i=0;i<5;i++){const f=.48+i*.117
       L(t,dk,path.getPointAt(f-.023).toArray(),path.getPointAt(f+.023).toArray(),r*(1.11-.22*f))}
   }
   B(t,dk,...pts[5],.041,male||kind==='female'?.079:.045,.044,round).rotation.x=-.44
 })
 return g
}
// Cats stretch on getting up: about half the times a resting big cat rises, it first does the long bow, forelegs reaching
// out in front, chest low and rump up, often with a wide yawn, then walks off. Guesses: how often and the timing.
const catRise=(g,mode)=>mode==='look'&&Math.random()<.5?2.8:0
// Resting big cats groom: now and then a lying cat lifts one forepaw to its mouth and licks it with quick strokes of
// the head for several seconds, as cats do. Guesses: how often (about every 35 s of lying) and how long.
// Snow leopards (San Diego Zoo snow leopard page, undated, 2026: the tail is "a built-in comforter when the cat wraps it
// around its body for added warmth"; SDZWA Animals & Plants, (c) 2026: the "incredibly long, thick ... tail also helps with
// balance and is sometimes as long as the cat's body"). The snow leopard's tail is a thick five-part tail nearly as long
// as its body, carried low with the tip curled up as it walks. Lying on the ground, it drapes the tail down and curls it
// round its hindquarters toward the front, the tip twitching now and then; lying up on the shelf it lets it hang. Estimates: tail length (about 1 m) and
// thickness, the carried curve, how far it wraps.
function snowTail(g,t,a){const S=g.userData.tailSeg,l=Math.max(0,Math.min(1,-g.userData.body.position.y/.3)),tw=.25*Math.max(0,Math.sin(t*.9+a.seed*2))*Math.sin(t*6)
 const p=g.position,up=!g.userData.onRock&&p.y-H(p.x,p.z)>.5,walk=[-.8,.3,.3,.3,.3],lie=up?[-1.45,.05,.05,.1,.15]:[-.95,.95,0,0,0],yw=up?[0,0,0,0,0]:[0,.75,.65,.6,.5]
 S.forEach((q,i)=>{q.rotation.x=walk[i]*(1-l)+lie[i]*l;q.rotation.y=yw[i]*l+(i===4?tw*l+.15*Math.sin(t*1.3+a.seed)*(1-l):0)+(up&&i===1?.2*Math.sin(t*.8+a.seed)*l:0)})}
function catFeet(g,mode,groom){
 const {body,legs}=g.userData,pitch=body.rotation.x,c=Math.cos(pitch)
 body.position.y=Math.max(body.position.y,mammalSupport(body,pitch))
 legs.forEach((leg,i)=>{
   const x=leg.rotation.x,last=leg.userData.last??x
   leg.userData.last=x
   if(i===1&&groom){leg.position.y=.62;return}
   const lift=mode==='walk'&&x<last?.046*Math.max(0,1-(x/.39)**2):0
   const foot=(mammalSupport(leg,x+pitch)+lift-body.position.y+leg.position.z*Math.sin(pitch))/c
   leg.position.y=foot
 })
}
// Yawning, grooming and roaring spread through a pride (sources in habitats/lion.md). Lions that share a userData.pride
// list catch it from an adult that starts by itself, the nearest first; one that caught it doesn't pass it on.
function prideWave(g,a,t,what){
 if(g.scale.x>.6)for(const q of g.userData.pride||[])if(q.a!==a)q.a.echo={what,at:t+1+.35*Math.hypot(q.g.position.x-g.position.x,q.g.position.z-g.position.z)+Math.random()*1.5}
}
function catLife(){
 let lie=0,yawn=0,nextYawn=40+Math.random()*120
 return (g,t,dt,mode,a)=>{
   const body=g.userData.body,legs=g.userData.legs,head=g.userData.head,jaw=head.userData.jaw,tail=g.userData.tail
   if(mode==='rise'){a.rs=(a.rs||0)+dt;const k=a.rs,up=Math.min(1,k/.6),st=Math.max(0,Math.min(1,(k-.6)/.5,(2.8-k)/.5)),y=Math.max(0,Math.sin(Math.PI*Math.min(1,Math.max(0,(k-.9)/1.4))))
     lie=1-up;body.position.y=-.3*lie-.12*st;body.rotation.x=.24*st;legs.forEach((l,i)=>l.rotation.x=i<2?-1.198*lie-1*st:-1.115*lie+.15*st)
     head.rotation.x=.25*st-.5*y;jaw.rotation.x=.8*y;tail.rotation.x=.194*lie+.15*st;tail.rotation.y=0;catFeet(g,mode,false);return}
   if(a.rs){a.rs=0;body.rotation.x=0}
   lie+=((mode==='walk'?0:1)-lie)*Math.min(1,dt*(mode==='walk'?3:.8))
   body.position.y=-.3*lie
   if(lie>.02){legs.forEach((l,i)=>l.rotation.x=(mode==='walk'?l.rotation.x*(1-lie):0)+(i<2?-1.198:-1.115)*lie)
     tail.rotation.y=(.4+.25*Math.sin(t*2.3+a.seed))*lie;tail.rotation.x=.194*lie}
   else{tail.rotation.y=.15*Math.sin(t*1.1+a.seed);tail.rotation.x=0}
   a.chx=(a.chx||0)+((mode==='walk'?.25:-.1)-(a.chx||0))*Math.min(1,dt*2);head.rotation.x=a.chx
   nextYawn-=dt
   const pride=g.userData.pride
   if(pride&&!a.inPride){a.inPride=true;pride.push({g,a})}
   // What this lion catches in this frame, if it is lying down and free. A chance missed by 2 s is gone.
   a.caught=null
   if(a.echo&&t>=a.echo.at){if(t<a.echo.at+2&&lie>.9&&yawn<=0&&!(a.gr>0)&&!a.roaring)a.caught=a.echo.what;a.echo=null}
   if(lie>.9&&nextYawn<=0&&yawn<=0&&!(a.gr>0)&&!a.roaring){yawn=3;nextYawn=90+Math.random()*180;prideWave(g,a,t,'yawn')}
   if(a.caught==='yawn'&&yawn<=0){yawn=3;nextYawn=90+Math.random()*180}
   a.yawning=yawn>0
   if(yawn>0){yawn-=dt;const k=Math.sin(Math.PI*(3-yawn)/3);head.rotation.x=-.6*k;jaw.rotation.x=.9*k}else jaw.rotation.x*=.9
   if(a.caught==='groom')a.gr=7
   if(lie>.9&&yawn<=0&&!(a.gr>0)&&!a.roaring&&Math.random()<dt/35){a.gr=7;if(pride&&Math.random()<.3)prideWave(g,a,t,'groom')}
   if(g.userData.tailSeg)snowTail(g,t,a)
   if(a.gr>0&&mode!=='walk'){a.gr-=dt;const k=Math.max(0,Math.min(1,(7-a.gr)/.8,a.gr/.8)),lk=Math.max(0,Math.sin(t*9))
     legs[1].rotation.x=-1.45-.6*k;head.rotation.x=a.chx*(1-k)+(.35+.12*lk)*k;head.rotation.y=head.rotation.y*(1-k)+.3*k;jaw.rotation.x=.15*k*lk}
   else a.gr=0
   catFeet(g,mode,a.gr>0)
 }
}
function edgeSpots(poly,m){
 return ()=>{for(let i=0;i<30;i++){const j=Math.floor(Math.random()*(poly.length-1)),[x,z]=poly[j],[u,v]=poly[j+1],f=Math.random(),X=x+(u-x)*f,Z=z+(v-z)*f
   const c=poly.slice(0,-1).reduce((r,q,_,A)=>[r[0]+q[0]/A.length,r[1]+q[1]/A.length],[0,0]),d=Math.hypot(c[0]-X,c[1]-Z),px=X+(c[0]-X)/d*m,pz=Z+(c[1]-Z)/d*m
   if(insideBy(px,pz,poly,.8))return [px,pz]}return null}
}
// The male lion's roar: every several minutes, lying or sitting, he lifts his head, and with his flanks heaving gives a
// roaring bout, a few long full-throated roars, mouth wide, then a run of shorter grunts, as lions do to tell the
// neighbourhood the pride is here. (No sound in the zoo, just the look.) Guesses: how often (real lions roar mostly at
// dusk and night) and the bout timing.
// A lioness (joins) roars only when she joins in with him.
function roarLife(joins){const life=catLife();let roar=0,next=joins?Infinity:60+Math.random()*120
 return (g,t,dt,mode,a)=>{life(g,t,dt,mode,a);next-=dt;if(mode!=='walk'&&next<=0&&roar<=0&&!a.yawning&&!(a.gr>0)){roar=14;next=200+Math.random()*200;stir(g.position.x,g.position.z,12);prideWave(g,a,t,'roar')}
   if(a.caught==='roar'&&roar<=0)roar=14
   a.roaring=roar>0&&mode!=='walk'
   if(roar>0){roar-=dt;if(mode==='walk'){roar=0;return}const k=14-roar,head=g.userData.head,jaw=head.userData.jaw,body=g.userData.body
     const call=k<8?Math.max(0,Math.sin(k/2*Math.PI)):Math.max(0,Math.sin((k-8)*2.4*Math.PI))*.6,up=Math.min(1,k,roar)
     head.rotation.x=(-.35-.15*call)*up;jaw.rotation.x=1*call*up;body.scale.y=1+.04*call*up}else g.userData.body.scale.y=1}}
// Lions mark (San Diego Zoo Animals & Plants "Lion", read 2026-12-17: "They spread their scent by rubbing their muzzle on
// tufts of grass or shrubs, and they rake the earth with their hind paws, as the paws have scent glands, too"). About one
// stop in five, no more than every few minutes, a lion that has just stopped walking lowers its head into the grass and rubs
// its muzzle and cheeks through it, head swinging and tilting, for about 4 s, then rakes the ground behind it with its hind
// paws (the tiger's scrape, leaving a patch of scuffed earth). Estimates: how often, how long, the rub motion; the male's
// urine spray (also on that page) is not shown.
function lionMark(ex){return (g,t,dt,mode,a)=>{const u=g.userData,pm=a.lmPm;a.lmPm=mode;a.lmN=(a.lmN??60*Math.random())-dt
 if(a.lm){if(mode==='walk'){a.lm=null;u.marking=0;u.body.rotation.x=0;u.head.rotation.z=0;u.legs.forEach(l=>l.rotation.x=0)}
   else{const M=a.lm;M.k+=dt
     if(M.k<4.2){const e=Math.min(1,dt*4),w=Math.min(1,M.k/.6,(4.2-M.k)/.5),b=u.body,h=u.head;b.position.y+=(0-b.position.y)*e;b.rotation.x+=(.18*w-b.rotation.x)*e
       u.legs[0].rotation.x=u.legs[1].rotation.x=-.25*w;h.rotation.x=1.05*w+.06*Math.sin(t*3);h.rotation.y=.55*Math.sin(M.k*2.4)*w;h.rotation.z=.4*Math.sin(M.k*2.4+.8)*w;u.marking=1;return}
     u.head.rotation.z=0;if(!tigerScrape(g,dt,t,M.sc)){a.lm=null;u.marking=0;a.lmN=150+Math.random()*150}else return}}
 if(pm==='walk'&&mode!=='walk'&&a.lmN<=0&&u.body.position.y>-.1&&Math.random()<.2){a.lm={k:0,sc:{k:0}};return}
 ex(g,t,dt,mode,a)}}
// A resting lion rolls right over and sleeps on its back, paws limp in the air and hind legs flopped wide. Sources and
// guesses are in habitats/lion.md. N = {k, dur, side}; it returns false once the lion is back on its belly.
function lionBelly(g,dt,t,N,a){
 const u=g.userData,b=u.body,h=.62,sm=x=>x*x*(3-2*x),k=N.k+=dt,up=sm(Math.max(0,Math.min(1,k/1.7,(N.dur-k)/1.5))),e=Math.min(1,dt*5),male=u.species==='male'
 const th=N.side*(Math.PI-.16+.05*Math.sin(t*.31))*up,air=male?.365:.31,sp=sm(Math.max(0,(up-.6)/.4))
 // The male's thick mane props his chest up, so his rump rests lower.
 b.rotation.z=th;b.rotation.x=male?-.19*sp:0;b.position.x=h*Math.sin(th);b.position.y=.352+(air-.352)*up-.035*Math.sin(Math.PI*up)-h*Math.cos(th);b.scale.y=1+.014*Math.sin(t*1.5)*up
 N.ly=N.ly||u.legs.map(l=>l.position.y)
 // Now and then a paw twitches or bats at nothing.
 N.tw=(N.tw??4)-dt;if(N.tw<=0){N.tw=5+Math.random()*9;N.paw=Math.floor(Math.random()*4);N.go=1.1}if(N.go>0)N.go-=dt
 u.legs.forEach((l,i)=>{const hind=i>1,out=i%2?1:-1,j=N.go>0&&N.paw===i?.24*Math.sin(N.go*11)*Math.min(1,N.go*3):0
   l.position.y=N.ly[i]+(h-N.ly[i])*up+.105*Math.sin(Math.PI*Math.min(1,up/.6));l.userData.last=l.rotation.x=(hind?-1.115:-1.198)*(1-up)+((hind?-.62:-.98)+(i%2?.16:-.1)+j)*up;l.rotation.z=out*(hind?.62:.2)*sp})
 // The head flops to one side; the tail lies along the ground.
 const H9=u.head;H9.position.y=h+.149-.075*up;H9.rotation.z=-th*.42;H9.rotation.y+=(N.side*.18*up-H9.rotation.y)*e;H9.rotation.x=-.1*(1-up)+.12*up;H9.userData.jaw.rotation.x=.1*up
 u.tail.rotation.order='ZXY';u.tail.rotation.z=-th;u.tail.rotation.x=.194+.06*up+(male?.15*sp:0);u.tail.rotation.y=.4*(1-up)+.2*Math.sin(t*.7)*up
 if(k<N.dur)return true
 lionUp(g);b.position.y=-.268;return false}
function lionUp(g){const u=g.userData;u.body.rotation.z=u.body.position.x=u.head.rotation.z=u.tail.rotation.z=0;u.body.rotation.x=0;u.body.scale.y=1;u.head.position.y=.769;u.tail.rotation.order='XYZ';for(const l of u.legs)l.rotation.z=0;u.nap=null}
function lionNap(ex){return (g,t,dt,mode,a)=>{const u=g.userData;a.napN=(a.napN??30+Math.random()*120)-dt
 if(u.nap){if(mode==='walk')lionUp(g);else if(lionBelly(g,dt,t,u.nap,a))return;a.napN=120+Math.random()*200}
 ex(g,t,dt,mode,a)
 if(a.napN<=0&&mode==='look'&&u.body.position.y<-.26&&!(a.gr>0)&&!a.yawning&&!a.roaring&&!a.echo&&!u.marking)u.nap={k:0,dur:35+Math.random()*50,side:Math.random()<.5?1:-1}}}
// Sample a paw-length either side of each axis to estimate the plane
// under a ground cat. Pitch in the direction of travel, then account for
// the cross-slope in that pitched frame (YXZ). Do not follow cliff faces.
function catGrade(g){
 const p=g.position,a=g.rotation.y,c=Math.cos(a),s=Math.sin(a)
 const along=.5*g.scale.z,across=.25*g.scale.x
 const slope=(dx,dz,r)=>(H(p.x+r*dx,p.z+r*dz)-H(p.x-r*dx,p.z-r*dz))/(2*r)
 const pitch=-Math.atan(slope(s,c,along))
 g.rotation.x=Math.max(-.56,Math.min(.56,pitch))
 g.rotation.z=Math.max(-.4,Math.min(.4,Math.atan(slope(c,-s,across)*Math.cos(g.rotation.x))))
}
function bigCats(list,poly,o){
 const out=[],pride=o.belly?[]:null
 for(const [x,z,a,kind,s] of list)if(inside(x,z,poly)){
   const ex0=o.roar?roarLife(kind!=='male'):o.extra||catLife()
   const op={leg:.62,swing:.38,bob:0,turn:1.4,space:2,spot:edgeSpots(poly,1.6),rise:catRise,...o,extra:o.mark?lionMark(o.belly?lionNap(ex0):ex0):ex0}
   out.push(actor(()=>catActor(x,z,a,kind,s),g=>{
     if(pride)g.userData.pride=pride
     const br=roamer(g,poly,op),tick=o.wrap?o.wrap(g,br,kind):br
     catGrade(g)
     return (a,t,dt)=>{tick(a,t,dt);catGrade(g)}
   }))
 }
 return out
}
// Two lion cubs, a few months old, trail one lioness. When she settles, they play the way cubs do: chasing each other
// round her in short scampering bursts, then flopping down beside her to rest. Now and then a cub stalks her tail:
// creeps up behind, crouches low with its rump wiggling, pounces on the tail tip and bats at it as she flicks it away. Guesses: their age and size (about
// a third of her length), how long they play.
// Social licking (same fact sheet, Communication: "Social licking" ... "Any pride member can initiate a licking session";
// "Cubs licked all over"; more commonly observed "Between mothers and cubs"; photo caption: "Grooming and social licking
// strengthen the social bonds between pride members ... a lion cub is licked by her mother"): every few minutes, while the
// lioness lies still and the cubs aren't playing, one cub comes to lie against her forelegs and she turns her head down to
// it and licks it over in long strokes for a quarter of a minute or so, the cub rolling a little into it. Estimates: how
// often, how long, the stroke rate.
function lionCubs(mom){let mx=0,mz=0,still=0;const lick={on:-1,next:40+Math.random()*80}
 for(const k of [0,1]){const st={},seed=k*Math.PI
   actor(()=>catActor(mom.g.position.x+1+k,mom.g.position.z+1,0,'female',.42),g=>{g.userData.pride=mom.g.userData.pride;const base=follower(g,mom.g,{stride:.45,speed:1.6,swing:.5,off:[k?1:-1,-1.2],state:st,extra:catLife()})
     return (a,t,dt)=>{if(!k){const p=mom.g.position,d=Math.hypot(p.x-mx,p.z-mz);mx=p.x;mz=p.z;still=d<.01?still+dt:0}
       const play=still>6&&Math.sin(t*.05+seed*.1)>-.3,ang=t*.9+seed,r=1.8+.5*Math.sin(t*.37)
       st.off=play&&Math.sin(t*.6)>-.4?[Math.cos(ang)*r,Math.sin(ang)*r]:null
       if(!play)a.pc=0;else if(!a.pc&&Math.random()<dt/15)a.pc=.001
       const pc=a.pc||0,sd=k?1:-1;if(pc){a.pc+=dt;st.off=pc<2.5?[.35*sd,-2.7]:[.15*sd,-1.9];if(a.pc>5)a.pc=0}
       const mu=mom.g.userData,mg=mu.greet,busy=mg&&(mg.gr||mg.held>0)
       if(!k){lick.next-=dt;if(lick.on<0&&lick.next<=0&&!play&&still>8&&mu.body.position.y<-.2&&!busy){const mp=mom.g.position,ra=mom.g.rotation.y,clear=c=>{const S=c?1:-1;return insideBy(mp.x+Math.cos(ra)*.5*S+Math.sin(ra)*1.1,mp.z-Math.sin(ra)*.5*S+Math.cos(ra)*1.1,LION_YARD,1.5)}
         let c=Math.random()<.5?0:1;if(!clear(c))c=1-c;if(clear(c)){lick.on=c;lick.k=0;lick.end=12+Math.random()*8}else lick.next=30}}
       if(lick.on===k){if(play||pc||busy||mu.body.position.y>-.15){lick.on=-1;lick.next=60+Math.random()*120}else{st.off=[.5*sd,1.1];lick.k+=dt}}
       base(a,t,dt)
       if(lick.on===k){const mp0=mom.g.position,ra=mom.g.rotation.y,of=st.off,tx=mp0.x+Math.cos(ra)*of[0]+Math.sin(ra)*of[1],tz=mp0.z-Math.sin(ra)*of[0]+Math.cos(ra)*of[1]
         if(Math.hypot(tx-g.position.x,tz-g.position.z)<1.2){const e=Math.min(1,dt*1.2);g.position.x+=(tx-g.position.x)*e;g.position.z+=(tz-g.position.z)*e;g.position.y=H(g.position.x,g.position.z);g.rotation.y+=wrapA(Math.atan2(mp0.x+Math.sin(ra)*.45-g.position.x,mp0.z+Math.cos(ra)*.45-g.position.z)-g.rotation.y)*e}}
       if(lick.on===k){const cp=g.position,mp=mom.g.position,d=Math.hypot(cp.x-mp.x,cp.z-mp.z),rel=wrapA(Math.atan2(cp.x-mp.x,cp.z-mp.z)-mom.g.rotation.y),near=d<1.5?Math.min(1,lick.k/1.5):0,mh=mu.head
         if(near>0){const s=Math.max(0,Math.sin(lick.k*2.6));mh.rotation.y+=(Math.max(-1.3,Math.min(1.3,rel))-mh.rotation.y)*Math.min(1,dt*3)*near;mh.rotation.x=(.5+.3*s)*near+mh.rotation.x*(1-near);mh.userData.jaw.rotation.x=.18*s*near
           g.userData.body.rotation.z=.18*Math.sin(lick.k*.7)*near;g.userData.head.rotation.x=-.2*near}
         if(lick.k>lick.end){lick.on=-1;lick.next=150+Math.random()*180;g.userData.body.rotation.z=0;mh.userData.jaw.rotation.x=0}}
       if(!a.pc&&a.hy){a.hy=0;g.position.y=H(g.position.x,g.position.z);g.userData.body.rotation.x=g.userData.body.rotation.z=0}
       if(pc){const u=g.userData,c=Math.min(1,Math.max(0,(pc-1)/.5))*(pc<2.5?1:0)
         if(c>0){u.body.position.y=-.14*c;u.head.rotation.x=.25*c;u.tail.rotation.y=.5*Math.sin(t*14);u.body.rotation.z=pc>2.1?.12*Math.sin(t*22):0}
         else if(pc<3.1){const h=Math.sin(Math.PI*(pc-2.5)/.6);g.position.y=H(g.position.x,g.position.z)+.22*h;a.hy=1;u.body.rotation.z=0;u.body.rotation.x=-.3*h;u.legs[0].rotation.x=u.legs[1].rotation.x=-1.2*h}
         else{u.body.rotation.x=0;g.position.y=H(g.position.x,g.position.z);const b=Math.sin(t*9);u.legs[0].rotation.x=-.9-.5*b;u.legs[1].rotation.x=-.9+.5*b;u.head.rotation.x=.3;mom.g.userData.tail.rotation.y=.9*Math.sin(t*12)}}}})}}
// The lionesses greet (SDZWA fact sheet "Lions, African and Asian", Behavior, updated 2026-01-14): the "greeting
// ceremony": they "approach each other ... then rub heads and sides of body together", "tails raised or draped over the
// other lion's back"; head rubbing is "often reciprocal between females, but not usually males". Every several minutes
// one lioness gets up, walks over to the other where she lies, and rubs her head against the other's face while the
// other rubs back, then walks on along her side, pressed close, with her tail raised and draped over the other's back.
// Estimates: how often, the timing, how far she walks to do it (up to 14 m).
function lionGreet(){const L=[]
 return (g,brain,kind)=>{if(kind!=='female')return brain
   const me={g,cool:60+Math.random()*180,gr:null,held:0,by:null};L.push(me);const u=g.userData;u.greet=me
   const walk=(tx,tz,v,dt,t)=>{const p=g.position,dx=tx-p.x,dz=tz-p.z,d=Math.hypot(dx,dz);g.rotation.y+=wrapA(Math.atan2(dx,dz)-g.rotation.y)*Math.min(1,dt*4)
     const m=Math.min(d,v*dt);if(d>.01){p.x+=dx/d*m;p.z+=dz/d*m}p.y=H(p.x,p.z);const ph=t*v*4.2;u.legs.forEach((l,i)=>l.rotation.x=.4*Math.sin(ph+((i===0||i===3)?0:Math.PI)));return d}
   const stand=dt=>{u.body.position.y+=(0-u.body.position.y)*Math.min(1,dt*3);u.body.rotation.x*=.9}
   return (a,t,dt)=>{me.cool-=dt
     if(me.held>0){me.held-=dt;const o=me.by;if(o){const hp=o.g.position,p=g.position,rel=wrapA(Math.atan2(hp.x-p.x,hp.z-p.z)-g.rotation.y),rub=o.gr&&o.gr.ph==='rub'?1:0
         u.head.rotation.y+=(Math.max(-1,Math.min(1,rel))-u.head.rotation.y)*Math.min(1,dt*3);u.head.rotation.z=.2*Math.sin(t*1.7)*rub}
       if(me.held<=0){u.head.rotation.z=0;me.by=null}return}
     if(me.gr){const G=me.gr,o=G.o,op=o.g.position,f=[Math.sin(o.g.rotation.y),Math.cos(o.g.rotation.y)],sd=G.side,s=g.scale.x;G.k+=dt;o.held=Math.max(o.held,.5);o.by=me;stand(dt)
       const rx=f[1],rz=-f[0]
       if(G.ph==='go'){let tx=op.x+f[0]*1.95*s+rx*sd*.3*s,tz=op.z+f[1]*1.95*s+rz*sd*.3*s;const p=g.position,ahead=(p.x-op.x)*f[0]+(p.z-op.z)*f[1]
         if(ahead<.8*s&&Math.hypot(tx-p.x,tz-p.z)>1.5){const side=(p.x-op.x)*rx+(p.z-op.z)*rz>=0?1:-1;tx=op.x+rx*side*1.8*s+f[0]*.5*s;tz=op.z+rz*side*1.8*s+f[1]*.5*s}
         if(walk(tx,tz,.9,dt,t)<.12&&ahead>1.5*s||G.k>25){G.ph='rub';G.k=0}}
       else if(G.ph==='rub'){g.rotation.y+=wrapA(Math.atan2(op.x+f[0]*s-g.position.x,op.z+f[1]*s-g.position.z)-g.rotation.y)*Math.min(1,dt*3);u.legs.forEach(l=>l.rotation.x*=.85)
         u.head.rotation.y=-sd*.25+.3*Math.sin(G.k*2.2);u.head.rotation.z=-.25*Math.sin(G.k*2.2);u.head.rotation.x=.3;if(G.k>3.2){G.ph='pass';G.k=0}}
       else{const w=G.wp||0,fw=w?-.7:.45,lat=w?.78:.85,tx=op.x+rx*sd*lat*s+f[0]*fw*s,tz=op.z+rz*sd*lat*s+f[1]*fw*s;let d=walk(tx,tz,.55,dt,t);if(!w&&d<.12){G.wp=1;d=1}
         u.head.rotation.y*=.9;u.head.rotation.z*=.9;u.tail.rotation.x=.9;u.tail.rotation.y=-sd*.8;u.body.rotation.z=-sd*.06
         if(d<.1||G.k>8){me.gr=null;o.held=0;me.cool=240+Math.random()*240;u.tail.rotation.x=0;u.tail.rotation.y=0;u.body.rotation.z=0;u.head.rotation.z=0}}
       return}
     brain(a,t,dt)
     if(me.cool<=0&&!u.nap&&Math.random()<dt/20){const o=L.find(q=>q!==me&&!q.gr&&q.held<=0&&!q.g.userData.nap&&q.g.userData.body.position.y<-.2&&Math.hypot(q.g.position.x-g.position.x,q.g.position.z-g.position.z)<14)
       if(o&&insideBy(o.g.position.x+Math.sin(o.g.rotation.y)*1.6,o.g.position.z+Math.cos(o.g.rotation.y)*1.6,LION_YARD,.4)){const of=[Math.sin(o.g.rotation.y),Math.cos(o.g.rotation.y)],sc=g.scale.x,ok=sd=>insideBy(o.g.position.x+of[1]*sd*.85*sc,o.g.position.z-of[0]*sd*.85*sc,LION_YARD,.5)&&insideBy(o.g.position.x+of[1]*sd*.8*sc-of[0]*.7*sc,o.g.position.z-of[0]*sd*.8*sc-of[1]*.7*sc,LION_YARD,.5)
         let side=Math.random()<.5?1:-1;if(!ok(side))side=-side;if(ok(side)){me.gr={o,ph:'go',k:0,side};o.held=1}else me.cool=30}else me.cool=20}}}
}
AREA_HOOKS.push([-200,172,()=>{const pride=bigCats([[-198,175,2.2,'male',1.3],[-202.5,170,.9,'female',1.1],[-197,181.5,-2.4,'female',1.1]],LION_YARD,{speed:.9,pause:[40,120],roar:true,mark:true,belly:true,rise:(g,mode)=>g.userData.nap?g.userData.nap.dur-g.userData.nap.k+.5:catRise(g,mode),wrap:lionGreet()});if(pride[1])lionCubs(pride[1])}])
// The jaguar marks its trees (SDZWA fact sheet "Jaguar", Behavior & Ecology, Olfaction/Scent Marking: "Claw and scrape
// trees (tree raking)", "Rub the head onto objects"; Territory: "Spray urine (backwards), cheek-rub, and claw to claim
// territory"). About one walk in seven it goes to one of the five trees in its yard, rubs its cheek along the bark, and
// most times then stands up against the trunk and rakes its claws down it, using the tiger's marking motion (tigerMark).
// Estimates: how often, how long, how high it reaches, the share of rakes; urine spraying and ground scrapes not modelled.
AREA_HOOKS.push([-214,142,()=>{const life=catLife(),edge=edgeSpots(JAGUAR_YARD,1.6),trees=data.trees.filter(([x,z,h])=>h>4&&inside(x,z,JAGUAR_YARD)&&!(typeof goneTree==='function'&&goneTree([x,z])));let tree=null,jg=null
 bigCats([[-214,140,1.8,'jaguar',1]],JAGUAR_YARD,{speed:1,pause:[15,45],spot:()=>{tree=null
     if(trees.length&&Math.random()<.14){const [x,z,h]=trees[Math.floor(Math.random()*trees.length)],tr=Math.min(.39,h*.018),an=(jg?Math.atan2(jg.position.x-x,jg.position.z-z):Math.random()*6.3)+(Math.random()-.5)*1.2,d=tr+.9,X=x+Math.sin(an)*d,Z=z+Math.cos(an)*d;if(insideBy(X,Z,JAGUAR_YARD,.6)){tree={tree:[x,z,tr],an,k:0};return [X,Z]}}
     return edge()},
   atGoal:()=>tree?(tree.scr=Math.random()<.6,tree.side=Math.random()<.5?1:-1,tree.end=tree.scr?9.5+Math.random()*1.5:5.2,tree.end+.3):0,
   extra:(g,t,dt,mode,a)=>{g.userData.mark=tree;jg=g;if(tree&&tree.end&&mode!=='walk'){if(!tigerMark(g,dt,t,tree))tree=null;return}life(g,t,dt,mode,a)}})}])
// Tigers, unlike most cats, love water: now and then the Sumatran tiger pads down to the little pool by the glass, wades
// in and lies down soaking with just its back and head above the water for a long spell, then climbs out. Guesses: how
// often and how long it soaks.
// It also comes to drink: crouched at the far edge of the pool facing the glass, forelegs bent and head down, lapping
// fast (cats lap about four times a second). Guesses: how often (about one walk in eight), how long (9-14 s).
// Tigers scent-mark (SDZWA fact sheet "Tiger", Behavior, updated 2026-01-14): they "rub cheeks on bark of trees", and
// to mark visually they "stand on hind legs to scratch high on trees". Now and then the tiger walks to one of the trees
// in its yard and rubs the side of its face along the bark, head turning and pushing, for several seconds; about half
// the time it then rears up on its hind legs, forepaws on the trunk, and rakes them down the bark a few times before
// dropping back down. Estimates: how often (about one walk in eight), the timing, the reach.
function tigerMark(g,dt,t,m){
 const u=g.userData,k=m.k+=dt,s=g.scale.x,[tx,tz,tr]=m.tree,R1=tr+.9*s,R2=tr+.62*s-(m.reach||0)
 const up=m.scr?Math.max(0,Math.min(1,(k-5)/.7,(m.end-k)/.6)):0,e=up*up*(3-2*up)
 const d=R1+(R2-R1)*e,an=m.an;g.position.x=tx+Math.sin(an)*d;g.position.z=tz+Math.cos(an)*d;g.position.y=H(g.position.x,g.position.z)
 g.rotation.y+=wrapA(an+Math.PI-g.rotation.y)*Math.min(1,dt*5)
 const th=-1.05*e,h=.62,c=Math.cos(th),sn=Math.sin(th)
 u.body.rotation.x=th;u.body.position.y=e*(h-(h*c+.48*sn));u.body.position.z=e*(-.48-(h*sn-.48*c))
 const rub=k<5?Math.max(0,Math.min(1,k/.6,(5-k)/.5)):0,w=Math.sin(k*2.6)
 u.head.rotation.y=.75*rub*m.side;u.head.rotation.z=-.35*rub*m.side*(.6+.4*w);u.head.rotation.x=(.1+.12*w)*rub-.25*e
 u.body.position.x=.04*rub*w
 const rk=Math.sin((k-5.7)*5)
 u.legs.forEach((l,i)=>{if(e>0)l.rotation.x=i<2?(-1.15+(i?1:-1)*.3*rk*(k>5.7?1:0))*e:-th*e;else if(rub>0)l.rotation.x*=.8})
 u.tail.rotation.x=.4*e;u.tail.rotation.y=.25*Math.sin(t*2)
 if(k>=m.end){u.body.rotation.x=0;u.body.position.set(0,0,0);u.head.rotation.z=u.head.rotation.y=0;return false}return true
}
// Rolling in the grass (same fact sheet, Olfactory signals: "Scrape the ground with feet, roll around in grass, rub
// cheeks on bark of trees"): every several minutes, lying on the grass away from the water, the tiger rolls over onto its
// back, legs loose in the air, and wriggles its shoulders into the ground with its head turned and rubbing, for a few
// seconds, then rolls back onto its belly. Estimates: how often, how long, the pose.
// Ground scrapes (same fact sheet, Olfactory signals: "Scrape the ground with feet"): now and then, stopping after a
// walk, the tiger stands, dips its head to sniff, and rakes the ground behind it with its hind feet, one then the other,
// a few times, leaving a raw patch of scuffed earth behind its heels; it sniffs again and then settles. The patch stays
// till the next scrape. Estimates: how often (about 1 in 4 stops, no more than every few minutes), the kick count and
// pace, the patch size.
let scrapeMat=null
function tigerScrape(g,dt,t,c){const u=g.userData,b=u.body;c.k+=dt;const k=c.k,s=g.scale.x,on=k>.8&&k<3.6?1:0,e=Math.min(1,dt*6)
 b.position.y+=(0-b.position.y)*e;b.rotation.x+=((on?.12:0)-b.rotation.x)*e;u.head.rotation.x+=((k<.8||k>3.6?.55:.2)-u.head.rotation.x)*e;u.head.rotation.y*=.9
 u.legs[0].rotation.x=u.legs[1].rotation.x=0;const kk=(k-.8)*3.4;u.legs[2].rotation.x=on?.9*Math.max(0,Math.sin(kk*Math.PI)):0;u.legs[3].rotation.x=on?.9*Math.max(0,Math.sin((kk-1)*Math.PI)):0
 u.tail.rotation.x=.25*on;if(on&&!c.m){c.m=1;scrapeMat=scrapeMat||new T.MeshLambertMaterial({color:'#5e4a36',transparent:true,opacity:.6,depthWrite:false})
   const m=u.scrape||(u.scrape=new T.Mesh(new T.CircleGeometry(1,14),scrapeMat.clone()));if(!m.parent)scene.add(m);const f=[Math.sin(g.rotation.y),Math.cos(g.rotation.y)],x=g.position.x-f[0]*1.05*s,z=g.position.z-f[1]*1.05*s
   m.position.set(x,H(x,z)+.03,z);m.rotation.set(-Math.PI/2,0,-g.rotation.y);m.scale.set(.22*s,.45*s,1)}
 if(k>4.4){u.legs.forEach(l=>l.rotation.x=0);b.rotation.x=0;u.tail.rotation.x=0;return false}return true}
function tigerRoll(g,dt,t,r){const u=g.userData,b=u.body;r.k+=dt;const D=r.dur,k=r.k,h=.62,sm=x=>x*x*(3-2*x)
 const up=k<1.1?sm(k/1.1):k>D-1.1?sm(Math.max(0,(D-k)/1.1)):1,w=up>.95?.22*Math.sin(k*3.2):0,th=r.side*(2.6*up+w*Math.min(1,k-1.1))
 b.rotation.z=th;b.rotation.x=0;b.position.x=h*Math.sin(th);b.position.y=(.32-.02*up)-h*Math.cos(th)
 u.legs.forEach((l,i)=>l.rotation.x=(i<2?-1.45:-1.35)*(1-up)+((i<2?-.9:-.5)+.35*Math.sin(t*2.4+i*1.7))*up)
 u.head.rotation.z=-th*.45;u.head.rotation.y=.5*Math.sin(k*1.6)*up;u.head.rotation.x=-.2*up;u.tail.rotation.y=.6*Math.sin(t*1.5)
 if(k>=D){b.rotation.z=0;b.position.x=0;b.position.y=-.3;u.head.rotation.z=0;return false}return true}
AREA_HOOKS.push([8,388,()=>{const pool=[4.6,392.6],water=[4.2,391.3],edge=edgeSpots(TIGER_YARD,1.6),life=catLife();let sip=null,tree=null,tg=null,roll=null,rollN=60+Math.random()*120,scr=null,scrN=20+Math.random()*60
 const trees=data.trees.filter(([x,z,h])=>h>4&&inside(x,z,TIGER_YARD)&&!(typeof goneTree==='function'&&goneTree([x,z])))
 bigCats([[11.85,388,-1.96,'tiger',1.35]],TIGER_YARD,{speed:1.1,pause:[15,45],spot:()=>{const r=Math.random();sip=null;tree=null
     if(r>.3&&r<.42&&trees.length){const [x,z,h]=trees[Math.floor(Math.random()*trees.length)],tr=Math.min(.39,h*.018),an=(tg?Math.atan2(tg.position.x-x,tg.position.z-z):Math.random()*6.3)+(Math.random()-.5)*1.2,d=tr+.9*1.35,X=x+Math.sin(an)*d,Z=z+Math.cos(an)*d;if(insideBy(X,Z,TIGER_YARD,.6)){tree={tree:[x,z,tr],an,k:0};return [X,Z]}}
     return r<.18?[pool[0]+(Math.random()-.5)*1.2,pool[1]+(Math.random()-.5)*.5]:r<.3?(sip=[water[0]+(Math.random()-.5)*1.2,390.4]):edge()},
   atGoal:at=>at&&Math.hypot(at[0]-pool[0],at[1]-pool[1])<1.2?40+Math.random()*50:sip?9+Math.random()*5:tree?(tree.scr=Math.random()<.5,tree.side=Math.random()<.5?1:-1,tree.end=tree.scr?9.5+Math.random()*1.5:5.2,tree.end+.3):0,
   rise:(g,mode)=>roll?roll.dur-roll.k+.5:scr?4.6-scr.k:catRise(g,mode),
   extra:(g,t,dt,mode,a)=>{g.userData.mark=tree;tg=g
     if(tree&&tree.end&&mode!=='walk'){if(!tigerMark(g,dt,t,tree))tree=null;return}
     const pm=a.pm;a.pm=mode;scrN-=dt
     if(scr){if(mode==='walk'||!tigerScrape(g,dt,t,scr)){scr=null;scrN=150+Math.random()*150};if(scr)return}
     if(pm==='walk'&&mode!=='walk'&&!sip&&!tree&&scrN<=0&&Math.random()<.25&&Math.hypot(g.position.x-pool[0],g.position.z-pool[1])>3){scr={k:0};return}
     if(roll){if(mode==='walk'||!tigerRoll(g,dt,t,roll)){if(mode==='walk'){const b=g.userData.body;b.rotation.z=0;b.position.x=0;g.userData.head.rotation.z=0}roll=null;rollN=180+Math.random()*240}return}
     rollN-=dt;if(rollN<=0&&mode==='look'&&!sip&&g.userData.body.position.y<-.26&&Math.hypot(g.position.x-pool[0],g.position.z-pool[1])>3){roll={k:0,dur:6+Math.random()*4,side:Math.random()<.5?1:-1};rollN=60;return}
     life(g,t,dt,mode,a);const near=Math.hypot(g.position.x-pool[0],(g.position.z-pool[1])*1.6)<1.6?1:0,u=g.userData
     const on=sip&&mode!=='walk'&&Math.hypot(g.position.x-sip[0],g.position.z-sip[1])<.7;a.dk=Math.max(0,Math.min(1,(a.dk||0)+(on?dt/.8:-dt/.6)))
     if(on)g.rotation.y+=wrapA(Math.atan2(water[0]-g.position.x,water[1]-g.position.z)-g.rotation.y)*Math.min(1,dt*2)
     if(a.dk>0){const k=a.dk*a.dk*(3-2*a.dk),lp=Math.max(0,Math.sin(t*25))
       u.legs.forEach((l,i)=>l.rotation.x=l.rotation.x*(1-k)+(i<2?-.95:-.55)*k);u.body.position.y=u.body.position.y*(1-k)-.2*k;u.body.rotation.x=.18*k
       u.head.rotation.x=u.head.rotation.x*(1-k)+(.75+.04*lp)*k;u.head.userData.jaw.rotation.x=.12*lp*k;a.drk=1}
     else if(a.drk){a.drk=0;u.body.rotation.x=0}
     a.soak=(a.soak||0)+(near-(a.soak||0))*Math.min(1,dt*1.2);u.body.position.y-=.05*a.soak}})}])

// The Guided Bus Tour: the two double-decker tour buses now drive the zoo's service roads (OpenStreetMap) instead of
// standing parked. Each rolls along at tour pace, about 9 km/h, slowing to pull up for a stop at an exhibit every so often
// while the guide talks, then moving on; at the end of its road it pauses and turns round to drive back. The body follows
// the slope of the road. Guesses: speed, where and how long it stops, the turnaround.
let busesMade=false
// Tour bus riders: most seats on both decks of the Guided Bus Tour are taken, visitors sitting facing forward (heads and
// shoulders showing over the seat backs, more up top in the open air), plus a driver at the wheel and the tour guide
// standing at the front of the upper deck. Guess: how full the buses run.
function busRiders(g,passenger=false){const shirts=['#d9534f','#f0c05a','#5b8bd0','#f4f1ea','#6aa36f','#2f3640','#e58bb5','#8e6bbf'],skins=['#f1c9a5','#c68e63','#8d5a3b','#e8b48f'],hairs=['#2a211b','#5a3b22','#c9a86a','#111','#9a9a9a']
 // Preserve the seat occupancy sequence. These riders are batched once
 // with their bus, including the near-side row visible from Front Street.
 const form=new T.IcosahedronGeometry(1,0)
 const person=(x,y,z,c)=>{
   const shirt=c||pick(shirts),skin=pick(skins),hair=pick(hairs)
   const lean=.052*S(z*16+x),turn=.77*S(z*13+x*4)
   B(g,shirt,x,y+.31,z,.211,.296,.145,form).rotation.z=lean
   for(const side of [-1,1]){
     const u=x+side*.178
     L(g,shirt,[u,y+.46,z],[u+side*.038,y+.288,z+.036],.062)
     L(g,skin,[u+side*.038,y+.288,z+.036],[u,y+.24,z+.226],.041)
   }
   B(g,skin,x+lean,y+.663,z+.02,.108,.137,.115)
   B(g,hair,x+lean,y+.727,z-.013,.115,.103,.116).rotation.x=-.22
   if(C(z*12+x)>.26){
     B(g,shirt,x+lean,y+.758,z,.124,.087,.13)
     B(g,shirt,x+lean+.058*S(turn),y+.756,z+.105,.117,.012,.112,form)
   }
 }
 for(const side of [-1,1])for(let i=-5;i<=5;i++)for(const [y,fill] of [[1.08,.5],[2.64,.75]])if(R()<fill&&(!passenger||i<4))person(side*.76+(R()-.5)*.1,y+.27,i*.85+.2)
 person(.6,1.35,4.2,'#e9e6dc');const gy=2.64+.27;Q(g,'#3f6b45',0,gy+.62,4.4,.4,.62,.26);B(g,'#e0b48f',0,gy+1.08,4.4,.11,.13,.11,round);B(g,'#4a5a3a',0,gy+1.18,4.4,.16,.05,.16,round)}
function makeBuses(){
 for(const [ri,start] of [[0,.15],[1,.6]]){
   const r=BUS_ROADS[ri],seg=[0];for(let j=1;j<r.length;j++)seg.push(seg[j-1]+Math.hypot(r[j][0]-r[j-1][0],r[j][1]-r[j-1][1]))
   const len=seg.at(-1),at=d=>{let j=1;while(j<r.length-1&&seg[j]<d)j++;const f=(d-seg[j-1])/(seg[j]-seg[j-1]||1),[x,z]=r[j-1],[u,v]=r[j];return [x+(u-x)*f,z+(v-z)*f]}
   const [x,z]=at(len*start),a=actor(()=>{const g=group(scene,x,H(x,z),z,0);g.rotation.order='YXZ';tourBus(x,z,0,g);busRiders(g);return g},g=>busDriver(g,at,len,len*start))
   a.always=true;a.far=220
   if(ri===1&&typeof ZooRides!=='undefined'){const drive=a.brain;a.brain=(...args)=>{drive(...args);if(ZooRides.bus)a.g.visible=false}}
 }
}
function busDriver(g,at,len,d0){
 let d=d0,dir=1,v=0,hold=0,nextStop=60+Math.random()*120,yaw=null,turning=0
 return (a,t,dt)=>{
   const p=g.position
   if(turning>0){turning-=dt;g.rotation.y+=Math.PI/6*dt;if(turning<=0){dir=-dir;yaw=null}return}
   if(hold>0){hold-=dt;v=0;return}
   nextStop-=v*dt
   const want=nextStop<12||(dir>0?len-d:d)<12?1:2.5
   v+=(want-v)*Math.min(1,dt*.6)
   if(nextStop<=0){hold=15+Math.random()*15;nextStop=120+Math.random()*120}
   d+=dir*v*dt
   if(d>=len-1||d<=1){d=Math.max(1,Math.min(len-1,d));hold=20;turning=6;return}
   const [x,z]=at(d),[fx,fz]=at(d+dir*3),[bx,bz]=at(d-dir*3),head=Math.atan2(fx-bx,fz-bz)
   if(yaw===null)yaw=head;yaw+=wrapA(head-yaw)*Math.min(1,dt*2);g.rotation.y=yaw
   p.set(x,H(x,z),z);g.rotation.x=-Math.atan2(H(fx,fz)-H(bx,bz),6)
 }
}

// A grizzly now and then walks to a tree, turns its back to the trunk, rears up against it and shimmies up and down,
// rubbing its back on the bark, as bears famously do. Guesses: how often (about one walk in eight), how long (8-14 s).
// The grizzly and Andean bear habitats: bears that move like bears. A heavy, rolling amble with the head low and swinging
// (bears walk with both legs on one side moving close together), long stops to dig and sniff at the ground or sit and look
// about, and now and then one rears up on its hind legs to sniff the air, then drops back down. The grizzlies often wander
// into their pool and wade in up to the shoulders. Guesses: speeds, how often they stand, how much time they spend in water.
function bearActor(x,z,a,andean,sun,polar){
 const c=polar?'#ebe5d3':andean||sun?'#1d1b19':'#6b4a2e',muz=polar?'#e2dbc6':sun?'#b8976a':andean?'#d8c9a0':'#8a6a48',s=polar?1.35:sun?.67:andean?.83:1.04,g=group(scene,x,H(x,z),z,a);g.scale.setScalar(s)
 g.userData.species=sun?'sun bear':polar?'polar bear':andean?'Andean bear':'grizzly bear'
 const body=g.userData.body=limb(g,0,.45,-.45,b=>{
   if(polar){mammalContour(b,c,[[-.22,.23,0,0],[-.18,.23,.165,.187],[-.09,.222,.28,.33],[.055,.221,.349,.412],
     [.24,.219,.375,.455],[.46,.235,.368,.481],[.69,.251,.341,.469],[.85,.271,.305,.41],
     [1,.283,.258,.319],[1.16,.279,.21,.237],[1.34,.271,.182,.188],[1.43,.27,0,0]],true);return}
   const grizzly=!sun&&!andean
   mammalContour(b,c,[[-.23,.18,0,0],[-.183,.17,.171,.23],[-.064,.17,.322,.364],[.136,.18,.387,.415],
     [.374,.189,.398,.432],[.596,.197,.38,.426],[.764,.212,.369,grizzly?.43:.388],
     [.911,.219,.315,grizzly?.389:.324],[1.057,.234,.271,.255],[1.21,.249,.191,.179],[1.297,.25,0,0]],true)
   if(sun||andean)for(const e of [-1,1]){
     const color=sun?'#e4ad59':'#ceb78e'
     B(b,color,e*.09,.033,1.047,.124,.036,.04).rotation.z=e*.53
     B(b,color,e*.154,.087,1.05,.042,.084,.035).rotation.z=-e*.4
   }
 })
 g.userData.head=limb(body,0,.245,polar?1.37:1.25,h=>{
   mammalContour(h,c,[[-.18,.019,0,0],[-.112,.015,.188,.188],[.013,.012,.238,.213],[.126,.004,.214,.191],
     [.205,-.003,.161,.141],[.262,-.014,.104,.094],[.285,-.024,0,0]],true)
   mammalContour(h,muz,[[.134,-.033,.108,.116],[.222,-.027,.124,.111],[.296,-.04,.096,.084],
     [.347,-.035,.083,.068],[.375,-.036,0,0]],true)
   B(h,'#262327',0,-.012,.356,.069,.045,.036,round)
   B(h,'#382921',0,-.086,.305,.082,.009,.047)
   for(const e of [-1,1]){
     B(h,'#0d0b0b',e*.036,-.017,.386,.018,.011,.008)
     B(h,c,e*.159,.176,.005,.073,.078,.053,round)
     B(h,polar?'#c5b698':'#48352b',e*.17,.182,.04,.044,.05,.026)
     if(andean){
       B(h,muz,e*.12,.056,.197,.075,.079,.046,round)
       B(h,c,e*.12,.056,.213,.052,.055,.041,round)
       B(h,muz,e*.122,.114,.173,.024,.072,.028).rotation.x=-.83
     }
     const z=andean?.252:.232
     B(h,'#352615',e*.107,.056,z,.026,.023,.017,round)
     B(h,'#0b0a09',e*.107,.056,z+.011,.017,.016,.011)
     B(h,'#fcf6dc',e*.111,.062,z+.02,.004)
   }
 })
 const foot=(parent,x,front)=>limb(parent,x,front?.05:.5,front?.868:-.418,l=>{
   mammalContour(l,c,[[.357,0,0,0],[.237,0,.132,.158],[.096,0,.176,.206],[-.081,front?-.028:.035,.153,.173],
     [-.198,front?-.033:.04,.127,.142],[-.322,front?.006:-.039,.116,.13],[-.41,.007,.102,.096],[-.465,.02,0,0]])
   B(l,c,0,-.425,.05,.128,.075,front?.164:.184,round)
   B(l,polar?'#61554a':'#362c25',0,-.476,.066,.078,.022,.088)
   for(let i=-2;i<=2;i++){
     const z=.158-.009*i*i+(front?0:.018)
     B(l,c,i*.045,-.448,z,.036,.05,.052)
     L(l,polar?'#44372b':'#ae9482',[i*.045,-.458,z+.028],[i*.045,-.49,z+(sun?.105:.079)],.014,cone)
   }
 })
 g.userData.legs=[foot(body,-.21,true),foot(body,.21,true),foot(g,-.21,false),foot(g,.21,false)]
 // A sun bear walks pigeon-toed, front feet most of all.
 // The turn is built into the leg, so the foot still meets the ground exactly.
 if(sun)g.userData.legs.forEach((l,i)=>{for(const m of l.children)m.geometry=m.geometry.clone().rotateY((i%2?-1:1)*(i<2?.5:.28))})
 return g
}
// Panda Ridge: the two giant pandas that were statues. Like real pandas they spend most of the day eating: one sits back
// on its haunches with hind legs stuck out in front, holds a bamboo stalk in a forepaw and brings it to its mouth again
// and again, chewing. Between meals it ambles slowly, pigeon-toed and head low, to a new spot, or lies down on its belly
// to rest. Guesses: the habitat (the OpenStreetMap outline round the stop), how long they eat and rest, two in one yard
// (the real pair may be kept apart).
// About a third of meals it eats reclining instead, leaned well back with its hind legs stuck out and both forepaws
// working the bamboo above its chest, the lazy pose pandas are loved for. Guess: how often.
function pandaActor(x,z,a){
 const w='#f2eee2',k='#1c1b1d',g=group(scene,x,H(x,z),z,a),u=g.userData;g.scale.set(.85,.75,.85)
 g.userData.species='panda'
 const body=u.body=limb(g,0,.45,-.45,b=>{
   // Continuous shoulder saddle. The colour boundaries share a cross section.
   const rear=[.59,.16,.388,.412],neck=[.995,.18,.305,.349]
   mammalContour(b,w,[[-.23,.16,0,0],[-.18,.16,.226,.235],[-.07,.153,.33,.343],[.12,.146,.407,.402],[.32,.15,.42,.421],rear],true)
   mammalContour(b,k,[rear,[.765,.17,.392,.423],[.9,.178,.366,.396],neck],true)
   mammalContour(b,w,[neck,[1.105,.18,.273,.301],[1.22,.18,.17,.191],[1.27,.18,0,0]],true)
   B(b,w,0,.093,-.21,.081,.071,.067,round)
 })
 u.head=limb(body,0,.181,1.188,h=>{
   // Wide cheekbones and a shallow, tapered bridge to the nose.
   const skull=new T.SphereGeometry(1,32,22),v=skull.attributes.position
   for(let i=0;i<v.count;i++){
     const y=v.getY(i)
     v.setX(i,v.getX(i)*(1-.21*y));if(y<0)v.setY(i,y*(1+.13*y))
   }
   skull.computeVertexNormals()
   B(h,w,0,.006,.054,.306,.284,.273,skull)
   B(h,w,0,-.057,.278,.115,.115,.105,round)
   B(h,'#dfd8cb',0,-.164,.252,.105,.052,.087,round)
   B(h,k,0,-.137,.318,.101,.018,.037,round)
   for(const side of [-1,1]){
     B(h,w,side*.047,-.105,.297,.081,.052,.073,round)
     B(h,k,side*.209,.235,-.029,.093,.104,.064,round).rotation.z=-.31*side
     B(h,'#302c29',side*.224,.241,.008,.055,.062,.035,round)
     // Follow the cheek surface. The dark patch runs below and outside each eye.
     const patch=B(h,k,side*.129,.004,.293,.057,.103,.022,round)
     patch.rotation.order='YXZ';patch.rotation.y=side*.422;patch.rotation.z=side*.56
     B(h,'#6b4330',side*.107,.044,.319,.021,.019,.014,round)
     B(h,'#0f0e10',side*.107,.045,.327,.014,.014,.011)
     B(h,'#fffdf0',side*.102,.051,.335,.0045)
   }
   B(h,k,0,-.066,.378,.065,.039,.032,round)
   for(const side of [-1,1])B(h,'#0c0a09',side*.034,-.069,.404,.018,.009,.008)
   L(h,k,[0,-.09,.382],[0,-.14,.347],.006)
 })
 const paw=(parent,side,front)=>limb(parent,side*.228,front?.05:.5,front?.87:-.42,l=>{
   const bend=front?-.045:.045
   mammalContour(l,k,[[.365,0,0,0],[.245,0,.134,.152],[.106,0,front?.163:.189,front?.197:.214],[-.058,bend*.45,.174,.187],
     [-.184,bend,.135,.14],[-.308,front?0:-.047,.103,.118],[-.397,.006,.097,.112],[-.465,.03,.081,.077],[-.483,.04,0,0]])
   B(l,k,0,-.428,.051,.111,.072,front?.145:.165,round)
   B(l,'#38302c',0,-.478,.049,.071,.019,.08)
   for(let i=-2;i<=2;i++){
     const f=.144-i*i*.009+(front?0:.018)
     B(l,k,i*.037,-.449,f,.032,.043,.055)
     B(l,'#70655b',i*.037,-.466,f+.047,.011,.012,.021)
   }
   if(front)B(l,k,-side*.085,-.399,.109,.047,.047,.069,round)
 })
 u.legs=[paw(body,-1,true),paw(body,1,true),paw(g,-1,false),paw(g,1,false)]
 u.bam=limb(body,0,0,0,q=>{
   L(q,'#8ba34e',[-.21,0,0],[.67,0,0],.019)
   for(let i=-1;i<=3;i++)L(q,'#71813a',[i*.16,0,0],[i*.16+.011,0,0],.024)
   for(let i=0;i<4;i++)B(q,'#587938',.46+i*.063,i%2?.047:-.047,0,.109,.015,.025).rotation.z=i%2?.55:-.55
 });u.bam.visible=false
 return g
}
// Project the baked silhouette onto the floor. All the leg pivots rotate around
// the transverse axis. Cache the y/z contour once instead of scanning the whole mesh.
function mammalSupport(part,pitch){
 if(!part.userData.profile){
   const p=part.children.find(m=>m.isMesh).geometry.attributes.position,pts=[]
   for(let i=0;i<p.count;i++)pts.push([p.getY(i),p.getZ(i)])
   pts.sort((a,b)=>a[0]-b[0]||a[1]-b[1])
   const hull=list=>{const h=[];for(const c of list){
     while(h.length>1){const a=h[h.length-2],b=h[h.length-1]
       if((b[0]-a[0])*(c[1]-a[1])>(b[1]-a[1])*(c[0]-a[0]))break
       h.pop()}
     h.push(c)}return h}
   part.userData.profile=hull(pts).concat(hull(pts.reverse()))
 }
 const c=Math.cos(pitch),s=Math.sin(pitch);let d=-Infinity
 for(const pt of part.userData.profile)d=Math.max(d,s*pt[1]-c*pt[0])
 return d
}
function bearFeet(u,walk){
 const b=u.body
 u.legs.forEach((leg,i)=>{
   const x=leg.rotation.x,last=leg.userData.last??x
   leg.userData.last=x
   const lift=walk&&x<last?.05*Math.max(0,1-(x/.35)**2):0
   if(i>=2)leg.position.y=mammalSupport(leg,x)+lift
   else if(Math.abs(b.rotation.x)<.32){
     const y=mammalSupport(leg,x+b.rotation.x)+lift
     const ground=((y-b.position.y+leg.position.z*Math.sin(b.rotation.x))/Math.cos(b.rotation.x)-leg.position.x*Math.sin(b.rotation.z))/Math.cos(b.rotation.z)
     leg.position.y=.05+(ground-.05)*Math.min(1,(.32-Math.abs(b.rotation.x))/.17)
   }else leg.position.y=.05
 })
}
// Animals that sit or lie between walks get up before moving off (the roamer waits while the pose blends out).
const downRise=g=>g.userData.down>.2?1.8:0
function pandaLife(){
 let sit=0,lie=0,recline=false
 const grip=new V(),mouth=new V(),axis=new V(1,0,0)
 return (g,t,dt,mode,a)=>{const u=g.userData,body=u.body,head=u.head,[fl,fr,bl,br]=u.legs,e=Math.min(1,dt*1.5)
   if(mode==='graze')recline=!!a.recl
   sit+=((mode==='graze'?1:0)-sit)*e;lie+=((mode==='look'&&a.rest?1:0)-lie)*e
   if(mode==='walk'){a.rest=Math.random()<.4;a.recl=Math.random()<.35;head.rotation.y=.12*Math.sin(t*2+a.seed);u.face=null}
   else if(u.face!=null)g.rotation.y+=wrapA(u.face-g.rotation.y)*Math.min(1,dt*1.2)
   u.bam.visible=sit>.5;u.down=Math.max(sit,lie)
   if(mode==='graze'&&(a.pc=(a.pc??6)-dt)<=0){a.pc=a.pl?8+Math.random()*10:6+Math.random()*6;a.pl=!a.pl&&!a.recl}
   a.pk=Math.max(0,Math.min(1,(a.pk||0)+(a.pl&&mode==='graze'?dt:-dt)*1.2));const pk=a.pk*a.pk*(3-2*a.pk)
   if(sit>.02){const bite=Math.max(0,Math.sin(t*.9+a.seed))*(1-pk),chew=.05*Math.sin(t*9)
     const r=recline?1:0;body.rotation.x=(-1.05-.95*r)*sit
     body.position.y=Math.max(.45-.253*sit,mammalSupport(body,body.rotation.x))
     bl.rotation.x=br.rotation.x=(-1.3-.2*r)*sit
     fl.rotation.x=(-.39-.49*bite+.25*r-.55*pk)*sit;fr.rotation.x=(.12-.45*bite-.29*r-1.06*pk)*sit
     head.rotation.x=(.74-.19*bite+chew+.46*r-.07*pk)*sit
     head.rotation.y=.15*Math.sin(t*1.3+a.seed)*pk
   }else if(lie>.02){
     body.position.y=.45-.178*lie;body.rotation.x=0
     fl.rotation.x=fr.rotation.x=-1.27*lie;bl.rotation.x=br.rotation.x=1.44*lie
     head.rotation.x=.32*lie;head.rotation.z=.45*lie
   }else{
     body.rotation.x=0;body.position.y=.45+(mode==='walk'?.049*Math.abs(fl.rotation.x):0)
   }
   if(lie<=.02)head.rotation.z=0
   fl.position.z=fr.position.z=.87
   bearFeet(u,mode==='walk')
   if(u.bam.visible){
     // The stalk passes through the holding paw and the mouth. When stripping,
     // it rotates across the second paw as the head moves along the culm.
     grip.set(0,-.431,.082).applyQuaternion(fl.quaternion).add(fl.position)
     mouth.set(0,-.14,.35).applyQuaternion(head.quaternion).add(head.position)
     if(pk>0){
       const dy=(mouth.y-grip.y)*pk,dz=(mouth.z-grip.z)*pk
       fl.position.y+=dy;fr.position.y+=dy;fl.position.z+=dz;fr.position.z+=dz
       grip.y+=dy;grip.z+=dz
     }
     u.bam.position.copy(grip)
     u.bam.quaternion.setFromUnitVectors(axis,mouth.sub(grip).normalize())
   }
 }
}
// Fresh bamboo (San Diego Zoo Animals & Plants "Giant Panda": "we offer several hundred pounds of fresh, homegrown bamboo
// to giant pandas every day"; pandas "use their teeth to peel off the tough outer layers to reveal the soft inner tissue
// of the stalk"). Two heaps of cut stalks lie on open ground in the yard, put where the path has a clear view of them, and
// a panda often walks to a heap and sits beside it to eat. Part of each sitting meal it holds the stalk sideways in both
// forepaws across its mouth and works along it, peeling. Estimates: where the heaps lie, how big, how often they go to
// them, the peeling pose and timing.
function pandaPiles(yard,free){const xs=yard.map(q=>q[0]),zs=yard.map(q=>q[1]),rc=new T.Raycaster(),c=[]
 const P=typeof patches==='undefined'?[]:patches.filter(([x,y,z])=>x>Math.min(...xs)-6&&x<Math.max(...xs)+6&&z>Math.min(...zs)-6&&z<Math.max(...zs)+6)
 const leafy=(E,O)=>{const dx=O.x-E.x,dy=O.y-E.y,dz=O.z-E.z;for(const [px,py,pz,w,h] of P)for(let k=0;k<2;k++){const t=px*2.17+pz*.9+k*Math.PI/2,nx=Math.sin(t),nz=Math.cos(t),dn=dx*nx+dz*nz
   if(Math.abs(dn)<1e-4)continue;const f=((px-E.x)*nx+(pz-E.z)*nz)/dn;if(f<=0||f>=1)continue;const hy=E.y+dy*f-py,u=(E.x+dx*f-px)*Math.cos(t)-(E.z+dz*f-pz)*Math.sin(t);if((2*u/w)**2+(2*hy/h)**2<1)return true}return false}
 for(let x=Math.min(...xs);x<=Math.max(...xs);x+=1)for(let z=Math.min(...zs);z<=Math.max(...zs);z+=1){if(!free(x,z)||trunkGap(x,z)<1.5)continue;const n=nearest(x,z);if(!n||n.d>8)continue
   const O=new T.Vector3(x,H(x,z)+.5,z),E=new T.Vector3(n.X,n.Y+1.6,n.Z),dv=O.clone().sub(E),d=dv.length();if(leafy(E,O))continue
   rc.set(E,dv.normalize());rc.far=d-.3;if(rc.intersectObjects(habitatObjects(),true).some(h=>h.object.isMesh&&!h.object.isInstancedMesh&&!(h.object.material&&h.object.material.transparent)))continue;c.push([x,z,n.d])}
 c.sort((p,q)=>p[2]-q[2]);const out=[];for(const q of c){if(out.every(o=>Math.hypot(o[0]-q[0],o[1]-q[1])>5))out.push(q);if(out.length===2)break}
 for(const [x,z] of out){const y0=H(x,z),r=Math.random()*6.3,cr=Math.cos(r),sr=Math.sin(r),at=(u,v,y)=>[x+u*cr+v*sr,y0+y,z-u*sr+v*cr]
   for(let i=0;i<9;i++){const a=(Math.random()-.5)*.5,l=1.5+Math.random()*.8,o=(i-4)*.09,y=.04+.05*(i%3)
     L(scene,i%4?'#7fa84a':'#9cb85a',at(o-Math.sin(a)*l/2,-Math.cos(a)*l/2,y),at(o+Math.sin(a)*l/2,Math.cos(a)*l/2,y),.022)
     for(let j=0;j<2;j++){const [lx,ly,lz]=at(o+Math.sin(a)*l/2+(Math.random()-.5)*.2,Math.cos(a)*l/2-.05+(Math.random()-.5)*.2,y+.03);B(scene,'#5f8f3a',lx,ly,lz,.16,.03,.22)}}}
 return pandaPiles.last=out.map(([x,z])=>({x,z,by:null}))}
// Scent marking (SDZWA fact sheet "Giant Panda", Behavior & Ecology, updated 2026-11-11: "Mark trees, rocks, logs,
// stumps"; postures include "Back up to a surface"; "Also rub cheeks, neck and shoulders, and haunches on rocks and other
// firm surfaces"; "Males scent mark year-round"). About one walk in eight a panda goes to a tree in its yard, turns round,
// backs its rump against the trunk and rubs it up and down and side to side for 8-12 s, glancing back over its shoulder,
// then walks on. Estimates: how often, how long, the rubbing motion; which trees (any trunk in the yard over 3 m).
function pandaMark(g,t,dt,mode){const u=g.userData,M=u.mark;if(!M||!M.dur||mode==='walk'){if(M&&mode==='walk'&&M.dur)u.mark=null;return false}
 M.k+=dt;const w=Math.max(0,Math.min(1,M.k/1.2,(M.dur-M.k)/1)),body=u.body,head=u.head,[fl,fr,bl,br]=u.legs,c=Math.sin(M.k*5.2)
 g.rotation.y+=wrapA(M.away-g.rotation.y)*Math.min(1,dt*3);const p=g.position,d=M.tr+.5*g.scale.x;p.x+=(M.tx+Math.sin(M.away)*d-p.x)*Math.min(1,dt*2);p.z+=(M.tz+Math.cos(M.away)*d-p.z)*Math.min(1,dt*2);p.y=H(p.x,p.z)
 body.rotation.x=.12*w;body.position.y=.45+(.035*c-.03)*w;body.rotation.z=.07*Math.sin(M.k*2.6)*w;bl.rotation.x=br.rotation.x=(.25+.08*c)*w;fl.rotation.x=fr.rotation.x=-.1*w
 head.rotation.y=(.9*Math.sin(M.k*.6)>0?.9:-.9)*Math.max(0,Math.sin(M.k*.6))*w;head.rotation.x=.1*w;u.marking=w>.5?1:0
 bearFeet(u,false)
 if(M.k>=M.dur){u.mark=null;u.marking=0;body.rotation.z=0}return true}
// The male's handstand: he backs up to a trunk, plants his forepaws, walks his hind feet up the bark and holds his rump
// high to leave his scent. Sources and guesses are in habitats/giant-panda.md. The two trees (x, z, the way he faces)
// are in plain side view of the path.
const PANDA_HANDSTANDS=[[-131,276,2.356],[-134,281,-.785]]
function pandaHandstand(g,t,dt,mode){
 const u=g.userData,M=u.mark;if(!M||!M.hand||!M.dur)return false
 const body=u.body,head=u.head,[fl,fr,bl,br]=u.legs,p=g.position,sx=g.scale.x,ease=(a,b,k)=>{k=Math.max(0,Math.min(1,(k-a)/(b-a)));return k*k*(3-2*k)}
 const away=wrapA(M.away-g.rotation.y),fx=Math.sin(M.away),fz=Math.cos(M.away),out=(p.x-M.tx)*fx+(p.z-M.tz)*fz
 if(M.k===0){
   // Turn his back to the trunk, then step backwards up to it.
   const turn=Math.max(-.9*dt,Math.min(.9*dt,away)),lined=Math.abs(away)<.04,back=lined?Math.min(.3*dt,Math.max(0,out-M.tr-.5)):0
   g.rotation.y+=turn;p.x-=fx*back;p.z-=fz*back
   if(lined){const side=(p.x-M.tx)*fz-(p.z-M.tz)*fx,e=Math.min(.12*dt,Math.abs(side))*Math.sign(side);p.x-=fz*e;p.z+=fx*e}
   M.ph=(M.ph||0)+(Math.abs(turn)*.55+back)*5.5;M.sw=(M.sw||0)+((back||Math.abs(turn)>.2*dt?.24:0)-(M.sw||0))*Math.min(1,dt*5)
   u.legs.forEach((l,i)=>l.rotation.x=-M.sw*Math.sin(M.ph+(i%2)*Math.PI));head.rotation.y=lined?.5*Math.sin(t*1.1):0;head.rotation.x=.1
   body.rotation.x=body.rotation.z=0;body.position.y=.45;p.y=H(p.x,p.z);bearFeet(u,true)
   if(lined&&out-M.tr<.505&&M.sw<.02&&Math.abs((p.x-M.tx)*fz-(p.z-M.tz)*fx)<.01)M.k=1e-6
   return true
 }
 M.k+=dt
 const left=M.dur-M.k,hop=(a,b)=>ease(a,b,M.k)*ease(a*.6,b*.6+.3,left),up=hop(.1,1.7),high=up*(1+.035*Math.sin(M.k*2.7)*ease(2,3,M.k)*ease(1.8,2.6,left)),pitch=1.1*high
 const d=M.tr+.5+.25*up;p.x=M.tx+fx*d;p.z=M.tz+fz*d;p.y=H(p.x,p.z);g.rotation.y=M.away
 const s=Math.sin(pitch),c=Math.cos(pitch)
 body.rotation.x=pitch;body.rotation.z=.04*Math.sin(M.k*1.9)*up
 fl.rotation.x=-pitch+.05*Math.sin(M.k*1.9)*up;fr.rotation.x=-pitch-.05*Math.sin(M.k*1.9)*up
 // Forelegs stay upright under the shoulders and carry him.
 const stand=Math.max(mammalSupport(fl,fl.rotation.x+pitch),mammalSupport(fr,fr.rotation.x+pitch))
 body.position.y=.45+(stand+.87*s-.05*c-.45)*Math.min(1,pitch/.3)
 bearFeet(u,false)
 for(const l of [fl,fr])l.position.y=(mammalSupport(l,l.rotation.x+pitch)-body.position.y+.87*s)/c
 // One hind foot goes up the bark after the other.
 const bark=(M.tr-d)/sx+.012
 ;[bl,br].forEach((l,i)=>{const k=hop(.1+.45*i,1.25+.45*i),on=Math.min(1,pitch/.25),floor=l.position.y,x=(i?1:-1)*(.228-.1*k)
   const hy=body.position.y+.05*c-.03*s,hz=-.45+.05*s+.03*c,reach=Math.max(0,Math.min(1,(hz-bark-Math.max(0,M.tr/sx-Math.sqrt(Math.max(0,(M.tr/sx)**2-x*x)))*-1)/.483))
   const lean=Math.asin(reach),a=k<.5?lean*k*2:lean+(Math.PI-2*lean)*(k-.5)*2*.8
   l.rotation.x=a;l.position.x=x;l.position.y=floor+(hy-floor)*on;l.position.z=-.42+(hz+.42)*on})
 head.position.set(0,.181+.14*up,1.188-.17*up);head.rotation.set(.1-1.05*up,.35*Math.sin(M.k*.9)*up,0)
 u.marking=up>.5?1:0;u.handstand=up
 if(left<=0){for(const [l,x] of [[bl,-.228],[br,.228]])l.position.set(x,.5,-.42);head.position.set(0,.181,1.188);body.rotation.z=0;u.mark=null;u.marking=u.handstand=0}
 return true
}
// The OpenStreetMap outline also takes in a corner on the far side of the visitor path; the pandas keep to the main yard.
AREA_HOOKS.push([-135,284,()=>{const yard=data.edge[29].filter(([x,z])=>!(x<-142&&z>296)),free=(x,z)=>insideBy(x,z,yard,2)&&nearest(x,z).d>3.5,xs=yard.map(q=>q[0]),zs=yard.map(q=>q[1])
 const rnd=()=>{for(let i=0;i<50;i++){const x=Math.min(...xs)+Math.random()*(Math.max(...xs)-Math.min(...xs)),z=Math.min(...zs)+Math.random()*(Math.max(...zs)-Math.min(...zs));if(free(x,z))return [x,z]}return null}
 const piles=pandaPiles(yard,free),trees=(data.trees||[]).filter(([x,z,h])=>h>3&&insideBy(x,z,yard,1.5)&&!(typeof goneTree==='function'&&goneTree([x,z])))
 // Each walk goes somewhere with a clear way to it, so a trunk or the other panda can't hold one up for minutes.
 const spotFor=(g,open)=>()=>{const u=g.userData,here=[g.position.x,g.position.z];if(u.pq&&u.pt++<15&&open(here,u.pq))return u.pq;u.pq=null;for(const p of piles)if(p.by===g)p.by=null;const p=piles.find(q=>!q.by);if(p&&Math.random()<.6){for(let i=0;i<8;i++){const a=Math.random()*6.3,x=p.x+Math.sin(a)*.95,z=p.z+Math.cos(a)*.95
     const ok=insideBy(x,z,yard,1.2)&&open(here,[x,z]);if(ok){p.by=g;const q=[x,z];q.pile=p;u.pq=q;u.pt=1;return q}}}let v=null;for(let i=0;i<30;i++){v=rnd();if(v&&open(here,v))break}return v}
 const atPile=(at,g)=>{if(!at||!at.pile)return 0;g.userData.pq=null;g.userData.face=Math.atan2(at.pile.x-g.position.x,at.pile.z-g.position.z);return 40+Math.random()*50}
 const pals=[],stands=PANDA_HANDSTANDS.map(([x,z,a])=>[trees.find(q=>Math.hypot(q[0]-x,q[1]-z)<.3),a]).filter(q=>q[0])
 for(const [x,z,a,male] of [[-138,284,1.4,true],[-140,290,-.4]]){let st=[x,z];if(!free(x,z))st=rnd()||st
   actor(()=>pandaActor(st[0],st[1],a),g=>{pals.push(g);const life=pandaLife();let clock=0,rested=40+Math.random()*80;const now=()=>clock
     // Is the straight walk inside the yard and clear of trunks? One he already stands beside only counts if he heads for it.
     const open=([x,z],[X,Z])=>{const pal=pals.find(q=>q!==g)?.position,L=Math.hypot(X-x,Z-z)||1
       if(pal){const a=pal.x-x,b=pal.z-z,s=Math.max(0,Math.min(1,(a*(X-x)+b*(Z-z))/(L*L))),off=Math.hypot(x+(X-x)*s-pal.x,z+(Z-z)*s-pal.z),D=Math.hypot(a,b);if(off<2.2&&(a*(X-x)+b*(Z-z))/(D*L)>.45)return false}
       const n=Math.ceil(Math.hypot(X-x,Z-z)/.25);let gap=trunkGap(x,z);for(let k=1;k<=n;k++){const a=x+(X-x)*k/n,b=z+(Z-z)*k/n,c=trunkGap(a,b);if(!insideBy(a,b,yard,.5)||c<.6&&c<gap)return false;gap=c}return true},sp=spotFor(g,open)
     return roamer(g,yard,{speed:.45,leg:.45,swing:.35,bob:0,gait:'pace',pause:[25,70],graze:.001,turn:.9,space:2.5,pivot:true,
       spot:()=>{const u=g.userData;u.mark=null
         // Every several minutes he sets off for a handstand, going round by another spot if a trunk is in the way.
         if(male&&stands.length&&!u.pq&&!u.hs&&now()>rested&&Math.random()<.5)u.hs={at:stands[Math.floor(Math.random()*stands.length)],n:0}
         if(u.hs){const {at:[[tx,tz,h],an]}=u.hs,tr=Math.min(.39,h*.018),d=tr+1.1,to=[tx+Math.sin(an)*d,tz+Math.cos(an)*d],P=[g.position.x,g.position.z]
           if(++u.hs.n>12)u.hs=null
           else if(open(P,to)){u.mark={tx,tz,tr,away:an,k:0,hand:true};return to}
           else if(u.hs.via&&open(P,u.hs.via))return u.hs.via
           else{let best=null,len=1e9;for(let k=0;k<40;k++){const v=rnd();if(!v||!open(P,v))continue;const l=Math.hypot(v[0]-P[0],v[1]-P[1])+Math.hypot(v[0]-to[0],v[1]-to[1])+(open(v,to)?0:30);if(l<len){len=l;best=v}}
             if(best){best.via=true;u.hs.via=best;return best}}}
         if(trees.length&&!u.pq&&Math.random()<.12){const [tx,tz,h]=trees[Math.floor(Math.random()*trees.length)],tr=Math.min(.39,h*.018),an=Math.random()*6.3,d=tr+.5*g.scale.x+.9,X=tx+Math.sin(an)*d,Z=tz+Math.cos(an)*d
           if(insideBy(X,Z,yard,1.2)&&open([g.position.x,g.position.z],[X,Z])){u.mark={tx,tz,tr,away:an,k:0};return [X,Z]}}return sp()},
       atGoal:(at,g)=>{const M=g.userData.mark;if(at&&at.via){if(g.userData.hs)g.userData.hs.via=null;return -.3}if(M&&M.hand&&!M.dur){g.userData.hs=null;rested=now()+120+Math.random()*120;M.dur=9+Math.random()*4;return -25}if(M&&!M.dur){M.dur=8+Math.random()*4;return -(M.dur+.3)}return atPile(at,g)},rise:downRise,
       extra:(g,t,dt,mode,a)=>{clock+=dt;if(mode!=='walk'&&pandaHandstand(g,t,dt,mode)||pandaMark(g,t,dt,mode))return;life(g,t,dt,mode,a)}})})}}])
// The shore bear digs itself a shallow pit with its forepaws, throwing the earth back between its hind legs, then lies down
// in it for a nap. Sources and guesses are in habitats/polar-bear.md. Each bed is a patch of ground mesh that follows the
// slope: dark and bare in the middle, with a low rim of thrown earth.
const POLAR_BEDS=[[-350,316,-.2],[-346,320,2.6]]
let polarEarth=null,polarBeds=null // The beds stay when the area is rebuilt.
function polarPit(x,z,a){
 const R=[0,.25,.5,.72,.88,1.04,1.25,1.5],n=28,at=[],col=[],idx=[],up=[],dark=new T.Color('#463b2f'),rim=new T.Color('#786a54'),soil=new T.Color('#74705e'),c=new T.Color()
 R.forEach((q,i)=>{for(let k=0;k<n;k++){
   const w=tau*k/n,back=Math.max(0,-Math.cos(w)),u=Math.sin(w)*q*1.05,v=Math.cos(w)*q*1.5-(q>1?back*.35*(q-1)*2:0)
   at.push(u*Math.cos(a)+v*Math.sin(a),-u*Math.sin(a)+v*Math.cos(a))
   // Rim height: highest at 1.04 of the way out, and at the back where most of the earth lands.
   up.push([.02,.02,.025,.06,.15,.19,.09,-.05][i]*(i>2?.75+.5*back+.16*Math.sin(k*2.7+i):1))
   c.copy(dark).lerp(rim,Math.max(0,Math.min(1,(q-.45)/.45)));if(q>1.1)c.lerp(soil,q>1.3?.85:.4);c.multiplyScalar(1+.07*Math.sin(k*5.3+i*2));col.push(c.r,c.g,c.b)
   if(i){const p=(i-1)*n+k,o=(i-1)*n+(k+1)%n;idx.push(p,p+n,o,o,p+n,o+n)}}})
 const geo=new T.BufferGeometry(),pos=new Float32Array(up.length*3);geo.setAttribute('position',new T.BufferAttribute(pos,3));geo.setAttribute('color',new T.Float32BufferAttribute(col,3));geo.setIndex(idx)
 const m=new T.Mesh(geo,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}));m.receiveShadow=true;m.frustumCulled=false;m.visible=false
 // grow(k): from a first scrape to a finished bed.
 m.grow=k=>{m.visible=k>0;const w=.3+.7*k;for(let i=0;i<up.length;i++){const X=x+at[i*2]*w,Z=z+at[i*2+1]*w;pos[i*3]=X;pos[i*3+1]=H(X,Z)+(up[i]>.03?up[i]*(.25+.75*k):up[i]);pos[i*3+2]=Z}geo.attributes.position.needsUpdate=true;geo.computeVertexNormals()}
 m.grow(0);return m
}
// st.bed is the bed it is walking to or using: [x, z, facing], with the time spent digging in st.k.
function polarDig(g,t,dt,mode,st){
 const u=g.userData,p=g.position,B9=st.bed;if(!B9)return false
 if(!st.on){if(u.dirt)u.dirt.visible=false;if(mode==='walk'&&st.k>0){st.bed=null;st.k=0}return false}
 const [fl,fr,bl,br]=u.legs,[x,z,a]=B9.at,e=Math.min(1,dt*4),off=wrapA(a-g.rotation.y)
 u.bed=Math.max(0,u.bed-dt);if(st.k===0&&Math.abs(off)>.06){g.rotation.y+=Math.max(-.7*dt,Math.min(.7*dt,off));[fl,fr,bl,br].forEach((l,i)=>l.rotation.x=.16*Math.sin(t*5+(i%3?0:Math.PI)));p.y=H(p.x,p.z);return true}
 st.k+=dt;const k=st.k,done=k>=st.dur,edge=Math.max(0,Math.min(1,k/.8,(st.dur-k)/.8))
 // It starts with its paws over the middle and works forward until it stands over the bed.
 const f=Math.min(1,k/st.dur),s=-.62+.42*f;p.x+=(x+Math.sin(a)*s-p.x)*e;p.z+=(z+Math.cos(a)*s-p.z)*e;p.y=H(p.x,p.z);g.rotation.y+=off*e
 // Four strokes with one paw, then four with the other.
 const n=k*2.1,side=Math.floor(n/4)%2,c=n%1,pull=c<.4?-.95*Math.sin(Math.PI/2*c/.4):-.95+1.5*(c-.4)/.6,paw=side?fr:fl,rest=side?fl:fr
 u.body.rotation.x=.13*edge;paw.rotation.x+=(pull*edge-paw.rotation.x)*Math.min(1,dt*14);rest.rotation.x+=(-.12*edge-rest.rotation.x)*e;bl.rotation.x+=(-.1*edge-bl.rotation.x)*e;br.rotation.x+=(.1*edge-br.rotation.x)*e
 u.head.rotation.x=(.5+.07*Math.sin(n*6.283))*edge;u.head.rotation.y=(side?-.16:.16)*edge
 if(B9.depth<1){const v=Math.max(B9.depth,f);if(v-B9.shown>.012||done){B9.pit.grow(v);B9.shown=v}if(done)B9.depth=1}
 if(!u.dirt){polarEarth=polarEarth||new T.MeshLambertMaterial({color:'#6f5a43'});const d=u.dirt=new T.Group();for(let i=0;i<9;i++){const m=new T.Mesh(new T.IcosahedronGeometry(.035+.012*(i%3),0),polarEarth);m.userData.o=i/9;d.add(m)}g.add(d)}
 u.dirt.visible=edge>.9;u.dirt.children.forEach((m,i)=>{const q=(t*1.25+m.userData.o)%1;m.position.set((side?-.16:.16)+(m.userData.o-.5)*.5*q,.05+1.15*q-1.3*q*q,.45-1.75*q);m.rotation.set(t*7+i,t*5,0)})
 if(done){st.on=false;u.dirt.visible=false;u.body.rotation.x=0;u.head.rotation.y=0;for(const l of u.legs)l.rotation.x=0;return false}
 return true
}
// The shore bear slides down the bank on its belly, gets up, walks back to the top and does it again. Sources and guesses
// are in habitats/polar-bear.md. SLIDE: the top and the foot of the run.
const POLAR_SLIDE=[[-342,312.5],[-347.2,317.2]]
function polarSlide(g,wander,st){
 const u=g.userData,p=g.position,[A,Z]=POLAR_SLIDE,L=Math.hypot(Z[0]-A[0],Z[1]-A[1]),dx=(Z[0]-A[0])/L,dz=(Z[1]-A[1])/L,down=Math.atan2(dx,dz)
 const sm=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)}
 let m=null,k=0,left=0,v=0,q=0,flat=0,ph=0,skew=0,way=1
 const go=n=>{m=n;k=0}
 // Walk or turn on the spot, a pigeon-toed pacing step as when it wanders.
 const walk=(to,dt)=>{const X=to[0]-p.x,Y=to[1]-p.z,d=Math.hypot(X,Y),off=wrapA(Math.atan2(X,Y)-g.rotation.y),w=Math.max(-1.1*dt,Math.min(1.1*dt,off));g.rotation.y+=w
   v+=((Math.abs(off)>.4?0:.85)-v)*Math.min(1,dt*3);const s=Math.min(d,v*dt);p.x+=X/(d||1)*s;p.z+=Y/(d||1)*s;pace(s+Math.abs(w)*.4);return d}
 const pace=s=>{ph+=s/1.26*Math.PI*2;u.legs.forEach((l,i)=>l.rotation.x+=(.38*Math.sin(ph+(i%2)*Math.PI)-l.rotation.x)*.25);u.head.rotation.x+=(.12-u.head.rotation.x)*.05;u.head.rotation.y*=.95}
 return (a,t,dt)=>{
   st.slip-=dt
   if(!m){
     if(st.slip>0||st.on||st.bed||Math.hypot(p.x-A[0],p.z-A[1])>.6||u.bl>.02||Math.abs(u.body.rotation.x)>.02)wander(a,t,dt)
     else{left=2+Math.floor(Math.random()*2);v=.6;go('climb')}
   }
   if(m){
     k+=dt;u.slide=m;const [fl,fr,bl,br]=u.legs,e=Math.min(1,dt*6)
     if(m==='climb'){if(walk(A,dt)<.03)go('face')}
     else if(m==='face'){const off=wrapA(down-g.rotation.y),w=Math.max(-1.1*dt,Math.min(1.1*dt,off));g.rotation.y+=w;pace(Math.abs(w)*.4);if(Math.abs(off)<.02){q=0;v=0;way=Math.random()<.5?1:-1;go('drop')}}
     else if(m==='drop'){flat=sm(k/1.2);if(k>1.3)go('slide')}
     else if(m==='slide'){
       // A few kicks to get going, then the slope does the rest, until the ground levels out.
       v=Math.min(2.7,v+(k<1.2?1.1:.95)*dt,Math.sqrt(2*2.4*Math.max(0,L-q))+.02);q=Math.min(L,q+v*dt);p.x=A[0]+dx*q;p.z=A[1]+dz*q
       skew=way*.32*sm((q-1.5)/(L-2));g.rotation.y=down+skew;if(q>L-.02)go('rest')}
     else if(m==='rest'){if(k>1.6)go('rise')}
     else if(m==='rise'){flat=1-sm(k/1.2);if(k>1.25){flat=0;v=0;left--;if(left>0)go('climb');else{m=null;u.slide=null;st.slip=150+Math.random()*170;st.fresh=true;st.want=null}}}
     u.body.position.y=.45
     if(flat>0){const l=flat,kick=m==='slide'&&k<2?Math.max(0,Math.sin(k*8))*(1-sm((k-1.2)/.8)):0,alt=m==='slide'&&k<2?Math.max(0,-Math.sin(k*8))*(1-sm((k-1.2)/.8)):0
       u.body.position.y=Math.max(.45-.32*l,mammalSupport(u.body,0))
       fl.rotation.x+=(-1.4*l+(1-l)*fl.rotation.x-fl.rotation.x)*e;fr.rotation.x+=(-1.4*l+(1-l)*fr.rotation.x-fr.rotation.x)*e
       bl.rotation.x+=((1.4-.75*kick)*l-bl.rotation.x)*e;br.rotation.x+=((1.4-.75*alt)*l-br.rotation.x)*e
       if(m==='rise'){const z=Math.min(1,dt*5);for(const x of u.legs)x.rotation.x+=((x===fl||x===fr?-1.4:1.4)*l-x.rotation.x)*z}
       u.head.rotation.x+=((m==='rest'?-.1+.12*Math.sin(k*2):-.22)*l-u.head.rotation.x)*e;u.head.rotation.y+=((m==='rest'?.5*Math.sin(k*2.4):-.5*skew)*l-u.head.rotation.y)*e}
     bearFeet(u,m==='climb'||m==='face')
     p.y=H(p.x,p.z)
   }
   // Lean with the hill, except when it stands up on its hind legs.
   catGrade(g);const up=1-Math.max(0,Math.min(1,-u.body.rotation.x/1.2));g.rotation.x*=up;g.rotation.z*=up
 }
}
// Polar Bear Plunge: the polar bear that stood frozen on the rocks now walks the tundra shore beside the pool (one more
// bear stays in the water): the long pigeon-toed shuffle with the head swinging low, sniffing about, now and then rising
// on its hind legs to look around, and lying down to rest. Guesses: the land area (OSM habitat outline minus the pool),
// its routes, rest times.
AREA_HOOKS.push([-337,339,()=>{const yard=data.edge[0],[pool]=data.water[5],xs=yard.map(q=>q[0]),zs=yard.map(q=>q[1])
 const land=(x,z)=>insideBy(x,z,yard,1.5)&&![[0,0],[1.5,0],[-1.5,0],[0,1.5],[0,-1.5]].some(([u,v])=>inside(x+u,z+v,pool))&&nearest(x,z).d>3
 let at=[-340,317]
 const spot=()=>{for(let i=0;i<60;i++){const x=Math.min(...xs)+Math.random()*(Math.max(...xs)-Math.min(...xs)),z=Math.min(...zs)+Math.random()*(Math.max(...zs)-Math.min(...zs));if(!land(x,z))continue
   let ok=true;for(let k=1;k<10&&ok;k++){const f=k/10;ok=!inside(at[0]+(x-at[0])*f,at[1]+(z-at[1])*f,pool)};if(ok){at=[x,z];return at}}return null}
 if(!land(...at)){const p=spot();if(p)at=p}
 // Now and then it heads for one of its beds. A finished bed is only tidied before the next nap.
 const beds=polarBeds||(polarBeds=POLAR_BEDS.map(q=>{const pit=polarPit(...q);scene.add(pit);return {at:q,pit,depth:0,shown:0}})),st={bed:null,on:false,k:0,dur:0,wait:15+Math.random()*30,slip:35+Math.random()*50},life=bearLife(null);let bear=null
 const way=(x,z)=>{const p=bear.position;for(let k=1;k<=14;k++){const f=k/14;if(inside(p.x+(x-p.x)*f,p.z+(z-p.z)*f,pool))return false}return true}
 // If a tree turns it back, it wanders somewhere else before it tries again.
 const goal=()=>{const again=st.tried;st.tried=false;if(bear&&st.wait<=0&&!again){st.tried=true;const ok=beds.filter(b=>way(b.at[0],b.at[1]));if(ok.length){const b=ok[Math.floor(Math.random()*ok.length)],[x,z,a]=b.at;st.bed=b;st.k=0;st.want=[x-Math.sin(a)*.62,z-Math.cos(a)*.62];return at=st.want}
   // The pool is in the way: go round by the nearest of these to the beds that it can walk straight to.
   const q=[[-338,318],[-334,325],[-331.5,332],[-331,339],[-331.5,345],[-335,351]].find(([x,z])=>land(x,z)&&way(x,z)&&Math.hypot(x-bear.position.x,z-bear.position.z)>1.5);if(q){st.want=null;return at=q}}
   st.want=null
   if(bear&&!again&&st.slip<=0){st.tried=true;const top=POLAR_SLIDE[0];if(way(...top))return at=[...top]
     const q=[[-338,318],[-334,325],[-331.5,332],[-331,339],[-331.5,345],[-335,351]].find(([x,z])=>land(x,z)&&way(x,z)&&Math.hypot(x-bear.position.x,z-bear.position.z)>1.5);if(q)return at=q}
   return spot()}
 actor(()=>bearActor(at[0],at[1],1.2,false,false,true),g=>polarSlide(g,roamer(g,yard,{interrupt:()=>{const q=st.fresh;st.fresh=false;return q},speed:.8,leg:.6,swing:.4,bob:.03,gait:'pace',pause:[10,30],graze:.45,turn:1,space:2.5,spot:goal,rise:bearRise,
   atGoal:(q,g)=>{st.tried=false;if(!st.bed||q!==st.want)return 0;const u=g.userData;st.on=true;st.k=0;st.dur=st.bed.depth?5+Math.random()*3:16+Math.random()*6;u.bed=st.dur+4+100+Math.random()*120;st.wait=150+Math.random()*150;return -(st.dur+4)},
   extra:(g,t,dt,mode,a)=>{bear=g;st.wait-=dt;if(!polarDig(g,t,dt,mode,st))life(g,t,dt,mode,a)}}),st))}])
// The grizzly brothers play-wrestle (San Diego Zoo Animals & Plants "Grizzly Bear", read 2026-12-17: "the Zoo is home to
// two grizzly bear brothers, Scout and Montana"; "The brothers play and enjoy each other's company"; "Scout is always eager
// to play". SDZWA fact sheet "Brown Bear", Behavior & Ecology, updated 2026-01-14: "Bears of all ages play"; "Young bears
// wrestle"). Every few minutes, when both are standing about on land near each other, the first (Scout) ambles up to the
// other, both rear onto their hind legs chest to chest and wrestle: forepaws pushing and swatting at shoulders, heads
// weaving and mouthing at each other's neck, swaying back and forth. After 10-18 s they drop to all fours. Estimates: how
// often, how long, which bear starts it, the motions; no rolling on the ground, no sound.
// And they sleep together (same page: "even sleeping together in a tangled heap"): when one brother settles into a day bed,
// the other, if it is standing about on land nearby, often (about half the time) ambles over and lies down pressed against
// its side, angled across it, for as long as the first one stays down. Estimates: how often, how close, the angle.
function grizzlyHeap(g,t,dt,mode,u,calm,bears){const p=g.position
 if(!u.hp){if(!(u.hn>0)){u.hn=20;const o=bears.find(h=>h!==g&&h.userData.bed>60&&!(h.userData.rk>0)&&h.userData.bl>.9)
     if(o&&calm(g)&&o.position.distanceTo(p)<16&&Math.random()<.5){const q=o.position,r=o.rotation.y,s=.72*g.scale.x
       for(const sd of Math.random()<.5?[1,-1]:[-1,1]){const x=q.x+Math.cos(r)*s*sd,z=q.z-Math.sin(r)*s*sd;if(insideBy(x,z,GRIZZLY_YARD,1)&&Math.hypot(x-100,(z-103)/.7)>5){u.hp={o,to:[x,z],go:25,face:r-sd*.45};return true}}}}
   else u.hn-=dt;return false}
 const H0=u.hp,o=H0.o;if(!(o.userData.bed>0)){u.hp=null;return false}
 if(H0.go>0){const dx=H0.to[0]-p.x,dz=H0.to[1]-p.z,d=Math.hypot(dx,dz);H0.go-=dt
   if(d>.05&&H0.go>0){g.rotation.y+=wrapA(Math.atan2(dx,dz)-g.rotation.y)*Math.min(1,dt*3);const v=Math.min(d,.8*dt);p.x+=dx/d*v;p.z+=dz/d*v;p.y=H(p.x,p.z)
     const ph=t*5,[fl,fr,bl,br]=u.legs;fl.rotation.x=.4*Math.sin(ph);fr.rotation.x=-.4*Math.sin(ph);bl.rotation.x=-.4*Math.sin(ph);br.rotation.x=.4*Math.sin(ph);u.head.rotation.x=.2;return true}
   H0.go=0;u.legs.forEach(l=>l.rotation.x=0)}
 const off=wrapA(H0.face-g.rotation.y);if(Math.abs(off)>.05&&!(u.bed>0)){g.rotation.y+=off*Math.min(1,dt*2.5);return true}
 if(!(u.bed>0)){u.bed=o.userData.bed;u.heap=1}
 return false}
function grizzlyPlay(g,t,dt,mode,a,bears){const u=g.userData,p=g.position;u.gmode=mode
 if(u.hp&&mode==='walk'){u.hp=null;u.heap=0}
 const calm=(h,wk)=>{const U=h.userData;return U.gmode&&(wk||U.gmode!=='walk')&&U.gmode!=='rise'&&!(U.bl>.05)&&!(U.bed>0)&&!(U.rk>0)&&!U.shk&&!(U.pn>0)&&!(U.held>0)&&Math.hypot(h.position.x-100,(h.position.z-103)/.7)>5.5}
 if(!u.pl&&grizzlyHeap(g,t,dt,mode,u,calm,bears))return true
 if(u.hp)return false
 if(!u.pl){if(u.montana||!calm(g))return false;u.pn2=(u.pn2??20+Math.random()*30)-dt;if(u.pn2>0)return false;u.pn2=15
   const o=bears.find(h=>h!==g&&!h.userData.pl&&calm(h,1)&&h.position.distanceTo(p)<14);if(!o)return false
   const q=o.position,d=Math.hypot(p.x-q.x,p.z-q.z)||1,r=1.05*g.scale.x,to=[q.x+(p.x-q.x)/d*r,q.z+(p.z-q.z)/d*r]
   const dur=10+Math.random()*8;u.pl={o,lead:1,go:18,to,dur,k:0};o.userData.pl={o:g,lead:0,dur,k:0};u.pn2=120+Math.random()*120;return true}
 const P=u.pl,o=P.o,op=o.userData.pl;if(!op||op.o!==g){u.pl=null;u.playing=0;return false}
 const q=o.position,face=Math.atan2(q.x-p.x,q.z-p.z),body=u.body,head=u.head,[fl,fr]=u.legs
 g.rotation.y+=wrapA(face-g.rotation.y)*Math.min(1,dt*3)
 if(P.lead&&P.go>0){P.go-=dt;const dx=P.to[0]-p.x,dz=P.to[1]-p.z,d=Math.hypot(dx,dz);if(d>.05&&P.go>0){const v=Math.min(d,.9*dt);p.x+=dx/d*v;p.z+=dz/d*v;p.y=H(p.x,p.z)
     const ph=t*5.5;fl.rotation.x=.4*Math.sin(ph);fr.rotation.x=-.4*Math.sin(ph);u.legs[2].rotation.x=-.4*Math.sin(ph);u.legs[3].rotation.x=.4*Math.sin(ph);head.rotation.x=.15;return true}
   P.go=0;u.legs.forEach(l=>l.rotation.x=0)}
 if(!P.lead&&op.lead&&op.go>0){head.rotation.y=wrapA(face-g.rotation.y)*.5;return true}
 P.k+=dt;const w=Math.max(0,Math.min(1,P.k/1.1,(P.dur-P.k)/1.1)),e=w*w*(3-2*w),ph=P.lead?0:Math.PI,c=Math.sin(t*4.2+ph),sw=Math.sin(t*1.6+ph)
 body.rotation.x=-1.15*e;body.rotation.z=.12*Math.sin(t*1.3+ph)*e
 fl.rotation.x=1.1*(1-e)+(-.15+.45*c)*e;fr.rotation.x=1.1*(1-e)+(-.15-.45*c)*e
 head.rotation.x=(.85-.25*Math.max(0,Math.sin(t*2.7+ph)))*e;head.rotation.y=.5*Math.sin(t*2.1+ph)*e
 const f=.1*sw*e;p.x+=(Math.sin(face)*f-(P.f||0)*Math.sin(face));p.z+=(Math.cos(face)*f-(P.f||0)*Math.cos(face));P.f=f;p.y=H(p.x,p.z);u.playing=w>.6?1:0
 if(P.k>=P.dur){for(const h of [g,o]){const U=h.userData;U.pl=null;U.playing=0;U.body.rotation.x=0;U.body.rotation.z=0;U.head.rotation.y=0}}
 return true}
// Montana soaks (same page: "Montana is a bit heavier than his brother and likes to spend his time soaking in the pool"):
// the second grizzly is built 5% bigger, heads for the pool about twice as often as Scout, settles lower in the water (to
// the shoulders) and stays 40-100 s before climbing out. Estimates: how much bigger, how often, how deep, how long.
// Where the grizzly pool really holds water: inside its outline and where the ground lies below the water surface (the bank
// rises above the water near the edges, and a bear standing there used to sink into the gravel).
const grizzlyWet=(x,z)=>Math.hypot(x-100,(z-103)/.7)<3.8&&H(x,z)<H(100,103)+.03
// An Andean bear climbs to a leafy platform in a tree, eats and dozes there, then backs down. One bear at a time.
// Sources and guesses are in habitats/andean-bear.md.
const BEAR_NEST={see:[62,159],high:3.3,busy:null}
function bearNest(){
 const n=BEAR_NEST
 if(n.tree)return n
 let best=9
 for(const [x,z,h] of data.trees){const d=Math.hypot(x-57,z-152);if(h>8&&d<best){best=d;n.tree=[x,z];n.r=Math.min(.39,h*.018)}}
 const [x,z]=n.tree,a=n.yaw=Math.atan2(n.see[0]-x,n.see[1]-z)
 // It climbs the side toward the path. The platform is out to one side, so the trunk doesn't hide it.
 n.base=[x+Math.sin(a)*1.45,z+Math.cos(a)*1.45];n.trunk=[x+Math.sin(a)*(n.r-.13),z+Math.cos(a)*(n.r-.13)]
 n.seat=[x+Math.cos(a)*1.2-Math.sin(a)*.12,z-Math.sin(a)*1.2-Math.cos(a)*.12];n.y=H(x,z)+n.high
 return n
}
AREA_HOOKS.push([62,140,()=>{
 const n=bearNest(),[x,z]=n.tree,[u,v]=n.seat,y=n.y
 for(const k of [-1,0,1])L(scene,'#6d5a45',[x,y-1+.12*k,z],[u+Math.sin(n.yaw)*.62*k+(u-x)*.45,y-.1,v+Math.cos(n.yaw)*.62*k+(v-z)*.45],.065)
 for(let i=0;i<22;i++){
   const a=i*2.4,d=.2+.62*Math.sqrt(i/22),X=u+Math.sin(a)*d,Z=v+Math.cos(a)*d
   L(scene,i%3?'#6b5a3f':'#85714f',[X-Math.cos(a)*.42,y-.07+.02*(i%4),Z+Math.sin(a)*.42],[X+Math.cos(a)*.42,y-.05+.02*(i%3),Z-Math.sin(a)*.42],.018)
   const leaf=B(scene,['#4f7d38','#63924a','#3f6a30','#7d8a48'][i%4],X+Math.sin(a)*.16,y-.02+.02*(i%3),Z+Math.cos(a)*.16,.2,.03,.11,round)
   leaf.rotation.set(.3*Math.sin(i*5),a,.25+.3*Math.sin(i*3))}
}])
const NEST_MOUNT=2,NEST_OVER=2.6,nestClimb=()=>(BEAR_NEST.high+.15)/.36,nestUp=()=>NEST_MOUNT+nestClimb()+NEST_OVER
function andeanClimb(g,t,dt){
 const u=g.userData,n=bearNest(),c=u.nest,s=g.scale.y,up=nestUp(),ease=v=>{v=Math.max(0,Math.min(1,v));return v*v*(3-2*v)}
 c.k+=dt
 const total=2*up+c.stay,q=Math.min(c.k,total-c.k),[fl,fr,bl,br]=u.legs,body=u.body,head=u.head
 const ground=H(...n.base),foot=H(...n.trunk)+.52*s,top=n.y+.2
 const mount=ease(q/NEST_MOUNT),climb=Math.max(0,Math.min(1,(q-NEST_MOUNT)/nestClimb())),over=ease((q-NEST_MOUNT-nestClimb())/NEST_OVER)
 // Ground, then upright against the trunk, then sitting on the platform.
 const X=n.base[0]+(n.trunk[0]-n.base[0])*mount,Z=n.base[1]+(n.trunk[1]-n.base[1])*mount,Y=ground+(foot-ground)*mount+(top-foot)*climb
 g.position.set(X+(n.seat[0]-X)*over,Y+(n.y-Y)*over+.45*Math.sin(Math.PI*over),Z+(n.seat[1]-Z)*over)
 g.rotation.y=n.yaw+Math.PI-(Math.PI-.35)*over
 g.rotation.x=-1.5*mount*(1-over)
 g.rotation.z=0
 // One front paw and the opposite hind paw reach up while the other two hold.
 const step=climb*(n.high/.42)*Math.PI,on=mount*(1-over),lift=climb>0&&climb<1?1:.35
 const sit=over,rest=c.k-up,eat=rest>0?Math.min(1,rest/1.5)*(1-ease((rest-c.eat)/3))*ease((total-c.k-up)/1.5):0,doze=rest>0?ease((rest-c.eat)/4)*ease((total-c.k-up)/2.5):0
 body.rotation.x=(-1.02+.2*doze)*sit;body.rotation.z=0;body.position.y=.45-.16*sit
 ;[fl,fr,bl,br].forEach((l,i)=>{
   const front=i<2,side=i%2?1:-1,ph=Math.sin(step+(i===0||i===3?0:Math.PI))
   l.position.y=front?.05:.5-.3*sit
   l.rotation.z=side*(.3*on+.12*sit)
   l.rotation.x=on*(-.12+.42*lift*ph)+sit*(front?-.25-.1*doze:-1.35)
 })
 const bite=.5+.5*Math.sin(t*1.5+Math.sin(t*.6))
 fr.rotation.x-=eat*(.35+.8*bite);fr.rotation.z-=eat*.38*bite
 head.rotation.x=-.25*on+sit*(.72+.42*doze)+.1*eat*bite+.02*Math.sin(t*1.3)*doze
 head.rotation.y=(.22*Math.sin(t*.9))*on*lift+sit*(1-doze)*(1-.8*eat)*.5*Math.sin(t*.35)+.25*doze
 head.rotation.z=.18*doze
 if(!c.snack){c.snack=u.snack=u.snack||limb(fr,0,-.46,.13,p=>{for(let i=0;i<5;i++)L(p,i%2?'#6fa04a':'#8db860',[0,0,0],[.1*(i-2),.03-.02*Math.abs(i-2),.24],.016,cone)})}
 c.snack.visible=eat>.3
 if(c.k<total)return
 g.position.set(n.base[0],ground,n.base[1]);g.rotation.x=0;body.rotation.x=0;body.position.y=.45
 for(const l of u.legs)l.rotation.set(0,0,0)
 head.rotation.set(0,0,0);c.snack.visible=false;u.nest=null;n.busy=null
}
function bearRoam(andean,bears=[]){
 const pool=andean?null:[100,103],mont=!andean&&bears.length===2
 const yard=andean?ANDEAN_YARD:GRIZZLY_YARD
 const xs=yard.map(q=>q[0]),zs=yard.map(q=>q[1]),st=andean?null:{rub:null},tr=andean?[]:data.trees.filter(([x,z,h])=>h>4&&inside(x,z,yard))
 const spot=()=>{if(andean&&!BEAR_NEST.busy?.parent&&Math.random()<.35)return bearNest().base
   if(st)st.rub=null;if(tr.length&&Math.random()<.12){const [x,z,h]=pick(tr),a=Math.random()*6.3,X=x+1.35*Math.sin(a),Z=z+1.35*Math.cos(a);if(insideBy(X,Z,yard,1.2)&&!(pool&&Math.hypot(X-pool[0],(Z-pool[1])/.7)<4.5)){st.rub=[x,z,Math.min(.39,h*.018)];return [X,Z]}}
   if(pool&&Math.random()<(mont?.45:.3))for(let i=0;i<12;i++){const x=pool[0]+(Math.random()-.5)*4,z=pool[1]+(Math.random()-.5)*3;if(grizzlyWet(x,z))return [x,z]}
   for(let i=0;i<40;i++){const x=Math.min(...xs)+Math.random()*(Math.max(...xs)-Math.min(...xs)),z=Math.min(...zs)+Math.random()*(Math.max(...zs)-Math.min(...zs));if(insideBy(x,z,yard,1.5))return [x,z]}return null}
 const life=bearLife(pool,st)
 return {speed:andean?.7:.9,leg:.5,swing:.4,bob:.03,gait:'pace',pause:[6,20],graze:.45,turn:1,space:2.5,spot,
   rise:g=>{const P=g.userData.pl,Q=g.userData.hp;if(g.userData.soakLeft>0&&!P&&!Q)return g.userData.soakLeft+.5;return P?(P.lead&&P.go>0?P.go:Math.max(.3,P.dur-P.k))+.5:Q&&!(g.userData.bed>0)?Math.max(1,Q.go)+2:bearRise(g)},
   atGoal:andean?(at,g)=>{
     if(at!==BEAR_NEST.base||BEAR_NEST.busy&&BEAR_NEST.busy!==g&&BEAR_NEST.busy.parent)return 0
     BEAR_NEST.busy=g;const eat=18+Math.random()*16,stay=eat+20+Math.random()*30
     // The walk stops up to 40 cm short. Ease the last of it.
     g.userData.nest={k:0,eat,stay,from:g.position.clone(),yaw:g.rotation.y};return -(2*nestUp()+stay+.2)
   }:null,
   extra:andean?(g,t,dt,mode,a)=>{
     const c=g.userData.nest
     if(!c){life(g,t,dt,mode,a);return}
     andeanClimb(g,t,dt)
     const v=Math.max(0,1-c.k/1.6),w=v*v*(3-2*v)
     if(w&&g.userData.nest){g.position.x+=(c.from.x-BEAR_NEST.base[0])*w;g.position.z+=(c.from.z-BEAR_NEST.base[1])*w;g.position.y+=(c.from.y-H(...BEAR_NEST.base))*w;g.rotation.y+=wrapA(c.yaw-g.rotation.y)*w}
   }:(g,t,dt,mode,a)=>{const u=g.userData;if(mont&&!u.montana){u.montana=1;g.scale.setScalar(g.scale.x*1.05)}
     if(mont){const inP=grizzlyWet(g.position.x,g.position.z);if(mode==='walk'||!inP)u.soakLeft=null;else if(u.soakLeft==null)u.soakLeft=40+Math.random()*60;else u.soakLeft=Math.max(0,u.soakLeft-dt)}
     if(grizzlyPlay(g,t,dt,mode,a,bears))return;life(g,t,dt,mode,a)}}
}
// Bears nap a lot: about a third of their stops they lie flat on the belly, forelegs out in front with the head resting
// low, hind legs stretched out behind (the sprawl polar bears are known for). Guesses: how often, how long (the stop).
// A napping bear gets up before it walks off (the roamer waits while the lying pose blends out), instead of sliding away
// half-lying.
// Day beds (SDZWA fact sheet "Brown Bear", Behavior & Ecology, updated 2026-01-14: "Often build day beds for resting in
// hidden places with good visibility near feeding locations"). About half the times a grizzly settles to lie down away
// from the pool, it first rakes the ground toward itself with its front paws for several seconds, head low, scraping out
// a shallow bare hollow, then lies in it for 2-5 minutes. The dug patch stays (the last three beds show). Estimates: how
// often, how long it rakes and rests, the size and colour of the hollow; it isn't steered toward hidden spots.
const bearBeds=[];let bedMat=null
function bearBed(g){const s=g.scale.x,p=g.position;bedMat=bedMat||new T.MeshLambertMaterial({color:'#5a4632',transparent:true,opacity:0,depthWrite:false})
 let m;if(bearBeds.length<3){m=new T.Mesh(new T.CircleGeometry(1,16),bedMat.clone());bearBeds.push(m)}else{m=bearBeds.shift();bearBeds.push(m)}
 if(!m.parent)scene.add(m);m.material.opacity=0;m.position.set(p.x,H(p.x,p.z)+.03,p.z);m.rotation.set(-Math.PI/2,0,-g.rotation.y);m.scale.set(.75*s,1.15*s,1);return m}
const bearRise=g=>g.userData.bed>0?g.userData.bed+1.3:g.userData.bl>.2?1.3:0
function bearLife(pool,st){
 let rear=0,up=0,sink=0,calm=0
 return (g,t,dt,mode,a)=>{
   const body=g.userData.body,[fl,fr]=g.userData.legs,head=g.userData.head,p=g.position
   const U=g.userData
   if(mode!==a.bm){a.bm=mode;if(mode!=='rise')a.blie=mode==='look'&&sink<.1&&!U.shk&&Math.random()<.35
     if(st&&a.blie&&!(U.bed>0)&&Math.random()<.5){U.rk=5+Math.random()*3;U.bed=U.rk+120+Math.random()*180;a.bm2=bearBed(g)}}
   if(mode==='walk'){U.bed=0;U.rk=0}else if(U.bed>0)U.bed-=dt
   const rk=U.rk>0?(U.rk-=dt,1):0,lieNow=!rk&&(U.bed>0||(a.blie&&mode==='look'))
   a.bl=Math.max(0,Math.min(1,(a.bl||0)+(lieNow?dt/1.8:-dt/1.2)));U.bl=a.bl
   if(rk&&a.bm2){a.bm2.material.opacity=Math.min(.75,a.bm2.material.opacity+dt*.15);const sw=Math.sin(t*4.5);head.rotation.x=.6+.08*sw;fl.rotation.x=-.5+.8*sw;fr.rotation.x=-.5-.8*sw;body.rotation.x=.12;return}
   if(body.rotation.x===.12)body.rotation.x=0
   if(mode==='walk'){rear=0;head.rotation.y=.18*Math.sin(t*2.6+a.seed)}
   else if(mode==='look'&&!a.blie&&rear===0&&up<=0&&calm<=0&&Math.random()<dt/12&&sink<.1)rear=3+Math.random()*3
   if(rear>0){rear-=dt;if(rear<=0){rear=0;calm=2}}else calm-=dt
   up+=((rear>0?1:0)-Math.max(0,up))*Math.min(1,dt*2.5);if(!rear&&up<.002)up=0
   const k=Math.max(0,up);body.rotation.x=-1.2*k
   fl.rotation.x=fl.rotation.x*(1-k)+1.1*k;fr.rotation.x=fr.rotation.x*(1-k)+.9*k
   if(k>.05){head.rotation.x=.8*k-.25*Math.max(0,Math.sin(t*1.7));head.rotation.y=.5*Math.sin(t*.8+a.seed)}
   else if(mode==='graze'){head.rotation.x=.55+.1*Math.sin(t*5);fl.rotation.x=-.5*Math.max(0,Math.sin(t*3.2))}
   const inPool=pool&&grizzlyWet(p.x,p.z)?1:0
   sink+=(inPool*(U.montana&&mode!=='walk'?.65:.55)-sink)*Math.min(1,dt*1.5);const f=sink/.55;p.y=pool?(1-f)*H(p.x,p.z)+f*(H(pool[0],pool[1])+.08-.55*g.scale.x):H(p.x,p.z)
   if(a.bl>0){const l=a.bl*a.bl*(3-2*a.bl),[,,bl,br]=g.userData.legs;body.position.y=Math.max(.45-.32*l,mammalSupport(body,0));fl.rotation.x=-1.4*l;fr.rotation.x=-1.4*l;bl.rotation.x=br.rotation.x=1.4*l;bl.position.y=br.position.y=.5-.34*l;head.rotation.x=.35*l+.03*Math.sin(t*.4)*l;head.rotation.y*=1-.05*l}
   else if(body.position.y!==.45){body.position.y=.45;g.userData.legs[2].position.y=g.userData.legs[3].position.y=.5}
   if(st){const T=st.rub;if(mode==='walk')a.rbd=0
     if(T&&mode==='look'&&!a.rbd&&a.bl<.05&&Math.hypot(p.x-T[0],p.z-T[1])<1.7){a.rbd=1;a.rb=a.rT=8+Math.random()*6;rear=0}
     if(a.rb>0){a.rb=mode==='look'?a.rb-dt:0;a.blie=false;const kk=Math.max(0,Math.min(1,(a.rT-a.rb)/1.2,a.rb/1.2)),r=kk*kk*(3-2*kk),f=Math.min(1,dt*1.5),ax=p.x-T[0],az=p.z-T[1],ad=Math.hypot(ax,az)||1,want=T[2]+.55*g.scale.x
       p.x+=(T[0]+ax/ad*want-p.x)*f*r;p.z+=(T[1]+az/ad*want-p.z)*f*r;g.rotation.y+=wrapA(Math.atan2(ax,az)-g.rotation.y)*f
       const sh=Math.sin(t*6.5);body.rotation.x=body.rotation.x*(1-r)-1.32*r;body.rotation.z=.13*sh*r;fl.rotation.x=fl.rotation.x*(1-r)+.75*r;fr.rotation.x=fr.rotation.x*(1-r)+.65*r
       head.rotation.x=head.rotation.x*(1-r)-.35*r;head.rotation.y=head.rotation.y*(1-r)-.1*sh*r;p.y=H(p.x,p.z)+.05*Math.abs(Math.sin(t*3.25))*r}
     else if(a.rb===0||a.rb<0){a.rb=null;body.rotation.z=0}}
   if(mode!=='graze')bearFeet(U,mode==='walk')
   if(pool){bearFish(g,t,dt,mode,sink>.35&&k<.05);bearShake(g,t,dt,mode,sink)}
 }
}
// A grizzly that has been standing in the pool shakes itself dry like a wet dog at its next stop on land: a quick
// rippling twist from head to rump for a second or two with spray flying off its coat. Guesses: the timing (about 4
// twists a second), that it waits until it stops.
function bearShake(g,t,dt,mode,sink){const u=g.userData,b=u.body,h=u.head
 if(sink>.4)u.soak=1;else if(u.soak&&sink<.05&&mode!=='walk'&&!u.shk){u.soak=0;stir(g.position.x,g.position.z,3);u.shk=1.8
   if(!u.spray){const sp=u.spray=new T.Group();for(let i=0;i<10;i++){const m=new T.Mesh(new T.SphereGeometry(.07,5,3),splashMat);const an=i/10*6.3;m.userData.v=[Math.cos(an)*1.8,.6+Math.random()*.8,Math.sin(an)*1.4];sp.add(m)}g.add(sp)}u.spray.visible=true}
 if(!u.shk)return
 u.shk=Math.max(0,u.shk-dt);const k=u.shk,env=Math.min(1,(1.8-k)/.25,k/.3),w=Math.sin(t*25)
 b.rotation.z=.32*env*w;h.rotation.z=-.5*env*w;h.rotation.y=.3*env*Math.sin(t*25+1)
 const q=((1.8-k)%.45)/.45;u.spray.children.forEach(m=>{const v=m.userData.v;m.position.set(v[0]*q,.9+v[1]*q-2.5*q*q,v[2]*q)})
 if(!k){b.rotation.z=h.rotation.z=0;u.spray.visible=false}}
// Grizzlies fishing: the zoo's grizzlies are given live trout in their pool, and a bear standing in the water now and
// then lunges: up on its hind legs, then slams both forepaws down with a big splash and plunges its head under. Some
// tries come up with a trout flapping in its jaws, which it carries a while before eating. Guesses: how often, the
// success rate, the timing.
let splashMat=null
function bearFish(g,t,dt,mode,wet){const u=g.userData,body=u.body,head=u.head,[fl,fr]=u.legs
 if(!u.fishT){u.fishT=6+Math.random()*10;u.pn=0;u.held=0
   splashMat=splashMat||new T.MeshLambertMaterial({color:'#eef6f8',transparent:true,opacity:.6,depthWrite:false})
   const sp=u.splash=new T.Group();for(let i=0;i<6;i++){const m=new T.Mesh(new T.SphereGeometry(.16,6,4),splashMat);m.userData.v=[(Math.random()-.5)*1.6,1.2+Math.random()*1.2,(Math.random()-.5)*1.6];sp.add(m)}sp.visible=false;g.add(sp)
   u.fish=limb(head,0,-.08,.4,f=>{B(f,'#aeb9b8',0,0,0,.24,.06,.06,round);B(f,'#c98f8f',0,.005,.01,.18,.03,.065,round);B(f,'#8e9a98',.13,0,0,.06,.05,.02)});u.fish.visible=false}
 if(u.held>0){u.held-=dt;u.fish.visible=true;u.fish.rotation.y=.35*Math.sin(t*14)*Math.min(1,u.held/2);if(u.held<=0)u.fish.visible=false}
 const sp=u.splash
 if(sp.visible){sp.userData.k+=dt;const k=sp.userData.k;sp.children.forEach(m=>{const v=m.userData.v;m.position.set(v[0]*k,.55+v[1]*k-4.9*k*k,1.2+v[2]*k)});if(k>.6)sp.visible=false}
 if(u.pn>0){u.pn+=dt/1.8;const q=u.pn
   if(q<.45){const r=Math.sin(q/.45*Math.PI/2);body.rotation.x=-.75*r;fl.rotation.x=1*r;fr.rotation.x=.9*r;head.rotation.x=-.2*r}
   else if(q<.6){const r=(q-.45)/.15;body.rotation.x=-.75+1.05*r;fl.rotation.x=1-1.4*r;fr.rotation.x=.9-1.3*r;head.rotation.x=-.2+1.1*r
     if(!u.hit){u.hit=1;sp.visible=true;sp.userData.k=0}}
   else{body.rotation.x=.3*(1-(q-.6)/.4);head.rotation.x=.9*(1-(q-.6)/.4)}
   if(q>=1){u.pn=0;u.hit=0;body.rotation.x=0;if(Math.random()<.35)u.held=6+Math.random()*6;u.fishT=8+Math.random()*16}
   return}
 if(!wet||mode==='walk'||u.held>0)return
 u.fishT-=dt;if(u.fishT<=0)u.pn=.001}

// Koala Center: koalas the way they really are, asleep most of the time (they sleep 18-22 hours a day), wedged in a tree
// fork with the head tucked down and slow breathing. Every so often one wakes: lifts its head and looks about, scratches
// with a hind foot, reaches up and eats eucalyptus, or slowly climbs a little way up the branch and sits there, later
// climbing back to its fork to doze off again. Guesses: how often they wake, the climb, eating and scratching timing.
function koalaActor(x,y,z,a,withJoey=false,male=false){
 const fur='#8d8a86',pale='#e9e4dc',nose='#1e1b1a',g=group(scene,x,y,z,a);g.scale.setScalar(.86)
 g.userData.species='koala'
 g.userData.male=male
 const body=g.userData.body=limb(g,0,0,0,b=>{
   B(b,fur,0,.18,0,.225,.3,.218,round);B(b,pale,0,.14,.138,.17,.23,.098,round)
   if(male)B(b,'#9e8060',0,.236,.222,.03,.054,.011)
 })
 g.userData.head=limb(body,0,.45,.06,h=>{
   // SDZWA koala portrait: broad cheeks, low eyes and pale outer ear fringe.
   B(h,fur,0,.07,0,.208,.18,.18,round)
   for(const s of [-1,1]){
     B(h,fur,s*.185,.17,-.02,.103,.108,.058,round);B(h,'#615d5b',s*.187,.17,.01,.077,.076,.037,round)
     for(let j=0;j<8;j++){
       const a=j*.39-.8
       B(h,'#c8c3b8',s*(.187+.078*Math.cos(a)),.17+.079*Math.sin(a),.017,.023,.028,.022)
     }
     B(h,'#979390',s*.103,.027,.055,.111,.099,.093,round)

     B(h,'#c4bdb4',s*.048,.006,.15,.057,.043,.04)
   }
   B(h,nose,0,.037,.18,.043,.061,.042,round)
   g.userData.eyes=limb(h,0,.085,.167,e=>{
     for(const s of [-1,1]){
       B(e,nose,s*.078,0,0,.017,.015,.014);B(e,pale,s*.082,.004,.012,.003)
     }
   })
 })
 const grip=(side,front)=>limb(body,side*(front?.18:.15),front?.3:.02,front?.08:.05,l=>{
   const joint=[side*.023,-.104,.09],paw=[-side*.081,front?-.12:-.10,.22]
   B(l,fur,0,-.047,.041,.074,.087,.085)
   L(l,fur,joint,paw,.052)
   B(l,'#635e58',...paw,.055,.052,.058)
   for(const k of [-1,0,1])L(l,nose,[paw[0],paw[1]+k*.021,.258],[paw[0]-side*.04,paw[1]+k*.021,.29],.011,cone)
   // Two opposing digits on each hand and a single gripping toe on each foot.
   B(l,'#655f59',paw[0]-side*.038,paw[1]-.022,.21,.028)
   if(front)B(l,'#655f59',paw[0]-side*.044,paw[1]+.017,.21,.026)
 })
 g.userData.arms=[-1,1].map(s=>grip(s,true))
 g.userData.feet=[-1,1].map(s=>grip(s,false))
 const browse=g.userData.browse=limb(g.userData.arms[0],.081,-.12,.22,b=>{
   L(b,'#7e7956',[-.06,0,0],[.15,.05,.029],.008)
   for(let i=0;i<5;i++)B(b,i%2?'#69945f':'#7a9f6a',.044+i*.023,.056,.012+i*.018,.017,.018,.078).rotation.y=i*.32-.6
 })
 browse.visible=false
 if(withJoey){
   // A second sprig, in her other hand, for the joey. The stem runs along +x from the paw.
   const sprig=g.userData.sprig=limb(g.userData.arms[1],-.081,-.12,.235,b=>{
     L(b,'#7e7956',[-.05,0,0],[.15,.012,0],.007)
     for(let i=0;i<5;i++){const m=B(b,i%2?'#69945f':'#7a9f6a',.075+i*.024,-.034+.006*(i%2),(i%2?-1:1)*.016,.015,.052,.008);m.rotation.z=.35-.16*i;m.rotation.x=(i%2?-1:1)*.35}
   })
   sprig.visible=false
   const jb=g.userData.joeyBody=limb(body,.166,.297,-.117,j=>{
     B(j,fur,0,0,0,.138,.152,.126,round)
     for(const s of [-1,1]){
       L(j,fur,[s*.078,.054,.044],[s*.114,-.016,.14],.036)
       B(j,'#5d5753',s*.114,-.017,.14,.032)
       B(j,fur,s*.079,-.084,.023,.05,.07,.061)
     }
   })
   g.userData.joey=limb(jb,.042,.188,.049,h=>{
     B(h,fur,0,0,0,.11,.1,.1,round)
     for(const s of [-1,1]){
       B(h,fur,s*.1,.07,-.01,.06,.06,.03);B(h,pale,s*.1,.07,.005,.04,.04,.02)
       B(h,nose,s*.045,.021,.088,.011)
     }
     B(h,nose,0,-.015,.1,.026,.036,.023)
   })
 }
 return g
}
// A koala joey, about a year old and too big for the pouch, rides clinging to its mother's back, as koala young do for
// months: dozing with its head down while she sleeps, and peeking over her shoulder, looking about, while she is awake.
// Guesses: its size, which koala has it.
function joeyLife(g,t,dt,asleep){const j=g.userData.joey;if(!j)return
 if(asleep){j.rotation.x+=(.6-j.rotation.x)*Math.min(1,dt);j.rotation.y*=.98}
 else{j.rotation.x+=(-.15-j.rotation.x)*Math.min(1,dt*2);j.rotation.y+=(.9*Math.sin(t*.27)+.25*Math.sin(t*1.1)-j.rotation.y)*Math.min(1,dt*3)}}
// The joey learns to eat leaves: its mother holds out a sprig and it goes for it with its mouth, "like a game of bobbing
// for apples", its nose pushing the leaves away until it gets one. Sources and guesses are in habitats/koala.md.
const JOEY_MEAL=13
function joeyBob(g,k,t,dt){
 const u=g.userData,j=u.joey,sp=u.sprig,arm=u.arms[1],f=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)},m=u.meal||(u.meal={a:0,v:0,n:0}),e=Math.min(1,dt*5)
 const out=f(k/1.1)*f((JOEY_MEAL-k)/1),q=(k-1.7)/1.45,n=Math.floor(q),c=q-n,bob=q>=0&&n<4&&c<.5?Math.sin(Math.PI*c/.5):0,got=k>1.7+3*1.45+.36,done=f((k-11.3)/.6)
 // It scrambles out onto her shoulder, clear of her head, and back again.
 u.joeyBody.position.set(.166+.095*out,.297+.02*out+.02*Math.sin(Math.PI*out),-.117+.092*out);u.joeyBody.rotation.z=-.1*out
 arm.rotation.x+=(-.98*out-arm.rotation.x)*e;arm.rotation.y+=(.42*out-arm.rotation.y)*e
 // Three misses: the nose arrives and the sprig swings off. The fourth try gets it.
 if(bob&&n<3&&c>=.2&&m.n<=n){m.v-=6.5;m.n=n+1}
 m.v+=(-46*m.a-3.2*m.v)*dt;m.a+=m.v*dt
 const chew=got?(1-done)*Math.sin(t*11):0,near=got?f((k-6.4)/.5)*(1-done):0,lean=Math.max(bob,got?.85*(1-done):0)*out
 j.rotation.x+=(-.06+.34*lean+.05*chew-j.rotation.x)*Math.min(1,dt*16);j.rotation.y+=(-.72*out-j.rotation.y)*e
 j.position.set(.042+.02*lean,.188-.012*lean,.049+.062*lean)
 sp.visible=arm.rotation.x<-.7;sp.scale.setScalar(1);sp.scale.x=1-.22*f((k-7.2)/3.6)
 sp.quaternion.copy(arm.quaternion).invert().multiply(sprigTurn(.95+m.a+.3*near,.3+.05*chew*near-.12*Math.abs(m.a)))
}
const sprigQ={q:null}
function sprigTurn(y,z){const Z=sprigQ;if(!Z.q){Z.q=new T.Quaternion();Z.e=new T.Euler()}return Z.q.setFromEuler(Z.e.set(0,y,z,'YXZ'))}
// Now and then an awake koala changes trees, as they do mostly at dusk: it backs down the trunk rump-first, crosses the
// ground in a slow bounding walk (forelegs together, then hind legs together) and climbs the next free tree into its fork.
// Guesses: how often (rare), ground speed (about 1 m/s), climb timing.
// A male koala scent-marks at the foot of a tree. SDZWA koala fact sheet (Physical Characteristics / Behavior, updated
// 2026-01-14): males have a "large sternal gland on chest" and "use sternal gland on chest to leave chemical signals,
// mostly at the base of trees" (Tobey et al. 2009), "males at least 4 years old", "most frequent during breeding
// season". So when the male crosses the ground to a new tree, about two times in three he first stands up against the
// foot of the trunk and rubs his chest up and down on the bark for a few seconds before climbing. Estimates: which koala
// is the male (the first one without a joey), how often, the rub's length (~4 s) and motion.
// Sleeping posture by temperature (SDZWA fact sheet "Koala", Behavior & Ecology, read 2026-12-18: "Posture changes help
// with body temperature regulations (Lee & Martin 1988) Hot day - limbs extended, dangle on either side of tree; Cold, wet
// windy day - arms folded against chest, legs drawn against belly"). There is no weather here, so the zoo clock and
// season stand in for it: on warm afternoons (May to October, 11:00-16:00) a sleeping koala lets its arms and legs hang
// down either side of the branch; on cool winter mornings and evenings (November to April, before 10:00 or from 16:00) it
// sleeps with arms folded in against its chest and feet drawn up; otherwise it keeps its usual pose. Estimates: the hours
// and months, the angles.
function koalaTemp(){const {month:m,hour:h}=habitatClock();if(m>=4&&m<=9&&h>=11&&h<16)return 1;if((m>=10||m<=3)&&(h<10||h>=16))return -1;return 0}
function koalaLife(g,tree,trees){
 const male=g.userData.male
 const body=g.userData.body,head=g.userData.head,[al,ar]=g.userData.arms,[fl,fr]=g.userData.feet
 let fork=tree.fork,up=tree.up,state=male||Math.random()<.16?'awake':'sleep',left=state==='sleep'?20+Math.random()*80:8+Math.random()*15,act=male?'eat':'look',actLeft=4,meal=0,fed=15,u=0,dir=0,mv=null
 const legs=[al,ar,fl,fr],target=new V()
 // Keep the chest facing the bark. Turn while supported by the fork,
 // then alternate grips as the animal moves along the actual trunk.
 const climbPose=(t,s,k=1)=>{
   const c=Math.sin(t*s)
   legs.forEach((l,i)=>{
     const side=i%2?1:-1
     l.rotation.set(k*(-.28+(i<2?.26:-.22)*side*c),k*side*.22,0)
   })
   body.rotation.x=0;head.rotation.x=-.12*k;head.rotation.y=0
 }
 const turn=(a,b,k)=>a+Math.atan2(S(b-a),C(b-a))*k
 const face=(x,z)=>{g.rotation.y=Math.atan2(x-g.position.x,z-g.position.z)}
 return (a,t,dt)=>{
   left-=dt
   g.userData.browse.visible=false;if(g.userData.sprig){g.userData.sprig.visible=false;fed-=dt}
   g.userData.eyes.scale.y+=((state==='sleep'?.08:1)-g.userData.eyes.scale.y)*Math.min(1,dt*5)
   if(mv){const p=g.position;mv.k+=dt
     if(mv.ph==='down'){
       const f=Math.max(0,Math.min(1,(mv.k-1)/4)),k=Math.min(1,mv.k)
       const yaw=Math.atan2(tree.x-fork[0],tree.z-fork[2])
       p.set(fork[0]-.112*S(yaw)*k,fork[1]+(mv.gy+.14-fork[1])*f,fork[2]-.112*C(yaw)*k)
       g.rotation.y=turn(tree.yaw,yaw,k);climbPose(t,-2.2,k)
       if(f>=1){tree.busy=false;mv.ph='walk';mv.k=0}}
     else if(mv.ph==='walk'){const n=mv.to,ang=Math.atan2(n.x-n.fork[0],n.z-n.fork[2]),tx=n.fork[0]-.112*S(ang),tz=n.fork[2]-.112*C(ang),dx=tx-p.x,dz=tz-p.z,d=Math.hypot(dx,dz);face(tx,tz)
       const ph=t*2.4*Math.PI*2,v=Math.min(d,1*dt);if(d>1e-4){p.x+=dx/d*v;p.z+=dz/d*v}body.rotation.x=1.15;head.rotation.x=-1;for(const l of legs)l.rotation.y=0
       al.rotation.x=ar.rotation.x=.35+.47*S(ph);fl.rotation.x=fr.rotation.x=-.55-.47*S(ph)
       // Match the lower pair of paws to terrain during the ground crossing.
       const low=(leg,dy)=>leg.position.y*C(1.15)-leg.position.z*S(1.15)-dy*C(1.15+leg.rotation.x)-.22*S(1.15+leg.rotation.x)-.054
       p.y=H(p.x,p.z)-g.scale.y*Math.min(low(al,.12),low(fl,.1))
       if(d<.05){tree=n;fork=n.fork;up=n.up;mv.ph=male&&Math.random()<.67?'mark':'up';mv.k=0;mv.gy=p.y}}
     else if(mv.ph==='mark'){face(tree.x,tree.z);const r=Math.sin(mv.k*4.2);p.y=mv.gy+.07*r;climbPose(t,4.2);body.rotation.x=.06
       if(mv.k>4){mv.ph='up';mv.k=0}}
     else{const f=Math.min(1,mv.k/5),k=Math.max(0,Math.min(1,6-mv.k))
       const yaw=Math.atan2(tree.x-fork[0],tree.z-fork[2])
       p.set(fork[0]-.112*S(yaw)*k,mv.gy+(fork[1]-mv.gy)*f,fork[2]-.112*C(yaw)*k)
       g.rotation.y=turn(tree.yaw,yaw,k);climbPose(t,2.2,k)
       if(k===0){mv=null;body.rotation.x=0;head.rotation.x=0;g.rotation.y=tree.yaw;act='look';actLeft=4;left=Math.max(left,10)}}
     return}
   if(dir){u=Math.max(0,Math.min(1,u+dir*dt/7));const step=Math.max(0,Math.min(1,(u-.15)/.7)),k=step*step*(3-2*step),p=g.position
     p.set(fork[0]+(up[0]-fork[0])*k,fork[1]+(up[1]-fork[1])*k,fork[2]+(up[2]-fork[2])*k)
     const reach=Math.min(1,u/.15,(1-u)/.15)
     tree.stem.at((p.y+.09-tree.stem.start.y)/(tree.stem.end.y-tree.stem.start.y),target)
     const yaw=Math.atan2(target.x-p.x,target.z-p.z)
     p.x+=(target.x-.318*S(yaw)-p.x)*reach
     p.z+=(target.z-.318*C(yaw)-p.z)*reach
     g.rotation.y=turn(tree.yaw,yaw,reach)
     climbPose(t,dir*2.2,reach)
     if(u<=0||u>=1){dir=0;body.rotation.x=0}
     return}
   if(!g.userData.share)joeyLife(g,t,dt,state==='sleep')
   if(state==='sleep'){
     head.rotation.x+=(.75-head.rotation.x)*Math.min(1,dt);head.rotation.y*=.98
     body.scale.set(1,1+.03*Math.sin(t*1.3+a.seed),1);const tp=koalaTemp(),e=Math.min(1,dt*.6);g.userData.posture=tp
     const ax=tp>0?1.05:tp<0?-.35:0,az=tp>0?.35:tp<0?-.25:0,lx=tp>0?.9:tp<0?-.7:0,lz=tp>0?.3:0
     al.rotation.x+=(ax-al.rotation.x)*e;ar.rotation.x+=(ax-ar.rotation.x)*e;al.rotation.z+=(-az-al.rotation.z)*e;ar.rotation.z+=(az-ar.rotation.z)*e
     fl.rotation.x+=(lx-fl.rotation.x)*e;fr.rotation.x+=(lx-fr.rotation.x)*e;fl.rotation.z+=(-lz-fl.rotation.z)*e;fr.rotation.z+=(lz-fr.rotation.z)*e
     if(left<=0){state='awake';left=12+Math.random()*25;act='look';actLeft=3}
     return}
   for(const l of [al,ar,fl,fr])l.rotation.z*=1-Math.min(1,dt*2)
   body.scale.set(1,1,1);actLeft-=dt
   if(actLeft<=0&&u===0&&Math.random()<.04){const o=trees.filter(q=>!q.busy&&q!==tree&&Math.hypot(q.x-tree.x,q.z-tree.z)<14);if(o.length){const n=o[Math.floor(Math.random()*o.length)];n.busy=true;mv={ph:'down',k:0,to:n,gy:H(fork[0],fork[2])};return}}
   if(actLeft<=0){const r=Math.random();act=r<.35?'eat':r<.55?'scratch':r<.7&&u===0?'climb':r<.7?'down':'look';actLeft=act==='scratch'?2+Math.random():4+Math.random()*6
     g.userData.share=act==='eat'&&!!g.userData.sprig&&fed<=0;if(g.userData.share){actLeft=JOEY_MEAL;fed=60+Math.random()*60;g.userData.meal=null}
     if(act==='climb'){dir=1;return}if(act==='down'){dir=-1;return}}
   if(act==='look'){head.rotation.x+=(-.05-head.rotation.x)*Math.min(1,dt*2);head.rotation.y=.7*Math.sin(t*.35+a.seed)}
   if(act==='eat'){head.rotation.x=-.35+.05*Math.sin(t*9);al.rotation.x+=(-1.24-al.rotation.x)*Math.min(1,dt*4);head.rotation.y*=.8;g.userData.browse.visible=al.rotation.x<-.92}else al.rotation.x*=.95
   if(g.userData.share){joeyBob(g,JOEY_MEAL-actLeft,t,dt);if(actLeft<=dt)g.userData.share=false}else{ar.rotation.x*=.95;ar.rotation.y*=.95}
   if(act==='scratch'){fr.rotation.x=-1.2+.45*Math.sin(t*16);head.rotation.x=.2}else fr.rotation.x*=.9
   if(left<=0&&u===0&&!g.userData.share){state='sleep';left=40+Math.random()*90}
 }
}

// Cheetah Run: the long run beside the walkway. The cheetahs walk and rest like the other cats, and every few minutes the
// lure (a white rag pulled fast along the ground, as in the zoo's Cheetah Run) races down the run and one cheetah chases
// it flat out: a rotary gallop with the legs bunching and stretching, accelerating to over 50 km/h in this short run, then slowing hard as
// the lure stops, and flopping down to pant before strolling off. Guesses: how often the run happens, top speed in this
// short run, the lure's look, which cheetah goes.
function cheetahs(f,run,poly){
 const path=f.map((q,j)=>[(q[0]+run[j][0])/2,(q[1]+run[j][1])/2]),seg=[0]
 for(let j=1;j<path.length;j++)seg.push(seg[j-1]+Math.hypot(path[j][0]-path[j-1][0],path[j][1]-path[j-1][1]))
 const len=seg.at(-1),at=d=>{d=Math.max(0,Math.min(len,d));let j=1;while(j<path.length-1&&seg[j]<d)j++;const k=(d-seg[j-1])/(seg[j]-seg[j-1]||1),[x,z]=path[j-1],[u,v]=path[j];return [x+(u-x)*k,z+(v-z)*k]}
 const near=(x,z)=>{let b=0,bd=1e9;for(let d=0;d<=len;d+=2){const [px,pz]=at(d),e=Math.hypot(px-x,pz-z);if(e<bd){bd=e;b=d}}return b}
 const ctl={wait:40+Math.random()*60,lure:-1,dir:1,end:0,runner:null,cats:[]}
 actor(()=>{const [x,z]=at(0),g=group(scene,x,H(x,z),z);Q(g,'#f4f1ea',0,.12,0,.35,.18,.3);L(g,'#d9d4c8',[0,.05,-.2],[0,.03,-2.5],.01);g.visible=false;return g},g=>(a,t,dt)=>{
   if(ctl.lure<0){ctl.wait-=dt;g.visible=false
     if(ctl.wait<=0&&ctl.cats.length){const c=pick(ctl.cats),d0=near(c.g.position.x,c.g.position.z);ctl.dir=d0<len/2?1:-1;ctl.lure=d0+ctl.dir*8;ctl.end=ctl.dir>0?len-4:4;ctl.runner=c;c.run(d0)}
     return}
   ctl.lure+=ctl.dir*22*dt;const done=ctl.dir>0?ctl.lure>=ctl.end:ctl.lure<=ctl.end
   if(done){ctl.lure=-1;ctl.wait=150+Math.random()*150;return}
   const [x,z]=at(ctl.lure),[u,v]=at(ctl.lure+ctl.dir);g.visible=true;g.position.set(x,H(x,z),z);g.rotation.y=Math.atan2(u-x,v-z)}).always=true
 let n=0
 for(let j=5;j<f.length-1&&n<2;j++){const [x,z]=f[j],[u,v]=run[j],X=x+(u-x)*.4,Z=z+(v-z)*.4;if(nearest(X,Z).d<2)continue;n++
   const a0=Math.atan2(f[j+1][0]-x,f[j+1][1]-z)
   const hold={},c=actor(()=>catActor(X,Z,a0,'cheetah',.85),g=>{
     const ground=roamer(g,poly,{speed:.9,leg:.62,swing:.38,bob:0,turn:1.4,space:2,pause:[20,60],extra:catLife()}),body=g.userData.body,legs=g.userData.legs,head=g.userData.head,tail=g.userData.tail
     let mode='ground',d=0,v=0,ph=0,pant=0
     hold.run=d0=>{mode='run';d=d0;v=0;stir(g.position.x,g.position.z,8)}
     return (a,t,dt)=>{
       if(mode==='ground'){ground(a,t,dt);return}
       const p=g.position
       if(mode==='pant'){pant-=dt;body.position.y=-.3;legs.forEach((l,i)=>l.rotation.x+=((i<2?-1.45:-1.35)-l.rotation.x)*Math.min(1,dt*3));body.scale.set(1,1+.04*Math.sin(t*14),1);head.rotation.x=-.1
         if(pant<=0){mode='ground';body.scale.set(1,1,1);body.position.y=0}return}
       const chasing=ctl.lure>=0&&ctl.runner===hold.me,gap=chasing?(ctl.lure-d)*ctl.dir:0
       const want=chasing?Math.min(20,Math.max(0,gap-3)*3):0
       v+=Math.max(-10*dt,Math.min(7*dt,want-v));d+=ctl.dir*v*dt
       if(!chasing&&v<.3){mode='pant';pant=12+Math.random()*10;return}
       const [x,z]=at(d),[u,w]=at(d+ctl.dir*2);p.set(x,H(x,z),z);g.rotation.y=Math.atan2(u-x,w-z)
       const stride=1.4+v*.32,s=Math.min(1,v/6);ph+=v/stride*Math.PI*2*dt
       const A=.35+.65*s;legs[0].rotation.x=A*Math.sin(ph);legs[1].rotation.x=A*Math.sin(ph+.35);legs[2].rotation.x=A*Math.sin(ph+Math.PI);legs[3].rotation.x=A*Math.sin(ph+Math.PI+.35)
       body.position.y=.08*s*Math.abs(Math.sin(ph));body.rotation.x=.12*s*Math.sin(ph);head.rotation.x=.25*s;tail.rotation.y=.3*Math.sin(ph*.5);tail.rotation.x=-.3*s
     }
   });c.run=hold.run;hold.me=c;ctl.cats.push(c)}
}

// The Asian leopard and snow leopard habitats: two cats each, living as leopards do. They spend long spells resting up
// high, lying along the wooden shelf with the tail hanging and twitching, head up and watching. The other prowls the
// ground. Now and then the one below walks over, crouches and springs up onto the shelf in one bound (a few metres is easy
// for a leopard), and later the resting one drops down to roam. Only one cat uses the shelf at a time. Guesses: rest
// lengths, how often they swap, the leap timing.
// Leopards mark (SDZWA fact sheet "Leopard", Behavior & Ecology, updated 2026-01-14: "Rub cheeks against objects, often
// before spraying"; "Claw trees"). Where a habitat passes o.tree ([x,z,trunk radius] and o.treeAn, the open side), about
// one walk in seven the cat on the ground goes to that tree, rubs its cheek along the trunk, and most times rears up and
// rakes its claws down the bark (the tiger's marking motion, tigerMark), then walks on. Estimates: how often, the share
// of rakes, the timing; spraying is not modelled.
// The snow leopard springs onto its big boulder, looks out over the yard, then crouches and leaps far out to the ground
// with its tail streaming. Sources and guesses are in habitats/snow-leopard.md.
// Boulders are [x, z, size]: half as wide as their size each way in x, a little less in z, and as tall as their size.
const rockGap=(rocks,x,z)=>rocks.reduce((m,q)=>Math.min(m,Math.hypot(x-q[0],z-q[1])-q[2]),9)
// The first leg of the shortest way to the goal, round any boulders in between; null when there is no way.
function roundRocks(rocks,poly,p,goal){
 const free=(x,z,X,Z)=>{let was=rockGap(rocks,x,z);const n=Math.ceil(Math.hypot(X-x,Z-z)/.3);for(let i=1;i<=n;i++){const a=x+(X-x)*i/n,b=z+(Z-z)*i/n,gap=rockGap(rocks,a,b);if(gap<.25&&gap<=was||!inside(a,b,poly))return false;was=gap}return true}
 if(free(p.x,p.z,...goal))return goal
 if(!rocks.net){
   const at=[];for(const [x,z,s] of rocks)for(let k=0;k<16;k++){const a=k*.3927,X=x+Math.sin(a)*(s+.6),Z=z+Math.cos(a)*(s+.6);if(insideBy(X,Z,poly,.4)&&rockGap(rocks,X,Z)>.35)at.push([X,Z])}
   rocks.net={at,to:at.map(([x,z])=>at.map(([X,Z])=>free(x,z,X,Z)?Math.hypot(X-x,Z-z):0))}}
 const {at,to}=rocks.net,cost=at.map(([x,z])=>free(x,z,...goal)?Math.hypot(goal[0]-x,goal[1]-z):1e9),done=new Set()
 for(;;){let b=-1;cost.forEach((c,i)=>{if(!done.has(i)&&c<1e9&&(b<0||c<cost[b]))b=i});if(b<0)break;done.add(b);to[b].forEach((d,i)=>{if(d&&cost[b]+d<cost[i])cost[i]=cost[b]+d})}
 let best=null,bd=1e9;at.forEach(([x,z],i)=>{const d=Math.hypot(x-p.x,z-p.z);if(d>.3&&d+cost[i]<bd&&free(p.x,p.z,x,z)){bd=d+cost[i];best=[x,z]}})
 return best
}
function leapPlan(poly,o){
 const {rocks=[],firs=[],ramps=[]}=o,big=rocks.filter(q=>q[2]>1.9).sort((a,b)=>b[2]-a[2])[0];if(!big)return null
 const [x,z,s]=big,rest=rocks.filter(q=>q!==big),top=H(x,z)+s
 const log=(X,Z)=>ramps.reduce((m,[a,,b,c,,d])=>{const u=c-a,v=d-b,f=Math.max(0,Math.min(1,((X-a)*u+(Z-b)*v)/(u*u+v*v||1)));return Math.min(m,Math.hypot(X-a-u*f,Z-b-v*f))},9)
 const open=(X,Z,m)=>insideBy(X,Z,poly,m)&&firs.every(q=>Math.hypot(q[0]-X,q[1]-Z)>1)&&log(X,Z)>.7&&trunkGap(X,Z)>-9&&rockGap(rest,X,Z)>.45
 let up=null,down=null,ub=1e9,db=0;const posts=[]
 for(let k=0;k<48;k++){const a=k*.1309,sn=Math.sin(a),cs=Math.cos(a)
   const bx=x+sn*s*1.42,bz=z+cs*s*1.42,n=nearest(bx,bz).d;if(open(bx,bz,.5))posts.push([a,n]);if(open(bx,bz,.5)&&n<ub){ub=n;up=[bx,H(bx,bz),bz]}
   for(let d=6;d>=4;d-=.5){let ok=true;for(let e=1.5;e<=d+1.3&&ok;e+=.4)ok=open(x+sn*e,z+cs*e,e<d-1?.2:.6);if(ok){const X=x+sn*d,Z=z+cs*d,score=d-.12*nearest(X,Z).d;if(score>db){db=score;down=[X,H(X,Z),Z,d]}break}}}
 return up&&down?{top:[x,top,z],up,down,big,posts:posts.filter(q=>q[1]<ub+1.6).map(q=>q[0])}:null
}
// The big boulder doubles as a scent post: the cat pushes its cheek along it as it steps past, and often then faces the
// rock, rears up and rakes it. Sources and guesses are in habitats/snow-leopard.md.
function rockMark(g,dt,t,m){
 const u=g.userData,p=g.position,[x,z,S]=m.rock,cy=H(x,z)+.35*S,sm=v=>{v=Math.max(0,Math.min(1,v));return v*v*(3-2*v)}
 const R=(a,y)=>Math.sqrt(Math.max(.05,1-((y-cy)/(.65*S))**2))/Math.hypot(Math.sin(a)/S,Math.cos(a)/(.85*S))
 const step=v=>u.legs.forEach((l,i)=>l.rotation.x=v*Math.sin(t*6+(i===0||i===3?0:Math.PI)))
 if(m.rake)return tigerMark(g,dt,t,m.rake)
 // Walk to the place where the rub starts, then count the time from there.
 const w=m.side,spot=a=>{const h=a+Math.PI+w*.95,sn=Math.sin(h),c=Math.cos(h),d=R(a,p.y+.5);return [x+Math.sin(a)*d+c*w*.15-sn*.56,z+Math.cos(a)*d-sn*w*.15-c*.56,h]}
 if(!m.near){const q=spot(m.an+w*.45/S),dx=q[0]-p.x,dz=q[1]-p.z,d=Math.hypot(dx,dz),v=Math.min(d,.6*dt),off=wrapA((d>.35?Math.atan2(dx,dz):q[2])-g.rotation.y)
   g.rotation.y+=Math.max(-1.6*dt,Math.min(1.6*dt,off));if(d>.01){p.x+=dx/d*v;p.z+=dz/d*v;p.y=H(p.x,p.z)}step(.3);if(d<.03&&Math.abs(off)<.05||(m.wait=(m.wait||0)+dt)>6)m.near=1;return true}
 const k=m.k+=dt
 const ease=(q,X,Z,yaw)=>{p.x=m.from[0]+(X-m.from[0])*q;p.z=m.from[1]+(Z-m.from[1])*q;g.rotation.y=m.from[2]+wrapA(yaw-m.from[2])*q;p.y=H(p.x,p.z)}
 m.from=m.from||[p.x,p.z,g.rotation.y]
 if(k<m.rub){
   const f=sm((k-1)/(m.rub-1.6)),a=m.an+w*(.5-f)*.9/S,q=sm(k/.6),on=sm((k-.8)/.5)*sm((m.rub-k)/.5),v=Math.sin(k*3.1)
   ease(q,...spot(a))
   step(.16*Math.min(1,(m.rub-k)*3));u.head.rotation.set((.02+.16*v)*on,-w*(.12+.22*v)*on,w*.38*on);m.a=a;return true}
 if(!m.scr)return false
 // Step back and square up to the rock.
 if(!m.turn){m.turn=1;m.from=[p.x,p.z,g.rotation.y]}
 const q=sm((k-m.rub)/1.3),rad=R(m.a,p.y+.6),D=rad+.9*g.scale.x
 ease(q,x+Math.sin(m.a)*D,z+Math.cos(m.a)*D,m.a+Math.PI);step(.3*(1-q));u.head.rotation.z=0
 if(q>=1)m.rake={tree:[x,z,rad],reach:rad-R(m.a,p.y+1.2)+.13,an:m.a,k:4.9,scr:true,side:m.side,end:m.end-m.rub-1.3+4.9}
 return true
}
function boulderLeap(g,plan,life){
 const u=g.userData,p=g.position,{body,legs,head}=u;let step='crouch',k=0,A=null,B2=null,T1=0,vy=0,stay=9+Math.random()*12,aim=0,run=0
 const go=n=>{step=n;k=0},turn=(to,rate,dt)=>{const d=wrapA(to-g.rotation.y);g.rotation.y+=Math.max(-rate*dt,Math.min(rate*dt,d));return Math.abs(d)}
 const pose=(e,y,pitch,hx,l)=>{body.position.y+=(y-body.position.y)*e;body.rotation.x+=(pitch-body.rotation.x)*e;head.rotation.x+=(hx-head.rotation.x)*e;head.rotation.y*=1-e;legs.forEach((m,i)=>{m.rotation.x+=(l[i]-m.rotation.x)*e;m.position.y+=(.62-m.position.y)*e})}
 const tail=(e,a)=>u.tailSeg&&u.tailSeg.forEach((q,i)=>{q.rotation.x+=(a[i]-q.rotation.x)*e;q.rotation.y*=1-e})
 // A thrown body: steady speed over the ground, falling at 9.8 m/s2.
 const spring=(to,time)=>{A=[p.x,p.y,p.z];B2=to;T1=time;vy=(to[1]-A[1])/time+4.9*time}
 return (a,t,dt)=>{
   k+=dt;const e=Math.min(1,dt*7);u.leap=step
   if(step==='crouch'){turn(Math.atan2(plan.top[0]-p.x,plan.top[2]-p.z),4,dt);pose(e,-.16,-.12,-.35,[-.45,-.45,.6,.6]);tail(e,[-.6,.2,.2,.2,.2]);if(k>1){spring(plan.top,.86);go('up')}}
   else if(step==='up'||step==='down'){
     const f=Math.min(1,k/T1),q=Math.min(k,T1);u.leap=step;body.position.y*=1-e
     const v=vy-9.8*q,h=Math.hypot(B2[0]-A[0],B2[2]-A[2])/T1,down=step==='down',pitch=Math.max(-.75,Math.min(.5,-Math.atan2(v,h)*.8))*(down?1:1-f*f)
     p.set(A[0]+(B2[0]-A[0])*f,A[1]+vy*q-4.9*q*q+(down?.4*Math.max(0,Math.sin(body.rotation.x))*f:0),A[2]+(B2[2]-A[2])*f)
     const reach=f<.3?[-1.3,-1.2,1.15,1.05]:f<.7?[-1.05,-.95,.95,.85]:[-.75,-.65,-.15,-.25];pose(Math.min(1,dt*12),0,pitch,.1,reach);tail(e,[-.05+.5*f,.12,.1,.08,.1])
     if(f>=1){if(!down)p.set(...B2);if(down){go('land');run=2.6}else{go('perch');u.onRock=true}}
   }else if(step==='perch'){
     // Settle after landing, turn to face the open yard, then lie and watch.
     aim=Math.atan2(plan.down[0]-p.x,plan.down[2]-p.z)
     if(k<1.6){turn(aim,1.8,dt);pose(e,k<.25?-.14:0,0,0,k<1.2?[0,1,2,3].map(i=>.2*Math.sin(t*7+(i===0||i===3?0:Math.PI))):[0,0,0,0]);tail(e,[-.8,.3,.3,.3,.3])}
     else{life(g,t,dt,'look',a);head.rotation.y=.6*Math.sin(t*.4+a.seed)}
     if(k>1.6+stay)go('aim')
   }else if(step==='aim'){
     // Gather, eyes fixed on the landing place, haunches shifting.
     turn(aim,2,dt);const w=k>1?Math.sin(k*17)*Math.min(1,(k-1)*3):0;pose(e,k<.6?0:-.2,k<.6?0:.12,k<.6?.2:.38,k<.6?[0,0,0,0]:[-.5,-.5,.65,.65]);body.rotation.z=.05*w;tail(e,[-.7,.15,.15,.2,.3+.3*w])
     if(k>2.1){body.rotation.z=0;u.onRock=false;spring(plan.down.slice(0,3),.55+.055*plan.down[3]);go('down')}
   }else if(step==='land'){
     // Soak up the landing and run out a few strides.
     run=Math.max(0,run-3.6*dt);const v=run*dt;p.x+=Math.sin(g.rotation.y)*v;p.z+=Math.cos(g.rotation.y)*v;p.y=H(p.x,p.z)
     pose(Math.min(1,dt*10),k<.18?-.15:0,k<.18?.1:0,0,k<.18?[-.2,-.2,.5,.5]:[0,1,2,3].map(i=>.45*Math.min(1,run)*Math.sin(k*13+(i===0||i===3?0:Math.PI))));tail(e,[-.5,.25,.3,.3,.3]);p.y+=.4*Math.max(0,Math.sin(body.rotation.x))
     if(k>1.1){u.leap='';return true}
   }
   return false
 }
}
// A leopard rolls about on the ground: over onto its back, from one side to the other with its paws in the air, then back
// onto its belly. Sources and guesses are in habitats/leopard.md. N = {k, dur, side, n}; false once it is lying again.
const LEOPARD_ROLL=.3
function leopardRoll(g,dt,t,N){
 const u=g.userData,b=u.body,h=.62,sm=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)},k=N.k+=dt
 // How far the body must be raised to rest on the ground at each angle of the roll.
 if(!u.rollRest){const P=b.children.find(m=>m.isMesh).geometry.attributes.position;u.rollRest=[];for(let i=0;i<=64;i++){const a=i/64*Math.PI*2,s=Math.sin(a),c=Math.cos(a);let lo=9;for(let j=0;j<P.count;j++)lo=Math.min(lo,P.getX(j)*s+P.getY(j)*c);u.rollRest.push(-lo)}}
 const up=sm(k/1.5)*sm((N.dur-k)/1.5),env=sm((k-1.3)/.7)*sm((N.dur-1.2-k)/.8),w=(N.dur-2.5)/N.n,sway=Math.sin((k-1.3)/w*Math.PI*2)
 const turn=(Math.PI-.1)*up+.85*env*sway,th=N.side*turn,q=(((th/(Math.PI*2))%1)+1)%1*64,i=Math.floor(q),rest=u.rollRest[i]+(u.rollRest[Math.min(64,i+1)]-u.rollRest[i])*(q-i)
 u.rolling=turn
 b.rotation.z=th;b.rotation.x=0;b.position.x=h*Math.sin(th)-LEOPARD_ROLL*th;b.position.y=N.y0===undefined?(N.y0=b.position.y):rest+(N.y0-rest)*(1-sm(Math.min(k,N.dur-k)/.35))
 u.legs.forEach((l,j)=>{const hind=j>1,out=j%2?1:-1,kick=Math.sin(k*(hind?3.1:4.3)+j*2.1)*env
   l.position.y=h+.105*Math.sin(Math.PI*Math.min(1,up/.6));l.userData.last=l.rotation.x=(hind?-1.115:-1.198)*(1-up)+((hind?-.55:-1)+(hind?.3:.42)*kick)*up;l.rotation.z=out*((hind?.4:.16)*up-(hind?.75:.5)*Math.max(0,-out*Math.sin(th)))})
 // The head stays loose and rubs along the ground, a little behind the shoulders.
 const H9=u.head;H9.position.y=h+.149-.075*up;H9.rotation.z=-N.side*(.42*Math.PI*up+.5*env*Math.sin((k-1.7)/w*Math.PI*2));H9.rotation.y+=(.35*env*sway*N.side-H9.rotation.y)*Math.min(1,dt*5);H9.rotation.x+=(-.1*(1-up)-.12*env-H9.rotation.x)*Math.min(1,dt*6);H9.userData.jaw.rotation.x=.12*env
 u.tail.rotation.order='ZXY';u.tail.rotation.z=-th;u.tail.rotation.x=.194+.08*up;u.tail.rotation.y=.4*(1-up)+.55*Math.sin(t*2.6)*up
 if(k<N.dur)return true
 b.rotation.z=b.position.x=H9.rotation.z=u.tail.rotation.z=u.rolling=0;b.position.y=N.y0;H9.position.y=h+.149;H9.userData.jaw.rotation.x=0;u.tail.rotation.order='XYZ';for(const l of u.legs){l.rotation.z=0;l.position.y=h}
 return false
}
function leapingCats(poly,shelf,kind,o={}){
 const rocks=o.rocks||[],plan=kind==='snow'?leapPlan(poly,o):null,rockUse={by:null,next:15+Math.random()*25}
 // Cats walk round the boulders.
 for(const [x,z,s] of rocks)YARD_SOLIDS.push([x,z,s])
 const [sx,sy,sz]=shelf,c=poly.slice(0,-1).reduce((r,q,_,A)=>[r[0]+q[0]/A.length,r[1]+q[1]/A.length],[0,0])
const route=o.route||[[sx,sy,sz]]
 let bx=sx,bz=sz;if(o.base)[bx,bz]=o.base;else for(let k=0;k<12;k++){const a=k/12*6.283,x=sx+Math.cos(a)*1.8,z=sz+Math.sin(a)*1.8;if(insideBy(x,z,poly,.8)&&rockGap(rocks,x,z)>.3){bx=x;bz=z;break}}
 const shared={on:null},s=kind==='snow'?.85:.85
 for(const up of [true,false]){
   const st=!up&&(o.start||o.spot?.()),x0=up?sx:st?st[0]:c[0],z0=up?sz:st?st[1]:c[1];if(!up&&!inside(x0,z0,poly))continue
   const hold={},a=actor(()=>catActor(x0,z0,o.start?(up?1.57:1.09):Math.random()*6.3,kind,s),g=>{
     const sp0=o.spot||edgeSpots(poly,1.4),gl=catLife(),sp=rocks.length?()=>{for(let i=0;i<8;i++){const q=sp0();if(q&&rockGap(rocks,...q)>.4)return roundRocks(rocks,poly,g.position,q)}return null}:sp0;let mk=null,want=null,leap=null,via=null,away=false,roll=null,rollN=15+Math.random()*50
     // Room to roll on that side: about a metre of clear ground inside the yard.
     const room=side=>{const p=g.position,c=Math.cos(g.rotation.y),n=Math.sin(g.rotation.y);for(const d of [.5,1.2]){const x=p.x-side*c*d,z=p.z+side*n*d;if(!insideBy(x,z,poly,.7)||Math.hypot(x-bx,z-bz)<2||rockGap(rocks,x,z)<.7||trunkGap(x,z)<.8||o.open&&!o.open(x,z))return false}return true}
     const ground=roamer(g,poly,{speed:.8,leg:.62,swing:.38,bob:0,turn:1.4,space:2,pause:[10,30],
       interrupt:()=>{const was=away;away=false;return was}, // back from the shelf or boulder: the old destination no longer fits
       spot:()=>{mk=null;if(shared.mark===hold)shared.mark=null
         if(plan){if(!want&&Math.random()<.3&&!rockUse.by&&rockUse.next>30&&plan.posts.length)want={an:plan.posts[Math.floor(Math.random()*plan.posts.length)],n:0}
           if(want){const [x,z,S]=plan.big,d=S+.8,to=[x+Math.sin(want.an)*d,z+Math.cos(want.an)*d],w=want.n++<8&&!rockUse.by?roundRocks(rocks,poly,g.position,to):null;if(!w)want=null;else{if(w===to){mk={rock:plan.big,an:want.an,k:0};shared.mark=hold;want=null}return w}}}
         if(o.tree&&Math.random()<.14){const [x,z,tr]=o.tree,an=(o.treeAn||0)+(Math.random()-.5)*1.2,d=tr+.9*g.scale.x,X=x+Math.sin(an)*d,Z=z+Math.cos(an)*d;if(insideBy(X,Z,poly,.6)){mk={tree:o.tree,an,k:0};return [X,Z]}}return sp()},
       atGoal:()=>mk&&mk.rock?(mk.scr=Math.random()<.65,mk.side=Math.random()<.5?1:-1,mk.rub=5.5+Math.random()*1.5,mk.end=mk.rub+(mk.scr?6.1+Math.random():0),mk.end+7):want?-.05:mk?(mk.scr=Math.random()<.6,mk.side=Math.random()<.5?1:-1,mk.end=mk.scr?9.5+Math.random()*1.5:5.2,mk.end+.3):0,
       rise:()=>roll?roll.dur-roll.k+.4:0,
       extra:(g,t,dt,mode,a)=>{g.userData.mark=mk
         if(roll){if(!leopardRoll(g,dt,t,roll)){roll=null;rollN=100+Math.random()*120}return}
         rollN-=dt
         if(kind==='leopard'&&rollN<=0&&!mk&&mode==='look'&&g.userData.body.position.y<-.262&&!(a.gr>0)&&!a.yawning){const side=[1,-1].sort(()=>Math.random()-.5).find(room);if(side){roll={k:0,dur:8+Math.random()*5,side,n:2+Math.floor(Math.random()*2)};return}rollN=8}
         if(mk&&mk.end&&mode!=='walk'){if(!(mk.rock?rockMark:tigerMark)(g,dt,t,mk)){mk=null;if(shared.mark===hold)shared.mark=null}else if(g.userData.tailSeg)snowTail(g,t,a);return}gl(g,t,dt,mode,a)}}),life=catLife()
     const body=g.userData.body,legs=g.userData.legs,head=g.userData.head
     let mode=up?'rest':'ground',left=up?30+Math.random()*60:20+Math.random()*40,u=0,from=null,to=null,step=0,path=null
     if(up){g.position.y=sy;shared.on=hold}
     const jump=(A,Bp,dur)=>{from=A;to=Bp;u=0;hold.dur=dur;mode='air'}
     const lean=dt=>{const x=g.rotation.x,z=g.rotation.z,w=Math.min(1,dt*5);if(mode==='ground'||mode==='go')catGrade(g);else g.rotation.x=g.rotation.z=0;g.rotation.x=x+(g.rotation.x-x)*w;g.rotation.z=z+(g.rotation.z-z)*w}
     const live=(a,t,dt)=>{
       const p=g.position;left-=dt;if(mode!=='ground')away=true
       if(mode==='leap'){if(leap(a,t,dt)){mode='ground';leap=null;rockUse.by=null;rockUse.next=50+Math.random()*60;left=Math.max(left,15)}return}
       if(plan&&rockUse.by===hold&&mode==='ground')rockUse.by=null
       if(plan&&up)rockUse.next-=dt
       if(mode==='ground'&&plan&&rockUse.next<=0&&!rockUse.by&&!shared.mark&&!(mk&&mk.end)){rockUse.by=hold;via=null;mode='stalk'}
       if(mode==='ground'){ground(a,t,dt);if(left<=0&&!shared.on&&!(mk&&mk.end)&&!roll){mk=want=null;if(shared.mark===hold)shared.mark=null;shared.on=hold;via=null;mode='go'}else if(left<=0)left=20;return}
       if(mode==='go'||mode==='stalk'){const rock=mode==='stalk',end=rock?[plan.up[0],plan.up[2]]:[bx,bz];if(rocks.length&&(!via||Math.hypot(via[0]-p.x,via[1]-p.z)<.25))via=roundRocks(rocks,poly,p,end)||end;const to=via||end,dx=to[0]-p.x,dz=to[1]-p.z,d=Math.hypot(end[0]-p.x,end[1]-p.z),off=wrapA(Math.atan2(dx,dz)-g.rotation.y);g.rotation.y+=Math.max(-2*dt,Math.min(2*dt,off))
         if(d<.2&&rock){leap=boulderLeap(g,plan,life);mode='leap';return}
         if(d<.2){path=route;step=0;g.rotation.y=Math.atan2(path[0][0]-p.x,path[0][2]-p.z);mode='crouch';left=.8;return}
         const v=Math.min(Math.hypot(dx,dz),.8*dt)*Math.max(0,1-1.3*Math.abs(off));p.x+=Math.sin(g.rotation.y)*v;p.z+=Math.cos(g.rotation.y)*v;p.y=H(p.x,p.z);head.rotation.x*=.9;head.rotation.y*=.9;body.rotation.x*=.9;if(g.userData.tailSeg)snowTail(g,t,a)
         legs.forEach((l,i)=>l.rotation.x=.35*Math.sin(t*5+((i===0||i===3)?0:Math.PI)));body.position.y*=.9;return}
       if(mode==='crouch'){body.position.y=-.15*Math.min(1,(.8-left)*3);legs.forEach((l,i)=>l.rotation.x=i<2?-.4:.5);if(left<=0){const q=path[step];jump([p.x,p.y,p.z],q,.5+.06*Math.hypot(q[0]-p.x,q[1]-p.y,q[2]-p.z));hold.after=step<path.length-1?'crouch':path===route?'rest':'ground'}return}
       if(mode==='air'){u=Math.min(1,u+dt/hold.dur);const k=u,y=from[1]+(to[1]-from[1])*k+Math.sin(Math.PI*k)*1.2
         p.set(from[0]+(to[0]-from[0])*k,y,from[2]+(to[2]-from[2])*k);body.position.y=0
         body.rotation.x=hold.after==='rest'?-.5*Math.cos(Math.PI*k):.4*Math.sin(Math.PI*k);legs.forEach((l,i)=>l.rotation.x=i<2?-1.2:.9)
         if(u>=1){body.rotation.x=0;mode=hold.after;if(mode==='crouch'){step++;left=.6+Math.random()*.6;const q=path[step];g.rotation.y=Math.atan2(q[0]-p.x,q[2]-p.z);return}left=hold.after==='rest'?40+Math.random()*80:25+Math.random()*50;if(mode==='ground'){shared.on=null;p.y=H(p.x,p.z)}}
         return}
       if(mode==='rest'){life(g,t,dt,'look',a);g.userData.head.rotation.y=.7*Math.sin(t*.3+a.seed)
         if(left<=0){path=route.slice(0,-1).reverse().concat([[bx,H(bx,bz),bz]]);step=0;body.position.y=0;legs.forEach(l=>l.rotation.x=0);g.rotation.y=Math.atan2(path[0][0]-sx,path[0][2]-sz);mode='crouch';left=.4}}
     }
     return kind==='leopard'?(a,t,dt)=>{live(a,t,dt);lean(dt)}:live
   })
 }
}

// Polar Bear Plunge feeding time: every few minutes a keeper in zoo khakis walks out onto the far rocks (the side away from
// the visitor paths), tosses fish one at a time out into the pool in a high arc, each landing with a small splash, and the
// polar bear swims hard to the splash and dives for it; after the last fish the keeper walks back out of sight. Guesses:
// how often feedings happen (real ones are a few times a day; shortened), the keeper's spot and path, the fish count.
const KEEPERS=new Set()
function keeperModel(door){
 const g=group(scene,door[0],H(door[0],door[1]),door[1]);KEEPERS.add(g)
 B(g,'#c9b48a',0,1.05,0,.38,.55,.24,round);for(const s of [-1,1])L(g,'#6b5a44',[s*.1,.8,0],[s*.1,0,0],.09)
 B(g,'#e0b48f',0,1.52,0,.2,.22,.2,round);B(g,'#4a5a3a',0,1.66,0,.26,.06,.26,round)
 g.userData.arm=limb(g,.24,1.28,0,l=>{L(l,'#c9b48a',[0,0,0],[0,-.5,.05],.07);B(l,'#e0b48f',0,-.55,.06,.07,.07,.07,round)})
 g.userData.legs=[-1,1].map(s=>limb(g,s*.1,.8,0,l=>L(l,'#6b5a44',[0,0,0],[0,-.8,0],.09)));return g
}
// Gorilla scatter feed: every few minutes a keeper steps up on the far side of the gorilla habitat and lobs a few pieces
// of produce (greens, sweet potato, a melon half) out across the grass. Each gorilla ambles over to a piece, sits by it
// and eats it hand to mouth, then goes back to its day. Guesses: how often (real scatters are a few times a day;
// shortened), the produce, the keeper's spot.
function scatterFeed(poly,o={}){
 const food={pieces:[]},n=o.n||[5,7]
 let best=null,bd=-1;for(const [x,z] of poly){const d=nearest(x,z).d;if(d>bd){bd=d;best=[x,z]}}
 const c=poly.slice(0,-1).reduce((r,q,_,A)=>[r[0]+q[0]/A.length,r[1]+q[1]/A.length],[0,0]),ox=best[0]-c[0],oz=best[1]-c[1],ol=Math.hypot(ox,oz)||1
 const stand=[best[0]+ox/ol*1.2,best[1]+oz/ol*1.2],door=[best[0]+ox/ol*9,best[1]+oz/ol*9]
 const geo=new T.SphereGeometry(.13*(o.size||1),7,5),mats=(o.colors||['#6fa040','#c0703a','#e0c050','#8bbf5a']).map(c=>new T.MeshLambertMaterial({color:c}))
 food.take=(at)=>{let b=null,bd=1e9;for(const f of food.pieces)if(f.landed&&!f.by){const d=Math.hypot(f.x-at[0],f.z-at[1]);if(d<bd){bd=d;b=f}}return b}
 food.spot=(g,fallback)=>()=>{for(const q of food.pieces)if(q.by===g&&!(q.eat>0))q.by=null;const f=food.take([g.position.x,g.position.z]);if(f){f.by=g;const k=(o.face||.45)*g.scale.x/Math.max(.1,Math.hypot(g.position.x-f.x,g.position.z-f.z));return [f.x+(g.position.x-f.x)*k,f.z+(g.position.z-f.z)*k]}return fallback()}
 food.interrupt=g=>!food.pieces.some(f=>f.by===g)&&food.pieces.some(f=>f.landed&&!f.by)
 food.atGoal=(at,g)=>{const f=at&&food.pieces.find(f=>f.by===g&&!(f.eat>0)&&Math.hypot(f.x-at[0],f.z-at[1])<((o.face||.45)+.8)*g.scale.x);if(!f)return 0;f.eat=12+Math.random()*10;f.t0=f.eat;return f.eat}
 actor(()=>keeperModel(door),g=>{
   const arm=g.userData.arm,legs=g.userData.legs;let wait=40+Math.random()*40,mode='off',left=0,cnt=0,ph=0,fly=null,aimAt=null
   const walk=(tx,tz,dt)=>{const p=g.position,dx=tx-p.x,dz=tz-p.z,d=Math.hypot(dx,dz);g.rotation.y=Math.atan2(dx,dz);if(d<.1)return true
     const v=Math.min(d,1.2*dt);p.x+=dx/d*v;p.z+=dz/d*v;p.y=H(p.x,p.z);ph+=v/.7*Math.PI;legs.forEach((l,i)=>l.rotation.x=.4*Math.sin(ph+i*Math.PI));arm.rotation.x=-.3*Math.sin(ph);return false}
   return (a,t,dt)=>{
     for(let i=food.pieces.length-1;i>=0;i--){const f=food.pieces[i]
       const by=f.eat>0&&f.by,near=by&&Math.hypot(by.position.x-f.x,by.position.z-f.z)<((o.face||.45)+.8)*by.scale.x+.45
       // Left half eaten: after a few seconds anyone may finish it. Held for good, one piece stopped all later feeds.
       if(by&&!near&&(f.away=(f.away||0)+dt)>4){f.size=Math.max(.05,(f.size||1)*f.eat/f.t0);f.by=null;f.eat=0;f.away=0}
       else if(near){f.away=0;f.eat-=dt;const k=Math.max(.05,(f.size||1)*f.eat/f.t0);f.m.scale.setScalar(Math.min(1,k*1.5));if(f.eat<=0){f.m.removeFromParent();food.pieces.splice(i,1)}}
       else if(f.by&&!(f.eat>0)&&Math.random()<dt/40)f.by=null}
     if(mode==='off'){a.hidden=true;wait-=dt;if(wait<=0&&!food.pieces.length){mode='in';a.hidden=false;cnt=n[0]+Math.floor(Math.random()*(n[1]-n[0]+1))}return}
     if(mode==='in'){if(walk(...stand,dt)){mode='aim';left=1.2;legs.forEach(l=>l.rotation.x=0)}return}
     if(mode==='aim'){if(!aimAt){aimAt=[c[0],c[1]];for(let k=0;k<60;k++){const r=3+Math.random()*(o.reach||11),q=Math.random()*6.3,x=stand[0]+Math.sin(q)*r,z=stand[1]+Math.cos(q)*r;if(insideBy(x,z,poly,1.2)){aimAt=[x,z];break}}}
       left-=dt;g.rotation.y+=wrapA(Math.atan2(aimAt[0]-g.position.x,aimAt[1]-g.position.z)-g.rotation.y)*Math.min(1,dt*4);arm.rotation.x=-.5*Math.min(1,1.2-left)
       if(left<=0){const [tx,tz]=aimAt;aimAt=null
         const m=new T.Mesh(geo,mats[cnt%mats.length]);scene.add(m);fly={m,u:0,from:[g.position.x,g.position.y+1.7,g.position.z],to:[tx,H(tx,tz)+.1,tz]};mode='throw'}return}
     if(mode==='throw'){const f=fly;f.u=Math.min(1,f.u+dt/1.2);arm.rotation.x=-.5-2.3*Math.min(1,f.u*4)+2.6*Math.max(0,f.u-.25)
       f.m.position.set(f.from[0]+(f.to[0]-f.from[0])*f.u,f.from[1]+(f.to[1]-f.from[1])*f.u+Math.sin(Math.PI*f.u)*3,f.from[2]+(f.to[2]-f.from[2])*f.u);f.m.rotation.x+=dt*8
       if(f.u>=1){food.pieces.push({m:f.m,x:f.to[0],z:f.to[2],landed:true});cnt--;mode=cnt>0?'aim':'out';left=.8}return}
     if(mode==='out'){arm.rotation.x*=.95;if(walk(...door,dt)){mode='off';a.hidden=true;wait=200+Math.random()*160}}
   }})
 return food
}
function keeperFeed(poly,lvl,lure,o={}){
 const n=o.n||[3,5],gap=o.gap||[2,5],margin=o.margin||1.5
 let best=null,bd=-1;for(const [x,z] of poly){const d=nearest(x,z).d;if(d>bd){bd=d;best=[x,z]}}
 const c=poly.slice(0,-1).reduce((r,q,_,A)=>[r[0]+q[0]/A.length,r[1]+q[1]/A.length],[0,0]),ox=best[0]-c[0],oz=best[1]-c[1],ol=Math.hypot(ox,oz)||1
 const stand=[best[0]+ox/ol*1.4,best[1]+oz/ol*1.4],door=[best[0]+ox/ol*9,best[1]+oz/ol*9]
 const fish=new T.Mesh(new T.SphereGeometry(.12,6,4),new T.MeshLambertMaterial({color:o.food||'#b9c3c6'}));if(o.big)fish.scale.setScalar(o.big);else fish.scale.set(1,.5,2.4);fish.visible=false
 const ring=new T.Mesh(new T.RingGeometry(.3,.45,16),new T.MeshBasicMaterial({color:'#ffffff',transparent:true,opacity:0,depthWrite:false}));ring.rotation.x=-Math.PI/2;ring.visible=false
 actor(()=>keeperModel(door),g=>{
   g.add(fish,ring);const W=(x,y,z,m)=>{m.position.copy(g.worldToLocal(new V(x,y,z)))}
   let wait=20+Math.random()*30,mode='off',left=0,fishLeft=0,u=0,from=null,to=null,ph=0
   const arm=g.userData.arm,legs=g.userData.legs
   const walk=(tx,tz,dt)=>{const p=g.position,dx=tx-p.x,dz=tz-p.z,d=Math.hypot(dx,dz);g.rotation.y=Math.atan2(dx,dz);if(d<.1)return true
     const v=Math.min(d,1.2*dt);p.x+=dx/d*v;p.z+=dz/d*v;p.y=H(p.x,p.z);ph+=v/.7*Math.PI;legs.forEach((l,i)=>l.rotation.x=.4*Math.sin(ph+i*Math.PI));arm.rotation.x=-.3*Math.sin(ph);return false}
   return (a,t,dt)=>{
     if(mode==='off'){a.hidden=true;wait-=dt;if(wait<=0){mode='in';a.hidden=false;fishLeft=n[0]+Math.floor(Math.random()*(n[1]-n[0]+1))}return}
     if(mode==='in'){if(walk(...stand,dt)){mode='aim';left=2;legs.forEach(l=>l.rotation.x=0);g.rotation.y=Math.atan2(c[0]-stand[0],c[1]-stand[1])}return}
     if(mode==='aim'){left-=dt;arm.rotation.x=-.5*Math.min(1,(2-left));if(left<=0&&!lure.on){mode='throw';u=0
         let tx=c[0],tz=c[1];for(let k=0;k<20;k++){const x=c[0]+(Math.random()-.5)*10,z=c[1]+(Math.random()-.5)*10;if(insideBy(x,z,poly,margin)){tx=x;tz=z;break}}
         from=[g.position.x,g.position.y+1.6,g.position.z];to=[tx,lvl,tz];fish.visible=true}return}
     if(mode==='throw'){u=Math.min(1,u+dt/1.1);arm.rotation.x=-.5-2.3*Math.min(1,u*4)+2.6*Math.max(0,u-.25)
       W(from[0]+(to[0]-from[0])*u,from[1]+(to[1]-from[1])*u+Math.sin(Math.PI*u)*(o.arc||3),from[2]+(to[2]-from[2])*u,fish);fish.rotation.y+=dt*9
       if(u>=1){fish.visible=!!o.big;if(o.big)W(to[0],lvl+.05,to[2],fish);ring.visible=true;W(to[0],lvl+.03,to[2],ring);ring.userData.k=1;lure.x=to[0];lure.z=to[2];lure.on=true;lure.eaten=false;mode='watch';left=o.big?28:14}return}
     if(mode==='watch'){left-=dt;arm.rotation.x*=.95;g.rotation.y+=wrapA(Math.atan2(lure.x-g.position.x,lure.z-g.position.z)-g.rotation.y)*Math.min(1,dt*2)
       if(o.big&&fish.visible)fish.position.y+=.02*Math.sin(t*2)*dt
       if(lure.eaten||left<=0){fish.visible=false;lure.on=false;fishLeft--;if(fishLeft>0){mode='aim';left=gap[0]+Math.random()*(gap[1]-gap[0])}else mode='out'}}
     if(ring.visible){ring.userData.k-=dt*.7;const k=Math.max(0,ring.userData.k);ring.material.opacity=k*.6;const r=1+(1-k)*3;ring.scale.set(r,r,1);if(k<=0)ring.visible=false}
     if(mode==='out'){if(walk(...door,dt)){mode='off';a.hidden=true;wait=180+Math.random()*180}}
   }})
}

// Sun Bear Forest: the two Malayan sun bears, the most tree-loving of all bears. They shuffle about the forest floor with
// heads down, sniffing and digging, and now and then one walks to the climbing frame, hugs the trunk and shins up it with
// both arms reaching in turn, steps onto the platform and lounges there with a leg hanging over, looking about, before
// climbing back down head-up. Guesses: the habitat's extent (from the planted area), climb speed, how often they go up.
// Sun bears forage with claws and tongue. San Diego Zoo's sun bear page: "The sun bear's especially long tongue is
// perfectly suited for getting at honey and insects inside trees and other tight places", and its "front paws and long
// claws rip open trees in search of insects or sap" (claws about 10 cm). Perth Zoo: the tongue "can protrude up to
// 25 cm". So at about half its nose-down stops a sun bear rakes at the ground with its forepaws in turn for a few seconds,
// then pushes its muzzle in and flicks its long pink tongue in and out, raking and licking by turns. Estimates: how often,
// the timings (rake ~3 s, lick ~4 s, ~3 licks a second), the tongue's colour, and foraging the ground (no log modelled).
let sunTongueMat=null
function sunBearForage(g,t,dt,mode,a){const u=g.userData,[fl,fr]=u.legs
 if(!u.tg){sunTongueMat=sunTongueMat||new T.MeshLambertMaterial({color:'#c07282'});const geo=new T.BoxGeometry(.075,.025,.45);geo.translate(0,0,.225)
   u.tg=new T.Mesh(geo,sunTongueMat);u.tg.position.set(0,-.09,.34);u.tg.rotation.x=.35;u.tg.scale.z=.01;u.tg.visible=false;u.head.add(u.tg)}
 if(mode!==a.sfm){a.sfm=mode;a.sfo=mode==='graze'&&Math.random()<.5;a.sfk=0;if(a.sfr){fl.rotation.x=fr.rotation.x=0;a.sfr=0}}
 if(!a.sfo){u.tg.visible=false;return}
 a.sfk=(a.sfk+dt)%7;const rake=a.sfk<3
 if(rake){a.sfr=1;fl.rotation.x=-.5+.55*Math.sin(t*8);fr.rotation.x=-.5-.55*Math.sin(t*8);u.tg.visible=false}
 else{if(a.sfr){fl.rotation.x=fr.rotation.x=0;a.sfr=0}const f=Math.max(0,Math.sin(t*19));u.tg.visible=f>.05;u.tg.scale.z=Math.max(.01,f);u.head.rotation.x+=.05*f}}
// From the trunk onto a platform and back. The climber swings round the trunk, pulls itself over the edge and levels out.
// It leaves tail first the same way, turning to line up before it backs off. Used by the bears, monkeys and bonobos.
// a: place on the trunk, b: place on the platform, bow: how far round it swings, yaw: heading on the trunk.
function overEdge(a,b,yaw,lean,dur,bow,out){const dx=b[0]-a[0],dz=b[2]-a[2],d=Math.hypot(dx,dz)||1
 return {k:0,a,b,c:[a[0]+dx*.45-dz/d*bow,a[2]+dz*.45+dx/d*bow],yaw,lean,dur,out,by:null}}
function climbOver(g,m,t,dt,pace){
 const u=g.userData,p=g.position,body=u.body,e=Math.min(1,dt*6),{a,b,c}=m
 const head=f=>Math.atan2((1-f)*(c[0]-a[0])+f*(b[0]-c[0]),(1-f)*(c[1]-a[2])+f*(b[2]-c[1]))
 const turn=(to,v)=>{const off=wrapA(to-g.rotation.y);g.rotation.y+=Math.max(-v*dt,Math.min(v*dt,off));return Math.abs(off)}
 u.legs.forEach((l,i)=>l.rotation.x+=(.38*Math.sin(t*pace+((i===0||i===3)?0:Math.PI))-l.rotation.x)*e)
 u.head.rotation.x*=1-e;u.head.rotation.y*=1-e;u.over=1
 if(u.standY!==undefined)body.position.y+=(u.standY-body.position.y)*e
 if(m.out&&m.k===0){body.rotation.x*=1-e;if(turn(head(1),1.7)>.06||Math.abs(body.rotation.x)>.05)return false}
 m.k=Math.min(1,m.k+dt/m.dur)
 const q=m.out?1-m.k:m.k,f=q*q*(3-2*q),w=1-f,y=Math.min(1,f*2.4)
 p.set(w*w*a[0]+2*w*f*c[0]+f*f*b[0],a[1]+(b[1]-a[1])*y*y*(3-2*y),w*w*a[2]+2*w*f*c[1]+f*f*b[2])
 body.rotation.x+=(m.lean*Math.max(0,1-f*1.7)-body.rotation.x)*Math.min(1,dt*9)
 const on=Math.min(1,f*2.5);turn(m.yaw+wrapA(head(f)-m.yaw)*on,4)
 if(m.k<1)return false
 u.over=0;return true
}
// Settle onto all fours at the foot of the trunk. Returns true when done.
function climbDown(g,base,dt){const u=g.userData,e=Math.min(1,dt*7);u.body.rotation.x*=1-e;u.legs.forEach(l=>l.rotation.x*=1-e);g.position.y+=(base-g.position.y)*e
 if(Math.abs(u.body.rotation.x)>.03)return false
 u.body.rotation.x=0;g.position.y=base;return true}
function sunBears(plat,inH){
 const [px,py,pz,poleX]=plat,poly=[[-57,144],[-21,144],[-21,166],[-36,166],[-36,169.8],[-43,169.8],[-43,166],[-57,166],[-57,144]],pole=[poleX-.35,pz],base=H(...pole)
 const shared={on:false}
 // Start on the ledge between the stream and the glass, then let
 // the regular foraging and climbing controller take over.
 const starts=[[-39.6,168.7,1.12]]
 for(let i=0;i<200&&starts.length<2;i++){const x=-56+Math.random()*34,z=145+Math.random()*20;if(inH(x,z))starts.push([x,z])}
 for(const [x,z,yaw] of starts){
   const hold={},a=actor(()=>bearActor(x,z,yaw??Math.random()*6.3,false,true),g=>{
     const o=bearRoam(true);o.spot=null;delete o.spot;o.speed=.6;o.pause=[5,15];{const ex=o.extra;o.extra=(g,t,dt,mode,a)=>{if(ex)ex(g,t,dt,mode,a);sunBearForage(g,t,dt,mode,a)}}
     const ground=roamer(g,poly,o),body=g.userData.body,[fl,fr,bl,br]=g.userData.legs,head=g.userData.head
     let mode='ground',left=20+Math.random()*40,h=0,over=null,look=0
     return (a,t,dt)=>{
       const p=g.position;left-=dt
       if(mode==='ground'){ground(a,t,dt);if(left<=0){if(shared.on)left=20;else if(Math.abs(body.rotation.x)>.03||Math.abs(body.position.y-.45)>.03)left=.3;else{shared.on=true;mode='go'}}return}
       if(mode==='go'){const dx=pole[0]-p.x,dz=pole[1]-p.z,d=Math.hypot(dx,dz),off=wrapA(Math.atan2(dx,dz)-g.rotation.y);g.rotation.y+=Math.max(-1.5*dt,Math.min(1.5*dt,off))
         if(d<.15){const o=wrapA(Math.PI/2-g.rotation.y);g.rotation.y+=Math.max(-1.5*dt,Math.min(1.5*dt,o))-Math.max(-1.5*dt,Math.min(1.5*dt,off));if(Math.abs(o)<.04){mode='up';h=0}return}
         const v=Math.min(d,.6*dt);p.x+=Math.sin(g.rotation.y)*v;p.z+=Math.cos(g.rotation.y)*v;p.y=H(p.x,p.z)
         const ph=t*4.5;[fl,fr,bl,br].forEach((l,i)=>l.rotation.x=.4*Math.sin(ph+((i===0||i===1)?0:Math.PI)+(i%2)*.4));return}
       if(mode==='up'||mode==='down'){const top=py-base-.1;h+=(mode==='up'?1:-1)*.35*dt
         body.rotation.x+=(-1.4-body.rotation.x)*Math.min(1,dt*4);const ph=h/.3*Math.PI
         fl.rotation.x=1.6+.5*Math.sin(ph);fr.rotation.x=1.6-.5*Math.sin(ph);bl.rotation.x=br.rotation.x=.5+.3*Math.sin(ph+1)
         p.x+=(pole[0]-p.x)*Math.min(1,dt*5);p.z+=(pole[1]-p.z)*Math.min(1,dt*5);p.y=base+Math.max(0,h)-.2*Math.min(1,Math.max(0,h)*2)
         if(mode==='up'&&h>=top){mode='over';over=overEdge([pole[0],p.y,pole[1]],[px,py,pz],Math.PI/2,-1.4,3.4,1.15,false)}
         if(mode==='down'&&h<=0)mode='land'
         return}
       if(mode==='land'){if(climbDown(g,base,dt)){mode='ground';left=40+Math.random()*60;shared.on=false}return}
       if(mode==='over'){g.userData.standY=.45;if(climbOver(g,over,t,dt,5)){if(over.out){mode='down';h=py-base-.1}else{mode='top';left=30+Math.random()*60;look=g.rotation.y+(Math.random()-.5)*2.4}}return}
       if(mode==='top'){{const e=Math.min(1,dt*2.5),to=(o,k,v)=>o[k]+=(v-o[k])*e;to(body.position,'y',.27);to(body.rotation,'x',0);to(fl.rotation,'x',-1.3);to(fr.rotation,'x',-1.3);to(bl.rotation,'x',-1.2);to(br.rotation,'x',.4+.1*Math.sin(t*.8))
         to(head.rotation,'y',.8*Math.sin(t*.3+a.seed));to(head.rotation,'x',.1)}
         const o=wrapA(look-g.rotation.y);g.rotation.y+=Math.max(-.6*dt,Math.min(.6*dt,o))
         if(left<=0){mode='over';over=overEdge([pole[0],py-.3,pole[1]],[px,py,pz],Math.PI/2,-1.4,3.8,1.15,true)}}
     }
   })
 }
}

// Sun Bear Forest's lion-tailed macaques: a little troop of black monkeys with grey manes and tufted tails. They forage
// on all fours across the forest floor, heads turning, tails curving behind; now and then one bounds to a climbing frame,
// goes up the trunk hand over hand much faster than the bears, sits on its platform to look about and groom, then climbs
// down. One monkey per platform. Guesses: troop size (3), how often they climb, climb speed (about 1 m/s).
// Keep each leg on its existing swing pivot, with elbows behind the shoulder
// and hind knees forward. Both hands and feet touch the same ground plane.
function monkeyLeg(p,c,len,front,hand='#43342f',toe='#362925'){
 const knee=[0,-len*.5,(front?-.14:.18)*len],w=len*(front?.1:.13)
 B(p,c,0,-len*.195,knee[2]*.4,w*1.42,len*.36,w*1.55)
 L(p,c,[0,0,0],knee,w);B(p,c,...knee,w*1.06)
 L(p,c,knee,[0,-len*.91,.01],w*.74)
 B(p,hand,0,-len*.92,.03,w*.86,len*.08,len*.175)
 for(let i=-1;i<=1;i++)B(p,toe,i*w*.46,-len*.955,.03+len*.142,w*.23,len*.045,len*.095)
}
function macaqueActor(x,z,a,k='#1d1b1a',face='#b9b4aa',tl=.42){
 const g=group(scene,x,H(x,z),z,a),swamp=tl>.5
 const body=g.userData.body=limb(g,0,.3,-.12,b=>{
   B(b,k,0,.028,.125,.128,.135,.29,round)
   if(swamp)B(b,'#b0a68c',0,-.034,.164,.103,.093,.238,round)
 })
 g.userData.head=limb(body,0,.1,.33,h=>{B(h,face,0,0,0,swamp?.096:.126,swamp?.096:.121,.095,round)
   B(h,swamp?'#554337':k,0,0,.07,.078,.08,.06,round)
   if(!swamp)for(let i=0;i<11;i++){
     const phi=i*tau/11
     B(h,i%2?'#bdb7ab':'#afaa9e',.096*C(phi),.098*S(phi),.017,.045,.036,.051).rotation.z=phi-pi*.5
   }
   if(swamp)B(h,'#ddd6be',0,-.045,.087,.063,.035,.043)
   B(h,'#403631',0,-.034,.12,.044,.035,.044)
   for(const sign of [-1,1]){B(h,'#71564b',sign*(swamp?.094:.11),.006,.042,.024,.034,.021);B(h,'#bc8b58',sign*.032,.019,.123,.012);B(h,'#131110',sign*.032,.019,.131,.008)}})
 const front=[-1,1].map(s=>limb(body,s*.07,0,.26,p=>monkeyLeg(p,k,.3,true)))
 const back=[-1,1].map(s=>limb(g,s*.07,.3,-.12,p=>monkeyLeg(p,k,.3,false)))
 g.userData.legs=[front[0],front[1],back[0],back[1]]
 g.userData.tail=limb(body,0,.03,-.02,p=>{const pt=t=>[0,tl*(.135*S(pi*t)-.23*t*t),-t*tl]
   for(let i=0;i<9;i++)L(p,k,pt(i/9),pt((i+1)/9),.023-.001*i)
   if(!swamp)B(p,'#322d2a',...pt(1),.037,.039,.062,round).rotation.x=-.56})
 // Cheek pouches, tucked inside the face until they fill, and the morsel in each hand.
 g.userData.pouch=[-1,1].map(s=>{const m=new T.Mesh(new T.SphereGeometry(1,10,8),new T.MeshLambertMaterial({color:swamp?'#5f4a3d':'#2c2522'}));m.position.set(s*.05,-.045,.035);m.scale.setScalar(.02);m.userData.s=s;g.userData.head.add(m);return m})
 g.userData.morsel=front.map(l=>{const m=new T.Mesh(new T.SphereGeometry(.019,7,5),new T.MeshLambertMaterial({color:'#c77a2e'}));m.position.set(0,-.283,.05);m.visible=false;l.add(m);return m})
 g.userData.species=swamp?"Allen's swamp monkey":'lion-tailed macaque'
 return g
}
// The vervet monkeys of Africa Rocks: olive-grey, white below, a black face in a white ring, black hands, feet and tail
// tip. Size 1 is a rig 0.65 m long, so a male is about .78 and a female .7. Sources: habitats/vervet.md.
function vervetActor(x,z,a,size=.78){
 const g=group(scene,x,H(x,z),z,a),c='#8c8761',leg='#8b877a',white='#ece6d6',black='#1c1a19'
 g.scale.setScalar(size)
 const body=g.userData.body=limb(g,0,.3,-.12,b=>{B(b,c,0,.028,.125,.118,.13,.28,round);B(b,white,0,-.036,.155,.097,.088,.235,round)})
 g.userData.head=limb(body,0,.1,.33,h=>{
   B(h,c,0,.022,-.012,.084,.084,.088,round);B(h,white,0,-.008,.03,.104,.078,.045,round);B(h,white,0,.05,.062,.066,.018,.026,round)
   B(h,black,0,-.006,.06,.058,.064,.05,round);B(h,black,0,-.036,.108,.037,.032,.044,round)
   for(const s of [-1,1]){B(h,black,s*.094,.016,.008,.017,.026,.018,round);B(h,'#8b5b34',s*.026,.014,.104,.0105);B(h,'#0c0b0a',s*.026,.014,.1105,.007)}})
 const front=[-1,1].map(s=>limb(body,s*.068,0,.26,p=>monkeyLeg(p,leg,.3,true,black,black)))
 const back=[-1,1].map(s=>limb(g,s*.068,.3,-.12,p=>monkeyLeg(p,leg,.3,false,black,black)))
 g.userData.legs=[...front,...back]
 g.userData.tail=limb(body,0,.03,-.02,p=>{const tl=.86,pt=t=>[0,tl*(.135*S(Math.PI*t)-.23*t*t),-t*tl]
   for(let i=0;i<4;i++)L(p,leg,pt(i/10),pt((i+1)/10),.021-.0009*i)
   // The long end bends, so it can lie along the ground or hang from a seat.
   const [,ky,kz]=pt(.4);g.userData.tip=limb(p,0,ky,kz,q=>{for(let i=4;i<10;i++){const a=pt(i/10),b=pt((i+1)/10);L(q,i>7?black:leg,[0,a[1]-ky,a[2]-kz],[0,b[1]-ky,b[2]-kz],.021-.0009*i)}})})
 g.userData.pouch=[-1,1].map(s=>{const m=new T.Mesh(new T.SphereGeometry(1,10,8),new T.MeshLambertMaterial({color:'#cfc8b8'}));m.position.set(s*.05,-.045,.035);m.scale.setScalar(.02);m.userData.s=s;g.userData.head.add(m);return m})
 g.userData.morsel=front.map(l=>{const m=new T.Mesh(new T.SphereGeometry(.019,7,5),new T.MeshLambertMaterial({color:'#c77a2e'}));m.position.set(0,-.283,.05);m.visible=false;l.add(m);return m})
 g.userData.species='vervet monkey'
 return g
}
// Old World monkeys stuff their cheek pouches as they forage and chew the food later, somewhere safe. Sources and guesses
// are in habitats/lion-tailed-macaque.md. F = {full: 0 to 1, k: seconds into a mouthful or -1, arm, wait}.
const MONKEY_BITE=1.9
function monkeyCheeks(g,F,chew){
 g.userData.pouch.forEach((m,i)=>{const f=Math.max(0,Math.min(1,F.full*2-(i===F.first?0:1))),s=f*f*(3-2*f),b=1+.09*Math.sin(chew*8.5)*(chew?1:0)*s
   m.position.set(m.userData.s*(.03+.036*s),-.035-.02*s,.066+.006*s);m.scale.set(.015+.031*s*b,.015+.033*s,.015+.035*s*b)})
}
// One mouthful: the hand goes to the ground, closes on something, and pushes it into a cheek.
function monkeyForage(g,F,dt){
 const u=g.userData,l=u.legs[F.arm],m=u.morsel[F.arm],k=F.k+=dt,sm=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)}
 const down=sm(k/.35)*(1-sm((k-.75)/.35)),up=sm((k-.75)/.4)*(1-sm((k-1.5)/.4)),s=F.arm?1:-1
 l.rotation.x=-.34*down-(1.7+.09*Math.sin(Math.max(0,k-1.15)*20)*(k<1.5?1:0))*up;l.rotation.z=-s*.24*up;l.scale.y=1-.37*up // the elbow bends
 u.head.rotation.x=.42*down+.3*up;u.head.rotation.y+=(s*(.12*down-.16*up)-u.head.rotation.y)*Math.min(1,dt*8)
 m.visible=k>.6&&k<1.36
 if(k>1.2&&!F.in){F.in=1;F.add=.17}
 if(F.add>0){const q=Math.min(F.add,dt*.35);F.add-=q;F.full=Math.min(1,F.full+q)}
 if(k>=MONKEY_BITE){F.k=-1;F.in=0;l.rotation.x=l.rotation.z=u.head.rotation.x=0;l.scale.y=1;return false}
 return true
}
// Grooming each other (San Diego Zoo Animals & Plants "Monkey", read 2026-12-17: "To keep family bonds, monkeys engage in
// daily mutual grooming"; "Monkeys express affection and make peace with others by grooming each other"). Now and then on
// the ground one monkey goes to a resting troop-mate, sits close behind it and picks through the fur of its back and
// shoulders with both hands in turn, head bent to look; the other sits still with its head lowered. After 20-40 s they
// part. Estimates: how often (each monkey tries every 1-3 minutes), how long, the poses; no turn-taking.
function monkeyGroomPair(m,t,dt){const g=m.g,G=m.gr,o=G.o.g,p=g.position,body=g.userData.body,head=g.userData.head,[fl,fr,bl,br]=g.userData.legs,e=Math.min(1,dt*3)
 if(G.lead){const q=o.position,bk=o.rotation.y,tx=q.x-Math.sin(bk)*.42*g.scale.y,tz=q.z-Math.cos(bk)*.42*g.scale.y,dx=tx-p.x,dz=tz-p.z,d=Math.hypot(dx,dz)
   if(!G.on){const o=wrapA(Math.atan2(dx,dz)-g.rotation.y);g.rotation.y+=Math.max(-5*dt,Math.min(5*dt,o));const v=Math.min(d,.7*dt);if(d>1e-3){p.x+=dx/d*v;p.z+=dz/d*v}p.y=(m.floor||H)(p.x,p.z)
     const ph=t*8;fl.rotation.x=fr.rotation.x=.5*Math.sin(ph);bl.rotation.x=br.rotation.x=-.5*Math.sin(ph);if(d<.03||(G.go-=dt)<0)G.on=1;return}
   g.rotation.y+=Math.max(-5*dt,Math.min(5*dt,wrapA(bk-g.rotation.y)*Math.min(1,dt*20)))}
 if(!G.on)return
 // Both stand up again before they go their ways.
 if(G.out){G.w-=dt*2.2;const w=Math.max(0,G.w);p.y=(m.floor||H)(p.x,p.z)-.2*w*g.scale.y;for(const l of g.userData.legs)l.rotation.x*=1-Math.min(1,dt*7);body.rotation.x*=1-Math.min(1,dt*7);head.rotation.x*=1-e;head.rotation.y*=1-e
   if(w===0&&Math.abs(body.rotation.x)<.03){m.gr=null;body.rotation.x=0}return}
 G.k+=dt;G.w=Math.min(1,(G.w||0)+dt*1.5);p.y=(m.floor||H)(p.x,p.z)-.2*G.w*g.scale.y;body.rotation.x+=((G.lead?-.85:-.75)-body.rotation.x)*e;bl.rotation.x+=(-1.3-bl.rotation.x)*e;br.rotation.x=bl.rotation.x
 if(G.lead){const c=Math.sin(t*5);fl.rotation.x+=(-.7+.3*c-fl.rotation.x)*e;fr.rotation.x+=(-.7-.3*c-fr.rotation.x)*e;head.rotation.x+=(.55-head.rotation.x)*e;head.rotation.y=.25*Math.sin(t*.7);g.userData.grooming=1}
 else{fl.rotation.x+=(.75-fl.rotation.x)*e;fr.rotation.x=fl.rotation.x;head.rotation.x+=(.6-head.rotation.x)*e;head.rotation.y*=.95;g.userData.groomed=1}
 g.userData.tail.rotation.x=-.6
 if(G.k>=G.dur){G.out=1;g.userData.grooming=g.userData.groomed=0}}
// A monkey stands still and watches an otter come up, then lowers its face to the otter's nose and reaches out a hand.
// me.meet = {at:[x,z] of the otter, k: how close to touching, 0 to 1, done}. Sources: habitats/swamp-monkeys-otters.md.
function monkeyMeet(me,t,dt){const g=me.g,m=me.meet,u=g.userData,p=g.position,[fl,fr,bl,br]=u.legs,e=Math.min(1,dt*4)
 const off=wrapA(Math.atan2(m.at[0]-p.x,m.at[1]-p.z)-g.rotation.y),turn=Math.max(-1.8*dt,Math.min(1.8*dt,off)),step=Math.abs(off)>.12?.3*Math.sin(t*9):0
 g.rotation.y+=turn;p.y=(me.floor||H)(p.x,p.z);const k=m.done?0:m.k
 bl.rotation.x+=(step-bl.rotation.x)*e;br.rotation.x+=(-step-br.rotation.x)*e;fr.rotation.x+=(step-fr.rotation.x)*e
 fl.rotation.x+=(-step-(1.15+.12*Math.sin(t*2.3))*k-fl.rotation.x)*e
 u.body.rotation.x+=(.07*k-u.body.rotation.x)*e;u.head.rotation.x+=(.18+.2*k+.05*Math.sin(t*3.1)*k-u.head.rotation.x)*e;u.head.rotation.y+=(Math.max(-.9,Math.min(.9,off))-u.head.rotation.y)*e
 u.tail.rotation.x=.2*Math.sin(t*1.3);u.gm='look'
 if(m.done&&Math.abs(fl.rotation.x)<.04){me.meet=null;u.body.rotation.x=0;for(const l of u.legs)l.rotation.x=0}}
function macaqueTroop(plats,inH,o={}){
 const poly=o.poly||[[-57,144],[-21,144],[-21,166],[-57,166],[-57,144]],busy=new Set(),troop=[],floor=o.floor||H
 if(o.share)o.share.troop=troop
 const look=(g,t,dt,mode,a)=>{const F=g.userData.food;g.userData.gm=mode;g.userData.tail.rotation.x=.25*Math.sin(t*1.3+a.seed)
   if(F.k>=0){monkeyForage(g,F,dt);if(F.k<0){F.run--;F.wait=.15}return}
   F.wait-=dt;if(mode==='walk')F.run=null;else F.run??=2+Math.floor(Math.random()*4)
   if(mode!=='walk'&&F.run>0&&F.wait<=0&&F.full<.99&&Math.abs(g.userData.legs[0].rotation.x)+Math.abs(g.userData.legs[1].rotation.x)<.03&&floor(g.position.x,g.position.z)===H(g.position.x,g.position.z)){F.k=0;F.arm=Math.random()<.5?0:1}
   if(mode!=='walk')g.userData.head.rotation.y+=(.7*Math.sin(t*.6+a.seed)-g.userData.head.rotation.y)*Math.min(1,dt*4)}
 const xs=poly.map(q=>q[0]),zs=poly.map(q=>q[1]),x0=Math.min(...xs),z0=Math.min(...zs),dx0=Math.max(...xs)-x0,dz0=Math.max(...zs)-z0
 const starts=[];for(let i=0;i<300&&starts.length<(o.n||3);i++){const x=x0+Math.random()*dx0,z=z0+Math.random()*dz0;if(inH(x,z))starts.push([x,z])}
 for(const [x,z] of starts)actor(()=>(o.build||macaqueActor)(x,z,Math.random()*6.3),g=>{
   const F=g.userData.food={full:Math.random()*.4,k:-1,arm:0,first:Math.random()<.5?0:1,wait:1}
   const ground=roamer(g,poly,{speed:.7,leg:.3,swing:.5,bob:.02,turn:2.5,pause:[3,9],space:.8,extra:look,spot:o.spot,ground:o.floor,rise:()=>F.k>=0?MONKEY_BITE-F.k+.02+(F.full<.85?(F.run-1)*(MONKEY_BITE+.17):0):0})
   const u=g.userData,body=g.userData.body,head=g.userData.head,[fl,fr,bl,br]=g.userData.legs
   let mode='ground',left=10+Math.random()*30,h=0,pl=null,base=0,over=null,aim=0
   const me={g,floor,gr:null,gn:15+Math.random()*30,get mode(){return mode}};troop.push(me)
   const drop=()=>{F.k=-1;F.in=0;F.wait=2;g.userData.morsel.forEach(m=>m.visible=false);fl.rotation.z=fr.rotation.z=0;fl.scale.y=fr.scale.y=1}
   // Up a thin pole it goes straight over the top; round a trunk it swings wide.
   const bow=o.perch?.04:.85
   // A long tail lies behind a monkey sitting on the ground and hangs over the edge of a seat.
   const tail=dt=>{const T=u.tailAt||(u.tailAt=[0,0]),top=mode==='top'?me.sit||0:0,gr=me.gr&&me.gr.w||0,q=Math.min(1,dt*5),b=body.rotation.x
     T[0]+=((top?-b*top+.12:gr?(-b+.13)*gr:mode==='ground'?.16*Math.sin(a0.t*1.3+a0.seed):0)-T[0])*q;T[1]+=((top?-1.25*top:0)-T[1])*q
     u.tail.rotation.x=T[0];u.tip.rotation.x=T[1]},a0={t:0,seed:0}
   const act=(a,t,dt)=>{
     const p=g.position;left-=dt;monkeyCheeks(g,F,mode==='top'&&F.full>.02?t:0)
     if((me.meet||me.gr)&&F.k>=0)drop()
     if(me.meet){monkeyMeet(me,t,dt);return}
     if(me.gr){monkeyGroomPair(me,t,dt);if(me.gr&&!me.gr.lead&&!me.gr.on&&me.gr.o.gr!==me.gr.mate)me.gr=null;return}
     if(mode==='ground'&&F.k<0&&(me.gn-=dt)<=0){me.gn=8+Math.random()*12
       const f=troop.filter(q=>q!==me&&!q.gr&&!q.meet&&!(q.g.userData.food.k>=0)&&q.mode==='ground'&&q.g.userData.gm&&q.g.position.distanceTo(p)<12&&(!o.perch||insideBy(q.g.position.x-Math.sin(q.g.rotation.y)*.42*g.scale.y,q.g.position.z-Math.cos(q.g.rotation.y)*.42*g.scale.y,poly,.25))&&[q.g.position,p].every(v=>floor(v.x,v.z)===H(v.x,v.z)))[0]
       if(f){me.gn=60+Math.random()*120;const dur=20+Math.random()*20,A={lead:1,o:f,on:0,k:0,dur,go:15},Bq={lead:0,o:me,on:0,k:0,dur,mate:A};A.mate=Bq;me.gr=A;f.gr=Bq
         Object.defineProperty(Bq,'on',{get:()=>A.on});return}}
     if(mode==='ground'){ground(a,t,dt);if(left<=0&&F.k<0&&(F.full>.7||left<-50)){pl=plats.find(q=>!busy.has(q))||null;if(pl){busy.add(pl);mode='go'}else left=15}return}
     const pole=[pl[3]-.18,pl[4]??pl[2]]
     if(mode==='go'){const dx=pole[0]-p.x,dz=pole[1]-p.z,d=Math.hypot(dx,dz),off=wrapA(Math.atan2(dx,dz)-g.rotation.y);g.rotation.y+=Math.max(-4*dt,Math.min(4*dt,off))
       if(d<.1){const o=wrapA(Math.PI/2-g.rotation.y);g.rotation.y+=Math.max(-4*dt,Math.min(4*dt,o))-Math.max(-4*dt,Math.min(4*dt,off));if(Math.abs(o)<.07){mode='up';h=0;base=H(...pole)}return}
       const v=Math.min(d,1.6*dt)*(o.perch?Math.max(0,Math.cos(off))**2:1);p.x+=Math.sin(g.rotation.y)*v;p.z+=Math.cos(g.rotation.y)*v;p.y=floor(p.x,p.z)
       const ph=t*11;fl.rotation.x=fr.rotation.x=.6*Math.sin(ph);bl.rotation.x=br.rotation.x=-.6*Math.sin(ph);body.position.y=.3+.03*Math.abs(Math.sin(ph));look(g,t,dt,'walk',a);return}
     if(mode==='up'||mode==='down'){const top=pl[1]-base-.05;h+=(mode==='up'?1.1:-.9)*dt
       body.rotation.x+=(-1.45-body.rotation.x)*Math.min(1,dt*6);const ph=h/.18*Math.PI
       fl.rotation.x=2.6+.5*Math.sin(ph);fr.rotation.x=2.6-.5*Math.sin(ph);bl.rotation.x=.9+.4*Math.sin(ph+1);br.rotation.x=.9-.4*Math.sin(ph+1)
       p.x+=(pole[0]-p.x)*Math.min(1,dt*8);p.z+=(pole[1]-p.z)*Math.min(1,dt*8);p.y=base+Math.max(0,h)-.15*g.scale.y*Math.min(1,Math.max(0,h)*2)
       if(mode==='up'&&h>=top){mode='over';over=overEdge([pole[0],p.y,pole[1]],[pl[0],pl[1],pl[2]],Math.PI/2,-1.45,1.3,bow,false)}
       if(mode==='down'&&h<=0)mode='land'
       return}
     if(mode==='land'){if(climbDown(g,base,dt)){mode='ground';left=20+Math.random()*40;busy.delete(pl)}return}
     if(mode==='over'){g.userData.standY=.3;if(climbOver(g,over,t,dt,11)){if(over.out){mode='down';h=pl[1]-base-.05}else{mode='top';left=15+Math.random()*30;aim=g.rotation.y+(Math.random()-.5)*4}}return}
     if(mode==='top'){body.rotation.x+=(-.9-body.rotation.x)*Math.min(1,dt*3);bl.rotation.x=br.rotation.x=-1.3
       // Safe up here: empty the cheeks first, then groom.
       const chew=F.full>.02,groom=!chew&&Math.sin(t*.4+a.seed)>.3,e=Math.min(1,dt*6);if(chew){F.full=Math.max(0,F.full-dt/34);left=Math.max(left,4)}
       fl.rotation.x+=((groom?1.6+.3*Math.sin(t*6):.9)-fl.rotation.x)*e;fr.rotation.x=.9
       head.rotation.y+=((groom?.2:(chew?.45:.8)*Math.sin(t*.5+a.seed))-head.rotation.y)*e;head.rotation.x+=((groom?.6:chew?.62+.045*Math.sin(t*8.5):0)-head.rotation.x)*(chew?Math.min(1,dt*18):e);g.userData.tail.rotation.x=-.6
       // o.perch: sit right down on the platform and, if a visitor is near, turn to watch them.
       if(o.perch){me.sit=Math.max(0,Math.min(1,(me.sit||0)+(left>0?dt/.7:-dt/.5)));const k=me.sit*me.sit*(3-2*me.sit);p.y=pl[1]-.15*g.scale.y*k;bl.rotation.x=br.rotation.x=-1.3*k
         if(left<=0){body.rotation.x=-.9*k;fl.rotation.x=fr.rotation.x=.9*k}
         const c=lifeCam&&lifeCam.position,q=c?Math.hypot(c.x-p.x,c.z-p.z):99,see=q<9&&!groom&&!chew;u.seen=see
         if(see){aim=Math.atan2(c.x-p.x,c.z-p.z);head.rotation.x+=(.9-Math.atan2(c.y-p.y-.45*g.scale.y,q)-head.rotation.x)*e;head.rotation.y+=(.18*Math.sin(t*.9+a.seed)-head.rotation.y)*e}
         else if(!groom&&!chew)head.rotation.x+=(.85-head.rotation.x)*e}
       const o2=wrapA(aim-g.rotation.y);g.rotation.y+=Math.max(-1.5*dt,Math.min(1.5*dt,o2))
       if(left<=0&&!(me.sit>0)){mode='over';over=overEdge([pole[0],pl[1]-.2,pole[1]],[pl[0],pl[1],pl[2]],Math.PI/2,-1.45,1.5,bow,true)}}
   }
   return u.tip?(a,t,dt)=>{act(a,t,dt);a0.t=t;a0.seed=a.seed;tail(dt);if(mode!=='top')u.seen=false}:act
 })
}

// The meerkat mob (Africa Rocks): one sentry stands bolt upright on the rock mound, propped on its tail, head turning in quick
// little jerks to scan, while the rest forage in short scurrying dashes, stop to dig with fast front paws, and now and then
// pop up on their hind legs for a look. Sentries take turns. Every few minutes something overhead startles them and the
// whole mob stands up together staring at the sky before going back to digging. Guesses: dash speed, turn lengths, and how
// often the mob stands up.
// Mutual grooming (San Diego Zoo meerkat page: they "spend much of their time grooming and playing together to keep the
// family as a tight unit"; SDZWA story "Social Science", Lacy-Jean Pearson, 2025-03-17: "sunning, foraging, grooming"):
// every minute or two two foragers pair off; one sits half up with its head tipped aside while the other trots over,
// rises against its shoulder with both forepaws on it and nibbles through the fur of its neck for several seconds.
// Estimates: how often, how long, the poses.
// Shared upper leg, hock, wrist and toes for short-legged quadrupeds.
function smallPaw(l,c,h,w,hind){
 const profile=[[.47,0,0,0],[.255,0,1.16,1.32],[-.06,0,1.25,1.5],[-.37,hind?.49:-.18,.96,1.05],
   [-.61,hind?-.43:.04,.61,.68],[-.84,0,.49,.55],[-.95,.19,0,0]]
 mammalContour(l,c,profile.map(([y,z,a,b])=>[y*h,z*w,a*w,b*w]))
 B(l,c,0,-h*.907,w*.38,w*.738,h*.093,w*1.05)
 for(const i of [-1,0,1])B(l,c,i*w*.38,-h*.927,w*(1.23-.11*Math.abs(i)),w*.278,h*.066,w*.445)
}
function meerkatActor(x,z,a){
 const g=group(scene,x,H(x,z),z,a),c='#bc9865',d='#635039';g.scale.setScalar(.61)
 const body=g.userData.body=limb(g,0,.094,-.08,b=>{
   B(b,c,0,0,.1,.06,.067,.18,round)
   B(b,'#edd9b5',0,-.031,.104,.045,.041,.148,round)
   for(let i=-2;i<=2;i++){
     const r=Math.sqrt(1-(i*.233)**2)
     B(b,d,0,.017,.1+.042*i,.059*r,.052*r,.008).rotation.x=-.13*i
   }
 })
 g.userData.head=limb(body,0,.024,.255,h=>{
   B(h,c,0,.02,.03,.046,.044,.061,round)
   B(h,'#d9c29d',0,.012,.085,.023,.017,.029,round);B(h,'#2b221c',0,.018,.111,.012,.009,.01)
   for(const e of [-1,1]){
     B(h,'#453529',e*.031,.032,.067,.019,.017,.012,round)
     B(h,'#201a14',e*.03,.036,.078,.009);B(h,'#faf6dc',e*.032,.039,.085,.002)
     B(h,d,e*.043,.037,.011,.013,.015,.008)
   }
 })
 const front=[-1,1].map(k=>limb(body,k*.035,0,.213,p=>smallPaw(p,c,.094,.018,false)))
 const back=[-1,1].map(k=>limb(g,k*.036,.094,-.061,p=>smallPaw(p,c,.094,.024,true)))
 g.userData.legs=[front[0],front[1],back[0],back[1]]
 g.userData.tail=limb(g,0,.091,-.121,p=>{
   mammalTail(p,c,[[0,0,0],[0,-.048,-.074],[.018,-.077,-.164],[.035,-.061,-.252]],.022,.01)
   L(p,d,[.035,-.061,-.252],[.035,-.04,-.289],.011,cone)
 })
 g.userData.species='meerkat'
 return g
}
// Basking (San Diego Zoo Animals & Plants "Meerkat", read 2026-12-17: "Sun seekers extraordinaire, you'll often find the
// meerkats basking in a sunny spot, bellies fully exposed to the warming rays"). While the sun is well up, a meerkat that
// finishes a stop now and then (about one stop in six) turns to face the sun, sits back on its rump leaning slightly back,
// hind legs splayed forward and forepaws hanging loose, belly to the sun, head drooping, for 30-80 s. Estimates: how often,
// how long, the pose; no lying flat on the back.
function meerkatSun(){const sp=habitatClock().sun
 if(sp&&isFinite(sp.alt))return sp.alt>.2?Math.atan2(Math.sin(sp.az),-Math.cos(sp.az)):null
 const h=habitatClock().hour;return h>=9&&h<16?0:null}
// Two of the mob play-fight. One runs up, both rear up and clasp each other, pushing until one goes over; the winner stands
// over it, mouthing its throat, until it rolls free and is chased. Sources and guesses are in habitats/meerkat.md.
// R holds the game: phases come, grapple, down, up, chase. me.play===R for both players; R.lead's turn moves the clock.
function meerkatRomp(me,dt,t,ground,room){
 const R=me.play,g=me.g,p=g.position,u=g.userData,b=u.body,h=u.head,[fl,fr,bl,br]=u.legs,o=(me===R.a?R.b:R.a).g.position,e=Math.min(1,dt*9)
 const to=(part,key,v,q=e)=>{part.rotation[key]+=(v-part.rotation[key])*q},turn=(v,q=e)=>{g.rotation.y+=wrapA(v-g.rotation.y)*q},ease=v=>{v=Math.max(0,Math.min(1,v));return v*v*(3-2*v)}
 const phase=v=>{R.ph=v;R.k=0},splay=v=>{to(fl,'z',-v);to(fr,'z',v)}
 const run=(x,z,v)=>{const w=wrapA(Math.atan2(x-p.x,z-p.z)-g.rotation.y);g.rotation.y+=Math.max(-10*dt,Math.min(10*dt,w));v*=Math.max(.15,Math.cos(w));p.x+=Math.sin(g.rotation.y)*v*dt;p.z+=Math.cos(g.rotation.y)*v*dt
   p.y=ground(p.x,p.z);to(b,'x',.08*Math.sin(t*24));to(h,'x',.1);to(h,'y',0);to(u.tail,'x',.35);splay(0);const q=t*24;fl.rotation.x=fr.rotation.x=.8*Math.sin(q);bl.rotation.x=br.rotation.x=-.8*Math.sin(q)}
 if(me===R.lead)R.k+=dt
 const d=Math.hypot(o.x-p.x,o.z-p.z),s=me===R.a?1:-1
 if(R.ph==='come'){
   if(me===R.a){run(o.x,o.z,1.2);if(d<.17||R.k>6){R.th=Math.atan2(p.x-o.x,p.z-o.z);R.mx=(p.x+o.x)/2;R.mz=(p.z+o.z)/2;R.for=3+Math.random()*2.5;R.spin=(Math.random()<.5?-1:1)*(.3+Math.random()*.4);phase('grapple')}}
   else{turn(Math.atan2(o.x-p.x,o.z-p.z));to(b,'x',d<.8?-1.1:-.3);to(h,'x',-b.rotation.x);to(h,'y',0);to(u.tail,'x',0);for(const l of [fl,fr])to(l,'x',d<.8?.6:.2);for(const l of [bl,br])to(l,'x',0)}
   return}
 if(R.ph==='grapple'){
   if(me===R.lead)R.th+=R.spin*dt
   const nx=Math.sin(R.th),nz=Math.cos(R.th),push=.022*Math.sin(R.k*3.3)+.012*Math.sin(R.k*7.1),f=.034*s+push,l=.017*s
   p.x+=(R.mx+nx*f+nz*l-p.x)*e;p.z+=(R.mz+nz*f-nx*l-p.z)*e;p.y=ground(p.x,p.z);turn(R.th+(s>0?Math.PI:0))
   to(b,'x',-1.24-s*push*5);to(h,'x',1.1+.28*Math.sin(t*6.5+s));to(h,'y',.4+.2*Math.sin(t*2.3+s*2));to(u.tail,'x',.1+.12*Math.sin(t*5+s))
   to(fl,'x',.1+.28*Math.sin(t*8+s));to(fr,'x',.1-.28*Math.sin(t*8+s));splay(.12);const w=.22*Math.sin(R.k*9);to(bl,'x',w);to(br,'x',-w)
   if(me===R.lead&&R.k>R.for){R.win=Math.random()<.5?R.a:R.b;R.lose=R.win===R.a?R.b:R.a;R.for=2.2+Math.random()*2.2
     const L=R.lose.g.position,W=R.win.g.position,q=Math.hypot(W.x-L.x,W.z-L.z)||1;R.dx=(W.x-L.x)/q;R.dz=(W.z-L.z)/q;phase('down')}
   return}
 if(R.ph==='down'||R.ph==='up'){
   const lift=v=>{const y=.094-.022*ease(1-Math.abs(v/Math.PI-1));p.y=ground(p.x,p.z)+g.scale.y*(y-.094*Math.cos(v))}
   if(me===R.lose){
     const v=R.ph==='down'?Math.PI*ease(R.k/.55):Math.PI*(1+ease(R.k/.45));g.rotation.z=v;lift(v);turn(Math.atan2(-R.dz,R.dx));to(b,'x',0);splay(.25)
     const kick=R.ph==='down'?.55:.2;[fl,fr,bl,br].forEach((l,i)=>to(l,'x',(i<2?-.1:.15)+kick*Math.sin(t*(i<2?10:8)+i*1.9)));to(h,'x',.5+.15*Math.sin(t*6));to(h,'y',.3*Math.sin(t*3.1));to(u.tail,'x',.17+.12*Math.sin(t*4))
     if(R.ph==='up'&&R.k>=.45){g.rotation.z=0;p.y=ground(p.x,p.z)}
   }else{
     const y=R.lose.g.rotation.y,cx=o.x+Math.sin(y)*.06,cz=o.z+Math.cos(y)*.06;p.x+=(cx+R.dx*.125-p.x)*e;p.z+=(cz+R.dz*.125-p.z)*e;p.y=ground(p.x,p.z);turn(Math.atan2(cx-p.x,cz-p.z))
     const on=R.ph==='down';to(b,'x',on?-.5:-.8);to(h,'x',on?.8+.22*Math.sin(t*8):.7);to(h,'y',on?.2*Math.sin(t*2.7):0);to(u.tail,'x',.3+.12*Math.sin(t*6));to(fl,'x',.4+.2*Math.sin(t*5));to(fr,'x',.4-.2*Math.sin(t*5));splay(.1);to(bl,'x',0);to(br,'x',0)
   }
   if(me===R.lead){if(R.ph==='down'&&R.k>R.for)phase('up');else if(R.ph==='up'&&R.k>.5){R.goal=room(R.lose,R);R.goal?phase('chase'):R.done=true}}
   return}
 if(me===R.lose){run(R.goal[0],R.goal[1],1.5);if(Math.hypot(R.goal[0]-p.x,R.goal[1]-p.z)<.2||R.k>4){if(--R.left>0){R.a=R.win;R.b=R.lose;phase('come')}else R.done=true}}
 else run(o.x,o.z,R.k<.12?.2:Math.max(0,Math.min(1.6,(d-.24)*7)))
}
function meerkatMob(starts,mound){
 const mob={sentry:null,alarm:150+Math.random()*150,up:0,list:[],gn:30+Math.random()*40},[mx,my,mz]=mound
 // The ledge's side is a scramble 25 cm wide. Nobody stops on it.
 const ground=(x,z)=>{const y=H(x,z),k=(1.35-Math.hypot(x-mx,z-mz))/.25;return k>=1?my:k<=0?y:y+(my-y)*k*k*(3-2*k)}
 const steep=(x,z)=>Math.abs(Math.hypot(x-mx,z-mz)-1.25)<.2
 // Somewhere to run in a game: open ground, off the mound, with nobody in the way.
 const open=(x,z)=>insideBy(x,z,MEERKAT_YARD,.6)&&Math.hypot(x-mx,z-mz)>1.6
 const room=(me,R)=>{const p=me.g.position;for(let k=0;k<30;k++){const an=Math.random()*tau,r=1.3+Math.random(),x=p.x+Math.sin(an)*r,z=p.z+Math.cos(an)*r
   if([.25,.5,.75,1].every(q=>{const X=p.x+(x-p.x)*q,Z=p.z+(z-p.z)*q;return open(X,Z)&&mob.list.every(m=>m===R.a||m===R.b||Math.hypot(m.g.position.x-X,m.g.position.z-Z)>.5)}))return [x,z]}return null}
 mob.pn=45+Math.random()*50
 starts.forEach(([x0,z0],i)=>{
   const hold={}
   const a=actor(()=>meerkatActor(x0,z0,Math.random()*6.3),g=>{
     const body=g.userData.body,head=g.userData.head,[fl,fr,bl,br]=g.userData.legs,tail=g.userData.tail
     let mode='pause',left=Math.random()*3,goal=null,look=0,lookT=0,upright=false,dig=false,duty=0
     if(i===0){mob.sentry=hold;g.position.set(mx,my,mz);mode='sentry';duty=30+Math.random()*30}
     const me={g,gr:null,play:null,free:()=>!me.play&&(mode==='pause'||mode==='dash')&&mob.sentry!==hold&&!steep(g.position.x,g.position.z)};mob.list.push(me)
     const stand=(on,dt)=>{body.rotation.x+=((on?-1.45:0)-body.rotation.x)*Math.min(1,dt*10);tail.rotation.x+=((on?-.019:0)-tail.rotation.x)*Math.min(1,dt*8)
       if(on){fl.rotation.x=fr.rotation.x=1.2;bl.rotation.x=br.rotation.x=-.2}}
     const jerkLook=(t,dt)=>{lookT-=dt;if(lookT<=0){look=(Math.random()-.5)*2.6;lookT=.4+Math.random()*1.1}head.rotation.y+=(look-head.rotation.y)*Math.min(1,dt*18);head.rotation.x=-body.rotation.x}
     return (aa,t,dt)=>{
       const p=g.position;left-=dt
       // The end of a game, or an alarm: let go, and roll the right way up.
       if(me.play&&(me.play.done||mob.up>0)){me.play=null;mode='pause';goal=null;left=.6+Math.random()*2;upright=Math.random()<.5;dig=false;lookT=0;g.rotation.z=wrapA(g.rotation.z)}
       if(!me.play&&me.fresh){let z=g.rotation.z,q=Math.min(1,dt*12);z-=Math.sign(z)*Math.min(Math.abs(z),dt*9);g.rotation.z=z;p.y=ground(p.x,p.z)+g.scale.y*.094*(1-Math.cos(z));fl.rotation.z*=1-q;fr.rotation.z*=1-q;if(!z&&Math.abs(fl.rotation.z)<.005){fl.rotation.z=fr.rotation.z=0;me.fresh=false}}
       if(me.play){me.fresh=true;meerkatRomp(me,dt,t,ground,room);return}
       if(mob.up>0&&!((mode==='dash'||mode==='toMound')&&steep(p.x,p.z))){stand(true,dt);head.rotation.x=-body.rotation.x-.15;head.rotation.y*=.9;return}
       if(me.gr){const G=me.gr,o=G.o.g,e=Math.min(1,dt*8)
         if(G.role==='p'){body.rotation.x+=(-.75-body.rotation.x)*e;tail.rotation.x+=(.4-tail.rotation.x)*e;fl.rotation.x=fr.rotation.x=.8;bl.rotation.x=br.rotation.x=-.1
           head.rotation.y+=(-.35*G.side-head.rotation.y)*e;head.rotation.x+=(-.25-head.rotation.x)*e;if(G.done){me.gr=null;mode='pause';left=.5+Math.random();head.rotation.y=0}return}
         const ra=o.rotation.y,tx=o.position.x+Math.sin(ra)*.05+Math.cos(ra)*.15*G.side,tz=o.position.z+Math.cos(ra)*.05-Math.sin(ra)*.15*G.side,dx=tx-p.x,dz=tz-p.z,d=Math.hypot(dx,dz)
         if(d>.03&&!G.at){g.rotation.y+=wrapA(Math.atan2(dx,dz)-g.rotation.y)*Math.min(1,dt*12);const v=Math.min(d,.8*dt);p.x+=dx/d*v;p.z+=dz/d*v;p.y=ground(p.x,p.z);stand(false,dt);head.rotation.x=.1
           const ph=t*20;fl.rotation.x=fr.rotation.x=.7*Math.sin(ph);bl.rotation.x=br.rotation.x=-.7*Math.sin(ph);G.walk+=dt;if(G.walk>6)G.k=G.end;}
         else{G.at=1;G.k+=dt;g.rotation.y+=wrapA(Math.atan2(o.position.x+Math.sin(ra)*.03-p.x,o.position.z+Math.cos(ra)*.03-p.z)-g.rotation.y)*e
           body.rotation.x+=(-.6-body.rotation.x)*e;tail.rotation.x+=(.3-tail.rotation.x)*e;fl.rotation.x=fr.rotation.x=1.3;bl.rotation.x=br.rotation.x=-.1
           head.rotation.x=.35+.18*Math.sin(t*13);head.rotation.y=.25*Math.sin(t*1.1)}
         if(G.k>=G.end){G.o.gr&&(G.o.gr.done=1);me.gr=null;mode='pause';left=1+Math.random()*2;head.rotation.y=0}return}
       if(mode==='sentry'){duty-=dt;stand(true,dt);jerkLook(t,dt);if(duty<=0){mob.sentry=null;mode='pause';left=1}return}
       if(mode==='toMound'){const dx=mx-p.x,dz=mz-p.z,d=Math.hypot(dx,dz);g.rotation.y=Math.atan2(dx,dz)
         if(d<.1){mode='sentry';duty=30+Math.random()*40;return}
         const v=Math.min(d,1*dt);p.x+=dx/d*v;p.z+=dz/d*v;p.y=ground(p.x,p.z);stand(false,dt);const ph=t*22;fl.rotation.x=fr.rotation.x=.7*Math.sin(ph);bl.rotation.x=br.rotation.x=-.7*Math.sin(ph);return}
       if(mode==='bask'){const e=Math.min(1,dt*3);g.rotation.y+=wrapA(goal-g.rotation.y)*Math.min(1,dt*4);p.y=ground(p.x,p.z)
         body.rotation.x+=(-1.62-body.rotation.x)*e;tail.rotation.x+=(.55-tail.rotation.x)*e;head.rotation.x+=(.55+.04*Math.sin(t*.7)-head.rotation.x)*e;head.rotation.y*=.95
         fl.rotation.x+=(1.55-fl.rotation.x)*e;fr.rotation.x=fl.rotation.x;fl.rotation.z=.35*e+fl.rotation.z*(1-e);fr.rotation.z=-fl.rotation.z
         bl.rotation.x+=(-1.35-bl.rotation.x)*e;br.rotation.x=bl.rotation.x;bl.rotation.z=-.4;br.rotation.z=.4;g.userData.basking=1
         if(left<=0){mode='pause';left=.5;g.userData.basking=0;fl.rotation.z=fr.rotation.z=bl.rotation.z=br.rotation.z=0}return}
       if(mode==='dash'){const dx=goal[0]-p.x,dz=goal[1]-p.z,d=Math.hypot(dx,dz)
         g.rotation.y+=wrapA(Math.atan2(dx,dz)-g.rotation.y)*Math.min(1,dt*12)
         if(d<.08){mode='pause';left=1+Math.random()*4;dig=Math.random()<.6;upright=!dig&&Math.random()<.5;return}
         const v=Math.min(d,1.3*dt);p.x+=dx/d*v;p.z+=dz/d*v;p.y=ground(p.x,p.z);stand(false,dt);head.rotation.x=.2
         const ph=t*24;fl.rotation.x=fr.rotation.x=.8*Math.sin(ph);bl.rotation.x=br.rotation.x=-.8*Math.sin(ph);tail.rotation.x=.15;return}
       if(upright){stand(true,dt);jerkLook(t,dt)}
       else{stand(false,dt);if(dig){head.rotation.x=.5;fl.rotation.x=.6+.6*Math.sin(t*30);fr.rotation.x=.6-.6*Math.sin(t*30)}else{head.rotation.x=.1;jerkLook(t,dt);fl.rotation.x=fr.rotation.x=bl.rotation.x=br.rotation.x=0}}
       if(left<=0){upright=false;dig=false
         if(!mob.sentry&&Math.random()<.5){mob.sentry=hold;mode='toMound';return}
         {const sy=meerkatSun();if(sy!=null&&Math.random()<.17){mode='bask';goal=sy;left=30+Math.random()*50;return}}
         for(let k=0;k<12;k++){const an=Math.random()*6.3,r=.5+Math.random()*2.5,x=p.x+Math.cos(an)*r,z=p.z+Math.sin(an)*r;if(insideBy(x,z,MEERKAT_YARD,.5)&&!steep(x,z)){goal=[x,z];mode='dash';break}}
         left=1}
     }
   })
   if(i===0)a.brainLead=true,a.brain=(f=>(aa,t,dt)=>{mob.alarm-=dt;if(mob.alarm<=0){mob.up=3+Math.random()*3;mob.alarm=180+Math.random()*240}
     mob.gn-=dt;if(mob.gn<=0&&mob.up<=0){mob.gn=60+Math.random()*80;const f=mob.list.filter(m=>!m.gr&&m.free());let best=null,bd=3
       for(const A of f)for(const B of f)if(A!==B){const d=A.g.position.distanceTo(B.g.position);if(d<bd){bd=d;best=[A,B]}}
       if(best){const [A,B]=best,side=Math.random()<.5?1:-1;A.gr={role:'g',o:B,side,k:0,end:8+Math.random()*8,walk:0};B.gr={role:'p',o:A,side}}}
     mob.pn-=dt;if(mob.pn<=0&&mob.up<=0){mob.pn=5;const q=mob.list.filter(m=>!m.gr&&m.free()&&open(m.g.position.x,m.g.position.z));let best=null,bd=5
       for(const A of q)for(const B of q)if(A!==B){const d=A.g.position.distanceTo(B.g.position);if(d<bd){bd=d;best=[A,B]}}
       if(best){mob.pn=90+Math.random()*90;const [A,B]=best;A.play=B.play={a:A,b:B,lead:A,ph:'come',k:0,left:2+(Math.random()<.5?1:0)}}}
     if(mob.up>0)mob.up-=dt;f(aa,t,dt)})(a.brain)
 })
}

// Madagascar: ring-tailed lemurs and Coquerel's sifakas. Ground ring-tails walk on all fours with the striped tail held up
// in a high question-mark curve, stop to look about, and now and then sit up to sunbathe with arms spread wide, belly to
// the sun, the pose the species is known for. Lemurs up in the trees sit on their perches, and every so often one crouches
// and leaps to a nearby tree in a long arc, body stretched and legs first, sifakas upright as they cling and leap.
// Guesses: leap reach (10 m max), how often they leap or sunbathe, walk speed.
// Sifakas crossing open ground do their famous "dance": they drop from the tree and bound sideways on their hind legs
// in a run of two-footed hops, upright with arms flung out, head turned to look where they're going, then leap up into
// the next tree. Guesses: hop length (about 1.3 m) and timing, how often they cross on the ground.
// Ring-tails huddle (SDZWA fact sheet "Ring-tailed Lemur", Behavior & Ecology, updated 2026-01-14: "Huddle in groups";
// "Possibly for warmth or to promote social contact (mutual grooming and purring often occur)"; grooming uses "Tongue,
// dental comb" with "Hands not used" and is "most prevalent during quiet periods"; "Around noon, troop moves to siesta
// spot (to sleep and allo- or self groom)"). Every several minutes the ground ring-tails gather and sit pressed together
// in a tight clump, hunched with heads low and tails hanging; now and then one turns its face into a neighbour's fur and
// grooms it with quick little nods. Between 11:30 and 14:00 on the zoo clock the huddle lasts much longer (the
// siesta). Estimates: how often and how long, the clump's shape, the poses.
// Sifakas sunbathe (SDZWA fact sheet "Coquerel's Sifaka", Behavior & Ecology, updated 2026-01-14): in the dry season they
// "Initiate activity 1-2 hours after sunrise; move to stations high in trees where exposed to the sun", "Bask in sun c. 1
// hour or more", "Sit in tree crowns, facing east with upraised arms", and "Travel follows 'sunning'". So in the morning
// (by the real San Diego sun, from just after sunrise until it is about 30 degrees up) a sifaka on its perch turns to face
// the sun, sits upright with both arms raised in a wide V and its face tipped up, and stays put; it only moves on after.
// Estimates: the time window (applied all year, not only in Madagascar's dry season), the arm angle, the head tilt.
function sifakaSun(){const sp=habitatClock().sun
 if(sp)return sp.alt>.05&&sp.alt<.52&&Math.sin(sp.az)>0?Math.atan2(Math.sin(sp.az),-Math.cos(sp.az)):null
 const h=habitatClock().hour;return h>=7.5&&h<10.5?1.9:null}
// A sifaka's leap from trunk to trunk (same fact sheet: "Bound from trunk to trunk"; "Turn 180° in mid-air, shortly after
// launch"). It clings with its back to the next tree, kicks off backwards, twists round to face it early in the flight and
// swings its feet forward to land on them. k runs 0-1. Estimates: when the turn starts and ends, and the limb angles.
function sifakaLeap(g,k,aim){
 const u=g.userData,ease=(a,b)=>{const v=Math.max(0,Math.min(1,(k-a)/(b-a)));return v*v*(3-2*v)}
 const turn=ease(.06,.42),land=ease(.6,.92),[fl,fr,bl,br]=u.legs
 g.rotation.y=aim+Math.PI*(1-turn)
 u.body.position.y=.24;u.body.rotation.x=-1.25
 bl.rotation.x=br.rotation.x=-.95+1.9*turn-2.15*land
 fl.rotation.x=fr.rotation.x=.5-1.3*turn+.9*land
 fl.rotation.z=-.5*Math.sin(Math.PI*k);fr.rotation.z=-fl.rotation.z
 u.head.rotation.x=.25*land;u.head.rotation.y=.9*(1-turn)*ease(0,.1)
 u.tail.rotation.x=.2-.9*Math.sin(Math.PI*k)
}
function lemurActor(x,y,z,a,kind){
 const sif=kind==='sifaka',col=sif?'#efece4':'#a5a19a',face=sif?'#2b2622':'#f2efe8',g=group(scene,x,y,z,a)
 if(!sif)g.scale.setScalar(.72)
 const body=g.userData.body=limb(g,0,.24,-.1,b=>{B(b,col,0,.045,.102,.111,.123,.282,round)
   B(b,'#eae6da',0,-.001,.134,.094,.094,.215,round)
   if(sif)for(const k of [-1,1])B(b,'#8a4a2a',k*.086,.057,.204,.057,.088,.101,round)})
 g.userData.head=limb(body,0,.1,.3,h=>{B(h,face,0,0,0,.1,.1,.1,round);B(h,'#2b2622',0,-.018,.098,.042,.031,.046,round);B(h,'#121111',0,-.014,.138,.022,.015,.014)
   for(const k of [-1,1]){
     B(h,sif?col:'#eee9df',k*.081,.066,-.01,.034,.053,.024)
     if(sif)B(h,col,k*.065,.066,-.038,.059,.058,.054)
     B(h,'#231e19',k*.039,.02,.081,.038,.041,.019)
     B(h,'#e0a020',k*.039,.02,.099,.015,.015,.01);B(h,'#171412',k*.039,.02,.108,.008)
   }})
 const front=[-1,1].map(k=>limb(body,k*.07,0,.24,p=>monkeyLeg(p,col,.24,true)))
 const back=[-1,1].map(k=>limb(g,k*.07,.24,-.08,p=>monkeyLeg(p,col,.24,false)))
 g.userData.legs=[front[0],front[1],back[0],back[1]]
 g.userData.tail=limb(g,0,.26,-.16,p=>{if(sif){
     const pt=t=>[0,-.51*t,-.058-.154*S(2.22*t)]
     for(let i=0;i<9;i++)L(p,col,pt(i/9),pt((i+1)/9),.037-.001*i)
   }
   else{
     const point=t=>[0,.744*t,-.07-.28*S(t*2)]
     for(let k=0;k<25;k++)L(p,k%2?'#f2efe8':'#1f1d1c',point(k/25),point((k+1)/25),.031-.008*k/25)
   }})
 g.userData.species=sif?'sifaka':'ring-tailed lemur'
 return g
}
// Tail-waving (SDZWA fact sheet "Ring-tailed Lemur", Behavior & Ecology, Displays, read 2026-12-18: "Male sits, marking his
// tail with secretions from his brachial and antebrachial glands"; "He then stands, arches tail over back and shakes or
// waves tail in the direction of another male, spreading his scent"; stink fights occur "most often during mating"). Two of
// the four ground ring-tails are taken to be males. Every few minutes, when one is stopped and the other male is within
// 8 m, he turns to face him, sits up and draws his tail round in front through his forearms for about 3 s, then drops to all
// fours with the tail arched forward over his back, quivering and waving it toward the other male for about 4 s.
// Estimates: which are males, how often, how long, the poses. The full stink fight and bared teeth are not shown.
function lemurTailWave(g,t,dt,W,sitUp){const u=g.userData,[fl,fr]=u.legs,o=W.o.position,p=g.position,e=Math.min(1,dt*5);W.k+=dt;const k=W.k
 g.rotation.y+=wrapA(Math.atan2(o.x-p.x,o.z-p.z)-g.rotation.y)*Math.min(1,dt*3)
 if(k<3.2){sitUp(g,true,dt,false);const s=Math.sin(k*9);fl.rotation.x=.9+.3*s;fr.rotation.x=.9-.3*s;u.tail.rotation.x+=(1-u.tail.rotation.x)*e;u.tail.rotation.z+=(.45+.1*s-u.tail.rotation.z)*e;u.head.rotation.x=.45;u.head.rotation.y*=.9;u.tailWave=1}
 else if(k<7.2){sitUp(g,false,dt);fl.rotation.x*=1-e;fr.rotation.x*=1-e;u.tail.rotation.x+=(1.25+.18*Math.sin(t*15)-u.tail.rotation.x)*e;u.tail.rotation.z=.22*Math.sin(t*11);u.head.rotation.x=-.1;u.head.rotation.y*=.9;u.tailWave=2}
 else{u.tail.rotation.z=0;u.tailWave=0;W.done=1}}
// Sifakas groom each other: one holds an arm out to the other, which licks and combs along it, then works over the head
// and shoulder. Sources and guesses are in habitats/coquerels-sifaka.md. w is the side the partner is on (+1 = its left).
function sifakaGroom(g,t,dt,k,groomer,w,face){
 const u=g.userData,e=Math.min(1,dt*3.2),[fl,fr,bl,br]=u.legs,to=(o,a,v)=>{o.rotation[a]+=(v-o.rotation[a])*e}
 to(bl,'x',-1.2);to(br,'x',-1.2);u.body.position.y+=(.24-u.body.position.y)*e;u.tail.rotation.x+=(.2-u.tail.rotation.x)*e
 g.rotation.y+=wrapA(face-g.rotation.y)*Math.min(1,dt*2.5)
 const start=Math.min(1,Math.max(0,(k-2.2)/1.2)),high=k%26>15,comb=Math.sin(t*8),pause=k%9>7.6
 if(groomer){
   to(u.body,'x',-1.35+(.3+.03*comb)*start);to(fl,'x',-.15-.35*start*high+.06*comb*start);to(fr,'x',-.15-.35*start*high-.06*comb*start);to(fl,'z',.12);to(fr,'z',-.12)
   to(u.head,'x',1.05+(pause?0:(high?-.1:.3)*start)+(pause?0:.12*comb*start));to(u.head,'y',(high?.12:-.1)*start);to(u.head,'z',pause?0:.12*start*Math.sin(t*2.3))
 }else{
   const near=w>0?fr:fl,off=w>0?fl:fr,ask=k<3.4?1:high?0:.85
   to(u.body,'x',-1.35);to(near,'z',w*1.25*ask);to(near,'x',.9-1.5*ask);to(off,'z',0);to(off,'x',.9)
   to(u.head,'x',high?1.5:1.1);to(u.head,'y',(k<3.4?w*.9:high?-w*.25:-w*.45)+.05*Math.sin(t*.6));to(u.head,'z',high?w*.18:0)
 }
}
function lemurTroop(perches,ground,free,bough){
 // The sifakas' grooming date: both make for the bough, one asks, the other grooms, and sometimes they swap.
 const pals=[],date={on:false,next:35+Math.random()*50,k:0,len:0,first:0,swap:false,wait:0}
 if(bough){const [p,q]=bough.seats;bough.along=Math.atan2(q[0]-p[0],q[2]-p[2])}
 const busy=new Set(),box=[[-74,-20],[-44,-20],[-44,6],[-74,6],[-74,-20]]
 const sitUp=(g,on,dt,arms)=>{const u=g.userData,[fl,fr,bl,br]=u.legs;u.body.rotation.x+=((on?-1.35:0)-u.body.rotation.x)*Math.min(1,dt*5)
   if(on){bl.rotation.x=br.rotation.x=-1.2;fl.rotation.z=arms?-1.1:0;fr.rotation.z=arms?1.1:0;fl.rotation.x=fr.rotation.x=arms?0:.9}else{fl.rotation.z=fr.rotation.z=0}}
 const hud={on:0,next:40+Math.random()*80,at:null,gs:[],seen:null}
 const seenSpots=()=>{const out=[],rc=new T.Raycaster(),E=new T.Vector3(),O=new T.Vector3()
   for(let k=0;k<40&&out.length<4;k++){const x=-71+Math.random()*13,z=-12+Math.random()*13;if(!free(x,z))continue;const n=nearest(x,z);if(!n||n.d<2.5||n.d>8)continue
     E.set(n.X,n.Y+1.6,n.Z);O.set(x,H(x,z)+.35,z);const L=E.distanceTo(O);rc.set(E,O.clone().sub(E).normalize());rc.far=L-.5
     if(!rc.intersectObjects(habitatObjects(),true).some(h=>!(h.object.material&&h.object.material.transparent)&&!hud.gs.some(q=>{let o=h.object;while(o){if(o===q)return true;o=o.parent}return false})))out.push([x,z])}return out}
 const huddle=(g,i,t,dt)=>{const u=g.userData,p=g.position,[fl,fr,bl,br]=u.legs,a=i*Math.PI/2+.4,sx=hud.at[0]+Math.cos(a)*.19,sz=hud.at[1]+Math.sin(a)*.19,dx=sx-p.x,dz=sz-p.z,d=Math.hypot(dx,dz)
   if(d>.03){g.rotation.y+=wrapA(Math.atan2(dx,dz)-g.rotation.y)*Math.min(1,dt*8);const v=Math.min(d,.6*dt);p.x+=dx/d*v;p.z+=dz/d*v;p.y=H(p.x,p.z);sitUp(g,false,dt)
     const ph=t*9+i;fl.rotation.x=br.rotation.x=.5*Math.sin(ph);fr.rotation.x=bl.rotation.x=-.5*Math.sin(ph);u.tail.rotation.x=-.15;u.head.rotation.x=0;return}
   g.rotation.y+=wrapA(a+Math.PI/2-g.rotation.y)*Math.min(1,dt*3);const e=Math.min(1,dt*3)
   u.body.rotation.x+=(-.95-u.body.rotation.x)*e;bl.rotation.x=br.rotation.x=-1.2;fl.rotation.x=fr.rotation.x=.75;fl.rotation.z=fr.rotation.z=0;u.tail.rotation.x+=(2.2-u.tail.rotation.x)*e
   const gr=Math.sin(t*.23+i*1.9)>.72;u.head.rotation.y+=((gr?(i%2?.9:-.9):0)-u.head.rotation.y)*e;u.head.rotation.x=gr?.35+.15*Math.sin(t*11):.55+.03*Math.sin(t*.8+i)}
 ground.forEach(([x,z],gi)=>actor(()=>lemurActor(x,H(x,z),z,Math.random()*6.3,'ring'),g=>{
   let sun=0,sunNext=30+Math.random()*90,tw=null,twN=60+Math.random()*180;hud.gs.push(g);const male=gi<2
   const roam=roamer(g,box,{speed:.6,leg:.24,swing:.45,bob:.02,turn:2,pause:[3,10],space:.8,rise:()=>tw?Math.max(.5,7.6-tw.k):0,
     spot:()=>{for(let i=0;i<40;i++){const x=-72+Math.random()*16,z=-14+Math.random()*16;if(free(x,z))return [x,z]}return null},
     extra:(g,t,dt,mode,a)=>{const u=g.userData
       if(male&&mode!=='walk'&&!tw&&sun<=0){twN-=dt;if(twN<=0){twN=30;const o=hud.gs[1-gi];if(o&&Math.hypot(o.position.x-g.position.x,o.position.z-g.position.z)<8){tw={k:0,o};twN=180+Math.random()*180}}}
       if(tw){if(mode==='walk'||tw.done){tw=null;u.tailWave=0;u.tail.rotation.z=0}else{lemurTailWave(g,t,dt,tw,sitUp);return}}
       u.tail.rotation.x=mode==='walk'?-.15+.05*Math.sin(t*3):.5
       if(mode!=='walk'){sunNext-=dt;if(sunNext<=0&&sun<=0){sun=15+Math.random()*20;sunNext=60+Math.random()*120}}
       if(sun>0&&mode!=='walk'){sun-=dt;sitUp(g,true,dt,true);u.head.rotation.x=-.4}else{sitUp(g,false,dt);u.head.rotation.x=0;if(mode!=='walk')u.head.rotation.y=.6*Math.sin(t*.5+a.seed)}}})
   return (a,t,dt)=>{
     if(gi===0){if(hud.on>0){hud.on-=dt;if(hud.on<=0){const h=habitatClock().hour;hud.next=h>=11.5&&h<14?40+Math.random()*40:200+Math.random()*200;hud.gs.forEach(q=>q.userData.head.rotation.y=0)}}
       else{hud.next-=dt;if(hud.next<=0){const h=habitatClock().hour;let cx=0,cz=0;hud.gs.forEach(q=>{cx+=q.position.x/hud.gs.length;cz+=q.position.z/hud.gs.length})
         if(!hud.seen)hud.seen=seenSpots();if(hud.seen.length){let bd=1e9;for(const [x,z] of hud.seen){const d=Math.hypot(x-cx,z-cz);if(d<bd){bd=d;hud.at=[x,z]}};[cx,cz]=hud.at}
         else if(!free(cx,cz))for(let k=0;k<30;k++){const x=-70+Math.random()*12,z=-12+Math.random()*12;if(free(x,z)){cx=x;cz=z;break}}
         if(free(cx,cz)){hud.at=[cx,cz];hud.on=h>=11.5&&h<14?240+Math.random()*240:60+Math.random()*60}else hud.next=30}}}
     if(hud.on>0){sun=0;if(tw){tw=null;g.userData.tailWave=0;g.userData.tail.rotation.z=0}huddle(g,gi,t,dt);return}
     if(sun>0){sun-=dt;sitUp(g,true,dt,true);g.userData.head.rotation.x=-.4;return}roam(a,t,dt)}
 }))
 // Dance only over ground that stays clear of the visitor paths the whole way.
 const openRun=([x,,z],[u,,v])=>{for(let k=1;k<20;k++)if(!free(x+(u-x)*k/20,z+(v-z)*k/20))return false;return true}
 // A straight run if there is one, otherwise one bend round the path.
 const dancePath=(p,q)=>{if(openRun(p,q))return [p,q]
   for(let i=0;i<60;i++){const w=[-76+Math.random()*32,0,-22+Math.random()*30]
     if(Math.hypot(w[0]-p[0],w[2]-p[2])>2&&Math.hypot(w[0]-q[0],w[2]-q[2])>2&&free(w[0],w[2])&&openRun(p,w)&&openRun(w,q))return [p,w,q]}
   return null}
 perches.forEach((p0,k)=>{if(k>=6||k===1||k===3)return;const kind=k<4?'ring':'sifaka'
   // A sifaka whose tree is cut off by a path starts in an unused tree that has clear ground to at least two others.
   if(kind==='sifaka'){const joined=p=>perches.filter(q=>q!==p&&dancePath(p,q)).length>1;if(!joined(p0))p0=perches.find((q,i)=>(i===1||i===3||i>5)&&!busy.has(q)&&joined(q))||p0}
   busy.add(p0)
   actor(()=>lemurActor(p0[0],p0[1],p0[2],Math.random()*6.3,kind),g=>{
     const u=g.userData,pal=kind==='sifaka'&&bough?pals.push({g,at:()=>at,sit:()=>mode==='sit',spots:()=>mode==='sit'?[at]:mode==='crouch'?[at,to]:[to],leg:()=>mode==='sit'?null:[mode==='dance'?hops[hops.length-2]||at:at,to]})-1:-1;let at=p0,mode='sit',left=25+Math.random()*50,from=null,to=null,uu=0,dur=1,hops=null,hi=0,side=0
     // Would a leap from a to b go through the other sifaka (where it sits or is about to land), or end in its way?
     const by=(q,a,b)=>{const x=b[0]-a[0],z=b[2]-a[2],s=Math.max(0,Math.min(1,((q[0]-a[0])*x+(q[2]-a[2])*z)/(x*x+z*z||1)));return Math.hypot(a[0]+x*s-q[0],a[2]+z*s-q[2])<.32}
     const cuts=(a,b)=>pals.some((o,i)=>{if(i===pal)return false;const l=o.leg();return o.spots().some(q=>by(q,a,b))||!!l&&by(b,...l)})
     // Down to the ground and across it in hops to a tree out of leaping range.
     const leapDance=goal=>{const p=g.position,way=goal&&dancePath(at,goal);if(!way||way.some((q,i)=>i&&cuts(way[i-1],q)))return false
       to=goal;busy.add(to);busy.delete(at);hops=[]
       for(let l=1;l<way.length;l++){const [sx,,sz]=l===1?[p.x,0,p.z]:way[l-1],[ex,,ez]=way[l],n=Math.max(2,Math.round(Math.hypot(ex-sx,ez-sz)/2.1)),last=l===way.length-1
         for(let i=1;i<=n-(last?1:0);i++){const x=sx+(ex-sx)*i/n,z=sz+(ez-sz)*i/n;hops.push([x,H(x,z),z])}}
       hops.push(to);hi=0;from=[p.x,p.y,p.z];uu=0;mode='dance';return true}
     return (a,t,dt)=>{
       const p=g.position;left-=dt
       if(mode==='sit'&&kind==='sifaka'){if((a.sk=(a.sk||0)-dt)<=0){a.sk=4;a.sun=sifakaSun()}
         a.sb=Math.max(0,Math.min(1,(a.sb||0)+(a.sun!=null?dt/2:-dt/1.5)))
         if(a.sb>0){sitUp(g,true,dt,true);const [fl,fr]=u.legs,k=a.sb*a.sb*(3-2*a.sb);fl.rotation.x=fr.rotation.x=-2*k;fl.rotation.z=-1.1+.35*k;fr.rotation.z=-fl.rotation.z;u.head.rotation.x=-.45*k;u.tail.rotation.x=.2
           if(a.sun!=null){g.rotation.y+=wrapA(a.sun-g.rotation.y)*Math.min(1,dt*.8);u.head.rotation.y*=.97;left=Math.max(left,8);return}}}
       if(pal===0&&pals.length===2){
         if(!date.on){date.next-=dt;if(date.next<=0){if(sifakaSun()!=null)date.next=60;else{date.on=true;date.k=0;date.wait=0;date.first=Math.random()<.5?0:1;date.len=52+Math.random()*30;date.swap=Math.random()<.3;date.seat=pals[1].at()===bough.seats[0]?[1,0]:[0,1]}}}
         else{const ready=pals.every((q,i)=>q.sit()&&q.at()===bough.seats[date.seat[i]]);if(ready)date.k+=dt;else date.wait+=dt
           if(date.k>date.len*(date.swap?1.7:1)||date.wait>170){date.on=false;date.next=110+Math.random()*120;date.done=date.k>0}}}
       if(date.on&&pal>=0&&mode==='sit'){const seat=bough.seats[date.seat[pal]]
         if(at===seat){left=Math.max(left,6+pal*7)
           if(date.k>0){const inner=date.seat[pal]===0,gr=(date.k>date.len?1-date.first:date.first)===pal,w=inner?-1:1
             a.gm=1;sifakaGroom(g,t,dt,date.k>date.len?date.k-date.len:date.k,gr,w,gr?bough.along+(inner?0:Math.PI):bough.face);return}}
         else if(left>3)left=3*Math.random()
         else if(left<=0&&!busy.has(seat)){const far=Math.hypot(seat[0]-at[0],seat[2]-at[2])
           if(far<10&&!cuts(at,seat)){to=seat;busy.add(to);mode='crouch';left=1.1;return}
           if(far>=10&&leapDance(seat))return
           const next=perches.filter(q=>!busy.has(q)&&!bough.seats.includes(q)&&!cuts(at,q)&&Math.hypot(q[0]-at[0],q[2]-at[2])<10).sort((p,q)=>Math.hypot(p[0]-seat[0],p[2]-seat[2])-Math.hypot(q[0]-seat[0],q[2]-seat[2]))[0]
           if(next){to=next;busy.add(to);mode='crouch';left=1.1;return}left=8}}
       if(a.gm){const e=Math.min(1,dt*2),[fl,fr]=u.legs;let far=0;for(const [o,ax] of [[u.head,'x'],[u.head,'z'],[fl,'z'],[fr,'z']]){far+=Math.abs(o.rotation[ax]);o.rotation[ax]*=1-e}u.body.rotation.x+=(-1.35-u.body.rotation.x)*e;fl.rotation.x+=(.9-fl.rotation.x)*e;fr.rotation.x+=(.9-fr.rotation.x)*e;left=Math.max(left,1);if(far<.05)a.gm=0;return}
       if(mode==='sit'){sitUp(g,true,dt,false);u.tail.rotation.x=kind==='ring'?.9:.2;u.head.rotation.y=.8*Math.sin(t*.4+a.seed)
         if(left<=0&&kind==='sifaka'&&Math.random()<.45){const far=perches.filter(q=>!busy.has(q)&&q!==at&&Math.hypot(q[0]-at[0],q[2]-at[2])>4&&Math.hypot(q[0]-at[0],q[2]-at[2])<30)
           if(leapDance(far[Math.floor(Math.random()*far.length)]))return}
         if(left<=0){const opts=perches.filter(q=>!busy.has(q)&&(kind==='sifaka'||!bough||!bough.seats.includes(q))&&!cuts(at,q)&&Math.hypot(q[0]-at[0],q[2]-at[2])<10);if(opts.length){to=opts[Math.floor(Math.random()*opts.length)];busy.add(to);mode='crouch';left=kind==='sifaka'?1.1:.6;if(kind!=='sifaka')g.rotation.y=Math.atan2(to[0]-p.x,to[2]-p.z)}else left=20}
         return}
       if(mode==='crouch'){
         if(kind==='sifaka'){
           // Shuffle round to put its back to the next tree, glancing over a shoulder at it, then gather to spring.
           const aim=Math.atan2(to[0]-p.x,to[2]-p.z),near=Math.max(0,Math.min(1,(.35-left)*4)),e=Math.min(1,dt*7)
           g.rotation.y+=wrapA(aim+Math.PI-g.rotation.y)*e;sitUp(g,true,dt,false);u.head.rotation.y+=(.9-u.head.rotation.y)*e
           u.body.position.y=.24-.06*near
         }else{sitUp(g,false,dt*3);u.body.position.y=.24-.08*Math.min(1,(.6-left)*3)}
         if(left<=0){busy.delete(at);from=[p.x,p.y,p.z];uu=0;const d=Math.hypot(to[0]-p.x,to[2]-p.z);dur=.5+d*.07;mode='air'}return}
       if(mode==='dance'){const tg=hops[hi];side=Math.atan2(tg[0]-from[0],tg[2]-from[2])+Math.PI/2;const last=hi===hops.length-1,first=hi===0,d=Math.hypot(tg[0]-from[0],tg[2]-from[2]),du=last?.5+d*.07:.58
         uu=Math.min(1,uu+dt/du);const arc=last?.6+d*.15:first?.25:.55
         p.set(from[0]+(tg[0]-from[0])*uu,from[1]+(tg[1]-from[1])*uu+Math.sin(Math.PI*uu)*arc,from[2]+(tg[2]-from[2])*uu)
         if(last){sifakaLeap(g,.42+.58*uu,side-Math.PI/2);g.rotation.y=side-Math.PI/2*Math.min(1,uu*3)}
         else{g.rotation.y+=wrapA(side-g.rotation.y)*Math.min(1,dt*9*(.2+uu));sitUp(g,true,dt*4,true);const [fl,fr,bl,br]=u.legs,s2=Math.sin(Math.PI*uu);bl.rotation.x=br.rotation.x=-1.2+.7*s2;fl.rotation.z=-1.25-.2*s2;fr.rotation.z=1.25+.2*s2;u.head.rotation.y=-1.2}
         if(uu>=1){from=[p.x,p.y,p.z];uu=0;hi++;if(hi>=hops.length){at=to;mode='sit';left=40+Math.random()*60;u.head.rotation.y=0}}
         return}
       if(mode==='air'){uu=Math.min(1,uu+dt/dur);const d=Math.hypot(to[0]-from[0],to[2]-from[2])
         p.set(from[0]+(to[0]-from[0])*uu,from[1]+(to[1]-from[1])*uu+Math.sin(Math.PI*uu)*(.6+d*.15),from[2]+(to[2]-from[2])*uu)
         if(kind==='sifaka')sifakaLeap(g,uu,Math.atan2(to[0]-from[0],to[2]-from[2]))
         else{u.body.position.y=.24;u.body.rotation.x=-.3*Math.cos(Math.PI*uu);u.legs.forEach((l,i)=>l.rotation.x=i<2?-1:1.1);u.tail.rotation.x=.1}
         if(uu>=1){if(kind==='sifaka')u.legs[0].rotation.z=u.legs[1].rotation.z=0
           at=to;mode='sit';left=30+Math.random()*60}}
     }
   })
 })
}

// Hamadryas baboons and geladas (Ethiopian Highlands, and geladas with the ibex). They walk on all fours at about walking
// pace, tails arched, then sit on their haunches to forage, picking at the ground hand to mouth (geladas graze grass this
// way, shuffling along sitting up) or to look about. Baboons on the rock piles sit up high; now and then one hops down to
// roam and another climbs up to a free rock. Like real troops they groom: one walks up behind a resting troop-mate, sits and
// picks through its fur with both hands for a minute or so, now and then eating a find, while the other sits with head
// bowed. Guesses: troop moves, how often they change rocks or groom, walk speed.
function baboonActor(x,y,z,a,kind){
 const g=group(scene,x,y,z,a),gel=kind==='gelada',male=kind==='male',c=gel?'#7a5a3c':male?'#b8b4aa':'#8f7f64',face=gel?'#3a2a22':male?'#d99a8a':'#634238'
 g.scale.setScalar(gel?.76:male?.91:.73)
 const body=g.userData.body=limb(g,0,.4,-.2,b=>{B(b,c,0,.034,.189,.177,.211,.341,round);B(b,c,0,.14,.444,male||gel?.208:.158,male||gel?.204:.172,.208,round)
   if(male||gel)for(const side of [-1,1]){
     for(let k=0;k<4;k++)B(b,gel?'#936a44':'#c9c3b7',side*(.119+.012*k),.164-.022*k,.338+.057*k,.071,.201,.083).rotation.x=.39
     if(male)B(b,'#b7746c',side*.05,.049,-.125,.064,.073,.034)
   }
   if(gel){
     B(b,'#b69870',0,.033,.578,.132,.132,.071)
     // Flush hourglass of bare chest skin, following the breast's curvature.
     const pos=[],idx=[]
     for(let i=0;i<=12;i++){
       const t=i/6-1,y=t*.083,width=.019+.035*S(pi*Math.abs(t)),j=i*3
       for(const x of [-width,0,width])pos.push(x,.033+y,.58+.071*Math.sqrt(1-(x*x+y*y)/(.132*.132)))
       if(i)idx.push(j-3,j-2,j,j-2,j+1,j,j-2,j-1,j+1,j-1,j+2,j+1)
     }
     const geo=new T.BufferGeometry()
     geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setIndex(idx);geo.computeVertexNormals()
     add(b,geo,'#b7463c',0,0,0,1,1,1)
   }})
 g.userData.head=limb(body,0,.26,.62,h=>{B(h,face,0,0,0,.1,.1,.12,round);B(h,face,0,-.061,gel?.12:.134,.066,.061,gel?.08:.114,round)
   B(h,'#35221d',0,-.083,gel?.187:.232,.047,.006,.014)
   for(const k of [-1,1])B(h,gel?'#cbb28b':face,k*.041,.037,.098,.039,.012,.015).rotation.z=-k*.11
   for(const side of [-1,1]){
     B(h,'#271811',side*.044,.018,.106,.015);B(h,'#271e1a',side*.024,-.043,gel?.193:.237,.009)
     B(h,face,side*.095,.012,-.018,.022,.032,.018)
     // Hair sweeps back from the brow. The male's silver cheeks stand out wide.
     if(!gel)B(h,male?'#d2cdc2':c,side*(male?.098:.074),-.03,-.045,male?.062:.04,male?.098:.07,male?.088:.07,round).rotation.z=side*(male?.25:.1)
   }
   if(!gel)B(h,male?'#a9a398':c,0,.036,-.035,.096,.069,.105,round)})
 if(gel){const lip=g.userData.lip=limb(g.userData.head,0,-.04,.19,p=>{B(p,'#d98c8c',0,-.015,.006,.052,.03,.014,round);B(p,'#eeeadc',0,-.048,.008,.044,.011,.009,round);for(const e of [-1,1])L(p,'#f2efe6',[e*.032,-.05,.01],[e*.03,-.085,.012],.008,cone)});lip.visible=false
   // Pale eyelids, bared when the brow is pulled back.
   const lids=g.userData.lids=limb(g.userData.head,0,.026,.093,p=>{for(const e of [-1,1]){const q=B(p,'#ecc3b3',e*.043,.017,0,.031,.021,.009,round);q.rotation.set(-.42,e*.38,-e*.16)}});lids.visible=false}
 if(male){
   // The mouth of a yawning male: roof and upper canines, and a lower jaw that swings down. Hidden while it is shut.
   const m=g.userData.maw=limb(g.userData.head,0,-.085,.05,p=>{B(p,'#7d2f35',0,-.018,.1,.054,.026,.092,round);for(const e of [-1,1])L(p,'#f4efdc',[e*.034,-.012,.135],[e*.037,-.082,.143],.0105,cone)})
   m.userData.jaw=limb(m,0,-.012,0,p=>{B(p,face,0,-.022,.082,.054,.026,.096,round);B(p,'#8f3b42',0,-.008,.084,.045,.02,.083,round);B(p,'#c9727a',0,.002,.075,.027,.014,.062,round);for(const e of [-1,1])L(p,'#f4efdc',[e*.029,-.004,.138],[e*.03,.04,.142],.0085,cone)})
   m.visible=false
 }
 const front=[-1,1].map(k=>limb(body,k*.1,0,.4,p=>monkeyLeg(p,c,.4,true)))
 const back=[-1,1].map(k=>limb(g,k*.1,.4,-.2,p=>monkeyLeg(p,c,.4,false)))
 g.userData.legs=[front[0],front[1],back[0],back[1]]
 g.userData.tail=limb(g,0,.44,-.29,p=>{
   L(p,c,[0,0,0],[0,.11,-.2],.034);B(p,c,0,.11,-.2,.035)
   L(p,c,[0,.11,-.2],[0,-.19,-.43],.024)
   B(p,gel?'#48342a':c,0,-.192,-.43,.036,.067,.034).rotation.x=.58
 })
 g.userData.species=gel?'gelada':'baboon'
 return g
}
// The gelada lip roll (SDZWA fact sheet "Gelada", Behavior, updated 2026-01-14: "Lip roll (Fedigan 1972): Intense threat
// display, used by both sexes. Draw the top lip up over the nose to expose the gum and upper teeth"; "threat displays are
// common", "aggression is typically minimal"). Now and then a sitting gelada turns its face to a troop-mate within a few
// metres, tips its head up and flips the upper lip back, flashing pink gums and pale upper teeth and canines, for a second
// or so. Estimates: how often (every 1-3 minutes per animal, when another is close), how long, the size of the flash.
function geladaLip(g,t,dt,mode,troop,st){
 const u=g.userData;if(u.lipNext===undefined)u.lipNext=30+Math.random()*120
 if(u.lipT>0){u.lipT-=dt;const k=Math.max(0,Math.min(1,(1.7-u.lipT)/.15,u.lipT/.2));if(u.lipTo)g.rotation.y+=wrapA(u.lipTo-g.rotation.y)*Math.min(1,dt*6)
   u.lip.visible=k>.02;u.lip.scale.set(1,Math.max(.05,k),1);u.head.rotation.x-=.4*k;u.head.rotation.y*=.8;if(u.lipT<=0){u.lip.visible=false;u.lipT=0}return}
 u.lipNext-=dt;if(mode==='walk'||u.lipNext>0)return
 const p=g.position,o=troop.find(q=>q!==st&&q.g&&q.g.userData.lip&&Math.hypot(q.g.position.x-p.x,q.g.position.z-p.z)<6)
 if(!o){u.lipNext=10;return}
 u.lipTo=Math.atan2(o.g.position.x-p.x,o.g.position.z-p.z);u.lipT=1.7;u.lipNext=60+Math.random()*120
}
// Hamadryas herding (SDZWA fact sheet "Hamadryas Baboon", Behavior & Ecology, updated 2026-01-14, after Kummer 1968b and
// Abegglen 1984: aggression by males "Toward females to maintain her presence within the OMU", "Initiated when female
// strays too far away", displays in order of escalation, first "Staring with raised brows"). Every minute or so a
// hamadryas male checks on the females nearest him; if one has wandered 7-25 m off he turns and stares straight at her,
// head up, and she hurries back to sit a step or two from him. Only the first, mildest display is shown. Estimates:
// how far is too far, how often he checks, how fast she comes back.
// Geladas graze sitting down. They pluck grass with one hand and then the other, and move on by shuffling forward on
// their haunches without standing up. Sources and guesses are in habitats/gelada.md.
// Between mouthfuls one may look at a neighbour and pull its brow back, baring its pale eyelids two or three times.
function geladaBrow(u,k){u.lids.visible=k>.03;u.lids.scale.y=Math.max(.05,k)}
function geladaGrazer(g,free,lawn){
 const u=g.userData,[fl,fr,bl,br]=u.legs,o={left:100+Math.random()*80,k:0,picks:4+Math.floor(Math.random()*5),hop:0,turn:0,look:0,out:0}
 const blade=u.blade||(u.blade=[fl,fr].map(l=>{const m=new T.Mesh(new T.ConeGeometry(.016,.13,5),new T.MeshLambertMaterial({color:'#8fae4e'}));m.position.set(0,-.41,.03);m.rotation.x=1.3;m.visible=false;l.add(m);return m}))
 const open=h=>{
   const p=g.position,x=p.x+Math.sin(h)*.75,z=p.z+Math.cos(h)*.75
   if(!free(x,z)||trunkGap(x,z)<.5||lawn&&Math.hypot((x-lawn[0])/lawn[2],(z-lawn[1])/lawn[3])>1)return false
   for(const a of ACTORS)if(a.g!==g&&a.g.visible&&Math.hypot(a.g.position.x-x,a.g.position.z-z)<.8)return false
   return true}
 u.low=1
 return (t,dt)=>{
   const p=g.position,e=Math.min(1,dt*7),set=(q,k,v,w=e)=>{q[k]+=(v-q[k])*w}
   o.left-=dt;let brow=0
   const ending=o.left<=0
   let lean=-.6,rise=0,hind=-1.4,hx=.72,hy=0,a=.25,b=.25,az=0,bz=0
   blade.forEach(m=>m.visible=false)
   if(o.hop>0){
     // One shuffle: lean forward on the hands, slide the haunches up, sit back.
     o.hop=Math.max(0,o.hop-dt);const q=1-o.hop/.62,v=Math.sin(Math.PI*q)
     g.rotation.y+=o.turn*dt/.62
     const step=Math.abs(o.turn)<.75?.2*v*v*dt/.31:0;p.x+=Math.sin(g.rotation.y)*step;p.z+=Math.cos(g.rotation.y)*step
     lean=-.6+.26*v;rise=.045*v;hind=-1.4+.42*v;a=.1+.35*q;b=a;hx=.45
     if(o.hop===0){o.hops--;if(o.hops>0)o.hop=.62;else{o.picks=4+Math.floor(Math.random()*6);o.k=0}o.turn=0;if(o.hop>0&&!open(g.rotation.y))o.hop=0,o.hops=0,o.picks=5,o.k=0}
   }else if(o.look>0){o.look-=dt;lean=-.8;hx=.55;hy=.8*Math.sin(t*.9)
     if(o.foe){const q=o.foe.position;o.stare+=dt;hy=Math.max(-1.25,Math.min(1.25,wrapA(Math.atan2(q.x-p.x,q.z-p.z)-g.rotation.y)));hx=.62
       const v=(o.stare-.8)/.55,n=Math.floor(v),w=v-n;if(v>0&&n<o.times)brow=Math.max(0,Math.min(1,w/.14,(.72-w)/.14));hx-=.12*brow}
     if(o.look<=0)o.foe=null
     if(o.look<=0){o.picks=5;o.k=0}}
   else{
     // Each hand takes its turn to pluck and carry the grass to the mouth.
     o.k+=dt/.62
     const n=Math.floor(o.k),q=o.k-n,up=Math.max(0,Math.sin(Math.PI*Math.min(1,Math.max(0,(q-.25)/.75))))**.8,arm=.25+.12*Math.sin(Math.PI*Math.min(1,q*4))-1.95*up
     if(n%2){b=arm;bz=-.3*up}else{a=arm;az=.3*up}
     blade[n%2].visible=q>.2&&q<.66
     hx=.72+.1*up+.04*Math.sin(t*15)*(1-up)
     if(n>=o.picks){
       if(ending)o.out+=dt
       else if(Math.random()<.24){o.look=1.5+Math.random()*2.5
         if(Math.random()<.55){for(const a of ACTORS){const q=a.g;if(q===g||!q.userData.lids||!q.visible)continue;const dx=q.position.x-p.x,dz=q.position.z-p.z
           if(Math.hypot(dx,dz)<5&&Math.abs(wrapA(Math.atan2(dx,dz)-g.rotation.y))<1.25){o.foe=q;break}}
           if(o.foe){o.stare=0;o.times=2+(Math.random()<.5?1:0);o.look=1.2+.55*o.times}}}
       else{
         const h=g.rotation.y,way=[0,.35,-.35,.8,-.8,1.4,-1.4,2.2,-2.2,3.1].find(d=>open(h+d))
         if(way===undefined){o.picks=n+5}
         else{o.turn=Math.max(-.8,Math.min(.8,way+(way?0:(Math.random()-.5)*.3)));o.hops=1+Math.floor(Math.random()*3);o.hop=.62}
       }
     }
   }
   if(ending&&!(o.hop>0))o.out+=dt
   p.y=H(p.x,p.z)
   set(u.body.rotation,'x',lean);set(u.body.position,'y',.13+rise)
   for(const l of [bl,br]){set(l.rotation,'x',hind);set(l.position,'y',.17+rise)}
   bl.rotation.z=-.16;br.rotation.z=.16
   const w=Math.min(1,dt*16);set(fl.rotation,'x',a,w);set(fr.rotation,'x',b,w);set(fl.rotation,'z',az,w);set(fr.rotation,'z',bz,w)
   set(u.head.rotation,'x',hx);set(u.head.rotation,'y',hy);u.tail.rotation.x=.12;set(u.tail.position,'y',.2+rise)
   u.shuffling=o.hop>0;geladaBrow(u,o.out<.5?brow:0)
   return o.out<.5
 }
}
// The males' tension yawn, a threat that shows off the canines. Sources and guesses are in habitats/hamadryas-baboon.md.
// A sitting male looks at another male, tips his head back, opens his jaw wide, holds it and shuts it again.
const BABOON_YAWN=4.4
function baboonYawn(g,k,face,dt){
 const u=g.userData,m=u.maw,s=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)}
 const open=s((k-.9)/1)*s((3.7-k)/.55)
 m.visible=open>.01;m.scale.set(1,Math.max(.05,Math.min(1,open*2.5)),1);m.userData.jaw.rotation.x=.95*open
 const e=Math.min(1,dt*5);u.head.rotation.y+=(face-u.head.rotation.y)*e;u.head.rotation.x+=((.8-.75*open)-u.head.rotation.x)*e
 u.yawn=open;return k<BABOON_YAWN
}
// The rock piles in the yard: {x,y,z,s,h} is the middle, ground height, radius and height. The troop walks round them, and
// climbs to the flat top in two leaps. Leaps, timing and footholds are guesses.
function rockYard(rocks,free,seats){
 const near=r=>r.s*.97+.22
 const top=(x,z)=>{let y=-1e9;for(const r of rocks)for(let k=0;k<3;k++)if(Math.hypot(x-r.x-k*.08*r.s,z-r.z+k*.07*r.s)<.84*r.s*(1-.16*k))y=Math.max(y,r.y+r.h*((k+.35)/3+.21));return y}
 const open=(x,z)=>free(x,z)&&rocks.every(r=>Math.hypot(x-r.x,z-r.z)>near(r)-.01)
 // Slide an animal round a rock it has walked into.
 const out=(p,a)=>{let hit=false;for(const r of rocks){const dx=p.x-r.x,dz=p.z-r.z,d=Math.hypot(dx,dz)||.01,q=near(r)-d;if(q<=0)continue;hit=true
   const side=Math.sin(a)*dz-Math.cos(a)*dx>0?1:-1,m=Math.min(q,.04);p.x+=dx/d*m+dz/d*side*m*.8;p.z+=dz/d*m-dx/d*side*m*.8}
   if(hit)p.y=H(p.x,p.z);return hit}
 const settle=(x,z)=>{for(let q=0;q<60;q++){const a=q*2.4,d=.35*Math.sqrt(q)*1.6;if(open(x+Math.cos(a)*d,z+Math.sin(a)*d))return [x+Math.cos(a)*d,z+Math.sin(a)*d]}return null}
 // Ground, foothold and rim for each seat. A seat buried in a taller neighbour has none.
 const ways=new Map
 seats.forEach((s,i)=>{const r=rocks[i];if(!r||top(s[0],s[2])>s[1]+.1)return
   for(let k=0;k<16;k++){const a=2.42+(k%2?1:-1)*Math.ceil(k/2)*Math.PI/8,c=Math.cos(a),n=Math.sin(a),bx=r.x+c*(near(r)+.1),bz=r.z+n*(near(r)+.1),mx=s[0]+c*.68*r.s,mz=s[2]+n*.68*r.s,ex=s[0]+c*.4*r.s,ez=s[2]+n*.4*r.s,my=r.y+r.h*.66
     if(open(bx,bz)&&top(mx,mz)<my+.1&&top(ex,ez)<s[1]+.1){ways.set(s,[[bx,H(bx,bz),bz],[mx,my,mz],[ex,s[1],ez],s]);break}}})
 return {open,out,settle,ways,top}
}
function baboonTroop(poly,free,seats,kinds,grd,lawn,rocks){
 const yard=rocks&&rockYard(rocks,free,seats)
 if(yard){free=yard.open
   // Anyone whose place is inside a rock starts on open ground beside it.
   grd=grd.map(([x,z,k])=>{const q=yard.settle(x,z);return q&&[...q,k]}).filter(Boolean)
   seats.forEach((s,i)=>{if(!yard.ways.has(s)){const q=yard.settle(s[0],s[2]);if(q)grd.push([...q,kinds[i]])}})
   kinds=kinds.filter((k,i)=>i>=seats.length||yard.ways.has(seats[i]));seats=seats.filter(s=>yard.ways.has(s))}
 const taken=new Set(),troop=[]
 const sitPose=(g,on,dt,pick,t)=>{const u=g.userData,[fl,fr,bl,br]=u.legs;u.body.rotation.x+=((on?-.95:0)-u.body.rotation.x)*Math.min(1,dt*5)
   // Sit right down: the rump rests on the ground, and the hips and tail come down with it.
   const seated=u.seated??(u.seated=mammalSupport(u.body,-.95)),drop=on?Math.max(0,.25-seated):0
   u.sat=(u.sat||0)+(drop-(u.sat||0))*Math.min(1,dt*5);if(!on&&u.sat<.0005)u.sat=0
   u.body.position.y+=((on?seated:.4)-u.body.position.y)*Math.min(1,dt*5)
   if(!u.low){u.tail.position.y=.44-u.sat;u.legs[2].position.y=u.legs[3].position.y=.4-u.sat}
   if(u.low){u.tail.position.y+=(.44-u.sat-u.tail.position.y)*Math.min(1,dt*6);for(const l of [bl,br]){l.position.y+=(.4-u.sat-l.position.y)*Math.min(1,dt*6);l.rotation.z*=1-Math.min(1,dt*6)}fl.rotation.z*=.9;fr.rotation.z*=.9;if(Math.abs(bl.position.y-.4+u.sat)<.001){u.tail.position.y=.44-u.sat;bl.position.y=br.position.y=.4-u.sat;for(const l of u.legs)l.rotation.z=0;u.low=0}}
   if(!on)return;const hip=u.low?Math.min(1,dt*7):1;bl.rotation.x+=(-1.02-bl.rotation.x)*hip;br.rotation.x+=(-1.02-br.rotation.x)*hip;u.tail.rotation.x=.3
   // The head levels out as the back comes upright, so a sitting animal looks ahead and not at the sky.
   const up=u.level=Math.min(1,-u.body.rotation.x/.95)
   if(pick){const c=Math.sin(t*2.2);fl.rotation.x=c>0?-.2+1.6*c:-.2;fr.rotation.x=.5;u.head.rotation.x=(1.15-.25*Math.max(0,c))*up}else{fl.rotation.x=fr.rotation.x=.6;u.head.rotation.x=.85*up}}
 const spot=()=>{for(let i=0;i<40;i++){const xs=poly.map(q=>q[0]),zs=poly.map(q=>q[1]),x=Math.min(...xs)+Math.random()*(Math.max(...xs)-Math.min(...xs)),z=Math.min(...zs)+Math.random()*(Math.max(...zs)-Math.min(...zs));if(free(x,z))return [x,z]}return null}
 const one=(x,y,z,kind,seat)=>{const hold={},st={g:null,mode:'',req:0,kind,food:0};troop.push(st);if(seat)taken.add(seat)
   actor(()=>baboonActor(x,y,z,Math.random()*6.3,kind),g=>{
     const u=g.userData;st.g=g;let mate=null
     const roam=roamer(g,poly,{speed:kind==='gelada'?.7:.9,leg:.4,swing:.5,bob:.03,graze:.5,pause:[4,12],space:1.2,turn:2,ground:H,
       spot:()=>st.want||spot(),interrupt:()=>st.now&&!(st.now=0),atGoal:at=>{if(at===st.want){st.want=null;st.start=1}return 0},
       extra:(g,t,dt,mode,a)=>{u.tail.rotation.x=mode==='walk'?-.1:.3;sitPose(g,mode!=='walk',dt,mode==='graze',t);if(mode==='look')u.head.rotation.y=.7*Math.sin(t*.5+a.seed);if(u.lip)geladaLip(g,t,dt,mode,troop,st)}})
     let grazer=null,meal=kind==='gelada'?4+Math.random()*25:1e9,at=seat,mode=seat?'seat':'ground',left=(seat?40:30)+Math.random()*60,from=null,to=null,uu=0,dur=.7,base=null
     const groomStart=p=>{const P=troop.find(q=>q!==st&&q.mode==='ground'&&q.g&&Math.hypot(q.g.position.x-p.x,q.g.position.z-p.z)<10);if(!P)return false
       const ry=P.g.rotation.y,bx=P.g.position.x-Math.sin(ry)*.6,bz=P.g.position.z-Math.cos(ry)*.6;if(!free(bx,bz))return false
       P.req=P.dur=45+Math.random()*40;mate=P;base=[bx,bz];mode='togroom';left=15;return true}
     let way=[],leap=false,hold=0,face0=null,stuck=0
     const brain=(a,t,dt)=>{
       const p=g.position;left-=dt;st.mode=mode
       if(kind==='male'&&(mode==='ground'||mode==='seat')){
         if(st.stare>0){st.stare-=dt;const F=st.tgt,q=F.g.position;g.rotation.y+=wrapA(Math.atan2(q.x-p.x,q.z-p.z)-g.rotation.y)*Math.min(1,dt*4);sitPose(g,true,dt,false,t)
           u.head.rotation.x=.72*u.level;u.head.rotation.y*=.85;u.herd=1;if(!F.call||F.call.m!==st)st.stare=Math.min(st.stare,1);if(st.stare<=0)u.herd=0;return}
         st.hn=(st.hn===undefined?20+Math.random()*40:st.hn)-dt
         if(st.hn<=0){st.hn=40+Math.random()*60;const dd=q=>Math.hypot(q.g.position.x-p.x,q.g.position.z-p.z)
           const F=troop.find(q=>q.kind==='female'&&q.g&&q.mode==='ground'&&!q.call&&dd(q)>7&&dd(q)<25&&!troop.some(m=>m!==st&&m.kind==='male'&&m.g&&Math.hypot(m.g.position.x-q.g.position.x,m.g.position.z-q.g.position.z)<Math.hypot(p.x-q.g.position.x,p.z-q.g.position.z)))
           if(F){const fq=F.g.position,d=dd(F);let to=null;for(const r of [1.6,2.4,3.2]){const X=p.x+(fq.x-p.x)/d*r,Z=p.z+(fq.z-p.z)/d*r;if(free(X,Z)){to=[X,Z];break}}
             if(to){st.stare=5+Math.random()*2;st.tgt=F;F.call={m:st,to,left:25}}}}}
       if(st.call&&mode==='ground'){mode=st.mode='come'}
       if(mode==='come'){const C=st.call,dx=C.to[0]-p.x,dz=C.to[1]-p.z,d=Math.hypot(dx,dz);C.left-=dt;u.come=1;sitPose(g,false,dt)
         if(d<.15||C.left<=0){mode='near';st.call=null;u.come=0;left=20+Math.random()*25;const m=C.m.g.position;g.rotation.y=Math.atan2(m.x-p.x,m.z-p.z);return}
         g.rotation.y+=wrapA(Math.atan2(dx,dz)-g.rotation.y)*Math.min(1,dt*5);const v=Math.min(d,1.5*dt);p.x+=dx/d*v;p.z+=dz/d*v;p.y=H(p.x,p.z)
         const ph=t*10;u.legs.forEach((l,i)=>l.rotation.x=.6*Math.sin(ph+((i===0||i===3)?0:Math.PI)));u.tail.rotation.x=-.1;return}
       if(mode==='near'){sitPose(g,true,dt,true,t);if(left<=0){mode='ground';left=20+Math.random()*40}return}
       if(st.req&&mode==='ground'){mode=st.mode='groomed';left=st.req;st.req=0}
       if(mode==='groomed'){sitPose(g,true,dt,false,t);u.head.rotation.x=1.3*u.level;u.head.rotation.y*=.95;if(left<=0){mode='ground';left=20+Math.random()*40}return}
       if(mode==='togroom'){let dx=base[0]-p.x,dz=base[1]-p.z;const d=Math.hypot(dx,dz)
         // Walk round the partner, not through it, to get behind it.
         const mx=mate.g.position.x-p.x,mz=mate.g.position.z-p.z,md=Math.hypot(mx,mz)
         if(d>.12&&md<.85&&(mx*dx+mz*dz)/(md*d)>.25){const way=mx*dz-mz*dx>0?1:-1,out=Math.max(0,.72-md)*2;dx=(-mz*way/md-mx/md*out)*d;dz=(mx*way/md-mz/md*out)*d}
         g.rotation.y+=wrapA(Math.atan2(dx,dz)-g.rotation.y)*Math.min(1,dt*4);sitPose(g,false,dt)
         if(left<=0||mate.mode!=='groomed'&&mate.req===0){mode='ground';left=20;return}
         if(d<.12){mode='groom';left=mate.dur-(15-left);g.rotation.y=mate.g.rotation.y;return}
         const v=Math.min(d,.8*dt);p.x+=dx/d*v;p.z+=dz/d*v;p.y=H(p.x,p.z);const ph=t*7;u.legs.forEach((l,i)=>l.rotation.x=.5*Math.sin(ph+((i===0||i===3)?0:Math.PI)));return}
       if(mode==='groom'){sitPose(g,true,dt,false,t);const [fl,fr]=u.legs;fl.rotation.x=.75+.3*Math.sin(t*3.1);fr.rotation.x=.75+.3*Math.sin(t*2.3+2);u.head.rotation.x=1.2*u.level;u.head.rotation.y=.25*Math.sin(t*.7)
         if(Math.sin(t*.9+a.seed)>.97){fr.rotation.x=1.5;u.head.rotation.x=.9*u.level}
         if(left<=0||mate.mode!=='groomed'){mode='ground';left=30+Math.random()*60}return}
       if(mode==='shuffle'){if(!grazer(t,dt)){mode='ground';left=20+Math.random()*30;meal=20+Math.random()*30;u.blade.forEach(m=>m.visible=false)}return}
       if(mode==='ground'&&kind==='gelada'){
         if(st.food>0){meal=Math.min(meal,st.food);st.food=0}
         meal-=dt
         if(meal<=0&&!st.want&&!st.start){
           // Geladas with a lawn go there to graze. The others graze where they stand.
           if(!lawn)st.start=1
           else for(let i=0;i<20&&!st.want;i++){const q=Math.random()*6.283,d=Math.sqrt(Math.random())*.85,x=lawn[0]+Math.cos(q)*lawn[2]*d,z=lawn[1]+Math.sin(q)*lawn[3]*d
             if(free(x,z)&&trunkGap(x,z)>.8&&!troop.some(m=>m!==st&&m.g&&Math.hypot(m.g.position.x-x,m.g.position.z-z)<1.4||m.want&&Math.hypot(m.want[0]-x,m.want[1]-z)<1.4))st.want=[x,z]}
           // The troop grazes together: the rest soon follow the first.
           if(st.want)st.now=1
           if(st.want)for(const m of troop)if(m!==st&&m.food!==undefined)m.food=2+Math.random()*10
           if(!st.want&&!st.start)meal=5}
         if(meal<-90){st.want=null;meal=20}
         if(st.start){st.start=0;mode=st.mode='shuffle';grazer=geladaGrazer(g,free,lawn);return}
       }
       if(mode==='ground'){roam(a,t,dt);if(left<=0){if(Math.random()<.5&&groomStart(p))return;if(!seats.length)left=30+Math.random()*60}if(left<=0&&seats.length){const s=seats.filter(q=>!taken.has(q)).sort((A,B)=>Math.hypot(A[0]-p.x,A[2]-p.z)-Math.hypot(B[0]-p.x,B[2]-p.z))[0]
           if(s){const b=yard.ways.get(s)[0];base=[b[0],b[2]];taken.add(s);at=s;mode='go';left=40}else left=30}return}
       if(mode==='go'){const dx=base[0]-p.x,dz=base[1]-p.z,d=Math.hypot(dx,dz);g.rotation.y+=wrapA(Math.atan2(dx,dz)-g.rotation.y)*Math.min(1,dt*4)
         sitPose(g,false,dt);if(left<=0){taken.delete(at);mode='ground';left=20;return}
         if(d<.15){way=[...yard.ways.get(at)].slice(1);from=null;mode='climb';return}
         const v=Math.min(d,.9*dt);p.x+=dx/d*v;p.z+=dz/d*v;p.y=H(p.x,p.z);const ph=t*7;u.legs.forEach((l,i)=>l.rotation.x=.5*Math.sin(ph+((i===0||i===3)?0:Math.PI)));return}
       if(mode==='climb'){
         if(!from){from=[p.x,p.y,p.z];to=way.shift();uu=0;const d=Math.hypot(to[0]-p.x,to[2]-p.z),y=Math.abs(to[1]-p.y);leap=y>.25;dur=leap?.3+.13*Math.hypot(d,y):Math.max(.1,d/.8);hold=leap?.3:0}
         const face=Math.atan2(to[0]-from[0],to[2]-from[2]),off=wrapA(face-g.rotation.y);if(Math.hypot(to[0]-from[0],to[2]-from[2])>.05)g.rotation.y+=off*Math.min(1,dt*7)
         sitPose(g,false,dt);u.head.rotation.y*=.9
         if(hold>0||Math.abs(off)>.5&&uu===0){hold-=dt;for(const l of u.legs)l.rotation.x*=.85;return}
         uu=Math.min(1,uu+dt/dur)
         // Going up, the leap rises before it moves in. Going down, it clears the edge first.
         const up=to[1]>from[1],flat=leap?(up?uu**1.6:1-(1-uu)**1.6):uu,tall=leap?(up?1-(1-uu)**1.9:uu**1.9):uu
         p.set(from[0]+(to[0]-from[0])*flat,from[1]+(to[1]-from[1])*tall+(leap?.12*Math.sin(Math.PI*uu):0),from[2]+(to[2]-from[2])*flat)
         if(leap){u.body.rotation.x=(up?-.4:.3)*Math.sin(Math.PI*uu);u.legs.forEach((l,i)=>l.rotation.x+=((i<2?-.8:.8)-l.rotation.x)*Math.min(1,dt*14))}
         else{const ph=t*7;u.legs.forEach((l,i)=>l.rotation.x=.5*Math.sin(ph+((i===0||i===3)?0:Math.PI)))}
         if(uu>=1){from=null;if(!way.length){if(p.y>H(p.x,p.z)+.3){mode='seat';left=40+Math.random()*80;face0=Math.random()*6.3}else{mode='ground';left=30+Math.random()*60}}}
         return}
       if(mode==='seat'){sitPose(g,true,dt,false,t);u.head.rotation.y=.8*Math.sin(t*.35+a.seed)
         if(face0!==null){const o=wrapA(face0-g.rotation.y);g.rotation.y+=Math.max(-1.6*dt,Math.min(1.6*dt,o));if(Math.abs(o)<.03)face0=null}
         if(left<=0){const w=yard.ways.get(at);if(troop.some(q=>q!==st&&q.g&&Math.hypot(q.g.position.x-w[0][0],q.g.position.z-w[0][2])<.7))left=8;else{taken.delete(at);way=[w[2],w[1],w[0]];from=null;mode='climb'}}}
     }
     // Lean with the hill on the ground, and stay level on a rock or in a leap.
     const lean=dt=>{const px=g.rotation.x,pz=g.rotation.z,w=Math.min(1,dt*6);if(mode==='seat'||mode==='climb')g.rotation.x=g.rotation.z=0;else catGrade(g);g.rotation.x=px+(g.rotation.x-px)*w;g.rotation.z=pz+(g.rotation.z-pz)*w}
     const live=yard?(a,t,dt)=>{brain(a,t,dt);lean(dt)
       if(mode==='seat'||mode==='climb')return
       // Give up on a place that a rock keeps the animal from reaching.
       if(yard.out(g.position,g.rotation.y)){stuck+=dt;if(stuck>5){stuck=0;st.now=1}}else stuck=Math.max(0,stuck-dt*.5)}:(a,t,dt)=>{brain(a,t,dt);lean(dt)}
     if(kind!=='male')return live
     let next=10+Math.random()*40,k=-1,look=0,back=0
     return (a,t,dt)=>{
       if(k>=0){k+=dt;sitPose(g,true,dt,false,t);u.head.rotation.x=st.hx
         if(!baboonYawn(g,k,look,dt)){k=-1;back=1;u.yawn=0;u.maw.visible=false}st.hx=u.head.rotation.x;return}
       const hx=u.head.rotation.x,hy=u.head.rotation.y;live(a,t,dt)
       // Ease from the yawn into whatever comes next.
       if(back>0){back=Math.max(0,back-dt);const w=Math.min(1,dt*5+(1-back)*.2);u.head.rotation.x=hx+(u.head.rotation.x-hx)*w;u.head.rotation.y=hy+(u.head.rotation.y-hy)*w}
       next-=dt
       if(next>0||(mode!=='seat'&&mode!=='ground')||st.stare>0||u.body.rotation.x>-.9||u.legs[0].rotation.x!==.6)return
       const o=troop.filter(q=>q!==st&&q.kind==='male'&&q.g).sort((A,B)=>A.g.position.distanceTo(g.position)-B.g.position.distanceTo(g.position))[0]
       look=o?wrapA(Math.atan2(o.g.position.x-g.position.x,o.g.position.z-g.position.z)-g.rotation.y):0
       if(Math.abs(look)>1.7){next=2+Math.random()*4;return}
       look=Math.max(-1.05,Math.min(1.05,look));k=0;st.hx=u.head.rotation.x;next=45+Math.random()*60}
   })}
 seats.forEach((s,k)=>one(s[0],s[1],s[2],kinds[k],s))
 grd.forEach(([x,z,kind])=>one(x,H(x,z),z,kind,null))
}

// Okapi Forest and the Malayan tapirs (Tiger Trail). Okapis walk their forest yard with a long, careful stride, stop to
// browse with neck stretched and ears turning, and look about. Tapirs amble head low, the short flexible snout wiggling as
// they sniff, and spend a good share of their time wading in the pond, as tapirs love water. Guesses: speeds, how often
// the tapirs go to the water.
// Shared ring profiles keep markings flush on tapering muscles, joints and muzzles.
// Each row gives height, fore/aft centre, radii, colour below and band slope.
function hoofHide(parent,rows){
 // Share each ring between its neighbours, even at a colour change. Keep
 // the same normal on either side of a stripe so the hide looks continuous.
 const bands=new Map(),steps=14,points=[],triangles=[]
 for(const [j,[y,z,w,d,color,slope=0]] of rows.entries()){
   for(let k=0;k<steps;k++){
     const phi=tau*k/steps
     points.push(w*C(phi),y+slope*S(phi),z+d*S(phi))
   }
   if(j===rows.length-1)break
   if(!bands.has(color))bands.set(color,[])
   const indices=bands.get(color)
   for(let k=0;k<steps;k++){
     const u=j*steps+k,n=j*steps+(k+1)%steps
     indices.push(u,n,u+steps,u+steps,n,n+steps)
   }
 }
 for(const indices of bands.values())triangles.push(...indices)
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(points,3));geo.setIndex(triangles);geo.computeVertexNormals()
 for(const [color,indices] of bands){
   const band=new T.BufferGeometry()
   band.setAttribute('position',geo.attributes.position);band.setAttribute('normal',geo.attributes.normal)
   band.setIndex(indices)
   add(parent,band,color,0,0,0,1,1,1)
 }
}
// The fore carpus is nearly straight. The hind stifle projects forward
// and narrows into a backward hock above the long cannon and short pastern.
function stripedLeg(parent,x,z,hip,c,w,zebra,stripe){
 return limb(parent,x,hip,z,p=>{
   const hind=z<0,dk=zebra?(stripe||'#211d1b'):'#281910',base=zebra?w:c
   const bend=hind?-.076:.013,thigh=hind?.064:-.023
   const rows=[
     [.245,0,.002,.003,base],[.16,0,.091,.13,base],
     [.075,0,.131,hind?.21:.153,zebra?dk:c,-.043],
     [.015,thigh*.2,.14,hind?.207:.15,base,-.04],
     [-.065,thigh*.53,.134,hind?.192:.142,zebra?dk:w,-.029],
     [-.112,thigh*.75,.124,hind?.177:.133,base,-.026],
     [-.168,thigh,.111,hind?.149:.119,zebra?dk:w,-.018],
     [-.21,thigh,.102,hind?.135:.11,base,-.021],
     [-.264,thigh*.55,.093,.102,zebra?dk:w,-.019],
     [-.307,thigh*.19,.08,.092,base,-.014],
     [-.36,bend*.58,.073,.082,zebra?dk:w,-.007],
     [-.402,bend*.84,.066,.078,base,-.011],
     [-.449,bend,.065,.079,zebra?dk:w,-.009],
     [-.49,bend,.066,.076,base,-.003],
     [-.54,bend*.95,.053,.058,zebra?dk:w,.005],
     [-.585,bend*.87,.046,.048,w,.003],
     [-.636,bend*.79,.043,.044,zebra?dk:w,.004],
     [-.669,bend*.72,.041,.043,w,.004],
     [-.72,bend*.65,.04,.042,zebra?dk:w,.002],
     [-.753,bend*.61,.04,.043,w],
     [-hip+.15,bend*.52,.049,.054,dk],
     [-hip+.113,bend*.44,.047,.052,base],
     [-hip+.062,.007,.046,.051,base]
   ]
   if(!zebra&&hind)for(const row of rows)if(row[0]>-.24&&row[5])row[5]*=-1
   hoofHide(p,rows)
   // Broad, flat bearing edge. One hoof for zebras, paired toes for okapis.
   for(const side of zebra?[0]:[-1,1]){
     const foot=group(p,side*.033,0,0),width=zebra?.074:.032
     foot.rotation.y=side*.085
     hoofHide(foot,[[-hip+.089,.005,width*.68,.051,dk],[-hip+.025,.024,width,.085,dk],[-hip,.024,width,.085,dk],[-hip,.024,0,0,dk]])
   }
 })
}
// During the normal stride compensate for the shortened vertical reach
// of a swinging leg. Only the lowest hoof should touch the ground.
function plantHooves(g){
 let reach=-Infinity
 for(const l of g.userData.legs){
   const a=l.rotation.x,s=S(a)
   reach=Math.max(reach,l.position.y*(C(a)-1)+s*.024+Math.abs(s)*.083)
 }
 const p=g.position
 p.y=H(p.x,p.z)+reach*g.scale.y
}
function okapiActor(x,z,a){
 const g=group(scene,x,H(x,z),z,a),c='#50291e',w='#efe3cc'
 B(g,c,0,1.13,.07,.31,.34,.74,round);B(g,c,0,1.215,.42,.279,.305,.31,round)
 // The pale bands turn up towards the sides of the haunch.
 const rows=[]
 for(let i=0;i<=18;i++){
   const a=pi*i/18,r=S(a)
   rows.push([1.08+.36*C(a),-.387,.318*r,.38*r,i>=5&&i<16&&i%2?w:c,.085*r])
 }
 hoofHide(g,rows)
 L(g,c,[0,1.22,-.72],[0,.66,-.81],.026);B(g,'#241914',0,.6,-.82,.049,.13,.05)
 g.userData.head=limb(g,0,1.3,.55,n=>{
   hoofHide(n,[[.54,.301,.099,.119,c],[.4,.232,.113,.146,c],[.2,.119,.145,.195,c],[.027,-.019,.19,.249,c],[-.17,-.132,.184,.22,c]])
   B(n,'#40251b',0,.55,.335,.137,.161,.209,round)
   B(n,'#674535',0,.49,.487,.105,.11,.158,round).rotation.x=.29
   B(n,'#28211c',0,.46,.601,.091,.065,.071,round)
   for(const k of [-1,1]){
     B(n,'#d8c0a2',k*.108,.516,.421,.035,.069,.157,round).rotation.x=.225
     B(n,'#251917',k*.13,.573,.408,.023,.028,.046)
     B(n,'#100c09',k*.147,.574,.416,.014,.018,.021)
     B(n,'#ead9bf',k*.159,.58,.418,.004)
     B(n,'#0f0c09',k*.045,.476,.657,.018,.011,.012)
   }})
 // Each ear turns about its own length, on a base that leans outwards.
 g.userData.ears=[-1,1].map(k=>{const e=limb(g.userData.head,k*.069,.645,.271,p=>{
   B(p,c,0,.13,0,.083,.159,.048,round);B(p,'#bd8f71',0,.149,.034,.055,.116,.022,round)});e.rotation.order='ZYX';e.rotation.z=-k*.56;return e})
 // The tongue is a chain of short tapering pieces laid along a curve (okapiTongue).
 g.userData.tongue=Array.from({length:8},(_,i)=>{const q=limb(g.userData.head,0,.43,.6,p=>L(p,'#3d3f5a',[0,0,0],[0,0,1],.023-.0014*i));q.visible=false;return q})
 g.userData.legs=[[-.171,.444],[.171,.444],[-.171,-.418],[.171,-.418]].map(([x,z])=>stripedLeg(g,x,z,.95,c,w,false))
 g.userData.species='okapi'
 return g
}
// The okapi's party trick: a dark tongue that "can be extended 25 cm beyond snout to groom whole body, even wiping the
// eyes, cleaning the ears and nostrils". Sources and guesses are in habitats/okapi.md. okapiTongue lays the tongue from
// the mouth round the cheek (sd = side) to a point sweeping up from under the eye (up 0) over it (.5) to the ear (1).
const okapiZ=typeof THREE==='undefined'?null:new THREE.Vector3(0,0,1)
function okapiTongue(u,sd,out,up){
 const T0=u.tongue;if(out<=.02){for(const q of T0)q.visible=false;return}
 const mix=(a,b,k)=>a+(b-a)*k,k=Math.max(0,Math.min(1,up)),a=k<.5?k*2:k*2-1
 const end=k<.5?[mix(.145,.168,a),mix(.5,.583,a),mix(.475,.42,a)]:[mix(.168,.15,a),mix(.583,.7,a),mix(.42,.315,a)]
 const from=[.05,.425,.625],bend=[.225,.42,.62],at=v=>{const w=1-v;return [0,1,2].map(i=>w*w*from[i]+2*w*v*bend[i]+v*v*end[i])}
 const d=new V();let p=at(0)
 T0.forEach((q,i)=>{const n=at((i+1)/T0.length*out);d.set(sd*(n[0]-p[0]),n[1]-p[1],n[2]-p[2]);const l=d.length();q.visible=true
   q.position.set(sd*p[0],p[1],p[2]);q.scale.set(1,1,Math.max(.001,l*1.12));q.quaternion.setFromUnitVectors(okapiZ,d.divideScalar(l||1));p=n})
}
// Its big ears turn separately, "so they can listen for sounds both in front and behind" (sources and guesses are in
// habitats/okapi.md). Each picks its own direction every few seconds; now and then both swing forward together.
function okapiEars(g,t,dt,mode){const u=g.userData,q=u.eq||(u.eq=[{at:0,left:1},{at:0,left:2}])
 u.both=(u.both??8)-dt;if(u.both<=0){u.both=9+Math.random()*14;for(const e of q){e.at=0;e.left=1.5+Math.random()*2}}
 q.forEach((e,i)=>{const k=i?1:-1,ear=u.ears[i];e.left-=dt
   if(e.left<=0){const w=Math.random();e.left=(mode==='walk'?1.8:1)+Math.random()*3.2;e.at=w<.42?Math.random()*.35:w<.72?.9+Math.random()*.6:1.9+Math.random()*.55;e.flick=Math.random()<.2?.45:0}
   e.now=(e.now||0)+(e.at-(e.now||0))*Math.min(1,dt*6.5);if(e.flick>0)e.flick-=dt
   ear.rotation.y=k*(e.now+(e.flick>0?.35*Math.sin(e.flick*42):0));ear.rotation.x=-.16*Math.sin(Math.min(Math.PI/2,e.now*.7))})}
// Every couple of minutes, standing or lying, an okapi turns its head and washes an eye with four slow licks. The last
// two run on up to the ear.
function okapiGroom(g,t,dt,mode,a){const u=g.userData,h=u.head;u.gr=(u.gr??60+Math.random()*90)-dt
 if(mode==='walk'||u.gr>0){okapiTongue(u,1,0,0);if(u.gr<0)u.gr=u.gr<-.5?90+Math.random()*90:0;return}
 const k=-u.gr,dur=8.6,e=Math.min(1,k*1.5,(dur-k)*1.5);if(k>dur){okapiTongue(u,1,0,0);u.gr=90+Math.random()*90;return}
 const sd=a.seed>4.5?1:-1,ease=v=>{v=Math.max(0,Math.min(1,v));return v*v*(3-2*v)};h.rotation.y=.7*sd*e;h.rotation.x=-.2*e
 const q=(k-.7)/1.8,n=Math.floor(q),c=q-n,on=q>=0&&n<4
 if(on){h.rotation.z=-sd*.1*Math.sin(Math.PI*c)*e;okapiTongue(u,sd,ease(c/.28)*ease((1-c)/.22),ease((c-.26)/.5)*(n<2?.62:1))}else{h.rotation.z*=.9;okapiTongue(u,1,0,0)}}
// Okapis mark by rubbing their necks on trees (SDZWA fact sheet "Okapi", Behavior & Ecology, updated 2026-01-14,
// Territorial Behavior: "Mark territory by rubbing necks on trees"). Now and then one walks up to a trunk, stands with the
// side of its neck against it and rubs, sliding the neck up and down the bark with a slow rocking of the body, for a few
// seconds. Estimates: how often (about 1 in 7 walks), how long, the motion.
function okapiRub(g,t,dt,mode){const u=g.userData,r=u.rub;if(!r)return false
 if(mode==='walk'){if(r.k>0){u.rub=null;u.head.rotation.set(0,0,0)}return false}
 const [X,Z]=r.at,d=Math.hypot(X-g.position.x,Z-g.position.z);if(d>.9){u.rub=null;return false}
 r.k+=dt;const e=Math.min(1,dt*3),f=[Math.sin(r.an),Math.cos(r.an)],sw=.09*Math.sin(r.k*2.2)*Math.min(1,r.k)
 g.rotation.y+=wrapA(r.an-g.rotation.y)*e;g.position.x+=(X+f[0]*sw-g.position.x)*e;g.position.z+=(Z+f[1]*sw-g.position.z)*e;g.position.y=H(g.position.x,g.position.z)
 u.head.rotation.y+=(r.side*.12-u.head.rotation.y)*e;u.head.rotation.z+=(-r.side*.22-u.head.rotation.z)*e;u.head.rotation.x=.05+.22*Math.sin(r.k*2.2+.6)*Math.min(1,r.k)
 if(r.k>r.dur){u.rub=null;u.head.rotation.set(0,0,0)}return true}
// Okapis lie down to rest (SDZWA fact sheet "Okapi", Behavior & Ecology, updated 2026-01-14: "Feeding peaks at mid-morn
// and late afternoon. 30-50% of the day spent resting"). At some stops an okapi folds its legs under it and lies down,
// neck up, for 2-5 minutes, looking about and now and then washing an eye with its tongue, then stands and walks on.
// Between the feeding peaks (11:30-15:00 on the zoo clock) about a third of stops end this way, otherwise about one
// in ten. Estimates: the hours, how often, how long, the pose (legs folded under, as hoofed animals lie).
function okapiLieHold(g){const u=g.userData,h=habitatClock().hour,mid=h>=11.5&&h<15
 if(Math.random()<(mid?.33:.1)){u.lie=120+Math.random()*180;return -(u.lie+.5)}return 0}
function okapiLie(g,t,dt,mode){const u=g.userData;if(mode==='walk')u.lie=0;else if(u.lie>0&&mode==='look')u.lie-=dt
 const on=u.lie>0&&mode==='look',was=u.lk>0;u.lk=Math.max(0,Math.min(1,(u.lk||0)+(on?dt/2.5:-dt/2.5)));u.lying=u.lk>=1?1:0
 if(u.lk>0){const k=u.lk*u.lk*(3-2*u.lk),fr=Math.min(1,u.lk*1.6),bk=Math.max(0,u.lk*1.6-.6),e=x=>x*x*(3-2*x)
   u.legs.forEach((l,i)=>l.rotation.x=i<2?1.55*e(fr):-1.5*e(Math.min(1,bk)));g.rotation.x=.12*(e(fr)-e(Math.min(1,bk)))
   g.position.y=H(g.position.x,g.position.z)-.35*e(fr)-.35*e(Math.min(1,bk))+.012*k*Math.sin(t*1.1);return true}
 if(was){g.rotation.x=0;u.legs.forEach(l=>l.rotation.x=0);g.position.y=H(g.position.x,g.position.z)}return false}
function okapis(poly,starts){
 const xs=poly.map(q=>q[0]),zs=poly.map(q=>q[1]),gs=[];let vis=null
 const seen=()=>{const out=[],rc=new T.Raycaster(),E=new T.Vector3(),O=new T.Vector3()
   for(const [tx,tz] of (typeof OKAPI_TRUNKS!=='undefined'?OKAPI_TRUNKS:[])){const n=nearest(tx,tz);if(!n||n.d>14)continue;E.set(n.X,n.Y+1.6,n.Z);O.set(tx,H(tx,tz)+1.5,tz)
     const L=E.distanceTo(O);rc.set(E,O.clone().sub(E).normalize());rc.far=L-.6
     if(!rc.intersectObjects(habitatObjects(),true).some(h=>!(h.object.material&&h.object.material.transparent)&&!gs.some(q=>{let o=h.object;while(o){if(o===q)return true;o=o.parent}return false})))out.push([tx,tz,Math.atan2(n.X-tx,n.Z-tz)])}return out}
 for(const [x,z,yaw] of starts){const me={g:null}
   roam(()=>okapiActor(x,z,yaw??Math.random()*6.3),poly,{speed:.9,leg:.95,swing:.35,bob:.03,gait:'pace',graze:.5,pause:[4,12],space:2.5,turn:1.2,
   spot:()=>{const g=me.g;if(g&&!vis)vis=seen();const tr=vis||[]
     if(g&&tr.length&&Math.random()<.15){const [tx,tz,va]=tr[Math.floor(Math.random()*tr.length)],side=Math.random()<.5?1:-1,an=va+side*Math.PI/2+(Math.random()-.5)*.6,f=[Math.sin(an),Math.cos(an)],sv=[Math.cos(an),-Math.sin(an)]
       const X=tx-f[0]*.75-sv[0]*.32*side,Z=tz-f[1]*.75-sv[1]*.32*side;if(insideBy(X,Z,poly,1)){g.userData.rub={at:[X,Z],an,side,k:0,dur:5+Math.random()*4};return [X,Z]}}
     for(let i=0;i<40;i++){const X=Math.min(...xs)+Math.random()*(Math.max(...xs)-Math.min(...xs)),Z=Math.min(...zs)+Math.random()*(Math.max(...zs)-Math.min(...zs));if(insideBy(X,Z,poly,1))return [X,Z]}return null},
   atGoal:(at,g)=>g.userData.rub&&at&&Math.hypot(at[0]-g.userData.rub.at[0],at[1]-g.userData.rub.at[1])<.1?-(g.userData.rub.dur+.5):okapiLieHold(g),
   rise:g=>g.userData.gr<0?8.8+g.userData.gr+(g.userData.lk>.05?2.8:0):g.userData.lk>.05?2.8:0,
   extra:(g,t,dt,mode,a)=>{if(!me.g){me.g=g;gs.push(g)}okapiEars(g,t,dt,mode);if(okapiRub(g,t,dt,mode))return;if(!okapiLie(g,t,dt,mode))plantHooves(g);okapiGroom(g,t,dt,mode,a)}})}
}
function tapirActor(x,z,a){
 const g=group(scene,x,H(x,z),z,a),k='#1c1b1a',w='#ecebe6'
 const back=group(g);back.rotation.x=-pi/2
 hoofHide(back,[[.848,.55,.011,.021,k],[.79,.585,.176,.22,k],[.672,.577,.286,.323,k],
   [.49,.602,.342,.36,w,-.104],[.277,.603,.388,.396,w],[.059,.602,.397,.389,w],
   [-.205,.607,.365,.378,k,-.123],[-.412,.62,.348,.369,k],[-.586,.62,.291,.312,k],
   [-.737,.593,.195,.22,k],[-.788,.597,.023,.061,k]])
 L(g,k,[0,.65,-.775],[0,.471,-.876],.035,cone)
 const head=g.userData.head=limb(g,0,.6,.615,h=>{
   stockProfile(h,k,[[-.054,0,.067,.085],[.076,.017,.198,.227],[.204,.015,.196,.205],
     [.317,-.012,.143,.136],[.408,-.058,.098,.093],[.441,-.071,.064,.066]])
   B(h,'#413630',0,-.114,.309,.081,.048,.097,round)
   for(const s of [-1,1]){
     B(h,w,s*.12,.219,.13,.05,.074,.024)
     B(h,k,s*.12,.208,.14,.046,.065,.024)
     B(h,'#785435',s*.175,.046,.29,.023);B(h,'#0e0b0b',s*.186,.047,.30,.014)
   }})
 g.userData.snout=limb(head,0,-.05,.37,p=>{
   hoofHide(p,[[.059,-.027,.082,.11,k],[-.021,.04,.1,.1,k],[-.08,.102,.081,.078,k],
     [-.144,.143,.064,.062,k],[-.194,.16,.059,.051,k],[-.195,.16,0,0,k]])
   B(p,'#574d47',0,-.195,.16,.06,.03,.049)
   for(const side of [-1,1])B(p,k,side*.025,-.21,.187,.014)
 })
 g.userData.legs=[[-.2,.4],[.2,.4],[-.2,-.45],[.2,-.45]].map(([lx,lz])=>limb(g,lx,.4,lz,p=>{
   const knee=lz<0?-.052:.009
   hoofHide(p,[[.277,0,.012,.018,k],[.12,0,.113,.147,k],[0,-knee*.68,.11,.136,k],
     [-.172,knee,.079,.092,k],[-.28,knee*.81,.065,.072,k],[-.359,.012,.077,.089,k]])
   p.userData.sole=true
   for(let i=-1;i<=(lz>0?2:1);i++)B(p,'#514844',Math.sign(lx)*i*.052,-.36,.072-.025*i*i,.029,.04,i===0?.083:.059)
 }))
 g.userData.species='tapir'
 return g
}
// Tapirs love water: one that walks into the pond wades in until only its back and head show, and lingers there a while,
// snout twitching above the surface. Guesses: the pond depth (about half a metre), how long they stay.
// Foraging zig-zag (SDZWA fact sheet "Tapir", Behavior & Ecology, updated 2026-01-14: "Walk with snout close to ground
// (detection of food, predators, other tapirs)"; "Move in zig-zag constantly foraging"; "Constantly foraging when awake").
// Half the time a tapir sets off, it forages instead of heading somewhere: head held low with the snout near the ground,
// it weaves along in short legs of about 1.6 m, alternately left and right, stopping a moment at each turn to sniff,
// for 6-10 legs. Estimates: leg length and angle, the sniff stops, how often it forages this way.
function tapirZig(poly,st,from){if(!st.n)return null
 for(const d of [0,.8,-.8,1.6,-1.6,2.4,-2.4,3.14]){const a=st.dir+d+st.side*.6,x=from[0]+Math.sin(a)*1.6,z=from[1]+Math.cos(a)*1.6
   if(insideBy(x,z,poly,1.2)){st.dir+=d;st.n--;st.side=-st.side;st.at=[x,z];return [x,z]}}
 st.n=0;return null}
// Sunbathing (SDZWA fact sheet "Tapir", Behavior & Ecology, updated 2026-01-14, photo caption: "Tapirs usually rest and
// hide in the forest during the day. However, this tapir living at the San Diego Zoo is taking advantage of its safe home
// by having a nice sunbathe"). While the sun is well up, about one stop in five a tapir lies down flat on its side, legs
// out, head down, and basks for a few minutes, breathing slowly, then rolls back up and walks on. Estimates: how often,
// how long, the pose (lying on its side, as in such photos), that any open spot is sunny enough.
function tapirSunUp(){const sp=habitatClock().sun;if(sp&&isFinite(sp.alt))return sp.alt>.25
 const h=habitatClock().hour;return h>=9&&h<16}
// Walking on the bottom (San Diego Zoo Animals & Plants "Tapir", read 2026-12-17: "a large pool provides a great
// place for the tapirs to take a dip. The animals don't swim; instead, they hold their breath, sink to the bottom, and
// walk!"). Once a tapir has stood in the pond a few seconds, half the time it sinks out of sight with a ring spreading
// where it went down, walks slowly along the bottom for 15-40 s (a faint swirl on the surface above it), then comes up
// again a few metres on with another ring. The pond is opaque, so under water it can't be seen. Estimates: how often, how
// long, the walking pace, the surface marks.
// Snorkelling (same zoo page, read 2026-12-29: the snout "can be used as a snorkel when the tapir is underwater"). Every
// few seconds of a dive it slows, tips its head back and pokes just the snout out for a few breaths. Estimates: how often,
// how long, the pose.
let tapirRingMat=null
function tapirRing(u){if(!u.rg){tapirRingMat=tapirRingMat||new T.MeshBasicMaterial({color:'#f2f4ee',transparent:true,depthWrite:false});u.rg=new T.Mesh(new T.RingGeometry(.42,.5,24),tapirRingMat.clone());u.rg.rotation.x=-Math.PI/2;scene.add(u.rg)}return u.rg}
// How far out in the pond a tapir is: under 1, its whole length is clear of the bank whichever way it faces.
function tapirOut(x,z,px,pz,pr){return Math.hypot((x-px)/(.8*pr-1.1),(z-pz)/(.6*pr-1.1))}
function tapirDive(g,t,dt,mode,u,px,pz,pr,py){const p=g.position
 if(mode==='walk'&&!u.dv)u.dvN=undefined
 if(!u.dv&&mode!=='walk'&&u.wet>.95&&!(u.bk>0)){u.dvN=(u.dvN??4+Math.random()*6)-dt;if(u.dvN<=0){u.dvN=1e9;if(Math.random()<.7&&tapirOut(p.x,p.z,px,pz,pr)<1.05){u.dv={k:0,dur:25+Math.random()*30,h0:u.head.rotation.x,next:6+Math.random()*4,end:0,s:0};u.rgk=1;u.rgx=p.x;u.rgz=p.z}}}
 if(u.dv){const V=u.dv;V.k+=dt;const e=Math.max(0,Math.min(1,V.k/1.5,(V.dur-V.k)/1.5)),k=e*e*(3-2*e);u.dk=k
   if(V.k>V.next){V.end=V.k+5+Math.random()*3;V.next=V.end+7+Math.random()*5;if(V.end>V.dur-3)V.end=0}
   V.s=Math.max(0,Math.min(1,V.s+(V.k<V.end?dt:-dt)/1.3));const up=V.s*V.s*(3-2*V.s),go=.3*(1-.6*up);u.snorkel=up
   u.head.rotation.x=V.h0*(1-k)-.95*up;u.snout.rotation.x=u.snout.rotation.x*(1-.75*up)-.9*up;g.rotation.x=-.2*up;u.head.rotation.y*=1-up;u.snout.rotation.y*=1-up
   if(V.k>1.5&&V.k<V.dur-1.5){const nx=p.x+Math.sin(g.rotation.y)*go*dt,nz=p.z+Math.cos(g.rotation.y)*go*dt
     if(tapirOut(nx,nz,px,pz,pr)<1||tapirOut(nx,nz,px,pz,pr)<tapirOut(p.x,p.z,px,pz,pr)){p.x=nx;p.z=nz}else g.rotation.y+=1.2*dt
     V.ph=(V.ph||0)+dt*7.3*go;const ph=V.ph;u.legs.forEach((l,i)=>l.rotation.x=.35*Math.sin(ph+((i===0||i===3)?0:Math.PI)))}
   p.y-=.65*k;u.diving=k>.9?1:0
   if(V.k>=V.dur){u.dv=null;u.dk=0;u.diving=0;u.snorkel=0;g.rotation.x=0;u.rgk=1;u.rgx=p.x;u.rgz=p.z;u.legs.forEach(l=>l.rotation.x=0)}}
 if(u.rgk>0||u.diving){const r=tapirRing(u);r.visible=true
   if(u.rgk>0){u.rgk=Math.max(0,u.rgk-dt/2.2);const s=1+(1-u.rgk)*3;r.position.set(u.rgx,py+.03,u.rgz);r.scale.set(s,s,1);r.material.opacity=.55*u.rgk}
   else{const n=u.snorkel,s=(.8+.15*Math.sin(t*2.7))*(1-.55*n),f=.5+.2*n;r.position.set(p.x+Math.sin(g.rotation.y)*f,py+.03,p.z+Math.cos(g.rotation.y)*f);r.scale.set(s,s,1);r.material.opacity=.16+.2*n+.05*Math.sin(t*4.1)}}
 else if(u.rg)u.rg.visible=false}
function tapirs(poly,starts,[px,pz,pr,py]){
 for(const [x,z] of starts){const zz={n:0,side:1,dir:0,at:null,g:null,on:false}
 roam(()=>{const g=tapirActor(x,z,Math.random()*6.3);zz.g=g;return g},poly,{speed:.7,leg:.4,swing:.4,bob:.02,graze:.6,pause:[5,15],space:2,turn:1.2,
   spot:()=>{const g=zz.g;if(zz.n>0&&zz.at){const q=tapirZig(poly,zz,zz.at);if(q)return q}zz.on=false
     if(g&&Math.random()<.5&&!(py!=null&&Math.hypot(g.position.x-px,g.position.z-pz)<pr)){zz.n=6+Math.floor(Math.random()*5);zz.side=Math.random()<.5?1:-1;zz.dir=g.rotation.y+(Math.random()-.5)*1.5;const q=tapirZig(poly,zz,[g.position.x,g.position.z]);if(q){zz.on=true;return q}}
     zz.n=0;if(Math.random()<.35){const an=Math.random()*6.3,r=Math.random()*.8;return [px+Math.cos(an)*r*(.8*pr-1.1),pz+Math.sin(an)*r*(.6*pr-1.1)]}
     for(let i=0;i<40;i++){const xs=poly.map(q=>q[0]),zs=poly.map(q=>q[1]),x=Math.min(...xs)+Math.random()*(Math.max(...xs)-Math.min(...xs)),z=Math.min(...zs)+Math.random()*(Math.max(...zs)-Math.min(...zs));if(insideBy(x,z,poly,1.5))return [x,z]}return null},
   atGoal:(at,g)=>{const b=zz.on&&zz.n>0?.5+Math.random()*.9:py!=null&&Math.hypot(g.position.x-px,g.position.z-pz)<pr*.75?-(20+Math.random()*25):0;if(b)return b
     if(tapirSunUp()&&Math.random()<.2){const u=g.userData;u.bask=150+Math.random()*150;u.bs=Math.random()<.5?1:-1;return -(u.bask+.5)}return 0},
   rise:g=>{const u=g.userData;return u.bk>.05?2.6:u.dv?Math.max(.5,u.dv.dur-u.dv.k+.5):0},
   extra:(g,t,dt,mode,a)=>{const u=g.userData;u.snout.rotation.x=.25*Math.sin(t*2.3+a.seed)+.15*Math.sin(t*5.1);u.snout.rotation.y=.2*Math.sin(t*1.7+a.seed)
     u.zk=Math.max(0,Math.min(1,(u.zk||0)+(zz.on?dt*1.5:-dt)))
     if(u.zk>0&&mode!=='look')u.head.rotation.x=.55*u.zk+(mode==='graze'?.15:.04*Math.sin(t*3))
     if(py!=null){const p=g.position,d=Math.hypot(p.x-px,p.z-pz);u.wet=(u.wet||0)+((d<pr*.8?1:0)-(u.wet||0))*Math.min(1,dt*1.2);if(u.wet>.01){const h=H(p.x,p.z);p.y=h+(py-.55-h)*u.wet};tapirDive(g,t,dt,mode,u,px,pz,pr,py)}
     if(mode==='walk')u.bask=0;else if(u.bask>0&&mode==='look')u.bask-=dt
     const lie=u.bask>0&&mode==='look'?1:0,was=u.bk>0;u.bk=Math.max(0,Math.min(1,(u.bk||0)+(lie?dt/2.2:-dt/2.2)));u.basking=u.bk>=1?1:0
     if(u.bk>0){const k=u.bk*u.bk*(3-2*u.bk),p=g.position;g.rotation.z=u.bs*1.42*k;p.y=H(p.x,p.z)+.34*k
       u.head.rotation.x=u.head.rotation.x*(1-k)+.05*k;u.head.rotation.z=-u.bs*.25*k;u.snout.rotation.x*=1-.7*k
       u.legs.forEach((l,i)=>l.rotation.x=(i<2?-.35:.4)*k);g.scale.y=1+.025*k*Math.sin(t*.9)}
     else if(was){g.rotation.z=0;u.head.rotation.z=0;g.scale.y=1;g.position.y=H(g.position.x,g.position.z)}}})}
}

// White-breasted cormorants of the African Marsh. On each nest one bird sits and its mate stands on the rim. Now and then the
// mate arranges the sticks, waggling one in its bill; the pair wind their necks round each other; or it waves its folded
// wings with its head thrown back. One bird dries its wings by the water and one swims low and dives. Sources and guesses
// are in habitats/african-marsh.md.
function cormorantActor(x,y,z,a,parent=scene){
 const g=group(parent,x,y,z,a),u=g.userData,ink='#22262b',back='#4b4138',edge='#2a2825',cream='#eee5d3',tan='#b98f66',bill='#a3957f'
 u.legs=[-1,1].map(s=>limb(g,s*.05,.17,-.01,p=>{L(p,ink,[0,.02,0],[0,-.155,.01],.017);for(const t of [-.5,0,.5])L(p,'#1b1d20',[0,-.158,.005],[t*.07,-.163,.09-.02*Math.abs(t)],.009);B(p,'#1b1d20',0,-.163,.05,.034,.005,.04,round)}))
 const body=u.body=limb(g,0,.17,0,b=>{
   B(b,ink,0,.16,.0,.093,.2,.098,round);B(b,back,0,.17,-.056,.072,.175,.062,round);B(b,cream,0,.265,.042,.07,.095,.062,round);B(b,ink,0,.03,-.02,.075,.09,.08,round)
   L(b,'#1b1d20',[0,.03,-.05],[0,-.13,-.075],.034);for(const s of [-.024,0,.024])L(b,ink,[s,-.05,-.068],[s*1.9,-.175,-.083],.014)})
 u.wings=[-1,1].map(s=>limb(body,s*.07,.3,-.02,p=>{B(p,back,s*.012,-.14,-.028,.032,.175,.074,round)
   for(let i=0;i<7;i++)for(let j=-1;j<=1;j++){const Y=-.03-.037*i,Z=-.028+j*.036+(i%2?.009:-.009),r=1-((Y+.14)/.175)**2-((Z+.028)/.074)**2;if(r>.06){const X=s*(.012+.032*Math.sqrt(r));B(p,edge,X-s*.0012,Y-.004,Z,.0026,.0245,.0205,round);B(p,'#584b40',X-s*.0004,Y,Z,.0024,.0215,.0178,round)}}L(p,'#1b1d20',[s*.004,-.2,-.05],[-s*.03,-.35,-.075],.022,cone)}))
 // Open wings, shown only while the bird dries them.
 u.open=[-1,1].map(s=>{const w=limb(body,s*.07,.29,-.02,p=>{L(p,back,[0,0,0],[s*.2,.055,0],.022);L(p,back,[s*.2,.055,0],[s*.36,.02,0],.017)
   for(let i=0;i<11;i++){const q=i/10,X=s*(.03+.34*q),Y=.05*Math.sin(Math.min(1,q*1.7)*1.571)-.02*q,l=.17+.07*q;B(p,i%2?'#2a2d31':'#373230',X+s*.028*q,Y-l*.48,-.006,.024,l*.54,.007,round).rotation.z=s*.32*q}});w.visible=false;return w})
 const neck=u.neck=limb(body,0,.325,.025,n=>{L(n,cream,[0,-.03,.004],[0,.13,.006],.043);L(n,ink,[0,-.03,-.022],[0,.13,-.014],.036)})
 const up=u.up=limb(neck,0,.125,0,n=>{L(n,cream,[0,-.01,.006],[0,.115,.006],.033);L(n,ink,[0,-.01,-.012],[0,.12,-.008],.031);B(n,cream,0,.004,.006,.041,.05,.04,round);B(n,ink,0,.004,-.013,.036,.05,.034,round)})
 u.head=limb(up,0,.125,0,h=>{B(h,ink,0,.022,.004,.034,.03,.05,round);B(h,tan,0,.004,.026,.031,.021,.036,round);B(h,'#e2b23a',0,-.002,.053,.02,.012,.016,round)
   L(h,bill,[0,.012,.045],[0,.008,.128],.0068);B(h,bill,0,.009,.056,.012,.011,.024,round);L(h,bill,[0,.011,.124],[0,-.008,.134],.006,cone);for(const s of [-1,1]){B(h,'#2fae97',s*.03,.022,.034,.0075);B(h,'#0d0f10',s*.0345,.022,.036,.0044)}})
 u.stick=limb(u.head,0,.006,.112,p=>{L(p,'#8b7a5e',[-.17,.004,0],[.15,-.006,.012],.0065);L(p,'#74885a',[.08,0,.006],[.17,.03,.01],.005);B(p,'#8d7bb4',.18,.034,.011,.012,.009,.009,round)});u.stick.visible=false
 // One pose: body lean, lower and upper neck, neck sway, look, bill tilt, open wings, waving wings.
 const q=u.q={b:.3,l:.25,p:-.3,r:0,y:0,h:0,o:0,w:0};u.want={...q}
 u.pose=(dt,rate=3)=>{const e=Math.min(1,dt*rate);for(const k in q)q[k]+=(u.want[k]-q[k])*e
   body.rotation.x=q.b;neck.rotation.set(q.l,q.y*.35,q.r);up.rotation.set(q.p,q.y*.3,q.r*.2);u.head.rotation.set(q.h-q.b-q.l-q.p,q.y*.6,-q.r*.9)
   const open=q.o>.04;u.open.forEach((w,i)=>{const s=i?1:-1;w.visible=open;w.rotation.set(-q.b*.6,s*(1-q.o)*1.35,s*(.1+(q.f||0)));w.scale.setScalar(.35+.65*q.o)})
   u.wings.forEach((w,i)=>{w.visible=!open;w.rotation.z=(i?1:-1)*q.w;w.rotation.x=.35*q.w})}
 u.set=o=>Object.assign(u.want,o);u.pose(1,1);u.species='White-breasted cormorant';return g}
function cormorantNest(x,y,z,seed){
 for(let i=0;i<46;i++){const a=i*2.4+seed,r=.2+.09*((i*7)%5)/5,h=y-.03+.13*(i/46),t=a+1.57+.5*Math.sin(i*5),l=.13+.05*(i%3);L(scene,['#a08d6c','#8b7a5e','#b5a381','#74885a','#7d6f59'][i%5],[x+r*Math.cos(a)-l*Math.cos(t),h+.02*Math.sin(i*3),z+r*Math.sin(a)-l*Math.sin(t)],[x+r*Math.cos(a)+l*Math.cos(t),h-.02*Math.sin(i*3),z+r*Math.sin(a)+l*Math.sin(t)],.0085)}
 B(scene,'#7b6c52',x,y-.01,z,.24,.06,.24,round)
 for(let i=0;i<7;i++){const a=i*.9+seed,r=.27;B(scene,i===3?'#f0a3a0':i%2?'#efece4':'#8d7bb4',x+r*Math.cos(a),y+.08,z+r*Math.sin(a),i%2?.045:.02,.009,.016,round).rotation.set(.2,a,.3)}}
function cormorantColony({nests,perch,lvl,edge}){
 const rnd=(a,b)=>a+Math.random()*(b-a),look=()=>{let n=0,y=0;return dt=>{if((n-=dt)<=0){n=rnd(1.5,6);y=rnd(-.9,.9)}return y}}
 nests.forEach(([x,y,z],i)=>{cormorantNest(x,y,z,i*1.7)
   const face=i?-1.1:-.1
   actor(()=>{const g=group(scene,x,y,z,face);g.userData.pair=[cormorantActor(0,-.03,-.02,0,g),cormorantActor(.235,.07,-.05,-.1,g)];g.userData.species='White-breasted cormorant';return g},g=>{
     const [sit,mate]=g.userData.pair.map(b=>b.userData),see=[look(),look()];sit.legs.forEach(l=>l.visible=false);sit.set({b:1.2,l:-.75,p:-.45});sit.pose(1,1);let act='rest',k=0,left=rnd(4,14),last=''
     const all=['sticks','twine','wave'];g.userData.seen={}
     return (A,t,dt)=>{k+=dt;const u=g.userData;u.act=act;u.seen[act]=1
       if(act==='rest'){sit.set({b:1.2,l:-.75,p:-.45,r:0,y:see[0](dt),h:0});mate.set({b:.3+.03*Math.sin(t*.7),l:.25,p:-.3,r:0,y:see[1](dt),h:0,w:0});mate.stick.visible=false
         if(k>left){act=pick(all.filter(q=>q!==last));last=act;k=0}}
       else if(act==='sticks'){
         // Pick a stick off one side of the nest, lift it, waggle it, lay it down on the other side and nudge it in.
         const bow=k<2.2||k>6.2,side=k<3.5?.5:-.9;mate.stick.visible=k>1.5&&k<7.6
         if(bow&&k<9)mate.set({b:.95,l:.75,p:.7,y:side,h:1.25+.1*Math.sin(t*9)*(k>7.6),r:0});else{mate.set({b:.25,l:.1,p:-.1,h:0,r:0,y:0});mate.q.y+=.05*Math.cos(t*10)*Math.min(1,Math.max(0,k-3),Math.max(0,6-k))}
         sit.set({y:-.7,h:k>7.6?.5:0});if(k>10){act='rest';k=0;left=rnd(12,35)}}
       else if(act==='twine'){
         // Necks up and crossed, each winding slowly round the other.
         const s=Math.sin(k*1.5),c=Math.cos(k*1.5),m=Math.min(1,k,Math.max(0,11-k));sit.set({b:1.05,l:-1.05+.3*c*m,p:.05,r:-(.82+.2*s)*m,y:.3*s,h:-.15});mate.set({b:.85,l:-.75-.3*c*m,p:-.1,r:(.82-.2*s)*m,y:-.3*s,h:-.1});if(k>11.5){act='rest';k=0;left=rnd(12,35)}}
       else{const on=k<7,f=Math.max(0,Math.sin(k*7.5));mate.set({b:.62,l:-.25,p:-.75,h:on?-1.05:0,y:0,r:0,w:0});if(on)mate.q.w=.75*f*Math.min(1,k);sit.set({y:.7,h:0});if(k>8){act='rest';k=0;left=rnd(12,35)}}
       sit.pose(dt,act==='twine'?4:2.5);mate.pose(dt,3)}})})
 perch.forEach(([x,y,z,a],i)=>actor(()=>cormorantActor(x,y,z,a),g=>{const u=g.userData,see=look();let mode=i?'dry':'rest',left=rnd(20,45);u.seen={}
   return (A,t,dt)=>{left-=dt;u.act=mode;u.seen[mode]=1
     if(mode==='dry'){u.set({b:.22,l:.15,p:-.25,y:see(dt)*.7,h:-.05,o:1,r:0});u.q.f=.06*Math.sin(t*2.1)*Math.max(0,Math.sin(t*.35));if(left<0){mode='preen';left=rnd(9,18)}}
     else if(mode==='preen'){const n=.12*Math.sin(t*6);u.set({b:.35,l:.05,p:.75,y:2.1*(i?1:-1),h:1.1+n,o:0,r:0});if(left<0){mode='rest';left=rnd(8,25)}}
     else{u.set({b:.3+.02*Math.sin(t*.8),l:.25,p:-.3,y:see(dt),h:0,o:0,r:0});if(left<0){mode=i||Math.random()<.3?'dry':'preen';left=mode==='dry'?rnd(35,80):rnd(9,18)}}
     u.pose(dt,2.4)}}))
 // The swimmer sits low with its back awash, bill tipped up. It leaps a little, dives, and comes up somewhere else.
 const spot=()=>edge(rnd(0,6.283),Math.sqrt(Math.random())*.74),[sx,sz]=spot(),float=lvl-.215
 actor(()=>cormorantActor(sx,float,sz,rnd(0,6)),g=>{const u=g.userData,p=g.position,see=look();let goal=spot(),v=0,mode='swim',k=0,next=rnd(8,20),down=0,rk=9,ring=null;u.legs.forEach(l=>l.visible=false);u.seen={}
   if(!cpu){ring=new T.Mesh(new T.RingGeometry(.9,1,36),new T.MeshBasicMaterial({color:'#dcebe4',transparent:true,opacity:0,depthWrite:false}));ring.rotation.x=-Math.PI/2;ring.visible=false;g.add(ring)}
   u.set({b:1.45,l:-1.1,p:-.35});u.pose(1,1)
   return (A,t,dt)=>{k+=dt;u.act=mode;u.seen[mode]=1
     let dx=goal[0]-p.x,dz=goal[1]-p.z;if(Math.hypot(dx,dz)<.25){goal=spot();dx=goal[0]-p.x;dz=goal[1]-p.z}
     const off=wrapA(Math.atan2(dx,dz)-g.rotation.y);g.rotation.y+=Math.max(-1.3*dt,Math.min(1.3*dt,off));v+=((mode==='under'?.55:mode==='dive'?.35:.24)*Math.max(0,Math.cos(off))-v)*Math.min(1,dt*2)
     p.x+=Math.sin(g.rotation.y)*v*dt;p.z+=Math.cos(g.rotation.y)*v*dt
     if(mode==='swim'){down+=(0-down)*Math.min(1,dt*2.4);u.set({b:1.45,l:-1.1,p:-.35,y:see(dt)*.6,h:-.18});if(k>next){mode='dive';k=0;rk=0}}
     else if(mode==='dive'){const q=Math.min(1,k/1.1);down=-.07*Math.sin(Math.min(1,q*2.2)*Math.PI)+.62*q*q;u.set({b:1.45+1.05*Math.min(1,q*1.6),l:-.2,p:.1,y:0,h:.9});if(k>1.1){mode='under';k=0;next=rnd(5,12)}}
     else{down+=(.62-down)*Math.min(1,dt*3);u.set({b:1.45,l:-1.1,p:-.35,h:-.1});if(k>next){mode='swim';k=0;next=rnd(12,30);rk=0}}
     p.y=float-down+.006*Math.sin(t*1.8);u.pose(dt,mode==='dive'?5:3)
     if(ring){rk+=dt;ring.visible=rk<2.4;if(ring.visible){ring.position.y=lvl+.015-p.y;ring.scale.setScalar(.12+rk*.36);ring.material.opacity=.5*(1-rk/2.4)}}
   }})
}
// The turtles in the pool below Rady Falls: Madagascar big-headed turtles and smaller West African mud turtles. They haul
// out on the little beach with necks stretched and hind legs spread to the sun, plod down to the water, paddle about with
// their backs awash, and dive for a while before a head comes up again. Sources and guesses are in habitats/rady-falls.md.
function riverTurtleActor(x,y,z,a,big){
 const g=group(scene,x,y,z,a),u=g.userData,shell=big?'#4d3d2b':'#3a3128',rim=big?'#5d4b35':'#463b2f',skin=big?'#76664c':'#5b5041',pale=big?'#c4aa72':'#a8946a',k=big?1.25:1
 g.scale.setScalar(big?1:.62)
 B(g,'#a48d5e',0,.035,0,.13,.022,.175,round);B(g,rim,0,.05,-.005,.158,.024,.208,round);B(g,shell,0,.06,-.005,.143,.084,.19,round)
 for(let i=-2;i<=2;i++)for(let j=-1;j<=1;j++){const zz=i*.066-.005,xx=j*(.078-.006*i*i),h=.06+.084*Math.sqrt(Math.max(0,1-(xx/.143)**2-((zz+.005)/.19)**2));B(g,j?(i%2?rim:shell):(i%2?shell:rim),xx,h-.006,zz,.034,.011,.03,round).rotation.set(i*.2,0,-j*.55)}
 u.head=limb(g,0,.058,.165,h=>{L(h,skin,[0,0,0],[0,.012,.1],.03*k);B(h,skin,0,.02,.125,.034*k,.028*k,.05*k,round);B(h,pale,0,.006,.138,.029*k,.015*k,.04*k,round);B(h,skin,0,.022,.125+.05*k,.013*k,.01*k,.012,round)
   for(const s of [-1,1]){B(h,'#cfae54',s*.026*k,.032,.15,.0068);B(h,'#15120e',s*.029*k,.033,.153,.0047)}})
 B(g,skin,0,.05,-.2,.012,.01,.035,cone).rotation.x=-1.4
 u.legs=[[-1,1],[1,1],[-1,-1],[1,-1]].map(([s,d])=>limb(g,s*.105,.045,d*.125,p=>{L(p,skin,[0,0,0],[s*.055,-.014,d*.012],.027);L(p,skin,[s*.055,-.014,d*.012],[s*.085,-.036,d*.03],.022);B(p,skin,s*.09,-.04,d*.035,.024,.007,.028,round)}))
 u.species=big?'Madagascar big-headed turtle':'West African mud turtle';return g}
function radyTurtles(beach,swim,lvl,log){
 const all=[],hill=(x,z)=>{const q=1-((x-beach[0])/beach[2])**2-((z-beach[1])/beach[3])**2;return q>0?lvl-.2+(beach[4]+.2)*Math.sqrt(q):-99}
 const inSwim=(x,z,m=1)=>((x-swim[0])/swim[2])**2+((z-swim[1])/swim[3])**2<m*m,rnd=(a,b)=>a+Math.random()*(b-a)
 beach[5].forEach(([hx,hz,big,wet],i)=>{const face=Math.PI+rnd(-.5,.5),door=[hx+(swim[0]+.6-hx)*.35,swim[1]+swim[3]*.62],s=big?1:.62,deep=lvl-.075*s-.012
   actor(()=>riverTurtleActor(hx,hill(hx,hz)-.004,hz,face,big),g=>{const u=g.userData,p=g.position,pit={v:0};let mode='bask',left=rnd(25,90),goal=null,down=0,dive=0,nextDive=rnd(8,20),ph=0,v=0,look=0,lt=0,ln=0,stuck=0
     if(wet){mode='swim';left=rnd(15,50);const q=[swim[0]+rnd(-.5,.5)*swim[2]+i*.3,swim[1]+rnd(-.4,.4)*swim[3]];p.set(q[0],deep,q[1])}
     const me={p,r:.19*s,u,ashore:()=>mode==='bask'||mode==='out'||mode==='in'};all.push(me)
     const ripple=limb(g,0,0,0,()=>{});if(!cpu){const m=new T.Mesh(new T.RingGeometry(.9,1,36),new T.MeshBasicMaterial({color:'#e3f3f0',transparent:true,opacity:0,depthWrite:false}));m.visible=false;ripple.add(m);u.ring=m}let rk=9
     return (A,t,dt)=>{const e=Math.min(1,dt*2.5),busy=all.some(o=>o!==me&&(o.u.mode==='out'||o.u.mode==='in'));left-=dt;u.mode=mode
       if((ln-=dt)<=0){ln=rnd(2.5,8);lt=rnd(-.6,.6)}look+=(lt-look)*Math.min(1,dt*1.6)
       let want=0,to=null
       if(mode==='bask'){if(left<=0&&!busy){mode='in';goal=door}}
       else if(mode==='in'){want=.055*(big?1.15:.9);to=goal;if(inSwim(p.x,p.z)||Math.hypot(p.x-door[0],p.z-door[1])<.12){mode='swim';left=rnd(45,110);goal=null}}
       else if(mode==='swim'){want=big?.15:.12;if(!goal||stuck>2.5){stuck=0;const an=rnd(0,6.283),q=Math.sqrt(Math.random())*.9;goal=[swim[0]+Math.cos(an)*swim[2]*q,swim[1]+Math.sin(an)*swim[3]*q]}to=goal
         nextDive-=dt;if(nextDive<=0){if(dive){dive=0;nextDive=rnd(12,30);rk=0}else{dive=1;nextDive=rnd(7,16)}}
         if(left<=0&&!dive&&!busy&&!all.some(o=>o!==me&&o.ashore()&&Math.hypot(o.p.x-hx,o.p.z-hz)<.3)){mode='out';goal=door}}
       else{want=goal===door?.13:.055;to=goal;dive=0}
       if(to){const dx=to[0]-p.x,dz=to[1]-p.z,d=Math.hypot(dx,dz);let off=wrapA(Math.atan2(dx,dz)-g.rotation.y)
         if(d<.09){if(mode==='out'){if(goal===door)goal=[hx,hz];else{mode='bask';left=rnd(70,170);goal=null;want=0}}else goal=null}
         // Go round another turtle in the way: head along its side, the shorter way to the goal.
         for(const o of all)if(o!==me){const X=o.p.x-p.x,Z=o.p.z-p.z,D=Math.hypot(X,Z),gap=D-me.r-o.r;if(gap<.12){const b=Math.atan2(X,Z),q=wrapA(b-Math.atan2(dx,dz));if(Math.abs(q)<1.5){off=wrapA(b+(q>0?-1:1)*(gap<.03?1.9:1.55)-g.rotation.y);stuck+=dt}
             if(gap<.03&&Math.cos(wrapA(b-g.rotation.y))>.1)want=0}}
         g.rotation.y+=Math.max(-.7*dt,Math.min(.7*dt,off));want*=Math.max(0,Math.cos(off))
         v+=(want-v)*Math.min(1,dt*2);p.x+=Math.sin(g.rotation.y)*v*dt;p.z+=Math.cos(g.rotation.y)*v*dt}
       else{v=0;if(mode==='bask'){const off=wrapA(face-g.rotation.y);g.rotation.y+=Math.max(-.25*dt,Math.min(.25*dt,off))}}
       down+=((dive?.17:0)-down)*Math.min(1,dt*1.3);const land=hill(p.x,p.z)-.004,float=deep-down+.004*Math.sin(t*1.7+i),ashore=land>float;p.y=Math.max(land,float)
       const f=.13*s,sl=ashore?Math.atan2(Math.max(hill(p.x+Math.sin(g.rotation.y)*f,p.z+Math.cos(g.rotation.y)*f),deep)-Math.max(hill(p.x-Math.sin(g.rotation.y)*f,p.z-Math.cos(g.rotation.y)*f),deep),2*f):0
       pit.v+=(sl-pit.v)*Math.min(1,dt*3);g.rotation.x=-pit.v+(dive&&down<.12?.25:0)*Math.min(1,down*12)
       ph+=v*dt*(ashore?26:19)/s;const bask=mode==='bask'
       u.legs.forEach((l,j)=>{const w=Math.sin(ph+(j===0||j===3?0:Math.PI)),b=j<2?1:-1,sd=j%2?1:-1;l.rotation.y+=((bask?(j>1?-sd*-.55:sd*-.25):(ashore?.4:.75)*w*sd)-l.rotation.y)*Math.min(1,dt*(bask?1.2:10));l.rotation.x+=((bask?0:ashore?-.22*Math.max(0,Math.cos(ph+(j===0||j===3?0:Math.PI))):.15*w*b)-l.rotation.x)*Math.min(1,dt*8)})
       u.head.rotation.x+=((bask?-.42+.05*Math.sin(t*.5+i):!ashore&&!dive?-.38:-.05)-u.head.rotation.x)*e;u.head.rotation.y+=((bask||v<.03?look:look*.3)-u.head.rotation.y)*e
       u.head.position.z+=((bask?.178:.16)-u.head.position.z)*e
       if(u.ring){rk+=dt;const m=u.ring;m.visible=rk<2.2;if(m.visible){ripple.matrixAutoUpdate=true;ripple.rotation.x=-g.rotation.x;waterRing(ripple,m,0);const q=(.08+rk*.28)/s;m.scale.setScalar(q);m.position.y=(lvl+.014-p.y)/s;m.material.opacity=.45*(1-rk/2.2)}}
     }})})}
// Gharials: one basks on the sandy bank, lying flat with its long thin jaws slowly gaping open, as crocodilians do to shed
// heat, while another drifts in the pool with only its back and snout above water, gliding in slow sweeps of its tail with
// its legs tucked back. Now and then the basker high-walks down and slides into the water and the swimmer hauls out to
// bask. Guesses: swim speed (about 0.35 m/s), bask lengths, how often they swap.
function gharialActor(x,y,z,a){
 const g=group(scene,x,y,z,a),c='#5d6b4a',dark='#495039'
 // Body ends at the neck. Long narrow jaws and tapering tail can now flex clear of the torso.
 B(g,c,0,.17,0,.318,.17,.91,round)
 for(let i=-4;i<=4;i++)for(const s of [-1,1])
   B(g,dark,s*.078,.33-.0032*i*i,i*.13,.048,.025,.071)
 const head=g.userData.head=limb(g,0,.17,.75,h=>{
   B(h,c,0,0,.1,.184,.115,.266,round)
   for(const s of [-1,1]){
     B(h,c,s*.096,.08,.195,.054,.058,.062);B(h,'#bb9e52',s*.132,.108,.215,.027)
     B(h,'#171614',s*.148,.114,.228,.009,.02,.008)
     for(let i=0;i<14;i++)L(h,'#e0daca',[s*.041,-.038,.34+i*.058],[s*.044,-.086,.34+i*.058],.009,cone)}
   L(h,dark,[0,-.01,.22],[0,-.025,1.16],.052)
   B(h,c,0,.008,1.18,.072,.068,.08,round)
   for(const s of [-1,1])B(h,'#312d1e',s*.026,.059,1.218,.014)})
 g.userData.jaw=limb(head,0,-.075,.2,j=>{
   L(j,dark,[0,0,0],[0,-.017,.958],.037)
   for(const s of [-1,1])for(let i=0;i<14;i++)
     L(j,'#ddd5be',[s*.035,-.001,.162+i*.058],[s*.046,.044,.162+i*.058],.008,cone)})
 const tail=[];let par=g,o=[0,.145,-.7]
 for(const [len,r,tip] of [[.5,.18,.124],[.5,.124,.067],[.45,.067,.006]]){
   const seg=limb(par,...o,p=>{
     for(let j=0;j<5;j++){
       const f=(j+.2)/5,w=r*(1-f)+tip*f
       for(const s of [-1,1])B(p,dark,s*w*.32,.94*w-.04*f,-f*len,.022,.28*w,.054)}
     const end=[0,-.04,-len]
     L(p,c,[0,0,0],end,r,new T.CylinderGeometry(tip/r,1,1,9))
     B(p,c,0,0,0,r,r*.87,r*.58)})
   tail.push(seg);par=seg;o=[0,-.04,-len]}
 g.userData.tail=tail
 g.userData.legs=[[-1,1],[1,1],[-1,-1],[1,-1]].map(([s,d])=>limb(g,s*.203,.124,d*.475,p=>{
   const elbow=[s*.16,-.033,-d*.12],ankle=[s*.211,-.094,d*.033]
   L(p,c,[0,0,0],elbow,.064);L(p,c,elbow,ankle,.046)
   B(p,dark,...ankle,.06,.031,.068)
   for(let i=-1;i<=1;i++)L(p,dark,ankle,[s*(.26+i*.034),-.122,.15],.014,cone)}))
 g.userData.species='gharial'
 return g
}
// Basking by the zoo's fact sheet (SDZWA "Gharial", Behavior & Ecology, updated 2026-01-14): "Gaping: resting with jaws
// wide open", "Common among basking gharials (10-20 minute periods with head raised ~20 degrees)"; "More hours are spent
// basking in cooler winter months"; "Winter months - bask from 9:00 AM until 4:00 PM"; "Fairly social; bask in groups".
// So a basker lies with its head lifted about 20 degrees and jaws wide for 10-20 minutes at a time, closing them for a few
// minutes between. From November to February, between 9:00 and 16:00 on the zoo clock, both gharials spend most of
// their time out on the banks. Estimates: the closed spells (3-8 min), which months count as winter, bask lengths.
// Hunting: a gharial lies still just under the surface until a fish swims past its snout, then snaps sideways at it.
// Sources and guesses are in habitats/gharial.md. The shoal lives in the same pool and keeps clear of the big bodies.
function gharialShoal(pool,w){
 const N=16,F=[],xs=pool.map(q=>q[0]),zs=pool.map(q=>q[1]),rnd=(a,b)=>a+Math.random()*(b-a),big=[]
 const wet=(x,z)=>insideBy(x,z,pool,.3)&&H(x,z)<w-.24
 const open=far=>{let best=null;for(let i=0;i<40;i++){const x=rnd(Math.min(...xs),Math.max(...xs)),z=rnd(Math.min(...zs),Math.max(...zs));if(!wet(x,z))continue;const d=nearest(x,z)?.d??9,k=far?-d:d+rnd(0,6);if(!best||k<best[1])best=[[x,z],k]}return best?best[0]:null}
 const mid=pool.slice(1).reduce((s,q)=>[s[0]+q[0]/(pool.length-1),s[1]+q[1]/(pool.length-1)],[0,0]),flock={at:null,next:0};let mesh
 actor(()=>{const g=group(scene,mid[0],w,mid[1],0);mesh=new T.InstancedMesh(cichlidShape(),new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}),N)
   mesh.frustumCulled=false;mesh.raycast=()=>{};const c=new T.Color();for(let i=0;i<N;i++)mesh.setColorAt(i,c.set(['#d9dcc6','#c3c9b0','#e4dfc4'][i%3]));g.add(mesh);g.userData.species='pool fish';g.userData.fish=F;return g},()=>{
   for(let i=0;i<N;i++){const q=open()||mid;F.push({p:new V(q[0],w-.2,q[1]),v:new V(),yaw:rnd(0,6.3),pit:0,roll:0,s:rnd(.95,1.3),at:null,next:0,ph:rnd(0,6.3),fast:0,cross:null,held:false,gone:0})}
   const l=new V(),E=new T.Euler(0,0,0,'YXZ'),Q=new T.Quaternion(),m=new T.Matrix4(),sc=new V()
   return (a,t,dt)=>{flock.next-=dt;if(flock.next<=0||!flock.at){flock.at=open()||mid;flock.next=rnd(10,22)}
     for(let i=0;i<N;i++){const f=F[i],p=f.p
       if(f.gone>0){f.gone-=dt;if(f.gone<=0){const q=open(true)||mid;p.set(q[0],H(...q)+.1,q[1]);f.v.set(0,0,0);f.at=null}}
       else if(!f.held){f.next-=dt;f.fast=Math.max(0,f.fast-dt)
         if(f.cross){f.at=f.cross;f.next=1}
         else if(f.next<=0||!f.at){const x=flock.at[0]+rnd(-1.4,1.4),z=flock.at[1]+rnd(-1.4,1.4),q=wet(x,z)?[x,z]:flock.at;f.at=[q[0],w-rnd(.12,.34),q[1]];f.next=rnd(2,6)}
         l.set(...f.at).sub(p);const d=l.length(),v=Math.min(f.fast>0?1.7:f.cross?.42:.3,d*2);if(d>1e-4)l.multiplyScalar(v/d)
         // Give the gharials room, except the one fish that strays past.
         if(!f.cross)for(const g of big){const dx=p.x-g.position.x,dz=p.z-g.position.z,s=Math.sin(g.rotation.y),c=Math.cos(g.rotation.y),z=Math.max(-2,Math.min(2,dx*s+dz*c)),ex=dx-s*z,ez=dz-c*z,e=Math.hypot(ex,ez);if(e<.8&&e>.001){l.x+=ex/e*(.8-e);l.z+=ez/e*(.8-e)}}
         l.clampLength(0,2);f.v.lerp(l,Math.min(1,dt*(f.fast>0?9:3)))
         const x=p.x+f.v.x*dt,z=p.z+f.v.z*dt;if(wet(x,z)){p.x=x;p.z=z}else if(!f.cross)f.at=null
         p.y=Math.max(H(p.x,p.z)+.07,Math.min(w-.07,p.y+f.v.y*dt));const g=Math.hypot(f.v.x,f.v.z);f.roll*=1-Math.min(1,dt*6)
         if(g>.02)f.yaw+=wrapA(Math.atan2(f.v.x,f.v.z)-f.yaw)*Math.min(1,dt*8);f.pit+=(Math.max(-.6,Math.min(.6,-Math.atan2(f.v.y,g+.05)))-f.pit)*Math.min(1,dt*5)}
       const go=f.held?0:Math.min(1,f.v.length()/.5);f.ph+=dt*(6+16*go);E.set(f.pit,f.yaw+(.08+.14*go)*Math.sin(f.ph),f.roll);Q.setFromEuler(E);sc.setScalar(f.gone>0?0:f.s);l.set(p.x-mid[0],p.y-w,p.z-mid[1]);mesh.setMatrixAt(i,m.compose(l,Q,sc))}
     mesh.instanceMatrix.needsUpdate=true}})
 return {F,big,wet}}
// The narrow-headed softshell turtle that shares the pool. It glides about, lumbers into a round sand pit on the bottom and
// wriggles itself under until only its snout shows. When a fish passes it shoots its long neck out about two feet and
// snaps. Sources and guesses are in habitats/gharial.md.
const SOFTSHELL_PIT=[7.1,453.5,.74]
function softshellActor(x,y,z,a){
 const g=group(scene,x,y,z,a),u=g.userData,c='#7d8260',dk='#5c6349',pale='#c3c096'
 u.body=limb(g,0,0,0,b=>{B(b,c,0,.05,0,.3,.05,.37,round);B(b,dk,0,.045,-.02,.33,.018,.4,round);B(b,'#878c69',0,.072,.02,.2,.036,.27,round)
   for(const s of [-1,1])for(let i=0;i<4;i++){const q=.05+.05*i,Z=.26-.13*i;L(b,pale,[s*q,.103-.006*i,Z],[s*(q+.035),.094-.007*i,Z-.1],.0075)}
   L(b,pale,[0,.101,.2],[0,.103,-.12],.006);B(b,dk,0,.04,-.4,.022,.014,.05,round)})
 u.flips=[[-1,1],[1,1],[-1,-1],[1,-1]].map(([s,d])=>limb(g,s*.24,.035,d*.22,p=>{L(p,c,[0,0,0],[s*.07,-.004,d*.03],.036);B(p,dk,s*.14,-.006,d*.05,.085,.012,.055,round).rotation.y=-s*d*.5}))
 // The neck is one unit long and stretched to reach. The head rides on its end.
 u.neck=limb(g,0,.05,.3,n=>{L(n,c,[0,0,0],[0,0,1],.043);for(const s of [-1,0,1])L(n,pale,[s*.022,.04-.0065*Math.abs(s),.02],[s*.02,.04-.006*Math.abs(s),1],.0045)})
 u.head=limb(g,0,.05,.4,h=>{B(h,c,0,0,.02,.047,.036,.085,round);B(h,c,0,0,-.05,.045,.043,.06,round);B(h,c,0,.004,.09,.024,.02,.05,round);L(h,dk,[0,.008,.12],[0,.012,.155],.0095)
   for(const s of [-1,1]){B(h,'#d9cf8a',s*.024,.024,.078,.0085);B(h,'#17150f',s*.027,.026,.08,.0055)}L(h,pale,[-.02,.03,-.03],[-.012,.026,.05],.005);L(h,pale,[.02,.03,-.03],[.012,.026,.05],.005)})
 u.reach=(len,pit=0,yaw=0)=>{const dx=Math.sin(yaw)*Math.cos(pit),dy=Math.sin(pit),dz=Math.cos(yaw)*Math.cos(pit);u.neck.scale.z=len;u.neck.rotation.set(-pit,yaw,0,'YXZ');u.head.position.set(dx*len,.05+dy*len,.3+dz*len);u.head.rotation.set(-pit,yaw,0,'YXZ')}
 u.reach(.12);u.species='Narrow-headed softshell turtle';return g}
function softshell(shoal,pool,w){
 const [cx,cz,R0]=SOFTSHELL_PIT;if(!insideBy(cx,cz,pool,.8)||H(cx,cz)>w-.36)return
 let bed=-99;for(let i=0;i<12;i++)for(const q of [.5,1])bed=Math.max(bed,H(cx+R0*q*Math.cos(i*.524),cz+R0*q*Math.sin(i*.524)))
 const sand=Math.min(bed+.02,w-.27),rnd=(a,b)=>a+Math.random()*(b-a),sm=q=>{q=Math.max(0,Math.min(1,q));return q*q*(3-2*q)}
 add(scene,new T.CylinderGeometry(1,1,1,32),'#75826d',cx,sand-.155,cz,R0+.05,.3,R0+.05)
 B(scene,'#e6d7ab',cx,sand-.02,cz,R0+.02,.028,R0+.02,new T.SphereGeometry(1,32,12))
 for(let i=0;i<22;i++){const a=i*2.4,q=R0*(.2+.72*((i*7%22)/22));B(scene,i%2?'#d2c193':'#f0e4bf',cx+q*Math.cos(a),sand+.028*Math.sqrt(1-(q/(R0+.02))**2)-.021,cz+q*Math.sin(a),.09,.006,.05,round).rotation.y=a}
 add(scene,new T.TorusGeometry(1,.075,8,36).rotateX(Math.PI/2),'#8d937a',cx,sand,cz,R0+.03,1,R0+.03)
 const N=nearest(cx,cz),face=(N?Math.atan2(N.X-cx,N.Z-cz):0)-.55,pt=new V(),xs=pool.map(q=>q[0]),zs=pool.map(q=>q[1])
 const deep=(x,z)=>insideBy(x,z,pool,.75)&&H(x,z)<w-.3,spot=()=>{for(let i=0;i<60;i++){const x=rnd(Math.min(...xs),Math.max(...xs)),z=rnd(Math.min(...zs),Math.max(...zs));if(deep(x,z)&&Math.hypot(x-cx,z-cz)>1.6&&Math.hypot(x-cx,z-cz)<5&&shoal.big.every(G=>{const X=x-G.position.x,Z=z-G.position.z,s=Math.sin(G.rotation.y),c=Math.cos(G.rotation.y),q=Math.max(-2.1,Math.min(2.1,X*s+Z*c));return Math.hypot(X-s*q,Z-c*q)>1.4}))return [x,z]}return [cx-2,cz]}
 actor(()=>{const g=softshellActor(cx,sand-.075,cz,face),u=g.userData;u.veil=limb(g,0,0,0,b=>{B(b,'#dfcfa2',0,.045,0,.36,.075,.43,round);for(let i=0;i<16;i++){const a=i*2.4,q=.3+.6*((i*7%16)/16);B(b,i%2?'#d3c293':'#eadcb4',.33*q*Math.cos(a),.045+.075*Math.sqrt(1-q*q),.4*q*Math.sin(a),.05,.008,.04,round)}})
   if(!cpu){u.puffs=[];for(let i=0;i<20;i++){const m=new T.Mesh(new T.SphereGeometry(1,10,7),new T.MeshBasicMaterial({color:'#cdbd92',transparent:true,opacity:0,depthWrite:false}));m.visible=false;g.add(m);u.puffs.push(m)}
     u.ring=new T.Mesh(new T.RingGeometry(.88,1,40).rotateX(-Math.PI/2),new T.MeshBasicMaterial({color:'#e3f3f0',transparent:true,opacity:0,depthWrite:false}));u.ring.visible=false;g.add(u.ring)}
   return g},g=>{const u=g.userData,p=g.position;shoal.turtle=g;let breath=rnd(50,150),mode='lie',k=0,wait=rnd(6,14),strikes=rnd(2,4)|0,bury=1,goal=null,f=null,hit=false,aim=[0,0,0],v=0,ph=0,left=0
   const snout=.13,rest=(e,len=.13)=>{u.len=(u.len??.12)+(len-(u.len??.12))*e;u.pit=(u.pit||0)*(1-e)+.12*bury*e;u.yaw=(u.yaw||0)*(1-e);u.reach(u.len,u.pit,u.yaw)}
   const drop=()=>{if(f){f.cross=null;f=null}},to=m=>{mode=m;k=0}
   return (A,t,dt)=>{k+=dt;breath-=dt;const e=Math.min(1,dt*4);u.mode=mode;u.bury=bury
     if(mode==='swim'||mode==='home'){left-=dt;bury=Math.max(0,bury-dt*.7);if(!goal)goal=mode==='home'?[cx,cz]:spot()
       let dx=goal[0]-p.x,dz=goal[1]-p.z,d=Math.hypot(dx,dz)
       if(mode==='swim'&&d<.5){if(left<0){mode='home';goal=[cx,cz]}else goal=spot()}
       if(mode==='home'&&d<.05){to('dig');v=0}
       // Slide along a gharial and round its end instead of swimming through it. Back off if one drifts close.
       let ax=dx/(d||1),az=dz/(d||1),px=0,pz=0;for(const G of shoal.big){const X=p.x-G.position.x,Z=p.z-G.position.z,s=Math.sin(G.rotation.y),c=Math.cos(G.rotation.y),q=Math.max(-2.1,Math.min(2.1,X*s+Z*c)),ex=X-s*q,ez=Z-c*q,E=Math.hypot(ex,ez);if(E<1.35&&E>.001&&G.position.y<w){const F=(1.35-E)*2.4,D=(goal[0]-G.position.x)*s+(goal[1]-G.position.z)*c;if(u.past?.G!==G||u.past.k<0)u.past={G,s:(X*s+Z*c)+D*.6<0?-1:1};u.past.k=2;let sd=u.past.s
           if(!insideBy(p.x+s*sd*.6,p.z+c*sd*.6,pool,.45))sd=u.past.s=-sd
           ax+=ex/E*F+s*sd*F*1.3;az+=ez/E*F+c*sd*F*1.3;if(E<1){px+=ex/E*(1-E)*.7;pz+=ez/E*(1-E)*.7}}}
       if(u.past)u.past.k-=dt;u.try=(u.try||0)+dt;if(mode==='swim'&&u.try>14){u.try=0;goal=spot()}
       const near=mode==='home'&&d<.9,off=wrapA((near&&d<.35?face:Math.atan2(ax,az))-g.rotation.y);g.rotation.y+=Math.max(-1.1*dt,Math.min(1.1*dt,off))
       const want=near?Math.min(.22,d*1.2):.36*Math.max(.12,Math.cos(off));v+=(want-v)*Math.min(1,dt*2)
       const h=near?Math.atan2(dx,dz):g.rotation.y,x=p.x+(Math.sin(h)*v+px)*dt,z=p.z+(Math.cos(h)*v+pz)*dt;if(insideBy(x,z,pool,.45)){p.x=x;p.z=z}else if(mode==='swim')goal=null
       const floor=Math.max(H(p.x,p.z)+.07,Math.hypot(p.x-cx,p.z-cz)<R0+.35?sand+.03:-99);p.y+=((near?floor:Math.max(floor,w-.24))-p.y)*Math.min(1,dt*1.6)
       ph+=dt*(2+v*9);u.flips.forEach((l,i)=>{const s=i%2?1:-1;l.rotation.y=s*.55*Math.sin(ph+(i<2?0:Math.PI));l.rotation.x=.35*Math.cos(ph+(i<2?0:Math.PI))});u.body.rotation.y=.03*Math.sin(ph);rest(e,.24)}
     else if(mode==='dig'){
       // Shuffle from side to side, flinging sand over the back, and settle.
       bury=sm((k-.8)/5);const q=Math.min(1,k,Math.max(0,6.4-k));g.rotation.y=(u.yaw0??=g.rotation.y)+.17*q*Math.sin(k*9);u.yaw0+=wrapA(face-u.yaw0)*Math.min(1,dt)
       p.y+=(sand+.03-.105*bury-p.y)*Math.min(1,dt*5);u.flips.forEach((l,i)=>{const s=i%2?1:-1;l.rotation.y=s*.7*q*Math.sin(k*9+i*1.6);l.rotation.x=-.5*q*Math.abs(Math.sin(k*4.5+i))});rest(e,.15)
       if(k>7){u.yaw0=undefined;to('lie');wait=rnd(12,24);strikes=2+Math.floor(Math.random()*2)}}
     else if(mode==='lie'){bury=1;rest(e,snout+.012*Math.sin(t*.6));if(!f&&breath<=0){to('breathe');u.from=[u.len,u.pit,u.yaw]}else
       if(!f&&k>wait){f=shoal.F.filter(q=>!q.held&&!(q.gone>0)&&!q.cross).sort((a,b)=>Math.hypot(a.p.x-cx,a.p.z-cz)-Math.hypot(b.p.x-cx,b.p.z-cz))[0]||null;k=0;if(!f)wait=8}
       if(f){const s=Math.sin(g.rotation.y),c=Math.cos(g.rotation.y);f.cross=[cx+s*.82,w-.17,cz+c*.82];pt.copy(f.p);g.worldToLocal(pt);const X=pt.x,Y=pt.y-.05,Z=pt.z-.3,L0=Math.hypot(X,Y,Z)
         if(L0<.6&&Z>.25&&Math.abs(X)<.28){aim=[Math.max(.2,L0-.14),Math.asin(Y/L0),Math.atan2(X,Z)];hit=Math.random()<.55;to('strike');u.done=false}
         else if(k>28){drop();k=0;wait=rnd(4,10)}}}
     else if(mode==='breathe'){
       // Snorkel: the neck slides up out of the sand until the nose is just clear of the water, gulps, and slides back down.
       const q=sm(k/5)*(1-sm((k-9.5)/5)),tip=1.12,far=(w+.02+.006*Math.sin(k*2.2)-p.y-.05)/Math.sin(tip)-.155,[l0,p0,y0]=u.from
       u.len=l0+(far-l0)*q;u.pit=p0+(tip-p0)*sm(q*1.6);u.yaw=y0*(1-q);u.reach(u.len,u.pit,u.yaw)
       if(u.ring){const z=.3+Math.cos(tip)*(far+.155),r=k<4.6?-1:((k-4.6)%2.4)/2.2;u.ring.visible=r>=0&&r<1&&k<11.5;u.ring.position.set(0,w+.006-p.y,z);u.ring.scale.setScalar(.03+.24*Math.max(0,r));u.ring.material.opacity=.55*(1-r)}
       if(k>15){if(u.ring)u.ring.visible=false;breath=rnd(180,330);to('lie');wait=rnd(8,20)}}
     else if(mode==='strike'){const q=sm(k/.12);u.len=snout+(aim[0]*(hit?1:.86)-snout)*q;u.pit=aim[1]*q;u.yaw=aim[2]*q;u.reach(u.len,u.pit,u.yaw)
       if(!hit&&k>.05&&f?.cross){f.cross=null;f.fast=1.6;f.at=[cx-2.6,w-.25,cz-.5];f.next=2}
       if(k>.12&&!u.done){u.done=true;if(hit){f.cross=null;f.held=true}}
       if(k>.24)to('draw')}
     else if(mode==='draw'){const q=1-sm(k/(hit?1.3:.7));u.len=snout+(aim[0]*(hit?1:.86)-snout)*q;u.pit=aim[1]*q+.12*(1-q);u.yaw=aim[2]*q;u.reach(u.len,u.pit,u.yaw)
       if(k>(hit?2.4:1)){if(hit&&f){f.held=false;f.gone=70+Math.random()*60}f=null;to(--strikes>0?'lie':'rise');wait=rnd(12,26)}}
     else if(mode==='rise'){bury=1-sm(k/2.2);p.y+=(sand+.03-.105*bury-p.y)*Math.min(1,dt*4);g.rotation.y+=.1*Math.sin(k*8)*dt*6;rest(e,.2);if(k>2.4){mode='swim';left=rnd(18,35);goal=spot()}}
     // Hold a caught fish crosswise at the snout, then draw it in.
     if(f?.held){const n=mode==='draw'?sm((k-1.2)/1):0;f.p.set(0,0,.15-.12*n);u.head.updateWorldMatrix(true,false);f.p.applyMatrix4(u.head.matrixWorld);f.v.set(0,0,0);f.yaw=g.rotation.y+u.yaw+Math.PI/2;f.pit=0;f.roll=.3}
     u.veil.visible=bury>.02&&mode!=='swim'&&mode!=='home';u.veil.scale.set(.7+.3*bury,Math.max(.02,bury),.7+.3*bury);u.veil.position.y=.002+.02*bury
     if(u.puffs){const on=mode==='dig'&&k<6||mode==='rise'&&k<1.6||mode==='strike'||mode==='draw'&&k<.5;u.puffs.forEach((m,i)=>{const q=((t*.55+i*.35)%1),a=i*2.4;m.visible=on||m.material.opacity>.02;m.position.set(Math.cos(a)*(.22+.24*q),.06+.12*q,Math.sin(a)*(.28+.26*q));m.scale.set(.09+.17*q,.03+.05*q,.09+.17*q);m.material.opacity+=((on?.2*(1-q):0)-m.material.opacity)*Math.min(1,dt*5)})}
   }})
}
// A male painted terrapin basking on a pale log at the pool's edge, craning its neck up at the sun, as in a visitor's
// photo from the zoo. Sources and guesses are in habitats/gharial.md.
function terrapinActor(x,y,z,a){
 const g=group(scene,x,y,z,a),u=g.userData,sh='#a09a7c',lt='#b4ad8d',bk='#26272a',skin='#4c4947',rust='#b0683f',ash='#c9c1b8'
 const top=(X,Z)=>.05+.098*Math.sqrt(Math.max(0,1-(X/.132)**2-((Z+.005)/.186)**2))
 u.body=limb(g,0,.055,0,b=>{B(b,'#c9b483',0,.036,0,.112,.024,.165,round);B(b,lt,0,.052,-.006,.15,.02,.2,round);B(b,sh,0,.05,-.005,.132,.098,.186,new T.SphereGeometry(1,20,7,0,6.2832,0,1.5708))
   // Three broken black stripes, and a black blotch on each rim plate.
   const bar=(X,z0,z1,r)=>{const n=3;for(let i=0;i<n;i++){const p=z0+(z1-z0)*i/n,q=z0+(z1-z0)*(i+1)/n;L(b,bk,[X,top(X,p)-r*.8,p],[X,top(X,q)-r*.8,q],r)}}
   for(const [z0,z1] of [[.15,.1],[.088,.03],[.018,-.045],[-.057,-.115]])bar(0,z0,z1,.016)
   for(const s of [-1,1])for(const [z0,z1] of [[.1,.045],[.033,-.03],[-.042,-.1]])bar(s*.07,z0,z1,.0145)
   for(let i=0;i<9;i++)for(const s of [-1,1]){const q=.35+i*.29;const X=s*.123*Math.sin(q),Z=-.005+.174*Math.cos(q);B(b,bk,X,top(X,Z)-.003,Z,.021,.0075,.018,round).rotation.set(.5*Math.cos(q),0,-s*.75*Math.sin(q))}
   B(b,skin,0,.045,-.2,.02,.014,.05,round).rotation.x=.25})
 // The neck is one unit long and stretched to reach; the head rides on its end.
 u.neck=limb(u.body,0,.05,.155,n=>{L(n,rust,[0,0,0],[0,0,1],.0245);for(const s of [-1,1])L(n,skin,[s*.011,-.0115,0],[s*.01,-.0115,1],.016)})
 u.head=limb(u.body,0,.06,.2,h=>{B(h,ash,0,.002,.012,.029,.026,.036,round);B(h,ash,0,.006,.044,.018,.0175,.03,round);B(h,'#39393b',0,.0115,.066,.0118,.0105,.0125,round);B(h,rust,0,-.004,-.016,.028,.026,.022,round)
   L(h,'#d8402f',[0,.0235,.004],[0,.0175,.056],.0068);B(h,'#d8402f',0,.0245,0,.0095,.005,.014,round)
   for(const s of [-1,1]){B(h,'#5b5a5c',s*.0135,.0135,.046,.0075,.0075,.0145,round);B(h,'#0d0d0f',s*.0185,.0145,.044,.005)}})
 u.lids=limb(u.head,0,0,0,h=>{for(const s of [-1,1])B(h,'#8d8882',s*.0182,.0145,.044,.0062)});u.lids.visible=false
 u.legs=[[-1,1],[1,1],[-1,-1],[1,-1]].map(([s,d])=>{const l=limb(g,s*(d>0?.098:.105),.07,d*.125,p=>{L(p,skin,[0,0,0],[s*.03,-.45,d>0?.022:-.03],.023);L(p,skin,[s*.03,-.45,d>0?.022:-.03],[s*.04,-.93,d>0?.035:-.05],.02)})
   const f=limb(g,s*(d>0?.138:.145),-.026,d*.125+(d>0?.04:-.052),p=>{B(p,skin,0,0,.008,.026,.009,.032,round);for(const k of [-1,0,1])L(p,'#2c2b2b',[k*.013,-.001,.034],[k*.016,-.005,.044],.0028)});f.rotation.y=s*(d>0?.35:2.6);return l})
 // up: 0 resting with the neck folded, 1 front raised and neck stretched.
 u.pose=(up,yaw=0,nod=0)=>{const tilt=.02+.21*up,len=.03+.15*up,pit=.1+.72*up+nod;u.body.rotation.x=-tilt;u.body.position.y=-.022+.034*up
   u.neck.scale.z=len;u.neck.rotation.set(-pit,yaw,0,'YXZ');u.head.position.set(Math.sin(yaw)*Math.cos(pit)*len,.05+Math.sin(pit)*len,.155+Math.cos(yaw)*Math.cos(pit)*len);u.head.rotation.set(-pit*.72+tilt*.3,yaw*1.35,0,'YXZ')
   u.legs.forEach((l,i)=>{l.position.y=u.body.position.y+.036+(i<2?1:-1)*.125*Math.sin(tilt);l.scale.y=l.position.y+.028})}
 u.pose(0);u.species='Painted terrapin';return g}
function terrapinLog(w,A,Z,sand){
 // A strip of sand down to the water, laid over the ground and tucked under at its rim.
 if(sand){const [sx,sz,rx,rz]=sand,v=[],ix=[],n=40,m=7;for(let j=0;j<=m;j++)for(let i=0;i<n;i++){const a=i/n*6.2832,q=j/m*(1+.09*Math.sin(3*a+1)+.06*Math.sin(5*a)),X=sx+rx*q*Math.cos(a),Y=sz+rz*q*Math.sin(a);v.push(X,H(X,Y)+(j===m?-.06:.035),Y);if(j<m){const p=j*n+i,k=j*n+(i+1)%n;ix.push(p,k,p+n,k,k+n,p+n)}}
   const s=new T.BufferGeometry();s.setAttribute('position',new T.Float32BufferAttribute(v,3));s.setIndex(ix);s.computeVertexNormals();s.setAttribute('uv',new T.Float32BufferAttribute(v.flatMap((q,i)=>i%3===0?[q,v[i+2]]:[]),2));add(scene,s,'#cfbc90',0,0,0,1,1,1)
   for(let i=0;i<9;i++){const a=i*2.4,q=.35+.5*((i*5%9)/9),X=sx+rx*q*Math.cos(a),Y=sz+rz*q*Math.sin(a);B(scene,i%2?'#a69c89':'#8f8778',X,H(X,Y)+.04,Y,.035+.008*(i%4),.022,.03+.01*(i%3),round)}}
 const yaw=Math.atan2(Z[0]-A[0],Z[2]-A[2]),len=Math.hypot(Z[0]-A[0],Z[2]-A[2]),lift=Math.atan2(Z[1]-A[1],len),log=group(scene,A[0],A[1],A[2],yaw);log.rotation.order='YXZ';log.rotation.x=-lift
 const c=new T.CylinderGeometry(.215,.175,len,14,9);c.rotateX(Math.PI/2);const p=c.attributes.position;for(let i=0;i<p.count;i++){const X=p.getX(i),Y=p.getY(i),z=p.getZ(i),a=Math.atan2(Y,X),k=1+.05*Math.sin(3*a+z*2)+.035*Math.sin(7*a+z*.8);p.setXYZ(i,X*k,Math.min(Y*k,.17),z)}c.computeVertexNormals()
 add(log,c,'#a89c88',0,-.17,len/2,1,1,1)
 for(let i=0;i<9;i++){const a=.35+i*.3,z=.15+(i*.37%1)*(len-1.1),r=.162+.036*(z+.3)/len;if(Math.sin(a)>.86)continue;L(log,i%2?'#7f7363':'#8c806e',[r*Math.cos(a),r*Math.sin(a)-.172,z],[(r+.006)*Math.cos(a+.05),(r+.006)*Math.sin(a+.05)-.172,z+.55+.1*(i%3)],.008)}
 L(log,'#9a8e7a',[-.12,-.1,len*.8],[-.32,.05,len*.87],.045)
 const at=len*.46;const rnd=(a,b)=>a+Math.random()*(b-a)
 actor(()=>{const g=terrapinActor(A[0]+Math.sin(yaw)*at,A[1]+Math.tan(lift)*at,A[2]+Math.cos(yaw)*at,yaw);g.rotation.order='YXZ';g.rotation.x=-lift;return g},g=>{const u=g.userData;let up=.8,goal=1,left=rnd(20,60),look=0,to=0,next=3,nod=0,nt=0,blink=rnd(2,6),shut=0
   return (a,t,dt)=>{const h=habitatClock().hour,day=h>8&&h<17.5
     if((left-=dt)<=0){goal=goal?0:1;left=goal?rnd(45,150):rnd(15,45)}
     if(!day)goal=0
     // The neck slides out slowly, over several seconds, and in a little faster.
     const s=Math.max(-dt*.3,Math.min(dt*.16,goal-up));up+=s
     if((next-=dt)<=0){next=rnd(5,16);to=rnd(-.55,.55);nt=rnd(-.12,.1)}
     look+=(to*(.25+.75*up)-look)*Math.min(1,dt*.9);nod+=(nt*up-nod)*Math.min(1,dt*.7)
     if((blink-=dt)<=0){shut=goal?.22:rnd(2,7);blink=shut+rnd(3,9)}shut-=dt;u.lids.visible=shut>0||!day;u.up=up;u.pose(up*up*(3-2*up),look,nod)}})
}
// Spots where a whole gharial fits under water, side-on to the nearest path: [x, z, heading].
function gharialLie(pool,w){let best=null
 for(let i=0;i<260;i++){const xs=pool.map(q=>q[0]),zs=pool.map(q=>q[1]),x=Math.min(...xs)+Math.random()*(Math.max(...xs)-Math.min(...xs)),z=Math.min(...zs)+Math.random()*(Math.max(...zs)-Math.min(...zs)),a=Math.random()*6.283,s=Math.sin(a),c=Math.cos(a)
   if(![-2.1,-1,0,1,2.1].every(k=>insideBy(x+s*k,z+c*k,pool,.35)&&H(x+s*k,z+c*k)<w-.4&&Math.hypot(x+s*k-SOFTSHELL_PIT[0],z+c*k-SOFTSHELL_PIT[1])>1.3)||Math.hypot(x-SOFTSHELL_PIT[0],z-SOFTSHELL_PIT[1])<3.2)continue
   const N=nearest(x,z),d=N?.d??9,side=N?Math.abs(Math.sin(a-Math.atan2(N.X-x,N.Z-z))):1,k=d+3*(1-side)+Math.random()*1.5;if(!best||k<best[1])best=[[x,z,a],k]}
 return best&&best[0]}
// Splash drops and a ring that stay put in the world. They live under the animal only while they show, then are freed.
function gharialSplash(g){const n=26,v=[];let f=null,at,geo,pts,ring,k=0
 return {go(x,y,z){if(!f){f=new T.Group();f.matrixAutoUpdate=false;at=new Float32Array(n*3);geo=new T.BufferGeometry();geo.setAttribute('position',new T.BufferAttribute(at,3))
     pts=new T.Points(geo,new T.PointsMaterial({color:'#dff0ea',size:.045,transparent:true,opacity:.85,depthWrite:false}));pts.frustumCulled=false
     ring=new T.Mesh(new T.RingGeometry(.9,1,40),new T.MeshBasicMaterial({color:'#e8f5ef',transparent:true,opacity:0,depthWrite:false}));ring.rotation.x=-Math.PI/2;f.add(pts,ring);g.add(f)}
     k=0;pts.visible=true;for(let i=0;i<n;i++){const a=Math.random()*6.283,r=.3+Math.random()*1.1;at[i*3]=x;at[i*3+1]=y;at[i*3+2]=z;v[i]=[Math.cos(a)*r,1+Math.random()*1.9,Math.sin(a)*r]}ring.position.set(x,y+.012,z)},
   step(dt,y){if(!f)return;if(k>2.4){g.remove(f);for(const m of f.children){m.geometry.dispose();m.material.dispose()}f=null;return}
     g.updateMatrixWorld();f.matrix.copy(g.matrixWorld).invert();f.matrixWorldNeedsUpdate=true
     k+=dt;const s=.15+k*.5;ring.scale.set(s,s,1);ring.material.opacity=Math.max(0,.5*(1-k/2.4))
     for(let i=0;i<n;i++){v[i][1]-=9.8*dt;for(let j=0;j<3;j++)at[i*3+j]+=v[i][j]*dt;if(at[i*3+1]<y)at[i*3+1]=y-1}geo.attributes.position.needsUpdate=true;if(k>1)pts.visible=false}}}
// One spell of hunting: turn and sink, lie still, strike when the fish is beside the jaws, then swallow it or lose it.
function gharialHunt(g,t,dt,w,shoal,splash){const u=g.userData,h=u.hunt,p=g.position,sm=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)},ease=(o,k,v,r)=>o[k]+=(v-o[k])*Math.min(1,dt*r)
 const loc=(x,z)=>{const s=Math.sin(g.rotation.y),c=Math.cos(g.rotation.y);return [p.x+c*x+s*z,p.z-s*x+c*z]}
 h.k+=dt;ease(p,'y',w-.42,.8);u.legs.forEach((l,i)=>{ease(l.rotation,'x',0,2);ease(l.rotation,'y',(i%2?1:-1)*.55,1)});u.tail.forEach((s,i)=>ease(s.rotation,'y',.03*Math.sin(t*.35-i),1.2))
 if(h.step==='turn'){const off=wrapA(h.yaw-g.rotation.y);g.rotation.y+=Math.max(-.3*dt,Math.min(.3*dt,off));if(Math.abs(off)<.02&&Math.abs(p.y-w+.42)<.02){h.step='still';h.k=0;h.wait=5+Math.random()*6}return true}
 if(h.step==='still'){ease(u.head.rotation,'x',0,2);ease(u.head.rotation,'y',0,2);ease(u.jaw.rotation,'x',.03,2)
   if(!h.f&&h.k>h.wait){const free=shoal.F.filter(f=>!f.held&&!(f.gone>0)&&!f.cross);h.f=free.sort((a,b)=>a.p.distanceTo(p)-b.p.distanceTo(p))[0]||null;h.side=0;h.k=0
     if(!h.f)return false;h.leg=0;const q=loc(0,1.5);h.side=(h.f.p.x-p.x)*Math.cos(g.rotation.y)-(h.f.p.z-p.z)*Math.sin(g.rotation.y)<0?-1:1;h.far=loc(h.side*1.15,1.75);h.pass=loc(-h.side*1.2,1.4);if(!shoal.wet(...h.far)){h.far=loc(h.side*.6,2.1)}}
   if(h.f){const f=h.f,to=h.leg?h.pass:h.far;f.cross=[to[0],w-.23,to[1]]
     const dx=f.p.x-p.x,dz=f.p.z-p.z,s=Math.sin(g.rotation.y),c=Math.cos(g.rotation.y),x=dx*c-dz*s,z=dx*s+dz*c
     if(!h.leg&&Math.hypot(f.p.x-to[0],f.p.z-to[1])<.25)h.leg=1
     if(h.leg&&Math.abs(x)<.36&&z>1.15&&z<1.8){h.step='strike';h.k=0;h.aim=Math.atan2(x,z-.75);h.hit=Math.random()<.6}
     else if(h.k>25){f.cross=null;h.f=null;h.k=0;h.wait=4}}
   return true}
 const f=h.f
 if(h.step==='strike'){const k=h.k
   u.head.rotation.y=h.aim*(h.hit?1:.72)*sm(k/.13);u.jaw.rotation.x=.42*sm(k/.09)*(1-sm((k-.13)/.06));u.head.rotation.x=-.06*sm(k/.13)
   if(!h.hit&&k>.05&&f.cross){f.cross=null;f.fast=1.6;const q=loc(-h.side*4,3.5);f.at=[q[0],w-.25,q[1]];f.next=2}
   if(k>.17&&!h.done){h.done=true;const q=g.userData.head.localToWorld(new V(0,0,.85));splash.go(q.x,w,q.z);if(h.hit){f.cross=null;f.held=true}}
   if(h.done&&h.hit)gharialHold(g,f,.85,0)
   if(k>.45){h.step=h.hit?'gulp':'miss';h.k=0}
   return true}
 if(h.step==='gulp'){const k=h.k,up=sm(k/.9)*(1-sm((k-4.6)/1.1)),c=(k-1.1)/1.1,i=Math.floor(c),q=c-i,on=k>1.1&&i<3?Math.sin(Math.PI*Math.min(1,q/.55)):0
   ease(u.head.rotation,'y',0,2.5);u.head.rotation.x=-.06*(1-up)-.52*up-.16*Math.max(0,on);u.jaw.rotation.x=.05*up+.3*Math.max(0,on)
   const far=k<1.1?0:Math.min(3,i+sm(q/.5));if(f.held){gharialHold(g,f,.85-.26*far,far/3);if(far>=2.95){f.held=false;f.gone=70+Math.random()*60}}
   if(k>5.8){h.f=null;h.done=false;h.n--;h.step='still';h.k=0;h.wait=14+Math.random()*16;return h.n>0}
   return true}
 ease(u.head.rotation,'y',0,2);ease(u.head.rotation,'x',0,2);ease(u.jaw.rotation,'x',.03,4)
 if(h.k>2){h.f=null;h.done=false;h.n--;h.step='still';h.k=0;h.wait=9+Math.random()*12;return h.n>0}
 return true}
// The fish held crosswise in the jaws, turning head first down the throat as it is swallowed.
function gharialHold(g,f,z,turn){const h=g.userData.head;h.updateWorldMatrix(true,false);f.p.set(0,-.045,z).applyMatrix4(h.matrixWorld);f.v.set(0,0,0);f.yaw=g.rotation.y+h.rotation.y+Math.PI/2*(1+turn);f.pit=-h.rotation.x*-turn;f.roll=.2*(1-turn)}
const gharialWinter=()=>{const {month:m,hour:h}=habitatClock();return (m>=10||m<=1)&&h>=9&&h<16}
function gharials(pool,w,banks){
 const roles=[{bask:true,bank:banks[0]},{bask:false,bank:null}]
 if(!banks.length)return
 const xs=pool.map(q=>q[0]),zs=pool.map(q=>q[1])
 const inPool=()=>{for(let i=0;i<40;i++){const x=Math.min(...xs)+Math.random()*(Math.max(...xs)-Math.min(...xs)),z=Math.min(...zs)+Math.random()*(Math.max(...zs)-Math.min(...zs));if(insideBy(x,z,pool,1.4)&&Math.hypot(x-SOFTSHELL_PIT[0],z-SOFTSHELL_PIT[1])>3)return [x,z]}return [6.5,457]}
 // Go round the softshell's sand pit: one point to pass beside it, then straight on.
 const mx=pool.slice(1).reduce((s,q)=>s+q[0],0)/(pool.length-1),mz=pool.slice(1).reduce((s,q)=>s+q[1],0)/(pool.length-1)
 const round=(p,q)=>{const [X,Z]=SOFTSHELL_PIT,dx=q[0]-p.x,dz=q[1]-p.z,k=((X-p.x)*dx+(Z-p.z)*dz)/(dx*dx+dz*dz||1),ex=p.x+dx*k-X,ez=p.z+dz*k-Z,e=Math.hypot(ex,ez);if(k<=0||k>1.05||e>1.7)return null
   const at=(a,b)=>{const l=Math.hypot(a,b)||1;return [X+a/l*2.6,Z+b/l*2.6]},w=at(ex,ez);return e>.05&&insideBy(...w,pool,1)?w:at(mx-X,mz-Z)}
 const taken=new Set([banks[0]]),shoal=gharialShoal(pool,w),lie=gharialLie(pool,w)
 softshell(shoal,pool,w)
 roles.forEach((r,i)=>{const st=r.bask?r.bank:lie||[6.5,457],y=r.bask?H(...st):w-.3
   actor(()=>gharialActor(st[0],y,st[1],r.bask?-.2:lie?lie[2]:2.6),g=>{
     shoal.big.push(g);const splash=gharialSplash(g);let spot=r.bask?null:lie
     const u=g.userData;let mode=r.bask?'bask':'float',left=r.bask?60+Math.random()*60:4,goal=null,bank=r.bank,ph=0
     return (a,t,dt)=>{
       const p=g.position;left-=dt;splash.step(dt,w)
       const wet=inside(p.x,p.z,pool)
       if(mode==='hunt'){if(!gharialHunt(g,t,dt,w,shoal,splash)){u.hunt=null;mode='float';left=8+Math.random()*12}return}
       if(mode==='bask'){u.legs.forEach(l=>l.rotation.y=0);u.gp=(u.gp??(Math.random()<.6?-(600+Math.random()*600):180+Math.random()*300))
         if(u.gp<0){u.gp+=dt;if(u.gp>=0)u.gp=180+Math.random()*300}else{u.gp-=dt;if(u.gp<=0)u.gp=-(600+Math.random()*600)}
         const op=u.gp<0?1:0,e=Math.min(1,dt*.6);u.jaw.rotation.x+=(.5*op-u.jaw.rotation.x)*e;u.head.rotation.x+=(-.35*op-u.head.rotation.x)*e;u.tail.forEach((s,k)=>s.rotation.y*=.98)
         if(left<=0){if(gharialWinter()&&Math.random()<.8){left=300+Math.random()*600;return}spot=gharialLie(pool,w);goal=spot||inPool();mode='move';taken.delete(bank);bank=null;u.head.rotation.x=0}return}
       if(mode==='float'){u.jaw.rotation.x*=.95;u.legs.forEach((l,i)=>l.rotation.y=(i%2?1:-1)*.85);u.tail.forEach((s,k)=>s.rotation.y=.08*Math.sin(t*.8-k));p.y+=(Math.max(H(p.x,p.z),w-.3)-p.y)*Math.min(1,dt);if(left<=0){
           if(spot){u.hunt={step:'turn',k:0,yaw:spot[2],n:2+Math.floor(Math.random()*2),f:null};spot=null;mode='hunt';return}
           const free=banks.filter(b=>!taken.has(b))
           if(free.length&&Math.random()<(gharialWinter()?.7:.35)){bank=free[Math.floor(Math.random()*free.length)];taken.add(bank);goal=bank}else{spot=gharialLie(pool,w);goal=spot||inPool()}mode='move'}return}
       // Wait a moment for the turtle to slip past.
       const S=wet&&shoal.turtle;if(S&&(S.userData.mode==='swim'||S.userData.mode==='home')){const X=S.position.x-p.x,Z=S.position.z-p.z,s=Math.sin(g.rotation.y),c=Math.cos(g.rotation.y),q=Math.max(-2.1,Math.min(2.3,X*s+Z*c));if(Math.hypot(X-s*q,Z-c*q)<.8&&(u.held=(u.held||0)+dt)<12){u.tail.forEach((s,k)=>s.rotation.y*=.97);return}}else u.held=0
       if(u.to!==goal){u.to=goal;u.via=round(p,goal)}
       if(u.via&&Math.hypot(u.via[0]-p.x,u.via[1]-p.z)<.8)u.via=null
       const via=u.via||goal,dx=via[0]-p.x,dz=via[1]-p.z,d=via===goal?Math.hypot(dx,dz):9
       {const off=wrapA(Math.atan2(dx,dz)-g.rotation.y);g.rotation.y+=Math.max(-.6*dt,Math.min(.6*dt,off*Math.min(1,dt*(wet?.6:1.2))))}
       const v=Math.min(d,(wet?.35:.3)*dt*Math.max(.2,Math.cos(wrapA(Math.atan2(dx,dz)-g.rotation.y))));p.x+=Math.sin(g.rotation.y)*v;p.z+=Math.cos(g.rotation.y)*v
       const nowWet=inside(p.x,p.z,pool);p.y+=((nowWet?Math.max(H(p.x,p.z),w-.3):H(p.x,p.z))-p.y)*Math.min(1,dt*3);ph+=v/(nowWet?.5:.35)*Math.PI
       if(nowWet){u.tail.forEach((s,k)=>s.rotation.y=.35*Math.sin(ph*.5-k*.9));u.legs.forEach((l,k)=>{l.rotation.x=k<2?-.6:.6;l.rotation.y=0})}
       else{u.legs.forEach((l,k)=>{l.rotation.x=0;l.rotation.y=.45*Math.sin(ph+((k===0||k===3)?0:Math.PI))});u.tail.forEach((s,k)=>s.rotation.y=.15*Math.sin(ph-k))}
       if(d<.15){u.legs.forEach(l=>l.rotation.x=0);if(bank&&goal===bank){mode='bask';left=60+Math.random()*90}else{mode='float';left=20+Math.random()*40}}
     }
   })})
}

// The fishing cat (Tiger Trail): it prowls its yard, then settles crouched at the pond's edge, staring into the water with
// its head low, and after a still wait scoops at the surface with a quick paw swipe that throws a splash. Sometimes it comes
// up with a fish in its jaws and chews it down; after a few tries it wanders off. Fishing cats really do hunt this way.
// Guesses: how often it fishes, the success rate, its size (about 0.8 m long).
// It also walks out on the log over the pond, stares down and dives in headfirst, then swims ashore and shakes itself dry.
// Sources and guesses are in habitats/fishing-cat.md.
let fishGeo=null
function catDive(g,px,pz,r,py,log,exit,floor,catchFish){
 const u=g.userData,p=g.position,body=u.body,head=u.head,legs=u.legs,o={k:0,step:'walk'},mid=.24
 const at=q=>[log[0][0]+(log[1][0]-log[0][0])*q,log[0][1]+(log[1][1]-log[0][1])*q+.215,log[0][2]+(log[1][2]-log[0][2])*q]
 const foot=at(0),from=[p.x,p.y,p.z],stop=.36+Math.random()*.08
 let q=0,c=null,yaw=0,sx=0,sz=0
 // Splash drops and the ring stay level in the world while the cat turns.
 const fx=u.splash||(u.splash=(()=>{const f=group(g);f.matrixAutoUpdate=false
   for(let i=0;i<22;i++){const m=new T.Mesh(new T.SphereGeometry(.013,5,4),new T.MeshLambertMaterial({color:'#b9d6da',transparent:true,opacity:.7}));m.visible=false;f.add(m)}
   for(let i=0;i<2;i++){const m=new T.Mesh(new T.RingGeometry(.23,.24,36),new T.MeshBasicMaterial({color:'#ffffff',transparent:true,opacity:0,depthWrite:false}));m.rotation.x=-Math.PI/2;m.visible=false;f.add(m)}
   return f})())
 const burst=(x,y,z,up,n)=>fx.children.forEach((m,i)=>{const w=m.userData;if(i<22){if(i>=n)return;const a=Math.random()*6.283,v=.35+Math.random()*.7;w.v=[Math.cos(a)*v,up*(.6+Math.random()*.6),Math.sin(a)*v];m.position.set(x,y,z);w.k=0;m.visible=true}else if(up>1){m.position.set(x,py+.015,z);w.k=-(i-22)*.22;m.visible=true}})
 const drops=dt=>{g.updateMatrixWorld();fx.matrix.copy(g.matrixWorld).invert();fx.matrixWorldNeedsUpdate=true
   fx.children.forEach((m,i)=>{if(!m.visible)return;const w=m.userData;w.k+=dt;if(i<22){w.v[1]-=6*dt;m.position.x+=w.v[0]*dt;m.position.y+=w.v[1]*dt;m.position.z+=w.v[2]*dt;if(w.k>1.4||w.v[1]<0&&m.position.y<py)m.visible=false}
     else{const n=1+Math.max(0,w.k)*2;m.scale.set(n,n,1);m.material.opacity=w.k<0?0:Math.max(0,.4*(1-w.k/1.6));if(w.k>1.6)m.visible=false}})}
 const pose=(e,by,bx,hx,hy,l,tail)=>{body.position.y+=(by-body.position.y)*e;body.rotation.x+=(bx-body.rotation.x)*e;body.rotation.z*=1-e;head.rotation.x+=(hx-head.rotation.x)*e;head.rotation.y+=(hy-head.rotation.y)*e;legs.forEach((m,i)=>{m.rotation.x+=(l[i]-m.rotation.x)*e;m.position.y+=(.62-m.position.y)*e});u.tail.rotation.x+=(tail-u.tail.rotation.x)*e}
 const gait=(t,rate,amp)=>[0,1,2,3].map(i=>amp*Math.sin(t*rate+(i===0||i===3?0:Math.PI)))
 // Place the middle of the body, so that a dive turns about it and not about the feet.
 const put=(x,y,z,pitch)=>{const s=Math.sin(pitch)*mid;g.rotation.x=pitch;p.set(x-Math.sin(g.rotation.y)*s,y-mid*Math.cos(pitch),z-Math.cos(g.rotation.y)*s)}
 const next=n=>{o.step=n;o.k=0}
 const turn=(want,rate,dt)=>{const d=wrapA(want-g.rotation.y);g.rotation.y+=Math.max(-rate*dt,Math.min(rate*dt,d));return Math.abs(d)}
 return (t,dt)=>{
   o.k+=dt;const k=o.k,e=Math.min(1,dt*8);u.diving=o.step
   if(o.step==='walk'){
     // Spring up from the bank to the end of the log.
     const n=Math.min(1,Math.max(0,k-.5)/.55);turn(Math.atan2(foot[0]-from[0],foot[2]-from[2]),6,dt)
     pose(e,k<.5?-.12:0,n>0&&n<1?-.35:0,0,0,n>0&&n<1?[-.9,-.9,.7,.7]:[-.2,-.2,.3,.3],.1)
     p.set(from[0]+(foot[0]-from[0])*n,from[1]+(foot[1]-from[1])*n+.22*Math.sin(Math.PI*n),from[2]+(foot[2]-from[2])*n);if(n>=1)next('log')
   }else if(o.step==='log'){
     const off=turn(Math.atan2(log[1][0]-log[0][0],log[1][2]-log[0][2]),3,dt),len=Math.hypot(log[1][0]-log[0][0],log[1][2]-log[0][2])
     if(off<.3)q=Math.min(stop,q+.42*dt/len);p.set(...at(q));pose(e,-.03,0,.12,0,off<.3?gait(t,7,.36):[0,0,0,0],.05)
     if(q>=stop){next('stare');yaw=g.rotation.y;o.wait=4+Math.random()*5}
   }else if(o.step==='stare'){
     // Turn to the water on the visitors' side and crouch, eyes down, only the tail moving.
     o.face=Math.atan2(px+.05-p.x,pz-1.15-p.z);turn(o.face,1.6,dt)
     const low=Math.min(1,k/1.6);pose(Math.min(1,dt*4),-.17*low,.2*low,.52*low,.12*Math.sin(t*.7),[-.35,-.3,.5,.45],-.25+.12*Math.sin(t*5))
     if(k>o.wait){body.rotation.z=.05*Math.sin(k*22);if(k>o.wait+.6){next('dive');c=[p.x,p.y+mid,p.z];sx=px+.05;sz=pz-1.15;o.hit=0}}
   }else if(o.step==='dive'){
     const n=Math.min(1.25,k/.6),m=Math.min(1,n);turn(o.face,8,dt)
     put(c[0]+(sx-c[0])*m,c[1]+.3*4*n*(1-n)*.6+(py-.12-c[1])*n*n,c[2]+(sz-c[2])*m,-.45+1.75*m)
     pose(Math.min(1,dt*14),0,0,.1,0,n<.75?[-1.2,-1.2,1.05,1.05]:[-1.75,-1.75,1.2,1.2],-.2)
     if(!o.hit&&n>.86){o.hit=1;burst(sx,py+.02,sz,2.1,22)}
     if(n>=1.25){next('under');o.y=p.y;o.p=g.rotation.x}
   }else if(o.step==='under'){
     // Out of sight below the surface for a moment.
     p.y+=(py-.95-p.y)*Math.min(1,dt*5);g.rotation.x+=(0-g.rotation.x)*Math.min(1,dt*4)
     if(k>1.5){c=[sx+.35,0,sz+.05];g.rotation.y=Math.atan2(.9,.1);o.fish=catchFish();next('swim');o.leg=0}
   }else if(o.step==='swim'){
     // Paddle a loop on the visitors' side of the log with the head up, and climb out there.
     const way=[[px+1.45,pz-.8],[px-1.1,pz-1.05],exit],w=way[o.leg],dx=w[0]-c[0],dz=w[1]-c[2],d=Math.hypot(dx,dz)
     turn(Math.atan2(dx,dz),2.6,dt)
     const v=Math.min(d,(k<.7?.15:.55)*dt*Math.max(.25,Math.cos(wrapA(Math.atan2(dx,dz)-g.rotation.y))));c[0]+=Math.sin(g.rotation.y)*v;c[2]+=Math.cos(g.rotation.y)*v
     const rise=Math.min(1,k/.6)
     const e2=Math.hypot((c[0]-px)/r,(c[2]-pz)/(r*.75)),land=Math.max(0,Math.min(1,(e2-.86)/.3)),swimY=py-.02-.4*(1-rise),gy=floor(c[0],c[2])+mid
     put(c[0],swimY+(gy-swimY)*land,c[2],(-.24-.5*(1-rise))*(1-land))
     pose(e,0,0,-.12*(1-land),0,gait(t,land>.5?8:10,land>.5?.4:.55),-.15)
     if(k>.15&&!o.up){o.up=1;burst(c[0],py+.02,c[2],1.2,6)}
     if(d<(o.leg<2?.3:.1)){if(o.leg<2)o.leg++;else{next('shake');g.rotation.x=0;p.set(c[0],floor(c[0],c[2]),c[2])}}
   }else if(o.step==='shake'){
     const v=Math.max(0,Math.min(1,(k-.35)/.2,(1.75-k)/.35)),w=Math.sin(k*46)
     pose(e,-.03,0,.12,0,[-.12,-.12,.12,.12],0);p.y=floor(p.x,p.z);body.rotation.z=.16*v*w;head.rotation.z=.4*v*Math.sin(k*46+.7)
     if(v>.5&&Math.random()<dt*9)burst(p.x,p.y+.3,p.z,1,5)
     if(k>1.8){head.rotation.z=0;body.rotation.z=0;drops(9);u.diving=0;return o.fish?'fish':'done'}
   }
   head.userData.jaw.rotation.x=o.fish?.16:0
   drops(dt);return ''
 }
}
function fishingCat(poly,px,pz,r,py,log){
 // Keep the walking route out of the pond, and stand on the rim and not under the water sheet.
 YARD_SOLIDS.push([px,pz,r*.7])
 const floor=(x,z)=>{const n=Math.hypot((x-px)/r,(z-pz)/(r*.75)),v=Math.max(0,Math.min(1,(1.32-n)/.2)),y=H(x,z);return y+(Math.max(y,py-.02)-y)*v}
 // Leading away from the water, a trunk or the fence is always allowed, so the cat can't trap itself.
 const clear=(x,z,X,Z)=>{let was=Math.hypot((x-px)/r,(z-pz)/(r*.75));for(let i=1;i<=12;i++){const a=x+(X-x)*i/12,b=z+(Z-z)*i/12,e=Math.hypot((a-px)/r,(b-pz)/(r*.75));if(e<1.04&&e<=was||i>2&&(trunkGap(a,b)<.2&&Math.hypot(a-px,b-pz)>r||!insideBy(a,b,poly,.3)))return false;was=e}return was>=1.04}
 // The dive starts from the end of the log that reaches the far bank.
 let foot=null,exit=null
 if(log){const [a,b]=log,dx=(a[0]-b[0])/7,dz=(a[2]-b[2])/7;foot=[a[0]+dx*.55,a[2]+dz*.55]
   let best=.25;for(let k=0;k<=10;k++){const an=-1.2-k*.08,x=px+Math.cos(an)*r*1.2,z=pz+Math.sin(an)*r*.75*1.2,free=insideBy(x,z,poly,.45)?Math.min(data.trees.reduce((m,q)=>Math.min(m,Math.hypot(q[0]-x,q[1]-z)-.3),9),1.2-.2*Math.abs(an+1.5)):0;if(free>best){best=free;exit=[x,z]}}}
 const st=[px+r*1.4,pz];if(!inside(...st,poly))return
 actor(()=>catActor(st[0],st[1],-1.6,'fishing',.45),g=>{
   let dest=null,seek=false,hop=false,way=0
   const u=g.userData,body=u.body,head=u.head,jaw=head.userData.jaw,[fl]=u.legs
   const roam=roamer(g,poly,{speed:.6,leg:.62,swing:.4,bob:0,turn:2,pause:[4,10],space:1,ground:floor,spot:()=>{
     const p=g.position;hop=false
     if(seek)dest=foot
     else if(!dest||dest===foot||Math.hypot(dest[0]-p.x,dest[1]-p.z)<.6){dest=null;for(let i=0;i<40&&!dest;i++){const xs=poly.map(q=>q[0]),zs=poly.map(q=>q[1]),x=Math.min(...xs)+Math.random()*(Math.max(...xs)-Math.min(...xs)),z=Math.min(...zs)+Math.random()*(Math.max(...zs)-Math.min(...zs));if(insideBy(x,z,poly,1)&&Math.hypot(x-px,(z-pz)/.75)>r*1.2)dest=[x,z]}}
     if(!dest||clear(p.x,p.z,...dest)){const d=dest;if(!seek)dest=null;return d}
     // The pond is in the way: follow its edge round in short legs.
     const at=Math.atan2((p.z-pz)/.75,p.x-px),to=Math.atan2((dest[1]-pz)/.75,dest[0]-px)
     if(!way)way=wrapA(to-at)<0?-1:1
     for(let k=0;k<2;k++){for(const st of [.8,.55,.35,.2])for(const e of [1.2,1.3,1.13]){const q=[px+Math.cos(at+way*st)*r*e,pz+Math.sin(at+way*st)*r*.75*e];if(clear(p.x,p.z,...q)&&Math.hypot(q[0]-p.x,q[1]-p.z)>.45){hop=true;return q}}way=-way}
     dest=null;way=0;return null},atGoal:()=>{if(!hop)way=0;return hop?-.15:0},extra:catLife()})
   fishGeo=fishGeo||new T.SphereGeometry(.05,6,4)
   const fish=new T.Mesh(fishGeo,new T.MeshLambertMaterial({color:'#b9c3c6'}));fish.scale.set(1,.6,3);fish.visible=false;jaw.add(fish);fish.position.set(0,-.02,.2);fish.rotation.y=Math.PI/2
   const ring=new T.Mesh(new T.RingGeometry(.08,.14,12),new T.MeshBasicMaterial({color:'#ffffff',transparent:true,opacity:0,depthWrite:false}));ring.rotation.x=-Math.PI/2;ring.visible=false;g.add(ring)
   let mode='roam',left=12+Math.random()*18,spot=null,tries=0,sw=0,eat=0,dive=null,plunge=true
   return (a,t,dt)=>{
     const p=g.position;left-=dt
     if(ring.visible){ring.userData.k=(ring.userData.k||0)+dt;const k=ring.userData.k;ring.material.opacity=Math.max(0,.6*(1-k/1.2));const sc=1+k*4;ring.scale.set(sc,sc,1);if(k>1.2)ring.visible=false}
     if(mode==='roam'){roam(a,t,dt);if(left<=0){
       spot=null
       if(foot&&exit&&plunge&&clear(p.x,p.z,...foot))spot=foot
       else if(!plunge||!foot||!exit)for(let i=0;i<20&&!spot;i++){const an=Math.random()*6.3,q=[px+Math.cos(an)*r*1.12,pz+Math.sin(an)*r*.75*1.12];if(inside(...q,poly)&&clear(p.x,p.z,...q)&&(!log||Math.hypot(q[0]-foot[0],q[1]-foot[1])>1))spot=q}
       if(!spot&&foot&&exit&&plunge)seek=true
       if(spot){mode='go';seek=false;way=0;dest=null;tries=2+Math.floor(Math.random()*3)}else left=seek?.5:6}return}
     if(mode==='dive'){const done=dive(t,dt);if(done){plunge=Math.random()<.5;eat=done==='fish'?5:0;mode=eat?'eat':'rise';left=1}return}
     if(mode==='go'){const dx=spot[0]-p.x,dz=spot[1]-p.z,d=Math.hypot(dx,dz);g.rotation.y+=wrapA(Math.atan2(dx,dz)-g.rotation.y)*Math.min(1,dt*4)
       if(d<.08&&spot===foot){mode='dive';dive=catDive(g,px,pz,r,py,log,exit,floor,()=>fish.visible=Math.random()<.55);return}
       if(d<.08){mode='wait';left=4+Math.random()*8;return}
       const v=Math.min(d,.6*dt)*Math.max(0,Math.cos(wrapA(Math.atan2(dx,dz)-g.rotation.y))),e=Math.min(1,dt*6);p.x+=Math.sin(g.rotation.y)*v;p.z+=Math.cos(g.rotation.y)*v;p.y=floor(p.x,p.z);body.position.y*=1-e;body.rotation.x*=1-e;body.rotation.z*=1-e;head.rotation.x*=1-e;head.rotation.y*=1-e;const ph=t*8;u.legs.forEach((l,i)=>{l.rotation.x+=(.4*Math.sin(ph+((i===0||i===3)?0:Math.PI))-l.rotation.x)*Math.min(1,dt*14);l.position.y+=(.62-l.position.y)*e});return}
     if(mode==='wait'){g.rotation.y+=wrapA(Math.atan2(px-p.x,pz-p.z)-g.rotation.y)*Math.min(1,dt*4);body.position.y+=(-.18-body.position.y)*Math.min(1,dt*3);body.rotation.x+=(.12-body.rotation.x)*Math.min(1,dt*3);head.rotation.x+=(.45-head.rotation.x)*Math.min(1,dt*3)
       u.legs.forEach((l,i)=>l.rotation.x+=((i<2?-.3:.5)-l.rotation.x)*Math.min(1,dt*3));u.tail.rotation.x=.1*Math.sin(t*6)
       if(left<=0){mode='swipe';sw=0}return}
     if(mode==='swipe'){sw+=dt;fl.rotation.x=sw<.15?-.3-8*sw:sw<.35?-1.5+6*(sw-.15):-.3
       if(sw>=.2&&sw-dt<.2){const q=g.localToWorld(new V(-.17,0,1.1));ring.position.copy(g.worldToLocal(new V(q.x,py+.03,q.z)));ring.userData.k=0;ring.visible=true;if(Math.random()<.35){fish.visible=true;eat=4}}
       if(sw>.6){tries--;if(eat>0){mode='eat';plunge=true}else if(tries>0){mode='wait';left=3+Math.random()*6}else{mode='rise';left=1;plunge=true}}return}
     if(mode==='eat'){eat-=dt;head.rotation.x+=(.1-head.rotation.x)*Math.min(1,dt*3);jaw.rotation.x=.25*Math.max(0,Math.sin(t*9));if(eat<=0){fish.visible=false;jaw.rotation.x=0;mode='rise';left=1}return}
     if(mode==='rise'){body.position.y*=.9;body.rotation.x*=.9;head.rotation.x*=.9;u.legs.forEach(l=>l.rotation.x*=.9);if(left<=0){body.position.y=0;body.rotation.x=0;mode='roam';left=40+Math.random()*60}}
   }
 })
}

// Allen's swamp monkeys: a small olive-grey troop with long tails that walks the yard on all fours, climbs the tree trunks
// to sit and groom on the branches, and often forages along the edge of the shallow pool, as these monkeys live in
// swamp forest and wade and swim readily. Guesses: troop size, how often they climb or go to the water.
function swampTroop(trees,pool,inH){
 const plats=trees.map(([x,y,z])=>[x+.8,y+3.55,z+.3,x-.14,z])
 // Walk round the pool. A monkey that has to cross swims with its head and back out.
 YARD_SOLIDS.push([pool.x,pool.z,pool.r*.95])
 const wet=(x,z)=>Math.hypot((x-pool.x)/pool.r,(z-pool.z)/(pool.r*.75))<.9
 macaqueTroop(plats,inH,{share:pool,poly:SWAMP_YARD,n:5,floor:(x,z)=>wet(x,z)?Math.max(H(x,z),pool.y-.16):H(x,z),build:(x,z,a)=>macaqueActor(x,z,a,'#76735a','#a9a688',.62),
   spot:()=>{
     if(Math.random()<.35)for(let i=0;i<12;i++){const an=Math.random()*6.3,x=pool.x+Math.cos(an)*(pool.r+1.1),z=pool.z+Math.sin(an)*(pool.r+.9);if(inH(x,z))return [x,z]}
     for(let i=0;i<40;i++){const x=-209+Math.random()*27,z=362+Math.random()*37;if(inH(x,z))return [x,z]}return null}})
}

// Spotted-necked otters share the swamp monkeys' yard, as they do at the zoo. They swim with the head and back showing,
// arch over into dives, play tag in and out of the water, and rest and groom on the bank.
// Sources and guesses are in habitats/swamp-monkeys-otters.md.
function otterActor(x,y,z){
 const g=group(scene,x,y,z),c='#5b3727',dark='#3f261b',cream='#e9d8b4';g.rotation.order='YXZ'
 const body=g.userData.body=limb(g,0,.13,0,b=>{
   mammalContour(b,c,[[-.33,-.005,0,0],[-.31,-.005,.034,.034],[-.23,0,.062,.064],[-.1,.004,.075,.075],[.04,.002,.068,.07],
     [.16,.006,.06,.062],[.25,.018,.052,.052],[.32,.03,.045,.042],[.35,.032,0,0]],true)
   // The spotted throat and chest.
   for(const [u,v,w,s] of [[.018,-.03,.24,.017],[-.024,-.026,.28,.014],[.004,-.022,.31,.015],[-.012,-.043,.2,.014],[.03,-.044,.17,.011],[-.034,-.042,.22,.01],[.032,-.008,.31,.01]])
     B(b,cream,u,v,w,s,s*.8,s*1.3)})
 g.userData.head=limb(body,0,.04,.32,h=>{
   B(h,c,0,.004,.035,.05,.041,.062,round);B(h,'#7b5038',0,-.012,.082,.036,.024,.032,round);B(h,dark,0,-.001,.113,.014,.01,.008)
   B(h,cream,0,-.034,.05,.024,.01,.03)
   for(const e of [-1,1]){
     B(h,'#120c0a',e*.027,.018,.079,.0085);B(h,'#f8f1dc',e*.029,.021,.086,.0024)
     B(h,dark,e*.045,.022,.012,.011,.013,.008)
     for(let i=-1;i<=1;i++)L(h,'#d9c9ae',[e*.028,-.012,.1],[e*.082,-.012+i*.014,.092],.0011)}})
 g.userData.tail=[];let at=body,p=[0,0,-.3]
 for(let i=0;i<3;i++){
   const r=.031-.008*i;at=limb(at,...p,q=>{L(q,i?dark:c,[0,0,0],[0,0,-.14],r);B(q,i?dark:c,0,0,-.14,r*.95)})
   g.userData.tail.push(at);p=[0,0,-.14]}
 g.userData.legs=[[-1,.17],[1,.17],[-1,-.2],[1,-.2]].map(([e,q])=>limb(g,e*.052,.115,q,l=>{
   L(l,c,[0,0,0],[e*.012,-.06,.003],.024);L(l,c,[e*.012,-.055,.003],[e*.014,-.1,.008],.018);B(l,dark,e*.014,-.104,.022,.027,.011,q<0?.045:.036)}))
 g.userData.species='spotted-necked otter'
 const ring=g.userData.ring=new T.Mesh(new T.RingGeometry(.3,.36,24),new T.MeshBasicMaterial({color:'#d9efe8',transparent:true,opacity:.35,depthWrite:false}))
 ring.visible=false;g.add(ring)
 return g
}
function otterPair(pool){
 const {x:cx,z:cz,r,y:top}=pool,rx=r*.86,rz=r*.75*.86,wet=(x,z)=>Math.hypot((x-cx)/rx,(z-cz)/rz)<1.03
 // Only the banks level with the water are used for getting in and out.
 const banks=[]
 for(let i=0;i<48;i++){
   const a=i*Math.PI/24,x=cx+Math.cos(a)*r*1.24,z=cz+Math.sin(a)*(r*.75+r*.24)
   if(insideBy(x,z,SWAMP_YARD,.7)&&Math.abs(H(x,z)-top)<.2&&trunkGap(x,z)>.35)banks.push([x,z])
 }
 const near=nearest(cx,cz),near0=[near.X,near.Z];banks.sort((p,q)=>Math.hypot(p[0]-near.X,p[1]-near.Z)-Math.hypot(q[0]-near.X,q[1]-near.Z))
 const water=()=>{const a=Math.random()*6.283,d=Math.sqrt(Math.random())*.86;return [cx+Math.cos(a)*rx*d,cz+Math.sin(a)*rz*d]}
 const all=[],play={kind:'swim',left:14+Math.random()*10,lead:0,cool:0}
 const next=dt=>{
   play.left-=dt;play.cool-=dt
   if(play.left>0)return
   const v=Math.random(),was=play.kind
   play.kind=was!=='tag'&&v<.55?'tag':was!=='rest'&&banks.length>4&&v<.8?'rest':'swim'
   play.left=play.kind==='tag'?18+Math.random()*14:play.kind==='rest'?26+Math.random()*22:16+Math.random()*16
   play.lead=Math.random()<.5?0:1
   const spot=Math.floor(Math.random()*Math.min(5,banks.length))
   all.forEach((o,i)=>{o.to=null;o.hold=0;o.bed=banks[Math.min(banks.length-1,spot+i*4)]})
 }
 // A curious otter goes to greet a monkey that has stopped on the ground nearby: along the bank, up to its face, up on
 // its hind legs for a look, nose to nose, and back to the water.
 let greet=25+Math.random()*30
 const open=(a,b)=>{const d=Math.hypot(b[0]-a[0],b[1]-a[1]);for(let r=0;r<=d;r+=.3){const x=a[0]+(b[0]-a[0])*r/d,z=a[1]+(b[1]-a[1])*r/d;if(!insideBy(x,z,SWAMP_YARD,.4)||trunkGap(x,z)<.35&&r>.9||r>.9&&Math.hypot((x-cx)/r9,(z-cz)/(r9*.75))<1.12)return false}return true},r9=r
 const visit=o=>{
   const M=(pool.troop||[]).filter(m=>m.mode==='ground'&&!m.gr&&!m.meet&&m.g.userData.gm&&m.g.userData.gm!=='walk')
     .sort((u,v)=>Math.hypot(u.g.position.x-near.X,u.g.position.z-near.Z)-Math.hypot(v.g.position.x-near.X,v.g.position.z-near.Z))
   if(o.toy||o.twirl>0)return false
   for(const m of M){const q=m.g.position;if(m.floor(q.x,q.z)!==H(q.x,q.z))continue
     const b=banks.slice().sort((u,v)=>Math.hypot(u[0]-q.x,u[1]-q.z)-Math.hypot(v[0]-q.x,v[1]-q.z))[0];if(!b)return
     const d=Math.hypot(b[0]-q.x,b[1]-q.z);if(d<1.6||d>11||!open(b,[q.x,q.z]))continue
     const n=[(b[0]-q.x)/d,(b[1]-q.z)/d]
     o.greet={m,b,meet:[q.x+n[0]*.76,q.z+n[1]*.76],ph:'bank',k:0,go:0};m.meet={at:[o.g.position.x,o.g.position.z],k:0,done:false};o.dive=0;o.hold=0;o.to=null;return true}
   return false}
 for(let i=0;i<2;i++)actor(()=>{const [x,z]=water();return otterActor(x,top-.16,z)},g=>{
   const u=g.userData,o={g,to:null,v:0,vy:0,ph:Math.random()*6,dive:0,air:3+Math.random()*5,hold:0,lie:0,pitch:0,land:0,toy:null,due:12+i*30+Math.random()*12,twirl:0,spin:6+Math.random()*10};all[i]=o
   // Something to play with: a short piece of stick.
   const flat=new T.Quaternion().setFromAxisAngle(new V(1,0,0),-Math.PI/2),stick=u.stick=limb(g,0,0,0,p=>{L(p,'#b98f5f',[-.085,0,0],[.085,.006,0],.0135);L(p,'#8f6a43',[-.03,0,0],[-.05,.03,.012],.007);B(p,'#dcc198',.085,.006,0,.006,.013,.013,round)});stick.visible=false
   const side=()=>{const d=Math.hypot(near0[0]-cx,near0[1]-cz);return [cx+(near0[0]-cx)/d*rx*.6,cz+(near0[1]-cz)/d*rz*.6]}
   return (a,t,dt)=>{
     if(i===0){next(dt);if((greet-=dt)<=0){if(play.kind==='tag'||!all.every(Boolean))greet=4;else{const w=Math.random()<.5?0:1;greet=visit(all[w])?70+Math.random()*90:3}}}
     // Undo the shift that stood it on its hind feet in the last frame.
     if(o.up){g.position.x-=o.up[0];g.position.y-=o.up[1];g.position.z-=o.up[2];o.up=null}
     const p=g.position,mate=all[1-i],tag=play.kind==='tag',lead=play.lead===i
     let speed=.6,near=.35
     if(o.toy){play.kind='swim';play.left=Math.max(play.left,3);o.hold=.5;o.dive=0;o.air=Math.max(o.air,1.5)}
     const inWater=wet(p.x,p.z)
     if(play.kind==='rest'){o.to=o.bed;speed=.9;near=.12;o.dive=0}
     else if(tag){
       speed=inWater?(lead?1.45:1.62):(lead?1.5:1.7)
       if(!lead&&mate){o.to=[mate.g.position.x,mate.g.position.z];near=.1
         if(play.cool<=0&&mate.g.position.distanceTo(p)<.5){play.lead=i;play.cool=2.5;o.to=null;mate.hold=.7}}
     }
     const G=o.greet
     if(G){
       play.kind='swim';play.left=Math.max(play.left,3);G.go+=dt;o.hold=0;o.dive=0;speed=1.15;near=G.ph==='bank'||G.ph==='back'?.3:.05
       o.to=G.ph==='bank'||G.ph==='back'?G.b:G.meet;if(G.m.meet)G.m.meet.at=[p.x,p.z]
       const left=Math.hypot(o.to[0]-p.x,o.to[1]-p.z)
       if(G.ph==='bank'&&left<.3){G.ph='go';o.to=G.meet}
       else if(G.ph==='go'&&left<.07)G.ph='meet'
       else if(G.ph==='meet'){G.k+=dt;if(G.k>9.5){G.ph='back';if(G.m.meet)G.m.meet.done=true}}
       else if(G.ph==='back'&&left<.3){o.greet=null;o.to=water()}
       if(G.go>45){if(G.m.meet)G.m.meet.done=true;o.greet=null;o.to=null}
     }
     if(!o.to&&!(o.hold>0)){
       // Now and then the one being chased runs along the bank and jumps back in.
       if(tag&&banks.length>4&&(inWater?Math.random()<.3:Math.random()<.45))o.to=banks[Math.floor(Math.random()*banks.length)]
       else o.to=water()
       if(tag&&mate)for(let k=0;k<4&&Math.hypot(o.to[0]-mate.g.position.x,o.to[1]-mate.g.position.z)<1.6;k++)o.to=water()
     }
     o.hold-=dt
     let want=0,d=0
     if(o.to){
       const dx=o.to[0]-p.x,dz=o.to[1]-p.z;d=Math.hypot(dx,dz)
       if(G&&G.ph==='meet'){const q=G.m.g.position;g.rotation.y+=wrapA(Math.atan2(q.x-p.x,q.z-p.z)-g.rotation.y)*Math.min(1,dt*5)}
       else if(d<near){if(play.kind!=='rest'&&!G){o.to=null;if(!tag&&!(o.dive>0)&&Math.random()<.5)o.hold=1+Math.random()*2.5}}
       else if(!(o.hold>0)){
         const off=wrapA(Math.atan2(dx,dz)-g.rotation.y),rate=(inWater?3.2:5)*dt
         g.rotation.y+=Math.max(-rate,Math.min(rate,off));want=speed*(o.dive>0?1.5:1)*Math.max(.12,Math.cos(off))*Math.min(1,.25+d)}
     }
     o.v+=(want-o.v)*Math.min(1,dt*(want>o.v?3:5))
     p.x+=Math.sin(g.rotation.y)*o.v*dt;p.z+=Math.cos(g.rotation.y)*o.v*dt
     if(mate){const dx=p.x-mate.g.position.x,dz=p.z-mate.g.position.z,q=Math.hypot(dx,dz);if(q<.3&&q>.001){const k=Math.min(.3-q,.8*dt)/q;p.x+=dx*k;p.z+=dz*k}}
     const swim=wet(p.x,p.z)
     // Dives last a few seconds, well under the 20 seconds these otters manage.
     if(swim&&play.kind!=='rest'&&Math.hypot((p.x-cx)/rx,(p.z-cz)/rz)<.88){
       if(o.dive>0){o.dive-=dt;if(o.dive<=0&&o.fetch){o.fetch=false;if(play.kind==='swim'&&!G){o.toy={k:0,n:3+Math.floor(Math.random()*3),q:0,s:Math.random()<.5?-1:1};o.due=45+Math.random()*50;o.to=null}}if(o.dive<=0)o.air=(tag?1.2:4)+Math.random()*(tag?2:7)}
       else if(!(o.hold>0)&&(o.air-=dt)<=0){o.dive=tag?1+Math.random()*1.4:3+Math.random()*6;o.vy=.85;if(!tag&&!G&&o.due<=0&&!all.some(q=>q.toy||q.fetch)){o.fetch=true;o.to=side();o.dive=3+Math.random()*2}}
     }else o.dive=0
     o.due-=dt;if(!swim)o.fetch=false
     o.land+=((swim?0:1)-o.land)*Math.min(1,dt*7)
     if(swim){
       const goal=top-.16-(o.dive>0?.42:0)+(o.dive>0?0:.012*Math.sin(t*2.2+i*2))
       o.vy+=((goal-p.y)*42-o.vy*9)*dt;p.y+=o.vy*dt
     }else{
       // Cross the rim at the waterline, then follow the ground.
       const goal=Math.hypot((p.x-cx)/r,(p.z-cz)/(r*.75))<1.16?Math.max(H(p.x,p.z),top-.03):H(p.x,p.z)
       o.vy=0;p.y+=Math.max(-2.4*dt,Math.min(2.4*dt,(goal-p.y)*Math.min(1,dt*13)))
     }
     const tread=swim&&o.hold>0&&o.dive<=0&&!o.toy?1:0,fx=Math.sin(g.rotation.y)*.3,fz=Math.cos(g.rotation.y)*.3
     const rim=(x,z)=>Math.hypot((x-cx)/r,(z-cz)/(r*.75))<1.1?Math.max(H(x,z),top-.03):H(x,z)
     const nose=swim?-Math.atan2(o.vy,Math.max(.7,o.v))-.1-.75*tread:-Math.atan2(rim(p.x+fx,p.z+fz)-rim(p.x-fx,p.z-fz),.6)
     o.pitch+=(nose-o.pitch)*Math.min(1,dt*(tread?3:10));g.rotation.x=o.pitch
     // On the bank it bounds with an arched back. In the water the hind end and tail beat up and down.
     o.ph+=dt*(o.land>.5?(o.v>.05?6+6*o.v:0):3+5.5*o.v)
     const w=Math.sin(o.ph),run=o.land*Math.min(1,o.v/.7),lie=play.kind==='rest'&&!swim&&d<.14
     o.lie+=((lie?1:0)-o.lie)*Math.min(1,dt*2.2)
     const k=o.lie,groom=k*Math.max(0,Math.min(1,2.2*Math.sin(t*.31+i*2.4)+.4)),nib=Math.sin(t*12)
     u.body.position.y=.13+.028*run*Math.abs(w)-.062*k
     u.body.rotation.x=.2*run*w+(1-o.land)*.07*w;u.body.rotation.z=.5*groom
     u.head.rotation.x=(1-o.land)*(o.dive>0?0:-.12+.6*tread)-.16*run*w+groom*(.75+.1*nib)-.1*k*(1-groom)
     u.head.rotation.y=groom*(1.25+.12*nib)+(1-groom)*(1-run)*(k?.5:.35)*Math.sin(t*.7+i*3)
     u.tail.forEach((q,j)=>{q.rotation.x=(1-o.land)*(.24+.1*j)*Math.sin(o.ph-.9*(j+1))+o.land*(j?.02:-.18*(1-k)+.2*run*w);q.rotation.y=o.land*(1-run)*.22*Math.sin(t*.8+i-j*.5)})
     u.legs.forEach((l,j)=>{const front=j<2,e=j%2?1:-1
       l.rotation.x=(1-o.land)*(1.15+.3*Math.sin(o.ph+j*1.6))+o.land*((1-k)*run*.85*Math.sin(o.ph+(front?0:2.4)+.35*(j%2))+k*(front?-1.25:1.1))
       l.rotation.z=e*.35*k;l.position.y=.115-.05*k})
     u.greeting=G&&G.ph==='meet'?G.m.g:null
     if(u.greeting){
       // Up tall for a look, then down to the monkey's face, sniffing.
       const ease=(a,b)=>{const x=Math.max(0,Math.min(1,(G.k-a)/(b-a)));return x*x*(3-2*x)},tall=ease(.2,1)*(1-ease(2.3,3)),low=ease(2.3,3)*(1-ease(8.5,9.3)),th=1.12*tall+(.42+.03*Math.sin(t*2.1))*low,h=.115,up=tall+low
       if(G.m.meet)G.m.meet.k=ease(3,4)*(1-ease(7.8,8.6))
       const fw=h*Math.sin(th)-.2*(1-Math.cos(th));o.up=[Math.sin(g.rotation.y)*fw,h-h*Math.cos(th)+.2*Math.sin(th),Math.cos(g.rotation.y)*fw]
       p.x+=o.up[0];p.y+=o.up[1];p.z+=o.up[2];g.rotation.x=o.pitch-th
       u.head.rotation.x=.62*th*up+.05*Math.sin(t*9)*low;u.head.rotation.y=.35*Math.sin(t*1.6)*tall
       u.tail[0].rotation.x=th*.95-.18*(1-up);u.tail[1].rotation.x=u.tail[2].rotation.x=.04
       u.legs.forEach((l,j)=>l.rotation.x=j<2?-.45*up+.1*Math.sin(t*3+j)*up:th)
     }
     // Over on its back to toss a stick and catch it in its forepaws, or a full twirl on the move.
     let roll=0;const sm=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)}
     if(o.toy){const Y=o.toy,all_=.9+Y.n*1.7-.25;Y.k+=dt;const up=sm(Y.k/.9)*(1-sm((Y.k-all_)/.9));roll=Math.PI*Y.s*(Y.k<all_?up:2-up)
       g.rotation.y+=.1*dt*up;g.rotation.x=o.pitch-.2*up;const c=(Y.k-.9)/1.7,n=Math.floor(c),f=(c-n)*1.7,fly=c>=0&&n<Y.n&&f>.75&&f<1.33?(f-.75)/.58:0,reach=c>=0&&n<Y.n?sm((f-.55)/.2)*(1-sm((f-1.36)/.25)):0,dip=c>=0&&n<Y.n?sm((f-.3)/.25)*(1-sm((f-.6)/.13)):0
       u.legs.forEach((l,j)=>{const e=j%2?1:-1;if(j<2){l.rotation.x+=((-.38+.25*reach-.12*dip)-l.rotation.x)*up;l.rotation.z=-e*.42*up*(1-.2*reach);l.position.y=.115-.012*reach+.02*dip}else l.rotation.x+=((.95+.25*Math.sin(t*5+j*3))-l.rotation.x)*up})
       u.head.rotation.x+=((.85+.1*reach)-u.head.rotation.x)*up;u.head.rotation.y*=1-up;u.tail.forEach((q,j)=>{q.rotation.y=.25*up*Math.sin(t*1.6-j*.7)})
       Y.fly=fly;Y.up=up;Y.last=n===Y.n-1;if(Y.k>all_+.9){o.toy=null;o.hold=0;o.dive=2.2+Math.random()*1.5;o.vy=-.2;o.to=Y.land||null;roll=0}
     }else if(o.twirl>0){o.twirl=Math.max(0,o.twirl-dt/1.15);const q=o.twirl%1;roll=o.tw*2*Math.PI*(q?sm(1-q):0)}
     else if((o.spin-=dt)<=0&&swim&&!(o.dive>0)&&!(o.hold>0)&&o.v>.35&&!G&&play.kind!=='rest'&&Math.hypot((p.x-cx)/rx,(p.z-cz)/rz)<.8){o.twirl=Math.random()<.35?1.999:.999;o.tw=Math.random()<.5?-1:1;o.spin=9+Math.random()*14}
     g.rotation.z=roll
     if(roll){const h=.13,a=h*Math.sin(roll),b=h*(1-Math.cos(roll)),yaw=g.rotation.y;o.up=[a*Math.cos(yaw),b,-a*Math.sin(yaw)];p.x+=o.up[0];p.y+=o.up[1];p.z+=o.up[2]}
     u.toy=o.toy;u.roll=roll;stick.visible=!!o.toy&&(o.toy.up>.45||!!o.toy.from)
     if(stick.visible){const Y=o.toy,q=Y.fly;g.updateMatrixWorld(true);stick.position.set(0,.115-.103,.17+.047);g.localToWorld(stick.position);
       // The last throw lands in the pool and sinks, and the otter goes down after it.
       if(Y.last&&q>0&&!Y.from){const w=stick.position,d=Math.hypot(cx-w.x,cz-w.z)||1,far=Math.min(.75,d);Y.from=w.clone();Y.land=[w.x+(cx-w.x)/d*far,w.z+(cz-w.z)/d*far];Y.at=Y.k}
       if(Y.from){const e=(Y.k-Y.at)/.66,w=stick.position;w.set(Y.from.x+(Y.land[0]-Y.from.x)*Math.min(1,e),Y.from.y+4*.45*e*(1-e),Y.from.z+(Y.land[1]-Y.from.z)*Math.min(1,e));if(!Y.wet&&w.y<top)Y.wet=Y.k;if(Y.wet)w.y=top-.05-.25*(Y.k-Y.wet);stick.visible=!Y.wet||Y.k-Y.wet<.5}
       else stick.position.y+=4*.41*q*(1-q)
       u.high=stick.position.y-top;g.worldToLocal(stick.position);stick.rotation.set(0,0,Y.s*2*Math.PI*q)}
     if(o.toy&&o.toy.wet){o.plop=o.toy.wet?{x:o.toy.land[0],z:o.toy.land[1],k:o.toy.k-o.toy.wet}:null}else if(o.plop&&(o.plop.k+=dt)>1.6)o.plop=null
     const s=u.ring;s.rotation.y=s.rotation.z=0
     if(o.plop){const e=o.plop.k;s.visible=e<1.6;s.scale.setScalar(.15+.9*e);s.material.opacity=.75*Math.max(0,1-e/1.6);s.position.set(o.plop.x,top+.015,o.plop.z);g.updateMatrixWorld(true);g.worldToLocal(s.position);s.quaternion.copy(g.quaternion).invert().multiply(flat);return}
     s.visible=!roll&&swim&&!(o.dive>.0)&&p.y>top-.24
     if(s.visible){waterRing(g,s,top-p.y+.015);const q=.75+.35*((t*1.1+i*.5)%1);s.scale.setScalar(q);s.material.opacity=.4*(1.1-q)*(.6+Math.min(1,o.v))}
   }
 })
}

// The fossa: Madagascar's biggest predator, a long low cat-like animal that walks flat-footed with its very long tail held
// out behind. It prowls its patch in a slinky low walk, nose down, now and then hops onto its log, walks the length of it
// and lies stretched along it to doze with the tail hanging down, as fossas do. Guesses: its patch size, timings, speed.
// Scent marking on the log (SDZWA fact sheet "Fossa", Behavior & Ecology, updated 2026-01-14, Olfaction / scent marking:
// "Mark flat surfaces"; "Rub the anal region onto substrates to deposit anal gland secretions"). About half the times it
// walks along its log, the fossa stops partway, sinks its hindquarters onto the wood with the tail lifted and drags them
// slowly forward for a few seconds, then walks on. Estimates: how often, how long, the pose.
function fossaActor(x,z,a){
 const g=group(scene,x,H(x,z),z,a),c='#8a5a36';g.scale.setScalar(.76)
 const body=g.userData.body=limb(g,0,0,0,b=>{
   mammalContour(b,c,[[-.42,.3,0,0],[-.354,.298,.105,.123],[-.226,.303,.13,.147],[-.045,.313,.105,.12],[.164,.286,.129,.146],[.257,.306,.114,.125],[.384,.35,.08,.079],[.433,.355,0,0]],true)
 })
 g.userData.head=limb(body,0,.36,.38,h=>{B(h,c,0,0,.05,.09,.09,.12,round);B(h,'#bf8e65',0,-.02,.153,.061,.036,.044,round);B(h,'#281f19',0,-.005,.194,.022,.014,.011);for(const s of [-1,1]){B(h,c,s*.06,.08,.02,.034,.038,.02);B(h,'#cf9c76',s*.064,.085,.034,.02,.024,.009);B(h,'#201a16',s*.045,.018,.15,.014);B(h,'#eed9b4',s*.045,.023,.161,.004)}})
 g.userData.legs=[[-.08,.25],[.08,.25],[-.08,-.25],[.08,-.25]].map(([lx,lz])=>limb(body,lx,.28,lz,l=>smallPaw(l,c,.28,lz<0?.062:.051,lz<0)))
 g.userData.tail=limb(body,0,.3,-.4,t=>mammalTail(t,c,[[0,0,0],[.018,-.024,-.16],[.048,-.164,-.39],[.003,-.197,-.61],[-.024,-.126,-.76],[-.022,-.044,-.79]],.046,.02))
 g.userData.species='fossa'
 return g
}
// Up a trunk in small jumps off the hind legs with the tail hanging straight down, a look round, a turn on the bark, and
// down again head first. Sources and guesses are in habitats/fossa.md. c: {ph,k,h,top,tx,tz,n:[x,z] outward,r}
function fossaClimb(g,c,t,dt){
 const u=g.userData,p=g.position,[fl,fr,bl,br]=u.legs,e=Math.min(1,dt*9),s=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)}
 const set=(o,k,v,w=e)=>o[k]+=(v-o[k])*w,n=c.nv||(c.nv=new V(c.n[0],0,c.n[1])),base=H(c.tx,c.tz)
 // Orientation from the way its back faces and the way its head points.
 const pose=(back,head)=>{const x=new V().crossVectors(back,head).normalize();return new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(x,back.clone(),new V().crossVectors(x,back)))}
 const up=new V(0,1,0),bark=(h,psi)=>{const side=new V().crossVectors(up,n);g.quaternion.copy(pose(n,up.clone().multiplyScalar(Math.cos(psi)).addScaledVector(side,Math.sin(psi))));p.set(c.tx+n.x*c.r,base+h,c.tz+n.z*c.r)}
 const spread=on=>{fl.rotation.z=-.12*on;fr.rotation.z=.12*on}
 c.k+=dt;u.climb=c.ph
 if(c.ph==='leap'){
   // Crouch, then spring onto the bark.
   if(!c.from){c.from=p.clone();c.q=g.quaternion.clone()}
   const q=s((c.k-.35)/.45),crouch=s(c.k/.3)*(1-q);g.quaternion.copy(c.q).slerp(pose(n,up),q);const y=c.from.y
   p.set(c.from.x+(c.tx+n.x*c.r-c.from.x)*q,y+(base+.52-y)*Math.sin(q*Math.PI/2),c.from.z+(c.tz+n.z*c.r-c.from.z)*q);u.body.position.y=-.06*crouch
   set(fl.rotation,'x',-.55*q-.3*crouch);set(fr.rotation,'x',-.55*q-.3*crouch);set(bl.rotation,'x',.7*q-.4*crouch);set(br.rotation,'x',.7*q-.4*crouch);set(u.head.rotation,'x',-.25*q);spread(q)
   if(c.k>=.85){c.ph='up';c.k=0;c.h=.52}
 }else if(c.ph==='up'){
   // Each jump takes a third of a second, with a short hold.
   const n0=.5,i=Math.floor(c.k/n0),f=(c.k-i*n0)/n0,j=s(f/.66),h=.52+(i+j)*.17,done=h>=c.top
   bark(Math.min(h,c.top),0);const push=Math.sin(Math.PI*Math.min(1,f/.66))
   fl.rotation.x=fr.rotation.x=-.55-.35*push;bl.rotation.x=br.rotation.x=-.25+.95*push;set(u.head.rotation,'x',-.3);set(u.head.rotation,'y',0);set(u.tail.rotation,'y',0);set(u.tail.rotation,'x',0)
   if(done){c.ph='look';c.k=0;c.h=c.top;c.stay=3+Math.random()*4}
 }else if(c.ph==='look'){
   bark(c.h,0);set(fl.rotation,'x',-.5);set(fr.rotation,'x',-.75);set(bl.rotation,'x',.1);set(br.rotation,'x',-.2);u.head.rotation.y+=(1.1*Math.sin(c.k*1.3)*s(c.k)*s(c.stay-c.k)-u.head.rotation.y)*e
   if(c.k>=c.stay){c.ph='turn';c.k=0}
 }else if(c.ph==='turn'){
   const q=s(c.k/2.2);bark(c.h-.12*q,c.way*Math.PI*q);u.legs.forEach((l,i)=>set(l.rotation,'x',.4*Math.sin(c.k*9+(i%2)*Math.PI)*Math.sin(Math.PI*q)+(i<2?-.4:.75)*q));set(u.head.rotation,'x',-.35*q);set(u.head.rotation,'y',c.way*.5*Math.sin(Math.PI*q))
   if(c.k>=2.2){c.ph='down';c.k=0;c.h-=.12}
 }else if(c.ph==='down'){
   // Head first, legs by turns, the hind feet turned back to grip.
   c.h-=.34*s(c.k/.6)*dt;bark(c.h,c.way*Math.PI);const a=c.h*13
   u.legs.forEach((l,i)=>set(l.rotation,'x',(i<2?-.4:.75)+.38*Math.sin(a+((i===0||i===3)?0:Math.PI))));set(u.head.rotation,'x',-.45);set(u.head.rotation,'y',.25*Math.sin(t*1.1));set(u.tail.rotation,'x',.12)
   if(c.h<=.55){c.ph='off';c.k=0;c.q=g.quaternion.clone();c.from=p.clone()}
 }else{
   const q=s(c.k/.8),x=c.tx+n.x*(c.r+.62),z=c.tz+n.z*(c.r+.62);g.quaternion.copy(c.q).slerp(pose(up,n),q)
   p.set(c.from.x+(x-c.from.x)*q,c.from.y+(H(x,z)-c.from.y)*(1-Math.cos(q*Math.PI/2)),c.from.z+(z-c.from.z)*q);for(const l of u.legs)set(l.rotation,'x',0);set(u.head.rotation,'x',0);set(u.head.rotation,'y',0);set(u.tail.rotation,'x',0);spread(1-q)
   if(c.k>=.8){g.rotation.set(0,Math.atan2(n.x,n.z),0);u.body.position.y=0;spread(0);u.climb=null;return false}
 }
 return true
}
// The ground within 5 m of the log, stopping short of the retaining wall.
function fossaPatch(x,z){
 const wall=data.rails[10][1],poly=[]
 for(let k=0;k<48;k++){const a=k/48*2*Math.PI,c=Math.cos(a),s=Math.sin(a);let r=5
   for(let i=1;i<wall.length;i++){const [ax,az]=wall[i-1],[bx,bz]=wall[i],ex=bx-ax,ez=bz-az,D=c*ez-s*ex;if(Math.abs(D)<1e-6)continue
     const q=((ax-x)*ez-(az-z)*ex)/D,w=((ax-x)*s-(az-z)*c)/D;if(q>0&&w>=0&&w<=1)r=Math.min(r,Math.max(.3,q-.7*Math.hypot(ex,ez)/Math.max(.35*Math.hypot(ex,ez),Math.abs(D))))}
   poly.push([x+c*r,z+s*r])}
 poly.push(poly[0]);return poly
}
function fossaLife(x,y,z,free,tree){
 const poly=fossaPatch(x,z)
 // Goals it can walk to in a straight line without going through its log.
 let me=null,stale=false
 const onLog=(X,Z)=>Math.abs(X-x)<1.95&&Math.abs(Z-z-.2-(X-x)*.12)<.5
 const past=(u,v)=>{if(onLog(u,v))return false;if(me)for(let i=0;i<=24;i++){const f=i/24,X=me.x+(u-me.x)*f,Z=me.z+(v-me.z)*f;if(Math.hypot(X-me.x,Z-me.z)>.3&&onLog(X,Z))return false}return true}
 const spot=()=>{for(let i=0;i<40;i++){const a=Math.random()*6.3,r=1+Math.random()*3.8,u=x+Math.cos(a)*r,v=z+Math.sin(a)*r;if(free(u,v)&&inside(u,v,poly)&&past(u,v))return [u,v]}return null}
 let st=spot();if(!st)return
 actor(()=>fossaActor(st[0],st[1],Math.random()*6.3),g=>{
   const u=g.userData,body=u.body;me=g.position
   const roam=roamer(g,poly,{speed:.55,leg:.28,swing:.45,bob:0,turn:2,pivot:true,interrupt:()=>{const q=stale;stale=false;return q},pause:[3,10],space:1,spot,extra:(g,t,dt,mode,a)=>{mammalStep(u.legs,mode==='walk',.45,.023);u.tail.rotation.y=.12*Math.sin(t*1.5+a.seed);if(mode==='walk')u.head.rotation.x=.25}})
   const A=[x-1.5,z+.02],Bp=[x+1.5,z+.38],ly=k=>y+.25+.15*k+.24
   let mode='roam',left=15+Math.random()*30,k=0,dir=1,mk=-1,mt=0,c=null,from=null,tries=0
   // Climb on the side a little round from the path, so the climb is seen from the side.
   const n=tree&&(()=>{const q=nearest(tree[0],tree[1]),a=Math.atan2(q.X-tree[0],q.Z-tree[1]);for(const o of [.95,-.95,.5,-.5,1.5,-1.5,2.2,-2.2]){const v=[Math.sin(a+o),Math.cos(a+o)];if(Math.hypot(tree[0]+v[0]*.8-x,tree[1]+v[1]*.8-z)<4.4&&Math.abs(tree[1]+v[1]*.8-z)>.75&&inside(tree[0]+v[0]*1.1,tree[1]+v[1]*1.1,poly))return v}return null})()
   const foot=n&&[tree[0]+n[0]*.72,tree[1]+n[1]*.72]
   // A clear straight walk to the foot of the tree: not over the log, not through the trunk.
   const clear=p=>{for(let i=0;i<=20;i++){const f=i/20,X=p.x+(foot[0]-p.x)*f,Z=p.z+(foot[1]-p.z)*f;if(!inside(X,Z,poly)||Math.hypot(X-tree[0],Z-tree[1])<.5||Math.abs(X-x)<2&&Math.abs(Z-z-.2-(X-x)*.12)<.5)return false}return true}
   return (a,t,dt)=>{
     const p=g.position;left-=dt
     if(mode==='roam'){roam(a,t,dt);if(left<=0){if(foot&&tries===0)tries=Math.random()<.6?12:-1;if(tries>0&&clear(p)){tries=0;mode='tree'}else if(tries>1){tries--;left=2}else{tries=0;dir=p.x<x?1:-1;mode='go'}}return}
     if(mode==='climb'){if(!fossaClimb(g,c,t,dt)){mode='roam';stale=true;left=30+Math.random()*40}return}
     const end=dir>0?A:Bp,walk=(tx,tz,sp)=>{const dx=tx-p.x,dz=tz-p.z,d=Math.hypot(dx,dz);const o=wrapA(Math.atan2(dx,dz)-g.rotation.y);g.rotation.y+=Math.max(-3*dt,Math.min(3*dt,o));const v=Math.min(d,sp*dt)*Math.max(0,Math.cos(o));p.x+=Math.sin(g.rotation.y)*v;p.z+=Math.cos(g.rotation.y)*v
       const ph=t*7;u.legs.forEach((l,i)=>l.rotation.x=.45*Math.sin(ph+((i===0||i===3)?0:Math.PI)));return d}
     if(mode==='tree'){const d=Math.hypot(foot[0]-p.x,foot[1]-p.z);p.y=H(p.x,p.z)
       if(d>.06){walk(foot[0],foot[1],.55);return}
       const o=wrapA(Math.atan2(-n[0],-n[1])-g.rotation.y);g.rotation.y+=Math.max(-2*dt,Math.min(2*dt,o));u.legs.forEach((l,i)=>l.rotation.x*=.9)
       if(Math.abs(o)<.03){mode='climb';c={ph:'leap',k:0,h:0,top:tree[2],tx:tree[0],tz:tree[1],n,r:.17,way:Math.random()<.5?1:-1}}return}
     if(mode==='go'){const q=[end[0]-dir*.6,end[1]];p.y=H(p.x,p.z);if(Math.hypot(q[0]-p.x,q[1]-p.z)>.08){walk(q[0],q[1],.55);return}
       const o=wrapA(Math.atan2((Bp[0]-A[0])*dir,(Bp[1]-A[1])*dir)-g.rotation.y);g.rotation.y+=Math.max(-2*dt,Math.min(2*dt,o));u.legs.forEach(l=>l.rotation.x*=.9);if(Math.abs(o)<.05){mode='hop';k=0;from=[p.x,p.y,p.z]}return}
     if(mode==='hop'){if(k===0)mk=Math.random()<.5?(dir>0?.18+Math.random()*.2:.82-Math.random()*.2):-1;k+=dt*1.7;const e=dir>0?0:1,q=Math.min(1,k);g.rotation.y+=wrapA(Math.atan2((Bp[0]-A[0])*dir,(Bp[1]-A[1])*dir)-g.rotation.y)*Math.min(1,dt*6);p.set(from[0]+(end[0]-from[0])*q,from[1]+(ly(e)-from[1])*Math.sin(q*Math.PI/2)+.12*Math.sin(q*Math.PI),from[2]+(end[1]-from[2])*q);u.legs.forEach((l,i)=>l.rotation.x=(i<2?-.6:.6)*Math.sin(q*Math.PI));if(k>=1){mode='log';k=dir>0?0:1}return}
     if(mode==='mark'){mt+=dt;const e=Math.min(1,mt*3,(4.5-mt)*3),kk=Math.max(0,Math.min(1,k));k+=dir*dt*.025*(mt>.6&&mt<3.9?1:0)
       const tx=A[0]+(Bp[0]-A[0])*kk,tz=A[1]+(Bp[1]-A[1])*kk;p.x=tx;p.z=tz;p.y=ly(kk);body.rotation.x=-.3*e;body.position.y=-.04*e
       const [fl,fr,bl,br]=u.legs;fl.rotation.x=fr.rotation.x=.3*e;bl.rotation.x=br.rotation.x=-.9*e+.12*Math.sin(t*5)*e;u.tail.rotation.x=.35*e;u.head.rotation.x=.1*e
       if(mt>=4.5){body.rotation.x=0;body.position.y=0;u.tail.rotation.x=0;mode='log'}return}
     if(mode==='log'){k+=dir*dt*.18;if(mk>=0&&Math.abs(k-mk)<.015){mk=-1;mode='mark';mt=0;return}const kk=Math.max(0,Math.min(1,k));const tx=A[0]+(Bp[0]-A[0])*kk,tz=A[1]+(Bp[1]-A[1])*kk;g.rotation.y+=wrapA(Math.atan2((Bp[0]-A[0])*dir,(Bp[1]-A[1])*dir)-g.rotation.y)*Math.min(1,dt*8);p.x=tx;p.z=tz;p.y=ly(kk)
       const ph=t*6;u.legs.forEach((l,i)=>l.rotation.x=.35*Math.sin(ph+((i===0||i===3)?0:Math.PI)))
       if(Math.abs(kk-.5)<.02){mode='lie';left=30+Math.random()*60}return}
     if(mode==='lie'){body.position.y+=(-.2-body.position.y)*Math.min(1,dt*2);u.legs.forEach((l,i)=>l.rotation.x+=((i<2?-1.3:1.3)-l.rotation.x)*Math.min(1,dt*2))
       u.tail.rotation.x+=(.9-u.tail.rotation.x)*Math.min(1,dt);u.head.rotation.x=.15+.05*Math.sin(t*.3)
       if(left<=0){mode='off';k=0}return}
     if(mode==='off'){body.position.y*=.85;u.tail.rotation.x*=.9;u.legs.forEach(l=>l.rotation.x*=.85);k+=dt*2;const s2=Math.sin(g.rotation.y+1.57),c2=Math.cos(g.rotation.y+1.57)
       p.x+=s2*dt*1.2;p.z+=c2*dt*1.2;const gy=H(p.x,p.z);p.y=gy+(ly(.5)-gy)*Math.max(0,1-k)+.12*Math.sin(Math.min(1,k)*Math.PI)
       if(k>=1){p.y=gy;body.position.y=0;u.tail.rotation.x=0;u.head.rotation.x=0;mode='roam';stale=true;left=40+Math.random()*60}}
   }
 })
}

// Southern ground hornbills: big black birds that stride slowly over the open ground on long legs, stopping to stab and
// probe the soil with their heavy bills for insects. Now and then one stands tall, puffs out its red throat pouch and
// booms (they call in deep booms that carry for kilometres). Guesses: group of 3, pace (about 0.5 m/s), how often they boom.
function hornbillActor(x,z,a){
 const g=group(scene,x,H(x,z),z,a),k='#1d1c1c'
 const body=g.userData.body=limb(g,0,0,0,b=>B(b,k,0,.6,0,.18,.2,.3,round))
 const head=g.userData.head=limb(body,0,.7,.18,h=>{B(h,k,0,.089,.04,.082,.173,.093,round).rotation.x=.42
   B(h,k,0,.25,.12,.08,.08,.09,round);for(const s of [-1,1]){
     B(h,'#c42a22',s*.059,.25,.157,.026,.044,.047);B(h,'#eaca81',s*.082,.261,.163,.014);B(h,'#161616',s*.091,.261,.163,.009)}
   B(h,'#322e2b',0,.282,.202,.04,.038,.072)
   L(h,'#2b2826',[0,.24,.164],[0,.216,.29],.041);L(h,'#2b2826',[0,.216,.29],[0,.16,.38],.04,cone)})
 g.userData.pouch=limb(head,0,.16,.18,p=>{
   B(p,'#c42a22',0,0,-.019,.058,.082,.048,round)
   B(p,'#a92021',0,.048,-.014,.066,.04,.039)})
 g.userData.legs=[-1,1].map(s=>limb(g,s*.07,.45,0,l=>{
   B(l,k,0,-.038,0,.047,.112,.061)
   const ankle=[s*.013,-.206,-.031],foot=[s*.024,-.428,.022],grey='#3a3735'
   L(l,grey,[0,-.09,0],ankle,.025);B(l,grey,...ankle,.03)
   L(l,grey,ankle,foot,.021);B(l,grey,...foot,.036,.022,.045)
   L(l,grey,foot,[s*.023,-.438,-.044],.011,cone)
   for(let i=-1;i<=1;i++){
     const toe=[s*.024+i*.053,-.437,.143-.024*Math.abs(i)]
     L(l,grey,foot,toe,.013);L(l,'#171616',toe,[toe[0],-.447,toe[2]+.022],.01,cone)}
 }))
 g.userData.wings=[-1,1].map(s=>{const w=limb(body,s*.15,.6,.12,w=>{B(w,'#28282b',s*.013,0,-.21,.034,.128,.268,round);B(w,'#ece8de',-s*.02,0,-.36,.015,.085,.1,round)});w.rotation.order='YXZ';w.userData.s=s;return w})
 g.userData.tail=limb(body,0,.56,-.28,t=>B(t,k,0,0,-.12,.06,.025,.14,round))
 g.userData.species='ground hornbill'
 return g
}
// Ground hornbills sunbathe (SDZWA fact sheet "Southern Ground Hornbill", Behavior & Ecology, updated 2026-01-14, after
// Kemp and Kemp 1980): they "lay the body down on the ground with wings outstretched", "tail fanned; head lolls to one
// side", "duration typically brief" (under 2 minutes), and "one member of a group often walks among basking birds and
// preens them". The spread wings show the white primaries the folded wings hide. Here a resting bird now and then drops
// flat like that for 40-100 s, and a group-mate may walk over and nibble through its feathers. Estimates: how often,
// the wing angle, how often a mate comes to preen and for how long; no check for sun or cloud.
function hornbillBask(g,dt,t,b){
 const u=g.userData,on=b.bask>0,e=Math.min(1,dt*(on?2.5:3))
 b.w+=((on?1:0)-b.w)*e;const w=b.w
 u.body.position.y=-.36*w;u.body.rotation.x+=((on?.12:u.body.rotation.x)-u.body.rotation.x)*e
 for(const l of u.legs)l.scale.y=1-.85*w
 for(const q of u.wings){const s=q.userData.s,ya=g.rotation.y-s*1.25+Math.PI,p=g.position,tx=p.x+s*.15*Math.cos(g.rotation.y)+.4*Math.sin(ya),tz=p.z-s*.15*Math.sin(g.rotation.y)+.4*Math.cos(ya),dh=H(tx,tz)-p.y
   q.rotation.y=-s*1.25*w;q.rotation.z=-s*1.45*w;q.rotation.x=w*Math.asin(Math.max(-.9,Math.min(.9,(dh+.06-.23)/.45)))}
 u.tail.scale.x=1+1.1*w;u.tail.rotation.x=-.15*w
 u.head.rotation.z=b.loll*.75*w;if(on)u.head.rotation.x+=(.35-u.head.rotation.x)*e
 u.pouch.scale.setScalar(1)
}
// Ground hornbills toss their food (SDZWA fact sheet "Southern Ground Hornbill", Diet, updated 2026-01-14: an item is
// "grasped with the tip of the bill; it is then tossed into the air before it is caught and swallowed" (Sclater 1902);
// "birds often toss the item into the air before catching it and swallowing"). About one probing stop in three, the bird
// comes up with a grub in its bill tip, flicks its head up to throw it a hand's height into the air, catches it and
// gulps. Estimates: how often, the item's look and size, the throw height (~20 cm) and the timing.
let hbItemGeo=null,hbItemMat=null,hbTip=null
function hornbillToss(g,dt,me){
 const u=g.userData,k=me.toss+=dt,e=Math.min(1,dt*8)
 if(!hbTip){hbItemGeo=new T.SphereGeometry(.02,6,4);hbItemMat=new T.MeshLambertMaterial({color:'#6b4a2a'});hbTip=new T.Vector3()}
 if(!me.item){me.item=new T.Mesh(hbItemGeo,hbItemMat);me.item.scale.set(1,.7,1.8);g.add(me.item)}
 const it=me.item;u.body.rotation.x+=(.1-u.body.rotation.x)*e;u.head.rotation.y*=.8
 const hx=k<.32?1.2-1.5*Math.sin(k/.32*Math.PI/2):k<.8?-.3:k<1.35?-.3+.18*Math.abs(Math.sin((k-.8)/.55*Math.PI*2)):k<1.8?-.3+1.5*(k-1.35)/.45:1.2
 u.head.rotation.x=hx;u.head.updateWorldMatrix(true,false);u.head.localToWorld(hbTip.set(0,.16,.38))
 if(k<.32){it.visible=true;it.position.copy(g.worldToLocal(hbTip.clone()))}
 else if(k<.32+me.fly){if(!me.p0){me.p0=it.position.clone()}const f=k-.32;it.position.set(me.p0.x,me.p0.y+2*f-4.9*f*f,me.p0.z);it.rotation.x+=dt*14}
 else it.visible=false
 if(k>=1.8){me.toss=0;me.p0=null;it.visible=false}
}
function groundHornbills(free){
 const poly=[[80,-165],[110,-165],[110,-140],[80,-140],[80,-165]]
 const spot=()=>{for(let i=0;i<40;i++){const x=80+Math.random()*30,z=-165+Math.random()*25;if(free(x,z))return [x,z]}return null}
 const flock=[]
 for(let i=0;i<3;i++){const st=spot();if(!st)return
   actor(()=>hornbillActor(st[0],st[1],Math.random()*6.3),g=>{
     const u=g.userData;let boom=0,next=60+Math.random()*120
     const me={g,bask:0,w:0,loll:1,nextBask:90+Math.random()*240,preen:0,to:null};flock.push(me);u.hb=me
     const way=q=>{const p=g.position,n=Math.ceil(Math.hypot(q[0]-p.x,q[1]-p.z)/.6);for(let k=1;k<n;k++)if(!free(p.x+(q[0]-p.x)*k/n,p.z+(q[1]-p.z)*k/n))return false;return true}
     const safe=()=>{for(let j=0;j<20;j++){const q=spot();if(!q)return null;if(way(q))return q}return null}
     const mate=()=>{if(me.bask>0||me.preen>0||Math.random()>.6)return null;const o=flock.find(q=>q!==me&&q.bask>25&&!flock.some(r=>r.to===q));if(!o)return null
       const p=o.g.position,an=o.g.rotation.y+(Math.random()<.5?1:-1)*.9,X=p.x+Math.sin(an)*.75,Z=p.z+Math.cos(an)*.75;if(!inside(X,Z,poly)||!free(X,Z)||!way([X,Z]))return null;me.to=o;return [X,Z]}
     return roamer(g,poly,{speed:.5,leg:.45,swing:.45,bob:.02,turn:1.5,graze:.6,pause:[4,12],space:.8,spot:()=>mate()||safe(),rise:()=>Math.max(me.bask,me.preen),extra:(g,t,dt,mode,a)=>{
       if(mode!=='walk'){me.nextBask-=dt;if(me.nextBask<=0&&!me.to&&boom<=0){me.bask=40+Math.random()*60;me.toss=0;me.tossIn=-1;me.p0=null;if(me.item)me.item.visible=false;me.loll=Math.random()<.5?1:-1;me.nextBask=360+Math.random()*480}}
       if(me.to&&mode!=='walk'){const o=me.to;if(me.preen<=0){if(o.bask>8&&Math.hypot(o.g.position.x-g.position.x,o.g.position.z-g.position.z)<1.2)me.preen=Math.min(o.bask-3,15+Math.random()*20);else me.to=null}}
       if(me.bask>0||me.w>.01){me.bask-=dt;hornbillBask(g,dt,t,me);if(me.bask>0)return}
       if(me.preen>0){const o=me.to,p=g.position;me.preen-=dt;if(me.preen<=0||!(o.bask>0)){me.preen=0;me.to=null}
         else{g.rotation.y+=wrapA(Math.atan2(o.g.position.x-p.x,o.g.position.z-p.z)-g.rotation.y)*Math.min(1,dt*3);u.body.rotation.x+=(.55-u.body.rotation.x)*Math.min(1,dt*3);u.head.rotation.x=1.25+.18*Math.max(0,Math.sin(t*9));u.head.rotation.y=.25*Math.sin(t*.9);return}}
       u.head.rotation.y*=.9
       if(mode!==me.lm){me.lm=mode;me.tossIn=mode==='graze'&&Math.random()<.35?1.5+Math.random()*3:-1;me.fly=4/9.8}
       if(me.tossIn>0){me.tossIn-=dt;if(me.tossIn<=0&&boom<=0)me.toss=1e-3}
       if(me.toss>0){hornbillToss(g,dt,me);return}
       next-=dt;if(mode!=='walk'&&next<=0){boom=4;next=90+Math.random()*180}
       if(boom>0){boom-=dt;u.head.rotation.x=-.3;const s=1+1.4*Math.max(0,Math.sin((4-boom)*Math.PI*.75));u.pouch.scale.set(s,s,s);return}
       u.pouch.scale.setScalar(1)
       u.body.rotation.x+=((mode==='graze'?.4:0)-u.body.rotation.x)*Math.min(1,dt*3)
       if(mode==='graze'){const s=Math.sin(t*2.3+a.seed);u.head.rotation.x=1.2+(s>.6?.35:0)}
       else u.head.rotation.x=mode==='walk'?.15*Math.sin(t*4.5):0}})
   })}
}

// The kopje's pair of bateleur eagles. They glide from perch to perch, rocking from side to side, and when one lands beside
// the other they greet with a deep bow, wings raised and bill at the feet. Sources and guesses: habitats/bateleur.md.
function bateleurActor(x,y,z,a,hen){
 const g=group(scene,x,y,z,a),k='#1b1b1e',red='#cf2a20',u=g.userData;if(hen)g.scale.setScalar(1.05)
 u.body=limb(g,0,.17,0,b=>{
   B(b,k,0,.13,.02,.092,.165,.1,round);B(b,'#84402a',0,.12,-.05,.068,.15,.064,round);B(b,'#84402a',0,-.045,-.072,.046,.075,.024,round)
   B(b,k,0,.262,.018,.078,.085,.084,round);for(const s of [-1,1])B(b,k,s*.046,-.02,.022,.04,.075,.05,round)})
 u.head=limb(u.body,0,.31,.03,h=>{
   B(h,k,0,.026,0,.066,.064,.074,round);B(h,k,0,-.004,-.046,.066,.075,.055,round)
   B(h,red,0,.018,.052,.044,.034,.036,round);B(h,'#e2902f',0,.009,.094,.02,.022,.031,round);L(h,'#39424a',[0,.012,.116],[0,-.036,.134],.0165,cone)
   for(const s of [-1,1]){B(h,'#d8a23c',s*.043,.034,.054,.013);B(h,'#1c0f0a',s*.049,.035,.057,.0105)}})
 u.wings=[-1,1].map(s=>limb(u.body,s*.088,.235,-.012,l=>{
   // Built hanging down: the outer face becomes the top of the open wing, the inner one its white underside.
   B(l,k,0,-.2,-.012,.013,.215,.118,round);B(l,k,0,-.335,.006,.011,.085,.075,round)
   for(let j=0;j<5;j++)L(l,k,[0,-.33,.055-j*.028],[0,-.425+j*j*.004,.05-j*.034],.013,cone)
   B(l,'#a59c92',s*.009,-.1,.022,.01,.115,.09,round);if(hen)B(l,'#b7b0a5',s*.0085,-.235,-.05,.009,.1,.042,round)
   B(l,'#efece4',-s*.0085,-.2,.03,.0095,.19,hen?.082:.07,round)}))
 // Folded along the back, or open: tip out to the side, leading edge forward.
 u.fold=new T.Quaternion().setFromEuler(new T.Euler(.1,0,0))
 u.open=[-1,1].map(s=>new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(new V(0,0,-s),new V(-s,0,0),new V(0,1,0))))
 u.legs=limb(g,0,.17,0,l=>{for(const s of [-1,1]){const f=s*.044;L(l,red,[f,0,.005],[f,-.155,.005],.0125);for(let d=-1;d<=1;d++){L(l,red,[f,-.158,.005],[f+d*.022,-.162,.058],.0085);L(l,'#26211f',[f+d*.022,-.16,.056],[f+d*.024,-.168,.074],.006,cone)}
   L(l,red,[f,-.158,.005],[f,-.162,-.034],.0085)}})
 u.species='bateleur';bateleurPose(u,.42,0,0,0,0);return g
}
let batSpin,batUp
// Body pitch, wings open 0-1, wings raised (radians above level), head pitch and turn, legs trailing.
function bateleurPose(u,pitch,open,raise,hx,hy,trail=0){
 batSpin??=new T.Quaternion();batUp??=new T.Vector3(0,1,0)
 u.body.rotation.x=pitch;u.head.rotation.set(hx-pitch*(pitch<.9?.9:1),hy,0);u.legs.rotation.x=trail
 u.wings.forEach((w,i)=>{const s=i?1:-1;batSpin.setFromAxisAngle(batUp,s*raise);w.quaternion.copy(u.open[i]).premultiply(batSpin);batSpin.copy(u.fold).slerp(w.quaternion,open);w.quaternion.copy(batSpin);w.scale.set(1,1+.92*open,.72+.43*open)})
}
// perches: pairs of facing seats, [[x,y,z],[x,y,z]]. eye: where visitors stand.
function bateleurPair(perches,eye,fit){
 const swing=k=>1-(1-Math.sin(k*Math.PI))**2,batAt=new V(),birds=[],D={due:14+Math.random()*10,greet:null},ease=v=>{v=Math.max(0,Math.min(1,v));return v*v*(3-2*v)}
 const other=b=>birds[1-b.i],spot=b=>perches[b.at][b.seat]
 const send=(b,n)=>{const o=other(b);if(b.fly||n===b.at)return;const to=n===o.at?1-o.seat:+(Math.random()<.5),A=b.g.position.clone(),Z=new V(...perches[n][to]),len=A.distanceTo(Z),side=new V(Z.z-A.z,0,A.x-Z.x).normalize()
   // The straightest path that swings clear of the other bird and keeps its wings inside the net.
   let best=null,score=-9;for(const s of [.6,-.6,1.2,-1.2,1.8,-1.8])for(const up of [0,.6,1.2]){let m=1.25,ok=true
     for(let k=.05;k<1&&ok;k+=.05){batAt.lerpVectors(A,Z,k).addScaledVector(side,s*swing(k));batAt.y+=up*swing(k);ok=fit(batAt.x,batAt.z);m=Math.min(m,batAt.distanceTo(o.g.position))}
     const v=(ok?0:-5)+m*4-Math.abs(s)*.1-up*.12;if(v>score){score=v;best=[s,up]}}
   const [s,up]=best;b.fly={A,Z,len,side,s,up,k:0,T:.9+len/3.4,yaw0:b.g.rotation.y,ph:Math.random()*6};b.at=n;b.seat=to}
 for(let i=0;i<2;i++)actor(()=>bateleurActor(...perches[i][i],0,i===1),g=>{
   const b={g,i,at:i,seat:i,fly:null,bow:0};birds.push(b);const u=g.userData,p=g.position;let look=0,hy=0,lookT=0,want=null,open=0
   return (a,t,dt)=>{
     if(birds.length<2)return
     const o=other(b)
     if(!i){
       if(!D.greet&&!b.fly&&!o.fly){D.due-=dt;if(D.due<=0){const w=Math.random()<.5?b:o,r=other(w);D.due=16+Math.random()*18
         const free=perches.map((_,n)=>n).filter(n=>n!==w.at&&n!==r.at);send(w,w.at!==r.at&&Math.random()<.7?r.at:free[Math.random()*free.length|0])}}
       if(D.greet){D.greet.k+=dt;if(D.greet.k>D.greet.end){D.greet=null;D.due=15+Math.random()*20}}}
     const F=b.fly
     if(F){
       F.k+=dt/F.T;const k=Math.min(1,F.k),e=k<.15?k*k/.255:k>.8?1-(1-k)*(1-k)/.34:(k-.075)/.825,m=swing(e)
       p.lerpVectors(F.A,F.Z,e).addScaledVector(F.side,F.s*m);p.y+=F.up*m-.22*Math.sin(e*Math.PI*2)*Math.min(1,F.len/5)+.3*Math.max(0,e-.55)*(1-e)*4
       const dx=F.Z.x-F.A.x,dz=F.Z.z-F.A.z,c=F.s*2*(1-Math.sin(e*Math.PI))*Math.PI*Math.cos(e*Math.PI),yaw=Math.atan2(dx+F.side.x*c,dz+F.side.z*c),off=wrapA(yaw-g.rotation.y)
       g.rotation.y+=Math.max(-6*dt,Math.min(6*dt,off))
       const up=ease(k/.12),down=ease((k-.8)/.2),air=up*(1-down);open=ease(k/.09)*(1-ease((k-.93)/.07)*.8)
       // A few strong beats to leave, then stiff wings held in a V, rocking from side to side.
       const beat=Math.max(1-ease((k-.2)/.14),ease((k-.76)/.1)*(1-ease((k-.94)/.06))),flap=.75*beat*Math.sin(F.k*F.T*17)
       g.rotation.z=.42*air*Math.sin(F.k*F.T*4.2+F.ph)*(1-beat*.7);bateleurPose(u,.42+.95*air,open,.3+flap+.35*down,.12*air,0,1.35*air);u.flying=air
       if(F.k>=1){p.copy(F.Z);b.fly=null;g.rotation.z=0;u.flying=0;if(o.at===b.at)D.greet={k:-1.4,first:b,end:Math.random()<.5?6.2:11.6}}
       return}
     // Facing the other bird on a shared perch, otherwise out toward the path.
     const s=spot(b),near=o.at===b.at,q=o.g.position;want=near&&D.greet?Math.atan2(q.x-p.x,q.z-p.z):Math.atan2(eye[0]-p.x,eye[1]-p.z)+(b.i?.55:-.5)
     const off=wrapA(want-g.rotation.y),turning=Math.abs(off)>.02;if(turning)g.rotation.y+=Math.max(-1.7*dt,Math.min(1.7*dt,off));p.set(s[0],s[1]+(Math.abs(off)>.15?.012*Math.abs(Math.sin(t*9)):0),s[2])
     // The newcomer bows first, the other answers.
     let bow=0;if(D.greet&&near){const c=((D.greet.k%5.4)+5.4)%5.4-(D.greet.first===b?0:2.6);if(D.greet.k>=0&&D.greet.k<D.greet.end-.6)bow=ease(c/.55)*ease((2.7-c)/.6)}
     b.bow=u.bow=bow;open+=((bow>.02?.82*bow:0)-open)*Math.min(1,dt*(bow>.02?14:5))
     lookT-=dt;if(lookT<=0){look=(Math.random()-.5)*2;lookT=.8+Math.random()*2.6}hy+=((near&&D.greet?0:look)-hy)*Math.min(1,dt*9)
     bateleurPose(u,.42+1.2*bow+.01*Math.sin(t*1.6+i),open,.95,.35*bow+.04*Math.sin(t*.7+i),hy*(1-bow))
   }})
}

// Klipspringers: small antelopes that stand on the very tips of their hooves on top of the kopje boulders, watching all
// round with big ears flicking. Now and then one gathers itself and bounds across to a free boulder top in a single arcing
// leap, legs tucked, landing neatly with all four hooves together, as they really do. Guesses: two animals, leaps up to
// 7 m, how often they hop.
function klipActor(x,y,z,a){
 const g=group(scene,x,y,z,a),c='#9a8058'
 const body=g.userData.body=limb(g,0,0,0,b=>{
   stockProfile(b,c,[[-.277,.506,.013,.027],[-.21,.494,.103,.136],[-.08,.474,.127,.145],
     [.095,.481,.12,.132],[.195,.5,.09,.103],[.24,.504,.008,.026]])
   B(b,'#ede0bd',0,.371,.025,.085,.048,.156,round)
   L(b,'#68523c',[0,.514,-.226],[0,.57,-.32],.023,cone)
 })
 g.userData.head=limb(body,0,.55,.14,h=>{L(h,c,[0,0,0],[0,.15,.06],.04);B(h,c,0,.13,.06,.07,.08,.08,round)
   B(h,c,0,.104,.136,.04,.035,.052);B(h,'#30251e',0,.11,.18,.023,.018,.015)
   for(const side of [-1,1]){
     B(h,'#f5e0b4',side*.052,.145,.09,.023,.02,.032)
     B(h,'#231d17',side*.064,.143,.098,.013)
     B(h,'#362720',side*.051,.13,.127,.012,.008,.014)
     B(h,'#342927',side*.087,.207,.057,.039,.016,.009).rotation.z=side*.21
   }
   for(const s of [-1,1])B(h,'#6e5a3e',s*.07,.2,.04,.05,.03,.015,round);for(const s of [-1,1])L(h,'#2b2622',[s*.03,.186,.06],[s*.04,.31,.03],.016,cone)})
 g.userData.legs=[[-.05,.14],[.05,.14],[-.05,-.14],[.05,-.14]].map(([lx,lz])=>limb(body,lx,.45,lz,l=>{
   const joint=[0,-.23,lz<0?-.046:.012]
   B(l,c,0,-.044,0,.05,.129,lz<0?.078:.048)
   L(l,c,[0,-.07,0],joint,.027);B(l,c,...joint,.029)
   L(l,'#977349',joint,[0,-.419,0],.018)
   for(const side of [-1,1])B(l,'#31241d',side*.012,-.427,.006,.012,.023,.025)
 }))
 g.userData.species='klipspringer'
 return g
}
// Midday rest (San Diego Zoo Animals & Plants "Klipspringer": "Klipspringers are active mostly during the early morning
// and late afternoon hours, resting during the hottest part of the day"). From 11:00 to 15:00 on the zoo clock a
// klipspringer stays on its boulder top and lies down, legs folded under it, head up and ears turning; it doesn't hop.
// Outside those hours it stands and hops as before. Estimates: the hours, the lying pose.
// Nubian ibex bed down too (SDZWA fact sheet "Nubian Ibex", Behavior & Ecology, updated 2026-01-14: "Peak activity prior
// to c. 09:00"; "Rest and bed down in the heat of the day"; "shelter among crevices and ledges"). The ibex on the gelada
// yard's boulders (same code) lie down on their boulder tops over the same hours, sinking by the same share of their leg
// length; the two that roam the yard floor lie down where they stop (ibexBed/ibexRest) for 2-5 minutes at a time.
// Estimates: the hours (same as the klipspringers), how long each lie-down lasts, the pose.
function ibexBed(at,g){const u=g.userData,b=u.browse
 if(b&&at===b.at&&!klipNoon()){const dur=9+Math.random()*8;u.rear={k:0,dur,stand:b.stand,twig:b.twig};return -(dur+11)}
 return klipNoon()?-(120+Math.random()*180):0}
const ibexRise=g=>g.userData.ibexLie>0?1.4:0
// Keep the original rock or ground height. The folding legs, then the
// breast, take the weight. Recompute only as the rest pose changes.
function rockRest(g,fold){
 const u=g.userData
 if(!fold&&!u.restFold)return
 u.legs.forEach((q,i)=>{q.rotation.x=(i<2?1.27:-1.33)*fold})
 if(fold===u.restFold)return
 u.restFold=fold
 u.body.position.y=0
 if(fold)u.body.position.y=-stockSupport(g)/g.scale.y
}
function ibexRest(g,t,dt,mode,a){const u=g.userData;if(u.browseDue>0)u.browseDue-=dt;if(u.rear){u.ibexLie=0;ibexBrowse(g,dt);return}if((a.ic=(a.ic||0)-dt)<=0){a.ic=5;a.in=klipNoon()}
 a.il=Math.max(0,Math.min(1,(a.il||0)+(a.in&&mode!=='walk'&&mode!=='rise'?dt/2:-dt/1.2)));const l=a.il*a.il*(3-2*a.il);u.ibexLie=l
 if(l||u.restFold)g.position.y=H(g.position.x,g.position.z)
 rockRest(g,l)
}
// Standing on the hind legs to browse, as the Zoo describes its own ibex. Sources and guesses: habitats/nubian-ibex.md.
// The low tree, and where each ibex stands under it: x, z and size.
const IBEX_TREE={x:3.9,z:-28.3,stands:[[3.2,-25.8,1],[5,-26.2,.83]]}
const ibexFace=([x,z])=>Math.atan2(IBEX_TREE.x-x,IBEX_TREE.z-z)
// When it wants leaves it heads for its stand. If something is in the way it tries another place near the tree first.
function ibexToTree(g,poly){
 const u=g.userData;if(u.browseDue>0||klipNoon())return null
 if(Math.random()<.6)return u.browse.at
 for(let i=0;i<20;i++){const a=Math.random()*2*Math.PI,d=2+Math.random()*3.5,x=IBEX_TREE.x+S(a)*d,z=IBEX_TREE.z+C(a)*d;if(insideBy(x,z,poly,.8))return [x,z]}
 return null
}
// k from 0, on all fours, to 1, upright. The body turns about the hips and the hind feet stay where they are.
function ibexRear(g,k,sway=0,nod=0){
 const u=g.userData,q=1.12*k,s=S(q),c=C(q),lean=-.07*k+sway,[hy,hz]=[.61,-.291],points=u.legs[2].userData.contact??=stockSole(u.legs[2])
 let up=0;for(let i=0;i<points.length;i+=2)up=Math.max(up,S(lean)*points[i+1]-C(lean)*points[i])
 u.body.rotation.x=-q;u.body.position.y=up-(hy*c+hz*s);u.body.position.z=hz-(hz*c-hy*s)
 u.legs.forEach((l,i)=>l.rotation.x=i<2?.62*q+(i?1:-1)*.13*k+.8*sway:q+lean)
 u.head.rotation.x=.64*q+nod;u.head.rotation.y*=.9
}
// Where the lips come to when it stands upright, forward and up from its place on the ground.
const IBEX_LIPS=[.107,1.552]
function ibexBrowse(g,dt){
 const u=g.userData,b=u.rear,[x,z]=b.stand,p=g.position,ease=v=>{v=Math.max(0,Math.min(1,v));return v*v*(3-2*v)}
 b.k+=dt
 if(!b.up){
   // Shuffle round to face the bough.
   const dx=x-p.x,dz=z-p.z,d=Math.hypot(dx,dz),off=wrapA(ibexFace(b.stand)-g.rotation.y),r=Math.max(-1.8*dt,Math.min(1.8*dt,off)),v=Math.min(d,.4*dt)
   g.rotation.y+=r;if(d>1e-4){p.x+=dx/d*v;p.z+=dz/d*v}b.ph=(b.ph||0)+(v+Math.abs(r)*.25)/.6*2*Math.PI
   const go=d>.004||Math.abs(off)>.01;u.legs.forEach((l,i)=>l.rotation.x+=((go?.2:0)*S(b.ph+(i===0||i===3?0:Math.PI))-l.rotation.x)*Math.min(1,dt*9));plantStockFeet(g,H)
   if(!go&&Math.abs(u.legs[0].rotation.x)<.02){b.up=true;b.k=0}else if(b.k>9)u.rear=null
   return}
 const k=ease(b.k/.8)*ease((b.dur-b.k)/.75),eat=k>.98?1:0,t=b.k
 p.y=H(p.x,p.z);ibexRear(g,k,k*(.022*S(t*2.1)+.014*S(t*3.7)),eat*.055*S(t*8)*Math.max(0,S(t*1.1)+.35))
 if(b.twig)b.twig.rotation.x=eat*.07*S(t*8+.6)*Math.max(0,S(t*1.1)+.35)
 if(b.k>=b.dur){ibexRear(g,0);u.head.rotation.x=0;plantStockFeet(g,H);u.rear=null;u.browseDue=40+Math.random()*50}
}
// The low tree's shape: its fork, three limbs, and for each stand a bough whose twigs hang to that ibex's lips.
function ibexBoughs(){
 const {x,z,stands}=IBEX_TREE,y=H(x,z),fork=[x+.1,y+1.75,z+.12]
 return {fork,limbs:[[-.8,-.6,3.1],[.5,-.9,3.3],[.1,.5,3.5]].map(([a,b,h])=>[x+a,y+h,z+b]),boughs:stands.map(at=>{
   const [u,v,s]=at,a=ibexFace(at),n=S(a),c=C(a),end=[u+n*(IBEX_LIPS[0]*s+.03),H(u,v)+IBEX_LIPS[1]*s+.37,v+c*(IBEX_LIPS[0]*s+.03)]
   return {n,c,end,mid:fork.map((q,i)=>(q+end[i])/2+(i===1?.22:0))}})}
}
// Its leaves join the zoo's one foliage pass (visuals.js), which runs before the yard is built.
function ibexCrown(patches){
 const {limbs,boughs}=ibexBoughs()
 for(const [x,y,z] of limbs)patches.push([x,y+.35,z,2.5,1.5,1])
 for(const {mid:[x,y,z]} of boughs)patches.push([x,y+.3,z,1.5,.8,1])
}
function ibexTree(){
 const {x,z}=IBEX_TREE,y=H(x,z),bark='#7d6a52',{fork,limbs,boughs}=ibexBoughs(),twigs=[]
 yardObstacle(x,z,.16)
 L(scene,bark,[x-.04,y-.15,z-.03],fork,1,new T.CylinderGeometry(.085,.13,1,9))
 for(const q of limbs)L(scene,bark,fork,q,1,new T.CylinderGeometry(.03,.075,1,7))
 for(const {n,c,end,mid} of boughs){
   L(scene,bark,fork,mid,1,new T.CylinderGeometry(.035,.06,1,7));L(scene,bark,mid,end,1,new T.CylinderGeometry(.012,.035,1,6))
   twigs.push(limb(scene,...end,p=>{for(let i=0;i<9;i++){const w=i*2.4,r=i?.1+.16*((i*7)%5)/5:0,tip=[-n*.1*(i===0)+S(w)*r,i?-.26-.14*((i*3)%4)/4:-.41,-c*.1*(i===0)+C(w)*r]
     L(p,'#6a553c',[0,0,0],tip,.006)
     for(let j=0;j<8;j++){const f=.3+j*.1,e=w+j*2.4,q=tip.map(m=>m*f);L(p,['#5f8a3e','#4f7a38','#769a4a'][(i+j)%3],q,[q[0]+S(e)*.075,q[1]-.025,q[2]+C(e)*.075],.02,cone)}}}))}
 return twigs
}
const klipNoon=()=>{const h=habitatClock().hour;return h>=11&&h<15}
// Where a klipspringer comes down to eat: a step on the shoulder of its boulder, a place at the foot, and cut branches
// there (the Zoo feeds browse). On the side nearest the path if there's room. Sources and guesses: habitats/klipspringer.md.
function klipMeal(k,boulders,open){
 const [x,z,s]=boulders[k],y=H(x,z),room=(u,v,skip)=>Math.min(9,...boulders.map(([a,b,r],j)=>j===skip?9:Math.hypot(u-a,(v-b)/.85)-.866*r))
 let best=null,bd=1e9
 for(let i=0;i<=16;i++)for(const w of [1,-1]){const a=-2.034+(i-8)*.13,sx=Math.sin(a),cz=Math.cos(a)
   const at=(f,g=0)=>[x+sx*(f*s+g),z+cz*.85*(f*s+g)],[ux,uz]=at(.7),[fx,fz]=at(.866,.5),l=Math.hypot(cz,sx*.85),tx=w*cz/l,tz=-w*sx*.85/l,px=fx+tx*.38,pz=fz+tz*.38
   if(room(ux,uz,k)<.2||room(fx,fz)<.3||room(px,pz)<.15||!open(fx,fz)||!open(px,pz)||trunkGap(fx,fz)<.5||trunkGap(px,pz)<.3)continue
   const n=nearest(fx,fz),d=n?n.d:99;if(d<bd){bd=d;best={step:[ux,y+.85*s,uz],foot:[fx,H(fx,fz),fz],face:Math.atan2(tx,tz),plant:[px,H(px,pz),pz]}}}
 return best
}
function klipBranches([px,py,pz]){
   for(let i=0;i<7;i++){const a=i*.9+Math.random()*.5,l=i?.1+Math.random()*.07:0,h=.42+Math.random()*.2,X=px+Math.sin(a)*l,Z=pz+Math.cos(a)*l
     L(scene,'#6a553c',[px+Math.sin(a)*.02,py-.02,pz+Math.cos(a)*.02],[X,py+h,Z],.009)
     for(let j=0;j<6;j++){const f=.4+j*.12,b=a+j*2.4,q=[px+(X-px)*f,py+h*f,pz+(Z-pz)*f];L(scene,['#5f8a3e','#4f7a38','#769a4a'][(i+j)%3],q,[q[0]+Math.sin(b)*.075,q[1]+.03,q[2]+Math.cos(b)*.075],.017,cone)}}
}
function klipspringers(tops,o={}){
 if(tops.length<2)return
 // The pair starts on the two tops that are closest together and have an eating place each, down their own boulder or
 // over the shoulder of one beside it. They take turns: one eats while the other stands guard.
 let meals=null
 if(o.boulders){const all=o.boulders.map((q,k)=>klipMeal(k,o.boulders,o.open)),far=(p,q)=>Math.hypot(p[0]-q[0],p[2]-q[2])
   const reachable=p=>all.filter(m=>m&&far(p,m.step)<3.2).sort((a,b)=>far(p,a.step)-far(p,b.step));let best=null,bd=1e9
   for(let i=0;i<tops.length;i++)for(let j=i+1;j<tops.length;j++)for(const m of reachable(tops[i]))for(const n of reachable(tops[j])){const d=far(tops[i],tops[j]);if(m!==n&&d<bd){bd=d;best=[i,j,m,n]}}
   if(best){const [i,j,m,n]=best;tops=[tops[i],tops[j],...tops.filter((q,k)=>k!==i&&k!==j)];meals=[m,n];klipBranches(m.plant);klipBranches(n.plant)}}
 const duty={who:-1,turn:Math.random()<.5?0:1,next:null,until:0},pair=[]
 const taken=new Set(),build=o.build||klipActor,reach=o.reach||7
 for(let i=0;i<Math.min(o.n||2,tops.length-1);i++){let at=tops[i];taken.add(at)
   actor(()=>build(at[0],at[1],at[2],Math.random()*6.3,i),g=>{
     const u=g.userData,body=u.body,me=pair[i]={busy:false};let home=null,left=20+Math.random()*40,jump=null,k=0,look=0,plan=[],start=null,end=null
     const J=(from,to)=>({walk:false,from,to,d:Math.hypot(to[0]-from[0],to[2]-from[2])})
     const next=()=>{jump=plan.shift();k=jump.walk?0:-.5;g.rotation.y=Math.atan2(jump.to[0]-jump.from[0],jump.to[2]-jump.from[2])}
     return (a,t,dt)=>{
       const p=g.position
       if(!jump){if((a.kc=(a.kc||0)-dt)<=0){a.kc=10;a.kn=klipNoon();u.klip=1}a.kl=Math.max(0,Math.min(1,(a.kl||0)+(a.kn?dt/2:-dt/1.5)));const l=a.kl*a.kl*(3-2*a.kl)
         rockRest(g,l);if(a.kn)left=Math.max(left,5);else if(a.kl>0)left=Math.max(left,1)}
       if(meals){const meal=meals[tops.indexOf(home||at)];me.busy=!!jump||a.kl>0||!!a.kn;duty.next??=t+10+Math.random()*15
         if(duty.who<0&&duty.turn===i&&t>duty.next&&!jump&&pair.length>1){if(!meal)duty.turn=1-i;else if(!pair.some(q=>q.busy)){duty.who=i;duty.until=t+45+Math.random()*35;home=at;start=null;end=meal.foot;plan=[J(at,meal.step),J(meal.step,meal.foot)];u.head.rotation.y=0;next();return}}
         if(duty.who===1-i&&!jump)left=Math.max(left,8)
         if(home&&!jump){
           if(t>duty.until||klipNoon()){start=null;end=home;plan=[J(at,meal.step),J(meal.step,home)];home=null;duty.who=-1;duty.turn=1-i;duty.next=t+8+Math.random()*14;a.kf=0;u.head.rotation.set(0,0,0);next();return}
           // Turn to the branches, then nibble with a pause now and then to lift the head and chew.
           const off=wrapA(meal.face-g.rotation.y),v=Math.max(-2.2*dt,Math.min(2.2*dt,off)),e=Math.min(1,dt*4);g.rotation.y+=v
           u.legs.forEach((l,j)=>l.rotation.x=Math.abs(off)>.05?.22*Math.sin(t*9+(j===0||j===3?0:Math.PI)):l.rotation.x*(1-e))
           if((a.kf=(a.kf||0)-dt)<=0){a.ku=!a.ku;a.kf=a.ku?2+Math.random()*2.5:6+Math.random()*7}
           body.rotation.x+=(-Math.atan((H(p.x+Math.sin(g.rotation.y)*.14,p.z+Math.cos(g.rotation.y)*.14)-H(p.x-Math.sin(g.rotation.y)*.14,p.z-Math.cos(g.rotation.y)*.14))/.28)-body.rotation.x)*Math.min(1,dt*10)
           const eat=Math.abs(off)<.2&&!a.ku;u.head.rotation.x+=((eat?.85-body.rotation.x+.07*Math.sin(t*6):.02+.025*Math.sin(t*10))-u.head.rotation.x)*e;u.head.rotation.y+=((eat?.18*Math.sin(t*.9):.5*Math.sin(t*.5+a.seed))-u.head.rotation.y)*e;return}}
       if(!jump){left-=dt;look-=dt;if(look<=0){look=(duty.who>=0?4:2)+Math.random()*4;u.head.userData.aim=(Math.random()-.5)*2.4}
         u.head.rotation.y+=((u.head.userData.aim||0)-u.head.rotation.y)*Math.min(1,dt*3);u.head.rotation.x=.05*Math.sin(t*.7+a.seed)
         if(left<=0){const free=tops.filter(q=>!taken.has(q)),opts=free.filter(q=>Math.hypot(q[0]-at[0],q[2]-at[2])<reach)
           const to=opts.length?opts[Math.floor(Math.random()*opts.length)]:o.walk&&free.length?free[Math.floor(Math.random()*free.length)]:null
           if(!to){left=20;return}
           taken.add(to);start=at;end=to;u.head.rotation.y=0
           if(opts.length)plan=[J(at,to)]
           else{const dx=to[0]-at[0],dz=to[2]-at[2],d=Math.hypot(dx,dz),ux=dx/d,uz=dz/d,r=o.walk
             const g1=[at[0]+ux*r,0,at[2]+uz*r],g2=[to[0]-ux*r,0,to[2]-uz*r];g1[1]=H(g1[0],g1[2]);g2[1]=H(g2[0],g2[2])
             plan=[J(at,g1),{walk:true,from:g1,to:g2,d:Math.hypot(g2[0]-g1[0],g2[2]-g1[2])},J(g2,to)]}
           next()}return}
       if(jump.walk){k+=dt*(o.walkSpeed||.8)/Math.max(.1,jump.d);const kk=Math.min(1,k),{from,to}=jump
         p.set(from[0]+(to[0]-from[0])*kk,0,from[2]+(to[2]-from[2])*kk);p.y=H(p.x,p.z)
         const ph=t*7;u.legs.forEach((l,j)=>l.rotation.x=.4*Math.sin(ph+((j===0||j===3)?0:Math.PI)))
         if(k>=1){u.legs.forEach(l=>l.rotation.x=0);next()}return}
       k+=dt/(.35+jump.d*.08)
       if(k<0){rockRest(g,.32*Math.sin((k+.5)*pi));return}
       if(u.restFold)rockRest(g,0)
       const kk=Math.min(1,k),{from,to}=jump
       p.set(from[0]+(to[0]-from[0])*kk,from[1]+(to[1]-from[1])*kk+Math.sin(kk*Math.PI)*(.4+jump.d*.18),from[2]+(to[2]-from[2])*kk)
       body.rotation.x=-.3*Math.cos(kk*Math.PI);u.legs.forEach((l,i)=>l.rotation.x=Math.sin(kk*Math.PI)*(i<2?-.9:.9))
       if(k>=1){body.rotation.x=0;u.legs.forEach(l=>l.rotation.x=0);if(plan.length){next();return}taken.delete(start);at=end;jump=null;left=25+Math.random()*50}
     }
   })}
}

// Dwarf mongooses on the Africa Rocks kopje: a pack scurries and digs while a lookout stands on a termite mound. Now and
// then one sniffs the scent stone, turns its back and marks it in a handstand. Sources and guesses: habitats/dwarf-mongoose.md.
function mongooseActor(x,z,a,size=.9){
 const g=group(scene,x,H(x,z),z,a),c='#75654f',grey='#7b7263',dk='#4c4035',u=g.userData;g.scale.setScalar(size)
 // The body hangs from the shoulders. The legs follow it (mongoosePose), so it can tip up at either end.
 u.body=limb(g,0,.075,.055,b=>{B(b,c,0,-.001,-.068,.032,.034,.094,round);B(b,'#79604a',0,-.009,-.088,.0322,.0275,.064,round);B(b,grey,0,.01,.03,.023,.025,.038,round)})
 u.head=limb(u.body,0,.022,.058,h=>{B(h,grey,0,.004,.012,.0215,.019,.027,round);B(h,'#6d5a4b',0,-.004,.04,.0115,.0095,.021,round);B(h,'#b06a5e',0,-.002,.0605,.0045,.004,.004,round)
   for(const s of [-1,1]){B(h,c,s*.0195,.012,-.001,.006,.0105,.0085,round);B(h,'#a8742f',s*.0135,.009,.0275,.0042);B(h,'#120e0b',s*.0148,.0095,.029,.0032)}})
 u.tail=limb(u.body,0,-.002,-.153,p=>mammalTail(p,c,[[0,0,0],[0,-.008,-.05],[0,-.014,-.1],[0,-.011,-.165]],.016,.005))
 u.legs=[...[-1,1].map(s=>limb(g,s*.021,.075,.055,p=>{smallPaw(p,'#675846',.075,.0125,false);B(p,dk,0,-.0685,.0075,.0098,.0068,.0165,round)})),...[-1,1].map(s=>limb(g,s*.022,.07,-.075,p=>{smallPaw(p,'#6b5b48',.07,.0155,true);B(p,dk,0,-.0635,.008,.0122,.0068,.0195,round)}))]
 u.species='dwarf mongoose';return g
}
// Tip the body: above 0 the rump goes up over the forepaws, below 0 the chest goes up over the hind paws.
function mongoosePose(u,q){
 const c=Math.cos(q),s=Math.sin(q),dy=-.005*c+.13*s,dz=-.005*s-.13*c,[sy,sz]=q>=0?[.075,.055]:[.07-dy,-.075-dz],[fl,fr,bl,br]=u.legs
 u.body.rotation.x=q;u.body.position.set(0,sy,sz);for(const l of [fl,fr]){l.position.y=sy;l.position.z=sz}for(const l of [bl,br]){l.position.y=sy+dy;l.position.z=sz+dz}
}
// stone: {x,z,yaw}, the middle of its upright face and the way it looks. mound: [x,y,z] of the top.
function mongoosePack(poly,mound,stone,starts){
 const list=[],pack={due:12+Math.random()*12},nx=Math.sin(stone.yaw),nz=Math.cos(stone.yaw),ease=v=>{v=Math.max(0,Math.min(1,v));return v*v*(3-2*v)}
 const at=(d,s)=>[stone.x+nx*d+nz*s,stone.z+nz*d-nx*s]
 const open=(x,z)=>insideBy(x,z,poly,.25)&&Math.hypot(x-mound[0],z-mound[2])>.62&&((x-stone.x)*nx+(z-stone.z)*nz>.24||Math.hypot(x-stone.x+nx*.3,z-stone.z+nz*.3)>.82)&&trunkGap(x,z)>.12
 const way=(p,x,z,me)=>{const d=Math.hypot(x-p.x,z-p.z),n=Math.ceil(d/.12);for(let k=1;k<=n;k++){const X=p.x+(x-p.x)*k/n,Z=p.z+(z-p.z)*k/n;if(!open(X,Z)&&k<n)return false
     // Room round everybody else and the places they are heading for. One already too close only has to get farther away.
     for(const m of list)if(m!==me){const q=m.g.position,r=Math.hypot(q.x-X,q.z-Z);if(r<.26&&r<=Math.hypot(q.x-p.x,q.z-p.z)+.02*k)return false;if(k===n&&m.goal&&Math.hypot(m.goal[0]-X,m.goal[1]-Z)<.26)return false}}return true}
 starts.forEach(([x0,z0],i)=>actor(()=>mongooseActor(x0,z0,Math.random()*6.3,i===0?1:i>4?.76:.9),g=>{
   const u=g.userData,p=g.position,h=u.head,[fl,fr,bl,br]=u.legs,me={g,i,mode:i?'pause':'watch'};list.push(me)
   let left=Math.random()*2.5,goal=null,q=0,dig=false,up=false,look=0,lookT=0,ph=0,k=0,tries=0,D=0
   if(!i)p.set(...mound)
   const jerk=dt=>{lookT-=dt;if(lookT<=0){look=(Math.random()-.5)*2.4;lookT=.35+Math.random()*1.1}h.rotation.y+=(look-h.rotation.y)*Math.min(1,dt*16)}
   const legs=(f,b,dt)=>{const e=Math.min(1,dt*14);fl.rotation.x+=(f-fl.rotation.x)*e;fr.rotation.x+=(f-fr.rotation.x)*e;bl.rotation.x+=(b-bl.rotation.x)*e;br.rotation.x+=(b-br.rotation.x)*e}
   const tip=(v,dt,r=10)=>{q+=(v-q)*Math.min(1,dt*r);mongoosePose(u,q)}
   const turn=(v,dt,r=11)=>{const off=wrapA(v-g.rotation.y);g.rotation.y+=Math.max(-r*dt,Math.min(r*dt,off));return Math.abs(off)}
   const run=(x,z,v,dt)=>{const dx=x-p.x,dz=z-p.z,d=Math.hypot(dx,dz);if(d<.012)return true
     const off=turn(Math.atan2(dx,dz),dt),m=Math.min(d,v*dt*Math.max(0,Math.cos(off)))
     p.x+=dx/d*m;p.z+=dz/d*m;p.y=H(p.x,p.z);ph+=m/.055+(off>.2?dt*9:0);tip(.05*Math.sin(ph),dt);h.rotation.x=.05;h.rotation.y*=.9;u.tail.rotation.x=.12
     fl.rotation.x=.75*Math.sin(ph);fr.rotation.x=.75*Math.sin(ph+.6);bl.rotation.x=-.75*Math.sin(ph+.2);br.rotation.x=-.75*Math.sin(ph-.4);return false}
   const next=()=>{for(let n=0;n<14;n++){const a=Math.random()*6.283,r=.4+Math.random()*2.2,x=p.x+Math.cos(a)*r,z=p.z+Math.sin(a)*r;if(open(x,z)&&way(p,x,z,me)){goal=me.goal=[x,z];me.mode='dash';return}}left=.6}
   return (a,t,dt)=>{
     if(!i){
       // The lookout: bolt upright, or down on all fours for a moment to shift its feet.
       pack.due-=dt
       if(pack.due<=0){const f=list.filter(m=>m.i&&m.mode==='pause'&&(m.g.position.x-stone.x)*nx+(m.g.position.z-stone.z)*nz>.24&&way(m.g.position,...at(.3,0),m)).sort((m,n)=>Math.hypot(m.g.position.x-stone.x,m.g.position.z-stone.z)-Math.hypot(n.g.position.x-stone.x,n.g.position.z-stone.z))
         if(f.length){pack.due=45+Math.random()*40;f[0].slot=-.13;f[0].mode='come';if(f[1]&&Math.random()<.6){f[1].slot=.13;f[1].mode='come'}}else pack.due=1}
       left-=dt;if(left<=0){up=!up;left=up?14+Math.random()*20:1.5+Math.random()*2}
       tip(up?-1.42:0,dt,8);jerk(dt);h.rotation.x=-q*.95;u.tail.rotation.x=up?1.05:.1;legs(up?.15:0,up?-.12:0,dt);return}
     left-=dt
     if(me.mode==='dash'){for(const b of ACTORS)if(b.g!==g&&b.g.visible&&b.g.userData.species!=='dwarf mongoose'){const X=b.g.position.x-p.x,Z=b.g.position.z-p.z;if(X*X+Z*Z<.2&&X*(goal[0]-p.x)+Z*(goal[1]-p.z)>0){goal=null;break}}
       if(!goal||run(goal[0],goal[1],1.1,dt)){goal=me.goal=null;me.mode='pause';left=.8+Math.random()*3.2;const r=Math.random();dig=r<.6;up=!dig&&r<.8;look=0}
       return}
     if(me.mode==='pause'){p.y=H(p.x,p.z);const e=Math.min(1,dt*10)
       if(up){tip(-1.35,dt);jerk(dt);h.rotation.x=1.28;u.tail.rotation.x=1;legs(.3,-.1,dt)}
       else if(dig){tip(.12,dt);h.rotation.x+=(.62+.12*Math.sin(t*9+i)-h.rotation.x)*e;h.rotation.y+=(.3*Math.sin(t*2.1+i)-h.rotation.y)*e;u.tail.rotation.x=.05;legs(0,0,dt);const s=Math.sin(t*26);if(Math.sin(t*1.7+i*2)>-.2){fl.rotation.x=-.45*Math.max(0,s);fr.rotation.x=-.45*Math.max(0,-s)}}
       else{tip(0,dt);jerk(dt);h.rotation.x*=1-e;u.tail.rotation.x=0;legs(0,0,dt)}
       if(left<=0){up=dig=false;next()}return}
     // Marking. D is the distance from the stone.
     const spot=d=>{const [x,z]=at(d,me.slot);p.x=x;p.z=z;p.y=H(x,z)},go=m=>{me.mode=m;k=0}
     k+=dt
     if(me.mode==='come'){u.mark=0;const [x,z]=at(.17,me.slot);if(run(x,z,1.3,dt)){go('sniff');D=.17;me.for=1.8+Math.random()*1.6}else if(k>12){me.mode='pause';left=.5}return}
     if(me.mode==='sniff'){turn(stone.yaw+Math.PI,dt);tip(-.95,dt,7);legs(-.55+.12*Math.sin(t*3),-.1,dt);h.rotation.x=.55+.3*Math.sin(t*2.6);h.rotation.y=.3*Math.sin(t*1.7);u.tail.rotation.x=.65;if(k>me.for)go('turn');return}
     if(me.mode==='turn'){tip(0,dt,12);D+=(.215-D)*Math.min(1,dt*10);spot(D);const off=turn(stone.yaw,dt,9);legs(.3*Math.sin(k*30),-.3*Math.sin(k*30),dt);h.rotation.x*=.9;h.rotation.y*=.9;u.tail.rotation.x=.9*ease(k/.4);if(off<.05&&k>.45){go('kick');me.for=2+Math.random()*1.4}return}
     // Up over the forepaws, hind paws against the stone, smearing and scrabbling, then down.
     const v=ease(k/.32)*ease((me.for-k)/.3),s=v>.97?1:0;u.mark=v;q=1.47*v+s*.05*Math.sin(k*5.2);mongoosePose(u,q)
     spot(.215-.176*v);p.x+=nz*s*.007*Math.sin(k*6.1);p.z-=nx*s*.007*Math.sin(k*6.1);u.tail.rotation.x=.9-.75*v
     fl.rotation.x=.12*s*Math.sin(k*7);fr.rotation.x=-.12*s*Math.sin(k*7+.5);bl.rotation.x=q+s*.3*Math.max(0,Math.sin(k*17));br.rotation.x=q+s*.3*Math.max(0,-Math.sin(k*17))
     h.rotation.x=-1.3*v;h.rotation.y=.2*s*Math.sin(k*2.3)
     if(k>=me.for){q=0;mongoosePose(u,0);u.mark=0;u.marks=(u.marks||0)+1;next();if(me.mode!=='dash'){me.mode='pause';left=.3}}
   }
 }))
}
// Rock hyraxes: plump little brown animals that spend much of the day sunning flat on the warm boulders, heads turning
// to keep watch, and scurry about the ground below in short quick dashes between long stops to nibble. Guesses: how many,
// dash speed (about 1 m/s), how long they bask.
function hyraxActor(x,y,z,a){
 const g=group(scene,x,y,z,a)
 const c='#85715a',pale='#bda185',dk='#43352b'
 const body=g.userData.body=limb(g,0,0,0,b=>{
   stockProfile(b,c,[[-.206,.108,.009,.017],[-.176,.112,.068,.079],[-.106,.123,.107,.111],
     [-.018,.119,.118,.107],[.084,.124,.102,.093],[.153,.136,.073,.074],[.192,.144,.019,.028]])
   B(b,pale,0,.064,.027,.082,.042,.114,round)
   B(b,'#62503e',0,.228,-.083,.031,.007,.048)
 })
 g.userData.head=limb(body,0,.15,.129,h=>{
   B(h,c,0,.007,.034,.079,.072,.084,round)
   B(h,pale,0,-.017,.086,.053,.035,.043)
   B(h,'#281d19',0,-.008,.121,.023,.012,.013)
   for(const s of [-1,1]){
     B(h,dk,s*.061,.053,.003,.023,.025,.013)
     B(h,pale,s*.061,.055,.011,.015,.016,.008)
     B(h,'#16130f',s*.054,.024,.088,.013)
     B(h,'#fff1df',s*.061,.028,.096,.003)
     for(let i=-1;i<=1;i++)L(h,'#dcc6ae',[s*.034,-.017,.108],[s*.083,-.016+i*.012,.127],.001)
   }
 })
 g.userData.legs=[[-.062,.099],[.062,.099],[-.067,-.107],[.067,-.107]].map(([lx,lz])=>limb(body,lx,.065,lz,l=>{
   B(l,c,0,.003,0,.034,lz>0?.048:.063,lz>0?.041:.063)
   B(l,dk,0,-.051,.009,.027,.014,.036)
   const count=lz>0?4:3
   for(let i=0;i<count;i++)B(l,'#5e4b3b',(i-(count-1)/2)*.013,-.054,.037,.007,.009,.014)
   l.userData.sole=true
 }))
 g.userData.species='hyrax'
 return g
}
// Morning sunbathing (San Diego Zoo Animals & Plants "Rock Hyrax": "Each day starts with a group sunbathing session for
// several hours. Once warmed up, they head out for a short period of feeding"; hyraxes "huddle together to warm up in the
// morning"; they spend "most of the time ... doing nothing; only about five percent of their time is spent in active
// pursuits"). While the real San Diego sun is up in the eastern sky (sunrise to noon), the three ground hyraxes gather
// at one sunny spot beside a boulder and sit pressed together in a tight bunch, all facing the sun, heads still. After
// noon they feed in short dashes, and most stops become long rests. Estimates: the morning window, the huddle spot and
// spacing, the rest lengths.
function hyraxMorning(){const sp=habitatClock().sun
 if(sp)return sp.alt>.03&&Math.sin(sp.az)>.05?Math.atan2(Math.sin(sp.az),-Math.cos(sp.az)):null
 const h=habitatClock().hour;return h>=7.5&&h<11.5?1.9:null}
function hyraxes(tops,open,boulders=[]){
 // Boulders are [x, z, half-length]; at ground level each is an ellipse .866 of its full size.
 const rockRoom=(x,z)=>{let m=9;for(const [u,v,s] of boulders){const dx=x-u,dz=(z-v)/.85;m=Math.min(m,Math.hypot(dx,dz)-.866*s)}return m}
 const free=(x,z)=>open(x,z)&&rockRoom(x,z)>.2
 const look=(g,t,a)=>{const h=g.userData.head;h.rotation.y=.8*Math.sin(t*.35+a.seed)*(Math.sin(t*.13+a.seed*3)>0?1:.2)}
 for(const [x,y,z] of tops)actor(()=>hyraxActor(x,y,z,Math.random()*6.3),g=>(a,t,dt)=>{look(g,t,a);g.userData.body.position.y=.004*Math.sin(t*1.5+a.seed)})
 const poly=[[74,-196],[106,-196],[106,-178],[74,-178],[74,-196]]
 const spot=()=>{for(let i=0;i<40;i++){const x=74+Math.random()*32,z=-196+Math.random()*18;if(free(x,z))return [x,z]}return null}
 let hs=null,hd=1e9
 const pick=()=>{const rc=new T.Raycaster(),O=new T.Vector3(),E=new T.Vector3(),dn=new T.Vector3(0,-1,0),solid=h=>!(h.object.material&&h.object.material.transparent)&&!h.object.isInstancedMesh
   // The quick checks come first: room and level ground for a ring, and nearer the path than the best so far.
   for(let i=0,rays=0;i<500&&rays<60;i++){const q=spot();if(!q)break;const n=nearest(q[0],q[1]);if(!n||n.d>=hd)continue;const y=H(q[0],q[1])
     const rim=Array.from({length:6},(_,k)=>[q[0]+Math.sin(k*1.047)*.6,q[1]+Math.cos(k*1.047)*.6]);if(!rim.every(([x,z])=>insideBy(x,z,poly,.1)&&free(x,z)&&Math.abs(H(x,z)-y)<.2))continue
     rays++
     rc.set(O.set(q[0],y+3,q[1]),dn);rc.far=3.2;const hit=rc.intersectObjects(habitatObjects(),true).filter(solid)[0];if(hit&&hit.point.y>y+.15)continue
     E.set(n.X,H(n.X,n.Z)+1.6,n.Z);O.set(q[0],y+.15,q[1]);const v=O.clone().sub(E),L=v.length();rc.set(E,v.normalize());rc.far=L-.3;if(rc.intersectObjects(habitatObjects(),true).filter(solid).length)continue
     let open=true;for(const [x,z] of rim){if(!open)break;const g=H(x,z);rc.set(O.set(x,g+3,z),dn);rc.far=3.2;const top=rc.intersectObjects(habitatObjects(),true).filter(solid)[0];open=!(top&&top.point.y>g+.15)}
     if(!open)continue
     hd=n.d;hs=q}
   return hs}
 // Feeding in a ring, rumps in and heads out, while the male looks up between bites. After the morning's sunbathing.
 // Sources and guesses are in habitats/rock-hyrax.md.
 const RING=5,feed={next:null,end:0,now:0,seats:[]},herd=[],atRing=(i,p)=>{const q=feed.seats[i];return q&&feed.now<feed.end?Math.hypot(p.x-q[0],p.z-q[1]):1e9}
 // Straight there, or by way of a spot beside whatever tree is in the way.
 const clear=(x,z,u,v)=>{const n=Math.ceil(Math.hypot(u-x,v-z)/.3);for(let k=1;k<n;k++){const X=x+(u-x)*k/n,Z=z+(v-z)*k/n;if(trunkGap(X,Z)<.35||rockRoom(X,Z)<.17)return false}return true}
 const toRing=(p,q)=>{if(clear(p.x,p.z,q[0],q[1]))return q;let best=q,bd=1e9;for(let k=0;k<40;k++){const a=Math.random()*6.283,l=1+Math.random()*5,x=p.x+Math.sin(a)*l,z=p.z+Math.cos(a)*l,d=l+Math.hypot(q[0]-x,q[1]-z);if(d<bd&&insideBy(x,z,poly,.5)&&trunkGap(x,z)>.5&&rockRoom(x,z)>.3&&clear(p.x,p.z,x,z)&&clear(x,z,q[0],q[1])){bd=d;best=[x,z]}}return best}
 // A latecomer walks round the outside of the ring to its own place, not into the back of whoever is nearest.
 const around=(p,q)=>{const x=p.x-hs[0],z=p.z-hs[1],off=wrapA(q[2]-Math.atan2(x,z));if(Math.hypot(x,z)>2||Math.abs(off)<.6)return q
   const a=Math.atan2(x,z)+Math.max(-1,Math.min(1,off)),w=[hs[0]+Math.sin(a)*1.25,hs[1]+Math.cos(a)*1.25];return insideBy(...w,poly,.1)&&clear(p.x,p.z,...w)?w:q}
 const ringUp=t=>{feed.now=t;feed.next??=t+15+Math.random()*20;if(t<feed.next)return
   feed.next=t+20;if(hyraxMorning()!=null)return
   if(hd===1e9&&!hs){hd=1e8;pick()}if(!hs)return
   // Each takes the place nearest its own side, so nobody crosses the ring.
   const by=herd.map((g,i)=>[Math.atan2(g.position.x-hs[0],g.position.z-hs[1]),i]).sort((a,b)=>a[0]-b[0]);let turn=0;by.forEach(([a],k)=>{turn+=wrapA(a-by[0][0]-k*6.283/herd.length)/herd.length})
   by.forEach(([,i],k)=>{const a=by[0][0]+turn+k*6.283/herd.length;feed.seats[i]=[hs[0]+Math.sin(a)*.42,hs[1]+Math.cos(a)*.42,a];herd[i].userData.fs=0})
   feed.from=t;feed.end=t+80+Math.random()*40;feed.next=feed.end+60+Math.random()*90;scare.at=scare.end<t&&Math.random()<.55?t+45+Math.random()*(feed.end-t-55):1e9}
 // The alarm. The male stands bolt upright, then all five dash to the foot of a boulder and freeze.
 const scare={at:1e9,from:0,end:-1,to:[]}
 const alarm=t=>{if(t<scare.at)return
   scare.at=feed.end<t+4?1e9:t+3;if(feed.end<t||herd.some((g,i)=>atRing(i,g.position)>.2))return
   const to=[]
   herd.forEach(g=>{const p=g.position;let best=null,bd=1e9
     for(const [u,v,s] of boulders)for(let k=0;k<48;k++){const a=k*.1309,x=u+Math.sin(a)*(.866*s+.26),z=v+Math.cos(a)*(.866*s+.26)*.85,d=Math.hypot(x-p.x,z-p.z)
       if(d<bd&&d>1&&insideBy(x,z,poly,.3)&&open(x,z)&&rockRoom(x,z)>.18&&trunkGap(x,z)>.4&&!to.some(q=>q&&Math.hypot(q[0]-x,q[1]-z)<.38)&&clear(p.x,p.z,x,z)){bd=d;best=[x,z,Math.atan2(Math.sin(a),Math.cos(a)*.85)+(Math.random()-.5)*.8,.75+Math.random()*.35]}}
     to.push(best)})
   if(to.some(q=>!q))return
   scare.at=1e9;scare.to=to;scare.from=t;scare.end=t+24+Math.random()*16;feed.end=t;feed.next=scare.end+70+Math.random()*90;herd.forEach(g=>{g.userData.dash=0})}
 const hide=(g,i,t,dt)=>{const u=g.userData,p=g.position,q=scare.to[i],k=t-scare.from,e=Math.min(1,dt*12)
   if(k<q[3]){u.body.rotation.x+=((i?0:-.12)-u.body.rotation.x)*e;u.head.rotation.x+=((i?-.1:-.35)-u.head.rotation.x)*e;u.head.rotation.y*=1-e;u.legs.forEach(l=>l.rotation.x*=1-e);return}
   const dx=q[0]-p.x,dz=q[1]-p.z,d=Math.hypot(dx,dz)
   if(d>.02){const off=wrapA(Math.atan2(dx,dz)-g.rotation.y);if(d>.12)g.rotation.y+=Math.max(-10*dt,Math.min(10*dt,off))
     u.dash=Math.min(2.8,(u.dash||0)+9*dt,.4+d*5);const v=Math.min(d,u.dash*Math.max(.15,Math.cos(off))*dt);p.x+=dx/d*v;p.z+=dz/d*v;u.gallop=(u.gallop||0)+v*15
     p.y=H(p.x,p.z)+.025*Math.abs(Math.sin(u.gallop/2));u.legs.forEach((l,j)=>l.rotation.x=.75*Math.min(1,u.dash)*Math.sin(u.gallop+(j<2?0:2.4)));u.body.rotation.x=.08*Math.sin(u.gallop);u.head.rotation.x=-.1;u.head.rotation.y=0;return}
   // Pressed low against the rock, not moving at all.
   const off=wrapA(q[2]-g.rotation.y);g.rotation.y+=Math.max(-5*dt,Math.min(5*dt,off));p.y=H(p.x,p.z);const f=Math.min(1,dt*8)
   u.legs.forEach(l=>l.rotation.x*=1-f);u.body.rotation.x*=1-f;u.body.position.y+=(-.03-u.body.position.y)*f;u.head.rotation.x+=(-.12-u.head.rotation.x)*f;u.head.rotation.y*=1-f}
 const ringLife=(g,i,t,dt,a)=>{const u=g.userData,p=g.position,q=feed.seats[i],d=atRing(i,p),e=Math.min(1,dt*4)
   if(d>.02){const v=Math.min(d,.25*dt);p.x+=(q[0]-p.x)/d*v;p.z+=(q[1]-p.z)/d*v;p.y=H(p.x,p.z)}
   const off=wrapA(q[2]-g.rotation.y);g.rotation.y+=Math.max(-2.5*dt,Math.min(2.5*dt,off))
   if(d>.02||Math.abs(off)>.05)u.legs.forEach((l,k)=>l.rotation.x=.3*Math.sin(t*16+(k===0||k===3?0:Math.PI)))
   u.fs=(u.fs||0)-dt;if(u.fs<=0){u.up=!u.up;u.fs=u.up?(i?1+Math.random()*1.5:2.5+Math.random()*3):(i?5+Math.random()*8:3+Math.random()*3);u.fy=(Math.random()-.5)*(i?.8:2)}
   const settled=Math.abs(off)<.4,down=settled&&!u.up
   u.body.rotation.x+=((down?.09:0)-u.body.rotation.x)*e
   u.head.rotation.x+=((down?1.22+.09*Math.sin(t*9+a.seed):i?.05+.04*Math.sin(t*11):-.18)-u.head.rotation.x)*e
   u.head.rotation.y+=((down?.25*Math.sin(t*.8+a.seed):u.fy)-u.head.rotation.y)*e}

 for(let i=0;i<RING;i++){const st=spot();if(!st)return;let seat=null;const seatOf=()=>{if(hd===1e9&&!hs){hd=1e8;pick()}if(!seat&&hs){const az=hyraxMorning()??1.9,across=i<3?(i-1)*.23:(i-3.5)*.23,along=i<3?.17:-.2;seat=[hs[0]+Math.sin(az)*along+Math.cos(az)*across,hs[1]+Math.cos(az)*along-Math.sin(az)*across]}return seat}
   actor(()=>{const g=hyraxActor(st[0],H(...st),st[1],Math.random()*6.3);herd.push(g);return g},g=>roamer(g,poly,{speed:1,leg:.08,swing:.6,bob:.01,turn:4,graze:.6,pause:[6,25],space:.25,rise:()=>scare.end>feed.now?scare.end-feed.now+Math.random()*4:0,
     spot:()=>{const p=g.position,u=g.userData;if(!(u.hq>0)&&hyraxMorning()!=null&&seatOf())return toRing(p,seat);if(feed.now<feed.end-8&&(feed.now<feed.from+60||atRing(i,p)<1))return toRing(p,around(p,feed.seats[i]));for(let i=0;i<20;i++){const q=spot();if(!q)return null;let ok=Math.hypot(q[0]-p.x,q[1]-p.z)<8;for(let k=1;k<6&&ok;k++)ok=open(p.x+(q[0]-p.x)*k/6,p.z+(q[1]-p.z)*k/6);if(ok&&clear(p.x,p.z,...q))return q}return null},
     atGoal:(at,g)=>{const m=hyraxMorning();if(m==null){if(atRing(i,g.position)<1e8&&atRing(i,g.position)>=1)return -.05;if(atRing(i,g.position)<1)return -(feed.end-feed.now+Math.random()*3);if(feed.next>feed.now&&feed.next-feed.now<90)return -(Math.min(6+Math.random()*30,feed.next-feed.now)+Math.random()*2)}
       if(m!=null&&seat&&!(g.userData.hq>0))return Math.hypot(g.position.x-seat[0],g.position.z-seat[1])<1?-(90+Math.random()*90):-(.5+Math.random());return Math.random()<.7?-(30+Math.random()*60):0},
     extra:(g,t,dt,mode,a)=>{const u=g.userData,p=g.position;if(i===0){ringUp(t);alarm(t)}
       if(t<scare.end){hide(g,i,t,dt);return}
       if(mode==='look'&&atRing(i,p)<1){ringLife(g,i,t,dt,a);return}
       if(u.body.rotation.x)u.body.rotation.x*=Math.max(0,1-dt*5)
       if(seat){if(u.hq>0)u.hq-=dt;else{const d=Math.hypot(p.x-seat[0],p.z-seat[1]);if(d>1&&a.az!==null){if(d<(a.hb??1e9)-.3){a.hb=d;a.ht=0}else if((a.ht=(a.ht||0)+dt)>15){u.hq=300;a.hb=null;a.ht=0}}else{a.hb=null;a.ht=0}}}
       if(mode==='look'&&seat&&(a.hm=(a.hm||0)-dt)<=0){a.hm=5;a.az=hyraxMorning()}
       if(mode==='look'&&seat&&a.az!=null&&Math.hypot(p.x-seat[0],p.z-seat[1])<1){const f=Math.min(1,dt*.6);p.x+=(seat[0]-p.x)*f;p.z+=(seat[1]-p.z)*f;p.y=H(p.x,p.z)
         g.rotation.y+=wrapA(a.az-g.rotation.y)*Math.min(1,dt);u.body.position.y+=(-.03-u.body.position.y)*f;u.head.rotation.y*=.95;u.head.rotation.x=-.15;return}
       if(u.body.position.y<-.001)u.body.position.y*=.9
       if(mode==='look')look(g,t,a)}}))}
}

// "Hop on Mom": a mother hyrax suns herself flat on a low rock while two half-grown young run round her, hop up on her back
// and lie there. (x,y,z) is the middle of the rock's flat top. Sources and guesses: habitats/rock-hyrax.md.
const HYRAX_BACK=[[.012,.174,-.115],[-.012,.166,.095]]
function hyraxFamily(x,y,z,yaw){
 const c=Math.cos(yaw),s=Math.sin(yaw),put=(p,u,h,w)=>p.set(x+c*u+s*w,y+h,z-s*u+c*w),seats=[null,null],kids=[],ease=v=>{v=Math.max(0,Math.min(1,v));return v*v*(3-2*v)}
 const mum={jolt:0,side:0}
 const flat=(u,f)=>{u.legs.forEach((l,j)=>{l.rotation.x=(j<2?-1.5:1.25)*f;l.rotation.z=(j%2?.35:-.35)*f})}
 actor(()=>hyraxActor(x,y,z,yaw),g=>{const u=g.userData;return (a,t,dt)=>{
   // Lying flat, breathing slowly. A landing youngster makes her dip and look round.
   mum.jolt=Math.max(0,mum.jolt-dt*.7);flat(u,1);const n=mum.jolt
   u.body.position.y=-.05+.003*Math.sin(t*1.5)-.012*Math.sin(Math.min(1,(1-n)*5)*Math.PI)*(n>0?1:0)
   const want=n>0?mum.side*1.1:.7*Math.sin(t*.21+a.seed)*(Math.sin(t*.09+a.seed*3)>0?1:.15);u.head.rotation.y+=(want-u.head.rotation.y)*Math.min(1,dt*3);u.head.rotation.x=.06}})
 for(let i=0;i<2;i++)actor(()=>{const g=hyraxActor(x,y,z,yaw);g.scale.setScalar(.52);g.userData.head.scale.setScalar(1.16);return g},g=>{
   // Round her the young keep to an oval ring; th is the place on it, 0 at her nose.
   const u=g.userData,p=g.position,me={i,th:i*Math.PI+1.2,on:-1,mode:'rest'};kids.push(me)
   put(p,.255*Math.sin(me.th),0,.41*Math.cos(me.th))
   let left=1+Math.random()*3,runs=1+Math.random()*3|0,goal=0,dir=1,v=0,ph=0,k=0,from=null,to=null,h0=0,h1=0,low=0
   const ring=th=>[.255*Math.sin(th),.41*Math.cos(th)],mod=v=>((v%6.283)+6.283)%6.283
   const hop=(A,B,yw,md)=>{from=A;to=B;h0=g.rotation.y;h1=h0+wrapA(yw-h0);k=0;me.mode='hop';me.next=md}
   const dash=()=>{const o=kids[1-i],other=o.on<0?mod(o.th-me.th):null,chase=o.mode==='run';dir=chase?o.dir:Math.random()<.5?1:-1
     let room=other==null?7:dir>0?other-.95:mod(-other)-.95;if(room<.5&&other!=null&&!chase){dir=-dir;room=dir>0?other-.95:mod(-other)-.95}
     if(room<.5)return false;goal=Math.min(room,.9+Math.random()*4.5);me.mode='run';me.dir=dir;return true}
   return (a,t,dt)=>{
     if(kids.length<2)return
     u.body.position.y=-.045*low;flat(u,low*.95)
     if(me.mode==='hop'){k+=dt/.34;const e=Math.min(1,k),q=[0,1,2].map(j=>from[j]+(to[j]-from[j])*e);put(p,q[0],q[1]+.34*e*(1-e),q[2]);g.rotation.y=h0+(h1-h0)*ease(e*1.3);low*=.7
       u.body.rotation.x=-.45*Math.cos(e*Math.PI);u.legs.forEach((l,j)=>l.rotation.x=Math.sin(e*Math.PI)*(j<2?-.9:.9));u.head.rotation.x=0
       if(k>=1){u.body.rotation.x=0;me.mode=me.next;if(me.on>=0){mum.jolt=1;mum.side=Math.sign(from[0])||1;left=22+Math.random()*40}else left=.4+Math.random()}
       return}
     if(me.mode==='ride'){ // Sprawled on her back, head up now and then.
       low+=(1-low)*Math.min(1,dt*3);const q=HYRAX_BACK[me.on];put(p,q[0],q[1]+.002*Math.sin(t*1.5),q[2]);u.head.rotation.y+=(.8*Math.sin(t*.5+a.seed+i)*Math.max(0,Math.sin(t*.19+i*2))-u.head.rotation.y)*Math.min(1,dt*4);u.head.rotation.x=-.12+.2*Math.max(0,Math.sin(t*.13+i*3))
       if((left-=dt)<=0){const w=(Math.random()<.5?1:-1)*(1.57+(me.on?-1:1)*(.05+Math.random()*.3)),r=ring(w),o=kids[1-i];if(o.mode==='run'||o.mode==='hop'||o.on<0&&Math.abs(wrapA(o.th-w))<1){left=.5;return}
         seats[me.on]=null;me.on=-1;me.th=w;runs=2+Math.random()*5|0;hop(q,[r[0],0,r[1]],yaw+(w>0?1.57:-1.57),'rest')}
       return}
     low+=(0-low)*Math.min(1,dt*5)
     if(me.mode==='run'){
       const slow=Math.min(1,goal*3);v=Math.min(1.15*slow+.12,v+5*dt);const r0=ring(me.th),sp=Math.hypot(.255*Math.cos(me.th),.41*Math.sin(me.th)),d=Math.min(goal,v*dt/sp);me.th+=dir*d;goal-=d
       const r=ring(me.th);put(p,r[0],0,r[1]);const want=yaw+Math.atan2(dir*.255*Math.cos(me.th),-dir*.41*Math.sin(me.th)),off=wrapA(want-g.rotation.y);g.rotation.y+=Math.max(-11*dt,Math.min(11*dt,off))
       ph+=v*dt*30;p.y+=.012*Math.abs(Math.sin(ph/2));u.legs.forEach((l,j)=>l.rotation.x=.75*Math.min(1,v)*Math.sin(ph+(j<2?0:2.4)));u.body.rotation.x=.08*Math.sin(ph);u.head.rotation.x=-.08;u.head.rotation.y*=.9
       if(goal<=.001){v=0;me.mode='rest';runs--;left=.6+Math.random()*2.4;u.body.rotation.x=0}
       return}
     // A short stop: sniff the rock or look about.
     const r=ring(me.th);put(p,r[0],0,r[1]);u.legs.forEach(l=>{l.rotation.x*=.8});const sniff=Math.sin(a.seed*7+runs)>0;u.head.rotation.x+=((sniff?.4+.08*Math.sin(t*9):-.1)-u.head.rotation.x)*Math.min(1,dt*8);u.head.rotation.y+=((sniff?0:.8*Math.sin(t*1.3+i))-u.head.rotation.y)*Math.min(1,dt*6)
     if((left-=dt)>0)return
     // Up she goes, from her side, when there's a place free.
     const side=Math.abs(Math.sin(me.th))>.8,e=Math.cos(me.th)<0?0:1,n=seats[e]===null?e:-1 // the place on its own side
     if(runs<=0&&side&&n>=0&&(kids[1-i].mode==='rest'||kids[1-i].mode==='ride')){const want=yaw+Math.PI/2*-Math.sign(Math.sin(me.th)),off=wrapA(want-g.rotation.y);if(Math.abs(off)>.12){g.rotation.y+=Math.max(-7*dt,Math.min(7*dt,off));left=0;return}
       seats[n]=me;me.on=n;hop([r[0],0,r[1]],HYRAX_BACK[n],yaw+(Math.random()-.5)*.5,'ride');return}
     if(kids[1-i].mode==='hop'||!dash())left=.4+Math.random()}
 })
}

// Binturongs (bearcats): slow, shaggy, flat-footed climbers. They amble about the floor of their enclosure, then haul
// themselves deliberately up a sloping log to a high shelf, gripping with their long tail, and curl up up there to doze
// for a long while before climbing back down head first (they can turn their hind feet backwards to do it). Guesses:
// speeds (about 0.35 m/s on the ground, slower climbing), and how long they rest.
function binturongActor(x,z,a){
 const g=group(scene,x,H(x,z),z,a),k='#1f1d1b';g.scale.setScalar(.95)
 const body=g.userData.body=limb(g,0,0,0,b=>{
   B(b,k,0,.32,0,.18,.2,.36,round)
   for(const e of [-1,1])for(let i=-3;i<=3;i++){
     const z=i*.075,w=.17*Math.sqrt(1-z*z/.13)
     L(b,'#2c2926',[e*w,.337,z],[e*w*.92,.175+.036*Math.abs(i),z-.062],.03,cone)
   }
 })
 g.userData.head=limb(body,0,.4,.3,h=>{B(h,k,0,0,.06,.13,.13,.14,round);B(h,'#9a948a',0,-.02,.18,.07,.06,.07,round);B(h,'#1d1917',0,.002,.241,.038,.024,.022);for(const s of [-1,1]){B(h,k,s*.1,.12,.04,.044,.045,.034,round);L(h,'#afa79e',[s*.097,.144,.047],[s*.149,.188,.014],.023,cone);B(h,'#aa8254',s*.079,.028,.17,.019);B(h,k,s*.079,.027,.185,.012);for(const i of [-1,1])L(h,'#d8d4c8',[s*.043,-.026,.215],[s*.18,i*.031,.244],.003)}})
 g.userData.legs=[[-.1,.22],[.1,.22],[-.1,-.22],[.1,-.22]].map(([lx,lz])=>limb(body,lx,.3,lz,l=>smallPaw(l,k,.3,.071,lz<0)))
 g.userData.tail=limb(body,0,.32,-.34,t=>mammalTail(t,k,[[0,0,0],[-.025,-.045,-.13],[-.045,-.176,-.31],[0,-.21,-.476],[.045,-.142,-.584],[.055,-.025,-.589],[.036,.013,-.52]],.082,.029))
 g.userData.species='binturong'
 return g
}
// Grooming (San Diego Zoo Animals & Plants "Binturong": "They groom their coats like cats do, licking and nibbling their
// fur, and cleaning their face with their front paws"). Resting up on its shelf, a binturong now and then (every 20-50 s)
// grooms for 6-12 s: it washes its face, one front paw raised and wiping down over muzzle and cheek with the head bowed
// into it, or turns its head back to lick and nibble along its flank. Estimates: how often and how long, the poses.
function binturongGroom(u,t,dt,a){a.bg=(a.bg??20+Math.random()*30)-dt
 if(a.bg<=0&&!a.gr){a.gr=6+Math.random()*6;a.gw=Math.random()<.5?'face':'flank';a.gs=Math.random()<.5?1:-1}
 u.grw=a.gr?a.gw:0;if(!a.gr)return;a.gr-=dt;const e=Math.min(1,a.gr,(a.gT=(a.gT||0)+dt));if(a.gr<=0){a.gr=0;a.gT=0;a.bg=20+Math.random()*30;return}
 const h=u.head,[fl,fr]=u.legs
 if(a.gw==='face'){const paw=a.gs>0?fr:fl,w=Math.sin(t*5);paw.rotation.x=paw.rotation.x*(1-e)+(-2.1+.35*w)*e;paw.rotation.z=a.gs*.25*e;h.rotation.x=h.rotation.x*(1-e)+(.5+.12*w)*e;h.rotation.y=-a.gs*.35*e}
 else{const n=Math.sin(t*7);h.rotation.y=h.rotation.y*(1-e)+a.gs*1.6*e;h.rotation.x=h.rotation.x*(1-e)+(.75+.08*n)*e;h.rotation.z=a.gs*.2*e}}
function binturongs(poly,ramps,free){
 const xs=poly.map(q=>q[0]),zs=poly.map(q=>q[1]),x0=Math.min(...xs),z0=Math.min(...zs),w=Math.max(...xs)-x0,d=Math.max(...zs)-z0
 const spot=()=>{for(let i=0;i<40;i++){const x=x0+Math.random()*w,z=z0+Math.random()*d;if(free(x,z))return [x,z]}return null},busy=new Set()
 for(let i=0;i<2;i++){const st=spot();if(!st)return
   actor(()=>binturongActor(st[0],st[1],Math.random()*6.3),g=>{
     const u=g.userData,body=u.body
     const roam=roamer(g,poly,{speed:.35,leg:.3,swing:.4,bob:0,turn:1.2,pause:[5,15],space:1.5,graze:.4,spot,extra:(g,t,dt,mode,a)=>{mammalStep(u.legs,mode==='walk',.4,.024);u.tail.rotation.y=.1*Math.sin(t*.7+a.seed)}})
     let mode='roam',left=20+Math.random()*40,r=null,k=0
     const step=(t,sp)=>{const ph=t*sp;u.legs.forEach((l,j)=>l.rotation.x=.4*Math.sin(ph+((j===0||j===3)?0:Math.PI)))}
     return (a,t,dt)=>{
       const p=g.position;left-=dt
       if(mode==='roam'){roam(a,t,dt);if(left<=0){r=ramps.find(q=>!busy.has(q));if(r){busy.add(r);mode='go'}else left=20}return}
       const len=Math.hypot(r[3]-r[0],r[4]-r[1],r[5]-r[2]),yaw=Math.atan2(r[3]-r[0],r[5]-r[2]),pitch=Math.atan2(r[4]-r[1],Math.hypot(r[3]-r[0],r[5]-r[2]))
       const at=f=>p.set(r[0]+(r[3]-r[0])*f,r[1]+(r[4]-r[1])*f+.12,r[2]+(r[5]-r[2])*f)
       if(mode==='go'){const dx=r[0]-p.x,dz=r[2]-p.z,dd=Math.hypot(dx,dz);g.rotation.y+=wrapA(Math.atan2(dx,dz)-g.rotation.y)*Math.min(1,dt*3);const v=Math.min(dd,.35*dt);p.x+=Math.sin(g.rotation.y)*v;p.z+=Math.cos(g.rotation.y)*v;p.y=H(p.x,p.z);step(t,6)
         if(dd<.1){mode='up';k=0;g.rotation.y=yaw}return}
       if(mode==='up'||mode==='down'){k+=(mode==='up'?1:-1)*dt*.2/len*1.0;const f=Math.max(0,Math.min(1,k));at(f);step(t,4)
         g.rotation.y=mode==='up'?yaw:yaw+Math.PI;body.rotation.x=mode==='up'?-pitch:pitch;u.tail.rotation.x=-.3
         if(mode==='up'&&k>=1){mode='rest';left=40+Math.random()*80;body.rotation.x=0;p.set(r[3],r[4],r[5])}
         if(mode==='down'&&k<=0){mode='roam';left=40+Math.random()*60;busy.delete(r);body.rotation.x=0;u.tail.rotation.x=0;p.y=H(p.x,p.z)}return}
       if(mode==='rest'){body.position.y+=(-.15-body.position.y)*Math.min(1,dt);u.legs.forEach((l,j)=>l.rotation.x+=((j<2?-1.2:1.2)-l.rotation.x)*Math.min(1,dt));u.head.rotation.x+=(.35-u.head.rotation.x)*Math.min(1,dt);u.tail.rotation.y+=(1.2-u.tail.rotation.y)*Math.min(1,dt*.5)
         binturongGroom(u,t,dt,a);if(!a.gr){u.head.rotation.y*=.95;u.head.rotation.z*=.9;u.legs.forEach(l=>l.rotation.z*=.9)}
         if(left<=0&&!a.gr){body.position.y=0;u.head.rotation.set(0,0,0);u.tail.rotation.y=0;u.legs.forEach(l=>{l.rotation.x=0;l.rotation.z=0});mode='down';k=1}}
     }
   })}
}

// Free-roaming peafowl: San Diego Zoo is famous for the peacocks and peahens that wander loose along its paths and lawns.
// Each little group walks near the path with the bird's head-bobbing walk, stops to peck at the ground, and now and then
// the peacock raises his long train into a shimmering fan, turning slowly and rattling it, before folding it away.
// Guesses: where the groups live, walking pace (about 0.6 m/s), and how often a male displays (rare: every few minutes).
function peafowlActor(x,z,a,male){
 const g=group(scene,x,H(x,z),z,a),c=male?'#1f4f9a':'#7a6a56',n=male?'#1d5fb8':'#8a7a64'
 const body=g.userData.body=limb(g,0,0,0,b=>{B(b,male?'#2c5a4a':c,0,.5,0,.14,.15,.24,round)
   B(b,male?'#194c88':'#427054',0,.54,.134,.099,.128,.108,round)
   for(const s of [-1,1]){
     B(b,male?'#79543a':'#6c5a47',s*.105,.503,-.054,.045,.103,.21,round)
     for(let j=-2;j<=2;j++)B(b,male?'#c5af83':'#998164',s*.145,.525+j*.016,-.049,.009,.006,.099-j*.011).rotation.x=-.28}
   if(!male)B(b,'#d8d0bc',0,.42,.06,.1,.08,.12,round)})
 g.userData.head=limb(body,0,.58,.16,h=>{
   const neck=male?n:'#3f6f59'
   B(h,neck,0,.075,.028,.061,.134,.061,round).rotation.x=.29
   L(h,neck,[0,.09,.036],[0,.29,.05],.036)
   B(h,n,0,.32,.08,.05,.05,.06,round)
   L(h,'#8b836e',[0,.31,.123],[0,.3,.18],.018,cone)
   for(const e of [-1,1]){
     B(h,'#efede0',e*.043,.332,.092,.009,.009,.033)
     B(h,'#efede0',e*.042,.307,.084,.009,.007,.023)
     B(h,'#161514',e*.05,.325,.1,.007)}
   for(let k=-2;k<=2;k++){L(h,n,[0,.36,.07],[k*.017,.424,.06],.0025);B(h,n,k*.017,.43,.06,.008,.014,.007)}
 })
 g.userData.legs=[-1,1].map(s=>limb(g,s*.05,.38,0,l=>{
   B(l,male?'#4e4a45':c,0,-.025,0,.044,.088,.046)
   L(l,'#8a8478',[0,-.052,0],[0,-.17,-.032],.018)
   B(l,'#8a8478',0,-.17,-.032,.021)
   L(l,'#8a8478',[0,-.17,-.032],[0,-.37,.02],.012)
   L(l,'#8a8478',[0,-.37,.02],[0,-.375,-.021],.006,cone)
   for(const j of [-1,0,1])L(l,'#8a8478',[0,-.37,.02],[j*.026,-.375,.087],.005)
 }))
 if(male){
   const tr=g.userData.train=group(body,0,.52,-.2)
   // The longest central coverts trail near the ground. Shorter outer rows
   // form the sides of the fan. B takes radii, not full feather lengths.
   tr.userData.f=[-5,-4,-3,-2,-1,0,1,2,3,4,5].map(k=>{
     const len=1.46-.49*(k/5)**2
     const feather=limb(tr,0,0,-Math.abs(k)*.004,f=>{
       B(f,'#2f6a3a',0,len/2,0,.159,len/2,.009,round)
       L(f,'#a8a465',[0,0,.009],[0,len*.95,.009],.003)
       for(const y of [.51,.73,.9]){
         B(f,'#b99645',0,y*len,.012,.055,.069,.007)
         B(f,'#168786',0,y*len,.017,.039,.047,.006)
         B(f,'#172f6d',0,y*len,.021,.025,.03,.005)
       }
     })
     feather.userData.k=k
     return feather
   })
   peaFan(tr,0,0)
 }else B(body,'#77604d',0,.431,-.356,.084,.051,.235,round).rotation.x=-.3
 g.userData.wings=[-1,1].map(s=>{const w=limb(body,s*.12,.56,.02,p=>B(p,male?'#a8683a':'#6e604e',s*(male?.30:.23),0,-.04,male?.32:.25,.02,.18));w.visible=false;w.userData.s=s;return w})
 g.userData.species='peafowl'
 return g
}
function peaFan(tr,k,t){
 tr.rotation.x=-1.89+1.64*k
 const spread=Math.max(0,(k-.35)/.65)
 tr.userData.f.forEach(f=>{
   f.rotation.z=f.userData.k*(.006+.26*spread)
   f.rotation.x=.03*spread*Math.sin(t*40)
 })
}
// Roosting (SDZWA story "Peafowl Pride", 2020-08-17): "they rarely fly long distances - mostly just from the ground to a
// high tree branch at night and back to the ground again in the morning"; "the Zoo's peafowl wander throughout the Zoo
// during the day and roost in the trees at night". Around sunset (the real San Diego sun) each bird flaps up to a branch of
// a tall tree near its patch and sits there, the peacock's train hanging straight down; after sunrise it flies back down
// to the path edge. Estimates: when each bird goes up (from about 15 minutes before sunset to a few minutes after) and
// comes down, which tree and how high, the flight path and speed.
function peaDark(k){const sp=habitatClock().sun
 if(sp)return {up:sp.alt<.03-k*.06,down:sp.alt>.03+k*.05}
 const h=habitatClock().hour;return {up:h>=16.6+k*.4||h<6,down:h>=7+k*.5&&h<16.6}}
function peaRoost(x,z,i){let best=null,bd=14
 for(const [tx,tz,h] of data.trees){if(h<7||(typeof goneTree==='function'&&goneTree([tx,tz])))continue;const d=Math.hypot(tx-x,tz-z);if(d<bd){bd=d;best=[tx,tz,h]}}
 if(!best)return null;const [tx,tz,h]=best,f=.5,y=H(tx,tz)
 const br=[0,1,2].map(j=>{const a=tx+tz+j*2.094,x=tx+Math.cos(a)*h*.135,z=tz+Math.sin(a)*h*.135,n=nearest(x,z);return [n?n.d:99,a]}).sort((p,q)=>p[0]-q[0]),a=br[i%3][1]
 return [tx+Math.cos(a)*h*.135*f,y+h*(.41+.31*f)-.3,tz+Math.sin(a)*h*.135*f,a]}
function peaFly(g,u,fl,dt){fl.k=Math.min(1,fl.k+dt/fl.dur);const k=fl.k,e=k*k*(3-2*k),[x0,y0,z0]=fl.from,[x1,y1,z1]=fl.to
 g.position.set(x0+(x1-x0)*e,y0+(y1-y0)*e+Math.sin(Math.PI*k)*(fl.up?1:.6),z0+(z1-z0)*e);g.rotation.y+=wrapA(Math.atan2(x1-x0,z1-z0)-g.rotation.y)*Math.min(1,dt*6)
 u.body.rotation.x=(fl.up?-.5:.25)*Math.sin(Math.PI*Math.min(1,k*1.4));u.wings.forEach(w=>{w.visible=true;w.rotation.z=w.userData.s*(.25+.85*Math.sin(k*fl.dur*22))})
 u.legs.forEach(l=>l.rotation.x=-.9);if(u.train)u.train.rotation.x=-1.6;u.head.rotation.x=-.2
 if(k>=1){u.wings.forEach(w=>{w.visible=false;w.rotation.z=0});u.body.rotation.x=0;u.legs.forEach(l=>{l.rotation.x=0;l.scale.y=1});return true}return false}
function peafowl(ax,az){
 const near=(x,z)=>{const n=nearest(x,z);return n&&n.d<3.5}
 const spot0=()=>{for(let i=0;i<40;i++){const x=ax+(Math.random()-.5)*30,z=az+(Math.random()-.5)*30;if(near(x,z))return [x,z]}return null}
 const poly=[[ax-16,az-16],[ax+16,az-16],[ax+16,az+16],[ax-16,az+16],[ax-16,az-16]]
 for(let i=0;i<3;i++){const st=spot0();if(!st)return;const male=i===0
   actor(()=>peafowlActor(st[0],st[1],Math.random()*6.3,male),g=>{
     const u=g.userData;let next=120+Math.random()*240,show=0,roost=null,fl=null;const rk=Math.random(),seat=peaRoost(ax,az,i)
     const spot=()=>{const p=g.position;for(let j=0;j<20;j++){const q=spot0();if(!q)return null;let ok=Math.hypot(q[0]-p.x,q[1]-p.z)<12;for(let k=1;k<6&&ok;k++)ok=near(p.x+(q[0]-p.x)*k/6,p.z+(q[1]-p.z)*k/6);if(ok)return q}return null}
     const roam=roamer(g,poly,{speed:.6,leg:.38,swing:.45,bob:.01,turn:2.5,graze:.6,pause:[3,10],space:1,spot,extra:(g,t,dt,mode,a)=>{
       if(mode==='walk')u.head.position.z=.16+.05*Math.sin(t*9)
       else if(mode==='graze'){u.head.rotation.x=1.6+(Math.sin(t*3+a.seed)>.5?.3:0)}}})
     return (a,t,dt)=>{
       if(fl){if(peaFly(g,u,fl,dt)){roost=fl.up;fl=null}return}
       if(seat&&(a.dk=(a.dk||0)-dt)<=0){a.dk=5;const dk=peaDark(rk),p=g.position
         if(!roost&&dk.up){show=0;if(u.train)u.train.userData.f.forEach(f=>f.rotation.z=0);const d=Math.hypot(seat[0]-p.x,seat[2]-p.z);fl={from:[p.x,p.y,p.z],to:seat,k:0,dur:2+d/5,up:true};return}
         if(roost&&dk.down){const q=spot0()||[ax,az];const d=Math.hypot(q[0]-p.x,q[1]-p.z);fl={from:[p.x,p.y,p.z],to:[q[0],H(q[0],q[1]),q[1]],k:0,dur:2+d/6,up:false};return}}
       if(roost){g.rotation.y+=wrapA(seat[3]+Math.PI/2-g.rotation.y)*Math.min(1,dt);u.legs.forEach(l=>{l.rotation.x=0;l.scale.y=.25});if(u.train)u.train.rotation.x+=(-2.95-u.train.rotation.x)*Math.min(1,dt*2);u.head.rotation.x=.15*Math.sin(t*.3+a.seed);return}
       next-=dt
       if(male&&show<=0&&next<=0){show=25;next=180+Math.random()*300}
       if(show>0){show-=dt;const tr=u.train,open=show>3&&show<23?1:0
         const k=(tr.rotation.x+1.89)/1.64
         peaFan(tr,k+Math.max(-dt*.85,Math.min(dt*.85,open-k)),t)
         if(open)g.rotation.y+=dt*.25*Math.sin(t*.4);u.head.rotation.x=-.1;u.legs.forEach(l=>l.rotation.x=0);return}
       if(u.train)peaFan(u.train,0,0)
       roam(a,t,dt)}
   })}
}
for(const [x,z] of [[-36,58],[86,334],[-180,385],[16,456],[92,-170]])AREA_HOOKS.push([x,z,()=>peafowl(x,z)])

// Wild birds over the zoo: every so often a few American crows row across the sky in steady flapping flight, or a pair of
// western gulls (the zoo is a few miles from the sea) glides over on stiff wings with an occasional flap, passing high
// above wherever you are. Guesses: heights (18-35 m), speeds (crows ~10 m/s, gulls ~9 m/s), and how often they pass.
// Animal and keeper events stay here. Visitor motion responds in visitors.js.
let visitorsMade=false
const STIRS=[]
function stir(x,z,d){const now=performance.now()/1000;for(let i=STIRS.length-1;i>=0;i--)if(STIRS[i].until<now)STIRS.splice(i,1);STIRS.push({x,z,until:now+d})}
function makeVisitors(){ZooVisitors.build()}
// Wild Anna's hummingbirds, everywhere in the zoo's gardens: a few near you zip in fast straight dashes to the plantings
// beside the path, hover there a few seconds with the wings a blur and the body bobbing as they sip, sidle to the next
// flower, now and then perch on a twig for a while, flicking the head about, then dart off. Males have the rose-pink head. Guesses: how many are
// about and the timing; bill to tail is about 10 cm.
// Winter aloes: in the aloe bloom season (see areas.js aloeBloom) a bird near the flowering Africa Rocks aloes often
// goes to one, hovers beside a flower head with the bill in the open flowers, then sidles to the next head. San Diego
// County Bird Atlas (Unitt 2004): Anna's is "a permanent resident" where "ornamental plants fuel it year round", and from
// December through February is "even more concentrated in the coastal lowland"; "exotic nectar-bearing plants" let it
// "increase enormously". Zoo aloe brochure (2021): the flowers "are a boon to birds and insects". Estimates: how often a
// bird picks an aloe (about 6 in 10 moves when flowers are within 30 m), the hover spot, and time per flower head.
// Males' courtship dive (Clark 2009, Proc. R. Soc. B, as reported by Science News and Stanford's bird notes): a male
// climbs about 30 m, then plunges in a J-shaped dive past the bird he is courting, reaching ~27 m/s (about 385 body
// lengths a second), wings tucked at the fastest part, and pulls up through the bottom (where the tail makes a loud chirp,
// not heard here: the zoo has no sound) and swings up the far side; he climbs and dives again a few times. Estimates: how
// often (a hovering male about 1 time in 16 takes off to display), 2-4 dives a display, the bottom of the dive a metre or
// so below where he was feeding (kept above the ground), climb ~6 s, dive ~3 s fastest at the bottom, and the spot itself (real dives are
// aimed at a perched female, not modelled).
function hummerDive(g,d,dt,t){d.k+=dt;const p=g.position,u=g.userData,B=d.B,top=[B[0]-d.dx*10,B[1]+28,B[2]-d.dz*10],ex=[B[0]+d.dx*7,B[1]+9,B[2]+d.dz*7],o=[p.x,p.y,p.z];let wing=1,done=false
 if(d.ph===0){const s=Math.min(1,d.k/6),e=s*s*(3-2*s);p.set(d.S[0]+(top[0]-d.S[0])*e,d.S[1]+(top[1]-d.S[1])*e,d.S[2]+(top[2]-d.S[2])*e);if(s>=1){d.ph=1;d.k=0}}
 else if(d.ph===1){p.set(top[0],top[1]+Math.sin(t*9)*.02,top[2]);if(d.k>.8){d.ph=2;d.k=0}}
 else{if(!d.pts){const P1=[B[0]-d.dx*4,B[1]-5,B[2]-d.dz*4],P2=[B[0]+d.dx*2,B[1]-5,B[2]+d.dz*2];d.pts=[];d.L=[0];d.l=0
     for(let i=0;i<=40;i++){const s=i/40,r=1-s,w=[r*r*r,3*r*r*s,3*r*s*s,s*s*s],q=[0,1,2].map(j=>w[0]*top[j]+w[1]*P1[j]+w[2]*P2[j]+w[3]*ex[j]);q[1]=Math.max(q[1],H(q[0],q[2])+.5);if(i)d.L.push(d.L[i-1]+Math.hypot(q[0]-d.pts[i-1][0],q[1]-d.pts[i-1][1],q[2]-d.pts[i-1][2]));d.pts.push(q)}
     let m=0;d.pts.forEach((q,i)=>{if(q[1]<d.pts[m][1])m=i});d.lb=d.L[m]}
   const Lt=d.L[40],sp=d.l<d.lb?4+23*Math.pow(d.l/d.lb,.7):27-22*(d.l-d.lb)/(Lt-d.lb);d.l=Math.min(Lt,d.l+sp*dt)
   let i=1;while(i<40&&d.L[i]<d.l)i++;const f=(d.l-d.L[i-1])/((d.L[i]-d.L[i-1])||1),A=d.pts[i-1],C=d.pts[i];p.set(A[0]+(C[0]-A[0])*f,A[1]+(C[1]-A[1])*f,A[2]+(C[2]-A[2])*f)
   if(sp>18)wing=0
   if(d.l>=Lt){d.pts=null;if(--d.n>0){d.ph=0;d.k=0;d.S=ex}else done=true}}
 const vx=p.x-o[0],vy=p.y-o[1],vz=p.z-o[2],hz=Math.hypot(vx,vz)
 if(hz>1e-4)g.rotation.y=Math.atan2(vx,vz);if(hz+Math.abs(vy)>1e-4)u.b.rotation.x=Math.max(-1.2,Math.min(1.4,Math.atan2(-vy,hz)))
 const fl=wing?(Math.sin(t*260)>0?1.1:-.6):0;u.wings[0].rotation.z=fl;u.wings[1].rotation.z=-fl
 return done}
let hummersMade=false
function hummerModel(male){const g=group(scene),b=limb(g,0,0,0,q=>{
   B(q,'#5f8a4e',0,0,0,.013,.012,.024,round);B(q,'#cfd2c4',0,-.006,.004,.011,.008,.018)
   B(q,male?'#ab2e5c':'#5f8a4e',0,.009,.024,.01,.01,.01,round)
   B(q,male?'#d0346f':'#dbdfd6',0,.002,.026,.009,.008,.008)
   L(q,'#151515',[0,.009,.032],[0,.008,.054],.0015,cone)
   for(const s of [-1,1]){B(q,'#e2e2d8',s*.009,.011,.021,.0016)
     B(q,'#141418',s*.009,.011,.026,.002);B(q,'#3d5a37',s*.004,-.003,-.031,.005,.002,.015)}})
 g.userData.wings=[-1,1].map(s=>limb(b,s*.009,.007,0,l=>B(l,'#777c70',s*.0255,0,-.002,.0255,.0015,.009,round).rotation.y=s*.13))
 g.userData.b=b;
 g.userData.species='hummingbird'
 return g}
function makeHummers(){for(let k=0;k<4;k++){const a=actor(()=>hummerModel(k%2===0),g=>{let from=null,to=null,f=1,hover=0,perch=0,spd=7
   const pickSpot=(c,nearX,nearZ)=>{for(let i=0;i<30;i++){const bx=nearX??c.x+(Math.random()-.5)*40,bz=nearZ??c.z+(Math.random()-.5)*40,x=bx+(Math.random()-.5)*(nearX!=null?2:4),z=bz+(Math.random()-.5)*(nearX!=null?2:4),n=nearest(x,z);if(n.d>1.6&&n.d<5)return [x,H(x,z)+.6+Math.random()*1.6,z]}return null}
   const aloeSpot=(c,ax,az)=>{if(typeof ALOE_FLOWERS==='undefined')return null;const F=ALOE_FLOWERS.filter(q=>ax!=null?Math.hypot(q[0]-ax,q[2]-az)<4:Math.hypot(q[0]-c.x,q[2]-c.z)<30);if(!F.length)return null
     const q=F[Math.random()*F.length|0],a=Math.random()*6.283;return [q[0]-Math.sin(a)*.048,q[1]-.026,q[2]-Math.cos(a)*.048,a]}
   return (A,t,dt)=>{const c=lifeCam.position,p=g.position,u=g.userData
     if(u.dv){if(hummerDive(g,u.dv,dt,t)){u.dv=null;u.fy=null;u.b.rotation.set(0,0,0);from=[p.x,p.y,p.z];to=pickSpot(c)||to;f=0;spd=7};return}
     if(!to||Math.hypot(p.x-c.x,p.z-c.z)>50){const s=pickSpot(c);if(!s)return;u.fy=null;p.set(s[0],s[1]+3,s[2]);from=[p.x,p.y,p.z];to=s;f=0;return}
     if(f<1){const d=Math.hypot(to[0]-from[0],to[1]-from[1],to[2]-from[2])||1;f=Math.min(1,f+dt*spd/d);const e=f<.5?2*f*f:1-2*(1-f)*(1-f)
       p.set(from[0]+(to[0]-from[0])*e,from[1]+(to[1]-from[1])*e+.3*Math.sin(f*Math.PI),from[2]+(to[2]-from[2])*e);g.rotation.y=Math.atan2(to[0]-from[0],to[2]-from[2])
       u.b.rotation.x=.5;if(f>=1){if(u.fy==null&&Math.random()<.12){perch=8+Math.random()*20;hover=0}else hover=1.5+Math.random()*4}}
     else if(perch>0){perch-=dt;u.b.rotation.x=0;for(const w of u.wings)w.rotation.set(0,Math.sign(w.position.x)*1.35,0);u.lk=(u.lk||0)-dt;if(u.lk<=0){u.lk=.3+Math.random()*1.2;u.la=(Math.random()-.5)*1.4;u.bx=(Math.random()-.5)*.3}u.b.rotation.y+=(u.la-u.b.rotation.y)*Math.min(1,dt*25);u.b.rotation.x=u.bx;if(perch<=0){hover=.1;u.b.rotation.y=0}return}
     else{hover-=dt;u.b.rotation.x=-.35;p.y=to[1]+Math.sin(t*9+A.seed)*.002;if(u.fy!=null)g.rotation.y+=wrapA(u.fy-g.rotation.y)*Math.min(1,dt*10);else g.rotation.y+=Math.sin(t*1.7+A.seed)*.004
       if(hover<=0&&k%2===0&&Math.random()<.06){const h=Math.random()*6.283;u.dv={S:[p.x,p.y,p.z],B:[p.x,p.y,p.z],dx:Math.sin(h),dz:Math.cos(h),ph:0,k:0,n:2+(Math.random()*3|0)}}
       else if(hover<=0){from=[p.x,p.y,p.z];const sideHop=Math.random()<.5,al=u.fy!=null?(sideHop||Math.random()<.5):Math.random()<.6,sp=al?aloeSpot(c,sideHop&&u.fy!=null?p.x:null,p.z):null;u.fy=sp?sp[3]:null;to=sp?sp.slice(0,3):(sideHop?pickSpot(c,p.x,p.z):pickSpot(c))||to;spd=sideHop?2:6+Math.random()*4;f=0}}
     const fl=Math.sin(t*260)>0?1.1:-.6;u.wings[0].rotation.set(0,0,fl);u.wings[1].rotation.set(0,0,-fl)}})
   a.always=true;a.far=40}}
// A wild Anna's hummingbird bathes in the spray of Rady Falls, then preens on a drier twig. Sources and guesses:
// habitats/anna-hummingbird.md. The origin is at the feet.
function bathingHummer(x,y,z,a){
 const g=group(scene,x,y,z,a),u=g.userData,gr='#5b8a4c',dk='#456f3c',pale='#c9cdbf',ro='#c22f64'
 for(const s of [-1,1])L(g,'#2a2725',[s*.004,.007,0],[s*.004,.0005,.001],.0011)
 u.body=limb(g,0,.011,0,p=>{B(p,gr,0,.004,-.002,.0125,.0125,.021,round);B(p,pale,0,-.002,.003,.011,.0095,.017,round);for(const s of [-1,1])for(let i=0;i<3;i++)B(p,i%2?dk:gr,s*(.0085-.001*i),.011-.001*i,.004-.008*i,.0045,.003,.0065,round)})
 u.head=limb(u.body,0,.011,.018,h=>{B(h,gr,0,.003,.003,.0095,.0092,.0105,round);B(h,ro,0,-.0015,.006,.0088,.0082,.0088,round);B(h,ro,0,.0065,.007,.0078,.0052,.0065,round);L(h,'#171616',[0,.002,.012],[0,.001,.0325],.0014,cone)
   for(const s of [-1,1]){B(h,'#0e0d0d',s*.0083,.0035,.0062,.0021);B(h,'#e9e9e2',s*.0088,.0052,.0035,.0011);B(h,'#fff',s*.0101,.0043,.0068,.0005)}})
 u.tail=[-2,-1,0,1,2].map(i=>limb(u.body,0,.002,-.018,p=>B(p,i%2?'#3d463a':'#2f3a2e',0,0,-.014,.0034,.001,.015,round)))
 u.wings=[-1,1].map(s=>limb(u.body,s*.009,.009,.004,p=>{B(p,gr,s*.006,.001,-.001,.008,.002,.006,round);for(let i=0;i<6;i++)B(p,i%2?'#6a6f65':'#5a6058',s*(.024+.0012*i),-.0002*i,.004-.0032*i,.0205-.0018*i,.0009,.0032,round).rotation.y=s*(.06+.09*i)}))
 u.drops=limb(g,0,.014,0,p=>{for(let i=0;i<18;i++){const q=i*2.4,v=.35+.6*((i*7%18)/18);B(p,'#e8f4f8',.05*Math.cos(q)*v,.018+.03*Math.sin(i*1.9),.05*Math.sin(q)*v,.0011)}});u.drops.visible=false
 u.species='bathing hummingbird';return g}
function radyBather(){
 // A weathered branch leans out of the pool beside the western rail: one twig in the drifting spray, one above it.
 const wood='#8a7660',X=-106.95,Z=12.6,y=data.water[1][1],P=(a,b,c)=>[X+a,y+b,Z+c],rnd=(a,b)=>a+Math.random()*(b-a),sm=q=>{q=Math.max(0,Math.min(1,q));return q*q*(3-2*q)}
 L(scene,wood,P(-.42,-.45,.5),P(-.1,.72,.08),.042);L(scene,wood,P(-.1,.7,.08),P(-.2,1.34,.2),.026);L(scene,wood,P(-.1,.68,.08),P(.18,1.0,-.28),.022);L(scene,wood,P(.18,1.0,-.28),P(.34,1.03,-.62),.0062);L(scene,wood,P(-.2,1.34,.2),P(-.02,1.44,-.14),.0056);L(scene,wood,P(-.2,1.33,.2),P(-.46,1.55,.3),.011);L(scene,wood,P(.18,1,-.28),P(.42,1.22,-.2),.008)
 for(const [a,b,c] of [[-.14,.6,.1],[-.2,.36,.19],[-.28,.12,.3]])B(scene,'#5f7a37',X+a,y+b+.03,Z+c,.045,.03,.05,round)
 const WET=P(.27,1.0246,-.47),DRY=P(-.09,1.407,-.007),AWAY=P(4.6,5.6,-7.5),D=new V(),A=new V(...AWAY),from=new V()
 return actor(()=>bathingHummer(...WET,-1.9),g=>{const u=g.userData;let mode='away',next=null,k=0,left=rnd(2,6),len=1,ry=-1.9,pt=-.8,hx=0,hy=0,hz=0,fl=0,wy=1.35,wz=0,tail=0,shake=0,wait=1,dir=1,part=0,job=0,drop=9,look=0,lk=0
   const go=m=>{next=m;k=0;from.copy(A);D.set(...(m==='bathe'?WET:m==='preen'?DRY:AWAY));len=Math.max(.3,from.distanceTo(D))}
   return (a,t,dt)=>{k+=dt;const h=habitatClock().hour,day=h>=7&&h<17.5;let PT=-.8,HX=.3,HY=0,HZ=0,FL=.15,WY=1.35,WZ=0,TL=.05,f=9,buzz=0
     if(next){const T1=.35+len/6.5,q=Math.min(1,k/T1),s=sm(q);A.lerpVectors(from,D,s);A.y+=.18*Math.sin(Math.PI*q)*Math.min(1,len)+(q>.8?.03*Math.sin((1-q)*5*Math.PI):0);const w=q>.85?(next==='bathe'?-2.25:next==='preen'?-1.25:0):Math.atan2(D.x-from.x,D.z-from.z);ry+=wrapA(w-ry)*Math.min(1,dt*11);PT=q>.8?-.75:-.15;HX=q>.8?.5:.1;buzz=1;TL=q>.8?.5:.1
       if(q===1){mode=next;next=null;k=0;A.copy(D);wait=rnd(.8,1.6);left=mode==='bathe'?rnd(14,24):mode==='preen'?rnd(16,26):rnd(14,30);job=0}}
     else if(mode==='bathe'){
       // Feathers fluffed, wings and tail let down into the spray, with quick shivers that throw the water off.
       ry+=wrapA(-2.25+.25*Math.sin(k*.35)-ry)*Math.min(1,dt*4);const v=Math.sin(k*.9),in_=sm(k/1.5)*sm((left-k)/1);FL=.15+.85*in_;PT=-.62-.16*v;HX=.15-.5*in_*(v>0?1:.3);HY=.5*Math.tanh(3*Math.sin(k*.7));WY=1.35-.62*in_;WZ=-.42*in_;TL=.05+.38*in_
       if((wait-=dt)<=0){shake=.55;drop=0;wait=rnd(1.8,4)}if(k>left)go('preen')}
     else if(mode==='preen'){ry+=wrapA(-1.25-ry)*Math.min(1,dt*4);FL=.4
       // Breast, one wing, the other wing, the tail, with a look round between.
       if((job-=dt)<=0){part=(part+1+Math.floor(Math.random()*2))%5;job=part?rnd(1.6,3.2):rnd(.7,1.5);dir=Math.random()<.5?-1:1;look=rnd(-.9,.9)}
       const n=.12*Math.sin(t*23);f=8;if(part===0){HX=.3;HY=look}else if(part===1){HX=1.35+n;HY=.25*dir;HZ=.1*dir}else if(part<4){HX=.5+n;HY=2.15*dir;WZ=-.12;WY=1.2}else{HX=.25+n;HY=2.65*dir;TL=.45;PT=-.45}
       if((wait-=dt)<=0){shake=.4;drop=0;wait=rnd(4,8)}if(k>left)go('away')}
     else if(k>left){if(day)go('bathe');else left=k+20}
     shake=Math.max(0,shake-dt);drop+=dt;const e=Math.min(1,dt*f),sh=shake>0?Math.sin(t*78)*Math.min(1,shake*5):0
     fl+=(FL-fl)*Math.min(1,dt*4);pt+=(PT-pt)*e;hx+=(HX-hx)*e;hy+=(HY-hy)*e;hz+=(HZ-hz)*e;wy+=(WY-wy)*e;wz+=(WZ-wz)*e;tail+=(TL-tail)*e
     g.position.copy(A);g.rotation.y=ry;u.body.rotation.set(pt,0,.3*sh,'YXZ');u.body.scale.set(1+.28*fl,1+.24*fl,1+.06*fl);u.head.scale.set(1/(1+.12*fl),1/(1+.1*fl),1);u.head.rotation.set(hx,hy,hz+.5*sh,'YXZ')
     u.wings.forEach((w,i)=>{const s=i?1:-1;if(buzz)w.rotation.set(0,s*.15,s*(Math.sin(t*260)>0?1.1:-.6));else w.rotation.set(0,s*(wy-.5*Math.abs(sh)),s*(wz+.35*sh))});u.tail.forEach((q,i)=>q.rotation.set(.12,-(i-2)*tail*.55,0))
     const dq=drop/.38;u.drops.visible=dq<1;if(dq<1){u.drops.scale.setScalar(.25+1.15*Math.sqrt(dq));u.drops.position.y=.014+.02*dq-.1*dq*dq}
     u.mode=next?'fly':mode;u.fl=fl;u.shake=shake;u.part=mode==='preen'?part:-1;g.visible=mode!=='away'||!!next}})
}
AREA_HOOKS.push([-106,12,radyBather])
// Gouldian finches at the front of the Outback bird enclosure: a red, a black and a yellow head on one twig, and a male
// who courts. Sources and guesses: habitats/gouldian-finch.md. The origin is at the feet; the bird faces +z.
function gouldFinch(x,y,z,a,face,male){
 const g=group(scene,x,y,z,a),u=g.userData,gr='#5f9a41',wg='#4f7d45',ye=male?'#f0b81e':'#ecc64a',pu=male?'#6d3a9c':'#a08bb5',tq=male?'#49b6cf':'#86bcc0',leg='#d99a80'
 for(const s of [-1,1]){L(g,leg,[s*.0065,.015,-.001],[s*.0065,.001,0],.0011);for(const j of [-1,0,1])L(g,leg,[s*.0065,.0012,0],[s*.0065+j*.0022,-.0012,.0062],.0008);L(g,leg,[s*.0065,.0012,0],[s*.0065,-.0012,-.005],.0008)}
 u.body=limb(g,0,.013,0,p=>{B(p,'#efe7cf',0,.007,-.019,.0115,.0105,.02,round);B(p,ye,0,.0085,.001,.0162,.0152,.0235,round);B(p,gr,0,.0165,-.004,.0138,.0105,.0265,round);B(p,tq,0,.0165,-.027,.0075,.0055,.011,round)})
 u.chest=limb(u.body,0,.011,.012,p=>{B(p,pu,0,.001,.0025,.0152,.0135,.0135,round);B(p,gr,0,.0085,-.003,.0118,.0085,.013,round)})
 u.head=limb(u.body,0,.0225,.0215,h=>{B(h,tq,0,.0015,.0008,.0113,.0112,.0108,round);B(h,'#78b23f',0,.0008,-.0045,.0104,.0098,.0082,round);B(h,'#17161a',0,.0008,.0042,.0103,.0105,.0094,round)
   if(face!=='#17161a')B(h,face,0,.0024,.0052,.0099,.0094,.0089,round)
   L(h,'#ece3dc',[0,.0004,.0115],[0,-.0022,.0232],.0053,cone);B(h,face==='#dfa02a'?'#d9a23c':'#c4452f',0,-.0019,.0216,.0011)
   for(const s of [-1,1]){B(h,'#d9d4cc',s*.0091,.0034,.0072,.0017,.0023,.0023,round);B(h,'#0d0c0c',s*.0098,.0034,.0074,.0016);B(h,'#fff',s*.0111,.0041,.0079,.0005)}})
 u.tail=limb(u.body,0,.0125,-.031,p=>{for(const s of [-1,1]){B(p,'#22252a',s*.0035,0,-.0125,.0035,.0014,.0165,round);L(p,'#1c1e22',[s*.0012,.0004,-.02],[s*.002,-.0006,-.051],.0011,cone)}B(p,'#efe7cf',0,-.0028,-.006,.0058,.002,.011,round)})
 for(const s of [-1,1])limb(u.body,s*.0128,.0145,.004,p=>{B(p,wg,s*.001,0,-.013,.0034,.0088,.0205,round).rotation.x=.12;for(let i=0;i<4;i++)L(p,i%2?'#3a4a3b':'#57683f',[s*(.0032-.0004*i),.0035-.0028*i,-.012],[s*(-.0035-.0006*i),.0015-.0016*i,-.041-.0016*(3-i)],.0015)})
 u.species='Gouldian finch';return g}
const GOULD_PERCH=[168.98,1.42,78.55]
function gouldTwig(){
 const [X,h,Z]=GOULD_PERCH,y=H(X,Z)+h,w='#73553d',rnd=(a,b)=>a+Math.random()*(b-a),sm=q=>{q=Math.max(0,Math.min(1,q));return q*q*(3-2*q)}
 // The twig is fixed to the mesh post beside it. The middle runs level.
 L(scene,'#654835',[169.37,y-.3,77],[169.12,y-.06,77.55],.017);L(scene,w,[169.12,y-.06,77.55],[X,y-.0065,Z-.42],.0105);L(scene,w,[X,y-.0065,Z-.43],[X,y-.0065,Z+.4],.0065);L(scene,w,[X,y-.0065,Z+.39],[168.8,y+.13,Z+.62],.0055);L(scene,w,[169.02,y-.03,77.85],[168.86,y+.16,78.02],.006)
 const day=()=>{const h=habitatClock().hour;return h>=7&&h<17.5},st={k:0,ph:'rest',left:rnd(3,8),wipe:0}
 const bird=(face,male,z,yaw,role)=>actor(()=>gouldFinch(X,y,Z+z,yaw,face,male),g=>{
   const u=g.userData,o={p:-.62,hx:.55,hy:0,hz:0,t:.08,c:0,by:0},c={...o};let k=rnd(0,5),look=0,next=rnd(1,3),preen=0,at=z,from=z,to=z,hop=1,wk=9
   u.role=role;u.st=st
   return (a,t,dt)=>{const on=day();k+=dt;wk+=dt;o.p=-.62;o.hx=.55;o.hz=0;o.t=.08;o.c=0;o.by=0;let f=9
     if(!on){o.hx=.75;o.hy=0;o.c=.5;f=2}
     else{if(k>next){k=0;next=rnd(.7,2.6);look=rnd(-.9,.9);preen=role==='watch'&&preen<=0&&Math.random()<.22?rnd(1.6,3):preen}o.hy=look}
     if(role==='male'){
       st.k+=dt
       if(st.ph==='rest'){if(on&&st.k>st.left){st.ph='near';st.k=0;to=.088}}
       else if(st.ph==='near'){o.hy=1;if(hop>=1&&Math.abs(at-to)<1e-4){st.ph='wipe';st.k=0}}
       // Beak wiping, then ruffled head bobs, then body and tail held up with the chest out.
       else if(st.ph==='wipe'){wk=st.k%1.1;if(st.k>2.2){st.ph='bob';st.k=0}}
       else if(st.ph==='bob'){const v=Math.sin(st.k*13);o.p=-.72;o.hx=.6+.42*v;o.hy=.8;o.c=.6;o.by=.0022*Math.max(0,v);f=22;if(st.k>3.6){st.ph='show';st.k=0}}
       else if(st.ph==='show'){const v=Math.sin(st.k*9);o.p=-1.12;o.hx=.95+.1*v;o.hy=.75;o.t=.62;o.c=1;o.by=.003+.003*Math.abs(Math.sin(st.k*4.5));f=8;if(st.k>1.4&&st.reply!==st.n&&Math.random()<dt*.13){st.reply=st.n;st.wipe=1}if(st.k>6.5){st.ph='back';st.k=0;to=.2;st.n=(st.n||0)+1}}
       else if(hop>=1&&Math.abs(at-to)<1e-4){st.ph='rest';st.k=0;st.left=rnd(9,18)}
     }else if(role==='female'){if(st.ph==='bob'||st.ph==='show')o.hy=-.75;if(st.wipe){st.wipe=0;wk=0}}
     // Small sideways hops along the twig.
     if(role==='male'){if(hop>=1&&Math.abs(to-at)>1e-4&&(k>.32||hop===9)){from=at;hop=0;k=0}
       if(hop<1){hop=Math.min(1,hop+dt/.16);const go=Math.sign(to-from)*Math.min(.038,Math.abs(to-from));at=from+go*sm(hop)}}
     if(wk<1.05){const q=sm(wk/.2)*sm((1.05-wk)/.2),s=Math.sin(wk*17);o.p=-.62+1.05*q;o.hx=.55+.78*q;o.hy=.12*s*q;o.hz=.75*s*q;f=16;o.t=.08+.1*q}
     else if(role==='watch'&&preen>0&&on){preen-=dt;o.hx=1.25+.12*Math.sin(t*21);o.hy=.55*(a.seed%1>.5?1:-1);o.c=.5;f=7}
     const e=Math.min(1,dt*f);for(const n in o)c[n]+=(o[n]-c[n])*e
     g.position.z=Z+at;g.position.y=y+(hop<1?.016*Math.sin(Math.PI*hop):0)
     u.body.position.y=.013+c.by;u.body.rotation.x=c.p;u.head.rotation.set(c.hx,c.hy,c.hz,'YXZ');u.tail.rotation.x=c.t;const r=1+.1*c.c+(c.c>.55?.012*Math.sin(t*31):0);u.chest.scale.set(r,r,1+.16*c.c);u.head.scale.setScalar(1+.07*c.c);u.wk=wk<1.05}})
 bird('#c52a22',false,0,pi/2,'female');bird('#17161a',true,.2,pi/2,'male');bird('#dfa02a',true,-.2,pi/2+.12,'watch')
}
AREA_HOOKS.push([169,78,gouldTwig])
// A wild black phoebe at Flamingo Lagoon. San Diego County Bird Atlas (Unitt 2004): "a common year-round resident" of
// urban parks and ponds, "almost uniformly distributed over San Diego County's coastal slope". Audubon field guide: "perched
// low over the water", upright posture, "often dips tail down and then up while perched", "forages by watching from a
// perch and darting out to catch insects, often just above water", sometimes from the water's surface. Here it perches on
// the lagoon's edge rail by the south path (top found by a ray down at the rail line), dips its tail, turns its head in
// quick jerks, and every several seconds darts out over the water, snaps at an insect in a quick turn and flies back to
// the rail. Estimates: one bird, how often it sallies (every 4-14 s), how far (2-5 m).
const PHOEBE_RAIL=[[91.04,270.4],[91.4,271.6],[92.36,273.88],[94.52,274.24],[97.4,274.72],[99.68,275.08],[101.72,275.56],[104.36,275.92],[106.16,275.56],[107.84,274.84],[109.16,274.36]]
function phoebeModel(){const g=group(scene),k='#2b2b2e',b=limb(g,0,0,0,q=>{
   B(q,k,0,.037,0,.023,.028,.047,round);B(q,'#ecebe6',0,.025,.006,.02,.02,.035,round)
   for(const s of [-1,1]){L(q,k,[s*.009,.018,0],[s*.009,0,0],.002);L(q,k,[s*.009,.003,-.005],[s*.009,.004,.012],.0015)}})
 g.userData.head=limb(b,0,.056,.028,h=>{B(h,k,0,0,0,.02,.021,.023,round)
   for(const s of [-1,1]){B(h,'#0e0d0c',s*.017,.005,.01,.004);B(h,'#dad8cf',s*.02,.006,.011,.001)}
   B(h,k,0,.014,-.008,.014,.01,.017).rotation.x=.52
   L(h,'#141414',[0,0,.017],[0,-.004,.037],.005,cone)})
 g.userData.b=b;g.userData.tail=limb(b,0,.031,-.03,l=>B(l,k,0,0,-.032,.014,.004,.033,round))
 g.userData.wings=[-1,1].map(s=>limb(b,s*.019,.044,0,l=>B(l,'#3a3a3e',s*.045,0,-.009,.048,.005,.02,round)))
 g.userData.species='phoebe'
 return g}
function phoebes(){let ws=null;const rc=new T.Raycaster()
 const perch=()=>{if(!ws){const acts=new Set([...ACTORS].map(q=>q.g));ws=habitatObjects().filter(o=>{if(acts.has(o))return false;const q=new T.Box3().setFromObject(o);return q.max.x>88&&q.min.x<112&&q.max.z>268&&q.min.z<279})}
   for(let i=0;i<12;i++){const j=Math.random()*(PHOEBE_RAIL.length-1)|0,f=Math.random(),A=PHOEBE_RAIL[j],C=PHOEBE_RAIL[j+1],x=A[0]+(C[0]-A[0])*f,z=A[1]+(C[1]-A[1])*f,base=Math.max(H(x,z),data.water[4][1])
     for(const dz of [0,-.06,.06,-.12,.12]){rc.set(new T.Vector3(x,base+2.5,z+dz),new T.Vector3(0,-1,0));const h=rc.intersectObjects(ws,true)[0];if(h&&h.point.y-base>.85&&h.point.y-base<1.2){const q=[x,h.point.y,z+dz];q.face=Math.atan2(104-x,268-z);return q}}}return null}
 actor(phoebeModel,g=>{let at=null,from=null,to=null,f=1,sit=2,snap=0,back=null,dip=0,look=0,lookT=0
   return (a,t,dt)=>{const p=g.position,u=g.userData,c=lifeCam.position
     if(!at){at=perch();if(!at)return;p.set(...at);return}
     const flap=()=>{const w=Math.sin(t*90)>0?1:-.5;u.wings[0].rotation.set(0,0,w);u.wings[1].rotation.set(0,0,-w)}
     if(f<1){const d=Math.hypot(to[0]-from[0],to[1]-from[1],to[2]-from[2])||1;f=Math.min(1,f+dt*5/d);const e=f*f*(3-2*f)
       p.set(from[0]+(to[0]-from[0])*e,from[1]+(to[1]-from[1])*e+.25*Math.sin(f*Math.PI),from[2]+(to[2]-from[2])*e);g.rotation.y=Math.atan2(to[0]-from[0],to[2]-from[2]);u.b.rotation.x=.3;u.tail.rotation.x=0;flap()
       if(f>=1){if(back){snap=.45;from=to;to=back;back=null}else{at=to;sit=4+Math.random()*10}}return}
     if(snap>0){snap-=dt;g.rotation.y+=dt*9;u.b.rotation.x=-.4;flap();if(snap<=0)f=0;return}
     u.b.rotation.x=-.45;u.wings[0].rotation.set(0,-1.38,1.35,"ZYX");u.wings[1].rotation.set(0,1.38,-1.35,"ZYX")
     dip=(dip+dt/2.2)%1;u.tail.rotation.x=dip<.25?-.6*Math.sin(dip/.25*Math.PI):0
     lookT-=dt;if(lookT<=0){look=(Math.random()-.5)*2.2;lookT=.5+Math.random()*1.5}g.rotation.y+=wrapA(at.face+look-g.rotation.y)*Math.min(1,dt*20)
     sit-=dt;if(sit<=0){const lvl=data.water[4][1];for(let i=0;i<10;i++){const an=at.face+(Math.random()-.5)*1.6,r=2+Math.random()*3,x=at[0]+Math.sin(an)*r,z=at[2]+Math.cos(an)*r
         if(insideBy(x,z,FLAMINGO_LAGOON,.8)){from=[p.x,p.y,p.z];to=[x,lvl+.2+Math.random()*1.2,z];back=Math.random()<.6?at:(perch()||at);f=0;break}}if(f>=1)sit=2}}}).always=true
}
AREA_HOOKS.push([100,274,phoebes])
// Wild mallards: a few ducks paddle about the zoo's ponds and Flamingo Lagoon as wild mallards do in San Diego. They
// paddle slowly (about 0.4 m/s), turn their heads, dabble tail-up with the head under to feed, preen, and now and then
// one rises up in the water to flap its wings and settles again. Drakes have the green head. Guesses: which ponds, how
// many, the timing.
function mallardModel(x,y,z,drake){const g=group(scene,x,y,z,Math.random()*6.3),body=limb(g,0,0,0,b=>{
   B(b,drake?'#a9a39a':'#8a6a48',0,.06,0,.11,.08,.2,round);B(b,drake?'#3b2a22':'#7a5a3c',0,.08,.15,.08,.07,.07,round)
   B(b,drake?'#222':'#6b5238',0,.092,-.163,.052,.023,.078,round).rotation.x=.24
   B(b,drake?'#36251f':'#785232',0,.122,.154,.049,.048,.049)
   const h=group(b,0,.17,.17);B(h,drake?'#1f5a32':'#8a6a48',0,0,0,.055,.06,.065,round);B(h,drake?'#d9a82e':'#db893a',0,-.014,.08,.025,.011,.04,round)
   B(h,'#40322b',0,-.015,.117,.009,.005,.005)
   for(const s of [-1,1]){B(h,'#141414',s*.048,.011,.024,.009);if(!drake)B(h,'#463727',s*.048,.01,-.002,.009,.006,.043)
     else L(h,'#343f21',[s*.01,-.006,.07],[s*.01,-.006,.084],.002)}
   if(drake)B(b,'#f4f1ea',0,.124,.16,.06,.013,.06)})
 g.userData.feet=[-1,1].map(s=>limb(body,s*.045,.022,-.042,f=>{
   L(f,'#be6837',[0,0,0],[s*.007,-.044,-.025],.008)
   B(f,'#cf7936',s*.007,-.048,-.061,.027,.009,.045)
   for(let j=-1;j<=1;j++)L(f,'#d6813c',[s*.007,-.048,-.036],[s*.01+j*.023,-.049,-.112+.01*Math.abs(j)],.004)}))
 g.userData.body=body;g.userData.wings=[-1,1].map(s=>limb(body,s*.086,.09,.042,l=>{
   B(l,drake?'#8b8478':'#7a5a3c',0,0,-.081,.025,.057,.102,round)
   B(l,'#f6f3e9',s*.014,0,-.113,.015,.03,.053);B(l,'#354883',s*.018,0,-.113,.016,.023,.048)
   if(!drake)for(let i=-1;i<=1;i++)B(l,'#554434',s*.024,i*.018,-.054,.005,.006,.028)}))
 g.userData.spread=(e,flap)=>g.userData.wings.forEach((w,i)=>{
   const s=i?1:-1
   w.scale.z=1+.95*e
   w.rotation.set(0,-s*e*Math.PI/2,s*e*flap,'ZYX')})
 g.userData.species='mallard'
 return g}
function ducks(poly,lvl,n,marsh=false,clear=null){const xs=poly.map(q=>q[0]),zs=poly.map(q=>q[1]),x0=Math.min(...xs),x1=Math.max(...xs),z0=Math.min(...zs),z1=Math.max(...zs)
 const flock=[],wet=(x,z)=>insideBy(x,z,poly,.68)&&(!clear||clear(x,z))
 // Where islands split the swimming area, choose a reach of open water.
 // A clear destination can be on the opposite side of a rock or a tree.
 function spot(from){
   for(let i=0;i<(clear?180:40);i++){
     const x=x0+Math.random()*(x1-x0),z=z0+Math.random()*(z1-z0)
     if(!insideBy(x,z,poly,1))continue
     if(!clear)return [x,z]
     if(!clear(x,z)||flock.some(p=>Math.hypot(p.x-x,p.z-z)<1.21))continue
     if(from){
       const dx=x-from.x,dz=z-from.z,n=Math.ceil(Math.hypot(dx,dz)/.12)
       let i=1
       while(i<n&&wet(from.x+dx*i/n,from.z+dz*i/n))i++
       if(i<n)continue
     }
     return [x,z]
   }
   return null
 }
 for(let k=0;k<n;k++){const st=spot();if(!st)continue
   actor(()=>mallardModel(st[0],lvl-.03,st[1],k%2===0),g=>{let goal=null,wait=Math.random()*5,act=null,at=0
     if(clear)flock.push(g.position)
     return (a,t,dt)=>{const u=g.userData,b=u.body;at+=dt
       u.feet.forEach((f,i)=>f.rotation.x=-.42+(goal?.58:.16)*Math.sin(t*7+i*Math.PI))
       if(act){const k=at,D=act==='dabble'?4:act==='flap'?2.2:5
         if(act==='dabble'){const e=Math.min(1,k*3,(D-k)*3);b.rotation.x=1.25*e;b.position.y=-.03*e}
         else if(act==='flap'){const e=Math.min(1,k*4,(D-k)*4);b.rotation.x=-.9*e;b.position.y=.06*e;u.spread(Math.max(0,e),.6+.9*Math.sin(k*20))}
         else b.rotation.z=.15*Math.sin(k*2)
         if(k>D){act=null;b.rotation.set(0,0,0);b.position.y=0;u.spread(0,0);wait=1+Math.random()*4}return}
       if(wait>0){
         wait-=dt
         if(wait<=0){
           const r=Math.random()
           if(r<.35){
             // At the shallow edge of the marsh a diving bill would
             // strike the sloping bed. Preen until farther from shore.
             act=marsh&&!insideBy(g.position.x,g.position.z,poly,.95)?'preen':'dabble'
             at=0
           }else if(r<.42){act='flap';at=0}else if(r<.55){act='preen';at=0}else goal=spot(g.position)
         }
         return
       }
       if(!goal){wait=2;return}
       const dx=goal[0]-g.position.x,dz=goal[1]-g.position.z,d=Math.hypot(dx,dz);if(d<.2){goal=null;wait=2+Math.random()*6;return}
       const want=Math.atan2(dx,dz);g.rotation.y+=wrapA(want-g.rotation.y)*Math.min(1,dt*2)
       if(clear&&Math.abs(wrapA(want-g.rotation.y))>.22)return
       const v=.4*Math.max(0,Math.cos(wrapA(want-g.rotation.y)))
       const x=g.position.x+Math.sin(g.rotation.y)*v*dt,z=g.position.z+Math.cos(g.rotation.y)*v*dt
       if((marsh||clear)&&(!wet(x,z)||flock.some(p=>p!==g.position&&Math.hypot(p.x-x,p.z-z)<.73))){goal=null;wait=1;return}
       g.position.x=x;g.position.z=z
       b.rotation.z=.03*Math.sin(t*4+a.seed)}})}}
for(const [i,n,x,z] of [[0,3,143,186],[3,3,215,469],[4,2,104,268]])AREA_HOOKS.push([x,z,()=>{
 const [poly,lvl]=data.water[i]
 if(i===3&&data.marshPools){
   ducks(data.marshPools[0],lvl,2,true)
   ducks(data.marshPools[1],lvl,1,true)
 }else ducks(poly,lvl,n,false,i===0&&typeof ZooLagoon!=='undefined'?ZooLagoon.swim:null)
}])
// Butterflies over the plantings: a few monarchs, painted ladies and cabbage whites, all common in San Diego gardens,
// flutter near you in the bouncy, wandering flight butterflies have (wings beating about 8-10 times a second, the body
// bobbing with each beat), land on a plant for a few seconds with the wings slowly opening and closing, then flutter
// on. Guesses: which kinds, how many, timing.
let fliesMade=false
function butterflyModel(kind){const [fill,edge,span]={monarch:['#e07a1f','#1a1a1a',.10],lady:['#e39a52','#3a2a20',.062],white:['#f3f1e6','#53534e',.052]}[kind],g=group(scene)
 const b=limb(g,0,0,0,q=>{B(q,'#222',0,0,0,.003,.003,.016);for(const s of [-1,1])L(q,edge,[0,0,.014],[s*.007,.003,.026],.00055)})
 g.userData.wings=[-1,1].map(s=>limb(b,0,0,0,l=>{
   const fore=(c,w,h)=>B(l,c,s*.024,0,.01,w,h,.016,round).rotation.y=-s*.45
   if(kind!=='white'){fore(edge,.028,.001);B(l,edge,s*.018,0,-.012,.017,.001,.015)}
   fore(fill,kind==='white'?.028:.025,.0016);B(l,fill,s*.018,0,-.012,.015,.0016,.013,round)
   B(l,edge,s*.042,0,.019,.006,.0018,.006)
   if(kind!=='white')for(const z of [.016,.021])B(l,'#faf6ef',s*.043,0,z,.0014,.002,.0014)
   if(kind==='lady')for(let i=0;i<4;i++)B(l,edge,s*(.012+i*.005),0,-.021+.001*i,.002,.0018,.002)
   if(kind==='white')B(l,'#353638',s*.029,0,.009,.003,.0019,.003)
   if(kind==='monarch')for(const z of [-.021,-.009,.009,.023])L(l,edge,[s*.001,.001,0],[s*(z<0?.03:.043),.001,z],.0008)}))
 // The tongue: a coil under the face, and the same tongue held out as a bent straw.
 g.userData.coil=limb(b,0,-.0015,.0185,q=>add(q,new T.TorusGeometry(.0017,.00045,5,12),'#241a14',0,0,0,1,1,1).rotation.y=Math.PI/2)
 g.userData.straw=limb(b,0,-.001,.017,q=>{L(q,'#241a14',[0,0,0],[0,-.003,.0075],.0005);L(q,'#241a14',[0,-.003,.0075],[0,-.0165,.0085],.0004)})
 g.userData.coil.visible=g.userData.straw.visible=false
 g.scale.setScalar(span/.10);g.userData.b=b;
 g.userData.species='butterfly'
 return g}
// Butterflies feed at the firespike in Fern Canyon. A flower is a tube 4 cm out and 3 cm up from its spike. The butterfly
// stands along it, head at the open end, uncurls its tongue into the flower, then flits to the next. Elsewhere they settle
// on open ground. Sources and guesses are in habitats/wild-butterflies.md.
function flySeat(f,size){
 const tilt=Math.atan2(.028,.04),back=.0488*f[4]-.024*size,up=.0065+.0035*size,c=Math.cos(tilt)*back-Math.sin(tilt)*up,x=Math.cos(f[3]),z=Math.sin(f[3])
 return {f,at:[f[0]+x*c,f[1]+Math.sin(tilt)*back+Math.cos(tilt)*up,f[2]+z*c],yaw:Math.atan2(x,z),tilt:-tilt}
}
const FLY_FEEDING=new Set()
function butterflyLife(g,kind){
 let goal=null,rest=0,k=0,ph=Math.random()*9,head=Math.random()*6,v=0,tongue=0
 const u=g.userData,[wl,wr]=u.wings,size=g.scale.x;g.rotation.order='YXZ'
 const wings=o=>{wl.rotation.z=-o;wr.rotation.z=o}
 const spot=c=>{
   const p=g.position,F=typeof FIRESPIKE_FLOWERS==='undefined'?[]:FIRESPIKE_FLOWERS.filter(f=>!FLY_FEEDING.has(f)&&Math.hypot(f[0]-c.x,f[2]-c.z)<25)
   if(goal?.f)FLY_FEEDING.delete(goal.f)
   if(F.length&&Math.random()<(kind==='white'?.45:.8)){
     const near=F.filter(f=>{const d=Math.hypot(f[0]-p.x,f[1]-p.y,f[2]-p.z);return d>.12&&d<1.6}),f=pickFly(near.length&&Math.random()<.75?near:F);FLY_FEEDING.add(f);return flySeat(f,size)}
   for(let i=0;i<30;i++){const x=c.x+(Math.random()-.5)*30,z=c.z+(Math.random()-.5)*30,n=nearest(x,z)
     if(n.d>1.5&&n.d<5&&!data.water.some(w=>inside(x,z,w[0])))return {at:[x,H(x,z)+.005,z],yaw:null,tilt:0}}
   return null}
 return (A,t,dt)=>{const c=lifeCam.position,p=g.position,step=(a,b)=>Math.min(1,Math.max(0,a/b))
   if(!goal||Math.hypot(p.x-c.x,p.z-c.z)>40){goal=spot(c);if(!goal)return;const [x,y,z]=goal.at;p.set(x+(Math.random()-.5)*6,y+1.5,z+(Math.random()-.5)*6);rest=0;v=.5;return}
   const [x,y,z]=goal.at
   if(rest>0){
     // The wings open and close slowly over the back.
     rest-=dt;k+=dt;const o=.75-.62*Math.cos(k*1.15)*Math.min(1,k);wings(o+(goal.f?.1:0))
     const out=goal.f?step(k-.7,1.1)*step(rest-.5,.8):0;tongue+=(out-tongue)*Math.min(1,dt*8);u.straw.visible=tongue>.03;u.straw.scale.set(1,Math.max(.03,tongue),Math.max(.03,tongue));u.coil.visible=!u.straw.visible
     u.feeding=goal.f&&tongue>.9?1:0
     if(rest<=0){u.straw.visible=u.coil.visible=false;u.feeding=0;tongue=0;v=.1;goal=spot(c)||goal}
     return}
   ph+=dt*9*Math.PI*2;const beat=Math.sin(ph);wings(1.1*beat)
   const dx=x-p.x,dy=y-p.y,dz=z-p.z,flat=Math.hypot(dx,dz),d=Math.hypot(flat,dy),close=step(.9-d,.8)
   // Wander on the way there. Close to the perch, slow down and settle straight onto it.
   head+=wrapA(Math.atan2(dx,dz)-head)*Math.min(1,dt*(1.2+10*close))+(Math.random()-.5)*dt*6*(1-close)
   const want=Math.min(.9+.5*Math.sin(t*.7+A.seed),.12+d*1.3);v+=(want-v)*Math.min(1,dt*2.5)
   const free=1-close,gy=H(p.x,p.z),high=Math.max(gy+.7,y+.25)+.6*(.5+.5*Math.sin(t*.4+A.seed)),m=Math.min(d,v*dt)
   if(d<.008){p.set(x,y,z);rest=goal.f?7+Math.random()*11:4+Math.random()*7;k=0;u.coil.visible=!!goal.f;if(goal.yaw!==null)g.rotation.y=goal.yaw;return}
   p.x+=(Math.sin(head)*v*dt)*free+dx/d*m*close;p.z+=(Math.cos(head)*v*dt)*free+dz/d*m*close
   p.y+=(Math.max(-1.1,Math.min(1.1,(high*step(flat,2)+(y+.12)*(1-step(flat,2))-p.y)*1.6))+.75*Math.cos(ph))*dt*free+(dy/d*m+.12*Math.cos(ph)*dt*step(d,.15))*close
   const line=step(.35-d,.3)*(goal.yaw===null?0:1);g.rotation.y+=wrapA((line?head+wrapA(goal.yaw-head)*line:head)-g.rotation.y)*Math.min(1,dt*14);g.rotation.x+=(goal.tilt*step(.3-d,.28)-g.rotation.x)*Math.min(1,dt*10)
 }
}
const pickFly=F=>F[Math.floor(Math.random()*F.length)]
// Soft shade on the ground under every animal near the visitor, so it stands on the ground instead of seeming to float.
// The hoofed herds have their own (yardContacts in visuals.js). One mesh for all: each animal owns a small grid that lies
// on the terrain. The shade follows the body's real outline, darkens as the body nears the ground and fades as it climbs,
// flies or swims. Notes are in habitats/animal-shade.md.
const SHADES=64,SHADE_N=6
function makeShades(){
 const n=SHADE_N,each=n*n,at=new Float32Array(SHADES*each*3),spot=new Float32Array(SHADES*each*3),index=[]
 for(let k=0;k<SHADES;k++)for(let j=0;j<n;j++)for(let i=0;i<n;i++){
   const v=k*each+j*n+i;spot[v*3]=i/(n-1)*2-1;spot[v*3+1]=j/(n-1)*2-1
   if(i<n-1&&j<n-1)index.push(v,v+n,v+1,v+1,v+n,v+n+1)}
 const geo=new T.BufferGeometry(),pos=new T.BufferAttribute(at,3),sp=new T.BufferAttribute(spot,3)
 geo.setAttribute('position',pos);geo.setAttribute('spot',sp);geo.setIndex(index);geo.setDrawRange(0,0)
 const mesh=new T.Mesh(geo,new T.ShaderMaterial({transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2,
   vertexShader:'attribute vec3 spot;varying vec3 p;void main(){p=spot;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
   fragmentShader:'varying vec3 p;void main(){float f=max(0.,1.-dot(p.xy,p.xy));gl_FragColor=vec4(.05,.043,.035,p.z*f*f*(1.6-.6*f));}'}))
 mesh.name='Animal shade';mesh.raycast=()=>{};mesh.frustumCulled=false;mesh.castShadow=mesh.receiveShadow=false;scene.add(mesh)
 const slots=[],c=new V(),X=new V(),Y=new V(),Z=new V()
 // The body's box in its own frame, measured once.
 const solid=g=>{const u=g.userData;if(u.shadeBox!==undefined)return u.shadeBox
   let best=null,size=0;const from=u.body||g
   from.traverse(m=>{if(!m.isMesh||m.userData.o!==undefined)return;m.geometry.boundingBox||m.geometry.computeBoundingBox();const b=m.geometry.boundingBox,v=(b.max.x-b.min.x)*(b.max.y-b.min.y)*(b.max.z-b.min.z);if(v>size){size=v;best={m,c:b.getCenter(new V()),h:b.getSize(new V()).multiplyScalar(.5)}}})
   return u.shadeBox=best}
 const brain=()=>{
   if(!lifeCam)return
   let k=0;const eye=lifeCam.position
   for(const a of ACTORS){
     const g=a.g,u=g.userData;if(!g.visible||!u.species||u.kind==='soemmerring'||u.legs?.[0]?.userData.hoof)continue
     const d=Math.hypot(g.position.x-eye.x,g.position.z-eye.z);if(d>50)continue
     const b=solid(g);if(!b)continue
     // Last frame's matrices are close enough, and free.
     const M=b.m.matrixWorld;if(M.elements[15]!==1||(!M.elements[12]&&!M.elements[14]))continue
     c.copy(b.c).applyMatrix4(M);M.extractBasis(X,Y,Z);X.multiplyScalar(b.h.x);Y.multiplyScalar(b.h.y);Z.multiplyScalar(b.h.z)
     // Outline of the ellipsoid that fills the box, across and along the way the animal faces.
     const yaw=g.rotation.y,cs=Math.cos(yaw),sn=Math.sin(yaw),across=q=>q.x*cs-q.z*sn,along=q=>q.x*sn+q.z*cs
     const w=Math.hypot(across(X),across(Y),across(Z)),l=Math.hypot(along(X),along(Y),along(Z)),tall=Math.hypot(X.y,Y.y,Z.y),r=Math.sqrt(w*l)
     const floor=yardGround(c.x,c.z),gap=Math.max(0,c.y-tall-floor)
     if(gap>3*r||c.y+tall<floor)continue
     const dark=.8*Math.exp(-.6*gap/r)*Math.min(1,(3*r-gap)/r)*Math.min(1,(50-d)/12);if(dark<.02)continue
     const W=w*1.75+.15*gap,L=l*1.42+.15*gap,s=slots[k]||(slots[k]={x:1e9,z:0,yaw:0,W:0,L:0}),o=k*each
     // Lay the grid on the ground again only when the animal has moved.
     if(Math.abs(s.x-c.x)+Math.abs(s.z-c.z)>.004||Math.abs(s.yaw-yaw)>.004||Math.abs(s.W-W)+Math.abs(s.L-L)>.006){
       s.x=c.x;s.z=c.z;s.yaw=yaw;s.W=W;s.L=L
       for(let v=0;v<each;v++){const i=(o+v)*3,p=spot[i]*W,q=spot[i+1]*L,x=c.x+p*cs+q*sn,z=c.z-p*sn+q*cs;at[i]=x;at[i+1]=yardGround(x,z)+.012;at[i+2]=z}
       pos.needsUpdate=true}
     if(Math.abs((s.dark??-1)-dark)>.004){s.dark=dark;for(let v=0;v<each;v++)spot[(o+v)*3+2]=dark;sp.needsUpdate=true}
     if(++k>=SHADES)break
   }
   geo.setDrawRange(0,k*(n-1)*(n-1)*6);mesh.visible=k>0
 }
 const holder=new T.Group();holder.userData.shades=()=>mesh;scene.add(holder)
 ACTORS.add({g:holder,brain,seed:0,always:true,far:1e9})
 return {mesh,brain}
}
function makeFlies(){
 if(!cpu)makeShades()
 for(const kind of ['monarch','lady','white','white','monarch']){const a=actor(()=>butterflyModel(kind),g=>butterflyLife(g,kind));a.always=true;a.far=30}}
// Western fence lizards, the little blue-bellied lizards found all over San Diego: a few bask on the ground beside the
// paths near you, belly flat, now and then doing their famous push-up display (the front legs straighten and bend,
// bobbing the body two or three times), turning the head in jerks, and dashing off in a quick, wriggling sprint of a
// metre or two (about 2.5 m/s) before freezing again. Guesses: how many, timing; modelled at about 18 cm including the tail.
let lizardsMade=false
function lizardModel(){const g=group(scene),b=limb(g,0,0,0,q=>{
   B(q,'#6d6152',0,.013,0,.015,.011,.037,round);B(q,'#3c4f6b',0,.009,0,.014,.007,.032)
   B(q,'#6d6152',0,.018,.039,.012,.01,.018,round)
   for(const s of [-1,1]){B(q,'#252218',s*.01,.022,.044,.0027)
     for(let i=-2;i<=2;i++)L(q,'#433a34',[0,.023,i*.009],[s*.012,.018,i*.009-.004],.0016)}
   B(q,'#857459',0,.015,.05,.009,.006,.01)})
 g.userData.tail=limb(b,0,.013,-.021,p=>L(p,'#5c5245',[0,0,0],[0,-.011,-.102],.009,cone))
 g.userData.legs=[[-1,1],[1,1],[-1,-1],[1,-1]].map(([s,d])=>limb(b,s*.009,.013,d*.021,l=>{
   const elbow=[s*.013,-.003,-d*.009],foot=[s*.018,-.011,d*.005]
   L(l,'#5c5245',[0,0,0],elbow,.004);L(l,'#726355',elbow,foot,.003)
   for(let i=-2;i<=2;i++)L(l,'#584938',foot,[s*(.026+i*.001),-.012,d*.005+i*.003],.0008)}))
 g.userData.b=b;
 g.userData.species='lizard'
 return g}
function makeLizards(){for(let k=0;k<4;k++){const a=actor(lizardModel,g=>{let wait=0,dash=0,push=0,goal=null
   const spot=c=>{for(let i=0;i<30;i++){const x=c.x+(Math.random()-.5)*24,z=c.z+(Math.random()-.5)*24,n=nearest(x,z);if(n.d>1.4&&n.d<3)return [x,z]}return null}
   return (A,t,dt)=>{const c=lifeCam.position,p=g.position,u=g.userData
     if(!goal||Math.hypot(p.x-c.x,p.z-c.z)>30){const s=spot(c);if(!s)return;p.set(s[0],H(s[0],s[1]),s[1]);g.rotation.y=Math.random()*6.3;goal=s;wait=3+Math.random()*8;return}
     u.b.position.y=0;u.b.rotation.x=0;u.tail.rotation.y=0
     for(const l of u.legs)l.scale.y=1
     u.tail.rotation.x=0
     if(push>0){push-=dt;const k=Math.max(0,Math.sin((2.4-push)*Math.PI*1.6));u.b.position.y=.004*k;u.b.rotation.x=-.14*k
       u.legs.forEach(l=>l.scale.y=1+k*(l.position.z>0?.57:.08));u.tail.rotation.x=.126*k;return}
     if(dash>0){dash-=dt;const v=2.5;p.x+=Math.sin(g.rotation.y)*v*dt;p.z+=Math.cos(g.rotation.y)*v*dt;p.y=H(p.x,p.z);g.rotation.y+=Math.sin(t*40)*.03
       u.tail.rotation.y=.26*Math.sin(t*40-.8);u.legs.forEach((l,i)=>l.rotation.y=.8*Math.sin(t*40+(i===0||i===3?0:Math.PI)));if(dash<=0)for(const l of u.legs)l.rotation.y=0;return}
     wait-=dt;if(wait>0){if(Math.random()<dt*.4)g.rotation.y+=(Math.random()-.5)*.6;return}
     const r=Math.random();if(r<.45){push=2.4}else if(r<.8){g.rotation.y+=(Math.random()-.5)*2.5;if(nearest(p.x+Math.sin(g.rotation.y)*1.5,p.z+Math.cos(g.rotation.y)*1.5).d<1.2)g.rotation.y+=Math.PI;dash=.3+Math.random()*.5}
     wait=3+Math.random()*10}})
   a.always=true;a.far=20}}
let skyMade=false
function skyBird(g,gull){
 const c=gull?'#e8e8e4':'#1a1a1c',w=gull?'#9ea4ae':'#1f1f25',b=limb(g,0,0,0,b=>{
   B(b,c,0,0,0,.082,.081,.208,round)
   B(b,c,0,.034,.205,.063,.067,.078)
   B(b,c,0,0,-.22,.071,.016,.104)
   for(const s of [-1,1]){
     B(b,gull?'#c56045':'#343338',s*.052,.043,.237,.013)
     B(b,'#121113',s*.057,.044,.241,.009)
     L(b,gull?'#da9481':'#181719',[s*.03,-.037,-.117],[s*.047,-.066,-.223],.008)}
   if(gull)B(b,'#c6432f',0,.01,.302,.008)
   L(b,gull?'#e2b83a':'#1a1a1c',[0,.025,.258],[0,.018,.325],.02,cone)})
 b.scale.setScalar(gull?1:.72)
 b.userData.w=[-1,1].map(k=>limb(b,k*.06,.03,0,p=>{
   B(p,w,k*.151,0,.02,.186,.023,.114,round).rotation.y=-k*.21
   B(p,w,k*.413,0,-.006,.191,.017,.079,round).rotation.y=k*.34
   for(let j=-2;j<=2;j++){
     B(p,gull?'#2a2a2a':'#202127',k*(.543-.005*j*j),0,-.052+j*.019,.064,.011,.014).rotation.y=k*(.33-j*.061)
     if(gull)B(p,'#e9ebeb',k*(.598-.005*j*j),0,-.07+j*.019,.011,.008,.009)}}))
 return b
}
function makeSky(){
 const sky=actor(()=>{const g=group(scene,0,0,0,0);g.userData.b=[0,1,2,3,4].map(()=>skyBird(g,false)).concat([0,1].map(()=>skyBird(g,true)));return g},g=>{
   let wait=15+Math.random()*25,on=false,gull=false,dir=0,k=0,ox=0,oz=0,h=30,n=0
   const birds=g.userData.b,offs=birds.map((b,i)=>[(Math.random()-.5)*10,(Math.random()-.5)*4,-i*2.5-Math.random()*3])
   return (a,t,dt)=>{
     if(!on){a.hidden=true;wait-=dt;if(wait>0||!lifeCam)return
       gull=Math.random()<.35;n=gull?2:2+Math.floor(Math.random()*3);dir=Math.random()*6.3;const side=(Math.random()-.5)*60
       ox=lifeCam.position.x-Math.sin(dir)*160+Math.cos(dir)*side;oz=lifeCam.position.z-Math.cos(dir)*160-Math.sin(dir)*side;h=lifeCam.position.y+18+Math.random()*17;k=0;on=true;a.hidden=false
       birds.forEach((b,i)=>b.visible=gull?i>=5:i<n);return}
     const v=gull?9:10;k+=v*dt;g.position.set(ox+Math.sin(dir)*k,h,oz+Math.cos(dir)*k);g.rotation.y=dir
     birds.forEach((b,i)=>{if(!b.visible)return;const o=offs[gull?i-5:i];b.position.set(o[0],o[1]+.3*Math.sin(t*.5+i),o[2])
       const flap=gull?(Math.sin(t*.4+i)>.6?.5*Math.sin(t*15+i):.06):.55*Math.sin(t*22+i*1.3)
       b.userData.w[0].rotation.z=flap;b.userData.w[1].rotation.z=-flap;b.rotation.z=gull?.08*Math.sin(t*.3+i):0})
     if(k>320){on=false;wait=30+Math.random()*60}
   }
 });sky.always=true;sky.far=1e9;sky.hidden=true
}

// Basecamp's black-tailed prairie dogs, once frozen statues by their burrows, now live (SDZWA fact sheet "Black-tailed
// Prairie Dog", updated 2026-01-14). They "sit upright on haunches, sometimes on burrow mounds, to scan for predators",
// turning to look about, or drop forward to nibble at the ground. Now and then a sitting one gives the "jump-yip", "given
// while standing on hindfeet and throwing front legs and head upward": it stretches tall, flings its forepaws and head
// up and back for a moment, and drops back, once or twice. Estimates: how often (about every couple of minutes across the
// colony), the timing, how long they sit or graze; they stay at their burrows (no walking yet).
function prairieDogActor(x,y,z,a){
 const g=group(scene,x,y,z,a),c='#b08a5a',dk='#3b2e22',u=g.userData
 const pale='#ddbb8a'
 u.tail=limb(g,0,.067,-.034,p=>{
   const path=new T.CatmullRomCurve3([new V(0,0,0),new V(0,-.038,-.075),new V(0,-.041,-.123)])
   add(p,new T.TubeGeometry(path,7,.02,7,false),c,0,0,0,1,1,1)
   B(p,dk,0,-.04,-.136,.019,.018,.044).rotation.x=.14
 })
 u.body=limb(g,0,0,0,b=>{
   hoofHide(b,[[.286,0,.027,.034,c],[.226,.014,.061,.065,c],[.148,.009,.074,.081,c],
     [.086,-.008,.081,.079,c],[.026,-.017,.059,.047,c],[.014,-.014,.003,.003,c]])
   B(b,pale,0,.158,.064,.054,.105,.026,round)
 })
 u.head=limb(u.body,0,.263,.014,h=>{
   B(h,c,0,.024,.017,.065,.06,.071,round)
   B(h,pale,0,.011,.069,.043,.029,.039,round)
   B(h,dk,0,.023,.1,.017,.011,.013)
   for(const s of [-1,1]){
     B(h,c,s*.053,.051,-.012,.016,.019,.012)
     B(h,'#211911',s*.049,.041,.057,.012)
     B(h,'#f4ead8',s*.056,.046,.065,.003)
   }
 })
 u.hind=[-1,1].map(side=>limb(g,side*.053,.058,-.008,l=>{
   B(l,c,0,0,0,.046,.055,.06,round)
   B(l,'#694b31',side*.002,-.043,.029,.026,.015,.062)
   for(let i=-1;i<=1;i++)B(l,dk,side*.002+i*.012,-.046,.079,.006,.008,.019)
 }))
 u.arms=group(u.body,0,.206,.048)
 u.hands=[-1,1].map(e=>limb(u.arms,0,0,0,p=>{
   L(p,c,[e*.051,0,0],[e*.056,-.046,.006],.019)
   L(p,c,[e*.056,-.046,.006],[e*.034,-.071,.052],.014)
   B(p,'#67462c',e*.034,-.076,.053,.014,.012,.019)
   for(let i=-1;i<=1;i++)L(p,dk,[e*.034+i*.007,-.078,.061],[e*.032+i*.007,-.09,.076],.003,cone)
 }))
 g.userData.species='prairie dog'
 return g
}
// Match the upper ellipsoid surfaces of ZooCanopies.dunes, including the small
// burrow lips. A greeting can cross two mounds and the low sand between.
const prairieHills=[[210.6,444.6,1.42],[210.3,448.54,1.35],[211.5,447.15,1.06]]
const prairieBurrows=[[209.46,444.37],[211.88,445.54],[208.87,446.81],[210.12,447.75],[211.76,448.74]]
function prairieGround(x,z){
 let y=H(x,z)+.2
 for(const [u,v,r] of prairieHills){
   const q=1-((x-u)/r)**2-((z-v)/(.8*r))**2
   if(q>0)y=Math.max(y,H(u,v)+.5*Math.sqrt(q))
 }
 for(const [u,v] of prairieBurrows){
   const q=1-((x-u)**2+(z-v)**2)/.55**2
   if(q>0)y=Math.max(y,H(u,v)+.35+.25*Math.sqrt(q))
   // The lip stands clear of the sand. Hop up or down it over 15 cm rather than all at once.
   else{const k=1-(Math.hypot(x-u,z-v)-.55)/.15;if(k>0)y+=Math.max(0,H(u,v)+.35-y)*k*k*(3-2*k)}
 }
 return y
}
function prairieFeet(u,distance=0){
 const pitch=u.body.rotation.x
 // Lift the shoulders off the floor when the standing torso turns prone.
 u.body.position.y=Math.max(.018*S(pitch)**2,.118-.206*C(pitch)*u.body.scale.y+.048*S(pitch))
 u.step=(u.step||0)+distance*tau/.19
 for(let i=0;i<2;i++){
   const phase=u.step+i*pi,sw=distance?.36*S(phase):0,foot=u.hind[i]
   foot.rotation.x=-sw
   foot.position.y=.058*C(sw)+Math.max(0,-.094*S(sw),.032*S(sw))
   u.hands[i].rotation.x=sw
 }
}
// Greeting (same fact sheet: "Family group behavior includes grooming, play, and mouth-to-mouth contact (aids recognition
// of individuals in the group)"; photo caption: "Mouth-to-mouth contact between prairie dogs helps family members
// recognize each other"): now and then one scurries over to a neighbour within a few metres, the neighbour turns to meet
// it, and the two crouch nose to nose and press mouths together for a couple of seconds, heads tilted, before the visitor
// scurries home. Estimates: how often (each dog every 1.5-5 minutes or so), the timing, the tilt, scurry speed.
function prairieGreet(me,dt,t){const g=me.g,u=g.userData,p=g.position,G=me.gr,e=Math.min(1,dt*5);G.k+=dt
 const pose=(pt,hx,arm)=>{u.body.rotation.x+=(pt-u.body.rotation.x)*e;u.head.rotation.x+=(hx-u.head.rotation.x)*e;u.arms.rotation.x+=(arm-u.arms.rotation.x)*e;u.body.scale.y=1}
 const walkTo=(X,Z)=>{const dx=X-p.x,dz=Z-p.z,d=Math.hypot(dx,dz);g.rotation.y+=wrapA(Math.atan2(dx,dz)-g.rotation.y)*Math.min(1,dt*8)
   const v=Math.min(d,.65*dt);if(d>1e-3){p.x+=dx/d*v;p.z+=dz/d*v}p.y=prairieGround(p.x,p.z)
   u.body.rotation.x=1.15;u.arms.rotation.x=-.57;prairieFeet(u,v);u.head.rotation.x=-.5;u.head.rotation.y*=.8;return d<.02}
 const o=G.o.g.position
 if(G.ph==='go'){const dx=p.x-o.x,dz=p.z-o.z,d=Math.hypot(dx,dz)||1;
   if(walkTo(o.x+dx/d*.41,o.z+dz/d*.41)||G.k>12){G.ph='kiss';G.k=0;prairieFeet(u);g.rotation.y=Math.atan2(o.x-p.x,o.z-p.z)}return}
 if(G.ph==='kiss'){pose(.5,-.15+.08*Math.sin(t*6),-.5);prairieFeet(u);u.head.rotation.z=.3*Math.min(1,G.k*3);if(G.k>2.4){G.ph='back';G.k=0;u.head.rotation.z=0;G.o.held=Math.min(G.o.held,.6)}return}
 if(G.ph==='back'){if(walkTo(me.home[0],me.home[2])||G.k>12){p.set(...me.home);prairieFeet(u);g.rotation.y=me.a0;me.gr=null;return true}}}
// The Desert Dunes fennec fox, resting in the day as fennecs do (SDZWA fact sheet "Fennec Fox", Behavior & Ecology, updated
// 2026-01-14: "Primarily nocturnal; use dens during the day"; Grooming: "Lick forepaws to groom head, like a cat"). It lies
// on the sand, chin up, breathing; every minute or so it lifts a forepaw, licks it a few times, then wipes it back over
// its head and down behind an ear, two or three strokes, and settles. Its big ears turn now and then, one at a time.
// Estimates: how often and how long it grooms, the strokes, the ear turns (the fact sheet notes exceptional hearing but
// not how the ears move).
// Awake at dusk (same fact sheet, Activity Cycle, read 2026-12-18: "Primarily nocturnal"; "Very active after dusk"; "Also
// active before sunrise"; peak activity 19:00 to 05:00). Once the real San Diego sun is down to about 3 degrees above the
// horizon, the fox gets up and trots about the yard with quick light steps (diagonal legs together), stopping every few
// metres to sniff the sand, head down and ears turning, then trotting on; it keeps clear of the dunes and boulders. When
// the sun is back up it trots home and lies down again. The zoo closes around dusk in winter, so a visitor at closing time
// may just catch it. Estimates: the sun angle it wakes at, speeds, how often it stops, how it avoids the mounds.
function fennecAwake(){const sp=habitatClock().sun;if(sp&&isFinite(sp.alt))return sp.alt<.05;const h=habitatClock().hour;return h>=17||h<7}
// These are also the centres, radii and heights of the visible outcrops.
const FENNEC_BUMPS=[[214.53,450.31,.66,1.19],[214.37,449.53,.66,1.76],
 [216.06,449.19,1.19,3.56],[217.82,449.52,.98,3.26],[219.67,449.43,.86,2.3],
 [221.01,447.41,.8,3.8],[221.56,446.61,.54,2.2],
 // The raised planter and the boulder that steps up to it.
 [219.35,450.6,.75,1.35],[218.62,451.02,.42,.84]]
function fennecClear(x0,z0,x1,z1){
 const n=Math.ceil(Math.hypot(x1-x0,z1-z0)/.16)
 for(let k=0;k<=n;k++){
   const t=k/(n||1),x=x0+(x1-x0)*t,z=z0+(z1-z0)*t
   if(typeof FOX_YARD!=='undefined'&&!insideBy(x,z,FOX_YARD,.68))return false
   for(const [bx,bz,r] of FENNEC_BUMPS)if(Math.hypot(x-bx,z-bz)<r+.25)return false
 }
 return true
}
function fennecRun(g,u,t,dt,home,gy){const p=g.position,F=u.fr||(u.fr={goal:null,wait:1.5,ph:0}),awake=fennecAwake(),e=Math.min(1,dt*4),h=u.head
 const atHome=Math.hypot(p.x-home[0],p.z-home[1])<.01;u.st=u.st||0
 if(!awake&&atHome&&u.st<=0){u.awake=0;return false}
 const want=!awake&&atHome?0:1;u.st=Math.max(0,Math.min(1,u.st+(want?dt/.8:-dt/.8)));const sm=u.st*u.st*(3-2*u.st)
 p.y=gy(p.x,p.z)+.09*sm*g.scale.y;for(const l of u.legs){l.visible=sm>.05;l.scale.y=Math.max(.05,sm)}for(const q of u.paws)q.visible=sm<.5;u.awake=1;u.groom=0
 const legsTo=v=>u.legs.forEach(l=>l.rotation.x+=(v-l.rotation.x)*e)
 if(!want){g.rotation.y+=wrapA(home[2]-g.rotation.y)*e;legsTo(0);h.rotation.x+=(-.05-h.rotation.x)*e;return true}
 if(sm<1){legsTo(0);return true}
 if(!awake&&!F.home){F.home=1;F.goal=null;F.wait=0}if(awake)F.home=0
 let mv=false
 if(F.wait>0){F.wait-=dt;h.rotation.x+=(.5+.05*Math.sin(t*9)-h.rotation.x)*e;h.rotation.y+=(.35*Math.sin(t*.9+F.ph)-h.rotation.y)*e;u.sniffing=1}
 else{u.sniffing=0
   if(!F.goal){if(F.home&&!F.dodge&&fennecClear(p.x,p.z,home[0],home[1]))F.goal=[home[0],home[1]]
     else for(let i=0;i<30&&!F.goal;i++){const an=Math.random()*6.3,r=(F.home?.6:2)+Math.random()*4,x=p.x+Math.cos(an)*r,z=p.z+Math.sin(an)*r;if(fennecClear(p.x,p.z,x,z))F.goal=[x,z]}
     F.dodge=false}
   if(F.goal){const dx=F.goal[0]-p.x,dz=F.goal[1]-p.z,d=Math.hypot(dx,dz)
     const M=u.mate?.position,near=M?Math.hypot(M.x-p.x,M.z-p.z):9
     const room=M&&near<(u.mate.userData.awake===0?.42:.6)
     if(room&&(M.x-p.x)*dx+(M.z-p.z)*dz>0){F.goal=null;F.wait=.4+Math.random();F.dodge=true}
     else if(d<.1){p.x=F.goal[0];p.z=F.goal[1];F.goal=null;F.wait=F.home?0:1.5+Math.random()*4.5;F.ph=Math.random()*6}
     else{
       const want=Math.atan2(dx,dz),off=wrapA(want-g.rotation.y)
       g.rotation.y+=Math.max(-4*dt,Math.min(4*dt,off))
       // Too close to the other fox: turn away first, then step.
       const v=room&&(M.x-p.x)*Math.sin(g.rotation.y)+(M.z-p.z)*Math.cos(g.rotation.y)>0?0:Math.min(d,1.1*dt*Math.max(0,Math.cos(off)))
       const x=p.x+Math.sin(g.rotation.y)*v,z=p.z+Math.cos(g.rotation.y)*v
       // A clear chord does not guarantee clearance on the turning arc.
       if(v>0&&fennecClear(x,z,x,z)){p.x=x;p.z=z;mv=true}
       // Blocked: the same straight line would block again, so go round by another spot first.
       else if(Math.abs(off)<.12){F.goal=null;F.dodge=true}
     }
   }
 }
 if(mv){F.ph+=dt*13;const sw=.55*Math.sin(F.ph);u.legs[0].rotation.x=u.legs[3].rotation.x=sw;u.legs[1].rotation.x=u.legs[2].rotation.x=-sw;h.rotation.x+=(.05-h.rotation.x)*e;h.rotation.y*=1-e}
 else legsTo(0)
 mammalStep(u.legs,mv,.55,.021,.09)
 p.y=gy(p.x,p.z)+.09*sm*g.scale.y
 return true}
function fennecActor(x,y,z,a){const c='#e3cfa3',g=group(scene,x,y,z,a),u=g.userData
   g.scale.setScalar(.65)
   u.body=limb(g,0,0,0,g=>{
   B(g,c,0,.18,0,.112,.11,.22,round);B(g,'#c99f6d',0,.224,-.014,.109,.08,.214,round);B(g,c,0,.196,.155,.087,.105,.099,round)
   u.tail=limb(g,0,.104,-.178,q=>{
     mammalContour(q,c,[[-.368,.018,0,0],[-.327,.006,.045,.045],[-.239,-.017,.067,.069],[-.143,-.018,.071,.071],[-.052,.017,.056,.051],[.059,.048,0,0]],true)
     B(q,'#473427',0,.023,-.356,.038,.037,.061).rotation.x=.42
   })
   for(const e of [-1,1])B(g,c,e*.065,.077,-.112,.051,.077,.081)
   u.head=limb(g,0,.28,.24,h=>{
     B(h,c,0,0,0,.097,.082,.096,round);B(h,'#c99f6d',0,.031,-.014,.09,.058,.09,round);B(h,'#f2e6cc',0,-.024,.072,.056,.034,.069,round)
     B(h,'#2a2420',0,-.014,.139,.017,.011,.011,round)
     for(const e of [-1,1])B(h,'#fff2d5',e*.058,-.016,.065,.044,.028,.03)
     u.eyes=[-1,1].map(e=>limb(h,e*.046,.011,.084,q=>{B(q,'#241b16',0,0,0,.017,.019,.012);B(q,'#fff5de',-e*.002,.005,.011,.004)}))
   })
   u.ears=[-1,1].map(e=>{
     const ear=limb(u.head,e*.054,.049,0,q=>{
       mammalContour(q,c,[[.226,-.02,0,0],[.2,-.014,.041,.011],[.143,-.009,.068,.018],[.067,0,.068,.025],[.012,0,.042,.031],[-.02,0,0,0]])
       mammalContour(q,'#ca977a',[[.201,0,0,0],[.138,.011,.046,.008],[.071,.021,.05,.007],[.025,.03,.016,.003],[.017,.03,0,0]])
     });ear.rotation.z=-e*.68;return ear
   })
   })
   // Hind feet, seen when it sits up on its haunches.
   u.hind=[-1,1].map(e=>limb(g,e*.07,.022,-.02,q=>B(q,'#f2e6cc',0,0,0,.027,.022,.066)));for(const q of u.hind)q.visible=false
   u.paws=[-1,1].map(e=>limb(g,e*.06,.1,.14,q=>{L(q,c,[0,0,0],[0,-.063,.105],.024);B(q,'#f2e6cc',0,-.077,.105,.032,.023,.046)}));for(const q of u.paws)q.rotation.order='ZXY'
   u.legs=[[-.053,.118],[.053,.118],[-.053,-.11],[.053,-.11]].map(([lx,lz])=>limb(g,lx,.16,lz,q=>smallPaw(q,c,.25,lz<0?.046:.037,lz<0)));for(const l of u.legs)l.visible=false
   g.userData.species='fennec fox'
   return g}
// Sit up on the haunches: the body tips back about the hips, the forelegs stand straight and the tail lies on the ground.
function fennecSit(g,s){const u=g.userData,b=u.body,a=-.55*s,c=Math.cos(a),n=Math.sin(a)
 b.rotation.x=a;b.position.set(0,.1-.1*c-.12*n,-.12-.1*n+.12*c)
 u.tail.rotation.x=-a;u.tail.rotation.y=.75*s
 for(const q of u.hind)q.visible=s>.35
 if(s>0){for(const q of u.paws)q.visible=s<.35
   for(const l of u.legs.slice(0,2)){const y=.1+.06*c-.238*n,z=-.12+.06*n+.238*c;l.visible=s>.35;l.position.y=y;l.position.z=z;l.scale.y=y/.25;l.rotation.x=0}}
 else for(const l of u.legs.slice(0,2))l.position.z=.118}
// The second brother keeps watch from the raised planter by day: he sits up and looks about, shuts his eyes with his nose
// lifted to the sun, or lies down. At dusk he hops down by the boulder to trot about, and he climbs back in the morning.
// Sources and guesses are in habitats/fennec-fox.md.
function fennecBrother(first){
 const [px,pz,,ph]=FENNEC_BUMPS[7],[sx,sz,,sh]=FENNEC_BUMPS[8],top=H(px,pz)-.25+ph,step=H(sx,sz)-.25+sh,sand='#d8c08e',down=[218.75,451.78]
 B(scene,sand,px,top-.02,pz,.55,.13,.46,round);B(scene,'#c2a376',sx,step-.03,sz,.3,.08,.25,round)
 for(const [x,z,r] of [[-.33,-.2,.13],[.36,-.16,.1],[-.42,.05,.08]])B(scene,'#b98f63',px+x,top+.07,pz+z,r,r*.8,r*.85,round)
 for(let i=0;i<22;i++){const a=i*2.4,k=i%3?-.24:.3,x=px+k+.03*Math.cos(a),z=pz-.27+.03*Math.sin(a),r=.1+.12*(i%4)/3,h=.24+.13*(i%5)/4;L(scene,i%2?'#a7a86a':'#8f9a5c',[x,top+.04,z],[x+r*Math.cos(a),top+h,z+r*.8*Math.sin(a)],.006,cone)}
 const stops=[[px,top+.1,pz],[sx,step+.045,sz],[down[0],H(...down)+.2,down[1]]],face=.75
 return actor(()=>fennecActor(px,top+.1,pz,face),g=>{const u=g.userData,p=g.position,h=u.head,gy=(X,Z)=>H(X,Z)+.2,rnd=(a,b)=>a+Math.random()*(b-a),sm=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)}
   if(first){u.mate=first.g;first.g.userData.mate=g}
   let mode='watch',left=rnd(6,12),sit=1,shut=0,look=0,lookT=0,nl=1,at=0,to=0,k=0,ear=[0,0],earT=[0,0],en=2;u.st=0
   if(fennecAwake()){mode='run';sit=0;u.st=1;at=2;p.set(...stops[2])}
   const stand=v=>{u.st=v;const s=sm(v);p.y=stops[at][1]+.09*s*g.scale.y;for(const l of u.legs){l.visible=s>.05;l.scale.y=Math.max(.05,s)}for(const q of u.paws)q.visible=s<.5;mammalStep(u.legs,false,.55,.021,.09)}
   fennecSit(g,sit)
   return (A,t,dt)=>{const e=Math.min(1,dt*3)
     en-=dt;if(en<=0){en=rnd(1.5,5);const i=Math.random()<.5?0:1;earT[i]=(i?1:-1)*rnd(-.2,.5)}
     for(let i=0;i<2;i++){ear[i]+=((mode==='bask'?(i?.35:-.35):earT[i])-ear[i])*Math.min(1,dt*6);u.ears[i].rotation.y=ear[i]}
     const lid=mode==='bask'?.92:Math.sin(t*.9+A.seed)>.995?1:0;shut+=(lid-shut)*Math.min(1,dt*(mode==='bask'?2:20));for(const q of u.eyes)q.scale.y=1-.9*shut
     u.perch=mode
     if(mode==='run'){if(!fennecRun(g,u,t,dt,[...down,2.6],gy)){mode='hop';to=0;k=-.7}return}
     if(mode==='hop'){
       // Stand, turn, crouch, then spring in an arc from stop to stop.
       h.rotation.x+=((k<0?.25:0)-h.rotation.x)*e;h.rotation.y*=1-e;k+=dt
       if(at===to){mode=to?'run':'watch';left=rnd(8,16);nl=1;return}
       if(u.st<1){stand(Math.min(1,u.st+dt/.5));k=-.7;return}
       const n=at+Math.sign(to-at),a=stops[at],b=stops[n],off=wrapA(Math.atan2(b[0]-a[0],b[2]-a[2])-g.rotation.y)
       if(k<0){g.rotation.y+=Math.max(-5*dt,Math.min(5*dt,off));if(Math.abs(off)>.05)k=-.35;p.y=a[1]+.09*g.scale.y*(1-.45*sm(1-Math.abs(k+.12)/.12));return}
       const q=Math.min(1,k/.5),lift=.14+Math.max(0,b[1]-a[1])*.25
       p.set(a[0]+(b[0]-a[0])*q,a[1]+(b[1]-a[1])*q+4*lift*q*(1-q)+.09*g.scale.y,a[2]+(b[2]-a[2])*q);const w=Math.sin(Math.PI*q);u.legs.forEach((l,i)=>l.rotation.x=(i<2?-.7:.7)*w)
       if(q>=1){at=n;k=-.6;u.legs.forEach(l=>l.rotation.x=0)}
       return}
     if(fennecAwake()){sit=Math.max(0,sit-dt/.8);fennecSit(g,sm(sit));if(!sit){mode='hop';to=2;k=-.7}return}
     if(u.st>0){stand(Math.max(0,u.st-dt/.5))}
     const off=wrapA(face-g.rotation.y);g.rotation.y+=Math.max(-3*dt,Math.min(3*dt,off))
     left-=dt;if(left<=0){const r=Math.random();mode=mode==='watch'?(r<.7?'bask':'lie'):'watch';left=mode==='watch'?rnd(12,25):mode==='bask'?rnd(14,28):rnd(20,40)}
     if(u.st<=0){sit=Math.max(0,Math.min(1,sit+(mode==='lie'?-dt/1.1:dt/1.1)));fennecSit(g,sm(sit))}
     nl-=dt;if(nl<=0){nl=rnd(1.5,5);lookT=rnd(-1,1)}
     const sp=habitatClock().sun,sun=sp&&isFinite(sp.alt)?Math.atan2(Math.sin(sp.az),-Math.cos(sp.az)):0
     look+=((mode==='bask'?Math.max(-1,Math.min(1,wrapA(sun-face))):lookT)-look)*Math.min(1,dt*(mode==='bask'?1.2:5))
     h.rotation.y=look;h.rotation.x+=(.55*sm(sit)+(mode==='bask'?-.3+.02*Math.sin(t*1.9):.08)-h.rotation.x)*e
     u.body.scale.x=1+.025*Math.sin(t*2.4)}})}
// Digging: up on its feet, chest low and nose in the hollow, the forepaws go in turn and fling sand out behind. It stops to
// listen, digs again, then turns round and lies down where it dug. Sources and guesses are in habitats/fennec-fox.md.
const FENNEC_DIG=1.45
function fennecSand(g){const n=130,at=new Float32Array(n*3).fill(-9),v=[],geo=new T.BufferGeometry();geo.setAttribute('position',new T.BufferAttribute(at,3))
 const m=new T.Points(geo,new T.PointsMaterial({color:'#e6cc96',size:.032}));m.frustumCulled=false;g.add(m);let i=0,due=0
 return {step(dt,on){if(on)for(due+=dt*110;due>=1;due--){i=(i+1)%n;at[i*3]=(Math.random()-.5)*.12;at[i*3+1]=-.07;at[i*3+2]=.02;v[i]=[(Math.random()-.5)*1.1,1.3+Math.random()*1.5,-1.4-Math.random()*1.9]}
     for(let k=0;k<n;k++){const q=v[k];if(!q)continue;q[1]-=15*dt;for(let j=0;j<3;j++)at[k*3+j]+=q[j]*dt;if(at[k*3+1]<-.085){at[k*3+1]=-.085;q[0]=q[2]=0;q[1]=0;q[3]=(q[3]||0)+dt;if(q[3]>2.5){at[k*3+1]=-9;v[k]=null}}}
     geo.attributes.position.needsUpdate=true},
   free(){g.remove(m);geo.dispose();m.material.dispose()}}}
// The scrape itself: darker, damper sand with loose sand banked round the far side.
function fennecHollow(x,z,a){const d=a+FENNEC_DIG,s=Math.sin(d),c=Math.cos(d),at=(f,r)=>[x+s*f+c*r,z+c*f-s*r],put=(col,f,r,w,h,l)=>{const [X,Z]=at(f,r),m=B(scene,col,X,H(X,Z)+.2,Z,w,h,l,round);m.rotation.y=d}
 put('#b0905c',.13,0,.115,.012,.15);put('#94764a',.14,0,.075,.017,.1)
 // Low, overlapping crumbs of sand: a bank round the far side and a spread fan behind.
 for(let i=0;i<15;i++){const b=(i-7)*.23,w=.035+.012*(i*7%3);put(i%3?'#c9b07c':'#bfa470',.13+.17*Math.cos(b),.145*Math.sin(b),w,.007+.004*(i*5%3),w*.9)}
 for(let i=0;i<26;i++){const q=.2+.42*((i*7%26)/26),b=((i*11%26)/26-.5)*.9,w=.03+.016*(i%3);put(i%3?'#cbb27e':'#c1a672',-q*Math.cos(b),q*Math.sin(b),w,.006+.003*(i%2),w*1.2)}}
function fennecDig(g,t,dt,home,gy){const u=g.userData,D=u.dig,p=g.position,h=u.head,b=u.body,e=Math.min(1,dt*6),sm=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)}
 D.k+=dt;const stop=D.quit||fennecAwake()
 const turn=to=>{const off=wrapA(to-g.rotation.y);g.rotation.y+=Math.max(-2.2*dt,Math.min(2.2*dt,off));return Math.abs(off)>.01}
 let low=0,digging=false,step=false
 if(D.at==='up'){u.st=Math.min(1,u.st+dt/.7);if(u.st>=1&&!(step=turn(home[2]+FENNEC_DIG))){D.at='dig';D.k=0;D.for=2.2+Math.random()*1.6}if(stop)D.at='down'}
 else if(D.at==='dig'){low=1;digging=D.k>.45;if(D.k>D.for||stop){D.at='listen';D.k=0;D.for=1.1+Math.random()*1.3;D.n--}}
 else if(D.at==='listen'){low=.25;if(D.k>D.for||stop){D.at=D.n>0&&!stop?'dig':'down';D.k=0;D.for=2.2+Math.random()*1.6}}
 else if(!(D.low>.01)&&!(step=turn(stop?g.rotation.y:home[2]))){if(stop)u.st=1;else u.st=Math.max(0,u.st-dt/.8)}
 D.low=(D.low||0)+(low-(D.low||0))*Math.min(1,dt*5);if(D.low<.01&&!low)D.low=0
 const s=sm(u.st),a=.4*D.low,c=Math.cos(a),n=Math.sin(a),w=D.w=(D.w||0)+((digging?1:0)-(D.w||0))*Math.min(1,dt*9);D.ph=(D.ph||0)+dt*27
 p.y=gy(p.x,p.z)+.09*s*g.scale.y;for(const l of u.legs){l.visible=s>.05;l.scale.y=Math.max(.05,s)}for(const q of u.paws)q.visible=s<.5
 const gait=step?.35*Math.sin(t*13):0;for(const [i,l] of u.legs.entries())if(i>1)l.rotation.z=(i-2.5)*.5*D.low
 u.legs.forEach((l,i)=>l.rotation.x+=((i===0||i===3?gait:-gait)-l.rotation.x)*Math.min(1,dt*14));mammalStep(u.legs,step,.35,.018,.09)
 b.rotation.x=a;b.position.set(0,.1-.1*c-.12*n,-.12-.1*n+.12*c)
 if(D.low>0)u.legs.slice(0,2).forEach((l,i)=>{l.position.y+=(.1+.06*c-.238*n-.16)*D.low;l.position.z=.118+(.06*n+.238*c-.238)*D.low;l.rotation.x=(-.45+.62*Math.sin(D.ph+i*Math.PI))*w+l.rotation.x*(1-w)})
 else for(const l of u.legs.slice(0,2))l.position.z=.118
 u.tail.rotation.x=-.25*D.low;const up=D.at==='listen'
 h.rotation.x+=((up?-.3:low?.42+.05*Math.sin(D.ph)*w:.05)-h.rotation.x)*e;h.rotation.y+=((up?.5*Math.sin(D.k*2.2+D.n):0)-h.rotation.y)*e
 if(digging&&!D.sand)D.sand=fennecSand(g);D.sand?.step(dt,digging)
 if(D.at==='down'&&(stop?!D.low:u.st<=0)){D.sand?.free();u.dig=null;b.rotation.x=0;b.position.set(0,0,0);u.tail.rotation.x=0}
}
function fennecFox(x,z,a,floor=0){
 return actor(()=>fennecActor(x,H(x,z)+floor,z,a),
  g=>{const u=g.userData,h=u.head,home=[g.position.x,g.position.z,g.rotation.y],y0=g.position.y-H(x,z),gy=(X,Z)=>H(X,Z)+y0;let dig=12+Math.random()*25,gn=20+Math.random()*40,gt=-1,side=1,ear=[0,0],earT=[0,0],en=2
   return (A,t,dt)=>{const e=Math.min(1,dt*3)
     en-=dt;if(en<=0){en=2+Math.random()*5;const i=Math.random()<.5?0:1;earT[i]=(i?1:-1)*(Math.random()*.7-.2)}
     for(let i=0;i<2;i++){ear[i]+=(earT[i]-ear[i])*Math.min(1,dt*6);u.ears[i].rotation.y=ear[i]}
     if(u.dig){fennecDig(g,t,dt,home,gy);return}
     dig-=dt;if(dig<=0&&gt<0&&!u.awake){dig=50+Math.random()*60;gn=Math.max(gn,12);u.dig={at:'up',k:0,n:3+Math.floor(Math.random()*3)}}
     if(fennecRun(g,u,t,dt,home,gy)){if(gt>=0){gt=-1;gn=30+Math.random()*40;for(const p of u.paws){p.rotation.x=0;p.rotation.z=0}h.rotation.z=0}return}
     h.scale.y=1+.03*Math.sin(t*2.4)
     if(gt<0){gn-=dt;h.rotation.x+=(-.05-h.rotation.x)*e;h.rotation.y+=(.25*Math.sin(t*.13)-h.rotation.y)*e;h.rotation.z*=1-e
       for(const p of u.paws){p.rotation.x*=1-e;p.rotation.z*=1-e}
       if(gn<=0){gt=0;side=Math.random()<.5?0:1;u.groom=1}return}
     gt+=dt;const P=u.paws[side],sd=side?1:-1,ramp=Math.min(1,gt/.8)
     if(gt<5){P.rotation.x+=(-.9-P.rotation.x)*e;h.rotation.x+=(.7+.08*Math.sin(t*14)*ramp-h.rotation.x)*e;h.rotation.y+=(sd*.3-h.rotation.y)*e}
     else if(gt<9.5){const w=(gt-5)%1.5/1.5,up=Math.sin(Math.PI*w);P.rotation.x=-.9-.7*up;P.rotation.z=-sd*.6*up;h.rotation.x+=(.55+.2*up-h.rotation.x)*e;h.rotation.z+=(-sd*.25*up-h.rotation.z)*e;h.rotation.y+=(sd*.2-h.rotation.y)*e}
     else{P.rotation.x*=1-e;P.rotation.z*=1-e;h.rotation.z*=1-e;if(gt>11){gt=-1;gn=45+Math.random()*60;u.groom=0}}}})}
// Two rivals have it out: they face off with tails flared, charge at each other, and one chases the other round the open
// sand between the mounds. Sources and guesses are in habitats/prairie-dog.md. The loop keeps clear of every burrow.
const PRAIRIE_LOOP=[210.55,446.1,.72,1]
function prairieRow(me,dt,t){
 const R=me.row,i=R.who.indexOf(me),o=R.who[1-i],g=me.g,u=g.userData,p=g.position,q=o.g.position,e=Math.min(1,dt*9),[cx,cz,rx,rz]=PRAIRIE_LOOP
 const pose=(pitch,hx,arm)=>{u.body.rotation.x+=(pitch-u.body.rotation.x)*e;u.head.rotation.x+=(hx-u.head.rotation.x)*e;u.head.rotation.y*=1-e;u.head.rotation.z*=1-e;u.arms.rotation.x+=(arm-u.arms.rotation.x)*e;u.body.scale.y=1}
 const tail=(up,flare)=>{u.tail.rotation.x+=(up-u.tail.rotation.x)*e;const k=1+(u.flare=(u.flare||0)+(flare-(u.flare||0))*e);u.tail.scale.set(k,1+(k-1)*.7,1)}
 const face=(X,Z,w=7)=>{const off=wrapA(Math.atan2(X-p.x,Z-p.z)-g.rotation.y);g.rotation.y+=Math.max(-w*dt,Math.min(w*dt,off));return Math.abs(off)}
 const at=(x,z,run)=>{const d=Math.hypot(x-p.x,z-p.z);p.x=x;p.z=z;p.y=prairieGround(x,z);prairieFeet(u,run?d*.55:0);return d}
 const go=(X,Z,v)=>{const d=Math.hypot(X-p.x,Z-p.z);if(d<.015){prairieFeet(u);return true}
   const off=face(X,Z),m=Math.min(d,v*dt*Math.max(0,Math.cos(Math.min(1.5,off))));pose(1.15,-.5,-.57);tail(.15,0);at(p.x+(X-p.x)/d*m,p.z+(Z-p.z)/d*m,true);return false}
 const loop=f=>[cx+rx*Math.sin(f),cz+rz*Math.cos(f)]
 if(i===0)R.k+=dt
 const spot=R.spots[i]
 if(R.ph==='come'){if(go(spot[0],spot[1],.9)){pose(1.1,-.55,-.57);tail(.8,.9);if(face(q.x,q.z)<.1)R.ready[i]=true}
   if(i&&(R.ready[0]&&R.ready[1]||R.k>12)){R.ph='stare';R.k=0}return}
 if(R.ph==='stare'||R.ph==='charge'){
   // They hold each other's eye, teeth chattering; then each lunges by turns and the other gives a little.
   face(q.x,q.z);pose(1.1,-.55+.05*Math.sin(t*23+i*2),-.57);tail(.95+.16*Math.sin(t*9+i),1)
   let push=0;if(R.ph==='charge'){const w=R.k/.75,n=Math.floor(w),s=Math.sin(Math.PI*(w-n));push=n%2===i?.17*s*s:-.07*s*s}
   const dx=R.spots[1-i][0]-spot[0],dz=R.spots[1-i][1]-spot[1],d=Math.hypot(dx,dz);at(spot[0]+dx/d*push,spot[1]+dz/d*push,true)
   if(i&&R.ph==='stare'&&R.k>R.stare){R.ph='charge';R.k=0}
   else if(i&&R.ph==='charge'&&R.k>=.75*R.lunges){R.ph='chase';R.k=0;R.f=Math.atan2((R.spots[R.loser][0]-cx)/rx,(R.spots[R.loser][1]-cz)/rz);R.run=0}
   return}
 if(R.ph==='chase'){
   let over=false
   if(i===0){const v=1.75*Math.min(1,.35+R.k),df=v*dt/Math.hypot(rx*Math.cos(R.f),rz*Math.sin(R.f));R.f+=df*R.dir;R.run+=df
     const h=R.who[R.loser].home,off=wrapA(Math.atan2((h[0]-cx)/rx,(h[2]-cz)/rz)-R.f)
     over=R.run>R.laps*tau&&Math.abs(off)<.35||R.run>4*tau}
   const lost=i===R.loser,[x,z]=loop(R.f-(lost?0:R.dir*.72)),k=Math.min(1,Math.max(0,(R.k-(lost?0:.2))/.8)),s=k*k*(3-2*k),X=spot[0]+(x-spot[0])*s,Z=spot[1]+(z-spot[1])*s
   if(Math.hypot(X-p.x,Z-p.z)>1e-4)face(X+(X-p.x)*4,Z+(Z-p.z)*4,11)
   pose(1.12+.12*Math.sin(t*26+i),-.5,-.57);tail(lost?.1:.7,lost?.2:1);at(X,Z,true);if(over){R.ph='part';R.k=0}return}
 // One runs home. The other sits up and watches it go, then goes home too.
 me.rt=(me.rt||0)+dt
 if(i!==R.loser&&me.rt<2.6){face(q.x,q.z,5);pose(.05,-.1,0);tail(.6,.8);prairieFeet(u);return}
 if(!me.home2){if(go(me.home[0],me.home[2],i===R.loser?1.5:.65)){me.home2=true;me.rt=9}return}
 pose(.05,-.05,0);tail(0,0);prairieFeet(u);const off=wrapA(me.a0-g.rotation.y);g.rotation.y+=Math.max(-4*dt,Math.min(4*dt,off))
 if((me.rt+=dt)>11.5&&Math.abs(off)<.02){p.set(...me.home);u.tail.rotation.x=0;u.tail.scale.set(1,1,1);u.flare=0;me.row=null;me.rt=0;me.home2=false;me.busy=false;R.left--}
}
// The alarm: one dog barks and flicks its tail, bobs, barks again and plunges headfirst down its burrow. Its two nearest
// neighbours follow while the two farthest stand watch and take up the bark. Later the heads come up, a watcher throws
// itself upright, and they climb out. Sources and guesses are in habitats/prairie-dog.md.
const PRAIRIE_BARK=1.5
function prairieAlarm(me,A,dt){
 const L=me.al,W=L.town,g=me.g,u=g.userData,p=g.position,e=Math.min(1,dt*9),[hx,hz]=L.hole,top=prairieGround(hx,hz)
 const pose=(pitch,head,arm,tall=0)=>{u.body.rotation.x+=(pitch-u.body.rotation.x)*e;u.head.rotation.x+=(head-u.head.rotation.x)*e;u.head.rotation.z*=1-e;u.arms.rotation.x+=(arm-u.arms.rotation.x)*e;u.body.scale.y=1+tall;prairieFeet(u)}
 const tail=v=>u.tail.rotation.x+=(v-u.tail.rotation.x)*Math.min(1,dt*16)
 const face=(a,w=5)=>{const off=wrapA(a-g.rotation.y);g.rotation.y+=Math.max(-w*dt,Math.min(w*dt,off));return Math.abs(off)}
 const go=(X,Z,v,stop)=>{const dx=X-p.x,dz=Z-p.z,d=Math.hypot(dx,dz);if(d<=stop+.004)return true
   const off=face(Math.atan2(dx,dz),11),m=Math.min(d-stop,v*dt*Math.max(0,Math.cos(Math.min(1.5,off))));p.x+=dx/d*m;p.z+=dz/d*m;p.y=prairieGround(p.x,p.z);pose(1.15,-.5,-.57);prairieFeet(u,m);tail(.3);return false}
 // One bark is two quick syllables, each a jerk of the whole body.
 const bark=k=>{const c=k/PRAIRIE_BARK%1,s=c<.14?Math.sin(Math.PI*c/.14):c>.18&&c<.32?Math.sin(Math.PI*(c-.18)/.14):0;pose(-.04*s,-.05-.45*s,-.25*s,.09*s);tail(.25+.75*Math.abs(Math.sin(k*7)))}
 const watch=()=>{face(W.dir);u.head.rotation.y+=(.35*Math.sin(W.k*.9+L.i)-u.head.rotation.y)*Math.min(1,dt*4)}
 L.k+=dt
 if(L.ph==='call'){
   // Three barks, two seconds of bobbing, two more barks.
   watch();const a=3*PRAIRIE_BARK,b=a+2
   if(L.k<a)bark(L.k);else if(L.k<b){const q=Math.abs(Math.sin((L.k-a)*Math.PI*1.5));pose(.55*q,-.35*q,-.3*q);tail(.8)}else bark(L.k-b)
   if(L.k>=b+2*PRAIRIE_BARK){L.ph='run';L.k=0;W.bolt=W.k}return}
 if(L.ph==='alert'){watch();pose(-.02,-.12,0,.03);tail(.2);if(W.bolt&&W.k-W.bolt>L.late){L.ph='run';L.k=0}return}
 if(L.ph==='run'){if(go(hx,hz,1.5,.25)){L.ph='dive';L.k=0;L.from=[p.x,p.y,p.z]}return}
 if(L.ph==='dive'){const q=Math.min(1,L.k/.5),s=q*q*(3-2*q),d=Math.max(0,(q-.3)/.7);u.body.rotation.x=1.15;u.head.rotation.x=-.5+.4*s;prairieFeet(u,1.2*dt)
   g.rotation.x=1.5*s;p.x=L.from[0]+(hx-L.from[0])*s;p.z=L.from[2]+(hz-L.from[2])*s;p.y=L.from[1]+(top-L.from[1])*s-.6*d*d;u.under=true
   if(q>=1){L.ph='down';L.k=0;A.hidden=true}return}
 if(L.ph==='down'){if(W.up&&W.k>W.up+L.late){L.ph='peek';L.k=0;g.rotation.x=0;g.rotation.y=W.dir;u.body.rotation.x=.02;u.head.rotation.set(0,0,0);u.arms.rotation.x=0;u.tail.rotation.x=0;p.set(hx,top-.5,hz);A.hidden=false}return}
 if(L.ph==='peek'){const q=Math.min(1,L.k/.9);p.y=top-.5+.31*q*q*(3-2*q);pose(.02,-.1,0);u.head.rotation.y+=(1.1*Math.sin(L.k*1.7+L.i)-u.head.rotation.y)*e
   if(W.clear&&W.k>W.clear+.6+L.late){L.ph='climb';L.k=0;L.y=p.y}return}
 if(L.ph==='climb'){const q=Math.min(1,L.k/.7);p.y=L.y+(top-L.y)*q*q*(3-2*q);pose(.3*Math.sin(Math.PI*q),-.1,-.5*Math.sin(Math.PI*q));if(q>=1){p.y=top;u.under=false;L.ph='home';L.k=0}return}
 if(L.ph==='watch'){
   // The first watcher takes up the bark, and gives the all clear once every head is out.
   watch();const on=W.bolt&&W.k>W.bolt+1.5&&!W.up
   if(L.lead&&W.up&&!W.clear&&W.k>W.up+5.5){W.clear=W.k;L.yip=1.15}
   if(L.yip>0){L.yip-=dt;const k=1.15-L.yip,q=k<.3?Math.sin(k/.3*Math.PI/2):k<.7?1:Math.max(0,1-(k-.7)/.45);u.body.rotation.x=-.3*q;u.body.scale.y=1+.2*q;u.arms.rotation.x=-2.6*q;u.head.rotation.x=-.9*q;prairieFeet(u)}
   else if(on&&(L.lead||W.k>W.bolt+7))bark(W.k+(L.lead?0:.7));else{pose(-.02,-.12,0,.03);tail(.2)}
   if(W.clear&&W.k>W.clear+3){L.ph='home';L.k=0}return}
 if(!L.in){if(go(me.home[0],me.home[2],.6,0)){p.set(...me.home);L.in=true}return}
 pose(.05,-.05,0);tail(0);if(face(me.a0,4)<.02&&Math.abs(u.tail.rotation.x)<.02){u.tail.rotation.x=0;me.al=null;me.busy=false;W.left--}
}
function prairieDogs(list){const dogs=[],row={next:20+Math.random()*50,on:null,town:null,scare:45+Math.random()*60}
 const scare=dt=>{
   if(row.town){const W=row.town;W.k+=dt;if(W.bolt&&!W.up&&W.k>W.bolt+W.hide)W.up=W.k;if(W.left<=0){row.town=null;row.scare=200+Math.random()*200;row.next=Math.max(row.next,25)}return}
   row.scare-=dt;if(row.scare>0||dogs.length<5)return
   if(row.on||dogs.some(d=>d.gr||d.held>0||d.yipping)){row.scare=2;return}
   const i=Math.random()*5|0,by=dogs.map((d,j)=>[Math.hypot(d.home[0]-dogs[i].home[0],d.home[2]-dogs[i].home[2]),j]).sort((a,b)=>a[0]-b[0]).map(q=>q[1])
   row.town={k:0,dir:Math.random()*tau,bolt:0,up:0,clear:0,hide:9+Math.random()*6,left:5}
   by.forEach((j,n)=>{const d=dogs[j];d.busy=true;d.al={town:row.town,i:j,k:0,ph:n?n<3?'alert':'watch':'call',late:n*.55,lead:n===3,hole:prairieBurrows[j]}})
 }
 // Every couple of minutes two of the four round the open sand quarrel.
 const quarrel=dt=>{
   if(row.on){if(row.on.left<=0){row.on=null;row.next=80+Math.random()*90}return}
   row.next-=dt;if(row.next>0||row.town)return
   if(dogs.some(d=>d.gr||d.held>0)){row.next=3;return}
   const free=dogs.slice(0,4);if(free.length<2)return
   const who=[free.splice(Math.random()*free.length|0,1)[0],free.splice(Math.random()*free.length|0,1)[0]],[A,B]=who.map(d=>d.home),d=Math.hypot(B[0]-A[0],B[2]-A[2]),[cx,cz]=PRAIRIE_LOOP,x=(B[0]-A[0])/d*.3,z=(B[2]-A[2])/d*.3
   row.on={who,k:0,ph:'come',spots:[[cx-x,cz-z],[cx+x,cz+z]],ready:[false,false],stare:2+Math.random()*1.5,lunges:3+(Math.random()*3|0),loser:Math.random()<.5?0:1,dir:Math.random()<.5?1:-1,laps:1.3+Math.random()*.9,left:2}
   for(const d of who){d.row=row.on;d.busy=true;d.rt=0;d.home2=false}
 }
 for(const [x,z,a,up] of list){const y=prairieGround(x,z)
   actor(()=>prairieDogActor(x,y,z,a),g=>{const u=g.userData,a0=a;let mode=up?'sit':'graze',left=4+Math.random()*12,look=0,lk=0,yip=0,yips=0,pitch=up?0:1.25
     const me={g,home:[x,y,z],a0,gr:null,held:0,next:60+Math.random()*200};dogs.push(me)
     return (A,t,dt)=>{
       const e=Math.min(1,dt*4)
       if(dogs[0]===me){quarrel(dt);scare(dt)}
       me.yipping=yip>0
       if(me.al){prairieAlarm(me,A,dt);if(!me.al){mode='sit';left=4+Math.random()*8;pitch=u.body.rotation.x;yip=0;u.body.scale.y=1}return}
       if(me.row){prairieRow(me,dt,t);if(!me.row){mode='sit';left=4+Math.random()*8;pitch=u.body.rotation.x;yip=0}return}
       if(me.gr){if(prairieGreet(me,dt,t)){mode='sit';left=4+Math.random()*8;pitch=u.body.rotation.x}return}
       if(me.held>0){me.held-=dt;const w=me.by.g.position;g.rotation.y+=wrapA(Math.atan2(w.x-g.position.x,w.z-g.position.z)-g.rotation.y)*Math.min(1,dt*5)
         u.body.rotation.x+=(.5-u.body.rotation.x)*e;u.arms.rotation.x+=(-.5-u.arms.rotation.x)*e;u.head.rotation.y*=.85;const near=Math.hypot(w.x-g.position.x,w.z-g.position.z)<.5
         u.head.rotation.x+=((near?-.15+.08*Math.sin(t*6+1):-.05)-u.head.rotation.x)*e;u.head.rotation.z+=((near?-.3:0)-u.head.rotation.z)*e;u.body.scale.y=1;prairieFeet(u);yip=0
         if(me.held<=0){u.head.rotation.z=0;g.rotation.y=a0;mode='sit';left=3+Math.random()*6;pitch=u.body.rotation.x}return}
       left-=dt;me.next-=dt
       if(me.next<=0&&yip<=0&&!row.on&&!row.town){me.next=90+Math.random()*210;const c=dogs.filter(o=>o!==me&&!o.gr&&!(o.held>0)&&!o.busy&&Math.hypot(o.home[0]-x,o.home[2]-z)<3.4);if(c.length){const o=c[Math.random()*c.length|0];me.gr={o,ph:'go',k:0};o.held=16;o.by=me;return}}
       if(yip>0){yip-=dt;const k=1.15-yip,r=k<.3?Math.sin(k/.3*Math.PI/2):k<.7?1:Math.max(0,1-(k-.7)/.45)
         u.body.rotation.x=-.3*r;u.body.scale.y=1+.2*r;u.arms.rotation.x=-2.6*r;prairieFeet(u);u.head.rotation.x=-.9*r;u.head.rotation.y*=.8
         if(yip<=0){u.body.scale.y=1;if(--yips>0)yip=1.15}return}
       if(left<=0){if(mode==='sit'&&Math.random()<.12){yip=1.15;yips=1+(Math.random()<.4);left=3+Math.random()*6}
         else{mode=Math.random()<.55?'sit':'graze';left=mode==='sit'?8+Math.random()*17:6+Math.random()*14;if(mode==='graze')g.rotation.y=a0+(Math.random()-.5)*2}}
       pitch+=((mode==='sit'?.05:1.25)-pitch)*e;u.body.rotation.x=pitch;u.arms.rotation.x+=((mode==='sit'?0:-.62)-u.arms.rotation.x)*e;prairieFeet(u)
       if(mode==='sit'){look-=dt;if(look<=0){lk=(Math.random()-.5)*2.2;look=1+Math.random()*3}u.head.rotation.y+=(lk-u.head.rotation.y)*Math.min(1,dt*6);u.head.rotation.x+=(-.05-u.head.rotation.x)*e}
       else{u.head.rotation.y*=.9;u.head.rotation.x=-.75+.12*Math.max(0,Math.sin(t*7+x))}
     }})}
}
// Basecamp's burrowing owl on its post, once a statue twice life size, now real size and alive (SDZWA fact sheet "Western
// Burrowing Owl", updated 2026-09-29: "total length 19-25 cm", "long legs"; "primary activities ... are scanning for
// threats (vigilance behaviors), resting, perching, and preening"; "key visual displays include bowing/bobbing"; "very
// active during daytime hours"). It watches about, snapping its head round to a new direction every few seconds, now
// and then bobs up and down several times, and sometimes preens its breast and shoulder. Estimates: how far it turns its
// head, how often it bobs or preens and the timing, the plumage pattern and eye colour.
// Every few minutes it bluffs at the nearest prairie dog (owlBluff): feathers puffed, wings held out, drooping and tilted
// forward, with deep bobs. Sources and guesses are in habitats/burrowing-owl.md.
const OWL_BLUFF=9
function owlBluff(g,k,t,look){
 const u=g.userData,b=u.body,q=Math.max(0,Math.sin(t*4.2))**2*k
 b.scale.set(1+.24*k,1+.05*k,1+.26*k);u.head.scale.set(1/b.scale.x*(1+.1*k),1/b.scale.y*(1+.05*k),1/b.scale.z*(1+.1*k))
 b.rotation.y=look*k;b.rotation.x=(.24+.38*q)*k;u.head.rotation.x=-(.2+.36*q)*k
 u.folded.visible=k<.12
 u.fans.forEach((w,i)=>{const e=i?1:-1;w.visible=k>=.12;w.scale.setScalar(.45+.55*k);w.rotation.set(.12*k,e*(1.25-1.75*k),-e*(.55-.17*k+.05*Math.sin(t*9)*k))})
}
function burrowingOwl(x,y,z,a){
 actor(()=>{const g=group(scene,x,y,z,a),br='#8a6a46',pale='#d8c6a0',u=g.userData
   for(const e of [-1,1]){
     L(g,'#cfc0a0',[e*.02,.006,0],[e*.018,.06,0],.006)
     for(const j of [-1,0,1])L(g,'#b3a581',[e*.02,.005,0],[e*.02+j*.009,.003,.021],.003)
   }
   u.body=limb(g,0,.055,0,b=>{
     B(b,br,0,.065,-.005,.045,.068,.05,round);B(b,pale,0,.055,.018,.036,.05,.034,round)
     B(b,br,0,.026,-.045,.025,.032,.012).rotation.x=.6
     for(const e of [-1,1]){
       for(const j of [-1,0,1])B(b,br,e*.013,.052+j*.016,.048,.011,.003,.003)
     }
   })
   u.body.rotation.order='YXZ'
   u.folded=limb(u.body,0,0,0,b=>{for(const e of [-1,1]){B(b,'#7a5c3c',e*.038,.07,-.01,.012,.05,.035,round)
     for(const j of [-1,0,1])B(b,pale,e*.049,.07+j*.018,-.011,.003,.004,.006)}})
   // The half-open wings, shown only while it bluffs: barred flight feathers fanned from the wrist.
   u.fans=[-1,1].map(e=>{const w=limb(u.body,e*.03,.108,0,w=>{
     B(w,'#7a5c3c',e*.026,-.004,.003,.034,.016,.009,round);B(w,br,e*.042,-.022,.003,.034,.03,.007,round)
     for(let i=0;i<8;i++){const a=-.12-i*.2,l=.1-.003*i,c=Math.cos(a)*e,n=Math.sin(a),x=e*(.05-.004*i)
       B(w,i%2?'#7a5c3c':'#84643f',x+c*l*.5,n*l*.5,-.001*i,l*.5,.0125,.0025,round).rotation.z=Math.atan2(n,c)
       for(const q of [.55,.8])B(w,pale,x+c*l*q,n*l*q,.0022-.001*i,.0035,.0085,.0015).rotation.z=Math.atan2(n,c)}
     });w.visible=false;return w})
   u.head=limb(u.body,0,.135,0,h=>{B(h,br,0,.02,0,.042,.038,.04,round);for(const e of [-1,1]){B(h,'#efe8d8',e*.017,.034,.03,.016,.006,.01,round);B(h,'#e8c84a',e*.017,.02,.035,.01,.01,.006,round);B(h,'#1a1612',e*.017,.02,.04,.005,.005,.003,round)}
     for(const s of [-1,1]){
       B(h,'#c6aa76',s*.021,.02,.026,.019,.019,.01)
       B(h,'#f8ecc9',s*.019,.034,.032,.021,.004,.009).rotation.z=s*.31
       for(let i=-2;i<=2;i++)B(h,'#dfc58a',s*.03,.03+i*.007,-.017,.004,.002,.004)}
     B(h,'#efe8d8',0,0,.036,.02,.008,.006,round);L(h,'#8f8a78',[0,.012,.04],[0,.002,.048],.004,cone)})
   g.userData.species='burrowing owl'
   return g},g=>{const u=g.userData;let look=1+Math.random()*3,lk=0,bob=0,nb=15+Math.random()*30,preen=0,np=30+Math.random()*50,bluff=0,nf=40+Math.random()*60,face=0
   return (A,t,dt)=>{
     if(bluff>0){bluff-=dt;const f=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)},s=OWL_BLUFF-bluff
       u.bluff=bluff>0;owlBluff(g,bluff>0?f(s/.6)*f(bluff/1.1):0,s,face);u.head.rotation.y+=(face*.35-u.head.rotation.y)*Math.min(1,dt*9)
       if(bluff<=0){nf=110+Math.random()*110;nb=Math.max(nb,12)}return}
     nf-=dt
     if(nf<=0&&preen<=0&&bob<=0&&Math.abs(u.body.rotation.x)<.02){
       let d=4.5;face=0;for(const o of ACTORS){const p=o.g.position;if(o.g.userData.species!=='prairie dog'||o.hidden)continue;const q=Math.hypot(p.x-g.position.x,p.z-g.position.z);if(q<d){d=q;face=Math.max(-.7,Math.min(.7,wrapA(Math.atan2(p.x-g.position.x,p.z-g.position.z)-g.rotation.y)))}}
       if(d<4.5){bluff=OWL_BLUFF;return}nf=20}
     if(preen>0){preen-=dt;const s=Math.sin(t*1.3);u.head.rotation.y+=((s>0?1.4:-1.4)-u.head.rotation.y)*Math.min(1,dt*3);u.head.rotation.x=.9+.12*Math.max(0,Math.sin(t*11));u.body.rotation.x*=.9;if(preen<=0)np=40+Math.random()*60;return}
     if(bob>0){bob-=dt;const k=Math.sin(bob*Math.PI*2/.42);u.body.rotation.x=.45*Math.max(0,k);u.head.rotation.x=-.4*Math.max(0,k);u.head.rotation.y*=.85;if(bob<=0){u.body.rotation.x=0;u.head.rotation.x=0;nb=25+Math.random()*45}return}
     nb-=dt;np-=dt;if(nb<=0){bob=.42*(3+(Math.random()*4|0));return}if(np<=0){preen=4+Math.random()*5;return}
     look-=dt;if(look<=0){lk=Math.random()<.3?0:(Math.random()-.5)*3.2;look=1+Math.random()*3.5}
     u.head.rotation.y+=(lk-u.head.rotation.y)*Math.min(1,dt*9);u.head.rotation.x*=.85;u.body.rotation.x*=.85}})
}
// California ground squirrels: the wild squirrels that live all over the zoo's slopes. They forage along the path edges
// nose down, move in quick bounding hops, often sit bolt upright to look about, tail flicking, and now and then dash back
// to their burrow and vanish for a while before popping out again. Guesses: where the colonies are, numbers, timings.
function squirrelActor(x,z,a){
 const g=group(scene,x,H(x,z),z,a),c='#8a7660';g.userData.sq=true
 const body=g.userData.body=limb(g,0,.07,0,b=>{B(b,c,0,.02,0,.06,.06,.12,round);B(b,'#a89478',0,0,.02,.045,.04,.08,round)})
 g.userData.head=limb(body,0,.04,.12,h=>{B(h,c,0,0,.03,.04,.04,.05,round);B(h,'#b19c86',0,-.009,.073,.023,.018,.022);B(h,'#2a2420',0,0,.09,.011,.008,.008)
   for(const s of [-1,1]){
     B(h,'#2a2420',s*.031,.015,.05,.009)
     B(h,c,s*.024,.037,.013,.014,.022,.011);B(h,'#604838',s*.024,.04,.021,.009,.014,.006)
   }})
 g.userData.tail=limb(body,0,.03,-.11,t=>{
   stockProfile(t,'#77634e',[[-.225,.095,.003,.004],[-.203,.102,.023,.027],[-.14,.098,.037,.047],
     [-.083,.071,.04,.051],[-.035,.023,.026,.035],[.016,0,.016,.017]])
   for(const k of [-1,1]){
     const edge=new T.CatmullRomCurve3([new V(k*.027,.041,-.057),new V(k*.035,.08,-.122),new V(k*.012,.095,-.21)])
     add(t,new T.TubeGeometry(edge,8,.006,5,false),'#cbb497',0,0,0,1,1,1)
   }
 })
 g.userData.legs=[[-.03,.07],[.03,.07],[-.035,-.07],[.035,-.07]].map(([lx,lz])=>limb(body,lx,-.02,lz,l=>{
   B(l,c,0,0,0,.018,.038,lz<0?.034:.021)
   L(l,c,[0,0,0],[0,-.042,.006],.01);B(l,'#584333',0,-.041,.014,.014,.009,.027)
 }))
 g.userData.species='squirrel'
 return g
}
// Calculate each pose from the original hip height. Counter-pitch the
// hind paws and tail so sitting never carries them underground.
function squirrelPose(u,t,up,mode,flick){
 const running=mode==='walk'||mode==='home',dash=mode==='home',pitch=1.2*up
 const phase=t*(dash?18:14),swing=running?(dash?.9:.8)*S(phase):0
 u.body.rotation.x=-pitch
 u.body.position.y=.05+.02*C(pitch)+.07*S(pitch)+(running?.012*Math.abs(S(phase)):0)
 u.legs.forEach((leg,i)=>leg.rotation.x=i<2?swing+.55*up:pitch-swing)
 u.head.rotation.x=mode==='graze'?.4+.1*S(t*12):1.1*up
 u.tail.rotation.x=pitch-.18+.24*up+(flick?.42:0)
}
function squirrels(ax,az){
 // They stay out of the gharials' yard, which is mostly under water.
 const ok=(x,z)=>{const n=nearest(x,z);return n&&n.d>1.6&&n.d<6&&!(typeof GHARIAL_YARD!=='undefined'&&inside(x,z,GHARIAL_YARD))&&!inside(x,z,SIAMESE_YARD)&&!inside(x,z,PORCUPINE_PEN)&&!inside(x,z,PYGMY_YARD)&&!inside(x,z,MANED_YARD)&&!inside(x,z,SAIMIRI_YARD)}
 const dry=p=>{for(let k=0;k<=24;k++)if(typeof GHARIAL_YARD!=='undefined'&&inside(p.x+(burrow[0]-p.x)*k/24,p.z+(burrow[1]-p.z)*k/24,GHARIAL_YARD))return false;return true}
 const pick=()=>{for(let i=0;i<40;i++){const x=ax+(Math.random()-.5)*24,z=az+(Math.random()-.5)*24;if(ok(x,z))return [x,z]}return null}
 const burrow=pick();if(!burrow)return
 const poly=[[ax-12,az-12],[ax+12,az-12],[ax+12,az+12],[ax-12,az+12],[ax-12,az-12]]
 for(let i=0;i<3;i++){const st=pick();if(!st)return
   actor(()=>squirrelActor(st[0],st[1],Math.random()*6.3),g=>{
     const u=g.userData;let up=0,flick=0,mode='roam',left=30+Math.random()*60,gone=0
     const spot=()=>{const p=g.position;for(let j=0;j<20;j++){const q=pick();if(!q)return null;let good=Math.hypot(q[0]-p.x,q[1]-p.z)<6;for(let k=1;k<5&&good;k++)good=ok(p.x+(q[0]-p.x)*k/5,p.z+(q[1]-p.z)*k/5);if(good)return q}return null}
     const roam=roamer(g,poly,{speed:.9,leg:.05,swing:.7,bob:0,turn:5,graze:.6,pause:[2,8],space:.4,spot,extra:(g,t,dt,mode,a)=>{
       const sit=mode==='look'&&S(t*.6+a.seed)>0;up+=((sit?1:0)-up)*Math.min(1,dt*6)
       flick-=dt;if(flick<=0)flick=1+Math.random()*3
       squirrelPose(u,t,up,mode,flick<.2)}})
     return (a,t,dt)=>{
       const p=g.position;left-=dt
       if(mode==='roam'){roam(a,t,dt);if(left<=0){if(dry(p))mode='home';else left=5}return}
       if(mode==='home'){const dx=burrow[0]-p.x,dz=burrow[1]-p.z,d=Math.hypot(dx,dz);g.rotation.y=Math.atan2(dx,dz);const v=Math.min(d,2.5*dt);p.x+=dx/(d||1)*v;p.z+=dz/(d||1)*v;p.y=H(p.x,p.z)
         up=0;squirrelPose(u,t,0,'home',false)
         if(d<.05){mode='gone';gone=20+Math.random()*40;a.hidden=true}return}
       if(mode==='gone'){gone-=dt;if(gone<=0){a.hidden=false;mode='roam';left=40+Math.random()*80}}
     }
   })}
}
for(const [x,z] of [[0,40],[-36,58],[86,334],[16,456],[92,-170],[-180,385]])AREA_HOOKS.push([x+3,z+3,()=>squirrels(x,z)])

// The Eagle Trail plains: zebras with elands, and a herd of gazelles next door. They graze with heads right down in the
// grass, walk on in an unhurried four-beat walk to fresh grass, keep near their herd mates, lift their heads to look
// round, and swish their tails at flies. Guesses: herd sizes, walking speeds (about 1 m/s), how close they keep together.
// One zebra mare has a foal, about two-thirds her height, that keeps at her shoulder, swishing its little tail and
// looking about when she stops to graze. Guesses: the foal's age and size.
// Adjacent bands share the same curved edge. The coat is the surface of the
// animal itself, avoiding raised strips that float past the flanks.
function zebraCoat(b,light,dark){
 if(!zebraCoat.bands)zebraCoat.bands=[0,1].map(side=>{
   const points=[],indices=[]
   for(let i=side;i<30;i+=2){
     const base=points.length/3
     for(let j=0;j<=20;j++){
       const phi=tau*j/20
       for(let k=i;k<=i+1;k++){
         const a=pi*(k/30-.5),t=a+C(a)*(.1*S(phi*2+a*3)+.16*S(phi)*S(a*2))
         const fullness=1+.24*S(t)**2
         // Sweep the front of the chest up into the neck instead of
         // converging the last bands on the point of the breast.
         const chest=Math.max(0,S(t))**5
         points.push(C(phi)*C(t)*fullness,S(phi)*C(t)*fullness+.065*S(t)**2+.46*chest,S(t)-.108*chest)
       }
       const n=base+j*2
       if(j<20)indices.push(n,n+2,n+1,n+1,n+2,n+3)
     }
   }
   const geo=new T.BufferGeometry()
   geo.setAttribute('position',new T.Float32BufferAttribute(points,3));geo.setIndex(indices);geo.computeVertexNormals()
   return geo
 })
 zebraCoat.bands.forEach((geo,i)=>add(b,geo,i?dark:light,0,1.05,0,.34,.37,.83))
}
function hoofedActor(x,z,kind,a,foal=false){
 const sg=kind==='soemmerring',s={zebra:1,eland:1.25,gazelle:.62,soemmerring:.62}[kind],c={zebra:'#f1efe8',eland:'#b98b5c',gazelle:'#c79a62',soemmerring:'#d4b07c'}[kind],dk=foal?'#785439':'#1f1d1c',g=group(scene,x,H(x,z),z,a);g.scale.setScalar(s);g.userData.kind=kind
 const zebra=kind==='zebra',eland=kind==='eland',slim=!zebra&&!eland,white='#f4efe6'
 const body=g.userData.body=limb(g,0,0,0,b=>{
   if(zebra)zebraCoat(b,c,dk)
   else if(eland){
     stockProfile(b,c,[[-.857,1,.02,.024],[-.756,.985,.225,.25],[-.53,1,.335,.348],[-.215,.97,.375,.363],
       [.19,1,.361,.399],[.41,1.086,.348,.343],[.613,1.064,.288,.281],[.786,1.073,.135,.166],[.82,1.05,.01,.016]])
     B(b,'#ecd4af',0,.669,-.024,.244,.092,.514,round)
   }else{
     stockProfile(b,c,[[-.689,1.116,.01,.016],[-.546,1.117,.185,.251],[-.318,1.12,.206,.27],
       [-.08,1.136,.223,.236],[.206,1.099,.239,.296],[.43,1.128,.198,.263],[.637,1.145,.075,.149],[.666,1.173,.002,.006]])
     B(b,white,0,.981,.045,.214,.161,.53,round)
     if(sg)B(b,white,0,1.077,-.53,.181,.216,.177,round)
     else for(const sign of [-1,1]){
       const stripe=new T.CatmullRomCurve3([new V(.181*sign,1.052,-.444),new V(.21*sign,1.025,-.13),new V(.226*sign,1.022,.204),new V(.187*sign,1.064,.422)])
       add(b,new T.TubeGeometry(stripe,11,.032,6,false),'#3b2a20',0,0,0,1,1,1)
     }
   }})
 g.userData.head=limb(body,0,1.175,.49,n=>{
   const r=slim?.105:.17
   if(zebra){
     const rows=[]
     for(let i=0;i<=16;i++){
       const t=1-i/16
       rows.push([-.108+.727*t,-.048+.57*t,.203-.084*t,.238-.116*t,i%2?dk:c,-.066])
     }
     hoofHide(n,rows)
     L(n,dk,[0,.15,-.093],[0,.676,.443],.054);B(n,dk,0,.643,.467,.061,.073,.081)
   }else{
     hoofHide(n,[[-.148,-.042,r*1.03,r*1.13,c],[.016,.04,r*1.29,r*1.53,c],[.219,.184,r*.99,r*1.31,c],
       [.432,.365,r*.78,r*1.07,c],[.554,.539,r*.712,r*.86,c],[.574,.551,.014,.017,c]])
     if(eland){
       // A fluted dewlap below the neck and a short ridge of hair above it.
       hoofHide(n,[[-.279,.19,.006,.009,'#946039'],[-.158,.21,.049,.134,'#b2804e'],
         [.04,.254,.069,.19,'#b78353'],[.253,.311,.045,.11,c],[.417,.408,.009,.022,c]])
       L(n,'#794a2c',[0,.198,-.037],[0,.611,.456],.042,cone)
     }
   }
   const h=group(n,0,.59,.65);h.rotation.x=.105
   if(zebra){
     const face=group(h);face.rotation.x=-pi/2
     hoofHide(face,[[.21,0,.002,.002,c],[.16,0,.097,.116,dk,.018],[.105,0,.125,.143,c,.028],
       [.067,0,.132,.152,dk,.049],[.015,-.004,.126,.146,c,.053],[-.019,-.009,.124,.142,dk,.048],
       [-.056,-.013,.12,.136,c,.037],[-.09,-.023,.112,.128,dk,.025],[-.123,-.031,.106,.118,c,.025],
       [-.15,-.034,.1,.111,dk,.022],[-.174,-.037,.101,.111,c,.016],[-.215,-.039,.099,.102,dk,.012],
       [-.239,-.04,.095,.094,c,.01],[-.303,-.04,.078,.073,c]])
   }else{
     stockProfile(h,c,[[-.214,0,.009,.015],[-.138,.019,.115,.135],[.008,.009,.134,.151],
       [.115,-.01,.11,.123],[.262,-.036,.086,.078],[.333,-.036,.082,.068],[.334,-.036,0,0]])
     B(h,slim?white:'#ded0b0',0,-.102,.181,.08,.04,.146,round)
     if(eland)B(h,'#815132',0,.112,.024,.091,.051,.114)
   }
   B(h,'#332f2c',0,-.04,.312,.095,.083,.08)
   for(const sx of [-1,1]){
     B(h,c,sx*.1,.18,-.09,.042,.114,.045,round).rotation.z=-sx*.37
     if(zebra)B(h,c,sx*.081,.12,-.083,.041,.058,.05)
     if(zebra){
       B(h,dk,sx*.117,.212,-.057,.029,.075,.021).rotation.z=-sx*.37
       B(h,'#120f0e',sx*.127,.035,.05,.017)
       B(h,'#ddd4c9',sx*.141,.041,.054,.004)
     }
     if(!zebra){
       B(h,'#73482e',sx*.116,.205,-.054,.027,.072,.022).rotation.z=-sx*.37
       if(slim){
         B(h,white,sx*.099,.044,.101,.035,.049,.159).rotation.x=.26
         B(h,sg?'#433020':'#603c21',sx*.1,.005,.122,.032,.031,.159).rotation.x=.32
       }
     }
     B(h,dk,sx*.116,.035,.05,.024);B(h,dk,sx*.05,-.016,.374,.015)
     if(!zebra){
       // Spiral ridges on eland horns. Each gazelle horn curves back
       // and up, with the Soemmerring's pair turning inward at the tips.
       const horn=t=>eland?[sx*(.05+.113*t),.107+.504*t,-.046-.236*t]:
         [sx*(.054+.094*S(pi*t)+(sg?-.009:.07)*t),.112+.54*t,-.052-.162*S(t*2.68)]
       for(let i=0;i<13;i++){
         const t=i/13,r=(eland?.052:.035)*(1-.84*t),a=horn(t),b=horn((i+1)/13)
         L(h,dk,a,b,1,new T.CylinderGeometry(i===12?.002:r*.91,r,1,8))
         if(eland){
           const d=t=>{const [x,y,z]=horn(t);return [x+.047*(1-t)*C(11*t),y,z+.045*(1-t)*S(11*t)]}
           L(h,'#826b50',d(t),d((i+1)/13),.012*(1-.64*t))
         }else if(i<10)B(h,'#493c32',...a,r*1.11,r*.75,r*1.13)
       }
     }
   }})
 const width=slim?.137:.195,r=slim?.038:.057
 g.userData.legs=[[-width,.48],[width,.48],[-width,-.48],[width,-.48]].map(([lx,lz])=>
   zebra?stripedLeg(body,lx,lz,1,c,c,true,dk):clovenLeg(body,lx,lz,1,r,c,slim?'#ead5b0':'#b88655'))
 g.userData.tail=limb(body,0,1.19,slim?-.58:-.72,t=>{
   if(zebra){
     L(t,c,[0,0,0],[0,-.2,-.147],.036)
     L(t,dk,[0,-.2,-.147],[0,-.46,-.191],.028)
     B(t,dk,0,-.49,-.193,.049,.175,.051).rotation.x=.112
   }else{
     const len=slim?.297:.611
     const arc=new T.CatmullRomCurve3([new V(),new V(0,-.124,-.15),new V(0,-len,-.181)])
     add(t,new T.TubeGeometry(arc,9,slim?.025:.022,6,false),c,0,0,0,1,1,1)
     B(t,dk,0,-len-.046,-.182,.041,slim?.088:.131,.039)
   }
 })
 g.userData.species=sg?"Soemmerring’s gazelle":kind
 return g
}
// Zebras dust-bathe: one folds its legs, flops on its side, rolls onto its back and wiggles with all four legs in the
// air, then either goes right over to the other side or comes back, and heaves itself up front end first.
// Sources and guesses are in habitats/plains-zebra.md.
const ZEBRA_ROLL=18.8,ZEBRA_MID=1.08
function zebraRollPlan(g,free){const p=g.position,c=Math.cos(g.rotation.y),n=Math.sin(g.rotation.y),first=Math.random()<.5?1:-1
 // Rolling carries it sideways, about 2 m if it goes right over.
 const room=(dir,far)=>{for(const d of [far/2,far]){const x=p.x-c*d*dir,z=p.z+n*d*dir;if(!free(x,z)||trunkGap(x,z)<1.5)return false;for(const b of ACTORS)if(b.g!==g&&b.g.visible&&Math.hypot(b.g.position.x-x,b.g.position.z-z)<1.7)return false}return true}
 if(Math.random()<.65)for(const dir of [first,-first])if(room(dir,2.2))return {dir,over:true}
 for(const dir of [first,-first])if(room(dir,1.1))return {dir,over:false}
 return null}
function dust(g,t,dt,free,mates){const u=g.userData,b=u.body,p=g.position
 if(u.due==null)u.due=40+Math.random()*160
 if(u.roll==null){u.due-=dt;if(u.puff&&u.puff.visible){rollDust(g,u,dt,p,0,.6);if(!u.puff.children.some(m=>m.visible))u.puff.visible=false}return}
 if(!u.roll){u.plan=mates.some(m=>m!==g&&m.userData.roll!=null)?null:zebraRollPlan(g,free);u.turn=0;if(!u.plan){u.roll=null;u.due=8;return}}
 const k=u.roll+=dt,ease=(a,z)=>{const v=Math.max(0,Math.min(1,(k-a)/(z-a)));return v*v*(3-2*v)},{dir,over}=u.plan,A=1.6
 const lie=ease(3.1,4.1)*(1-ease(13.4,14.3)),rub=ease(5.4,6.2)*(1-ease(11.2,12)),wave=Math.sin((k-5.6)*2.5),back=ease(4.2,5.6)*(1-ease(12,13.3))
 const turn=dir*(A*ease(2.4,3.5)+(Math.PI-A)*ease(4.2,5.6)+.36*rub*wave+(over?1:-1)*((Math.PI-A)*ease(12,13.3)+A*ease(14.2,15.4)))
 const c=Math.cos(g.rotation.y),n=Math.sin(g.rotation.y),d=(turn-u.turn)*.34;u.turn=turn;p.x-=c*d;p.z+=n*d;p.y=H(p.x,p.z)
 // Down front end first, and up front end first. The body rests on its own outline as it turns.
 const ff=ease(0,1.8)*(1-ease(15.5,17.1)),fh=ease(.4,2.3)*(1-ease(16.5,18.5)),yf=.32+.68*Math.cos(1.571*ff),yh=.32+.68*Math.cos(1.571*fh)
 const flat=Math.min(ff,fh),across=Math.atan((H(p.x+c*.5,p.z-n*.5)-H(p.x-c*.5,p.z+n*.5))*1),along=Math.atan((H(p.x+n*.7,p.z+c*.7)-H(p.x-n*.7,p.z-c*.7))/1.4)
 b.rotation.set(Math.atan((yh-yf)/.96)-along*flat,0,turn+across*flat)
 const high=flat>.999?.34+.06*Math.max(0,Math.cos(turn)):.08+(yf+yh)/2
 b.position.set(0,ZEBRA_MID,0).applyEuler(b.rotation).multiplyScalar(-1);b.position.y+=high
 u.legs.forEach((l,i)=>{const front=i<2,fold=front?1.45*ff:-1.45*fh;l.rotation.x=fold*(1-lie)+lie*((front?-.16:.2)+(.1+.3*rub)*back*Math.sin(k*3.6+i*1.9))})
 // No hoof goes under while the legs fold and unfold.
 let dip=0;const foot=new V();for(const l of u.legs)for(const z of [-.05,.09])dip=Math.min(dip,foot.set(0,-1,z).applyEuler(l.rotation).add(l.position).applyEuler(b.rotation).y+b.position.y)
 b.position.y-=dip
 u.head.rotation.x=.35*ff*(1-lie)+lie*(.95+.05*rub*wave);u.head.rotation.y=.22*rub*Math.sin(k*1.9)
 u.tail.rotation.x=-.1+fh*1.15*(1-.75*back)+Math.max(0,-b.rotation.x)*1.2;u.tail.rotation.z=.5*rub*Math.sin(k*4)
 rollDust(g,u,dt,p,k>2.8&&k<3.8?16:3*lie+7*rub*Math.abs(wave),.6)
 if(k>=ZEBRA_ROLL){u.roll=null;u.due=120+Math.random()*200;b.rotation.set(0,0,0);b.position.set(0,0,0);u.legs.forEach(l=>{l.rotation.x=0})}
}
// Gazelles stot (pronk): now and then, mostly in play, one springs along in a run of high stiff-legged bounces, all four
// legs straight and leaving the ground together, head up. Guesses: how often (about 1 stop in 12), bounce height
// (about half a metre) and the 0.5 s rhythm.
const stotStart=(at,g)=>{if(Math.random()<.08){g.userData.st=0;return 3.4}return 0}
function stot(g,dt,free){const u=g.userData,p=g.position;if(u.st==null)return
 u.st+=dt;if(u.st>=3){u.st=null;p.y=H(p.x,p.z);u.body.rotation.x=0;return}
 const f=(u.st%.5)/.5,a=g.rotation.y,nx=p.x+Math.sin(a)*2.6*dt,nz=p.z+Math.cos(a)*2.6*dt
 if(free(nx,nz)){p.x=nx;p.z=nz}else g.rotation.y+=dt*2
 p.y=H(p.x,p.z)+.55*4*f*(1-f);u.legs.forEach(l=>l.rotation.x=0);u.head.rotation.x=-.25;u.body.rotation.x=-.08*Math.sin(Math.PI*f)}
// Herd spooks: every several minutes something startles a plains herd. Heads snap up, then the whole herd canters off
// together the same way (a three-beat canter, about 5 m/s) for a few seconds, slows and settles to graze again.
// Guesses: how often, canter speed, how far they run.
const dustStart=(at,g)=>{const u=g.userData;if(u.due!=null&&u.due<=0&&u.roll==null){u.roll=0;return ZEBRA_ROLL+.2}return 0}
// The zebra foal nurses: every few minutes, when its mother stands still, it tucks in at her flank angled backwards,
// head under her belly, butting at the udder with its tail swishing, for half a minute or so. Guesses: how often, how long.
// Zebras groom each other: now and then a resting zebra walks up to a herd-mate and stands alongside it head to tail,
// and the two nibble at each other's neck and withers for half a minute or so, as zebras do to keep their bond.
// Guesses: how often, how long, how close they stand.
// Zebras scratch on the acacias (SDZWA fact sheet "Plains Zebra", Behavior & Ecology, updated 2026-01-14, Other
// Behaviors: "Rub head and body against objects"; "Trees, rocks, and termite mounds used to scratch"). Now and then a
// zebra standing idle walks to one of the yard's acacias, stands side-on with its flank against the trunk, and rubs
// back and forth along it, leaning in, neck turned to the bark, for 10-20 s. Estimates: how often (about every few
// minutes per zebra when idle), how long, the sway. Rocks are not used.
function zebraRub(g,t,dt,trees,free){const u=g.userData,q=g.position
 if(!u.rb){if(!(u.mv<.05)||u.roll!=null||u.gr||u.st!=null||!trees.length||Math.random()>=dt/150)return false
   let best=null,bd=15;for(const [x,z,y] of trees){const d=Math.hypot(x-q.x,z-q.z);if(d<bd){bd=d;best=[x+.5*1.1/3.4,z+.2*1.1/3.4]}}if(!best)return false
   const s=Math.random()<.5?1:-1;for(let i=0;i<12;i++){const an=Math.random()*6.3,cx=best[0]-s*Math.cos(an)*.6,cz=best[1]+s*Math.sin(an)*.6
     if(free(cx,cz)&&free(cx+Math.sin(an)*.6,cz+Math.cos(an)*.6)&&free(cx-Math.sin(an)*.6,cz-Math.cos(an)*.6)){u.rb={c:[cx,cz],an,s,k:0,dur:10+Math.random()*10,go:20,ph:0};break}}
   if(!u.rb)return false}
 const Rb=u.rb,e=Math.min(1,dt*3)
 if(Rb.go>0){Rb.go-=dt;const dx=Rb.c[0]-q.x,dz=Rb.c[1]-q.z,d=Math.hypot(dx,dz);if(Rb.go<=0){u.rb=null;return false}
   if(d>.1){g.rotation.y+=wrapA((d>.5?Math.atan2(dx,dz):Rb.an)-g.rotation.y)*Math.min(1,dt*2.5);const v=Math.min(d,.9*dt),nx=q.x+dx/d*v,nz=q.z+dz/d*v
     if(!free(nx,nz)){u.rb=null;return false}q.x=nx;q.z=nz;q.y=H(nx,nz);Rb.ph+=v/1.1*Math.PI*2;[0,Math.PI,Math.PI,0].forEach((p,i)=>u.legs[i].rotation.x=.3*Math.sin(Rb.ph+p));return true}
   const off=wrapA(Rb.an-g.rotation.y);g.rotation.y+=off*Math.min(1,dt*2.5);for(const l of u.legs)l.rotation.x*=1-e;if(Math.abs(off)<.06)Rb.go=0;return true}
 Rb.k+=dt;const k=Rb.k,w=Math.min(1,k/1.2,(Rb.dur-k)/1.2),f=.22*Math.sin(k*2.6)*w
 q.x=Rb.c[0]+Math.sin(Rb.an)*f;q.z=Rb.c[1]+Math.cos(Rb.an)*f;q.y=H(q.x,q.z)
 u.body.rotation.z=-Rb.s*.1*w;u.head.rotation.y+=(Rb.s*.55*w-u.head.rotation.y)*e;u.head.rotation.x+=((.05+.12*Math.sin(k*2.6+1))*w-u.head.rotation.x)*e
 u.legs.forEach((l,i)=>l.rotation.x=.12*w*Math.cos(k*2.6+(i<2?0:Math.PI)));u.tail.rotation.z=.4*w*Math.sin(t*5)
 if(k>=Rb.dur){u.rb=null;u.body.rotation.z=0;u.head.rotation.y=0;return false}return true}
// Two zebras rest standing head to tail, each with its chin laid across the other's back, while their tails keep the
// flies off each other's faces. Sources and guesses are in habitats/plains-zebra.md.
const PAIR_SIDE=.76,PAIR_AHEAD=1
// Walks the arriving zebra round its partner and into place. False means there is no way in.
function pairWalk(g,dt,G,free){
 const o=G.o,q=g.position,u=g.userData,fx=Math.sin(o.rotation.y),fz=Math.cos(o.rotation.y),rx=fz*G.s,rz=-fx*G.s
 const al=(q.x-o.position.x)*fx+(q.z-o.position.z)*fz,la=(q.x-o.position.x)*rx+(q.z-o.position.z)*rz,at=(a,b)=>[o.position.x+fx*a+rx*b,o.position.z+fz*a+rz*b]
 if(!G.in&&al>1.9&&la>.6)G.in=true
 const [tx,tz]=G.in?at(PAIR_AHEAD,PAIR_SIDE):la<1.15?at(al,1.5):at(2.5,1.25),dx=tx-q.x,dz=tz-q.z,d=Math.hypot(dx,dz),home=wrapA(o.rotation.y+Math.PI-g.rotation.y)
 if(G.in&&d<.05&&Math.abs(home)<.05)return 'there'
 const off=G.in&&d<.45?home:wrapA(Math.atan2(dx,dz)-g.rotation.y);g.rotation.y+=Math.max(-1.6*dt,Math.min(1.6*dt,off))
 const v=Math.min(d,(G.in&&d<.5?.35:.85)*dt)*Math.max(0,1-Math.abs(G.in?off*.6:off)),nx=q.x+dx/(d||1)*v,nz=q.z+dz/(d||1)*v
 if(!free(nx,nz))return false
 q.x=nx;q.z=nz;q.y=H(nx,nz);G.ph+=(v+Math.abs(off)*dt*.3)/1.1*Math.PI*2;[0,Math.PI,Math.PI,0].forEach((p,i)=>u.legs[i].rotation.x=.3*Math.min(1,v/dt*2)*Math.sin(G.ph+p))
 u.head.rotation.x+=(.1-u.head.rotation.x)*Math.min(1,dt*3);u.head.rotation.y*=1-Math.min(1,dt*3);return true
}
function pairRest(g,t,dt,G){
 const u=g.userData,o=G.o,e=Math.min(1,dt*1.6),side=G.lead?G.s:o.userData.gr.s
 // Lift the head over first, then lower the chin onto the other's back. Uneven ground makes one back higher.
 G.lay=(G.lay||0)+dt;const over=Math.min(1,G.lay/2.2),down=Math.max(0,Math.min(1,(G.lay-1.8)/1.6)),up=G.left<2.6?Math.max(0,1-G.left/1.2):0,rise=o.position.y-g.position.y
 const k=over*(1-up),nod=.025*Math.sin(t*1.1+(G.lead?0:2))
 u.head.rotation.y+=(.9*side*k-u.head.rotation.y)*e;u.head.rotation.x+=((-.12+(.46-Math.max(-.25,Math.min(.25,rise*1.5)))*down+nod*down)*k-u.head.rotation.x)*e
 for(const l of u.legs)l.rotation.x*=1-Math.min(1,dt*4)
 // The tail flicks across the partner's face in bursts.
 G.sw=(G.sw??1)-dt;if(G.sw<0)G.sw=2+Math.random()*3.5;const w=G.sw<1.1?Math.sin(Math.PI*G.sw/1.1):0;u.tail.rotation.z=side*(.12+.55*w*Math.sin(t*8));u.tail.rotation.x=-.1+.35*w
}
function plainsHerd(p,herd,free,trees){
 const xs=p.map(q=>q[0]),zs=p.map(q=>q[1]),x0=Math.min(...xs),x1=Math.max(...xs),z0=Math.min(...zs),z1=Math.max(...zs),mates=[]
 // Of two places the herd takes the one nearer the path, and nobody walks up to a pair at rest.
 const clear=(x,z)=>free(x,z)&&!zeb.some(m=>(m.userData.roll!=null||m.userData.gr&&m.userData.gr.rest)&&Math.hypot(m.position.x-x,m.position.z-z)<3.4)
 const nearer=pick=>()=>{const a=pick(),b=pick();return a&&b&&nearest(...b).d<nearest(...a).d?b:a||b}
 const rnd=()=>{for(let i=0;i<60;i++){const x=x0+Math.random()*(x1-x0),z=z0+Math.random()*(z1-z0);if(clear(x,z))return [x,z]}return null}
 const near=()=>{if(!mates.length||Math.random()<.15)return rnd();let cx=0,cz=0;for(const m of mates){cx+=m.position.x;cz+=m.position.z}cx/=mates.length;cz/=mates.length
   for(let i=0;i<30;i++){const x=cx+(Math.random()-.5)*16,z=cz+(Math.random()-.5)*16;if(clear(x,z))return [x,z]}return rnd()}
 const zeb=[],home=nearer(rnd)();if(!home)return
 let foal=false;const spook={next:180+Math.random()*240,dir:0,id:0}
 const grEnd=g=>{const u=g.userData,o=u.gr&&u.gr.o;u.gr=null;if(o&&o.userData.gr&&o.userData.gr.o===g)o.userData.gr=null}
 const groom=(g,t,dt)=>{const u=g.userData,q=g.position
   if(!u.gr){if(!(u.mv<.05)||u.roll!=null||u.rb||Math.random()>=dt/90)return false
     const o=zeb.find(z=>z!==g&&!z.userData.gr&&!z.userData.rb&&z.userData.mv<.05&&z.userData.roll==null&&q.distanceTo(z.position)<9);if(!o)return false
     if(Math.random()<.6){
       const a=o.rotation.y,f=[Math.sin(a),Math.cos(a)],s=(q.x-o.position.x)*f[1]-(q.z-o.position.z)*f[0]<0?-1:1,x=o.position.x+f[0]*PAIR_AHEAD+f[1]*PAIR_SIDE*s,z=o.position.z+f[1]*PAIR_AHEAD-f[0]*PAIR_SIDE*s
       if(!free(x,z)||mates.some(m=>m!==g&&m!==o&&Math.hypot(m.position.x-x,m.position.z-z)<2))return false
       const stay=60+Math.random()*90;u.gr={o,rest:true,lead:true,s,left:stay+30,stay,go:30,ph:0};o.userData.gr={o:g,rest:true,s,left:stay+30};return true}
     const dur=20+Math.random()*25;u.gr={o,lead:true,s:Math.random()<.5?1:-1,left:dur+15,go:15,ph:0};o.userData.gr={o:g,lead:false,left:dur+15};return true}
   const G=u.gr,o=G.o,ou=o.userData,fx=Math.sin(o.rotation.y),fz=Math.cos(o.rotation.y);G.left-=dt;if(G.left<=0||!ou.gr){grEnd(g);return false}
   if(G.rest){
     const L=G.lead?G:ou.gr
     if(G.lead&&G.go>0){G.go-=dt;const w=G.go>0&&pairWalk(g,dt,G,free);if(!w){grEnd(g);return false}if(w==='there'){G.go=0;G.left=ou.gr.left=G.stay}plantHooves(g);return true}
     if(L.go>0){u.head.rotation.x*=1-Math.min(1,dt*2);u.head.rotation.y*=1-Math.min(1,dt*2);for(const l of u.legs)l.rotation.x*=1-Math.min(1,dt*3)}else pairRest(g,t,dt,G)
     plantHooves(g);return true}
   const e=Math.min(1,dt*3)
   if(G.lead&&G.go>0){G.go-=dt;if(G.go<=0){grEnd(g);return false}
     const tx=o.position.x+fx*1.5+fz*.6*G.s,tz=o.position.z+fz*1.5-fx*.6*G.s,dx=tx-q.x,dz=tz-q.z,d=Math.hypot(dx,dz)
     if(d>.12){g.rotation.y+=wrapA((d>.6?Math.atan2(dx,dz):o.rotation.y+Math.PI)-g.rotation.y)*Math.min(1,dt*2);const v=Math.min(d,.8*dt),nx=q.x+dx/d*v,nz=q.z+dz/d*v
       if(!free(nx,nz)){grEnd(g);return false}q.x=nx;q.z=nz;q.y=H(nx,nz);G.ph+=v/1.1*Math.PI*2;[0,Math.PI,Math.PI,0].forEach((p,i)=>u.legs[i].rotation.x=.3*Math.sin(G.ph+p));u.head.rotation.x+=(.1-u.head.rotation.x)*e;return true}
     const off=wrapA(o.rotation.y+Math.PI-g.rotation.y);g.rotation.y+=off*Math.min(1,dt*2);if(Math.abs(off)<.08)G.go=0;else return true}
   for(const l of u.legs)l.rotation.x*=1-e
   const on=G.lead||ou.gr.go<=0
   if(!on){u.head.rotation.x+=(0-u.head.rotation.x)*e;return true}
   const wx=o.position.x+fx*.5,wz=o.position.z+fz*.5,rel=Math.max(-1,Math.min(1,wrapA(Math.atan2(wx-q.x,wz-q.z)-g.rotation.y))),nib=Math.sin(t*.8+(G.lead?0:2))>0?.1*Math.sin(t*7):0
   u.head.rotation.y+=(rel-u.head.rotation.y)*e;u.head.rotation.x+=(.4+nib-u.head.rotation.x)*Math.min(1,dt*8);return true}
 for(const [kind,n] of herd)for(let k=0;k<n;k++){let st=null;for(let i=0;i<30&&!st;i++){const x=home[0]+(Math.random()-.5)*14,z=home[1]+(Math.random()-.5)*14;if(free(x,z))st=[x,z]}if(!st)st=rnd();if(!st)continue
   const o={zebra:{speed:1.1,pause:[5,16]},eland:{speed:1,pause:[6,18]},gazelle:{speed:.9,pause:[4,12]}}[kind]
   const ac=actor(()=>hoofedActor(st[0],st[1],kind,Math.random()*6.3),g=>{mates.push(g);if(kind==='zebra')zeb.push(g);const u=g.userData;let sw=0
     let run=0,del=0,seen=0,cur=0,ph=0,hd=0
     const R=roamer(g,p,{...o,leg:1,swing:.32,bob:.03,graze:1.9,turn:1,space:kind==='eland'?3.4:2.2,spot:nearer(near),atGoal:kind==='zebra'?dustStart:kind==='gazelle'?stotStart:null,extra:(g,t,dt,mode,a)=>{
       sw-=dt;if(sw<=0)sw=2+Math.random()*5;u.tail.rotation.z=sw<.8?.5*Math.sin(t*9):0;u.tail.rotation.x=-.1
       if(kind==='zebra'){if(u.roll==null)plantHooves(g);dust(g,t,dt,free,mates)}if(kind==='gazelle')stot(g,dt,free)}})
     return (a,t,dt)=>{
       if(mates[0]===g){spook.next-=dt;if(spook.next<=0){spook.next=240+Math.random()*300;spook.id++;spook.dir=Math.random()*6.3;stir(g.position.x,g.position.z,6)}}
       if(spook.id!==seen){seen=spook.id;if(u.roll==null&&u.st==null){grEnd(g);if(u.rb){u.rb=null;u.body.rotation.z=0;u.head.rotation.y=0}run=3.5+Math.random()*1.5;del=Math.random()*.5;hd=spook.dir+(Math.random()-.5)*.6}}
       if(run<=0){if(kind==='zebra'&&(groom(g,t,dt)||zebraRub(g,t,dt,trees,free)))return;const px=g.position.x,pz=g.position.z;R(a,t,dt);u.mv=Math.hypot(g.position.x-px,g.position.z-pz)/Math.max(dt,1e-3);return}
       if(del>0){del-=dt;u.head.rotation.x=-.3;u.head.rotation.y=0;return}
       run-=dt;cur+=((run>1.2?5:run*4)-cur)*Math.min(1,dt*2.5);g.rotation.y+=wrapA(hd-g.rotation.y)*Math.min(1,dt*3)
       const q=g.position,nx=q.x+Math.sin(g.rotation.y)*cur*dt,nz=q.z+Math.cos(g.rotation.y)*cur*dt
       if(free(nx,nz)){q.x=nx;q.z=nz}else hd+=dt*2.5
       ph+=dt*1.8*Math.min(1,cur/2+.3);const f=ph*Math.PI*2,k=Math.min(1,cur/3)
       ;[.3,.55,0,.3].forEach((o,i)=>u.legs[i].rotation.x=.6*k*Math.sin(f-o*Math.PI*2))
       q.y=H(q.x,q.z)+.08*k*Math.abs(Math.sin(f));u.body.rotation.x=.06*k*Math.sin(f);u.head.rotation.x=-.2;u.tail.rotation.x=.5
       if(run<=0){u.body.rotation.x=0;cur=0;q.y=H(q.x,q.z)}}})
   if(kind==='zebra'&&k===0&&!foal){foal=true;actor(()=>{const g=hoofedActor(st[0]+1.5,st[1]+1,kind,Math.random()*6.3,true);g.scale.setScalar(.62);return g},g=>{const u=g.userData,mom=ac.g,fs={},side=Math.random()<.5?1:-1;let sw=0,nn=60+Math.random()*120,ns=0,still=0,mx=0,mz=0
     const base=follower(g,mom,{stride:1.05,speed:1.3,swing:.36,off:[1.4,-.3],state:fs,extra:(g,t,dt,mode)=>{plantHooves(g);sw-=dt;if(sw<=0)sw=1.5+Math.random()*4;u.tail.rotation.z=sw<.8||ns>0?.6*Math.sin(t*10):0
       u.head.rotation.x=mode==='walk'?0:.25+.15*Math.sin(t*.3);u.head.rotation.y=mode==='walk'?0:.5*Math.sin(t*.4)}})
     return (a,t,dt)=>{const m=mom.position,d=Math.hypot(m.x-mx,m.z-mz);mx=m.x;mz=m.z;still=d<.005?still+dt:0;nn-=dt
       if(ns<=0&&nn<=0&&still>3&&!mom.userData.gr&&mom.userData.roll==null){ns=25+Math.random()*20;nn=180+Math.random()*240}
       if(ns>0&&(still<.5||mom.userData.roll!=null)){ns=0;nn=Math.max(nn,60)}
       if(ns>0)ns-=dt;fs.off=ns>0?[.44*side,-.12]:null;fs.face=ns>0?Math.atan2(-.8*side,-.6):0
       base(a,t,dt)
       // Keep out of the way of a rolling zebra.
       for(const z of zeb)if(z.userData.roll!=null){const q=g.position,dx=q.x-z.position.x,dz=q.z-z.position.z,d=Math.hypot(dx,dz)||1,v=Math.min(1.6*dt,2.2-d);if(v>0&&free(q.x+dx/d*v,q.z+dz/d*v)){q.x+=dx/d*v;q.z+=dz/d*v;q.y=H(q.x,q.z)}}
       if(ns>0){const ra=mom.rotation.y,tx=m.x+Math.cos(ra)*.44*side-Math.sin(ra)*.12,tz=m.z-Math.sin(ra)*.44*side-Math.cos(ra)*.12,q=g.position,dx=tx-q.x,dz=tz-q.z,dd=Math.hypot(dx,dz)
         if(dd<.8){const k=Math.min(1,dt*1.5);q.x+=dx*k;q.z+=dz*k;q.y=H(q.x,q.z)
           if(Math.abs(wrapA(ra+fs.face-g.rotation.y))<.4){const ux=m.x-Math.sin(ra)*.45,uz=m.z-Math.cos(ra)*.45,rel=Math.max(-.8,Math.min(.8,wrapA(Math.atan2(ux-q.x,uz-q.z)-g.rotation.y)))
             u.head.rotation.y=rel;u.head.rotation.x=-.15+.06*Math.max(0,Math.sin(t*5))}}}}})}}
}

// Outback kangaroo yard (OpenStreetMap fence way 1127416757 with the "Kangaroo" node at its east tip; the aerial shows an
// open dirt-and-grass yard with a few trees): a small mob of grey kangaroos. Moving any distance they hop on both hind
// feet together, tail lifted as a counterweight, about two hops a second, each hop a metre and more. Grazing they shuffle
// slowly on all fours with the tail as a fifth leg (forepaws and tail down, both hind feet swung forward together). They
// stand upright to look about, ears turning, and often lounge on one side propped on an elbow. Guesses: that this yard
// holds kangaroos at all (OSM names it; species and numbers guessed), the mob size, how long they graze and lounge.
// A mother carries a joey in her pouch. It looks out over the rim, turning its head and ears, sinks back in for a while,
// and ducks low while she hops. Sources and guesses are in habitats/kangaroo.md.
function kangarooHead(h,fur,pale,dark){
 B(h,fur,0,.06,.04,.075,.075,.09,round);B(h,fur,0,.03,.14,.045,.04,.07,round);B(h,dark,0,.045,.205,.022,.018,.014)
 return [-1,1].map(sx=>{
   B(h,pale,sx*.055,.07,.078,.016,.014,.042);B(h,dark,sx*.059,.089,.088,.013)
   return limb(h,sx*.038,.112,.009,q=>{
     B(q,fur,0,.059,-.017,.03,.081,.02,round);B(q,pale,0,.064,-.003,.02,.059,.01)
   })
 })
}
function kangarooJoey(u,body,fur,pale,dark){
 // The full pouch, open at the top, with a soft rim.
 B(body,fur,0,.075,.098,.125,.15,.112,round);B(body,pale,0,.1,.13,.098,.125,.095,round)
 const rim=add(body,new T.TorusGeometry(1,.17,7,18),fur,0,.205,.158,.071,.056,.071);rim.rotation.x=1.15
 B(body,dark,0,.2,.158,.063,.012,.05,round).rotation.x=-.42
 u.joey=limb(body,0,.17,.155,j=>{
   L(j,fur,[0,-.09,-.01],[0,.03,.01],.036);for(const sx of [-1,1]){L(j,fur,[sx*.034,-.03,.01],[sx*.041,.035,.052],.012);B(j,dark,sx*.041,.036,.062,.012,.009,.016)}
   u.joeyHead=limb(j,0,.055,.018,h=>{u.joeyEars=kangarooHead(h,'#97836e',pale,dark)});u.joeyHead.scale.setScalar(.6)
 })
}
function joeyPeek(u,t,dt,mode,a){
 const j=u.joey;if(!j)return
 const q=u.peek||(u.peek={up:1,left:15+Math.random()*25,out:1,look:0,yaw:0,wait:0})
 q.left-=dt;if(q.left<=0){q.up=q.up?0:1;q.left=q.up?25+Math.random()*45:12+Math.random()*20}
 // Low in the pouch while she hops; otherwise up and looking.
 const want=mode==='walk'?Math.min(q.up,.28):q.up;q.out+=(want-q.out)*Math.min(1,dt*(want<q.out?4:1.6))
 q.wait-=dt;if(q.wait<=0){q.wait=1.2+Math.random()*3.5;q.look=(Math.random()-.5)*1.7;q.tip=(Math.random()-.4)*.35}
 q.yaw+=(q.look-q.yaw)*Math.min(1,dt*4)
 const k=q.out;j.position.y=.17-.17*(1-k);j.position.z=.178-.123*(1-k);j.visible=k>.06
 // Level the head as she leans over to graze.
 const lean=u.body.rotation.x;u.joeyHead.rotation.x=-Math.min(1.35,lean*.85)+(q.tip||0)*k+.25*(1-k);u.joeyHead.rotation.y=q.yaw*k
 u.joeyEars.forEach((ear,i)=>{ear.rotation.z=(i?-1:1)*(.24+.14*S(t*3.1+i*2));ear.rotation.x=.16-1.1*(1-k)+.12*S(t*2.3+i*4)})
}
function kangarooActor(x,z,a,s,mother=false){
 const fur='#8a7a6a',pale='#cdbfae',dark='#3b322c',g=group(scene,x,H(x,z),z,a);g.scale.setScalar(s)
 const body=g.userData.body=limb(g,0,.5,0,b=>{
   B(b,fur,0,.106,-.017,.156,.202,.171,round);B(b,fur,0,.272,.015,.143,.245,.142,round)
   B(b,fur,0,.47,.047,.085,.154,.096,round);B(b,pale,0,.249,.083,.104,.207,.093,round)
   for(const sx of [-1,1])g.userData['arm'+sx]=limb(b,sx*.091,.424,.083,q=>{
     const elbow=[sx*.019,-.12,-.025]
     L(q,fur,[0,0,0],elbow,.035);B(q,fur,...elbow,.037);L(q,fur,elbow,[0,-.195,.084],.024)
     B(q,dark,0,-.204,.095,.027,.025,.039)
     for(const i of [-1,0,1])B(q,dark,.013*i,-.22,.112,.008,.016,.024)
   })})
 g.userData.head=limb(body,0,.56,.06,h=>{
   g.userData.ears=kangarooHead(h,fur,pale,dark)
 })
 if(mother)kangarooJoey(g.userData,body,fur,pale,dark)
 g.userData.hind=[-1,1].map(sx=>limb(g,sx*.1,.5,-.02,q=>{
   B(q,fur,0,-.112,.07,.093,.195,.113,round).rotation.x=-.52
   L(q,fur,[0,-.19,.13],[0,-.25,.16],.066);B(q,fur,0,-.25,.15,.064)
   L(q,fur,[0,-.25,.16],[0,-.45,-.07],.035);B(q,fur,0,-.45,-.07,.039)
   B(q,fur,0,-.467,.032,.038,.033,.149,round)
   B(q,dark,0,-.477,.185,.029,.023,.082,round);B(q,dark,sx*.023,-.476,.159,.017,.019,.069)
 }))
 g.userData.tail=limb(g,0,.4,-.12,q=>{
   const points=[[0,.099,.061],[0,-.079,-.17],[0,-.239,-.412],[0,-.336,-.672],[0,-.38,-.896]]
   const radii=[.095,.077,.053,.031,.015]
   for(let i=1;i<points.length;i++){
     const a=points[i-1],b=points[i],d=new V(...b).sub(new V(...a))
     const seg=B(q,fur,0,(a[1]+b[1])*.5,(a[2]+b[2])*.5,1,d.length(),1,new T.CylinderGeometry(radii[i],radii[i-1],1,10))
     seg.quaternion.setFromUnitVectors(new V(0,1,0),d.normalize());B(q,fur,...b,radii[i])
   }
 })
 g.userData.legs=[]
 g.userData.species='kangaroo'
 return g
}
// Fit the planted feet to the local terrain plane in the animal's heading.
function kangarooGround(g,lift=0){
 const p=g.position,s=g.scale.x,f=Math.sin(g.rotation.y),c=Math.cos(g.rotation.y),d=.45*s
 const slope=(x,z)=>(H(p.x+x*d,p.z+z*d)-H(p.x-x*d,p.z-z*d))/(2*d)
 g.rotation.x=-Math.atan(slope(f,c))
 g.rotation.z=Math.atan(slope(c,-f)*Math.cos(g.rotation.x))
 p.y=H(p.x,p.z)+lift
}
function kangarooLife(g,t,dt,mode,a){
 const u=g.userData,body=u.body,head=u.head,[hl,hr]=u.hind,tail=u.tail,p=g.position,s=g.scale.x
 if(a.kx==null){a.kx=p.x;a.kz=p.z;a.hd=0}
 const moved=Math.hypot(p.x-a.kx,p.z-a.kz);a.kx=p.x;a.kz=p.z
 if(mode!==a.km){a.step=null;a.km=mode;a.lz=mode==='look'&&Math.random()<.35;a.st=2+Math.random()*3}
 a.lw=Math.max(0,Math.min(1,(a.lw||0)+(a.lz&&mode==='look'?dt/1.5:-dt/1)));u.lounge=a.lw
 let pitch=.45,lift=0,leg=0,tl=0,arm=.15,hx=null,swing=0
 if(mode==='walk'&&moved>0){a.hd+=moved;const q=(a.hd/(1.25*s))%1,air=Math.min(1,q/.72)
   const jump=Math.sin(Math.PI*air);lift=.3*s*jump;leg=.5*jump*Math.cos(2*Math.PI*q);tl=.24*jump;pitch=1.12+.08*Math.sin(2*Math.PI*q);arm=.5}
 else if(mode==='graze'){a.st-=dt;if(a.st<=0)a.st=2.5+Math.random()*4
   // Forepaws and tail support the hips as the hind feet swing together.
   // The time and reach are estimates. Reject the whole step near a fence.
   if(a.st<.8){
     const f=Math.sin(g.rotation.y),c=Math.cos(g.rotation.y),d=.22*s
     if(!a.step){
       const x=p.x+f*d,z=p.z+c*d
       a.step={x:p.x,z:p.z,go:(!u.yard||insideBy(x,z,u.yard,1.1*s))&&trunkGap(x,z)>.45*s&&trunkGap(x+f*.6*s,z+c*.6*s)>.3*s}
     }
     if(a.step.go){
       const q=1-a.st/.8,advance=d*q*q*(3-2*q)
       p.x=a.kx=a.step.x+advance*f;p.z=a.kz=a.step.z+advance*c
       swing=Math.sin(Math.PI*q)**2
     }
   }else a.step=null
   pitch=1.948+.004*S(t*6);arm=.51-pitch;hx=1.63-pitch+.02*S(t*6)}
 else{pitch=a.lz?.45:.22+.05*Math.sin(t*.3+a.seed);hx=-pitch+.05*Math.sin(t*.5)}
 const e=Math.min(1,dt*(mode==='walk'?10:3))
 a.kp=(a.kp==null?pitch:a.kp)+(pitch-(a.kp==null?pitch:a.kp))*e;body.rotation.x=a.kp
 // The airborne leg angle returns to zero at touchdown, without easing lag.
 hl.rotation.x=hr.rotation.x=leg
 for(const l of u.hind){l.position.y=.5+.065*swing;l.position.z=-.02+.085*swing}
 tail.rotation.x+=(tl-tail.rotation.x)*Math.min(1,dt*10)
 for(const k of [-1,1])u['arm'+k].rotation.x+=(arm-u['arm'+k].rotation.x)*e
 head.rotation.x=hx!=null?hx:-a.kp*.7+head.rotation.x*.3
 u.ears.forEach((ear,i)=>{ear.rotation.z=(i===0?1:-1)*(.22+.1*S(t*2.2+a.seed+i));ear.rotation.x=-.14+.12*S(t*1.7+a.seed*5+i)})
 kangarooGround(g,lift)
 if(a.lw>0){const k=a.lw*a.lw*(3-2*a.lw),sd=Math.sin(a.seed*7)>0?1:-1
   body.rotation.z=sd*1.25*k;body.position.y=.5-.373*k;body.position.x=-sd*.12*k;body.rotation.x=a.kp*(1-k)+.25*k
   for(const l of u.hind){l.rotation.z=sd*1.1*k;l.position.y=.5*C(1.1*k)+.032*S(1.1*k)}tail.rotation.z=0;head.rotation.z=-sd*1.05*k;head.rotation.x=.1*k+head.rotation.x*(1-k)}
 else if(body.rotation.z){body.rotation.z=0;body.position.set(0,.5,0);for(const l of u.hind){l.rotation.z=0;l.position.y=.5}tail.rotation.z=0;head.rotation.z=0}
 kangarooGroom(u,t,dt,mode,a);joeyPeek(u,t,dt,mode,a)
}
// Grooming (SDZWA Library fact sheet "Western Gray Kangaroo", Behavior & Ecology, last updated 2026-01-14: "Head, ears,
// and back frequently nibbled or raked with paws"). Standing about, a kangaroo every 25-60 s grooms for 4-8 s: it rakes
// its head and ear with one forepaw, head tipped into the scratch, or turns its head right round to nibble along its back.
// Estimates: how often and how long, the poses, which it does more (raking 60%).
function kangarooGroom(u,t,dt,mode,a){const head=u.head,body=u.body
 if(mode==='look'&&a.lw<.1){a.gn=(a.gn??15+Math.random()*30)-dt;if(a.gn<=0&&!a.gr){a.gr=4+Math.random()*4;a.gw=Math.random()<.6?'rake':'nib';a.gs=Math.random()<.5?1:-1;a.hy0=head.rotation.y}}
 else if(a.gr)a.gr=Math.min(a.gr,.4)
 if(!a.gr){for(const k of [-1,1])u['arm'+k].rotation.z*=.85;body.rotation.y*=.85;u.grm=0;return}
 a.gr=Math.max(0,a.gr-dt);a.gt=(a.gt||0)+dt;const e=Math.min(1,a.gr/.5,a.gt/.5);u.grm=a.gw
 if(!a.gr){a.gt=0;a.gn=25+Math.random()*35}
 if(a.gw==='rake'){const arm=u['arm'+a.gs],w=Math.sin(t*14);arm.rotation.x=arm.rotation.x*(1-e)+(-2.5+.25*w)*e;arm.rotation.z=-a.gs*.5*e;head.rotation.z=a.gs*.35*e;head.rotation.x=head.rotation.x*(1-e)+.25*e}
 else{const n=Math.sin(t*9);head.rotation.y=(a.hy0||0)*(1-e)+a.gs*2.1*e;head.rotation.x=head.rotation.x*(1-e)+(.5+.08*n)*e;body.rotation.y=a.gs*.3*e}}
// Boxing (SDZWA Library fact sheet "Western Gray Kangaroo", Behavior & Ecology, updated 2026-01-14: "Ritualized fighting
// or 'boxing' exhibited by males"; "Rise high on hind legs and use sharp front claws to slash at opponent"; "Hold head
// away from opponent to avoid cuts"; "Groom and scratch themselves during breaks in the fights"; "Winner decided when one
// animal retreats"; also "short 'play fights' between ... two young males"). Every several minutes, when the two big
// males are idle near each other, one shuffles up face to face with the other and both rear up tall on their hind legs
// and tails and paw and rake at each other's head and shoulders for 8-14 s, heads drawn back, then they part. Estimates:
// which two are males (the two largest), how often, how long, the pawing rate; no kicks or bites.
function kangarooBox(g,t,dt,mode,a,herd){const u=g.userData,p=g.position;u.km=mode
 if(!u.bx){if(!u.male||mode!=='look'||u.lounge>0)return false;u.bn=(u.bn??60+Math.random()*120)-dt;if(u.bn>0)return false;u.bn=20
   const o=herd.find(h=>h!==g&&h.userData.male&&!h.userData.bx&&h.userData.km==='look'&&!h.userData.lounge&&h.position.distanceTo(p)<6);if(!o)return false
   const q=o.position,d=Math.hypot(p.x-q.x,p.z-q.z)||1,r=.8*(g.scale.x+o.scale.x)/2,to=[q.x+(p.x-q.x)/d*r,q.z+(p.z-q.z)/d*r];if((u.yard&&!insideBy(...to,u.yard,1.1*g.scale.x))||trunkGap(to[0],to[1])<.5)return false
   const dur=8+Math.random()*6;u.bx={o,lead:1,go:8,to,dur,k:0};o.userData.bx={o:g,lead:0,dur,k:0};u.bn=240+Math.random()*240;o.userData.bn=240+Math.random()*240;return true}
 const B=u.bx,o=B.o,ob=o.userData.bx;if(!ob||ob.o!==g){u.bx=null;u.boxing=0;return false}
 const q=o.position,face=Math.atan2(q.x-p.x,q.z-p.z);g.rotation.y+=wrapA(face-g.rotation.y)*Math.min(1,dt*4);p.y=H(p.x,p.z)
 if(B.lead&&B.go>0){B.go-=dt;const dx=B.to[0]-p.x,dz=B.to[1]-p.z,d=Math.hypot(dx,dz);if(d>.05&&B.go>0){const v=Math.min(d,.9*dt),nx=p.x+dx/d*v,nz=p.z+dz/d*v
   if((u.yard&&!insideBy(nx,nz,u.yard,1.1*g.scale.x))||trunkGap(nx,nz)<.45*g.scale.x){u.bx=o.userData.bx=null;return false}
   p.x=nx;p.z=nz;kangarooGround(g);return true}B.go=0}
 if(!B.lead&&ob&&o.userData.bx.lead&&o.userData.bx.go>0)return true
 B.k+=dt;const w=Math.max(0,Math.min(1,B.k/.8,(B.dur-B.k)/.8)),body=u.body,head=u.head,s=g.scale.x,ph=B.lead?0:1.7
 body.rotation.x=.45*(1-w)-.05*w;a.kp=body.rotation.x;kangarooGround(g)
 for(const k of [-1,1]){const arm=u['arm'+k],c=Math.sin(t*6.5+ph+(k>0?Math.PI:0));arm.rotation.x=.15*(1-w)+(-1.55+.5*c)*w;arm.rotation.z=-k*.2*w}
 head.rotation.x=-.4*w;head.rotation.y=.35*Math.sin(t*1.4+ph)*w;u.tail.rotation.x=0;u.boxing=w>.5?1:0
 for(const l of u.hind)l.rotation.x*=1-Math.min(1,dt*5)
 if(B.k>=B.dur){u.bx=null;u.boxing=0;if(o.userData.bx&&o.userData.bx.o===g){o.userData.bx=null;o.userData.boxing=0}}
 return true}
AREA_HOOKS.push([35,48,()=>{const r=data.rails.find(q=>Math.abs(q[1][0][0]+15.08)<.2&&Math.abs(q[1][0][1]-66.11)<.2);if(!r)return
 const poly=[[37,47],[46.4,40.7],[46.8,35.2],[70,28.9],[71.7,31.3],[73.8,41.3],[70.5,45.2],[71.2,46.5],[57.6,53.4],[41.2,59.4],[37,47]],herd=[],xs=poly.map(q=>q[0]),zs=poly.map(q=>q[1]),x0=Math.min(...xs),x1=Math.max(...xs),z0=Math.min(...zs),z1=Math.max(...zs)
 // The mob likes the open north-east corner, where the planting along the fence leaves a gap to see in, the mother most of all.
 const lawn=(like,s)=>()=>{for(let i=0;i<60;i++){const open=i<20&&Math.random()<like,an=Math.random()*6.283,d=4.2*Math.sqrt(Math.random()),x=open?61.5+Math.cos(an)*d:x0+Math.random()*(x1-x0),z=open?34.7+Math.sin(an)*d*.4:z0+Math.random()*(z1-z0);if(insideBy(x,z,poly,1.3*s)&&trunkGap(x,z)>.8*s)return [x,z]}return null}
 for(const [x,z,a,s] of [[55,40,2.2,1.1],[50,44,1.4,.95],[52,49,-.6,1],[59,45,.5,.9],[62,38,3,.8]])if(insideBy(x,z,poly,1))
   roam(()=>{const g=kangarooActor(x,z,a,s,s===.95);g.userData.yard=poly;g.userData.male=s>=1;herd.push(g);return g},poly,{speed:2.6,stride:1.25,swing:0,bob:0,graze:.6,pause:[8,25],turn:2.5,space:1.5,margin:1.1*s,spot:lawn(s===.95?.85:.3,s),
     extra:(g,t,dt,mode,a)=>{if(kangarooBox(g,t,dt,mode,a,herd))return;kangarooLife(g,t,dt,mode,a)},rise:g=>{const b=g.userData.bx;return b?(b.lead&&b.go>0?b.go:Math.max(.3,b.dur-b.k))+.3:g.userData.lounge>.2?1.6:0}})}])

// The greater one-horned rhino in Urban Jungle's loop yard. He takes browse with his gripping upper lip, then soaks in the
// pool. Sources and guesses: habitats/rhino.md.
const RHINO_POOL=[28.6,57.6,4.2,3.2],RHINO_BROWSE=[21.4,53.6,2.214]
const rhinoWet=(x,z)=>{const [a,b,c,d]=RHINO_POOL,r=Math.hypot((x-a)/c,(z-b)/d),q=Math.max(0,Math.min(1,(1-r)/.62));return q*q*(3-2*q)}
function rhinoActor(x,z,a){
 // The origin is on the ground under the middle of the body. Plate edges are steps in the profile, as the skin folds are.
 const g=group(scene,x,H(x,z),z,a),u=g.userData,c='#857870',e='#6a5f59',l='#8e8177',HIP=.86
 u.body=limb(g,0,0,0,b=>{stockProfile(b,c,[[-1.44,1.2,.05,.09],[-1.38,1.16,.3,.36],[-1.2,1.14,.5,.53],[-.95,1.13,.61,.61],[-.7,1.12,.655,.635,e],[-.68,1.11,.6,.59],[-.3,1.06,.65,.62],[.1,1.05,.655,.62],[.42,1.09,.61,.61],[.44,1.13,.655,.645,l],[.7,1.17,.62,.63,l],[.95,1.19,.52,.56,e],[.968,1.19,.45,.5],[1.1,1.2,.42,.47,e],[1.117,1.2,.37,.42],[1.3,1.2,.3,.35]])
   for(const s of [-1,1]){B(b,l,s*.5,.98,.66,.17,.36,.27,round);B(b,l,s*.46,1,-1,.19,.4,.33,round);L(b,e,[s*.63,.92,-.72],[s*.5,.8,-1.3],.022);L(b,e,[s*.6,.72,.5],[s*.55,.66,.86],.022)
     for(let i=0;i<26;i++){const q=i*2.4,r=Math.sqrt((i+.5)/26);B(b,'#a2958a',s*(.645-.09*r*r),1.02+.3*r*Math.sin(q),(i%2?.66:-1)+.22*r*Math.cos(q),.014,.017,.017)}}
   for(const y of [.86,.74])B(b,e,0,y,1.03,.3,.05,.13,round)})
 u.head=limb(g,0,1.24,1.2,h=>{const k=group(h);k.rotation.x=.5
   stockProfile(k,c,[[-.1,0,.25,.3],[.08,.01,.265,.3],[.2,-.01,.24,.255,e],[.218,-.01,.225,.245],[.42,-.03,.18,.2],[.58,-.045,.155,.17],[.72,-.06,.145,.15],[.8,-.075,.115,.115],[.84,-.08,.03,.04]])
   L(k,'#5b524b',[0,.06,.665],[0,.33,.635],.105,cone);B(k,'#665a50',0,.11,.665,.088,.075,.1,round);B(k,'#6b6058',0,.09,.67,.1,.04,.12,round)
   for(const s of [-1,1]){B(k,e,s*.187,.065,.4,.028,.034,.045,round);B(k,'#17110e',s*.206,.068,.405,.016);B(k,'#3a312d',s*.115,-.03,.775,.022,.028,.03,round);B(k,c,s*.17,-.13,.1,.1,.15,.17,round)}
   B(k,'#4a403b',0,-.155,.7,.1,.012,.1,round)})
 const front=(p,build)=>{const k=group(u.head);k.rotation.x=.5;const j=limb(k,...p,build);u.head.add(k);return j}
 u.lip=front([0,-.115,.79],p=>{B(p,'#7a6c65',0,-.005,.02,.085,.05,.05,round);L(p,'#6f625b',[0,-.01,.035],[0,-.055,.1],.042,cone);B(p,'#6f625b',0,-.045,.085,.024,.024,.03,round)});u.tip=limb(u.lip,0,-.075,.085,()=>{})
 u.jaw=front([0,-.17,.42],p=>{B(p,c,0,-.035,.16,.105,.055,.22,round);B(p,'#7a6c65',0,-.03,.33,.075,.035,.06,round)})
 u.ears=[-1,1].map(s=>front([s*.15,.24,.02],p=>{L(p,c,[0,-.03,0],[s*.03,.13,0],.05);B(p,c,s*.035,.15,0,.055,.09,.03,round);B(p,'#4b403b',s*.035,.15,.02,.036,.07,.02,round);for(let i=-1;i<2;i++)L(p,'#8a5a34',[s*.035+i*.018,.22,0],[s*.045+i*.028,.275,-.005],.009,cone)}))
 u.tail=limb(g,0,1.32,-1.4,p=>{L(p,c,[0,0,0],[0,-.55,-.05],.032);L(p,'#2b2421',[0,-.5,-.045],[0,-.68,-.05],.028)})
 u.legs=[[-.36,.72],[.36,.72],[-.36,-.98],[.36,-.98]].map(([lx,lz],i)=>{const m=limb(g,lx,HIP,lz,p=>{const hind=i>1,b=group(p);hoofHide(b,[[-.8,.02,.155,.17,e],[-.74,.015,.15,.165,c],[-.55,hind?-.03:.005,.125,.14,c],[-.4,hind?-.02:.02,.145,.16,c],[-.2,0,.185,.215,c],[.1,0,.21,.27,c]]);B(p,'#5f5550',0,-.815,.02,.165,.045,.185,round);for(const [t,w] of [[-.1,.05],[0,.065],[.1,.05]])B(p,'#d8cdbb',t,-.825,.17-Math.abs(t)*.35,w*.75,.032,.028,round)});m.userData.z=lz;return m})
 u.species='Greater one-horned rhino';return g}
function rhinoYard(){
 const [px,pz,pa,pb]=RHINO_POOL,[bx,bz,ba]=RHINO_BROWSE,rnd=(a,b)=>a+Math.random()*(b-a),sm=q=>{q=Math.max(0,Math.min(1,q));return q*q*(3-2*q)};let wl=-1e9
 for(let i=0;i<24;i++){const q=i*.2618;for(const f of [.4,.98])wl=Math.max(wl,H(px+pa*f*Math.cos(q),pz+pb*f*Math.sin(q))+.03)}
 // Pool rim, the artificial rock behind it with a thin fall of water, a pulled root to lean on.
 for(let i=0;i<34;i++){const q=i*.1848,x=px+(pa+.22)*Math.cos(q),z=pz+(pb+.22)*Math.sin(q);B(scene,i%3?'#cbbfa9':'#bfb29b',x,Math.max(wl-.09,H(x,z)-.02),z,.46,.11,.46,round)}
 for(const [x,z,y,s] of [[px+3.3,pz+2.9,.5,1.1],[px+2.1,pz+3.8,.8,1.35],[px+.5,pz+4.3,.55,1.15],[px+4.4,pz+1.6,.25,.8]])B(scene,x>px+3?'#a48a6c':'#b39a7a',x,H(x,z)+y,z,s,s*.85,s*.85,round)
 L(scene,'#e6eeea',[px+1.55,wl+1.35,pz+2.72],[px+1.35,wl,pz+2.35],.09);L(scene,'#d3dfdb',[px+1.75,wl+1.25,pz+2.78],[px+1.6,wl,pz+2.45],.06)
 const pool=actor(()=>{const g=group(scene,px,wl,pz);B(g,'#66652f',0,-.03,0,pa,.03,pb,round);if(!cpu)rhinoWater(g,pa,pb);g.userData.species='water';return g},()=>()=>{});ACTORS.delete(pool)
 // Cables on black posts close off the kangaroos' half.
 {const P=[[35.6,46.3],[37.2,50.4],[38.9,54.8],[40.6,59.2]];P.forEach(([x,z],i)=>{const y=H(x,z);L(scene,'#26282a',[x,y-.1,z],[x,y+1.45,z],.1);if(i){const [u,v]=P[i-1],w=H(u,v);for(const h of [.4,.85,1.3])L(scene,'#8b8f90',[u,w+h,v],[x,y+h,z],.014)}})}
 // The browse post: leafy branches hang from a bracket at mouth height.
 const fx=bx+2.15*Math.sin(ba),fz=bz+2.15*Math.cos(ba),fy=H(fx,fz),sx=Math.cos(ba),cz=-Math.sin(ba),qx=fx+.4*Math.sin(ba),qz=fz+.4*Math.cos(ba);yardObstacle(qx,qz,.3);L(scene,'#26282a',[qx,H(qx,qz)-.1,qz],[qx,fy+1.75,qz],.075);L(scene,'#6b6f70',[qx,fy+1.62,qz],[fx-.13*Math.sin(ba),fy+1.62,fz-.13*Math.cos(ba)],.03);L(scene,'#6b6f70',[fx-.42*sx-.13*Math.sin(ba),fy+1.62,fz-.42*cz-.13*Math.cos(ba)],[fx+.42*sx-.13*Math.sin(ba),fy+1.62,fz+.42*cz-.13*Math.cos(ba)],.03)
 const twigs=[];for(let i=0;i<8;i++){const o=(i-3.5)*.1,x=fx+o*sx-.13*Math.sin(ba),z=fz+o*cz-.13*Math.cos(ba),y=fy+1.6;twigs.push({at:new V(x,y,z),yaw:0,g:limb(scene,x,y,z,p=>{L(p,'#6a4f33',[0,0,0],[.02*(i%3-1),-.62,0],.011);for(let j=0;j<13;j++){const q=j*2.4;B(p,j%3?'#4c8a35':'#6ba548',.055*Math.cos(q),-.16-.036*j,.055*Math.sin(q),.03,.05,.008,round).rotation.set(.4*Math.sin(q),q,.7)}})})}
 return [pool,actor(()=>rhinoActor(bx,bz,ba),g=>{const u=g.userData,p=g.position,tip=new V(),hang=new V(),out=[[25.6,56.4],[px,pz]],back=[[23.2,59],[17.7,56.6],[bx,bz]],home=[14.6,61.4]
   let mode='browse',k=0,left=1.2,bites=0,tw=null,ry=ba,ph=0,spd=0,route=[],drop=0,want=0,lift=0,hx=0,hy=0,lip=0,jaw=0,chew=0,ring=null,step=0,pitch=0,rk=0,then='';const ears=[0,0],aim=[0,0];let ew=1
   if(!cpu){ring=new T.Mesh(new T.RingGeometry(.93,1,40),new T.MeshBasicMaterial({color:'#e6e8c8',transparent:true,opacity:0,depthWrite:false}));ring.rotation.x=-Math.PI/2;g.add(ring);u.rg=ring}
   const night=()=>{const h=habitatClock().hour;return h<7||h>=18},go=(pts,next)=>{route=pts.map(q=>[...q]);then=next;mode='walk';k=0;want=0}
   return (a,t,dt)=>{k+=dt;let HX=.02,HY=0,LI=0,JA=0,V0=0,W=0,f=2.4
     if(mode==='walk'){
       if(drop>.04)want=0;else{const [gx,gz]=route[0],dx=gx-p.x,dz=gz-p.z,d=Math.hypot(dx,dz);let o=wrapA(Math.atan2(dx,dz)-ry);const last=route.length===1;W=Math.max(-.55,Math.min(.55,o*1.6));V0=.85*Math.max(0,Math.cos(o))**3*(last?Math.min(1,.25+d*.7):1);if(Math.abs(o)>1.2)V0=0
         if(d<(last?.07:.6)){route.shift();if(!route.length){mode='turn';k=0}}HX=.14+.03*Math.sin(ph*12.566)}}
     else if(mode==='turn'){const to=then==='browse'?ba:then==='soak'?1.42:2.5,o=wrapA(to-ry);W=Math.max(-.5,Math.min(.5,o*1.6));if(Math.abs(o)<.012){mode=then;k=0;left=then==='soak'?rnd(30,50):then==='browse'?1:30;bites=0}}
     else if(mode==='browse'){
       // Reach, curl the lip round a twig, pull it free, then draw it in while chewing.
       if(!tw){HX=.1;if(k>left){const n=twigs.filter(q=>q.g.visible);if(bites>=8||!n.length||night())go(night()?[home]:out,night()?'sleep':'soak');else{tw=n[Math.floor(Math.random()*n.length)];tw.st='reach';k=0}}}
       else{hang.copy(tw.at);hang.y-=.5;const face=wrapA(Math.atan2(hang.x-p.x-1.2*Math.sin(ry),hang.z-p.z-1.2*Math.cos(ry))-ry);
         if(tw.st==='reach'){HY=face;HX=-.63;LI=k>.7?-.55:0;if(k>1.6){tw.st='grip';k=0}}
         else if(tw.st==='grip'){HY=face;HX=-.63;LI=.75*sm(k/.5);f=3;if(k>.8){tw.st='pull';k=0;tw.g.userData.free=true}}
         else if(tw.st==='pull'){HX=.12;HY=(face>0?-1:1)*.22;LI=.75;f=4;if(k>.9){tw.st='chew';k=0;chew=rnd(5,7.5)}}
         else{HX=.1+.03*Math.sin(t*5.6);const c=Math.sin(t*5.6);JA=.13+.12*c;LI=.35+.4*Math.sin(t*3.1);f=5;if(k>chew){tw.g.visible=false;tw.g.scale.setScalar(1);tw=null;bites++;k=0;left=rnd(.8,2.6)}}}}
     else if(mode==='soak'){want=Math.max(.1,Math.min(.6,H(p.x,p.z)-wl+.45));HX=-.75+.05*Math.sin(t*.4);HY=.18*Math.tanh(3*Math.sin(t*.23));f=1.2;if(k>25)for(const q of twigs)if(!q.g.visible){q.g.visible=true;q.g.position.copy(q.at);q.g.rotation.set(0,0,0)}
       if(k>left||night())go(night()?[[23.2,59],home]:back,night()?'sleep':'browse')}
     else{want=.6;HX=.42;f=1;JA=0;if(!night())go([[17.7,56.6],[bx,bz]],'browse')}
     // Walk: each foot is planted for most of the cycle and swings forward low.
     spd+=(V0-spd)*Math.min(1,dt*3);step+=(W-step)*Math.min(1,dt*4);ry+=step*dt;p.x+=Math.sin(ry)*spd*dt;p.z+=Math.cos(ry)*spd*dt;const roll=spd+Math.abs(step)*.55,A=Math.min(.24,.06+roll*.3);ph=(ph+roll*dt/(A*2/.66))%1;const live=Math.min(1,roll*6)
     u.legs.forEach((m,i)=>{const q=(ph+[.25,.75,0,.5][i])%1,s=q<.66?1-2*q/.66:-1+2*sm((q-.66)/.34),r=Math.asin(s*A*live/.86);m.rotation.x=-r;m.position.y=.86*Math.cos(r)+(q<.66?0:.07*live*Math.sin(Math.PI*(q-.66)/.34))})
     drop+=Math.max(-.22*dt,Math.min(.22*dt,want-drop));const s=Math.sin(ry),c=Math.cos(ry),F=.7*rhinoWet(p.x+s*.8,p.z+c*.8),Bk=.7*rhinoWet(p.x-s*1,p.z-c*1),gy=H(p.x,p.z),down=.7*rhinoWet(p.x,p.z);pitch+=(Math.atan2(F-Bk,1.8)*.8-pitch)*Math.min(1,dt*5);p.y=gy-(F+Bk)/2-drop+.006*Math.sin(t*1.3)*(roll<.02?1:0);g.rotation.set(pitch,ry,0,'YXZ')
     const E=Math.min(1,dt*f);hx+=(HX-pitch*.8-hx)*E;hy+=(HY-hy)*E;lip+=(LI-lip)*Math.min(1,dt*6);jaw+=(JA-jaw)*Math.min(1,dt*12);u.head.rotation.set(hx,hy,0,'YXZ');u.lip.rotation.x=lip;u.jaw.rotation.x=jaw
     if((ew-=dt)<=0){ew=rnd(.5,2.6);aim[Math.random()<.5?0:1]=rnd(-.9,.7)}for(const i of [0,1]){ears[i]+=(aim[i]-ears[i])*Math.min(1,dt*9);u.ears[i].rotation.set(-.25,(i?1:-1)*.2+ears[i],(i?-1:1)*.12)}
     u.tail.rotation.set(.08,0,.22*Math.sin(t*1.7)*Math.max(0,Math.sin(t*.31)))
     // The twig follows the lip once it is free, and shortens as he draws it in.
     if(tw&&tw.g.userData.free){if(tw.st==='pull'||tw.st==='chew'){g.updateMatrixWorld(true);u.tip.getWorldPosition(tip);const q=tw.st==='chew'?Math.min(1,k/chew):0,z=1-.93*q;tw.g.scale.setScalar(z);const w=tw.st==='pull'?sm(k/.25):1;hang.copy(tip);hang.y+=.5*z;tw.g.position.lerpVectors(tw.at,hang,w);tw.g.rotation.z=.12*Math.sin(t*5.6)*w}}
     for(const q of twigs)if(!q.g.visible)q.g.userData.free=false
     if(ring){rk+=dt*(.18+spd*.7);const q=rk%1,wet=sm(down/.4);ring.position.set(0,(wl+.012-p.y),0);ring.rotation.x=-Math.PI/2-pitch;ring.scale.set(.75+1.1*q,1.55+1.1*q,1);ring.material.opacity=.34*wet*(1-q)*Math.min(1,q*6)}
     u.mode=mode;u.st=tw?tw.st:'';u.wet=down;u.drop=drop;u.bites=bites;u.twig=tw;u.spd=spd}})]
}
function rhinoWater(g,pa,pb){
 // Murky green water with small moving ripples, the sky on it at low angles and the sun's glint.
 const m=new T.MeshLambertMaterial({color:'#77743a'}),o=new T.Mesh(new T.CircleGeometry(1,48),m);m.customProgramCacheKey=()=>'rhino-pool-1'
 m.onBeforeCompile=s=>{s.uniforms.poolT=shadeClock;s.vertexShader='varying vec3 wp;\n'+s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\nwp=(modelMatrix*vec4(transformed,1.)).xyz;')
   s.fragmentShader='uniform float poolT;varying vec3 wp;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
 vec3 ey=normalize(cameraPosition-wp);vec2 w=wp.xz;float a=sin(w.x*5.1+w.y*2.3+poolT*1.5)+sin(w.x*-2.7+w.y*6.3-poolT*1.2)+.7*sin(w.x*11.+w.y*9.+poolT*2.6);float b=cos(w.x*3.3-w.y*4.9+poolT*1.1)+.7*cos(w.x*8.-w.y*12.+poolT*2.2);
 vec3 n=normalize(vec3(a*.022,1.,b*.022));float fr=.03+.75*pow(1.-max(0.,dot(ey,n)),4.);float lit=clamp(dot(outgoingLight,vec3(4.)),.05,1.);
 outgoingLight=mix(outgoingLight*(1.+.07*a),vec3(.42,.52,.58)*lit,clamp(fr*.6,0.,.42));
 #if NUM_DIR_LIGHTS > 0
 {vec3 sd=normalize((vec4(directionalLights[0].direction,0.)*viewMatrix).xyz);outgoingLight+=vec3(1.,.95,.8)*pow(max(0.,dot(reflect(-ey,n),sd)),240.)*step(.5,lit);}
 #endif
 #include <opaque_fragment>`)}
 o.rotation.x=-Math.PI/2;o.scale.set(pa+.05,pb+.05,1);o.position.y=.006;o.receiveShadow=true;g.add(o)
}
AREA_HOOKS.push([24,55,rhinoYard])

// Red-cheeked gibbons (OpenStreetMap node "Red-cheeked Gibbon" at -66.9,174.7, in the stand of tall trees north of the
// side path; no enclosure outline in OSM): ropes strung between six of the trees about four metres up, with a small
// platform at each tree, the way zoos rig gibbon habitats. Gibbons brachiate: hanging by one hand, the body swings
// forward like a pendulum under the grip, flies a short arc and the free hand catches the rope ahead. They sit on the platforms looking about, or hang by one arm from the rope. The male is
// black with buff cheeks, the female golden with a black cap. Guesses: the habitat layout (rope network, heights), the
// pair (plus a youngster), timings.
// Dawn duet (SDZWA Library fact sheet "Red-cheeked Gibbon", last updated 2026-01-14: "Often loud calls around sunrise";
// "Adult male and female usually sing in duet"; "Singing bouts about 12 minutes long"; "Immatures do not usually duet").
// For about twelve minutes soon after sunrise the adult pair stop travelling and sing: sitting up (or hanging) with the head
// tipped back and the mouth open in an O, phrase after phrase, and every half minute or so the female's great call
// builds, both arms up and shaking fast, while the male answers between. The youngster stays quiet. There is no sound in
// the zoo yet, so this is what a visitor would see. Estimates: the bout's start (sun 2-4 degrees up; 7:05-7:17 on the
// zoo clock without a sun), the phrase and great-call timing, the poses.
function gibbonDawn(){const sp=habitatClock().sun
 if(sp&&isFinite(sp.alt))return sp.alt>.035&&sp.alt<.075&&Math.sin(sp.az)>0
 const h=habitatClock().hour;return h>=7+5/60&&h<7+17/60}
function gibbonSing(u,t,dt,a,female,on){a.gs=Math.max(0,Math.min(1,(a.gs||0)+(on?dt/1.2:-dt/1.2)));const k=a.gs;u.mouth.visible=k>.05;if(!k)return
 const ph=(t+a.seed*7)%(female?34:9),great=female&&ph<7,gk=great?Math.sin(Math.PI*ph/7):0,open=female?(great?.6+.4*gk:.5+.5*Math.max(0,Math.sin(t*2.4))):(ph<4?.4+.6*Math.abs(Math.sin(t*3.1)):.15)
 u.mouth.scale.setScalar(.4+.9*open*k);u.head.rotation.x=-.1-.55*k*(.6+.4*open);u.head.rotation.y*=1-k
 if(great){const [al,ar]=u.arms,w=.22*Math.sin(t*26)*gk;for(const q of [al,ar])q.rotation.x=q.rotation.x*(1-gk*k)+(-2.7+w)*gk*k;u.rig.rotation.z=.06*Math.sin(t*26)*gk*k}else u.rig.rotation.z*=.8}
// Fast hand over hand travel. The body swings under one hand like a pendulum, lets go on the way up, flies a short arc and
// catches the rope with the other hand. Sources and guesses are in habitats/red-cheeked-gibbon.md.
const GIBBON_SWING=.75,GIBBON_HOLD=.36,GIBBON_FLY=.34
function gibbonRoute(A,B,scale){
 const len=Math.hypot(B[0]-A[0],B[1]-A[1],B[2]-A[2]),R=.82*scale,chord=Math.min(len,2*R*Math.sin(GIBBON_SWING))
 const n=Math.max(1,Math.ceil((len-chord)/2.6)+1),step=n>1?(len-chord)/(n-1):0
 // The first swing builds up speed and the last one loses it.
 const hold=i=>GIBBON_HOLD*(i===0?1.6:1)*(i===n-1?1.35:1),fly=GIBBON_FLY*Math.max(.55,Math.min(1.1,(step-chord)/1.2))
 let time=(n-1)*fly;for(let i=0;i<n;i++)time+=hold(i)
 return {A,B,len,R,chord,n,step,hold,fly,time}
}
function gibbonSwing(g,q,time){
 const u=g.userData,rig=u.rig
 let i=0,k=time,air=false
 for(;;){
   if(k<q.hold(i)||i===q.n-1){k=Math.min(1,k/q.hold(i));break}
   k-=q.hold(i)
   if(k<q.fly){k/=q.fly;air=true;break}
   k-=q.fly;i++
 }
 const half=Math.asin(q.chord/2/q.R),e=k*k*(3-2*k),tilt=air?half*(2*e-1):half*(1-2*k)
 // Distance of the grip along the rope, and in flight the point the next hand is heading for.
 let along=q.chord/2+i*q.step,up=0
 if(air){
   const body=along+q.chord/2+(q.step-q.chord)*k
   along=body+q.R*Math.sin(tilt)
   up=q.R*(Math.cos(tilt)-Math.cos(half))+9.8*q.fly*q.fly/2*k*(1-k)
 }
 const f=along/q.len,{A,B}=q
 g.position.set(A[0]+(B[0]-A[0])*f,A[1]+.9+(B[1]-A[1])*f+up,A[2]+(B[2]-A[2])*f)
 g.rotation.set(tilt,Math.atan2(B[0]-A[0],B[2]-A[2]),0)
 const left=i%2===1,s=left?1:-1,x=.11*s*(air?1-2*e:1),grip=left?u.arms[0]:u.arms[1],free=left?u.arms[1]:u.arms[0]
 rig.position.set(x,0,0);rig.rotation.set(0,-.35*s*(air?1-2*e:2*k-1),0)
 // The free arm comes through low and reaches ahead as the body rises. After the release the old hand drops away.
 const reach=Math.max(0,(k-.35)/.65)
 grip.rotation.x=air?-Math.PI+2.5*e:-Math.PI
 free.rotation.x=air?-2.35-.79*e:-.64-1.71*reach*reach*(3-2*reach)
 // Legs trail through the bottom of the swing and tuck up on the rise.
 const tuck=air?1-.75*e:.25+.75*k*k
 u.lgs.forEach((l,j)=>l.rotation.x=-.15-1.25*tuck-(j?.12:0))
 u.head.rotation.set(-.3-.35*tilt,0,0)
 return air
}
// Now and then a gibbon hops up and runs along the top of the rope on two feet, arms stretched out for balance. Each foot
// stays put on the rope while the body passes over it. Sources and guesses are in habitats/red-cheeked-gibbon.md.
function gibbonWalkRoute(A,B,scale){
 const len=Math.hypot(B[0]-A[0],B[1]-A[1],B[2]-A[2]),v=1.45*Math.sqrt(scale),ramp=.55,n=Math.max(2,Math.round(len/(.36*scale)))
 return {A,B,len,v,ramp,step:len/n,time:len/v+ramp,walk:true}
}
function gibbonWalk(g,q,time,t){
 const u=g.userData,{A,B,ramp}=q,k=Math.max(0,Math.min(q.time,time)),end=q.time-k,scale=g.scale.x,leg=.325
 const along=k<ramp?q.v*k*k/2/ramp:end<ramp?q.len-q.v*end*end/2/ramp:q.v*(k-ramp/2),f=along/q.len,go=Math.min(1,k/ramp,end/ramp)
 const n=along/q.step,i=Math.floor(n),c=n-i,half=q.step/2/scale,e=c*c*(3-2*c)
 const off=[half*(1-2*c),half*(2*e-1)].map(d=>Math.asin(Math.max(-.95,Math.min(.95,d/leg)))*Math.min(1,go*2))
 g.position.set(A[0]+(B[0]-A[0])*f,A[1]+.925+(B[1]-A[1])*f,A[2]+(B[2]-A[2])*f)
 // Teeter a little to each side; the arms tip the other way.
 const tip=.055*Math.sin(t*2.7)+.03*Math.sin(t*4.9+1)
 g.rotation.set(0,Math.atan2(B[0]-A[0],B[2]-A[2]),tip);u.rig.rotation.set(0,0,0)
 u.rig.position.set(0,.9+leg*Math.cos(off[0]),0)
 u.lgs.forEach((l,j)=>{const sw=(i+j)%2;l.rotation.x=-off[sw];l.rotation.z=j?-.185:.185;l.position.y=-.9+(sw?.075*Math.sin(Math.PI*c)*Math.min(1,go*2):0)})
 u.arms.forEach((l,j)=>{const s=j?1:-1;l.rotation.x=.16*Math.sin(Math.PI*(n+j));l.rotation.z=s*(1.95+.12*Math.sin(t*3.1+j*2))-tip*3.2})
 u.head.rotation.set(.1,.12*Math.sin(t*1.3),-tip)
}
function gibbonActor(x,y,z,female,s){
 const c=female?'#d8b57a':'#1f1c1b',face='#2a2420',g=group(scene,x,y,z,0);g.rotation.order='YXZ';g.scale.setScalar(s)
 const rig=g.userData.rig=limb(g,0,.92,0,q=>{B(q,c,0,-.76,0,.1,.17,.09,round)
   B(q,c,0,-.62,0,.132,.084,.082,round)
   B(q,c,0,-.555,.012,.064,.095,.064,round)
   for(const side of [-1,1])B(q,c,side*.057,-.87,0,.047,.064,.057)})
 g.userData.head=limb(rig,0,-.52,.02,h=>{B(h,c,0,.06,0,.075,.08,.075,round)
   for(const side of [-1,1])B(h,face,side*.073,.05,0,.016,.023,.012)
   B(h,face,0,.045,.06,.048,.05,.025,round);B(h,'#171413',0,.049,.084,.015,.009,.007);for(const side of [-1,1])B(h,'#0f0d0c',side*.019,.064,.082,.009)
   if(female)B(h,s<.8?'#674329':'#161413',0,.12,-.01,.065,.03,.065,round);else for(const sx of [-1,1])B(h,'#cf8544',sx*.054,.034,.051,.022,.05,.02,round).rotation.z=-sx*.18})
 g.userData.mouth=limb(g.userData.head,0,.025,.083,q=>B(q,'#2a0f0f',0,0,0,.022,.026,.01,round));g.userData.mouth.visible=false
 g.userData.arms=[-1,1].map(sx=>limb(rig,sx*.11,-.6,0,q=>{const elbow=[sx*.034,-.3,-.028]
   B(q,c,0,-.075,0,.042,.128,.046)
   L(q,c,[0,0,0],elbow,.03);B(q,c,...elbow,.034);L(q,c,elbow,[0,-.59,.02],.024)
   B(q,face,0,-.604,.02,.027,.04,.019)
   for(let i=-1;i<=1;i++)B(q,face,i*.014,-.636,.033,.008,.027,.012)}))
 g.userData.lgs=[-1,1].map(sx=>limb(rig,sx*.06,-.9,0,q=>{B(q,c,0,-.068,.026,.048,.104,.053)
   L(q,c,[0,-.1,.043],[0,-.3,.02],.026);B(q,face,0,-.31,.05,.025,.015,.05,round);B(q,face,-sx*.022,-.311,.071,.013,.012,.021)}))
 g.userData.species='gibbon'
 return g
}
AREA_HOOKS.push([-64,168,()=>{
 // One platform against each of six trees, on the side where every rope clears every trunk by about half a metre.
 const N=[[-74.25,174.24],[-69,173.2],[-62,169.8],[-56.25,167.76],[-65,164.8],[-69.35,168.47]],TREES=[[-74,175],[-69,174],[-62,169],[-56,167],[-65,164],[-70,168]]
 N.forEach((q,i)=>{const [x,z]=q,y=H(...TREES[i])+4.2;B(scene,'#7a5a3a',x,y-.04,z,1.05,.08,1.05,box);q.splice(0,2,x,y,z)})
 const E=[[0,1],[1,2],[2,3],[3,4],[4,5],[5,0],[1,5]],nb=N.map((_,i)=>E.filter(e=>e.includes(i)).map(e=>e[0]===i?e[1]:e[0]))
 for(const [i,j] of E){const a=N[i],b=N[j];L(scene,'#5a4632',[a[0],a[1]+.9,a[2]],[b[0],b[1]+.9,b[2]],.02)}
 const taken=new Map()
 for(const [k,female,s] of [[0,false,1],[3,true,.95],[4,true,.7]])actor(()=>{const [x,y,z]=N[k];return gibbonActor(x,y,z,female,s)},g=>{
   const u=g.userData,[al,ar]=u.arms,rig=u.rig,look=i=>Math.atan2(-62-N[i][0],185-N[i][2])
   let at=k,from=-1,mode='sit',left=3+Math.random()*8,sw=0,route=null,face=look(k),mix=1,was=null
   taken.set(g,k)
   // Keep the pose at each change and ease out of it, so nothing snaps.
   const change=m=>{mode=m;mix=0;was={p:g.position.clone(),rx:g.rotation.x,ry:g.rotation.y,rz:g.rotation.z,z:[al,ar,...u.lgs].map(l=>l.rotation.z),q:rig.position.clone(),y:rig.rotation.y,l:[al,ar,...u.lgs].map(l=>l.rotation.x)}}
   const go=afoot=>{
     const free=nb[at].filter(i=>![...taken].some(([b,j])=>b!==g&&j===i)),on=free.filter(i=>i!==from),c=on.length?on:free
     if(!c.length)return false
     const to=c[Math.floor(Math.random()*c.length)]
     route=(afoot?gibbonWalkRoute:gibbonRoute)(N[at],N[to],g.scale.x);from=at;at=to;taken.set(g,to);sw=0;change('go');return true
   }
   const pose=(a,t,dt)=>{
     g.rotation.z=0;for(const l of [al,ar])l.rotation.z=0;for(const l of u.lgs){l.rotation.z=0;l.position.y=-.9}
     if(mode==='go'){
       sw+=dt;if(route.walk)gibbonWalk(g,route,sw,t);else gibbonSwing(g,route,Math.min(sw,route.time));gibbonSing(u,t,dt,a,female,false)
       return
     }
     const [x,y,z]=N[at]
     rig.rotation.y=0
     if(mode==='sit'){
       g.position.set(x,y,z);g.rotation.x=0;g.rotation.y=face+.6*Math.sin(t*.13+a.seed);rig.position.set(0,.92,0)
       for(const l of u.lgs)l.rotation.x=-1.45
       al.rotation.x=-1.2;ar.rotation.x=-1.1
       u.head.rotation.y=.8*Math.sin(t*.5+a.seed*3)*Math.max(0,Math.sin(t*.21+a.seed));u.head.rotation.x=-.1
     }else{
       const b=N[nb[at][0]],d=Math.hypot(b[0]-x,b[2]-z),f=.55/d
       g.position.set(x+(b[0]-x)*f,y+.9+(b[1]-y)*f,z+(b[2]-z)*f);g.rotation.y=Math.atan2(b[0]-x,b[2]-z)+1.3;g.rotation.x=.08*Math.sin(t*1.1+a.seed)
       rig.position.set(-.11,0,0);ar.rotation.x=-Math.PI;al.rotation.x=-.25
       for(const l of u.lgs)l.rotation.x=-.25+.15*Math.sin(t*1.1+a.seed)
       u.head.rotation.y=.7*Math.sin(t*.4+a.seed)
     }
   }
   return (a,t,dt)=>{
     if((a.gc=(a.gc||0)-dt)<=0){a.gc=5;a.dawn=s>.9&&gibbonDawn()}
     if(mode==='go'){
       a.afoot=!!route.walk
       // Often it carries straight on along the next rope.
       if(sw>=route.time&&(a.dawn||Math.random()>.5||!go())){face=look(at);left=6+Math.random()*16;change('sit')}
     }else{
       a.afoot=false;left-=dt;if(a.dawn)left=Math.max(left,2)
       if(left<=0){if(mode==='sit'&&Math.random()<.25){left=5+Math.random()*8;change('hang')}else if(!go(mode==='sit'&&Math.random()<.3))left=2}
     }
     pose(a,t,dt)
     if(mix<1){
       mix=Math.min(1,mix+dt/(mode==='go'&&!route.walk?.3:.45));const v=mix*mix*(3-2*mix),b=(p,q)=>p+(q-p)*v
       g.position.lerpVectors(was.p,g.position,v);rig.position.lerpVectors(was.q,rig.position,v)
       g.rotation.x=b(was.rx,g.rotation.x);g.rotation.y=was.ry+wrapA(g.rotation.y-was.ry)*v;g.rotation.z=b(was.rz,g.rotation.z);rig.rotation.y=b(was.y,rig.rotation.y);
       [al,ar,...u.lgs].forEach((l,i)=>{l.rotation.x=b(was.l[i],l.rotation.x);l.rotation.z=b(was.z[i],l.rotation.z)})
     }
     if(mode!=='go')gibbonSing(u,t,dt,a,female,a.dawn)
   }})
}])

// A Linne's two-toed sloth (OpenStreetMap node "Sloth" at -174.3,160.7, in the trees east of the Elephant Odyssey path;
// no outline in OSM): a branch frame a few metres off the path with a sloth hanging beneath it, back to the ground, the
// way sloths live. It sleeps most of the day, limbs gathered and head tucked, and now and then creeps along the branch
// hand over hand at true sloth pace (a few metres a minute), limbs moving one at a time in a diagonal sequence, to the
// leaves hung at the end, where it slowly pulls leaves to its mouth. Guesses: the exhibit (frame, size, place), that
// there is one sloth, timings.
// Scratching (SDZWA fact sheet "Two-toed Sloths", Behavior & Ecology, updated 2026-01-14: "Self grooming/scratching with
// fore claws"; "Sleep 15 to 18 hours per day"). Every minute or two while it sleeps, the sloth unhooks one front limb,
// folds it slowly down across its belly and drags its long claws through the belly fur a few times, at sloth speed
// (a stroke every 1.5 s or so), head stirring a little, then hooks back onto the branch and settles. Estimates: how
// often, how long, the stroke pace.
function slothActor(x,y,z){
 const fur='#8b7355',g=group(scene,x,y,z,0)
 const body=g.userData.body=limb(g,0,-.4,0,b=>{
   B(b,fur,0,0,0,.142,.139,.25,round);B(b,'#a08a6a',0,.045,0,.123,.107,.202,round)
 })
 g.userData.head=limb(body,0,-.02,.24,h=>{
   B(h,fur,0,0,.05,.09,.084,.085,round);B(h,'#d9cbb0',0,-.005,.106,.078,.064,.041,round)
   for(const sx of [-1,1]){
     B(h,'#5d4733',sx*.038,-.017,.134,.028,.015,.009).rotation.z=sx*.25
     B(h,'#201811',sx*.03,-.018,.143,.009)
   }
   B(h,'#42332b',0,.015,.146,.026,.015,.017)
 })
 // The rail is 6 cm in radius. The wrist rises just outside it and
 // the hooked claws curl back over its top. Two in front, three behind.
 g.userData.lmb=[[-1,-.15],[-1,.15],[1,-.15],[1,.15]].map(([sx,z])=>limb(body,sx*.1,.05,z,q=>{
   const joint=[sx*.055,.171,z>0?-.056:.057],palm=[-sx*.032,.384,0]
   L(q,fur,[0,0,0],joint,.045);B(q,fur,...joint,.049)
   L(q,fur,joint,palm,.034);B(q,'#65513f',...palm,.028,.036,.041)
   for(const k of z>0?[-.5,.5]:[-1,0,1]){
     const claw=[[-sx*.037,.392,k*.023],[-sx*.057,.409,k*.023],[-sx*.087,.419,k*.023],[-sx*.116,.409,k*.023]]
     for(let i=1;i<4;i++)L(q,'#32271f',claw[i-1],claw[i],.0085-i*.0007,i===3?cone:rod)
   }
 }))
 g.userData.species='sloth'
 return g
}
// The sloth climbs round to the top of the branch (over: 0 hanging, 1 on top) and curls into a ball in the fork (curl: 0
// to 1). Its group sits on the branch, so the claws stay hooked on as it swings round. Sources are in habitats/two-toed-sloth.md.
function slothBall(g,over,curl,side,t){
 const u=g.userData,b=u.body,h=u.head,m=b.children.find(q=>q.isMesh),sm=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)},c=sm(curl),o=sm(over)
 g.rotation.z=side*Math.PI*o;b.position.set(0,-.4+.18*c,.1*c)
 const air=1+.022*Math.sin(t*1.1)*c;m.scale.set((1+.16*c)*air,(1+.2*c)*air,1-.2*c)
 h.position.set(0,-.02+.05*c,.24-.055*c)
 // One paw at a time lets go and takes a new hold on the way round.
 u.lmb.forEach((l,i)=>{const front=i%2,out=i<2?-1:1,q=(over*2+i*.25)%1,go=over>0&&over<1&&q<.35?Math.sin(q/.35*Math.PI):0
   l.scale.y=1-.44*c-.12*go;if(over>0){l.rotation.z=out*(-.5*c-.3*go);l.rotation.x=(front?-1:1)*.95*c+.12*go}})
 u.ball=c
}
AREA_HOOKS.push([-180,162,function slothTree(){
 // Keep the full fence off path 71. Shift both branch anchors together
 // so its length, heading and the sloth's range are preserved.
 const A=[-181.42,158.70],Bp=[-178.82,165.00],ya=H(...A),yb=H(...Bp),top=2.6,bark='#6b5139'
 for(const [x,z,y] of [[A[0],A[1],ya],[Bp[0],Bp[1],yb]])L(scene,bark,[x,y,z],[x,y+top+.25,z],.09)
 L(scene,bark,[A[0],ya+top,A[1]],[Bp[0],yb+top,Bp[1]],.06);L(scene,bark,[A[0]+.2,ya+.9,A[1]+.4],[A[0]+1.1,ya+top-.05,A[1]+2.3],.045)
 const len=Math.hypot(Bp[0]-A[0],Bp[1]-A[1]),head=Math.atan2(Bp[0]-A[0],Bp[1]-A[1])
 // The fork: two limbs spread from the top of the near post.
 for(const e of [-1,1]){const px=C(head)*e,pz=-S(head)*e,P=(o,h,f)=>[A[0]+px*o+S(head)*f,ya+top+h,A[1]+pz*o+C(head)*f];L(scene,bark,P(0,-.12,0),P(.27,.2,-.02),.075);L(scene,bark,P(.27,.2,-.02),P(.42,.85,.05),.05);L(scene,bark,P(.42,.85,.05),P(.62,1.35,-.1),.03);for(let k=0;k<3;k++)B(scene,'#5f8f45',...P(.6+.16*Math.sin(k*2.2),1.3+.12*k,-.1+.18*Math.cos(k*2.2)),.17,.12,.17)}
 for(let k=0;k<4;k++)B(scene,'#5f8f45',Bp[0]+.25*Math.sin(k*1.7),yb+top-.15-.12*k,Bp[1]-.35+.15*Math.cos(k*2.3),.2,.16,.2)
 {const dx=(Bp[0]-A[0])/len,dz=(Bp[1]-A[1])/len,C=[[-1,-1],[-1,1],[1,1],[1,-1],[-1,-1]].map(([e,n])=>{const q=e<0?A:Bp,x=q[0]+dx*e*1.1-dz*n*1.4,z=q[1]+dz*e*1.1+dx*n*1.4;return [x,H(x,z),z]})
   for(let i=0;i<4;i++){
     const [x,y,z]=C[i],[u,w,v]=C[i+1]
     L(scene,'#4a3a2c',[x,y,z],[x,y+.95,z],.04)
     L(scene,'#4a3a2c',[x,y+.9,z],[u,w+.9,v],.025)
     L(scene,'#4a3a2c',[x,y+.45,z],[u,w+.45,v],.02)
     if(!slothTree.built)EarthMotion.wall(trailSolids,x,z,u,v,Math.min(y,w)-.1,Math.max(y,w)+.95,.04)
   }
   slothTree.built=true
 }
 actor(()=>slothActor(A[0]+(Bp[0]-A[0])*.3,ya+top+(yb-ya)*.3,A[1]+(Bp[1]-A[1])*.3),g=>{const u=g.userData,L4=u.lmb,body=u.body,hd=u.head;g.rotation.y=head
   let s=.3*len,dir=1,mode='sleep',left=40+Math.random()*80,ph=0,k=0,scN=30+Math.random()*60,sc=-1,scD=0,scI=1,over=0,curl=0,side=1
   // Half the time a visitor finds it already asleep in the fork.
   if(Math.random()<.5){s=.5;dir=-1;mode='ball';left=60+Math.random()*120;over=curl=1;g.rotation.y=head+Math.PI;hd.rotation.x=-1.9}
   return (a,t,dt)=>{
     const f=s/len;g.position.set(A[0]+(Bp[0]-A[0])*f,ya+(yb-ya)*f+top,A[1]+(Bp[1]-A[1])*f)
     // It takes about eight seconds to turn round, and doesn't set off until it has.
     const off=wrapA(head+(dir<0?Math.PI:0)-g.rotation.y);g.rotation.y+=Math.max(-.4*dt,Math.min(.4*dt,off))
     if(mode==='move'){const v=.06;ph+=dt/7;s+=dir*v*dt*Math.max(0,1-2*Math.abs(off));const end=dir>0?len-.35:.5
       L4.forEach((l,i)=>{const q=(ph+[0,.25,.5,.75][i])%1,a0=.32;l.rotation.x=q<.8?a0-2*a0*q/.8:-a0+2*a0*(q-.8)/.2;l.rotation.z=q>=.8?(i<2?-1:1)*.25*Math.sin(Math.PI*(q-.8)/.2):0})
       hd.rotation.x+=(.35-hd.rotation.x)*Math.min(1,dt*.3);hd.rotation.y=.25*Math.sin(t*.12);body.rotation.z=.04*Math.sin(ph*2*Math.PI)
       if((dir>0&&s>=end)||(dir<0&&s<=end)){mode=dir>0?'eat':Math.random()<.75?'over':'sleep';side=Math.random()<.5?1:-1;left=mode==='eat'?25+Math.random()*25:60+Math.random()*120}}
     else if(mode==='over'||mode==='ball'||mode==='back'){
       // Up and over in about 16 s, then curl up with the face tucked into the chest. The other way round to wake.
       const e=Math.min(1,dt*.7);left-=dt
       if(mode==='over'){for(const l of L4){l.rotation.x*=1-e;l.rotation.z*=1-e}if(over<1)over=Math.min(1,over+dt/16);else curl=Math.min(1,curl+dt/9);if(curl===1){mode='ball';left=180+Math.random()*240}}
       else if(mode==='ball'){if(left<=0)mode='back'}
       else if(curl>0)curl=Math.max(0,curl-dt/9);else{over=Math.max(0,over-dt/16);if(over===0){mode='sleep';left=15+Math.random()*25;for(const l of L4)l.rotation.x=l.rotation.z=0}}
       hd.rotation.x+=((curl>0?-.9-curl:mode==='back'?.2:-.2)-hd.rotation.x)*e;hd.rotation.y+=((curl>0?0:.3*Math.sin(t*.3))-hd.rotation.y)*e;body.rotation.z*=1-e
       slothBall(g,over,curl,side,t)}
     else{left-=dt;k=Math.min(1,dt*.4)
       for(const l of L4){l.rotation.x+=((mode==='sleep'?.08:0)-l.rotation.x)*k;l.rotation.z*=1-k}
       if(mode==='sleep'){hd.rotation.x+=(-1-hd.rotation.x)*k;hd.rotation.y*=1-k;body.rotation.z=.02*Math.sin(t*.8)
         if(sc<0){scN-=dt;if(scN<=0&&left>12){sc=0;scD=7+Math.random()*5;scI=Math.random()<.5?1:3}}
         if(sc>=0){sc+=dt;const w=Math.min(1,sc/2,(scD-sc)/2),sd=scI===1?-1:1,l=L4[scI],st=Math.sin(sc*4.2)
           const W=Math.max(0,w);l.rotation.z=sd*.35*W;l.rotation.x=.08*(1-W)+(-1.35+.3*st)*W;hd.rotation.x+=(-.75-hd.rotation.x)*Math.min(1,dt);body.rotation.z=-sd*.05*Math.max(0,w)
           u.scratch=w>0?1:0;if(sc>=scD){sc=-1;scN=60+Math.random()*90;l.rotation.z=0;u.scratch=0}}}
       else{const r=Math.max(0,Math.sin(t*.35));L4[1].rotation.x=.15+.9*r;L4[1].rotation.z=-.3*r;hd.rotation.x+=(.5+.15*r-hd.rotation.x)*k;hd.rotation.y=.2*r}
       if(left<=0&&sc<0){if(mode==='sleep'&&Math.random()<.5){left=30+Math.random()*60}else{dir=s<len/2?1:-1;mode='move'}}}}})
}])
// The Siamese crocodile on Tiger Trail. It lies on a sandy bank by the glass with its jaws held wide open, as crocodiles do to
// lose heat, then walks down into a green pool, floats there like a log and comes out again.
// Sources and guesses are in habitats/siamese-crocodile.md.
const SIAMESE_YARD=[[80.9,317.6],[80.6,322.2],[80.2,326.2],[84,327.2],[88.2,326.4],[89.2,321.8],[87.6,317.4],[80.9,317.6]]
const SIAMESE_WATER=82.64,SIAMESE_POOL=[84.95,322.6,1.85,3.3],SIAMESE_TAIL=[[.25,.085,.08],[.25,.07,.072],[.24,.054,.062],[.22,.037,.05],[.2,.021,.034],[0,.004,.006]]
function siameseCrocodileActor(x,y,z,a){
 const g=group(scene,x,y,z,a),u=g.userData,dk='#42453c',c='#5a5b4a',side='#7d785c',pale='#b7ab82'
 u.body=limb(g,0,0,0,b=>{
   const rows=[[-.63,.1,.083,.079],[-.5,.112,.12,.094],[-.25,.124,.185,.113],[0,.128,.208,.119],[.25,.126,.186,.111],[.42,.125,.14,.096],[.56,.125,.116,.084]]
   stockProfile(b,c,rows);stockProfile(b,side,rows.map(([z,y,w,d])=>[z,y-.014,w*1.012,d*.9]));stockProfile(b,pale,rows.map(([z,y,w,d])=>[z,y-.03,w*.95,d*.765]))
   // Six rows of raised plates down the back; the outer ones are smaller.
   for(let i=0;i<13;i++){const Z=-.6+.084*i,k=Math.min(1,.55+1.6*Math.min(i+1,14-i)/14),w=.055+.15*Math.sqrt(Math.max(0,1-(Z/.72)**2))
     for(const s of [-1,1])for(const [f,q] of [[.17,1],[.5,.95],[.8,.7]]){const X=s*w*f,Y=.126+.121*Math.sqrt(1-f*f*.93)*(1-.32*Math.abs(Z)**1.4)
       B(b,(i+(f>.4))%2?dk:'#4d4f43',X,Y-.006,Z,.0165*q*k,.0165*q*k,.036,round).rotation.z=-s*f*.75}}
   for(const [X,Z] of [[.03,.47],[.085,.462],[.035,.52]])for(const s of [-1,1])B(b,dk,s*X,.207-.018*(X>.05),Z,.021,.017,.027,round)
   // Dark blotches on the paler flanks.
   for(let i=0;i<9;i++)for(const s of [-1,1]){const Z=-.46+.104*i,w=.2*Math.sqrt(1-(Z/.78)**2);B(b,i%2?dk:'#6a664e',s*w*.985,.115+.02*Math.sin(i*2.3+s),Z,.014,.036,.03,round)}})
 u.head=limb(g,0,.125,.5,h=>{
   stockProfile(h,c,[[-.05,0,.118,.086],[.08,.012,.116,.08],[.17,.03,.118,.06],[.25,.036,.108,.052],[.31,.026,.086,.042],[.38,.016,.07,.031],[.46,.013,.062,.027],[.52,.014,.063,.027],[.56,.011,.047,.022],[.575,.008,.012,.008]])
   B(h,'#d3ab88',0,-.012,.345,.056,.011,.2,round);B(h,'#c99d80',0,-.022,.2,.082,.02,.06,round)
   for(const s of [-1,1]){
     // The upturned grin, the brow, and the bony crest behind each eye.
     B(h,side,s*.093,-.002,.2,.022,.024,.08,round);B(h,side,s*.058,.0,.4,.014,.016,.12,round)
     B(h,c,s*.063,.083,.247,.028,.026,.036,round);B(h,'#c2a24a',s*.081,.087,.254,.0135);L(h,'#15130f',[s*.0925,.0955,.257],[s*.0925,.0785,.257],.0034)
     L(h,dk,[s*.058,.095,.215],[s*.07,.076,.14],.0135,cone);B(h,dk,s*.052,.1,.24,.012,.009,.032,round)
     B(h,dk,s*.018,.04,.535,.012,.0085,.015,round);for(let i=0;i<4;i++)B(h,dk,s*(.02+.006*(i%2)),.062-.0105*i,.33+.047*i,.012,.005,.014,round)
     for(let i=0;i<11;i++){const Z=.235+.03*i,X=s*(Z<.3?.084:Z<.4?.071-.1*(Z-.3):.06),n=i===7||i===9?.026:.016+.004*(i%2);L(h,'#ece4cb',[X,-.006,Z],[X*1.02,-.006-n,Z+.002],.0052,cone)}}})
 u.lids=limb(u.head,0,0,0,h=>{for(const s of [-1,1])B(h,'#5f5f4c',s*.083,.087,.254,.0152)})
 u.lids.visible=false
 u.jaw=limb(u.head,0,-.026,.17,j=>{
   stockProfile(j,pale,[[-.02,-.012,.096,.034],[.08,-.014,.09,.029],[.16,-.013,.066,.022],[.27,-.012,.054,.018],[.345,-.012,.053,.018],[.38,-.01,.034,.013],[.39,-.008,.008,.004]])
   stockProfile(j,side,[[0,-.007,.1,.018],[.08,-.008,.094,.017],[.16,-.007,.07,.014],[.27,-.007,.057,.012],[.345,-.007,.0555,.012],[.38,-.007,.034,.008]])
   // Pale mouth lining, the flat tongue, and the flap that shuts the throat off from water.
   B(j,'#d6b08e',0,.004,.17,.052,.01,.19,round);B(j,'#dcae93',0,.011,.13,.04,.01,.13,round);B(j,'#cf9f86',0,.02,.015,.066,.034,.018,round)
   for(const s of [-1,1])for(let i=0;i<10;i++){const Z=.07+.031*i,X=s*(Z<.13?.08:Z<.2?.066:.05);L(j,'#ece4cb',[X,.002,Z],[X*1.02,i===7?.027:.017,Z],.005,cone)}})
 let par=g,at=[0,.1,-.6];u.tail=[]
 for(let k=0;k<5;k++){const [len,w0,d0]=SIAMESE_TAIL[k],[,w1,d1]=SIAMESE_TAIL[k+1],drop=k?d0-d1:.1-d1
   const seg=limb(par,...at,p=>{const n=k<4?3:2,row=(q,grow=1,dy=0)=>[-len*q,-drop*q+dy,(w0+(w1-w0)*q)*grow,(d0+(d1-d0)*q)*grow]
     for(let i=0;i<n;i++){const q0=i/n,q1=(i+1)/n,band=(k*3+i)%2;stockProfile(p,band?dk:side,[row(Math.min(1,q1+.02)),row(q0)]);stockProfile(p,band?'#6b674f':pale,[row(Math.min(1,q1+.02),.9,-.012*(1-k/6)),row(q0,.9,-.012*(1-k/6))])}
     // A double crest that joins into one tall row towards the tip.
     for(let i=0;i<4;i++){const q=(i+.4)/4,w=w0+(w1-w0)*q,d=d0+(d1-d0)*q,tall=.026+.012*Math.min(2,k)*(k<4?1:.6);for(const s of k<3?[-1,1]:[0]){const X=s*w*(k<2?.62:.38),Y=-drop*q+d*(k<2?.76:.9);L(p,i%2?dk:'#55564a',[X,Y-.012,-len*q],[X*1.25,Y+tall,-len*q-.022],.0165,cone)}}})
   u.tail.push(seg);par=seg;at=[0,-drop,-len]}
 u.legs=[[-1,1],[1,1],[-1,-1],[1,-1]].map(([s,d])=>limb(g,s*(d>0?.135:.13),.1,d>0?.33:-.43,p=>{
   const f=d>0,el=[s*.105,.012,f?-.06:.075],an=[s*.18,-.078,f?.012:-.035],r=f?.036:.046
   L(p,c,[-s*.03,.005,0],el,r);B(p,c,...el,r*.86,r*.86,r*.86,round);L(p,side,el,an,r*.72);B(p,dk,...an,.03,.02,.033,round)
   const n=f?5:4;for(let i=0;i<n;i++){const t=(f?-.2:-.1)+(i/(n-1))*1.35,len=f?.052:.066,E=[an[0]+s*Math.sin(t)*len,-.0935,an[2]+Math.cos(t)*len];L(p,dk,[an[0],-.084,an[2]],E,.0085);L(p,'#23221d',E,[E[0]+s*Math.sin(t)*.017,-.097,E[2]+Math.cos(t)*.017],.0052,cone)}
   if(!f)B(p,'#565643',an[0]+s*.024,-.091,an[2]+.03,.032,.004,.036,round)}))
 // Height of the shoulders over the ground sets how far each leg is straightened, so the feet stay down.
 u.pose=(rise,wet,phase,go,scull)=>{const R=.206,base=Math.asin(.1/R),reach=Math.asin(Math.min(.93,(.1+rise)/R))-base
   u.legs.forEach((l,i)=>{const s=i%2?1:-1,q=((phase+(i===0||i===3?0:.5))%1+1)%1,air=q>.5,A=.43*go,swing=air?-Math.cos((q-.5)*2*Math.PI)*A:A*(1-4*q),up=air?Math.sin((q-.5)*2*Math.PI)*go*.3:0
     l.rotation.y=-s*swing*(1-wet)+s*wet*(1.12+.1*scull*s);l.rotation.z=-s*(reach-up)*(1-wet)+s*.12*wet})}
 u.gape=q=>{u.head.rotation.x=(u.pit||0)-.33*q;u.jaw.rotation.x=.5*q}
 u.pose(0,0,0,0,0);u.gape(0);u.species='Siamese crocodile';return g}
// The oval track it follows: along the bank past the glass, down into the pool, and round again.
const SIAMESE_TRACK=(()=>{const n=360,p=[],at=[0];for(let i=0;i<=n;i++){const t=Math.PI+i/n*2*Math.PI;p.push([83.9+2*Math.cos(t),322.3+2.5*Math.sin(t)]);if(i)at.push(at[i-1]+Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]))}
 const len=at[n];return {len,spot(s){s=(s%len+len)%len;let i=Math.min(n-1,Math.floor(s/len*n));while(i>0&&at[i]>s)i--;while(i<n-1&&at[i+1]<s)i++;const f=(s-at[i])/(at[i+1]-at[i]);return [p[i][0]+(p[i+1][0]-p[i][0])*f,p[i][1]+(p[i+1][1]-p[i][1])*f]}}})()
function siameseGround(x,z){const [cx,cz,rx,rz]=SIAMESE_POOL,q=(1-Math.hypot((x-cx)/rx,(z-cz)/rz))*2.4,w=SIAMESE_WATER,sm=k=>{k=Math.max(0,Math.min(1,k));return k*k*(3-2*k)}
 return Math.max(H(x,z)+.02,q<0?w+.11*sm(-q/.8)+.012*Math.sin(x*2.1)*Math.sin(z*1.7)*Math.min(1,-q):w-.46*sm(q/.95))}
function siameseCrocodile(){
 const w=SIAMESE_WATER,K=SIAMESE_TRACK,L0=K.len,rnd=(a,b)=>a+Math.random()*(b-a),[sx,sz]=K.spot(0)
 return actor(()=>{const g=siameseCrocodileActor(sx,siameseGround(sx,sz),sz,Math.PI)
   if(!cpu){if(!siameseCrocodile.shade){const c=document.createElement('canvas');c.width=c.height=64;const q=c.getContext('2d'),f=q.createRadialGradient(32,32,8,32,32,32);f.addColorStop(0,'rgba(0,0,0,.62)');f.addColorStop(1,'rgba(0,0,0,0)');q.fillStyle=f;q.fillRect(0,0,64,64);siameseCrocodile.shade=new T.CanvasTexture(c)}
     const m=new T.Mesh(new T.PlaneGeometry(.95,2.1).rotateX(-Math.PI/2),new T.MeshBasicMaterial({map:siameseCrocodile.shade,transparent:true,depthWrite:false}));m.position.set(0,.022,.02);g.userData.shade=m;g.add(m)}
   return g},g=>{const u=g.userData,p=g.position
   const hgt=s=>{const [x,z]=K.spot(s);return Math.max(siameseGround(x,z),w-.19)}
   let s=rnd(-.35,.3),goal=null,v=0,mode='bask',left=rnd(120,260),open=0,want=1,gt=rnd(50,130),rise=0,phase=0,blink=rnd(4,9),shut=0,wet=0,look=0,lt=0,ln=4
   return (A,t,dt)=>{const h=habitatClock().hour,day=h>=8&&h<17.5,e=k=>Math.min(1,dt*k);left-=dt
     // Out on the bank by day; in the water at night, and for a spell between naps.
     if(goal===null&&left<=0){if(mode==='bask'){mode='swim';goal=Math.floor(s/L0+.5)*L0+L0*rnd(.36,.47);left=1}
       else if(day&&Math.random()<.6){mode='bask';goal=Math.ceil(s/L0)*L0+rnd(-.35,.3)}else if(mode==='swim'){left=rnd(30,80)}}
     // Close the mouth before setting off.
     const room=goal===null?0:goal-s,go=goal!==null&&open<.06,top=.17+.13*wet
     v+=((go?Math.min(top,.03+room*.6):0)-v)*e(1.6);s+=v*dt
     if(goal!==null&&goal-s<.012){goal=null;left=mode==='bask'?rnd(200,420):rnd(45,110);gt=rnd(8,25);want=0}
     const [x,z]=K.spot(s),near=siameseGround(x,z);wet+=(Math.max(0,Math.min(1,(w-near)/.2))-wet)*e(3)
     rise+=((goal!==null&&go?.055*(1-wet):0)-rise)*e(2.2)
     const f=K.spot(s+.45),b=K.spot(s-.55),yf=hgt(s+.45),yb=hgt(s-.55),yaw=Math.atan2(f[0]-b[0],f[1]-b[1]),pit=-Math.atan2(yf-yb,1),bobs=wet*.008*Math.sin(t*.9)
     let Y0=-99;for(const k of [-.55,-.3,-.1,.1,.3,.45])Y0=Math.max(Y0,hgt(s+k)-k*(yf-yb))
     p.set(x,Y0+rise*(1-wet)+bobs,z);g.rotation.set(pit,yaw,0)
     phase+=v*dt/.34;const scull=Math.sin(t*2.1),swim=wet*Math.min(1,v/.2);u.pose(rise,wet,phase,Math.min(1,v/.08),scull*swim)
     if(u.shade){u.shade.material.opacity=1-wet;u.shade.visible=wet<.98;u.shade.position.y=.022-rise}
     u.body.scale.set(1+.008*Math.sin(t*.8),1,1)
     // Each joint of the tail follows the line the body has already taken.
     let Y=yaw,P=pit,a=K.spot(s-.6),back=.6,hq=hgt(s-.6)
     u.tail.forEach((l,k)=>{const n=SIAMESE_TAIL[k][0];back+=n;const c=K.spot(s-back),hc=hgt(s-back),wy=Math.atan2(a[0]-c[0],a[1]-c[1])+swim*(.05+.055*k)*Math.sin(t*2.1-k*.8),wp=-Math.atan2(hq-hc,n)+(k<2?Math.atan2(rise*(1-wet),n*2):0)
       l.rotation.set(wp-P,wrapA(wy-Y),0,'YXZ');Y=wy;P=wp;a=c;hq=hc})
     const n1=K.spot(s+.5),n2=K.spot(s+1.05),hy=Math.atan2(n2[0]-n1[0],n2[1]-n1[1]),hp=-Math.atan2(Math.max(hgt(s+.9),hgt(s+1.05))-hgt(s+.5),.55)
     if((ln-=dt)<=0){ln=rnd(14,40);lt=mode==='bask'&&goal===null?rnd(-.16,.2):0}
     look+=(lt*(goal===null?1:0)-look)*e(.7);u.head.rotation.y=wrapA(hy-yaw)*(.35+.5*Math.min(1,v/.1))+look
     u.pit=Math.max(-.5,Math.min(.35,hp-pit))*Math.max(wet,.3)+rise*.8
     // Jaws held wide for minutes at a time while it basks in the warm part of the day.
     const warm=h>=9.5&&h<16.5&&mode==='bask'&&goal===null
     if((gt-=dt)<=0){want=want?0:1;gt=want?rnd(70,200):rnd(15,45)}
     const o=warm&&want?1:0;open+=Math.max(-dt*.45,Math.min(dt*.22,o-open));const q=open*open*(3-2*open);u.gape(q*(1+.018*Math.sin(t*1.3)))
     if((blink-=dt)<=0){shut=goal===null&&mode==='bask'&&Math.random()<.4?rnd(3,12):.25;blink=shut+rnd(5,14)}shut-=dt;u.lids.visible=shut>0
     u.mode=mode;u.open=open;u.wet=wet;u.goal=goal;u.v=v}})}
function siameseYard(){
 const Y=SIAMESE_YARD,w=SIAMESE_WATER,[cx,cz,rx,rz]=SIAMESE_POOL,first=!siameseYard.built,mid=[84.3,322],stone=new T.IcosahedronGeometry(1,1)
 // Bank and pool bed in one piece, laid over the ground. The wet margin is darker.
 const n=84,m=20,Pd=[],dry=[],damp=[],edge=t=>{const dx=Math.cos(t),dz=Math.sin(t);let r=9;for(let j=1;j<Y.length;j++){const [x,z]=Y[j-1],ex=Y[j][0]-x,ez=Y[j][1]-z,D=dx*ez-dz*ex;if(Math.abs(D)<1e-9)continue;const a=((x-mid[0])*ez-(z-mid[1])*ex)/D,k=((x-mid[0])*dz-(z-mid[1])*dx)/D;if(a>0&&k>=-1e-6&&k<=1+1e-6)r=Math.min(r,a)}return r}
 for(let i=0;i<n;i++){const t=i/n*2*Math.PI,r=edge(t);for(let j=0;j<=m;j++){const x=mid[0]+Math.cos(t)*r*j/m,z=mid[1]+Math.sin(t)*r*j/m;Pd.push(x,siameseGround(x,z),z)}}
 for(let i=0;i<n;i++)for(let j=0;j<m;j++){const a=i*(m+1)+j,b=((i+1)%n)*(m+1)+j;dry.push(a,a+1,b,b,a+1,b+1)}
 const D=[];for(let i=0;i<72;i++)for(let j=0;j<=14;j++){const t=i/72*2*Math.PI,q=j/14*(1.13+.025*Math.sin(3*t)+.02*Math.sin(7*t+1)),x=cx+rx*q*Math.cos(t),z=cz+rz*q*Math.sin(t);D.push(x,siameseGround(x,z)+(j===14?-.004:.014),z);if(j<14){const a=i*15+j,b=(i+1)%72*15+j;damp.push(a,a+1,b,b,a+1,b+1)}}
 for(const [P,ix,c] of [[Pd,dry,'#b8a47e'],[D,damp,'#7f7156']]){const s=new T.BufferGeometry();s.setAttribute('position',new T.Float32BufferAttribute(P,3));s.setAttribute('uv',new T.Float32BufferAttribute(P.flatMap((q,i)=>i%3?[]:[q,P[i+2]]),2));s.setIndex(ix.flatMap((q,i)=>i%3?[]:[q,ix[i+2],ix[i+1]]));s.computeVertexNormals();add(scene,s,c,0,0,0,1,1,1)}
 const oval=[];for(let i=0;i<48;i++){const t=i/48*2*Math.PI;oval.push(new T.Vector2(cx+rx*1.03*Math.cos(t),-(cz+rz*1.03*Math.sin(t))))}
 const pool=new T.ShapeGeometry(new T.Shape(oval));pool.rotateX(-Math.PI/2)
 if(cpu)add(scene,pool,'#4c6440',0,w-.005,0,1,1,1)
 else{const q=new T.Mesh(pool,new T.MeshLambertMaterial({color:'#4d6a45',transparent:true,opacity:.83,depthWrite:false}));q.position.y=w-.005;q.receiveShadow=true;scene.add(q)}
 // A low stone wall with glass on it along the path; boulders and a wire fence round the rest.
 const pane=[],top=w+.2,rail=w+1.02
 for(let j=1;j<Y.length;j++){const [x,z]=Y[j-1],[u,v]=Y[j],len=Math.hypot(u-x,v-z),glass=j<=2
   const low=Math.min(H(x,z),H(u,v))-.25
   if(glass){const a=Math.atan2(u-x,v-z);Q(scene,'#94846c',(x+u)/2,(low+top)/2,(z+v)/2,.3,top-low,len+.14).rotation.y=a;Q(scene,'#b3a58b',(x+u)/2,top+.02,(z+v)/2,.38,.06,len+.2).rotation.y=a
     pane.push(x,top,z,u,top,v,u,rail,v,x,top,z,u,rail,v,x,rail,z);L(scene,'#7d8a86',[x,rail,z],[u,rail,v],.013)
     for(let k=0,c=Math.ceil(len/1.6);k<=c;k++)L(scene,'#3d423e',[x+(u-x)*k/c,top,z+(v-z)*k/c],[x+(u-x)*k/c,rail,z+(v-z)*k/c],.011)
   }else{const c=Math.ceil(len/1.15);for(let k=0;k<c;k++){const f=(k+.5)/c,X=x+(u-x)*f,Z=z+(v-z)*f,h=.42+.16*Math.sin(k*2.4+j*1.7),lo=H(X,Z)-.2;B(scene,['#8f8472','#a3967f','#7f7767'][(k+j)%3],X,(lo+w+h)/2,Z,.68,(w+h-lo)/2+.1,.62,stone).rotation.y=k*1.3+j}
     for(const [X,Z] of [[x,z],[u,v]])L(scene,'#3d443f',[X,H(X,Z)-.2,Z],[X,w+1.5,Z],.045);for(const h of [.75,1.1,1.47])L(scene,'#4b524d',[x,w+h,z],[u,w+h,v],h>1.4?.028:.01)}
   if(first)EarthMotion.wall(trailSolids,x,z,u,v,low,w+1.5)}
 if(first&&!cpu){const q=new T.BufferGeometry();q.setAttribute('position',new T.Float32BufferAttribute(pane,3));scene.add(new T.Mesh(q,new T.MeshBasicMaterial({color:'#bededc',transparent:true,opacity:.09,depthWrite:false,side:T.DoubleSide})))}
 siameseYard.built=true
 // A sunken log at the far side, and sedges and broad leaves behind the water, off the track.
 L(scene,'#6a5a45',[87.5,w+.16,320.1],[86.95,w-.16,322.9],.13);L(scene,'#77664e',[87.35,w+.2,320.9],[87.7,w+.55,321.2],.045)
 for(const [x,z,h] of [[87.75,319.2,.9],[88.1,322.9,1],[87.6,325.3,.85],[85.4,326.4,.8],[86.6,318.2,.75],[82.2,326,.55],[82.6,318.3,.5]]){const y=siameseGround(x,z)
   for(let k=0;k<11;k++){const a=k*2.4,r=.1+.36*((k*5%11)/11);L(scene,['#5f8a3e','#4c7736','#7a9a4c'][k%3],[x+.05*Math.cos(a),y-.03,z+.05*Math.sin(a)],[x+r*Math.cos(a)*h,y+h*(.62+.4*((k*7%11)/11)),z+r*Math.sin(a)*h],.017,cone)}}
 for(let i=0;i<14;i++){const a=i*2.4,x=81.1+1.6*((i*5%14)/14),z=318.6+7*((i*9%14)/14),q=Math.hypot((x-cx)/rx,(z-cz)/rz);if(q>1.1&&Math.abs(x-81.9)>.42)B(scene,i%2?'#8d7f66':'#7a5f3e',x,siameseGround(x,z)+.006,z,.04+.012*(i%3),.012,.03,round).rotation.y=a}
 siameseCrocodile()
}
AREA_HOOKS.push([84,322,siameseYard])
// The African crested porcupine by the Animals in Action court. It snuffles about a small pen and gnaws a corn cob. Now and
// then, more readily with a visitor close by, it stops and puts up its crest, back quills and "skirt", stamps, and rattles its tail.
// Sources and guesses are in habitats/crested-porcupine.md.
const PORCUPINE_PEN=[[-31.4,47],[-31.2,51.2],[-35.6,54.8],[-38.2,51.2],[-31.4,47]],PORCUPINE_CORN=[-33.5,51.75]
function crestedPorcupineActor(x,y,z,a){
 const g=group(scene,x,y,z,a),u=g.userData,fur='#1c1817',face='#2b2321',ivory='#ece6d6',ink='#191615'
 const thin=new T.CylinderGeometry(.92,1,1,4),tip=new T.ConeGeometry(1,1,4)
 // One quill: from o, elevation e above the back, turned s to the side, banded black and ivory, bending over a little.
 const quill=(p,o,len,r,e,s,bend=.12,bands=[[.12,ink],[.3,ivory],[.5,ink],[.64,ivory],[.8,ink],[1,ivory]])=>{let q=0,at=o
   for(const [k,c] of bands){const E=e-bend*(q+k)/2*2,n=(k-q)*len,to=[at[0]+Math.sin(s)*Math.cos(E)*n,at[1]+Math.sin(E)*n,at[2]-Math.cos(s)*Math.cos(E)*n];L(p,c,at,to,r*(1-.55*q),k===1?tip:thin);q=k;at=to}}
 const skin=Z=>{const rows=[[-.33,.15,.055,.07],[-.26,.168,.125,.122],[-.12,.19,.162,.147],[.05,.197,.15,.138],[.18,.193,.118,.118],[.27,.19,.088,.096]];let i=0;while(i<4&&rows[i+1][0]<Z)i++;const f=(Z-rows[i][0])/(rows[i+1][0]-rows[i][0]);return rows[i].map((v,k)=>v+(rows[i+1][k]-v)*f)}
 u.body=limb(g,0,0,0,b=>{stockProfile(b,fur,[-.33,-.26,-.12,.05,.18,.27].map(skin));B(b,fur,0,.15,-.335,.05,.06,.03,round)
   // Coarse bristles break up the outline of the shoulders and sides.
   for(let i=0;i<54;i++){const Z=-.2+.44*((i*7%54)/54),f=-1.35+2.7*((i*13%54)/54),[,Y,w,d]=skin(Z);quill(b,[w*.96*Math.sin(f),Y+d*.96*Math.cos(f),Z],.06+.02*(i%3),.0028,.22,f*.28,.3,[[.6,ink],[1,i%5?'#2e2825':'#8f877a']])}
   // The pale half collar on the throat.
   for(const s of [-1,1])for(let i=0;i<5;i++)quill(b,[s*(.05+.008*i),.125+.014*i,.262-.004*i],.045,.0032,-.3,s*.5,.1,[[1,'#cfc8b8']])})
 u.head=limb(g,0,.19,.265,h=>{
   stockProfile(h,face,[[-.05,.004,.083,.092],[.035,.006,.077,.085],[.09,-.004,.065,.071],[.13,-.017,.055,.058],[.16,-.026,.049,.05],[.18,-.03,.037,.038],[.189,-.03,.008,.01]])
   B(h,'#5b443b',0,-.02,.152,.047,.042,.032,round);B(h,'#17100e',0,-.013,.184,.018,.011,.008,round)
   for(const s of [-1,1]){B(h,'#6a4a3d',s*.074,.035,.012,.009,.022,.02,round).rotation.z=-s*.35;B(h,'#0c0a0a',s*.0605,.018,.08,.01);B(h,'#dfe6ee',s*.0685,.0215,.083,.0023);B(h,'#0d0a09',s*.009,-.009,.191,.0035)
     for(let i=0;i<6;i++)L(h,i%2?'#8c8278':'#241d1b',[s*.044,-.028+.006*i,.148-.006*i],[s*(.115+.008*i),-.05+.02*i,.128-.018*i],.0011,thin)}
   B(h,'#d9a65a',0,-.058,.17,.0085,.012,.005)})
 u.lids=limb(u.head,0,0,0,h=>{for(const s of [-1,1])B(h,'#3a2e2a',s*.062,.018,.08,.011)});u.lids.visible=false
 // The mane: long, fine and white-ended, on the head, nape and shoulders.
 u.crest=[[u.head,.088,.03,.06,0,13,.26],[u.head,.09,-.03,.07,0,15,.33],[g,.303,.175,.092,0,15,.35],[g,.325,.1,.108,0,13,.32]].map(([p,Y,Z,w,o,n,len],k)=>limb(p,0,Y,Z,b=>{
   for(let i=0;i<n;i++){const f=-1.05+2.1*i/(n-1);for(const j of [0,1])quill(b,[w*Math.sin(f),-.05*(1-Math.cos(f)),(j?-.022:0)+.008*Math.sin(i*2.4)],len*(.8+.2*Math.cos(f))*(j?.9:1),.0024,.3+.1*Math.sin(i*1.7+j),f*.34+.05*Math.sin(i*3.1),.75,[[.22,ink],[.45,k<2?'#6e675e':ink],[.72,'#d8d1c1'],[1,ivory]])}}))
 // Back quills in five rows. Each row has a middle that lifts and two sides that flare out as the skirt.
 u.rows=[.03,-.045,-.12,-.19,-.26].map((Z,k)=>{const [,Y,w,d]=skin(Z),len=[.27,.32,.34,.31,.24][k],part=(s)=>limb(g,s*w*.78,Y+(s?d*.35:d*.86),Z,b=>{
     const n=s?7:10;for(let i=0;i<n;i++)for(const j of [0,1]){const f=s?s*(.78+1*i/(n-1)):-.82+1.64*(i+.5*j)/(n-1),X=w*.97*Math.sin(f)-s*w*.78,H0=d*.97*Math.cos(f)-(s?d*.35:d*.86)
       quill(b,[X,H0,-.034*j+.01*Math.sin(i*2.7+k)],len*(.86+.14*Math.sin(i*1.9+k*2+j)),.0047,s?.14-.12*i/n:.24+.05*Math.sin(i*2.2+j),f*(s?.2:.3)+.04*Math.sin(i*4.1),.16)}});return {top:part(0),left:part(-1),right:part(1)}})
 // Short pale quills over the rump, and the hollow ones on the tail that rattle.
 u.tail=limb(g,0,.17,-.315,b=>{for(let i=0;i<34;i++){const f=-1.9+3.8*((i*11%34)/33),R=.028+.032*((i*7%34)/34);quill(b,[R*Math.sin(f)*1.4,R*Math.cos(f),.02-.02*(i%3)],.085+.03*(i%4)/3,.0044,.1+.5*Math.cos(f)*.6,Math.sin(f)*.45,.1,[[.25,'#a79b86'],[1,ivory]])}
   for(let i=0;i<9;i++)L(b,'#f3eddd',[.012*Math.sin(i*2.4),-.01+.01*Math.cos(i*2.4),-.04],[.03*Math.sin(i*2.4),-.02+.022*Math.cos(i*2.4),-.115],.0062,thin)})
 const h=.12;u.legs=[[-1,1],[1,1],[-1,-1],[1,-1]].map(([s,d])=>limb(g,s*(d>0?.062:.074),h,d>0?.17:-.17,p=>{smallPaw(p,fur,h,d>0?.032:.036,d<0);for(let i=-1;i<=1;i++)L(p,'#6b5f52',[i*.012,-h*.93,.045+(d<0?.01:0)],[i*.014,-h*.985,.062+(d<0?.01:0)],.004,cone)}))
 // 0: quills folded back along the body. 1: everything up.
 u.flare=(q,shake=0)=>{u.crest.forEach((c,k)=>c.rotation.x=.42+[.88,.78,.68,.45][k]*q+.02*shake*Math.sin(k*2))
   u.rows.forEach((r,k)=>{r.top.rotation.x=[1.02,.9,.72,.48,.2][k]*q+shake*.03*Math.sin(k*1.7);for(const [l,s] of [[r.left,-1],[r.right,1]]){l.rotation.y=-s*[.5,.5,.46,.4,.3][k]*q;l.rotation.x=[.42,.36,.27,.16,.05][k]*q}})}
 u.flare(0);g.scale.setScalar(1.15);u.species='African crested porcupine';return g}
function crestedPorcupine(poly){
 const A=poly[3],B2=poly[4],dl=Math.hypot(B2[0]-A[0],B2[1]-A[1]),back=(x,z)=>Math.abs((x-A[0])*(B2[1]-A[1])-(z-A[1])*(B2[0]-A[0]))/dl
 const [cx,cz]=PORCUPINE_CORN,den=(x,z)=>Math.hypot(x+35.7,z-50.75),free=(x,z)=>insideBy(x,z,poly,.88)&&back(x,z)>1.7&&den(x,z)>1.5,rnd=(a,b)=>a+Math.random()*(b-a)
 // A straight walk there has to pass clear of the den.
 const way=(p,x,z)=>{for(let k=1;k<8;k++)if(den(p.x+(x-p.x)*k/8,p.z+(z-p.z)*k/8)<1.42)return false;return true}
 const spot=p=>{for(let i=0;i<90;i++){const x=rnd(-38,-31.3),z=rnd(47,54.7);if(free(x,z)&&(!p||way(p,x,z))&&Math.hypot(x-cx,z-cz)>.6)return [x,z]}return [-34.4,52.4]}
 const st=spot();return actor(()=>crestedPorcupineActor(st[0],H(...st),st[1],rnd(0,6.3)),g=>{const u=g.userData,p=g.position
   let mode='sniff',left=rnd(4,9),goal=null,v=0,ph=0,up=0,k=0,next=rnd(25,60),dip=0,look=0,lt=0,ln=2,blink=rnd(2,6),shut=0,stamp=0,hold=0
   const go=(q,then)=>{goal=q;mode='walk';u.then=then}
   return (a,t,dt)=>{const e=n=>Math.min(1,dt*n);left-=dt;next-=dt;k+=dt
     const cam=typeof lifeCam!=='undefined'&&lifeCam?Math.hypot(lifeCam.position.x-p.x,lifeCam.position.z-p.z):99
     if(cam<5.5)next=Math.min(next,18)
     if(mode!=='show'&&next<=0){mode='show';k=0;hold=rnd(6,10);goal=null}
     let want=0,dt1=0,shake=0
     if(mode==='walk'){const dx=goal[0]-p.x,dz=goal[1]-p.z,d=Math.hypot(dx,dz),off=wrapA(Math.atan2(dx,dz)-g.rotation.y),stop=u.then==='gnaw'?.53:.06
       g.rotation.y+=Math.max(-1.5*dt,Math.min(1.5*dt,off));want=d<stop?0:Math.min(.32,.08+d*.8)*Math.max(0,Math.cos(off))**2
       if(d<stop&&Math.abs(off)<.12||d<.03){mode=u.then;k=0;left=mode==='gnaw'?rnd(14,30):rnd(4,12);goal=null}}
     else if(mode==='show'){
       // Stop, put everything up, stamp and rattle, take a few stiff steps, then settle.
       const on=k<hold;up+=((on?1:0)-up)*e(on?4.4:1.1);const beat=(k%2.6);shake=on&&k>.5&&beat<1.5?1:0
       stamp=on&&k>.6&&beat>.2&&beat<1.1?Math.max(0,Math.sin((beat-.2)*7*Math.PI/.9*1)):0
       if(on&&k>2.6&&beat>1.6){const x=p.x+Math.sin(g.rotation.y)*.35,z=p.z+Math.cos(g.rotation.y)*.35;if(free(x,z)&&Math.hypot(x-cx,z-cz)>.55)want=.12;else g.rotation.y+=.7*dt}
       if(!on&&up<.04){mode='sniff';left=rnd(5,10);next=rnd(60,130)}}
     else if(left<=0){const r=Math.random();if(r<.3&&mode!=='gnaw'&&way(p,cx,cz))go([cx,cz],'gnaw');else go(spot(p),'sniff')}
     if(mode!=='show')up+=(0-up)*e(1.1)
     v+=(want-v)*e(5);const nx=p.x+Math.sin(g.rotation.y)*v*dt,nz=p.z+Math.cos(g.rotation.y)*v*dt;p.x=nx;p.z=nz
     p.y=H(p.x,p.z)+.012+.003*Math.sin(t*2.2);ph+=v*dt/.2*Math.PI*2*.5;const w=v>.015,A=.42*Math.min(1,v/.12),L4=u.legs
     L4.forEach((l,i)=>l.rotation.x=A*Math.sin(ph+(i===0||i===3?0:Math.PI)));mammalStep(L4,w,.43,.02,.012);L4[2].position.y+=.022*stamp
     // The head stays low, nosing along the ground; it lifts for the display.
     const nose=mode==='show'?.02:mode==='gnaw'?.66+.03*Math.sin(t*11):mode==='sniff'?.42+.07*Math.sin(t*3.1):.2;dip+=(nose-dip)*e(4)
     if((ln-=dt)<=0){ln=rnd(1.2,4);lt=mode==='gnaw'?rnd(-.08,.08):rnd(-.35,.35)}look+=(lt*(1-up)-look)*e(2.5)
     u.head.rotation.set(dip,look,0);u.body.rotation.z=.03*Math.min(1,v/.1)*Math.sin(ph)
     u.flare(up*up*(3-2*up),shake*Math.sin(t*50));u.tail.rotation.set(.35*up,shake*.2*Math.sin(t*47),0)
     if((blink-=dt)<=0){shut=.18;blink=rnd(3,8)}shut-=dt;u.lids.visible=shut>0;u.mode=mode;u.up=up;u.rattle=shake;u.v=v}})}
function porcupinePen(){
 const P=PORCUPINE_PEN,first=!porcupinePen.built,pane=[],stone=new T.IcosahedronGeometry(1,1),mid=[-34.1,51.05]
 // Trodden earth, laid just over the ground.
 const v=[],ix=[],n=48,m=8,edge=t=>{const dx=Math.cos(t),dz=Math.sin(t);let r=9;for(let j=1;j<P.length;j++){const [x,z]=P[j-1],ex=P[j][0]-x,ez=P[j][1]-z,D=dx*ez-dz*ex;if(Math.abs(D)<1e-9)continue;const a=((x-mid[0])*ez-(z-mid[1])*ex)/D,k=((x-mid[0])*dz-(z-mid[1])*dx)/D;if(a>0&&k>=-1e-6&&k<=1+1e-6)r=Math.min(r,a)}return r}
 for(let i=0;i<n;i++){const t=i/n*2*Math.PI,r=edge(t);for(let j=0;j<=m;j++){const x=mid[0]+Math.cos(t)*r*j/m,z=mid[1]+Math.sin(t)*r*j/m;v.push(x,H(x,z)+.014,z);if(j<m){const q=i*(m+1)+j,b=(i+1)%n*(m+1)+j;ix.push(q,b,q+1,b,b+1,q+1)}}}
 const s=new T.BufferGeometry();s.setAttribute('position',new T.Float32BufferAttribute(v,3));s.setAttribute('uv',new T.Float32BufferAttribute(v.flatMap((q,i)=>i%3?[]:[q,v[i+2]]),2));s.setIndex(ix);s.computeVertexNormals();add(scene,s,'#8d7a5c',0,0,0,1,1,1)
 // A log kerb with clear panels above on the visitors' sides, and boulders against the mesh behind.
 for(let j=1;j<P.length;j++){const [x,z]=P[j-1],[u,w]=P[j],a=H(x,z),b=H(u,w),len=Math.hypot(u-x,w-z)
   if(j<4){L(scene,'#6d5540',[x,a+.09,z],[u,b+.09,w],.1);L(scene,'#7c6349',[x,a+.235,z],[u,b+.235,w],.075)
     pane.push(x,a+.3,z,u,b+.3,w,u,b+.86,w,x,a+.3,z,u,b+.86,w,x,a+.86,z);L(scene,'#6f7a76',[x,a+.86,z],[u,b+.86,w],.012);const c=Math.ceil(len/1.7);for(let k=0;k<=c;k++){const X=x+(u-x)*k/c,Z=z+(w-z)*k/c,y=H(X,Z);L(scene,'#4a3b2d',[X,y-.1,Z],[X,a+(b-a)*k/c+.88,Z],.03)}}
   else for(let k=0;k<8;k++){const f=(k+.5)/8,X=x+(u-x)*f-.12*Math.sin(k*3),Z=z+(w-z)*f+.22,h=.2+.12*Math.abs(Math.sin(k*2.3));B(scene,['#8c867b','#7b766b','#989286'][k%3],X,H(X,Z)+h*.55,Z,.46,h,.36,stone).rotation.y=k}
   if(first)EarthMotion.wall(trailSolids,x,z,u,w,Math.min(a,b)-.3,Math.max(a,b)+1.6)}
 if(first&&!cpu){const q=new T.BufferGeometry();q.setAttribute('position',new T.Float32BufferAttribute(pane,3));scene.add(new T.Mesh(q,new T.MeshBasicMaterial({color:'#bededc',transparent:true,opacity:.09,depthWrite:false,side:T.DoubleSide})))}
 porcupinePen.built=true
 // A rock den at the back, grass along the edges, and the corn.
 const [dx,dz]=[-35.7,50.75],y=H(dx,dz);for(const [X,Y,Z,a,b,c,r] of [[-.52,.16,-.1,.3,.3,.42,.3],[.5,.15,-.12,.27,.28,.4,-.4],[0,.5,-.16,.78,.15,.5,.1]])B(scene,'#8a8479',dx+X,y+Y,dz+Z,a,b,c,stone).rotation.y=r
 B(scene,'#2a231d',dx,y+.17,dz-.16,.3,.2,.24,round)
 for(let i=0;i<46;i++){const j=i%4,f=((i*17)%46+.5)/46,[x,z]=P[j],[u,w]=P[j+1],q=.13+.07*(i%4),X0=x+(u-x)*f,Z0=z+(w-z)*f,X=X0+(mid[0]-X0)*q,Z=Z0+(mid[1]-Z0)*q,g=H(X,Z);if(Math.hypot(X-dx,Z-dz)<.75)continue;for(let k=0;k<4;k++){const a=i*1.3+k*1.6;L(scene,['#7d9446','#96a456','#6a853c'][(i+k)%3],[X,g,Z],[X+.09*Math.cos(a),g+.13+.05*((i+k)%3),Z+.09*Math.sin(a)],.009,cone)}}
 {const [x,z]=PORCUPINE_CORN,g=H(x,z)+.03,a=.7,q=[Math.cos(a),Math.sin(a)];L(scene,'#e8c44a',[x-q[0]*.075,g,z-q[1]*.075],[x+q[0]*.06,g,z+q[1]*.06],.023);B(scene,'#e8c44a',x+q[0]*.065,g,z+q[1]*.065,.022);L(scene,'#b9c27a',[x-q[0]*.07,g,z-q[1]*.07],[x-q[0]*.17,g+.03,z-q[1]*.15],.02,cone)
   for(let i=0;i<5;i++)B(scene,i%2?'#6f9a3f':'#d98a3c',x+.16*Math.cos(i*2.1+1),g-.012,z+.13*Math.sin(i*2.1+1),.03,.008,.018,round).rotation.y=i}
 crestedPorcupine(P)
}
AREA_HOOKS.push([-34,51,porcupinePen])
// The pygmy hippo and the two Wolf's monkeys that share its habitat between Tiger Trail and Monkey Trail. The hippo walks a
// loop from a sandy beach through a pool; the monkeys leap from branch to branch, forage on the same sand, and now and then
// hop on the hippo's back for a ride. Sources and guesses are in habitats/pygmy-hippo.md.
const PYGMY_YARD=[[42.2,304.4],[48.9,303.8],[49.4,308],[50.1,312.6],[46.5,313.8],[42.4,313],[41.3,309],[42.2,304.4]]
const PYGMY_WATER=83,PYGMY_POOL=[46.9,306.3,2.2,1.9],PYGMY_TREE=[46.3,309.35],PYGMY_REST=1,PYGMY_SOAK=.75
function pygmyHippoActor(x,y,z,a){
 const g=group(scene,x,y,z,a),u=g.userData,c='#3b3735',low='#5d504b',pink='#a07f76',dk='#211e1d'
 u.body=limb(g,0,.55,0,b=>{
   const rows=[[-.69,-.02,0,0],[-.675,-.02,.085,.09],[-.63,-.015,.15,.16],[-.56,-.01,.21,.217],[-.47,-.003,.25,.252],[-.36,0,.278,.272],[-.23,-.004,.293,.282],[-.08,-.01,.3,.286],[.07,-.008,.294,.28],[.2,0,.278,.267],[.32,.014,.254,.25],[.43,.034,.222,.229],[.52,.052,.185,.2],[.59,.066,.135,.15],[.625,.07,.07,.08],[.635,.07,0,0]]
   mammalContour(b,c,rows,true)
   // A paler, faintly pink underside.
   mammalContour(b,low,rows.slice(1,-1).map(([z,y,w,d])=>[z,y-.035,w*.93,d*.9]),true)
   mammalTail(b,c,[[0,.1,-.63],[0,.02,-.7],[0,-.08,-.71]],.022,.012)
   for(const s of [-1,1])B(b,dk,s*.012,-.1,-.712,.012,.02,.012,round)})
 u.legs=[[-.165,.32],[.165,.32],[-.165,-.42],[.165,-.42]].map(([X,Z])=>limb(g,X,.4,Z,p=>{const s=Math.sign(X),hind=Z<0
   mammalContour(p,c,[[.12,0,0,0],[.09,-.01,.075,.1],[-.03,hind?-.02:0,.088,.108],[-.16,hind?-.012:.005,.069,.08],[-.27,0,.057,.062],[-.345,.008,.062,.07],[-.385,.012,.06,.07],[-.4,.012,0,0]])
   for(const [i,Zt] of [[-1.5,.045],[-.5,.068],[.5,.068],[1.5,.045]]){B(p,c,i*.031,-.378,Zt,.019,.021,.032,round);B(p,'#15120f',i*.032,-.386,Zt+.02,.014,.014,.017,round)}}))
 u.head=limb(u.body,0,.075,.52,h=>{
   mammalContour(h,c,[[-.06,0,0,0],[-.03,0,.12,.13],[.06,.006,.138,.137],[.16,-.004,.13,.13],[.25,-.024,.117,.12],[.33,-.038,.125,.113],[.41,-.046,.139,.108],[.46,-.053,.125,.092],[.488,-.06,.075,.055],[.5,-.064,0,0]],true)
   for(const s of [-1,1]){B(h,low,s*.107,-.03,.12,.028,.055,.07,round)
     B(h,c,s*.107,.056,.165,.03,.031,.038,round);B(h,'#0f0d0c',s*.128,.061,.175,.0145);B(h,'#e9e4dc',s*.139,.067,.181,.004)
     B(h,c,s*.052,.03,.436,.03,.02,.028,round);B(h,'#120f0e',s*.056,.038,.455,.014,.009,.012,round)
     B(h,pink,s*.05,-.085,.476,.05,.02,.014,round)
     for(let i=0;i<5;i++)B(h,'#8a7a70',s*(.03+.02*i),-.045-.012*(i%2),.492-.008*i,.003)}})
 u.ears=[-1,1].map(s=>limb(u.head,s*.095,.115,.03,q=>{B(q,c,s*.012,.03,0,.032,.044,.017,round);B(q,pink,s*.014,.031,.012,.019,.028,.008,round)}))
 u.lids=limb(u.head,0,0,0,h=>{for(const s of [-1,1])B(h,low,s*.127,.061,.174,.0175)});u.lids.visible=false
 u.jaw=limb(u.head,0,-.11,.1,j=>{mammalContour(j,low,[[-.04,0,0,0],[0,-.005,.1,.05],[.14,-.012,.096,.044],[.27,-.012,.107,.042],[.34,-.008,.09,.032],[.37,-.004,0,0]],true);B(j,'#b98a80',0,.018,.2,.066,.016,.14,round)})
 u.seat=new T.Object3D();u.seat.position.set(0,.226,-.08);u.body.add(u.seat)
 // fold 0 stands, 1 lies on its belly with the legs under it.
 u.pose=(phase,go,fold)=>{u.body.position.y=.55-.26*fold
   u.legs.forEach((l,i)=>{const q=((phase+[0,.5,.75,.25][i])%1+1)%1,air=q>.62,A=.3*go,r=air?-A*Math.cos((q-.62)/.38*Math.PI):A*(1-2*q/.62)
     l.rotation.x=-r;l.scale.y=1-.62*fold;l.position.y=mammalSupport(l,-r)*(1-.62*fold)+(air?Math.sin((q-.62)/.38*Math.PI)*.045*go:0)})}
 u.pose(0,0,0);u.species='pygmy hippopotamus';return g}
// Wolf's monkey (Wolf's guenon), built on the same skeleton as the other small monkeys.
function wolfMonkeyActor(x,y,z,a,size=.74){
 const g=group(scene,x,y,z,a),u=g.userData,fur='#3e3d3a',saddle='#5c4530',cream='#efe7cf',black='#1d1b1b',rust='#b4642a';g.scale.setScalar(size)
 u.body=limb(g,0,.3,-.12,b=>{B(b,fur,0,.03,.13,.12,.13,.28,round);B(b,saddle,0,.055,.07,.105,.112,.22,round);B(b,cream,0,-.036,.135,.1,.088,.205,round)})
 u.head=limb(u.body,0,.1,.33,h=>{
   B(h,fur,0,.026,-.016,.088,.086,.088,round);B(h,cream,0,-.066,.026,.056,.046,.055,round)
   // The pale brow, and the black stripe over the eyes from ear to ear.
   B(h,'#d2ccbf',0,.053,.034,.066,.0165,.046,round);B(h,'#5c5a56',0,.066,.02,.066,.034,.052,round);B(h,black,0,.032,.036,.086,.0165,.047,round)
   B(h,'#37393c',0,-.002,.062,.054,.05,.044,round);B(h,'#b08a7c',0,-.036,.106,.033,.027,.036,round);B(h,'#2a2524',0,-.024,.139,.011,.007,.006,round);L(h,'#6e4a44',[-.018,-.044,.137],[.018,-.044,.137],.0028)
   for(const s of [-1,1]){B(h,'#7d7657',s*.054,-.026,.03,.035,.044,.046,round);B(h,'#a39c82',s*.05,-.052,.014,.034,.036,.044,round)
     B(h,'#3a2f2b',s*.093,.022,-.002,.012,.024,.018,round);for(const [dx,dy] of [[.034,.03],[.04,.012],[.022,.043]])L(h,'#d0793a',[s*.09,.03,.002],[s*(.09+dx),.03+dy,-.006],.013,cone)
     B(h,'#7d4a26',s*.025,.011,.102,.0095);B(h,'#0c0b0a',s*.025,.011,.1075,.0068)}})
 const front=[-1,1].map(s=>limb(u.body,s*.068,0,.26,p=>monkeyLeg(p,black,.3,true,black,black)))
 const back=[-1,1].map(s=>limb(g,s*.068,.3,-.12,p=>{monkeyLeg(p,fur,.3,false,black,black);B(p,rust,s*.006,-.045,.004,.047,.085,.062,round)}))
 u.legs=[...front,...back]
 u.tail=limb(u.body,0,.03,-.02,p=>{const tl=1.05,pt=t=>[0,tl*(.12*Math.sin(Math.PI*t)-.2*t*t),-t*tl]
   for(let i=0;i<4;i++)L(p,fur,pt(i/10),pt((i+1)/10),.021-.0009*i)
   const [,ky,kz]=pt(.4);u.tip=limb(p,0,ky,kz,q=>{for(let i=4;i<10;i++){const a=pt(i/10),b=pt((i+1)/10);L(q,i>6?black:fur,[0,a[1]-ky,a[2]-kz],[0,b[1]-ky,b[2]-kz],.021-.0009*i)}})})
 u.pouch=[-1,1].map(s=>{const m=new T.Mesh(new T.SphereGeometry(1,10,8),new T.MeshLambertMaterial({color:'#7d7657'}));m.position.set(s*.05,-.045,.035);m.scale.setScalar(.02);m.userData.s=s;u.head.add(m);return m})
 u.morsel=front.map(l=>{const m=new T.Mesh(new T.SphereGeometry(.019,7,5),new T.MeshLambertMaterial({color:'#9cc05a'}));m.position.set(0,-.283,.05);m.visible=false;l.add(m);return m})
 u.species="Wolf's monkey";return g}
const PYGMY_TRACK=(()=>{const n=360,p=[],at=[0];for(let i=0;i<=n;i++){const t=i/n*2*Math.PI;p.push([46.5+1.8*Math.cos(t),308.6+2.4*Math.sin(t)]);if(i)at.push(at[i-1]+Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]))}
 const len=at[n];return {len,spot(s){s=(s%len+len)%len;let i=Math.min(n-1,Math.floor(s/len*n));while(i>0&&at[i]>s)i--;while(i<n-1&&at[i+1]<s)i++;const f=(s-at[i])/(at[i+1]-at[i]);return [p[i][0]+(p[i+1][0]-p[i][0])*f,p[i][1]+(p[i+1][1]-p[i][1])*f]}}})()
function pygmyGround(x,z){const [cx,cz,rx,rz]=PYGMY_POOL,q=(1-Math.hypot((x-cx)/rx,(z-cz)/rz))*1.7,w=PYGMY_WATER,sm=k=>{k=Math.max(0,Math.min(1,k));return k*k*(3-2*k)}
 const h=x<46.5||z>311.6?Math.max(H(x,z),H(x-.35,z),H(x-.2,z+.3),H(x-.2,z-.3),H(x+.3,z+.2))+.08:H(x,z)+.02
 return Math.max(h,q<0?w+.11*sm(-q/.7)+.01*Math.sin(x*2.1)*Math.sin(z*1.7)*Math.min(1,-q):w-.46*sm(q))}
// Where the monkeys stop: [x, z, height of a seat above the sand, or 0 on the ground]. The last is the door of their night room.
const WOLF_NODES=[[49.2,311.9,0],[47.7,312.7,0],[45.8,312.7,0],[44,312.1,0],[43.2,310.7,0],[42.8,308.8,0],[46.5,310.15,0],[47,309.4,0],[45.7,309.45,0],
 [47.1,310,.75],[46.25,307.55,1.1],[46.1,309,1.7],[45,309.7,1.95],[43.9,310.2,1.9],[42.9,310.95,1.55],[42.55,309.85,.62],[47.3,308.5,1.3],[42.95,312.1,0]]
function pygmyShare(){const w=PYGMY_WATER,n=WOLF_NODES.map(([x,z,h])=>new V(x,h?w+.11+h:pygmyGround(x,z),z)),to=n.map(()=>[])
 n.forEach((a,i)=>n.forEach((b,j)=>{if(i===j)return;const g=!WOLF_NODES[i][2]&&!WOLF_NODES[j][2],d=a.distanceTo(b)
   if(g){if(d>2.95)return;for(let k=0;k<=12;k++){const x=a.x+(b.x-a.x)*k/12,z=a.z+(b.z-a.z)*k/12;if(Math.hypot(x-PYGMY_TREE[0],z-PYGMY_TREE[1])<.33||Math.hypot(x-42.55,z-309.85)<.5||pygmyGround(x,z)<w+.05)return}to[i].push(j)}
   else if(d<1.75&&Math.abs(a.y-b.y)<1.15)to[i].push(j)}))
 return {n,to,seat:new V(),monks:[],rider:null,s:0,goal:null,mode:'lie',wet:0,yaw:0,v:0,near:99}}
function pygmyHippo(W){
 const w=PYGMY_WATER,K=PYGMY_TRACK,L0=K.len,rnd=(a,b)=>a+Math.random()*(b-a),[sx,sz]=K.spot(PYGMY_REST)
 return actor(()=>{const g=pygmyHippoActor(sx,pygmyGround(sx,sz),sz,0)
   if(!cpu){if(!pygmyHippo.shade){const c=document.createElement('canvas');c.width=c.height=64;const q=c.getContext('2d'),f=q.createRadialGradient(32,32,8,32,32,32);f.addColorStop(0,'rgba(0,0,0,.6)');f.addColorStop(1,'rgba(0,0,0,0)');q.fillStyle=f;q.fillRect(0,0,64,64);pygmyHippo.shade=new T.CanvasTexture(c)}
     const m=new T.Mesh(new T.PlaneGeometry(.95,1.75).rotateX(-Math.PI/2),new T.MeshBasicMaterial({map:pygmyHippo.shade,transparent:true,depthWrite:false}));m.position.set(0,.03,0);g.userData.shade=m;g.add(m)}
   return g},g=>{const u=g.userData,p=g.position
   // Stops on the loop: beside the glass on the beach, and in the deep half of the pool.
   let s=PYGMY_REST,goal=null,v=0,mode='lie',left=rnd(40,100),fold=1,phase=0,wet=0,blink=rnd(3,8),shut=0,ear=rnd(2,6),flick=0,look=0,lt=0,ln=3,hx=.5,chew=0,yaw=0,pit=0,first=true
   const next=f=>(Math.floor(s/L0)+(((s%L0)+L0)%L0<f-.05?0:1))*L0+f
   return (A,t,dt)=>{const e=k=>Math.min(1,dt*k);left-=dt
     if(W.rider&&mode==='lie'&&wet<.1&&left>30)left=rnd(12,30)
     if(goal===null&&left<=0){
       if(mode==='eat'){mode='lie';left=rnd(70,150)}
       else if(mode==='soak'&&W.rider){}
       else if(mode==='lie'){mode='rise';left=rnd(2,4)}
       else if(mode==='soak'){mode='rise';left=1.5}
       else if(mode==='rise')goal=wet>.5?next(PYGMY_REST):next(L0*PYGMY_SOAK)
       else if(mode==='wade'&&!W.rider){mode='soak';left=rnd(20,45)}}
     // It gives way to a monkey on the ground in front of it.
     const free=!W.monks.some(m=>m.low&&[.75,1,1.25].some(k=>{const q=K.spot(s+k);return Math.hypot(q[0]-m.p.x,q[1]-m.p.z)<.5}))
     const room=goal===null?0:goal-s,go=goal!==null&&fold<.04
     v+=((go&&free?Math.min(.34-.1*wet,.03+room*.7):0)-v)*e(free?1.8:6);s+=v*dt
     if(goal!==null&&goal-s<.012){goal=null;if(wet>.5){mode='wade';left=3}else{mode='eat';left=rnd(18,35)}}
     const hgt=q=>{const [x,z]=K.spot(q);return pygmyGround(x,z)},[x,z]=K.spot(s),f=K.spot(s+.38),b=K.spot(s-.38),yf=hgt(s+.38),yb=hgt(s-.38)
     const y1=Math.atan2(f[0]-b[0],f[1]-b[1]);yaw=y1;pit=-Math.atan2(yf-yb,.76)
     let Y=(yf+yb)/2;for(const k of [-.55,-.2,.2,.55])Y=Math.max(Y,hgt(s+k)-k/.76*(yf-yb)-.06)
     p.set(x,Y,z);g.rotation.set(pit,yaw,0)
     wet+=(Math.max(0,Math.min(1,(w-hgt(s))/.35))-wet)*e(3)
     const want=goal!==null?0:mode==='lie'?1:mode==='soak'?.42:0;fold+=Math.max(-dt*.55,Math.min(dt*.45,want-fold));const F=fold*fold*(3-2*fold)
     phase+=v*dt/.39;u.pose(phase,Math.min(1,v/.12),F)
     u.body.scale.set(1+.007*Math.sin(t*1.1),1,1);u.body.rotation.z=.018*Math.sin(phase*2*Math.PI)*Math.min(1,v/.12)
     if(u.shade){u.shade.material.opacity=1-wet;u.shade.visible=wet<.97}
     // Head: down to the greens, chin on the sand, or up and level.
     const eat=mode==='eat'&&v<.02;chew+=((eat?1:0)-chew)*e(2)
     if((ln-=dt)<=0){ln=rnd(5,14);lt=rnd(-.35,.35)}look+=((goal===null&&!eat?lt:0)-look)*e(1.2)
     const n1=K.spot(s+.45),n2=K.spot(s+.95),bend=wrapA(Math.atan2(n2[0]-n1[0],n2[1]-n1[1])-yaw)
     hx+=((eat?1.16+.05*Math.sin(t*1.7):mode==='lie'&&wet<.1?.46*F:mode==='soak'?-.2:wet>.3?-.12:.16)-hx)*e(1.5)
     u.head.rotation.set(hx-(wet>.3?pit*.6:0),bend*(.4+.35*Math.min(1,v/.12))+look*(mode==='lie'&&wet<.1?.35:1),0)
     u.jaw.rotation.x=chew*(.13+.1*Math.sin(t*6.2))
     if((ear-=dt)<=0){ear=rnd(2.5,9);flick=.5}flick=Math.max(0,flick-dt);const fl=Math.sin(flick/.5*Math.PI*3)*(flick>0?1:0);u.ears[0].rotation.z=.45*fl;u.ears[1].rotation.z=-.45*fl
     if((blink-=dt)<=0){shut=mode==='lie'&&Math.random()<.5?rnd(3,10):.2;blink=shut+rnd(3,9)}shut-=dt;u.lids.visible=shut>0
     u.body.updateWorldMatrix(true,true);u.seat.getWorldPosition(W.seat)
     W.s=s;W.goal=goal;W.mode=mode;W.wet=wet;W.yaw=yaw;W.v=v;W.at=[x,z];W.near=lifeCam?Math.hypot(lifeCam.position.x-x,lifeCam.position.z-z):99
     u.mode=mode;u.goal=goal;u.v=v;u.wet=wet;u.fold=F;u.s=s}})}
// Is a point clear of the hippo now, and of where it will be over the next few steps?
function pygmyClear(W,x,z,r=.55,on=1.9){if(!W.at)return true
 for(const k of [-.65,-.35,0,.35,.7,1]){const q=[W.at[0]+Math.sin(W.yaw)*k,W.at[1]+Math.cos(W.yaw)*k];if(Math.hypot(q[0]-x,q[1]-z)<r)return false}
 if(W.goal!==null)for(let k=1;k<=1+on;k+=.3){const q=PYGMY_TRACK.spot(W.s+k);if(Math.hypot(q[0]-x,q[1]-z)<r+.08)return false}
 return true}
function wolfMonkey(W,i){
 const N=WOLF_NODES,DEN=N.length-1,rnd=(a,b)=>a+Math.random()*(b-a),start=i?11:7,size=i?.7:.76
 return actor(()=>wolfMonkeyActor(...W.n[start].toArray(),i?1:-1,size),g=>{
   const u=g.userData,p=g.position,[fl,fr,bl,br]=u.legs,F=u.food={full:Math.random()*.4,k:-1,arm:0,first:i,wait:1,run:3}
   const me={p,low:!N[start][2],at:start,next:-1};W.monks.push(me)
   let mode='rest',left=rnd(4,12),path=[],sit=0,from=new V(),to=new V(),k=0,T0=1,hop=0,ph=0,v=0,aim=g.rotation.y,ride=rnd(8,25)+i*45,want=-1,board=false,on=0,tr=0,tt=0,gaze=0,hush=0,mode2=false
   const taken=j=>W.monks.some(m=>m!==me&&(m.at===j||m.next===j)),high=j=>j<0||N[j][2]>0
   const edge=(a,b)=>{if(taken(b))return false;if(high(b))return true;const q=W.n[b];if(!pygmyClear(W,q.x,q.z))return false
     if(!high(a))for(let j=1;j<6;j++){const x=W.n[a].x+(q.x-W.n[a].x)*j/6,z=W.n[a].z+(q.z-W.n[a].z)*j/6;if(!pygmyClear(W,x,z,.5,1.6))return false}return true}
   const route=goal=>{const prev=new Map([[me.at,-1]]),q=[me.at];while(q.length){const a=q.shift();if(a===goal)break;for(const b of W.to[a])if(!prev.has(b)&&edge(a,b)){prev.set(b,a);q.push(b)}}
     if(!prev.has(goal))return [];const r=[];for(let a=goal;a!==me.at;a=prev.get(a))r.unshift(a);return r}
   const face=(yaw,dt,rate)=>{const d=wrapA(yaw-g.rotation.y);g.rotation.y+=Math.max(-rate*dt,Math.min(rate*dt,d));return Math.abs(d)}
   const drop=()=>{F.k=-1;F.in=0;u.morsel.forEach(m=>m.visible=false)}
   const jump=()=>{mode='leap';k=0;from.copy(p);const d=from.distanceTo(to);T0=.3+.17*d;hop=.1+.13*d;me.low=false}
   return (A,t,dt)=>{const e=q=>Math.min(1,dt*q),h=habitatClock().hour,day=h>=7.5&&h<17.5,ground=!high(me.at)&&mode!=='ride'
     left-=dt;ride-=dt*(W.near<12?2.5:1)
     // Indoors for the night, through the hatch at the back.
     if(!day&&(A.hidden||mode==='rest'&&me.at===DEN)){A.hidden=true;me.low=false;me.at=-3;return}
     if(A.hidden){if(taken(DEN))return;A.hidden=false;me.at=DEN;me.low=true;left=1+i}
     monkeyCheeks(g,F,mode!=='run'&&mode!=='leap'&&!ground&&F.full>.02?t:0)
     let seated=0,pose=null
     if(mode==='rest'){
       const q=W.n[me.at],scare=ground&&!pygmyClear(W,q.x,q.z,.5,1.1)
       if(scare&&!path.length){if(F.k>=0)drop();const c=W.to[me.at].filter(b=>edge(me.at,b));if(c.length)path=[c[Math.floor(Math.random()*c.length)]]}
       if(F.k>=0){monkeyForage(g,F,dt);if(F.k<0){F.run--;F.wait=.2}}
       else if(!path.length&&left<=0){
         const calm=(W.mode==='lie'||W.mode==='eat'||W.mode==='rise')&&W.wet<.05&&W.goal===null
         want=-1;if(!day)want=DEN
         else if(ride<=0&&!W.rider&&calm){want=9;board=true}
         else{const list=N.map((_,j)=>j).filter(j=>j!==me.at&&j!==DEN&&!taken(j)&&(F.full>.6?high(j):F.full<.1?!high(j):true));want=list[Math.floor(Math.random()*list.length)]}
         if(want===me.at)path=[];else path=route(want)
         if(board&&me.at===9)path=[];else if(!path.length){left=rnd(1,3);board=false}
       }
       // From the low branch beside the resting hippo, on to its back.
       if(F.k>=0);else if(board&&me.at===9&&!path.length){
         if(W.rider||W.wet>.05||W.v>.2||W.seat.distanceTo(p)>1.75){board=false;left=rnd(2,5);ride=Math.max(ride,8)}
         else{seated=0;const d=face(Math.atan2(W.seat.x-p.x,W.seat.z-p.z),dt,6);if(d<.12&&sit<.03){W.rider=me;me.next=-2;to.copy(W.seat);jump();ride=rnd(150,300)}}
       }else if(path.length){
         const b=path[0]
         if(!edge(me.at,b)){path=[];left=rnd(.6,1.6);board=false}
         else{const q2=W.n[b],d=face(Math.atan2(q2.x-p.x,q2.z-p.z),dt,7);me.next=b;v=0;if(d<.12&&sit<.03){to.copy(q2);path.shift();if(high(b)||!ground)jump();else{mode='run';from.copy(p)}}}
       }else{
         me.next=-1
         if(ground){F.wait-=dt;if(F.run<=0&&left>4)left=rnd(1,4);if(F.wait<=0&&F.run>0&&F.full<.99&&Math.abs(fl.rotation.x)+Math.abs(fr.rotation.x)<.03&&sit<.03){F.k=0;F.arm=Math.random()<.5?0:1}}
         else{seated=1;const c=F.full>.02;if(c){F.full=Math.max(0,F.full-dt/26);left=Math.max(left,1)}pose=c?'chew':'look';face(aim,dt,1.6)}}
     }else if(mode==='run'){
       const d=Math.hypot(to.x-p.x,to.z-p.z);v+=(Math.min(1.9,.35+d*2.4)-v)*e(7);const m=Math.min(d,v*dt);face(Math.atan2(to.x-p.x,to.z-p.z),dt,8)
       if(d>1e-4){p.x+=(to.x-p.x)/d*m;p.z+=(to.z-p.z)/d*m}p.y=pygmyGround(p.x,p.z);ph+=m/.085
       if(d-m<.01){arrive()}
     }else if(mode==='leap'){
       if(W.rider===me&&me.next===-2)to.copy(W.seat);k=Math.min(1,k+dt/T0);p.lerpVectors(from,to,k);p.y+=4*hop*k*(1-k)
       if(k>=1){if(W.rider===me&&me.next===-2){mode='ride';left=rnd(35,90);on=0;me.at=-2;aim=0}else{if(W.rider===me)W.rider=null;arrive()}}
     }else if(mode==='ride'){
       seated=1;pose='look';on+=dt;p.copy(W.seat)
       face(W.yaw+aim,dt,2.2)
       // Off again to whatever branch or patch of sand is in reach once the ride is long enough or the hippo wants to lie in the pool.
       if((left<=0&&on>12)||W.mode==='wade'||!day||mode2){mode2=true;const c=W.n.map((_,j)=>j).filter(j=>j!==DEN&&W.n[j].distanceTo(W.seat)<1.95&&!taken(j)&&(high(j)||pygmyClear(W,W.n[j].x,W.n[j].z,.6,2.2)))
         if(want<0||!c.includes(want))want=c.length?c[Math.floor(Math.random()*c.length)]:-1
         if(want>=0){seated=0;const q=W.n[want],d=face(Math.atan2(q.x-p.x,q.z-p.z),dt,7);if(d<.12&&sit<.03){me.next=want;to.copy(q);jump();mode2=false}}}
     }
     sit+=Math.max(-dt/.3,Math.min(dt/.5,seated-sit));const K=sit*sit*(3-2*sit)
     if(mode==='rest'&&!ground)p.y=W.n[me.at].y-.15*size*K;else if(mode==='ride')p.y=W.seat.y-.15*size*K
     // Limbs.
     const c=lifeCam&&lifeCam.position,dist=c?Math.hypot(c.x-p.x,c.z-p.z):99
     if((gaze-=dt)<=0){gaze=rnd(4,11);hush=dist<9&&Math.random()<.5?1:0;if(mode==='ride')aim=rnd(-.3,.3);else if(hush)aim=Math.atan2(c.x-p.x,c.z-p.z);else if(Math.random()<.4)aim+=rnd(-1,1)}
     u.body.position.y=.3
     if(mode==='run'){const a=Math.min(1,v/.8)*.62;u.body.rotation.x=.1*Math.sin(ph+.6)*a;u.body.position.y=.3+.03*Math.abs(Math.sin(ph))
       const r=e(26);[[fl,0],[fr,.5],[bl,Math.PI],[br,Math.PI+.5]].forEach(([l,o])=>l.rotation.x+=(a*Math.sin(ph+o)-l.rotation.x)*r);u.head.rotation.x+=(-.05-u.head.rotation.x)*e(8);u.head.rotation.y*=1-e(8)}
     else if(mode==='leap'){const q=Math.sin(Math.PI*k),up=Math.atan2(to.y-from.y,Math.hypot(to.x-from.x,to.z-from.z)+.3),r=e(16)
       u.body.rotation.x+=(-up*(1-k)*.9-.25*q-u.body.rotation.x)*r;for(const l of [fl,fr])l.rotation.x+=(-1.25*q-l.rotation.x)*r;for(const l of [bl,br])l.rotation.x+=((1.15-1.9*k)*q-l.rotation.x)*r;u.head.rotation.x+=(.1-u.head.rotation.x)*r;u.head.rotation.y*=1-r}
     else if(F.k<0){const r=e(9);u.body.rotation.x+=(-.9*K-u.body.rotation.x)*r
       bl.rotation.x+=(-1.3*K-bl.rotation.x)*r;br.rotation.x+=(-1.3*K-br.rotation.x)*r;fl.rotation.x+=(.9*K-fl.rotation.x)*r;fr.rotation.x+=(.9*K-fr.rotation.x)*r;fl.rotation.z*=1-r;fr.rotation.z*=1-r;fl.scale.y+=(1-fl.scale.y)*r;fr.scale.y+=(1-fr.scale.y)*r
       const see=hush&&K>.9,hx=see?.9-Math.atan2(c.y-p.y-.35,dist):.85*K+(pose==='chew'?.045*Math.sin(t*8.5):0),hy=see?Math.max(-.9,Math.min(.9,wrapA(Math.atan2(c.x-p.x,c.z-p.z)-g.rotation.y))):.6*Math.sin(t*.6+i*2)
       u.head.rotation.x+=(hx-u.head.rotation.x)*e(5);u.head.rotation.y+=(hy-u.head.rotation.y)*e(3)}
     // The long tail streams behind, or hangs down from a seat.
     const b=u.body.rotation.x,g0=mode==='leap'?.35:mode==='run'?.3:.16*Math.sin(t*1.3+i),hang=mode==='ride'?.45:1.2
     tr+=((K>.05?(-b+.1)*K:g0-b*.6)-tr)*e(6);tt+=((K>.05?-hang*K:0)-tt)*e(6);u.tail.rotation.x=tr;u.tip.rotation.x=tt
     u.mode=mode;u.at=me.at;u.sit=K;u.on=on
     function arrive(){p.copy(to);me.at=W.n.findIndex(q=>q.distanceTo(to)<.01);me.next=-1;me.low=!high(me.at);mode='rest';if(!path.length){left=high(me.at)?rnd(5,14):rnd(8,18);F.run=high(me.at)?0:2+Math.floor(rnd(0,4));F.wait=.3;want=-1;if(board&&me.at===9)left=0}else left=9;aim=g.rotation.y+(high(me.at)?rnd(-1.2,1.2):0)}}
   })}
function pygmyYard(){
 const Y=PYGMY_YARD,w=PYGMY_WATER,[cx,cz,rx,rz]=PYGMY_POOL,first=!pygmyYard.built,mid=[46,308.8],stone=new T.IcosahedronGeometry(1,1),net=[],pane=[],TOP=86.4
 const n=84,m=22,Pd=[],dry=[],bank=[],damp=[],edge=t=>{const dx=Math.cos(t),dz=Math.sin(t);let r=9;for(let j=1;j<Y.length;j++){const [x,z]=Y[j-1],ex=Y[j][0]-x,ez=Y[j][1]-z,D=dx*ez-dz*ex;if(Math.abs(D)<1e-9)continue;const a=((x-mid[0])*ez-(z-mid[1])*ex)/D,k=((x-mid[0])*dz-(z-mid[1])*dx)/D;if(a>0&&k>=-1e-6&&k<=1+1e-6)r=Math.min(r,a)}return r}
 for(let i=0;i<n;i++){const t=i/n*2*Math.PI,r=edge(t);for(let j=0;j<=m;j++){const x=mid[0]+Math.cos(t)*r*j/m,z=mid[1]+Math.sin(t)*r*j/m;Pd.push(x,pygmyGround(x,z),z)}}
 for(let i=0;i<n;i++)for(let j=0;j<m;j++){const a=i*(m+1)+j,b=((i+1)%n)*(m+1)+j;(Pd[a*3+1]>w+.42?bank:dry).push(a,a+1,b,b,a+1,b+1)}
 const D=[];for(let i=0;i<72;i++)for(let j=0;j<=14;j++){const t=i/72*2*Math.PI,q=Math.min(j/14*(1.12+.025*Math.sin(3*t)+.02*Math.sin(7*t+1)),(49.05+(cz+rz*Math.sin(t)-303.8)*.1-cx)/(rx*Math.max(.05,Math.cos(t)))),x=cx+rx*q*Math.cos(t),z=cz+rz*q*Math.sin(t);D.push(x,pygmyGround(x,z)+(j===14?-.004:.014),z);if(j<14){const a=i*15+j,b=(i+1)%72*15+j;damp.push(a,a+1,b,b,a+1,b+1)}}
 for(const [P,ix,c] of [[Pd,dry,'#c9b48c'],[Pd,bank,'#b9a67e'],[D,damp,'#8d7c5e']]){const s=new T.BufferGeometry();s.setAttribute('position',new T.Float32BufferAttribute(P,3));s.setAttribute('uv',new T.Float32BufferAttribute(P.flatMap((q,i)=>i%3?[]:[q,P[i+2]]),2));s.setIndex(ix.flatMap((q,i)=>i%3?[]:[q,ix[i+2],ix[i+1]]));s.computeVertexNormals();add(scene,s,c,0,0,0,1,1,1)}
 const oval=[];for(let i=0;i<48;i++){const t=i/48*2*Math.PI;oval.push(new T.Vector2(cx+rx*1.02*Math.cos(t),-(cz+rz*1.02*Math.sin(t))))}
 const pool=new T.ShapeGeometry(new T.Shape(oval));pool.rotateX(-Math.PI/2)
 if(cpu)add(scene,pool,'#46604f',0,w-.005,0,1,1,1)
 else{const q=new T.Mesh(pool,new T.MeshLambertMaterial({color:'#4b6a5a',transparent:true,opacity:.72,depthWrite:false}));q.position.y=w-.005;q.receiveShadow=true;scene.add(q)}
 // Rockwork with glass on it along Tiger Trail, boulders round the rest, and netting over the whole yard.
 const top=w+.12,rail=w+1.5
 for(let j=1;j<Y.length;j++){const [x,z]=Y[j-1],[u,v]=Y[j],len=Math.hypot(u-x,v-z),glass=j===2||j===3,low=Math.min(H(x,z),H(u,v))-.25
   if(glass){const a=Math.atan2(u-x,v-z);Q(scene,'#94846c',(x+u)/2,(low+top)/2,(z+v)/2,.3,top-low,len+.14).rotation.y=a;Q(scene,'#b3a58b',(x+u)/2,top+.02,(z+v)/2,.38,.06,len+.2).rotation.y=a
     pane.push(x,top,z,u,top,v,u,rail,v,x,top,z,u,rail,v,x,rail,z);L(scene,'#3d443f',[x,rail,z],[u,rail,v],.03)
     for(let k=1,c=Math.ceil(len/2.2);k<c;k++)L(scene,'#3d423e',[x+(u-x)*k/c,top,z+(v-z)*k/c],[x+(u-x)*k/c,rail,z+(v-z)*k/c],.012)
   }else{const c=Math.ceil(len/1.05);for(let k=0;k<c;k++){const f=(k+.5)/c,X=x+(u-x)*f,Z=z+(v-z)*f;if(Math.hypot(X-42.7,Z-312.6)<.75)continue
     const g=Math.max(w+.1,H(X,Z)),h=.24+.14*Math.sin(k*2.4+j*1.7),lo=H(X,Z)-.25;B(scene,['#8f8472','#a3967f','#7f7767'][(k+j)%3],X,(lo+g+h)/2,Z,.62,(g+h-lo)/2+.1,.46,stone).rotation.y=Math.atan2(u-x,v-z)+Math.PI/2+.3*Math.sin(k*3)}}
   const a=glass?rail:low,b=glass?rail:low;net.push(x,a,z,u,b,v,u,TOP,v,x,a,z,u,TOP,v,x,TOP,z)
   L(scene,'#30352f',[x,low,z],[x,TOP,z],.05);L(scene,'#30352f',[x,TOP,z],[u,TOP,v],.035)
   if(first)EarthMotion.wall(trailSolids,x,z,u,v,low,TOP)}
 const sh=new T.Shape();sh.moveTo(Y[0][0],-Y[0][1]);for(const [x,z] of Y.slice(1))sh.lineTo(x,-z)
 const rg=new T.ShapeGeometry(sh);rg.rotateX(-Math.PI/2);const rp=rg.attributes.position;for(const i of rg.index.array)net.push(rp.getX(i),TOP,rp.getZ(i))
 northNet(Y,net,true)
 if(first&&!cpu){const q=new T.BufferGeometry();q.setAttribute('position',new T.Float32BufferAttribute(pane,3));scene.add(new T.Mesh(q,new T.MeshBasicMaterial({color:'#bededc',transparent:true,opacity:.08,depthWrite:false,side:T.DoubleSide})))}
 pygmyYard.built=true
 // The climbing tree in the middle of the loop, its branches, and the beam to the back of the yard.
 const [tx,tz]=PYGMY_TREE,wood='#7b654a',bark='#6a563f',G=pygmyGround(tx,tz),s0=w+.11,node=i=>[WOLF_NODES[i][0],s0+WOLF_NODES[i][2]-.02,WOLF_NODES[i][1]]
 const past=(a,b,q)=>a.map((k,i)=>k+(b[i]-k)*q),fork=[46.12,s0+1.6,309.12]
 L(scene,bark,[tx,G-.2,tz],[46.25,s0+.9,309.26],.12);L(scene,bark,[46.25,s0+.85,309.26],fork,.095);L(scene,wood,fork,[45.95,s0+2.5,308.85],.055)
 const limbs=[[[46.28,s0+.42,309.3],9,1.12],[[46.24,s0+.85,309.26],10,1.14],[[46.18,s0+1.15,309.2],16,1.12]];for(const [a,i,q] of limbs)L(scene,wood,a,past(a,node(i),q),.045)
 L(scene,wood,fork,node(12),.055);L(scene,wood,node(12),node(13),.055);L(scene,wood,node(13),node(14),.055)
 L(scene,bark,[42.9,H(42.9,310.95)-.2,310.95],[42.9,s0+1.85,310.95],.075);L(scene,bark,[43.9,pygmyGround(43.9,310.2)-.2,310.2],[43.9,s0+1.83,310.2],.06)
 const [bx,bz]=[42.55,309.85],bt=s0+.62,bl=pygmyGround(bx,bz)-.2;B(scene,'#978a73',bx,(bt+bl)/2,bz,.4,(bt-bl)/2+.02,.42,stone).rotation.y=.6
 // The monkeys' night-room hatch in the rocks at the back, and the hippo's greens.
 {const y=pygmyGround(42.8,312.4);Q(scene,'#857a66',42.62,y+.42,312.62,.95,1.1,.5).rotation.y=-.75;Q(scene,'#23211d',42.8,y+.24,312.42,.4,.46,.06).rotation.y=-.75+Math.PI}
 {const [gx,gz]=PYGMY_TRACK.spot(PYGMY_REST+.86),y=pygmyGround(gx,gz);for(let i=0;i<16;i++){const a=i*2.4,r=.17*Math.sqrt(i/16),q=B(scene,['#86ad4e','#9cc05a','#6f9a40','#b7cf78'][i%4],gx+r*Math.cos(a),y+.03+.022*(1-i/16)*3,gz+r*Math.sin(a),.075,.012,.06,round);q.rotation.set(.35*Math.sin(i*3),a,.35*Math.cos(i*5))}}
 for(const [x,z,h] of [[42.7,305,.9],[43.6,304.9,1.05],[45.4,304.35,.8],[47.7,304.25,.7],[42.1,307.3,.85],[41.95,308.6,.6],[44.6,313.1,.6]]){const y=pygmyGround(x,z)
   for(let k=0;k<11;k++){const a=k*2.4,r=.1+.3*((k*5%11)/11);L(scene,['#5f8a3e','#4c7736','#7a9a4c'][k%3],[x+.05*Math.cos(a),y-.03,z+.05*Math.sin(a)],[x+r*Math.cos(a)*h,y+h*(.62+.4*((k*7%11)/11)),z+r*Math.sin(a)*h],.017,cone)}}
 const W=pygmyShare();pygmyHippo(W);wolfMonkey(W,0);wolfMonkey(W,1)
}
AREA_HOOKS.push([46,309,pygmyYard])
// Angolan colobus monkeys in the netted enclosure beside Monkey Trail. They sit and leap about a timber frame level with the
// walkway, and the whole troop shares the care of a snow-white baby: every minute or so another adult comes to sit beside
// the one that holds it, and the baby is handed from lap to lap. Sources and guesses are in habitats/colobus.md.
const COLOBUS_YARD=[[7.4,293.8],[13.2,289.4],[20,290.4],[20.35,293.9],[20.3,310],[15.4,309.2],[7.6,304.2],[7.4,293.8]]
// Beams: [x, z, x, z, height]. Seats: [beam, x, z, 1 if fresh leaves hang there]. The first two are the pair where the baby is passed.
const COLOBUS_BEAMS=[[18.6,295.5,18.6,301.4,88.75],[15.62,294.9,15.18,300.4,89.6],[16.6,303.5,13.2,305.2,88.95],[11.05,295.5,11.6,301.1,88.3]]
const COLOBUS_SEATS=[[0,18.6,297.7,0],[0,18.6,298.2,0],[0,18.6,296.1,1],[0,18.6,299.5,0],[0,18.6,300.9,0],[1,15.59,295.3,1],[1,15.46,296.9,0],[1,15.33,298.5,0],[1,15.21,300,0],
 [2,16.1,303.75,1],[2,14.9,304.35,0],[2,13.6,305,0],[3,11.1,296,0],[3,11.32,298.2,0],[3,11.54,300.5,1]]
function colobusActor(x,y,z,a,size=.92,baby=false){
 const g=group(scene,x,y,z,a),u=g.userData,k=baby?'#f1ede4':'#1b1a1c',w='#f3f0e8',skin=baby?'#c99c8e':'#2b2829';g.scale.setScalar(size)
 u.body=limb(g,0,.34,-.13,b=>{B(b,k,0,.02,.14,.1,.115,.27,round);B(b,k,0,.03,.33,.09,.1,.11,round);})
 u.head=limb(u.body,0,.12,.4,h=>{
   B(h,k,0,.03,-.01,.076,.08,.08,round);B(h,skin,0,-.004,.055,.046,.055,.038,round);B(h,skin,0,-.03,.09,.03,.026,.028,round)
   B(h,'#151314',-.009,-.018,.116,.006,.005,.004,round);B(h,'#151314',.009,-.018,.116,.006,.005,.004,round)
   // A white brow, and long white whiskers that sweep back over the cheeks.
   B(h,w,0,.053,.046,.043,.0105,.026,round)
   for(const s of [-1,1]){B(h,w,s*.055,-.016,.022,.022,.05,.036,round);for(let i=0;i<5;i++)L(h,w,[s*.058,.018-.018*i,.018],[s*(.105+.008*(i%2)),.024-.03*i,-.028],.0125,cone)
     B(h,'#7a4a2a',s*.021,.017,.086,.0085);B(h,'#0b0a0a',s*.021,.017,.0915,.006)}})
 const front=[-1,1].map(s=>limb(u.body,s*.066,-.005,.31,p=>monkeyLeg(p,k,.31,true,skin,skin))),back=[-1,1].map(s=>limb(g,s*.066,.34,-.13,p=>monkeyLeg(p,k,.35,false,skin,skin)))
 u.legs=[...front,...back]
 // The cape: long white hair hanging from the shoulders and flanks.
 u.cape=baby?[]:[-1,1].map(s=>limb(u.body,s*.074,.075,.3,p=>{B(p,w,s*.008,-.012,-.04,.026,.042,.1,round);for(let i=0;i<9;i++){const f=i/8;L(p,w,[s*.012,-.005,.055-.2*f],[s*(.032+.006*(i%2)),-.15-.06*Math.sin(Math.PI*f)-.012*(i%2),.03-.3*f],.0215,cone)}}))
 u.tail=limb(u.body,0,.03,-.11,p=>{for(let i=0;i<3;i++)L(p,k,[0,.03*Math.sin(i*.9),-.06*i],[0,.03*Math.sin(i*.9+.9),-.06*(i+1)],.0165)
   u.tip=limb(p,0,.03*Math.sin(2.7),-.18,q=>{const n=6,len=baby?.32:.56;for(let i=0;i<n;i++)L(q,k,[0,.0,-len*i/n],[0,0,-len*(i+1)/n],.0155)
     if(!baby){B(q,w,0,0,-len-.05,.036,.036,.11,round);B(q,w,0,0,-len-.13,.026,.026,.07,round)}})})
 u.leaf=baby?[]:front.map(l=>{const m=new T.Mesh(new T.SphereGeometry(1,7,5),new T.MeshLambertMaterial({color:'#7fae4a'}));m.scale.set(.03,.008,.055);m.position.set(0,-.3,.05);m.visible=false;l.add(m);return m})
 u.lap=new T.Object3D();u.lap.position.set(0,.115,.2);g.add(u.lap)
 u.species=baby?'infant Angolan colobus':'Angolan colobus';return g}
function colobusShare(){const seats=COLOBUS_SEATS.map(([b,x,z])=>new V(x,COLOBUS_BEAMS[b][4]+.06,z)),to=seats.map(()=>[]),posts=[[14,293],[17,302],[19,307],[13,307]]
 seats.forEach((a,i)=>seats.forEach((b,j)=>{if(i===j)return;const same=COLOBUS_SEATS[i][0]===COLOBUS_SEATS[j][0],d=a.distanceTo(b)
   if(same){if(d<2.4&&!seats.some((c,k)=>k!==i&&k!==j&&Math.abs(c.distanceTo(a)+c.distanceTo(b)-d)<.02))to[i].push([j,'walk'])}
   else if(d<4.1&&Math.abs(a.y-b.y)<1.45&&!posts.some(([x,z])=>{const q=Math.max(0,Math.min(1,((x-a.x)*(b.x-a.x)+(z-a.z)*(b.z-a.z))/((b.x-a.x)**2+(b.z-a.z)**2)));return Math.hypot(a.x+(b.x-a.x)*q-x,a.z+(b.z-a.z)*q-z)<.5}))to[i].push([j,'leap'])}))
 // hold: who has the baby. take: who is coming for it. k: how far it has been handed over, 0 to 1.
 return {seats,to,all:[],hold:null,take:null,k:0,wait:12+Math.random()*12,passes:0}}
function colobus(C,i){
 const rnd=(a,b)=>a+Math.random()*(b-a),start=[0,3,7,10,13][i],size=[.9,1.02,.88,.92,.86][i]
 return actor(()=>colobusActor(...C.seats[start].toArray(),Math.PI/2,size),g=>{
   const u=g.userData,p=g.position,[fl,fr,bl,br]=u.legs,me={g,at:start,next:-1,ready:false,i};C.all.push(me);if(!i)C.hold=me
   let mode='rest',left=rnd(3,20),path=[],sit=1,from=new V(),to=new V(),k=0,T0=1,hop=0,ph=0,side=1,gaze=0,look=0,hush=0,eat=-1,hug=i?0:1,tr=0,tt=0,flare=0,off=0,calm=0
   const taken=j=>C.all.some(m=>m!==me&&(m.at===j||m.next===j))
   const route=goal=>{const prev=new Map([[me.at,null]]),q=[me.at];while(q.length){const a=q.shift();if(a===goal)break;for(const [b,how] of C.to[a])if(!prev.has(b)&&!taken(b)){prev.set(b,[a,how]);q.push(b)}}
     if(!prev.has(goal))return [];const r=[];for(let a=goal;a!==me.at;a=prev.get(a)[0])r.unshift([a,prev.get(a)[1]]);return r}
   me.can=j=>route(j).length>0
   const face=(yaw,dt,rate)=>{const d=wrapA(yaw-g.rotation.y);g.rotation.y+=Math.max(-rate*dt,Math.min(rate*dt,d));return Math.abs(d)}
   return (A,t,dt)=>{const e=q=>Math.min(1,dt*q),holding=C.hold===me,taking=C.take===me,pair=(holding||taking)&&!!C.take&&mode==='rest'&&C.take.at<2&&C.hold.at<2&&C.take.next<0
     left-=dt;let seated=0,goalYaw=null
     // Whoever is coming for the baby sets off promptly, and the others clear that beam.
     if(C.take&&!holding&&C.k===0&&(taking||COLOBUS_SEATS[me.at][0]===0))left=Math.min(left,1.5)
     if(mode==='rest'){
       const S=COLOBUS_SEATS[me.at],partner=me.at===0?1:me.at===1?0:-1
       if(holding){path=[];seated=1;left=Math.max(left,2)}
       else if(taking){if(partner>=0&&C.hold.at===partner){seated=1;me.ready=sit>.97&&Math.abs(off)<.08;path=[]}else if(!path.length&&left<=0){eat=-1;path=route(C.hold.at?0:1);if(!path.length)left=.7}}
       else if(!path.length&&left<=0&&eat<0){const list=C.seats.map((_,j)=>j).filter(j=>j>1&&j!==me.at&&!taken(j)&&(Math.random()<.5||COLOBUS_SEATS[j][3]));path=route(list[Math.floor(Math.random()*list.length)]??me.at);if(!path.length)left=rnd(1,3)}
       if(path.length){const [b,how]=path[0]
         if(taken(b)){path=[];left=rnd(.5,1.5)}
         else{me.next=b;const q=C.seats[b],d=face(Math.atan2(q.x-p.x,q.z-p.z),dt,5);if(d<.1&&sit<.03){path.shift();to.copy(q);from.copy(p);k=0;const L0=from.distanceTo(to);if(how==='leap'){mode='leap';T0=.32+.17*L0;hop=.12+.1*L0}else{mode='walk';T0=L0/.8}}}
       }else{seated=1;const alongX=Math.PI/2;goalYaw=me.at<2?alongX+(pair?(me.at?.55:-.55):0):side*alongX
         if(S[3]&&!holding&&!taking){eat=eat<0?(sit>.98&&Math.random()<dt*.6?0:-1):eat+dt;if(eat>2.6)eat=-1}}
     }else{k=Math.min(1,k+dt/T0);p.lerpVectors(from,to,k);if(mode==='leap')p.y+=4*hop*k*(1-k)
       if(k>=1){p.copy(to);me.at=C.seats.findIndex(q=>q.distanceTo(to)<.01);me.next=-1;mode='rest';if(!path.length){left=rnd(9,30);side=Math.random()<.65?1:-1;eat=-1}}}
     if(goalYaw!==null){off=wrapA(goalYaw-g.rotation.y);face(goalYaw,dt,2.4);off=wrapA(goalYaw-g.rotation.y)}
     sit+=Math.max(-dt/.3,Math.min(dt/.55,seated-sit));const K=sit*sit*(3-2*sit);if(mode==='rest')p.y=C.seats[me.at].y-.25*size*K
     // Arms: round the baby, held out while it is passed, or carrying leaves to the mouth.
     const giving=pair&&C.k>0,want=giving?(holding?1-.75*C.k:.25+.75*C.k):holding?1:0;hug+=(want-hug)*e(4)
     const c=lifeCam&&lifeCam.position,dist=c?Math.hypot(c.x-p.x,c.z-p.z):99
     if((gaze-=dt)<=0){gaze=rnd(3,9);look=rnd(-.8,.8);hush=dist<11&&Math.random()<.5?1:0}
     const lean=mode==='leap'?-Math.atan2(to.y-from.y+(1-2*k)*hop*3,Math.hypot(to.x-from.x,to.z-from.z))*.75:.1,q=mode==='leap'?Math.sin(Math.PI*Math.min(1,k*1.05)):0,r=e(14)
     if(mode==='walk'){ph+=dt*8.5;const s=.42;[[fl,0],[fr,Math.PI],[bl,Math.PI],[br,0]].forEach(([l,o])=>{l.rotation.x+=(s*Math.sin(ph+o)-l.rotation.x)*r;l.rotation.z*=1-r});u.body.rotation.x+=(.1-u.body.rotation.x)*r}
     else{u.body.rotation.x+=((mode==='leap'?lean:.1*(1-K)-1*K)-u.body.rotation.x)*r
       for(const l of [bl,br])l.rotation.x+=((mode==='leap'?(1.2-2*k)*q:-1.35*K)-l.rotation.x)*r
       const ek=eat<0?0:Math.min(1,Math.max(0,eat/.5))*Math.min(1,Math.max(0,(2.6-eat)/.4)),up=eat<0?0:Math.max(0,Math.min(1,(eat-.75)/.4))
       ;[fl,fr].forEach((l,j)=>{const s=j?1:-1,a=mode==='leap'?-1.35*q:(1*K)*(1-hug)+.74*hug-(giving?.75*Math.sin(Math.PI*C.k):0)-(j?0:ek*(1.05+.95*up)),b=mode==='leap'?0:-s*(.3*hug)+(j?0:.2*ek*up)
         l.rotation.x+=(a-l.rotation.x)*e(9);l.rotation.z+=(b-l.rotation.z)*e(9);l.scale.y+=((j||!ek?1-.18*hug:1-.42*up)-l.scale.y)*e(9)})
       u.leaf[0].visible=eat>.55&&eat<1.9}
     const see=hush&&K>.9&&!pair&&!(eat>=0),toC=c?wrapA(Math.atan2(c.x-p.x,c.z-p.z)-g.rotation.y):0,hx=mode==='leap'?-lean+.05:K*(see&&Math.abs(toC)<1.2?1-Math.atan2(c.y-p.y-.4,dist):holding||pair?1.32:.98+(eat>1?.04*Math.sin(t*9):0)),hy=pair?0:see&&Math.abs(toC)<1.2?toC:holding?.25*Math.sin(t*.5):look*K
     u.head.rotation.x+=(hx-u.head.rotation.x)*e(5);u.head.rotation.y+=(hy-u.head.rotation.y)*e(3)
     // The cape lifts and the tail streams out in a leap; at rest the tail hangs straight down.
     flare+=((mode==='leap'?q:0)-flare)*e(9);u.cape.forEach((l,j)=>{const s=j?1:-1;l.rotation.z=s*(.1+.75*flare+.05*Math.sin(t*1.4+i)*K);l.rotation.x=-u.body.rotation.x*.85*K+.55*flare})
     const b=u.body.rotation.x;tr+=((K>.03?-b*K:mode==='leap'?.25-b*.6:.15)-tr)*e(6);tt+=((K>.03?-1.5*K+.05*Math.sin(t*1.1+i*2):0)-tt)*e(6);u.tail.rotation.x=tr;u.tip.rotation.x=tt
     u.mode=mode;u.at=me.at;u.sit=K;u.holding=holding;u.eat=eat;u.pair=pair;g.updateMatrixWorld(true)
     // The one that holds the baby runs the handover.
     if(holding){if(!C.take){if((C.wait-=dt*(dist<12?1.4:1))<=0){const o=C.all.filter(m=>m!==me&&m!==C.last&&m.g.userData.mode==='rest'&&m.can(me.at?0:1)).sort((a,b)=>a.g.position.distanceTo(p)-b.g.position.distanceTo(p));C.take=o[Math.floor(Math.random()*Math.min(3,o.length))]||null;if(C.take){C.take.ready=false;C.gave=0}else C.wait=1.5}}
       else if(!C.take.ready&&!pair&&(C.gave+=dt)>15){C.take=null;C.wait=1}
       else if(C.take.ready){calm+=dt;if(calm>1.6&&Math.abs(off)<.08){C.k=Math.min(1,C.k+dt/3.4);if(C.k>=1){C.last=me;C.hold=C.take;C.take=null;C.k=0;C.wait=rnd(30,70);C.passes++;calm=0;me.ready=false;left=rnd(2,5)}}}}}})}
function colobusBaby(C){
 return actor(()=>colobusActor(18.6,88.8,297.7,Math.PI/2,.4,true),g=>{const u=g.userData,p=g.position,[fl,fr,bl,br]=u.legs,a=new V(),b=new V();let first=true,yaw=Math.PI/2,ln=2,look=0
   return (A,t,dt)=>{const e=q=>Math.min(1,dt*q),h=C.hold;if(!h)return;h.g.userData.lap.getWorldPosition(a);let y=h.g.rotation.y,s=0
     if(C.take&&C.k>0){C.take.g.userData.lap.getWorldPosition(b);s=C.k*C.k*(3-2*C.k);a.lerp(b,s);a.y+=.03*Math.sin(Math.PI*s);y+=wrapA(C.take.g.rotation.y-y)*s}
     p.copy(a);yaw=first?y:yaw+wrapA(y-yaw)*e(8);first=false
     if((ln-=dt)<=0){ln=1.5+Math.random()*4;look=(Math.random()-.5)*1.6}
     // It sits up in the lap, looks about, and waves an arm.
     g.rotation.set(0,yaw+.35,0);const m=Math.sin(Math.PI*s);u.body.rotation.x=-1.05+.04*Math.sin(t*1.7);u.head.rotation.x=.95;u.head.rotation.y+=(look-u.head.rotation.y)*e(4)
     fl.rotation.x=.1-.5*m-.35*Math.max(0,Math.sin(t*.8));fr.rotation.x=.15-.5*m-.3*Math.max(0,Math.sin(t*.57+2));fl.rotation.z=-.25;fr.rotation.z=.25;bl.rotation.x=-1.1+.9*m;br.rotation.x=-1.2+.9*m;u.tail.rotation.x=1;u.tip.rotation.x=-1.4
     u.k=C.k}})}
// Two northern black-crested mangabeys share the colobus habitat. They work along a fallen log on the ground: take hold of a
// plate of bark, lean back until it tears off, pick out what lives underneath, and fill their cheek pouches.
// Sources and guesses are in habitats/mangabey.md.
const MANGABEY_LOG=[17,295.55,300.35,.2],MANGABEY_SPOTS=[0,1,2,3,4,5,6,7].map(i=>295.95+.572*i)
function mangabeyActor(x,y,z,a,size=.95){
 const g=group(scene,x,y,z,a),u=g.userData,k='#262325',shade='#37312f',grey='#5d5249',skin='#2a2524';g.scale.setScalar(size)
 u.body=limb(g,0,.34,-.13,b=>{B(b,k,0,.015,.13,.092,.108,.26,round);B(b,k,0,.035,.31,.086,.088,.105,round)
   // Longer, browner hair over the shoulders.
   for(const s of [-1,1])for(let i=0;i<7;i++){const f=i/6;L(b,i%2?shade:'#3a322d',[s*.055,.075,.36-.17*f],[s*(.1+.012*(i%2)),-.055-.02*Math.sin(Math.PI*f),.3-.19*f],.024,cone)}})
 u.head=limb(u.body,0,.12,.415,h=>{
   B(h,k,0,.025,-.012,.068,.072,.076,round);B(h,skin,0,-.006,.05,.043,.05,.04,round);B(h,skin,0,-.032,.09,.029,.025,.036,round);B(h,'#3a3231',0,.02,.066,.04,.0095,.024,round)
   B(h,'#0d0b0b',-.009,-.02,.122,.006,.005,.004,round);B(h,'#0d0b0b',.009,-.02,.122,.006,.005,.004,round)
   // The tall pointed crest, and long grey-brown whiskers that nearly cover the ears.
   for(let i=0;i<11;i++){const r=i?.026:0,q=i*2.4;L(h,i%3?k:shade,[r*Math.cos(q),.066,-.008+r*Math.sin(q)*1.7],[r*Math.cos(q)*.55,.15-.014*(i%4),-.04+r*Math.sin(q)*1.1],.0165,cone)}
   for(const s of [-1,1]){B(h,skin,s*.068,.012,-.012,.012,.024,.018,round);for(let i=0;i<8;i++){const f=i/7;L(h,i%2?grey:'#7a6c5f',[s*.04,.018-.06*f,.038],[s*(.1-.016*f+.006*(i%2)),.012-.095*f,-.035+.012*f],.0145,cone)}
     B(h,'#8a5a30',s*.0195,.006,.084,.0085);B(h,'#0b0a0a',s*.0195,.006,.0895,.006)}})
 u.cheeks=[-1,1].map(s=>limb(u.head,s*.03,-.038,.045,p=>B(p,'#3a312d',0,0,0,.026,.028,.03,round)))
 const front=[-1,1].map(s=>limb(u.body,s*.064,-.005,.31,p=>monkeyLeg(p,k,.32,true,skin,skin))),back=[-1,1].map(s=>limb(g,s*.064,.34,-.13,p=>monkeyLeg(p,k,.34,false,skin,skin)))
 u.legs=[...front,...back]
 // A tail longer than the body, carried up in an arc.
 const piece=(p,z,len,r0,r1)=>limb(p,0,0,z,q=>{for(let i=0;i<3;i++)L(q,k,[0,0,-len*i/3],[0,0,-len*(i+1)/3-.004],r0+(r1-r0)*i/3)})
 u.tail=limb(u.body,0,.045,-.11,q=>{for(let i=0;i<3;i++)L(q,k,[0,0,-.065*i],[0,0,-.065*(i+1)-.004],.02)});const mid=piece(u.tail,-.195,.21,.0185,.017),far=piece(mid,-.21,.21,.0165,.0145),tip=piece(far,-.21,.16,.014,.009);u.curl=[mid,far,tip]
 ;[u.tail,mid,far,tip].forEach((q,i)=>q.rotation.x=[1.05,.35,.45,.6][i])
 u.species='northern black-crested mangabey';return g}
// A curved piece of bark: an arc round the log from angle a0 to a1 (0 faces the monkeys, a quarter turn is the top).
function barkShell(p,color,r,a0,a1,z0,z1,x=0,y=0,seed=1){
 const n=7,m=5,pos=[],idx=[],d=.014;for(const o of [d,0])for(let i=0;i<=n;i++)for(let j=0;j<=m;j++){const e=(j===0?-1:j===m?1:0)*.022*Math.sin(i*2.7+seed*1.9),w=(i===0||i===n?.03:0)*Math.sin(j*2.3+seed),a=a0+(a1-a0)*i/n+w,R=r+o+(o?.004*Math.sin(i*4.1+j*2.9+seed):0);pos.push(-R*Math.cos(a)-x,R*Math.sin(a)-y,z0+(z1-z0)*j/m+e)}
 const at=(k,i,j)=>k*(n+1)*(m+1)+i*(m+1)+j,quad=(a,b,c,e)=>idx.push(a,b,c,a,c,e,a,c,b,a,e,c)
 for(let i=0;i<n;i++)for(let j=0;j<m;j++){quad(at(0,i,j),at(0,i,j+1),at(0,i+1,j+1),at(0,i+1,j));quad(at(1,i,j),at(1,i,j+1),at(1,i+1,j+1),at(1,i+1,j))}
 for(let i=0;i<n;i++)for(const j of [0,m])quad(at(0,i,j),at(0,i+1,j),at(1,i+1,j),at(1,i,j));for(let j=0;j<m;j++)for(const i of [0,n])quad(at(0,i,j),at(0,i,j+1),at(1,i,j+1),at(1,i,j))
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(idx);const flat=g.toNonIndexed();flat.computeVertexNormals();const N=flat.attributes.position.count,uv=[];for(let i=0;i<N;i++)uv.push(flat.attributes.position.getZ(i),.5);flat.setAttribute('uv',new T.Float32BufferAttribute(uv,2));flat.setIndex([...Array(N).keys()]);return add(p,flat,color,0,0,0,1,1,1)}
function mangabeyLog(M){
 const [X,z0,z1,R0]=MANGABEY_LOG,y0=H(X,z0)+.15,y1=H(X,z1)+.15,len=Math.hypot(z1-z0,y1-y0),pitch=-Math.atan2(y1-y0,z1-z0),bark=['#4f4135','#5d4d3e','#463a30']
 return actor(()=>{const g=group(scene,X,(y0+y1)/2,(z0+z1)/2,0);g.rotation.x=pitch
   limb(g,0,0,0,p=>{const c=add(p,new T.CylinderGeometry(R0*.985,R0*.985,len,28),'#b48a5e',0,0,0,1,1,1);c.rotation.x=Math.PI/2
     // Bark that stays: the underside, the far side and both ends.
     for(let j=0;j<8;j++){const l=len/8;barkShell(p,bark[j%3],R0,1.86,4.1+.2*(j%2),-len/2+l*j,-len/2+l*(j+1)+.01,0,0,j);barkShell(p,bark[(j+1)%3],R0+.002,4.05,6.42,-len/2+l*j-.03,-len/2+l*(j+1)-.02,0,0,j+9)}
     const lo=(MANGABEY_SPOTS[0]-(z0+z1)/2)/Math.cos(pitch),hi=(MANGABEY_SPOTS[7]-(z0+z1)/2)/Math.cos(pitch);barkShell(p,bark[1],R0,.1,1.9,-len/2,lo-.27,0,0,3);barkShell(p,bark[2],R0,.1,1.9,hi+.27,len/2,0,0,5)
     for(let i=0;i<9;i++)B(p,'#8d6842',-(R0-.002)*Math.cos(.3+.13*i),(R0-.002)*Math.sin(.3+.13*i),-len/2+.35+i*.48,.012,.005,.15,round).rotation.z=Math.PI/2-.3-.13*i})
   // One loose plate per place, hinged low on the side where the monkeys sit.
   M.strips=MANGABEY_SPOTS.map((z,n)=>{const c0=.09,hx=-(R0+.012)*Math.cos(c0),hy=(R0+.012)*Math.sin(c0),lz=(z-(z0+z1)/2)/Math.cos(pitch)
     const s=limb(g,hx,hy,lz,p=>{barkShell(p,bark[n%3],R0,c0,1.88,-.275,.275,hx,hy,n+20)})
     return {limb:s,x:hx,y:hy,z:lz,on:true,k:0,fall:-1}})
   M.log=g;return g},()=>(A,t,dt)=>{})}
function mangabey(M,i){
 const rnd=(a,b)=>a+Math.random()*(b-a),size=[1.02,.9][i],X=MANGABEY_LOG[0]-.43*size,start=[1,5][i]
 return actor(()=>mangabeyActor(X,H(X,MANGABEY_SPOTS[start]),MANGABEY_SPOTS[start],Math.PI/2,size),g=>{
   const u=g.userData,p=g.position,[fl,fr,bl,br]=u.legs,me={g,at:start,next:start,i};M.all[i]=me
   let mode='look',left=rnd(1,4),sit=1,ph=0,v=0,k=0,pull=0,food=.2,bites=0,bt=0,gaze=0,look=0,up=0,uk=0,lean=0,tw=0,gy=p.y,arm=[0,0],hit=new V(),tail=[1.05,.35,.45,.6],strip=null,since=0
   const logTop=()=>M.log.localToWorld(hit.set(0,MANGABEY_LOG[3]+.012,M.strips[me.at].z)).y
   const free=j=>{const o=M.all[1-i];return j>=0&&j<8&&(i?j-1>Math.max(o?o.at:0,o?o.next:0):j+1<Math.min(o?o.at:7,o?o.next:7))}
   // Aim an arm (from the shoulder) at a point in the world.
   const aim=(l,j,q,w,dt)=>{const s=j?1:-1,b=u.body.rotation.x;hit.copy(q);g.worldToLocal(hit);const sy=.34+u.body.position.y-.34-.005*Math.cos(b)-.31*Math.sin(b),sz=-.13+.31*Math.cos(b)+.005*Math.sin(b),dy=hit.y-sy,dz=hit.z-sz,D=Math.hypot(dy,dz)
     const a=-Math.atan2(dz,-dy)-b,e=Math.min(1,dt*11);const turn=(a*w+(-b-.35)*(1-w)-l.rotation.x)*e;l.rotation.x+=Math.max(-8.5*dt,Math.min(8.5*dt,turn));l.rotation.z+=(Math.atan2(hit.x-s*.064,D)*w-l.rotation.z)*e;l.scale.y+=(1+(Math.max(.62,Math.min(1.22,D/.33))-1)*w-l.scale.y)*e}
   const grip=new V(),rest=new V(),mouth=new V()
   return (A,t,dt)=>{const e=q=>Math.min(1,dt*q);left-=dt;since+=dt
     const c=lifeCam&&lifeCam.position,dist=c?Math.hypot(c.x-p.x,c.z-p.z):99,S0=M.strips[me.at];let seated=1,yaw=Math.PI/2,wantLean=0,h0=0,h1=0
     // Keepers bring fresh wood when nobody is there to see it.
     if(!i&&dist>45)for(const s of M.strips)if(!s.on&&s.age>240&&s!==strip){s.on=true;s.k=0;s.fall=-1;s.limb.position.set(s.x,s.y,s.z);s.limb.rotation.set(0,0,0)}
     if(!i)for(const s of M.strips)if(!s.on)s.age=(s.age||0)+dt
     if(mode==='look'){if(left<=0){
         if(S0.on){mode='grip';left=rnd(.7,1.2)}
         else if(food>.75&&Math.random()<.6){mode='up';k=0}
         else{const list=[0,1,2,3,4,5,6,7].filter(j=>j!==me.at&&free(j)),good=list.filter(j=>M.strips[j].on),from=good.length?good:list,j=from[Math.floor(Math.random()*from.length)];if(j===undefined||!good.length&&Math.random()<.5){mode='pick';bites=2+Math.floor(Math.random()*4);bt=0}else{me.next=j;mode='go'}}}}
     else if(mode==='grip'){h0=h1=1;wantLean=.25;if(left<=0){mode='pull';pull=0;strip=S0;since=0}}
     else if(mode==='pull'){h0=h1=1;pull+=dt/2.7;
       // Three heaves; the plate gives a little more each time.
       const n=Math.min(2,Math.floor(pull*3)),f=pull*3-n,heave=Math.sin(Math.PI*Math.min(1,f));wantLean=.15-.42*heave;const goal=.16*(n+Math.min(1,f*1.6))+.12*heave+(pull>.86?(pull-.86)*3.6:0);S0.k+=(goal-S0.k)*e(10);S0.limb.rotation.z=S0.k
       if(pull>=1){mode='drop';S0.on=false;S0.age=0;S0.fall=0}}
     else if(mode==='drop'){S0.fall=Math.min(1,S0.fall+dt/.75);const f=S0.fall,q=f*f*(3-2*f);h0=h1=1-Math.min(1,f*3.5);const wx=X-.42,wz=MANGABEY_SPOTS[me.at]+.3;rest.set(wx,H(wx,wz)+.105,wz);M.log.worldToLocal(rest)
       S0.limb.position.set(S0.x+(rest.x-S0.x)*q,S0.y+(rest.y-S0.y)*q+.16*Math.sin(Math.PI*f),S0.z+(rest.z-S0.z)*Math.sqrt(Math.min(1,f*1.6)));S0.limb.rotation.set(0,0,S0.k+(Math.PI-.585-Math.atan2(H(wx-.3,wz)-H(wx,wz),.3)-S0.k)*q)
       if(f>=1){mode='pick';bites=4+Math.floor(Math.random()*4);bt=0;strip=null}}
     else if(mode==='pick'){bt+=dt/1.25;wantLean=.22;if(bt>=1){bt=0;food=Math.min(1,food+.11);if(--bites<=0){mode='look';left=rnd(1.5,4)}}}
     else if(mode==='go'){seated=0;const dz=MANGABEY_SPOTS[me.next]-p.z;yaw=dz>0?0:Math.PI;if(Math.abs(dz)<.012){v=0;p.z=MANGABEY_SPOTS[me.next];me.at=me.next;mode='look';left=rnd(.8,2.5)}}
     else if(mode==='up'||mode==='down'){seated=mode==='up'&&k>.7||mode==='down'&&k<.15?1:.35;k=Math.min(1,k+dt/.55);if(k>=1){if(mode==='up'){mode='top';left=rnd(14,34)}else{mode='look';left=rnd(1,3)}}}
     else if(mode==='top'){if(left<=0){mode='down';k=0}}
     // Turn, then walk along the log.
     const d=wrapA(yaw-g.rotation.y),rate=Math.max(-4*dt,Math.min(4*dt,d*e(10)));g.rotation.y+=rate
     if(mode==='go'){const dz=MANGABEY_SPOTS[me.next]-p.z,go=Math.abs(d)<.15&&sit<.15?Math.min(.75,.12+Math.abs(dz)*1.9):0;v+=(go-v)*e(6);p.z+=Math.sign(dz)*Math.min(Math.abs(dz),v*dt)}else v=0
     uk=mode==='top'?1:mode==='up'?k:mode==='down'?1-k:0;const ks=uk*uk*(3-2*uk),hop=mode==='up'||mode==='down'?Math.sin(Math.PI*k)*.2:0
     p.x=X+(MANGABEY_LOG[0]-X)*ks;gy+=(H(X,p.z)-gy)*e(12);sit+=Math.max(-dt/.35,Math.min(dt/.5,seated-sit));const K=sit*sit*(3-2*sit)
     p.y=gy+(ks>0?(logTop()-gy)*ks+hop:0);u.body.position.y=.34-.245*K
     for(const l of [bl,br])l.position.y=u.body.position.y
     lean+=(wantLean-lean)*e(9);u.body.rotation.x+=(((mode==='go'?.04:.1)*(1-K)+(-1+lean)*K)-u.body.rotation.x)*e(12)
     ph+=v*dt*2*Math.PI/.62
     const st=Math.min(1,v/.3)
     ;[bl,br].forEach((l,j)=>{const a=-1.36*K+(1-K)*.46*st*Math.sin(ph+(j?0:Math.PI));l.rotation.x+=(a-l.rotation.x)*e(14)})
     g.updateMatrixWorld(true)
     // Hands: on the plate, picking at the bare wood and going to the mouth, or resting.
     const sL=S0.limb;if(h0>0){sL.localToWorld(grip.set(.2,.155,0))}
     const f=mode==='pick'?bt:0,to=f<.45?0:f<.62?(f-.45)/.17:f<.85?1:1-(f-.85)/.15
     if(mode==='pick'){M.log.localToWorld(grip.set(-MANGABEY_LOG[3]*.72,MANGABEY_LOG[3]*.72,S0.z+.07*Math.sin(bites*2.1)+.012*Math.sin(t*17)*(1-to)));u.head.localToWorld(mouth.set(0,-.05,.12));grip.lerp(mouth,to)}
     ;[fl,fr].forEach((l,j)=>{const busy=mode==='pick'?(bites%2===j?1:.0):h0
       if(busy>.01)aim(l,j,grip,busy,dt)
       else{const b=u.body.rotation.x,a=K>.4?-b-.42:.46*st*Math.sin(ph+(j?Math.PI:0))-b;l.rotation.x+=Math.max(-8.5*dt,Math.min(8.5*dt,(a-l.rotation.x)*e(11)));l.rotation.z+=(0-l.rotation.z)*e(9);l.scale.y+=(1-l.scale.y)*e(9)}})
     food=Math.max(.05,food-dt*(mode==='top'?.022:.002));const chew=mode==='top'&&food>.15||mode==='look'&&food>.3||mode==='pick'&&to<.2?Math.sin(t*10+i):0
     u.cheeks.forEach((q,j)=>{const w=.75+.85*food+.05*chew;q.scale.setScalar(w);q.position.x=(j?1:-1)*(.028+.012*food)})
     if((gaze-=dt)<=0){gaze=rnd(1.2,4);look=dist<13&&Math.random()<.4?Math.max(-1,Math.min(1,wrapA(Math.atan2(c.x-p.x,c.z-p.z)-g.rotation.y))):rnd(-.8,.8)}
     const down=mode==='grip'||mode==='pull'||mode==='pick',hx=(down?1.35-lean+(mode==='pull'?-.2:0):.92)*K+.02*chew,hy=down?0:mode==='go'?look*.3:look
     u.head.rotation.x+=(hx-u.head.rotation.x)*e(6);u.head.rotation.y+=(hy-u.head.rotation.y)*e(4)
     // The tail is carried high, and hangs behind when the monkey sits up on the log.
     const b=u.body.rotation.x,T1=ks>.5?[-.15-b,-1.1,-.15,.5]:K>.5?[.72-b,.4,.5,.6]:[1.05-b,.35+.08*Math.sin(ph),.45,.6];T1.forEach((a,n)=>tail[n]+=(a+.04*Math.sin(t*1.2+n+i)-tail[n])*e(5));u.tail.rotation.x=tail[0];u.curl.forEach((q,n)=>q.rotation.x=tail[n+1])
     u.mode=mode;u.at=me.at;u.food=food;u.sit=K;u.on=ks;u.v=v
   }})}
function mangabeys(){const M={all:[],strips:[],log:null};mangabeyLog(M);mangabey(M,0);mangabey(M,1)}
function colobusYard(){
 const Y=COLOBUS_YARD,first=!colobusYard.built,TOP=98.8,net=[],post='#30352f'
 for(let j=1;j<Y.length;j++){const [x,z]=Y[j-1],[u,v]=Y[j],a=H(x,z)-.3,b=H(u,v)-.3;net.push(x,a,z,u,b,v,u,TOP,v,x,a,z,u,TOP,v,x,TOP,z);L(scene,post,[x,a,z],[x,TOP,z],.075);L(scene,post,[x,TOP,z],[u,TOP,v],.03);L(scene,post,[x,a+.45,z],[u,b+.45,v],.03);if(first)EarthMotion.wall(trailSolids,x,z,u,v,Math.min(a,b),TOP)}
 const sh=new T.Shape();sh.moveTo(Y[0][0],-Y[0][1]);for(const [x,z] of Y.slice(1))sh.lineTo(x,-z)
 const rg=new T.ShapeGeometry(sh);rg.rotateX(-Math.PI/2);const rp=rg.attributes.position;for(const i of rg.index.array)net.push(rp.getX(i),TOP,rp.getZ(i))
 northNet(Y,net,true);colobusYard.built=true
 const wood='#80694c',bark='#6c573f',rope='#b09a72'
 COLOBUS_BEAMS.forEach(([x,z,u,v,y],n)=>{L(scene,wood,[x,y,z],[u,y,v],.062)
   for(const f of [.06,.94]){const X=x+(u-x)*f,Z=z+(v-z)*f;L(scene,bark,[X,H(X,Z)-.3,Z],[X,y+(n===1?.9:.35),Z],.08)}})
 // Ropes that sag between the beams.
 for(const [a,b,s] of [[[18.6,88.75,301.05],[16.4,88.95,303.6],.35],[[15.2,89.6,300.1],[16.4,89.2,303.6],.5],[[15.59,90.4,295.2],[11.08,88.6,295.8],.55],[[13.4,88.95,305.1],[11.57,88.3,300.8],.6]])for(let i=0;i<8;i++){const q=f=>[a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f-4*s*f*(1-f),a[2]+(b[2]-a[2])*f];L(scene,rope,q(i/8),q((i+1)/8),.021)}
 // Fresh-cut leafy branches tied up where they feed.
 for(const [b,x,z,leafy] of COLOBUS_SEATS)if(leafy){const y=COLOBUS_BEAMS[b][4],e=b===2?[.35,-.2]:b===3?[0,.55]:[0,-.5],X=x+e[0],Z=z+e[1];L(scene,bark,[X,y,Z],[X+e[0]*.5,y+.62,Z+e[1]*.5],.014)
   for(let i=0;i<26;i++){const a=i*2.4,f=.25+.75*(i%9)/9,r=.07+.17*((i*7%13)/13),q=B(scene,['#5d8f3a','#78a848','#4c7c33'][i%3],X+e[0]*.5*f+r*Math.cos(a),y+.62*f+.08*Math.sin(i),Z+e[1]*.5*f+r*Math.sin(a),.032,.008,.066,round);q.rotation.set(.7*Math.sin(i*3),a,.5*Math.cos(i*5))}}
 const C=colobusShare();for(let i=0;i<5;i++)colobus(C,i);colobusBaby(C)
 mangabeys()
}
AREA_HOOKS.push([14,300,colobusYard])
// The two maned wolves on Upper Park Way in Northern Frontier. One dozes in the brush while the other goes through the tall
// grass on its long black legs, stops, turns its big ears one at a time towards a rustle, creeps up, and pounces.
// Sources and guesses are in habitats/maned-wolf.md.
const MANED_YARD=[[-235.6,254.6],[-235.4,252.3],[-231,250.3],[-226,248.3],[-221,246.5],[-214,244.9],[-215,251.5],[-216.2,256.7],[-222,256.9],[-228.4,256.4],[-235.6,254.6]]
const MANED_BASIN=[-228.9,252.4,.85],MANED_BEDS=[[-217.8,254.2],[-225.2,254.5]]
function manedWolfActor(x,y,z,a,size=1){
 const g=group(scene,x,y,z,a),u=g.userData,c='#c0703a',lite='#d08d55',dark='#1f1a18',white='#efe6d8';g.scale.setScalar(size)
 u.body=limb(g,0,.74,0,b=>{
   stockProfile(b,c,[[-.47,.02,.02,.03],[-.43,.015,.075,.1],[-.32,.005,.1,.135],[-.15,-.005,.098,.135],[.02,-.015,.104,.15],[.18,-.015,.108,.165],[.3,.01,.1,.155],[.39,.04,.07,.11],[.43,.05,.02,.04]])
   B(b,lite,0,-.1,.02,.07,.07,.3,round)})
 // The mane: long dark hair from the nape over the shoulders.
 u.mane=limb(u.body,0,.12,.12,p=>{B(p,dark,0,.002,.07,.04,.03,.19,round).rotation.x=-.12;for(let i=0;i<34;i++){const f=i/33,s=(i%5-2)*.013;L(p,dark,[s,-.012+.035*f,-.12+.34*f],[s*1.7,.028+.03*Math.sin(Math.PI*(.2+.7*f))+.008*(i%3),-.225+.34*f],.014,cone)}})
 u.neck=limb(u.body,0,.07,.33,n=>{L(n,c,[0,-.03,-.02],[0,.22,.15],.078);B(n,c,0,.02,.02,.085,.11,.1,round);B(n,white,0,.115,.125,.045,.075,.035,round).rotation.x=.6;B(n,dark,0,.13,.018,.03,.12,.022,round).rotation.x=.62;for(let i=0;i<18;i++){const f=i/17,s=(i%5-2)*.011;L(n,dark,[s,.03+.18*f,-.045+.12*f],[s*1.6,.055+.18*f+.008*(i%3),-.125+.12*f],.013,cone)}})
 u.head=limb(u.neck,0,.24,.16,h=>{
   stockProfile(h,c,[[-.085,.005,.02,.03],[-.06,.01,.055,.06],[0,.012,.066,.066],[.05,.002,.052,.054],[.1,-.012,.034,.038],[.17,-.022,.026,.028],[.225,-.027,.021,.022],[.24,-.027,.008,.01]])
   stockProfile(h,dark,[[.13,-.017,.03,.031],[.18,-.021,.027,.0275],[.226,-.026,.022,.0225],[.243,-.027,.009,.011]])
   B(h,white,0,-.034,.02,.042,.026,.06,round);B(h,'#0d0b0b',0,-.014,.241,.013,.011,.011,round)
   for(const s of [-1,1]){B(h,'#7a4a1f',s*.043,.026,.062,.0125,.0115,.012,round);B(h,'#0c0a09',s*.0475,.027,.067,.0085);B(h,lite,s*.038,-.012,.02,.024,.032,.045,round)}})
 u.ears=[-1,1].map(s=>limb(u.head,s*.045,.055,-.012,q=>{B(q,c,s*.012,.075,-.006,.036,.085,.013,round);B(q,white,s*.012,.07,.006,.024,.066,.0085,round);L(q,c,[s*.013,.12,-.003],[s*.016,.172,-.004],.018,cone)}))
 u.jaw=limb(u.head,0,-.04,.055,j=>{L(j,dark,[0,0,0],[0,.004,.155],.016)})
 u.tail=limb(u.body,0,.045,-.44,p=>{for(let k=0;k<18;k++){const f=k/17;B(p,k>13?white:c,0,-.32*f*f*.55-.15*f,-.02-.2*f+.05*f*f,.03+.02*Math.sin(Math.PI*Math.min(1,f*1.05)),.045,.031+.018*Math.sin(Math.PI*f),round).rotation.x=.9-.7*f}})
 // Each leg: an upper part to the wrist or hock's hinge, and a lower part. Black "stockings" reach well up.
 u.stilts=[[-1,1],[1,1],[-1,-1],[1,-1]].map(([s,d])=>{const f=d>0,l1=f?.215:.42,l2=f?.5:.3
   const up=limb(g,s*.062,.72,f?.27:-.33,p=>{
     if(f){B(p,c,0,-.02,0,.047,.12,.075,round);L(p,c,[0,-.06,0],[0,-l1,0],.041)}
     else{B(p,c,0,-.05,.03,.052,.13,.095,round);L(p,c,[0,-.1,.05],[0,-.22,.045],.043);L(p,dark,[0,-.21,.047],[0,-l1,0],.026)}
     B(p,f?c:dark,0,-l1,0,f?.038:.027,f?.038:.027,f?.038:.027,round)})
   const toes=(p,y)=>{B(p,dark,0,y+.018,.025,.028,.02,.045,round);for(const i of [-1,0,1])B(p,'#2b2421',i*.016,y+.012,.06-.006*Math.abs(i),.011,.012,.018,round)}
   const low=limb(up,0,-l1,0,p=>{if(f){L(p,c,[0,0,0],[0,-.07,0],.034);L(p,dark,[0,-.06,0],[0,-.27,0],.025);B(p,dark,0,-.27,0,.026,.026,.026,round)}else{L(p,dark,[0,0,0],[0,-l2+.03,0],.022);toes(p,-l2)}})
   const hand=f?limb(low,0,-.27,0,p=>{L(p,dark,[0,0,0],[0,-.2,0],.022);toes(p,-.23)}):null
   return {up,low,hand,l1,l2,x:s*.062,z:f?.27:-.33}})
 // Reach a point given from the hip: dz ahead and dy below. The hinge always points backwards.
 u.reach=(l,dz,dy)=>{const D=Math.max(Math.abs(l.l1-l.l2)+.02,Math.min(l.l1+l.l2-.004,Math.hypot(dz,dy))),t=Math.atan2(dz,dy),A=Math.acos((l.l1**2+D*D-l.l2**2)/(2*l.l1*D)),K=Math.acos((l.l1**2+l.l2**2-D*D)/(2*l.l1*l.l2));return [-(t-A),-(Math.PI-K)]}
 u.stand=()=>u.stilts.forEach(l=>{const [a,b]=u.reach(l,0,.7);l.up.rotation.x=a;l.low.rotation.x=b});u.stand()
 u.species='maned wolf';return g}
function manedWolf(P,i){
 const rnd=(a,b)=>a+Math.random()*(b-a),[bx,bz]=MANED_BEDS[i]
 return actor(()=>manedWolfActor(...(i?[bx,H(bx,bz),bz]:[-223,H(-223,251),251]),i?1.4:-.6,i?.97:1.03),g=>{
   const u=g.userData,p=g.position,sz=g.scale.x,me={p,i,awake:!i,to:null};P.push(me)
   let mode=i?'doze':'listen',left=i?rnd(60,120):3,hunts=0,goal=null,prey=[p.x,p.z],v=0,ph=0,lie=i?1:0,crouch=0,low=0,k=0,from=new V(),to=new V(),up=0,ear=[0,0],et=[0,0],en=[1,2],look=0,lt=0,ln=2,flare=0,dig=0,chew=0,gy=H(p.x,p.z),tilt=0,ty=0,hd=0,nk=i?1:0
   const other=()=>P.find(q=>q!==me),ok=(x,z,m=1.15)=>insideBy(x,z,MANED_YARD,m)&&Math.hypot(x-MANED_BASIN[0],z-MANED_BASIN[1])>1.75
   const clear=(x,z,m)=>{for(let j=1;j<=10;j++)if(!ok(p.x+(x-p.x)*j/10,p.z+(z-p.z)*j/10,m))return false;const o=other();if(!o)return true;const [u0,v0]=o.to||[o.p.x,o.p.z];for(let a=0;a<=8;a++)for(let b=0;b<=8;b++)if(Math.hypot(p.x+(x-p.x)*a/8-o.p.x-(u0-o.p.x)*b/8,p.z+(z-p.z)*a/8-o.p.z-(v0-o.p.z)*b/8)<2)return false;return true}
   const pick=(a,b)=>{for(let j=0;j<70;j++){const d=rnd(a,b),t=Math.random()*tau,x=p.x+d*Math.sin(t),z=p.z+d*Math.cos(t);if(clear(x,z,1.9))return [x,z]}return null}
   const home=()=>{if(clear(bx,bz,.9))return [bx,bz];let best=null,D=99;for(let j=0;j<90;j++){const x=rnd(-234,-215),z=rnd(246,256);if(ok(x,z,1.9)&&clear(x,z,1.15)){let good=true;for(let q=1;q<=10;q++)if(!ok(x+(bx-x)*q/10,z+(bz-z)*q/10,.9))good=false;const d=Math.hypot(x-p.x,z-p.z)+Math.hypot(x-bx,z-bz);if(good&&d<D&&Math.hypot(x-p.x,z-p.z)>.6){D=d;best=[x,z]}}}return best}
   return (A,t,dt)=>{const e=q=>Math.min(1,dt*q),h=habitatClock().hour,dusk=h<8||h>=16.5,c=lifeCam&&lifeCam.position,near=c?Math.hypot(c.x-p.x,c.z-p.z):99;left-=dt*(mode==='doze'&&(near<16||dusk)?1.8:1)
     let speed=0,wantLow=0,wantCrouch=0,wantLie=0,air=0,steer=null
     if(mode==='doze'){wantLie=1;if(left<=0){mode='rise';left=2.5;hunts=dusk?6:4}}
     else if(mode==='rise'){if(left<=0){mode='listen';left=rnd(2,4)}}
     else if(mode==='walk'){steer=goal;speed=.95;if(Math.hypot(goal[0]-p.x,goal[1]-p.z)<.25){if(goal[0]===bx&&goal[1]===bz){mode='settle';left=1.5}else if(hunts<=0){goal=home();if(!goal){hunts=1;mode='listen';left=1}}else{mode='listen';left=rnd(3,6.5)}}}
     else if(mode==='settle'){if(left<=0){mode='doze';left=rnd(70,150)}}
     else if(mode==='listen'){
       if(left<=0){if(hunts<=0){goal=home();if(goal)mode='walk';else{hunts=1;left=.5}}
         else if(Math.random()<.72){const q=pick(2.6,4.2);if(q){prey=q;mode='stalk';left=14}else{goal=pick(3,9);if(goal)mode='walk';else left=.8}}
         else{goal=pick(4,10)||pick(1.6,4);if(goal)mode='walk';else left=.8}}}
     else if(mode==='stalk'){steer=prey;speed=.32;wantLow=1;wantCrouch=.55;const d=Math.hypot(prey[0]-p.x,prey[1]-p.z);if(d<1.75){speed=0;if(v<.05&&Math.abs(wrapA(Math.atan2(prey[0]-p.x,prey[1]-p.z)-g.rotation.y))<.08){mode='crouch';left=rnd(1,1.8)}}else if(left<=0){mode='listen';left=1}}
     else if(mode==='crouch'){steer=prey;wantLow=.75;wantCrouch=1;if(left<=0){mode='pounce';k=0;from.copy(p);const a=g.rotation.y,D=Math.hypot(prey[0]-p.x,prey[1]-p.z)-.5*sz;to.set(p.x+Math.sin(a)*D,0,p.z+Math.cos(a)*D);hunts--}}
     else if(mode==='pounce'){k=Math.min(1,k+dt/.62);p.x=from.x+(to.x-from.x)*k;p.z=from.z+(to.z-from.z)*k;air=4*k*(1-k)*.62;if(k>=1){mode='dig';left=rnd(1.8,2.8)}}
     else if(mode==='dig'){wantLow=1.5;wantCrouch=.5;if(left<=0){mode='eat';left=rnd(2.2,3.6)}}
     else if(mode==='eat'){if(left<=0){mode='listen';left=rnd(3,6)}}
     // Walking: turn towards the goal and go where the nose points.
     if(steer){const off=wrapA(Math.atan2(steer[0]-p.x,steer[1]-p.z)-g.rotation.y),r=mode==='walk'?1.5:1;ty+=(Math.max(-r,Math.min(r,off*2.4))-ty)*e(6);speed*=Math.max(0,Math.cos(off))**2;if(mode==='walk'){const d=Math.hypot(steer[0]-p.x,steer[1]-p.z);speed=Math.min(speed,.25+d*.9,.6*d/Math.max(.05,Math.abs(Math.sin(off))))}}else ty+=-ty*e(8)
     g.rotation.y+=ty*dt;v+=(speed-v)*e(3);if(mode!=='pounce'){p.x+=Math.sin(g.rotation.y)*v*dt;p.z+=Math.cos(g.rotation.y)*v*dt}
     me.awake=mode!=='doze';me.to=mode==='walk'?goal:mode==='stalk'||mode==='crouch'||mode==='pounce'?prey:null
     lie+=Math.max(-dt/1.5,Math.min(dt/1.9,wantLie-lie));crouch+=(wantCrouch-crouch)*e(4);low+=(wantLow-low)*e(mode==='dig'?9:3);const Lq=lie*lie*(3-2*lie)
     gy+=(H(p.x,p.z)-gy)*e(12);p.y=gy
     const drop=.565*Lq+.17*crouch*(1-Lq),rise=air/sz,step=Math.max(Math.min(1,v/.3),Math.min(1,Math.abs(ty)*1.2)),cyc=(.55+.42*Math.min(1,v/.9))*sz
     ph+=Math.max(v*dt/cyc,Math.abs(ty)*dt*.45)
     u.body.position.y=.74-drop+rise+.012*Math.sin(ph*4*Math.PI)*step*Math.min(1,v);tilt+=((mode==='pounce'?-.42+.95*k:.05*crouch+(mode==='dig'?.16:0)+.8*Math.atan2(H(p.x-Math.sin(g.rotation.y)*.35,p.z-Math.cos(g.rotation.y)*.35)-H(p.x+Math.sin(g.rotation.y)*.35,p.z+Math.cos(g.rotation.y)*.35),.7))-tilt)*e(mode==='pounce'?10:5);u.body.rotation.x=tilt
     const cs=Math.cos(g.rotation.y),sn=Math.sin(g.rotation.y)
     u.stilts.forEach((l,j)=>{const front=l.z>0,q=((ph+[.12,.62,0,.5][j])%1+1)%1,air0=q>.62,s0=(q-.62)/.38,A0=.31*Math.min(cyc/sz,.95)*Math.min(1,v/.3),hy=.72-drop+rise-l.z*tilt
       let dz=air0?-A0*Math.cos(Math.PI*s0):A0*(1-2*q/.62),lift=air0?Math.sin(Math.PI*s0)*(.05+.09*Math.min(1,v))*step:0
       if(!front&&mode==='crouch')dz+=.1*crouch
       const X=p.x+(cs*l.x+sn*(l.z+dz))*sz,Z=p.z+(-sn*l.x+cs*(l.z+dz))*sz,fy=(H(X,Z)-p.y)/sz
       let [a,b]=u.reach(l,dz,hy-fy-lift)
       // In the air: hind legs trail, forelegs reach. On its belly: folded.
       if(rise>0||mode==='pounce'){const w=Math.min(1,Math.sin(Math.PI*k)*1.15),fa=front?-.55-.35*k:.75-1.3*k,fb=front?-.9*(1-k)-.12:-.25-.35*k;a+=(fa-a)*w;b+=(fb-b)*w}
       l.fold=(air0?Math.sin(Math.PI*s0)*.95*step:0)*(1-Lq)+(mode==='pounce'?.9*(1-k):0)
       if(Lq>0){const fa=front?1:-1.25,fb=front?-2.5:2.82;a+=(fa-a)*Lq;b+=(fb-b)*Lq}
       l.up.position.y=hy;const cap=q=>Math.max(-18*dt,Math.min(18*dt,q*e(34)));l.up.rotation.x+=cap(a-l.up.rotation.x);l.low.rotation.x+=cap(b-l.low.rotation.x)})
     for(const l of u.stilts)if(l.hand)l.hand.rotation.x+=((l.fold||0)-l.hand.rotation.x)*e(22)
     // Head and ears. Listening, each ear turns by itself; on the hunt both point ahead.
     if((ln-=dt)<=0){ln=rnd(1.4,4);lt=mode==='listen'?rnd(-.9,.9):mode==='walk'?rnd(-.3,.3):0;if(mode==='listen'&&near<11&&Math.random()<.35)lt=Math.max(-1.1,Math.min(1.1,wrapA(Math.atan2(c.x-p.x,c.z-p.z)-g.rotation.y)))}
     if(mode==='listen'&&left<1.4)lt*=1-e(3);look+=((mode==='listen'||mode==='walk'||mode==='rise'?lt:0)-look)*e(3)
     chew+=((mode==='eat'?1:0)-chew)*e(4);dig+=((mode==='dig'?1:0)-dig)*e(5)
     const sleep=Lq>.9&&mode==='doze'
     hd+=((sleep?-.35:-.35*Math.min(1,low)+.5*dig+(mode==='pounce'?.5:0))-hd)*e(6);nk+=((sleep?1:0)-nk)*e(1.6)
     u.neck.rotation.set(.12+.62*low+.95*nk*Lq-tilt*.6+.05*Math.sin(ph*4*Math.PI)*step*Math.min(1,v),look*.55,0)
     u.head.rotation.set(.1+hd+.12*dig*Math.sin(t*13)-.12*chew,look*.6,mode==='listen'?.16*Math.sin(t*.9+i):0);u.jaw.rotation.x=chew*(.14+.13*Math.sin(t*11))
     for(const j of [0,1]){if((en[j]-=dt)<=0){en[j]=rnd(.5,2.4);et[j]=mode==='listen'||mode==='doze'?rnd(-.35,1.25):0}ear[j]+=(et[j]*(mode==='stalk'||mode==='crouch'||mode==='pounce'?0:1)-ear[j])*e(9);u.ears[j].rotation.set(mode==='dig'?-.5:0,(j?1:-1)*ear[j],-(j?1:-1)*.2)}
     // The mane stands up when the other wolf comes close.
     const o=other(),tense=o&&o.awake&&me.awake&&Math.hypot(o.p.x-p.x,o.p.z-p.z)<4.5?1:0;flare+=(tense-flare)*e(3);u.mane.scale.y=1+.7*flare
     u.tail.rotation.set(.1*Math.sin(t*1.3)+(mode==='pounce'?-.7:0)-.5*Lq,0,.12*Math.sin(ph*2*Math.PI)*step)
     u.mode=mode;u.v=v;u.k=k;u.lie=Lq;u.low=low}
   })}
function manedYard(){
 const Y=MANED_YARD,first=!manedYard.built,pane=[],net=[],[cx,cz,cr]=MANED_BASIN,wood='#6e5a43'
 for(let j=1;j<Y.length;j++){const [x,z]=Y[j-1],[u,v]=Y[j],len=Math.hypot(u-x,v-z),a=H(x,z),b=H(u,v),lo=Math.min(a,b)-.3,glass=j>=2&&j<=5
   if(glass){const n=Math.ceil(len/1.8);for(let k=0;k<n;k++){const f0=k/n,f1=(k+1)/n,X0=x+(u-x)*f0,Z0=z+(v-z)*f0,X1=x+(u-x)*f1,Z1=z+(v-z)*f1,y=Math.max(H(X0,Z0),H(X1,Z1))+.32;Q(scene,k%2?'#a08f74':'#96866c',(X0+X1)/2,(lo+y)/2,(Z0+Z1)/2,.28,y-lo,len/n+.03).rotation.y=Math.atan2(u-x,v-z)
       pane.push(X0,y,Z0,X1,y,Z1,X1,y+1.5,Z1,X0,y,Z0,X1,y+1.5,Z1,X0,y+1.5,Z0);L(scene,'#3c423d',[X0,y,Z0],[X0,y+1.5,Z0],.014);L(scene,'#59615b',[X0,y+1.5,Z0],[X1,y+1.5,Z1],.016)}}
   else{const n=Math.ceil(len/2.4);for(let k=0;k<n;k++){const f0=k/n,f1=(k+1)/n,X0=x+(u-x)*f0,Z0=z+(v-z)*f0,X1=x+(u-x)*f1,Z1=z+(v-z)*f1,p=H(X0,Z0),q=H(X1,Z1);L(scene,'#30352f',[X0,p-.3,Z0],[X0,p+2.2,Z0],.04);L(scene,'#30352f',[X0,p+2.2,Z0],[X1,q+2.2,Z1],.022);net.push(X0,p-.1,Z0,X1,q-.1,Z1,X1,q+2.2,Z1,X0,p-.1,Z0,X1,q+2.2,Z1,X0,p+2.2,Z0)}}
   if(first)EarthMotion.wall(trailSolids,x,z,u,v,lo,Math.max(a,b)+2.2)}
 northNet(Y,net,true)
 if(first&&!cpu){const q=new T.BufferGeometry();q.setAttribute('position',new T.Float32BufferAttribute(pane,3));scene.add(new T.Mesh(q,new T.MeshBasicMaterial({color:'#bededc',transparent:true,opacity:.07,depthWrite:false,side:T.DoubleSide})))}
 manedYard.built=true
 // The round basin that shows in the satellite view.
 {const y=Math.max(...[0,1,2,3].map(k=>H(cx+cr*Math.cos(k*1.57),cz+cr*Math.sin(k*1.57))))+.1;for(let k=0;k<18;k++){const a=k/18*tau;B(scene,k%3?'#9b9080':'#8a8071',cx+cr*Math.cos(a),y-.03,cz+cr*Math.sin(a),.19,.13,.15,round).rotation.y=-a}add(scene,new T.CylinderGeometry(1,1,1,28),'#5d7a78',cx,y-.09,cz,cr-.06,.12,cr-.06)}
 // Tall grass in clumps, thickest away from the glass; low shrubs over the two beds.
 const h1=(a,b)=>Math.abs(Math.sin(a*12.9898+b*78.233)*43758.5453)%1
 for(let i=0,n=0;i<900&&n<120;i++){const x=-235.5+21.5*h1(i,1.7),z=245+12*h1(i,5.3);if(!insideBy(x,z,Y,.35)||Math.hypot(x-cx,z-cz)<cr+.35||MANED_BEDS.some(([a,b])=>Math.hypot(x-a,z-b)<.75))continue
   const m=h1(Math.floor(x/2.6),Math.floor(z/2.2));if(m<.3)continue;n++;const y=H(x,z),tall=(.34+.3*h1(i,9.1))*(.7+.5*m)
   for(let k=0;k<9;k++){const a=k*2.4+i,r=.05+.17*((k*5%9)/9);L(scene,['#b9a45c','#8f9a4a','#cdb873','#7c8f45'][(k+i)%4],[x+.05*Math.cos(a),y-.03,z+.05*Math.sin(a)],[x+r*Math.cos(a),y+tall*(.7+.35*((k*7%9)/9)),z+r*Math.sin(a)],.0125,cone)}}
 for(const [bx,bz] of MANED_BEDS){const s=bz>254?1:.2;for(let k=0;k<7;k++){const a=k*.62-.4,X=bx+1.15*Math.cos(a),Z=bz+.95*Math.sin(a)*(s>0?1:-1);if(!insideBy(X,Z,Y,.3))continue;const y=H(X,Z);L(scene,wood,[X,y-.1,Z],[X+.1,y+.5,Z],.022);for(let q=0;q<34;q++){const w=q*2.4+k,R0=.12+.3*((q*7%26)/26),Y0=y+.2+.7*((q*11%26)/26),cx0=X+R0*Math.cos(w),cz0=Z+R0*Math.sin(w);L(scene,['#54753a','#6b8a45','#496a34'][(k+q)%3],[cx0,Y0,cz0],[cx0+.13*Math.cos(w),Y0+.05-.1*(q%3)/2,cz0+.13*Math.sin(w)],.03,cone);if(q%2)L(scene,wood,[X+.05,y+.12+.5*(Y0-y-.2),Z],[cx0,Y0,cz0],.007)}}}
 L(scene,'#84725a',[-223.6,H(-223.6,254.6)+.12,254.6],[-221.2,H(-221.2,255.2)+.14,255.2],.15)
 const P=[];manedWolf(P,0);manedWolf(P,1)
}
AREA_HOOKS.push([-225,251,manedYard])
// Squirrel monkeys in the netted dome beside Basecamp's play trees. Keepers hang up feeders with little holes: a monkey leaps
// on, clings while the feeder swings and turns, fishes food out of a hole with one hand, and leaps off to eat it on a branch.
// Sources and guesses are in habitats/squirrel-monkey.md.
const SAIMIRI_YARD=[[259.3,447.5],[262,446.9],[265,447.3],[265.4,451],[264.9,454.2],[262.8,455.9],[260.2,455.6],[259,453.2],[259.3,447.5]]
const SAIMIRI_TOP=89.9
// Branches: [x, y, z, x, y, z]. Every branch has five perches. Feeders: [x, z, height, how far up it hangs from].
const SAIMIRI_BRANCHES=[[260,87.35,454.35,264.3,87.85,453.75],[260.2,88.6,451.6,264.6,88.2,452],[260.3,87,449.5,264.6,87.5,450],[260.7,86.5,452.75,264.3,86.85,452.5]]
const SAIMIRI_FEEDERS=[[262.1,453.05,87.75],[263.2,450.95,87.95]]
function saimiriActor(x,y,z,a,size=.54){
 const g=group(scene,x,y,z,a),u=g.userData,k='#8b8568',gold='#cf9b3c',w='#f1ecdf',dark='#2a2523';g.scale.setScalar(size)
 u.body=limb(g,0,.33,-.13,b=>{B(b,k,0,.02,.13,.095,.1,.26,round);B(b,k,0,.025,.31,.088,.094,.11,round);B(b,'#e6dcc0',0,-.035,.17,.075,.062,.22,round);B(b,'#a9813f',0,.075,.12,.06,.045,.2,round)})
 u.head=limb(u.body,0,.11,.405,h=>{
   // A white mask, a black cap that comes to a point, and a black muzzle.
   B(h,dark,0,.034,-.016,.078,.066,.088,round);B(h,k,0,-.004,-.03,.074,.066,.07,round);B(h,w,0,.008,.045,.064,.055,.036,round);B(h,dark,0,.066,.03,.03,.02,.034,round)
   B(h,dark,0,-.026,.078,.034,.026,.03,round);B(h,'#c98f7c',0,.004,.081,.0095,.022,.006,round)
   for(const s of [-1,1]){B(h,'#b9b39a',s*.07,-.002,-.018,.017,.028,.019,round);B(h,'#8f7f6b',s*.08,-.003,-.012,.008,.015,.01,round);B(h,'#3a2416',s*.027,.013,.0745,.0145);B(h,'#0b0908',s*.027,.013,.0815,.0098);B(h,'#ffffff',s*.024,.018,.0905,.0026)}})
 const front=[-1,1].map(s=>limb(u.body,s*.06,-.005,.3,p=>monkeyLeg(p,gold,.31,true,'#d9a94e',dark))),back=[-1,1].map(s=>limb(g,s*.064,.33,-.13,p=>monkeyLeg(p,k,.33,false,gold,dark)))
 u.legs=[...front,...back]
 const piece=(p,z,len,r,c)=>limb(p,0,0,z,q=>{for(let i=0;i<3;i++)L(q,c,[0,0,-len*i/3],[0,0,-len*(i+1)/3-.004],r)})
 u.tail=limb(u.body,0,.03,-.11,q=>{for(let i=0;i<3;i++)L(q,k,[0,0,-.06*i],[0,0,-.06*(i+1)-.004],.021)});const mid=piece(u.tail,-.18,.24,.0195,k),far=piece(mid,-.24,.22,.02,'#5d5847'),tip=piece(far,-.22,.14,.024,dark);u.curl=[mid,far,tip]
 u.food=front.map(l=>{const m=new T.Mesh(new T.SphereGeometry(.026,7,5),new T.MeshLambertMaterial({color:'#e08a35'}));m.position.set(0,-.3,.05);m.visible=false;l.add(m);return m})
 u.species='squirrel monkey';return g}
function saimiriShare(){const seats=[],to=[]
 SAIMIRI_BRANCHES.forEach(([x,y,z,u,v,w],b)=>[.06,.28,.5,.72,.94].forEach((f,k)=>seats.push(Object.assign(new V(x+(u-x)*f,y+(v-y)*f+.05,z+(w-z)*f),{b,k}))))
 const feeders=SAIMIRI_FEEDERS.map(([x,z,y])=>({rest:new V(x,y,z),pos:new V(x,y,z),user:null,ax:0,az:0,vx:0,vz:0,spin:0,vs:0,near:[]}))
 const past=(a,b,c)=>{const q=Math.max(0,Math.min(1,((c.x-a.x)*(b.x-a.x)+(c.y-a.y)*(b.y-a.y)+(c.z-a.z)*(b.z-a.z))/a.distanceToSquared(b)));return Math.hypot(a.x+(b.x-a.x)*q-c.x,a.y+(b.y-a.y)*q-c.y,a.z+(b.z-a.z)*q-c.z)}
 seats.forEach((a,i)=>{to[i]=[];seats.forEach((b,j)=>{if(i===j)return;const d=a.distanceTo(b);if(a.b===b.b){if(Math.abs(a.k-b.k)===1)to[i].push([j,'walk'])}else if(d<2.35&&Math.abs(a.y-b.y)<1.9&&!feeders.some(f=>past(a,b,f.rest)<.5))to[i].push([j,'leap'])})
   feeders.forEach(f=>{if(a.distanceTo(f.rest)<1.65)f.near.push(i)})})
 return {seats,to,feeders,past,all:[],turns:0}}
function saimiriFeeder(C,n){
 const F=C.feeders[n],[x,z,y]=SAIMIRI_FEEDERS[n],len=SAIMIRI_TOP-y
 return actor(()=>{const g=group(scene,x,SAIMIRI_TOP,z,0);limb(g,0,0,0,p=>L(p,'#a78d62',[0,0,0],[0,-len+.13,0],.009))
   g.userData.can=limb(g,0,-len,0,p=>{const c=n?'#d9b23f':'#b9c4c9';add(p,new T.CylinderGeometry(1,1,1,18),c,0,0,0,.085,.24,.085);for(const s of [-1,1])add(p,new T.CylinderGeometry(1,1,1,18),'#4d5a60',0,s*.125,0,.092,.03,.092)
     for(let r=0;r<3;r++)for(let i=0;i<6;i++){const a=i/6*tau+r*.52;B(p,'#1c1a18',.084*Math.sin(a),-.07+.07*r,.084*Math.cos(a),.016,.016,.006,round).rotation.y=a}});return g},g=>(A,t,dt)=>{
   // A pendulum that also twists on its rope. The monkeys push it; see kick below.
   const w=9.8/len;F.vx+=(-w*F.ax-.32*F.vx)*dt;F.vz+=(-w*F.az-.32*F.vz)*dt;F.ax+=F.vx*dt;F.az+=F.vz*dt;F.vs+=(-.5*F.spin-.45*F.vs)*dt;F.spin+=F.vs*dt
   g.rotation.set(-F.az,0,F.ax,'XYZ');g.userData.can.rotation.y=F.spin;F.pos.set(x+len*Math.sin(F.ax),SAIMIRI_TOP-len*Math.cos(F.ax)*Math.cos(F.az),z+len*Math.sin(F.az)*Math.cos(F.ax))})}
function saimiri(C,i){
 const rnd=(a,b)=>a+Math.random()*(b-a),start=[2,8,12,16,19][i],size=[.55,.5,.53,.48,.51][i]
 return actor(()=>saimiriActor(...C.seats[start].toArray(),rnd(0,6),size),g=>{
   const u=g.userData,p=g.position,[fl,fr,bl,br]=u.legs,me={g,at:start,next:-1,feeder:null,i};C.all.push(me)
   let mode='sit',left=rnd(.5,5),path=[],aim=null,from=new V(),to=new V(),k=0,T0=1,hop=0,ph=0,sit=1,cling=0,cy=0,bites=0,bt=0,has=false,eat=-1,yaw=g.rotation.y,ly=0,lx=0,look=0,ln=1,full=0,tail=[.5,.3,.4,.5],wait=rnd(0,12),tries=0
   const taken=j=>C.all.some(m=>m!==me&&(m.at===j||m.next===j)),blocked=(a,b)=>C.all.some(m=>m!==me&&m.at>=0&&C.past(C.seats[a],C.seats[b],C.seats[m.at])<.3)
   // Is the way through the air clear of every other monkey, sitting, clinging or in flight?
   const spot=new V(),clear=(a,b)=>{for(const m of C.all){if(m===me)continue;const o=m.fly;for(let j=0;j<=6;j++){spot.lerpVectors(a,b,j/6);const arc=.8*(j/6)*(1-j/6);if(o?C.past(o[0],o[1],spot)<.58:Math.min(m.g.position.distanceTo(spot),Math.hypot(m.g.position.x-spot.x,m.g.position.y-spot.y-arc,m.g.position.z-spot.z))<.37)return false}}return true}
   const route=goals=>{const prev=new Map([[me.at,null]]),q=[me.at];while(q.length){const a=q.shift();if(goals(a)&&a!==me.at){const r=[];for(let b=a;b!==me.at;b=prev.get(b)[0])r.unshift([b,prev.get(b)[1]]);return r}for(const [b,how] of C.to[a])if(!prev.has(b)&&!taken(b)&&(how==='walk'||!blocked(a,b))){prev.set(b,[a,how]);q.push(b)}}return []}
   const face=(want,dt,rate)=>{const d=wrapA(want-g.rotation.y);g.rotation.y+=Math.max(-rate*dt,Math.min(rate*dt,d));return Math.abs(d)}
   const kick=(F,dx,dz,s)=>{const R0=SAIMIRI_TOP-F.rest.y,d=Math.hypot(dx,dz)||1;F.vx+=s*dx/d/R0;F.vz+=s*dz/d/R0;F.vs+=(Math.random()-.5)*2.4*s}
   const hold=(F,out)=>out.set(F.pos.x-.155*Math.sin(cy)*size/.54,F.pos.y-.5*size,F.pos.z-.155*Math.cos(cy)*size/.54)
   return (A,t,dt)=>{const e=q=>Math.min(1,dt*q),c=lifeCam&&lifeCam.position,dist=c?Math.hypot(c.x-p.x,c.z-p.z):99;left-=dt;wait-=dt;full=Math.max(0,full-dt/60);let seated=0,wantCling=0,q=0,lean=0
     if(mode==='sit'){
       if(eat>=0){eat+=dt;if(eat>3.4){eat=-1;has=false}}
       if(has&&eat<0&&sit>.95)eat=0
       if(aim&&!path.length){const F=aim;if(F.user!==me){aim=null}
         else{const d=face(Math.atan2(F.pos.x-p.x,F.pos.z-p.z),dt,6);cy=g.rotation.y;hold(F,to);if(d<.12&&sit<.08&&(clear(p,to)||(tries+=dt)>6&&(aim.user=null,aim=null,tries=0,left=1,false))){mode='jump';me.next=-1;from.copy(p);k=0;me.fly=[from,to];T0=.26+.15*from.distanceTo(to);hop=.13}}}
       else if(path.length){const [b,how]=path[0];if(taken(b)||how==='leap'&&blocked(me.at,b)){path=[];if(aim){aim.user=null;aim=null}left=rnd(.4,1.2)}
         else{me.next=b;const s=C.seats[b],d=face(Math.atan2(s.x-p.x,s.z-p.z),dt,7);if(d<.12&&sit<.08&&(clear(p,s)||(tries+=dt)>3&&(path=[],me.next=-1,aim&&(aim.user=null),aim=null,tries=0,left=1,false))){tries=0;path.shift();from.copy(p);to.copy(s);k=0;me.fly=[from,to];const D=from.distanceTo(to);mode=how;T0=how==='leap'?.27+.13*D:D/1.15;hop=.1+.09*D}}}
       else{seated=1;if(left<=0&&eat<0){
           const open=C.feeders.filter(F=>!F.user),F=open[Math.floor(Math.random()*open.length)]
           if(F&&wait<=0&&full<.8){if(F.near.includes(me.at)){F.user=me;aim=F}else{path=route(b=>F.near.includes(b));if(path.length){F.user=me;aim=F}else wait=rnd(1,3)}}
           else{const goal=Math.floor(Math.random()*C.seats.length);path=goal===me.at||taken(goal)?[]:route(b=>b===goal).slice(0,4);left=rnd(1.5,6);if(!path.length)left=rnd(.5,1.5)}}}}
     else if(mode==='walk'||mode==='leap'){k=Math.min(1,k+dt/T0);p.lerpVectors(from,to,k);if(mode==='leap'){q=Math.sin(Math.PI*k);p.y+=4*hop*k*(1-k);lean=-Math.atan2(to.y-from.y+(1-2*k)*hop*3,Math.hypot(to.x-from.x,to.z-from.z))*.7}
       if(k>=1){p.copy(to);me.fly=null;me.at=me.next;me.next=-1;mode='sit';if(!path.length&&!aim)left=rnd(2,9)}}
     else if(mode==='jump'){k=Math.min(1,k+dt/T0);hold(aim,to);p.lerpVectors(from,to,k);q=Math.sin(Math.PI*k);p.y+=4*hop*k*(1-k);lean=-.5*k;wantCling=k>.55?1:0;me.at=k>.3?-1:me.at
       if(k>=1){mode='cling';me.fly=null;tries=0;bites=2+Math.floor(Math.random()*3);bt=0;kick(aim,to.x-from.x,to.z-from.z,.42);C.turns++}}
     else if(mode==='cling'){wantCling=1;hold(aim,p);g.rotation.y=cy;bt+=dt/2.1;if(bt>=1){bt=0;full=Math.min(1,full+.3);bites--;kick(aim,Math.sin(cy+1.6),Math.cos(cy+1.6),.09);tries=0}
       // It takes the last piece away in its hand.
       if(bites<=0&&bt>.62){has=true;const free=aim.near.filter(j=>!taken(j)&&clear(p,C.seats[j]));if(free.length){const j=free[Math.floor(Math.random()*free.length)];me.next=j;mode='off';k=0;from.copy(p);to.copy(C.seats[j]);me.fly=[from,to];T0=.3+.15*from.distanceTo(to);hop=.1;yaw=Math.atan2(to.x-from.x,to.z-from.z);kick(aim,from.x-to.x,from.z-to.z,.38);aim.user=null;aim=null}else bt=.63}}
     else if(mode==='off'){k=Math.min(1,k+dt/T0);p.lerpVectors(from,to,k);p.y+=4*hop*k*(1-k);q=Math.sin(Math.PI*k);face(yaw,dt,12);lean=.1;if(k>=1){p.copy(to);me.fly=null;me.at=me.next;me.next=-1;mode='sit';left=rnd(4,10);wait=rnd(10,26)}}
     sit+=Math.max(-dt/.2,Math.min(dt/.35,seated-sit));cling+=Math.max(-dt/.22,Math.min(dt/.2,wantCling-cling));const K=sit*sit*(3-2*sit),G=cling*cling*(3-2*cling)
     if(mode==='sit')p.y=C.seats[me.at].y-.23*size*K
     // Arms and legs.
     const b0=u.body.rotation.x,r=e(16),wb=mode==='leap'||mode==='jump'||mode==='off'?lean:.08*(1-K)-.95*K;u.body.rotation.x+=(wb*(1-G)-1.32*G-b0)*r;const b=u.body.rotation.x
     let A1=[0,0],A2=[0,0],Z1=[0,0]
     if(mode==='walk'){ph+=dt*13;A1=[Math.sin(ph)*.5,-Math.sin(ph)*.5];A2=[-Math.sin(ph)*.5,Math.sin(ph)*.5]}else{A1=[-b*K-.25*K-1.3*q,-b*K-.25*K-1.3*q];A2=[-1.4*K+(1.2-2*k)*q,-1.4*K+(1.2-2*k)*q]}
     const f=bt<.45?0:bt<.6?(bt-.45)/.15:bt<.85?1:1-(bt-.85)/.15,ea=eat<0?0:Math.min(1,eat/.4)*Math.min(1,(3.4-eat)/.3)
     // On the feeder one hand holds on and the other works at a hole, then goes to the mouth.
     for(const j of [0,1]){const work=j===bites%2&&mode==='cling',g1=work?-.12+.1*Math.sin(t*15)*(1-f)-1.15*f:-.5;A1[j]=A1[j]*(1-G)+g1*G;Z1[j]=(work?(j?-1:1)*(-.12+.45*f):(j?1:-1)*.12)*G;A2[j]=A2[j]*(1-G)-1.62*G;if(ea&&!j||ea&&j)A1[j]=A1[j]*(1-ea)+(-1.75+.08*Math.sin(t*9))*ea,Z1[j]=(j?-1:1)*.28*ea}
     ;[fl,fr].forEach((l,j)=>{l.rotation.x+=(A1[j]-l.rotation.x)*e(15);l.rotation.z+=(Z1[j]-l.rotation.z)*e(15);const work=mode==='cling'&&j===bites%2;l.scale.y+=((work?1-.38*f:ea?1-.3*ea:1)-l.scale.y)*e(12);u.food[j].visible=!!(work&&f>.05&&bt<.85||j===0&&has)})
     ;[bl,br].forEach((l,j)=>{l.rotation.x+=(A2[j]-l.rotation.x)*e(15);l.rotation.z+=((j?1:-1)*.2*G-l.rotation.z)*e(12)})
     // Quick, darting looks. Waiting monkeys watch whoever is at a feeder.
     if((ln-=dt)<=0){ln=rnd(.35,1.8);const busy=C.feeders.find(F=>F.user&&F.user!==me&&F.pos.distanceTo(p)<2.4);const tx=busy&&Math.random()<.6?busy.pos:c&&dist<9&&Math.random()<.3?c:null;if(tx){ly=Math.max(-1.25,Math.min(1.25,wrapA(Math.atan2(tx.x-p.x,tx.z-p.z)-g.rotation.y)));lx=Math.max(-.6,Math.min(.6,-Math.atan2(tx.y-p.y-.2,Math.hypot(tx.x-p.x,tx.z-p.z))))}else{ly=rnd(-1,1);lx=rnd(-.25,.3)}}
     const calm=mode==='sit'&&K>.5&&eat<0?1:0,hx=-b*(K+G>.3||q>0?1:.6)+(calm?lx:0)+(mode==='cling'?.28*(1-f):0)+(ea?.15+.05*Math.sin(t*12):0),hy=calm?ly:0;u.head.rotation.x+=(hx-u.head.rotation.x)*e(12);u.head.rotation.y+=(hy-u.head.rotation.y)*e(11)
     // The tail balances: out behind in a leap, down from a perch, and hanging off the feeder.
     const T1=G>.5?[-1.25-b,-.15,.25,.5]:K>.5?[-1.15-b,-.1,.35,.55]:q>0?[.1-b,.12,.1,.1]:[.1-b,-.35,.3,.45];T1.forEach((a,n)=>tail[n]+=(a+.09*Math.sin(t*1.9+n+i*2)-tail[n])*e(8));u.tail.rotation.x=tail[0];u.curl.forEach((l,n)=>l.rotation.x=tail[n+1])
     u.mode=mode;u.at=me.at;u.eat=eat;u.cling=G;u.sit=K;u.bt=bt;u.full=full}})}
function saimiriDome(){
 const Y=SAIMIRI_YARD,first=!saimiriDome.built,net=[],pane=[],post='#4a3a2c',top=SAIMIRI_TOP,apex=[262.3,91.5,451.4],wood='#8a6f52',bark='#6f573f'
 for(let j=1;j<Y.length;j++){const [x,z]=Y[j-1],[u,v]=Y[j],glass=j===5||j===6,a=H(x,z)-.3,b=H(u,v)-.3,n=5
   L(scene,post,[x,a,z],[x,top,z],.055);L(scene,post,[x,top,z],[u,top,v],.045);L(scene,post,[x,a+2.6,z],[u,b+2.6,v],.028)
   // Each rib curves up from the ring to the top of the dome.
   const rib=(X,Z,f)=>[X+(apex[0]-X)*f,top+(apex[1]-top)*Math.sin(f*Math.PI/2),Z+(apex[2]-Z)*f];for(let i=0;i<n;i++){const f0=i/n,f1=(i+1)/n,A=rib(x,z,f0),B0=rib(x,z,f1),D=rib(u,v,f0),E=rib(u,v,f1);L(scene,post,A,B0,.032);net.push(...A,...D,...E);if(i<n-1)net.push(...A,...E,...B0)}
   const h0=glass?a+2.6:a,h1=glass?b+2.6:b;net.push(x,h0,z,u,h1,v,u,top,v,x,h0,z,u,top,v,x,top,z)
   if(glass)pane.push(x,a+.5,z,u,b+.5,v,u,b+2.6,v,x,a+.5,z,u,b+2.6,v,x,a+2.6,z)
   {const len=Math.hypot(u-x,v-z),m=Math.ceil(len/1.1);for(let i=0;i<m;i++){const f=(i+.5)/m,X=x+(u-x)*f,Z=z+(v-z)*f,h=.36+.1*Math.abs(Math.sin(i*2.3+j)),yy=H(X,Z);B(scene,['#b3946a','#a58862','#bfa27a'][(i+j)%3],X,yy+h*.22,Z,.15,h*(.45+.25*((i*3+j)%4)/3),len/m*.6,round).rotation.y=Math.atan2(u-x,v-z)}}
   if(first)EarthMotion.wall(trailSolids,x,z,u,v,Math.min(a,b),top)}
 northNet(Y,net,true)
 if(first&&!cpu){const q=new T.BufferGeometry();q.setAttribute('position',new T.Float32BufferAttribute(pane,3));scene.add(new T.Mesh(q,new T.MeshBasicMaterial({color:'#bededc',transparent:true,opacity:.07,depthWrite:false,side:T.DoubleSide})))}
 saimiriDome.built=true
 // The pole the feeders hang from, then the branches, each held up at both ends and forked where it is cut.
 L(scene,post,[260.9,top+.02,455.34],[264.75,top+.02,447.99],.04)
 SAIMIRI_BRANCHES.forEach(([x,y,z,u,v,w],n)=>{const N=7,q=f=>[x+(u-x)*f,y+(v-y)*f+.012*Math.sin(f*9+n)*Math.sin(Math.PI*f),z+(w-z)*f];for(let i=0;i<N;i++)L(scene,wood,q(-.05+1.1*i/N),q(-.05+1.1*(i+1)/N),.044-.002*(i%2))
   for(const [f,s] of [[.02,-1],[.98,1]]){const P=q(f),bx=P[0]+s*.16,bz=P[2]+(n%2?.12:-.12);L(scene,bark,[bx,H(bx,bz)-.2,bz],P,.06);L(scene,wood,P,[P[0]+s*.16,P[1]+.55,P[2]+.2*(n%2?1:-1)],.026)}
   for(const f of [.17,.61]){const P=q(f);L(scene,wood,P,[P[0]+.1,P[1]+.3,P[2]-.16],.015)}})
 // Low planting on the ground and leaves on the cut forks.
 for(let i=0;i<15;i++){const h=(a,b)=>Math.abs(Math.sin(a*12.9898+b*78.233)*43758.5453)%1,X=259.4+5.8*h(i,1.3),Z=447.4+8*h(i,4.7);if(!insideBy(X,Z,Y,.4))continue;const yy=H(X,Z);for(let k=0;k<11;k++){const a=k*2.4+i,r=.12+.24*((k*5%11)/11);L(scene,['#5f8a3e','#4c7736','#7a9a4c'][(k+i)%3],[X,yy-.03,Z],[X+r*Math.cos(a),yy+.2+.3*((k*7%11)/11),Z+r*Math.sin(a)],.02,cone)}}
 const C=saimiriShare();saimiriFeeder(C,0);saimiriFeeder(C,1);for(let i=0;i<5;i++)saimiri(C,i)
}
AREA_HOOKS.push([262,451.5,saimiriDome])
