// The street and the porch are public. No indoor mesh or fixture module is
// imported until this player opens the door.
import {askAtDoor,currentVisit,enterHome,leaveHome,openRoom} from '../js/home-lock.js?v=2';
import {prepare,versioned} from '../js/live-world.js?v=2';
import {homeLevel} from '../js/floors.js?v=2';
const revision='7d516b4991590eedfc51f49e4d5fe7c93b01ac7ed0af92007e40f83bcf342227';
// Update the complete house together. Keep home-lock on its stable URL so
// replacing a fixture never drops the current tab's non-exportable key.
const query=new URL(import.meta.url).searchParams;
const tag=query.get('world') || query.get('v') || revision;
const [scene,{shadeRoom},{createGarageDoor,syncGarageWall},{garageFixtures},{makeKeyHook},{installWorldHands},{installWorldInteract},{installInstruments}]=await Promise.all([
  './mv.js?surface=7','../js/shelter.js?v=1','../js/garage-door.js?v=4',
  '../js/garage-fixtures.js?v=3','../js/key-hook.js?v=4','../js/world-hands.js?v=8',
  '../js/world-interact.js?v=6','../js/instruments.js?v=4'
].map(path=>import(versioned(path,tag))));
export const fingerprint=[revision,resumePoint,createGarageDoor,syncGarageWall,garageFixtures,makeKeyHook,installWorldHands,installWorldInteract,installInstruments,scene.build.source,shadeRoom,prepareVisit,stage,makeDraft,finishDraft,installActions,step,installFooting].join('\n');

export function build(pk,g,W3,api){
  const steps=scene.build(pk,g,W3,api,createGarageDoor);
  if(api.liveStage) return stage(steps,api);
  const room=api.MV_HOME.room;
  if(!room?.homeGroup) return;
  installFooting(pk,api);
  room.actions=installActions(room,api);
}

// A live revision can prepare a new interior if the same visit still holds
// the key. Never transfer a grant through a player save or a room snapshot.
export async function prepareVisit(api){
  const key=currentVisit();
  if (!key) return;
  const upgrade=await openRoom(revision,null,key);
  if(!upgrade && currentVisit()===key)throw Error('Cannot replace an active visit with a locked room');
  if (upgrade && currentVisit()===key) api.upgrade=upgrade;
}
function* stage(steps,api){
  yield* steps;
  const room=api.MV_HOME.room;
  const upgrade=api.upgrade;
  delete api.upgrade;
  if(upgrade && upgrade.key===currentVisit() && room?.homeGroup){
    const draft=makeDraft(room,api,upgrade.room);
    yield* draft.steps;
    if(upgrade.key===currentVisit()) room.homeGroup.entry.ready=draft;
  }
}

function makeDraft(room,api,model){
  const {THREE}=api, root=room.homeGroup, door=root.entry;
  const group=new THREE.Group();
  group.position.copy(root.position);
  group.quaternion.copy(root.quaternion);
  const [grid,grid2]=door.floors();
  const data={...room,homeGroup:group,grid,grid2,actions:null};
  const seats=door.balconySeats.slice();
  const steps=(function*(){
    yield* model.furnish(data,group,api,(...args)=>seats.push(args),door.materials);
    yield* shadeRoom(THREE,group,api.LOWMEM);
  })();
  return {data,group,steps,seats,model};
}

function finishDraft(draft,root,api){
  const {data,group,model}=draft;
  data.cameraBounds=root.entry.openBounds.concat(api.MVCamera.build(api.THREE,group));
  data.actions=model.installActions(data,api);
  draft.keys=makeKeyHook(api.THREE,group,api);
  if(root.entry.garage)draft.fixtures=garageFixtures(api.THREE,group,data,api,root.entry.garage);
  draft.hands=installWorldHands(api.THREE,group,data,api,{deferInput:true});
  draft.interact=installWorldInteract(api.THREE,group,data,api);
  draft.instruments=installInstruments(api.THREE,group,data,api,{home:true});
  api.syncNoAOLayers?.(group);
  group.position.set(0,0,0);
  group.quaternion.identity();
}

export function installActions(original,api){
  const {THREE}=api, root=original.homeGroup, door=root.entry, leaf=door.leaf;
  const center=1.7+.9144/2, reach=1.97;
  const point=new THREE.Vector3(1.59,.97,1.81);
  root.localToWorld(point);
  const inverse=root.matrixWorld.clone().invert();
  const closed={angle:Math.PI/2,x:leaf.position.x,z:leaf.position.z};
  const active=()=>original.pk?.rooms?.find(r=>r.homeGroup===root) || original;
  let carried=door.ready ? currentVisit() : null;
  let inside=null,owner=null,opening=0,busy=false;
  // The mechanical latch and the private visit have separate lifetimes.
  let target=0,entered=false,exiting=false,wait=0;
  door.frontPassable=false;
  function pose(){
    door.frontPassable=!!inside && opening>.92;
    const f=opening*opening*(3-2*opening), open=door.openPose;
    leaf.rotation.y=closed.angle+(open.angle-closed.angle)*f;
    leaf.position.x=closed.x+(open.x-closed.x)*f;
    leaf.position.z=closed.z+(open.z-closed.z)*f;
  }
  function mount(draft,initial){
    const room=active();
    inside=draft;
    owner=api.homePlayer?.();
    root.add(draft.group);
    door.plan=draft.group.userData.plan;
    door.lid.visible=door.shade.visible=door.locked=false;
    room.grid=draft.data.grid;
    room.grid2=draft.data.grid2;
    door.garage?.bind(room.grid);
    if(!initial)syncGarageWall(room);
    if(draft.fixtures?.panel)door.garage.interior(draft.fixtures.panel,draft.data.cameraBounds);
    if(!initial){draft.fixtures?.attach(); draft.hands?.activate();}
    draft.keys?.restore(api.keyNames?.() ?? api.hasKeys?.());
    room.cameraBounds=draft.data.cameraBounds;
    if(!door.seated){
      for(const args of draft.seats){
        if(initial || !api.registerHomeSeat) api.addSeat(...args);
        else api.registerHomeSeat(room.pk,...args);
      }
      door.seated=true;
    }
    target=1;entered=exiting=false;wait=8;opening=initial?1:0;
    pose();
  }
  // Live replacement reuses the current visit. Release only the old controls,
  // leaving the visit key and any bike loan owned by the replacement intact.
  function disposeControls(){
    inside?.hands?.dispose();
    inside?.interact?.dispose();
    inside?.instruments?.dispose();
  }
  function lock(){
    if(!inside) return;
    const room=active();
    inside.data.actions.tick(0,0,0,0);
    door.garage?.reset();
    inside.fixtures?.detach();
    disposeControls();
    inside.group.visible=false;
    root.remove(inside.group);
    api.retireHome?.(inside.group);
    inside=null;
    owner=null;
    leaveHome();
    delete door.plan;
    Object.assign(room,door.closed);
    door.lid.visible=door.shade.visible=door.locked=true;
    opening=target=0;entered=exiting=false;
    pose();
  }
  if(door.ready && carried){
    const ready=door.ready;
    delete door.ready;
    finishDraft(ready,root,api);
    mount(ready,true);
  }
  function outside(d,w,level){
    return level===1 && d<1.61 && Math.abs(w-center)<1.08 && Math.hypot(d-1.6,w-center)<reach;
  }
  const button={
    id:'front-door',point,
    label:()=>inside?'🔒 Lock front door':'🔑 Unlock front door',
    go(){
      if (busy) return;
      if (inside){
        lock();
        api.sfx?.(305,.065,'triangle',.045);
        api.banner?.('Front door locked','');
        return;
      }
      const prompt=()=>askAtDoor(api,async (password,valid,setStatus)=>{
        if (busy) return false;
        busy=true;
        try {
          setStatus?.('Verifying password…',14,false);
          const result=await openRoom(revision,password);
          if (!result || !valid()) return false;
          setStatus?.('✓ Password accepted! Loading interior…',35,true);
          await new Promise(r=>requestAnimationFrame(()=>r()));
          const draft=makeDraft(active(),api,result.room);
          // Step room build with live progress bar updates so the UI stays smooth & informative
          let stepCount=0;
          const totalEst=34;
          while (true){
            const t0=performance.now();
            let done=false;
            while (performance.now()-t0<18){
              const r=draft.steps.next();
              stepCount++;
              if (r.done){ done=true; break; }
            }
            if (!valid()) return false;
            const pct=Math.min(78,36+Math.round((stepCount/totalEst)*42));
            setStatus?.('✓ Unlocked — furnishing rooms…',pct,true);
            if (done) break;
            await new Promise(r=>requestAnimationFrame(()=>r()));
          }
          if (!valid()) return false;
          setStatus?.('✓ Unlocked — setting up lights & doors…',85,true);
          await new Promise(r=>requestAnimationFrame(()=>r()));
          finishDraft(draft,root,api);
          setStatus?.('✓ Unlocked — warming lighting…',93,true);
          await api.warmInterior?.(draft.group);
          if (!valid()) return false;
          if (original.pk?.live && !original.pk.live.root.getObjectById(root.id))
            throw Error('House changed during entry');
          mount(draft,false);
          enterHome(result.key);
          api.sfx?.(605,.09,'triangle',.05);
          return true;
        } finally {busy=false;}
      });
      // Previous shells don't suppress the keypress that opened the dialog.
      if(api.pauseForDoor) prompt(); else setTimeout(prompt,0);
    }
  };
  const exitButton={
    id:'front-door', point, label:()=> 'Open front door',
    go(){if(inside){exiting=true;target=1;wait=4;api.sfx?.(430,.06,'triangle',.04);}}
  };
  const actions={
    lock,disposeControls,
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
          if(forward>.3 || !inside && d>1.12) return button;
        }
      }
      if(!inside)return null;
      if(level===1 && d>1.64 && d<3.05 && Math.abs(w-center)<.78 && !target &&
        (ray ? ray.distanceSqToPoint(point)<.34 : Math.cos(heading)*original.nx-Math.sin(heading)*original.ny<-.45))return exitButton;
      // Generalized wall line-of-sight check: never reach through a solid wall into another room!
      const grid = level === 2 ? inside.data.grid2 : inside.data.grid;
      const clearWallLOS = (worldPoint, act = null) => {
        if (act?.noLosBlock) return true;
        if (!grid?.top || !worldPoint) return true;
        const loc = worldPoint.clone().applyMatrix4(inverse);
        const dx = loc.x - d, dz = loc.z - w;
        const dist = Math.hypot(dx, dz);
        if (dist < .28) return true;
        const isWallMounted = act?.id && /^(inspect-|switch-|light-|sconce-)/.test(act.id);
        const stopAt = Math.max(0, dist - (isWallMounted ? .34 : .24));
        const steps = Math.max(2, Math.ceil(stopAt / .05));
        const { top, off, cell, m, n } = grid;
        for (let i = 1; i <= steps; i++) {
          const frac = (i / steps) * (stopAt / dist);
          const sx = d + dx * frac, sz = w + dz * frac;
          const gi = Math.floor((sx + off) / cell), gj = Math.floor(sz / cell);
          if (gi >= 0 && gi < n && gj >= 0 && gj < m) {
            if (top[gi * m + gj] >= 1.65) return false; // solid wall blocks interaction!
          }
        }
        return true;
      };

      const heldNow=inside.hands?.getHeld?.();
      if(heldNow){
        if(heldNow.category==='spoons'){
          const dw=inside.interact?.select(d,w,level,heading,ray);
          if(dw && /dish|wash|spoon/i.test(dw.id||'') && clearWallLOS(dw.point, dw)){
            return {
              id:dw.id+'-with-spoons', point:dw.point,
              label:()=>'🍽️ Put spoons in dishwasher & wash',
              go(){
                const spoons = inside.hands.consumeHeld?.();
                if (inside.interact?.loadSpoonsAndWash) {
                  inside.interact.loadSpoonsAndWash(() => inside.hands.restoreProp?.(spoons));
                } else dw.go();
              }
            };
          }
        }
        return inside.hands.select(d,w,level,heading,ray);
      }

      // Collect candidates from EVERY module, enforce solid-wall line of sight,
      // and pick whichever physical object is actually closest to the player's crosshair!
      // Suppress legacy one-click mv-music piano/guitar whenever our full 3D-finger interactive instrument matches!
      const instAct = inside.instruments?.select(d,w,level,heading,ray);
      const origAct = inside.data.actions.select(d,w,level,heading,ray);
      const skipOrig = instAct && origAct && (origAct.id === 'piano' || origAct.id === 'guitar');
      const raw = [
        skipOrig ? null : origAct,
        inside.keys?.select(d,w,level,heading,ray),
        instAct,
        inside.hands?.select(d,w,level,heading,ray),
        inside.interact?.select(d,w,level,heading,ray),
        inside.fixtures?.select(d,w,level,heading,ray),
      ].filter(Boolean);

      let best = null, bestScore = Infinity;
      const pWorld = new THREE.Vector3(d, level === 2 ? (original.y2 || 2.63) + 1.15 : 1.15, w).applyMatrix4(root.matrixWorld);
      for (const act of raw) {
        if (!clearWallLOS(act.point, act)) continue;
        const score = act.point
          ? (ray ? ray.distanceToPoint(act.point) + act.point.distanceTo(pWorld) * .04 : act.point.distanceTo(pWorld))
          : 1.5;
        if (score < bestScore) { bestScore = score; best = act; }
      }
      return best;
    },
    tick(dt,d,w,level){
      if (!inside) return;
      if (!currentVisit() || owner!==api.homePlayer?.() || !level) { lock(); return; }
      inside.fixtures?.tick(dt,d,w,level);
      inside.interact?.tick(dt,d,w,level);
      inside.instruments?.tick(dt,d,w,level);
      inside.hands?.tick(dt,d,w,level,inside.interact?.getExtraLight?.()||0);
      wait-=dt;
      const threshold=level===1 && Math.abs(w-center)<.83 && d>1.31 && d<2.13;
      if(level===2 || d>2.13 || (d>1.8 && w>3.3)){
        entered=true;
        if(!exiting || wait<=0)target=0;
      }
      if(!threshold && wait<=0)target=0;
      const outsideNow=level===1 && d<=1.16 && w<4;
      if(entered && outsideNow)target=0;
      if(threshold && opening>.92)target=1;
      const previous=opening;
      opening=Math.max(0,Math.min(1,opening+dt*(target?2.2:-1.6)));
      if(previous && !opening){
        api.sfx?.(235,.07,'triangle',.04);
        if(outsideNow || !entered){lock();return;}
        exiting=false;
      }
      pose();
      inside.data.actions.tick(dt,d,w,level);
    },
    snapshot(){
      const state=inside?.data.actions.snapshot() || new Map();
      if(inside)state.set('entry-state',{target,opening,entered,exiting,wait,garage:door.garage?.snapshot()});
      return state;
    },
    restore(state){
      if(currentVisit()!==carried) throw Error('Door state changed during staging');
      carried=null;
      const saved=state.get('entry-state');
      if(inside){
        syncGarageWall(active());
        inside.fixtures?.attach();
      }
      if(inside && saved){
        ({target,opening,entered,exiting,wait}=saved);
        pose();door.garage?.restore(saved.garage);
        inside.keys?.restore(api.keyNames?.() ?? api.hasKeys?.());
      }
      inside?.data.actions.restore(state);
      inside?.hands?.activate();
    }
  };
  return actions;
}

export function step(dt,api){
  const {room:r,pk}=api.MV_HOME,p=api.player;
  installFooting(pk,api);
  if(!r?.actions || p?.paused) return;
  if(p?.placeId!=='mv' || p.mode!=='ocean') return r.actions.tick(0,0,0,0);
  const dx=p.x-r.ox,dy=p.y-r.oy,d=dx*r.nx+dy*r.ny,w=dx*r.ux+dy*r.uy;
  r.actions.tick(dt,d,w,homeLevel(r,p.h)+1);
  const safe=resumePoint(r,p.x,p.y,p.h);
  if(safe)api.teleportLocal?.(pk.place,safe.x,safe.y,pk.ang);
}

// A new document has no private visit. Resolve the saved footprint before
// querying the floor. The old fallback at d=-1.15 was still under the bay:
// a highest-surface query there returned the 7.3 m building roof.
export function resumePoint(r,x,y,h){
  if(!r?.homeGroup?.entry?.locked)return null;
  const dx=x-r.ox,dy=y-r.oy,d=dx*r.nx+dy*r.ny,w=dx*r.ux+dy*r.uy;
  const indoors=w>.15 && w<r.W-.15 && d<r.D && (d>1.5 || (w>4 && d>.1));
  const roof=homeLevel(r,h) && d> -2.4 && d<r.D+.5 &&
    w>(r.rowMin ?? 0)-.2 && w<(r.rowMax ?? r.W)+.2;
  if(!indoors && !roof)return null;
  const along=r.door ?? 2.155;
  return {x:r.ox-3*r.nx+along*r.ux,y:r.oy-3*r.ny+along*r.uy};
}

// The rendered sidewalk has a vertical 11 cm face. A walking body bridges an
// edge over a step, while a point sample would treat it as an infinite slope.
// Filter only the pavement lift, never the walls, room grids or terrain itself.
let installedPack;
function installFooting(pk,api){
  if (pk===installedPack || !pk?.pavement?.length || !api.MV_HOME.room) return;
  const raw = pk.pavementMeshes ??= pk.pavement;
  const {X,Z}=pk.place, room=api.MV_HOME.room;
  const pitch=.16, cache=new Map();
  function sample(i,j){
    const key=i*65536+j;
    if (cache.has(key)) return cache.get(key);
    const x=i*pitch,y=j*pitch;
    const ground=api.packGround(pk,x,y);
    let top=ground;
    for (const mesh of raw) top=mesh(X+x,Z-y,top);
    const lift=top-ground;
    if(cache.size>=4096) cache.clear();
    cache.set(key,lift);
    return lift;
  }
  function support(wx,wz,base){
    const x=wx-X,y=Z-wz, ground=api.packGround(pk,x,y);
    // Decks and buildings already have a separate standing surface.
    if(base>ground+.001) return base;
    const u=x/pitch,v=y/pitch,i=Math.floor(u),j=Math.floor(v);
    let lift=0;
    // A three-sample box filter with fractional ends makes the average
    // continuous as the foot crosses from one grid cell to the next.
    for(let a=-1;a<=2;a++){
      const weight=a===-1 ? 1-(u-i) : a===2 ? u-i : 1;
      for(let b=-1;b<=2;b++){
        const w=b===-1 ? 1-(v-j) : b===2 ? v-j : 1;
        lift+=sample(i+a,j+b)*weight*w;
      }
    }
    // The surveyed garage aprons take over at d=-2.4 in placeWalkH.
    // Ease the map overlay down to their grade before that boundary.
    const dx=x-room.ox,dy=y-room.oy,d=dx*room.nx+dy*room.ny,w=dx*room.ux+dy*room.uy;
    lift/=9;
    if (d<=-2.4 && w>=(room.rowMin??-20) && w<(room.rowMax??40)) lift=Math.min(lift,.69*(-2.4-d));
    return ground+lift;
  }
  pk.pavement=[support];
  installedPack=pk;
}
