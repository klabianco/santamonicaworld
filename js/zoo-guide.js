import {choices,itinerary,nameOf,metres} from './zoo-plan.js?v=visit3'
import {trails} from '../data/zoo-trails.js?v=visit3'

// The simulation has its own cursor. It cannot tick off anything in
// the real visitor's checklist or move a character through a barrier.
export function project(leg,x,z) {
  let gap=Infinity,along=0,ix=1
  for(let j=1;j<leg.line.length;j++){
    const [u,v]=leg.line[j-1],a=leg.line[j][0]-u,b=leg.line[j][1]-v
    const t=Math.max(0,Math.min(1,((x-u)*a+(z-v)*b)/(a*a+b*b)))
    const d=Math.hypot(x-u-a*t,z-v-b*t)
    if(d<gap){
      gap=d;ix=j
      along=leg.metresAt[j-1]+t*(leg.metresAt[j]-leg.metresAt[j-1])
    }
  }
  return {gap,along,ix}
}
function pointAt(leg,m){
  const i=leg.metresAt.findIndex((distance,i)=>i&&distance>=m)
  if(i<1)return leg.line.at(-1)
  const t=(m-leg.metresAt[i-1])/(leg.metresAt[i]-leg.metresAt[i-1])
  return leg.line[i-1].map((v,j)=>v+(leg.line[i][j]-v)*t)
}

// Approach each junction from the same path used by the full walk. Red
// numbers are zoo signs. The itinerary's ordinal markers are unrelated.
const junctions={
  front:['Front Street'],outback:['Toward Outback','Front Street to the exit'],
  patio:['Past Sydney’s patio','Toward red 8'],grill:['Into Urban Jungle','Back to Front Street'],
  jungle:['Past the covered path','Toward Sydney’s Grill'],giraffes:['Toward the giraffes','Return to the fork'],
  koalas:['Take the Outback path','Return to the fork'],lunch:['Onto the patio','Leave the patio'],
  africa:['Toward Africa Rocks','Back to Front Street'],center:['Down Center Street','Up Center Street'],
  sunbears:['Sun Bear Trail','Climb Sun Bear Trail'],pandas:['Toward Panda Ridge','Lower Center Street'],
  plaza:['Across the plaza','Toward the plaza'],south:['Toward Reptile House','Toward the entrance'],
  flamingos:['Toward the lagoon','Back to Front Street'],gorillas:['Onto Monkey Trail','Back toward the lagoon'],
  tigers:['Toward Tiger Trail','Toward Treetops Way'],shops:['Toward the Kids Store','Toward the plaza'],
  exit:['Through the exit gates'],forecourt:['Left to the main entrance'],
  reptiles:['Past Reptile House','Back past Reptile House'],
  skyfari:['Toward Skyfari East','From the east station'],basecamp:['Toward Basecamp','Back toward Skyfari']
}
export function turns(leg){
  const views=[]
  function add(at,title,hint,sign){
    if(at<10||leg.length-at<5||at-(views.at(-1)?.at??-Infinity)<15)return
    views.push({at,title,hint,sign,point:pointAt(leg,at-8),look:pointAt(leg,at+2),index:views.length})
  }
  for(const [i,step] of leg.steps.entries()){
    const prev=leg.steps[i-1],start=prev?.end||0
    const {key,back,hint}=step
    const atPoint=n=>project(leg,...trails[key].line[n]).along
    let title=junctions[key][+back],sign
    if(!back&&key==='outback'&&prev?.key==='front'){title='Right on Front Street';sign=4}
    if(!back&&key==='grill'&&prev?.key==='patio')title='Left past the patio'
    if(!back&&key==='giraffes'&&prev?.key==='jungle')title='Left to the giraffes'
    if((!back&&prev?.key==='outback'&&!prev.back)||(back&&key==='outback'))sign=8
    if((!back&&key==='sunbears')||(back&&key==='center'))sign=11
    if(!back&&prev?.key==='reptiles'&&!prev.back)sign=1
    if(leg.to==='gate'){
      if(key==='plaza'){title='Follow Zoo Exit';sign=4}
      if(key==='south')title='Toward the exit'
      if(key==='exit')title=prev.back?'Right at the EXIT sign':'Left at the EXIT sign'
    }
    if((key!=='plaza'||sign)&&key!=='jungle')add(start,title,hint,sign)
    // Red 5 and 6 sit along the same unbroken section of Front Street.
    if(key==='outback'){
      if(!back){
        add(atPoint(5),'Follow Urban Jungle','Continue on Front Street past the bus platforms.',5)
        add(atPoint(20),'Follow Outback','Stay on Front Street toward Sydney’s.',6)
      }else{
        add(atPoint(20),'Follow Zoo Exit','Follow Front Street past the pond toward red 5.',6)
        add(atPoint(5),'Follow Zoo Exit','Pass the bus station on your right toward the entrance plaza.',5)
      }
    }
    if(key==='pandas')add(atPoint(8),'Lower Center Street',hint,13)
  }
  return views
}
function prepare(plan){
  const trip=itinerary(plan)
  for(const leg of trip.legs)leg.turns=turns(leg)
  return trip
}
export function createGuide(plan) {
  let trip=prepare(plan)
  const results=[]
  let index=0,stage='ready',cursor=1,stuck=0,closest=Infinity,manual=false
  let turn=null,partial=false
  const leg=()=>trip.legs[index]
  const atStop=()=>stage==='arrived'||stage==='preview'
  const done=()=>atStop()&&leg().to==='gate'
  function arrive(kind) {
    stage=kind
    turn=null
    results[index]=partial?'preview':kind
  }
  function pause() {
    if(stage==='walking'||stage==='turn')stage='paused'
    turn=null
  }
  function travel(){
    // Quick travel or an unrelated tour can interrupt the walk. Keep the
    // plan, drop the old target and never infer a completed leg from a jump.
    if(atStop())return
    stage='away'
    results.length=index
    turn=null;partial=false
    manual=false
  }
  function preview(i){
    if(!trip.legs[i])return
    results.length=Math.min(results.length,i)
    index=i
    arrive('preview')
  }
  function previewTurn(view){
    if(!leg().turns.includes(view))return
    stage='turn';turn=view;partial=true;manual=false
  }
  function canRevise(nextPlan){
    if(leg().to==='gate')return false
    return trip.plan.stops.slice(0,index+1).every(({id},j)=>nextPlan.stops[j]?.id===id)
  }
  function revise(nextPlan){
    if(!canRevise(nextPlan))return false
    pause()
    trip=prepare(nextPlan)
    return true
  }
  function reset(i=0) {
    index=i;stage='ready';cursor=1;stuck=0;closest=Infinity
    turn=null;partial=false
    results.length=i
    manual=false
  }
  function state(x,z){
    const part=leg()
    const {gap,along,ix}=project(part,x,z)
    const at=atStop(), complete=done()
    const next=at&&!complete ? trip.legs[index+1]:part
    const [u,v]=part.line.at(-1)
    const away=at?Math.hypot(u-x,v-z)>4:gap>3.5||stage==='away'
    const label=nameOf(part.to), returnLeg=part.to==='gate'
    const step=part.steps.find(s=>s.end>along+1)||part.steps.at(-1)
    const nextTurn=at||away?null:turn?part.turns[turn.index+1]:part.turns.find(t=>t.at-8>along+1)
    const nearby=turn||(!at&&!away&&part.turns.find(t=>t.at>=along-2&&t.at<along+22))
    const direction=nearby?(nearby.sign?'Red '+nearby.sign+' · ':'')+nearby.title:''
    const remaining=metres(Math.max(0,part.length-along))
    const text=turn?'Preview · '+(turn.index+1)+' of '+part.turns.length:complete?'Back at the entrance':at?label:returnLeg?'Return to entrance':label
    const button=turn?(nextTurn?'Next turn':'See stop'):complete?'My visit':stage==='walking'?'Pause':away?'Jump back':at?(next.to==='gate'?'Walk back':'Next walk'):
      stage==='paused'||stage==='blocked'?'Resume':'Walk'
    const hint=turn?direction:complete?(results.includes('preview')?'Preview finished':'Route finished'):
      away?'Rejoin at '+nameOf(next.from):
      at?(stage==='preview'?'Preview':'Here')+' → '+nameOf(next.to):
      stage==='blocked'?'Path blocked. Step around or retry.':
      remaining+' left · '+part.walk+' min planned'
    const cue=turn?turn.hint:complete?'Open your visit-day itinerary on your phone.':
      away?'Jump back to '+nameOf(next.from)+' to restart this section.':
      at?choices[part.to].tip:nearby?.hint||step.hint
    const watch=at&&!complete&&!away?choices[part.to].watch:''
    return {leg:part,index,stage,complete,at,away,button,text,hint,cue,next,ix,along,remaining,turn,nextTurn,direction,watch}
  }
  function begin(x,z){
    const s=state(x,z)
    if(s.away||s.complete)return false
    if(s.at){index++;manual=false;partial=false}
    turn=null
    const p=project(leg(),x,z)
    cursor=p.ix
    stage='walking'
    stuck=0;closest=Infinity
    return true
  }
  function step(x,z,dt){
    if(stage!=='walking')return null
    const points=leg().line
    while(cursor<points.length){
      const [u,v]=points[cursor],d=Math.hypot(x-u,z-v)
      if(d>.29){
        if(d<closest-.002){stuck=0;closest=d}
        else stuck+=dt
        if(stuck>2){stage='blocked';return null}
        return {x:u,z:v,planned:true,speed:trip.speed}
      }
      cursor++;closest=Infinity;stuck=0
    }
    arrive('arrived')
    return null
  }
  function observe(x,z,delta){
    if(stage==='walking'||atStop()||stage==='away')return
    if(delta>.01)manual=true
    const [u,v]=leg().line.at(-1)
    if(manual&&Math.hypot(x-u,z-v)<1.8)arrive('arrived')
  }
  return {get trip(){return trip},results,canRevise,revise,get leg(){return leg()},get stage(){return stage},get index(){return index},
    state,begin,step,observe,pause,travel,preview,previewTurn,reset}
}
