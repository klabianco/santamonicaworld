// node tests/browser/zoo-paths.cjs http://127.0.0.1:8000 [--complete]
// Desktop and a touch viewport in real Chrome. --complete adds both full
// cable journeys, lift banks, polar galleries and Wild Woods loop in real time.
const assert=require('node:assert/strict'),path=require('node:path')
const pp=require(require.resolve('puppeteer-core',{paths:[__dirname,path.resolve(__dirname,'../../../tools/test')]}))
const origin=new URL(process.argv[2]||'http://127.0.0.1:8000').origin
const complete=process.argv.includes('--complete')
const executablePath=process.env.CHROME_PATH||'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
const wait=ms=>new Promise(resolve=>setTimeout(resolve,ms))
async function exercise(browser,touch){
 const ctx=await browser.createBrowserContext()
 const p=await ctx.newPage(),errors=[]
 const mode=touch?'touch':'desktop'
 p.on('pageerror',e=>errors.push(e.message))
 p.on('response',r=>{if(r.status()>=400&&r.url().startsWith(origin+'/wild-walk/'))errors.push(r.status()+' '+r.url())})
 p.on('console',m=>{if(/shader error|webgl.*context_lost|invalid framebuffer/i.test(m.text()))errors.push(m.text().slice(0,250))})
 await p.setViewport(touch?{width:390,height:844,isMobile:true,hasTouch:true}:{width:1240,height:765})
 await p.setRequestInterception(true)
 p.on('request',r=>{
   if(!['HEAD','GET','OPTIONS'].includes(r.method())||/firebaseio\.com|firebasedatabase\.app|analytics|googletag|clarity\.ms/.test(r.url()))return r.abort()
   r.continue()
 })
 try{
  await p.goto(origin+'/?place=zoo&stop=2&notrace=1&hour=12',{waitUntil:'domcontentloaded'})
  await p.waitForSelector('#zooVisit #phoneBtn',{visible:true,timeout:85000})
  const f=await (await p.$('#zooVisit iframe')).contentFrame()
  await f.waitForFunction(()=>!!gameHost.planner&&roadHeight>10&&!pendingTiles.size,{timeout:45000})
  assert.equal(await f.evaluate(()=>cpu),false,'Requires WebGL')
  const focus=()=>p.focus('#zooVisit iframe')
  const use=async (which='#rideBtn')=>{
    await f.waitForSelector(which,{visible:true,timeout:5000})
    if(which==='#rideBtn')assert.equal(await f.$eval(which,b=>b.textContent.includes('[E]')),!touch)
    if(touch)await f.tap(which)
    else {await focus();await p.keyboard.press('e')}
  }
  const landed=async h=>{
    const d=await f.evaluate(h=>{
      const {x,y,z}=cam.position,q=trailSurface(x,z,roadHeight)
      return Math.max(Math.abs(y-roadHeight-1.65),Math.hypot(q.x-x,q.z-z,q.h-roadHeight),Math.abs(h-roadHeight))
    },h)
    assert.ok(d<.08,'Exit floor mismatch '+d)
  }
  const settle=async()=>{
    await f.waitForFunction(()=>!pendingTiles.size&&!goal,{timeout:22000})
    await wait(430)
    assert.deepEqual(errors,[])
  }
  // Place the visitor once at each test approach. Navigation from there
  // runs on the normal frame loop, including tile loading and the doors.
  async function start(x,z,h,angle){
    await f.evaluate(([x,z,h,a])=>{
      aim(x,z,x-Math.sin(a),z-Math.cos(a),null,-.07)
      const q=trailSurface(x,z,h)
      if(!q||Math.hypot(q.x-x,q.z-z,q.h-h)>.18)throw Error('Missing approach '+[x,z,h])
      cam.position.set(x,q.h+1.65,z)
      current=q.surface;roadHeight=q.h;chase=false;spawnCheck=false
      refresh();updateUI()
    },[x,z,h,angle])
    await settle()
  }
  async function walk(line){
    for(const [x,z] of line){
      await f.evaluate(([x,z])=>{goal={x,z,stuck:0}},[x,z])
      await f.waitForFunction(()=>!goal,{timeout:17500})
      const gap=await f.evaluate(([x,z])=>Math.hypot(cam.position.x-x,cam.position.z-z),[x,z])
      assert.ok(gap<.51,'Stopped '+gap+' m before '+[x,z])
    }
  }
  const jump=async i=>{
    await f.evaluate(i=>jump(i),i)
    await settle()
    assert.ok(await f.evaluate(()=>!skyRide&&!ZooLifts.active&&!ZooHands.seated))
  }
  // Quick travel and return at every listed stop, with a check against
  // the public surface on that level rather than the terrain below it.
  const stops=await f.evaluate(()=>data.stops.length)
  for(let i=0;i<stops;i++){
    await jump(i)
    await landed(await f.evaluate(()=>roadHeight))
  }
  console.log(mode,stops,'quick travel destinations')
  const sit=async (x,z,h)=>{
    await f.evaluate(([x,z])=>{yaw=Math.atan2(cam.position.x-x,cam.position.z-z);pitch=-.43},[x,z])
    await f.waitForFunction(()=>!sitBtn.hidden&&!nearSkyfari(),{timeout:4500})
    await use('#sitBtn');await f.waitForFunction(()=>ZooHands.seated&&!skyRide,{timeout:4000})
    await wait(630)
    await use('#sitBtn');await f.waitForFunction(()=>!ZooHands.seated,{timeout:4000})
    await settle();await landed(h)
  }
  await jump(16)
  await walk([[192.81,372.3],[193.6,372.84]])
  await sit(193.31,373.73,89.22)
  await start(165.77,462.35,87.97,Math.PI)
  await walk([[165.67,465.91],[165.86,467.46],[166.5,468.18],[166.905,468.36]])
  await sit(167.52,467.54,87.97)
  console.log(mode,'Skyfari East and rainforest benches')
  async function travel(h){
    await f.waitForFunction(()=>ZooLifts.active,{timeout:4000})
    await f.waitForFunction(()=>ZooLifts.active&&ZooLifts.status().includes('Arriving'),{timeout:52000})
    await f.waitForFunction(()=>!ZooLifts.active,{timeout:22000})
    await settle();await landed(h)
  }
  await start(-106.46,310.52,79.86,.47)
  let from='3'
  for(const to of complete?['D','2','1','3']:[touch?'1':'D']){
    await use()
    const select='[data-lift-floor="'+to+'"]'
    await f.waitForSelector(select,{visible:true,timeout:4000})
    const options=await f.$$eval('[data-lift-floor]',els=>els.map(b=>[b.dataset.liftFloor,b.disabled,b.getBoundingClientRect().bottom<=innerHeight]))
    assert.equal(options.length,4)
    assert.ok(options.every(b=>b[2]&&b[1]===(b[0]===from)))
    if(touch)await f.tap(select)
    else await f.click(select)
    const dest=await f.evaluate(n=>{
      const s=ZooTreetops.lift.stops.find(s=>s.number===n)
      return [...ZooTreetops.landing(0,1.15,s.side),s.y]
    },to)
    await travel(dest[2])
    assert.ok(await f.evaluate(([x,z])=>Math.hypot(cam.position.x-x,cam.position.z-z)<.06,dest),'Wrong side of Treetops elevator')
    from=to
  }
  console.log(mode,'Treetops floor selector and doors')
  if(complete){
    await jump(6)
    const polar=await f.evaluate(()=>{
      chase=true
      const plaza=data.paths[190][3]
      return {line:[...data.paths[189][3].slice(2),...plaza.slice(1,4),
        [-354.6,333.65],[-352.8,333.35],[-350.45,333.25]],
        benches:[5.31,1.91].map(s=>[ZooPlunge.upper.xy(s,2.15),ZooPlunge.upper.xy(s,3.16)]),
        out:[[-349.56,326.67],[-351,325.52],[-352.79,323.15],[-355.83,319.68],[-358.24,319.13],plaza[6]]}
    })
    await walk(polar.line)
    for(const [target,seat] of polar.benches){
      await walk([target])
      await settle()
      assert.equal(await f.evaluate(()=>place.textContent),'Polar Bear Plunge')
      await sit(...seat,await f.evaluate(()=>roadHeight))
    }
    await walk(polar.out)
    console.log(mode,'Polar Bear Plunge, both benches and public trail return')
    for(const name of ['Monkey Trail','Basecamp','Bashor']){
      const [x,z,a,low,high]=await f.evaluate(name=>{
        const site=name==='Basecamp'?ZooBasecamp:name==='Monkey Trail'?ZooMonkey:null
        const {low,high}=site?site.lift:Bashor
        return [...(site?site.landing(0,1.15):Bashor.world(2.98,-2.4)),site?site.lift.a:Math.PI/3,low,high]
      },name)
      await start(x,z,touch?low:high,a)
      await use();await travel(touch?high:low)
      if(name!=='Bashor'){
        await use();await f.waitForFunction(()=>ZooLifts.active,{timeout:4500})
        await wait(3100);await jump(3)
      }
      console.log(mode,name,'elevator and landing')
    }
    await start(269,457.03,86.15,-.26)
    const line=await f.evaluate(()=>{
      const water=[...ACTORS].find(a=>a.g.position.x===270&&a.g.position.z===450)?.g
      if(!water?.visible||!water.children.some(c=>c.isPoints&&c.visible))throw Error('Missing splash jets')
      const points=i=>data.paths[i][3],reverse=i=>points(i).slice(0,-1).reverse()
      return [points(147)[1],points(146)[0],...reverse(129),...reverse(145),...reverse(144),
        points(143)[0],...points(142),points(147)[1],points(146)[0],
        [268.16,450],[268.78,449.05],[270.78,449.03],[271.71,447.96],
        [271.71,446.15],[271.98,444.73],[272.02,446.47],[271.66,448.35]]
    })
    await walk(line)
    console.log(mode,'Wild Woods grotto, bridge and stream',line.length,'targets')
  }
  const fromStation=touch?17:16,toStation=33-fromStation
  await jump(fromStation)
  const canBoard=()=>f.waitForFunction(n=>nearSkyfari()?.from===n,{timeout:4500},fromStation)
  await canBoard()
  await use();await f.waitForFunction(()=>!!skyRide,{timeout:4000})
  await wait(460);await use()
  await f.waitForFunction(()=>!skyRide,{timeout:4000})
  await settle();await canBoard()
  if(complete){
    await use();await f.waitForFunction(()=>!!skyRide,{timeout:4000})
    for(const progress of [.02,.25,.5,.75,.97]){
      await f.waitForFunction(q=>!skyRide||skyRide.ticket.d/SKYFARI.total>=q,{timeout:160000},progress)
      assert.ok(await f.evaluate(n=>skyRide?.to===n&&skyRide.ticket.speed>0&&cam.position.y>H(cam.position.x,cam.position.z),toStation))
    }
    await f.waitForFunction(()=>!skyRide,{timeout:45000})
    await settle()
    const start=await f.evaluate(n=>{
      const [x,z]=ZooSkyfari.exit(data,n)
      return [id,current.id,Math.hypot(cam.position.x-x,cam.position.z-z),x,z]
    },toStation)
    assert.equal(start[0],toStation)
    assert.equal(start[1],touch?35:61)
    assert.ok(start[2]<.035)
    await focus();await p.keyboard.down('w');await wait(2400);await p.keyboard.up('w')
    assert.ok(await f.evaluate(([,,,x,z])=>Math.hypot(cam.position.x-x,cam.position.z-z)>1.8,start))
  }
  await jump(2)
  assert.deepEqual(errors,[])
  console.log('PASS',mode,'Skyfari',fromStation,complete?'through to '+toStation:'board and return')
 }finally{await ctx.close()}
}
;(async()=>{
 const browser=await pp.launch({executablePath,headless:true,protocolTimeout:240000,args:[
   '--disable-background-timer-throttling','--disable-renderer-backgrounding',
   '--disable-backgrounding-occluded-windows','--use-angle=metal','--enable-unsafe-swiftshader']})
 try{for(const touch of [false,true]){
   if(!process.argv.includes(touch?'--desktop':'--mobile'))await exercise(browser,touch)
 }}
 finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
