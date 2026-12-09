// The Getty Center — Lazy ES Module extracted from index.html
export function build(pk, g, W3, api) {
  const { THREE, std, mergeGeometries, packGround, packE, packBld, packMask, inPoly, segD, roadW, placeTexture, clamp, lerp, mulberry, TAU, GTRAM, GETTY_KINETIC, gtramStep } = api;
  const D = pk.data, P = pk.place;
  // the plazas: travertine paving in 76 cm squares, draped on the ground
  { const pos = [], uv = [], put = (a, b, c, d) => { const L = Math.max(Math.hypot(a[0] - b[0], a[1] - b[1]), Math.hypot(b[0] - c[0], b[1] - c[1]), Math.hypot(c[0] - a[0], c[1] - a[1]));
      if (L > 5 && d < 9){ const m = (u, v) => [(u[0] + v[0])/2, (u[1] + v[1])/2], ab = m(a, b), bc = m(b, c), ca = m(c, a); put(a, ab, ca, d + 1); put(ab, b, bc, d + 1); put(ca, bc, c, d + 1); put(ab, bc, ca, d + 1); return; }
      for (const v of [a, b, c]){ pos.push(...W3(v[0], v[1], packGround(pk, v[0], v[1]) + .14)); uv.push(v[0]/3, v[1]/3); } };
    for (const q of D.plazas || []){ const p = q.p || q; if (!p || p.length < 3) continue; let tri; try { tri = THREE.ShapeUtils.triangulateShape(p.map(([x, y]) => new THREE.Vector2(x, y)), []); } catch(e){ continue; } for (const [i, j, k] of tri) put(p[i], p[k], p[j], 0); }
    { const G = pk.blds.filter(b => /getty/.test(b.k) && !b.canopy && b.n !== 'Trustee House'), lawns = (D.parks || []).filter(q => q.p?.length > 2).map(q => { const xs = q.p.map(v => v[0]), ys = q.p.map(v => v[1]); return { p: q.p, b: [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)] }; }), C = 3;   // (the Central Garden and the zigzag down to it stay planted) (the map only marks a few strips as plazas; really nearly all the open ground on top is paved: everything within ~35 m of the campus buildings that isn't lawn, garden, water or road)
      const near = (x, y) => G.some(b => Math.max(b.box[0] - x, 0, x - b.box[2]) ** 2 + Math.max(b.box[1] - y, 0, y - b.box[3]) ** 2 < 35*35), lawn = (x, y) => lawns.some(q => x > q.b[0] && x < q.b[2] && y > q.b[1] && y < q.b[3] && inPoly(q.p, x, y));
      const road = (x, y) => (D.rd || []).some(r => !/footway|path|pedestrian|steps/.test(r.c) && r.p.some((v, i) => i && Math.abs(v[0] - x) < 40 && Math.abs(v[1] - y) < 40 && segD(x, y, r.p[i - 1], v) < roadW(r)/2 + 1));
      for (let x = -185; x < 115; x += C) for (let y = -265; y < 155; y += C){ const cx = x + C/2, cy = y + C/2; if (packE(pk, cx, cy) < 248 || Math.hypot(cx + 72, cy + 187) < 42 || (cx > -108 && cx < -52 && cy > -178 && cy < -104) || !near(cx, cy) || packBld(pk, cx, cy) || packMask(pk, cx, cy) === 1 || lawn(cx, cy) || road(cx, cy)) continue; put([x, y], [x + C, y + C], [x + C, y], 9); put([x, y], [x, y + C], [x + C, y + C], 9); } }
    if (pos.length){ const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); geo.computeVertexNormals();
      const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map: placeTexture('paving'), roughness: .9, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 })); m.receiveShadow = true; g.add(m); } }
  // the Entrance Hall's drum: a round tower of white panels and glass rising out of the hall (its size is a guess from the photos)
  { const b = pk.blds.find(b => b.n === 'Museum Entrance Hall'); if (b){ const cx = (b.box[0] + b.box[2])/2, cy = (b.box[1] + b.box[3])/2, r = clamp(Math.min(b.box[2] - b.box[0], b.box[3] - b.box[1])*.3, 6, 12), hh = b.h + 4;
      const cyl = new THREE.CylinderGeometry(r, r, hh, 40, 1, true), uvA = cyl.attributes.uv; for (let i = 0; i < uvA.count; i++) uvA.setXY(i, uvA.getX(i)*2*Math.PI*r/3, uvA.getY(i)*hh/3); cyl.translate(...W3(cx, cy, b.base + hh/2));
      const m = new THREE.Mesh(cyl, new THREE.MeshStandardMaterial({ map: placeTexture('enamel'), roughness: .45, metalness: .1, side: THREE.DoubleSide })); m.castShadow = true; g.add(m);
      const cap = new THREE.Mesh(new THREE.CircleGeometry(r, 40), std(0xeeebe3, .6)); cap.rotation.x = -Math.PI/2; cap.position.set(...W3(cx, cy, b.base + hh)); g.add(cap); } }
  // Robert Irwin's Central Garden: the azalea maze floating in the pool at the bottom, and the bougainvillea "umbrellas" of bent steel
  // around it (the maze's rings and the arbors' spots are from aerial photos, roughly)
  { const pc = D.marks?.find(m => m.id === 'azalea_pool'); if (pc){ let wl = 1e9; for (const w of D.water || []) if (w.p?.length > 2 && w.p.some(([x, y]) => Math.hypot(x - pc.x, y - pc.y) < 20)) for (const [x, y] of w.p) wl = Math.min(wl, packE(pk, x, y) - .9);
      if (wl > 1e8) wl = packE(pk, pc.x, pc.y) - .3; const hedge = [], pink = [], R4 = mulberry(77);
      for (const [r, gap] of [[2.2, 0], [5, .9], [7.8, 2.6], [10.6, 4.4]]){ const n = Math.max(6, Math.round(r*2*Math.PI/1.4)); for (let i = 0; i < n; i++){ const a = i/n*2*Math.PI; if (gap && Math.abs(((a - gap + Math.PI) % (2*Math.PI)) - Math.PI) < .35) continue;
          const x = pc.x + Math.cos(a)*r, y = pc.y + Math.sin(a)*r, q = new THREE.IcosahedronGeometry(.85, 0); q.scale(1, .7, 1); q.translate(...W3(x, y, wl + .55)); (R4() < .6 ? pink : hedge).push(q); } }
      if (hedge.length) g.add(new THREE.Mesh(mergeGeometries(hedge), std(0x3f6b34, .85))); if (pink.length) g.add(new THREE.Mesh(mergeGeometries(pink), std(0xe0559a, .8)));
      const steel = [], bloom = []; for (let k = 0; k < 7; k++){ const a = Math.PI*(1.1 + k*.13), x = pc.x + Math.cos(a)*20, y = pc.y + Math.sin(a)*20, h = packGround(pk, x, y);
        const post = new THREE.CylinderGeometry(.12, .16, 4.2, 6); post.translate(...W3(x, y, h + 2.1)); steel.push(post); const cap = new THREE.ConeGeometry(3.4, 1.6, 10, 1, true); cap.rotateX(Math.PI); cap.translate(...W3(x, y, h + 4.6)); bloom.push(cap); }
      if (steel.length) g.add(new THREE.Mesh(mergeGeometries(steel), std(0x6b4a36, .7, .4))); const bm = new THREE.Mesh(mergeGeometries(bloom), new THREE.MeshStandardMaterial({ color: 0xc8327e, roughness: .85, side: THREE.DoubleSide })); bm.castShadow = true; g.add(bm); } }
  // the sculptures on the Arrival Plaza: Puryear's That Profile (13.7 m of stainless-steel tube drawn in the air, on legs) and Maillol's L'Air (a lead woman lying on the air)
  { const steel = new THREE.MeshStandardMaterial({ color: 0xd9dde0, roughness: .2, metalness: .85 }), [px, py] = [-121.9, 34.1], h0 = packGround(pk, px, py), parts = [];
    const C3 = (a, b2, z) => new THREE.Vector3(...W3(px + a, py + b2, h0 + z)), lines = [[[-4.5, 0, 0], [-4, 0, 6], [-2.6, 0, 11], [0, 0, 13.7], [2.8, 0, 12.2], [4, 0, 8], [4.5, 0, 0]], [[-4.5, 1.7, 0], [-3.6, 1.2, 7], [-1, .6, 12.6], [1.8, .3, 12.9]], [[4.5, 1.7, 0], [3.2, 1.2, 9.5], [1.8, .3, 12.9]], [[-4, 0, 6], [-3.6, 1.2, 7]], [[4, 0, 8], [3.2, 1.2, 9.5]]];
    for (const L of lines) parts.push(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(L.map(([a, b2, z]) => C3(a, b2, z))), 40, .13, 6, false));
    const tp = new THREE.Mesh(mergeGeometries(parts), steel); tp.castShadow = true; g.add(tp);
    const [lx, ly] = [-92.6, -7.8], lh = packGround(pk, lx, ly), ped = new THREE.Mesh(new THREE.BoxGeometry(2.8, .9, 1.2), std(0xd8c9a8, .9)); ped.position.set(...W3(lx, ly, lh + .45)); g.add(ped);
    const fig = new THREE.Mesh(new THREE.SphereGeometry(1, 14, 10), std(0x6f7478, .55, .4)); fig.scale.set(1.2, .32, .42); fig.position.set(...W3(lx, ly, lh + 1.35)); fig.rotation.z = .15; fig.castShadow = true; g.add(fig); }
  // more of the outdoor sculptures (research: getty_facts.json; collection records): on the Fran and Ray Stark Sculpture Terrace by the West Pavilion,
  // Hepworth's Figure for Landscape, Magritte's Delusions of Grandeur and Moore's Seated Woman; down in the Lower Terrace Garden, Leger's Walking
  // Flower, Calder's The Jousters, Rickey's Three Squares Gyratory (it turns in the wind) and di Suvero's Gandydancer's Dream. (Each piece's exact
  // spot on its terrace is a guess.)
  { const at = (x, y, z) => W3(x, y, packGround(pk, x, y) + z), bronze = std(0x4f4330, .45, .55), add = (geo, m, x, y, z) => { const me = new THREE.Mesh(geo, m); me.position.set(...at(x, y, z)); me.castShadow = true; g.add(me); return me; };
    const [sx, sy] = [-17.5, -138.5];
    { const sh = new THREE.Shape(); sh.moveTo(-.65, 0); sh.lineTo(.65, 0); sh.quadraticCurveTo(.8, 1.6, .3, 2.7); sh.quadraticCurveTo(-.5, 2.4, -.65, 0); const hole = new THREE.Path(); hole.absarc(0, 1.6, .28, 0, TAU, true); sh.holes.push(hole); const h2 = new THREE.Path(); h2.absarc(.1, .7, .18, 0, TAU, true); sh.holes.push(h2);
      add(new THREE.BoxGeometry(1.2, .4, .8), std(0xd8c9a8, .9), sx - 4, sy, .2); add(new THREE.ExtrudeGeometry(sh, { depth: .6, bevelEnabled: true, bevelSize: .08, bevelThickness: .08 }), bronze, sx - 4, sy, .4); }   // Hepworth
    { add(new THREE.BoxGeometry(1, .4, 1), std(0xd8c9a8, .9), sx, sy + 3, .2); for (const [r, z] of [[.55, .9], [.4, 1.5], [.3, 2]]){ const q = add(new THREE.SphereGeometry(r, 16, 10), bronze, sx, sy + 3, z); q.scale.set(1, .8, .9); } }   // Magritte's three nested torsos
    { add(new THREE.BoxGeometry(1.4, .4, 1.4), std(0xd8c9a8, .9), sx + 4, sy - 1, .2); const body = add(new THREE.SphereGeometry(.8, 14, 10), std(0x5a4630, .5, .5), sx + 4, sy - 1, 1.15); body.scale.set(1, 1.1, 1.2); add(new THREE.SphereGeometry(.18, 10, 8), std(0x5a4630, .5, .5), sx + 4, sy - 1, 2.15); }   // Moore: a huge body, a tiny head
    const [lx, ly] = [-126.5, -211.5];
    { const fl = new THREE.Group(), C = [0xe8c22c, 0xd23a2a, 0x2a5fb0, 0x2f8a3c]; for (let k = 0; k < 5; k++){ const a = k/5*TAU, p = new THREE.Mesh(new THREE.SphereGeometry(.55, 12, 8), std(C[k % 4], .2)); p.scale.set(1, 1.3, .35); p.position.set(Math.cos(a)*.75, 2.3 + Math.sin(a)*.75, 0); fl.add(p); }
      const ctr = new THREE.Mesh(new THREE.SphereGeometry(.4, 12, 8), std(0x111111, .2)); ctr.position.y = 2.3; fl.add(ctr); for (const x of [-.45, .45]){ const lg = new THREE.Mesh(new THREE.CylinderGeometry(.12, .16, 1.6, 8), std(0x2f8a3c, .2)); lg.position.set(x, .8, 0); lg.rotation.z = x*.4; fl.add(lg); const ft = new THREE.Mesh(new THREE.BoxGeometry(.6, .18, .4), std(0xd23a2a, .2)); ft.position.set(x*1.6, .09, 0); fl.add(ft); }
      fl.position.set(...at(lx, ly, 0)); g.add(fl); }   // Leger's Walking Flower (glazed ceramic)
    { const pl = (w, h, col, x, y, rz) => { const m = add(new THREE.BoxGeometry(w, h, .05), std(col, .5), x, y, h/2); m.rotation.z = rz; }; pl(2.4, 1.6, 0x111111, lx + 5, ly + 3, .3); pl(1.4, 1.8, 0xf2f2f2, lx + 6.6, ly + 3.4, -.4); pl(.9, .9, 0xc8102e, lx + 4, ly + 2.4, 0); pl(2, 1.2, 0x111111, lx + 7.8, ly + 3, .6); }   // Calder's The Jousters
    { const base = add(new THREE.CylinderGeometry(.08, .1, 3.2, 8), std(0xc5c9cc, .2, .9), lx - 5, ly + 1, 1.6); const rk = new THREE.Group(); rk.position.set(...at(lx - 5, ly + 1, 3.2)); for (let k = 0; k < 3; k++){ const sq = new THREE.Mesh(new THREE.BoxGeometry(1.1, 1.1, .03), std(0xc5c9cc, .15, .95)); const arm = new THREE.Group(); arm.rotation.y = k/3*TAU; sq.position.set(.75, .2*k, 0); arm.add(sq); rk.add(arm); } g.add(rk); GETTY_KINETIC.push(rk); }   // Rickey's squares
    { for (const [w, rz, ry, x, y] of [[2.3, .5, 0, 0, 0], [2, -.6, 1, .4, .3], [1.6, .2, 2, -.3, .5]]){ const b = add(new THREE.BoxGeometry(w, .3, .3), std(0xb2221a, .5, .3), lx + 1 + x, ly - 5 + y, .9); b.rotation.set(0, ry, rz); } } }   // di Suvero's red beams
  // the Museum Courtyard's long pool, with its row of little arching jets
  { const pool = (D.water || []).find(w => w.p?.length > 2 && Math.hypot(w.p.reduce((a, v) => a + v[0], 0)/w.p.length + 22, w.p.reduce((a, v) => a + v[1], 0)/w.p.length + 90) < 12);
    if (pool){ let A = null, B = null, bd = 0; for (const u of pool.p) for (const v of pool.p){ const d = Math.hypot(u[0] - v[0], u[1] - v[1]); if (d > bd){ bd = d; A = u; B = v; } } const jets = [], wl = packE(pk, (A[0] + B[0])/2, (A[1] + B[1])/2) - .3;
      for (let k = 1; k <= 20; k++){ const f = k/21, x = lerp(A[0], B[0], f), y = lerp(A[1], B[1], f), q = new THREE.TorusGeometry(.5, .04, 4, 10, Math.PI); q.translate(...W3(x, y, wl)); jets.push(q); }
      g.add(new THREE.Mesh(mergeGeometries(jets), new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: .1, transparent: true, opacity: .7 }))); } }
  // the tram: its concrete guideway (up on piers over the canyon), the stations' ends, and one three-car train
  { const T = D.tram; if (!T?.lines?.length) return; const L0 = T.lines[0], p = L0.p, cum = [0]; for (let i = 1; i < p.length; i++) cum.push(cum[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]));
    Object.assign(GTRAM, { pts: p, cum, L: cum[cum.length - 1], pk, cars: [] }); GTRAM.stops = [10 + 27.6, GTRAM.L - 2]; GTRAM.d = GTRAM.stops[0]; GTRAM.dir = 1; GTRAM.wait = 20;
    const beams = [], piers = [], conc = std(0xcfc9bd, .85);
    for (const line of [L0, ...(T.lines.slice(1)), ...(T.sidings || [])]){ const q = line.p; for (let i = 0; i < q.length - 1; i++){ const a = q[i], c = q[i + 1], L = Math.hypot(c[0] - a[0], c[1] - a[1]); if (L < .2) continue; const mx = (a[0] + c[0])/2, my = (a[1] + c[1])/2, mz = (a[2] + c[2])/2;
        const bq = new THREE.BoxGeometry(L + .1, .7, 3.4); bq.rotateZ(Math.atan2(c[2] - a[2], L)); bq.rotateY(Math.atan2(c[1] - a[1], c[0] - a[0])); bq.translate(...W3(mx, my, mz - .35)); beams.push(bq);
        const zg = line.zg?.[i] ?? packGround(pk, a[0], a[1]); if (line.br?.[i] && a[2] - zg > 1.2 && i % 2 === 0){ const hh = a[2] - .7 - (zg - 1), pq = new THREE.BoxGeometry(1.1, hh, 1.6); pq.rotateY(Math.atan2(c[1] - a[1], c[0] - a[0])); pq.translate(...W3(a[0], a[1], zg - 1 + hh/2)); piers.push(pq); } } }
    const gm = new THREE.Mesh(mergeGeometries(beams), conc); gm.castShadow = gm.receiveShadow = true; g.add(gm); if (piers.length){ const pm = new THREE.Mesh(mergeGeometries(piers), conc); pm.castShadow = true; g.add(pm); }
    const white = std(0xf2f1ec, .35, .15), glass = new THREE.MeshStandardMaterial({ color: 0x2a3b48, roughness: .1, metalness: .4, transparent: true, opacity: .45, depthWrite: false }), dark = std(0x3a3d40, .7), seatM = std(0x8a8f94, .6);
    for (let k = 0; k < 3; k++){ const car = new THREE.Group(); car.rotation.order = 'YZX';
      const bx = (w, h, d, x, y, z, m) => { const me = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); me.position.set(x, y, z); me.castShadow = true; car.add(me); return me; };
      bx(8.6, .5, 2.6, 0, .45, 0, dark); bx(8.6, 1.0, 2.7, 0, 1.15, 0, white); bx(8.0, 1.25, 2.72, 0, 2.27, 0, glass); bx(8.6, .35, 2.7, 0, 3.05, 0, white);
      for (const x of [-4.3, 4.3]) bx(.12, 1.2, 2.5, x, 2.27, 0, k === 0 && x > 0 || k === 2 && x < 0 ? glass : white);
      for (let x = -3.2; x <= 3.2; x += 1.6) bx(.5, .45, 2.2, x, 1.85, 0, seatM); bx(8.4, .05, 2.5, 0, 1.66, 0, dark);
      g.add(car); GTRAM.cars.push(car); }
    gtramStep(0); } }
