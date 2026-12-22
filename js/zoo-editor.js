import {choices,groups,paces,budgets,breaks,stays,metres,duration,clock,toggleStop,nameOf,
  itinerary,groupedPlan,spareText,advice,sources,planLink} from './zoo-plan.js?v=visit3'
import {trails} from '../data/zoo-trails.js?v=visit3'

const shapes={
  share:'M12 15V3m-5 5 5-5 5 5M5 12H3v9h18v-9h-2',
  map:'M3 5l6-2 6 2 6-2v16l-6 2-6-2-6 2ZM9 3v16m6-14v16',
  print:'M6 8V3h12v5M6 17H3V9h18v8h-3M6 14h12v7H6zM17 11h1',
  time:'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0M12 6v6l4 2',
  check:'m5 12 4 4L19 6',plus:'M12 5v14M5 12h14',up:'M12 20V4m-7 7 7-7 7 7',
  close:'M6 6l12 12M6 18 18 6',next:'M3 12h18m-7-7 7 7-7 7',
  edit:'M15 5l4 4M4 20l5-1L21 7l-4-4L5 15Z',
  phone:'M7 2h10q2 0 2 2v16q0 2-2 2H7q-2 0-2-2V4q0-2 2-2M11 18h2',
  save:'M3 15v5h18v-5M12 3v12m-5-5 5 5 5-5',
  walk:'M15 4a1.5 1.5 0 1 1-3 0 1.5 1.5 0 0 1 3 0ZM5 13l2-4 5-2 3 4 4 1m-7-5-2 7 5 3 1 5m-6-8-2 5-4 3'
}
export const icon = id => '<svg aria-hidden="true" class="zp-icon" viewBox="0 0 24 24"><path d="'+shapes[id]+'"/></svg>'

export async function sharePlan(plan,copied,manual) {
  const url=planLink(plan,'visit')
  const text='San Diego Zoo · '+duration(plan.time)+' · '+plan.stops.map(s=>nameOf(s.id)).join(' → ')
  try{
    if(navigator.share){await navigator.share({title:'Our San Diego Zoo visit',url,text});return}
  }catch(err){if(err.name==='AbortError')return}
  try{await navigator.clipboard.writeText(url);copied()}
  catch{manual(url)}
}

const selectOptions=(list,chosen,format=duration)=>list.map(v=>
  '<option value="'+v+'"'+(v===chosen?' selected':'')+'>'+format(v)+'</option>').join('')
const select=(label,id,items,current,formatter)=>'<label>'+label+'<select data-pref="'+id+'">'+
  selectOptions(items,current,formatter)+'</select></label>'
const summary = trip => '<div class="zp-totals"><b>'+metres(trip.length)+' round trip</b><span>'+duration(trip.elapsed)+' planned</span></div>'+
  '<div class="zp-budget" aria-hidden="true">'+[trip.walking,trip.staying,trip.plan.rest].map(n=>
    '<i style="width:'+100*n/Math.max(trip.plan.time,trip.elapsed)+'%"></i>').join('')+'</div>'+
  '<div class="zp-key"><span>'+trip.walking+' min walking</span><span>'+trip.staying+' min at stops</span>'+
  (trip.plan.rest?'<span>'+trip.plan.rest+' min break</span>':'')+'</div>'
const extras = trip => {
  const messages=advice(trip)
  if(trip.plan.stops.some(s=>s.id==='pandas'))messages.push('<a href="'+sources.panda+'" target="_blank" rel="noopener noreferrer">Panda Ridge visitor information ↗</a>')
  if(trip.plan.stops.some(s=>s.id==='skyfari'))messages.push('<a href="'+sources.tram+'" target="_blank" rel="noopener noreferrer">Skyfari boarding rules ↗</a>')
  return messages.map(t=>'<p>'+t+'</p>').join('')
}
export function details(trip) {
  return '<div class="zp-advice">'+extras(trip)+
   '<p>Allow extra time for entry, crowds, lines and detours. Follow current zoo signs and staff directions. Animal sightings and openings vary.</p></div>'
}

export function timing(trip){
  if(trip.spare<0){
    const fit=budgets.find(n=>n>=trip.elapsed)
    return '<div class="zp-warning" role="status">'+duration(-trip.spare)+' over your '+duration(trip.plan.time)+' visit. '+
      (fit?'<button type="button" data-fit="'+fit+'">Use '+duration(fit)+'</button>':'Shorten your stops or remove one.')+'</div>'
  }
  const by=trip.plan.start?clock(trip.plan,trip.backBy):'minute '+trip.backBy
  return '<p class="zp-buffer">'+icon('time')+'<span><strong>'+spareText(trip)+'</strong> · Start back by '+by+'.</span></p>'
}

// Both screens call the same list and calculations. All content inserted
// here comes from the finite catalogue or strictly parsed clock fields.
function settings(p){
  return '<div class="zp-settings">'+
    select('Time available','time',budgets,p.time)+
    select('Who’s going','group',Object.keys(groups),p.group,k=>groups[k][0])+
    select('Walking pace','pace',Object.keys(paces),p.pace,k=>paces[k][0]+' · '+paces[k][1]+' m/s')+
    select('Extra break','rest',breaks,p.rest,n=>n?duration(n):'None')+
    '</div>'
}
function destinations(p){
  return '<div class="zp-choices">'+Object.entries(choices).map(([id,c])=>{
    const ix=p.stops.findIndex(s=>s.id===id)
    return '<button type="button" data-choice="'+id+'" aria-pressed="'+(ix!==-1)+'">'+
      '<img alt="" width="70" height="62" src="zoo/stops/'+id+'.webp"><span><strong>'+c.name+'</strong><small>'+c.area+
      '</small></span><i>'+(ix!==-1?ix+1:icon('plus'))+'</i></button>'
  }).join('')+'</div>'
}
function sequence(trip) {
  const p=trip.plan
  const first='<li><span class="zp-num zp-terminal"></span><b>Main entrance</b><time>'+clock(p,0)+'</time></li>'
  const list=trip.legs.map(leg=>{
    const {to,index,stay,arrive,walk,rest}=leg, name=nameOf(to)
    const closing=to==='gate'
    return '<li class="zp-walk">'+icon('walk')+metres(leg.length)+' · '+walk+' min walk</li>'+
      '<li><span class="zp-num'+(closing?' zp-terminal':'')+'">'+(closing?'':index+1)+'</span><b>'+
      (closing?'Back at the entrance':name)+'</b><time>'+clock(p,arrive)+'</time></li>'+
      (closing?'':'<li class="zp-actions"><select data-stay="'+index+'" aria-label="Time at '+name+'">'+
        selectOptions(stays,stay)+'</select>'+
        (index?'<button type="button" aria-label="Move '+name+' earlier" title="Move earlier" data-up="'+index+'">'+icon('up')+'</button>':'')+
        (p.stops.length>1?'<button type="button" aria-label="Remove '+name+'" title="Remove stop" data-remove="'+to+'">'+icon('close')+'</button>':'')+
        '</li>')+(rest?'<li class="zp-pause">Break · '+duration(rest)+'</li>':'')
  }).join('')
  return '<ol class="zp-stops">'+first+list+'</ol>'
}

// Lightweight, north-up overview from the tested trail centerlines. All
// numbers refer to this itinerary, not the red zoo map locator numbers.
export function routeMap(trip) {
  const scale=.72, pos=([x,z])=>[175+x*scale,96+z*scale]
  const points=line=>line.map(pos).map(p=>p.map(n=>n.toFixed(1)).join(',')).join(' ')
  const paths=Object.values(trails).map(e=>'<polyline points="'+points(e.line)+'"/>').join('')
  const line=trip.legs.map(l=>points(l.line)).join(' ')
  // Label the destinations, keeping the text clear of the route and pins.
  const labels={
    africa:[209,38],koalas:[215,78],lunch:[216,112],giraffes:[185,153],
    sunbears:[128,220],pandas:[60,277],tigers:[155,387],gorillas:[132,337],
    flamingos:[253,257],skyfari:[388,343],basecamp:[283,400],gate:[328,277]
  }
  // Separate close pins while keeping a leader to the real point.
  const pins=[]
  const stops=trip.legs.map(({to,index,line})=>{
    const [x,y]=pos(line.at(-1))
    let u=x,v=y
    for(let i=0;pins.some(([a,b])=>Math.hypot(a-u,b-v)<28)&&i<32;i++){
      const d=30+Math.floor(i/8)*25
      u=Math.min(382,Math.max(18,x+d*Math.cos(i*Math.PI/4)))
      v=Math.min(413,Math.max(17,y+d*Math.sin(i*Math.PI/4)))
    }
    pins.push([u,v])
    const [tx,ty]=labels[to]
    const label=to==='gate'?'Gate':nameOf(to)
    return '<g><title>'+nameOf(to)+'</title><path d="M'+x+' '+y+'L'+u+' '+v+'" stroke="#163d39" stroke-width="2"/>'+
      '<circle cx="'+u+'" cy="'+v+'" r="13" fill="'+(to==='gate'?'#193e4c':'#07685a')+'" stroke="white" stroke-width="2"/>'+
      '<text x="'+tx+'" y="'+ty+'" text-anchor="'+(to==='gate'?'start':to==='pandas'?'middle':'end')+
      '" fill="#153f38" stroke="#eff6e6" stroke-width="4" paint-order="stroke" stroke-linejoin="round">'+label+'</text>'+
      '<text x="'+u+'" y="'+(v+5)+'" fill="white" text-anchor="middle">'+(to==='gate'?'E':index+1)+'</text></g>'
  }).join('')
  return '<svg class="zp-map" viewBox="0 0 400 428" role="img" aria-label="Walking route, north up. Stops numbered in visit order.">'+
    '<rect width="400" height="428" rx="16" fill="#eaf2dc"/>'+
    '<path fill="#d3e7ca" d="M0 0H134Q88 98 134 155T155 292T90 428H0ZM240 0H400V428H355Q315 377 329 266T325 144Z"/>'+
    '<g fill="none" stroke-linejoin="round" stroke-linecap="round"><g stroke="white" stroke-width="4">'+paths+'</g>'+
    '<polyline points="'+line+'" stroke="#075850" stroke-width="7"/><polyline points="'+line+'" stroke="#ffd16b" stroke-width="3"/></g>'+
    '<g fill="#37564c" font-size="13"><text x="16" y="25">↑ N</text><text x="16" y="399">100 m</text><path stroke="#37564c" stroke-width="3" d="M16 407h72"/>'+
    '<text x="298" y="221" transform="rotate(-75 298 221)">Front St</text></g>'+stops+'</svg>'
}

export function mountEditor(host,plan,{changed,compact=false,actions=()=>''}={}) {
  const doc=host.ownerDocument
  const scrollHost=compact?host.closest('.phone-screen'):null
  host.classList.add('zp',compact?'zp-compact':'zp-full')
  let mapOpen=false
  function render(announce=true) {
    const trip=itinerary(plan)
    const sorted=groupedPlan(plan),better=itinerary(sorted)
    const current=doc.activeElement, scroll=scrollHost?.scrollTop
    const data=Array.from(current?.attributes||[]).find(a=>a.name.startsWith('data-'))
    const trigger=host.contains(current)&&data?'['+data.name+'="'+data.value+'"]':null
    const start='<label class="zp-start">Start time <input type="time" data-pref="start" value="'+plan.start+'"></label>'
    const sort=better.walking<=trip.walking&&better.length<trip.length-20?
      '<button type="button" data-sort class="zp-reorder">Group nearby stops · Save '+metres(trip.length-better.length)+'</button>':''
    const pane='<section class="zp-route" id="myWalk" tabindex="-1">'+
      '<div class="zp-row"><h2>Your walk</h2><button type="button" data-map aria-expanded="'+mapOpen+'">'+icon('map')+(mapOpen?'Hide map':'Map')+'</button></div>'+
      '<div aria-live="polite">'+summary(trip)+timing(trip)+'</div>'+sort+
      actions(trip)+
      (mapOpen?routeMap(trip)+'<p>Selected paths in gold. Numbers show your stop order. © OpenStreetMap contributors</p>':'')+
      '<div class="zp-row zp-when"><h3>Itinerary</h3>'+start+'</div>'+
      sequence(trip)+details(trip)+'</section>'
    const setup='<section class="zp-setup">'+settings(plan)+
      '<div class="zp-row zp-choose-title"><h2>Choose your stops</h2><span>'+plan.stops.length+' selected</span></div>'+
      '<p>Tap in visit order. Tap again to remove a stop.</p>'+
      '<div role="status" class="zp-hint"></div>'+destinations(plan)+'</section>'
    host.innerHTML=setup+pane
    if(trigger)host.querySelector(trigger)?.focus({preventScroll:true})
    if(scrollHost)scrollHost.scrollTop=scroll
    changed?.(trip,announce)
  }
  host.onchange=e=>{
    const el=e.target,{pref,stay}=el.dataset
    if(stay!==undefined)plan.stops[+stay].minutes=+el.value
    else if(pref){
      plan[pref]=['time','rest'].includes(pref)?+el.value:el.value
      if(pref==='group')plan.pace=groups[plan.group][1]
      // The native clock editor needs the same input until blur.
      if(pref==='start'){
        const p=itinerary(plan)
        host.querySelector('.zp-stops').outerHTML=sequence(p)
        const buffer=host.querySelector('.zp-buffer')
        if(buffer)buffer.outerHTML=timing(p)
        changed?.(p,true)
        return
      }
    }else return
    render()
  }
  host.onclick=e=>{
    const el=e.target.closest('button')
    if(!el)return
    const {choice,remove,up,fit,map,sort}=el.dataset
    if(choice||remove){
      if(!toggleStop(plan,choice||remove)){
        host.querySelector('.zp-hint').textContent='Choose another stop before removing your last one.'
        return
      }
    }else if(up){
      const n=+up
      plan.stops.splice(n-1,0,...plan.stops.splice(n,1))
    }else if(fit)plan.time=+fit
    else if(sort!==undefined)plan.stops=groupedPlan(plan).stops
    else if(map!==undefined){mapOpen=!mapOpen;render(false);return}
    else return
    render()
  }
  render(false)
}
