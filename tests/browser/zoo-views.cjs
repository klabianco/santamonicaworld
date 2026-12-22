// Serve this repository and run with ORIGIN [optional output directory].
// Exercise the public deep link, walkable floor, map and both device layouts.
// No new players, analytics, votes or saved records in the live game.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const pp=require(require.resolve('puppeteer-core',{paths:[__dirname,path.resolve(__dirname,'../../../tools/test')]}))
const base=new URL(process.argv[2]||'http://127.0.0.1:8000').origin
const out=process.argv[3]
const executablePath=process.env.CHROME_PATH||'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
const wait=ms=>new Promise(resolve=>setTimeout(resolve,ms))
async function check(browser,touch){
 const context=await browser.createBrowserContext()
 const p=await context.newPage(),errors=[],rows={}
 const mode=touch?'mobile':'desktop'
 const click=async selector=>{
   await p.waitForSelector(selector,{visible:true,timeout:7000})
   await p.$eval(selector,b=>b.scrollIntoView({block:'center'}))
   if(touch)await p.tap(selector)
   else await p.click(selector)
 }
 const snap=async key=>{
   if(out)await p.screenshot({path:path.join(out,(touch?'phone-':'')+key+'.jpg'),quality:91,type:'jpeg'})
 }
 try{
   p.on('pageerror',e=>errors.push(e.message))
   p.on('response',r=>{if(r.status()>=400&&r.url().startsWith(base+'/wild-walk/'))errors.push(r.status()+' '+r.url())})
   p.on('console',m=>{if(/shader error|webgl.*context_lost|invalid framebuffer/i.test(m.text()))errors.push(m.text().slice(0,220))})
   await p.setViewport(touch?{width:390,height:844,isMobile:true,hasTouch:true}:{width:1240,height:765})
   await p.setRequestInterception(true)
   p.on('request',r=>{
     if(!['HEAD','GET','OPTIONS'].includes(r.method())||/firebaseio\.com|firebasedatabase\.app|analytics|googletag|clarity\.ms/.test(r.url()))return r.abort()
     r.continue()
   })
   const first=touch?'splashinside':'midbridge'
   await p.goto(base+'/?place=zoo&viewpoint='+first+'&notrace=1&hour=12',{waitUntil:'domcontentloaded'})
   await p.waitForSelector('#zooVisit #phoneBtn',{visible:true,timeout:85000})
   const f=await (await p.$('#zooVisit iframe')).contentFrame()
   await f.waitForFunction(()=>!!gameHost.planner&&roadHeight>10&&!pendingTiles.size,{timeout:52000})
   assert.equal(await f.evaluate(()=>cpu),false,'Requires WebGL')
   const keys=await f.evaluate(()=>Object.keys(ZooViewpoints))
   assert.equal(keys.length,35)
   assert.ok(await f.evaluate(()=>!startAtView('__proto__')&&!startAtView('constructor')&&!startAtView('-11,17')))
   await wait(1250)
   for(const key of [first,...keys.filter(k=>k!==first)]){
     if(key!==first)assert.equal(await f.evaluate(key=>startAtView(key),key),true)
     await f.waitForFunction(()=>!pendingTiles.size&&!goal,{timeout:22000})
     await f.evaluate(()=>new Promise(done=>{
       let n=0
       function next(){if(++n>6&&!pendingTiles.size)done();else requestAnimationFrame(next)}
       requestAnimationFrame(next)
     }))
     const pos=await f.evaluate(key=>{
       const [u,v,X,Z,tilt]=ZooViewpoints[key]
       const {x,y,z}=cam.position,q=trailSurface(x,z,roadHeight)
       const desired=Math.atan2(x-X,z-Z)
       const meshes=batches.flatMap(group=>group.levels)
       if(!meshes.length||!meshes.every(m=>m.isInstancedMesh&&m.count<=m.instanceMatrix.count&&
         m.castShadow&&m.material.map===gameHost.plants.map&&!m.geometry.isPlaneGeometry)){
         throw Error(key+' invalid plant buffers or missing shared leaves')
       }
       if(key==='canopy'){
         // Look up at the reported tree. All three boughs and the clump
         // at its foot should be in the most detailed batch on either screen.
         let boughs=0,blades=0
         const matrix=new T.Matrix4(),centre=new V()
         for(const {levels} of batches){
           const mesh=levels[2]
           for(let i=0;i<mesh.count;i++){
             mesh.getMatrixAt(i,matrix);centre.setFromMatrixPosition(matrix)
             if(Math.hypot(centre.x-2,centre.z-317)>1)continue
             if(centre.y>roadHeight+3)boughs++
             else blades++
           }
         }
         if(boughs!==3||blades!==1)throw Error('Monkey Trail tree lost detail '+[boughs,blades])
       }
       return {x,y,z,yaw,pitch,id:current.id,name:place.textContent,view:chase?'third':'first',
         offset:Math.hypot(u-x,v-z),floor:q?Math.hypot(x-q.x,z-q.z,y-1.65-q.h):null,
         angle:Math.abs(pitch-tilt)+Math.abs(Math.atan2(Math.sin(yaw-desired),Math.cos(yaw-desired)))}
     },key)
     rows[key]=pos
     await snap(key)
     assert.ok(pos.offset<.061&&pos.floor!==null&&pos.floor<.03&&pos.angle<.005&&pos.view==='first',
       key+' '+JSON.stringify(pos))
     assert.ok(pos.name&&!/Zoo trails/i.test(pos.name),key+' place label '+pos.name)
     const labels={reptileentry:'Reptile Walk',turtlewalk:'Reptile Walk',centennial:'Centennial Plaza',sabertooth:'Sabertooth Grill',
       lagroom:'Front Street',lagturn:'Terrace Lagoon',lagstone:'Terrace Lagoon',lagbridge:'Terrace Lagoon',lagfalls:'Terrace Lagoon',
       hippobend:'Hippo Trail',hippoglass:'Hippo Trail',hippolook:'Hippo Trail',canopy:'Monkey Trail'}
     if(labels[key])assert.equal(pos.name,labels[key],key+' place label')
     assert.deepEqual(errors,[])
   }
   console.log(mode,first,'direct link and',keys.length,'public camera positions')
   if(out)fs.writeFileSync(path.join(out,mode+'-views.json'),JSON.stringify(rows,null,2)+'\n')
   // Tap the label rather than the dot. The position comes from the
   // actual rendered font and canvas in this browser.
   await click('#phoneBtn')
   await click('#phonePanel:not([hidden]) [data-app="map"]')
   const sel='#guide[open] #atlas'
   await f.waitForSelector(sel,{visible:true,timeout:6000})
   await f.waitForFunction(()=>mapPins.length>0,{timeout:5000})
   await f.$eval(sel,el=>el.scrollIntoView({block:'center'}))
   await wait(610)
   await snap('trail-map')
   const pin=await f.evaluate(()=>{
     const q=mapPins.find(v=>v.i===6&&v.w)
     return [(q.x+480)/1000,(q.z+300)/900]
   })
   const [x,y]=await f.$eval(sel,(el,[a,b])=>{
     const r=el.getBoundingClientRect()
     return [r.left+a*r.width,r.top+b*r.height]
   },pin)
   if(touch)await p.touchscreen.tap(x,y)
   else await p.mouse.click(x,y)
   await f.waitForSelector(sel,{hidden:true,timeout:5000})
   await f.waitForFunction(()=>id===6&&current.id===189&&!pendingTiles.size,{timeout:13000})
   assert.deepEqual(errors,[])
   console.log(mode,'Polar bears map label to underwater room')
 }finally{await context.close()}
}
;(async()=>{
 if(out)fs.mkdirSync(out,{recursive:true})
 const browser=await pp.launch({executablePath,headless:true,protocolTimeout:180000,
   args:['--disable-background-timer-throttling','--disable-renderer-backgrounding',
   '--disable-backgrounding-occluded-windows','--use-angle=metal','--enable-unsafe-swiftshader']})
 try{for(const touch of [false,true])await check(browser,touch)}
 finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
