// The game still owns movement, collision, the underlying chase/eye view and
// photo capture. The lens changes only the projection for the current draw.
const fauna = new Set(['whale','turtle','dolphin','manta','otter','penguin','shark','seal','orca'])
// Some zoo models carry a variant key used by the tour scheduler.
const names = new Map([['male','lion'],['female','lion'],['snow','snow leopard'],['fishing','fishing cat'],['manta','manta ray']])
const clamp=(n,lo,hi)=>Math.min(hi,Math.max(lo,n))

// Only identify the first visible surface hit by the sight line. Return
// unknown instead of guessing from nearby attractions or the current stop.
export function subject(hit){
  let mesh=hit?.object
  // Stationary meshes can be combined after a few seconds in the world.
  // Resolve just the triangle under the reticle, never the entire city tile.
  if(mesh?.userData.btTile && hit.faceIndex!=null){
    let vertex=hit.faceIndex*3
    for(const {o} of mesh.userData.btTile.recs){
      const geo=o.geometry
      vertex-=geo.index?.count ?? geo.attributes.position.count
      if(vertex<0){mesh=o;break}
    }
  }
  for(let g=mesh;g;g=g.parent){
    const u=g.userData
    if(u.explorerLabel)return {root:g,label:u.explorerLabel}
    if(u.sign?.title)return {root:g,label:u.sign.title}
    const kind=u.species || (fauna.has(u.kind)?u.kind:null)
    const name=names.get(kind)||kind
    if(typeof name==='string' && name){
      const player=!!u.shirtTag
      return {root:g,label:name[0].toUpperCase()+name.slice(1)+(player?' (player)':''),animal:!player}
    }
  }
}

// Most of a city's meshes cannot touch the sight line. Check their cached
// bounds first, then visit possible hits near-to-far. In particular, the
// ocean grids must not run a full triangle test when looking above water.
export function createSightline(T){
  const ray=new T.Raycaster(),sphere=new T.Sphere(),box=new T.Box3(),edge=new T.Vector3()
  const boxes=new WeakMap()
  function bounds(g){
    const attr=g.attributes.position
    if(g.boundingBox || attr.count<1800 || g.morphAttributes.position)return g.boundingBox
    if(!attr.array)return
    let local=boxes.get(attr)
    if(!local || local.version!==attr.version){
      local={version:attr.version,box:new T.Box3().setFromBufferAttribute(attr)}
      boxes.set(attr,local)
    }
    return local.box
  }
  return function centerHit(scene,camera){
    camera.updateMatrixWorld()
    ray.setFromCamera({x:0,y:0},camera)
    ray.layers.mask=camera.layers.mask
    ray.near=camera.near
    ray.far=Math.min(camera.far,scene.fog?.far||Infinity,scene.fog?.density?1.8/scene.fog.density:Infinity)
    const path=ray.ray,candidates=[],hits=[]
    let first=null
    scene.traverseVisible(mesh=>{
      if(!mesh.isMesh || !mesh.layers.test(camera.layers))return
      const m=mesh.material
      if(!m || (!Array.isArray(m) && (!m.visible || m.transparent && m.opacity<.25)))return
      const g=mesh.geometry
      if(!g?.attributes.position)return
      const ownBounds=mesh.isInstancedMesh || mesh.isSkinnedMesh || mesh.isBatchedMesh
      const ball=ownBounds?mesh.boundingSphere:g.boundingSphere
      let distance=0
      if(ball){
        sphere.copy(ball).applyMatrix4(mesh.matrixWorld)
        if(!path.intersectsSphere(sphere))return
        distance=Math.max(0,path.origin.distanceTo(sphere.center)-sphere.radius)
        if(distance>ray.far)return
      }
      const local=ownBounds?mesh.boundingBox:bounds(g)
      if(local){
        box.copy(local).applyMatrix4(mesh.matrixWorld)
        if(!box.containsPoint(path.origin)){
          if(!path.intersectBox(box,edge))return
          distance=Math.max(distance,path.origin.distanceTo(edge))
        }
      }
      // On low-memory devices, a static mesh may have released its CPU
      // vertices. Do not identify anything behind an uncertain surface.
      if(!g.attributes.position.array || g.index&&!g.index.array){
        ray.far=Math.min(ray.far,distance)
      }else if(distance<ray.far)candidates.push({mesh,distance})
    })
    candidates.sort((a,b)=>a.distance-b.distance)
    for(const {mesh,distance} of candidates){
      if(distance>=ray.far)break
      hits.length=0
      ray.intersectObject(mesh,false,hits)
      if(hits.length && hits[0].distance<ray.far){
        first=hits[0]
        ray.far=first.distance
      }
    }
    return first
  }
}

export function createExplorer(T,{get,wearing,allowed,snap}){
  const btn=get('glassBtn'),bar=get('lensPanel'),name=get('lensName'),follow=get('lensFollow')
  const levels=Array.from(bar.querySelectorAll('[data-power]'))
  const reduced=matchMedia('(prefers-reduced-motion: reduce)')
  const centerHit=createSightline(T),original=new T.Vector3(),rotation=new T.Quaternion(),angles=new T.Euler(0,0,0,'YXZ')
  const eye=new T.Vector3(),aim=new T.Vector3(),dir=new T.Vector3()
  let power=2,active=false,hold=null,read=false,found=null,track=null,check=0,lastScene=null
  let yaw=0,pitch=0,first=true,current=1,last=0,expires=0
  const points=new Map(),surfaces=new Set()
  function controls(){
    btn.setAttribute('aria-pressed',String(active))
    bar.hidden=!active
    get('hud').classList.toggle('looking',active)
    for(const surface of surfaces)surface.classList.toggle('looking',active)
    for(const b of levels)b.setAttribute('aria-pressed',String(+b.dataset.power===power))
  }
  function clear(){
    read=false
    expires=0
    found=track=null
    name.textContent=''
    follow.hidden=true
    follow.textContent='Follow'
  }
  function open(){
    if(active||!wearing()||!allowed())return
    active=true
    yaw=pitch=0; first=true; last=0; current=1
    clear();controls()
  }
  function close(){
    if(!active)return
    active=false
    hold=null;points.clear();lastScene=null
    clear();controls()
  }
  function sync(){
    const worn=!!wearing()
    if(btn.hidden===worn)btn.hidden=!worn
    if(active&&(!worn||!allowed()))close()
  }
  function setPower(value){
    if(!active||value===power)return
    power=value
    controls()
  }
  function step(d){
    setPower(clamp(d>0?power*2:power/2,2,8))
  }
  btn.onclick=()=>active?close():open()
  for(const b of levels)b.onclick=()=>setPower(+b.dataset.power)
  get('lensExit').onclick=close
  get('lensPhoto').onclick=()=>{if(active)snap()}
  get('lensInfo').onclick=()=>{clear();read=true}
  follow.onclick=()=>{
    if(track){clear();return}
    if(!found?.animal)return
    track=found;check=expires=0;follow.textContent='Stop following'
  }
  // Both worlds have their own canvas and input handlers. Capture only
  // deliberate lens input, so normal zoom, joystick and map gestures survive.
  function attach(surface){
    const win=surface.ownerDocument.defaultView
    surfaces.add(surface)
    const abort=new AbortController()
    const listen=(el,event,fn)=>el.addEventListener(event,fn,{capture:true,passive:false,signal:abort.signal})
    const stop=e=>{e.preventDefault();e.stopImmediatePropagation()}
    let wheel=0,dist=0
    listen(surface,'contextmenu',e=>{if(wearing()&&allowed())stop(e)})
    listen(surface,'pointerdown',e=>{
      if(e.button===2&&!active){
        open()
        if(active)hold=e.pointerId
      }
      if(!active)return
      stop(e)
      surface.setPointerCapture(e.pointerId)
      points.set(e.pointerId,[e.clientX,e.clientY])
      if(points.size===2)dist=separation()
    })
    function separation(){
      const [a,b]=points.values()
      return Math.hypot(a[0]-b[0],a[1]-b[1])
    }
    listen(surface,'pointermove',e=>{
      const p=points.get(e.pointerId)
      if(!active||!p)return
      stop(e)
      const dx=e.clientX-p[0],dy=e.clientY-p[1]
      p[0]=e.clientX;p[1]=e.clientY
      if(points.size===2){
        const d=separation()
        if(dist>0&&(d>dist*1.23||d<dist*.81)){step(d-dist);dist=d}
      }else if(points.size===1&&(dx||dy)){
        if(track||found||name.textContent)clear()
        yaw-=dx*.004/power;pitch-=dy*.004/power
        pitch=clamp(pitch,-Math.PI,Math.PI)
      }
    })
    const release=e=>{
      if(!points.delete(e.pointerId))return
      if(e.type!=='lostpointercapture')stop(e)
      if(hold===e.pointerId)close()
    }
    for(const event of ['pointerup','pointercancel','lostpointercapture'])listen(surface,event,release)
    listen(surface,'wheel',e=>{
      if(!active)return
      stop(e)
      const n=e.deltaY*(e.deltaMode?40:1)
      if(wheel*n<0)wheel=0
      wheel+=n
      if(Math.abs(wheel)>=32){step(-wheel);wheel=0}
    })
    listen(win,'keydown',e=>{
      if(!active || e.altKey || e.metaKey || e.ctrlKey || /INPUT|TEXTAREA/.test(e.target.tagName))return
      if(e.key==='Escape'){stop(e);close()}
      else if(['+','=','-'].includes(e.key)){stop(e);step(e.key==='-'?-1:1)}
    })
    listen(win,'blur',()=>{if(hold!=null)close()})
    return ()=>{abort.abort();close();surfaces.delete(surface)}
  }
  function label(hit,cam,now){
    const item=subject(hit)
    found=item||null
    if(item){
      // Follow a moving head/limb in its own coordinates, independent of
      // the body transform. This never steers or moves the visitor.
      item.mesh=hit.object
      item.local=item.mesh.worldToLocal(hit.point.clone())
      name.textContent=item.label+' · ~'+Math.round(cam.position.distanceTo(hit.point))+' m'
    }else name.textContent='No label here'
    expires=track?0:now+(item?6500:2500)
    follow.hidden=!item?.animal
  }
  function pointAt(cam,point,baseX,baseY){
    dir.subVectors(point,cam.position).normalize()
    yaw=Math.atan2(-dir.x,-dir.z)-baseY
    pitch=Math.asin(clamp(dir.y,-1,1))-baseX
  }
  function draw(scene,cam,origin,model,render){
    if(!active)return render()
    if(lastScene&&lastScene!==scene){close();return render()}
    lastScene=scene
    const order=cam.rotation.order,base=cam.zoom,real=model?.userData.real?.s,visible=model?.visible,shown=real?.visible
    original.copy(cam.position);rotation.copy(cam.quaternion)
    if(model)model.visible=false
    if(real)real.visible=false
    try{
      const now=performance.now()
      if(expires && now>=expires)clear()
      angles.setFromQuaternion(rotation,'YXZ')
      const bx=angles.x,by=angles.y
      // Preserve the point under the center of a third-person view when
      // bringing the lenses up to the eyes. Never move the player there.
      if(first&&origin&&original.distanceToSquared(origin)>.25){
        const hit=centerHit(scene,cam)
        if(hit)aim.copy(hit.point)
        else aim.copy(original).addScaledVector(cam.getWorldDirection(dir),50)
        cam.position.copy(origin)
        if(dir.subVectors(aim,origin).dot(cam.getWorldDirection(eye))>0)pointAt(cam,aim,bx,by)
      }else if(origin)cam.position.copy(origin)
      if(first)current=base
      first=false
      current=reduced.matches?power:current+(power-current)*(1-Math.exp(-.022*(last?now-last:16)))
      if(Math.abs(current-power)<.005)current=power
      last=now
      cam.zoom=current
      cam.updateProjectionMatrix()
      if(track){
        let parent=track.mesh
        while(parent&&parent!==scene&&parent.visible)parent=parent.parent
        if(parent!==scene)clear()
        else pointAt(cam,track.mesh.localToWorld(aim.copy(track.local)),bx,by)
      }
      cam.rotation.set(clamp(bx+pitch,-1.54,1.54),by+yaw,angles.z,'YXZ')
      if(read || (track&&now>=check)){
        const hit=centerHit(scene,cam)
        if(track && subject(hit)?.root!==track.root)clear()
        else label(hit,cam,now)
        read=false;check=now+450
      }
      render()
    }finally{
      cam.position.copy(original);cam.rotation.order=order;cam.quaternion.copy(rotation)
      cam.zoom=base;cam.updateProjectionMatrix();cam.updateMatrixWorld()
      if(model)model.visible=visible
      if(real)real.visible=shown
    }
  }
  return {open,close,sync,attach,draw,get active(){return active},get power(){return active?power:1}}
}
