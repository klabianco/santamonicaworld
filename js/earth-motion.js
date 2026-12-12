// Shared by streamed city packs, the coast and the zoo. Coordinates are
// linear grid units. Height samples can be metres or scaled integers.
globalThis.EarthMotion = Object.freeze({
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
