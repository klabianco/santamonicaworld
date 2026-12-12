import {frontDoor} from '../js/front-door.js?v=1';
// Carry the release through the entire dependency graph, including fixtures.
const revision=new URL(import.meta.url).searchParams.get('world') || 'porch1';
const [scene,...fixtures]=await Promise.all(['mv','mv-music','mv-cooking','mv-water','mv-lighting','mv-office','mv-interior']
  .map(name=>import('./'+name+'.js?world='+encodeURIComponent(revision))));
const installers=fixtures.map(m=>m.install);
export const fingerprint=[scene.build.source,scene.build,build,installActions,frontDoor,installFixtures,step,installFooting,...installers].join('\n');

export function build(pk,g,W3,api){
  const steps=scene.build(pk,g,W3,api);
  if (api.liveStage) return steps;
  const r=api.MV_HOME.room;
  if (!r?.homeGroup) return;
  installFooting(pk,api);
  r.actions = installActions(r,api);
}

export function installActions(r,api){
  return frontDoor(r,api,installFixtures(r,api));
}

export function installFixtures(r,api){
  const {THREE,std,canvasTex,banner,sfx:tone}=api, actions=[], rg=r.homeGroup;
  const box=(parent,dx,dy,dz,x,y,z,material)=>{
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(dx,dy,dz),material);
    mesh.position.set(x,y,z);
    parent.add(mesh);
    return mesh;
  };
  rg.updateWorldMatrix(true,false);
  const add=a=>{
    const above = a.level===2 ? r.y2 : 0;
    const point = new THREE.Vector3(a.d, above + (a.h ?? 1), a.w).applyMatrix4(rg.matrixWorld);
    actions.push({...a,point});
  };
  const frames=[];
  const env={THREE,rg,r,y2:r.y2,add,box,std,tone,banner,canvasTex,give:api.homeFood,
    stair:rg.userData.plan.stair,frame:fn=>frames.push(fn),withAvatar:api.withAvatar};
  const first=rg.children.length;
  for(const install of installers) install(env);
  // These objects change independently of the static architecture.
  for(const node of rg.children.slice(first)) node.traverse(obj=>{ obj.userData.noBatch=true; });

  add({id:'story',level:2,d:rg.userData.plan.shelfFace-.01,w:4.21,h:1.32,reach:1.18,
    label:()=> '📚 Read Goodnight, Pier', go:()=>api.homeRead('goodnight')});

  // Player collision expands surfaces by shoulder width and treats the open
  // shelving as solid. Use the actual partition and door bounds for reach.
  const walls=r.cameraBounds.filter(b=>b.h>.9);
  const eye=new THREE.Vector3();
  function accessible(a,d,w,level){
    if (level!==a.level || (a.available && !a.available())) return false;
    const dx=a.d-d,dz=a.w-w;
    if (dx*dx+dz*dz>a.reach*a.reach) return false;
    eye.set(d,(level===2?r.y2:0)+1.45,w).applyMatrix4(rg.matrixWorld);
    const p=a.point;
    return api.MVCamera.trace(walls,eye.x,eye.y,eye.z,p.x-eye.x,p.y-eye.y,p.z-eye.z,0)===1;
  }
  function select(d,w,level,heading,ray){
    const fx=Math.cos(heading),fz=Math.sin(heading);
    const fd=fx*r.nx-fz*r.ny,fw=fx*r.ux-fz*r.uy;
    let best=null,score=Infinity;
    for (const a of actions){
      if(!accessible(a,d,w,level)) continue;
      const dd=a.d-d,dw=a.w-w,len=Math.hypot(dd,dw);
      const dot=(dd*fd+dw*fw)/Math.max(.001,len);
      let cost;
      if (ray){
        const radius=a.radius??.21;
        const offset=ray.distanceSqToPoint(a.point);
        if(offset>radius*radius) continue;
        cost=offset/(radius*radius);
      } else {
        if(dot<(a.minFacing ?? -.12) && len>.4) continue;
        cost=len/a.reach-.68*dot;
      }
      if(cost<score){ score=cost; best=a; }
    }
    return best;
  }
  let visiting=false;
  function tick(dt,d,w,level){
    if (!level && !visiting) return;
    visiting=!!level;
    for(const frame of frames) frame(dt,d,w,level);
    for (const a of actions) if(a.tick) a.tick(dt,accessible(a,d,w,level));
  }
  // Read at commit time. The player can keep interacting while the replacement builds.
  function snapshot(){
    return new Map(actions.filter(a=>a.save).map(a=>[a.id,a.save()]));
  }
  function restore(state){
    for(const a of actions) if(state?.has(a.id)) a.restore?.(state.get(a.id));
  }
  return {select,tick,snapshot,restore};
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

export function step(dt,api){
  // Running sessions keep their existing road meshes during live updates.
  installFooting(api.MV_HOME.pk,api);
  const {room:r,pk}=api.MV_HOME,p=api.player;
  if(!r?.actions || p?.paused) return;
  // Older open tabs sample tread heights through the original shared object.
  // Publish the narrower flight only after the staged scene becomes active.
  const stair=r.homeGroup.userData.plan.stair;
  if(api.MV_STAIR.w1!==stair.w1)api.MV_STAIR.w1=stair.w1;
  if(p?.placeId!=='mv' || p.mode!=='ocean') return r.actions.tick(0,0,0,0);
  const dx=p.x-r.ox,dy=p.y-r.oy,d=dx*r.nx+dy*r.ny,w=dx*r.ux+dy*r.uy;
  r.actions.tick(dt,d,w,p.h>r.floor+1.9?2:1);
  // Resume a saved indoor location on the porch when there is no key.
  if(r.homeGroup.entry.locked && w>.15 && w<r.W-.15 && d<r.D && d>-.88 &&
     (d>1.50 || (w>4 && d>.12) || p.h>r.floor+1.9)){
    // Teleport samples the highest floor. Stay just beyond the upper bay
    // so an old indoor save lands on pavement even in an older tab.
    api.teleportLocal?.(pk.place,r.ox-r.nx*1.15+r.ux*2.15,r.oy-r.ny*1.15+r.uy*2.15,pk.ang);
  }
}
