'use strict'
const el=id=>document.getElementById(id)
const order=Object.keys(ZooViewpoints)
const slider=el('slider'),device=el('device'),strip=el('strip')
const modes=document.querySelectorAll('[data-mode]')
let index=0,phone=false
const mapURL=params=>'https://www.google.com/maps/@?'+new URLSearchParams({api:1,...params})
function compare(value){
 const pct=Number(value)
 slider.value=pct
 slider.setAttribute('aria-valuetext',pct+'% before, '+(100-pct)+'% now')
 el('frame').style.setProperty('--cut',pct+'%')
 for(const button of modes){
   const mode=Number(button.dataset.mode)
   button.setAttribute('aria-pressed',mode===50?pct>0&&pct<100:pct===mode)
 }
 document.querySelector('.old').hidden=pct<18
 document.querySelector('.new').hidden=pct>82
 document.querySelector('.divider').hidden=pct===100||pct===0
}
function photo(){
 const key=order[index],name=notes[key][0],file=(phone?'phone-':'')+key+'.webp'
 el('frame').classList.toggle('portrait',phone)
 device.setAttribute('aria-pressed',phone)
 el('before').alt=name+' in the previous game'
 el('after').alt=name+' in the updated game'
 el('before').src='before/'+file
 el('after').src='now/'+file
}
function show(){
 const id=location.hash.slice(1)
 index=Math.max(0,order.indexOf(id))
 const key=order[index],[title,area,scene,note,ref,cue,panorama]=notes[key]
 const [x,z,u,v]=ZooViewpoints[key]
 const segment=ZooViewSegments[key]
 el('survey').href='survey.html'+(segment!=null?'#'+segment:'')
 document.title=title+' · San Diego Zoo · EarthSkip'
 el('counter').textContent=String(index+1).padStart(2,'0')+' / '+order.length
 el('area').textContent=area
 el('title').textContent=title
 el('scene').textContent=scene
 el('note').textContent=note
 el('play').href='../../../?place=zoo&viewpoint='+key+'&hour=12'
 el('scenes').value=key
 el('here').setAttribute('transform','translate('+x+' '+z+') rotate('+(Math.atan2(u-x,z-v)*180/Math.PI)+')')
 // Local metres to an approximate search centre, for visual orientation.
 const center=(32.7375-z/110900).toFixed(6)+','+(-117.151+x/93720).toFixed(6)
 el('satellite').href=mapURL({map_action:'map',center,zoom:20,basemap:'satellite'})
 const pano=el('pano')
 pano.hidden=!panorama
 if(panorama){
   const [date,viewpoint,id,heading,pitch]=street[panorama]
   pano.textContent='Panorama · '+date.replace(' ',' ')+' ↗'
   pano.title='Nearby Google Maps panorama, '+date
   pano.href=mapURL({map_action:'pano',viewpoint,pano:id,heading,pitch,fov:90})
 }else pano.removeAttribute('href')
 const movie=!ref.startsWith('https://')
 el('watch').href=movie?'https://www.youtube.com/watch?v='+ref+'&t='+cue.split(':').reduce((a,v)=>a*60+Number(v),0)+'s':ref
 el('watch').textContent=(movie?'Watch at ':'')+cue+' ↗'
 for(const [i,a] of [...strip.children].entries())a.setAttribute('aria-current',String(i===index))
 const active=strip.children[index]
 strip.scrollLeft+=active.getBoundingClientRect().left-strip.getBoundingClientRect().left-strip.clientWidth*.4+active.offsetWidth/2
 photo()
}
for(const [i,key] of order.entries()){
 const title=notes[key][0]
 el('scenes').add(new Option((i+1)+'. '+title,key))
 const a=document.createElement('a'),img=new Image(168,104)
 a.href='#'+key
 img.loading='lazy'
 img.alt=''
 img.src='thumb/'+key+'.webp'
 a.append(img,title)
 strip.append(a)
}
slider.oninput=()=>compare(slider.value)
for(const b of modes)b.onclick=()=>compare(Number(b.dataset.mode))
el('prev').onclick=()=>location.hash=order[(index+order.length-1)%order.length]
el('next').onclick=()=>location.hash=order[(index+1)%order.length]
el('scenes').onchange=e=>location.hash=e.target.value
device.onclick=()=>{phone=!phone;photo()}
window.addEventListener('hashchange',show)
compare(slider.value)
show()
