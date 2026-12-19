// Only the current visit can reuse a non-exportable key on a live room update.
let visit = null;
export const currentVisit = () => visit;
export function leaveHome(){ visit = null; }
export function enterHome(key){ visit = key; }
if (typeof window !== 'undefined') window.addEventListener?.('pagehide',leaveHome);

export async function unpack(bytes, revision, password, visitKey){
  const hash = new Uint8Array(await crypto.subtle.digest('SHA-256',bytes));
  if (Array.from(hash,b=>b.toString(16).padStart(2,'0')).join('') !== revision)
    throw Error('Room revision changed');
  const salt=bytes.slice(0,16), iv=bytes.slice(16,28);
  let key=visitKey;
  if (!key){
    const raw=await crypto.subtle.importKey('raw',new TextEncoder().encode(password),'PBKDF2',false,['deriveKey']);
    key=await crypto.subtle.deriveKey({name:'PBKDF2',hash:'SHA-256',salt,iterations:1000000},raw,
      {name:'AES-GCM',length:256},false,['decrypt']);
  }
  let plain;
  try {
    plain=await crypto.subtle.decrypt({name:'AES-GCM',iv},key,bytes.subarray(28));
  } catch (error){
    if (error.name==='OperationError') return null;
    throw error;
  }
  const stream=new Blob([plain]).stream().pipeThrough(new DecompressionStream('gzip'));
  return {key,source:await new Response(stream).arrayBuffer()};
}

export async function openRoom(revision,password,visitKey){
  const url=new URL('../places/mv-room.bin',import.meta.url);
  url.searchParams.set('v',revision);
  const controller=typeof AbortSignal?.timeout==='function' ? null : new AbortController();
  const timer=controller ? setTimeout(()=>controller.abort(new DOMException('Timeout','TimeoutError')),15000) : null;
  let response;
  try {
    response=await fetch(url,{credentials:'omit',signal:controller ? controller.signal : AbortSignal.timeout(15000)});
  } finally {
    if (timer!=null) clearTimeout(timer);
  }
  if (!response.ok) throw Error('Room unavailable');
  const result=await unpack(new Uint8Array(await response.arrayBuffer()),revision,password,visitKey);
  if(!result) return null;
  const path=URL.createObjectURL(new Blob([result.source],{type:'text/javascript'}));
  try { return {key:result.key,room:await import(path)}; }
  finally { URL.revokeObjectURL(path); }
}

// Native modal focus and keyboard support, including Escape and mobile Back.
// Typing must never reach the game's movement, chat or shortcut handlers.
export function askAtDoor(api,attempt){
  if (document.getElementById('homeDoor')) return;
  const dialog=document.createElement('dialog');
  dialog.id='homeDoor';
  dialog.tabIndex=-1;
  dialog.setAttribute('aria-labelledby','doorTitle');
  dialog.innerHTML=`
    <style>
    #homeDoor{border:0;box-sizing:border-box;border-radius:26px;background:var(--foam);color:var(--ink);
      width:min(370px,calc(100vw - 32px));max-height:calc(100dvh - 20px);overflow-y:auto;overscroll-behavior:contain;
      padding:25px 26px;box-shadow:0 7px 0 #031f3960,0 20px 75px #05233c52;text-align:center;font-family:var(--body);outline:none}
    #homeDoor::backdrop{background:#09203970;backdrop-filter:blur(3px)}
    #homeDoor.shake{animation:doorShake .34s cubic-bezier(.36,.07,.19,.97)}
    @keyframes doorShake{0%,100%{transform:translateX(0)}18%{transform:translateX(-8px)}36%{transform:translateX(7px)}54%{transform:translateX(-5px)}72%{transform:translateX(4px)}88%{transform:translateX(-2px)}}
    #homeDoor .doorMark{width:54px;height:54px;margin:0 auto 12px;display:grid;place-items:center;
      background:#ffe6a6;border-radius:18px;color:#153a55;box-shadow:0 3px 0 #f0bf66}
    #homeDoor .doorAddress{font-size:12px;letter-spacing:.12em;font-weight:900;color:#54758b;text-transform:uppercase}
    #homeDoor h2{font-size:28px;margin:4px 0 18px;color:var(--ink)}
    #homeDoor input{width:100%;box-sizing:border-box;font:700 17px var(--body);color:var(--ink);background:white;
      border-radius:14px;border:2px solid #b6cfdf;padding:11px 13px;touch-action:manipulation;user-select:text;-webkit-user-select:text}
    #homeDoor input:focus{outline:3px solid #85ddfa77;border-color:#1284b6}
    #homeDoor input[aria-invalid=true]{border-color:#cf5645}
    #doorNote{min-height:21px;font-size:14px;font-weight:800;color:#ab382c;padding:6px 0}
    #doorProgress{display:none;margin:8px 0 12px;text-align:left}
    #doorProgress.on{display:block}
    #doorProgress .dpRow{display:flex;align-items:center;gap:9px;font-size:14px;font-weight:800;color:#12597c;margin-bottom:7px}
    #doorProgress.ok .dpRow{color:#1d7a47}
    #doorProgress .dpSpin{width:16px;height:16px;box-sizing:border-box;border:2.5px solid #b5d5e6;border-top-color:#1284b6;border-radius:50%;animation:doorSpin .75s linear infinite;flex:0 0 auto}
    #doorProgress.ok .dpSpin{border-color:#bfe8cf;border-top-color:#1d7a47}
    #doorProgress.done .dpSpin{animation:none;border-color:#1d7a47;background:#1d7a47;position:relative}
    #doorProgress.done .dpSpin::after{content:'';position:absolute;left:3.5px;top:0.5px;width:4px;height:7.5px;border:solid #fff;border-width:0 2.2px 2.2px 0;transform:rotate(45deg)}
    #doorProgress .dpBar{height:8px;border-radius:99px;background:#d8e8f2;overflow:hidden}
    #doorProgress .dpFill{height:100%;width:8%;border-radius:99px;background:linear-gradient(90deg,#1588bc,#3cc2df);transition:width .24s ease}
    #doorProgress.ok .dpFill{background:linear-gradient(90deg,#239455,#46cc7d)}
    @keyframes doorSpin{to{transform:rotate(360deg)}}
    #homeDoor footer{display:flex;gap:12px;margin-bottom:4px}
    #homeDoor button{font:18px var(--display);min-height:46px;height:46px;padding:0 14px;border:0;border-radius:14px;cursor:pointer;
      background:#e0edf6;color:#264c65;box-shadow:0 4px 0 #bed3e3;flex:1;touch-action:manipulation;
      -webkit-tap-highlight-color:transparent;user-select:none;-webkit-user-select:none}
    #homeDoor button[type=submit]{background:#ffdb80;box-shadow:0 4px 0 #dea845;color:#0b2d44;flex:1.4}
    #homeDoor button:disabled{opacity:.67;cursor:default}#homeDoor button:not(:disabled):active{transform:translateY(2px)}
    @media(max-height:420px){#homeDoor{padding:16px 22px}#homeDoor .doorMark{display:none}#homeDoor h2{margin:0 0 10px}}
    @media(prefers-reduced-motion:reduce){#homeDoor.shake{animation:none}#doorProgress .dpSpin{animation-duration:1.6s}}
    </style>
    <form method="dialog" autocomplete="off" novalidate>
      <div class="doorMark" aria-hidden="true"><svg width="31" height="31" viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round">
        <path d="M9 14V10a7 7 0 1 1 14 0v4"/><rect x="5" y="13" width="22" height="16" rx="4" fill="#fff4cf"/>
        <path d="M16 20v4"/><circle cx="16" cy="19.5" r="1" fill="currentColor"/>
      </svg></div>
      <div class="doorAddress">27826 Finisterra</div>
      <h2 id="doorTitle">Unlock the front door</h2>
      <input aria-label="Door password" aria-describedby="doorNote" type="password" autocomplete="off"
        enterkeyhint="go" placeholder="Door password" autocapitalize="none" spellcheck="false" maxlength="128" required autofocus>
      <div role="alert" id="doorNote"></div>
      <div id="doorProgress" aria-live="polite"><div class="dpRow"><span class="dpSpin"></span><span id="doorStage">Verifying password…</span></div><div class="dpBar"><div class="dpFill" id="doorFill"></div></div></div>
      <footer><button type="button">Cancel</button><button type="submit">Unlock</button></footer>
    </form>`;
  const input=dialog.querySelector('input'), note=dialog.querySelector('#doorNote');
  const prog=dialog.querySelector('#doorProgress'), stage=dialog.querySelector('#doorStage'), fill=dialog.querySelector('#doorFill');
  const cancelBtn=dialog.querySelector('[type=button]'), button=dialog.querySelector('[type=submit]');
  let submitting=false, unlocked=false, resumed=false, closeTimer=null, resolveClose=null;
  const valid=()=>dialog.open && dialog.isConnected;
  const focusInput=()=>{ try { input.focus({preventScroll:true}); } catch { input.focus(); } };
  const resetProgress=()=>{
    prog.classList.remove('on','ok','done');
    stage.textContent='Verifying password…';
    fill.style.width='8%';
  };
  const shakeDialog=()=>{
    dialog.classList.remove('shake');
    void dialog.offsetWidth;
    dialog.classList.add('shake');
  };
  const setStatus=(label,pct=null,ok=false)=>{
    if (!valid()) return;
    prog.classList.add('on');
    prog.classList.toggle('ok',!!ok);
    prog.classList.toggle('done',!!ok && pct!=null && pct>=100);
    if (label) stage.textContent=label;
    if (pct!=null) fill.style.width=Math.max(6,Math.min(100,pct))+'%';
  };
  const resume=api.pauseForDoor?.();
  const stop=e=>e.stopPropagation();
  for(const event of ['keydown','keyup','pointerdown','pointerup','click']) dialog.addEventListener(event,stop);
  for(const event of ['touchstart','touchend']) dialog.addEventListener(event,stop,{passive:true});
  // Holding the interaction key or walking up to the door must not type
  // repeated game keys into the newly focused password field.
  dialog.addEventListener('keydown',e=>{
    if (e.key==='Escape' && !e.isComposing){
      e.preventDefault();
      if (valid()) dialog.close();
      return;
    }
    if(e.repeat && e.key.length===1) e.preventDefault();
  });
  dialog.addEventListener('click',e=>{
    if (submitting || e.target!==dialog) return;
    const r=dialog.getBoundingClientRect();
    if (e.clientX<r.left || e.clientX>r.right || e.clientY<r.top || e.clientY>r.bottom){
      dialog.close();
    }
  });
  input.addEventListener('input',()=>{
    if (input.hasAttribute('aria-invalid')){
      input.removeAttribute('aria-invalid');
      note.textContent='';
    }
  });
  cancelBtn.addEventListener('click',()=>{ if (valid()) dialog.close(); });
  dialog.addEventListener('cancel',e=>{ e.preventDefault(); if (valid()) dialog.close(); });
  dialog.onclose=()=>{
    if (closeTimer!=null){ clearTimeout(closeTimer); closeTimer=null; }
    if (resolveClose){ const done=resolveClose; resolveClose=null; done(); }
    submitting=false;
    input.value='';
    resetProgress();
    dialog.remove();
    if (!resumed){ resumed=true; resume?.(); }
  };
  dialog.querySelector('form').onsubmit=async e=>{
    e.preventDefault();
    if (submitting || unlocked || button.disabled) return;
    const password=input.value;
    if (!password){
      note.textContent='Please enter the door password.';
      input.setAttribute('aria-invalid','true');
      shakeDialog();
      focusInput();
      return;
    }
    submitting=true;
    note.textContent='';
    input.removeAttribute('aria-invalid');
    dialog.classList.remove('shake');
    button.textContent='Unlocking…';
    setStatus('Verifying password…',12,false);
    input.disabled=button.disabled=true;
    // Keep keyboard focus inside the modal while input is disabled so Escape stays captured.
    try { dialog.focus({preventScroll:true}); } catch {}
    // Yield so the spinner & status paint immediately before PBKDF2 work starts (never stalls if tab is hidden).
    await Promise.race([
      new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))),
      new Promise(r=>setTimeout(r,60))
    ]);
    if (!valid()){ submitting=false; return; }
    try {
      const pending=attempt(password,valid,setStatus);
      input.value='';
      const ok=await pending;
      if (!valid()) return;
      if (ok){
        unlocked=true;
        setStatus('✓ Door unlocked — welcome home!',100,true);
        await new Promise(r=>{ resolveClose=r; closeTimer=setTimeout(()=>{ closeTimer=null; resolveClose=null; r(); },240); });
        if (valid()) dialog.close();
        return;
      }
      resetProgress();
      note.textContent='Incorrect password. Try again.';
      input.setAttribute('aria-invalid','true');
      shakeDialog();
    } catch (err){
      resetProgress();
      if (valid()){
        const msg=err?.name==='TimeoutError' || err?.name==='AbortError'
          ? 'Connection timed out. Please try again.'
          : err?.message==='Room revision changed'
            ? 'House just updated — please try again.'
            : 'Couldn’t open the door. Please try again.';
        note.textContent=msg;
        input.setAttribute('aria-invalid','true');
        shakeDialog();
      }
    } finally {
      submitting=false;
      if (!unlocked && valid()){
        input.disabled=button.disabled=false;
        button.textContent='Unlock';
        focusInput();
      }
    }
  };
  document.body.append(dialog);
  dialog.showModal();
  focusInput();
}
