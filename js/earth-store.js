// Virtual products belong to EarthSkip. Physical shops use their own lists.
// All frames have the same lenses. Only the frame style and color cost money.
import {menuPrice} from './money.js?v=1'

export const frames = [
  {id:'explorer', name:'Lagoon', style:'holbrook', frame:'#006d70', price:0},
  {id:'ember', name:'Sunset', style:'round', frame:'#be492d', price:25},
  {id:'night', name:'Midnight', style:'wayfarer', frame:'#243154', price:25}
].map(f => ({ ...f, key:'sg:'+f.id, n:'Explorer Glasses · '+f.name, lens:'#d2fafc', clear:true }))

export function wornFrame(save){
  const key = save.wear?.shades
  return key && frames.find(f=>f.key===key)
}
// Debit the quoted amount in whole local currency units (cents or yen).
export const framePrice=(frame,city)=>menuPrice({p:frame.price},city).usd
function owns(save,f){
  return save.closet?.some(c=>c.slot==='shades' && c.key===f.key)
}

// Check ownership and balance again when confirming. A repeated confirmation
// must never charge twice or take off the newly equipped pair.
export function changeFrame(save,id,action,charge,city){
  const f=frames.find(f=>f.id===id)
  if(!f)return false
  const owned=owns(save,f)
  if(action==='remove'){
    if(save.wear?.shades!==f.key)return false
    save.wear.shades=null
    return true
  }
  const price=framePrice(f,city)
  if(action==='buy'){
    if(owned || !price || !charge(price))return false
  }else if(action!=='equip' || (!owned && f.price))return false
  if(!owned){
    save.closet=[...(save.closet||[]),{key:f.key,slot:'shades',e:'👓',n:f.n,sg:f.id,p:price,paidAt:save.walletAt||0,shop:'EarthSkip Store'}]
  }
  save.wear={...save.wear,shades:f.key}
  return true
}

// Original vector illustration of the selected frame, with clear lenses.
function illustration(f){
  const shape=f.style==='round'?'M37 49a38 37 0 1 0 76 0a38 37 0 1 0-76 0':
    f.style==='wayfarer'?'M27 24Q26 12 42 12H107Q127 13 120 31L110 67Q106 83 87 83H57Q40 83 36 66Z':
    'M28 27Q28 14 44 14H107Q123 14 122 30L118 63Q116 82 97 82H54Q34 82 32 63Z'
  const pair=[false,true].map(mirror=>`<g transform="${mirror?'translate(270) scale(-1 1)':''}">
    <path d="M28 32L85 7Q97 3 103 11L110 21" fill="none" stroke="${f.frame}" stroke-width="6" opacity=".7"/>
    <path d="${shape}" fill="url(#es-glass)" stroke="${f.frame}" stroke-width="7"/>
    <path d="M56 48L77 27M66 57L94 29" fill="none" stroke="#fff" stroke-width="6"/>
    <path d="M28 32h10" stroke="${f.frame}" stroke-width="9"/><path d="M29 32h4" stroke="#ffc964" stroke-width="3"/>
  </g>`).join('')
  return `<svg aria-hidden="true" viewBox="0 0 270 106" class="frame-preview" stroke-linecap="round">
    <defs><linearGradient id="es-glass" x2="0" y2="1"><stop stop-color="#d5f3ff"/><stop offset="1" stop-color="#fff" stop-opacity=".64"/></linearGradient></defs>
    <ellipse cx="135" cy="95" rx="97" ry="6" fill="#186e75" opacity=".1"/>
    <path d="M112 42Q135 24 158 42" stroke="${f.frame}" fill="none" stroke-width="7"/>${pair}</svg>`
}
export function storeScreen(save,selection,cash,funds){
  const header=`<div class="es-store-head"><h3>EarthSkip Store</h3><span id="esBalance">${funds()}</span></div>
    <nav class="phone-tabs es-store-tabs" aria-label="Store departments">
      <button type="button" data-app="store" aria-pressed="${selection!=='swim'}">Explorer</button>
      <button type="button" data-store="swim" aria-pressed="${selection==='swim'}">Swim gear</button>
    </nav>`
  if(selection==='swim')return header+'<p id="esNote" role="status">Use game money to buy gear here. Swim gear works in the water.</p><div id="esGear"></div>'
  const f=frames.find(f=>f.id===selection)||wornFrame(save)||frames[0]
  const on=wornFrame(save)===f, owned=owns(save,f)
  const button=(action,label,secondary=false)=>`<button class="pbtn wide${secondary?' secondary':''}" type="button" data-store="${action}" data-frame="${f.id}">${label}</button>`
  const choices=frames.map(item=>`<button type="button" data-store="select" data-frame="${item.id}" aria-pressed="${item===f}">
      <i style="background:${item.frame}"></i>${item.name}<small>${wornFrame(save)===item?'Equipped':owns(save,item)?'Owned':item.price?cash(item.price):'Free'}</small></button>`).join('')
  return header+`<section class="es-product">
    <div class="es-preview">${illustration(f)}</div>
    <h3>Explorer Glasses</h3>
    <p>See up to 8× closer. Take photos and identify animals and landmarks where available.</p>
    <div class="es-frames" role="group" aria-label="Frame style">${choices}</div>
    ${on?button('look','Look closer')+button('remove','Unequip',true):
      owned||!f.price?button('equip',owned?'Equip':'Equip for free'):button('order','Buy for '+cash(f.price))}
    <p id="esNote" role="status">${on?'Tap the glasses or hold right-click. Drag to aim. Pinch or scroll to zoom.':f.price&&!owned?'Game money only. All frames have the same lenses.':'Yours to keep. Equip or remove your glasses here wherever you go.'}</p>
  </section>`
}
