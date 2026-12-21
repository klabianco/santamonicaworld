// No browser, network, account or real game save is used here.
import assert from 'node:assert/strict'
import {createRequire} from 'node:module'
import {frames,wornFrame,changeFrame,storeScreen} from '../js/earth-store.js'
import {changeBalance,mergeWallet,mergeReceipts,currencyFor,displayUSD,localAmount,inDollars} from '../js/money.js'
import {createExplorer,createSightline,subject} from '../js/explorer.js'
const T=createRequire(import.meta.url)('../wild-walk/three.js')

const cash=n=>'$'+n
const save={coins:0,sid:'guest',wear:{shirt:'blue',shades:'sg:beach_black'},closet:[{slot:'shades',key:'sg:beach_black'}]}
const charge=price=>changeBalance(save,-price)
const shop=id=>storeScreen(save,id,cash,()=>cash(save.coins))
assert.equal(wornFrame(save),undefined)
assert.equal(frames.filter(f=>!f.price).length,1)
assert.equal(new Set(frames.map(f=>f.key)).size,frames.length)
assert.match(shop(),/Equip for free/)
assert.match(shop('swim'),/id="esGear"/)
assert.doesNotMatch(shop('swim'),/data-store="order"/)
assert(!changeFrame(save,'beach_black','equip',charge))
assert(!changeFrame(save,'ember','equip',charge))
assert(!changeFrame(save,'ember','buy',charge))
assert.equal(save.wear.shades,'sg:beach_black')
assert(changeFrame(save,'explorer','equip',()=>assert.fail('charged for the free frame')))
assert.match(shop(),/Look closer/)
assert.equal(save.coins,0)
assert.equal(save.walletAt,undefined)
assert.equal(save.wear.shirt,'blue')
assert.equal(save.closet[0].key,'sg:beach_black')
assert(!changeFrame(save,'night','remove',charge))
assert(changeFrame(save,'explorer','remove',charge))
assert(!wornFrame(save))
assert(changeFrame(save,'explorer','equip',charge))
assert.equal(save.closet.length,2)
assert(changeBalance(save,25))
const prior=structuredClone(save)
assert(changeFrame(save,'ember','buy',charge))
assert.equal(wornFrame(save).name,'Sunset')
assert.equal(save.coins,0)
assert.equal(save.closet.at(-1).paidAt,save.walletAt)
assert(!changeFrame(save,'ember','buy',()=>assert.fail('charged twice')))
assert(!changeFrame(save,'night','buy',charge))
assert.equal(save.closet.length,3)
assert.equal(mergeWallet(prior,save).coins,0)
const restored=JSON.parse(JSON.stringify(save))
mergeReceipts(prior,save,restored)
assert.equal(restored.closet.length,3)
assert.equal(wornFrame(restored).key,'sg:ember')
assert(changeFrame(restored,'ember','remove',charge))
assert(changeFrame(restored,'ember','equip',()=>assert.fail('charged to wear an owned frame')))
assert.equal(wornFrame(restored).name,'Sunset')
for(const city of ['paris','kyoto','zoo']){
  const code=currencyFor(city)
  const quoted=localAmount(25,code),budget=inDollars(quoted,code)
  const sv={coins:budget}
  assert(storeScreen(sv,'night',p=>displayUSD(p,code),()=>displayUSD(budget,code)).includes('Buy for '+displayUSD(budget,code)))
  assert(changeFrame(sv,'night','buy',price=>changeBalance(sv,-price),city))
  assert.equal(sv.coins,0)
  assert.equal(sv.closet[0].p,budget)
}

// Test against the same Three.js implementation as the game. A moving limb
// belongs to the actor. Neither painted signs nor player avatars can be followed.
const scene=new T.Scene(),camera=new T.PerspectiveCamera(62,1,.05,90),centerHit=createSightline(T)
const animal=new T.Group(),player=new T.Group(),rig=new T.Group()
animal.userData.species='giraffe'
player.userData.real={s:rig}
scene.add(animal,player,rig)
function box(parent,z){
  const mesh=new T.Mesh(new T.BoxGeometry(1,1,1),new T.MeshBasicMaterial())
  mesh.position.z=z
  parent.add(mesh)
  return mesh
}
const head=box(animal,-10),wall=box(scene,-3)
function aim(){scene.updateMatrixWorld();return subject(centerHit(scene,camera))}
assert.equal(aim(),undefined,'solid wall blocks identification')
wall.userData.sign={title:'Trail map'}
assert.equal(aim().label,'Trail map')
assert(!aim().animal)
delete wall.userData.sign
wall.userData.explorerLabel='Pacific Wheel'
assert.equal(aim().label,'Pacific Wheel')
delete wall.userData.explorerLabel
// Combined tiles can share a material across different landmarks.
const marker=new T.Group()
marker.userData.explorerLabel='Carousel'
const second=box(marker,-4)
const tile={userData:{btTile:{recs:new Set([{o:wall},{o:second}])}}}
assert(!subject({object:tile,faceIndex:11}))
assert.equal(subject({object:tile,faceIndex:12}).label,'Carousel')
wall.material.transparent=true
wall.material.opacity=.08
assert.equal(aim().label,'Giraffe')
wall.material.opacity=1
wall.visible=false
assert.equal(aim().root,animal)
animal.userData.species='male'
assert.equal(aim().label,'Lion')
animal.userData.species='snow'
assert.equal(aim().label,'Snow leopard')
delete animal.userData.species
animal.userData.kind='dolphin'
animal.userData.shirtTag='Guest'
assert(!aim().animal)
assert.match(aim().label,/player/)
animal.userData={species:'giraffe'}
scene.fog=new T.Fog(0x66bbff,1,8)
assert(!aim(),'no identification beyond fog')
scene.fog=null
wall.visible=true
wall.layers.set(1)
assert.equal(aim().label,'Giraffe')
wall.layers.set(0)
wall.geometry.computeBoundingBox()
const verts=wall.geometry.attributes.position.array
wall.geometry.attributes.position.array=null
assert(!aim(),'released mesh buffers must not reveal a hidden subject')
wall.geometry.attributes.position.array=verts
wall.visible=false

const els={}
const get=id=>els[id]??={hidden:true,textContent:'',setAttribute(k,v){this[k]=v},classList:{toggle(){}}}
const levels=[2,4,8].map(power=>Object.assign(get('power'+power),{dataset:{power}}))
get('lensPanel').querySelectorAll=()=>levels
globalThis.matchMedia=()=>({matches:true})
let allowed=true,worn=false,shots=0
const lens=createExplorer(T,{get,allowed:()=>allowed,wearing:()=>worn,snap:()=>shots++})
lens.open()
assert(!lens.active)
worn=true
lens.sync()
assert(!get('glassBtn').hidden)
get('glassBtn').onclick()
assert.equal(lens.power,2)
assert(!get('lensPanel').hidden)
camera.zoom=1.85
camera.updateProjectionMatrix()
const initial=camera.projectionMatrix.clone(),pos=camera.position.clone(),rot=camera.quaternion.clone()
const draw=(cb=()=>{})=>lens.draw(scene,camera,null,player,cb)
levels[2].onclick()
get('lensInfo').onclick()
draw(()=>{
  assert.equal(camera.zoom,8)
  assert(!rig.visible&&!player.visible)
})
assert.equal(camera.zoom,1.85)
assert(camera.projectionMatrix.equals(initial))
assert(player.visible&&rig.visible)
assert.match(get('lensName').textContent,/Giraffe.*10 m/)
assert(!get('lensFollow').hidden)
get('lensFollow').onclick()
head.position.x=1.5
scene.updateMatrixWorld()
draw(()=>assert(camera.getWorldDirection(new T.Vector3()).x>.14))
assert(camera.quaternion.equals(rot))
assert(!get('lensFollow').hidden)
get('lensPhoto').onclick()
assert.equal(shots,1)
head.visible=false
draw()
assert(get('lensFollow').hidden)
assert.equal(get('lensName').textContent,'')
head.visible=true
assert.throws(()=>lens.draw(scene,camera,new T.Vector3(1,2,3),player,()=>{
  assert.deepEqual(camera.position.toArray(),[1,2,3])
  throw Error('render interrupted')
}),/render interrupted/)
assert(camera.position.equals(pos)&&camera.quaternion.equals(rot))
assert.equal(camera.zoom,1.85)
assert(player.visible&&rig.visible)
allowed=false
lens.sync()
assert(!lens.active && get('lensPanel').hidden)
allowed=true
lens.open()
lens.draw(new T.Scene(),camera,null,player,()=>{})
lens.draw(scene,camera,null,player,()=>{})
assert(!lens.active,'scene changes end zoom')
worn=false
lens.sync()
assert(get('glassBtn').hidden)

// Right-click is momentary. Tapping the button latches the view until
// explicitly lowered. Only consume lens gestures while the lenses are up.
const win=new EventTarget(),surface=Object.assign(new EventTarget(),{
  ownerDocument:{defaultView:win},classList:{toggle(){}},setPointerCapture(){}
})
const send=(target,type,props={})=>target.dispatchEvent(Object.assign(new Event(type,{cancelable:true}),props))
const detach=lens.attach(surface)
assert(send(surface,'pointerdown',{button:2,pointerId:1}))
assert(send(surface,'wheel',{deltaY:100}))
worn=true
lens.sync()
assert(!send(surface,'pointerdown',{button:2,pointerId:1}))
assert(lens.active)
assert(!send(surface,'wheel',{deltaY:100}))
assert.equal(lens.power,4)
send(surface,'pointerup',{pointerId:1})
assert(!lens.active)
send(surface,'pointerdown',{button:2,pointerId:1})
send(win,'blur')
assert(!lens.active)
get('glassBtn').onclick()
for(const [pointerId,clientX] of [[1,100],[2,180]]){
  send(surface,'pointerdown',{button:0,pointerId,clientX,clientY:12})
}
send(surface,'pointermove',{pointerId:2,clientX:230,clientY:12})
assert.equal(lens.power,8)
send(surface,'pointermove',{pointerId:2,clientX:160,clientY:12})
assert.equal(lens.power,4)
send(surface,'pointercancel',{pointerId:1})
send(surface,'pointerup',{pointerId:2})
assert(lens.active)
send(win,'keydown',{key:'-'})
assert.equal(lens.power,2)
send(win,'keydown',{key:'Escape'})
assert(!lens.active)
detach()
send(surface,'pointerdown',{button:2,pointerId:1})
assert(!lens.active)
console.log('Passed Explorer purchases, ownership, visibility, identification, tracking, camera and scene restoration')
