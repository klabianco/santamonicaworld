// Carry the release through the entire dependency graph, including fixtures.
const revision=new URL(import.meta.url).searchParams.get('world') || 'fin16';
const [scene,...fixtures]=await Promise.all(['mv','mv-music','mv-cooking','mv-water','mv-lighting','mv-office']
  .map(name=>import('./'+name+'.js?world='+encodeURIComponent(revision))));
const installers=fixtures.map(m=>m.install);
export const fingerprint=[scene.build.source,scene.build,build,installActions,step,...installers].join('\n');

export function build(pk,g,W3,api){
  const steps=scene.build(pk,g,W3,api);
  if (api.liveStage) return steps;
  const r=api.MV_HOME.room;
  if (!r?.homeGroup) return;
  r.actions = installActions(r,api);
}

export function installActions(r,api){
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
  const env={THREE,rg,r,y2:r.y2,add,box,std,tone,banner,canvasTex,give:api.homeFood};
  const first=rg.children.length;
  for(const install of installers) install(env);
  // These objects change independently of the static architecture.
  for(const node of rg.children.slice(first)) node.traverse(obj=>{ obj.userData.noBatch=true; });

  add({id:'story',level:2,d:6.55,w:4.21,h:1.32,reach:1.18,
    label:()=> '📚 Read Goodnight, Pier', go:()=>api.homeRead('goodnight')});

  // Player collision expands surfaces by shoulder width and treats the open
  // shelving as solid. Use the actual partition and door bounds for reach.
  const walls=r.cameraBounds.filter(b=>b.h>.9);
  const eye=new THREE.Vector3();
  function accessible(a,d,w,level){
    if (level!==a.level) return false;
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
        if(dot<-.12 && len>.4) continue;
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

export function step(dt,api){
  const r=api.MV_HOME.room,p=api.player;
  if(!r?.actions || p?.paused) return;
  if(p?.placeId!=='mv' || p.mode!=='ocean') return r.actions.tick(0,0,0,0);
  const dx=p.x-r.ox,dy=p.y-r.oy;
  r.actions.tick(dt,dx*r.nx+dy*r.ny,dx*r.ux+dy*r.uy,p.h>r.floor+1.9?2:1);
}
