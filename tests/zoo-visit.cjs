// Exercise the same foreground clock and controls as the embedded walk.
const assert = require('node:assert/strict')
const vm = require('node:vm')
const walk = require('node:fs').readFileSync(__dirname + '/../wild-walk/walk.js','utf8')
const src = walk.slice(walk.indexOf('function attachZooVisit('),walk.indexOf("document.querySelector('#close')"))
function target(){
  const listeners = {}
  return {
    addEventListener(type,cb,{signal}){
      listeners[type]=cb
      signal.addEventListener('abort',()=>delete listeners[type],{once:true})
    },
    send(type,e={}){listeners[type]?.({type,isTrusted:true,...e})}
  }
}
const document=target(),dialog=target(),guide={open:false},events=[]
const host={menuOpen:false,visitSignal:e=>events.push(e)}
let now=0
const attach=vm.runInNewContext(src+'\nattachZooVisit',{
  document,guide,window:{frameElement:{parentElement:dialog}},performance:{now:()=>now},AbortController
})
assert.equal(attach(null),undefined)
const visit=attach(host)
const frame=ms=>visit.frame(now+=ms)
frame(0)
document.send('keydown',{code:'KeyW',isTrusted:false})
document.send('keydown',{code:'KeyW',metaKey:true})
document.send('pointermove',{buttons:0})
visit.step(2)
visit.exhibit()
frame(10000)
assert.deepEqual(events,['ready'])
dialog.send('pointerdown',{button:0})
visit.step(1)
visit.arrive()
visit.step(1)
visit.exhibit()
assert.deepEqual(events,['ready','input'],'jumping to a stop is not walking')
visit.step(.6)
visit.exhibit()
visit.exhibit()
for(let i=0;i<5;i++){
  frame(1000)
  document.send('pointermove',{buttons:1})
}
assert.deepEqual(events,['ready','input','move','exhibit','active'])
frame(30000)
assert.equal(events.filter(e=>e==='active').length,4,'stop 15s after input')
for(const [target,key] of [[guide,'open'],[host,'menuOpen'],[document,'hidden']]){
  target[key]=true
  document.send('keydown',{code:'KeyW'})
  frame(1000)
  frame(60000)
  target[key]=false
  frame(1000)
}
assert.ok(!events.includes('60s'))
document.send('keydown',{code:'KeyW'})
frame(15000)
frame(240000)
frame(60000)
assert.equal(events.filter(e=>e==='active').length,7)
assert.deepEqual(events.filter(e=>e!=='active'),['ready','input','move','exhibit','60s','5m'])
visit.dispose()
dialog.send('pointerdown',{button:0})
frame(5000)
assert.equal(events.filter(e=>e==='active').length,7)
console.log('Verified zoo controls, walking, exhibit discovery, idle timeout and pause handling')
