// A trip is identified by its route and UTC departure. Presence carries only
// a claim, never geometry or speed. Each viewer derives the same seat poses
// from the local map, including between network updates and after tab sleep.
const ZooRides=(()=>{
 const routes=new Map(),fleet=new Map(),peers=new Map()
 let ticket=null,local=null,now=0
 function register(id,length,speed,interval,seats,build,place,ramp=2){
   routes.set(id,{id,length,speed,interval,seats,build,place,ramp,duration:length/speed+ramp,pool:[]})
 }
 function clock(){return (gameHost?.rideTime??Date.now())/1000}
 function board(id,preferred=0){
   const route=routes.get(id)
   now=clock()
   const departure=(Math.floor(now/route.interval)+1)*route.interval
   const taken=new Set()
   if(gameHost?.riders)for(const [,tag] of gameHost.riders()){
     const claim=decode(tag)
     if(claim?.route===route&&claim.departure===departure)taken.add(claim.seat)
   }
   const options=id==='b'?[preferred,preferred+2,1-preferred,3-preferred]:route.seats.map((_,i)=>i)
   ticket={route,departure,seat:options.find(i=>!taken.has(i))??preferred}
   if(taken.size>=route.seats.length)ticket.departure+=route.interval
   tick()
   return ticket
 }
 function leave(){ticket=local=null}
 function progress(route,elapsed){
   const {speed,length,duration,ramp}=route
   const left=duration-elapsed
   if(elapsed<0)return {d:0,speed:0}
   if(left<=0)return {d:length,speed:0}
   if(elapsed<ramp)return {d:.5*speed*elapsed*elapsed/ramp,speed:speed*elapsed/ramp}
   if(left<ramp)return {d:length-.5*speed*left*left/ramp,speed:speed*left/ramp}
   return {d:speed*(elapsed-ramp/2),speed}
 }
 function decode(tag){
   const match=/^zr:([bckew]):([0-9a-z]{1,8}):([0-3])$/.exec(tag)
   if(!match)return
   const route=routes.get(match[1]),departure=parseInt(match[2],36),seat=+match[3]
   if(!route || seat>=route.seats.length || departure%route.interval ||
      departure-now>route.interval+1 || now-departure>=route.duration)return
   return {route,departure,seat}
 }
 // Keep uncontested choices. Simultaneous clicks use a stable player key
 // tie-break. Publish the resolved seat so a departing friend leaves a gap.
 function allocate(claims,capacity){
   const seats=Array(capacity).fill(null),extra=[]
   claims.sort((a,b)=>a.id<b.id?-1:a.id>b.id?1:0)
   for(const c of claims){
     if(!seats[c.seat])seats[c.seat]=c
     else extra.push(c)
   }
   for(const c of extra){
     const i=seats.indexOf(null)
     if(i<0)break
     seats[i]=c
   }
   return seats
 }
 function tick(){
   now=clock()
   peers.clear()
   local=null
   const groups=new Map()
   function add(id,c){
     const key=c.route.id+':'+c.departure.toString(36)
     if(!groups.has(key))groups.set(key,[])
     groups.get(key).push({...c,id})
   }
   if(gameHost?.riders)for(const [id,tag] of gameHost.riders()){
     const c=decode(tag)
     if(c)add(id,c)
   }
   const me=gameHost?.riderKey||'local'
   if(ticket){
     const {route,departure}=ticket
     ticket.finished=now>=departure+route.duration
     ticket.wait=Math.max(0,Math.ceil(departure-now))
     if(!ticket.finished&&ticket.wait<=route.interval)add(me,ticket)
   }
   for(const [key,trip] of fleet)if(!groups.has(key)){
     trip.vehicle.visible=false
     trip.route.pool.push(trip.vehicle)
     fleet.delete(key)
   }
   for(const [key,claims] of groups){
     const {route,departure}=claims[0],elapsed=now-departure
     const seats=allocate(claims,route.seats.length)
     let trip=fleet.get(key)
     if(!trip){
       trip={route,vehicle:route.pool.pop()||route.build()}
       trip.vehicle.userData.zooVehicle=true
       fleet.set(key,trip)
     }
     const vehicle=trip.vehicle
     vehicle.visible=true
     const {d,speed}=progress(route,elapsed)
     const angle=route.place(vehicle,d)
     for(let i=0;i<seats.length;i++){
       if(!seats[i])continue
       const [x,y,z,turn=0]=route.seats[i]
       const eye=new THREE.Vector3(x,y,z).applyQuaternion(vehicle.quaternion).add(vehicle.position)
       // Reuse the host's sitting pose with the hips just above the cushion.
       const seat={x:eye.x,z:eye.z,h:eye.y-1.53,ang:-angle-turn-Math.PI/2,tag:'zr:'+key+':'+i}
       if(seats[i].id===me){
         local=seat
         Object.assign(ticket,{seat:i,angle:angle+turn,eye,d,speed,vehicle,count:Math.min(claims.length,seats.length)})
       }else peers.set(seats[i].id,seat)
     }
   }
   // A full departure never puts another player on top of an occupied
   // seat. Stay on the platform until the next boarding window.
   if(ticket&&!ticket.finished&&!local&&ticket.wait<=ticket.route.interval){
     ticket.departure+=ticket.route.interval
     ticket.wait=Math.ceil(ticket.departure-now)
   }
 }
 function occupied(id,departure){return fleet.has(id+':'+departure.toString(36))}
 function status(){
   if(!ticket)return ''
   if(!local)return 'Next ride in '+ticket.wait+'s'
   const riders=ticket.count>1?' · '+ticket.count+' riders':''
   return (ticket.wait?'Leaves in '+ticket.wait+'s':'')+riders
 }
 return {register,board,leave,tick,occupied,status,progress,
   get finished(){return !!ticket?.finished},
   get now(){return now},get local(){return local},get peers(){return peers},
   get bus(){for(const trip of fleet.values())if(trip.route.id==='b')return true;return false}}
})()
