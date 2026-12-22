import {choices} from './zoo-plan.js?v=visit1'

// A visitor deliberately submits three categorical answers. These use
// the existing increment-only counters, never traces or player profiles.
export const outcomes={
  order:'Changed which route we took', choose:'Picked different stops', time:'Set aside more time',
  rest:'Planned breaks or less walking', ready:'Felt better prepared', same:'Nothing changed', worse:'The preview led us astray'
}
export const differences={
  match:'Nothing stood out',turn:'A sign or turn was different',closed:'A path or stop was closed',
  climb:'The hills or stairs were different',long:'Walking took longer',short:'Walking took less time',
  queue:'There was more waiting',view:'The view or habitat was different',other:'Something else'
}
const places={gate:'Main entrance',walk:'On the way',...Object.fromEntries(Object.entries(choices).map(([k,v])=>[k,v.name]))}
export function responseBody({outcome,difference,place,first}) {
  if(!Object.hasOwn(outcomes,outcome)||!Object.hasOwn(differences,difference)||
    (difference!=='match'&&!Object.hasOwn(places,place)))throw Error('Choose a response for each question.')
  const keys=['zv_response','zv_change_'+outcome,'zv_diff_'+difference]
  if(difference!=='match')keys.push('zv_'+place+'_'+difference)
  if(first)keys.push('zv_first_family','zv_family_'+outcome)
  return Object.fromEntries(keys.map(k=>[k,{'.sv':{increment:1}}]))
}
export async function sendResponse(answers) {
  const body=responseBody(answers)
  const day=new Date().toISOString().slice(0,10)
  const res=await fetch('https://testing123-ac9c1.firebaseio.com/refs/'+day+'.json?print=silent',{
    method:'PATCH',headers:{'Content-Type':'application/json'},body:JSON.stringify(body),
    referrerPolicy:'no-referrer',credentials:'omit',signal:AbortSignal.timeout(12000)
  })
  if(!res.ok)throw Error('No confirmation')
}
const options=(values)=>'<option value="">Choose one</option>'+Object.entries(values).map(([key,value])=>
  '<option value="'+key+'">'+value+'</option>').join('')
export function feedback(host,plan) {
  const key='earthskip.zoo.response.v1'
  let sent=false
  try{sent=localStorage.getItem(key)===new Date().toISOString().slice(0,10)}catch{}
  const thanks=()=>{host.innerHTML='<p role="status">Thank you for telling us about your visit. Your answers have been counted.</p>'}
  if(sent){thanks();return}
  host.innerHTML='<p><strong>First family visit?</strong> <a data-example href="./sd-zoo/family/">Try a two-hour family walk</a><span data-ready hidden>Try the walk in 3D</span> before you go, then tell us what changed on the day.</p>'+
    '<details><summary>After your visit · Give feedback</summary>'+
    '<form><h2>What did you do differently at the zoo because of EarthSkip?</h2>'+
    '<p>For adults who tried the 3D walk and visited the real zoo. Please send one response per group.</p>'+
    '<label>What changed most?<select name="outcome" required>'+options(outcomes)+'</select></label>'+
    '<label>What differed from the preview?<select name="difference" required>'+options(differences)+'</select></label>'+
    '<label hidden>Where?<select name="place"></select></label>'+
    '<label class="zp-confirm"><input name="first" type="checkbox">This was our family’s first visit to this zoo.</label>'+
    '<p>We count these choices together. No name, account, exact schedule or location history is included.</p>'+
    '<button class="zp-primary" type="submit">Send feedback</button><p role="status"></p></form></details>'
  const form=host.querySelector('form'),{difference,place}=form.elements
  const example=host.querySelector('[data-example]'),ready=host.querySelector('[data-ready]')
  const query=new URLSearchParams(location.search)
  if(query.get('notrace')==='1'||query.get('trace')==='0')example.href+='?notrace=1'
  function syncStops(){
    example.hidden=plan.group==='family'&&plan.stops.map(s=>s.id).join(',')==='giraffes,koalas,lunch'
    ready.hidden=!example.hidden
    const stops=Object.fromEntries(['gate',...plan.stops.map(s=>s.id),'walk'].map(k=>[k,places[k]]))
    const current=place.value
    place.innerHTML=options(stops)
    if(Object.hasOwn(stops,current))place.value=current
  }
  syncStops()
  difference.onchange=()=>{
    place.required=!!difference.value&&difference.value!=='match'
    place.parentElement.hidden=!place.required
  }
  form.onsubmit=async e=>{
    e.preventDefault()
    if(sent)return
    const button=form.querySelector('button'),status=form.querySelector('[role=status]')
    sent=true;button.disabled=true;status.textContent='Sending…'
    try{
      await sendResponse(Object.fromEntries(new FormData(form)))
      try{localStorage.setItem(key,new Date().toISOString().slice(0,10))}catch{}
      thanks()
    }catch{
      sent=false;button.disabled=false
      status.textContent='We couldn’t confirm delivery. Check your connection and try again.'
    }
  }
  return syncStops
}
