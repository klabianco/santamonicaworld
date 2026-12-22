// Keep the original map canvas and its click dispatcher. Its transformed
// bounding rectangle still represents the entire 1000 by 900 metre map.
;(()=>{
 const byId=id=>document.getElementById(id)
 const guide=byId('guide'),panel=byId('atlasPanel'),view=byId('atlasView'),canvas=byId('atlas')
 if(!canvas||!view||!panel||!window.PointerEvent)return
 const more=byId('atlasIn'),less=byId('atlasOut'),fit=byId('atlasFit'),status=byId('atlasScale')
 const pointers=new Map(),max=4
 let scale=1,left=0,top=0,start,drag=false,scroll
 const clamp=value=>Math.min(max,Math.max(1,value))
 // Offsets are fractions of the fitted viewport. Rotation and a resize
 // preserve the crop without a second rendering of the map.
 function draw(s,x,z){
   scale=s
   left=Math.max(1-s,Math.min(0,x))
   top=Math.max(1-s,Math.min(0,z))
   canvas.style.transform='translate('+left*100+'%,'+top*100+'%) scale('+s+')'
   view.classList.toggle('zoomed',s>1)
   const label=Math.round(s*100)+'%'
   if(status.value!==label)status.value=label
   const focus=document.activeElement
   more.disabled=s===max
   less.disabled=fit.disabled=s===1
   // A disabled button loses keyboard focus. Keep the next key on
   // the map, including when a visitor reaches either zoom limit.
   if(focus?.disabled&&panel.contains(focus))view.focus({preventScroll:true})
 }
 function zoom(factor,u=.5,v=.5){
   const s=clamp(scale*factor)
   draw(s,u-(u-left)*s/scale,v-(v-top)*s/scale)
 }
 const reset=()=>draw(1,0,0)
 more.onclick=()=>zoom(1.5)
 less.onclick=()=>zoom(1/1.5)
 fit.onclick=reset
 panel.addEventListener('keydown',e=>{
   if(e.altKey||e.ctrlKey||e.metaKey||scale===1&&e.key.startsWith('Arrow'))return
   if(e.key==='+'||e.key==='=')zoom(1.5)
   else if(e.key==='-')zoom(1/1.5)
   else if(e.key==='0')reset()
   else if(e.key==='ArrowLeft')draw(scale,left+.2,top)
   else if(e.key==='ArrowRight')draw(scale,left-.2,top)
   else if(e.key==='ArrowUp')draw(scale,left,top+.2)
   else if(e.key==='ArrowDown')draw(scale,left,top-.2)
   else return
   e.preventDefault()
 })
 canvas.addEventListener('wheel',e=>{
   // Keep ordinary wheel scrolling available throughout the dialog.
   if(!e.ctrlKey)return
   e.preventDefault()
   const box=view.getBoundingClientRect()
   zoom(Math.exp(-e.deltaY*.003),(e.clientX-box.left)/box.width,(e.clientY-box.top)/box.height)
 },{passive:false})

 function gesture(){
   const [a,b=a]=pointers.values()
   const x=(a.clientX+b.clientX)/2,y=(a.clientY+b.clientY)/2
   return {x,y,span:Math.max(1,Math.hypot(b.clientX-a.clientX,b.clientY-a.clientY))}
 }
 function anchor(){
   start={...gesture(),scale,left,top,box:view.getBoundingClientRect(),scroll:guide.scrollTop}
 }
 canvas.addEventListener('pointerdown',e=>{
   if(e.button!==0)return
   drag=pointers.size>0
   pointers.set(e.pointerId,e)
   canvas.setPointerCapture(e.pointerId)
   anchor()
 })
 canvas.addEventListener('pointermove',e=>{
   if(!pointers.has(e.pointerId))return
   pointers.set(e.pointerId,e)
   const {x,y,span}=gesture(),{box}=start
   if(!drag&&Math.hypot(x-start.x,y-start.y)<5)return
   drag=true
   if(pointers.size===1&&start.scale===1){
     if(e.pointerType==='touch')guide.scrollTop=start.scroll+start.y-y
     return
   }
   const s=clamp(start.scale*span/start.span)
   const u=(start.x-box.left)/box.width,v=(start.y-box.top)/box.height
   draw(s,u+(x-start.x)/box.width-(u-start.left)*s/start.scale,
          v+(y-start.y)/box.height-(v-start.top)*s/start.scale)
 })
 function release(e){
   if(!pointers.delete(e.pointerId))return
   if(e.type!=='pointerup'||Math.hypot(e.clientX-start.x,e.clientY-start.y)>=5)drag=true
   if(pointers.size)anchor()
 }
 for(const type of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(type,release)
 canvas.addEventListener('click',e=>{
   // A completed drag or pinch can still produce a browser click.
   if(drag){e.preventDefault();e.stopImmediatePropagation();return}
   scroll=guide.scrollTop
 },true)
 guide.addEventListener('click',e=>{
   if(scroll!=null&&e.target.closest('.signMap')){
     guide.scrollTop=scroll
     scroll=null
   }
 })
 guide.addEventListener('close',()=>{
   pointers.clear();drag=false;scroll=null
   reset()
 })
 view.tabIndex=0
 byId('atlasTools').hidden=false
 reset()
})()
