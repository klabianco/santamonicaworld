// Independent client clocks and a minimal in-memory presence exchange.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict')
const read=name=>fs.readFileSync(__dirname+'/../wild-walk/'+name,'utf8')
const engine=read('three.js'),source=read('rides.js')
const start=1700000000000
const wire=new Map()
function client(id){
  const host={riderKey:id,rideTime:start-9000,*riders(){
    for(const [k,v] of wire)if(k!==id)yield [k,v]
  }}
  const ctx=vm.createContext({gameHost:host,console:{warn(){}}})
  vm.runInContext(engine,ctx)
  const r=vm.runInContext(source+'\nZooRides',ctx)
  const models=[]
  for(const key of ['b','c']){
    const seats=[[-.76,3.65,-3.54],[.76,3.65,-3.54],[-.76,3.65,-4.39],[.76,3.65,-4.39]]
    if(key==='c')seats.pop()
    r.register(key,120,2.5,20,seats,()=>{
      const g=new ctx.THREE.Group()
      models.push(g)
      return g
    },(g,d)=>{g.position.set(d,1,0);return 0})
  }
  function at(seconds){host.rideTime=start+seconds*1000;r.tick()}
  function send(){if(r.local)wire.set(id,r.local.tag);else wire.delete(id)}
  return {r,at,send,models}
}
const a=client('a'),b=client('b'),ground=client('spectator')
const first=a.r.board('b'),other=b.r.board('b')
assert.equal(first.wait,9)
assert.equal(first.speed,0)
assert.equal(a.r.local.tag,b.r.local.tag)
a.send();b.send()
a.at(-8);b.at(-8)
assert.notEqual(first.seat,other.seat,'concurrent window requests')
a.send();b.send()
const c=client('0')
const third=c.r.board('b')
assert.equal(third.seat,2,'prefer an unoccupied window without moving earlier riders')
c.send()
const d=client('d'),e=client('e')
d.r.board('b');d.send()
const queued=e.r.board('b')
assert.equal(queued.wait,29)
assert.equal(e.r.local,null)
ground.at(1)
assert.equal(ground.r.peers.size,4)
assert.equal(ground.models.length,1)
assert.equal(first.departure,other.departure)
assert(first.route.length>0)
for(let n=0;n<=150;n++)a.at(n/10)
b.at(15);ground.at(15)
assert.equal(first.d,35)
assert.equal(first.d,other.d,'a throttled phone catches up without drift')
assert.equal(first.speed,2.5)
assert.equal(ground.r.peers.get('a').x,a.r.local.x)
assert.equal(ground.r.peers.get('b').z,b.r.local.z)
assert.equal(ground.models.length,1)
e.at(1);e.send()
assert.equal(queued.departure,first.departure+20)
ground.at(15)
assert.equal(ground.models.length,2)
const saved=b.r.local.tag
a.r.leave();a.send();b.at(18)
assert.equal(b.r.local.tag,saved,'no seat changes after a departure')
assert.equal(a.r.local,null)
assert.equal(b.r.peers.has('a'),false)
b.at(49);assert.equal(other.speed,1.25)
b.at(50);assert(other.finished&&!b.r.local)
ground.at(75)
assert.equal(ground.r.peers.size,0)
assert(!ground.r.bus&&ground.models.every(m=>!m.visible))
const date=(start/1000).toString(36)
wire.clear()
for(const bad of ['bogus','zr:c:'+date+':3','zr:b:'+date+':7','zr:b:zzzzzzzz:1','zr:b:'+date+':1:x','zr:b:0:0','zr:q:'+date+':1'])
  wire.set(bad,bad)
ground.at(0)
assert.equal(ground.r.peers.size,0)
assert(!ground.r.bus)
const sky={speed:2.25,length:528,ramp:0,duration:528/2.25}
assert.equal(ground.r.progress(sky,0).speed,2.25)
assert.equal(ground.r.progress(sky,60).d,135)
assert.equal(ground.r.progress(sky,235).speed,0)
assert.doesNotMatch(read('walk.js')+read('tours.js'),/\bmult\b|\bpace\b|[138]×/)
assert.doesNotMatch(read('index.html'),/id="speed"|[138]×/)
console.log('Shared departures, seat conflicts, queue, spectator, skipped frames, exit, arrival, invalid tags and tram speed passed')
