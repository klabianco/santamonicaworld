// Run the tour UI and cart time step without WebGL or a player account.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict')
const read=file=>fs.readFileSync(__dirname+'/../wild-walk/'+file,'utf8')
const data=JSON.parse(read('map.json'))
const nodes={}
function node(){return {children:[],dataset:{},setAttribute(k,v){this[k]=String(v)}}}
const el=id=>nodes[id]??=node()
let card
function openGuideCard(){
  card=node()
  return (tag,textContent,className,root=card)=>{
    const n=Object.assign(node(),{tag,textContent,className})
    root.children.push(n)
    return n
  }
}
const ctx=vm.createContext({data,openGuideCard,document:{getElementById:el,body:{classList:{toggle(){}}}},console:{warn(){}}})
for(const file of ['three','sydney','urban','rides','tours'])vm.runInContext(read(file+'.js'),ctx)
vm.runInContext(`
const GiraffeView={connect(){}},ZooPaths={connect(){}}
const giraffeWalkRoute=UrbanJungle.connect(data)
data.stops[4][1]=[52.13,66.71]
const cam=new THREE.PerspectiveCamera(),scene=new THREE.Scene(),sky=new THREE.Group(),r={shadowMap:{}}
const pi=Math.PI,S=Math.sin,C=Math.cos,group=()=>new THREE.Group(),B=group,Q=group,L=group,rod={},box={}
const guide={close(){}},walker={},ACTORS=[],label={},rideBtn={},signHint={},place={},moving=[],shadeClock={}
let nextLight=0,chase=false,walked=0,roadHeight=0,keys={},yaw=0,pitch=0,mapTime=0,nearby=0,spawnCheck=false
const reset=()=>{},bake=reset,refresh=reset,updateUI=reset,drawZoo=reset,H=()=>1,nearest=()=>({s:{}})
const room={x:1,z:1,d:5.3,y:1,a:0,point:(x,z)=>[x,z]}
const ZooVenues={byBlock:new Map([[25,room]]),at:()=>room},ZooHands={tableSeat:()=>true}
const gameHost={rideTime:1700000001000,model:{},cart:reset,location:reset,sync:reset,lunch(){meals++}}
var meals=0,arrived=null
function aim(){ZooTours.travel()}
function jump(n){aim();arrived=n}
const BUS_ROADS=${read('areas.js').match(/const BUS_ROADS=(.*)/)[1]}
this.step=()=>{gameHost.rideTime+=100;ZooRides.tick()}
ZooTours.init()
this.tours=ZooTours
this.camera=cam
`,ctx)
const tours=ctx.tours
const list=c=>card.children.filter(n=>n.className===c)
const start=()=>list('signMap')[0].onclick()
const advance=()=>{el('tourMore').onclick();start()}
function select(id){
  tours.open()
  const b=card.children.find(n=>n.dataset.tour===id)
  assert(b,id)
  b.onclick()
}
select('vip')
const [hours,animals]=list('tourOptions').map(group=>group.children)
const pick=n=>animals.find(b=>+b.value===n).onclick()
pick(4)
assert(list('signMap')[0].disabled)
hours[1].onclick()
for(const n of [3,5,8,9])pick(n)
assert.equal(animals.filter(b=>b.disabled).length,2)
hours[0].onclick()
assert.equal(animals.filter(b=>b['aria-pressed']==='true').length,3)
pick(3);pick(3)
start()
assert.equal(ctx.arrived,4)
el('tourLens').onclick()
assert(ctx.camera.zoom>1)
advance()
assert.equal(ctx.camera.zoom,1)
assert.equal(ctx.arrived,5)
advance()
assert.match(el('tourName').textContent,/Albert/)
el('tourLens').onclick();el('tourLens').onclick()
assert.equal(ctx.meals,1)
advance()
assert.equal(ctx.arrived,3)
advance()
assert(!tours.active)
select('discovery');start()
for(const n of [9,4]){
  let frames=0
  assert(tours.riding)
  while(tours.riding&&++frames<1500){
    ctx.step()
    tours.drive(.1,frames*100)
    assert(ctx.camera.position.toArray().every(Number.isFinite))
  }
  assert(frames>200&&frames<1500)
  assert.equal(ctx.arrived,n)
  advance()
}
assert(!tours.active)
for(const [id,stops] of Object.entries({pandas:[1,2,3],inside:[4,23],asia:[8,20,3],action:[23,4],bears:[1,20,3],elite:[4,5,3]})){
  select(id);start()
  assert.equal(tours.quiet,['pandas','bears'].includes(id))
  for(const n of stops){
    if(tours.riding)tours.skip()
    assert.equal(ctx.arrived,n,id)
    if(n===2){
      el('tourLens').onclick()
      assert(ctx.camera.zoom>1)
      tours.lift(true)
      assert(tours.quiet&&el('tourBar').hidden&&ctx.camera.zoom===1)
      tours.lift(false)
      assert(tours.quiet&&!el('tourBar').hidden)
      assert.match(el('tourName').textContent,/2\/3 · Bashor Bridge/)
    }
    advance()
  }
  assert(!tours.active&&!tours.quiet&&!tours.sun)
}
select('discovery');start();tours.travel()
assert(!tours.riding&&!tours.active&&el('tourBar').hidden)
console.log('Passed 8 tour flows, both cart legs, VIP ordering, lunch, optics and independent travel')
// Advance the guided bus to its terminus without the Finish shortcut.
vm.runInContext(`
const tourBus=reset,busRiders=reset
let seed=38
var returns=0
const ZooDay={returnFromBus(){returns++}}
`,ctx)
for(const side of [-1,1]){
  tours.startBus(side)
  assert(tours.riding&&tours.bus)
  let n=0
  while(tours.riding&&++n<1500){
    ctx.step()
    tours.drive(.1,n*100)
    assert(ctx.camera.position.toArray().every(Number.isFinite))
  }
  assert(n>200&&n<1500&&!tours.active)
}
assert.equal(ctx.returns,2)
console.log('Both double-decker windows completed the guided segment and returned')
