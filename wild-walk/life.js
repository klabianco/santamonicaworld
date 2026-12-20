// Living zoo: animals that walk around their habitats. An actor is one animal baked into its own small meshes (a body,
// plus one mesh per swinging leg and one for the head) so it can move every frame. Actors are dropped when their map
// tile unloads and rebuilt with it. The roamer walks an animal to random spots inside its real (OpenStreetMap) habitat
// outline, swinging its legs in a diagonal gait, then pauses to graze, look around or, for secretarybirds, stamp.
// Speeds, stride lengths and pause times are guesses tuned by eye.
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
 const dispose=m=>{if(m.isMesh){m.geometry.dispose();m.material.dispose()}}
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
     if(!goal){goal=spot();if(goal&&trunkGap(goal[0],goal[1])<.7*g.scale.x)goal=null}
     if(!goal){wait=4;return}
     const dx=goal[0]-g.position.x,dz=goal[1]-g.position.z,dist=Math.hypot(dx,dz)
     if(dist<.4){stop();return}
     const want=Math.atan2(dx,dz),off=Math.atan2(Math.sin(want-g.rotation.y),Math.cos(want-g.rotation.y))
     const rot=Math.max(-turn*dt,Math.min(turn*dt,off));g.rotation.y+=rot
     const target=speed*Math.max(0,Math.cos(off))*Math.min(1,dist/(1.5*g.scale.x)+.25)
     cur+=(target-cur)*Math.min(1,dt*(target>cur?1.2:3))
     if(blocked(a,want)){goal=null;wait=1+Math.random()*2;mode='look';return}
     const v=cur*dt,nx=g.position.x+Math.sin(g.rotation.y)*v,nz=g.position.z+Math.cos(g.rotation.y)*v
     if(!inside(nx,nz,poly)){goal=null;return}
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
   if(o.extra)o.extra(g,t,dt,wait>0?mode:'walk',a)
 }
}
function roam(build,poly,o){return actor(build,g=>roamer(g,poly,o))}
function legsOf(g,c,hip,len,w,feet,hoof){return feet.map(([x,z])=>limb(g,x,hip,z,p=>{L(p,c,[0,0,0],[0,-len,0],w);if(hoof)B(p,hoof,0,-len+.03,.03,w*1.1,.04,w*1.5,round)}))}

function camelActor(x,z,a){
 const c='#b88f5f',g=group(scene,x,H(x,z),z,a);g.userData.male=(camelActor.n=(camelActor.n||0)+1)===1
 // The dromedary's hump rises continuously out of the back.
 const barrel=new T.SphereGeometry(1,28,20),pos=barrel.attributes.position
 for(let i=0;i<pos.count;i++){
   const y=pos.getY(i),z=pos.getZ(i)
   if(y>0)pos.setY(i,y+1.1*y*y*Math.exp(-((z+.1)**2)/.104))
 }
 barrel.computeVertexNormals()
 B(g,c,0,1.405,0,.42,.39,1.02,barrel)
 L(g,c,[0,1.5,-.96],[0,.9,-1.05],.04);B(g,'#65462b',0,.84,-1.06,.053,.12,.046)
 g.userData.head=limb(g,0,1.6,.8,p=>{
   const neck=new T.CatmullRomCurve3([new V(0,-.18,-.17),new V(0,-.086,.12),new V(0,.11,.26),new V(0,.38,.295),new V(0,.54,.42)])
   add(p,new T.TubeGeometry(neck,15,.128,10,false),c,0,0,0,1,1,1)
   B(p,c,0,-.112,.017,.195,.195,.25,round)
   B(p,c,0,.55,.55,.13,.15,.32,round)
   for(const side of [-1,1])B(p,'#281c16',side*.125,.59,.545,.021)
   B(p,'#94744e',0,.52,.82,.1,.094,.07,round)
   for(const s of [-1,1]){
     B(p,c,s*.09,.67,.4,.035,.06,.035,round).rotation.z=-s*.3
     B(p,'#432b1d',s*.063,.545,.863,.018,.012,.022)
     B(p,'#38281e',s*.046,.451,.801,.049,.008,.069)
   }
   g.userData.jaw=limb(p,0,.44,.42,j=>B(j,'#a8814f',0,-.03,.2,.085,.05,.24,round))})
 g.userData.legs=[[-.25,.6],[.25,.6],[-.25,-.6],[.25,-.6]].map(([lx,lz])=>limb(g,lx,1.3,lz,p=>{
   const knee=lz>0?.025:-.115
   B(p,c,0,-.12,0,.138,.313,.188,round)
   L(p,c,[0,-.16,0],[0,-.59,knee],1,new T.CylinderGeometry(.077,.111,1,10))
   B(p,c,0,-.58,knee,.09,.103,.095)
   L(p,c,[0,-.58,knee],[0,-1.22,-.028],1,new T.CylinderGeometry(.055,.069,1,10))
   B(p,c,0,-1.177,-.018,.073,.079,.074)
   for(const side of [-1,1])B(p,'#8a6a48',side*.052,-1.247,.045,.059,.053,.139)
 }))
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
 if(mode==='walk'){u.kush=0;u.kk=0;g.rotation.x=0;return}
 if(u.kush>0)u.kush-=dt;const want=u.kush>3.5?1:0
 if(!u.kush&&!u.kk)return
 u.kk+=Math.sign(want-u.kk)*Math.min(Math.abs(want-u.kk),dt/3);const k=u.kk,fr=Math.min(1,k*2),bk=Math.max(0,k*2-1)
 g.rotation.x=.3*(fr-bk);g.position.y=H(g.position.x,g.position.z)-1.15*(fr+bk)/2
 legs.forEach((l,i)=>l.rotation.x=i<2?1.6*fr:-1.6*bk)
 if(k>.5){h.rotation.x=-.15*k}
 if(u.kush<=0&&u.kk<=0){u.kush=0;u.kk=0;g.rotation.x=0}}
function ibexActor(x,z,a,male){
 const c='#a88a62',g=group(scene,x,H(x,z),z,a)
 const body=g.userData.body=limb(g,0,0,0,b=>{B(b,c,0,.7,0,.2,.22,.48,round);B(b,'#e8dcc6',0,.56,0,.15,.06,.38,round)})
 g.userData.head=limb(body,0,.8,.38,p=>{L(p,c,[0,0,0],[0,.22,.12],.07);B(p,c,0,.24,.22,.08,.09,.16,round)
   for(const s of [-1,1]){B(p,'#271a11',s*.074,.255,.245,.013);B(p,c,s*.076,.287,.155,.046,.037,.023)}
   if(male){
     B(p,'#4a3a2a',0,.1,.3,.05,.12,.05,round)
     for(const side of [-1,1]){
       const horn=t=>[side*(.04+.09*t),.305+S(t*2.6)*.36,.18-t*.52]
       for(let k=0;k<10;k++){L(p,'#6a5a46',horn(k/10),horn((k+1)/10),.04-.003*k,k===9?cone:rod);B(p,'#4c3e31',...horn(k/10),.043-.003*k)}
     }
   }
   else for(const s of [-1,1])L(p,'#6a5a46',[s*.04,.32,.17],[s*.05,.52,.07],.02)})
 g.userData.legs=legsOf(body,c,.6,.6,.04,[[-.13,.32],[.13,.32],[-.13,-.32],[.13,-.32]],'#3a3028')
 return g
}
function pigActor(x,z,a,c,band,crest){
 const g=group(scene,x,H(x,z),z,a)
 B(g,c,0,.42,0,.26,.26,.5,round)
 if(!crest){
   for(const side of [-1,1])B(g,band,side*.213,.46,.213,.032,.136,.046,round).rotation.x=-.47
 }
 if(crest)for(let k=0;k<6;k++)L(g,'#2a2420',[0,.66,.4-k*.14],[0,.82,.35-k*.14],.025)
 if(crest)g.userData.tail=limb(g,0,.56,-.47,p=>{L(p,c,[0,0,0],[0,-.3,-.08],.014);B(p,'#2a2420',0,-.3,-.08,.025,.06,.025,round)})
 g.userData.head=limb(g,0,.42,.38,p=>{B(p,c,0,0,.12,.17,.18,.24,round);B(p,'#3a302a',0,-.04,.34,.08,.07,.05,round);if(crest)B(p,band,0,-.02,.24,.15,.05,.06,round);for(const s of [-1,1]){
   B(p,c,s*.1,.18,.07,.04,.07,.03,round);B(p,'#19130f',s*.149,.055,.197,.021)
   B(p,'#171314',s*.033,-.037,.384,.012,.017,.009)
   if(crest)B(p,c,s*.118,-.011,.275,.037,.031,.03)
 }})
 g.userData.legs=legsOf(g,c,.32,.32,.05,[[-.15,.3],[.15,.3],[-.15,-.3],[.15,-.3]])
 return g
}
// Chacoan peccaries mark each other (SDZWA fact sheet "Chacoan Peccary", Behavior & Ecology, updated 2026-01-14: "herd
// members often scent mark one another. This mutual rubbing is done as two animals stand side-by-side, in opposite
// direction, and each simultaneously rubs one cheek on the other's scent gland"; the gland is on the rump). Now and then
// an idle peccary walks up beside a resting herd-mate, turns to stand head to tail with it, and the two rub their cheeks
// on each other's rump for 8-15 s, heads turned in and working side to side, then wander off. Estimates: how often,
// how long, the spacing (bodies about 0.55 m apart), the rubbing motion.
function peccaryRub(poly){const herd=[]
 const reset=g=>{const u=g.userData;u.pr=null;u.head.rotation.z=0}
 const extra=(g,t,dt,mode)=>{const u=g.userData,q=g.position;if(!herd.includes(g))herd.push(g);u.pm=mode
  if(!u.pr){if(mode==='walk'||mode==='rise'||Math.random()>=dt/70)return
   const o=herd.find(h=>h!==g&&!h.userData.pr&&h.userData.pm&&h.userData.pm!=='walk'&&h.position.distanceTo(q)<6);if(!o)return
   const s=Math.random()<.5?1:-1,ra=o.rotation.y,tx=o.position.x+Math.cos(ra)*.55*s,tz=o.position.z-Math.sin(ra)*.55*s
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
 return {extra,rise:g=>{const P=g.userData.pr;return P?(P.lead&&P.go>0?P.go:Math.max(.5,P.dur-P.k))+.3:0}}}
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
function wombatActor(x,z,a){
 const c='#7d6c5a',g=group(scene,x,H(x,z),z,a);g.scale.setScalar(.64)
 B(g,c,0,.32,0,.36,.3,.5,round)
 g.userData.head=limb(g,0,.33,.4,p=>{B(p,c,0,0,.08,.24,.22,.22,round);B(p,'#3a302a',0,-.03,.28,.1,.08,.06,round);for(const s of [-1,1]){B(p,c,s*.12,.2,.06,.06,.07,.04,round);B(p,'#1e1a18',s*.133,.05,.254,.024)}})
 g.userData.legs=legsOf(g,c,.2,.2,.08,[[-.2,.3],[.2,.3],[-.2,-.3],[.2,-.3]])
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
 if(mode==='walk'){u.ww=null;u.wk=0;g.rotation.z=0;g.position.y=H(g.position.x,g.position.z);if(u.dirt)u.dirt.visible=false;return}
 if(!u.ww)return
 u.wd-=dt;u.wk=Math.min(1,(u.wk||0)+dt*2);if(u.wd<=0){u.ww=null;u.wk=0;g.rotation.x=0;g.rotation.z=0;g.position.y=H(g.position.x,g.position.z);L4.forEach(l=>{l.rotation.x=0;l.rotation.z=0});if(u.dirt)u.dirt.visible=false;return}
 const y0=H(g.position.x,g.position.z)
 if(u.ww==='dig'){const sr=t*2.5+(u.wo??(u.wo=Math.random()*8)),side=Math.floor(sr/4)%2;u.wside=side;g.rotation.x=.18;g.rotation.z=(side?-1:1)*.07*u.wk;h.rotation.x=.5;L4[side].rotation.x=-.9*Math.max(0,Math.sin((sr%1)*Math.PI*2));L4[1-side].rotation.x=-.1
   if(!u.dirt){wombatDirt=wombatDirt||new T.MeshLambertMaterial({color:'#7a5e43'});const d=u.dirt=new T.Group();for(let i=0;i<5;i++){const m=new T.Mesh(new T.SphereGeometry(.035,5,3),wombatDirt);m.userData.o=i/5;d.add(m)}g.add(d)}
   u.dirt.visible=true;u.dirt.children.forEach(m=>{const q=(t*1.6+m.userData.o)%1;m.position.set((m.userData.o-.4)*.2+(side?.1:-.1),.05+.5*q-.9*q*q,.25-1.1*q)})}
 else{g.position.y=y0-.1*u.wk;h.rotation.x=.15;L4.forEach((l,i)=>{l.rotation.z=(i%2?-1:1)*1.2*u.wk;l.rotation.x=(i<2?-.4:.4)*u.wk})}}
function devilActor(x,z,a){
 const c='#1d1b1a',g=group(scene,x,H(x,z),z,a)
 B(g,c,0,.25,0,.18,.17,.34,round);Q(g,'#ece6dc',0,.3,.2,.3,.06,.05).rotation.x=.3;L(g,c,[0,.25,-.3],[0,.15,-.55],.05)
 g.userData.head=limb(g,0,.3,.3,p=>{B(p,c,0,0,.06,.15,.14,.16,round);B(p,'#3a2a2a',0,-.05,.2,.07,.06,.06,round);for(const s of [-1,1]){
   B(p,'#d98a8a',s*.09,.13,.03,.05,.06,.02,round);B(p,'#765036',s*.095,.034,.178,.018)
   B(p,'#160f11',s*.099,.035,.188,.013)
 }})
 g.userData.jaw=limb(g.userData.head,0,-.06,.1,j=>{B(j,c,0,-.025,.08,.12,.04,.16,round);B(j,'#c4667a',0,0,.08,.09,.02,.13,round);for(const s of [-1,1])B(j,'#f2eee4',s*.04,.012,.15,.012,.02,.012)})
 g.userData.legs=legsOf(g,c,.16,.16,.05,[[-.1,.2],[.1,.2],[-.1,-.2],[.1,-.2]])
 return g
}
// The Tasmanian devil's famous gape: now and then, at rest, one opens its jaws astonishingly wide in a huge "yawn" that
// shows the pink mouth and teeth (more a display of unease than tiredness), holds it a moment, then snaps shut.
// Guesses: how often, how long.
// Devils lie in the sun (SDZWA fact sheet "Tasmanian Devil", Behavior & Ecology, updated 2026-01-14, Activity Cycle:
// "Usually nocturnal; will come out during the day to lie in sun"). About one stop in three, a devil flops down flat on
// its belly, forelegs stretched out in front and hind legs out behind, chin low, and lies there in the sun for a minute
// or two before scrambling up again. Estimates: how often, how long, the pose.
function devilHold(at,g){const u=g.userData;if(Math.random()<.35){u.sun=40+Math.random()*80;return u.sun+.6}return 0}
function devilLife(g,t,dt,mode){const u=g.userData;u.dn=(u.dn??10+Math.random()*30)-dt;u.dy=u.dy||0
 if(mode==='walk'){if(u.sk){u.sk=0;u.legs.forEach(l=>l.rotation.x=0);u.head.rotation.x=0}u.sun=0}
 else if(u.sun>0||u.sk>0){u.sun-=dt;u.sk=Math.max(0,Math.min(1,(u.sk||0)+(u.sun>0?dt*1.5:-dt*2.5)));const k=u.sk*u.sk*(3-2*u.sk)
   g.position.y=H(g.position.x,g.position.z)-.1*k;u.legs.forEach((l,i)=>l.rotation.x=(i<2?-1.35:1.35)*k);u.head.rotation.x=.3*k+.02*Math.sin(t*1.3)*k}
 if(mode!=='walk'&&u.dn<=0&&!u.dy){u.dy=2.2;u.dn=25+Math.random()*45}
 if(u.dy>0){u.dy=Math.max(0,u.dy-dt);const k=Math.sin(Math.PI*Math.min(1,(2.2-u.dy)/2.2));u.jaw.rotation.x=1.25*Math.min(1,k*1.4);u.head.rotation.x=-.45*k}else u.jaw.rotation.x*=.8}
function tortoiseActor(x,z,a){
 const g=group(scene,x,H(x,z),z,a)
 g.scale.setScalar(.86)
 B(g,'#3f3a31',0,.49,0,.62,.43,.773,round);B(g,'#58503f',0,.3,0,.64,.12,.8,round)
 for(let i=-2;i<=2;i++){
   const z=i*.249
   B(g,'#524b3d',0,.875-.025*i*i,z,.23,.06,.151,round).rotation.x=i*.18
   for(const s of [-1,1]){const plate=B(g,'#494337',s*.34,.807-.035*i*i,z,.185,.06,.165,round)
     plate.rotation.set(i*.24,0,-s*.51)}}
 g.userData.head=limb(g,0,.35,.62,p=>{L(p,'#7a6f5c',[0,0,0],[0,.1,.4],.11);B(p,'#7a6f5c',0,.12,.48,.118,.099,.15,round)
   for(const s of [-1,1]){B(p,'#211e19',s*.101,.14,.55,.017);B(p,'#332c24',s*.033,.136,.621,.009)}})
 g.userData.legs=[[-1,1],[1,1],[-1,-1],[1,-1]].map(([s,d])=>limb(g,s*.385,.32,d*.438,l=>{
   const fore=d>0,x=s*(fore?.137:.078),z=fore?.127:-.059
   B(l,'#655b4b',s*.043,-.035,d*.035,.128,.165,.132).rotation.z=s*.49
   B(l,'#746955',x*.78,-.146,z*.72,.115,.148,.122).rotation.x=fore?-.47:.22
   B(l,'#655b4b',x,-.254,z,.119,.066,.138,round)
   for(let i=-2;i<=2;i++)B(l,'#baa887',x+i*.036,-.288,z+.117-.008*i*i,.017,.023,.028)
   if(fore)for(let i=-1;i<=1;i++)B(l,'#84745d',x*.67+i*.052,-.128,z+.074-.009*i*i,.033,.046,.028)
 }))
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
function tortoiseRise(g){const F=g.userData.fo;return F?Math.max(1,(F.ph==='approach'?110-F.k:0)+F.dur+6-(F.ph==='approach'?0:F.k)):0}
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
   if(lose&&k>D-3.5){const w=Math.min(1,(k-D+3.5)/1.5);tuck=w*w*(3-2*w);g.rotation.y+=wrapA(face+Math.PI-g.rotation.y)*Math.min(1,dt*.5)}
   else g.rotation.y+=wrapA(face-g.rotation.y)*e
   u.legs.forEach(l=>l.rotation.x*=1-e);u.facing=up>.9?1:0
   if(me&&k>D+1.6){for(const x of [g,o]){const v=x.userData;v.fo=null;v.facing=0;v.tw=null;v.tk=0;v.foN=240+Math.random()*300}return true}}
 const sw=.08*Math.sin(t*1.3+(me?0:1.7))*up
 g.position.y=H(p.x,p.z)+.22*up*g.scale.y;u.legs.forEach(l=>l.scale.y=1+.68*up-.4*tuck)
 h.position.set(0,.35+.18*up,.62+.14*up-.3*tuck);h.rotation.x=-1.15*up+sw+.2*tuck;h.rotation.y=.15*Math.sin(t*.7+(me?0:2))*up;h.scale.setScalar(1-.3*tuck)
 return true}
function tortoiseLife(g,t,dt,mode,herd){const u=g.userData,h=u.head
 u.md=mode
 if(u.fo&&!(u.rk>0&&u.fo.ph==='approach')){if(tortoiseFaceOff(g,t,dt,mode,u,h))return;h.rotation.y=0}
 if(mode!=='walk'&&!u.fo){u.foN=(u.foN??60+Math.random()*120)-dt
   if(u.foN<=0){u.foN=5;const o=herd.find(o=>{const v=o.userData,d=Math.hypot(o.position.x-g.position.x,o.position.z-g.position.z);return o!==g&&!v.fo&&v.md!=='walk'&&d>1.8&&d<10})
     if(o){const F={a:g,b:o,k:0,ph:'approach',dur:8+Math.random()*6,win:Math.random()<.5?g:o};u.fo=o.userData.fo=F;u.tw=o.userData.tw=null;u.rest=o.userData.rest=0}}}
 if(mode==='walk'){u.rest=0;if(u.rk){u.rk=0;u.legs.forEach(l=>{l.rotation.z=0;l.scale.y=1})}}
 else if(u.rest>0||u.rk>0){u.rest-=dt;u.rk=Math.max(0,Math.min(1,(u.rk||0)+(u.rest>0?dt/1.5:-dt/1.5)));const k=u.rk*u.rk*(3-2*u.rk),w=u.warm?1:0
   g.position.y=H(g.position.x,g.position.z)-.2*k*g.scale.y;u.legs.forEach((l,i)=>{l.rotation.z=(i%2?1:-1)*1.1*k*w;l.scale.y=1-.55*k*(1-w)})
   h.position.set(0,.35-.12*k*w,.62+.12*k*w-.3*k*(1-w));h.rotation.x=(.35*w+.2*(1-w))*k;h.scale.setScalar(1-.3*k*(1-w));return}
 u.tn=(u.tn??20+Math.random()*40)-dt;u.tk=u.tk||0
 if(mode==='walk'){u.tw=null;u.tk=Math.max(0,u.tk-dt)}
 else if(!u.tw&&u.tn<=0){u.tw=Math.random()<.45?'tall':'tuck';u.td=u.tw==='tall'?7+Math.random()*6:20+Math.random()*25}
 if(u.tw){u.td-=dt;u.tk=Math.min(1,u.tk+dt/1.5);if(u.td<=0){u.tw=null;u.tn=30+Math.random()*50}}else u.tk=Math.max(0,u.tk-dt/1.5)
 const k=u.tk*u.tk*(3-2*u.tk),tall=u.tw==='tall'||(!u.tw&&u.last==='tall'),tk=tall?k:0,tu=tall?0:k;if(u.tw)u.last=u.tw
 g.position.y=H(g.position.x,g.position.z)+.18*tk*g.scale.y;u.legs.forEach(l=>l.scale.y=1+.56*tk)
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
   for(let k=0;k<5;k++)L(p,'#1d1d1d',[0,.28,.04],[(k-2)*.04,.42,-.13-k*.02],.012)})
 for(const s of [-1,1])B(g,'#979b9e',s*.13,.8,-.067,.062,.141,.276,round)
 g.userData.legs=[-1,1].map(s=>limb(g,s*.07,.64,0,p=>{
   B(p,'#1d1d1d',0,-.062,0,.049,.128,.06)
   L(p,'#ceae94',[0,-.12,0],[0,-.33,-.033],.022);L(p,'#ceae94',[0,-.33,-.033],[0,-.63,0],.016)
   for(let i=-1;i<=1;i++)L(p,'#a98c78',[0,-.63,0],[i*.035,-.633,.08],.008)}))
 return g
}

// Polar Bear Plunge: a polar bear swimming laps of the pool (OpenStreetMap water outline), paddling with its big front
// paws, head up, with a ripple ring around it at the surface. Every so often it dives, glides underwater past the
// viewing glass and bursts back up in a ring of splash. Real polar bears swim with their front paws and dive for a
// minute or less; the timing and depths here are guesses. Stroke (SDZWA fact sheet "Polar Bear", Behavior, updated
// 2026-03-31): "forelimbs and large forepaws propel animal forward with a stroke like a dog swimming", "hind limbs trail
// behind serving as a rudder", "head and shoulders held above water". So the forepaws reach and pull in turn while the
// hind legs stream out behind, barely moving. Estimates: stroke rate and reach, the hind legs' small rudder sway.
function polarSwimmer(x,z,a){
 const c='#f1ece0',g=group(scene,x,0,z,a)
 B(g,c,0,0,0,.55,.5,1.05,round);B(g,c,0,.05,-.75,.45,.42,.45,round)
 g.userData.head=limb(g,0,.2,.85,p=>{L(p,c,[0,0,0],[0,.12,.35],.3);B(p,c,0,.18,.5,.28,.27,.33,round);B(p,'#e9e2d2',0,.12,.78,.14,.13,.16,round);B(p,'#1c1a19',0,.16,.93,.06,.05,.04,round);for(const s of [-1,1]){B(p,c,s*.18,.42,.42,.07,.07,.04,round);B(p,'#1c1a19',s*.11,.3,.7,.025)}})
 g.userData.legs=[[-.35,.55],[.35,.55],[-.32,-.65],[.32,-.65]].map(([lx,lz],i)=>limb(g,lx,-.1,lz,p=>{L(p,c,[0,0,0],[0,-.55,i<2?.1:-.1],.16);B(p,c,0,-.6,i<2?.18:-.15,.18,.07,.28,round)}))
 const ring=new T.Mesh(new T.RingGeometry(.9,1.15,24),new T.MeshBasicMaterial({color:'#ffffff',transparent:true,opacity:.35,depthWrite:false}))
 ring.rotation.x=-Math.PI/2;g.add(ring);g.userData.ring=ring
 return g
}
// Coming over to look at the visitor (San Diego Zoo Animals & Plants "Polar Bear", read 2026-12-17: "From the underwater
// viewing room, you can see how agile and playful these Arctic bruins really are. In fact, they're known to swim right up
// to the glass to check out all the humans on display"). With o.peek, when the visitor stands within about 9 m of the
// pool's edge, every 20-40 s there is an even chance the bear swims over to the edge nearest them and stops there
// about 1.5 m out, turned to face them with its head raised, paddling slowly in place for 6-12 s, then swims off. The
// viewing glass's exact place isn't modelled, so the "glass" is whichever stretch of edge the visitor is nearest.
// Estimates: how often, how long, how close, the reach of 9 m.
function poolPeekSpot(poly,c){let best=null,bd=1e9;for(let j=1;j<poly.length;j++){const [x,z]=poly[j-1],[u,v]=poly[j],dx=u-x,dz=v-z,L2=dx*dx+dz*dz||1
   const k=Math.max(0,Math.min(1,((c.x-x)*dx+(c.z-z)*dz)/L2)),qx=x+dx*k,qz=z+dz*k,d=Math.hypot(c.x-qx,c.z-qz);if(d<bd){bd=d;best=[qx,qz]}}
 if(!best||bd>9)return null;const ix=best[0]-c.x,iz=best[1]-c.z,il=Math.hypot(ix,iz)||1
 for(const r of [1.5,2,2.6]){const x=best[0]+ix/il*r,z=best[1]+iz/il*r;if(insideBy(x,z,poly,1.2))return [x,z]}return null}
function swimmer(g,poly,lvl,o={}){
 const {speed=.9,float=-.18,deep=-1.7,every=[20,40]}=o,legs=g.userData.legs,head=g.userData.head,ring=g.userData.ring
 const xs=poly.map(q=>q[0]),zs=poly.map(q=>q[1]),x0=Math.min(...xs),x1=Math.max(...xs),z0=Math.min(...zs),z1=Math.max(...zs)
 const spot=()=>{for(let i=0;i<40;i++){const x=x0+Math.random()*(x1-x0),z=z0+Math.random()*(z1-z0);if(insideBy(x,z,poly,1.3))return [x,z]}return null}
 let goal=null,depth=float,dive=every[0]*Math.random()+4,under=0,splash=0
 g.position.y=lvl+float
 return (a,t,dt)=>{
   const lure=o.lure&&o.lure.on?o.lure:null
   if(lure){goal=[lure.x,lure.z];if(Math.hypot(lure.x-g.position.x,lure.z-g.position.z)<1.6&&under<=0){under=2.5;lure.on=false;lure.eaten=true}}
   if(o.peek&&!lure&&typeof lifeCam!=='undefined'&&lifeCam){const c=lifeCam.position,u=g.userData
     if(u.pk>0){u.pk-=dt;g.rotation.y+=wrapA(Math.atan2(c.x-g.position.x,c.z-g.position.z)-g.rotation.y)*Math.min(1,dt*1.5);depth+=(float-depth)*Math.min(1,dt*2.2)
       g.position.y=lvl+depth+.05*Math.sin(t*1.8+a.seed);g.rotation.x=-.12;legs.forEach((l,i)=>l.rotation.x=i<2?-.25+.35*Math.sin(t*1.6+(i%2)*Math.PI):1.25)
       head.rotation.x+=(-.5-head.rotation.x)*Math.min(1,dt*2);ring.visible=true;ring.position.y=lvl-g.position.y+.04;ring.scale.set(1,1,1);u.peeking=1;if(u.pk<=0){u.peeking=0;goal=null;u.pg=null;dive=Math.max(dive,6)}return}
     u.pn=(u.pn??10+Math.random()*15)-dt
     if(u.pn<=0&&under<=0){u.pn=20+Math.random()*20;const q=Math.random()<.5&&poolPeekSpot(poly,c);if(q){goal=q;u.pg=q}}
     if(u.pg&&goal===u.pg&&Math.hypot(goal[0]-g.position.x,goal[1]-g.position.z)<1.1){u.pk=6+Math.random()*6;u.pg=null;return}}
   if(!goal)goal=spot()
   if(goal){const dx=goal[0]-g.position.x,dz=goal[1]-g.position.z
     if(Math.hypot(dx,dz)<1)goal=null
     else{const want=Math.atan2(dx,dz),off=Math.atan2(Math.sin(want-g.rotation.y),Math.cos(want-g.rotation.y))
       g.rotation.y+=Math.max(-.9*dt,Math.min(.9*dt,off))
       const v=speed*dt*(under>0?1.3:lure?1.8:1)*Math.max(.3,Math.cos(off)),nx=g.position.x+Math.sin(g.rotation.y)*v,nz=g.position.z+Math.cos(g.rotation.y)*v
       if(inside(nx,nz,poly)){g.position.x=nx;g.position.z=nz}else goal=null}}
   dive-=dt
   if(dive<=0&&under<=0){under=3+Math.random()*3;dive=every[0]+Math.random()*(every[1]-every[0])}
   if(under>0){under-=dt;if(under<=0)splash=1}
   const want=under>0?deep:float;depth+=(want-depth)*Math.min(1,dt*(under>0?1.2:2.2))
   g.position.y=lvl+depth+.05*Math.sin(t*1.8+a.seed)
   g.rotation.x=under>0?.25:(depth<float-.2?-.3:-.08)
   legs.forEach((l,i)=>l.rotation.x=i<2?-.25+.7*Math.sin(t*3.2+(i%2)*Math.PI):1.25+.08*Math.sin(t*1.6+(i%2)*Math.PI))
   head.rotation.x+=((under>0?.2:-.25)-head.rotation.x)*Math.min(1,dt*2)
   splash=Math.max(0,splash-dt*.6)
   const atTop=depth>float-.5
   ring.visible=atTop;ring.position.y=lvl-g.position.y+.04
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
AREA_HOOKS.push([-341,338,()=>{const [poly,lvl]=data.water[5],lure={on:false};const bear=actor(()=>polarSwimmer(-342,334,.4),g=>swimmer(g,poly,lvl,{lure,peek:true}));keeperFeed(poly,lvl,lure);bearBall(poly,lvl,bear)}])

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
function penguinBeach(poly,y,starts,stage){
 const xs=poly.map(q=>q[0]),zs=poly.map(q=>q[1])
 const spot=()=>{if(stage&&Math.random()<.75){const [x,z]=pick(stage),X=x+(Math.random()-.5)*.8,Z=z+(Math.random()-.5)*.8;if(inside(X,Z,poly))return [X,Z]}
   for(let i=0;i<30;i++){const x=Math.min(...xs)+Math.random()*(Math.max(...xs)-Math.min(...xs)),z=Math.min(...zs)+Math.random()*(Math.max(...zs)-Math.min(...zs));if(insideBy(x,z,poly,.6))return [x,z]}return null}
 const pens=[]
 for(const [x,z,a] of starts){let bray=0,preen=0,shake=0,nap=0;const me={g:null,stand:false,ap:0,hold:0,pal:null,want:null};pens.push(me)
   const pairSpot=()=>{if(!me.g||me.ap>0||me.hold>0||Math.random()>.1)return null;const p=me.g.position,c=pens.filter(q=>q!==me&&q.g&&q.stand&&!(q.ap>0)&&!(q.hold>0)&&Math.hypot(q.g.position.x-p.x,q.g.position.z-p.z)<5);if(!c.length)return null
     const q=pick(c),an=Math.atan2(p.x-q.g.position.x,p.z-q.g.position.z),X=q.g.position.x+Math.sin(an)*.55,Z=q.g.position.z+Math.cos(an)*.55;if(!inside(X,Z,poly))return null;me.want=q;return [X,Z]}
   roam(()=>penguinWalker(x,y,z,a),poly,{speed:.3,leg:.08,swing:.55,bob:0,pause:[4,14],turn:2.4,space:.5,spot:()=>pairSpot()||spot(),ground:(x,z)=>Math.max(H(x,z),y),rise:()=>Math.max(me.ap,me.hold),
     extra:(g,t,dt,mode,o)=>{const u=g.userData,body=u.body,head=u.head,[fl,fr]=u.flips
       penguinStep(u,mode==='walk',dt)
       head.userData.jaw.rotation.x=bray>0?.31+.08*Math.sin(t*14):0
       me.g=g;u.pg=me;me.stand=mode!=='walk'
       if(me.want&&mode!=='walk'){const q=me.want;me.want=null;if(q.stand&&!(q.ap>0)&&!(q.hold>0)&&Math.hypot(q.g.position.x-g.position.x,q.g.position.z-g.position.z)<.9){me.ap=6+Math.random()*5;me.pal=q;q.hold=me.ap;q.pal=me}}
       if(me.ap>0||me.hold>0){const q=me.pal,pp=g.position;if(me.ap>0)me.ap-=dt;else me.hold-=dt;bray=preen=nap=shake=0;body.rotation.z*=.85;body.rotation.x*=.9
         if(q&&q.g){const dx=q.g.position.x-pp.x,dz=q.g.position.z-pp.z,d=Math.hypot(dx,dz);if(me.ap>0){g.rotation.y+=wrapA(Math.atan2(dx,dz)-g.rotation.y)*Math.min(1,dt*4);if(d>.34){const v=Math.min(d-.34,.25*dt);pp.x+=dx/d*v;pp.z+=dz/d*v}}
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
 const spot=()=>{for(let i=0;i<40;i++){const x=x0+Math.random()*(x1-x0),z=z0+Math.random()*(z1-z0);if(insideBy(x,z,poly,.8))return [x,z]}return null}
 let goal=null,mode='surface',left=2+Math.random()*3,leap=0,splash=0,depth=-.06,splashAt=[0,0]
 return (a,t,dt)=>{
   const lure=o.lure&&o.lure.on?o.lure:null
   if(lure){goal=[lure.x,lure.z];if(mode==='surface'){mode='under';left=3}if(Math.hypot(lure.x-g.position.x,lure.z-g.position.z)<.5){lure.on=false;lure.eaten=true;mode='surface';left=2;splash=1;splashAt=[g.position.x,g.position.z]}}
   const speed=lure?2.8:mode==='leap'?2.6:mode==='under'?2:1.1
   if(!goal)goal=spot()
   if(goal){const dx=goal[0]-g.position.x,dz=goal[1]-g.position.z
     if(Math.hypot(dx,dz)<.6)goal=null
     else{const want=Math.atan2(dx,dz),off=Math.atan2(Math.sin(want-g.rotation.y),Math.cos(want-g.rotation.y))
       g.rotation.y+=Math.max(-3*dt,Math.min(3*dt,off))
       const v=speed*dt,nx=g.position.x+Math.sin(g.rotation.y)*v,nz=g.position.z+Math.cos(g.rotation.y)*v
       if(inside(nx,nz,poly)){g.position.x=nx;g.position.z=nz}else goal=null}}
   left-=dt
   if(mode!=='leap'&&left<=0){const r=Math.random();if(r<.12&&!lure){mode='leap';leap=0;splash=1;splashAt=[g.position.x,g.position.z]}else{mode=r<.7?'under':'surface';left=2+Math.random()*4}}
   if(mode==='leap'){leap+=dt/.55;const s=Math.min(1,leap);depth=.55*Math.sin(Math.PI*s)-.06;g.rotation.x=-1.1*Math.cos(Math.PI*s)
     if(leap>=1){splash=1;splashAt=[g.position.x,g.position.z];leap=0;mode=Math.random()<.25?'leap':'under';left=1+Math.random()*3;if(mode==='leap')left=0}}
   else{depth+=((mode==='under'?-.7:-.06)-depth)*Math.min(1,dt*3);g.rotation.x*=1-Math.min(1,dt*4)}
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
 for(const [x,z,a] of [[-104,112,.3],[-102,118,2],[-104,124,-1],[-101,115,1.2]])if(inside(x,z,poly))actor(()=>penguinSwimmer(x,z,a),g=>porpoiser(g,poly,lvl,{lure}))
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
 B(g,c,0,2.2,0,1.15,1.15,1.9,round);B(g,c,0,2.38,-.4,1,.97,1.2,round);B(g,c,0,2.25,1,.98,1.03,1,round)
 g.userData.legs=[[-.6,1.1],[.6,1.1],[-.6,-1.1],[.6,-1.1]].map(([lx,lz])=>limb(g,lx,1.7,lz,p=>{
   const hind=lz<0
   mammalContour(p,c,[[.85,0,.02,.02],[.5,0,.36,.41],[.08,0,.44,hind?.55:.45],
     [-.34,hind?.064:-.025,.39,.41],[-.62,hind?.08:-.04,.346,.36],[-.96,hind?-.06:0,.285,.315],
     [-1.16,hind?-.08:.025,.272,.29],[-1.32,0,.284,.307],[-1.49,.042,.34,.394],[-1.64,.05,.354,.405],
     [-1.7,.05,.317,.37],[-1.7,.05,0,0]])
   for(const i of [-1,0,1])B(p,'#b4a89c',i*.16,-1.61,.4-.04*Math.abs(i),.071,.068,.05)}))
 const head=g.userData.head=limb(g,0,2.7,1.95,p=>{B(p,c,0,0,.32,.72,.78,.66,round);for(const k of [-1,1]){
   B(p,'#1c1a19',k*.52,.03,.77,.05)
   if(s>.6){L(p,'#efe6d2',[k*.25,-.39,.71],[k*.34,-.68,1.12],.075);L(p,'#efe6d2',[k*.34,-.68,1.1],[k*.42,-.58,1.49],.073,cone)}}})
 g.userData.ears=[-1,1].map(k=>limb(head,k*.55,.15,.05,p=>{B(p,'#87827e',k*.55,-.25,-.1,.6,.85,.09,round);B(p,'#877871',k*.52,-.21,-.04,.44,.63,.05,round)}))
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
 u.tp=null;u.gt=null;if(u.dOn){u.dOn=false;u.dNext=60+Math.random()*120;if(u.dust)u.dust.visible=false}
 u.trunk.forEach((q,i)=>{q.rotation.x+=([.08,.04,.04,.1,.3][i]-q.rotation.x)*e;q.rotation.z+=(.04*Math.sin(t*.2+a.seed)-q.rotation.z)*e})
 if(u.head){u.head.rotation.x+=(.14-u.head.rotation.x)*e;u.head.rotation.y*=1-.5*k}
 const f=Math.pow(Math.max(0,Math.sin((t+a.seed*7)*.22)),30)
 u.ears.forEach((ear,i)=>ear.rotation.y+=((i?-1:1)*(.04+.5*f)-ear.rotation.y)*Math.min(1,dt*4))
 u.tail.rotation.z+=(.04*Math.sin(t*.4+a.seed)-u.tail.rotation.z)*e;u.tail.rotation.x+=(-.05-u.tail.rotation.x)*e}
function elephantLife(g,t,dt,mode,a){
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
 const dc=!D&&!T&&!G&&mode!=='walk'&&inside(g.position.x,g.position.z,data.water[6][0])?(t+a.seed*3)%5.5:-1,W=dc<0?null:dc<2.6?[-.3,-.08,.05,.08,.12+.06*Math.sin(t*7)]:dc<3?null:[.15,.35,.6,.8,.9]
 if(W&&u.head&&dc>=3)u.head.rotation.x+=(-.2-u.head.rotation.x)*e
 tr.forEach((s,i)=>{const wx=D?D[i]:T>0?[-1.15,-.55,-.45,-.35,-.6][i]*T:G>0?[-.85,-.3,-.15,-.05,.15][i]*G:W?W[i]:dc>=0?s.rotation.x:lift?[-1.1,-.3,-.2,-.1,0][i]:curl*[.1,.25,.45,.6,.7][i]+(mode==='walk'?.05*Math.sin(q*3-i):0),wz=D||dc>=0?0:G>0?gr*.22*G:sway*(1+i*.4)*Math.sin(1+i*.5)
   s.rotation.x+=(wx-s.rotation.x)*(D?Math.min(1,dt*6):e);s.rotation.z+=(wz-s.rotation.z)*e})
 g.userData.ears.forEach((ear,i)=>ear.rotation.y=(i?-1:1)*((.15+.3*Math.max(0,Math.sin(q*1.4)))*(1-T)+1*T))
 if(T>0&&u.head){u.head.rotation.x=-.3*T;u.head.rotation.y*=1-T}
 if(G>0&&u.head)u.head.rotation.y+=(gr*.5-u.head.rotation.y)*G*Math.min(1,dt*4)
 g.userData.tail.rotation.z=.35*Math.sin(q*2.3);g.userData.tail.rotation.x=-.15+.5*T
}
// Dust bathing: now and then a standing elephant sweeps its trunk tip along the ground to gather loose dirt, then swings
// the trunk up and back to toss it over its head and back in a puff of dust, two or three tosses in a row, as elephants do
// to keep off sun and insects. Guesses: how often (every couple of minutes while standing) and the toss timing.
// Standing in the pool, the same move becomes a shower: the trunk sucks up water and sprays it back over the head and
// back, which they do far more often in water. Elephants now wade in now and then. Guesses: how often they go in and shower.
// Between showers an elephant in the pool drinks: trunk tip down in the water sucking up a trunkful, then the trunk curls
// back under to pour it into the mouth with the head tipped up, sip after sip. Guesses: sip timing (about 5 s a sip).
let dustMat=null
function dustBath(g,t,dt,mode,a){
 const u=g.userData;if(u.dNext===undefined)u.dNext=40+Math.random()*120
 const wet=inside(g.position.x,g.position.z,data.water[6][0])
 if(!u.dOn){if(mode==='walk'||mode==='graze'&&!wet)return null;u.dNext-=dt*(wet?5:1);if(u.dNext>0)return null;u.dOn=true;u.dT=0;u.dN=2+Math.floor(Math.random()*2)}
 if(mode==='walk'){u.dOn=false;u.dNext=60+Math.random()*120;if(u.dust)u.dust.visible=false;return null}
 if(!u.dust){dustMat=dustMat||new T.MeshLambertMaterial({color:'#c4a77c',transparent:true,opacity:0,depthWrite:false});const d=u.dust=new T.Group();for(let k=0;k<7;k++){const m=new T.Mesh(new T.SphereGeometry(.35,6,4),dustMat.clone());m.userData.v=[(Math.random()-.5)*1.4,.4+Math.random()*.6,(Math.random()-.5)*1.6-.3];d.add(m)}d.visible=false;g.add(d)}
 u.dT+=dt;const c=u.dT%3.2,d=u.dust
 if(c>2&&c-dt<=2){d.children.forEach(m=>m.material.color.set(wet?'#e6f2f7':'#c4a77c'));d.visible=true;d.position.set(0,3.4,.6);d.userData.k=0;d.children.forEach(m=>m.position.set(0,0,0))}
 if(d.visible){d.userData.k+=dt;const k=d.userData.k;d.children.forEach(m=>{const v=m.userData.v;m.position.set(v[0]*k,v[1]*k-.5*k*k,v[2]*k);m.scale.setScalar(1+k*1.4);m.material.opacity=Math.max(0,.55*(1-k/2.2))});if(k>2.2)d.visible=false}
 if(u.dT>u.dN*3.2+.6){u.dOn=false;u.dNext=90+Math.random()*150;return null}
 if(c<1.3)return [.15,-.25,-.2,-.15,-.1]
 if(c<1.7)return [.05,.05,.05,.05,.05]
 return [.5,.6,.6,.55,.5]
}
function follower(g,mom,o={}){
 const {speed=1.2,stride=1.2,swing=.4,off=[2.2,-1.2]}=o,legs=g.userData.legs
 let phase=0,vm=0,px=mom.position.x,pz=mom.position.z
 const lift=g.position.y-H(g.position.x,g.position.z)
 return (a,t,dt)=>{
   if(dt>0){vm+=(Math.hypot(mom.position.x-px,mom.position.z-pz)/dt-vm)*Math.min(1,dt*3);px=mom.position.x;pz=mom.position.z}
   const of=o.state&&o.state.off||off,m=mom.position,ra=mom.rotation.y,tx=m.x+Math.cos(ra)*of[0]+Math.sin(ra)*of[1],tz=m.z-Math.sin(ra)*of[0]+Math.cos(ra)*of[1]
   const dx=tx-g.position.x,dz=tz-g.position.z,d=Math.hypot(dx,dz),moving=d>.8
   if(moving){const want=Math.atan2(dx,dz),diff=Math.atan2(Math.sin(want-g.rotation.y),Math.cos(want-g.rotation.y));g.rotation.y+=Math.max(-2*dt,Math.min(2*dt,diff))
     const top=Math.max(speed*1.6,vm*1.15),v=Math.min(d,dt*Math.min(top,Math.max(speed,vm)*d/1.5)),nx=g.position.x+Math.sin(g.rotation.y)*v,nz=g.position.z+Math.cos(g.rotation.y)*v,lope=legs.length===4&&v>speed*2.2*dt
     phase+=v/(lope?stride*2.2:stride)*Math.PI*2;g.position.x=nx;g.position.z=nz;g.position.y=H(nx,nz)+lift+(lope?.05*Math.abs(Math.sin(phase)):0)
     legs.forEach((l,i)=>l.rotation.x=lope?swing*1.6*Math.sin(phase-[.3,.55,0,.3][i]*Math.PI*2):swing*Math.sin(phase+(o.gait==='pace'?(i%2)*Math.PI:(i===0||i===3)?0:Math.PI)))}
   else{for(const l of legs)l.rotation.x*=.9;const fa=ra+(o.state&&o.state.face||0),diff=Math.atan2(Math.sin(fa-g.rotation.y),Math.cos(fa-g.rotation.y));g.rotation.y+=diff*Math.min(1,dt)}
   if(o.extra)o.extra(g,t,dt,moving?'walk':'look',a)
 }
}
AREA_HOOKS.push([-186,70,()=>{const yard=data.rails[0][1],eo={speed:1.1,leg:1.7,swing:.3,bob:.05,graze:.15,space:5,pause:[5,14],turn:.7,extra:elephantLife}
 const hay=scatterFeed(yard,{n:[3,4],size:3,colors:['#c9b06a','#b89c58'],face:2.6})
 const ele=(x,z,a,s)=>actor(()=>elephantActor(x,z,a,s),g=>{const wade=()=>{const P=data.water[6][0];for(let i=0;i<60;i++){const x=-215+Math.random()*60,z=95+Math.random()*50;if(insideBy(x,z,P,2)&&insideBy(x,z,yard,1))return [x,z]}return null}
   const def=()=>{for(let i=0;i<40;i++){const xs=yard.map(q=>q[0]),zs=yard.map(q=>q[1]),x=Math.min(...xs)+Math.random()*(Math.max(...xs)-Math.min(...xs)),z=Math.min(...zs)+Math.random()*(Math.max(...zs)-Math.min(...zs));if(insideBy(x,z,yard,1))return [x,z]}return null}
   const food=hay.spot(g,def)
   const here=()=>{const a=Math.random()*6.3;return [g.position.x+Math.sin(a)*.3,g.position.z+Math.cos(a)*.3]}
   return roamer(g,yard,{...eo,spot:()=>elephantNap()?here():Math.random()<.2&&wade()||food(),atGoal:(at,g)=>{const n=elephantNap();return n?-(n+1):inside(g.position.x,g.position.z,data.water[6][0])?20+Math.random()*25:hay.atGoal(at,g)},interrupt:g=>elephantNap()?!g.userData.napGo&&(g.userData.napGo=1):(g.userData.napGo=0,!!(hay.interrupt&&hay.interrupt(g)))})})
 const mom=ele(-186,70,2.2,1)
 ele(-178,82,-.8,1.05)
 const st={}
 actor(()=>elephantActor(-184,69,2.2,.5),g=>follower(g,mom.g,{stride:1.3,speed:1.3,state:st,extra:calfLife(st)}))}])
// The calf nurses: every few minutes, when its mother stands still, the calf goes to her side, stands facing her foreleg
// with its head raised and trunk curled up over its forehead out of the way, and suckles for half a minute or so, as
// elephant calves do (they suckle with the mouth, not the trunk). If she walks off it follows. Guesses: how often and
// how long.
function calfLife(st){let next=40+Math.random()*80,nurse=0,walkT=0
 return (g,t,dt,mode,a)=>{elephantLife(g,t,dt,mode,a);next-=dt;walkT=mode==='walk'?walkT+dt:0
   if(!nurse&&next<=0&&mode!=='walk'){nurse=30+Math.random()*25;st.off=[1.25,.95];st.face=-Math.PI/2}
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
 const u=g.userData,p=g.position,s=g.scale.x,stride=2.08
 const step=u.step??={phase:0,weight:0,x:p.x,z:p.z,yaw:g.rotation.y}
 const travel=Math.hypot(p.x-step.x,p.z-step.z)/s
 const turn=Math.abs(wrapA(g.rotation.y-step.yaw))
 step.x=p.x;step.z=p.z;step.yaw=g.rotation.y
 if(walking)step.phase=(step.phase+(Math.min(travel,.3)+.45*turn)/stride)%1
 step.weight=Math.max(0,Math.min(1,step.weight+(walking?1:-1)*dt*3))
 const w=step.weight,sy=Math.sin(step.yaw),cy=Math.cos(step.yaw)
 // The shoulder girdle and hip absorb the remaining vertical travel. Keep
 // the hoof flat on the sand and let it roll only while it swings through.
 p.y=yardGround(p.x,p.z)-s*w*(.042+.025*Math.cos(2*tau*(step.phase-.10)))
 for(let i=0;i<4;i++){
   const l=u.legs[i],{shin,hoof}=l.userData,front=i<2
   const phase=(step.phase+1+(i%2)*.5-(front?.14:0))%1,duty=front?.72:.68
   const swing=Math.max(0,(phase-duty)/(1-duty)),clearance=Math.sin(pi*swing)**2
   const pass=swing*swing*(3-2*swing)
   const atRest=shin.position.z+hoof.position.z
   const z=atRest*(1-w)+w*stride*(duty*.5-phase+pass)
   const bend=(front?.55:-.4)*clearance*w
   // Rotate the bent two-link leg as a whole until its ankle is at z.
   const y0=shin.position.y+hoof.position.y*Math.cos(bend)-hoof.position.z*Math.sin(bend)
   const z0=shin.position.z+hoof.position.y*Math.sin(bend)+hoof.position.z*Math.cos(bend)
   const upper=Math.atan2(z0,-y0)-Math.asin(z/Math.hypot(y0,z0))
   const dy=y0*Math.cos(upper)-z0*Math.sin(upper)
   l.rotation.x=upper;shin.rotation.x=bend
   hoof.rotation.x=-upper-bend+.32*clearance*w
   const x=l.position.x,along=l.position.z+z
   const sand=yardGround(p.x+s*(cy*x+sy*along),p.z+s*(cy*along-sy*x))
   l.position.y=.078+.16*clearance*w-dy+Math.max(-.19,Math.min(.19,(sand-p.y)/s))
 }
}
function giraffeResetFeet(u){
 for(const l of u.legs){
   l.position.y=2.2
   l.rotation.x=l.userData.hoof.rotation.x=l.userData.shin.rotation.x=0
 }
 u.step=null
}
function giraffeLife(g,t,dt,mode){const u=g.userData,legs=u.legs;u.idle(t);u.lk=u.lk||0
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
 if(u.drink>0){u.drink-=dt;u.dc+=dt;const w=u.water,off=wrapA(Math.atan2(w.x-p.x,w.z-p.z)-g.rotation.y);g.rotation.y+=Math.max(-.6*dt,Math.min(.6*dt,off))}
 const aim=u.drink>0&&Math.abs(wrapA(Math.atan2(u.water.x-p.x,u.water.z-p.z)-g.rotation.y))<.15
 const wantS=aim&&u.drink>1.2?1:0;u.dsp+=Math.sign(wantS-u.dsp)*Math.min(Math.abs(wantS-u.dsp),dt/1.1)
 const c=u.dc%8,wantN=u.dsp>.95&&u.drink>2.2&&c>1&&c<6.5?1:0
 u.dn+=Math.sign(wantN-u.dn)*Math.min(Math.abs(wantN-u.dn),dt/(wantN?1.6:.8))
 if(!u.dsp&&!u.dn&&!u.spread)return
 const sp=u.dsp,dn=u.dn,e=dn*dn*(3-2*dn)
 u.spread=sp>0
 legs.forEach((l,i)=>{if(i<2){l.rotation.z=(i?1:-1)*.38*sp;l.rotation.x=0}})
 // Pitch at the hind feet. Spread the forelegs until all four hooves are grounded.
 g.rotation.x=.093*sp*sp;p.y=yardGround(p.x,p.z)-.077*s*sp*sp
 const pose=giraffeReach(g,u.water.y,1.14+.024*Math.sin(t*7),-.20,.704)
 N.rotation.x+=(pose.neck-N.rotation.x)*e
 h.rotation.x+=(pose.head-h.rotation.x)*e;h.rotation.y*=1-e
 if(u.drink<=0)u.drink=0}
function giraffeActor(x,z,a,s){const g=group(scene,x,H(x,z),z,a);g.scale.setScalar(s);giraffeBody(g,x,true);return g}
// The herd: five giraffes, as on the yard's "Hello" ID panels in Dec 2024 (habitats/giraffe.md, S15): Nicky (born
// May 1997), Harriet, Chifu (Dec 2009), Saba (July 2017) and Mawe, the youngest (born about 2021; the year is hard to
// read). No young calf is listed. Estimates: sizes (adults 0.86-1.0, Mawe ~0.78 of a tall adult), who is which,
// starting spots. The adults take turns at the feeders.
AREA_HOOKS.push([46,82,()=>{const o={ground:yardGround,speed:1.1,leg:2.2,swing:.3,bob:0,space:4,pause:[4,12],turn:.8,atGoal:(at,g)=>giraffeAtGoal(at,g),spot:()=>giraffeDrinkSpot(.78)||giraffeRoamSpot(),extra:(g,t,dt,mode)=>{giraffeLife(g,lifeClock,dt,mode);giraffeDrink(g,lifeClock,dt);giraffeCud(g,lifeClock,dt,mode)}}
 const feed=browseFeeder()
 // The walkthrough at 42:19 shows an adult already feeding at the east pole.
 // Place one there for the first bout, then let it join the normal rotation.
 const east=GiraffeView.eastPole
 for(const [x,z,a,s,feeding] of [[40,89.5,2.4,1],[51.5,88.5,1.5,.86],[58.5,76,-1,.94],
     [east.x+2.3,east.z+1.4,-2.12,.87,true],[68,74,2,.78]]){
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
AREA_HOOKS.push([46,82,()=>{for(const [x0,z0,a] of [[45,88,1],[60,79,-2],[52,84,2.6]]){const st=inside(x0,z0,GIRAFFE_RANGE)?[x0,z0]:giraffeRoamSpot();if(!st)continue
   roam(()=>{const g=hoofedActor(st[0],st[1],'soemmerring',a);g.position.y=yardGround(st[0],st[1]);return g},GIRAFFE_RANGE,{ground:yardGround,speed:.9,pause:[4,12],leg:1,swing:.32,bob:.03,graze:1.9,turn:1,space:2.2,spot:giraffeRoamSpot,
     extra:(g,t,dt)=>{const u=g.userData;u.sw=(u.sw||0)-dt;if(u.sw<=0)u.sw=2+Math.random()*5;u.tail.rotation.z=u.sw<.8?.5*Math.sin(t*9):0}})}}])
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
 YARD_SOLIDS.push([X,z,.25])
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
   YARD_SOLIDS.push([tx,tz,.75]) }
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
   if(mode==='roam'){ground(a,t,dt)
     if(release){
       // Ease back from the feeder over one second, including the first
       // walking step. The normal idle controller supplies the moving target.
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
   giraffeStep(g,dt,Math.abs(step)>.001)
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
function flamingoActor(x,y,z,a){
 const pink=pick(['#f2876f','#ef7d6a','#f59a7e']),g=group(scene,x,y,z,a)
 B(g,pink,0,.74,0,.15,.14,.29,round);B(g,'#e2675e',0,.75,-.23,.099,.06,.12)
 g.userData.wings=[-1,1].map(s=>limb(g,s*.115,.78,.08,p=>{
   B(p,'#e2675e',s*.012,0,-.13,.04,.097,.235,round)
   B(p,'#1e1c1c',s*.002,-.028,-.315,.03,.046,.115)
   B(p,pink,s*.025,.02,-.11,.034,.08,.214,round)}))
 g.userData.legs=[-1,1].map(s=>limb(g,s*.047,.705,0,p=>{
   L(p,'#ec8f86',[0,0,0],[0,-.36,-.03],.012);B(p,'#dc766d',0,-.36,-.03,.018)
   L(p,'#ec8f86',[0,-.36,-.03],[0,-.693,0],.011);B(p,'#e07a72',0,-.695,.04,.036,.01,.06)}))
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
   skull.position.set(0,y,z);skull.rotation.x=-.55*k
 }
 g.userData.curve(0)
 return g
}
// At rest a flamingo stands on one leg, the other folded up into its belly feathers (drawn as a short stub angled back).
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
function flamingoFeed(g,t,dt,a){const legs=g.userData.legs,neck=g.userData.head
 a.fd=Math.min(1,(a.fd||0)+dt*1.5);const k=a.fd*a.fd*(3-2*a.fd)
 if(a.lg){a.lg=0;legs[1].scale.y=1}
 neck.rotation.y=.35*Math.sin(t*3.1+a.seed*5)*k;neck.rotation.x=neck.rotation.x*(1-k)+2.8*k;g.userData.curve(k)
 if(a.stp)legs.forEach((l,i)=>{l.rotation.x=.42*Math.max(0,Math.sin(t*4.7+i*Math.PI))*k;l.scale.y=1})}
function flamingoLife(g,t,dt,mode,a){
 const legs=g.userData.legs,neck=g.userData.head,e=Math.min(1,dt*3)
 if(mode!==a.fm){a.fm=mode;a.slp=mode==='look'&&Math.random()<.4;a.stp=mode==='graze'&&Math.random()<.35}
 if(mode==='graze'&&!(Math.sin(t*.05)>.96)){flamingoFeed(g,t,dt,a);return}
 if(a.fd>0){a.fd=Math.max(0,a.fd-dt*2);g.userData.curve(a.fd*a.fd*(3-2*a.fd))}
 const flag=Math.sin(t*.05)>.96;a.nx=(a.nx||0)+((flag?-.35:mode==='look'?-.15:0)-(a.nx||0))*e
 a.lg=Math.max(0,Math.min(1,(a.lg||0)+(mode==='look'?dt*1.5:-dt*3)));{const k=a.lg*a.lg*(3-2*a.lg);legs[1].scale.y=1-.62*k;if(a.lg>0)legs[1].rotation.x=.9*k}
 a.sl=Math.max(0,Math.min(1,(a.sl||0)+(mode==='look'&&a.slp?dt/1.5:-dt/.8)));if(a.sl>0){const k=a.sl*a.sl*(3-2*a.sl);neck.rotation.x=-1.75*k;neck.rotation.y*=1-k*.1;if(mode==='look'){if(a.pk){a.pk=0;g.userData.wings.forEach(w=>w.rotation.z=0)}return}}
 if(mode==='look'||flag)neck.rotation.x=a.nx;else a.nx=neck.rotation.x
 if(flag)neck.rotation.y=.9*Math.sin(t*5+a.seed*.3)
 if(mode==='look'&&!a.slp&&!flag){if(!(a.pr>0)&&Math.random()<dt/20){a.pr=5+Math.random()*4;a.ps=Math.random()<.5?1:-1}}else a.pr=0
 if(a.pr>0)a.pr-=dt;a.pk=Math.max(0,Math.min(1,(a.pk||0)+(a.pr>0?dt*2:-dt*2)))
 if(a.pk>0){const k=a.pk*a.pk*(3-2*a.pk),j=.07*Math.sin(t*15);neck.rotation.x=neck.rotation.x*(1-k)+(-1.35+j)*k;neck.rotation.y=neck.rotation.y*(1-k)+(a.ps*.7+j)*k;g.userData.wings[a.ps>0?1:0].rotation.z=a.ps*.25*k}
}
// Flamingo group display: every few minutes the flock bunches up and "marches", the whole group walking together in a
// tight pack, necks stretched straight up, heads flicking side to side (head-flagging), and now and then one gives a
// wing salute, opening its wings for a second to flash the black flight feathers, before they drift apart again. Real
// flamingos do this mostly in breeding season. Guesses: how often (shortened), how long, how many salute.
function flock(poly,n,ground,cx,cz){
 const xs=poly.map(q=>q[0]),zs=poly.map(q=>q[1]),rnd=()=>{for(let i=0;i<40;i++){const x=Math.min(...xs)+Math.random()*(Math.max(...xs)-Math.min(...xs)),z=Math.min(...zs)+Math.random()*(Math.max(...zs)-Math.min(...zs));if(insideBy(x,z,poly,1.2))return [x,z]}return null}
 const show={on:0,next:60+Math.random()*90,c:null,boss:null,leg:0}
 const spot=()=>{if(show.on>0&&show.c){for(let i=0;i<12;i++){const x=show.c[0]+(Math.random()-.5)*2.6,z=show.c[1]+(Math.random()-.5)*2.6;if(inside(x,z,poly))return [x,z]}}return rnd()}
 const extra=(g,t,dt,mode,a)=>{
   if(!show.boss)show.boss=a
   if(show.boss===a){if(show.on>0){show.on-=dt;show.leg-=dt;if(show.leg<=0){show.leg=6+Math.random()*4;show.c=rnd()||show.c}}else{show.next-=dt;if(show.next<=0){show.on=25+Math.random()*15;show.next=150+Math.random()*150;show.c=rnd();show.leg=7}}}
   const [wl,wr]=g.userData.wings,neck=g.userData.head,e=Math.min(1,dt*4)
   a.sk=(a.sk||0)+((show.on>0?1:0)-(a.sk||0))*Math.min(1,dt*2)
   if(show.on>0){a.fd=a.lg=0;g.userData.curve(0);g.userData.legs[1].scale.y=1;g.userData.legs[1].rotation.x*=.8;neck.rotation.x=-.45*a.sk;neck.rotation.y=.8*Math.sin(t*3.1+a.seed*7)*(Math.sin(t*.9+a.seed)>0?1:.2)
     if(!a.sal&&Math.random()<dt/12)a.sal=1.4
   }else flamingoLife(g,t,dt,mode,a)
   if(a.sal>0){a.sal-=dt;const k=Math.sin(Math.PI*Math.min(1,(1.4-a.sal)/1.4));wl.rotation.z=1.3*k;wr.rotation.z=-1.3*k;wl.rotation.x=wr.rotation.x=-.3*k}else{a.sal=0;if(!(a.pk>0)){wl.rotation.z*=.8;wr.rotation.z*=.8}}
 }
 for(let i=0,k=0;i<60&&k<n;i++){const x=Math.min(...xs)+R()*(Math.max(...xs)-Math.min(...xs)),z=Math.min(...zs)+R()*(Math.max(...zs)-Math.min(...zs));if(!insideBy(x,z,poly,1.2))continue;k++
   roam(()=>flamingoActor(x,ground(x,z),z,R()*6.3),poly,{speed:.4,leg:.705,swing:.3,bob:.01,graze:2.5,space:.6,pause:[3,12],turn:1.2,ground,extra,spot,interrupt:()=>show.on>0&&Math.random()<.02,atGoal:()=>show.on>0?-(.3+Math.random()*1.2):0})}
}
AREA_HOOKS.push([104,268,()=>{const lvl=data.water[4][1];flock(FLAMINGO_LAGOON,10,(x,z)=>Math.max(H(x,z),lvl-.38))}])
AREA_HOOKS.push([-30,104,()=>flock(FLAMINGO_YARD,8,H)])

// Scripps Aviary: the small rainforest birds that were frozen mid-air now really fly. Like the aviary's starlings and
// weavers, each makes short flights between perch spots: a burst of quick wingbeats with brief glides (bounding
// flight), banking into turns, then it lands, folds its wings, looks about for a few seconds and goes again. They stay
// inside the aviary outline and under the netting. Guesses: flight speed, flap rate, perch times, how many fly.
// Shared by static perches and flying actors. A longer bill selects a larger tropical bird.
function aviaryBird(x,y,z,a,body,wing,bill,bl=0,perched=false){
 const toucan=bl>=.4,g=group(scene,x,y,z,a)
 g.scale.setScalar(toucan?2.5:bl>=.2?1.55:1)
 B(g,body,0,0,0,.036,.038,.068,round);B(g,body,0,.028,.05,.027)
 B(g,wing,0,-.009,-.073,.022,.009,.038)
 if(toucan){B(g,'#ecebd8',0,.008,.048,.03,.034,.025)
   B(g,bill,0,.03,.094,.015,.02,.035);B(g,'#282326',0,.028,.123,.012,.015,.011)}
 else L(g,bill||'#e9b24a',[0,.028,.067],[0,.025,.096+bl*.14],.009,cone)
 for(const s of [-1,1]){
   B(g,'#131313',s*.023,.036,.058,.0045)
   if(perched){B(g,wing,s*.027,.004,-.023,.011,.026,.061)
     L(g,'#65523a',[s*.013,-.026,0],[s*.013,-.051,0],.003)}}
 if(perched)L(scene,'#6b513a',[x-.6,y-.05*g.scale.x-.035,z],[x+.6,y-.05*g.scale.x-.035,z],.035)
 else g.userData.legs=[-1,1].map(s=>limb(g,s*.026,.014,0,p=>B(p,wing,s*.082,0,-.013,.09,.01,.037,round).rotation.y=s*.2))
 return g
}
function flitter(g,poly,ceiling){
 const wings=g.userData.legs
 const xs=poly.map(q=>q[0]),zs=poly.map(q=>q[1]),x0=Math.min(...xs),x1=Math.max(...xs),z0=Math.min(...zs),z1=Math.max(...zs)
 const spot=()=>{for(let i=0;i<40;i++){const x=x0+Math.random()*(x1-x0),z=z0+Math.random()*(z1-z0);if(insideBy(x,z,poly,1.5)){const f=H(x,z);return [x,Math.min(ceiling,f+1.2+Math.random()*Math.max(.5,ceiling-f-2)),z]}}return null}
 let from=null,to=null,u=0,len=1,rest=Math.random()*3,roll=0
 return (a,t,dt)=>{
   const p=g.position
   if(rest>0){rest-=dt;wings.forEach((w,i)=>w.rotation.z+=((i?-1:1)*1.25-w.rotation.z)*Math.min(1,dt*8));g.rotation.z*=.9
     g.rotation.x=.1*Math.max(0,Math.sin(t*3+a.seed))
     if(Math.sin(t*1.7+a.seed)>.97)g.rotation.y+=dt*4
     if(rest<=0){to=spot();if(!to){rest=2;return}from=[p.x,p.y,p.z];u=0;len=Math.hypot(to[0]-p.x,to[1]-p.y,to[2]-p.z)}
     return}
   u=Math.min(1,u+dt*4.5/Math.max(1,len));const k=u*u*(3-2*u)
   const nx=from[0]+(to[0]-from[0])*k,nz=from[2]+(to[2]-from[2])*k,ny=from[1]+(to[1]-from[1])*k+Math.sin(Math.PI*u)*Math.min(1.5,len*.15)
   const head=Math.atan2(nx-p.x,nz-p.z),turn=Math.atan2(Math.sin(head-g.rotation.y),Math.cos(head-g.rotation.y))
   if(Math.hypot(nx-p.x,nz-p.z)>.001){g.rotation.y+=turn*Math.min(1,dt*10)}
   roll+=(-turn*3-roll)*Math.min(1,dt*6);g.rotation.z=Math.max(-.6,Math.min(.6,roll))
   g.rotation.x=Math.max(-.5,Math.min(.5,-(ny-p.y)/Math.max(.001,dt)*.08));p.set(nx,ny,nz)
   const flapping=Math.sin(t*2.2+a.seed)>-.3||u<.2||u>.8
   wings.forEach((w,i)=>w.rotation.z=(i?-1:1)*(flapping?.75*Math.sin(t*28+a.seed):-.1))
   if(u>=1)rest=2+Math.random()*6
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
function perchFlier(g,perches,busy,at,face,kind){
 const [wl,wr]=g.userData.legs,head=g.userData.head,big=kind==='condor'||kind==='cal'
 let rest=8+Math.random()*30,sun=0,spread=0,fly=null,u=0,yaw=g.rotation.y
 const wings=(o,flap)=>{spread+=(o-spread)*Math.min(1,flap?1:.05);const f=flap||0
   wl.rotation.z=-.12-spread*1.45+f;wr.rotation.z=.12+spread*1.45-f;wl.scale.y=wr.scale.y=1+spread*(g.userData.extension-1)}
 return (a,t,dt)=>{
   const p=g.position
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
   g.rotation.x+=((u<.85?1.25:.2)-g.rotation.x)*Math.min(1,dt*5)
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
 B(g,c,0,0,-.28,.78,.71,1.3,round);B(g,'#9c7974',0,-.24,-.23,.69,.51,1.12,round)
 B(g,c,0,-.01,.48,.69,.7,.74,round)
 g.userData.legs=[[-.39,.49],[.39,.49],[-.39,-.97],[.39,-.97]].map(([lx,lz])=>limb(g,lx,-.29,lz,p=>{
   B(p,c,0,-.14,0,.25,.39,.27,round);B(p,c,0,-.46,.035,.2,.13,.23,round)
   for(const i of [-1.5,-.5,.5,1.5])B(p,'#61524f',i*.083,-.536,.226-.03*Math.abs(i),.046,.048,.07)}))
 g.userData.tail=limb(g,0,.15,-1.49,p=>L(p,c,[0,0,0],[0,-.33,-.13],.045))
 const head=g.userData.head=limb(g,0,.27,.92,h=>{
   B(h,c,0,0,.28,.55,.46,.59,round);B(h,c,0,0,.9,.54,.275,.45,round)
   for(const e of [-1,1]){
     B(h,c,e*.31,.36,.47,.126,.147,.15,round);B(h,'#1c1a19',e*.366,.414,.584,.045)
     B(h,c,e*.21,.22,1.1,.13,.12,.14,round);B(h,'#3a2f2e',e*.21,.315,1.168,.064,.035,.052)}})
 head.userData.ears=[-1,1].map(e=>limb(head,e*.36,.31,.05,q=>{B(q,c,e*.023,.069,0,.094,.14,.048,round);B(q,pink,e*.03,.09,.035,.058,.084,.022)}))
 head.userData.jaw=limb(head,0,-.185,.31,j=>{B(j,c,0,-.067,.55,.52,.16,.51,round);B(j,pink,0,.055,.55,.445,.051,.445,round)
   for(const e of [-1,1])L(j,'#efe8d8',[e*.36,0,.77],[e*.38,.24,.8],.063,cone)})
 const ring=new T.Mesh(new T.RingGeometry(1.4,1.7,24),new T.MeshBasicMaterial({color:'#ffffff',transparent:true,opacity:0,depthWrite:false}))
 ring.rotation.x=-Math.PI/2;g.add(ring);g.userData.ring=ring
 const puff=new T.Mesh(new T.SphereGeometry(.25,8,6),new T.MeshBasicMaterial({color:'#ffffff',transparent:true,opacity:0,depthWrite:false}))
 puff.position.set(0,.6,2.02);g.add(puff);g.userData.puff=puff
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
 const free=()=>{for(let i=0;i<40;i++){const x=x0+Math.random()*(x1-x0),z=z0+Math.random()*(z1-z0);if(insideBy(x,z,poly,2.2*s))return [x,z]}return null}
 const spot=()=>herd?hippoSpot(g,herd,free):free()
 const top=-.52*s,low=-2.4*s
 let doze=0,breath=0,nextB=0,goal=null,depth=top,up=20+Math.random()*50,under=0,splash=0,flick=0,yawn=0,nextYawn=60+Math.random()*120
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
     if(under<=0){splash=1;flick=1.2;up=45+Math.random()*60}}
   else{up-=dt;nextYawn-=dt
     if(up<=0&&yawn<=0){if(Math.random()<.4){doze=120+Math.random()*120;nextB=40+Math.random()*30;goal=null}else{under=15+Math.random()*20;goal=spot()}}
     if(nextYawn<=0&&yawn<=0&&depth>top-.1){yawn=4;nextYawn=150+Math.random()*150;stir(g.position.x,g.position.z,4)}
     if(Math.random()<dt/6)flick=.5}
   const spd=under>0||want?.6:.12
   if(goal){const dx=goal[0]-p.x,dz=goal[1]-p.z
     if(Math.hypot(dx,dz)<(want?1.6*s:.8))goal=null
     else{const off=wrapA(Math.atan2(dx,dz)-g.rotation.y);g.rotation.y+=Math.max(-.4*dt,Math.min(.4*dt,off))
       const v=spd*dt*Math.max(.2,Math.cos(off)),nx=p.x+Math.sin(g.rotation.y)*v,nz=p.z+Math.cos(g.rotation.y)*v
       if(inside(nx,nz,poly)){p.x=nx;p.z=nz}else goal=null}}
   else if(under<=0&&doze<=0&&!want&&Math.random()<dt/25)goal=spot()
   else if(herd&&herd.watch===g&&under<=0&&doze<=0&&!want&&yawn<=0){const o=herd.list.filter(q=>q!==g);if(o.length===2){const mx=(o[0].position.x+o[1].position.x)/2,mz=(o[0].position.z+o[1].position.z)/2,off=wrapA(Math.atan2(mx-p.x,mz-p.z)-g.rotation.y);g.rotation.y+=Math.max(-.15*dt,Math.min(.15*dt,off))}}
   const dz=doze>0&&!want,want2=under>0?low:dz?(breath>0?top-.42*s:-1.55*s):top
   depth+=(want2-depth)*Math.min(1,dt*(under>0?.6:dz?(breath>0?1.6:.8):.9));g.userData.doze=dz?(breath>0?2:1):0
   p.y=lvl+depth+.03*Math.sin(t*.7+a.seed)+(under>0?.12*Math.abs(Math.sin(t*1.6)):0)
   g.rotation.x=under>0?.05*Math.sin(t*1.6):0
   g.userData.legs.forEach((leg,i)=>leg.rotation.x=goal?.28*Math.sin(t*3)*(i===1||i===2?1:-1):0)
   if(yawn>0){yawn-=dt;const k=Math.sin(Math.PI*Math.min(1,(4-yawn)/4));head.rotation.x=-.75*k;jaw.rotation.x=1.25*k}
   else if(dz&&breath>0){head.rotation.x+=(-.35-head.rotation.x)*Math.min(1,dt*2)}
   else{head.rotation.x*=.9;jaw.rotation.x*=.9}
   if(flick>0){flick-=dt;const f=.7*Math.sin(t*30);el.rotation.z=f;er.rotation.z=-f}else{el.rotation.z*=.8;er.rotation.z*=.8}
   splash=Math.max(0,splash-dt*.5);ring.visible=depth>top-.6;ring.position.y=(lvl-p.y)/s+.03
   const r=1+(1-splash)*1.8+.05*Math.sin(t*2);ring.scale.set(r,r,1);ring.material.opacity=.05+splash*.5
   puff.visible=splash>.4;puff.material.opacity=(splash-.4)*1.2;const ps=1+(1-splash)*4;puff.scale.setScalar(ps);puff.position.y=.6+(1-splash)*1.5
 }
}
AREA_HOOKS.push([-102,400,()=>{const [poly,lvl]=data.water[2]
 const lure={on:false},herd={list:[],names:[]}
 for(const [x,z,a,s,n] of [[-102,399.5,.5,1,'Funani'],[-96,404,-1.2,.97,'Lupe'],[-93,410,2.2,.9,'Amahle']])if(inside(x,z,poly)){const A=actor(()=>hippoActor(x,z,a,s),g=>hippoLife(g,poly,lvl,lure,herd));herd.list.push(A.g);herd.names.push(n);if(n==='Funani')herd.watch=A.g}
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
 const build=bonobo?.73:1
 g.scale.setScalar(s*(bonobo?.81:.675))
 const body=g.userData.body=limb(g,0,0,0,b=>{
   B(b,c,0,.95,.02,.475*build,.525*build,.8,round)
   B(b,c,0,1.1,.43,.59*build,.462*build,.44,round)
   B(b,c,0,.76,-.4,.4*build,.424*build,.395,round)
   if(male)B(b,'#8f8d88',0,1.19,-.15,.443,.303,.635,round)})
 g.userData.head=limb(body,0,1.24,.735,h=>{
   B(h,c,0,.05,.12,.252,.275,.261,round)
   if(male)B(h,c,0,.21,.042,.18,.179,.22,round)
   B(h,face,0,-.025,.322,.194,.2,.105,round)
   B(h,face,0,-.105,.393,.139,.106,.097,round)
   B(h,'#1c191a',0,.006,.418,.087,.048,.053)
   B(h,face,0,.124,.36,.19,.048,.06,round)
   for(const e of [-1,1]){
     B(h,face,e*.241,.04,.099,bonobo?.061:.038,.065,.041)
     B(h,'#110e0e',e*.035,0,.465,.015)
     B(h,'#9b7453',e*.081,.067,.41,.025);B(h,'#100f0f',e*.081,.067,.427,.017)
   }})
 const arm=sx=>limb(body,sx*.436*build,1.18,.55,q=>{
   const elbow=[sx*.067,-.51,-.084]
   L(q,c,[0,0,0],elbow,.155*build);B(q,c,...elbow,.149*build)
   q.userData.forearm=limb(q,...elbow,f=>{
     L(f,c,[0,0,0],[-sx*.067,-.55,.171],.12*build)
     B(f,face,-sx*.067,-.575,.193,.115*build,.095,.144,round)
     for(let i=-1.5;i<=1.5;i++)B(f,face,i*.047*build-sx*.067,-.618,.263,.025*build,.052,.072)
   })
 })
 const leg=sx=>limb(body,sx*.274*build,.72,-.45,q=>{
   B(q,c,0,-.163,.035,.182*build,.28,.199)
   L(q,c,[0,-.15,.057],[0,-.64,-.043],.111*build)
   B(q,face,0,-.66,.066,.12*build,.06,.213,round)
 })
 g.userData.legs=[arm(-1),arm(1),leg(-1),leg(1)]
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
const gorillaSiesta=()=>{const h=habitatClock().hour;return h>=11.5&&h<14.5}
function apeLife(male,naps){
 let sit=0,eat=0,drum=0,nextDrum=90+Math.random()*180
 return (g,t,dt,mode,a)=>{
   const body=g.userData.body,[al,ar,ll,lr]=g.userData.legs,head=g.userData.head
   if(g.userData.baby)babyPlay(g,t,dt,mode,a)
   if(g.userData.babyHead){const bh=g.userData.babyHead;bh.rotation.y=.7*Math.sin(t*.45+a.seed)+.3*Math.sin(t*1.3);bh.rotation.x=.2*Math.sin(t*.3)}
   nextDrum-=dt
   if(male&&mode!=='walk'&&nextDrum<=0&&drum<=0&&!(a.nk>0)){drum=3.2;nextDrum=180+Math.random()*240;stir(g.position.x,g.position.z,5)}
   const want=mode==='walk'?0:1;sit+=(want-sit)*Math.min(1,dt*1.5)
   if(a.slap>0){a.slap-=dt;const f=((1.7-a.slap)%.85)/.85,k=Math.min(1,(1.7-a.slap)*4,a.slap*4),sa=a.sls>0?ar:al
     body.rotation.x=-.75+.35*k;body.position.y=-.1;ll.rotation.x=lr.rotation.x=-1.2;(sa===al?ar:al).rotation.x=.3
     sa.rotation.x=(f<.65?-2.3*Math.sin(Math.PI*.5*f/.65):-2.3+2.75*Math.min(1,(f-.65)/.12))*k;head.rotation.x=.35*k
     if(f>=.77&&!a.sld){a.sld=1;stir(g.position.x,g.position.z,4)}else if(f<.77)a.sld=0;g.userData.slap=1;return}
   g.userData.slap=0
   if(drum>0){drum-=dt;if(drum<=0&&male&&Math.random()<.5){a.slap=1.7;a.sls=Math.random()<.5?1:-1}const k=Math.max(0,Math.min(1,Math.min(3.2-drum,drum)*3))
     // Counter-rotate the feet and keep the hip pivot 72 cm above the soles in rig space.
     const lift=1.25*k
     body.rotation.x=-lift;body.position.y=.72*(1-C(lift))+.45*S(lift);ll.rotation.x=lr.rotation.x=lift
     const beat=Math.sin(t*22)
     for(const side of [-1,1]){
       const arm=side===1?ar:al
       arm.rotation.set(0,0,side*.53*k)
       arm.userData.forearm.rotation.z=-side*(1.62+.23*beat*side)*k
     }
     head.rotation.x=.9*k;return}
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
 const root=g.userData.baby=limb(g.userData.body,0,1.56,-.12,q=>{B(q,c,0,0,0,.2,.16,.28,round);B(q,'#e8e4da',0,.04,-.27,.05,.05,.05,round)
   for(const sx of [-1,1]){L(q,c,[sx*.14,.02,.15],[sx*.36,-.12,.2],.06);L(q,c,[sx*.12,0,-.16],[sx*.3,-.14,-.12],.06)}})
 root.rotation.x=.25;g.userData.babyHead=limb(root,0,.12,.3,h=>{B(h,c,0,0,0,.14,.14,.13,round);B(h,face,0,-.02,.1,.1,.09,.05,round)})}
// Now and then, while its mother sits, the baby climbs down and plays on the ground beside her: tottering about on all
// fours, rolling over, bouncing, never more than an arm's reach away, then climbs back onto her back before she moves on.
// Guesses: how often and how long it plays.
function babyPlay(g,t,dt,mode,a){const u=g.userData,r=u.baby;if(!r)return
 u.bt=(u.bt??60+Math.random()*60)-dt;u.bf=u.bf||0
 const want=mode==='walk'||u.bt>0?0:1;if(u.bt<-45)u.bt=90+Math.random()*120
 u.bf+=(want-u.bf)*Math.min(1,dt*(want?.6:2.5));const f=u.bf,k=f*f*(3-2*f)
 const px=.85+.25*Math.sin(t*.7),gz=.35+.3*Math.sin(t*.43),gy=.17+.08*Math.abs(Math.sin(t*3.1))*(Math.sin(t*.9)>.3?1:0)
 const bx=u.body.rotation.x,dy=gy-u.body.position.y,py=dy*Math.cos(bx)+gz*Math.sin(bx),pz=gz*Math.cos(bx)-dy*Math.sin(bx)
 r.position.set(px*k,1.56+(py-1.56)*k,-.12+(pz+.12)*k);r.rotation.x=.25+.5*k;r.rotation.z=k*(Math.sin(t*.5)>.85?Math.sin(t*4)*1.2:.15*Math.sin(t*2))
 r.rotation.y=k*(.8*Math.sin(t*.3))}
AREA_HOOKS.push([-50,315,()=>{const gorillaFood=scatterFeed(GORILLA_YARD);for(const [x,z,a,s,m] of [[-44,316,2.4,1.05,true],[-40.5,319,1.8,.82,false],[-58,312,1,.8,false],[-62,320,-.5,.84,false],[-48,322,2.8,.55,false]])
 if(inside(x,z,GORILLA_YARD))actor(()=>{const g=apeActor(x,z,a,s,m);if(x===-40.5)babyOnBack(g);return g},g=>{const def=()=>{for(let i=0;i<40;i++){const p=GORILLA_YARD,xs=p.map(q=>q[0]),zs=p.map(q=>q[1]),x=Math.min(...xs)+Math.random()*(Math.max(...xs)-Math.min(...xs)),z=Math.min(...zs)+Math.random()*(Math.max(...zs)-Math.min(...zs));if(insideBy(x,z,p,1))return [x,z]}return null}
   return roamer(g,GORILLA_YARD,{speed:.6,leg:1,swing:.38,bob:.04,pause:[8,25],graze:.2,turn:.9,space:2,extra:apeLife(m,true),rise:g=>g.userData.nap>0?g.userData.nap+2.2:Math.abs(g.userData.body.rotation.z)>.2?2.2:0,spot:gorillaFood.spot(g,def),atGoal:gorillaFood.atGoal,interrupt:gorillaFood.interrupt})})}])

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
   if(c.k>=c.end){u.food[0].visible=false;body.rotation.x=0;body.position.y=0;return false}return true}
 return false}
function climberApe(g,poly,frame){
 const ground=roamer(g,poly,{speed:.7,leg:1,swing:.4,bob:.04,pause:[5,15],graze:.2,turn:1.2,space:1.2,extra:apeLife(false)})
 const sitPose=apeLife(false),body=g.userData.body,[al,ar,ll,lr]=g.userData.legs,s=g.scale.x
 let state='ground',timer=8+Math.random()*30,pole=null,h=0,carry=null,carryN=40+Math.random()*150
 return (a,t,dt)=>{
   const p=g.position
   if(state==='carry'){if(!bonoboCarry(g,dt,t,carry,poly)){state='ground';carry=null;carryN=120+Math.random()*240};return}
   if(state==='ground'){ground(a,t,dt);timer-=dt;carryN-=dt
     if(carryN<=0&&timer>3){for(let i=0;i<12;i++){const an=Math.random()*6.283,L_=3+Math.random()*4,x=p.x+Math.sin(an)*L_,z=p.z+Math.cos(an)*L_;if(insideBy(x,z,poly,1.2)&&Math.hypot(x-frame.x,z-frame.z)>3.5&&Math.hypot((x+p.x)/2-frame.x,(z+p.z)/2-frame.z)>3.5){carry=g.userData.carry={ph:'pick',k:0,to:[x,z],bi:Math.random()<.5};state='carry';break}}
       if(!carry)carryN=20;return}
     if(timer<=0){const [dx,dz]=pick(frame.poles);pole=[frame.x+dx*1.12,frame.z+dz*1.12,Math.atan2(-dx,-dz)];state='go'}
     return}
   if(state==='go'){const dx=pole[0]-p.x,dz=pole[1]-p.z,d=Math.hypot(dx,dz)
     const off=wrapA(Math.atan2(dx,dz)-g.rotation.y);g.rotation.y+=Math.max(-1.5*dt,Math.min(1.5*dt,off))
     if(d<.15){state='up';h=0;g.rotation.y=pole[2];return}
     const v=Math.min(d,.7*dt*Math.max(.2,Math.cos(off)));p.x+=Math.sin(g.rotation.y)*v;p.z+=Math.cos(g.rotation.y)*v;p.y=H(p.x,p.z)
     const ph=t*4.4;body.rotation.x*=.9;[al,ar,ll,lr].forEach((l,i)=>l.rotation.x=.4*Math.sin(ph+((i===0||i===3)?0:Math.PI)));return}
   if(state==='up'||state==='down'){const top=frame.y+3.08-H(pole[0],pole[1]);h+=(state==='up'?1:-1)*.45*dt
     body.rotation.x+=(-1.45-body.rotation.x)*Math.min(1,dt*4);const ph=h/.35*Math.PI
     al.rotation.x=-2.7+.45*Math.sin(ph);ar.rotation.x=-2.7-.45*Math.sin(ph);ll.rotation.x=lr.rotation.x=.9+.35*Math.sin(ph+1)
     p.set(pole[0],H(pole[0],pole[1])+Math.max(0,h)-.3*s,pole[1])
     if(state==='up'&&h>=top){state='top';timer=12+Math.random()*30;const c=Math.atan2(frame.x-pole[0],frame.z-pole[1])
       p.set(pole[0]+Math.sin(c)*1.1,frame.y+3.08,pole[1]+Math.cos(c)*1.1);g.rotation.y=c+Math.PI*(Math.random()-.5)}
     if(state==='down'&&h<=0){state='ground';timer=30+Math.random()*60;p.y=H(p.x,p.z);body.rotation.x=0}
     return}
   if(state==='top'){sitPose(g,t,dt,'look',a);g.userData.head.rotation.y=.8*Math.sin(t*.4+a.seed);timer-=dt
     if(timer<=0){state='down';h=frame.y+3.08-H(pole[0],pole[1]);g.rotation.y=pole[2]}}
 }
}
AREA_HOOKS.push([-60,354,()=>{const fx=-66,fz=356.5,frame={x:fx,z:fz,y:H(fx,fz),poles:[[-2.5,-2],[2.5,-2],[2.5,2],[-2.5,2]]}
 for(const [x,z,a] of [[-56,358,1.2],[-52.5,356,-.8],[-71,352,3],[-60,360,2],[-73,350,.4]])if(inside(x,z,BONOBO_YARD))actor(()=>apeActor(x,z,a,.62,false,true),g=>climberApe(g,BONOBO_YARD,frame))}])

// The big cats: Elephant Odyssey's lions and jaguar and the Sumatran tiger on Tiger Trail. They move as real cats do: an
// unhurried walk with head low, patrolling along the edge of the habitat, then lying down for long spells, head up and
// watching, the tail tip twitching. Lions rest most of the day, so they lie longest. Once in a while one gives a huge
// yawn, head back and jaws wide. Guesses: walk speeds, rest lengths, how often they yawn, the patrol routes.
let catSpot
function catActor(x,z,a,kind,s){
 catSpot??=new T.IcosahedronGeometry(1)
 const tig=kind==='tiger',ch=kind==='cheetah',c=kind==='fishing'?'#8a8272':tig?'#df7b2a':kind==='jaguar'||kind==='leopard'?'#d9a64a':kind==='snow'?'#d8d6cf':ch?'#e0b867':'#c99a5a',cream='#efe0c4',dk='#2b2420',h=.62
 const g=group(scene,x,H(x,z),z,a);// Keep the joint pivots shared, fit each species' shoulder and head-to-rump lengths independently.
 const snow=kind==='snow',fish=kind==='fishing',rosettes=kind==='jaguar'||kind==='leopard'||snow
 g.scale.set(s,s*(snow?.78:fish?.85:tig?.9:1),s*(snow?.84:ch?.9:kind==='cougar'?.94:kind==='female'?.85:1))
 const body=g.userData.body=limb(g,0,0,0,b=>{
   const w=ch?.222:.30,ry=ch?.245:.30
   B(b,c,0,h,0,w,ry,.75,round);B(b,cream,0,h-ry*.6,0,w*.68,ry*.47,.55,round)
   B(b,c,0,h+.11,.53,w*.73,.20,.26,round)
   if(kind==='male')B(b,'#7a4f2a',0,h+.2,.58,.36,.4,.3,round)
   // Track both flanks of the ellipsoid. The spot layout stays fixed on reload.
   if(tig||rosettes||fish||ch)for(const e of [-1,1]){
     const skin=(u,v)=>[e*w*Math.sqrt(1-u*u-v*v),h+ry*v,.75*u]
     if(tig)for(let k=-3;k<=3;k++){
       const u=k*.195+.022*Math.sin(k*2+e),v=k%2?-.16:-.58
       L(b,dk,skin(u,.72),skin(u+.053,.37),.027);L(b,dk,skin(u+.053,.37),skin(u-.04,v),.029,cone)
     }else for(let j=-2;j<=2;j++)for(let k=-4;k<=4;k++){
       const u=k*.174+.033*(j%2)+.05*Math.sin(9*k+2*j+e),v=j*.28+.088*Math.sin(4*k+5*j+e)
       if(u*u+v*v>.85)continue
       const [x,y,z]=skin(u,v),r=(rosettes?.042:.023)*(1+.22*Math.cos(4*k+3*j))
       B(b,dk,x,y,z,.016,r,r*.92,catSpot)
       if(rosettes)B(b,c,x+e*.013,y,z,.011,r*.53,r*.49,catSpot)
     }
   }})
 const head=g.userData.head=limb(body,0,h+.22,.72,hd=>{B(hd,c,0,0,0,.2,.19,.22,round);B(hd,cream,0,-.03,.16,.11,.07,.1,round);B(hd,dk,0,.02,.25,.04)
   for(const e of [-1,1]){B(hd,c,e*.13,.15,-.02,.06,.06,.03,round);B(hd,dk,e*.08,.06,.19,.025)}
   if(kind==='male')B(hd,'#7a4f2a',0,.02,-.1,.34,.36,.2,round)
   if(tig||rosettes||ch)for(const e of [-1,1]){
     B(hd,dk,e*.148,.163,-.035,.047,.046,.026)
     for(let i=0;i<3;i++)B(hd,dk,e*.191,.043-i*.038,-.066+.03*i,.015,.015,tig?.059:.019)
   }
   if(ch)for(const e of [-1,1])L(hd,dk,[e*.08,.04,.18],[e*.07,-.07,.24],.012)})
 head.userData.jaw=limb(head,0,-.07,.08,j=>{B(j,cream,0,-.03,.1,.1,.05,.12,round);B(j,'#b05a5a',0,.01,.08,.07,.02,.09)})
 g.userData.legs=[[-.17,.48],[.17,.48],[-.17,-.48],[.17,-.48]].map(([lx,lz])=>limb(body,lx*(ch?.76:1),h,lz,l=>{
   const hind=lz<0,knee=[0,-.27,hind?.08:-.035],ankle=[0,-.46,hind?-.08:0]
   B(l,c,...knee,.071);B(l,c,...ankle,.052)
   B(l,c,0,-.075,0,ch?.085:.115,.225,hind?.157:.12,round)
   L(l,c,[0,0,0],knee,.074);L(l,c,knee,ankle,.056);L(l,c,ankle,[0,-h+.045,0],.047)
   B(l,cream,0,-h+.05,.041,.071,.05,.102,round)}))
 if(kind==='snow'){const tw=g.userData.tail=limb(body,0,h,-.72,()=>{});let par=tw;const seg=g.userData.tailSeg=[]
   for(let i=0;i<5;i++){const r=.078-i*.004,sg=limb(par,0,0,i?-.23:0,q=>{L(q,c,[0,0,0],[0,0,-.25],r);B(q,c,0,0,-.23,r,r,r,round);if(i>1)B(q,'#4a4440',0,r*.55,-.12,r*.8,r*.5,.05,round);if(i===4)B(q,'#3b3632',0,0,-.25,r*1.05,r*1.05,.07,round)});seg.push(sg);par=sg}
   return g}
 g.userData.tail=limb(body,0,h,-.72,t=>{L(t,c,[0,0,0],[0,-.35,-.35],.04);L(t,c,[0,-.35,-.35],[0,-.4,fish?-.62:-.75],.035)
   if(tig||ch||rosettes)for(let i=1;i<=3;i++)B(t,dk,0,-.35-.0125*i,-.35-.1*i,.041,.041,.032)
   B(t,dk,0,-.4,fish?-.63:-.76,.045,.045,.058,round)})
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
 const p=g.position,up=p.y-H(p.x,p.z)>.5,walk=[-.8,.3,.3,.3,.3],lie=up?[-1.45,.05,.05,.1,.15]:[-.95,.95,0,0,0],yw=up?[0,0,0,0,0]:[0,.75,.65,.6,.5]
 S.forEach((q,i)=>{q.rotation.x=walk[i]*(1-l)+lie[i]*l;q.rotation.y=yw[i]*l+(i===4?tw*l+.15*Math.sin(t*1.3+a.seed)*(1-l):0)+(up&&i===1?.2*Math.sin(t*.8+a.seed)*l:0)})}
function catLife(){
 let lie=0,yawn=0,nextYawn=40+Math.random()*120
 return (g,t,dt,mode,a)=>{
   const body=g.userData.body,legs=g.userData.legs,head=g.userData.head,jaw=head.userData.jaw,tail=g.userData.tail
   if(mode==='rise'){a.rs=(a.rs||0)+dt;const k=a.rs,up=Math.min(1,k/.6),st=Math.max(0,Math.min(1,(k-.6)/.5,(2.8-k)/.5)),y=Math.max(0,Math.sin(Math.PI*Math.min(1,Math.max(0,(k-.9)/1.4))))
     lie=1-up;body.position.y=-.3*lie-.2*st;body.rotation.x=.32*st;legs.forEach((l,i)=>l.rotation.x=i<2?-1.45*lie-1*st:-1.35*lie+.15*st)
     head.rotation.x=.25*st-.5*y;jaw.rotation.x=.8*y;tail.rotation.x=.15*st;tail.rotation.y=0;return}
   if(a.rs){a.rs=0;body.rotation.x=0}
   lie+=((mode==='walk'?0:1)-lie)*Math.min(1,dt*(mode==='walk'?3:.8))
   body.position.y=-.3*lie
   if(lie>.02){legs.forEach((l,i)=>l.rotation.x=l.rotation.x*(1-lie)+(i<2?-1.45:-1.35)*lie)
     tail.rotation.y=(.4+.25*Math.sin(t*2.3+a.seed))*lie;tail.rotation.x=.1*lie}
   else{tail.rotation.y=.15*Math.sin(t*1.1+a.seed);tail.rotation.x=0}
   a.chx=(a.chx||0)+((mode==='walk'?.25:-.1)-(a.chx||0))*Math.min(1,dt*2);head.rotation.x=a.chx
   nextYawn-=dt
   if(lie>.9&&nextYawn<=0&&yawn<=0&&!(a.gr>0)){yawn=3;nextYawn=90+Math.random()*180}
   if(yawn>0){yawn-=dt;const k=Math.sin(Math.PI*(3-yawn)/3);head.rotation.x=-.6*k;jaw.rotation.x=.9*k}else jaw.rotation.x*=.9
   if(lie>.9&&yawn<=0&&!(a.gr>0)&&Math.random()<dt/35)a.gr=7
   if(g.userData.tailSeg)snowTail(g,t,a)
   if(a.gr>0&&mode!=='walk'){a.gr-=dt;const k=Math.max(0,Math.min(1,(7-a.gr)/.8,a.gr/.8)),lk=Math.max(0,Math.sin(t*9))
     legs[1].rotation.x=-1.45-.6*k;head.rotation.x=a.chx*(1-k)+(.35+.12*lk)*k;head.rotation.y=head.rotation.y*(1-k)+.3*k;jaw.rotation.x=.15*k*lk}
   else a.gr=0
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
function roarLife(){const life=catLife();let roar=0,next=60+Math.random()*120
 return (g,t,dt,mode,a)=>{life(g,t,dt,mode,a);next-=dt;if(mode!=='walk'&&next<=0&&roar<=0){roar=14;next=200+Math.random()*200;stir(g.position.x,g.position.z,12)}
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
function bigCats(list,poly,o){const out=[];for(const [x,z,a,kind,s] of list)if(inside(x,z,poly)){const ex0=o.roar&&kind==='male'?roarLife():o.extra||catLife(),op={leg:.62,swing:.38,bob:.02,turn:1.4,space:2,spot:edgeSpots(poly,1.6),rise:catRise,...o,extra:o.mark?lionMark(ex0):ex0}
   out.push(actor(()=>catActor(x,z,a,kind,s),g=>{const br=roamer(g,poly,op);return o.wrap?o.wrap(g,br,kind):br}))}return out}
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
   actor(()=>catActor(mom.g.position.x+1+k,mom.g.position.z+1,0,'female',.42),g=>{const base=follower(g,mom.g,{stride:.45,speed:1.6,swing:.5,off:[k?1:-1,-1.2],state:st,extra:catLife()})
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
     if(me.cool<=0&&Math.random()<dt/20){const o=L.find(q=>q!==me&&!q.gr&&q.held<=0&&q.g.userData.body.position.y<-.2&&Math.hypot(q.g.position.x-g.position.x,q.g.position.z-g.position.z)<14)
       if(o&&insideBy(o.g.position.x+Math.sin(o.g.rotation.y)*1.6,o.g.position.z+Math.cos(o.g.rotation.y)*1.6,LION_YARD,.4)){const of=[Math.sin(o.g.rotation.y),Math.cos(o.g.rotation.y)],sc=g.scale.x,ok=sd=>insideBy(o.g.position.x+of[1]*sd*.85*sc,o.g.position.z-of[0]*sd*.85*sc,LION_YARD,.5)&&insideBy(o.g.position.x+of[1]*sd*.8*sc-of[0]*.7*sc,o.g.position.z-of[0]*sd*.8*sc-of[1]*.7*sc,LION_YARD,.5)
         let side=Math.random()<.5?1:-1;if(!ok(side))side=-side;if(ok(side)){me.gr={o,ph:'go',k:0,side};o.held=1}else me.cool=30}else me.cool=20}}}
}
AREA_HOOKS.push([-200,172,()=>{const pride=bigCats([[-198,175,2.2,'male',1.3],[-202.5,170,.9,'female',1.1],[-197,181.5,-2.4,'female',1.1]],LION_YARD,{speed:.9,pause:[40,120],roar:true,mark:true,wrap:lionGreet()});if(pride[1])lionCubs(pride[1])}])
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
 const u=g.userData,k=m.k+=dt,s=g.scale.x,[tx,tz,tr]=m.tree,R1=tr+.9*s,R2=tr+.62*s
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
 bigCats([[14.5,383,-1.9,'tiger',1.35]],TIGER_YARD,{speed:1.1,pause:[15,45],spot:()=>{const r=Math.random();sip=null;tree=null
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
     rollN-=dt;if(rollN<=0&&mode==='look'&&!sip&&g.userData.body.position.y<-.27&&Math.hypot(g.position.x-pool[0],g.position.z-pool[1])>3){roll={k:0,dur:6+Math.random()*4,side:Math.random()<.5?1:-1};rollN=60;return}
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
function busRiders(g){const shirts=['#d9534f','#f0c05a','#5b8bd0','#f4f1ea','#6aa36f','#2f3640','#e58bb5','#8e6bbf'],skins=['#f1c9a5','#c68e63','#8d5a3b','#e8b48f'],hairs=['#2a211b','#5a3b22','#c9a86a','#111','#9a9a9a']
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
 for(const side of [-1,1])for(let i=-5;i<=5;i++)for(const [y,fill] of [[1.08,.5],[2.64,.75]])if(R()<fill)person(side*.76+(R()-.5)*.1,y+.27,i*.85+.2)
 person(.6,1.35,4.2,'#e9e6dc');const gy=2.64+.27;Q(g,'#3f6b45',0,gy+.62,4.4,.4,.62,.26);B(g,'#e0b48f',0,gy+1.08,4.4,.11,.13,.11,round);B(g,'#4a5a3a',0,gy+1.18,4.4,.16,.05,.16,round)}
function makeBuses(){
 for(const [ri,start] of [[0,.15],[1,.6]]){
   const r=BUS_ROADS[ri],seg=[0];for(let j=1;j<r.length;j++)seg.push(seg[j-1]+Math.hypot(r[j][0]-r[j-1][0],r[j][1]-r[j-1][1]))
   const len=seg.at(-1),at=d=>{let j=1;while(j<r.length-1&&seg[j]<d)j++;const f=(d-seg[j-1])/(seg[j]-seg[j-1]||1),[x,z]=r[j-1],[u,v]=r[j];return [x+(u-x)*f,z+(v-z)*f]}
   const [x,z]=at(len*start),a=actor(()=>{const g=group(scene,x,H(x,z),z,0);g.rotation.order='YXZ';tourBus(x,z,0,g);busRiders(g);return g},g=>busDriver(g,at,len,len*start))
   a.always=true;a.far=220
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
 const body=g.userData.body=limb(g,0,.45,-.45,b=>{
   if(polar){mammalContour(b,c,[[-.22,.23,0,0],[-.18,.23,.165,.187],[-.09,.222,.28,.33],[.055,.221,.349,.412],
     [.24,.219,.375,.455],[.46,.235,.368,.481],[.69,.251,.341,.469],[.85,.271,.305,.41],
     [1,.283,.258,.319],[1.16,.279,.21,.237],[1.34,.271,.182,.188],[1.43,.27,0,0]],true);return}
   B(b,c,0,.15,.45,.38,.38,.68,round);B(b,c,0,.33,.35,.34,.3,.3,round)
   if(!andean&&!sun)B(b,c,0,.42,.85,.3,.22,.28,round)
   if(sun)B(b,'#d9a84a',0,.2,1.06,.2,.1,.05,round)
   B(b,c,0,.27,1.07,.24,.22,.24,round)})
 g.userData.head=limb(body,0,.27,polar?1.37:1.25,h=>{B(h,c,0,.02,.05,.24,.22,.24,round);B(h,muz,0,-.04,.25,.12,.1,.12,round);B(h,'#141210',0,-.02,.36,.05,.04,.03,round)
   if(andean)for(const sx of [-1,1])B(h,muz,sx*.11,.08,.245,.075,.057,.031,round)
   for(const sx of [-1,1]){B(h,c,sx*.16,.22,0,.07,.07,.05,round);B(h,'#141210',sx*.098,.08,.27,.026)}})
 const front=[-1,1].map(sx=>limb(body,sx*.22,.05,.87,l=>{L(l,c,[0,0,0],[0,-.47,0],.12);B(l,c,0,-.06,0,.155,.225,.172,round);B(l,c,0,-.44,.05,.13,.06,.18,round)}))
 const back=[-1,1].map(sx=>limb(g,sx*.22,.5,-.42,l=>{L(l,c,[0,0,0],[0,-.47,0],.13);B(l,c,0,-.06,0,.155,.225,.172,round);B(l,c,0,-.44,.05,.13,.06,.2,round)}))
 g.userData.legs=[front[0],front[1],back[0],back[1]]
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
function pandaSupport(part,pitch){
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
 const c=Math.cos(pitch),s=Math.sin(pitch);let d=0
 for(const pt of part.userData.profile)d=Math.max(d,s*pt[1]-c*pt[0])
 return d
}
function pandaFeet(u,walk){
 const b=u.body
 u.legs.forEach((leg,i)=>{
   const x=leg.rotation.x,last=leg.userData.last??x
   leg.userData.last=x
   const lift=walk&&x<last?.05*Math.max(0,1-(x/.35)**2):0
   if(i>=2)leg.position.y=pandaSupport(leg,x)+lift
   else if(Math.abs(b.rotation.x)<.32){
     const y=pandaSupport(leg,x+b.rotation.x)+lift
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
     body.position.y=Math.max(.45-.253*sit,pandaSupport(body,body.rotation.x))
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
   pandaFeet(u,mode==='walk')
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
   rc.set(E,dv.normalize());rc.far=d-.3;if(rc.intersectObjects(scene.children,true).some(h=>h.object.isMesh&&!h.object.isInstancedMesh&&!(h.object.material&&h.object.material.transparent)))continue;c.push([x,z,n.d])}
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
 pandaFeet(u,false)
 if(M.k>=M.dur){u.mark=null;u.marking=0;body.rotation.z=0}return true}
// The OpenStreetMap outline also takes in a corner on the far side of the visitor path; the pandas keep to the main yard.
AREA_HOOKS.push([-135,284,()=>{const yard=data.edge[29].filter(([x,z])=>!(x<-142&&z>296)),free=(x,z)=>insideBy(x,z,yard,2)&&nearest(x,z).d>3.5,xs=yard.map(q=>q[0]),zs=yard.map(q=>q[1])
 const rnd=()=>{for(let i=0;i<50;i++){const x=Math.min(...xs)+Math.random()*(Math.max(...xs)-Math.min(...xs)),z=Math.min(...zs)+Math.random()*(Math.max(...zs)-Math.min(...zs));if(free(x,z))return [x,z]}return null}
 const piles=pandaPiles(yard,free),trees=(data.trees||[]).filter(([x,z,h])=>h>3&&insideBy(x,z,yard,1.5)&&!(typeof goneTree==='function'&&goneTree([x,z])))
 const spotFor=g=>()=>{const u=g.userData;if(u.pq&&u.pt++<15)return u.pq;u.pq=null;for(const p of piles)if(p.by===g)p.by=null;const p=piles.find(q=>!q.by);if(p&&Math.random()<.6){for(let i=0;i<8;i++){const a=Math.random()*6.3,x=p.x+Math.sin(a)*.95,z=p.z+Math.cos(a)*.95
     const P=g.position,ok=insideBy(x,z,yard,1.2)&&[.2,.4,.6,.8].every(f=>insideBy(P.x+(x-P.x)*f,P.z+(z-P.z)*f,yard,.5));if(ok){p.by=g;const q=[x,z];q.pile=p;u.pq=q;u.pt=1;return q}}}return rnd()}
 const atPile=(at,g)=>{if(!at||!at.pile)return 0;g.userData.pq=null;g.userData.face=Math.atan2(at.pile.x-g.position.x,at.pile.z-g.position.z);return 40+Math.random()*50}
 for(const [x,z,a] of [[-138,284,1.4],[-140,290,-.4]]){let st=[x,z];if(!free(x,z))st=rnd()||st
   actor(()=>pandaActor(st[0],st[1],a),g=>{const life=pandaLife(),sp=spotFor(g)
     return roamer(g,yard,{speed:.45,leg:.45,swing:.35,bob:0,gait:'pace',pause:[25,70],graze:.001,turn:.9,space:2.5,
       spot:()=>{const u=g.userData;u.mark=null;if(trees.length&&!u.pq&&Math.random()<.12){const [tx,tz,h]=trees[Math.floor(Math.random()*trees.length)],tr=Math.min(.39,h*.018),an=Math.random()*6.3,d=tr+.5*g.scale.x+.9,X=tx+Math.sin(an)*d,Z=tz+Math.cos(an)*d
           if(insideBy(X,Z,yard,1.2)){u.mark={tx,tz,tr,away:an,k:0};return [X,Z]}}return sp()},
       atGoal:(at,g)=>{const M=g.userData.mark;if(M&&!M.dur){M.dur=8+Math.random()*4;return -(M.dur+.3)}return atPile(at,g)},rise:downRise,
       extra:(g,t,dt,mode,a)=>{if(pandaMark(g,t,dt,mode))return;life(g,t,dt,mode,a)}})})}}])
// Polar Bear Plunge: the polar bear that stood frozen on the rocks now walks the tundra shore beside the pool (one more
// bear stays in the water): the long pigeon-toed shuffle with the head swinging low, sniffing about, now and then rising
// on its hind legs to look around, and lying down to rest. Guesses: the land area (OSM habitat outline minus the pool),
// its routes, rest times.
AREA_HOOKS.push([-337,339,()=>{const yard=data.edge[0],[pool]=data.water[5],xs=yard.map(q=>q[0]),zs=yard.map(q=>q[1])
 const land=(x,z)=>insideBy(x,z,yard,1.5)&&![[0,0],[1.5,0],[-1.5,0],[0,1.5],[0,-1.5]].some(([u,v])=>inside(x+u,z+v,pool))&&nearest(x,z).d>3
 let at=[-337.1,339.4]
 const spot=()=>{for(let i=0;i<60;i++){const x=Math.min(...xs)+Math.random()*(Math.max(...xs)-Math.min(...xs)),z=Math.min(...zs)+Math.random()*(Math.max(...zs)-Math.min(...zs));if(!land(x,z))continue
   let ok=true;for(let k=1;k<10&&ok;k++){const f=k/10;ok=!inside(at[0]+(x-at[0])*f,at[1]+(z-at[1])*f,pool)};if(ok){at=[x,z];return at}}return null}
 if(!land(...at)){const p=spot();if(p)at=p}
 roam(()=>bearActor(at[0],at[1],1.2,false,false,true),yard,{speed:.8,leg:.6,swing:.4,bob:.03,gait:'pace',pause:[10,30],graze:.45,turn:1,space:2.5,spot,rise:bearRise,extra:bearLife(null)})}])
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
function bearRoam(andean,bears=[]){
 const pool=andean?null:[100,103],mont=!andean&&bears.length===2
 const yard=andean?ANDEAN_YARD:GRIZZLY_YARD
 const xs=yard.map(q=>q[0]),zs=yard.map(q=>q[1]),st=andean?null:{rub:null},tr=andean?[]:data.trees.filter(([x,z,h])=>h>4&&inside(x,z,yard))
 const spot=()=>{if(st)st.rub=null;if(tr.length&&Math.random()<.12){const [x,z,h]=pick(tr),a=Math.random()*6.3,X=x+1.35*Math.sin(a),Z=z+1.35*Math.cos(a);if(insideBy(X,Z,yard,1.2)&&!(pool&&Math.hypot(X-pool[0],(Z-pool[1])/.7)<4.5)){st.rub=[x,z,Math.min(.39,h*.018)];return [X,Z]}}
   if(pool&&Math.random()<(mont?.45:.3))for(let i=0;i<12;i++){const x=pool[0]+(Math.random()-.5)*4,z=pool[1]+(Math.random()-.5)*3;if(grizzlyWet(x,z))return [x,z]}
   for(let i=0;i<40;i++){const x=Math.min(...xs)+Math.random()*(Math.max(...xs)-Math.min(...xs)),z=Math.min(...zs)+Math.random()*(Math.max(...zs)-Math.min(...zs));if(insideBy(x,z,yard,1.5))return [x,z]}return null}
 const life=bearLife(pool,st)
 return {speed:andean?.7:.9,leg:.5,swing:.4,bob:.03,gait:'pace',pause:[6,20],graze:.45,turn:1,space:2.5,spot,
   rise:g=>{const P=g.userData.pl,Q=g.userData.hp;if(g.userData.soakLeft>0&&!P&&!Q)return g.userData.soakLeft+.5;return P?(P.lead&&P.go>0?P.go:Math.max(.3,P.dur-P.k))+.5:Q&&!(g.userData.bed>0)?Math.max(1,Q.go)+2:bearRise(g)},
   extra:andean?life:(g,t,dt,mode,a)=>{const u=g.userData;if(mont&&!u.montana){u.montana=1;g.scale.setScalar(g.scale.x*1.05)}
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
 let rear=0,up=0,sink=0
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
   else if(mode==='look'&&!a.blie&&rear===0&&up<=0&&Math.random()<dt/12&&sink<.1)rear=3+Math.random()*3
   if(rear>0){rear-=dt;if(rear<=0){rear=0;up=-1}}
   up+=((rear>0?1:0)-Math.max(0,up))*Math.min(1,dt*2.5);if(up<0)up=Math.min(0,up+dt)
   const k=Math.max(0,up);body.rotation.x=-1.2*k
   fl.rotation.x=fl.rotation.x*(1-k)+1.1*k;fr.rotation.x=fr.rotation.x*(1-k)+.9*k
   if(k>.05){head.rotation.x=.8*k-.25*Math.max(0,Math.sin(t*1.7));head.rotation.y=.5*Math.sin(t*.8+a.seed)}
   else if(mode==='graze'){head.rotation.x=.55+.1*Math.sin(t*5);fl.rotation.x=-.5*Math.max(0,Math.sin(t*3.2))}
   const inPool=pool&&grizzlyWet(p.x,p.z)?1:0
   sink+=(inPool*(U.montana&&mode!=='walk'?.65:.55)-sink)*Math.min(1,dt*1.5);const f=sink/.55;p.y=pool?(1-f)*H(p.x,p.z)+f*(H(pool[0],pool[1])+.08-.55*g.scale.x):H(p.x,p.z)
   if(a.bl>0){const l=a.bl*a.bl*(3-2*a.bl),[,,bl,br]=g.userData.legs;body.position.y=.45-.32*l;fl.rotation.x=-1.4*l;fr.rotation.x=-1.4*l;bl.rotation.x=br.rotation.x=1.4*l;bl.position.y=br.position.y=.5-.34*l;head.rotation.x=.35*l+.03*Math.sin(t*.4)*l;head.rotation.y*=1-.05*l}
   else if(body.position.y!==.45){body.position.y=.45;g.userData.legs[2].position.y=g.userData.legs[3].position.y=.5}
   if(st){const T=st.rub;if(mode==='walk')a.rbd=0
     if(T&&mode==='look'&&!a.rbd&&a.bl<.05&&Math.hypot(p.x-T[0],p.z-T[1])<1.7){a.rbd=1;a.rb=a.rT=8+Math.random()*6;rear=0}
     if(a.rb>0){a.rb=mode==='look'?a.rb-dt:0;a.blie=false;const kk=Math.max(0,Math.min(1,(a.rT-a.rb)/1.2,a.rb/1.2)),r=kk*kk*(3-2*kk),f=Math.min(1,dt*1.5),ax=p.x-T[0],az=p.z-T[1],ad=Math.hypot(ax,az)||1,want=T[2]+.55*g.scale.x
       p.x+=(T[0]+ax/ad*want-p.x)*f*r;p.z+=(T[1]+az/ad*want-p.z)*f*r;g.rotation.y+=wrapA(Math.atan2(ax,az)-g.rotation.y)*f
       const sh=Math.sin(t*6.5);body.rotation.x=body.rotation.x*(1-r)-1.32*r;body.rotation.z=.13*sh*r;fl.rotation.x=fl.rotation.x*(1-r)+.75*r;fr.rotation.x=fr.rotation.x*(1-r)+.65*r
       head.rotation.x=head.rotation.x*(1-r)-.35*r;head.rotation.y=head.rotation.y*(1-r)-.1*sh*r;p.y=H(p.x,p.z)+.05*Math.abs(Math.sin(t*3.25))*r}
     else if(a.rb===0||a.rb<0){a.rb=null;body.rotation.z=0}}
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
function koalaActor(x,y,z,a){
 const fur='#8d8a86',pale='#e9e4dc',nose='#1e1b1a',g=group(scene,x,y,z,a);g.scale.setScalar(.86)
 const body=g.userData.body=limb(g,0,0,0,b=>{B(b,fur,0,.18,0,.26,.3,.24);B(b,pale,0,.14,.15,.17,.2,.08)})
 g.userData.head=limb(body,0,.45,.06,h=>{B(h,fur,0,.07,0,.2,.18,.18)
   for(const s of [-1,1]){B(h,fur,s*.19,.17,-.02,.11,.11,.05);B(h,pale,s*.19,.17,.01,.075,.075,.03);B(h,nose,s*.075,.1,.16,.025)}
   B(h,nose,0,.04,.17,.055,.075,.05)})
 g.userData.arms=[-1,1].map(s=>limb(body,s*.18,.3,.08,l=>L(l,fur,[0,0,0],[-s*.1,-.12,.22],.07)))
 g.userData.feet=[-1,1].map(s=>limb(body,s*.15,.02,.05,l=>L(l,fur,[0,0,0],[-s*.07,-.1,.22],.08)))
 if(!koalaJoeyMade){koalaJoeyMade=true
   const jb=limb(body,.22,.3,-.1,j=>{B(j,fur,0,0,0,.14,.15,.12);for(const s of [-1,1])L(j,fur,[s*.1,.06,.05],[s*.16,-.02,.14],.04)})
   g.userData.joey=limb(jb,.05,.2,.04,h=>{B(h,fur,0,0,0,.11,.1,.1);for(const s of [-1,1]){B(h,fur,s*.1,.07,-.01,.06,.06,.03);B(h,pale,s*.1,.07,.005,.04,.04,.02)}B(h,nose,0,-.02,.1,.03,.04,.03)})}
 return g
}
// A koala joey, about a year old and too big for the pouch, rides clinging to its mother's back, as koala young do for
// months: dozing with its head down while she sleeps, and peeking over her shoulder, looking about, while she is awake.
// Guesses: its size, which koala has it.
let koalaJoeyMade=false
function joeyLife(g,t,dt,asleep){const j=g.userData.joey;if(!j)return
 if(asleep){j.rotation.x+=(.6-j.rotation.x)*Math.min(1,dt);j.rotation.y*=.98}
 else{j.rotation.x+=(-.15-j.rotation.x)*Math.min(1,dt*2);j.rotation.y=.9*Math.sin(t*.27)+.25*Math.sin(t*1.1)}}
// Now and then an awake koala changes trees, as they do mostly at dusk: it backs down the trunk rump-first, crosses the
// ground in a slow bounding walk (forelegs together, then hind legs together) and climbs the next free tree into its fork.
// Guesses: how often (rare), ground speed (about 1 m/s), climb timing.
// A male koala scent-marks at the foot of a tree. SDZWA koala fact sheet (Physical Characteristics / Behavior, updated
// 2026-01-14): males have a "large sternal gland on chest" and "use sternal gland on chest to leave chemical signals,
// mostly at the base of trees" (Tobey et al. 2009), "males at least 4 years old", "most frequent during breeding
// season". So when the male crosses the ground to a new tree, about two times in three he first stands up against the
// foot of the trunk and rubs his chest up and down on the bark for a few seconds before climbing. Estimates: which koala
// is the male (the first one without a joey), how often, the rub's length (~4 s) and motion.
let koalaMaleMade=false
// Sleeping posture by temperature (SDZWA fact sheet "Koala", Behavior & Ecology, read 2026-12-18: "Posture changes help
// with body temperature regulations (Lee & Martin 1988) Hot day - limbs extended, dangle on either side of tree; Cold, wet
// windy day - arms folded against chest, legs drawn against belly"). There is no weather here, so the zoo clock and
// season stand in for it: on warm afternoons (May to October, 11:00-16:00) a sleeping koala lets its arms and legs hang
// down either side of the branch; on cool winter mornings and evenings (November to April, before 10:00 or from 16:00) it
// sleeps with arms folded in against its chest and feet drawn up; otherwise it keeps its usual pose. Estimates: the hours
// and months, the angles.
function koalaTemp(){const {month:m,hour:h}=habitatClock();if(m>=4&&m<=9&&h>=11&&h<16)return 1;if((m>=10||m<=3)&&(h<10||h>=16))return -1;return 0}
function koalaLife(g,tree,trees){
 const male=g.userData.male=!g.userData.joey&&!koalaMaleMade&&(koalaMaleMade=true)
 const body=g.userData.body,head=g.userData.head,[al,ar]=g.userData.arms,[fl,fr]=g.userData.feet
 let fork=tree.fork,up=tree.up,state=Math.random()<.35?'awake':'sleep',left=state==='sleep'?20+Math.random()*80:8+Math.random()*15,act='look',actLeft=4,u=0,dir=0,mv=null
 const climbPose=(t,s)=>{const c=Math.sin(t*s);al.rotation.x=-1.1+.5*c;ar.rotation.x=-1.1-.5*c;fl.rotation.x=-.4-.3*c;fr.rotation.x=-.4+.3*c;body.rotation.x=-.5;head.rotation.x=-.1}
 const face=(x,z)=>{g.rotation.y=Math.atan2(x-g.position.x,z-g.position.z)}
 return (a,t,dt)=>{
   left-=dt
   if(mv){const p=g.position;mv.k+=dt
     if(mv.ph==='down'){const f=Math.min(1,mv.k/5);p.set(fork[0],fork[1]+(mv.gy-fork[1])*f,fork[2]);face(tree.x,tree.z);climbPose(t,-2.2)
       if(f>=1){tree.busy=false;mv.ph='walk';mv.k=0}}
     else if(mv.ph==='walk'){const n=mv.to,tx=n.fork[0],tz=n.fork[2],dx=tx-p.x,dz=tz-p.z,d=Math.hypot(dx,dz);face(tx,tz)
       const ph=t*2.4*Math.PI*2,v=Math.min(d,1*dt);if(d>1e-4){p.x+=dx/d*v;p.z+=dz/d*v}p.y=H(p.x,p.z)+.06*Math.abs(Math.sin(ph/2))
       body.rotation.x=1.15;head.rotation.x=-1;al.rotation.x=ar.rotation.x=-.9+.6*Math.sin(ph);fl.rotation.x=fr.rotation.x=-.3-.6*Math.sin(ph)
       if(d<.05){tree=n;fork=n.fork;up=n.up;mv.ph=male&&Math.random()<.67?'mark':'up';mv.k=0;mv.gy=p.y}}
     else if(mv.ph==='mark'){face(tree.x,tree.z);const r=Math.sin(mv.k*4.2);p.set(fork[0],mv.gy+.12+.07*r,fork[2]);body.rotation.x=-1.05;head.rotation.x=-.35;al.rotation.x=-1.6+.15*r;ar.rotation.x=-1.6-.15*r;fl.rotation.x=fr.rotation.x=.2
       if(mv.k>4){mv.ph='up';mv.k=0}}
     else{const f=Math.min(1,mv.k/6);p.set(fork[0],mv.gy+(fork[1]-mv.gy)*f,fork[2]);face(tree.x,tree.z);climbPose(t,2.2)
       if(f>=1){mv=null;body.rotation.x=0;head.rotation.x=0;g.rotation.y=a.seed;act='look';actLeft=4;left=Math.max(left,10)}}
     return}
   if(dir){u=Math.max(0,Math.min(1,u+dir*dt/7));const k=u*u*(3-2*u),p=g.position
     p.set(fork[0]+(up[0]-fork[0])*k,fork[1]+(up[1]-fork[1])*k,fork[2]+(up[2]-fork[2])*k)
     const c=Math.sin(t*2.2);al.rotation.x=-1.1+.5*c;ar.rotation.x=-1.1-.5*c;fl.rotation.x=-.4-.3*c;fr.rotation.x=-.4+.3*c;body.rotation.x=-.5;head.rotation.x=-.1
     if(u<=0||u>=1){dir=0;body.rotation.x=0}
     return}
   joeyLife(g,t,dt,state==='sleep')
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
     if(act==='climb'){dir=1;return}if(act==='down'){dir=-1;return}}
   if(act==='look'){head.rotation.x+=(-.05-head.rotation.x)*Math.min(1,dt*2);head.rotation.y=.7*Math.sin(t*.35+a.seed)}
   if(act==='eat'){head.rotation.x=-.35+.05*Math.sin(t*9);al.rotation.x+=(-2.2-al.rotation.x)*Math.min(1,dt*2);head.rotation.y*=.95}else al.rotation.x*=.95
   if(act==='scratch'){fr.rotation.x=-1.2+.45*Math.sin(t*16);head.rotation.x=.2}else fr.rotation.x*=.9
   if(left<=0&&u===0){state='sleep';left=40+Math.random()*90}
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
     const ground=roamer(g,poly,{speed:.9,leg:.62,swing:.38,bob:.02,turn:1.4,space:2,pause:[20,60],extra:catLife()}),body=g.userData.body,legs=g.userData.legs,head=g.userData.head,tail=g.userData.tail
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
function leapingCats(poly,shelf,kind,o={}){
 const [sx,sy,sz]=shelf,c=poly.slice(0,-1).reduce((r,q,_,A)=>[r[0]+q[0]/A.length,r[1]+q[1]/A.length],[0,0])
const route=o.route||[[sx,sy,sz]]
 let bx=sx,bz=sz;if(o.base)[bx,bz]=o.base;else for(let k=0;k<12;k++){const a=k/12*6.283,x=sx+Math.cos(a)*1.8,z=sz+Math.sin(a)*1.8;if(insideBy(x,z,poly,.8)){bx=x;bz=z;break}}
 const shared={on:null},s=kind==='snow'?.85:.85
 for(const up of [true,false]){
   const st=!up&&o.spot&&o.spot(),x0=up?sx:st?st[0]:c[0],z0=up?sz:st?st[1]:c[1];if(!up&&!inside(x0,z0,poly))continue
   const hold={},a=actor(()=>catActor(x0,z0,Math.random()*6.3,kind,s),g=>{
     const sp=o.spot||edgeSpots(poly,1.4),gl=catLife();let mk=null
     const ground=roamer(g,poly,{speed:.8,leg:.62,swing:.38,bob:.02,turn:1.4,space:2,pause:[10,30],
       spot:()=>{mk=null;if(o.tree&&Math.random()<.14){const [x,z,tr]=o.tree,an=(o.treeAn||0)+(Math.random()-.5)*1.2,d=tr+.9*g.scale.x,X=x+Math.sin(an)*d,Z=z+Math.cos(an)*d;if(insideBy(X,Z,poly,.6)){mk={tree:o.tree,an,k:0};return [X,Z]}}return sp()},
       atGoal:()=>mk?(mk.scr=Math.random()<.6,mk.side=Math.random()<.5?1:-1,mk.end=mk.scr?9.5+Math.random()*1.5:5.2,mk.end+.3):0,
       extra:(g,t,dt,mode,a)=>{g.userData.mark=mk;if(mk&&mk.end&&mode!=='walk'){if(!tigerMark(g,dt,t,mk))mk=null;return}gl(g,t,dt,mode,a)}}),life=catLife()
     const body=g.userData.body,legs=g.userData.legs
     let mode=up?'rest':'ground',left=up?30+Math.random()*60:20+Math.random()*40,u=0,from=null,to=null,step=0,path=null
     if(up){g.position.y=sy;shared.on=hold}
     const jump=(A,Bp,dur)=>{from=A;to=Bp;u=0;hold.dur=dur;mode='air'}
     return (a,t,dt)=>{
       const p=g.position;left-=dt
       if(mode==='ground'){ground(a,t,dt);if(left<=0&&!shared.on&&!(mk&&mk.end)){shared.on=hold;mode='go'}else if(left<=0)left=20;return}
       if(mode==='go'){const dx=bx-p.x,dz=bz-p.z,d=Math.hypot(dx,dz),off=wrapA(Math.atan2(dx,dz)-g.rotation.y);g.rotation.y+=Math.max(-2*dt,Math.min(2*dt,off))
         if(d<.2){path=route;step=0;g.rotation.y=Math.atan2(path[0][0]-p.x,path[0][2]-p.z);mode='crouch';left=.8;return}
         const v=Math.min(d,.8*dt);p.x+=Math.sin(g.rotation.y)*v;p.z+=Math.cos(g.rotation.y)*v;p.y=H(p.x,p.z)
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
       if(f.eat>0&&f.by&&Math.hypot(f.by.position.x-f.x,f.by.position.z-f.z)<((o.face||.45)+1.2)*f.by.scale.x){f.eat-=dt;const k=Math.max(.05,f.eat/f.t0);f.m.scale.setScalar(Math.min(1,k*1.5));if(f.eat<=0){f.m.removeFromParent();food.pieces.splice(i,1)}}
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
function sunBears(plat,inH){
 const [px,py,pz,poleX]=plat,poly=[[-57,144],[-21,144],[-21,166],[-57,166],[-57,144]],pole=[poleX-.35,pz],base=H(...pole)
 const shared={on:false}
 const starts=[];for(let i=0;i<200&&starts.length<2;i++){const x=-56+Math.random()*34,z=145+Math.random()*20;if(inH(x,z))starts.push([x,z])}
 for(const [x,z] of starts){
   const hold={},a=actor(()=>bearActor(x,z,Math.random()*6.3,false,true),g=>{
     const o=bearRoam(true);o.spot=null;delete o.spot;o.speed=.6;o.pause=[5,15];{const ex=o.extra;o.extra=(g,t,dt,mode,a)=>{if(ex)ex(g,t,dt,mode,a);sunBearForage(g,t,dt,mode,a)}}
     const ground=roamer(g,poly,o),body=g.userData.body,[fl,fr,bl,br]=g.userData.legs,head=g.userData.head
     let mode='ground',left=20+Math.random()*40,h=0
     return (a,t,dt)=>{
       const p=g.position;left-=dt
       if(mode==='ground'){ground(a,t,dt);if(left<=0){if(!shared.on){shared.on=true;mode='go'}else left=20}return}
       if(mode==='go'){const dx=pole[0]-p.x,dz=pole[1]-p.z,d=Math.hypot(dx,dz),off=wrapA(Math.atan2(dx,dz)-g.rotation.y);g.rotation.y+=Math.max(-1.5*dt,Math.min(1.5*dt,off))
         if(d<.15){mode='up';h=0;g.rotation.y=Math.PI/2;return}
         const v=Math.min(d,.6*dt);p.x+=Math.sin(g.rotation.y)*v;p.z+=Math.cos(g.rotation.y)*v;p.y=H(p.x,p.z)
         const ph=t*4.5;[fl,fr,bl,br].forEach((l,i)=>l.rotation.x=.4*Math.sin(ph+((i===0||i===1)?0:Math.PI)+(i%2)*.4));return}
       if(mode==='up'||mode==='down'){const top=py-base-.1;h+=(mode==='up'?1:-1)*.35*dt
         body.rotation.x+=(-1.4-body.rotation.x)*Math.min(1,dt*4);const ph=h/.3*Math.PI
         fl.rotation.x=1.6+.5*Math.sin(ph);fr.rotation.x=1.6-.5*Math.sin(ph);bl.rotation.x=br.rotation.x=.5+.3*Math.sin(ph+1)
         p.set(pole[0],base+Math.max(0,h)-.2,pole[1])
         if(mode==='up'&&h>=top){mode='top';left=30+Math.random()*60;p.set(px,py,pz);body.rotation.x=0;g.rotation.y=Math.random()*6.3}
         if(mode==='down'&&h<=0){mode='ground';left=40+Math.random()*60;shared.on=false;body.rotation.x=0;p.y=base}
         return}
       if(mode==='top'){body.position.y+=(.27-body.position.y)*Math.min(1,dt*2);fl.rotation.x=-1.3;fr.rotation.x=-1.3;bl.rotation.x=-1.2;br.rotation.x=.4+.1*Math.sin(t*.8)
         head.rotation.y=.8*Math.sin(t*.3+a.seed);head.rotation.x=.1
         if(left<=0){body.position.y=.45;mode='down';h=py-base-.1;g.rotation.y=Math.PI/2;p.set(pole[0],py-.2,pole[1])}}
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
function monkeyLeg(p,c,len,front){
 const knee=[0,-len*.5,(front?-.14:.18)*len],w=len*(front?.1:.13)
 B(p,c,0,-len*.195,knee[2]*.4,w*1.42,len*.36,w*1.55)
 L(p,c,[0,0,0],knee,w);B(p,c,...knee,w*1.06)
 L(p,c,knee,[0,-len*.91,.01],w*.74)
 B(p,'#43342f',0,-len*.92,.03,w*.86,len*.08,len*.175)
 for(let i=-1;i<=1;i++)B(p,'#362925',i*w*.46,-len*.955,.03+len*.142,w*.23,len*.045,len*.095)
}
function macaqueActor(x,z,a,k='#1d1b1a',face='#b9b4aa',tl=.42){
 const g=group(scene,x,H(x,z),z,a)
 const body=g.userData.body=limb(g,0,.3,-.12,b=>B(b,k,0,.03,.15,.13,.15,.32,round))
 g.userData.head=limb(body,0,.1,.33,h=>{B(h,face,0,0,0,.128,.125,.095,round);B(h,k,0,0,.07,.08,.08,.06,round)
   B(h,'#403631',0,-.034,.12,.044,.035,.044)
   for(const sign of [-1,1]){B(h,'#71564b',sign*.11,.006,.046,.025,.037,.018);B(h,'#bc8b58',sign*.032,.019,.123,.012);B(h,'#131110',sign*.032,.019,.131,.008)}})
 const front=[-1,1].map(s=>limb(body,s*.07,0,.26,p=>monkeyLeg(p,k,.3,true)))
 const back=[-1,1].map(s=>limb(g,s*.07,.3,-.12,p=>monkeyLeg(p,k,.3,false)))
 g.userData.legs=[front[0],front[1],back[0],back[1]]
 g.userData.tail=limb(body,0,.03,-.02,p=>{const bend=[0,.065,-.53*tl],tip=[0,-.23*tl,-tl]
   L(p,k,[0,0,0],bend,.029);B(p,k,...bend,.029);L(p,k,bend,tip,.019)
   if(tl===.42)B(p,'#3a3532',...tip,.042,.047,.063,round)})
 return g
}
// Grooming each other (San Diego Zoo Animals & Plants "Monkey", read 2026-12-17: "To keep family bonds, monkeys engage in
// daily mutual grooming"; "Monkeys express affection and make peace with others by grooming each other"). Now and then on
// the ground one monkey goes to a resting troop-mate, sits close behind it and picks through the fur of its back and
// shoulders with both hands in turn, head bent to look; the other sits still with its head lowered. After 20-40 s they
// part. Estimates: how often (each monkey tries every 1-3 minutes), how long, the poses; no turn-taking.
function monkeyGroomPair(m,t,dt){const g=m.g,G=m.gr,o=G.o.g,p=g.position,body=g.userData.body,head=g.userData.head,[fl,fr,bl,br]=g.userData.legs,e=Math.min(1,dt*3)
 if(G.lead){const q=o.position,bk=o.rotation.y,tx=q.x-Math.sin(bk)*.42,tz=q.z-Math.cos(bk)*.42,dx=tx-p.x,dz=tz-p.z,d=Math.hypot(dx,dz)
   if(!G.on){g.rotation.y+=wrapA(Math.atan2(dx,dz)-g.rotation.y)*Math.min(1,dt*6);const v=Math.min(d,.7*dt);if(d>1e-3){p.x+=dx/d*v;p.z+=dz/d*v}p.y=H(p.x,p.z)
     const ph=t*8;fl.rotation.x=fr.rotation.x=.5*Math.sin(ph);bl.rotation.x=br.rotation.x=-.5*Math.sin(ph);if(d<.03||(G.go-=dt)<0)G.on=1;return}
   g.rotation.y+=wrapA(bk-g.rotation.y)*Math.min(1,dt*4)}
 if(!G.on)return
 G.k+=dt;G.w=Math.min(1,(G.w||0)+dt*1.5);p.y=H(p.x,p.z)-.2*G.w;body.rotation.x+=((G.lead?-.85:-.75)-body.rotation.x)*e;bl.rotation.x+=(-1.3-bl.rotation.x)*e;br.rotation.x=bl.rotation.x
 if(G.lead){const c=Math.sin(t*5);fl.rotation.x+=(-.7+.3*c-fl.rotation.x)*e;fr.rotation.x+=(-.7-.3*c-fr.rotation.x)*e;head.rotation.x+=(.55-head.rotation.x)*e;head.rotation.y=.25*Math.sin(t*.7);g.userData.grooming=1}
 else{fl.rotation.x+=(.75-fl.rotation.x)*e;fr.rotation.x=fl.rotation.x;head.rotation.x+=(.6-head.rotation.x)*e;head.rotation.y*=.95;g.userData.groomed=1}
 g.userData.tail.rotation.x=-.6
 if(G.k>=G.dur){for(const x of [m,G.o]){x.gr=null;const u=x.g.userData;u.grooming=u.groomed=0;u.body.rotation.x=0;x.g.position.y=H(x.g.position.x,x.g.position.z);u.head.rotation.x=0;u.legs.forEach(l=>l.rotation.x=0)}}}
function macaqueTroop(plats,inH,o={}){
 const poly=o.poly||[[-57,144],[-21,144],[-21,166],[-57,166],[-57,144]],busy=new Set(),troop=[]
 const look=(g,t,dt,mode,a)=>{g.userData.gm=mode;g.userData.tail.rotation.x=.25*Math.sin(t*1.3+a.seed);if(mode!=='walk')g.userData.head.rotation.y=.7*Math.sin(t*.6+a.seed)}
 const xs=poly.map(q=>q[0]),zs=poly.map(q=>q[1]),x0=Math.min(...xs),z0=Math.min(...zs),dx0=Math.max(...xs)-x0,dz0=Math.max(...zs)-z0
 const starts=[];for(let i=0;i<300&&starts.length<(o.n||3);i++){const x=x0+Math.random()*dx0,z=z0+Math.random()*dz0;if(inH(x,z))starts.push([x,z])}
 for(const [x,z] of starts)actor(()=>(o.build||macaqueActor)(x,z,Math.random()*6.3),g=>{
   const ground=roamer(g,poly,{speed:.7,leg:.3,swing:.5,bob:.02,turn:2.5,pause:[3,9],space:.8,extra:look,spot:o.spot})
   const body=g.userData.body,head=g.userData.head,[fl,fr,bl,br]=g.userData.legs
   let mode='ground',left=10+Math.random()*30,h=0,pl=null,base=0
   const me={g,gr:null,gn:15+Math.random()*30,get mode(){return mode}};troop.push(me)
   return (a,t,dt)=>{
     const p=g.position;left-=dt
     if(me.gr){monkeyGroomPair(me,t,dt);if(me.gr&&!me.gr.lead&&!me.gr.on&&me.gr.o.gr!==me.gr.mate)me.gr=null;return}
     if(mode==='ground'&&(me.gn-=dt)<=0){me.gn=8+Math.random()*12
       const f=troop.filter(q=>q!==me&&!q.gr&&q.mode==='ground'&&q.g.userData.gm&&q.g.position.distanceTo(p)<12)[0]
       if(f){me.gn=60+Math.random()*120;const dur=20+Math.random()*20,A={lead:1,o:f,on:0,k:0,dur,go:15},Bq={lead:0,o:me,on:0,k:0,dur,mate:A};A.mate=Bq;me.gr=A;f.gr=Bq
         Object.defineProperty(Bq,'on',{get:()=>A.on});return}}
     if(mode==='ground'){ground(a,t,dt);if(left<=0){pl=plats.find(q=>!busy.has(q))||null;if(pl){busy.add(pl);mode='go'}else left=15}return}
     const pole=[pl[3]-.18,pl[4]??pl[2]]
     if(mode==='go'){const dx=pole[0]-p.x,dz=pole[1]-p.z,d=Math.hypot(dx,dz),off=wrapA(Math.atan2(dx,dz)-g.rotation.y);g.rotation.y+=Math.max(-4*dt,Math.min(4*dt,off))
       if(d<.1){mode='up';h=0;base=H(...pole);g.rotation.y=Math.PI/2;return}
       const v=Math.min(d,1.6*dt);p.x+=Math.sin(g.rotation.y)*v;p.z+=Math.cos(g.rotation.y)*v;p.y=H(p.x,p.z)
       const ph=t*11;fl.rotation.x=fr.rotation.x=.6*Math.sin(ph);bl.rotation.x=br.rotation.x=-.6*Math.sin(ph);body.position.y=.3+.03*Math.abs(Math.sin(ph));look(g,t,dt,'walk',a);return}
     if(mode==='up'||mode==='down'){const top=pl[1]-base-.05;h+=(mode==='up'?1.1:-.9)*dt
       body.rotation.x+=(-1.45-body.rotation.x)*Math.min(1,dt*6);const ph=h/.18*Math.PI
       fl.rotation.x=2.6+.5*Math.sin(ph);fr.rotation.x=2.6-.5*Math.sin(ph);bl.rotation.x=.9+.4*Math.sin(ph+1);br.rotation.x=.9-.4*Math.sin(ph+1)
       p.set(pole[0],base+Math.max(0,h)-.15,pole[1])
       if(mode==='up'&&h>=top){mode='top';left=15+Math.random()*30;p.set(pl[0],pl[1],pl[2]);g.rotation.y=Math.random()*6.3}
       if(mode==='down'&&h<=0){mode='ground';left=20+Math.random()*40;busy.delete(pl);body.rotation.x=0;[fl,fr,bl,br].forEach(l=>l.rotation.x=0);p.y=base}
       return}
     if(mode==='top'){body.rotation.x+=(-.9-body.rotation.x)*Math.min(1,dt*3);bl.rotation.x=br.rotation.x=-1.3
       const groom=Math.sin(t*.4+a.seed)>.3;fl.rotation.x=groom?1.6+.3*Math.sin(t*6):.9;fr.rotation.x=.9
       head.rotation.y=groom?.2:.8*Math.sin(t*.5+a.seed);head.rotation.x=groom?.6:0;g.userData.tail.rotation.x=-.6
       if(left<=0){head.rotation.x=0;mode='down';h=pl[1]-base-.05;g.rotation.y=Math.PI/2;p.set(pole[0],pl[1]-.2,pole[1])}}
   }
 })
}

// The meerkat mob (Wild Woods): one sentry stands bolt upright on the rock mound, propped on its tail, head turning in quick
// little jerks to scan, while the rest forage in short scurrying dashes, stop to dig with fast front paws, and now and then
// pop up on their hind legs for a look. Sentries take turns. Every few minutes something overhead startles them and the
// whole mob stands up together staring at the sky before going back to digging. Guesses: dash speed, turn lengths, and how
// often the mob stands up.
// Mutual grooming (San Diego Zoo meerkat page: they "spend much of their time grooming and playing together to keep the
// family as a tight unit"; SDZWA story "Social Science", Lacy-Jean Pearson, 2025-03-17: "sunning, foraging, grooming"):
// every minute or two two foragers pair off; one sits half up with its head tipped aside while the other trots over,
// rises against its shoulder with both forepaws on it and nibbles through the fur of its neck for several seconds.
// Estimates: how often, how long, the poses.
function meerkatActor(x,z,a){
 const g=group(scene,x,H(x,z),z,a),c='#b89a6e',d='#6e5a40';g.scale.setScalar(.61)
 const body=g.userData.body=limb(g,0,.06,-.08,b=>{B(b,c,0,0,.1,.06,.06,.18,round);for(let i=-2;i<=2;i++)B(b,d,0,.011,.1+.045*i,.057-.002*i*i,.051-.002*i*i,.008)})
 g.userData.head=limb(body,0,.02,.26,h=>{B(h,c,0,.02,.03,.045,.045,.06,round);B(h,d,0,.015,.09,.018,.018,.025,round);for(const k of [-1,1]){B(h,'#453529',k*.031,.032,.067,.017,.019,.012,round);B(h,'#201a14',k*.03,.036,.078,.008);B(h,d,k*.04,.045,.018,.013,.015,.008)}})
 const front=[-1,1].map(k=>limb(body,k*.035,0,.2,p=>L(p,d,[0,0,0],[0,-.06,0],.014)))
 const back=[-1,1].map(k=>limb(g,k*.04,.06,-.06,p=>L(p,d,[0,0,0],[0,-.06,0],.016)))
 g.userData.legs=[front[0],front[1],back[0],back[1]]
 g.userData.tail=limb(g,0,.05,-.12,p=>L(p,d,[0,0,0],[0,-.02,-.285],.02,cone))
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
function meerkatMob(starts,mound){
 const mob={sentry:null,alarm:150+Math.random()*150,up:0,list:[],gn:30+Math.random()*40},[mx,my,mz]=mound
 const ground=(x,z)=>Math.hypot(x-mx,z-mz)<1.1?my:H(x,z)
 starts.forEach(([x0,z0],i)=>{
   const hold={}
   const a=actor(()=>meerkatActor(x0,z0,Math.random()*6.3),g=>{
     const body=g.userData.body,head=g.userData.head,[fl,fr,bl,br]=g.userData.legs,tail=g.userData.tail
     let mode='pause',left=Math.random()*3,goal=null,look=0,lookT=0,upright=false,dig=false,duty=0
     if(i===0){mob.sentry=hold;g.position.set(mx,my,mz);mode='sentry';duty=30+Math.random()*30}
     const me={g,gr:null,free:()=>(mode==='pause'||mode==='dash')&&mob.sentry!==hold};mob.list.push(me)
     const stand=(on,dt)=>{body.rotation.x+=((on?-1.45:0)-body.rotation.x)*Math.min(1,dt*10);tail.rotation.x+=((on?-.1:0)-tail.rotation.x)*Math.min(1,dt*8)
       if(on){fl.rotation.x=fr.rotation.x=1.2;bl.rotation.x=br.rotation.x=-.2}}
     const jerkLook=(t,dt)=>{lookT-=dt;if(lookT<=0){look=(Math.random()-.5)*2.6;lookT=.4+Math.random()*1.1}head.rotation.y+=(look-head.rotation.y)*Math.min(1,dt*18);head.rotation.x=-body.rotation.x}
     return (aa,t,dt)=>{
       const p=g.position;left-=dt
       if(mob.up>0){stand(true,dt);head.rotation.x=-body.rotation.x-.15;head.rotation.y*=.9;return}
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
         for(let k=0;k<12;k++){const an=Math.random()*6.3,r=.5+Math.random()*2.5,x=p.x+Math.cos(an)*r,z=p.z+Math.sin(an)*r;if(insideBy(x,z,MEERKAT_YARD,.5)){goal=[x,z];mode='dash';break}}
         left=1}
     }
   })
   if(i===0)a.brainLead=true,a.brain=(f=>(aa,t,dt)=>{mob.alarm-=dt;if(mob.alarm<=0){mob.up=3+Math.random()*3;mob.alarm=180+Math.random()*240}
     mob.gn-=dt;if(mob.gn<=0&&mob.up<=0){mob.gn=60+Math.random()*80;const f=mob.list.filter(m=>!m.gr&&m.free());let best=null,bd=3
       for(const A of f)for(const B of f)if(A!==B){const d=A.g.position.distanceTo(B.g.position);if(d<bd){bd=d;best=[A,B]}}
       if(best){const [A,B]=best,side=Math.random()<.5?1:-1;A.gr={role:'g',o:B,side,k:0,end:8+Math.random()*8,walk:0};B.gr={role:'p',o:A,side}}}if(mob.up>0)mob.up-=dt;f(aa,t,dt)})(a.brain)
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
function lemurActor(x,y,z,a,kind){
 const sif=kind==='sifaka',col=sif?'#efece4':'#a5a19a',face=sif?'#2b2622':'#f2efe8',g=group(scene,x,y,z,a)
 if(!sif)g.scale.setScalar(.72)
 const body=g.userData.body=limb(g,0,.24,-.1,b=>{B(b,col,0,.04,.12,.14,.18,.3,round);if(sif)B(b,'#8a4a2a',0,.02,.16,.15,.14,.14,round)})
 g.userData.head=limb(body,0,.1,.3,h=>{B(h,face,0,0,0,.1,.1,.1,round);B(h,'#2b2622',0,-.018,.098,.042,.031,.046,round)
   for(const k of [-1,1]){
     B(h,col,k*.083,.038,0,.036,.048,.026)
     B(h,'#231e19',k*.039,.02,.081,.038,.041,.019)
     B(h,'#e0a020',k*.039,.02,.099,.015,.015,.01);B(h,'#171412',k*.039,.02,.108,.008)
   }})
 const front=[-1,1].map(k=>limb(body,k*.07,0,.24,p=>L(p,col,[0,0,0],[0,-.24,0],.03)))
 const back=[-1,1].map(k=>limb(g,k*.07,.24,-.08,p=>L(p,col,[0,0,0],[0,-.24,0],.035)))
 g.userData.legs=[front[0],front[1],back[0],back[1]]
 g.userData.tail=limb(g,0,.26,-.16,p=>{if(sif)L(p,col,[0,0,0],[0,-.55,-.15],.04)
   else{
     const point=t=>[0,.744*t,-.07-.28*S(t*2)]
     for(let k=0;k<25;k++)L(p,k%2?'#f2efe8':'#1f1d1c',point(k/25),point((k+1)/25),.031-.008*k/25)
   }})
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
function lemurTroop(perches,ground,free){
 const busy=new Set(),box=[[-74,-20],[-44,-20],[-44,6],[-74,6],[-74,-20]]
 const sitUp=(g,on,dt,arms)=>{const u=g.userData,[fl,fr,bl,br]=u.legs;u.body.rotation.x+=((on?-1.35:0)-u.body.rotation.x)*Math.min(1,dt*5)
   if(on){bl.rotation.x=br.rotation.x=-1.2;fl.rotation.z=arms?-1.1:0;fr.rotation.z=arms?1.1:0;fl.rotation.x=fr.rotation.x=arms?0:.9}else{fl.rotation.z=fr.rotation.z=0}}
 const hud={on:0,next:40+Math.random()*80,at:null,gs:[],seen:null}
 const seenSpots=()=>{const out=[],rc=new T.Raycaster(),E=new T.Vector3(),O=new T.Vector3()
   for(let k=0;k<40&&out.length<4;k++){const x=-71+Math.random()*13,z=-12+Math.random()*13;if(!free(x,z))continue;const n=nearest(x,z);if(!n||n.d<2.5||n.d>8)continue
     E.set(n.X,n.Y+1.6,n.Z);O.set(x,H(x,z)+.35,z);const L=E.distanceTo(O);rc.set(E,O.clone().sub(E).normalize());rc.far=L-.5
     if(!rc.intersectObjects(scene.children,true).some(h=>!(h.object.material&&h.object.material.transparent)&&!hud.gs.some(q=>{let o=h.object;while(o){if(o===q)return true;o=o.parent}return false})))out.push([x,z])}return out}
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
 perches.forEach((p0,k)=>{if(k>=6||k===1||k===3)return;const kind=k<4?'ring':'sifaka';busy.add(p0)
   actor(()=>lemurActor(p0[0],p0[1],p0[2],Math.random()*6.3,kind),g=>{
     const u=g.userData;let at=p0,mode='sit',left=25+Math.random()*50,from=null,to=null,uu=0,dur=1,hops=null,hi=0,side=0
     return (a,t,dt)=>{
       const p=g.position;left-=dt
       if(mode==='sit'&&kind==='sifaka'){if((a.sk=(a.sk||0)-dt)<=0){a.sk=4;a.sun=sifakaSun()}
         a.sb=Math.max(0,Math.min(1,(a.sb||0)+(a.sun!=null?dt/2:-dt/1.5)))
         if(a.sb>0){sitUp(g,true,dt,true);const [fl,fr]=u.legs,k=a.sb*a.sb*(3-2*a.sb);fl.rotation.x=fr.rotation.x=-2*k;fl.rotation.z=-1.1+.35*k;fr.rotation.z=-fl.rotation.z;u.head.rotation.x=-.45*k;u.tail.rotation.x=.2
           if(a.sun!=null){g.rotation.y+=wrapA(a.sun-g.rotation.y)*Math.min(1,dt*.8);u.head.rotation.y*=.97;left=Math.max(left,8);return}}}
       if(mode==='sit'){sitUp(g,true,dt,false);u.tail.rotation.x=kind==='ring'?.9:.2;u.head.rotation.y=.8*Math.sin(t*.4+a.seed)
         if(left<=0&&kind==='sifaka'&&Math.random()<.45){const far=perches.filter(q=>!busy.has(q)&&q!==at&&Math.hypot(q[0]-at[0],q[2]-at[2])>4&&Math.hypot(q[0]-at[0],q[2]-at[2])<30)
           if(far.length){to=far[Math.floor(Math.random()*far.length)];busy.add(to);busy.delete(at);const sx=p.x,sz=p.z,d=Math.hypot(to[0]-sx,to[2]-sz),n=Math.max(2,Math.round(d/1.3));hops=[]
             for(let i=1;i<n;i++){const f=i/n,x=sx+(to[0]-sx)*f,z=sz+(to[2]-sz)*f;hops.push([x,H(x,z),z])}hops.push(to);hi=0;from=[p.x,p.y,p.z];uu=0;side=Math.atan2(to[0]-sx,to[2]-sz)+Math.PI/2;mode='dance';return}}
         if(left<=0){const opts=perches.filter(q=>!busy.has(q)&&Math.hypot(q[0]-at[0],q[2]-at[2])<10);if(opts.length){to=opts[Math.floor(Math.random()*opts.length)];busy.add(to);mode='crouch';left=.6;g.rotation.y=Math.atan2(to[0]-p.x,to[2]-p.z)}else left=20}
         return}
       if(mode==='crouch'){sitUp(g,false,dt*3);u.body.position.y=.24-.08*Math.min(1,(.6-left)*3);if(left<=0){busy.delete(at);from=[p.x,p.y,p.z];uu=0;const d=Math.hypot(to[0]-p.x,to[2]-p.z);dur=.5+d*.07;mode='air'}return}
       if(mode==='dance'){const tg=hops[hi],last=hi===hops.length-1,first=hi===0,d=Math.hypot(tg[0]-from[0],tg[2]-from[2]),du=last?.5+d*.07:first?.55:.42
         uu=Math.min(1,uu+dt/du);const arc=last?.6+d*.15:first?.25:.38
         p.set(from[0]+(tg[0]-from[0])*uu,from[1]+(tg[1]-from[1])*uu+Math.sin(Math.PI*uu)*arc,from[2]+(tg[2]-from[2])*uu)
         if(last){g.rotation.y=side-Math.PI/2;u.body.position.y=.24;u.body.rotation.x=-1.2;u.legs.forEach((l,i)=>l.rotation.x=i<2?.3:1.1)}
         else{g.rotation.y=side;sitUp(g,true,dt*4,true);const [fl,fr,bl,br]=u.legs,s2=Math.sin(Math.PI*uu);bl.rotation.x=br.rotation.x=-1.2+.7*s2;fl.rotation.z=-1.25-.2*s2;fr.rotation.z=1.25+.2*s2;u.head.rotation.y=-1.2}
         if(uu>=1){from=[p.x,p.y,p.z];uu=0;hi++;if(hi>=hops.length){at=to;mode='sit';left=40+Math.random()*60;u.head.rotation.y=0}}
         return}
       if(mode==='air'){uu=Math.min(1,uu+dt/dur);const d=Math.hypot(to[0]-from[0],to[2]-from[2])
         p.set(from[0]+(to[0]-from[0])*uu,from[1]+(to[1]-from[1])*uu+Math.sin(Math.PI*uu)*(.6+d*.15),from[2]+(to[2]-from[2])*uu)
         u.body.position.y=.24;u.body.rotation.x=kind==='sifaka'?-1.2:-.3*Math.cos(Math.PI*uu);u.legs.forEach((l,i)=>l.rotation.x=i<2?(kind==='sifaka'?.3:-1):1.1);u.tail.rotation.x=.1
         if(uu>=1){at=to;mode='sit';left=30+Math.random()*60}}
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
 const g=group(scene,x,y,z,a),gel=kind==='gelada',male=kind==='male',c=gel?'#7a5a3c':male?'#b8b4aa':'#8f7f64',face=gel?'#3a2a22':'#d99a8a'
 const body=g.userData.body=limb(g,0,.4,-.2,b=>{B(b,c,0,0,.2,.2,.25,.34,round);B(b,c,0,.15,.5,male||gel?.26:.18,male||gel?.24:.17,.2,round);if(gel)B(b,'#c23b2e',0,.08,.6,.09,.1,.03,round)})
 g.userData.head=limb(body,0,.26,.62,h=>{B(h,face,0,0,0,.1,.1,.12,round);B(h,face,0,-.06,.12,.07,.06,.08,round)
   for(const side of [-1,1]){
     B(h,'#271811',side*.044,.018,.106,.015);B(h,'#4c3025',side*.022,-.05,.195,.008)
     B(h,face,side*.095,.012,-.018,.022,.032,.018)
   }})
 if(gel){const lip=g.userData.lip=limb(g.userData.head,0,-.04,.19,p=>{B(p,'#d98c8c',0,-.015,.006,.052,.03,.014,round);B(p,'#eeeadc',0,-.048,.008,.044,.011,.009,round);for(const e of [-1,1])L(p,'#f2efe6',[e*.032,-.05,.01],[e*.03,-.085,.012],.008,cone)});lip.visible=false}
 const front=[-1,1].map(k=>limb(body,k*.1,0,.4,p=>monkeyLeg(p,c,.4,true)))
 const back=[-1,1].map(k=>limb(g,k*.1,.4,-.2,p=>monkeyLeg(p,c,.4,false)))
 g.userData.legs=[front[0],front[1],back[0],back[1]]
 g.userData.tail=limb(g,0,.44,-.29,p=>{
   L(p,c,[0,0,0],[0,.11,-.2],.034);B(p,c,0,.11,-.2,.035)
   L(p,c,[0,.11,-.2],[0,-.19,-.43],.024)
   B(p,gel?'#48342a':c,0,-.192,-.43,.036,.067,.034).rotation.x=.58
 })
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
   u.lip.visible=k>.02;u.lip.scale.set(1,Math.max(.05,k),1);u.head.rotation.x=-.3*k;u.head.rotation.y*=.8;if(u.lipT<=0){u.lip.visible=false;u.lipT=0}return}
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
function baboonTroop(poly,free,seats,kinds,grd){
 const taken=new Set(),troop=[]
 const sitPose=(g,on,dt,pick,t)=>{const u=g.userData,[fl,fr,bl,br]=u.legs;u.body.rotation.x+=((on?-.95:0)-u.body.rotation.x)*Math.min(1,dt*5);u.body.position.y+=((on?.25:.4)-u.body.position.y)*Math.min(1,dt*5)
   if(!on)return;bl.rotation.x=br.rotation.x=-1.3;u.tail.rotation.x=.3
   if(pick){const c=Math.sin(t*2.2);fl.rotation.x=c>0?-.2+1.6*c:-.2;fr.rotation.x=.5;u.head.rotation.x=.35-.25*Math.max(0,c)}else{fl.rotation.x=fr.rotation.x=.6;u.head.rotation.x=0}}
 const spot=()=>{for(let i=0;i<40;i++){const xs=poly.map(q=>q[0]),zs=poly.map(q=>q[1]),x=Math.min(...xs)+Math.random()*(Math.max(...xs)-Math.min(...xs)),z=Math.min(...zs)+Math.random()*(Math.max(...zs)-Math.min(...zs));if(free(x,z))return [x,z]}return null}
 const one=(x,y,z,kind,seat)=>{const hold={},st={g:null,mode:'',req:0,kind};troop.push(st);if(seat)taken.add(seat)
   actor(()=>baboonActor(x,y,z,Math.random()*6.3,kind),g=>{
     const u=g.userData;st.g=g;let mate=null
     const roam=roamer(g,poly,{speed:kind==='gelada'?.7:.9,leg:.4,swing:.5,bob:.03,graze:.5,pause:[4,12],space:1.2,turn:2,spot,
       extra:(g,t,dt,mode,a)=>{u.tail.rotation.x=mode==='walk'?-.1:.3;sitPose(g,mode!=='walk',dt,mode==='graze',t);if(mode==='look')u.head.rotation.y=.7*Math.sin(t*.5+a.seed);if(u.lip)geladaLip(g,t,dt,mode,troop,st)}})
     let at=seat,mode=seat?'seat':'ground',left=(seat?40:30)+Math.random()*60,from=null,to=null,uu=0,dur=.7,base=null
     const groomStart=p=>{const P=troop.find(q=>q!==st&&q.mode==='ground'&&q.g&&Math.hypot(q.g.position.x-p.x,q.g.position.z-p.z)<10);if(!P)return false
       const ry=P.g.rotation.y,bx=P.g.position.x-Math.sin(ry)*.6,bz=P.g.position.z-Math.cos(ry)*.6;if(!free(bx,bz))return false
       P.req=P.dur=45+Math.random()*40;mate=P;base=[bx,bz];mode='togroom';left=15;return true}
     return (a,t,dt)=>{
       const p=g.position;left-=dt;st.mode=mode
       if(kind==='male'&&(mode==='ground'||mode==='seat')){
         if(st.stare>0){st.stare-=dt;const F=st.tgt,q=F.g.position;g.rotation.y+=wrapA(Math.atan2(q.x-p.x,q.z-p.z)-g.rotation.y)*Math.min(1,dt*4);sitPose(g,true,dt,false,t)
           u.head.rotation.x+=(-.22-u.head.rotation.x)*Math.min(1,dt*6);u.head.rotation.y*=.85;u.herd=1;if(!F.call||F.call.m!==st)st.stare=Math.min(st.stare,1);if(st.stare<=0)u.herd=0;return}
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
       if(mode==='groomed'){sitPose(g,true,dt,false,t);u.head.rotation.x=.45;u.head.rotation.y*=.95;if(left<=0){mode='ground';left=20+Math.random()*40}return}
       if(mode==='togroom'){const dx=base[0]-p.x,dz=base[1]-p.z,d=Math.hypot(dx,dz);g.rotation.y+=wrapA(Math.atan2(dx,dz)-g.rotation.y)*Math.min(1,dt*4);sitPose(g,false,dt)
         if(left<=0||mate.mode!=='groomed'&&mate.req===0){mode='ground';left=20;return}
         if(d<.12){mode='groom';left=mate.dur-(15-left);g.rotation.y=mate.g.rotation.y;return}
         const v=Math.min(d,.8*dt);p.x+=dx/d*v;p.z+=dz/d*v;p.y=H(p.x,p.z);const ph=t*7;u.legs.forEach((l,i)=>l.rotation.x=.5*Math.sin(ph+((i===0||i===3)?0:Math.PI)));return}
       if(mode==='groom'){sitPose(g,true,dt,false,t);const [fl,fr]=u.legs;fl.rotation.x=.75+.3*Math.sin(t*3.1);fr.rotation.x=.75+.3*Math.sin(t*2.3+2);u.head.rotation.x=.5;u.head.rotation.y=.25*Math.sin(t*.7)
         if(Math.sin(t*.9+a.seed)>.97){fr.rotation.x=1.5;u.head.rotation.x=.1}
         if(left<=0||mate.mode!=='groomed'){mode='ground';left=30+Math.random()*60}return}
       if(mode==='ground'){roam(a,t,dt);if(left<=0){if(Math.random()<.5&&groomStart(p))return;if(!seats.length)left=30+Math.random()*60}if(left<=0&&seats.length){const s=seats.filter(q=>!taken.has(q)).sort((A,B)=>Math.hypot(A[0]-p.x,A[2]-p.z)-Math.hypot(B[0]-p.x,B[2]-p.z))[0]
           if(s){const d=Math.hypot(p.x-s[0],p.z-s[2])||1;base=[s[0]+(p.x-s[0])/d*1.8,s[2]+(p.z-s[2])/d*1.8];if(free(base[0],base[1])){taken.add(s);at=s;mode='go'}else left=20}else left=30}return}
       if(mode==='go'){const dx=base[0]-p.x,dz=base[1]-p.z,d=Math.hypot(dx,dz);g.rotation.y+=wrapA(Math.atan2(dx,dz)-g.rotation.y)*Math.min(1,dt*4)
         sitPose(g,false,dt);if(d<.15){from=[p.x,p.y,p.z];to=at;uu=0;dur=.75;mode='air';g.rotation.y=Math.atan2(at[0]-p.x,at[2]-p.z);return}
         const v=Math.min(d,.9*dt);p.x+=dx/d*v;p.z+=dz/d*v;p.y=H(p.x,p.z);const ph=t*7;u.legs.forEach((l,i)=>l.rotation.x=.5*Math.sin(ph+((i===0||i===3)?0:Math.PI)));return}
       if(mode==='air'){uu=Math.min(1,uu+dt/dur);p.set(from[0]+(to[0]-from[0])*uu,from[1]+(to[1]-from[1])*uu+Math.sin(Math.PI*uu)*.7,from[2]+(to[2]-from[2])*uu)
         u.body.rotation.x=(to[1]>from[1]?-.4:.3)*Math.sin(Math.PI*uu);u.legs.forEach((l,i)=>l.rotation.x=i<2?-.8:.8)
         if(uu>=1){if(to===at){mode='seat';left=40+Math.random()*80;g.rotation.y=Math.random()*6.3}else{mode='ground';left=30+Math.random()*60}}return}
       if(mode==='seat'){sitPose(g,true,dt,false,t);u.head.rotation.y=.8*Math.sin(t*.35+a.seed)
         if(left<=0){let q=null;for(let k=0;k<10&&!q;k++){const an=Math.random()*6.3,X=at[0]+Math.cos(an)*2.2,Z=at[2]+Math.sin(an)*2.2;if(free(X,Z))q=[X,H(X,Z),Z]}
           if(q){taken.delete(at);from=[p.x,p.y,p.z];to=q;uu=0;dur=.65;mode='air';u.body.rotation.x=0;u.head.rotation.y=0;g.rotation.y=Math.atan2(q[0]-p.x,q[2]-p.z)}else left=30}}
     }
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
 const bands=new Map(),steps=14
 for(let j=0;j<rows.length-1;j++){
   const color=rows[j][4]
   if(!bands.has(color))bands.set(color,{v:[],i:[]})
   const {v,i}=bands.get(color),base=v.length/3
   for(let k=0;k<steps;k++){
     const phi=tau*k/steps
     for(let t=j;t<=j+1;t++){
       const [y,z,w,d,,slope=0]=rows[t]
       v.push(w*C(phi),y+slope*S(phi),z+d*S(phi))
     }
     const u=base+k*2,n=base+((k+1)%steps)*2
     i.push(u,n,u+1,u+1,n,n+1)
   }
 }
 for(const [color,{v,i}] of bands){
   const geo=new T.BufferGeometry()
   geo.setAttribute('position',new T.Float32BufferAttribute(v,3));geo.setIndex(i);geo.computeVertexNormals()
   add(parent,geo,color,0,0,0,1,1,1)
 }
}
// The fore carpus is nearly straight. The hind stifle projects forward
// and narrows into a backward hock above the long cannon and short pastern.
function stripedLeg(parent,x,z,hip,c,w,zebra){
 return limb(parent,x,hip,z,p=>{
   const hind=z<0,dk=zebra?'#211d1b':'#281910',base=zebra?w:c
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
     B(n,c,k*.138,.755,.271,.083,.159,.048,round).rotation.z=-k*.56
     B(n,'#bd8f71',k*.147,.772,.305,.055,.116,.022,round).rotation.z=-k*.56
     B(n,'#d8c0a2',k*.108,.516,.421,.035,.069,.157,round).rotation.x=.225
     B(n,'#251917',k*.13,.573,.408,.023,.028,.046)
     B(n,'#100c09',k*.147,.574,.416,.014,.018,.021)
     B(n,'#ead9bf',k*.159,.58,.418,.004)
     B(n,'#0f0c09',k*.045,.476,.657,.018,.011,.012)
   }})
 g.userData.tongue=limb(g.userData.head,.03,.424,.643,p=>L(p,'#3d3f5a',[0,0,0],[0,0,.3],.025));g.userData.tongue.scale.z=.01
 g.userData.legs=[[-.171,.444],[.171,.444],[-.171,-.418],[.171,-.418]].map(([x,z])=>stripedLeg(g,x,z,.95,c,w,false))
 return g
}
// The okapi's party trick: its blue-grey tongue is long enough (about 35 cm) to wash its own eyelids and ears. Every couple
// of minutes, standing, an okapi turns its head to one side and runs its tongue up over its eye and toward its ear a few
// times. Guesses: how often and the timing.
function okapiGroom(g,t,dt,mode,a){const u=g.userData,tg=u.tongue,h=u.head;u.gr=(u.gr??60+Math.random()*90)-dt
 if(mode==='walk'||u.gr>0){tg.scale.z=Math.max(.01,tg.scale.z-dt*3);if(u.gr<0)u.gr=u.gr<-.5?90+Math.random()*90:0;return}
 const k=-u.gr,e=Math.min(1,k*1.5,(6-k)*1.5);if(k>6){u.gr=90+Math.random()*90;return}
 const sd=a.seed>4.5?1:-1;h.rotation.y=.9*sd*e;h.rotation.x=-.35*e
 const lick=Math.max(0,Math.sin(k*Math.PI*1.2));tg.scale.z=Math.max(.01,e*(.3+.9*lick));tg.rotation.x=-1.2*lick*e;tg.rotation.y=sd*(.6+.4*lick)*e}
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
     if(!rc.intersectObjects(scene.children,true).some(h=>!(h.object.material&&h.object.material.transparent)&&!gs.some(q=>{let o=h.object;while(o){if(o===q)return true;o=o.parent}return false})))out.push([tx,tz,Math.atan2(n.X-tx,n.Z-tz)])}return out}
 for(const [x,z] of starts){const me={g:null}
   roam(()=>okapiActor(x,z,Math.random()*6.3),poly,{speed:.9,leg:.95,swing:.35,bob:.03,graze:.5,pause:[4,12],space:2.5,turn:1.2,
   spot:()=>{const g=me.g;if(g&&!vis)vis=seen();const tr=vis||[]
     if(g&&tr.length&&Math.random()<.15){const [tx,tz,va]=tr[Math.floor(Math.random()*tr.length)],side=Math.random()<.5?1:-1,an=va+side*Math.PI/2+(Math.random()-.5)*.6,f=[Math.sin(an),Math.cos(an)],sv=[Math.cos(an),-Math.sin(an)]
       const X=tx-f[0]*.75-sv[0]*.32*side,Z=tz-f[1]*.75-sv[1]*.32*side;if(insideBy(X,Z,poly,1)){g.userData.rub={at:[X,Z],an,side,k:0,dur:5+Math.random()*4};return [X,Z]}}
     for(let i=0;i<40;i++){const X=Math.min(...xs)+Math.random()*(Math.max(...xs)-Math.min(...xs)),Z=Math.min(...zs)+Math.random()*(Math.max(...zs)-Math.min(...zs));if(insideBy(X,Z,poly,1))return [X,Z]}return null},
   atGoal:(at,g)=>g.userData.rub&&at&&Math.hypot(at[0]-g.userData.rub.at[0],at[1]-g.userData.rub.at[1])<.1?-(g.userData.rub.dur+.5):okapiLieHold(g),
   rise:g=>g.userData.lk>.05?2.8:0,
   extra:(g,t,dt,mode,a)=>{if(!me.g){me.g=g;gs.push(g)}if(okapiRub(g,t,dt,mode))return;if(!okapiLie(g,t,dt,mode))plantHooves(g);okapiGroom(g,t,dt,mode,a)}})}
}
function tapirActor(x,z,a){
 const g=group(scene,x,H(x,z),z,a),k='#1c1b1a',w='#ecebe6'
 B(g,k,0,.61,.31,.35,.37,.47,round);B(g,w,0,.60,-.13,.397,.399,.53,round);B(g,k,0,.58,-.48,.336,.361,.37,round)
 const head=g.userData.head=limb(g,0,.6,.615,h=>{
   B(h,k,0,0,.17,.2,.22,.29,round)
   for(const s of [-1,1]){
     B(h,w,s*.12,.219,.13,.05,.074,.024)
     B(h,k,s*.12,.208,.14,.046,.065,.024)
     B(h,'#785435',s*.175,.046,.29,.023);B(h,'#0e0b0b',s*.186,.047,.30,.014)
   }})
 g.userData.snout=limb(head,0,-.05,.37,p=>{
   L(p,k,[0,0,0],[0,-.08,.1],.084);L(p,k,[0,-.08,.10],[0,-.195,.158],.064)
   B(p,'#574d47',0,-.195,.16,.06,.03,.049)
   for(const side of [-1,1])B(p,k,side*.025,-.21,.187,.014)
 })
 g.userData.legs=[[-.2,.4],[.2,.4],[-.2,-.45],[.2,-.45]].map(([lx,lz])=>limb(g,lx,.4,lz,p=>{
   B(p,k,0,-.02,0,.112,.2,.14);L(p,k,[0,0,0],[0,-.36,0],.08)
   for(let i=-1;i<=(lz>0?2:1);i++)B(p,'#514844',Math.sign(lx)*i*.052,-.36,.072-.025*i*i,.029,.04,i===0?.083:.059)
 }))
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
let tapirRingMat=null
function tapirRing(u){if(!u.rg){tapirRingMat=tapirRingMat||new T.MeshBasicMaterial({color:'#f2f4ee',transparent:true,depthWrite:false});u.rg=new T.Mesh(new T.RingGeometry(.42,.5,24),tapirRingMat.clone());u.rg.rotation.x=-Math.PI/2;scene.add(u.rg)}return u.rg}
function tapirDive(g,t,dt,mode,u,px,pz,pr,py){const p=g.position
 if(mode==='walk'&&!u.dv)u.dvN=undefined
 if(!u.dv&&mode!=='walk'&&u.wet>.95&&!(u.bk>0)){u.dvN=(u.dvN??4+Math.random()*6)-dt;if(u.dvN<=0){u.dvN=1e9;if(Math.random()<.5){u.dv={k:0,dur:15+Math.random()*25};u.rgk=1;u.rgx=p.x;u.rgz=p.z}}}
 if(u.dv){const V=u.dv;V.k+=dt;const e=Math.max(0,Math.min(1,V.k/1.5,(V.dur-V.k)/1.5)),k=e*e*(3-2*e);u.dk=k
   if(V.k>1.5&&V.k<V.dur-1.5){const nx=p.x+Math.sin(g.rotation.y)*.3*dt,nz=p.z+Math.cos(g.rotation.y)*.3*dt
     if(Math.hypot(nx-px,(nz-pz)/.75)<pr*.65){p.x=nx;p.z=nz}else g.rotation.y+=1.2*dt
     const ph=t*2.2;u.legs.forEach((l,i)=>l.rotation.x=.35*Math.sin(ph+((i===0||i===3)?0:Math.PI)))}
   p.y-=.65*k;u.diving=k>.9?1:0
   if(V.k>=V.dur){u.dv=null;u.dk=0;u.diving=0;u.rgk=1;u.rgx=p.x;u.rgz=p.z;u.legs.forEach(l=>l.rotation.x=0)}}
 if(u.rgk>0||u.diving){const r=tapirRing(u);r.visible=true
   if(u.rgk>0){u.rgk=Math.max(0,u.rgk-dt/2.2);const s=1+(1-u.rgk)*3;r.position.set(u.rgx,py+.03,u.rgz);r.scale.set(s,s,1);r.material.opacity=.55*u.rgk}
   else{const s=.8+.15*Math.sin(t*2.7);r.position.set(p.x+Math.sin(g.rotation.y)*.5,py+.03,p.z+Math.cos(g.rotation.y)*.5);r.scale.set(s,s,1);r.material.opacity=.16+.05*Math.sin(t*4.1)}}
 else if(u.rg)u.rg.visible=false}
function tapirs(poly,starts,[px,pz,pr,py]){
 for(const [x,z] of starts){const zz={n:0,side:1,dir:0,at:null,g:null,on:false}
 roam(()=>{const g=tapirActor(x,z,Math.random()*6.3);zz.g=g;return g},poly,{speed:.7,leg:.4,swing:.4,bob:.02,graze:.6,pause:[5,15],space:2,turn:1.2,
   spot:()=>{const g=zz.g;if(zz.n>0&&zz.at){const q=tapirZig(poly,zz,zz.at);if(q)return q}zz.on=false
     if(g&&Math.random()<.5&&!(py!=null&&Math.hypot(g.position.x-px,g.position.z-pz)<pr)){zz.n=6+Math.floor(Math.random()*5);zz.side=Math.random()<.5?1:-1;zz.dir=g.rotation.y+(Math.random()-.5)*1.5;const q=tapirZig(poly,zz,[g.position.x,g.position.z]);if(q){zz.on=true;return q}}
     zz.n=0;if(Math.random()<.35){const an=Math.random()*6.3,r=Math.random()*pr*.6;return [px+Math.cos(an)*r,pz+Math.sin(an)*r*.7]}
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
 g.userData.jaw=limb(head,0,-.075,.2,j=>L(j,dark,[0,0,0],[0,-.017,.958],.037))
 const tail=[];let par=g,o=[0,.145,-.7]
 for(const [len,r,tip] of [[.5,.18,.124],[.5,.124,.067],[.45,.067,.006]]){
   const seg=limb(par,...o,p=>{
     const end=[0,-.04,-len]
     L(p,c,[0,0,0],end,r,new T.CylinderGeometry(tip/r,1,1,9))
     B(p,c,0,0,0,r,r*.87,r*.58)})
   tail.push(seg);par=seg;o=[0,-.04,-len]}
 g.userData.tail=tail
 g.userData.legs=[[-1,1],[1,1],[-1,-1],[1,-1]].map(([s,d])=>limb(g,s*.203,.124,d*.475,p=>{
   const elbow=[s*.16,-.033,-d*.12],ankle=[s*.211,-.094,d*.033]
   L(p,c,[0,0,0],elbow,.064);L(p,c,elbow,ankle,.046)
   for(let i=-1;i<=1;i++)L(p,dark,ankle,[s*(.26+i*.034),-.115,.15],.014,cone)}))
 return g
}
// Basking by the zoo's fact sheet (SDZWA "Gharial", Behavior & Ecology, updated 2026-01-14): "Gaping: resting with jaws
// wide open", "Common among basking gharials (10-20 minute periods with head raised ~20 degrees)"; "More hours are spent
// basking in cooler winter months"; "Winter months - bask from 9:00 AM until 4:00 PM"; "Fairly social; bask in groups".
// So a basker lies with its head lifted about 20 degrees and jaws wide for 10-20 minutes at a time, closing them for a few
// minutes between. From November to February, between 9:00 and 16:00 on the zoo clock, both gharials spend most of
// their time out on the banks. Estimates: the closed spells (3-8 min), which months count as winter, bask lengths.
const gharialWinter=()=>{const {month:m,hour:h}=habitatClock();return (m>=10||m<=1)&&h>=9&&h<16}
function gharials(pool,w,banks){
 const roles=[{bask:true,bank:banks[0]},{bask:false,bank:null}]
 if(!banks.length)return
 const xs=pool.map(q=>q[0]),zs=pool.map(q=>q[1])
 const inPool=()=>{for(let i=0;i<40;i++){const x=Math.min(...xs)+Math.random()*(Math.max(...xs)-Math.min(...xs)),z=Math.min(...zs)+Math.random()*(Math.max(...zs)-Math.min(...zs));if(insideBy(x,z,pool,1.4))return [x,z]}return [6.5,457]}
 const taken=new Set([banks[0]])
 roles.forEach((r,i)=>{const st=r.bask?r.bank:[6.5,457],y=r.bask?H(...st):w-.1
   actor(()=>gharialActor(st[0],y,st[1],r.bask?-.2:2.6),g=>{
     const u=g.userData;let mode=r.bask?'bask':'float',left=(r.bask?60:30)+Math.random()*60,goal=null,bank=r.bank,ph=0
     return (a,t,dt)=>{
       const p=g.position;left-=dt
       const wet=inside(p.x,p.z,pool)
       if(mode==='bask'){u.gp=(u.gp??(Math.random()<.6?-(600+Math.random()*600):180+Math.random()*300))
         if(u.gp<0){u.gp+=dt;if(u.gp>=0)u.gp=180+Math.random()*300}else{u.gp-=dt;if(u.gp<=0)u.gp=-(600+Math.random()*600)}
         const op=u.gp<0?1:0,e=Math.min(1,dt*.6);u.jaw.rotation.x+=(.5*op-u.jaw.rotation.x)*e;u.head.rotation.x+=(-.35*op-u.head.rotation.x)*e;u.tail.forEach((s,k)=>s.rotation.y*=.98)
         if(left<=0){if(gharialWinter()&&Math.random()<.8){left=300+Math.random()*600;return}goal=inPool();mode='move';taken.delete(bank);bank=null;u.head.rotation.x=0}return}
       if(mode==='float'){u.jaw.rotation.x*=.95;u.tail.forEach((s,k)=>s.rotation.y=.08*Math.sin(t*.8-k));if(left<=0){const free=banks.filter(b=>!taken.has(b))
           if(free.length&&Math.random()<(gharialWinter()?.9:.4)){bank=free[Math.floor(Math.random()*free.length)];taken.add(bank);goal=bank}else goal=inPool();mode='move'}return}
       const dx=goal[0]-p.x,dz=goal[1]-p.z,d=Math.hypot(dx,dz)
       g.rotation.y+=wrapA(Math.atan2(dx,dz)-g.rotation.y)*Math.min(1,dt*(wet?.6:1.2))
       const v=Math.min(d,(wet?.35:.3)*dt*Math.max(.2,Math.cos(wrapA(Math.atan2(dx,dz)-g.rotation.y))));p.x+=Math.sin(g.rotation.y)*v;p.z+=Math.cos(g.rotation.y)*v
       const nowWet=inside(p.x,p.z,pool);p.y+=((nowWet?w-.1:H(p.x,p.z))-p.y)*Math.min(1,dt*3);ph+=v/(nowWet?.5:.35)*Math.PI
       if(nowWet){u.tail.forEach((s,k)=>s.rotation.y=.35*Math.sin(ph*.5-k*.9));u.legs.forEach((l,k)=>{l.rotation.x=k<2?-.6:.6;l.rotation.y=0})}
       else{u.legs.forEach((l,k)=>l.rotation.x=.45*Math.sin(ph+((k===0||k===3)?0:Math.PI)));u.tail.forEach((s,k)=>s.rotation.y=.15*Math.sin(ph-k))}
       if(d<.15){u.legs.forEach(l=>l.rotation.x=0);if(bank&&goal===bank){mode='bask';left=60+Math.random()*90}else{mode='float';left=20+Math.random()*40}}
     }
   })})
}

// The fishing cat (Tiger Trail): it prowls its yard, then settles crouched at the pond's edge, staring into the water with
// its head low, and after a still wait scoops at the surface with a quick paw swipe that throws a splash. Sometimes it comes
// up with a fish in its jaws and chews it down; after a few tries it wanders off. Fishing cats really do hunt this way.
// Guesses: how often it fishes, the success rate, its size (about 0.8 m long).
let fishGeo=null
function fishingCat(poly,px,pz,r,py){
 const st=[px+r*1.4,pz];if(!inside(...st,poly))return
 actor(()=>catActor(st[0],st[1],-1.6,'fishing',.45),g=>{
   const u=g.userData,body=u.body,head=u.head,jaw=head.userData.jaw,[fl]=u.legs
   const roam=roamer(g,poly,{speed:.6,leg:.28,swing:.4,bob:.01,turn:2,pause:[4,10],space:1,spot:()=>{for(let i=0;i<40;i++){const xs=poly.map(q=>q[0]),zs=poly.map(q=>q[1]),x=Math.min(...xs)+Math.random()*(Math.max(...xs)-Math.min(...xs)),z=Math.min(...zs)+Math.random()*(Math.max(...zs)-Math.min(...zs));if(insideBy(x,z,poly,1)&&Math.hypot(x-px,(z-pz)/.75)>r*1.2)return [x,z]}return null},extra:catLife()})
   fishGeo=fishGeo||new T.SphereGeometry(.05,6,4)
   const fish=new T.Mesh(fishGeo,new T.MeshLambertMaterial({color:'#b9c3c6'}));fish.scale.set(1,.6,3);fish.visible=false;jaw.add(fish);fish.position.set(0,-.02,.2);fish.rotation.y=Math.PI/2
   const ring=new T.Mesh(new T.RingGeometry(.08,.14,12),new T.MeshBasicMaterial({color:'#ffffff',transparent:true,opacity:0,depthWrite:false}));ring.rotation.x=-Math.PI/2;ring.visible=false;g.add(ring)
   let mode='roam',left=20+Math.random()*30,spot=null,tries=0,sw=0,eat=0
   return (a,t,dt)=>{
     const p=g.position;left-=dt
     if(ring.visible){ring.userData.k=(ring.userData.k||0)+dt;const k=ring.userData.k;ring.material.opacity=Math.max(0,.6*(1-k/1.2));const sc=1+k*4;ring.scale.set(sc,sc,1);if(k>1.2)ring.visible=false}
     if(mode==='roam'){roam(a,t,dt);if(left<=0){const an=Math.random()*6.3;spot=[px+Math.cos(an)*r*1.12,pz+Math.sin(an)*r*.75*1.12];if(inside(...spot,poly)){mode='go';tries=2+Math.floor(Math.random()*3)}else left=10}return}
     if(mode==='go'){const dx=spot[0]-p.x,dz=spot[1]-p.z,d=Math.hypot(dx,dz);g.rotation.y+=wrapA(Math.atan2(dx,dz)-g.rotation.y)*Math.min(1,dt*4)
       if(d<.08){mode='wait';left=4+Math.random()*8;g.rotation.y=Math.atan2(px-p.x,pz-p.z);return}
       const v=Math.min(d,.6*dt);p.x+=Math.sin(g.rotation.y)*v;p.z+=Math.cos(g.rotation.y)*v;p.y=H(p.x,p.z);const ph=t*8;u.legs.forEach((l,i)=>l.rotation.x=.4*Math.sin(ph+((i===0||i===3)?0:Math.PI)));return}
     if(mode==='wait'){body.position.y+=(-.18-body.position.y)*Math.min(1,dt*3);body.rotation.x+=(.12-body.rotation.x)*Math.min(1,dt*3);head.rotation.x+=(.45-head.rotation.x)*Math.min(1,dt*3)
       u.legs.forEach((l,i)=>l.rotation.x+=((i<2?-.3:.5)-l.rotation.x)*Math.min(1,dt*3));u.tail.rotation.x=.1*Math.sin(t*6)
       if(left<=0){mode='swipe';sw=0}return}
     if(mode==='swipe'){sw+=dt;fl.rotation.x=sw<.15?-.3-8*sw:sw<.35?-1.5+6*(sw-.15):-.3
       if(sw>=.2&&sw-dt<.2){const q=g.localToWorld(new V(-.17,0,1.1));ring.position.copy(g.worldToLocal(new V(q.x,py+.03,q.z)));ring.userData.k=0;ring.visible=true;if(Math.random()<.35){fish.visible=true;eat=4}}
       if(sw>.6){tries--;if(eat>0){mode='eat'}else if(tries>0){mode='wait';left=3+Math.random()*6}else{mode='rise';left=1}}return}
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
 const cx=pool.reduce((s,q)=>s+q[0],0)/pool.length,cz=pool.reduce((s,q)=>s+q[1],0)/pool.length
 macaqueTroop(plats,inH,{poly:SWAMP_YARD,n:5,build:(x,z,a)=>macaqueActor(x,z,a,'#76735a','#a9a688',.62),
   spot:()=>{if(Math.random()<.35){const an=Math.random()*6.3,r=1+Math.random()*2;return [cx+Math.cos(an)*r,cz+Math.sin(an)*r]}for(let i=0;i<40;i++){const x=-209+Math.random()*27,z=362+Math.random()*37;if(inH(x,z))return [x,z]}return null}})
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
 const body=g.userData.body=limb(g,0,0,0,b=>B(b,c,0,.3,0,.13,.14,.42,round))
 g.userData.head=limb(body,0,.36,.38,h=>{B(h,c,0,0,.05,.09,.09,.12,round);B(h,'#5a3a24',0,-.02,.16,.04,.04,.04,round);for(const s of [-1,1]){B(h,c,s*.06,.08,.02,.03,.04,.02);B(h,"#201a16",s*.045,.018,.15,.012)}})
 g.userData.legs=[[-.08,.25],[.08,.25],[-.08,-.25],[.08,-.25]].map(([lx,lz])=>limb(body,lx,.28,lz,l=>{L(l,c,[0,0,0],[0,-.255,0],.035);B(l,c,0,-.254,.025,.041,.026,.057)}))
 g.userData.tail=limb(body,0,.3,-.4,t=>mammalTail(t,c,[[0,0,0],[.018,-.024,-.16],[.048,-.164,-.39],[.003,-.197,-.61],[-.024,-.126,-.76],[-.022,-.044,-.79]],.046,.02))
 return g
}
function fossaLife(x,y,z,free){
 const poly=[];for(let k=0;k<=12;k++){const a=k/12*6.3;poly.push([x+Math.cos(a)*5,z+Math.sin(a)*5])}
 const spot=()=>{for(let i=0;i<30;i++){const a=Math.random()*6.3,r=1.5+Math.random()*3.3,u=x+Math.cos(a)*r,v=z+Math.sin(a)*r;if(free(u,v))return [u,v]}return null}
 let st=spot();if(!st)return
 actor(()=>fossaActor(st[0],st[1],Math.random()*6.3),g=>{
   const u=g.userData,body=u.body
   const roam=roamer(g,poly,{speed:.55,leg:.28,swing:.45,bob:.01,turn:2,pause:[3,10],space:1,spot,extra:(g,t,dt,mode,a)=>{u.tail.rotation.y=.12*Math.sin(t*1.5+a.seed);if(mode==='walk')u.head.rotation.x=.25}})
   const A=[x-1.5,z+.02],Bp=[x+1.5,z+.38],ly=k=>y+.25+.15*k+.24
   let mode='roam',left=15+Math.random()*30,k=0,dir=1,mk=-1,mt=0
   return (a,t,dt)=>{
     const p=g.position;left-=dt
     if(mode==='roam'){roam(a,t,dt);if(left<=0){dir=Math.random()<.5?1:-1;mode='go'}return}
     const end=dir>0?A:Bp,walk=(tx,tz,sp)=>{const dx=tx-p.x,dz=tz-p.z,d=Math.hypot(dx,dz);g.rotation.y+=wrapA(Math.atan2(dx,dz)-g.rotation.y)*Math.min(1,dt*5);const v=Math.min(d,sp*dt);p.x+=Math.sin(g.rotation.y)*v;p.z+=Math.cos(g.rotation.y)*v
       const ph=t*7;u.legs.forEach((l,i)=>l.rotation.x=.45*Math.sin(ph+((i===0||i===3)?0:Math.PI)));return d}
     if(mode==='go'){const q=[end[0]-dir*.6,end[1]];if(walk(q[0],q[1],.55)<.08){mode='hop';k=0}p.y=H(p.x,p.z);return}
     if(mode==='hop'){if(k===0)mk=Math.random()<.5?(dir>0?.18+Math.random()*.2:.82-Math.random()*.2):-1;k+=dt*2.5;const e=dir>0?0:1;p.y=H(p.x,p.z)+(ly(e)-H(p.x,p.z))*Math.min(1,k)+.15*Math.sin(Math.min(1,k)*Math.PI);walk(end[0],end[1],.9);if(k>=1){mode='log';k=dir>0?0:1}return}
     if(mode==='mark'){mt+=dt;const e=Math.min(1,mt*3,(4.5-mt)*3),kk=Math.max(0,Math.min(1,k));k+=dir*dt*.025*(mt>.6&&mt<3.9?1:0)
       const tx=A[0]+(Bp[0]-A[0])*kk,tz=A[1]+(Bp[1]-A[1])*kk;p.x=tx;p.z=tz;p.y=ly(kk);body.rotation.x=-.3*e;body.position.y=-.04*e
       const [fl,fr,bl,br]=u.legs;fl.rotation.x=fr.rotation.x=.3*e;bl.rotation.x=br.rotation.x=-.9*e+.12*Math.sin(t*5)*e;u.tail.rotation.x=.35*e;u.head.rotation.x=.1*e
       if(mt>=4.5){body.rotation.x=0;body.position.y=0;u.tail.rotation.x=0;mode='log'}return}
     if(mode==='log'){k+=dir*dt*.18;if(mk>=0&&Math.abs(k-mk)<.015){mk=-1;mode='mark';mt=0;return}const kk=Math.max(0,Math.min(1,k));const tx=A[0]+(Bp[0]-A[0])*kk,tz=A[1]+(Bp[1]-A[1])*kk;g.rotation.y=Math.atan2((Bp[0]-A[0])*dir,(Bp[1]-A[1])*dir);p.x=tx;p.z=tz;p.y=ly(kk)
       const ph=t*6;u.legs.forEach((l,i)=>l.rotation.x=.35*Math.sin(ph+((i===0||i===3)?0:Math.PI)))
       if(Math.abs(kk-.5)<.02){mode='lie';left=30+Math.random()*60}return}
     if(mode==='lie'){body.position.y+=(-.2-body.position.y)*Math.min(1,dt*2);u.legs.forEach((l,i)=>l.rotation.x+=((i<2?-1.3:1.3)-l.rotation.x)*Math.min(1,dt*2))
       u.tail.rotation.x+=(.9-u.tail.rotation.x)*Math.min(1,dt);u.head.rotation.x=.15+.05*Math.sin(t*.3)
       if(left<=0){mode='off';k=0}return}
     if(mode==='off'){body.position.y*=.85;u.tail.rotation.x*=.9;u.legs.forEach(l=>l.rotation.x*=.85);k+=dt*2;const s2=Math.sin(g.rotation.y+1.57),c2=Math.cos(g.rotation.y+1.57)
       p.x+=s2*dt*1.2;p.z+=c2*dt*1.2;const gy=H(p.x,p.z);p.y=gy+(ly(.5)-gy)*Math.max(0,1-k)+.12*Math.sin(Math.min(1,k)*Math.PI)
       if(k>=1){p.y=gy;body.position.y=0;u.tail.rotation.x=0;u.head.rotation.x=0;mode='roam';left=40+Math.random()*60}}
   }
 })
}

// Southern ground hornbills: big black birds that stride slowly over the open ground on long legs, stopping to stab and
// probe the soil with their heavy bills for insects. Now and then one stands tall, puffs out its red throat pouch and
// booms (they call in deep booms that carry for kilometres). Guesses: group of 3, pace (about 0.5 m/s), how often they boom.
function hornbillActor(x,z,a){
 const g=group(scene,x,H(x,z),z,a),k='#1d1c1c'
 const body=g.userData.body=limb(g,0,0,0,b=>B(b,k,0,.6,0,.18,.2,.3,round))
 const head=g.userData.head=limb(body,0,.7,.18,h=>{L(h,k,[0,0,0],[0,.22,.1],.06);B(h,k,0,.25,.12,.08,.08,.09,round);for(const s of [-1,1]){
     B(h,'#c42a22',s*.059,.25,.157,.026,.044,.047);B(h,'#161616',s*.082,.261,.163,.014)}
   B(h,'#322e2b',0,.282,.202,.04,.038,.072)
   L(h,'#2b2826',[0,.24,.164],[0,.216,.29],.041);L(h,'#2b2826',[0,.216,.29],[0,.16,.38],.04,cone)})
 g.userData.pouch=limb(head,0,.16,.18,p=>B(p,'#c42a22',0,0,0,.05,.06,.05,round))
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
 g.userData.wings=[-1,1].map(s=>{const w=limb(body,s*.15,.6,.12,w=>{B(w,k,0,0,-.21,.03,.12,.25,round);B(w,'#ece8de',-s*.02,0,-.36,.015,.085,.1,round)});w.rotation.order='YXZ';w.userData.s=s;return w})
 g.userData.tail=limb(body,0,.56,-.28,t=>B(t,k,0,0,-.12,.06,.025,.14,round))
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
     const safe=()=>{const p=g.position;for(let j=0;j<20;j++){const q=spot();if(!q)return null;let ok=true;for(let k=1;k<8&&ok;k++)ok=free(p.x+(q[0]-p.x)*k/8,p.z+(q[1]-p.z)*k/8);if(ok)return q}return null}
     const mate=()=>{if(me.bask>0||me.preen>0||Math.random()>.6)return null;const o=flock.find(q=>q!==me&&q.bask>25&&!flock.some(r=>r.to===q));if(!o)return null
       const p=o.g.position,an=o.g.rotation.y+(Math.random()<.5?1:-1)*.9,X=p.x+Math.sin(an)*.75,Z=p.z+Math.cos(an)*.75;if(!inside(X,Z,poly))return null;me.to=o;return [X,Z]}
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

// Klipspringers: small antelopes that stand on the very tips of their hooves on top of the kopje boulders, watching all
// round with big ears flicking. Now and then one gathers itself and bounds across to a free boulder top in a single arcing
// leap, legs tucked, landing neatly with all four hooves together, as they really do. Guesses: two animals, leaps up to
// 7 m, how often they hop.
function klipActor(x,y,z,a){
 const g=group(scene,x,y,z,a),c='#9a8058'
 const body=g.userData.body=limb(g,0,0,0,b=>B(b,c,0,.48,0,.12,.13,.22,round))
 g.userData.head=limb(body,0,.55,.14,h=>{L(h,c,[0,0,0],[0,.15,.06],.04);B(h,c,0,.13,.06,.07,.08,.08,round)
   B(h,c,0,.104,.136,.04,.035,.052);B(h,'#30251e',0,.11,.18,.023,.018,.015)
   for(const side of [-1,1])B(h,'#231d17',side*.059,.143,.098,.013)
   for(const s of [-1,1])B(h,'#6e5a3e',s*.07,.2,.04,.05,.03,.015,round);for(const s of [-1,1])L(h,'#2b2622',[s*.03,.186,.06],[s*.04,.31,.03],.016,cone)})
 g.userData.legs=[[-.05,.14],[.05,.14],[-.05,-.14],[.05,-.14]].map(([lx,lz])=>limb(body,lx,.45,lz,l=>{
   const joint=[0,-.23,lz<0?-.046:.012]
   B(l,c,0,-.044,0,.05,.129,lz<0?.078:.048)
   L(l,c,[0,-.07,0],joint,.027);B(l,c,...joint,.029)
   L(l,'#977349',joint,[0,-.419,0],.018)
   for(const side of [-1,1])B(l,'#31241d',side*.012,-.427,.006,.012,.023,.025)
 }))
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
function ibexBed(at,g){return klipNoon()?-(120+Math.random()*180):0}
const ibexRise=g=>g.userData.ibexLie>0?1.4:0
function ibexRest(g,t,dt,mode,a){const u=g.userData;if((a.ic=(a.ic||0)-dt)<=0){a.ic=5;a.in=klipNoon()}
 a.il=Math.max(0,Math.min(1,(a.il||0)+(a.in&&mode!=='walk'&&mode!=='rise'?dt/2:-dt/1.2)));const l=a.il*a.il*(3-2*a.il);u.ibexLie=l
 if(!l&&mode==='walk')return
 u.body.position.y=-.44*l;u.legs.forEach((q,i)=>{if(l||q.scale.y!==1){q.rotation.x=(i<2?1.25:-1.3)*l;q.scale.y=1-.45*l}})}
const klipNoon=()=>{const h=habitatClock().hour;return h>=11&&h<15}
function klipspringers(tops,o={}){
 if(tops.length<2)return
 const taken=new Set(),build=o.build||klipActor,reach=o.reach||7
 for(let i=0;i<Math.min(o.n||2,tops.length-1);i++){let at=tops[i];taken.add(at)
   actor(()=>build(at[0],at[1],at[2],Math.random()*6.3,i),g=>{
     const u=g.userData,body=u.body;let left=20+Math.random()*40,jump=null,k=0,look=0,plan=[],start=null,end=null
     const J=(from,to)=>({walk:false,from,to,d:Math.hypot(to[0]-from[0],to[2]-from[2])})
     const next=()=>{jump=plan.shift();k=jump.walk?0:-.5;g.rotation.y=Math.atan2(jump.to[0]-jump.from[0],jump.to[2]-jump.from[2])}
     return (a,t,dt)=>{
       const p=g.position
       if(!jump){if((a.kc=(a.kc||0)-dt)<=0){a.kc=10;a.kn=klipNoon();u.klip=1}a.kl=Math.max(0,Math.min(1,(a.kl||0)+(a.kn?dt/2:-dt/1.5)));const l=a.kl*a.kl*(3-2*a.kl)
         body.position.y=-.73*(u.legs[0].position.y||.45)*l;u.legs.forEach((g2,i)=>{g2.rotation.x=(i<2?1.25:-1.3)*l;g2.scale.y=1-.45*l});if(a.kn)left=Math.max(left,5);else if(a.kl>0)left=Math.max(left,1)}
       if(!jump){left-=dt;look-=dt;if(look<=0){look=2+Math.random()*4;u.head.userData.aim=(Math.random()-.5)*2.4}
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
       if(k<0){body.position.y=-.06*Math.sin((k+.5)*2*Math.PI);u.legs.forEach(l=>l.rotation.x=0);return}
       const kk=Math.min(1,k),{from,to}=jump
       p.set(from[0]+(to[0]-from[0])*kk,from[1]+(to[1]-from[1])*kk+Math.sin(kk*Math.PI)*(.4+jump.d*.18),from[2]+(to[2]-from[2])*kk)
       body.rotation.x=-.3*Math.cos(kk*Math.PI);u.legs.forEach((l,i)=>l.rotation.x=Math.sin(kk*Math.PI)*(i<2?-.9:.9))
       if(k>=1){body.rotation.x=0;u.legs.forEach(l=>l.rotation.x=0);if(plan.length){next();return}taken.delete(start);at=end;jump=null;left=25+Math.random()*50}
     }
   })}
}

// Rock hyraxes: plump little brown animals that spend much of the day sunning flat on the warm boulders, heads turning
// to keep watch, and scurry about the ground below in short quick dashes between long stops to nibble. Guesses: how many,
// dash speed (about 1 m/s), how long they bask.
function hyraxActor(x,y,z,a){
 const g=group(scene,x,y,z,a)
 const body=g.userData.body=limb(g,0,0,0,b=>B(b,'#7a6a56',0,.12,0,.12,.11,.18,round))
 g.userData.head=limb(body,0,.15,.15,h=>{B(h,'#6c5d4b',0,0,.03,.07,.07,.07,round)
   B(h,'#231e1b',0,-.008,.097,.019,.012,.012)
   for(const side of [-1,1])B(h,'#16130f',side*.046,.021,.078,.011)
   for(const s of [-1,1])B(h,'#5a4c3c',s*.04,.06,0,.02,.02,.01,round)})
 g.userData.legs=[[-.06,.1],[.06,.1],[-.06,-.1],[.06,-.1]].map(([lx,lz])=>limb(body,lx,.06,lz,l=>L(l,'#6c5d4b',[0,0,0],[0,-.06,0],.025)))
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
function hyraxes(tops,free){
 const look=(g,t,a)=>{const h=g.userData.head;h.rotation.y=.8*Math.sin(t*.35+a.seed)*(Math.sin(t*.13+a.seed*3)>0?1:.2)}
 for(const [x,y,z] of tops)actor(()=>hyraxActor(x,y,z,Math.random()*6.3),g=>(a,t,dt)=>{look(g,t,a);g.userData.body.position.y=.004*Math.sin(t*1.5+a.seed)})
 const poly=[[74,-196],[106,-196],[106,-178],[74,-178],[74,-196]]
 const spot=()=>{for(let i=0;i<40;i++){const x=74+Math.random()*32,z=-196+Math.random()*18;if(free(x,z))return [x,z]}return null}
 let hs=null,hd=1e9
 const pick=()=>{const rc=new T.Raycaster(),O=new T.Vector3(),E=new T.Vector3(),dn=new T.Vector3(0,-1,0),solid=h=>!(h.object.material&&h.object.material.transparent)&&!h.object.isInstancedMesh
   for(let i=0;i<60;i++){const q=spot();if(!q)break;const n=nearest(q[0],q[1]);if(!n||n.d>=hd)continue;const y=H(q[0],q[1])
     rc.set(O.set(q[0],y+3,q[1]),dn);rc.far=3.2;const hit=rc.intersectObjects(scene.children,true).filter(solid)[0];if(hit&&hit.point.y>y+.15)continue
     E.set(n.X,H(n.X,n.Z)+1.6,n.Z);O.set(q[0],y+.15,q[1]);const v=O.clone().sub(E),L=v.length();rc.set(E,v.normalize());rc.far=L-.3;if(rc.intersectObjects(scene.children,true).filter(solid).length)continue
     hd=n.d;hs=q}
   return hs}

 for(let i=0;i<3;i++){const st=spot();if(!st)return;let seat=null;const seatOf=()=>{if(hd===1e9&&!hs){hd=1e8;pick()}return seat=seat||hs&&[hs[0]+Math.cos(i*2.1)*.17,hs[1]+Math.sin(i*2.1)*.17]}
   actor(()=>hyraxActor(st[0],H(...st),st[1],Math.random()*6.3),g=>roamer(g,poly,{speed:1,leg:.08,swing:.6,bob:.01,turn:4,graze:.6,pause:[6,25],space:.25,
     spot:()=>{const p=g.position,u=g.userData;if(!(u.hq>0)&&hyraxMorning()!=null&&seatOf())return seat;for(let i=0;i<20;i++){const q=spot();if(!q)return null;let ok=Math.hypot(q[0]-p.x,q[1]-p.z)<8;for(let k=1;k<6&&ok;k++)ok=free(p.x+(q[0]-p.x)*k/6,p.z+(q[1]-p.z)*k/6);if(ok)return q}return null},
     atGoal:(at,g)=>{const m=hyraxMorning();if(m!=null&&seat&&!(g.userData.hq>0))return Math.hypot(g.position.x-seat[0],g.position.z-seat[1])<1?-(90+Math.random()*90):-(.5+Math.random());return Math.random()<.7?-(30+Math.random()*60):0},
     extra:(g,t,dt,mode,a)=>{const u=g.userData,p=g.position
       if(seat){if(u.hq>0)u.hq-=dt;else{const d=Math.hypot(p.x-seat[0],p.z-seat[1]);if(d>1&&a.az!==null){if(d<(a.hb??1e9)-.3){a.hb=d;a.ht=0}else if((a.ht=(a.ht||0)+dt)>15){u.hq=300;a.hb=null;a.ht=0}}else{a.hb=null;a.ht=0}}}
       if(mode==='look'&&seat&&(a.hm=(a.hm||0)-dt)<=0){a.hm=5;a.az=hyraxMorning()}
       if(mode==='look'&&seat&&a.az!=null&&Math.hypot(p.x-seat[0],p.z-seat[1])<1){const f=Math.min(1,dt*.6);p.x+=(seat[0]-p.x)*f;p.z+=(seat[1]-p.z)*f;p.y=H(p.x,p.z)
         g.rotation.y+=wrapA(a.az-g.rotation.y)*Math.min(1,dt);u.body.position.y+=(-.03-u.body.position.y)*f;u.head.rotation.y*=.95;u.head.rotation.x=-.15;return}
       if(u.body.position.y<-.001)u.body.position.y*=.9
       if(mode==='look')look(g,t,a)}}))}
}

// Binturongs (bearcats): slow, shaggy, flat-footed climbers. They amble about the floor of their enclosure, then haul
// themselves deliberately up a sloping log to a high shelf, gripping with their long tail, and curl up up there to doze
// for a long while before climbing back down head first (they can turn their hind feet backwards to do it). Guesses:
// speeds (about 0.35 m/s on the ground, slower climbing), and how long they rest.
function binturongActor(x,z,a){
 const g=group(scene,x,H(x,z),z,a),k='#1f1d1b';g.scale.setScalar(.95)
 const body=g.userData.body=limb(g,0,0,0,b=>B(b,k,0,.32,0,.18,.2,.36,round))
 g.userData.head=limb(body,0,.4,.3,h=>{B(h,k,0,0,.06,.13,.13,.14,round);B(h,'#9a948a',0,-.02,.18,.07,.06,.07,round);for(const s of [-1,1]){B(h,'#d8d4c8',s*.1,.12,.04,.04,.04,.03,round);B(h,'#aa8254',s*.079,.028,.17,.019);B(h,k,s*.079,.027,.185,.012);for(const i of [-1,1])L(h,'#d8d4c8',[s*.043,-.026,.215],[s*.18,i*.031,.244],.003)}})
 g.userData.legs=[[-.1,.22],[.1,.22],[-.1,-.22],[.1,-.22]].map(([lx,lz])=>limb(body,lx,.3,lz,l=>{L(l,k,[0,0,0],[0,-.26,0],.05);B(l,k,0,-.26,.03,.058,.04,.079)}))
 g.userData.tail=limb(body,0,.32,-.34,t=>mammalTail(t,k,[[0,0,0],[-.025,-.045,-.13],[-.045,-.176,-.31],[0,-.21,-.476],[.045,-.142,-.584],[.055,-.025,-.589],[.036,.013,-.52]],.082,.029))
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
     const roam=roamer(g,poly,{speed:.35,leg:.3,swing:.4,bob:.02,turn:1.2,pause:[5,15],space:1.5,graze:.4,spot,extra:(g,t,dt,mode,a)=>{u.tail.rotation.y=.1*Math.sin(t*.7+a.seed)}})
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
 const body=g.userData.body=limb(g,0,0,0,b=>{B(b,male?'#2c5a4a':c,0,.5,0,.14,.15,.24,round);if(!male)B(b,'#d8d0bc',0,.42,.06,.1,.08,.12,round)})
 g.userData.head=limb(body,0,.58,.16,h=>{
   L(h,n,[0,0,0],[0,.3,.06],.04);B(h,n,0,.32,.08,.05,.05,.06,round)
   L(h,'#8b836e',[0,.31,.123],[0,.3,.18],.018,cone)
   for(const e of [-1,1]){B(h,'#efede0',e*.043,.325,.093,.008,.016,.027);B(h,'#161514',e*.05,.327,.1,.006)}
   for(let k=-2;k<=2;k++){L(h,n,[0,.36,.07],[k*.017,.424,.06],.0025);B(h,n,k*.017,.43,.06,.008,.014,.007)}
 })
 g.userData.legs=[-1,1].map(s=>limb(g,s*.05,.38,0,l=>{
   L(l,'#8a8478',[0,0,0],[0,-.37,.02],.015)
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
   for(const s of [-1,1]){B(q,'#141418',s*.009,.011,.026,.002);B(q,'#3d5a37',s*.004,-.003,-.031,.005,.002,.015)}})
 g.userData.wings=[-1,1].map(s=>limb(b,s*.009,.007,0,l=>B(l,'#777c70',s*.0255,0,-.002,.0255,.0015,.009,round).rotation.y=s*.13))
 g.userData.b=b;return g}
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
   for(const s of [-1,1])B(h,'#0e0d0c',s*.017,.005,.01,.004)
   L(h,'#141414',[0,0,.017],[0,-.004,.037],.005,cone)})
 g.userData.b=b;g.userData.tail=limb(b,0,.031,-.03,l=>B(l,k,0,0,-.032,.014,.004,.033,round))
 g.userData.wings=[-1,1].map(s=>limb(b,s*.019,.044,0,l=>B(l,'#3a3a3e',s*.045,0,-.009,.048,.005,.02,round)))
 return g}
function phoebes(){let ws=null;const rc=new T.Raycaster()
 const perch=()=>{if(!ws){const acts=new Set([...ACTORS].map(q=>q.g));ws=scene.children.filter(o=>{if(acts.has(o))return false;const q=new T.Box3().setFromObject(o);return q.max.x>88&&q.min.x<112&&q.max.z>268&&q.min.z<279})}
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
   Q(b,drake?'#222':'#6b5238',0,.1,-.2,.07,.03,.08)
   const h=group(b,0,.17,.17);B(h,drake?'#1f5a32':'#8a6a48',0,0,0,.055,.06,.065,round);B(h,'#d9a82e',0,-.01,.08,.025,.012,.04,round)
   for(const s of [-1,1]){B(h,'#141414',s*.048,.011,.024,.009);B(b,'#cf7936',s*.054,-.037,-.07,.028,.01,.052)}
   if(drake)B(b,'#f4f1ea',0,.124,.16,.06,.013,.06)})
 g.userData.body=body;g.userData.wings=[-1,1].map(s=>limb(body,s*.086,.09,.042,l=>{
   B(l,drake?'#8b8478':'#7a5a3c',0,0,-.081,.025,.057,.102,round)
   B(l,'#f6f3e9',s*.014,0,-.113,.015,.047,.043);B(l,'#354883',s*.018,0,-.113,.016,.039,.035)}))
 g.userData.spread=(e,flap)=>g.userData.wings.forEach((w,i)=>{
   const s=i?1:-1
   w.scale.z=1+.95*e
   w.rotation.set(0,-s*e*Math.PI/2,s*e*flap,'ZYX')})
 return g}
function ducks(poly,lvl,n){const xs=poly.map(q=>q[0]),zs=poly.map(q=>q[1]),x0=Math.min(...xs),x1=Math.max(...xs),z0=Math.min(...zs),z1=Math.max(...zs)
 const spot=()=>{for(let i=0;i<40;i++){const x=x0+Math.random()*(x1-x0),z=z0+Math.random()*(z1-z0);if(insideBy(x,z,poly,1))return [x,z]}return null}
 for(let k=0;k<n;k++){const st=spot();if(!st)continue
   actor(()=>mallardModel(st[0],lvl-.03,st[1],k%2===0),g=>{let goal=null,wait=Math.random()*5,act=null,at=0
     return (a,t,dt)=>{const u=g.userData,b=u.body;at+=dt
       if(act){const k=at,D=act==='dabble'?4:act==='flap'?2.2:5
         if(act==='dabble'){const e=Math.min(1,k*3,(D-k)*3);b.rotation.x=1.25*e;b.position.y=-.03*e}
         else if(act==='flap'){const e=Math.min(1,k*4,(D-k)*4);b.rotation.x=-.9*e;b.position.y=.06*e;u.spread(Math.max(0,e),.6+.9*Math.sin(k*20))}
         else b.rotation.z=.15*Math.sin(k*2)
         if(k>D){act=null;b.rotation.set(0,0,0);b.position.y=0;u.spread(0,0);wait=1+Math.random()*4}return}
       if(wait>0){wait-=dt;if(wait<=0){const r=Math.random();if(r<.35){act='dabble';at=0}else if(r<.42){act='flap';at=0}else if(r<.55){act='preen';at=0}else goal=spot()}return}
       if(!goal){wait=2;return}
       const dx=goal[0]-g.position.x,dz=goal[1]-g.position.z,d=Math.hypot(dx,dz);if(d<.2){goal=null;wait=2+Math.random()*6;return}
       const want=Math.atan2(dx,dz);g.rotation.y+=wrapA(want-g.rotation.y)*Math.min(1,dt*2)
       const v=.4*Math.max(0,Math.cos(wrapA(want-g.rotation.y)));g.position.x+=Math.sin(g.rotation.y)*v*dt;g.position.z+=Math.cos(g.rotation.y)*v*dt
       b.rotation.z=.03*Math.sin(t*4+a.seed)}})}}
for(const [i,n,x,z] of [[0,3,143,186],[3,3,215,469],[4,2,104,268]])AREA_HOOKS.push([x,z,()=>{const [poly,lvl]=data.water[i];ducks(poly,lvl,n)}])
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
   if(kind==='monarch')for(const z of [-.021,-.009,.009,.023])L(l,edge,[s*.001,.001,0],[s*(z<0?.03:.043),.001,z],.0008)}))
 g.scale.setScalar(span/.10);g.userData.b=b;return g}
function makeFlies(){for(let k=0;k<5;k++){const a=actor(()=>butterflyModel(['monarch','lady','white','white','monarch'][k]),g=>{let land=0,goal=null,ph=Math.random()*9,head=Math.random()*6
   const spot=c=>{for(let i=0;i<30;i++){const x=c.x+(Math.random()-.5)*30,z=c.z+(Math.random()-.5)*30,n=nearest(x,z);if(n.d>1.5&&n.d<5)return [x,z]}return null}
   return (A,t,dt)=>{const c=lifeCam.position,p=g.position,u=g.userData
     if(!goal||Math.hypot(p.x-c.x,p.z-c.z)>40){goal=spot(c);if(!goal)return;p.set(goal[0]+(Math.random()-.5)*6,H(goal[0],goal[1])+1.5,goal[1]+(Math.random()-.5)*6);land=0;return}
     if(land>0){land-=dt;const o=.3+.6*Math.max(0,Math.sin(t*1.3+A.seed));u.wings[0].rotation.z=o;u.wings[1].rotation.z=-o;if(land<=0){goal=spot(c)||goal;p.y+=.05}return}
     ph+=dt*9*Math.PI*2;const fl=Math.sin(ph);u.wings[0].rotation.z=-1.1*fl;u.wings[1].rotation.z=1.1*fl
     const dx=goal[0]-p.x,dz=goal[1]-p.z,d=Math.hypot(dx,dz);head+=wrapA(Math.atan2(dx,dz)-head)*Math.min(1,dt*1.2)+(Math.random()-.5)*dt*6
     const v=.9+.5*Math.sin(t*.7+A.seed);p.x+=Math.sin(head)*v*dt;p.z+=Math.cos(head)*v*dt
     const gy=H(p.x,p.z),want=d<1.2?gy+.35:gy+.7+.6*Math.sin(t*.4+A.seed);p.y+=(want-p.y)*Math.min(1,dt*1.5)+.25*Math.cos(ph)*dt*3
     g.rotation.y=head
     if(d<.4){land=3+Math.random()*7;p.y=gy+.35}}})
   a.always=true;a.far=30}}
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
   L(q,'#5c5245',[0,.013,-.021],[0,.002,-.123],.009,cone)})
 g.userData.legs=[[-1,1],[1,1],[-1,-1],[1,-1]].map(([s,d])=>limb(b,s*.009,.013,d*.021,l=>{
   const elbow=[s*.013,-.003,-d*.009],foot=[s*.018,-.011,d*.005]
   L(l,'#5c5245',[0,0,0],elbow,.004);L(l,'#726355',elbow,foot,.003)
   for(let i=-2;i<=2;i++)L(l,'#584938',foot,[s*(.026+i*.001),-.012,d*.005+i*.003],.0008)}))
 g.userData.b=b;return g}
function makeLizards(){for(let k=0;k<4;k++){const a=actor(lizardModel,g=>{let wait=0,dash=0,push=0,goal=null
   const spot=c=>{for(let i=0;i<30;i++){const x=c.x+(Math.random()-.5)*24,z=c.z+(Math.random()-.5)*24,n=nearest(x,z);if(n.d>1.4&&n.d<3)return [x,z]}return null}
   return (A,t,dt)=>{const c=lifeCam.position,p=g.position,u=g.userData
     if(!goal||Math.hypot(p.x-c.x,p.z-c.z)>30){const s=spot(c);if(!s)return;p.set(s[0],H(s[0],s[1]),s[1]);g.rotation.y=Math.random()*6.3;goal=s;wait=3+Math.random()*8;return}
     u.b.position.y=0;u.b.rotation.x=0
     if(push>0){push-=dt;const k=Math.max(0,Math.sin((2.4-push)*Math.PI*1.6));u.b.position.y=.02*k;u.b.rotation.x=-.25*k;return}
     if(dash>0){dash-=dt;const v=2.5;p.x+=Math.sin(g.rotation.y)*v*dt;p.z+=Math.cos(g.rotation.y)*v*dt;p.y=H(p.x,p.z);g.rotation.y+=Math.sin(t*40)*.03
       u.legs.forEach((l,i)=>l.rotation.y=.8*Math.sin(t*40+(i===0||i===3?0:Math.PI)));if(dash<=0)for(const l of u.legs)l.rotation.y=0;return}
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
   for(const s of [-1,1])B(b,'#151516',s*.052,.043,.237,.011)
   L(b,gull?'#e2b83a':'#1a1a1c',[0,.025,.258],[0,.018,.325],.02,cone)})
 b.scale.setScalar(gull?1:.72)
 b.userData.w=[-1,1].map(k=>limb(b,k*.06,.03,0,p=>{
   B(p,w,k*.151,0,.02,.186,.023,.114,round).rotation.y=-k*.21
   B(p,w,k*.413,0,-.006,.191,.017,.079,round).rotation.y=k*.34
   if(gull)B(p,'#2a2a2a',k*.551,0,-.052,.064,.015,.048).rotation.y=k*.34}))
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
 L(g,c,[0,.04,-.06],[0,.02,-.17],.025);L(g,dk,[0,.02,-.17],[0,.01,-.2],.022)
 u.body=limb(g,0,0,0,b=>B(b,c,0,.14,0,.09,.15,.08,round))
 u.head=limb(u.body,0,.29,0,h=>{B(h,c,0,.03,.015,.065,.06,.07,round);B(h,dk,0,.025,.085,.02,.02,.02,round);for(const e of [-1,1])B(h,dk,e*.045,.055,.05,.012,.012,.012,round)})
 for(const side of [-1,1])B(g,dk,side*.045,.017,.027,.023,.017,.058)
 u.arms=limb(u.body,0,.2,.06,p=>{for(const e of [-1,1])L(p,c,[e*.045,0,0],[e*.04,-.09,.03],.018)})
 return g
}
// Greeting (same fact sheet: "Family group behavior includes grooming, play, and mouth-to-mouth contact (aids recognition
// of individuals in the group)"; photo caption: "Mouth-to-mouth contact between prairie dogs helps family members
// recognize each other"): now and then one scurries over to a neighbour within a few metres, the neighbour turns to meet
// it, and the two crouch nose to nose and press mouths together for a couple of seconds, heads tilted, before the visitor
// scurries home. Estimates: how often (each dog every 1.5-5 minutes or so), the timing, the tilt, scurry speed.
function prairieGreet(me,dt,t){const g=me.g,u=g.userData,p=g.position,G=me.gr,e=Math.min(1,dt*5);G.k+=dt
 const pose=(pt,hx,arm)=>{u.body.rotation.x+=(pt-u.body.rotation.x)*e;u.head.rotation.x+=(hx-u.head.rotation.x)*e;u.arms.rotation.x+=(arm-u.arms.rotation.x)*e;u.body.scale.y=1}
 const walkTo=(X,Y,Z)=>{const dx=X-p.x,dz=Z-p.z,d=Math.hypot(dx,dz);g.rotation.y+=wrapA(Math.atan2(dx,dz)-g.rotation.y)*Math.min(1,dt*8)
   const v=Math.min(d,.65*dt);if(d>1e-3){p.x+=dx/d*v;p.z+=dz/d*v}const f=G.L?1-Math.max(0,Math.hypot(X-p.x,Z-p.z))/G.L:1;p.y=G.y0+(Y-G.y0)*f
   u.body.rotation.x=1.15;u.body.position.y=.02*Math.abs(Math.sin(t*13));u.arms.rotation.x=-.9+.55*Math.sin(t*13);u.head.rotation.x=-.5;u.head.rotation.y*=.8;return d<.02}
 const o=G.o.g.position
 if(G.ph==='go'){const dx=p.x-o.x,dz=p.z-o.z,d=Math.hypot(dx,dz)||1;if(!G.L){G.L=Math.hypot(o.x+dx/d*.41-p.x,o.z+dz/d*.41-p.z);G.y0=p.y}
   if(walkTo(o.x+dx/d*.41,o.y,o.z+dz/d*.41)||G.k>12){G.ph='kiss';G.k=0;u.body.position.y=0;g.rotation.y=Math.atan2(o.x-p.x,o.z-p.z)}return}
 if(G.ph==='kiss'){pose(.5,-.15+.08*Math.sin(t*6),-.5);u.head.rotation.z=.3*Math.min(1,G.k*3);if(G.k>2.4){G.ph='back';G.k=0;G.L=0;u.head.rotation.z=0;G.o.held=Math.min(G.o.held,.6)}return}
 if(G.ph==='back'){if(!G.L){G.L=Math.hypot(me.home[0]-p.x,me.home[2]-p.z);G.y0=p.y}if(walkTo(...me.home)||G.k>12){p.set(...me.home);u.body.position.y=0;g.rotation.y=me.a0;me.gr=null;return true}}}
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
const FENNEC_BUMPS=[[167,477,1.9],[174,478,1.6],[164,481,1.3],[178,480,1],[161.5,474,.9],[171,482,.8],[166,475.5,.45],[168.5,478,.45],[173,476.5,.45],[175,479.5,.45],[165,480,.45],[179,477.5,.4]]
function fennecClear(x0,z0,x1,z1){for(let k=0;k<=10;k++){const x=x0+(x1-x0)*k/10,z=z0+(z1-z0)*k/10;if(typeof DUNES_YARD!=='undefined'&&!insideBy(x,z,DUNES_YARD,.9))return false
   for(const [bx,bz,r] of FENNEC_BUMPS)if(Math.hypot(x-bx,z-bz)<r+.25)return false}return true}
function fennecRun(g,u,t,dt,home,gy){const p=g.position,F=u.fr||(u.fr={goal:null,wait:1.5,ph:0}),awake=fennecAwake(),e=Math.min(1,dt*4),h=u.head
 const atHome=Math.hypot(p.x-home[0],p.z-home[1])<.12;u.st=u.st||0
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
   if(!F.goal){if(F.home&&fennecClear(p.x,p.z,home[0],home[1]))F.goal=[home[0],home[1]]
     else for(let i=0;i<30&&!F.goal;i++){const an=Math.random()*6.3,r=2+Math.random()*4,x=p.x+Math.cos(an)*r,z=p.z+Math.sin(an)*r;if(fennecClear(p.x,p.z,x,z))F.goal=[x,z]}}
   if(F.goal){const dx=F.goal[0]-p.x,dz=F.goal[1]-p.z,d=Math.hypot(dx,dz)
     if(d<.1){p.x=F.goal[0];p.z=F.goal[1];F.goal=null;F.wait=F.home?0:1.5+Math.random()*4.5;F.ph=Math.random()*6}
     else{const want=Math.atan2(dx,dz),off=wrapA(want-g.rotation.y);g.rotation.y+=Math.max(-4*dt,Math.min(4*dt,off));const v=Math.min(d,1.1*dt*Math.max(.2,Math.cos(off)));p.x+=Math.sin(g.rotation.y)*v;p.z+=Math.cos(g.rotation.y)*v;mv=true}}}
 if(mv){F.ph+=dt*13;const sw=.55*Math.sin(F.ph);u.legs[0].rotation.x=u.legs[3].rotation.x=sw;u.legs[1].rotation.x=u.legs[2].rotation.x=-sw;h.rotation.x+=(.05-h.rotation.x)*e;h.rotation.y*=1-e}
 else legsTo(0)
 return true}
function fennecFox(x,z,a){
 actor(()=>{const c='#e3cfa3',g=group(scene,x,H(x,z),z,a),u=g.userData
   g.scale.setScalar(.65)
   B(g,c,0,.18,0,.12,.11,.22,round);u.tail=limb(g,0,.104,-.178,q=>{B(q,c,0,0,-.164,.068,.067,.201,round);B(q,'#4a392e',0,-.013,-.361,.041,.04,.065)})
   for(const e of [-1,1])B(g,c,e*.065,.067,-.099,.05,.067,.095)
   u.head=limb(g,0,.28,.24,h=>{B(h,c,0,0,0,.09,.08,.1,round);B(h,'#f2e6cc',0,-.025,.08,.04,.035,.05,round);B(h,'#2a2420',0,-.02,.13,.012,.01,.01,round);for(const e of [-1,1])B(h,"#241b16",e*.046,.014,.083,.014)})
   u.ears=[-1,1].map(e=>limb(u.head,e*.05,.05,0,q=>L(q,c,[0,0,0],[e*.08,.22,-.02],.045,cone)))
   u.paws=[-1,1].map(e=>limb(g,e*.06,.1,.14,q=>L(q,c,[0,0,0],[0,-.06,.13],.024)));for(const q of u.paws)q.rotation.order='ZXY'
   u.legs=[[-.04,.08],[.04,.08],[-.04,-.08],[.04,-.08]].map(([lx,lz])=>limb(g,lx,.16,lz,q=>{L(q,c,[0,0,0],[0,-.22,0],.018);B(q,'#d6c094',0,-.23,.015,.03,.02,.045)}));for(const l of u.legs)l.visible=false
   return g},
  g=>{const u=g.userData,h=u.head,home=[g.position.x,g.position.z,g.rotation.y],y0=g.position.y-H(x,z),gy=(X,Z)=>H(X,Z)+y0;let gn=20+Math.random()*40,gt=-1,side=1,ear=[0,0],earT=[0,0],en=2
   return (A,t,dt)=>{const e=Math.min(1,dt*3)
     en-=dt;if(en<=0){en=2+Math.random()*5;const i=Math.random()<.5?0:1;earT[i]=(i?1:-1)*(Math.random()*.7-.2)}
     for(let i=0;i<2;i++){ear[i]+=(earT[i]-ear[i])*Math.min(1,dt*6);u.ears[i].rotation.y=ear[i]}
     if(fennecRun(g,u,t,dt,home,gy)){if(gt>=0){gt=-1;gn=30+Math.random()*40;for(const p of u.paws){p.rotation.x=0;p.rotation.z=0}h.rotation.z=0}return}
     h.scale.y=1+.03*Math.sin(t*2.4)
     if(gt<0){gn-=dt;h.rotation.x+=(-.05-h.rotation.x)*e;h.rotation.y+=(.25*Math.sin(t*.13)-h.rotation.y)*e;h.rotation.z*=1-e
       for(const p of u.paws){p.rotation.x*=1-e;p.rotation.z*=1-e}
       if(gn<=0){gt=0;side=Math.random()<.5?0:1;u.groom=1}return}
     gt+=dt;const P=u.paws[side],sd=side?1:-1,ramp=Math.min(1,gt/.8)
     if(gt<5){P.rotation.x+=(-.9-P.rotation.x)*e;h.rotation.x+=(.7+.08*Math.sin(t*14)*ramp-h.rotation.x)*e;h.rotation.y+=(sd*.3-h.rotation.y)*e}
     else if(gt<9.5){const w=(gt-5)%1.5/1.5,up=Math.sin(Math.PI*w);P.rotation.x=-.9-.7*up;P.rotation.z=-sd*.6*up;h.rotation.x+=(.55+.2*up-h.rotation.x)*e;h.rotation.z+=(-sd*.25*up-h.rotation.z)*e;h.rotation.y+=(sd*.2-h.rotation.y)*e}
     else{P.rotation.x*=1-e;P.rotation.z*=1-e;h.rotation.z*=1-e;if(gt>11){gt=-1;gn=45+Math.random()*60;u.groom=0}}}})}
function prairieDogs(list){const dogs=[]
 for(const [x,z,a,up] of list){const y=H(x,z)+(up?.55:.4)
   actor(()=>prairieDogActor(x,y,z,a),g=>{const u=g.userData,a0=a;let mode=up?'sit':'graze',left=4+Math.random()*12,look=0,lk=0,yip=0,yips=0,pitch=up?0:1.25
     const me={g,home:[x,y,z],a0,gr:null,held:0,next:60+Math.random()*200};dogs.push(me)
     return (A,t,dt)=>{
       const e=Math.min(1,dt*4)
       if(me.gr){if(prairieGreet(me,dt,t)){mode='sit';left=4+Math.random()*8;pitch=u.body.rotation.x}return}
       if(me.held>0){me.held-=dt;const w=me.by.g.position;g.rotation.y+=wrapA(Math.atan2(w.x-g.position.x,w.z-g.position.z)-g.rotation.y)*Math.min(1,dt*5)
         u.body.rotation.x+=(.5-u.body.rotation.x)*e;u.arms.rotation.x+=(-.5-u.arms.rotation.x)*e;u.head.rotation.y*=.85;const near=Math.hypot(w.x-g.position.x,w.z-g.position.z)<.5
         u.head.rotation.x+=((near?-.15+.08*Math.sin(t*6+1):-.05)-u.head.rotation.x)*e;u.head.rotation.z+=((near?-.3:0)-u.head.rotation.z)*e;u.body.scale.y=1;yip=0
         if(me.held<=0){u.head.rotation.z=0;g.rotation.y=a0;mode='sit';left=3+Math.random()*6;pitch=u.body.rotation.x}return}
       left-=dt;me.next-=dt
       if(me.next<=0&&yip<=0){me.next=90+Math.random()*210;const c=dogs.filter(o=>o!==me&&!o.gr&&!(o.held>0)&&!o.busy&&Math.hypot(o.home[0]-x,o.home[2]-z)<3.4);if(c.length){const o=c[Math.random()*c.length|0];me.gr={o,ph:'go',k:0};o.held=16;o.by=me;return}}
       if(yip>0){yip-=dt;const k=1.15-yip,r=k<.3?Math.sin(k/.3*Math.PI/2):k<.7?1:Math.max(0,1-(k-.7)/.45)
         u.body.rotation.x=-.3*r;u.body.scale.y=1+.2*r;u.arms.rotation.x=-2.6*r;u.head.rotation.x=-.9*r;u.head.rotation.y*=.8
         if(yip<=0){u.body.scale.y=1;if(--yips>0)yip=1.15}return}
       if(left<=0){if(mode==='sit'&&Math.random()<.12){yip=1.15;yips=1+(Math.random()<.4);left=3+Math.random()*6}
         else{mode=Math.random()<.55?'sit':'graze';left=mode==='sit'?8+Math.random()*17:6+Math.random()*14;if(mode==='graze')g.rotation.y=a0+(Math.random()-.5)*2}}
       pitch+=((mode==='sit'?.05:1.25)-pitch)*e;u.body.rotation.x=pitch;u.arms.rotation.x+=((mode==='sit'?0:-.9)-u.arms.rotation.x)*e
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
       B(b,'#7a5c3c',e*.038,.07,-.01,.012,.05,.035,round)
       for(const j of [-1,0,1]){
         B(b,pale,e*.049,.07+j*.018,-.011,.003,.004,.006)
         B(b,br,e*.013,.052+j*.016,.048,.011,.003,.003)
       }
     }
   })
   u.head=limb(u.body,0,.135,0,h=>{B(h,br,0,.02,0,.042,.038,.04,round);for(const e of [-1,1]){B(h,'#efe8d8',e*.017,.034,.03,.016,.006,.01,round);B(h,'#e8c84a',e*.017,.02,.035,.01,.01,.006,round);B(h,'#1a1612',e*.017,.02,.04,.005,.005,.003,round)}
     B(h,'#efe8d8',0,0,.036,.02,.008,.006,round);L(h,'#8f8a78',[0,.012,.04],[0,.002,.048],.004,cone)})
   return g},g=>{const u=g.userData;let look=1+Math.random()*3,lk=0,bob=0,nb=15+Math.random()*30,preen=0,np=30+Math.random()*50
   return (A,t,dt)=>{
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
   L(t,c,[0,0,.026],[0,.05,-.06],.021)
   B(t,'#7a6a58',0,.067,-.087,.042,.048,.107,round).rotation.x=.34
   B(t,'#907d69',0,.086,-.147,.033,.038,.069).rotation.x=.17
 })
 g.userData.legs=[[-.03,.07],[.03,.07],[-.035,-.07],[.035,-.07]].map(([lx,lz])=>limb(body,lx,-.02,lz,l=>{
   B(l,c,0,0,0,.018,.038,lz<0?.034:.021)
   L(l,c,[0,0,0],[0,-.042,.006],.01);B(l,'#584333',0,-.041,.014,.014,.009,.027)
 }))
 return g
}
function squirrels(ax,az){
 const ok=(x,z)=>{const n=nearest(x,z);return n&&n.d>1.6&&n.d<6}
 const pick=()=>{for(let i=0;i<40;i++){const x=ax+(Math.random()-.5)*24,z=az+(Math.random()-.5)*24;if(ok(x,z))return [x,z]}return null}
 const burrow=pick();if(!burrow)return
 const poly=[[ax-12,az-12],[ax+12,az-12],[ax+12,az+12],[ax-12,az+12],[ax-12,az-12]]
 for(let i=0;i<3;i++){const st=pick();if(!st)return
   actor(()=>squirrelActor(st[0],st[1],Math.random()*6.3),g=>{
     const u=g.userData,body=u.body;let up=0,flick=0,mode='roam',left=30+Math.random()*60,gone=0
     const spot=()=>{const p=g.position;for(let j=0;j<20;j++){const q=pick();if(!q)return null;let good=Math.hypot(q[0]-p.x,q[1]-p.z)<6;for(let k=1;k<5&&good;k++)good=ok(p.x+(q[0]-p.x)*k/5,p.z+(q[1]-p.z)*k/5);if(good)return q}return null}
     const roam=roamer(g,poly,{speed:.9,leg:.05,swing:.7,bob:.03,turn:5,graze:.6,pause:[2,8],space:.4,spot,extra:(g,t,dt,mode,a)=>{
       if(mode==='walk'){body.position.y=.07+.04*Math.abs(Math.sin(t*14));u.legs.forEach((l,j)=>l.rotation.x=.8*Math.sin(t*14+(j<2?0:Math.PI)))}
       const sit=mode==='look'&&Math.sin(t*.6+a.seed)>0;up+=((sit?1:0)-up)*Math.min(1,dt*6)
       body.rotation.x=-1.2*up;body.position.y+=.05*up;u.head.rotation.x=1.1*up
       if(mode==='graze')u.head.rotation.x=.4+.1*Math.sin(t*12)
       flick-=dt;if(flick<=0)flick=1+Math.random()*3;u.tail.rotation.x=(flick<.2?-.6:-.2)-.4*up}})
     return (a,t,dt)=>{
       const p=g.position;left-=dt
       if(mode==='roam'){roam(a,t,dt);if(left<=0)mode='home';return}
       if(mode==='home'){const dx=burrow[0]-p.x,dz=burrow[1]-p.z,d=Math.hypot(dx,dz);g.rotation.y=Math.atan2(dx,dz);const v=Math.min(d,2.5*dt);p.x+=dx/(d||1)*v;p.z+=dz/(d||1)*v;p.y=H(p.x,p.z)
         body.position.y=.07+.05*Math.abs(Math.sin(t*18));body.rotation.x=0;u.legs.forEach((l,j)=>l.rotation.x=.9*Math.sin(t*18+(j<2?0:Math.PI)))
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
function hoofedActor(x,z,kind,a){
 const sg=kind==='soemmerring',s={zebra:1,eland:1.25,gazelle:.62,soemmerring:.62}[kind],c={zebra:'#f1efe8',eland:'#b98b5c',gazelle:'#c79a62',soemmerring:'#d4b07c'}[kind],dk='#1f1d1c',g=group(scene,x,H(x,z),z,a);g.scale.setScalar(s);g.userData.kind=kind
 const zebra=kind==='zebra',eland=kind==='eland',slim=!zebra&&!eland,white='#f4efe6'
 const body=g.userData.body=limb(g,0,0,0,b=>{
   if(zebra)zebraCoat(b,c,dk)
   else if(eland){B(b,c,0,1,0,.36,.39,.85,round);B(b,c,0,1.18,.36,.28,.25,.36,round)}
   else{
     B(b,c,0,1.12,0,.24,.28,.68,round);B(b,white,0,1.01,0,.22,.19,.6,round)
     if(sg)B(b,white,0,1.09,-.54,.19,.24,.18,round)
     else for(const sign of [-1,1])B(b,'#3b2a20',sign*.18,1.04,0,.055,.048,.43,round)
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
   }else L(n,c,[0,0,0],[0,.59,.53],r)
   if(eland)B(n,'#ad794c',0,.035,.24,.056,.24,.14,round).rotation.x=.65
   const h=group(n,0,.59,.65);h.rotation.x=.105
   if(zebra){
     const face=group(h);face.rotation.x=-pi/2
     hoofHide(face,[[.21,0,.002,.002,c],[.16,0,.097,.116,dk,.018],[.105,0,.125,.143,c,.028],
       [.067,0,.132,.152,dk,.049],[.015,-.004,.126,.146,c,.053],[-.019,-.009,.124,.142,dk,.048],
       [-.056,-.013,.12,.136,c,.037],[-.09,-.023,.112,.128,dk,.025],[-.123,-.031,.106,.118,c,.025],
       [-.15,-.034,.1,.111,dk,.022],[-.174,-.037,.101,.111,c,.016],[-.215,-.039,.099,.102,dk,.012],
       [-.239,-.04,.095,.094,c,.01],[-.303,-.04,.078,.073,c]])
   }else{B(h,c,0,0,0,.126,.147,.22,round);B(h,c,0,-.035,.17,.099,.103,.18,round)}
   B(h,'#332f2c',0,-.04,.312,.095,.083,.08)
   for(const sx of [-1,1]){
     B(h,c,sx*.1,.18,-.09,.042,.114,.045,round).rotation.z=-sx*.37
     if(zebra)B(h,c,sx*.081,.12,-.083,.041,.058,.05)
     if(zebra){
       B(h,dk,sx*.117,.212,-.057,.029,.075,.021).rotation.z=-sx*.37
       B(h,'#120f0e',sx*.127,.035,.05,.017)
       B(h,'#ddd4c9',sx*.141,.041,.054,.004)
     }
     if(sg)B(h,'#4a3826',sx*.085,.02,.105,.033,.044,.16)
     B(h,dk,sx*.116,.035,.05,.024);B(h,dk,sx*.05,-.016,.374,.015)
     if(eland)L(h,'#3a332c',[sx*.05,.12,-.06],[sx*.12,.6,-.2],.04,cone)
     if(slim){
       L(h,dk,[sx*.05,.12,-.06],[sx*.12,.39,-.23],.036)
       L(h,dk,[sx*.12,.39,-.23],[sx*(sg?.055:.16),.65,-.21],.034,cone)
     }
   }})
 const width=slim?.14:.195,r=slim?.042:.058
 g.userData.legs=[[-width,.48],[width,.48],[-width,-.48],[width,-.48]].map(([lx,lz])=>zebra?stripedLeg(body,lx,lz,1,c,c,true):limb(body,lx,1,lz,l=>{
   B(l,c,0,-.1,0,r*2,.29,r*(lz<0?3:2.2),round)
   L(l,c,[0,-.18,0],[0,-.94,0],r)
   B(l,c,0,-.49,0,r*1.27)
   for(const sign of [-1,1])B(l,dk,sign*r*.64,-.95,.024,r*.62,.05,.09)
 }))
 g.userData.tail=limb(body,0,1.19,slim?-.58:-.72,t=>{
   if(zebra){
     L(t,c,[0,0,0],[0,-.2,-.147],.036)
     L(t,dk,[0,-.2,-.147],[0,-.46,-.191],.028)
     B(t,dk,0,-.49,-.193,.049,.175,.051).rotation.x=.112
   }else{L(t,c,[0,0,0],[0,-.36,-.17],.029);B(t,dk,0,-.42,-.18,.053,.15,.049)}
 })
 return g
}
// Zebras dust-bathe: now and then one stops, folds its legs, lies down and rolls onto its side, rocking back and forth
// with its legs kicking in the air to scratch its back in the dirt, then heaves itself up again. Guesses: how often
// (here every few minutes per zebra) and the timing.
function dust(g,t,dt,mode,a){const u=g.userData,b=u.body,L=u.legs,D=13
 if(u.due==null)u.due=60+Math.random()*240
 if(u.roll==null){u.due-=dt;return}
 u.roll+=dt;if(u.roll>D){u.roll=null;u.due=120+Math.random()*240;b.rotation.z=0;return}
 const k=u.roll,down=Math.min(1,k/1.5,(D-k)/1.5),side=k<2.5||k>D-2.5?0:Math.min(1,(k-2.5)/1.2,(D-2.5-k)/1.2)
 b.position.y=-.72*down+.5*side;b.rotation.z=side*(1.85+.45*Math.sin(k*3.2));u.head.rotation.x=.3*down
 for(let i=0;i<4;i++)L[i].rotation.x=down*(i<2?-1.6:1.5)*(1-side)+side*.6*Math.sin(k*6+i)}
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
const dustStart=(at,g)=>{const u=g.userData;if(u.due!=null&&u.due<=0&&u.roll==null){u.roll=0;return 13.2}return 0}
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
function plainsHerd(p,herd,free,trees){
 const xs=p.map(q=>q[0]),zs=p.map(q=>q[1]),x0=Math.min(...xs),x1=Math.max(...xs),z0=Math.min(...zs),z1=Math.max(...zs),mates=[]
 const rnd=()=>{for(let i=0;i<60;i++){const x=x0+Math.random()*(x1-x0),z=z0+Math.random()*(z1-z0);if(free(x,z))return [x,z]}return null}
 const near=()=>{if(!mates.length||Math.random()<.15)return rnd();let cx=0,cz=0;for(const m of mates){cx+=m.position.x;cz+=m.position.z}cx/=mates.length;cz/=mates.length
   for(let i=0;i<30;i++){const x=cx+(Math.random()-.5)*16,z=cz+(Math.random()-.5)*16;if(free(x,z))return [x,z]}return rnd()}
 const home=rnd();if(!home)return
 let foal=false;const spook={next:180+Math.random()*240,dir:0,id:0},zeb=[]
 const grEnd=g=>{const u=g.userData,o=u.gr&&u.gr.o;u.gr=null;if(o&&o.userData.gr&&o.userData.gr.o===g)o.userData.gr=null}
 const groom=(g,t,dt)=>{const u=g.userData,q=g.position
   if(!u.gr){if(!(u.mv<.05)||u.roll!=null||Math.random()>=dt/90)return false
     const o=zeb.find(z=>z!==g&&!z.userData.gr&&z.userData.mv<.05&&z.userData.roll==null&&q.distanceTo(z.position)<9);if(!o)return false
     const dur=20+Math.random()*25;u.gr={o,lead:true,s:Math.random()<.5?1:-1,left:dur+15,go:15,ph:0};o.userData.gr={o:g,lead:false,left:dur+15};return true}
   const G=u.gr,o=G.o,ou=o.userData,fx=Math.sin(o.rotation.y),fz=Math.cos(o.rotation.y);G.left-=dt;if(G.left<=0||!ou.gr){grEnd(g);return false}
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
     const R=roamer(g,p,{...o,leg:1,swing:.32,bob:.03,graze:1.9,turn:1,space:2.2,spot:near,atGoal:kind==='zebra'?dustStart:kind==='gazelle'?stotStart:null,extra:(g,t,dt,mode,a)=>{
       sw-=dt;if(sw<=0)sw=2+Math.random()*5;u.tail.rotation.z=sw<.8?.5*Math.sin(t*9):0;u.tail.rotation.x=-.1
       if(kind==='zebra'){if(u.roll==null)plantHooves(g);dust(g,t,dt,mode,a)}if(kind==='gazelle')stot(g,dt,free)}})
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
   if(kind==='zebra'&&k===0&&!foal){foal=true;actor(()=>{const g=hoofedActor(st[0]+1.5,st[1]+1,kind,Math.random()*6.3);g.scale.setScalar(.62);return g},g=>{const u=g.userData,mom=ac.g,fs={},side=Math.random()<.5?1:-1;let sw=0,nn=60+Math.random()*120,ns=0,still=0,mx=0,mz=0
     const base=follower(g,mom,{stride:1.05,speed:1.3,swing:.36,off:[1.4,-.3],state:fs,extra:(g,t,dt,mode)=>{plantHooves(g);sw-=dt;if(sw<=0)sw=1.5+Math.random()*4;u.tail.rotation.z=sw<.8||ns>0?.6*Math.sin(t*10):0
       u.head.rotation.x=mode==='walk'?0:.25+.15*Math.sin(t*.3);u.head.rotation.y=mode==='walk'?0:.5*Math.sin(t*.4)}})
     return (a,t,dt)=>{const m=mom.position,d=Math.hypot(m.x-mx,m.z-mz);mx=m.x;mz=m.z;still=d<.005?still+dt:0;nn-=dt
       if(ns<=0&&nn<=0&&still>3&&!mom.userData.gr&&mom.userData.roll==null){ns=25+Math.random()*20;nn=180+Math.random()*240}
       if(ns>0&&(still<.5||mom.userData.roll!=null)){ns=0;nn=Math.max(nn,60)}
       if(ns>0)ns-=dt;fs.off=ns>0?[.44*side,-.12]:null;fs.face=ns>0?Math.atan2(-.8*side,-.6):0
       base(a,t,dt)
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
function kangarooActor(x,z,a,s){
 const fur='#8a7a6a',pale='#cdbfae',dark='#3b322c',g=group(scene,x,H(x,z),z,a);g.scale.setScalar(s)
 const body=g.userData.body=limb(g,0,.5,0,b=>{B(b,fur,0,.08,-.02,.16,.17,.19,round);B(b,fur,0,.27,.01,.13,.22,.15,round);B(b,fur,0,.45,.04,.09,.12,.1,round);B(b,pale,0,.27,.07,.09,.2,.1,round)
   for(const sx of [-1,1])g.userData['arm'+sx]=limb(b,sx*.07,.45,.1,q=>{L(q,fur,[0,0,0],[0,-.2,.07],.025);B(q,dark,0,-.2,.08,.02,.015,.03,round)})})
 const head=g.userData.head=limb(body,0,.56,.06,h=>{B(h,fur,0,.06,.04,.075,.075,.09,round);B(h,fur,0,.03,.14,.045,.04,.07,round);B(h,dark,0,.045,.205,.022,.018,.014,round)
   for(const sx of [-1,1]){B(h,dark,sx*.055,.09,.09,.012);B(h,fur,sx*.04,.17,-.01,.025,.075,.014,round);B(h,pale,sx*.04,.17,.002,.015,.055,.006,round)}})
 g.userData.hind=[-1,1].map(sx=>limb(g,sx*.1,.5,-.02,q=>{B(q,fur,0,-.09,.059,.087,.179,.118,round).rotation.x=-.52;L(q,fur,[0,0,0],[0,-.25,.16],.068);L(q,fur,[0,-.25,.16],[0,-.45,-.07],.035);B(q,dark,0,-.475,.07,.035,.02,.19,round)}))
 g.userData.tail=limb(g,0,.4,-.12,q=>{L(q,fur,[0,.04,.04],[0,-.26,-.45],.06);L(q,fur,[0,-.26,-.45],[0,-.38,-.85],.032);B(q,fur,0,-.26,-.45,.045,.045,.045,round)})
 g.userData.legs=[]
 return g
}
function kangarooLife(g,t,dt,mode,a){
 const u=g.userData,body=u.body,head=u.head,[hl,hr]=u.hind,tail=u.tail,p=g.position,s=g.scale.x
 if(a.kx==null){a.kx=p.x;a.kz=p.z;a.hd=0}
 const moved=Math.hypot(p.x-a.kx,p.z-a.kz);a.kx=p.x;a.kz=p.z
 if(mode!==a.km){a.km=mode;a.lz=mode==='look'&&Math.random()<.35;a.st=2+Math.random()*3}
 a.lw=Math.max(0,Math.min(1,(a.lw||0)+(a.lz&&mode==='look'?dt/1.5:-dt/1)));u.lounge=a.lw
 let pitch=.45,hy=0,lift=0,leg=0,tl=0,arm=.15,hx=null
 if(mode==='walk'&&moved>0){a.hd+=moved;const q=(a.hd/(1.25*s))%1,air=Math.min(1,q/.72)
   lift=q<.72?.3*s*Math.sin(Math.PI*air):0;leg=.5*Math.cos(2*Math.PI*q);tl=-.22*Math.cos(2*Math.PI*q);pitch=1.12+.08*Math.sin(2*Math.PI*q);arm=.5}
 else if(mode==='graze'){a.st-=dt;if(a.st<=0)a.st=2.5+Math.random()*4
   const sp=a.st<.8?Math.sin(Math.PI*a.st/.8):0;if(a.st<.8){const v=.42*s*dt/.8*(.5+.5*Math.cos(Math.PI*(a.st/.8-.5)));const nx=p.x+Math.sin(g.rotation.y)*v,nz=p.z+Math.cos(g.rotation.y)*v;if(trunkGap(nx,nz)>.4*s){p.x=nx;p.z=nz;a.kx=nx;a.kz=nz}}
   pitch=1.3-.12*sp;leg=-.55*sp;lift=.05*s*sp;arm=-.25;tl=.05;hx=-pitch+1.45+.05*Math.sin(t*6)}
 else{pitch=a.lz?.45:.22+.05*Math.sin(t*.3+a.seed);hx=-pitch+.05*Math.sin(t*.5);hy=head.rotation.y}
 const e=Math.min(1,dt*(mode==='walk'?10:3))
 a.kp=(a.kp==null?pitch:a.kp)+(pitch-(a.kp==null?pitch:a.kp))*e;body.rotation.x=a.kp
 hl.rotation.x=hr.rotation.x=hl.rotation.x+(leg-hl.rotation.x)*Math.min(1,dt*12);tail.rotation.x+=(tl-tail.rotation.x)*Math.min(1,dt*10)
 for(const k of [-1,1])u['arm'+k].rotation.x+=(arm-u['arm'+k].rotation.x)*e
 head.rotation.x=hx!=null?hx:-a.kp*.7+head.rotation.x*.3
 const ear=.3*Math.sin(t*1.7+a.seed*5);head.children.length
 p.y=H(p.x,p.z)+lift
 if(a.lw>0){const k=a.lw*a.lw*(3-2*a.lw),sd=Math.sin(a.seed*7)>0?1:-1
   body.rotation.z=sd*1.25*k;body.position.y=.5-.3*k;body.position.x=-sd*.12*k;body.rotation.x=a.kp*(1-k)+.25*k
   for(const l of u.hind){l.rotation.z=sd*1.1*k;l.position.y=.5-.32*k}tail.rotation.z=sd*.5*k;head.rotation.z=-sd*1.05*k;head.rotation.x=.1*k+head.rotation.x*(1-k)}
 else if(body.rotation.z){body.rotation.z=0;body.position.set(0,.5,0);for(const l of u.hind){l.rotation.z=0;l.position.y=.5}tail.rotation.z=0;head.rotation.z=0}
 kangarooGroom(u,t,dt,mode,a)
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
 if(!u.bx){if(!u.male||mode==='walk'||u.lounge>.1)return false;u.bn=(u.bn??60+Math.random()*120)-dt;if(u.bn>0)return false;u.bn=20
   const o=herd.find(h=>h!==g&&h.userData.male&&!h.userData.bx&&h.userData.km&&h.userData.km!=='walk'&&!(h.userData.lounge>.1)&&h.position.distanceTo(p)<6);if(!o)return false
   const q=o.position,d=Math.hypot(p.x-q.x,p.z-q.z)||1,r=.8*(g.scale.x+o.scale.x)/2,to=[q.x+(p.x-q.x)/d*r,q.z+(p.z-q.z)/d*r];if(trunkGap(to[0],to[1])<.5)return false
   const dur=8+Math.random()*6;u.bx={o,lead:1,go:8,to,dur,k:0};o.userData.bx={o:g,lead:0,dur,k:0};u.bn=240+Math.random()*240;o.userData.bn=240+Math.random()*240;return true}
 const B=u.bx,o=B.o,ob=o.userData.bx;if(!ob||ob.o!==g){u.bx=null;u.boxing=0;return false}
 const q=o.position,face=Math.atan2(q.x-p.x,q.z-p.z);g.rotation.y+=wrapA(face-g.rotation.y)*Math.min(1,dt*4);p.y=H(p.x,p.z)
 if(B.lead&&B.go>0){B.go-=dt;const dx=B.to[0]-p.x,dz=B.to[1]-p.z,d=Math.hypot(dx,dz);if(d>.05&&B.go>0){const v=Math.min(d,.9*dt);p.x+=dx/d*v;p.z+=dz/d*v;p.y=H(p.x,p.z)+.04*g.scale.x*Math.abs(Math.sin(t*9));return true}B.go=0}
 if(!B.lead&&ob&&o.userData.bx.lead&&o.userData.bx.go>0)return true
 B.k+=dt;const w=Math.max(0,Math.min(1,B.k/.8,(B.dur-B.k)/.8)),body=u.body,head=u.head,s=g.scale.x,ph=B.lead?0:1.7
 body.rotation.x=.45*(1-w)-.05*w;a.kp=body.rotation.x;p.y=H(p.x,p.z)+.13*s*w
 for(const k of [-1,1]){const arm=u['arm'+k],c=Math.sin(t*6.5+ph+(k>0?Math.PI:0));arm.rotation.x=.15*(1-w)+(-1.55+.5*c)*w;arm.rotation.z=-k*.2*w}
 head.rotation.x=-.4*w;head.rotation.y=.35*Math.sin(t*1.4+ph)*w;u.tail.rotation.x=.18*w;u.boxing=w>.5?1:0
 for(const l of u.hind)l.rotation.x*=1-Math.min(1,dt*5)
 if(B.k>=B.dur){u.bx=null;u.boxing=0;if(o.userData.bx&&o.userData.bx.o===g){o.userData.bx=null;o.userData.boxing=0}}
 return true}
AREA_HOOKS.push([35,48,()=>{const r=data.rails.find(q=>Math.abs(q[1][0][0]+15.08)<.2&&Math.abs(q[1][0][1]-66.11)<.2);if(!r)return
 const poly=[...r[1],r[1][0]],herd=[]
 for(const [x,z,a,s] of [[55,40,2.2,1.1],[50,44,1.4,.95],[40,48,-.6,1],[30,55,.5,.9],[62,38,3,.8]])if(insideBy(x,z,poly,1))
   roam(()=>{const g=kangarooActor(x,z,a,s);g.userData.male=s>=1;herd.push(g);return g},poly,{speed:2.6,stride:1.25,swing:0,bob:0,graze:.6,pause:[8,25],turn:2.5,space:1.5,
     extra:(g,t,dt,mode,a)=>{if(kangarooBox(g,t,dt,mode,a,herd))return;kangarooLife(g,t,dt,mode,a)},rise:g=>{const b=g.userData.bx;return b?(b.lead&&b.go>0?b.go:Math.max(.3,b.dur-b.k))+.3:g.userData.lounge>.2?1.6:0}})}])

// Red-cheeked gibbons (OpenStreetMap node "Red-cheeked Gibbon" at -66.9,174.7, in the stand of tall trees north of the
// side path; no enclosure outline in OSM): ropes strung between six of the trees about four metres up, with a small
// platform at each tree, the way zoos rig gibbon habitats. Gibbons brachiate: hanging by one hand, the body swings
// forward like a pendulum under the grip and the free hand catches the rope a stride ahead, hand over hand, about a
// metre and a half a second. They sit on the platforms looking about, or hang by one arm from the rope. The male is
// black with buff cheeks, the female golden with a black cap. Guesses: the habitat layout (rope network, heights), the
// pair (plus a youngster), timings; real gibbons also leap and brachiate much faster.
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
function gibbonActor(x,y,z,female,s){
 const c=female?'#d8b57a':'#1f1c1b',face='#2a2420',g=group(scene,x,y,z,0);g.rotation.order='YXZ';g.scale.setScalar(s)
 const rig=g.userData.rig=limb(g,0,.92,0,q=>{B(q,c,0,-.76,0,.1,.17,.09,round)
   B(q,c,0,-.62,0,.132,.084,.082,round)
   B(q,c,0,-.555,.012,.064,.095,.064,round)
   for(const side of [-1,1])B(q,c,side*.057,-.87,0,.047,.064,.057)})
 g.userData.head=limb(rig,0,-.52,.02,h=>{B(h,c,0,.06,0,.075,.08,.075,round)
   for(const side of [-1,1])B(h,face,side*.073,.05,0,.016,.023,.012)
   B(h,face,0,.045,.06,.048,.05,.025,round);for(const side of [-1,1])B(h,'#0f0d0c',side*.019,.064,.082,.009)
   if(female)B(h,'#161413',0,.12,-.01,.065,.03,.065,round);else for(const sx of [-1,1])B(h,'#d9c49a',sx*.055,.03,.05,.028,.04,.02,round)})
 g.userData.mouth=limb(g.userData.head,0,.025,.083,q=>B(q,'#2a0f0f',0,0,0,.022,.026,.01,round));g.userData.mouth.visible=false
 g.userData.arms=[-1,1].map(sx=>limb(rig,sx*.11,-.6,0,q=>{const elbow=[sx*.034,-.3,-.028]
   B(q,c,0,-.075,0,.042,.128,.046)
   L(q,c,[0,0,0],elbow,.03);B(q,c,...elbow,.034);L(q,c,elbow,[0,-.59,.02],.024)
   B(q,face,0,-.604,.02,.027,.04,.019)
   for(let i=-1;i<=1;i++)B(q,face,i*.014,-.636,.033,.008,.027,.012)}))
 g.userData.lgs=[-1,1].map(sx=>limb(rig,sx*.06,-.9,0,q=>{B(q,c,0,-.068,.026,.048,.104,.053)
   L(q,c,[0,-.1,.043],[0,-.3,.02],.026);B(q,face,0,-.31,.05,.025,.015,.05,round)}))
 return g
}
AREA_HOOKS.push([-64,168,()=>{
 const T=[[-74,175],[-69,174],[-62,169],[-56,167],[-65,164],[-70,168]],cx=-66,cz=170
 const N=T.map(([x,z])=>{const d=Math.hypot(cx-x,cz-z),px=x+(cx-x)/d*.55,pz=z+(cz-z)/d*.55,y=H(x,z)+4.2;B(scene,'#7a5a3a',px,y-.04,pz,.95,.08,.95,box);return [px,y,pz]})
 const E=[[0,1],[1,2],[2,3],[3,4],[4,5],[5,0],[1,5]],nb=N.map((_,i)=>E.filter(e=>e.includes(i)).map(e=>e[0]===i?e[1]:e[0]))
 for(const [i,j] of E){const a=N[i],b=N[j];L(scene,'#5a4632',[a[0],a[1]+.9,a[2]],[b[0],b[1]+.9,b[2]],.02)}
 for(const [k,female,s] of [[0,false,1],[3,true,.95],[4,true,.7]])actor(()=>{const [x,y,z]=N[k];return gibbonActor(x,y,z,female,s)},g=>{
   const u=g.userData,[al,ar]=u.arms,rig=u.rig,R=.82*g.scale.x
   let at=k,to=-1,mode='sit',left=3+Math.random()*8,sw=0,n=1,Ls=1.3,hand=1,face=Math.atan2(-62-N[k][0],185-N[k][2])
   return (a,t,dt)=>{
     if((a.gc=(a.gc||0)-dt)<=0){a.gc=5;a.dawn=s>.9&&gibbonDawn()}
     if(mode==='sit'||mode==='hang'){left-=dt;if(a.dawn)left=Math.max(left,2)
       const [x,y,z]=N[at]
       if(mode==='sit'){g.position.set(x,y,z);g.rotation.x+=(0-g.rotation.x)*Math.min(1,dt*6);g.rotation.y+=wrapA(face+.6*Math.sin(t*.13+a.seed)-g.rotation.y)*Math.min(1,dt*2);rig.position.set(0,.92,0)
         for(const l of u.lgs)l.rotation.x+=(-1.45-l.rotation.x)*Math.min(1,dt*5);al.rotation.x+=(-1.2-al.rotation.x)*Math.min(1,dt*5);ar.rotation.x+=(-1.1-ar.rotation.x)*Math.min(1,dt*5)
         u.head.rotation.y=.8*Math.sin(t*.5+a.seed*3)*Math.max(0,Math.sin(t*.21+a.seed));u.head.rotation.x=-.1}
       else{const b=N[to<0?nb[at][0]:to],d=Math.hypot(b[0]-x,b[2]-z),f=.55/d;g.position.set(x+(b[0]-x)*f,y+.9+(b[1]-y)*f,z+(b[2]-z)*f);g.rotation.y=Math.atan2(b[0]-x,b[2]-z)+1.3;g.rotation.x=.08*Math.sin(t*1.1+a.seed)
         rig.position.set(-.11,0,0);ar.rotation.x=-Math.PI;al.rotation.x+=(-.25-al.rotation.x)*Math.min(1,dt*4);for(const l of u.lgs)l.rotation.x=-.25+.15*Math.sin(t*1.1+a.seed);u.head.rotation.y=.7*Math.sin(t*.4+a.seed)}
       gibbonSing(u,t,dt,a,female,a.dawn)
       if(left<=0){if(mode==='sit'&&Math.random()<.25){mode='hang';left=5+Math.random()*8}else{const c=nb[at];to=c[Math.floor(Math.random()*c.length)];mode='go';sw=0;const A=N[at],Bn=N[to],len=Math.hypot(Bn[0]-A[0],Bn[1]-A[1],Bn[2]-A[2]);n=Math.max(2,Math.round(len/1.3));Ls=len/n}}
       return}
     const A=N[at],Bn=N[to],len=n*Ls,th0=Math.asin(Math.min(.95,Ls/2/R));sw+=dt/.9;const k2=Math.floor(sw),uu=sw-k2
     if(k2>=n){at=to;to=-1;mode='sit';left=6+Math.random()*16;face=Math.atan2(-62-N[at][0],185-N[at][2]);return}
     const gs=(k2+.5)/n,gx=A[0]+(Bn[0]-A[0])*gs,gy=A[1]+.9+(Bn[1]-A[1])*gs,gz=A[2]+(Bn[2]-A[2])*gs
     g.position.set(gx,gy,gz);g.rotation.y=Math.atan2(Bn[0]-A[0],Bn[2]-A[2]);g.rotation.x=th0*Math.cos(Math.PI*uu)
     const grip=k2%2?al:ar,free=k2%2?ar:al;rig.position.set(k2%2?.11:-.11,0,0);u.head.rotation.y*=.9;u.head.rotation.x=-.25
     grip.rotation.x=-Math.PI;free.rotation.x=uu<.45?-.5:-.5-1.9*Math.sin(Math.PI/2*(uu-.45)/.55)
     for(const l of u.lgs)l.rotation.x=-.5+.35*Math.cos(Math.PI*uu);gibbonSing(u,t,dt,a,female,false)}})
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
 const body=g.userData.body=limb(g,0,-.4,0,b=>{B(b,fur,0,0,0,.14,.12,.25,round);B(b,'#a08a6a',0,.05,0,.1,.06,.18,round)})
 g.userData.head=limb(body,0,-.02,.24,h=>{B(h,fur,0,0,.05,.085,.08,.085,round);B(h,'#d9cbb0',0,-.015,.11,.06,.055,.03,round);for(const sx of [-1,1])B(h,'#3a2c22',sx*.03,0,.135,.02,.012,.008,round);B(h,'#4a3a2e',0,-.03,.14,.015,.01,.01,round)})
 g.userData.lmb=[[-1,-.15],[-1,.15],[1,-.15],[1,.15]].map(([sx,z])=>limb(body,sx*.1,.05,z,q=>{L(q,fur,[0,0,0],[0,.36,0],.036);for(const c of [-1,1])L(q,'#2a221c',[c*.012,.35,0],[c*.012,.4,.03],.007)}))
 return g
}
AREA_HOOKS.push([-180,162,()=>{
 const A=[-182.2,159.3],Bp=[-179.6,165.6],ya=H(...A),yb=H(...Bp),top=2.6,bark='#6b5139'
 for(const [x,z,y] of [[A[0],A[1],ya],[Bp[0],Bp[1],yb]])L(scene,bark,[x,y,z],[x,y+top+.25,z],.09)
 L(scene,bark,[A[0],ya+top,A[1]],[Bp[0],yb+top,Bp[1]],.06);L(scene,bark,[A[0]+.2,ya+.9,A[1]+.4],[A[0]+1.1,ya+top-.05,A[1]+2.3],.045)
 for(let k=0;k<4;k++)B(scene,'#5f8f45',Bp[0]+.25*Math.sin(k*1.7),yb+top-.15-.12*k,Bp[1]-.35+.15*Math.cos(k*2.3),.2,.16,.2)
 const len=Math.hypot(Bp[0]-A[0],Bp[1]-A[1]),head=Math.atan2(Bp[0]-A[0],Bp[1]-A[1])
 {const dx=(Bp[0]-A[0])/len,dz=(Bp[1]-A[1])/len,C=[[-1,-1],[-1,1],[1,1],[1,-1],[-1,-1]].map(([e,n])=>{const q=e<0?A:Bp,x=q[0]+dx*e*1.1-dz*n*1.4,z=q[1]+dz*e*1.1+dx*n*1.4;return [x,H(x,z),z]})
   for(let i=0;i<4;i++){const [x,y,z]=C[i],[u,w,v]=C[i+1];L(scene,'#4a3a2c',[x,y,z],[x,y+.95,z],.04);L(scene,'#4a3a2c',[x,y+.9,z],[u,w+.9,v],.025);L(scene,'#4a3a2c',[x,y+.45,z],[u,w+.45,v],.02)}}
 actor(()=>slothActor(A[0]+(Bp[0]-A[0])*.3,ya+top+(yb-ya)*.3,A[1]+(Bp[1]-A[1])*.3),g=>{const u=g.userData,L4=u.lmb,body=u.body,hd=u.head
   let s=.3*len,dir=1,mode='sleep',left=40+Math.random()*80,ph=0,k=0,scN=30+Math.random()*60,sc=-1,scD=0,scI=1
   return (a,t,dt)=>{
     const f=s/len;g.position.set(A[0]+(Bp[0]-A[0])*f,ya+(yb-ya)*f+top,A[1]+(Bp[1]-A[1])*f)
     g.rotation.y+=wrapA(head+(dir<0?Math.PI:0)-g.rotation.y)*Math.min(1,dt*.15)
     if(mode==='move'){const v=.06;ph+=dt/7;s+=dir*v*dt;const end=dir>0?len-.35:.35
       L4.forEach((l,i)=>{const q=(ph+[0,.25,.5,.75][i])%1,a0=.32;l.rotation.x=q<.8?a0-2*a0*q/.8:-a0+2*a0*(q-.8)/.2;l.rotation.z=q>=.8?(i<2?-1:1)*.25*Math.sin(Math.PI*(q-.8)/.2):0})
       hd.rotation.x+=(.35-hd.rotation.x)*Math.min(1,dt*.3);hd.rotation.y=.25*Math.sin(t*.12);body.rotation.z=.04*Math.sin(ph*2*Math.PI)
       if((dir>0&&s>=end)||(dir<0&&s<=end)){mode=dir>0?'eat':'sleep';left=mode==='eat'?25+Math.random()*25:60+Math.random()*120}}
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
