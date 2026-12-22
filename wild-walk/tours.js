// Official formats and limits, illustrative stops and game-only shortcuts:
// docs/zoo/tours.md. Uses the same animals and visitor trails as walking.
const ZooTours=(()=>{
 const animals={
   4:['Giraffe','How does it get past thorns?','Watch the muzzle. A giraffe can reach between thorns with flexible lips and a tongue about 46 cm long.'],
   3:['Panda Ridge','How does a panda grip bamboo?','Look at the front paws. An enlarged wrist bone works like an extra thumb to hold a stem as the panda strips it.'],
   9:['Koala','Is a koala a bear?','Look for the low, rounded body in the fork of a tree. Koalas are marsupials. A joey starts life in its mother’s pouch.'],
   23:['Cheetah','What helps it turn at speed?','Follow the long tail. As a cheetah changes direction, the tail helps it steer.'],
   5:['Elephant','Why flap those ears?','Blood circulates close to the surface of the ears. Moving air past them helps an elephant shed heat.'],
   8:['Tiger','What do stripes hide?','Follow the dark lines against the plants. They break up the outline of a tiger lying in wait.'],
   20:['Sun bear','What can it find inside a tree?','Strong jaws and claws open up wood. A long tongue reaches into the gaps for insects and honey.']
 }
 const programs=[
   ['vip','Exclusive VIP Experience','5 or 7 hr · Plan your own day','Pick your stops in order. Meet your private guide at each habitat and take a lunch break together.'],
   ['discovery','Discovery Tour','60 min · Expedition cart','Ride down Front Street. Get out for koalas, then board again for Urban Jungle.',[9,4]],
   ['pandas','Morning with Pandas','60 min · Ages 5+','Meet by the flamingos in morning light. Walk among the treetops, then visit Panda Ridge.',[1,2,3]],
   ['inside','Inside Look','90 min · Two habitats','Ride to Urban Jungle and study two very different ways animals reach their food.',[4,23]],
   ['asia','Inside Look Deluxe','2 hr · Journey to Asia','Look for stripes, powerful claws and a panda’s unusual grip.',[8,20,3]],
   ['action','Animals in Action','60 min · Ages 5+','Study how animals move and eat. Ask your guide about each adaptation.',[23,4]],
   ['bears','Bear Crawl','90 min · Ages 21+','Compare a sun bear and a giant panda in evening light. This preview only covers the wildlife portion.',[1,20,3]],
   ['elite','Elite Adventure','3½ hr · Zoo highlights','Take a cart ride, look for elephants and visit Panda Ridge. This preview covers wildlife stops only.',[4,5,3]]
 ]
 const el=id=>document.getElementById(id)
 const bar=el('tourBar'),lens=el('tourLens'),more=el('tourMore')
 let tracked=null,trip=null,ride=null,internal=false,meal=null
 const stop=()=>trip.stops[trip.index]
 const name=n=>n==='lunch'?'Lunch at Albert’s':n===1?'Flamingo Lagoon':n===2?'Bashor Bridge':animals[n][0]
 const note='Free game preview. Stops and transfers are illustrative. Real tours are paid, with variable routes and sightings. Close views here use a lens from the visitor side of the barrier.'
 function card(title){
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
   const {add,button}=card('Guided tours')
   add('p',note,'signNote')
   if(trip)button('Resume · '+trip.title,details,'signMap')
   for(const program of programs){
     const [key,title,sub]=program
     const b=button(title,()=>choose(program))
     b.dataset.tour=key
     add('small',sub,'',b)
   }
   const link=add('a','See real Zoo experiences ↗','tourLink')
   link.href='https://zoo.sandiegozoo.org/upgraded-experiences';link.target='_blank';link.rel='noopener'
 }
 function choose([key,title,sub,description,stops]){
   const {add,button}=card(title)
   add('p',sub,'tourKicker')
   add('p',description,'signNote')
   if(['discovery','inside','elite'].includes(key))add('p','Board during the same countdown to ride with friends.','signNote')
   if(key==='vip'){
     add('p','The real tour may include private areas and wildlife encounters. Here you use public viewpoints, zoom and quick travel. Albert’s is our example lunch stop.','signNote')
     const link=add('a','Real VIP experience ↗','tourLink')
     link.href='https://zoo.sandiegozoo.org/upgraded-experiences/vip-experiences/exclusive-vip-experience';link.target='_blank';link.rel='noopener'
     let hours=5
     const picks=[],duration=add('div','','tourOptions'),grid=add('div','','tourOptions')
     function option(root,n,fn){
       const b=add('button','','',root)
       b.type='button';b.value=n;b.onclick=fn
     }
     for(const h of [5,7])option(duration,h,()=>{hours=h;picks.splice(limit());sync()})
     const limit=()=>hours===5?3:5
     for(const n of [4,3,5,9,8,20,23])option(grid,n,()=>{
       const i=picks.indexOf(n)
       if(i>=0)picks.splice(i,1)
       else if(picks.length<limit())picks.push(n)
       sync()
     })
     const summary=add('p','','signNote')
     const startBtn=button('Start private tour',()=>{
       const route=picks.slice()
       route.splice(Math.ceil(route.length/2),0,'lunch')
       start(key,title,route)
     },'signMap')
     function sync(){
       for(const b of duration.children){
         b.textContent=b.value+' hours'
         b.setAttribute('aria-pressed',+b.value===hours)
       }
       for(const b of grid.children){
         const i=picks.indexOf(+b.value)
         b.textContent=(i<0?'':(i+1)+'. ')+name(+b.value)
         b.setAttribute('aria-pressed',i>=0)
         b.disabled=i<0&&picks.length===limit()
       }
       startBtn.disabled=picks.length<2
       summary.textContent='Choose 2–'+limit()+' animals. Tap again to remove. Both itineraries play in minutes.'
     }
     sync()
   }else{
     add('p',stops.map(name).join(' → '),'routeTip')
     button(key==='discovery'||key==='inside'||key==='elite'?'Board cart':'Start tour',()=>start(key,title,stops),'signMap')
   }
   button('All tours',open)
 }
 function zoom(on){
   tracked=null
   if(on&&animals[stop()]&&!chase){
     const kind=stop()===3?'panda':name(stop()).toLowerCase()
     let best=40
     for(const {g} of ACTORS){
       if(!g.visible||g.userData.species!==kind)continue
       const d=cam.position.distanceTo(g.position)
       if(d<best){best=d;tracked=g}
     }
     if(tracked)follow()
   }
   cam.zoom=on?1.85:1
   cam.updateProjectionMatrix()
   lens.textContent=on?'Wide':'Zoom'
   lens.setAttribute('aria-pressed',on)
 }
 const target=new THREE.Vector3()
 function follow(){
   if(!tracked.parent){tracked=null;return}
   const head=tracked.userData.head
   if(head)head.getWorldPosition(target)
   else tracked.getWorldPosition(target)
   const center=tracked.position,n=stop()
   if(n===4)target.lerp(center,.36)
   else if(!head)target.y+=n===9?.22:.6
   target.sub(cam.position)
   yaw=Math.atan2(-target.x,-target.z)
   pitch=Math.atan2(target.y,Math.hypot(target.x,target.z))
 }
 function riding(on){
   if(!on)ZooRides.leave()
   if(gameHost){
     gameHost.cart?.(on)
     gameHost.model.visible=!on&&chase
   }
   document.body.classList.toggle('cartRide',on)
   if(!on)ride=null
   r.shadowMap.needsUpdate=true
 }
 function end(){
   if(!trip)return
   if(ride){
     roadHeight=H(cam.position.x,cam.position.z)
     cam.position.y=roadHeight+1.65
     current=nearest(cam.position.x,cam.position.z).s
     riding(false)
   }
   if(meal)meal.visible=false
   if(gameHost&&trip.priorView!==chase)viewMode.click()
   trip=null;bar.hidden=true;nextLight=0;zoom(false)
   keys={};reset()
 }
 function start(key,title,stops){
   end()
   trip={key,title,stops,index:0,priorView:chase}
   if(gameHost&&chase)viewMode.click()
   nextLight=0
   visit()
 }
 // Only a transfer requested by this itinerary preserves the tour. Map,
 // phone, sign and Skyfari travel all return control to the visitor.
 function visit(){
   zoom(false)
   const n=stop(),k=trip.key
   internal=true
   try{
     if(meal)meal.visible=false
     if(n==='lunch')lunch()
     else if(n===9&&k==='discovery')board('c')
     else if(n===4&&['discovery','inside','elite'].includes(k))board('k')
     else jump(n)
   }finally{internal=false}
   trip.walked=walked
   bar.hidden=false
   updateBar()
 }
 function advance(){
   if(trip.index+1<trip.stops.length){trip.index++;visit();return}
   const {add,button}=card('Tour complete')
   add('p',trip.title,'tourKicker')
   add('p',trip.stops.map(name).join(' → '),'routeTip')
   end()
   button('Keep exploring',()=>guide.close(),'signMap')
   button('Another tour',open)
 }
 function details(){
   if(!trip)return open()
   if(ride?.bus){
     const {add,button}=card('Guided Bus Tour')
     add('p',ride.message,'routeTip')
     button('Continue ride',()=>guide.close(),'signMap')
     button('Return to Front Street',skip)
     return
   }
   const n=stop(),next=trip.stops[trip.index+1]
   const {add,button}=card(ride?'Expedition cart':name(n))
   add('p',trip.title+' · '+(trip.index+1)+' of '+trip.stops.length,'tourKicker')
   if(ride){
     add('p','Drag to look around. You can ride the full route or skip ahead to the habitat.','signNote')
     button('Continue ride',()=>guide.close(),'signMap')
     button('Get off at '+name(n),skip)
   }else{
     if(n===1){
       add('p','The real tour meets at the Flamingo Viewing Deck. Look across the lagoon before following your guide to the next stop.','signNote')
     }else if(n===2){
       add('p','Walk out over the canyon and look down through the canopy. Panda Ridge is on the lower trail. Use the shortcut when you’re ready to head down.','signNote')
     }else if(n==='lunch'){
       add('p',trip.ate?'Lunch is finished. Your guide is ready for the afternoon.':'Take a seat for lunch. The meal and water are included in this preview.','signNote')
     }else{
       const [,question,answer]=animals[n]
       const q=add('details','','tourQuestion')
       add('summary',question,'',q)
       add('p',answer,'signNote',q)
       button('Look closer',()=>{focus(n);guide.close()})
     }
     if(n==='lunch'&&!trip.ate)button('Enjoy lunch and water',eat,'signMap')
     const label=next==null?'Finish tour':next==='lunch'?'Go to lunch':trip.key==='discovery'?'Board for '+name(next):'Continue to '+name(next)
     button(label,advance,n==='lunch'&&!trip.ate?'tourChoice':'signMap')
   }
   button('End tour here',()=>{end();guide.close()},'tourExit')
 }
 function focus(n){
   internal=true
   try{jump(n)}finally{internal=false}
   zoom(true)
 }
 function updateBar(){
   const n=stop()
   el('tourName').textContent=ride?'Cart to '+name(n):(trip.index+1)+'/'+trip.stops.length+' · '+name(n)
   el('tourHint').textContent=ride?'Drag to look around':n===2?'Walk onto the bridge':n==='lunch'?(trip.ate?'Lunch served':'Table for one'):trip.key==='vip'?'Private guide':trip.title
   more.textContent='Guide ›'
   lens.hidden=false
   if(ride)lens.textContent='Skip'
   else if(n==='lunch'){
     lens.hidden=!!trip.ate
     lens.textContent='Eat'
   }
 }
 // Riding between floors is part of the same walk. Stow the lens and
 // guide during the ride, keeping this stop and its lighting on arrival.
 function lift(active){
   if(!trip||ride)return
   if(active)zoom(false)
   bar.hidden=active
 }
 function walk(){
   if(tracked){
     if(pointers.size||goal||Math.hypot(walker.vx,walker.vy)>.01||keys.ArrowLeft||keys.ArrowRight||keys.KeyA||keys.KeyD)tracked=null
     else follow()
   }
   if(stop()===2){
     const n=Math.floor(walked-trip.walked)
     if(trip.metres!==n){
       trip.metres=n
       el('tourHint').textContent=n<10?'Walk onto the bridge':'Panda Ridge via Guide ›'
     }
   }
 }
 function init(){
   el('openTours').onclick=open
   lens.onclick=()=>{
     if(ride)return skip()
     if(stop()==='lunch')return eat()
     zoom(cam.zoom===1)
   }
   more.onclick=details
   const line=giraffeWalkRoute.line
   // Start beyond the turnstiles. Split at the Sydney's Grill fork.
   const fork=line.indexOf(data.paths[51][3][3])
   const seats=[[.31,1.53,-.12],[-.32,1.53,.81],[.32,1.53,.81]]
   road('c',line.slice(line.indexOf(data.paths[47][3][1]),fork+1),3,seats,cabin)
   road('k',line.slice(fork,-2).concat([data.stops[4][1]]),3,seats,cabin)
   road('b',BUS_ROADS[1].slice(23,38).reverse(),2.5,
     [[-.76,3.65,-3.54],[.76,3.65,-3.54],[-.76,3.65,-4.39],[.76,3.65,-4.39]],doubleDecker)
 }
 // Use the actual center table and a normal fixed seat. Transfer to its
 // open side, so Stand returns to the aisle instead of inside a solid.
 function lunch(){
   const room=ZooVenues.byBlock.get(25)
   const z=.628-room.d
   const [x,y]=room.point(-.38,z+1.02)
   aim(x,y,room.x,room.z)
   cam.position.set(x,room.y+1.65,y)
   roadHeight=room.y;spawnCheck=false
   yaw=room.a;pitch=-.38;walker.ang=-yaw-pi/2
   trip.room=room
   const [u,v]=room.point(-.75,z)
   if(gameHost&&ZooHands.tableSeat(u,v,room.a+pi/2))pitch=-.56
   if(!meal){
     meal=group(scene,room.x,room.y,room.z,room.a)
     for(let i=0;i<22;i++){
       const t=i*2.4,radius=.102*Math.sqrt(1-i/22)
       const leaf=B(meal,['#619144','#5e8535','#94b93c','#a5c552'][i%4],-.33+radius*C(t),.84+i*.0018,z+radius*S(t),.047,.01,.028)
       leaf.rotation.set(.34*S(t),t,.36*C(t))
     }
     for(let i=0;i<4;i++){
       const a=i*1.65
       B(meal,'#d84824',-.33+.07*C(a),.883,z+.073*S(a),.024,.019,.023)
       B(meal,'#ffe4ae',-.33+.049*S(a),.886,z+.03*C(a),.013,.009,.017,box).rotation.y=a
     }
     B(meal,'#74cbea',-.31,.886,z+.244,.045,.124,.045,rod)
     bake(meal)
   }
   meal.visible=true
   refresh();updateUI()
 }
 function eat(){
   if(trip.ate)return
   if(guide.open)guide.close()
   if(ZooVenues.at(cam.position.x,cam.position.z)!==trip.room){
     visit()
     return
   }
   trip.ate=true
   meal.visible=false
   gameHost?.lunch?.()
   updateBar()
 }
 // Passenger view. Bake the cart only on the first boarding and reuse
 // the same geometry on subsequent legs and tours.
 function cabin(){
   const g=group(scene),rail='#283e38',trim='#e5bc6d',paint='#366451'
   Q(g,paint,0,.47,0,1.42,.19,2.62)
   Q(g,'#b69052',0,2.023,0,1.6,.09,2.89)
   Q(g,'#f5dfb4',0,1.968,0,1.56,.04,2.83)
   for(const i of [-1,1]){
     L(g,rail,[.69*i,.71,-1.29],[.69*i,1.96,-1.04],.032)
     L(g,rail,[.69*i,.53,.48],[.69*i,1.96,.48],.033)
     L(g,rail,[.695*i,.83,.55],[.695*i,.83,-.32],.025)
     L(g,rail,[.695*i,.83,-.32],[.695*i,.48,-.32],.025)
   }
   Q(g,paint,0,.82,-1.17,1.44,.53,.42)
   Q(g,trim,0,1.046,-1.17,1.46,.05,.44)
   Q(g,rail,0,1.094,-1.17,1.44,.06,.43)
   L(g,rail,[0,1.97,-1.06],[0,1.87,-1.06],.018)
   Q(g,rail,0,1.84,-1.06,.28,.114,.036)
   Q(g,'#97c5c9',0,1.84,-1.037,.25,.092,.012)
   for(const z of [0,.93]){
     Q(g,trim,0,.69,z,1.33,.13,.52)
     Q(g,'#ebd4a5',0,.96,z+.25,1.33,.5,.12)
   }
   // Steering column, rim and spokes on the guide's side.
   L(g,rail,[-.34,.85,-1.06],[-.34,1.13,-.75],.042)
   const at=a=>[-.34+.171*C(a),1.13+.13*S(a),-.75-.11*S(a)]
   for(let i=0;i<24;i++){
     L(g,rail,at(i*pi/12),at((i+1)*pi/12),.015)
     if(i%8===0)L(g,rail,[-.34,1.13,-.75],at(i*pi/12),.018)
   }
   B(g,'#bda56f',-.34,1.11,-.17,.236,.35,.166)
   B(g,'#9e643e',-.34,1.53,-.19,.115,.15,.123)
   B(g,'#4b3425',-.34,1.61,-.17,.122,.096,.126)
   B(g,paint,-.34,1.63,-.2,.173,.078,.182)
   B(g,paint,-.34,1.6,-.322,.177,.016,.137)
   for(const i of [-1,1]){
     const elbow=[-.34+i*.235,1.03,-.39],hand=at(i>0?.45:pi-.45)
     L(g,'#c9b584',[-.34+i*.157,1.3,-.17],elbow,.074)
     L(g,'#9e643e',elbow,hand,.043)
     B(g,'#9e643e',...hand,.052)
   }
   bake(g)
   return g
 }
 function startBus(side){
   end()
   trip={key:'bus',title:'Guided Bus Tour',index:0,priorView:chase}
   if(gameHost&&chase)viewMode.click()
   internal=true
   try{board('b',side)}finally{internal=false}
   bar.hidden=false
   lens.hidden=false;lens.textContent='Finish';more.textContent='Guide'
   el('tourName').textContent='Guided Bus Tour'
   el('tourHint').textContent='Upper deck · Drag to look'
 }
 function doubleDecker(){
   const saved=seed
   const bus=group(scene)
   const body=group(bus,0,0,0,pi)
   tourBus(0,0,0,body)
   busRiders(body,true)
   bake(bus)
   seed=saved
   return bus
 }
 const roads=new Map()
 function road(id,line,speed,seats,build){
   roads.set(id,line)
   const meters=[0]
   for(let i=1;i<line.length;i++)meters.push(meters[i-1]+Math.hypot(line[i][0]-line[i-1][0],line[i][1]-line[i-1][1]))
   function sample(d){
     let j=1
     while(j<meters.length-1&&meters[j]<d)j++
     const f=Math.min(1,Math.max(0,(d-meters[j-1])/(meters[j]-meters[j-1]||1)))
     return [0,1].map(i=>line[j-1][i]+(line[j][i]-line[j-1][i])*f)
   }
   ZooRides.register(id,meters.at(-1),speed,20,seats,build,(vehicle,d)=>{
     const [x,z]=sample(d),[u,v]=sample(d+2.6),[a,b]=sample(d-1.3)
     const angle=Math.atan2(a-u,b-v)
     const incline=Math.atan2(H(u,v)-H(a,b),Math.hypot(u-a,v-b))
     vehicle.position.set(x,H(x,z),z)
     vehicle.rotation.set(incline,angle,0,'YXZ')
     return angle
   })
 }
 function board(id,side=0){
   const [a,b]=roads.get(id)
   aim(...a,...b,null,-.075)
   ride=ZooRides.board(id,side>0?1:0)
   ride.bus=!!side
   ride.message='The open upper deck gives you a view over the railings.'
   ride.lastAngle=yaw
   ride.window=0
   riding(true)
   label.hidden=rideBtn.hidden=signHint.hidden=true
   spawnCheck=false
   keys={};reset()
 }
 function drive(dt,ms){
   if(ride.finished){skip();return}
   let incline=0
   if(ZooRides.local){
     if(ride.bus){
       const side=ride.seat%2?1:-1
       yaw-=(side-ride.window)*.55
       ride.window=side
     }
     const delta=ride.angle-ride.lastAngle
     yaw+=Math.atan2(S(delta),C(delta))
     ride.lastAngle=ride.angle
     walker.ang=ZooRides.local.ang
     roadHeight=ride.vehicle.position.y
     incline=ride.vehicle.rotation.x
     cam.position.copy(ride.eye)
   }
   cam.rotation.set(pitch+incline,yaw,0,'YXZ')
   refresh()
   shadeClock.value=ms*.001;moving.forEach(fn=>fn(ms*.001))
   if(gameHost)nearby=gameHost.sync(dt,ms/1000,cam.position.x,cam.position.z,roadHeight,walker.ang)
   if(ms-mapTime>120){
     mapTime=ms
     const status=ZooRides.status()
     el('tourHint').textContent=ride.wait?status:Math.ceil(ride.route.length-ride.d)+' m'+status+' · Drag to look'
     if(ride.bus&&!ride.wait){
       el('tourName').textContent='Guided Bus Tour'+status
       const progress=ride.d/ride.route.length
       ride.message=progress<.27?'Look down into the canyon. The slopes separate the upper paths from the trails below.':
         progress<.68?'Watch the treetops. A forest canopy provides cover and feeding places for birds.':
         'Look for the tiger habitat. Dark stripes break up a tiger’s outline among the plants.'
       el('tourHint').textContent=ride.message
     }
     place.textContent=ride.bus?'Guided Bus Tour':'Expedition cart'
     gameHost?.location(place.textContent,walked,roadHeight,nearby,ride.speed||0)
   }
   drawZoo()
 }
 function skip(){
   if(!ride)return
   if(ride.bus){end();ZooDay.returnFromBus();return}
   riding(false)
   internal=true
   try{jump(stop())}finally{internal=false}
   zoom(false);updateBar()
 }
 return {init,open,drive,walk,skip,end,startBus,lift,
   get bus(){return !!ride?.bus},
   get destination(){return ride?.bus?[128,184]:data.stops[stop()][1]},
   travel(){if(!internal)end()},
   get riding(){return !!ride},
   get active(){return !!trip},
   get quiet(){return trip?.key==='pandas'||trip?.key==='bears'},
   get sun(){
     if(trip?.key==='pandas')return {alt:.22,az:1.4}
     if(trip?.key==='bears')return {alt:.064,az:4.73}
   }
 }
})()
