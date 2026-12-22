import {choices,parsePlan,parameters,planLink,lastPlan,remember,nameOf,metres,clock,groups,paces,spareText,duration} from './zoo-plan.js?v=visit3'
import {mountEditor,icon,sharePlan} from './zoo-editor.js?v=visit3'
import {createGuide} from './zoo-guide.js?v=visit3'

// Loaded on demand when the user enters the zoo, including from another city.
const sheet=document.createElement('link')
sheet.rel='stylesheet'
sheet.href=new URL('../css/zoo-plan.css?v=visit1',import.meta.url).href
document.head.append(sheet)
const fields=['walk','time','group','pace','stay','break','start']
export function installPlanner(host,api) {
  const walk=host.walkGuide
  let plan=host.planned?parsePlan(location.search):lastPlan()||parsePlan('')
  let guide=host.planned?createGuide(plan):null
  let linked=host.planned
  if(guide){remember(plan);api.count('plan_open')}
  function clearLink(url){
    if(!linked&&!host.planned)return
    for(const k of fields)url.searchParams.delete(k)
    url.searchParams.delete('stop')
  }
  function sync(){
    const url=new URL(location.href)
    // Preserve trip links used by other cities and unrelated URL flags.
    if(url.searchParams.has('at')||url.searchParams.has('stops'))return
    clearLink(url)
    linked=!!guide
    if(guide){
      url.searchParams.delete('sign')
      url.searchParams.delete('viewpoint')
      url.searchParams.set('stop','0')
      for(const [key,value] of parameters(plan))url.searchParams.set(key,value)
    }
    history.replaceState(history.state,'',url)
  }
  const url=()=>planLink(guide?plan:lastPlan()||plan,guide?'visit':'edit')
  const open=()=>api.open()
  function arrived(){
    if(guide.results[guide.index]==='preview')return
    if(guide.leg.to!=='gate')api.count('plan_stop')
    else if(guide.trip.legs.every((_,i)=>guide.results[i]==='arrived'))api.count('plan_return')
  }
  const lookAt=id=>choices[id]?.look
  const angle=id=>choices[id]?.tilt??-.02
  function render(el) {
    el.innerHTML='<section class="zp zp-pocket"></section>'
    const root=el.firstChild
    function edit(){
      const draft=parsePlan(parameters(plan))
      root.innerHTML='<div class="zp-row"><h2>Plan your visit</h2><button type="button" data-cancel>Cancel</button></div>'+
        '<div class="zp-apply"><b></b><button class="zp-primary" type="button" data-apply>Start at gate</button></div>'+
        '<p class="zp-live" role="status"></p><div class="zp-edit"></div>'
      const note=root.querySelector('.zp-live')
      root.querySelector('[data-cancel]').onclick=()=>guide?show():api.home()
      root.querySelector('[data-apply]').onclick=()=>{
        if(walk.busy){note.textContent='Finish your ride, tour or show and set down large objects before starting.';return}
        plan=draft
        remember(plan)
        walk.pause()
        const keep=guide?.revise(plan)
        if(!keep)guide=createGuide(plan)
        sync()
        api.close()
        if(!keep){host.jump(0);guide.reset()}
        walk.show()
        api.count(keep?'plan_edit':'plan_start')
      }
      mountEditor(root.querySelector('.zp-edit'),draft,{compact:true,changed:trip=>{
        root.querySelector('[data-apply]').textContent=guide?.canRevise(draft)?'Apply changes':'Start at gate'
        root.querySelector('.zp-apply b').textContent=trip.plan.stops.length+(trip.plan.stops.length===1?' stop':' stops')+' · '+spareText(trip)
      }})
      el.scrollTop=0
    }
    function show(){
      const s=walk.status(),{trip}=guide
      const busy=walk.busy
      const item=s.leg.to,stats=duration(plan.time)+' · '+groups[plan.group][0]+' · '+paces[plan.pace][0]+' pace'
      root.innerHTML='<div class="zp-row"><h2>My zoo walk</h2><button type="button" data-edit>'+icon('edit')+'Edit</button></div>'+
        '<p class="zp-plan-meta">'+stats+'</p>'+
        '<div class="zp-now"><div><b>'+s.text+'</b><p>'+s.hint+'</p></div>'+
        '<img src="zoo/stops/'+item+'.webp" width="74" height="58" alt=""></div>'+
        '<p>'+s.cue+'</p>'+
        (busy?'<p>Finish your current activity to resume guidance.</p>':
          '<div class="zp-row">'+(s.complete?'':'<button type="button" class="zp-primary" data-walk>'+icon('walk')+
             (s.turn?'Walk from here':s.away?'Jump to '+nameOf(s.next.from):s.button)+'</button>')+
             '<button type="button" data-route>'+icon('map')+'Map</button></div>')+
        (!busy&&(s.nextTurn||s.turn)?'<button type="button" data-turns>'+icon('next')+
          (s.turn?s.button:'Preview turns')+'</button><p>Jump between junctions to learn the route. The walking estimate stays the same.</p>':'')+
        '<div class="zp-take"><a href="'+url()+'" target="_blank" rel="noopener noreferrer">'+icon('phone')+
        'Open visit itinerary ↗</a><button type="button" data-share aria-label="Share visit plan">'+icon('share')+'</button></div>'+
        '<p class="zp-live" role="status"></p>'+
        '<p><strong>'+metres(trip.length)+' round trip</strong> · '+trip.walking+' min walking · '+spareText(trip)+'</p>'+
        '<p>Preview jumps directly to a stop.</p>'+
        '<ol class="zp-preview">'+trip.legs.map(({index,to,arrive,stay,rest})=>{
          const result=guide.results[index]
          const tag=result==='preview'?'Previewed':result==='arrived'?'Reached':clock(plan,arrive)
          return '<li'+(index===guide.index?' aria-current="step"':'')+'><span><b>'+nameOf(to)+'</b><small>'+tag+
            (stay?' · '+duration(stay)+' stop':'')+(rest?' · '+duration(rest)+' break':'')+'</small></span>'+
            (busy?'':'<button type="button" data-preview="'+index+'" aria-label="Preview '+nameOf(to)+'">Preview</button>')+'</li>'
        }).join('')+'</ol>'+
        '<div class="zp-row"><button type="button" data-restart>Restart at gate</button><button type="button" data-end>End guide</button></div>'
      root.querySelector('[data-edit]').onclick=edit
      root.querySelector('[data-walk]')?.addEventListener('click',()=>{api.close();walk.run(true)})
      root.querySelector('[data-turns]')?.addEventListener('click',()=>{api.close();walk.previewTurn();api.count('plan_preview')})
      root.querySelector('[data-route]')?.addEventListener('click',()=>{api.close();host.action('map')})
      for(const button of root.querySelectorAll('[data-preview]'))button.onclick=()=>{
        api.close();walk.preview(+button.dataset.preview);api.count('plan_preview')
      }
      const start=root.querySelector('[data-restart]')
      start.disabled=busy
      start.onclick=()=>{api.close();host.jump(0);guide.reset();walk.show()}
      root.querySelector('[data-end]').onclick=()=>{
        walk.pause();guide=null;sync();walk.refresh();api.home()
      }
      root.querySelector('[data-share]').onclick=()=>{
        const note=root.querySelector('.zp-live')
        sharePlan(plan,()=>note.textContent='Visit link copied.',link=>window.prompt('Copy your visit link',link))
      }
      el.scrollTop=0
    }
    if(guide)show()
    else {plan=lastPlan()||plan;edit()}
  }
  return {get guide(){return guide},url,lookAt,angle,open,arrived,render,clearLink}
}
