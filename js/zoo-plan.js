// One plan for the editor, in-game phone, guided walk and visit-day checklist.
// No account, save data, party names, dates or player position in shared links.
import { trails } from '../data/zoo-trails.js?v=visit3'

export const choices = {
  giraffes: {name:'Giraffes', area:'Urban Jungle', stop:4, stay:10, look:[48.24,86.14], tilt:.075,
    watch:'Compare the patch patterns',tip:'Look for the giraffe panels along the rail. Can you tell two giraffes apart by their patches?'},
  pandas: {name:'Panda Ridge', area:'Asian Passage', stop:3, stay:20, look:[-137,283], tilt:-.11,
    watch:'Look among the bamboo',tip:'Follow staff directions for the viewing line. Allow extra time for the queue and the climb back.'},
  flamingos: {name:'Flamingo Lagoon', area:'Near the entrance', stop:1, stay:5, look:[104,268],
    watch:'Watch how they feed',tip:'Pause at the water’s edge. Watch how the flamingos feed with their bills upside down.'},
  gorillas: {name:'Gorillas', area:'Monkey Trail', stop:13, stay:15, look:[-38,319],
    watch:'Look in the shade',tip:'Look beyond the nearest plants. Check the shaded areas for resting gorillas.'},
  koalas: {name:'Koalas', area:'Outback', stop:9, stay:10, look:[81.84,-28.3], tilt:.045,
    watch:'Check nearby tree forks',tip:'Look between the branches. If the first tree is empty, walk along the veranda and check the next fork.'},
  tigers: {name:'Tigers', area:'Lost Forest', stop:8, stay:15, look:[11.85,388],
    watch:'Look for stripes in the leaves',tip:'Look through the foliage for stripes. Give yourself time to check a second viewpoint.'},
  africa: {name:'Africa Rocks', area:'Upper approach', stop:18, stay:20, look:[69.8,-88.45],
    watch:'Upper trail entrance',tip:'This stop reaches the upper part of Africa Rocks. Allow extra time to explore the habitats farther down.'},
  sunbears: {name:'Sun bears', area:'Sun Bear Trail', stop:20, stay:10, look:[-39.6,168.7],
    watch:'Check the climbing logs',tip:'Look up at the climbing logs as well as along the ground. Save energy for the steep return.'},
  skyfari: {name:'Skyfari East', area:'Aerial tram', stop:16, stay:20, look:[201,383], tilt:.18,
    watch:'Return to East after riding',tip:'The walk ends at the east station. If you ride, allow time to queue and ride back to East to rejoin this route.'},
  basecamp: {name:'Basecamp', area:'Wildlife Explorers', stop:24, stay:30, look:[187.6,415], tilt:.14,
    watch:'Pick a meeting spot',tip:'Choose a meeting spot before exploring Wildlife Explorers Basecamp. Allow extra time for play.'},
  lunch: {name:'Sydney’s Grill', area:'Food break', stop:null, stay:30, look:[114,9],
    watch:'Allow time for the line',tip:'Check service times and the line before committing to lunch. The stop includes your chosen meal time.'}
}
export const groups = {
  solo:['Just me','regular'], adults:['Adults','regular'], family:['With kids','relaxed'], mixed:['Mixed ages','easy']
}
export const paces = {regular:['Steady',1.4], relaxed:['Relaxed',1], easy:['Easy',.8]}
export const budgets = [30,45,60,75,90,120,150,180,240,300,360,420,480]
export const stays = [5,10,15,20,25,30,40,45,60,75,90,120]
export const breaks = [0,5,10,15,20,30,45,60]
export const gate = {name:'Main entrance',stop:0}
export const nameOf = id => id==='gate' ? gate.name : choices[id].name
export const distance = (a,b) => Math.hypot(a[0]-b[0],a[1]-b[1])
export const metres = n => n<1000 ? Math.round(n)+' m' : (n/1000).toFixed(2)+' km'
export function duration(n) {
  if(n<60)return n+' min'
  return Math.floor(n/60)+' hr'+(n%60?' '+(n%60)+' min':'')
}
export function clock(plan,offset) {
  if(!plan.start)return offset===0?'Start':'+'+offset+' min'
  const [h,m]=plan.start.split(':').map(Number)
  const minutes=60*h+m+offset
  const hour=Math.floor(minutes/60)%24
  return (hour%12||12)+':'+String(minutes%60).padStart(2,'0')+(hour<12?' AM':' PM')+
    (minutes>=1440?' +'+Math.floor(minutes/1440)+'d':'')
}

const valid = (list,value,fallback) => list.includes(Number(value)) ? Number(value) : fallback
export function parsePlan(search) {
  const p = new URLSearchParams(search)
  const group=Object.hasOwn(groups,p.get('group')) ? p.get('group') : 'adults'
  const pace=Object.hasOwn(paces,p.get('pace')) ? p.get('pace') : groups[group][1]
  const time=valid(budgets,p.get('time'),60)
  const rest=valid(breaks,p.get('break'),0)
  const start=/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(p.get('start')) ? p.get('start') : ''
  const stops=[], stay=(p.get('stay')||'').split(',')
  for(const [i,id] of (p.get('walk')||'').split(',').entries()){
    if(Object.hasOwn(choices,id)&&!stops.some(s=>s.id===id))stops.push({id,minutes:valid(stays,stay[i],choices[id].stay)})
  }
  if(!stops.length)stops.push({id:'giraffes',minutes:choices.giraffes.stay})
  return {stops,group,pace,time,rest,start}
}
export function parameters(plan) {
  const p = new URLSearchParams({
    walk:plan.stops.map(s=>s.id).join(','),time:plan.time,group:plan.group,pace:plan.pace,
    stay:plan.stops.map(s=>s.minutes).join(',')
  })
  if(plan.rest)p.set('break',plan.rest)
  if(plan.start)p.set('start',plan.start)
  return p
}
export function planLink(plan,mode='edit',base=location.href) {
  // Construct from scratch. The game URL can contain a private save, trace
  // flags or an unrelated itinerary. None of those belong in a plan.
  const url = new URL(mode==='game'?'./':'./zoo.html',base)
  // The whitelist in parsePlan leaves only simple keys, numbers, list
  // separators and a clock. Literal commas and colons keep the QR smaller
  // without omitting a chosen pace or stay. Old encoded links still parse.
  const prefix=mode==='game'?'place=zoo&stop=0&':mode==='visit'?'view=visit&':''
  url.search=prefix+parameters(plan).toString().replaceAll('%2C',',').replace('%3A',':')
  return url.href
}

const savedKey='earthskip.zoo.plan.v1'
export function lastPlan(){
  try{
    const data=localStorage.getItem(savedKey)
    return data ? parsePlan(data) : null
  }catch{return null}
}
export function remember(plan) {
  try{localStorage.setItem(savedKey,parameters(plan).toString());return true}catch{return false}
}
export function toggleStop(plan,id) {
  const found=plan.stops.findIndex(s=>s.id===id)
  if(found===-1)plan.stops.push({id,minutes:choices[id].stay})
  else if(plan.stops.length>1)plan.stops.splice(found,1)
  else return false
  return true
}

// Forward and reverse hints are tied to sections, not hard-coded itineraries.
// Each can be used on the way to a second destination or back to the exit.
const cues = {
  front:['Walk through the entrance gates to Front Street.'],
  outback:['On Front Street follow Urban Jungle at red 5, then Outback at 6 toward Sydney’s at 8.',
           'Follow Front Street past Outback and red 6 and 5 to the entrance plaza.'],
  patio:['At red 8 keep Sydney’s patio on your left.','Pass the patio toward red 8.'],
  grill:['Take the Urban Jungle path beside Sydney’s Grill.','Return along the patio edge to Front Street.'],
  jungle:['Continue to the fork by the covered walkway.','Follow signs for Sydney’s Grill.'],
  giraffes:['Follow the Urban Jungle branch and curve right toward the giraffe rail.',
            'Retrace the path from the rail to the Outback fork.'],
  koalas:['Take the Outback branch toward the koalas.','Retrace the Outback path to the fork.'],
  lunch:['Turn onto the patio toward Sydney’s Grill.','Leave the patio for the Urban Jungle path.'],
  africa:['Continue on Front Street toward point 9 and the upper Africa Rocks entrance.',
          'From the upper gardens return to Front Street toward Outback.'],
  center:['Follow Center Street downhill to point 11.','Climb Center Street toward Outback at point 8.'],
  sunbears:['Follow the switchbacks of Sun Bear Trail toward Asian Passage.',
            'Retrace the switchbacks of Sun Bear Trail to Center Street.'],
  pandas:['Continue toward Asian Passage. At point 13 follow Lower Center Street toward Panda Ridge.',
          'Take Lower Center Street back toward point 13, then follow Sun Bear Trail.'],
  plaza:['Head toward the junction for Treetops Way and Lost Forest.','Return to the entrance plaza.'],
  tigers:['Take Treetops Way and follow Tiger Trail into Lost Forest.',
          'Follow Tiger Trail back to Treetops Way and Front Street.'],
  south:['Follow Front Street toward Reptile House.','Take Front Street toward the entrance plaza.'],
  flamingos:['Take the path toward Flamingo Lagoon and Monkey Trail.','Walk back from the lagoon to Front Street.'],
  gorillas:['Continue on Monkey Trail to the gorilla viewing area.',
            'Follow Monkey Trail back toward Flamingo Lagoon.'],
  shops:['Stay on Front Street to the Kids Store junction.','Continue past the shops toward the entrance plaza.'],
  exit:['Follow the macaw EXIT sign by the Kids Store and pass through the exit gates.'],
  forecourt:['Outside the gates, bear left across the forecourt to the main entrance.'],
  reptiles:['Follow Front Street past Reptile House toward point 1.',
            'Follow Front Street north to the Kids Store junction.'],
  skyfari:['Follow signs for Skyfari East.','Head back to Front Street from the east station.'],
  basecamp:['Continue toward Wildlife Explorers Basecamp.','Return to Front Street toward Skyfari East.']
}

// Give the full entrance walks the published trail allowances where they
// exist. On partial walks keep the unused portion of a shared trunk out
// of the estimate. The longer Panda approach includes the steep Center
// Street and Sun Bear Trail allowances. No estimate includes a queue.
const published = {gorillas:15, tigers:20, africa:20}
const sections = {center:15, sunbears:10}
const edges = {}
const branch = id => id==='gate' ? [] : [...branch(trails[id].from),id]
for(const [id,{from,line}] of Object.entries(trails)){
  const length=line.slice(1).reduce((sum,p,i)=>sum+distance(line[i],p),0)
  const prior=branch(from).reduce((sum,key)=>sum+edges[key].minutes,0)
  const minutes=Math.max(length/84,sections[id]||0,(published[id]||0)-prior)
  edges[id]={length,minutes,line}
}
export function route(from,to) {
  // Start and finish at the same meeting point outside the zoo.
  // The last leg uses the exit, never the entrance gates in reverse.
  const a=branch(from),b=branch(to==='gate'&&from!=='gate'?'forecourt':to)
  while(a.length&&b.length&&a[0]===b[0]){a.shift();b.shift()}
  const line=[],steps=[],metresAt=[0]
  let minutes=0
  function add(key,back) {
    const edge=edges[key]
    const points=back?[...edge.line].reverse():edge.line
    for(const p of points){
      if(line.length){
        const d=distance(line.at(-1),p)
        if(d<.001)continue
        metresAt.push(metresAt.at(-1)+d)
      }
      line.push(p)
    }
    steps.push({key,end:metresAt.at(-1),back,hint:cues[key][back?1:0]})
    minutes+=edge.minutes
  }
  for(const key of a.reverse())add(key,true)
  for(const key of b)add(key,false)
  // A turn depends on the direction of approach. A visitor arriving from
  // the koalas or Africa Rocks faces a different way from one at the gate.
  for(const [i,s] of steps.entries()){
    if(s.back)continue
    const prior=steps[i-1]
    if(to==='gate'){
      if(s.key==='plaza')s.hint='At red 4, follow Zoo Exit toward the shops.'
      if(s.key==='south')s.hint='Follow Front Street south toward the exit.'
      if(s.key==='exit')s.hint='Turn '+(prior?.back?'right':'left')+' at the macaw EXIT sign by the Kids Store. Walk through the exit gates.'
    }
    if(s.key==='outback'&&prior?.key==='front')s.hint='Turn right. '+s.hint
    if(s.key==='grill'&&prior?.key==='patio')s.hint='Turn left just beyond the patio.'
    if(s.key==='jungle'&&prior?.key==='grill')s.hint='Pass the first left by the covered walkway.'
    if(s.key==='giraffes'&&prior?.key==='jungle')s.hint='Take the next left into Urban Jungle and curve right toward the rail.'
  }
  return {from,to,line,metresAt,steps,length:metresAt.at(-1),minutes}
}
function walkingMinutes(path,speed){
  return Math.ceil(path.minutes*1.4/speed-1e-8)
}
export function returnWalk(plan,from) {
  const path=route(from,'gate')
  const walk=walkingMinutes(path,paces[plan.pace][1])
  return {...path,walk,backBy:plan.time-walk}
}
export function itinerary(plan) {
  const legs=[]
  let from='gate',walking=0,length=0,staying=0,elapsed=0
  const speed=paces[plan.pace][1]
  // Reserve an explicit break following the middle stop. A long stop can
  // be a meal in its own right and is never counted again as a break.
  const pause=Math.ceil(plan.stops.length/2)-1
  for(const [index,stop] of [...plan.stops,{id:'gate',minutes:0}].entries()){
    const path=route(from,stop.id)
    const walk=walkingMinutes(path,speed)
    const rest=index===pause ? plan.rest : 0
    const arrive=elapsed+walk, depart=arrive+stop.minutes+rest
    legs.push({...path,walk,index,rest,stay:stop.minutes,leave:elapsed,arrive,depart})
    elapsed=depart
    length+=path.length
    walking+=walk
    staying+=stop.minutes
    from=stop.id
  }
  const spare=plan.time-elapsed
  const backBy=plan.time-legs.at(-1).walk
  const steep=legs.some(l=>l.steps.some(s=>s.key==='center'||s.key==='tigers'))
  return {plan,speed,legs,length,walking,staying,elapsed,spare,backBy,steep}
}

// Group nearby stops and leave the branch toward the exit until last.
// That way the final walk to the gate does not retrace the shops.
export function groupedPlan(plan) {
  const ordered=[],towardExit=['gate',...branch('forecourt')]
  function visit(id) {
    const stop=plan.stops.find(s=>s.id===id)
    if(stop)ordered.push(stop)
    const branches=[]
    for(const item of plan.stops){
      const path=['gate',...branch(item.id)]
      const pos=path.indexOf(id)
      if(pos>=0&&path[pos+1]&&!branches.includes(path[pos+1]))branches.push(path[pos+1])
    }
    const next=towardExit[towardExit.indexOf(id)+1]
    for(const child of branches)if(child!==next)visit(child)
    if(branches.includes(next))visit(next)
  }
  visit('gate')
  return {...plan,stops:ordered}
}
export function spareText(trip) {
  if(trip.spare<0)return duration(-trip.spare)+' over budget'
  if(trip.spare===0)return 'No time to spare'
  return duration(trip.spare)+' to spare'
}
export function recap(trip) {
  return duration(trip.plan.time)+' · '+metres(trip.length)+' round trip · '+spareText(trip)
}
export const sources = {
  map:'https://zoo.sandiegozoo.org/sites/default/files/2026-10/11-01-26_Zoo%20Map_web.pdf',
  trails:'https://zoo.sandiegozoo.org/sites/default/files/2026-01/Zoo_ADA_Map_01-05-26_web.pdf',
  zoo:'https://zoo.sandiegozoo.org/plan-your-visit',
  tram:'https://zoo.sandiegozoo.org/activities/skyfarir-aerial-tram',
  panda:'https://zoo.sandiegozoo.org/giant-pandas'
}
export function advice(trip) {
  const ids=trip.plan.stops.map(s=>s.id), notes=[]
  if(trip.steep)notes.push('Expect hills and a climb back. Check the zoo’s accessibility map for alternatives.')
  if(ids.includes('pandas'))notes.push('The route to Panda Ridge uses Center Street and Sun Bear Trail. Check entry arrangements and leave time for the line.')
  if(ids.includes('skyfari'))notes.push('The tram stop is Skyfari East. Rides and waits use your stop time. Riders under 8 need an adult. Folded strollers must measure 23 inches or less across with all parts attached.')
  if(trip.plan.group==='family'||trip.plan.group==='mixed')notes.push('Pick a meeting point at the entrance and plan water and restroom breaks.')
  return notes
}
