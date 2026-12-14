// Living zoo: animals that walk around their habitats. An actor is one animal baked into its own small meshes (a body,
// plus one mesh per swinging leg and one for the head) so it can move every frame. Actors are dropped when their map
// tile unloads and rebuilt with it. The roamer walks an animal to random spots inside its real (OpenStreetMap) habitat
// outline, swinging its legs in a diagonal gait, then pauses to graze, look around or, for secretarybirds, stamp.
// Speeds, stride lengths and pause times are guesses tuned by eye.
const ACTORS=new Set()
let tileActors=null,lifeClock=0
function limb(parent,x,y,z,build){const keep=parts.splice(0),p=group(parent,x,y,z);build(p);bake(p);parts.push(...keep);return p}
function actor(build,brain){
 const keep=parts.splice(0),g=build();bake(g);parts.push(...keep)
 g.traverse(m=>{if(m.isMesh)m.castShadow=false})
 const a={g,brain:brain(g),seed:Math.random()*9};ACTORS.add(a);if(tileActors)tileActors.push(a);return a
}
function dropActors(list){for(const a of list){ACTORS.delete(a);a.g.removeFromParent();a.g.traverse(m=>{if(m.isMesh){m.geometry.dispose();m.material.dispose()}})}}
function lifeTick(t,cam){
 const dt=Math.min(.1,t-(lifeClock||t));lifeClock=t
 for(const a of ACTORS){const g=a.g,d=Math.hypot(g.position.x-cam.position.x,g.position.z-cam.position.z);g.visible=d<120;if(d<120)a.brain(a,t,dt)}
}
function insideBy(x,z,p,m){return inside(x,z,p)&&inside(x+m,z,p)&&inside(x-m,z,p)&&inside(x,z+m,p)&&inside(x,z-m,p)}
function roamer(g,poly,o={}){
 const {speed=.6,pause=[2,7],stride=1.4,swing=.45,bob=.03,graze=0,stomp=false,turn=1.6}=o,legs=g.userData.legs||[],head=g.userData.head
 const xs=poly.map(q=>q[0]),zs=poly.map(q=>q[1]),x0=Math.min(...xs),x1=Math.max(...xs),z0=Math.min(...zs),z1=Math.max(...zs)
 const spot=()=>{for(let i=0;i<40;i++){const x=x0+Math.random()*(x1-x0),z=z0+Math.random()*(z1-z0);if(insideBy(x,z,poly,1))return [x,z]}return null}
 let goal=null,wait=Math.random()*5,mode='look',phase=0,hx=0,hy=0
 const lift=g.position.y-H(g.position.x,g.position.z)
 return (a,t,dt)=>{
   const e=Math.min(1,dt*3)
   if(wait>0){
     wait-=dt;for(const l of legs)l.rotation.x*=1-e
     if(stomp&&mode==='stomp'&&legs[0])legs[0].rotation.x=-.9*Math.max(0,Math.sin(t*5))
     hx=mode==='graze'?graze:0;hy=mode==='look'?.7*Math.sin(t*.45+a.seed):0
   }else{
     if(!goal)goal=spot()
     if(!goal){wait=4;return}
     const dx=goal[0]-g.position.x,dz=goal[1]-g.position.z
     if(Math.hypot(dx,dz)<.4){goal=null;wait=pause[0]+Math.random()*(pause[1]-pause[0]);const r=Math.random();mode=stomp&&r<.4?'stomp':graze&&r<.6?'graze':'look';return}
     const want=Math.atan2(dx,dz),off=Math.atan2(Math.sin(want-g.rotation.y),Math.cos(want-g.rotation.y))
     g.rotation.y+=Math.max(-turn*dt,Math.min(turn*dt,off))
     const v=speed*dt*Math.max(.15,Math.cos(off)),nx=g.position.x+Math.sin(g.rotation.y)*v,nz=g.position.z+Math.cos(g.rotation.y)*v
     if(!inside(nx,nz,poly)){goal=null;return}
     phase+=v/stride*Math.PI*2;g.position.x=nx;g.position.z=nz;g.position.y=H(nx,nz)+lift+bob*Math.abs(Math.sin(phase))
     legs.forEach((l,i)=>l.rotation.x=swing*Math.sin(phase+(legs.length===2?i*Math.PI:(i===0||i===3)?0:Math.PI)))
     hx=.07*Math.sin(phase*2);hy=0
   }
   if(head){head.rotation.x+=(hx-head.rotation.x)*e;head.rotation.y+=(hy-head.rotation.y)*e}
 }
}
function roam(build,poly,o){return actor(build,g=>roamer(g,poly,o))}
function legsOf(g,c,hip,len,w,feet,hoof){return feet.map(([x,z])=>limb(g,x,hip,z,p=>{L(p,c,[0,0,0],[0,-len,0],w);if(hoof)B(p,hoof,0,-len+.03,.03,w*1.1,.04,w*1.5,round)}))}

function camelActor(x,z,a){
 const c='#b88f5f',g=group(scene,x,H(x,z),z,a)
 B(g,c,0,1.45,0,.42,.42,.95,round);B(g,c,0,1.95,0,.3,.35,.42,round);L(g,c,[0,1.5,-.92],[0,.9,-1.05],.04)
 g.userData.head=limb(g,0,1.6,.8,p=>{L(p,c,[0,0,0],[0,.5,.35],.13);B(p,c,0,.55,.55,.13,.15,.32,round);B(p,'#6e5033',0,.52,.82,.1,.1,.07,round);for(const s of [-1,1])B(p,c,s*.09,.67,.4,.035,.06,.035,round)})
 g.userData.legs=legsOf(g,c,1.3,1.3,.08,[[-.25,.6],[.25,.6],[-.25,-.6],[.25,-.6]],'#8a6a48')
 return g
}
function ibexActor(x,z,a,male){
 const c='#a88a62',g=group(scene,x,H(x,z),z,a)
 B(g,c,0,.7,0,.2,.22,.48,round);B(g,'#e8dcc6',0,.56,0,.15,.06,.38,round)
 g.userData.head=limb(g,0,.8,.38,p=>{L(p,c,[0,0,0],[0,.22,.12],.07);B(p,c,0,.24,.22,.08,.09,.16,round)
   if(male){B(p,'#4a3a2a',0,.1,.3,.05,.12,.05,round);for(const s of [-1,1])for(let k=0;k<6;k++){const t=k/5;B(p,'#6a5a46',s*.05,.34+Math.sin(t*2.2)*.3,.12-t*.5,.035,.04,.04)}}
   else for(const s of [-1,1])L(p,'#6a5a46',[s*.04,.32,.17],[s*.05,.52,.07],.02)})
 g.userData.legs=legsOf(g,c,.6,.6,.04,[[-.13,.32],[.13,.32],[-.13,-.32],[.13,-.32]],'#3a3028')
 return g
}
function pigActor(x,z,a,c,band,crest){
 const g=group(scene,x,H(x,z),z,a)
 B(g,c,0,.42,0,.26,.26,.5,round)
 if(crest)for(let k=0;k<6;k++)L(g,'#2a2420',[0,.66,.4-k*.14],[0,.82,.35-k*.14],.025)
 g.userData.head=limb(g,0,.42,.38,p=>{B(p,c,0,0,.12,.17,.18,.24,round);B(p,'#3a302a',0,-.04,.34,.08,.07,.05,round);B(p,band,0,-.02,.24,.15,.05,.06,round);for(const s of [-1,1])B(p,c,s*.1,.18,.07,.04,.07,.03,round)})
 g.userData.legs=legsOf(g,c,.32,.32,.05,[[-.15,.3],[.15,.3],[-.15,-.3],[.15,-.3]])
 return g
}
function wombatActor(x,z,a){
 const c='#7d6c5a',g=group(scene,x,H(x,z),z,a)
 B(g,c,0,.32,0,.36,.3,.5,round)
 g.userData.head=limb(g,0,.33,.4,p=>{B(p,c,0,0,.08,.24,.22,.22,round);B(p,'#3a302a',0,-.03,.28,.1,.08,.06,round);for(const s of [-1,1]){B(p,c,s*.12,.2,.06,.06,.07,.04,round);B(p,'#1e1a18',s*.1,.05,.22,.025)}})
 g.userData.legs=legsOf(g,c,.2,.2,.08,[[-.2,.3],[.2,.3],[-.2,-.3],[.2,-.3]])
 return g
}
function devilActor(x,z,a){
 const c='#1d1b1a',g=group(scene,x,H(x,z),z,a)
 B(g,c,0,.25,0,.18,.17,.34,round);Q(g,'#ece6dc',0,.3,.2,.3,.06,.05).rotation.x=.3;L(g,c,[0,.25,-.3],[0,.15,-.55],.05)
 g.userData.head=limb(g,0,.3,.3,p=>{B(p,c,0,0,.06,.15,.14,.16,round);B(p,'#3a2a2a',0,-.05,.2,.07,.06,.06,round);for(const s of [-1,1])B(p,'#d98a8a',s*.09,.13,.03,.05,.06,.02,round)})
 g.userData.legs=legsOf(g,c,.16,.16,.05,[[-.1,.2],[.1,.2],[-.1,-.2],[.1,-.2]])
 return g
}
function tortoiseActor(x,z,a){
 const g=group(scene,x,H(x,z),z,a)
 B(g,'#3f3a31',0,.55,0,.62,.45,.78,round);B(g,'#58503f',0,.3,0,.66,.12,.8,round)
 g.userData.head=limb(g,0,.35,.62,p=>{L(p,'#7a6f5c',[0,0,0],[0,.1,.4],.11);B(p,'#7a6f5c',0,.12,.48,.12,.1,.15,round)})
 g.userData.legs=legsOf(g,'#6e6453',.32,.32,.13,[[-.45,.45],[.45,.45],[-.45,-.45],[.45,-.45]])
 return g
}
function secretaryActor(x,z,a){
 const c='#b9bcbc',g=group(scene,x,H(x,z),z,a)
 B(g,c,0,.78,0,.18,.2,.34,round);B(g,'#222',0,.74,-.3,.12,.1,.3,round)
 g.userData.head=limb(g,0,.9,.18,p=>{L(p,c,[0,0,0],[0,.22,.06],.05);B(p,c,0,.26,.08,.08,.08,.1,round);B(p,'#e2732a',0,.25,.15,.05,.05,.06,round);for(let k=0;k<5;k++)L(p,'#1d1d1d',[0,.28,.04],[(k-2)*.04,.42,-.13-k*.02],.012)})
 g.userData.legs=[-1,1].map(s=>limb(g,s*.07,.64,0,p=>L(p,'#1d1d1d',[0,0,0],[0,-.64,0],.025)))
 return g
}
