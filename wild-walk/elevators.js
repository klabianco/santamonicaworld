// A local, on-demand lift, with physical approaches, doors and a traveling
// cabin. Use the normal player presence for position throughout the ride.
// These are estimates of real visitor routes, not live elevator telemetry.
const ZooLifts=(()=>{
 const clamp=t=>Math.max(0,Math.min(1,t))
 const ease=t=>t*t*(3-2*t)
 const blend=(a,b,t)=>a+(b-a)*t
 const sides=[-1,1],iron='#575b54',cream='#efe8cf'
 const banks=[]
 let trip,car,upLight,downLight,back
 function metal(){
   // Brushed panels reflect the long ceiling lights. UVs are local to
   // each leaf so the joint stays crisp when the two doors slide apart.
   const mat=new T.MeshStandardMaterial({color:'#a3a19c',roughness:.42,metalness:.24})
   mat.onBeforeCompile=shader=>{
     shader.vertexShader='varying vec2 panel;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\npanel=uv;')
     shader.fragmentShader='varying vec2 panel;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
       vec3 v=normalize(vViewPosition);
       float y=panel.y-.065*v.y+.028*v.x;
       float boxLight=1.-smoothstep(.01,.105,abs(y-.71+.04*v.x));
       float glint=1.-smoothstep(.004,.036,abs(y-.91));
       float grain=fract(sin(floor(panel.y*1974.)*7.12)*451.6);
       float joint=smoothstep(.001,.012,min(panel.x,1.-panel.x));
       outgoingLight=(outgoingLight*(.50+.26*y+.055*grain)+
         vec3(.93,.92,.86)*(.073+.165*boxLight+.4*glint+.09*pow(max(0.,1.-abs(dot(v,normal))),2.)))*(.22+.78*joint);
       #include <opaque_fragment>`)
   }
   return mat
 }
 // One batched set of landing doors. Only the active pair slides. Draw
 // ordinary shared meshes in the offline renderer without instancing.
 function makeDoors(tower,{low,high,bays,depth,through,stops}){
   const landings=stops||[low,high].flatMap(y=>(through?sides:[1]).map(side=>({y,side})))
   const row=2*bays.length
   const geo=new T.BoxGeometry(.048,2.225,.606)
   const material=metal()
   const batch=cpu?null:new T.InstancedMesh(geo,material,landings.length*row)
   const m=new T.Matrix4(),fallback=[]
   if(batch)tower.add(batch)
   function slide(y,side,bay,t){
     const index=landings.findIndex(p=>p.y===y&&p.side===side)*row+2*bay
     for(const sign of sides){
       const i=index+(sign>0?1:0),x=side*depth,z=bays[bay]+sign*(.303+t*.599)
       if(batch)batch.setMatrixAt(i,m.makeTranslation(x,y+1.112,z))
       else{
         if(!fallback[i])tower.add(fallback[i]=new T.Mesh(geo,material))
         fallback[i].position.set(x,y+1.112,z)
       }
     }
     if(batch)batch.instanceMatrix.needsUpdate=true
   }
   for(const {y,side} of landings)for(let i=0;i<bays.length;i++)slide(y,side,i,0)
   return slide
 }
 function cabin(){
   car=group(scene)
   car.name='Zoo elevator cabin'
   Q(car,'#796d59',0,-.043,0,3.31,.088,2.17)
   Q(car,'#d4d1bf',0,2.473,0,2.78,.13,2.2)
   for(const side of sides){
     Q(car,'#fffbe5',0,2.393,side*.68,2.57,.04,.158)
     Q(car,'#a8a69a',0,1.2,side*1.066,2.8,2.4,.076)
     Q(car,iron,0,.087,side*1.02,2.8,.175,.02)
     L(car,cream,[-.99,.938,side*.921],[.99,.938,side*.921],.03)
     for(const k of sides){
       Q(car,iron,k*.909,.938,side*.975,.04,.043,.15)
       Q(car,'#aeaa9d',side*1.327,1.2,k*.842,.088,2.4,.48)
     }
     Q(car,'#918b7b',side*1.331,2.31,0,.08,.182,1.66)
   }
   // Floor indicator and button panel on the stainless return next to
   // the doors. A second set of inner doors travels with the rider.
   Q(car,'#54574f',-1.272,1.39,-.81,.031,1.24,.36)
   for(const z of [-.893,-.732])for(const y of [1.315,1.165,1.015,.865]){
     B(car,'#2f3534',-1.246,y,z,.012,.046,.046)
     B(car,cream,-1.238,y,z,.013,.033,.033)
   }
   const display=group(car,-1.245,1.846,-.81,Math.PI/2)
   const labels=['1      2','1   2   D   3'].map(text=>{
     const g=group(display)
     placard(g,0,0,0,.30,.122,null,[[text,.5,.81,'white']])
     return g
   })
   car.userData.multi=enabled=>{
     labels[0].visible=!enabled;labels[1].visible=enabled
   }
   // All static cabin parts form one mesh. The independently moving
   // leaves and active indicator stay parented to it during the ride.
   bake(car)
   const mat=metal()
   const g=new T.BoxGeometry(.054,2.22,.608)
   const doors=[]
   for(const s of sides)for(const sign of sides){
     const leaf=new T.Mesh(g,mat)
     car.add(leaf)
     leaf.position.set(s*1.381,1.11,sign*.304)
     doors.push({leaf,s,sign})
   }
   car.userData.slide=(inward,outward)=>{
     for(const {leaf,s,sign} of doors)leaf.position.z=sign*(.304+.603*(s===1?inward:outward))
   }
   function signal(z){
     const bulb=new T.Mesh(new T.SphereGeometry(.027,8,6),new T.MeshBasicMaterial({color:'#ff432f'}))
     car.add(bulb);bulb.position.set(-1.245,1.73,z)
     return bulb
   }
   upLight=signal(-.893);downLight=signal(-.732)
   // The two smaller cars open on just one side. The rear panel is
   // continuous there, with a rail below the floor indicator.
   back=group(car)
   Q(back,'#989992',-1.307,1.11,0,.046,2.22,1.27)
   L(back,cream,[-1.189,.938,-.57],[-1.189,.938,.57],.029)
   for(const s of sides)Q(back,iron,-1.241,.938,s*.514,.133,.05,.041)
   bake(back)
   car.visible=false
 }
 function install(tower,spec){
   banks.push({...spec,slide:makeDoors(tower,spec)})
 }
 function oneDoor(site,title,names,travel,block){
   // The facade looks along local +Z. Use the same +X boarding axis as
   // the pass-through bank for all cabin and paired-door movement.
   const {lift,landing}=site,{x,z,a,high,low}=lift
   const tower=group(scene,x,0,z,a),depth=1.22
   const warm=block?'#b4af99':'#d5cdba',frame='#b5b5ab'
   const top=high+(block?4.58:3.53)
   if(block){
     const [X,Z]=landing(0,-1.4)
     // The concrete well ends at the waiting apron, clear of the lower
     // walk and the first turn of the adjoining stair.
     EarthMotion.addPackOBB(trailSolids,X,Z,-a,-1.56,1.56,-1.42,1.42,low-.53,top)
     Q(tower,warm,0,(top+low)/2,-2.72,3.13,top-low+.95,.14)
     for(const s of sides)Q(tower,warm,s*1.49,(top+low)/2,-1.39,.146,top-low+.8,2.76)
     Q(tower,iron,0,top,-1.34,3.31,.14,2.99)
     Q(tower,'#cccac3',0,top+.132,-1.34,3.36,.175,3.08)
     Q(tower,'#44605a',0,high+3.05,.54,3.29,.14,1.32)
     for(const s of sides)L(tower,'#637268',[s*1.28,high+2.52,0],[s*1.28,high+3,1.1],.075,box)
   }
   const radius=block?1.56:1.15
   for(const h of [low,high]){
     const cap=h===low?high:top
     // Stone courses at Monkey Trail, smooth pale surrounds at Basecamp.
     const n=block?Math.round((cap-h)/.237):1
     for(let i=0;i<n;i++){
       const y=h+(i+.5)*(cap-h)/n,height=(cap-h)/n-(block?.007:0)
       if(y-height/2>h+2.36)Q(tower,warm,0,y,-.075,radius*2,height,.148)
       else for(const s of sides)Q(tower,warm,s*(radius+.724)/2,y,-.075,radius-.724,height,.148)
     }
     Q(tower,warm,0,h+2.56,-.071,1.456,.54,.139)
     Q(tower,frame,0,h+2.286,.018,1.48,.16,.16)
     for(const s of sides){
       Q(tower,iron,s*.669,h+1.11,-.052,.14,2.22,.154)
       Q(tower,frame,s*.683,h+1.11,.046,.128,2.22,.108)
     }
     Q(tower,frame,0,h+.01,.005,1.45,.022,.282)
     Q(tower,frame,.922,h+1.16,.021,.248,.43,.071)
     Q(tower,'#333936',.922,h+1.165,.062,.18,.226,.018)
     B(tower,'#efebb9',.922,h+1.162,.076,.048,.048,.017)
     Q(tower,frame,0,h+2.56,.035,.32,.273,.083)
     placard(tower,0,h+2.56,.081,.25,.22,'#1a2a27',[[h===high?'↓':'↑',.47,.86,'#acf49d']])
   }
   bake(tower)
   const world=(u,v)=>landing(-v,u-depth)
   const target=h=>names[h===high?1:0]
   const root=group(tower,0,0,-depth,-Math.PI/2)
   function local(X,Z){return [depth+(X-x)*S(a)+(Z-z)*C(a),(Z-z)*S(a)-(X-x)*C(a)]}
   function call(X,Z,h){
     const [u,v]=local(X,Z)
     if(u<depth-.01||u>depth+2.32||Math.abs(v)>1.27)return
     const from=Math.abs(h-high)<.26?high:Math.abs(h-low)<.26?low:null
     if(!from)return
     const to=from===high?low:high
     return {label:'Elevator to '+target(to),u,v,bay:0,from,to}
   }
   install(root,{title,bays:[0],world,local,call,target,high,low,yaw:a,depth,exit:depth+1.15,travel})
 }
 function treetops(){
   // Four buttons. Only D uses the rear doors. The two doors closest
   // in height therefore never open onto the same side of the shaft.
   const {x,z,a,high,low,depth,stops}=ZooTreetops.lift
   const world=(u,v)=>ZooTreetops.landing(-v,u-depth)
   const local=(X,Z)=>[(X-x)*S(a)+(Z-z)*C(a),(Z-z)*S(a)-(X-x)*C(a)]
   const target=h=>stops.find(p=>p.y===h)?.name
   function call(X,Z,h){
     const [u,v]=local(X,Z)
     const from=stops.find(p=>Math.abs(p.y-h)<.23&&u*p.side>=depth-.05)
     if(!from||Math.abs(u)>depth+2.04||Math.abs(v)>1.33)return
     return {label:'Choose elevator floor',u,v,bay:0,from:from.y,enter:from.side}
   }
   const tower=group(scene,x,0,z,a-Math.PI/2)
   install(tower,{title:'Treetops elevator',bays:[0],world,local,call,target,high,low,
     yaw:a,depth,stops,exit:depth+1.15})
 }
 function build(){
   Bashor.build()
   oneDoor(ZooMonkey,'Monkey Trail elevator',['Tiger Trail','Monkey Trail'],10,true)
   oneDoor(ZooBasecamp,'Spineless Marvels elevator',['Lower path','Rainforest bridge'],7,false)
   treetops()
   cabin()
 }
 // Ease into constant-speed travel, then brake to a level stop. Door dwell
 // and motion durations are estimates from separate visitor recordings.
 const door=1.7
 function motion(s,travel){
   const t=clamp(s/travel),r=.12
   return (t<r?t*t/(2*r):t>1-r?1-r-(1-t)**2/(2*r):t-r/2)/(1-r)
 }
 function action(){
   if(trip||skyRide||ZooTours.riding||ZooDay.watching||walker.jumps||window.ZooHands?.seated||window.ZooHands?.held)return
   if(goal?.liftWalk)return {label:'Stop walking',stop:true}
   for(const site of banks){
     const a=site.call(cam.position.x,cam.position.z,roadHeight)
     if(a)return {...a,site}
   }
 }
 function choose(a){
   const add=openGuideCard()
   add('h2',a.site.title,'signHeading')
   add('p','Choose a floor. The overflow deck opens on the other side.','signNote')
   for(const floor of [...a.site.stops].reverse()){
     const here=floor.y===a.from
     const b=add('button',floor.number+' · '+floor.name+(here?' · You are here':''),'tourChoice liftChoice')
     b.type='button';b.dataset.liftFloor=floor.number;b.disabled=here
     b.onclick=()=>{
       const next=action()
       if(next?.site===a.site&&next.from===a.from&&!here){
         guide.close()
         use(floor.number)
       }
     }
   }
   return true
 }
 function use(number){
   const a=action()
   if(!a)return false
   const stops=a.site?.stops
   if(stops){
     if(number==null)return choose(a)
     const dest=stops.find(p=>p.number===number)
     if(!dest||dest.y===a.from)return false
     a.to=dest.y;a.leave=dest.side
   }
   VisitGuide.interrupt()
   reset();keys={}
   if(a.stop||a.path){
     goal=a.path||null
     updateUI()
     return true
   }
   gameHost?.explorer?.close()
   ZooDay.travel();ZooTours.lift(true)
   spawnCheck=false;walker.turnTarget=null;walker.vx=walker.vy=0
   const {site}=a,travel=stops?3+Math.abs(a.to-a.from):site.travel
   const board=door+Math.max(1.85,Math.abs(a.u)/1.36),depart=board+door,arrive=depart+travel
   trip={enter:1,leave:site.through?-1:1,...a,t:0,board,depart,arrive,travel,end:arrive+2*door+2.22}
   const [x,z]=site.world(0,site.bays[a.bay])
   car.visible=true;car.position.set(x,a.from,z);car.rotation.y=site.yaw-Math.PI/2
   car.userData.multi(!!stops)
   car.scale.x=site.through||stops?1:.82
   back.visible=!site.through&&!stops
   if(gameHost){gameHost.model.visible=false;gameHost.cart(true,'elevator')}
   sample(0)
   updateUI()
   return true
 }
 function cancel(){
   if(!trip)return
   const {site,from,to,bay,enter,leave}=trip
   site.slide(from,enter,bay,0);site.slide(to,leave,bay,0)
   car.visible=back.visible=false;trip=null
   gameHost?.cart(false)
   ZooTours.lift(false)
   if(r.shadowMap)r.shadowMap.needsUpdate=true
 }
 function sample(dt){
   const a=trip,t=a.t=Math.min(a.end,a.t+dt),{site}=a
   const fade=(start,duration=door)=>ease(clamp((t-start)/duration))
   const stepIn=fade(door,a.board-door),stepOut=fade(a.arrive+door,2.22)
   const inward=fade(0)-fade(a.board),outward=fade(a.arrive)-fade(a.end-door)
   site.slide(a.from,a.enter,a.bay,inward);site.slide(a.to,a.leave,a.bay,outward)
   const progress=motion(t-a.depart,a.travel)
   roadHeight=blend(a.from,a.to,progress)
   car.position.y=roadHeight
   const opening=side=>(a.enter===side?inward:0)+(a.leave===side?outward:0)
   car.userData.slide(opening(1),opening(-1))
   upLight.visible=roadHeight>(site.high+site.low)/2;downLight.visible=!upLight.visible
   const u=blend(blend(a.u,.15*a.enter,stepIn),site.stops?a.leave*site.exit:site.exit,stepOut)
   const v=blend(a.v,site.bays[a.bay],fade(0))
   const [x,z]=site.world(u,v)
   cam.position.set(x,roadHeight+1.65,z)
   if(t<door||t>=a.arrive-1.75){
     // Turn to face the opening. Between landings allow free looking.
     const outward=t>=a.arrive-1.75?a.leave>0:a.enter<0
     const facing=site.yaw+(outward?Math.PI:0),d=facing-yaw
     yaw+=Math.atan2(Math.sin(d),Math.cos(d))*(1-Math.exp(-dt*4))
     pitch=blend(pitch,-.07,1-Math.exp(-dt*4))
   }
   walker.ang=-yaw-Math.PI/2
   if(t>=a.end){
     current=nearest(x,z,a.to,null,true).s
     cancel()
   }
 }
 function status(){
   const {site,t,depart,arrive,to}=trip
   const stage=t<depart?'Boarding':t>=arrive?'Arriving':(to>trip.from?'Up':'Down')+' · '+Math.ceil(arrive-t)+' s'
   return site.target(to)+' · '+stage
 }
 function near(x,z,margin){
   for(const site of banks){
     const [u,v]=site.local(x,z)
     if(Math.abs(u)<site.depth+margin&&Math.abs(v)<(site.through?4.36:1.56)+margin)return true
   }
   return false
 }
 function location(x,z,h,id){
   if(id===78||id===83||id===84)return 'Tree Tops stairs'
   if(id===74||id>=75&&id<=77)return 'Tree Tops'
   if(id===82||id>=85&&id<=87)return 'Asian Passage'
   for(const site of banks){
     const [u,v]=site.local(x,z)
     if(Math.abs(u)>site.depth+2.4||Math.abs(v)>(site.through?5:1.6))continue
     if(site.stops){
       const here=site.stops.find(p=>Math.abs(p.y-h)<.45&&u*p.side>0)
       if(here)return here.name
       continue
     }
     if(Math.abs(h-site.low)<.5)return site.target(site.low)
     if(Math.abs(h-site.high)<.5)return site.target(site.high)
   }
 }
 return {build,install,action,use,cancel,sample,status,near,location,get title(){return trip?.site.title},get active(){return !!trip}}
})()
