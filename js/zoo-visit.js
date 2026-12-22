import {choices,parsePlan,lastPlan,remember,planLink,parameters,itinerary,duration,nameOf,metres,
  groups,paces,clock,spareText,sources,returnWalk} from './zoo-plan.js?v=visit1'
import {icon,mountEditor,details,routeMap,sharePlan} from './zoo-editor.js?v=visit1'
import {feedback} from './zoo-feedback.js?v=visit1'

const $=id=>document.getElementById(id)
const query=new URLSearchParams(location.search)
const qa=query.get('notrace')==='1'||query.get('trace')==='0'
const plan=(query.has('walk')||query.has('time')?null:lastPlan())||parsePlan(query)
const syncStops=feedback($('responses'),plan)
let visit=query.get('view')==='visit'
// Only the real visit page owns checkmarks. A deliberate edit keeps
// checked destinations by ID, even when their display numbers change.
const progressKey='earthskip.zoo.progress.v1'
const stopIds=()=>plan.stops.map(s=>s.id)
let ids=stopIds()
const checked=new Set()
try{
  const saved=JSON.parse(localStorage.getItem(progressKey))
  if(saved?.signature===parameters(plan).toString()&&Array.isArray(saved.checks)){
    for(const [i,id] of [...ids,'gate'].entries())if(saved.checks.includes(i))checked.add(id)
  }
}catch{}
function writeChecks(){
  const signature=parameters(plan).toString()
  const checks=[...ids,'gate'].flatMap((id,i)=>checked.has(id)?[i]:[])
  try{localStorage.setItem(progressKey,JSON.stringify({signature,checks}));return true}
  catch{return false}
}
const link=mode=>{
  const url=new URL(planLink(plan,mode))
  if(qa)url.searchParams.set('notrace','1')
  return url.href
}
$('trails').href=sources.trails
$('guide').href=sources.map
$('info').href=sources.zoo
$('share').innerHTML=icon('share')+'Share plan'
$('edit').innerHTML=icon('edit')+'Plan your visit'
$('visit').innerHTML=icon('phone')+'At the zoo'
function notice(text='') {
  $('copy').hidden=true
  $('notice').textContent=text
  $('notice').hidden=!text
}
function save() {
  const stored=remember(plan)
  $('saved').textContent=stored?'Saved on this device':'Use Share to keep your plan'
  if(stored)$('otherPlan').hidden=true
  return stored
}
function compareSaved(){
  const existing=lastPlan()
  if(!existing){save();return}
  const differs=String(parameters(existing))!==String(parameters(plan))
  $('saved').textContent=differs?'':'Saved on this device'
  $('otherPlan').hidden=!differs
  if(differs){
    const saved=new URL(planLink(existing,visit?'visit':'edit'))
    if(qa)saved.searchParams.set('notrace','1')
    $('openSaved').href=saved.href
  }
}
function sync() {
  if(location.protocol!=='file:')history.replaceState(null,'',link(visit?'visit':'edit'))
}
function launch(id='explore3d') {
  return '<a id="'+id+'" href="'+link('game')+'" class="zp-primary" data-rehearse>'+
    icon('walk')+'Walk in 3D'+icon('next')+'</a>'
}
function changed(trip,edited){
  if(edited){
    const next=stopIds(),hadChecks=checked.size>0
    if(ids.join(',')!==next.join(','))checked.delete('gate')
    for(const id of ids)if(!next.includes(id))checked.delete(id)
    ids=next
    notice();save();sync();syncStops?.()
    if(hadChecks)writeChecks()
  }
  $('mobile').innerHTML='<a href="#myWalk" data-review><b>'+trip.plan.stops.length+' stop'+(trip.plan.stops.length!==1?'s':'')+
    ' · See plan</b><small'+(trip.spare<0?' class="over"':'')+'>'+spareText(trip)+'</small></a>'+launch('mobile3d')
  // Keep links fresh even while the start-time input retains keyboard focus.
  document.querySelectorAll('[data-rehearse]').forEach(a=>a.href=link('game'))
}
function headBack(leg){
  if(leg.index>=plan.stops.length-1)return ''
  const back=returnWalk(plan,leg.to)
  const by=plan.start?clock(plan,back.backBy):duration(back.backBy)+' after starting'
  const timing=back.backBy<leg.arrive?'Even a direct return would exceed your time budget.':'Leave by '+by+' to stay within your visit time.'
  return '<details class="day-exit"><summary>Head back from here · '+duration(back.walk)+'</summary>'+
    '<p>'+metres(back.length)+' to the entrance. '+timing+'</p><p>'+back.steps.map(s=>s.hint).join(' ')+'</p></details>'
}
function daySteps(trip){
  const start='<li><time>'+clock(plan,0)+'</time><div><h3>Main entrance</h3><p>Check today’s closures before setting off. Red numbers refer to zoo signs.</p></div></li>'
  return '<ol class="day-list">'+start+trip.legs.map(leg=>{
    const {index,to,stay,arrive,depart,walk,length,rest,steps}=leg
    const home=to==='gate'
    return '<li><time>'+clock(plan,arrive)+'</time><div><span class="way">'+icon('walk')+metres(length)+' · '+walk+' min walk</span>'+
      '<label><input type="checkbox" data-check="'+index+'"'+(checked.has(to)?' checked':'')+'><strong>'+(home?'Back at the entrance':(index+1)+'. '+nameOf(to))+'</strong></label>'+
      '<p class="directions">'+steps.map(s=>s.hint).join(' ')+'</p>'+
      (home?'':'<p>'+choices[to].tip+'</p><p class="day-stay">'+duration(stay)+' here'+(rest?' + '+duration(rest)+' break':'')+
       ' · Leave at '+clock(plan,depart)+'</p>'+headBack(leg))+'</div></li>'
  }).join('')+'</ol>'
}
function visitSummary(trip){
  const due=plan.start?clock(plan,trip.backBy):'minute '+trip.backBy
  return '<div class="day-stats"><strong>'+duration(plan.time)+' visit · '+metres(trip.length)+'</strong>'+
    '<p>'+groups[plan.group][0]+' · '+paces[plan.pace][0]+' pace · Approx. '+trip.walking+' min walking</p>'+
    (trip.spare<0?'<p class="over">'+spareText(trip)+'. Shorten your plan before setting off.</p>':
      '<p>'+spareText(trip)+' · Start back by '+due+'.</p>')+'</div>'
}
function dayView(){
  $('paperLink').href=planLink(plan,'visit')
  const trip=itinerary(plan)
  $('day').innerHTML='<div class="day-steps">'+visitSummary(trip)+
    '<div class="day-tools"><button type="button" id="offline">'+icon('save')+'Save offline</button>'+
    '<button type="button" id="print">'+icon('print')+'Print or PDF</button>'+
    '<button type="button" id="phoneCode" aria-controls="scan" aria-expanded="false">'+icon('phone')+'Show QR</button>'+
    '<button type="button" id="reset">Reset checks</button></div>'+
    '<div id="scan" hidden></div>'+
    '<p id="checkNote" role="status"></p>'+daySteps(trip)+'</div>'+
    '<aside class="day-guide"><div class="zp-row"><h2>Your route</h2><a class="source" target="_blank" rel="noopener noreferrer" href="'+sources.map+'">Zoo map ↗</a></div>'+
    routeMap(trip)+'<p>Selected paths in gold. Numbers follow your plan. Use signs at the zoo for directions.</p>'+
    details(trip)+launch()+'</aside>'
  const checkboxes=[...$('day').querySelectorAll('[data-check]')]
  function update(write=false){
    const selected=checkboxes.filter(b=>b.checked).map(b=>+b.dataset.check)
    $('reset').disabled=!selected.length
    const done=selected.length===checkboxes.length
    const saved=selected.length+' of '+checkboxes.length+' checked'
    $('checkNote').textContent=done?saved+' · How was your visit? Give feedback below.':saved+' · Check off stops as you go.'
    if(write){
      checked.clear()
      for(const i of selected)checked.add(trip.legs[i].to)
      save()
      if(!writeChecks())$('checkNote').textContent=saved+' · Only available in this tab.'
    }
  }
  for(const box of checkboxes)box.onchange=()=>update(true)
  $('reset').onclick=()=>{for(const b of checkboxes)b.checked=false;update(true)}
  update()
  $('print').onclick=()=>window.print()
  $('offline').onclick=()=>download(trip)
  $('phoneCode').onclick=async e=>{
    const button=e.currentTarget,scan=$('scan')
    scan.hidden=!scan.hidden
    button.setAttribute('aria-expanded',String(!scan.hidden))
    button.innerHTML=icon('phone')+(scan.hidden?'Show QR':'Hide QR')
    if(scan.hidden||scan.querySelector('svg'))return
    scan.textContent='Preparing your code…'
    try{
      // Generated entirely in the browser. Never send the itinerary to
      // a third-party shortening service or QR endpoint.
      const {qrcode}=await import('./vendor/qrcode.js?v=2.0.4')
      const qr=qrcode(0,'M')
      qr.addData(planLink(plan,'visit'))
      qr.make()
      scan.innerHTML='<p>Scan with your phone camera to open this itinerary, then tap Save offline.</p>'+
        qr.createSvgTag({cellSize:4,alt:'QR code for this visit plan'})
    }catch{scan.textContent='Unable to load the code. Use Share plan to copy the link.'}
  }
}

// A small, self-contained (no script, fonts, network images or account)
// file remains usable when the visit has no signal. Paper uses the same list.
function download(trip) {
  save()
  const html='<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">'+
    '<title>San Diego Zoo · EarthSkip</title><style>body{font:16px/1.45 system-ui;color:#143732;max-width:670px;margin:auto;padding:18px}h1,h3,p{margin:4px 0}'+
    'li{margin:15px 0;border-top:1px solid #becfca;padding-top:12px;break-inside:avoid}ol{padding:0;list-style:none}time,label{display:block;font-weight:800}'+
    'input{width:19px;height:19px;vertical-align:middle;margin:4px}input:checked+strong{text-decoration:line-through}a{color:#07685a}'+
    '.zp-icon{width:17px;height:17px;vertical-align:middle;stroke:currentColor;stroke-width:2;fill:none;margin-right:6px}.zp-map{max-width:340px;display:block;margin:auto;font:bold 14px Arial}'+
    '.day-stay{font-weight:bold}.day-list time{float:right}.way{font-size:14px}</style><body><small>EarthSkip · Offline itinerary</small>'+
    '<h1>San Diego Zoo</h1>'+visitSummary(trip)+daySteps(trip)+details(trip)+routeMap(trip)+
    '<p>Selected paths in gold · Itinerary numbers · © OpenStreetMap contributors</p>'+
    '<p>Independent simulation. All times and routes are estimates. New checks in this copy reset on close.</p>'+
    '<a href="'+planLink(plan,'visit')+'">Open online to edit or give feedback</a> · <a href="'+sources.map+'">Official zoo map</a></body></html>'
  const url=URL.createObjectURL(new Blob([html],{type:'text/html;charset=utf-8'}))
  const a=document.createElement('a')
  a.href=url;a.download='EarthSkip-San-Diego-Zoo.html'
  document.body.append(a);a.click();a.remove()
  setTimeout(()=>URL.revokeObjectURL(url),60000)
  notice('Open the downloaded itinerary once before you go. It works without a connection.')
}
function renderMode(){
  $('editor').hidden=$('mobile').hidden=visit
  $('day').hidden=!visit
  $('edit').setAttribute('aria-pressed',String(!visit))
  $('visit').setAttribute('aria-pressed',String(visit))
  $('planner').classList.toggle('on-day',visit)
  $('subtitle').textContent=visit?'Your walk, ready to take along.':'Plan your visit and try the walk in 3D.'
  if(visit){
    $('editor').replaceChildren()
    dayView()
  }else{
    $('day').replaceChildren()
    mountEditor($('editor'),plan,{changed,actions:()=>'<div class="zp-buttons">'+launch()+
      '<button type="button" data-day>'+icon('phone')+'Take this plan with you</button></div>'+
      '<p class="zp-fast">Short on time? In 3D, tap the stop name and choose <b>Preview turns</b>.</p>'})
  }
}
function setMode(next){
  notice()
  visit=next
  sync();compareSaved();renderMode()
  window.scrollTo(0,0)
}
$('edit').onclick=()=>{if(visit)setMode(false)}
$('visit').onclick=()=>{if(!visit)setMode(true)}
$('planner').addEventListener('click',e=>{
  if(e.target.closest('[data-day]'))setMode(true)
  if(e.target.closest('[data-rehearse]')){save();sync()}
  if(e.target.closest('[data-review]')){
    e.preventDefault()
    $('myWalk').focus({preventScroll:true})
    $('myWalk').scrollIntoView({block:'start'})
  }
})
$('share').onclick=()=>{
  save();notice()
  sharePlan(plan,()=>notice('Plan link copied. Open it on a phone to follow the walk.'),url=>{
    notice('Copy this visit link.');$('copy').hidden=false;$('copy').value=url;$('copy').select()
  })
}
$('keepCurrent').onclick=save
compareSaved()
addEventListener('pageshow',e=>{if(e.persisted)compareSaved()})
document.addEventListener('visibilitychange',()=>{if(!document.hidden)compareSaved()})
renderMode()
addEventListener('beforeprint',()=>{if(!visit){dayView();$('day').hidden=false}})
addEventListener('afterprint',()=>{if(!visit){$('day').hidden=true;$('day').replaceChildren()}})
