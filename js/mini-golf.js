/* Mini golf, for any course: how a ball rolls, bounces, climbs, goes through tunnels and drops in the cup. Plain maths, no scene.
   A hole, in the building's plan (x, y in meters; heights above that floor):
     { n, name, par, lines: [sign text], lv,            lv: which level of the building it's on
       tee: [x, y], cup: [x, y], aim: [x, y],           aim: where you face on the tee (default: the cup)
       edge: [[x, y]...],                               the rail around it, a closed outline (either way round, any shape)
       inner: [[[x, y]...]...],                         islands: closed outlines the ball bounces off from outside
       obs: [[x0, x1, y0, y1]...], round: [[x, y, r]...],   boxes and round things in the way
       slopes: [{ x0, x1, y0, y1, ax, ay }],            a push in m/s² while the ball is there (a hill, a bank)
       tunnels: [{ x0, x1, y0, y1, min, path: [[x, y, h]...], secs, out: [vx, vy] }],   roll in (at least min m/s, or it rolls back) and ride the path
       spin: { x, y, r, w },                            a turntable
       h: (x, y) => height }                            the felt's height there (default 0) */
export const BALL = .045, CUP = .1, ROLL = .95;
const segs = H => { if (H._segs) return H._segs; const S = [], loop = L => L.forEach((p, i) => { const q = L[(i + 1) % L.length]; S.push([p[0], p[1], q[0], q[1]]); });
  loop(H.edge); for (const L of H.inner || []) loop(L); for (const [a, b, c, d] of H.obs || []) loop([[a, c], [b, c], [b, d], [a, d]]);
  Object.defineProperty(H, '_segs', { value: S }); return S; };
export const surface = (H, x, y) => H.h ? H.h(x, y) : 0;
export const newBall = H => ({ x: H.tee[0], y: H.tee[1], h: surface(H, ...H.tee), vx: 0, vy: 0, tun: null, still: true });
export const faceFrom = (H, b) => { const [ax, ay] = Math.hypot(b.x - H.tee[0], b.y - H.tee[1]) < .05 && H.aim || nextTarget(H, b); return Math.atan2(ay - b.y, ax - b.x); };
// (after the first putt: face the cup, or the way on if a tunnel is still ahead. H.legs: [{ x0, x1, y0, y1, to: [x, y] }])
function nextTarget(H, b){ for (const L of H.legs || []) if (b.x >= L.x0 && b.x <= L.x1 && b.y >= L.y0 && b.y <= L.y1) return L.to; return H.cup; }
export function putt(b, ang, speed){ b.vx = Math.cos(ang)*speed; b.vy = Math.sin(ang)*speed; b.from = [b.x, b.y]; b.still = false; }
// Roll for dt seconds. Returns what happened: a Set of 'wall', 'tunnel', 'out', 'cup', 'stop'
export function roll(H, b, dt, ev = new Set()){
  if (b.still) return ev;
  if (b.tun){ const T = b.tun.T, P = T.path; b.tun.t += dt/(T.secs || 1); const u = Math.min(1, b.tun.t)*(P.length - 1), i = Math.min(P.length - 2, Math.floor(u)), k = u - i;
    b.x = P[i][0] + (P[i + 1][0] - P[i][0])*k; b.y = P[i][1] + (P[i + 1][1] - P[i][1])*k; b.h = P[i][2] + (P[i + 1][2] - P[i][2])*k;
    if (b.tun.t >= 1){ [b.vx, b.vy] = T.out || [0, 0]; b.tun = null; ev.add('out'); } return ev; }
  const n = Math.max(1, Math.ceil(Math.hypot(b.vx, b.vy)*dt/.02)), st = dt/n;
  for (let k = 0; k < n; k++){ let v = Math.hypot(b.vx, b.vy), push = 0;
    const f = Math.max(0, v - ROLL*st)/(v || 1); b.vx *= f; b.vy *= f;
    for (const q of H.slopes || []) if (b.x > q.x0 && b.x < q.x1 && b.y > q.y0 && b.y < q.y1){ b.vx += q.ax*st; b.vy += q.ay*st; push = Math.max(push, Math.hypot(q.ax, q.ay)); }
    if (H.spin){ const dx = b.x - H.spin.x, dy = b.y - H.spin.y; if (Math.hypot(dx, dy) < H.spin.r){ const g = Math.min(1, st*2.5); b.vx += (-dy*H.spin.w - b.vx)*g + dx*.6*st; b.vy += (dx*H.spin.w - b.vy)*g + dy*.6*st; push = 9; } }
    b.x += b.vx*st; b.y += b.vy*st; v = Math.hypot(b.vx, b.vy);
    for (const [x0, y0, x1, y1] of segs(H)){ const ex = x1 - x0, ey = y1 - y0, u = Math.min(1, Math.max(0, ((b.x - x0)*ex + (b.y - y0)*ey)/(ex*ex + ey*ey || 1))), dx = b.x - x0 - ex*u, dy = b.y - y0 - ey*u, d = Math.hypot(dx, dy); if (d < BALL) bounce(b, dx, dy, d, ev); }
    for (const [cx, cy, r] of H.round || []){ const dx = b.x - cx, dy = b.y - cy, d = Math.hypot(dx, dy); if (d < r + BALL) bounce(b, dx, dy, d - r, ev, d); }
    for (const T of H.tunnels || []) if (b.x > T.x0 && b.x < T.x1 && b.y > T.y0 && b.y < T.y1){ if (v >= (T.min || 0)){ b.tun = { T, t: 0 }; ev.add('tunnel'); return ev; } if (T.min && !b.weak){ b.weak = true; b.vx *= -.7; b.vy *= -.7; ev.add('weak'); } } else if (T.min) b.weak = false;
    const dc = Math.hypot(b.x - H.cup[0], b.y - H.cup[1]); if (dc < CUP && v < 2.6){ b.x = H.cup[0]; b.y = H.cup[1]; b.vx = b.vy = 0; b.still = true; b.h = surface(H, b.x, b.y) - .06; ev.add('cup'); return ev; }
    if (dc < CUP*1.6 && v < 1.2){ b.vx += (H.cup[0] - b.x)*6*st; b.vy += (H.cup[1] - b.y)*6*st; }   // (the lip pulls a slow ball in)
    if (v < .05 && push < ROLL){ b.vx = b.vy = 0; b.still = true; ev.add('stop'); break; } }
  b.h = surface(H, b.x, b.y); return ev; }
function bounce(b, dx, dy, gap, ev, len = gap){ if (len < 1e-6) return; const nx = dx/len, ny = dy/len, vn = b.vx*nx + b.vy*ny; b.x += nx*(BALL - gap); b.y += ny*(BALL - gap); if (vn < 0){ b.vx -= 1.75*vn*nx; b.vy -= 1.75*vn*ny; if (vn < -.12) ev.add('wall'); } }
export const scoreName = (n, par) => n === 1 ? 'HOLE IN ONE! ⛳🎉' : n <= par - 2 ? `Eagle! ${n} putts` : n === par - 1 ? `Birdie! ${n} putts` : n === par ? `Par! ${n} putts` : `In! ${n} putts`;
// Can this hole be finished? Plays it with a patient robot; returns its best score out of a few tries (Infinity: never)
export function robot(H, tries = 6, most = 12, rnd = Math.random){ let best = Infinity;
  const run = (b0, a, v) => { const b = { ...b0, tun: null }; putt(b, a, v); const ev = new Set(); let through = 0; for (let k = 0; k < 900 && !b.still; k++){ const e = roll(H, b, 1/60); if (e.has('out')) through++; if (e.has('cup')) return { b, in: true, through }; } return { b, through, stuck: !b.still }; };
  for (let t = 0; t < tries; t++){ let b = newBall(H); for (let s = 1; s <= most; s++){ let pick = null, score = 1e9; const f = faceFrom(H, b);
      for (let k = 0; k < 90; k++){ const a = k < 30 ? f + (rnd() - .5)*.5 : rnd()*Math.PI*2, v = .5 + rnd()*4.6, q = run(b, a, v); if (q.stuck) continue; const [tx, ty] = nextTarget(H, q.b), leg = (H.legs || []).findIndex(L => L.to[0] === tx && L.to[1] === ty), c = q.in ? -1e6 : Math.hypot(q.b.x - tx, q.b.y - ty) + (leg < 0 ? 0 : 100*((H.legs.length) - leg)); if (c < score){ score = c; pick = q; } }
      if (!pick) break; if (pick.in){ best = Math.min(best, s); break; } b = pick.b; b.still = true; } }
  return best; }
