// San Francisco Fisherman's Wharf & Pier 39 — Lazy ES Module extracted from index.html
let THREE, std, canvasTex, labelTex, bakeByMat, mergeGeometries, mulberry, clamp, lerp, TAU, addSeat, leanTree, oceanWorld, SIGNAL, SF, SFW, SF_CRUISE, SF_BUSKERS, SF_HYDE_FENCE, sfInPoly, sfWheelStep, buildSeaLion;
let registerPlant;
function bindApi(api) {
  registerPlant = api.registerPlant;
  ({ THREE, std, canvasTex, labelTex, bakeByMat, mergeGeometries, mulberry, clamp, lerp, TAU, addSeat, leanTree, oceanWorld, SIGNAL, SF, SFW, SF_CRUISE, SF_BUSKERS, SF_HYDE_FENCE, sfInPoly, sfWheelStep, buildSeaLion } = api);
}
export function buildWharf(D, api) { bindApi(api); sfReality(D); api.sfGrid(D); buildSF(D); }

function sfGalleries(D, g, W3){ const L = SF.LAND, zD = L + 3.7, decks = [], free = (x, y) => { const i = Math.floor(x - SF.x0), j = Math.floor(SF.y0 + SF.H - y); return i >= 0 && j >= 0 && i < SF.W && j < SF.H && SF.walk[j*SF.W + i] && !SF.bid[j*SF.W + i]; };
  for (const B of D.b){ if (B.gone || B.carousel || B.t === 'ship' || !(B.cx > 400 && B.cx < 515 && B.cy > 88 && B.cy < 340)) continue; const n = B.p.length/2; let A2 = 0;
    for (let i = 0; i < n; i++){ const j = (i + 1) % n; A2 += B.p[i*2]*B.p[j*2 + 1] - B.p[j*2]*B.p[i*2 + 1]; }
    for (let i = 0; i < n; i++){ const j = (i + 1) % n, ax = B.p[i*2], ay = B.p[i*2 + 1], bx = B.p[j*2], by = B.p[j*2 + 1], len = Math.hypot(bx - ax, by - ay); if (len < 7) continue;
      const ux = (bx - ax)/len, uy = (by - ay)/len, nx = A2 > 0 ? uy : -uy, ny = A2 > 0 ? -ux : ux; let ok = 0, all = 0;
      for (let u = 1.5; u < len - 1.4; u += 1.5){ all++; if ([1.2, 2.6, 6].every(v => free(ax + ux*u + nx*v, ay + uy*u + ny*v))) ok++; }
      if (!all || ok/all < .85) continue; const x0 = ax + ux*.6, y0 = ay + uy*.6, Ld = len - 1.2, st = Ld >= 14 ? 6.5 : 0, d = { x0, y0, ux, uy, nx, ny, L: Ld, d: 2.4, st, z: zD };
      const cs = [[x0, y0], [x0 + ux*Ld, y0 + uy*Ld], [x0 + nx*2.4, y0 + ny*2.4], [x0 + ux*Ld + nx*2.4, y0 + uy*Ld + ny*2.4]]; d.bx0 = Math.min(...cs.map(c => c[0])); d.bx1 = Math.max(...cs.map(c => c[0])); d.by0 = Math.min(...cs.map(c => c[1])); d.by1 = Math.max(...cs.map(c => c[1])); decks.push(d); } }
  SF.decks = decks; if (!decks.length) return;
  const plank = [], wood = [], rail = [], P = (d, u, v, z) => W3(d.x0 + d.ux*u + d.nx*v, d.y0 + d.uy*u + d.ny*v, z);
  const bx = (arr, d, u0, u1, v0, v1, z, h) => { const q = new THREE.BoxGeometry(u1 - u0, h, v1 - v0); q.rotateY(Math.atan2(d.uy, d.ux)); const [wx, , wz] = P(d, (u0 + u1)/2, (v0 + v1)/2, 0); q.translate(wx, z + h/2, wz); arr.push(q); };
  for (const d of decks){ bx(plank, d, d.st, d.L, 0, d.d, d.z - .22, .22);   // (the gallery floor)
    for (let u = Math.max(d.st, .15); u <= d.L - .1; u += 3) bx(wood, d, u - .12, u + .12, d.d - .3, d.d - .06, L, d.z - L);   // (its posts)
    bx(wood, d, d.L - .24, d.L, d.d - .3, d.d - .06, L, d.z - L);
    bx(rail, d, d.st, d.L, d.d - .1, d.d, d.z + .95, .1); bx(rail, d, d.st, d.L, d.d - .08, d.d - .02, d.z + .45, .06);   // (the railing)
    for (let u = d.st + 1.5; u < d.L; u += 1.5) bx(rail, d, u - .04, u + .04, d.d - .09, d.d - .01, d.z, .97);
    if (d.st){ const nS = Math.ceil((d.z - L)/.18); for (let k = 0; k < nS; k++){ const u0 = d.st*k/nS, u1 = d.st*(k + 1)/nS; bx(plank, d, u0, u1, .3, d.d, L, (d.z - L)*(k + 1)/nS); }   // (the stairs up, along the front)
      bx(rail, d, d.st - .1, d.st, .3, d.d, d.z, 1.05); } }
  const mk = (arr, m) => { const me = new THREE.Mesh(mergeGeometries(arr.map(q => q.index ? q.toNonIndexed() : q)), m); me.castShadow = me.receiveShadow = true; g.add(me); };
  mk(plank, std(0x8b7b67, .9)); mk(wood, std(0x6f6253, .9)); mk(rail, std(0xe9e2d0, .7)); }
function buildSF(D){ const g = new THREE.Group(), L = SF.LAND, W3 = (x, y, h) => [SF.X + x, h, SF.Z - y];
  const shapeOf = f => { const sh = new THREE.Shape(); for (let i = 0; i < f.length; i += 2) sh[i ? 'lineTo' : 'moveTo'](f[i], f[i + 1]); return sh; };
  const flatGeo = (f, h) => { const q = new THREE.ShapeGeometry(shapeOf(f)); q.rotateX(-Math.PI/2); q.translate(SF.X, h, SF.Z); return q; };
  const slab = (f, h0, h1) => { const q = new THREE.ExtrudeGeometry(shapeOf(f), { depth: h1 - h0, bevelEnabled: false }); q.rotateX(-Math.PI/2); q.translate(SF.X, h0, SF.Z); return q; };
  const add = (geos, mt, ro = 0, uv = false) => { if (!geos.length) return null; const m = new THREE.Mesh(mergeGeometries(geos.map(q => { q = q.index ? q.toNonIndexed() : q; for (const a of Object.keys(q.attributes)) if (a !== 'position' && a !== 'normal' && !(uv && a === 'uv')) q.deleteAttribute(a); return q; })), mt); m.renderOrder = ro; m.receiveShadow = true; g.add(m); return m; };
  const off = n => { const m = std(n, .9); m.polygonOffset = true; m.polygonOffsetFactor = -1; m.polygonOffsetUnits = -2; return m; };
  // the ground: the land a little above the water, sand at Aquatic Park, wood piers, the sea-lion floats down low, the docks, and the bay floor
  add([slab(D.land, -6, L)], std(0xaeaaa2, .95));   // (gray concrete sidewalks, as in Street View)
  { const f = new THREE.Mesh(new THREE.PlaneGeometry(4000, 3000), std(0x2f5d62, 1)); f.rotation.x = -Math.PI/2; f.position.set(SF.X - 50, -6.2, SF.Z + 50); g.add(f); }
  { const wtr = new THREE.Mesh(new THREE.PlaneGeometry(16000, 12000), new THREE.MeshStandardMaterial({ color: 0x3f6f86, roughness: .25, metalness: .2, transparent: true, opacity: .85 })); wtr.rotation.x = -Math.PI/2; wtr.position.set(SF.X - 2000, -.06, SF.Z - 2000); g.add(wtr); }   // (the bay, out to the Golden Gate: gray-green, the way it usually looks)
  add(D.beach.map(f => flatGeo(f, L + .02)), off(0xe6d3a3));
  add(D.piers.filter(P => P.k !== 'float').map(P => P.o ? slab(P.p, L - 1.2, L) : flatGeo(P.p, L + .03)), sfPlankMat(), 0, true);
  add(D.piers.filter(P => P.k === 'float').map(P => slab(P.p, -.3, .35)), std(0x7d7468, .9));
  { const geos = []; for (const d of D.docks) for (let i = 0; i + 3 < d.l.length; i += 2){ const ax = d.l[i], ay = d.l[i + 1], bx2 = d.l[i + 2], by = d.l[i + 3], len = Math.hypot(bx2 - ax, by - ay); if (len < .2) continue;
      const q = new THREE.BoxGeometry(len, .3, Math.max(1.2, d.w)); q.applyMatrix4(new THREE.Matrix4().makeRotationY(Math.atan2(by - ay, bx2 - ax)).setPosition(SF.X + (ax + bx2)/2, L - .15, SF.Z - (ay + by)/2)); geos.push(q); } add(geos, std(0x9a8c78, .9)); }
  // streets and plazas: asphalt with the cable car and streetcar rails in it
  { const geos = []; for (const r of D.rd){ const w = r.k === 'pedestrian' ? 0 : (D.widths?.[r.n] || Math.max(5, r.w + 2)); if (!w) continue; for (let i = 0; i + 3 < r.l.length; i += 2){ const ax = r.l[i], ay = r.l[i + 1], bx2 = r.l[i + 2], by = r.l[i + 3], len = Math.hypot(bx2 - ax, by - ay); if (len < .2) continue;
      const q = new THREE.PlaneGeometry(len + w*.5, w); q.rotateX(-Math.PI/2); q.applyMatrix4(new THREE.Matrix4().makeRotationY(Math.atan2(by - ay, bx2 - ax)).setPosition(SF.X + (ax + bx2)/2, L + .04, SF.Z - (ay + by)/2)); geos.push(q); } } add(geos, off(0x3e4147), 1); }
  add(D.ped.map(f => flatGeo(f, L + .05)), off(0xb9a48a), 2);
  { const geos = []; for (const r of D.ra){ const ga = r.k === 'cable_car' ? 1.067 : 1.435; for (let i = 0; i + 3 < r.l.length; i += 2){ const ax = r.l[i], ay = r.l[i + 1], bx2 = r.l[i + 2], by = r.l[i + 3], len = Math.hypot(bx2 - ax, by - ay); if (len < .2) continue;
      for (const sd of r.k === 'cable_car' ? [-ga/2, 0, ga/2] : [-ga/2, ga/2]){ const q = new THREE.BoxGeometry(len, .05, sd === 0 ? .05 : .08); q.translate(0, 0, sd); q.applyMatrix4(new THREE.Matrix4().makeRotationY(-Math.atan2(-(by - ay), bx2 - ax)).setPosition(SF.X + (ax + bx2)/2, L + .07, SF.Z - (ay + by)/2)); geos.push(q); } } } add(geos, std(0x9ea3a8, .3, .8), 3); }
  for (const [x, y] of D.tt){ const t = new THREE.Mesh(new THREE.CylinderGeometry(4.5, 4.5, .1, 28), std(0x6d5a48, .8)); t.position.set(...W3(x, y, L + .06)); g.add(t); if (Math.abs(x + 485.3) < 1) SF.tt = t; }
  // buildings, by kind: Pier 39's weathered wood, ships, the old brick factories (Ghirardelli, the Cannery, the Argonaut) and pale stucco, with windows
  { const winTex = canvasTex(64, 64, (x, w, h) => { x.fillStyle = '#ffffff'; x.fillRect(0, 0, w, h); x.fillStyle = '#3d4b57'; x.fillRect(18, 14, 28, 34); x.fillStyle = '#d8d2c6'; x.fillRect(16, 48, 32, 4); });
    winTex.wrapS = winTex.wrapT = THREE.RepeatWrapping; winTex.repeat.set(1/3.2, 1/3.5);
    const walls = new Map(), roofs = [], COL = { wood: 0x9a8470, ship: 0x3d4650, brick: 0xa0503d, a: 0xece6d8, b: 0xdfd3bc, c: 0xf2e8cc, d: 0xcfd8db, e: 0xe7cdb8, f: 0xd9e2cf, wharfa: 0xf1ece0, wharfb: 0xe9dfc8, wharfc: 0xdfe6e4 };
    const shopTex = canvasTex(64, 256, (x, w, h) => { x.fillStyle = '#ffffff'; x.fillRect(0, 0, w, h); const g0 = h - h*3.6/8; x.fillStyle = '#2f3d47'; x.fillRect(3, g0 + 10, w - 6, h - g0 - 10); x.fillStyle = '#56707f'; x.fillRect(6, g0 + 14, w - 12, h - g0 - 30); x.fillStyle = '#d9d4c8'; x.fillRect(w/2 - 1, g0 + 14, 2, h - g0 - 14); x.fillStyle = '#8f8a80'; x.fillRect(0, g0, w, 10);   // (a whole 8 m wall, ground up: a storefront 3.6 m tall, a trim band, then the upper floor's windows)
      x.fillStyle = '#3d4b57'; x.fillRect(16, h*.22, 32, h*.2); x.fillStyle = '#cfc9bc'; x.fillRect(14, h*.42, 36, 4); }, true); shopTex.wrapT = THREE.ClampToEdgeWrapping; shopTex.repeat.set(1/4.2, 1/8);
    const mkP39 = paint => canvasTex(128, 256, (x, w, h) => { const R2 = mulberry(39); for (let i = 0; i < w; i += 8){ const v = R2(); x.fillStyle = paint ? `rgb(${158 + v*10 | 0},${172 + v*10 | 0},${184 + v*8 | 0})` : `rgb(${116 + v*26 | 0},${108 + v*22 | 0},${98 + v*18 | 0})`; x.fillRect(i, 0, 8, h); x.fillStyle = paint ? 'rgba(60,72,84,.35)' : 'rgba(40,30,22,.45)'; x.fillRect(i, 0, 1, h); } if (paint){ x.fillStyle = '#f4f4f0'; x.fillRect(0, 0, 4, h); x.fillRect(w - 4, 0, 4, h); x.fillRect(0, 0, w, 5); }   // (Pier 39: weathered board siding, a shop window below, the balcony rail and windows of the upper level; a wall is 8 m, ground up)
      const g0 = h - h*3.4/8; x.fillStyle = '#e9e2d0'; x.fillRect(14, g0 + 12, w - 28, h - g0 - 12); x.fillStyle = '#34444d'; x.fillRect(18, g0 + 16, w - 36, h - g0 - 16); x.fillStyle = '#e9e2d0'; x.fillRect(w/2 - 2, g0 + 16, 4, h - g0 - 16);
      x.fillStyle = '#4a3f36'; x.fillRect(0, g0 - 4, w, 10);   // (the floor line: the galleries in front are built, see sfGalleries)
      x.fillStyle = '#e9e2d0'; x.fillRect(30, h*.14, 68, h*.22); x.fillStyle = '#3a4a54'; x.fillRect(34, h*.15, 60, h*.2); x.fillStyle = '#e9e2d0'; x.fillRect(62, h*.15, 4, h*.2); }, true), p39Tex = mkP39(false), p39Paint = mkP39(true); for (const t of [p39Tex, p39Paint]){ t.wrapT = THREE.ClampToEdgeWrapping; t.repeat.set(1/6, 1/8); }
    const gables = [];
    for (const B of D.b){ if (B.gone || B.carousel) continue; const n = B.p.length/2, cx = B.p.reduce((a, v, i) => i % 2 ? a : a + v, 0)/n, cy = B.p.reduce((a, v, i) => i % 2 ? a + v : a, 0)/n; B.cx = cx; B.cy = cy;
      const k = B.t === 'ship' ? 'ship' : (cx > 330 && cx < 620 && cy > 0) ? (cy < 80 ? 'paint' : 'wood') : /Ghirardelli|Cannery|Argonaut|Haslett|Del Monte/i.test(B.n) || (cx < -560 && cy < -230) ? 'brick' : (cy > -80 && cx > -340 && cx < 330 && B.hh < 13) ? 'wharf' + 'abc'[Math.abs(Math.round(cx*7 + cy*13)) % 3] : 'abcdef'[Math.abs(Math.round(cx*7 + cy*13)) % 6];   // (the low restaurants and shops along the Wharf: glass storefronts under a sign band, painted stucco above)
      const base = B.t === 'ship' ? 0 : L, top = base + B.hh, arr = walls.get(k) || walls.set(k, { pos: [], uv: [] }).get(k);
      for (let i = 0; i < n; i++){ const ax = B.p[i*2], ay = B.p[i*2 + 1], bx2 = B.p[((i + 1) % n)*2], by = B.p[((i + 1) % n)*2 + 1], len = Math.hypot(bx2 - ax, by - ay); if (len < .05) continue;
        const [x0, , z0] = W3(ax, ay, 0), [x1, , z1] = W3(bx2, by, 0), u0 = 0, u1 = len; arr.pos.push(x0, base, z0, x1, base, z1, x1, top, z1, x0, base, z0, x1, top, z1, x0, top, z0); arr.uv.push(u0, 0, u1, 0, u1, B.hh, u0, 0, u1, B.hh, u0, B.hh); }
      const rq = new THREE.ShapeGeometry(shapeOf(B.p)); rq.rotateX(-Math.PI/2); rq.translate(SF.X, top, SF.Z); roofs.push(rq);
      if ((k === 'wood' || k === 'paint') && n >= 4){ let best = null; for (let d = 0; d < 180; d += 3){ const a = d*Math.PI/180, ux = Math.cos(a), uy = Math.sin(a); let u0 = 1e9, u1 = -1e9, v0 = 1e9, v1 = -1e9; for (let i = 0; i < n; i++){ const px = B.p[i*2] - cx, py = B.p[i*2 + 1] - cy, u = px*ux + py*uy, v = -px*uy + py*ux; u0 = Math.min(u0, u); u1 = Math.max(u1, u); v0 = Math.min(v0, v); v1 = Math.max(v1, v); }   // (a pitched roof over each of Pier 39's wooden buildings: the smallest box round the footprint, ridge along its length)
          const A = (u1 - u0)*(v1 - v0); if (!best || A < best.A) best = { A, ux, uy, u0, u1, v0, v1 }; }
        const { ux, uy, u0, u1, v0, v1 } = best.u1 - best.u0 >= best.v1 - best.v0 ? best : { ...best, ux: -best.uy, uy: best.ux, u0: best.v0, u1: best.v1, v0: -best.u1, v1: -best.u0 };
        if (best.A > 30 && best.A < 3000){ const P2 = (u, v) => [cx + u*ux - v*uy, cy + u*uy + v*ux], rise = Math.min(3.2, (v1 - v0)*.35), vm = (v0 + v1)/2, o = .4;
          const c = [P2(u0 - o, v0 - o), P2(u1 + o, v0 - o), P2(u1 + o, v1 + o), P2(u0 - o, v1 + o), P2(u0 - o, vm), P2(u1 + o, vm)], V = c.map(([x, y], i) => W3(x, y, top + (i > 3 ? rise : -.1)));
          for (const [a, b2, c2] of [[0, 1, 5], [0, 5, 4], [2, 3, 4], [2, 4, 5], [0, 4, 3], [1, 2, 5]]) gables.push(...V[a], ...V[b2], ...V[c2]); } } }
    if (gables.length){ const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(gables, 3)); geo.computeVertexNormals(); g.add(new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: 0x545b61, roughness: .95, side: THREE.DoubleSide }))); }   // (Pier 39's roofs: slate-gray shingles, from Google's 3D view)
    for (const [k, arr] of walls){ const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(arr.pos, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(arr.uv, 2)); geo.computeVertexNormals();
      const m = new THREE.MeshStandardMaterial({ color: k === 'wood' || k === 'paint' ? 0xffffff : COL[k], map: k === 'ship' ? null : k.startsWith('wharf') ? shopTex : k === 'wood' ? p39Tex : k === 'paint' ? p39Paint : winTex, roughness: .85, side: THREE.DoubleSide }); g.add(new THREE.Mesh(geo, m)); }
    add(roofs, std(0x8f8a82, .95)); }
  sfGalleries(D, g, W3);
  // the Fisherman's Wharf sign at Jefferson & Taylor (from Street View): a ship's wheel about 3 m across on a thick rope-wrapped post on a round concrete base;
  // a dark rim with a pale outer ring and eight turned wooden handles, a cream face lettered FISHERMANS WHARF / OF SAN FRANCISCO in dark red, and an orange crab in the middle
  { const C = W3(0, 0, 0), sg = new THREE.Group(); sg.position.set(C[0], L, C[2]); g.add(sg);
    const base = new THREE.Mesh(new THREE.CylinderGeometry(1.05, 1.15, .9, 24), std(0xb9b3a8, .9)); base.position.y = .45; sg.add(base);
    const ropeT = canvasTex(64, 64, (x, w, h) => { x.fillStyle = '#c9b48d'; x.fillRect(0, 0, w, h); x.strokeStyle = '#8f7a55'; x.lineWidth = 5; for (let i = -h; i < w + h; i += 12){ x.beginPath(); x.moveTo(i, 0); x.lineTo(i + h*.55, h); x.stroke(); } }); ropeT.repeat.set(3, 9);
    const post = new THREE.Mesh(new THREE.CylinderGeometry(.34, .38, 5.2, 16), new THREE.MeshStandardMaterial({ map: ropeT, roughness: .95 })); post.position.y = .9 + 2.6; sg.add(post);
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(.42, .42, .18, 16), std(0x3b2f27, .6)); cap.position.y = 6.15; sg.add(cap);
    const wheel = new THREE.Group(); wheel.position.y = 7.3; sg.add(wheel); const wood = std(0x4a3426, .6), dark = std(0x23302f, .5);
    wheel.add(new THREE.Mesh(new THREE.TorusGeometry(1.55, .13, 10, 48), dark)); const ring = new THREE.Mesh(new THREE.TorusGeometry(1.4, .045, 6, 48), std(0xdfe3e2, .4, .3)); wheel.add(ring);
    for (let k = 0; k < 8; k++){ const a = k/8*TAU + TAU/16, sp = new THREE.Mesh(new THREE.CylinderGeometry(.06, .09, .75, 8), wood); sp.position.set(Math.cos(a)*1.95, Math.sin(a)*1.95, 0); sp.rotation.z = a - Math.PI/2; wheel.add(sp);
      const kn = new THREE.Mesh(new THREE.SphereGeometry(.1, 8, 6), wood); kn.position.set(Math.cos(a)*2.34, Math.sin(a)*2.34, 0); wheel.add(kn); }
    const tex = canvasTex(512, 512, (x, w, h) => { const c = w/2; x.fillStyle = '#f6edd3'; x.beginPath(); x.arc(c, c, 254, 0, TAU); x.fill(); x.strokeStyle = '#2f3b3a'; x.lineWidth = 10; x.beginPath(); x.arc(c, c, 248, 0, TAU); x.stroke();
      x.strokeStyle = '#7a2a1e'; x.lineWidth = 5; x.beginPath(); x.arc(c, c, 118, 0, TAU); x.stroke(); x.fillStyle = '#efe4c8'; x.beginPath(); x.arc(c, c, 115, 0, TAU); x.fill();
      x.fillStyle = '#7a2a1e'; x.font = '900 62px Georgia, serif'; x.textAlign = 'center'; x.textBaseline = 'middle';
      const arc = (txt, r, a0, a1, up) => { const n = txt.length; for (let i = 0; i < n; i++){ const a = a0 + (a1 - a0)*(i + .5)/n; x.save(); x.translate(c + Math.cos(a)*r, c + Math.sin(a)*r); x.rotate(up ? a + Math.PI/2 : a - Math.PI/2); x.fillText(txt[i], 0, 0); x.restore(); } };
      arc('FISHERMANS WHARF', 182, Math.PI*1.08, Math.PI*1.92, true); arc('OF SAN FRANCISCO', 182, Math.PI*.9, Math.PI*.1, false);
      x.fillStyle = '#e8743b'; x.beginPath(); x.ellipse(c, c + 8, 58, 38, 0, 0, TAU); x.fill(); x.strokeStyle = '#e8743b'; x.lineWidth = 7; x.lineCap = 'round';
      for (const sd of [-1, 1]){ for (let l = 0; l < 4; l++){ x.beginPath(); x.moveTo(c + sd*44, c + 8 + l*9 - 6); x.quadraticCurveTo(c + sd*(72 + l*4), c + 2 + l*12, c + sd*(84 + l*3), c + 30 + l*12); x.stroke(); }
        x.beginPath(); x.moveTo(c + sd*30, c - 20); x.quadraticCurveTo(c + sd*52, c - 62, c + sd*62, c - 52); x.stroke(); x.beginPath(); x.ellipse(c + sd*66, c - 60, 14, 10, sd*.5, 0, TAU); x.fill(); }
      x.fillStyle = '#c4532a'; for (let k = 0; k < 14; k++){ x.beginPath(); x.arc(c - 40 + (k*37 % 80), c - 10 + (k*23 % 34), 3, 0, TAU); x.fill(); } }, false);
    for (const ry of [0, Math.PI]){ const m = new THREE.Mesh(new THREE.CircleGeometry(1.47, 48), new THREE.MeshBasicMaterial({ map: tex })); m.rotation.y = ry; m.translateZ(.08); wheel.add(m); }
    const back = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 1.5, .14, 48), dark); back.rotation.x = Math.PI/2; wheel.add(back);
    sg.rotation.y = -.75; }   // (it faces up Taylor and along Jefferson, at the corner)
  const big = (txt, x, y, h, w, bg, fg, ry = 0) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, w*.18), new THREE.MeshBasicMaterial({ map: labelTex(txt, bg, fg, 1024, 184, 110), side: THREE.DoubleSide })); m.position.set(...W3(x, y, L + h)); m.rotation.y = ry; g.add(m); };
  big('PIER 39', 436.7, 33, 7.5, 9, '#0d47a1', '#ffffff'); big('MUSÉE MÉCANIQUE', -6, 92, 6, 8, '#8e1b1b', '#fdd835'); big('BOUDIN', 74.6, 16, 7, 6, '#f5f0e1', '#8d1c1c'); big('AQUARIUM OF THE BAY', 564.2, 44, 6, 9, '#00838f', '#ffffff');
  big('IN-N-OUT BURGER', -241.3, -70, 5, 7, '#ffffff', '#d32f2f'); big('GHIRARDELLI', -636, -262, 22, 22, 'rgba(0,0,0,0)', '#ffffff'); big('THE CANNERY', -322.3, -125, 6, 8, '#5d4037', '#fdd835'); big('USS PAMPANITO', -59.3, 170, 6, 7, '#263238', '#ffffff');
  { const roofSign = (txt, x, y, h, w, fg, bg, ry) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, w*.2), new THREE.MeshBasicMaterial({ map: labelTex(txt, bg, fg, 1024, 205, 120), side: THREE.DoubleSide, transparent: true })); m.position.set(...W3(x, y, L + h)); m.rotation.y = ry; g.add(m);
      const fr = new THREE.Mesh(new THREE.BoxGeometry(w, .08, .08), std(0x555b60, .5, .5)); fr.position.set(...W3(x, y, L + h - w*.1 - .3)); fr.rotation.y = ry; g.add(fr); for (const sx of [-.42, 0, .42]){ const p = new THREE.Mesh(new THREE.BoxGeometry(.08, w*.2 + 1.2, .08), std(0x555b60, .5, .5)); p.position.set(...W3(x + Math.cos(ry)*sx*w, y - Math.sin(ry)*sx*w, L + h - .2)); g.add(p); } };
    roofSign("9  FISHERMAN'S GROTTO", -49, 58, 13.5, 11, '#f2c230', 'rgba(20,40,80,.92)', 0); }   // (the classic rooftop sign at Taylor and the wharf: No. 9 is the old fish-stall number. Alioto's No. 8 sign came down with the building in Jan 2026 and is in storage)
  big('ALCATRAZ FERRY · PIER 33', 1000, -140, 6, 10, '#1b5e20', '#ffffff', -Math.PI/2); big('CRAB STATION', -24.3, 4, 3.4, 5, '#c62828', '#ffffff');
  // a cable car waiting on the Hyde & Beach turntable: red and cream, POWELL & HYDE on the roof sign
  { const cc = new THREE.Group(), body = new THREE.Mesh(new THREE.BoxGeometry(8.4, 1.6, 2.4), std(0xb71c1c, .5)); body.position.y = 1.3; cc.add(body); const top = new THREE.Mesh(new THREE.BoxGeometry(8.6, 1.4, 2.5), std(0xf3e5c0, .5)); top.position.y = 2.8; cc.add(top);
    const roof = new THREE.Mesh(new THREE.BoxGeometry(8.8, .25, 2.7), std(0x3e2723, .6)); roof.position.y = 3.6; cc.add(roof); const sg = new THREE.Mesh(new THREE.PlaneGeometry(3, .5), new THREE.MeshBasicMaterial({ map: labelTex('POWELL & HYDE', '#111111', '#ffffff', 512, 86, 56), side: THREE.DoubleSide })); sg.position.set(0, 4, 0); cc.add(sg);
    for (const z of [-1.25, 1.25]) for (const x of [-3.5, -1.2, 1.2, 3.5]){ const p = new THREE.Mesh(new THREE.BoxGeometry(.08, 1.4, .08), std(0x3e2723, .6)); p.position.set(x, 2.8, z); cc.add(p); }
    cc.position.set(...W3(-485.3, -142.9, L + .1)); g.add(cc); SF.car = cc; }
  // sea lions on the K-Dock floats off Pier 39
  { const R = mulberry(39), slG = new THREE.CapsuleGeometry(.32, 1.2, 4, 8), slM = std(0x6d4c41, .5), floats = D.piers.filter(P => P.k === 'float' && P.p[0] > 330 && P.p[1] > 220), list = [];
    for (const P of floats){ const cx = P.p.reduce((a, v, i) => i % 2 ? a : a + v, 0)/(P.p.length/2), cy = P.p.reduce((a, v, i) => i % 2 ? a + v : a, 0)/(P.p.length/2); for (let k = 0; k < 2 + (R()*3|0); k++) list.push([cx + (R() - .5)*3, cy + (R() - .5)*5, R()*TAU]); }
    const proto = [buildSeaLion(true), buildSeaLion(false)], herd = new THREE.Group(); list.forEach(([x, y, a], i) => { const sl = proto[i % 3 ? 1 : 0].clone(); sl.position.set(...W3(x, y, .36)); sl.rotation.y = a; sl.scale.setScalar(.9 + R()*.35); herd.add(sl); }); g.add(bakeByMat(herd)); void slG; void slM; }   // (California sea lions, some propped up on their flippers, most flopped flat)
  // the sidewalk crab stands at Jefferson & Taylor: big steel cauldrons steaming over burners, a counter with the day's crab on ice (positions: by the mapped stands, a guess)
  { const pots = [[-21, -28.5], [-24.5, 9.5], [-18, -24], [-28, 5.5]], steel = std(0xb8bcbf, .3, .8), steamM = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .28, depthWrite: false }); SF.steam = [];
    for (const [x, y] of pots){ const p = new THREE.Mesh(new THREE.CylinderGeometry(.55, .5, .8, 18, 1, true), steel); p.position.set(...W3(x, y, L + 1.25)); g.add(p); const st = new THREE.Mesh(new THREE.CylinderGeometry(.5, .5, .85, 10), std(0x2f3438, .6)); st.position.set(...W3(x, y, L + .42)); g.add(st);
      for (let k = 0; k < 3; k++){ const puff = new THREE.Mesh(new THREE.SphereGeometry(.35, 8, 6), steamM.clone()); puff.position.set(...W3(x, y, L + 1.8 + k*.5)); puff.userData = { y0: L + 1.7, k }; g.add(puff); SF.steam.push(puff); } }
    for (const [x, y] of [[-23, -26], [-26.5, 7.5]]){ const c = new THREE.Mesh(new THREE.BoxGeometry(2.6, 1, .9), std(0xe8e4da, .6)); c.position.set(...W3(x, y, L + .5)); g.add(c); const ice = new THREE.Mesh(new THREE.BoxGeometry(2.4, .12, .7), std(0xf4f8fa, .3)); ice.position.set(...W3(x, y, L + 1.06)); g.add(ice);
      for (let k = 0; k < 6; k++){ const cr = new THREE.Mesh(new THREE.SphereGeometry(.16, 8, 5), std(0xd9532c, .5)); cr.scale.set(1.3, .45, 1); cr.position.set(...W3(x - 1 + k*.4, y + (k % 2 ? .12 : -.12), L + 1.16)); g.add(cr); } } }
  // the fishing fleet in the Jefferson Street lagoon (Fish Alley, between Jones and Taylor): small crab and salmon boats moored side by side, white, blue and green hulls,
  // a wheelhouse forward and a troller's mast with outrigger poles (positions: filling the open water of the lagoon, a guess at the berths)
  if (SF.walk){ const R = mulberry(45), boats = [], ok = (x, y) => { const i = Math.floor(x - SF.x0), j = Math.floor(SF.y0 + SF.H - y); return i >= 0 && j >= 0 && i < SF.W && j < SF.H && !SF.walk[j*SF.W + i]; };
    for (let y = -14; y < 66; y += 5.2) for (let x = -320; x < -40; x += 11){ const bx = x + (R() - .5)*2, by = y + (R() - .5)*1.2; let clear = true; for (const [dx, dy] of [[-6, 0], [6, 0], [0, -2.2], [0, 2.2], [-6, -2.2], [6, 2.2], [-6, 2.2], [6, -2.2]]) if (!ok(bx + dx, by + dy)){ clear = false; break; } if (clear && R() < .55) boats.push([bx, by, R() < .5 ? 0 : Math.PI, R()]); }
    const hullCols = [0xf4f1ea, 0xf4f1ea, 0x2f5d8a, 0x2e6b4f, 0x9c2f2a, 0xe8e2d0], mk = c => { const b = new THREE.Group(), sh = new THREE.Shape(); sh.moveTo(-4.2, -1.3); sh.lineTo(2.6, -1.3); sh.quadraticCurveTo(4.6, -.9, 5, 0); sh.quadraticCurveTo(4.6, .9, 2.6, 1.3); sh.lineTo(-4.2, 1.3); sh.closePath();
        const hull = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: 1.5, bevelEnabled: false }), std(c, .6)); hull.rotation.x = -Math.PI/2; hull.position.y = -.5; b.add(hull);
        const strip = new THREE.Mesh(new THREE.BoxGeometry(9.1, .12, 2.66), std(c === 0xf4f1ea ? 0x2f5d8a : 0xf4f1ea, .6)); strip.position.set(.3, .9, 0); b.add(strip);
        const wh = new THREE.Mesh(new THREE.BoxGeometry(2.4, 1.9, 2), std(0xf2efe6, .6)); wh.position.set(1.2, 1.95, 0); b.add(wh); const win = new THREE.Mesh(new THREE.BoxGeometry(.05, .55, 1.6), std(0x2a3640, .2, .3)); win.position.set(2.42, 2.3, 0); b.add(win);
        const whr = new THREE.Mesh(new THREE.BoxGeometry(2.7, .12, 2.3), std(0x8a3b2e, .7)); whr.position.set(1.2, 2.95, 0); b.add(whr);
        const mast = new THREE.Mesh(new THREE.CylinderGeometry(.06, .08, 7, 6), std(0xdedbd2, .5)); mast.position.set(-.4, 4, 0); b.add(mast);
        for (const sd of [-1, 1]){ const pole = new THREE.Mesh(new THREE.CylinderGeometry(.04, .05, 8.5, 5), std(0xbfb8a8, .6)); pole.position.set(-.6, 4.6, sd*1.6); pole.rotation.x = sd*.95; b.add(pole); }
        return b; }, proto = hullCols.map(mk);
    const fleet = new THREE.Group(); for (const [x, y, a, r] of boats){ const b = proto[Math.floor(r*proto.length)].clone(); b.position.set(...W3(x, y, 0)); b.rotation.y = a + (r - .5)*.06; fleet.add(b); }
    g.add(bakeByMat(fleet)); SF.boats = boats.length; }
  // out in the bay: Alcatraz (with the cellhouse and lighthouse), Angel Island, and the Golden Gate Bridge, seen through the haze
  { const far = c => new THREE.MeshLambertMaterial({ color: c, emissive: new THREE.Color(c).multiplyScalar(.3), fog: false }), A = D.alc;   // (a little glow of their own: lit from behind they'd go black, but across the bay you still see their color)
    sfAlcatraz(A, g, W3, slab, far);
    const K = .6, sc = f => f.map(v => v*K);   // (past the camera's reach, so drawn 60% as far and 60% as big: they look the same size from the Wharf)
    { const P = sc(D.ang), m = P.length/2; let ax = 0, ay = 0; for (let i = 0; i < m; i++){ ax += P[i*2]/m; ay += P[i*2 + 1]/m; }   // Angel Island: a green hill in steps up to Mount Livermore (240 m, drawn at 60%), not a cliff
      for (const [k, h0, h1, c] of [[1, -2, 22, 0x6d7a52], [.8, 22, 55, 0x5d7347], [.6, 55, 88, 0x55703f], [.4, 88, 118, 0x4f6b3c], [.2, 118, 144, 0x4a6438]]) g.add(new THREE.Mesh(slab(P.map((v, i) => i % 2 ? ay + (v - ay)*k : ax + (v - ax)*k), h0, h1), far(c))); }
    const T = D.gg.towers, orange = far(0xc0362c), [a, b] = D.gg.deckEnds.map(q => q.map(v => v*K)), dx = b[0] - a[0], dy = b[1] - a[1], len = Math.hypot(dx, dy), ux = dx/len, uy = dy/len;   // the Golden Gate Bridge: two towers, the deck, the main cables
    for (const t of T){ const cx = t.center[0]*K, cy = t.center[1]*K; for (const sd of [-1, 1]){ const tw = new THREE.Mesh(new THREE.BoxGeometry(6*K, 227*K, 6*K), orange); tw.position.set(...W3(cx - uy*sd*12*K, cy + ux*sd*12*K, 113*K)); g.add(tw); } const xb = new THREE.Mesh(new THREE.BoxGeometry(4*K, 8*K, 30*K), orange); xb.position.set(...W3(cx, cy, 215*K)); xb.rotation.y = Math.atan2(dy, dx); g.add(xb); }
    const deck = new THREE.Mesh(new THREE.BoxGeometry(len, 6*K, 27*K), orange); deck.position.set(...W3((a[0] + b[0])/2, (a[1] + b[1])/2, 67*K)); deck.rotation.y = Math.atan2(dy, dx); g.add(deck);
    for (const sd of [-1, 1]){ const pts = []; const tA = T[1].center, tB = T[0].center; for (let k = -6; k <= 36; k++){ const f = k/30, x = lerp(tA[0], tB[0], f)*K - uy*sd*12*K, y = lerp(tA[1], tB[1], f)*K + ux*sd*12*K; pts.push(new THREE.Vector3(...W3(x, y, K*(f < 0 || f > 1 ? 70 + 150*Math.min(1, Math.abs(f < 0 ? -f : f - 1)*0) + (227 - 70)*(1 - Math.min(1, (f < 0 ? -f : f - 1)*5)) : 72 + 155*(2*f - 1)**2)))); }
      g.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 80, 1.5*K, 6), orange)); } }
  sfStreets(D, g, W3, add, flatGeo, off); sfPlaza(D, g, W3, add, flatGeo); sfCarousel(D, g, W3); sfWheel(g, W3); sfP39Front(g, W3); sfHydeWorks(g, W3); sfPeople(g); sfCruiseBuild(g);
  oceanWorld.add(g); SF.group = g; leanTree(g); }
function sfStreets(D, g, W3, add, flatGeo, off){ const L = SF.LAND, m4 = new THREE.Matrix4();
  add((D.parks || []).map(([, f]) => flatGeo(f, L + .045)), off(0x6f9c4c), 2);
  { const geos = []; for (const f of D.curbs || []) for (let i = 0; i + 3 < f.length; i += 2){ const ax = f[i], ay = f[i + 1], bx2 = f[i + 2], by = f[i + 3], len = Math.hypot(bx2 - ax, by - ay); if (len < .2) continue; const q = new THREE.BoxGeometry(len, .16, .3); q.applyMatrix4(new THREE.Matrix4().makeRotationY(Math.atan2(by - ay, bx2 - ax)).setPosition(SF.X + (ax + bx2)/2, L + .06, SF.Z - (ay + by)/2)); geos.push(q); } add(geos, std(0xb8b3aa, .9)); }
  { const geos = []; for (const f of D.xw || []) for (let i = 0; i + 3 < f.length; i += 2){ const ax = f[i], ay = f[i + 1], bx2 = f[i + 2], by = f[i + 3], len = Math.hypot(bx2 - ax, by - ay); if (len < .5) continue; const ux = (bx2 - ax)/len, uy = (by - ay)/len;
      for (let d = .4; d < len - .3; d += 1.2){ const q = new THREE.PlaneGeometry(.6, 3); q.rotateX(-Math.PI/2); q.applyMatrix4(new THREE.Matrix4().makeRotationY(Math.atan2(uy, ux)).setPosition(SF.X + ax + ux*d, L + .09, SF.Z - (ay + uy*d))); geos.push(q); } }
    if (geos.length){ const m = new THREE.MeshBasicMaterial({ color: 0xf2f2ee }); m.polygonOffset = true; m.polygonOffsetFactor = -6; m.polygonOffsetUnits = -12; g.add(new THREE.Mesh(mergeGeometries(geos), m)); } }
  // street trees (from the city's tree list: plane trees, figs, gums, a few palms and pines)
  { const T = D.trees || [], byK = [[], [], []]; for (const t of T) byK[t[2]]?.push(t);
    const trunkG = new THREE.CylinderGeometry(.14, .22, 1, 6), crown = [new THREE.IcosahedronGeometry(1, 0), new THREE.ConeGeometry(1.6, .7, 7), new THREE.ConeGeometry(1, 2.2, 7)], crownM = [std(0x4f7d3a, .85), std(0x3f7a35, .8), std(0x2f5d32, .85)];
    byK.forEach((list, k) => { if (!list.length) return; const tr = new THREE.InstancedMesh(trunkG, std(0x6d5a48, .9), list.length), cr = new THREE.InstancedMesh(crown[k], crownM[k], list.length);
      list.forEach(([x, y, , dbh], i) => { const h = clamp(4 + (dbh || 10)*.28, 4, 15)*(k === 1 ? 1.3 : 1), r = clamp(1.4 + (dbh || 10)*.09, 1.5, 5); const [wx, , wz] = W3(x, y, 0);
        m4.makeScale(1, h*(k === 1 ? 1 : .6), 1).setPosition(wx, L + h*(k === 1 ? .5 : .3), wz); tr.setMatrixAt(i, m4); m4.makeScale(k === 1 ? 1.4 : r, k === 1 ? 1 : r*(k === 2 ? 1.3 : .85), k === 1 ? 1.4 : r).setPosition(wx, L + (k === 1 ? h : h*.6 + r*.5), wz); cr.setMatrixAt(i, m4); });
      g.add(tr, cr); }); }
  // street furniture from OpenStreetMap: lamps, benches, bins, bus stops, stop signs, bike racks, mailboxes, fountains
  { const F = D.furn || [], by = {}; for (const f of F) (by[f[0]] || (by[f[0]] = [])).push(f);
    const inst = (list, geo, mat, y, sx = 1, sy = 1, sz = 1) => { if (!list?.length) return; const im = new THREE.InstancedMesh(geo, mat, list.length); list.forEach(([, x, yy], i) => { const [wx, , wz] = W3(x, yy, 0); m4.makeScale(sx, sy, sz).setPosition(wx, L + y, wz); im.setMatrixAt(i, m4); }); g.add(im); };
    const green = std(0x1f3a2e, .5, .3);
    inst(by.L, new THREE.CylinderGeometry(.08, .12, 4.6, 6), green, 2.3); inst(by.L, new THREE.SphereGeometry(.3, 10, 8), new THREE.MeshBasicMaterial({ color: 0xfff1c8 }), 4.8);
    inst(by.B, new THREE.BoxGeometry(1.8, .45, .55), std(0x8a6a48, .85), .45); for (const [, x, yy] of by.B || []){ const [wx, , wz] = W3(x, yy, 0); addSeat(wx, wz, { rel: .5, len: 1.8, a: [1, 0] }); }   /* (you can sit on the benches) */ inst(by.W, new THREE.CylinderGeometry(.3, .3, .95, 10), green, .48); inst(by.K, new THREE.TorusGeometry(.4, .04, 5, 12, Math.PI), std(0x9e9e9e, .4, .6), .05);
    inst(by.P, new THREE.BoxGeometry(.5, 1.1, .45), std(0x1f4fa8, .5), .55); inst(by.D, new THREE.CylinderGeometry(.2, .25, 1, 8), std(0x7d8a8f, .5), .5); inst(by.X, new THREE.CylinderGeometry(.13, .15, .9, 8), std(0x5d6468, .5), .45); inst(by.T, new THREE.BoxGeometry(1.8, .75, .8), std(0x8a6a48, .85), .38);
    inst(by.I, new THREE.BoxGeometry(1.2, 1.8, .15), std(0x23395d, .5), 1.2); inst(by.G, new THREE.CylinderGeometry(.06, .08, 9, 6), std(0xdddddd, .4, .6), 4.5); inst(by.F, new THREE.CylinderGeometry(3, 3.2, .7, 20), std(0xbdb5a6, .8), .35);
    inst(by.U, new THREE.BoxGeometry(.1, 3, .1), std(0x777777, .5), 1.5); inst(by.U, new THREE.BoxGeometry(.6, .5, .05), new THREE.MeshBasicMaterial({ color: 0xc62828 }), 2.9);   // (Muni stop flags)
    inst(by.O, new THREE.CylinderGeometry(.05, .05, 2.3, 6), std(0x9e9e9e, .5), 1.15); inst(by.O, new THREE.CylinderGeometry(.38, .38, .04, 8), new THREE.MeshBasicMaterial({ color: 0xc62828 }), 2.3, 1, 1, 1);
    // traffic signals: a pole and a three-light head, sharing Santa Monica's light timing
    if (by.S?.length && SIGNAL.mats){ inst(by.S, new THREE.CylinderGeometry(.09, .11, 3.6, 8), std(0x3b3f44, .5, .3), 1.8); inst(by.S, new THREE.BoxGeometry(.36, 1, .36), std(0x2b2f33, .6), 3.2);
      ['r', 'y', 'g'].forEach((c, k) => inst(by.S, new THREE.SphereGeometry(.12, 8, 6), SIGNAL.mats['ns' + c], 3.5 - k*.3, 1.7, 1, 1.7)); } }
  // San Francisco street name blades at every corner: black letters on white, the name without "Street"
  { const named = D.rd.filter(r => r.n && !/link|pedestrian|footway|path|service/.test(r.k)), seen = new Set(), tex = {}, blade = nm => tex[nm] || (tex[nm] = new THREE.MeshBasicMaterial({ map: canvasTex(768, 150, (x, w, h) => { x.fillStyle = '#fbfbf7'; x.fillRect(0, 0, w, h); x.strokeStyle = '#111'; x.lineWidth = 6; x.strokeRect(6, 6, w - 12, h - 12); x.fillStyle = '#111'; x.textAlign = 'center'; x.textBaseline = 'middle'; let f = 100; x.font = `600 ${f}px 'Arial Narrow', Arial, sans-serif`; while (x.measureText(nm).width > w - 50 && f > 50){ f -= 4; x.font = `600 ${f}px 'Arial Narrow', Arial, sans-serif`; } x.fillText(nm, w/2, h/2 + 4); }, false) }));
    const short = n => n.replace(/ (Street|Avenue|Place|Way|Boulevard)$/, '').replace(/^The /, ''), seg = r => { const o = []; for (let i = 0; i + 3 < r.l.length; i += 2) o.push([r.l[i], r.l[i + 1], r.l[i + 2], r.l[i + 3]]); return o; }, poleG = new THREE.CylinderGeometry(.05, .05, 3.6, 6), poleM = std(0x6b6b6b, .5), bladeG = new THREE.PlaneGeometry(2, .4);
    for (let a = 0; a < named.length; a++) for (let b2 = a + 1; b2 < named.length; b2++){ const A = named[a], B = named[b2]; if (A.n === B.n) continue;
      for (const [x1, y1, x2, y2] of seg(A)) for (const [x3, y3, x4, y4] of seg(B)){ const den = (x2 - x1)*(y4 - y3) - (y2 - y1)*(x4 - x3); if (Math.abs(den) < 1e-6) continue; const u = ((x3 - x1)*(y4 - y3) - (y3 - y1)*(x4 - x3))/den, v = ((x3 - x1)*(y2 - y1) - (y3 - y1)*(x2 - x1))/den; if (u < 0 || u > 1 || v < 0 || v > 1) continue;
        const ix = x1 + u*(x2 - x1), iy = y1 + u*(y2 - y1), key = [A.n, B.n].sort().join('|') + Math.round(ix/30) + ',' + Math.round(iy/30); if (seen.has(key)) continue; seen.add(key);
        const la = Math.hypot(x2 - x1, y2 - y1), lb = Math.hypot(x4 - x3, y4 - y3), ua = [(x2 - x1)/la, (y2 - y1)/la], ub = [(x4 - x3)/lb, (y4 - y3)/lb], wa = (D.widths?.[A.n] || A.w + 2)/2 + 1.3, wb = (D.widths?.[B.n] || B.w + 2)/2 + 1.3;
        const px = ix + ua[0]*wb + ub[0]*wa, py = iy + ua[1]*wb + ub[1]*wa; if (SF.walk){ const ii = Math.floor(px - SF.x0), jj = Math.floor(SF.y0 + SF.H - py); if (ii < 0 || jj < 0 || ii >= SF.W || jj >= SF.H || !SF.walk[jj*SF.W + ii]) continue; }
        const pole = new THREE.Mesh(poleG, poleM); pole.position.set(...W3(px, py, L + 1.8)); g.add(pole);
        for (const [R, U2, y] of [[A, ua, 3.3], [B, ub, 3.75]]) for (const flip of [0, Math.PI]){ const bl = new THREE.Mesh(bladeG, blade(short(R.n))); bl.position.set(...W3(px, py, L + y)); bl.rotation.y = Math.atan2(U2[1], U2[0]) + flip; bl.translateZ(.015); g.add(bl); } } } }
  // storefronts: every named shop and restaurant in OpenStreetMap on its own building, on the side facing its street
  { const glass = new THREE.MeshStandardMaterial({ color: 0x6f8794, roughness: .04, metalness: .65, emissive: 0x2a3a44, emissiveIntensity: .35, envMapIntensity: 1.5 }), frame = std(0x3a3a3a, .5), gG = [], fG = [], aw = new Map(); SF.fronts = [];
    const LOOK = { 'In-N-Out Burger': ['#ffffff', '#d32f2f'], 'Boudin Bakery': ['#f5f0e1', '#8d1c1c'], 'Boudin Bakery & Museum': ['#f5f0e1', '#8d1c1c'], 'Ghirardelli Chocolate Experience': ['#3b1f14', '#e8c77a'], 'Hard Rock Cafe': ['#111111', '#e8b84a'], 'Bubba Gump Shrimp Co.': ['#1f4e8c', '#ffffff'], 'Starbucks': ['#00704a', '#ffffff'] };
    const PAL = [['#1f3b4d', '#ffffff'], ['#7b1f2b', '#ffffff'], ['#2e5d3a', '#ffffff'], ['#f4efe2', '#2b2b2b'], ['#0d47a1', '#ffffff'], ['#5d4037', '#fff3d6'], ['#263238', '#ffd54f']];
    const box = (arr, x, y, h, w, hh, d, ang) => { const q = new THREE.BoxGeometry(w, hh, d); q.rotateY(ang); const [wx, , wz] = W3(x, y, 0); q.translate(wx, L + h, wz); arr.push(q); };
    for (const [name, kind, sx, sy, bi, fx, fy, col] of D.shops || []){ const B = D.b[bi]; let ex = null;
      if (B){ const n = B.p.length/2; let bd = 1e9; for (let i = 0; i < n; i++){ const ax = B.p[i*2], ay = B.p[i*2 + 1], bx2 = B.p[((i + 1) % n)*2], by = B.p[((i + 1) % n)*2 + 1], len = Math.hypot(bx2 - ax, by - ay); if (len < 2.5) continue; let nx = (by - ay)/len, ny = -(bx2 - ax)/len; const mx = (ax + bx2)/2, my = (ay + by)/2; if ((mx - B.cx)*nx + (my - B.cy)*ny < 0){ nx = -nx; ny = -ny; }
          const u = clamp(((sx - ax)*(bx2 - ax) + (sy - ay)*(by - ay))/(len*len), 0, 1), d = Math.hypot(sx - (ax + u*(bx2 - ax)), sy - (ay + u*(by - ay))) + (1 - (nx*fx + ny*fy))*12; if (d < bd){ bd = d; ex = { ax, ay, bx2, by, len, nx, ny, u }; } } }
      const shopCat = { food: 'food', seafood: 'food', cafe: 'food', bar: 'food', icecream: 'food', grocery: 'food', bakery: 'bakery', candy: 'candy', chocolate: 'candy', clothes: 'clothes', jewelry: 'gift', gift: 'gift', art: 'gift', toys: 'toys', stationery: 'gift', cosmetics: 'beauty', electronics: 'tech' }[kind];
      const [bg, fg] = (col && col.length > 1 ? col : null) || LOOK[name] || PAL[Math.abs(Math.round(sx*7 + sy*13)) % PAL.length];
      let cx, cy, ang, w, nx, ny;
      if (ex){ w = Math.min(ex.len - .6, 7); const t = clamp(ex.u*ex.len, w/2 + .3, ex.len - w/2 - .3)/ex.len; cx = ex.ax + (ex.bx2 - ex.ax)*t + ex.nx*.06; cy = ex.ay + (ex.by - ex.ay)*t + ex.ny*.06; ang = Math.atan2(ex.by - ex.ay, ex.bx2 - ex.ax); nx = ex.nx; ny = ex.ny;
        if (B.hh < 3) continue; box(gG, cx, cy, 1.55, w - .1, 2.5, .05, ang); box(fG, cx, cy, .2, w, .25, .1, ang); box(fG, cx + nx*.02, cy + ny*.02, 1.2, 1.3, 2.3, .06, ang); }
      else { nx = fx; ny = fy; w = 3; cx = sx; cy = sy; ang = Math.atan2(-fx, fy); box(fG, cx, cy, .55, 3, 1.1, 1.6, ang); box(gG, cx, cy, 1.9, 3, .1, 1.6, ang); }   // (a stand of its own, like the crab stands)
      const sg = new THREE.Mesh(new THREE.PlaneGeometry(w*.9, .6), new THREE.MeshBasicMaterial({ map: labelTex(name.length > 24 ? name.slice(0, 23) + '…' : name, bg, fg, 1024, 128, name.length > 14 ? 60 : 80) })); sg.position.set(...W3(cx + nx*.08, cy + ny*.08, L + 3.05)); sg.rotation.y = Math.atan2(nx, -ny); g.add(sg);
      if (shopCat === 'food' || kind === 'bakery'){ const q = new THREE.BoxGeometry(w, .08, 1.3); q.rotateX(.28); q.translate(0, 0, .65); q.rotateY(Math.atan2(nx, -ny)); const [wx, , wz] = W3(cx + nx*.05, cy + ny*.05, 0); q.translate(wx, L + 2.55, wz); (aw.get(bg) || aw.set(bg, []).get(bg)).push(q); }
      SF.fronts.push({ name, kind, cat: shopCat, x: cx + nx*1.6, y: cy + ny*1.6 }); }
    if (gG.length) g.add(new THREE.Mesh(mergeGeometries(gG), glass)); if (fG.length) g.add(new THREE.Mesh(mergeGeometries(fG), frame)); for (const [c, geos] of aw) g.add(new THREE.Mesh(mergeGeometries(geos), std(new THREE.Color(c).getHex(), .8))); } }

// Hyde Street Pier, closed for its rebuild: a fence with a green screen across the pier, a sign, orange barriers, and a work barge with a crawler crane and stacked piles alongside (layout a guess)
function sfHydeWorks(g, W3){ const L = SF.LAND, [a, b] = SF_HYDE_FENCE, len = Math.hypot(b[0] - a[0], b[1] - a[1]), ang = Math.atan2(b[1] - a[1], b[0] - a[0]), mx = (a[0] + b[0])/2, my = (a[1] + b[1])/2;
  const part = [], steel = std(0x8d9296, .5, .6), orange = std(0xe8661c, .6), put = (geo, mt, x, y, h, ry = 0) => { const m = new THREE.Mesh(geo, mt); m.position.set(...W3(x, y, h)); m.rotation.y = ry; part.push(m); return m; };
  const screen = canvasTex(256, 64, (x, w, h) => { x.fillStyle = '#2f5d3a'; x.fillRect(0, 0, w, h); x.strokeStyle = 'rgba(255,255,255,.12)'; for (let i = 0; i < w; i += 6){ x.beginPath(); x.moveTo(i, 0); x.lineTo(i + h, h); x.stroke(); } });
  const fence = new THREE.Mesh(new THREE.PlaneGeometry(len, 2.1), new THREE.MeshStandardMaterial({ map: screen, roughness: .9, side: THREE.DoubleSide })); fence.position.set(...W3(mx, my, L + 1.05)); fence.rotation.y = ang; g.add(fence);
  for (let k = 0; k <= 5; k++){ const f = k/5; put(new THREE.CylinderGeometry(.04, .04, 2.3, 6), steel, a[0] + (b[0] - a[0])*f, a[1] + (b[1] - a[1])*f, L + 1.15); }
  const sg = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 1.4), new THREE.MeshBasicMaterial({ map: canvasTex(512, 170, (x, w, h) => { x.fillStyle = '#ffffff'; x.fillRect(0, 0, w, h); x.fillStyle = '#e8661c'; x.fillRect(0, 0, w, 36); x.fillStyle = '#ffffff'; x.font = 'bold 24px Arial, sans-serif'; x.textAlign = 'center'; x.fillText('PIER CLOSED · CONSTRUCTION', w/2, 26);
      x.fillStyle = '#1d2a33'; x.font = 'bold 30px Arial, sans-serif'; x.fillText('HYDE STREET PIER REBUILD', w/2, 80); x.font = '20px Arial, sans-serif'; x.fillText('The historic ships are at Mare Island', w/2, 115); x.fillText('and will return when the pier reopens', w/2, 142); }, false), side: THREE.DoubleSide }));
  sg.position.set(...W3(mx + .734*.5, my - .679*.5, L + 1.45)); sg.rotation.y = ang + Math.PI; g.add(sg);   // (just in front of the fence, on the shore side)
  for (let k = 0; k < 4; k++){ const f = .15 + k*.23; put(new THREE.BoxGeometry(1.1, .8, .4), orange, a[0] + (b[0] - a[0])*f + 1.3, a[1] + (b[1] - a[1])*f - 1.2, L + .4, ang); }   // (barriers in front, on the shore side)
  // out along the pier: the work barge, a crawler crane on it with its lattice boom up, and stacks of new piles
  const ux = -.734, uy = .679, nx = .679, ny = .734, at = (d, o) => [-500 + ux*d + nx*o, 99 + uy*d + ny*o];
  { const [bx, by] = at(70, 15), ry = -Math.atan2(uy, ux); put(new THREE.BoxGeometry(32, 2.2, 13), std(0x5b6064, .85), bx, by, .4, ry);
    const crane = new THREE.Group(), body = new THREE.Mesh(new THREE.BoxGeometry(5, 3, 4), std(0xf2b51c, .6)); body.position.y = 3.6; crane.add(body); const cab = new THREE.Mesh(new THREE.BoxGeometry(1.6, 1.8, 1.6), std(0x2b3238, .4)); cab.position.set(2.4, 3.9, 1.4); crane.add(cab);
    for (const sd of [-1.6, 1.6]){ const tr = new THREE.Mesh(new THREE.BoxGeometry(6.5, 1.1, 1.1), std(0x2b2b2b, .8)); tr.position.set(0, 2, sd); crane.add(tr); }
    const boom = new THREE.Group(); boom.position.set(2.2, 4.6, 0); boom.rotation.z = 1.05; crane.add(boom); const bm = std(0xf2b51c, .6);
    for (const [yy, zz] of [[.5, .5], [-.5, .5], [.5, -.5], [-.5, -.5]]){ const c = new THREE.Mesh(new THREE.BoxGeometry(32, .14, .14), bm); c.position.set(16, yy, zz); boom.add(c); }
    for (let k = 0; k < 16; k++){ const r = new THREE.Mesh(new THREE.BoxGeometry(.08, 1.4, .08), bm); r.position.set(1 + k*2, 0, (k % 2 ? .5 : -.5)); r.rotation.x = Math.PI/4; boom.add(r); }
    const cable = new THREE.Mesh(new THREE.CylinderGeometry(.02, .02, 22, 4), std(0x222222, .5)); cable.position.set(32*Math.cos(1.05) + 2.2, 4.6 + 32*Math.sin(1.05) - 11, 0); crane.add(cable);
    crane.position.set(...W3(bx, by, 1.5)); crane.rotation.y = ry + Math.PI/2; part.push(crane);
    for (let k = 0; k < 9; k++){ const [px, py] = at(62 + (k % 3)*.7, 11 - Math.floor(k/3)*.7); put(new THREE.CylinderGeometry(.32, .32, 18, 10).rotateZ(Math.PI/2), std(0x6b5a45, .9), px, py, 1.9 + Math.floor(k/3)*.62, ry); } }
  const grp = new THREE.Group(); for (const m of part) grp.add(m); g.add(bakeByMat(grp)); }
// street performers by the Pier 39 entrance (typical of the Wharf, not particular people): a silver "statue" who moves when you tip, and a bucket drummer
const SF_PATHS = [ { p: [[-160, -39], [-138, -32], [-7, -11.5], [32, -6], [136, 11], [249.5, 29], [272, 30]], o: [7.4, -7.4], n: 52 },
  { p: [[494, 30], [498, 65], [504, 85], [506, 105], [504, 125], [490, 135], [477, 150], [470, 170], [468, 185], [460, 200], [456, 215], [456, 235], [448, 248]], o: [-1.2, 1.2], n: 28 } ];   // (Jefferson's busy blocks, both sidewalks; Pier 39's main lane, measured from the map)
function sfPeople(g){ const L = SF.LAND, body = new THREE.CylinderGeometry(.22, .27, 1.05, 8); body.translate(0, .95, 0); const head = new THREE.SphereGeometry(.17, 10, 8); head.translate(0, 1.66, 0); const legs = new THREE.CylinderGeometry(.2, .16, .45, 8); legs.translate(0, .22, 0);
  const JACKET = [0x1f3b6f, 0xb71c1c, 0x2e7d4f, 0x3a3a3c, 0xf2f2ee, 0xe68a1f, 0x6d4c9e, 0x8d6e63, 0x0f7c8a], SKIN = [0xf1c9a5, 0xc99a74, 0x8d5a3b, 0xe0b48c, 0x5c3a24], R = mulberry(77), people = [], cc2 = new THREE.Color();
  for (const B of SF_BUSKERS) people.push({ busker: B });
  const N = people.length, mb = new THREE.InstancedMesh(body, new THREE.MeshStandardMaterial({ roughness: .8 }), N), mh = new THREE.InstancedMesh(head, std(0xc99a74, .7), N), ml = new THREE.InstancedMesh(legs, std(0x2d3d58, .8), N);
  people.forEach((p, i) => { mb.setColorAt(i, cc2.setHex(p.busker ? (p.busker.id === 'statue' ? 0xc0c4c8 : 0x2b2b2b) : JACKET[i % JACKET.length])); mh.setColorAt(i, cc2.setHex(p.busker?.id === 'statue' ? 0xc0c4c8 : SKIN[(i*3) % SKIN.length])); });
  for (const m of [mb, mh, ml]){ m.castShadow = true; m.frustumCulled = false; g.add(m); }
  { const buckets = new THREE.Group(), B = SF_BUSKERS[1]; for (let k = 0; k < 4; k++){ const bk = new THREE.Mesh(new THREE.CylinderGeometry(.17, .14, .38, 10), std(k % 2 ? 0xe8661c : 0xf0f0f0, .6)); bk.position.set(Math.cos(k*1.6)*.55, .19, Math.sin(k*1.6)*.55 + .4); buckets.add(bk); } buckets.position.set(SF.X + B.x, L, SF.Z - B.y); g.add(buckets);
    const ped = new THREE.Mesh(new THREE.CylinderGeometry(.45, .5, .35, 12), std(0x9e9e9e, .7)); const S = SF_BUSKERS[0]; ped.position.set(SF.X + S.x, L + .17, SF.Z - S.y); g.add(ped); }
  SF.people = { people, mb, mh, ml }; }
function sfCruiseBuild(g){ const L = SF.LAND, b = new THREE.Group(), white = std(0xf4f4f0, .5), blue = std(0x1d4e9e, .5), dark = std(0x23303a, .3, .2), gold = std(0xe2b23a, .5);
  const box = (w, h, d, m, x, y, z) => { const q = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); q.position.set(x, y, z); b.add(q); return q; };
  box(30, 2.2, 9, white, 0, .7, 0); box(30.2, .6, 9.2, blue, 0, 1.6, 0);   // the hull, with its blue band
  { const bow = new THREE.Mesh(new THREE.ConeGeometry(4.6, 6, 4, 1), white); bow.rotation.z = -Math.PI/2; bow.rotation.x = Math.PI/4; bow.scale.set(1, 1, .5); bow.position.set(17.5, .9, 0); b.add(bow); }
  box(24, 2.5, 8.4, white, -1, 3.15, 0); box(24.1, 1.1, 8.5, dark, -1, 3.3, 0);   // the main cabin, with its band of windows
  box(18, .2, 8.8, white, -2, 4.5, 0); for (const z of [-4.3, 4.3]) box(18, .9, .08, white, -2, 5, z); box(.08, .9, 8.6, white, -11, 5, 0); box(.08, .9, 8.6, white, 7, 5, 0);   // the open top deck and its rail
  box(4, 2, 5, white, -9.5, 5.5, 0); box(4.1, .8, 5.1, dark, -9.5, 5.9, 0); box(4.4, .2, 5.4, blue, -9.5, 6.6, 0);   // the wheelhouse (aft on the top deck, so the benches look out over the bow)
  for (let i = 0; i < 5; i++) box(1.4, .45, 6.2, blue, -6 + i*3, 4.85, 0);   // benches up top
  box(.25, 3, .25, gold, -9.5, 8.1, 0);
  const sg = new THREE.Mesh(new THREE.PlaneGeometry(10, 1), new THREE.MeshBasicMaterial({ map: labelTex('BLUE & GOLD FLEET', '#1d4e9e', '#ffffff', 1024, 102, 70), side: THREE.DoubleSide })); sg.position.set(-1, 3.4, 4.75); b.add(sg); const sg2 = sg.clone(); sg2.position.z = -4.75; sg2.rotation.y = Math.PI; b.add(sg2);
  const boat = bakeByMat(b); boat.add(sg, sg2); g.add(boat); SF_CRUISE.boat = boat;
  // the ticket booth at Pier 41
  const k = new THREE.Group(); const kb = new THREE.Mesh(new THREE.BoxGeometry(3, 2.6, 2.2), std(0x1d4e9e, .6)); kb.position.y = 1.3; k.add(kb); const kr = new THREE.Mesh(new THREE.BoxGeometry(3.6, .2, 2.8), std(0xe2b23a, .5)); kr.position.y = 2.7; k.add(kr);
  const ks = new THREE.Mesh(new THREE.PlaneGeometry(2.8, .5), new THREE.MeshBasicMaterial({ map: labelTex('BAY CRUISE TICKETS', '#ffffff', '#1d4e9e', 512, 90, 50), side: THREE.DoubleSide })); ks.position.set(0, 2.25, 1.12); k.add(ks);
  const [bx, by] = SF_CRUISE.booth; k.position.set(SF.X + bx, L, SF.Z - by); k.rotation.y = Math.PI*.1; g.add(k); }
function sfAlcatraz(A, g, W3, slab, far){ const o = A.o, n = o.length/2; let cx = 0, cy = 0; for (let i = 0; i < n; i++){ cx += o[i*2]/n; cy += o[i*2 + 1]/n; }
  const inset = k => o.map((v, i) => i % 2 ? cy + (v - cy)*k : cx + (v - cx)*k), LAY = [[1, -2, 9, 0x8c7a5f], [.9, 9, 19, 0x857257], [.76, 19, 27, 0x6f7b4f], [.55, 27, 31, 0x667548]];
  for (const [k, h0, h1, c] of LAY) g.add(new THREE.Mesh(slab(inset(k), h0, h1), far(c)));
  const inPoly = (p, x, y) => { let c2 = false; for (let i = 0, j = p.length - 2; i < p.length; j = i, i += 2){ const a = p[i], b = p[i + 1], c3 = p[j], d = p[j + 1]; if ((b > y) !== (d > y) && x < (c3 - a)*(y - b)/(d - b) + a) c2 = !c2; } return c2; };
  const groundAt = (x, y) => { let h = 9; for (const [k, , h1] of LAY) if (inPoly(inset(k), x, y)) h = h1; return h; };
  const cen = p => { let sx = 0, sy = 0; const m = p.length/2; for (let i = 0; i < m; i++){ sx += p[i*2]/m; sy += p[i*2 + 1]/m; } return [sx, sy]; };
  const walls = [], roofs = [], b64 = [];
  for (const B of A.b){ const [bx, by] = cen(B.p); if (B.h >= 20) continue; const big = (Math.max(...B.p.filter((v, i) => i % 2 === 0)) - Math.min(...B.p.filter((v, i) => i % 2 === 0)));
    const is64 = bx > -570 && bx < -490 && by > 2000 && by < 2080, cell = bx > -680 && bx < -590 && by > 1995 && by < 2070, base = is64 ? 4 : groundAt(bx, by) - .5, h = is64 ? 17 : cell ? 13 : B.h > 8.5 ? 10 : Math.min(9, B.h);
    (is64 ? b64 : walls).push(slab(B.p, base, base + h)); roofs.push(slab(B.p, base + h, base + h + .4));
    if (is64) A.b64 = { x: Math.max(...B.p.filter((v, i) => i % 2 === 0)), y: by, top: base + h }; }
  const ni = q => q.index ? q.toNonIndexed() : q, concrete = far(0xd9d1bd); if (walls.length) g.add(new THREE.Mesh(mergeGeometries(walls.map(ni)), concrete)); if (b64.length) g.add(new THREE.Mesh(mergeGeometries(b64.map(ni)), far(0xc9bfa6)));
  g.add(new THREE.Mesh(mergeGeometries(roofs.map(ni)), far(0x7d776c)));
  // a band of dark windows round the cellhouse, and the sign on Building 64 facing the dock
  if (A.b64){ const sg = new THREE.Mesh(new THREE.PlaneGeometry(26, 4.2), new THREE.MeshBasicMaterial({ fog: false, map: canvasTex(512, 84, (x, w, h) => { x.fillStyle = '#f2efe6'; x.fillRect(0, 0, w, h); x.fillStyle = '#1d1d1d'; x.font = 'bold 34px Arial, sans-serif'; x.textAlign = 'center'; x.fillText('UNITED STATES PENITENTIARY', w/2, 66);
      x.fillStyle = '#b3261e'; x.font = 'bold 22px Georgia, serif'; x.fillText('INDIANS WELCOME', w/2, 26); }, false) })); sg.position.set(...W3(A.b64.x + .4, A.b64.y, A.b64.top - 3.5)); sg.rotation.y = Math.PI/2; g.add(sg); }
  // the lighthouse (white, a black lantern on top) at the cellhouse's south end
  if (A.lh){ const [lx, ly] = A.lh.center, b0 = groundAt(lx, ly) - .5, Hh = A.lh.height; const t = new THREE.Mesh(new THREE.CylinderGeometry(1.6, 2.3, Hh, 10), far(0xf2f0ea)); t.position.set(...W3(lx, ly, b0 + Hh/2)); g.add(t);
    const lan = new THREE.Mesh(new THREE.CylinderGeometry(1.8, 1.8, 2.4, 10), far(0x1e1e1e)); lan.position.set(...W3(lx, ly, b0 + Hh + 1.2)); g.add(lan); const cap = new THREE.Mesh(new THREE.ConeGeometry(2, 1.6, 10), far(0x1e1e1e)); cap.position.set(...W3(lx, ly, b0 + Hh + 3.2)); g.add(cap); }
  // the rusty water tower on its legs (with the occupation's words still on it) and the power house smokestack, at the north end
  { const [wx, wy] = [-700, 2152], b0 = groundAt(wx, wy), tank = new THREE.Mesh(new THREE.CylinderGeometry(5, 5, 6, 14), far(0x8a5a44)); tank.position.set(...W3(wx, wy, b0 + 17)); g.add(tank);
    const top = new THREE.Mesh(new THREE.ConeGeometry(5.3, 2, 14), far(0x6e4636)); top.position.set(...W3(wx, wy, b0 + 21)); g.add(top);
    for (const [dx, dy] of [[-3.5, -3.5], [3.5, -3.5], [-3.5, 3.5], [3.5, 3.5]]){ const lg = new THREE.Mesh(new THREE.CylinderGeometry(.25, .3, 14, 6), far(0x6e4636)); lg.position.set(...W3(wx + dx, wy + dy, b0 + 7)); g.add(lg); }
    const words = new THREE.Mesh(new THREE.CylinderGeometry(5.05, 5.05, 3, 14, 1, true, Math.PI*.9, Math.PI*.6), new THREE.MeshBasicMaterial({ fog: false, transparent: true, side: THREE.DoubleSide, map: canvasTex(256, 48, (x, w, h) => { x.clearRect(0, 0, w, h); x.fillStyle = '#f4efe6'; x.font = 'bold 15px Arial, sans-serif'; x.textAlign = 'center'; x.fillText('PEACE AND FREEDOM · WELCOME', w/2, 20); x.fillText('HOME OF THE FREE INDIAN LAND', w/2, 40); }, false) }));
    words.position.set(...W3(wx, wy, b0 + 17)); g.add(words);
    const [sx, sy] = [-790, 2196], s0 = groundAt(sx, sy) - 2, st = new THREE.Mesh(new THREE.CylinderGeometry(1.3, 1.8, 30, 10), far(0xb9b2a2)); st.position.set(...W3(sx, sy, s0 + 15)); g.add(st); }
  // greenery and rubble: low dark green clumps on the terraces, gray rubble on the parade ground at the south end
  { const geos = [], rub = [], R = mulberry(81); for (let k = 0; k < 140; k++){ const x = -860 + R()*450, y = 1860 + R()*360; if (!inPoly(inset(.9), x, y)) continue; const h = groundAt(x, y), q = new THREE.IcosahedronGeometry(2 + R()*3, 0); q.scale(1, .55, 1); q.translate(...W3(x, y, h + .6)); (y < 1975 && x > -560 ? rub : geos).push(q); }
    if (geos.length) g.add(new THREE.Mesh(mergeGeometries(geos), far(0x4f6a3a))); if (rub.length) g.add(new THREE.Mesh(mergeGeometries(rub), far(0x9d968a))); } }
/* The Wharf as it is now (Nov 2026): Alioto's restaurant (No. 8, at Taylor and the wharf) closed in 2020 and was torn down in January 2026;
   Alioto's Plaza opened on its footprint on Sept 2, 2026 (picnic tables, benches facing the bay, wave-shaped seats, plantings, a pop-up kiosk).
   The San Francisco Carousel on Pier 39 is drawn as the carousel itself, not as a building. */
function sfReality(D){
  for (const B of D.b){ const n = B.p.length/2; let cx = 0, cy = 0; for (let i = 0; i < n; i++){ cx += B.p[i*2]/n; cy += B.p[i*2 + 1]/n; }
    if (!B.n && Math.hypot(cx + 34.8, cy - 35.4) < 5){ B.gone = true; SF.plaza = { p: B.p.slice(), cx, cy }; }
    if (B.n === 'San Francisco Carousel'){ B.carousel = true; SF.carousel = { cx, cy, r: 5.1 }; } }
  for (const p of D.poi || []) if (/^Alioto's Restaurant/.test(p[0])) p[0] = "Alioto's Plaza";
  for (const p of D.poi || []) if (/^Ripley's/.test(p[0])) p[0] = "Ripley's Believe It or Not · closing at the end of 2026";   // (Ripley's said in Sept 2026 the Wharf museum closes before the year is out, after nearly 60 years: ABC7. Madame Tussauds next door closed in Aug 2024 and isn't in the map)
  // Hyde Street Pier is closed while it's rebuilt (from 2025, for several years): the Balclutha, Eureka, C.A. Thayer, Hercules and Eppleton Hall
  // were towed to the Mare Island Coal Sheds in Aug 2025 and come back when it reopens. (The scow schooner Alma is assumed to have gone with them.)
  D.poi = (D.poi || []).filter(p => !/ESTIMATED|^Alma /.test(p[0])); D.poi.push(['Hyde Street Pier (closed for rebuilding)', -560, 150]);
  for (const B of D.b) if (B.n === 'Alma') B.gone = true;
  D.shops = (D.shops || []).filter(sh => !(D.b[sh[4]]?.gone));
  sfShopsNow(D); }
/* Jefferson Street and Pier 39 storefronts as they are now (checked Nov 29, 2026 against each business's Google Maps listing, and Pier 39's own
   shop and dining directory, pier39.com). OpenStreetMap still had shops that are gone: Google lists them "Permanently closed" (Blazing Saddles at 465
   Jefferson, Mango Crazy, the Jefferson Starbucks), "Temporarily closed" (San Francisco Bicycle Rentals), or has nothing on Jefferson under that name
   any more (the rest), and Pier 39's directory no longer lists them. Shops that opened since are added at Google's map pin. */
const SF_SHOPS_GONE = new Set(['Blazing Saddles', 'San Francisco Bicycle Rentals', 'San Francisco Battleground', 'Quickly', 'Pepper Palace', 'Nautical Antiques', 'California City Wear',
  'California Smiles', 'Cable Car Souvenirs', 'Eden Fine Art', '$10 Hoodie Store', 'Krispy Krunchy Chicken', 'Harley Davidson', 'Aquamassage', 'Lush', 'Mango Crazy',
  // Pier 39 (not in its directory)
  'Old Tyme Treats', 'Rock Shop', 'Ride the Flyer', 'The Flyer', 'Whale Tours', 'Mrs. Fields', 'Scentchips', 'The Hook', 'Golden Gate', 'Pier 39 Boat Rides', 'Solve-It',
  'Charms By The Bay', 'Hot Licks', 'Biscoff', 'Carmel Honey Company', 'Swarovski', 'Green Planet CBD', "Lefty's", 'Happy Bubbles', 'Bow Wow', 'Alpaca Fashion', 'Hidden Dragon',
  '7D Experience', '7D Ride Experience', 'Bliss', 'Lorenzo’s Pizzeria']);
// renamed since the map was drawn: Pier 39's gelato counter is Atalia's Gelato, Houdini's became the Magic Shop by Vanishing Inc., and the fairy shop is Fairies and Fables (a guess that it's the same spot)
const SF_SHOPS_RENAME = { 'Gelato': "Atalia's Gelato", 'Houdini’s Magic Shop': 'Magic Shop by Vanishing Inc.' }, SF_SHOPS_RENAME_AT = [['Fairy Tales', 462, 161, 'Fairies and Fables']];
// opened since (Google Maps pins, Nov 2026; Krispy Kreme's pin sits 16 m back from the street, so its sign is put on the Jefferson front next to Little Sweet), in SF meters: [name, kind, x, y, facing x, facing y, [sign, letters]]
const SF_SHOPS_NEW = [["Raising Cane's", 'food', -34.6, -36.7, 0, 1, ['#c8102e', '#ffd200']], ['Everett and Jones Barbeque', 'food', -191.8, -25.2, 0, -1, ['#3b1f14', '#f2c14e']],
  ["Nation's Giant Hamburgers", 'food', 94.8, -29.0, 0, 1, ['#c62828', '#ffffff']], ['Krispy Kreme', 'bakery', -228, -58, 0, 1, ['#00704a', '#ffffff']],
  ['Only In California', 'gift', -250.8, -18.1, 0, -1, null], ['Sweet Heaven', 'candy', 221.0, 13.4, 0, -1, ['#e91e63', '#ffffff']], ['Chowder Hut', 'seafood', 8.9, 48.6, -1, 0, ['#1b5e20', '#ffffff']]];
function sfShopsNow(D){
  D.shops = D.shops.filter(sh => !SF_SHOPS_GONE.has(sh[0]) && !(sh[0] === 'Starbucks' && Math.hypot(sh[2] - 237.5, sh[3] - 11.5) < 3));   // (the Jefferson Street Starbucks; the one up on Columbus stays)
  for (const sh of D.shops){ if (SF_SHOPS_RENAME[sh[0]]) sh[0] = SF_SHOPS_RENAME[sh[0]]; for (const [a, x, y, b] of SF_SHOPS_RENAME_AT) if (sh[0] === a && Math.hypot(sh[2] - x, sh[3] - y) < 3) sh[0] = b; }
  for (const [name, kind, x, y, fx, fy, col] of SF_SHOPS_NEW){ let bi = D.b.findIndex(B => !B.gone && sfInPoly(B.p, x, y));
    if (bi < 0){ let bd = 12; D.b.forEach((B, i) => { if (B.gone) return; const n = B.p.length/2; for (let k = 0; k < n; k++){ const ax = B.p[k*2], ay = B.p[k*2 + 1], bx = B.p[((k + 1) % n)*2], by = B.p[((k + 1) % n)*2 + 1], L2 = (bx - ax)**2 + (by - ay)**2 || 1, u = clamp(((x - ax)*(bx - ax) + (y - ay)*(by - ay))/L2, 0, 1), d = Math.hypot(x - ax - u*(bx - ax), y - ay - u*(by - ay)); if (d < bd){ bd = d; bi = i; } } }); }
    D.shops.push([name, kind, x, y, bi, fx, fy, col]); } }
// the wharves' and piers' plank decks: weathered boards about 20 cm wide with dark gaps, in world meters (one tile = 4 m)
function sfPlankMat(){ if (SF.plankMat) return SF.plankMat; const t = canvasTex(256, 256, (x, w, h) => { const R = mulberry(31); for (let i = 0; i < 20; i++){ const v = R(); x.fillStyle = `rgb(${120 + v*30 | 0},${104 + v*26 | 0},${86 + v*22 | 0})`; x.fillRect(0, i*12.8, w, 12.8);
    x.fillStyle = 'rgba(40,30,22,.75)'; x.fillRect(0, i*12.8, w, 1.6); const cut = R()*w; x.fillRect(cut, i*12.8, 1.6, 12.8); for (let k = 0; k < 14; k++){ x.fillStyle = R() < .5 ? 'rgba(60,45,35,.18)' : 'rgba(220,205,180,.12)'; x.fillRect(R()*w, i*12.8 + 2 + R()*9, 10 + R()*40, 1); } } });
  t.repeat.set(.25, .25); return SF.plankMat = new THREE.MeshStandardMaterial({ map: t, roughness: .92, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2 }); }
// Alioto's Plaza (Taylor St at the wharf, ~5,000 sq ft, opened Sept 2026): pale pavers, picnic tables, benches facing the bay, two wave-shaped seats, planters, a pop-up kiosk
function sfPlaza(D, g, W3, add, flatGeo){ const P = SF.plaza; if (!P) return; const L = SF.LAND;
  const pav = canvasTex(256, 256, (x, w, h) => { const R = mulberry(7); for (let a = 0; a < 8; a++) for (let b = 0; b < 4; b++){ const v = R(); x.fillStyle = `rgb(${206 + v*18 | 0},${200 + v*16 | 0},${188 + v*14 | 0})`; x.fillRect(a*32 + (b % 2)*16, b*64, 32, 64); x.fillRect(a*32 + (b % 2)*16 - 256, b*64, 32, 64); }
    x.strokeStyle = 'rgba(120,112,100,.5)'; x.lineWidth = 1.5; for (let b = 0; b < 4; b++) for (let a = -1; a < 9; a++) x.strokeRect(a*32 + (b % 2)*16, b*64, 32, 64); }); pav.repeat.set(.25, .25);
  add([flatGeo(P.p, L + .045)], new THREE.MeshStandardMaterial({ map: pav, roughness: .9, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 }), 1, true);
  const wood = [], metal = [], green = [], pots = [], wave = [], kio = [], put = (arr, geo, x, y, h, ry = 0) => { geo.rotateY(ry); const [wx, , wz] = W3(x, y, 0); geo.translate(wx, L + h, wz); arr.push(geo); };
  // picnic tables in two rows (tabletop, two bench boards, A-frame legs)
  for (const [tx, ty] of [[-37.5, 30], [-31.5, 30], [-37.5, 36.5], [-31.5, 36.5], [-37.5, 43], [-31.5, 43]]){
    put(wood, new THREE.BoxGeometry(2.4, .07, .8), tx, ty, .76); for (const sd of [-1, 1]) put(wood, new THREE.BoxGeometry(2.4, .06, .3), tx, ty + sd*.68, .45);
    for (const sd of [-1, 1]) put(metal, new THREE.BoxGeometry(.06, .06, 1.9), tx + sd*.95, ty, .42), put(metal, new THREE.BoxGeometry(.06, .78, .06), tx + sd*.95, ty, .38); }
  // benches along the bay edge, facing out over the water (backs to the plaza)
  for (const by of [28.5, 33.5, 38.5, 43.5, 48]){ put(wood, new THREE.BoxGeometry(2.2, .07, .5), -42.6, by, .46, Math.PI/2); put(wood, new THREE.BoxGeometry(2.2, .45, .06), -42.3, by, .78, Math.PI/2); for (const sd of [-1, 1]) put(metal, new THREE.BoxGeometry(.07, .46, .45), -42.6, by + sd*.95, .23, Math.PI/2); }   // (along the lagoon side, looking out over the fishing boats to the bay)
  // the wave seats: long low ribbons of pale concrete that rise and fall like swells
  for (const [wx0, wy0, len, ry] of [[-40, 48.6, 12, 0]]){ const n = 24; for (let i = 0; i < n; i++){ const f = i/(n - 1), x = wx0 + f*len, h = .38 + Math.sin(f*Math.PI*2.4)*.16, y = wy0 + Math.sin(f*Math.PI*1.2)*.9;
    put(wave, new THREE.BoxGeometry(len/n + .03, h, .55), x, y, h/2, ry + Math.cos(f*Math.PI*1.2)*.35); } }
  // planters with coastal grasses along the Taylor Street side
  for (let py = 27; py <= 46; py += 4.5){
    registerPlant?.(W3(-25.6,py,L+.61),L,'coastal grasses',.5);
    put(pots, new THREE.BoxGeometry(1.2, .55, 1.2), -25.6, py, .275); for (let k = 0; k < 5; k++) put(green, new THREE.ConeGeometry(.22, .7 + (k % 2)*.25, 5), -25.6 + ((k*37) % 7 - 3)*.12, py + ((k*53) % 7 - 3)*.12, .9); }
  // the pop-up kiosk at the plaza's back corner
  put(kio, new THREE.BoxGeometry(3, 2.6, 2.2), -41.5, 26.4, 1.3); put(metal, new THREE.BoxGeometry(3.4, .12, 2.8), -41.5, 26.4, 2.7);
  const mk = (arr, mt) => { if (arr.length){ const m = new THREE.Mesh(mergeGeometries(arr.map(q => { q = q.index ? q.toNonIndexed() : q; for (const a of Object.keys(q.attributes)) if (a !== 'position' && a !== 'normal') q.deleteAttribute(a); return q; })), mt); m.castShadow = m.receiveShadow = true; g.add(m); } };
  mk(wood, std(0x9c7a55, .8)); mk(metal, std(0x3d4448, .5, .4)); mk(green, std(0x7f9a4e, .9)); mk(pots, std(0x8a8578, .9)); mk(wave, std(0xd9d4c8, .85)); mk(kio, std(0x2f6f73, .7));
  const sg = new THREE.Mesh(new THREE.PlaneGeometry(2.6, .45), new THREE.MeshBasicMaterial({ map: labelTex("ALIOTO'S PLAZA", '#1f3b4d', '#ffffff', 512, 90, 52), side: THREE.DoubleSide })); sg.position.set(...W3(-41.5, 25.25, L + 2.25)); sg.rotation.y = Math.PI; g.add(sg); }
/* The San Francisco Carousel at the bay end of Pier 39 (built in Italy, here since 2008): a double-decker, hand-painted Venetian carousel with
   about 30 animals, scenes of San Francisco on its panels and some 1,800 lights. It turns on the shared clock (2 minutes round, 1 minute to get on),
   so everyone sees it turn together, and anyone standing on its deck is carried round. Colors and the exact animal count are from photos (approximate). */
function sfCarousel(D, g, W3){ const C = SF.carousel; if (!C) return; const L = SF.LAND, R = C.r, piv = new THREE.Group(); piv.position.set(...W3(C.cx, C.cy, L)); g.add(piv); SF.carPiv = piv; C.ang = 0;
  const parts = new THREE.Group(), cream = std(0xf3ead2, .6), gold = std(0xc9a23f, .35, .6), red = std(0xa8323a, .6), floor = std(0x8c6b4a, .7);
  const deck = (y, r, mt) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, .25, 40), mt); m.position.y = y; parts.add(m); };
  deck(.32, R, floor); deck(3.55, R*.92, floor);   // the turning floor and the upper deck
  const core = new THREE.Mesh(new THREE.CylinderGeometry(1.3, 1.3, 7.2, 16), cream); core.position.y = 3.9; parts.add(core);
  // the painted panels round the core and the fascias: scenes of the city (the Golden Gate, cable cars, the Painted Ladies) in little framed pictures
  const scenes = canvasTex(1024, 128, (x, w, h) => { x.fillStyle = '#f3ead2'; x.fillRect(0, 0, w, h); for (let i = 0; i < 8; i++){ const x0 = i*128 + 8; x.fillStyle = '#c9a23f'; x.fillRect(x0 - 4, 10, 120, 108);
      const sky = x.createLinearGradient(0, 14, 0, 110); sky.addColorStop(0, '#9cc7e8'); sky.addColorStop(1, '#f6e3c2'); x.fillStyle = sky; x.fillRect(x0, 14, 112, 100);
      if (i % 3 === 0){ x.fillStyle = '#c0362c'; x.fillRect(x0 + 24, 34, 8, 76); x.fillRect(x0 + 80, 34, 8, 76); x.fillRect(x0, 82, 112, 6); x.strokeStyle = '#c0362c'; x.lineWidth = 2; x.beginPath(); x.moveTo(x0, 60); x.quadraticCurveTo(x0 + 56, 120, x0 + 112, 60); x.stroke(); }
      else if (i % 3 === 1){ x.fillStyle = '#b71c1c'; x.fillRect(x0 + 20, 70, 72, 24); x.fillStyle = '#f3e5c0'; x.fillRect(x0 + 20, 56, 72, 14); x.fillStyle = '#3e2723'; x.fillRect(x0 + 16, 52, 80, 5); x.fillRect(x0, 104, 112, 6); }
      else { for (let k = 0; k < 4; k++){ x.fillStyle = ['#e57373', '#81c784', '#64b5f6', '#ffd54f'][k]; x.fillRect(x0 + 6 + k*26, 50, 24, 60); x.fillStyle = '#5d4037'; x.beginPath(); x.moveTo(x0 + 6 + k*26, 50); x.lineTo(x0 + 18 + k*26, 36); x.lineTo(x0 + 30 + k*26, 50); x.fill(); } } } }, true);
  scenes.wrapT = THREE.ClampToEdgeWrapping; scenes.repeat.set(2, 1);
  const pans = [], panel = (y, r, hh) => { const q = new THREE.CylinderGeometry(r, r, hh, 40, 1, true); q.translate(0, y, 0); pans.push(q); };
  panel(2.2, 1.34, 1.6); panel(5.6, 1.34, 1.6); panel(3.3, R + .05, .55); panel(7.05, R*.95, .7);   // (round the core, and the two fascias with their lights below)
  const panM = new THREE.Mesh(mergeGeometries(pans), new THREE.MeshStandardMaterial({ map: scenes, roughness: .6, side: THREE.DoubleSide }));   // (kept apart from the baked parts: the pictures need their texture coordinates)
  const roof = new THREE.Mesh(new THREE.ConeGeometry(R*1.02, 1.8, 40, 1, true), new THREE.MeshStandardMaterial({ color: 0xf6efe0, roughness: .6, side: THREE.DoubleSide })); roof.position.y = 8.3; parts.add(roof);
  const crown = new THREE.Mesh(new THREE.CylinderGeometry(.6, .9, .9, 16), gold); crown.position.y = 9.4; parts.add(crown); const flag = new THREE.Mesh(new THREE.ConeGeometry(.25, .9, 8), red); flag.position.y = 10.3; parts.add(flag);
  // brass poles from floor to canopy, with a horse (or a sea creature) on each, on both decks
  const horse = (cx, cz, y0, col, a) => { const h = new THREE.Group(); const body = new THREE.Mesh(new THREE.CapsuleGeometry(.22, .75, 4, 8), std(col, .5)); body.rotation.z = Math.PI/2; body.position.y = .95; h.add(body);
      const neck = new THREE.Mesh(new THREE.CapsuleGeometry(.11, .38, 4, 6), std(col, .5)); neck.position.set(.45, 1.22, 0); neck.rotation.z = -.7; h.add(neck); const head = new THREE.Mesh(new THREE.BoxGeometry(.38, .17, .17), std(col, .5)); head.position.set(.66, 1.42, 0); head.rotation.z = -.35; h.add(head);
      const sad = new THREE.Mesh(new THREE.BoxGeometry(.36, .06, .46), red); sad.position.set(-.02, 1.19, 0); h.add(sad);
      for (const [lx, lz] of [[.32, .12], [.32, -.12], [-.32, .12], [-.32, -.12]]){ const lg = new THREE.Mesh(new THREE.CylinderGeometry(.05, .04, .62, 5), std(col, .5)); lg.position.set(lx, .55, lz); lg.rotation.z = lx > 0 ? -.35 : .35; h.add(lg); }
      h.position.set(cx, y0, cz); h.rotation.y = a; parts.add(h); };
  const cols = [0xf5f5f0, 0xe8d6b0, 0x8d6e63, 0xf0e0e8, 0xcfd8dc, 0xffe9a8];
  for (const [ring, y0, n, top] of [[R*.78, .45, 12, 3.42], [R*.5, .45, 8, 3.42], [R*.7, 3.68, 10, 7.0]]) for (let i = 0; i < n; i++){ const a = (i + (ring < R*.6 ? .5 : 0))/n*TAU, x = Math.cos(a)*ring, z = Math.sin(a)*ring;
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(.035, .035, top - y0, 6), gold); pole.position.set(x, (y0 + top)/2, z); parts.add(pole); horse(x, z, y0 + (i % 2)*.18, cols[(i*5 + n) % cols.length], -a); }
  // the outer posts that hold the upper deck, and the stair up to it
  for (let i = 0; i < 12; i++){ const a = i/12*TAU, p = new THREE.Mesh(new THREE.CylinderGeometry(.09, .09, 3.2, 8), gold); p.position.set(Math.cos(a)*R*.94, 1.9, Math.sin(a)*R*.94); parts.add(p); }
  // the lights: little warm bulbs round both fascias and up the roof
  const bulbs = []; for (const [rr, y, n] of [[R + .08, 3.05, 64], [R*.97, 6.72, 60], [R*.6, 8.8, 30]]) for (let i = 0; i < n; i++){ const a = i/n*TAU, q = new THREE.SphereGeometry(.055, 5, 4); q.translate(Math.cos(a)*rr, y, Math.sin(a)*rr); bulbs.push(q); }
  parts.add(new THREE.Mesh(mergeGeometries(bulbs), new THREE.MeshBasicMaterial({ color: 0xffe7a0 })));
  const baked = bakeByMat(parts); piv.add(baked); piv.add(panM);
  // the ticket booth and the fence round it don't turn
  const fence = new THREE.Mesh(new THREE.TorusGeometry(R + .9, .04, 4, 48), gold); fence.rotation.x = Math.PI/2; fence.position.set(...W3(C.cx, C.cy, L + .95)); g.add(fence); }
function sfWheel(g, W3){ const L = SF.LAND, white = std(0xf2f3f4, .45, .35), steel = std(0xc9ced3, .4, .5), dark = std(0x30363c, .5, .4), parts = new THREE.Group(), spin = new THREE.Group();
  const root = new THREE.Group(); root.position.set(...W3(SFW.x, SFW.y, L + SFW.hub)); g.add(root); SFW.root = root;
  // the turning part: two white rims tied with cross bars, spokes from the hub in pairs, a ring of lights on each rim
  for (const z of [-1.3, 1.3]){ const rim = new THREE.Mesh(new THREE.TorusGeometry(SFW.R, .32, 6, 96), white); rim.position.z = z; parts.add(rim); const inner = new THREE.Mesh(new THREE.TorusGeometry(SFW.R - 1.6, .16, 5, 96), white); inner.position.z = z; parts.add(inner);
    for (let i = 0; i < SFW.n; i++){ const a = i/SFW.n*TAU, sp = new THREE.Mesh(new THREE.CylinderGeometry(.07, .1, SFW.R - .4, 5), steel); sp.position.set(Math.cos(a)*(SFW.R - .4)/2, Math.sin(a)*(SFW.R - .4)/2, z*.55); sp.rotation.z = a - Math.PI/2; parts.add(sp); } }
  for (let i = 0; i < SFW.n; i++){ const a = i/SFW.n*TAU, c = new THREE.Mesh(new THREE.CylinderGeometry(.11, .11, 2.6, 5), white); c.rotation.x = Math.PI/2; c.position.set(Math.cos(a)*SFW.R, Math.sin(a)*SFW.R, 0); parts.add(c);
    for (const z of [-1.3, 1.3]){ const tr = new THREE.Mesh(new THREE.CylinderGeometry(.06, .06, 1.7, 4), white); tr.position.set(Math.cos(a)*(SFW.R - .8), Math.sin(a)*(SFW.R - .8), z); tr.rotation.z = a; parts.add(tr); } }
  const hub = new THREE.Mesh(new THREE.CylinderGeometry(1.4, 1.4, 3.4, 20), steel); hub.rotation.x = Math.PI/2; parts.add(hub);
  const bulbs = []; for (const z of [-1.3, 1.3]) for (let i = 0; i < 144; i++){ const a = i/144*TAU, q = new THREE.SphereGeometry(.15, 4, 3); q.translate(Math.cos(a)*(SFW.R + .34), Math.sin(a)*(SFW.R + .34), z); bulbs.push(q); }
  for (let i = 0; i < SFW.n; i += 2){ const a = i/SFW.n*TAU; for (let k = 2; k < SFW.R - 1; k += 1.6){ const q = new THREE.SphereGeometry(.12, 4, 3); q.translate(Math.cos(a)*k, Math.sin(a)*k, 0); bulbs.push(q); } }
  SFW.bulbM = new THREE.MeshBasicMaterial({ color: 0xffffff }); parts.add(new THREE.Mesh(mergeGeometries(bulbs), SFW.bulbM));
  spin.add(bakeByMat(parts)); root.add(spin); SFW.spin = spin;
  // the legs: two splayed white trusses each side, down to the trailers it travels on, and the axle between them
  const legs = new THREE.Group(); for (const z of [-3.2, 3.2]) for (const sx of [-1, 1]){ const fx = sx*10.5, fz = z*1.9, dx = fx, dy = -SFW.hub + 1.2, dz = fz - z*.6, Lg = Math.hypot(dx, dy, dz);
    const m = new THREE.Mesh(new THREE.CylinderGeometry(.35, .55, Lg, 8), white); m.position.set(dx/2, dy/2, z*.6 + dz/2); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(dx, dy, dz).normalize()); legs.add(m); }
  const axle = new THREE.Mesh(new THREE.CylinderGeometry(.5, .5, 5, 12), steel); axle.rotation.x = Math.PI/2; legs.add(axle);
  const bed = new THREE.Mesh(new THREE.BoxGeometry(24, 1.2, 9.5), dark); bed.position.y = -SFW.hub + .6; legs.add(bed);
  const plat = new THREE.Mesh(new THREE.BoxGeometry(9, .9, 5), std(0x8d949a, .7)); plat.position.set(0, -SFW.hub + .45, 6.6); legs.add(plat);   // (the boarding platform, on the Jefferson side)
  { const pm = std(0x8d949a, .7), ramp = new THREE.Mesh(new THREE.BoxGeometry(Math.hypot(3, .9), .2, 2.4), pm); ramp.position.set(6, -SFW.hub + .45, 6.6 + 1.25); ramp.rotation.z = -Math.atan2(.9, 3); legs.add(ramp);   // (a ramp up its east end, clear of the ticket booth: a guess)
    const y0 = SFW.y - 4.1, d = { x0: SFW.x + 7.5, y0, ux: -1, uy: 0, nx: 0, ny: -1, L: 12, d: 5, st: 3, z: L + .9 }; d.bx0 = SFW.x - 4.5; d.bx1 = SFW.x + 7.5; d.by0 = y0 - 5; d.by1 = y0;   // (you can walk up onto the boarding platform)
    (SF.decks || (SF.decks = [])).push(d); }
  root.add(bakeByMat(legs));
  // the gondolas: closed white capsules with tinted glass all round, hanging level as the wheel turns
  const cab = new THREE.CapsuleGeometry(1.05, 1.1, 4, 10); cab.rotateZ(Math.PI/2);
  SFW.cabs = new THREE.InstancedMesh(cab, std(0xf7f7f5, .35, .2), SFW.n); SFW.glass = new THREE.InstancedMesh(new THREE.CylinderGeometry(1.08, 1.08, 1.75, 12, 1, true).rotateZ(Math.PI/2).rotateY(Math.PI/2), new THREE.MeshStandardMaterial({ color: 0x23394a, roughness: .15, metalness: .6, side: THREE.DoubleSide }), SFW.n);
  SFW.cabs.frustumCulled = SFW.glass.frustumCulled = false; root.add(SFW.cabs, SFW.glass);
  // the ticket booth on Jefferson with the name on it
  const bx = new THREE.Mesh(new THREE.BoxGeometry(3.4, 2.6, 2.2), std(0x1d2b4f, .5)); bx.position.set(...W3(SFW.booth[0], SFW.booth[1], L + 1.3)); g.add(bx);
  const sg = new THREE.Mesh(new THREE.PlaneGeometry(4.2, .76), new THREE.MeshBasicMaterial({ map: labelTex('SKYSTAR WHEEL', '#1d2b4f', '#ffffff', 1024, 184, 110), side: THREE.DoubleSide })); sg.position.set(...W3(SFW.booth[0], SFW.booth[1] - 1.15, L + 3.05)); g.add(sg);
  sfWheelStep(); }
function sfP39Front(g, W3){ const L = SF.LAND, bronze = std(0x4b3a2a, .45, .55), stone = std(0x8f8a82, .85), grp = new THREE.Group();
  { const S = W3(444.5, 44.5, L), sc = new THREE.Group(); sc.position.set(S[0], L, S[2]); sc.rotation.y = .5;
    const block = new THREE.Mesh(new THREE.BoxGeometry(3.2, .75, 1.6), stone); block.position.y = .38; sc.add(block);
    for (const [x, z, r, up] of [[-.5, .1, 1, .9], [.75, -.15, .8, .5]]){ const body = new THREE.Mesh(new THREE.CapsuleGeometry(.36*r, 1.3*r, 4, 10), bronze); body.position.set(x, .75 + .34*r, z); body.rotation.z = Math.PI/2 - up*.6; sc.add(body);
      const head = new THREE.Mesh(new THREE.SphereGeometry(.24*r, 10, 8), bronze); head.position.set(x - .78*r, .75 + (.5 + up*.55)*r, z); head.scale.set(1.3, 1, 1); sc.add(head);
      for (const s of [-1, 1]){ const fl = new THREE.Mesh(new THREE.BoxGeometry(.42*r, .05, .2*r), bronze); fl.position.set(x - .2*r, .78, z + s*.38*r); fl.rotation.y = s*.5; sc.add(fl); } }
    grp.add(sc); }
  const barrel = new THREE.CylinderGeometry(.55, .5, .7, 14), soil = new THREE.SphereGeometry(.42, 8, 4, 0, TAU, 0, Math.PI/2), wood = std(0x7a5a3c, .8), leaf = std(0x5d8a4a, .9);
  for (const [x, y] of [[437, 22], [438.4, 21], [441, 22.5], [446, 21.5], [447.4, 22.8], [452, 21.8]]){
    registerPlant?.(W3(x,y,L+.84),L,'barrel plant',.48);
    const b = new THREE.Mesh(barrel, wood); b.position.set(...W3(x, y, L + .35)); grp.add(b); const s = new THREE.Mesh(soil, leaf); s.position.set(...W3(x, y, L + .7)); grp.add(s); }
  for (const [x, y] of [[443.5, 21.6], [449.6, 21.6]]){ const bn = new THREE.Mesh(new THREE.BoxGeometry(1.9, .08, .55), std(0x6e7b86, .6, .4)); bn.position.set(...W3(x, y, L + .45)); grp.add(bn); const bk = new THREE.Mesh(new THREE.BoxGeometry(1.9, .5, .06), std(0x6e7b86, .6, .4)); bk.position.set(...W3(x, y - .26, L + .72)); grp.add(bk); }
  // the footbridge
  const path = [[464.3, 33], [464.6, -15.4], [403.7, -21.1]], deck = 6.2, rail = std(0x6b4a33, .8), post = std(0x8a8f94, .5, .5), deckM = std(0x7b6450, .85);
  for (let i = 0; i + 1 < path.length; i++){ const [ax, ay] = path[i], [bx, by] = path[i + 1], len = Math.hypot(bx - ax, by - ay), ang = Math.atan2(-(by - ay), bx - ax), mid = W3((ax + bx)/2, (ay + by)/2, L + deck);
    const d = new THREE.Mesh(new THREE.BoxGeometry(len + 3.4, .45, 3.4), deckM); d.position.set(...mid); d.rotation.y = ang; grp.add(d);
    for (const s of [-1.6, 1.6]){ const r = new THREE.Mesh(new THREE.BoxGeometry(len + 3.4, 1.05, .12), rail); r.position.set(mid[0] - Math.sin(ang)*s, mid[1] + .75, mid[2] - Math.cos(ang)*s); r.rotation.y = ang; grp.add(r); }
    for (let k = 0; k <= len; k += 9){ const f = k/len, [px, , pz] = W3(ax + (bx - ax)*f, ay + (by - ay)*f, 0); const p = new THREE.Mesh(new THREE.CylinderGeometry(.28, .28, deck, 8), post); p.position.set(px, L + deck/2, pz); grp.add(p); } }
  { const s = new THREE.Mesh(new THREE.PlaneGeometry(4.6, .82), new THREE.MeshBasicMaterial({ map: labelTex('PIER 39', '#0d47a1', '#ffffff', 1024, 184, 120), side: THREE.DoubleSide })); s.position.set(...W3(464.45, 4, L + deck + 1.3)); s.rotation.y = Math.PI/2; grp.add(s); }
  g.add(bakeByMat(grp)); }
