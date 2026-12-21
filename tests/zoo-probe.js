// Loaded only by zoo-benchmark.html in its own same-origin game frame.
// Observe completed renders. Capture stills after sampling to avoid readback stalls.
;(async function({elapsed,report,traverse,signs,people}){
 const next=()=>new Promise(resolve=>requestAnimationFrame(resolve))
 const round=n=>Math.round(n*10)/10
 const pct=(arr,q)=>[...arr].sort((a,b)=>a-b)[Math.max(0,Math.ceil(arr.length*q)-1)]
 while(!document.querySelector('#loading').hidden){
   if(elapsed()>45000)throw Error(document.querySelector('#loading').textContent)
   await next()
 }
 if(cpu)throw Error('WebGL 2 required for GPU counters')
 while(!r.info.render.calls){
   if(elapsed()>45000)throw Error('The renderer did not produce a frame')
   await next()
 }
 const ready=round(elapsed()),cv=r.domElement
 const stats={mode:gameHost?'Earthskip':'Standalone',viewport:[innerWidth,innerHeight],pixels:[cv.width,cv.height],playableMs:ready,
   spawn:[cam.position.x,cam.position.y,cam.position.z,yaw,pitch,chase],samples:{}}
 if(gameHost?.startSign==='8'){
   const p=ZooSigns.nearestPost(cam.position.x,cam.position.z,17)
   if(chase||p?.id!==8||Math.hypot(cam.position.x-155.99,cam.position.z+9.02)>.3)throw Error('Bad start at sign 8')
   stats.startSign=8
 }
 if(gameHost&&chase)gameHost.action('view')
 if(gameHost){gameHost.sunPosition=()=>({az:2.35,alt:.81});nextLight=0}
 const views=[
  ['entry',185.4,243.65,170.4,248.86,.165],
  ['bus',130.13,261.68,115,248,.028],
  ['junction',140.85,258.02,131.23,232.5,.025],
  ['front',129.35,206.62,126,177,.018],
  ['kiosk',134.17,239.74,126.24,224.74,-.075],
  ['boarding',125.8,216.54,129.35,206.62,-.105],
  ['pondwalk',129.85,201.91,127.71,182.64,-.115],
  ['buscurve',128.21,167.26,133.61,149.61,-.086],
  ['busend',146.82,133.72,151.91,122.13,-.08],
  ['garden',159.76,106.45,170.94,90.44,-.1],
  ['outbackpath',173.21,77.68,174.22,58.54,-.095],
  ['shopbend',178.15,8.03,181.09,-1.68,-.07],
  ['treetopwalk',108.07,251.29,98.2,247.35,-.1],
  ['tigerpath',-51.67,392.27,-40.73,394.54,-.09],
  ['pandaroad',-90.53,240.16,-117.54,277.81,-.11],
  ['eaglewalk',-299.3,434.27,-284.17,434.45,-.1],
  ['monkeypath',131.2,296.43,118.37,294.94,-.09],
  ['bend',150.84,127.09,164,98,.016],
  ['arrive8',155.99,-9.02,133,-4,.033],
  ['split8',148.73,-4.18,131.1,-1.23,.05],
  ['hangout',144.58,-8.47,132.6,-4.3,.04],
  ['patio',120.89,-4.89,120.15,-4.2,-.56],
  ['stray',138.94,7.2,139.51,60.62,.01],
  ['pass-cafe',131.7,-18.43,115,-12.35,.02],
  ['urbanleft',121.88,-22.97,110.95,-8.2,.025],
  ['sydney',137.5,-15.8,114,7,.072],
  ['outback',148.73,-4.18,121.88,-22.97,.01],
  ['firstleft',101.05,.04,91.3,7.4,.02],
  ['fork',96.31,4,78.65,16.05,.02],
  ['branch',83.11,13,78.65,16.05,.02],
  ['turnin',81.57,25.01,85.47,42.66,.02],
  ['loop',85.47,42.66,83.84,51.91,.01],
  ['rail',66.2,60.13,45,76,.04],
  ['feeding',29.5,78.3,28,84,.105],
  ['profiles',37.4,74.18,37.6,78.55,-.1],
  ['closeup',36.65,77.1,37.36,78.42,-.41],
  ['meetherd',40.94,72.31,37.6,78.55,-.015],
  ['habitat',40.94,72.31,48.24,86.14,.064]
 ]
 if(signs){
   // Approach numbered junctions along the visitor paths. Named captures
   // stay separate from the four performance windows above.
   views.push(['directory',157.63,252.37,147.77,254.9,.01],
     ['welcome',150.1,254.86,144.36,251.46,.035],
     ['bronzes',140.85,258.02,136.1,265.12,-.045],
     ['four-close',130.13,261.68,124.7,258.1,.19],
     ['arrival',151.8,254.34,131.12,260.9,.01],
     ['south',140.85,258.02,139,276,.015],
     ['two',145.75,313.5,148.6,311.4,.24],
     ['three',141.92,294.43,137.5,297.9,.2],
     ['plaza',140.85,258.02,124.7,258.1,.049],
     ['treetops',127.71,254.96,121.6,252,.14],
     ['five',134.17,239.74,124.6,227.45,.077],
     ['six',150.84,127.09,154.35,127.5,.288],
     ['six-approach',146.8,133.7,154.35,127.5,.087],
     ['eight',148.73,-4.18,144.75,-3.85,.257],
     ['eight-approach',155.99,-9.02,144.75,-3.85,.089],
     ['five-close',129.81,228.32,124.6,227.45,.19],
     ['timber',122.04,-68,123.35,-76.65,.0],
     ['center',59.06,162.27,46.2,171.1,.091],
     ['polar',-341,366,-350.6,370.6,.14])
 }
 const placeAt=async ([name,x,z,u,v,tilt])=>{
   aim(x,z,u,v);pitch=tilt
   if(name==='closeup'||name==='patio'){
     const pt=trailSurface(x,z,H(x,z))
     if(!pt||Math.hypot(pt.x-x,pt.z-z)>.01)throw Error('Unreachable reading position')
     roadHeight=pt.h;cam.position.set(x,roadHeight+1.65,z)
     yaw=Math.atan2(x-u,z-v);walker.ang=-yaw-pi/2
   }
   // Keep camera comparisons at the assigned point even with a nearby peer.
   spawnCheck=false
   for(let n=0;n<90;n++){await next();if(!pendingTiles.size&&n>2)break}
 }
 // Attribute animation stalls when the browser supports the Long Animation Frames API.
 // No script URLs or stack traces leave the renderer.
 let obs
 const stalls=[]
 if(window.PerformanceObserver?.supportedEntryTypes.includes('long-animation-frame')){
   obs=new PerformanceObserver(list=>{
     for(const f of list.getEntries()){
       if(stalls.length>=40)break
       const s=[...f.scripts].sort((a,b)=>b.duration-a.duration)[0]
       stalls.push({atMs:round(f.startTime),durationMs:round(f.duration),blockingMs:round(f.blockingDuration),
         longestScriptMs:round(s?.duration||0),callback:s?.sourceFunctionName||''})
     }
   })
   obs.observe({type:'long-animation-frame'})
   stats.longFrames=stalls
 }
 const rows=[]
 const summary=list=>{
   const dt=list.map(v=>v.dt),time=dt.reduce((a,b)=>a+b,0)
   return {frames:dt.length,ms:round(time),fps:round(1000*dt.length/time),
    timeAt30Pct:round(100*dt.reduce((a,b)=>a+(b<=1000/30+.5?b:0),0)/time),
    p95Ms:round(pct(dt,.95)),maxMs:round(Math.max(...dt)),over50:dt.filter(v=>v>50).length,
    meanCalls:round(list.reduce((s,v)=>s+v.calls,0)/dt.length),maxCalls:Math.max(...list.map(v=>v.calls)),
    meanTriangles:Math.round(list.reduce((s,v)=>s+v.tris,0)/dt.length),maxTriangles:Math.max(...list.map(v=>v.tris))}
 }
 async function measure(name,action,ms){
   report(name)
   const at=walked,part=[]
   let last=await next(),start=last
   keys[action]=1
   while(last-start<ms){
     const now=await next()
     const row={dt:now-last,calls:r.info.render.calls,tris:r.info.render.triangles}
     if(now>last){rows.push(row);part.push(row)}
     last=now
   }
   keys[action]=0
   stats.samples[name]={...summary(part),meters:round(walked-at),startMs:round(start)}
 }
 const view=name=>views.find(v=>v[0]===name)
 await placeAt(view('entry'));await measure('walk-gate','KeyW',3400)
 await placeAt(view('front'));await measure('walk-front','KeyW',3000)
 await placeAt(view('bend'));await measure('turn','ArrowRight',3050)
 await placeAt(view('habitat'));await measure('habitat-turn','ArrowLeft',3000)
 stats.all=summary(rows)
 stats.heapMiB=performance.memory?round(performance.memory.usedJSHeapSize/1048576):null
 stats.resources={...r.info.memory}
 stats.pass=stats.playableMs<=5000&&stats.all.timeAt30Pct>=90
 report('result',stats)
 if(traverse){
   report('traversing')
   jump(0)
   stats.traverseStartMs=round(performance.now())
   const start=walked,part=[],spikes=[]
   const {line}=giraffeWalkRoute
   // Separate time in the game's update and render calls from time
   // between animation frames. These numbers measure main-thread time,
   // including any driver waits. They aren't GPU timer queries.
   const light=updateZooLight,build=buildTile,draw=r.render
   let started=0,buildMs=0,builds=0,detail=null,previous=null
   updateZooLight=function(ms){
     started=performance.now();buildMs=builds=0
     return light(ms)
   }
   buildTile=function(t){
     const at=performance.now()
     build(t);buildMs+=performance.now()-at;builds++
   }
   r.render=function(...args){
     const at=performance.now()
     draw.apply(this,args)
     const end=performance.now()
     detail={start:round(started),end:round(end),update:round(at-started),draw:round(end-at),builds,buildMs:round(buildMs)}
   }
   let last=await next(),peak=0
   // Accelerated traversal is a tile-loading stress test in this isolated
   // frame only. The playable game has no pace multiplier.
   const motion=globalThis.EarthMotion
   if(traverse===3)globalThis.EarthMotion={...motion,onFoot(body,x,z,mps,dt){
     motion.onFoot(body,x,z,mps,dt,3)
   }}
   keys.KeyW=1
   try{
     for(const [x,z] of line.slice(1)){
       const at=performance.now()
       while(Math.hypot(cam.position.x-x,cam.position.z-z)>.21){
         if(performance.now()-at>45000)throw Error('Route blocked near '+[x,z])
         yaw=Math.atan2(cam.position.x-x,cam.position.z-z)
         pitch=-.045
         const now=await next()
         if(now>last)part.push({dt:now-last,calls:r.info.render.calls,tris:r.info.render.triangles})
         if(now-last>50){
           spikes.push({
             ms:round(now-last),meters:round(walked-start),x:round(cam.position.x),z:round(cam.position.z),
             calls:r.info.render.calls,triangles:r.info.render.triangles,tilesWaiting:pendingTiles.size,
             previous,current:detail,betweenMs:previous&&detail?round(detail.start-previous.end):null
           })
           // Retain the worst stalls even if they happen late in a busy run.
           if(spikes.length>30){
             const least=spikes.reduce((i,v,j)=>v.ms<spikes[i].ms?j:i,0)
             spikes.splice(least,1)
           }
         }
         previous=detail
         peak=Math.max(peak,performance.memory?.usedJSHeapSize||0)
         last=now
       }
     }
   }finally{keys.KeyW=0;globalThis.EarthMotion=motion;updateZooLight=light;buildTile=build;r.render=draw}
   stats.traverse={...summary(part),meters:round(walked-start),pace:traverse,spikes,peakHeapMiB:peak?round(peak/1048576):null}
   stats.pass=stats.pass&&stats.traverse.timeAt30Pct>=90&&stats.traverse.meters>530
   report('result',stats)
 }
 if(!traverse||signs||people)for(const pose of views){
   await placeAt(pose)
   // The WebGL back buffer need not be preserved outside a render callback.
   r.render(scene,cam)
   report(pose[0],cv.toDataURL('image/jpeg',.94))
 }
 if(signs){
   // Exercise production input handlers after the timed sample. A numbered
   // sign is for reading only, even where it is close to a travel pin.
   const check=(ok,msg)=>{if(!ok)throw Error(msg)}
   await placeAt(view('six'))
   lookForSign()
   check(focusSign?.id===6&&!signHint.hidden,'Missing Front St. prompt')
   const here=cam.position.clone(),before=yaw
   document.dispatchEvent(new KeyboardEvent('keydown',{code:'KeyF',bubbles:true}))
   check(guide.open&&signCard.querySelector('.signDisc')?.textContent==='6','F did not read 6')
   check(signCard.textContent.includes('Outback')&&signCard.textContent.includes('Restrooms'),'Incomplete Front St. sign')
   signCard.querySelector('.signMap').click()
   await next()
   report('numbered-map',atlas.toDataURL('image/jpeg',.94))
   const stopButtons=[...list.querySelectorAll('button')]
   check(stopButtons.length===data.stops.length,'Missing zoo stop buttons')
   check(stopButtons.filter(b=>b.textContent.includes('🚡')).map(b=>b.firstChild.textContent).join('/')==='Skyfari East/Skyfari West','Invalid tram stops')
   const pins=mapPins.filter(pin=>pin.post)
   check(pins.length===18,'Wrong number of map locations')
   for(const pin of pins){
     const rect=atlas.getBoundingClientRect()
     atlas.dispatchEvent(new MouseEvent('click',{clientX:rect.left+(pin.x+480)*rect.width/1000,clientY:rect.top+(pin.z+300)*rect.height/900}))
     check(signCard.querySelector('.signDisc')?.textContent===String(pin.post.id)&&guide.classList.contains('reading'),'Wrong card at '+pin.post.id)
     check(guide.scrollWidth<=guide.clientWidth+1,'Card overflow at '+pin.post.id)
     signCard.querySelector('.signMap').click()
   }
   check(here.distanceTo(cam.position)<.001&&before===yaw,'Reading a sign moved the visitor')
   guide.close()
   await next()
   const probes=[['welcome','Front Street map'],['two',2],['plaza',4],['five-close',5],['six-approach',6],['eight',8],['timber','Africa Rocks'],['treetops','treetops']]
   for(const [name,id] of probes){
     await placeAt(view(name))
     lookForSign()
     check((focusSign?.id||focusSign?.title||focusSign?.source)===id,'Wrong approach prompt at '+name)
     const angle=focusSign.arms[0].deg,at=cam.position.clone()
     signHint.click()
     if(name==='welcome')check(signCard.textContent.includes('Rondavel/Restrooms')&&signCard.textContent.includes('Rentals'),'Missing map board arrows')
     if(name==='two')check(signCard.querySelectorAll('.signFace').length===1,'Street header offered a false direction')
     if(name==='plaza')check(signCard.textContent.includes('Outback')&&signCard.textContent.includes('Africa Rocks'),'Missing Front St. destinations')
     const turnButton=signCard.querySelector('.signFace')
     check(turnButton,'Missing turn control at '+name)
     turnButton.click()
     for(let n=0;signTurn!=null&&n<140;n++)await next()
     check(Math.abs(ZooSigns.relative(angle,yaw))<.02&&cam.position.distanceTo(at)<.01,'Turn displaced visitor or faced wrong way at '+name)
   }
   await placeAt(view('six'))
   pitch=-1.19
   await next();await next();lookForSign()
   check(!focusSign&&signHint.hidden,'Looking down still offered a sign')
   await placeAt(view('six'))
   if(innerWidth<innerHeight){
     yaw+=.64
     await next();await next();lookForSign()
     check(focusSign?.id!==6,'Prompt for a sign off the edge in portrait')
     await placeAt(view('six'))
   }
   const marker=ZooSigns.nearestPost(cam.position.x,cam.position.z)
   const point=new V(marker.x,H(marker.x,marker.z)+3.95,marker.z).project(cam)
   tap={x:(point.x+1)*innerWidth/2,y:(1-point.y)*innerHeight/2}
   tapWalk({clientX:tap.x,clientY:tap.y})
   check(guide.open&&signCard.querySelector('.signDisc')?.textContent==='6','Tap on disc failed')
   guide.close()
   await next()
   await placeAt(view('welcome'))
   const board=ZooSigns.readable.find(p=>p.source==='welcome')
   const center=new V(board.x,H(board.x,board.z)+1.62,board.z).project(cam)
   tap={x:(center.x+1)*innerWidth/2,y:(1-center.y)*innerHeight/2}
   tapWalk({clientX:tap.x,clientY:tap.y})
   check(guide.open&&signCard.textContent.includes('Rondavel/Restrooms'),'Finger tap on Front Street map missed')
   signCard.querySelector('.signMap').click()
   check(!guide.classList.contains('reading')&&guide.open,'Board could not open map')
   guide.close()
   await next()
   await placeAt(view('hangout'))
   lookForSign()
   check(focusSign?.source==='hangout','Missing red landmark prompt at 8')
   const red=focusSign,spot=cam.position.clone()
   const xy=new V(red.x,H(red.x,red.z)+red.readHeight,red.z).project(cam)
   tap={x:(xy.x+1)*innerWidth/2,y:(1-xy.y)*innerHeight/2}
   tapWalk({clientX:tap.x,clientY:tap.y})
   check(guide.open&&signCard.querySelector('.hangoutArt')&&signCard.textContent.includes('Front Street'),'Tap missed the red café panel')
   check(guide.scrollWidth<=guide.clientWidth+1&&cam.position.distanceTo(spot)<.01&&!goal,'Reading the red sign moved the visitor or overflowed')
   guide.close();await next()
   await placeAt(view('stray'))
   const lost=cam.position.clone(),backBtn=document.getElementById('faceRoute')
   mapBtn.click()
   check(!backBtn.hidden&&document.getElementById('walkCue').textContent.includes('Center Street'),'Missing return to 8')
   backBtn.click()
   for(let n=0;signTurn!=null&&n<140;n++)await next()
   const bearing=Math.atan2(140.95-lost.x,lost.z+.12)*180/Math.PI
   check(!guide.open&&cam.position.distanceTo(lost)<.01&&Math.abs(ZooSigns.relative(bearing,yaw))<.02,'Turn back to 8 failed')
   await placeAt(view('patio'))
   mapBtn.click()
   check(backBtn.hidden&&document.getElementById('walkCue').textContent.includes('tables'),'Stale route on the patio')
   guide.close();await next()
   jump(4)
   await next();await next();lookForSign()
   check(focusSign?.source==='giraffe','Missing panel prompt at Giraffe stop')
   document.dispatchEvent(new KeyboardEvent('keydown',{code:'KeyF',bubbles:true}))
   check(guide.open&&signCard.textContent.includes('December 2024'),'Missing date on giraffe panels')
   const names=[...signCard.querySelectorAll('.profileList button')]
   check(names.map(b=>b.textContent).join('/')==='Mawe/Harriet/Saba/Nicky/Chifu','Wrong panel order')
   for(const b of names){
     b.click()
     check(signCard.querySelector('.profileCaption').textContent.startsWith(b.textContent),'Wrong enlarged panel')
     check(guide.scrollWidth<=guide.clientWidth+1,'Profile overflow')
   }
   guide.close();await next()
   await placeAt(view('closeup'))
   const panel=ZooSigns.meshes.find(m=>m.userData.sign.source==='giraffe')
   // Choose a visible off-centre card on the wide screen.
   const wide=innerWidth>innerHeight
   const pt=panel.localToWorld(new V(wide?.624:0,0,0)).project(cam),readFrom=cam.position.clone()
   check(Math.abs(pt.x)<1&&Math.abs(pt.y)<1,'Giraffe panel outside the frame')
   tap={x:(pt.x+1)*innerWidth/2,y:(1-pt.y)*innerHeight/2}
   tapWalk({clientX:tap.x,clientY:tap.y})
   check(guide.open&&signCard.querySelector('.profileCard'),'Tap on tilted panel failed')
   check(signCard.querySelector('[aria-pressed=true]')?.textContent===(wide?'Nicky':'Saba'),'Wrong profile at tap')
   check(cam.position.distanceTo(readFrom)<.01&&!goal,'Reading panel moved the visitor')
   signCard.querySelector('.signMap').click()
   check(guide.open&&!guide.classList.contains('reading'),'Panel could not open the map')
   guide.close();await next()
   jump(0)
   await next()
   tap={x:innerWidth/2,y:innerHeight/2}
   tapWalk({clientX:tap.x,clientY:tap.y})
   check(goal&&goal.x<cam.position.x-2,'Tap toward the gate failed')
   reset()
   report('verified-signs',{pins:pins.length,turns:probes.length,profiles:names.length,hangout:true,faceRoute:true,viewport:[innerWidth,innerHeight]})
 }
 if(people&&gameHost){
   const check=(x,msg)=>{if(!x)throw Error(msg)}
   const key=code=>window.dispatchEvent(new KeyboardEvent('keydown',{code,cancelable:true}))
   const capture=(name,side=false)=>{
     const before=cam.position.clone(),q=cam.quaternion.clone(),a=walker.ang
     if(side){
       const B=gameHost.model.userData.real?.B
       if(B){
         const xyz=p=>{
           const x=p.x-before.x,z=p.z-before.z
           return [x*C(a)+z*S(a),-x*S(a)+z*C(a),p.y-roadHeight].map(n=>Math.round(n*1000))
         }
         if(ZooHands.held.kind==='cup'){
           const cup=ZooHands.held.g.position,radii=[]
           for(const f of B.rh.children){
             const joint=f.children[0]?.children[0]
             if(!f.isBone||!joint?.isBone)continue
             const p=joint.getWorldPosition(new V())
             // Compare the last joint of each digit with the 42 mm cup.
             radii.push(Math.round(Math.hypot(p.x-cup.x,p.z-cup.z)*1000))
           }
           check(radii.length===5&&radii.every(mm=>mm>=42&&mm<=58),'Cup grip missed the wall '+radii)
           report('grip-'+name,radii)
           if(name==='sip'||name==='seated-sip'){
             // The model has a head joint but no lip marker. Check the
             // straw tip relative to that joint in the player's frame.
             const straw=xyz(ZooHands.held.g.localToWorld(new V(.02,.26,0)))
             const head=xyz(B.head.getWorldPosition(new V()))
             const [forward,side,up]=straw.map((n,i)=>n-head[i])
             report('straw-'+name,{forward,side,up})
             check(forward>=80&&forward<=165&&Math.abs(side)<35&&Math.abs(up)<45,'Straw missed the face')
           }
         }
         if(name==='lift-side'){
           const knuckles=[B.rf2,B.lf2]
           for(const k of knuckles){
             const finger=xyz(k.getWorldPosition(new V()))
             const end=xyz(k.children[0].children[0].getWorldPosition(new V()))
             check(finger[2]-end[2]>38,'Open fingers on chair')
           }
         }
         report('rig-'+name,Object.fromEntries([['prop',xyz(ZooHands.held.g.position)],...['head','rua','rfa','rh','rf2','lh','lf2'].map(b=>[b,xyz(B[b].getWorldPosition(new V()))])]))
       }
       const s=side==='reverse'?-1:1
       cam.position.x+=-s*2.15*Math.sin(a)+1.12*Math.cos(a)
       cam.position.z+=s*2.15*Math.cos(a)+1.12*Math.sin(a)
       cam.position.y-=.21
       cam.lookAt(before.x+.18*Math.cos(a),before.y-.53,before.z+.18*Math.sin(a))
     }
     r.render(scene,cam);report(name,cv.toDataURL('image/jpeg',.94))
     cam.position.copy(before);cam.quaternion.copy(q);cam.updateMatrixWorld()
   }
   const button=id=>document.getElementById(id)
   const fit=()=>{
     const boxes=['sitBtn','peopleBtn','handBtn','readSign'].map(button).filter(b=>!b.hidden).map(b=>b.getBoundingClientRect())
     for(const [i,a] of boxes.entries()){
       check(a.left>=0&&a.right<=innerWidth&&a.top>=0&&a.bottom<=innerHeight,'Action outside viewport')
       for(const b of boxes.slice(i+1))check(a.right<=b.left||a.left>=b.right||a.bottom<=b.top||a.top>=b.bottom,'Overlapping actions')
     }
   }
   await placeAt(view('patio'))
   check(button('handBtn').textContent.includes('cup')&&!button('handBtn').hidden,'Missing cup')
   button('handBtn').click();await next()
   check(ZooHands.held?.kind==='cup','Tap pickup')
   pitch=-.12;await next();fit()
   capture('drink-first')
   key('KeyV');await next();await next()
   check(chase&&ZooHands.held?.kind==='cup','Camera dropped drink')
   capture('drink-side',true)
   // Give a slow readback a frame to finish before starting the timed action.
   await next()
   key('KeyU')
   const start=performance.now()
   while(performance.now()-start<550)await next()
   capture('sip',true)
   check(!ZooHands.held.body,'Cup blocking movement')
   while(performance.now()-start<1160)await next()
   // Take the same cup to the north chair. No saved prop is overwritten.
   roadHeight=H(120,-5.73);cam.position.set(120,roadHeight+1.65,-5.73)
   yaw=Math.PI;walker.ang=Math.PI/2;await next();await next();fit()
   check(!button('sitBtn').hidden,'No seat with cup')
   button('sitBtn').click();await next();await next();fit()
   check(ZooHands.seated&&ZooHands.held?.kind==='cup','Could not sit with cup')
   capture('seated',true)
   check(ZooHands.held.g.position.y>H(120,-4)+.8,'Held cup inside table')
   key('KeyV');await next()
   check(ZooHands.seated&&!chase,'View stood up')
   key('KeyU')
   const sipAt=performance.now()
   while(performance.now()-sipAt<200)await next()
   key('KeyV');await next()
   while(performance.now()-sipAt<550)await next()
   check(chase&&ZooHands.seated&&ZooHands.held?.kind==='cup'&&button('peopleBtn').textContent.includes('Sipping'),'Switched view during sip')
   capture('seated-sip',true)
   key('KeyV');await next()
   key('KeyW');await next();await next();window.dispatchEvent(new KeyboardEvent('keyup',{code:'KeyW'}))
   check(!ZooHands.seated,'Could not stand by walking')
   ZooHands.reset()
   roadHeight=H(120,-5.73);cam.position.set(120,roadHeight+1.65,-5.73)
   yaw=Math.PI;walker.ang=Math.PI/2;walker.vx=walker.vy=0;await next()
   key('KeyG');await next()
   check(ZooHands.held?.big&&!ZooHands.held.body.active,'Chair pickup')
   key('KeyG');await next()
   check(ZooHands.held?.big,'Dropped chair inside table')
   const chair=ZooHands.held
   const forward=async code=>{
     key(code)
     for(let i=0;i<21;i++)await next()
     window.dispatchEvent(new KeyboardEvent('keyup',{code}))
   }
   await forward('KeyW')
   check(cam.position.z< -5.66,'Pushed the chair through the table')
   check(!ZooCarry.contact(cam.position.x,cam.position.z,roadHeight,walker.ang,trailSolids),'Chair clipped into table')
   const atEdge=cam.position.z
   await forward('KeyS')
   check(cam.position.z<atEdge-.18,'Pinned at the table')
   walker.vx=walker.vy=0
   yaw=0
   const pivotAt=performance.now()
   while(performance.now()-pivotAt<1300){
     await next()
     check(!ZooCarry.contact(cam.position.x,cam.position.z,roadHeight,walker.ang,trailSolids),'Chair corner clipped while turning')
   }
   const center=chair.g.position.clone()
   capture('lift-first')
   for(let i=0;i<10;i++){
     key('KeyV');await next();await next()
     check(ZooHands.held===chair&&chair.g.position.distanceTo(center)<.002,'Changing view moved the chair')
   }
   key('KeyV');await next();capture('lift-side',true);capture('lift-other','reverse')
   jump(0)
   check(!ZooHands.held&&chair.body.active&&chair.g.position.distanceTo(chair.rest)<.001,'Dangling chair after travel')
   if(chase)gameHost.action('view')
   await placeAt(view('pondwalk'))
   const crowd=[...ACTORS].filter(a=>a.g.userData.people).flatMap(a=>a.g.userData.people)
   let reply=null
   for(const v of crowd){
     if(!v.live)continue
     for(const side of [1,-1]){
       const x=v.x+side*2.7*Math.sin(v.root.rotation.y),z=v.z+side*2.7*Math.cos(v.root.rotation.y)
       const loc=trailSurface(x,z,H(x,z))
       if(!loc||Math.hypot(loc.x-x,loc.z-z)>.08)continue
       roadHeight=loc.h;cam.position.set(x,loc.h+1.65,z);yaw=Math.atan2(x-v.x,z-v.z);pitch=-.2;walker.ang=-yaw-Math.PI/2
       ZooHands.carry(null,false)
       if(!button('peopleBtn').hidden){key('KeyU');reply=crowd.find(p=>p.wave>performance.now()/1000);if(reply)break}
     }
     if(reply)break
   }
   check(reply,'No nearby visitor could respond')
   const waveAt=performance.now()
   while(performance.now()-waveAt<730)await next()
   check(reply.arms[0].elbow.rotation.x<-.65,'Visitor did not raise a hand')
   check(crowd.filter(p=>p.wave>performance.now()/1000).length===1,'A whole party waved at once')
   const remote={arms:{ra:{sh:new T.Object3D(),el:new T.Object3D()}}}
   const wire=JSON.parse(JSON.stringify({ac:'zoo',rd:gameHost.poseTag()}))
   gameHost.peerPose(remote,wire.rd,50)
   check(remote.arms.ra.sh.rotation.z>Math.PI+.6,'Peer wave did not play')
   remote.arms.ra.sh.rotation.set(0,0,0)
   gameHost.peerPose(remote,wire.rd,2500)
   check(!remote.arms.ra.sh.rotation.z,'Expired wave kept playing')
   capture('greeting')
   report('verified-people',{visitors:crowd.length,sip:true,seated:true,chair:true,viewChanges:10,tableClear:true,wave:true,peerPose:true,viewport:[innerWidth,innerHeight]})
   jump(0)
 }
 obs?.disconnect()
 report('done')
}) (window.bench).catch(e=>window.bench.report('failed',String(e)))
