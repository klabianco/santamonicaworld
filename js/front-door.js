// In-game access control for the existing, already published scene.
// The password is verified locally, never sent to multiplayer or saved.
const salt=new Uint8Array([129,205,248,65,175,140,239,84,196,64,99,204,218,178,149,83]);
const expected='7a1480af0a5a0764060beaed8ed0160b65cfc8176243e8702b065fc455a0d30e';
let visit=null;
if(typeof window!=='undefined') window.addEventListener?.('pagehide',()=>{visit=null;});

export async function verifyDoor(password){
  const raw=await crypto.subtle.importKey('raw',new TextEncoder().encode(password),'PBKDF2',false,['deriveBits']);
  const hash=await crypto.subtle.deriveBits({name:'PBKDF2',salt,iterations:1000000,hash:'SHA-256'},raw,256);
  return Array.from(new Uint8Array(hash),b=>b.toString(16).padStart(2,'0')).join('')===expected;
}

export function frontDoor(original,api,fixtures){
  const {THREE}=api, root=original.homeGroup, door=root.entry;
  const leaf=root.getObjectByName('front-door');
  leaf.traverse(o=>o.userData.noBatch=true);
  const center=1.7+door.doorWidth/2, reach=1.97;
  const point=new THREE.Vector3(1.59,.97,1.81);
  root.localToWorld(point);
  const inverse=root.matrixWorld.clone().invert();
  const active=()=>original.pk?.rooms?.find(r=>r.homeGroup===root) || original;
  const furnishings=new THREE.Group();
  furnishings.name='indoor';
  for(const node of root.children.slice(door.first)) furnishings.add(node);
  const open={angle:leaf.rotation.y,x:leaf.position.x,z:leaf.position.z};
  const closed={angle:Math.PI/2,x:1.69,z:1.7+door.doorWidth};
  const {grid,grid2,cameraBounds}=original;
  const lockedFloor={...grid,top:grid.top.slice()};
  const lockedUpper={...grid2,top:new Float32Array(grid2.top.length).fill(4.5)};
  door.markSolid(lockedFloor,1.66,original.D,0,original.W,4.5);
  door.markSolid(lockedFloor,.10,1.67,4,original.W,4.5);
  delete door.markSolid;
  let opening=0,busy=false,owner=api.homePlayer?.();
  function pose(){
    const f=opening*opening*(3-2*opening);
    leaf.rotation.y=closed.angle+(open.angle-closed.angle)*f;
    leaf.position.x=closed.x+(open.x-closed.x)*f;
    leaf.position.z=closed.z+(open.z-closed.z)*f;
  }
  pose();
  const blocked={grid:lockedFloor,grid2:lockedUpper,cameraBounds:api.MVCamera.build(THREE,root)};
  root.add(furnishings);
  function setOpen(inside,initial=false){
    door.locked=!inside;
    furnishings.visible=inside;
    Object.assign(active(),inside?{grid,grid2,cameraBounds}:blocked);
    opening=inside && initial ? 1 : 0;
    pose();
  }
  const staged=!!visit && visit.owner===owner;
  setOpen(staged,true);
  function lock(){
    if(door.locked) return;
    visit=null;
    setOpen(false);
    fixtures.tick(0,0,0,0);
  }
  function outside(d,w,level){
    return level===1 && d<1.61 && Math.abs(w-center)<1.08 && Math.hypot(d-1.6,w-center)<reach;
  }
  const button={
    id:'front-door',point,
    label:()=>!door.locked?'🔒 Lock front door':'🔑 Unlock front door',
    go(){
      if (busy) return;
      if (!door.locked){
        lock();
        api.sfx?.(305,.065,'triangle',.045);
        api.banner?.('Front door locked','');
        return;
      }
      const player=api.homePlayer?.();
      const prompt=()=>askAtDoor(api,async(password,valid)=>{
        busy=true;
        try {
          if(!await verifyDoor(password) || !valid()) return false;
          if (player!==api.homePlayer?.() || (original.pk?.live && !original.pk.live.root.getObjectById(root.id)))
            throw Error('Visit changed');
          owner=player;
          visit={owner};
          setOpen(true);
          api.sfx?.(605,.09,'triangle',.05);
          return true;
        } finally {busy=false;}
      });
      if(api.pauseForDoor) prompt(); else setTimeout(prompt,0);
    }
  };
  const actions={
    lock,
    select(d,w,level,heading,ray){
      if(outside(d,w,level)){
        if(ray){
          const local=ray.clone().applyMatrix4(inverse);
          const t=(1.65-local.origin.x)/local.direction.x;
          if(t>=0 && Number.isFinite(t)){
            const hit=local.at(t,new THREE.Vector3());
            if(Math.abs(hit.z-center)<.5 && hit.y>=0 && hit.y<=2.1) return button;
          }
        } else {
          const forward=Math.cos(heading)*original.nx-Math.sin(heading)*original.ny;
          if(forward>.3 || door.locked && d>1.12) return button;
        }
      }
      return door.locked ? null : fixtures.select(d,w,level,heading,ray);
    },
    tick(dt,d,w,level){
      if(door.locked) return;
      if(!visit || owner!==api.homePlayer?.() || !level){lock();return;}
      opening=Math.min(1,opening+dt*2.2);
      if(level===1 && d>1.54 && Math.abs(w-center)<.6) opening=1;
      pose();
      fixtures.tick(dt,d,w,level);
    },
    snapshot:()=>door.locked ? new Map() : fixtures.snapshot(),
    restore(state){
      if(staged!==!!visit || (visit && visit.owner!==owner)) throw Error('Door changed during update');
      if(!door.locked) fixtures.restore(state);
    }
  };
  return actions;
}

// Native modal focus and keyboard support, including Escape and mobile Back.
// Typing must never reach the game's movement, chat or shortcut handlers.
export function askAtDoor(api,attempt){
  if (document.getElementById('homeDoor')) return;
  const dialog=document.createElement('dialog');
  dialog.id='homeDoor';
  dialog.setAttribute('aria-labelledby','doorTitle');
  dialog.innerHTML=`
    <style>
    #homeDoor{border:0;box-sizing:border-box;border-radius:26px;background:var(--foam);color:var(--ink);
      width:min(370px,calc(100vw - 32px));max-height:calc(100dvh - 20px);padding:25px 26px;
      box-shadow:0 7px 0 #031f3960,0 20px 75px #05233c52;text-align:center;font-family:var(--body)}
    #homeDoor::backdrop{background:#09203970;backdrop-filter:blur(3px)}
    #homeDoor .doorMark{width:54px;height:54px;margin:0 auto 12px;display:grid;place-items:center;
      background:#ffe6a6;border-radius:18px;color:#153a55;box-shadow:0 3px 0 #f0bf66}
    #homeDoor .doorAddress{font-size:12px;letter-spacing:.12em;font-weight:900;color:#54758b;text-transform:uppercase}
    #homeDoor h2{font-size:28px;margin:4px 0 18px;color:var(--ink)}
    #homeDoor input{width:100%;box-sizing:border-box;font:700 17px var(--body);color:var(--ink);background:white;
      border-radius:14px;border:2px solid #b6cfdf;padding:11px 13px;touch-action:manipulation;user-select:text;-webkit-user-select:text}
    #homeDoor input:focus{outline:3px solid #85ddfa77;border-color:#1284b6}
    #homeDoor input[aria-invalid=true]{border-color:#cf5645}
    #doorNote{min-height:21px;font-size:14px;font-weight:800;color:#ab382c;padding:6px 0}
    #homeDoor footer{display:flex;gap:12px;margin-bottom:4px}
    #homeDoor button{font:18px var(--display);height:46px;padding:0 14px;border:0;border-radius:14px;cursor:pointer;
      background:#e0edf6;color:#264c65;box-shadow:0 4px 0 #bed3e3;flex:1}
    #homeDoor button[type=submit]{background:#ffdb80;box-shadow:0 4px 0 #dea845;color:#0b2d44;flex:1.4}
    #homeDoor button:disabled{opacity:.67}#homeDoor button:active{transform:translateY(2px)}
    @media(max-height:390px){#homeDoor{padding:16px 22px}#homeDoor .doorMark{display:none}#homeDoor h2{margin:0 0 10px}}
    </style>
    <form method="dialog" autocomplete="off">
      <div class="doorMark" aria-hidden="true"><svg width="31" height="31" viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round">
        <path d="M9 14V10a7 7 0 1 1 14 0v4"/><rect x="5" y="13" width="22" height="16" rx="4" fill="#fff4cf"/>
        <path d="M16 20v4"/><circle cx="16" cy="19.5" r="1" fill="currentColor"/>
      </svg></div>
      <div class="doorAddress">27826 Finisterra</div>
      <h2 id="doorTitle">Unlock the front door</h2>
      <input aria-label="Door password" aria-describedby="doorNote" type="password" autocomplete="off"
        placeholder="Door password" autocapitalize="none" spellcheck="false" maxlength="128" required autofocus>
      <div role="alert" id="doorNote"></div>
      <footer><button type="button">Cancel</button><button type="submit">Unlock</button></footer>
    </form>`;
  const input=dialog.querySelector('input'), note=dialog.querySelector('#doorNote');
  const button=dialog.querySelector('[type=submit]');
  const resume=api.pauseForDoor?.();
  const stop=e=>e.stopPropagation();
  for(const event of ['keydown','keyup','pointerdown','pointerup','click']) dialog.addEventListener(event,stop);
  // Holding the interaction key or walking up to the door must not type
  // repeated game keys into the newly focused password field.
  dialog.addEventListener('keydown',e=>{if(e.repeat && e.key.length===1) e.preventDefault();});
  dialog.querySelector('[type=button]').onclick=()=>dialog.close();
  dialog.onclose=()=>{
    input.value='';
    dialog.remove();
    resume?.();
  };
  dialog.querySelector('form').onsubmit=async e=>{
    e.preventDefault();
    if (button.disabled || !input.value) return;
    note.textContent='';
    input.removeAttribute('aria-invalid');
    button.textContent='Unlocking…';
    input.disabled=button.disabled=true;
    const valid=()=>dialog.open;
    try {
      const pending=attempt(input.value,valid);
      input.value='';
      const ok=await pending;
      if (!valid()) return;
      if (ok){dialog.close();return;}
      note.textContent='Incorrect password. Try again.';
      input.setAttribute('aria-invalid','true');
    } catch {
      if (valid()) note.textContent='Couldn’t open the door. Please try again.';
    } finally {
      if (valid()){
        input.disabled=button.disabled=false;
        button.textContent='Unlock';
        input.focus();
      }
    }
  };
  document.body.append(dialog);
  dialog.showModal();
  input.focus();
}
