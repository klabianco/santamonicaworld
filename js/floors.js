/* One way to do floors, stairs and escalators, for every building with more than one level.
   Everything here is plain maths in the building's own coordinates (x, y across the plan, h up): no scene, no globals.

   A plan is { levels, ramps }:
     levels: [{ y, ceil, holes: [[x0, x1, y0, y1]...], has?(x, y), top?(x, y) }]  lowest first. y: floor height; ceil: room height above it;
             holes: stairwells and open wells; has: only where this level exists (a balcony); top: how high the furniture stands there
     ramps:  [{ x0, x1, y0, y1, ha, hb, axis: 'x' | 'y', move }]  a stair, ramp or escalator: ha at the low-coordinate end, hb at the other.
             move: an escalator lane's speed in m/s along its axis (+ toward x1/y1, - toward x0/y0); lip: the level metres past each end that still count
             solid: a closed-in stair: nothing to stand on under it or over it, so walking into its side is walking into a wall
     slack:  choose the level first, by how high your feet are, and only then look at its furniture (for a house where the walls are in the
             furniture grid): a floor counts as yours from this far below it. Without it, you're on the highest surface you could step up to */
export const STEP = .6;   // how high you can step up: a floor more than this above your feet is a ceiling, not a step

// Which of the floors over one spot are you on? The highest one you could be standing on; under all of them, the lowest.
export function pickFloor(heights, ref, step = STEP){
  let best = -Infinity, low = Infinity;
  for (const h of heights){ if (h <= ref + step && h > best) best = h; if (h < low) low = h; }
  return best > -Infinity ? best : low; }
export const inHole = (holes, x, y) => !!holes && holes.some(q => x > q[0] && x < q[1] && y > q[2] && y < q[3]);
export const onRamp = (q, x, y, pad = 0) => { const l = q.lip || 0, px = q.axis === 'y' ? pad : pad + l, py = q.axis === 'y' ? pad + l : pad; return x >= q.x0 - px && x <= q.x1 + px && y >= q.y0 - py && y <= q.y1 + py; };
export const rampU = (q, x, y) => { const u = q.axis === 'y' ? (y - q.y0)/(q.y1 - q.y0) : (x - q.x0)/(q.x1 - q.x0); return u < 0 ? 0 : u > 1 ? 1 : u; };
// (flat: the level bit at each end of an escalator, as a share of its length)
export const rampH = (q, x, y) => { let u = rampU(q, x, y); if (q.flat) u = Math.min(1, Math.max(0, (u - q.flat)/(1 - 2*q.flat))); return q.ha + (q.hb - q.ha)*u; };
export const solidRamp = (plan, x, y) => plan.ramps?.find(q => q.solid && onRamp(q, x, y));
// Is a slope at this height under your feet? (feet: how high they are now). And the first of these ramps that is: its height, or null
export const atFeet = (h, feet, reach = 1.3) => Math.abs(feet - h) < reach;
export function rampAtFeet(ramps, x, y, feet){ for (const q of ramps) if (onRamp(q, x, y)){ const h = rampH(q, x, y); if (atFeet(h, feet)) return h; } return null; }
// A deck, bridge or pier over ground h: you're on it, unless you're well below it with room to walk underneath
export const deckOver = (h, deck, ref) => deck - h > 2.2 && ref < deck - 1.2 ? h : Math.max(h, deck);
// Every height you could stand at over one spot
export function floorsAt(plan, x, y){ const out = [], under = solidRamp(plan, x, y); if (under) return [rampH(under, x, y)];
  for (const lv of plan.levels) if (!inHole(lv.holes, x, y) && (!lv.has || lv.has(x, y))) out.push(lv.y + (lv.top ? lv.top(x, y) : 0));
  for (const q of plan.ramps || []) if (onRamp(q, x, y)) out.push(rampH(q, x, y));
  return out; }
export function walkHeight(plan, x, y, ref, none = null){
  if (plan.slack != null){ const q = solidRamp(plan, x, y), lv = plan.levels[levelAt(plan.levels, ref, plan.slack)]; return q ? rampH(q, x, y) : lv.y + (lv.top ? lv.top(x, y) : 0); }
  const L = floorsAt(plan, x, y); return L.length ? pickFloor(L, ref) : none; }
// Which level is a height on? (slack: how far below a floor still counts as on it, so the top few stairs belong to the floor above)
export function levelAt(levels, h, slack = 1.2){ let k = 0; for (let i = 0; i < levels.length; i++) if (h > levels[i].y - slack) k = i; return k; }
// A two-storey home, { floor: the lower floor's height }: 0 downstairs, 1 upstairs, changing partway up the stairs
export const HALFWAY = 1.9, homeLevel = (r, h) => h > r.floor + HALFWAY ? 1 : 0;
// The level whose ceiling is over your head at x, y: through an open well, the next one up
export function ceilingLevel(levels, h, x, y, eye = 1.6){ let k = levelAt(levels, h + eye); while (k + 1 < levels.length && inHole(levels[k + 1].holes, x, y)) k++; return k; }
// An escalator carries you: how far it moves you in dt, or null if you're not standing on one
export function carry(plan, x, y, h, dt){
  for (const q of plan.ramps || []){ if (!q.move || !onRamp(q, x, y) || Math.abs(rampH(q, x, y) - h) > .45) continue; const u = rampU(q, x, y);
    if (q.move > 0 ? u >= 1 : u <= 0) return null; return q.axis === 'y' ? [0, q.move*dt] : [q.move*dt, 0]; }
  return null; }
// A floor or ceiling slab with the wells cut out of it: rectangles [x0, x1, y0, y1]
export function cutHoles(rect, holes = []){ let out = [rect];
  for (const h of holes){ const nx = []; for (const [a, b, c, d] of out){
      if (h[0] >= b || h[1] <= a || h[2] >= d || h[3] <= c){ nx.push([a, b, c, d]); continue; }
      if (h[0] > a) nx.push([a, h[0], c, d]); if (h[1] < b) nx.push([h[1], b, c, d]); const ma = Math.max(a, h[0]), mb = Math.min(b, h[1]);
      if (h[2] > c) nx.push([ma, mb, c, h[2]]); if (h[3] < d) nx.push([ma, mb, h[3], d]); } out = nx; }
  return out; }
// Furniture and walls: a grid of small cells, each as high as the tallest thing standing there
// (off: how far the grid starts before x = 0)
export function gridAt(G, x, y){ if (!G) return 0; const c = G.cell || .2, i = Math.floor((x + (G.off || 0))/c), j = Math.floor(y/c); return i < 0 || j < 0 || i >= G.n || j >= G.m ? 0 : G.top[i*G.m + j]; }
export function solidGrid(w, d, cell = .2, pad = .16){ const n = Math.ceil(w/cell) + 1, m = Math.ceil(d/cell) + 1, top = new Float32Array(n*m);
  const G = { n, m, top, cell,
    solid(x0, x1, y0, y1, h){ const i0 = Math.max(0, Math.floor((Math.min(x0, x1) - pad)/cell)), i1 = Math.min(n - 1, Math.floor((Math.max(x0, x1) + pad)/cell)), j0 = Math.max(0, Math.floor((Math.min(y0, y1) - pad)/cell)), j1 = Math.min(m - 1, Math.floor((Math.max(y0, y1) + pad)/cell));
      for (let i = i0; i <= i1; i++) for (let j = j0; j <= j1; j++) if (h > top[i*m + j]) top[i*m + j] = h; },
    at: (x, y) => gridAt(G, x, y) }; return G; }
