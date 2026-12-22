// Serve the repository and pass the origin, optionally a screenshot directory.
// Use the phone and the real canvas dispatcher on both pointer types.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const pp=require(require.resolve('puppeteer-core',{paths:[__dirname,path.resolve(__dirname,'../../../tools/test')]}))
const base=new URL(process.argv[2]||'http://127.0.0.1:8000').origin,out=process.argv[3]
const executablePath=process.env.CHROME_PATH||'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
const wait=ms=>new Promise(r=>setTimeout(r,ms))
async function check(browser,touch){
 const context=await browser.createBrowserContext(),p=await context.newPage()
 const mode=touch?'phone':'desktop',errors=[]
 const snap=async label=>{if(out)await p.screenshot({path:path.join(out,mode+'-'+label+'.jpg'),quality:89})}
 const hit=(x,y)=>touch?p.touchscreen.tap(x,y):p.mouse.click(x,y)
 const cdp=await p.createCDPSession()
 async function gesture(x,y,dx,dy,pinch=false){
   if(!touch){
     await p.mouse.move(x,y)
     await p.mouse.down()
     await p.mouse.move(x+dx,y+dy,{steps:8})
     await p.mouse.up()
   }else{
     const points=t=>pinch?[-1,1].map((sign,i)=>({x:x+sign*(27+dx*t),y,id:i+1})):[{x:x+dx*t,y:y+dy*t,id:1}]
     const send=(type,touchPoints)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints})
     await send('touchStart',points(0))
     for(let j=1;j<=7;j++)await send('touchMove',points(j/7))
     await send('touchEnd',[])
   }
   await wait(125)
 }
 try{
   p.on('pageerror',e=>errors.push(e.message))
   await p.setViewport(touch?{width:360,height:740,isMobile:true,hasTouch:true}:{width:1240,height:820})
   await p.setRequestInterception(true)
   p.on('request',r=>{
     if(!['HEAD','GET','OPTIONS'].includes(r.method())||/firebaseio\.com|firebasedatabase\.app|analytics|googletag|clarity\.ms/.test(r.url()))return r.abort()
     r.continue()
   })
   await p.goto(base+'/?place=zoo&stop=0&notrace=1&hour=12',{waitUntil:'domcontentloaded'})
   await p.waitForSelector('#zooVisit #phoneBtn',{visible:true,timeout:85000})
   const f=await (await p.$('#zooVisit iframe')).contentFrame()
   await f.waitForFunction(()=>!!gameHost.planner&&roadHeight>10&&!pendingTiles.size,{timeout:55000})
   const control=async(frame,selector)=>{
     await frame.waitForSelector(selector,{visible:true,timeout:6000})
     if(touch)await frame.tap(selector)
     else await frame.click(selector)
   }
   const open=async()=>{
     await control(p,'#phoneBtn')
     await control(p,'#phonePanel:not([hidden]) [data-app="map"]')
     await f.waitForSelector('#guide[open] #atlasIn',{visible:true,timeout:6000})
     await f.$eval('#atlasPanel',el=>el.scrollIntoView({block:'center'}))
     await wait(220)
     assert.ok(await f.evaluate(()=>{
       const close=document.getElementById('close').getBoundingClientRect()
       const bar=guide.querySelector('.guideHeading').getBoundingClientRect()
       return bar.top<=close.top&&bar.bottom>=close.bottom&&
         bar.width>=guide.clientWidth-50&&bar.left<=close.left&&bar.right>=close.right
     }),'The close button must stay inside the map heading while scrolling')
   }
   const state=()=>f.evaluate(()=>{
     const box=document.getElementById('atlasView').getBoundingClientRect(),r=atlas.getBoundingClientRect()
     return {visible:guide.open&&!guide.classList.contains('reading'),x:box.left+box.width/2,y:box.top+box.height/2,
       left:r.left-box.left,top:r.top-box.top,zoom:r.width/box.width,scroll:guide.scrollTop,
       position:cam.position.toArray(),overflow:guide.scrollWidth-guide.clientWidth,w:box.width,h:box.height}
   })
   const tapMap=async target=>{
     const [x,y]=await f.evaluate(target=>{
       const r=atlas.getBoundingClientRect()
       const pin=target==='sign'?mapPins.find(p=>p.post?.id===11):target==='stop'?mapPins.find(p=>p.i===4&&!p.w):{x:139.51,z:60.62}
       return [r.left+(480+pin.x)*r.width/1000,r.top+(300+pin.z)*r.height/900]
     },target)
     await hit(Math.round(x),Math.round(y))
   }
   await open()
   const initial=await state()
   assert.ok(initial.visible&&initial.zoom===1&&initial.overflow===0,JSON.stringify(initial))
   await snap('fit')
   // The strip beside the map must still scroll the dialog.
   const side=await f.$eval('#guide',el=>el.getBoundingClientRect().left+8)
   if(touch)await gesture(side,initial.y,0,-78)
   else {await p.mouse.move(side,initial.y);await p.mouse.wheel({deltaY:86});await wait(180)}
   assert.ok((await state()).scroll>initial.scroll+20,'Lost vertical scroll')
   await f.$eval('#atlasPanel',el=>el.scrollIntoView({block:'center'}))
   await control(f,'#atlasIn')
   assert.equal((await state()).zoom,1.5)
   await control(f,'#atlasOut')
   assert.equal((await state()).zoom,1)
   if(touch)await gesture(initial.x,initial.y,20,0,true)
   else{
     await f.focus('#atlasView')
     await p.keyboard.press('Equal')
     await p.keyboard.press('ArrowRight')
   }
   const zoomed=await state()
   assert.ok(zoomed.visible&&zoomed.zoom>1.4,'Zoom failed '+JSON.stringify(zoomed))
   await gesture(zoomed.x,zoomed.y,38,15)
   const moved=await state()
   assert.ok(moved.visible&&moved.left>zoomed.left+30,'Drag failed '+JSON.stringify(moved))
   assert.deepEqual(moved.position,initial.position,'Gesture moved visitor')
   await snap('zoom')
   await tapMap('sign')
   await f.waitForSelector('#guide.reading .signMap',{visible:true,timeout:5000})
   assert.equal(await f.$eval('.signDisc',el=>el.textContent),'11')
   await control(f,'#signCard .signMap')
   const back=await state()
   assert.ok(back.visible&&back.zoom===moved.zoom&&Math.abs(back.left-moved.left)<1&&Math.abs(back.scroll-moved.scroll)<2,'Lost map after sign '+JSON.stringify(back))
   assert.deepEqual(back.position,moved.position)
   await tapMap('stop')
   await f.waitForFunction(()=>!guide.open&&id===4,{timeout:6000})
   await open()
   assert.equal((await state()).zoom,1,'Reopened map is not fitted')
   await control(f,'#atlasIn')
   const v=await state()
   await gesture(v.x,v.y,v.w*.32,v.h*.32)
   const edge=await state()
   assert.ok(edge.visible&&Math.abs(edge.left)<1&&Math.abs(edge.top)<1,'Pan beyond edge')
   await control(f,'#atlasFit')
   assert.equal((await state()).zoom,1)
   if(!touch){
     await f.focus('#atlasIn')
     for(let i=0;i<5;i++)await p.keyboard.press('Equal')
     assert.equal((await state()).zoom,4)
     assert.ok(await f.$eval('#atlasIn',el=>el.disabled))
     await p.keyboard.press('0')
     assert.equal((await state()).zoom,1)
   }
   await control(f,'#atlasIn')
   await tapMap('trail')
   await f.waitForFunction(()=>!guide.open,{timeout:6000})
   const path=await f.evaluate(()=>[current.id,cam.position.x,cam.position.z])
   // Pointer click coordinates arrive at integer CSS pixels.
   assert.equal(path[0],157)
   assert.ok(Math.hypot(path[1]-139.51,path[2]-60.62)<(touch?2.3:1.1),'Center Street '+path)
   assert.deepEqual(errors,[])
   console.log(mode,'scroll, zoom, pan, sign return, green stop, fit and trail tap passed')
 }catch(e){await snap('failure');console.error(mode,errors);throw e}
 finally{await context.close()}
}
;(async()=>{
 if(out)fs.mkdirSync(out,{recursive:true})
 const browser=await pp.launch({executablePath,headless:true,protocolTimeout:150000,
   args:['--disable-background-timer-throttling','--disable-renderer-backgrounding','--use-angle=metal','--enable-unsafe-swiftshader']})
 try{for(const touch of [false,true])await check(browser,touch)}
 finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
