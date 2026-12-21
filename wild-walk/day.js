// Published Pacific times and map links in docs/zoo/shows.md. The performance,
// seats, and bus excerpt are EarthSkip interpretations, not a live Zoo feed.
const ZooDay=(()=>{
 const events=[
   {time:720,title:'Africa Rocks Encounter',where:'Africa Rocks Stage',stop:7},
   {time:780,title:'Wildlife Ambassadors',where:'Rady Ambassador Presentation Area',stop:24},
   {time:840,title:'Wildlife Wonders',where:'Wegeforth Bowl'}
 ]
 const headline=events[2],duration=60
 const byId=id=>document.getElementById(id)
 const toast=byId('showToast'),bar=byId('showBar'),action=byId('showAction')
 const clock=new Intl.DateTimeFormat('en-US',{timeZone:'America/Los_Angeles',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',second:'2-digit',hourCycle:'h23'})
 function local(now,override){
   const p=Object.fromEntries(clock.formatToParts(now).map(v=>[v.type,+v.value]))
   const minute=override!=null&&Number.isFinite(+override)?Math.round((((+override%24)+24)%24)*3600)/60:p.hour*60+p.minute+p.second/60+(now%1000)/60000
   return {date:p.year+'-'+p.month+'-'+p.day,minute}
 }
 function time(m){
   const h=Math.floor(m/60)
   return (h%12||12)+':'+String(Math.floor(m%60)).padStart(2,'0')+(h<12?' AM':' PM')
 }
 const wallTime=()=>gameHost?.rideTime??Date.now()
 const now=()=>local(wallTime(),gameHost?.zooHour)
 // A preview is opt-in. Share its start, never a pause or a stop command.
 function joinable(){
   if(!gameHost?.riders)return null
   const time=wallTime()
   let latest=null
   for(const [,tag] of gameHost.riders('zp:')){
     if(!/^zp:[a-z0-9]{8,10}$/.test(tag))continue
     const start=parseInt(tag.slice(3),36)
     if(start<=time && time-start<(duration-2)*1000 && start>latest)latest=start
   }
   return latest
 }
 const dueAt=m=>events.find(e=>m>=e.time-10&&m<e.time)
 let reminders=true,due=null,ack='',hideAt=0,checkAt=0,context='',show=null,venue=null,liveStart=null
 let lastMinute=-1,clockLabel=null,labels=[],alertMinutes=0
 const tracking=byId('showTrack')
 function updateLabels(m){
   lastMinute=Math.floor(m)
   clockLabel.textContent=time(m)+' · San Diego time'
   labels.forEach(({event,label})=>{
     const delta=event.time-lastMinute
     const status=delta>10?'':delta>0?' · In '+delta+' min':delta===0?' · Now':' · Earlier today'
     label.textContent=time(event.time)+status
   })
 }
 const key='earthskip.zoo.showReminders'
 function init(){
   if(gameHost){
     gameHost.zooClock=()=>time(now().minute)
     gameHost.previewTag=()=>show?.preview!=null&&!show.finished?'zp:'+show.preview.toString(36):''
   }
   try{reminders=localStorage.getItem(key)!=='off'}catch{}
   byId('openShows').onclick=open
   byId('showClose').onclick=leave
   toast.onclick=()=>{if(due&&performance.now()<hideAt)open();else interact()}
   tracking.onclick=()=>{if(show)show.follow=!show.follow}
 }
 function notify(event){
   if(due===event)return
   due=event
   gameHost?.showAlert?.(!!due)
   toast.hidden=true
 }
 function acknowledge(){
   if(due)ack=now().date+'/'+due.time
   notify(null)
 }
 function card(title){
   acknowledge()
   const add=openGuideCard()
   add('h2',title,'signHeading')
   const button=(text,fn,cls='tourChoice')=>{
     const b=add('button',text,cls)
     b.type='button';b.onclick=fn
     return b
   }
   return {add,button}
 }
 function open(){
   const {add,button}=card('Today at the Zoo')
   const m=now().minute
   clockLabel=add('p','','tourKicker')
   labels=[]
   for(const event of events){
     const b=button('',()=>event===headline?bowlMenu():talk(event),'tourChoice showListing')
     labels.push({event,label:add('span','','showTime',b)})
     add('strong',event.title,'',b)
     add('small',event.where,'',b)
   }
   updateLabels(m)
   button('Ride the double-decker',busMenu,'signMap')
   const toggle=button('',()=>{
     reminders=!reminders
     try{localStorage.setItem(key,reminders?'on':'off')}catch{}
     if(reminders){ack='';checkAt=0}
     label()
   })
   function label(){
     toggle.textContent='10-minute reminders · '+(reminders?'On':'Off')
     toggle.setAttribute('aria-pressed',reminders)
   }
   label()
   add('p','Reminders appear while you’re at the zoo in EarthSkip. Wildlife Wonders has a playable preview. Other talks link to nearby habitats.','signNote')
   const a=add('a','Check the Zoo’s daily listings ↗','tourLink')
   a.href='https://zoo.sandiegozoo.org/activities/wildlife-presentations';a.target='_blank';a.rel='noopener'
 }
 function talk(e){
   const {add,button}=card(e.title)
   add('p',time(e.time)+' · '+e.where,'tourKicker')
   add('p',e.stop===7?'The Zoo introduces wildlife ambassadors at Africa Rocks. Explore the nearby penguin habitat in the game.':'The Zoo presents climbing and crawling animals at Basecamp. In the game, try the water globe and explore Spineless Marvels.','signNote')
   button('Explore '+data.stops[e.stop][0],()=>jump(e.stop),'signMap')
   button('All showtimes',open)
 }
 function bowlMenu(){
   const {add,button}=card('Wildlife Wonders')
   add('p','Wegeforth Bowl · 2:00 PM','tourKicker')
   add('p','General seating opens at 1:50 PM. Take a seat to catch the scheduled performance or play the one-minute preview anytime. Our birds and flight paths are illustrative.','signNote')
   button('Choose a seat',seats,'signMap')
   button('Walk in from Centennial Plaza',entrance)
   button('Take the bus tour first',busMenu)
   button('All showtimes',open)
 }
 function busMenu(){
   const {add,button}=card('Guided Bus Tour')
   add('p','Upper deck · Choose a window','tourKicker')
   add('p','The real sightseeing loop takes about 35 minutes. Ride a narrated canyon segment here and return to Front Street. Board during the same countdown to ride together. If your window is taken, you’ll get another open seat.','signNote')
   for(const side of [-1,1])button(side<0?'Left window':'Right window',()=>ZooTours.startBus(side))
   button('All showtimes',open)
 }
 function returnFromBus(){
   aim(128,184,122,184)
   const {add,button}=card('Back on Front Street')
   add('p','Walk toward the entrance, turn toward Reptile Walk and follow Centennial Plaza to the Bowl. Or take a shortcut.','signNote')
   button('Go to Wegeforth Bowl',entrance,'signMap')
   button('Choose a seat',seats)
   button('Walk from here',()=>guide.close())
 }
 function entrance(){aim(118.32,397.92,118,435,null,-.12)}
 function seats(){
   const {add,button}=card('Find a seat')
   add('p','Wildlife Wonders · 2:00 PM','tourKicker')
   add('p','Drag to look around. Stand up to leave your seat.','signNote')
   for(const [row,side,label] of [[0,-1,'Front · Close to the stage'],[6,1,'Middle · Center aisle'],[12,-1,'Back · Panoramic view']]){
     button(label,()=>seat(row,side))
   }
   button('Back to show',bowlMenu)
 }
 function seat(row,side){
   const z=435-radius(row),x=118+1.83*side
   aim(118,z,118,435)
   const prior=chase
   if(prior&&gameHost)viewMode.click()
   cam.position.set(118,H(118,z)+1.65,z)
   roadHeight=H(118,z);spawnCheck=false
   // Try the next place on the bench before sending a friend to a different row.
   if(![x,x+.84*side,x+1.68*side].some(u=>ZooHands.bowlSeat(u,z,floor(row),Math.atan2(u-118,z-435)))){
     if(prior&&gameHost)viewMode.click()
     seats()
     signCard.prepend(Object.assign(document.createElement('p'),{textContent:'Seat occupied. Please pick another.'}))
     return
   }
   pitch=Math.atan2(80.25-cam.position.y,radius(row))
   show={prior,preview:null,finished:false,follow:!matchMedia('(prefers-reduced-motion: reduce)').matches}
   tracking.hidden=true
   bar.hidden=false
   build()
   updateUI()
   action.onclick=()=>{
     if(!show)return
     if(show.preview!=null&&!show.finished){show.preview=null;nextLight=0;return}
     show.preview=joinable()??wallTime();show.finished=false;nextLight=0
   }
 }
 function leave(){
   if(!show)return
   const prior=show.prior
   show=null;bar.hidden=true;nextLight=0
   cam.zoom=1;cam.updateProjectionMatrix()
   pitch=-.16;yaw=pi
   if(ZooHands.seated)ZooHands.stand(true)
   if(prior!==chase&&gameHost)viewMode.click()
   if(venue)venue.cast.visible=false
 }
 function travel(){leave();toast.hidden=true;context='';checkAt=0}
 function location(){
   const p=cam.position
   return p.z>396&&p.z<420&&Math.abs(p.x-118)<3?'Wegeforth Bowl':''
 }
 function interact(){
   if(show||skyRide||ZooTours.active||ZooHands.seated)return false
   if(location()){seats();return true}
   if(nearBus()){busMenu();return true}
   return false
 }
 function nearBus(){
   const p=cam.position
   return Math.abs(p.x-128)<4&&p.z>175&&p.z<201
 }
 function tick(ms){
   const p=cam.position
   if(show&&!ZooHands.seated)leave()
   const paused=guide.open||gameHost?.menuOpen
   if(ms>=checkAt){
     checkAt=ms+500
     const {date,minute}=now()
     if(clockLabel?.isConnected&&Math.floor(minute)!==lastMinute)updateLabels(minute)
     const event=reminders?dueAt(minute):null
     if(!event||date+'/'+event.time===ack)notify(null)
     else if(!paused&&!document.hidden&&event!==due){
       notify(event)
       hideAt=ms+12000
     }
     if(due)alertMinutes=due.time-Math.floor(minute)
     if(minute>=headline.time&&minute<headline.time+duration/60){
       if(liveStart==null)liveStart=ms-(minute-headline.time)*60000
     }else{
       if(liveStart!=null&&show&&show.preview==null)show.finished=true
       liveStart=null
     }
   }
   const offer=paused||show||ZooTours.active||skyRide||ZooHands.seated?'':location()?'Choose seats · Wildlife Wonders':nearBus()?'Board the double-decker':''
   const text=due&&ms<hideAt&&!paused&&!show&&!ZooTours.active?due.title+' in '+alertMinutes+' min':offer
   if(text!==context||toast.hidden!==!text){toast.textContent=text;context=text;toast.hidden=!text}
   const near=Math.hypot(p.x-118,p.z-435)<105
   if(near&&!venue)build()
   if(!venue)return
   venue.root.visible=near
   if(!near)return
   const preview=show?.preview!=null
   const start=preview?show.preview:liveStart
   const t=start==null?-1:((preview?wallTime():ms)-start)/1000
   const playing=t>=0&&t<duration
   venue.cast.visible=playing
   venue.audience.visible=playing||!!show
   if(playing&&!paused&&lifeCam)perform(t,ms)
   if(!show)return
   if(t>=duration&&!show.finished){show.finished=true;nextLight=0}
   const title=playing?(preview?'Wildlife Wonders · Preview':'Wildlife Wonders · 2 PM'):show.finished?'Thanks for visiting':'Wegeforth Bowl'
   const caption=playing?commentary(t):show.finished?'The presentation has ended.':'Starts at 2 PM San Diego time. Preview anytime.'
   tracking.hidden=!playing||chase
   const trackText=show.follow?'Free look':'Follow'
   if(tracking.textContent!==trackText)tracking.textContent=trackText
   if((!playing||chase||!show.follow)&&cam.zoom!==1){
     cam.zoom=1;cam.updateProjectionMatrix()
     if(!playing){pitch=-.16;yaw=pi}
   }
   const command=playing&&preview?'Stop':joinable()!=null?'Join show':show.finished?'Replay':'Play now'
   action.hidden=playing&&!preview
   for(const [node,value] of [[byId('showName'),title],[byId('showCaption'),caption],[action,command]])if(node.textContent!==value)node.textContent=value
 }
 // Fan centered on the old bowl in aerial.jpg. The central public aisle
 // joins path 151. Smooth the incline under the estimated bleacher tiers.
 const radius=i=>17+i, floor=i=>79.32+i*.47
 function prepare(){
   data.paths.push(['Wegeforth Bowl',2.5,false,[[118.32,397.92],[118,404],[118,411],[118,418]]])
   for(let x=85;x<=151;x++)for(let z=403;z<=444;z++){
     const d=Math.hypot(x-118,z-435)
     if(d>32)continue
     const h=d<16?78.6:Math.min(86.05,floor(d-17)-.26)
     const i=(z+300)*1001+x+480
     heights[i]=Math.round(Math.min(heights[i],h*100))
     if(Math.abs(x-118)<2&&z<=419)heights[i]=Math.round(Math.min(86.04,floor(418-z)-.06)*100)
   }
   data.trees=data.trees.filter(([x,z])=>!(Math.abs(x-118)<3&&z>400&&z<420)&&Math.hypot(x-118,z-435)>14)
 }
 function build(){
   if(venue)return
   const root=group(scene),cast=group(root),audience=group(root)
   const saved=seed
   // Keep visitor and scenic random choices separate.
   const rail='#84372c',metal='#b2bfb5',deck='#c8ba99'
   for(let row=0;row<=12;row++){
     const d=radius(row),y=floor(row),count=Math.ceil(d*.59)
     for(const s of [-1,1])for(let i=0;i<count;i++){
       const gap=1.27/d,a=s*(gap+(i+.5)*(1.21-gap)/count)
       const w=(1.21-gap)*d/count+.04
       const q=group(root,118+S(a)*d,y,435-C(a)*d,-a)
       Q(q,deck,0,-.37,0,w+.07,.74,1.02)
       Q(q,metal,0,.44,0,w,.08,.39)
       Q(q,'#647570',0,.2,0,.082,.42,.29)
       Q(q,metal,0,.73,-.197,w,.24,.052)
       if(i===0||i===count-1){
         const u=s*(i===0?-.45:.45)*w
         L(q,rail,[u,0,-.4],[u,.94,-.4],.033)
         L(q,rail,[u,.94,-.4],[u,.47,.6],.036)
       }
     }
   }
   for(const s of [-1,1]){
     L(root,rail,[118+s*1.13,79.43,418],[118+s*1.13,86.38,404],.04)
     Q(root,'#795634',118+s*1.65,87.34,405,.18,3.3,.18)
   }
   Q(root,'#22574d',118,88.68,405,3.57,.66,.18)
   placard(root,118,88.69,404.895,3.51,.64,null,[['WEGEFORTH BOWL',.5,.53,'#fff3cd']],pi)
   // Leave the central aisle and reserved end seats clear.
   for(let i=0;i<42;i++){
     const row=i*7%13,a=(i%2?1:-1)*(.29+.82*((i*31)%43)/43),d=radius(row)
     const q=group(audience,118+S(a)*d,floor(row),435-C(a)*d,-a)
     const shirt=['#a96147','#546f80','#eee1b9','#437762','#6c537c'][i%5]
     const skin=['#c3865a','#805036','#e7b083'][i%3]
     B(q,shirt,0,.795,.04,.215,.31,.144)
     B(q,skin,0,1.218,.05,.107,.14,.11)
     B(q,i%3?'#402d22':'#af7c49',0,1.27,.017,.115,.109,.11)
     for(const s of [-1,1]){
       L(q,shirt,[s*.16,.99,.08],[s*.22,.774,.096],.063)
       L(q,skin,[s*.22,.774,.096],[s*.136,.64,.36],.044)
       L(q,'#425461',[s*.1,.55,.04],[s*.1,.55,.45],.079)
       L(q,'#425461',[s*.1,.55,.45],[s*.1,.1,.46],.062)
       B(q,'#403f39',s*.1,.065,.53,.071,.06,.145)
     }
   }
   bake(audience)
   // Raised deck, textured timber wings, planting and two landing posts.
   B(root,'#925f43',118,77.91,435,10,.94,7.6,rod)
   B(root,'#678455',118,78.86,435,10,.04,7.6,rod)
   for(let i=-11;i<=11;i++){
     const a=i*.115
     B(root,i%2?'#a5825c':'#967857',118+9.93*S(a),78.48,435-7.5*C(a),.82,.48,.67)
     if(Math.abs(i)>4)for(let j=-3;j<=3;j++){
       B(root,j%2?'#6c963e':'#8da94d',118+10.45*S(a)+j*.114,78.89,435-8*C(a),.085,.48,.135).rotation.z=-j*.32
     }
   }
   Q(root,'#4e6842',118,81.15,441,17,5,.35)
   for(let i=-20;i<=20;i++){
     const h=4.9+.42*C(i*.58)
     Q(root,['#77573a','#956f4a','#815f41'][(i+21)%3],118+i*.42,78.8+h*.5,440.7,.4,h,.27)
   }
   Q(root,'#204d40',118,82.13,440.3,9.1,1.5,.23)
   placard(root,118,82.14,440.17,8.85,1.37,null,[['Wildlife Wonders',.5,.67,'#fff4d6']],pi)
   for(const s of [-1,1]){
     const x=118+s*4.3
     L(root,'#67492d',[x,78.9,433],[x,80.56,433],.084)
     L(root,'#89643b',[x-.69,80.56,433],[x+.69,80.56,433],.052)
     for(let j=0;j<14;j++){
       const u=118+s*(7.6+1.85*S(j)),v=436+4.9*C(j)
       B(root,['#40662e','#59864b','#8da449'][j%3],u,79.6,v,1,1.6+S(j),.96)
     }
   }
   bake(root)
   const presenter=ZooVisitors.person(cast,false,true)
   presenter.root.rotation.y=pi
   const bird=perched=>{
     const g=aviaryBird(0,0,0,0,null,null,null,0,perched,'macaw')
     bake(g);cast.add(g)
     return g
   }
   const flying=bird(false),resting=bird(true)
   venue={cast,root,presenter,flying,resting,audience}
   cast.visible=false
   seed=saved
   r.shadowMap.needsUpdate=true
 }
 function commentary(t){
   if(t<7)return 'Watch the blue-and-gold macaw on the perch.'
   if(t<17)return 'Follow its long tail as it banks over the seats.'
   if(t<26)return 'Two toes face forward and two face back for a firm grip.'
   if(t<36)return 'Watch the bird spread its wings to slow down.'
   if(t<45)return 'That hooked bill can crack nuts and seeds.'
   if(t<54)return 'Look up for one last pass over the aisle.'
   return 'Macaws depend on forest trees for food and nesting sites.'
 }
 function follow(point,ms){
   if(!show||chase)return
   if(pointers.size||manualUntil>ms||keys.ArrowLeft||keys.ArrowRight||keys.KeyA||keys.KeyD)show.follow=false
   if(!show.follow)return
   const dx=point.x-cam.position.x,dz=point.z-cam.position.z
   const angle=Math.atan2(-dx,-dz)-yaw
   const dt=Math.min(.18,(ms-(show.last||ms-50))/1000)
   show.last=ms
   const f=1-Math.exp(-dt*12)
   yaw+=Math.atan2(S(angle),C(angle))*f
   pitch+=(Math.atan2(point.y-cam.position.y,Math.hypot(dx,dz))-pitch)*f
   const zoom=Math.min(3.2,Math.max(1.14,cam.position.distanceTo(point)/8))
   cam.zoom+=(zoom-cam.zoom)*f
   cam.updateProjectionMatrix()
 }
 function perform(t,ms){
   const {presenter:p,flying,resting}=venue
   const k=Math.min(2,Math.max(0,Math.floor((t-7)/19)))
   const v=Math.max(0,Math.min(1,(t-7-k*19)/8)),side=k%2?-1:1
   const active=v>0&&v<1
   const x=118+1.75*C(t*pi/19)
   p.root.rotation.y=pi+.52*S(t*pi/19)
   p.x=x;p.y=78.9;p.z=433.9
   p.root.position.set(x,p.y,p.z)
   ZooVisitors.animate(p,Math.abs(.29*S(t*pi/19)),Math.max(0,Math.min(.15,t-(p.last??t))),active?'point':null)
   p.last=t
   p.root.position.y=78.91
   flying.visible=active;resting.visible=!active
   if(!active){
     resting.position.set(118+4.3*side*(v?1:-1),80.758,433)
     resting.rotation.y=pi-.65*side*(v?-1:1)
     resting.userData.glance(t,1)
     follow(resting.position,ms)
     return
   }
   // A smooth arch passes over the aisle. Align the bird with its tangent,
   // bank through the turn, then flare as the feet reach the opposite perch.
   const a=pi*v,b=S(a),c=C(a)
   const reach=k===1?23:12,height=k===1?10:5
   flying.position.set(118-side*(4.3*c+3*S(2*a)),80.758+height*b,433-reach*b)
   follow(flying.position,ms)
   const dx=side*(4.3*b-6*C(2*a)),dz=-reach*c
   const pitchAngle=Math.atan2(height*c,Math.hypot(dx,dz))
   flying.rotation.set(-pitchAngle-.52*Math.pow(v,16),Math.atan2(dx,dz),side*b*.41,'YXZ')
   const flap=.17+.53*S(t*23)
   flying.userData.legs.forEach((w,i)=>w.rotation.z=(i?1:-1)*flap)
 }
 return {init,prepare,open,tick,returnFromBus,interact,location,travel,leave,
   get watching(){return !!show},
   get sun(){return show?.preview!=null&&!show.finished?{alt:.76,az:3.8}:null}
 }
})()
