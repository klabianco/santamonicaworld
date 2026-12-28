/* The six tennis courts of Christine Emerson Reed Park (Wilshire and Lincoln, Santa Monica). Pure data first (no three.js), so the game and
   the tests can read it; buildReedTennis draws it.
   Measured from the USGS laser scan CA_LosAngeles_1_B23 (17 points per m2) in the game's street metres [s, t]:
   - each court by fitting its painted lines to the brightness of the scan: good to about 10 cm, square to the street grid within half a degree;
   - the fence lines and their top and middle rails, the 48 floodlight heads, the bleacher rows, the clipped hedges, the benches, and the height
     of each court (court 1 lies 44 cm below court 2, with a narrow way between their two fences).
   Colors are from a 2026 satellite photo: blue courts, green surrounds, white lines, tan walkway.
   (Guesses: where the gates are, the fences' dark green, which fences have windscreens and how tall, the number plates, the shape of the benches,
   the bleachers' planks, the lights at the south edge under the trees, the fence behind court 1.)
   Frame: c = the middle of the net; ax = the unit vector of +u (along the court); +v is [-ax[1], ax[0]], to the right looking along +u.
   gate = the middle of its 2 m opening; bench = the middle of the bench nearest the net. */
export const REED_COURTS = [
  { n: 1, c: [1176.2, -896.85], ax: [0, 1], gate: [1183.6, -876.45], bench: [1166.1, -898.9] },
  { n: 2, c: [1198.25, -896.85], ax: [0, 1], gate: [1198.25, -876.45], bench: [1189.85, -898.9] },
  { n: 3, c: [1216.65, -896.85], ax: [0, 1], gate: [1216.65, -876.45], bench: [1208.25, -898.9] },
  { n: 4, c: [1235.15, -896.8], ax: [0, 1], gate: [1235.15, -876.45], bench: [1226.75, -898.9] },
  { n: 5, c: [1181.25, -862.55], ax: [1, 0], gate: [1181.25, -873.5], bench: [1178.6, -872.7] },
  { n: 6, c: [1222.25, -862.5], ax: [1, 0], gate: [1222.25, -873.5], bench: [1219.6, -872.7] },
];
export const REED_AREA = [1158, -920.2, 1246.6, -851];   // courts, bleachers and hedges: [s0, t0, s1, t1]
export const REED_LIFT = .055;   // how far the paint lies above landH, so the park's lawn (.04) never shows through
// the paved floor inside each court's fences: [s0, t0, s1, t1]
export const REED_FLOORS = [[1165.3, -917.2, 1187.1, -876.45], [1189.05, -917.2, 1207.45, -876.45], [1207.45, -917.2, 1225.95, -876.45], [1225.95, -917.2, 1244.1, -876.45],
  [1160.6, -873.5, 1201.85, -851.4], [1201.85, -873.5, 1243.05, -851.4]];
const cl = x => x < 0 ? 0 : x > 1 ? 1 : x, sm = (a, b, v) => { const t = cl((v - a)/(b - a)); return t*t*(3 - 2*t); }, mix = (a, b, f) => a + (b - a)*f;
/* The real, level ground of the courts. The city's survey has a point every 10 by 25 m, so it tilts court 1 by 24 cm; use as h = reedLevel(s, t, h). */
export function reedLevel(s, t, h){
  if (s < 1155 || s > 1252 || t < -922.5 || t > -846.5) return h;
  const up = mix(38.91, 39.35, sm(1187.3, 1188.85, s)), wk = mix(38.7, 39.2, sm(1187.3, 1194, s)), lo = mix(39.05, 39.25, sm(1201.3, 1202.4, s));
  const L = t < -874.9 ? mix(up, wk, sm(-876.4, -875.7, t)) : mix(wk, lo, sm(-874.25, -873.55, t));
  const west = mix(sm(1157, 1164, s), sm(1155, 1160, s), sm(-876.4, -873.5, t));
  return mix(h, L, west*(1 - sm(1246.6, 1252, s))*sm(-922.5, -917.6, t)*(1 - sm(-851, -846.5, t))); }
// paved or built on here: no grass blades or lawn (pad = this much round it too)
export const reedPaved = (s, t, pad = .3) => s > 1158 - pad && s < 1246.6 + pad && t > -920.2 - pad && t < -851.2 + pad && !(t > -873.4 && (s < 1160.6 - pad || s > 1243.2 + pad));
/* Fences: from, to, top above the court, middle rail, windscreen up to, which way the court is (to find the ground), gates' places along it. */
export const REED_FENCES = [
  { a: [1165.3, -876.45], b: [1187.1, -876.45], H: 4.4, mid: 2.3, ws: 2.3, in: [0, -1], gates: [1183.6] },
  { a: [1189.05, -876.45], b: [1244.1, -876.45], H: 4.4, mid: 2.3, ws: 2.3, in: [0, -1], gates: [1198.25, 1216.65, 1235.15] },
  { a: [1165.3, -917.2], b: [1187.1, -917.2], H: 4.3, mid: 2.3, ws: 2.3, in: [0, 1] },
  { a: [1189.05, -917.2], b: [1244.1, -917.2], H: 4.2, mid: 2.3, ws: 2.3, in: [0, 1] },
  { a: [1165.3, -917.2], b: [1165.3, -914.2], H: 4.4, mid: 2.4, ws: 0, in: [1, 0] }, { a: [1165.3, -880.2], b: [1165.3, -876.45], H: 4.4, mid: 2.4, ws: 0, in: [1, 0] },   // (open to the bleachers between these two)
  { a: [1187.1, -917.2], b: [1187.1, -876.45], H: 3.5, mid: 1.9, ws: 0, in: [-1, 0], wing: 4.3 }, { a: [1189.05, -917.2], b: [1189.05, -876.45], H: 3.65, mid: 1.95, ws: 0, in: [1, 0], wing: 4.3 },
  { a: [1207.45, -917.2], b: [1207.45, -876.45], H: 3.45, mid: 1.75, ws: 0, in: [1, 0], wing: 4.3 }, { a: [1225.95, -917.2], b: [1225.95, -876.45], H: 3.6, mid: 1.8, ws: 0, in: [1, 0], wing: 4.3 },
  { a: [1244.1, -917.2], b: [1244.1, -876.45], H: 3.05, mid: 1.8, ws: 0, in: [-1, 0], wing: 4.3 },
  { a: [1160.6, -873.5], b: [1201.85, -873.5], H: 3.7, mid: 2.1, ws: 0, in: [0, 1], gates: [1181.25] }, { a: [1201.85, -873.5], b: [1243.05, -873.5], H: 3.7, mid: 2.1, ws: 0, in: [0, 1], gates: [1222.25] },
  { a: [1160.6, -873.5], b: [1160.6, -851.4], H: 4.05, mid: 2.3, ws: 2.3, in: [1, 0] }, { a: [1201.85, -873.5], b: [1201.85, -851.4], H: 3.6, mid: 1.9, ws: 1.9, in: [1, 0] },
  { a: [1243.05, -873.5], b: [1243.05, -851.4], H: 4.1, mid: 2.3, ws: 2.3, in: [-1, 0] }, { a: [1160.6, -851.4], b: [1243.05, -851.4], H: 4.2, mid: 2.1, ws: 0, in: [0, -1] } ];
export const GATE_W = 2;
/* Floodlights: a pole on the fence line and the heads it carries [ds, dt, height above the court]. */
const UPT = [-909.05, -900.88, -892.78, -884.42], LOW5 = [1168.8, 1177.15, 1185.55, 1193.6], LOW6 = [1210.1, 1218.2, 1226.4, 1234.6];
export const REED_LIGHTS = [
  ...[[1165.3, [1.7]], [1187.1, [-1.55]], [1189.05, [1.7]], [1207.45, [-1.6, 2.25]], [1225.95, [-1.55, 2.25]]].flatMap(([s, d]) => UPT.map(t => ({ at: [s, t], heads: d.map(x => [x, 0, 7.7]) }))),
  { at: [1244.25, -908.05], heads: [[-1.15, 0, 7.65], [1.15, 0, 7.6]] }, { at: [1244.25, -901.15], heads: [[-1.15, 0, 7.6]] }, { at: [1244.25, -891.8], heads: [[-1.15, 0, 7.6]] }, { at: [1244.25, -885.4], heads: [[-1.15, 0, 7.65], [1.1, 0, 7.5]] },
  ...LOW5.concat(LOW6).map((s, i) => ({ at: [s, -873.5], heads: [[0, 1.55, 7.6], ...(i === 0 || i === 3 || i === 7 ? [[0, -.8, 6.3]] : [])] })),   // (three also carry a lower head over the walkway)
  ...[1168.8, 1176.75, 1184.7, 1192.75, 1210.6, 1219.6, 1225.8, 1233.65].map(s => ({ at: [s, -851.4], heads: [[0, -1.35, 7.55]] })) ];   // (the first two are under trees in the scan: guessed from the spacing)
export const REED_BLEACHERS = { s0: 1159.1, s1: 1164, t0: -916.4, t1: -882.4, rows: 6, rise: .46, run: .8 };   // (six rows, 38.75 at the foot to 41.5 at the top)
const HEDGES = [[1244.45, -913.6, 1246.3, -876.9, 3.05], [1190.6, -920, 1236.4, -917.55, 3.3]];
export const reedBenches = () => REED_COURTS.flatMap(({ n, c, bench: [s, t] }) => n < 5 ? [[s, t, 0, 1], [s, 2*c[1] - t, 0, 1]] : [[s, t, 1, 0], [2*c[0] - s, t, 1, 0]]);   // [s, t, along s, along t]
export function reedSolids(){   // everything you can't walk through: [s, t, radius]
  const out = [], line = (a, b, r, d, skip = []) => { const L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.ceil(L/d)); for (let i = 0; i <= n; i++){ const s = mix(a[0], b[0], i/n), t = mix(a[1], b[1], i/n); if (!skip.some(g => Math.abs(s - g) < GATE_W/2 + .1)) out.push([s, t, r]); } };
  for (const f of REED_FENCES) line(f.a, f.b, .15, .5, f.gates);
  for (const { c, ax } of REED_COURTS) line([c[0] + ax[1]*6.4, c[1] + ax[0]*6.4], [c[0] - ax[1]*6.4, c[1] - ax[0]*6.4], .12, .4);   // the nets
  for (const [s, t, as, at] of reedBenches()) line([s - as*.7, t - at*.7], [s + as*.7, t + at*.7], .24, .45);
  { const B = REED_BLEACHERS; line([B.s1 - .3, B.t0 + .3], [B.s1 - .3, B.t1 - .3], .3, .7); line([B.s0 + .3, B.t0 + .3], [B.s0 + .3, B.t1 - .3], .3, .7); for (const t of [B.t0 + .3, B.t1 - .3]) line([B.s0 + .3, t], [B.s1 - .3, t], .3, .7); }
  for (const [s0, t0, s1, t1] of HEDGES) s1 - s0 < t1 - t0 ? line([(s0 + s1)/2 + .15, t0 + .6], [(s0 + s1)/2 + .15, t1 - .6], .7, 1) : line([s0 + .6, (t0 + t1)/2 - .2], [s1 - .6, (t0 + t1)/2 - .2], .9, 1.1);
  return out; }

/* ---------- drawing ---------- */
// a line of half-width h at distance d, always smooth: sharp up close, and fading (never flickering) when it is thinner than a pixel
const GLSL = `float rLine(float d, float h, float w){ return clamp((h - d)/w + .5, 0., 1.)*min(1., 2.*h/w + .25*step(w, 2.*h)); }
float rHash(vec2 p){ p = fract(p*vec2(.1031, .1030)); p += dot(p, p.yx + 33.33); return fract((p.x + p.y)*p.x); }
float rNoise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3. - 2.*f); return mix(mix(rHash(i), rHash(i + vec2(1., 0.)), f.x), mix(rHash(i + vec2(0., 1.)), rHash(i + 1.), f.x), f.y); }
`;
export function* buildReedTennis({ THREE, canvasTex, landH, addSolid, addSeatST, SKYCLOCK, P3, grp }){
  const night = { value: 0 }, G = (s, t) => landH(s, t) + REED_LIFT, dark = [.10, .17, .135], col = hex => { const c = new THREE.Color(hex); return [c.r, c.g, c.b]; };
  // floodlit after dark without any real lights: every material adds its own color times the light that falls there
  const lit = (m, key, { attr = '', vert = '', head = '', color = '', glow = '.45' }) => { m.onBeforeCompile = sh => { sh.uniforms.uReedN = night;
      sh.vertexShader = sh.vertexShader.replace('#include <common>', `#include <common>\nattribute vec3 aQ; varying vec3 vQ; ${attr}`).replace('#include <begin_vertex>', `#include <begin_vertex>\nvQ = aQ; ${vert}`);
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>\nuniform float uReedN; varying vec3 vQ;\n${GLSL}${head}`).replace('#include <color_fragment>', `#include <color_fragment>\n${color}`)
        .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>\ntotalEmissiveRadiance += diffuseColor.rgb*vec3(1.06, .965, .86)*uReedN*(${glow});`); };
    m.customProgramCacheKey = () => 'reed-' + key; m.userData.reed = key; return m; };
  const meshes = [], buf = () => ({ p: [], n: [], c: [], q: [] }), make = (B, mat, cast) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(B.p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(B.n, 3));
    if (B.c.length) g.setAttribute('color', new THREE.Float32BufferAttribute(B.c, 3)); if (B.q.length) g.setAttribute('aQ', new THREE.Float32BufferAttribute(B.q, 3)); if (B.uv) g.setAttribute('uv', new THREE.Float32BufferAttribute(B.uv, 2));
    const m = new THREE.Mesh(g, mat); m.castShadow = cast; m.receiveShadow = true; m.userData.noBatch = true; meshes.push(m); grp.add(m); return m; };
  const quad = (B, P, c, q) => { const [a, b, d, e] = P, ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = e[0] - a[0], vy = e[1] - a[1], vz = e[2] - a[2]; let nx = uy*vz - uz*vy, ny = uz*vx - ux*vz, nz = ux*vy - uy*vx; const L = Math.hypot(nx, ny, nz) || 1; nx /= L; ny /= L; nz /= L;
    for (const i of [0, 1, 2, 0, 2, 3]){ B.p.push(...P[i]); B.n.push(nx, ny, nz); if (c) B.c.push(...c); B.q.push(...(q ? q[i] : [0, 0, 0])); } };
  // ---- the floors: acrylic courts and concrete walks, following the ground every metre or so ----
  const flat = (B, [s0, t0, s1, t1], step, q) => { const ns = Math.ceil((s1 - s0)/step), nt = Math.ceil((t1 - t0)/2); for (let i = 0; i < ns; i++) for (let j = 0; j < nt; j++){ const a = mix(s0, s1, i/ns), b = mix(s0, s1, (i + 1)/ns), c = mix(t0, t1, j/nt), d = mix(t0, t1, (j + 1)/nt), V = [[a, c], [a, d], [b, d], [b, c]];
    quad(B, V.map(([s, t]) => P3(s, t, G(s, t))), null, V.map(([s, t]) => q(s, t))); } };
  { const B = buf(); REED_FLOORS.forEach((F, i) => { const { c, ax } = REED_COURTS[i]; flat(B, F, 2, (s, t) => [(s - c[0])*ax[0] + (t - c[1])*ax[1], -(s - c[0])*ax[1] + (t - c[1])*ax[0], i]); });
    const m = new THREE.MeshStandardMaterial({ roughness: .86, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 });
    make(B, lit(m, 'court', { color: `{ vec2 a = abs(vQ.xy), w = max(fwidth(vQ.xy), vec2(1e-4)); vec2 id = vQ.xy + vQ.z*37.; float far = smoothstep(.02, .12, max(w.x, w.y));
  float inU = clamp((11.885 - a.x)/w.x + .5, 0., 1.), inV = clamp((5.485 - a.y)/w.y + .5, 0., 1.);
  float ln = inU*rLine(abs(a.y - 5.46), .025, w.y); ln = max(ln, inU*rLine(abs(a.y - 4.09), .025, w.y)); ln = max(ln, inV*rLine(abs(a.x - 11.835), .05, w.x));
  ln = max(ln, clamp((4.115 - a.y)/w.y + .5, 0., 1.)*rLine(abs(a.x - 6.375), .025, w.x)); ln = max(ln, step(a.x, 6.4)*rLine(a.y, .025, w.y)); ln = max(ln, step(11.68, a.x)*inU*rLine(a.y, .025, w.y));
  float big = rNoise(id*.33), mid = rNoise(id*1.7 + 9.), fine = mix(rNoise(id*46.) - .5, 0., far);
  vec3 c = mix(vec3(.122, .262, .160), vec3(.054, .155, .352), inU*inV);
  c *= .94 + .08*big + .05*mid + .16*fine;
  float feet = exp(-pow((a.x - 12.05)/.62, 2.) - pow(a.y/2.3, 2.))*(.55 + .6*mid) + .3*exp(-pow((a.x - 6.6)/.9, 2.) - pow(a.y/2.6, 2.))*mid;   // (where everybody stands: scuffed paler)
  c = mix(c, vec3(.27, .33, .36), .26*clamp(feet, 0., 1.));
  float scuff = smoothstep(.86, .93, rNoise(id*vec2(2.6, 9.) + 4.))*(1. - far)*smoothstep(3., 0., abs(a.x - 10.6)); c *= 1. - .16*scuff;
  c = mix(c, vec3(.80, .81, .79)*(.95 + .05*mid), ln*(.95 - .22*feet)); diffuseColor.rgb = c; }`,
      glow: `reedPool(vQ.xy)`, head: `float reedPool(vec2 q){ float k = 0.; for (int i = 0; i < 4; i++){ float u = q.x + 12.3 - 8.2*float(i); for (int j = 0; j < 2; j++){ float v = q.y + (j == 0 ? -8.4 : 8.4), x = 52./(52. + u*u + v*v); k += x*x; } } return .20 + .80*k*sqrt(k); }\n` }), false); }
  yield;
  { const B = buf(), Q = (s, t) => [s, t, 0]; flat(B, [1155, -876.45, 1248, -873.5], .8, Q); flat(B, [1187.1, -918.4, 1189.05, -876.45], .33, Q); flat(B, [1158.6, -917.2, 1165.3, -880.2], 1, Q); flat(B, [1164.25, -880.2, 1165.3, -876.45], .6, Q);
    const m = new THREE.MeshStandardMaterial({ roughness: .92, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 });
    make(B, lit(m, 'walk', { color: `{ vec2 w = max(fwidth(vQ.xy), vec2(1e-4)), j = abs(fract(vQ.xy/1.5) - .5)*1.5; j = .75 - j; float far = smoothstep(.03, .15, max(w.x, w.y)); float g = max(rLine(j.x, .006, w.x), rLine(j.y, .006, w.y));
  diffuseColor.rgb = vec3(.52, .435, .33)*(.90 + .12*rNoise(vQ.xy*.6) + .06*rNoise(vQ.xy*4.) + .10*mix(rNoise(vQ.xy*60.) - .5, 0., far))*(.96 + .06*rHash(floor(vQ.xy/1.5)))*(1. - .4*g); }`, glow: '.30' }), false); }
  yield;
  // ---- everything solid, in one mesh: pipes, windscreens, posts, benches, bleachers, hedges ----
  const S = buf(), N = buf(), W = buf(), lens = buf(), halo = [];
  const box = (s0, s1, t0, t1, y0, y1, c) => { const A = P3(s0, t0, y0), Z = P3(s1, t1, y1), [x0, , z0] = A, [x1, , z1] = Z, v = (x, y, z) => [x, y, z];
    quad(S, [v(x0, y1, z0), v(x0, y1, z1), v(x1, y1, z1), v(x1, y1, z0)], c); quad(S, [v(x0, y0, z1), v(x1, y0, z1), v(x1, y1, z1), v(x0, y1, z1)], c); quad(S, [v(x1, y0, z0), v(x0, y0, z0), v(x0, y1, z0), v(x1, y1, z0)], c);
    quad(S, [v(x1, y0, z1), v(x1, y0, z0), v(x1, y1, z0), v(x1, y1, z1)], c); quad(S, [v(x0, y0, z0), v(x0, y0, z1), v(x0, y1, z1), v(x0, y1, z0)], c); };
  const V = new THREE.Vector3(), A3 = new THREE.Vector3(), B3 = new THREE.Vector3();
  const tube = (a, b, r, c, n = 6, r2 = r) => { V.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]).normalize(); A3.set(Math.abs(V.y) > .9 ? 1 : 0, Math.abs(V.y) > .9 ? 0 : 1, 0).cross(V).normalize(); B3.crossVectors(V, A3);
    const ring = k => { const h = k/n*Math.PI*2, x = Math.cos(h), y = Math.sin(h); return [A3.x*x + B3.x*y, A3.y*x + B3.y*y, A3.z*x + B3.z*y]; };
    for (let k = 0; k < n; k++){ const p = ring(k), q = ring(k + 1), P = [[a, p, r], [a, q, r], [b, q, r2], [b, p, r2]]; for (const i of [0, 1, 2, 0, 2, 3]){ const [o, d, R] = P[i]; S.p.push(o[0] + d[0]*R, o[1] + d[1]*R, o[2] + d[2]*R); S.n.push(...d); S.c.push(...c); S.q.push(0, 0, 0); } } };
  const wires = (P, L, cell, hw, c, diag, x0 = 0) => { const q = L.map(([x, y]) => diag ? [(x + x0 + y)/cell, (x + x0 - y)/cell, hw] : [(x + x0)/cell, y/cell, hw]); quad(W, P, c, q); };
  const pipe = dark, screen = col(0x1f5a3c), screenB = col(0x1b5036), hem = col(0x17442f), conc = col(0xb9b1a2);
  for (const f of REED_FENCES){ const [a0, b0] = f.a, L = Math.hypot(f.b[0] - a0, f.b[1] - b0), ds = (f.b[0] - a0)/L, dt = (f.b[1] - b0)/L, gates = (f.gates || []).map(g => (g - a0)*ds), hw = GATE_W/2;
    const at = u => [a0 + ds*u, b0 + dt*u], yb = u => { const [s, t] = at(u); return G(s + f.in[0]*.8, t + f.in[1]*.8); }, pt = (u, h, o = 0) => { const [s, t] = at(u); return P3(s + f.in[0]*o, t + f.in[1]*o, yb(u) + h); };
    // posts: at the ends, each side of a gate, and about every 3 m between
    const cuts = [0, ...gates.flatMap(g => [g - hw, g + hw]), L], us = []; for (let i = 0; i < cuts.length - 1; i++){ const u0 = cuts[i], u1 = cuts[i + 1], isGate = i % 2 === 1, n = isGate ? 1 : Math.max(1, Math.round((u1 - u0)/3.05)); for (let k = 0; k < n; k++) us.push([mix(u0, u1, k/n), mix(u0, u1, (k + 1)/n), isGate]); }
    const top = u => f.wing && (u < 3.05 || u > L - 3.05) ? f.wing : f.H, ends = new Set(cuts);
    us.forEach(([u0, u1, isGate], i) => { const um = (u0 + u1)/2, H = top(um), lo = isGate ? 2.2 : .04, big = ends.has(u0) ? .045 : .03, Hp = i ? Math.max(H, top((us[i - 1][0] + us[i - 1][1])/2)) : H;
      const foot = pt(u0, -.25), head = pt(u0, Hp + .04); tube(foot, head, big, pipe, 6); if (i === us.length - 1) tube(pt(u1, -.25), pt(u1, H + .04), .045, pipe, 6);
      tube(pt(u0, H), pt(u1, H), .024, pipe, 5); if (isGate) tube(pt(u0, 2.2), pt(u1, 2.2), .028, pipe, 5); else { tube(pt(u0, f.mid), pt(u1, f.mid), .021, pipe, 5); tube(pt(u0, .06), pt(u1, .06), .012, pipe, 4); }
      wires([pt(u0, lo), pt(u1, lo), pt(u1, H), pt(u0, H)], [[u0, lo], [u1, lo], [u1, H], [u0, H]], .0778, .052, pipe, true);
      if (f.ws && !isGate){ const n = 6, h1 = f.ws - .05, sag = [0, .5, .85, 1, .85, .5, 0], c = i % 2 ? screen : screenB;   // the windscreen, laced on: it bellies out a little and dips between ties
        for (let k = 0; k < n; k++){ const p = mix(u0, u1, k/n), q = mix(u0, u1, (k + 1)/n), o = j => .05 + .035*sag[j], d = j => (j % 3 ? .03 : 0); for (const [ya, yb2, cc] of [[.12, h1 - .07, c], [h1 - .07, h1, hem], [.06, .12, hem]]) quad(N, [pt(p, ya, o(k)), pt(q, ya, o(k + 1)), pt(q, yb2 - (yb2 === h1 ? d(k + 1) : 0), o(k + 1)), pt(p, yb2 - (yb2 === h1 ? d(k) : 0), o(k))], cc); } }
      if (!isGate){ const [s, t] = at(um), l = (u1 - u0)/2, y = yb(um); box(s - (ds ? l : .1), s + (ds ? l : .1), t - (dt ? l : .1), t + (dt ? l : .1), y - .5, y + .07, conc); } });   // a concrete curb under it
    for (const g of gates) for (const k of [-1, 1]){ const h = g + k*hw, leaf = (o, y) => { const [s, t] = at(h - k*.03 + k*o*.10); return P3(s + f.in[0]*o, t + f.in[1]*o, yb(h) + y); }, w = hw - .06;   // the two leaves, standing open into the court
      for (const [o0, y0, o1, y1] of [[.05, .1, .05, 2.1], [w, .1, w, 2.1], [.05, .1, w, .1], [.05, 2.1, w, 2.1], [.05, 1.1, w, 1.1]]) tube(leaf(o0, y0), leaf(o1, y1), .02, pipe, 5);
      wires([leaf(.05, .1), leaf(w, .1), leaf(w, 2.1), leaf(.05, 2.1)], [[0, .1], [w, .1], [w, 2.1], [0, 2.1]], .0778, .052, pipe, true); } }
  yield;
  // ---- the nets: black mesh under a white band, 1.07 m at the posts down to .914 m at the strap ----
  const white = col(0xf3f3ee), netC = [.012, .014, .014], postC = col(0x1d3b2c);
  for (const { c, ax } of REED_COURTS){ const g = G(c[0], c[1]), at = (v, h, o = 0) => P3(c[0] - ax[1]*v + ax[0]*o, c[1] + ax[0]*v + ax[1]*o, g + h), W2 = 6.4, top = v => .914 + (1.07 - .914)*Math.pow(Math.abs(v)/W2, 1.25), n = 16;
    for (let i = 0; i < n; i++){ const a = mix(-W2, W2, i/n), b = mix(-W2, W2, (i + 1)/n), ha = top(a), hb = top(b); wires([at(a, .03), at(b, .03), at(b, hb - .02), at(a, ha - .02)], [[a, .03], [b, .03], [b, hb - .02], [a, ha - .02]], .046, .075, netC, false, 10);
      for (const o of [-.012, .012]) quad(S, [at(a, ha - .06, o), at(b, hb - .06, o), at(b, hb, o), at(a, ha, o)], white); quad(S, [at(a, ha, -.012), at(b, hb, -.012), at(b, hb, .012), at(a, ha, .012)], white); }
    for (const o of [-.016, .016]) quad(S, [at(-.025, 0, o), at(.025, 0, o), at(.025, .915, o), at(-.025, .915, o)], white);
    for (const k of [-1, 1]){ tube(at(k*W2, -.1), at(k*W2, 1.1), .045, postC, 8); tube(at(k*W2, 1.1), at(k*W2, 1.125), .052, postC, 8, .02); tube(at(k*W2, .72, -.045), at(k*W2, .72, -.12), .028, col(0x9a9d9c), 6); quad(S, [at(k*W2 - .03, .05, .02), at(k*W2 - .1*k - .03, .05, .02), at(k*W2 - .1*k - .03, 1.05, .02), at(k*W2 - .03, 1.05, .02)], white); } }
  yield;
  // ---- floodlights: slim poles on the fence lines, an arm out over the court, a shoebox head tipped toward the net ----
  const steel = col(0x59615c), house = col(0x2b302e);
  for (const { at: [s, t], heads } of REED_LIGHTS){ const inn = heads[0], g = G(s + inn[0]*.6, t + inn[1]*.6), H = Math.max(...heads.map(h => h[2])); tube(P3(s, t, g - .2), P3(s, t, g + H), .075, steel, 8, .05);
    for (const [ds, dt, h] of heads){ const y = g + h - .1, S1 = s + ds, T1 = t + dt; tube(P3(s, t, y), P3(S1, T1, y), .03, steel, 5); const a = ds ? .42 : .3, b = ds ? .3 : .42; box(S1 - a, S1 + a, T1 - b, T1 + b, y - .07, y + .1, house);
      quad(lens, [P3(S1 - a + .05, T1 - b + .05, y - .075), P3(S1 + a - .05, T1 - b + .05, y - .075), P3(S1 + a - .05, T1 + b - .05, y - .075), P3(S1 - a + .05, T1 + b - .05, y - .075)]); halo.push(...P3(S1, T1, y - .12)); } }
  // ---- benches: a plank seat and back on steel legs ----
  const plank = col(0x8a6a48), plank2 = col(0x7c5e40), alu = col(0xb4b9ba);
  for (const [s, t, as, at] of reedBenches()){ const g = G(s, t), B = (u0, u1, o0, o1, y0, y1, c) => { const f = as ? [0, 1] : [1, 0], a = [s + as*u0 - f[0]*o1, t + at*u0 - f[1]*o1], b = [s + as*u1 - f[0]*o0, t + at*u1 - f[1]*o0]; box(Math.min(a[0], b[0]), Math.max(a[0], b[0]), Math.min(a[1], b[1]), Math.max(a[1], b[1]), g + y0, g + y1, c); };   // (o: how far back from the seat's middle)
    for (let k = 0; k < 3; k++) B(-.92, .92, -.2 + k*.14, -.08 + k*.14, .42, .46, k % 2 ? plank2 : plank); for (const k of [0, 1]) B(-.92, .92, .25, .285, .58 + k*.16, .71 + k*.16, k ? plank2 : plank); for (const u of [-.7, .7]){ B(u - .025, u + .025, -.18, -.13, 0, .42, steel); B(u - .025, u + .025, .2, .25, 0, .86, steel); B(u - .025, u + .025, -.18, .25, .38, .42, steel); }
    addSeatST(s, t, g + .46, as ? 0 : 1, as ? 1 : 0, 1.6, as, at); }
  // ---- the bleachers along court 1: six concrete steps with a plank along each ----
  { const B = REED_BLEACHERS, g = G(B.s1 + .7, (B.t0 + B.t1)/2), step = col(0xbab4a8), side = col(0xa9a397);
    for (let k = 0; k < B.rows; k++){ const s1 = B.s1 - k*B.run, y = g + (k + 1)*B.rise; box(k === B.rows - 1 ? B.s0 : s1 - B.run, s1, B.t0, B.t1, g - .6, y - .05, k % 2 ? side : step); for (let t = B.t0 + .12; t < B.t1 - .5; t += 4.22){ const e = Math.min(B.t1 - .12, t + 4.16); box(s1 - .36, s1 - .06, t, e, y - .05, y, alu); } }
    addSeatST(B.s1 - .2, (B.t0 + B.t1)/2, g + B.rise, 1, 0, B.t1 - B.t0 - 1.4, 0, 1); const h = g + B.rows*B.rise;   // (sit on the front row to watch)
    for (let t = B.t0 + .05; t <= B.t1; t += (B.t1 - B.t0 - .1)/14) tube(P3(B.s0 + .05, t, h - .1), P3(B.s0 + .05, t, h + 1.05), .022, pipe, 5); for (const y of [.55, 1.05]) tube(P3(B.s0 + .05, B.t0, h + y), P3(B.s0 + .05, B.t1, h + y), .022, pipe, 5); }
  yield;
  // ---- the clipped hedges: flat tops, leafy sides ----
  { let sd = 5; const R = () => (sd = (sd*16807) % 2147483647)/2147483647, leaf = [0x33592b, 0x3d6833, 0x2b4d26, 0x47743a, 0x3a6230].map(col), jit = new Map();
    for (const [s0, t0, s1, t1, H] of HEDGES){ jit.clear(); const J = (s, t, y) => { const k = `${s.toFixed(2)},${t.toFixed(2)},${y.toFixed(2)}`; let v = jit.get(k); if (!v) jit.set(k, v = P3(s + (R() - .5)*.2, t + (R() - .5)*.2, G(s, t) - .1 + y + (y > .1 ? (R() - .5)*.16 : 0))); return v; }, C = .42;
      const face = (a, b, n, m, f) => { for (let i = 0; i < n; i++) for (let j = 0; j < m; j++){ const p = f(i/n, j/m), q = f((i + 1)/n, j/m), r = f((i + 1)/n, (j + 1)/m), o = f(i/n, (j + 1)/m); quad(S, [J(...p), J(...q), J(...r), J(...o)], leaf[(R()*5) | 0]); } }, ns = Math.ceil((s1 - s0)/C), nt = Math.ceil((t1 - t0)/C), nh = Math.ceil(H/C);
      face(0, 0, ns, nt, (u, v) => [mix(s0, s1, u), mix(t1, t0, v), H]); for (const [t, k] of [[t0, 1], [t1, 0]]) face(0, 0, ns, nh, (u, v) => [k ? mix(s1, s0, u) : mix(s0, s1, u), t, v*H]); yield; for (const [s, k] of [[s0, 0], [s1, 1]]) face(0, 0, nt, nh, (u, v) => [s, k ? mix(t1, t0, u) : mix(t0, t1, u), v*H]); yield; } }
  const solid = lit(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .78, side: THREE.DoubleSide }), 'solid', { glow: '.42' }); make(S, solid, true);
  // the windscreens are open mesh, so about a quarter of the sun comes through: one in four dots is left out of their shadow, and the soft edges blend it (GUESS: how open the weave is)
  { const dm = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, side: THREE.DoubleSide }); dm.onBeforeCompile = sh => { sh.fragmentShader = sh.fragmentShader.replace('void main() {', 'void main() { if (mod(floor(gl_FragCoord.x), 2.) + mod(floor(gl_FragCoord.y), 2.) < .5) discard;'); }; dm.customProgramCacheKey = () => 'reed-screen';
    make(N, solid, true).customDepthMaterial = dm; }
  yield;
  // chain link and nets: real wires up close, a fine veil from far away
  make(W, lit(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .6, side: THREE.DoubleSide, transparent: true, depthWrite: false, forceSinglePass: true }), 'wire', { glow: '.6',
    color: `{ vec2 w = max(fwidth(vQ.xy), vec2(1e-4)), d = .5 - abs(fract(vQ.xy) - .5); vec2 l = mix(clamp((vQ.z - d)/w + .5, 0., 1.), vec2(2.*vQ.z), smoothstep(.3, .8, w)); diffuseColor.a = 1. - (1. - l.x)*(1. - l.y); }` }), false);
  // court numbers: a plate over each gate, read from both sides
  { const B = buf(); B.uv = []; const tex = canvasTex(384, 256, (x, w, h) => { for (let i = 0; i < 6; i++){ const X = i % 3*128, Y = (i/3 | 0)*128; x.fillStyle = '#f4f4ef'; x.fillRect(X, Y, 128, 128); x.fillStyle = '#1f5a3c'; x.fillRect(X + 7, Y + 7, 114, 114); x.fillStyle = '#f4f4ef'; x.textAlign = 'center'; x.font = '700 18px "Avenir Next",Arial,sans-serif'; x.fillText('COURT', X + 64, Y + 30); x.font = '800 86px "Avenir Next",Arial,sans-serif'; x.fillText(String(i + 1), X + 64, Y + 108); } }, false, true);
    for (const { n, gate: [s, t] } of REED_COURTS){ const g = G(s, t + (n < 5 ? -.8 : .8)), u = (n - 1) % 3/3, v = 1 - ((n - 1)/3 | 0)/2 - .5; for (const k of [-1, 1]) { const y0 = g + 2.32, y1 = g + 3.02, o = t + k*.06; quad(B, [P3(s - k*.35, o, y0), P3(s + k*.35, o, y0), P3(s + k*.35, o, y1), P3(s - k*.35, o, y1)]); for (const [a, b] of [[0, 0], [1, 0], [1, 1], [0, 0], [1, 1], [0, 1]]) B.uv.push(u + a/3, v + b/2); } }
    make(B, lit(new THREE.MeshStandardMaterial({ map: tex, roughness: .6 }), 'sign', { glow: '.55' }), false); }
  // the lamps, and a soft glow round each one after dark
  const lamp = new THREE.MeshBasicMaterial({ color: 0xd8dadb, side: THREE.DoubleSide, toneMapped: false }), day = new THREE.Color(0xa9aeae), eve = new THREE.Color(1.5, 1.44, 1.28); lens.q = []; make(lens, lamp, false);
  const pg = new THREE.BufferGeometry(); pg.setAttribute('position', new THREE.Float32BufferAttribute(halo, 3)); const gt = canvasTex(64, 64, (x, w, h) => { const r = x.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, 'rgba(255,250,232,1)'); r.addColorStop(.12, 'rgba(255,247,222,.62)'); r.addColorStop(.4, 'rgba(255,240,205,.13)'); r.addColorStop(1, 'rgba(255,236,196,0)'); x.fillStyle = r; x.fillRect(0, 0, w, h); }, false);
  const pts = new THREE.Points(pg, new THREE.PointsMaterial({ map: gt, size: 3.4, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0, fog: false })); pts.visible = false; pts.userData.noBatch = true; grp.add(pts);
  // follow the hour (checked by whichever of these is drawn first)
  let last = -1; const tick = () => { const n = SKYCLOCK.night ?? 0; if (n === last) return; last = n; night.value = n; lamp.color.copy(day).lerp(eve, n); pts.visible = n > .03; pts.material.opacity = n*.85; }; for (const m of meshes) m.onBeforeRender = tick; tick();
  for (const [s, t, r] of reedSolids()) addSolid(s, t, r);
}
