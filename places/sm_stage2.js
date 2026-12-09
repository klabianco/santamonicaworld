// Santa Monica Stage 2 Districts & Pier — Lazy ES Module extracted from index.html
let _api;
let THREE, U, TAU, std, canvasTex, labelTex, mergeGeometries, mergeStatic, mulberry, clamp, lerp, inPoly, landH, landST, landXY, pierDeckH, pierSides, addSeatST, addSolid, roadAt, inclineAt, parkCurb, palm, MAXANI, CITY, XST, LAND_BOXES, SKYCLOCK, BLOCK1100, OCEAN1300, REED, PALI_SPOTS, PIERSIGN, PIER_DO, PIER_SPOTS, PP, PARK_ANIM, MIDWAY, CAROUSEL, carouselBoardTex, carouselPanelTex, carouselStep, buildPlayland, buildHippoInside, buildPelican, DSM, dsmE, dsmP, ELINE, elineAt, elineStep, WINDWARD, NBEACH, SOUTH, SHELTER, DOG_BREEDS, DOG_COLLARS, buildDogMesh, SIGN_GLYPH, MICHAELS, MARI, oceanWorld, openPlaceMenu, banner, sfx, initAudio, windOf, fenceS;
export function init(api) {
  _api = api;
  ({ THREE, U, TAU, std, canvasTex, labelTex, mergeGeometries, mergeStatic, mulberry, clamp, lerp, inPoly, landH, landST, landXY, pierDeckH, pierSides, addSeatST, addSolid, roadAt, inclineAt, parkCurb, palm, MAXANI, CITY, XST, LAND_BOXES, SKYCLOCK, BLOCK1100, OCEAN1300, REED, PALI_SPOTS, PIERSIGN, PIER_DO, PIER_SPOTS, PP, PARK_ANIM, MIDWAY, CAROUSEL, carouselBoardTex, carouselPanelTex, carouselStep, buildPlayland, buildHippoInside, buildPelican, DSM, dsmE, dsmP, ELINE, elineAt, elineStep, WINDWARD, NBEACH, SOUTH, SHELTER, DOG_BREEDS, DOG_COLLARS, buildDogMesh, SIGN_GLYPH, MICHAELS, MARI, oceanWorld, openPlaceMenu, banner, sfx, initAudio, windOf, fenceS } = api);
}

export function buildPierTown(g, P3){ const grp = new THREE.Group(), M = {}, mat = (hex, r = .8, m = 0) => M[hex + ':' + r + ':' + m] || (M[hex + ':' + r + ':' + m] = std(hex, r, m));
  const S = A => 390 - A, dh = s => pierDeckH(s);
  // a box on the deck, by real coordinates (A0..A1 along, off0..off1 across), from y0 to y1 above the deck
  let solid = true;   // (buildings on the deck are solid: you go round them, or in at a door where there is one)
  const bx = (A0, A1, o0, o1, y0, y1, hex, m) => { const s0 = S(A1), s1 = S(A0), t0 = -Math.max(o0, o1), t1 = -Math.min(o0, o1), sc = (s0 + s1)/2, tc = (t0 + t1)/2, me = new THREE.Mesh(new THREE.BoxGeometry(s1 - s0, y1 - y0, t1 - t0), m || mat(hex)); me.position.set(...P3(sc, tc, dh(sc) + (y0 + y1)/2)); grp.add(me);
    if (solid && y0 <= .05 && y1 >= 2 && s1 - s0 > 1.2 && t1 - t0 > 1.2) LAND_BOXES.push([s0, t0, s1, t1, dh(sc) + y1, dh(sc) - 1.5]); return me; };
  // a sign: a plane at (A, off) facing 'n' (north, -t), 's', 'e' (toward land, +s) or 'w' (out to sea)
  const sign = (A, off, y, w, h, text, bg, fg, face, size) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: labelTex(text, bg, fg, 1024, Math.max(64, Math.round(1024*h/w)), size || Math.round(Math.min(150, 1024*h/w*.62))) })); const s = S(A); m.position.set(...P3(s, -off, dh(s) + y)); m.rotation.y = { n: Math.PI, s: 0, e: Math.PI/2, w: -Math.PI/2 }[face]; grp.add(m); return m; };
  const cyl = (A, off, y, r, h, hex, seg = 12, rt) => { const s = S(A), me = new THREE.Mesh(new THREE.CylinderGeometry(rt ?? r, r, h, seg), mat(hex)); me.position.set(...P3(s, -off, dh(s) + y + h/2)); grp.add(me); return me; };
  // windows/doors along the north face (off = the building's north edge) of a building, between A0 and A1
  const northRow = (A0, A1, off, y0, y1, n, hex, frame) => { const w = (A1 - A0)/n; for (let k = 0; k < n; k++){ const a = A0 + k*w + w*.2, b = A0 + (k + 1)*w - w*.2; if (frame) bx(a - .08, b + .08, off + .02, off + .1, y0 - .08, y1 + .08, frame); bx(a, b, off + .05, off + .14, y0, y1, hex); } };

  // ---- the Looff Hippodrome (1916): the carousel building. Salmon stucco, navy trim, an octagonal tower on each corner,
  //      arched doors with rainbow fanlights, paired arched windows upstairs, a pale tent roof with a navy drum on top
  { const A0 = 155, A1 = 188, o0 = -43, o1 = -12, salmon = 0xd4a382, navy = 0x1f2d5a, blue = 0x2b4f9a;   // (tan, from Commons photos (Sept 2022, 088/090/092); it was salmon pink)
    { const a = A0 + 3, b = A1 - 3, n = o1 - 3, so = o0 + 3, doors = []; for (let A = A0 + 7; A < A1 - 6; A += 3.4) doors.push(A);   // (hollow: walls, the arched doors on the north side open, a wood floor and ceiling inside, the carousel in the middle)
      const wall = (A0, A1, oa, ob) => { LAND_BOXES.push([S(A1), -ob, S(A0), -oa, dh(S((A0 + A1)/2)) + 9.2, dh(S((A0 + A1)/2)) - 1.5]); };   // (solid walls, open doors)
      { let pv = a; for (const d of doors){ wall(pv, d, n - .4, n + .1); pv = d + 1.8; } wall(pv, b, n - .4, n + .1); wall(a, b, so - .1, so + .4); wall(a - .1, a + .4, so, n); wall(b - .4, b + .1, so, n);
        for (const [A, o] of [[A0 + 3, o0 + 3], [A0 + 3, o1 - 3], [A1 - 3, o0 + 3], [A1 - 3, o1 - 3]]) wall(A - 3.2, A + 3.2, o - 3.2, o + 3.2); }
      let prev = a; for (const d of doors){ bx(prev, d, n - .3, n, 0, 2.6, salmon); prev = d + 1.8; } bx(prev, b, n - .3, n, 0, 2.6, salmon); bx(a, b, n - .3, n, 2.6, 9.2, salmon);
      bx(a, b, so, so + .3, 0, 9.2, salmon); bx(a, a + .3, so, n, 0, 9.2, salmon); bx(b - .3, b, so, n, 0, 9.2, salmon);
      bx(a, b, so, n, 0, .04, 0x9c6b43); bx(a + .3, b - .3, so + .3, so + .4, 1, 1.15, 0x1f2d5a); bx(a + .3, b - .3, n - .4, n - .3, 1, 1.15, 0x1f2d5a); }   // (open ceiling: look up into the soaring domed wood-plank roof and cupola)
    bx(A0 + 2.6, A1 - 2.6, o0 + 2.6, o1 - 2.6, 9.2, 9.6, navy);
    /* (Dec 2026, from Commons photos (Sept 2022, 088, 090, 092): flat-sided octagonal towers with tall pointed Gothic windows in blue frames up
       top and round-arched ones below, rows of round-arched windows in pairs upstairs, blue cornices, a white tent roof under the navy drum.
       Guesses: window counts and sizes, the towers' height, the roof's curve.) */
    const winTex = (gothic) => canvasTex(128, 192, (x, w, h) => { x.fillStyle = '#d4a382'; x.fillRect(0, 0, w, h); const arch = (x0, x1, y0, y1) => { const r = (x1 - x0)/2; x.beginPath(); x.moveTo(x0, y1); if (gothic){ x.lineTo(x0, y0 + r*1.4); x.quadraticCurveTo(x0, y0, (x0 + x1)/2, y0 - r*.2); x.quadraticCurveTo(x1, y0, x1, y0 + r*1.4); } else { x.lineTo(x0, y0 + r); x.arc((x0 + x1)/2, y0 + r, r, Math.PI, 0); } x.lineTo(x1, y1); x.closePath(); };
        x.fillStyle = '#2b4f9a'; arch(18, 110, 14, 186); x.fill(); x.fillStyle = '#26323c'; arch(28, 100, 26, 176); x.fill(); x.strokeStyle = '#e8ecef'; x.lineWidth = 3; x.beginPath(); x.moveTo(64, gothic ? 30 : 40); x.lineTo(64, 176); for (const y of [80, 120, 150]){ x.moveTo(28, y); x.lineTo(100, y); } x.stroke(); });
    const octM = new THREE.MeshStandardMaterial({ color: salmon, roughness: .85, flatShading: true }), gothM = new THREE.MeshStandardMaterial({ map: winTex(true), roughness: .7 }), arcM = new THREE.MeshStandardMaterial({ map: winTex(false), roughness: .7 });
    for (const [A, o] of [[A0 + 3, o0 + 3], [A0 + 3, o1 - 3], [A1 - 3, o0 + 3], [A1 - 3, o1 - 3]]){ { const s = S(A), tw = new THREE.Mesh(new THREE.CylinderGeometry(3.3, 3.3, 12, 8), octM); tw.position.set(...P3(s, -o, dh(s) + 6)); grp.add(tw); } cyl(A, o, 12, 3.7, .5, navy, 8); cyl(A, o, 8.9, 3.55, .3, navy, 8); cyl(A, o, 3.55, 3.5, .22, blue, 8);
      // Byzantine/Moorish octagonal dome cap and gold spire finial on each corner turret
      { const s = S(A), dome = new THREE.Mesh(new THREE.ConeGeometry(3.4, 2.6, 8), mat(0x2b4f9a, .65)); dome.position.set(...P3(s, -o, dh(s) + 13.8)); grp.add(dome);
        const fin = new THREE.Mesh(new THREE.CylinderGeometry(.04, .18, 1.3, 8), mat(0xd4af37, .35, .6)); fin.position.set(...P3(s, -o, dh(s) + 15.6)); grp.add(fin); }
      for (let k = 0; k < 8; k++){ const a = k/8*TAU + TAU/16; for (const [y, hh, m] of [[10.3, 2.6, gothM], [6.3, 2.2, arcM], [1.6, 2.4, arcM]]){ const s = S(A) + Math.cos(a)*3.08, t = -o + Math.sin(a)*3.08, w = new THREE.Mesh(new THREE.PlaneGeometry(1.75, hh), m); w.position.set(...P3(s, t, dh(s) + y)); w.rotation.y = -a + Math.PI/2; grp.add(w); } } }
    // the upstairs windows (round-arched, in pairs, blue frames) on all four sides, and the blue cornice between the floors
    { const a = A0 + 6.3, b = A1 - 6.3, n = o1 - 3, so = o0 + 3, row = (len) => { const m = new THREE.MeshStandardMaterial({ map: winTex(false).clone(), roughness: .7 }); m.map.repeat.set(Math.round(len/1.7), 1); m.map.needsUpdate = true; return m; };
      for (const [off, face] of [[n + .03, 'n'], [so - .03, 's']]){ const m = new THREE.Mesh(new THREE.PlaneGeometry(b - a, 3.4), row(b - a)); const s = S((a + b)/2); m.position.set(...P3(s, -off, dh(s) + 6.3)); m.rotation.y = face === 'n' ? Math.PI : 0; grp.add(m); }
      for (const [A, face] of [[A0 + 2.97, 'e'], [A1 - 2.97, 'w']]){ const len = (n - so) - 6.6, m = new THREE.Mesh(new THREE.PlaneGeometry(len, 3.4), row(len)); const s = S(A); m.position.set(...P3(s, -(n + so)/2, dh(s) + 6.3)); m.rotation.y = face === 'e' ? Math.PI/2 : -Math.PI/2; grp.add(m); }
      bx(A0 + 3, A1 - 3, n, n + .45, 3.55, 3.77, blue); bx(A0 + 3, A1 - 3, so - .45, so, 3.55, 3.77, blue); bx(A0 + 2.55, A0 + 3, so, n, 3.55, 3.77, blue); bx(A1 - 3, A1 - 2.55, so, n, 3.55, 3.77, blue);
      bx(A0 + 2.5, A1 - 2.5, n - .1, n + .5, 8.9, 9.2, navy); bx(A0 + 2.5, A1 - 2.5, so - .5, so + .1, 8.9, 9.2, navy); }
    for (let A = A0 + 7; A < A1 - 6; A += 3.4){ const fan = new THREE.Mesh(new THREE.CircleGeometry(.9, 12, 0, Math.PI), new THREE.MeshBasicMaterial({ map: canvasTex(64, 32, (x, w, h) => { const c = ['#e53935', '#ff9800', '#fdd835', '#43a047', '#1e88e5', '#8e24aa']; for (let i = 0; i < 6; i++){ x.fillStyle = c[i]; x.beginPath(); x.moveTo(w/2, h); x.arc(w/2, h, h, Math.PI + i*Math.PI/6, Math.PI + (i + 1)*Math.PI/6); x.fill(); } }, false), side: THREE.DoubleSide })); const s = S(A + .9); fan.position.set(...P3(s, -(o1 - 3.12), dh(s) + 2.6)); fan.rotation.y = Math.PI; grp.add(fan);
      for (const d of [-.08, 1.8]) bx(A + d, A + d + .08, o1 - 3.08, o1 - 2.92, 0, 2.6, blue); }   // (blue frames each side of the arched doors)
    { const pts = []; for (let k = 0; k <= 12; k++){ const f = k/12; pts.push(new THREE.Vector2(2.2 + 12*(1 - f)*(1 - f), f*5.2)); } const roofG = new THREE.LatheGeometry(pts, 32), s = S((A0 + A1)/2);
      const roofOut = new THREE.Mesh(roofG, new THREE.MeshStandardMaterial({ color: 0xf2f0ea, roughness: .75, side: THREE.FrontSide })); roofOut.position.set(...P3(s, -(o0 + o1)/2, dh(s) + 9.6)); roofOut.scale.set((A1 - A0 - 6)/2/14.2, 1, (o1 - o0 - 6)/2/14.2); grp.add(roofOut);
      // warm wood-plank interior dome lining + radial timber roof rafters visible from inside
      const roofIn = new THREE.Mesh(roofG, new THREE.MeshStandardMaterial({ color: 0x9b6e44, roughness: .85, side: THREE.BackSide })); roofIn.position.set(...P3(s, -(o0 + o1)/2, dh(s) + 9.45)); roofIn.scale.set((A1 - A0 - 6.4)/2/14.2, .98, (o1 - o0 - 6.4)/2/14.2); grp.add(roofIn);
      for (let k = 0; k < 12; k++){ const a = k/12*TAU, rb = new THREE.Mesh(new THREE.BoxGeometry(11.6, .24, .18), mat(0x5c3c22, .85)); rb.position.set(...P3(s + Math.cos(a)*6.8, -(o0 + o1)/2 + Math.sin(a)*6.5, dh(s) + 11.9)); rb.rotation.set(0, -a, .42); grp.add(rb); } }
    cyl((A0 + A1)/2, (o0 + o1)/2, 14.6, 2.1, 2.6, navy, 16); cyl((A0 + A1)/2, (o0 + o1)/2, 17.2, 2.4, .35, navy, 16); cyl((A0 + A1)/2, (o0 + o1)/2, 17.55, .3, .65, 0xd4af37, 8, .05);
    sign((A0 + A1)/2, o1 - 2.5, 4.1, 8, .55, 'MERRY  GO  ROUND', '#d4a382', '#2b4f9a', 'n'); sign(A0 + 3, o1 - 6.4, 9.2, 4.6, .8, 'SODA JERKS', '#d4a382', '#c62828', 'e');
    sign(A1 - 6, o1 - 2.9, 3.3, 4.4, .6, 'PIER SHOP', '#1f2d5a', '#ffffff', 'n');
    /* the outside stair on the south side (Commons, Sept 2022, 090): a one-story block with a blue door sticks out from the wall, a balcony with a
       blue railing on top, and a straight blue steel stair up to it from the seaward end. (Guesses: sizes, where along the wall; you can't climb it.) */
    { const so = o0 + 3, ob = so - 2.6, ya = 3.6, sA = A1 - 8, sB = A0 + 16, pick = canvasTex(64, 64, (x, w, h) => { x.clearRect(0, 0, w, h); x.fillStyle = '#2b4f9a'; x.fillRect(28, 0, 8, h); }, true);
      pick.repeat.set(1, 1); const railM = (len) => { const t = pick.clone(); t.repeat.set(Math.round(len/.12), 1); t.needsUpdate = true; return new THREE.MeshStandardMaterial({ map: t, transparent: true, alphaTest: .5, side: THREE.DoubleSide, roughness: .6 }); };
      bx(sB - 5, sB, ob, so, 0, ya, salmon); bx(sB - 5.2, sB + .2, ob - .2, so, ya, ya + .16, blue); bx(sB - 3, sB - 2, ob - .05, ob, 0, 2.1, blue);
      const V = (A, o, y) => new THREE.Vector3(...P3(S(A), -o, dh(S(A)) + y)), beam = (p, q, w, h, m) => { const me = new THREE.Mesh(new THREE.BoxGeometry(w, h, p.distanceTo(q)), m); me.position.copy(p).add(q).multiplyScalar(.5); me.lookAt(q); grp.add(me); return me; }, bm = mat(blue);
      const railPlane = (pA, pB, h) => { const len = pA.distanceTo(pB), me = new THREE.Mesh(new THREE.PlaneGeometry(len, h), railM(len)); me.position.copy(pA).add(pB).multiplyScalar(.5).add(new THREE.Vector3(0, h/2, 0)); me.rotation.y = Math.atan2(-(pB.z - pA.z), pB.x - pA.x); if (Math.abs(pB.y - pA.y) > .01){ const g = me.geometry, d = pB.y - pA.y; for (let i = 0; i < g.attributes.position.count; i++){ const x = g.attributes.position.getX(i); g.attributes.position.setY(i, g.attributes.position.getY(i) + d*(x/len)); } } grp.add(me); return me; };
      for (const [p, q] of [[V(sB - 5, ob - .1, ya + .16), V(sB, ob - .1, ya + .16)], [V(sB - 5, ob - .1, ya + .16), V(sB - 5, so, ya + .16)], [V(sB, ob - .1, ya + .16), V(sB, so - 1.25, ya + .16)]]){ railPlane(p, q, 1); beam(p.clone().setY(p.y + 1), q.clone().setY(q.y + 1), .07, .07, bm); }
      const n = 18, oA = so - 1.2, oB = so - .05; for (let k = 0; k < n; k++){ const A = sA - (k + .5)*(sA - sB)/n, y = ya*(k + 1)/n; bx(A - .26, A + .26, oA, oB, y - .05, y, blue); }
      for (const o of [oA, oB]) beam(V(sA, o, 0), V(sB, o, ya), .06, .3, bm);
      { const p = V(sA, oA - .02, .1), q = V(sB, oA - .02, ya + .1); railPlane(p, q, .95); beam(p.clone().setY(p.y + .95), q.clone().setY(q.y + .95), .07, .07, bm); }
      LAND_BOXES.push([S(sA), -oB, S(sB), -oA, dh(S(sA)) + 2.4, dh(S(sA)) - 1.5]); }
  }
  buildHippoInside(grp, bx, S, dh, P3);
  // helper: patio dining table + chairs + umbrella, and warm overhead festoon string lights
  const bulbM = new THREE.MeshBasicMaterial({ color: 0xffe6a3 });
  const patioTable = (A, o, umbHex, y0 = 0) => {
    cyl(A, o, y0, .05, .74, 0x37474f, 6); cyl(A, o, y0 + .74, .62, .05, 0xd7b892, 12);
    for (const [da, dd] of [[.82, 0], [-.82, 0], [0, .82], [0, -.82]]) cyl(A + da, o + dd, y0, .2, .46, 0x455a64, 8);
    if (umbHex){ cyl(A, o, y0 + .76, .03, 1.75, 0x444444, 6); const u = new THREE.Mesh(new THREE.ConeGeometry(1.35, .48, 8), mat(umbHex)); const s2 = S(A); u.position.set(...P3(s2, -o, dh(s2) + y0 + 2.58)); grp.add(u); } };
  const wireM = new THREE.LineBasicMaterial({ color: 0x222222, transparent: true, opacity: .6 });
  const stringLights = (A0, o0, A1, o1, y, n = 8) => {
    const pA = new THREE.Vector3(...P3(S(A0), -o0, dh(S(A0)) + y)), pB = new THREE.Vector3(...P3(S(A1), -o1, dh(S(A1)) + y)), wPts = [];
    for (let k = 0; k <= n; k++){ const f = k/n, p = pA.clone().lerp(pB, f); p.y -= Math.sin(f*Math.PI)*.42; wPts.push(p);
      if (k > 0 && k < n){ const b = new THREE.Mesh(new THREE.SphereGeometry(.065, 6, 4), bulbM); b.position.copy(p); grp.add(b); } }
    grp.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(wPts), wireM)); };
  // ---- Split Seaside on the Pier / Rusty's Surf Ranch (A=191..213) and The Albright (A=215..233) into two distinct coastal landmarks ----
  { const A0 = 191, A1 = 213, o0 = -41, o1 = -11;   // Seaside on the Pier / Rusty's Surf Ranch (matched to Google Places rooftop photo & 2026 satellite): white stucco & glass, ocean-blue upper rooftop terrace floor, bright turquoise rooftop bar frame, royal blue umbrellas & twin wooden corner pergolas
    bx(A0, A1, o0, o1, 0, 2.4, 0x7bc5b4); bx(A0, A1, o0, o1, 2.4, 7.2, 0xf4f5f2);
    bx(A0 - .1, A1 + .1, o0 + .1, o1 + 1.4, 7.2, 7.36, 0x2b7cd3);   // bright ocean-blue rooftop deck floor (Places photo)
    bx(A0 - .2, A1 + .2, o1 - .1, o1 + 1.4, 3.6, 3.85, 0x7a5436);
    for (let A = A0; A <= A1; A += 1.4) bx(A - .05, A + .05, o1 + 1.3, o1 + 1.4, 3.85, 4.85, 0xf4f4f0);
    bx(A0 - .1, A1 + .1, o1 + 1.3, o1 + 1.42, 4.82, 4.94, 0x7a5436);
    // turquoise rooftop bar canopy & stone bar counter (from Google Places photo)
    bx(A0 + 4, A1 - 4, o1 - 6.5, o1 - 2.2, 7.36, 8.45, 0xc9b9a6);
    for (const [bA, bo] of [[A0 + 4, o1 - 6.5], [A1 - 4, o1 - 6.5], [A0 + 4, o1 - 2.2], [A1 - 4, o1 - 2.2]]) bx(bA - .09, bA + .09, bo - .09, bo + .09, 7.36, 10.1, 0x26c6da);
    bx(A0 + 3.8, A1 - 3.8, o1 - 6.7, o1 - 2.0, 9.95, 10.18, 0x26c6da);
    northRow(A0 + 1, A1 - 1, o1, .9, 3.1, 6, 0x263f4a, 0xffffff);
    northRow(A0 + 1.5, A1 - 1.5, o1, 4.2, 6.4, 5, 0x2f4d5a, 0x7bc5b4);
    const sbCols = [0xff7043, 0x29b6f6, 0xffd54f, 0x66bb6a];
    for (let k = 0; k < 4; k++){ const sb = new THREE.Mesh(new THREE.CapsuleGeometry(.22, 1.35, 4, 8), mat(sbCols[k], .4)); const s2 = S(A0 + 3.2 + k*5.2); sb.position.set(...P3(s2, -(o1 + .18), dh(s2) + 2.1)); sb.rotation.z = .12*(k % 2 ? 1 : -1); grp.add(sb); }
    sign(A0 + 11, o1 + .22, 6.7, 9.6, .85, 'SEASIDE ON THE PIER', '#00695c', '#ffffff', 'n', 78);
    /* (no RUSTY'S SURF RANCH sign any more: Rusty's, 256 Santa Monica Pier, closed late 2024 and its space stood empty; in 2026 the council
       approved a lease for a Santa Monica Brew Works surf shack there, not open yet as far as we know. SMDP, Patch) */
    // 2026 Google satellite: royal blue umbrellas on upstairs deck terrace + two wooden corner pergola frames on east end
    solid = false;
    for (const A of [195, 200, 205, 210]) patioTable(A, o1 + 2.8, 0x1565c0);
    for (const [pA, po] of [[193, -15], [193, -34]]){ for (const [da, dd] of [[-1.6, -1.6], [1.6, -1.6], [-1.6, 1.6], [1.6, 1.6]]) bx(pA + da - .08, pA + da + .08, po + dd - .08, po + dd + .08, 7.2, 9.5, 0xa87c4f); for (let k = -1.6; k <= 1.61; k += .64) bx(pA - 1.7, pA + 1.7, po + k - .06, po + k + .06, 9.45, 9.6, 0xb88b5a); }
    stringLights(A0 + 1, o1 + 1.4, A1 - 1, o1 + 1.4, 5.2, 10); solid = true; }
  { const A0 = 215, A1 = 233, o0 = -41, o1 = -11;   // The Albright (258 Santa Monica Pier, matched to real Google Places photo!): warm off-white stucco, sloped white standing-seam metal roof, seafoam-teal wainscot & multi-pane window trim, navy THE ALBRIGHT block letters with 3 gooseneck lamps, and white-walled outdoor seafood patio with yellow umbrellas & "↓ SEAFOOD ↓" sign
    bx(A0, A1, o0, o1, 0, 5.4, 0xf3f1ea); bx(A0, A1, o0, o1 + .04, 0, 1.05, 0x6ba396);   // warm white stucco + seafoam-teal lower wainscot
    northRow(A0 + 1, A1 - 5.5, o1, 1.05, 3.25, 4, 0x263f4a, 0x6ba396);
    bx(A1 - 5.0, A1 - 1.2, o1, o1 + .14, 0, 3.25, 0x2a3b42);   // open walk-in double glass doorway on west side
    // sloped white standing-seam metal gable roof (real photo)
    { const r = new THREE.Mesh(new THREE.CylinderGeometry(.01, 12.2, 2.5, 4, 1), mat(0xe5e7e9, .55, .25)); const s = S((A0 + A1)/2); r.position.set(...P3(s, -(o0 + o1)/2, dh(s) + 6.65)); r.scale.set(1.05, 1, 1.15); r.rotation.y = Math.PI/4; grp.add(r); }
    // clean dark-navy THE ALBRIGHT lettering directly on the white stucco gable + 3 gooseneck lamps
    sign(A0 + 6.5, o1 + .16, 4.35, 5.6, 1.05, 'THE ALBRIGHT', '#f3f1ea', '#1b2b44', 'n', 72);
    for (const lgA of [A0 + 4.4, A0 + 6.5, A0 + 8.6]) bx(lgA - .08, lgA + .08, o1 + .05, o1 + .55, 4.95, 5.05, 0x3b3f44);
    solid = false;
    bx(A0 + 8, A1, o1 + 3.4, o1 + 3.65, 0, 1.05, 0xf6f6f2);   // crisp white patio enclosure wall (real photo)
    for (const A of [224, 229]) patioTable(A, o1 + 1.9, 0xf6d54a);   // sunny yellow patio umbrellas (real photo)
    sign(A1 - 3.5, o1 + 3.5, 2.45, 3.2, .48, '↓ SEAFOOD ↓', '#59554d', '#f6f4ee', 'n', 56);
    bx(A1 - 5.0, A1 - 4.9, o1 + 3.45, o1 + 3.55, 0, 2.3, 0x59554d); bx(A1 - 2.0, A1 - 1.9, o1 + 3.45, o1 + 3.55, 0, 2.3, 0x59554d);
    solid = true; }
  // ---- Bubba Gump Shrimp Co. on the north side, over the beach, from a Commons photo of its front (Sept 2022, 094): gray corrugated metal,
  //      a deep marquee over the doors whose wavy, stepped top is edged in white with marquee bulbs all round, red neon BUBBA GUMP over navy
  //      SHRIMP COMPANY on it, the same wavy white-capped parapet above with string lights, gooseneck lamps, and a round sign high on the wall.
  //      (Guesses: how wide the marquee is and where along the front it sits, the parapet's outline past the photo, the sides and back.
  //      The round sign is text only, not their logo.)
  { const A0 = 259, A1 = 277, o0 = 3, o1 = 17, gb = 0x9ea9b0, M0 = A0 + 1.2, M1 = A1 - 4.2, D = 2.6;
    const corr = (x, w, h) => { x.fillStyle = '#9ea9b0'; x.fillRect(0, 0, w, h); for (let i = 0; i < w; i += 6){ x.fillStyle = 'rgba(255,255,255,.18)'; x.fillRect(i, 0, 2, h); x.fillStyle = 'rgba(40,50,58,.22)'; x.fillRect(i + 3, 0, 2, h); } };
    const edge = (x, w, h, P, top) => { x.beginPath(); x.moveTo(0, h); for (const [u, v] of P) x.lineTo(u*w, (1 - v)*h); x.lineTo(w, h); x.closePath(); return x; };   // (a shape with a wavy, stepped top: P = [[u, v]] across, v up from the bottom)
    const wave = (pts, n = 6) => { const out = []; for (let i = 0; i < pts.length - 1; i++){ const [u0, v0, c] = pts[i], [u1, v1] = pts[i + 1]; for (let k = 0; k < n; k++){ const f = k/n; out.push([lerp(u0, u1, f), c ? lerp(v0, v1, (1 - Math.cos(f*Math.PI))/2) : (k < n/2 ? v0 : v1)]); } } out.push(pts[pts.length - 1].slice(0, 2)); return out; };   // (c: a smooth curve to the next point; else a step)
    const shaped = (W, H, pts, bulbs, draw) => canvasTex(1024, Math.round(1024*H/W), (x, w, h) => { const P = wave(pts); x.save(); edge(x, w, h, P).clip(); corr(x, w, h); draw?.(x, w, h); x.restore();
        x.strokeStyle = '#f4f4f0'; x.lineWidth = 22; x.lineJoin = 'round'; x.beginPath(); P.forEach(([u, v], i) => i ? x.lineTo(u*w, (1 - v)*h) : x.moveTo(u*w, (1 - v)*h)); x.stroke();
        if (bulbs){ x.fillStyle = '#fff3c4'; for (let i = 0; i < P.length - 1; i++){ const [u0, v0] = P[i], [u1, v1] = P[i + 1], L = Math.hypot((u1 - u0)*w, (v1 - v0)*h); for (let d = 0; d < L; d += 26){ const f = d/L; x.beginPath(); x.arc(lerp(u0, u1, f)*w, (1 - lerp(v0, v1, f))*h, 5.5, 0, TAU); x.fill(); } } } }, false);
    const face = (a, b2, off, y0, y1, tex) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(b2 - a, y1 - y0), new THREE.MeshStandardMaterial({ map: tex, transparent: true, alphaTest: .4, roughness: .55, metalness: .25, side: THREE.DoubleSide })); const s = S((a + b2)/2); m.position.set(...P3(s, -off, dh(s) + (y0 + y1)/2)); grp.add(m); return m; };
    bx(A0, A1, o0, o1, -2.5, 7.4, gb); for (let A = A0; A < A1; A += .5) bx(A, A + .05, o0 - .08, o0, -2.5, 3, 0x8e9aa2);
    // the parapet over the whole front: a long wave up on one side, then steps down, capped in white with string lights
    face(A0, A1, o0 - .06, 7.4, 10.4, shaped(A1 - A0, 3, [[0, .1, 1], [.3, .95, 0], [.42, .8, 0], [.52, .66, 1], [.62, .55, 0], [1, .55]], true));
    // the marquee: a deep box out over the doors, white underneath, its front and ends gray metal with the white bulb-lined edge
    bx(M0, M1, o0 - D, o0, 2.9, 3.25, 0xf2f2ee); for (let A = M0 + 1; A < M1; A += 2.2) bx(A, A + .25, o0 - D + .3, o0 - D + .55, 2.88, 2.9, 0xfff3d0, new THREE.MeshBasicMaterial({ color: 0xfff3d0 }));   // (the underside, with its little ceiling lights)
    face(M0, M1, o0 - D, 3.25, 6.9, shaped(M1 - M0, 3.65, [[0, .05, 0], [.04, .45, 1], [.2, .98, 0], [.27, .86, 0], [.32, .78, 1], [.5, .72, 1], [.62, .8, 0], [.72, .62, 0], [1, .62]], true, (x, w, h) => {
        x.font = "bold 92px Georgia, 'Times New Roman', serif"; x.textAlign = 'center'; x.shadowColor = '#ff4a3a'; x.shadowBlur = 14; x.fillStyle = '#e3262c'; x.fillText('BUBBA GUMP', w*.4, h*.6);
        x.shadowBlur = 0; x.font = "bold 44px Georgia, 'Times New Roman', serif"; x.fillStyle = '#1c2752'; x.fillText('S H R I M P   C O M P A N Y', w*.41, h*.76); }));
    for (const A of [M0, M1]){ bx(A - .05, A + .05, o0 - D, o0, 3.25, 6.9*.62 + 3.25*.38, gb); for (let y = 3.4; y < 5.4; y += .26){ const lb = new THREE.Mesh(new THREE.SphereGeometry(.05, 6, 4), new THREE.MeshBasicMaterial({ color: 0xfff3c4 })); const s = S(A); lb.position.set(...P3(s, -(o0 - D + .02), dh(s) + y)); grp.add(lb); } }
    // glass doors in wood frames under the marquee
    for (let A = M0 + .8; A < M1 - 1.4; A += 2.3){ bx(A, A + 2, o0 - .12, o0, 0, 2.75, 0x8a5a32); bx(A + .12, A + 1.88, o0 - .14, o0 - .1, .12, 2.62, 0x1e2a30, new THREE.MeshStandardMaterial({ color: 0x23323a, roughness: .1, metalness: .4 })); }
    // the round sign high on the wall (text only) and the gooseneck lamps along the parapet's wave
    { const s = S(A0 + 7), lg = new THREE.Mesh(new THREE.CircleGeometry(1.1, 32), new THREE.MeshBasicMaterial({ map: canvasTex(256, 256, (x, w, h) => { x.fillStyle = '#9b1c22'; x.beginPath(); x.arc(128, 128, 127, 0, TAU); x.fill(); x.fillStyle = '#f6f1e6'; x.beginPath(); x.arc(128, 128, 112, 0, TAU); x.fill(); x.fillStyle = '#3d7fb8'; x.fillRect(16, 150, 224, 60);
        x.textAlign = 'center'; x.fillStyle = '#c62828'; x.font = "bold 44px Georgia, serif"; x.fillText('BUBBA GUMP', 128, 128); x.fillStyle = '#1c2752'; x.font = "bold 26px Georgia, serif"; x.fillText('SHRIMP CO.', 128, 190); }, false), transparent: true }));
      lg.position.set(...P3(s, -(o0 - .1), dh(s) + 8.1)); grp.add(lg); }
    for (const [A, y] of [[A0 + 2.2, 8.3], [A0 + 3.6, 9.3], [A0 + 5.3, 10.1], [A0 + 8.6, 10.1], [A0 + 10.4, 9.3]]){ const s = S(A); bx(A - .03, A + .03, o0 - .6, o0, y - .05, y + .02, 0x3a4248); const sh = new THREE.Mesh(new THREE.ConeGeometry(.28, .22, 12, 1, true), mat(0x3a4248)); sh.position.set(...P3(s, -(o0 - .6), dh(s) + y - .15)); grp.add(sh); const bl = new THREE.Mesh(new THREE.CircleGeometry(.2, 10), new THREE.MeshBasicMaterial({ color: 0xfff3c4 })); bl.rotation.x = Math.PI/2; bl.position.set(...P3(s, -(o0 - .6), dh(s) + y - .26)); grp.add(bl); }
    for (let A = 260; A < 283; A += 2) bx(A, A + .08, 22.6, 22.7, 0, 1, 0x1f2d5a); bx(260, 283, 22.6, 22.7, .95, 1.05, 0x1f2d5a);
    // Bubba Gump ocean-view north patio tables, red/navy umbrellas, string lights + iconic Forrest Gump bench photo spot out front
    solid = false;
    for (const A of [262.5, 267.5, 272.5, 277.5]) patioTable(A, 19.6, A % 2 ? 0xc62828 : 0x1f2d5a);
    stringLights(260, 22.4, 282, 22.4, 3.3, 10);
    // Forrest Gump bench: weathered timber bench + leather suitcase + white box of chocolates + RUN/STOP sign out front
    bx(262.4, 264.6, 1.3, 1.9, .42, .5, 0x8d6e63); bx(262.4, 264.6, 1.82, 1.92, .5, 1.08, 0x8d6e63);
    bx(262.7, 263.25, 1.4, 1.75, .5, .92, 0x5d4037);   // brown suitcase on bench
    bx(263.45, 263.82, 1.45, 1.72, .5, .64, 0xf7f5ef);   // white box of chocolates
    cyl(265.1, 1.6, 0, .04, 1.5, 0x37474f, 6); sign(265.1, 1.55, 1.65, 1.05, .52, 'RUN FORREST', '#1565c0', '#ffffff', 's', 56);
    solid = true;
    for (const A of [A0 + 2, A1 - 2]){ cyl(A, (o0 + o1)/2, 8.6, .04, 3, 0xdddddd, 6); const f = new THREE.Mesh(new THREE.PlaneGeometry(1.2, .7), new THREE.MeshBasicMaterial({ map: canvasTex(60, 36, (x, w, h) => { for (let i = 0; i < 7; i++){ x.fillStyle = i % 2 ? '#fff' : '#b22234'; x.fillRect(0, i*h/7, w, h/7); } x.fillStyle = '#3c3b6e'; x.fillRect(0, 0, w*.4, h*.55); }, false), side: THREE.DoubleSide })); const s = S(A); f.position.set(...P3(s + .6, -(o0 + o1)/2, dh(s) + 11.2)); grp.add(f); } }
  // ---- the police substation and Blazing Saddles bike rentals: white with a navy base band, red door frames, a sweeping blue canopy + parked bikes
  { const A0 = 268, A1 = 292, o0 = -43, o1 = -12;
    bx(A0, A1, o0, o1, 0, 4.4, 0xf6f6f2); bx(A0, A1, o1 - .05, o1 + .05, 0, .7, 0x1f2d5a);
    for (const A of [A0 + 3, A0 + 10, A1 - 6]) bx(A, A + 1.6, o1 + .02, o1 + .12, .7, 3, 0xc62828);
    { const c = new THREE.Mesh(new THREE.CylinderGeometry(3, 3, A1 - A0, 16, 1, true, 0, Math.PI/2), mat(0x1565c0)); const s = S((A0 + A1)/2); c.position.set(...P3(s, -o1 - 1.2, dh(s) + 2.8)); c.rotation.z = Math.PI/2; grp.add(c); }
    sign(A0 + 7, o1 + 1, 4, 6, .6, 'SANTA MONICA POLICE', '#1565c0', '#ffffff', 'n', 80); sign(A1 - 4, o1 + 1, 4, 6.4, .6, 'BLAZING SADDLES · BIKES', '#1565c0', '#ffeb3b', 'n', 70);
    cyl(A0 + 6, o1 + 1.4, 0, .25, 1.6, 0x1565c0, 8);
    // parked row of colorful beach cruisers + red surrey canopy bike outside Blazing Saddles
    solid = false;
    const bCols = [0xe53935, 0x1e88e5, 0xfdd835, 0x26a69a, 0xff7043];
    for (let k = 0; k < 5; k++){ const A = A1 - 10 + k*1.15, o = o1 + 1.4, s2 = S(A);
      for (const dw of [-.42, .42]){ const wh = new THREE.Mesh(new THREE.TorusGeometry(.32, .04, 6, 12), mat(0x222222)); wh.position.set(...P3(s2, -(o + dw), dh(s2) + .34)); wh.rotation.y = Math.PI/2; grp.add(wh); }
      bx(A - .05, A + .05, o - .4, o + .4, .58, .72, bCols[k]); bx(A - .22, A + .22, o + .32, o + .38, .92, .98, 0x333333); }
    // red 4-wheel surrey bike with striped sun canopy
    bx(A1 - 3.6, A1 - 1.4, o1 + .7, o1 + 2.1, .35, .55, 0xc62828); bx(A1 - 3.6, A1 - 1.4, o1 + .7, o1 + 2.1, 1.95, 2.08, 0xfdd835);
    for (const [da, dd] of [[-3.5, .75], [-1.5, .75], [-3.5, 2.05], [-1.5, 2.05]]) bx(A1 + da, A1 + da + .06, o1 + dd, o1 + dd + .06, .55, 1.95, 0xc62828);
    solid = true; }
  // restrooms (olive block), the Oatman Rock Shop kiosk on the north rail (solid counter so players can't walk inside), coin binoculars and dolphin statue
  bx(293, 300, -43, -17, 0, 3.6, 0x8a8a5c); sign(296.5, -17, 3, 4, .5, 'RESTROOMS', '#8a8a5c', '#ffffff', 'n');
  { bx(300, 308, 2, 5, 0, 1.05, 0x1565c0); LAND_BOXES.push([S(308), -5, S(300), -2, dh(S(304)) + 2.6, dh(S(304)) - 1.5]);
    for (const [A, o] of [[300.2, 2.2], [307.8, 2.2], [300.2, 4.8], [307.8, 4.8]]) bx(A, A + .12, o, o + .12, 1, 2.6, 0xffffff); bx(299.6, 308.4, 1.7, 5.3, 2.6, 2.75, 0xffffff); sign(304, 1.6, 2.2, 3.6, .4, 'OATMAN ROCK SHOP', '#ffffff', '#1565c0', 's', 60); }
  for (const A of [240, 250, 296]){ cyl(A, 4.4, 0, .05, 1.1, 0x607d8b, 6); bx(A - .15, A + .15, 4.2, 4.6, 1.1, 1.4, 0x455a64); }
  { const s = S(285), d = new THREE.Group(), bm = mat(0x7d8a8f, .35, .6), body = new THREE.Mesh(new THREE.SphereGeometry(.4, 14, 10), bm); body.scale.set(2.1, .8, .8); d.add(body); const fin = new THREE.Mesh(new THREE.ConeGeometry(.2, .45, 6), bm); fin.position.set(0, .45, 0); d.add(fin); const tail = new THREE.Mesh(new THREE.BoxGeometry(.1, .5, .7), bm); tail.position.set(-.9, .15, 0); d.add(tail);
    d.rotation.z = .5; d.position.set(...P3(s, -2, dh(s) + 1.25)); grp.add(d); cyl(285, 2, 0, .35, .6, 0x9e9e9e, 10); }
  // ---- Pier Burger (330, Commons photo Sept 2022, 095: raspberry-red walls, white board siding, sloped striped awning, PierBurger on steel frame,
  //      Last Burger on Land + Route 66 shield, gooseneck lamps, giant soft-serve cone on corner, patio tables) and Marlene's Beachcomber ----
  { const RR = 0x9f1f3d, F = -11, flat = (A, y, w, h, tex, off = F + .06) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex, transparent: true, side: THREE.DoubleSide })); const s = S(A); m.position.set(...P3(s, -off, dh(s) + y)); m.rotation.y = Math.PI; grp.add(m); return m; };
    bx(314, 323, -33, F, 0, 4.4, RR); bx(313.9, 323.1, -33.1, F + .1, 4.4, 4.56, 0x2e2e30);
    for (const [a, b] of [[314.35, 316.65], [319.3, 322.65]]){ bx(a, b, F, F + .05, .3, 2.75, 0xf6f4ee); for (let y = .52; y < 2.7; y += .22) bx(a, b, F + .05, F + .07, y, y + .025, 0xc9c6bf); }
    bx(314.6, 316.4, F + .02, F + .1, 1.1, 2.4, RR); bx(314.75, 316.25, F + .1, F + .12, 1.22, 2.28, 0x24282c); bx(320.05, 321.9, F + .02, F + .1, 1.08, 2.42, RR); bx(320.15, 321.8, F + .1, F + .12, 1.18, 2.32, 0xfff0c8, new THREE.MeshBasicMaterial({ color: 0xfff0c8 }));
    bx(320, 322, F + .1, F + .45, 1.05, 1.11, 0xcfd8dc); bx(316.75, 317.6, F, F + .12, 0, 2.5, 0xf1f1ee); bx(316.85, 317.5, F + .12, F + .14, .25, 2.35, 0x2b3238); bx(317.65, 318.85, F - .02, F + .03, 0, 2.55, 0x1a1414);
    flat(315.5, 1.55, 1.5, .26, labelTex('Burgers and Fries', '#ffffff', '#b3122e', 512, 90, 44), F + .14); flat(321, 2.62, 1.6, .32, labelTex('MENU · MENU · MENU', '#ffffff', '#b3122e', 512, 100, 40), F + .14); flat(318.2, 2.95, .5, .2, labelTex('330', '#9f1f3d', '#ffffff', 256, 100, 70), F + .12);
    { const st = canvasTex(256, 16, (x, w) => { for (let k = 0; k < 16; k++){ x.fillStyle = k % 2 ? '#f6f4ee' : '#c8243c'; x.fillRect(k*w/16, 0, w/16 + 1, 16); } }, false), am = new THREE.MeshStandardMaterial({ map: st, roughness: .85 });
      const D = 1.35, rise = .7, L = Math.hypot(D, rise), s = S(318.55), aw = new THREE.Mesh(new THREE.BoxGeometry(8.7, .05, L), am); aw.position.set(...P3(s, -(F + D/2), dh(s) + 3.55 - rise/2)); aw.rotation.x = -Math.atan2(rise, D); grp.add(aw);
      const va = new THREE.Mesh(new THREE.BoxGeometry(8.7, .26, .04), am); va.position.set(...P3(s, -(F + D), dh(s) + 3.55 - rise - .12)); grp.add(va); }
    for (const A of [315.3, 321.9]) bx(A, A + .06, F, F + .06, 4.4, 6.9, 0x1c1c1c); bx(315.3, 321.96, F, F + .06, 6.85, 6.92, 0x1c1c1c); for (let A = 315.3; A < 321.9; A += 1.1) bx(A, A + .04, F + .01, F + .05, 4.4, 6.9, 0x1c1c1c);
    bx(315.6, 321.6, F, F + .1, 3.75, 4.55, 0xa52342); flat(318.6, 4.15, 5.6, .6, canvasTex(700, 75, (x, w, h) => { x.font = "italic 52px 'Brush Script MT', 'Snell Roundhand', cursive"; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#f4ead2'; x.fillText('Last Burger on Land', w/2, h/2 + 3); }, false), F + .12);
    flat(321.2, 4.0, .62, .62, canvasTex(128, 128, (x) => { x.fillStyle = '#f4ead2'; x.strokeStyle = '#7a1028'; x.lineWidth = 7; x.beginPath(); x.moveTo(14, 14); x.lineTo(114, 14); x.lineTo(110, 70); x.quadraticCurveTo(100, 108, 64, 122); x.quadraticCurveTo(28, 108, 18, 70); x.closePath(); x.fill(); x.stroke();
      x.fillStyle = '#7a1028'; x.font = 'bold 18px sans-serif'; x.textAlign = 'center'; x.fillText('ROUTE', 64, 38); x.font = 'bold 52px sans-serif'; x.fillText('66', 64, 92); }, false), F + .16);
    flat(318.4, 5.75, 6.9, 2.1, canvasTex(1024, 312, (x, w, h) => { x.textAlign = 'center'; x.textBaseline = 'alphabetic'; x.lineJoin = 'round'; const go = (str, px, X, Y) => { x.font = `bold ${px}px 'Georgia', 'Times New Roman', serif`; x.lineWidth = 22; x.strokeStyle = '#b3122e'; x.strokeText(str, X, Y); x.fillStyle = '#f4ead2'; x.fillText(str, X, Y); };
      go('P', 210, 120, 250); go('ier', 130, 255, 270); go('B', 210, 470, 250); go('urger', 130, 715, 278); }, false), F + .14);
    for (const [A, dir] of [[314.4, -1], [322.8, 1]]){ bx(A - .03, A + .03, F, F + .5, 4.62, 4.68, 0x1c1c1c); cyl(A, F + .55, 4.42, .2, .22, 0x1c1c1c, 10, .05); }
    { const s = S(314.2), o = F + .55, cone = new THREE.Mesh(new THREE.ConeGeometry(.42, 1.2, 14), mat(0xd9a45a)); cone.rotation.x = Math.PI; cone.position.set(...P3(s, -o, dh(s) + 3.3)); grp.add(cone);
      for (let k = 0; k < 4; k++){ const r = .48 - k*.11, sw = new THREE.Mesh(new THREE.TorusGeometry(r, .17 - k*.02, 8, 18), mat(0xf6efdc)); sw.rotation.x = Math.PI/2; sw.position.set(...P3(s, -o, dh(s) + 4.0 + k*.24)); grp.add(sw); }
      const tip = new THREE.Mesh(new THREE.ConeGeometry(.12, .3, 10), mat(0xf6efdc)); tip.position.set(...P3(s, -o, dh(s) + 4.95)); grp.add(tip); bx(313.6, 314, F + .5, F + .62, 3.95, 4.05, 0x8a8a88); }
    solid = false; patioTable(316.2, -8.2, 0xc62828); patioTable(320.6, -8.2, 0xc62828); solid = true;
    // Marlene's Beachcomber: warm coastal boutique with display windows & blue/white valanced awning
    bx(323, 332, -30, -11, 0, 3.9, 0xf4f2ea); bx(323, 332, -11.04, -10.9, 3.7, 3.98, 0x1565c0);
    for (const A of [324.2, 327.8]) bx(A, A + 2.6, -11.02, -10.9, .6, 2.55, 0xd8eef8, new THREE.MeshStandardMaterial({ color: 0x90caf9, emissive: 0xffe4b2, emissiveIntensity: .35, roughness: .15 }));
    for (let k = 0; k < 8; k++){ bx(323.5 + k*1.05, 324.55 + k*1.05, -11.0, -9.5, 2.6, 2.74, k % 2 ? 0xffffff : 0x1565c0); bx(323.5 + k*1.05, 324.55 + k*1.05, -9.56, -9.48, 2.38, 2.62, k % 2 ? 0xffffff : 0x1565c0); }
    sign(327.5, -10.85, 3.3, 6.2, .58, "MARLENE'S BEACHCOMBER", '#1565c0', '#ffffff', 'n', 60); }
  // ---- Playland Arcade: white with blue trim, a teal lattice frieze and little gables
  { const A0 = 332, A1 = 356, o0 = -45, o1 = -10; buildPlayland(grp, bx, S, dh, P3, A0, A1, o0, o1); bx(A0, A1, o1 - .05, o1 + .1, 4.4, 5.4, 0x26a69a); for (let A = A0; A < A1; A += .8) bx(A, A + .1, o1 + .1, o1 + .2, 4.4, 5.4, 0xf6f6f2);
    /* (Dec 2026, from a Commons photo of the front (Sept 2022, 099): one big white gable with teal dentil trim along its edges and PLAYLAND in
       outlined letters, and under it the red SKEE BALL & PRIZES sign with its green banner and stars between two blue posts with pointed caps
       and stars. Guesses: the gable's width and height, ARCADE hidden behind the sign, what's either side of it.) */
    { const Ac = 344, W = 15, H0 = 5.4, H1 = 9.4, s = S(Ac), sh = new THREE.Shape([new THREE.Vector2(-W/2, 0), new THREE.Vector2(W/2, 0), new THREE.Vector2(0, H1 - H0)]), ge = new THREE.ExtrudeGeometry(sh, { depth: .3, bevelEnabled: false });
      const gm = new THREE.Mesh(ge, mat(0xf6f6f2)); gm.position.set(...P3(s, -(o1 + .05), dh(s) + H0)); gm.rotation.y = Math.PI; grp.add(gm);
      const L = Math.hypot(W/2, H1 - H0), ang = Math.atan2(H1 - H0, W/2); for (const k of [-1, 1]){ const tr = new THREE.Mesh(new THREE.BoxGeometry(L + .4, .5, .5), mat(0x2bb3a8)); tr.position.set(...P3(s + k*W/4, -(o1 + .35), dh(s) + (H0 + H1)/2 + .1)); tr.rotation.z = -k*ang; grp.add(tr); const dn = new THREE.Mesh(new THREE.BoxGeometry(L, .14, .55), mat(0x1f5fb0)); dn.position.set(...P3(s + k*W/4 - k*.12, -(o1 + .35), dh(s) + (H0 + H1)/2 - .2)); dn.rotation.z = -k*ang; grp.add(dn); }   // (the teal trim, a blue line of dentils under it)
      const lt = new THREE.Mesh(new THREE.PlaneGeometry(6.4, 1.1), new THREE.MeshBasicMaterial({ transparent: true, map: canvasTex(1024, 176, (x, w, h) => { x.font = "italic 900 150px 'Arial Black', Impact, sans-serif"; x.textAlign = 'center'; x.lineWidth = 10; x.strokeStyle = '#7d8a96'; x.strokeText('PLAYLAND', w/2, 145); x.fillStyle = '#f4f6f8'; x.fillText('PLAYLAND', w/2, 145); }, false) })); lt.position.set(...P3(s, -(o1 + .4), dh(s) + 7.55)); lt.rotation.y = Math.PI; grp.add(lt);
      const sk = new THREE.Mesh(new THREE.PlaneGeometry(5.2, 1.9), new THREE.MeshBasicMaterial({ map: canvasTex(1024, 374, (x, w, h) => { x.fillStyle = '#1f4fb0'; x.beginPath(); x.moveTo(0, 60); x.lineTo(w/2, 0); x.lineTo(w, 60); x.lineTo(w, h); x.lineTo(0, h); x.closePath(); x.fill(); x.fillStyle = '#dc3b33'; x.beginPath(); x.moveTo(14, 70); x.lineTo(w/2, 14); x.lineTo(w - 14, 70); x.lineTo(w - 14, h - 14); x.lineTo(14, h - 14); x.closePath(); x.fill();
          x.fillStyle = '#3cb08a'; x.fillRect(250, 70, 524, 96); x.fillStyle = '#1f3f9a'; x.textAlign = 'center'; x.font = "bold 80px 'Trebuchet MS', sans-serif"; x.fillText('SKEE BALL', w/2, 148); x.fillStyle = '#ffffff'; x.font = 'bold 70px Georgia, serif'; x.fillText('&', w/2, 222);
          x.font = "900 120px Georgia, serif"; x.lineWidth = 10; x.strokeStyle = '#1f3f9a'; x.strokeText('PRIZES', w/2, 336); x.fillStyle = '#f6d23a'; x.fillText('PRIZES', w/2, 336);
          const star = (cx, cy, r, col) => { x.fillStyle = col; x.beginPath(); for (let k = 0; k < 10; k++){ const a = -Math.PI/2 + k*Math.PI/5, q = k % 2 ? r*.42 : r; x.lineTo(cx + Math.cos(a)*q, cy + Math.sin(a)*q); } x.fill(); };
          for (const [cx, cy, c] of [[90, 150, '#ffffff'], [150, 200, '#1f3f9a'], [70, 250, '#ffffff'], [930, 150, '#ffffff'], [880, 210, '#1f3f9a'], [950, 260, '#ffffff'], [200, 120, '#ffffff'], [830, 120, '#ffffff']]) star(cx, cy, 22, c); }, false) }));
      sk.position.set(...P3(s, -(o1 + .45), dh(s) + 5.3)); sk.rotation.y = Math.PI; grp.add(sk);
      for (const k of [-1, 1]){ const A = Ac + k*3.1; bx(A - .22, A + .22, o1 + .15, o1 + .6, 0, 6.9, 0x1f5fb0); const cap = new THREE.Mesh(new THREE.ConeGeometry(.4, .7, 4), mat(0x1f5fb0)); const sa = S(A); cap.position.set(...P3(sa, -(o1 + .38), dh(sa) + 7.25)); cap.rotation.y = Math.PI/4; grp.add(cap); bx(A - .3, A + .3, o1 + .1, o1 + .65, 6.2, 6.45, 0x2bb3a8); } }
    // skip opaque window boxes over Playland's two open walk-in doorways (A0+3..A0+6 and A1-6..A1-3) and frame them with glowing entrance signs
    for (let A = A0 + 1; A < A1 - 1; A += 3){ const inDoor = (A + 2.2 > A0 + 2.8 && A < A0 + 6.2) || (A + 2.2 > A1 - 6.2 && A < A1 - 2.8); if (!inDoor) bx(A, A + 2.2, o1 + .02, o1 + .1, .2, 3.4, 0x26323a); }
    for (const dA of [A0 + 4.5, A1 - 4.5]) sign(dA, o1 + .25, 3.55, 2.8, .42, 'ARCADE ENTRANCE', '#141028', '#00e5ff', 'n', 48);
    for (let A = A0; A <= A1; A += 3) bx(A, A + .2, o1 + .1, o1 + .3, 0, 4.4, 0x1565c0);
    sign(337, o1 + .35, 3.95, 3.6, .4, 'Kiddie Rides', '#f6f6f2', '#c62828', 'n', 60); }
  // (the trapeze school's rig stood here until March 2026, when the school moved to Santa Monica Airport)
  // ---- Snackville & Pier Gear / Funnel Cakes (matched to Google Street View & 2026 satellite imagery!):
  //      East bay = Pier Gear (deep purple facade, navy awning, surfboard sign, yellow curb bumper & spinner racks);
  //      Next bay = Funnel Cakes / Cosmic Funnel Cake (bright yellow facade, green sloped parapet, blue-and-white striped awning);
  //      Patio = royal blue & golden yellow umbrellas (2026 satellite) ----
  { const A0 = 386, A1 = 415, o0 = -27.5, o1 = -11;
    bx(A0, A0 + 7.2, o0, o1, 0, 5.2, 0x3b1f6e);     // Pier Gear deep purple bay (Street View)
    bx(A0 + 7.2, A0 + 14.4, o0, o1, 0, 5.2, 0xf2c21a); // Funnel Cakes bright yellow bay (Street View)
    bx(A0 + 7.2, A0 + 14.4, o0, o1, 5.2, 6.8, 0x0d7a3e); // emerald-green sloped upper parapet (Street View)
    bx(A0 + 14.4, A1, o0, o1, 0, 5.2, 0xe86512);    // Smashies / Coffee Bean bays
    bx(A0 - .22, A1 + .22, o0 - .22, o1 + .22, 5.12, 5.36, 0xf7f4eb);
    bx(A0 + 14.4, A1, o0, o0 + 3.2, 5.36, 6.75, 0x4527a0); bx(A0 + 14.3, A1 + .12, o0 - .1, o0 + 3.3, 6.72, 6.92, 0xffd54f);
    // coastal surf wave mural panel along the east frieze
    const waveMural = canvasTex(512, 96, (x, w, h) => { const gr = x.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#00838f'); gr.addColorStop(1, '#26c6da'); x.fillStyle = gr; x.fillRect(0, 0, w, h);
      x.fillStyle = '#ffd54f'; x.beginPath(); x.arc(w*.82, h*.4, 24, 0, TAU); x.fill();
      x.fillStyle = '#e0f7fa'; x.beginPath(); x.moveTo(0, h); for (let u = 0; u <= w; u += 16) x.lineTo(u, h*.58 + Math.sin(u/24)*12); x.lineTo(w, h); x.closePath(); x.fill();
      x.fillStyle = '#006064'; x.beginPath(); x.moveTo(0, h); for (let u = 0; u <= w; u += 16) x.lineTo(u, h*.76 + Math.cos(u/20)*9); x.lineTo(w, h); x.closePath(); x.fill(); }, false);
    { const mE = new THREE.Mesh(new THREE.PlaneGeometry(o1 - o0 - .6, 1.0), new THREE.MeshBasicMaterial({ map: waveMural })); const sE = S(A0 - .14); mE.position.set(...P3(sE, -(o0 + o1)/2, dh(sE) + 4.45)); mE.rotation.y = Math.PI/2; grp.add(mE); }
    // north stands: Pier Gear (purple + navy awning + wooden surfboard sign), Funnel Cakes (yellow + blue/white awning), Smashies Burger, The Coffee Bean
    const litWin = new THREE.MeshBasicMaterial({ color: 0xfff1cc });
    for (const [k, [n, bg, fg, aHex, altHex]] of [['PIER GEAR', '#b86b28', '#fff8e1', 0x1b3668, 0x1b3668], ['FUNNEL CAKES', '#1246a8', '#ffffff', 0x1246a8, 0xffffff], ['Smashies Burger', '#c62828', '#fff', 0xc62828, 0xffffff], ['The Coffee Bean', '#4e342e', '#fff', 0x4e342e, 0xffffff]].entries()){
      const a = A0 + .8 + k*7.1;
      bx(a, a + 5.8, o1 + .02, o1 + .14, 1.05, 2.75, 0, litWin);
      bx(a - .05, a + 5.85, o1, o1 + .55, .98, 1.08, 0xcfd8dc);
      bx(a + .1, a + 5.7, o1 + .02, o1 + .18, 0, .98, 0xf2eee4);
      for (let j = 0; j < 6; j++){ const ja = a + j*5.8/6; bx(ja, ja + 5.8/6, o1 + .05, o1 + 1.5, 2.86, 2.98, j % 2 ? altHex : aHex); bx(ja, ja + 5.8/6, o1 + 1.44, o1 + 1.52, 2.66, 2.88, j % 2 ? altHex : aHex); }
      sign(a + 2.9, o1 + .22, 3.65, 5.6, .78, n, bg, fg, 'n', k < 2 ? 72 : 54); }
    // Pier Gear street-view details: yellow curb bumper, steel queue guardrail & postcard spinner racks out front
    solid = false;
    bx(A0 + .4, A0 + 7.0, o1 + 2.1, o1 + 2.35, 0, .22, 0xf2c21a);
    for (let rk = 0; rk < 3; rk++) bx(A0 + 1.2 + rk*1.3, A0 + 1.9 + rk*1.3, o1 + 1.2, o1 + 1.85, .2, 1.65, rk % 2 ? 0x1e88e5 : 0xd84315);
    solid = true;
    sign((A0 + 14.4 + A1)/2, o0 + 3.35, 6.1, 10.5, .95, 'SNACKVILLE AT PACIFIC PARK', '#4527a0', '#ffeb3b', 'n', 62);
    // east stands facing the main pier approach: Dippin' Dots, Chicken Shack & eegee's, Scoops Creamery, Wetzel's Pretzels, Churrita Churros (peach-pink facade + teal sign backing from real Places photo!)
    for (const [k, [n, bg, fg, aHex]] of [["Dippin' Dots", '#1565c0', '#fff', 0x1565c0], ["Chicken Shack", '#d84315', '#fff', 0xd84315], ['Scoops Creamery', '#ec407a', '#fff', 0xec407a], ["Wetzel's Pretzels", '#0d47a1', '#ffeb3b', 0x0d47a1], ['CHURRITA CHURROS', '#189c8a', '#ffffff', 0xf2b59b]].entries()){
      const o = o1 - .8 - k*3.15;
      if (k === 4) bx(A0 - .04, A0 + .6, o - 2.95, o + .15, 0, 5.1, 0xf2b59b);   // Churrita Churros peach-pink corner facade (real photo)
      bx(A0 - .14, A0 - .02, o - 2.75, o, 1.05, 2.68, 0, litWin);
      bx(A0 - .52, A0, o - 2.8, o + .05, .98, 1.08, 0xcfd8dc);
      bx(A0 - .16, A0 - .02, o - 2.75, o, 0, .98, k === 4 ? 0xf6dcd2 : 0xf2eee4);
      for (let j = 0; j < 4; j++){ const jo = o - j*2.75/4; bx(A0 - 1.35, A0 - .05, jo - 2.75/4, jo, 2.82, 2.94, j % 2 ? 0xffffff : aHex); bx(A0 - 1.38, A0 - 1.3, jo - 2.75/4, jo, 2.62, 2.84, j % 2 ? 0xffffff : aHex); }
      sign(A0 - .22, o - 1.38, 3.55, 2.85, k === 4 ? .75 : .48, n, bg, fg, 'e', k === 4 ? 48 : 42); }
    // Snackville outdoor dining plaza: royal blue & golden yellow umbrellas matching 2026 Google satellite!
    solid = false;
    for (const [A, o, c] of [[390, -7.8, 0x1565c0], [396, -7.8, 0xfbc02d], [402, -7.8, 0x1565c0], [408, -7.8, 0xfbc02d], [381.5, -15, 0x1565c0], [381.5, -22, 0xfbc02d]]) patioTable(A, o, c);
    stringLights(A0, o1 + 1.5, A1, o1 + 1.5, 4.4, 12); stringLights(A0 - 1.5, o0 + 1, A0 - 1.5, o1 - 1, 4.4, 8);
    solid = true; }
  // ---- Midway Games: classic boardwalk carnival pavilion with striped awnings, chasing marquee bulbs on all 4 sides, themed east/north walls & 3D booth props ----
  { const A0 = 386, A1 = 415, o0 = -45, o1 = -30.5;
    bx(A0, A1, o0, o1, 0, 4.6, 0x2478b5); bx(A0 - .25, A1 + .25, o0 - .25, o1 + .25, 4.6, 5.05, 0xf7f5ef);
    bx(A0 - .28, A1 + .28, o0 - .28, o1 + .28, 4.54, 4.64, 0xc62828);   // red carnival cornice stripe
    for (let a = A0 + .8; a < A1 - 1.5; a += 2.2) for (let o = o0 + .8; o < o1 - 1.5; o += 1.6) bx(a, a + 2, o, o + 1.4, 5.08, 5.2, 0x1a2c4a);   // rooftop solar panels
    // chasing warm carnival marquee bulbs outlining all four sides of the parapet (glows vividly at night!)
    for (let a = A0; a <= A1; a += 1.2) for (const o of [o0 - .3, o1 + .3]){ const b = new THREE.Mesh(new THREE.SphereGeometry(.075, 6, 4), bulbM); const s2 = S(a); b.position.set(...P3(s2, -o, dh(s2) + 4.82)); grp.add(b); }
    for (let o = o0; o <= o1; o += 1.2) for (const a of [A0 - .3, A1 + .3]){ const b = new THREE.Mesh(new THREE.SphereGeometry(.075, 6, 4), bulbM); const s2 = S(a); b.position.set(...P3(s2, -o, dh(s2) + 4.82)); grp.add(b); }
    // carnival mural & bold signage on the previously blank EAST and NORTH walls facing the main pier walkway!
    const midBanner = (w, h, txt, sub) => canvasTex(w, h, (x, cw, ch) => {
      for (let i = 0; i < 16; i++){ x.fillStyle = i % 2 ? '#1565c0' : '#1e88e5'; x.fillRect(i*cw/16, 0, cw/16 + 1, ch); }
      x.strokeStyle = '#ffeb3b'; x.lineWidth = 10; x.strokeRect(10, 10, cw - 20, ch - 20);
      x.fillStyle = '#c62828'; x.fillRect(28, 24, cw - 56, ch*.52);
      x.fillStyle = '#ffeb3b'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = '900 72px Nunito, Arial, sans-serif'; x.fillText(txt, cw/2, ch*.42);
      x.fillStyle = '#ffffff'; x.font = '800 34px Nunito, Arial, sans-serif'; x.fillText(sub, cw/2, ch*.78); }, false);
    { const mE = new THREE.Mesh(new THREE.PlaneGeometry(12.2, 2.5), new THREE.MeshBasicMaterial({ map: midBanner(1024, 210, 'MIDWAY GAMES', 'WIN GIANT PLUSH · $5 A PLAY!') })); const sE = S(A0 - .14); mE.position.set(...P3(sE, -(o0 + o1)/2, dh(sE) + 3.05)); mE.rotation.y = Math.PI/2; grp.add(mE);
      const mN = new THREE.Mesh(new THREE.PlaneGeometry(16, 2.1), new THREE.MeshBasicMaterial({ map: midBanner(1024, 150, 'PACIFIC PARK MIDWAY', 'RING TOSS · HOOPS · BALLOON POP · WATER RACE') })); const sN = S((A0 + A1)/2); mN.position.set(...P3(sN, -(o1 + .14), dh(sN) + 3.15)); mN.rotation.y = Math.PI; grp.add(mN); }
    // striped carnival awnings along east & north sides too so it reads as a true boardwalk midway from every angle
    for (let k = 0; k < 10; k++){ const o = o0 + .8 + k*1.3; bx(A0 - 1.4, A0 - .05, o, o + 1.3, 1.95, 2.08, k % 2 ? 0xffffff : 0xc62828); }
    for (let k = 0; k < 16; k++){ const a = A0 + .8 + k*1.7; bx(a, a + 1.7, o1 + .05, o1 + 1.4, 2.05, 2.18, k % 2 ? 0xffeb3b : 0xc62828); }
    sign((A0 + A1)/2, o0 - .3, 4.15, 13, .95, 'MIDWAY GAMES', '#c62828', '#ffeb3b', 's', 78);
    MIDWAY.forEach((M2, k) => { const a = A0 + 1 + k*2.8;
      bx(a, a + 2.4, o0 - .14, o0 - .02, .95, 2.95, 0x162638);
      bx(a - .1, a + 2.5, o0 - .95, o0, .9, 1.06, 0xf7f5ef);   // counter
      bx(a - .08, a + 2.48, o0 - .96, o0 - .88, .1, .9, k % 2 ? 0xc62828 : 0xffd54f);   // striped booth skirt
      // striped carnival canopy over each game booth
      for (let s = 0; s < 4; s++){ bx(a + s*.6, a + (s + 1)*.6, o0 - 1.4, o0, 3.02, 3.14, s % 2 ? 0xffffff : 0xc62828); }
      // hanging plush prizes + 3D game props inside booth (hoop / bottles / balloons)
      for (let j = 0; j < 5; j++) bx(a + .1 + j*.45, a + .45 + j*.45, o0 - .12, o0, 2.35, 2.75, [0xe53935, 0xfdd835, 0x1e88e5, 0x43a047, 0xf06292][(j + k) % 5]);
      if (k % 3 === 0){ bx(a + .8, a + 1.6, o0 - .15, o0 - .08, 1.6, 2.15, 0xffffff); const rp = new THREE.Mesh(new THREE.TorusGeometry(.22, .03, 6, 12), mat(0xff5722)); rp.rotation.x = Math.PI/2; rp.position.set(...P3(S(a + 1.2), -(o0 - .32), dh(S(a + 1.2)) + 1.72)); grp.add(rp); }   // basketball hoop
      else if (k % 3 === 1){ for (let b = 0; b < 3; b++) cyl(a + .85 + b*.32, o0 - .45, 1.06, .08, .28, 0xffffff, 8); cyl(a + 1.18, o0 - .45, 1.34, .08, .28, 0xffffff, 8); }   // milk bottle pyramid
      else { for (let b = 0; b < 6; b++){ const bl = new THREE.Mesh(new THREE.SphereGeometry(.11, 8, 6), mat([0xff1744, 0xffea00, 0x00e676, 0x2979ff][b % 4])); bl.position.set(...P3(S(a + .45 + (b % 3)*.7), -(o0 - .18), dh(S(a + 1.2)) + 1.45 + Math.floor(b/3)*.45)); grp.add(bl); } }   // balloon dart board
      sign(a + 1.2, o0 - .34, 3.45, 2.35, .44, M2[0], ['#e53935', '#f9a825', '#2e7d32', '#7b1fa2', '#e65100'][k % 5], '#ffffff', 's', 40); PIER_DO.push(['midway:' + k, a + 1.2, o0 - 1.8, 1.5, M2[1] + ' ' + M2[0]]); }); }
  // ---- Pacific Park's front gate, with Inkie the octopus sitting on top
  { const A0 = 416, A1 = 425; bx(A0, A0 + 1, -35, -10, 0, 5.6, 0x7b1fa2); bx(A1 - 1, A1, -35, -10, 0, 5.6, 0x7b1fa2); bx(A0, A1, -35, -10, 5.6, 6.4, 0x6a1b9a);
    const ink = mat(0x8e2a6b, .6), s = S((A0 + A1)/2), head = new THREE.Mesh(new THREE.SphereGeometry(2.4, 16, 12), ink); head.scale.y = 1.25; head.position.set(...P3(s, 22, dh(s) + 9)); grp.add(head);
    for (const e of [-.9, .9]){ const ey = new THREE.Mesh(new THREE.SphereGeometry(.45, 10, 8), mat(0xffffff)); ey.position.set(...P3(s + 2.1, 22 + e, dh(s) + 9.4)); grp.add(ey); const pu = new THREE.Mesh(new THREE.SphereGeometry(.22, 8, 6), mat(0x111111)); pu.position.set(...P3(s + 2.45, 22 + e, dh(s) + 9.4)); grp.add(pu); }
    for (let k = 0; k < 8; k++){ const a = k/8*TAU, tn = new THREE.Mesh(new THREE.CylinderGeometry(.18, .45, 6, 8), ink); tn.position.set(...P3(s + Math.cos(a)*2.4, 22 + Math.sin(a)*2.4, dh(s) + 5.2)); tn.rotation.set(Math.sin(a)*.5, 0, -Math.cos(a)*.5); grp.add(tn); }
    sign((A0 + A1)/2, -9.8, 4.6, 7, .8, 'PACIFIC PARK', '#6a1b9a', '#ffeb3b', 'n'); }
  // ---- Far-end Pacific Park buildings (Commons photo Sept 2022, 106): royal-blue corrugated metal, upper window & balcony rail, 22m lattice radio mast, blue tent shade & dining patio ----
  { const blueM = new THREE.MeshStandardMaterial({ roughness: .6, metalness: .2, map: canvasTex(64, 64, (x, w, h) => { x.fillStyle = '#2149a8'; x.fillRect(0, 0, w, h); for (let i = 0; i < w; i += 8){ x.fillStyle = '#1a3d8f'; x.fillRect(i, 0, 3, h); x.fillStyle = '#2d57b8'; x.fillRect(i + 4, 0, 2, h); } }) });
    blueM.map.repeat.set(6, 1); bx(425, 454, -43, -36, 0, 4.2, 0, blueM); bx(425, 454, -36, -22, 0, 6.2, 0, blueM); bx(430, 454, -33, -24, 6.2, 9.2, 0, blueM);
    bx(424.8, 454.2, -43.1, -21.9, 4.2, 4.35, 0x1a3d8f); bx(429.8, 454.2, -33.1, -23.9, 9.2, 9.4, 0x1a3d8f);
    bx(454, 454.12, -31.5, -27.5, 6.8, 8.6, 0xffffff); bx(454.12, 454.18, -31.3, -27.7, 7, 8.4, 0x2a3540); bx(454.12, 454.2, -29.55, -29.45, 7, 8.4, 0xffffff);
    for (let o = -35.6; o <= -22.4; o += .5) bx(453.85, 453.95, o, o + .05, 6.2, 7.2, 0xd9dde2); bx(453.8, 454, -35.8, -22.2, 7.15, 7.25, 0xd9dde2);
    { const A = 455, o = -36.5; for (const [da, dob] of [[-.25, -.25], [.25, -.25], [0, .25]]) bx(A + da - .04, A + da + .04, o + dob - .04, o + dob + .04, 0, 22, 0xb0b4b8); for (let y = 1; y < 22; y += 1.2) bx(A - .3, A + .3, o - .3, o + .3, y, y + .05, 0xb0b4b8); }
    for (const [a, o] of [[427, -21], [452, -21], [427, -15.5], [452, -15.5]]) cyl(a, o, 0, .1, 4.4, 0x9aa0a6, 8);
    const cg = new THREE.ConeGeometry(9, 2.6, 4, 1, true); cg.rotateY(Math.PI/4); const r = new THREE.Mesh(cg, new THREE.MeshStandardMaterial({ color: 0x1a56b8, roughness: .8, side: THREE.DoubleSide })); const s = S(439.5); r.position.set(...P3(s, 18.2, dh(s) + 5.6)); r.scale.set(2.2, 1, .52); grp.add(r);
    sign(439.5, -21.8, 5.2, 9.5, .75, 'RESTROOMS · LOCKERS · FIRST AID', '#1a3d8f', '#ffffff', 'n', 56);
    solid = false; for (const A of [430, 437, 444, 450]) patioTable(A, -18.2, 0x1a56b8); stringLights(427, -15.6, 452, -15.6, 4.3, 9); solid = true; }
  // ---- the end of the pier: the Harbor Office (beige clapboard, a glass lookout, a ship's mast) and Mariasol across the walk
  { const A0 = 581, A1 = 609, o0 = -16, o1 = -2, beige = 0xd9c7a3, green = 0x2e5d3a;
    /* (Dec 2026, from a Commons photo of it (Sept 2022, 102): white siding, the upper floor sticking out over the lower one with a band of
       windows in teal frames all round, HARBOR OFFICE in blue letters over them, a lit red cross with FIRST AID / WATER SAFETY / INFORMATION,
       a rail round the roof. Guesses: how far the top sticks out, the window count, the lower floor's doors.) */
    const wh = 0xeeeee8, teal = 0x1f7f86, glassH = new THREE.MeshStandardMaterial({ color: 0x8fb6c6, roughness: .08, metalness: .35 });
    bx(A0 + 1.4, A1 - 1.4, o0 + 1.2, o1 - 1.2, 0, 3.6, wh); bx(A0, A1, o0, o1, 3.6, 4.6, wh); bx(A0, A1, o0, o1, 6.5, 7.3, wh);
    bx(A0 + .15, A1 - .15, o0 + .15, o1 - .15, 4.6, 6.5, 0, glassH); for (const y of [4.6, 6.38]) bx(A0 - .03, A1 + .03, o0 - .03, o1 + .03, y, y + .12, teal);
    for (let A = A0; A <= A1 + .01; A += 1.4) for (const o of [o0, o1]) bx(A - .06, A + .06, o - .04, o + .04, 4.6, 6.5, teal);
    for (let o = o0; o <= o1 + .01; o += 1.4) for (const A of [A0, A1]) bx(A - .04, A + .04, o - .06, o + .06, 4.6, 6.5, teal);
    for (let A = A0 + 3; A < A1 - 3; A += 4) bx(A, A + 1.4, o1 - 1.22, o1 - 1.12, 0, 2.3, 0x8f9a9e);   // (doors in the lower floor)
    for (const y of [7.6, 8.3]){ bx(A0 + .2, A1 - .2, o1 - .25, o1 - .2, y, y + .05, 0xd8dcdc); bx(A0 + .2, A1 - .2, o0 + .2, o0 + .25, y, y + .05, 0xd8dcdc); bx(A1 - .25, A1 - .2, o0 + .2, o1 - .2, y, y + .05, 0xd8dcdc); bx(A0 + .2, A0 + .25, o0 + .2, o1 - .2, y, y + .05, 0xd8dcdc); }   // (the roof rail)
    { const hs = sign((A0 + A1)/2, o1 + .02, 6.95, 9, .6, 'HARBOR OFFICE', '#eeeee8', '#1f3f9a', 'n'); hs.material.map.anisotropy = MAXANI;
      const s = S(A0 + 5), rc = new THREE.Mesh(new THREE.PlaneGeometry(.9, .9), new THREE.MeshBasicMaterial({ map: canvasTex(128, 128, (x, w, h) => { x.fillStyle = '#f4f4f0'; x.fillRect(0, 0, w, h); x.fillStyle = '#e0202a'; x.fillRect(44, 12, 40, 104); x.fillRect(12, 44, 104, 40); }, false) })); rc.position.set(...P3(s, -(o1 + .05), dh(s) + 4.1)); rc.rotation.y = Math.PI; grp.add(rc);
      const tx = new THREE.Mesh(new THREE.PlaneGeometry(2.2, .8), new THREE.MeshBasicMaterial({ transparent: true, map: canvasTex(512, 186, (x, w, h) => { x.fillStyle = '#1f3f9a'; x.font = 'bold 44px Arial, sans-serif'; x.textAlign = 'right'; ['FIRST AID', 'WATER SAFETY', 'INFORMATION'].forEach((l, i) => x.fillText(l, w - 8, 50 + i*58)); }, false) })); const s2 = S(A0 + 3.1); tx.position.set(...P3(s2, -(o1 + .05), dh(s2) + 4.1)); tx.rotation.y = Math.PI; grp.add(tx); } sign(A1 - 1, (o0 + o1)/2, 2, 5, .6, 'SANTA MONICA PIER BAIT & TACKLE', '#2e5d3a', '#ffffff', 'w', 50);
    sign(A1 + .02, (o0 + o1)/2 + 4, 4.6, 3.6, .9, 'THE END · 2448 MILES', '#5d4037', '#ffffff', 'w', 70);
    { const mx = (A0 + A1)/2; cyl(mx, (o0 + o1)/2, 7.8, .12, 10, 0xe8e0d0, 8, .07); bx(mx - .06, mx + .06, (o0 + o1)/2 - 2, (o0 + o1)/2 + 2, 14.5, 14.62, 0xe8e0d0); bx(mx - .05, mx + .05, (o0 + o1)/2 - 1.3, (o0 + o1)/2 + 1.3, 16.4, 16.5, 0xe8e0d0);
      const f = new THREE.Mesh(new THREE.PlaneGeometry(1.6, .9), new THREE.MeshBasicMaterial({ map: canvasTex(60, 36, (x, w, h) => { for (let i = 0; i < 7; i++){ x.fillStyle = i % 2 ? '#fff' : '#b22234'; x.fillRect(0, i*h/7, w, h/7); } x.fillStyle = '#3c3b6e'; x.fillRect(0, 0, w*.4, h*.55); }, false), side: THREE.DoubleSide })); const s = S(mx); f.position.set(...P3(s, -(o0 + o1)/2 + .8, dh(s) + 17.3)); grp.add(f); } }
  /* the welcome sign where you come onto the deck, from a Commons photo (Santa Monica and Venice, Sept 2022, 111): a blue arch (WORLD FAMOUS /
     SANTA MONICA / PIER) on two silver truss posts over a poster: "Welcome to the Santa Monica Pier" in red script with little line drawings.
     (Guess: the spot; it faces you as you come from the bridge.) */
  { const A = 150, off = -14, s = S(A), y0 = dh(s), blue = '#1d3d9a', red = '#c8412f';
    const arch = canvasTex(1024, 400, (x, w, h) => { x.clearRect(0, 0, w, h); x.fillStyle = blue; x.beginPath(); x.arc(512, 520, 470, Math.PI + .5, -.5); x.arc(512, 520, 250, -.3, Math.PI + .3, true); x.closePath(); x.fill();
      for (const x0 of [8, 888]){ x.fillStyle = blue; x.fillRect(x0, 110, 128, 286); x.fillStyle = '#f4f4f0'; for (const y of [130, 152, 174, 330, 352, 374]) x.fillRect(x0 + 16, y, 96, 10); for (const xx of [44, 62, 80]) x.fillRect(x0 + xx, 198, 8, 120); }
      x.fillStyle = '#f4f4f0'; x.fillRect(332, 54, 360, 62); x.fillStyle = blue; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = 'bold 40px Georgia, serif'; x.fillText('WORLD FAMOUS', 512, 86);
      x.fillStyle = '#f4f4f0'; x.font = 'bold 74px Arial, sans-serif'; x.fillText('SANTA MONICA', 512, 172); x.font = 'bold 56px Arial, sans-serif'; x.fillText('PIER', 512, 240); }, false);
    const poster = canvasTex(512, 700, (x, w, h) => { x.fillStyle = blue; x.fillRect(0, 0, w, h); x.fillStyle = '#f3f1ea'; x.fillRect(16, 16, w - 32, h - 32); x.strokeStyle = red; x.lineWidth = 4; x.fillStyle = red; x.textAlign = 'center'; x.textBaseline = 'middle';
      x.strokeRect(70, 52, 70, 64); x.font = 'bold 30px Arial, sans-serif'; x.fillText('66', 105, 92); x.beginPath(); x.arc(256, 104, 30, Math.PI, 0); x.stroke(); for (let k = 0; k < 3; k++){ x.beginPath(); x.moveTo(206, 112 + k*10); x.lineTo(306, 112 + k*10); x.stroke(); }
      x.beginPath(); x.ellipse(410, 88, 32, 18, 0, 0, TAU); x.stroke(); x.beginPath(); x.arc(390, 80, 10, 0, TAU); x.stroke();
      x.font = 'italic bold 112px "Brush Script MT", "Segoe Script", cursive'; x.fillText('Welcome', 256, 300); x.fillStyle = '#2f5f9a'; x.font = 'bold 28px Arial, sans-serif'; x.fillText('TO THE', 256, 370); x.font = 'bold 40px Arial, sans-serif'; x.fillText('SANTA MONICA', 256, 420); x.fillText('· PIER ·', 256, 470);
      for (const cx of [190, 260]){ x.beginPath(); x.arc(cx, 600, 28, 0, TAU); x.stroke(); } x.beginPath(); x.moveTo(190, 600); x.lineTo(222, 565); x.lineTo(260, 600); x.stroke();
      x.beginPath(); x.moveTo(380, 540); x.lineTo(410, 540); x.lineTo(395, 640); x.closePath(); x.stroke(); x.beginPath(); x.arc(395, 532, 16, Math.PI, 0); x.stroke(); }, false);
    arch.anisotropy = poster.anisotropy = MAXANI; const face = (tex, w, h, y, d) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex, transparent: true, alphaTest: .5 })); m.position.set(...P3(s + d, -off, y0 + y)); m.rotation.y = Math.PI/2; grp.add(m); return m; };
    face(arch, 2.5, .98, 3.45, .07); face(poster, 1.45, 1.98, 1.85, .07); bx(A - .05, A + .05, off - .75, off + .75, .84, 2.88, 0x1d3d9a);
    for (const o of [off - 1.12, off + 1.12]) bx(A - .07, A + .07, o - .07, o + .07, 0, 3.7, 0, std(0xb9bec4, .4, .7)); }
  /* the Route 66 "End of the Trail" sign, from a Commons photo (Route 66 sign at Santa Monica Pier): a white SANTA MONICA board, the 66 shield and
     an End of the Trail board, black on white, on a gray post in the middle of the deck just west of Bubba Gump. (Guess: exact spot, size; same both sides.) */
  { const A = 281, off = 1.5, s = S(A), tex = canvasTex(512, 576, (x, w, h) => { x.clearRect(0, 0, w, h);
      const board = (y0, y1, x0, x1) => { x.fillStyle = '#111'; x.fillRect(x0, y0, x1 - x0, y1 - y0); x.fillStyle = '#f6f4ee'; x.fillRect(x0 + 6, y0 + 6, x1 - x0 - 12, y1 - y0 - 12); x.strokeStyle = '#111'; x.lineWidth = 4; x.strokeRect(x0 + 14, y0 + 14, x1 - x0 - 28, y1 - y0 - 28); };
      const shield = (k, col) => { x.fillStyle = col; x.beginPath(); x.arc(256, 292, 165 - k, 0, TAU); x.fill(); x.beginPath(); x.moveTo(66 + k*1.6, 118 + k*.5); x.lineTo(446 - k*1.6, 118 + k*.5); x.lineTo(384 - k, 214); x.lineTo(128 + k, 214); x.closePath(); x.fill(); };
      shield(0, '#111'); shield(9, '#f6f4ee'); x.strokeStyle = '#111'; x.lineWidth = 5; x.beginPath(); x.arc(256, 292, 138, 0, TAU); x.stroke();
      x.fillStyle = '#111'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = 'bold 200px Arial, sans-serif'; x.fillText('66', 256, 300);
      board(6, 122, 40, 472); x.fillStyle = '#111'; x.font = 'bold 66px Arial, sans-serif'; x.fillText('SANTA MONICA', 256, 66);
      board(440, 570, 6, 506); x.fillStyle = '#111'; x.font = 'bold 64px Arial, sans-serif'; x.fillText('End of the Trail', 256, 507); }, false);
    tex.anisotropy = MAXANI; const sm = new THREE.MeshBasicMaterial({ map: tex, transparent: true, alphaTest: .5 });
    for (const k of [-1, 1]){ const m = new THREE.Mesh(new THREE.PlaneGeometry(1.7, 1.91), sm); m.position.set(...P3(s + k*.065, -off, dh(s) + 3.55)); m.rotation.y = k*Math.PI/2; grp.add(m); }
    bx(A - .06, A + .06, off - .06, off + .06, 0, 3.4, 0x50555b); }
  /* the compass rose painted on the deck near the end, from a Commons photo (Sept 2022, 104): a blue and yellow star on a white disc ringed in
     yellow, SANTA MONICA PIER in the middle and "another day in paradise" in red script. (Guess: exactly where it is; the photos round it
     were taken at the Harbor Office and the Last Stop Shop.) */
  { const A = 574, off = 2, s = S(A), m = new THREE.Mesh(new THREE.CircleGeometry(2.4, 40), new THREE.MeshStandardMaterial({ roughness: .9, transparent: true, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4, map: canvasTex(512, 512, (x, w, h) => {
      const c = 256, star = (n, R, r, rot, col) => { x.fillStyle = col; x.beginPath(); for (let k = 0; k < n*2; k++){ const a = rot + k*Math.PI/n, q = k % 2 ? r : R; x.lineTo(c + Math.cos(a)*q, c + Math.sin(a)*q); } x.closePath(); x.fill(); };
      x.fillStyle = '#f0b92a'; x.beginPath(); x.arc(c, c, 255, 0, TAU); x.fill(); x.fillStyle = 'rgba(236,232,222,.92)'; x.beginPath(); x.arc(c, c, 228, 0, TAU); x.fill();
      star(4, 250, 52, -Math.PI/2 + Math.PI/4, '#f0b92a'); star(4, 250, 56, -Math.PI/2, '#1d3f8f'); x.fillStyle = 'rgba(236,232,222,.97)'; x.beginPath(); x.arc(c, c, 88, 0, TAU); x.fill();
      x.fillStyle = '#1d3f8f'; x.textAlign = 'center'; x.font = 'bold 40px Arial, sans-serif'; ['SANTA', 'MONICA', 'PIER'].forEach((l, i) => x.fillText(l, c, c - 26 + i*38)); x.fillStyle = '#b3242a'; x.font = 'italic 18px Georgia, serif'; x.fillText('another day in paradise', c, c + 74); }, false) }));
    m.rotation.x = -Math.PI/2; m.rotation.z = .35; m.position.set(...P3(s, -off, dh(s) + .05)); grp.add(m); }
  { const M = MARI, A0 = M.A0, A1 = M.A1, o0 = M.o0, o1 = M.o1, beige = 0xdccba6, green = 0x2e5d3a, U2 = M.up, glassM = new THREE.MeshStandardMaterial({ color: 0x9fc7d8, roughness: .08, metalness: .3, transparent: true, opacity: .35, depthWrite: false });   // Mariasol: you can go in. Downstairs the taco counter, the stairs up to the dining room with big green-framed windows, and the patio with yellow rails over the sea
    solid = false; const clapM = new THREE.MeshStandardMaterial({ roughness: .85, map: canvasTex(32, 64, (x, w, h) => { x.fillStyle = '#d9c8a0'; x.fillRect(0, 0, w, h); for (let y = 0; y < h; y += 8){ x.fillStyle = '#b9a67c'; x.fillRect(0, y + 6, w, 2); x.fillStyle = '#e6d7b2'; x.fillRect(0, y, w, 1); } }) }); clapM.map.repeat.set(4, 2);
    for (const [lv, list] of [[0, M.walls0], [1, M.walls1]]) for (const [a0, a1, b0, b1, ht, kind] of list){ const y0 = lv ? U2 : 0, y1 = y0 + (ht || (lv ? 3.4 : U2));
      if (kind === 'glass'){ bx(a0, a1, b0, b1, y0, y0 + .9, beige); bx(a0, a1, b0, b1, y0 + .9, y1 - .4, 0, glassM); bx(a0, a1, b0, b1, y1 - .4, y1, beige); const along = a1 - a0 > b1 - b0; for (let k = 0; k <= (along ? a1 - a0 : b1 - b0); k += 2.4) along ? bx(a0 + k - .06, a0 + k + .06, b0 - .03, b1 + .03, y0 + .9, y1 - .4, green) : bx(a0 - .03, a1 + .03, b0 + k - .06, b0 + k + .06, y0 + .9, y1 - .4, green); }
      else if (kind === 'rail'){ bx(a0, a1, b0, b1, y0 + 1, y1, 0xfdd835); const along = a1 - a0 > b1 - b0; for (let k = 0; k <= (along ? a1 - a0 : b1 - b0); k += .8) along ? bx(a0 + k, a0 + k + .07, b0, b1, y0, y0 + 1, 0xfdd835) : bx(a0, a1, b0 + k, b0 + k + .07, y0, y0 + 1, 0xfdd835); }
      else if (kind === 'counter'){ bx(a0, a1, b0, b1, y0, y0 + 1.05, 0x00897b); bx(a0 - .05, a1 + .05, b0 - .05, b1 + .05, y0 + 1.05, y0 + 1.12, 0xf4ead2); }
      else bx(a0, a1, b0, b1, y0, y1, beige, clapM); }
    bx(A0, A1, o0, o1, .01, .05, 0xc9a27a); bx(A0, A1, o0, M.oPatio, U2 - .25, U2, 0xf4ead2);   // floors: terracotta tile downstairs; the upstairs floor (with the stairwell left open)
    bx(M.st[0], A1, M.st[3], M.oPatio, U2 - .25, U2 + .02, 0xb07a4f); bx(M.st[1], A1, o0, M.st[3], U2 - .25, U2 + .02, 0xb07a4f); bx(M.st[0], M.st[1], o0, M.st[2], U2 - .25, U2 + .02, 0xb07a4f); bx(A0, A1, M.oPatio, o1, U2 - .25, U2 + .02, 0x9e9e9e);
    for (let k = 0; k < 14; k++){ const f = k/14, oo = M.st[2] + (M.st[3] - M.st[2])*f; bx(M.st[0] + .05, M.st[1] - .05, oo, oo + (M.st[3] - M.st[2])/14 + .02, 0, U2*(k + 1)/14, 0x8d5a3b); }   // the stairs
    bx(A0, A1, o0, M.oPatio, U2 + 3.4, U2 + 3.6, beige);   // the roof over the dining room
    /* (Dec 6 2026, from Commons photos: "Mariasol Restaurant, Santa Monica Pier (juillet 2022)", "Santa Monica Pier 01 – Mariasol Restaurant" and
       "Mariasol Restaurant, Santa Monica Pier-15229084575": a low flat roof edged in yellow with brown rafter ends, its corners sweeping out into
       long red points with a white disc, a raised sign box in the middle of the roof with Mariasol and a dark sun; tan clapboard, white window
       frames upstairs. Guesses: the length of the points, the sign box's size, the clapboard on every wall.) */
    { const yel = 0xf2c534, red = 0xc9302c, rY = U2 + 3.4, oR = M.oPatio;
      bx(A0 - .5, A1 + .5, o0 - .5, oR + .5, rY, rY + .2, 0xe9dfc4); for (const [a0, a1, b0, b1] of [[A0 - .7, A1 + .7, o0 - .7, o0 - .4], [A0 - .7, A1 + .7, oR + .4, oR + .7], [A0 - .7, A0 - .4, o0 - .7, oR + .7], [A1 + .4, A1 + .7, o0 - .7, oR + .7]]) bx(a0, a1, b0, b1, rY - .05, rY + .5, yel);
      for (let A = A0 + .6; A < A1; A += 1.6) for (const o of [o0 - .35, oR + .35]) bx(A - .09, A + .09, o - .3, o + .3, rY - .22, rY - .02, 0x5b3a24);
      for (let o = o0 + .8; o < oR; o += 1.6) for (const A of [A0 - .35, A1 + .35]) bx(A - .3, A + .3, o - .09, o + .09, rY - .22, rY - .02, 0x5b3a24);
      const up = new THREE.Vector3(0, 1, 0), disc = canvasTex(64, 64, (x, w, h) => { x.fillStyle = '#c9302c'; x.fillRect(0, 0, w, h); x.fillStyle = '#f6f2e8'; x.beginPath(); x.arc(32, 32, 22, 0, TAU); x.fill(); x.fillStyle = '#c9302c'; x.beginPath(); x.arc(32, 32, 8, 0, TAU); x.fill(); }, false);
      for (const [A, o, dA, dO] of [[A0 - .6, o0 - .6, -1, -1], [A1 + .6, o0 - .6, 1, -1], [A0 - .6, oR + .6, -1, 1], [A1 + .6, oR + .6, 1, 1]]){
        const sA = S(A), p0 = new THREE.Vector3(...P3(sA, -o, dh(sA) + rY + .25)), s2 = S(A + dA), p1 = new THREE.Vector3(...P3(s2, -(o + dO), dh(s2) + rY + .25)), d = p1.clone().sub(p0).normalize(); d.y = .32; d.normalize();
        const tip = new THREE.Mesh(new THREE.ConeGeometry(.55, 3.4, 4), mat(red)); tip.scale.set(1, 1, .35); tip.quaternion.setFromUnitVectors(up, d); tip.position.copy(p0).addScaledVector(d, 1.5); grp.add(tip);
        const dc = new THREE.Mesh(new THREE.CircleGeometry(.24, 16), new THREE.MeshBasicMaterial({ map: disc, side: THREE.DoubleSide })); dc.position.copy(p0).addScaledVector(d, 1.1); dc.lookAt(dc.position.clone().add(new THREE.Vector3(-d.z, 0, d.x))); grp.add(dc); }
      const sb = [A0 + 6.5, A1 - 6.5, o0 + 1.5, o0 + 3.5]; bx(sb[0], sb[1], sb[2], sb[3], rY + .2, rY + 2.1, 0xf3e7b8); bx(sb[0] - .15, sb[1] + .15, sb[2] - .15, sb[3] + .15, rY + 2.1, rY + 2.3, yel);
      const sun = canvasTex(256, 256, (x, w, h) => { x.clearRect(0, 0, w, h); x.fillStyle = '#3b2a1e'; for (let k = 0; k < 16; k++){ const a = k*TAU/16; x.beginPath(); x.moveTo(128 + Math.cos(a - .12)*58, 128 + Math.sin(a - .12)*58); x.lineTo(128 + Math.cos(a)*120, 128 + Math.sin(a)*120); x.lineTo(128 + Math.cos(a + .12)*58, 128 + Math.sin(a + .12)*58); x.fill(); } x.beginPath(); x.arc(128, 128, 56, 0, TAU); x.fill(); x.fillStyle = '#e9b23a'; x.beginPath(); x.arc(128, 128, 40, 0, TAU); x.fill(); }, false);
      for (const [o, f, k] of [[sb[2] - .02, 's', 1], [sb[3] + .02, 'n', -1]]){ sign((A0 + A1)/2 - k*.9, o, rY + 1.15, 3.6, 1.1, 'Mariasol', '#f3e7b8', '#3b2a1e', f, 120);
        const sm = new THREE.Mesh(new THREE.PlaneGeometry(1.3, 1.3), new THREE.MeshBasicMaterial({ map: sun, transparent: true, alphaTest: .4 })), sA = S((A0 + A1)/2 + k*2.1); sm.position.set(...P3(sA, -(o - k*.01), dh(sA) + rY + 1.15)); sm.rotation.y = f === 's' ? 0 : Math.PI; grp.add(sm); }
      for (let A = A0 + 1.6; A < A1 - 1; A += 2.4) for (const o of [o0 - .08]) bx(A - .1, A + .1, o - .04, o + .04, U2 + .9, rY - .4, 0xf4f2ea);
      bx(A0, A1, o0 - .1, o0 - .02, U2 + .82, U2 + .94, 0xf4f2ea); bx(A0, A1, o0 - .1, o0 - .02, rY - .46, rY - .34, 0xf4f2ea); }   // (white frames on the upstairs windows)
    // tables: downstairs by the windows, upstairs in the dining room, and on the patio under umbrellas
    const table = (A, o, y, umb) => { cyl(A, o, y, .06, .72, 0x333333, 6); cyl(A, o, y + .72, .5, .05, 0xf4f4f0, 14); for (const [da, dd] of [[.8, 0], [-.8, 0], [0, .8], [0, -.8]]){ cyl(A + da, o + dd, y, .2, .45, 0x00897b, 8); addSeatST(S(A + da), -(o + dd), dh(S(A + da)) + y + .45, da, dd, 0, 0, 0, () => openPlaceMenu('Mariasol', 'food')); }
      if (umb){ cyl(A, o, y + .72, .03, 1.7, 0x333333, 6); const u = new THREE.Mesh(new THREE.ConeGeometry(1.3, .5, 8), mat([0xe53935, 0xfdd835, 0x00897b][Math.round(A) % 3])); const s2 = S(A); u.position.set(...P3(s2, -o, dh(s2) + y + 2.5)); grp.add(u); } };
    for (const [A, o] of [[593, 6], [598, 6], [603, 6], [598, 11], [603, 11]]) table(A, o, 0);
    for (const [A, o] of [[593, 4], [597.5, 4], [602, 4], [593, 9], [597.5, 9], [602, 9], [593, 14], [597.5, 14], [602, 14]]) table(A, o, U2);
    for (const [A, o] of [[590, 21], [595, 21], [600, 21], [604, 21]]) table(A, o, U2, true);
    // papel picado over the counter, a menu board, the sign
    { const cols = ['#e53935', '#fdd835', '#43a047', '#1e88e5', '#8e24aa', '#ff7043']; for (let k = 0; k < 12; k++){ const f = new THREE.Mesh(new THREE.PlaneGeometry(.55, .45), new THREE.MeshBasicMaterial({ color: cols[k % 6], side: THREE.DoubleSide })); const A = 591.5 + k*1, s2 = S(A); f.position.set(...P3(s2, -19.6, dh(s2) + 3.1)); grp.add(f); } }
    sign(598, 23.5, 2.3, 5, .9, 'TACOS · MARISCOS · AGUAS FRESCAS', '#2e5d3a', '#fdd835', 's', 46);
    sign(M.door[0] - .9, o0 - .1, 2.4, 1.4, .3, 'OPEN', '#c62828', '#ffffff', 's', 60);
    solid = true; }
  // Tom's Fast Food stand: retro yellow/red kiosk with lit order window, counter & striped awning + Last Stop Shop + Bait & Tackle rod racks
  { bx(579, 583.2, 4, 8.2, 0, 3.1, 0xfdd835); bx(578.8, 579.0, 4.5, 7.7, 1.05, 2.25, 0xfff3d0, new THREE.MeshBasicMaterial({ color: 0xfff0c8 }));
    bx(578.4, 579.0, 4.4, 7.8, .98, 1.08, 0xcfd8dc); bx(577.9, 579.0, 4.2, 8.0, 2.35, 2.48, 0xc62828);
    sign(578.9, 6.1, 2.75, 3.2, .48, "TOM'S FAST FOOD", '#c62828', '#ffffff', 'e', 50); }
  // Bait & Tackle rod rack + Last Stop Shop kiosk near the end compass rose
  { solid = false; for (let k = 0; k < 6; k++) cyl(609.4, -7.2 - k*.45, 0, .025, 2.2, 0x37474f, 5);
    bx(567, 571.5, -13, -9.5, 0, 2.8, 0x1565c0); bx(566.6, 571.9, -13.4, -9.1, 2.75, 2.95, 0xf7f5ef);
    sign(569.2, -9.35, 2.35, 3.6, .45, 'LAST STOP SHOP', '#1565c0', '#ffeb3b', 'n', 56); solid = true; }
  sign(629, 33, 1.6, 3, .5, 'SUNSET POINT', '#1f2d5a', '#ffffff', 'e', 70); cyl(629, 33, 0, .05, 1.4, 0x444444, 6);
  // pier-end details: stainless fish-cleaning sinks, red life-ring boxes, angler tackle coolers, and perched brown pelicans along the rails
  { solid = false;
    for (const [A, o] of [[525, -5.2], [616, -16.8], [618, 31.8]]){
      bx(A - .75, A + .75, o - .4, o + .4, .82, .92, 0xcfd8dc); bx(A - .68, A + .68, o - .32, o + .32, 0, .82, 0x78909c);
      cyl(A, o + (o > 0 ? .25 : -.25), .92, .03, .38, 0xe0e0e0, 6); }   // fish-cleaning stations
    for (const [A, o] of [[310, 4.7], [485, 4.6], [555, -5.8], [625, 12]]){
      bx(A - .42, A + .42, o - .15, o + .15, .45, 1.25, 0xd32f2f);
      const ring = new THREE.Mesh(new THREE.TorusGeometry(.26, .065, 6, 14), mat(0xffffff)); const s2 = S(A); ring.position.set(...P3(s2, -(o + (o > 0 ? -.18 : .18)), dh(s2) + .85)); grp.add(ring); }   // life-ring cabinets
    for (const [A, o, ry] of [[492, 4.7, 1.2], [538, -6.1, -1.6], [626, 26, .4], [628, -10, 2.5]]){
      const pe = buildPelican(); const s2 = S(A); pe.position.set(...P3(s2, -o, dh(s2) + 1.12)); pe.rotation.y = ry; grp.add(pe); }
    solid = true; }
  // benches on the end deck and along the narrow pier, facing the sea
  for (const [A, off] of [[615, 20], [620, 10], [622, -8], [618, -14], [500, 4], [520, -5], [470, 4], [545, -5]]) { bx(A - .9, A + .9, off - .25, off + .25, .42, .5, 0xf4f4f0); bx(A - .9, A + .9, off + (off > 0 ? .2 : -.3), off + (off > 0 ? .3 : -.2), .5, 1, 0xf4f4f0); addSeatST(S(A), -off, dh(S(A)) + .5, 0, off > 0 ? 1 : -1, 1.8, 1, 0); }
  // people fishing along the rails of the narrow pier and the end (with tackle coolers beside them)
  { const R = mulberry(9); for (let k = 0; k < 14; k++){ const A = 470 + k*11 + R()*4, north = k % 2 === 0, off = A > 579 ? (north ? 33 : -18) : (north ? 4.4 : -5.8), s = S(A), t = -off, gh = dh(s), col = [0xe53935, 0x1e88e5, 0xfdd835, 0x43a047, 0x8e24aa, 0xff7043][k % 6];
    const body = new THREE.Mesh(new THREE.CylinderGeometry(.2, .24, 1, 8), mat(col)); body.position.set(...P3(s, t + (north ? .4 : -.4), gh + 1.05)); grp.add(body); const legs = new THREE.Mesh(new THREE.CylinderGeometry(.18, .2, .55, 8), mat(0x37474f)); legs.position.set(...P3(s, t + (north ? .4 : -.4), gh + .28)); grp.add(legs);
    const hd = new THREE.Mesh(new THREE.SphereGeometry(.17, 10, 8), mat([0xf1c27d, 0x8d5524, 0xc68642][k % 3])); hd.position.set(...P3(s, t + (north ? .4 : -.4), gh + 1.73)); grp.add(hd); const hat = new THREE.Mesh(new THREE.CylinderGeometry(.22, .22, .06, 10), mat(0xf5f5dc)); hat.position.set(...P3(s, t + (north ? .4 : -.4), gh + 1.86)); grp.add(hat);
    if (k % 2 === 0){ solid = false; bx(A + .6, A + 1.15, off + (north ? -.8 : .4), off + (north ? -.4 : .8), 0, .42, k % 4 ? 0x1e88e5 : 0xe53935); bx(A + .6, A + 1.15, off + (north ? -.8 : .4), off + (north ? -.4 : .8), .42, .48, 0xffffff); solid = true; }   // tackle cooler
    const A2 = new THREE.Vector3(...P3(s, t + (north ? .3 : -.3), gh + 1.2)), B2 = new THREE.Vector3(...P3(s - .6, t + (north ? -2.6 : 2.6), gh + 3.2)), rod = new THREE.Mesh(new THREE.CylinderGeometry(.015, .025, A2.distanceTo(B2), 5), mat(0x222222)); rod.position.copy(A2).add(B2).multiplyScalar(.5); rod.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), B2.clone().sub(A2).normalize()); grp.add(rod);
    const line = new THREE.Mesh(new THREE.CylinderGeometry(.004, .004, gh + 3.2, 3), mat(0xeeeeee)); line.position.set(B2.x, (B2.y)/2, B2.z); grp.add(line); } }
  // the concrete strip down the middle of the deck from the Route 66 sign out to the end
  for (let A = 280; A < 630; A += 6) bx(A, Math.min(631, A + 6), -.9, .9, .01, .04, 0x57544f);   // (charcoal gray in the photos, not pale)
  // lamps: tall white cobra-heads along the north edge with painted SANTA MONICA PIER banners, plus warm festoon string lights crisscrossing the boardwalk
  const banTex = canvasTex(128, 320, (x, w, h) => { const gr = x.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#0d47a1'); gr.addColorStop(1, '#00838f'); x.fillStyle = gr; x.fillRect(0, 0, w, h);
    x.fillStyle = '#ffca28'; x.beginPath(); x.arc(w/2, 74, 34, 0, TAU); x.fill();
    x.fillStyle = '#ffffff'; x.textAlign = 'center'; x.font = '900 22px Nunito, Arial, sans-serif'; x.fillText('SANTA', w/2, 162); x.fillText('MONICA', w/2, 192); x.fillStyle = '#ffeb3b'; x.font = '900 28px Nunito, Arial, sans-serif'; x.fillText('PIER', w/2, 232); }, false);
  const banMat = new THREE.MeshBasicMaterial({ map: banTex, side: THREE.DoubleSide });
  for (let A = 190; A < 455; A += 27){ const off = A > 258 && A < 288 ? 22.4 : 4.8; cyl(A, off, 0, .1, 9, 0xeeeeee, 8, .07); bx(A - .9, A + .1, off - .1, off + .1, 8.9, 9.05, 0xeeeeee); const lt = new THREE.Mesh(new THREE.BoxGeometry(.6, .16, .3), new THREE.MeshBasicMaterial({ color: 0xfff6d8 })); const s = S(A - .9); lt.position.set(...P3(s, -off, dh(s) + 8.86)); grp.add(lt);
    const ban = new THREE.Mesh(new THREE.PlaneGeometry(.55, 1.4), banMat); const s2 = S(A); ban.position.set(...P3(s2 - .32, -off, dh(s2) + 6.55)); ban.rotation.y = Math.PI/2; grp.add(ban); }
  // warm boardwalk overhead festoon string lights from the Hippodrome past Playland & Snackville so the pier glows warmly at night
  for (const [A0, o0, A1, o1] of [[192, -9, 220, 4.6], [220, 4.6, 250, -9], [295, 4.6, 325, -9.5], [325, -9.5, 355, 4.6], [355, 4.6, 385, -10.5], [385, -10.5, 415, 4.6], [415, 4.6, 448, -12]]) stringLights(A0, o0, A1, o1, 5.4, 9);
  for (let A = 462; A < 633; A += 10) for (const off of A > 579 ? [-pierSides(S(A))[0] - 1, -pierSides(S(A))[1] + .6] : [4.5, -6]){   /* (just inside the railing, wherever the deck's edge is) */ cyl(A, off, 0, .06, 4.2, 0x1e1e1e, 6); const arm = new THREE.Mesh(new THREE.TorusGeometry(.35, .035, 5, 10, Math.PI), mat(0x1e1e1e)); const s = S(A); arm.position.set(...P3(s, -off + (off > 0 ? .35 : -.35), dh(s) + 4.2)); arm.rotation.y = Math.PI/2; grp.add(arm); const bell = new THREE.Mesh(new THREE.SphereGeometry(.18, 8, 6), new THREE.MeshBasicMaterial({ color: 0xfff1c8 })); bell.position.set(...P3(s, -off + (off > 0 ? .7 : -.7), dh(s) + 3.95)); grp.add(bell); }
  g.add(grp); mergeStatic(grp); }

export function buildParkRides(g, P3){ const grp = new THREE.Group(), M = {}, mat = (hex, r = .7) => M[hex + ':' + r] || (M[hex + ':' + r] = std(hex, r)), S = A => 390 - A;
  const put = (o, A, off, y = 0) => { const s = S(A); o.position.set(...P3(s, -off, pierDeckH(s) + y)); grp.add(o); return o; };
  /* the Sea Dragon (research: a Chance swinging ship, new in 2023, bright green with a dragon head at each end, on a green lattice A-frame;
     10 rows of bench seats across the ship, 5 each side of the middle, riders in each half facing the middle; the ends give the biggest
     drops). OpenStreetMap: 11 m long, swinging along the pier. Pivot-local: x along the ship, y up, z across. */
  { const sd = new THREE.Group(), green = mat(0x2e9d4f, .5), dkGreen = mat(0x1b5e20, .6), gold = mat(0xd4af37, .4), red = mat(0xc62828, .55), seatM = mat(0x1f6f3a, .6), barM = mat(0xcfd8dc, .35), white = mat(0xf4f4f0, .5);
    const legG = new THREE.BoxGeometry(.32, 8.6, .32); for (const z of [-2.35, 2.35]) for (const x of [-1, 1]){ const l = new THREE.Mesh(legG, green); l.position.set(x*1.32, 3.95, z); l.rotation.z = x*.33; sd.add(l);   // (the A-frames)
      for (let k = 1; k < 6; k++){ const y = k*1.3, w = 2.75*(1 - y/8.1), br = new THREE.Mesh(new THREE.BoxGeometry(w*2, .1, .1), dkGreen); br.position.set(0, y, z); sd.add(br); if (k < 5){ const d = new THREE.Mesh(new THREE.BoxGeometry(.08, 1.5, .08), dkGreen); d.position.set(x*w*.5, y + .65, z); d.rotation.z = x*.75; sd.add(d); } } }   // (cross braces: the lattice)
    const axle = new THREE.Mesh(new THREE.CylinderGeometry(.22, .22, 5.1, 10), gold); axle.rotation.x = Math.PI/2; axle.position.y = 7.7; sd.add(axle);
    const pivot = new THREE.Group(); pivot.position.y = 7.6; sd.add(pivot); PARK_ANIM.dragon = pivot;
    const yF = x => -6.05 + .075*x*x, XE = 5.4, prof = (f, x0 = -XE, x1 = XE, n = 40) => [...Array(n + 1)].map((_, i) => { const x = x0 + (x1 - x0)*i/n; return new THREE.Vector2(x, f(x)); });
    const slab = (bot, top, depth, z, m) => { const sh = new THREE.Shape([...prof(bot), ...prof(top).reverse()]), geo = new THREE.ExtrudeGeometry(sh, { depth, bevelEnabled: false, curveSegments: 4 }); geo.translate(0, 0, z - depth/2); const me = new THREE.Mesh(geo, m); me.castShadow = true; pivot.add(me); return me; };
    slab(x => yF(x) - .55 - .35*(1 - (x/XE)**2), yF, 3.2, 0, green);   // the hull, its top the floor you put your feet on
    for (const z of [-1.62, 1.62]){ slab(yF, x => yF(x) + .72, .1, z, green); slab(x => yF(x) + .72, x => yF(x) + .81, .2, z, gold); }   // (low enough that you see everyone riding)   // the sides, with a gold rail along the top
    for (const e of [-1, 1]){ const x = e*XE; { const sh = new THREE.Shape([new THREE.Vector2(-1.6, yF(x) - .55), new THREE.Vector2(1.6, yF(x) - .55), new THREE.Vector2(1.6, yF(x) + .95), new THREE.Vector2(-1.6, yF(x) + .95)]), me = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: .12, bevelEnabled: false }), green); me.rotation.y = Math.PI/2; me.position.x = x - .06; pivot.add(me); } }   // (the end walls)
    // the rows: a bench, a high back on the outside, a lap bar in front; riders face the middle
    const ROWX = [-4.35, -3.4, -2.45, -1.5, -.6, .6, 1.5, 2.45, 3.4, 4.35], SEATZ = [-1.08, -.36, .36, 1.08], riders = [], riderG = new THREE.CapsuleGeometry(.17, .36, 3, 8), headG = new THREE.SphereGeometry(.12, 10, 8), RC = mulberry(23);
    ROWX.forEach((x, r) => { const e = Math.sign(x), y0 = yF(x), sy = y0 + .45;
      const bench = new THREE.Mesh(new THREE.BoxGeometry(.5, .45, 3.05), seatM); bench.position.set(x + e*.02, y0 + .225, 0); pivot.add(bench);
      const back = new THREE.Mesh(new THREE.BoxGeometry(.12, .75, 3.05), green); back.position.set(x + e*.3, sy + .37, 0); pivot.add(back); const tr = new THREE.Mesh(new THREE.BoxGeometry(.16, .07, 3.05), gold); tr.position.set(x + e*.3, sy + .76, 0); pivot.add(tr);
      const bar = new THREE.Mesh(new THREE.CylinderGeometry(.035, .035, 3, 8), barM); bar.rotation.x = Math.PI/2; bar.position.set(x - e*.36, sy + .38, 0); pivot.add(bar); for (const z of [-1.5, 1.5]){ const st = new THREE.Mesh(new THREE.BoxGeometry(.05, .4, .05), barM); st.position.set(x - e*.36, sy + .2, z); pivot.add(st); }
      for (const z of SEATZ){ const b = new THREE.Mesh(riderG, std([0x1e88e5, 0xffffff, 0x43a047, 0xf06292, 0x222222, 0xffb300, 0x8e24aa, 0xff7043][(RC()*8)|0], .7)), hd = new THREE.Mesh(headG, std([0x8d5524, 0xc68642, 0xe0ac69, 0xf1c27d][(RC()*4)|0], .6));
        b.position.set(x + e*.02, sy + .27, z); hd.position.set(x + e*.02, sy + .66, z); b.visible = hd.visible = false; pivot.add(b, hd); riders.push([b, hd]); } });
    // a dragon head at each end: a long neck curling up, the head with a snout, horns, eyes and a red frill
    for (const e of [-1, 1]){ const neck = new THREE.CatmullRomCurve3([new THREE.Vector3(e*5.1, yF(5.1) + .2, 0), new THREE.Vector3(e*5.7, yF(5.1) + 1.2, 0), new THREE.Vector3(e*6.0, -2.6, 0), new THREE.Vector3(e*5.9, -1.7, 0)]);
      const nm = new THREE.Mesh(new THREE.TubeGeometry(neck, 24, .42, 10), green); pivot.add(nm);
      const hg = new THREE.Group(); hg.position.set(e*5.95, -1.45, 0); hg.rotation.y = e > 0 ? 0 : Math.PI; pivot.add(hg);
      const skull = new THREE.Mesh(new THREE.SphereGeometry(.55, 14, 10), green); skull.scale.set(1.1, .85, .8); hg.add(skull);
      const snout = new THREE.Mesh(new THREE.CylinderGeometry(.22, .42, 1.1, 10), green); snout.rotation.z = -Math.PI/2; snout.position.set(.85, -.12, 0); hg.add(snout);
      const jaw = new THREE.Mesh(new THREE.BoxGeometry(1, .14, .5), red); jaw.position.set(.85, -.4, 0); jaw.rotation.z = -.15; hg.add(jaw);
      for (const z of [-.28, .28]){ const eye = new THREE.Mesh(new THREE.SphereGeometry(.13, 10, 8), mat(0xfff59d, .3)); eye.position.set(.35, .2, z); hg.add(eye); const pu = new THREE.Mesh(new THREE.SphereGeometry(.06, 8, 6), mat(0x111111, .3)); pu.position.set(.44, .22, z*1.05); hg.add(pu);
        const horn = new THREE.Mesh(new THREE.ConeGeometry(.09, .65, 8), gold); horn.position.set(-.25, .55, z*.9); horn.rotation.z = .7; hg.add(horn); const fr = new THREE.Mesh(new THREE.ConeGeometry(.16, .5, 4), red); fr.position.set(-.5, .1, z*1.6); fr.rotation.x = -Math.sign(z)*1.2; hg.add(fr); }
      for (let k = 0; k < 4; k++){ const sp = new THREE.Mesh(new THREE.ConeGeometry(.12, .4, 4), red); const pt = neck.getPointAt(.25 + k*.2); sp.position.copy(pt).add(new THREE.Vector3(-e*.38, .1, 0)); sp.rotation.z = e*.9; pivot.add(sp); } }   // (red spines down the neck)
    for (const z of [-1.72, 1.72]) for (const x of [-1.9, 1.9]){ const a = new THREE.Vector3(0, 0, z), bb = new THREE.Vector3(x, yF(x) + .8, z), arm = new THREE.Mesh(new THREE.BoxGeometry(.2, a.distanceTo(bb), .2), dkGreen); arm.position.copy(a).add(bb).multiplyScalar(.5); arm.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), bb.clone().sub(a).normalize()); pivot.add(arm); }   // (the swing arms: a V each side, from the axle down to the hull)
    { const N = 46, bulbs = new THREE.InstancedMesh(new THREE.SphereGeometry(.05, 6, 4), new THREE.MeshBasicMaterial({ color: 0xfff1b8 }), N*2), m4 = new THREE.Matrix4(); for (let k = 0; k < N; k++){ const x = -XE + .2 + (2*XE - .4)*k/(N - 1); for (const [j, z] of [[0, -1.73], [1, 1.73]]){ m4.makeTranslation(x, yF(x) + .55, z); bulbs.setMatrixAt(k*2 + j, m4); } } pivot.add(bulbs); }   // (lights along the sides)
    const s = 390 - 406.6, a = new THREE.Vector3(...P3(s, 68.4, 0)), b = new THREE.Vector3(...P3(s - 1, 68.4, 0)); sd.rotation.y = -Math.atan2(b.z - a.z, b.x - a.x);   // (its length along the pier)
    sd.position.set(...P3(s, 68.4, pierDeckH(s))); g.add(sd); PARK_ANIM.dragonRows = { ROWX, SEATZ, yF, riders }; }
  // Pacific Plunge: royal-blue square steel lattice drop tower, yellow crowned box cap, vertical sign & twin 5-seat yellow benches
  { const tw = new THREE.Group(), blue = mat(0x1565c0, .45), dkBlue = mat(0x0d47a1, .5), yel = mat(0xffca28, .4), red = mat(0xc62828, .45);
    const core = new THREE.Mesh(new THREE.BoxGeometry(1.35, 14.2, 1.35), blue); core.position.y = 7.1; tw.add(core);
    for (const [cx, cz] of [[-.72, -.72], [.72, -.72], [-.72, .72], [.72, .72]]){ const col = new THREE.Mesh(new THREE.BoxGeometry(.14, 14.4, .14), dkBlue); col.position.set(cx, 7.2, cz); tw.add(col); }
    for (let y = 1.6; y < 14; y += 1.8){ const band = new THREE.Mesh(new THREE.BoxGeometry(1.56, .1, 1.56), yel); band.position.y = y; tw.add(band); }
    const cap = new THREE.Mesh(new THREE.BoxGeometry(2.1, 1.3, 2.1), yel); cap.position.y = 14.9; tw.add(cap);
    const capTrim = new THREE.Mesh(new THREE.BoxGeometry(2.24, .22, 2.24), red); capTrim.position.y = 15.6; tw.add(capTrim);
    // vertical PACIFIC PLUNGE tower banner
    const vTex = canvasTex(128, 512, (x, w, h) => { x.fillStyle = '#0d47a1'; x.fillRect(0, 0, w, h); x.strokeStyle = '#ffca28'; x.lineWidth = 8; x.strokeRect(6, 6, w - 12, h - 12);
      x.fillStyle = '#ffeb3b'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = '900 32px Nunito, Arial, sans-serif';
      'PACIFIC'.split('').forEach((ch, i) => x.fillText(ch, w/2, 46 + i*34));
      x.fillStyle = '#ff5252'; 'PLUNGE'.split('').forEach((ch, i) => x.fillText(ch, w/2, 304 + i*34)); }, false);
    for (const sd of [-1, 1]){ const vp = new THREE.Mesh(new THREE.PlaneGeometry(.95, 4.6), new THREE.MeshBasicMaterial({ map: vTex })); vp.position.set(0, 10.6, sd*.76); if (sd < 0) vp.rotation.y = Math.PI; tw.add(vp); }
    // twin 5-seat ride benches (PARK_ANIM.plunge moves up & down)
    const car = new THREE.Group(); car.position.y = .7; tw.add(car); PARK_ANIM.plunge = car;
    const collar = new THREE.Mesh(new THREE.BoxGeometry(1.85, .5, 1.85), red); car.add(collar);
    for (const sd of [-1, 1]){ const seatBar = new THREE.Mesh(new THREE.BoxGeometry(3.1, .35, .55), yel); seatBar.position.set(0, .05, sd*1.18); car.add(seatBar);
      const backBar = new THREE.Mesh(new THREE.BoxGeometry(3.1, .65, .14), red); backBar.position.set(0, .42, sd*.92); car.add(backBar); }
    const s2 = 390 - 443; tw.position.set(...P3(s2, 70.5, pierDeckH(s2))); g.add(tw); }
  // Sig Alert EV Bumper Cars: sleek dark arena floor, red/white cushioned bumper rail, colorful tensioned shade sails & round inflatable-ring bumper cars
  { const bc = new THREE.Group(), floor = new THREE.Mesh(new THREE.BoxGeometry(14, .18, 10), mat(0x2b323a, .55)); floor.position.y = .09; bc.add(floor);
    for (const [w, d, x, z] of [[14.3, .28, 0, -5], [14.3, .28, 0, 5], [.28, 10, -7, 0], [.28, 10, 7, 0]]){
      const rail = new THREE.Mesh(new THREE.BoxGeometry(w, .75, d), mat(0xf4f4f0, .5)); rail.position.set(x, .45, z); bc.add(rail);
      const pad = new THREE.Mesh(new THREE.BoxGeometry(w + .04, .22, d + .04), mat(0xc62828, .6)); pad.position.set(x, .24, z); bc.add(pad); }
    for (const [x, z] of [[-7, -5], [7, -5], [-7, 5], [7, 5], [0, -5], [0, 5]]){ const p = new THREE.Mesh(new THREE.CylinderGeometry(.14, .16, 4.8, 8), mat(0xeeeeee, .4)); p.position.set(x, 2.4, z); bc.add(p); }
    // colorful tensioned triangular shade sails overhead (signature Pacific Park bumper-car canopy)
    const sailCols = [0x0288d1, 0xff7043, 0xffca28, 0x26a69a];
    for (let k = 0; k < 4; k++){ const sx = (k % 2 ? 3.5 : -3.5), sz = (k < 2 ? -2.4 : 2.4), sail = new THREE.Mesh(new THREE.ConeGeometry(4.6, .55, 4), new THREE.MeshStandardMaterial({ color: sailCols[k], roughness: .65, side: THREE.DoubleSide })); sail.position.set(sx, 4.65, sz); sail.rotation.y = Math.PI/4; sail.scale.set(1.08, 1, .82); bc.add(sail); }
    for (let k = 0; k < 6; k++){ const cg = new THREE.Group(), cx = -4.2 + (k % 3)*4.2, cz = k < 3 ? -2.1 : 2.1; cg.position.set(cx, .18, cz);
      const ring = new THREE.Mesh(new THREE.TorusGeometry(.78, .22, 8, 18), mat(0x1f2428, .75)); ring.rotation.x = Math.PI/2; ring.position.y = .22; cg.add(ring);
      const shell = new THREE.Mesh(new THREE.CylinderGeometry(.64, .72, .45, 14), mat([0xe53935, 0xfdd835, 0x43a047, 0x1e88e5, 0xff7043, 0x8e24aa][k], .35)); shell.position.y = .45; cg.add(shell);
      const wh = new THREE.Mesh(new THREE.TorusGeometry(.14, .025, 6, 12), mat(0x222222, .5)); wh.position.set(0, .74, .28); wh.rotation.x = .9; cg.add(wh);
      bc.add(cg); }
    put(bc, 356, -75); const sg = new THREE.Mesh(new THREE.PlaneGeometry(5.6, .8), new THREE.MeshBasicMaterial({ map: labelTex('SIG ALERT BUMPER CARS', '#0277bd', '#ffeb3b', 1024, 146, 72), side: THREE.DoubleSide })); put(sg, 356, -69.8, 5.1); }
  // Kid's Cove by the east entrance (pier research), all rideable: Inkie's Wave Jumper (seats round a center that turns clockwise at up to 6 rpm
  // and bounce like waves, under two sails), the Seaside Swing (a blue A-frame and a red sign, a 16-seat gondola swinging through a 45 degree arc)
  // and the Sea Planes (six little crop-duster planes going round; riders steer them up and down). (Where the Sea Planes stand is a guess.)
  { const wj = new THREE.Group(); put(wj, 338, -72); grp.remove(wj); g.add(wj);   // Inkie's Wave Jumper (photo): a blue base painted with waves, a center tower with a blue wave-crest crown and a red, orange and yellow
    //   spinning-top cap, and eight little boats with pink animal-print hulls that go round clockwise (6 rpm at most) and bounce like waves
    const waves = canvasTex(256, 256, (x, w, h) => { x.fillStyle = '#1565c0'; x.fillRect(0, 0, w, h); x.strokeStyle = '#64b5f6'; x.lineWidth = 6; for (let r = 30; r < 128; r += 22){ x.beginPath(); for (let a = 0; a <= 64; a++){ const t = a/64*TAU, rr = r + 5*Math.sin(t*12); x.lineTo(128 + Math.cos(t)*rr, 128 + Math.sin(t)*rr); } x.stroke(); } }, false);
    const base = new THREE.Mesh(new THREE.CylinderGeometry(4.3, 4.3, .35, 40), [std(0x0d47a1, .6), new THREE.MeshStandardMaterial({ map: waves, roughness: .6 }), std(0x0d47a1, .6)]); base.position.y = .18; wj.add(base);
    const mast = new THREE.Mesh(new THREE.CylinderGeometry(.32, .42, 3.4, 12), std(0xf4f4f0, .5)); mast.position.y = 2; wj.add(mast);
    const spin = new THREE.Group(); wj.add(spin);
    const crown = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 1.1, .55, 16), std(0x1e88e5, .5)); crown.position.y = 3.6; spin.add(crown); for (let k = 0; k < 10; k++){ const a = k/10*TAU, cr = new THREE.Mesh(new THREE.ConeGeometry(.28, .6, 6), std(k % 2 ? 0xffffff : 0x4fc3f7, .5)); cr.position.set(Math.cos(a)*1.35, 4.05, Math.sin(a)*1.35); cr.rotation.z = Math.cos(a)*-.5; cr.rotation.x = Math.sin(a)*.5; spin.add(cr); }   // (the wave crests)
    for (const [r0, r1, h, y, c] of [[.25, 2.3, .9, 4.85, 0xe53935], [2.3, 1.6, .35, 4.25, 0xff9800]]){ const m = new THREE.Mesh(new THREE.CylinderGeometry(r0, r1, h, 24), std(c, .45)); m.position.y = y; spin.add(m); } { const tip = new THREE.Mesh(new THREE.SphereGeometry(.3, 12, 8), std(0xffd200, .4)); tip.position.y = 5.4; spin.add(tip); }   // (the spinning-top cap)
    const print = canvasTex(128, 64, (x, w, h) => { x.fillStyle = '#f06292'; x.fillRect(0, 0, w, h); x.fillStyle = '#880e4f'; for (let q = 0; q < 9; q++){ x.beginPath(); x.moveTo(q*15, 0); x.lineTo(q*15 + 8, h*.45); x.lineTo(q*15 + 2, h); x.lineTo(q*15 + 6, h); x.lineTo(q*15 + 13, h*.45); x.lineTo(q*15 + 6, 0); x.fill(); } }, false);
    const hullM = new THREE.MeshStandardMaterial({ map: print, roughness: .5 }), cars = [];
    for (let k = 0; k < 8; k++){ const a = k/8*TAU, holder = new THREE.Group(); holder.position.set(Math.cos(a)*3.15, .35, Math.sin(a)*3.15); holder.rotation.y = -a; spin.add(holder); const car = new THREE.Group(); holder.add(car);
      const hull = new THREE.Mesh(new THREE.SphereGeometry(.55, 16, 8, 0, TAU, Math.PI/2, Math.PI/2), hullM); hull.scale.set(.85, .9, 1.7); hull.rotation.x = Math.PI; hull.position.y = .5; car.add(hull);   // (a round-bottomed boat, long way round the ride)
      const deck = new THREE.Mesh(new THREE.CylinderGeometry(.55, .55, .06, 16), std(0xf8bbd0, .6)); deck.scale.set(.85, 1, 1.7); deck.position.y = .5; car.add(deck);
      const bench = new THREE.Mesh(new THREE.BoxGeometry(.7, .14, .4), std(0xffffff, .5)); bench.position.set(0, .62, -.2); car.add(bench); const bar = new THREE.Mesh(new THREE.TorusGeometry(.3, .03, 6, 16, Math.PI), std(0xffd200, .4)); bar.position.set(0, .7, .35); car.add(bar);
      cars.push({ holder, car, ph: k*1.05 }); }
    PARK_ANIM.wavejump = { spin, cars, ang: 0 }; }
  { const sw = new THREE.Group(); put(sw, 345, -83); grp.remove(sw); g.add(sw); const blue = std(0x1e5fb4, .5);   // the Seaside Swing (photo): a blue steel A-frame, an arched red marquee lined with bulbs, a two-sided
    //   bench for 16 on a red-and-white striped frame that swings out through a 45 degree arc (crosswise to the beam)
    for (const z of [-2.2, 2.2]) for (const x of [-1, 1]){ const lg = new THREE.Mesh(new THREE.BoxGeometry(.24, 6.6, .24), blue); lg.position.set(x*1.55, 3.1, z); lg.rotation.z = -x*.25; sw.add(lg); }
    const beam = new THREE.Mesh(new THREE.BoxGeometry(.34, .34, 4.9), blue); beam.position.y = 6.2; sw.add(beam);
    { const sgT = canvasTex(512, 200, (x, w, h) => { x.fillStyle = '#c62828'; x.beginPath(); x.moveTo(10, h - 10); x.quadraticCurveTo(w/2, -50, w - 10, h - 10); x.closePath(); x.fill(); x.fillStyle = '#fff'; x.font = '900 52px Nunito, sans-serif'; x.textAlign = 'center'; x.fillText('SEA SIDE SWING', w/2, h - 52);
        x.fillStyle = '#ffe082'; for (let q = 0; q <= 24; q++){ const u = q/24, bx2 = lerp(10, w - 10, u), by2 = (1 - u)*(1 - u)*(h - 10) + 2*u*(1 - u)*-50 + u*u*(h - 10); x.beginPath(); x.arc(bx2, by2 + 10, 7, 0, TAU); x.fill(); } }, false);
      for (const sd of [1, -1]){ const sg = new THREE.Mesh(new THREE.PlaneGeometry(4.4, 1.7), new THREE.MeshBasicMaterial({ map: sgT, transparent: true })); sg.position.set(sd*.2, 7.2, 0); sg.rotation.y = sd*Math.PI/2; sw.add(sg); } }
    const pivot = new THREE.Group(); pivot.position.y = 6; sw.add(pivot); const stripe = canvasTex(64, 256, (x, w, h) => { for (let q = 0; q < 8; q++){ x.fillStyle = q % 2 ? '#ffffff' : '#d32f2f'; x.fillRect(0, q*32, w, 32); } }, false), strM = new THREE.MeshStandardMaterial({ map: stripe, roughness: .5 });
    for (const z of [-1.75, 1.75]){ const arm = new THREE.Mesh(new THREE.BoxGeometry(.16, 4.6, .16), strM); arm.position.set(0, -2.3, z); pivot.add(arm); }
    const car = new THREE.Group(); car.position.y = -4.8; pivot.add(car);
    const frame = new THREE.Mesh(new THREE.BoxGeometry(1.9, .14, 3.7), strM); frame.position.y = -.2; car.add(frame);
    for (const x of [-.5, .5]){ const bench = new THREE.Mesh(new THREE.BoxGeometry(.5, .12, 3.4), std(0xff6d00, .5)); bench.position.set(x, .2, 0); car.add(bench); const bk = new THREE.Mesh(new THREE.BoxGeometry(.1, .7, 3.4), std(0xe65100, .5)); bk.position.set(x*.2, .55, 0); car.add(bk);
      const lap = new THREE.Mesh(new THREE.BoxGeometry(.05, .05, 3.3), std(0xffd200, .4)); lap.position.set(x*1.75, .55, 0); car.add(lap); }   // (back to back, eight a side, with a yellow lap bar)
    PARK_ANIM.swing = { pivot, car, cars: [{ car }], ang: 0, seat: new THREE.Vector3(.55, .26, .3), face: new THREE.Vector3(1, 0, 0) }; }
  { const sp = new THREE.Group(); put(sp, 382, -81); grp.remove(sp); g.add(sp); const base = new THREE.Mesh(new THREE.CylinderGeometry(4.2, 4.2, .35, 24), std(0x8bc34a, .6)); base.position.y = .18; sp.add(base);
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(.35, .5, 3.4, 10), std(0xe53935, .5)); hub.position.y = 1.9; sp.add(hub); const spin = new THREE.Group(); spin.position.y = 2.2; sp.add(spin); const cars = [];
    for (let k = 0; k < 6; k++){ const a = k/6*TAU, arm = new THREE.Group(); arm.rotation.y = a; spin.add(arm); const bar = new THREE.Mesh(new THREE.BoxGeometry(3.6, .1, .1), std(0x9aa0a6, .4, .5)); bar.position.x = 1.8; arm.add(bar);
      const car = new THREE.Group(); car.position.set(3.6, -1.2, 0); arm.add(car); const col = [0xffd200, 0xe53935, 0x1e88e5][k % 3], body = new THREE.Mesh(new THREE.CylinderGeometry(.32, .22, 1.8, 10), std(col, .45)); body.rotation.x = Math.PI/2; car.add(body);
      const wing = new THREE.Mesh(new THREE.BoxGeometry(2.4, .07, .5), std(col, .45)); wing.position.set(0, .12, .15); car.add(wing); const wing2 = wing.clone(); wing2.position.y = .55; car.add(wing2); for (const x of [-1, 1]){ const st = new THREE.Mesh(new THREE.BoxGeometry(.04, .45, .04), std(0x333333, .5)); st.position.set(x, .33, .15); car.add(st); }
      const prop = new THREE.Mesh(new THREE.BoxGeometry(.9, .08, .03), std(0x333333, .5)); prop.position.z = .95; car.add(prop); cars.push({ arm, car, prop }); }
    PARK_ANIM.seaplanes = { spin, cars, ang: 0 }; }
  { const fh = new THREE.Group(); put(fh, 366, -81); grp.remove(fh); g.add(fh); { const a = new THREE.Vector3(...P3(390 - 366, 81, 0)), b = new THREE.Vector3(...P3(390 - 366, 82, 0)); fh.rotation.y = -Math.atan2(b.z - a.z, b.x - a.x); }   // (the seats face out over the beach)   // Inkie's Frog Hopper (photo): a yellow-orange tower with a big green frog head on top, a row of seven green seats on a yellow
    //   panel painted with crabs and fish; it springs riders straight up to over 18 ft in hops and drops them (rideable)
    const tw = new THREE.Mesh(new THREE.BoxGeometry(.9, 7.6, .9), std(0xffa000, .5)); tw.position.y = 3.8; fh.add(tw); const foot = new THREE.Mesh(new THREE.BoxGeometry(3.4, .3, 3.4), std(0x2e7d32, .6)); foot.position.y = .15; fh.add(foot);
    const head = new THREE.Mesh(new THREE.SphereGeometry(.95, 16, 12), std(0x43a047, .5)); head.scale.set(1, .8, 1.1); head.position.set(.2, 8.1, 0); fh.add(head);
    for (const z of [-.45, .45]){ const eye = new THREE.Mesh(new THREE.SphereGeometry(.3, 12, 10), std(0xffffff, .4)); eye.position.set(.5, 8.65, z); fh.add(eye); const pu = new THREE.Mesh(new THREE.SphereGeometry(.14, 10, 8), std(0x111111, .4)); pu.position.set(.74, 8.7, z); fh.add(pu); }
    { const mouth = new THREE.Mesh(new THREE.TorusGeometry(.55, .05, 6, 16, Math.PI), std(0x1b5e20, .5)); mouth.rotation.set(0, Math.PI/2, Math.PI); mouth.position.set(1.05, 8.0, 0); fh.add(mouth); }
    const car = new THREE.Group(); fh.add(car);
    const panelT = canvasTex(256, 96, (x, w, h) => { x.fillStyle = '#ffd200'; x.fillRect(0, 0, w, h); for (let q = 0; q < 6; q++){ x.fillStyle = q % 2 ? '#e53935' : '#29b6f6'; x.beginPath(); x.ellipse(20 + q*44, 60, 14, 9, 0, 0, TAU); x.fill(); x.fillRect(q % 2 ? 6 + q*44 : 32 + q*44, 55, 8, 10); } }, false);
    const panel = new THREE.Mesh(new THREE.BoxGeometry(.12, 1.1, 3.6), [new THREE.MeshStandardMaterial({ map: panelT, roughness: .5 }), std(0xffd200, .5), std(0xffd200, .5), std(0xffd200, .5), std(0xffd200, .5), std(0xffd200, .5)]); panel.position.set(.52, .2, 0); car.add(panel);
    for (let k = 0; k < 7; k++){ const z = -1.5 + k*.5, st = new THREE.Mesh(new THREE.BoxGeometry(.42, .1, .42), std(0x43a047, .5)); st.position.set(.82, 0, z); car.add(st); const bk = new THREE.Mesh(new THREE.BoxGeometry(.08, .55, .42), std(0x43a047, .5)); bk.position.set(.62, .3, z); car.add(bk);
      const bar = new THREE.Mesh(new THREE.BoxGeometry(.05, .05, .4), std(0xffd200, .4)); bar.position.set(1.08, .42, z); car.add(bar); }
    car.position.y = .6; PARK_ANIM.frog = { car, seat: new THREE.Vector3(.86, .06, .0) }; }
  // the two little spinning rides by the Sea Dragon, now rideable (pier research): Inkie's Air Lift (hot-air-balloon cars that whirl round and rise
  // and fall: the blue, purple and yellow balls) and Shark Frenzy (cars that whirl round a circular track and spin on their own)
  { const al = new THREE.Group(); put(al, 376, -72); grp.remove(al); g.add(al);   // Inkie's Air Lift (photo): eight hot-air-balloon cars, white balloons with blue or purple panels edged in bulbs, round striped baskets,
    //   on arms from a blue center tower with yellow hubs; the balloons go round and rise and fall, and you spin your own basket like a teacup
    const base = new THREE.Mesh(new THREE.CylinderGeometry(6, 6, .5, 32), std(0xeeeeee, .7)); base.position.y = .25; al.add(base);
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(.5, .75, 4.8, 12), std(0x1e88e5, .5)); hub.position.y = 2.6; al.add(hub); for (const y of [1.25, 4.9]){ const yh = new THREE.Mesh(new THREE.CylinderGeometry(.85, .85, .45, 16), std(0xffd200, .45)); yh.position.y = y; al.add(yh); }
    const top = new THREE.Mesh(new THREE.SphereGeometry(1.1, 16, 10), std(0x1e88e5, .45)); top.position.y = 5.6; al.add(top);
    const spin = new THREE.Group(); spin.position.y = 1.25; al.add(spin); const cars = [];
    const bT = col => canvasTex(256, 128, (x, w, h) => { x.fillStyle = '#ffffff'; x.fillRect(0, 0, w, h); for (let q = 0; q < 8; q++) if (q % 2){ x.fillStyle = col; x.fillRect(q*32, 0, 32, h); } x.fillStyle = '#c62828'; x.font = '900 18px Nunito, sans-serif'; x.textAlign = 'center'; x.fillText('PACIFIC PARK', w/2, h*.55); }, false);
    const balM = [bT('#1e6fd9'), bT('#7b3fb5')].map(t => new THREE.MeshStandardMaterial({ map: t, roughness: .45 })), bulbG = new THREE.SphereGeometry(.045, 6, 4), bulbM = new THREE.MeshBasicMaterial({ color: 0xfff2b0 });
    const basT = col => canvasTex(128, 32, (x, w, h) => { for (let q = 0; q < 16; q++){ x.fillStyle = q % 2 ? '#ffffff' : col; x.fillRect(q*8, 0, 8, h); } }, false), basM = [basT('#1e6fd9'), basT('#ec407a')].map(t => new THREE.MeshStandardMaterial({ map: t, roughness: .6, side: THREE.DoubleSide }));
    for (let k = 0; k < 8; k++){ const a = k/8*TAU, arm = new THREE.Group(); arm.rotation.y = a; spin.add(arm); const bar = new THREE.Mesh(new THREE.BoxGeometry(4.6, .14, .14), std(0x9aa0a6, .4, .5)); bar.position.x = 2.3; arm.add(bar);
      const car = new THREE.Group(); car.position.x = 4.6; arm.add(car); const balloon = new THREE.Mesh(new THREE.SphereGeometry(.85, 18, 12), balM[k % 2]); balloon.scale.y = 1.15; balloon.position.y = 2.25; car.add(balloon);
      for (let q = 0; q < 16; q++){ const ba = q/16*TAU, bl = new THREE.Mesh(bulbG, bulbM); bl.position.set(Math.cos(ba)*.86, 2.25, Math.sin(ba)*.86); car.add(bl); }   // (the ring of bulbs round its middle)
      const basket = new THREE.Mesh(new THREE.CylinderGeometry(.65, .55, .65, 18, 1, true), basM[k % 2]); basket.position.y = .33; car.add(basket); const fl = new THREE.Mesh(new THREE.CircleGeometry(.55, 18), std(0x8a6a48, .8)); fl.rotation.x = -Math.PI/2; fl.position.y = .02; car.add(fl);
      const seat = new THREE.Mesh(new THREE.CylinderGeometry(.5, .5, .1, 18, 1, false, Math.PI/2, Math.PI), std(0xffffff, .6)); seat.position.y = .38; car.add(seat); const wh = new THREE.Mesh(new THREE.TorusGeometry(.18, .03, 6, 16), std(0xffd200, .4)); wh.rotation.x = Math.PI/2.4; wh.position.set(0, .7, .25); car.add(wh);   // (a seat round the back and the spinning wheel in the middle)
      for (let j = 0; j < 4; j++){ const rope = new THREE.Mesh(new THREE.CylinderGeometry(.015, .015, 1.4, 4), std(0x444444, .8)); const ra = j/4*TAU + .4; rope.position.set(Math.cos(ra)*.55, 1.2, Math.sin(ra)*.55); car.add(rope); } cars.push({ arm, car }); }
    PARK_ANIM.airlift = { spin, cars, ang: 0 }; }
  { const sf = new THREE.Group(); put(sf, 388, -66); grp.remove(sf); g.add(sf);   // Shark Frenzy (photo): seven breaching-shark cars (Blue, Bull, Great White, Lemon, Mako, Sand Tiger, Tiger), riders sit in the open
    //   mouth, white teeth round a pink inside; they whirl round the track and spin on their own. The base is painted with waves; the sign is a blue oval on a yellow pole
    const waves = canvasTex(256, 256, (x, w, h) => { x.fillStyle = '#0e5a8a'; x.fillRect(0, 0, w, h); x.strokeStyle = '#4fc3f7'; x.lineWidth = 5; for (let r = 20; r < 128; r += 18){ x.beginPath(); for (let a = 0; a <= 80; a++){ const t = a/80*TAU, rr = r + 4*Math.sin(t*16 + r); x.lineTo(128 + Math.cos(t)*rr, 128 + Math.sin(t)*rr); } x.stroke(); } }, false);
    const base = new THREE.Mesh(new THREE.CylinderGeometry(4.8, 4.8, .4, 40), [std(0x0e5a8a, .6), new THREE.MeshStandardMaterial({ map: waves, roughness: .6 }), std(0x0e5a8a, .6)]); base.position.y = .2; sf.add(base); const ring = new THREE.Mesh(new THREE.TorusGeometry(3.3, .12, 6, 48), std(0xffd200, .5)); ring.rotation.x = Math.PI/2; ring.position.y = .45; sf.add(ring);
    { const pole = new THREE.Mesh(new THREE.CylinderGeometry(.1, .12, 4.2, 8), std(0xffd200, .5)); pole.position.set(0, 2.3, 0); sf.add(pole); const ovM = new THREE.MeshBasicMaterial({ map: labelTex('SHARK FRENZY', '#1565c0', '#ffffff', 512, 256, 64) }); for (const r of [0, Math.PI]){ const ov = new THREE.Mesh(new THREE.CircleGeometry(1, 32), ovM); ov.scale.set(1.5, .75, 1); ov.position.set(0, 4.6, 0); ov.rotation.y = r; ov.translateZ(.02); sf.add(ov); } }   // (a sign on both faces, reading right from either side)
    const spin = new THREE.Group(); sf.add(spin); const cars = [], SHK = [0x5c7f9e, 0x8d8f91, 0xdfe3e6, 0xd4c06a, 0x3f6fa0, 0xa1887f, 0x7d8f6a];   // (blue, bull, great white, lemon, mako, sand tiger, tiger)
    const pink = Object.assign(std(0xf48fb1, .6), { side: THREE.DoubleSide }), white = std(0xffffff, .4);
    for (let k = 0; k < 7; k++){ const a = k/7*TAU, holder = new THREE.Group(); holder.position.set(Math.cos(a)*3.2, .45, Math.sin(a)*3.2); spin.add(holder); const car = new THREE.Group(); holder.add(car); const skin = std(SHK[k], .45);
      const tub = new THREE.Mesh(new THREE.CylinderGeometry(.85, .7, .7, 16, 1, true), pink); tub.position.y = .35; car.add(tub); const flr = new THREE.Mesh(new THREE.CircleGeometry(.72, 16), std(0x37474f, .7)); flr.rotation.x = -Math.PI/2; flr.position.y = .04; car.add(flr);
      const upper = new THREE.Mesh(new THREE.SphereGeometry(.95, 18, 10, Math.PI*1.35, Math.PI*1.3, 0, Math.PI*.55), Object.assign(skin.clone(), { side: THREE.DoubleSide })); upper.position.set(-.05, .65, 0); upper.scale.set(1.15, 1, 1); car.add(upper);   // (the shark's head arching over the back: the open mouth faces forward and you sit in it)
      const lower = new THREE.Mesh(new THREE.CylinderGeometry(.9, .75, .38, 18, 1, true), skin); lower.position.y = .19; car.add(lower);
      const hood = (ph, th) => new THREE.Vector3(-.05 - 1.15*.95*Math.cos(ph)*Math.sin(th), .65 + .95*Math.cos(th), .95*Math.sin(ph)*Math.sin(th));
      for (const ph of [Math.PI*.65, Math.PI*1.35]) for (let q = 0; q < 6; q++){ const tooth = new THREE.Mesh(new THREE.ConeGeometry(.055, .15, 4), white); tooth.position.copy(hood(ph, Math.PI*(.14 + q*.07))); tooth.rotation.x = Math.PI; car.add(tooth); }   // (teeth down the upper jaw,
      for (let q = 0; q < 9; q++){ const ta = -Math.PI*.42 + q/8*Math.PI*.84, tooth = new THREE.Mesh(new THREE.ConeGeometry(.055, .15, 4), white); tooth.position.set(Math.cos(ta)*.86, .45, Math.sin(ta)*.86); car.add(tooth); }   //  and up from the lower one)
      for (const sd of [1, -1]){ const ey = new THREE.Mesh(new THREE.SphereGeometry(.08, 8, 6), std(0x111111, .3)); ey.position.copy(hood(sd > 0 ? Math.PI*.7 : Math.PI*1.3, Math.PI*.3)).multiplyScalar(1.02); car.add(ey); }
      const fin = new THREE.Mesh(new THREE.ConeGeometry(.25, .7, 3), skin); fin.position.set(-.45, 1.72, 0); fin.rotation.z = .5; car.add(fin);
      const bench = new THREE.Mesh(new THREE.BoxGeometry(.4, .3, 1.15), std(0xf06292, .6)); bench.position.set(-.38, .2, 0); car.add(bench); cars.push({ holder, car, ph: k*1.7 }); }
    PARK_ANIM.frenzy = { spin, cars, ang: 0, seat: new THREE.Vector3(-.3, .36, 0), face: new THREE.Vector3(1, 0, 0) }; }
  g.add(grp); mergeStatic(grp); }

export function buildPacificPark(g, P3){
  const W = PP.wheel, steel = std(0xf2f2f2, .35, .4), wheel = new THREE.Group(), spin = new THREE.Group(); wheel.position.set(...P3(W.s, W.t, pierDeckH(W.s) + W.hub)); wheel.add(spin); g.add(wheel);
  { const a = new THREE.Vector3(...P3(...W.a, 0)), b = new THREE.Vector3(...P3(...W.b, 0)); wheel.rotation.y = -Math.atan2(b.z - a.z, b.x - a.x); }   // (turned to stand on its real diagonal)
  for (const z of [-1.3, 1.3]){ for (const [r, w] of [[W.R, .17], [W.R*.55, .1]]){   // (the two rims, far enough apart for the gondolas to hang between them)
    const ring = new THREE.Mesh(new THREE.TorusGeometry(r, w, 8, 72), steel); ring.position.z = z; spin.add(ring); } }
  for (let k = 0; k < W.n; k++){ const a = k/W.n*TAU; for (const z of [-1.3, 1.3]){ const sp = new THREE.Mesh(new THREE.BoxGeometry(W.R, .08, .08), steel); sp.position.set(Math.cos(a)*W.R/2, Math.sin(a)*W.R/2, z); sp.rotation.z = a; spin.add(sp); } }
  const hub = new THREE.Mesh(new THREE.CylinderGeometry(.7, .7, 3.4, 16), steel); hub.rotation.x = Math.PI/2; wheel.add(hub);
  // iconic circular white-and-blue PACIFIC PARK hub signs on both sides of the Ferris wheel axle
  { const hubTex = canvasTex(512, 512, (x, w, h) => { const c = w/2;
      x.fillStyle = '#ffffff'; x.beginPath(); x.arc(c, c, 248, 0, TAU); x.fill();
      x.strokeStyle = '#1565c0'; x.lineWidth = 22; x.beginPath(); x.arc(c, c, 224, 0, TAU); x.stroke();
      x.strokeStyle = '#ffca28'; x.lineWidth = 10; x.beginPath(); x.arc(c, c, 198, 0, TAU); x.stroke();
      x.fillStyle = '#1565c0'; x.beginPath(); x.arc(c, c, 186, 0, TAU); x.fill();
      x.fillStyle = '#ffffff'; x.textAlign = 'center'; x.textBaseline = 'middle';
      x.font = '900 72px Nunito, Arial, sans-serif'; x.fillText('PACIFIC', c, c - 36);
      x.fillStyle = '#ffeb3b'; x.font = '900 78px Nunito, Arial, sans-serif'; x.fillText('PARK', c, c + 44);
      x.fillStyle = '#cce6ff'; x.font = '700 22px Arial, sans-serif'; x.fillText('SANTA MONICA PIER', c, c + 118); }, false);
    const hubMat = new THREE.MeshBasicMaterial({ map: hubTex });
    for (const sd of [-1, 1]){ const disc = new THREE.Mesh(new THREE.CircleGeometry(2.15, 32), hubMat); disc.position.z = sd*1.76; if (sd < 0) disc.rotation.y = Math.PI; wheel.add(disc); } }
  const leg = (x0, y0, z0, x1, y1, z1) => { const a = new THREE.Vector3(x0, y0, z0), b = new THREE.Vector3(x1, y1, z1), m = new THREE.Mesh(new THREE.BoxGeometry(.35, a.distanceTo(b), .35), steel); m.position.copy(a).add(b).multiplyScalar(.5); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), b.clone().sub(a).normalize()); wheel.add(m); };
  for (const z of [-1.8, 1.8]) for (const x of [-6.5, 6.5]) leg(x, -W.hub, z*1.4, 0, 0, z*.7);
  const LN = 96, lights = new THREE.InstancedMesh(new THREE.BoxGeometry(.07, W.R*TAU/96*.8, .07), new THREE.MeshBasicMaterial({ color: 0xffffff }), LN*2), m4 = new THREE.Matrix4(), c = new THREE.Color();   // (LED strips: short bright bars round the rims and along the spokes, not bulbs)
  for (let k = 0; k < LN; k++) for (const [j, z] of [[0, -1.3], [1, 1.3]]){ const a = k/LN*TAU; m4.makeRotationZ(a).setPosition(Math.cos(a)*(W.R + .2), Math.sin(a)*(W.R + .2), z); lights.setMatrixAt(k*2 + j, m4); lights.setColorAt(k*2 + j, c.setHSL(k/LN, .9, .6)); }
  spin.add(lights);
  // the LED show (research: 174,000+ LEDs on the 40 spokes and the hubs since 2016, computer-made shows every evening): lights all along every spoke too
  const SN = 18, spk = new THREE.InstancedMesh(new THREE.BoxGeometry((W.R - 1.2)/SN*.8, .06, .06), new THREE.MeshBasicMaterial({ color: 0xffffff }), W.n*2*SN);
  for (let k = 0; k < W.n; k++) for (const [j, z] of [[0, -1.35], [1, 1.35]]) for (let q = 0; q < SN; q++){ const a = k/W.n*TAU, r = 1 + (W.R - 1.2)*q/(SN - 1); m4.makeRotationZ(a).setPosition(Math.cos(a)*r, Math.sin(a)*r, z); spk.setMatrixAt((k*2 + j)*SN + q, m4); spk.setColorAt((k*2 + j)*SN + q, c.setRGB(.2, .2, .2)); }
  spin.add(spk); PP.leds = { rim: lights, spk, LN, SN, n: W.n, next: 0 };
  const gond = [], GC = [0xe53935, 0xfdd835];
  /* the gondolas (research, Aug 2026 photo): open hexagonal tubs, alternating red and yellow, under dark-gray hexagonal canopies on a center
     pole, hung from the rim; two benches facing each other (six adults). Some carry other riders. */
  const canopyM = std(0x3a3d42, .55, .2), whiteM = std(0xf4f4f0, .5), poleM = std(0xd8d8d8, .35, .6), riderG = new THREE.CapsuleGeometry(.2, .42, 3, 8), headG = new THREE.SphereGeometry(.13, 10, 8), R = mulberry(51);
  for (let k = 0; k < W.n; k++){ const gp = new THREE.Group(), cm = std(GC[k % GC.length], .5), sway = new THREE.Group(); gp.add(sway); gp.userData.sway = sway;
    const hang = new THREE.Mesh(new THREE.CylinderGeometry(.06, .06, .45, 8), poleM); hang.position.y = -.22; sway.add(hang);
    const roof = new THREE.Mesh(new THREE.CylinderGeometry(.22, 1.12, .38, 6), canopyM); roof.position.y = -.62; sway.add(roof);
    const eave = new THREE.Mesh(new THREE.CylinderGeometry(1.12, 1.12, .06, 6), canopyM); eave.position.y = -.84; sway.add(eave);
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(.05, .05, 1.5, 8), poleM); pole.position.y = -1.58; sway.add(pole);
    const floor = new THREE.Mesh(new THREE.CylinderGeometry(1, .96, .1, 6), cm); floor.position.y = -2.3; sway.add(floor);
    const tub = new THREE.Mesh(new THREE.CylinderGeometry(1.02, .98, .72, 6, 1, true), new THREE.MeshStandardMaterial({ color: GC[k % GC.length], roughness: .5, side: THREE.DoubleSide })); tub.position.y = -1.95; sway.add(tub);
    const lip = new THREE.Mesh(new THREE.TorusGeometry(1.02, .045, 6, 6), whiteM); lip.rotation.x = Math.PI/2; lip.rotation.z = Math.PI/6; lip.position.y = -1.59; sway.add(lip);
    for (const z of [-.55, .55]){ const bn = new THREE.Mesh(new THREE.BoxGeometry(1.25, .08, .36), whiteM); bn.position.set(0, -1.88, z); sway.add(bn); const bk = new THREE.Mesh(new THREE.BoxGeometry(1.2, .38, .06), whiteM); bk.position.set(0, -1.66, z*1.42); sway.add(bk); }
    gp.userData.riders = []; if (k % 3 !== 1) for (let q = 0; q < 1 + (R()*3|0); q++){ const z = q % 2 ? .52 : -.52, x = -.4 + (q >> 1)*.8, b = new THREE.Mesh(riderG, std([0x1e88e5, 0xffffff, 0x43a047, 0xf06292, 0x222222, 0xffb300][(k + q*5) % 6], .7)); b.position.set(x, -1.5, z); sway.add(b);
      const hd = new THREE.Mesh(headG, std([0x8d5524, 0xc68642, 0xe0ac69, 0xf1c27d][(k*7 + q) % 4], .6)); hd.position.set(x, -1.06, z); sway.add(hd); gp.userData.riders.push(b, hd); }   // (other riders, sitting)
    wheel.add(gp); gond.push(gp); }
  { const pz = (() => { const v = new THREE.Vector3(...P3(PIER_SPOTS[0].s, PIER_SPOTS[0].t, 0)); wheel.updateMatrixWorld(); return Math.sign(wheel.worldToLocal(v).z) || 1; })();   // (the loading side: toward the line)
    PP.wheel.side = pz; const plat = new THREE.Mesh(new THREE.BoxGeometry(4.6, .18, 3.4), std(0x8d8f91, .8)); plat.position.set(0, -W.hub + .09, pz*1.1); wheel.add(plat);
    const edge = new THREE.Mesh(new THREE.BoxGeometry(4.6, .02, .12), std(0xfdd835, .6)); edge.position.set(0, -W.hub + .19, pz*-.62); wheel.add(edge);   // (the yellow edge where the gondola stops)
    for (const x of [-2.3, 2.3]){ const r = new THREE.Mesh(new THREE.BoxGeometry(.05, 1, 3.4), poleM); r.position.set(x, -W.hub + .68, pz*1.1); wheel.add(r); const rt = new THREE.Mesh(new THREE.BoxGeometry(.06, .06, 3.4), poleM); rt.position.set(x, -W.hub + 1.15, pz*1.1); wheel.add(rt); }   // (rails each side)
    const bth = new THREE.Mesh(new THREE.BoxGeometry(1.4, 2.3, 1.4), std(0xf4f4f0, .6)); bth.position.set(3.4, -W.hub + 1.15, pz*1.6); wheel.add(bth); const btr = new THREE.Mesh(new THREE.BoxGeometry(1.6, .12, 1.6), std(0xc62828, .5)); btr.position.set(3.4, -W.hub + 2.36, pz*1.6); wheel.add(btr);   // (the operator's booth)
    const op = new THREE.Mesh(riderG, std(0xc62828, .7)); op.position.set(2.75, -W.hub + .55, pz*1.2); wheel.add(op); const oh = new THREE.Mesh(headG, std(0xc68642, .6)); oh.position.set(2.75, -W.hub + 1, pz*1.2); wheel.add(oh); }   // (and the operator, in a red Pacific Park shirt)
  // the West Coaster: yellow tubular steel spine with twin parallel running rails, steel cross-ties, and fat colored columns with cross-arms
  const pts = PP.coaster.map(([s, t, h]) => new THREE.Vector3(...P3(s, t, pierDeckH(s) + h))), curve = new THREE.CatmullRomCurve3(pts, true, 'centripetal');
  g.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 420, .15, 8, true), std(0xfdd835, .4, .35)));
  { const N = 420, P = curve.getSpacedPoints(N), railL = [], railR = [], ties = [];
    const railM = std(0xfdd835, .35, .45), tieM = std(0xfbc02d, .45, .35), colM = [0xc2185b, 0x7b1fa2, 0x00897b, 0x43a047, 0xd81b60].map(h => std(h, .45, .3));
    for (let i = 0; i < N; i++){ const p = P[i], q = P[(i + 1) % N], dir = q.clone().sub(p).normalize(), side = new THREE.Vector3(-dir.z, 0, dir.x).normalize();
      railL.push(p.clone().addScaledVector(side, .42).add(new THREE.Vector3(0, .12, 0)));
      railR.push(p.clone().addScaledVector(side, -.42).add(new THREE.Vector3(0, .12, 0)));
      if (i % 3 === 0){ const tie = new THREE.BoxGeometry(.09, .07, .96); const m4 = new THREE.Matrix4().lookAt(p, p.clone().add(side), new THREE.Vector3(0, 1, 0)); m4.setPosition(p.x, p.y + .06, p.z); tie.applyMatrix4(m4); ties.push(tie); }
      if (i % 12 === 0){ const cm = colM[(i/12) % 5], col = new THREE.Mesh(new THREE.CylinderGeometry(.27, .3, 1, 12), cm); const gy = (() => { const [ls, lt] = landST(p.x/U, p.z/U); return pierDeckH(ls); })(); col.scale.y = Math.max(.1, p.y - .35 - gy); col.position.set(p.x, (p.y - .35 + gy)/2, p.z); g.add(col);
        const arm = new THREE.Mesh(new THREE.BoxGeometry(.32, .3, 1.5), cm); arm.position.copy(p).add(new THREE.Vector3(0, -.38, 0)); arm.lookAt(p.clone().add(side).setY(p.y - .38)); g.add(arm); } }
    g.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(railL, true), 420, .052, 6, true), railM));
    g.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(railR, true), 420, .052, 6, true), railM));
    if (ties.length) g.add(new THREE.Mesh(mergeGeometries(ties), tieM)); }
  /* the train (research: one red train, 5 cars, each 3 rows of 2 = 30 riders): open cars with high seat backs, a lap bar for each row, a
     rounded nose on the front car, wheels hugging the track. Some seats carry other riders, a new mix every time it goes round. Car-local: +x forward. */
  const train = new THREE.Group(); { const redM = std(0xc62828, .35, .25), trimM = std(0xf4f4f0, .4), blkM = std(0x1d1d1f, .7), barM = std(0xc9ced3, .3, .7), seatM = std(0x263238, .75), yelM = std(0xfdd835, .45),
      riderG = new THREE.CapsuleGeometry(.16, .34, 3, 8), headG = new THREE.SphereGeometry(.115, 10, 8), RC = mulberry(77), wheelG = new THREE.CylinderGeometry(.11, .11, .09, 10); wheelG.rotateX(Math.PI/2);
    for (let k = 0; k < 5; k++){ const car = new THREE.Group(), add = (geo, m, x, y, z) => { const me = new THREE.Mesh(geo, m); me.position.set(x, y, z); me.castShadow = true; car.add(me); return me; };
      add(new THREE.BoxGeometry(2.5, .14, 1.22), redM, 0, .3, 0);   // the floor pan
      for (const z of [-.6, .6]){ add(new THREE.BoxGeometry(2.5, .46, .07), redM, 0, .58, z); add(new THREE.BoxGeometry(2.5, .05, .09), trimM, 0, .83, z); }   // the sides, with a white stripe on top
      add(new THREE.BoxGeometry(.07, .46, 1.22), redM, -1.22, .58, 0);
      for (const r of [0, 1, 2]){ const x = .78 - r*.8; add(new THREE.BoxGeometry(.44, .14, 1.1), seatM, x - .04, .49, 0);   // the seat (its top 0.56 above the rail)
        add(new THREE.BoxGeometry(.09, .6, 1.12), redM, x - .3, .83, 0); add(new THREE.BoxGeometry(.1, .05, 1.12), trimM, x - .3, 1.14, 0);   // the high seat back
        add(new THREE.BoxGeometry(.05, .05, .92), barM, x + .3, .84, 0); for (const z of [-.47, .47]) add(new THREE.BoxGeometry(.05, .3, .05), barM, x + .3, .7, z); }   // the lap bar
      if (k === 0){ const nose = add(new THREE.SphereGeometry(.62, 18, 10, 0, Math.PI), redM, 1.25, .5, 0); nose.scale.set(.75, .55, 1); nose.rotation.y = Math.PI/2; const st = add(new THREE.BoxGeometry(.1, .3, 1.24), yelM, 1.3, .55, 0); st.scale.y = .5; }   // (a rounded nose with a yellow band)
      else { add(new THREE.BoxGeometry(.07, .46, 1.22), redM, 1.22, .58, 0); add(new THREE.BoxGeometry(.5, .08, .08), blkM, 1.45, .25, 0); }   // (the coupling to the car ahead)
      for (const x of [-.95, .95]) for (const z of [-.32, .32]){ add(wheelG, blkM, x, .1, z); }
      car.userData.riders = []; for (const r of [0, 1, 2]) for (const sd of [0, 1]){ const x = .78 - r*.8 - .02, z = sd ? .28 : -.28, b = add(riderG, std([0x1e88e5, 0xffffff, 0x43a047, 0xf06292, 0x222222, 0xffb300, 0x8e24aa, 0xff7043][(RC()*8)|0], .7), x, .56 + .27, z), hd = add(headG, std([0x8d5524, 0xc68642, 0xe0ac69, 0xf1c27d][(RC()*4)|0], .6), x - .02, .56 + .65, z); b.visible = hd.visible = false; car.userData.riders.push([b, hd]); }
      train.add(car); } }
  g.add(train);
  { const S0 = -34.6, S1 = -17.7, T0 = 72.8, T1 = 81.1, dk = pierDeckH(-26), bxs = (s0, s1, t0, t1, y0, y1, hex) => { const m = new THREE.Mesh(new THREE.BoxGeometry(s1 - s0, y1 - y0, t1 - t0), std(hex, .7)); m.position.set(...P3((s0 + s1)/2, (t0 + t1)/2, dk + (y0 + y1)/2)); g.add(m); return m; };   // West Coaster station: wooden loading deck, white safety rails, pitched red/white gable roof with solar panels, and glowing marquee
    bxs(S0, S1, T0, 77.2, 0, 1.25, 0x8d6e63); bxs(S0, S1, 78.6, T1, 0, 1.25, 0x8d6e63); bxs(S0, S1, T1 - .25, T1, 1.25, 4.4, 0xf4ead2);
    bxs(S0 - .35, S1 + .35, T0 - .35, T1 + .35, 4.4, 4.72, 0xc62828);
    // pitched gable canopy over the station + rooftop solar panels
    const rLen = S1 - S0 + .7, rSpan = T1 - T0 + .7, slope = new THREE.BoxGeometry(rLen, .14, rSpan*.56);
    for (const sd of [-1, 1]){ const sl = new THREE.Mesh(slope, std(0xd32f2f, .55)); sl.position.set(...P3((S0 + S1)/2, (T0 + T1)/2 + sd*rSpan*.24, dk + 5.25)); sl.rotation.x = sd*.26; g.add(sl); }
    for (let sx = S0 + 1.2; sx < S1 - 1.2; sx += 2.3){ const sol = new THREE.Mesh(new THREE.BoxGeometry(2.0, .06, 2.6), std(0x1a2c4a, .25, .4)); sol.position.set(...P3(sx, (T0 + T1)/2 - 1.8, dk + 5.42)); sol.rotation.x = -.26; g.add(sol); }
    for (const ss of [S0 + .2, (S0 + S1)/2, S1 - .2]) for (const tt of [T0 + .2, 77.1]) bxs(ss - .12, ss + .12, tt - .12, tt + .12, 1.25, 4.4, 0xf4f4f0);
    bxs(S0 + .2, S1 - .2, T0 + .15, T0 + .25, 2.2, 2.3, 0xf4f4f0);
    const sg = new THREE.Mesh(new THREE.PlaneGeometry(6.4, 1.05), new THREE.MeshBasicMaterial({ map: labelTex('WEST COASTER', '#c62828', '#ffeb3b', 1024, 170, 120), side: THREE.DoubleSide })); sg.position.set(...P3(-26, T0 - .4, dk + 5.35)); sg.rotation.y = Math.PI; g.add(sg); }
  // Inkie's Scrambler, built like a real Eli Bridge Scrambler: a center tower, three long arms running LOW, under the cars, each ending in
  // a hub with four sweeps, and a two-seat car on the end of every sweep. The arms turn one way and the hubs the other, so the cars whip
  // past each other at the corners. Nothing passes over the cars, so nothing ever goes through you. (Colors are a guess.)
  let scrCup = null; const scrSeats = [], scr = new THREE.Group(); scr.position.set(...P3(-54, 55, pierDeckH(-54)));   /* (inside the coaster's seaward loop, like the real one: 8 m clear of every column, its reach is under 7) */ g.add(scr); const scrSpin = new THREE.Group(); scrSpin.position.y = .5; scr.add(scrSpin);
  { const purple = std(0x6a1b9a, .45, .2), yellow = std(0x2e9d4f, .45, .3), steel = std(0x9aa0a6, .35, .7);   // (green arms and silver cars, from photos)
    const base = new THREE.Mesh(new THREE.CylinderGeometry(1.4, 1.7, .45, 16), purple); base.position.y = .22; scr.add(base);
    const tower = new THREE.Mesh(new THREE.CylinderGeometry(.35, .5, 3.4, 12), purple); tower.position.y = 1.7; scr.add(tower);
    const cap = new THREE.Mesh(new THREE.ConeGeometry(1.1, .9, 12), yellow); cap.position.y = 3.85; scr.add(cap);
    const bulbs = new THREE.InstancedMesh(new THREE.SphereGeometry(.06, 6, 4), new THREE.MeshBasicMaterial({ color: 0xfff1b8 }), 24), m4 = new THREE.Matrix4(); for (let k = 0; k < 24; k++){ const a = k/24*TAU; m4.makeTranslation(Math.cos(a)*1.05, 3.42, Math.sin(a)*1.05); bulbs.setMatrixAt(k, m4); } scr.add(bulbs);
    const ring = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.1, .3, 16), yellow); ring.position.y = .05; scrSpin.add(ring);
    const CC = [0xc9ced3, 0xc9ced3, 0xbfc5ca, 0xd3d7db];
    for (let k = 0; k < 3; k++){ const arm = new THREE.Group(); arm.rotation.y = k*TAU/3; scrSpin.add(arm);
      const bar = new THREE.Mesh(new THREE.BoxGeometry(4.4, .22, .3), yellow); bar.position.set(2.2, 0, 0); arm.add(bar);   // (the long arm, at knee height under everything)
      const star = new THREE.Group(); star.position.set(4.4, 0, 0); arm.add(star);
      const hub = new THREE.Mesh(new THREE.CylinderGeometry(.32, .38, .5, 10), purple); hub.position.y = .1; star.add(hub);
      for (let j = 0; j < 4; j++){ const a = j*TAU/4, sweep = new THREE.Mesh(new THREE.BoxGeometry(1.55, .14, .16), steel); sweep.position.set(Math.cos(a)*.78, .02, -Math.sin(a)*.78); sweep.rotation.y = a; star.add(sweep);
        const car = new THREE.Group(); car.position.set(Math.cos(a)*1.6, .08, -Math.sin(a)*1.6); car.rotation.y = a - Math.PI/2; star.add(car);   // (the car faces out, its back to the hub)
        const shell = std(CC[(k + j) % 4], .35, .15), blk = std(0x2a2a2a, .7);
        const add = (geo, m, x, y, z) => { const me = new THREE.Mesh(geo, m); me.position.set(x, y, z); me.castShadow = true; car.add(me); return me; };
        add(new THREE.BoxGeometry(1.45, .12, 1.05), shell, 0, .06, 0);   // floor
        add(new THREE.BoxGeometry(1.35, .38, .5), shell, 0, .31, -.22);   // seat box
        add(new THREE.BoxGeometry(1.25, .07, .46), blk, 0, .53, -.2);   // cushion
        add(new THREE.BoxGeometry(1.45, .85, .12), shell, 0, .55, -.5);   // the high curved back
        for (const sx of [-.7, .7]) add(new THREE.BoxGeometry(.08, .5, 1.0), shell, sx, .37, -.03);   // sides
        add(new THREE.BoxGeometry(1.45, .35, .08), shell, 0, .22, .5);   // front
        add(new THREE.BoxGeometry(1.2, .05, .05), steel, 0, .82, .12);   // the lap bar
        for (const sx of [-.6, .6]) add(new THREE.BoxGeometry(.05, .3, .05), steel, sx, .68, .12);
        if (!k && !j){ scrCup = new THREE.Object3D(); scrCup.position.set(-.3, .57, -.12); car.add(scrCup); }
        for (const sx of [-.3, .3]){ const so = new THREE.Object3D(); so.position.set(sx, .57, -.12); car.add(so); scrSeats.push(so); } } } }   // (two seats in every car)
  // signs: PACIFIC PARK over the way in, and Route 66's End of the Trail
  const sign = (txt, w, h, s, t, y, bg, fg, ry) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: labelTex(txt, bg, fg, 1024, Math.round(1024*h/w), Math.round(1024*h/w*.62)), side: THREE.DoubleSide })); m.position.set(...P3(s, t, y)); m.rotation.y = ry; g.add(m); return m; };
  /* the gate, from a Commons photo from inside the park (Sept 2022, 110): two round white posts with blue bases painted with white waves,
     a white truss on top with floodlights at its corners, and a white sign between: Surf, Sand, Sun & Fun / See you again soon! on the
     park side. (Guesses: what the outside says, so it keeps PACIFIC PARK; the sizes; the wave pattern.) */
  { const gs = 58, h0 = pierDeckH(gs), T0 = 57.3, T1 = 66.7, white = std(0xf4f4f0, .45, .2), M = (s2, t2, y) => P3(s2, t2, h0 + y);
    const waveM = new THREE.MeshStandardMaterial({ roughness: .5, map: canvasTex(256, 128, (x, w, h) => { x.fillStyle = '#1f4fa8'; x.fillRect(0, 0, w, h); x.strokeStyle = '#ffffff'; x.lineWidth = 7; for (const y of [40, 80]){ x.beginPath(); for (let u = 0; u <= w; u += 4) x.lineTo(u, y + Math.sin(u/w*TAU*2)*12); x.stroke(); } }) });
    for (const t of [T0, T1]){ const p = new THREE.Mesh(new THREE.CylinderGeometry(.24, .24, 7.4, 16), white); p.position.set(...M(gs, t, 3.7 + 1.3)); g.add(p); const b = new THREE.Mesh(new THREE.CylinderGeometry(.3, .32, 1.3, 16), waveM); b.position.set(...M(gs, t, .65)); g.add(b); }
    for (const y of [7.0, 7.7]) for (const d of [-.25, .25]){ const r = new THREE.Mesh(new THREE.BoxGeometry(.08, .08, T1 - T0 + .6), white); r.position.set(...M(gs + d, (T0 + T1)/2, y)); g.add(r); }   // (the truss's chords)
    for (let k = 0; k <= 12; k++){ const t = T0 - .3 + (T1 - T0 + .6)*k/12; for (const d of [-.25, .25]){ const v = new THREE.Mesh(new THREE.BoxGeometry(.06, .7, .06), white); v.position.set(...M(gs + d, t, 7.35)); v.rotation.x = k % 2 ? .5 : -.5; g.add(v); } }   // (its zigzag webbing)
    for (const t of [T0 - .2, T1 + .2]) for (const d of [-.4, .4]){ const f = new THREE.Mesh(new THREE.BoxGeometry(.3, .25, .45), std(0x2b2f33, .5, .3)); f.position.set(...M(gs + d, t, 7.95)); g.add(f); }   // (floodlights)
    const panel = (text, d, ry) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(T1 - T0 - .7, 2.4), new THREE.MeshBasicMaterial({ map: canvasTex(1024, 288, text, false) })); m.position.set(...M(gs + d, (T0 + T1)/2, 5.55)); m.rotation.y = ry; g.add(m); };
    { const box = new THREE.Mesh(new THREE.BoxGeometry(.22, 2.6, T1 - T0 - .5), white); box.position.set(...M(gs, (T0 + T1)/2, 5.55)); g.add(box); }
    panel((x, w, h) => { x.fillStyle = '#ffffff'; x.fillRect(0, 0, w, h); x.fillStyle = '#2a5db8'; x.textAlign = 'center'; x.font = "italic bold 84px 'Trebuchet MS', sans-serif"; x.fillText('Surf, Sand, Sun & Fun', w/2, 100); x.fillText('See you again soon!', w/2, 192); x.font = "bold 40px 'Trebuchet MS', sans-serif"; x.fillStyle = '#1c3f86'; x.fillText('PACIFIC  PARK', w/2, 258); }, -.12, -Math.PI/2);   // (the park side)
    panel((x, w, h) => { x.fillStyle = '#ffffff'; x.fillRect(0, 0, w, h); x.fillStyle = '#1c3f86'; x.textAlign = 'center'; x.font = "bold 150px 'Trebuchet MS', sans-serif"; x.fillText('PACIFIC PARK', w/2, 170); x.font = "bold 46px 'Trebuchet MS', sans-serif"; x.fillStyle = '#2a5db8'; x.fillText('SANTA MONICA PIER', w/2, 248); }, .12, Math.PI/2); }   // (the way in)
  _api.setPacPark({ wheel, spin, gond, ang: 0, curve, L: curve.getLength(), train, tu: 0, tv: 3, scrSpin, scrCup, scrSeats, top: (() => { let y = -1e9, u = 0; for (let i = 0; i < 200; i++){ const p = curve.getPointAt(i/200); if (p.y > y){ y = p.y; u = i/200; } } return { y, u }; })() });
}

export function buildCarousel(g, P3){ const C = CAROUSEL, s = 390 - C.A, base = new THREE.Group(); base.position.set(...P3(s, -C.off, pierDeckH(s))); g.add(base);
  const spin = new THREE.Group(); base.add(spin); const gold = std(0xd4af37, .3, .7), cream = std(0xf3ead6, .6), red = std(0xb3261e, .5), teal = std(0x1f8a8a, .45);
  const plat = new THREE.Mesh(new THREE.CylinderGeometry(C.R, C.R, .3, 48), std(0x9a6a3e, .75)); plat.position.y = .15; spin.add(plat);
  { const rings = []; for (const r of [C.R - .02, 5.95, 4.85, 3.7]){ const q = new THREE.TorusGeometry(r, .02, 4, 64); q.rotateX(Math.PI/2); q.translate(0, .305, 0); rings.push(q); } spin.add(new THREE.Mesh(mergeGeometries(rings), std(0x5a3c22, .8))); }   // (the plank rings of the floor)
  const rim = new THREE.Mesh(new THREE.CylinderGeometry(C.R + .04, C.R + .04, .28, 48, 1, true), gold); rim.position.y = .15; spin.add(rim);
  // the center: mirrors and painted panels round a drum, plus the gilded Wurlitzer 146-A band organ pipe facade on one side
  const core = new THREE.Mesh(new THREE.CylinderGeometry(2.3, 2.3, 3.6, 16), cream); core.position.y = 2.1; spin.add(core);
  const organTex = canvasTex(128, 256, (x, w, h) => { x.fillStyle = '#4a1b1b'; x.fillRect(0, 0, w, h); x.strokeStyle = '#d4af37'; x.lineWidth = 8; x.strokeRect(6, 6, w - 12, h - 12);
    for (let i = 0; i < 9; i++){ const px = 14 + i*11, ph = 90 + Math.sin(i/8*Math.PI)*70; x.fillStyle = i % 2 ? '#e8c468' : '#c99b32'; x.fillRect(px, h - 42 - ph, 7, ph); }
    x.fillStyle = '#f3ead6'; x.fillRect(18, h - 38, w - 36, 22); }, false);
  for (let k = 0; k < 16; k++){ const a = k/16*TAU, mr = new THREE.Mesh(new THREE.PlaneGeometry(k === 0 ? 1.15 : .75, k === 0 ? 2.1 : 1.5), k === 0 ? new THREE.MeshBasicMaterial({ map: organTex }) : k % 2 ? new THREE.MeshStandardMaterial({ color: 0xdde6ee, roughness: .05, metalness: .95 }) : new THREE.MeshBasicMaterial({ map: carouselPanelTex(k) })); mr.position.set(Math.cos(a)*2.34, k === 0 ? 2.1 : 2.2, Math.sin(a)*2.34); mr.lookAt(Math.cos(a)*6, 2.2, Math.sin(a)*6); spin.add(mr); }
  // dark-brown wooden picket railing around the stationary perimeter (open gap on the north boarding side)
  { const fR = C.R + .85, fM = std(0x4e342e, .82);
    for (let k = 0; k < 44; k++){ const a = k/44*TAU; if (Math.abs(Math.sin(a) + 1) < .18 && Math.abs(Math.cos(a)) < .45) continue;
      const p = new THREE.Mesh(new THREE.BoxGeometry(.07, 1.02, .07), fM); p.position.set(Math.cos(a)*fR, .51, Math.sin(a)*fR); base.add(p); }
    const fTop = new THREE.Mesh(new THREE.TorusGeometry(fR, .045, 6, 48, TAU*.84), fM); fTop.rotation.x = Math.PI/2; fTop.rotation.z = Math.PI*.72; fTop.position.y = 1.02; base.add(fTop); }
  // the canopy: a striped tent roof, the cream rounding board with painted ovals and teal shields, bulbs along its lower edge, red sweeps underneath
  { const tex = canvasTex(1024, 64, (x, w, h) => { for (let i = 0; i < 32; i++){ x.fillStyle = i % 2 ? '#b3261e' : '#f6eedd'; x.fillRect(i*w/32, 0, w/32 + 1, h); } }); const roof = new THREE.Mesh(new THREE.ConeGeometry(C.R + .5, 2.2, 32, 1, true), new THREE.MeshStandardMaterial({ map: tex, roughness: .7, side: THREE.DoubleSide })); roof.position.y = 5.75; spin.add(roof); }
  { const board = new THREE.Mesh(new THREE.CylinderGeometry(C.R + .5, C.R + .5, .9, 64, 1, true), new THREE.MeshStandardMaterial({ map: carouselBoardTex(), roughness: .6, side: THREE.DoubleSide })); board.position.y = 4.2; spin.add(board);
    const top = new THREE.Mesh(new THREE.TorusGeometry(C.R + .5, .06, 6, 64), gold); top.rotation.x = Math.PI/2; top.position.y = 4.66; spin.add(top); const bot = top.clone(); bot.position.y = 3.74; spin.add(bot); }
  { const sw = []; for (let k = 0; k < 16; k++){ const q = new THREE.BoxGeometry(C.R + .4, .1, .12); q.translate((C.R + .4)/2, 3.85, 0); q.rotateY(k/16*TAU); sw.push(q); } spin.add(new THREE.Mesh(mergeGeometries(sw), red)); }
  { const N = 260, bulbs = new THREE.InstancedMesh(new THREE.SphereGeometry(.055, 6, 4), new THREE.MeshBasicMaterial({ color: 0xfff1bd }), N), m4 = new THREE.Matrix4(); let n = 0;
    for (let k = 0; k < 96; k++){ const a = k/96*TAU; m4.makeTranslation(Math.cos(a)*(C.R + .56), 3.72, Math.sin(a)*(C.R + .56)); bulbs.setMatrixAt(n++, m4); m4.makeTranslation(Math.cos(a)*(C.R + .56), 4.7, Math.sin(a)*(C.R + .56)); bulbs.setMatrixAt(n++, m4); }
    for (let k = 0; k < 16 && n < N; k++){ const a = k/16*TAU; for (let r = 2.8; r < C.R + .3 && n < N; r += .95){ m4.makeTranslation(Math.cos(a)*r, 3.78, Math.sin(a)*r); bulbs.setMatrixAt(n++, m4); } } bulbs.count = n; spin.add(bulbs); }
  // High-detail Philadelphia Toboggan Company #62 (1922) carousel horses: sculpted anatomical torso/chest/haunches, arched neck,
  // tapered muzzle + ears, articulated 2-segment legs & hooves, carved flowing romance-side mane & multi-strand tail, jewel-toned
  // carved saddle & contoured trapping blanket, gilded bridle/reins/breastplate/stirrups, glass eyes, and fluted brass poles.
  const ni = q => { q = q.index ? q.toNonIndexed() : q; for (const a of Object.keys(q.attributes)) if (a !== 'position' && a !== 'normal') q.deleteAttribute(a); return q; };
  const part = (w, h, d, x, y, z, rz = 0, ry = 0, rx = 0) => { const q = new THREE.BoxGeometry(w, h, d); if (rx) q.rotateX(rx); if (rz) q.rotateZ(rz); if (ry) q.rotateY(ry); q.translate(x, y, z); return ni(q); };
  const cyl = (r0, r1, h, x, y, z, rz = 0, rx = 0) => { const q = new THREE.CylinderGeometry(r0, r1, h, 8); if (rx) q.rotateX(rx); if (rz) q.rotateZ(rz); q.translate(x, y, z); return ni(q); };
  const sph = (rx, ry, rz, x, y, z, rotZ = 0) => { const q = new THREE.SphereGeometry(1, 10, 8); q.scale(rx, ry, rz); if (rotZ) q.rotateZ(rotZ); q.translate(x, y, z); return ni(q); };
  const limb = (p0, p1, r0, r1) => { const a = new THREE.Vector3(...p0), b = new THREE.Vector3(...p1), d = b.clone().sub(a), len = d.length(), q = new THREE.CylinderGeometry(r1, r0, len, 7);
    const quat = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); q.applyQuaternion(quat); q.translate((a.x + b.x)/2, (a.y + b.y)/2, (a.z + b.z)/2); return ni(q); };
  const body = () => ni(new THREE.CapsuleGeometry(.21, .56, 4, 10).rotateZ(Math.PI/2));
  // sculpted horse torso + chest + muscular hindquarters + gracefully arched 3-segment neck + tapered sculpted head/muzzle/ears
  const horseCore = [
    sph(.46, .24, .21, -.02, .02, 0),   // barrel ribcage
    sph(.27, .24, .20, .32, .04, 0, .18),   // muscular chest & shoulders
    sph(.30, .25, .21, -.34, .05, 0, -.12),   // sculpted rounded hindquarters
    sph(.14, .11, .13, .22, .22, 0),   // withers
    limb([.32, .12, 0], [.52, .38, 0], .17, .12),   // lower arched neck
    limb([.50, .36, 0], [.62, .56, 0], .12, .09),   // upper arched neck to poll
    sph(.11, .11, .09, .62, .57, 0),   // poll & cranium
    limb([.62, .56, 0], [.88, .44, 0], .10, .062),   // tapered bridge of head
    sph(.068, .062, .058, .90, .43, 0, -.3),   // rounded muzzle & nostrils
    sph(.085, .072, .07, .68, .48, 0),   // sculpted cheek/jowl
    cyl(.012, .036, .13, .61, .69, .055, -.15, .18),   // alert carved left ear
    cyl(.012, .036, .13, .61, .69, -.055, -.15, -.18)   // alert carved right ear
  ];
  // articulated 2-segment legs: stander (3 poised down, outer/right foreleg bent high) vs jumper (full galloping leap)
  const standLegs = [
    // left foreleg (grounded)
    limb([.34, -.04, .10], [.36, -.34, .10], .068, .042), sph(.045, .045, .045, .36, -.34, .10), limb([.36, -.34, .10], [.38, -.62, .10], .040, .034),
    // right foreleg (gracefully bent at the knee)
    limb([.34, -.02, -.10], [.52, -.20, -.10], .068, .042), sph(.045, .045, .045, .52, -.20, -.10), limb([.52, -.20, -.10], [.38, -.44, -.10], .040, .034),
    // hind legs (planted)
    limb([-.34, -.02, .11], [-.42, -.32, .11], .082, .044), sph(.048, .048, .048, -.42, -.32, .11), limb([-.42, -.32, .11], [-.38, -.62, .11], .042, .034),
    limb([-.34, -.02, -.11], [-.40, -.32, -.11], .082, .044), sph(.048, .048, .048, -.40, -.32, -.11), limb([-.40, -.32, -.11], [-.34, -.62, -.11], .042, .034)
  ];
  const jumpLegs = [
    // both forelegs dramatically tucked & reaching forward in gallop
    limb([.34, -.02, .10], [.58, -.16, .10], .068, .042), sph(.045, .045, .045, .58, -.16, .10), limb([.58, -.16, .10], [.44, -.40, .10], .040, .034),
    limb([.34, .0, -.10], [.62, -.10, -.10], .068, .042), sph(.045, .045, .045, .62, -.10, -.10), limb([.62, -.10, -.10], [.50, -.34, -.10], .040, .034),
    // both hind legs extended gracefully back in full leap
    limb([-.34, -.02, .11], [-.58, -.22, .11], .082, .044), sph(.048, .048, .048, -.58, -.22, .11), limb([-.58, -.22, .11], [-.74, -.46, .11], .042, .034),
    limb([-.34, -.02, -.11], [-.54, -.24, -.11], .082, .044), sph(.048, .048, .048, -.54, -.24, -.11), limb([-.54, -.24, -.11], [-.68, -.48, -.11], .042, .034)
  ];
  const horseStand = mergeGeometries([...horseCore, ...standLegs]);
  const horseJump = mergeGeometries([...horseCore, ...jumpLegs]);
  // carved flowing wavy romance-side mane + thick multi-strand arched tail (tinted per horse coat!)
  const maneTailG = mergeGeometries([
    // flowing wavy mane locks cascading down the outer/romance side of the arched neck
    sph(.06, .09, .05, .58, .58, .06, -.4), sph(.07, .11, .06, .52, .50, .08, -.5), sph(.08, .12, .06, .45, .40, .10, -.55),
    sph(.08, .12, .06, .37, .30, .11, -.6), sph(.07, .10, .05, .29, .22, .11, -.65),
    // forelock between the ears
    sph(.06, .04, .04, .69, .60, 0, -.35),
    // thick carved multi-strand flowing tail sweeping behind hindquarters
    limb([-.58, .06, 0], [-.74, -.12, 0], .062, .052), limb([-.74, -.12, 0], [-.82, -.40, 0], .055, .024),
    limb([-.60, .04, .04], [-.76, -.16, .05], .042, .02), limb([-.60, .04, -.04], [-.76, -.16, -.05], .042, .02)
  ]);
  // glossy dark hooves + expressive glass eyes (stander vs jumper hoof positions)
  const eyesG = [sph(.024, .024, .022, .72, .54, .068), sph(.024, .024, .022, .72, .54, -.068)];
  const hoofStand = mergeGeometries([...eyesG, cyl(.038, .048, .07, .38, -.65, .10), cyl(.038, .048, .07, .37, -.47, -.10, .5), cyl(.038, .048, .07, -.38, -.65, .11), cyl(.038, .048, .07, -.34, -.65, -.11)]);
  const hoofJump = mergeGeometries([...eyesG, cyl(.038, .048, .07, .43, -.43, .10, .6), cyl(.038, .048, .07, .49, -.37, -.10, .6), cyl(.038, .048, .07, -.76, -.49, .11, -.6), cyl(.038, .048, .07, -.70, -.51, -.11, -.6)]);
  // ornate PTC #62 carved saddle, high cantle & pommel, deep contoured trapping blanket draped over the flanks
  const tackG = mergeGeometries([
    sph(.26, .09, .22, -.02, .22, 0),   // contoured saddle seat
    sph(.09, .10, .20, -.20, .28, 0, .35),   // raised carved cantle
    sph(.08, .09, .19, .16, .27, 0, -.35),   // raised carved pommel
    part(.58, .05, .44, -.04, .18, 0),   // contoured saddle blanket top
    part(.54, .22, .04, -.06, .06, .215), part(.54, .22, .04, -.06, .06, -.215),   // carved side trappings/flaps
    sph(.18, .12, .22, -.28, .12, 0, -.25)   // ornamental rear blanket drape
  ]);
  // gilded gold bridle, reins, breastplate collar with jewel medallions, saddle blanket fringe & brass stirrups
  const trimG = mergeGeometries([
    part(.05, .14, .17, .85, .46, 0, -.35),   // gilded noseband
    limb([.64, .55, .075], [.84, .47, .065], .014, .014), limb([.64, .55, -.075], [.84, .47, -.065], .014, .014),   // cheek straps
    limb([.84, .46, .07], [.42, .28, .14], .013, .013), limb([.84, .46, -.07], [.42, .28, -.14], .013, .013),   // carved sweeping reins
    limb([.44, .10, .16], [.22, .16, .21], .024, .022), limb([.44, .10, -.16], [.22, .16, -.21], .024, .022),   // breastplate strap
    sph(.048, .048, .03, .45, .09, .15), sph(.048, .048, .03, .45, .09, -.15), sph(.055, .055, .04, .50, .06, 0),   // breastplate jewel rosettes
    part(.56, .035, .035, -.06, -.05, .225), part(.56, .035, .035, -.06, -.05, -.225),   // gold scalloped blanket fringe
    limb([-.02, .12, .22], [-.02, -.16, .23], .012, .012), limb([-.02, .12, -.22], [-.02, -.16, -.23], .012, .012),   // stirrup leathers
    part(.08, .02, .07, -.02, -.19, .23), part(.08, .02, .07, -.02, -.19, -.23)   // brass stirrups
  ]);
  // sculpted twisted-brass carousel pole with ornate turned top & bottom ferrules
  const poleG = mergeGeometries([cyl(.028, .028, 3.6, 0, 0, 0), cyl(.052, .044, .14, 0, -1.72, 0), cyl(.046, .052, .14, 0, 1.72, 0),
    ...Array.from({ length: 18 }, (_, i) => { const y = -1.5 + i*.175, a = i*.7; return part(.07, .024, .024, Math.cos(a)*.008, y, Math.sin(a)*.008, .45, a); })]);
  const COATS = [['white', 0xf6f2e8, 0xd9c7a0], ['dapple gray', 0xc2c4c0, 0x7b7e82], ['black', 0x24201f, 0x121010], ['bay', 0x7c4424, 0x1e1510], ['chestnut', 0xa25a30, 0x6b361a], ['ivory', 0xf3ead4, 0xc8a96e], ['palomino', 0xdab266, 0xf7f1e0]], JEWEL = [0x14a3a3, 0xe0457b, 0x7b3fb5, 0x2e9d4f, 0xc62828, 0x1e6fd9, 0xff8f00];
  const list = []; C.rows.forEach(([r, n, kind], row) => { for (let k = 0; k < n; k++){ const a = k/n*TAU + row*.37; let fk = 'horse'; if (row === 0 && (k === 4 || k === 12)) fk = 'chariot'; if (row === 2 && k === 3) fk = 'goat'; if (row === 2 && k === 10) fk = 'rabbit';
    const [coat, col, maneCol] = COATS[(k*3 + row*2) % COATS.length]; list.push({ r, a, row, kind: fk, jump: kind === 'jump', coat, col, maneCol, tack: JEWEL[(k*5 + row) % JEWEL.length], ph: k*1.3 + row*2.1 }); } });
  const horses = list.filter(F => F.kind === 'horse'), mk = (geo, m, n) => { const im = new THREE.InstancedMesh(geo, m, Math.max(1, n)); im.castShadow = true; spin.add(im); return im; };
  const nStand = horses.filter(F => !F.jump).length, nJump = horses.filter(F => F.jump).length;
  const HS = mk(horseStand, std(0xffffff, .34, .06), nStand), HJ = mk(horseJump, std(0xffffff, .34, .06), nJump);
  const HOS = mk(hoofStand, std(0x181615, .25, .1), nStand), HOJ = mk(hoofJump, std(0x181615, .25, .1), nJump);
  const MN = mk(maneTailG, std(0xffffff, .52), horses.length);
  const TK = mk(tackG, std(0xffffff, .35, .12), horses.length), TR = mk(trimG, gold, horses.length), PO = mk(poleG, gold, list.length);
  let ns = 0, nj = 0; const c3 = new THREE.Color(); horses.forEach((F, i) => { F.im = F.jump ? HJ : HS; F.hoIm = F.jump ? HOJ : HOS; F.ii = F.jump ? nj++ : ns++; F.im.setColorAt(F.ii, c3.setHex(F.col)); F.ti = i; MN.setColorAt(i, c3.setHex(F.maneCol)); TK.setColorAt(i, c3.setHex(F.tack)); });
  // the two carved sky-blue & gold sleigh chariots, the sculpted goat and the leaping rabbit
  for (const F of list){ if (F.kind === 'horse') continue; const fg = new THREE.Group(); F.obj = fg; spin.add(fg);
    if (F.kind === 'chariot'){
      const sh = std(0x7fb8d8, .38, .12), velvet = std(0xb71c1c, .75);
      const b = new THREE.Mesh(new THREE.BoxGeometry(1.55, .44, .92), sh); b.position.y = .54; fg.add(b);
      const back = new THREE.Mesh(new THREE.BoxGeometry(.18, .92, .94), sh); back.position.set(-.72, 1.0, 0); fg.add(back);
      const crest = new THREE.Mesh(new THREE.TorusGeometry(.42, .055, 6, 16, Math.PI), gold); crest.position.set(-.72, 1.44, 0); crest.rotation.y = Math.PI/2; fg.add(crest);
      const front = new THREE.Mesh(new THREE.BoxGeometry(.22, .62, .92), sh); front.position.set(.72, .85, 0); front.rotation.z = -.22; fg.add(front);
      const seat = new THREE.Mesh(new THREE.BoxGeometry(.54, .12, .82), velvet); seat.position.set(-.34, .82, 0); fg.add(seat);
      const backPad = new THREE.Mesh(new THREE.BoxGeometry(.08, .54, .80), velvet); backPad.position.set(-.60, 1.12, 0); fg.add(backPad);
      for (const z of [-.47, .47]){
        const t2 = new THREE.Mesh(new THREE.BoxGeometry(1.56, .06, .05), gold); t2.position.set(0, .78, z); fg.add(t2);
        const t3 = new THREE.Mesh(new THREE.BoxGeometry(1.52, .05, .05), gold); t3.position.set(0, .36, z); fg.add(t3);
        const med = new THREE.Mesh(new THREE.TorusGeometry(.16, .03, 6, 14), gold); med.position.set(0, .57, z*1.02); fg.add(med); }
      const sw = new THREE.Mesh(new THREE.TorusGeometry(.32, .055, 6, 14, Math.PI), gold); sw.position.set(.74, 1.18, 0); sw.rotation.y = Math.PI/2; fg.add(sw); }
    else {
      const goat = F.kind === 'goat', coat = goat ? std(0xd8c7a3, .55) : std(0xf5f2ec, .55), darkM = std(0x22201f, .3);
      const bd = new THREE.Mesh(body(), coat); bd.scale.set(goat ? .92 : .80, .92, .92); bd.position.y = 1.2; fg.add(bd);
      const nk = new THREE.Mesh(new THREE.CylinderGeometry(.10, .13, .36, 8), coat); nk.position.set(.36, 1.42, 0); nk.rotation.z = -.45; fg.add(nk);
      const hd = new THREE.Mesh(new THREE.SphereGeometry(.14, 10, 8), coat); hd.scale.set(1.25, .95, .85); hd.position.set(.50, 1.56, 0); fg.add(hd);
      for (const z of [-.08, .08]){ const ey = new THREE.Mesh(new THREE.SphereGeometry(.024, 6, 6), darkM); ey.position.set(.56, 1.59, z); fg.add(ey); }
      for (const [x, z] of [[.26, .09], [.26, -.09], [-.28, .09], [-.28, -.09]]){ const lg = new THREE.Mesh(new THREE.CylinderGeometry(.038, .048, .52, 7), coat); lg.position.set(x, .86, z); fg.add(lg); if (goat){ const hf = new THREE.Mesh(new THREE.CylinderGeometry(.035, .042, .07, 6), darkM); hf.position.set(x, .58, z); fg.add(hf); } }
      if (goat){ for (const z of [-.06, .06]){ const h = new THREE.Mesh(new THREE.ConeGeometry(.038, .34, 8), std(0x6b5a40, .55)); h.position.set(.44, 1.78, z); h.rotation.z = .58; fg.add(h); } const beard = new THREE.Mesh(new THREE.ConeGeometry(.045, .18, 6), coat); beard.rotation.z = Math.PI; beard.position.set(.56, 1.38, 0); fg.add(beard); }
      else { for (const z of [-.055, .055]){ const e2 = new THREE.Mesh(new THREE.CapsuleGeometry(.038, .32, 3, 8), coat); e2.position.set(.46, 1.84, z); e2.rotation.z = -.18; fg.add(e2); } const cot = new THREE.Mesh(new THREE.SphereGeometry(.11, 8, 6), coat); cot.position.set(-.42, 1.24, 0); fg.add(cot); }
      const sd = new THREE.Mesh(tackG, std(F.tack, .35, .1)); sd.position.y = 1.2; fg.add(sd); const tr = new THREE.Mesh(trimG, gold); tr.position.y = 1.2; fg.add(tr); } }
  PARK_ANIM.carousel = { base, spin, list, HS, HJ, HOS, HOJ, MN, TK, TR, PO, ang: 0, running: false, toStop: 0, stopT: 9, m4: new THREE.Matrix4(), q: new THREE.Quaternion(), e: new THREE.Euler(), v: new THREE.Vector3(), one: new THREE.Vector3(1, 1, 1), musicT: 0, note: 0 };
  carouselStep(0); }

export function buildPierSign(g, at){
  const S = new THREE.Group(), phone = matchMedia('(pointer: coarse)').matches && Math.min(screen.width, screen.height) < 900, DEG = Math.PI/180;
  // the outline in meters: x across the bridge (+ = on your right looking from Ocean Ave), y up from the bridge deck, z out of the face
  const TOP = { cy: -2.53, r: 7.89 }, BOT = { cy: -3.04, r: 7.25 }, PX = 4.37;   // the arch's top and bottom edges (arcs), and the pylons' centers
  const yOn = (c, x) => c.cy + Math.sqrt(c.r*c.r - x*x), angOn = (c, x) => Math.atan2(Math.sqrt(c.r*c.r - x*x), x);
  const TAB = { t: 1.09, b: 1.0, y: 3.66, yc: 3.72 }, CT = { cy: -2.79, r: 8.71, half: 2.41 }, LEDGE = { r0: 7.89, r1: 8.0, half: 2.62 };
  const DEPTH = .3, ZF = DEPTH/2;
  // the arch and its tab, as one outline
  const band = new THREE.Shape(); band.moveTo(-PX, yOn(BOT, -PX)); band.lineTo(-PX, yOn(TOP, -PX)); band.absarc(0, TOP.cy, TOP.r, angOn(TOP, -PX), angOn(TOP, PX), true);
  band.lineTo(PX, yOn(BOT, PX)); band.absarc(0, BOT.cy, BOT.r, angOn(BOT, PX), angOn(BOT, TAB.t), false);
  band.lineTo(TAB.b, TAB.yc + .08); band.quadraticCurveTo(TAB.b - .01, TAB.yc, TAB.b - .08, TAB.yc - .004); band.quadraticCurveTo(0, 2*TAB.y - TAB.yc, -(TAB.b - .08), TAB.yc - .004);
  band.quadraticCurveTo(-(TAB.b - .01), TAB.yc, -TAB.b, TAB.yc + .08); band.lineTo(-TAB.t, yOn(BOT, -TAB.t)); band.absarc(0, BOT.cy, BOT.r, angOn(BOT, -TAB.t), angOn(BOT, -PX), false);
  // the white plaque on top (its ends square to the arch), with the stepped crest
  const ct = { cy: CT.cy, r: CT.r }, cTop = x => yOn(ct, x), bx2 = CT.half*8/Math.hypot(CT.half, cTop(CT.half) - TOP.cy), by2 = TOP.cy + (cTop(CT.half) - TOP.cy)*8/Math.hypot(CT.half, cTop(CT.half) - TOP.cy);
  const plaque = new THREE.Shape(); plaque.moveTo(-bx2, by2); plaque.lineTo(-CT.half, cTop(-CT.half)); plaque.absarc(0, ct.cy, ct.r, angOn(ct, -CT.half), angOn(ct, -.53), true);
  const cb = cTop(.53); for (const [x, y] of [[-.53, cb + .03], [-.17, cb + .03], [-.17, cb + .1], [-.11, cb + .1], [-.11, cb + .17], [-.06, cb + .17], [-.06, cb + .22], [.06, cb + .22], [.06, cb + .17], [.11, cb + .17], [.11, cb + .1], [.17, cb + .1], [.17, cb + .03], [.53, cb + .03], [.53, cb]]) plaque.lineTo(x, y);
  plaque.absarc(0, ct.cy, ct.r, angOn(ct, .53), angOn(ct, CT.half), true); plaque.lineTo(bx2, by2); plaque.absarc(0, TOP.cy, 8, Math.atan2(by2 - TOP.cy, bx2), Math.atan2(by2 - TOP.cy, -bx2), false);
  // the white ledge it sits on
  const la = Math.asin(LEDGE.half/LEDGE.r1), ledge = new THREE.Shape(); ledge.absarc(0, TOP.cy, LEDGE.r1, Math.PI/2 + la, Math.PI/2 - la, true); ledge.absarc(0, TOP.cy, LEDGE.r0, Math.PI/2 - la, Math.PI/2 + la, false);
  // ---- the painted face (and the neon, and its glow), all on one canvas over the whole sign ----
  const X0 = -4.95, X1 = 4.95, Y0 = 2.3, Y1 = 6.25, PPM = phone ? 150 : 230, Pp = (x, y, k = PPM) => [(x - X0)*k, (Y1 - y)*k];
  const outline = (x, sh, k) => { const pts = sh.getPoints(64); x.beginPath(); pts.forEach((p, i) => { const [a, b] = Pp(p.x, p.y, k); i ? x.lineTo(a, b) : x.moveTo(a, b); }); x.closePath(); };
  // the words: each letter's spot (baseline middle) and turn along its arc
  const runs = [];
  const arcRun = (txt, cy, rb, h, sw, span, kind, word = .5) => { const ws = [...txt].map(ch => ch === ' ' ? 0 : (SIGN_GLYPH[ch][0] + sw/h)*h), spaces = [...txt].filter(c => c === ' ').length, n = txt.length - 1 - 2*spaces;
    const L = 2*rb*Math.asin(span/2/rb), tr = (L - ws.reduce((a, b) => a + b, 0) - spaces*word)/Math.max(1, n); let s = -L/2;
    [...txt].forEach((ch, i) => { if (ch === ' '){ s += word - tr; return; } const th = (s + ws[i]/2)/rb; runs.push({ ch, x: Math.sin(th)*rb, y: cy + Math.cos(th)*rb, rot: th, h, sw, w: ws[i], kind: ch === '*' ? 'star' : kind }); s += ws[i] + tr; }); };
  arcRun('SANTA MONICA', TOP.cy, 8.065, .37, .072, 4.6, 'cart', .34);
  arcRun('YACHT HARBOR', TOP.cy, 7.49, .3, .045, 5.3, 'white', .5);
  arcRun('SPORT FISHING * BOATING', BOT.cy, 7.425, .35, .05, 7.3, 'green', .26);
  { const h = .26, sw = .055, ws = [...'cafes'].map(ch => (SIGN_GLYPH[ch][0] + sw/h)*h), tr = (1.74 - ws.reduce((a, b) => a + b, 0))/4; let s = -.87; [...'cafes'].forEach((ch, i) => { runs.push({ ch, x: s + ws[i]/2, y: 3.83, rot: 0, h, sw, w: ws[i], kind: 'yellow' }); s += ws[i] + tr; }); }
  for (const sx of [-1, 1]){ const th = sx*.405; runs.push({ ch: '*', x: Math.sin(th)*7.53, y: TOP.cy + Math.cos(th)*7.53, rot: th, h: .23, sw: .03, w: .14, kind: 'star' }); }
  const glyphPath = (x, ch) => { const G = SIGN_GLYPH[ch]; x.beginPath(); if (G[1] === 'star'){ for (let k = 0; k < 10; k++){ const r = k % 2 ? .21 : .5, a = Math.PI/2 + k*Math.PI/5; x.lineTo(.31 + Math.cos(a)*r, .5 + Math.sin(a)*r); } x.closePath(); return; }
    for (const c of G[1]){ if (c[0] === 'M') x.moveTo(c[1], c[2]); else if (c[0] === 'L') x.lineTo(c[1], c[2]); else if (c[0] === 'Q') x.quadraticCurveTo(c[1], c[2], c[3], c[4]); else x.ellipse(c[1], c[2], c[3], c[4], 0, c[5]*DEG, c[6]*DEG, !!c[7]); } };
  const letter = (x, r, k, paint, dx = 0, dy = 0) => { const [px, py] = Pp(r.x, r.y, k); x.save(); x.translate(px + dx, py + dy); x.rotate(r.rot); x.scale(r.h*k, -r.h*k); x.translate(-r.w/2/r.h + r.sw/2/r.h, 0); glyphPath(x, r.ch); paint(x, r.sw/r.h); x.restore(); };
  const round = x => { x.lineCap = 'round'; x.lineJoin = 'round'; };
  const stripeTop = [], stripeBot = []; { const rt = { cy: TOP.cy, r: TOP.r - .075 }, ri = { cy: BOT.cy, r: BOT.r + .07 };
    for (let k = 0; k <= 80; k++){ const xx = -PX + .35 + (2*PX - .7)*k/80; stripeTop.push([xx, yOn(rt, xx)]); }
    for (let k = 0; k <= 40; k++){ const xx = -PX + .35 + (-(TAB.t - .07) - (-PX + .35))*k/40; stripeBot.push([xx, yOn(ri, xx)]); }
    stripeBot.push([-(TAB.b - .06), TAB.yc + .12]); for (let k = 0; k <= 20; k++){ const f = k/20, xx = -(TAB.b - .1) + 2*(TAB.b - .1)*f; stripeBot.push([xx, TAB.yc + .07 - (TAB.yc - TAB.y)*(1 - (2*f - 1)**2)]); } stripeBot.push([TAB.b - .06, TAB.yc + .12]);
    for (let k = 0; k <= 40; k++){ const xx = (TAB.t - .07) + (PX - .35 - (TAB.t - .07))*k/40; stripeBot.push([xx, yOn(ri, xx)]); } }
  const poly = (x, pts, k) => { x.beginPath(); pts.forEach(([xx, yy], i) => { const [a, b] = Pp(xx, yy, k); i ? x.lineTo(a, b) : x.moveTo(a, b); }); };
  const NEON = { white: ['#eef6ff', '#9ccaff'], green: ['#8dffb0', '#0fe050'], yellow: ['#ffe27a', '#ffb800'], star: ['#ffe9cf', '#ffb27a'], cart: null };
  const faceTex = canvasTex(Math.round((X1 - X0)*PPM), Math.round((Y1 - Y0)*PPM), (x, w, h) => { round(x);
    x.fillStyle = '#1f4796'; x.fillRect(0, 0, w, h);   // the arch's blue
    { const gr = x.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, 'rgba(255,255,255,.05)'); gr.addColorStop(1, 'rgba(0,0,30,.08)'); x.fillStyle = gr; x.fillRect(0, 0, w, h); }   // (a little sun-faded at the top, grimier underneath)
    x.fillStyle = '#efebe2'; outline(x, plaque, PPM); x.fill(); x.fillStyle = '#f4f1ea'; outline(x, ledge, PPM); x.fill();
    x.strokeStyle = 'rgba(40,40,40,.35)'; x.lineWidth = .012*PPM; outline(x, plaque, PPM); x.stroke();
    // the cream pinstripes: along the arch's top, and along its bottom and round the tab; and a white rim at its very edge
    x.strokeStyle = '#f1ede2'; x.lineWidth = .035*PPM; poly(x, stripeTop, PPM); x.stroke(); poly(x, stripeBot, PPM); x.stroke();
    x.strokeStyle = 'rgba(240,238,230,.9)'; x.lineWidth = .02*PPM; outline(x, band, PPM); x.stroke();
    // the letters: standing off the sign, so each has its side showing and a shadow on the blue behind it; then the neon tube along it
    for (const r of runs){ const cart = r.kind === 'cart', face = cart ? '#2347a0' : r.kind === 'star' ? '#efe6d2' : '#f3f1ea', side = cart ? '#f2f0ea' : '#aab3bf';
      x.save(); x.shadowColor = cart ? 'rgba(20,20,30,.3)' : 'rgba(2,10,35,.6)'; x.shadowBlur = .03*PPM; x.shadowOffsetX = .02*PPM; x.shadowOffsetY = .035*PPM;
      letter(x, r, PPM, (c, lw) => { c.lineWidth = lw; c.strokeStyle = side; if (r.ch === '*'){ c.fillStyle = side; c.fill(); } else c.stroke(); }, .006*PPM, .018*PPM); x.restore();
      letter(x, r, PPM, (c, lw) => { c.lineWidth = lw; c.strokeStyle = face; if (r.ch === '*'){ c.fillStyle = face; c.fill(); } else c.stroke(); });
      if (!cart && r.ch !== '*') letter(x, r, PPM, (c, lw) => { c.lineWidth = .013/r.h; c.strokeStyle = r.kind === 'yellow' ? 'rgba(196,150,40,.95)' : 'rgba(85,92,100,.85)'; c.stroke(); });   // (the tubes: cafes' are yellow glass)
      if (cart) letter(x, r, PPM, (c, lw) => { c.lineWidth = lw*.12; c.strokeStyle = 'rgba(255,255,255,.18)'; c.stroke(); }, -.004*PPM, -.006*PPM); }   // (a glint along the blue letters' top edges)
  }, false);
  // at night: the neon tubes and what they light (and the floodlit plaque), for the emissive map; and a soft glow round them, drawn in front
  const NK = PPM*.5, neonTex = canvasTex(Math.round((X1 - X0)*NK), Math.round((Y1 - Y0)*NK), (x, w, h) => { round(x); x.fillStyle = '#000'; x.fillRect(0, 0, w, h);
    x.fillStyle = '#b4b0a6'; outline(x, plaque, NK); x.fill();   // (the plaque's floodlights)
    x.strokeStyle = '#ff5a2c'; x.lineWidth = .03*NK; outline(x, ledge, NK); x.stroke(); x.globalAlpha = .75; x.lineWidth = .03*NK; poly(x, stripeTop, NK); x.stroke(); poly(x, stripeBot, NK); x.stroke(); x.globalAlpha = 1;
    for (const r of runs){ const c = NEON[r.kind]; if (r.kind === 'cart'){ letter(x, r, NK, (q, lw) => { q.lineWidth = lw; q.strokeStyle = '#000'; q.stroke(); }); continue; }
      letter(x, r, NK, (q, lw) => { q.lineWidth = lw; q.strokeStyle = c[1]; q.globalAlpha = .55; r.ch === '*' ? (q.fillStyle = c[1], q.fill()) : q.stroke(); q.globalAlpha = 1; if (r.ch !== '*'){ q.lineWidth = lw*.4; q.strokeStyle = c[0]; q.stroke(); } }); } }, false);
  const GK = PPM*.25, glowTex = canvasTex(Math.round((X1 - X0)*GK), Math.round((Y1 - Y0)*GK), (x, w, h) => { round(x); x.fillStyle = '#000'; x.fillRect(0, 0, w, h);
    for (const r of runs){ const c = NEON[r.kind]; if (!c) continue; x.save(); x.shadowColor = c[1]; x.shadowBlur = .14*GK; letter(x, r, GK, (q, lw) => { q.lineWidth = lw*1.3; q.strokeStyle = c[1]; q.globalAlpha = r.kind === 'star' ? .3 : .55; r.ch === '*' ? (q.fillStyle = c[1], q.fill()) : q.stroke(); }); x.restore();
    }
    x.save(); x.shadowColor = '#ffb21a'; x.shadowBlur = .2*GK; x.fillStyle = 'rgba(255,190,40,.55)'; for (const sx of [-1, 1]) for (const k of [-1, 0, 1]){ const [a, b] = Pp(sx*PX + k*.2 - .07, 4.3, GK); x.fillRect(a, b, .14*GK, 1.42*GK); } x.restore();
    x.save(); x.shadowColor = '#ff5a2c'; x.shadowBlur = .1*GK; x.strokeStyle = 'rgba(255,90,44,.45)'; x.lineWidth = .05*GK; outline(x, ledge, GK); x.stroke(); poly(x, stripeTop, GK); x.stroke(); poly(x, stripeBot, GK); x.stroke(); x.restore(); }, false);
  // and the lit tubes themselves, in their true colors over the letters (this layer isn't tone-mapped, so the green stays green)
  const tubeTex = canvasTex(Math.round((X1 - X0)*NK), Math.round((Y1 - Y0)*NK), (x, w, h) => { round(x); x.clearRect(0, 0, w, h);
    for (const r of runs){ const c = NEON[r.kind]; if (!c) continue; letter(x, r, NK, (q, lw) => { if (r.ch === '*'){ q.fillStyle = c[1]; q.globalAlpha = .5; q.fill(); return; } q.lineWidth = lw*.9; q.strokeStyle = c[1]; q.globalAlpha = .9; q.stroke(); q.globalAlpha = 1; q.lineWidth = lw*.3; q.strokeStyle = c[0]; q.stroke(); }); }
    x.strokeStyle = '#ff5a2c'; x.lineWidth = .028*NK; outline(x, ledge, NK); x.stroke(); poly(x, stripeTop, NK); x.stroke(); poly(x, stripeBot, NK); x.stroke(); }, false);
  const faceMat = new THREE.MeshStandardMaterial({ map: faceTex, emissiveMap: neonTex, emissive: 0xffffff, emissiveIntensity: 0, roughness: .5, metalness: .05, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2 });
  // the back: the bare blue steel frame (chords along the arch and a zigzag web between them)
  const backTex = canvasTex(Math.round((X1 - X0)*NK), Math.round((Y1 - Y0)*NK), (x, w, h) => { x.fillStyle = '#1c428e'; x.fillRect(0, 0, w, h); x.strokeStyle = '#163572'; x.lineWidth = .09*NK;
    for (const c of [{ cy: TOP.cy, r: TOP.r - .12 }, { cy: BOT.cy, r: BOT.r + .12 }]){ x.beginPath(); for (let k = 0; k <= 60; k++){ const xx = -PX + .3 + (2*PX - .6)*k/60, [a, b] = Pp(xx, yOn(c, xx), NK); k ? x.lineTo(a, b) : x.moveTo(a, b); } x.stroke(); }
    x.lineWidth = .06*NK; x.beginPath(); for (let k = 0; k <= 16; k++){ const xx = -PX + .3 + (2*PX - .6)*k/16, [a, b] = Pp(xx, k % 2 ? yOn({ cy: TOP.cy, r: TOP.r - .12 }, xx) : yOn({ cy: BOT.cy, r: BOT.r + .12 }, xx), NK); k ? x.lineTo(a, b) : x.moveTo(a, b); } x.stroke(); }, false);
  const backMat = new THREE.MeshStandardMaterial({ map: backTex, roughness: .6, metalness: .2 });
  const blue = std(0x1f4796, .55, 0), white = std(0xf1eee6, .55), gold = new THREE.MeshStandardMaterial({ color: 0xdca42e, roughness: .45, metalness: .25, emissive: 0xffb020, emissiveIntensity: 0 });
  const uvMap = geo => { const p = geo.attributes.position, uv = new Float32Array(p.count*2); for (let i = 0; i < p.count; i++){ uv[i*2] = (p.getX(i) - X0)/(X1 - X0); uv[i*2 + 1] = (p.getY(i) - Y0)/(Y1 - Y0); } geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); return geo; };
  const noCap = new THREE.MeshBasicMaterial({ visible: false });   // (the extrusions' own caps are left out: the painted face and the back are drawn instead, so nothing fights the face for depth from far off)
  const slab = (shape, zFront, depth, sideMat, faced = true) => { const ex = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: false, curveSegments: 64 }); const m = new THREE.Mesh(ex, [noCap, sideMat]); m.position.z = zFront - depth; m.castShadow = m.receiveShadow = true; S.add(m);
    if (faced){ const f = new THREE.Mesh(uvMap(new THREE.ShapeGeometry(shape, 64)), faceMat); f.position.z = zFront + .003; f.receiveShadow = true; S.add(f); }
    const b = new THREE.Mesh(uvMap(new THREE.ShapeGeometry(shape, 64).rotateY(Math.PI)), backMat); b.position.z = zFront - depth - .003; S.add(b); };
  slab(band, ZF, DEPTH, blue); slab(ledge, ZF + .12, DEPTH + .2, white); slab(plaque, ZF + .05, DEPTH, white);
  // the pylons
  const box = (w, h, d, x, y, z, m) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(x, y, z); b.castShadow = b.receiveShadow = true; S.add(b); return b; };
  const flutes = [];
  for (const sx of [-1, 1]){ const cx = sx*PX;
    box(.65, 2.38, .5, cx, 3.58, 0, blue);
    for (const [y0, y1] of [[4.33, 4.77], [2.39, 2.83]]){ box(.88, y1 - y0, .52, cx, (y0 + y1)/2, 0, blue); for (let k = 0; k < 3; k++) box(.93, .1, .57, cx, y1 - .05 - k*.17, 0, gold); }
    { const tri = new THREE.Shape(), xi = cx - sx*.44; tri.moveTo(xi, 2.39); tri.lineTo(xi - sx*.25, 2.61); tri.lineTo(xi, 2.83); const m = new THREE.Mesh(new THREE.ExtrudeGeometry(tri, { depth: .46, bevelEnabled: false }), blue); m.position.z = -.23; S.add(m); }   // (the point toward the road)
    for (const k of [-1, 0, 1]){ const f = new THREE.Mesh(new THREE.CapsuleGeometry(.068, 1.26, 4, 12), gold); f.position.set(cx + k*.2, 3.58, .25); f.scale.z = .7; f.castShadow = true; S.add(f); flutes.push(f); } }
  // the blue steel lattice columns it all stands on (behind the pylons, down to the deck)
  { const lat = new THREE.Group(), add = (a, b) => { const d = new THREE.Vector3().subVectors(b, a), m = new THREE.Mesh(new THREE.BoxGeometry(.045, d.length(), .045), blue); m.position.copy(a).addScaledVector(d, .5); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); lat.add(m); };
    for (const sx of [-1, 1]){ const cx = sx*PX, cz = -.47, hw = .27, top = 4.5, V = (x, y, z) => new THREE.Vector3(x, y, z);
      for (const [ox, oz] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]){ const p = new THREE.Mesh(new THREE.BoxGeometry(.07, top, .07), blue); p.position.set(cx + ox*hw, top/2, cz + oz*hw); lat.add(p); }
      const n = 7, st = top/n; for (let k = 0; k < n; k++){ const y0 = k*st, y1 = y0 + st;
        for (const [a, b] of [[[-1, -1], [1, -1]], [[1, -1], [1, 1]], [[1, 1], [-1, 1]], [[-1, 1], [-1, -1]]]){ add(V(cx + a[0]*hw, y0, cz + a[1]*hw), V(cx + b[0]*hw, y1, cz + b[1]*hw)); add(V(cx + b[0]*hw, y0, cz + b[1]*hw), V(cx + a[0]*hw, y1, cz + a[1]*hw)); add(V(cx + a[0]*hw, y1, cz + a[1]*hw), V(cx + b[0]*hw, y1, cz + b[1]*hw)); } } }
    S.add(lat); mergeStatic(lat); }
  // the glow round the lit neon (night only), on the face
  const glow = new THREE.Mesh(new THREE.PlaneGeometry(X1 - X0, Y1 - Y0), new THREE.MeshBasicMaterial({ map: glowTex, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -6 }));
  const tubes = new THREE.Mesh(glow.geometry, new THREE.MeshBasicMaterial({ map: tubeTex, transparent: true, opacity: 0, depthWrite: false, toneMapped: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 }));
  tubes.position.set((X0 + X1)/2, (Y0 + Y1)/2, ZF + .006); tubes.visible = false; tubes.renderOrder = 2; S.add(tubes);
  glow.position.set((X0 + X1)/2, (Y0 + Y1)/2, ZF + .008);   /* (flat on the face, so it stays with the letters from any angle) */ glow.visible = false; glow.renderOrder = 3; S.add(glow);
  PIERSIGN.light = n => { faceMat.emissiveIntensity = .9*n; gold.emissiveIntensity = .9*n; glow.material.opacity = n; glow.visible = n > .02; tubes.material.opacity = Math.min(1, n*1.2); tubes.visible = n > .02; };
  PIERSIGN.light(SKYCLOCK.night ?? 0); S.rotation.y = Math.PI/2; at(S, 377, 0);   // (its face toward Ocean Ave)
  for (const sx of [-1, 1]) addSolid(377 - .47, -sx*PX, .42);   // (you can't walk through its columns)
}

export function buildBeachHotels(g, P3){ const grp = new THREE.Group(), M = {}, mat = (hex, r = .8, m = 0) => M[hex + ':' + r + ':' + m] || (M[hex + ':' + r + ':' + m] = std(hex, r, m));
  let G = 0;
  const bx = (s0, s1, t0, t1, y0, y1, hex, m) => { const me = new THREE.Mesh(new THREE.BoxGeometry(Math.abs(s1 - s0), y1 - y0, Math.abs(t1 - t0)), m || mat(hex)); me.position.set(...P3((s0 + s1)/2, (t0 + t1)/2, G + (y0 + y1)/2)); grp.add(me); return me; };
  const at = (geo, hex, s, t, y) => { const me = new THREE.Mesh(geo, mat(hex)); me.position.set(...P3(s, t, G + y)); grp.add(me); return me; };
  const sign = (s, t, y, w, h, text, bg, fg, size, ry) => { const sg = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: labelTex(text, bg, fg, 1024, Math.round(1024*h/w), size) })); sg.position.set(...P3(s, t, G + y)); sg.rotation.y = ry; grp.add(sg); return sg; };
  const hip = (s0, s1, t0, t1, y, rise, hex) => { const ge = new THREE.ConeGeometry((t1 - t0)/Math.SQRT2, rise, 4, 1); ge.rotateY(Math.PI/4); const r = new THREE.Mesh(ge, mat(hex)); r.scale.set((s1 - s0)/(t1 - t0), 1, 1); r.position.set(...P3((s0 + s1)/2, (t0 + t1)/2, G + y + rise/2)); grp.add(r); };
  const GL = 0x2a3036, W = 0xf7f6f2, OW = -Math.PI/2;
  // a window on a face: 'W' looks to the beach (smaller s), 'E' to Ocean Way, 'N'/'S' along the coast
  const win = (face, S, c, y, w, h, arch, frame = W) => { const fr = (a, b, y0, y1, hex, dep, out) => face === 'W' ? bx(S - out - dep, S - out, a, b, y0, y1, hex) : face === 'E' ? bx(S + out, S + out + dep, a, b, y0, y1, hex) : face === 'N' ? bx(a, b, S - out - dep, S - out, y0, y1, hex) : bx(a, b, S + out, S + out + dep, y0, y1, hex);
    fr(c - w/2 - .1, c + w/2 + .1, y - .1, y + h + .1, frame, .05, .02); fr(c - w/2, c + w/2, y, y + h, GL, .06, .03);
    if (arch){ const ry = face === 'W' ? OW : face === 'E' ? Math.PI/2 : face === 'N' ? Math.PI : 0, o = .1, ps = face === 'W' ? [S - o, c] : face === 'E' ? [S + o, c] : face === 'N' ? [c, S - o] : [c, S + o];
      const a1 = at(new THREE.CircleGeometry(w/2 + .1, 12, 0, Math.PI), frame, ps[0], ps[1], y + h); a1.rotation.y = ry; const a2 = at(new THREE.CircleGeometry(w/2, 12, 0, Math.PI), GL, face === 'W' ? ps[0] - .01 : face === 'E' ? ps[0] + .01 : ps[0], face === 'N' ? ps[1] - .01 : face === 'S' ? ps[1] + .01 : ps[1], y + h); a2.rotation.y = ry; } };
  // ---- Hotel Casa del Mar: s 229.4-281.6, t 605-664; beach face at s 229.4 ----
  { const s0 = 229.4, s1 = 281.6, t0 = 605, t1 = 664, BR = 0xb5583a, CS = 0xe9dcc0, TL = 0xb4552f; G = landH(s0 + 10, (t0 + t1)/2);
    const wings = [[t0, t0 + 15], [t1 - 15, t1]], mid = [t0 + 15, t1 - 15], ms0 = s0 + 15;
    for (const [a, b] of wings){ bx(s0, s1, a, b, 0, 7, CS); bx(s0, s1, a, b, 7, 21.4, BR); bx(s0, s1, a, b, 21.4, 25, BR); bx(s0 - .3, s1 + .3, a - .3, b + .3, 6.8, 7.2, CS); bx(s0 - .6, s1 + .6, a - .6, b + .6, 24.8, 25.2, CS); hip(s0 - 1, s1 + 1, a - 1, b + 1, 25.2, 3.2, TL);
      for (const [qs, qt] of [[s0, a], [s0, b], [s1, a], [s1, b]]) for (let y = 7.2; y < 24.6; y += 1.2) bx(qs - .25, qs + .25, qt - .25 + ((y*5 | 0) % 2 ? .4 : 0)*(qt === a ? 1 : -1), qt + .25 + ((y*5 | 0) % 2 ? .4 : 0)*(qt === a ? 1 : -1), y, y + .6, CS);   // cream quoins
      for (const c of [a + 3, (a + b)/2, b - 3]){ for (const y of [1.2, 4.3]) win('W', s0, c, y, 1.3, 2, false); for (const y of [8, 11.4, 14.8, 18.2]) win('W', s0, c, y, 1.3, 2, false); for (const d of [-.8, .8]) win('W', s0, c + d, 22, .65, 1.6, true); }
      for (let s = s0 + 3; s < s1 - 2; s += 3.4){ const fc = a === t0 ? 'N' : 'S', S = a === t0 ? t0 : t1; for (const y of [8, 11.4, 14.8, 18.2]) win(fc, S, s, y, 1.2, 2, false); win(fc, S, s, 22, 1, 1.5, true); for (const y of [1.2, 4.3]) win(fc, S, s, y, 1.2, 2, false); }
      for (let t = a + 3; t < b - 2; t += 3.3){ for (const y of [8, 11.4, 14.8, 18.2]) win('E', s1, t, y, 1.2, 2, false); win('E', s1, t, 22, 1, 1.5, true); }
      bx(s1 - 6, s1 - 4.6, (a + b)/2 - .7, (a + b)/2 + .7, 25, 31, BR); }   // brick chimneys
    // the set-back middle with its cream top floor of arched windows
    bx(ms0, s1, mid[0], mid[1], 0, 21.4, BR); bx(ms0, s1, mid[0], mid[1], 21.4, 25, CS); hip(ms0 - 1, s1 + 1, mid[0], mid[1], 25.2, 3, TL);
    for (let t = mid[0] + 2; t < mid[1] - 1.5; t += 2.6){ for (const y of [11.4, 14.8, 18.2]) win('W', ms0, t, y, 1.2, 2, false); win('W', ms0, t, 21.8, 1.1, 1.8, true); }
    for (let t = mid[0] + 2; t < mid[1] - 1.5; t += 2.6){ for (const y of [8, 11.4, 14.8, 18.2]) win('E', s1, t, y, 1.2, 2, false); win('E', s1, t, 22, 1, 1.5, true); }
    { const c = (mid[0] + mid[1])/2; bx(s1, s1 + .3, c - 2.6, c + 2.6, 0, 6.4, CS); at(new THREE.CircleGeometry(2.1, 16, 0, Math.PI), 0x2a2a2a, s1 + .32, c, 4.6).rotation.y = Math.PI/2; bx(s1 + .3, s1 + .33, c - 2.1, c + 2.1, 0, 4.6, 0x2a2a2a); bx(s1 + .3, s1 + 3.5, c - 2.4, c + 2.4, 3.3, 3.5, 0x1b1b1b); bx(s1, s1 + .2, t0, t1, 0, .6, 0x5a2a2a); }   // the cream arched portal on Ocean Way, its black canopy, the maroon plinth
    // the curved two-story cast-stone pavilion between the wings
    { const ps = s0 + 1.5, R = (mid[1] - mid[0])/2, c = (mid[0] + mid[1])/2; bx(ps, ms0, mid[0], mid[1], 0, 8, CS);
      const cv = at(new THREE.CylinderGeometry(R, R, 8, 28, 1, false, Math.PI, Math.PI), CS, ps, c, 4); cv.scale.x = .22;
      const arches = 7; for (let k = 0; k < arches; k++){ const tt = mid[0] + 2.5 + k*(mid[1] - mid[0] - 5)/(arches - 1), bulge = R*.22*Math.sqrt(Math.max(0, 1 - ((tt - c)/R)**2)), sa = ps - bulge - .02;
        bx(sa - .02, sa, tt - .8, tt + .8, 0, 2.4, 0x1c1c1c); const ar = at(new THREE.CircleGeometry(.8, 12, 0, Math.PI), 0x1c1c1c, sa - .01, tt, 2.4); ar.rotation.y = OW; for (let u = tt - .7; u < tt + .75; u += .2) bx(sa - .05, sa - .02, u, u + .03, 0, 2.4, 0x111111);
        bx(sa - .05, sa, tt - .9, tt + .9, 4.2, 7, 0xffffff); bx(sa - .07, sa - .03, tt - .75, tt + .75, 4.35, 6.85, GL); for (const d of [-.25, .25]) bx(sa - .09, sa - .05, tt + d - .02, tt + d + .02, 4.35, 6.85, 0xffffff); }
      const fz = R*.22; sign(ps - fz - .05, c, 3.4, 9, .55, 'HOTEL CASA DEL MAR', '#e9dcc0', '#3a2a1e', 52, OW);
      for (let t = mid[0] + .5; t < mid[1]; t += .4){ const bulge = R*.22*Math.sqrt(Math.max(0, 1 - ((t - c)/R)**2)); bx(ps - bulge + .1, ps - bulge + .2, t, t + .1, 8, 8.9, CS); } bx(ps - fz, ms0, mid[0], mid[1], 8.9, 9.05, CS); }   // the balustraded roof terrace
    bx(s0 - 4, s0 - 3.4, t0 - 2, t0 + 25, 0, .8, 0x7a3e2e); bx(s0 - 4, s0 - 3.4, t0 + 34, t1 + 2, 0, .8, 0x7a3e2e); }   // the low red-brown wall in front (the palms are already there)
  // ---- Shutters on the Beach: s 235.2-324.2, t 520.6-586.6; beach face at s 235.2 ----
  { const s0 = 235.2, s1 = 324.2, t0 = 520.6, t1 = 586.6, SH = 0xc5c9c8, RF = 0x6f767a, NV = 0x1f3358; G = landH(s0 + 10, (t0 + t1)/2);
    const shingles = (a, b, y0, y1, S) => { for (let y = y0 + .3; y < y1; y += .3) bx(S - .03, S, a, b, y, y + .03, 0xb5bab9); };
    const rail = (S, a, b, y) => { bx(S - .05, S + .05, a, b, y + 1, y + 1.08, W); for (let t = a; t <= b + .01; t += .2) bx(S - .02, S + .02, t - .02, t + .02, y, y + 1, W); };
    // the north block: four floors, stacked balconies, a hip roof and a white chimney
    { const a = t0, b = t0 + 27, e = s0 + 38; bx(s0, e, a, b, 0, 13, SH); shingles(a, b, 0, 13, s0); hip(s0 - .8, e + .8, a - .8, b + .8, 13, 3.4, RF); bx(s0 + 14, s0 + 15.6, b - 6, b - 4.4, 12, 19, W);
      for (let k = 0; k < 6; k++){ const c = a + 2.4 + k*4.4; for (let y = 1; y < 12; y += 3.2) win('W', s0, c, y, 1.4, 2.2, false); for (let y = 4; y < 12; y += 3.2){ bx(s0 - 1.2, s0, c - 1.6, c + 1.6, y - .2, y, W); rail(s0 - 1.15, c - 1.6, c + 1.6, y); } }
      for (let k = 0; k < 6; k++) bx(s0 - 1.4, s0 - .4, a + 1.5 + k*4.4, a + 3.4 + k*4.4, 0, .7, 0x8a6b4a); }   // (planter boxes)
    // the taller block behind, with white roof rails and little roof pavilions
    { const a = t0 + 26, b = t0 + 47, f = s0 + 16; bx(f, s1 - 8, a, b, 0, 22, SH); shingles(a, b, 13, 22, f); for (let t = a + 1.5; t < b - 1; t += 3) for (let y = 13.6; y < 21; y += 3.1) win('W', f, t, y, 1.3, 2, false); rail(f - .1, a, b, 22); bx(f + 4, f + 8, a + 4, a + 8, 22, 24.4, W); bx(f + 4, f + 8, b - 8, b - 4, 22, 24.4, W); }
    // the curved white two-story pavilion with the sign and the terrace
    { const a = t0 + 27, b = t0 + 45, c = (a + b)/2, R = (b - a)/2, ps = s0 + 4; bx(ps, s0 + 16, a, b, 0, 7, W); const cv = at(new THREE.CylinderGeometry(R, R, 7, 24, 1, false, Math.PI, Math.PI), W, ps, c, 3.5); cv.scale.x = .3;
      for (let k = 0; k < 6; k++){ const tt = a + 2 + k*(b - a - 4)/5, bulge = R*.3*Math.sqrt(Math.max(0, 1 - ((tt - c)/R)**2)); bx(ps - bulge - .04, ps - bulge, tt - .9, tt + .9, .6, 4, GL); }
      bx(ps - R*.3 - .1, ps, c - 5, c + 5, 4.5, 5.6, W); sign(ps - R*.3 - .12, c, 5.05, 7, 1, 'Shutters', '#ffffff', '#111111', 260, OW); sign(ps - R*.3 - .12, c, 4.6, 4, .25, 'ON THE BEACH', '#ffffff', '#111111', 150, OW); bx(ps - R*.3 - .1, ps, c - 5, c + 5, 5.6, 5.75, 0xa0523a);
      for (let t = a + .4; t < b; t += .35){ const bulge = R*.3*Math.sqrt(Math.max(0, 1 - ((t - c)/R)**2)); bx(ps - bulge + .05, ps - bulge + .12, t, t + .07, 7, 8, W); }
      for (const [ds, dt] of [[2, -4], [3, 2], [6, -1], [5, 5]]){ at(new THREE.CylinderGeometry(.04, .04, 2.2, 5), 0xdddddd, ps + ds, c + dt, 8.1); at(new THREE.ConeGeometry(1.4, .6, 10), 0xf0e8d6, ps + ds, c + dt, 9.3); }   // cream umbrellas on the terrace
      for (const t of [a - 1, b + 1]){ bx(s0 - 2, s0 - .2, t - .9, t + .9, 0, 1.2, W); for (let u = t - .8; u < t + .85; u += .2) bx(s0 - 2.3, s0 - 2.2, u, u + .08, 0, 1.1, W); } }   // white picket gates
    // the low south wing: X-pattern white railings, grey hip roofs, navy awnings
    { const a = t0 + 45, b = t1, e = s0 + 30; bx(s0, e, a, b, 0, 9.4, SH); shingles(a, b, 0, 9.4, s0); hip(s0 - .8, e + .8, a - .8, b + .8, 9.4, 3, RF);
      for (let t = a + 1.5; t < b - 1; t += 3.2){ win('W', s0, t, 4.4, 1.4, 2.2, false); const aw = bx(s0 - 1.1, s0, t - 1.3, t + 1.3, 2.6, 2.75, NV); aw.rotation.z = -.45; bx(s0 - 1.12, s0 - 1.05, t - 1.3, t + 1.3, 2.25, 2.4, W); win('W', s0, t, .5, 1.6, 1.9, false); }
      bx(s0 - 1.4, s0, a, b, 3.9, 4.1, W); bx(s0 - 1.45, s0 - 1.35, a, b, 4.1, 5, W); for (let t = a; t < b - .4; t += 1){ const x = bx(s0 - 1.42, s0 - 1.38, t, t + 1.3, 4.5, 4.56, W); x.rotation.x = .6; const x2 = bx(s0 - 1.42, s0 - 1.38, t, t + 1.3, 4.5, 4.56, W); x2.rotation.x = -.6; } bx(s0 - 1.45, s0 - 1.35, a, b, 5, 5.1, W); }
    bx(s0 + 30, s1, t0 + 45, t1, 0, 12, SH); bx(s0 + 38, s1, t0, t0 + 26, 0, 14, SH); bx(s1 - 8, s1, t0 + 26, t0 + 47, 0, 14, SH);   // (the rest of the hotel toward Ocean Way)
  }
  /* The Loews Santa Monica Beach Hotel (1989; Flickr 2006-2011, Commons panoramio 2015): OpenStreetMap has its real shape, white, with the
     concave front round the circular drive on Ocean Ave. Added: the tall pale-blue glass bay with its pointed gable in the middle of that
     curve, the atrium's long pitched glass roof on white trusses running from it toward the beach, the yellow-gold canopy along the drive on
     diagonal struts, royal-blue awnings over the windows, the white pipe rail round the roof, the carved white L O E W S monument sign in its
     flower bed, and maroon awnings on the beach side. (The beach side is from one distant photo: a guess) */
  { const B0 = 8.09, top = 24.7, cs = 375.5, ct = 306, R = 16.3; G = B0;
    const glass = std(0xa9cde0, .1, .3); glass.transparent = true; glass.opacity = .55;
    const prism = (s0, s1, tc, w, y, rise, m) => { const sh = new THREE.Shape(); sh.moveTo(-w/2, 0); sh.lineTo(0, rise); sh.lineTo(w/2, 0); sh.lineTo(-w/2, 0); const me = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: s1 - s0, bevelEnabled: false }), m); me.rotation.y = Math.PI/2; me.position.set(...P3(s0, tc, G + y)); grp.add(me); return me; };
    const seg = (a, b, y0, y1, hex, dep) => { const [s1, t1] = a, [s2, t2] = b, p1 = P3(s1, t1, 0), p2 = P3(s2, t2, 0), L = Math.hypot(p2[0] - p1[0], p2[2] - p1[2]); const me = new THREE.Mesh(new THREE.BoxGeometry(L + .05, y1 - y0, dep), typeof hex === 'number' ? mat(hex) : hex); me.position.set((p1[0] + p2[0])/2, G + (y0 + y1)/2, (p1[2] + p2[2])/2); me.rotation.y = -Math.atan2(p2[2] - p1[2], p2[0] - p1[0]); grp.add(me); return me; };
    const arc = (r, th) => [cs + r*Math.cos(th), ct + r*Math.sin(th)], D = Math.PI/180;
    // the glass bay with its pointed gable, and the atrium's glass roof behind it
    { const gs = 355.6, ge = 359.6; bx(gs, ge, ct - 3.6, ct + 3.6, 2, top + 1.5, null, glass); prism(gs, ge + .05, ct, 7.4, top + 1.5, 3.4, glass); for (let t = ct - 3.6; t <= ct + 3.7; t += 1.2) bx(ge, ge + .08, t - .04, t + .04, 2, top + 1.5, W); for (let y = 2; y < top + 1.5; y += 2.4) bx(ge, ge + .08, ct - 3.6, ct + 3.6, y, y + .08, W);
      prism(310, gs, ct, 12, top, 4.2, glass); for (let s = 310; s <= gs; s += 3.2){ const r1 = bx(s - .08, s + .08, ct - 6.1, ct, top + 2.05, top + 2.2, W); r1.rotation.x = .61; const r2 = bx(s - .08, s + .08, ct, ct + 6.1, top + 2.05, top + 2.2, W); r2.rotation.x = -.61; } bx(310, gs, ct - .1, ct + .1, top + 4.1, top + 4.3, W);
      bx(306, 310, ct - 6, ct + 6, 0, top - 3, null, (() => { const m = std(0x2c4a7a, .1, .4); m.transparent = true; m.opacity = .7; return m; })()); prism(306, 310, ct, 12, top - 3, 4, glass); }   // (its dark-blue glass end toward the beach, a guess)
    const Gf = landH(362, ct) - B0;   // (the street level, up the bluff)
    for (let th = 132*D; th < 228*D; th += 6*D){ const a = arc(R - .1, th), b = arc(R - .1, th + 6*D);
      if (Math.abs(th + 3*D - Math.PI) > 9*D) for (const y of [6.4, 9.4, 12.4, 15.4, 18.4]) seg(arc(R - .3, th + 1.5*D), arc(R - .3, th + 4.5*D), Gf + y, Gf + y + .5, 0x2340a0, .8);   // royal-blue awnings
      seg(arc(R - 3.4, th), arc(R - 3.4, th + 6*D), Gf + 3.6, Gf + 3.95, 0xe0b23a, 3.4); seg(arc(R - 5, th), arc(R - 5, th + 6*D), Gf + 3.4, Gf + 3.65, 0xc9971e, .3);   // the yellow-gold canopy
      seg(a, b, top + .9, top + 1, W, .06); }   // (the white pipe rail round the roof)
    for (let th = 135*D; th < 226*D; th += 15*D){ const [s, t] = arc(R - 4.6, th), [s2, t2] = arc(R - .3, th); const st = seg([s, t], [s2, t2], Gf + 2.6, Gf + 2.72, 0x8a8f94, .12); st.rotation.z = .35; }   // (its diagonal struts)
    { const ms = 384, mt = 334; G = landH(ms, mt); bx(ms - 1, ms + .4, mt - 3.2, mt + 3.2, 0, 1.3, 0xf2f0ea); sign(ms + .42, mt + .4, .85, 4.6, .55, 'L O E W S', '#f2f0ea', '#9a968c', 120, Math.PI/2); sign(ms + .42, mt + .4, .38, 4.6, .22, 'SANTA MONICA BEACH HOTEL', '#f2f0ea', '#9a968c', 80, Math.PI/2);
      for (let t = mt - 3.6; t < mt + 3.7; t += .7) at(new THREE.IcosahedronGeometry(.3, 0), (t*3 | 0) % 2 ? 0xd84a6a : 0xf2c14e, ms + 1, t, .25); G = B0; }   // the carved monument sign in its flower bed
    for (let t = 247; t < 349; t += 4.2) for (const y of [6, 9, 12, 15]){ const aw = bx(303.2, 304.4, t, t + 2.4, y, y + .15, 0x7a1f2b); aw.rotation.z = -.4; } }   // maroon awnings on the beach side
  /* The Sandbourne (1740 Ocean Ave, the old Le Merigot, reopened May 2024; the hotel's own photos 2024-26): OpenStreetMap had it as a 7 m box
     with no height. It's about seven floors of white stucco in boxy blocks round a pool court open to the beach: recessed balconies with
     white rails, dark-framed windows in deep reveals, a coral stair wall, white umbrellas with wood ribs, arched white cabanas, glass wind
     screens toward the sand, palms. (The block layout round the court and the Ocean Ave front are guesses: no photo of the street side) */
  { const B0 = 7.52, s0 = 300, s1 = 379, t0 = 362.4, t1 = 420.8, H = 21.5, WH = 0xf6f5f1, CO = 0xd9876a; G = B0;
    const blocks = [[s0, s1, t0, t0 + 14], [s0 + 6, s1, t1 - 15, t1], [s1 - 24, s1, t0 + 14, t1 - 15]];
    for (const [a, b, c, d] of blocks){ bx(a, b, c, d, 0, H, WH); bx(a - .2, b + .2, c - .2, d + .2, H, H + .5, 0xe9e7e1); }
    bx(s1 - 30, s1 - 20, t0 + 3, t0 + 10, H, H + 3, WH); bx(s1 - 10, s1 - 2, t1 - 11, t1 - 4, H, H + 2.6, WH);   // (stepped roof boxes)
    const recess = (face, S, a, b, y) => { const dk = 0x3a3f44; if (face === 'W'){ bx(S - .05, S, a, b, y, y + 2.5, dk); bx(S - .08, S - .04, a, b, y + 1, y + 1.06, WH); for (let t = a; t <= b; t += .5) bx(S - .08, S - .05, t, t + .04, y, y + 1, WH); }
      else { const sg = face === 'N' ? -1 : 1; bx(a, b, S + (sg > 0 ? 0 : -.05), S + (sg > 0 ? .05 : 0), y, y + 2.5, dk); bx(a, b, S + sg*.06 - .02, S + sg*.06 + .02, y + 1, y + 1.06, WH); for (let s = a; s <= b; s += .5) bx(s, s + .04, S + sg*.06 - .02, S + sg*.06 + .02, y, y + 1, WH); } };
    for (let y = 3.6; y < H - 2; y += 3){ for (const [a, b] of [[t0 + 2, t0 + 6], [t0 + 8, t0 + 12]]) recess('W', s0, a, b, y); for (const [a, b] of [[t1 - 13, t1 - 9], [t1 - 7, t1 - 3]]) recess('W', s0 + 6, a, b, y);
      for (let s = s0 + 4; s < s1 - 26; s += 6){ recess('S', t0 + 14, s, s + 3.6, y); recess('N', t1 - 15, s + 2, s + 5.6, y); } for (let t = t0 + 17; t < t1 - 18; t += 5) recess('W', s1 - 24, t, t + 3.6, y); }
    for (let y = 3.8; y < H - 2; y += 3) for (let t = t0 + 1; t < t1; t += 3.2){ bx(s1, s1 + .08, t, t + 1.4, y, y + 1.6, 0x2c3238); bx(s1, s1 + .1, t - .1, t + 1.5, y - .1, y - .02, 0x1b1b1b); }   // (dark-framed windows toward Ocean Ave)
    // the pool court
    const c0 = t0 + 14, c1 = t1 - 15; G = Math.max(B0, landH(s1 - 25, (c0 + c1)/2), landH(s1 - 25, c0 + 2), landH(s1 - 25, c1 - 2)) - .9; bx(s0 + 4, s1 - 24, c0, c1, -6, 1, 0xe8e2d6);   // (the court is a terrace above the sand)
    bx(s0 + 14, s1 - 34, c0 + 6, c1 - 6, .9, 1.02, 0x3cc6d0);
    bx(s1 - 28, s1 - 24, c0 + 2, c0 + 7, 1, 7, CO); for (let k = 0; k < 5; k++) bx(s1 - 28 - (k + 1)*.5, s1 - 28 - k*.5, c0 + 2, c0 + 4, 1, 1 + (k + 1)*1.2, CO);   // the coral stair wall
    for (let s = s0 + 16; s < s1 - 36; s += 4.5) for (const t of [c0 + 3.5, c1 - 3.5]){ at(new THREE.CylinderGeometry(.04, .04, 2.4, 5), 0xa07850, s, t, 2.2); at(new THREE.ConeGeometry(1.5, .5, 12), 0xf7f4ec, s, t, 3.5); bx(s - .4, s + .4, t - 1, t + 1, 1, 1.35, 0xf2f2ee); }   // white umbrellas and loungers
    for (const t of [c0 + 5, c1 - 5]){ bx(s1 - 26, s1 - 24.5, t - 1.6, t + 1.6, 1, 3.6, 0x4a3a2e); const ar = at(new THREE.CylinderGeometry(1.6, 1.6, .3, 14, 1, false, 0, Math.PI), WH, s1 - 25.5, t, 3.6); ar.rotation.set(0, 0, Math.PI/2); }   // arched cabanas
    { const gm = std(0xcfe6ec, .1, .1); gm.transparent = true; gm.opacity = .35; bx(s0 + 3.8, s0 + 4, c0, c1, 1, 2.3, null, gm); } }
  /* Santa Monica City Hall (1685 Main St, 1938, Donald B. Parkinson and J.M. Estep, PWA Moderne, a landmark; Commons photos 2008, 2022, 2025):
     smooth off-white concrete, long two-story wings with tall many-paned steel windows and a small sawtooth parapet, the taller centre with
     two pylons (a strip of little square windows up each) round the recessed entrance in its frame of blue, orange, yellow and cream tile with
     zigzags and four tent shapes, CITY HALL in gold Deco letters above, bronze lanterns, the stepped tower top like a stack of plates under a
     tall thin mast, the glass half-dome on the north roof, and Ken Genser Square's cascade of wavy basins down the axis. (The back is a guess) */
  { const s0 = 647.6, s1 = 706, t0 = 148, t1 = 229.8, tc = 185.6, WH = 0xeeede6; G = landH(s0, tc);
    bx(s0, s1, t0, t1 - 9, 0, 9, WH); bx(s0 + 2, s1, t1 - 10, t1, 0, 9, WH);
    for (let t = t0; t < t1 - 9; t += 1.2){ bx(s0 - .05, s0 + .3, t, t + .6, 9, 9.35, WH); } for (let s = s0; s < s1; s += 1.2){ bx(s, s + .6, t0 - .05, t0 + .3, 9, 9.35, WH); }   // the little sawtooth parapet
    const winW = (t, y) => { bx(s0 - .06, s0, t - .9, t + .9, y, y + 2.8, 0x2a3036); for (let k = 1; k < 3; k++) bx(s0 - .09, s0 - .05, t - .9 + k*.6 - .02, t - .9 + k*.6 + .02, y, y + 2.8, 0x55595c); for (let k = 1; k < 4; k++) bx(s0 - .09, s0 - .05, t - .9, t + .9, y + k*.7 - .02, y + k*.7 + .02, 0x55595c); };
    for (let t = t0 + 3; t < t1 - 10; t += 3.6) if (Math.abs(t - tc) > 10){ winW(t, 1.2); winW(t, 5.2); }
    for (const [a, b] of [[tc - 8.6, tc - 4.6], [tc + 4.6, tc + 8.6]]){ bx(s0 - 2, s0 + 12, a, b, 0, 12.4, WH); for (let y = 3; y < 11; y += .95) bx(s0 - 2.06, s0 - 2, (a + b)/2 - .25, (a + b)/2 + .25, y, y + .45, 0x2a3036); }   // the pylons, a strip of little windows up each
    bx(s0 + 1, s0 + 18, tc - 9.6, tc + 9.6, 0, 13.4, WH); for (let t = tc - 9.6; t < tc + 9.6; t += .8) bx(s0 + .85, s0 + 1.1, t, t + .4, 13.4, 13.7, WH);   // the taller attic
    // the tiled entrance, the bronze door grid and CITY HALL
    { const tex = canvasTex(256, 512, (c, w, h) => { c.fillStyle = '#f3ead2'; c.fillRect(0, 0, w, h); const cs = ['#2f5fa8', '#e07b2a', '#f2c230', '#2f5fa8']; for (let y = 0; y < h; y += 24) for (let x = 0; x < w; x += 24){ c.fillStyle = cs[((x + y)/24) % 4]; c.beginPath(); c.moveTo(x, y + 24); c.lineTo(x + 12, y); c.lineTo(x + 24, y + 24); c.fill(); } c.fillStyle = '#20232a'; c.fillRect(w*.18, h*.16, w*.64, h*.84); }, false);
      const fr = new THREE.Mesh(new THREE.PlaneGeometry(5.6, 8.6), new THREE.MeshStandardMaterial({ map: tex, roughness: .5 })); fr.position.set(...P3(s0 - .04, tc, G + 4.3)); fr.rotation.y = -Math.PI/2; grp.add(fr);
      for (let t = tc - 1.75; t <= tc + 1.8; t += .7) bx(s0 - .12, s0 - .06, t - .03, t + .03, 0, 7.2, 0x6b4f2e); for (let y = .2; y < 7.2; y += .8) bx(s0 - .12, s0 - .06, tc - 1.8, tc + 1.8, y, y + .05, 0x6b4f2e);
      sign(s0 - .05, tc, 9.8, 4.4, .7, 'CITY HALL', '#eeede6', '#b8913a', 200, -Math.PI/2);
      for (const d of [-3.6, 3.6]){ at(new THREE.CylinderGeometry(.22, .18, .7, 8), 0xf4e9c8, s0 - .35, tc + d, 3); bx(s0 - .25, s0, tc + d - .05, tc + d + .05, 3.2, 3.5, 0x6b4f2e); }
      for (let k = 0; k < 4; k++) bx(s0 - 2.4 - k*.5, s0 - 2, tc - 4, tc + 4, 0, .45 - k*.11, 0xd9d4c8); bx(s0 - 2, s0 - .1, tc - 2.6, tc + 2.6, 0, .45, 0xd9d4c8); }   // (bronze lanterns, the steps)
    // the stepped tower top, the mast, the glass half-dome
    for (let k = 0; k < 7; k++){ const w = 7 - k*.55; bx(s0 + 9.5 - w/2, s0 + 9.5 + w/2, tc - w*.9, tc + w*.9, 13.7 + k*.45, 13.95 + k*.45, k % 2 ? 0xd8d6cf : WH); } bx(s0 + 8.5, s0 + 10.5, tc - 1, tc + 1, 16.8, 17.8, WH); at(new THREE.CylinderGeometry(.06, .12, 14, 6), 0xbfc3c6, s0 + 9.5, tc, 24.8);
    { const dm = at(new THREE.SphereGeometry(2.6, 16, 8, 0, TAU, 0, Math.PI/2), 0x9fc2cf, s0 + 5, t0 + 5, 9); dm.material = (() => { const m = std(0x9fc2cf, .15, .3); m.transparent = true; m.opacity = .7; return m; })(); }
    // Ken Genser Square: the cascade of wavy basins on the axis
    { const fs0 = s0 - 4; for (let k = 0; k < 9; k++){ const s = fs0 - k*3.2, y = Math.max(.05, .9 - k*.1), w = 5 + k*.25; const bs = landH(s, tc); const by = bs - G; bx(s - 3, s, tc - w, tc + w, by - .4, by + y, 0x9a8a72); bx(s - 2.85, s - .15, tc - w + .15, tc + w - .15, by + y - .05, by + y + .02, 0x4fa3b8); }
      for (const d of [-14, 14]) bx(fs0 - 30, fs0, tc + d - .6, tc + d + .6, landH(fs0 - 15, tc) - G - .2, landH(fs0 - 15, tc) - G + .5, 0xc9c3b6); } }
  /* The lifeguard headquarters on the sand (1642 Ocean Front Walk; Flickr photo 2007): a long low building of beige ribbed metal, a row of
     thin white barrel vaults over it like raised eyebrows, the glass lookout room up in the middle under its own curved white roofs, 1642 on
     the wall, the vehicle bay, and the grey LIFEGUARD HEADQUARTERS sign on two posts on the lawn. (Its depth and the back are guesses) */
  { const s0 = 185, s1 = 212, t0 = 119.4, t1 = 143.2, H = 4.4, BG = 0xd9cdb0; G = landH(s1, (t0 + t1)/2);
    bx(s0, s1, t0, t1, 0, H, BG); for (let t = t0 + .3; t < t1; t += .5){ bx(s1, s1 + .08, t, t + .12, 0, H, 0xc8bc9e); bx(s0 - .08, s0, t, t + .12, 0, H, 0xc8bc9e); }   // the ribbed walls
    const vault = (sa, sb, tc, r, y) => { for (let k = 0; k < 10; k++){ const a0 = k/10*Math.PI, a1 = (k + 1)/10*Math.PI, ta = tc - r*Math.cos(a0), tb = tc - r*Math.cos(a1), ya = y + r*.45*Math.sin(a0), yb = y + r*.45*Math.sin(a1), me = bx(sa, sb, Math.min(ta, tb), Math.max(ta, tb) + .02, Math.min(ya, yb), Math.max(ya, yb) + .1, W); } };
    for (let t = t0 + 2.4; t < t1 - 2; t += 4.8) vault(s0 - .4, s1 + .4, t, 2.4, H);   // the row of white barrel vaults
    { const tc = (t0 + t1)/2; bx(s0 + 8, s1 - 8, tc - 4.5, tc + 4.5, H, H + 3.2, 0x9fc0cc).material = (() => { const m = std(0x9fc0cc, .1, .3); m.transparent = true; m.opacity = .75; return m; })(); for (let t = tc - 4.5; t <= tc + 4.6; t += 1.5) bx(s1 - 8, s1 - 7.9, t - .05, t + .05, H, H + 3.2, W); vault(s0 + 7.6, s1 - 7.6, tc - 2.25, 2.25, H + 3.2); vault(s0 + 7.6, s1 - 7.6, tc + 2.25, 2.25, H + 3.2); }   // the glass lookout room
    bx(s1, s1 + .12, (t0 + t1)/2 - 3, (t0 + t1)/2 + 3, 0, 3.2, 0x3a3a36); sign(s1 + .14, t0 + 3, 3.6, 1.6, .4, '1642', '#d9cdb0', '#4a4436', 220, Math.PI/2); bx(s1 + .1, s1 + .14, t0 + 7, t0 + 9.4, 2.2, 2.8, 0x2f6fb0);
    { const ss = s1 + 9, st = t0 + 6; for (const d of [-1.6, 1.6]) bx(ss - .15, ss + .15, st + d - .15, st + d + .15, 0, .7, 0xb8b6b0); bx(ss - .1, ss + .1, st - 2.4, st + 2.4, .6, 1.6, 0xb9bab6); sign(ss + .12, st, 1.1, 4.6, .55, 'LIFEGUARD HEADQUARTERS', '#b9bab6', '#2b2b2b', 90, Math.PI/2); } }
  /* The Viceroy (1819 Ocean Ave at Pico, renovated 2023; photos July 2025 and the hotel's own): one long slab of eight floors in off-white,
     a strict grid of thin piers and floor bands, every bay floor-to-ceiling glass behind a balcony rail of white bars; Erin Miller Wray's
     "Endless" stripe of pink, salmon, mustard, teal and navy shapes up one bay near the north end; the darker grey stair tower at the Pico
     end with Spencer Mar Guilburt's "Deep Roots" (a black web of lines, a big pale green leaf, a yellow sun) on its south wall; the low
     porte-cochere on slim white columns with white breeze-block screens; tall clipped hedges in squared blocks along Ocean Ave, fan palms,
     Italian cypresses, and the tan VICEROY block and white lattice pillar on the corner. (Bay count, the drive's layout and the back are guesses) */
  { const S = 434.4, t0 = 520.2, t1 = 573.8, H = 26.4, WH = 0xf1f1ee, GR = 0x8e9294; G = landH(S + 2, 550) - .1;
    bx(S, 454, t0, t1, 0, H, WH); bx(438.2, 453.8, t1, 578.7, 0, H + 1.6, GR); bx(453.4, 458.8, 543.6, 553.2, 0, H + 1, GR);   // the slab, the grey stair tower, the back core
    const gm = std(0x6f8a98, .08, .55); bx(S - .02, S, t0 + .4, t1 - .4, 3.9, H - .5, null, gm);   // the glass, set back behind the grid
    const nb = 13, bw = (t1 - t0)/nb; for (let k = 0; k <= nb; k++) bx(S - .5, S, t0 + k*bw - .18, t0 + k*bw + .18, 0, H, WH);   // the thin piers
    for (let k = 0; k < 8; k++){ const y = 3.6 + k*3.15; bx(S - .5, S, t0, t1, y, y + .38, WH); }   // the floor bands
    { const rt = canvasTex(64, 32, (x, w, h) => { x.clearRect(0, 0, w, h); x.fillStyle = '#ffffff'; x.fillRect(0, 0, w, 3); for (let i = 2; i < w; i += 8) x.fillRect(i, 0, 3, h); }); rt.repeat.set((t1 - t0)/.6, 1);
      const rm = new THREE.MeshStandardMaterial({ map: rt, transparent: true, alphaTest: .5, side: THREE.DoubleSide, roughness: .5 });
      for (let k = 1; k < 8; k++){ const y = 3.98 + (k - 1)*3.15 + 3.15; if (y > H - 1) break; const p = new THREE.Mesh(new THREE.PlaneGeometry(t1 - t0, 1.05), rm); p.rotation.y = OW; p.position.set(...P3(S - .4, (t0 + t1)/2, G + y - 3.15 + .55)); grp.add(p); } }   // the balcony rails of white bars
    // "Endless": the stripe one bay wide near the north end
    { const tx = canvasTex(128, 1024, (x, w, h) => { const C = ['#f2a7b8', '#f07a5a', '#e9b93a', '#4aa8c8', '#9fd4e6', '#1d2a44', '#f4ead8'], R = mulberry(1819); x.fillStyle = '#f4ead8'; x.fillRect(0, 0, w, h);
        for (let y = 0; y < h; y += 64){ const c1 = C[Math.floor(R()*7)], c2 = C[Math.floor(R()*7)], k = Math.floor(R()*5); x.fillStyle = c1; x.fillRect(0, y, w, 64); x.fillStyle = c2;
          if (k === 0){ x.beginPath(); x.arc(w/2, y + 64, 56, Math.PI, 0); x.fill(); } else if (k === 1){ x.beginPath(); x.moveTo(0, y); x.arc(0, y, 64, 0, Math.PI/2); x.fill(); } else if (k === 2){ x.beginPath(); x.moveTo(0, y + 64); x.lineTo(w, y); x.lineTo(w, y + 64); x.fill(); } else if (k === 3){ for (let i = 4; i < w; i += 10) x.fillRect(i, y, 3, 64); } else { x.fillRect(0, y, w/2, 64); } } }, false);
      const tc = t0 + 3.5*bw, m = new THREE.Mesh(new THREE.PlaneGeometry(bw - .36, H - .2), new THREE.MeshStandardMaterial({ map: tx, roughness: .85 })); m.rotation.y = OW; m.position.set(...P3(S - .52, tc, G + H/2)); grp.add(m); }
    // "Deep Roots" on the stair tower's south wall
    { const tx = canvasTex(256, 512, (x, w, h) => { x.fillStyle = '#f3f2ec'; x.fillRect(0, 0, w, h); x.strokeStyle = '#151515'; x.lineWidth = 5; const R = mulberry(57);
        for (let i = 0; i < 70; i++){ const a = R()*w, b = R()*h, r = 20 + R()*30, s0 = R()*TAU; x.beginPath(); x.arc(a, b, r, s0, s0 + 1.2 + R()); x.stroke(); }
        x.fillStyle = '#c8dc78'; x.beginPath(); x.ellipse(w*.52, h*.62, w*.16, h*.2, -.1, 0, TAU); x.fill(); x.strokeStyle = '#7a9a3a'; x.lineWidth = 3; x.beginPath(); x.moveTo(w*.5, h*.44); x.lineTo(w*.54, h*.82); x.stroke();
        x.fillStyle = '#f2d23a'; x.beginPath(); x.arc(w*.2, h*.36, 14, 0, TAU); x.fill(); x.fillStyle = '#8cc6dc'; x.fillRect(w*.5, h*.1, 46, 34); }, false);
      const m = new THREE.Mesh(new THREE.PlaneGeometry(10, H - 2), new THREE.MeshStandardMaterial({ map: tx, roughness: .85 })); m.position.set(...P3(443.6, 578.75, G + (H - 2)/2 + 1.5)); grp.add(m); }
    // the porte-cochere, its breeze-block screens, the lobby glass
    { const lt = canvasTex(64, 64, (x, w, h) => { x.fillStyle = '#f4f4f0'; x.fillRect(0, 0, w, h); x.fillStyle = '#3a3d40'; for (const [a, b] of [[16, 16], [48, 16], [16, 48], [48, 48]]){ x.beginPath(); x.arc(a, b, 11, 0, TAU); x.fill(); } x.fillStyle = '#f4f4f0'; for (const [a, b] of [[16, 16], [48, 16], [16, 48], [48, 48]]){ x.beginPath(); x.arc(a, b, 4, 0, TAU); x.fill(); } });
      const lm = new THREE.MeshStandardMaterial({ map: lt, roughness: .8, side: THREE.DoubleSide }); bx(427, S, 537.2, 550.6, 3.7, 4.2, WH);
      for (const t of [538, 549.8]) for (const s of [427.6, 431]) at(new THREE.CylinderGeometry(.13, .13, 3.7, 8), WH, s, t, 1.85);
      for (const t of [537.4, 550.4]){ const sc = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 3), lm); lt.repeat.set(4, 4); sc.position.set(...P3(S - 1.8, t, G + 1.6)); grp.add(sc); }
      bx(S - .06, S, 539, 549, 0, 3.3, null, gm); }
    for (let t = t0 + .5; t < t1 - .5; t += 3) if (t < 537 - 2.5 || t > 551) bx(S - .02, S, t, t + 2.4, .2, 3.3, null, gm);   // (the ground floor's windows behind the hedges)
    // the hedges in squared blocks, palms, cypresses
    const HG = 0x3f6b2e; for (let t = t0 - 1; t < t1 + 4; t += 4.4) if (t + 4 < 536 || t > 552) bx(S - 3.4, S - 1.6, t, t + 4.2, 0, 3.1, HG);
    for (const t of [524, 532, 556, 563, 570]){ const p = palm(17 + (t % 3)); p.position.set(...P3(S - 4.2, t, landH(S - 4.2, t))); grp.add(p); }
    for (const [s, t] of [[S - 2.5, t1 + 4], [S + 1, t1 + 6.2], [S - 4.5, t1 + 2]]) at(new THREE.ConeGeometry(1.1, 11, 8), 0x2c4a26, s, t, 5.6);
    // the VICEROY block and the lattice pillar on the Pico corner
    { const ss = S - 3.6, st = t1 + 7; bx(ss - .6, ss + .6, st - 2.2, st + 2.2, 0, 1.1, 0xc8b08a); sign(ss - .62, st, .75, 3.6, .45, 'V I C E R O Y', '#c8b08a', '#ffffff', 120, OW);
      const pl = canvasTex(64, 64, (x, w, h) => { x.fillStyle = '#f6f6f2'; x.fillRect(0, 0, w, h); x.strokeStyle = '#7d8286'; x.lineWidth = 3; for (const [a, b] of [[0, 0], [64, 0], [0, 64], [64, 64], [32, 32]]){ x.beginPath(); x.arc(a, b, 22, 0, TAU); x.stroke(); } }); pl.repeat.set(2, 6);
      const pm = new THREE.Mesh(new THREE.BoxGeometry(.5, 3.8, 1), new THREE.MeshStandardMaterial({ map: pl, roughness: .8 })); pm.position.set(...P3(ss + 1.2, st + 3.4, G + 1.9)); grp.add(pm); } }
  g.add(grp); mergeStatic(grp); }

export function buildPalisades(g, P3){ const grp = new THREE.Group(), M = {}, mat = (hex, r = .85) => M[hex + ':' + r] || (M[hex + ':' + r] = std(hex, r)), white = 0xf1ede2;
  const add = (geo, hex, s, t, y, rx = 0, ry = 0, rz = 0, m) => { const me = new THREE.Mesh(geo, m || mat(hex)); me.position.set(...P3(s, t, landH(s, t) + y)); me.rotation.set(rx, ry, rz); grp.add(me); return me; };
  // Saint Monica (Eugene Morahan, 1934): a tall slender robed figure in white cast stone, hands together, on a stepped plinth in a little round lawn
  { const t = XST.wilshire + .5, s = parkCurb(t) - 9;
    add(new THREE.CylinderGeometry(3.4, 3.4, .12, 32), 0xd8d2c4, s, t, .06); add(new THREE.CylinderGeometry(3.15, 3.15, .14, 32), 0x5b9a4a, s, t, .1);
    add(new THREE.BoxGeometry(1.7, .35, 1.7), white, s, t, .3); add(new THREE.BoxGeometry(1.3, .35, 1.3), white, s, t, .65); add(new THREE.BoxGeometry(1, .9, 1), white, s, t, 1.25);
    add(new THREE.CylinderGeometry(.3, .5, 3, 10), white, s, t, 3.2); add(new THREE.CylinderGeometry(.22, .3, .5, 10), white, s, t, 4.9); add(new THREE.SphereGeometry(.2, 12, 10), white, s, t, 5.35);
    add(new THREE.ConeGeometry(.26, .55, 10), white, s, t, 5.45); add(new THREE.BoxGeometry(.14, .4, .16), white, s - .28, t, 4.15, 0, 0, .2);
    const pl = new THREE.Mesh(new THREE.PlaneGeometry(.8, .3), new THREE.MeshBasicMaterial({ map: labelTex('SANTA MONICA · 1934', '#5d5a52', '#ffffff', 512, 192, 60) })); pl.position.set(...P3(s + .51, t, landH(s, t) + 1.25)); pl.rotation.y = Math.PI/2; grp.add(pl);
    for (let k = 0; k < 14; k++){ const a = k/14*TAU, p = new THREE.Mesh(new THREE.BoxGeometry(.1, .5, .1), mat(0x2f5b3a)); p.position.set(...P3(s + Math.cos(a)*3.5, t + Math.sin(a)*3.5, landH(s, t) + .25)); grp.add(p); } }   // (low green posts round the lawn)
  // the stone exedra south of Wilshire, from a Commons photo (Sept 2022, 134)
  { const t = XST.wilshire - 36, f = fenceS(t, 1), sc = isNaN(f) ? parkCurb(t) - 20 : f + 3.4, st = 0xd2cdc3, sect = (r0, r1, a0, a1, h) => { const sh = new THREE.Shape(); sh.absarc(0, 0, r1, a0, a1, false); sh.absarc(0, 0, r0, a1, a0, true); const ge = new THREE.ExtrudeGeometry(sh, { depth: h, bevelEnabled: false, curveSegments: 28 }); ge.rotateX(-Math.PI/2); return ge; };
    add(new THREE.CylinderGeometry(2.75, 2.8, .17, 40), st, sc, t, .085); add(new THREE.CylinderGeometry(2.4, 2.4, .17, 40), st, sc, t, .25); add(new THREE.CylinderGeometry(2.25, 2.25, .02, 40), 0xa8957f, sc, t, .345);
    const A = 1.75; add(sect(1.95, 2.42, -A, A, .43), st, sc, t, .33); add(sect(2.42, 2.72, -A, A, 1.4), st, sc, t, .33); add(sect(2.38, 2.76, -A, A, .08), 0xc4bfb4, sc, t, 1.73);
    for (const k of [-1, 1]){ const a = k*A, ds = Math.cos(a)*2.5, dt = -Math.sin(a)*2.5; add(new THREE.CylinderGeometry(.46, .5, 1.5, 20), st, sc + ds, t + dt, .75); add(new THREE.CylinderGeometry(.42, .46, .06, 20), 0xc4bfb4, sc + ds, t + dt, 1.53); }
    add(new THREE.BoxGeometry(.8, 3, 1.15), st, sc + 2.55, t, 1.5); add(new THREE.BoxGeometry(.95, .18, 1.35), st, sc + 2.55, t, 3.05); add(new THREE.BoxGeometry(.85, .3, 1.25), 0xc4bfb4, sc + 2.55, t, .45); }
  // the low fences between the two paths: pale square posts with a thick rope sagging between them, round beds of agave and dragon trees
  { const ropeM = mat(0xb99b6b, .95), postM = mat(0xd5d3cc), posts = [], ropes = [];
    for (let t0 = -20; t0 > -830; t0 -= 26){ const t1 = t0 - 18, f0 = fenceS(t0, 1), f1 = fenceS(t1, 1); if (isNaN(f0) || isNaN(f1)) continue; const a = (t0 > -205 ? 3.4 : 4), b = (t0 > -205 ? 8 : 9);
      for (const off of [b]){ let prev = null; for (let t = t0; t >= t1; t -= 3){ const sp = fenceS(t, 1) + off, gh = landH(sp, t); posts.push([sp, t, gh]); if (prev) ropes.push([prev, [sp, t, gh]]); prev = [sp, t, gh]; } }
      for (let t = t0 - 2; t > t1 + 1; t -= 4.5){ const sp = fenceS(t, 1) + (a + b)/2 + Math.sin(t)*.8; if (Math.abs(t*7) % 3 < 1.5){ add(new THREE.ConeGeometry(.5, .9, 7), 0x7fa38c, sp, t, .45); } else { add(new THREE.CylinderGeometry(.12, .18, 1.6, 6), 0x9e8a6e, sp, t, .8); add(new THREE.IcosahedronGeometry(.6, 0), 0x2e5d34, sp, t, 1.8).scale.y = .55; } } }
    for (const [s, t, gh] of posts){ const p = new THREE.Mesh(new THREE.BoxGeometry(.13, .68, .13), postM); p.position.set(...P3(s, t, gh + .34)); grp.add(p); }
    for (const [a, b] of ropes){ for (let k = 0; k < 3; k++){ const f0 = k/3, f1 = (k + 1)/3, sag = f => -Math.sin(f*Math.PI)*.16, A = new THREE.Vector3(...P3(lerp(a[0], b[0], f0), lerp(a[1], b[1], f0), lerp(a[2], b[2], f0) + .62 + sag(f0))), B = new THREE.Vector3(...P3(lerp(a[0], b[0], f1), lerp(a[1], b[1], f1), lerp(a[2], b[2], f1) + .62 + sag(f1)));
      const r = new THREE.Mesh(new THREE.CylinderGeometry(.035, .035, A.distanceTo(B), 5), ropeM); r.position.copy(A).add(B).multiplyScalar(.5); r.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), B.clone().sub(A).normalize()); grp.add(r); } } }
  // the 1912 pergola past Washington: sage-green timber posts and lattice, an open slatted roof, built-in benches
  { const t = XST.washington - 96, f = fenceS(t, 1), s = isNaN(f) ? parkCurb(t) - 23 : Math.max(parkCurb(t) - 23, f + 3.6), sage = 0x7d9b86;
    for (const ds of [-2, 2]) for (let dt = -5; dt <= 5; dt += 2.5) add(new THREE.BoxGeometry(.25, 2.8, .25), sage, s + ds, t + dt, 1.4);
    for (const ds of [-2, 2]) add(new THREE.BoxGeometry(.2, .3, 11), sage, s + ds, t, 2.9); for (let dt = -5.3; dt <= 5.3; dt += .6) add(new THREE.BoxGeometry(5.2, .12, .12), sage, s, t + dt, 3.1);
    for (const ds of [-1.6, 1.6]){ add(new THREE.BoxGeometry(.5, .45, 9), 0x8d6e53, s + ds, t, .25); addSeatST(s + ds, t, landH(s + ds, t) + .48, -Math.sign(ds), 0, 9, 0, 1); }
    add(new THREE.BoxGeometry(4.4, .02, 11), 0xc8ad83, s, t, .02); }
  // the Idaho Gate (1912): two rough fieldstone pillars with brick caps either side of the path in from Idaho Ave
  { const t = XST.idaho - 14, s = parkCurb(t) - 3; for (const dt of [-2.2, 2.2]){ add(new THREE.CylinderGeometry(.7, .8, 2.6, 7), 0x8f8578, s, t + dt, 1.3, 0, .3); add(new THREE.BoxGeometry(1.5, .3, 1.5), 0x9c4a32, s, t + dt, 2.75); } }
  // the Rose Garden past Montana: half rings of rose beds, paths out like spokes, the bronze bust of Arcadia Bandini de Baker
  { const tc = XST.montana - 122, f = fenceS(tc, 1), sc = isNaN(f) ? parkCurb(tc) - 34 : f + 6, R = mulberry(41), roses = [0xd81b60, 0xf06292, 0xffffff, 0xfdd835, 0xe53935, 0xff8a65], rose = new THREE.SphereGeometry(.13, 6, 5), bush = new THREE.SphereGeometry(.35, 7, 5);
    for (const rad of [6, 10, 14, 17.5]) for (let a = -Math.PI/2 + .12; a < Math.PI/2 - .1; a += .2){ if (Math.abs(((a + Math.PI/2) % .6) - .3) < .09) continue; const s = sc + Math.cos(a)*rad, t = tc + Math.sin(a)*rad;
      add(bush, 0x2e6b30, s, t, .3); for (let k = 0; k < 3; k++) add(rose, roses[(R()*roses.length)|0], s + (R() - .5)*.5, t + (R() - .5)*.5, .55 + R()*.15); }
    add(new THREE.CylinderGeometry(.35, .45, 1.4, 10), 0xd8d2c4, sc, tc, .7); add(new THREE.SphereGeometry(.3, 12, 10), 0x6d4c33, sc, tc, 1.7, 0, 0, 0, std(0x6d4c33, .4, .6));
    for (const a of [-1.2, 0, 1.2]){ add(new THREE.BoxGeometry(.5, .45, 1.6), 0x3e5a3c, sc + Math.cos(a)*3.5, tc + Math.sin(a)*3.5, .25, 0, -a); }
    const sg = new THREE.Mesh(new THREE.PlaneGeometry(2.4, .5), new THREE.MeshBasicMaterial({ map: labelTex('ROSE GARDEN', '#2e4a2c', '#ffffff', 512, 106, 60) })); sg.position.set(...P3(sc + 19, tc, landH(sc + 19, tc) + .8)); sg.rotation.y = Math.PI/2; grp.add(sg); }
  // the old lamp posts down the inner walk: sand-colored fluted columns with white globes
  { const col = new THREE.CylinderGeometry(.11, .15, 3.6, 8), glob = new THREE.SphereGeometry(.24, 12, 10), cM = mat(0xd9ccb0), gM = new THREE.MeshBasicMaterial({ color: 0xfffbea });
    for (let t = -40; t > -2380; t -= 34){ const s = parkCurb(t) - 13.5; if (inclineAt(s, t) || Math.abs(t - XST.california) < 10) continue; const p = new THREE.Mesh(col, cM); p.position.set(...P3(s, t, landH(s, t) + 1.8)); grp.add(p); const gl = new THREE.Mesh(glob, gM); gl.position.set(...P3(s, t, landH(s, t) + 3.8)); grp.add(gl); } }
  // the Camera Obscura building by Broadway (closed to the public since 2020)
  { const t = XST.broadway - 40, s = parkCurb(t) - 23, sg = new THREE.Mesh(new THREE.PlaneGeometry(3.6, .5), new THREE.MeshBasicMaterial({ map: labelTex('CAMERA OBSCURA', '#efe6d2', '#4e342e', 512, 72, 50) })); sg.position.set(...P3(s + 11, t, landH(s + 11, t) + 2.6)); sg.rotation.y = Math.PI/2; grp.add(sg); }
  // ---- more of the park, from research (Nov 2026: the city's Cultural Affairs page, Wikipedia, HMdb, Clio, OpenStreetMap), south to north ----
  const sign = (txt, s, t, y, w = 2.4, bg = '#2e4a2c', fg = '#ffffff') => { const sg = new THREE.Mesh(new THREE.PlaneGeometry(w, w*.2), new THREE.MeshBasicMaterial({ map: labelTex(txt, bg, fg, 512, 102, 44), side: THREE.DoubleSide })); sg.position.set(...P3(s, t, landH(s, t) + y)); sg.rotation.y = Math.PI/2; grp.add(sg); return sg; };
  const spot = (s, t, r, label, title, say) => PALI_SPOTS.push({ s, t, r, label, go: () => { initAudio(); sfx(660, .1, 'triangle', .04); banner(title, say); } });
  const parkS = (t, inset, m = 2) => { const c = parkCurb(t), f = fenceS(t, 1); return isNaN(f) ? c - inset : f >= c - 2*m ? NaN : clamp(c - inset, f + m, c - m); };   // (somewhere in the park, between the bluff fence and the curb: the park is only 10 m wide in places)
  const northT = (w = 8) => { for (let t = XST.sanvicente; t < XST.montana; t += 4){ const c = parkCurb(t), f = fenceS(t, 1); if (!isNaN(f) && c - f >= w) return t; } return XST.georgina; };   // (the game's park ends a little short of San Vicente, where Ocean Ave drops off the bluff)
  const hut = (s, t, ws, wt, h, wallHex, roofHex, label) => { add(new THREE.BoxGeometry(ws, h, wt), wallHex, s, t, h/2); add(new THREE.BoxGeometry(ws + .6, .25, wt + .6), roofHex, s, t, h + .12); LAND_BOXES.push([s - ws/2, t - wt/2, s + ws/2, t + wt/2, landH(s, t) + h + .3]); if (label) sign(label, s + ws/2 + .02, t, h - .5, Math.min(wt - .4, 3)); };
  // the shuffleboard court by the Camera Obscura (OSM): a long smooth slab with the scoring triangles at each end
  { const t = XST.broadway + 20, s = parkS(t, 33, 2); add(new THREE.BoxGeometry(2, .06, 15.6), 0xc9c3b6, s, t, .03);
    const tri = canvasTex(128, 512, (x, w, h) => { x.fillStyle = '#c9c3b6'; x.fillRect(0, 0, w, h); x.strokeStyle = '#1d1d1f'; x.lineWidth = 4; for (const y0 of [8, h - 160]){ x.beginPath(); x.moveTo(w/2, y0); x.lineTo(w - 10, y0 + 150); x.lineTo(10, y0 + 150); x.closePath(); x.stroke(); x.beginPath(); x.moveTo(20, y0 + 100); x.lineTo(w - 20, y0 + 100); x.stroke(); } x.fillStyle = '#1d1d1f'; x.font = 'bold 26px sans-serif'; x.fillText('10', w/2 - 15, 70); x.fillText('10', w/2 - 15, h - 40); }, false);
    const top = new THREE.Mesh(new THREE.PlaneGeometry(1.8, 15.4), new THREE.MeshBasicMaterial({ map: tri })); top.rotation.x = -Math.PI/2; top.position.set(...P3(s, t, landH(s, t) + .065)); grp.add(top);
    spot(s, t, 3, '🥌 Shuffleboard court', '🥌 Shuffleboard', 'Slide the discs down the court into the triangle at the far end. 10 points at the tip!'); }
  // the Civil War cannon (an 1861 Rodman seacoast gun, brought here in 1908), aimed out to sea from the bluff near Colorado and Broadway (exact spot: a guess)
  // From a Commons photo (Santa Monica and Venice, Sept 2022, 112): a long rusty-brown barrel on a riveted iron carriage with holes in its side plates,
  // on a concrete block on a low round concrete plinth. (Guess: the sizes.)
  { const t = XST.broadway + 30, f = fenceS(t, 1), s = (isNaN(f) ? parkCurb(t) - 30 : f + 3), rust = std(0x4e3b2f, .7, .35), gunM = std(0x3f3129, .6, .4), C = new THREE.Group();
    const p0 = P3(s, t, 0), p1 = P3(s + 1, t, 0); C.position.set(...P3(s, t, landH(s, t))); C.rotation.y = Math.atan2(-(p1[2] - p0[2]), p1[0] - p0[0]); grp.add(C);
    const put = (geo, m, x, y, z, rx = 0, rz = 0) => { const me = new THREE.Mesh(geo, m); me.position.set(x, y, z); me.rotation.set(rx, 0, rz); C.add(me); return me; };
    put(new THREE.CylinderGeometry(2.3, 2.4, .25, 40), mat(0xc9c3b6), 0, .125, 0); put(new THREE.BoxGeometry(3, .45, 1.5), mat(0xbdb6a6), 0, .47, 0);
    const sh = new THREE.Shape([[-1.1, 0], [1.5, 0], [1.5, .2], [1.2, .25], [1, .45], [.4, .6], [-.15, .9], [-.65, .9], [-.95, .6], [-1.1, .35]].map(([x, y]) => new THREE.Vector2(x, y)));
    for (const [x, y] of [[.05, .45], [.5, .35], [.9, .22], [-.55, .35]]){ const h = new THREE.Path(); h.absarc(x, y, .1, 0, TAU, true); sh.holes.push(h); }
    for (const z of [-.5, .42]) put(new THREE.ExtrudeGeometry(sh, { depth: .08, bevelEnabled: false, curveSegments: 10 }), rust, 0, .69, z);
    put(new THREE.BoxGeometry(2.4, .12, .9), rust, .2, .75, 0);
    const gun = put(new THREE.CylinderGeometry(.27, .5, 4.2, 28), gunM, -.9, 1.58, 0, 0, Math.PI/2 + .03);
    put(new THREE.CylinderGeometry(.32, .32, .14, 28), gunM, -2.98, 1.64, 0, 0, Math.PI/2); const br = put(new THREE.SphereGeometry(.5, 24, 14), gunM, 1.2, 1.55, 0); br.scale.x = .55;
    put(new THREE.SphereGeometry(.13, 10, 8), gunM, 1.55, 1.55, 0); put(new THREE.CylinderGeometry(.17, .17, 1.12, 16), gunM, -.4, 1.58, 0, Math.PI/2);
    for (const z of [-.58, .58]) put(new THREE.CylinderGeometry(.2, .2, .06, 18), rust, -.4, 1.58, z, Math.PI/2);
    addSolid(s, t, 1.4); spot(s + 1.8, t, 2.4, '💣 The Civil War cannon', '💣 The old cannon', 'A Rodman seacoast gun cast in 1861, during the Civil War. It has pointed out to sea from Palisades Park since 1908'); }
  // the Visitor Information kiosk just south of Santa Monica Blvd (OSM)
  { const t = XST.smblvd + 80, s = parkS(t, 7, 2.5); hut(s, t, 3, 4, 2.7, 0xe9e1cf, 0x3c5a7a, 'VISITOR INFORMATION');
    spot(s + 2.6, t, 2.2, 'ℹ️ Visitor information', 'ℹ️ Santa Monica Visitor Information', 'Maps, tips, the Big Blue Bus and things to do. Ask the friendly folks inside!'); }
  // the Will Rogers Highway plaque at the end of Santa Monica Blvd (1952, bronze on an angled stone): the end of Route 66
  { const t = XST.smblvd - 6, s = parkCurb(t) - 2.6; add(new THREE.BoxGeometry(1.2, .9, 1.4), 0x9a8f80, s, t, .45);
    const pl = new THREE.Mesh(new THREE.PlaneGeometry(1, .7), new THREE.MeshBasicMaterial({ map: canvasTex(256, 180, (x, w, h) => { x.fillStyle = '#7a5a2c'; x.fillRect(0, 0, w, h); x.strokeStyle = '#d6b36a'; x.lineWidth = 6; x.strokeRect(6, 6, w - 12, h - 12); x.fillStyle = '#f0d58a'; x.textAlign = 'center'; x.font = 'bold 26px Georgia, serif'; x.fillText('WILL ROGERS', w/2, 52); x.fillText('HIGHWAY', w/2, 82); x.font = '17px Georgia, serif'; x.fillText('U.S. 66 · DEDICATED 1952', w/2, 116); x.fillText('· · · · · · · ·', w/2, 146); }, false) }));
    pl.position.set(...P3(s + .45, t, landH(s, t) + .98)); pl.rotation.set(0, Math.PI/2, 0); pl.rotateX(-.5); grp.add(pl); addSolid(s, t, .8);
    spot(s + 1.2, t, 2, '🛣️ Read the Route 66 plaque', '🛣️ Will Rogers Highway', 'A 1952 plaque naming Route 66 for Will Rogers, the cowboy humorist. Route 66 ran from Chicago all the way here to Santa Monica'); }
  // the Veterans Memorial (1999) between Santa Monica Blvd and Arizona: a curve of stone pillars, one for each branch of the service
  { const tc = (XST.smblvd + XST.arizona)/2, sc = parkS(tc, 6, 3), names = ['ARMY', 'NAVY', 'AIR FORCE', 'MARINES', 'COAST GUARD'];
    names.forEach((nm, k) => { const a = (k - 2)*.42, s = sc + 1.2 - Math.cos(a)*2.6, t = tc + Math.sin(a)*4; add(new THREE.BoxGeometry(.7, 2, .7), 0x8b8880, s, t, 1, 0, a); add(new THREE.BoxGeometry(.8, .15, .8), 0x6f6c66, s, t, 2.05, 0, a); sign(nm, s + .36, t, 1.4, .66, '#6f6c66', '#f4f1ea'); addSolid(s, t, .5); });
    add(new THREE.CylinderGeometry(3, 3, .04, 32), 0xcdc6b8, sc, tc, .02);
    spot(sc, tc, 3, '🇺🇸 Veterans Memorial', '🇺🇸 Veterans Memorial', 'Stone pillars for the Army, Navy, Air Force, Marines and Coast Guard, honoring everyone who served. (Sources differ on four or five pillars.)'); }
  // restrooms (OSM): small block buildings between Wilshire and California, at Idaho, and at the north end
  for (const t of [XST.wilshire - 123, XST.washington - 188, northT(12) + 40]){ const s = parkS(t, 21, 3.4); if (isNaN(s)) continue; hut(s, t, 4.5, 7, 2.8, 0xd8cdb8, 0x6b5a48, 'RESTROOMS'); spot(s + 3.2, t, 2.2, '🚻 Restrooms', '🚻 Restrooms', 'Wash your hands! There are restrooms like these up and down the park'); }
  // the chess tables (OSM "Chess Park @ Palisades Park", by 620 Ocean): stone tables with a board inlaid, stools round them
  { const tc = XST.montana - 177, sc = parkS(tc, 16, 4), board = canvasTex(128, 128, (x, w, h) => { for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++){ x.fillStyle = (i + j) % 2 ? '#2b2b2b' : '#e8e2d4'; x.fillRect(i*16, j*16, 16, 16); } }, false);
    for (let k = 0; k < 4; k++){ const s = sc + (k % 2)*3.4, t = tc + Math.floor(k/2)*3.4; add(new THREE.CylinderGeometry(.18, .25, .7, 8), 0x9a948a, s, t, .35); add(new THREE.BoxGeometry(.9, .08, .9), 0xb5ada0, s, t, .74);
      const b = new THREE.Mesh(new THREE.PlaneGeometry(.66, .66), new THREE.MeshBasicMaterial({ map: board })); b.rotation.x = -Math.PI/2; b.position.set(...P3(s, t, landH(s, t) + .785)); grp.add(b);
      for (const ds of [-.9, .9]){ add(new THREE.CylinderGeometry(.2, .22, .45, 10), 0x9a948a, s + ds, t, .22); addSeatST(s + ds, t, landH(s, t) + .46, -ds, 0, 0, 0, 0); } addSolid(s, t, .5); }
    spot(sc + 1.7, tc + 1.7, 3.4, '♟️ The chess tables', '♟️ Chess in the park', 'Sit down at a stone table: the board is built right in. Players meet here to play in the sea breeze'); }
  // Gestation III (Baile Oakes): a wooden sphere-like sculpture at the end of Palisades Ave, lined up with the winter-solstice sunset (its look is a guess from descriptions)
  { const t = XST.palisades - 4, f = fenceS(t, 1), s = isNaN(f) ? parkCurb(t) - 26 : f + 4, wood = std(0x8a6340, .8);
    add(new THREE.CylinderGeometry(.6, .7, .6, 12), 0x9a948a, s, t, .3); for (let k = 0; k < 7; k++){ const r = new THREE.Mesh(new THREE.TorusGeometry(1.1, .09, 6, 28), wood); r.position.set(...P3(s, t, landH(s, t) + 1.75)); r.rotation.set(Math.PI/2, k/7*Math.PI, 0); grp.add(r); }
    addSolid(s, t, 1.1); spot(s + 1.8, t, 2.4, '🌅 Gestation III', '🌅 Gestation III', 'A wooden sculpture by Baile Oakes, lined up with where the sun sets on the shortest day of the year'); }
  // the totem pole at Ocean and San Vicente (given to the city in 1926; carved about 1925, said to be Tlingit work from Alaska): a wolf at the bottom
  //   (runners tap its nose for luck), a bear, a fish and a raven on top, about 5.5 m tall. (Its paint colors aren't documented: classic black, red and blue-green on cedar is a guess.)
  { const t = northT(9) + 6, s = parkS(t, 5, 2), cedar = 0x8a5a3a, tex = canvasTex(256, 1024, (x, w, h) => { x.fillStyle = '#8a5a3a'; x.fillRect(0, 0, w, h);
      for (let y = 0; y < h; y += 6){ x.fillStyle = `rgba(60,35,20,${.08 + Math.random()*.08})`; x.fillRect(0, y, w, 2); }
      const face = (y, h2, brow, mouth) => { x.fillStyle = '#1d1d1f'; for (const cx of [w*.3, w*.7]){ x.beginPath(); x.ellipse(cx, y + h2*.32, w*.13, h2*.09, 0, 0, TAU); x.fill(); x.fillStyle = '#e9e1cf'; x.beginPath(); x.ellipse(cx, y + h2*.32, w*.06, h2*.045, 0, 0, TAU); x.fill(); x.fillStyle = '#1d1d1f'; }
        x.fillStyle = brow; x.fillRect(w*.12, y + h2*.18, w*.76, h2*.05); x.fillStyle = mouth; x.beginPath(); x.ellipse(w/2, y + h2*.75, w*.3, h2*.08, 0, 0, Math.PI); x.fill(); x.fillStyle = '#e9e1cf'; for (let k = 0; k < 6; k++) x.fillRect(w*.24 + k*w*.09, y + h2*.75, w*.05, h2*.04); };
      face(h*.72, h*.28, '#1d1d1f', '#b0302a'); face(h*.44, h*.28, '#2e7d74', '#b0302a'); x.fillStyle = '#2e7d74'; x.beginPath(); x.ellipse(w/2, h*.34, w*.42, h*.07, 0, 0, TAU); x.fill(); x.fillStyle = '#1d1d1f'; x.beginPath(); x.arc(w*.25, h*.33, 10, 0, TAU); x.fill(); x.strokeStyle = '#b0302a'; x.lineWidth = 6; for (let k = 0; k < 4; k++){ x.beginPath(); x.moveTo(w*.45 + k*20, h*.3); x.lineTo(w*.45 + k*20, h*.38); x.stroke(); }
      face(h*.04, h*.22, '#1d1d1f', '#1d1d1f'); }, false);
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(.3, .36, 5.2, 14), new THREE.MeshStandardMaterial({ map: tex, roughness: .85 })); pole.position.set(...P3(s, t, landH(s, t) + 2.6)); pole.rotation.y = Math.PI; grp.add(pole);
    add(new THREE.BoxGeometry(.24, .2, .32), 0x1d1d1f, s + .4, t, 1.05); add(new THREE.SphereGeometry(.07, 8, 6), 0x2b2b2b, s + .53, t, 1.1, 0, 0, 0, std(0x3a3a3a, .2, .6));   // the wolf's snout, its nose rubbed shiny
    add(new THREE.BoxGeometry(.3, .16, .26), 0x1d1d1f, s + .42, t, 2.45);   // the bear's snout
    add(new THREE.ConeGeometry(.1, .6, 6), 0x1d1d1f, s + .5, t, 4.85, 0, 0, -Math.PI/2); for (const sd of [-1, 1]) add(new THREE.BoxGeometry(.5, .9, .08), 0x1d1d1f, s - .05, t + sd*.55, 4.6, sd*.5, 0, 0);   // the raven's beak and wings on top
    add(new THREE.CylinderGeometry(.6, .7, .3, 12), 0x9a948a, s, t, .15); sign('TOTEM POLE · 1926', s + .75, t, .6, 1.4, '#5d4030', '#f4e8d0'); addSolid(s, t, .5);
    PALI_SPOTS.push({ s: s + .9, t, r: 1.9, label: '🐺 Tap the wolf\'s nose', go: () => { initAudio(); [523, 659, 784].forEach((f, i) => sfx(f, .1, 'triangle', .04, i*.08)); _api.pulseHearts(); banner('🐺 Boop! Good luck!', "Runners tap the wolf's nose on their way past. The pole has a wolf, a bear, a fish and a raven on top. It came to Santa Monica in 1926"); } }); }
  g.add(grp); mergeStatic(grp); }

export function buildCivicSouth(g, P3){ const grp = new THREE.Group(), M = {}, mat = (hex, r = .8, m = 0) => M[hex + ':' + r + ':' + m] || (M[hex + ':' + r + ':' + m] = std(hex, r, m));
  let G = 0;
  const bx = (s0, s1, t0, t1, y0, y1, hex, m) => { const me = new THREE.Mesh(new THREE.BoxGeometry(Math.abs(s1 - s0), y1 - y0, Math.abs(t1 - t0)), m || mat(hex)); me.position.set(...P3((s0 + s1)/2, (t0 + t1)/2, G + (y0 + y1)/2)); grp.add(me); return me; };
  const at = (geo, hex, s, t, y) => { const me = new THREE.Mesh(geo, mat(hex)); me.position.set(...P3(s, t, G + y)); grp.add(me); return me; };
  const sign = (s, t, y, w, h, text, bg, fg, size, ry = 0) => { const sg = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: labelTex(text, bg, fg, 1024, Math.round(1024*h/w), size), transparent: !bg })); sg.position.set(...P3(s, t, G + y)); sg.rotation.y = ry; grp.add(sg); return sg; };
  const plane = (s, t, y, w, h, tex, ry) => { const p = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: tex, roughness: .8 })); p.position.set(...P3(s, t, G + y)); p.rotation.y = ry; grp.add(p); return p; };
  const WH = 0xf6f5f0, OW = -Math.PI/2;
  // ---- Chez Jay: the long wall faces its lot to the south (t 187.6), the end faces Ocean Ave (s 420.6) ----
  { const s0 = 420.6, s1 = 454.6, t0 = 179.4, T = 187.6, H = 4.4, SL = 0x4f6478; G = landH(436, T) - .1;
    bx(s0, s1, t0, T, 0, H, WH); bx(s0 - .5, s1, t0 - .4, T + .6, H, H + .22, WH);   // the white stucco box, the thin roof edge
    bx(s0 + 2.5, s1 - 9, T, T + .1, 0, 2.5, SL); for (let y = .3; y < 2.5; y += .3) bx(s0 + 2.5, s1 - 9, T + .1, T + .13, y, y + .04, 0x3e5062);   // slate-blue siding
    { const mt = canvasTex(512, 64, (x, w, h) => { const gr = x.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#2b6c9a'); gr.addColorStop(1, '#5fb0c8'); x.fillStyle = gr; x.fillRect(0, 0, w, h); const R = mulberry(1959);
        for (let i = 0; i < 26; i++){ x.strokeStyle = '#2f8a5a'; x.lineWidth = 3; const a = R()*w; x.beginPath(); x.moveTo(a, h); x.quadraticCurveTo(a + 8, h*.5, a - 4, h*.2); x.stroke(); }
        for (let i = 0; i < 22; i++){ x.fillStyle = ['#ffffff', '#f08a4a', '#d9e8ee', '#e9c23a'][i % 4]; const a = R()*w, b = 10 + R()*(h - 24); x.beginPath(); x.ellipse(a, b, 9, 4, 0, 0, TAU); x.fill(); x.beginPath(); x.moveTo(a - 8, b); x.lineTo(a - 14, b - 4); x.lineTo(a - 14, b + 4); x.fill(); }
        x.fillStyle = '#c98a5a'; x.fillRect(w*.8, h*.75, w*.2, h*.25); x.fillStyle = '#b8453a'; for (let i = w*.8; i < w; i += 8) x.fillRect(i, h*.75, 3, h*.25); }, false);
      plane((s0 + s1 - 9)/2 + 1, T + .14, 3.35, s1 - s0 - 12, 1.7, mt, 0); }   // the underwater mural
    bx(s1 - 14, s1 - 13, T + .02, T + .14, 3, 3.6, 0x2b3a44); bx(s1 - 10.5, s1 - 9.5, T + .02, T + .14, 3, 3.6, 0x2b3a44);   // the two little windows high on the wall
    { const d = at(new THREE.CylinderGeometry(.55, .55, .08, 18), 0x2f7fb0, s0 + 16, T + .16, 2.3); d.rotation.x = Math.PI/2; }   // the round dolphin plaque
    { const cl = at(new THREE.SphereGeometry(1.6, 18, 8, 0, TAU, 0, Math.PI/2), 0xcfd4d8, s0 + 12, T + 1.6, 0); cl.scale.set(1, .75, .9); cl.material = std(0xd9dde0, .3, .6); }   // the giant silver clam shell
    bx(s0, s0 + 8, T + .2, T + 1.2, 0, .55, 0x2f9aa8); bx(s0 + 17, s1 - 9, T + .2, T + 1, 0, .45, 0x2f9aa8);   // teal planters
    sign((s0 + s1)/2 - 2, (t0 + T)/2, H + 1.2, 13, 1.6, 'CHEZ JAY', null, '#f4a0a8', 150, 0); sign((s0 + s1)/2 - 2, (t0 + T)/2 - .02, H + 1.2, 13, 1.6, 'CHEZ JAY', null, '#f4a0a8', 150, Math.PI);   // the pink letters on the roof
    { const bs = s0 - .8, bt = T + .4; bx(bs - .2, bs + .2, bt - .5, bt + .5, 2.8, 7.6, 0x6fb6e0); bx(bs - .06, bs + .06, bt - .06, bt + .06, 0, 2.8, 0x8a9aa6); const L = ['CHEZ', 'J', 'A', 'Y']; for (let k = 0; k < 4; k++){ sign(bs - .22, bt, 7.0 - k*1.15, .95, .9, L[k], '#6fb6e0', '#ffffff', k ? 380 : 190, OW); sign(bs + .22, bt, 7.0 - k*1.15, .95, .9, L[k], '#6fb6e0', '#ffffff', k ? 380 : 190, -OW); } }   // the blade sign at the corner
    bx(s0 - .12, s0, t0 + 2, t0 + 3.4, 0, 2.3, 0x4a2e1e); sign(s0 - .14, t0 + 5.5, 3.2, 3.2, .7, 'SEAFOOD · STEAKS', '#f6f5f0', '#e8508a', 110, OW); }   // the door and the pink neon on the Ocean end
  // ---- the Civic Auditorium: its front faces Main St (s 566.6, looks toward smaller s) ----
  { const S = 566.6, s1 = 614.4, t0 = 510.2, t1 = 580.4, H = 15.5; G = landH(S, (t0 + t1)/2) - .2;
    bx(S, s1, t0, t1, 0, H, WH); bx(584, 614.2, 525, 566, H, 24.2, WH);   // the box, the fly tower
    bx(563.4, 630.4, 498.2, t0, 0, 6, WH); bx(563.4, 615, t1, 589.6, 0, 6, WH); bx(s1, 638.2, 532.6, 564.8, 0, 7, WH);   // the low wings round it
    const gt = canvasTex(128, 64, (x, w, h) => { x.fillStyle = '#2a2e33'; x.fillRect(0, 0, w, h); x.fillStyle = '#f2f2ee'; for (let r = 0; r < 4; r++){ const y = r*16, off = r % 2 ? 16 : 0; x.fillRect(0, y, w, 4); for (let c = -1; c < 5; c++) x.fillRect(c*32 + off, y, 4, 16); } });   // the concrete grille in a brick-bond pattern
    const gm = (n, m2) => { const t2 = gt.clone(); t2.needsUpdate = true; t2.repeat.set(n, m2); return t2; };
    plane(S - .06, (t0 + t1)/2, 4.6 + (H - 4.6)/2, t1 - t0, H - 4.6, gm(22, 7), OW); plane((S + s1)/2, t0 - .06, 4.6 + (H - 4.6)/2, s1 - S, H - 4.6, gm(15, 7), Math.PI); plane((S + s1)/2, t1 + .06, 4.6 + (H - 4.6)/2, s1 - S, H - 4.6, gm(15, 7), 0);
    bx(S - .1, S, t0 + 1, t1 - 1, .2, 3.6, 0x2c3a46); bx(S - 8, S, t0 - 6, t1 + 6, 4, 4.35, WH); for (let t = t0 - 5; t < t1 + 6; t += 6.5) bx(S - 7.6, S - 7.3, t, t + .3, 0, 4, WH);   // the glass doors under the long thin canopy
    for (let k = 0; k < 6; k++){ const t = t0 + 3 + k*(t1 - t0 - 6)/5, ms = S - 12; at(new THREE.CylinderGeometry(.12, .3, 26, 8), WH, ms, t, 13); for (let j = 0; j < 4; j++){ const l = new THREE.Mesh(new THREE.SphereGeometry(.18, 6, 4), new THREE.MeshBasicMaterial({ color: 0xfff4d8 })); l.position.set(...P3(ms + (j % 2 ? .3 : -.3), t + (j < 2 ? .3 : -.3), G + 24 + (j % 3)*.5)); grp.add(l); } }   // the tall thin masts
    { const ss = S - 16, st = t0 - 8; bx(ss - .3, ss + .3, st - 2, st + 2, 0, 2.2, WH); sign(ss - .32, st, 1.3, 3.8, 1.2, 'Santa Monica CIVIC AUDITORIUM', '#ffffff', '#1d4fa0', 70, OW); } }
  // ---- the Santa Monica Courthouse (1725 Main St; Commons Sept 2022 and Sept 2023): two floors of white concrete with thin pilasters every bay,
  //      the three-story glass stair tower at the entry with its pale blue-grey barrel canopy, 1725 SANTA MONICA COURTHOUSE, the white planter
  //      wall with the court's name, stout fan palms. (Which face is the front is read from the footprint: the entry court opens to Main St) ----
  { const S = 630.4, H = 9.4; G = landH(S, 330) - .2;
    for (const [a, b] of [[278.2, 303.4], [359.6, 384.8]]) for (let t = a + .3; t < b; t += 3.3){ bx(S - .35, S, t, t + .3, 0, H, 0xfafaf6); if (t + 3.3 < b) for (const y of [1.3, 5.2]) bx(S - .06, S, t + .8, t + 2.8, y, y + 2.1, 0x2c3a46); }   // the thin pilasters on the wings' Main St ends
    { const es = 643.6, tc = 328; const gm = std(0x7f97a8, .1, .5); bx(es - 1.2, es, tc - 4, tc + 4, 0, 12.4, null, gm); for (let y = 0; y < 12.4; y += 1.55) bx(es - 1.25, es - 1.2, tc - 4, tc + 4, y, y + .06, 0xd8dcdf); for (let t = tc - 4; t <= tc + 4.1; t += 1.6) bx(es - 1.25, es - 1.2, t - .03, t + .03, 0, 12.4, 0xd8dcdf);   // the glass stair tower
      const cv = at(new THREE.CylinderGeometry(2.2, 2.2, 7, 18, 1, true, 0, Math.PI), 0xa9bccb, es - 4.7, tc, 3.4); cv.rotation.z = Math.PI/2; cv.material = std(0xa9bccb, .4, .5); cv.material.side = THREE.DoubleSide;   // the barrel canopy
      for (const d of [-2, 2]) for (const s of [es - 8, es - 4.6]) at(new THREE.CylinderGeometry(.06, .06, 3.4, 6), 0xf2f2ee, s, tc + d, 1.7);
      sign(es - 1.3, tc + 6, 2.6, 3, 1.2, '1725  SANTA MONICA COURTHOUSE', '#f3f2ee', '#5a5a58', 60, OW);
      bx(S - 8, S - 7.2, tc + 8, tc + 22, 0, 1.4, 0xf0efea); sign(S - 8.05, tc + 15, .8, 12, 1.1, 'SANTA MONICA COURTHOUSE', null, '#8a8a86', 70, OW); }   // the planter wall with the court's name
    for (const [T, sg, a, b] of [[303.4, 1, 647, 692], [359.6, -1, 648, 709]]) for (let q = a + .5; q < b - 3; q += 3.3){ bx(q, q + .3, T, T + sg*.35, 0, H, 0xfafaf6); for (const y of [1.3, 5.2]) bx(q + .8, q + 2.8, T, T + sg*.06, y, y + 2.1, 0x2c3a46); }   // (and round the entry court)
    for (const [s, t] of [[S - 3, 300], [S - 4, 307], [S - 3, 352], [S - 5, 360], [S - 9, 318]]){ const p = palm(5.5); p.scale.set(1.6, 1, 1.6); p.position.set(...P3(s, t, landH(s, t))); grp.add(p); } }   // stout fan palms
  // ---- the old Sears (302 Colorado Ave, 1947, a landmark; offices called Mark 302 since its rebuild; Commons photos 2017 and 2025): the tall
  //      windowless middle in light grey panels on a grid of thin ribs under a teal cornice of stacked stripes, the SEARS letters still high on
  //      the freeway side, lower wings in grey horizontal ribbed siding with thin teal copings, glass boxes on the roof corners, palms by the
  //      Main St bridge. (Only the freeway side was in the photos: the Colorado side is drawn the same and is a guess) ----
  { const s0 = 635.8, s1 = 717.6, t0 = 12.4, t1 = 64.4, a = 655, b = 698, H = 15.1, HW = 11, GR = 0xd9dcdc, TE = 0x3f8a80; G = landH((s0 + s1)/2, t1) - .2;
    bx(a, b, t0, t1, 0, H, GR); bx(s0, a, t0 + 1, t1 - 1, 0, HW, 0xb9bdbf); bx(b, s1, t0 + 1, t1 - 1, 0, HW, 0xb9bdbf);
    for (const T of [t0, t1]){ const sg = T > 30 ? 1 : -1; for (let s = a; s <= b + .01; s += (b - a)/11) bx(s - .1, s + .1, T, T + sg*.12, 0, H - 1.2, 0xc4c8c9); for (let k = 1; k < 5; k++) bx(a, b, T, T + sg*.1, k*(H - 1.2)/5 - .05, k*(H - 1.2)/5 + .05, 0xc4c8c9);   // the grid of thin ribs
      for (let k = 0; k < 4; k++) bx(a - .1, b + .1, T, T + sg*(.15 + k*.08), H - 1.2 + k*.3, H - 1 + k*.3, k % 2 ? 0x5fa89c : TE);   // the teal cornice of stacked stripes
      for (const [p, q] of [[s0, a], [b, s1]]){ const T2 = T - sg; for (let y = .3; y < HW - .3; y += .35) bx(p, q, T2, T2 + sg*.06, y, y + .06, 0xa3a8aa); bx(p, q, T2, T2 + sg*.2, HW - .3, HW, TE); } }   // the wings' ribbed siding, teal copings
    { const L = 'SEARS'; for (let k = 0; k < 5; k++){ const c = (a + b)/2 + (k - 2)*3.2; const sg = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 2.8), new THREE.MeshBasicMaterial({ map: labelTex(L[k], null, '#3f7f76', 256, 300, 260), transparent: true })); sg.position.set(...P3(c, t1 + .2, G + H - 3.4)); grp.add(sg); } }   // SEARS, still up on the freeway side
    const gm = std(0x9fc6cc, .1, .3); gm.transparent = true; gm.opacity = .6; for (const s of [a + 1, b - 5]) for (const t of [t0 + 1, t1 - 5]) bx(s, s + 4, t, t + 4, H, H + 3, null, gm);   // glass boxes on the roof corners
    for (const s of [s0 - 4, s0 - 9, s0 - 14]){ const p = palm(16); p.position.set(...P3(s, t1 + 3, landH(s, t1 + 3))); grp.add(p); } }
  // ---- the Public Safety Facility (333 Olympic Dr, police headquarters, ~2002; ROMA's photos ~2003-05): about four floors and a penthouse of
  //      buff stone panels, grey metal boxes standing out with vertical louvers, glass bands behind stacked horizontal sunshade louvers, a
  //      steel trellis at the 2nd floor, the flat entry canopy, and the dark granite water wall pouring into a planted pool by the striped
  //      stairs, with date palms. (Which corner the entry plaza is on and how the boxes sit are guesses) ----
  { const S = 714.8, T = 228, H = 19; G = landH(S, 200) - .2;
    for (let y = 1.5; y < H; y += 1.5) bx(S - .03, S, 162, 228, y, y + .03, 0xc4b89e);   // the stone panel joints
    for (const [a, b] of [[170, 186], [198, 214]]){ bx(S - .1, S, a, b, 4.5, 15.5, 0x34414c); for (let y = 4.8; y < 15.5; y += .55) bx(S - .5, S - .1, a, b, y, y + .08, 0x8a9096); }   // glass bands behind horizontal louvers
    bx(S - 2.4, S, 186.5, 197.5, 8, 17.5, 0x8d949a); for (let t = 187; t < 197.5; t += .6) bx(S - 2.5, S - 2.4, t, t + .1, 8.5, 17, 0x6f767c); bx(S - 2.5, S - 2.4, 188, 196, 11, 14.5, 0x34414c);   // the grey metal box with vertical louvers
    bx(S - 4, S, 214.5, 227.5, 7.4, 7.6, 0x9aa0a4); for (let t = 215; t < 227.5; t += 1.2) bx(S - 4, S, t, t + .1, 7.6, 7.75, 0x7a8086);   // the steel trellis at the 2nd floor
    bx(S + 6, S + 22, 175, 215, H, H + 3, 0xd9cdb4);   // the penthouse
    bx(726, 740.6, 228, 228.1, 4.5, 15.5, 0x34414c); for (let y = 4.8; y < 15.5; y += .55) bx(726, 740.6, 228.1, 228.5, y, y + .08, 0x8a9096); bx(742, 757, 226.8, 226.9, 4.5, 15.5, 0x34414c); for (let y = 4.8; y < 15.5; y += .55) bx(742, 757, 226.9, 227.3, y, y + .08, 0x8a9096);   // (and on the Olympic side)
    bx(760.8, 760.9, 195, 211, 4.5, 15.5, 0x34414c); for (let y = 4.8; y < 15.5; y += .55) bx(760.9, 761.3, 195, 211, y, y + .08, 0x8a9096); for (let y = 1.5; y < H; y += 1.5) bx(719, 740.8, 228, 228.03, y, y + .03, 0xc4b89e);
    bx(S - 3.4, S, 205, 212, 3.3, 3.5, 0xb9bfc4); bx(S - .08, S, 206, 211, 0, 3.2, 0x2c3a46);   // the flat entry canopy and doors
    { const ws = S - 9, wt = 220; bx(ws - .5, ws + .5, wt - 5, wt + 5, 0, 3.4, 0x2a2c2e); const fm = std(0xbfe0ea, .05, .2); fm.transparent = true; fm.opacity = .55; bx(ws - .65, ws - .5, wt - 4.8, wt + 4.8, .3, 3.3, null, fm); bx(ws - 4.5, ws - .5, wt - 5, wt + 5, 0, .35, 0x9aa8ae); bx(ws - 4.4, ws - .6, wt - 4.9, wt + 4.9, .2, .38, 0x3f7f9a);   // the dark granite water wall and its pool
      for (let k = 0; k < 6; k++) bx(ws - 9 + k*.45, ws - 8.5 + k*.45, wt + 5.5, wt + 10, 0, .2 + k*.2, k % 2 ? 0x8f949a : 0xc9ccd0); }   // the striped stairs
    for (const t of [166, 176, 186, 196, 226]){ const p = palm(9); p.position.set(...P3(S - 6, t, landH(S - 6, t))); grp.add(p); } }
  // ---- the Civic Center Parking Structure (333 Civic Center Dr, Moore Ruble Yudell, 2007; Bendheim's and Architect Magazine's photos): open
  //      decks behind vertical strips of colored glass hung from grey steel rails on outriggers, spaced unevenly and mixed at random, blue, lime,
  //      aqua and mint on the long side, orange-red, teal, pale grey and yellow-green round the others; solar canopies over the top deck and the
  //      neon PARKING blade sign at the corner. (Which side gets which mix and the strip spacing are read from two photos) ----
  { const s0 = 722.2, s1 = 763.2, t0 = 282, t1 = 385.6, H = 21.3; G = landH((s0 + s1)/2, (t0 + t1)/2) - .3; const R = mulberry(2007);
    bx(s0 + 1.2, s1 - 1.2, t0 + 1.2, t1 - 1.2, 0, H, 0x2a2d31); for (let k = 0; k < 7; k++){ const y = k === 0 ? 0 : 2.6 + (k - 1)*3.1 + 2.95; bx(s0, s1, t0, t1, y - .55, y, 0xeeede8); }   // open decks: white slab edges over dark parking floors
    for (let t = t0; t <= t1; t += 8.6) for (const s of [s0 + .3, s1 - .7]) bx(s, s + .4, t - .2, Math.min(t1, t + .2), 0, H, 0xeeede8); for (let s = s0; s <= s1; s += 8.2) for (const t of [t0 + .3, t1 - .7]) bx(Math.min(s1 - .4, s), Math.min(s1, s + .4), t, t + .4, 0, H, 0xeeede8);
    for (const [a, b, c, d] of [[s0, s0 + .3, t0, t1], [s1 - .3, s1, t0, t1], [s0, s1, t0, t0 + .3], [s0, s1, t1 - .3, t1]]) bx(a, b, c, d, 0, 2.6, 0xd9c6a0);   // the beige ribbed ground floor
    const CA = [0x2f7fd8, 0xa9d23a, 0x3cc8c8, 0xbfe8e0], CB = [0xe0542e, 0x2aa198, 0xd8e4e4, 0xb8d44a, 0x9fd8dc], gl = {}; const gmat = hex => gl[hex] || (gl[hex] = (() => { const m = std(hex, .15, .1); m.transparent = true; m.opacity = .82; return m; })());
    const face = (a, b, along, out, cols, dense) => { for (let k = 0; k < 6; k++){ const y = 3 + k*3.1; along(a, b, out + .35, out + .45, y + 2.75, y + 2.9, 0x6a7076); for (let u = a + .3; u < b - .5; u += (dense ? .62 : .9) + R()*(dense ? .25 : .6)){ if (R() < (dense ? .12 : .3)) continue; along(u, u + .45, out, out + .04, y, y + 2.7, null, gmat(cols[Math.floor(R()*cols.length)])); } } };
    face(t0, t1, (a, b, o0, o1, y0, y1, hex, m) => bx(s0 - o1, s0 - o0, a, b, y0, y1, hex, m), .9, CA, true);   // the long side toward Main St
    face(t0, t1, (a, b, o0, o1, y0, y1, hex, m) => bx(s1 + o0, s1 + o1, a, b, y0, y1, hex, m), .9, CB, false);
    face(s0, s1, (a, b, o0, o1, y0, y1, hex, m) => bx(a, b, t0 - o1, t0 - o0, y0, y1, hex, m), .9, CB, false); face(s0, s1, (a, b, o0, o1, y0, y1, hex, m) => bx(a, b, t1 + o0, t1 + o1, y0, y1, hex, m), .9, CB, false);
    for (let t = t0 + 4; t < t1 - 10; t += 21){ const c = bx(s0 + 3, s1 - 3, t, t + 16, H + 3, H + 3.25, 0x1f3550); c.rotation.z = .12; for (const s of [s0 + 5, s1 - 5]) for (const tt of [t + 2, t + 14]) bx(s - .12, s + .12, tt - .12, tt + .12, H, H + 3, 0x8a9096); }   // the solar canopies over the top deck
    { const bs = s0 - 2.2, bt = t0 - 1.5; bx(bs - .25, bs + .25, bt - .5, bt + .5, 3, 13, 0x1d2a44); for (let k = 0; k < 7; k++){ const l = new THREE.Mesh(new THREE.PlaneGeometry(.8, .9), new THREE.MeshBasicMaterial({ map: labelTex('PARKING'[k], '#1d2a44', '#9fd0ff', 256, 288, 220) })); l.position.set(...P3(bs - .27, bt, G + 12.2 - k*1.3)); l.rotation.y = OW; grp.add(l); } } }   // the neon PARKING blade sign
  g.add(grp); mergeStatic(grp); }

export function buildBelmar(g, P3){ const grp = new THREE.Group(), M = {}, mat = (hex, r = .8, m = 0) => M[hex + ':' + r + ':' + m] || (M[hex + ':' + r + ':' + m] = std(hex, r, m));
  const S0 = 667, S1 = 746, T0 = 487, T1 = 611, F = 1.2;   // the turf, and the fence 1.2 m outside it
  const flat = (s0, t0, s1, t1, m, lift, alongT) => { const P = [[s0, t0], [s1, t0], [s1, t1], [s0, t1]], v = [], uv = alongT ? [0, 0, 1, 0, 1, 1, 0, 1] : [0, 0, 0, 1, 1, 1, 1, 0];
    for (const [s, t] of P) v.push(...P3(s, t, landH(s, t) + lift)); const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); geo.setIndex([0, 1, 2, 0, 2, 3]); geo.computeVertexNormals(); grp.add(new THREE.Mesh(geo, m)); };
  const bx = (a, b, c, d, y0, y1, m) => { const me = new THREE.Mesh(new THREE.BoxGeometry(Math.abs(b - a), y1 - y0, Math.abs(d - c)), typeof m === 'number' ? mat(m) : m); me.position.set(...P3((a + b)/2, (c + d)/2, (y0 + y1)/2)); grp.add(me); return me; };
  const ground = (m, off) => Object.assign(m, { side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: off, polygonOffsetUnits: off });
  const gh = (s, t) => landH(s, t);
  // the turf: mown stripes, white soccer lines, yellow lines for two small-sided fields across it
  const turf = ground(new THREE.MeshStandardMaterial({ roughness: .95, map: canvasTex(316, 496, (x, w, h) => { const k = 4;
    for (let i = 0; i < 14; i++){ x.fillStyle = i % 2 ? '#3f8a3a' : '#469641'; x.fillRect(0, i*h/14, w, h/14); }
    x.lineWidth = 2; x.strokeStyle = '#f4f4f0'; const m = 4*k; x.strokeRect(m, m, w - 2*m, h - 2*m); x.beginPath(); x.moveTo(m, h/2); x.lineTo(w - m, h/2); x.stroke();
    x.beginPath(); x.arc(w/2, h/2, 9.15*k, 0, TAU); x.stroke(); for (const e of [0, 1]){ const y = e ? h - m : m, d = e ? -1 : 1; x.strokeRect(w/2 - 20*k, e ? y - 16.5*k : y, 40*k, 16.5*k); x.strokeRect(w/2 - 9*k, e ? y - 5.5*k : y, 18*k, 5.5*k);
      x.beginPath(); x.arc(w/2, y + d*11*k, 9.15*k, e ? Math.PI + .93 : .93, e ? TAU - .93 : Math.PI - .93); x.stroke(); }
    x.strokeStyle = '#e8c53a'; for (const f of [1, 2]){ x.beginPath(); x.moveTo(m, h*f/3); x.lineTo(w - m, h*f/3); x.stroke(); }
    for (let i = 0; i < 3; i++){ const c = (i + .5)*h/3; for (const e of [0, 1]){ const xb = e ? w - m - 12*k : m; x.strokeRect(xb, c - 9*k, 12*k, 18*k); } } }, false) }), -3);
  flat(S0, T0, S1, T1, turf, .07, true);
  // the path round the outside (and the sidewalk-wide apron at the gates)
  const conc = ground(std(0xcfccc4, .9), -2);
  for (const [a, b, c, d] of [[S0 - F - 3.4, S0 - F - .4, T0 - F - 3.4, T1 + F + 3.4], [S1 + F + .4, S1 + F + 3.4, T0 - F - 3.4, T1 + F + 3.4], [S0 - F - .4, S1 + F + .4, T0 - F - 3.4, T0 - F - .4], [S0 - F - .4, S1 + F + .4, T1 + F + .4, T1 + F + 3.4]]) flat(a, c, b, d, conc, .05, true);
  // the fence: chain link 2.6 m tall, gates on 4th St (mid-block) and at the north-east corner
  const chain = new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, transparent: true, alphaTest: .25, metalness: .5, roughness: .5, map: canvasTex(64, 64, (x, w, h) => { x.clearRect(0, 0, w, h); x.strokeStyle = 'rgba(70,74,76,1)'; x.lineWidth = 3; for (let k = -1; k < 3; k++){ x.beginPath(); x.moveTo(k*w/2, 0); x.lineTo(k*w/2 + w/2, h); x.moveTo(k*w/2 + w/2, 0); x.lineTo(k*w/2, h); x.stroke(); } }) });
  const post = std(0x8d9295, .5, .5);
  const fenceRun = (a, b, c, d, H, m) => { const L = Math.hypot(c - a, d - b); if (L < .2) return; const y0 = gh(a, b) + .05, y1 = gh(c, d) + .05, A = P3(a, b, y0), B = P3(c, d, y1), geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute([...A, ...B, B[0], y1 + H, B[2], A[0], y0 + H, A[2]], 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, L/.6, 0, L/.6, H/.6, 0, H/.6], 2)); geo.setIndex([0, 1, 2, 0, 2, 3]); geo.computeVertexNormals(); grp.add(new THREE.Mesh(geo, m));
    for (let u = 0; u <= L + .01; u += L/Math.ceil(L/3)){ const s = a + (c - a)*u/L, t = b + (d - b)*u/L; bx(s - .04, s + .04, t - .04, t + .04, gh(s, t), gh(s, t) + H + .05, post); }
    for (let u = .6; u < L; u += 1.2) addSolid(a + (c - a)*u/L, b + (d - b)*u/L, .45); };
  const fs0 = S0 - F, fs1 = S1 + F, ft0 = T0 - F, ft1 = T1 + F, gT = 604, gS = 738, gW = 500, GW = 2.2;
  fenceRun(fs0, ft0, gS - GW, ft0, 2.6, chain); fenceRun(gS + GW, ft0, fs1, ft0, 2.6, chain); fenceRun(fs1, ft0, fs1, gT - GW, 2.6, chain); fenceRun(fs1, gT + GW, fs1, ft1, 2.6, chain);
  fenceRun(fs0, ft1, fs1, ft1, 2.6, chain); fenceRun(fs0, ft0, fs0, gW - GW, 2.6, chain); fenceRun(fs0, gW + GW, fs0, ft1, 2.6, chain);
  // the ball-stop netting at both ends: tall gray poles, a dark net
  const net = new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, transparent: true, alphaTest: .2, roughness: .8, map: canvasTex(32, 32, (x, w, h) => { x.clearRect(0, 0, w, h); x.strokeStyle = 'rgba(40,42,44,1)'; x.lineWidth = 2; x.strokeRect(0, 0, w, h); }) });
  for (const t of [ft0 - .3, ft1 + .3]){ const a = S0 + 4, b = S1 - 4, H = 11; for (let s = a; s <= b + .01; s += (b - a)/6){ bx(s - .14, s + .14, t - .14, t + .14, gh(s, t), gh(s, t) + H, post); addSolid(s, t, .3); }
    const y0 = gh(a, t) + 2.6, A = P3(a, t, y0), B = P3(b, t, y0), geo = new THREE.BufferGeometry(), L = b - a, Hn = H - 2.6;
    geo.setAttribute('position', new THREE.Float32BufferAttribute([...A, ...B, B[0], y0 + Hn, B[2], A[0], y0 + Hn, A[2]], 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, L/.25, 0, L/.25, Hn/.25, 0, Hn/.25], 2)); geo.setIndex([0, 1, 2, 0, 2, 3]); geo.computeVertexNormals(); grp.add(new THREE.Mesh(geo, net)); }
  // goals: a full-size one at each end, two small ones on the side lines
  const white = std(0xf4f4f0, .5);
  const goal = (sm, t, d, W, Hh) => { const y = gh(sm, t) + .07; for (const s of [sm - W/2, sm + W/2]){ bx(s - .06, s + .06, t - .06, t + .06, y, y + Hh, white); bx(s - .03, s + .03, t, t + d*1.6, y, y + .06, white); }
    bx(sm - W/2 - .06, sm + W/2 + .06, t - .06, t + .06, y + Hh - .12, y + Hh, white); const b = new THREE.Mesh(new THREE.PlaneGeometry(W, Hh), net); b.position.set(...P3(sm, t + d*1.2, y + Hh/2)); grp.add(b); };
  goal((S0 + S1)/2, T0 + 3.2, -1, 7.3, 2.44); goal((S0 + S1)/2, T1 - 3.2, 1, 7.3, 2.44); 
  // tall light poles along both long sides
  for (const s of [fs0 - 1.6, fs1 + 1.6]) for (const t of [T0 + 14, (T0 + T1)/2, T1 - 14]){ const y = gh(s, t); bx(s - .2, s + .2, t - .2, t + .2, y, y + 18, post); bx(s - .9, s + .9, t - .5, t + .5, y + 17.6, y + 18.4, 0x55595c); addSolid(s, t, .35); }
  // the restroom between the field and 4th St: red with white trim
  { const a = 750.5, b = 757, c = 521, d = 537, y = gh((a + b)/2, (c + d)/2); bx(a, b, c, d, y, y + 3, 0xa8312c); bx(a - .2, b + .2, c - .2, d + .2, y + 3, y + 3.18, 0xf2f0ea);
    for (const t of [c, (c + d)/2, d]) bx(a - .05, b + .05, t - .1, t + .1, y, y + 3, 0xf2f0ea); for (const t of [c + 3, c + 6.5, d - 6.5, d - 3]) bx(b, b + .04, t - .55, t + .55, y, y + 2.2, 0xf2f0ea);
    for (let t = c + .6; t < d; t += 1.6) addSolid((a + b)/2, t, 3.3); }
  /* "A Resurrection in Four Stanzas" (April Banks, 2020): a shotgun house drawn in red metal lines as four sculptures in a row (porch, door, house,
     window), 12 ft wide, 12 ft 6 in high, about 28 ft long; quotations cut into the roof of the porch. (The pieces' details are guesses) */
  { const red = std(0xc4262a, .5, .3), sc = 754.2, W = 3.66, H = 3.81, E = 2.7, t0 = 497.5, r = .09, y = gh(sc, t0 + 4) + .02;
    const frame = (t, open) => { for (const k of [-1, 1]) bx(sc + k*W/2 - r, sc + k*W/2 + r, t - r, t + r, y, y + E, red);
      for (const k of [-1, 1]){ const L = Math.hypot(W/2, H - E), m = new THREE.Mesh(new THREE.BoxGeometry(2*r, L, 2*r), red); m.position.set(...P3(sc + k*W/4, t, y + (E + H)/2)); const A = new THREE.Vector3(...P3(sc + k*W/2, t, y + E)), B = new THREE.Vector3(...P3(sc, t, y + H)); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), B.clone().sub(A).normalize()); grp.add(m); }
      if (!open) bx(sc - W/2, sc + W/2, t - r, t + r, y + E - r, y + E + r, red); addSolid(sc - W/2, t, .2); addSolid(sc + W/2, t, .2); };
    frame(t0, true); bx(sc - W/2, sc + W/2, t0, t0 + 2.2, y + E - .05, y + E + .05, new THREE.MeshStandardMaterial({ color: 0xc4262a, roughness: .5, metalness: .3, transparent: true, alphaTest: .4, side: THREE.DoubleSide, map: canvasTex(128, 64, (x, w, h) => { x.fillStyle = '#fff'; x.fillRect(0, 0, w, h); x.globalCompositeOperation = 'destination-out'; for (let i = 0; i < 14; i++) for (let j = 0; j < 6; j++) if ((i + j) % 3) x.fillRect(4 + i*9, 4 + j*10, 6, 5); }, false) }));
    for (const k of [-1, 1]) bx(sc + k*W/2 - r, sc + k*W/2 + r, t0 + 2.2 - r, t0 + 2.2 + r, y, y + E, red);
    frame(t0 + 2.4, false); bx(sc - .5 - r, sc - .5 + r, t0 + 2.4 - r, t0 + 2.4 + r, y, y + 2.1, red); bx(sc + .5 - r, sc + .5 + r, t0 + 2.4 - r, t0 + 2.4 + r, y, y + 2.1, red); bx(sc - .5, sc + .5, t0 + 2.4 - r, t0 + 2.4 + r, y + 2.05, y + 2.15, red);
    frame(t0 + 5.4, false); for (let u = -1.4; u <= 1.41; u += .35) bx(sc + u - .03, sc + u + .03, t0 + 5.4 - .03, t0 + 5.4 + .03, y + .4, y + E - .1, red);
    frame(t0 + 8.5, false); for (const [a, b, c, d] of [[-.7, .7, 1.1, 1.17], [-.7, .7, 2.13, 2.2], [-.7, -.63, 1.1, 2.2], [.63, .7, 1.1, 2.2]]) bx(sc + a, sc + b, t0 + 8.5 - .05, t0 + 8.5 + .05, y + c, y + d, red);
    for (const k of [-1, 1]) bx(sc + k*W/2 - .05, sc + k*W/2 + .05, t0 + 2.4, t0 + 8.5, y + E - .05, y + E + .05, red);
    bx(sc - 2.6, sc + 2.6, t0 - 2, t0 + 10.5, y - .02, y + .03, new THREE.MeshStandardMaterial({ color: 0xbdb7ab, roughness: .9, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 })); }
  // the park sign in its planter outside the north-east gate, facing the corner of 4th St
  { const ss = 757, ts = 482.5, y = gh(ss, ts), wood = std(0x2c3b2c, .7); const pl = new THREE.Mesh(new THREE.BoxGeometry(5.2, .5, 2.2), mat(0x5c6b45)); pl.position.set(...P3(ss, ts, y + .25)); grp.add(pl);
    const sg = new THREE.Mesh(new THREE.PlaneGeometry(3.8, .95), new THREE.MeshStandardMaterial({ roughness: .7, map: canvasTex(1024, 256, (x, w, h) => { x.fillStyle = '#2e3d2e'; x.fillRect(0, 0, w, h); x.fillStyle = '#f2efe6'; x.font = 'bold 92px Arial, sans-serif'; x.textBaseline = 'middle'; x.fillText('HISTORIC BELMAR PARK', 40, 90);
      x.fillStyle = '#d9b62e'; x.fillRect(40, 160, 820, 7); x.fillStyle = '#f2efe6'; x.font = '34px Arial, sans-serif'; x.textAlign = 'right'; x.fillText('City of Santa Monica', 860, 210); x.fillStyle = '#d9b62e'; x.beginPath(); x.arc(940, 190, 46, 0, TAU); x.fill(); x.strokeStyle = '#2e3d2e'; x.lineWidth = 9; x.beginPath(); x.arc(940, 190, 26, -2.2, 1.6); x.stroke(); }, false) }));
    sg.position.set(...P3(ss, ts, y + 1.15)); sg.lookAt(new THREE.Vector3(...P3(ss + 30, ts - 30, y + 1.15))); grp.add(sg);
    const back = new THREE.Mesh(new THREE.BoxGeometry(3.95, 1.05, .14), wood); back.position.copy(sg.position); back.quaternion.copy(sg.quaternion); back.translateZ(-.08); grp.add(back);
    for (const k of [-1, 1]){ const p = new THREE.Mesh(new THREE.BoxGeometry(.14, .7, .14), wood); p.position.copy(back.position); p.quaternion.copy(sg.quaternion); p.translateX(k*1.6); p.position.y = y + .5 + .1; grp.add(p); } addSolid(ss, ts, 1.4);
    for (let i = 0; i < 7; i++){ const b = new THREE.Mesh(new THREE.IcosahedronGeometry(.5 + (i % 3)*.15, 1), mat(0x4f7a3e)); b.position.set(...P3(ss - 2.4 + i*.8, ts + (i % 2 ? .5 : -.4), y + .7)); grp.add(b); } }
  // the history panels on short posts along the path (16 round the field)
  { const pm = std(0xd8d2c4, .6), red = std(0xe3604a, .7), dark = std(0x2d2d2d, .6), P = [];
    for (let k = 0; k < 16; k++){ const u = k/16, per = 2*((fs1 - fs0) + (ft1 - ft0)), d = u*per; let s, t;
      if (d < fs1 - fs0){ s = fs0 + d; t = ft0 - 3.6; } else if (d < (fs1 - fs0) + (ft1 - ft0)){ s = fs1 + 3.6; t = ft0 + d - (fs1 - fs0); } else if (d < 2*(fs1 - fs0) + (ft1 - ft0)){ s = fs1 - (d - (fs1 - fs0) - (ft1 - ft0)); t = ft1 + 3.6; } else { s = fs0 - 3.6; t = ft1 - (d - 2*(fs1 - fs0) - (ft1 - ft0)); }
      if (s > fs1 && t < 540) continue; const y = gh(s, t); bx(s - .05, s + .05, t - .05, t + .05, y, y + .8, dark);
      const pn = new THREE.Mesh(new THREE.BoxGeometry(.9, .6, .04), pm); pn.position.set(...P3(s, t, y + .95)); pn.lookAt(new THREE.Vector3(...P3((S0 + S1)/2, (T0 + T1)/2, y + 1.6))); pn.rotateY(Math.PI); grp.add(pn);
      const rp = new THREE.Mesh(new THREE.PlaneGeometry(.36, .5), red); rp.position.copy(pn.position); rp.quaternion.copy(pn.quaternion); rp.translateX(.2); rp.translateZ(.025); grp.add(rp); } }
  g.add(grp); mergeStatic(grp); }

export function buildBlock1100(g, P3){ const grp = new THREE.Group(), M = {}, mat = hex => M[hex] || (M[hex] = std(hex, .8)), L = n => BLOCK1100.find(b => b.name === n);
  const bx = (s0, s1, t0, t1, y0, y1, hex, m) => { const me = new THREE.Mesh(new THREE.BoxGeometry(Math.abs(s1 - s0), y1 - y0, Math.abs(t1 - t0)), m || mat(hex)); const sc = (s0 + s1)/2, tc = (t0 + t1)/2; me.position.set(...P3(sc, tc, landH(sc, tc) + (y0 + y1)/2)); grp.add(me); return me; };
  // f: a slab on a facade (side 1 sticks out toward smaller s, side -1 toward bigger s)
  const f = (B, t0, t1, y0, y1, hex, dep = .12, out = 0) => { const a = B.side > 0 ? B.s - out - dep : B.s + out, b2 = a + dep, gh = landH(B.s, (B.t0 + B.t1)/2), me = new THREE.Mesh(new THREE.BoxGeometry(dep, y1 - y0, Math.abs(t1 - t0)), mat(hex)); me.position.set(...P3((a + b2)/2, (t0 + t1)/2, gh + (y0 + y1)/2)); grp.add(me); return me; };
  const sign = (B, tc, y, w, h, text, bg, fg, size, out = .2) => { const gh = landH(B.s, (B.t0 + B.t1)/2), sg = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: labelTex(text, bg, fg, 1024, Math.round(1024*h/w), size) })); sg.position.set(...P3(B.side > 0 ? B.s - out : B.s + out, tc, gh + y)); sg.rotation.y = B.side > 0 ? -Math.PI/2 : Math.PI/2; grp.add(sg); return sg; };
  const tree = (s, t, hex = 0x4f7a3a, r = 1.8, ht = 5) => { const gh = landH(s, t), tr = new THREE.Mesh(new THREE.CylinderGeometry(.12, .18, ht, 6), mat(0x7a6650)); tr.position.set(...P3(s, t, gh + ht/2)); grp.add(tr); const cn = new THREE.Mesh(new THREE.IcosahedronGeometry(r, 0), mat(hex)); cn.position.set(...P3(s, t, gh + ht + r*.5)); cn.scale.y = .8; grp.add(cn); };
  const win = (B, t0, t1, y0, y1, n, frame = 0xf4f4f0, glass = 0x2f4250) => { const w = (t1 - t0)/n; for (let k = 0; k < n; k++){ const a = t0 + k*w + w*.18, b = t0 + (k + 1)*w - w*.18; f(B, a - .07, b + .07, y0 - .07, y1 + .07, frame, .1); f(B, a, b, y0, y1, glass, .12); } };
  // ---- inland side ----
  { const B = L('Interior Define');   // 1936 Streamline: cream stucco, green fins, a strip of little windows up top, a scalloped crest, and a big glass corner
    for (let t = B.t0 + .6; t < B.t1 - 3; t += 3.2) f(B, t, t + .35, 0, 7.9, 0x5e8c74, .3);
    win(B, B.t0 + 1, B.t1 - 4, 6.1, 6.8, 9, 0x5e8c74); f(B, B.t0, B.t1, 7.3, 8.1, 0xe2d6bc, .2); for (let t = B.t0 + .8; t < B.t1 - .5; t += 1.6){ const sc = new THREE.Mesh(new THREE.CylinderGeometry(.55, .55, .12, 14, 1, false, 0, Math.PI), mat(0xe2d6bc)); sc.rotation.set(0, 0, Math.PI/2); sc.rotation.order = 'ZYX'; sc.position.set(...P3(B.s - .1, t, landH(B.s, t) + 8.1)); grp.add(sc); }
    f(B, B.t1 - 14, B.t1 - .3, .25, 4.8, 0x233038, .15); for (let t = B.t1 - 14; t < B.t1; t += 2.3) f(B, t, t + .1, .2, 4.9, 0x111111, .2);
    sign(B, B.t1 - 20, 5.4, 6.4, .6, 'INTERIOR DEFINE', '#efe6d2', '#111111', 120); }
  { const B = L('Demitasse');   // pale stone ground floor, tan stucco above with black iron balconies, and a dark wood eave
    f(B, B.t0, B.t1, 0, 4, 0xe9e1cf, .2); f(B, B.t0 + 2, B.t1 - 2, .25, 3.1, 0x2b3236, .25); sign(B, (B.t0 + B.t1)/2, 3.55, 5.2, .6, 'demitasse  coffee', '#e9e1cf', '#4e342e', 120, .26);
    for (const y of [5.4, 9.4]){ win(B, B.t0 + .8, B.t1 - .8, y + .4, y + 2.6, 3, 0x1b1b1b); f(B, B.t0 + 1, B.t1 - 1, y, y + .08, 0x1b1b1b, .9); for (let t = B.t0 + 1; t <= B.t1 - 1; t += .4) f(B, t, t + .03, y, y + 1, 0x1b1b1b, .03, .85); }
    f(B, B.t0 - .3, B.t1 + .3, 14.1, 14.5, 0x5d4030, 1.3); sign(B, B.t0 + 2.2, 12.6, 3.4, .45, 'LEGAL AID FOUNDATION', '#c62828', '#ffffff', 60);
    for (let t = B.t0 + .6; t < B.t1 - .5; t += 2.4){ bx(658.6, 659.4, t, t + 1.8, 0, .7, 0x8d4b32); bx(658.65, 659.35, t + .1, t + 1.7, .7, .95, 0xd84315); }   // the street-side deck: planters with red flowers,
    for (const t of [B.t0 + 3, B.t0 + 8]){ bx(660.2, 660.28, t - .04, t + .04, 0, 2.3, 0xeeeeee); const u = new THREE.Mesh(new THREE.ConeGeometry(1.3, .5, 10), mat(0xfafafa)); u.position.set(...P3(660.24, t, landH(660.2, t) + 2.45)); grp.add(u); } }   //   and white umbrellas
  { const m = MICHAELS, B = { side: 1, s: m.porch, t0: m.t0, t1: m.t1 }, gh = landH(m.porch, (m.t0 + m.t1)/2), white = 0xf6f4ee;   // Michael's: white stucco, a front porch under a long white awning, green awnings upstairs
    const mass = new THREE.Mesh(new THREE.BoxGeometry(m.back - m.porch, m.h, m.t1 - m.t0), mat(white)); mass.position.set(...P3((m.porch + m.back)/2, (m.t0 + m.t1)/2, gh + m.h/2)); grp.add(mass);
    bx(m.porch - .1, m.back + .1, m.t0 - .1, m.t1 + .1, 7.2, 7.45, 0xb5643c);
    bx(m.s + .2, m.porch, m.t0 + .2, m.t1 - .2, 0, .35, 0x8a6a4a); for (let t = m.t0 + .4; t <= m.t1 - .3; t += 2.45) bx(m.s + .25, m.s + .4, t, t + .15, .35, 3.1, white);   // the porch deck and its white posts
    for (let t = m.t0 + .4; t < m.t1 - .4; t += .3) bx(m.s + .28, m.s + .34, t, t + .05, .35, 1.25, white); bx(m.s + .24, m.s + .4, m.t0 + .4, m.t1 - .4, 1.2, 1.3, white);   // the railing
    bx(m.s - .05, m.porch + .05, m.t0, m.t1, 3.1, 3.3, 0xfbfbf8); f({ side: 1, s: m.s + .02, t0: m.t0, t1: m.t1 }, m.t0, m.t1, 2.85, 3.35, 0xfbfbf8, .06);   // the long flat awning
    for (const tc of [m.t0 + 4.2, m.t1 - 4.2]) sign({ side: 1, s: m.s - .06, t0: m.t0, t1: m.t1 }, tc, 3.1, 3.4, .42, "MICHAEL'S", '#fbfbf8', '#111111', 150, 0);
    f(B, (m.t0 + m.t1)/2 - .9, (m.t0 + m.t1)/2 + .9, .35, 2.8, 0x4e3424, .1); f(B, (m.t0 + m.t1)/2 + 1.2, (m.t0 + m.t1)/2 + 2.4, .6, 2.6, 0xe65100, .08);   // the wood doors, and the art panel beside them
    for (const tc of [m.t0 + 2.6, (m.t0 + m.t1)/2, m.t1 - 2.6]){ win(B, tc - 1.3, tc + 1.3, 4.3, 5.9, 2, 0x1d1d1d); const aw = new THREE.Mesh(new THREE.BoxGeometry(1, .1, 3), mat(0x1f4d2e)); aw.position.set(...P3(m.porch - .45, tc, gh + 6.15)); aw.rotation.z = .5; grp.add(aw);   // three green awnings upstairs
      sign(B, tc, 5.95, 1.6, .26, "MICHAEL'S", '#1f4d2e', '#ffffff', 150, .92); }
    { const ph = new THREE.Mesh(new THREE.CylinderGeometry(.45, .45, .1, 20), mat(0x1d1d1d)); ph.rotation.z = Math.PI/2; ph.position.set(...P3(m.porch - .05, (m.t0 + m.t1)/2 - 2.6 + 1.3, gh + 5.1)); grp.add(ph); }   // the porthole
    for (let t = m.t0 + 1.2; t < m.t1 - 1; t += 2.6){ bx(m.porch - .8, m.porch - .7, t, t + .1, .35, 2.6, 0x9e9e9e); const hd = new THREE.Mesh(new THREE.ConeGeometry(.35, .25, 10), mat(0x9e9e9e)); hd.position.set(...P3(m.porch - .75, t + .05, gh + 2.7)); grp.add(hd); }   // patio heaters
    for (let t = m.t0 + .5; t < m.t1 - .5; t += 2.2) bx(658.6, 659.2, t, t + 1.6, 0, 1.05, 0x8f959a);   // the parklet's gray barricades
    for (let t = m.t0 + 1.5; t < m.t1 - 1; t += 4){ bx(659.4, 660.2, t, t + .8, 0, .6, 0x37474f); const fern = new THREE.Mesh(new THREE.IcosahedronGeometry(.5, 0), mat(0x4caf50)); fern.position.set(...P3(659.8, t + .4, landH(659.8, t) + .9)); grp.add(fern); } }
  { const B = L('1137');   // two floors of pale yellow stucco, white multi-pane windows
    for (const y of [1, 4.8]) win(B, B.t0 + 1, B.t1 - 1, y, y + 1.9, 3, 0xffffff, 0x3a4d5a); sign(B, (B.t0 + B.t1)/2, 3.4, .9, .3, '1137', '#f3e8c4', '#5d4037', 150);
    for (let t = B.t0 + .5; t < B.t1 - .5; t += 1.4) bx(664.4, 665.4, t, t + 1.2, 0, .9, 0x557a3c); }
  { const B = L('Wilshire House');   // senior apartments in brick over City Parking Structure 10
    f(B, B.t0, B.t1, 0, 8.3, 0xece2cc, .2); f(B, B.t0 - .05, B.t1 + .05, 8.1, 8.6, 0x6d4c33, .3);
    for (const y of [3.2, 5.8]){ f(B, B.t0 + 5, B.t1 - 4, y, y + 1.6, 0x1e2326, .22); for (let t = B.t0 + 5; t < B.t1 - 4; t += .35) f(B, t, t + .05, y, y + 1.6, 0x9aa0a6, .05, .2); }   // the open parking decks, with steel slats
    f(B, B.t1 - 5.5, B.t1 - .8, 0, 2.9, 0x111417, .25); for (let k = 0; k < 6; k++) f(B, B.t1 - 5.5 + k*.78, B.t1 - 5.5 + (k + 1)*.78, 2.65, 2.8, k % 2 ? 0x111111 : 0xfdd835, .1, .35);   // the garage entrance (south end), with its striped height bar
    sign(B, B.t1 - 7.2, 2.2, 1.7, 1.7, 'P', '#1565c0', '#ffffff', 700); sign(B, B.t1 - 7.2, 1.1, 2.6, .42, 'PUBLIC PARKING 10', '#1565c0', '#ffffff', 90);
    f(B, B.t0 + .8, B.t0 + 4.2, 0, 2.8, 0x2b3a42, .22); for (let t = B.t0 + .5; t < B.t0 + 4.5; t += .5) f(B, t, t + .08, 3, 3.1, t % 1 < .5 ? 0xc62828 : 0xffffff, 1.6);   // the lobby, under its red and white trellis
    for (const [a, b2] of [[B.t0, B.t0 + 3.6], [B.t1 - 3.6, B.t1]]) f(B, a, b2, 8.6, 21.7, 0xe6d6b8, .3);   // the stair towers at each end
    for (let fl = 0; fl < 4; fl++){ const y = 9.4 + fl*3.05; win(B, B.t0 + 4, B.t1 - 4, y, y + 1.5, 11, 0xffffff, 0x34434d); if (fl) for (let t = B.t0 + 6; t < B.t1 - 6; t += 7.5) f(B, t, t + 2.4, y - .45, y - .35, 0xffffff, .9); }
    for (const t of [B.t0 + 2, B.t0 + 10, B.t0 + 18, B.t0 + 26, B.t0 + 34]){ const gh = landH(664, t), tr = new THREE.Mesh(new THREE.CylinderGeometry(.16, .22, 13, 7), mat(0x8d7b68)); tr.position.set(...P3(664.3, t, gh + 6.5)); grp.add(tr);
      for (let k = 0; k < 7; k++){ const fr = new THREE.Mesh(new THREE.BoxGeometry(.12, .05, 1.6), mat(0x3f6b35)); const a = k/7*TAU; fr.position.set(...P3(664.3 + Math.cos(a)*.7, t + Math.sin(a)*.7, gh + 13)); fr.rotation.y = -a; fr.rotation.x = .35; grp.add(fr); } } }   // tall skinny palms
  { const B = L('1117');   // a 2-story cottage in a garden, teal trim, behind a low gray wall with a yellow gate
    for (const y of [1, 4.6]) win(B, B.t0 + 1, B.t1 - 1, y, y + 1.7, 3, 0x26a69a, 0x3a4d5a); f(B, B.t0 + 1, B.t1 - 1, 3.6, 4.6, 0xffffff, .08, 1.4); for (let t = B.t0 + 1; t < B.t1 - 1; t += .3) f(B, t, t + .05, 3.6, 4.5, 0xffffff, .05, 1.42);
    bx(665.6, 666, B.t0, B.t1, 0, 1, 0x8f959a); bx(665.5, 666.1, B.t0 + 5, B.t0 + 6.4, 0, 1.3, 0xfbc02d); tree(668.5, B.t0 + 2.5, 0x3e6b34, 2, 4); tree(668.5, B.t1 - 2.5, 0x557a3c, 1.7, 3.5); }
  { const B = L('1101');   // 1956: two floors over carports, off-white with chartreuse window frames on a charcoal base
    f(B, B.t0, B.t1, 0, 2.8, 0x3a3d40, .15); for (let t = B.t0 + 1; t < B.t1 - 3; t += 3.1) f(B, t, t + 2.7, .05, 2.5, 0x15181a, .2);
    for (const y of [3.8, 7]) win(B, B.t0 + 1.5, B.t1 - 1.5, y, y + 1.6, 9, 0x9bb23a, 0x34434d);
    for (const t of [B.t0 + 1.5, B.t1 - 1.5]){ const gh = landH(666, t); for (let k = 0; k < 3; k++){ const br = new THREE.Mesh(new THREE.CylinderGeometry(.09, .12, 1.6, 6), mat(0x9e8a6e)); br.position.set(...P3(666 + (k - 1)*.3, t, gh + .8 + k*.2)); br.rotation.z = (k - 1)*.4; grp.add(br); const tuft = new THREE.Mesh(new THREE.IcosahedronGeometry(.5, 0), mat(0x2e5d34)); tuft.position.set(...P3(666 + (k - 1)*.8, t, gh + 1.9 + k*.2)); tuft.scale.y = .5; grp.add(tuft); } } }   // dragon trees
  // ---- ocean side ----
  { const B = L('233 Wilshire');   // a 1976 tower of dark blue-gray glass, with a fine grid of mullions, behind a raised lawn
    for (let t = B.t0; t <= B.t1; t += 1.55) f(B, t, t + .08, .5, 42.1, 0xb0bec5, .1); for (let y = 3.5; y < 42; y += 3.6) f(B, B.t0, B.t1, y, y + .12, 0xb0bec5, .1);
    bx(636, 641.5, B.t0 + 1, B.t1 - 1, 0, .45, 0x6a9f4a); for (let t = B.t0 + 2; t < B.t1 - 2; t += 1.2){ const gr = new THREE.Mesh(new THREE.ConeGeometry(.35, .9, 6), mat(0xa5a56b)); gr.position.set(...P3(641, t, landH(641, t) + .9)); grp.add(gr); }
    bx(641.5, 642.3, B.t1 - 3.5, B.t1 - .8, 0, 1.1, 0xf4f4f0); sign({ side: -1, s: 642.3, t0: B.t0, t1: B.t1 }, B.t1 - 2.15, .65, 2.5, .5, '233 WILSHIRE', '#f4f4f0', '#37474f', 110, .02);
    for (const t of [B.t1 - 2, B.t1 - 8]){ const gh = landH(644, t), tr = new THREE.Mesh(new THREE.CylinderGeometry(.35, .45, 3.2, 7), mat(0xbcaa8c)); tr.position.set(...P3(644, t, gh + 1.6)); grp.add(tr); for (let k = 0; k < 4; k++){ const kn = new THREE.Mesh(new THREE.SphereGeometry(.42, 8, 6), mat(0xbcaa8c)); kn.position.set(...P3(644 + Math.cos(k*1.6)*.4, t + Math.sin(k*1.6)*.4, gh + 3.3)); grp.add(kn); } } }   // knobby pollarded trees at the corner
  { const t0 = -931.6, t1 = -907, gh = landH(637, -910);   // the ramp down into the 233 Wilshire garage, with its brick sign wall
    const rp = new THREE.Mesh(new THREE.BoxGeometry(14, .2, 6.4), mat(0x55585d)); rp.position.set(...P3(630, -916, gh - 1.3)); rp.rotation.z = -.2; grp.add(rp);
    bx(636.6, 646, -919.6, -919.3, -.3, .75, 0xf4f4f0); bx(636.6, 646, -912.6, -912.3, -.3, .75, 0xf4f4f0); bx(636.6, 646, -919.65, -919.25, -.3, -.05, 0xc62828); bx(636.6, 646, -912.65, -912.25, -.3, -.05, 0xc62828);
    bx(640, 643.5, -911.5, -908, 0, 1.7, 0x9c4a32); sign({ side: -1, s: 643.5, t0, t1 }, -909.75, 1, 3.2, .7, 'PARKING  233 WILSHIRE', '#9c4a32', '#ffffff', 90, .02);
    { const gh2 = landH(642, -925), tr = new THREE.Mesh(new THREE.CylinderGeometry(.3, .45, 3.5, 7), mat(0xa1887f)); tr.position.set(...P3(642, -925, gh2 + 1.75)); grp.add(tr); for (let k = 0; k < 6; k++){ const br = new THREE.Mesh(new THREE.CylinderGeometry(.06, .12, 3.2, 5), mat(0xa1887f)); const a = k/6*TAU; br.position.set(...P3(642 + Math.cos(a)*1, -925 + Math.sin(a)*1, gh2 + 4.6)); br.rotation.set(Math.sin(a)*.7, 0, -Math.cos(a)*.7); grp.add(br); } } }   // a bare coral tree
  { const B = L('1118');   // condos: white, bands of dark windows, white slatted balconies, a blue-gray band on top, bougainvillea behind an iron fence
    for (let fl = 0; fl < 6; fl++){ const y = 1.2 + fl*3.8; f(B, B.t0 + 1, B.t1 - 1, y, y + 1.7, 0x263540, .12); if (fl) for (let t = B.t0 + 3; t < B.t1 - 5; t += 9){ f(B, t, t + 4.5, y - .5, y - .38, 0xffffff, 1.2); for (let k = t; k < t + 4.5; k += .25) f(B, k, k + .06, y - .38, y + .6, 0xffffff, .06, 1.12); } }
    f(B, B.t0, B.t1, 23.2, 25.2, 0x7d8e9a, .3); bx(639.5, 640, B.t0 + .5, B.t1 - .5, 0, 1.4, 0x1b1b1b); for (let t = B.t0 + 1; t < B.t1 - 1; t += 1.6){ const bu = new THREE.Mesh(new THREE.IcosahedronGeometry(.75, 0), mat(t % 3.2 < 1.6 ? 0xc2185b : 0x2e7d32)); bu.position.set(...P3(638.2, t, landH(638.2, t) + .8)); grp.add(bu); }
    bx(636, 639, B.t1 - 4, B.t1 - .8, 2.6, 2.8, 0x2e6b3a); }   // (and the green canvas awning over the door)
  { const B = L('Cal Mar');   // Cal Mar Hotel Suites: slate gray, two floors of rooms over carports
    for (let t = B.t0 + .8; t < B.t1 - 1; t += 4.6){ f(B, t, t + 4.2, 0, 2.6, 0x1c2124, .25); } for (const y of [3.6, 6.9]) win(B, B.t0 + 1, B.t1 - 1, y, y + 1.6, 10, 0xeceff1, 0x2f3d46);
    sign(B, (B.t0 + B.t1)/2, 9.6, 7, .7, 'CAL MAR HOTEL SUITES', '#6f7a80', '#ffffff', 90); tree(643.5, B.t1 - 1.5, 0x2f5a2c, 3.2, 5.5); }
  for (let t = -862; t > -1020; t -= 9){ if (t < -906 && t > -922) continue; tree(645.2, t, 0x5b8a3c, 1.4, 4); }   // street trees along the ocean side
  g.add(grp); mergeStatic(grp); }

export function buildOcean1300(g, P3){ const grp = new THREE.Group(), M = {}, mat = (hex, r = .8, m = 0) => M[hex + ':' + r + ':' + m] || (M[hex + ':' + r + ':' + m] = std(hex, r, m)), L = n => OCEAN1300.find(b => b.name === n);
  const bx = (s0, s1, t0, t1, y0, y1, hex, base) => { const me = new THREE.Mesh(new THREE.BoxGeometry(Math.abs(s1 - s0), y1 - y0, Math.abs(t1 - t0)), mat(hex)); me.position.set(...P3((s0 + s1)/2, (t0 + t1)/2, base + (y0 + y1)/2)); grp.add(me); return me; };
  const at = (geo, hex, s, t, y, ry = 0) => { const me = new THREE.Mesh(geo, mat(hex)); me.position.set(...P3(s, t, y)); me.rotation.y = ry; grp.add(me); return me; };
  const gable = (s0, s1, t0, t1, y0, rise, hex, base) => { const w = t1 - t0, sh = new THREE.Shape(); sh.moveTo(-w/2 - .3, 0); sh.lineTo(0, rise); sh.lineTo(w/2 + .3, 0); sh.lineTo(-w/2 - .3, 0);   // a pitched roof, its ridge running inland (gable end to the street)
    const me = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: s1 - s0, bevelEnabled: false }), mat(hex)); me.rotation.y = Math.PI/2; me.position.set(...P3(s0, (t0 + t1)/2, base + y0)); grp.add(me); return me; };
  const F = (B, t0, t1, y0, y1, hex, dep = .12, out = 0, base) => bx(B.s - out - dep, B.s - out, t0, t1, y0, y1, hex, base);   // (a slab on the Ocean Ave face)
  const W = 0xffffff, GL = 0x2c3a44;
  { const B = L('Gussie Moran'), s0 = B.s + 1.2, s1 = B.s + 15, t0 = B.t0 + 1, t1 = B.t1 - 1, base = landH(s0, (t0 + t1)/2), SL = B.c, SH = 0x6b5a4a;
    bx(s0, s1, t0, t1, 0, 6.4, SL, base); for (let y = .9; y < 6.3; y += .22) bx(s0 - .03, s0, t0, t1, y, y + .05, 0x4a586b, base);   // clapboard
    gable(s0 - .2, s1, t0, t1, 6.4, 4.2, SH, base); { const sh = new THREE.Shape(), w = t1 - t0; sh.moveTo(-w/2, 0); sh.lineTo(0, 4.0); sh.lineTo(w/2, 0); sh.lineTo(-w/2, 0); const me = new THREE.Mesh(new THREE.ShapeGeometry(sh), mat(0x5a6a80)); me.rotation.y = -Math.PI/2; me.position.set(...P3(s0 - .05, (t0 + t1)/2, base + 6.4)); grp.add(me); }   // (the fishscale gable end)
    for (const [a, b] of [[-1.6, -.6], [-.5, .5], [.6, 1.6]]){ const c = (t0 + t1)/2; F({ s: s0 }, c + a, c + b, 4.2, 5.9, GL, .08, 0, base); F({ s: s0 }, c + a - .08, c + b + .08, 4.1, 6.0, W, .06, -.02, base); }   // the white triple window
    for (const c of [t0 + 1.6, (t0 + t1)/2 + 1, t1 - 3.2]){ F({ s: s0 }, c - .55, c + .55, 1.2, 2.9, GL, .08, 0, base); F({ s: s0 }, c - .65, c + .65, 1.1, 3.0, W, .06, -.02, base); }
    // the corner tower and its shingled cone
    const ts = s0 + .4, tt = t1 - .3; at(new THREE.CylinderGeometry(1.3, 1.3, 2.6, 8), W, ts, tt, base + 3.6 + 1.3, Math.PI/8); at(new THREE.CylinderGeometry(1.32, 1.32, 1.4, 8), GL, ts, tt, base + 4.9, Math.PI/8); at(new THREE.CylinderGeometry(1.3, 1.3, 1.0, 8), SL, ts, tt, base + 6.6, Math.PI/8);
    at(new THREE.ConeGeometry(1.55, 4.6, 8), 0x8a6e52, ts, tt, base + 7.1 + 2.3, Math.PI/8); at(new THREE.SphereGeometry(.1, 6, 4), 0xdddddd, ts, tt, base + 11.5);
    // the wide porch: floor, slender white posts, rail, steps and a low roof
    const ps = B.s - .4; bx(ps, s0, t0 - .2, t1 + .2, 0, .7, 0x8a96a3, base); bx(ps, s0, t0 - .2, t1 + .2, 3.4, 3.6, SH, base);
    for (let t = t0; t <= t1 + .01; t += (t1 - t0)/5) bx(ps + .05, ps + .2, t - .07, t + .07, .7, 3.4, W, base);
    bx(ps + .05, ps + .15, t0 + 2.4, t1, 1.55, 1.65, W, base); for (let t = t0 + 2.5; t < t1; t += .35) bx(ps + .07, ps + .13, t - .03, t + .03, .7, 1.6, W, base);
    for (let k = 0; k < 4; k++) bx(ps - .4*(k + 1), ps - .4*k, t0 - .1, t0 + 2.2, 0, .7 - k*.175, 0x9aa4ae, base); }
  { const B = L('1337'), base = landH(B.s, (B.t0 + B.t1)/2), ht = B.ht, RT = 0xb5532f, AW = 0x3f6b4f;   // two gable ends to the street at different heights
    gable(B.s - .3, B.s + 8, B.t0 + .2, B.t0 + 7.4, ht, 2.0, RT, base); gable(B.s - .3, B.s + 8, B.t0 + 8.4, B.t1 - .2, ht - 1, 1.6, RT, base);
    { const w = 7.2, sh = new THREE.Shape(); sh.moveTo(-w/2, 0); sh.lineTo(0, 1.9); sh.lineTo(w/2, 0); sh.lineTo(-w/2, 0); const me = new THREE.Mesh(new THREE.ShapeGeometry(sh), mat(B.c)); me.rotation.y = -Math.PI/2; me.position.set(...P3(B.s - .25, B.t0 + 3.8, base + ht)); grp.add(me); }
    for (const c of [B.t0 + 2, B.t0 + 5.5, B.t0 + 10, B.t1 - 2]){ F(B, c - .7, c + .7, .4, 2.6, GL, .08, 0, base); at(new THREE.CircleGeometry(.7, 14, 0, Math.PI), GL, B.s - .09, c, base + 2.6, -Math.PI/2);   // arched windows below
      F(B, c - .6, c + .6, 4, 6, GL, .08, 0, base); F(B, c - .65, c + .65, 3.85, 3.95, 0x1d1f21, .4, 0, base); for (let k = -2; k <= 2; k++) F(B, c + k*.3 - .02, c + k*.3 + .02, 3.95, 4.6, 0x1d1f21, .04, .36, base); F(B, c - .65, c + .65, 4.6, 4.66, 0x1d1f21, .4, 0, base);   // iron balconettes
      const aw = bx(B.s - .9, B.s, c - .75, c + .75, 6.1, 6.3, AW, base); aw.rotation.z = -.45; }
    F(B, B.t0 + 7.3, B.t0 + 8.7, 0, 1.8, 0x5a4434, .1, 0, base); at(new THREE.CircleGeometry(.7, 12, 0, Math.PI), B.c, B.s - .02, B.t0 + 8, base + 1.8, -Math.PI/2);   // (the little arched gate)
    const sg = new THREE.Mesh(new THREE.PlaneGeometry(1.3, .45), new THREE.MeshBasicMaterial({ map: labelTex('1337', '#f6f4ee', '#555555', 256, 90, 70) })); sg.position.set(...P3(B.s - .14, (B.t0 + B.t1)/2, base + 6.4)); sg.rotation.y = -Math.PI/2; grp.add(sg); }
  { const B = L('101 SM Blvd'), base = landH(B.s, (B.t0 + B.t1)/2), ht = B.ht, BU = B.c, TR = 0x3a3d40;
    bx(B.s, B.s + 13, B.t0, B.t0 + 8.5, ht, ht + 3.2, BU, base); bx(B.s - .1, B.s + 13.1, B.t0 - .1, B.t0 + 8.6, ht + 3.2, ht + 3.5, 0xe2d2b0, base);   // the third floor at the north end
    for (let k = 0; k < 3; k++){ const c = B.t0 + 1.6 + k*2.6; F(B, c - .7, c + .7, ht + .8, ht + 2.4, GL, .08, 0, base); F(B, c - .8, c + .8, ht + .7, ht + 2.5, TR, .06, -.02, base); }
    for (let t = B.t0 + 1; t < B.t1 - 1; t += 1.9){ F(B, t - .45, t + .45, 5, 6.6, GL, .08, 0, base); F(B, t - .55, t + .55, 4.9, 6.7, TR, .06, -.02, base); F(B, t - .5, t + .5, 4.6, 4.8, 0xd7c6a2, .14, 0, base); }   // rows of small square windows over little panels
    F(B, B.t0, B.t1, 4.1, 4.3, 0xd7c6a2, .2, 0, base);
    { const r = new THREE.Mesh(new THREE.CylinderGeometry(.01, 3.2, 1.6, 4, 1), mat(0xb5532f)); r.rotation.y = Math.PI/4; r.scale.set(1.3, 1, 2.4); r.position.set(...P3(B.s + 5, B.t1 - 9, base + ht + .8)); grp.add(r); }   // a red tile hip roof piece
    bx(B.s + 14, B.s + 24, B.t0 + 9, B.t0 + 17, ht, ht + 2.8, null, base).material = new THREE.MeshStandardMaterial({ color: 0x9cc0c8, roughness: .1, metalness: .4, transparent: true, opacity: .7 });   // the glass box on the roof deck
    F(B, B.t1 - 9, B.t1, .3, 3.6, 0x1f2225, .1, 0, base); F(B, B.t1 - 9, B.t1, 3.6, 3.85, 0xa3262b, .18, 0, base); }   // the dark corner storefront with red trim
  /* more of Ocean Ave, from photos: 1327 (1951; Commons panoramio 2015 and a 1976 Huntington Library photo), a white two-story block with a dark
     green fascia, green awnings and a railed roof deck; 1333 (1906, a landmark; Huntington Library 1976), a white Queen Anne house with a steep
     front gable, a balcony with turned balusters over the porch, a box bay, the round corner turret with its cone, a picket fence and big
     eucalyptus trees; Portofino Plaza (1401, Commons Sept 2022 and its leasing photos), cream travertine, dark bronze ribbon windows between
     white bands that sweep round the Santa Monica Blvd corner, a drum-shaped penthouse and navy awnings; and 101 Broadway on the corner
     (Commons Sept 2022), buff brick with cream string courses and cornice under a salmon metal roof, a navy shopfront and white canopy */
  { const B = L('1327'), base = landH(B.s, (B.t0 + B.t1)/2), GR = 0x3f5e4a;
    F(B, B.t0, B.t1, B.h - .6, B.h + .1, GR, .25, 0, base); for (const y of [1.2, 4.4]) for (let k = 0; k < 3; k++){ const t = B.t0 + 2.5 + k*5.2; F(B, t, t + 2.2, y, y + 1.6, GL, .08, 0, base); bx(B.s - 1, B.s, t - .2, t + 2.4, y + 1.6, y + 2, GR, base); }
    bx(B.s + 8, B.s + 13, B.t0 + 4, B.t0 + 9, B.h, B.h + 2.6, 0xf2f0ea, base); for (let t = B.t0 + 1; t < B.t1 - .9; t += .5) bx(B.s + .2, B.s + .25, t, t + .04, B.h, B.h + 1, 0x3a3d40, base); bx(B.s + .2, B.s + .25, B.t0 + 1, B.t1 - 1, B.h + 1, B.h + 1.06, 0x3a3d40, base); }
  { const B = L('1333'), s0 = B.s + 3.5, s1 = B.s + 19, t0 = B.t0 + 1, t1 = B.t1 - 1.5, base = landH(s0, (t0 + t1)/2), WL = 0xedede6, RF = 0x3e5a45, c = (t0 + t1)/2 - 1;
    bx(s0, s1, t0, t1, 0, 6.6, WL, base); for (let y = .8; y < 6.5; y += .22) bx(s0 - .03, s0, t0, t1, y, y + .04, 0xd5d5cc, base);   // painted wood siding
    { const rf = new THREE.Mesh(new THREE.ConeGeometry(Math.hypot(s1 - s0, t1 - t0)/2 + .4, 3.6, 4, 1), mat(RF)); rf.rotation.y = Math.PI/4; rf.scale.set((s1 - s0)/(t1 - t0), 1, 1); rf.position.set(...P3((s0 + s1)/2, (t0 + t1)/2, base + 6.6 + 1.8)); grp.add(rf); }   // the hipped roof
    gable(s0 - .6, s0 + 6, c - 3.4, c + 3.4, 6.6, 4, RF, base); { const sh = new THREE.Shape(); sh.moveTo(-3.4, 0); sh.lineTo(0, 3.7); sh.lineTo(3.4, 0); sh.lineTo(-3.4, 0); const me = new THREE.Mesh(new THREE.ShapeGeometry(sh), mat(WL)); me.rotation.y = -Math.PI/2; me.position.set(...P3(s0 - .65, c, base + 6.6)); grp.add(me); }   // the steep front gable
    bx(s0 - 1.6, s0, c - 3, c + 3, 3.2, 3.4, WL, base); for (let t = c - 2.9; t < c + 3; t += .25) bx(s0 - 1.5, s0 - 1.42, t, t + .08, 3.4, 4.2, 0xffffff, base); bx(s0 - 1.6, s0 - 1.35, c - 3, c + 3, 4.2, 4.32, 0xffffff, base);   // the balcony and its turned balusters
    for (const k of [-1, 0, 1]){ F({ s: s0 }, c + k*1.5 - .6, c + k*1.5 + .6, 3.8, 5.8, GL, .08, 0, base); } for (const t of [c - 2.9, c + 2.7]) bx(s0 - 1.6, s0 - 1.4, t, t + .2, 0, 3.2, 0xffffff, base);   // (the 3-window bay behind, the porch posts)
    bx(s0 - 1, s0, t0 + .8, t0 + 3.6, .6, 2.9, WL, base); F({ s: s0 - 1 }, t0 + 1, t0 + 3.4, 1, 2.6, GL, .08, 0, base); F({ s: s0 }, c - .55, c + .55, .4, 2.6, 0x3a2a1e, .08, 0, base); bx(s0 - 2.6, s0 - 1.6, c - 1, c + 1, 0, .5, 0x9a958c, base);   // the box bay, the front door and steps
    const tr = new THREE.Mesh(new THREE.CylinderGeometry(2, 2, 7.6, 16), mat(WL)); tr.position.set(...P3(s0 + .6, t1 - 1.2, base + 3.8)); grp.add(tr);   // the round corner turret
    for (const y of [1.2, 4.6]) for (const a of [-.9, 0, .9]){ const w = new THREE.Mesh(new THREE.BoxGeometry(.06, 1.6, .9), mat(GL)); w.position.set(...P3(s0 + .6 - 2.02*Math.cos(a), t1 - 1.2 + 2.02*Math.sin(a), base + y + .8)); w.rotation.y = -a; grp.add(w); }
    at(new THREE.ConeGeometry(2.4, 2, 16), RF, s0 + .6, t1 - 1.2, base + 8.6);
    for (let t = B.t0 + .3; t < B.t1 - .2; t += .2) if (Math.abs(t - c) > 1.1) bx(B.s + .4, B.s + .45, t, t + .07, 0, 1, 0xffffff, base); bx(B.s + .38, B.s + .47, B.t0 + .3, B.t1 - .2, .7, .78, 0xffffff, base);   // the white picket fence
    for (const [s, t] of [[B.s - 1.2, B.t0 + 1.5], [B.s - 1.2, B.t1 - 1]]){ at(new THREE.CylinderGeometry(.45, .7, 9, 8), 0xb8b0a0, s, t, base + 4.5); for (const [ds, dt, dy] of [[0, 0, 10], [1.5, 1, 8.8], [-1, -1.6, 9.4]]) at(new THREE.IcosahedronGeometry(2.4, 1), 0x6f8f62, s + ds, t + dt, base + dy); } }   // (the eucalyptus)
  { const B = L('Portofino'), base = landH(B.s, (B.t0 + B.t1)/2), CR = 0xf4f2ec, BZ = 0x3a3a36, tS = B.t0;   // Portofino Plaza
    for (const y of [4.2, 8.2]){ F(B, B.t0 + 5, B.t1, y, y + .7, CR, .5, 0, base); F(B, B.t0 + 5, B.t1, y + .9, y + 3.2, BZ, .08, 0, base); bx(B.s + 5, B.s + 40, tS - .5, tS, y, y + .7, CR, base); bx(B.s + 5, B.s + 40, tS - .08, tS, y + .9, y + 3.2, BZ, base);
      const cv = new THREE.Mesh(new THREE.CylinderGeometry(5.5, 5.5, .7, 16, 1, true, Math.PI, Math.PI/2), mat(CR)); cv.position.set(...P3(B.s + 5, B.t0 + 5, base + y + .35)); grp.add(cv); }   // white bands sweeping round the corner, dark ribbon windows between
    F(B, B.t0 + 5, B.t1, 12.3, 12.9, CR, .3, 0, base); bx(B.s + 4, B.s + 30, B.t0 + 4, B.t1 - 6, 12.6, 16, 0xe6dfd2, base); bx(B.s + 3.9, B.s + 4, B.t0 + 5, B.t1 - 7, 13, 15.6, BZ, base);   // the set-back top floor
    at(new THREE.CylinderGeometry(4, 4, 3.6, 20), 0xf4f2ec, B.s + 9, B.t0 + 9, base + 14.4); at(new THREE.CylinderGeometry(4.05, 4.05, 2, 20, 1, true), BZ, B.s + 9, B.t0 + 9, base + 14.4);   // (the drum-shaped penthouse)
    for (let k = 0; k < 4; k++){ const t = B.t0 + 8 + k*9; bx(B.s - 1.4, B.s, t, t + 6, 2.9, 3.3, 0x1f2e5a, base); }   // (navy awnings over the restaurants)
    for (const t of [B.t0 + 14, B.t1 - 8]){ const p = palm(13); p.position.set(...P3(B.s - 3.5, t, landH(B.s - 3.5, t))); grp.add(p); } }
  { const B = L('101 Broadway'), base = landH(B.s, (B.t0 + B.t1)/2), CS = 0xe8ddc0;   // 101 Broadway
    for (const y of [4.6, 8.0, 11.4]) F(B, B.t0, B.t1, y, y + .3, CS, .15, 0, base); F(B, B.t0, B.t1, B.h - .6, B.h, CS, .45, 0, base);
    for (const y of [5.4, 8.8]) for (const t of [B.t0 + 3.5, B.t1 - 5.5]){ F(B, t, t + 1.8, y, y + 2.3, GL, .08, 0, base); F(B, t - .15, t + 1.95, y - .2, y, CS, .15, 0, base); F(B, t - .15, t + 1.95, y + 2.3, y + 2.5, CS, .12, 0, base); }
    F(B, B.t0 + .5, B.t1 - .5, 3.1, 4.2, 0x2e4f73, .1, 0, base); bx(B.s - 1.4, B.s, B.t0 + .5, B.t1 - .5, 2.9, 3.05, 0xffffff, base);
  }
  g.add(grp); mergeStatic(grp); }

export function buildWilshireS(g, P3){ const grp = new THREE.Group(), M = {}, mat = (hex, r = .8, m = 0) => M[hex + ':' + r + ':' + m] || (M[hex + ':' + r + ':' + m] = std(hex, r, m));
  const bx = (s0, s1, t0, t1, y0, y1, hex, m) => { const sc = (s0 + s1)/2, tc = (t0 + t1)/2, me = new THREE.Mesh(new THREE.BoxGeometry(Math.abs(s1 - s0), y1 - y0, Math.abs(t1 - t0)), m || mat(hex)); me.position.set(...P3(sc, tc, G + (y0 + y1)/2)); grp.add(me); return me; };
  let G = landH(500, -818), TW = -817.2;
  const fW = (s0, s1, y0, y1, hex, dep = .12, out = 0) => bx(s0, s1, TW - out - dep, TW - out, y0, y1, hex);   // a slab on the Wilshire face (out toward Wilshire)
  const fE = (sw, t0, t1, y0, y1, hex, dep = .12, out = 0) => bx(sw + out, sw + out + dep, t0, t1, y0, y1, hex);   // a slab on a face looking east (toward bigger s)
  const fWst = (sw, t0, t1, y0, y1, hex, dep = .12, out = 0) => bx(sw - out - dep, sw - out, t0, t1, y0, y1, hex);   // a slab on a face looking west
  const signW = (sc, y, w, h, text, bg, fg, size, out = .2, flip) => { const sg = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: labelTex(text, bg, fg, 1024, Math.round(1024*h/w), size) })); sg.position.set(...P3(sc, TW - out, G + y)); sg.rotation.y = Math.PI; grp.add(sg); return sg; };
  const signE = (sw, tc, y, w, h, text, bg, fg, size, out = .2) => { const sg = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: labelTex(text, bg, fg, 1024, Math.round(1024*h/w), size) })); sg.position.set(...P3(sw + out, tc, G + y)); sg.rotation.y = Math.PI/2; grp.add(sg); return sg; };
  const grid = (s0, s1, y0, y1, d, hex, out = .02) => { for (let y = y0 + d; y < y1 - .1; y += d) fW(s0, s1, y, y + .03, hex, .02, out); for (let u = s0 + d; u < s1 - .1; u += d) fW(u, u + .03, y0, y1, hex, .02, out); };
  const palmAt = (s, t, h) => { const p = palm(h); p.position.set(...P3(s, t, landH(s, t))); grp.add(p); };
  const GL = 0x2c3a44, NAVY = 0x1f3b66, WD = 0x9a6b42, PN = 0xedede9, J = 0xd2d3cf;
  // ---- 120 Wilshire ----
  bx(473.6, 482.5, -817.2, -800, 0, 16.5, PN); grid(473.6, 482.5, 0, 16.5, 1.6, J);   // the tall block by the driveway, square panels
  bx(482.5, 493, -817, -795, 9.5, 14.8, PN); fW(484, 489.5, 11.2, 11.8, 0x2a2f33, .1, .2);   // the middle's top floors, with a slot window
  fW(482.5, 493, 0, 9.5, PN, .2); fW(485.5, 490, 0, 3, GL, .1, .2); fW(485.3, 490.2, 3.1, 3.2, 0xb8bcbe, 1.1, .2); fW(485.5, 490, 3.3, 3.8, GL, .08, .2);   // the '120' lobby: glass doors under a thin metal canopy
  signW(487.75, 4.2, 1.4, .45, '120', '#edede9', '#7a7d80', 220, .45);
  for (const [a, b] of [[483, 485.2], [490.3, 492.6], [476, 481.5]]) { bx(a, b, -818.6, -817.4, 0, .5, 0x9a9a94); for (let u = a + .3; u < b; u += .55) bx(u - .05, u + .05, -818.2, -818.0, .5, 3.2 + (u*7 % 1), 0x4f7a3a); }   // (bamboo in planters)
  fW(493, 509, 3.6, 9.5, PN, .2); for (let k = 0; k < 3; k++){ const a = 493.6 + k*5.1; fW(a, a + 4.5, 5, 8.6, 0x9dbfb5, .1, .22); fW(a - .1, a + 4.6, 8.6, 8.8, PN, .55); for (let u = a + .9; u < a + 4.4; u += .9) fW(u, u + .08, 5, 8.6, PN, .3, .2); }   // the wing: green glass behind white fins
  fW(493, 509, 0, 3.4, GL, .1, .1); fW(482.5, 519.4, 3.4, 3.9, WD, .5, .1); for (let u = 482.6; u < 519.3; u += .25) fW(u, u + .1, 3.4, 3.9, 0x7d5535, .05, .6);   // (glass under the wood-slat canopy band)
  // Pacific Catch on the corner: white tiles, navy tile pilasters, glass round the patio, a wood-slat sign panel; the navy sign on 2nd St
  grid(509, 519.4, 3.9, 9.5, 1.3, J); fE(519.4, -817.2, -800, 3.9, 9.5, PN, .1); for (let y = 5.2; y < 9.4; y += 1.3) fE(519.4, -817.2, -800, y, y + .03, J, .02, .1);
  for (const u of [509, 513.5, 518.3]) fW(u, u + 1.1, 0, 3.4, NAVY, .25, .1);
  fW(510.1, 513.5, .9, 3.4, GL, .06, .15); fW(514.6, 518.3, .9, 3.4, GL, .06, .15); for (const [a, b] of [[510.1, 513.5], [514.6, 518.3]]) fW(a, b, 0, .9, 0xdfe8f2, .4, .1);   // (glass over blue-and-white tile planter walls)
  for (let y = 4.3; y < 8.8; y += .3) fW(511.8, 516.6, y, y + .2, WD, .12, .05); signW(514.2, 6.4, 3.6, 1.1, 'Pacific Catch', '#7a5535', '#ffffff', 180, .2);
  fE(519.4, -815.5, -806.5, 4.6, 8.3, 0x1e4a85, .15); signE(519.4, -811, 6.45, 8, 2.2, 'Pacific Catch', '#1e4a85', '#ffffff', 200, .18);
  for (let k = 0; k < 4; k++) fE(519.4, -816.8 + k*3.2, -815.6 + k*3.2, 0, 3.4, NAVY, .25);
  palmAt(511.5, -811, 4.5); palmAt(516.2, -812, 5);   // (palms in the patio)
  for (const s of [492, 503, 512]) palmAt(s, -819.4, 11);   // the three tall fan palms in the sidewalk
  // ---- across 2nd St: Hillstone, then the cream building ----
  G = landH(566, -818); TW = -817.6; const T1 = -771, BR = 0xa0503a, LV = 0x7a5a40, CR = 0xe4dccd, CR2 = 0xd6cdbb;
  bx(543.6, 556.5, TW, T1, 0, 8.6, BR); bx(543.5, 556.6, TW - .05, T1 + .05, 8.6, 9.0, 0x6d4a3a);   // Hillstone: red-brown brick
  for (let k = 0; k < 4; k++){ const a = 544.4 + k*3; fW(a, a + 2.2, .3, 7.8, 0x24282b, .1); fW(a + 1.08, a + 1.12, .3, 7.8, 0x5a4a3a, .14); fW(a, a + 2.2, 3.9, 4.0, 0x5a4a3a, .14); }
  for (let k = 0; k < 4; k++){ const a = TW + 1 + k*2.8; fWst(543.6, a, a + 2, .3, 7.8, 0x24282b, .1); }
  for (let y = 5.2; y < 8.4; y += .35){ fW(543.6, 556.5, y, y + .22, LV, .08, .9); fWst(543.6, TW, TW + 12, y, y + .22, LV, .08, .9); }   // the screen of louvers out in front
  for (const u of [543.8, 556]) fW(u, u + .3, 5.2, 8.4, LV, .9);
  signW(550, 6.8, 4.4, .8, 'HILLSTONE', '#7a5a40', '#e2c48a', 220, 1.05); bx(544, 556, TW - .9, TW - .3, 0, .7, 0x3c6b34);   // (bronze letters, a low hedge)
  bx(556.5, 589.4, TW, T1, 0, 11.6, CR); bx(556.4, 589.5, TW - .3, T1, 11.2, 11.6, 0x6b6b66);   // the cream building, a dark cornice
  const tower = 571.5; bx(tower - 2, tower + 2, TW - .3, TW + 1, 0, 12.6, null, std(0x2f5a52, .15, .4)); const cy = new THREE.Mesh(new THREE.CylinderGeometry(2, 2, 12.6, 18, 1, false, Math.PI/2, Math.PI), std(0x2f5a52, .15, .4)); cy.position.set(...P3(tower, TW - .3, G + 6.3)); grp.add(cy);   // the curved green glass stair tower
  for (const [a, b] of [[557, tower - 2.4], [tower + 2.4, 589]]){
    for (let u = a + .3; u < b - 1; u += 1.7) fW(u, u + .9, 10.2, 10.9, CR2, .25);   // (the notches under the cornice)
    const n = Math.round((b - a)/2.7), w = (b - a)/n; for (let k = 0; k < n; k++){ const u = a + k*w + .4; fW(u, u + w - .8, 6.1, 9.1, 0x2a3a46, .1); fW(u - .1, u + w - .7, 5.95, 6.1, 0x55585a, .3); fW(u + w/2 - .6, u + w/2 - .2, 5.4, 6.0, 0x7fa79a, .5); }   // tall single-pane windows on sills, little sage sun-fins
    for (let y = 1.2; y < 11; y += 1.5) fW(a, b, y, y + .04, CR2, .03);
    fW(a + .2, b - .2, .25, 4.1, GL, .1); fW(a, b, 4.1, 4.3, 0x3a3a38, 1.6); fW(a + .2, b - .2, 4.6, 5.3, GL, .08); }   // glass shops under a thin flat canopy, a row of glass over it
  signW(564.5, 5.0, 3.6, 1.1, "Wally's", '#1f4d34', '#ffffff', 300, .14); signW(564.5, 4.2, 6, .3, 'FINE WINES & GOURMET FOODS', '#3a3a38', '#ffffff', 110, 1.62);
  for (let u = 558; u < 569; u += 1.6) bx(u, u + 1.2, TW - 2.6, TW - 2, 0, 1, 0x2f5a2c);   // (Wally's patio: boxwood in black planters)
  signW(580.5, 4.95, 3, .7, 'FOR LEASE', '#e8e4dc', '#6a6a6a', 220, .14);   // (the old California Pizza Kitchen, for lease since 2025)
  palmAt(tower + 3, TW - 2.4, 12);
  /* the north side, 2nd to 3rd (Commons '233 Wilshire Boulevard, Santa Monica' Mar 2025 and 2009, Douglas Emmett's photos): the SeaRise Office
     Tower (233, 1976), nine floors of dark blue-grey reflective glass with a dark spandrel band at every floor and the corner at 3rd cut back on
     the angle, over a grass berm with big spreading ficus trees, tall fan palms and a low stone sign; and 201 Wilshire (1948), two floors of cream
     stucco with a dark ribbon window upstairs, grey metal barrel roofs, the green glass barrel skylight over its atrium and a brick entry block */
  { const s0 = 595.8, s1 = 635.2, t0 = -907, t1 = -855, sc = (s0 + s1)/2, tc = (t0 + t1)/2, base = landH(615, -856), FH = 4.6, NF = 9;
    const P = [[s0, t1], [621, t1], [s1, t1 - 14], [s1, t0 + 3], [s1 - 3, t0], [s0, t0]];
    const ext = (pts, y0, h, m, grow = 0) => { const sh = new THREE.Shape(); pts.forEach(([u, v], i) => { const x = (u - sc)*(1 + grow), y = -(v - tc)*(1 + grow); i ? sh.lineTo(x, y) : sh.moveTo(x, y); }); const ge = new THREE.ExtrudeGeometry(sh, { depth: h, bevelEnabled: false }); ge.rotateX(-Math.PI/2); const me = new THREE.Mesh(ge, m); me.position.set(...P3(sc, tc, base + y0)); grp.add(me); return me; };
    ext(P, 0, NF*FH + .6, std(0x56677e, .12, .55)); for (let k = 0; k < NF; k++) ext(P, k*FH + 3.1, 1.5, std(0x232a36, .3, .3), .004); ext(P, NF*FH, 1.3, std(0x232a36, .3, .3), .004);
    const G0 = std(0x3a3f44, .6), GR = std(0x5f8f3f, .9); bx(600, 620, t1 + .1, t1 + 1.5, 0, .5, 0xa9a49a); G = base;
    const ficus = (s, t, r) => { const tr = new THREE.Mesh(new THREE.CylinderGeometry(.35, .5, 4, 7), mat(0x8d8a82)); tr.position.set(...P3(s, t, landH(s, t) + 2)); grp.add(tr); for (const [dx, dy, dz, k] of [[0, 5, 0, 1], [r*.5, 4.4, r*.3, .8], [-r*.5, 4.6, -r*.2, .8], [r*.2, 5.2, -r*.5, .75]]){ const c = new THREE.Mesh(new THREE.IcosahedronGeometry(r*k, 1), mat(0x3f7a32)); c.position.set(...P3(s + dx, t + dz, landH(s, t) + dy)); grp.add(c); } };
    const berm = new THREE.Mesh(new THREE.BoxGeometry(13, .8, 12), mat(0x5f8f3f)); berm.position.set(...P3(641, -852, landH(641, -852) + .2)); berm.rotation.y = Math.PI/4; grp.add(berm);
    for (const [s, t, r] of [[600, -852.5, 3.2], [610, -852.5, 3.4], [622, -853, 3], [633, -849, 3.6], [640, -858, 3.2]]) ficus(s, t, r);
    for (const s of [597, 605, 615, 627]) palmAt(s, -851.2, 13);
    const mon = bx(641.5, 644.5, -850.2, -849.4, 0, 1, 0xe3dccb); mon.position.y = landH(643, -850) + .5; }
  { const s0 = 553.2, s1 = 589.6, t0 = -877.8, t1 = -845.4, H = 8.4; G = landH(570, -845); TW = t1;   // 201 Wilshire
    const fN = (a, b, y0, y1, hex, dep = .12, out = 0) => bx(a, b, t1 + out, t1 + out + dep, y0, y1, hex);   // (a slab on its Wilshire face, out toward bigger t)
    fN(s0 + 4, s1 - 6, 5.3, 6.9, 0x2a3540, .1); fN(s0 + 4, s1 - 6, 6.9, 7.0, 0xd6d0c4, .14); fN(s0, s1, H - .2, H + .05, 0xd6d0c4, .2);
    bx(s1 - 5, s1, t1, t1 + 2.4, 0, 6, 0x6b3a2e); bx(s1 - 3.6, s1 - 1.4, t1 + 2.4, t1 + 2.45, 0, 2.6, 0x1e1e1e); bx(s0 + 2, s1 - 6, t1 + .1, t1 + 1.1, 0, .7, 0x6b3a2e);   // the brick entry block, a brick planter wall
    for (let s = s0 + 2.6; s < s1 - 6.5; s += 1.4){ const ag = new THREE.Mesh(new THREE.ConeGeometry(.45, .7, 6), mat(0x7a9a6a)); ag.position.set(...P3(s, t1 + .6, G + 1.05)); grp.add(ag); }
    { const c = new THREE.Mesh(new THREE.CylinderGeometry((s1 - s0 - 11)/2, (s1 - s0 - 11)/2, t1 - t0 - 4, 18, 1, false, Math.PI/2, Math.PI), mat(0x8e959c)); c.rotation.x = Math.PI/2; c.scale.z = .3; c.position.set(...P3(s0 + 9 + (s1 - s0 - 11)/2, (t0 + t1)/2, G + H - .2)); grp.add(c); }   // the grey metal barrel roof
    { const m = std(0x5fa08a, .2, .3); m.transparent = true; m.opacity = .85; const c = new THREE.Mesh(new THREE.CylinderGeometry(3, 3, 6, 16, 1, false, 0, Math.PI), m); c.rotation.z = Math.PI/2; c.scale.x = .6; c.position.set(...P3(s0 + 4.6, (t0 + t1)/2, G + H - .1)); grp.add(c); } }   // (the green glass skylight over the atrium)
  g.add(grp); mergeStatic(grp); }

export function buildCalN(g, P3){ const grp = new THREE.Group(), M = {}, mat = (hex, r = .8, m = 0) => M[hex + ':' + r + ':' + m] || (M[hex + ':' + r + ':' + m] = std(hex, r, m));
  let G = 0;
  const bx = (s0, s1, t0, t1, y0, y1, hex, m) => { const me = new THREE.Mesh(new THREE.BoxGeometry(Math.abs(s1 - s0), y1 - y0, Math.abs(t1 - t0)), m || mat(hex)); me.position.set(...P3((s0 + s1)/2, (t0 + t1)/2, G + (y0 + y1)/2)); grp.add(me); return me; };
  const at = (geo, hex, s, t, y) => { const me = new THREE.Mesh(geo, mat(hex)); me.position.set(...P3(s, t, G + y)); grp.add(me); return me; };
  const sign = (s, t, y, w, h, text, bg, fg, size, ry = 0) => { const sg = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: labelTex(text, bg, fg, 1024, Math.round(1024*h/w), size) })); sg.position.set(...P3(s, t, G + y)); sg.rotation.y = ry; grp.add(sg); return sg; };
  const palmAt = (s, t, h) => { const p = palm(h); p.position.set(...P3(s, t, landH(s, t))); grp.add(p); };
  const shrub = (s, t, r, hex = 0x3f6a34) => { const me = at(new THREE.IcosahedronGeometry(r, 0), hex, s, t, r*.7); me.scale.y = .8; };
  const GL = 0x2c3a44, RAIL = 0x2b2b2b;
  const rail = (s0, s1, t, y, hex = RAIL) => { bx(s0, s1, t - .03, t + .03, y + .95, y + 1.02, hex); for (let s = s0; s <= s1 + .01; s += .14) bx(s - .012, s + .012, t - .012, t + .012, y, y + .95, hex); };
  // ---- 123 California: front on California (t -1061), side on 2nd St (s 517.4) ----
  { const s0 = 474.6, s1 = 517.4, T = -1061, OL = 0x7c7b68, WH = 0xf1efe8; G = landH((s0 + s1)/2, T);
    const fC = (a, b, y0, y1, hex, dep = .12, out = 0) => bx(a, b, T + out, T + out + dep, y0, y1, hex);
    const fS = (a, b, y0, y1, hex, dep = .12, out = 0) => bx(s1 + out, s1 + out + dep, a, b, y0, y1, hex);
    for (const y of [2.1, 5.0, 7.9]) for (let s = s0 + 1.6; s < s1 - 1; s += 3.1){ fC(s, s + 1.2, y, y + 1.3, GL, .08); fC(s - .06, s + 1.26, y - .06, y + 1.36, WH, .05, .02); }   // small punched windows, white frames
    for (const y of [2.1, 5.0, 7.9]) for (let t = -1103; t < -1062.5; t += 3.1) if (!(t > -1089 && t < -1081) && !(t > -1073 && t < -1065)){ fS(t, t + 1.2, y, y + 1.3, GL, .08); fS(t - .06, t + 1.26, y - .06, y + 1.36, WH, .05, .02); }   // (and on the 2nd St side)
    fC(s0 - .1, s1 + .1, 10.9, 11.3, 0x6e6d5c, .15);   // (the flat roof's edge)
    const balc = (a, b, y, face) => { const d = 1.2; if (face === 'C'){ bx(a, b, T, T + d, y, y + .22, WH); at(new THREE.CylinderGeometry(d/2, d/2, .22, 14), WH, a, T + d/2, y + .11); at(new THREE.CylinderGeometry(d/2, d/2, .22, 14), WH, b, T + d/2, y + .11); rail(a - .4, b + .4, T + d, y + .22, 0x3a3a36); fC(a, b, y + .22, y + 2.5, GL, .06, .02); }
      else { bx(s1, s1 + d, a, b, y, y + .22, WH); at(new THREE.CylinderGeometry(d/2, d/2, .22, 14), WH, s1 + d/2, a, y + .11); at(new THREE.CylinderGeometry(d/2, d/2, .22, 14), WH, s1 + d/2, b, y + .11); bx(s1 + d - .03, s1 + d + .03, a - .4, b + .4, y + 1.17, y + 1.24, 0x3a3a36); for (let t = a - .4; t <= b + .4; t += .14) bx(s1 + d - .012, s1 + d + .012, t - .012, t + .012, y + .22, y + 1.17, 0x3a3a36); fS(a, b, y + .22, y + 2.5, GL, .06, .02); } };
    for (const y of [1.6, 4.5, 7.4]){ balc(s0 + 22, s0 + 28, y, 'C'); balc(s0 + 30, s0 + 36, y, 'C'); balc(-1072, -1066, y, 'S'); balc(-1088, -1082, y, 'S'); }   // the curved balconies in stacked pairs, off-center
    sign((s0 + s1)/2 - 10, T + .14, 2.6, 4.6, .6, 'One Two Three California', '#7c7b68', '#f1efe8', 90);
    fC(s0 + 4, s0 + 9, 0, 2.2, 0x1e2022, .1); for (let s = s0 + 4.1; s < s0 + 9; s += .15) fC(s, s + .03, 0, 2.2, 0x555555, .05, .1);   // the gated garage ramp
    fC(s0 + 16, s0 + 19, 0, 2.6, GL, .1); fC(s0 + 15.8, s0 + 19.2, 2.6, 2.8, WH, .6);   // the glass lobby entry
    for (const [a, b] of [[s0 + 9.5, s0 + 15.6], [s0 + 19.4, s1 - .5]]){ bx(a, b, T + .3, T + 1.1, 0, .8, 0xb9a98e); for (let y = .1; y < .8; y += .17) bx(a, b, T + 1.1, T + 1.13, y, y + .03, 0x8f8068); for (let s = a + .6; s < b - .3; s += 1.1) shrub(s, T + .7, .45, 0x4b7a3c); }   // the stacked-stone planter wall
    for (const s of [s0 + 6, s0 + 20, s0 + 34]) palmAt(s, T + 5, 14); }
  // ---- The Pergola (211): corner of 2nd St ----
  { const s0 = 549.0, s1 = 588.8, T = -1063.6, TN = 0xd6bf9c, DK = 0x8a7458; G = landH((s0 + s1)/2, T);
    const fC = (a, b, y0, y1, hex, dep = .12, out = 0) => bx(a, b, T + out, T + out + dep, y0, y1, hex);
    const fW = (a, b, y0, y1, hex, dep = .12, out = 0) => bx(s0 - out - dep, s0 - out, a, b, y0, y1, hex);
    fC(s0 - .05, s1 + .05, 0, 1.2, DK, .14); fW(-1088.8, T + .05, 0, 1.2, DK, .14);   // the darker stucco base
    for (let k = 0; k < 5; k++){ const y = 2 + k*3.2; for (const s of [s0 + 9, s0 + 13, s0 + 24, s0 + 28, s0 + 32, s1 - 3]){ fC(s, s + 1.5, y, y + 1.6, GL, .08); fC(s - .07, s + 1.57, y - .07, y + 1.67, 0xece4d4, .05, .02); }
      for (const t of [-1085, -1080, -1075]){ fW(t, t + 1.5, y, y + 1.6, GL, .08); fW(t - .07, t + 1.57, y - .07, y + 1.67, 0xece4d4, .05, .02); }
      bx(s0 - 1.3, s0 + 6, T - 1, T + 1.3, y - .35, y - .15, TN); rail(s0 - 1.3, s0 + 6, T + 1.3, y - .15); bx(s0 - 1.33, s0 - 1.27, T - 1, T + 1.3, y + .8, y + .87, RAIL); fC(s0 + .5, s0 + 5.5, y - .15, y + 2.2, GL, .06, .02);   // the stacked corner balconies with dark rails
      bx(s1 - 9, s1 - 4, T, T + 1.2, y - .35, y - .15, TN); rail(s1 - 9, s1 - 4, T + 1.2, y - .15); fC(s1 - 8.6, s1 - 4.4, y - .15, y + 2.2, GL, .06, .02); }
    fC(s0 - .1, s1 + .1, 18.6, 19, 0xc9b190, .25);
    { const bs = s0 + 18.5, R = 2.1; const by = at(new THREE.CylinderGeometry(R, R, 15.2, 20, 1, false, -Math.PI/2, Math.PI), TN, bs, T, 2.9 + 7.6); by.rotation.y = 0;   // the round bay up the middle, its arched hood on top
      for (let k = 0; k < 5; k++){ const y = 3.4 + k*3.2; const w = at(new THREE.CylinderGeometry(R + .03, R + .03, 1.5, 20, 1, true, -Math.PI/3, Math.PI*2/3), GL, bs, T, y); w.material = mat(GL); }
      const hd = at(new THREE.SphereGeometry(R + .25, 18, 8, -Math.PI/2, Math.PI, 0, Math.PI/2), 0xc9b190, bs, T, 18.1); hd.scale.y = .8;
      for (const d of [-2.2, 2.2]) at(new THREE.CylinderGeometry(.22, .25, 2.7, 10), 0xe8dcc4, bs + d, T + 2.6, 1.35);   // the entry's columns
      bx(bs - 2.6, bs + 2.6, T, T + 2.9, 2.7, 2.95, 0xe8dcc4); sign(bs, T + 2.92, 2.82, 3.4, .32, 'PERGOLA', '#e8dcc4', '#6d5a3f', 150); fC(bs - 1.4, bs + 1.4, 0, 2.6, 0x3a2e24, .1, .05); }
    fC(s1 - 7.5, s1 - .5, 0, 2.5, 0x1b1c1e, .12); bx(s1 - 8, s1 - 7.5, T, T + 3, 0, .7, 0xb9ad98); bx(s1 - .5, s1, T, T + 3, 0, .7, 0xb9ad98);   // the garage ramp down at the side
    for (const [a, b] of [[s0 + 1, s0 + 14], [s0 + 23, s1 - 9]]){ bx(a, b, T + 1, T + 3.2, 0, .6, 0xc8b8a0); for (let s = a + 1.2; s < b - .5; s += 2.6) palmAt(s, T + 2.1 + (s*1.7 % 1)*.6, 6.5 + (s*3.1 % 1)*3); }   // raised planters, a grove of king palms
    for (const s of [s0 + 15.2, s0 + 21.8]){ at(new THREE.CylinderGeometry(.35, .22, .6, 10), 0xe9e4da, s, T + 3.6, .3); shrub(s, T + 3.6, .35, 0xb04a6a); } }
  // ---- the 2008 building: white, glass balconies in dark frames, a curved metal roof ----
  { const s0 = 598.4, s1 = 609.8, t0 = -1086.6, T = -1066.4, H = 12.2; G = landH((s0 + s1)/2, T);
    for (let k = 0; k < 4; k++){ const y = .9 + k*2.95; bx(s0 + 1, s1 - 1, T, T + 1.3, y - .2, y, 0xe4e4e0); bx(s0 + 1, s1 - 1, T + 1.25, T + 1.3, y, y + 1.05, 0x9fc2c8).material = (() => { const m = std(0x9fc2c8, .1, .2); m.transparent = true; m.opacity = .5; return m; })(); bx(s0 + .9, s1 - .9, T + 1.24, T + 1.32, y + 1.05, y + 1.12, 0x222222); bx(s0 + 1.5, s1 - 1.5, T, T + .1, y, y + 2.4, GL); }
    { const c = new THREE.Mesh(new THREE.CylinderGeometry((s1 - s0)/2, (s1 - s0)/2, T - t0, 18, 1, false, Math.PI/2, Math.PI), mat(0x9ea4a8, .5, .4)); c.rotation.x = Math.PI/2; c.scale.z = .32; c.position.set(...P3((s0 + s1)/2, (t0 + T)/2, G + H)); grp.add(c); } }   // (the standing-seam barrel roof)
  // ---- the 1922 bungalow: salmon stucco, red tile cap, teal door up concrete steps ----
  { const s0 = 612.2, s1 = 623.8, T = -1064.4, H = 4.4; G = landH((s0 + s1)/2, T);
    bx(s0 - .1, s1 + .1, T - .1, T + .25, H, H + .18, 0xa94b32); bx(s0 - .1, s0 + .2, -1077.8, T, H, H + .18, 0xa94b32); bx(s1 - .2, s1 + .1, -1077.8, T, H, H + .18, 0xa94b32);
    bx(s0 + 2, s0 + 3.1, T, T + .1, .7, 2.9, 0x1f8a86); bx(s0 + 2.3, s0 + 2.8, T + .1, T + .14, 2.1, 2.6, 0xbfe0e8); for (let k = 0; k < 4; k++) bx(s0 + 1.7, s0 + 3.4, T + .1 + k*.35, T + .45 + k*.35, 0, .7 - k*.175, 0xbcb8b0);
    bx(s1 - 5, s1 - 2, T, T + .08, 1.2, 2.6, GL); }
  // ---- 231 California on the 3rd St corner: pale stucco, hipped roof with wide eaves ----
  for (const [s0, s1, t0, t1] of [[627.2, 640.6, -1075.8, -1061], [627.6, 640.4, -1086.8, -1075.8]]){ G = landH((s0 + s1)/2, (t0 + t1)/2); const H = 6.2;
    const rf = new THREE.Mesh(new THREE.ConeGeometry(Math.hypot(s1 - s0, t1 - t0)/2 + .9, 2.1, 4, 1), mat(0xc3c6c6)); rf.rotation.y = Math.PI/4; rf.scale.set((s1 - s0 + 1.6)/(t1 - t0 + 1.6), 1, 1); rf.position.set(...P3((s0 + s1)/2, (t0 + t1)/2, G + H + 1.05)); grp.add(rf); }
  { const s0 = 627.2, s1 = 640.6, T = -1061; G = landH((s0 + s1)/2, T);
    const fC = (a, b, y0, y1, hex, dep = .1, out = 0) => bx(a, b, T + out, T + out + dep, y0, y1, hex);
    fC(s0 + 1, s0 + 4.6, 3.6, 5.3, GL); fC(s0 + .9, s0 + 4.7, 3.5, 5.4, 0xffffff, .05, .02); for (const a of [s0 + 2.2, s0 + 3.4]) fC(a, a + .05, 3.6, 5.3, 0xffffff, .03, .1);   // the sliding windows
    fC(s0 + 5.4, s0 + 6.5, 3.8, 5.2, GL); fC(s1 - 5, s1 - .6, 3.4, 5.6, 0xf6f6f4, .05, .02); fC(s1 - 4.8, s1 - .8, 3.5, 5.4, GL, .06, .05); rail(s1 - 5, s1 - .6, T + .35, 3.25, 0xffffff); bx(s1 - 5, s1 - .6, T, T + .35, 3.15, 3.25, 0xf6f6f4);   // the white-railed balcony at the 3rd St end
    fC(s0 + 4.2, s0 + 7.4, 1, 2.8, GL); fC(s0 + 4.1, s0 + 7.5, .9, 2.9, 0xffffff, .05, .02);   // the picture window
    const dc = s0 + 9.1; fC(dc - .5, dc + .5, .4, 2.6, 0x1d2c66, .1, .02); for (const d of [-.85, .85]) bx(dc + d - .04, dc + d + .04, T + .9 - .04, T + .9 + .04, .4, 2.9, 0xffffff); bx(dc - .95, dc + .95, T, T + 1, 2.9, 3.0, 0xffffff); for (let a = dc - .8; a < dc + .85; a += .18) bx(a, a + .03, T + .88, T + .92, .5, 2.9, 0xffffff);   // the navy door under a white lattice canopy
    for (let k = 0; k < 3; k++) bx(dc - .8, dc + .8, T + 1 + k*.3, T + 1.3 + k*.3, 0, .4 - k*.13, 0xbcb8b0);
    for (const s of [s0 + 2.4, s1 - 2.6]){ const p = at(new THREE.IcosahedronGeometry(1.4, 0), 0x355a30, s, T + 2.2, 1.6); p.scale.set(1, 1.1, .9); }   // the big pine shrubs on the lawn
    for (const s of [s0 + 6, s0 + 11.5]) shrub(s, T + .8, .5, 0x4f7f3a); palmAt(s1 - 1, T - 1, 16); }
  g.add(grp); mergeStatic(grp); }

export function buildOcean1500(g, P3){ const grp = new THREE.Group(), M = {}, mat = (hex, r = .8, m = 0) => M[hex + ':' + r + ':' + m] || (M[hex + ':' + r + ':' + m] = std(hex, r, m));
  let G = 0;
  const bx = (s0, s1, t0, t1, y0, y1, hex, m) => { const me = new THREE.Mesh(new THREE.BoxGeometry(Math.abs(s1 - s0), y1 - y0, Math.abs(t1 - t0)), m || mat(hex)); me.position.set(...P3((s0 + s1)/2, (t0 + t1)/2, G + (y0 + y1)/2)); grp.add(me); return me; };
  const at = (geo, hex, s, t, y) => { const me = new THREE.Mesh(geo, mat(hex)); me.position.set(...P3(s, t, G + y)); grp.add(me); return me; };
  const sign = (s, t, y, w, h, text, bg, fg, size, ry) => { const sg = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: labelTex(text, bg, fg, 1024, Math.round(1024*h/w), size) })); sg.position.set(...P3(s, t, G + y)); sg.rotation.y = ry; grp.add(sg); return sg; };
  const palmAt = (s, t, h) => { const p = palm(h); p.position.set(...P3(s, t, landH(s, t))); grp.add(p); };
  const hip = (s0, s1, t0, t1, y, rise, hex) => { const r = new THREE.Mesh(new THREE.ConeGeometry(Math.hypot(s1 - s0, t1 - t0)/2, rise, 4, 1), mat(hex, .5, .3)); r.rotation.y = Math.PI/4; r.scale.set((s1 - s0)/(t1 - t0), 1, 1); r.position.set(...P3((s0 + s1)/2, (t0 + t1)/2, G + y + rise/2)); grp.add(r); };
  const GL = 0x26323b, W = 0xf3f0ea, OW = -Math.PI/2;
  const fO = (S, a, b, y0, y1, hex, dep = .12, out = 0) => bx(S - out - dep, S - out, a, b, y0, y1, hex);   // a slab on an Ocean Ave face (out toward smaller s)
  // ---- Palisades Promenade ----
  { const s0 = 418.8, s1 = 518.2, t0 = -195.6, t1 = -161.0, H = 18.6, BR = 0x9a4b34, CAN = 0x3a3c3e; G = landH(s0, (t0 + t1)/2);
    const fB = (a, b, y0, y1, hex, dep = .12, out = 0) => bx(a, b, t0 - out - dep, t0 - out, y0, y1, hex);   // (on the Broadway face)
    for (let k = 0; k < 4; k++){ const y = 4.9 + k*3.4; for (let t = t0 + 2; t < t1 - 3; t += 6.4){ fO(s0, t, t + 4.6, y, y + 1.9, GL, .1, .02); fO(s0, t - .15, t + 4.75, y - .2, y - .05, 0xdedad2, .35); }
      for (let s = s0 + 11; s < s1 - 26; s += 6.6){ fB(s, s + 4.8, y, y + 1.9, GL, .1, .02); fB(s - .15, s + 4.95, y - .2, y - .05, 0xdedad2, .35); } }
    for (let s = s1 - 24; s < s1 - 10; s += 3.2){ fB(s, s + 1.8, 11.6, 17, GL, .1); at(new THREE.CircleGeometry(.9, 14, 0, Math.PI), GL, s + .9, t0 - .14, 17).rotation.y = Math.PI; }   // the tall arched windows high on Broadway
    for (const [a, b] of [[s0, s0 + 10], [s1 - 9, s1]]){ const tb = [t0, t0 + 9]; bx(a, b, tb[0], tb[1], H, H + 3.2, W); fB(a + 2, b - 2, H + .8, H + 2.6, GL, .1); hip(a - .3, b + .3, tb[0] - .3, tb[1] + .3, H + 3.2, 2.2, 0x71857c); }   // the square towers, copper hip roofs
    fO(s0, t0, t1, H - .3, H + .2, 0xdedad2, .3); fB(s0, s1, H - .3, H + .2, 0xdedad2, .3);
    // Meat on Ocean round the corner: red-brick piers, glass, a low brick patio wall, the dark canopy band
    fO(s0, t0, t1 - 8, 0, 3.6, GL, .1); fB(s0, s0 + 30, 0, 3.6, GL, .1);
    for (let t = t0; t < t1 - 8; t += 4.6) fO(s0, t, t + .9, 0, 3.8, BR, .7); for (let s = s0; s < s0 + 30; s += 4.6) fB(s, s + .9, 0, 3.8, BR, .7);
    fO(s0, t0, t1 - 8, 3.6, 4.4, CAN, 1.2); fB(s0 - 1.2, s0 + 30, 3.6, 4.4, CAN, 1.2); fO(s0, t0 + 1, t1 - 9, 0, .9, BR, .3, 1.4);
    sign(s0 - 1.35, t0 + 8, 4, 3, .6, 'MEAT', '#2a1a18', '#ff3b2f', 300, OW); sign(s0 + 8, t0 - 1.35, 4, 3, .6, 'MEAT', '#2a1a18', '#ff3b2f', 300, Math.PI);
    { const bl = at(new THREE.BoxGeometry(1.8, .9, .7), 0x2a2522, s0 - 2, t0 - 2, 1.1); at(new THREE.BoxGeometry(.5, .5, .5), 0x2a2522, s0 - 2.9, t0 - 2, 1.5); for (const [a, b] of [[-.7, -.25], [-.7, .25], [.7, -.25], [.7, .25]]) at(new THREE.CylinderGeometry(.08, .08, .65, 6), 0x2a2522, s0 - 2 + a, t0 - 2 + b, .33); bl.rotation.y = 0; }   // (the dark bull at the corner)
    fB(s1 - 16, s1, 0, 3.4, GL, .1); sign(s1 - 8, t0 - .14, 4.1, 5.5, .55, 'WELLS FARGO', '#f3f0ea', '#e2a414', 160, Math.PI);
    for (const t of [t0 + 14, t1 - 4]) palmAt(s0 - 5, t, 13); }
  // ---- Ivy at the Shore (1535) ----
  { const s0 = 417.6, t0 = -104.0, t1 = -77.4, H = 8.2, SG = 0xa8bfa0; G = landH(s0, (t0 + t1)/2);
    fO(s0, t0, t1, H - 1.3, H - .4, 0xcfe0c8, .1); for (let t = t0 + .3; t < t1; t += .6){ fO(s0, t, t + .08, H - 1.3, H - .4, SG, .06, .1); } fO(s0, t0, t1, H - .4, H, 0xe9e0cc, .25);   // the pale green fretwork frieze
    for (let t = t0 + 2; t < t1 - 2; t += 3.6){ fO(s0, t, t + 1.3, 4.4, 6.1, GL, .08); fO(s0, t - .6, t - .05, 4.4, 6.1, SG, .06, .05); fO(s0, t + 1.35, t + 1.9, 4.4, 6.1, SG, .06, .05); }   // windows with sage shutters
    sign(s0 - .14, t0 + 2, 5.2, 1.4, .45, '1535', '#f0e8d6', '#6d7f66', 220, OW);
    { const gm = std(0xbcd6d8, .1, .1); gm.transparent = true; gm.opacity = .45; fO(s0, t0 + 1, t1 - 1, .5, 3.2, 0xbcd6d8, .08, 2.6).material = gm; }   // the glassed veranda,
    for (let t = t0 + 1; t <= t1 - .9; t += 2.45) fO(s0, t, t + .15, 0, 3.2, 0x3f6b4a, .15, 2.6);   //   its green posts
    { const aw = bx(s0 - 3.4, s0, t0 + .8, t1 - .8, 3.25, 3.4, 0xf4efe2); aw.rotation.z = -.12; } fO(s0, t0 + 1, t1 - 1, 0, .5, 0xd9cdb5, .4, 2.6);   //   under the long cream awning
    for (let t = t0 + 1.5; t < t1 - 1; t += 1.3){ const b = at(new THREE.IcosahedronGeometry(.45, 0), t % 2.6 < 1.3 ? 0xc2307a : 0x4c7d3a, s0 - 3.1, t, .7); b.scale.y = .8; }   // bougainvillea and roses in the planter
    for (const t of [t0 + 8, t1 - 8]) palmAt(s0 - 5, t, 14); }
  // ---- 1541-1551 Ocean: dusty pink, green awnings, Red O and Fogo de Chao ----
  { const s0 = 417.2, t0 = -73.6, t1 = -13.6, H = 10.8, GR = 0x2f5a44; G = landH(s0, (t0 + t1)/2);
    for (const y of [4.3, 7.4]) for (let t = t0 + 4; t < t1 - 2; t += 4.2){ const bal = (t*7 | 0) % 3 === 0; fO(s0, t, t + 2.4, y, y + 2, GL, .1); if (bal){ fO(s0, t - .2, t + 2.6, y, y + .06, 0x1d1d1d, .9); for (let u = t - .2; u <= t + 2.6; u += .15) fO(s0, u, u + .025, y, y + 1, 0x1d1d1d, .025, .85); fO(s0, t - .2, t + 2.6, y + 1, y + 1.05, 0x1d1d1d, .9); }
      const aw = bx(s0 - 1, s0, t - .1, t + 2.5, y + 2, y + 2.15, GR); aw.rotation.z = -.5; }   // windows under green awnings, some recessed balconies with black rails
    fO(s0, t0, t1, H - .3, H, 0xd8b0aa, .3); bx(s0 + 4, s0 + 20, t0 + 4, t1 - 4, H, H + 2.6, 0xe6c2bd);   // the cornice, the stepped-back top
    { const c = at(new THREE.CylinderGeometry(2.2, 2.2, .2, 16, 1, false, 0, Math.PI), 0x3a3030, s0 - .1, t0 + 3, 2.4); c.rotation.z = Math.PI/2; fO(s0, t0 + .8, t0 + 5.2, 0, 2.4, 0x1c1c1c, .1); }   // the arched garage way in by Ivy
    fO(s0, t0 + 6, -38, 0, 3.4, GL, .1); fO(s0, t0 + 6, -38, 3.4, 4.0, 0x2a2a2a, 1.1);
    sign(s0 - 1.12, -55, 3.7, 3.4, .5, 'CANTINA', '#2a2a2a', '#f4efe6', 190, OW); sign(s0 - 1.12, -46, 3.7, 2.2, .5, 'RED O', '#2a2a2a', '#e8342a', 240, OW);
    { const n = sign(s0 - 1.3, -60, 5.2, .5, 2.4, 'CANTINA', '#c62828', '#ffe082', 120, OW); n.rotation.z = Math.PI/2; }
    // Fogo de Chao's pavilion on the Colorado corner: black steel and glass under a louvered pergola, white letters on the black fascia
    { const p0 = s0 - 3, p1 = s0 + 22, q0 = -36, q1 = t1 + 3; for (let t = q0; t <= q1; t += 3) bx(p0, p0 + .22, t, t + .22, 0, 4.2, 0x141414); for (let s = p0; s <= p1; s += 3.1) bx(s, s + .22, q1 - .22, q1, 0, 4.2, 0x141414);
      const gm = std(0x9fb4bc, .1, .2); gm.transparent = true; gm.opacity = .4; bx(p0 + .05, p0 + .15, q0, q1, .1, 3.6, null, gm); bx(p0, p1, q1 - .15, q1 - .05, .1, 3.6, null, gm);
      bx(p0 - .1, p1, q0, q1 + .1, 3.6, 4.4, 0x141414); for (let t = q0 + .4; t < q1; t += .5) bx(p0 + .3, s0, t, t + .12, 4.2, 4.4, 0x2b2b2b);
      sign(p0 - .13, (q0 + q1)/2, 4, 9, .7, 'FOGO DE CHÃO', '#141414', '#ffffff', 115, OW); sign((p0 + p1)/2, q1 + .13, 4, 9, .7, 'FOGO DE CHÃO', '#141414', '#ffffff', 115, 0);
      const lm = new THREE.MeshBasicMaterial({ color: 0xffe2a0 }); for (let s = p0 + 1; s < p1; s += 1.2) bx(s, s + .1, q1 + .6, q1 + .7, 3.9, 4.0, null, lm); }
    for (const t of [-64, -30]) palmAt(s0 - 5, t, 15); }
  g.add(grp); mergeStatic(grp); }

export function buildReedPark(g, P3, inst){ const grp = new THREE.Group(), R = mulberry(1133);
  const flat = (s0, t0, s1, t1, m, lift, alongT) => { const P = [[s0, t0], [s1, t0], [s1, t1], [s0, t1]], v = [], uv = alongT ? [0, 0, 1, 0, 1, 1, 0, 1] : [0, 0, 0, 1, 1, 1, 1, 0];
    for (const [s, t] of P) v.push(...P3(s, t, landH(s, t) + lift)); const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); geo.setIndex([0, 1, 2, 0, 2, 3]); geo.computeVertexNormals(); grp.add(new THREE.Mesh(geo, m)); };
  const bx = (a, b, c, d, y0, y1, m) => { const me = new THREE.Mesh(new THREE.BoxGeometry(Math.abs(b - a), y1 - y0, Math.abs(d - c)), m); me.position.set(...P3((a + b)/2, (c + d)/2, (y0 + y1)/2)); grp.add(me); return me; };
  const ground = (m, off) => Object.assign(m, { side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: off, polygonOffsetUnits: off });
  const tennis = ground(new THREE.MeshStandardMaterial({ roughness: .9, map: canvasTex(256, 556, (x, w, h) => { x.fillStyle = '#3f7a5c'; x.fillRect(0, 0, w, h); x.strokeStyle = '#f4f4f0'; x.lineWidth = 4; x.strokeRect(2, 2, w - 4, h - 4);
    const sx = 1.37/10.97*w, sy = 5.485/23.77*h; x.beginPath(); x.moveTo(sx, 0); x.lineTo(sx, h); x.moveTo(w - sx, 0); x.lineTo(w - sx, h); x.moveTo(sx, sy); x.lineTo(w - sx, sy); x.moveTo(sx, h - sy); x.lineTo(w - sx, h - sy); x.moveTo(w/2, sy); x.lineTo(w/2, h - sy); x.stroke(); }, false) }), -3);
  const hard = ground(std(0x2e5a40, .9), -2), net = std(0x1d1f20, .8), post = std(0x3a3e40, .5, .5), white = std(0xf2f1ec, .6);
  const courts = [[1170.2, -910.6, 1181.2, -886.8], [1192.2, -910.6, 1203.2, -886.8], [1210.8, -910.6, 1221.8, -886.6], [1229.2, -910.6, 1240.2, -886.6], [1169, -870, 1192.6, -858.8], [1210, -870, 1233.6, -858.8]];
  for (const [s0, t0, s1, t1] of courts){ const alongT = t1 - t0 > s1 - s0; flat(s0, t0, s1, t1, tennis, .08, alongT); const gh = landH((s0 + s1)/2, (t0 + t1)/2) + .08;
    if (alongT){ const tm = (t0 + t1)/2; bx(s0 - .5, s1 + .5, tm - .02, tm + .02, gh, gh + .95, net); for (const s of [s0 - .5, s1 + .5]) bx(s - .05, s + .05, tm - .05, tm + .05, gh, gh + 1.07, post); }
    else { const sm = (s0 + s1)/2; bx(sm - .02, sm + .02, t0 - .5, t1 + .5, gh, gh + .95, net); for (const t of [t0 - .5, t1 + .5]) bx(sm - .05, sm + .05, t - .05, t + .05, gh, gh + 1.07, post); } }
  // the fenced areas round the courts: dark green paving, chain link 3.6 m tall on posts, one gate each
  const chain = new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, transparent: true, alphaTest: .25, metalness: .5, roughness: .5, map: canvasTex(64, 64, (x, w, h) => { x.clearRect(0, 0, w, h); x.strokeStyle = 'rgba(70,74,76,1)'; x.lineWidth = 3; for (let k = -1; k < 3; k++){ x.beginPath(); x.moveTo(k*w/2, 0); x.lineTo(k*w/2 + w/2, h); x.moveTo(k*w/2 + w/2, 0); x.lineTo(k*w/2, h); x.stroke(); } }) });
  const fence = (s0, t0, s1, t1, gate) => { flat(s0, t0, s1, t1, hard, .05, true); const H = 3.6;
    const side = (a, b, c, d, gs, gt) => { const L = Math.hypot(c - a, d - b), y0 = landH(a, b) + .05, y1 = landH(c, d) + .05, A = P3(a, b, y0), B = P3(c, d, y1), geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.Float32BufferAttribute([...A, ...B, B[0], y1 + H, B[2], A[0], y0 + H, A[2]], 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, L/.6, 0, L/.6, H/.6, 0, H/.6], 2)); geo.setIndex([0, 1, 2, 0, 2, 3]); geo.computeVertexNormals(); grp.add(new THREE.Mesh(geo, chain));
      for (let u = 0; u <= L + .01; u += L/Math.ceil(L/3)){ const s = a + (c - a)*u/L, t = b + (d - b)*u/L; bx(s - .04, s + .04, t - .04, t + .04, landH(s, t), landH(s, t) + H + .05, post); }
      for (let u = .6; u < L; u += 1.2){ const s = a + (c - a)*u/L, t = b + (d - b)*u/L; if (gs == null || Math.hypot(s - gs, t - gt) > 1.4) addSolid(s, t, .45); } };
    side(s0, t0, s1, t0); side(s1, t0, s1, t1); side(s0, t1, s1, t1, gate[0], gate[1]); side(s0, t0, s0, t1); };
  fence(1167.5, -913, 1242.8, -884.3, [1206.5, -884.3]); fence(1166.5, -872.5, 1195, -856.5, [1180.8, -872.5]); fence(1207.5, -872.5, 1236, -856.5, [1221.8, -872.5]);
  // the basketball courts: blue-gray with white lines, a hoop at each end
  const ball = ground(new THREE.MeshStandardMaterial({ roughness: .9, map: canvasTex(270, 500, (x, w, h) => { x.fillStyle = '#5d7186'; x.fillRect(0, 0, w, h); x.strokeStyle = '#f4f4f0'; x.lineWidth = 4; x.strokeRect(2, 2, w - 4, h - 4);
    x.beginPath(); x.moveTo(0, h/2); x.lineTo(w, h/2); x.stroke(); x.beginPath(); x.arc(w/2, h/2, w*.12, 0, TAU); x.stroke();
    for (const e of [0, 1]){ const y = e ? h : 0, d = e ? -1 : 1; x.strokeRect(w/2 - w*.16, e ? h - h*.2 : 0, w*.32, h*.2); x.beginPath(); x.arc(w/2, y + d*h*.2, w*.12, e ? Math.PI : 0, e ? TAU : Math.PI); x.stroke(); x.beginPath(); x.arc(w/2, y + d*h*.055, w*.44, e ? Math.PI : 0, e ? TAU : Math.PI); x.stroke(); } }, false) }), -3);
  const rim = std(0xe0632a, .5, .4);
  for (const [s0, t0, s1, t1] of [[1179.6, -991.8, 1195, -965.8], [1179.6, -1020.6, 1195, -994.6]]){ flat(s0, t0, s1, t1, ball, .07, true); const sm = (s0 + s1)/2;
    for (const [tp, tb, dir] of [[t0 - .9, t0 + .35, 1], [t1 + .9, t1 - .35, -1]]){ const gh = landH(sm, tp); bx(sm - .08, sm + .08, tp - .08, tp + .08, gh, gh + 3.3, post); bx(sm - .06, sm + .06, Math.min(tp, tb), Math.max(tp, tb), gh + 3.1, gh + 3.22, post);
      bx(sm - .9, sm + .9, tb - .03, tb + .03, gh + 2.85, gh + 3.9, white); const r = new THREE.Mesh(new THREE.TorusGeometry(.23, .02, 6, 16), rim); r.position.set(...P3(sm, tb + dir*.3, gh + 3.05)); r.rotation.x = Math.PI/2; grp.add(r); addSolid(sm, tp, .3); } }
  // the park sign at 7th and Wilshire: brown wood on two posts, agaves and river rocks round it
  { const wood = std(0x5e4128, .8), ss = 1160.5, ts = -853.5, gh = landH(ss, ts), sg = new THREE.Mesh(new THREE.PlaneGeometry(2.6, .8), new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, roughness: .8, map: labelTex('CHRISTINE EMERSON REED PARK', '#6b4a2b', '#f1e6cf', 1024, 300, 92) }));
    sg.position.set(...P3(ss, ts, gh + .95)); sg.lookAt(new THREE.Vector3(...P3(1150, -843, gh + .95))); grp.add(sg);
    const back = new THREE.Mesh(new THREE.BoxGeometry(2.7, .9, .1), wood); back.position.copy(sg.position); back.quaternion.copy(sg.quaternion); back.translateZ(-.07); grp.add(back);
    for (const k of [-1, 1]){ const p = new THREE.Mesh(new THREE.BoxGeometry(.14, .9, .14), wood); p.position.copy(back.position); p.quaternion.copy(sg.quaternion); p.translateX(k*1.05); p.position.y = gh + .3; grp.add(p); }
    const agaveM = std(0x8fae9a, .7), rockM = [std(0xb9b2a4, .9), std(0xa39c8f, .9), std(0xcdc6b8, .9)];
    for (let i = 0; i < 9; i++){ const a = R()*TAU, d = 1.4 + R()*2.4, s = ss + Math.cos(a)*d - 1, t = ts + Math.sin(a)*d - 1, h0 = landH(s, t);
      for (let k = 0; k < 9; k++){ const L = .7 + R()*.5, c = new THREE.Mesh(new THREE.ConeGeometry(.09, L, 4), agaveM), ang = k/9*TAU; c.position.set(...P3(s, t, h0 + L*.4)); c.rotation.set(Math.cos(ang)*.7, 0, Math.sin(ang)*.7); grp.add(c); } }
    for (let i = 0; i < 16; i++){ const s = ss + (R() - .5)*3.4 + .8, t = ts + (R() - .5)*3.4 + .8, r = .15 + R()*.2, m = new THREE.Mesh(new THREE.IcosahedronGeometry(r, 0), rockM[i % 3]); m.position.set(...P3(s, t, landH(s, t) + r*.4)); m.scale.y = .6; grp.add(m); } }
  // the Miles Memorial Playhouse's red tile hip roof
  { const b = CITY.bldgs.find(b => b.box && Math.abs(b.box[0] - 1208.6) < 1.2 && Math.abs(b.box[1] + 956) < 1.2);
    if (b){ const [s0, t0, s1, t1] = b.box, o = .6, y = b.top - b.h + REED[0].ht, tm = (t0 + t1)/2, half = (t1 - t0)/2, E = [[s0 - o, t0 - o], [s1 + o, t0 - o], [s1 + o, t1 + o], [s0 - o, t1 + o]].map(([s, t]) => P3(s, t, y)), Rr = [P3(s0 + half, tm, y + 3.4), P3(s1 - half, tm, y + 3.4)], v = [];
      const tri = (a, b2, c) => v.push(...a, ...b2, ...c); tri(E[0], E[1], Rr[1]); tri(E[0], Rr[1], Rr[0]); tri(E[2], E[3], Rr[0]); tri(E[2], Rr[0], Rr[1]); tri(E[3], E[0], Rr[0]); tri(E[1], E[2], Rr[1]);
      const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); geo.computeVertexNormals(); grp.add(new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: 0xb5532f, roughness: .85, side: THREE.DoubleSide }))); } }
  // big shady trees round the edges of the park (clear of the courts, the buildings and the paths)
  { const tree = new THREE.Group(), bark = std(0x5a4636, .9), leaf = [std(0x3f6b35, .9), std(0x4c7a3e, .9)];
    const tr = new THREE.Mesh(new THREE.CylinderGeometry(.28, .42, 5, 8), bark); tr.position.y = 2.5; tree.add(tr);
    for (const [x, y, z, r] of [[0, 6.6, 0, 3], [2, 5.8, .8, 2.3], [-1.8, 6, -.9, 2.4], [.6, 7.6, -1.6, 2.1], [-.8, 5.4, 2, 2.2]]){ const c = new THREE.Mesh(new THREE.IcosahedronGeometry(r, 1), leaf[(x > 0) | 0]); c.position.set(x, y, z); tree.add(c); }
    const keep = [[1164, -915.5, 1245.3, -881.8], [1164, -875, 1238.5, -854], [1176, -1024, 1199, -962], [1159, -959, 1191, -915], [1205, -959, 1238.5, -932], [1152, -886, 1168, -873], [1156, -858, 1168, -848]];
    const spots = [], ok = (s, t) => !keep.some(([a, b, c, d]) => s > a - 2.5 && s < c + 2.5 && t > b - 2.5 && t < d + 2.5) && !roadAt(s, t) && !spots.some(([x, y]) => Math.hypot(x - s, y - t) < 7);
    const ring = [[1157, -851, 1157, -1027], [1157, -1027, 1246.5, -1027], [1246.5, -1027, 1246.5, -851], [1246.5, -851, 1157, -851]];
    for (const [a, b, c, d] of ring){ const L = Math.hypot(c - a, d - b); for (let u = 3; u < L; u += 8){ const s = a + (c - a)*u/L + (R() - .5)*2.5, t = b + (d - b)*u/L + (R() - .5)*2.5; if (ok(s, t)) spots.push([s, t, .8 + R()*.45, R()*TAU]); } }
    for (let i = 0; i < 40 && spots.length < 48; i++){ const s = 1160 + R()*84, t = -1024 + R()*100; if (ok(s, t)) spots.push([s, t, .8 + R()*.4, R()*TAU]); }
    for (const [s, t] of spots) addSolid(s, t, .5); inst(tree, spots); }
  g.add(grp); mergeStatic(grp); }

export function buildBway200(g, P3){ const grp = new THREE.Group(), M = {}, mat = (hex, r = .8, m = 0) => M[hex + ':' + r + ':' + m] || (M[hex + ':' + r + ':' + m] = std(hex, r, m));
  let G = 0;
  const bx = (s0, s1, t0, t1, y0, y1, hex, m) => { const me = new THREE.Mesh(new THREE.BoxGeometry(Math.abs(s1 - s0), y1 - y0, Math.abs(t1 - t0)), m || mat(hex)); me.position.set(...P3((s0 + s1)/2, (t0 + t1)/2, G + (y0 + y1)/2)); grp.add(me); return me; };
  const at = (geo, hex, s, t, y) => { const me = new THREE.Mesh(geo, mat(hex)); me.position.set(...P3(s, t, G + y)); grp.add(me); return me; };
  const sign = (s, t, y, w, h, text, bg, fg, size, ry) => { const sg = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: labelTex(text, bg, fg, 1024, Math.round(1024*h/w), size) })); sg.position.set(...P3(s, t, G + y)); sg.rotation.y = ry; grp.add(sg); return sg; };
  const tree = (s, t, r = 1.9, ht = 4.2) => { at(new THREE.CylinderGeometry(.13, .2, ht, 6), 0xb8b0a2, s, t, ht/2); const c = at(new THREE.IcosahedronGeometry(r, 1), 0x3f6e34, s, t, ht + r*.5); c.scale.y = .75; };   // (the round-clipped ficus street trees)
  const GL = 0x2a3036, W = 0xf1ebdc, RD = 0xb3202a, BK = 0x161616;
  // ---- Hotel Carmel: Broadway face at t -219.2, 2nd St face at s 542.8 ----
  { const s0 = 542.8, s1 = 589.2, t0 = -250.0, T = -219.2, H = 16; G = landH(s0 + 10, T);
    const fB = (a, b, y0, y1, hex, dep = .12, out = 0) => bx(a, b, T + out, T + out + dep, y0, y1, hex);   // (on the Broadway face, out toward bigger t)
    const fS = (a, b, y0, y1, hex, dep = .12, out = 0) => bx(s0 - out - dep, s0 - out, a, b, y0, y1, hex);   // (on the 2nd St face)
    for (let y = 5.4; y < 15; y += .9){ fB(s0, s1, y, y + .03, 0xdcd4c2, .02, .01); fS(t0, T, y, y + .03, 0xdcd4c2, .02, .01); }   // the scored block lines
    fB(s0 - .3, s1, 4.4, 4.8, 0xe6dfcf, .35); fS(t0, T + .3, 4.4, 4.8, 0xe6dfcf, .35); fB(s0 - .35, s1, H - .4, H, 0xe6dfcf, .4); fS(t0, T + .35, H - .4, H, 0xe6dfcf, .4);   // the band over the ground floor, the cornice
    for (const y of [5.6, 9.0, 12.4]){ for (let s = s0 + 2.2; s < s1 - 1.5; s += 3.5){ fB(s, s + 1.4, y, y + 1.6, GL, .1); fB(s - .08, s + 1.48, y - .08, y + 1.68, 0x3b332b, .06, .03); fB(s - .08, s + 1.48, y + .95, y + 1.0, 0x3b332b, .07, .04); }
      for (let t = t0 + 2; t < T - 1.5; t += 3.5){ fS(t, t + 1.4, y, y + 1.6, GL, .1); fS(t - .08, t + 1.48, y - .08, y + 1.68, 0x3b332b, .06, .03); fS(t - .08, t + 1.48, y + .95, y + 1.0, 0x3b332b, .07, .04); } }
    for (let s = s0 + 2; s < s1; s += 5) at(new THREE.SphereGeometry(.18, 8, 6), 0xc27a72, s, T + .25, H + .15); for (let t = t0 + 2; t < T; t += 5) at(new THREE.SphereGeometry(.18, 8, 6), 0xc27a72, s0 - .25, t, H + .15);   // the little rose ornaments
    // the vertical HOTEL CARMEL sign by the corner
    { const bs = s0 + 3.5; bx(bs - .15, bs + .15, T, T + 1.3, 5.8, 14.6, 0xa9c9a8); for (const d of [-.17, .17]){ const p = sign(bs + d, T + .7, 10.2, 8.2, .95, 'HOTEL CARMEL', '#f3eedc', '#3f7a4a', 120, d < 0 ? -Math.PI/2 : Math.PI/2); p.rotation.z = d < 0 ? Math.PI/2 : -Math.PI/2; p.rotation.order = 'YXZ'; } }
    // the ground floor: glass, the hotel entrance under its canopy, red half-dome awnings
    fB(s0 + 8, s1 - 1, .4, 3.8, GL, .1); fS(t0 + 1, T - 9, .4, 3.8, GL, .1);
    const ec = s0 + 22; for (const d of [-1.6, 1.6]) at(new THREE.CylinderGeometry(.18, .18, 3.2, 12), 0xffffff, ec + d, T + 2.4, 1.6); bx(ec - 2, ec + 2, T, T + 2.7, 3.2, 3.7, 0xffffff); sign(ec, T + 2.72, 3.45, 3.2, .4, 'HOTEL CARMEL', '#ffffff', '#b08a3a', 150, 0);
    bx(ec - 1.2, ec + 1.2, T, T + 3.5, 0, .03, 0x9e1b22); for (const d of [-2.7, 2.7]){ at(new THREE.CylinderGeometry(.3, .25, .6, 10), 0xffffff, ec + d, T + .7, .3); at(new THREE.SphereGeometry(.55, 10, 8), 0x3f6e34, ec + d, T + .7, 1.4); }
    const dome = (s, t, ry) => { const d = at(new THREE.SphereGeometry(1, 14, 6, 0, Math.PI, 0, Math.PI/2), RD, s, t, 3.2); d.rotation.y = ry; d.scale.set(1, .7, .9); };
    for (const s of [ec - 5.5, ec + 5.5, ec + 10, ec + 14.5, ec + 19]) dome(s, T, 0); for (const t of [t0 + 4, t0 + 9, t0 + 14]) dome(s0, t, Math.PI);
    // Jinky's on the corner: black front and awnings round the corner, the peony mural on the corner pillar, the round clock
    fB(s0 - .1, s0 + 8, 0, 4.3, BK, .15); fS(T - 9, T + .1, 0, 4.3, BK, .15); fB(s0 + 1.5, s0 + 7.5, .3, 3.4, 0xd8d4cc, .05, .17); fS(T - 8, T - 1.5, .3, 3.4, 0xd8d4cc, .05, .17);
    { const aw = bx(s0, s0 + 8, T, T + 1.6, 3.4, 3.55, BK); aw.rotation.x = .35; const aw2 = bx(s0 - 1.6, s0, T - 9, T, 3.4, 3.55, BK); aw2.rotation.z = -.35; sign(s0 + 4, T + 1.62, 3.2, 3.6, .3, "JINKY'S  ALL DAY DINING", '#161616', '#ffffff', 90, 0); }
    { const tex = canvasTex(256, 512, (c, w, h) => { c.fillStyle = '#f4efe6'; c.fillRect(0, 0, w, h); c.strokeStyle = '#f08a2b'; c.lineWidth = 22; c.beginPath(); c.arc(-40, h*.6, 200, -1, 1); c.stroke(); c.strokeStyle = '#3a8fd0'; c.beginPath(); c.arc(-40, h*.6, 160, -1, 1); c.stroke();
        c.strokeStyle = '#3f7a3a'; c.lineWidth = 8; c.beginPath(); c.moveTo(w*.6, h); c.lineTo(w*.55, h*.35); c.stroke(); for (let k = 0; k < 9; k++){ c.fillStyle = k % 2 ? '#f06292' : '#e91e63'; c.beginPath(); c.ellipse(w*.55 + Math.cos(k*.7)*40, h*.3 + Math.sin(k*.7)*30, 34, 22, k, 0, TAU); c.fill(); } }, false);
      for (const [s, t, ry] of [[s0 - .2, T - .6, -Math.PI/2], [s0 + .6, T + .2, 0]]){ const p = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 3.4), new THREE.MeshBasicMaterial({ map: tex })); p.position.set(...P3(s, t, G + 1.9)); p.rotation.y = ry; grp.add(p); } }
    { const ck = at(new THREE.CylinderGeometry(.45, .45, .12, 18), 0x161616, s0 + .9, T + 1.2, 4.6); ck.rotation.x = Math.PI/2; const fc = at(new THREE.CircleGeometry(.38, 18), 0xffffff, s0 + .9, T + 1.27, 4.6); fc.material = new THREE.MeshBasicMaterial({ color: 0xffffff }); }
    // the black fire escape near the corner
    for (const y of [5.3, 8.7, 12.1]){ bx(s0 + 9, s0 + 13, T, T + 1, y, y + .08, BK); bx(s0 + 9, s0 + 13, T + .97, T + 1.02, y + .08, y + 1, BK); for (let s = s0 + 9; s <= s0 + 13.01; s += .5) bx(s - .02, s + .02, T + .97, T + 1.02, y, y + 1, BK); const st = bx(s0 + 9.5, s0 + 12.5, T + .3, T + .7, y - 1.7, y - 1.62, BK); st.rotation.z = .55; }
    for (let s = s0 + 6; s < s1; s += 8) tree(s, T + 3.2); for (let t = t0 + 4; t < T - 10; t += 8) tree(s0 - 3.2, t); }
  // ---- 119-131 Broadway: Broadway face at t -218, 2nd St face at s 519 ----
  { const s0 = 473.2, s1 = 519.0, t0 = -234.0, T = -218.0, TC = 0xa0573d, TL = 0x2f8a86; G = landH(s1 - 10, T);
    const fB = (a, b, y0, y1, hex, dep = .12, out = 0) => bx(a, b, T + out, T + out + dep, y0, y1, hex);
    const fE = (a, b, y0, y1, hex, dep = .12, out = 0) => bx(s1 + out, s1 + out + dep, a, b, y0, y1, hex);
    fB(s0, s1 + .2, 4.2, 4.5, TC, .2); fE(t0, T + .2, 4.2, 4.5, TC, .2); fB(s0, s1 + .3, 8.3, 8.6, TC, .25); fE(t0, T + .3, 8.3, 8.6, TC, .25); fB(s0, s1 + .35, 9.3, 9.6, 0xcbb894, .35); fE(t0, T + .35, 9.3, 9.6, 0xcbb894, .35);   // terracotta bands, the cornice
    for (let s = s0 + 1; s < s1; s += 7.6) fB(s, s + .7, 4.5, 9.3, 0xcdbb98, .25); for (const t of [t0 + .5, t0 + 6, t0 + 9.5, T - .7]) fE(t, t + .7, 4.5, 9.3, 0xcdbb98, .25);   // pilasters
    for (let s = s0 + 2.4; s < s1 - 1; s += 3.8){ fB(s, s + 1.1, 5.2, 7.8, GL, .1); fB(s - .08, s + 1.18, 5.12, 7.88, TL, .06, .03); fB(s - .08, s + 1.18, 7.0, 7.06, TL, .07, .04); }
    for (const t of [t0 + 2.3, t0 + 3.8, t0 + 7.6, t0 + 11.2, t0 + 12.7, t0 + 14.2]){ fE(t - .5, t + .5, 5.2, 7.8, GL, .1); fE(t - .58, t + .58, 5.12, 7.88, TL, .06, .03); }
    fB(s0, s1, .3, 3.3, GL, .1); fE(t0, T, .3, 3.3, GL, .1); for (let s = s0; s < s1; s += 4.2) fB(s, s + .6, 0, 3.6, 0xb9bab6, .2); fB(s0, s1 + .15, 3.3, 4.1, TL, .15); fE(t0, T + .15, 3.3, 4.1, TL, .15);   // the shop: grey piers and the teal sign band
    sign(s1 - 9, T + .17, 3.7, 4.4, .6, "Sand 'n Surf", '#2f8a86', '#ffffff', 160, 0); sign(s1 + .17, t0 + 8, 3.7, 4.4, .6, "Sand 'n Surf", '#2f8a86', '#ffffff', 160, Math.PI/2);
    for (const s of [s0 + 6, s0 + 22]) tree(s, T + 3.2, 2.2, 4.6); }
  g.add(grp); mergeStatic(grp); }

export function buildSecond1300(g, P3){ const grp = new THREE.Group(), M = {}, mat = (hex, r = .8, m = 0) => M[hex + ':' + r + ':' + m] || (M[hex + ':' + r + ':' + m] = std(hex, r, m));
  let G = 0;
  const bx = (s0, s1, t0, t1, y0, y1, hex, m) => { const me = new THREE.Mesh(new THREE.BoxGeometry(Math.abs(s1 - s0), y1 - y0, Math.abs(t1 - t0)), m || mat(hex)); me.position.set(...P3((s0 + s1)/2, (t0 + t1)/2, G + (y0 + y1)/2)); grp.add(me); return me; };
  const at = (geo, hex, s, t, y) => { const me = new THREE.Mesh(geo, mat(hex)); me.position.set(...P3(s, t, G + y)); grp.add(me); return me; };
  const sign = (s, t, y, w, h, text, bg, fg, size, ry) => { const sg = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: labelTex(text, bg, fg, 1024, Math.round(1024*h/w), size) })); sg.position.set(...P3(s, t, G + y)); sg.rotation.y = ry; grp.add(sg); return sg; };
  const palmAt = (s, t, h) => { const p = palm(h); p.position.set(...P3(s, t, landH(s, t))); grp.add(p); };
  const tree = (s, t, r = 2.6, ht = 5) => { at(new THREE.CylinderGeometry(.2, .3, ht, 6), 0xb8b0a2, s, t, ht/2); const c = at(new THREE.IcosahedronGeometry(r, 1), 0x3f6e34, s, t, ht + r*.5); c.scale.y = .75; };
  const oct = (s0, s1, t0, t1, y0, y1, hex) => { const k = Math.cos(Math.PI/8), r = (t1 - t0)/2/k, me = at(new THREE.CylinderGeometry(r, r, y1 - y0, 8), hex, (s0 + s1)/2, (t0 + t1)/2, (y0 + y1)/2); me.rotation.y = Math.PI/8; me.scale.set((s1 - s0)/(t1 - t0), 1, 1); return me; };   // (an octagon with its flats on the streets)
  const GL = 0x262d33, OW = -Math.PI/2;
  // ---- Santa Monica Square: 2nd St face at s 544.2, SM Blvd face at t -426.8 ----
  { const s0 = 544.2, s1 = 583.4, t0 = -472.4, T = -426.8, BR = 0x8f6a52; G = landH(s0, (t0 + T)/2);
    for (const y of [1.2, 4.6, 8]){ bx(s0 - .08, s1, t0 + 2, T - 2, y, y + 1.6, GL); bx(s0 + 2, s1 - 2, t0, T + .08, y, y + 1.6, GL); }   // the podium's glass bands
    bx(s0 + 1, s0 + 6, t0 + 1, T - 1, 10.5, 11.2, 0x5f8a45); bx(s0 + 6, s1 - 1, T - 6, T - 1, 10.5, 11.2, 0x5f8a45);   // planted terraces
    oct(s0 + 6, s1 - 1, t0 + 1, T - 6, 10.5, 31.5, BR); for (let y = 12; y < 30; y += 3.5){ const b = oct(s0 + 5.94, s1 - .94, t0 + .94, T - 5.94, y, y + 1.5, GL); b.material = mat(GL, .2, .3); }   // the octagonal tower and its dark glass bands
    oct(s0 + 5.8, s1 - .8, t0 + .8, T - 5.8, 31.2, 31.6, 0x7d5c47);
    sign(s0 - .12, (t0 + T)/2 - 4, 3.6, 6, .9, 'EQUINOX', '#8f6a52', '#2a2a2a', 200, OW);
    sign(s0 + 6.2, T - 5, 27.5, 4, .8, 'us bank', '#8f6a52', '#ffffff', 190, -Math.PI/4);
    bx(s0 - 4, s0 - 1, T + 1, T + 4, 0, .5, 0xbcbcb8); bx(s0 - 3.5, s0 - 1.5, T + 1.5, T + 3.5, .5, .9, 0xc8c8c4); sign(s0 - 3.6, T + 2.5, 1.5, 1.6, .8, '201', '#b9bcbe', '#55595c', 300, -Math.PI/4 - Math.PI/2);   // the brushed-metal 201 on its plinth
    for (const [s, t] of [[s0 - 2, T + 6], [s0 - 6, T + 2], [s0 - 3, t0 + 12]]) palmAt(s, t, 6); tree(s0 - 4, t0 + 22); }
  // ---- Second Street Plaza: 2nd St face at s 544.4 ----
  { const s0 = 544.4, s1 = 584.4, t0 = -518.6, t1 = -472.6, H = 30, TL = 0x8fc3bd, WH = 0xf2f3f1; G = landH(s0, (t0 + t1)/2);
    const f2 = (a, b, y0, y1, hex, dep = .12, out = 0) => bx(s0 - out - dep, s0 - out, a, b, y0, y1, hex);
    for (let y = 4.4; y < H - 2; y += 4.2) for (let t = t0 + 1; t < t1 - 9; t += 2.6){ f2(t, t + 2.2, y, y + 2.6, TL, .1); f2(t + 1.08, t + 1.12, y, y + 2.6, WH, .04, .1); f2(t, t + 2.2, y + 1.28, y + 1.32, WH, .04, .1); }   // teal glass in a white grid
    for (let y = 3.9; y < H; y += 4.2) f2(t0, t1, y, y + .25, 0xdfe1df, .2);
    const ts = s0 + 3.5, tt = t1 - 4.5; at(new THREE.CylinderGeometry(4.5, 4.5, H + 1, 20), WH, ts, tt, (H + 1)/2);   // the round turret at the north end
    for (let y = 4.4; y < H - 2; y += 4.2){ at(new THREE.CylinderGeometry(4.56, 4.56, 2.4, 20, 1, true), TL, ts, tt, y + 1.3); const bl = at(new THREE.CylinderGeometry(5.4, 5.4, .2, 20, 1, false, Math.PI, Math.PI), WH, ts, tt, y - .3); bl.rotation.y = 0; at(new THREE.TorusGeometry(5.35, .03, 4, 24, Math.PI), WH, ts, tt, y + .7).rotation.set(Math.PI/2, 0, Math.PI); }   // curved balconies with white rails
    { const ring = at(new THREE.TorusGeometry(4.3, .12, 6, 28), WH, ts, tt, H + 4); ring.rotation.x = Math.PI/2; for (let k = 0; k < 12; k++){ const a = k/12*TAU, rb = new THREE.Mesh(new THREE.BoxGeometry(.12, 3.2, .12), mat(WH)); rb.position.set(...P3(ts + Math.cos(a)*4.3, tt + Math.sin(a)*4.3, G + H + 2.6)); grp.add(rb); }
      const dm = at(new THREE.SphereGeometry(4.3, 16, 6, 0, TAU, 0, Math.PI/2), 0xd9dcdc, ts, tt, H + 4); dm.scale.y = .35; dm.material = new THREE.MeshStandardMaterial({ color: 0xd9dcdc, wireframe: true }); }   // the open ribbed crown
    // the parking way in: white lattice canopy, ENTRY / EXIT, dark green columns
    { const a = t0 + 12, b = t0 + 22; f2(a, b, 0, 3, 0x1b1d1f, .1); bx(s0 - 3, s0, a, b, 3.3, 3.45, WH); for (let t = a; t <= b; t += .5) bx(s0 - 3, s0, t, t + .06, 3.45, 3.7, WH); for (const t of [a, a + 3.3, b - 3.3, b]) at(new THREE.CylinderGeometry(.3, .3, 3.3, 12), 0x3b4a44, s0 - 2.7, t, 1.65);
      sign(s0 - 3.02, a + 2.5, 3.1, 1.8, .35, 'EXIT', '#ffffff', '#111111', 220, OW); sign(s0 - 3.02, b - 2.5, 3.1, 1.8, .35, 'ENTRY', '#ffffff', '#111111', 220, OW); }
    f2(t0 + 24, t1 - 9, .3, 3.6, GL, .1); for (const t of [t0 + 26, t0 + 32]) palmAt(s0 - 2.5, t, 7); }
  // ---- Hotel Hart: 2nd St face at s 542.8, Arizona face at t -610.6 ----
  { const s0 = 542.8, s1 = 572.6, t0 = -610.6, t1 = -579.6, H = 12, DK = 0x9a5a2e, WH = 0xf6f4ee; G = landH(s0, t0 + 6);
    const f2 = (a, b, y0, y1, hex, dep = .12, out = 0) => bx(s0 - out - dep, s0 - out, a, b, y0, y1, hex);
    const fA = (a, b, y0, y1, hex, dep = .12, out = 0) => bx(a, b, t0 - out - dep, t0 - out, y0, y1, hex);
    f2(t0, t1, 0, 1.3, DK, .14); fA(s0, s1, 0, 1.3, DK, .14); f2(t0, t1, 1.3, 1.55, 0xe6dccb, .22); fA(s0 - .2, s1, 1.3, 1.55, 0xe6dccb, .22);   // the darker base and the stone band
    f2(t0, t1, H - .6, H, WH, .55); fA(s0 - .55, s1, H - .6, H, WH, .55); for (let t = t0 + .5; t < t1; t += 1.1) f2(t, t + .2, H - 1, H - .6, WH, .35); for (let s = s0; s < s1; s += 1.1) fA(s, s + .2, H - 1, H - .6, WH, .35);   // the white bracketed cornice
    const cw = [(t0 + t1)/2 - 5, (t0 + t1)/2 + 5];   // (the courtyard)
    const win = (face, c, y) => { if (face === '2'){ f2(c - .45, c + .45, y, y + 1.9, 0x2f3438, .1); f2(c - .55, c + .55, y - .1, y + 2, WH, .06, .03); f2(c - .55, c + .55, y + .93, y + 1.0, WH, .07, .04); } else { fA(c - .45, c + .45, y, y + 1.9, 0x2f3438, .1); fA(c - .55, c + .55, y - .1, y + 2, WH, .06, .03); fA(c - .55, c + .55, y + .93, y + 1.0, WH, .07, .04); } };
    for (const y of [2, 5.4, 8.8]){ for (let t = t0 + 1.4; t < t1 - .8; t += 1.8) if (t < cw[0] - .6 || t > cw[1] + .6) win('2', t, y); for (let s = s0 + 1.4; s < s1 - .8; s += 1.8) win('A', s, y); }
    for (const y of [4.5, 7.9]){ for (let t = t0 + 2; t < t1 - 1; t += 3.6) if (t < cw[0] - .6 || t > cw[1] + .6) f2(t, t + .5, y - .3, y + .05, 0xd9b27a, .1); for (let s = s0 + 2; s < s1 - 1; s += 3.6) fA(s, s + .5, y - .3, y + .05, 0xd9b27a, .1); }   // patterned brick panels with diamond tiles
    // the courtyard open to 2nd St: shadowed recess, the white two-tier porch with columns and balustrades
    f2(cw[0], cw[1], 1.55, H - 1, 0x8a5a30, .14, -.04); f2(cw[0] + 2, cw[1] - 2, 0, 2.6, 0x3a2e24, .1, -.02);   // (the courtyard's back wall, as the porch is drawn on the face)
    for (const y of [3.8, 7.4]){ bx(s0 - 1.4, s0, cw[0] + .6, cw[1] - .6, y, y + .25, WH); for (let t = cw[0] + .6; t <= cw[1] - .5; t += .25) bx(s0 - 1.37, s0 - 1.3, t, t + .08, y + .25, y + 1.1, WH); bx(s0 - 1.4, s0 - 1.25, cw[0] + .6, cw[1] - .6, y + 1.1, y + 1.2, WH); }
    for (const t of [cw[0] + .8, cw[0] + 3.6, cw[1] - 3.6, cw[1] - .8]) at(new THREE.CylinderGeometry(.2, .2, 9.6, 10), WH, s0 - 1.2, t, 4.8);
    for (let k = 0; k < 3; k++) bx(s0 - 1.4 - .35*(k + 1), s0 - 1.4 - .35*k, cw[0] + 2, cw[1] - 2, 0, .45 - k*.15, 0xd8d2c6);   // (the steps up)
    // red-and-white striped awnings over the ground-floor windows
    const stripe = canvasTex(64, 32, (c, w, h) => { for (let i = 0; i < 8; i++){ c.fillStyle = i % 2 ? '#ffffff' : '#a3262a'; c.fillRect(i*w/8, 0, w/8, h); } }, false), sm = new THREE.MeshStandardMaterial({ map: stripe, roughness: .9 });
    for (let t = t0 + 2.3; t < t1 - 2; t += 3.6) if (t < cw[0] - 1 || t > cw[1] + 1){ const aw = bx(s0 - .9, s0, t - .8, t + .8, 3.75, 3.85, null, sm); aw.rotation.z = -.5; }
    for (let s = s0 + 2.3; s < s1 - 2; s += 3.6){ const aw = bx(s - .8, s + .8, t0 - .9, t0, 3.75, 3.85, null, sm); aw.rotation.x = .5; }
    for (const y of [5.2, 8.6]){ fA(s0 + 14, s0 + 17, y, y + .06, WH, 1); for (let s = s0 + 14; s <= s0 + 17; s += .25) fA(s, s + .03, y, y + 1, WH, .03, .97); const st = fA(s0 + 14.4, s0 + 16.6, y - 1.6, y - 1.54, WH, .5, .3); st.rotation.x = .6; }   // white fire escapes on Arizona
    tree(s0 - 4, t0 - 3, 3.4, 5.5); }
  g.add(grp); mergeStatic(grp); }

export function buildFourth1400(g, P3){ const grp = new THREE.Group(), M = {}, mat = (hex, r = .8, m = 0) => M[hex + ':' + r + ':' + m] || (M[hex + ':' + r + ':' + m] = std(hex, r, m));
  let G = 0;
  const bx = (s0, s1, t0, t1, y0, y1, hex, m) => { const me = new THREE.Mesh(new THREE.BoxGeometry(Math.abs(s1 - s0), y1 - y0, Math.abs(t1 - t0)), m || mat(hex)); me.position.set(...P3((s0 + s1)/2, (t0 + t1)/2, G + (y0 + y1)/2)); grp.add(me); return me; };
  const sign = (s, t, y, w, h, text, bg, fg, size, ry) => { const sg = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: labelTex(text, bg, fg, 1024, Math.round(1024*h/w), size) })); sg.position.set(...P3(s, t, G + y)); sg.rotation.y = ry; grp.add(sg); return sg; };
  const GL = 0x2a3138;
  // ---- the Central Tower Building: 4th St face at s 762.4 (out toward bigger s) ----
  { const S = 762.4, t0 = -340.6, t1 = -295.2, CR = 0xeee8da; G = landH(S, (t0 + t1)/2);
    const f = (a, b, y0, y1, hex, dep = .12, out = 0, s = S) => bx(s + out, s + out + dep, a, b, y0, y1, hex);
    const a = t0 + 12, b = t1 - 11, s0 = S - 24;   // the tower over the middle
    bx(s0, S, a, b, 8, 28, CR); for (const [k, y0, y1] of [[1, 28, 30], [2.2, 30, 31.8], [3.6, 31.8, 33.2]]) bx(s0 + k, S - k, a + k, b - k, y0, y1, CR);   // the stepped crown
    for (let t = a + .6; t < b - .5; t += 2.75){ f(t + .5, t + 2.25, 9, 27.4, GL, .1); for (let y = 11.6; y < 27; y += 3) f(t + .5, t + 2.25, y, y + .5, 0xd9d1bf, .14); }   // recessed window strips between continuous piers
    for (let t = a + .3; t < b; t += 2.75) f(t, t + .55, 8, 28.2, CR, .35);
    for (const [k, y] of [[1, 29], [2.2, 30.8]]) for (let t = a + k + 1; t < b - k - 1; t += 2.2) f(t, t + 1, y - .4, y + .4, GL, .1, -k);
    for (const [ta, tb] of [[t0, a], [b, t1]]){ for (let t = ta + 1.2; t < tb - 1; t += 2.4) f(t, t + 1.3, 4.6, 6.6, GL, .1); f(ta, tb, .3, 3.6, GL, .1); f(ta, tb, 3.6, 4.0, 0x3b3b3b, .9); }   // the two-story wings and their shops
    f(a, b, .3, 3.4, GL, .1); { const m = (a + b)/2; f(m - 1.2, m + 1.2, .2, 3, 0x4e3424, .12, .02); f(m - 1.6, m + 1.6, 3, 3.3, 0x1b1b1b, .3); f(m - 1.6, m + 1.6, 0, .9, 0x111111, .08, .14); } }   // the entrance: wood doors, black tile
  // ---- Parking Structure 5: 4th St face at s 762.4 ----
  /* (Sept 2022, from the corner of 4th and Broadway: Commons "Santa Monica, California - September 13, 2022 - 19". Above the ground floor it's
     wrapped in gray aluminum louvers in 3 m panels, some open wider than others; a taller louvered tower on the corner; a red-orange stair tower
     on the 4th St side with a glass stair beside it; on Broadway a white wall with a big sculpture of chrome balls hung on cables; the Santa
     Monica Bike Center at the corner. About 15 m tall, not OpenStreetMap's 26. No big 5 or open concrete decks show in the photo. Guesses: the
     stair tower's and the white wall's spots, the tower's flat top (it slopes in the photo), the louver pattern, whether the Bike Center is still
     open.) */
  { const S = 762.4, t0 = -295.4, t1 = -232.8, tb = -219.6, H = 14.6, W0 = 717; G = landH(S, (t0 + t1)/2);
    const f = (a, b, y0, y1, hex, dep = .12, out = 0) => bx(S + out, S + out + dep, a, b, y0, y1, hex);
    const lt = canvasTex(144, 136, (c, w, h) => { const R = mulberry(55); c.fillStyle = '#2f3336'; c.fillRect(0, 0, w, h); for (let x0 = 0; x0 < w; x0 += 72) for (let y0 = 0; y0 < h; y0 += 68){ const open = R() < .3, gap = open ? 9 : 6;   // (two by two panels, 3 m by 2.8 m each)
        for (let y = y0 + 2; y < y0 + 66; y += gap){ const v = 150 + (R()*28|0); c.fillStyle = `rgb(${v},${v + 3},${v + 6})`; c.fillRect(x0 + 2, y, 68, open ? 3 : 4); } c.fillStyle = '#4c5154'; c.fillRect(x0, y0, 2, 68); c.fillRect(x0, y0, 72, 2); } });
    const lm = new THREE.MeshStandardMaterial({ map: lt, roughness: .55, metalness: .35 }), lp = (w, h) => { const ge = new THREE.PlaneGeometry(w, h), uv = ge.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i)*w/6, uv.getY(i)*h/5.6); return ge; };
    { const m = new THREE.Mesh(lp(tb - t0, H - 3.6), lm); m.rotation.y = Math.PI/2; m.position.set(...P3(S + .35, (t0 + tb)/2, G + 3.6 + (H - 3.6)/2)); grp.add(m); }   // the louvers: 4th St
    { const m = new THREE.Mesh(lp(S - W0, H - 3.6), lm); m.position.set(...P3((S + W0)/2, tb + .35, G + 3.6 + (H - 3.6)/2)); grp.add(m); }   // and Broadway
    { const ge = new THREE.BoxGeometry(6, 5, 6.5), uv = ge.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i), uv.getY(i)*.9); const m = new THREE.Mesh(ge, lm); m.position.set(...P3(S - 2.6, tb - 2.9, G + H + 2.2)); grp.add(m); }   // the corner tower, above the roof
    bx(S + .2, S + 1.4, -262, -256, 3.2, H + 1.6, 0xb4583a); for (let t = -261; t < -256; t += 1.5) bx(S + 1.38, S + 1.45, t, t + .05, 3.2, H + 1.6, 0x8e4430);   // the red-orange stair tower
    bx(S + .2, S + 1.2, -256, -252.5, 3.2, H + 1.2, 0x2a3135); for (let y = 4.2; y < H; y += 2.75) bx(S + 1.2, S + 1.3, -256, -252.5, y, y + .08, 0x7d8286);   // the glass stair beside it
    bx(W0 + 9, W0 + 18.5, tb, tb + .7, 3, H - .4, 0xf1f1ec);   // the white wall on Broadway
    { const balls = [], R = mulberry(9), ws = W0 + 10, y0 = G + 7.2;   // its sculpture: chrome balls in a wing, hung on cables from the top of the wall
      for (let i = 0; i < 95; i++){ const u = R(), th = 1.7*Math.pow(u, .6)*Math.pow(1 - u, .25), r = .2 + R()*.13, ge = new THREE.SphereGeometry(r, 10, 8); ge.translate(...P3(ws + u*7.5, tb + 1.1 + R()*.5, y0 + .5*u + (R() - .5)*th)); balls.push(ge); }
      for (let k = 0; k < 7; k++){ const [xa, ya, za] = P3(ws + 4.2, tb + .8, G + H - .8), [xb, yb, zb] = P3(ws + 1 + k*1.05, tb + 1.3, y0 + .3 + k*.1), d = new THREE.Vector3(xb - xa, yb - ya, zb - za), L = d.length(), cg = new THREE.CylinderGeometry(.015, .015, L, 4);
        cg.translate(0, L/2, 0); cg.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize())); cg.translate(xa, ya, za); balls.push(cg); }
      grp.add(new THREE.Mesh(mergeGeometries(balls), std(0xe4e8ea, .12, 1))); }
    bx(W0, S, tb, tb + .12, .2, 3.3, 0x2c3338); for (let s = W0; s < S; s += 1.6) bx(s, s + .08, tb + .1, tb + .2, .2, 3.3, 0x8d9296);   // the glass shop fronts along Broadway
    f(t1, tb, .2, 3.3, 0x2c3338, .1); sign(S + .3, tb - 3.5, 2.4, 1.6, 1.2, 'BIKE CENTER', '#151515', '#ffffff', 150, Math.PI/2); sign(S + .3, tb - 3.5, 1.55, 1.6, .3, 'SANTA MONICA', '#1fa3a3', '#ffffff', 120, Math.PI/2);   // the Bike Center at the corner
    f(t0 + 1, t1 - 10, .2, 3.3, 0x9dbac4, .1); for (let t = t0 + 1; t < t1 - 10; t += 1.6) f(t, t + .08, .2, 3.3, 0x8d9296, .1, .1);   // the GoSaMo glass front
    for (let t = t0 + 1; t < t1 - 10; t += 1){ const k = (t - t0)/(t1 - 10 - t0), top = 3.6 + .9*Math.max(0, Math.sin(k*TAU*1.5)) + .4*k; f(t, t + 1.02, 3.3, top, 0xf08a24, .25); }   // the wavy orange band on top of the glass
    sign(S + .3, t0 + 18, 2.9, 2.6, .4, 'GoSaMo', '#f08a24', '#ffffff', 200, Math.PI/2); }
  // ---- the Lido Hotel: 4th St face at s 786.6 (out toward smaller s) ----
  { const S = 786.6, t0 = -264.0, t1 = -234.8, H = 17.7, BU = 0xc9a77c; G = landH(S, (t0 + t1)/2);
    const f = (a, b, y0, y1, hex, dep = .12, out = 0) => bx(S - out - dep, S - out, a, b, y0, y1, hex);
    const bw = (t1 - t0)/9;
    for (let k = 0; k <= 9; k++){ const t = t0 + k*bw; f(t - .3, t + .3, 3.8, H - .6, 0xbf9a6c, .3); f(t - .4, t + .4, H - 2.2, H - .6, 0xe6dcc4, .4); f(t - .12, t + .12, H - 2, H - .9, 0xb89a66, .44); }   // brick piers up to the Deco cast panels
    for (let k = 0; k < 9; k++){ const c = t0 + (k + .5)*bw; for (let y = 4.4; y < H - 3; y += 2.75){ f(c - 1.2, c - .1, y, y + 1.7, GL, .1); f(c + .1, c + 1.2, y, y + 1.7, GL, .1); f(c - 1.3, c + 1.3, y + 1.8, y + 2.6, 0x8a6e4e, .08); } }   // paired windows over darker spandrels
    f(t0, t1, H - .6, H, 0xd8c6a0, .3);
    { const c = (t0 + t1)/2; for (let y = 4.3; y < H - 3; y += 2.75){ f(c - 1.5, c + 1.5, y, y + .06, 0x1b1b1b, 1); f(c - 1.5, c + 1.5, y + .9, y + .95, 0x1b1b1b, .05, .95); const st = f(c - 1.2, c + 1.2, y - 1.5, y - 1.44, 0x1b1b1b, .5, .4); st.rotation.z = .6; } }   // the fire escape in the middle
    f(t0, t1, .3, 3.4, GL, .1); f(t0, t1, 3.4, 3.8, 0x5a4a3a, .4); }
  g.add(grp); mergeStatic(grp); }

export function buildWil4(g, P3){ const grp = new THREE.Group(), M = {}, mat = (hex, r = .8, m = 0) => M[hex + ':' + r + ':' + m] || (M[hex + ':' + r + ':' + m] = std(hex, r, m));
  let G = 0;
  const bx = (s0, s1, t0, t1, y0, y1, hex, m) => { const me = new THREE.Mesh(new THREE.BoxGeometry(Math.abs(s1 - s0), y1 - y0, Math.abs(t1 - t0)), m || mat(hex)); me.position.set(...P3((s0 + s1)/2, (t0 + t1)/2, G + (y0 + y1)/2)); grp.add(me); return me; };
  const at = (geo, hex, s, t, y) => { const me = new THREE.Mesh(geo, mat(hex)); me.position.set(...P3(s, t, G + y)); grp.add(me); return me; };
  const sign = (s, t, y, w, h, text, bg, fg, size, ry) => { const sg = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: labelTex(text, bg, fg, 1024, Math.round(1024*h/w), size) })); sg.position.set(...P3(s, t, G + y)); sg.rotation.y = ry; grp.add(sg); return sg; };
  const span = (s0, t0, s1, t1, y, w, h, hex, m) => { const a = new THREE.Vector3(...P3(s0, t0, G + y)), b = new THREE.Vector3(...P3(s1, t1, G + y)), me = new THREE.Mesh(new THREE.BoxGeometry(w, h, a.distanceTo(b)), m || mat(hex)); me.position.copy(a).lerp(b, .5); me.lookAt(b); grp.add(me); return me; };
  const tree = (s, t, r, trunk = 0xb8b4aa, leaf = 0x3d6a32) => { const th = 3 + r*.9; at(new THREE.CylinderGeometry(.28, .45, th, 7), trunk, s, t, th/2); const c = at(new THREE.IcosahedronGeometry(r, 1), leaf, s, t, th + r*.5); c.scale.y = .55; };
  const WH = 0xf4f4f1, DK = 0x161a22;
  // ---- 401 Wilshire: the two offset slabs, striped ----
  { G = landH(808, -900) - .2; const dark = std(DK, .12, .6);
    for (const [s0, s1, t0, t1, H] of [[788.6, 812.6, -952, -893, 50.6], [806.4, 829.6, -929, -870, 49.4]]){ bx(s0, s1, t0, t1, 0, H, WH); bx(s0 - .3, s1 + .3, t0 - .3, t1 + .3, H, H + .5, 0xe9e9e5);
      for (let y = 6.2; y < H - 2; y += 4.05) bx(s0 - .06, s1 + .06, t0 - .06, t1 + .06, y, y + 1.55, null, dark); bx(s0 - .05, s1 + .05, t0 - .05, t1 + .05, .1, 4.4, null, dark); }   // (and the lobby glass all round the ground floor)   // white bands, strips of near-black glass
    bx(795, 803, -940, -930, 51.1, 54, 0xdedfdc);   // (the rooftop box)
    for (const [s0, t1, H] of [[797, -856.5, 9], [801.5, -862.5, 13.2], [804, -866.5, 17.3]]){ bx(s0, 829.4, -880, t1, 0, H, WH); bx(s0 - .06, 829.46, -880, t1 + .06, H - 2.8, H - 1.25, null, dark); }   // the floors stepping out in terraces
    bx(797.1, 829.5, -880, -856.4, .1, 4.6, null, dark); for (let t = -856.6; t > -880; t -= 4.2) bx(796.6, 797.3, t - .45, t, 0, 4.8, WH); for (let s = 800; s < 829; s += 4.2) bx(s, s + .9, -856.7, -856.2, 0, 4.8, WH);   // the shop glass between white square piers
    // the curved pergola round the corner plaza
    { const lt = canvasTex(64, 16, (x, w, h) => { x.clearRect(0, 0, w, h); x.fillStyle = '#f2f2ee'; for (let i = 0; i < w; i += 8) x.fillRect(i, 0, 4, h); }); lt.repeat.set(10, 1);
      const lm = new THREE.MeshStandardMaterial({ map: lt, transparent: true, alphaTest: .5, side: THREE.DoubleSide, roughness: .6 }), N = 14, E = (k, r) => { const a = k/N*Math.PI/2; return [830 - (43 + r)*Math.cos(a), -880 + (29 + r)*Math.sin(a)]; };
      for (let k = 0; k < N; k++){ const [a0, b0] = E(k, 5), [a1, b1] = E(k + 1, 5), [c0, d0] = E(k + .5, 0), [c1, d1] = E(k + .5, 5); span(a0, b0, a1, b1, 5.4, .3, .7, WH); const lv = span(c0, d0, c1, d1, 5.5, Math.hypot(a1 - a0, b1 - b0) + .1, .05, 0, lm); lv.rotation.z = 0;
        if (k % 3 === 1){ const [ps, pt] = E(k + .5, 3.6); at(new THREE.CylinderGeometry(.12, .12, 5.4, 8), WH, ps, pt, 2.7); } } }
    // the plaza: white umbrellas and tables, planters of grasses and statice, street trees
    for (const [s, t] of [[793, -852], [799, -849], [806, -848], [791.5, -861], [796, -856.5 + 6]]){ at(new THREE.CylinderGeometry(.04, .04, 2.5, 5), WH, s, t, 1.25); at(new THREE.ConeGeometry(1.5, .45, 10), WH, s, t, 2.6); at(new THREE.CylinderGeometry(.45, .45, .05, 10), WH, s, t, .75); }
    for (const [s0, s1, t0, t1] of [[812, 827, -849.4, -847.6], [788.5, 790.2, -885, -873]]){ bx(s0, s1, t0, t1, 0, .6, 0x3b3e42); for (let s = s0 + .6; s < s1; s += 1.1) for (let t = t0 + .5; t < t1; t += 1.1){ const k = Math.floor(s*7 + t*3) % 3, c = at(new THREE.IcosahedronGeometry(.5, 0), k === 0 ? 0x9a7ab8 : k === 1 ? 0xc79ac0 : 0x7a9a52, s, t, .85); c.scale.y = 1.3; } }
    for (let t = -893; t > -952; t -= 9.5) tree(784.4, t, 2.6, 0xc9c4b8, 0x4c7a3c); }
  // ---- the Santa Monica Bay Woman's Club: front on 4th at s 760.4 (looks toward bigger s) ----
  { const S = 760.4, T0 = -793.4, T1 = -771.6, GR = 0xc5c6c1, BA = 0xa9aaa5, GL = 0x2a3238, FR = 0xf2f1ec, WD = 0x4a3020; G = landH(S, (T0 + T1)/2) - .1;
    const f = (a, b, y0, y1, hex, dep = .1, out = 0) => bx(S + out, S + out + dep, a, b, y0, y1, hex);
    const ec = -782.5, ew = 3.3;
    bx(752, S, T0, ec - ew, 0, 5.3, GR); bx(752, S, ec + ew, T1, 0, 5.3, GR); bx(752, S - 1.9, ec - ew, ec + ew, 0, 5.3, GR); bx(S - 1.9, S, ec - ew, ec + ew, 3.9, 5.3, GR);   // the front wing, the deep entry
    f(T0, T1, 0, .9, BA, .15); bx(S - .2, S + .35, T0 - .1, T1 + .1, 5.2, 5.55, 0xd2d3ce); bx(S - .1, S + .2, T0, T1, 4.85, 5.0, 0xb4b5b0);   // the base, the cornice
    for (const c of [-789.6, -775.4]) for (const d of [-1.65, 0, 1.65]){ f(c + d - .72, c + d + .72, 1.1, 3.75, FR, .06); f(c + d - .62, c + d + .62, 1.2, 3.0, GL, .08); f(c + d - .62, c + d + .62, 3.1, 3.65, GL, .08); for (const u of [-.2, .2]) f(c + d + u - .02, c + d + u + .02, 3.1, 3.65, FR, .1); }   // three big windows with transoms each side
    for (const d of [-2.3, -1.2, 1.2, 2.3]) bx(S - 1.98, S - 1.9, ec + d - .5, ec + d + .5, .9, 3.4, WD); for (const d of [-2.3, -1.2, 1.2, 2.3]) bx(S - 1.99, S - 1.88, ec + d - .2, ec + d + .2, 1.3, 3.0, 0x9aa6aa);   // two pairs of dark wood doors with tall glass
    for (let k = 0; k < 4; k++) bx(S - 1.9 + k*.5, S + .6, ec - ew, ec + ew, 0, .9 - k*.22, 0x8f948e);   // the steps up
    for (const t of [ec - ew - .9, ec + ew + .9]) bx(S + .1, S + 1, t - .45, t + .45, 0, .6, 0x9a9b96);
    for (const t of [-787.6, -777.4, -792.6, -772.4]){ const dm = bx(S + .02, S + .1, t - .28, t + .28, 4.2, 4.76, 0x3e6b4a); dm.rotation.x = Math.PI/4; }   // the green diamond tiles
    sign(S + .12, ec, 4.4, 4.2, .28, "SANTA MONICA BAY WOMAN'S CLUB", '#c5c6c1', '#2c2c2a', 70, Math.PI/2);
    // the hall behind: two floors, tall windows, the name in the frieze, deep eaves and a low hip roof
    { const s0 = 727, s1 = 752, t0 = -792.4, t1 = -772.6, H = 10.4; bx(s0, s1, t0, t1, 0, H, GR);
      const h = (a, b, y0, y1, hex, dep = .1, out = 0) => bx(s1 + out, s1 + out + dep, a, b, y0, y1, hex);
      for (const c of [-789.5, -779.5, -775.5]){ h(c - .8, c + .8, 6.2, 8.9, FR, .06); h(c - .7, c + .7, 6.3, 8.8, GL, .08); h(c - .7, c + .7, 7.55, 7.62, FR, .1); }
      { const c = -784.5; h(c - .8, c + .8, 6.2, 8.4, FR, .06); h(c - .7, c + .7, 6.3, 8.4, GL, .08); const ar = at(new THREE.CircleGeometry(.8, 16, 0, Math.PI), FR, s1 + .07, c, 8.4); ar.rotation.y = Math.PI/2; const ai = at(new THREE.CircleGeometry(.7, 16, 0, Math.PI), GL, s1 + .09, c, 8.4); ai.rotation.y = Math.PI/2; }   // the arched window
      sign(s1 + .12, (t0 + t1)/2, 9.6, 9, .32, "· SANTA · MONICA · BAY · WOMAN'S · CLUB ·", '#c5c6c1', '#3a3a38', 64, Math.PI/2);
      bx(s0 - 1.1, s1 + 1.1, t0 - 1.1, t1 + 1.1, H, H + .25, 0xe6e6e2); for (let t = t0 + .6; t < t1; t += 1.4) bx(s1, s1 + 1, t - .08, t + .08, H - .35, H, 0xe6e6e2);   // the deep eaves and their brackets
      const ge = new THREE.ConeGeometry((t1 - t0 + 2.2)/Math.SQRT2, 2.2, 4, 1); ge.rotateY(Math.PI/4); const rf = new THREE.Mesh(ge, mat(0x6a6d70)); rf.scale.set((s1 - s0 + 2.2)/(t1 - t0 + 2.2), 1, 1); rf.position.set(...P3((s0 + s1)/2, (t0 + t1)/2, G + H + .25 + 1.1)); grp.add(rf);
      bx(s0 + 6, s0 + 7.2, t1 - 4, t1 - 2.8, H, H + 3.4, 0x8a4a36); }
    for (const t of [-790.5, -774.6]) tree(S + 3.3, t, 4.6, 0xb9b5ad, 0x3f6b33); }
  g.add(grp); mergeStatic(grp); }

export function buildSecondW(g, P3){ const grp = new THREE.Group(), M = {}, mat = (hex, r = .8, m = 0) => M[hex + ':' + r + ':' + m] || (M[hex + ':' + r + ':' + m] = std(hex, r, m));
  let G = 0;
  const bx = (s0, s1, t0, t1, y0, y1, hex, m) => { const me = new THREE.Mesh(new THREE.BoxGeometry(Math.abs(s1 - s0), y1 - y0, Math.abs(t1 - t0)), m || mat(hex)); me.position.set(...P3((s0 + s1)/2, (t0 + t1)/2, G + (y0 + y1)/2)); grp.add(me); return me; };
  const at = (geo, hex, s, t, y) => { const me = new THREE.Mesh(geo, mat(hex)); me.position.set(...P3(s, t, G + y)); grp.add(me); return me; };
  const sign = (s, t, y, w, h, text, bg, fg, size, ry = Math.PI/2) => { const sg = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: labelTex(text, bg, fg, 1024, Math.round(1024*h/w), size) })); sg.position.set(...P3(s, t, G + y)); sg.rotation.y = ry; grp.add(sg); return sg; };
  const tree = (s, t, r, trunk = 0xb8b4aa, leaf = 0x3d6a32) => { const th = 3 + r*.9; at(new THREE.CylinderGeometry(.28, .45, th, 7), trunk, s, t, th/2); const c = at(new THREE.IcosahedronGeometry(r, 1), leaf, s, t, th + r*.5); c.scale.y = .6; };
  const WH = 0xf6f5f1, GL = 0x27313a;
  // ---- the Laemmle Monica: front on 2nd St at s 518.8 (looks toward bigger s), Flower Child at the south (bigger t) end ----
  { const s0 = 473.3, S = 518.8, t0 = -518.6, t1 = -489.4, H = 9.8, tf = -499.5; G = landH(S, (t0 + t1)/2) - .1;
    const f = (a, b, y0, y1, hex, dep = .1, out = 0) => bx(S + out, S + out + dep, a, b, y0, y1, hex);
    bx(s0, S - 1.5, t0, t1, 0, H, WH); bx(s0, S, t0, t1, H, H + .15, 0xdcdcd8); bx(S - 1.5, S, t0 - .01, t0 + .6, 0, H, WH); bx(S - 1.5, S, t1 - .6, t1 + .01, 0, H, WH); bx(S - 1.5, S, tf, tf + .8, 0, H, WH); bx(S - 1.5, S, tf, t1, H - 1, H, WH);   // (the front is carved back: fins, slats and glass sit in it)
    { const sl = bx(S - 2, S + 3.6, t0 - .4, tf, H - .35, H, WH); sl.rotation.z = 0; }   // the thin roof slab reaching out over the sidewalk
    f(t0, tf, 4.4, H - .4, 0xfafaf7, .1, -1.4); for (let k = 0; k <= 5; k++){ const t = t0 + .6 + k*(tf - t0 - 1.2)/5; bx(S - 1.4, S + .2, t - .3, t + .3, 4.2, H - .35, WH); }   // the deep white fins
    for (let k = 0; k < 5; k++){ const a = t0 + .6 + k*(tf - t0 - 1.2)/5 + .5, b = a + (tf - t0 - 1.2)/5 - 1; bx(S - 1.32, S - 1.28, a, b, 4.9, 8.6, GL); for (const y of [6.4]) bx(S - 1.3, S - 1.22, a, b, y, y + .08, WH); bx(S - 1.3, S - 1.22, (a + b)/2 - .04, (a + b)/2 + .04, 4.9, 8.6, WH); }
    { const aw = bx(S - .2, S + 2.6, t0 + .4, tf, 3.9, 4.05, WH); aw.rotation.z = 0; } f(t0 + .5, tf - .5, 0, 3.8, GL, .08, -.2); bx(S - 1.5, S - .1, t0, tf, 3.8, 4.4, WH); for (let t = t0 + 1.5; t < tf - 1; t += 2.6) f(t, t + .12, 0, 3.8, WH, .1, .05);   // the long white awning, the glass doors
    { const bs = S + .9, bt = t0 + 2.2; for (let k = 0; k < 7; k++){ bx(bs - .25, bs + .25, bt - .45, bt + .45, 4.5 + k*.72, 5.15 + k*.72, 0x222222); sign(bs + .26, bt, 4.83 + k*.72, .8, .6, 'LAEMMLE'[k], '#222222', '#ff3b30', 300); sign(bs - .26, bt, 4.83 + k*.72, .8, .6, 'LAEMMLE'[k], '#222222', '#ff3b30', 300, -Math.PI/2); }
      at(new THREE.CylinderGeometry(.55, .55, .25, 12), 0xd8262b, bs, bt, 10.1).rotation.x = Math.PI/2; }   // the LAEMMLE blade sign and its red starburst
    const sm = canvasTex(64, 16, (x, w, h) => { x.fillStyle = '#8f9397'; x.fillRect(0, 0, w, h); x.fillStyle = '#c9ccce'; for (let i = 0; i < w; i += 6) x.fillRect(i, 0, 3, h); }); sm.repeat.set(8, 1);
    { const sl = f(tf + .8, t1 - .6, 3.3, H - 1, null, .08, -.5); sl.material = new THREE.MeshStandardMaterial({ map: sm, roughness: .5, metalness: .3 }); } f(tf + .8, t1 - .6, 0, 3.2, GL, .08, -.5);   // Flower Child behind grey slats
    sign(S + .05, (tf + t1)/2 + .3, 3.0, 5.4, .55, 'FLOWER CHILD', '#2e6a3a', '#ffffff', 150);
    for (let t = t0 + .4; t < t1; t += .5) bx(S - .9, S - .85, t, t + .06, H + .15, H + 1.2, WH); bx(S - .9, S - .85, t0 + .4, t1, H + 1.15, H + 1.25, WH); bx(s0 + 8, s0 + 22, t0 + 6, t1 - 6, H, H + 3, WH);   // Elephante's white rail and pavilion on the roof
    for (const t of [t0 + 9, tf - 4]) tree(S + 3, t, 1.2, 0x7a6a58, 0x6a8a4a); }
  // ---- Step Up on Second: grey vertical siding over its named concrete band ----
  { const s0 = 474.2, S = 515.4, t0 = -533.6, t1 = -518.6, H = 15.6; G = landH(S, (t0 + t1)/2) - .1;
    const f = (a, b, y0, y1, hex, dep = .1, out = 0) => bx(S + out, S + out + dep, a, b, y0, y1, hex);
    const sd = canvasTex(64, 64, (x, w, h) => { x.fillStyle = '#8d8f8c'; x.fillRect(0, 0, w, h); x.fillStyle = '#767876'; for (let i = 0; i < w; i += 8) x.fillRect(i, 0, 2, h); }); sd.repeat.set(5, 4);
    const sdm = new THREE.MeshStandardMaterial({ map: sd, roughness: .9 }); bx(s0, S, t0, t1, 4.6, H, null, sdm); bx(s0, S - 2, t0, t1, 0, 4.6, 0xa4a39e);
    f(t0, t1, 3.6, 4.6, 0x9e9d98, .3); sign(S + .32, (t0 + t1)/2, 4.1, 10, .6, 'STEP UP ON SECOND', '#9e9d98', '#4a4a48', 110);
    for (const t of [t0 + .5, (t0 + t1)/2, t1 - .9]) bx(S - .6, S + .2, t, t + .7, 0, 3.6, 0xa9a8a3); f(t0 + 1.4, t1 - 1.4, .2, 3.4, GL, .08, -1.9);
    for (let k = 0; k < 3; k++){ const y = 6 + k*3.2; for (const t of [t0 + 3, t0 + 8.5]) { f(t, t + 2.2, y, y + 1.6, GL, .1); f(t - .1, t + 2.3, y - .1, y, 0xd8d8d4, .12); } }
    tree(S + 3.2, (t0 + t1)/2, 3.4, 0x6e5e4a, 0x2f5226); }
  // ---- the Chelsea: white framed windows, glass balconies on rods, the off-white overhang over the shops ----
  { const S = 515.6, t0 = -563.8, t1 = -533.6, H = 16.5; G = landH(S, (t0 + t1)/2) - .1;
    const f = (a, b, y0, y1, hex, dep = .1, out = 0) => bx(S + out, S + out + dep, a, b, y0, y1, hex);
    bx(S - .4, S + 1.3, t0, t1, 4.2, 4.6, 0xeeece6); f(t0 + .4, t1 - .4, .2, 4.1, 0x1c1e20, .06, -.1); f(t0 + .4, t1 - .4, .2, 1.1, 0x8a8478, .08, -.05);   // the overhang, dark shop glass over reclaimed wood
    for (let k = 0; k < 4; k++){ const y = 5.4 + k*2.75; for (let t = t0 + 1.2; t < t1 - 2.5; t += 4.4){ f(t - .1, t + 2.9, y - .1, y + 2.1, 0xf2f2ee, .06); f(t, t + 2.8, y, y + 2, GL, .08); f(t + 1.38, t + 1.42, y, y + 2, 0xf2f2ee, .1); }
      for (let t = t0 + 6; t < t1 - 3; t += 13.2){ const gm = std(0xbfdbe2, .1, .2); gm.transparent = true; gm.opacity = .45; bx(S, S + 1.1, t, t + 3, y - .25, y - .1, 0xd9d9d6); bx(S + 1.06, S + 1.1, t, t + 3, y - .1, y + .95, null, gm); const rd = bx(S + .5, S + .54, t + 1.5 - .02, t + 1.5 + .02, y + .5, y + 2.6, 0x9aa0a4); rd.rotation.z = .45; } }
    for (let t = t0 + .1; t < t1; t += 7.4) f(t, t + .35, 4.6, H, 0xc9cdd2, .12); f(t0, t1, H - .4, H, 0xc9cdd2, .15); }
  // ---- the NRDC (Robert Redford Building): mauve-grey clapboard, board pilasters, white cornice ----
  { const S = 518.6, t0 = -579.2, t1 = -564, H = 10; G = landH(S, (t0 + t1)/2) - .1;
    const f = (a, b, y0, y1, hex, dep = .1, out = 0) => bx(S + out, S + out + dep, a, b, y0, y1, hex);
    for (let y = .4; y < H - .6; y += .28) f(t0, t1, y, y + .04, 0x8b8490, .03);   // clapboard lines
    for (const t of [t0 + .2, t0 + 3.2, t0 + 6.2, t1 - 6.4, t1 - 3.4, t1 - .6]) f(t, t + .4, 0, H - .6, 0xa9a2ad, .1);
    f(t0 - .1, t1 + .1, H - .7, H, 0xf2f1ec, .35); f(t0, t1, H, H + .6, 0xf2f1ec, .08);   // the white cornice and parapet
    for (const t of [t0 + 1.6, t0 + 4.6, t0 + 7.4, t0 + 9, t1 - 4.9, t1 - 1.9]){ f(t - .6, t + .6, 5.4, 8.6, 0xf6f6f2, .06); f(t - .5, t + .5, 5.5, 8.5, GL, .08); for (const y of [6.5, 7.5]) f(t - .5, t + .5, y, y + .04, 0xf6f6f2, .1); f(t - .02, t + .02, 5.5, 8.5, 0xf6f6f2, .1); }   // six tall small-paned windows
    f(t0 + 3.6, t1 - .8, .4, 3.6, GL, .08); for (let t = t0 + 3.6; t < t1 - .8; t += 1.2) f(t, t + .06, .4, 3.6, 0xf6f6f2, .1); f(t1 - 3.2, t1, 0, 3.4, 0x141414, .12, -.1);   // shop glass, the dark passage at the south end
    sign(S + .12, (t0 + t1)/2, 4.1, 2.6, .5, 'N R D C', '#9e96a2', '#ffffff', 170);
    tree(S + 3, (t0 + t1)/2 + 2, 3.6); }
  g.add(grp); mergeStatic(grp); }

export function buildWindward(g, P3){ if (!CITY.bldgs.some(windOf)) return; const grp = new THREE.Group(), M = {}, mat = (hex, r = .8) => M[hex + ':' + r] || (M[hex + ':' + r] = std(hex, r)), glass = mat(0x2b3844, .2), B = k => CITY.bldgs.find(b => windOf(b) === WINDWARD[k]);
  // a wall to build on: from a to c (land points, left to right as you face it), with boxes placed along it (u), up (y) and out from it (o)
  const wall = (a, c, y0) => { const A = new THREE.Vector3(...P3(a[0], a[1], y0)), C = new THREE.Vector3(...P3(c[0], c[1], y0)), al = C.clone().sub(A), L = al.length(); al.normalize(); const out = new THREE.Vector3(-al.z, 0, al.x), ry = Math.atan2(out.x, out.z), at = (u, y, o) => A.clone().addScaledVector(al, u).addScaledVector(out, o).add(new THREE.Vector3(0, y, 0));
    const add = (ge, m, u, y, o) => { const me = new THREE.Mesh(ge, typeof m === 'number' ? mat(m) : m); me.position.copy(at(u, y, o)); me.rotation.y = ry; grp.add(me); return me; };
    return { L, at, ry, add, box: (u0, u1, ya, yb, m, d = .1, o = 0) => add(new THREE.BoxGeometry(u1 - u0, yb - ya, d), m, (u0 + u1)/2, (ya + yb)/2, o + d/2),
      plane: (w, h, m, u, y, o = .06) => add(new THREE.PlaneGeometry(w, h), m, u, y, o),
      arcade: (u0, u1, n, h, top, m, rise = 1) => { const sh = new THREE.Shape([[u0, 0], [u1, 0], [u1, top], [u0, top]].map(q => new THREE.Vector2(...q))), W = (u1 - u0)/n; for (let k = 0; k < n; k++){ const c0 = u0 + W*(k + .5), r = W*.5 - .32, ho = new THREE.Path(); ho.moveTo(c0 - r, .02); ho.lineTo(c0 + r, .02); ho.lineTo(c0 + r, h - r*rise); ho.absellipse(c0, h - r*rise, r, r*rise, 0, Math.PI, false); ho.lineTo(c0 - r, .02); sh.holes.push(ho); }   // a wall of round arches, dark behind
        add(new THREE.BoxGeometry(u1 - u0 - .1, top - .1, .04), 0x2a2725, (u0 + u1)/2, top/2, .02); add(new THREE.ExtrudeGeometry(sh, { depth: .45, bevelEnabled: false, curveSegments: 14 }), m, 0, 0, .12); } }; };
  const win = (W, u, y, w, h, fr = 0xf4f2ec) => { W.box(u - w/2 - .1, u + w/2 + .1, y - h/2 - .1, y + h/2 + .1, fr, .1); W.box(u - w/2, u + w/2, y - h/2, y + h/2, glass, .16); W.box(u - .04, u + .04, y - h/2, y + h/2, fr, .2); };
  const label = (tx, bg, fg, w, h, sz) => new THREE.MeshBasicMaterial({ map: labelTex(tx, bg, fg, w, h, sz) });
  const paint = (seed, cols) => new THREE.MeshStandardMaterial({ roughness: .85, map: canvasTex(512, 256, (x, w, h) => { const R = mulberry(seed); x.fillStyle = cols[0]; x.fillRect(0, 0, w, h); for (let i = 0; i < 9; i++){ x.strokeStyle = cols[1 + i % (cols.length - 1)]; x.lineWidth = 12 + R()*22; x.beginPath(); let y = R()*h; x.moveTo(-10, y); for (let a = 0; a <= w; a += 64) x.quadraticCurveTo(a + 32, y + (R() - .5)*170, a + 64, y += (R() - .5)*70); x.stroke(); } for (let i = 0; i < 26; i++){ x.fillStyle = cols[1 + (R()*(cols.length - 1)|0)]; x.beginPath(); x.arc(R()*w, R()*h, 5 + R()*20, 0, TAU); x.fill(); } }, false) });
  const gy = (a, c) => Math.max(landH(a[0], a[1] - 1), landH(c[0], c[1] - 1));
  if (B(0)){ const a = [382.2, 3350.4], c = [371, 3348.4], y0 = gy(a, c), H = B(0).top - y0, W = wall(a, c, y0), E = wall([371.4, 3377.4], a, y0);   // the white corner building (its Windward side, then its Pacific side)
    W.arcade(0, W.L, 3, 4.1, 5, 0xf4f2ec); W.box(0, W.L, 5.4, 5.6, 0xe4e1d8, .3); for (const u of [2, 5.6, 9.4]) win(W, u, 6.9, 1.2, 1.7); W.box(.2, W.L - .2, H - 1.5, H - 1.35, 0xe4e1d8, .2); W.plane(5, .7, label('GRAN BLANCO', '#f4f2ec', '#22262a', 512, 72, 56), W.L/2, 4.7, .62);
    E.arcade(E.L - 4.6, E.L, 1, 4.1, 5, 0xf4f2ec); E.box(E.L - 9, E.L, 5.4, 5.6, 0xe4e1d8, .3); for (const u of [E.L - 2, E.L - 6.5]) win(E, u, 6.9, 1.2, 1.7);
    E.plane(E.L - 10, H - .6, paint(41, ['#1f4fa0', '#e84a5f', '#ffd23f', '#3bceac', '#f7f7f2', '#ee964b']), (E.L - 10)/2 + .3, H/2, .08);
    for (let k = 0; k < 26; k++){ const on = k % 2 ? E : W, u = on === E ? E.L - (k*.53) % 9 : (k*.61) % 8, f = new THREE.Mesh(new THREE.IcosahedronGeometry(.5 + (k % 4)*.1, 0), mat(k % 5 ? 0xb3224f : 0x4f7a3a, .9)); f.position.copy(on.at(u, H + .25 - (k % 3)*.4, .1)); grp.add(f); } }
  if (B(1)){ const a = [371, 3348.4], c = [364, 3347.4], y0 = gy(a, c), H = B(1).top - y0, W = wall(a, c, y0); W.plane(W.L, H, paint(87, ['#dd5f5b', '#f6c34a', '#f08d6a', '#7fb9c9', '#e87b73']), W.L/2, H/2, .04); W.box(3.2, 6, 5.1, 7.6, 0xf3efe6, .14); W.box(3.35, 5.85, 5.25, 7.45, glass, .2); win(W, 1.6, 6.2, .5, 1.8, 0xa83c3c); W.arcade(0, W.L, 2, 3.4, 3.9, 0xdd5f5b); }
  if (B(2)){ const a = [364, 3347.4], c = [357, 3346.4], y0 = gy(a, c), H = B(2).top - y0, W = wall(a, c, y0); W.arcade(0, W.L, 2, 4, 4.9, 0xf1efe8); for (let k = 0; k < 4; k++) win(W, 1.2 + k*1.5, 6.9, .8, 1.6); W.box(0, W.L, H - .9, H - .75, 0xdedbd2, .2);
    W.box(W.L - .35, W.L - .2, 6, 10.4, 0x2c2c2e, 1.2); const st = W.add(new THREE.PlaneGeometry(1, 4.2), new THREE.MeshBasicMaterial({ side: THREE.DoubleSide, map: canvasTex(64, 256, (x, w, h) => { x.fillStyle = '#b5382e'; x.fillRect(0, 0, w, h); x.fillStyle = '#fff'; x.font = 'bold 38px sans-serif'; x.textAlign = 'center'; 'TATTOO'.split('').forEach((l, i) => x.fillText(l, w/2, 38 + i*42)); }, false, true) }), W.L - .38, 8.2, .65); st.rotation.y = W.ry - Math.PI/2; }
  if (B(3)){ const a = [357, 3346.4], c = [349.6, 3345.2], y0 = gy(a, c), W = wall(a, c, y0); W.arcade(0, W.L, 3, 3.9, 4.8, 0xf1efe8); }
  if (B(4)){ const a = [348.4, 3349], c = [333.8, 3346.8], y0 = gy(a, c), W = wall(a, c, y0); W.box(.5, W.L - .5, .2, 3.1, glass, .1); for (let u = .5; u < W.L; u += 3.4) W.box(u - .15, u + .15, 0, 3.4, 0x37393c, .25); W.box(.3, W.L - .3, 3.2, 3.5, 0xb9bcbf, 1.1); for (let u = 2.4; u < W.L - 1; u += 3.6) win(W, u, 7.4, 1.5, 1.9, 0x2d2f32); }
  if (B(5)){ const a = [376.8, 3329.6], c = [393.6, 3332], y0 = Math.max(landH(385, 3332), landH(393, 3333)), W = wall(a, c, y0), E = wall(c, [403.6, 3297.6], y0);   // the red one across the street
    for (const V of [W, E]){ V.box(.2, V.L - .2, .1, 3.9, 0x33201f, .06); V.box(0, V.L, 3.9, 4.5, 0x6b302d, .5); const n = Math.round(V.L/3.4); for (let k = 0; k <= n; k++){ const u = .3 + (V.L - .6)*k/n; V.add(new THREE.CylinderGeometry(.24, .28, 3.3, 12), 0xf1eee6, u, 1.75, .5); V.add(new THREE.CylinderGeometry(.46, .25, .55, 10), 0xf1eee6, u, 3.65, .5); } for (let u = 1.9; u < V.L - 1; u += 3.2) for (const y of [6.4, 9.8]) win(V, u, y, 1.2, 1.8, 0xe8ddcf); V.box(0, V.L, B(5).top - y0 - .5, B(5).top - y0, 0x5c2a28, .35); } }
  if (B(6)){ const a = [294.8, 3317], c = [309.6, 3319.2], y0 = Math.max(landH(300, 3320), landH(308, 3321)), W = wall(a, c, y0), u = W.L*.55, sh = r => { const q = new THREE.Shape(); q.moveTo(-r, 0); q.lineTo(-r, 3); q.absarc(0, 3, r, Math.PI, 0, true); q.lineTo(r, 0); return new THREE.ExtrudeGeometry(q, { depth: .06, bevelEnabled: false, curveSegments: 14 }); };   // the hostel's doorway
    W.add(sh(1.35), 0x3c4446, u, 0, .02); W.add(sh(1.2), 0xf6f3ea, u, 0, .1); W.box(u - .85, u + .85, 0, 2.5, 0xb3202a, .25); W.box(u - .02, u + .02, 0, 2.5, 0x7d151c, .28); W.plane(1.8, .36, label('BACKPACKER HOSTEL', '#b3202a', '#ffffff', 512, 100, 46), u, 2.78, .2); W.plane(1.7, .5, label('Samesun', '#f6f3ea', '#c22b33', 512, 150, 108), u, 3.35, .2); for (let k = .8; k < W.L; k += 2.6) for (let y = 5.6; y < 16; y += 3.3) win(W, k + .6, y, 1.1, 1.6); }
  if (B(7)){ const a = [359.4, 3405], c = [366.8, 3383], y0 = Math.max(landH(364, 3404), landH(369, 3385)), W = wall(a, c, y0), H = B(7).base + 17.5 - y0, L = W.L;   // the Hotel Erwin's front on Pacific
    const ga = new THREE.Shape([[0, 0], [L, 0], [L, H - 2.6], [L/2, H + 1.6], [0, H - 2.6]].map(q => new THREE.Vector2(...q))); W.add(new THREE.ExtrudeGeometry(ga, { depth: .25, bevelEnabled: false }), 0xf3f4f2, 0, 0, .02); const gb = new THREE.Shape([[2, 3.6], [L - 2, 3.6], [L - 2, H - 2.8], [L/2, H + .8], [2, H - 2.8]].map(q => new THREE.Vector2(...q))); W.add(new THREE.ExtrudeGeometry(gb, { depth: .08, bevelEnabled: false }), 0xb9ccd0, 0, 0, .28);
    for (const u of [5, 8.8, L - 8.8, L - 5]) W.box(u - .14, u + .14, 3.6, H - 1.6, 0x2b2f33, .2, .3); for (let f = 0; f < 4; f++){ const y = 5 + f*3; for (const u of [3.4, L - 3.4]) { W.box(u - .8, u + .8, y - .7, y + .9, 0x2b2f33, .14, .3); W.box(u - .7, u + .7, y - .6, y + .8, glass, .2, .3); } if (f < 3 || 1) for (const u of [6.9, L/2, L - 6.9]) W.box(u - .8, u + .8, y - 1, y + 1, glass, .14, .32); W.box(5, L - 5, y - 1.2, y - 1.05, 0xe9eceb, 1.1, .3); W.box(5, L - 5, y - 1.05, y - .1, new THREE.MeshStandardMaterial({ color: 0xcfe3e6, transparent: true, opacity: .4, roughness: .1 }), .04, 1.34); }
    W.plane(4, .9, label('HOTEL', '#b9ccd0', '#30353a', 512, 116, 100), L/2, H - .9, .4); W.box(3, L - 3, 2.9, 3.7, 0x26282b, 1.6, .2); W.plane(5, .62, label('hotel ERWIN', '#26282b', '#ffffff', 512, 64, 50), L/2, 3.3, 1.84); W.box(1.5, L - 1.5, .2, 2.8, glass, .1, .2); }
  // ---- the sign
  { const a = [381.8, 3350.2], c = [393.4, 3332], y0 = landH(387, 3341), W = wall(a, c, y0), top = 8.2, cable = (u, k) => top + k - .75*4*(u/W.L)*(1 - u/W.L) + .9*(u/W.L), wire = mat(0x2b2d30, .6); for (const k of [0, -1.45]) for (let i = 0; i < 20; i++){ const u0 = W.L*i/20, u1 = W.L*(i + 1)/20, p = W.at(u0, cable(u0, k), 0), q = W.at(u1, cable(u1, k), 0), me = new THREE.Mesh(new THREE.CylinderGeometry(.018, .018, p.distanceTo(q), 5), wire); me.position.copy(p).add(q).multiplyScalar(.5); me.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), q.clone().sub(p).normalize()); grp.add(me); }
    [...'VENICE'].forEach((l, i) => { const draw = glow => canvasTex(128, 128, (x, w, h) => { x.clearRect(0, 0, w, h); if (glow){ x.fillStyle = '#000'; x.fillRect(0, 0, w, h); } const P = { V: [[22, 8, 64, 118], [64, 118, 106, 8]], E: [[30, 12, 30, 116], [30, 14, 100, 14], [30, 64, 90, 64], [30, 114, 100, 114]], N: [[24, 118, 24, 10], [24, 10, 104, 118], [104, 118, 104, 10]], I: [[64, 10, 64, 118]], C: [[100, 18, 46, 18], [46, 18, 26, 40], [26, 40, 26, 88], [26, 88, 46, 110], [46, 110, 100, 110]] }[l];
        if (!glow){ x.strokeStyle = '#6f7476'; x.lineWidth = 20; x.lineCap = 'butt'; x.lineJoin = 'miter'; for (const [p, q, r, s] of P){ x.beginPath(); x.moveTo(p, q); x.lineTo(r, s); x.stroke(); } } x.fillStyle = glow ? '#fff2c4' : '#f4ecd0'; for (const [p, q, r, s] of P){ const n = Math.max(1, Math.round(Math.hypot(r - p, s - q)/17)); for (let k = 0; k <= n; k++){ x.beginPath(); x.arc(p + (r - p)*k/n, q + (s - q)*k/n, 4, 0, TAU); x.fill(); } } }, false);
      const m = new THREE.MeshStandardMaterial({ map: draw(false), emissive: 0xffffff, emissiveMap: draw(true), emissiveIntensity: .9, alphaTest: .4, side: THREE.DoubleSide, roughness: .6, metalness: .2 }), u = W.L*(.2 + i*.12), me = W.add(new THREE.PlaneGeometry(1.35, 1.35), m, u, cable(u, -.73), 0); me.rotation.z = .02 + (u/W.L - .5)*.12; }); }
  g.add(grp); mergeStatic(grp); }

export function buildNBeach(g, P3){ const grp = new THREE.Group(), M = {}, mat = (hex, r = .8) => M[hex + ':' + r] || (M[hex + ':' + r] = std(hex, r)), glass = mat(0x2c3b48, .2), bOf = k => CITY.bldgs.find(b => b.box && Math.abs(b.box[0] - NBEACH[k].s) < 1.2 && Math.abs(b.box[1] - NBEACH[k].t) < 1.2), topOf = (b, k) => NBEACH[k].ht ? b.top - b.h + NBEACH[k].ht : b.top;
  const bx = (a, b, c, d, y0, y1, hex) => { const me = new THREE.Mesh(new THREE.BoxGeometry(Math.abs(b - a), y1 - y0, Math.abs(d - c)), typeof hex === 'number' ? mat(hex) : hex); me.position.set(...P3((a + b)/2, (c + d)/2, (y0 + y1)/2)); grp.add(me); return me; };
  const hip = (s0, s1, t0, t1, y, rise, hex, over = .4) => { s0 -= over; s1 += over; t0 -= over; t1 += over; const W = s1 - s0, D = t1 - t0, m = Math.min(W, D)/2, ms = (s0 + s1)/2, mt = (t0 + t1)/2, r0 = W > D ? [s0 + m, mt] : [ms, t0 + m], r1 = W > D ? [s1 - m, mt] : [ms, t1 - m];   // a hipped roof
    const A = P3(s0, t0, y), B = P3(s1, t0, y), C = P3(s1, t1, y), E = P3(s0, t1, y), F = P3(...r0, y + rise), G = P3(...r1, y + rise), pos = W > D ? [A, F, B, B, F, G, B, G, C, C, G, E, E, G, F, E, F, A] : [A, F, B, B, F, G, B, G, C, C, G, E, E, G, F, E, F, A];
    const ge = new THREE.BufferGeometry(); ge.setAttribute('position', new THREE.Float32BufferAttribute(pos.flat(), 3)); ge.setAttribute('uv', new THREE.Float32BufferAttribute(new Array(pos.length*2).fill(0), 2)); ge.computeVertexNormals(); const mk = 'hip' + hex; const me = new THREE.Mesh(ge, M[mk] || (M[mk] = new THREE.MeshStandardMaterial({ color: hex, roughness: .85, side: THREE.DoubleSide }))); me.castShadow = true; grp.add(me); };
  const win = (s, t, y, w, h, face, sh) => { if (face === 's'){ bx(s - .04, s + .04, t - w/2 - .08, t + w/2 + .08, y - h/2 - .08, y + h/2 + .08, 0xf6f4ee); bx(s - .07, s + .07, t - w/2, t + w/2, y - h/2, y + h/2, glass); if (sh) for (const d of [-1, 1]) bx(s - .09, s + .09, t + d*(w/2 + .28) - .2, t + d*(w/2 + .28) + .2, y - h/2, y + h/2, sh); }
    else { bx(s - w/2 - .08, s + w/2 + .08, t - .04, t + .04, y - h/2 - .08, y + h/2 + .08, 0xf6f4ee); bx(s - w/2, s + w/2, t - .07, t + .07, y - h/2, y + h/2, glass); } };
  const arch = (s, t, y, w, h, hex) => { const sh = new THREE.Shape(); sh.moveTo(-w/2, 0); sh.lineTo(-w/2, h - w/2); sh.absarc(0, h - w/2, w/2, Math.PI, 0, true); sh.lineTo(w/2, 0); sh.closePath(); const ge = new THREE.ExtrudeGeometry(sh, { depth: .12, bevelEnabled: false }); const me = new THREE.Mesh(ge, typeof hex === 'number' ? mat(hex) : hex); me.position.set(...P3(s, t, y)); me.rotation.y = Math.PI/2; grp.add(me); };
  const tree = (s, t, h) => { const y = landH(s, t), tr = new THREE.Mesh(new THREE.CylinderGeometry(.15, .24, h, 7), mat(0x8d7b68)); tr.position.set(...P3(s, t, y + h/2)); grp.add(tr); for (let k = 0; k < 9; k++){ const fr = new THREE.Mesh(new THREE.ConeGeometry(.32, 2.3, 4).translate(0, 1.1, 0), mat(0x4c6b35)); fr.position.set(...P3(s, t, y + h)); fr.rotation.set(0, k*TAU/9, 0); fr.rotateZ(1.25 + (k % 3)*.3); grp.add(fr); } };
  { const b = bOf(0); if (b){ const y = topOf(b, 0), g0 = b.base + .4, R = 0x6b4b3f, R2 = 0x7d4a40; hip(284, 306, -1111, -1102.8, y, 4.2, R); hip(304.8, 313, -1111.6, -1095.6, y, 3.9, R); hip(275.2, 286.2, -1111.2, -1097, y, 5, R2);   // the Norman one
      bx(276.2, 277.6, -1098.6, -1097, g0, y + 7.4, 0xf3f0e6); bx(276, 277.8, -1098.8, -1096.8, y + 7.4, y + 7.7, 0xf3f0e6);
      for (const t of [-1108.8, -1106, -1103.2, -1100.4]){ bx(275.1, 278, t - .85, t + .85, y - .6, y + 1.1, 0x6b4438); win(275.02, t, y + .25, 1, 1.1, 's'); const sh = new THREE.Shape([[-1.1, 0], [1.1, 0], [0, 1.5]].map(q => new THREE.Vector2(...q))), me = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: 3.2, bevelEnabled: false }), mat(R2)); me.position.set(...P3(274.8, t, y + 1.1)); me.rotation.y = Math.PI/2; grp.add(me); }
      for (const t of [-1108.5, -1105, -1101.5]) win(275.1, t, g0 + 1.6, 1.3, 1.4, 's'); for (let s = 288; s < 304; s += 3.1) for (const yy of [1.5, 4.2]) win(s, -1111.15, g0 + yy, 1, 1.2, 't'); for (const t of [-1102, -1098.5]) for (const yy of [1.5, 4.2]) win(312.85, t, g0 + yy, .9, 1.2, 's'); } }
  { const b = bOf(1); if (b){ const y = topOf(b, 1), g0 = b.base + .4, T = 0x9a4b36, S = 307.05;   // the Spanish one
      for (const [a, c, d, e, r] of [[297.6, 307, -1156.2, -1147, 1.7], [300.5, 307, -1169.2, -1157.2, 1.3], [293.6, 306.2, -1182.8, -1170, 1.8], [275, 288.6, -1155, -1147.2, 1.6], [278, 290, -1168, -1157, 1.7], [280, 293.2, -1182, -1174.6, 1.6]]) hip(a, c, d, e, y, r, T);
      hip(282, 286, -1164.5, -1160.5, y + 2.6, 1, T, .3); bx(282, 286, -1164.5, -1160.5, y, y + 2.6, 0xf5f3ed); for (const [s, t] of [[300, -1148.4], [296, -1181], [287, -1150]]) bx(s - .4, s + .4, t - .5, t + .5, y, y + 2.6, 0xf5f3ed);
      for (const t of [-1149.4, -1153.8]){ bx(S, S + .1, t - 1.5, t + 1.5, g0, g0 + 2.4, 0x2b4650); win(S, t, g0 + 4.2, 1, 1.9, 's'); win(S, t, g0 + 7.4, 1.3, 1, 's'); } bx(S, S + 1.2, -1156, -1147.2, g0 + 2.9, g0 + 3.05, 0xf1efe8); for (let t = -1156; t <= -1147.1; t += .4) bx(S + 1.12, S + 1.16, t - .02, t + .02, g0 + 3.05, g0 + 3.95, 0x3a3230); bx(S + 1.08, S + 1.2, -1156, -1147.2, g0 + 3.95, g0 + 4.03, 0x3a3230); { const m = bx(S, S + 1.6, -1156.2, -1147, g0 + 5.6, g0 + 5.75, T); m.rotation.z = -.28; }
      for (const t of [-1160.4, -1166]){ win(S, t, g0 + 4.9, 1.2, 2.6, 's', 0x24403a); bx(S, S + .5, t - 1.1, t + 1.1, g0 + 3.4, g0 + 3.5, 0x2a2624); bx(S + .44, S + .5, t - 1.1, t + 1.1, g0 + 3.5, g0 + 4.2, 0x2a2624); arch(S, t, g0, 2.2, 2.5, 0x2d2723); win(S, t, g0 + 7.7, .7, .7, 's'); } arch(S, -1163.2, g0, 1.2, 2.7, 0x3a2c24);
      { const lat = new THREE.MeshStandardMaterial({ map: canvasTex(64, 64, (x, w, h) => { x.fillStyle = '#39302b'; x.fillRect(0, 0, w, h); x.strokeStyle = '#d9d2c2'; x.lineWidth = 5; for (let i = -64; i < 128; i += 16){ x.beginPath(); x.moveTo(i, 0); x.lineTo(i + 64, 64); x.moveTo(i + 64, 0); x.lineTo(i, 64); x.stroke(); } }), roughness: .9 }); arch(306.2, -1176, g0 + .1, 4.6, 5.8, lat); bx(306.15, 306.5, -1178.1, -1173.9, g0, g0 + 2.5, 0x28221e); } win(306.3, -1172, g0 + 7.2, .9, 1.1, 's'); win(306.3, -1176, g0 + 7.4, .9, 1.1, 's'); win(306.3, -1180.6, g0 + 5.2, 1, 1.7, 's'); win(306.3, -1180.6, g0 + 1.6, 1.4, 1.3, 's');
      for (const t of [-1148.6, -1151, -1153.4]){ win(274.95, t, g0 + 1.5, 1.4, 1.8, 's'); win(274.95, t, g0 + 5.2, 1.1, 1.4, 's'); } for (const t of [-1160, -1163, -1166]) win(277.75, t, g0 + 5, 1.2, 1.6, 's'); for (const t of [-1176.6, -1180]) win(279.9, t, g0 + 5, 1.1, 1.5, 's'); } }
  { const b = bOf(2); if (b){ const y = topOf(b, 2), g0 = b.base + .4;   // the Jonathan Club
      bx(272.5, 292, -1512, -1494, y - 1, y + 1.5, 0xe9dbb8); hip(272.5, 292, -1512, -1494, y + 1.5, 1.2, 0xded8c6); hip(249, 254, -1573, -1568.8, y, 1.4, 0xb5583a); bx(268, 283, -1550, -1516, y, y + .9, 0xe4d6b2);
      b.p.forEach((a, i) => { const c = b.p[(i + 1) % b.p.length], L = Math.abs(c[1] - a[1]); if (L < 4 || Math.abs(c[0] - a[0]) > 2) return; const ms = (a[0] + c[0])/2, mt = (a[1] + c[1])/2, sd = inPoly(b.p, ms + .3, mt) ? -1 : 1, n = Math.max(1, Math.round(L/2.9)); for (let k = 0; k < n; k++){ const f = (k + .5)/n, s = lerp(a[0], c[0], f) + sd*.06, t = lerp(a[1], c[1], f); win(s, t, g0 + 6.1, 1.7, 1.6, 's'); if (sd < 0) win(s, t, g0 + 1.7, 2.1, 2.6, 's'); } });
      const t0 = new THREE.Mesh(new THREE.ConeGeometry(8.5, 4, 8, 1, true), new THREE.MeshStandardMaterial({ map: canvasTex(256, 16, (x, w, h) => { for (let i = 0; i < 16; i++){ x.fillStyle = i % 2 ? '#ffffff' : '#2d5fa8'; x.fillRect(i*16, 0, 16, h); } }), roughness: .8, side: THREE.DoubleSide })); t0.position.set(...P3(228, -1462, landH(228, -1462) + 5)); grp.add(t0);   // the tent
      for (let k = 0; k < 8; k++){ const a = k*TAU/8, s = 228 + Math.cos(a)*8.2, t = -1462 + Math.sin(a)*8.2; bx(s - .06, s + .06, t - .06, t + .06, landH(s, t), landH(s, t) + 3.1, 0xf0f0ee); }
      for (let i = 0; i < 9; i++) for (let j = 0; j < 14; j++){ const s = 196 + i*2.3, t = -1566 + j*2.6, h = landH(s, t); bx(s - .75, s + .6, t - .33, t + .33, h + .25, h + .33, 0xf6f6f3); const bk = bx(s + .55, s + .62, t - .33, t + .33, h + .3, h + .95, 0xf6f6f3); bk.rotation.z = -.35; }   // rows of white beach chairs facing the sea
      for (const [s, t, h] of [[246, -1545, 11], [243, -1538, 13], [250, -1530, 12], [255, -1512, 13], [257, -1503, 11], [261, -1488, 12], [244, -1566, 10], [240, -1556, 13], [252, -1496, 14]]) tree(s, t, h); } }
  { const b = bOf(3); if (b){ const y = b.top, g0 = b.base + .4, n = 5, fh = (y - g0)/n; for (let f = 0; f < n; f++){ const yy = g0 + f*fh; for (const t of [-1711.5, -1704.2, -1697]){ bx(232.7, 232.95, t - 2.5, t + 2.5, yy + .3, yy + 2.5, glass); if (f) { bx(231.3, 232.9, t - 2.9, t + 2.9, yy - .05, yy + .12, 0xf6f4ee); bx(231.3, 231.4, t - 2.9, t + 2.9, yy + .12, yy + 1.05, 0xf6f4ee); } }
        for (let s = 238; s < 282; s += 7.2){ const tn = lerp(-1715.8, -1718, (s - 232.4)/50.6), ts = lerp(-1692.8, -1694.2, (s - 233.6)/50.4); win(s, tn - .05, yy + 1.5, 2.4, 1.6, 't'); win(s, ts + .05, yy + 1.5, 2.4, 1.6, 't'); } } } }   // the apartments
  for (const [s, t, h] of [[270, -1143, 14], [268, -1152, 15], [266, -1160, 13], [269, -1172, 15], [267, -1186, 12], [300, -1189, 13], [303, -1200, 11], [271, -1120, 12]]) tree(s, t, h);   // tall fan palms round the two houses
  g.add(grp); mergeStatic(grp); }

export function buildEline(g, P3){ const E = ELINE, rails = [], bal = [], road = [], poles = [], ground = [];
  const SMC_D = E.stations[1].d, smcOff = d => { const k = clamp((Math.abs(d - SMC_D) - 45)/35, 0, 1); return -4.4 - 5.9*(1 - k*k*(3 - 2*k)); };   // (17th St/SMC has an island platform, so the north track swings out round it)
  { let lo = 1e9, hi = -1e9; for (let i = 0; i < E.p.length - 1; i++){ const d0 = E.cum[i], d1 = E.cum[i + 1], L = d1 - d0; if (L >= .1 && Math.abs((d0 + d1)/2 - SMC_D) < 80 + L/2){ lo = Math.min(lo, d0); hi = Math.max(hi, d1); } }
    const at = d => { const [s, t, a, h] = elineAt(d), o = smcOff(d); return [s - Math.sin(a)*o, t + Math.cos(a)*o, h]; };
    for (let d = lo; d < hi - .01; d += 2){ const e = Math.min(hi, d + 2), P = at(d), Q = at(e), L = Math.hypot(Q[0] - P[0], Q[1] - P[1]), ang = -Math.atan2(Q[1] - P[1], Q[0] - P[0]), ns = -(Q[1] - P[1])/L, nt = (Q[0] - P[0])/L, ms = (P[0] + Q[0])/2, mt = (P[1] + Q[1])/2, h = (P[2] + Q[2])/2;
      const street = ms < 2212; for (const sg of [-.72, .72]){ const r = new THREE.BoxGeometry(L + .02, .14, .08); r.rotateY(ang); r.translate(...P3(ms + ns*sg, mt + nt*sg, h + (street ? .07 : .1))); rails.push(r); }
      if (!street){ const bb = new THREE.BoxGeometry(L + .05, .12, 3); bb.rotateY(ang); bb.translate(...P3(ms, mt, h + .03)); bal.push(bb); } } }
  for (let i = 0; i < E.p.length - 1; i++){ const d0 = E.cum[i], d1 = E.cum[i + 1], [s0, t0, a0, h0] = elineAt(d0), [s1, t1, , h1] = elineAt(d1), L = Math.hypot(s1 - s0, t1 - t0); if (L < .1) continue;
    const ns = -Math.sin(a0), nt = Math.cos(a0), ms = (s0 + s1)/2, mt = (t0 + t1)/2, h = (h0 + h1)/2, ang = -a0, street = ms < 2212;
    const nearSMC = Math.abs((d0 + d1)/2 - SMC_D) < 80 + L/2;
    if (ms > 886) for (const off of nearSMC ? [0] : [-4.4, 0]){   /* (the train's own track and the one north of it, as mapped in town) */ for (const sg of [-.72, .72]){ const r = new THREE.BoxGeometry(L, .14, .08); r.rotateY(ang); r.translate(...P3(ms + ns*(off + sg), mt + nt*(off + sg), h + (street ? .07 : .1))); rails.push(r); }
      if (!street){ const b = new THREE.BoxGeometry(L, .12, 3); b.rotateY(ang); b.translate(...P3(ms + ns*off, mt + nt*off, h + .03)); bal.push(b); } }
    if (ms > 1240 && ms < 2750){ const w = street ? 24 : 9, q = new THREE.BoxGeometry(L + .2, .1, w); q.rotateY(ang); q.translate(...P3(ms, mt, h - .02)); (street ? road : bal).push(q);   // (Colorado Ave out here, past the edge of the map)
      const gq = new THREE.BoxGeometry(L + .4, .1, 150); gq.rotateY(ang); gq.translate(...P3(ms, mt, h - .12)); ground.push(gq); }
    if (i % 5 === 0 && ms > 890){ const pole = new THREE.CylinderGeometry(.09, .09, 7, 6); pole.translate(...P3(ms + ns*(street ? -2.2 : 4.2), mt + nt*(street ? -2.2 : 4.2), h + 3.5));   /* (in the street: between the tracks; they stood in the train's way) */ poles.push(pole); } }   // (the poles that hold up the overhead wire)
  const M = (arr, m) => { if (arr.length) g.add(new THREE.Mesh(mergeGeometries(arr), m)); };
  M(rails, std(0x9aa0a6, .35, .8)); M(bal, std(0x6f6a62, .95)); M(road, std(0x3c3f44, .9)); M(poles, std(0x6d7176, .5, .5)); M(ground, std(0x8f8e86, .95));
  { const R = mulberry(17), geos = [], cc = new THREE.Color();   // stand-in blocks along the line, out past the edge of the map
    for (let d = 0; d < E.L; d += 26){ const [s, t, a, h] = elineAt(d); if (s < 1300 || s > 2700) continue; const ns = -Math.sin(a), nt = Math.cos(a);
      for (const side of [-1, 1]) for (const off of [20, 48]){ if (R() < .25) continue; const w = 14 + R()*8, dd = 16 + R()*10, hh = 5 + R()*R()*16, cs = s + ns*side*(off + dd/2), ct = t + nt*side*(off + dd/2), box = new THREE.BoxGeometry(w, hh, dd); box.rotateY(-a); box.translate(...P3(cs, ct, h - .1 + hh/2));
        cc.setHex([0xe8dcc8, 0xd9d4ca, 0xc9cfd2, 0xe3cdb5, 0xf2ede2, 0xcfc3b0][(R()*6)|0]); const n = box.attributes.position.count, cols = new Float32Array(n*3); for (let k = 0; k < n; k++){ const f = box.attributes.normal.getY(k) > .5 ? .8 : 1; cols[k*3] = cc.r*f; cols[k*3 + 1] = cc.g*f; cols[k*3 + 2] = cc.b*f; } box.setAttribute('color', new THREE.BufferAttribute(cols, 3)); box.deleteAttribute('uv'); geos.push(box); } }
    M(geos, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .9 })); }
  E.stations[0].plat = dsmP(34, .9);   // (Downtown: buildDSM)
  /* 17th St/SMC (2016), from Commons "MetroELineSMCStation.jpg" (May 2016): an island platform between the two tracks, gray pavers with
     yellow edges, a row of slate-blue columns down the middle under flat roofs, and at the street end the way in: two blue posts holding the
     black 17th St/SMC Station sign, the red MUST VALIDATE FARE HERE board, an art panel on top, TAP validators and the silver Metro Fares
     machines. (Guesses: the length, the roofs' spans, the ramp, which end the entrance is: the downtown end) */
  for (const S of E.stations){ if (S.end) continue; const [s, t, a, h] = elineAt(S.d), plat = new THREE.Group(), PH = .95, Z0 = -8.8, Z1 = -1.5, ZC = (Z0 + Z1)/2, X0 = -41, X1 = 41;
    const box = (x0, x1, y0, y1, z0, z1, m) => { const me = new THREE.Mesh(new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0), m); me.position.set((x0 + x1)/2, (y0 + y1)/2, (z0 + z1)/2); plat.add(me); return me; };
    const pave = std(0xa8a7a2, .9), yel = std(0xf2c21b, .6), blu = std(0x5e7a89, .5, .3), roof = std(0xd4d8db, .55, .35), silver = std(0xb9bec2, .35, .6), dark = std(0x1d2024, .5);
    box(X0, X1, 0, PH, Z0, Z1, pave); for (const z of [Z0, Z1 - .6]) box(X0, X1, PH, PH + .02, z, z + .6, yel);
    { const ramp = new THREE.Mesh(new THREE.BoxGeometry(10.2, .2, Z1 - Z0), pave); ramp.rotation.z = Math.atan2(PH, 10); ramp.position.set(X0 - 5, PH/2 - .08, ZC); plat.add(ramp); }   // (the ramp down to the street at the downtown end)
    for (const z of [Z0 + .1, Z1 - .1]){ const tr = new THREE.Mesh(new THREE.BoxGeometry(10.05, .07, .06), blu); tr.rotation.z = Math.atan2(PH, 10); tr.position.set(X0 - 5, PH/2 + 1, z); plat.add(tr); for (let x = X0 - 9.5; x <= X0; x += 1.9){ const y0 = PH*(1 - (X0 - x)/10); box(x - .03, x + .03, y0 - .1, y0 + 1, z - .03, z + .03, blu); } }
    for (const [r0, r1] of [[-34, -6], [2, 34]]){ for (let x = r0 + 2; x <= r1 - 2; x += 8) box(x - .15, x + .15, PH, PH + 3.8, ZC - .15, ZC + .15, blu); box(r0, r1, PH + 3.8, PH + 3.95, Z0 + .3, Z1 - .3, roof); box(r0, r1, PH + 3.65, PH + 3.8, ZC - .2, ZC + .2, blu); }
    for (const x of [-26, -14, 10, 22]) box(x - 1.2, x + 1.2, PH + .42, PH + .5, ZC + .3, ZC + .8, blu);   // (benches)
    // the way in at the downtown end
    const E0 = X0 + 3; for (const z of [Z0 + .5, Z1 - .5]) box(E0 - .14, E0 + .14, PH, PH + 4.6, z - .14, z + .14, blu);
    box(E0 - .25, E0 + .25, PH + 4.6, PH + 4.75, Z0 + .2, Z1 - .2, roof);
    const face = (w, hgt, y, tex) => { const m = new THREE.MeshBasicMaterial({ map: tex }); for (const r of [0, Math.PI]){ const p = new THREE.Mesh(new THREE.PlaneGeometry(w, hgt), m); p.rotation.y = r - Math.PI/2; p.position.set(E0 + (r ? .06 : -.06), y, ZC); plat.add(p); } };
    box(E0 - .05, E0 + .05, PH + 2.3, PH + 3.4, Z0 + .6, Z1 - .6, dark);
    face(Z1 - Z0 - 1.3, .45, PH + 3.15, labelTex(S.name + ' Station Ⓔ', '#141618', '#ffffff', 1024, 72, 46));
    face(Z1 - Z0 - 1.3, .55, PH + 2.6, labelTex('MUST VALIDATE FARE HERE', '#d7262e', '#ffffff', 1024, 84, 50));
    face(Z1 - Z0 - 1.3, 1.2, PH + 4.05, canvasTex(512, 96, (x, w, hh) => { const R = mulberry(17); for (let i = 0; i < 46; i++){ x.fillStyle = ['#e8b04a', '#d3523c', '#3f7fb5', '#6fb07a', '#f2e6c8', '#8a5fa8', '#2b3a4a'][(R()*7)|0]; x.fillRect(i*w/46, 0, w/46 + 1, hh*(.55 + R()*.45)); } x.fillStyle = '#cfe3ec'; x.fillRect(0, 0, w, hh*.18); }, false));   // (the art panel on top: a guess at its colors)
    for (const z of [Z0 + 1.5, Z1 - 1.5]){ box(E0 + 1.2, E0 + 1.5, PH, PH + 1.15, z - .15, z + .15, silver); box(E0 + 1.15, E0 + 1.55, PH + 1.15, PH + 1.3, z - .2, z + .2, yel); }   // (TAP validators)
    box(E0 + 3, E0 + 3.9, PH, PH + 2.1, Z1 - 1.6, Z1 - .7, silver); box(E0 + 2.97, E0 + 3, PH + 1.1, PH + 1.9, Z1 - 1.5, Z1 - .8, dark);   // (the Metro Fares machine)
    for (const z of [Z0 + 1, ZC, Z1 - 1]) box(X0 - 10.6, X0 - 10.3, 0, .9, z - .12, z + .12, yel);   // (yellow posts at the foot of the ramp)
    const o = ZC; S.plat = [s - Math.sin(a)*o, t + Math.cos(a)*o];
    plat.position.set(...P3(s, t, h)); plat.rotation.y = -a; g.add(plat); }
  { const silver = std(0xb4b9bc, .3, .6), light = std(0xd9dcdb, .5, .2), yel = std(0xe6dc1f, .5), dark = std(0x17191c, .35, .2), floorM = std(0x4a4f55, .8), seatM = std(0x1f3a63, .7), glass = new THREE.MeshStandardMaterial({ color: 0x1d262d, roughness: .08, metalness: .3, transparent: true, opacity: .5, depthWrite: false });
    // the train, as in photos at this station (July 2017, Oct 2022, Nov 2025): silver sides with dark windows and double doors and a low yellow stripe, Metro Rail along the light
    // roof edge, and at both ends of each car a black face with yellow corners, headlights and an amber destination sign. The floor is level with the platform. (Window and door spacing, sizes and the inside are guesses.)
    const dest = t => canvasTex(512, 72, x => { x.fillStyle = '#0c0d0e'; x.fillRect(0, 0, 512, 72); x.fillStyle = '#ffa51f'; x.font = 'bold 52px monospace'; x.textAlign = 'center'; x.fillText(t, 256, 54); }, false), car = new THREE.Group();
    E.dest = [dest('SANTA MONICA'), dest('ATLANTIC')]; E.destM = new THREE.MeshBasicMaterial({ map: E.dest[0] });
    const bx = (x0, x1, y0, y1, z0, z1, m) => { const me = new THREE.Mesh(new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0), m); me.position.set((x0 + x1)/2, (y0 + y1)/2, (z0 + z1)/2); car.add(me); }, H = 13.3, open = [];
    for (const c of [-8.6, -3.2, 3.2, 8.6]) open.push([c - .68, c + .68, 1]); for (const c of [-11.5, -6.75, -5.05, -1.05, 1.05, 5.05, 6.75, 11.5]) open.push([c - .7, c + .7, 0]); open.sort((a, b) => a[0] - b[0]);
    for (const sd of [-1, 1]){ const z = (a, b) => sd > 0 ? [a, b] : [-b, -a], W = (x0, x1, y0, y1, m, a = 1.24, b = 1.32) => bx(x0, x1, y0, y1, ...z(a, b), m); let x = -H;
      for (const [x0, x1, door] of [...open, [H, H, 2]]){ if (x0 > x) W(x, x0, .95, 3.05, silver); if (door === 0){ W(x0, x1, .95, 1.75, silver); W(x0, x1, 2.8, 3.05, silver); W(x0, x1, 1.75, 2.8, glass); } if (door === 1){ W(x0, x1, .95, 1.5, light); W(x0, x1, 2.85, 3.05, light); W(x0, x1, 1.5, 2.85, glass); W((x0 + x1)/2 - .04, (x0 + x1)/2 + .04, .95, 2.9, dark, 1.25, 1.34); } x = x1; }
      W(-H, H, .5, .95, silver); W(-H + 1.2, H - 1.2, .62, .72, yel, 1.3, 1.335); W(-H, H, 3.05, 3.5, light, 1.1, 1.3);
      for (const e of [-1, 1]){ const X = (a, b) => e > 0 ? [a, b] : [-b, -a]; bx(...X(H - .55, H + .06), .5, 3.5, ...z(1.26, 1.345), yel); bx(...X(H - 2.6, H + .04), 3.07, 3.52, ...z(1.12, 1.32), yel); bx(...X(H - .05, H + .12), .6, 3.5, ...z(1.02, 1.34), yel); bx(...X(H + .1, H + .16), .98, 1.16, ...z(.55, .9), std(0xfff6dc, .3)); } 
      const t = new THREE.Mesh(new THREE.PlaneGeometry(4.2, .4), new THREE.MeshBasicMaterial({ map: labelTex('Metro Rail', '#d9dcdb', '#7d858a', 1024, 98, 92) })); t.position.set(sd*-4.5, 3.28, sd*1.306); t.rotation.y = sd > 0 ? 0 : Math.PI; car.add(t); }
    bx(-H, H, 3.5, 3.62, -1.2, 1.2, light); bx(-8, -3, 3.62, 3.85, -.8, .8, light); bx(3, 8, 3.62, 3.85, -.8, .8, light); bx(-H, H, .85, 1, -1.24, 1.24, floorM); for (const c of [-8.6, 0, 8.6]) bx(c - 1.6, c + 1.6, .15, .6, -1, 1, dark);   // the roof, the floor, the wheels
    for (const e of [-1, 1]){ const X = (a, b) => e > 0 ? [a, b] : [-b, -a]; bx(...X(H, H + .1), .6, .88, -1.03, 1.03, dark); bx(...X(H, H + .1), .88, 1.35, -1.03, 1.03, yel); bx(...X(H, H + .1), 1.35, 1.65, -1.03, 1.03, dark); bx(...X(H, H + .08), 1.65, 2.9, -1.03, 1.03, glass); bx(...X(H, H + .1), 2.9, 3.6, -1.03, 1.03, dark);
      const put = (w, h, y, m) => { const me = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m); me.position.set(e*(H + .115), y, 0); me.rotation.y = e*Math.PI/2; car.add(me); };
      put(1.5, .21, 3.1, E.destM); put(.3, .3, 1.1, new THREE.MeshBasicMaterial({ transparent: true, map: canvasTex(64, 64, x => { x.clearRect(0, 0, 64, 64); x.fillStyle = '#17191c'; x.beginPath(); x.arc(32, 32, 31, 0, TAU); x.fill(); x.fillStyle = '#fff'; x.font = 'bold 42px Arial'; x.textAlign = 'center'; x.fillText('M', 32, 47); }, false) })); }
    for (const c of [-6.6, -5.2, -1.4, 0, 1.4, 5.2, 6.6]) for (const z of [-.8, .8]){ bx(c - .24, c + .24, 1, 1.45, z - .42, z + .42, seatM); bx(c - .3, c - .22, 1.45, 2, z - .42, z + .42, seatM); }
    { const a = (x0, y0, x1, y1) => { const l = Math.hypot(x1 - x0, y1 - y0), me = new THREE.Mesh(new THREE.BoxGeometry(l, .05, .05), dark); me.position.set((x0 + x1)/2, (y0 + y1)/2, 0); me.rotation.z = Math.atan2(y1 - y0, x1 - x0); car.add(me); }; a(-.5, 3.65, .7, 4.8); a(.7, 4.8, -.3, 5.9); bx(-.35, -.25, 5.9, 5.96, -.8, .8, dark); }   // the arm up to the wire
    mergeStatic(car); for (let k = 0; k < 3; k++){ const c = car.clone(); g.add(c); E.cars.push(c); } }
  elineStep(0); }

export function buildDSM(g, P3, palmOf){ const grp = new THREE.Group(), M = {}, mat = (hex, r = .8, m = 0) => M[hex + ':' + r + ':' + m] || (M[hex + ':' + r + ':' + m] = std(hex, r, m)), { BY, PY, L } = DSM, ry = Math.atan2(-(dsmP(1, 0)[1] - dsmP(0, 0)[1]), dsmP(1, 0)[0] - dsmP(0, 0)[0]);
  const steel = mat(0x6d8596, .5, .3), conc = mat(0xb4b1aa, .9), tile = mat(0xc3c1bb, .9), yel = mat(0xf2bd1d, .7), silver = mat(0xb9bec2, .35, .6), blk = mat(0x1b1f23, .5), rail = mat(0xa9afb3, .35, .6);
  const box = (u0, u1, v0, v1, y0, y1, m) => { const me = new THREE.Mesh(new THREE.BoxGeometry(u1 - u0, y1 - y0, v1 - v0), m); me.position.set(...P3(...dsmP((u0 + u1)/2, (v0 + v1)/2), (y0 + y1)/2)); me.rotation.y = ry; grp.add(me); return me; };
  const bx = (s0, s1, t0, t1, y0, y1, m) => { const me = new THREE.Mesh(new THREE.BoxGeometry(s1 - s0, y1 - y0, t1 - t0), m); me.position.set(...P3((s0 + s1)/2, (t0 + t1)/2, (y0 + y1)/2)); grp.add(me); return me; };
  const bar = (a, b, r, m) => { const A = new THREE.Vector3(...P3(...a)), B = new THREE.Vector3(...P3(...b)), me = new THREE.Mesh(new THREE.CylinderGeometry(r, r, A.distanceTo(B), 7), m); me.position.copy(A).add(B).multiplyScalar(.5); me.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), B.sub(A).normalize()); grp.add(me); };
  const sign = (txt, w, h, sp, y, turn, bg = '#1b1f23', fg = '#ffffff', tw = 1024, fs = 76) => { for (const k of [0, Math.PI]){ const me = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: labelTex(txt, bg, fg, tw, Math.round(tw*h/w), fs) })); me.position.set(...P3(...sp, y)); me.rotation.y = turn + k; me.translateZ(.07); grp.add(me); } };
  // ---- the track bed and the three tracks
  box(0, L + 6, -6.2, 13.3, BY - 2.2, BY, mat(0xa5a199, .95)); for (const v of DSM.tracks) for (const k of [-.72, .72]) box(.8, L + 6, v + k - .04, v + k + .04, BY, BY + .06, mat(0x7d8285, .35, .8));
  for (const v of DSM.tracks) box(.2, .8, v - 1.1, v + 1.1, BY, BY + 1, mat(0xc0392b, .6));   // the stops at the ends of the tracks
  // ---- the platforms
  const perf = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: .5, metalness: .3, side: THREE.DoubleSide, alphaTest: .5, map: canvasTex(64, 64, x => { x.clearRect(0, 0, 64, 64); x.fillStyle = '#7f8a91'; x.fillRect(0, 0, 64, 64); x.globalCompositeOperation = 'destination-out'; for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++){ x.beginPath(); x.arc(8 + i*16, 8 + j*16, 4.4, 0, TAU); x.fill(); } x.globalCompositeOperation = 'source-over'; }, false) }); perf.map.wrapS = perf.map.wrapT = THREE.RepeatWrapping;
  DSM.plats.forEach(([a, b], pi) => { const c = (a + b)/2; box(0, L, a, b, BY, PY, conc); box(0, L, a + .6, b - .6, PY, PY + .02, tile);
    for (const [e0, e1] of [[a - .02, a + .6], [b - .6, b + .02]]) box(0, L, e0, e1, PY - .32, PY + .03, yel);   // the yellow edges
    for (let k = 0; k < 6; k++) box(L + k*.46, L + (k + 1)*.46, a + .3, b - .3, BY, PY - (k + 1)*.166, conc);   // the stairs at the 5th St end, with the frame over them
    for (const v of [a + .5, b - .5]){ bar([...dsmP(L - .4, v), PY], [...dsmP(L - .4, v), PY + 4.2], .13, steel); for (const q of [a + .35, b - .35]) bar([...dsmP(L, q), PY + .95], [...dsmP(L + 2.8, q), BY + .95], .03, rail); }
    box(L - .55, L - .25, a + .4, b - .4, PY + 4, PY + 4.25, steel); sign('No Platform Access', 3.2, .3, dsmP(L - .4, c), PY + 2.45, ry + Math.PI/2); for (let v = a + .75; v <= b - .7; v += .15) box(L - .43, L - .37, v - .025, v + .025, PY + .1, PY + 1.6, steel);
    { const art = new THREE.MeshBasicMaterial({ map: canvasTex(512, 170, x => { const R = mulberry(51 + pi), C = pi ? ['#1f6fb2', '#7ec8e3', '#f6d55c', '#ed553b', '#ffffff'] : ['#7b2d3b', '#d95d39', '#f0a202', '#3b1f2b', '#f7e1c4']; x.fillStyle = C[0]; x.fillRect(0, 0, 512, 170); for (let i = 0; i < 34; i++){ x.fillStyle = C[1 + ((R()*4)|0)]; x.beginPath(); x.ellipse(R()*512, R()*170, 12 + R()*46, 8 + R()*22, R()*3, 0, TAU); x.fill(); } }, false) });   // (made-up shapes, not the real artwork)
      for (const k of [1, -1]){ const me = new THREE.Mesh(new THREE.PlaneGeometry(3.6, 1.2), art); me.position.set(...P3(...dsmP(L - .4 + k*.06, c), PY + 3.3)); me.rotation.y = ry + k*Math.PI/2; grp.add(me); } }
    for (let u = 5; u < L - 4; u += 12.2){ bar([...dsmP(u, c), PY], [...dsmP(u, c), PY + 4.7], .16, steel); bar([...dsmP(u, a - .1), PY + 4.75], [...dsmP(u, b + .1), PY + 4.75], .14, steel); }   // the columns, each with a tube across the top
    for (const u0 of [4, 31, 58]){ box(u0, u0 + 20, c - 1.8, c + 1.8, PY + 3.35, PY + 3.5, mat(0xd9d6cb, .6)); box(u0, u0 + 20, c - 1.85, c + 1.85, PY + 3.48, PY + 3.56, silver); for (const u of [u0 + 3.6, u0 + 10, u0 + 16.4]) bar([...dsmP(u, c - .9), PY], [...dsmP(u, c - .9), PY + 3.4], .1, steel);
      sign('Downtown Santa Monica  Ⓔ', 3.4, .4, dsmP(u0 + 10, c), PY + 2.75, ry); box(u0 + 8.3, u0 + 11.7, c - .06, c + .06, PY + 2.53, PY + 2.97, blk);
      const [bs, bt] = dsmP(u0 + 13.4, c + .5); box(u0 + 12.4, u0 + 14.4, c + .25, c + .75, PY + .42, PY + .48, silver); box(u0 + 12.4, u0 + 14.4, c + .72, c + .78, PY + .5, PY + .95, silver); for (const u of [u0 + 12.6, u0 + 14.2]) box(u, u + .06, c + .3, c + .7, PY, PY + .42, silver);
      const cn = new THREE.Mesh(new THREE.CylinderGeometry(.3, .27, .95, 10), mat(0x8d9498, .5, .4)); cn.position.set(...P3(...dsmP(u0 + 1.8, c + .4), PY + .48)); grp.add(cn); }
    for (const u of [27, 54]) for (const v of [a + .45, b - .45]) for (let k = -4; k <= 4; k++){ const q = dsmP(u + k*.24, v); bar([...q, PY], [...q, PY + .95], .04, yel); }   // rows of yellow posts, where the cars join
    // the ribbons: perforated metal waving along over the platform
    for (let r = 0; r < 4; r++){ const v0 = a + .25 + r*(b - a - .5)/4, v1 = v0 + (b - a - .5)/4 - .18, pos = [], uv = [], N = 190, y = u => PY + 5.15 + .34*Math.sin(u*1.45 + r*1.3) + .2*Math.sin(u*.33 + r*.8 + pi);
      const at = (u, v) => P3(...dsmP(u, v), y(u)); for (let i = 0; i < N; i++){ const u0 = 2 + (L - 4)*i/N, u1 = 2 + (L - 4)*(i + 1)/N, A = at(u0, v0), B = at(u0, v1), C = at(u1, v0), D = at(u1, v1); pos.push(...A, ...B, ...C, ...C, ...B, ...D); uv.push(u0*1.6, 0, u0*1.6, 1.6, u1*1.6, 0, u1*1.6, 0, u0*1.6, 1.6, u1*1.6, 1.6); }
      const ge = new THREE.BufferGeometry(); ge.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); ge.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); ge.computeVertexNormals(); const me = new THREE.Mesh(ge, perf); me.castShadow = true; g.add(me);
      for (const v of [v0, v1]){ const tb = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(Array.from({ length: 96 }, (_, i) => new THREE.Vector3(...at(2 + (L - 4)*i/95, v)))), 190, .035, 3), silver); grp.add(tb); } } });
  // ---- the poles for the wires, along the north track
  for (let u = 8; u < L; u += 25){ const a = dsmP(u, -5.7); bar([...a, BY], [...a, BY + 7.4], .13, steel); bar([...a, BY + 6.5], [...dsmP(u, 12), BY + 6.5], .04, steel); } for (const v of DSM.tracks) bar([...dsmP(0, v), BY + 6.1], [...dsmP(L + 6, v), BY + 6.1], .012, blk);
  // ---- the north side: a name sign and a railing along the track
  { for (const u of [20, 24.2]) box(u - .08, u + .08, -6.18, -6.02, BY - .4, BY + 2.1, rail); box(20, 24.2, -6.13, -6.07, BY + 1.3, BY + 1.95, blk); sign('Downtown Santa Monica', 3.9, .5, dsmP(22.1, -6.1), BY + 1.62, ry); for (let u = 1; u < L; u += 2.4) box(u - .03, u + .03, -6.13, -6.07, BY - .3, BY + 1.1, rail); for (const y of [.55, 1.1]) box(.5, L, -6.12, -6.08, BY + y - .03, BY + y + .03, rail); }
  // ---- the plaza by 4th St and its two flights of stairs
  { const sh = new THREE.Shape(); [[788, 17], [dsmE(17), 17], [dsmE(41.4), 41.4], [799, 41.5], [799, 53], [788, 53]].forEach(([s2, t2], i) => { const q = P3(s2, t2, 0); i ? sh.lineTo(q[0], -q[2]) : sh.moveTo(q[0], -q[2]); });
    const ge = new THREE.ExtrudeGeometry(sh, { depth: 4.4, bevelEnabled: false }); ge.rotateX(-Math.PI/2); ge.translate(0, PY - 4.4, 0); grp.add(new THREE.Mesh(ge, tile));
    const flight = (s0, s1, ta, tb) => { const g0 = landH((s0 + s1)/2, ta), n = 20, dt = (tb - ta)/n; for (let k = 0; k < n; k++){ const a = ta + k*dt, b2 = ta + (k + 1)*dt; bx(s0, s1, Math.min(a, b2), Math.max(a, b2), g0 - .8, lerp(g0, PY, (k + 1)/n), mat(k % 2 ? 0xaaa79f : 0xb7b4ac, .9)); }
      for (let q = s0 + .1; q <= s1; q += (s1 - s0 - .2)/3){ bar([q, ta, g0 + .95], [q, tb, PY + .95], .028, rail); for (let k = 0; k <= 5; k++){ const t = lerp(ta, tb, k/5), y = lerp(g0, PY, k/5); bar([q, t, y], [q, t, y + .95], .022, rail); } } };
    flight(788, 795.4, 7, 17); flight(788, 798, 65, 53);
    for (let t = 17.2; t <= 52.8; t += 1.78) bar([788.15, t, PY], [788.15, t, PY + 1.05], .025, rail); for (const y of [.55, 1.05]) bar([788.15, 17.2, PY + y], [788.15, 52.8, PY + y], .025, rail); }
  // ---- by the street: the pylons, the ticket machines under their canopy
  for (const [s2, t2] of [[798.2, 5.2], [786.9, 55]]){ const y = landH(s2, t2); bx(s2 - .25, s2 + .25, t2 - .55, t2 + .55, y - .2, y + 5.4, silver); bx(s2 - .3, s2 + .3, t2 - .5, t2 + .62, y - .1, y + 3.7, blk);
    for (const k of [-1, 1]){ const put = (w, h, yy, m, zz) => { const me = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m); me.position.set(...P3(s2 + k*zz, t2, yy)); me.rotation.y = k*Math.PI/2; grp.add(me); };
      put(.95, 1.3, y + 4.6, new THREE.MeshBasicMaterial({ map: canvasTex(128, 175, x => { x.fillStyle = '#b9bec2'; x.fillRect(0, 0, 128, 175); x.fillStyle = '#1b1f23'; x.beginPath(); x.arc(64, 64, 50, 0, TAU); x.fill(); x.textAlign = 'center'; x.font = 'bold 34px Arial'; x.fillText('Metro', 64, 160); x.fillStyle = '#fff'; x.font = 'bold 70px Arial'; x.fillText('M', 64, 89); }, false) }), .262);
      put(.95, 1.5, y + 2.7, new THREE.MeshBasicMaterial({ map: canvasTex(128, 200, x => { x.fillStyle = '#1b1f23'; x.fillRect(0, 0, 128, 200); x.fillStyle = '#fff'; x.font = '24px Arial'; ['Downtown', 'Santa', 'Monica'].forEach((q, i) => x.fillText(q, 10, 32 + i*28)); x.fillStyle = '#fdb913'; x.beginPath(); x.arc(30, 130, 20, 0, TAU); x.fill(); x.fillStyle = '#1b1f23'; x.font = 'bold 28px Arial'; x.fillText('E', 21, 140); }, false) }), .312); } }
  { const y = landH(787.4, 47); for (let k = 0; k < 5; k++){ const t = 43.6 + k*1.65 + (k > 1 ? .7 : 0); bx(787.2, 787.95, t - .7, t + .7, y, y + 2.15, silver); bx(787.14, 787.25, t - .58, t + .58, y + .75, y + 1.85, mat([0xe8962e, 0xe3c542, 0xdfe8e6, 0x2c5d86, 0xd9694f][k], .6)); sign('Downtown Santa Monica', 1.3, .17, [787.2, t], y + 2.02, Math.PI/2, '#1b1f23', '#ffffff', 512, 38); }
    const cp = bx(785.9, 788.3, 42.4, 53, y + 2.85, y + 2.97, silver); cp.rotation.z = .06; for (const t of [43, 47.5, 52.4]){ bar([786.9, t, y], [786.9, t, y + 3.2], .09, steel); } }
  // ---- by Colorado: yellow poles, strings of lights and fan palms
  { const bulbs = [], poles = [[801, 9.2], [808, 8.6], [815, 8.1], [822, 7.8], [829, 7.6]]; for (const [s2, t2] of poles){ const y = landH(s2, t2); bar([s2, t2, y], [s2, t2, y + 7.6], .1, yel); const f = [s2 - 2.5, t2 + 7.4], yf = BY + 5.6;
      for (let k = 0; k <= 12; k++){ const q = k/12, at = [lerp(s2, f[0], q), lerp(t2, f[1], q), lerp(y + 7.5, yf, q) - 2.2*q*(1 - q)]; bulbs.push(at); if (k){ const q0 = (k - 1)/12; bar([lerp(s2, f[0], q0), lerp(t2, f[1], q0), lerp(y + 7.5, yf, q0) - 2.2*q0*(1 - q0)], at, .012, blk); } } bar([...f, landH(...f)], [...f, yf], .07, steel); }
    const im = new THREE.InstancedMesh(new THREE.SphereGeometry(.07, 6, 5), new THREE.MeshBasicMaterial({ color: 0xfff0c0 }), bulbs.length), m4 = new THREE.Matrix4(); bulbs.forEach((q, i) => { m4.makeTranslation(...P3(q[0], q[1], q[2] - .1)); im.setMatrixAt(i, m4); }); im.computeBoundingSphere(); g.add(im); for (const [s2, t2] of poles) addSolid(s2, t2, .18);
    palmOf([[804.5, 10.6, .62, 0], [811.5, 10.2, .7, 1], [818.5, 9.4, .58, 2], [825.5, 9, .68, 3]]); }
  g.add(grp); mergeStatic(grp); }

export function buildSouth(g){ const geos = [], col = new THREE.Color(), road = [];
  for (const B of SOUTH.list){ const sc = (B.s0 + B.s1)/2, tc = (B.t0 + B.t1)/2, base = Math.min(landH(B.s0, B.t0), landH(B.s1, B.t1)) - .3; B.base = base;
    const q = new THREE.BoxGeometry(1, 1, 1); q.scale(1, 1, 1); const [x0, y0] = landXY(B.s0, B.t0), [x1, y1] = landXY(B.s1, B.t1), [xc, yc] = landXY(sc, tc);
    const m4 = new THREE.Matrix4().makeScale(Math.abs(x1 - x0)*U, B.h, Math.abs(y1 - y0)*U).setPosition(xc*U, base + B.h/2, yc*U); q.applyMatrix4(m4); q.deleteAttribute('uv');
    const n = q.attributes.position.count, cols = new Float32Array(n*3); col.setHex(B.c); for (let i = 0; i < n; i++){ const top = q.attributes.normal.getY(i) > .5, sh = top ? .78 : 1; cols[i*3] = col.r*sh; cols[i*3 + 1] = col.g*sh; cols[i*3 + 2] = col.b*sh; }
    q.setAttribute('color', new THREE.BufferAttribute(cols, 3)); geos.push(q); }
  if (geos.length) g.add(new THREE.Mesh(mergeGeometries(geos), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .9 })));
  // window bands on the long sides, as one big instanced set of dark strips
  { const strips = []; for (const B of SOUTH.list) for (let y = 1.6; y < B.h - .8; y += 3) for (const sv of [B.s0 - .05, B.s1 + .05]) strips.push([sv, (B.t0 + B.t1)/2, B.base + y, B.t1 - B.t0 - 2]);
    const im = new THREE.InstancedMesh(new THREE.BoxGeometry(.06, 1.1, 1), std(0x34404a, .3, .2), strips.length), m4 = new THREE.Matrix4(); strips.forEach(([sv, t, y, len], i) => { const [x, z] = landXY(sv, t); m4.makeScale(1, 1, Math.max(1, len)).setPosition(x*U, y, z*U); im.setMatrixAt(i, m4); }); g.add(im); }
  // the streets (gray), palms along the beach
  for (let bt = SOUTH.t0; bt <= SOUTH.t1; bt += SOUTH.bt){ const q = new THREE.PlaneGeometry(1, 1); q.rotateX(-Math.PI/2); const [xa, ya] = landXY(SOUTH.s0, bt), [xb] = landXY(SOUTH.s1, bt); q.applyMatrix4(new THREE.Matrix4().makeScale((xb - xa)*U, 1, 12).setPosition((xa + xb)/2*U, landH(600, bt) + .08, ya*U)); road.push(q); }
  for (let bs = SOUTH.s0; bs <= SOUTH.s1; bs += SOUTH.bs){ const q = new THREE.PlaneGeometry(1, 1); q.rotateX(-Math.PI/2); const [xa, ya] = landXY(bs, SOUTH.t0), [, yb] = landXY(bs, SOUTH.t1); q.applyMatrix4(new THREE.Matrix4().makeScale(12, 1, (yb - ya)*U).setPosition(xa*U, landH(bs, 1500) + .1, (ya + yb)/2*U)); road.push(q); }
  { const m = std(0x45484d, .95); m.polygonOffset = true; m.polygonOffsetFactor = -2; m.polygonOffsetUnits = -2; g.add(new THREE.Mesh(mergeGeometries(road), m)); }
  { const pts = []; for (let t = 120; t < SOUTH.t1; t += 22) pts.push([238 + Math.sin(t)*2, t]); const tr = new THREE.InstancedMesh(new THREE.CylinderGeometry(.18, .26, 10, 6), std(0x8d7b68, .9), pts.length), cr = new THREE.InstancedMesh(new THREE.ConeGeometry(2.4, 1.2, 7), std(0x3f7a35, .8), pts.length), m4 = new THREE.Matrix4();
    pts.forEach(([sv, t], i) => { const [x, z] = landXY(sv, t), h = landH(sv, t); m4.makeTranslation(x*U, h + 5, z*U); tr.setMatrixAt(i, m4); m4.makeTranslation(x*U, h + 10.2, z*U); cr.setMatrixAt(i, m4); }); g.add(tr, cr); } }

export function buildAnimalShelter(g, P3){
  if (SHELTER.built) return; SHELTER.built = true;
  const grp = new THREE.Group(), base = landH(SHELTER.s, SHELTER.t);
  const bx = (s0, s1, t0, t1, y0, y1, m) => { const q = new THREE.Mesh(new THREE.BoxGeometry(s1 - s0, y1 - y0, t1 - t0), m); q.position.set(...P3((s0 + s1)/2, (t0 + t1)/2, base + (y0 + y1)/2)); q.castShadow = y1 - y0 > .3; q.receiveShadow = true; grp.add(q); return q; };
  const wall = (s0, s1, t0, t1, y0, y1, m) => { bx(s0, s1, t0, t1, y0, y1, m); LAND_BOXES.push([s0, t0, s1, t1, base + y1]); };
  const asph = std(0x3a3e44, .95), conc = std(0xd8d4ca, .9), stucco = std(0xb7afa2, .88), darkStucco = std(0x6e6961, .88);
  const woodM = std(0x7c6852, .85), whiteM = std(0xefede7, .86), turfM = std(0x3e8d38, .92), ribM = std(0xc9cccf, .75, .15), glassM = new THREE.MeshStandardMaterial({ color: 0xaad2e6, transparent: true, opacity: .38, roughness: .1, metalness: .45 });
  // solid ground pad covering 9th Street, sidewalk, front parking lot, building, and green turf play yard
  bx(1342, 1383, 102, 160, -.4, .02, conc);
  bx(1383, 1402, 100, 162, -.42, -.02, asph);   // 9th Street roadway
  bx(1352, 1378, 138.5, 156, -.35, .04, asph);  // Shelter visitor parking lot (south/left of building per Street View)
  for (let s = 1356; s <= 1374; s += 3.2) bx(s, s + .12, 140, 145.5, .04, .06, whiteM);
  // low white CMU block parking wall on left (visible in July 2025 Street View)
  wall(1375.5, 1378, 138.5, 142.5, 0, .95, whiteM);
  // main shelter building (1640 9th St): open lobby front doors on east (s=1377.5) & rear passage out to green turf play yard (s=1357)
  bx(1357, 1377.6, 118, 138, 0, .06, std(0xdfdbd2, .82));   // interior lobby floor
  wall(1357, 1377.6, 118, 118.4, 0, 4.1, stucco);            // north wall
  wall(1357, 1377.6, 137.6, 138, 0, 4.1, stucco);            // south wall
  wall(1377.2, 1377.6, 118, 129.6, 0, 4.1, darkStucco);      // front right dark stucco wall (with horizontal window)
  wall(1377.2, 1377.6, 134.0, 138, 0, 4.1, stucco);          // front left stucco pier
  bx(1377.2, 1377.6, 129.6, 134.0, 2.75, 4.1, stucco);       // transom header over open double entry doors
  bx(1377.6, 1377.72, 120.5, 127.8, 1.55, 2.55, glassM);     // front horizontal clerestory window
  // open aluminum-framed glass doors swung invitingly open
  for (const [tz, ang] of [[130.0, 1.2], [133.6, -1.2]]){ const lf = new THREE.Mesh(new THREE.BoxGeometry(.05, 2.55, 1.35), glassM); lf.position.set(...P3(1377.9, tz, base + 1.3)); lf.rotation.y = ang; grp.add(lf); }
  // iconic weathered horizontal wood-plank canopy & "SANTA MONICA ANIMAL SHELTER" fascia lettering (Street View July 2025)
  bx(1377.2, 1379.6, 118, 138, 3.35, 4.25, woodM);
  bx(1356.8, 1378.0, 117.8, 138.2, 4.1, 4.45, stucco);       // flat roof slab
  { const stex = canvasTex(1024, 140, (x, w, h) => { x.fillStyle = '#c8c1b4'; x.fillRect(0, 0, w, h); x.fillStyle = '#1f2326'; x.font = '700 54px "Helvetica Neue", Arial, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('SANTA MONICA ANIMAL SHELTER', w/2, h/2 + 2); }, false);
    const sg = new THREE.Mesh(new THREE.PlaneGeometry(11.6, 1.15), new THREE.MeshBasicMaterial({ map: stex })); sg.position.set(...P3(1377.72, 128, base + 3.05)); sg.rotation.y = Math.PI/2; grp.add(sg);
    const num = new THREE.Mesh(new THREE.PlaneGeometry(1.4, .42), new THREE.MeshBasicMaterial({ map: labelTex('1640', '#2b2e32', '#f4f1ea', 256, 84, 58) })); num.position.set(...P3(1377.72, 135.4, base + 2.35)); num.rotation.y = Math.PI/2; grp.add(num); }
  // raised white concrete planter under the front right window with lush green ornamental grasses (Street View)
  wall(1377.6, 1379.0, 120.2, 129.0, 0, .68, whiteM);
  const grassM = std(0x557f30, .9);
  for (let k = 0; k < 22; k++){ const bl = new THREE.Mesh(new THREE.ConeGeometry(.14, .75 + (k % 3)*.18, 5), grassM); bl.position.set(...P3(1378.25 + ((k % 3) - 1)*.18, 120.8 + k*.37, base + 1.0)); bl.rotation.z = ((k % 5) - 2)*.14; grp.add(bl); }
  // ribbed light-grey concrete/metal yard wall running north along 9th St + shady magnolia street tree (Street View)
  wall(1377.2, 1377.7, 103, 118, 0, 3.4, ribM);
  { const tr = new THREE.Group(), trunk = new THREE.Mesh(new THREE.CylinderGeometry(.24, .34, 2.8, 8), std(0x6d5c4c, .9)); trunk.position.y = 1.4; tr.add(trunk);
    const crownM = std(0x3a6429, .92);
    for (const [x, y, z, r] of [[0, 4.2, 0, 2.5], [1.2, 3.6, 1.1, 1.7], [-1.3, 3.8, -1.0, 1.8], [.6, 4.9, -.8, 1.6]]){ const c = new THREE.Mesh(new THREE.SphereGeometry(r, 10, 8), crownM); c.position.set(x, y, z); tr.add(c); }
    tr.position.set(...P3(1381.4, 114.5, base)); grp.add(tr); }
  // white Santa Monica ANIMAL CONTROL van parked at the curb (visible in July 2025 Street View!)
  { const van = new THREE.Group();
    const vb = new THREE.Mesh(new THREE.BoxGeometry(2.05, 1.85, 5.1), whiteM); vb.position.y = 1.25; vb.castShadow = true; van.add(vb);
    const vh = new THREE.Mesh(new THREE.BoxGeometry(1.96, 1.05, 1.1), whiteM); vh.position.set(0, .86, 2.85); van.add(vh);
    const ws = new THREE.Mesh(new THREE.BoxGeometry(1.88, .72, .08), std(0x1e2832, .15, .4)); ws.position.set(0, 1.65, 2.56); van.add(ws);
    for (const [x, z] of [[-.95, 1.8], [.95, 1.8], [-.95, -1.6], [.95, -1.6]]){ const wh = new THREE.Mesh(new THREE.CylinderGeometry(.36, .36, .22, 12), std(0x1b1d20, .85)); wh.rotation.z = Math.PI/2; wh.position.set(x, .36, z); van.add(wh); }
    const vtx = labelTex('🐾 ANIMAL CONTROL · adopt', '#f2f2ee', '#1d3557', 512, 110, 40);
    for (const sd of [-1, 1]){ const p = new THREE.Mesh(new THREE.PlaneGeometry(3.4, .65), new THREE.MeshBasicMaterial({ map: vtx })); p.position.set(sd*1.04, 1.4, -.2); p.rotation.y = sd*Math.PI/2; van.add(p); }
    van.position.set(...P3(1384.6, 138.5, base)); grp.add(van); LAND_BOXES.push([1383.3, 135.2, 1385.9, 141.8, base + 2.2]); }
  // rear passage out to the bright-green turfed outdoor dog play yard (seen in 2026 satellite!)
  wall(1356.8, 1357.2, 118, 126.2, 0, 4.1, stucco); wall(1356.8, 1357.2, 130.0, 138, 0, 4.1, stucco);
  bx(1356.8, 1357.2, 126.2, 130.0, 2.75, 4.1, stucco);
  bx(1344, 1357, 116, 138, .01, .07, turfM);   // bright-green turfed outdoor play yard
  wall(1343.6, 1344.1, 116, 138, 0, 2.3, whiteM); wall(1344, 1357, 115.6, 116.1, 0, 2.3, whiteM); wall(1344, 1357, 137.9, 138.4, 0, 2.3, whiteM);
  // reception desk inside lobby + municipal shelter signage + indoor stainless-steel kennel bays (matched to real shelter Places photos) + water bowls in the play yard
  wall(1367.5, 1368.8, 121, 128, 0, 1.05, woodM);
  const rsg = new THREE.Mesh(new THREE.PlaneGeometry(5.2, .92), new THREE.MeshBasicMaterial({ map: labelTex('CITY OF SANTA MONICA · ANIMAL SHELTER', '#1b3a5c', '#ffffff', 896, 150, 44) })); rsg.position.set(...P3(1368.2, 124.5, base + 2.35)); rsg.rotation.y = Math.PI/2; grp.add(rsg);
  // realistic indoor kennel stalls along the north wall (dark grey walls, steel bar fronts, plush grey dog beds — seen in real shelter Places photos)
  { const barM = std(0xb8c0c8, .25, .82), kenW = std(0x464b52, .85), bedM = std(0x9ea5ad, .92);
    for (let k = 0; k < 4; k++){
      const ks = 1359 + k*2.1;
      bx(ks, ks + .12, 118.4, 120.6, 0, 2.1, kenW);
      for (let b = 0; b < 7; b++) bx(ks + .22 + b*.26, ks + .26 + b*.26, 120.52, 120.58, 0, 1.9, barM);
      bx(ks + .12, ks + 2.0, 120.50, 120.60, .95, 1.01, barM); bx(ks + .12, ks + 2.0, 120.50, 120.60, 1.88, 1.94, barM);
      const bed = new THREE.Mesh(new THREE.CylinderGeometry(.42, .46, .12, 12), bedM); bed.position.set(...P3(ks + 1.05, 119.3, base + .12)); grp.add(bed);
    } }
  for (const [bs, bt] of [[1354, 121], [1354, 133], [1348, 127]]){ const bw = new THREE.Mesh(new THREE.CylinderGeometry(.26, .30, .14, 12), std(0x90a4ae, .3, .7)); bw.position.set(...P3(bs, bt, base + .12)); grp.add(bw); const wa = new THREE.Mesh(new THREE.CircleGeometry(.22, 12), std(0x4fc3f7, .15, .2)); wa.rotation.x = -Math.PI/2; wa.position.set(...P3(bs, bt, base + .18)); grp.add(wa); }
  // 6 animated adoptable shelter dogs hanging out in the green turf yard & lobby
  SHELTER.dogs = DOG_BREEDS.map((B, idx) => {
    const cs = idx < 4 ? 1347.5 + (idx % 2)*5.2 : 1363.5 + (idx - 4)*3.2;
    const ct = idx < 4 ? 120.5 + Math.floor(idx/2)*11.5 : 132.5 - (idx - 4)*3.5;
    const m = buildDogMesh(B.id, DOG_COLLARS[idx % DOG_COLLARS.length][0], B.def);
    const [x, z] = landXY(cs, ct); m.position.set(x*U, base + .07, z*U); oceanWorld.add(m);
    return { breed: B, m, s0: cs, t0: ct, s: cs, t: ct, ang: idx*1.1, ph: idx*2.1, r: idx < 4 ? 2.4 : 1.3, base: base + .07 };
  });
  g.add(grp);
}
