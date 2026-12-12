// Shared by streamed city packs, the coast and the zoo. Coordinates are
// linear grid units. Height samples can be metres or scaled integers.
globalThis.EarthMotion = Object.freeze({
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
