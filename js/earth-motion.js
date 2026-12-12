// Contact coordinates are metres in the local horizontal plane. The second
// axis can be north (place packs) or south (streets and zoo).
(function(){
function resolveCircleVsSolid(px, py, rad, c){
  if (c.kind === 'circ'){
    const dx = px - c.x, dy = py - c.y, d = Math.hypot(dx, dy), minD = c.r + rad;
    if (d < minD){ const nx = d > 1e-4 ? dx/d : 1, ny = d > 1e-4 ? dy/d : 0; return { nx, ny, pen: minD - d }; }
    return null;
  }
  const co = Math.cos(c.ry || 0), si = Math.sin(c.ry || 0), dx = px - c.cx, dy = py - c.cy;
  const lx = dx*co + dy*si, lz = dx*si - dy*co;
  const clx = Math.max(c.lx0, Math.min(c.lx1, lx)), clz = Math.max(c.lz0, Math.min(c.lz1, lz));
  const dlx = lx - clx, dlz = lz - clz, d2 = dlx*dlx + dlz*dlz;
  if (d2 >= rad*rad) return null;
  let nlx, nlz, pen;
  if (d2 > 1e-8){ const d = Math.sqrt(d2); nlx = dlx/d; nlz = dlz/d; pen = rad - d; }
  else {
    const pL = lx - c.lx0, pR = c.lx1 - lx, pB = lz - c.lz0, pT = c.lz1 - lz, m = Math.min(pL, pR, pB, pT);
    if (m === pL){ nlx = -1; nlz = 0; pen = pL + rad; } else if (m === pR){ nlx = 1; nlz = 0; pen = pR + rad; }
    else if (m === pB){ nlx = 0; nlz = -1; pen = pB + rad; } else { nlx = 0; nlz = 1; pen = pT + rad; }
  }
  return { nx: nlx*co + nlz*si, ny: nlx*si - nlz*co, pen };
}
function addPackSolid(pk, x, y, r, z0 = -1e6, z1 = 1e6){
  if (!pk) return; if (!pk.solids) pk.solids = new Map();
  const c = { kind: 'circ', x, y, r, z0, z1 }, cell = 12;
  for (let i = Math.floor((x - r)/cell); i <= Math.floor((x + r)/cell); i++)
    for (let j = Math.floor((y - r)/cell); j <= Math.floor((y + r)/cell); j++){
      const k = i + ',' + j; (pk.solids.get(k) || pk.solids.set(k, []).get(k)).push(c);
    }
}
function addPackOBB(pk, cx, cy, ry, lx0, lx1, lz0, lz1, z0 = -1e6, z1 = 1e6){
  if (!pk) return; if (!pk.solids) pk.solids = new Map();
  const co = Math.cos(ry || 0), si = Math.sin(ry || 0);
  const pts = [[lx0, lz0], [lx1, lz0], [lx1, lz1], [lx0, lz1]].map(([lx, lz]) => [cx + lx*co + lz*si, cy + lx*si - lz*co]);
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
  for (const [px, py] of pts){ if (px < x0) x0 = px; if (py < y0) y0 = py; if (px > x1) x1 = px; if (py > y1) y1 = py; }
  const c = { kind: 'obb', cx, cy, ry: ry || 0, lx0, lx1, lz0, lz1, z0, z1 }, cell = 12;
  for (let i = Math.floor(x0/cell); i <= Math.floor(x1/cell); i++)
    for (let j = Math.floor(y0/cell); j <= Math.floor(y1/cell); j++){
      const k = i + ',' + j; (pk.solids.get(k) || pk.solids.set(k, []).get(k)).push(c);
    }
}
// Conservative elevation-aware auto-collider for standalone outdoor props (lamp posts, bollards, statues, benches, kiosks, parked vehicles) in custom place modules!

function wall(grid,x,y,u,v,bottom,top,half=.01){
  const length=Math.hypot(u-x,v-y);
  if(length<.001)return;
  addPackOBB(grid,(x+u)/2,(y+v)/2,Math.atan2(v-y,u-x),-length/2,length/2,-half,half,bottom,top);
}
// Project out only the inward component, preserving motion along a surface.
function contact(p,c){
  if(c.active===false || p.h+1.72<=c.z0 || p.h>=c.z1)return;
  const hit=resolveCircleVsSolid(p.x,p.y,p.rad,c);
  if(!hit || hit.pen<.000001)return;
  const {nx,ny,pen}=hit;
  p.x+=nx*pen; p.y+=ny*pen;
  const inward=Math.min(0,p.vx*nx+p.vy*ny);
  p.vx-=nx*inward; p.vy-=ny*inward;
  p.hits++;
}
function contacts(p,grid){
  if(!grid)return;
  for(let pass=0;pass<4;pass++){
    const before=p.hits;
    if(grid.solids){
      const i0=Math.floor((p.x-p.rad)/12),i1=Math.floor((p.x+p.rad)/12);
      const j0=Math.floor((p.y-p.rad)/12),j1=Math.floor((p.y+p.rad)/12);
      for(let i=i0;i<=i1;i++)for(let j=j0;j<=j1;j++){
        const list=grid.solids.get(i+','+j);
        if(list)for(const c of list)contact(p,c);
      }
    }
    if(grid.dynSolids)for(const c of grid.dynSolids)contact(p,c);
    if(before===p.hits)break;
  }
}
function vehicle(p,x,y,ang,h,spec){
  if(Math.abs(x-p.x)+Math.abs(y-p.y)>spec.L+2)return;
  contact(p,{kind:'obb',cx:x,cy:y,ry:ang,lx0:-spec.L/2,lx1:spec.L/2,
    lz0:-spec.W/2,lz1:spec.W/2,z0:h-.25,z1:h+spec.height});
}
// Shared by streamed city packs, the coast and the zoo. Coordinates are
// linear grid units. Height samples can be metres or scaled integers.
globalThis.EarthMotion = Object.freeze({
  resolveCircleVsSolid, addPackSolid, addPackOBB, wall, contact, contacts, vehicle,
  // Separating axes of two yawed vehicle footprints, in metres.
  carContact(dx,dy,a,A,b,B){
    const ax=Math.cos(a), ay=Math.sin(a), bx=Math.cos(b), by=Math.sin(b);
    let hit=null;
    for(const [x,y] of [[ax,ay],[-ay,ax],[bx,by],[-by,bx]]){
      const spanA=A.L*Math.abs(x*ax+y*ay)+A.W*Math.abs(y*ax-x*ay);
      const spanB=B.L*Math.abs(x*bx+y*by)+B.W*Math.abs(y*bx-x*by);
      const d=dx*x+dy*y, pen=(spanA+spanB)/2-Math.abs(d);
      if(pen<=1e-6)return null;
      if(!hit||pen<hit.pen)hit={nx:d<0?-x:x,ny:d<0?-y:y,pen};
    }
    return hit;
  },
  // Keep displacements below half a foot radius even at low frame rates.
  substeps(dx,dy){return Math.max(1,Math.ceil(Math.hypot(dx,dy)/.14));},
  // Both worlds express body heading clockwise from east. Orbiting does
  // not change that heading. A turn is limited to a human-sized step.
  face(body, target, dt, rate = 5.2) {
    const diff = Math.atan2(Math.sin(target-body.ang),Math.cos(target-body.ang));
    const step = Math.max(-rate*dt,Math.min(rate*dt,diff));
    body.ang += step;
    body.turning = Math.abs(step) > .0001 ? Math.sign(step) : 0;
    body.turnPh = (body.turnPh || 0) + Math.abs(step)*3.4;
    return Math.max(0,Math.cos(diff-step));
  },
  onAvatar(cam, point, x, y, w, h) {
    // Project feet and head through the last rendered camera, including zoom.
    const top = point.clone(), feet = point.clone();
    top.y += .67; feet.y -= .98;
    top.project(cam); feet.project(cam);
    if (top.z > 1 || feet.z < -1) return false;
    const a = (1-top.y)*h/2, b = (1-feet.y)*h/2;
    const radius = Math.max(18,Math.min(70,Math.abs(b-a)*.18));
    return Math.abs(x-(1+top.x)*w/2) < radius && y>=a && y<=b;
  },
  lookDelta(pixels, width) {
    return pixels*Math.min(.009,Math.max(.0045,4.8/width));
  },
  // Normal travel in metres per second. One stride is two footfalls.
  footSpeed(run) { return run ? 3.35 : 1.4; },
  cadence(mps) {
    return Math.min(3.1, mps / .72, 1.3 + .46*mps);
  },
  // Limit changes in velocity in physical units, even in the 40-unit city grid.
  onFoot(body, dx, dz, mps, dt, units = 1) {
    const speed = mps*units / Math.max(1, Math.hypot(dx,dz));
    const x = dx*speed - body.vx, y = dz*speed - body.vy;
    const change = Math.hypot(x,y);
    if (!change) return;
    const braking = x*body.vx + y*body.vy < 0;
    const gain = Math.min(1, (braking ? 8 : 4.5)*units*dt/change);
    body.vx += x*gain;
    body.vy += y*gain;
  },
  height(samples, cols, rows, x, y, scale = 1) {
    const u = Math.min(cols - 1, Math.max(0, x)), v = Math.min(rows - 1, Math.max(0, y));
    const i = Math.min(cols - 2, Math.floor(u)), j = Math.min(rows - 2, Math.floor(v));
    const a = u - i, b = v - j, k = j * cols + i;
    return ((samples[k]*(1-a) + samples[k+1]*a)*(1-b) +
            (samples[k+cols]*(1-a) + samples[k+cols+1]*a)*b)*scale;
  },
  // Integrate velocity in the caller's units. Normalise diagonals without
  // losing partial joystick input. Both engines use positive Z toward south.
  steer(body, dx, dz, speed, dt, response = 8) {
    const gain = Math.min(1, dt * response), s = speed / Math.max(1, Math.hypot(dx, dz));
    body.vx += (dx*s - body.vx)*gain;
    body.vy += (dz*s - body.vy)*gain;
  },
  // Resolve a short horizontal step against the active surface. Bridge decks
  // supply their own height instead of falling through to the ground grid.
  step(body, dt, surface, stride, maxRise = Infinity) {
    const x = body.x + body.vx*dt, z = body.y + body.vy*dt;
    const next = surface(x,z,body.gh);
    if (!next) return 0;
    const d = Math.hypot(next.x-body.x,next.z-body.y);
    if (d > stride+.01 || Math.abs(next.h-body.gh)>maxRise) return 0;
    body.x=next.x; body.y=next.z; body.gh=next.h; body.surface=next.surface;
    return d;
  }
});

})();
