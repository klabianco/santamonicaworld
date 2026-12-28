// Reed Park's six tennis courts: the numbers agree with the laser scan, nothing overlaps, and you can walk onto every court. node tests/reed-tennis.mjs
import assert from 'node:assert/strict';
import { REED_COURTS, REED_FLOORS, REED_FENCES, REED_LIGHTS, REED_BLEACHERS, GATE_W, reedLevel, reedSolids, reedBenches, reedPaved } from '../places/reed-tennis.js';
const near = (a, b, e, m) => assert.ok(Math.abs(a - b) <= e, `${m}: ${a} should be ${b}`);
// ---- the shape of the data ----
assert.equal(REED_COURTS.length, 6);
REED_COURTS.forEach((C, i) => { assert.equal(C.n, i + 1); near(Math.hypot(...C.ax), 1, 1e-9, 'unit axis'); for (const k of ['c', 'ax', 'gate', 'bench']) assert.ok(C[k].length === 2 && C[k].every(Number.isFinite), k); });
// ---- against the scan: line centers fitted from its brightness, floor heights from flat planes ----
const SCAN = [[1176.20, -896.90, 38.91], [1198.30, -896.85, 39.34], [1216.65, -896.85, 39.35], [1235.15, -896.75, 39.36], [1181.22, -862.58, 39.06], [1222.27, -862.52, 39.25]];
REED_COURTS.forEach(({ c, n }, i) => { near(c[0], SCAN[i][0], .1, `court ${n} s`); near(c[1], SCAN[i][1], .1, `court ${n} t`); near(reedLevel(...c, 0), SCAN[i][2], .03, `court ${n} height`); });
assert.equal(REED_LIGHTS.flatMap(l => l.heads).length, 53);   // 48 over the courts, 2 outside the hedge, 3 over the walkway
// ---- every court lies inside its own fences with room to run, dead level all over ----
REED_COURTS.forEach(({ c, ax, n }, i) => { const [s0, t0, s1, t1] = REED_FLOORS[i], h = reedLevel(...c, 0);
  for (const u of [-11.885, 0, 11.885]) for (const v of [-5.485, 0, 5.485]){ const s = c[0] + ax[0]*u - ax[1]*v, t = c[1] + ax[1]*u + ax[0]*v, end = ax[0] ? Math.min(s - s0, s1 - s) : Math.min(t - t0, t1 - t), side = ax[0] ? Math.min(t - t0, t1 - t) : Math.min(s - s0, s1 - s);
    assert.ok(side > 3.3 && end > 7.6, `court ${n}: room to run (${side.toFixed(1)}, ${end.toFixed(1)})`); near(reedLevel(s, t, 30), h, .002, `court ${n} is level`); assert.ok(reedPaved(s, t)); } });
// far away nothing changes; and the ground has no steps taller than a curb (30 cm, by the way between courts 1 and 2)
for (const [s, t] of [[1100, -900], [1300, -900], [1200, -800], [1200, -950]]) assert.equal(reedLevel(s, t, 12.5), 12.5);
for (let s = 1150; s < 1256; s += .25) for (let t = -925; t < -844; t += .25) for (const [a, b] of [[.25, 0], [0, .25]]) assert.ok(Math.abs(reedLevel(s + a, t + b, 38.9) - reedLevel(s, t, 38.9)) < .3, `a step at ${s}, ${t}`);
// ---- walking: flood fill with a person's width round every solid thing ----
const solids = reedSolids(), R = .32, D = .1, X0 = 1150, Y0 = -926, W = 1050, H = 820, wall = new Uint8Array(W*H);
for (const [s, t, r] of solids){ assert.ok([s, t, r].every(Number.isFinite)); const q = r + R; for (let i = Math.ceil((s - q - X0)/D); i <= (s + q - X0)/D; i++) for (let j = Math.ceil((t - q - Y0)/D); j <= (t + q - Y0)/D; j++) if (i >= 0 && j >= 0 && i < W && j < H && Math.hypot(X0 + i*D - s, Y0 + j*D - t) < q) wall[j*W + i] = 1; }
const cell = (s, t) => Math.round((t - Y0)/D)*W + Math.round((s - X0)/D);
const flood = (from, block = wall) => { const seen = new Uint8Array(W*H), st = [cell(...from)]; assert.ok(!block[st[0]], `starts inside something: ${from}`); seen[st[0]] = 1; while (st.length){ const k = st.pop(), i = k % W; for (const q of [i ? k - 1 : -1, i < W - 1 ? k + 1 : -1, k - W, k + W]) if (q >= 0 && q < W*H && !seen[q] && !block[q]){ seen[q] = 1; st.push(q); } } return seen; };
const WALK = [1198.25, -874.95], seen = flood(WALK), on = ({ c, ax }, u, v) => cell(c[0] + ax[0]*u - ax[1]*v, c[1] + ax[1]*u + ax[0]*v);
for (const C of REED_COURTS) for (const u of [-11, -3, 3, 11]) assert.ok(seen[on(C, u, 1)], `court ${C.n} can be reached at u ${u}`);
assert.ok(seen[cell(1152, -874.95)] && seen[cell(1254, -874.95)], 'the walkway is open at both ends'); assert.ok(seen[cell(1188.07, -900)], 'the way between courts 1 and 2 is open');
assert.ok(seen[cell(REED_BLEACHERS.s1 + .75, -896)], 'you can walk along the bleachers');
// with the gates shut, no court can be reached: the fences have no other holes (and no court leaks into the next)
{ const shut = wall.slice(); for (const f of REED_FENCES) for (const g of f.gates || []) for (let s = g - GATE_W/2 - .5; s < g + GATE_W/2 + .5; s += D) for (let k = -4; k <= 4; k++) shut[cell(s, f.a[1] + k*D)] = 1;
  const out = flood(WALK, shut); for (const C of REED_COURTS.slice(1)) assert.ok(!out[on(C, 3, 1)], `court ${C.n} is fenced in`); }
for (const C of REED_COURTS){ assert.ok(wall[on(C, 0, 0)] && wall[on(C, 0, 5)] && !wall[on(C, 1, 0)], `net ${C.n} blocks`); assert.ok(seen[cell(...C.gate)], `gate ${C.n} is open`); }
// nothing solid within a court's running room but its net
for (const { c, ax, n } of REED_COURTS) for (const [s, t, r] of solids){ const u = (s - c[0])*ax[0] + (t - c[1])*ax[1], v = -(s - c[0])*ax[1] + (t - c[1])*ax[0]; assert.ok(Math.abs(u) < .01 || Math.abs(u) > 11.885 + 6 || Math.abs(v) > 5.485 + 2, `court ${n}: something in the way at ${s}, ${t}`); }
assert.equal(reedBenches().length, 12);
console.log(`Reed Park courts OK: 6 courts, ${solids.length} solids, ${REED_LIGHTS.length} light poles`);
