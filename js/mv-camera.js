// Finisterra walking camera. Distances are metres, in scene space.
(function(){
  // Make a static copy of wall, ceiling and furniture bounds before scene
  // batching. Keep all three axes so the sloping roof and bay stay accurate.
  function build(THREE, group){
    const boxes = [];
    group.updateMatrixWorld(true);
    group.traverse(mesh => {
      if (!mesh.isMesh || mesh.visible === false || mesh.geometry?.type !== 'BoxGeometry') return;
      const e = mesh.matrixWorld.elements, p = mesh.geometry.parameters;
      const a = Math.hypot(e[0],e[1],e[2]), b = Math.hypot(e[4],e[5],e[6]), c = Math.hypot(e[8],e[9],e[10]);
      if (!a || !b || !c) return;
      const hx = a*p.width/2, hy = b*p.height/2, hz = c*p.depth/2;
      if (Math.max(hx,hy,hz) < .09) return;
      const axes = [e[0]/a,e[1]/a,e[2]/a,hx, e[4]/b,e[5]/b,e[6]/b,hy, e[8]/c,e[9]/c,e[10]/c,hz];
      const extent = i => Math.abs(axes[i])*hx + Math.abs(axes[i+4])*hy + Math.abs(axes[i+8])*hz;
      boxes.push({x:e[12],y:e[13],z:e[14], w:extent(0), h:extent(1), d:extent(2), axes});
    });
    return boxes;
  }

  // Clip the arm continuously, including the near-plane margin. Reject
  // distant bounds before transforming the segment into each box's frame.
  function trace(boxes,x,y,z,dx,dy,dz,radius=.12){
    const mx = x+dx/2, my = y+dy/2, mz = z+dz/2;
    const rx = Math.abs(dx)/2+radius, ry = Math.abs(dy)/2+radius, rz = Math.abs(dz)/2+radius;
    let stop = 1;
    nextBox: for (const b of boxes){
      if (Math.abs(b.x-mx)>rx+b.w || Math.abs(b.z-mz)>rz+b.d || Math.abs(b.y-my)>ry+b.h) continue;
      const a = b.axes, ox = x-b.x, oy = y-b.y, oz = z-b.z;
      let enter = 0, exit = stop;
      for (let i=0; i<12; i+=4){
        const p = ox*a[i] + oy*a[i+1] + oz*a[i+2], v = dx*a[i] + dy*a[i+1] + dz*a[i+2], half = a[i+3]+radius;
        if (Math.abs(v)<1e-9){
          if (Math.abs(p)>half) continue nextBox;
        } else {
          const t0 = (-half-p)/v, t1 = (half-p)/v;
          enter = Math.max(enter,Math.min(t0,t1));
          exit = Math.min(exit,Math.max(t0,t1));
          if (enter>exit) continue nextBox;
        }
      }
      stop = enter;
      if (!stop) break;
    }
    return stop;
  }

  // Orbit the current eye, never an interpolated point on the other side of
  // the wall. Only the arm length eases. A narrow doorway pulls the view
  // into the player's eyes without changing the player's chosen mode.
  function solve(state,boxes,x,y,z,yaw,pitch,zoom,dt,reset,stairs=0,porch=0){
    const fx = Math.cos(yaw), fz = Math.sin(yaw);
    const fresh = reset || !Number.isFinite(state.range);
    // Ease into the slope while keeping the user's drag relative to the horizon.
    state.slope = fresh ? stairs : state.slope + (stairs-state.slope)*(1-Math.exp(-9*dt));
    const tilt = Math.max(-1.33,Math.min(1.33,pitch+.025+state.slope));
    const down = Math.sin(tilt), flat = Math.cos(tilt);
    const length = 2.15*Math.min(zoom,1.9), back = length*flat;
    const dx = -fx*back, dz = -fz*back, dy = length*down+.24;
    const full = Math.hypot(dx,dy,dz);
    const free = trace(boxes,x,y,z,dx,dy,dz)*full;
    // A ray can pass straight through a doorway while the frame shows only
    // the jamb and the player's back. Check for shoulder room along the view
    // too, from just ahead of the player to a short distance behind them.
    const space = state.tight && !fresh ? .55 : .51;
    const pinch = Math.abs(stairs)>.015 || trace(boxes,x+fx*.35,y-.09,z+fz*.35,-fx*1.63,0,-fz*1.63,space)<1;
    // Hysteresis keeps the avatar from flickering in and out as a door
    // jamb passes behind the player. A quick turn may shorten the arm
    // immediately, but never fling it back out on the next frame.
    if (fresh){ state.tight = pinch || free<1.32; state.clearTime = 0; }
    if (pinch || free<1.14){
      state.tight = true;
      state.clearTime = 0;
    } else if (state.tight){
      state.clearTime = free>1.47 ? (state.clearTime || 0)+dt : 0;
      if (state.clearTime>.23) state.tight = false;
    }
    const goal = state.tight ? Math.min(free,porch) : free;
    const speed = state.tight ? 10 : 5.8;
    state.range = fresh ? goal : Math.min(free, goal+(state.range-goal)*Math.exp(-speed*dt));
    if (state.range<.001) state.range = 0;
    state.eyeView = state.tight || state.range<1.14;
    const q = full>0 ? state.range/full : 0;
    state.x = x+dx*q; state.y = y+dy*q; state.z = z+dz*q;
    state.tx = state.x+fx*flat*3; state.ty = state.y-down*3; state.tz = state.z+fz*flat*3;
    return state;
  }

  function fov(aspect,first){
    // Give narrow phone screens enough horizontal view to see either side of a door.
    const vertical = 2*Math.atan(Math.tan(24*Math.PI/180)/aspect)*180/Math.PI;
    return Math.min(88,Math.max(first?76:72,vertical));
  }

  globalThis.MVCamera = {build,trace,solve,fov};
})();
