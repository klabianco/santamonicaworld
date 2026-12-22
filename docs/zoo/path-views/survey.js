'use strict'
const el=id=>document.getElementById(id),map=el('map')
const areas={
 24:'Terrace Lagoon north gate',40:'Terrace Lagoon footbridge',41:'Terrace Lagoon garden',
 152:'Restroom approach',153:'Rondavel ramp',182:'Hippo Trail',
 8:'Tree Tops approach',17:'Elephant Odyssey',20:'Treetops descent',28:'Treetops Bistro',
 31:'Walk by the penguins',34:'Monkey Trail elevator',35:'Skyfari East',50:'Hua Mei Café',
 52:'Meerkat viewing rail',54:'Elephant Odyssey',55:'Kids Theater passage',
 60:'Skyfari West approach',61:'Skyfari West exit',62:'Skyfari West boarding',
 65:'4D Theater passage',69:'Elephant Odyssey',72:'Sabertooth',74:'Upper lift landing',
 78:'Tree Tops stairs',80:'Treetops Plaza',82:'Lower lift landing',110:'Rady Falls',
 121:'Wildlife Explorers Basecamp',123:'Rainforest bridge',129:'Wild Woods passage',
 22:'Centennial Plaza approach',133:'Reptile Walk',134:'Amphibian gallery',135:'Reptile Walk bridge',
 136:'Turtle gallery',137:'Reptile Walk',141:'Basecamp approach',142:'Wild Woods stream',
 149:'Zoo exit',189:'Underwater viewing room',190:'Northern Frontier',
 198:'Rocks Box',206:'Basecamp stairs',207:'Basecamp walkway',
 210:'Albert’s Restaurant landing',211:'Treetops Room gallery',212:'Bistro deck',213:'Treetops stairs'
}
const views=Object.fromEntries(Object.entries(ZooViewSegments).map(([key,id])=>[id,key]))
const routes=new Map()
let layer='trace',closeUp=false
const pathD=line=>'M'+line.map(p=>p.join(',')).join('L')
function node(tag,parent,attrs,text){
 const item=document.createElementNS('http://www.w3.org/2000/svg',tag)
 for(const [key,v] of Object.entries(attrs))item.setAttribute(key,v)
 if(text!==undefined)item.textContent=text
 parent.append(item)
 return item
}
function color(){
 for(const key of ['trace','lidar'])el(key).setAttribute('aria-pressed',String(layer===key))
 let covered=0,total=0
 for(const {row,path} of routes.values()){
   const hits=+(layer==='trace'?row.gps_pixel_within_6m:row.compared)
   const share=hits/row.samples
   path.setAttribute('stroke',!hits?'#928f83':share<.5?'#c88416':share<.9?'#318eac':'#03594e')
   covered+=hits
   total+=+row.samples
 }
 const what=layer==='trace'?'fell within six metres of a pixel on the public trace layer. One track can contribute many marks.':
   'had a usable ground or open deck height. Areas under cover and stacked paths often have no comparison.'
 el('metric').textContent=covered.toLocaleString('en-US')+' of '+total.toLocaleString('en-US')+' sampled positions '+what
}
function chart(points,length){
 const svg=el('profile')
 svg.replaceChildren()
 const heights=points.flatMap(p=>p.slice(1)).filter(Number.isFinite)
 const low=Math.floor(Math.min(...heights)-.12),top=Math.ceil(Math.max(...heights)+.12)
 const px=d=>37+380*d/length,py=y=>125-(y-low)*108/(top-low)
 const label=(x,y,t,a)=>node('text',svg,{x,y,'text-anchor':a},t)
 for(const h of [top,(top+low)/2,low]){
   label(32,py(h)+4,h,'end')
   node('path',svg,{d:'M37 '+py(h)+'H417',stroke:'#c5d1c3'})
 }
 const line=points.map(([d,y])=>[px(d),py(y)])
 node('path',svg,{d:pathD(line),stroke:'#03594e','stroke-width':2.5,fill:'none'})
 for(const [d,,v,other] of points){
   if(v!==null)node('circle',svg,{cx:px(d),cy:py(v),r:1.95,fill:'#cf4d2c'})
   if(other!=null)node('circle',svg,{cx:px(d),cy:py(other),r:2.6,fill:'none',stroke:'#6f4fa1','stroke-width':1.4})
 }
 label(37,147,'0 m','start')
 label(227,147,'Distance along path','middle')
 label(417,147,(+length).toFixed(1)+' m','end')
}
function size(){
 const rect=map.getBoundingClientRect(),box=map.viewBox.baseVal
 const scale=Math.min(rect.width/box.width,rect.height/box.height)
 el('point').setAttribute('r',5/scale)
 const step=scale>1.5?25:100
 el('ruler').textContent=step+' m'
 el('ruler').style.width=(step*scale)+'px'
}
function render(){
 const id=routes.has(location.hash.slice(1))?location.hash.slice(1):'18'
 const {row,shape,path,name}=routes.get(id)
 el('paths').value=id
 el('name').textContent=name
 el('selected').textContent=id+' · '+name
 el('type').textContent='Segment '+id+' · '+(+row.length_m).toFixed(1)+' m · '+row.surface.replaceAll('+',' and ')+(row.game_access==='inferred link'?' · inferred link':'')
 el('gps').textContent=row.gps_pixel_within_6m+' / '+row.samples
 el('heights').textContent=row.compared+' / '+row.samples
 const reason={'cover or levels':'A roof or overlapping path makes the relevant height uncertain.',
   'unassigned level':'We could not reliably distinguish the walking level from other surfaces.'}
 el('delta').textContent=+row.compared?'The median absolute height difference from the '+row.comparison+' samples was '+row.median_abs_m+' m. The 90th percentile was '+row.p90_abs_m+' m.':
   (reason[row.comparison]||'Too few reliable survey returns to estimate a difference.')
 el('other').hidden=!Number(row.other_level_hits)
 if(+row.other_level_hits)el('delta').textContent+=' The '+row.other_level_hits+' hollow points likely show '+
   (id==='121'?'the bridge above the path':'the bank beneath the turtle gallery')+'. They are excluded from the comparison.'
 chart(shape.height,row.length_m)
 const center=path.getPointAtLength(path.getTotalLength()/2)
 for(const key of ['halo','pick'])el(key).setAttribute('d',path.getAttribute('d'))
 el('point').setAttribute('cx',center.x)
 el('point').setAttribute('cy',center.y)
 const b=path.getBBox(),s=Math.max(115,b.width*1.4,b.height*1.4)
 map.setAttribute('viewBox',closeUp?[b.x+b.width/2-s/2,b.y+b.height/2-s/2,s,s].join(' '):'-435 -260 830 820')
 el('zoom').setAttribute('aria-pressed',String(closeUp))
 el('zoom').textContent=closeUp?'Whole zoo':'Zoom in'
 const centerLL=(32.7375-center.y/110900).toFixed(6)+','+(-117.151+center.x/93720).toFixed(6)
 el('google').href='https://www.google.com/maps/@?'+new URLSearchParams({api:1,map_action:'map',basemap:'satellite',center:centerLL,zoom:19})
 el('osm').hidden=!row.osm_way
 if(row.osm_way){
   el('osm').textContent='OSM source ↗'
   el('osm').href='https://www.openstreetmap.org/way/'+row.osm_way
 }
 el('see').hidden=!views[id]
 el('see').href='./#'+(views[id]||'')
 size()
}
async function main(){
 const [data,chartData]=await Promise.all([fetch('../path-survey.csv'),fetch('profiles.json')])
 if(!data.ok||!chartData.ok)throw Error('Could not fetch survey')
 // Generated, comma-free survey fields. tests/zoo-survey checks the schema.
 const [columns,...lines]=(await data.text()).trim().split(/\r?\n/).map(s=>s.split(','))
 const shapes=await chartData.json()
 for(const values of lines){
   const row=Object.fromEntries(columns.map((k,i)=>[k,values[i]])),id=row.id
   const shape=shapes[id]
   if(!shape)continue
   const path=node('path',el('segments'),{d:pathD(shape.line)})
   const name=row.path_name||areas[id]||'Unnamed walkway'
   routes.set(id,{row,shape,path,name})
   el('paths').add(new Option(id+' · '+name,id))
 }
 if(routes.size!==Object.keys(shapes).length)throw Error('Segment count changed')
 for(const key of ['trace','lidar'])el(key).onclick=()=>{layer=key;color()}
 el('zoom').onclick=()=>{closeUp=!closeUp;render()}
 el('paths').onchange=e=>{location.hash=e.target.value}
 map.onclick=e=>{
   const m=map.getScreenCTM(),p=new DOMPoint(e.clientX,e.clientY).matrixTransform(m.inverse())
   let best=18/m.a,pick=null
   for(const [id,{shape}] of routes){
     const points=shape.line
     for(let i=1;i<points.length;i++){
       const [x,y]=points[i-1],dx=points[i][0]-x,dy=points[i][1]-y
       const t=Math.min(1,Math.max(0,((p.x-x)*dx+(p.y-y)*dy)/(dx*dx+dy*dy||1)))
       const gap=Math.hypot(p.x-x-t*dx,p.y-y-t*dy)
       if(gap<best){best=gap;pick=id}
     }
   }
   if(pick!==null)location.hash=pick
 }
 window.addEventListener('hashchange',render)
 window.addEventListener('resize',size)
 color()
 render()
}
main().catch(e=>{el('problem').hidden=false;el('name').textContent='Survey unavailable';console.error(e)})
