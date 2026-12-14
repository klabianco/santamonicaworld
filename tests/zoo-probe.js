// Loaded only by zoo-benchmark.html in its own same-origin game frame.
// Observe completed renders. Capture stills after sampling to avoid readback stalls.
;(async function({elapsed,report,traverse}){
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
 if(gameHost&&chase)gameHost.action('view')
 if(gameHost){gameHost.sunPosition=()=>({az:2.35,alt:.81});nextLight=0}
 const views=[
  ['entry',185.4,243.65,170.4,248.86,.165],
  ['bus',130.13,261.68,115,248,.028],
  ['junction',140.85,258.02,131.23,232.5,.025],
  ['front',129.35,206.62,126,177,.018],
  ['bend',150.84,127.09,164,98,.016],
  ['sydney',137.5,-15.8,114,7,.072],
  ['outback',148.73,-4.18,121.88,-22.97,.01],
  ['habitat',40.94,72.31,48.24,86.14,.064]
 ]
 const placeAt=async ([name,x,z,u,v,tilt])=>{
   aim(x,z,u,v);pitch=tilt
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
 for(const pose of views){
   await placeAt(pose)
   // The WebGL back buffer need not be preserved outside a render callback.
   r.render(scene,cam)
   report(pose[0],cv.toDataURL('image/jpeg',.94))
 }
 if(traverse){
   report('traversing')
   jump(0)
   stats.traverseStartMs=round(performance.now())
   const start=walked,part=[]
   const {line}=giraffeWalkRoute
   let last=await next(),peak=0
   mult=traverse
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
         peak=Math.max(peak,performance.memory?.usedJSHeapSize||0)
         last=now
       }
     }
   }finally{keys.KeyW=0;mult=1}
   stats.traverse={...summary(part),meters:round(walked-start),pace:traverse,peakHeapMiB:peak?round(peak/1048576):null}
   stats.pass=stats.pass&&stats.traverse.timeAt30Pct>=90&&stats.traverse.meters>530
   report('result',stats)
 }
 obs?.disconnect()
 report('done')
}) (window.bench).catch(e=>window.bench.report('failed',String(e)))
