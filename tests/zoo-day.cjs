// Test the real scheduler independently of the computer's time zone or WebGL.
const assert=require('node:assert/strict')
const fs=require('node:fs'),vm=require('node:vm')
const source=fs.readFileSync(__dirname+'/../wild-walk/day.js','utf8')
const alerts=[],prefs=new Map(),nodes=new Map()
const el=id=>{
 if(!nodes.has(id))nodes.set(id,{hidden:true})
 return nodes.get(id)
}
let card=[],wallTime,elapsed=0
const ctx={
 document:{getElementById:el},Date:{now:()=>wallTime},performance:{now:()=>elapsed},
 cam:{position:{x:185,z:244}},gameHost:{showAlert:on=>alerts.push(on)},
 ZooHands:{seated:false},ZooTours:{active:false},guide:{open:false},skyRide:null,
 localStorage:{setItem:(k,v)=>prefs.set(k,v),getItem:k=>prefs.get(k)},
 openGuideCard(){
   card=[]
   return (tag,textContent,className)=>{
     const n={tag,textContent,className,dataset:{},isConnected:true,setAttribute(k,v){this[k]=v}}
     card.push(n)
     return n
   }
 }
}
vm.runInNewContext(source+';this.day=ZooDay',ctx)
const day=ctx.day
day.init()
function tick(iso){
 wallTime=Date.parse(iso)
 elapsed+=1000
 day.tick(elapsed)
}
const toast=el('showToast')
tick('2026-12-20T19:49:59Z')
assert(toast.hidden)
tick('2026-12-20T19:50:00Z')
assert.match(toast.textContent,/Africa Rocks Encounter in 10 min/)
tick('2026-12-20T19:51:00Z')
assert.deepEqual(alerts,[true])
toast.onclick()
assert.deepEqual(alerts,[true,false])
assert.equal(card.filter(n=>n.className==='showTime').length,3)
assert(card.some(n=>n.textContent==='11:51 AM · San Diego time'))
tick('2026-12-20T19:59:59Z')
assert(toast.hidden)
tick('2026-12-20T20:00:00Z')
assert(card.some(n=>n.textContent==='12:00 PM · Now'))
ctx.gameHost.menuOpen=true
tick('2026-12-20T20:50:00Z')
assert(toast.hidden)
ctx.gameHost.menuOpen=false
tick('2026-12-20T20:50:02Z')
assert.match(toast.textContent,/Ambassadors in 10 min/)
tick('2026-12-20T21:00:00Z')
assert(toast.hidden)
day.open()
const toggle=card.find(n=>n.textContent.startsWith('10-minute reminders'))
toggle.onclick()
day.init()
tick('2026-12-20T21:50:00Z')
assert(toast.hidden)
toggle.onclick()
tick('2026-12-20T21:50:01Z')
assert.match(toast.textContent,/Wonders in 10 min/)
assert.equal(ctx.gameHost.zooClock(),'1:50 PM')
toast.onclick()
tick('2026-12-20T21:58:59Z')
assert(toast.hidden)
tick('2026-12-21T21:50:00Z')
assert.match(toast.textContent,/Wonders in 10 min/)
tick('2026-12-21T22:00:00Z')
assert(toast.hidden)
tick('2026-07-21T20:50:00Z')
assert.match(toast.textContent,/Wonders in 10 min/)
ctx.gameHost.zooHour=11.833333
tick('2026-07-21T22:10:00Z')
assert.match(toast.textContent,/Africa Rocks Encounter in 10 min/)
console.log('Zoo schedule passed Pacific summer, winter, overrides, rollover, reminders and acknowledgement')
