// Only the current zoo frame owns steering. A plan supplies waypoints to
// the normal tap-to-walk controller. No camera teleport or direct transform
// is used while walking. A jump is always an explicit user action.
const VisitGuide=(()=>{
 const byId=id=>document.getElementById(id)
 const bar=byId('visitBar'),title=byId('visitTitle'),hint=byId('visitHint'),button=byId('visitGo')
 const plan=()=>gameHost?.planner?.guide
 let dismissed=false
 function status(){
   const p=cam.position
   return plan()?.state(p.x,p.z)
 }
 function pause(){
   plan()?.pause()
   if(goal?.planned)goal=null
 }
 function interrupt(){
   pause()
   plan()?.travel()
 }
 function draw(){
   const active=plan()
   bar.hidden=!active||dismissed||guide.open||gameHost?.menuOpen||!!skyRide||ZooLifts.active||
     ZooTours.active||ZooDay.watching||!!window.ZooHands?.seated
   if(bar.hidden)return
   const s=status()
   const approaching=s.stage==='walking'&&s.direction
   const name=approaching?s.text+' · '+s.remaining:s.stage==='preview'&&!s.complete?'Preview · '+s.text:s.text
   const caption=approaching||s.watch||s.hint
   if(title.textContent!==name)title.textContent=name
   if(hint.textContent!==caption)hint.textContent=caption
   if(button.textContent!==s.button)button.textContent=s.button
 }
 function show(){
   dismissed=false
   if(entryCue)endEntryCue()
   draw()
 }
 function turnAtStop(id){
   const look=gameHost.planner.lookAt(id)
   if(!look)return
   const {x,z}=cam.position
   faceDirection(Math.atan2(look[0]-x,z-look[1])*180/pi,gameHost.planner.angle(id))
 }
 function goTo(id,point){
   if(id==='gate')jump(0)
   else {
     const dir=gameHost.planner.lookAt(id)
     aim(...point,...dir,null,gameHost.planner.angle(id),true)
   }
 }
 function preview(i){
   const active=plan(),leg=active?.trip.legs[i]
   if(!leg)return
   goTo(leg.to,leg.line.at(-1))
   active.preview(i)
   show()
 }
 function previewTurn(){
   const active=plan(),s=status()
   if(!s||s.at||s.away)return
   const t=s.nextTurn
   if(!t){preview(s.index);return}
   const post=t.sign&&ZooSigns.posts.find(p=>p.id===t.sign)
   const distance=post?Math.hypot(post.x-t.point[0],post.z-t.point[1]):Infinity
   const focus=distance<26?[post.x,post.z]:t.look
   const rise=distance<26?H(post.x,post.z)-H(...t.point)+1.35:0
   const pitch=distance<26?Math.atan2(rise,distance):-.04
   aim(...t.point,...focus,null,pitch,true)
   active.previewTurn(t)
   show()
 }
 function run(walkFromHere=false){
   if(ZooLifts.active)return
   const active=plan(),s=status()
   if(!s)return
   if(s.complete){gameHost.planner.open();return}
   if(s.turn&&walkFromHere!==true){previewTurn();return}
   if(s.stage==='walking')pause()
   else if(s.away){
     goTo(s.next.from,s.next.line[0])
     active.reset(s.next.index)
   }else{
     if(ZooTours.active||ZooDay.watching||skyRide)return
     if(window.ZooHands?.seated&&!ZooHands.stand())return
     goal=null;signTurn=null
     active.begin(cam.position.x,cam.position.z)
   }
   show()
 }
 function steer(dt,manual){
   const active=plan()
   if(active?.stage==='turn'&&(manual||goal||walker.jumps))pause()
   if(active?.stage!=='walking'){
     if(goal?.planned)goal=null
     return
   }
   if(manual||goal&&!goal.planned||walker.jumps||ZooTours.active||ZooDay.watching||
       window.ZooHands?.seated||window.ZooHands?.held?.big||gameHost.explorer?.active){
     pause()
     return
   }
   goal=active.step(cam.position.x,cam.position.z,dt)
   if(goal)signTurn=null
   else if(active.stage==='arrived'){
     turnAtStop(active.leg.to)
     gameHost.planner.arrived()
   }
 }
 function observe(delta){
   const active=plan()
   if(!active||ZooTours.active||ZooDay.watching)return
   const before=active.stage
   active.observe(cam.position.x,cam.position.z,delta)
   if(before!==active.stage)gameHost.planner.arrived()
 }
 function trail(c){
   const s=status()
   if(!s)return false
   c.save();c.lineJoin=c.lineCap='round'
   for(const [color,width] of [['#164733',10],['#f5c947',6]]){
     c.strokeStyle=color;c.lineWidth=width;line(c,s.next.line)
   }
   c.restore()
   return true
 }
 function mapInfo(){
   const s=status(),link=byId('visitLink'),walkTitle=byId('walkTitle')
   if(!walkTitle.dataset.base)walkTitle.dataset.base=walkTitle.textContent
   walkTitle.textContent=s?s.text+' · '+s.hint:walkTitle.dataset.base
   link.href=gameHost?.planner?.url()||'../zoo.html?walk=giraffes'
   link.textContent=s?'Take your plan to the zoo ↗':'Plan a real zoo visit ↗'
   return s
 }
 function install(){
   if(!gameHost)return
   button.onclick=()=>run()
   byId('visitInfo').onclick=()=>gameHost.planner.open()
   byId('visitClose').onclick=()=>{pause();dismissed=true;draw()}
   gameHost.walkGuide={run,show,status,preview,previewTurn,pause,
     refresh(){if(goal?.planned)goal=null;draw()},
     get busy(){return !!(skyRide||ZooLifts.active||ZooTours.active||ZooDay.watching||window.ZooHands?.held?.big)}
   }
 }
 return {install,steer,interrupt,observe,draw,pause,trail,mapInfo}
})()
