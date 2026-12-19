// Santa Monica Stage 2 Districts & Pier — Lazy ES Module extracted from index.html
let _api;
let THREE, U, TAU, std, canvasTex, labelTex, mergeGeometries, mergeStatic, mulberry, clamp, lerp, inPoly, landH, landST, landXY, pierDeckH, pierSides, addSeatST, addSolid, roadAt, inclineAt, parkCurb, palm, MAXANI, CITY, XST, LAND_BOXES, SKYCLOCK, BLOCK1100, OCEAN1300, REED, PALI_SPOTS, PIERSIGN, PIER_DO, PIER_SPOTS, PP, PARK_ANIM, MIDWAY, CAROUSEL, carouselBoardTex, carouselPanelTex, carouselStep, buildPlayland, buildHippoInside, buildPelican, DSM, dsmE, dsmP, ELINE, elineAt, elineStep, WINDWARD, NBEACH, SOUTH, SHELTER, DOG_BREEDS, DOG_COLLARS, buildDogMesh, SIGN_GLYPH, MICHAELS, MARI, oceanWorld, openPlaceMenu, banner, sfx, initAudio, windOf, fenceS, AIR, AQUA, AQUA_TANKS, AVES, BAY_TOWERS, BBB, BEACHLOT, BEACON, BERG, BRIDGEWORK, CAR_MAT, CHESS, FIRE1, FISH, TARGET420, PARK500, BWAY600, OCEANVIEW, FCCS, MURAL710, MONICA_CC, AZ604, SMB501, SMB429, SMB502, KINGS, ZUCKY, PALI, OFW505, VSUITES, CADILLAC, OFW321, VBSUITES, GOODSEE, CHARLY, BIGDADDY, VENV, BREEZE, MUCKHOUSE, CIRCLEBLK, MAIN_TREES, VB_POLICE, GOLD, INCLINE, LIBRARY, LOTS, MBV, OCEAN_HOTELS, OMB, OVERX, PCHL, POSTOFFICE, SOUTHP, SWINGS, TONGVA, VEH_COLORS, VEH_MIX, VPIER, VPLAY, W100, addDetail, addMonkeyBars, aquaOpenNow, bergFree, bldAt, buildCanalHouses, buildFairFront, buildFairLobby, buildFairPool, buildFairTower, buildLinnie, buildTongvaReal, canalD, carGeo, geoToGame, goldOf, incH, incSea, landColor, laneRoute, lotInit, mbvFence, onRoadway, overInit, overNear, paintOn, parked, pchHalf, pchIn, pchJoin, pchMid, pickW, rampH, roundRect, segD, shoreOf, smooth, vpierDeck, vpierInit, vpierSpan;
export function init(api) {
  _api = api;
  ({ THREE, U, TAU, std, canvasTex, labelTex, mergeGeometries, mergeStatic, mulberry, clamp, lerp, inPoly, landH, landST, landXY, pierDeckH, pierSides, addSeatST, addSolid, roadAt, inclineAt, parkCurb, palm, MAXANI, CITY, XST, LAND_BOXES, SKYCLOCK, BLOCK1100, OCEAN1300, REED, PALI_SPOTS, PIERSIGN, PIER_DO, PIER_SPOTS, PP, PARK_ANIM, MIDWAY, CAROUSEL, carouselBoardTex, carouselPanelTex, carouselStep, buildPlayland, buildHippoInside, buildPelican, DSM, dsmE, dsmP, ELINE, elineAt, elineStep, WINDWARD, NBEACH, SOUTH, SHELTER, DOG_BREEDS, DOG_COLLARS, buildDogMesh, SIGN_GLYPH, MICHAELS, MARI, oceanWorld, openPlaceMenu, banner, sfx, initAudio, windOf, fenceS, AIR, AQUA, AQUA_TANKS, AVES, BAY_TOWERS, BBB, BEACHLOT, BEACON, BERG, BRIDGEWORK, CAR_MAT, CHESS, FIRE1, FISH, TARGET420, PARK500, BWAY600, OCEANVIEW, FCCS, MURAL710, MONICA_CC, AZ604, SMB501, SMB429, SMB502, KINGS, ZUCKY, PALI, OFW505, VSUITES, CADILLAC, OFW321, VBSUITES, GOODSEE, CHARLY, BIGDADDY, VENV, BREEZE, MUCKHOUSE, CIRCLEBLK, MAIN_TREES, VB_POLICE, GOLD, INCLINE, LIBRARY, LOTS, MBV, OCEAN_HOTELS, OMB, OVERX, PCHL, POSTOFFICE, SOUTHP, SWINGS, TONGVA, VEH_COLORS, VEH_MIX, VPIER, VPLAY, W100, addDetail, addMonkeyBars, aquaOpenNow, bergFree, bldAt, buildCanalHouses, buildFairFront, buildFairLobby, buildFairPool, buildFairTower, buildLinnie, buildTongvaReal, canalD, carGeo, geoToGame, goldOf, incH, incSea, landColor, laneRoute, lotInit, mbvFence, onRoadway, overInit, overNear, paintOn, parked, pchHalf, pchIn, pchJoin, pchMid, pickW, rampH, roundRect, segD, shoreOf, smooth, vpierDeck, vpierInit, vpierSpan } = api);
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
    // buildBikeRacks owns the removable beach cruisers in this aisle.
    solid = false;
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
  /* the Camera Obscura building, 1450 Ocean Ave (Weldon J. Fulton, 1955, the old Senior Recreation Center; the camera itself is from 1898), from Commons photos
     (2017-18): a low wing of fieldstone walls under a thin flat roof with deep white eaves, and the tall windowless brown camera room (vertical board seams)
     with the white script sign and its tripod camera; the lens turret on top turns a mirror down onto a white round table inside. The generic OSM box is
     skipped (CAMOB). Guesses: the tower at the north end on the Ocean Ave side, the glass on the ocean side, the doors, all heights. */
  { const S0 = 358.4, S1 = 378.6, T0 = -269.6, T1 = -221.8, y0 = landH((S0 + S1)/2, (T0 + T1)/2), TS = S1 - 8, TT = T0 + 8, WH = 3.7, TH = 6.6;
    const bx = (s0, s1, t0, t1, ya, yb, m) => { const me = new THREE.Mesh(new THREE.BoxGeometry(s1 - s0, yb - ya, t1 - t0), typeof m === 'number' ? mat(m) : m); me.position.set(...P3((s0 + s1)/2, (t0 + t1)/2, y0 + (ya + yb)/2)); grp.add(me); return me; };
    const stoneImg = canvasTex(512, 256, (c, w, h) => { const r = mulberry(1955); c.fillStyle = '#b8ad9a'; c.fillRect(0, 0, w, h);
      const C = ['#c9b79a', '#a89a86', '#d6c7ab', '#9c8f7f', '#bfa585', '#8e8478', '#d9cfbd', '#b49a7a'];
      for (let y = 4; y < h; y += 26 + r()*10) for (let x = -20 + r()*20; x < w; x += 30 + r()*26){ const sw = 26 + r()*24, sh = 18 + r()*12; c.fillStyle = C[(r()*C.length) | 0]; c.beginPath();
        c.moveTo(x + r()*6, y + r()*5); c.lineTo(x + sw - r()*6, y + r()*5); c.lineTo(x + sw, y + sh*.5 + r()*4); c.lineTo(x + sw - r()*7, y + sh); c.lineTo(x + r()*7, y + sh - r()*3); c.lineTo(x - r()*3, y + sh*.5); c.closePath(); c.fill();
        c.fillStyle = 'rgba(255,255,255,.12)'; c.fillRect(x + 4, y + 3, sw*.5, 3); } });
    const stone = len => { const t = stoneImg.clone(); t.needsUpdate = true; t.repeat.set(len/4, WH/2); const m = new THREE.MeshStandardMaterial({ map: t, roughness: .95 }); return m; };
    // the low wing: fieldstone all round (the tower stands in its north-east corner)
    bx(S1 - .4, S1, TT, T1, -1, WH, stone(T1 - TT)); bx(S0, S0 + .4, T0, T1, -1, WH, stone(T1 - T0));
    bx(S0, TS, T0, T0 + .4, -1, WH, stone(TS - S0)); bx(S0, S1, T1 - .4, T1, -1, WH, stone(S1 - S0)); bx(S0 + .4, S1 - .4, T0 + .4, T1 - .4, -1, WH - .1, 0x6d665c);
    // the thin flat roof with deep white eaves, gravel on top
    bx(S0 - 1.1, S1 + 1.1, TT, T1 + 1.1, WH, WH + .32, 0xf4f2ec); bx(S0 - 1.1, TS, T0 - 1.1, TT, WH, WH + .32, 0xf4f2ec); bx(S0 - .6, S1 + .6, TT, T1 + .6, WH + .32, WH + .36, 0xb4b0a6); bx(S0 - .6, TS, T0 - .6, TT, WH + .32, WH + .36, 0xb4b0a6);
    // glass on the ocean side (the old rec room looked out over the bay) and glass doors, dark frames
    const gl = new THREE.MeshStandardMaterial({ color: 0x2c3c48, roughness: .15, metalness: .4 });
    for (let t = T0 + 10; t < T1 - 4; t += 2.6){ bx(S0 - .06, S0 + .02, t, t + 2.4, .5, 3.25, gl); bx(S0 - .1, S0, t - .1, t + .02, .45, 3.3, 0x2b2b2b); }
    bx(S0 - .1, S0, T0 + 9.9, T1 - 3.8, 3.25, 3.35, 0x2b2b2b); bx(S0 - .1, S0, T0 + 9.9, T1 - 3.8, .4, .5, 0x2b2b2b);
    for (const t of [T1 - 14, T1 - 9]){ bx(S1 - .02, S1 + .06, t, t + 3.2, 0, 2.6, gl); bx(S1, S1 + .1, t - .1, t + 3.3, 2.6, 2.75, 0x2b2b2b); bx(S1, S1 + .1, t + 1.55, t + 1.65, 0, 2.6, 0x2b2b2b); }
    for (const s of [S0 + 6, S1 - 9]){ bx(s, s + 3.2, T1 - .06, T1 + .02, 0, 2.6, gl); bx(s - .1, s + 3.3, T1, T1 + .1, 2.6, 2.75, 0x2b2b2b); }
    // the camera room: a tall windowless brown box with vertical seams and a metal coping
    const brown = 0x5c4237; bx(TS, S1 + .2, T0 - .2, TT, -1, TH, brown); bx(TS - .05, S1 + .25, T0 - .25, TT + .05, TH, TH + .12, 0xa3a39e);
    for (let t = T0 + .95; t < TT - .3; t += 1.15) bx(S1 + .2, S1 + .24, t, t + .05, .1, TH - .05, 0x46322a);
    for (let s = TS + .95; s < S1; s += 1.15) bx(s, s + .05, T0 - .24, T0 - .2, .1, TH - .05, 0x46322a);
    // the lens turret on top: a metal drum and the angled mirror hood
    { const [x, , z] = P3(TS + 4, T0 + 4, 0), dm = mat(0x3e4246), y = y0 + TH + .12;
      const d = new THREE.Mesh(new THREE.CylinderGeometry(.55, .6, 1, 16), dm); d.position.set(x, y + .5, z); grp.add(d);
      const cap = new THREE.Mesh(new THREE.CylinderGeometry(.35, .55, .35, 16), dm); cap.position.set(x, y + 1.17, z); grp.add(cap);
      const hood = new THREE.Mesh(new THREE.BoxGeometry(.55, .5, .55), dm); hood.position.set(x, y + 1.55, z); hood.rotation.z = .5; grp.add(hood); }
    // the sign on the Ocean Ave face: "Camera Obscura" in white script with a little tripod camera between the words
    { const tex = canvasTex(1024, 768, (c, w, h) => { const draw = (dx, dy, col) => { c.strokeStyle = c.fillStyle = col; c.lineWidth = 22; c.lineCap = 'square';
        c.beginPath(); c.moveTo(500 + dx, 300 + dy); c.lineTo(400 + dx, 740 + dy); c.moveTo(520 + dx, 300 + dy); c.lineTo(640 + dx, 730 + dy); c.stroke();
        c.save(); c.translate(510 + dx, 200 + dy); c.rotate(-.35); c.lineWidth = 18; c.strokeRect(-38, -70, 76, 120); c.fillRect(38, -34, 46, 18); c.restore();
        c.font = "italic bold 112px 'Snell Roundhand', 'Brush Script MT', 'Segoe Script', cursive"; c.textBaseline = 'middle';
        c.textAlign = 'right'; c.fillText('Camera', 470 + dx, 410 + dy); c.textAlign = 'left'; c.fillText('Obscura', 560 + dx, 440 + dy); };
        draw(10, 14, 'rgba(20,10,5,.35)'); draw(0, 0, '#f6f3ec'); }, false, true);
      const sg = new THREE.Mesh(new THREE.PlaneGeometry(7, 5.25), new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false }));
      sg.position.set(...P3(S1 + .3, T0 + 3.8, y0 + 3.3)); sg.rotation.y = Math.PI/2; grp.add(sg); }
    // the bed of white roses under the sign
    bx(S1 + .25, S1 + 2.2, T0, TT, -.3, .08, 0x4a3022);
    for (let t = T0 + .8; t < TT; t += 1.3){ const b = new THREE.Mesh(new THREE.SphereGeometry(.38, 8, 6), mat(0x3f6b34)); b.position.set(...P3(S1 + 1.1, t, y0 + .35)); grp.add(b);
      const f = new THREE.Mesh(new THREE.SphereGeometry(.09, 6, 5), mat(0xffffff)); f.position.set(...P3(S1 + 1.3, t + .2, y0 + .62)); grp.add(f); } }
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
    for (const V of [W, E]){ const n = Math.max(2, Math.round(V.L/3.6)); V.arcade(0, V.L, n, 3.9, 5.1, 0xf1eee6, .9); V.box(0, V.L, 5.1, 5.4, 0xe9e4da, .45);
      for (let k = 0; k <= n; k++){ const u = Math.min(V.L - .35, Math.max(.35, V.L*k/n)); V.add(new THREE.CylinderGeometry(.2, .24, 2.6, 12), 0xf4f2ec, u, 1.3, .75); V.add(new THREE.CylinderGeometry(.42, .22, .45, 10), 0xf4f2ec, u, 2.8, .75); }
      for (let u = 2.2; u < V.L - 1.4; u += 4.2){ V.box(u - .95, u + .95, 6.6 - 1.15, 6.6 + 1.15, 0xd8a56c, .1); win(V, u, 6.6, 1.3, 1.8, 0xf4f2ec);
        for (const du of [-.62, 0, .62]){ V.box(u + du - .24, u + du + .24, 9.3, 10.5, glass, .16); V.box(u + du - .3, u + du + .3, 9.24, 9.3, 0xf4f2ec, .18); const ar = V.add(new THREE.CircleGeometry(.24, 10, 0, Math.PI), glass, u + du, 10.5, .17); ar.material = glass; } V.box(u - 1.05, u + 1.05, 8.95, 9.2, 0xd8a56c, .2); }
      const top = B(5).top - y0; V.box(0, V.L, top - .45, top, 0xc46d5f, .3); for (let u = .2; u < V.L; u += 2.4) V.box(u - .04, u + .04, top, top + 1.7, 0x2c2c2c, .06, .3); V.box(0, V.L, top + 1.62, top + 1.7, 0x2c2c2c, .06, .3); } }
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

export function buildIncline(g, P3){ const grp = new THREE.Group(), I = INCLINE, P = [], at = a => { let i = 0; while (i < I.p.length - 2 && I.at[i + 1] < a) i++; const f = (a - I.at[i])/(I.at[i + 1] - I.at[i]); return [lerp(I.p[i][0], I.p[i + 1][0], f), lerp(I.p[i][1], I.p[i + 1][1], f)]; };
  for (let a = 1; a < I.L - 1; a += 1.5){ const av = [-4, -2, 0, 2, 4].map(d => at(clamp(a + d, 0, I.L))), s = av.reduce((m, q) => m + q[0], 0)/5, t = av.reduce((m, q) => m + q[1], 0)/5, [s0, t0] = at(Math.max(0, a - 5)), [s1, t1] = at(Math.min(I.L, a + 5)), L = Math.hypot(s1 - s0, t1 - t0) || 1; P.push({ a, s, t, ns: (t1 - t0)/L, nt: -(s1 - s0)/L, h: incH(a), w: incSea(a) }); }   // (ns, nt: toward the ocean)
  const pt = (p, off, y) => P3(p.s + p.ns*off, p.t + p.nt*off, p.h + y), geoOf = (pos, uv) => { const ge = new THREE.BufferGeometry(); ge.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); if (uv) ge.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); ge.computeVertexNormals(); return ge; };
  // a band along the road, between two offsets (numbers, or worked out at each point) and heights, from a0 to a1
  const V = (v, p) => typeof v === 'function' ? v(p) : v, band = (out, a0, a1, o0, y0, o1, y1, dash = 0) => { for (let i = 0; i + 1 < P.length; i++){ const p = P[i], q = P[i + 1]; if (p.a < a0 || q.a > a1 || (dash && i % dash >= dash/2)) continue;
      const A = pt(p, V(o0, p), V(y0, p)), B = pt(p, V(o1, p), V(y1, p)), C = pt(q, V(o0, q), V(y0, q)), D = pt(q, V(o1, q), V(y1, q)); out.push(...A, ...B, ...C, ...C, ...B, ...D); } };
  const add = (pos, color, po = 0, basic = false) => { if (!pos.length) return; const side = po ? THREE.BackSide : THREE.DoubleSide, m = basic ? new THREE.MeshBasicMaterial({ color, side }) : new THREE.MeshStandardMaterial({ color, roughness: .85, side }); /* (the road and its lines: from above only) */ if (po){ m.polygonOffset = true; m.polygonOffsetFactor = m.polygonOffsetUnits = -po; } const me = new THREE.Mesh(geoOf(pos), m); me.receiveShadow = true; me.castShadow = !po; grp.add(me); return me; };
  const lw = -I.lw, B0 = 26, B1 = 316, bri0 = 31, bri1 = 260.6, road = [], path = [], walk = [], white = [], yel = [], wall = [];
  band(road, 0, I.L, lw, .07, p => p.w, .07); band(path, B0, B1, 5.31, .085, 8.66, .085); band(walk, B0, B1, 8.66, .1, p => p.w - .3, .1);
  for (const o of [-.16, .16]) band(yel, 17, I.L - 16, o - .06, .095, o + .06, .095);
  for (const o of [-3.66, 3.66]) band(white, 17, I.L - 30, o - .06, .095, o + .06, .095);
  band(white, B0, B1, 8.6, .105, 8.72, .105); band(white, B0, B1, 5.75, .11, 5.85, .11); band(white, B0, B1, 7.09, .11, 7.19, .11, 6);   /* (white lines, as in the 2022 panorama) */
  { const tx = up => new THREE.MeshBasicMaterial({ map: canvasTex(256, 128, x => { x.fillStyle = '#2f6b52'; x.fillRect(0, 0, 256, 128); x.strokeStyle = x.fillStyle = '#fff'; x.lineWidth = 8; x.beginPath(); x.arc(150, 80, 22, 0, TAU); x.moveTo(236, 80); x.arc(214, 80, 22, 0, TAU); x.moveTo(150, 80); x.lineTo(170, 46); x.lineTo(204, 46); x.lineTo(214, 80); x.moveTo(170, 46); x.lineTo(184, 80); x.lineTo(204, 46); x.stroke(); x.beginPath(); x.moveTo(20, 64); x.lineTo(60, 30); x.lineTo(60, 52); x.lineTo(108, 52); x.lineTo(108, 76); x.lineTo(60, 76); x.lineTo(60, 98); x.fill(); }, false, true), polygonOffset: true, polygonOffsetFactor: -8, polygonOffsetUnits: -8, side: THREE.DoubleSide }), mt = tx();
    for (let a = 50; a < B1 - 10; a += 62) for (const [o, dir] of [[6.5, 1], [7.9, -1]]){ const i = P.findIndex(q => q.a >= a), p = P[i], q = P[i + 1], w = .5, e = 1.4, at2 = (f, off) => P3(p.s + (q.s - p.s)/1.5*f + p.ns*off, p.t + (q.t - p.t)/1.5*f + p.nt*off, p.h + (q.h - p.h)/1.5*f + .12), c = [at2(-e*dir, o - w*dir), at2(-e*dir, o + w*dir), at2(e*dir, o - w*dir), at2(e*dir, o + w*dir)];   // green pads with an arrow and a bike: down by the barrier, up by the sidewalk
      const ge = new THREE.BufferGeometry(); ge.setAttribute('position', new THREE.Float32BufferAttribute([...c[2], ...c[0], ...c[3], ...c[3], ...c[0], ...c[1]], 3)); ge.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 1, 0, 0, 1, 0, 1, 1, 0, 1, 1], 2)); ge.computeVertexNormals(); grp.add(new THREE.Mesh(ge, mt)); } }
  const box = (a0, a1, o0, o1, y) => { band(wall, a0, a1, o0, 0, o0, y); band(wall, a0, a1, o0, y, o1, y); band(wall, a0, a1, o1, 0, o1, y); };
  box(22, I.L - 60, lw, lw + .43, .81); box(B0, B1, 4.88, 5.31, .81);   // (the barriers)
  const se = p => p.w, si = p => p.w - .3, R0 = I.L - 84, R1 = I.L - 37, T0 = 37, GAP = a => (a > 308.5 && a < 314) || (a > 325 && a < 330.5);   /* (and it's open where the footbridges come in) */   /* (it starts where the park's path joins the bike lanes and the sidewalk) */   // (the balustrade's faces; the retaining wall, 154 ft)
  for (const [u, v] of [[T0, 308.5], [314, 325], [330.5, R1]]){ for (const f of [se, si]) band(wall, u, v, f, 0, f, .2); band(wall, u, v, si, 1.07, se, 1.07); }
  band(wall, 10, R1, p => p.w + .03, p => p.a < T0 || GAP(p.a) ? .06 : .2, p => p.w + .03, -.56); band(wall, bri0, bri1, se, -.56, p => p.w - 5, -.56);   // (the slab: 1'10" thick)
  band(wall, R0, R1, se, 0, se, p => Math.min(-.1, landH(p.s + p.ns*(p.w + 1.7), p.t + p.nt*(p.w + 1.7)) - p.h - .4));
  add(road, 0x45484d, 2); add(path, 0x8f8f8a, 3); add(walk, 0xb9b4a8, 4); add(white, 0xe8e8e2, 6, true); add(yel, 0xe0b030, 6, true); add(wall, 0xe2dac4);
  { const pos = [], uv = [], N = 2.9;   // the balustrade: groups of little arched openings between wide posts
    const tx = canvasTex(512, 160, (x, w, h) => { x.clearRect(0, 0, w, h); x.fillStyle = '#e2dac4'; x.fillRect(0, 0, w, h); x.globalCompositeOperation = 'destination-out'; for (let i = 0; i < 7; i++){ const cx = 98 + i*56, r = 17; x.beginPath(); x.moveTo(cx - r, h - 12); x.lineTo(cx - r, 18 + r); x.arc(cx, 18 + r, r, Math.PI, 0); x.lineTo(cx + r, h - 12); x.closePath(); x.fill(); } x.globalCompositeOperation = 'source-over'; });
    for (const f of [se, si]) for (let i = 0; i + 1 < P.length; i++){ const p = P[i], q = P[i + 1]; if (p.a < T0 || q.a > R1 || GAP(p.a)) continue; const A = pt(p, f(p), .2), B = pt(p, f(p), 1.07), C = pt(q, f(q), .2), D = pt(q, f(q), 1.07), u0 = p.a/N, u1 = q.a/N; pos.push(...A, ...B, ...C, ...C, ...B, ...D); uv.push(u0, 0, u0, 1, u1, 0, u1, 0, u0, 1, u1, 1); }
    const m = new THREE.Mesh(geoOf(pos, uv), new THREE.MeshStandardMaterial({ map: tx, alphaTest: .5, roughness: .8, side: THREE.DoubleSide })); m.castShadow = true; grp.add(m); }
  { const bents = [0], ft = [42.5, 56.5, 56.5, 56.5, 37.67, 37.67, 37.67, 56.5, 56.5, 33, 29.5, 29.5, 36, 45.5, 34, 41.5, 34, 32.33]; for (const f of ft) bents.push(bents[bents.length - 1] + f*.3048);   // (from the bottom abutment up)
    const piles = []; for (const b of bents){ const a = bri1 - b, p = P.reduce((m, q) => Math.abs(q.a - a) < Math.abs(m.a - a) ? q : m); for (const o of [p.w - 1.5, p.w - 4.7]) piles.push(pt(p, o, -.56 - 3.5)); }   // (the two rows nearest the edge: the rest are always underground)
    const im = new THREE.InstancedMesh(new THREE.CylinderGeometry(.38, .38, 7, 12), std(0xcfc7b2, .85), piles.length), M4 = new THREE.Matrix4(); piles.forEach((q, i) => im.setMatrixAt(i, M4.makeTranslation(...q))); im.computeBoundingSphere(); grp.add(im); }
  // the bluff above and below it, in rows along the road (the city's square ground grid cut its steep sides into spikes)
  { const rows = P.filter(p => p.a > 12 && p.a < 338), X = [10, 8, 6.5, 5.2, 4, 3, 2.2, 1.5, .8, 0].map(v => [0, -v]).concat([[2, 0], ...[-4.6, -4.2, -3.4, -2.4, -1.2, -.02, .5, 1, 1.5, 2.2, 3.2, 4.5, 6, 8, 10].map(v => [1, v])]);
    const NX = X.length, pos = [], col = [], sa = [], idx = [], c = new THREE.Color(), tan = new THREE.Color();
    rows.forEach((p, j) => { const worn = p.a > bri0 + 3 && p.a < bri1 - 6, k = smooth(-.15, .45, Math.sin(p.a*.19) + .6*Math.sin(p.a*.43 + 1)), T1 = landH(p.s + p.ns*(p.w + 1.6), p.t + p.nt*(p.w + 1.6)), top = p.h - .62, low = Math.min(top, Math.max(T1, p.h - 5.5));
      X.forEach(([side, v], i) => { const off = side === 0 ? lw + v : side === 2 ? 0 : p.w + v, s = p.s + p.ns*off, t = p.t + p.nt*off, deck = off > lw + .01 && off < p.w - .01; let y = landH(s, t), sh = 1;
        if (deck) y = p.h - .3;
        if (worn && side === 1 && v > -4.5 && v < 1.5){ const f = smooth(-4.5, -3, v)*(1 - k), yi = lerp(top, low, f); y = v <= 0 ? yi : Math.min(y, lerp(yi, T1, v/1.5)); if (v < .3) sh = 1 - .4*f; }
        const [wx, wy, wz] = P3(s, t, y), q = inclineAt(s, t); landColor(s, t, y, c); if (q && q.d < I.w + .4) c.setHex(0xb39a78);
        if (!deck || worn){ const n = Math.sin(p.a*2.3) + Math.sin(p.a*1.1 + y*.15); sh *= 1 + n*.055; if (Math.abs(off) < 40) c.lerp(tan.setHex(0xa58d6c), .25); }   // (rain has cut grooves down it)
        c.multiplyScalar(sh); pos.push(wx, wy, wz); col.push(c.r, c.g, c.b); sa.push(s, t, 0); if (j && i){ const b = j*NX + i, a = b - NX; idx.push(a - 1, a, b - 1, b - 1, a, b); } }); });
    const ge = new THREE.BufferGeometry(); ge.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); ge.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); ge.setAttribute('aSand', new THREE.Float32BufferAttribute(sa, 3)); ge.setIndex(idx); ge.computeVertexNormals();
    const me = new THREE.Mesh(ge, addDetail(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .95, side: THREE.DoubleSide }), 'ground')); me.receiveShadow = true; grp.add(me); }
  g.add(grp); }

export function buildPCH(g, P3){ const grp = new THREE.Group(), L = PCHL, rows = []; for (let t = L.t0; t >= L.t1; t -= 3){ const s = pchMid(t), d = pchMid(t - 2) - pchMid(t + 2), l = Math.hypot(d, 4); rows.push({ t, s, hw: pchHalf(t), ns: 4/l, nt: d/l }); }
  const X = {}, band = (key, t0, t1, o0, y0, o1, y1, on = 1, per = 1) => { const out = X[key] || (X[key] = []); for (let i = 0; i + 1 < rows.length; i++){ const p = rows[i], q = rows[i + 1]; if (p.t > t0 || q.t < t1 || i % per >= on) continue;
      const V = (o, r) => typeof o === 'function' ? o(r) : o, pt = (r, o, y) => { const v = V(o, r), s = r.s + r.ns*v, t = r.t + r.nt*v; return P3(s, t, landH(s, t) + y); };
      const A = pt(p, o0, y0), B = pt(p, o1, y1), C = pt(q, o0, y0), D = pt(q, o1, y1); out.push(...A, ...C, ...B, ...B, ...C, ...D); } };
  const a = L.t0, z = L.t1, m = L.split, w = r => r.hw; for (const k of [-1, -.5, 0, .5]) band('road', a, z, r => r.hw*k, .07, r => r.hw*(k + .5), .07);   // (in four strips across, so it follows the ground)
  for (let k = 0; k < 3; k++) band('road', -1441, -1480, r => r.hw + pchJoin(r.t)*k/3, .07, r => r.hw + pchJoin(r.t)*(k + 1)/3, .07);
  const inc = [-1441, -1480];   // (no curb where the Incline comes in)
  for (const sd of [-1, 1]) for (const [t0, t1] of sd > 0 ? [[a, inc[0]], [inc[1], z]] : [[a, z]]){ band('curb', t0, t1, r => sd*r.hw, .13, r => sd*(r.hw + .2), .13); band('walk', t0, t1, r => sd*(r.hw + .2), .12, r => sd*(r.hw + 1.8), .12); }
  for (const sd of [-1, 1]){ for (const o of [4.25, 7.65]) band('white', a, m, sd*o - .06, .1, sd*o + .06, .1, 1, 5); for (const o of [4.8, 8]) band('white', m, z, sd*o - .06, .1, sd*o + .06, .1, 1, 5);
    band('yellow', a, m + 12, sd*.8 - .07, .1, sd*.8 + .07, .1); band('yellow', m - 12, z, sd*1.6 - .06, .1, sd*1.6 + .06, .1); band('yellow', m - 12, z, sd*1.33 - .06, .1, sd*1.33 + .06, .1, 1, 5); }
  for (const [t0, t1] of [[a - 20, -868], [-889, m + 12]]){ band('wall', t0, t1, -.3, .05, -.12, .45); band('wall', t0, t1, -.12, .45, -.08, .82); band('wall', t0, t1, -.08, .82, .08, .82); band('wall', t0, t1, .08, .82, .12, .45); band('wall', t0, t1, .12, .45, .3, .05); for (const t of [t0, t1]){ const q = rows.reduce((b, c) => Math.abs(c.t - t) < Math.abs(b.t - t) && c.t <= t0 && c.t >= t1 ? c : b, rows.find(c => c.t <= t0)), E = (o, y) => P3(q.s + o, q.t, landH(q.s, q.t) + y); X.wall.push(...E(-.3, .05), ...E(.3, .05), ...E(.1, .82), ...E(-.3, .05), ...E(.1, .82), ...E(-.1, .82)); } }   // (the barrier, open where cars turn into the beach lot)
  const MT = { road: [0x45484d, 2], curb: [0xc4c0b8, 3], walk: [0xb4afa5, 3], white: [0xe8e8e2, 6, 1], yellow: [0xe0b030, 6, 1], wall: [0xbdb8ab, 0] };
  for (const k in X){ const [color, po, basic] = MT[k], ge = new THREE.BufferGeometry(); ge.setAttribute('position', new THREE.Float32BufferAttribute(X[k], 3)); ge.computeVertexNormals();
    const mt = basic ? new THREE.MeshBasicMaterial({ color, side: THREE.DoubleSide }) : new THREE.MeshStandardMaterial({ color, roughness: .9, side: THREE.DoubleSide }); if (po){ mt.polygonOffset = true; mt.polygonOffsetFactor = mt.polygonOffsetUnits = -po; } const me = new THREE.Mesh(ge, mt); me.receiveShadow = true; grp.add(me); }
  const pole = mergeGeometries([new THREE.CylinderGeometry(.08, .13, 9, 8).translate(0, 4.5, 0), new THREE.CylinderGeometry(.05, .06, 3, 6).rotateZ(Math.PI/2 - .18).translate(-1.45, 9.22, 0), new THREE.BoxGeometry(.75, .14, .3).translate(-3.1, 9.48, 0)]), at = [];
  for (let t = -350, i = 0; t > -2350; t -= 32, i++){ const sd = i % 2 ? 1 : -1, s = pchMid(t) + sd*(pchHalf(t) + .9); if (t < -1430 && t > -1490) continue; at.push([s, t, sd]); }
  const im = new THREE.InstancedMesh(pole, std(0x9aa0a3, .5, .4), at.length), d = new THREE.Object3D(); at.forEach(([s, t, sd], i) => { d.position.set(...P3(s, t, landH(s, t))); d.rotation.y = sd > 0 ? 0 : Math.PI; d.updateMatrix(); im.setMatrixAt(i, d.matrix); }); im.computeBoundingSphere(); grp.add(im);
  g.add(grp); }

export function buildOverX(g, P3){ overInit(); const grp = new THREE.Group(), geoOf = (pos, uv) => { const ge = new THREE.BufferGeometry(); ge.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); if (uv) ge.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); ge.computeVertexNormals(); return ge; };
  const conc = [], step = [], posts = [], rails = { bars: [[], []], mesh: [[], []], arches: [[], []] }, RH = { bars: 1.1, mesh: 2, arches: 2.2 };
  for (const O of OVERX){ const S = O.S, hw = O.w/2, pt = (p, o, y) => P3(p.s + p.ns*o, p.t + p.nt*o, p.h + y), quad = (out, A, B, C, D) => out.push(...A, ...C, ...B, ...B, ...C, ...D);
    for (let i = 0; i < S.length - 1; i++){ const p = S[i], q = S[i + 1], up = Math.abs(q.h - p.h)/(q.a - p.a) > .2, out = up && i % 2 ? step : conc, th = -.38;
      quad(out, pt(p, -hw, 0), pt(p, hw, 0), pt(q, -hw, 0), pt(q, hw, 0)); quad(conc, pt(p, -hw, th), pt(p, hw, th), pt(q, -hw, th), pt(q, hw, th));   // (stairs: light and dark treads)
      for (const o of [-hw, hw]){ quad(conc, pt(p, o, .06), pt(p, o, th), pt(q, o, .06), pt(q, o, th));
        const H = RH[p.h - landH(p.s, p.t) > 3.5 ? O.rail : 'bars'], k = H === 1.1 ? 'bars' : O.rail, [pos, uv] = rails[k], u0 = p.a/(k === 'arches' ? 2.2 : 1), u1 = q.a/(k === 'arches' ? 2.2 : 1); if (i > 1 && i < S.length - 3){ quad(pos, pt(p, o, .04), pt(p, o, H), pt(q, o, .04), pt(q, o, H)); uv.push(u0, 0, u1, 0, u0, 1, u0, 1, u1, 0, u1, 1); } }
      if (i % 14 === 7){ const gh = landH(p.s, p.t), d = p.h - .38 - gh; if (d > .5 && !pchIn(p.s, p.t) && !inclineAt(p.s, p.t) && !onRoadway(p.s, p.t)) posts.push([p.s, p.t, gh - .3, d + .3]); } }
    if (O.arch){ const [a, b] = O.arch, L = S.filter(p => p.s >= a && p.s <= b && p.h > 11 && p.t > -625), f = p => { const x = (p.s - (a + b)/2)/((b - a)/2); return -.75 - 4.2*x*x*x*x - 1.1*x*x; };   // the concrete arch
      for (let i = 0; i < L.length - 1; i++){ const p = L[i], q = L[i + 1]; for (const o of [-hw + .05, hw - .05]) quad(conc, pt(p, o, -.3), pt(p, o, f(p)), pt(q, o, -.3), pt(q, o, f(q))); quad(conc, pt(p, -hw, f(p)), pt(p, hw, f(p)), pt(q, -hw, f(q)), pt(q, hw, f(q))); } } }
  const add = (pos, color) => { const m = new THREE.Mesh(geoOf(pos), new THREE.MeshStandardMaterial({ color, roughness: .85, side: THREE.DoubleSide })); m.castShadow = m.receiveShadow = true; grp.add(m); }; add(conc, 0xb9b3a4); add(step, 0x989284);
  const TX = { bars: canvasTex(128, 128, (x, w, h) => { x.clearRect(0, 0, w, h); x.fillStyle = '#a3aaad'; x.fillRect(0, 0, w, 10); x.fillRect(0, h - 14, w, 8); for (let i = 0; i < 8; i++) x.fillRect(i*16 + 5, 0, 5, h); }),
    mesh: canvasTex(128, 256, (x, w, h) => { x.clearRect(0, 0, w, h); x.strokeStyle = '#b3babd'; x.lineWidth = 3; for (let i = -256; i < 256; i += 21.33){ x.beginPath(); x.moveTo(i, 0); x.lineTo(i + 256, h); x.moveTo(i + 256, 0); x.lineTo(i, h); x.stroke(); } x.fillStyle = '#b3babd'; x.fillRect(0, 0, w, 8); x.fillRect(0, 0, 7, h); }),
    arches: canvasTex(256, 256, (x, w, h) => { x.clearRect(0, 0, w, h); x.strokeStyle = '#b6bec1'; x.lineWidth = 9; for (const c of [-128, 0, 128, 256, 384]){ x.beginPath(); x.ellipse(c, h, 128, h - 8, 0, Math.PI, TAU); x.stroke(); } x.fillStyle = '#b6bec1'; x.fillRect(0, 0, w, 9); x.lineWidth = 4; for (let i = 0; i < 16; i++){ x.beginPath(); x.moveTo(i*16 + 8, h*.5); x.lineTo(i*16 + 8, h); x.stroke(); } x.fillRect(0, h*.5 - 4, w, 8); }) };
  for (const k in rails) if (rails[k][0].length) grp.add(new THREE.Mesh(geoOf(...rails[k]), new THREE.MeshStandardMaterial({ map: TX[k], alphaTest: .35, roughness: .7, side: THREE.DoubleSide })));
  const im = new THREE.InstancedMesh(new THREE.CylinderGeometry(.2, .2, 1, 10).translate(0, .5, 0), std(0xa9a394, .85), posts.length), M4 = new THREE.Matrix4(); posts.forEach(([s, t, y, d], i) => im.setMatrixAt(i, M4.makeScale(1, d, 1).setPosition(...P3(s, t, y)))); im.castShadow = true; im.computeBoundingSphere(); grp.add(im);
  g.add(grp); }

export function buildFairmont(g, P3){ const grp = new THREE.Group(), at = (sv, t, y) => P3(sv, t, landH(sv, t) + y);
  buildFairLobby(g, P3); buildFairPool(g, P3); buildFairFront(g, P3); buildFairTower(g, P3);
  { const wall = new THREE.Mesh(new THREE.BoxGeometry(1, 1.1, 9), std(0xf1e6cf, .9)); wall.position.set(...at(419, -860, .55)); grp.add(wall);
    for (const ry of [-Math.PI/2, Math.PI/2]){ const sg = new THREE.Mesh(new THREE.PlaneGeometry(8.4, .8), new THREE.MeshBasicMaterial({ map: labelTex('FAIRMONT MIRAMAR', '#1f3b2c', '#d4b46a', 1024, 98, 70) })); sg.position.set(...at(419, -860, .6)); sg.rotation.y = ry; sg.translateZ(.52); grp.add(sg); } }
  for (const k of [0, 1, 2]){ const pole = new THREE.Mesh(new THREE.CylinderGeometry(.05, .05, 9, 6), std(0xdddddd, .4, .6)); pole.position.set(...at(424 + k*3, -872, 4.5)); grp.add(pole);
    const fl = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 1), new THREE.MeshBasicMaterial({ color: [0x1f3b2c, 0xffffff, 0x1f3b2c][k], side: THREE.DoubleSide })); fl.position.set(...at(424 + k*3 + .8, -872, 8.4)); grp.add(fl); }
  { const R = mulberry(1889), c = [462, -917], bark = std(0x9a8f80, .75), H0 = landH(...c);   // the fig (research: Valley Crest 2011, about 18 m tall and 34 m across; hotel photo of the front drive): a short massive grey trunk with
    // huge buttress roots in a raised curbed bed of ferns and clivia, splitting into about ten smooth limbs that spread out almost level, under a wide low canopy
    const limb = (pts, r0, r1) => { const curve = new THREE.CatmullRomCurve3(pts.map(([s2, t2, y]) => new THREE.Vector3(...P3(s2, t2, H0 + y)))), geo = new THREE.TubeGeometry(curve, 16, 1, 7, false), pos = geo.attributes.position, n = 17*8;
      for (let i = 0; i < pos.count; i++){ const seg = Math.floor(i/8)/16, rr = lerp(r0, r1, seg), ctr = curve.getPointAt(Math.min(1, seg)); pos.setXYZ(i, ctr.x + (pos.getX(i) - ctr.x)*rr, ctr.y + (pos.getY(i) - ctr.y)*rr, ctr.z + (pos.getZ(i) - ctr.z)*rr); } geo.computeVertexNormals(); const me = new THREE.Mesh(geo, bark); me.castShadow = true; grp.add(me); };
    { const bed = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, .4, 40), std(0x4a3a2a, .95)); bed.scale.set(8.5, 1, 11); bed.position.set(...P3(c[0] - .5, c[1] + 3, H0 + .2)); grp.add(bed); const curb = new THREE.Mesh(new THREE.TorusGeometry(1, .03, 6, 48), std(0x8d8a84, .7)); curb.rotation.x = Math.PI/2; curb.scale.set(8.6, 11.1, 4); curb.position.set(...P3(c[0] - .5, c[1] + 3, H0 + .38)); grp.add(curb);
      const fern = std(0x2f5f26, .9), ferns = []; for (let k = 0; k < 140; k++){ const a = R()*TAU, d = Math.sqrt(R()), q = new THREE.IcosahedronGeometry(.45 + R()*.35, 0); q.scale(1.3, .45, 1.3); q.translate(...P3(c[0] - .5 + Math.cos(a)*d*7.9, c[1] + 3 + Math.sin(a)*d*10.2, H0 + .45)); ferns.push(q.toNonIndexed()); } grp.add(new THREE.Mesh(mergeGeometries(ferns), fern)); LAND_BOXES.push([c[0] - 8, c[1] - 7, c[0] + 7, c[1] + 13, H0 + .45]); }
    limb([[c[0], c[1], 0], [c[0], c[1], 2.6]], 2.4, 1.9);   // (the trunk)
    for (let k = 0; k < 8; k++){ const a = k/8*TAU + R()*.3; limb([[c[0] + Math.cos(a)*1.2, c[1] + Math.sin(a)*1.2, 1.4], [c[0] + Math.cos(a)*3, c[1] + Math.sin(a)*3, .5], [c[0] + Math.cos(a)*4.6, c[1] + Math.sin(a)*4.6, .1]], .9, .25); }   // (buttress roots)
    const tips = []; for (let k = 0; k < 10; k++){ const a = k/10*TAU + R()*.35, reach = 10 + R()*6, rise = .6 + R()*1.4, up = 3.6 + R()*1.8; const p1 = [c[0] + Math.cos(a)*1, c[1] + Math.sin(a)*1, 2.4], p2 = [c[0] + Math.cos(a)*reach*.35, c[1] + Math.sin(a)*reach*.35, up], p3 = [c[0] + Math.cos(a)*reach*.75, c[1] + Math.sin(a)*reach*.75, up + rise], p4 = [c[0] + Math.cos(a)*reach, c[1] + Math.sin(a)*reach, up + rise + 1.5];
      limb([p1, p2, p3, p4], .75, .18); tips.push(p2, p3, p4); for (let j = 0; j < 2; j++){ const b2 = a + (j ? .5 : -.5); limb([p2, [p2[0] + Math.cos(b2)*4, p2[1] + Math.sin(b2)*4, p2[2] + 3], [p2[0] + Math.cos(b2)*7, p2[1] + Math.sin(b2)*7, p2[2] + 6]], .35, .1); tips.push([p2[0] + Math.cos(b2)*7, p2[1] + Math.sin(b2)*7, p2[2] + 6]); } }
    const leafM = std(0x55843f, .85), blobs = []; for (const [s2, t2, y] of tips) for (let j = 0; j < 2; j++){ if (y < 5 && R() < .7) continue; const q = new THREE.IcosahedronGeometry(2.2 + R()*2, 1); q.scale(1, .5, 1); q.translate(...P3(s2 + (R() - .5)*3, t2 + (R() - .5)*3, H0 + Math.max(y, 6) + 2.2 + R()*2)); blobs.push(q.toNonIndexed()); }
    for (let k = 0; k < 18; k++){ const a = R()*TAU, d = R()*12, q = new THREE.IcosahedronGeometry(3.5 + R()*2.5, 1); q.scale(1, .5, 1); q.translate(...P3(c[0] + Math.cos(a)*d, c[1] + Math.sin(a)*d, H0 + 13 + R()*4)); blobs.push(q.toNonIndexed()); }
    const can = new THREE.Mesh(mergeGeometries(blobs), leafM); can.castShadow = true; grp.add(can); }
  // the motor court: dark grey granite cobbles round the fig, and the inlaid compass rose where the walk leads to The Bungalow
  { const cob = canvasTex(256, 256, (x, w, hh) => { x.fillStyle = '#5c5a56'; x.fillRect(0, 0, w, hh); const R2 = mulberry(5); for (let j = 0; j < 16; j++) for (let i = 0; i < 16; i++){ const v = 92 + R2()*40; x.fillStyle = `rgb(${v},${v - 2},${v - 6})`; x.fillRect(i*16 + (j % 2)*8 + 1, j*16 + 1, 14, 14); } });
    cob.repeat.set(1, 1); { const cs = 404 + 57, ct = -833 - 74, rs = 20, rt = 33, N = 40, pos = [], uv = [], idx = [];   // (draped over the sloping drive)
      for (let j = 0; j <= N; j++) for (let i = 0; i <= N; i++){ const u = i/N*2 - 1, v = j/N*2 - 1, s2 = cs + u*rs, t2 = ct + v*rt; pos.push(...P3(s2, t2, landH(s2, t2) + .1)); uv.push(s2/2.6, t2/2.6); }
      for (let j = 0; j < N; j++) for (let i = 0; i < N; i++){ const u = (i + .5)/N*2 - 1, v = (j + .5)/N*2 - 1; if (u*u + v*v > 1) continue; const a0 = j*(N + 1) + i; idx.push(a0, a0 + N + 1, a0 + 1, a0 + 1, a0 + N + 1, a0 + N + 2); }
      const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); geo.setIndex(idx); geo.computeVertexNormals();
      const pl = new THREE.Mesh(geo, Object.assign(new THREE.MeshStandardMaterial({ map: cob, roughness: .85, side: THREE.DoubleSide }), { polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -8 })); pl.receiveShadow = true; grp.add(pl); }
    const rose = canvasTex(256, 256, (x, w, hh) => { x.fillStyle = '#9e9790'; x.beginPath(); x.arc(128, 128, 126, 0, TAU); x.fill(); x.fillStyle = '#b9ad98'; x.beginPath(); x.arc(128, 128, 112, 0, TAU); x.fill(); for (let k = 0; k < 16; k++){ const a = k/16*TAU, L = k % 4 === 0 ? 110 : k % 2 ? 60 : 85; x.fillStyle = ['#b5653d', '#7d7a74', '#c9b27f'][k % 3]; x.beginPath(); x.moveTo(128, 128); x.lineTo(128 + Math.cos(a - .12)*28, 128 + Math.sin(a - .12)*28); x.lineTo(128 + Math.cos(a)*L, 128 + Math.sin(a)*L); x.lineTo(128 + Math.cos(a + .12)*28, 128 + Math.sin(a + .12)*28); x.fill(); } x.fillStyle = '#b5653d'; x.beginPath(); x.arc(128, 128, 10, 0, TAU); x.fill(); }, false);
    const cr = new THREE.Mesh(new THREE.CircleGeometry(3.5, 40), Object.assign(new THREE.MeshStandardMaterial({ map: rose, roughness: .7 }), { polygonOffset: true, polygonOffsetFactor: -6, polygonOffsetUnits: -12 })); cr.rotation.x = -Math.PI/2; cr.position.set(...P3(404 + 46, -833 - 88, landH(450, -921) + .14)); grp.add(cr); }
  g.add(grp); mergeStatic(grp); }

export function buildTongva(g, P3){ if (SOUTHP.TG) return buildTongvaReal(g, P3); const grp = new THREE.Group(), steel = std(0xe9ecef, .35, .5), at = (s, t, y) => P3(s, t, landH(s, t) + y);
  for (const H of TONGVA){ const n = H.n === 'Observation Hill' ? 3 : 2;   // the overlooks: white steel ribbons curling up off the top of the hills
    for (let k = 0; k < n; k++){ const a = k*TAU/n + H.s*.01, pts = []; for (let u = 0; u <= 1.0001; u += .05){ const r = 4 + u*7, b = a + u*1.6; pts.push(new THREE.Vector3(...at(H.s + Math.cos(b)*r, H.t + Math.sin(b)*r, .4 + Math.sin(u*Math.PI)*3.6))); }
      grp.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 24, .22, 6), steel)); }
    const sg = new THREE.Mesh(new THREE.PlaneGeometry(2.6, .4), new THREE.MeshBasicMaterial({ map: labelTex(H.n.toUpperCase(), '#2f3b2f', '#ffffff', 512, 80, 44), side: THREE.DoubleSide })); sg.position.set(...at(H.s + H.r*.8, H.t, .9)); sg.rotation.y = Math.PI/2; grp.add(sg); }
  { const basin = new THREE.Mesh(new THREE.CylinderGeometry(6, 6, .4, 28), std(0xbdb5a6, .8)); basin.position.set(...at(525, 205, .2)); grp.add(basin); const wtr = new THREE.Mesh(new THREE.CircleGeometry(5.6, 28), new THREE.MeshStandardMaterial({ color: 0x5fb7d6, roughness: .1, transparent: true, opacity: .8 })); wtr.rotation.x = -Math.PI/2; wtr.position.set(...at(525, 205, .38)); grp.add(wtr);
    const R = mulberry(2013); for (let k = 0; k < 14; k++){ const rk = new THREE.Mesh(new THREE.DodecahedronGeometry(.4 + R()*.5, 0), std(0x8d8478, .9)); rk.position.set(...at(525 + (R() - .5)*8, 205 + (R() - .5)*8, .45)); grp.add(rk); } }
  { const H = TONGVA[2], cols = [0xff7043, 0xfdd835, 0x26a69a]; for (let k = 0; k < 3; k++){ const sl = new THREE.Mesh(new THREE.TorusGeometry(2.2, .12, 6, 16, Math.PI), std(cols[k], .5)); sl.position.set(...at(H.s - 8 + k*5, H.t - 10, 1.6)); grp.add(sl); } }
  { const pts = []; for (let u = 0; u <= 1; u += .02) pts.push([420 + u*160, 60 + Math.sin(u*TAU*1.3)*40 + u*120]); }   // (paths: drawn with the park's ground)
  { const m = new THREE.MeshBasicMaterial({ map: labelTex('TONGVA PARK', '#2f3b2f', '#e8e2c8', 1024, 170, 120) }); for (const k of [1, -1]){ const sg = new THREE.Mesh(new THREE.PlaneGeometry(4.2, .7), m); sg.position.set(...at(423 + k*.02, 60, 1.4)); sg.rotation.y = k*Math.PI/2; grp.add(sg); } }   // (a face each way, so it never reads backwards)
  const wall = new THREE.Mesh(new THREE.BoxGeometry(.6, 1, 5), std(0xc9bfae, .9)); wall.position.set(...at(423.4, 60, .5)); grp.add(wall);
  g.add(grp); mergeStatic(grp); }

export function buildVenice(g, P3){ const W = .35;   buildLinnie(g, P3); buildCanalHouses(g, P3);   // (the canals' water level, a guess: about a meter below the walks)
  { const pos = [], idx = []; for (const C of SOUTHP.canals){ const p = C.p, hw = C.w/2 - .2;
      for (let i = 0; i < p.length; i++){ const a = p[Math.max(0, i - 1)], b = p[Math.min(p.length - 1, i + 1)], L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, ns = -(b[1] - a[1])/L*hw, nt = (b[0] - a[0])/L*hw, n = pos.length/3;
        pos.push(...P3(p[i][0] + ns, p[i][1] + nt, W), ...P3(p[i][0] - ns, p[i][1] - nt, W)); if (i) idx.push(n - 2, n - 1, n, n - 1, n + 1, n); } }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setIndex(idx); geo.computeVertexNormals();
    g.add(new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: 0x3f7276, roughness: .12, metalness: .2, side: THREE.DoubleSide }))); }
  /* the footbridges: a plank deck on the arch, and white wooden railings (posts, a flat top rail and a middle rail) that follow it, from
     Commons photos (Sept 2022, 238-240). (Guesses: post spacing, the deck's color.) */
  { const deck = [], wood = [], m4 = new THREE.Matrix4(); for (const q of SOUTHP.br){ if (!q.foot) continue; const L = Math.hypot(q.b[0] - q.a[0], q.b[1] - q.a[1]), ang = Math.atan2(q.b[1] - q.a[1], q.b[0] - q.a[0]), ns = -(q.b[1] - q.a[1])/L, nt = (q.b[0] - q.a[0])/L, N = Math.max(6, Math.round(L/1.2)), hw = 1.15;
      const H = f => { const ms = lerp(q.a[0], q.b[0], f), mt = lerp(q.a[1], q.b[1], f); return [ms, mt, landH(ms - ns*3, mt - nt*3) > -9 ? Math.max(landH(ms, mt), 0) : landH(ms, mt)]; };
      for (let k = 0; k < N; k++){ const f0 = k/N, f1 = (k + 1)/N, [s0, t0, h0] = H(f0), [s1, t1, h1] = H(f1), a = new THREE.Vector3(...P3(s0, t0, h0 + .1)), b = new THREE.Vector3(...P3(s1, t1, h1 + .1)), len = a.distanceTo(b);
        const pl = new THREE.BoxGeometry(len + .02, .12, hw*2); pl.applyMatrix4(m4.makeRotationFromEuler(new THREE.Euler(0, -ang, Math.atan2(b.y - a.y, Math.hypot(b.x - a.x, b.z - a.z)), 'YXZ'))); pl.translate((a.x + b.x)/2, (a.y + b.y)/2, (a.z + b.z)/2); deck.push(pl);
        for (const sg of [-1, 1]){ const off = (hw - .06)*sg, pa = new THREE.Vector3(...P3(s0 + ns*off, t0 + nt*off, h0 + .1)), pb = new THREE.Vector3(...P3(s1 + ns*off, t1 + nt*off, h1 + .1));
          for (const [y, th] of [[1.05, .09], [.55, .06]]){ const r = new THREE.BoxGeometry(len + .04, th, .07); r.applyMatrix4(m4.makeRotationFromEuler(new THREE.Euler(0, -ang, Math.atan2(pb.y - pa.y, Math.hypot(pb.x - pa.x, pb.z - pa.z)), 'YXZ'))); r.translate((pa.x + pb.x)/2, (pa.y + pb.y)/2 + y, (pa.z + pb.z)/2); wood.push(r); }
          if (k % 2 === 0 || k === N - 1){ const pp = k === N - 1 ? pb : pa, po = new THREE.BoxGeometry(.1, 1.1, .1); po.translate(pp.x, pp.y + .55, pp.z); wood.push(po); } } } }
      g.add(new THREE.Mesh(mergeGeometries(deck), std(0x7a5f45, .9))); g.add(new THREE.Mesh(mergeGeometries(wood), std(0xf4f2ec, .6))); }
  // the banks' dense low shrubs (ice plant, ivy, juniper in the photos): a leafy strip down each side from the walk to the rocks at the water
  { const pos = [], uv = [], idx = []; for (const C of SOUTHP.canals){ const p = C.p, hw = C.w/2; for (const sg of [-1, 1]){ let base = -1;
      for (let i = 0; i < p.length; i++){ const a = p[Math.max(0, i - 1)], b = p[Math.min(p.length - 1, i + 1)], L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, ns = -(b[1] - a[1])/L*sg, nt = (b[0] - a[0])/L*sg, n = pos.length/3;
        const si = p[i][0] + ns*(hw - 3.2), ti = p[i][1] + nt*(hw - 3.2), so = p[i][0] + ns*(hw + .7), to = p[i][1] + nt*(hw + .7);
        pos.push(...P3(si, ti, Math.max(landH(si, ti), W - .05) + .06), ...P3(so, to, landH(so, to) + .06)); const d = i ? Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]) : 0; base += d; uv.push(base/3, 0, base/3, 1); if (i) idx.push(n - 2, n - 1, n, n - 1, n + 1, n); } } }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); geo.setIndex(idx); geo.computeVertexNormals();
    const leaf = canvasTex(128, 64, (x, w, h) => { x.fillStyle = '#3d5a2e'; x.fillRect(0, 0, w, h); const R = mulberry(7); for (let k = 0; k < 260; k++){ x.fillStyle = ['#4f7238', '#2f4a25', '#5f8445', '#6b7d3a', '#355c33'][k % 5]; x.beginPath(); x.arc(R()*w, R()*h, 2 + R()*4, 0, TAU); x.fill(); } });
    g.add(new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map: leaf, roughness: .95, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2 }))); }
  // small boats tied along the banks: white rowboats, kayaks and the odd paddleboat (as in the same photos; where each one is, is made up)
  { const R = mulberry(424), hull = [], inner = [], kay = [[], [], [], []], KC = [0x2e9d4f, 0x1e6fd9, 0xf2c12e, 0xd8452b];
    for (const C of SOUTHP.canals){ const p = C.p, hw = C.w/2; for (let i = 0; i < p.length - 1; i++){ const a = p[i], b = p[i + 1], L = Math.hypot(b[0] - a[0], b[1] - a[1]); if (L < 4) continue; const ns = -(b[1] - a[1])/L, nt = (b[0] - a[0])/L, ang = Math.atan2(b[1] - a[1], b[0] - a[0]);
      for (let d = 3; d < L - 3; d += 9 + R()*14){ if (R() < .45) continue; const sg = R() < .5 ? -1 : 1, off = (hw - 1.6)*sg, ms = lerp(a[0], b[0], d/L) + ns*off, mt = lerp(a[1], b[1], d/L) + nt*off; if (SOUTHP.br.some(q => segD(ms, mt, q.a, q.b) < 5)) continue;
        const [x, y, z] = P3(ms, mt, W + .12), kind = R(), rot = new THREE.Matrix4().makeRotationY(-ang + (R() - .5)*.15);
        if (kind < .5){ const hb = new THREE.BoxGeometry(2.9, .45, 1.15); hb.applyMatrix4(rot); hb.translate(x, y + .1, z); hull.push(hb); const ib = new THREE.BoxGeometry(2.5, .1, .85); ib.applyMatrix4(rot); ib.translate(x, y + .3, z); inner.push(ib); }
        else { const kb = new THREE.SphereGeometry(1, 10, 6); kb.scale(1.6, .18, .3); kb.applyMatrix4(rot); kb.translate(x, y + .05, z); kay[Math.floor(R()*4)].push(kb); } } } }
    if (hull.length){ g.add(new THREE.Mesh(mergeGeometries(hull), std(0xf2f2ee, .5))); g.add(new THREE.Mesh(mergeGeometries(inner), std(0x8a8f94, .7))); }
    kay.forEach((L, i) => { if (L.length) g.add(new THREE.Mesh(mergeGeometries(L), std(KC[i], .4))); }); }
  { const rails = []; for (const q of SOUTHP.br){ if (q.foot) continue; const L = Math.hypot(q.b[0] - q.a[0], q.b[1] - q.a[1]); if (L < 1 || canalD((q.a[0] + q.b[0])/2, (q.a[1] + q.b[1])/2) > 6) continue; const ns = -(q.b[1] - q.a[1])/L, nt = (q.b[0] - q.a[0])/L;
      for (const sg of [-1, 1]){ const off = q.half - .5, ms = (q.a[0] + q.b[0])/2 + ns*off*sg, mt = (q.a[1] + q.b[1])/2 + nt*off*sg, h = landH(ms, mt); const r = new THREE.BoxGeometry(L, .9, .14); r.rotateY(-Math.atan2(q.b[1] - q.a[1], q.b[0] - q.a[0])); r.translate(...P3(ms, mt, h + .45)); rails.push(r); } }
    if (rails.length) g.add(new THREE.Mesh(mergeGeometries(rails), std(0xf4f1ea, .6))); }
  const at = (lat, lon) => { const p = geoToGame(lat, lon); return p ? landST(p.x, p.y) : null; }; }

export function buildVPier(g, P3){ vpierInit(); if (!VPIER.poly) return; const B = VPIER.box, deck = [], under = [], piles = [], rails = [], conc = std(0xc9c4ba, .85);
  let prev = null; for (let s = B[2] - .05; s > B[0]; s -= 2.5){ const sp = vpierSpan(s); if (!sp){ prev = null; continue; } const h = vpierDeck(s), row = [P3(s, sp[0], h), P3(s, sp[1], h), P3(s, sp[0], h - .7), P3(s, sp[1], h - .7)];
    if (prev){ deck.push(...prev[0], ...row[0], ...prev[1], ...prev[1], ...row[0], ...row[1]); under.push(...prev[0], ...prev[2], ...row[0], ...row[0], ...prev[2], ...row[2], ...prev[1], ...row[1], ...prev[3], ...prev[3], ...row[1], ...row[3]); } prev = row;
    if (Math.round(s/2.5) % 4 === 0) for (const t of [sp[0] + .6, sp[1] - .6]){ const bot = s > 0 ? landH(s, t) : -8, q = new THREE.CylinderGeometry(.3, .3, h - .7 - bot, 8); q.translate(...P3(s, t, (h - .7 + bot)/2)); piles.push(q); } }
  const geo = a => { const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute(a, 3)); q.computeVertexNormals(); return q; };
  g.add(new THREE.Mesh(geo(deck), new THREE.MeshStandardMaterial({ color: 0xcfcac0, roughness: .85, side: THREE.DoubleSide }))); g.add(new THREE.Mesh(geo(under), new THREE.MeshStandardMaterial({ color: 0xa9a399, roughness: .9, side: THREE.DoubleSide })));
  g.add(new THREE.Mesh(mergeGeometries(piles), conc));
  const p = VPIER.poly; for (let i = 0; i < p.length; i++){ const a = p[i], b = p[(i + 1) % p.length], L = Math.hypot(b[0] - a[0], b[1] - a[1]); if (L < .3 || (a[0] > B[2] - 2 && b[0] > B[2] - 2)) continue;   // (the railing all round, open at the shore end)
    // (a solid concrete parapet wall with a flat cap all round, not a metal railing: Commons, Santa Monica and Venice Sept 2022, 283 and 286)
    const ms = (a[0] + b[0])/2, mt = (a[1] + b[1])/2, h = vpierDeck(ms), ang = -Math.atan2(b[1] - a[1], b[0] - a[0]), r = new THREE.BoxGeometry(L + .1, 1, .2); r.rotateY(ang); r.translate(...P3(ms, mt, h + .5)); rails.push(r);
    const cap = new THREE.BoxGeometry(L + .15, .1, .34); cap.rotateY(ang); cap.translate(...P3(ms, mt, h + 1.05)); rails.push(cap); }
  g.add(new THREE.Mesh(mergeGeometries(rails), std(0xc4bfb4, .9)));
  // tall dark lamp posts with an arm and a hanging lantern, on alternate sides (283, 286; the spacing is a guess)
  { const poles = [], lamps = []; let side = 0; for (let s = B[2] - 20; s > B[0] + 10; s -= 30){ const sp = vpierSpan(s); if (!sp) continue; const h = vpierDeck(s), t = side++ % 2 ? sp[1] - .45 : sp[0] + .45, inw = t < (sp[0] + sp[1])/2 ? 1 : -1;
      const q = new THREE.CylinderGeometry(.06, .1, 5.4, 6); q.translate(...P3(s, t, h + 2.7)); poles.push(q); const arm = new THREE.BoxGeometry(.06, .06, .9); const [x0, , z0] = P3(s, t, 0), [x1, , z1] = P3(s, t + inw*.9, 0); arm.rotateY(Math.atan2(x1 - x0, z1 - z0)); arm.translate((x0 + x1)/2, h + 5.3, (z0 + z1)/2); poles.push(arm);
      const l = new THREE.CylinderGeometry(.16, .24, .4, 8); l.translate(...P3(s, t + inw*.85, h + 5.05)); lamps.push(l); }
    if (poles.length){ g.add(new THREE.Mesh(mergeGeometries(poles), std(0x33383c, .5, .4))); g.add(new THREE.Mesh(mergeGeometries(lamps), new THREE.MeshStandardMaterial({ color: 0xfff3d0, emissive: 0xffe4a0, emissiveIntensity: .8 }))); } }
  { const s = B[2] - 4, sp = vpierSpan(s), h = vpierDeck(s), sg = new THREE.Mesh(new THREE.PlaneGeometry(5, .8), new THREE.MeshBasicMaterial({ map: labelTex('VENICE FISHING PIER', '#1f4e8c', '#ffffff', 1024, 164, 92), side: THREE.DoubleSide }));   // (the sign's look is a guess)
    if (sp){ sg.position.set(...P3(s, (sp[0] + sp[1])/2, h + 3.4)); sg.rotation.y = Math.PI/2; g.add(sg); for (const t of sp){ const post = new THREE.Mesh(new THREE.CylinderGeometry(.08, .08, 3.6, 6), std(0xeeeeee, .5)); post.position.set(...P3(s, t, h + 1.8)); g.add(post); } } } }

export function buildAnnenberg(g, P3){ const pool = [[197.3, -2204.3], [204, -2173], [196.3, -2171.3], [189.9, -2202.9]], c = pool.reduce((a, q) => [a[0] + q[0]/4, a[1] + q[1]/4], [0, 0]), h = landH(c[0], c[1]);
  const flat = (pts, y, mat) => { const shp = new THREE.Shape(pts.map(([s, t]) => { const [x, z] = landXY(s, t); return new THREE.Vector2(x*U, -z*U); })), q = new THREE.ShapeGeometry(shp); q.rotateX(-Math.PI/2); q.translate(0, y, 0); g.add(new THREE.Mesh(q, mat)); };
  const grow = (pts, k) => pts.map(([s, t]) => [c[0] + (s - c[0])*k, c[1] + (t - c[1])*k]);
  flat(grow(pool, 1.35), h + .06, std(0xf3efe6, .7)); flat(pool, h + .1, new THREE.MeshStandardMaterial({ color: 0x4fb7d4, roughness: .08, metalness: .1 }));   // (the deck round it, then the water)
  const sg = new THREE.Mesh(new THREE.PlaneGeometry(6.5, 1), new THREE.MeshBasicMaterial({ map: labelTex('ANNENBERG COMMUNITY BEACH HOUSE', '#1f4f6e', '#ffffff', 1024, 158, 62), side: THREE.DoubleSide }));
  sg.position.set(...P3(232, -2190, landH(232, -2190) + 1.4)); sg.rotation.y = Math.PI/2 - .2; g.add(sg); }

export function buildBergamot(g, P3){ const B = SOUTHP.box; if (!B) return; const c = new THREE.Color(), mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .95 });
  { const st = 5, NS = Math.round((B[2] - B[0])/st) + 1, NT = Math.round((B[3] - B[1])/st) + 1, pos = new Float32Array(NS*NT*3), col = new Float32Array(NS*NT*3), idx = [];   // the island's ground
    for (let j = 0; j < NT; j++) for (let i = 0; i < NS; i++){ const s = B[0] + i*st, t = B[1] + j*st, k = (j*NS + i)*3, [x, y] = landXY(s, t), h = landH(s, t); pos[k] = x*U; pos[k + 1] = h; pos[k + 2] = y*U; c.setHex(0x8c8a80); col[k] = c.r; col[k + 1] = c.g; col[k + 2] = c.b; }
    for (let j = 0; j < NT - 1; j++) for (let i = 0; i < NS - 1; i++){ const a = j*NS + i; idx.push(a, a + NS, a + 1, a + 1, a + NS, a + NS + 1); }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('color', new THREE.BufferAttribute(col, 3)); geo.setIndex(idx); geo.computeVertexNormals(); const m = new THREE.Mesh(geo, mat); m.receiveShadow = true; g.add(m); }
  { let lo = 1e9; for (let s = B[0]; s <= B[2]; s += 20) for (let t = B[1]; t <= B[3]; t += 20) lo = Math.min(lo, landH(s, t));   // the rest of the city round it: a plain ground and low blocks (stand-ins)
    const q = new THREE.PlaneGeometry(1, 1); q.rotateX(-Math.PI/2); const [xa, ya] = landXY(B[0] - 420, B[1] - 420), [xb, yb] = landXY(B[2] + 420, B[3] + 420); q.scale(Math.abs(xb - xa)*U, 1, Math.abs(yb - ya)*U); q.translate((xa + xb)/2*U, lo - .6, (ya + yb)/2*U); g.add(new THREE.Mesh(q, std(0x8d8c84, .95)));
    const R = mulberry(2525), geos = [], cc = new THREE.Color();
    for (let s = B[0] - 400; s < B[2] + 400; s += 55) for (let t = B[1] - 400; t < B[3] + 400; t += 70){ if (s > B[0] - 50 && s < B[2] + 10 && t > B[1] - 60 && t < B[3] + 10) continue;
      for (const [ds, dt] of [[8, 8], [30, 8], [8, 38], [30, 38]]){ if (R() < .2) continue; const w = 14 + R()*8, d = 18 + R()*10, h = 5 + R()*R()*20, [x, y] = landXY(s + ds + w/2, t + dt + d/2), box = new THREE.BoxGeometry(w, h, d); box.translate(x*U, lo - .6 + h/2, y*U);
        cc.setHex([0xe8dcc8, 0xd9d4ca, 0xc9cfd2, 0xe3cdb5, 0xf2ede2][(R()*5)|0]); const n = box.attributes.position.count, cols = new Float32Array(n*3); for (let i = 0; i < n; i++){ const f = box.attributes.normal.getY(i) > .5 ? .8 : 1; cols[i*3] = cc.r*f; cols[i*3 + 1] = cc.g*f; cols[i*3 + 2] = cc.b*f; } box.setAttribute('color', new THREE.BufferAttribute(cols, 3)); box.deleteAttribute('uv'); geos.push(box); } }
    g.add(new THREE.Mesh(mergeGeometries(geos), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .9 }))); }
  { const rails = [], bal = [];   // the E Line's tracks: steel rails on a gravel bed
    for (const p of SOUTHP.rails) for (let i = 0; i < p.length - 1; i++){ const a = p[i], b = p[i + 1], L = Math.hypot(b[0] - a[0], b[1] - a[1]); if (L < .2) continue; const ang = -Math.atan2(b[1] - a[1], b[0] - a[0]), ns = -(b[1] - a[1])/L, nt = (b[0] - a[0])/L, ms = (a[0] + b[0])/2, mt = (a[1] + b[1])/2, h = landH(ms, mt);
      const bb = new THREE.BoxGeometry(L, .12, 3); bb.rotateY(ang); bb.translate(...P3(ms, mt, h + .04)); bal.push(bb);
      for (const sg of [-.72, .72]){ const r = new THREE.BoxGeometry(L, .16, .08); r.rotateY(ang); r.translate(...P3(ms + ns*sg, mt + nt*sg, h + .18)); rails.push(r); } }
    if (bal.length){ g.add(new THREE.Mesh(mergeGeometries(bal), std(0x6f6a62, .95))); g.add(new THREE.Mesh(mergeGeometries(rails), std(0x9aa0a6, .35, .8))); } }
  let best = null; for (const p of SOUTHP.rails){ let L = 0; for (let i = 1; i < p.length; i++) L += Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]); if (!best || L > best.L) best = { p, L }; }
  if (best){ const p = best.p, cum = [0]; for (let i = 1; i < p.length; i++) cum.push(cum[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1])); BERG.path = { p, cum, L: best.L };
    let sd = 0, bd = 1e9; for (let i = 0; i < p.length - 1; i++) for (let f = 0; f <= 1; f += .05){ const s = lerp(p[i][0], p[i + 1][0], f), t = lerp(p[i][1], p[i + 1][1], f), d = Math.hypot(s - BERG.station[0], t - BERG.station[1]); if (d < bd){ bd = d; sd = cum[i] + f*(cum[i + 1] - cum[i]); } }
    BERG.stopD = sd; BERG.d = Math.max(0, sd - 150);
    { const A0 = [3265.4, 289.2], A1 = [3460.2, 368.8], ang = Math.atan2(A1[1] - A0[1], A1[0] - A0[0]), us = Math.cos(ang), ut = Math.sin(ang), [s0, t0] = BERG.station, k = (s0 - A0[0])*us + (t0 - A0[1])*ut, s = A0[0] + us*k, t = A0[1] + ut*k, h = landH(s, t), plat = new THREE.Group();
      // 26th St/Bergamot from the Commons photo "26th St Bergamot Station Platform": two side platforms outside the two tracks (4.4 m apart here),
      // gray pavers with yellow edges, slate-blue columns under a flat perforated-metal roof, wavy metal-mesh shades, yellow end barriers.
      // (Guesses: which platform has which roof, the lengths, the sign and bench spots.) Local x runs along the track, z across toward +t; track A is z 0, B is z 4.4
      const box = (x0, x1, y0, y1, z0, z1, m) => { const me = new THREE.Mesh(new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0), m); me.position.set((x0 + x1)/2, (y0 + y1)/2, (z0 + z1)/2); plat.add(me); return me; };
      const pave = std(0xa8a7a2, .9), yel = std(0xf2c21b, .6), blu = std(0x5e7a89, .5, .3), rf = std(0xc9cdd0, .6, .4), PH = .95, L2 = 41;
      const perf = new THREE.MeshStandardMaterial({ color: 0xc4c8cb, roughness: .6, metalness: .4, side: THREE.DoubleSide, map: canvasTex(64, 64, (x, w) => { x.fillStyle = '#d2d5d7'; x.fillRect(0, 0, w, w); x.fillStyle = '#8f9599'; for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++){ x.beginPath(); x.arc(4 + i*8, 4 + j*8, 2, 0, TAU); x.fill(); } }) });
      perf.map.repeat.set(20, 2);
      for (const [z0, z1, edge] of [[-5.9, -1.5, -1.5], [5.9, 10.3, 5.9]]){ const sg = edge < 0 ? -1 : 1, back = edge < 0 ? z0 : z1;
        box(-L2, L2, 0, PH, z0, z1, pave); box(-L2, L2, PH, PH + .02, edge < 0 ? edge - .6 : edge, edge < 0 ? edge : edge + .6, yel);
        for (let x = -L2 + 1; x < L2; x += 2) box(x - .02, x + .02, PH, PH + 1.1, back - sg*.05 - .02, back - sg*.05 + .02, blu); box(-L2, L2, PH + 1.05, PH + 1.12, back - sg*.05 - .04, back - sg*.05 + .04, blu);   // (the railing along the back)
        for (const xe of [-L2, L2]){ const d = xe < 0 ? 1 : -1, xa = Math.min(xe, xe + d*.08), xb = Math.max(xe, xe + d*.08), za = Math.min(edge, edge - sg*2.4), zb = Math.max(edge, edge - sg*2.4); for (const y of [.45, .95]) box(xa, xb, PH + y, PH + y + .1, za, zb, yel); for (const z of [za, (za + zb)/2, zb]) box(xa, xb, PH, PH + 1.05, z - .05, z + .05, yel); }   // (the yellow barriers at the ends)
        const zc = (z0 + z1)/2 + sg*.8;
        for (const x of [-10, 10]){ box(x - 1.2, x + 1.2, PH + .42, PH + .5, back - sg*1.3 - .25, back - sg*1.3 + .25, blu); }   // (benches)
        const snM = new THREE.MeshBasicMaterial({ map: labelTex('Ⓔ 26th St/Bergamot', '#2b2b2b', '#fdb913', 1024, 228, 120) }); for (const r of [0, Math.PI]){ const sn = new THREE.Mesh(new THREE.PlaneGeometry(3.6, .8), snM); sn.rotation.y = r; sn.position.set(-26, PH + 2.8, back - sg*.4 + (r ? -.02 : .02)); plat.add(sn); }
        for (const x of [-27.6, -24.4]) box(x - .06, x + .06, PH, PH + 3.2, back - sg*.4 - .06, back - sg*.4 + .06, blu);
        if (edge < 0){ for (let x = -18; x <= 18; x += 9) box(x - .16, x + .16, PH, PH + 3.9, zc - .16, zc + .16, blu); box(-21, 21, PH + 3.9, PH + 4.05, z0 - .4, z1 + .3, perf); box(-21, 21, PH + 3.75, PH + 3.9, zc - .2, zc + .2, blu); }
        else { for (let x = -24; x <= 24; x += 8) box(x - .12, x + .12, PH, PH + 3.4, zc - .12, zc + .12, blu);
          const wg = new THREE.PlaneGeometry(52, 4.2, 104, 1); wg.rotateX(-Math.PI/2); const wp = wg.attributes.position; for (let i = 0; i < wp.count; i++){ const x = wp.getX(i); wp.setY(i, PH + 3.7 + .45*Math.sin(x*.55) + wp.getZ(i)*.06*Math.sin(x*.55 + 1)); } wg.translate(0, 0, zc); wg.computeVertexNormals();
          plat.add(new THREE.Mesh(wg, new THREE.MeshStandardMaterial({ color: 0xaeb4b8, roughness: .5, metalness: .5, side: THREE.DoubleSide, transparent: true, opacity: .8 }))); } }
      plat.position.set(...P3(s, t, h)); plat.rotation.y = -ang; g.add(plat); }
    { const tr = new THREE.Group(), body = std(0xd9dcdf, .35, .4), dark = std(0x23272b, .2, .3), gold = std(0xfdb913, .5);   // a 3-car train (the look is a guess: silver, dark windows, a gold stripe)
      for (let k = 0; k < 3; k++){ const car = new THREE.Group(); car.position.x = -k*27.5; const b = new THREE.Mesh(new THREE.BoxGeometry(26.5, 3.1, 2.65), body); b.position.y = 2.2; car.add(b);
        const w = new THREE.Mesh(new THREE.BoxGeometry(26.6, 1, 2.67), dark); w.position.y = 2.6; car.add(w); const st2 = new THREE.Mesh(new THREE.BoxGeometry(26.6, .22, 2.67), gold); st2.position.y = 1.55; car.add(st2);
        const pan = new THREE.Mesh(new THREE.BoxGeometry(2, .1, .1), dark); pan.position.set(0, 4.3, 0); pan.rotation.z = .5; car.add(pan); tr.add(car); }
      g.add(tr); BERG.train = tr; } }
  { const [s, t] = BERG.arts, h = landH(s, t), grp = new THREE.Group();   // the arts center's sign (its look is a guess)
    const sg = new THREE.Mesh(new THREE.PlaneGeometry(8, 1.6), new THREE.MeshBasicMaterial({ map: labelTex('BERGAMOT STATION ARTS CENTER', '#f4f1ea', '#1d1d1d', 1024, 205, 72), side: THREE.DoubleSide })); sg.position.y = 3.2; grp.add(sg);
    for (const x of [-3.8, 3.8]){ const post = new THREE.Mesh(new THREE.CylinderGeometry(.09, .09, 4, 8), std(0x333333, .5)); post.position.set(x, 2, 0); grp.add(post); }
    const p = bergFree(s, t, 3); grp.position.set(...P3(p[0], p[1], landH(...p))); g.add(grp); BERG.signAt = p; } }

export function buildBridgeWorks(g, P3){ const grp = new THREE.Group(), [o0, o1, ta, tb] = BRIDGEWORK.old, H = (s, t) => landH(s, t), concrete = std(0xbdb7ab, .9), yellow = std(0xf2b705, .5), dark = std(0x2a2a2a, .6);
  const put = (geo, m, s, t, y) => { const me = new THREE.Mesh(geo, m); me.position.set(...P3(s, t, y)); me.castShadow = true; grp.add(me); return me; };
  { const dirt = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), std(0x8a6f52, 1)); dirt.rotation.x = -Math.PI/2; const [x0, z0] = landXY(o0, ta - 2), [x1, z1] = landXY(BRIDGEWORK.zone, tb + 2); dirt.scale.set(Math.abs(x1 - x0)*U + 4, Math.abs(z1 - z0)*U + 4, 1); dirt.position.set((x0 + x1)/2*U, H((o0 + BRIDGEWORK.zone)/2, 0) + .05, (z0 + z1)/2*U); grp.add(dirt); }
  for (let s = o0 + 4; s < o1 - 2; s += 11){ const top = pierDeckH(s) - .4, g0 = H(s, 0); for (const t of [-3.2, 3.2]) put(new THREE.BoxGeometry(.9, top - g0, .9), concrete, s, t, (top + g0)/2); put(new THREE.BoxGeometry(1.2, .8, 10.4), concrete, s, 0, top); }   // (the bents still standing)
  for (const [s0b, s1b] of [[o0, o0 + 12], [o1 - 10, o1]]){ const sm = (s0b + s1b)/2, q = put(new THREE.BoxGeometry(s1b - s0b, .45, 10.4), concrete, sm, 0, pierDeckH(sm) - .2); }   // (the two ends of the old deck, not yet down)
  const screen = std(0x2f5d3a, .9), fence = (sA, tA, sB, tB) => { const L = Math.hypot(sB - sA, tB - tA); for (let d = 0; d < L - .1; d += 3){ const f0 = d/L, f1 = Math.min(1, (d + 3)/L), sa = lerp(sA, sB, f0), ta2 = lerp(tA, tB, f0), sb = lerp(sA, sB, f1), tb2 = lerp(tA, tB, f1), sm = (sa + sb)/2, tm = (ta2 + tb2)/2, gy = H(sm, tm);
      const pn = put(new THREE.BoxGeometry(Math.hypot(sb - sa, tb2 - ta2), 2, .05), screen, sm, tm, gy + 1); const a = new THREE.Vector3(...P3(sa, ta2, 0)), b = new THREE.Vector3(...P3(sb, tb2, 0)); pn.rotation.y = -Math.atan2(b.z - a.z, b.x - a.x); } };
  fence(o0 - 2, ta - 1.2, BRIDGEWORK.zone, ta - 1.2); fence(o0 - 2, tb + 1.2, BRIDGEWORK.zone, tb + 1.2); fence(BRIDGEWORK.zone, ta - 1.2, BRIDGEWORK.zone, tb + 1.2);   // (green-screened fence along both sides)
  for (const s of [o0 + 8, o0 + 26]){ const ban = put(new THREE.PlaneGeometry(5, .9), new THREE.MeshBasicMaterial({ map: labelTex('PIER BRIDGE REPLACEMENT · BACK IN 2027', '#1f3b57', '#ffffff', 1024, 184, 70), side: THREE.DoubleSide }), s, tb + 1.15, H(s, tb + 1.2) + 1.2); const a = new THREE.Vector3(...P3(s, tb, 0)), b = new THREE.Vector3(...P3(s + 1, tb, 0)); ban.rotation.y = -Math.atan2(b.z - a.z, b.x - a.x); }
  { const s = o0 + 30, t = -1.5, gy = H(s, t), ex = new THREE.Group(); const bd = new THREE.Mesh(new THREE.BoxGeometry(3, 1.4, 2.4), yellow); bd.position.y = 1.4; ex.add(bd); const cab = new THREE.Mesh(new THREE.BoxGeometry(1.2, 1.3, 1.2), yellow); cab.position.set(-.6, 2.7, .5); ex.add(cab); const tr = new THREE.Mesh(new THREE.BoxGeometry(3.6, .8, 2.8), dark); tr.position.y = .4; ex.add(tr);
    const boom = new THREE.Mesh(new THREE.BoxGeometry(4.5, .4, .4), yellow); boom.position.set(2.3, 3.2, 0); boom.rotation.z = .5; ex.add(boom); const arm = new THREE.Mesh(new THREE.BoxGeometry(.35, 3, .35), yellow); arm.position.set(4.3, 2.4, 0); ex.add(arm); ex.position.set(...P3(s, t, gy)); grp.add(ex); }   // (the excavator)
  { const s = o0 + 16, t = 2, gy = H(s, t), cr = new THREE.Group(); const base = new THREE.Mesh(new THREE.BoxGeometry(5, 1.6, 4), std(0xc62828, .5)); base.position.y = 1.2; cr.add(base); const boom = new THREE.Mesh(new THREE.BoxGeometry(.6, 26, .6), yellow); boom.position.set(5, 13, 0); boom.rotation.z = -.38; cr.add(boom); cr.position.set(...P3(s, t, gy)); grp.add(cr); }   // (the crawler crane)
  // the temporary pedestrian bridge's chain-link sides
  for (let s = 257; s < 362; s += 3){ for (const t of [6.95, 11.25]){ const p = put(new THREE.BoxGeometry(3, 1.3, .03), new THREE.MeshStandardMaterial({ color: 0xb8bec4, transparent: true, opacity: .35, metalness: .5, roughness: .4, depthWrite: false }), s + 1.5, t, pierDeckH(s + 1.5) + .7); const a = new THREE.Vector3(...P3(s, t, 0)), b = new THREE.Vector3(...P3(s + 3, t, 0)); p.rotation.y = -Math.atan2(b.z - a.z, b.x - a.x); } }
  { const sg = put(new THREE.PlaneGeometry(4.2, .8), new THREE.MeshBasicMaterial({ map: labelTex('PIER ENTRANCE · PEDESTRIANS ONLY', '#ffffff', '#1f3b57', 1024, 195, 70), side: THREE.DoubleSide }), 362, 9.1, pierDeckH(362) + 3.4); const a = new THREE.Vector3(...P3(362, 6, 0)), b = new THREE.Vector3(...P3(362, 12, 0)); sg.rotation.y = -Math.atan2(b.z - a.z, b.x - a.x); }
  // the temporary vehicle ramp and the paved beach lot
  { const [r0, r1, t0, t1] = BRIDGEWORK.ramp, n = 20; for (let k = 0; k < n; k++){ const f0 = k/n, f1 = (k + 1)/n, tA = lerp(t1, t0, f0), tB = lerp(t1, t0, f1), sm = (r0 + r1)/2, hA = rampH(sm, tA), hB = rampH(sm, tB), A = new THREE.Vector3(...P3(sm, tA, hA)), B = new THREE.Vector3(...P3(sm, tB, hB)), sl = new THREE.Mesh(new THREE.BoxGeometry(r1 - r0, .3, A.distanceTo(B) + .05), std(0x6f6c67, .9));
      sl.position.copy(A).add(B).multiplyScalar(.5).add(new THREE.Vector3(0, -.15, 0)); sl.lookAt(B.clone().add(new THREE.Vector3(0, -.15, 0))); grp.add(sl); for (const s of [r0 - .1, r1 + .1]){ const jb = put(new THREE.BoxGeometry(.4, .8, A.distanceTo(B)), std(0xd9d4c8, .8), s, (tA + tB)/2, (hA + hB)/2 + .3); jb.lookAt(new THREE.Vector3(...P3(s, tB, hB + .3))); } } }   // (with concrete barriers each side)
  { const [l0, l1, m0, m1] = BEACHLOT, pv = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), Object.assign(std(0x4a4a4c, .95), { polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 })); pv.rotation.x = -Math.PI/2; const [x0, z0] = landXY(l0, m0), [x1, z1] = landXY(l1, m1); pv.scale.set(Math.abs(x1 - x0)*U, Math.abs(z1 - z0)*U, 1); pv.position.set((x0 + x1)/2*U, H((l0 + l1)/2, (m0 + m1)/2) + .06, (z0 + z1)/2*U); grp.add(pv);
    const lines = []; for (let s = l0 + 2; s < l1 - 2; s += 2.7) for (const [mA, mB] of [[m0 + 6, m0 + 11.5], [m1 - 11.5, m1 - 6]]){ const q = new THREE.BoxGeometry(.12, .02, mB - mA); const [x, y] = [...P3(s, (mA + mB)/2, H(s, (mA + mB)/2) + .08)].slice(0, 2); q.translate(...P3(s, (mA + mB)/2, H(s, (mA + mB)/2) + .08)); lines.push(q); } grp.add(new THREE.Mesh(mergeGeometries(lines), new THREE.MeshBasicMaterial({ color: 0xf4f4f0 }))); }
  { const sg = put(new THREE.PlaneGeometry(3.6, .9), new THREE.MeshBasicMaterial({ map: labelTex('🅿️ PIER DECK PARKING ↑', '#0d47a1', '#ffffff', 1024, 256, 120), side: THREE.DoubleSide }), 223.5, 126, H(223.5, 126) + 2.6); const a = new THREE.Vector3(...P3(223.5, 125, 0)), b = new THREE.Vector3(...P3(224.5, 125, 0)); sg.rotation.y = -Math.atan2(b.z - a.z, b.x - a.x); put(new THREE.CylinderGeometry(.06, .06, 2.6, 6), std(0x9e9e9e, .5), 223.5, 126, H(223.5, 126) + 1.3); }
  g.add(grp); }

export function buildAqua(g, P3){ const A = AQUA, grp = new THREE.Group(), base = A.base = landH((A.s0 + A.s1)/2, (A.t0 + A.t1)/2), H = 3.9, M = {}, mat = (hex, r = .8, m = 0) => M[hex + ':' + r + ':' + m] || (M[hex + ':' + r + ':' + m] = std(hex, r, m));
  const bx = (a0, a1, c0, c1, y0, y1, m) => { const me = new THREE.Mesh(new THREE.BoxGeometry(a1 - a0, y1 - y0, c1 - c0), m); me.position.set(...P3((a0 + a1)/2, (c0 + c1)/2, base + (y0 + y1)/2)); grp.add(me); return me; };
  const mural = canvasTex(512, 128, x => { const gr = x.createLinearGradient(0, 0, 0, 128); gr.addColorStop(0, '#5ec8e5'); gr.addColorStop(1, '#0d4f8b'); x.fillStyle = gr; x.fillRect(0, 0, 512, 128); x.fillStyle = 'rgba(255,255,255,.5)'; for (let i = 0; i < 512; i += 40){ x.beginPath(); x.arc(i + 20, 18, 16, Math.PI, 0); x.fill(); }
    const F = ['#ff8a2a', '#ffd23f', '#f2f2f2', '#ff5d8f']; for (let k = 0; k < 14; k++){ const fx = (k*71) % 500, fy = 40 + (k*37) % 76; x.fillStyle = F[k % 4]; x.beginPath(); x.ellipse(fx, fy, 14, 7, 0, 0, TAU); x.fill(); x.beginPath(); x.moveTo(fx - 12, fy); x.lineTo(fx - 22, fy - 7); x.lineTo(fx - 22, fy + 7); x.fill(); }
    x.fillStyle = '#2e7d32'; for (let i = 6; i < 512; i += 55){ x.fillRect(i, 70, 5, 58); } }, true); mural.repeat.set(3, 1);
  const wallOut = new THREE.MeshStandardMaterial({ map: mural, roughness: .8 }), wallIn = mat(0x0f3b5c, .9);
  const wall = (a0, a1, c0, c1) => { bx(a0, a1, c0, c1, 0, H, wallOut); };
  wall(A.s0, A.s1, A.t0 - .3, A.t0); wall(A.s0, A.s1, A.t1, A.t1 + .3); wall(A.s0 - .3, A.s0, A.t0, A.t1); wall(A.s1, A.s1 + .3, A.t0, A.door - 1.6); wall(A.s1, A.s1 + .3, A.door + 1.6, A.t1); bx(A.s1, A.s1 + .3, A.door - 1.6, A.door + 1.6, 2.6, H, wallOut);
  for (const [a0, a1, c0, c1] of [[A.s0, A.s1, A.t0, A.t0 + .02], [A.s0, A.s1, A.t1 - .02, A.t1], [A.s0, A.s0 + .02, A.t0, A.t1]]) bx(a0, a1, c0, c1, 0, H, wallIn);
  const ft = Math.max(...[[A.s0, A.t0], [A.s1, A.t0], [A.s0, A.t1], [A.s1, A.t1]].map(([a, c]) => landH(a, c))) - base + .03; A.floor = base + ft;
  bx(A.s0, A.s1, A.t0, A.t1, -.4, ft, mat(0x3a4650, .6)); bx(A.s0 - .3, A.s1 + .3, A.t0 - .3, A.t1 + .3, H, H + .15, mat(0x22303a, .9)); LAND_BOXES.push([A.s0, A.t0, A.s1, A.t1, base + ft]);   // a flat floor over the sand, and the ceiling
  LAND_BOXES.push([A.s0 - .3, A.t0 - .3, A.s1 + .3, A.t0, base + H], [A.s0 - .3, A.t1, A.s1 + .3, A.t1 + .3, base + H], [A.s0 - .3, A.t0, A.s0, A.t1, base + H], [A.s1, A.t0, A.s1 + .3, A.door - 1.6, base + H], [A.s1, A.door + 1.6, A.s1 + .3, A.t1, base + H]);
  { const sg = new THREE.Mesh(new THREE.PlaneGeometry(6, .9), new THREE.MeshBasicMaterial({ map: canvasTex(1024, 154, x => { x.fillStyle = '#0d4f8b'; x.fillRect(0, 0, 1024, 154); x.fillStyle = '#fff'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = "bold 62px 'Helvetica Neue', Arial, sans-serif"; x.fillText('HEAL THE BAY AQUARIUM', 512, 62); x.font = "34px 'Helvetica Neue', Arial, sans-serif"; x.fillText('Santa Monica Bay\'s own sea life', 512, 120); }, false) })); sg.position.set(...P3(A.s1 + .32, A.door, base + 3.2)); sg.rotation.y = Math.PI/2; grp.add(sg); }
  const glass = new THREE.MeshStandardMaterial({ color: 0x4fb3d9, roughness: .05, metalness: .1, transparent: true, opacity: .55 }), rock = mat(0x6d6a63, .95), kelp = mat(0x6b7d2a, .9), FISH = [0xff8a2a, 0xc9a27e, 0x8e8e8e, 0x6a3f2a, 0xb04a2a, 0xe9e2d2, 0xd9d0ff];
  AQUA_TANKS.forEach(([w, at, name], i) => { const L = w === 'w' ? 6 : 6.5, d = 1.1, y0 = .7, y1 = 2.5;   // a tank set into the wall
    const [a0, a1, c0, c1] = w === 'n' ? [at - L/2, at + L/2, A.t0, A.t0 + d] : w === 's' ? [at - L/2, at + L/2, A.t1 - d, A.t1] : [A.s0, A.s0 + d, at - L/2, at + L/2];
    bx(a0, a1, c0, c1, 0, y0, mat(0x1c2a33, .7)); bx(a0, a1, c0, c1, y1, y1 + .3, mat(0x1c2a33, .7)); bx(a0, a1, c0, c1, y0, y1, glass);
    for (let k = 0; k < 4; k++){ const u = k/3.2 + .08; const rs = w === 'w' ? a0 + d/2 : a0 + (a1 - a0)*u, rt = w === 'w' ? c0 + (c1 - c0)*u : (c0 + c1)/2; const r = new THREE.Mesh(new THREE.DodecahedronGeometry(.35 + (k % 2)*.15, 0), rock); r.position.set(...P3(rs, rt, base + y0 + .25)); grp.add(r);
      bx(rs + .3, rs + .38, rt - .04, rt + .04, y0, y1 - .2, kelp); }
    for (let k = 0; k < 3; k++){ const u = .2 + k*.28, fs = w === 'w' ? a0 + d/2 : a0 + (a1 - a0)*u, ft = w === 'w' ? c0 + (c1 - c0)*u : (c0 + c1)/2, f = new THREE.Mesh(new THREE.SphereGeometry(.22, 8, 6), mat(FISH[(i + k) % FISH.length], .5)); f.scale.set(w === 'w' ? .6 : 1.8, .7, w === 'w' ? 1.8 : .6); f.position.set(...P3(fs, ft, base + 1.3 + k*.3)); grp.add(f); }
    const lab = new THREE.Mesh(new THREE.PlaneGeometry(1.8, .3), new THREE.MeshBasicMaterial({ map: canvasTex(512, 86, x => { x.fillStyle = '#0b2233'; x.fillRect(0, 0, 512, 86); x.fillStyle = '#fff'; x.font = "bold 40px 'Helvetica Neue', Arial, sans-serif"; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(name.replace(/^\S+\s/, ''), 256, 46); }, false) }));
    const ls = w === 'w' ? a1 + .02 : (a0 + a1)/2, lt = w === 'n' ? c1 + .02 : w === 's' ? c0 - .02 : (c0 + c1)/2; lab.position.set(...P3(ls, lt, base + .45)); lab.rotation.y = w === 'n' ? 0 : w === 's' ? Math.PI : Math.PI/2; grp.add(lab);
    LAND_BOXES.push([a0, c0, a1, c1, base + y1 + .3]); });
  { const sc = (A.s0 + A.s1)/2 - 2, tc = (A.t0 + A.t1)/2; bx(sc - 2.2, sc + 2.2, tc - 1.3, tc + 1.3, 0, .85, mat(0x2a3a44, .6)); bx(sc - 2, sc + 2, tc - 1.1, tc + 1.1, .85, .9, new THREE.MeshStandardMaterial({ color: 0x5fb6d6, roughness: .1, transparent: true, opacity: .75 }));   // the touch tank
    const STAR = [0xe8732a, 0x7a3f9a, 0xd94a2a, 0xe8a02a]; for (let k = 0; k < 6; k++){ const ss = sc - 1.6 + (k % 3)*1.4, st = tc - .5 + Math.floor(k/3)*1, star = new THREE.Group(); for (let a = 0; a < 5; a++){ const arm = new THREE.Mesh(new THREE.BoxGeometry(.32, .04, .09), mat(STAR[k % 4], .8)); arm.position.set(Math.cos(a/5*TAU)*.15, 0, Math.sin(a/5*TAU)*.15); arm.rotation.y = -a/5*TAU; star.add(arm); } star.position.set(...P3(ss, st, base + .8)); grp.add(star); }
    for (let k = 0; k < 4; k++){ const u = new THREE.Mesh(new THREE.IcosahedronGeometry(.12, 0), mat(0x5b2a6e, .7)); u.position.set(...P3(sc - 1.2 + k*.8, tc + (k % 2 ? .6 : -.7), base + .82)); grp.add(u); }
    LAND_BOXES.push([sc - 2.2, tc - 1.3, sc + 2.2, tc + 1.3, base + .9]); }
  const door = new THREE.Group(); { const dm = mat(0x1a3a5a, .5, .2); const d1 = new THREE.Mesh(new THREE.BoxGeometry(.1, 2.6, 3.2), dm); d1.position.set(0, 1.3, 0); door.add(d1); const cs = new THREE.Mesh(new THREE.PlaneGeometry(2, .5), new THREE.MeshBasicMaterial({ map: canvasTex(512, 128, x => { x.fillStyle = '#fff'; x.fillRect(0, 0, 512, 128); x.fillStyle = '#b3141f'; x.font = "bold 56px 'Helvetica Neue', Arial, sans-serif"; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('CLOSED', 256, 50); x.fillStyle = '#333'; x.font = "24px sans-serif"; x.fillText('Open Wed-Sun, 12-4', 256, 102); }, false) })); cs.position.set(.07, 1.6, 0); cs.rotation.y = Math.PI/2; door.add(cs); }
  door.position.set(...P3(A.s1 + .15, A.door, base)); g.add(door);
  g.add(grp); mergeStatic(grp);
  const upd = () => { const o = aquaOpenNow(); A.open = o; door.visible = !o; if (!o && !A.doorBox){ A.doorBox = [A.s1, A.door - 1.6, A.s1 + .3, A.door + 1.6, base + H]; LAND_BOXES.push(A.doorBox); } if (o && A.doorBox){ LAND_BOXES.splice(LAND_BOXES.indexOf(A.doorBox), 1); A.doorBox = null; } }; upd(); setInterval(upd, 60000); }

export function buildOMB(g, P3){ const grp = new THREE.Group(), steel = std(0x5f6a72, .4, .6), blue = std(0x2f6fb3, .5, .3), wood = std(0x8a6a48, .85), rope = std(0xc9b48a, .9), stone = std(0xbdb6a8, .8), dark = std(0x2b2b2b, .6);
  const put = (E, d) => { d.position.set(...P3(E.s, E.t, landH(E.s, E.t))); grp.add(d); };
  const add = (d, geo, m, x, y, z, rx = 0, rz = 0) => { const me = new THREE.Mesh(geo, m); me.position.set(x, y, z); me.rotation.set(rx, 0, rz); d.add(me); return me; };
  for (const E of OMB){ const d = new THREE.Group();
    if (E.k === 'rings' || E.k === 'swing' || E.k === 'rope'){ const H = E.k === 'swing' ? 3 : 5.2, W = E.k === 'swing' ? 3.6 : 2.4; for (const z of [-W/2, W/2]) for (const x of [-.9, .9]) add(d, new THREE.CylinderGeometry(.08, .09, H + .3, 6), E.k === 'swing' ? blue : steel, x*.5, H/2, z, 0, x > 0 ? -.18 : .18);
      add(d, new THREE.CylinderGeometry(.06, .06, W, 6), E.k === 'swing' ? blue : steel, 0, H, 0, Math.PI/2);
      if (E.k === 'rings') for (const z of [-.3, .3]){ add(d, new THREE.CylinderGeometry(.012, .012, 2.6, 4), dark, 0, H - 1.3, z); add(d, new THREE.TorusGeometry(.11, .025, 6, 14), wood, 0, H - 2.7, z); }
      if (E.k === 'rope') for (const z of [-.6, .6]) add(d, new THREE.CylinderGeometry(.03, .03, H - .2, 6), rope, 0, H/2 + .1, z);
      if (E.k === 'swing'){ const y0 = landH(E.s, E.t), [cx, , cz] = P3(E.s, E.t, y0), [ax, ay] = landXY(E.s, E.t), [bx2, by2] = landXY(E.s - 1, E.t), sang = Math.atan2(by2 - ay, bx2 - ax);
        for (const z of [-.9, .9]){ const pv = new THREE.Group(); pv.position.set(cx, y0 + H, cz + z);
          for (const dz of [-.22, .22]){ const ch = new THREE.Mesh(new THREE.CylinderGeometry(.01, .01, 2.4, 4), dark); ch.position.set(0, -1.2, dz); pv.add(ch); }
          const seat = new THREE.Mesh(new THREE.BoxGeometry(.25, .04, .55), dark); seat.position.set(0, -2.42, 0); pv.add(seat); g.add(pv);
          SWINGS.push({ s: E.s, t: E.t + z, x: cx, z: cz + z, topY: y0 + H, base: y0, L: 2.42, ang: sang, pivot: pv }); } } }
    if (E.k === 'pbars'){ for (const z of [-.25, .25]){ add(d, new THREE.CylinderGeometry(.03, .03, 3, 6), wood, 0, 1.6, z, 0, Math.PI/2); for (const x of [-1.2, 1.2]) add(d, new THREE.CylinderGeometry(.04, .04, 1.6, 6), steel, x, .8, z); } }
    if (E.k === 'hbar'){ add(d, new THREE.CylinderGeometry(.02, .02, 2.4, 6), steel, 0, 2.6, 0, Math.PI/2); for (const z of [-1.2, 1.2]) add(d, new THREE.CylinderGeometry(.05, .05, 2.7, 6), steel, 0, 1.35, z); }
    if (E.k === 'beam'){ add(d, new THREE.BoxGeometry(5, .12, .12), wood, 0, 1.1, 0); for (const x of [-2, 2]) add(d, new THREE.CylinderGeometry(.05, .07, 1.1, 6), steel, x, .55, 0); }
    put(E, d); }
  addMonkeyBars(grp, P3, { s0: 214, t0: 214, ds: 0, dt: -1, n: 9, h: 2.48, col: 0x2f6fb3, rungCol: 0xffd200, name: 'Muscle Beach monkey bars' });
  for (let i = 0; i < 2; i++) for (let j = 0; j < 3; j++){ const d = new THREE.Group(), s = CHESS.s0 + 1.4 + i*3, t = CHESS.t0 + 1 + j*2;   // the stone chess tables, a board on each, and two stools
    add(d, new THREE.CylinderGeometry(.15, .2, .7, 8), stone, 0, .35, 0); add(d, new THREE.BoxGeometry(.8, .08, .8), stone, 0, .74, 0);
    add(d, new THREE.BoxGeometry(.5, .01, .5), new THREE.MeshStandardMaterial({ roughness: .5, map: canvasTex(64, 64, x => { for (let a = 0; a < 8; a++) for (let b2 = 0; b2 < 8; b2++){ x.fillStyle = (a + b2) % 2 ? '#2a2a2a' : '#e8e0cc'; x.fillRect(a*8, b2*8, 8, 8); } }, false) }), 0, .785, 0);
    for (const z of [-.7, .7]) add(d, new THREE.CylinderGeometry(.18, .18, .45, 8), stone, 0, .22, z);
    put({ s, t }, d); }
  g.add(grp); mergeStatic(grp); }

export function buildOceanHotels(g, P3){ const grp = new THREE.Group(), M = {}, mat = (hex, r = .8, m = 0) => M[hex + ':' + r + ':' + m] || (M[hex + ':' + r + ':' + m] = std(hex, r, m));
  const bx = (s0, s1, t0, t1, y0, y1, hex, base, m) => { const me = new THREE.Mesh(new THREE.BoxGeometry(Math.abs(s1 - s0), y1 - y0, Math.abs(t1 - t0)), m || mat(hex)); me.position.set(...P3((s0 + s1)/2, (t0 + t1)/2, base + (y0 + y1)/2)); grp.add(me); return me; };
  const txt = (text, w, h, fg, font, bg) => new THREE.MeshBasicMaterial({ transparent: !bg, map: canvasTex(1024, Math.round(1024*h/w), x => { const H = Math.round(1024*h/w); if (bg){ x.fillStyle = bg; x.fillRect(0, 0, 1024, H); } x.font = font; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = fg; x.fillText(text, 512, H/2 + 4); }, false) });
  const plane = (w, h, m, s, t, y, ry) => { const me = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m); me.position.set(...P3(s, t, y)); me.rotation.y = ry; grp.add(me); return me; };
  const H = n => OCEAN_HOTELS.find(h => h.name === n), FACE = -Math.PI/2;   // (a plane facing Ocean Ave, toward smaller s)
  { const [s0, t0, s1, t1] = H('georgian').box, base = landH(s0 - 1, (t0 + t1)/2), tc = (t0 + t1)/2, Wf = 0xf6f6f2, GL = 0x24323c, GOLD = 0xe2b93b, TC = 0x8a4b2c, CR = 0xeadcc6;
    const win = (s, t, y, w = 1.3, h = 1.6, side = 0) => { if (side){ bx(s - .65, s + .65, Math.min(t, t + .08*side), Math.max(t, t + .08*side), y - .08, y + h + .08, Wf, base); bx(s - .55, s + .55, Math.min(t + .02*side, t + .1*side), Math.max(t + .02*side, t + .1*side), y, y + h, GL, base); } else { bx(s - .08, s, t - w/2 - .08, t + w/2 + .08, y - .08, y + h + .08, Wf, base); bx(s - .1, s - .02, t - w/2, t + w/2, y, y + h, GL, base); } };
    const rows = [5.4]; for (let y = 9.2; y < 30; y += 3.2) rows.push(y);
    for (const y of rows){ for (const d of [-7.6, -5.2, -2.6, 2.6, 5.2, 7.6]) win(s0, tc + d, y);   // the front: three windows each side of the middle strip
      bx(s0 - .14, s0, tc - .95, tc + .95, y - .2, y + 1.9, CR, base); bx(s0 - .2, s0 - .1, tc - .7, tc + .7, y, y + 1.6, TC, base);   // the terracotta grille in its cream frame
      for (let s = s0 + 3; s < s1 - 2; s += 3.3){ win(s, t0, y, 1.3, 1.6, -1); win(s, t1, y, 1.3, 1.6, 1); } }
    bx(s0 - .3, s1 + .3, t0 - .3, t1 + .3, 8.1, 8.55, GOLD, base);   // the gold band over the second floor
    for (const [a, b2, c, d] of [[s0 - .25, s1 + .25, t0 - .25, t0 + .3], [s0 - .25, s1 + .25, t1 - .3, t1 + .25], [s0 - .25, s0 + .3, t0, t1], [s1 - .3, s1 + .25, t0, t1]]) bx(a, b2, c, d, 30.9, 33.1, GOLD, base); bx(s0 - .3, s0 + 5, tc - 3.2, tc + 3.2, 32.9, 34.6, GOLD, base); bx(s0 - .3, s0 + 3, tc - 1.4, tc + 1.4, 34.6, 35.6, GOLD, base);   // the gold crown, stepped up in the middle
    for (const d of [-4.4, -1.6, 1.6, 4.4]) bx(s0 - .3, s0, tc + d - .4, tc + d + .4, 27.5, 33.6, 0x87cfd6, base);   // (the paler fluted strips up into the crown)
    { const fp = new THREE.Mesh(new THREE.CylinderGeometry(.04, .05, 6, 6), mat(0xdddddd, .4, .6)); fp.position.set(...P3(s0 + 1.5, tc, base + 38.6)); grp.add(fp); const fl = new THREE.Mesh(new THREE.PlaneGeometry(1.6, .9), std(0xb22234, .7)); fl.material.side = THREE.DoubleSide; fl.position.set(...P3(s0 + 1.5, tc + .8, base + 41)); grp.add(fl); }
    plane(9.5, .75, txt('THE GEORGIAN HOTEL', 9.5, .75, '#9a6a3a', "bold 74px Georgia, 'Times New Roman', serif"), s0 - .12, tc, base + 7.5, FACE);
    const neon = plane(10, 3.4, txt('', 10, 3.4, '#fff'), s0 + 14, tc, base + 34.8, FACE); neon.material = new THREE.MeshBasicMaterial({ transparent: true, side: THREE.DoubleSide, map: canvasTex(1024, 348, x => { x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineWidth = 10; x.strokeStyle = '#fff'; x.fillStyle = '#e0283a'; x.font = "bold 120px Georgia, serif"; x.strokeText('THE', 512, 80); x.fillText('THE', 512, 80); x.font = "bold 150px Georgia, serif"; x.strokeText('GEORGIAN', 512, 250); x.fillText('GEORGIAN', 512, 250); }, false) });   // the red neon sign on the roof
    for (const d of [-4.2, 0, 4.2]) bx(s0 + 13.9, s0 + 14.1, tc + d - .05, tc + d + .05, 32.7, 36.6, 0x666a6e, base);
    const stripe = canvasTex(64, 64, x => { for (let k = 0; k < 4; k++){ x.fillStyle = k % 2 ? '#f4f2ea' : '#1f2a44'; x.fillRect(k*16, 0, 16, 64); } }), aw = new THREE.MeshStandardMaterial({ map: stripe, roughness: .8, side: THREE.DoubleSide }); stripe.wrapS = stripe.wrapT = THREE.RepeatWrapping; stripe.repeat.set(9, 1);
    { const ge = new THREE.PlaneGeometry(t1 - t0, 3.2), me = new THREE.Mesh(ge, aw); me.position.set(...P3(s0 - 1.45, tc, base + 3.7)); me.rotation.set(0, FACE, 0); me.rotateX(-1.05); grp.add(me); }   // the striped awnings over the veranda
    for (const d of [-6, -2, 2, 6]){ const u = new THREE.Mesh(new THREE.ConeGeometry(1.4, .6, 10), mat(0xf2c230, .7)); u.position.set(...P3(s0 - 4.8, tc + d, base + 2.5)); grp.add(u); bx(s0 - 4.83, s0 - 4.77, tc + d - .03, tc + d + .03, 0, 2.3, 0xeeeeee, base); }   // yellow umbrellas out on the terrace
    bx(s0 - 6.5, s0 - 6.3, t0 + .5, t1 - .5, 0, .9, 0x3e8f8f, base); }
  { const h = H('shangrila'), [s0, t0, s1, t1] = h.box, r = h.round[2], base = landH(s0 - 1, t0 + 8), W = 0xf3f3ef, G = 0xc9c9c3, GL = 0x2c3c48, F = 3.25, top = 26.3 - 3.4, cs = s0 + r, ct = t0 + r;
    for (let y = 4.2; y < top - 1; y += F){
      for (let t = ct + 6; t < t1 - 1.5; t += 2.9) bx(s0 - .1, s0 - .02, t, t + 2, y, y + 1.6, GL, base);   // windows along Ocean Ave
      for (let s = cs + 1; s < s1 - 1.5; s += 2.9) bx(s, s + 2, t0 - .1, t0 - .02, y, y + 1.6, GL, base);   // and along Arizona
      const c = new THREE.Mesh(new THREE.CylinderGeometry(r + .06, r + .06, 1.6, 20, 1, true, Math.PI, Math.PI/2), mat(GL, .3, .3)); c.position.set(...P3(cs, ct, base + y + .8)); grp.add(c);   // the window band round the corner
      for (const dy of [-.45, -.75]){ bx(s0 - .06, s0, ct, t1, y + dy, y + dy + .08, G, base); bx(cs, s1, t0 - .06, t0, y + dy, y + dy + .08, G, base); } }   // speed lines
    bx(s0 - .3, s0 + .1, ct + 1.2, ct + 4.4, 4.2, top + 2.5, null, base, mat(0x223240, .25, .4)); for (let y = 4.6; y < top + 2.5; y += .6) bx(s0 - .34, s0 - .28, ct + 1.2, ct + 4.4, y, y + .05, 0x9aa6ad, base);   // the tall dark glass strip
    bx(s0 - 2.2, s0, ct + .2, ct + 5.4, 3.1, 3.9, 0x151515, base); plane(4.8, .62, txt('SHANGRI-LA', 4.8, .62, '#f4f4f0', "bold 80px 'Futura', 'Century Gothic', 'Helvetica Neue', sans-serif", '#151515'), s0 - 2.22, ct + 2.8, base + 3.5, FACE);   // the black marquee over the door
    bx(s0 + 3, s1 - 3, t0 + 3, t1 - 3, top, top + 3.4, W, base); for (const y of [.5, 1]) { bx(s0 - .05, s0 + .05, ct, t1 - 1, top + y, top + y + .05, 0xffffff, base); bx(cs, s1 - 1, t0 - .05, t0 + .05, top + y, top + y + .05, 0xffffff, base); } }   // the top floor set back, behind white pipe rails
  { const [s0, t0, s1, t1] = H('pacific').box, base = landH(s0 - 1, (t0 + t1)/2), GL = 0x34495a, top = 56.7, n = 15, fh = (top - 5)/n, BL = 0x2f6fb3;   // Pacific Plaza
    for (let k = 0; k < n; k++){ const y = 4.6 + k*fh; for (let t = t0 + 12.5; t < t1 - 1.5; t += 2.6) bx(s0 - .12, s0 + .4, t, t + 1.7, y, y + 1.7, GL, base);   // windows across the front
      bx(s0 - 1.7, s0, t0 + .4, t0 + 11.4, y - .25, y - .05, 0xf6f6f2, base); for (const [a, c] of [[t0 + .4, t0 + .46], [t0 + 11.34, t0 + 11.4]]) bx(s0 - 1.7, s0, a, c, y - .05, y + 1, 0xf6f6f2, base); bx(s0 - 1.72, s0 - 1.66, t0 + .4, t0 + 11.4, y + .9, y + 1, 0xf6f6f2, base); bx(s0 + .05, s0 + .45, t0 + 1, t0 + 10.8, y + .1, y + 2.2, GL, base);   // the stack of balconies at the north end
      for (let s = s0 + 3; s < s1 - 2; s += 3.2){ bx(s, s + 1.8, t0 - .12, t0 + .4, y, y + 1.7, GL, base); bx(s, s + 1.8, t1 - .4, t1 + .12, y, y + 1.7, GL, base); } }
    bx(s0 - .6, s1 + .6, t0 - .6, t1 + .6, top - .2, top + .9, BL, base); bx(s0 - .2, s1 + .2, t0 - .2, t1 + .2, top - 1, top - .2, 0x3d7fc2, base); }   // the blue crown
  { const [s0, t0, s1, t1] = H('oceanview').box, base = landH(s0 - 1, (t0 + t1)/2), CR = 0xd9c49c, GL = 0x34495a, fs = 423.2;   // the Ocean View Hotel: balconies across the front, a green awning at the door
    for (let y = 4.4; y < 15; y += 3.1) for (let t = t0 + 4.5; t < t1 - 3; t += 4.3){ bx(fs - .1, fs + .3, t, t + 2.6, y, y + 2.1, GL, base); bx(fs - 1.3, fs, t - .4, t + 3, y - .2, y, CR, base); bx(fs - 1.32, fs - 1.26, t - .4, t + 3, y, y + 1, 0xf2f2ee, base); }
    bx(fs - 2.4, fs, t0 + 13, t0 + 19, 3, 3.3, 0x1f5a3a, base); const sg = new THREE.Mesh(new THREE.PlaneGeometry(5.8, .7), txt('Ocean View Hotel', 5.8, .7, '#f3efe2', "italic bold 80px Georgia, serif", '#1f5a3a')); sg.position.set(...P3(fs - 2.42, t0 + 16, base + 2.75)); sg.rotation.y = FACE; grp.add(sg); }
  g.add(grp); mergeStatic(grp); }

export function buildBeacon(g, P3){ const grp = new THREE.Group(), M = {}, mat = (hex, r = .85, m = 0) => M[hex + ':' + r + ':' + m] || (M[hex + ':' + r + ':' + m] = std(hex, r, m));
  const B = BEACON, fs = (fenceS((B.t0 + B.t1)/2) || 370), s0 = fs + .3, s1 = s0 + 5.6, y = Math.max(landH(s0 + .5, B.t0), landH(s0 + .5, B.t1), landH(s1, (B.t0 + B.t1)/2)) + .25;
  const box = (a0, a1, b0, b1, y0, y1, hex, m) => { const me = new THREE.Mesh(new THREE.BoxGeometry(a1 - a0, y1 - y0, b1 - b0), m || mat(hex)); me.position.set(...P3((a0 + a1)/2, (b0 + b1)/2, (y0 + y1)/2)); grp.add(me); return me; };
  const gm = new THREE.MeshStandardMaterial({ color: 0x9fc4cc, roughness: .1, metalness: .3, transparent: true, opacity: .55 }), glassM = () => gm;
  box(s0, s1, B.t0, B.t1, y - .25, y, 0x9a7a58);   // the deck boards (gray-brown, weathered). Not solid on purpose: its floor is up to 27 cm above the ground, too steep to walk onto, so you walk through it at ground level (try a gentle ramp)
  for (let t = B.t0 + .15; t < B.t1; t += .55) box(s0, s1, t, t + .03, y + .001, y + .006, 0x6f5840);
  box(s0 - .1, s1, B.t0 - .2, B.t0, y - 1.2, y, 0x9a7a58); box(s0 - .1, s1, B.t1, B.t1 + .2, y - 1.2, y, 0x9a7a58); box(s0 - .3, s0, B.t0 - .2, B.t1 + .2, y - 1.4, y, 0x8d8a83);   // (its edges, and the concrete footing along the bluff)
  const W = 0x7e6650, C = 0x9aa2a8;   // the railings: square wood posts and a wood cap rail, with steel cables between, on the bluff side and the two ends
  const rail = (a0, b0, a1, b1) => { const L = Math.hypot(a1 - a0, b1 - b0), n = Math.max(1, Math.round(L/1.8)); for (let k = 0; k <= n; k++){ const a = a0 + (a1 - a0)*k/n, b = b0 + (b1 - b0)*k/n; box(a - .07, a + .07, b - .07, b + .07, y, y + 1.1, W); }
    const cap = box(Math.min(a0, a1) - .08, Math.max(a0, a1) + .08, Math.min(b0, b1) - .08, Math.max(b0, b1) + .08, y + 1.05, y + 1.15, W); for (let h = .3; h < 1; h += .22) box(Math.min(a0, a1) - .01, Math.max(a0, a1) + .01, Math.min(b0, b1) - .01, Math.max(b0, b1) + .01, y + h, y + h + .015, C); };
  rail(s0, B.t0, s0, B.t1); rail(s0, B.t0, s1 - 1.5, B.t0); rail(s0, B.t1, s1 - 1.5, B.t1);
  const ms = s0 + 2, mt = B.mast[1], hull = new THREE.Mesh(new THREE.CylinderGeometry(1.6, 1.25, .9, 20, 1, false, 0, Math.PI*1.25), mat(0x7a5c40, .8)); hull.position.set(...P3(ms, mt, y + .45)); hull.rotation.y = 1.9; grp.add(hull);   // the curved wooden hull (a bench) round the mast's foot
  const seat = new THREE.Mesh(new THREE.CylinderGeometry(1.6, 1.6, .08, 20, 1, false, 0, Math.PI*1.25), mat(0x8a6a4a, .8)); seat.position.set(...P3(ms, mt, y + .92)); seat.rotation.y = 1.9; grp.add(seat);
  const mast = new THREE.Mesh(new THREE.CylinderGeometry(.06, .24, 21, 12), mat(0x4f8a72, .45, .5)); const [mx, , mz] = P3(ms - .9, mt, 0); mast.position.set(mx, y + 10.4, mz); mast.rotation.z = .05; grp.add(mast);   // (about 70 ft, green steel, leaning a little out over the sea)
  LAND_BOXES.push([ms - 1.7, mt - 1.7, ms + 1.7, mt + 1.7, y + .95]);
  // the PALISADES PARK sign: dark brown boards on two posts, white letters, the city's yellow circle
  { const sg = new THREE.Group(), wood = mat(0x5a3b24, .8); for (const x of [-1.05, 1.05]){ const p = new THREE.Mesh(new THREE.BoxGeometry(.12, 1.5, .1), mat(0x8c8e8f, .5, .4)); p.position.set(x, .75, 0); sg.add(p); }
    const bd = new THREE.Mesh(new THREE.BoxGeometry(2.9, .95, .1), wood); bd.position.y = 1.35; sg.add(bd);
    const face = new THREE.Mesh(new THREE.PlaneGeometry(2.8, .85), new THREE.MeshBasicMaterial({ map: canvasTex(512, 156, x => { x.fillStyle = '#5a3b24'; x.fillRect(0, 0, 512, 156); x.fillStyle = 'rgba(0,0,0,.18)'; for (let k = 1; k < 4; k++) x.fillRect(0, k*39, 512, 2); x.fillStyle = '#f4f1e8'; x.font = "bold 50px 'Helvetica Neue', Arial, sans-serif"; x.fillText('PALISADES PARK', 26, 70); x.font = "20px 'Helvetica Neue', Arial, sans-serif"; x.fillText('City of Santa Monica', 250, 128); x.fillStyle = '#e6b41e'; x.beginPath(); x.arc(462, 118, 26, 0, TAU); x.fill(); }, false) }));
    face.position.set(0, 1.35, .06); sg.add(face); const fb = face.clone(); fb.position.z = -.06; fb.rotation.y = Math.PI; sg.add(fb);
    const st = s1 + 3, tt = B.t1 + 4; sg.position.set(...P3(st, tt, landH(st, tt))); sg.rotation.y = Math.PI/2; grp.add(sg); }
  // Santa Monica Bay Towers' balconies: a white slab at every floor all round, with the railing's glass
  { const [a0, b0, a1, b1, h] = BAY_TOWERS, base = landH((a0 + a1)/2, (b0 + b1)/2) - .5;
    for (let fy = 5.5; fy < h - 1; fy += 3.3){ const yy = base + fy; box(a0 - 1.1, a0, b0 + 1, b1 - 1, yy, yy + .2, 0xf6f5f1); box(a1, a1 + 1.1, b0 + 1, b1 - 1, yy, yy + .2, 0xf6f5f1); box(a0 + 1, a1 - 1, b0 - 1.1, b0, yy, yy + .2, 0xf6f5f1); box(a0 + 1, a1 - 1, b1, b1 + 1.1, yy, yy + .2, 0xf6f5f1);
      box(a0 - 1.1, a0 - 1.05, b0 + 1, b1 - 1, yy + .2, yy + 1.1, 0, glassM()); box(a0 + 1, a1 - 1, b0 - 1.1, b0 - 1.05, yy + .2, yy + 1.1, 0, glassM()); box(a0 + 1, a1 - 1, b1 + 1.05, b1 + 1.1, yy + .2, yy + 1.1, 0, glassM()); } }
  g.add(grp); mergeStatic(grp); }

export function buildW100(g, P3){ const grp = new THREE.Group(), glass = std(0x1f3550, .2, .5), white = std(0xf4f4f1, .7);
  for (const W of W100){ const b = CITY.bldgs.find(b => Math.abs(b.box[0] - W.box[0]) < 1.5 && Math.abs(b.box[1] - W.box[1]) < 1.5); if (!b) continue;
    const [s0, t0, s1, t1] = W.box, sc = (s0 + s1)/2, tc = (t0 + t1)/2, H = b.top - b.base, base = b.base;
    const sh = new THREE.Shape(), q = (W.r ? roundRect(W.box, W.r + .06) : [[s1 + .06, t1 + .06], [s0 - .06, t1 + .06], [s0 - .06, t0 - .06], [s1 + .06, t0 - .06]]).map(([s, t]) => [s - sc, -(t - tc)]);
    q.forEach(([x, y], i) => i ? sh.lineTo(x, y) : sh.moveTo(x, y));
    for (let y = W.f0; y < H - W.top; y += W.fh){ const ge = new THREE.ExtrudeGeometry(sh, { depth: W.fh*.5, bevelEnabled: false }); ge.rotateX(-Math.PI/2); const me = new THREE.Mesh(ge, glass); me.position.set(...P3(sc, tc, base + y)); grp.add(me); }   // a glass ribbon at each floor
    if (W.lobby){ const lb = new THREE.Mesh(new THREE.BoxGeometry(s1 - s0 + .1, W.f0 - 2.6, t1 - t0 - 2), glass); lb.position.set(...P3(sc, tc, base + (W.f0 - 2.6)/2)); grp.add(lb);
      for (let t = t0 + 1; t < t1; t += 9.3) for (const s of [s0 - .4, s1 - .8]){ const pr = new THREE.Mesh(new THREE.BoxGeometry(1.2, H + .3, 1), white); pr.position.set(...P3(s + .6, t, base + (H + .3)/2)); grp.add(pr); } } }   // (the wing's white piers, full height)
  g.add(grp); mergeStatic(grp); }

export function buildSMB400(g, P3){ const grp = new THREE.Group(), M = {}, mat = (hex, r = .8, m = 0) => M[hex + ':' + r + ':' + m] || (M[hex + ':' + r + ':' + m] = std(hex, r, m));
  let G = 0;
  const bx = (s0, s1, t0, t1, y0, y1, hex, m) => { const me = new THREE.Mesh(new THREE.BoxGeometry(Math.abs(s1 - s0), y1 - y0, Math.abs(t1 - t0)), m || mat(hex)); me.position.set(...P3((s0 + s1)/2, (t0 + t1)/2, G + (y0 + y1)/2)); grp.add(me); return me; };
  const at = (geo, hex, s, t, y) => { const me = new THREE.Mesh(geo, mat(hex)); me.position.set(...P3(s, t, G + y)); grp.add(me); return me; };
  const sign = (s, t, y, w, h, text, bg, fg, size, ry) => { const sg = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: labelTex(text, bg, fg, 1024, Math.round(1024*h/w), size) })); sg.position.set(...P3(s, t, G + y)); sg.rotation.y = ry; grp.add(sg); return sg; };
  const tree = (s, t, hex, r = 2, ht = 4.4) => { at(new THREE.CylinderGeometry(.13, .2, ht, 6), 0x8f8574, s, t, ht/2); const c = at(new THREE.IcosahedronGeometry(r, 1), hex, s, t, ht + r*.5); c.scale.y = .7; };
  const GL = 0x2c3640, CR = 0xe9e1cc;
  // ---- 402 Santa Monica Blvd: SM Blvd face at t -401.8 (out toward smaller t), 4th St face at s 786.8 ----
  { const s0 = 786.8, s1 = 832.2, T = -401.8, t1 = -341.6, H = 11; G = landH(s0 + 8, T);
    const fM = (a, b, y0, y1, hex, dep = .12, out = 0) => bx(a, b, T - out - dep, T - out, y0, y1, hex);
    const f4 = (a, b, y0, y1, hex, dep = .12, out = 0) => bx(s0 - out - dep, s0 - out, a, b, y0, y1, hex);
    for (let y = 1.4; y < H; y += 1.5){ fM(s0, s1, y, y + .12, CR, .03, .01); f4(T, t1, y, y + .12, CR, .03, .01); }   // thin cream bands in the brick
    const pier = (s, t, face) => { for (let y = 0; y < H; y += .9) (face === 'M' ? fM(s, s + 1.4, y, y + .86, CR, .3) : f4(t, t + 1.4, y, y + .86, CR, .3)); };   // piers of big square cream stone tiles
    for (const s of [s1 - 1.4, s0 + 14, s0 + 28]) pier(s, 0, 'M'); for (const t of [t1 - 1.4, T + 22, T + 40]) pier(0, t, '4');
    for (let s = s0 + 7; s < s1 - 2; s += 3.5) if (Math.abs(s - s0 - 14.7) > 1.5 && Math.abs(s - s0 - 28.7) > 1.5) fM(s, s + 2.8, 6.2, 9.6, GL, .1);   // big windows upstairs, grey mullions
    for (let t = T + 7; t < t1 - 2; t += 3.5) if (Math.abs(t - T - 22.7) > 1.5 && Math.abs(t - T - 40.7) > 1.5) f4(t, t + 2.8, 6.2, 9.6, GL, .1);
    fM(s0, s1, 7.85, 7.95, 0x8d9296, .16); f4(T, t1, 7.85, 7.95, 0x8d9296, .16);
    // the corner: buff brick base, blue-grey glass above, the entry up a few steps under the steel and glass canopy
    bx(s0, s0 + 7, T, T + 7, 0, 5.4, 0xc9b48e); { const gm = std(0x7d93a6, .15, .3); bx(s0 - .1, s0 + 7, T - .1, T + 7, 5.4, H - .3, null, gm); }
    fM(s0 + 1.2, s0 + 6, .9, 4.6, 0x6a4a2c, .1); f4(T + 1.2, T + 6, .9, 4.6, 0x6a4a2c, .1); fM(s0 + 1.5, s0 + 5.7, 1.1, 4.4, GL, .12); f4(T + 1.5, T + 5.7, 1.1, 4.4, GL, .12);   // wood-framed glass
    for (let k = 0; k < 3; k++){ bx(s0 - 1.2 + k*.4, s0 + 7, T - 1.2 + k*.4, T, 0, .3 + k*.3, 0xbab6ae); }
    { const gm = std(0xb9c9d2, .1, .3); gm.transparent = true; gm.opacity = .5; bx(s0 - 2.8, s0 + 7, T - 2.8, T, 5.0, 5.1, null, gm); bx(s0 - 2.8, s0 + 7, T - 2.85, T - 2.75, 4.9, 5.2, 0x6d7276); bx(s0 - 2.85, s0 - 2.75, T - 2.8, T + 7, 4.9, 5.2, 0x6d7276);
      for (const [a, b] of [[s0 - 2.8, T + 3], [s0 + 3, T - 2.8]]){ const rd = bx(a - .02, a + .02, b - .02, b + .02, 5.1, 7.4, 0x6d7276); rd.rotation.set(a < s0 ? 0 : -.75, 0, a < s0 ? .75 : 0); } }
    fM(s0 + 7.5, s1 - 2, .3, 5.2, GL, .1); f4(T + 7.5, t1 - 2, .3, 5.2, GL, .1);   // the shop glass, empty since REI left
    sign(s0 + 20, T - .14, 2.6, 2.2, .6, 'FOR LEASE', '#ffffff', '#b71c1c', 160, Math.PI);
    for (let s = s0 + 10; s < s1; s += 9) tree(s, T - 3.4, s % 18 < 9 ? 0x4f7a3a : 0x6f8a3f); for (let s = s0 + 10; s < s1; s += 9) for (const [ds, dt] of [[-.8, .5], [.9, -.4], [.1, .9]]) at(new THREE.SphereGeometry(.45, 6, 4), 0xe58a6a, s + ds, T - 3.4 + dt, 6.55).scale.y = .5; }   // silk trees, a few pink-orange flowers
  // ---- 1341-1351 4th St: 4th St face at s 787.6 ----
  { const s0 = 787.6, s1 = 820.2, t0 = -487.8, t1 = -457.6, H = 13; G = landH(s0, (t0 + t1)/2);
    const f4 = (a, b, y0, y1, hex, dep = .12, out = 0) => bx(s0 - out - dep, s0 - out, a, b, y0, y1, hex);
    bx(s0 + 3, s1, t0, t1, H, H + 3.4, CR); f4(t0, t1, H - .3, H, CR, .3); for (let t = t0 + 1; t < t1; t += 3.2) bx(s0 + .4, s0 + .55, t, t + .15, H, H + 3.2, 0x2e5b3f); bx(s0 + .3, s0 + 3, t0 + .8, t1 - .8, H + 3.1, H + 3.25, 0x2e5b3f); for (let s = s0 + .5; s < s0 + 3; s += .5) bx(s, s + .1, t0 + .8, t1 - .8, H + 3.25, H + 3.35, 0x2e5b3f);   // the set-back cream top floor and the green steel pergola
    for (let t = t0 + 1.6; t < t1 - 1.5; t += 3.4){ for (const [y0, y1] of [[4.6, 7.6], [8.6, 11.8]]){ f4(t - .3, t + 1.9, y0 - .2, y1 + .2, CR, .2); f4(t, t + 1.6, y0, y1, 0x2f5e44, .26); f4(t + .12, t + 1.48, y0 + .1, y1 - .1, GL, .28); }
      at(new THREE.CircleGeometry(.8, 12, 0, Math.PI), 0x2f5e44, s0 - .27, t + .8, 11.8).rotation.y = -Math.PI/2;   // tall green French windows in cream reveals, arched up top
      f4(t - .2, t + 1.8, 4.55, 4.65, 0x161616, .7); f4(t - .2, t + 1.8, 5.5, 5.55, 0x161616, .7, .62); for (let u = t - .2; u <= t + 1.8; u += .14) f4(u, u + .02, 4.65, 5.5, 0x161616, .02, .66); }   // black iron balconies on the 2nd floor
    f4(t0, t1, .3, 3.6, GL, .1); f4(t0, t1, 3.6, 4.2, 0x5e6f7d, .2); sign(s0 - .22, t0 + 9, 3.9, 2.2, .5, 'Rapha', '#5e6f7d', '#ffffff', 220, -Math.PI/2);
    for (const t of [t0 + 6, t0 + 18]) tree(s0 - 4, t, 0x3f6e34, 2.4, 4.6); }
  g.add(grp); mergeStatic(grp); }

export function buildOcean1000(g, P3){ const grp = new THREE.Group(), M = {}, mat = (hex, r = .8, m = 0) => M[hex + ':' + r + ':' + m] || (M[hex + ':' + r + ':' + m] = std(hex, r, m));
  let G = 0;
  const bx = (s0, s1, t0, t1, y0, y1, hex, m) => { const me = new THREE.Mesh(new THREE.BoxGeometry(Math.abs(s1 - s0), y1 - y0, Math.abs(t1 - t0)), m || mat(hex)); me.position.set(...P3((s0 + s1)/2, (t0 + t1)/2, G + (y0 + y1)/2)); grp.add(me); return me; };
  const at = (geo, hex, s, t, y) => { const me = new THREE.Mesh(geo, mat(hex)); me.position.set(...P3(s, t, G + y)); grp.add(me); return me; };
  const palmAt = (s, t, h) => { const p = palm(h); p.position.set(...P3(s, t, landH(s, t))); grp.add(p); };
  const GL = 0x263038, BK = 0x1b1b1b;
  const face = S => (a, b, y0, y1, hex, dep = .12, out = 0) => bx(S - out - dep, S - out, a, b, y0, y1, hex);   // a slab on an Ocean Ave face (out toward smaller s)
  const railS = (S, a, b, y, hex = BK) => { bx(S - .03, S + .03, a, b, y + 1, y + 1.06, hex); for (let t = a; t <= b + .01; t += .15) bx(S - .015, S + .015, t - .015, t + .015, y, y + 1, hex); };
  // ---- 1033 Ocean ----
  { const S = 426.8, t0 = -1150.4, t1 = -1122.8, H = 15.8, DB = 0x8e3f2c; G = landH(S, (t0 + t1)/2); const f = face(S);
    for (let y = 1.4; y < H - 1; y += 2.9) f(t0, t1, y - .25, y, DB, .14);   // darker brick bands at each floor
    for (const c of [t0 + 6, (t0 + t1)/2, t1 - 6]){ bx(S - 1, S, c - 2.2, c + 2.2, 1.4, H - 1.2, 0xb4553a); for (let y = 1.6; y < H - 2; y += 2.9){ bx(S - 1.06, S - 1, c - 1.6, c + 1.6, y + .2, y + 2.4, GL); bx(S - 1.08, S - 1, c - 1.7, c + 1.7, y + 1.25, y + 1.33, 0x6d5a44); for (const d of [-2.2, 2.2]){ const sd = bx(S - 1, S - .1, c + d - .05, c + d + .05, y + .2, y + 2.4, GL); sd.rotation.y = d < 0 ? .5 : -.5; } } }   // stacked angled bay windows
    for (const t of [t0 + .2, t1 - .2]) for (let y = 4.3; y < H - 2; y += 2.9){ at(new THREE.CylinderGeometry(1.3, 1.3, .2, 14, 1, false, Math.PI, Math.PI), 0xa84e36, S, t, y); for (let k = 0; k <= 8; k++){ const a = Math.PI + k/8*Math.PI; at(new THREE.CylinderGeometry(.02, .02, 1, 4), 0x6f6a62, S + Math.sin(a)*1.25, t + Math.cos(a)*1.25, y + .6); } }   // curved corner balconies and their rails
    for (const [a, b] of [[t0 + 1, t0 + 12], [t0 + 15, t1 - 1]]){ bx(S - 3, S - 1.2, a, b, 0, .8, 0xa84e36); for (let t = a + .6; t < b; t += 1.1) at(new THREE.IcosahedronGeometry(.4, 0), Math.abs(t) % 2.2 < 1.1 ? 0xd8507a : 0x4f7f3a, S - 2.1, t, 1.05); }   // raised brick planters
    f(t0 + 12, t0 + 15, 0, 2.2, 0x1e2022, .1); palmAt(S - 4.5, t1 - 3, 9); }
  // ---- Ten25 (1025 Ocean) ----
  { const S = 423.6, t0 = -1181.0, t1 = -1153.2, H = 13.4; G = landH(S, (t0 + t1)/2); const f = face(S);
    f(t0 + 1, t1 - 1, 0, 3.4, 0x35393c, .1, -2.2); for (const t of [t0 + 1, t0 + 8, t0 + 15, t0 + 22, t1 - 1.4]) bx(S - .4, S, t, t + .4, 0, 3.4, 0xf4f3ef);   // the ground floor pulled back on pillars
    bx(S - .3, S, t0 + 15.5, t0 + 18.5, .2, 3.2, 0x2ec4c0); f(t0 + 19, t0 + 21.6, .2, 3, 0xbfd6dc, .06, .02);   // the turquoise panel and the glass lobby
    for (let y = 3.8; y < H - 2; y += 3.1){ for (const [a, b] of [[t0 + 2, t0 + 12], [t0 + 14, t1 - 2]]){ f(a, b, y, y + 2.6, 0x31373b, .1, -1.6); railS(S - .05, a, b, y); f(a, b, y - .15, y, 0xf4f3ef, .2); } }   // deep recessed balconies with black rails
    for (let y = 3.8; y < H - 2; y += 3.1) for (let s = S + 2; s < S + 40; s += 4) bx(s, s + .6, t1, t1 + .08, y, y + 2.6, BK);   // (the narrow black-framed window strips down the side)
    f(t0, t1, H - .3, H, 0x2a2a2a, .15); { const u = at(new THREE.ConeGeometry(2.2, .8, 8), 0x2f6fc4, S + 12, t0 + 10, H + 2.4); u.rotation.y = Math.PI/8; at(new THREE.CylinderGeometry(.05, .05, 2.4, 6), 0xdddddd, S + 12, t0 + 10, H + 1.1); }
    for (const t of [t0 + 3, t0 + 11, t1 - 4]) palmAt(S - 3, t, 6); for (const t of [t0 + 6, t0 + 13]) at(new THREE.ConeGeometry(.5, .8, 6), 0x7a9a6a, S - 2, t, .4); }
  // ---- Boca Monica (1007 Ocean) ----
  { const S = 429.2, t0 = -1237.4, t1 = -1209.8, H = 18.4, GR = 0x9d9890; G = landH(S, (t0 + t1)/2); const f = face(S);
    f(t0 + .5, t1 - .5, 0, 3.2, 0x2e3236, .1, -1.6); for (let t = t0 + 1; t < t1; t += 5.4) bx(S - .5, S + .1, t, t + .5, 0, 3.2, GR);   // the ground floor set back behind square columns
    for (let y = 3.4; y < H - 1; y += 3){ f(t0, t1, y + .25, y + 2.75, GL, .1, -.4); bx(S - 1.4, S, t0 - 1.2, t1, y, y + .25, 0xc9c6c0); bx(S - 1.4, S + 30, t0 - 1.4, t0 - 1.2, y, y + .25, 0xc9c6c0); railS(S - 1.35, t0 - 1.2, t1, y + .25); bx(S - 1.4, S + 30, t0 - 1.23, t0 - 1.17, y + 1.25, y + 1.31, BK); }   // glass on every floor behind wraparound balconies
    bx(S - 1.6, S + 29, t0 - 1.6, t1 + .4, H - .4, H + .5, 0xd5d3ce);   // the wide light-grey brim
    for (const t of [t0 - 4, t1 - 6, t1 + 2]) palmAt(S - 4.5, t, 15); }
  // ---- 951 Ocean ----
  { const S = 428.2, t0 = -1337.2, t1 = -1273.4, H = 13.6, CR = 0xf1ece0; G = landH(S, (t0 + t1)/2); const f = face(S);
    for (const c of [t0 + 6, t0 + 19, t1 - 19, t1 - 6]){ bx(S - 1.6, S, c - 3.2, c + 3.2, 0, H - .6, CR); for (let y = 1.2; y < H - 2; y += 3.1){ bx(S - 1.66, S - 1.6, c - 2.4, c + 2.4, y + .4, y + 2.6, GL); if (y > 2){ const gm = std(0xb8d4dc, .1, .2); gm.transparent = true; gm.opacity = .4; bx(S - 2.5, S - 1.6, c - 3, c + 3, y - .15, y, CR); bx(S - 2.52, S - 2.46, c - 3, c + 3, y, y + 1.05, null, gm); } } }   // the bays with frameless glass balconies
    for (let y = 1.2; y < H - 2; y += 3.1) for (const c of [t0 + 12.5, t1 - 12.5]) for (const d of [-2.5, 0, 2.5]) f(c + d - .8, c + d + .8, y + .5, y + 2.4, GL, .1);
    { const c = (t0 + t1)/2; f(c - 2, c + 2, 0, H - 1, 0xb9d0d8, .15, .2); bx(S - .6, S + 2, c - 2.6, c + 2.6, H - .6, H + 2.4, CR); const ck = at(new THREE.CylinderGeometry(1.1, 1.1, .15, 24), 0xffffff, S - .7, c, H + 1); ck.rotation.z = Math.PI/2; const rm = at(new THREE.TorusGeometry(1.1, .08, 6, 24), 0x8a7a5a, S - .78, c, H + 1); rm.rotation.y = Math.PI/2;
      for (const [w, a] of [[.7, .5], [.5, 2.1]]){ const hd = bx(S - .82, S - .78, c - .03, c + .03, H + 1, H + 1 + w, 0x222222); hd.rotation.x = a; } }   // the glass entry stack and the round clock
    for (let t = t0 + 3; t < t1; t += 8.5) bx(S + 6, S + 7.2, t, t + 1.2, H, H + 2.2, 0xf8f6f0);   // square white chimneys
    bx(S - 2.5, S - 1.8, t0 + 1, t1 - 1, 0, 1, 0x4a6e3a); palmAt(S - 4, (t0 + t1)/2 + 4, 13); for (const t of [t1 - 3, t1 - 7]) palmAt(S - 4.5, t, 14); }
  g.add(grp); mergeStatic(grp); }

export function buildAz4th(g, P3){ const grp = new THREE.Group(), M = {}, mat = (hex, r = .8, m = 0) => M[hex + ':' + r + ':' + m] || (M[hex + ':' + r + ':' + m] = std(hex, r, m));
  let G = 0;
  const bx = (s0, s1, t0, t1, y0, y1, hex, m) => { const me = new THREE.Mesh(new THREE.BoxGeometry(Math.abs(s1 - s0), y1 - y0, Math.abs(t1 - t0)), m || mat(hex)); me.position.set(...P3((s0 + s1)/2, (t0 + t1)/2, G + (y0 + y1)/2)); grp.add(me); return me; };
  const at = (geo, hex, s, t, y) => { const me = new THREE.Mesh(geo, mat(hex)); me.position.set(...P3(s, t, G + y)); grp.add(me); return me; };
  const sign = (s, t, y, w, h, text, bg, fg, size, ry) => { const sg = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: labelTex(text, bg, fg, 1024, Math.round(1024*h/w), size) })); sg.position.set(...P3(s, t, G + y)); sg.rotation.y = ry; grp.add(sg); return sg; };
  const GL = 0x262d34, LS = 0xece6d6, J = 0xd3cbb8;
  // ---- the Milken Institute: 4th St face at s 762 (out toward bigger s), Arizona face at t -634.6 (out toward bigger t) ----
  { const s0 = 727.4, S = 762.0, t0 = -684.0, T = -634.6, H = 20; G = landH(S, T - 10);
    const f4 = (a, b, y0, y1, hex, dep = .12, out = 0) => bx(S + out, S + out + dep, a, b, y0, y1, hex);
    const fA = (a, b, y0, y1, hex, dep = .12, out = 0) => bx(a, b, T + out, T + out + dep, y0, y1, hex);
    const cs = S - 13, ct = T - 13;   // the corner block
    bx(cs, S, ct, T, H, 27, LS); for (let k = 0; k < 4; k++){ bx(S - 13 + k*3.6, S - 11 + k*3.6, T - .5, T, 27, 28.4, LS); bx(S - .5, S, T - 13 + k*3.6, T - 11 + k*3.6, 27, 28.4, LS); }   // the notched top
    bx(s0 + 2, cs, t0 + 2, T - 2, H, H + 3.4, LS); bx(cs, S - 2, t0 + 2, ct, H, H + 3.4, LS);   // the set-back top floor of the wings
    for (let y = 3.6; y < 27; y += 1.8){ f4(ct, T, y, y + .03, J, .02, .01); fA(cs, S, y, y + .03, J, .02, .01); } for (let y = 3.6; y < H; y += 1.8){ f4(t0, ct, y, y + .03, J, .02, .01); fA(s0, cs, y, y + .03, J, .02, .01); }   // the panel joints
    for (let y = 8; y < 26; y += 3.6){ for (const c of [ct + 3.2, ct + 9.8]) for (const d of [-.9, .9]) f4(c + d - .6, c + d + .6, y, y + 1.6, GL, .1); for (const c of [cs + 3.2, cs + 9.8]) for (const d of [-.9, .9]) fA(c + d - .6, c + d + .6, y, y + 1.6, GL, .1); }
    for (let y = 4.4; y < H - 1; y += 3.6){ for (let t = t0 + 2.5; t < ct - 1.5; t += 4) for (const d of [0, 1.6]) f4(t + d, t + d + 1.2, y, y + 1.6, GL, .1); for (let s = s0 + 2.5; s < cs - 1.5; s += 4) for (const d of [0, 1.6]) fA(s + d, s + d + 1.2, y, y + 1.6, GL, .1); }
    for (const y of [H - .1]){ f4(t0 + 2, ct, y + 1, y + 1.06, 0x222222, .05, -1.9); }   // (the terrace railings)
    f4(ct + 2, T - 2, 0, 6.8, GL, .1); for (let t = ct + 2; t < T - 2.5; t += 3){ const x1 = f4(t, t + .1, 0, 6.8, 0x55595c, .05, .1); x1.scale.y = 1; const d = f4(t, t + 3, 3.35, 3.45, 0x55595c, .05, .1); d.rotation.x = .9; const d2 = f4(t, t + 3, 3.35, 3.45, 0x55595c, .05, .1); d2.rotation.x = -.9; }   // the two-story glass entry with X mullions
    sign(S + .14, T - 6.5, 7.6, 2, .7, '1250', '#ece6d6', '#6a655a', 260, Math.PI/2);
    sign(S + .14, t0 + 14, 3.2, 8, .6, 'MILKEN INSTITUTE', '#ece6d6', '#4a463e', 120, Math.PI/2); sign(s0 + 12, T + .14, 3.2, 10, .6, 'MILKEN FAMILY FOUNDATION', '#ece6d6', '#4a463e', 110, 0);
    for (const [a, b] of [[t0 + 3, ct - 2]]) bx(S + .2, S + 1.2, a, b, 0, .7, 0xb6ad98); for (let t = t0 + 4; t < ct - 2; t += 1.4) at(new THREE.IcosahedronGeometry(.45, 0), 0x4f7a3a, S + .7, t, 1); }
  // ---- T.J. Maxx: 4th St face at s 787.2 (out toward smaller s), Arizona face at t -632.6 ----
  { const S = 787.2, s1 = 832.8, t0 = -664.6, T = -632.6, H = 7.6, RD = 0xb3123a, TR = 0xd9c9a6; G = landH(S, T - 8);
    const f4 = (a, b, y0, y1, hex, dep = .12, out = 0) => bx(S - out - dep, S - out, a, b, y0, y1, hex);
    const fA = (a, b, y0, y1, hex, dep = .12, out = 0) => bx(a, b, T + out, T + out + dep, y0, y1, hex);
    for (let y = .6; y < H; y += .6){ f4(t0, T, y, y + .02, 0xc8b892, .02, .01); fA(S, s1, y, y + .02, 0xc8b892, .02, .01); }   // travertine courses
    for (const t of [T - .8, T - 9, T - 17]) f4(t, t + .8, 0, H, RD, .3); for (const s of [S, S + 9, S + 18]) fA(s, s + .8, 0, H, RD, .3);   // red pilasters
    f4(T - 16.2, T - 9, .3, 3.8, GL, .1); fA(S + .8, S + 18, .3, 3.8, GL, .1);
    bx(S - 1.6, S + 20, T, T + 1.6, 4.3, 4.6, 0xf4f4f2); bx(S - 1.6, S, T - 18, T, 4.3, 4.6, 0xf4f4f2);   // the white cantilevered band
    bx(S + 1, S + 8, T, T + 1.1, 3.8, 4.3, RD); sign(S + 4.5, T + 1.12, 4.05, 3.6, .45, 'T.J.maxx', '#b3123a', '#ffffff', 180, 0); sign(S - .2, T - 6, 5.8, 4.4, .8, 'T.J.maxx', '#e2d6bc', '#b3123a', 190, -Math.PI/2); }
  // ---- Bank of America: 4th St face at s 787.4, Arizona face at t -610.8 (out toward smaller t) ----
  { const S = 787.4, s1 = 832.8, T = -610.8, t1 = -584.2, H = 6.2, WB = 0xf1f0ec; G = landH(S, T + 8);
    const f4 = (a, b, y0, y1, hex, dep = .12, out = 0) => bx(S - out - dep, S - out, a, b, y0, y1, hex);
    const fA = (a, b, y0, y1, hex, dep = .12, out = 0) => bx(a, b, T - out - dep, T - out, y0, y1, hex);
    for (let y = .3; y < H - .5; y += .3){ f4(T, t1, y, y + .03, 0xd6d4ce, .02, .01); }   // painted brick courses
    f4(T + 3, t1 - 3, 3.9, 4.9, 0xc8102e, .3); sign(S - .32, (T + t1)/2, 4.4, 9, .75, 'Bank of America', '#c8102e', '#1d4fa0', 150, -Math.PI/2);
    fA(S + 1, s1 - 1, 0, 3.6, GL, .1, -1.6); for (let s = S + 1; s < s1; s += 3.4){ fA(s, s + .3, 0, H - .4, WB, .3); fA(s + .3, s + 3.1, 3.7, H - .5, 0x8f9498, .1, -.1); for (let u = s + .5; u < s + 3; u += .25) fA(u, u + .06, 3.7, H - .5, 0x6f7478, .05); }   // the arcade of thin white piers and grey slatted grilles
    fA(S, s1, H - .4, H, WB, .4); f4(T + 2, T + 3.2, 1, 2.4, 0x3a3f44, .15); }   // (an ATM)
  g.add(grp); mergeStatic(grp); }

export function buildWil34(g, P3){ const grp = new THREE.Group(), M = {}, mat = (hex, r = .8, m = 0) => M[hex + ':' + r + ':' + m] || (M[hex + ':' + r + ':' + m] = std(hex, r, m));
  let G = 0;
  const bx = (s0, s1, t0, t1, y0, y1, hex, m) => { const me = new THREE.Mesh(new THREE.BoxGeometry(Math.abs(s1 - s0), y1 - y0, Math.abs(t1 - t0)), m || mat(hex)); me.position.set(...P3((s0 + s1)/2, (t0 + t1)/2, G + (y0 + y1)/2)); grp.add(me); return me; };
  const at = (geo, hex, s, t, y) => { const me = new THREE.Mesh(geo, mat(hex)); me.position.set(...P3(s, t, G + y)); grp.add(me); return me; };
  const sign = (s, t, y, w, h, text, bg, fg, size, ry) => { const sg = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: labelTex(text, bg, fg, 1024, Math.round(1024*h/w), size) })); sg.position.set(...P3(s, t, G + y)); sg.rotation.y = ry; grp.add(sg); return sg; };
  const hip = (s0, s1, t0, t1, y, rise, hex) => { const ge = new THREE.ConeGeometry((t1 - t0)/Math.SQRT2, rise, 4, 1); ge.rotateY(Math.PI/4); const r = new THREE.Mesh(ge, mat(hex)); r.scale.set((s1 - s0)/(t1 - t0), 1, 1); r.position.set(...P3((s0 + s1)/2, (t0 + t1)/2, G + y + rise/2)); grp.add(r); };
  const palmAt = (s, t, h) => { const p = palm(h); p.position.set(...P3(s, t, landH(s, t))); grp.add(p); };
  const GL = 0x23292f, WT = 0xf4f1e8, BK = 0x1c1c1c, TL = 0xc0643a;
  // ---- 319-335 Wilshire: Wilshire face at t -846.4 (looks toward bigger t), 4th St face at s 764.2 ----
  { const s0 = 716.6, S = 764.2, t0 = -877.8, T = -846.4, H = 8.4, YL = 0xd9a83e; G = landH(740, T) - .1;
    const fW = (a, b, y0, y1, hex, dep = .1, out = 0) => bx(a, b, T + out, T + out + dep, y0, y1, hex);
    const f4 = (a, b, y0, y1, hex, dep = .1, out = 0) => bx(S + out, S + out + dep, a, b, y0, y1, hex);
    bx(s0, S, t0, T, 0, H, YL); bx(s0 - .6, S + .6, t0 - .6, T + .6, H, H + .2, 0xe8dcc0); hip(s0 - .6, S + .6, t0 - .6, T + .6, H + .2, 3.2, TL);
    bx(S - 10, S, T - 10, T, H, H + 2.4, YL); bx(S - 10.7, S + .7, T - 10.7, T + .7, H + 2.4, H + 2.6, 0xe8dcc0); hip(S - 10.7, S + .7, T - 10.7, T + .7, H + 2.6, 3, TL);   // the corner tower
    bx(s0, s0 + 10, T - 13, T, H, H + 1.4, YL); bx(s0 - .7, s0 + 10.7, T - 13.7, T + .7, H + 1.4, H + 1.6, 0xe8dcc0); hip(s0 - .7, s0 + 10.7, T - 13.7, T + .7, H + 1.6, 2.8, TL);   // the alley-end pavilion
    for (let s = s0 + .6; s < S; s += 1.1) fW(s, s + .25, H - .45, H, 0x7a5236, .5);   // the eave brackets
    for (const [a, y] of [[S - 5, H + 1.3]]){ for (const face of ['W', '4']){ const c = face === 'W' ? at(new THREE.CircleGeometry(.55, 12, 0, Math.PI), GL, a, T + .12, y) : at(new THREE.CircleGeometry(.55, 12, 0, Math.PI), GL, S + .12, T - 5, y); if (face === '4') c.rotation.y = Math.PI/2; } }   // little arched attic windows
    fW(s0, S, 4.1, 4.4, WT, .2); f4(t0, T, 4.1, 4.4, WT, .2);   // the white band between the floors
    for (let s = s0 + 2.5; s < S - 2; s += 3.4){ fW(s - .1, s + 1.4, 5.0, 7.4, WT, .06); fW(s, s + 1.3, 5.1, 7.3, GL, .08); }
    for (let t = t0 + 2.5; t < T - 2; t += 3.4){ f4(t - .1, t + 1.4, 5.0, 7.4, WT, .06); f4(t, t + 1.3, 5.1, 7.3, GL, .08); }
    for (const s of [s0 + 6, s0 + 29]){ bx(s - 1.6, s + 1.6, T, T + .7, 4.7, 4.82, BK); bx(s - 1.6, s + 1.6, T + .68, T + .72, 4.8, 5.8, BK); }   // black iron balconies
    // the shops: black awnings, the arched entry, T-Mobile's white corner
    for (let s = s0 + 1.5; s < S - 1; s += 5.6){ if (Math.abs(s + 2.2 - 740) < 2.6) continue; fW(s, s + 4.4, .3, 3.3, GL, .08); const aw = bx(s - .1, s + 4.5, T + .2, T + 1.3, 3.3, 3.42, BK); aw.rotation.x = -.35; }
    fW(738, 742, 0, 3.4, GL, .08); { const ar = at(new THREE.CircleGeometry(2, 16, 0, Math.PI), GL, 740, T + .09, 3.4); const af = at(new THREE.RingGeometry(2, 2.3, 16, 1, 0, Math.PI), WT, 740, T + .11, 3.4); }
    fW(S - 16, S, 0, 4.1, 0xf4f4f2, .14); f4(t0 + 8, T, 0, 4.1, 0xf4f4f2, .14); for (let t = t0 + 10; t < T - 4; t += 4.5) f4(t, t + 1.2, 1.2, 3, 0xe20074, .16);   // T-Mobile's white ground floor, its magenta panels
    sign(S - 6, T + .2, 3.7, 3, .5, 'T-Mobile', '#f4f4f2', '#e20074', 170, 0); sign(S + .2, T - 6, 3.7, 3, .5, 'T-Mobile', '#f4f4f2', '#e20074', 170, Math.PI/2); sign(S - 3, T + .22, 2.9, .8, .35, '335', '#f4f4f2', '#222222', 160, 0);
    sign(s0 + 13, T + .2, 3.75, 4, .45, 'LensCrafters', '#d9a83e', '#5a4410', 150, 0);
    for (const s of [s0 + 8, s0 + 20, s0 + 32, S - 3]) palmAt(s, T + 3, 15); for (const t of [t0 + 8, T - 14]) palmAt(S + 3, t, 15); }
  // ---- 326 Wilshire (Mikomi Sushi): Wilshire face at t -816.6 (looks toward smaller t), 4th St face at s 762.6 ----
  { const s0 = 732.2, S = 762.6, T = -816.6, t1 = -794, H = 9; G = landH(748, T) - .1;
    const fW = (a, b, y0, y1, hex, dep = .1, out = 0) => bx(a, b, T - out - dep, T - out, y0, y1, hex);
    const f4 = (a, b, y0, y1, hex, dep = .1, out = 0) => bx(S + out, S + out + dep, a, b, y0, y1, hex);
    const sl = canvasTex(64, 64, (x, w, h) => { const C = ['#a89a84', '#8f6a52', '#7c7c78', '#b8a888', '#9a7a5e', '#6e6a66'], R = mulberry(326); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++){ x.fillStyle = C[Math.floor(R()*6)]; x.fillRect(i*16, j*16, 15, 15); } x.fillStyle = '#5a554e'; });
    sl.repeat.set(6, 1); const slate = new THREE.MeshStandardMaterial({ map: sl, roughness: .85 });
    bx(s0, S, T, t1, 0, 4.4, 0xc9b9a0); bx(s0 + .6, S - .6, T + .6, t1, 4.4, H, 0xd3c2a6); bx(s0 + .4, S - .4, T + .4, t1, H - .3, H, 0xc4b398);   // the slate ground floor, the beige upper floor set back
    fW(s0, S, 0, 4.4, null, .06).material = slate; f4(T, t1, 0, 4.4, null, .06).material = slate;
    fW(s0 + 1, S - 1, 1.1, 3.6, GL, .1); f4(T + 1, t1 - 1, 1.1, 3.6, GL, .1); fW(s0, S, 0, 1, 0xb59f7c, .25); f4(T, t1, 0, 1, 0xb59f7c, .25);   // the shop glass over the low tan stone wall
    for (const [s, t] of [[S + .2, T - .2], [S - 4, T - .3], [S + .3, T + 4]]) at(new THREE.CylinderGeometry(.3, .3, 4.4, 12), BK, s, t, 2.2);   // the black corner columns
    fW(s0 + .6, S - .6, 5.6, 7.6, GL, .1, -.6);   // the ribbon windows upstairs
    { const c = 748; fW(c - 4, c + 4, 4.4, 7.2, null, .3).material = slate; const cv = at(new THREE.CylinderGeometry(3.6, 3.6, 1.2, 20, 1, true, -Math.PI/2, Math.PI), BK, c, T - .4, 3.6); cv.rotation.set(Math.PI/2, 0, Math.PI/2); cv.scale.set(1, 1, .3);
      sign(c, T - .32, 6.3, 5.4, .8, 'MIKOMI Sushi', '#3b3b3b', '#ffffff', 130, Math.PI); sign(c, T - .32, 5.4, 4.2, .4, 'JAPANESE RESTAURANT', '#151515', '#ffffff', 110, Math.PI); } }
  // ---- 320 Wilshire: the black tile frame round a dark mirrored curtain wall ----
  { const s0 = 717.4, s1 = 732.6, T = -816.6, t1 = -787.6, H = 14; G = landH(725, T) - .1;
    const fW = (a, b, y0, y1, hex, dep = .1, out = 0) => bx(a, b, T - out - dep, T - out, y0, y1, hex);
    bx(s0, s1, T, t1, 0, H, 0xa9aaa6); fW(s0, s1, 0, H, 0x111214, .3); const mir = std(0x6a7f94, .12, .55); fW(s0 + .8, s1 - .8, 4.3, H - .6, null, .1, .3).material = mir;
    for (let s = s0 + .8 + 1.7; s < s1 - 1; s += 1.7) fW(s, s + .06, 4.3, H - .6, 0x0e0e10, .05, .4); for (const y of [7.4, 10.6]) fW(s0 + .8, s1 - .8, y, y + .08, 0x0e0e10, .05, .4);
    fW(s0 + .5, s1 - .5, .3, 3.3, GL, .1, .3); fW(s0 + .5, s1 - .5, 3.45, 4.15, 0xf6f6f6, .08, .4); sign((s0 + s1)/2, T - .5, 3.8, s1 - s0 - 1, .6, 'OPTOMETRY  |  320  |  eve', '#f6f6f6', '#1f3f7a', 90, Math.PI);
    bx(s1, s1 + .9, T, T + 3, 0, 9, 0x8a3e2e);   // (the old red brick pier)
    for (const s of [s0 + 4, s1 - 3]) palmAt(s, T - 3, 13); }
  g.add(grp); mergeStatic(grp); }

export function buildWil5(g, P3){ const grp = new THREE.Group(), M = {}, mat = (hex, r = .8, m = 0) => M[hex + ':' + r + ':' + m] || (M[hex + ':' + r + ':' + m] = std(hex, r, m));
  const T = -847.6, s0 = 924.6, s1 = 955, t0 = -891.2, G = landH(940, T) - .1;
  const bx = (a0, a1, b0, b1, y0, y1, hex, m) => { const me = new THREE.Mesh(new THREE.BoxGeometry(Math.abs(a1 - a0), y1 - y0, Math.abs(b1 - b0)), m || mat(hex)); me.position.set(...P3((a0 + a1)/2, (b0 + b1)/2, G + (y0 + y1)/2)); grp.add(me); return me; };
  const fW = (a, b, y0, y1, hex, dep = .1, out = 0) => bx(a, b, T + out, T + out + dep, y0, y1, hex);
  const sign = (s, t, y, w, h, text, bg, fg, size) => { const sg = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: labelTex(text, bg, fg, 1024, Math.round(1024*h/w), size) })); sg.position.set(...P3(s, t, G + y)); grp.add(sg); return sg; };
  const palmAt = (s, t, h) => { const p = palm(h); p.position.set(...P3(s, t, landH(s, t))); grp.add(p); };
  const WT = 0xf6f5f1, TE = 0x3aa6a0, YL = 0xe9c23e, GL = 0x26313a, LV = 0x9b9d9c, SG = 0xa8c39b;
  // the streamline base: the lower rounded wing at the 5th St end, then the main two-storey front
  bx(s0 + 2, s0 + 7, t0, T, 0, 7.2, WT); bx(s0, s0 + 2, t0, T - 2, 0, 7.2, WT);
  { const c = new THREE.Mesh(new THREE.CylinderGeometry(2, 2, 7.2, 20), mat(WT)); c.position.set(...P3(s0 + 2, T - 2, G + 3.6)); grp.add(c);
    const k = new THREE.Mesh(new THREE.CylinderGeometry(2.35, 2.35, .7, 20), mat(TE)); k.position.set(...P3(s0 + 2, T - 2, G + 7.2)); grp.add(k); }   // (the rounded corner)
  fW(s0 + 2, s0 + 7, 6.85, 7.55, TE, .35); fW(s0 + 2.5, s0 + 6.6, 4.7, 6.1, GL, .08); fW(s0 + 2.3, s0 + 6.8, 4.5, 4.7, TE, .2); fW(s0 + 2.3, s0 + 6.8, 6.1, 6.3, TE, .15);
  bx(s0 + 7, s1, t0, T, 0, 8.6, WT); fW(s0 + 11.2, s1 - 3.6, 7.9, 8.8, TE, .45); fW(s0 + 11.2, s1 - 3.6, 8.8, 9.2, WT, .3);   // the deep teal top band
  fW(s0 + 12, s1 - 4.5, 5.0, 6.6, GL, .08); for (let s = s0 + 12.9; s < s1 - 4.6; s += .9) fW(s, s + .07, 5.0, 6.6, 0xe9eeee, .1);
  fW(s0 + 11.6, s1 - 4.1, 4.75, 5.0, TE, .25); fW(s0 + 11.6, s1 - 4.1, 6.6, 6.75, TE, .15);   // the ribbon window and its teal sills
  fW(s0 + 7, s1, 3.55, 3.85, TE, .9); fW(s0 + 14, s1 - 5, .35, 3.45, GL, .08); for (let s = s0 + 17; s < s1 - 5; s += 3.2) fW(s, s + .15, .35, 3.45, 0x5a6266, .12);   // the shop canopy and glass
  fW(s0 + 7.4, s0 + 9.6, .2, 3.3, GL, .08); sign(s0 + 8.5, T + .12, 3.0, .7, .3, '507', '#f6f5f1', '#333333', 170);
  // the yellow fins in their teal frame, and the glass-block strip beside them
  fW(s0 + 7, s0 + 7.4, 3.85, 10.6, TE, .7); fW(s0 + 10.2, s0 + 10.6, 3.85, 10.6, TE, .7); fW(s0 + 7, s0 + 10.6, 10.3, 10.7, TE, .7);
  for (const s of [s0 + 7.7, s0 + 8.6, s0 + 9.5]) fW(s, s + .5, 4.2, 10.1, YL, .55);
  { const gb = canvasTex(32, 32, (x) => { x.fillStyle = '#cfe0e2'; x.fillRect(0, 0, 32, 32); x.strokeStyle = '#9fb3b6'; x.lineWidth = 2; for (let i = 0; i <= 32; i += 8){ x.beginPath(); x.moveTo(i, 0); x.lineTo(i, 32); x.moveTo(0, i); x.lineTo(32, i); x.stroke(); } });
    gb.repeat.set(2, 7); fW(s0 + 10.6, s0 + 11.6, 4.0, 10.2, null, .1, 0).material = new THREE.MeshStandardMaterial({ map: gb, roughness: .3 }); }
  // the apartments above, set back, with the louver screens and the balcony boxes; the east end comes down flush to the street
  const B = T - 3.2; bx(s0 + 6, s1, t0, B, 8.6, 19.2, WT); bx(s1 - 3.6, s1, B, T, 8.6, 19.2, WT);
  for (const [a, b] of [[s0 + 7, s0 + 15], [s0 + 20.5, s1 - 4.5]]){ for (let y = 9.4; y < 18.4; y += 1.1) bx(a + .5, b - .5, B + .3, B + .95, y, y + .26, GL);
    for (let y = 9.2; y < 18.6; y += .36) bx(a, b, B + 1.0, B + 1.12, y, y + .14, LV); for (const s of [a, b]) bx(s - .1, s + .1, B + .9, B + 1.2, 9, 18.6, 0x7d807f); }
  bx(s0 + 15.5, s0 + 20, B, B + 1.8, 11.2, 13.4, SG); bx(s0 + 15.8, s0 + 19.7, B + 1.8, B + 1.85, 11.6, 13, 0xbcd2b0); bx(s0 + 15.8, s0 + 19.7, B - .05, B, 14, 17, GL);
  for (let s = s0 + 7; s < s1 - 4; s += .7) bx(s, s + .12, B - 4, B + 1.4, 19.3, 19.45, LV); bx(s0 + 7, s1 - 4, B + 1.25, B + 1.4, 19.1, 19.3, LV);   // the sun trellis on top
  for (let y = 10; y < 18.5; y += 3) { bx(s1 - .05, s1, t0 + 4, T - 4, y, y + 1.4, GL); }
  bx(s1 - 3.2, s1 - .6, T, T + .08, 10.2, 11.8, GL); bx(s1 - 3.2, s1 - .6, T, T + .08, 13.4, 15, GL); bx(s1 - 3.2, s1 - .6, T, T + .08, 16.6, 18.2, GL);
  // Shake Shack: its tall white sign board on the front and the little house sign with the burger at the corner
  { const a = 912.4, b = 922.6; bx(a, b, T - .9, T - .3, 4.2, 7.0, WT); sign((a + b)/2, T - .28, 5.5, 8.4, 1.1, 'SHAKE SHACK', '#f6f5f1', '#1c2123', 150);
    fW(922.4, 923.4, 0, 4.3, YL, .12, .02); fW(923.4, 924.2, 0, 4.3, 0x2f62a8, .12, .02);
    const ps = 910.2, pt = T + 1.6; bx(ps - .08, ps + .08, pt - .08, pt + .08, 0, 3.4, 0x2b2b2b); bx(ps - .75, ps + .75, pt - .1, pt + .1, 3.4, 4.6, WT);
    { const ge = new THREE.ConeGeometry(1.06, .55, 4, 1); ge.rotateY(Math.PI/4); const rf = new THREE.Mesh(ge, mat(WT)); rf.scale.set(1, 1, .14); rf.position.set(...P3(ps, pt, G + 4.87)); grp.add(rf); }
    bx(ps - .3, ps + .3, pt - .14, pt + .14, 3.7, 4.3, 0x4c9a3c); }
  for (const s of [917, 928, 937.5, 952]) palmAt(s, T + 3.2, 16 + (s % 3));
  g.add(grp); mergeStatic(grp); }

export function buildPickle(g, P3){ const grp = new THREE.Group(), M = {}, mat = (hex, r = .8, m = 0) => M[hex + ':' + r + ':' + m] || (M[hex + ':' + r + ':' + m] = std(hex, r, m));
  const s0 = 717.2, S = 763.2, t0 = -578.4, t1 = -518.6; let G = null; const H = (s, t) => G ?? landH(s, t) + .03;   // (the lot slopes down toward SM Blvd like the street: everything sits on the ground where it is)
  const bx = (a, b, c, d, y0, y1, hex, m) => { const me = new THREE.Mesh(new THREE.BoxGeometry(Math.abs(b - a), y1 - y0, Math.abs(d - c)), m || mat(hex)); me.position.set(...P3((a + b)/2, (c + d)/2, H((a + b)/2, (c + d)/2) + (y0 + y1)/2)); grp.add(me); return me; };
  const ck = canvasTex(32, 32, (x, w, h) => { x.clearRect(0, 0, w, h); x.strokeStyle = '#b9c0c4'; x.lineWidth = 2; for (let i = -32; i < 64; i += 8){ x.beginPath(); x.moveTo(i, 0); x.lineTo(i + 32, 32); x.stroke(); x.beginPath(); x.moveTo(i + 32, 0); x.lineTo(i, 32); x.stroke(); } });
  const fence = (a, b, c, d, h, wind) => { const L = Math.hypot(b - a, d - c), t = ck.clone(); t.needsUpdate = true; t.repeat.set(L/.5, h/.5); const m = new THREE.MeshStandardMaterial({ map: t, transparent: true, alphaTest: .4, side: THREE.DoubleSide, metalness: .6, roughness: .5 }), p = new THREE.Mesh(new THREE.PlaneGeometry(L, h), m);
      p.position.set(...P3((a + b)/2, (c + d)/2, H((a + b)/2, (c + d)/2) + h/2)); const v = new THREE.Vector3(...P3(b, d, 0)).sub(new THREE.Vector3(...P3(a, c, 0))); p.rotation.y = -Math.atan2(v.z, v.x); grp.add(p);
      if (wind){ const w = new THREE.Mesh(new THREE.PlaneGeometry(L, h - .4), mat(0x141614, .9)); w.material.side = THREE.DoubleSide; w.position.copy(p.position); w.position.y -= .2; w.rotation.y = p.rotation.y; grp.add(w); }
      for (let k = 0; k <= Math.ceil(L/3); k++){ const f = Math.min(1, k*3/L); const po = new THREE.Mesh(new THREE.CylinderGeometry(.04, .04, h + .1, 6), mat(wind ? 0x2f5a3a : 0xa9b0b4, .4, .5)); po.position.set(...P3(a + (b - a)*f, c + (d - c)*f, H(a + (b - a)*f, c + (d - c)*f) + h/2)); grp.add(po); } };
  const fenceR = (a, b, c, d, h, wind) => { const n = Math.max(1, Math.ceil(Math.hypot(b - a, d - c)/6)); for (let k = 0; k < n; k++) fence(a + (b - a)*k/n, a + (b - a)*(k + 1)/n, c + (d - c)*k/n, c + (d - c)*(k + 1)/n, h, wind); };
  for (let a = s0; a < S - .1; a += 4) for (let c = t0; c < t1 - .1; c += 4){ const b = Math.min(S, a + 4), d = Math.min(t1, c + 4); G = Math.max(landH(a, c), landH(b, c), landH(a, d), landH(b, d)) + .03; bx(a, b, c, d, -.8, .01, 0x2a2b2d); } G = null;   // the asphalt
  fenceR(S, S, t0, t1 - 4, 2.1); fence(S, S, t1 - 2, t1, 2.1); { const gt = bx(S - .05, S + .05, t1 - 4, t1 - 2, 1, 1.06, 0xa9b0b4); }   // the chain-link along 4th St and its gate
  bx(S + .05, S + .1, t0 + 8, t0 + 10.4, .6, 2, 0xf4f4f0); bx(S + .1, S + .12, t0 + 8.3, t0 + 10.1, 1.1, 1.8, 0x6f9ac4);   // the city's notice board with its rendering
  const pcourt = (a, c, padel) => { const L = padel ? 20 : 13.4, W = padel ? 10 : 6.1, b = a + L, d = c + W; G = Math.max(landH(a - 1, c - 1), landH(b + 1, c - 1), landH(a - 1, d + 1), landH(b + 1, d + 1)) + .03; bx(a - 1, b + 1, c - .8, d + .8, -.7, .01, 0x2a2b2d); bx(a - 1, b + 1, c - .8, d + .8, .01, .02, 0x3e7a4a); bx(a, b, c, d, .02, .03, padel ? 0x2f6db0 : 0x3a74b8);
    for (const [p, q, r, u] of [[a, b, c, c + .06], [a, b, d - .06, d], [a, a + .06, c, d], [b - .06, b, c, d], [a + L/2 - (padel ? 6.95 : 2.13), a + L/2 - (padel ? 6.89 : 2.07), c, d], [a + L/2 + (padel ? 6.89 : 2.07), a + L/2 + (padel ? 6.95 : 2.13), c, d], [a + L/2 - (padel ? 6.95 : 2.13), a + L/2 + (padel ? 6.95 : 2.13), (c + d)/2 - .03, (c + d)/2 + .03]]) bx(p, q, r, u, .03, .04, 0xf4f4f2);
    bx(a + L/2 - .03, a + L/2 + .03, c - .3, d + .3, .04, .9, 0x151515); bx(a + L/2 - .04, a + L/2 + .04, c - .3, d + .3, .86, .92, 0xf4f4f2); for (const t of [c - .3, d + .3]) bx(a + L/2 - .05, a + L/2 + .05, t - .05, t + .05, 0, .95, 0x2b2b2b);
    if (padel){ const gm = std(0xcfe4ea, .05, .2); gm.transparent = true; gm.opacity = .3; for (const s of [a - .5, b + .5]) bx(s - .03, s + .03, c - .5, d + .5, 0, 3, null, gm); fence(a - .5, b + .5, c - .5, c - .5, 3); fence(a - .5, b + .5, d + .5, d + .5, 3); } G = null; };
  pcourt(740, -577.3, true); pcourt(740, -565.6, true);   // two padel courts in their glass ends
  for (let k = 0; k < 4; k++) pcourt(721.5, -577 + k*7.6, false);   // four pickleball courts
  fenceR(719.5, 736.8, -578, -578, 3, true); fenceR(719.5, 736.8, -545.9, -545.9, 3, true); fenceR(719.5, 719.5, -578, -545.9, 3, true); fenceR(736.8, 736.8, -578, -545.9, 3, true);   // black windscreens round the pickleball courts
  for (const [s, t] of [[719.5, -578], [719.5, -546], [762, -578], [762, -546], [738.4, -562]]){ const po = new THREE.Mesh(new THREE.CylinderGeometry(.09, .12, 8, 8), mat(0x6a7074, .4, .6)); po.position.set(...P3(s, t, H(s, t) + 4)); grp.add(po); const hd = new THREE.Mesh(new THREE.BoxGeometry(.9, .2, .5), new THREE.MeshBasicMaterial({ color: 0xf6f3e6 })); hd.position.set(...P3(s, t, H(s, t) + 8)); grp.add(hd); }   // the court lights
  g.add(grp); mergeStatic(grp); }

export function buildOceanS(g, P3){ const grp = new THREE.Group(), M = {}, mat = (hex, r = .8, m = 0) => M[hex + ':' + r + ':' + m] || (M[hex + ':' + r + ':' + m] = std(hex, r, m));
  let G = 0;
  const bx = (s0, s1, t0, t1, y0, y1, hex, m) => { const me = new THREE.Mesh(new THREE.BoxGeometry(Math.abs(s1 - s0), y1 - y0, Math.abs(t1 - t0)), m || mat(hex)); me.position.set(...P3((s0 + s1)/2, (t0 + t1)/2, G + (y0 + y1)/2)); grp.add(me); return me; };
  const sign = (s, t, y, w, h, text, bg, fg, size, ry) => { const sg = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: labelTex(text, bg, fg, 1024, Math.round(1024*h/w), size) })); sg.position.set(...P3(s, t, G + y)); sg.rotation.y = ry; grp.add(sg); return sg; };
  const palmAt = (s, t, h) => { const p = palm(h); p.position.set(...P3(s, t, landH(s, t))); grp.add(p); };
  const GL = 0x34495a, gm = std(0xbfdbe2, .08, .2); gm.transparent = true; gm.opacity = .42; const OW = -Math.PI/2;
  // ---- the Waverly: its long face on Olympic at t 266 (looks toward smaller t), its end on Ocean at s 423.4 ----
  { const T = 266.2, s0 = 423.4, s1 = 575, H = 20.5; G = landH(480, T) - .2;
    for (let k = 1; k < 6; k++){ const y = .6 + k*3.3; for (let s = s0 + 2; s < s1 - 4; s += 9.5){ const deep = (Math.floor(s/9.5) + k) % 2; bx(s, s + 7.6, T - (deep ? 1.8 : .9), T + .1, y - .2, y, 0xf8f8f5); bx(s, s + 7.6, T - (deep ? 1.85 : .95), T - (deep ? 1.8 : .9), y, y + 1.05, null, gm); bx(s + .4, s + 7.2, T - .08, T, y + .1, y + 2.7, GL); } }   // deep glass-railed balconies, floor-to-ceiling glass
    bx(s0 + 2, s1 - 3, T - .1, T, .3, 3.6, GL); for (let s = s0 + 2; s < s1 - 3; s += 6) bx(s, s + .4, T - .2, T, 0, 3.8, 0xf3f2ee);   // the shops at street level
    const C = [0xe2873c, 0xc8cc5c, 0xd9b03c, 0xaebccb, 0xe2873c, 0xc8cc5c, 0xaebccb, 0xd9b03c]; for (let k = 0; k < 8; k++){ const a = s0 + 6 + k*18; if (a + 10 > s1) break; bx(a, a + 10, T + .5, T + 13, H, H + 3.3, C[k]); bx(a + 1, a + 9, T + .45, T + .5, H + .8, H + 2.8, GL); }   // the colored boxes on the roof
    for (let k = 1; k < 6; k++){ const y = .6 + k*3.3; bx(s0 - 1.4, s0, T + 2, T + 14, y - .2, y, 0xf8f8f5); bx(s0 - 1.45, s0 - 1.4, T + 2, T + 14, y, y + 1.05, null, gm); } }
  // ---- the Seychelle: its face on Ocean at s 425.8 (looks toward smaller s) ----
  { const S = 425.9, t0 = 298.8, t1 = 334.8, H = 31.5, BG = 0xa9b9c6; G = landH(S, (t0 + t1)/2) - .2;
    for (let y = 1; y < H; y += .6) bx(S - .03, S, t0, t1, y, y + .03, 0xd6ccb6);   // the cream panels' fine joints
    for (let k = 1; k < 10; k++){ const y = .4 + k*3.1; for (const [a, b] of [[t0 + 3, t0 + 10], [t0 + 20, t0 + 27]]){ bx(S - 1.8, S, a, b, y - .18, y, 0x5a6470); bx(S - 1.85, S - 1.8, a, b, y, y + 1.05, null, gm); bx(S - .06, S, a + .4, b - .4, y + .1, y + 2.6, GL); } for (const c of [t0 + 15, t1 - 3]) bx(S - .06, S, c - .9, c + .9, y + .5, y + 2.4, GL); }   // thin balcony slabs with glass rails
    bx(S - 1.4, S + .2, t0 + 11.5, t0 + 19, 12, 27, BG); bx(S - 1.4, S + .2, t1 - 6, t1 + .2, 3.5, 20, BG); bx(S - 1.45, S - 1.4, t0 + 12.5, t0 + 18, 13, 26, GL); for (let y = 12; y < 27; y += .5) bx(S - 1.43, S - 1.4, t0 + 11.5, t0 + 12.2, y, y + .05, 0x8fa0ae);   // the light blue-grey metal boxes standing out
    bx(S + 6, S + 22, t0 + 8, t1 - 8, H, H + 3, 0x8a9aa6); bx(S + 1, S + 1.05, t0 + 2, t1 - 2, H, H + 1.2, null, gm); }   // the metal penthouse, the roof pool's glass fence
  for (let t = 270; t < 345; t += 9) palmAt(419.5, t, 13 + (t % 3));
  // ---- Ocean Lodge: walkways face the lot to the north (t 209.4), the end wall faces Ocean (s 421.6) ----
  { const s0 = 421.6, s1 = 465.6, T = 211, t1 = 222.2, WH = 0xf6f5f0, BL = 0x2f6fb6, TQ = 0x2fc0c8, MU = 0xd9a63a; G = landH(440, 216) - .2;
    bx(s0, s1, T, t1, 0, 6.2, WH); bx(s0 - .3, s1 + .3, T - 1.9, t1 + .2, 6.2, 6.7, BL);   // the motel bar, its blue fascia
    { const st = canvasTex(32, 8, (x, w, h) => { for (let i = 0; i < w; i += 8){ x.fillStyle = '#2f6fb6'; x.fillRect(i, 0, 4, h); x.fillStyle = '#ffffff'; x.fillRect(i + 4, 0, 4, h); } }); st.repeat.set(30, 1); const sm = new THREE.MeshStandardMaterial({ map: st, roughness: .7 }); bx(s0, s1, T - 2, T - 1.9, 5.7, 6.2, null, sm); }   // the striped edge
    bx(s0 + 6, s1, T - 1.8, T, 3, 3.2, WH); for (const y of [0, 3.2]){ bx(s0 + 6, s1, T - 1.8, T - 1.74, y + .95, y + 1.02, WH); for (let s = s0 + 6; s < s1; s += 1.6) bx(s, s + .05, T - 1.8, T - 1.74, y, y + 1, WH); for (let s = s0 + 8; s < s1 - 1; s += 3.6) bx(s, s + .9, T - .06, T, y + .1, y + 2.2, MU); }   // walkways, white pipe rails, mustard doors
    for (let k = 0; k < 8; k++){ const st = bx(s0 + 2.3 + k*.45, s0 + 2.8 + k*.45, T - 1.8, T - .4, 0, .4 + k*.4, WH); } bx(s0, s0 + 6, T - 1.8, T, 3, 3.2, WH);   // the big white stair at the Ocean end
    { const pt = canvasTex(64, 128, (x, w, h) => { x.fillStyle = '#f6f5f0'; x.fillRect(0, 0, w, h); x.fillStyle = '#2fc0c8'; x.fillRect(w/2 - 3, h*.3, 6, h*.65); for (let i = 0; i < 7; i++){ const a = -Math.PI + i*Math.PI/6; x.beginPath(); x.ellipse(w/2 + Math.cos(a)*14, h*.3 + Math.sin(a)*10, 15, 4, a, 0, TAU); x.fill(); } }, false);
      const pm = new THREE.Mesh(new THREE.PlaneGeometry(4, 6), new THREE.MeshStandardMaterial({ map: pt, roughness: .8 })); pm.rotation.y = OW; pm.position.set(...P3(s0 - .03, t1 - 3, G + 3.2)); grp.add(pm); }   // the turquoise palm on the end wall
    { const ps = s0 - 1.5, pt = t1 - .5; const po = new THREE.Mesh(new THREE.CylinderGeometry(.12, .12, 8, 8), mat(TQ, .5, .2)); po.position.set(...P3(ps, pt, G + 4)); grp.add(po);
      bx(ps - .1, ps + .1, pt - 1.4, pt + 1.4, 4.2, 6.6, 0xf2d23c); sign(ps - .12, pt, 5.4, 2.6, 2.2, 'OCEAN LODGE', '#f2d23c', '#1d4fa0', 170, OW); sign(ps - .12, pt, 4.5, 1.6, .35, 'OFFICE', '#d9262b', '#ffffff', 150, OW); bx(ps - .08, ps + .08, pt - 1.2, pt + 1.2, 6.9, 8, 0x9fd4ea); sign(ps - .1, pt, 7.45, 2.2, .9, 'OCEAN LODGE', '#9fd4ea', '#1d4fa0', 150, OW); } }
  g.add(grp); mergeStatic(grp); }

export function buildRand(g, P3){ const grp = new THREE.Group(), M = {}, mat = (hex, r = .8, m = 0) => M[hex + ':' + r + ':' + m] || (M[hex + ':' + r + ':' + m] = std(hex, r, m));
  const cs = 526.1, ct = 404.3, A = 46.4, B = 86.6, W = 17, H = 25.2, N = 56, G = landH(cs, ct) - .3, WH = 0xf1f1ee;
  const E = (a, r) => [cs + (A - r)*Math.cos(a), ct + (B - r)*Math.sin(a)], V = (s, t, y) => new THREE.Vector3(...P3(s, t, G + y));
  const tex = canvasTex(256, 256, (x, w, h) => { x.fillStyle = '#e9ecec'; x.fillRect(0, 0, w, h);
    for (let f = 0; f < 2; f++){ const y0 = f*128; x.fillStyle = '#9fd0d8'; x.fillRect(0, y0 + 10, w, 70); x.fillStyle = '#2f4a5a'; for (const a of [8, 136]) x.fillRect(a + (f ? 60 : 0), y0 + 10, 40, 70);
      x.fillStyle = '#b9dfe4'; x.fillRect(0, y0 + 84, w, 36); x.fillStyle = 'rgba(255,255,255,.55)'; for (let yy = y0 + 86; yy < y0 + 118; yy += 5) x.fillRect(0, yy, w, 2); x.fillStyle = '#ffffff'; for (const a of [56, 184]) x.fillRect(a + (f ? -40 : 0), y0 + 10, 10, 72); } });   // windows, aqua glass, fritted bands, white fins in a checker
  const fm = new THREE.MeshStandardMaterial({ map: tex, roughness: .35, metalness: .1 });
  for (let k = 0; k < N; k++){ const a0 = k/N*TAU, a1 = (k + 1)/N*TAU, am = (a0 + a1)/2, [so0, to0] = E(a0, 0), [so1, to1] = E(a1, 0), [si, ti] = E(am, W), [so, to] = E(am, 0), [sm, tm] = E(am, W/2);
    const Lo = Math.hypot(so1 - so0, to1 - to0) + .25, rd = V(si, ti, 0).sub(V(so, to, 0)), Wd = rd.length();
    { const me = new THREE.Mesh(new THREE.BoxGeometry(Lo, H - 5, Wd), mat(WH)); me.position.copy(V(sm, tm, (H + 5)/2)); me.lookAt(V(si, ti, (H + 5)/2)); grp.add(me); }   // the ring
    { const [sg, tg] = E(am, W/2 + 1.2), me = new THREE.Mesh(new THREE.BoxGeometry(Lo*.92, 5, Wd - 2.4), mat(0x2c3a46, .2, .4)); me.position.copy(V(sg, tg, 2.5)); me.lookAt(V(si, ti, 2.5)); grp.add(me); }   // the set-back glass ground floor
    { const p = new THREE.Mesh(new THREE.PlaneGeometry(Lo, 16.4), fm); const [sp, tp] = E(am, -.06); p.position.copy(V(sp, tp, 5.6 + 8.2)); p.lookAt(V(...E(am, -5), 5.6 + 8.2)); grp.add(p); }   // the banded facade
    if (k % 2 === 0){ const [sc2, tc2] = E(am, .4), c = new THREE.Mesh(new THREE.CylinderGeometry(.55, .55, 5, 14), mat(WH)); c.position.copy(V(sc2, tc2, 2.5)); grp.add(c); } }   // the round white columns
  { const lawn = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 3, 40), mat(0x5f8f45, .95)); lawn.position.copy(V(cs, ct, .1)); const ax = V(cs + A - W, ct, 0).distanceTo(V(cs, ct, 0)), az = V(cs, ct + B - W, 0).distanceTo(V(cs, ct, 0)); lawn.scale.set(ax, 1, az); grp.add(lawn);   // (a level courtyard: the ground under it slopes)
    for (const [ds, dt] of [[-10, -40], [8, -25], [-6, -8], [9, 12], [-8, 28], [5, 45], [0, -55], [-3, 58]]){ const tr = new THREE.Mesh(new THREE.IcosahedronGeometry(2.6, 1), mat(0x3f6b33)); tr.position.copy(V(cs + ds, ct + dt, 5)); tr.scale.y = .9; grp.add(tr); const tk = new THREE.Mesh(new THREE.CylinderGeometry(.18, .25, 4, 6), mat(0x7a6a58)); tk.position.copy(V(cs + ds, ct + dt, 2)); grp.add(tk); }   // the green courtyard
    for (const [dt, y] of [[-6, 9.6], [6, 13.7]]){ const br = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), mat(WH)); const a = V(cs - (A - W) - 1, ct + dt, y), b = V(cs + (A - W) + 1, ct + dt, y); br.scale.set(3, 3, a.distanceTo(b)); br.position.copy(a).lerp(b, .5); br.lookAt(b); grp.add(br); } }   // the skybridges
  { const ss = cs + A + 6, st = ct; const mn = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), mat(0x9a8468)); mn.scale.set(.8, 1.2, 5); mn.position.copy(V(ss, st, .6)); mn.lookAt(V(ss + 5, st, .6)); grp.add(mn);
    const sg = new THREE.Mesh(new THREE.PlaneGeometry(4, .7), new THREE.MeshBasicMaterial({ map: labelTex('RAND', '#9a8468', '#d9dcdf', 1024, 180, 150) })); sg.position.copy(V(ss + .42, st, .7)); sg.lookAt(V(ss + 5, st, .7)); grp.add(sg); }   // the stone RAND sign on the Main St lawn
  g.add(grp); mergeStatic(grp); }

export function buildInkWell(g, P3){ const grp = new THREE.Group(), s = 166.1, t = 690.7, y = landH(s, t), R = mulberry(1927);
  const ring = new THREE.Mesh(new THREE.CylinderGeometry(2.6, 2.6, .25, 28, 1, true), new THREE.MeshStandardMaterial({ color: 0x9b958b, roughness: .9, side: THREE.DoubleSide })); ring.position.set(...P3(s, t, y + .1)); grp.add(ring);
  const soil = new THREE.Mesh(new THREE.CircleGeometry(2.6, 28), new THREE.MeshStandardMaterial({ color: 0xb59c7a, roughness: 1, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 })); soil.rotation.x = -Math.PI/2; soil.position.set(...P3(s, t, y + .06)); grp.add(soil);
  const rg = new THREE.IcosahedronGeometry(1, 2), pos = rg.attributes.position; for (let i = 0; i < pos.count; i++){ const X = pos.getX(i), Y = pos.getY(i), Z = pos.getZ(i), k = .9 + .07*Math.sin(5.1*X + 2.3*Y) + .05*Math.cos(4.3*Z - 3.1*X + 1.7*Y); pos.setXYZ(i, X*k, Y*k*(Y < -.3 ? .7 : 1), Z*k); } rg.computeVertexNormals();
  const rock = new THREE.Mesh(rg, new THREE.MeshStandardMaterial({ color: 0x9a5e3e, roughness: .95, flatShading: true })); rock.scale.set(.72, .64, .32); rock.position.set(...P3(s, t, y + .5)); grp.add(rock);
  const face = new THREE.Vector3(...P3(s + 4, t + 1, y + .5));
  rock.lookAt(face);
  const plaque = new THREE.Mesh(new THREE.PlaneGeometry(.56, .4), new THREE.MeshStandardMaterial({ roughness: .5, metalness: .4, map: canvasTex(560, 400, (x, w, h) => { x.fillStyle = '#2c3029'; x.fillRect(0, 0, w, h); x.strokeStyle = '#8f8a62'; x.lineWidth = 6; x.strokeRect(6, 6, w - 12, h - 12);
    x.fillStyle = '#d9c46a'; x.textAlign = 'center'; x.font = 'bold 44px Georgia, serif'; x.fillText('"THE INK WELL"', w/2, 62); x.font = 'bold 32px Georgia, serif'; x.fillText('A Place of Celebration and Pain', w/2, 104);
    x.font = '15px Georgia, serif'; ['The beach near this site between Bay and Bicknell Streets, known by some as', '"the Ink Well," was an important gathering place for African Americans long after', 'racial restrictions on public beaches were abandoned in 1927.', '',
      'African-American groups from Santa Monica, Venice and Los Angeles, as early as the', '1920s to the end of the Jim Crow era in the 1950s, preferred to enjoy the sun and surf', 'here because they encountered less racial harassment than at other Southland beaches.', '',
      'In the 1940s, Nick Gabaldon, a Santa Monica High School student and the first', 'documented black surfer, taught himself how to surf here.'].forEach((l, i) => x.fillText(l, w/2, 146 + i*22)); }, false) }));
  plaque.position.set(...P3(s, t, y + .55)); plaque.lookAt(face); plaque.translateZ(.3); grp.add(plaque);
  const dark = new THREE.MeshStandardMaterial({ color: 0x3d3b2c, roughness: .8 }), base = new THREE.Vector3(...P3(s - 1, t - .7, y + .35)), up = new THREE.Vector3(0, 1, 0);
  for (let k = 0; k < 30; k++){ const L = .7 + R()*.6, c = new THREE.Mesh(new THREE.ConeGeometry(.045, L, 3), dark), a = k/30*TAU*3.1, tl = .2 + R()*1.05, d = new THREE.Vector3(Math.sin(tl)*Math.cos(a), Math.cos(tl), Math.sin(tl)*Math.sin(a));
    c.quaternion.setFromUnitVectors(up, d); c.position.copy(base).addScaledVector(d, L/2); grp.add(c); }
  addSolid(s, t, .8); g.add(grp); mergeStatic(grp); }

export function buildSMB300(g, P3){ const grp = new THREE.Group(), M = {}, mat = (hex, r = .8, m = 0) => M[hex + ':' + r + ':' + m] || (M[hex + ':' + r + ':' + m] = std(hex, r, m));
  const s0 = 735.2, s1 = 762.2, T = -404.2, G = landH((s0 + s1)/2, T) - .1, RD = 0xb3203a;
  const bx = (a, b, c, d, y0, y1, hex) => { const me = new THREE.Mesh(new THREE.BoxGeometry(Math.abs(b - a), y1 - y0, Math.abs(d - c)), mat(hex)); me.position.set(...P3((a + b)/2, (c + d)/2, G + (y0 + y1)/2)); grp.add(me); return me; };
  bx(s0 + .6, s1 - .6, T - .08, T, .3, 3.1, 0x2a3138); for (let s = s0 + .6; s < s1; s += 4.4) bx(s, s + .35, T - .14, T, 0, 3.2, 0x7d807f);   // shop glass between concrete piers
  for (let s = s0 + 1; s < s1 - 3; s += 4.4) bx(s, s + 3.6, T - 1.3, T, 3.2, 4.1, RD);   // the crimson box awnings
  { const c = s1 - 3.5; bx(c - 1.5, c + 1.5, T - .2, T, 3.6, 5.8, RD); const L = ['DESIGN', 'WITHIN', 'REACH'];
    for (let k = 0; k < 3; k++){ const sg = new THREE.Mesh(new THREE.PlaneGeometry(1.6, .42), new THREE.MeshBasicMaterial({ map: labelTex(L[k], '#b3203a', '#ffffff', 512, 136, 92) })); sg.position.set(...P3(c, T - .22, G + 5.2 - k*.5)); sg.rotation.y = Math.PI; grp.add(sg); } }   // the white square logo on its red panel
  g.add(grp); mergeStatic(grp); }

export function buildFourth1500(g, P3){ const grp = new THREE.Group(), M = {}, mat = (hex, r = .85, m = 0) => M[hex + ':' + r + ':' + m] || (M[hex + ':' + r + ':' + m] = std(hex, r, m));
  const S = 786.4, T0 = -195.6, T1 = -186.8, E = -149.8, S1 = 804.6, G = landH(S - 1, T1), cream = 0xd9cba4, glass = 0x3a444c, frame = 0x6f6a5c, dark = 0x23262a;
  const bx = (a, b, c, d, y0, y1, hex) => { const me = new THREE.Mesh(new THREE.BoxGeometry(Math.abs(b - a), y1 - y0, Math.abs(d - c)), typeof hex === 'number' ? mat(hex) : hex); me.position.set(...P3((a + b)/2, (c + d)/2, G + (y0 + y1)/2)); grp.add(me); return me; };
  const carved = new THREE.MeshStandardMaterial({ roughness: .9, map: canvasTex(128, 160, x => { x.fillStyle = '#a3946c'; x.fillRect(0, 0, 128, 160); x.lineCap = 'round';   // made-up scrolls and leaves round a shield
    for (const [off, col, w] of [[3, '#6f6446', 9], [0, '#e3d7b3', 7]]){ x.strokeStyle = x.fillStyle = col; x.lineWidth = w; for (const m of [-1, 1]) for (const y of [30, 80, 130]){ x.beginPath(); x.arc(64 + m*36 + off, y + off, 15, 0, 5); x.stroke(); x.beginPath(); x.arc(64 + m*36 + off, y + off, 4, 0, TAU); x.fill(); } x.beginPath(); x.ellipse(64 + off, 80 + off, 13, 26, 0, 0, TAU); x.fill(); for (const y of [18, 142]){ x.beginPath(); x.ellipse(64 + off, y + off, 16, 8, 0, 0, TAU); x.fill(); } } }, false) });
  const grille = new THREE.MeshStandardMaterial({ roughness: .7, map: canvasTex(128, 64, x => { x.fillStyle = '#4c4f50'; x.fillRect(0, 0, 128, 64); x.strokeStyle = '#9a9c98'; x.lineWidth = 3; for (let k = -64; k < 128; k += 13){ x.beginPath(); x.moveTo(k, 0); x.lineTo(k + 64, 64); x.moveTo(k + 64, 0); x.lineTo(k, 64); x.stroke(); } }, false) });
  // one face of the building: f(u, out) gives [s, t], u along the wall and out toward the street
  const face = (along, ds, dt) => { const box = (u0, u1, o0, o1, y0, y1, m) => along === 't' ? bx(ds((u0 + u1)/2) - o1, ds((u0 + u1)/2) - o0, u0, u1, y0, y1, m) : bx(u0, u1, dt - o1, dt - o0, y0, y1, m);
    const win = (c, w, y0, y1) => { box(c - w/2 - .08, c + w/2 + .08, 0, .05, y0 - .08, y1 + .08, frame); box(c - w/2, c + w/2, 0, .08, y0, y1, glass); box(c - .03, c + .03, .06, .11, y0, y1, frame); for (let y = y0 + .7; y < y1 - .3; y += .7) box(c - w/2, c + w/2, .06, .1, y, y + .04, frame); };
    return { box, win, panel: (c, w, y0, y1) => box(c - w/2, c + w/2, 0, .14, y0, y1, carved) }; };
  const shop = (F, u0, u1, n) => { const w = (u1 - u0)/n; for (let k = 0; k < n; k++){ const a = u0 + k*w + .25, b = u0 + (k + 1)*w - .25; F.box(a, b, 0, .06, .5, 3.1, glass); F.box(a, b, 0, .1, 0, .5, dark); F.box(a, b, 0, .1, 3.3, 4.5, grille); F.box(a, b, .1, 1.3, 2.95, 3.1, dark); F.box(a, b, .1, .75, 3.1, 3.3, dark); F.box((a + b)/2 - .04, (a + b)/2 + .04, .04, .1, .5, 3.1, dark); } };
  // the corner tower: above the wing on three sides
  bx(S, S1, T0, T1, 11.1, 14.4, cream); bx(S + .3, S1 - .3, T0 + .3, T1 - .3, 14.4, 14.6, 0xb9b2a2);
  for (const [F, u0, u1, n] of [[face('t', () => S, 0), T0, T1, 2], [face('s', 0, T0), S, S1, 4]]){ const w = (u1 - u0 - 1.4)/n; shop(F, u0 + .7, u1 - .7, n);
    for (let k = 0; k < n; k++){ const c = u0 + .7 + (k + .5)*w; for (const d of [-.85, .85]){ for (const [y0, y1] of [[5.9, 7.5], [8.9, 10.5], [11.9, 13.2]]) F.win(c + d, 1.15, y0, y1); for (const [y0, y1] of [[4.8, 5.7], [7.65, 8.75], [10.65, 11.75], [13.3, 14.1]]) F.panel(c + d, 1.2, y0, y1); }
      F.box(c - .14, c + .14, 0, .22, 4.7, 14.2, cream); }
    for (let k = 0; k <= n; k++){ const c = u0 + .7 + k*w; F.box(Math.max(u0, c - .4), Math.min(u1, c + .4), 0, .3, 0, 14.5, cream); } }
  // the wing down 4th
  { const wall = t => 786.8 + (t - T1)/37.2*.4, F = face('t', wall, 0), n = 11, w = (E - T1 - 1)/n; for (let t = T1; t < E - .1; t += 3.7) F.box(t, Math.min(E, t + 3.7), -.05, .14, 5.5, 5.75, cream);   // (the wall runs at a slight angle)
    for (let k = 0; k < n; k++){ const c = T1 + .5 + (k + .5)*w; F.win(c, 1.25, 5.95, 8.35); F.panel(c, 1.3, 8.5, 9.6); for (const d of [-.32, .32]) F.panel(c + d, .5, 10.15, 10.6); F.box(c - .8, c + .8, 0, .08, 9.95, 10.02, cream); }
    const mid = T1 + .5 + 5.5*w; shop(F, T1 + .5, mid - 1.7, 4); shop(F, mid + 1.7, E - .5, 4);
    F.box(mid - 1.5, mid + 1.5, 0, .12, 0, 5.4, carved); F.box(mid - .95, mid + .95, .05, .2, 0, 3.2, dark); F.box(mid - .8, mid + .8, .18, .24, .1, 3, glass);   // the middle doorway in its carved surround
    for (let t = T1 + .2; t < E - .1; t += .36){ const c = new THREE.Mesh(new THREE.CylinderGeometry(.17, .17, .7, 6), mat(0x9a4a34)); c.rotation.z = Math.PI/2 - .4; const p = P3(wall(t) - .05, t, G + 11.3); c.position.set(...p); grp.add(c); } }   // the red tiles along the top
  g.add(grp); mergeStatic(grp); }

export function buildTarget420(g, P3){ const B = CITY.bldgs.find(b => b.box && Math.abs(b.box[0] - TARGET420[0].s) < 1.2 && Math.abs(b.box[1] - TARGET420[0].t0) < 1.2); if (!B) return;
  const grp = new THREE.Group(), M = {}, mat = (hex, r = .8, m = 0) => M[hex + ':' + r + ':' + m] || (M[hex + ':' + r + ':' + m] = std(hex, r, m));
  const W0 = 838.4, S = 884.05, T = -195.55, TS = -156.2, TOP = B.top, CAN = TOP - 3.3, RED = 0xc8102e, alu = 0xb9bdc0, glass = 0x2f3a42, gl = (s, t) => landH(s, t) - .15;
  const bx = (a, b, c, d, y0, y1, m) => { const me = new THREE.Mesh(new THREE.BoxGeometry(Math.abs(b - a), y1 - y0, Math.abs(d - c)), typeof m === 'number' ? mat(m) : m); me.position.set(...P3((a + b)/2, (c + d)/2, (y0 + y1)/2)); grp.add(me); return me; };
  const tex = (w, h, draw, rx, ry) => { const t = canvasTex(w, h, draw); t.repeat.set(rx, ry); return new THREE.MeshStandardMaterial({ map: t, roughness: .85 }); };
  const planks = len => tex(256, 64, x => { x.fillStyle = '#3e2c22'; x.fillRect(0, 0, 256, 64); for (let y = 0; y < 64; y += 8){ x.fillStyle = (y/8) % 2 ? '#47342a' : '#34251c'; x.fillRect(0, y, 256, 7); x.fillStyle = '#261a13'; x.fillRect(0, y + 7, 256, 1); } }, len/4, 1);
  const brick = (len, h) => tex(128, 64, x => { x.fillStyle = '#5e4a3c'; x.fillRect(0, 0, 128, 64); for (let r = 0; r < 8; r++) for (let k = -1; k < 4; k++){ x.fillStyle = ['#7d6250', '#86695a', '#755b49'][(r + k*2 + 9) % 3]; x.fillRect(k*32 + (r % 2)*16 + 1, r*8 + 1, 30, 6); } }, len/2, h/.8);
  // Broadway: red below the gray canopy, aluminum-framed windows, dark brown wood planks above with the white bullseye
  bx(W0, S, T - .1, T, gl(W0, T) - .3, CAN, RED);
  const win = (a, b, n) => { const y0 = gl((a + b)/2, T) + .45, w = (b - a)/n; bx(a, b, T - .16, T - .1, y0, CAN - .25, glass); for (let k = 0; k <= n; k++) bx(a + k*w - .06, a + k*w + .06, T - .22, T - .1, y0, CAN - .25, alu); for (const y of [y0, CAN - .25]) bx(a - .06, b + .06, T - .22, T - .1, y - .06, y + .06, alu); };
  win(876, 882.2, 2); win(882.5, S - .15, 1); win(871.6, 874.4, 1); win(859.5, 864.5, 2); win(846, 851, 2);
  bx(W0, S + .9, T - .95, T, CAN, CAN + .8, 0x8d9297); bx(W0, S + .9, T - .97, T, CAN - .02, CAN, 0x6b7075);   // the gray canopy, round the corner
  bx(W0, S, T - .16, T, CAN + .8, TOP + .2, planks(S - W0));
  const ring = (bg, fg) => canvasTex(256, 256, x => { x.clearRect(0, 0, 256, 256); x.fillStyle = fg; x.beginPath(); x.arc(128, 128, 124, 0, TAU); x.fill(); x.fillStyle = bg; x.beginPath(); x.arc(128, 128, 84, 0, TAU); x.fill(); x.fillStyle = fg; x.beginPath(); x.arc(128, 128, 42, 0, TAU); x.fill(); }, false);
  const plane = (w, h, map, s, t, y, ry) => { const p = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map, transparent: true })); p.position.set(...P3(s, t, y)); p.rotation.y = ry; grp.add(p); };
  plane(1.9, 1.9, ring('#3e2c22', '#f4f4f2'), 875, T - .19, (CAN + .8 + TOP)/2, Math.PI);
  // 5th Street: the glass doors at the corner, a red panel with the bullseye, then brown brick; "target" in white letters over the doors
  const d0 = T, d1 = T + 5.2, r1 = d1 + 2.7, gy = gl(S, T + 3);
  bx(S, S + .08, d0, d1, gy, CAN, glass); for (const t of [d0 + .1, d0 + 1.4, d0 + 2.5, d0 + 3.6, d1 - .1]) bx(S, S + .16, t - .06, t + .06, gy, CAN, alu); bx(S, S + .16, d0, d1, CAN - .35, CAN - .25, alu); bx(S, S + .16, d0, d1, gy, gy + .1, alu);
  bx(S - .1, S + .05, d1, r1, gy - .2, CAN, RED); plane(1.8, 1.8, ring('#c8102e', '#f4f4f2'), S + .07, (d1 + r1)/2, gy + 1.7, Math.PI/2);
  bx(S - .1, S + .06, r1, TS, gl(S, TS) - .3, TOP + .2, brick(TS - r1, 7));
  bx(S - .1, S + .06, d0, r1, CAN + .8, TOP + .2, brick(r1 - d0, 2.4)); bx(S, S + .9, d0, r1, CAN, CAN + .8, 0x8d9297);
  plane(4.2, 1.3, canvasTex(512, 160, x => { x.clearRect(0, 0, 512, 160); x.fillStyle = '#f7f7f5'; x.font = 'bold 128px Helvetica, Arial, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('target', 256, 84); }, false, true), S + .08, d0 + 2.6, (CAN + .8 + TOP)/2 + .05, Math.PI/2);
  g.add(grp); mergeStatic(grp); }

export function buildPark500(g, P3){ const grp = new THREE.Group(), M = {}, mat = (hex, r = .8, m = 0) => M[hex + ':' + r + ':' + m] || (M[hex + ':' + r + ':' + m] = std(hex, r, m));
  const { s1: S1, t0: T0, t1: T1, bars: BARS, pod: POD, fh: FH, n: NF } = PARK500, sW = t => lerp(910.2, 908.6, (t - T0)/(T1 - T0)), white = 0xefefec, teal = 0x4d8f8c, dark = 0x34383b, G0 = landH(sW(T0), T0) - .1;
  const bx = (a, b, c, d, y0, y1, m, ry = 0) => { const me = new THREE.Mesh(new THREE.BoxGeometry(Math.abs(b - a), y1 - y0, Math.abs(d - c)), typeof m === 'number' ? mat(m, m === teal ? .25 : .8, m === teal ? .3 : 0) : m); me.position.set(...P3((a + b)/2, (c + d)/2, (y0 + y1)/2)); if (ry) me.rotation.y = ry; grp.add(me); return me; };
  const fins = (len, h) => { const t = canvasTex(64, 64, x => { x.fillStyle = '#2b2e31'; x.fillRect(0, 0, 64, 64); x.fillStyle = '#5c6165'; for (let k = 0; k < 64; k += 8) x.fillRect(k, 0, 3, 64); x.fillStyle = '#3f6e6c'; x.fillRect(0, 14, 64, 30); for (let k = 0; k < 64; k += 8) { x.fillStyle = '#5c6165'; x.fillRect(k, 14, 3, 30); } }); t.repeat.set(len/1.6, h/FH); return new THREE.MeshStandardMaterial({ map: t, roughness: .6 }); };
  const top = G0 + POD + FH*(NF - 1);
  // the podium: shops all along 5th and Broadway behind glass, under a white soffit
  bx(sW((T0 + T1)/2) + .15, S1 - .15, T0 + .15, T1 - .15, G0 - .3, G0 + POD, 0x3a464a);
  bx(sW(T0) - .6, S1, T0 - .6, T0 + .2, G0 + POD - .7, G0 + POD + .2, white);
  for (let u = sW(T0) + .4; u < S1 - 1; u += 3.1){ bx(u, u + 3, T0 - .02, T0 + .1, G0 + .35, G0 + 4.2, 0x2b3a42); bx(u + 3, u + 3.1, T0 - .08, T0 + .1, G0, G0 + 4.4, 0x8d949a); }   // shop glass along Broadway
  for (let u = T0 + .4; u < T1 - 1; u += 3.1){ const w = sW(u + 1.5); bx(w - .02, w + .1, u, u + 3, G0 + .35, G0 + 4.2, 0x2b3a42); bx(w - .08, w + .1, u + 3, u + 3.1, G0, G0 + 4.4, 0x8d949a); }   // and along 5th
  for (let k = 0; k < 6; k++){ const a = T0 + k*(T1 - T0)/6, b = a + (T1 - T0)/6; bx(sW((a + b)/2) - .6, sW((a + b)/2) + .2, a, b, G0 + POD - .7, G0 + POD + .2, white); }
  // the four bars, end-on to 5th St; their north and street faces white and faceted round green glass, their south faces dark louvers
  BARS.forEach(([a, b], i) => { const w0 = sW((a + b)/2), y0 = G0 + POD;
    bx(w0 + 1.3, S1 - 1.3, a + 1.3, b - 1.3, y0, top, white);
    // the south face (toward the next courtyard, or Colorado): dark fins and glass, a gray shelf at every floor
    bx(w0 + 1.3, S1 - 1.3, b - 1.42, b - 1.3, y0, top, fins(S1 - w0 - 2.6, top - y0)); for (let k = 0; k < NF - 1; k++) bx(w0 + 1, S1 - 1, b - 1.3, b - .45, y0 + k*FH - .12, y0 + k*FH + .05, 0x5a5f62);
    bx(w0 + 1, S1 - 1, b - 1.3, b - .45, top - .1, top + .4, 0x5a5f62);
    // the white faceted faces: each bay's floor slab and side fin turned a little, alternating floor by floor, over teal glass
    const face = (u0, u1, at, out, axis) => { const n = Math.max(2, Math.round((u1 - u0)/4.6)), w = (u1 - u0)/n;
      for (let j = 0; j < n; j++) for (let k = 0; k < NF - 1; k++){ const c = u0 + (j + .5)*w, y = y0 + k*FH, ph = (j + k) % 2 ? 1 : -1, d = .75, yaw = ph*.2;
        const P = (u, o) => axis === 's' ? [u, at + out*o] : [at + out*o, u];
        const box = (uu, oo, sw, sd, yy0, yy1, m) => { const [s, t] = P(uu, oo); const [ds, dt] = axis === 's' ? [sw, sd] : [sd, sw]; bx(s - ds/2, s + ds/2, t - dt/2, t + dt/2, yy0, yy1, m, yaw); };
        box(c, 1.3 - .06, w - .3, .1, y + .3, y + FH - .25, teal);
        box(c, d, w + .25, 1.25, y + FH - .2, y + FH + .05, white);
        box(c - ph*(w/2), d, .25, 1.25, y + .05, y + FH - .2, white);
        box(c, d + .55, w - .2, .05, y + FH + .05 - FH, y + 1.1, 0x9fc2c0); } };
    face(a + 1.3, b - 1.3, w0 + 1.3, -1, 't'); face(a + 1.3, b - 1.3, S1 - 1.3, 1, 't'); face(w0 + 1.3, S1 - 1.3, a + 1.3, -1, 's');
    // the roof: white edge, rooftop garden, and solar panels on a steel frame
    bx(w0 + 1.2, S1 - 1.2, a + 1.2, b - 1.2, top, top + .5, white);
    bx(w0 + 2, S1 - 2, a + 2, b - 2, top + .5, top + .65, i === 0 ? 0x6f9a4c : 0x8a8f86);
    for (let s = w0 + 5; s < S1 - 6; s += 5.2) for (let t = a + 4; t < b - 4; t += 4.2){ bx(s, s + 4.6, t, t + 3.6, top + 3.2, top + 3.3, 0x1c2a3c); }
    for (let s = w0 + 5; s < S1 - 5; s += 10.4) for (const t of [a + 4, b - 4]) bx(s - .1, s + .1, t - .1, t + .1, top + .5, top + 3.2, 0x2a2d30);
    // the courtyard behind it: planted, with a few trees
    if (i < BARS.length - 1){ const c0 = b, c1 = BARS[i + 1][0]; bx(w0 + 1, S1 - 1, c0 - 1.3, c1 + 1.3, y0, y0 + .5, 0x6d8c4a);
      for (let s = w0 + 7; s < S1 - 4; s += 11){ const tc = (c0 + c1)/2 + ((s|0) % 3 - 1)*2; bx(s - .15, s + .15, tc - .15, tc + .15, y0 + .5, y0 + 3, 0x6b5a46); const cr = new THREE.Mesh(new THREE.IcosahedronGeometry(2.2, 1), mat(0x4f7a3a, .9)); cr.position.set(...P3(s, tc, y0 + 4)); cr.scale.y = .7; grp.add(cr); } } });
  g.add(grp); mergeStatic(grp); }

export function buildBway600(g, P3){ const L = BWAY600[0], B = CITY.bldgs.find(b => b.box && Math.abs(b.box[0] - L.s) < 1.2 && Math.abs(b.box[1] - L.t0) < 1.2); if (!B) return;
  const grp = new THREE.Group(), P = B.p, cs = P.reduce((a, q) => a + q[0], 0)/P.length, ct = P.reduce((a, q) => a + q[1], 0)/P.length, H = B.top - B.base;
  const grid = (len, h) => { const t = canvasTex(64, 128, x => { const gr = x.createLinearGradient(0, 0, 64, 128); gr.addColorStop(0, '#3a4a5a'); gr.addColorStop(.6, '#141a21'); gr.addColorStop(1, '#222b35'); x.fillStyle = gr; x.fillRect(0, 0, 64, 128); x.fillStyle = '#525b63'; x.fillRect(0, 0, 64, 4); x.fillRect(0, 0, 3, 128); x.fillRect(31, 0, 2, 128); }); t.repeat.set(len/3, h/3.4); return new THREE.MeshStandardMaterial({ map: t, roughness: .12, metalness: .55 }); };
  for (let k = 0; k < P.length; k++){ const A = P[k], C = P[(k + 1) % P.length], ds = C[0] - A[0], dt = C[1] - A[1], len = Math.hypot(ds, dt); if (len < 1) continue;
    let ns = dt/len, nt = -ds/len; if (((A[0] + C[0])/2 - cs)*ns + ((A[1] + C[1])/2 - ct)*nt < 0){ ns = -ns; nt = -nt; }
    const y0 = landH((A[0] + C[0])/2, (A[1] + C[1])/2) - .2, y1 = B.top + .4, me = new THREE.Mesh(new THREE.BoxGeometry(len, y1 - y0, .06), grid(len, y1 - y0));
    me.position.set(...P3((A[0] + C[0])/2 + ns*.05, (A[1] + C[1])/2 + nt*.05, (y0 + y1)/2)); me.rotation.y = Math.atan2(nt, ns) - Math.PI/2; grp.add(me); }
  g.add(grp); mergeStatic(grp); }

export function buildOceanView(g, P3){ const grp = new THREE.Group(), O = OCEANVIEW;
  const ground = (m, off) => Object.assign(m, { side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: off, polygonOffsetUnits: off });
  const flat = (P, m, lift, uv) => { const v = [], tri = uv ? [[0, 1, 2], [0, 2, 3]] : THREE.ShapeUtils.triangulateShape(P.map(([s, t]) => new THREE.Vector2(s, t)), []);
    for (const [s, t] of P) v.push(...P3(s, t, landH(s, t) + lift)); const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); if (uv) geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    geo.setIndex(tri.flat()); geo.computeVertexNormals(); grp.add(new THREE.Mesh(geo, m)); };
  const post = std(0x3a3e40, .5, .5), net = new THREE.MeshStandardMaterial({ color: 0x1d1f20, roughness: .8, transparent: true, opacity: .5, depthWrite: false }), white = std(0xf2f1ec, .6);
  const bar = (A, B, y0, y1, w, m) => { const a = P3(A[0], A[1], 0), b = P3(B[0], B[1], 0), L = Math.hypot(b[0] - a[0], b[2] - a[2]), me = new THREE.Mesh(new THREE.BoxGeometry(L, y1 - y0, w), m); me.position.set((a[0] + b[0])/2, (y0 + y1)/2, (a[2] + b[2])/2); me.rotation.y = -Math.atan2(b[2] - a[2], b[0] - a[0]); grp.add(me); };
  const pole = (s, t, y0, y1, m = post) => { const me = new THREE.Mesh(new THREE.BoxGeometry(.09, y1 - y0, .09), m); me.position.set(...P3(s, t, (y0 + y1)/2)); grp.add(me); };
  const lerp2 = (A, B, f) => [A[0] + (B[0] - A[0])*f, A[1] + (B[1] - A[1])*f];
  // a court on its four corners, the texture's long side along the court's long side
  const court = (Q, m) => { const d01 = Math.hypot(Q[1][0] - Q[0][0], Q[1][1] - Q[0][1]), d12 = Math.hypot(Q[2][0] - Q[1][0], Q[2][1] - Q[1][1]), P = d01 < d12 ? Q : [Q[1], Q[2], Q[3], Q[0]];
    flat(P, m, .2, [0, 0, 1, 0, 1, 1, 0, 1]); return P; };
  const tex = (w, h, bg, draw) => ground(new THREE.MeshStandardMaterial({ roughness: .9, map: canvasTex(w, h, (x) => { x.fillStyle = bg; x.fillRect(0, 0, w, h); x.strokeStyle = '#f4f4f0'; x.lineWidth = 4; x.strokeRect(2, 2, w - 4, h - 4); draw(x); }, false) }), -3);
  const tennis = tex(256, 556, '#2f6d8c', x => { const w = 256, h = 556, sx = 1.37/10.97*w, sy = 5.485/23.77*h; x.beginPath(); x.moveTo(sx, 0); x.lineTo(sx, h); x.moveTo(w - sx, 0); x.lineTo(w - sx, h); x.moveTo(sx, sy); x.lineTo(w - sx, sy); x.moveTo(sx, h - sy); x.lineTo(w - sx, h - sy); x.moveTo(w/2, sy); x.lineTo(w/2, h - sy); x.stroke(); });
  for (const Q of O.tennis){ const P = court(Q, tennis), A = lerp2(P[0], P[3], .5), B = lerp2(P[1], P[2], .5), dA = [A[0] - B[0], A[1] - B[1]], L = Math.hypot(...dA), e = [dA[0]/L*.9, dA[1]/L*.9], A2 = [A[0] + e[0], A[1] + e[1]], B2 = [B[0] - e[0], B[1] - e[1]], gy = landH(...A) + .2;
    bar(A2, B2, gy + .05, gy + .95, .03, net); bar(A2, B2, gy + .92, gy + 1, .05, white); pole(...A2, gy, gy + 1.07); pole(...B2, gy, gy + 1.07); }
  // the basketball court: a hoop on a pole at each end
  { const ball = tex(270, 500, '#6b7e8f', x => { const w = 270, h = 500; x.beginPath(); x.moveTo(0, h/2); x.lineTo(w, h/2); x.stroke(); x.beginPath(); x.arc(w/2, h/2, 36, 0, TAU); x.stroke(); for (const y of [0, h]){ x.strokeRect(w/2 - 49, y === 0 ? 0 : h - 116, 98, 116); x.beginPath(); x.arc(w/2, y === 0 ? 30 : h - 30, 135, y === 0 ? 0 : Math.PI, y === 0 ? Math.PI : TAU); x.stroke(); } });
    const P = court(O.ball, ball), gy = landH(...P[0]) + .2;
    for (const [a, b, c, d] of [[P[0], P[1], P[3], P[2]], [P[3], P[2], P[0], P[1]]]){ const m = lerp2(a, b, .5), m2 = lerp2(c, d, .5), dir = [m2[0] - m[0], m2[1] - m[1]], L = Math.hypot(...dir), u = [dir[0]/L, dir[1]/L], at = f => [m[0] + u[0]*f, m[1] + u[1]*f];
      pole(...at(-.6), gy, gy + 3.3); const bb = at(.6), bw = [-u[1]*.9, u[0]*.9]; bar([bb[0] - bw[0], bb[1] - bw[1]], [bb[0] + bw[0], bb[1] + bw[1]], gy + 2.75, gy + 3.8, .05, white); bar(at(-.6), at(.6), gy + 3.2, gy + 3.3, .08, post);
      const rim = new THREE.Mesh(new THREE.TorusGeometry(.23, .02, 6, 16), std(0xd2562a, .5, .4)); rim.rotation.x = Math.PI/2; rim.position.set(...P3(...at(.95), gy + 3.05)); grp.add(rim); } }
  // round each pair of courts: dark green paving and a chain-link fence 3.6 m tall, with a gate on the side toward the middle of the park
  const hard = ground(std(0x2e5a40, .9), -2);
  const chain = new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, transparent: true, alphaTest: .25, metalness: .5, roughness: .5, map: canvasTex(64, 64, (x, w, h) => { x.clearRect(0, 0, w, h); x.strokeStyle = 'rgba(70,74,76,1)'; x.lineWidth = 3; for (let k = -1; k < 3; k++){ x.beginPath(); x.moveTo(k*w/2, 0); x.lineTo(k*w/2 + w/2, h); x.moveTo(k*w/2 + w/2, 0); x.lineTo(k*w/2, h); x.stroke(); } }) });
  const paveIn = P => { const v = [], S = P.map(q => q[0]), T = P.map(q => q[1]), st = 1.5; for (let s = Math.min(...S); s < Math.max(...S); s += st) for (let t = Math.min(...T); t < Math.max(...T); t += st){ if (!inPoly(P, s + st/2, t + st/2)) continue;
      const c = [[s, t], [s + st, t], [s + st, t + st], [s, t + st]].map(([a, b]) => P3(a, b, landH(a, b) + .05)); v.push(...c[0], ...c[1], ...c[2], ...c[0], ...c[2], ...c[3]); }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); geo.computeVertexNormals(); grp.add(new THREE.Mesh(geo, hard)); };
  for (const P of O.yards){ paveIn(P); const H = 3.6; let gi = 0, best = 1e9; for (let k = 0; k < P.length; k++){ const A = P[k], B = P[(k + 1) % P.length], L = Math.hypot(B[0] - A[0], B[1] - A[1]), m = lerp2(A, B, .5), d = Math.hypot(m[0] - O.mid[0], m[1] - O.mid[1]); if (L > 8 && d < best){ best = d; gi = k; } }
    for (let k = 0; k < P.length; k++){ const A = P[k], B = P[(k + 1) % P.length], L = Math.hypot(B[0] - A[0], B[1] - A[1]); if (L < .5) continue; const gate = k === gi ? lerp2(A, B, .5) : null;
      const seg = (a, b) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), y0 = landH(...a) + .05, y1 = landH(...b) + .05, pa = P3(a[0], a[1], y0), pb = P3(b[0], b[1], y1), geo = new THREE.BufferGeometry();
        geo.setAttribute('position', new THREE.Float32BufferAttribute([...pa, ...pb, pb[0], y1 + H, pb[2], pa[0], y0 + H, pa[2]], 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, l/.6, 0, l/.6, H/.6, 0, H/.6], 2)); geo.setIndex([0, 1, 2, 0, 2, 3]); geo.computeVertexNormals(); grp.add(new THREE.Mesh(geo, chain));
        for (let u = 0; u <= l + .01; u += l/Math.max(1, Math.ceil(l/3))){ const q = lerp2(a, b, u/l); pole(...q, landH(...q), landH(...q) + H + .05); }
        for (let u = .6; u < l; u += 1.2) addSolid(...lerp2(a, b, u/l), .45); };
      if (gate){ const f = 1.3/L; seg(A, lerp2(A, B, .5 - f)); seg(lerp2(A, B, .5 + f), B); } else seg(A, B); } }
  g.add(grp); mergeStatic(grp); }

export function buildFCCS(g, P3){ const L = FCCS[0], B = CITY.bldgs.find(b => b.box && Math.abs(b.box[0] - L.s) < 1.2 && Math.abs(b.box[1] - L.t0) < 1.2); if (!B) return;
  const grp = new THREE.Group(), M = {}, mat = (hex, r = .85) => M[hex + ':' + r] || (M[hex + ':' + r] = std(hex, r)), Y = B.top - B.h + L.ht, white = 0xf3efe6, tile = 0xb5532f, wood = 0x4a2e22;
  const bx = (a, b, c, d, y0, y1, hex) => { const me = new THREE.Mesh(new THREE.BoxGeometry(Math.abs(b - a), y1 - y0, Math.abs(d - c)), typeof hex === 'number' ? mat(hex) : hex); me.position.set(...P3((a + b)/2, (c + d)/2, (y0 + y1)/2)); grp.add(me); return me; };
  // a red tile gable roof over a wing: eaves at y, ridge `rise` higher, along s or t, overhanging .45
  const gable = (s0, s1, t0, t1, y, rise, alongS) => { const o = .45, a = s0 - o, b = s1 + o, c = t0 - o, d = t1 + o, v = [], q = (...P) => { const V = P.map(([s, t, h]) => P3(s, t, h)); v.push(...V[0], ...V[1], ...V[2], ...V[0], ...V[2], ...V[3]); }, tri = (...P) => P.forEach(([s, t, h]) => v.push(...P3(s, t, h)));
    if (alongS){ const m = (c + d)/2; q([a, c, y], [b, c, y], [b, m, y + rise], [a, m, y + rise]); q([a, d, y], [a, m, y + rise], [b, m, y + rise], [b, d, y]); tri([a, c, y], [a, m, y + rise], [a, d, y]); tri([b, c, y], [b, d, y], [b, m, y + rise]); }
    else { const m = (a + b)/2; q([a, c, y], [m, c, y + rise], [m, d, y + rise], [a, d, y]); q([b, c, y], [b, d, y], [m, d, y + rise], [m, c, y + rise]); tri([a, c, y], [b, c, y], [m, c, y + rise]); tri([a, d, y], [m, d, y + rise], [b, d, y]); }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); geo.computeVertexNormals(); const me = new THREE.Mesh(geo, Object.assign(mat(tile, .9), { side: THREE.DoubleSide })); grp.add(me); };
  gable(908.8, 934.8, -647.4, -634.2, Y, 1.9, true); gable(908.8, 920, -664.6, -647.4, Y, 1.9, false); gable(920, 934.6, -664.4, -656.4, Y - .4, 1.5, true);
  // tall dark wood arched windows: a picture on each street wall
  const archTex = canvasTex(128, 256, x => { x.clearRect(0, 0, 128, 256); x.fillStyle = '#4a2e22'; x.beginPath(); x.moveTo(4, 256); x.lineTo(4, 64); x.arc(64, 64, 60, Math.PI, 0); x.lineTo(124, 256); x.fill(); x.fillStyle = '#26303a'; x.beginPath(); x.moveTo(16, 244); x.lineTo(16, 64); x.arc(64, 64, 48, Math.PI, 0); x.lineTo(112, 244); x.fill(); x.fillStyle = '#4a2e22'; x.fillRect(61, 16, 6, 230); for (const y of [100, 160]) x.fillRect(16, y, 96, 5); }, false);
  const arch = new THREE.MeshStandardMaterial({ map: archTex, transparent: true, alphaTest: .4, roughness: .6 });
  const pane = (s, t, y, ry, w = 1.3, h = 2.6) => { const p = new THREE.Mesh(new THREE.PlaneGeometry(w, h), arch); p.position.set(...P3(s, t, y)); p.rotation.y = ry; grp.add(p); };
  const gy = s => landH(s, -634) + .1;
  for (const s of [912, 915.5, 926, 929.5]) pane(s, -633.94, gy(s) + 1.75, 0);   // on Arizona
  for (const t of [-637.5, -641, -652, -656, -660]) pane(908.68, t, landH(909, t) + 1.85, -Math.PI/2);   // on 5th
  // on 5th, the taller middle with the curved Mission parapet over the doors, READING ROOM over them
  { const t0 = -650.6, t1 = -644, gs = 908.6, y0 = landH(gs, (t0 + t1)/2) - .1, mid = (t0 + t1)/2, v = [], N = 14, top = Y + 2.6;
    bx(gs - .3, gs + 1.2, t0, t1, y0, Y + .6, white); for (let k = 0; k < N; k++){ const a = k/N, b = (k + 1)/N, h = f => Y + .6 + (top - Y - .6)*Math.pow(Math.sin(f*Math.PI), .6); bx(gs - .3, gs + 1.2, lerp(t0, t1, a), lerp(t0, t1, b), Y + .6, h((a + b)/2), white); }
    bx(gs - .34, gs - .28, mid - 1.1, mid + 1.1, y0, y0 + 2.7, wood); pane(gs - .36, mid, Y + 1.1, -Math.PI/2, .9, 1.4);
    const sg = new THREE.Mesh(new THREE.PlaneGeometry(2.6, .45), new THREE.MeshBasicMaterial({ map: canvasTex(512, 88, x => { x.clearRect(0, 0, 512, 88); x.fillStyle = '#3a2a22'; x.font = '600 54px Georgia, serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('Reading Room', 256, 46); }, false, true), transparent: true }));
    sg.position.set(...P3(gs - .36, mid, y0 + 3.05)); sg.rotation.y = -Math.PI/2; grp.add(sg); }
  // the church's name along the Arizona wall
  { const sg = new THREE.Mesh(new THREE.PlaneGeometry(8.5, .5), new THREE.MeshBasicMaterial({ map: canvasTex(1024, 60, x => { x.clearRect(0, 0, 1024, 60); x.fillStyle = '#2a2a2a'; x.font = '44px Georgia, serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('First Church of Christ, Scientist, Santa Monica', 512, 32); }, false, true), transparent: true }));
    sg.position.set(...P3(921, -633.92, Y - .7)); grp.add(sg); }
  // the courtyard: an olive tree and the blue-tiled fountain
  { const s = 925, t = -651.5, y = landH(s, t); bx(s - 1.3, s + 1.3, t - .9, t + .9, y, y + .55, 0xc98a4b); bx(s - 1.1, s + 1.1, t - .7, t + .7, y + .5, y + .56, 0x2f6fa8);
    const tr = new THREE.Mesh(new THREE.CylinderGeometry(.12, .18, 2.4, 6), mat(0x6b5a46)); tr.position.set(...P3(s + 3.5, t - 2, y + 1.2)); grp.add(tr);
    const cr = new THREE.Mesh(new THREE.IcosahedronGeometry(1.7, 1), mat(0x7d8f5a, .95)); cr.scale.y = .75; cr.position.set(...P3(s + 3.5, t - 2, y + 3)); grp.add(cr); }
  g.add(grp); mergeStatic(grp); }

export function buildMural710(g, P3){ const L = MURAL710[0], B = CITY.bldgs.find(b => b.box && Math.abs(b.box[0] - L.s) < 1.2 && Math.abs(b.box[1] - L.t0) < 1.2); if (!B) return;
  const y0 = B.top - B.h, H = B.h, t0 = 12.1, t1 = 47.6, W = t1 - t0;
  // the mural: yellow, black diagonals, big white arms and hands reaching in from both sides, doves, the words low at the south end
  const tex = canvasTex(2048, 588, (x, w, h) => { x.fillStyle = '#f1c230'; x.fillRect(0, 0, w, h); x.lineJoin = 'round'; x.lineCap = 'round';
    const band = (ax, ay, bx, by, wd) => { x.strokeStyle = '#111'; x.lineWidth = wd + 22; x.beginPath(); x.moveTo(ax, ay); x.lineTo(bx, by); x.stroke(); x.strokeStyle = '#f4f2ec'; x.lineWidth = wd; x.stroke(); };
    const hand = (cx, cy, a, r) => { x.save(); x.translate(cx, cy); x.rotate(a); x.fillStyle = '#f4f2ec'; x.strokeStyle = '#111'; x.lineWidth = 9;
      x.beginPath(); x.ellipse(0, 0, r, r*.8, 0, 0, TAU); x.fill(); x.stroke(); for (let k = 0; k < 4; k++){ x.beginPath(); x.ellipse(r*1.25, (k - 1.5)*r*.42, r*.55, r*.17, 0, 0, TAU); x.fill(); x.stroke(); }
      x.beginPath(); x.ellipse(r*.2, -r*.95, r*.5, r*.17, -.9, 0, TAU); x.fill(); x.stroke(); x.restore(); };
    x.fillStyle = '#111'; for (const [a, b] of [[180, 520], [760, 1080], [1420, 1700]]){ x.beginPath(); x.moveTo(a, 0); x.lineTo(a + 70, 0); x.lineTo(b + 70, h); x.lineTo(b, h); x.fill(); }
    const arms = [[-40, 80, 560, 300, 0.5], [-40, 560, 520, 340, -.4], [1020, -40, 700, 300, 2.3], [1260, h + 40, 860, 330, -2.3], [1180, -40, 1480, 280, .8], [1880, 560, 1560, 320, -2.4]];
    for (const [ax, ay, bx, by] of arms) band(ax, ay, bx, by, 70);
    for (const [, , bx, by, a] of arms) hand(bx, by, a, 46);
    x.fillStyle = '#fbf6e6'; for (let k = 0; k < 26; k++){ const px = (k*277) % 1900 + 60, py = (k*131) % 480 + 40; x.beginPath(); x.moveTo(px - 16, py - 8); x.quadraticCurveTo(px - 6, py - 2, px, py + 6); x.quadraticCurveTo(px + 6, py - 2, px + 16, py - 8); x.quadraticCurveTo(px + 4, py + 2, px, py + 12); x.quadraticCurveTo(px - 4, py + 2, px - 16, py - 8); x.fill(); }
    x.fillStyle = '#111'; x.font = 'bold 30px Impact, Arial Narrow, sans-serif'; x.textAlign = 'center';
    ['TOGETHER', 'WE CAN END', 'HOMELESSNESS.'].forEach((s, k) => x.fillText(s, 1940, 384 + k*36)); }, false);
  const me = new THREE.Mesh(new THREE.PlaneGeometry(W, H + 1.2), new THREE.MeshStandardMaterial({ map: tex, roughness: .9 }));
  me.position.set(...P3(B.box[0] - .06, (t0 + t1)/2, y0 - 1.5 + (H + 1.2)/2)); me.rotation.y = -Math.PI/2; g.add(me); }   // (its foot below the sidewalk, which slopes)

export function buildPali(g, P3){ const L = PALI[0], B = CITY.bldgs.find(b => b.box && Math.abs(b.box[0] - L.s) < 1.2 && Math.abs(b.box[1] - L.t0) < 1.2); if (!B) return;
  const grp = new THREE.Group(), M = {}, mat = (hex, r = .85) => M[hex + ':' + r] || (M[hex + ':' + r] = std(hex, r)), y0 = B.top - B.h, Y = y0 + L.ht, cream = L.c, tile = 0xb0502e, iron = 0x26221f, P = B.p;
  const bx = (a, b, c, d, u0, u1, hex) => { const me = new THREE.Mesh(new THREE.BoxGeometry(Math.abs(b - a), u1 - u0, Math.abs(d - c)), typeof hex === 'number' ? mat(hex) : hex); me.position.set(...P3((a + b)/2, (c + d)/2, (u0 + u1)/2)); grp.add(me); return me; };
  // where the wall really is (OpenStreetMap's outline has little bays): the outermost edge crossing a line at s (for a north/south face) or t (east/west)
  const wallAt = (alongS, u, far) => { let best = null; for (let k = 0; k < P.length; k++){ const A = P[k], C = P[(k + 1) % P.length], a = alongS ? A[0] : A[1], c = alongS ? C[0] : C[1]; if ((a - u)*(c - u) > 0 || a === c) continue; const f = (u - a)/(c - a), v = alongS ? A[1] + (C[1] - A[1])*f : A[0] + (C[0] - A[0])*f; if (best == null || (far ? v > best : v < best)) best = v; } return best; };
  // red tile roofs: a gable (ridge along s or t) and a hip, both overhanging .5
  const roofMesh = v => { const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); geo.computeVertexNormals(); grp.add(new THREE.Mesh(geo, Object.assign(mat(tile, .9), { side: THREE.DoubleSide }))); };
  const quad = (v, ...Q) => { const V = Q.map(([s, t, h]) => P3(s, t, h)); v.push(...V[0], ...V[1], ...V[2], ...V[0], ...V[2], ...V[3]); };
  const hip = (s0, s1, t0, t1, y, rise) => { const o = .5, a = s0 - o, b = s1 + o, c = t0 - o, d = t1 + o, v = [], alongS = b - a > d - c, hw = (alongS ? d - c : b - a)/2;
    if (alongS){ const m = (c + d)/2, r0 = a + hw, r1 = b - hw; quad(v, [a, c, y], [b, c, y], [r1, m, y + rise], [r0, m, y + rise]); quad(v, [b, d, y], [a, d, y], [r0, m, y + rise], [r1, m, y + rise]); quad(v, [a, d, y], [a, c, y], [r0, m, y + rise], [r0, m, y + rise]); quad(v, [b, c, y], [b, d, y], [r1, m, y + rise], [r1, m, y + rise]); }
    else { const m = (a + b)/2, r0 = c + hw, r1 = d - hw; quad(v, [a, d, y], [a, c, y], [m, r0, y + rise], [m, r1, y + rise]); quad(v, [b, c, y], [b, d, y], [m, r1, y + rise], [m, r0, y + rise]); quad(v, [a, c, y], [b, c, y], [m, r0, y + rise], [m, r0, y + rise]); quad(v, [b, d, y], [a, d, y], [m, r1, y + rise], [m, r1, y + rise]); }
    roofMesh(v); };
  const gableS = (s0, s1, t0, t1, y, rise) => { const o = .5, a = s0 - o, b = s1 + o, c = t0 - o, d = t1 + o, m = (c + d)/2, v = []; quad(v, [a, c, y], [b, c, y], [b, m, y + rise], [a, m, y + rise]); quad(v, [b, d, y], [a, d, y], [a, m, y + rise], [b, m, y + rise]); roofMesh(v);
    const w = []; for (const s of [s0, s1]) w.push(...P3(s, t0, y), ...P3(s, t1, y), ...P3(s, m, y + rise)); const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(w, 3)); geo.computeVertexNormals(); grp.add(new THREE.Mesh(geo, Object.assign(mat(cream), { side: THREE.DoubleSide }))); };   // (the cream gable ends)
  const WS = [671.4, 709.8, -1243, -1226], BK = [689.4, 705.4, -1226, -1205];   // the wing along Washington, the back wing facing 3rd across the garden
  gableS(WS[0], WS[1], WS[2], WS[3], Y, 3.2); hip(BK[0], BK[1], BK[2] + .6, BK[3], Y - .5, 2.4);
  // the penthouse added on top (1930s), set back behind the gable end
  bx(684, 691, -1238.6, -1230.4, Y, Y + 3.9, cream); hip(684, 691, -1238.6, -1230.4, Y + 3.9, 1.1);
  // a frieze just under the roofline: a band with shields
  const friezeTex = canvasTex(256, 32, x => { x.fillStyle = '#e6dcc6'; x.fillRect(0, 0, 256, 32); x.fillStyle = '#b9a98a'; for (let q = 16; q < 256; q += 64){ x.beginPath(); x.moveTo(q - 9, 6); x.lineTo(q + 9, 6); x.lineTo(q + 9, 17); x.quadraticCurveTo(q, 28, q - 9, 17); x.fill(); } x.fillRect(0, 0, 256, 3); }, true);
  // windows: arched below, flat-topped above (some with wrought iron balconets), small pierced Moorish screens
  const tx = (w, h, f) => new THREE.MeshStandardMaterial({ map: canvasTex(w, h, f, false), transparent: true, alphaTest: .4, roughness: .6 });
  const archM = tx(128, 256, x => { x.clearRect(0, 0, 128, 256); x.fillStyle = '#5a3a28'; x.beginPath(); x.moveTo(6, 256); x.lineTo(6, 64); x.arc(64, 64, 58, Math.PI, 0); x.lineTo(122, 256); x.fill(); x.fillStyle = '#2a323a'; x.beginPath(); x.moveTo(16, 248); x.lineTo(16, 64); x.arc(64, 64, 48, Math.PI, 0); x.lineTo(112, 248); x.fill(); x.fillStyle = '#5a3a28'; x.fillRect(61, 16, 6, 232); for (const y of [90, 150, 200]) x.fillRect(16, y, 96, 4); });
  const winM = tx(128, 192, x => { x.fillStyle = '#d9cdb4'; x.fillRect(0, 0, 128, 192); x.fillStyle = '#2b333b'; x.fillRect(12, 12, 104, 168); x.fillStyle = '#e8e0cc'; x.fillRect(61, 12, 6, 168); x.fillRect(12, 92, 104, 6); for (const y of [38, 64, 124, 150]) x.fillRect(12, y, 104, 2); for (const q of [38, 90]) x.fillRect(q, 12, 2, 168); });
  const railM = tx(128, 64, x => { x.clearRect(0, 0, 128, 64); x.fillStyle = '#26221f'; x.fillRect(0, 0, 128, 6); x.fillRect(0, 58, 128, 6); for (let q = 4; q < 128; q += 12) x.fillRect(q, 0, 3, 64); x.strokeStyle = '#26221f'; x.lineWidth = 3; for (let q = 10; q < 128; q += 24){ x.beginPath(); x.arc(q + 6, 32, 7, 0, Math.PI*2); x.stroke(); } });
  const screenM = tx(64, 64, x => { x.fillStyle = '#efe6d2'; x.fillRect(0, 0, 64, 64); x.fillStyle = '#3a3a3a'; for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++){ const cx = 8 + i*16, cy = 8 + j*16; x.beginPath(); x.moveTo(cx, cy - 6); x.lineTo(cx + 5, cy); x.lineTo(cx, cy + 6); x.lineTo(cx - 5, cy); x.fill(); } });
  const plane = (m, s, t, y, ry, w, h) => { const p = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m); p.position.set(...P3(s, t, y)); p.rotation.y = ry; grp.add(p); return p; };
  const fr = new THREE.MeshStandardMaterial({ map: friezeTex, roughness: .9 });
  // a face: along s (n = ±1 for north/south) or t (west/east), windows every `step`, `fl` floors; skip = spots to leave blank (doors, the loggia)
  const face = (alongS, u0, u1, n, step, fl, skip = () => false) => { const ry = alongS ? (n < 0 ? Math.PI : 0) : (n < 0 ? -Math.PI/2 : Math.PI/2), far = n > 0;
    for (let u = u0 + step/2, k = 0; u < u1; u += step, k++){ const w = wallAt(alongS, u, far); if (w == null) continue; const wv = w + n*.06, S = alongS ? u : wv, T = alongS ? wv : u, gh = landH(S, T);
      for (let f = 0; f < fl; f++){ if (skip(u, f)) continue; if (f === 0) plane(archM, S, T, gh + 1.9, ry, 1.3, 2.6); else { const yy = gh + 1.2 + f*3.15; plane(winM, S, T, yy, ry, 1.1, 1.6);
        if ((k + f) % 3 === 0){ const rS = alongS ? u : w + n*.32, rT = alongS ? w + n*.32 : u; plane(railM, rS, rT, yy - .55, ry, 1.5, .8); bx(alongS ? u - .78 : w, alongS ? u + .78 : w + n*.38, alongS ? w : u - .78, alongS ? w + n*.38 : u + .78, yy - .98, yy - .9, iron); } } }
      if (k % 4 === 1){ plane(screenM, S, T, gh + 1.2 + fl*3.15 - .45, ry, .7, .7); } }
    const a = alongS ? (u0 + u1)/2 : null, wv = wallAt(alongS, (u0 + u1)/2, far); if (wv == null) return; const fw = wv + n*.07, S = alongS ? (u0 + u1)/2 : fw, T = alongS ? fw : (u0 + u1)/2; const p = plane(fr, S, T, Y - .5, ry, u1 - u0, .7); p.material = fr; };
  face(true, 673, 709, -1, 3.4, 4);   // on Washington
  face(false, -1241.5, -1227.5, -1, 3.5, 4, (u, f) => f === 2 && u > -1238 && u < -1231);   // the gable end on 3rd (the loggia in the middle of the third floor)
  face(true, 673, 688, 1, 3.4, 4);   // over the garden
  face(false, -1225, -1206, -1, 3.2, 4, (u, f) => f === 0 && Math.abs(u + 1215.6) < 2);   // the back wing, facing 3rd across the garden (the front doors in the middle)
  face(false, -1242, -1227, 1, 3.6, 4); face(false, -1225, -1206, 1, 3.6, 4);   // the east ends
  // the loggia on the gable end: two arches open into the dark, and the window up in the gable
  { const s = wallAt(false, -1234.5, false) - .06, gh = landH(s, -1234.5); for (const t of [-1236, -1233]){ const p = plane(archM, s, t, gh + 1.2 + 2*3.15, -Math.PI/2, 1.9, 2.5); } bx(s - .5, s, -1238, -1231, gh + 7.05, gh + 7.15, cream); plane(railM, s - .5, -1234.5, gh + 7.55, -Math.PI/2, 7, .8);
    plane(archM, s, -1234.5, Y + 1.2, -Math.PI/2, 1.2, 1.8); }
  // the front doors on 3rd: slender spiral columns, a carved panel of shields and scrolls, steps up from the garden, a small awning
  { const t = -1215.6, s = wallAt(false, t, false), gh = landH(s - 2, t); bx(s - .08, s, t - .9, t + .9, gh, gh + 2.8, 0x4a2e22);
    for (const d of [-1.25, 1.25]){ const c = new THREE.Mesh(new THREE.CylinderGeometry(.11, .13, 3, 8), mat(0xd8ccb2)); c.position.set(...P3(s - .2, t + d, gh + 1.5)); grp.add(c); }
    plane(tx(256, 96, x => { x.fillStyle = '#e4d7bc'; x.fillRect(0, 0, 256, 96); x.fillStyle = '#a8946f'; for (const q of [40, 128, 216]){ x.beginPath(); x.moveTo(q - 18, 22); x.lineTo(q + 18, 22); x.lineTo(q + 18, 52); x.quadraticCurveTo(q, 80, q - 18, 52); x.fill(); } x.strokeStyle = '#a8946f'; x.lineWidth = 5; for (const q of [84, 172]){ x.beginPath(); x.arc(q, 48, 14, 0, 5); x.stroke(); } }), s - .12, t, gh + 3.45, -Math.PI/2, 2.8, 1);
    const aw = bx(s - 1.4, s, t - 1.2, t + 1.2, gh + 2.95, gh + 3.05, 0x5b2c24); aw.rotation.z = 0;
    for (let k = 0; k < 4; k++) bx(s - 1.2 - k*.45, s - .7 - k*.45, t - 1.6, t + 1.6, gh - .6, gh - .1 - k*.12 + .1, 0xcfc7b8); }
  // the garden on 3rd: a low wall with gate posts, the walk to the doors, lawn, hedges, the tall Norfolk Island pine and palms
  { const s0 = 671.6, t0 = -1225.2, t1 = -1205.4;
    for (const [a, b] of [[t0, -1217], [-1214.2, t1]]){ const gh = landH(s0, (a + b)/2); bx(s0, s0 + .4, a, b, gh - .4, gh + .9, cream); bx(s0 - .05, s0 + .45, a, b, gh + .9, gh + .98, 0xd9cdb4); }
    for (const t of [-1217, -1214.2]){ const gh = landH(s0, t); bx(s0 - .1, s0 + .6, t - .35, t + .35, gh - .4, gh + 1.7, cream); bx(s0 - .15, s0 + .65, t - .4, t + .4, gh + 1.7, gh + 1.85, tile); }
    for (let s = s0 + .4; s < 689; s += 1.5){ const gh = landH(s, -1215.6); bx(s, s + 1.5, -1216.8, -1214.4, gh - .3, gh + .04, 0xd2c2a2); }
    for (let s = s0 + .4; s < 689; s += 3) for (const [a, b] of [[t0 + .2, -1217], [-1214.4, t1 - .2]]){ const gh = landH(s + 1.5, (a + b)/2); bx(s, s + 3, a, b, gh - .3, gh + .03, 0x5f8a3e); }
    const hedge = mat(0x3f6b32, .95); for (const [s, t, r] of [[673, -1223.5, 1.1], [673, -1208, 1.2], [676, -1219, .8], [681, -1210, 1.3], [685.5, -1223, 1], [687.5, -1218.8, .8], [687.5, -1212.4, .8], [678, -1206.6, 1]]){ const b = new THREE.Mesh(new THREE.IcosahedronGeometry(r, 1), hedge); b.scale.y = .8; b.position.set(...P3(s, t, landH(s, t) + r*.6)); grp.add(b); }
    { const s = 684, t = -1209.5, gh = landH(s, t), tr = new THREE.Mesh(new THREE.CylinderGeometry(.18, .4, 24, 8), mat(0x5a4636)); tr.position.set(...P3(s, t, gh + 12)); grp.add(tr);
      for (let k = 0; k < 9; k++){ const r = 3.2 - k*.3, y = gh + 5 + k*2.15, c = new THREE.Mesh(new THREE.ConeGeometry(r, 1.6, 7), mat(0x2d4a2a, .95)); c.position.set(...P3(s, t, y)); grp.add(c); } }
    for (const [s, t, h] of [[676.5, -1221.5, 17], [673.4, -1206.4, 12]]){ const p = palm(h); p.position.set(...P3(s, t, landH(s, t))); grp.add(p); }
    addSolid(684, -1209.5, .5); addSolid(676.5, -1221.5, .4); }
  g.add(grp); mergeStatic(grp); }

export function buildMonicaCC(g, P3){ const L = MONICA_CC[0], B = CITY.bldgs.find(b => b.box && Math.abs(b.box[0] - L.s) < 1.2 && Math.abs(b.box[1] - L.t0) < 1.2); if (!B) return;
  const grp = new THREE.Group(), M = {}, mat = (hex, r = .85, mt = 0) => M[hex + ':' + r] || (M[hex + ':' + r] = std(hex, r, mt)), y0 = B.top - B.h, G = y0 + L.ht, F = -1063.4, cream = 0xece5d6;
  const bx = (a, b, c, d, u0, u1, m) => { const me = new THREE.Mesh(new THREE.BoxGeometry(b - a, u1 - u0, d - c), typeof m === 'number' ? mat(m) : m); me.position.set(...P3((a + b)/2, (c + d)/2, (u0 + u1)/2)); grp.add(me); return me; };
  const face = (s0, s1, t, u0, u1, tex) => { const me = new THREE.Mesh(new THREE.PlaneGeometry(s1 - s0, u1 - u0), new THREE.MeshStandardMaterial({ map: tex, roughness: .9 })); me.position.set(...P3((s0 + s1)/2, t, (u0 + u1)/2)); grp.add(me); };
  // the ground floor's face on California: cut stone, five deep-set windows, the carved names at the west end, the door
  face(1207, 1232.6, F + .04, y0 - 1, G, canvasTex(1024, 300, (x, w, h) => { const k = w/25.6, top = h - 7.4*h/7.4; x.fillStyle = '#d9d1c2'; x.fillRect(0, 0, w, h); x.strokeStyle = 'rgba(120,108,92,.35)'; x.lineWidth = 1.5;
    for (let r = 0, y = h; y > 0; r++){ const rh = 16 + (r % 3)*7; for (let q = -((r*37) % 60); q < w; q += 40 + (r*13 + q) % 50) x.strokeRect(q, y - rh, 40 + (r*13 + q) % 50, rh); y -= rh; }
    const win = (s, wd) => { const X = s*k, W = wd*k, Y = h - 5.4*h/7.4, H = 3.7*h/7.4; x.fillStyle = '#9a917f'; x.fillRect(X - 6, Y - 6, W + 12, H + 10); x.fillStyle = '#2b3238'; x.fillRect(X, Y, W, H); x.strokeStyle = '#7d8584'; x.lineWidth = 4; for (let i = 0; i <= 3; i++){ x.beginPath(); x.moveTo(X + i*W/3, Y); x.lineTo(X + i*W/3, Y + H); x.stroke(); } for (let j = 0; j <= 3; j++){ x.beginPath(); x.moveTo(X, Y + j*H/3); x.lineTo(X + W, Y + j*H/3); x.stroke(); } };
    for (const s of [5, 9.6, 14.2, 18.8]) win(s, 3); win(23.2, 1.6);
    x.fillStyle = '#e3dccf'; x.fillRect(.8*k, h - 5.6*h/7.4, 3*k, 3.6*h/7.4); x.fillStyle = '#8f8676'; x.textAlign = 'center'; x.font = '15px Georgia, serif';
    ['ST. MONICA', 'TINA AND RICK', 'CARUSO', 'COMMUNITY', 'CENTER'].forEach((t, i) => { x.font = (i === 2 ? '24px' : '14px') + ' Georgia, serif'; x.fillText(t, 2.3*k, h - 5.1*h/7.4 + i*20 + (i > 2 ? 8 : 0)); }); }, false));
  bx(1227.6, 1229.4, F - .05, F + .02, y0, y0 + 2.6, mat(0x2b3238, .3, .2));   // the door
  // the cream upper floor and its windows, the red tile roof, the taller block set back above
  bx(1207.4, 1236.4, -1086.2, F - .3, G, G + 2.4, cream);
  face(1207.4, 1236.4, F - .26, G, G + 2.4, canvasTex(1024, 85, (x, w, h) => { x.fillStyle = '#ece5d6'; x.fillRect(0, 0, w, h); for (const s of [1.2, 6.8, 12.4, 18, 23.6]){ const X = s/29*w, W = 2.6/29*w; x.fillStyle = '#7f8783'; x.fillRect(X - 3, 16, W + 6, 50); x.fillStyle = '#2d343a'; x.fillRect(X, 19, W, 44); x.fillStyle = '#7f8783'; x.fillRect(X + W/2 - 2, 19, 4, 44); x.fillRect(X, 39, W, 4); } }, false));
  { const o = .6, a = 1207.4 - o, b = 1236.4 + o, c = -1086.2 - o, d = F - .3 + o, y = G + 2.4, m = (c + d)/2, r = 1.5, v = [], q = (...P) => { const V = P.map(([s, t, h]) => P3(s, t, h)); v.push(...V[0], ...V[1], ...V[2], ...V[0], ...V[2], ...V[3]); };
    q([a, c, y], [b, c, y], [b, m, y + r], [a, m, y + r]); q([a, d, y], [a, m, y + r], [b, m, y + r], [b, d, y]);
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); geo.computeVertexNormals(); grp.add(new THREE.Mesh(geo, Object.assign(mat(0xb5532f, .9), { side: THREE.DoubleSide }))); }
  bx(1212, 1229, -1084.5, -1071.5, G, G + 5.2, 0xe4dccb);
  // the glass stair tower at the east end, and the stone pier beside it with the crosses and the name
  bx(1236.4, 1243.2, -1070.4, F, y0, G + 4.8, mat(0x5f7884, .15, .5));
  for (let s = 1236.4; s <= 1243.3; s += 1.7) bx(s - .05, s + .05, F - .02, F + .06, y0, G + 4.8, 0x8d9396);
  for (let u = y0 + 2.2; u < G + 4.8; u += 2.2) bx(1236.4, 1243.2, F - .02, F + .06, u - .06, u + .06, 0x8d9396);
  bx(1232.6, 1236.4, F - 1.2, F + .3, y0, G + 2.6, 0xd9d1c2);
  { const me = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 1.1), new THREE.MeshBasicMaterial({ transparent: true, map: canvasTex(512, 166, x => { x.clearRect(0, 0, 512, 166); x.fillStyle = '#1d1d1d'; x.font = '600 40px Avenir Next, Helvetica, sans-serif'; ['st. monica', 'catholic', 'community'].forEach((t, i) => x.fillText(t, 110, 48 + i*44));
      for (const [cx, cy] of [[30, 40], [62, 40], [46, 72]]){ x.fillRect(cx - 3, cy - 16, 6, 32); x.fillRect(cx - 13, cy - 3, 26, 6); } }, false, true) }));
    me.position.set(...P3(1234.5, F + .33, y0 + 3.4)); grp.add(me); }
  g.add(grp); mergeStatic(grp); }

export function buildPierside(g, P3, palmOf){ const grp = new THREE.Group(), M = {}, mat = (hex, r = .8) => M[hex + ':' + r] || (M[hex + ':' + r] = std(hex, r)), S0 = 470, S1 = 516.4, SE = 519.4, N = 9.8, S = 30, B = 13.2, TOP = 38.5, white = 0xf2f3f2, blue = 0x8fcbe0, gray = 0x6d7275, dark = 0x2c3439;
  const bx = (a, b, c, d, y0, y1, hex) => { const me = new THREE.Mesh(new THREE.BoxGeometry(b - a, y1 - y0, d - c), mat(hex, hex === dark ? .25 : .8)); me.position.set(...P3((a + b)/2, (c + d)/2, (y0 + y1)/2)); grp.add(me); };
  bx(510, SE + .05, 22.75, S + .05, B, 42.9, white); for (let y = 17; y < 42; y += 3.4){ bx(510, SE + .07, S, S + .065, y, y + .04, 0xd5d9da); bx(SE, SE + .065, 22.8, S, y, y + .04, 0xd5d9da); }   // the tower, in big panels
  // the windows: face = the wall's t, out = which way it faces; low = how far down its walls go
  const rows = (u0, n, w, T, out, yb) => { const z = (a, b) => out > 0 ? [T + a, T + b] : [T - b, T - a]; for (let k = 0; k <= n; k++) bx(u0 + k*w - .16, u0 + k*w + .16, ...z(0, .45), yb, TOP, white);
    for (let k = 0; k < n; k++){ const a = u0 + k*w + .35, b = u0 + (k + 1)*w - .35; for (let f = 0; f < 7; f++){ const y = 19.5 + f*2.65; bx(a, b, ...z(0, .16), y + .65, y + 2.5, dark); bx(a, b, ...z(0, .24), y + .02, y + .6, blue); for (const q of [.25, .5, .75]) bx(lerp(a, b, q) - .04, lerp(a, b, q) + .04, ...z(.1, .24), y + .65, y + 2.5, white); } } };
  rows(S0 + .2, 7, 5.66, S, 1, B); rows(S0 + .2, 8, 5.75, N, -1, 16.4);
  // below them: gray, with a strip of windows and the open parking levels on the freeway side, glass on Colorado
  bx(S0, 510, S, S + .12, 16.9, 19.5, gray); for (let k = 0; k < 7; k++){ const a = S0 + .7 + k*5.66; bx(a, a + 4.7, S, S + .2, 17.5, 18.9, dark); bx(a, a + 4.7, S, S + .14, 13.9, 16.7, 0x1d2124); bx(a, a + 4.7, S + .1, S + .2, 14.7, 14.8, 0xe7e9ea); bx(a, a + 4.7, S + .1, S + .2, 15.2, 15.28, 0xe7e9ea); }
  bx(S0, S1, N - .12, N, 16.2, 19.4, gray); for (let k = 0; k < 8; k++){ const a = S0 + .8 + k*5.75; bx(a, a + 4.7, N - .2, N, 16.9, 19, dark); }
  for (const [a, b, c, d] of [[S0 - .1, 510, S, S + .5], [S0 - .1, S1 + .1, N - .5, N], [S1, S1 + .12, N, 22.75], [S0 - .12, S0, N, S]]) bx(a, b, c, d, TOP - .25, TOP + .55, blue);   // the blue edge along the roof
  bx(S1, S1 + .1, 13.6, 20.6, 16.4, 19.4, dark); bx(S1, S1 + 2.6, 12.8, 21.4, 19.5, 19.8, white);   // the way in, off the car court
  { const me = new THREE.Mesh(new THREE.PlaneGeometry(5.2, 1.3), new THREE.MeshBasicMaterial({ transparent: true, map: canvasTex(512, 128, x => { x.clearRect(0, 0, 512, 128); x.fillStyle = '#23282c'; x.textAlign = 'center'; x.font = "italic 74px 'Snell Roundhand', 'Brush Script MT', cursive"; x.fillText('The Pierside', 256, 86); }, false) })); me.position.set(...P3(SE + .3, 26.4, 22.2)); me.rotation.y = Math.PI/2; grp.add(me); }
  { const tex = canvasTex(512, 640, (x, w, h) => { const C = ['#f3c65b', '#ee8b52', '#d9564a', '#1f7f8c', '#49a7a8', '#f4ead2']; x.fillStyle = C[0]; x.fillRect(0, 0, w, h); x.fillStyle = C[5]; x.beginPath(); x.arc(w*.62, h*.34, 120, 0, TAU); x.fill(); x.fillStyle = C[2]; x.beginPath(); x.arc(w*.62, h*.34, 96, 0, TAU); x.fill();
      for (let k = 0; k < 7; k++){ x.fillStyle = C[[1, 5, 3, 4, 5, 3, 4][k]]; x.beginPath(); x.moveTo(0, h); for (let q = 0; q <= w; q += 8) x.lineTo(q, h*(.5 + k*.075) + Math.sin(q*.016 + k*1.7)*(34 - k*2)); x.lineTo(w, h); x.fill(); } }, false);
    const ge = new THREE.BufferGeometry(), q = [[N + .2, 17.5], [S - .2, 17.5], [S - .2, 38.1], [N + .2, 38.1]].map(([t, y]) => P3(S0 - .16, t, y)), uvs = [[0, 0], [1, 0], [1, 1], [0, 1]], I = [0, 1, 2, 0, 2, 3];   // (its corners are set on the wall, which turns a little here: the coast bends)
    ge.setAttribute('position', new THREE.Float32BufferAttribute(I.flatMap(i => q[i]), 3)); ge.setAttribute('uv', new THREE.Float32BufferAttribute(I.flatMap(i => uvs[i]), 2)); ge.computeVertexNormals(); g.add(new THREE.Mesh(ge, new THREE.MeshStandardMaterial({ map: tex, roughness: .9, side: THREE.DoubleSide }))); }
  palmOf([[480, 33.4, 1.2, .4], [487, 34.2, 1.35, 1.9], [493, 33, 1.1, 3.1], [499, 33.8, 1.3, 4.2], [506, 33.2, 1.2, 5.5]]);
  g.add(grp); mergeStatic(grp); }

export function buildStationHotels(g, P3){ const grp = new THREE.Group(), M = {}, mat = (hex, r = .8, m = 0) => M[hex + ':' + r + ':' + m] || (M[hex + ':' + r + ':' + m] = std(hex, r, m)), glassM = std(0x3f7f88, .12, .35), blueG = std(0x2f5f8a, .1, .4), white = 0xf3f2ee;
  const baseOf = (s0, t0) => { const b = CITY.bldgs.find(b => b.box && Math.abs(b.box[0] - s0) < 1.2 && Math.abs(b.box[1] - t0) < 1.2); return b ? b.base : landH(s0, t0) - .2; };
  // a flat picture on a wall from (s0, t0) to (s1, t1), y0 to y1 above the base, set out `out` meters toward (ns, nt)
  const quad = (s0, t0, s1, t1, ns, nt, y0, y1, m, out = .08, rep = 1) => { const a = P3(s0 + ns*out, t0 + nt*out, y0), b = P3(s1 + ns*out, t1 + nt*out, y0), geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute([...a, ...b, b[0], y1, b[2], a[0], y1, a[2]], 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, rep, 0, rep, 1, 0, 1], 2)); geo.setIndex([0, 1, 2, 0, 2, 3]); geo.computeVertexNormals();
    const me = new THREE.Mesh(geo, m); grp.add(me); return me; };
  const bx = (a, b, c, d, y0, y1, m) => { const me = new THREE.Mesh(new THREE.BoxGeometry(Math.abs(b - a), y1 - y0, Math.abs(d - c)), m); me.position.set(...P3((a + b)/2, (c + d)/2, (y0 + y1)/2)); grp.add(me); return me; };
  const pic = (w, h, draw) => new THREE.MeshStandardMaterial({ map: canvasTex(w, h, draw), roughness: .75, side: THREE.DoubleSide });
  // ---- the Courtyard: red and orange tiles patched with pale ones, deep windows with teal rails (2 floors; 30 m of wall per picture)
  { const S0 = 838, S1 = 883.2, T0 = -59.4, T1 = -13.8, B = baseOf(S0, T0), Y = [0, 4.5, 8, 11.5, 15, 18.5, 22], R = mulberry(425);
    const red = pic(1024, 240, (x, w, h) => { const tw = w/14, th = h/8; for (let r = 0; r < 8; r++) for (let c = -1; c < 15; c++){ const q = R(); x.fillStyle = q < .07 ? '#e9cdb0' : q < .12 ? '#efb79a' : ['#cc4a2e', '#d4553a', '#c4432a', '#d85d3b', '#cf4a30'][(R()*5)|0]; x.fillRect((c + (r % 2)*.5)*tw, r*th, tw - 1, th - 1); }
      for (let k = 0; k < 6; k++) for (let f = 0; f < 2; f++){ const wx = (k + .5)*w/6 - w/24, wy = f*h/2 + h*.14; x.fillStyle = '#2b3236'; x.fillRect(wx, wy, w/12, h*.24); x.fillStyle = '#5f9ea7'; x.fillRect(wx - 4, wy + h*.16, w/12 + 8, h*.1); } });
    const teal = pic(512, 128, (x, w, h) => { x.fillStyle = '#3f7f88'; x.fillRect(0, 0, w, h); const gr = x.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, 'rgba(255,255,255,.25)'); gr.addColorStop(1, 'rgba(0,0,0,.2)'); x.fillStyle = gr; x.fillRect(0, 0, w, h); x.fillStyle = '#d8dcdc'; for (let k = 0; k <= 16; k++) x.fillRect(k*w/16 - 2, 0, 4, h); x.fillRect(0, h/2 - 3, w, 6); x.fillRect(0, 0, w, 5); x.fillRect(0, h - 5, w, 5); });
    // the 5th St end of the Colorado front, and the whole 5th St side
    for (const [a0, b0, c0, d0, ns, nt] of [[853, T1, S1, T1, 0, 1], [S1, T1, S1, T0, 1, 0]]){ const L = Math.hypot(c0 - a0, d0 - b0);
      quad(a0, b0, c0, d0, ns, nt, B + Y[4], B + Y[6], red, .1, L/30); quad(a0, b0, c0, d0, ns, nt, B + Y[2], B + Y[4], teal, .1, L/12);
      quad(a0, b0, c0, d0, ns, nt, B + Y[1], B + Y[2], mat(0x8c9294, .7), .1); quad(a0, b0, c0, d0, ns, nt, B + .2, B + Y[1] - .3, glassM, .1); }
    for (const [ss, tt] of [[856, T1 + 1.2], [866, T1 + 1.2], [876, T1 + 1.2]]) bx(ss - .3, ss + .3, tt - .3, tt + .3, B, B + Y[1], mat(0xd9d9d4, .7));   // (columns under the overhang)
    // the west end along Colorado: white frames round glass balconies, floor by floor
    quad(S0, T1, 853, T1, 0, 1, B + .2, B + Y[1] - .3, glassM, .1); for (let f = 1; f < 6; f++){ bx(S0, 853, T1 - .2, T1 + 1.3, B + Y[f] - .3, B + Y[f], mat(white, .7)); bx(S0, 853, T1 + 1.22, T1 + 1.3, B + Y[f], B + Y[f] + 1.05, glassM); quad(S0, T1, 853, T1, 0, 1, B + Y[f], B + Y[f + 1] - .3, glassM, .08, 4); }
    for (let ss = S0; ss <= 853.01; ss += 3.75) bx(ss - .18, ss + .18, T1 - .1, T1 + 1.3, B + Y[1] - .3, B + Y[6], mat(white, .7));
    bx(S0, 853, T1 - .2, T1 + 1.3, B + Y[6] - .3, B + Y[6], mat(white, .7)); }
  // ---- the Hampton Inn & Suites: green patchwork panels and punched windows on 5th St; a blue glass grid along Colorado; the corner canopy
  { const S0 = 909.2, S1 = 953.6, T0 = -58.4, T1 = -13.2, B = baseOf(S0, T0), TOP = 18.2, R = mulberry(501);
    const green = pic(1024, 300, (x, w, h) => { const tw = w/30, th = h/12; for (let r = 0; r < 12; r++) for (let c = -1; c < 31; c++){ x.fillStyle = ['#9fb8ad', '#8eaa9f', '#b3c7bd', '#7f9b91', '#a9bfb5'][(R()*5)|0]; x.fillRect((c + (r % 3)*.33)*tw, r*th, tw - 1, th - 1); }
      for (let f = 0; f < 4; f++) for (let k = 0; k < 12; k++){ const wx = (k + .5)*w/12 - w/48, wy = f*h/4 + h*.05; x.fillStyle = '#26343a'; x.fillRect(wx, wy, w/24, h*.15); x.fillStyle = 'rgba(200,230,215,.85)'; x.fillRect(wx - 2, wy + h*.09, w/24 + 4, h*.07); } });
    const grid = pic(512, 256, (x, w, h) => { x.fillStyle = '#2f5f8a'; x.fillRect(0, 0, w, h); for (let k = 0; k < 8; k++){ x.fillStyle = `rgba(255,255,255,${.05 + (k % 3)*.04})`; x.fillRect(k*w/8, 0, w/8, h); } x.fillStyle = '#eef2f4'; for (let k = 0; k <= 16; k++) x.fillRect(k*w/16 - 2, 0, 4, h); for (let f = 0; f <= 4; f++) x.fillRect(0, f*h/4 - 4, w, 8); });
    quad(S0, T1, S0, T0, -1, 0, B + 4.5, B + TOP, green, .1, (T1 - T0)/40);
    quad(S0 + 8, T1, S1, T1, 0, 1, B + 4.5, B + TOP - .4, grid, .1, (S1 - S0 - 8)/12); quad(S0, T1, S0 + 8, T1, 0, 1, B + 4.5, B + TOP, green, .1, 8/40);
    quad(S0, T1, S1, T1, 0, 1, B + .2, B + 4.2, glassM, .1); quad(S0, T1, S0, T0 + 10, -1, 0, B + .2, B + 4.2, glassM, .1);
    bx(S0 - 4, S0 + 9, T1 - 2, T1 + 3.2, B + 4.4, B + 4.9, mat(0xb8bec4, .3, .6)); for (const [ss, tt] of [[S0 - 3.6, T1 + 2.8], [S0 - 3.6, T1 - 1.6]]) bx(ss - .1, ss + .1, tt - .1, tt + .1, B, B + 4.4, mat(0x9aa0a6, .3, .6));
    const sg = new THREE.Mesh(new THREE.PlaneGeometry(9, .9), new THREE.MeshBasicMaterial({ map: labelTex('Hampton Inn & Suites', 'rgba(0,0,0,0)', '#26343a', 1024, 104, 82), transparent: true, side: THREE.DoubleSide }));
    sg.position.set(...P3(S0 + 4, T1 + 3.25, B + 5.4)); sg.rotation.y = 0; grp.add(sg); }
  // ---- the white apartments behind: punched windows of teal glass, some with a red fin beside them
  { const S0 = 789.6, S1 = 831.8, T0 = -70.4, T1 = -43, B = baseOf(S0, T0), TOP = 20, R = mulberry(1539);
    const wm = pic(1024, 320, (x, w, h) => { x.fillStyle = '#f4f4f1'; x.fillRect(0, 0, w, h); for (let f = 0; f < 5; f++) for (let k = 0; k < 14; k++){ if (R() < .15) continue; const wx = (k + .3)*w/14, wy = f*h/5 + h*.05, big = R() < .3; x.fillStyle = big ? '#4f8f94' : '#2f3a40'; x.fillRect(wx, wy, big ? w/22 : w/40, h*.12); if (!big && R() < .5){ x.fillStyle = '#b4352a'; x.fillRect(wx + w/40 + 2, wy - 2, 7, h*.13); } } });
    quad(S0, T1, S1, T1, 0, 1, B + 4, B + TOP, wm, .1, 1); quad(S0, T0, S0, T1, -1, 0, B + 4, B + TOP, wm, .1, (T1 - T0)/(S1 - S0)); quad(S0, T1, S1, T1, 0, 1, B + .2, B + 3.6, glassM, .1); quad(S0, T0, S0, T1, -1, 0, B + .2, B + 3.6, glassM, .1); }
  g.add(grp); mergeStatic(grp); }

export function buildDSMArt(g, P3){ const grp = new THREE.Group(), PY = DSM.PY, R = mulberry(416), S = 788;
  const groove = new THREE.MeshStandardMaterial({ map: canvasTex(256, 256, (x, w, h) => { x.fillStyle = '#d2aa48'; x.fillRect(0, 0, w, h); x.strokeStyle = 'rgba(150,110,30,.45)'; x.lineWidth = 3; for (let k = -8; k < 8; k++){ x.beginPath(); x.moveTo(k*40, h); x.lineTo(k*40 + h*.7, 0); x.stroke(); } }), roughness: .85 });
  for (let t = 17; t < 53; t += 2){ const y0 = landH(S - .2, t + 1) - .2, me = new THREE.Mesh(new THREE.BoxGeometry(.12, PY - y0, 2), groove); me.position.set(...P3(S - .06, t + 1, (y0 + PY)/2)); me.rotation.y = Math.atan2(-(P3(S, t + 2, 0)[2] - P3(S, t, 0)[2]), P3(S, t + 2, 0)[0] - P3(S, t, 0)[0]) + Math.PI/2; grp.add(me); }
  const stones = [0xe6dfcc, 0xddd4bd, 0xd2c8ae, 0xece6d6].map(c => std(c, .9)), rot = P3(S, 1, 0), r0 = P3(S, 0, 0), ry = Math.atan2(-(rot[2] - r0[2]), rot[0] - r0[0]);
  for (let t = 19.5; t < 40.5; t += 3.3 + R()*.8){ const gh = landH(S - .9, t); let y = gh;
    for (let k = 0, n = 2 + (R() < .4 ? 1 : 0); k < n; k++){ const w = 1.5 + R()*.7, d = .7 + R()*.35, hh = (n === 3 ? 1.1 : 1.6) + R()*.6, me = new THREE.Mesh(new THREE.BoxGeometry(d, hh, w), stones[(R()*4)|0]);
      me.position.set(...P3(S - .25 - d/2 - (R() - .5)*.2, t + (R() - .5)*.3, y + hh/2)); me.rotation.set((R() - .5)*.06, ry + Math.PI/2 + (R() - .5)*.16, (R() - .5)*.06); grp.add(me);
      for (let q = 0; q < 2; q++){ const c = new THREE.Mesh(new THREE.BoxGeometry(.18, hh*(.25 + R()*.35), w*(.2 + R()*.3)), stones[(R()*4)|0]); c.position.set(...P3(S - .3 - d - .05, t + (R() - .5)*w*.6, y + hh*(.25 + R()*.5))); c.rotation.y = ry + Math.PI/2; grp.add(c); }   // (carved bumps on the street face)
      y += hh; }
    addSolid(S - .9, t, .95); }
  const bolM = new THREE.MeshStandardMaterial({ map: canvasTex(128, 128, (x, w, h) => { x.fillStyle = '#b9bdc0'; x.fillRect(0, 0, w, h); x.fillStyle = '#3a3e42'; for (let i = 0; i < 6; i++) for (let j = 0; j < 6; j++){ x.beginPath(); x.arc(10 + i*21 + (j % 2)*10, 10 + j*21, 4, 0, TAU); x.fill(); } }), roughness: .4, metalness: .6 });
  for (const t of [24, 36, 48]){ const b = new THREE.Mesh(new THREE.CylinderGeometry(.2, .2, 1, 14), bolM); b.position.set(...P3(782, t, landH(782, t) + .5)); grp.add(b); addSolid(782, t, .22); }
  g.add(grp); mergeStatic(grp); }

export function buildLibrary(g, P3, palms){ const grp = new THREE.Group(), white = std(0xf4f3ee, .6), glassM = new THREE.MeshStandardMaterial({ color: 0x5d8c94, roughness: .12, metalness: .35, side: THREE.DoubleSide });
  const lib = CITY.bldgs.find(b => b.box && Math.abs(b.box[0] - 1030.8) < 1.2 && Math.abs(b.box[1] + 508) < 1.2); if (!lib) return; const B = lib.base, TOP = lib.top - lib.h + LIBRARY[0].ht - B;
  const quad = (s0, t0, s1, t1, ns, nt, y0, y1, m, out = .08, rep = 1) => { const a = P3(s0 + ns*out, t0 + nt*out, y0), b = P3(s1 + ns*out, t1 + nt*out, y0), geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute([...a, ...b, b[0], y1, b[2], a[0], y1, a[2]], 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, rep, 0, rep, 1, 0, 1], 2)); geo.setIndex([0, 1, 2, 0, 2, 3]); geo.computeVertexNormals();
    grp.add(new THREE.Mesh(geo, m)); };
  const bx = (a, b, c, d, y0, y1, m) => { const me = new THREE.Mesh(new THREE.BoxGeometry(Math.abs(b - a), y1 - y0, Math.abs(d - c)), m); me.position.set(...P3((a + b)/2, (c + d)/2, (y0 + y1)/2)); grp.add(me); return me; };
  // the walls: 30 m of wall per picture, three floors, beige panels with a taupe strip between bays, a white parapet band on top
  const wall = new THREE.MeshStandardMaterial({ roughness: .8, side: THREE.DoubleSide, map: canvasTex(1024, 460, (x, w, h) => { const m = w/30, fl = h/3;
    x.fillStyle = '#d9cfbd'; x.fillRect(0, 0, w, h); x.fillStyle = '#e6decf'; for (let k = 0; k < 5; k++) x.fillRect(k*6*m + 3.2*m, 0, 1.4*m, h);
    x.fillStyle = '#b8a78e'; for (let k = 0; k < 5; k++) x.fillRect(k*6*m - .45*m, 0, .9*m, h);
    x.fillStyle = '#f4f3ee'; x.fillRect(0, 0, w, .55*m);
    const win = (wx, wy, ww, wh, lite) => { x.fillStyle = '#f4f3ee'; x.fillRect(wx - 5, wy - 5, ww + 10, wh + 10); const gr = x.createLinearGradient(wx, wy, wx + ww, wy + wh); gr.addColorStop(0, lite ? '#7ea3ad' : '#4d6a74'); gr.addColorStop(1, lite ? '#4f7480' : '#33474f'); x.fillStyle = gr; x.fillRect(wx, wy, ww, wh); x.fillStyle = '#f4f3ee'; x.fillRect(wx + ww/2 - 2, wy, 4, wh); };
    for (let k = 0; k < 5; k++){ const bx0 = k*6*m + .8*m; win(bx0, 2*fl + .35*fl, 4.4*m, .6*fl, true); win(bx0 + .3*m, fl + .3*fl, 2.4*m, .5*fl); win(bx0 + 3.2*m, .3*fl + .25*fl, 1.6*m, .45*fl); } }) });
  for (const [s0, t0, s1, t1, ns, nt] of [[1046.8, -426.2, 1128.8, -426.2, 0, 1], [1030.8, -436.6, 1030.8, -449.2, -1, 0], [1030.8, -454.2, 1030.8, -491.8, -1, 0]]){ const L = Math.hypot(s1 - s0, t1 - t0);
    quad(s0, t0, s1, t1, ns, nt, B, B + TOP, wall, .08, L/30);
    for (const y of [4.45, 8.95]){ const o = .6; if (nt) bx(s0, s1, t0 - .1, t0 + o, B + y - .12, B + y + .12, white); else bx(s0 - o, s0 + .1, Math.min(t0, t1), Math.max(t0, t1), B + y - .12, B + y + .12, white); } }
  // the entrance plaza: two floors of glass round the notch, the name over the doors
  for (const [s0, t0, s1, t1, ns, nt] of [[1046.8, -426.2, 1046.8, -436.8, -1, 0], [1030.8, -436.6, 1034.8, -436.6, 0, 1], [1034.8, -434.4, 1041.6, -434.4, 0, 1], [1041.6, -436.8, 1046.8, -436.8, 0, 1], [1034.8, -434.4, 1034.8, -436.6, -1, 0], [1041.6, -434.4, 1041.6, -436.8, 1, 0]]){
    const L = Math.hypot(s1 - s0, t1 - t0); quad(s0, t0, s1, t1, ns, nt, B + .1, B + 10.4, glassM, .06); for (let u = 0; u <= L + .01; u += L/Math.max(1, Math.round(L/1.7))){ const ss = s0 + (s1 - s0)*u/L + ns*.1, tt = t0 + (t1 - t0)*u/L + nt*.1; bx(ss - .05, ss + .05, tt - .05, tt + .05, B, B + 10.4, white); }
    for (const y of [.1, 4.3, 10.4]) bx(Math.min(s0, s1) + ns*.1 - .06, Math.max(s0, s1) + ns*.1 + .06, Math.min(t0, t1) + nt*.1 - .06, Math.max(t0, t1) + nt*.1 + .06, B + y - .08, B + y + .08, white); }
  { const sg = new THREE.Mesh(new THREE.PlaneGeometry(6.4, .55), new THREE.MeshBasicMaterial({ map: labelTex('SANTA MONICA PUBLIC LIBRARY', '#f4f3ee', '#6b6a66', 1024, 88, 52), side: THREE.DoubleSide }));
    sg.position.set(...P3(1038.2, -434.2, B + 4.75)); grp.add(sg); }
  // the canopy: a white slab that sweeps up toward the corner, on one tall round column
  { const C = [[1048.5, -438.5, 12.6], [1029.2, -438.5, 13.8], [1029.2, -424.3, 15.4], [1048.5, -424.3, 13.8]], th = .55, v = [];
    const top = C.map(([s, t, y]) => P3(s, t, B + y)), bot = C.map(([s, t, y]) => P3(s, t, B + y - th)), tri = (a, b, c) => v.push(...a, ...b, ...c);
    tri(top[0], top[1], top[2]); tri(top[0], top[2], top[3]); tri(bot[0], bot[2], bot[1]); tri(bot[0], bot[3], bot[2]);
    for (let i = 0; i < 4; i++){ const j = (i + 1) % 4; tri(top[i], bot[i], bot[j]); tri(top[i], bot[j], top[j]); }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); geo.computeVertexNormals(); grp.add(new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: 0xf2f1ec, roughness: .55, side: THREE.DoubleSide })));
    const col = new THREE.Mesh(new THREE.CylinderGeometry(.42, .42, 14.4, 20), white); col.position.set(...P3(1033, -428.4, B + 7.2)); grp.add(col); addSolid(1033, -428.4, .5); }
  // stepped concrete planters along 6th St, grass on top
  { const conc = std(0xc9c6bf, .85), grass = std(0x6f8f4a, .95); for (const [ta, tb] of [[-456, -470], [-474, -489]]){
      bx(1029.2, 1030.8, ta, tb, B, B + .45, conc); bx(1029.95, 1030.8, ta, tb, B + .45, B + .9, conc); bx(1029.3, 1029.85, ta + .15, tb - .15, B + .45, B + .5, grass); bx(1030.05, 1030.7, ta + .15, tb - .15, B + .9, B + .95, grass);
      for (let t = ta - 1; t > tb; t -= 1.6) addSolid(1030.2, t, .8); } }
  palms([[1044.6, -428.2, 1, 0], [1045.4, -434.8, 1, 2]]);
  g.add(grp); mergeStatic(grp); }

export function buildProper(g, P3){ const grp = new THREE.Group(), b = CITY.bldgs.find(b => b.box && Math.abs(b.box[0] - 1152) < 1.2 && Math.abs(b.box[1] + 817.6) < 1.2); if (!b) return;
  const Y = b.top - b.h, H = b.h, S0 = 1152, S1 = 1183.6, T0 = -817.6, T1 = -786, BH = 8;
  const quad = (s0, t0, s1, t1, y0, y1, m, ru = 1, rv = 1) => { const a = P3(s0, t0, y0), c = P3(s1, t1, y0), geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute([...a, ...c, c[0], y1, c[2], a[0], y1, a[2]], 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, ru, 0, ru, rv, 0, rv], 2)); geo.setIndex([0, 1, 2, 0, 2, 3]); geo.computeVertexNormals(); grp.add(new THREE.Mesh(geo, m)); };
  const bx = (a, c, d, e, y0, y1, m) => { const me = new THREE.Mesh(new THREE.BoxGeometry(Math.abs(c - a), y1 - y0, Math.abs(e - d)), m); me.position.set(...P3((a + c)/2, (d + e)/2, (y0 + y1)/2)); grp.add(me); };
  // the tower: 8 m by two floors per picture, cream panels, windows in pairs with white frames, a carved panel under each pair
  const tower = new THREE.MeshStandardMaterial({ roughness: .8, side: THREE.DoubleSide, map: canvasTex(512, 384, (x, w, h) => { const m = w/8; x.fillStyle = '#efe9dd'; x.fillRect(0, 0, w, h); x.fillStyle = 'rgba(160,150,130,.25)'; for (let k = 0; k < 8; k++) x.fillRect(0, k*h/8, w, 2); for (let k = 0; k < 4; k++) x.fillRect(k*w/4, 0, 2, h);
    for (let f = 0; f < 2; f++) for (let k = 0; k < 2; k++){ const cx = (k + .5)*4*m, y = f*3*m + .5*m; for (const d of [-.6, .6]){ x.fillStyle = '#f7f4ee'; x.fillRect(cx + d*m - .5*m, y - 4, m + 8, 1.7*m + 8); x.fillStyle = '#3a4248'; x.fillRect(cx + d*m - .45*m, y, .9*m, 1.6*m); x.fillStyle = 'rgba(255,255,255,.2)'; x.fillRect(cx + d*m - .45*m, y, .9*m, .4*m); }
      x.fillStyle = '#ddd4c2'; x.fillRect(cx - 1.1*m, y + 1.75*m, 2.2*m, .45*m); } }) });
  quad(S0, T0 - .08, S1, T0 - .08, Y + BH, Y + H, tower, (S1 - S0)/8, (H - BH)/6); quad(S0 - .08, T1, S0 - .08, T0, Y + BH, Y + H, tower, (T1 - T0)/8, (H - BH)/6);
  bx(S0 - .3, S1 + .3, T0 - .3, T0 + .3, Y + H - .5, Y + H, std(0xe6dfd0, .8)); bx(S0 - .3, S0 + .3, T0, T1, Y + H - .5, Y + H, std(0xe6dfd0, .8));
  // the base: white, big black-framed windows and transoms, twisted pilasters, the scalloped frieze, a red tile coping (8 m per picture)
  const base = new THREE.MeshStandardMaterial({ roughness: .7, side: THREE.DoubleSide, map: canvasTex(512, 512, (x, w, h) => { const m = w/8, yb = y => h - y*m; x.fillStyle = '#f2efe8'; x.fillRect(0, 0, w, h);
    for (const [x0, x1] of [[.55, 3.85], [4.15, 7.45]]){ x.fillStyle = '#1d2124'; x.fillRect(x0*m, yb(4.3), (x1 - x0)*m, 4.2*m); x.fillRect(x0*m, yb(6.1), (x1 - x0)*m, 1.6*m); const gr = x.createLinearGradient(0, yb(4.2), 0, yb(.2)); gr.addColorStop(0, '#6f8790'); gr.addColorStop(1, '#3d4a50'); x.fillStyle = gr; x.fillRect(x0*m + 5, yb(4.2), (x1 - x0)*m - 10, 4*m);
      x.fillStyle = '#8fa3aa'; for (let k = 0; k < 4; k++) x.fillRect(x0*m + 5 + k*(x1 - x0)*m/4, yb(6.0), (x1 - x0)*m/4 - 6, 1.4*m); }
    for (const px of [0, 4]){ x.fillStyle = '#e6e1d6'; x.fillRect(px*m - .3*m, yb(6.4), .6*m, 6.4*m); x.strokeStyle = '#b8b0a2'; x.lineWidth = 2; for (let y = 0; y < 6.2; y += .3){ x.beginPath(); x.moveTo(px*m - .1*m, yb(y)); x.lineTo(px*m + .1*m, yb(y + .3)); x.stroke(); } x.fillStyle = '#d6cfc1'; x.fillRect(px*m - .38*m, yb(6.9), .76*m, .55*m); }
    for (let k = 0; k < 16; k++){ const cx = (k + .5)*w/16, r = w/32 - 2; x.fillStyle = '#d9d3c6'; x.beginPath(); x.arc(cx, yb(7), r, Math.PI, 0); x.fill(); x.fillStyle = '#f2efe8'; x.beginPath(); x.arc(cx, yb(7) + 3, r - 4, Math.PI, 0); x.fill(); x.fillStyle = '#c9c1b2'; x.fillRect(cx - r - 3, yb(7), 6, 8); }
    x.fillStyle = '#a9452c'; x.fillRect(0, 0, w, .35*m); }) });
  for (const [s0, t0, s1, t1] of [[S0, T0 - .35, 1198.6, T0 - .35], [S0 - .35, T1, S0 - .35, T0 - .35]]){ const L = Math.hypot(s1 - s0, t1 - t0); quad(s0, t0, s1, t1, Y, Y + BH, base, L/8, 1); }
  bx(S0 - .55, 1198.6, T0 - .55, T0, Y + BH - .1, Y + BH + .15, std(0xa9452c, .8)); bx(S0 - .55, S0, T0 - .55, T1, Y + BH - .1, Y + BH + .15, std(0xa9452c, .8));
  g.add(grp); mergeStatic(grp); }

export function build631(g, P3){ const grp = new THREE.Group(), b = CITY.bldgs.find(b => b.box && Math.abs(b.box[0] - 1097.4) < 1.2 && Math.abs(b.box[1] + 875.8) < 1.2); if (!b) return;
  const Y = b.top - b.h, H = b.h;
  const bay = new THREE.MeshStandardMaterial({ roughness: .8, side: THREE.DoubleSide, map: canvasTex(256, 820, (x, w, h) => { const m = w/4, yb = y => h - y*h/H;
    x.fillStyle = '#62676b'; x.fillRect(0, 0, w, h); x.fillStyle = '#70757a'; x.fillRect(0, 0, .5*m, h); x.fillStyle = '#565b5f'; x.fillRect(.5*m, 0, 3, h);
    x.fillStyle = '#23292d'; x.fillRect(.8*m, yb(3.7), 2.9*m, 3.4*m); const gr = x.createLinearGradient(0, yb(3.6), 0, yb(.4)); gr.addColorStop(0, '#9fb2b8'); gr.addColorStop(1, '#55666c'); x.fillStyle = gr; x.fillRect(.86*m, yb(3.64), 2.78*m, 3.28*m);
    x.fillStyle = '#5a5f63'; x.fillRect(.5*m, yb(4.9), 3.5*m, .7*m);
    for (const cx of [1.6, 2.9]){ x.fillStyle = '#d9dcdc'; x.fillRect(cx*m - .32*m, yb(8.7), .64*m, 3.1*m); x.fillStyle = '#2b3236'; x.fillRect(cx*m - .26*m, yb(8.64), .52*m, 2.98*m); x.fillStyle = '#d9dcdc'; x.fillRect(cx*m - .26*m, yb(7.3), .52*m, 3); }
    for (let k = 0; k < 4; k++){ const x0 = .6*m + k*.84*m, fw = .7*m, y0 = yb(9.4), y1 = yb(H - .9); x.fillStyle = '#74797e'; x.beginPath(); x.moveTo(x0, y0); x.lineTo(x0, y1 + .5*m); x.lineTo(x0 + fw/2, y1); x.lineTo(x0 + fw, y1 + .5*m); x.lineTo(x0 + fw, y0); x.fill();
      x.fillStyle = '#4f5458'; x.fillRect(x0, y1 + .5*m, 3, y0 - y1 - .5*m); }
    x.fillStyle = '#6b7074'; x.fillRect(0, 0, w, .25*m); }) });
  const quad = (s0, t0, s1, t1, m, ru) => { const a = P3(s0, t0, Y), c = P3(s1, t1, Y), geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute([...a, ...c, c[0], Y + H, c[2], a[0], Y + H, a[2]], 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, ru, 0, ru, 1, 0, 1], 2)); geo.setIndex([0, 1, 2, 0, 2, 3]); geo.computeVertexNormals(); grp.add(new THREE.Mesh(geo, m)); };
  quad(1097.4, -846.92, 1128.6, -846.92, bay, 31.2/4); quad(1128.68, -847, 1128.68, -875.8, bay, 28.8/4);
  // Bluestone Lane's tables under blue umbrellas on the Wilshire sidewalk
  const blue = std(0x2f6fd6, .8), pole = std(0xdddddd, .4), top = std(0xe8e4da, .6);
  for (const s of [1106.5, 1111.5, 1116.5]){ const t = -844.4, gh = landH(s, t), p = new THREE.Mesh(new THREE.CylinderGeometry(.03, .03, 2.5, 6), pole); p.position.set(...P3(s, t, gh + 1.25)); grp.add(p);
    const u = new THREE.Mesh(new THREE.ConeGeometry(1.3, .45, 12), blue); u.position.set(...P3(s, t, gh + 2.55)); grp.add(u); const tb = new THREE.Mesh(new THREE.CylinderGeometry(.45, .45, .05, 12), top); tb.position.set(...P3(s, t, gh + .74)); grp.add(tb); addSolid(s, t, .5); }
  g.add(grp); mergeStatic(grp); }

export function buildFire1(g, P3){ const grp = new THREE.Group(), b = CITY.bldgs.find(b => b.box && Math.abs(b.box[0] - 1152.6) < 1.2 && Math.abs(b.box[1] + 503) < 1.2); if (!b) return;
  const Y = b.top - b.h, S = 1152.6, TN = -503, TS = -456.2, L = TS - TN, HT = FIRE1[0].ht;
  const face = new THREE.MeshStandardMaterial({ roughness: .7, side: THREE.DoubleSide, map: canvasTex(2048, 440, (x, w, h) => { const m = w/L, yb = y => h - y*m; x.fillStyle = '#f1f0ec'; x.fillRect(0, 0, w, h);
    x.fillStyle = 'rgba(0,0,0,.06)'; for (let k = 1; k < L/4; k++) x.fillRect(k*4*m, 0, 2, h);
    x.fillStyle = '#20262a'; x.fillRect(.4*m, yb(9.3), 7.4*m, 9.1*m); x.fillStyle = '#5f7d88'; for (let i = 0; i < 6; i++) for (let j = 0; j < 4; j++) x.fillRect(.5*m + i*1.22*m, yb(9.2) + j*2.25*m, 1.12*m, 2.1*m);
    x.fillStyle = '#c62f2a'; x.fillRect(8.2*m, yb(7), 1.2*m, 7*m);
    for (let k = 0; k < 6; k++){ const x0 = (11 + k*5.6)*m, dw = 4.4*m; x.fillStyle = '#1b2023'; x.fillRect(x0, yb(4.9), dw, 4.9*m); x.fillStyle = '#7f98a0'; for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) x.fillRect(x0 + 5 + i*(dw - 10)/4, yb(4.8) + j*1.18*m, (dw - 10)/4 - 5, 1.08*m);
      x.fillStyle = '#2b3236'; x.fillRect(x0 + dw/2 - .35*m, yb(8.6), .7*m, .7*m); }
    x.fillStyle = '#3b3f42'; x.font = `bold ${Math.round(.55*m)}px Helvetica, Arial, sans-serif`; x.textBaseline = 'middle'; const txt = 'FIRE  STATION  NO  1'.split(''); txt.forEach((c, i) => x.fillText(c, (11.5 + i*1.45)*m, yb(5.6))); }) });
  { const a = P3(S - .08, TN, Y), c = P3(S - .08, TS, Y), geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute([...a, ...c, c[0], Y + HT, c[2], a[0], Y + HT, a[2]], 3));
    geo.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 1, 0, 1, 1, 0, 1], 2)); geo.setIndex([0, 1, 2, 0, 2, 3]); geo.computeVertexNormals(); grp.add(new THREE.Mesh(geo, face)); }
  const bx = (a, c, d, e, y0, y1, m) => { const me = new THREE.Mesh(new THREE.BoxGeometry(Math.abs(c - a), y1 - y0, Math.abs(e - d)), m); me.position.set(...P3((a + c)/2, (d + e)/2, (y0 + y1)/2)); grp.add(me); return me; };
  const white = std(0xf4f3ef, .6), steel = std(0xb9bec2, .35, .6);
  bx(S - 3.2, S + 6, TN - .5, TN + 9.4, Y + HT + .2, Y + HT + .8, white);
  for (const t of [TN + 2.5, TN + 6.5]){ const A = new THREE.Vector3(...P3(S, t, Y + 4.4)), B = new THREE.Vector3(...P3(S - 2.8, t, Y + HT + .2)), st = new THREE.Mesh(new THREE.CylinderGeometry(.07, .07, A.distanceTo(B), 8), steel); st.position.copy(A).add(B).multiplyScalar(.5); st.lookAt(B); st.rotateX(Math.PI/2); grp.add(st); }
  { const fp = new THREE.Mesh(new THREE.CylinderGeometry(.05, .06, 7, 8), steel); fp.position.set(...P3(S + 4, TN + 4, Y + HT + 3.5)); grp.add(fp);
    const fl = new THREE.Mesh(new THREE.PlaneGeometry(1.5, .8), new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, map: canvasTex(190, 100, (x, w, h) => { for (let i = 0; i < 13; i++){ x.fillStyle = i % 2 ? '#ffffff' : '#b22234'; x.fillRect(0, i*h/13, w, h/13 + 1); } x.fillStyle = '#3c3b6e'; x.fillRect(0, 0, w*.4, h*7/13); }, false) }));
    fl.position.set(...P3(S + 4, TN + 4.8, Y + HT + 6.5)); grp.add(fl); }
  const pot = std(0xa0563a, .85), shrub = std(0x5d7d45, .9);
  for (let k = 0; k <= 6; k++){ const t = TN + 10.7 + k*5.6 - .1, gh = landH(S - .8, t); bx(S - 1.2, S - .5, t - .35, t + .35, gh, gh + .75, pot); bx(S - 1.15, S - .55, t - .3, t + .3, gh + .75, gh + 1.1, shrub); addSolid(S - .85, t, .45); }
  g.add(grp); mergeStatic(grp); }

export function buildHistMuseum(g, P3){ const grp = new THREE.Group(), lib = CITY.bldgs.find(b => b.box && Math.abs(b.box[0] - 1030.8) < 1.2 && Math.abs(b.box[1] + 508) < 1.2); if (!lib) return;
  const B = lib.base, Y = lib.top - lib.h, TOP = Y + LIBRARY[0].ht;
  const quad = (s, t0, t1, y0, y1, m, ru = 1) => { const a = P3(s, t0, y0), c = P3(s, t1, y0), geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute([...a, ...c, c[0], y1, c[2], a[0], y1, a[2]], 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, ru, 0, ru, 1, 0, 1], 2)); geo.setIndex([0, 1, 2, 0, 2, 3]); geo.computeVertexNormals(); grp.add(new THREE.Mesh(geo, m)); };
  const side = new THREE.MeshStandardMaterial({ roughness: .7, side: THREE.DoubleSide, map: canvasTex(512, 820, (x, w, h) => { const m = w/8, yb = y => h - y*h/(TOP - B);
    x.fillStyle = '#cfc6b4'; x.fillRect(0, yb(5.2), w, 5.2*h/(TOP - B)); x.fillStyle = '#6f86b8'; x.fillRect(0, 0, w, yb(5.2)); x.fillStyle = 'rgba(40,50,80,.25)'; for (let k = 0; k < w; k += 9) x.fillRect(k, 0, 3, yb(5.2));
    x.fillStyle = '#eef0ee'; x.fillRect(0, yb(5.35), w, 10);
    for (const cx of [2, 6]){ x.fillStyle = '#f4f3ee'; x.fillRect(cx*m - 1.1*m, yb(3.6), 2.2*m, 2.6*m); x.fillStyle = '#4f6a74'; x.fillRect(cx*m - 1*m, yb(3.5), 2*m, 2.4*m); x.fillStyle = '#f4f3ee'; x.fillRect(cx*m - 2, yb(3.5), 4, 2.4*m);
      x.fillStyle = '#f4f3ee'; x.fillRect(cx*m - .9*m, yb(9.6), 1.8*m, 2.4*m); x.fillStyle = '#3f5560'; x.fillRect(cx*m - .8*m, yb(9.5), 1.6*m, 2.2*m); } }) });
  for (const [s, t0, t1] of [[1128.88, -426.2, -432.8], [1128.08, -432.8, -444.8], [1128.28, -452, -471.8]]) quad(s, t0, t1, B, TOP, side, Math.abs(t1 - t0)/8);
  // the museum's front: glass with white mullions, the canopy, the letters
  const D = 1122.88, T0 = -485.6, T1 = -493.8, glass = new THREE.MeshStandardMaterial({ roughness: .2, metalness: .3, side: THREE.DoubleSide, map: canvasTex(512, 256, (x, w, h) => { x.fillStyle = '#f4f3ee'; x.fillRect(0, 0, w, h);
    const gr = x.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#9db3ba'); gr.addColorStop(1, '#4e626a'); x.fillStyle = gr; for (let k = 0; k < 6; k++) x.fillRect(k*w/6 + 4, 8, w/6 - 8, h - 12);
    x.fillStyle = '#1d1f21'; x.fillRect(w*.36, h*.16, w*.28, h*.2); x.fillStyle = '#fff'; x.font = 'bold 15px Helvetica, Arial, sans-serif'; x.textAlign = 'center'; x.fillText('SANTA MONICA', w/2, h*.22); x.fillText('HISTORY MUSEUM', w/2, h*.33); }, false) });
  quad(D, T0, T1, B, B + 4.2, glass); quad(D, T0, T1, B + 4.2, TOP, side, 1);
  const cn = new THREE.Mesh(new THREE.BoxGeometry(2, .18, 9.2), std(0xf4f3ee, .6)); cn.position.set(...P3(D + 1, (T0 + T1)/2, B + 4.3)); grp.add(cn);
  const sg = new THREE.Mesh(new THREE.PlaneGeometry(4.2, .55), new THREE.MeshBasicMaterial({ transparent: true, side: THREE.DoubleSide, map: labelTex('MUSEUM', 'rgba(0,0,0,0)', '#f4f3ee', 1024, 136, 110) }));
  sg.position.set(...P3(D + .06, (T0 + T1)/2, B + 5.1)); sg.lookAt(new THREE.Vector3(...P3(D + 10, (T0 + T1)/2, B + 5.1))); grp.add(sg);
  g.add(grp); mergeStatic(grp); }

export function buildPostOffice(g, P3){ const grp = new THREE.Group(), b = CITY.bldgs.find(b => b.box && Math.abs(b.box[0] - 841.8) < 1.2 && Math.abs(b.box[1] + 695) < 1.2); if (!b) return;
  const Y = b.top - b.h, HT = POSTOFFICE[0].ht, S = 876.6, TN = -695, TS = -643.2, TC = (TN + TS)/2, gray = std(0x8e9297, .6), dark = std(0x26292b, .6);
  const bx = (a, c, d, e, y0, y1, m) => { const me = new THREE.Mesh(new THREE.BoxGeometry(Math.abs(c - a), y1 - y0, Math.abs(e - d)), m); me.position.set(...P3((a + c)/2, (d + e)/2, (y0 + y1)/2)); grp.add(me); return me; };
  const quad = (s, t0, t1, y0, y1, m, ru = 1) => { const a = P3(s, t0, y0), c = P3(s, t1, y0), geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute([...a, ...c, c[0], y1, c[2], a[0], y1, a[2]], 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, ru, 0, ru, 1, 0, 1], 2)); geo.setIndex([0, 1, 2, 0, 2, 3]); geo.computeVertexNormals(); grp.add(new THREE.Mesh(geo, m)); };
  // one bay per picture (4.3 m): a tall six-pane window with a black frame, two gray lines along the top
  const bay = new THREE.MeshStandardMaterial({ roughness: .7, side: THREE.DoubleSide, map: canvasTex(256, 536, (x, w, h) => { const m = w/4.3, yb = y => h - y*h/HT; x.fillStyle = '#f2f2ee'; x.fillRect(0, 0, w, h);
    x.fillStyle = '#1e2224'; x.fillRect(1*m, yb(6.4), 2.3*m, 4.6*m); x.fillStyle = '#4b5a60'; for (let i = 0; i < 2; i++) for (let j = 0; j < 3; j++) x.fillRect(1.08*m + i*1.12*m, yb(6.32) + j*1.5*m, 1.05*m, 1.42*m);
    x.fillStyle = '#8e9297'; x.fillRect(0, yb(8.3), w, .14*m); x.fillRect(0, yb(7.8), w, .14*m); }) });
  const N = Math.round((TS - TN)/4.3), bw = (TS - TN)/N; quad(S + .06, TN, TS, Y, Y + HT, bay, N);
  // the fins, sweeping out at the bottom
  for (let k = 0; k <= N; k++){ const t = TN + k*bw; bx(S, S + .45, t - .18, t + .18, Y, Y + HT - .3, gray); bx(S, S + .95, t - .2, t + .2, Y, Y + 1.2, gray); bx(S, S + .7, t - .19, t + .19, Y + 1.2, Y + 1.9, gray); }
  // the entrance: a black awning, the eagle panel and the name
  bx(S, S + 1.6, TC - 1.8, TC + 1.8, Y + 3.3, Y + 3.45, dark); bx(S + .02, S + .1, TC - 1.4, TC + 1.4, Y, Y + 3.2, dark);
  const plq = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 2.4), new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, roughness: .7, map: canvasTex(160, 240, (x, w, h) => { x.fillStyle = '#8e9297'; x.fillRect(0, 0, w, h); x.fillStyle = '#eef0f0'; x.font = 'bold 22px Helvetica, Arial, sans-serif'; x.textAlign = 'center';
    ['UNITED', 'STATES', 'POST', 'OFFICE'].forEach((s, i) => x.fillText(s, w/2, 50 + i*30)); x.strokeStyle = '#eef0f0'; x.lineWidth = 4; x.beginPath(); x.arc(w/2, 200, 22, 0, TAU); x.stroke(); }, false) }));
  plq.position.set(...P3(S + .12, TC, Y + 5.2)); plq.lookAt(new THREE.Vector3(...P3(S + 10, TC, Y + 5.2))); grp.add(plq);
  // the gravel strip and the black fence along 5th St, open at the entrance
  const gravel = new THREE.MeshStandardMaterial({ color: 0xb9b4aa, roughness: 1, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, side: THREE.DoubleSide });
  const fence = new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, transparent: true, alphaTest: .3, metalness: .4, roughness: .5, map: canvasTex(64, 64, (x, w, h) => { x.clearRect(0, 0, w, h); x.fillStyle = '#1d1f21'; x.fillRect(0, 0, w, 6); x.fillRect(0, h - 6, w, 6); for (let k = 0; k < 4; k++) x.fillRect(k*16 + 6, 0, 4, h); }) });
  for (const [t0, t1] of [[TN + .5, TC - 2.2], [TC + 2.2, TS - .5]]){ const a = P3(S + .3, t0, landH(S + .3, t0) + .04), c = P3(S + 2, t1, 0), geo = new THREE.BufferGeometry(), y0 = landH(S + 1, t0) + .04, y1 = landH(S + 1, t1) + .04;
    const p = [P3(S + .3, t0, y0), P3(S + 2, t0, y0), P3(S + 2, t1, y1), P3(S + .3, t1, y1)]; geo.setAttribute('position', new THREE.Float32BufferAttribute(p.flat(), 3)); geo.setIndex([0, 1, 2, 0, 2, 3]); geo.computeVertexNormals(); grp.add(new THREE.Mesh(geo, gravel));
    const L = t1 - t0, fa = P3(S + 2.05, t0, y0), fc = P3(S + 2.05, t1, y1), fg = new THREE.BufferGeometry(); fg.setAttribute('position', new THREE.Float32BufferAttribute([...fa, ...fc, fc[0], y1 + 1, fc[2], fa[0], y0 + 1, fa[2]], 3)); fg.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, L/.6, 0, L/.6, 1, 0, 1], 2)); fg.setIndex([0, 1, 2, 0, 2, 3]); fg.computeVertexNormals(); grp.add(new THREE.Mesh(fg, fence));
    for (let t = t0 + .5; t < t1; t += 1.1) addSolid(S + 2.05, t, .4); }
  g.add(grp); mergeStatic(grp); }

export function buildWilGlass(g, P3){ const grp = new THREE.Group(), b = CITY.bldgs.find(b => b.box && Math.abs(b.box[0] - 961.2) < 1.2 && Math.abs(b.box[1] + 877.4) < 1.2); if (!b) return;
  const Y = b.top - b.h, H = b.h, S0 = 961.2, S1 = 1005.6, T = -853.2, white = std(0xf4f5f3, .4, .3), conc = std(0xc9c6bf, .85);
  const glass = new THREE.MeshStandardMaterial({ roughness: .15, metalness: .3, side: THREE.DoubleSide, map: canvasTex(256, 512, (x, w, h) => { const yb = y => h - y*h/H;
    for (let k = 0; k < 2; k++){ const gr = x.createLinearGradient(0, yb(H), 0, yb(1.6)); gr.addColorStop(0, k ? '#6cc0c4' : '#9adbd8'); gr.addColorStop(1, k ? '#3f8f97' : '#5fb2b5'); x.fillStyle = gr; x.fillRect(k*w/2, 0, w/2, h); }
    x.fillStyle = '#2f4a52'; x.fillRect(0, yb(4.6), w, h*1.4/H); x.fillStyle = 'rgba(255,255,255,.55)'; for (let f = 0; f < 6; f++) x.fillRect(0, yb(2 + f*1.5), w, 2);
    x.fillStyle = '#b9b6ae'; x.fillRect(0, yb(1.6), w, h*1.6/H); }) });
  const a = P3(S0, T + .08, Y), c = P3(S1, T + .08, Y), geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute([...a, ...c, c[0], Y + H, c[2], a[0], Y + H, a[2]], 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, (S1 - S0)/7.4, 0, (S1 - S0)/7.4, 1, 0, 1], 2)); geo.setIndex([0, 1, 2, 0, 2, 3]); geo.computeVertexNormals(); grp.add(new THREE.Mesh(geo, glass));
  for (let s = S0; s <= S1 + .01; s += (S1 - S0)/12){ const me = new THREE.Mesh(new THREE.BoxGeometry(.18, H + .2, .7), white); me.position.set(...P3(s, T + .35, Y + 1.6 + (H - 1.6 + .2)/2 + .4)); grp.add(me); }
  const N = 24; for (let i = 0; i < N; i++){ const u0 = i/N, u1 = (i + 1)/N, sag = u => 6.4 - 2.2*Math.sin(u*Math.PI), sa = S0 + (S1 - S0)*u0, sb = S0 + (S1 - S0)*u1, ya = Y + sag(u0), yb2 = Y + sag(u1);
    const L = Math.hypot(sb - sa, yb2 - ya), me = new THREE.Mesh(new THREE.BoxGeometry(L + .05, .35, .5), white); me.position.set(...P3((sa + sb)/2, T + .5, (ya + yb2)/2)); me.rotation.z = Math.atan2(yb2 - ya, P3(sb, T, 0)[0] - P3(sa, T, 0)[0]); grp.add(me); }
  for (let k = 0; k < 4; k++){ const sc = (S0 + S1)/2, w = 10 - k*.0; const me = new THREE.Mesh(new THREE.BoxGeometry(w, .3, .45), conc); me.position.set(...P3(sc, T + 2.4 - k*.45, Y + .15 + k*.3)); grp.add(me); }
  g.add(grp); mergeStatic(grp); }

export function buildGold(g, P3){ const grp = new THREE.Group(), M = {}, mat = (hex, r = .8, m = 0) => M[hex + ':' + r] || (M[hex + ':' + r] = std(hex, r, m)), glass = std(0x33485a, .15, .5), rail = new THREE.MeshStandardMaterial({ color: 0xbfdde2, roughness: .1, transparent: true, opacity: .4 });
  for (const b of CITY.bldgs){ if (!b.box) continue; const G = goldOf(b); if (!G) continue; const P = b.p, [s0, t0, s1, t1] = b.box, sc = (s0 + s1)/2, tc = (t0 + t1)/2, gy = b.base + .4, H = G.ht || b.h, top = b.top - b.h + H, n = Math.max(1, Math.round((top - gy)/3.1)), fh = (top - gy)/n, h = G.h;
    for (let i = 0; i < P.length; i++){ const a = P[i], c = P[(i + 1) % P.length], L = Math.hypot(c[0] - a[0], c[1] - a[1]); if (L < 2.2 || Math.abs(c[1] - a[1]) < L*.8) continue; const ms = (a[0] + c[0])/2, mt = (a[1] + c[1])/2, sd = inPoly(P, ms + .25, mt) ? -1 : 1;   // (the walls that face PCH (+1) or the beach (-1))
      const A = new THREE.Vector3(...P3(a[0], a[1], 0)), B = new THREE.Vector3(...P3(c[0], c[1], 0)), ry = -Math.atan2(B.z - A.z, B.x - A.x), out = new THREE.Vector3(Math.sin(ry), 0, Math.cos(ry)); if (out.x*sd < 0) out.negate(); const al = B.clone().sub(A).normalize();
      const bx = (u, y, w, hh, d, m, o = d/2) => { const me = new THREE.Mesh(new THREE.BoxGeometry(w, hh, d), m); me.position.copy(A).add(B).multiplyScalar(.5).addScaledVector(al, u).addScaledVector(out, o); me.position.y = y; me.rotation.y = ry; grp.add(me); return me; };
      const street = sd > 0 && ms > s1 - 5, sand = sd < 0 && ms < s0 + 5; if (!street && !sand) continue;
      if (street){ const gw = Math.min(2.6, L - .6), k = L > 6.4 ? 2 : 1; if (!G.nb) for (let q = 0; q < k; q++){ const u = k === 2 ? (q ? 1 : -1)*L*.25 : 0; bx(u, gy + 1.15, gw, 2.3, .08, mat(G.x === 'low' ? 0xf4f3ee : h % 2 ? 0xe9e7e1 : 0x77736c)); for (let y = .55; y < 2.2; y += .55) bx(u, gy + y, gw, .03, .1, mat(0x9b978f)); }
        for (let f = 1; f < n; f++){ const y = gy + f*fh + fh*.5; if (G.x === 'block'){ const m = mat(0xc7d3cf, .3); bx(-L*.2, y, 1.3, 1.5, .1, m); bx(L*.27, y, .8, 1.2, .08, glass); continue; }
          const k2 = L > 5 ? 2 : 1, ww = h % 3 === 1 ? .7 : 1.15; for (let q = 0; q < k2; q++){ const u = k2 === 2 ? (q ? 1 : -1)*L*.24 : (h % 2 ? L*.12 : 0); bx(u, y, ww + .16, 1.46, .06, mat(0xf1efe9)); bx(u, y, ww, 1.3, .1, glass); } }
        if (G.x === 'panel'){ bx(0, gy + (top - gy)*.52, L*.62, (top - gy)*.8, .25, mat(G.p)); bx(0, gy + 3.9, 1.9, 1.9, .55, mat(0xf0efea)); bx(0, gy + 3.9, .8, .8, .62, glass); bx(0, top - 2.6, .35, 2, .32, glass); }
        if (G.x === 'rust'){ const sh = new THREE.Shape([[-L*.5, 0], [L*.1, 0], [L*.5, 3.2], [L*.2, 6.6], [-L*.5, 5.4]].map(q => new THREE.Vector2(...q))), me = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: 1.1, bevelEnabled: false }), mat(0xa34f35)); me.position.copy(A).add(B).multiplyScalar(.5); me.position.y = gy + 3; me.rotation.y = Math.atan2(out.x, out.z); grp.add(me); bx(-L*.1, gy + 6, L*.3, 2.2, 1.2, glass); }
        if (G.x === 'round') for (let f = 1; f < n; f++){ const me = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 1.5, 1, 20, 1, false, 0, TAU), mat(0xf7f3e6)); me.position.copy(A).add(B).multiplyScalar(.5); me.position.y = gy + f*fh + .5; grp.add(me); } }
      else for (let f = n > 1 && G.x !== 'low' ? 0 : 99; f < n; f++){ const y = gy + f*fh, w = L - .7, k = Math.max(1, Math.round(w/1.7)); bx(0, y + 1.35, w, 2.3, .06, glass); for (let q = 0; q <= k; q++) bx(-w/2 + w*q/k, y + 1.35, .07, 2.35, .1, mat(h % 2 ? 0xf3f2ee : 0x4a4d50));   // the beach side: glass, and a balcony on each floor
        if (f){ bx(0, y + .05, L - .2, .18, 1.3, mat(0xe8e6df)); bx(0, y + .66, L - .3, 1, .04, rail, 1.26); bx(0, y + 1.17, L - .3, .05, .07, mat(0xd9d9d5), 1.26); } } }
    const put = (ge, m, s, t, y, ry = 0) => { const me = new THREE.Mesh(ge, m); me.position.set(...P3(s, t, y)); me.rotation.y = ry; grp.add(me); return me; }, W = s1 - s0, D = t1 - t0;
    if (G.x === 'deck' || G.x === 'pergola' || G.x === 'panel' || G.x === 'round'){ const s = s0 + Math.min(5, W*.3), w = Math.min(5, W*.45), d = Math.max(2, D - 2.4);   // a deck on the roof, some with a white pergola
      if (inPoly(P, s, tc)){ put(new THREE.BoxGeometry(w, .08, d), mat(0xa98a66), s, tc, top + .06); if (G.x !== 'deck' || h % 2){ for (const a of [-1, 1]) for (const c of [-1, 1]) put(new THREE.BoxGeometry(.14, 2.4, .14), mat(0xf4f4f1), s + a*w*.45, tc + c*d*.45, top + 1.2); for (let q = 0; q < 8; q++) put(new THREE.BoxGeometry(.1, .14, d), mat(0xf4f4f1), s - w*.45 + w*.9*q/7, tc, top + 2.45); } } }
    if (G.x === 'gable' || G.x === 'mansard'){ const sh = new THREE.Shape((G.x === 'gable' ? [[-D/2 - .2, 0], [D/2 + .2, 0], [0, D*.36]] : [[-D/2, 0], [D/2, 0], [D/2 - .8, 1.9], [-D/2 + .8, 1.9]]).map(q => new THREE.Vector2(...q))), len = G.x === 'gable' ? W*.96 : W*.5, me = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: len, bevelEnabled: false }), mat(G.rf, .5)); me.position.set(...P3(s1 - .1 - len, tc, top)); me.rotation.y = Math.PI/2; grp.add(me); }
    if (G.nb){ const sw = pchMid(tc) - pchHalf(tc) - 2.6; if (sw - s1 > .6 && sw - s1 < 16){ const me = new THREE.Mesh(new THREE.BoxGeometry(.8, 2, t1 - t0 - .6), mat(h % 3 ? 0x4f6b38 : 0xefece3, .95)); me.position.set(...P3(sw, tc, landH(sw, tc) + .95)); grp.add(me); } }   // (hedges and white walls along PCH)
    else if (G.x !== 'low' && h % 3 !== 2){ const sw = s1 + 1.6, gap = pchMid(tc) - pchHalf(tc) - 2.1 - sw; if (gap > 1.2){ const a = t1 - .5; put(new THREE.BoxGeometry(gap, h % 2 ? 1.5 : 1.1, .35), mat(h % 2 ? 0x55733c : 0xe4e1d8, .95), sw + gap/2, a, landH(sw, a) + .6); } }   // (a hedge or a low wall beside the driveway: a guess)
    if (n > 1 && h % 2) put(new THREE.BoxGeometry(1.5, .9, 1.2), mat(0xbdbfbd), s1 - Math.min(5, W*.3), tc, top + .45); }   // (a vent box)
  g.add(grp); mergeStatic(grp); }

export function buildShores(g, P3){ const grp = new THREE.Group(), M = {}, mat = (hex, r = .8) => M[hex + ':' + r] || (M[hex + ':' + r] = std(hex, r)), glass = mat(0x46525a, .2);
  const facade = canvasTex(512, 128, (x, w, h) => { x.fillStyle = '#f3f3ef'; x.fillRect(0, 0, w, h);   // one floor (3.1 m) of one stretch (14.4 m)
    const balc = (a, b) => { x.fillStyle = '#59636a'; x.fillRect(a, 16, b - a, 92); x.fillStyle = '#39434a'; x.fillRect(a + 6, 24, b - a - 12, 54); x.fillStyle = 'rgba(0,0,0,.28)'; x.fillRect(a, 16, b - a, 14); x.fillStyle = '#d9dad6'; for (let i = a; i < b; i += 7) x.fillRect(i, 74, 2, 34); x.fillRect(a, 72, b - a, 4); };
    balc(14, 88); balc(98, 172); x.fillStyle = '#4b4f50'; x.fillRect(196, 10, 7, 106); x.fillRect(212, 10, 7, 106); x.fillStyle = '#d5d6d2'; x.fillRect(240, 18, 92, 88); x.fillStyle = '#8a9aa6'; x.fillRect(246, 26, 38, 70); x.fillStyle = '#70808c'; x.fillRect(288, 26, 38, 70); x.fillStyle = '#4b4f50'; x.fillRect(350, 10, 7, 106); balc(372, 438); balc(446, 506);
    x.fillStyle = 'rgba(0,0,0,.10)'; x.fillRect(0, 120, w, 4); });
  const fm = new THREE.MeshStandardMaterial({ map: facade, roughness: .75, side: THREE.DoubleSide }), pos = [], uv = [];
  for (const b of CITY.bldgs){ if (!b.box) continue; const Q = shoreOf(b); if (!Q) continue; const P = b.p, gy = b.base + .4, [s0, t0, s1, t1] = b.box;
    const bx = (a, c, d, e, y0, y1, hex) => { const me = new THREE.Mesh(new THREE.BoxGeometry(Math.abs(c - a), y1 - y0, Math.abs(e - d)), typeof hex === 'number' ? mat(hex) : hex); me.position.set(...P3((a + c)/2, (d + e)/2, (y0 + y1)/2)); grp.add(me); return me; };
    if (Q.tower){ const n = 17, y0 = gy, fh = (b.top - y0 - .9)/n;
      P.forEach((a, i) => { const c = P[(i + 1) % P.length], L = Math.hypot(c[0] - a[0], c[1] - a[1]); if (L < 20) return; const o = inPoly(P, (a[0] + c[0])/2, (a[1] + c[1])/2 + .4) ? -.07 : .07, k = Math.round(L/14.4), A = P3(a[0], a[1] + o, y0 + fh), B = P3(c[0], c[1] + o, y0 + fh), C = P3(a[0], a[1] + o, y0 + fh*n), D = P3(c[0], c[1] + o, y0 + fh*n); pos.push(...A, ...B, ...C, ...C, ...B, ...D); uv.push(0, 0, k, 0, 0, n - 1, 0, n - 1, k, 0, k, n - 1); });
      for (const [se, d] of [[s0, -1], [s1, 1]]) for (const te of [t0 + 3.4 + (d > 0 ? 4.6 : 0), t1 - 3.4 - (d > 0 ? 0 : 5.4)]) if (inPoly(P, se - d*2.6, te)) for (let f = 1; f < n; f++){ let sw = se + d; while (!inPoly(P, sw, te)) sw -= d*.1; const y = y0 + f*fh; bx(sw, sw + d*.12, te - 1.7, te + 1.7, y + .25, y + fh - .35, glass); bx(sw, sw + d*1.1, te - 1.9, te + 1.9, y - .08, y + .12, 0xf6f6f3); bx(sw + d*1.02, sw + d*1.1, te - 1.9, te + 1.9, y + .12, y + 1, 0xdfe0dc); }   // the balconies at the ends
      bx((s0 + s1)/2 - 6, (s0 + s1)/2 + 5, (t0 + t1)/2 - 3.5, (t0 + t1)/2 + 3.5, b.top, b.top + 4.2, 0xf1f1ed); bx((s0 + s1)/2 - 3, (s0 + s1)/2 + 1, (t0 + t1)/2 - 2, (t0 + t1)/2 + 2, b.top + 4.2, b.top + 5.4, 0xe3e3de); }
    if (Q.colony){ const top = b.top, pale = 0xc6c5be, dark = 0x8d8c86, rail = 0xc9ab78, wallAt = t => { let s = s0 - .5; while (s < s0 + 16 && !inPoly(P, s, t)) s += .2; return s; };
      for (let t = t0 + 1.6; t < t1 - 9; t += 9.6){ const sc = wallAt(t + 1.3), sb = wallAt(t + 4.6), sw = wallAt(t + 7.8); if (Math.max(sc, sb, sw) > s0 + 15) continue;
        bx(sc - .5, sc + 1.9, t, t + 2.6, gy - .4, top + 2.6, pale);   // the chimney tower and its two round vents
        for (const u of [.68, 1.92]){ const sh = new THREE.Shape(); sh.absarc(0, 0, .62, 0, Math.PI, false); sh.lineTo(-.5, 0); sh.absarc(0, 0, .5, Math.PI, 0, true); sh.closePath(); const v = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: 2.4, bevelEnabled: false, curveSegments: 10 }), mat(0xcfcec8)); v.rotation.y = Math.PI/2; v.position.set(...P3(sc - .5, t + u, top + 2.6)); grp.add(v);
          const di = new THREE.Mesh(new THREE.CircleGeometry(.5, 14, 0, Math.PI), mat(0x33363a)); di.rotation.y = -Math.PI/2; di.position.set(...P3(sc - .3, t + u, top + 2.6)); grp.add(di); }
        bx(sb - 1, sb + .4, t + 2.9, t + 6.3, gy + 2.6, top - .7, dark); bx(sb - 1.05, sb - .98, t + 3.3, t + 5.9, gy + 3.6, top - 1.2, glass); bx(sb - .1, sb + .02, t + 3.2, t + 6, gy, gy + 2.4, glass); { const r = bx(sb - 1.1, sb + 1.5, t + 2.9, t + 6.3, top - .35, top - .22, mat(0x3f4d5a, .25)); r.rotation.z = .5; }   // the grey bay under its sloping glass roof
        bx(sw - .08, sw + .02, t + 6.7, t + 9.2, gy + 3.4, gy + 5.7, glass); bx(sw - 1.3, sw, t + 6.5, t + 9.4, gy + 2.9, gy + 3.15, 0xf6f5f1); bx(sw - .08, sw + .02, t + 6.8, t + 9.1, gy, gy + 2.4, glass); for (const y of [3.5, 3.8, 4.1]) bx(sw - 1.28, sw - 1.22, t + 6.5, t + 9.4, gy + y, gy + y + .06, rail); for (const d of [6.5, 7.9, 9.3]) bx(sw - 1.28, sw - 1.22, t + d, t + d + .06, gy + 3.15, gy + 4.16, rail); }   // the white part and its balcony
      for (let t = t0 - 1; t < t1; t += 4){ const s = Math.max(s0 - 2, 259.9), h = landH(s, t + 2); bx(s - .12, s + .12, t, Math.min(t1 + 1, t + 4.02), h - .5, h + 1.6, 0xeeede8); bx(s - .22, s + .2, t, Math.min(t1 + 1, t + 4.02), h + 1.45, h + 1.75, 0x7d8f3a); } } }   // the garden wall with ivy on it
  if (pos.length){ const ge = new THREE.BufferGeometry(); ge.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); ge.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); ge.computeVertexNormals(); const me = new THREE.Mesh(ge, fm); me.receiveShadow = true; g.add(me); }
  g.add(grp); mergeStatic(grp); }

export function buildMBV(g, P3){ if (!SOUTHP.on) return; const grp = new THREE.Group(), conc = std(0xb9b3a4, .85), steel = std(0xa8adb0, .35, .7), blue = std(0x273a80, .5), black = std(0x23282c, .6), pad = std(0x2f5fb0, .7), tile = std(0xaebfd4, .35, .25), dark = std(0x1d2022, .9);
  const at = (ge, m, s, t, y, ry = 0) => { const me = new THREE.Mesh(ge, m); me.position.set(...P3(s, t, y)); me.rotation.y = ry; me.castShadow = true; grp.add(me); return me; }, G = landH(180, 3495), flat = (P, m, y, N = 8) => { const pos = []; for (let i = 0; i < P.length - 2; i++){ const A = P[0], B = P[i + 1], C = P[i + 2], V = (u, v) => { const s = A[0] + (B[0] - A[0])*u + (C[0] - A[0])*v, t = A[1] + (B[1] - A[1])*u + (C[1] - A[1])*v; return P3(s, t, landH(s, t) + y); }; for (let a = 0; a < N; a++) for (let b = 0; b < N - a; b++){ pos.push(...V(a/N, b/N), ...V((a + 1)/N, b/N), ...V(a/N, (b + 1)/N)); if (b < N - a - 1) pos.push(...V((a + 1)/N, b/N), ...V((a + 1)/N, (b + 1)/N), ...V(a/N, (b + 1)/N)); } }
    const ge = new THREE.BufferGeometry(); ge.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); ge.computeVertexNormals(); const me = new THREE.Mesh(ge, m); m.side = THREE.DoubleSide; m.polygonOffset = true; m.polygonOffsetFactor = m.polygonOffsetUnits = -4; me.receiveShadow = true; g.add(me); };
  flat(MBV.gym, std(0x3c4043, .95), .07);
  const mesh = new THREE.MeshStandardMaterial({ map: canvasTex(64, 64, (x, w, h) => { x.clearRect(0, 0, w, h); x.strokeStyle = '#9ba1a4'; x.lineWidth = 2; for (let i = 0; i <= 64; i += 8){ x.beginPath(); x.moveTo(i, 0); x.lineTo(i, 64); x.moveTo(0, i); x.lineTo(64, i); x.stroke(); } }), transparent: true, alphaTest: .3, side: THREE.DoubleSide, roughness: .5 });
  for (const [a, b] of mbvFence()){ const A = new THREE.Vector3(...P3(a[0], a[1], G)), B = new THREE.Vector3(...P3(b[0], b[1], G)), L = A.distanceTo(B), ry = -Math.atan2(B.z - A.z, B.x - A.x), n = Math.max(1, Math.round(L/2.4)), mid = A.clone().add(B).multiplyScalar(.5), put = (ge, m, x, y, z = 0) => { const me = new THREE.Mesh(ge, m); me.position.copy(mid).add(new THREE.Vector3(x, y, z).applyAxisAngle(new THREE.Vector3(0, 1, 0), ry)); me.rotation.y = ry; grp.add(me); };   // the fence
    put(new THREE.BoxGeometry(L, .5, .45), conc, 0, .15); for (const y of [.62, 1.42]) put(new THREE.BoxGeometry(L, .08, .08), steel, 0, y); for (let k = 0; k <= n; k++) put(new THREE.BoxGeometry(.08, 1.1, .08), steel, -L/2 + L*k/n, .9); const me = new THREE.PlaneGeometry(L, .8), uv = me.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i)*L*1.4, uv.getY(i)*1.2); put(me, mesh, 0, 1.02);
    for (let k = 0; k < n*2; k++) for (const z of [-.24, .24]){ const x = -L/2 + L*(k + .5)/(n*2); put(new THREE.BoxGeometry(.55, .26, .03), black, x, .2, z); put(new THREE.BoxGeometry(.4, .05, .05), steel, x, .2, z); } }
  { const T0 = 3505.6, T1 = 3516, S0 = 172.6, S1 = 184.6, H = 5, prof = r => { const sh = new THREE.Shape(); sh.moveTo(0, 0); sh.lineTo(0, 1.5); sh.quadraticCurveTo(.3, H - .3 + r, 3.6, H + r); sh.lineTo(T1 - T0, H + r); sh.lineTo(T1 - T0, 0); sh.closePath(); return sh; };   // the building: a curved front (toward the gym)
    const bar = (r, s0, s1, m) => { const me = at(new THREE.ExtrudeGeometry(prof(r), { depth: s1 - s0, bevelEnabled: false, curveSegments: 14 }), m, s1, T0, G); me.rotation.y = -Math.PI/2; me.position.set(...P3(s1, T0, G)); return me; };
    bar(0, S0, S1, tile); for (const [a, b] of [[S0 - .5, S0], [S1, S1 + .5]]) bar(1.1, a, b, conc);
    for (const c of [S0 + 3.1, S1 - 3.1]){ at(new THREE.BoxGeometry(3.9, 2.7, 1.5), dark, c, T0 + .55, G + 1.4); at(new THREE.BoxGeometry(4, .75, 1), std(0xd9cfa8, .8), c, T0 + .42, G + 3); }
    { const sg = at(new THREE.PlaneGeometry(9.5, .7), new THREE.MeshBasicMaterial({ map: labelTex('MUSCLE BEACH VENICE', '#8fa0bb', '#eef2f7', 1024, 76, 62) }), (S0 + S1)/2, T0 + 3.5, G + H + .45, Math.PI); at(new THREE.BoxGeometry(S1 - S0, .85, .12), std(0x8fa0bb, .6), (S0 + S1)/2, T0 + 3.6, G + H + .42); sg.position.z -= .02; }
    for (const [k, r] of [[0, 2.3], [1, 1.9], [2, 1.45]]) for (const d of [-1, 1]){ const me = at(new THREE.CylinderGeometry(r, r, .42, 28), black, (d > 0 ? S1 + .75 : S0 - .75) + d*k*.46, T0 + 4.6, G + 3); me.rotation.z = Math.PI/2; }
    LAND_BOXES.push([S0 - .5, T0, S1 + 1.9, T1, G + H]); }
  { const s = 164.5, t = 3496, h = landH(s, t); at(new THREE.BoxGeometry(11, .9, 8), conc, s, t, h + .45); LAND_BOXES.push([s - 5.5, t - 4, s + 5.5, t + 4, h + .9]); const Y = h + .9;   // the stage, and the giant holding up a weight
    for (const d of [-1, 1]){ at(new THREE.BoxGeometry(.7, 4, .7), conc, s + d*1.9, t, Y + 2); const arm = at(new THREE.BoxGeometry(3.3, .7, .7), conc, s + d*1.75, t, Y + 5.6); arm.rotation.z = -d*.72; at(new THREE.BoxGeometry(1.9, 2.3, 1.7), blue, s + d*3.5, t, Y + 3.9); at(new THREE.BoxGeometry(1.5, .5, .6), conc, s + d*2.5, t, Y + 4.1); }
    at(new THREE.BoxGeometry(4.6, .65, .7), conc, s, t, Y + 4.05); const w = at(new THREE.CylinderGeometry(1.5, 1.5, 1.2, 32), black, s, t, Y + 7.1); w.rotation.x = Math.PI/2; at(new THREE.BoxGeometry(3.1, 2.4, .12), black, s, t, Y + 1.3); }
  for (const [s, t, n] of MBV.kit){ const y = landH(s, t) + .08, b = (w, h, d, m, x, yy, z) => at(new THREE.BoxGeometry(w, h, d), m, s + x, t + z, y + yy), plate = (x, yy, z, r = .24) => { const me = at(new THREE.CylinderGeometry(r, r, .1, 16), black, s + x, t + z, y + yy); me.rotation.z = Math.PI/2; };
    if (n === 'bench press'){ b(.34, .1, 1.3, pad, 0, .48, 0); b(.08, .45, 1.1, steel, 0, .22, 0); for (const x of [-.6, .6]) b(.07, 1.1, .07, steel, x, .55, -.5); b(1.9, .04, .04, steel, 0, 1.08, -.5); for (const x of [-.82, .82]) plate(x, 1.08, -.5); }
    else if (n === 'squat rack'){ for (const x of [-.65, .65]) for (const z of [-.5, .5]) b(.09, 2.3, .09, steel, x, 1.15, z); for (const z of [-.5, .5]) b(1.4, .09, .09, steel, 0, 2.3, z); b(2, .05, .05, steel, 0, 1.45, -.58); for (const x of [-.88, .88]) plate(x, 1.45, -.58, .28); }
    else if (n === 'pull-up bars'){ for (const x of [-1, 1]) b(.1, 2.5, .1, steel, x, 1.25, 0); b(2.1, .06, .06, steel, 0, 2.45, 0); b(.9, .06, .06, steel, 0, 1.2, 0); }
    else { for (const yy of [.45, .85]){ b(1.8, .06, .4, steel, 0, yy, 0); for (let k = -3; k <= 3; k++){ const x = k*.25; plate(x - .07, yy + .12, 0, .08); plate(x + .07, yy + .12, 0, .08); } } for (const x of [-.85, .85]) b(.07, .9, .4, steel, x, .45, 0); } }
  const white = new THREE.MeshBasicMaterial({ color: 0xe9e9e4 });
  for (const C of MBV.courts){ flat(C, std(0x5b6268, .95), .07); let [a, b, c, d] = C; if (Math.hypot(b[0] - a[0], b[1] - a[1]) > Math.hypot(c[0] - b[0], c[1] - b[1])) [a, b, c, d] = [b, c, d, a];   // the courts: a-b and c-d are the ends with the hoops
    const pt = (u, v) => [lerp(lerp(a[0], b[0], u), lerp(d[0], c[0], u), v), lerp(lerp(a[1], b[1], u), lerp(d[1], c[1], u), v)], ln = P => { for (let i = 0; i < P.length - 1; i++){ const p = P[i], q = P[i + 1], l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, x = -(q[1] - p[1])/l*.04, z = (q[0] - p[0])/l*.04; flat([[p[0] + x, p[1] + z], [q[0] + x, q[1] + z], [q[0] - x, q[1] - z], [p[0] - x, p[1] - z]], white, .1, 4); } }, W = Math.hypot(b[0] - a[0], b[1] - a[1]), LL = Math.hypot(d[0] - a[0], d[1] - a[1]);
    ln([pt(.02, .01), pt(.98, .01), pt(.98, .99), pt(.02, .99), pt(.02, .01)]); ln([pt(.02, .5), pt(.98, .5)]); for (const e of [0, 1]){ const v = x => e ? 1 - x : x, kw = 1.83/W, kl = 5.8/LL; ln([pt(.5 - kw, v(.01)), pt(.5 - kw, v(kl)), pt(.5 + kw, v(kl)), pt(.5 + kw, v(.01))]);
      const P = pt(.5, v(-.01)), Q = pt(.5, v(.1)), h = landH(...P), ry = Math.atan2(Q[0] - P[0], Q[1] - P[1]), dx = Math.sin(ry), dz = Math.cos(ry); at(new THREE.CylinderGeometry(.09, .11, 3.6, 8), steel, P[0], P[1], h + 1.8); at(new THREE.BoxGeometry(.1, .1, 1.1), steel, P[0] + dx*.5, P[1] + dz*.5, h + 3.4, ry); at(new THREE.BoxGeometry(1.8, 1.05, .06), white, P[0] + dx, P[1] + dz, h + 3.45, ry); const rim = at(new THREE.TorusGeometry(.23, .02, 6, 18), std(0xe2571e, .5), P[0] + dx*1.3, P[1] + dz*1.3, h + 3.05); rim.rotation.x = Math.PI/2; } }
  g.add(grp); mergeStatic(grp); }

export function buildVPlay(g, P3){ if (!SOUTHP.on) return; const grp = new THREE.Group(), conc = std(0xc3bfb4, .85), steel = std(0x8b9296, .4, .6), flat = (P, hex, y, N = 8) => { const pos = []; for (let i = 0; i < P.length - 2; i++){ const A = P[0], B = P[i + 1], C = P[i + 2], V = (u, v) => { const s = A[0] + (B[0] - A[0])*u + (C[0] - A[0])*v, t = A[1] + (B[1] - A[1])*u + (C[1] - A[1])*v; return P3(s, t, landH(s, t) + y); }; for (let a = 0; a < N; a++) for (let b = 0; b < N - a; b++){ pos.push(...V(a/N, b/N), ...V((a + 1)/N, b/N), ...V(a/N, (b + 1)/N)); if (b < N - a - 1) pos.push(...V((a + 1)/N, b/N), ...V((a + 1)/N, (b + 1)/N), ...V(a/N, (b + 1)/N)); } }
    const ge = new THREE.BufferGeometry(); ge.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); ge.computeVertexNormals(); const m = flat['m' + hex] ||= Object.assign(new THREE.MeshStandardMaterial({ color: hex, roughness: .95, side: THREE.DoubleSide, polygonOffset: true }), { polygonOffsetFactor: y > .08 ? -7 : -4, polygonOffsetUnits: y > .08 ? -7 : -4 }); const me = new THREE.Mesh(ge, m); me.receiveShadow = true; grp.add(me); };
  const wall = (a, b, h, th, m) => { const y = Math.min(landH(...a), landH(...b)) - .3, A = new THREE.Vector3(...P3(a[0], a[1], y)), B = new THREE.Vector3(...P3(b[0], b[1], y)), L = A.distanceTo(B), me = new THREE.Mesh(new THREE.BoxGeometry(L, h + .3, th), m); me.position.copy(A).add(B).multiplyScalar(.5); me.position.y = y + (h + .3)/2; me.rotation.y = -Math.atan2(B.z - A.z, B.x - A.x); me.castShadow = true; return { me, L }; };
  VPLAY.walls.forEach(([a, b], i) => { const { me, L } = wall(a, b, 1.8, .25, conc); grp.add(me); VPLAY.tex[i] = [0, 1].map(sd => { const cv = document.createElement('canvas'); cv.width = 1024; cv.height = 128; const x = cv.getContext('2d'), R = mulberry(500 + i*10 + sd); x.fillStyle = ['#23a6c4', '#f2efe6', '#6a3fa0', '#2f9e6e'][i*2 + sd]; x.fillRect(0, 0, 1024, 128); for (let k = 0; k < 34; k++) paintOn(x, R, 1024, 128); const T = new THREE.CanvasTexture(cv); T.colorSpace = THREE.SRGBColorSpace;   // (its own picture, kept so you can paint on it)
      const p = new THREE.Mesh(new THREE.PlaneGeometry(L, 1.85), new THREE.MeshStandardMaterial({ map: T, roughness: .85 })); p.position.copy(me.position).add(new THREE.Vector3(0, .12, sd ? -.135 : .135).applyAxisAngle(new THREE.Vector3(0, 1, 0), me.rotation.y)); p.rotation.y = me.rotation.y + (sd ? Math.PI : 0); g.add(p); return T; }); });
  const H = VPLAY.hand; for (let k = 0; k < 3; k++) flat(H.open.slice(k*4, k*4 + 4), 0x8d9aa3, .07); flat(H.covered, 0x86939c, .07); const tan = std(0xb3a382, .9); grp.add(wall(...H.back, 5.6, .35, tan).me); for (const w of H.sides) grp.add(wall(...w, 3.6, .25, tan).me);   // (tan, as in a Sept 2022 photo)
  { const y = landH(125, 3443) + 6.1, pos = []; const Q = H.roof.map(p => P3(p[0], p[1], y)), R2 = H.roof.map(p => P3(p[0], p[1], y + .25)), f = (a, b, c, d) => pos.push(...a, ...b, ...c, ...a, ...c, ...d); f(...Q); f(...R2); for (let i = 0; i < 4; i++) f(Q[i], Q[(i + 1) % 4], R2[(i + 1) % 4], R2[i]); const ge = new THREE.BufferGeometry(); ge.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); ge.computeVertexNormals(); const me = new THREE.Mesh(ge, new THREE.MeshStandardMaterial({ color: 0xd9d6cc, roughness: .8, side: THREE.DoubleSide })); me.castShadow = true; g.add(me);   // the roof, on posts
    for (const f2 of [.02, .25, .5, .75, .98]) for (const [a, b] of [[H.roof[1], H.roof[2]], [H.roof[0], H.roof[3]]]){ const s = lerp(a[0], b[0], f2), t = lerp(a[1], b[1], f2), h = landH(s, t), c = new THREE.Mesh(new THREE.CylinderGeometry(.1, .1, y - h, 8), steel); c.position.set(...P3(s, t, (y + h)/2)); grp.add(c); } }
  for (const [sa, ta, sb, tb] of VPLAY.paddle){ const L = Math.hypot(sb - sa, tb - ta), us = (sb - sa)/L, ut = (tb - ta)/L, vs = -us*0 + ut, vt = -us, pt = (u, v) => [sa + us*u + vs*v, ta + ut*u + vt*v], W = 6, ln = (p, q) => { const l = Math.hypot(q[0] - p[0], q[1] - p[1]), x = -(q[1] - p[1])/l*.03, z = (q[0] - p[0])/l*.03; flat([[p[0] + x, p[1] + z], [q[0] + x, q[1] + z], [q[0] - x, q[1] - z], [p[0] - x, p[1] - z]], 0xf2f2ee, .1, 4); };
    flat([pt(-1.2, -.8), pt(L + 1.2, -.8), pt(L + 1.2, W + .8), pt(-1.2, W + .8)], 0x4d7f5c, .06); flat([pt(0, 0), pt(L, 0), pt(L, W), pt(0, W)], 0x3d6f9e, .075);
    for (const [p, q] of [[pt(0, 0), pt(L, 0)], [pt(0, W), pt(L, W)], [pt(0, 0), pt(0, W)], [pt(L, 0), pt(L, W)], [pt(L*.2, 0), pt(L*.2, W)], [pt(L*.8, 0), pt(L*.8, W)], [pt(L*.2, W/2), pt(L*.8, W/2)]]) ln(p, q);
    const a = pt(L/2, -.3), b = pt(L/2, W + .3), n = wall(a, b, .5, .03, new THREE.MeshStandardMaterial({ color: 0x1f2528, roughness: .9, transparent: true, opacity: .75 })); n.me.position.y += .12; g.add(n.me); const tp = wall(a, b, .05, .05, std(0xf2f2ee, .8)); tp.me.position.y += .78; grp.add(tp.me); for (const p of [a, b]){ const h = landH(...p), c = new THREE.Mesh(new THREE.CylinderGeometry(.05, .05, .95, 8), steel); c.position.set(...P3(p[0], p[1], h + .47)); grp.add(c); } }
  g.add(grp); mergeStatic(grp); }

export function buildOFW505(g, P3){ if (!SOUTHP.on) return; const grp = new THREE.Group(), M = {}, mat = (hex, r = .85) => M[hex + ':' + r] || (M[hex + ':' + r] = std(hex, r));
  const brick = 0x8e4a38, cream = 0xeee4cc, green = 0x3f6a45;
  const gAt = (s, t) => landH(s, t);
  const bx = (a, b, c, d, y0, y1, hex) => { const me = new THREE.Mesh(new THREE.BoxGeometry(Math.abs(b - a), y1 - y0, Math.abs(d - c)), mat(hex)); me.position.set(...P3((a + b)/2, (c + d)/2, (y0 + y1)/2)); grp.add(me); return me; };
  // a picture on a wall facing the beach (west, -s), from t0 to t1 and y0 to y1, its corners set with P3 (the coast bends here)
  const front = (s, t0, t1, y0, y1, tex) => { const A = P3(s, t0, y0), B = P3(s, t1, y0), C = P3(s, t1, y1), D = P3(s, t0, y1), geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute([...A, ...B, ...C, ...A, ...C, ...D], 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 1, 0, 1, 1, 0, 0, 1, 1, 0, 1], 2)); geo.computeVertexNormals();
    grp.add(new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map: tex, roughness: .85, side: THREE.DoubleSide }))); };
  const roofMesh = (v, hex) => { const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); geo.computeVertexNormals(); grp.add(new THREE.Mesh(geo, Object.assign(mat(hex, .7), { side: THREE.DoubleSide }))); };
  const quad = (v, ...Q) => { const V = Q.map(([s, t, h]) => P3(s, t, h)); v.push(...V[0], ...V[1], ...V[2], ...V[0], ...V[2], ...V[3]); };
  // green tile hip roofs (ridge along the longer side)
  const hip = (s0, s1, t0, t1, y, rise) => { const o = .4, a = s0 - o, b = s1 + o, c = t0 - o, d = t1 + o, v = [], alongS = b - a > d - c, hw = (alongS ? d - c : b - a)/2;
    if (alongS){ const m = (c + d)/2, r0 = a + hw, r1 = b - hw; quad(v, [a, c, y], [b, c, y], [r1, m, y + rise], [r0, m, y + rise]); quad(v, [b, d, y], [a, d, y], [r0, m, y + rise], [r1, m, y + rise]); quad(v, [a, d, y], [a, c, y], [r0, m, y + rise], [r0, m, y + rise]); quad(v, [b, c, y], [b, d, y], [r1, m, y + rise], [r1, m, y + rise]); }
    else { const m = (a + b)/2, r0 = c + hw, r1 = d - hw; quad(v, [a, d, y], [a, c, y], [m, r0, y + rise], [m, r1, y + rise]); quad(v, [b, c, y], [b, d, y], [m, r1, y + rise], [m, r0, y + rise]); quad(v, [a, c, y], [b, c, y], [m, r0, y + rise], [m, r0, y + rise]); quad(v, [b, d, y], [a, d, y], [m, r1, y + rise], [m, r1, y + rise]); }
    roofMesh(v, green); };
  // an octagonal brick turret with a cream band and a tall green tile spire and finial
  const turret = (s, t, y0, h, r, rise) => { const tw = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, 8), mat(brick)); tw.position.set(...P3(s, t, y0 + h/2)); grp.add(tw);
    const band = new THREE.Mesh(new THREE.CylinderGeometry(r + .06, r + .06, .3, 8), mat(cream)); band.position.set(...P3(s, t, y0 + h - .35)); grp.add(band);
    const sp = new THREE.Mesh(new THREE.ConeGeometry(r + .35, rise, 8), mat(green, .7)); sp.position.set(...P3(s, t, y0 + h + rise/2)); grp.add(sp);
    const fn = new THREE.Mesh(new THREE.SphereGeometry(.14, 8, 6), mat(0x2f4f35)); fn.position.set(...P3(s, t, y0 + h + rise + .1)); grp.add(fn); };
  // brick, drawn on a canvas: running bond in reds and browns, the mortar light
  const brickFill = (x, w, h, k = 1) => { x.fillStyle = '#d8cdb8'; x.fillRect(0, 0, w, h); const bh = 6*k, bw = 18*k; for (let r = 0, y = 0; y < h; r++, y += bh){ for (let q = (r % 2)*-bw/2; q < w; q += bw){ const v = (Math.sin(q*12.9 + y*78.2)*43758.5) % 1, c = Math.abs(v); x.fillStyle = c < .3 ? '#8b4636' : c < .6 ? '#7a3c2f' : c < .85 ? '#9a5442' : '#5e3128'; x.fillRect(q + 1, y + 1, bw - 2, bh - 1.5); } } };
  const win = (x, X, Y, W, H, arch) => { x.fillStyle = '#f1ead8'; x.beginPath(); if (arch){ x.moveTo(X - 6, Y + H + 6); x.lineTo(X - 6, Y + W/2); x.arc(X + W/2, Y + W/2, W/2 + 6, Math.PI, 0); x.lineTo(X + W + 6, Y + H + 6); } else x.rect(X - 6, Y - 6, W + 12, H + 12); x.fill();
    x.fillStyle = '#39434a'; x.beginPath(); if (arch){ x.moveTo(X, Y + H); x.lineTo(X, Y + W/2); x.arc(X + W/2, Y + W/2, W/2, Math.PI, 0); x.lineTo(X + W, Y + H); } else x.rect(X, Y, W, H); x.fill(); x.fillStyle = '#e9e4d8'; x.fillRect(X, Y + H*.48, W, 4); x.fillRect(X + W/2 - 2, Y, 4, H); };
  // 1) the Pacific Jewish Center, "the Shul on the Beach" (505): white front, blue trim, a tan block base, two blue arched windows with Stars of David, the arched door
  { const s = 236.8, t0 = 2472, t1 = 2485, gy = gAt(s - 1, (t0 + t1)/2) - .3, H = 5.6;
    front(s - .05, t0, t1, gy, gy + H + .3, canvasTex(1040, 470, (x, w, h) => { const k = w/13;   // (k px per meter)
      x.fillStyle = '#f6f5f0'; x.fillRect(0, 0, w, h); x.fillStyle = '#2f8fd0'; x.fillRect(0, 0, w, 14); x.fillStyle = '#8fbf3a'; x.fillRect(0, 34, w, 7); x.fillStyle = '#2f8fd0'; x.fillRect(0, 26, w, 6);
      x.fillStyle = '#dcc79a'; x.fillRect(0, h - 1.6*k, w, 1.6*k); x.strokeStyle = 'rgba(150,120,80,.6)'; x.lineWidth = 2; for (let y = h - 1.6*k; y < h; y += .4*k) { x.beginPath(); x.moveTo(0, y); x.lineTo(w, y); x.stroke(); } for (let q = 0, r = 0; q < w; q += .8*k, r++) for (let y = h - 1.6*k, j = 0; y < h; y += .4*k, j++){ x.beginPath(); x.moveTo(q + (j % 2)*.4*k, y); x.lineTo(q + (j % 2)*.4*k, y + .4*k); x.stroke(); }
      const archW = (cx, wd, top, bot, star) => { x.fillStyle = '#2f8fd0'; x.beginPath(); x.moveTo(cx - wd/2 - 8, bot); x.lineTo(cx - wd/2 - 8, top + wd/2); x.arc(cx, top + wd/2, wd/2 + 8, Math.PI, 0); x.lineTo(cx + wd/2 + 8, bot); x.fill();
        x.fillStyle = '#a9d8ec'; x.beginPath(); x.moveTo(cx - wd/2, bot); x.lineTo(cx - wd/2, top + wd/2); x.arc(cx, top + wd/2, wd/2, Math.PI, 0); x.lineTo(cx + wd/2, bot); x.fill(); x.strokeStyle = '#2f8fd0'; x.lineWidth = 6;
        for (const f of [-.25, 0, .25]){ x.beginPath(); x.moveTo(cx + f*wd, top + (f ? 18 : 0)); x.lineTo(cx + f*wd, bot); x.stroke(); } for (const y of [top + wd*.55, top + wd*.9]){ x.beginPath(); x.moveTo(cx - wd/2, y); x.lineTo(cx + wd/2, y); x.stroke(); }
        if (star){ x.lineWidth = 5; const R = wd*.17, sy = top + wd*.36; for (const ph of [0, Math.PI]){ x.beginPath(); for (let i = 0; i < 3; i++){ const a = ph - Math.PI/2 + i*2*Math.PI/3; x[i ? 'lineTo' : 'moveTo'](cx + R*Math.cos(a), sy + R*Math.sin(a)); } x.closePath(); x.stroke(); } } };
      archW(2.3*k, 3.6*k, 1.1*k, h - 1.5*k, true); archW(w - 2.3*k, 3.6*k, 1.1*k, h - 1.5*k, true);
      { const cx = w/2; x.fillStyle = '#a9d8ec'; x.beginPath(); x.moveTo(cx - 1.25*k, 2.3*k); x.arc(cx, 2.3*k, 1.25*k, Math.PI, 0); x.fill(); x.strokeStyle = '#1f5fa0'; x.lineWidth = 6; const R = .55*k, sy = 1.85*k; for (const ph of [0, Math.PI]){ x.beginPath(); for (let i = 0; i < 3; i++){ const a = ph - Math.PI/2 + i*2*Math.PI/3; x[i ? 'lineTo' : 'moveTo'](cx + R*Math.cos(a), sy + R*Math.sin(a)); } x.closePath(); x.stroke(); }
        x.fillStyle = '#1f4fa0'; x.fillRect(cx - 1.4*k, 2.35*k, 2.8*k, .8*k); x.fillStyle = '#fff'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = 'bold 19px Georgia, serif'; x.fillText('Pacific Jewish Center', cx, 2.6*k); x.font = 'bold 18px Georgia, serif'; x.fillText('505', cx, 2.95*k);
        x.fillStyle = '#7cc0e0'; x.fillRect(cx - 1.1*k, 3.15*k, 2.2*k, h - 3.15*k); x.fillStyle = '#d9c9a0'; x.fillRect(cx - .9*k, 3.35*k, 1.8*k, h - 3.35*k); x.strokeStyle = '#a89870'; x.lineWidth = 3; x.strokeRect(cx - .9*k, 3.35*k, .9*k, h - 3.35*k); x.strokeRect(cx, 3.35*k, .9*k, h - 3.35*k); } }, false)); }
  // 2) north of it (1913, 29 apartments; Phoenix House): four floors of red brick, windows in pairs, a cream arched doorway up steps, cream trim and a rail on the roof
  { const s = 238.2, t0 = 2459.2, t1 = 2475.6, gy = gAt(s - 1, (t0 + t1)/2) - .3, H = 12.8;
    front(s - .05, t0, t1, gy, gy + H, canvasTex(820, 640, (x, w, h) => { const kx = w/16.4, ky = h/12.8; brickFill(x, w, h, 1.4);
      x.fillStyle = '#efe2b8'; x.fillRect(0, 0, w, .45*ky); x.fillStyle = '#e8d9a8'; x.fillRect(0, h - 4*ky, w, .25*ky);
      for (let f = 0; f < 3; f++){ const y = .9*ky + f*2.75*ky; for (const cx of [2.2, 5.0, 11.4, 14.2]) win(x, cx*kx - 34, y, 68, 1.9*ky); }
      x.fillStyle = '#efe6cf'; x.beginPath(); x.moveTo(6.6*kx, h); x.lineTo(6.6*kx, h - 2.6*ky); x.arc(8.2*kx, h - 2.6*ky, 1.6*kx, Math.PI, 0); x.lineTo(9.8*kx, h); x.fill(); x.fillStyle = '#4b4a46'; x.beginPath(); x.moveTo(7.1*kx, h); x.lineTo(7.1*kx, h - 2.6*ky); x.arc(8.2*kx, h - 2.6*ky, 1.1*kx, Math.PI, 0); x.lineTo(9.3*kx, h); x.fill();
      x.fillStyle = '#cfc6b4'; for (let k = 0; k < 6; k++) x.fillRect(7.1*kx, h - k*.18*ky - .18*ky, 2.2*kx, .1*ky);
      for (const cx of [2.6, 13.8]){ x.fillStyle = '#efe6cf'; x.fillRect(cx*kx - 1.5*kx, h - 3.3*ky, 3*kx, 2.2*ky); win(x, cx*kx - 1.2*kx, h - 3*ky, 2.4*kx, 1.6*ky, true); x.fillStyle = '#e8dcb0'; x.fillRect(cx*kx - 1.5*kx, h - 1.1*ky, 3*kx, .9*ky); x.fillStyle = '#556b4f'; x.beginPath(); x.moveTo(cx*kx, h - .9*ky); x.lineTo(cx*kx + 14, h - .65*ky); x.lineTo(cx*kx, h - .4*ky); x.lineTo(cx*kx - 14, h - .65*ky); x.fill(); }
      x.fillStyle = '#3a6fb0'; x.fillRect(6.3*kx, h - 3.7*ky, 3.8*kx, .55*ky); x.fillStyle = '#fff'; x.font = 'bold 20px Arial'; x.textAlign = 'center'; x.fillText('PHOENIX HOUSE', 8.2*kx, h - 3.33*ky); }, false));
    { const y = gy + H, v = 11; for (let i = 0; i <= v; i++){ const t = lerp(t0 + .2, t1 - .2, i/v); bx(s + .1, s + .16, t - .03, t + .03, y, y + 1, 0x2b2b2b); } bx(s + .08, s + .18, t0 + .2, t1 - .2, y + .95, y + 1.02, 0x2b2b2b); } }
  // 3) the 1922 court of brick bungalows south of the shul: two front cottages with octagonal turrets under green tile spires flanking the gate and
  //    steps, green tile hip roofs, cream bands; more cottages behind and a taller brick block at the back with a third turret over the gate
  { const units = [[238.8, 252.8, 2495.2, 2505.2, 3.9], [239.0, 253.4, 2507.4, 2518.0, 3.7], [253.2, 263.8, 2496.4, 2506.0, 3.9], [264.4, 275.0, 2497.6, 2507.2, 4.3], [253.8, 264.4, 2509.2, 2518.8, 3.2], [265.2, 275.8, 2510.4, 2520.0, 3.4]];
    for (const [s0, s1, t0, t1, h] of units){ const y = gAt((s0 + s1)/2, (t0 + t1)/2) - .3 + h; hip(s0, s1, t0, t1, y, 1.7); }
    const winTex = canvasTex(1024, 200, (x, w, h) => { brickFill(x, w, h, 1.2); x.fillStyle = '#efe6cf'; x.fillRect(0, 34, w, 12); x.fillRect(0, h - 48, w, 10); for (const cx of [140, 470, 820]) win(x, cx - 70, 62, 140, 84); }, false);
    for (const [s0, t0, t1, h] of [[238.8, 2495.2, 2505.2, 3.9], [239.0, 2507.4, 2518.0, 3.7]]){ const gy = gAt(s0 - 1, (t0 + t1)/2) - .3; front(s0 - .05, t0, t1, gy, gy + h + .3, winTex); }
    const gy = gAt(237, 2506.3); turret(239.4, 2504.0, gy - .3, 4.6, 1.6, 3.4); turret(239.6, 2508.6, gy - .3, 4.4, 1.6, 3.4);
    for (let k = 0; k < 5; k++) bx(236.4 + k*.4, 239.2, 2505.3, 2507.3, gy - .4, gy + .12 + k*.14, 0xb9a48c);   // (steps up to the gate)
    bx(239.2, 239.3, 2505.3, 2507.3, gy + .7, gy + 2.6, 0xdedcd4); bx(239.15, 239.35, 2505.2, 2505.4, gy + .7, gy + 2.8, 0xeeeeea); bx(239.15, 239.35, 2507.2, 2507.4, gy + .7, gy + 2.8, 0xeeeeea);   // (the white gate)
    { const yb = gAt(278, 2508) - .3; turret(274.3, 2506.4, yb, 9.6, 1.6, 3); hip(275, 282.2, 2498.8, 2518.8, yb + 10.2, 1.8); } }
  g.add(grp); mergeStatic(grp); }

export function buildVSuites(g, P3){ if (!SOUTHP.on) return; const grp = new THREE.Group(), M = {}, mat = (hex, r = .85) => M[hex + ':' + r] || (M[hex + ':' + r] = std(hex, r)), L = VSUITES[0];
  const s0 = L.s, s1 = 279.4, t0 = L.t0, t1 = 2414.8, gy = landH(s0 - 1, (t0 + t1)/2) - .3, H = L.ht, iron = 0x1f1f1f;
  const bx = (a, b, c, d, y0, y1, hex) => { const me = new THREE.Mesh(new THREE.BoxGeometry(Math.abs(b - a), y1 - y0, Math.abs(d - c)), mat(hex)); me.position.set(...P3((a + b)/2, (c + d)/2, (y0 + y1)/2)); grp.add(me); return me; };
  // a picture on a wall, from its left end A to its right end B (as seen from outside), its corners set with P3 (the coast bends here)
  const wall = (A, B, y0, y1, tex) => { const P = [P3(...A, y0), P3(...B, y0), P3(...B, y1), P3(...A, y1)], geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute([...P[0], ...P[1], ...P[2], ...P[0], ...P[2], ...P[3]], 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 1, 0, 1, 1, 0, 0, 1, 1, 0, 1], 2)); geo.computeVertexNormals();
    grp.add(new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map: tex, roughness: .85, side: THREE.DoubleSide }))); };
  const win = (x, X, Y, W, Hh, trim) => { if (trim){ x.fillStyle = trim; x.fillRect(X - 7, Y - 7, W + 14, Hh + 16); } x.fillStyle = '#3b4650'; x.fillRect(X, Y, W, Hh); x.fillStyle = '#f2efe6'; x.fillRect(X, Y + Hh*.45, W, 4); x.fillRect(X + W/2 - 2, Y, 4, Hh); x.fillRect(X, Y, W, 4); x.fillRect(X, Y + Hh - 4, W, 4); };
  const fl = 5, fh = (H - 1.3)/fl;   // five floors under a parapet
  // the front on Ocean Front Walk: red brick, buff quoins up both corners, buff frames and diamonds round the windows, a buff cornice
  wall([s0 - .05, t0], [s0 - .05, t1], gy, gy + H, canvasTex(690, 840, (x, w, h) => { const kx = w/13.8, ky = h/H; x.fillStyle = '#d7cdb8'; x.fillRect(0, 0, w, h);
    for (let r = 0, y = 0; y < h; r++, y += 7){ for (let q = (r % 2)*-10; q < w; q += 20){ const c = Math.abs(Math.sin(q*12.9 + y*78.2)*43758.5 % 1); x.fillStyle = c < .35 ? '#8b4636' : c < .7 ? '#7a3c2f' : '#9a5442'; x.fillRect(q + 1, y + 1, 18, 5.5); } }
    const buff = '#e2cf9e'; x.fillStyle = buff; x.fillRect(0, 0, w, 1.1*ky); x.fillStyle = '#cdb98a'; x.fillRect(0, 1.1*ky, w, 6);
    for (const X of [0, w - .7*kx]) for (let y = 1.1*ky, j = 0; y < h; y += .55*ky, j++){ x.fillStyle = buff; x.fillRect(X + (j % 2 ? (X ? .25*kx : 0) : 0), y, (j % 2 ? .45 : .7)*kx, .45*ky); }
    for (let f = 0; f < fl; f++){ const y = h - (f + 1)*fh*ky + .7*ky; for (const cx of [2.3, 5.9, 7.9, 11.5]){ if (f === 0 && (cx === 5.9 || cx === 7.9)) continue; win(x, cx*kx - 34, y, 68, 1.6*ky, buff); }
      if (f > 0) for (const cx of [4.1, 9.7]){ x.fillStyle = buff; x.save(); x.translate(cx*kx, y + .9*ky); x.rotate(Math.PI/4); x.fillRect(-9, -9, 18, 18); x.restore(); } }
    x.fillStyle = buff; x.fillRect(5.3*kx, h - 2.9*ky, 3.2*kx, 2.9*ky); x.fillStyle = '#2e3236'; x.fillRect(5.7*kx, h - 2.6*ky, 2.4*kx, 2.6*ky);
    x.fillStyle = '#c9d64a'; x.fillRect(.8*kx, h - 2.4*ky, 1*kx, 1.6*ky); x.fillStyle = '#2a6b6a'; x.fillRect(.85*kx, h - 2.3*ky, .9*kx, 1.4*ky); }, false));
  // the north wall's mural: a Venice sunset, blue sky with white streaks over an orange and gold horizon, black palm silhouettes, windows cut through
  wall([s1, t0 - .05], [s0, t0 - .05], gy, gy + H, canvasTex(2080, 840, (x, w, h) => { const k = w/41.6, ky = h/H;
    const gr = x.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#1d4fa8'); gr.addColorStop(.45, '#5f9fe0'); gr.addColorStop(.66, '#9fc6e8'); gr.addColorStop(.74, '#f0b23c'); gr.addColorStop(.82, '#e8692a'); gr.addColorStop(.9, '#5a3a6a'); gr.addColorStop(1, '#1e2340'); x.fillStyle = gr; x.fillRect(0, 0, w, h);
    x.strokeStyle = 'rgba(255,255,255,.55)'; x.lineCap = 'round'; for (let i = 0; i < 46; i++){ const cx = (i*397) % w, cy = 40 + (i*131) % (h*.5); x.lineWidth = 6 + (i % 4)*4; x.beginPath(); x.moveTo(cx - 90, cy + 20); x.quadraticCurveTo(cx, cy - 25, cx + 120, cy + 6); x.stroke(); }
    const palmS = (px, ph) => { x.fillStyle = '#121418'; x.strokeStyle = '#121418'; x.lineWidth = 9; x.beginPath(); x.moveTo(px, h); x.quadraticCurveTo(px + 12, h - ph/2, px + 4, h - ph); x.stroke(); for (let a = 0; a < 9; a++){ const ang = -Math.PI + a*Math.PI/8 + .1*Math.sin(a), L = 55 + (a % 3)*16; x.lineWidth = 7; x.beginPath(); x.moveTo(px + 4, h - ph); x.quadraticCurveTo(px + 4 + Math.cos(ang)*L*.6, h - ph + Math.sin(ang)*L*.3 - 20, px + 4 + Math.cos(ang)*L, h - ph + Math.sin(ang)*L*.5 + 30); x.stroke(); } };
    for (const [px, ph] of [[180, 300], [330, 420], [520, 360], [760, 560], [900, 470], [1180, 640], [1350, 380], [1560, 520], [1700, 300], [1880, 600]]) palmS(px, ph);
    for (let f = 0; f < fl; f++){ const y = h - (f + 1)*fh*ky + .8*ky; for (let c = 0; c < 13; c++){ const X = (1.6 + c*3.05)*k; if (f === 0 && c > 10) continue; win(x, X, y, 52, 1.5*ky, null); } }
    x.fillStyle = '#f2d43a'; x.font = 'bold 58px Arial Black, Arial, sans-serif'; x.textAlign = 'right'; x.fillText('VENICE', w - 1.6*k, h - 1.6*ky); x.fillText('SUITES', w - 1.6*k, h - .75*ky); x.font = 'bold 30px Arial'; x.fillText('.com', w - 1.6*k, h - .25*ky);
    x.fillStyle = '#f2d43a'; x.fillRect(w - 4.2*k, .6*ky, 2.4*k, 1.6*ky); x.fillStyle = '#1d4fa8'; x.font = 'bold 64px Arial Black, Arial'; x.textAlign = 'center'; x.fillText('VS', w - 3*k, 1.85*ky); }, false));
  // the fire escape down the middle of the front: black landings with rails at each floor and ladders between
  for (let f = 1; f < fl; f++){ const y = gy + f*fh + .1, a = 2406.2, b = 2409.4, sx = s0 - 1.1; bx(sx, s0, a, b, y - .06, y, iron); bx(sx - .03, sx + .03, a, b, y + .95, y + 1, iron); bx(sx, s0, a - .03, a + .03, y + .95, y + 1, iron); bx(sx, s0, b - .03, b + .03, y + .95, y + 1, iron); for (let q = 0; q <= 6; q++){ const t = lerp(a, b, q/6); bx(sx - .02, sx + .02, t - .015, t + .015, y, y + .95, iron); }
    if (f < fl - 1){ const lad = bx(sx + .35, sx + .45, a + .4, a + .5, y, y + fh, iron); } }
  g.add(grp); mergeStatic(grp); }

export function buildCadillac(g, P3){ if (!SOUTHP.on) return; const grp = new THREE.Group(), M = {}, mat = (hex, r = .85) => M[hex + ':' + r] || (M[hex + ':' + r] = std(hex, r)), L = CADILLAC[0];
  const s0 = L.s, s1 = 278.8, t0 = L.t0, t1 = 2380.6, gy = landH(s0 - 1, (t0 + t1)/2) - .3, H = L.ht, teal = 0x5fae9f, iron = 0x222222;
  const bx = (a, b, c, d, y0, y1, hex) => { const me = new THREE.Mesh(new THREE.BoxGeometry(Math.abs(b - a), y1 - y0, Math.abs(d - c)), mat(hex)); me.position.set(...P3((a + b)/2, (c + d)/2, (y0 + y1)/2)); grp.add(me); return me; };
  const wall = (A, B, y0, y1, tex) => { const P = [P3(...A, y0), P3(...B, y0), P3(...B, y1), P3(...A, y1)], geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute([...P[0], ...P[1], ...P[2], ...P[0], ...P[2], ...P[3]], 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 1, 0, 1, 1, 0, 0, 1, 1, 0, 1], 2)); geo.computeVertexNormals();
    grp.add(new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map: tex, roughness: .85, side: THREE.DoubleSide }))); };
  // a face: taupe-pink stucco above a brown ground floor, a teal band between, teal banded bays (with little X panels between the windows), a teal cornice
  const face = (len, bays, shops) => canvasTex(Math.round(len*50), 890, (x, w, h) => { const k = w/len, ky = h/H, G = 4.3*ky, tealC = '#5fae9f', dk = '#4b9283';
    x.fillStyle = '#c3a493'; x.fillRect(0, 0, w, h); x.fillStyle = '#93766a'; x.fillRect(0, h - G, w, G);
    for (const [a, b] of bays){ x.fillStyle = tealC; x.fillRect(a*k, 0, (b - a)*k, h - G); x.strokeStyle = dk; x.lineWidth = 2; for (let y = 8; y < h - G; y += 14){ x.beginPath(); x.moveTo(a*k, y); x.lineTo(b*k, y); x.stroke(); } }
    x.fillStyle = tealC; x.fillRect(0, h - G - .8*ky, w, .8*ky); x.fillStyle = dk; x.fillRect(0, h - G - .1*ky, w, .1*ky); x.fillStyle = tealC; x.fillRect(0, 0, w, .6*ky);
    const fh = (H - 5.1)/4; for (let f = 0; f < 4; f++){ const y = h - G - .8*ky - (f + 1)*fh*ky + .6*ky;
      for (let u = 1.2; u < len - .8; u += 2.6){ x.fillStyle = '#f0ece2'; x.fillRect(u*k - 4, y - 4, 1.4*k + 8, 1.6*ky + 8); x.fillStyle = '#3c454c'; x.fillRect(u*k, y, 1.4*k, 1.6*ky); x.fillStyle = '#f0ece2'; x.fillRect(u*k, y + .75*ky, 1.4*k, 4); x.fillRect(u*k + .7*k - 2, y, 4, 1.6*ky);
        if (bays.some(([a, b]) => u > a && u < b) && f < 3){ x.fillStyle = '#e6dccb'; x.fillRect(u*k + .2*k, y - .75*ky, 1*k, .5*ky); x.strokeStyle = '#8a7a6a'; x.lineWidth = 3; x.beginPath(); x.moveTo(u*k + .3*k, y - .7*ky); x.lineTo(u*k + 1.1*k, y - .3*ky); x.moveTo(u*k + 1.1*k, y - .7*ky); x.lineTo(u*k + .3*k, y - .3*ky); x.stroke(); } } }
    for (const [u, wd, sign, bg, fg] of shops){ x.fillStyle = '#2b2a29'; x.fillRect(u*k, h - 3.4*ky, wd*k, 3.4*ky); x.fillStyle = '#4a4744'; for (let y = h - 3.3*ky; y < h; y += 7) x.fillRect(u*k, y, wd*k, 2);
      if (sign){ x.fillStyle = bg; x.fillRect(u*k, h - 4.15*ky, wd*k, .7*ky); x.fillStyle = fg; x.font = 'bold 22px Arial'; const fs = Math.min(22, 22*wd*k*.88/x.measureText(sign).width); x.font = 'bold ' + fs.toFixed(1) + 'px Arial'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(sign, (u + wd/2)*k, h - 3.8*ky); } } }, false);
  // on Ocean Front Walk: the banded teal bay at the Dudley corner, teal strips at the south end, BOARDWALK bikes and TITANIC below
  wall([s0 - .05, t0], [s0 - .05, t1], gy, gy + H, face(17, [[0, 3.6], [15.6, 17]], [[1.7, 1.8, '', '', ''], [4.6, 2, 'BOARDWALK', '#1f3f9a', '#fff'], [7.4, 2.4, 'BIKES SKATE SURF', '#1f3f9a', '#fff'], [10.6, 2.8, 'TITANIC', '#8d7a6a', '#3a2f28'], [14, 1.4, '', '', '']]));
  // on Dudley Ave: two banded teal bays
  wall([s1, t0 - .05], [s0, t0 - .05], gy, gy + H, face(39.4, [[0, 4], [24, 28], [35.6, 39.4]], [[30.5, 3, '', '', ''], [8, 3, '', '', '']]));
  // the teal portal round the corner door: two columns, an entablature with little carved beasts on it
  { const t = 2366.2, gp = landH(s0 - 1, t) - .3; for (const d of [-1.3, 1.3]){ const c = new THREE.Mesh(new THREE.CylinderGeometry(.18, .2, 3.4, 10), mat(teal)); c.position.set(...P3(s0 - .4, t + d, gp + 1.7)); grp.add(c); }
    bx(s0 - .75, s0, t - 1.75, t + 1.75, gp + 3.4, gp + 4.3, teal); for (const d of [-1.3, 1.3]) bx(s0 - .6, s0 - .25, t + d - .15, t + d + .15, gp + 4.3, gp + 4.75, 0x6fbaa9); }
  // the fire escape near the south end, and a rail round the roof
  for (let f = 1; f < 5; f++){ const y = gy + 5.1 + (f - 1)*(H - 5.1)/4 - .3, a = 2376.8, b = 2379.8, sx = s0 - 1.1; bx(sx, s0, a, b, y - .06, y, iron); bx(sx - .03, sx + .03, a, b, y + .95, y + 1, iron); bx(sx, s0, a - .03, a + .03, y + .95, y + 1, iron); bx(sx, s0, b - .03, b + .03, y + .95, y + 1, iron); for (let q = 0; q <= 6; q++){ const t = lerp(a, b, q/6); bx(sx - .02, sx + .02, t - .015, t + .015, y, y + .95, iron); } }
  { const y = gy + H; for (let i = 0; i <= 12; i++){ const t = lerp(t0 + .2, t1 - .2, i/12); bx(s0 + .15, s0 + .21, t - .03, t + .03, y, y + 1.1, iron); } bx(s0 + .13, s0 + .23, t0 + .2, t1 - .2, y + 1.05, y + 1.12, iron);
    for (let i = 0; i <= 20; i++){ const s = lerp(s0 + .2, s1 - .2, i/20); bx(s - .03, s + .03, t0 + .15, t0 + .21, y, y + 1.1, iron); } bx(s0 + .2, s1 - .2, t0 + .13, t0 + .23, y + 1.05, y + 1.12, iron); }
  g.add(grp); mergeStatic(grp); }

export function buildOFWBeach(g, P3){ if (!SOUTHP.on) return; const grp = new THREE.Group(), M = {}, mat = (hex, r = .8) => M[hex + ':' + r] || (M[hex + ':' + r] = std(hex, r)), teal = 0x4f8f86, conc = 0xc9c4b8;
  // the tall palms in a row along the beach side of Ocean Front Walk, Rose Ave to past Brooks (OpenStreetMap's line of the walk)
  const W = [[230.6, 2262.4], [231.4, 2356.8], [231.2, 2451.6], [235.4, 2541.8], [237.4, 2632.4], [237.0, 2722.2], [240.6, 2808.4], [245.4, 2960.0], [254.2, 3031.0], [267.2, 3102.0]];
  const sAt = t => { for (let i = 1; i < W.length; i++) if (t <= W[i][1]){ const [a, b] = [W[i - 1], W[i]], f = (t - a[1])/(b[1] - a[1]); return a[0] + (b[0] - a[0])*f; } return W[W.length - 1][0]; };
  const R = mulberry(2357);
  for (let t = 2272; t < 3090; t += 10 + R()*4){ if (Math.abs(t - 2358) < 14) continue; const s = sAt(t) - 8.2 - R()*1.2, p = palm(15 + R()*7); p.rotation.y = R()*TAU; p.position.set(...P3(s, t, landH(s, t) - .1)); grp.add(p); addSolid(s, t, .45); }
  // at the foot of Dudley Ave, on the beach side: two shade pavilions, each a cluster of teal posts on a stepped six-sided base under three tiers of teal roof
  const hexAt = (s, t, y, r, h, hex, ph = 0) => { const me = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, 6), mat(hex)); me.rotation.y = ph; me.position.set(...P3(s, t, y + h/2)); grp.add(me); return me; };
  const tier = (s, t, y, r, rise) => { const me = new THREE.Mesh(new THREE.ConeGeometry(r, rise, 6, 1, true), Object.assign(mat(teal, .6), { side: THREE.DoubleSide })); me.position.set(...P3(s, t, y + rise/2)); grp.add(me); hexAt(s, t, y - .18, r, .18, 0x6fb0a6); };
  for (const [s, t] of [[214, 2346], [210, 2371]]){ const y = landH(s, t) - .05;
    hexAt(s, t, y - .3, 3.2, .55, conc); hexAt(s, t, y + .25, 2.4, .45, conc);
    for (let k = 0; k < 4; k++){ const a = k*Math.PI/2 + Math.PI/4, c = new THREE.Mesh(new THREE.CylinderGeometry(.09, .11, 3.6, 8), mat(teal, .5)); c.position.set(...P3(s + Math.cos(a)*.55, t + Math.sin(a)*.55, y + .7 + 1.8)); grp.add(c); }
    tier(s, t, y + 4.1, 3.4, 1.1); hexAt(s, t, y + 4.1, .7, .9, teal); tier(s, t, y + 5.0, 2.3, .9); hexAt(s, t, y + 5.0, .45, .8, teal); tier(s, t, y + 5.8, 1.3, .9);
    const fn = new THREE.Mesh(new THREE.SphereGeometry(.12, 8, 6), mat(0x2f5f58)); fn.position.set(...P3(s, t, y + 6.8)); grp.add(fn); addSolid(s, t, .7); }
  // by the Venice Breeze, on the beach side (2012 photo): five umbrella shelters on a paved patch, each one dark teal post under a mint
  // eight-sided roof with a scalloped valance, struts under it and a finial on top; stepped concrete seats at the foot of some posts
  // (the paving stops short of the bike path, which swings in toward the walk right here)
  { const pad = [[223, 2893], [236, 2893], [236, 2921], [232, 2921], [223, 2906]].map(([s, t]) => P3(s, t, landH(s, t) + .04)), geo = new THREE.BufferGeometry(), c = [0, 1, 2].map(i => pad.reduce((q, v) => q + v[i], 0)/pad.length);
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pad.flatMap((v, i) => [...c, ...v, ...pad[(i + 1) % pad.length]]), 3)); geo.computeVertexNormals(); grp.add(new THREE.Mesh(geo, Object.assign(mat(0xcfcac0, .95), { side: THREE.DoubleSide })));
    const mint = mat(0xa9d8c8, .7), dk = mat(0x1f4d50, .6), shg = mat(0x3d6e66, .85), val = new THREE.CanvasTexture((() => { const c = document.createElement('canvas'); c.width = 256; c.height = 32; const x = c.getContext('2d'); x.fillStyle = '#a9d8c8'; x.fillRect(0, 0, 256, 32); x.clearRect(0, 22, 256, 10); x.fillStyle = '#a9d8c8'; for (let u = 0; u < 256; u += 16){ x.beginPath(); x.arc(u + 8, 22, 8, 0, Math.PI); x.fill(); } return c; })());
    val.wrapS = THREE.RepeatWrapping; val.repeat.set(4, 1); const valM = new THREE.MeshStandardMaterial({ map: val, transparent: true, alphaTest: .5, roughness: .7, side: THREE.DoubleSide });
    for (const [s, t, hP, seat] of [[230.5, 2903, 3.3, 1], [227.5, 2908.5, 4.1, 0], [231.5, 2913, 3.4, 1], [225, 2899, 3.2, 1], [229, 2896, 3.3, 0]]){ const y = landH(s, t) + .04;
      if (seat){ hexAt(s + .6, t + .5, y, 1.3, .45, conc, .3); hexAt(s + .35, t + .3, y + .45, .85, .45, conc, .3); }
      const post = new THREE.Mesh(new THREE.BoxGeometry(.32, hP, .32), dk); post.position.set(...P3(s, t, y + hP/2)); grp.add(post);
      const cap = new THREE.Mesh(new THREE.CylinderGeometry(.36, .3, .32, 12), mint); cap.position.set(...P3(s, t, y + hP + .16)); grp.add(cap);
      const sof = new THREE.Mesh(new THREE.CylinderGeometry(2.3, .3, .7, 8, 1, true), Object.assign(mat(0x8fc4b2, .8), { side: THREE.DoubleSide })); sof.rotation.y = Math.PI/8; sof.position.set(...P3(s, t, y + hP + .55)); grp.add(sof);
      for (let k = 0; k < 8; k++){ const a = k*Math.PI/4, br = new THREE.Mesh(new THREE.BoxGeometry(2, .08, .08), mat(0x7fb8a6, .7)); br.position.set(...P3(s + Math.cos(a)*1.1, t + Math.sin(a)*1.1, y + hP + .5)); br.rotation.set(0, -a, .34); grp.add(br); }
      const ring = new THREE.Mesh(new THREE.CylinderGeometry(2.35, 2.35, .42, 8, 1, true), valM); ring.rotation.y = Math.PI/8; ring.position.set(...P3(s, t, y + hP + .7)); grp.add(ring);
      const roof = new THREE.Mesh(new THREE.ConeGeometry(2.5, .95, 8), shg); roof.rotation.y = Math.PI/8; roof.position.set(...P3(s, t, y + hP + 1.38)); grp.add(roof);
      const fin = new THREE.Mesh(new THREE.ConeGeometry(.1, .55, 8), mint); fin.position.set(...P3(s, t, y + hP + 2.1)); grp.add(fin); const ball = new THREE.Mesh(new THREE.SphereGeometry(.12, 8, 6), mint); ball.position.set(...P3(s, t, y + hP + 1.85)); grp.add(ball);
      addSolid(s, t, .3); if (seat) addSolid(s + .6, t + .5, 1.2); } }
  for (const [s, t] of [[226, 2352.5], [226, 2361.5]]){ const y = landH(s, t); for (let k = 0; k < 3; k++){ const c = new THREE.Mesh(new THREE.CylinderGeometry(.12, .12, 1, 10), mat(0xf2c919, .5)); c.position.set(...P3(s, t + (k - 1)*1.4, y + .5)); grp.add(c); } }   // (yellow bollards at the end of Dudley)
  g.add(grp); mergeStatic(grp); }

export function buildVBSuites(g, P3){ if (!SOUTHP.on) return; const grp = new THREE.Group(), M = {}, mat = (hex, r = .8) => M[hex + ':' + r] || (M[hex + ':' + r] = std(hex, r)), [SU, ON] = VBSUITES;
  const bx = (a, b, c, d, y0, y1, hex) => { const me = new THREE.Mesh(new THREE.BoxGeometry(Math.abs(b - a), y1 - y0, Math.abs(d - c)), mat(hex)); me.position.set(...P3((a + b)/2, (c + d)/2, (y0 + y1)/2)); grp.add(me); return me; };
  const wall = (A, B, y0, y1, tex) => { const P = [P3(...A, y0), P3(...B, y0), P3(...B, y1), P3(...A, y1)], geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute([...P[0], ...P[1], ...P[2], ...P[0], ...P[2], ...P[3]], 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 1, 0, 1, 1, 0, 0, 1, 1, 0, 1], 2)); geo.computeVertexNormals();
    grp.add(new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map: tex, roughness: .85, side: THREE.DoubleSide }))); };
  const fit = (x, txt, maxW, px, font) => { x.font = `${font} ${px}px Arial`; const m = x.measureText(txt).width; if (m > maxW) x.font = `${font} ${(px*maxW/m).toFixed(1)}px Arial`; };
  // 1) the one-story shops at 1301 (2025 photo): Charlie's Deli on the corner (green-and-white checks, graffiti shutter, palm-leaf mural, red sign), El Huarique in
  //    yellow-orange with a teal awning, then TATTOO in red; a cable rail round the roof deck with flags
  { const s0 = ON.s, t0 = ON.t0, t1 = 3122.2, gy = landH(s0 - 1, (t0 + t1)/2) - .3, H = ON.ht;
    wall([s0 - .05, t0], [s0 - .05, t1], gy, gy + H + .2, canvasTex(870, 300, (x, w, h) => { const k = w/14.6, ky = h/(H + .2);
      x.fillStyle = '#e9ae3a'; x.fillRect(0, 0, 8.4*k, h); x.fillStyle = '#c9e0e6'; x.fillRect(0, 0, w, .5*ky);
      x.fillStyle = '#6b1e1e'; fit(x, 'EL HUARIQUE', 5.6*k, 40, 'bold'); x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('EL HUARIQUE', 4.6*k, 1.15*ky); x.fillStyle = '#5a2a1a'; fit(x, 'PERUVIAN KITCHEN', 5.2*k, 26, 'bold'); x.fillText('PERUVIAN KITCHEN', 4.6*k, 1.75*ky);
      x.fillStyle = '#7a5a3a'; x.font = '20px Arial'; x.fillText('1301', .9*k, 1.1*ky);
      x.fillStyle = '#2f9a9a'; x.fillRect(2.4*k, 2.0*ky, 5.4*k, .35*ky); x.fillStyle = '#3a2a22'; x.fillRect(.6*k, 2.5*ky, 1.4*k, h - 2.5*ky); x.fillStyle = '#e7d8b8'; x.fillRect(2.8*k, 2.7*ky, 1.2*k, 1.3*ky); x.fillStyle = '#4a5560'; x.fillRect(2.9*k, 2.8*ky, 1*k, 1.1*ky); x.fillStyle = '#262626'; x.fillRect(4.6*k, 2.5*ky, 3*k, h - 2.5*ky);
      x.fillStyle = '#1b1b1b'; x.fillRect(8.4*k, 0, w - 8.4*k, h); x.fillStyle = '#b3201e'; x.fillRect(8.8*k, .7*ky, 4*k, 1.1*ky); x.fillStyle = '#fff'; fit(x, 'TATTOO', 3.6*k, 44, 'bold'); x.fillText('TATTOO', 10.8*k, 1.28*ky);
      x.fillStyle = '#d33'; fit(x, 'BUZZ BOMB', 2.6*k, 18, 'bold'); x.fillText('BUZZ BOMB', 10.8*k, 2.1*ky); x.fillStyle = '#333'; x.fillRect(8.9*k, 2.4*ky, 3.8*k, h - 2.4*ky); x.fillStyle = '#c0392b'; x.fillRect(13.1*k, 2.2*ky, .9*k, h - 2.2*ky); }, false));
    wall([s0 + 13, t0 - .05], [s0, t0 - .05], gy, gy + H + .2, canvasTex(780, 300, (x, w, h) => { const k = w/13, ky = h/(H + .2);
      const sky = x.createLinearGradient(0, 0, 0, h*.5); sky.addColorStop(0, '#9ed3e6'); sky.addColorStop(1, '#e8f2d8'); x.fillStyle = sky; x.fillRect(0, 0, w, h);
      x.fillStyle = '#3d8a3a'; for (let i = 0; i < 18; i++){ const cx = (i*53) % w, cy = h*.42; x.beginPath(); x.ellipse(cx, cy, 34, 9, (i % 5 - 2)*.5, 0, TAU); x.fill(); }
      x.fillStyle = '#c9c9c4'; x.fillRect(0, h*.47, w, 10); x.fillStyle = '#b3201e'; x.fillRect(4*k, .6*ky, 6*k, 1.2*ky); x.fillStyle = '#fff'; fit(x, "CHARLIE'S DELI", 3.4*k, 34, 'bold'); x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText("CHARLIE'S DELI", 5.9*k, 1.2*ky);
      fit(x, 'Sandwiches  Drinks  Desserts', 2.4*k, 16, 'bold'); x.fillText('Sandwiches', 8.8*k, .9*ky); x.fillText('Drinks', 8.8*k, 1.2*ky); x.fillText('Desserts', 8.8*k, 1.5*ky);
      x.fillStyle = '#d9d0b8'; x.fillRect(0, 2.1*ky, w, h - 2.1*ky); for (let r = 0; r < 12; r++) for (let c = 0; c < 2; c++){ x.fillStyle = (r + c) % 2 ? '#2f8a4a' : '#f4f4ef'; x.fillRect(w - 1.1*k + c*.5*k, 2.1*ky + r*(h - 2.1*ky)/12, .5*k, (h - 2.1*ky)/12); }
      x.fillStyle = '#8a8f96'; x.fillRect(1*k, 2.3*ky, 10*k, h - 2.3*ky); x.fillStyle = '#9aa0a6'; for (let y = 2.3*ky; y < h; y += 6) x.fillRect(1*k, y, 10*k, 2);
      x.lineWidth = 14; x.strokeStyle = '#1f1f1f'; x.fillStyle = '#5fbf3a'; x.font = 'bold 110px Impact, Arial Black'; x.textAlign = 'center'; x.strokeText('BRKX', 6*k, 3.55*ky); x.fillText('BRKX', 6*k, 3.55*ky); }, false));
    const y = gy + H; for (let i = 0; i <= 8; i++){ const t = lerp(t0 + .2, t1 - .2, i/8); bx(s0 + .15, s0 + .21, t - .03, t + .03, y, y + 1, 0x777a7e); } for (const d of [.35, .65, .95]) bx(s0 + .17, s0 + .19, t0 + .2, t1 - .2, y + d, y + d + .02, 0xa0a4a8);
    { const p = new THREE.Mesh(new THREE.CylinderGeometry(.03, .03, 2.2, 6), mat(0xdddddd)); p.position.set(...P3(s0 + .5, t0 + 4.4, y + 1.1)); grp.add(p); const f = new THREE.Mesh(new THREE.PlaneGeometry(1.2, .7), new THREE.MeshStandardMaterial({ map: canvasTex(96, 56, x => { for (let r = 0; r < 7; r++){ x.fillStyle = r % 2 ? '#fff' : '#b22234'; x.fillRect(0, r*8, 96, 8); } x.fillStyle = '#3c3b6e'; x.fillRect(0, 0, 40, 32); }, false), side: THREE.DoubleSide })); f.position.set(...P3(s0 + .5, t0 + 3.8, y + 1.85)); grp.add(f); }
    // umbrellas and tables out front
    for (const [t, c] of [[t0 + 3, 0xe8642c], [t0 + 7, 0x2f7a4a], [t0 + 11.5, 0xe8642c]]){ const s = s0 - 2.6, gh = landH(s, t), pole = new THREE.Mesh(new THREE.CylinderGeometry(.03, .03, 2.4, 6), mat(0x444444)); pole.position.set(...P3(s, t, gh + 1.2)); grp.add(pole);
      const um = new THREE.Mesh(new THREE.ConeGeometry(1.5, .5, 8, 1, true), Object.assign(mat(c, .9), { side: THREE.DoubleSide })); um.position.set(...P3(s, t, gh + 2.3)); grp.add(um); bx(s - .5, s + .5, t - .9, t + .9, gh + .72, gh + .76, 0x6b4a32); bx(s - .05, s + .05, t - .05, t + .05, gh, gh + .72, 0x333333); } }
  // 2) Venice Beach Suites (1305, 1912): four floors of beige stucco, deep dark brown brackets under the eaves, bays with corbels and iron balconies, lamps, its sign
  { const s0 = SU.s, t0 = 3122.2, t1 = 3133.0, gy = landH(s0 - 1, (t0 + t1)/2) - .3, H = SU.ht, fh = 3.6;
    wall([s0 - .05, t0], [s0 - .05, t1], gy, gy + H, canvasTex(540, 830, (x, w, h) => { const k = w/10.8, ky = h/H; x.fillStyle = '#d8ccb4'; x.fillRect(0, 0, w, h);
      for (let f = 1; f < 4; f++){ const y = h - (f + 1)*fh*ky + .7*ky; for (const cx of [1.6, 5.4, 9.2]){ x.fillStyle = '#efe7d6'; x.fillRect(cx*k - .75*k - 5, y - 5, 1.5*k + 10, 2*ky + 10); x.fillStyle = '#3e4750'; x.fillRect(cx*k - .75*k, y, 1.5*k, 2*ky); x.fillStyle = '#efe7d6'; x.fillRect(cx*k - 2, y, 4, 2*ky); x.fillRect(cx*k - .75*k, y + .7*ky, 1.5*k, 4); } }
      x.fillStyle = '#1e1e1e'; x.fillRect(0, h - 3.4*ky, w, 3.4*ky); x.fillStyle = '#2a2a2a'; x.fillRect(.4*k, h - 2.9*ky, 3*k, 2.9*ky); x.fillRect(4*k, h - 2.9*ky, 3*k, 2.9*ky); x.fillStyle = '#c8102e'; x.fillRect(4.2*k, h - 3.3*ky, 1.4*k, .5*ky); x.fillStyle = '#fff'; x.font = 'bold 18px Arial'; x.textAlign = 'center'; x.fillText('ee', 4.9*k, h - 2.95*ky);
      x.fillStyle = '#e8e2d2'; x.fillRect(7.4*k, h - 3.35*ky, 2.6*k, .5*ky); x.fillStyle = '#222'; x.font = 'bold 16px Arial'; x.fillText('HEADS UP', 8.7*k, h - 3*ky); }, false));
    for (let q = .5; q < 10.6; q += 1.2){ const t = t0 + q; bx(s0 - .9, s0, t - .14, t + .14, gy + H - .9, gy + H - .3, 0x4a3226); }   // (the big brackets under the eaves)
    bx(s0 - 1, s0, t0 - .2, t1 + .2, gy + H - .3, gy + H, 0xcfc3aa);
    for (let f = 1; f < 4; f++) for (const t of [t0 + 3.4, t0 + 7.2]){ const y = gy + (f + 1)*fh - .9 - .2; bx(s0 - .9, s0, t - .9, t + .9, y - .25, y, 0xcfc3aa); for (const d of [-.7, .7]) bx(s0 - .7, s0, t + d - .1, t + d + .1, y - .75, y - .25, 0x4a3226);
      if (f > 1){ for (let i = 0; i <= 6; i++) bx(s0 - .88, s0 - .84, t - .85 + i*.28, t - .82 + i*.28, y, y + .95, 0x1e1e1e); bx(s0 - .9, s0 - .82, t - .9, t + .9, y + .92, y + .98, 0x1e1e1e); } }
    { const t = t1 - .8, y = gy + 4.6, sg = new THREE.Mesh(new THREE.PlaneGeometry(1.6, .8), new THREE.MeshStandardMaterial({ map: canvasTex(160, 80, x => { x.fillStyle = '#f2e9c8'; x.fillRect(0, 0, 160, 80); x.strokeStyle = '#2b2b2b'; x.lineWidth = 4; x.strokeRect(2, 2, 156, 76); x.fillStyle = '#222'; x.font = 'bold 15px Georgia'; x.textAlign = 'center'; x.fillText('VENICE BEACH', 80, 26); x.font = 'bold 22px Georgia'; x.fillText('SUITES', 80, 52); x.font = '10px Arial'; x.fillText('STUDIO APARTMENTS', 80, 70); }, false), side: THREE.DoubleSide }));
      const A = P3(s0 - 1, t, y), B = P3(s0 - 1, t + 1, y); sg.position.set(...A); sg.rotation.y = Math.atan2(B[0] - A[0], B[2] - A[2]) + Math.PI/2; grp.add(sg); bx(s0 - 1.6, s0, t - .03, t + .03, y + .42, y + .48, 0x1e1e1e); } }
  g.add(grp); mergeStatic(grp); }

export function buildGoodSee(g, P3){ if (!SOUTHP.on) return; const grp = new THREE.Group(), M = {}, mat = (hex, r = .8) => M[hex + ':' + r] || (M[hex + ':' + r] = std(hex, r)), L = GOODSEE[0];
  const s0 = L.s, s1 = 289.2, t0 = L.t0, t1 = 2768.8, gy = landH(s0 - 1, t0 + 5) - .3, H = L.ht;
  const bx = (a, b, c, d, y0, y1, hex) => { const me = new THREE.Mesh(new THREE.BoxGeometry(Math.abs(b - a), y1 - y0, Math.abs(d - c)), mat(hex)); me.position.set(...P3((a + b)/2, (c + d)/2, (y0 + y1)/2)); grp.add(me); return me; };
  const wall = (A, B, y0, y1, tex) => { const P = [P3(...A, y0), P3(...B, y0), P3(...B, y1), P3(...A, y1)], geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute([...P[0], ...P[1], ...P[2], ...P[0], ...P[2], ...P[3]], 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 1, 0, 1, 1, 0, 0, 1, 1, 0, 1], 2)); geo.computeVertexNormals();
    grp.add(new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map: tex, roughness: .85, side: THREE.DoubleSide }))); };
  // the Park Ave wall, covered in graffiti from end to end (made-up letters, not copies of the real pieces): a pink-and-teal sky band up top,
  // bubble letters in white, silver, blue, orange and green below, black outlines
  wall([s1, t0 - .05], [s0, t0 - .05], gy, gy + H, canvasTex(2100, 460, (x, w, h) => { const R = mulberry(2732), ky = h/H;
    const sky = x.createLinearGradient(0, 0, 0, h*.5); sky.addColorStop(0, '#d98fb8'); sky.addColorStop(.5, '#8a6fb0'); sky.addColorStop(1, '#5fb8c8'); x.fillStyle = sky; x.fillRect(0, 0, w, h*.5);
    x.fillStyle = '#6f7f8c'; x.fillRect(0, h*.5, w, h*.5);
    const cols = ['#f4f4f4', '#c9ccd2', '#5ab0e8', '#f08a2a', '#6ccf4a', '#e8d83a', '#e85a8a', '#9a6ad8', '#2a8ad8'], tags = ['ZAWE', 'OTMA', 'VEND', 'NOBA', 'SWAZ', 'REMO', 'DAVO', 'ZEMB', 'WOTA', 'MEZO', 'BRAN', 'TOWE', 'NEVA', 'RONDA', 'VATO', 'OREM'];
    for (let row = 0; row < 2; row++) for (let u = 10 + R()*30; u < w - 60; ){ const sz = row ? 90 + R()*40 : 70 + R()*40, word = tags[R()*tags.length|0], y = row ? h*.84 : h*.36;
      x.save(); x.translate(u, y); x.rotate((R() - .5)*.14); x.font = `bold ${sz.toFixed(0)}px Impact, Arial Black, sans-serif`; x.lineJoin = 'round'; x.lineWidth = sz*.16; x.strokeStyle = '#151515'; x.strokeText(word, 0, 0); x.fillStyle = cols[R()*cols.length|0]; x.fillText(word, 0, 0);
      x.lineWidth = 3; x.strokeStyle = cols[R()*cols.length|0]; x.strokeText(word, 0, 0); const ww = x.measureText(word).width; x.restore(); u += ww + 20 + R()*50; }
    x.fillStyle = '#2f4a6a'; x.fillRect(w - 1.8*w/42, 0, 1.8*w/42, h*.5); }, false));
  // the corner on Ocean Front Walk: Good See Co. Optical Lab, light gray with a navy band, a glass door and frame cases, the HOYA and ZEISS signs
  wall([s0 - .05, t0], [s0 - .05, t1], gy, gy + H, canvasTex(1840, 460, (x, w, h) => { const k = w/36.8, ky = h/H; x.fillStyle = '#d4d6d6'; x.fillRect(0, 0, w, h); x.fillStyle = '#26354a'; x.fillRect(0, 0, 10*k, 1.2*ky);
    x.fillStyle = '#1b1b1b'; x.font = 'bold 66px Arial Narrow, Arial'; x.textAlign = 'center'; x.fillText('GOOD SEE CO.', 5*k, 3.4*ky); x.font = 'bold 34px Arial Narrow, Arial'; x.fillText('OPTICAL LAB', 5*k, 4.2*ky);
    x.fillStyle = '#fff'; x.fillRect(1*k, 1.6*ky, 2*k, .55*ky); x.fillStyle = '#26354a'; x.font = 'bold 26px Arial'; x.fillText('HOYA', 2*k, 2.02*ky); x.fillStyle = '#26354a'; x.fillRect(7.6*k, 1.6*ky, 1.8*k, .5*ky); x.fillStyle = '#fff'; x.font = 'bold 22px Arial'; x.fillText('ZEISS', 8.5*k, 1.98*ky);
    x.fillStyle = '#3a4650'; x.fillRect(.8*k, h - 3.6*ky, 3.4*k, 3.6*ky); x.fillStyle = '#9fb2bf'; x.fillRect(1*k, h - 3.4*ky, 3*k, 3.4*ky); for (let i = 0; i < 6; i++){ x.fillStyle = '#5f6a72'; x.fillRect(1.3*k + i*.45*k, h - 3*ky, .25*k, 2.8*ky); }
    x.fillStyle = '#1e2a33'; x.fillRect(5*k, h - 3.6*ky, 3.6*k, 3.6*ky); x.fillStyle = '#e8e8e8'; x.fillRect(5.3*k, h - 3.3*ky, 1.4*k, 2*ky); x.fillRect(7*k, h - 3.3*ky, 1.4*k, 2*ky);
    const shops = [['#e0242a', '#fff'], ['#2a7ad8', '#fff'], ['#f2c919', '#222'], ['#1f9a6a', '#fff']];
    for (let i = 0, u = 10.6; u < 36; u += 6.4, i++){ const [bg, fg] = shops[i % 4]; x.fillStyle = '#c9c4ba'; x.fillRect(u*k, 0, 6.2*k, h); x.fillStyle = '#2a2a2a'; x.fillRect((u + .3)*k, h - 3.5*ky, 5.6*k, 3.5*ky); x.fillStyle = bg; x.fillRect((u + .3)*k, h - 4.4*ky, 5.6*k, .8*ky);
      for (let j = 0; j < 10; j++){ x.fillStyle = ['#e85a5a', '#f2c919', '#5ab0e8', '#fff', '#6ccf4a'][(i*3 + j) % 5]; x.fillRect((u + .5 + j*.52)*k, h - 3.1*ky, .4*k, 1.4*ky); } x.fillStyle = '#3e4750'; for (const q of [1, 3.6]) x.fillRect((u + q)*k, 1.3*ky, 1.6*k, 1.6*ky); } }, false));
  { const t = t0 + 4.5, s = s0 - .4, yy = gy + 3.4; for (const d of [-2, 2]) bx(s - .03, s + .03, t + d - .03, t + d + .03, gy, yy - 2.4, 0x4a4f55); bx(s - .05, s + .05, t - 2, t + 2, yy - 2.45, yy - 2.38, 0x4a4f55); }
  g.add(grp); mergeStatic(grp); }

export function buildCharly(g, P3){ if (!SOUTHP.on) return; const grp = new THREE.Group(), L = CHARLY[0];
  const s0 = L.s, s1 = 310.2, t0 = L.t0, t1 = 3168.4, gy = landH(s0 - 1, (t0 + t1)/2) - .3, H = L.ht + .2;
  const wall = (A, B, y0, y1, tex) => { const P = [P3(...A, y0), P3(...B, y0), P3(...B, y1), P3(...A, y1)], geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute([...P[0], ...P[1], ...P[2], ...P[0], ...P[2], ...P[3]], 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 1, 0, 1, 1, 0, 0, 1, 1, 0, 1], 2)); geo.computeVertexNormals();
    grp.add(new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map: tex, roughness: .85, side: THREE.DoubleSide }))); };
  const fit = (x, txt, maxW, px, font) => { x.font = `${font} ${px}px Arial`; const m = x.measureText(txt).width; if (m > maxW) x.font = `${font} ${(px*maxW/m).toFixed(1)}px Arial`; };
  const win = (x, X, Y, W, Hh) => { x.fillStyle = '#f2efe6'; x.fillRect(X - 5, Y - 5, W + 10, Hh + 10); x.fillStyle = '#3c454c'; x.fillRect(X, Y, W, Hh); x.fillStyle = '#f2efe6'; x.fillRect(X + W/2 - 2, Y, 4, Hh); };
  // on Ocean Front Walk: Charly Temmel's (the cartoon ice cream man in a top hat and red tailcoat holding a cone, a huge cone of scoops, an ice cream
  // cookie sandwich, ICE CREAM on a blue band, blue grilles, banana splits painted on the windows), then small shops, then the red-and-blue corner
  wall([s0 - .05, t0], [s0 - .05, t1], gy, gy + H, canvasTex(1440, 390, (x, w, h) => { const k = w/24, ky = h/H, G = 3.2*ky;
    x.fillStyle = '#efe0a8'; x.fillRect(0, 0, 7.2*k, h); x.fillStyle = '#eceae4'; x.fillRect(0, 0, 7.2*k, 4);
    x.fillStyle = '#f5d23a'; x.fillRect(1.5*k, .5*ky, 3*k, 1.3*ky); win(x, 1.6*k, .6*ky, 2.8*k, 1.1*ky); x.fillStyle = '#f5d23a'; x.fillRect(5.8*k, .5*ky, 1*k, 1.3*ky); win(x, 5.9*k, .6*ky, .8*k, 1.1*ky);
    // the big cone lying on its side with three scoops
    x.fillStyle = '#d9a24a'; x.beginPath(); x.moveTo(1.3*k, 2.6*ky); x.lineTo(5.5*k, 2.95*ky); x.lineTo(1.3*k, 3.05*ky); x.fill(); x.strokeStyle = '#9a6a2a'; x.lineWidth = 2; for (let q = 1.6; q < 5.4; q += .3){ x.beginPath(); x.moveTo(q*k, 2.6*ky + (q - 1.3)*.08*ky); x.lineTo((q - .2)*k, 3.04*ky); x.stroke(); }
    for (const [cx, c] of [[.9, '#f4e3e8'], [1.5, '#a8dcc8'], [1.2, '#6b3f2a']]){ x.fillStyle = c; x.beginPath(); x.arc(cx*k, 2.75*ky, .45*k, 0, TAU); x.fill(); }
    // the ice cream man: top hat, white face, red coat, holding up a cone
    { const cx = 4.1*k; x.fillStyle = '#c0242a'; x.beginPath(); x.moveTo(cx - .45*k, 2.7*ky); x.lineTo(cx + .45*k, 2.7*ky); x.lineTo(cx + .3*k, 1.55*ky); x.lineTo(cx - .3*k, 1.55*ky); x.fill(); x.fillStyle = '#f2c9a0'; x.beginPath(); x.arc(cx, 1.35*ky, .2*k, 0, TAU); x.fill();
      x.fillStyle = '#3a2a5a'; x.fillRect(cx - .2*k, .78*ky, .4*k, .45*ky); x.fillRect(cx - .3*k, 1.18*ky, .6*k, .07*ky); x.fillStyle = '#fff'; x.fillRect(cx - .08*k, 1.6*ky, .16*k, .5*ky);
      x.fillStyle = '#d9a24a'; x.beginPath(); x.moveTo(cx + .5*k, 1.7*ky); x.lineTo(cx + .75*k, .95*ky); x.lineTo(cx + 1.05*k, 1.05*ky); x.fill(); x.fillStyle = '#f4e3e8'; x.beginPath(); x.arc(cx + .92*k, .9*ky, .24*k, 0, TAU); x.fill(); x.fillStyle = '#6b3f2a'; x.beginPath(); x.arc(cx + .9*k, .7*ky, .18*k, 0, TAU); x.fill(); }
    x.fillStyle = '#1f3f9a'; x.fillRect(2.2*k, 1.9*ky, 1.5*k, .5*ky); x.fillStyle = '#f5d23a'; fit(x, 'CHARLY TEMMEL', 1.4*k, 22, 'bold'); x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('CHARLY TEMMEL', 2.95*k, 2.15*ky);
    x.fillStyle = '#c99a6a'; x.beginPath(); x.ellipse(6.1*k, 2.55*ky, .7*k, .3*ky, 0, 0, TAU); x.fill(); x.fillStyle = '#a8dcc8'; x.fillRect(5.4*k, 2.55*ky, 1.4*k, .2*ky);
    x.fillStyle = '#1e8fd8'; x.fillRect(0, h - G - .45*ky, 7.2*k, .5*ky); x.fillStyle = '#fff'; fit(x, 'ice cream', 3.4*k, 40, 'bold'); x.fillText('ice cream', 3.6*k, h - G - .2*ky); x.fillStyle = '#f5d23a'; fit(x, 'CHARLY TEMMEL', 1.6*k, 16, 'bold'); x.fillText('CHARLY TEMMEL', .9*k, h - G - .2*ky); x.fillText('CRÊPES', 6.4*k, h - G - .2*ky);
    x.fillStyle = '#f5d23a'; x.fillRect(.2*k, h - G, 5.6*k, G); x.fillStyle = '#1f5fbf'; for (let q = .3; q < 5.8; q += .18) x.fillRect(q*k, h - G, 3, G); for (let y = h - G; y < h; y += 12) x.fillRect(.2*k, y, 5.6*k, 2);
    x.fillStyle = '#c0242a'; x.fillRect(5.9*k, h - G, 1.1*k, G); x.fillStyle = '#2a2a2a'; x.fillRect(6*k, h - G + 4, .9*k, G - 4);
    x.fillStyle = '#c0242a'; x.fillRect(.05*k, .3*ky, .25*k, 2.6*ky); x.save(); x.translate(.18*k, 1.6*ky); x.rotate(Math.PI/2); x.fillStyle = '#fff'; fit(x, 'Ice Cream', 2.4*k, 22, 'bold'); x.fillText('Ice Cream', 0, 0); x.restore();
    const shops = [['#2f7a4a', '#f2f2f2'], ['#5a3a8a', '#f2c919'], ['#e9e5da', '#c0242a']]; for (let i = 0, u = 7.4; u < 20; u += 4.2, i++){ const [bg, c2] = shops[i % 3]; x.fillStyle = '#e4ddcc'; x.fillRect(u*k, 0, 4.2*k, h); x.fillStyle = bg; x.fillRect((u + .2)*k, h - G - .6*ky, 3.8*k, .6*ky);
      x.fillStyle = '#262626'; x.fillRect((u + .2)*k, h - G, 3.8*k, G); for (let j = 0; j < 7; j++){ x.fillStyle = ['#e85a5a', '#f2c919', '#5ab0e8', '#fff', '#6ccf4a', c2][(i*2 + j) % 6]; x.fillRect((u + .4 + j*.5)*k, h - G + .4*ky, .4*k, 1.5*ky); } win(x, (u + 1.2)*k, .7*ky, 1.8*k, 1*ky); }
    x.fillStyle = '#b8262e'; x.fillRect(20*k, 0, 4*k, h); x.fillStyle = '#2f62b0'; x.fillRect(20*k, 0, 4*k, 2.4*ky); win(x, 21*k, .7*ky, 1.8*k, 1*ky); x.fillStyle = '#2a2a2a'; x.fillRect(20.6*k, h - G, 2.8*k, G); }, false));
  // on the walk street to the south: House of Ink, red with a blue corner upstairs, its sign, painted tattoo flash (a TATTOO banner and rose, an eagle, a skull)
  wall([s0, t1 + .05], [s1, t1 + .05], gy, gy + H, canvasTex(2040, 390, (x, w, h) => { const k = w/34, ky = h/H, G = 3.2*ky; x.fillStyle = '#b8262e'; x.fillRect(0, 0, w, h); x.fillStyle = '#2f62b0'; x.fillRect(0, 0, 4*k, 3*ky); x.fillStyle = '#9a8a7a'; x.fillRect(0, 0, w, 4);
    for (const u of [6, 11, 16, 21, 26, 31]) win(x, u*k, .6*ky, 1.8*k, 1.1*ky);
    x.fillStyle = '#f4efe2'; x.fillRect(9.5*k, 2.3*ky, 6.4*k, .9*ky); x.strokeStyle = '#222'; x.lineWidth = 4; x.strokeRect(9.5*k, 2.3*ky, 6.4*k, .9*ky); x.fillStyle = '#b8262e'; fit(x, 'House of Ink', 5.6*k, 44, 'italic bold'); x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('House of Ink', 12.7*k, 2.6*ky); x.fillStyle = '#222'; fit(x, 'TATTOOS & PIERCING', 5.4*k, 26, 'bold'); x.fillText('TATTOOS & PIERCING', 12.7*k, 2.98*ky);
    x.fillStyle = '#262626'; x.fillRect(11*k, h - G + .3*ky, 4.6*k, G - .3*ky); x.fillStyle = '#3a3a3a'; for (let y = h - G + .4*ky; y < h; y += 8) x.fillRect(11*k, y, 4.6*k, 2); x.fillStyle = '#1e1e1e'; x.fillRect(22.4*k, h - G + .6*ky, 1.4*k, G - .6*ky);
    x.fillStyle = '#efe0b8'; x.beginPath(); x.moveTo(1.2*k, h - 1.9*ky); x.quadraticCurveTo(3.6*k, h - 2.6*ky, 6.2*k, h - 1.9*ky); x.lineTo(6.2*k, h - 1.4*ky); x.quadraticCurveTo(3.6*k, h - 2.1*ky, 1.2*k, h - 1.4*ky); x.fill(); x.fillStyle = '#3a2a1a'; fit(x, 'TATTOO', 3*k, 30, 'bold'); x.fillText('TATTOO', 3.7*k, h - 1.82*ky);
    x.fillStyle = '#d8283a'; for (const [cx, cy] of [[4.6, 1.05], [5.1, 1.2]]){ x.beginPath(); x.arc(cx*k, h - cy*ky, .32*k, 0, TAU); x.fill(); } x.fillStyle = '#2f7a3a'; x.beginPath(); x.ellipse(5.6*k, h - .9*ky, .4*k, .15*ky, .4, 0, TAU); x.fill();
    { const cx = 19*k, cy = h - 1.9*ky; x.fillStyle = '#e8d8b0'; x.beginPath(); x.moveTo(cx, cy); x.quadraticCurveTo(cx - 1.4*k, cy - .7*ky, cx - 2.2*k, cy - .1*ky); x.quadraticCurveTo(cx - 1.2*k, cy + .1*ky, cx, cy + .3*ky); x.quadraticCurveTo(cx + 1.2*k, cy + .1*ky, cx + 2.2*k, cy - .1*ky); x.quadraticCurveTo(cx + 1.4*k, cy - .7*ky, cx, cy); x.fill();
      x.fillStyle = '#f2f2f2'; x.beginPath(); x.arc(cx, cy - .1*ky, .22*k, 0, TAU); x.fill(); x.fillStyle = '#c8962a'; x.beginPath(); x.moveTo(cx - .5*k, cy + .3*ky); x.lineTo(cx + .5*k, cy + .3*ky); x.lineTo(cx, cy + 1.2*ky); x.fill(); }
    { const cx = 30.5*k, cy = h - 1.7*ky; x.fillStyle = '#f2f2f2'; x.beginPath(); x.arc(cx, cy, .45*k, 0, TAU); x.fill(); x.fillRect(cx - .3*k, cy + .2*ky, .6*k, .35*ky); x.fillStyle = '#1a1a1a'; for (const d of [-.17, .17]){ x.beginPath(); x.arc(cx + d*k, cy - .02*ky, .12*k, 0, TAU); x.fill(); } x.fillStyle = '#2f9a6a'; x.beginPath(); x.ellipse(cx, cy - .45*ky, .55*k, .12*ky, 0, 0, TAU); x.fill(); }
    x.fillStyle = '#8a5a4a'; x.fillRect(24.5*k, h - .7*ky, 4*k, .7*ky); }, false));
  g.add(grp); mergeStatic(grp); }

export function buildBigDaddy(g, P3){ if (!SOUTHP.on) return; const grp = new THREE.Group(), M = {}, mat = (hex, r = .8) => M[hex + ':' + r] || (M[hex + ':' + r] = std(hex, r)), [BD, SW] = BIGDADDY;
  const bx = (a, b, c, d, y0, y1, hex) => { const me = new THREE.Mesh(new THREE.BoxGeometry(Math.abs(b - a), y1 - y0, Math.abs(d - c)), mat(hex)); me.position.set(...P3((a + b)/2, (c + d)/2, (y0 + y1)/2)); grp.add(me); return me; };
  const wall = (A, B, y0, y1, tex) => { const P = [P3(...A, y0), P3(...B, y0), P3(...B, y1), P3(...A, y1)], geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute([...P[0], ...P[1], ...P[2], ...P[0], ...P[2], ...P[3]], 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 1, 0, 1, 1, 0, 0, 1, 1, 0, 1], 2)); geo.computeVertexNormals();
    grp.add(new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map: tex, roughness: .85, side: THREE.DoubleSide }))); };
  const fit = (x, txt, maxW, px, font) => { x.font = `${font} ${px}px Georgia, serif`; const m = x.measureText(txt).width; if (m > maxW) x.font = `${font} ${(px*maxW/m).toFixed(1)}px Georgia, serif`; };
  // 1) Big Daddy's Food Corner: a teal arcade, tall round arches on white columns with curly capitals, the shops' bright menus deep inside
  { const s0 = BD.s, t0 = BD.t0, t1 = 3240.6, gy = landH(s0 - 1, (t0 + t1)/2) - .3, H = BD.ht, n = 10, bw = (t1 - t0)/n, ah = 5.2;
    const front = (len, nArch, sign) => canvasTex(Math.round(len*40), 300, (x, w, h) => { const k = w/len, ky = h/H, aw = len/nArch; x.fillStyle = '#5fc3cf'; x.fillRect(0, 0, w, h); x.fillStyle = '#4aa8b4'; x.fillRect(0, .35*ky, w, .12*ky);
      for (let i = 0; i < nArch; i++){ const c = (i + .5)*aw*k, r = (aw*.42)*k; x.fillStyle = '#2b3236'; x.beginPath(); x.moveTo(c - r, h); x.lineTo(c - r, h - ah*ky + r); x.arc(c, h - ah*ky + r, r, Math.PI, 0); x.lineTo(c + r, h); x.fill();
        const cols = ['#e85a8a', '#f2c919', '#5ab0e8', '#f08a2a', '#6ccf4a', '#ffffff']; for (let j = 0; j < 4; j++){ x.fillStyle = cols[(i + j) % 6]; x.fillRect(c - r*.8 + j*r*.42, h - 3.2*ky, r*.36, 1.6*ky); } x.fillStyle = '#1e1e1e'; x.fillRect(c - r*.3, h - 2.2*ky, r*.6, 2.2*ky); }
      if (sign){ x.fillStyle = '#16373c'; x.textAlign = 'center'; x.textBaseline = 'middle'; fit(x, 'THE ORIGINAL', 3*k, 22, 'bold'); x.fillText('THE ORIGINAL', w*.42, .55*ky); fit(x, "BIG DADDY'S", 6*k, 64, 'bold'); x.fillText("BIG DADDY'S", w*.42, 1.05*ky); fit(x, 'Food Corner', 4*k, 40, 'italic'); x.fillText('Food Corner', w*.42, 1.5*ky);
        x.fillStyle = '#fff'; x.beginPath(); x.ellipse(w*.86, 1*ky, .7*k, .3*ky, -.3, 0, TAU); x.fill(); x.beginPath(); x.moveTo(w*.86, 1*ky); x.lineTo(w*.92, .55*ky); x.lineTo(w*.95, .9*ky); x.fill(); } }, false);
    wall([s0 - .05, t0], [s0 - .05, t1], gy, gy + H, front(t1 - t0, n, false));
    wall([s0, t1 + .05], [s0 + 12, t1 + .05], gy, gy + H, front(12, 3, true));
    for (let i = 0; i <= n; i++){ const t = t0 + i*bw, y = gy; const c = new THREE.Mesh(new THREE.CylinderGeometry(.22, .25, ah - 1.6, 12), mat(0x67c8d4)); c.position.set(...P3(s0 - .35, t, y + (ah - 1.6)/2)); grp.add(c);
      bx(s0 - .7, s0, t - .42, t + .42, y + ah - 1.6, y + ah - 1.05, 0xf4f2ec); bx(s0 - .62, s0 - .08, t - .3, t + .3, y + ah - 1.95, y + ah - 1.6, 0xeae6dc); }
    bx(s0 - .3, s0, t0, t1, gy + H - .25, gy + H + .1, 0x4aa8b4);
    for (const [t, c] of [[t0 + 3, 0xd8282a], [t0 + 11, 0xf2c919], [t0 + 22, 0xffffff], [t0 + 30, 0xd8282a]]){ const s = s0 - 1.6, gh = landH(s, t); for (const d of [-.25, .25]) bx(s - .3, s + .3, t + d - .02, t + d + .02, gh, gh + 1, 0xeeeeee); bx(s - .3, s + .3, t - .3, t + .3, gh + .25, gh + .95, c); }   // (sandwich boards: menus)
  }
  // 2) The Sidewalk Cafe & Bar: a glassed-in patio out on the walk under a long pink-red sign board, the cream building above
  { const s0 = SW.s, t0 = SW.t0, t1 = 3202.6, gy = landH(s0 - 1, (t0 + t1)/2) - .3, H = SW.ht;
    wall([s0 - .05, t0], [s0 - .05, t1], gy, gy + H, canvasTex(1020, 380, (x, w, h) => { const k = w/(t1 - t0), ky = h/H; x.fillStyle = '#ebe5d6'; x.fillRect(0, 0, w, h); x.fillStyle = '#c9c2b2'; x.fillRect(0, 0, w, 6);
      for (let f = 0; f < 2; f++) for (let u = 1.4; u < (t1 - t0) - 1; u += 3.1){ const y = (.8 + f*2.9)*ky; x.fillStyle = '#f7f4ec'; x.fillRect(u*k - 5, y - 5, 1.6*k + 10, 1.5*ky + 10); x.fillStyle = '#3c454c'; x.fillRect(u*k, y, 1.6*k, 1.5*ky); x.fillStyle = '#f7f4ec'; x.fillRect(u*k + .8*k - 2, y, 4, 1.5*ky); }
      x.fillStyle = '#f2c919'; x.fillRect(16*k, .6*ky, 5*k, 4.6*ky); x.fillStyle = '#2a8ad8'; x.beginPath(); x.arc(18.5*k, 2.9*ky, 1.4*k, 0, TAU); x.fill(); x.fillStyle = '#1e1e1e'; x.fillRect(0, h - 3.4*ky, w, 3.4*ky); }, false));
    const pd = 3.4, ps = s0 - pd; bx(ps, s0, t0 + .6, t1 - .6, gy, gy + .6, 0x3a4a3e); for (let t = t0 + .6; t <= t1 - .5; t += 2.4) bx(ps - .05, ps + .08, t - .06, t + .06, gy + .6, gy + 3, 0x2f3d33);
    { const geo = new THREE.BoxGeometry(.04, 2.4, t1 - t0 - 1.2), me = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: 0x9fb8c0, transparent: true, opacity: .35, roughness: .1 })); me.position.set(...P3(ps, (t0 + t1)/2, gy + 1.8)); grp.add(me); }
    bx(ps - .2, s0, t0 + .4, t1 - .4, gy + 3, gy + 3.15, 0x6a2a2e);
    const sg = canvasTex(1400, 110, (x, w, h) => { x.fillStyle = '#c8424e'; x.fillRect(0, 0, w, h); x.fillStyle = '#fff'; x.font = 'bold 74px Arial Narrow, Arial'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('THE SIDEWALK CAFE & BAR', w/2, h/2 + 4); }, false);
    wall([ps - .25, t0 + .5], [ps - .25, t1 - .5], gy + 3.1, gy + 4.2, sg); bx(ps - .25, ps - .1, t0 + .5, t1 - .5, gy + 3.1, gy + 4.2, 0xc8424e);
    for (let t = t0 + 1.6; t < t1 - 1; t += 1.1){ const p = new THREE.Mesh(new THREE.PlaneGeometry(.35, .45), mat([0x8fd0ef, 0xf2e85a, 0xffffff][Math.round(t*3) % 3])); const [x, y, z] = P3(ps - .06, t, gy + .95); p.position.set(x, y, z); p.rotation.y = -Math.PI/2; grp.add(p); }
    for (let t = t0 + 2; t < t1 - 1; t += 2.6) addSolid(ps + 1.7, t, 1.6); }
  g.add(grp); mergeStatic(grp); }

export function buildOFWVendors(g, P3){ if (!SOUTHP.on) return; const grp = new THREE.Group(), M = {}, mat = (hex, r = .8) => M[hex + ':' + r] || (M[hex + ':' + r] = std(hex, r)), R = mulberry(3240);
  const W = [[231.2, 2451.6], [235.4, 2541.8], [237.4, 2632.4], [237.0, 2722.2], [240.6, 2808.4], [245.4, 2960.0], [254.2, 3031.0], [267.2, 3102.0], [270.6, 3160.8], [270.4, 3172.2], [262.8, 3242.2], [248.4, 3320.2]];
  const sAt = t => { for (let i = 1; i < W.length; i++) if (t <= W[i][1]){ const [a, b] = [W[i - 1], W[i]], f = (t - a[1])/(b[1] - a[1]); return a[0] + (b[0] - a[0])*f; } return W[W.length - 1][0]; };
  const bx = (a, b, c, d, y0, y1, hex) => { const me = new THREE.Mesh(new THREE.BoxGeometry(Math.abs(b - a), y1 - y0, Math.abs(d - c)), mat(hex)); me.position.set(...P3((a + b)/2, (c + d)/2, (y0 + y1)/2)); grp.add(me); return me; };
  const boards = ['HENNA', 'TAROT', 'ART', 'T-SHIRTS', 'CARICATURES', 'PALM READING', 'SUNGLASSES', 'JEWELRY'].map(w => canvasTex(256, 96, (x, cw, ch) => { const bg = ['#1f3f9a', '#c0242a', '#f2c919', '#1e1e1e'][w.length % 4]; x.fillStyle = bg; x.fillRect(0, 0, cw, ch); x.fillStyle = bg === '#f2c919' ? '#1e1e1e' : '#f2c919'; x.font = 'bold 40px Arial Black, Arial'; x.textAlign = 'center'; x.textBaseline = 'middle'; const m = x.measureText(w).width; if (m > 236) x.font = `bold ${(40*236/m).toFixed(0)}px Arial Black, Arial`; x.fillText(w, cw/2, ch/2 + 2); }, false));
  const goods = canvasTex(256, 64, (x, cw, ch) => { for (let i = 0; i < 24; i++){ x.fillStyle = ['#e85a5a', '#f2c919', '#5ab0e8', '#fff', '#6ccf4a', '#9a6ad8', '#f08a2a'][i % 7]; x.fillRect(i*10.6, 4 + (i % 3)*6, 9, ch - 8 - (i % 3)*6); } }, false);
  // stalls come in clusters: thick near Windward, thinner up the walk
  for (let t = 2560; t < 3300; ){ if ((t > 3095 && t < 3110) || Math.abs(t - 2722) < 6 || (t > 2891 && t < 2926)){ t += 8; continue; } const s = sAt(t) - 9.6 - R()*1.4, y = landH(s, t), kind = R(), w = 2.6 + R()*.6;
    if (kind < .55){ const col = [0x2f62b0, 0xf2f2f2, 0x2f7a4a, 0x8a8f96, 0x1f3f9a][R()*5|0]; for (const [a, c] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) bx(s + a*w/2 - .03, s + a*w/2 + .03, t + c*w/2 - .03, t + c*w/2 + .03, y, y + 2.3, 0xb9bcc0);
      const top = new THREE.Mesh(new THREE.ConeGeometry(w*.72, .55, 4, 1, true), Object.assign(mat(col, .9), { side: THREE.DoubleSide })); top.rotation.y = Math.PI/4; top.position.set(...P3(s, t, y + 2.55)); grp.add(top); bx(s - w/2, s + w/2, t - w/2, t + w/2, y + 2.2, y + 2.3, col); }
    else { const col = [0x2f7a4a, 0xe8642c, 0x2f62b0][R()*3|0], pole = new THREE.Mesh(new THREE.CylinderGeometry(.03, .03, 2.4, 6), mat(0x555555)); pole.position.set(...P3(s, t, y + 1.2)); grp.add(pole); const um = new THREE.Mesh(new THREE.ConeGeometry(1.5, .45, 8, 1, true), Object.assign(mat(col, .9), { side: THREE.DoubleSide })); um.position.set(...P3(s, t, y + 2.35)); grp.add(um); }
    bx(s + .2, s + .9, t - 1, t + 1, y + .72, y + .78, 0xe8e4dc); for (const d of [-.9, .9]) bx(s + .5, s + .56, t + d, t + d + .06, y, y + .72, 0x555555);
    { const A = P3(s + .92, t - 1, y + .78), B = P3(s + .92, t + 1, y + .78), C = P3(s + .92, t + 1, y + 1.05), D = P3(s + .92, t - 1, y + 1.05), geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute([...A, ...B, ...C, ...A, ...C, ...D], 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 1, 0, 1, 1, 0, 0, 1, 1, 0, 1], 2)); geo.computeVertexNormals(); grp.add(new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map: goods, roughness: .8, side: THREE.DoubleSide }))); }
    if (R() < .7){ const bt = t + (R() < .5 ? -1.6 : 1.6), bs = s + 1.6, by = landH(bs, bt), tex = boards[R()*boards.length|0]; const A = P3(bs, bt + .6, by + .35), B = P3(bs, bt - .6, by + .35), C = P3(bs, bt - .6, by + .8), D = P3(bs, bt + .6, by + .8), geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.Float32BufferAttribute([...A, ...B, ...C, ...A, ...C, ...D], 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 1, 0, 1, 1, 0, 0, 1, 1, 0, 1], 2)); geo.computeVertexNormals(); grp.add(new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map: tex, roughness: .8, side: THREE.DoubleSide }))); bx(bs - .03, bs + .03, bt - .5, bt - .44, by, by + .4, 0x555555); bx(bs - .03, bs + .03, bt + .44, bt + .5, by, by + .4, 0x555555); }
    addSolid(s + .55, t, .9); t += t > 3180 ? 4.5 + R()*3 : 7 + R()*12; }
  g.add(grp); mergeStatic(grp); }

export function buildVenV(g, P3){ if (!SOUTHP.on) return; const grp = new THREE.Group(), L = VENV[0];
  const s0 = L.s, s1 = 307.0, t0 = L.t0, t1 = 3100.0, gy = landH(s0 - 1, (t0 + t1)/2) - .3, H = L.ht + .3, G = 4.6, R = mulberry(1915);
  const wall = (A, B, y0, y1, tex) => { const P = [P3(...A, y0), P3(...B, y0), P3(...B, y1), P3(...A, y1)], geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute([...P[0], ...P[1], ...P[2], ...P[0], ...P[2], ...P[3]], 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 1, 0, 1, 1, 0, 0, 1, 1, 0, 1], 2)); geo.computeVertexNormals();
    grp.add(new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map: tex, roughness: .85, side: THREE.DoubleSide }))); };
  // painted white brick, a cornice over the shops and at the top, sash windows in pairs, the V on the corner pier, a fire escape at the back end
  const face = (W, draw) => canvasTex(Math.round(W*48), Math.round(H*48), (x, w, h) => { const k = w/W, ky = h/H, Y = m => h - m*ky;
    x.fillStyle = '#ece8dc'; x.fillRect(0, 0, w, h); x.fillStyle = 'rgba(150,140,120,.13)'; for (let y = 0; y < h; y += 4) x.fillRect(0, y, w, 1);
    for (let i = 0; i < 400; i++){ x.fillStyle = `rgba(120,110,90,${(.03 + R()*.05).toFixed(3)})`; x.fillRect(R()*w, R()*h, 6 + R()*20, 3); }
    x.fillStyle = '#d9d3c4'; x.fillRect(0, 0, w, .5*ky); x.fillRect(0, Y(G + .55), w, .5*ky); x.fillStyle = '#b9b2a2'; x.fillRect(0, .5*ky, w, 3); x.fillRect(0, Y(G + .05), w, 3);
    x.fillStyle = '#e2dccd'; x.fillRect(0, Y(G + 1.3), w, .15*ky);
    for (let f = 0; f < 5; f++){ const y0 = G + 1.5 + f*3.3; for (let u = 2.2; u < W - 1.6; u += 4.4) for (const d of [0, 1.9]){ if (u + d + 1.3 > W - .6) continue; const X = (u + d)*k, Ww = 1.3*k, Hh = 1.9*ky, Yt = Y(y0 + 2.1);
      x.fillStyle = '#d4cdbd'; x.fillRect(X - 4, Yt - 4, Ww + 8, Hh + 10); x.fillStyle = R() < .25 ? '#6f7880' : '#3b434b'; x.fillRect(X, Yt, Ww, Hh); x.fillStyle = '#f2efe6'; x.fillRect(X, Yt + Hh/2 - 2, Ww, 4); x.fillRect(X, Yt, Ww, 3);
      if (R() < .45){ x.fillStyle = '#e7e2d6'; x.fillRect(X + 2, Yt + 2, Ww - 4, Hh*(.15 + R()*.3)); } } }
    draw(x, w, h, k, ky, Y); });
  const shop = (x, k, ky, Y, u0, u1) => { x.fillStyle = '#1f1f1f'; x.fillRect(u0*k, Y(G - .15), (u1 - u0)*k, 1.1*ky); x.fillStyle = '#4a4f55'; const n = Math.max(2, Math.round((u1 - u0)/1.3));
    for (let i = 0; i < n; i++) x.fillRect((u0 + .1 + i*(u1 - u0 - .2)/n)*k + 3, Y(G - .25), ((u1 - u0 - .2)/n)*k - 6, .8*ky); x.fillStyle = '#1f1f1f'; x.fillRect(u0*k, Y(G - 1.05), (u1 - u0)*k, .3*ky); };
  const pier = (x, k, ky, Y, u, wd) => { x.fillStyle = '#efebe1'; x.fillRect(u*k, Y(G), wd*k, G*ky); x.fillStyle = '#c9c2b2'; x.fillRect(u*k, Y(.5), wd*k, .5*ky); x.fillRect(u*k, Y(G), wd*k, .2*ky); };
  const vlogo = (x, k, ky, Y, cx) => { x.strokeStyle = '#3a3a3a'; x.lineWidth = 3; for (let i = 0; i < 4; i++){ x.beginPath(); x.moveTo((cx - .45 + i*.08)*k, Y(3.5)); x.lineTo(cx*k, Y(2.75 + i*.04)); x.lineTo((cx + .45 - i*.08)*k, Y(3.5)); x.stroke(); }
    x.fillStyle = '#3a3a3a'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = `bold ${Math.round(.16*ky)}px Arial`; x.fillText('VENICE', cx*k, Y(2.45)); x.fillText('V', cx*k, Y(2.22)); x.fillText('HOTEL', cx*k, Y(1.99)); };
  const glass = (x, k, ky, Y, u0, u1) => { x.fillStyle = '#2a2f35'; x.fillRect(u0*k, Y(G - 1.15), (u1 - u0)*k, (G - 1.15)*ky); x.fillStyle = 'rgba(200,220,235,.18)'; x.fillRect(u0*k, Y(G - 1.15), (u1 - u0)*k*.4, (G - 1.15)*ky); x.fillStyle = '#1f1f1f'; x.fillRect(u0*k, Y(.4), (u1 - u0)*k, .4*ky); };
  // Westminster side (from a Dec 2023 photo): the corner pier with the V, the mural of Arthur Reese with his camera by the sea, then the three
  // black-and-white portraits (Chaplin, who lived here, Clara Bow, a man with a big moustache), then Cisco's Pizzeria's red round sign
  wall([s0, t1 + .05], [s1, t1 + .05], gy, gy + H, face(s1 - s0, (x, w, h, k, ky, Y) => {
    pier(x, k, ky, Y, 0, 1.3); vlogo(x, k, ky, Y, .65); shop(x, k, ky, Y, 1.3, 7.2); pier(x, k, ky, Y, 7.2, 1); shop(x, k, ky, Y, 8.2, 14.2); pier(x, k, ky, Y, 14.2, 1);
    { const u0 = 1.5, u1 = 7, yb = .4, yt = G - 1.15; const gr = x.createLinearGradient(0, Y(yt), 0, Y(yb)); gr.addColorStop(0, '#8fc3e8'); gr.addColorStop(.55, '#cfe6f2'); gr.addColorStop(.56, '#2e7fb0'); gr.addColorStop(.75, '#3d9ac2'); gr.addColorStop(.76, '#e2cf98'); gr.addColorStop(1, '#d9c088');
      x.fillStyle = gr; x.fillRect(u0*k, Y(yt), (u1 - u0)*k, (yt - yb)*ky); x.fillStyle = '#1f1f1f'; x.fillRect(u0*k, Y(.4), (u1 - u0)*k, .4*ky);
      const cx = 3*k; x.fillStyle = '#8a2a2a'; x.fillRect(cx - .7*k, Y(2.1), 1.4*k, 1.7*ky); x.fillStyle = '#f2f2f2'; x.fillRect(cx - .25*k, Y(2.1), .5*k, 1.7*ky); x.fillStyle = '#5a3a2a'; x.beginPath(); x.arc(cx, Y(2.55), .38*k, 0, TAU); x.fill(); x.fillStyle = '#2a2a2a'; x.fillRect(cx - .4*k, Y(3.0), .8*k, .2*ky);
      x.fillStyle = '#3a3a3a'; x.fillRect(4.4*k, Y(2.2), .8*k, .6*ky); x.fillStyle = '#888'; x.beginPath(); x.arc(4.8*k, Y(1.9), .22*k, 0, TAU); x.fill();
      for (const [px, py] of [[1.8, 3.1], [6.5, 1.0], [6.2, 2.9]]){ x.fillStyle = '#b8263a'; x.beginPath(); x.arc(px*k, Y(py), .25*k, 0, TAU); x.fill(); x.fillStyle = '#3a7a3a'; x.fillRect(px*k - 2, Y(py - .2), 4, .9*ky); } }
    for (const [i, kind] of [[0, 0], [1, 1], [2, 2]]){ const u0 = 8.4 + i*1.95, u1 = u0 + 1.75, yb = .45, yt = G - 1.2, cx = (u0 + u1)/2*k; x.fillStyle = '#f4f4f2'; x.fillRect(u0*k, Y(yt), (u1 - u0)*k, (yt - yb)*ky); x.fillStyle = '#d0d0d0'; x.fillRect(u0*k, Y(1.3), (u1 - u0)*k, .85*ky);
      x.fillStyle = '#2a2a2a'; x.fillRect(cx - .6*k, Y(1.45), 1.2*k, 1*ky); x.fillStyle = '#c8c8c8'; x.beginPath(); x.ellipse(cx, Y(2.2), .42*k, .55*ky, 0, 0, TAU); x.fill(); x.fillStyle = '#1e1e1e'; for (const d of [-.15, .15]){ x.beginPath(); x.arc(cx + d*k, Y(2.32), .055*k, 0, TAU); x.fill(); }
      if (kind === 0){ x.fillRect(cx - .45*k, Y(3.05), .9*k, .1*ky); x.fillRect(cx - .3*k, Y(3.35), .6*k, .32*ky); x.fillRect(cx - .1*k, Y(2.05), .2*k, .06*ky); }
      else if (kind === 1){ x.beginPath(); x.ellipse(cx, Y(2.95), .5*k, .5*ky, 0, 0, TAU); x.fill(); x.fillStyle = '#c8c8c8'; x.beginPath(); x.ellipse(cx, Y(2.2), .36*k, .5*ky, 0, 0, TAU); x.fill(); x.fillStyle = '#9a1e2a'; x.fillRect(cx - .1*k, Y(1.92), .2*k, .05*ky); }
      else { x.fillRect(cx - .38*k, Y(2.75), .76*k, .15*ky); x.beginPath(); x.moveTo(cx - .5*k, Y(2.0)); x.quadraticCurveTo(cx, Y(2.2), cx + .5*k, Y(2.0)); x.lineTo(cx, Y(1.95)); x.fill(); }
      x.fillStyle = '#1f1f1f'; x.fillRect(u0*k, Y(.45), (u1 - u0)*k, .45*ky); }
    glass(x, k, ky, Y, 15.2, 20.4); x.fillStyle = '#c4202a'; x.beginPath(); x.arc(17.2*k, Y(2.3), .55*k, 0, TAU); x.fill(); x.strokeStyle = '#fff'; x.lineWidth = 3; x.stroke(); x.fillStyle = '#fff'; x.font = `italic bold ${Math.round(.26*ky)}px Georgia`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText("Cisco's", 17.2*k, Y(2.35));
    shop(x, k, ky, Y, 15.2, 20.4); pier(x, k, ky, Y, 20.4, 1); glass(x, k, ky, Y, 21.4, 26.6); shop(x, k, ky, Y, 21.4, 26.6); pier(x, k, ky, Y, 26.6, 1); glass(x, k, ky, Y, 27.6, 32.2); shop(x, k, ky, Y, 27.6, 32.2); pier(x, k, ky, Y, 32.2, 4.8);
    x.fillStyle = '#3b3328'; x.fillRect(33.6*k, Y(2.6), 1.4*k, 2.6*ky);
    x.strokeStyle = '#2e2e2e'; x.lineWidth = 3; for (let f = 0; f < 5; f++){ const y = G + 1.5 + f*3.3; x.strokeRect(30.6*k, Y(y + .05), 5.4*k, 1); x.beginPath(); x.moveTo(30.6*k, Y(y + 1)); x.lineTo(36*k, Y(y + 1)); x.stroke(); for (let u = 30.6; u <= 36.01; u += .6){ x.beginPath(); x.moveTo(u*k, Y(y)); x.lineTo(u*k, Y(y + 1)); x.stroke(); }
      if (f < 4){ x.beginPath(); x.moveTo(31*k, Y(y)); x.lineTo(35.4*k, Y(y + 3.3)); x.stroke(); } } }));
  // the north side, on the hotel's parking lot (Mar 2024 photo from the lot): bare red brick, white-framed windows, a fire escape
  const brk = W => canvasTex(Math.round(W*40), Math.round(H*40), (x, w, h) => { const k = w/W, ky = h/H, Y = m => h - m*ky; x.fillStyle = '#9a4a36'; x.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 5){ x.fillStyle = 'rgba(60,25,15,.22)'; x.fillRect(0, y, w, 1); for (let u = (y/5 % 2)*9; u < w; u += 18) x.fillRect(u, y, 1, 5); } for (let i = 0; i < 500; i++){ x.fillStyle = R() < .5 ? 'rgba(175,95,65,.35)' : 'rgba(90,40,28,.3)'; x.fillRect(R()*w, R()*h, 9, 4); }
    for (let f = 0; f < 6; f++){ const y0 = f ? G + 1.5 + (f - 1)*3.3 : 1; for (let u = 2.4; u < W - 1.4; u += 4.6){ const X = u*k, Yt = Y(y0 + 2), Ww = 1.2*k, Hh = 1.75*ky; x.fillStyle = '#f2efe6'; x.fillRect(X - 5, Yt - 5, Ww + 10, Hh + 10); x.fillStyle = R() < .3 ? '#6f7880' : '#39414a'; x.fillRect(X, Yt, Ww, Hh); x.fillStyle = '#f2efe6'; x.fillRect(X, Yt + Hh/2 - 2, Ww, 4); } }
    x.strokeStyle = '#2a2420'; x.lineWidth = 3; for (let f = 1; f < 6; f++){ const y = G + 1.4 + (f - 1)*3.3, u0 = 18; x.fillStyle = '#2a2420'; x.fillRect(u0*k, Y(y), 3.6*k, 4); x.strokeRect(u0*k, Y(y + 1), 3.6*k, 1); for (let u = u0; u <= u0 + 3.61; u += .45){ x.beginPath(); x.moveTo(u*k, Y(y)); x.lineTo(u*k, Y(y + 1)); x.stroke(); } if (f < 5){ x.beginPath(); x.moveTo((u0 + .3)*k, Y(y)); x.lineTo((u0 + 3.3)*k, Y(y + 3.3)); x.stroke(); } }
    x.fillStyle = '#8a8378'; x.fillRect(0, 0, w, .4*ky); });
  wall([s1, t0 - .25], [s0, t0 - .25], gy, gy + H, brk(s1 - s0)); wall([s1 + .25, t1], [s1 + .25, t0], gy, gy + H, brk(t1 - t0));
  // in the lot: the old fortune-teller booth painted by Jules Muck (MUCK ROCK, ASK ME ANYTHING, 25¢), facing Speedway, behind yellow bollards
  { const bs = 297.5, bt = 3080.5, by = landH(bs, bt), box = new THREE.Mesh(new THREE.BoxGeometry(1.2, 2.3, 1.5), std(0x2a2160, .7)); box.position.set(...P3(bs, bt, by + 1.27)); grp.add(box);
    const pl = new THREE.Mesh(new THREE.BoxGeometry(1.7, .12, 2), std(0xbdb8ac, .9)); pl.position.set(...P3(bs, bt, by + .06)); grp.add(pl);
    wall([bs + .62, bt + .75], [bs + .62, bt - .75], by + .12, by + 2.42, canvasTex(300, 460, (x, w, h) => { x.fillStyle = '#2a2160'; x.fillRect(0, 0, w, h); x.fillStyle = '#e8642c'; x.beginPath(); x.arc(w/2, h*.5, w*.36, 0, TAU); x.fill(); x.fillStyle = '#f5b85a'; x.beginPath(); x.arc(w/2, h*.5, w*.26, 0, TAU); x.fill();
      x.fillStyle = '#c0242a'; x.fillRect(w*.1, h*.06, w*.8, h*.13); x.fillStyle = '#f2c919'; x.font = 'bold 44px Georgia'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('MUCK ROCK', w/2, h*.125, w*.76); x.fillStyle = '#c0242a'; x.font = 'bold 26px Arial'; x.fillText('ASK ME ANYTHING', w/2, h*.27, w*.8);
      x.fillStyle = '#7a1a2a'; x.beginPath(); x.ellipse(w/2, h*.42, 46, 26, 0, 0, TAU); x.fill(); x.fillStyle = '#e8c09a'; x.beginPath(); x.ellipse(w/2, h*.5, 34, 44, 0, 0, TAU); x.fill(); x.fillStyle = '#2a1a14'; x.fillRect(w/2 - 30, h*.53, 60, 30); for (const d of [-13, 13]){ x.beginPath(); x.arc(w/2 + d, h*.48, 5, 0, TAU); x.fill(); }
      x.fillStyle = '#3a4ab0'; x.beginPath(); x.moveTo(w*.2, h*.97); x.lineTo(w*.35, h*.62); x.lineTo(w*.65, h*.62); x.lineTo(w*.8, h*.97); x.fill(); x.fillStyle = '#dfe6ee'; x.beginPath(); x.arc(w/2, h*.84, 34, 0, TAU); x.fill(); x.fillStyle = '#f2e6c0'; x.font = 'bold 40px Georgia'; x.fillText('25¢', w*.78, h*.68); }, false));
    for (const [ds, dt] of [[1.5, -.9], [1.5, .9], [1, 1.5], [1, -1.5]]){ const b = new THREE.Mesh(new THREE.CylinderGeometry(.14, .14, 1.1, 10), std(0xf2c919, .5)); b.position.set(...P3(bs + ds, bt + dt, landH(bs + ds, bt + dt) + .55)); grp.add(b); }
    addSolid(bs, bt, 1); }
  // the blue one-storey shops north of the lot (plain blue on the lot side in the photo): on the walk, dark shopfronts full of goods (a guess)
  { const t0b = 3062.6, t1b = 3086.2, sb = 265.3, Lb = t1b - t0b, yb = landH(sb - 1, (t0b + t1b)/2) - .3; wall([sb, t0b], [sb, t1b], yb, yb + 5, canvasTex(Math.round(Lb*40), 200, (x, w, h) => { const k = w/Lb, ky = h/5; x.fillStyle = '#5b93c8'; x.fillRect(0, 0, w, h); x.fillStyle = '#4a7fb2'; x.fillRect(0, 0, w, .3*ky);
    for (let u = .6, i = 0; u < Lb - 3; u += 4.7, i++){ x.fillStyle = '#26282c'; x.fillRect(u*k, 1.6*ky, 4*k, 3.4*ky); for (let j = 0; j < 10; j++){ x.fillStyle = ['#e85a5a', '#f2c919', '#5ab0e8', '#fff', '#6ccf4a', '#c86ad8'][(i*4 + j) % 6]; x.fillRect((u + .2 + j*.38)*k, (2 + (j % 3)*.15)*ky, .3*k, (1.3 + (j % 2)*.4)*ky); }
      x.fillStyle = '#f4f1e8'; x.fillRect((u + .3)*k, .55*ky, 3.4*k, .7*ky); x.fillStyle = '#1f3f9a'; x.font = `bold ${Math.round(.42*ky)}px Arial`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(['T-SHIRTS', 'SUNGLASSES', 'GIFTS', 'HATS', 'VENICE'][i % 5], (u + 2)*k, .92*ky, 3.2*k); } }, false)); }
  // Ocean Front Walk end: no photo of it found, so (a guess) the same white brick and windows, a corner pier and one dark shopfront
  wall([s0 - .05, t0], [s0 - .05, t1], gy, gy + H, face(t1 - t0, (x, w, h, k, ky, Y) => { const W = t1 - t0; pier(x, k, ky, Y, 0, 1.2); glass(x, k, ky, Y, 1.2, W - 4.4); shop(x, k, ky, Y, 1.2, W - 4.4); pier(x, k, ky, Y, W - 4.4, 4.4); x.fillStyle = '#3b3328'; x.fillRect((W - 3.6)*k, Y(2.6), 1.4*k, 2.6*ky); }));
  g.add(grp); mergeStatic(grp); }

export function buildBreeze(g, P3){ if (!SOUTHP.on) return; const grp = new THREE.Group(), M = {}, mat = (hex, r = .85) => M[hex + ':' + r] || (M[hex + ':' + r] = std(hex, r)), R = mulberry(1925);
  const gy = landH(246, 2912) - .3, TOP = 17.5, SH = 4.5;
  const quad = (a, b, c, d, m, uv) => { const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute([...a, ...b, ...c, ...a, ...c, ...d], 3));
    if (uv) geo.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 1, 0, 1, 1, 0, 0, 1, 1, 0, 1], 2)); geo.computeVertexNormals(); grp.add(new THREE.Mesh(geo, m)); };
  const side = (A, B, y0, y1, m, uv) => quad(P3(...A, gy + y0), P3(...B, gy + y0), P3(...B, gy + y1), P3(...A, gy + y1), m, uv);
  const lid = (pts, y, m) => quad(...pts.map(p => P3(...p, gy + y)), m);
  const tex = m => new THREE.MeshStandardMaterial({ map: m, roughness: .9, side: THREE.DoubleSide }), D = { side: THREE.DoubleSide };
  // the brick block (the OSM outline squared off): NW, NE, SE, SW corners; its short end is on the walk, its long south side faces the shops
  const T = [[248.6, 2895.3], [281.4, 2898.5], [282.0, 2908.6], [249.1, 2905.2]];
  // red brick, four floors of windows with brick arches over them, white blinds half down, black fire escapes on the walk side
  const brick = (W, esc) => canvasTex(Math.round(W*40), Math.round(TOP*40), (x, w, h) => { const k = w/W, ky = h/TOP, Y = m => h - m*ky;
    x.fillStyle = '#9b4a34'; x.fillRect(0, 0, w, h); for (let y = 0; y < h; y += 5){ x.fillStyle = 'rgba(60,25,15,.25)'; x.fillRect(0, y, w, 1); for (let u = (y/5 % 2)*9; u < w; u += 18) x.fillRect(u, y, 1, 5); }
    for (let i = 0; i < 300; i++){ x.fillStyle = R() < .5 ? 'rgba(170,90,60,.35)' : 'rgba(90,40,28,.3)'; x.fillRect(R()*w, R()*h, 9, 4); }
    x.fillStyle = '#8a8378'; x.fillRect(0, 0, w, .35*ky); x.fillStyle = '#7d3a28'; x.fillRect(0, .35*ky, w, 4);
    for (let f = 0; f < 4; f++){ const y0 = SH + .9 + f*3.1; for (let u = 1.6; u < W - 1.2; u += 2.9){ const X = u*k, Ww = 1.25*k, Hh = 1.7*ky, Yt = Y(y0 + 1.7);
      x.fillStyle = '#b8603f'; x.beginPath(); x.ellipse(X + Ww/2, Yt, Ww/2 + 7, .35*ky, 0, Math.PI, 0); x.fill(); x.fillStyle = '#7a3324'; x.fillRect(X - 4, Yt + Hh, Ww + 8, 6);
      x.fillStyle = '#efece4'; x.fillRect(X, Yt, Ww, Hh); x.fillStyle = '#d9d4c8'; x.fillRect(X + 3, Yt + 3, Ww - 6, Hh*(.3 + R()*.5)); x.fillStyle = 'rgba(60,70,80,.55)'; x.fillRect(X + 3, Yt + Hh*.85, Ww - 6, Hh*.12); } }
    for (const u0 of esc){ x.strokeStyle = '#2a2420'; x.lineWidth = 3; for (let f = 0; f < 4; f++){ const y = SH + .8 + f*3.1; x.fillStyle = '#2a2420'; x.fillRect(u0*k, Y(y), 3.2*k, 4); x.strokeRect(u0*k, Y(y + 1), 3.2*k, 1);
      for (let u = u0; u <= u0 + 3.21; u += .4){ x.beginPath(); x.moveTo(u*k, Y(y)); x.lineTo(u*k, Y(y + 1)); x.stroke(); } if (f < 3){ x.beginPath(); x.moveTo((u0 + .3)*k, Y(y)); x.lineTo((u0 + 2.9)*k, Y(y + 3.1)); x.stroke(); } } }
    x.fillStyle = '#8a7a6a'; x.fillRect(0, Y(SH + .2), w, SH*ky + 1); });
  const dW = Math.hypot(T[3][0] - T[0][0], T[3][1] - T[0][1]), nW = Math.hypot(T[1][0] - T[0][0], T[1][1] - T[0][1]);
  side([T[0][0] - .02, T[0][1]], [T[3][0] - .02, T[3][1]], 0, TOP, tex(brick(dW, [5.6])), true);
  side([T[1][0], T[1][1] - .02], [T[0][0], T[0][1] - .02], 0, TOP, tex(brick(nW, [])), true);
  side([T[3][0], T[3][1] + .02], [T[2][0], T[2][1] + .02], 0, TOP, tex(brick(nW, [1.2, 20])), true); side(T[2], T[1], 0, TOP, mat(0x9b4a34)); lid(T, TOP, mat(0x8a8378));
  // a white penthouse and a glass rail for the roof deck on top
  { const P = [[268.5, 2898.6], [280.4, 2899.7], [281, 2907.4], [269, 2906.2]]; for (let i = 0; i < 4; i++) side(P[i], P[(i + 1) % 4], TOP, TOP + 2.9, mat(0xeeeeea)); lid(P, TOP + 2.9, mat(0xc9c6bc));
    const gl = new THREE.MeshStandardMaterial({ color: 0xcfe6ee, transparent: true, opacity: .35, roughness: .1, side: THREE.DoubleSide }); side([T[0][0] + .3, T[0][1] + .3], [T[3][0] + .3, T[3][1] - .3], TOP, TOP + 1.1, gl); side([T[3][0] + .3, T[3][1] - .3], [268.8, 2906], TOP, TOP + 1.1, gl); }
  // the one-storey shops next door on the walk (two named from OpenStreetMap: Boardwalk Skate, Life's Fashion): purple, a copper pyramid cap on each pier, black awnings, T-shirts and gifts
  const F = [[248.5, 2908.6], [249.6, 2931.6]], E = [[262.3, 2910.0], [263.5, 2933.2]], shopW = Math.hypot(F[1][0] - F[0][0], F[1][1] - F[0][1]), dir = [(F[1][0] - F[0][0])/shopW, (F[1][1] - F[0][1])/shopW], at = d => [F[0][0] + dir[0]*d, F[0][1] + dir[1]*d];
  const S = [F[0], E[0], E[1], F[1]], fr = canvasTex(Math.round(shopW*40), Math.round(SH*40), (x, w, h) => { const k = w/shopW, ky = h/SH, Y = m => h - m*ky; x.fillStyle = '#6a5ec4'; x.fillRect(0, 0, w, h);
    x.fillStyle = '#4e43a0'; x.fillRect(0, 0, w, .25*ky); for (let u = 0, i = 0; u < shopW - 1; u += 4.6, i++){ x.fillStyle = '#5a4fb2'; x.fillRect(u*k, 0, .9*k, h); const u0 = u + 1.1, u1 = Math.min(u + 4.4, shopW - .2);
      x.fillStyle = '#2a2a2e'; x.fillRect(u0*k, Y(2.9), (u1 - u0)*k, 2.9*ky); for (let j = 0; j < 14; j++){ x.fillStyle = ['#e85a5a', '#f2c919', '#5ab0e8', '#fff', '#6ccf4a', '#f28a2a', '#c86ad8'][(i*3 + j) % 7]; x.fillRect((u0 + .1 + j*(u1 - u0 - .2)/14)*k, Y(2.5 + (j % 3)*.15), (u1 - u0)/16*k, (1.1 + (j % 2)*.3)*ky); }
      x.fillStyle = '#f4f1e8'; x.fillRect((u0 + .3)*k, Y(3.85), (u1 - u0 - .6)*k, .55*ky); x.fillStyle = '#c0242a'; x.font = `bold ${Math.round(.32*ky)}px Arial`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(['T-SHIRTS & GIFTS', 'BOARDWALK SKATE', 'SUNGLASSES', "LIFE'S FASHION", 'VENICE'][i % 5], (u0 + u1)/2*k, Y(3.58), (u1 - u0 - .8)*k); } });
  side([F[0][0] - .02, F[0][1]], [F[1][0] - .02, F[1][1]], 0, SH, tex(fr), true); side(E[0], F[0], 0, SH, mat(0x6a5ec4)); side(F[1], E[1], 0, SH, mat(0x6a5ec4)); lid(S, SH, mat(0x8f8a80));
  const cu = mat(0xc98a52, .6), aw = new THREE.MeshStandardMaterial({ color: 0x2a2a2c, roughness: .9, side: THREE.DoubleSide }), cap = new THREE.ConeGeometry(.75, 1.1, 4); for (let u = 0; u < shopW - 1; u += 4.6){ const [s, t] = at(u + .45), p = P3(s + .3, t, gy + SH + .55); const m = new THREE.Mesh(cap, cu); m.position.set(...p); m.rotation.y = Math.PI/4; grp.add(m);
    const pb = P3(s + .3, t, gy + SH); const bx = new THREE.Mesh(new THREE.BoxGeometry(1, .3, 1), mat(0x4e43a0)); bx.position.set(pb[0], pb[1] + .15, pb[2]); grp.add(bx);
    const [sa, ta] = at(u + 1.1), [sb, tb] = at(Math.min(u + 4.4, shopW - .2)); quad(P3(sa, ta, gy + 3.05), P3(sb, tb, gy + 3.05), P3(sb - 1.4, tb, gy + 2.45), P3(sa - 1.4, ta, gy + 2.45), aw); }
  g.add(grp); mergeStatic(grp); }

export function buildMuckHouse(g, P3){ if (!SOUTHP.on) return; const grp = new THREE.Group(), L = MUCKHOUSE[0], R = mulberry(2023);
  const NW = [561.6, 3233.1], NE = [573.0, 3235.1], SW = [559.1, 3248.4], gy = landH(555, 3240) - .3, H = L.ht + .3;
  const quad = (A, B, y0, y1, tex) => { const P = [P3(...A, y0), P3(...B, y0), P3(...B, y1), P3(...A, y1)], geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute([...P[0], ...P[1], ...P[2], ...P[0], ...P[2], ...P[3]], 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 1, 0, 1, 1, 0, 0, 1, 1, 0, 1], 2)); geo.computeVertexNormals();
    grp.add(new THREE.Mesh(geo, tex.isTexture ? new THREE.MeshStandardMaterial({ map: tex, roughness: .9, side: THREE.DoubleSide }) : tex)); };
  const face = (x, cx, cy, r, hair, skin = '#e8e8e8') => { x.fillStyle = hair; x.beginPath(); x.ellipse(cx, cy - r*.2, r*1.25, r*1.35, 0, 0, TAU); x.fill(); x.fillStyle = skin; x.beginPath(); x.ellipse(cx, cy, r*.75, r, 0, 0, TAU); x.fill();
    x.fillStyle = '#141414'; for (const d of [-.3, .3]){ x.beginPath(); x.ellipse(cx + d*r, cy - r*.15, r*.14, r*.08, 0, 0, TAU); x.fill(); } x.fillRect(cx - r*.3, cy + r*.45, r*.6, r*.08); x.fillStyle = '#9a9a9a'; x.fillRect(cx - r*.05, cy - r*.05, r*.1, r*.35); };
  const win = (x, X, Y, W, Hh) => { x.fillStyle = '#f6f3ec'; x.fillRect(X - 6, Y - 6, W + 12, Hh + 12); x.fillStyle = '#3a4048'; x.fillRect(X, Y, W, Hh); x.fillStyle = '#f6f3ec'; x.fillRect(X, Y + Hh/2 - 3, W, 6); };
  const tex = (W, Hm, draw) => canvasTex(Math.round(W*48), Math.round(Hm*48), (x, w, h) => draw(x, w, h, w/W, h/Hm), false);
  // on Main St (from a Nov 2023 photo): the upstairs cream with a navy panel of yellow stars and a moon and MIND BLOWIN' in big black brush
  // letters; downstairs a row of black-and-white portraits with big hair, then orange, yellow and green splashes and a green face
  quad([NW[0] - .25, NW[1]], [SW[0] - .25, SW[1]], gy, gy + H, tex(15.5, H, (x, w, h, k, ky) => { const Y = m => h - m*ky;
    x.fillStyle = '#efe9dc'; x.fillRect(0, 0, w, h); x.fillStyle = '#1c2340'; x.fillRect(.4*k, Y(8.6), 4.2*k, 3.6*ky); x.fillStyle = '#f2c919';
    for (const [u, v, r] of [[1.2, 7.8, .35], [2.4, 6.4, .45], [1.4, 5.7, .3], [3.6, 8.1, .3]]){ x.beginPath(); for (let i = 0; i < 10; i++){ const a = i*Math.PI/5 - Math.PI/2, rr = i % 2 ? r*.45 : r; x.lineTo(u*k + Math.cos(a)*rr*k, Y(v) + Math.sin(a)*rr*k); } x.fill(); }
    x.fillStyle = '#f4f1e6'; x.beginPath(); x.arc(3.6*k, Y(6.4), .6*k, 0, TAU); x.fill(); x.fillStyle = '#1c2340'; x.beginPath(); x.arc(3.9*k, Y(6.5), .5*k, 0, TAU); x.fill();
    win(x, 5.6*k, Y(8.4), 1.2*k, 1.5*ky); win(x, 8.2*k, Y(8.4), 1.2*k, 1.5*ky); win(x, 11.6*k, Y(8.4), 1.2*k, 1.5*ky);
    x.fillStyle = '#121212'; x.font = `italic bold ${Math.round(1.15*ky)}px "Brush Script MT", "Comic Sans MS", cursive`; x.textAlign = 'left'; x.textBaseline = 'middle'; x.fillText("Mind Blowin'", 5.2*k, Y(5.6), 9.8*k);
    x.fillStyle = '#f7f7f5'; x.fillRect(0, Y(4.4), 10.6*k, 4.4*ky); const hairs = ['#141414', '#2a2a2a', '#5a5a5a', '#141414', '#3a3a3a', '#202020'];
    for (let i = 0; i < 6; i++) face(x, (1.0 + i*1.7)*k, Y(2.2), .62*k, hairs[i], i === 3 ? '#d8d8d8' : '#ececec');
    for (let i = 0; i < 40; i++){ x.fillStyle = ['#f08a2a', '#f2c919', '#e8542a', '#6ccf4a', '#f5a8c8'][i % 5]; x.beginPath(); x.ellipse((10.8 + R()*4.6)*k, Y(.3 + R()*4), (.3 + R()*.7)*k, (.2 + R()*.5)*ky, R()*3, 0, TAU); x.fill(); }
    x.fillStyle = '#5fbf5a'; x.beginPath(); x.ellipse(12.4*k, Y(2.2), .7*k, .9*ky, 0, 0, TAU); x.fill(); x.fillStyle = '#141414'; for (const d of [-.25, .25]){ x.beginPath(); x.ellipse((12.4 + d)*k, Y(2.35), .17*k, .1*ky, 0, 0, TAU); x.fill(); }
    x.fillStyle = '#2a2a2a'; x.fillRect(13.6*k, Y(2.4), 1*k, 2.4*ky); x.fillStyle = '#9a9a9a'; x.fillRect(0, Y(4.6), w, .14*ky); }));
  // on Horizon Ave: pink, green, blue and yellow swirls round a big face, a door
  quad([NE[0], NE[1] - .25], [NW[0], NW[1] - .25], gy, gy + H, tex(11.6, H, (x, w, h, k, ky) => { const Y = m => h - m*ky; x.fillStyle = '#f5a8c8'; x.fillRect(0, 0, w, h);
    for (const [cx, cy, n] of [[3, 6.5, 9], [8.5, 3, 8], [9, 8, 6]]) for (let i = n; i > 0; i--){ x.fillStyle = ['#f5a8c8', '#6ccf4a', '#7fc8f0', '#f2c919', '#e85aa0'][i % 5]; x.beginPath(); x.arc(cx*k, Y(cy), i*.45*k, 0, TAU); x.fill(); }
    face(x, 3*k, Y(6.5), .9*k, '#2a6a3a', '#cfe8c8'); win(x, 6.6*k, Y(8.3), 1.2*k, 1.5*ky); win(x, 6.6*k, Y(3.7), 1.2*k, 1.5*ky); x.fillStyle = '#3b3328'; x.fillRect(1*k, Y(2.3), 1.1*k, 2.3*ky); x.fillStyle = '#9a9a9a'; x.fillRect(0, Y(4.6), w, .14*ky); }));
  // the long mural wall along Main to the south: a portrait in cream and gold, a rainbow, a green face, faces in sunglasses, blue butterflies
  { const A = [558.6, 3249.5], B = [555.4, 3268.0], Wl = Math.hypot(B[0] - A[0], B[1] - A[1]), wy = landH(552, 3258) - .2, WH = 2.6;
    quad([A[0] - .02, A[1]], [B[0] - .02, B[1]], wy, wy + WH, tex(Wl, WH, (x, w, h, k, ky) => { const Y = m => h - m*ky; x.fillStyle = '#e9e4d6'; x.fillRect(0, 0, w, h);
      const rb = ['#e8342a', '#f08a2a', '#f2c919', '#4cbf4a', '#2f7ad8', '#8a4ad8']; for (let i = 0; i < 6; i++){ x.fillStyle = rb[i]; x.beginPath(); x.moveTo(2.5*k, Y(.4 + i*.28)); x.bezierCurveTo(5*k, Y(2.3 + i*.1), 8*k, Y(.2 + i*.2), 11*k, Y(1.4 + i*.15)); x.lineTo(11*k, Y(1.1 + i*.15)); x.bezierCurveTo(8*k, Y(i*.2 - .1), 5*k, Y(2 + i*.1), 2.5*k, Y(.12 + i*.28)); x.fill(); }
      x.fillStyle = '#c99a3a'; x.beginPath(); x.ellipse(1.4*k, Y(1.3), .9*k, 1.2*ky, 0, 0, TAU); x.fill(); face(x, 1.4*k, Y(1.4), .42*k, '#5a3a8a', '#f0e0c8');
      x.fillStyle = '#5fbf5a'; x.beginPath(); x.ellipse(9.2*k, Y(1.4), .55*k, .75*ky, 0, 0, TAU); x.fill(); x.fillStyle = '#141414'; for (const d of [-.2, .2]){ x.beginPath(); x.ellipse((9.2 + d)*k, Y(1.5), .14*k, .08*ky, 0, 0, TAU); x.fill(); }
      face(x, 6.6*k, Y(1.4), .45*k, '#2a2a2a', '#f0d8c0'); x.fillStyle = '#141414'; x.fillRect(6.25*k, Y(1.55), .7*k, .14*ky);
      for (let i = 0; i < 7; i++){ const cx = (12.5 + i*.85)*k, cy = Y(.8 + (i % 3)*.5); x.fillStyle = i % 2 ? '#3a8ae8' : '#7fc8f0'; for (const s of [-1, 1]){ x.beginPath(); x.ellipse(cx + s*.2*k, cy, .22*k, .3*ky, s*.4, 0, TAU); x.fill(); } x.fillStyle = '#141414'; x.fillRect(cx - 2, cy - .25*ky, 4, .5*ky); }
      x.fillStyle = '#c9c4b8'; x.fillRect(0, 0, w, .1*ky); }));
    quad([B[0] + .25, B[1]], [A[0] + .25, A[1]], wy, wy + WH, Object.assign(std(0xd8d2c4, .9), { side: THREE.DoubleSide }));
    quad([A[0] - .02, A[1]], [B[0] - .02, B[1]], wy + WH, wy + WH + .01, std(0xc9c4b8, .9)); for (let i = 0; i <= 8; i++){ const f = i/8; addSolid(A[0] + (B[0] - A[0])*f + .1, A[1] + (B[1] - A[1])*f, .3); } }
  g.add(grp); mergeStatic(grp); }

export function buildWindwardArt(g, P3){ if (!SOUTHP.on) return; const grp = new THREE.Group(), M = {}, mat = (hex, r = .8) => M[hex + ':' + r] || (M[hex + ':' + r] = std(hex, r));
  const V = (s, t, y) => new THREE.Vector3(...P3(s, t, y)), up = new THREE.Vector3(0, 1, 0);
  const beam = (a, b, w, m) => { const d = new THREE.Vector3().subVectors(b, a), me = new THREE.Mesh(new THREE.BoxGeometry(w, d.length(), w*.7), m); me.position.copy(a).addScaledVector(d, .5); me.quaternion.setFromUnitVectors(up, d.normalize()); grp.add(me); };
  // Mark di Suvero's Declaration (OSM artwork at the beach end of Windward, 18.2 m): rusty red steel I-beams, two long ones
  // crossing in a V with a third straight up, a big wheel near its top and a short crossbar (shape from 2013 and 2022 photos)
  { const s = 154, t = 3308, y = landH(s, t) - .2, rust = mat(0x8a3b26, .75), U3 = (dt, h) => V(s, t + dt, y + h);
    beam(U3(0, 0), U3(0, 17.5), .75, rust); beam(U3(6.5, 0), U3(-4.5, 18.5), .7, rust); beam(U3(-5.5, 0), U3(7, 16.5), .7, rust); beam(U3(-2.4, 8.6), U3(2.6, 8.6), .5, rust); beam(U3(2.5, 0), U3(5.5, 5.5), .5, rust);
    const wh = new THREE.Mesh(new THREE.TorusGeometry(1.1, .16, 8, 24), rust); wh.position.copy(U3(0, 14)); wh.rotation.y = Math.atan2(...(() => { const a = V(s, t, 0), b = V(s, t + 1, 0); return [b.x - a.x, b.z - a.z]; })()) - Math.PI/2; grp.add(wh);
    for (const dt of [0, 6.5, -5.5, 2.5]) addSolid(s, t + dt, .6); }
  // William Attaway's tiled column fountain by the playground (OSM: mosaic, 7.5 m; Sept 2022 photo): a stack of bulging ceramic rings, sea-green, teal and sand
  // with zigzag and wave patterns and faces, an onion finial on top, on a round concrete basin in a ring of brick paving
  { const s = 143, t = 3399, y = landH(s, t) - .05, pat = canvasTex(512, 128, (x, w, h) => { x.fillStyle = '#4f7f72'; x.fillRect(0, 0, w, h); x.strokeStyle = '#c9b48a'; x.lineWidth = 5; x.beginPath(); for (let u = 0; u <= w; u += 32){ x.lineTo(u, u % 64 ? 20 : 50); } x.stroke(); x.beginPath(); for (let u = 0; u <= w; u += 32){ x.lineTo(u, u % 64 ? 110 : 80); } x.stroke();
      x.strokeStyle = '#2f5452'; x.lineWidth = 4; for (let u = 24; u < w; u += 64){ x.beginPath(); x.arc(u, 65, 12, 0, 5); x.stroke(); x.beginPath(); x.arc(u + 32, 65, 7, 1, 6); x.stroke(); } }, true);
    pat.repeat.set(3, 1); const tile = new THREE.MeshStandardMaterial({ map: pat, roughness: .55 }), band = mat(0xc9a46a, .6), stone = mat(0x8a8a72, .7);
    const pave = new THREE.Mesh(new THREE.CylinderGeometry(4.2, 4.2, .06, 32), mat(0x9a6a52, .9)); pave.position.copy(V(s, t, y + .1)); grp.add(pave);
    const basin = new THREE.Mesh(new THREE.CylinderGeometry(2.2, 2.3, .55, 28), mat(0xbdb6a6, .9)); basin.position.copy(V(s, t, y + .28)); grp.add(basin); const water = new THREE.Mesh(new THREE.CylinderGeometry(1.95, 1.95, .02, 28), mat(0x4f7f8a, .2)); water.position.copy(V(s, t, y + .5)); grp.add(water);
    let h = y + .55; for (const [hh, r, m] of [[.85, .85, tile], [.18, .92, band], [.92, .95, tile], [.18, .86, band], [.8, .8, stone], [.17, .8, band], [.85, .9, tile], [.18, .76, band], [.72, .78, tile], [.17, .7, band], [.6, .62, stone], [.4, .48, band]]){
      const bulge = new THREE.Mesh(hh > .5 ? new THREE.SphereGeometry(1, 20, 12) : new THREE.CylinderGeometry(r, r, hh, 20), m); if (hh > .5) bulge.scale.set(r, hh/2 + .07, r); bulge.position.copy(V(s, t, h + hh/2)); grp.add(bulge); h += hh; }
    const on = new THREE.Mesh(new THREE.SphereGeometry(.48, 16, 12), stone); on.scale.set(1, 1.25, 1); on.position.copy(V(s, t, h + .5)); grp.add(on); const sp = new THREE.Mesh(new THREE.ConeGeometry(.12, .5, 10), stone); sp.position.copy(V(s, t, h + 1.2)); grp.add(sp);
    addSolid(s, t, 2.3); }
  // the police substation on the park (July 2022 photo, from the northeast): one storey, a faceted front of teal glass in white frames
  // between board-formed concrete wing walls, a low timber hip roof with crossed beams sticking out over the front, a louvered metal cap
  { const Pg = [[171.6, 3359.4], [170.8, 3363.4], [167.0, 3368.8], [164.8, 3367.2], [161.8, 3369.0], [158.6, 3369.6], [155.2, 3369.2], [152.8, 3367.0], [151.6, 3364.6], [149.2, 3365.6], [149.2, 3362.0], [149.8, 3359.6], [153.2, 3355.0], [154.8, 3356.6], [156.6, 3355.0], [158.6, 3354.2], [159.0, 3354.6], [162.8, 3354.0], [164.6, 3354.4], [167.2, 3356.0], [168.4, 3358.6], [171.4, 3357.6]];
    const cs = Pg.reduce((a, p) => a + p[0], 0)/Pg.length, ct = Pg.reduce((a, p) => a + p[1], 0)/Pg.length, y0 = landH(cs, ct) - .15, WH = 3.4;
    const glass = new THREE.MeshStandardMaterial({ color: 0x4f8f8c, roughness: .15, metalness: .35, side: THREE.DoubleSide }), conc = Object.assign(mat(0xa8a49a, .95), { side: THREE.DoubleSide });
    const q4 = (a, b, c, d, m) => { const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute([...a, ...b, ...c, ...a, ...c, ...d], 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 1, 0, 1, 1, 0, 0, 1, 1, 0, 1], 2)); geo.computeVertexNormals(); grp.add(new THREE.Mesh(geo, m)); };
    let best = null;
    for (let i = 0; i < Pg.length; i++){ const A = Pg[i], B = Pg[(i + 1) % Pg.length], mx = (A[0] + B[0])/2, mt = (A[1] + B[1])/2, nx = mx - cs, nt = mt - ct, nl = Math.hypot(nx, nt), front = (nx - nt)/nl/1.414 > .6, len = Math.hypot(B[0] - A[0], B[1] - A[1]);
      q4(P3(...A, y0), P3(...B, y0), P3(...B, y0 + WH), P3(...A, y0 + WH), front ? glass : conc);
      if (front){ for (let k = 0; k <= Math.max(1, Math.round(len/1.4)); k++){ const f = k/Math.max(1, Math.round(len/1.4)), ps = A[0] + (B[0] - A[0])*f + nx/nl*.06, pt = A[1] + (B[1] - A[1])*f + nt/nl*.06, mu = new THREE.Mesh(new THREE.BoxGeometry(.1, WH, .1), mat(0xe8e8e4, .5)); mu.position.set(...P3(ps, pt, y0 + WH/2)); grp.add(mu); }
        if (!best || len > best.len) best = { A, B, nx: nx/nl, nt: nt/nl, len }; } }
    if (best){ const { A, B, nx, nt } = best, m = (k, f) => [A[0] + (B[0] - A[0])*f + nx*k, A[1] + (B[1] - A[1])*f + nt*k];
      q4(P3(...m(.12, .25), y0 + 2.2), P3(...m(.12, .75), y0 + 2.2), P3(...m(.12, .75), y0 + 2.9), P3(...m(.12, .25), y0 + 2.9), new THREE.MeshStandardMaterial({ map: canvasTex(256, 64, (x, w, h) => { x.fillStyle = '#e8eef0'; x.fillRect(0, 0, w, h); x.fillStyle = '#1f6fc0'; x.font = 'bold 40px Arial'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('POLICE', w/2, h/2 + 2); }, false), roughness: .6, side: THREE.DoubleSide })); }
    const ang = (() => { const a = P3(cs, ct, 0), b = P3(cs + 1, ct, 0); return Math.atan2(-(b[2] - a[2]), b[0] - a[0]); })(), wood = Object.assign(mat(0x6b4a32, .85), { side: THREE.DoubleSide });
    const roof = new THREE.Mesh(new THREE.ConeGeometry(17.5, 2.2, 4), wood), rg = new THREE.Group(); roof.rotation.y = Math.PI/4; rg.add(roof); rg.scale.set(24.6/24.75, 1, 18.2/24.75); rg.rotation.y = ang; rg.position.set(...P3(cs, ct, y0 + WH + 1.1)); grp.add(rg);
    const cap = new THREE.Mesh(new THREE.BoxGeometry(6, .9, 3.4), mat(0x5e6468, .5)); cap.rotation.y = ang; cap.position.set(...P3(cs, ct, y0 + WH + 2.1)); grp.add(cap);
    for (const [ds, dt, r] of [[8.5, -4, .5], [8.5, -4, -.5], [3, -7.5, .5], [3, -7.5, -.5]]){ const bm = new THREE.Mesh(new THREE.BoxGeometry(.28, 3.2, .28), wood); bm.position.set(...P3(cs + ds, ct + dt, y0 + WH + 1.3)); bm.rotation.set(0, ang - Math.PI/4, r, 'YXZ'); grp.add(bm); }
    const fy = landH(156.7, 3373.2), pole = new THREE.Mesh(new THREE.CylinderGeometry(.06, .08, 9, 8), mat(0xe8e8e4, .4)); pole.position.set(...P3(156.7, 3373.2, fy + 4.5)); grp.add(pole);
    const flagT = canvasTex(190, 100, (x, w, h) => { for (let i = 0; i < 13; i++){ x.fillStyle = i % 2 ? '#ffffff' : '#b22234'; x.fillRect(0, i*h/13, w, h/13 + 1); } x.fillStyle = '#3c3b6e'; x.fillRect(0, 0, w*.4, h*7/13); x.fillStyle = '#fff'; for (let r = 0; r < 5; r++) for (let c = 0; c < 6; c++) x.fillRect(5 + c*12, 4 + r*10, 3, 3); }, false);
    q4(P3(156.7, 3373.2, fy + 7.6), P3(156.7, 3375.1, fy + 7.6), P3(156.7, 3375.1, fy + 8.8), P3(156.7, 3373.2, fy + 8.8), new THREE.MeshStandardMaterial({ map: flagT, roughness: .8, side: THREE.DoubleSide }));
    addSolid(156.7, 3373.2, .2); }
  g.add(grp); mergeStatic(grp); }

export function buildBino(g, P3){ if (!SOUTHP.on) return; const grp = new THREE.Group(), M = {}, mat = (hex, r = .8, m = 0) => M[hex + ':' + r + ':' + m] || (M[hex + ':' + r + ':' + m] = std(hex, r, m));
  const F = 545, G = landH(F + 2, 2430) - .1;
  const bx = (a, b, c, d, y0, y1, hex, m) => { const me = new THREE.Mesh(new THREE.BoxGeometry(Math.abs(b - a), y1 - y0, Math.abs(d - c)), m || mat(hex)); me.position.set(...P3((a + b)/2, (c + d)/2, G + (y0 + y1)/2)); grp.add(me); return me; };
  const cyl = (s, t, y0, y1, r, hex, seg = 24, sx = 1, sz = 1) => { const me = new THREE.Mesh(new THREE.CylinderGeometry(r, r, y1 - y0, seg), mat(hex)); me.scale.set(sx, 1, sz); me.position.set(...P3(s, t, G + (y0 + y1)/2)); grp.add(me); return me; };
  const WH = 0xf2f1ec, GL = 0x2d3a44, GR = 0x575c61, CU = 0x7b4a2c;
  bx(F + 14, 617, 2387, 2473, 0, 10, 0xd8d5cd);   // (the rest of the block behind the three fronts)
  // the white "boat" wing: a bowed front with ribbon windows, three floors
  { const t0 = 2387, t1 = 2428, tc = (t0 + t1)/2, half = (t1 - t0)/2; bx(F + 4, F + 30, t0, t1, 0, 11.4, WH);
    cyl(F + 4, tc, 0, 11.4, 1, WH, 40, 3.6, half); for (const [y0, y1] of [[1.2, 3.3], [4.9, 6.9], [8.5, 10.4]]) cyl(F + 4, tc, y0, y1, 1, GL, 40, 3.66, half*.985);
    cyl(F + 4, tc, 11.4, 11.7, 1, 0xdedcd5, 40, 3.75, half*1.01); }
  // the binoculars: two barrels (wide at the bottom, narrower above, the eyepieces on top) joined by the hinge block; cars go in under it
  { const sb = F + 4.2; for (const t of [2431.6, 2438.4]){ cyl(sb, t, 0, 7.4, 3.3, GR, 28); cyl(sb, t, 7.4, 7.9, 3.45, 0x4d5257, 28); cyl(sb, t, 7.9, 11.2, 2.7, GR, 28); cyl(sb, t, 11.2, 12.9, 1.55, GR, 24); cyl(sb, t, 12.9, 13.7, 1.75, 0x4d5257, 24);
      for (const y of [2.2, 5.2]) cyl(sb, t, y, y + .25, 3.36, 0x4b4f54, 28); }
    bx(sb - 2.2, sb + 2.4, 2431.6, 2438.4, 4.6, 11, GR); for (const dt of [-1.4, 0, 1.4]) bx(sb - 2.32, sb - 2.2, 2435 + dt - .35, 2435 + dt + .35, 5.4, 10.2, 0x3f4347);
    bx(sb - 1.6, sb + 6, 2432.6, 2437.4, 0, .05, 0x2f3236); }   // (the dark drive between the barrels)
  // the "forest" wing: dark glass behind slanting copper posts, a stone base and a tilted copper roof
  { const t0 = 2442, t1 = 2473; bx(F + 6, F + 30, t0, t1, 0, 11.6, 0x6e5a4a); bx(F + 5.9, F + 6, t0 + .5, t1 - .5, 1.2, 10.8, GL); bx(F + 4.5, F + 6.2, t0, t1, 0, 1.3, 0x8a6a52);
    const roof = bx(F + 1, F + 30, t0 - .5, t1 + .5, 0, 1.1, CU); roof.position.y = G + 12.6; const ax = new THREE.Vector3(...P3(F, t0 + 1, 0)).sub(new THREE.Vector3(...P3(F, t0, 0))).normalize(); roof.rotateOnWorldAxis(ax, -.07);
    const R = mulberry(1991), up = new THREE.Vector3(0, 1, 0); for (let k = 0; k < 13; k++){ const t = t0 + 1.5 + k*2.25 + (R() - .5)*.8, lean = (R() - .5)*.7, s0 = F + 2.2 + R()*1.6;
      const A = new THREE.Vector3(...P3(s0, t, G)), B = new THREE.Vector3(...P3(s0 - .4 + R()*.6, t + lean*5, G + 12.1)), L = A.distanceTo(B), d = B.clone().sub(A).normalize();
      const p = new THREE.Mesh(new THREE.BoxGeometry(.5 + R()*.25, L, .5 + R()*.25), mat(CU, .6, .3)); p.quaternion.setFromUnitVectors(up, d); p.position.copy(A).lerp(B, .5); grp.add(p); } }
  g.add(grp); mergeStatic(grp); }

export function buildClown(g, P3){ if (!SOUTHP.on) return; const s = 524.9, t = 2303.9, G = landH(s, t) - .1, M = {}, mat = (hex, r = .8) => M[hex + ':' + r] || (M[hex + ':' + r] = std(hex, r));
  const grp = new THREE.Group(); grp.position.set(...P3(s, t, G)); const o = new THREE.Vector3(...P3(s, t, 0)), d = new THREE.Vector3(...P3(s + 1, t + 1, 0)).sub(o).normalize(); grp.rotation.y = Math.atan2(d.x, d.z);
  const bx = (x0, x1, y0, y1, z0, z1, hex, m) => { const me = new THREE.Mesh(new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0), m || mat(hex)); me.position.set((x0 + x1)/2, (y0 + y1)/2, (z0 + z1)/2); grp.add(me); return me; };
  const CR = 0xece0c2, W = 3.8, H = 24.5;
  bx(-W, W, 0, H, -8, 0, CR); bx(-W - .2, W + .2, H, H + .4, -8.2, .2, 0xe2d5b6);
  bx(-2.6, 2.6, H - 5.6, H - 1.4, -.05, .02, 0x3b342a); bx(-2.6, 2.6, H - 5.6, H - 5.45, .02, .12, 0x2a2a2a); for (let x = -2.5; x <= 2.51; x += .3) bx(x - .02, x + .02, H - 5.6, H - 4.6, .02, .06, 0x2a2a2a);   // (the open loggia and its rail)
  bx(-W + .6, W - .6, H + .4, H + 1.6, -7.4, -.6, CR); { const r = new THREE.Mesh(new THREE.ConeGeometry(W*1.25, 2.2, 4), mat(0xb5532f)); r.rotation.y = Math.PI/4; r.position.set(0, H + 2.7, -4); grp.add(r); }
  // the ledge with the spotlights, the arched entrance and its white column capitals
  bx(-W - .4, W + .4, 4.1, 4.6, 0, 1.1, 0xe2d5b6); for (let k = -2.5; k <= 2.51; k += 1.25){ bx(k - .2, k + .2, 4.6, 4.95, .6, 1, 0x202020); }
  bx(-1.6, 1.6, 0, 3.4, .01, .05, 0x2c3138); { const a = new THREE.Mesh(new THREE.CircleGeometry(1.6, 18, 0, Math.PI), mat(0x2c3138)); a.position.set(0, 3.4, .04); grp.add(a); }
  for (const x of [-2.6, 2.6]){ bx(x - .3, x + .3, 0, 3.6, .02, .5, 0xb73a2c); bx(x - .45, x + .45, 3.6, 4.1, -.05, .65, 0xf3f1ea); }   // (red columns, white capitals)
  // the lavender corrugated backdrop
  const bd = new THREE.Mesh(new THREE.PlaneGeometry(7, 10.5), new THREE.MeshStandardMaterial({ roughness: .7, transparent: true, alphaTest: .4, map: canvasTex(256, 384, (x, w, h) => { x.clearRect(0, 0, w, h); x.beginPath(); x.moveTo(0, 10); for (let i = 0; i <= 16; i++) x.lineTo(i*w/16, 8 + Math.sin(i*1.3)*7); x.lineTo(w, h); x.lineTo(0, h); x.closePath(); x.fillStyle = '#a99bbd'; x.fill();
    for (let i = 0; i < w; i += 8){ x.fillStyle = 'rgba(255,255,255,.12)'; x.fillRect(i, 14, 3, h); x.fillStyle = 'rgba(60,40,90,.12)'; x.fillRect(i + 4, 14, 3, h); } x.fillStyle = 'rgba(240,236,250,.28)'; x.beginPath(); x.arc(w/2, h*.38, w*.44, 0, TAU); x.fill(); }, false) }));
  bd.position.set(0, 10.6, .12); grp.add(bd);
  // the clown
  const cl = new THREE.Mesh(new THREE.PlaneGeometry(6.6, 9.4), new THREE.MeshStandardMaterial({ roughness: .55, transparent: true, alphaTest: .4, side: THREE.DoubleSide, map: canvasTex(400, 570, (x, w, h) => { x.clearRect(0, 0, w, h);
    const P = (c, f) => { x.fillStyle = c; x.beginPath(); f(); x.fill(); }, E = (cx, cy, rx, ry, c, a = 0) => P(c, () => x.ellipse(cx, cy, rx, ry, a, 0, TAU));
    x.lineCap = 'round'; const limb = (pts, wdt, c) => { x.strokeStyle = c; x.lineWidth = wdt; x.beginPath(); x.moveTo(...pts[0]); for (const p of pts.slice(1)) x.lineTo(...p); x.stroke(); };
    limb([[170, 175], [110, 150], [40, 80]], 22, '#f0d6c8'); limb([[95, 140], [40, 80]], 30, '#f4f4f2'); limb([[232, 175], [290, 200], [350, 140]], 22, '#f0d6c8'); limb([[300, 195], [350, 140]], 30, '#f4f4f2');
    E(32, 70, 26, 20, '#f4f4f2', -.6); E(356, 128, 24, 20, '#f4f4f2', .5);
    limb([[190, 340], [160, 420], [150, 500]], 30, '#f0d6c8'); limb([[215, 340], [225, 430], [220, 515]], 30, '#f0d6c8'); E(150, 515, 16, 32, '#a3202a', .25); E(220, 530, 16, 30, '#a3202a', -.1);
    P('#1f4a85', () => { x.moveTo(165, 165); x.lineTo(240, 165); x.lineTo(232, 275); x.lineTo(172, 275); x.closePath(); });
    P('#a9aaa9', () => { x.moveTo(170, 268); x.lineTo(236, 268); x.lineTo(290, 330); x.quadraticCurveTo(202, 352, 116, 330); x.closePath(); });
    E(202, 112, 46, 52, '#f5f3ee'); P('#8d939a', () => { x.moveTo(158, 112); x.quadraticCurveTo(202, 190, 246, 112); x.quadraticCurveTo(202, 150, 158, 112); }); E(202, 110, 12, 12, '#c0202a');
    for (const ex of [184, 220]){ E(ex, 92, 7, 5, '#ffffff'); E(ex, 92, 3.5, 3.5, '#3b77c6'); } E(202, 140, 14, 4, '#b22030');
    P('#8e2328', () => { x.moveTo(140, 60); x.quadraticCurveTo(202, 40, 266, 60); x.lineTo(250, 50); x.lineTo(250, 10); x.quadraticCurveTo(202, -6, 156, 10); x.lineTo(156, 50); x.closePath(); }); }, false) }));
  cl.position.set(0, 10.4, .45); grp.add(cl);
  bx(-.9, .9, 4.95, 5.9, .1, 1.2, 0x8a6a45);   // (the crate)
  grp.updateMatrix(); for (const c of grp.children) c.applyMatrix4(grp.matrix); grp.position.set(0, 0, 0); grp.rotation.set(0, 0, 0);   // (bake the turn in: mergeStatic reads the pieces' own matrices)
  g.add(grp); mergeStatic(grp); }

export function buildVHM(g, P3){ const grp = new THREE.Group(), M = {}, mat = (hex, r = .85, m = 0) => M[hex + ':' + r + ':' + m] || (M[hex + ':' + r + ':' + m] = std(hex, r, m));
  const A = [550.6, 2243.6], B = [599.0, 2252.8], L = Math.hypot(B[0] - A[0], B[1] - A[1]), ds = (B[0] - A[0])/L, dt = (B[1] - A[1])/L, os = dt, ot = -ds, ang = Math.atan2(dt, ds), G = landH(574, 2250) - .1;
  const at = (u, out) => { u = 46 - u; return [A[0] + ds*u + os*out, A[1] + dt*u + ot*out]; };   // (u runs right to left as you face the wall, so the drawing's left-to-right order holds)
  const bx = (u0, u1, y0, y1, out, th, hex) => { const me = new THREE.Mesh(new THREE.BoxGeometry(u1 - u0, y1 - y0, th), typeof hex === 'number' ? mat(hex) : hex); me.position.set(...P3(...at((u0 + u1)/2, out), G + (y0 + y1)/2)); me.rotation.y = -ang; grp.add(me); return me; };
  const card = (u, out, y, w, h, tex, face = 1) => { const p = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ roughness: .7, map: tex, transparent: true })); p.position.set(...P3(...at(u, out), G + y)); p.lookAt(new THREE.Vector3(...P3(...at(u, out + 10*face), G + y))); grp.add(p); return p; };
  const lion = (x, w, h, col) => { x.fillStyle = col; x.beginPath(); x.ellipse(w*.5, h*.62, w*.3, h*.14, 0, 0, TAU); x.fill(); x.beginPath(); x.arc(w*.24, h*.42, h*.11, 0, TAU); x.fill();
    x.beginPath(); x.moveTo(w*.4, h*.55); x.lineTo(w*.55, h*.08); x.lineTo(w*.66, h*.3); x.lineTo(w*.78, h*.12); x.lineTo(w*.72, h*.55); x.fill(); for (const lx of [.28, .38, .62, .74]) x.fillRect(w*lx, h*.66, w*.06, h*.3); x.fillRect(w*.78, h*.52, w*.16, h*.04); };
  // the clerestory along the roof, set back from the wall
  bx(1, L - 1, 5.2, 6.7, -2.2, .3, 0x5d6062); bx(2, L - 2, 5.5, 6.4, -2.03, .06, 0xa9bcc2); for (let u = 2; u <= L - 2; u += 1.2) bx(u - .04, u + .04, 5.5, 6.4, -1.99, .05, 0x5d6062); bx(.8, L - .8, 6.7, 6.85, -3.2, 2.4, 0x4f5254);
  // the sign and the lion
  card(22.4, .06, 3.45, 7.6, .8, canvasTex(1024, 108, (x, w, h) => { x.clearRect(0, 0, w, h); x.fillStyle = '#16181a'; x.textAlign = 'center'; x.font = 'bold 66px Georgia, serif'; x.fillText('VENICE HERITAGE MUSEUM', w/2, 80); }, false));
  card(16.9, .06, 3.4, 1.45, 1.45, canvasTex(200, 200, (x, w, h) => { x.clearRect(0, 0, w, h); lion(x, w, h, '#16181a'); }, false));
  // two multi-pane windows, the door, a window at the right
  const pane = new THREE.MeshStandardMaterial({ roughness: .3, map: canvasTex(160, 128, (x, w, h) => { x.fillStyle = '#f2f2ee'; x.fillRect(0, 0, w, h); x.fillStyle = '#3a3f42'; for (let i = 0; i < 5; i++) for (let j = 0; j < 4; j++) x.fillRect(8 + i*29.4, 8 + j*28.5, 26, 25); }, false) });
  for (const u of [15.2, 22.9]){ bx(u - 1.75, u + 1.75, .5, 3.0, .04, .1, 0xf2f2ee); bx(u - 1.55, u + 1.55, .65, 2.85, .1, .04, pane); }
  bx(27.0, 28.6, 0, 2.75, .04, .1, 0xf2f2ee); bx(27.2, 28.4, 0, 2.65, .1, .04, 0x121314);
  card(26.4, .07, 2.2, .3, .4, canvasTex(48, 64, (x, w, h) => { x.clearRect(0, 0, w, h); x.fillStyle = '#16181a'; x.font = 'bold 54px Arial'; x.textAlign = 'center'; x.fillText('5', w/2, 54); }, false));
  bx(30.6, 33.4, .5, 3.0, .04, .1, 0xf2f2ee); bx(30.8, 33.2, .65, 2.85, .1, .04, pane);
  // the hanging VHM sign on its bracket
  { const u = 29.4; bx(u - .03, u + .03, 3.0, 4.6, .05, .06, 0x1a1a1a); const arm = new THREE.Mesh(new THREE.BoxGeometry(.05, .05, .7), mat(0x1a1a1a)); arm.position.set(...P3(...at(u, .4), G + 4.55)); arm.rotation.y = -ang; grp.add(arm);
    const tx = canvasTex(96, 160, (x, w, h) => { x.fillStyle = '#16181a'; x.fillRect(0, 0, w, h); lion(x, w, h*.7, '#f2f2ee'); x.fillStyle = '#f2f2ee'; x.font = 'bold 30px Georgia, serif'; x.textAlign = 'center'; x.fillText('VHM', w/2, h - 20); }, false);
    for (const k of [1, -1]){ const p = new THREE.Mesh(new THREE.PlaneGeometry(.55, .95), new THREE.MeshStandardMaterial({ roughness: .6, map: tx })); p.position.set(...P3(...at(u + k*.02, .5), G + 3.95)); p.lookAt(new THREE.Vector3(...P3(...at(u + k*10, .5), G + 3.95))); grp.add(p); } }
  // the steel railing along the lane
  for (let u = 6; u <= 36; u += 2.5) bx(u - .04, u + .04, 0, 1.05, 4.2, .08, 0x77756f); for (const y of [.55, 1.0]) bx(6, 36, y, y + .06, 4.2, .06, 0x77756f);
  g.add(grp); mergeStatic(grp); }

export function buildChagall(g, P3){ const grp = new THREE.Group(), G = landH(250, 2194) - .1, H = 4.3;
  const wall = (A, B, out, tex, y0, h) => { const L = Math.hypot(B[0] - A[0], B[1] - A[1]), ds = (B[0] - A[0])/L, dt = (B[1] - A[1])/L, ns = out*dt, nt = -out*ds, m = [(A[0] + B[0])/2 + ns*.06, (A[1] + B[1])/2 + nt*.06];
    const p = new THREE.Mesh(new THREE.PlaneGeometry(L, h), new THREE.MeshStandardMaterial({ roughness: .85, map: tex })); p.position.set(...P3(m[0], m[1], G + y0 + h/2)); p.lookAt(new THREE.Vector3(...P3(m[0] + ns*10, m[1] + nt*10, G + y0 + h/2))); grp.add(p); };
  const sky = (x, w, h) => { const gr = x.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#1d2f7a'); gr.addColorStop(1, '#2b56a8'); x.fillStyle = gr; x.fillRect(0, 0, w, h); };
  const star = (x, cx, cy, r) => { x.fillStyle = '#f4d23c'; x.beginPath(); for (let i = 0; i < 10; i++){ const a = i*Math.PI/5 - Math.PI/2, rr = i % 2 ? r*.45 : r; x.lineTo(cx + Math.cos(a)*rr, cy + Math.sin(a)*rr); } x.fill(); };
  const person = (x, cx, base, hgt, coat, face = '#e9c29a') => { x.fillStyle = coat; x.fillRect(cx - hgt*.13, base - hgt*.78, hgt*.26, hgt*.62); x.fillRect(cx - hgt*.1, base - hgt*.16, hgt*.07, hgt*.16); x.fillRect(cx + hgt*.03, base - hgt*.16, hgt*.07, hgt*.16); x.fillStyle = face; x.beginPath(); x.arc(cx, base - hgt*.87, hgt*.09, 0, TAU); x.fill(); };
  // the long wall on Ozone Ave (canvas left = the Speedway end)
  wall([268.6, 2190.2], [234.4, 2186.6], -1, canvasTex(2048, 256, (x, w, h) => { sky(x, w, h); const R = mulberry(1996), sand = h*.62;
    for (let i = 0; i < 26; i++) star(x, R()*w, 10 + R()*h*.3, 4 + R()*4); x.fillStyle = '#f2e27a'; x.beginPath(); x.arc(w*.57, h*.22, 13, 0, TAU); x.fill();
    for (const [a, b, top] of [[.44, .5, .38], [.51, .58, .32], [.62, .69, .4], [.95, 1, .3]]){ x.fillStyle = '#a8433a'; x.fillRect(w*a, h*top, w*(b - a), sand - h*top); x.fillStyle = '#3c4b6e'; for (let yy = h*top + 8; yy < sand - 8; yy += 14) for (let xx = w*a + 5; xx < w*b - 6; xx += 12) x.fillRect(xx, yy, 6, 8); }
    x.fillStyle = '#e8c84a'; x.fillRect(0, sand, w, h - sand); x.fillStyle = '#d9b43c'; for (let i = 0; i < 60; i++) x.fillRect(R()*w, sand + R()*(h - sand), 6, 2);
    x.fillStyle = '#f06a1e'; x.fillRect(0, h*.25, w*.09, h*.75); x.fillStyle = '#ffb02e'; for (let i = 0; i < 9; i++){ x.beginPath(); const fx = 8 + i*20; x.moveTo(fx, h); x.quadraticCurveTo(fx + 14, h*.6, fx + 6, h*.3); x.quadraticCurveTo(fx + 22, h*.6, fx + 20, h); x.fill(); }   // (the flames)
    x.fillStyle = '#1e9a9a'; x.fillRect(w*.11, h*.4, w*.018, h*.6);   // (a door)
    x.strokeStyle = '#e8b04a'; x.lineWidth = 4; for (let k = -3; k <= 3; k++){ x.beginPath(); x.moveTo(w*.2 + k*9, h*.42); x.lineTo(w*.2 + k*9, h*.2 - Math.abs(k)*2); x.stroke(); } x.fillStyle = '#d3523c'; x.beginPath(); x.arc(w*.2, h*.47, 12, 0, TAU); x.fill();   // (the menorah)
    person(x, w*.31, sand + 40, 120, '#f2f0e6', '#c9a27a'); x.fillStyle = '#2b3a6a'; for (let k = 0; k < 4; k++) x.fillRect(w*.31 - 15, sand - 35 + k*14, 30, 4);   // (the rabbi in his prayer shawl)
    x.fillStyle = '#b8473a'; x.fillRect(w*.4, sand + 18, 46, 34); x.fillStyle = '#d8d0b8'; x.beginPath(); x.moveTo(w*.4 - 4, sand + 18); x.lineTo(w*.4 + 23, sand); x.lineTo(w*.4 + 50, sand + 18); x.fill(); person(x, w*.4 + 23, sand + 6, 150, '#3f7a3a');
    x.fillStyle = '#c0753c'; x.fillRect(w*.4 + 34, sand - 120, 22, 10);   // (the fiddler on his house, and his fiddle)
    x.fillStyle = '#c4422e'; x.beginPath(); x.ellipse(w*.75, h*.33, 72, 22, -.1, 0, TAU); x.fill(); x.beginPath(); x.moveTo(w*.75 + 66, h*.32); x.lineTo(w*.75 + 110, h*.2); x.lineTo(w*.75 + 104, h*.45); x.fill(); x.fillStyle = '#9fd3d0'; for (let k = 0; k < 6; k++){ x.beginPath(); x.moveTo(w*.75 - 30 + k*14, h*.27); x.lineTo(w*.75 - 20 + k*16, h*.04); x.lineTo(w*.75 - 8 + k*14, h*.27); x.fill(); } x.fillStyle = '#f4f2ea'; x.beginPath(); x.arc(w*.75 - 56, h*.31, 5, 0, TAU); x.fill();   // (the winged fish)
    x.fillStyle = '#1f8f7a'; x.beginPath(); x.moveTo(w*.79 - 70, h*.6); x.lineTo(w*.79, h*.44); x.lineTo(w*.79 + 70, h*.6); x.fill(); x.fillRect(w*.79 - 5, h*.6, 10, h*.4);   // (the green beach shade)
    x.fillStyle = '#3f7a3a'; x.beginPath(); x.ellipse(w*.88, h*.82, 70, 40, 0, 0, TAU); x.fill(); x.fillStyle = '#f4f2ea'; x.font = 'bold 22px Arial'; x.fillText('201', w*.005, h*.18); }), 0, H);
  // the beach wall (canvas left = the Ozone Ave end)
  wall([234.4, 2186.6], [234.8, 2197.4], -1, canvasTex(1024, 320, (x, w, h) => { sky(x, w, h); x.fillStyle = '#e8c84a'; x.fillRect(0, h*.78, w, h*.22);
    x.fillStyle = '#6b4a2a'; x.fillRect(w*.12, h*.3, 12, h*.5); x.fillStyle = '#2f8a3a'; for (let k = 0; k < 8; k++){ x.beginPath(); x.ellipse(w*.12 + 6 + Math.cos(k*.8)*40, h*.3 + Math.sin(k*.8)*16, 44, 10, k*.8, 0, TAU); x.fill(); }   // (the painted palm)
    x.fillStyle = '#e7c98f'; x.fillRect(w*.42, h*.33, w*.16, h*.2); x.fillRect(w*.68, h*.33, w*.18, h*.2); x.fillStyle = '#6a4a2a'; for (let k = 0; k < 5; k++){ x.fillRect(w*.44, h*.37 + k*9, w*.12, 3); x.fillRect(w*.7, h*.37 + k*9, w*.14, 3); }
    x.fillStyle = '#f2d04a'; x.font = 'bold 34px Georgia, serif'; x.textAlign = 'center'; x.fillText('CHAGALL RETURNS TO VENICE BEACH', w/2, h*.2);
    x.fillStyle = '#2f6fb3'; x.fillRect(w*.3, h*.48, w*.08, h*.52); x.fillStyle = '#7a5a9a'; person(x, w*.62, h*.95, 120, '#8a4a2a'); }), 0, H);
  // the center's name above, the ramp and its red rails up to the beach door
  { const p = new THREE.Mesh(new THREE.PlaneGeometry(6.4, 1.05), new THREE.MeshStandardMaterial({ roughness: .8, transparent: true, map: canvasTex(768, 126, (x, w, h) => { x.clearRect(0, 0, w, h); x.fillStyle = '#1f74c4'; x.font = 'bold 84px Arial'; x.fillText('JFS', 6, 92); x.font = '30px Georgia, serif'; x.fillText('Israel Levin Senior Center', 190, 46); x.fillText('of Jewish Family Service', 190, 92); }, false) }));
    p.position.set(...P3(234.4 - .08, 2192, G + 5.2)); p.lookAt(new THREE.Vector3(...P3(220, 2192, G + 5.2))); grp.add(p); }
  { const ramp = new THREE.Mesh(new THREE.BoxGeometry(1.6, .12, 5.5), std(0xb9b6ae, .9)); ramp.rotation.x = .1; ramp.position.set(...P3(233.3, 2193.2, G + .28)); grp.add(ramp); const red = std(0xc8282c, .5);
    for (const s of [232.5, 234.1]){ const r = new THREE.Mesh(new THREE.BoxGeometry(.06, .06, 5.5), red); r.rotation.x = .1; r.position.set(...P3(s, 2193.2, G + 1.2)); grp.add(r); for (const t of [2190.8, 2193.2, 2195.6]){ const q = new THREE.Mesh(new THREE.BoxGeometry(.05, 1, .05), red); q.position.set(...P3(s, t, G + .5 + (2195.6 - t)*.1)); grp.add(q); } } }
  g.add(grp); mergeStatic(grp); }

export function buildEdgemar(g, P3){ const grp = new THREE.Group(), M = {}, mat = (hex, r = .8, m = 0) => M[hex + ':' + r + ':' + m] || (M[hex + ':' + r + ':' + m] = std(hex, r, m));
  const F = 497.4, G = landH(F, 1260) - .1;
  const bx = (a, b, c, d, y0, y1, hex, m) => { const me = new THREE.Mesh(new THREE.BoxGeometry(Math.abs(b - a), y1 - y0, Math.abs(d - c)), m || mat(hex)); me.position.set(...P3((a + b)/2, (c + d)/2, G + (y0 + y1)/2)); grp.add(me); return me; };
  const GR = 0x8e9396, GL = 0x2b3640, TE = 0x7fc9c0, ST = 0x9aa0a3, WH = 0xeeece6;
  const seg = (A, B, u0, u1, y0, y1, hex, out = .06, th = .08) => { const ds = B[0] - A[0], dt = B[1] - A[1], L = Math.hypot(ds, dt), ns = -dt/L, nt = ds/L, m0 = [A[0] + ds*u0 + ns*out, A[1] + dt*u0 + nt*out], m1 = [A[0] + ds*u1 + ns*out, A[1] + dt*u1 + nt*out];
    const P = new THREE.Vector3(...P3(m0[0], m0[1], G)), Q = new THREE.Vector3(...P3(m1[0], m1[1], G)), me = new THREE.Mesh(new THREE.BoxGeometry(P.distanceTo(Q), y1 - y0, th), mat(hex)); me.position.copy(P).lerp(Q, .5); me.position.y = G + (y0 + y1)/2; me.rotation.y = -Math.atan2(Q.z - P.z, Q.x - P.x); grp.add(me); };
  const curve = [[497.8, 1254.8], [500.2, 1258.4], [503.4, 1262], [507.6, 1265.4], [512.8, 1267.8], [517.8, 1268.8]];   // (the curved front, from OpenStreetMap)
  for (let i = 0; i < curve.length - 1; i++){ const A = curve[i], B = curve[i + 1]; seg(A, B, .1, .9, .4, 3.5, GL, .07); for (const u of [0, .5]) seg(A, B, u, u + .03, .3, 8.6, 0x767b7e, .09); }
  for (let t = 1232.4; t < 1245; t += .9) bx(F - .06, F, t, t + .05, .3, 8.6, 0x767b7e); bx(F - .1, F, 1235, 1243, .4, 3.4, GL);
  bx(503, 511, 1233.5, 1244.5, 8.9, 12.8, WH); bx(502.9, 503, 1235, 1238.5, 10, 12.2, TE); bx(502.9, 503, 1240, 1243.5, 10, 12.2, TE);   // (the white block above with teal glass)
  bx(507, 514, 1253, 1261, 8.9, 11.4, GR); bx(506.95, 507, 1254.5, 1256.5, 9.6, 10.8, GL); bx(506.95, 507, 1258, 1260, 9.6, 10.8, GL);
  { const c = [507.2, 513.8, 1253.2, 1260.8], y0 = 11.4, y1 = 16.4, r = .12; for (const s of [c[0], c[1]]) for (const t of [c[2], c[3]]) bx(s - r, s + r, t - r, t + r, y0, y1, ST);
    for (const y of [y1 - r, y0 + 1.2]){ bx(c[0], c[1], c[2] - r, c[2] + r, y - r, y + r, ST); bx(c[0], c[1], c[3] - r, c[3] + r, y - r, y + r, ST); bx(c[0] - r, c[0] + r, c[2], c[3], y - r, y + r, ST); bx(c[1] - r, c[1] + r, c[2], c[3], y - r, y + r, ST); } }   // (the open cube frame)
  { const ge = new THREE.ConeGeometry(1, 1, 4, 1); ge.rotateY(Math.PI/4); const cap = new THREE.Mesh(ge, mat(0x7f8487)); cap.scale.set(9, 6, 9.6); const [x, y, z] = P3(504.6, 1282.4, G + 14.8 + 3); cap.position.set(x, y, z); grp.add(cap); }   // (the tower's pointed cap)
  { const s = F - 1.2, t = 1246.4, h = 6.8, p = new THREE.Mesh(new THREE.BoxGeometry(.7, h, 1.1), mat(0x7d8285)); p.position.set(...P3(s, t, G + h/2)); p.rotateOnWorldAxis(new THREE.Vector3(...P3(s, t + 1, 0)).sub(new THREE.Vector3(...P3(s, t, 0))).normalize(), .16); grp.add(p);
    for (const k of [-1, 1]){ const sg = new THREE.Mesh(new THREE.PlaneGeometry(4.6, .62), new THREE.MeshBasicMaterial({ map: labelTex('EDGEMAR', '#7d8285', '#1d1f22', 1024, 138, 110) })); sg.position.copy(p.position); sg.quaternion.copy(p.quaternion); sg.rotateZ(Math.PI/2); sg.rotateY(k > 0 ? 0 : Math.PI); sg.translateZ(k > 0 ? .36 : .36); grp.add(sg); } addSolid(s, t, .7); }
  g.add(grp); mergeStatic(grp); }

/* Colorado Court (502 Colorado Ave at 5th St; Pugh + Scarpa, 2002; 44 affordable flats that make their own power), from the Commons category
   "Colorado Court Housing" (six photos): five storeys of grey stucco, tall stacks of dark-blue solar panels hung off the 5th St side like
   shutters, a tan split-face block tower and base, scattered punched windows on the Colorado side, open walkways with white rails and steel
   screens, palms along the street. OSM's 2002 box is skipped (CAMOB). (Guesses: which face carries which panels, the exact heights, the back,
   the roof panels; the real plan is an L round a parking court, built here as one block) */
export function buildColoradoCourt(g, P3){ const grp = new THREE.Group(), M = {}, mat = (hex, r = .8, m = 0) => M[hex + ':' + r + ':' + m] || (M[hex + ':' + r + ':' + m] = std(hex, r, m));
  const S0 = 908.4, S1 = 936.2, T0 = 19.0, T1 = 56.6, G = landH(910, 21) - .05, H = 18.4, GY = 0xc4c3bc, TAN = 0xc9a66b, WT = 0xeeeeea;
  const bx = (a, b, c, d, y0, y1, hex, m) => { const me = new THREE.Mesh(new THREE.BoxGeometry(Math.abs(b - a), y1 - y0, Math.abs(d - c)), m || mat(hex)); me.position.set(...P3((a + b)/2, (c + d)/2, G + (y0 + y1)/2)); grp.add(me); return me; };
  const plane = (m, w, h, s, t, y, ns, nt) => { const me = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m); me.position.set(...P3(s, t, G + y)); me.lookAt(new THREE.Vector3(...P3(s + ns*10, t + nt*10, G + y))); grp.add(me); return me; };
  const pv = canvasTex(128, 128, (x, w, h) => { x.fillStyle = '#c9ccd0'; x.fillRect(0, 0, w, h); for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++){ const gr = x.createLinearGradient(0, j*64, 64, j*64 + 64); gr.addColorStop(0, '#2d3f86'); gr.addColorStop(1, '#1e2a5e');
    x.fillStyle = gr; x.fillRect(i*64 + 3, j*64 + 3, 58, 58); x.strokeStyle = 'rgba(160,175,220,.35)'; x.lineWidth = 1; for (let k = 1; k < 4; k++){ x.beginPath(); x.moveTo(i*64 + 3 + k*14.5, j*64 + 3); x.lineTo(i*64 + 3 + k*14.5, j*64 + 61); x.stroke(); } } });
  const pvm = (w, h) => { const t = pv.clone(); t.needsUpdate = true; t.repeat.set(Math.max(1, Math.round(w/1.6)), Math.max(1, Math.round(h/1.6))); return new THREE.MeshStandardMaterial({ map: t, roughness: .35, metalness: .3, side: THREE.DoubleSide }); };
  const block = canvasTex(64, 64, (x, w, h) => { x.fillStyle = '#c9a66b'; x.fillRect(0, 0, w, h); const r = mulberry(7); for (let i = 0; i < 260; i++){ x.fillStyle = r() < .5 ? 'rgba(120,90,45,.25)' : 'rgba(240,220,170,.3)'; x.fillRect(r()*w, r()*h, 2, 2); }
    x.fillStyle = 'rgba(110,85,50,.45)'; for (let y = 0; y < h; y += 16){ x.fillRect(0, y, w, 1.5); x.fillRect(((y/16) % 2)*32, y, 1.5, 16); x.fillRect(((y/16) % 2)*32 + 31, y, 1.5, 16); } });
  const blk = (w, h) => { const t = block.clone(); t.needsUpdate = true; t.repeat.set(Math.max(1, Math.round(w/1.6)), Math.max(1, Math.round(h/1.6))); return new THREE.MeshStandardMaterial({ map: t, roughness: .95 }); };
  const punch = canvasTex(256, 256, (x, w, h) => { x.fillStyle = '#c4c3bc'; x.fillRect(0, 0, w, h); const r = mulberry(31);
    for (let row = 0; row < 5; row++) for (let i = 0; i < 4; i++){ if (r() < .25) continue; const ww = 18 + r()*16, hh = 16 + r()*14, px = 10 + i*60 + r()*20, py = 8 + row*50 + r()*14; x.fillStyle = '#2b3338'; x.fillRect(px, py, ww, hh);
      x.fillStyle = '#d8d8d2'; x.fillRect(px - 2, py - 3, ww + 4, 3); if (r() < .5){ x.fillStyle = '#8c8f90'; x.fillRect(px + ww, py - 2, 5, hh + 4); } } });
  const glass = mat(0x34434b, .25, .3), rail = mat(WT, .6), steel = mat(0x9da3a6, .5, .5);
  // the body; a slot of open walkways cut in on the 5th St side between the two panel stacks
  bx(S0 + 3, S1, T0, T1, -1, H, GY); bx(S0, S0 + 3, T0, T0 + 12, -1, H, GY); bx(S0, S0 + 3, T0 + 21, T1, -1, H, GY);
  bx(S0, S0 + 3, T0 + 12, T0 + 21, -1, .3, 0xb9b8b2);
  for (let y = 3.7; y < H - 1; y += 3.6){ bx(S0, S0 + 3, T0 + 12, T0 + 21, y - .3, y, 0xd6d5cf); bx(S0 - .06, S0 + .06, T0 + 12, T0 + 21, y + .95, y + 1.08, 0, rail); for (let t = T0 + 12.2; t < T0 + 21; t += .9) bx(S0 - .03, S0 + .03, t - .03, t + .03, y, y + 1, 0, rail); }
  bx(S0 - .1, S0 + 3, T0 + 12, T0 + 21, H - .3, H, 0xd6d5cf);
  // the solar panels hung off the 5th St side, standing a little proud of the wall like shutters
  for (const [c, d] of [[T0 + 1.5, T0 + 11], [T0 + 22, T0 + 34]]){ const h = H - 3.6; plane(pvm(d - c, h), d - c, h, S0 - .55, (c + d)/2, 3.6 + h/2, -1, 0);
    for (const t of [c, d]) bx(S0 - .6, S0, t - .05, t + .05, 3.6, H, 0, steel); }
  // the tan block base along 5th St with the glass lobby, and the tan block tower at the Colorado corner
  { bx(S0 - .2, S0, T0, T0 + 12.5, -.5, 3.6, 0, blk(12.5, 3.6)); bx(S0 - .2, S0, T0 + 20.5, T1, -.5, 3.6, 0, blk(T1 - T0 - 20.5, 3.6)); plane(glass, 8, 2.6, S0 - .05, T0 + 16.5, 1.4, -1, 0); bx(S0 - 3.5, S0 - .05, T0 + 12.5, T0 + 20.5, 2.8, 3.0, 0xdad9d3); }
  { const a = S1 - 8, b = S1 + .2, c = T0 - .2, d = T0 + 7; bx(a, b, c, d, -1, H + .8, 0, blk(8, H)); plane(blk(8.2, H + 1), b - a, H + 1, (a + b)/2, c - .02, (H + .8)/2 - .1, 0, -1);
    for (let y = 2.4; y < H - 1; y += 3.6) plane(glass, 1.1, 1.3, a + 2.6, c - .04, y, 0, -1); }
  // the Colorado side: grey stucco with scattered windows, the open stack of balconies at the 5th St end
  { const a = S0 + 4, b = S1 - 8, tx = punch.clone(); tx.needsUpdate = true; tx.repeat.set(1, 1); plane(new THREE.MeshStandardMaterial({ map: tx, roughness: .9 }), b - a, H - 3.6, (a + b)/2, T0 - .03, 3.6 + (H - 3.6)/2, 0, -1);
    plane(glass, b - a - 2, 2.4, (a + b)/2, T0 - .04, 1.4, 0, -1); }
  for (let y = 3.6; y < H - 1; y += 3.6){ bx(S0 - .3, S0 + 4, T0 - 1.6, T0, y - .25, y, 0xd6d5cf); bx(S0 - .3, S0 + 4, T0 - 1.65, T0 - 1.55, y, y + 1.05, 0, rail); }
  for (const s of [S0 - .2, S0 + 3.9]) bx(s - .08, s + .08, T0 - 1.6, T0 - 1.45, 0, H, 0, steel);
  // the back: open walkways with white rails and steel sun screens over a parking court
  for (let y = 3.6; y < H - 1; y += 3.6){ bx(S0 + 3, S1 - 3, T1, T1 + 1.8, y - .25, y, 0xd6d5cf); bx(S0 + 3, S1 - 3, T1 + 1.75, T1 + 1.85, y, y + 1.05, 0, rail); }
  for (let s = S0 + 3; s <= S1 - 3 + .01; s += 5.4) bx(s - .1, s + .1, T1 + 1.7, T1 + 1.9, 0, H - .4, 0, steel);
  for (const s of [S0 + 8, S0 + 19]) plane(new THREE.MeshStandardMaterial({ color: 0xb7bdc0, roughness: .4, metalness: .5, transparent: true, opacity: .55, side: THREE.DoubleSide }), 4.2, H - 4.5, s, T1 + 2.4, 3.6 + (H - 4.5)/2, 0, 1);
  // the roof: parapet, tilted panels
  bx(S0, S1, T0, T0 + .3, H, H + 1, GY); bx(S0, S1, T1 - .3, T1, H, H + 1, GY); bx(S0, S0 + .3, T0, T1, H, H + 1, GY); bx(S1 - .3, S1, T0, T1, H, H + 1, GY);
  for (let t = T0 + 3; t < T1 - 3; t += 3.4){ const me = new THREE.Mesh(new THREE.PlaneGeometry(14, 1.8), pvm(14, 1.8)); me.position.set(...P3(S0 + 14, t, G + H + .7)); me.lookAt(new THREE.Vector3(...P3(S0 + 14, t + 10, G + H + .7 + 12))); grp.add(me); }
  // palms along 5th St and Colorado
  for (const [s, t, h] of [[S0 - 3, T0 + 6, 13], [S0 - 3, T0 + 27, 15], [S0 - 3, T1 - 4, 12], [S0 + 10, T0 - 3.2, 14]]){ const p = palm(h); p.position.set(...P3(s, t, landH(s, t))); grp.add(p); }
  g.add(grp); mergeStatic(grp); }

/* Barnum Hall (Santa Monica High School's theatre, 1938, a WPA Streamline Moderne building on the Pico Blvd side of the campus), from the
   Commons photo "Barnum Hall.jpg" and OSM's footprint: cream walls, the front block with a wide window wall of small panes in blue frames,
   BARNUM HALL in red letters under a gold relief medallion, a flat canopy on thin posts over four pairs of wood doors with round windows
   and a little ticket booth, cream pylons either side, a rounded drum with louvers on top, the tall stage house behind. OSM's box is
   skipped (CAMOB). (Guesses: that the front faces north into the campus (the notch in OSM's outline), the heights, the sides and back;
   the medallion's design is a stand-in) */
export function buildBarnum(g, P3){ const grp = new THREE.Group(), M = {}, mat = (hex, r = .8, m = 0) => M[hex + ':' + r + ':' + m] || (M[hex + ':' + r + ':' + m] = std(hex, r, m));
  const G = landH(963, 466) - .05, CR = 0xf0e4c2, F = 469.8, A = 946, B = 980, sc = (A + B)/2;
  const bx = (a, b, c, d, y0, y1, hex, m) => { const me = new THREE.Mesh(new THREE.BoxGeometry(Math.abs(b - a), y1 - y0, Math.abs(d - c)), m || mat(hex)); me.position.set(...P3((a + b)/2, (c + d)/2, G + (y0 + y1)/2)); grp.add(me); return me; };
  const plane = (m, w, h, s, t, y, ns, nt) => { const me = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m); me.position.set(...P3(s, t, G + y)); me.lookAt(new THREE.Vector3(...P3(s + ns*10, t + nt*10, G + y))); grp.add(me); return me; };
  // the hall, the stage house, the front block and its pylons
  bx(912.2, 1003, F + 4, 508, -1, 12.5, CR); bx(972, 999, 478, 505, 12, 22, CR); bx(A, B, F, F + 6, -1, 14.5, 0xf3e9cb);
  for (const [a, b] of [[A - 4, A], [B, B + 4]]) bx(a, b, F + .6, F + 6, -1, 11.5, 0xecdfba);
  // the window wall
  { const grid = canvasTex(128, 64, (x, w, h) => { x.fillStyle = '#3a4a5a'; x.fillRect(0, 0, w, h); x.fillStyle = '#6f8796'; for (let i = 0; i < 8; i++) for (let j = 0; j < 4; j++) x.fillRect(i*16 + 2, j*16 + 2, 12, 12); x.fillStyle = '#3d5a8a'; x.fillRect(0, 0, 3, h); x.fillRect(0, 0, w, 2); }); grid.repeat.set(6, 2);
    plane(new THREE.MeshStandardMaterial({ map: grid, roughness: .3, metalness: .2 }), B - A - 4, 5.4, sc, F - .03, 6.9, 0, -1); bx(A + 1.8, B - 1.8, F - .3, F, 4.05, 4.25, 0xe8dcbb); }
  // the name and the medallion
  plane(new THREE.MeshBasicMaterial({ map: labelTex('B A R N U M   H A L L', null, '#9a3b2a', 1024, 96, 64), transparent: true }), 9, .85, sc, F - .04, 10.2, 0, -1);
  { const med = canvasTex(128, 128, (x, w, h) => { x.clearRect(0, 0, w, h); x.fillStyle = '#c9a24a'; x.beginPath(); for (let k = 0; k < 8; k++){ const a = k*Math.PI/4 + Math.PI/8; x.lineTo(64 + 58*Math.cos(a), 64 + 58*Math.sin(a)); } x.closePath(); x.fill();
      x.strokeStyle = '#8c6a24'; x.lineWidth = 4; x.strokeRect(36, 30, 22, 60); x.beginPath(); x.arc(80, 70, 20, 0, Math.PI*2); x.stroke(); x.beginPath(); x.moveTo(30, 100); x.quadraticCurveTo(64, 80, 100, 100); x.stroke(); }, true, true);
    plane(new THREE.MeshStandardMaterial({ map: med, transparent: true, alphaTest: .5, roughness: .5, metalness: .4 }), 2.4, 2.4, sc, F - .05, 12.2, 0, -1); }
  // the canopy on thin posts, the doors with round windows, the ticket booth
  bx(A - 1.5, B + 1.5, F - 4.6, F, 3.5, 3.8, 0xf3e9cb); for (let s = A - 1; s <= B + 1.01; s += (B - A + 2)/5) bx(s - .07, s + .07, F - 4.4, F - 4.26, 0, 3.5, 0x9a5a3a);
  bx(A + 1, B - 1, F - .04, F, 0, 3.4, 0x22303c);
  const wood = mat(0xc9a273, .7), port = mat(0x24303a, .3);
  for (const s of [A + 4, A + 9.5, B - 9.5, B - 4]){ bx(s - 2.1, s + 2.1, F - .12, F - .04, 0, 2.6, 0, wood); for (const d of [-1, 1]){ const c = new THREE.Mesh(new THREE.CircleGeometry(.36, 16), port); c.position.set(...P3(s + d*1, F - .13, G + 1.75)); c.lookAt(new THREE.Vector3(...P3(s + d*1, F - 10, G + 1.75))); grp.add(c); } }
  { const tb = new THREE.Mesh(new THREE.CylinderGeometry(.95, .95, 2.3, 8), mat(0xe9dcb8)); tb.position.set(...P3(sc, F - 1.2, G + 1.15)); grp.add(tb); const band = new THREE.Mesh(new THREE.CylinderGeometry(.98, .98, .35, 8), mat(0x6f8fb0)); band.position.set(...P3(sc, F - 1.2, G + .5)); grp.add(band); }
  // the rounded drum with louvers on top of the front block
  { const dr = new THREE.Mesh(new THREE.CylinderGeometry(6.5, 6.5, 3.2, 28, 1, false, Math.PI/2, Math.PI), mat(0xf3e9cb)); dr.position.set(...P3(sc, F + 6, G + 16.1)); grp.add(dr);
    for (const k of [-1, 1]) for (let j = 0; j < 4; j++) bx(sc + k*4.2 - .9, sc + k*4.2 + .9, F + 1.2, F + 1.3, 15 + j*.5, 15.2 + j*.5, 0x4a4a48); }
  g.add(grp); mergeStatic(grp); }

/* The Huntley (1111 2nd St, between Wilshire and California; 1965, 18 storeys, the Penthouse restaurant on top), from the Commons photos
   "Santa Monica, Ocean Avenue 02/03 - Wilshire intersection" and "Santa Monica Beach 24 - Cliffs": a cream slab, its long sides cut into
   bays by cream pilasters with grey window panels between, a darker glass top floor under a cornice, a tall cream shaft on the west end
   rising above the roof with a cap and a crest, narrow solid strips with small windows beside it. OSM's 55 m box is skipped (CAMOB).
   (Guesses: the shaft sits mid-way along the west end, the bay count, the lobby, the back; the outside glass lift isn't built) */
export function buildHuntley(g, P3){ const grp = new THREE.Group(), M = {}, mat = (hex, r = .8, m = 0) => M[hex + ':' + r + ':' + m] || (M[hex + ':' + r + ':' + m] = std(hex, r, m));
  const S0 = 544.8, S1 = 589.4, T0 = -993.6, T1 = -970.6, G = landH(560, -968) - .05, H = 51, CR = 0xe6dcc6, FL = 2.75, Tm = (T0 + T1)/2;
  const bx = (a, b, c, d, y0, y1, hex, m) => { const me = new THREE.Mesh(new THREE.BoxGeometry(Math.abs(b - a), y1 - y0, Math.abs(d - c)), m || mat(hex)); me.position.set(...P3((a + b)/2, (c + d)/2, G + (y0 + y1)/2)); grp.add(me); return me; };
  const plane = (m, w, h, s, t, y, ns, nt) => { const me = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m); me.position.set(...P3(s, t, G + y)); me.lookAt(new THREE.Vector3(...P3(s + ns*10, t + nt*10, G + y))); grp.add(me); return me; };
  const panel = canvasTex(128, 128, (x, w, h) => { x.fillStyle = '#a7aaa8'; x.fillRect(0, 0, w, h); x.fillStyle = '#2c363c'; x.fillRect(10, 26, 108, 62); x.fillStyle = '#4a5860'; x.fillRect(12, 28, 50, 58); x.fillStyle = '#bfc1bd'; x.fillRect(62, 26, 4, 62); x.fillRect(8, 88, 112, 5); });
  const small = canvasTex(64, 64, (x, w, h) => { x.fillStyle = '#e6dcc6'; x.fillRect(0, 0, w, h); x.fillStyle = '#39434a'; x.fillRect(22, 18, 20, 26); x.fillStyle = '#f2ead8'; x.fillRect(20, 44, 24, 4); });
  const tex = (src, w, h, mw, mh, rough = .85) => { const t = src.clone(); t.needsUpdate = true; t.repeat.set(Math.max(1, Math.round(w/mw)), Math.max(1, Math.round(h/mh))); return new THREE.MeshStandardMaterial({ map: t, roughness: rough }); };
  const glass = mat(0x27323a, .2, .4), dark = mat(0x3a4248, .4, .3);
  // the slab
  bx(S0 + 2, S1, T0, T1, -1, H, CR);
  const y0 = 2 * FL + .9, yT = H - FL - 1;
  // the long sides (Wilshire-ward south, California-ward north) and the east end: grey panels between cream pilasters
  for (const [t, n] of [[T1, 1], [T0, -1]]){ const a = S0 + 7, b = S1 - 1.5, L = b - a; plane(tex(panel, L, yT - y0, 3.3, FL), L, yT - y0, (a + b)/2, t + n*.03, (y0 + yT)/2, 0, n);
    plane(tex(small, 5, yT - y0, 2.5, FL), 5, yT - y0, S0 + 4.5, t + n*.03, (y0 + yT)/2, 0, n);
    for (let k = 0; k <= 4; k++){ const s = a + k*L/4; bx(s - .45, s + .45, t - (n < 0 ? .45 : 0), t + (n > 0 ? .45 : 0), y0 - .5, yT + .2, CR); } }
  { const L = T1 - T0 - 3; plane(tex(panel, L, yT - y0, 3.3, FL), L, yT - y0, S1 + .04, Tm, (y0 + yT)/2, 1, 0); for (const t of [T0 + 1.5, Tm, T1 - 1.5]) bx(S1, S1 + .45, t - .45, t + .45, y0 - .5, yT + .2, CR); }
  // the dark glass top floor (the Penthouse) under a cornice, and the rooftop plant
  bx(S0 + 2.1, S1 + .1, T0 - .1, T1 + .1, yT + .3, H - .9, 0, glass);
  bx(S0 + 1.6, S1 + .6, T0 - .6, T1 + .6, H - .9, H + .2, 0xf0e8d6); bx(S0 + 2, S1, T0, T1, H + .2, H + .9, 0xd8cfba);
  bx(S0 + 16, S0 + 30, Tm - 5, Tm + 4, H + .9, H + 3.4, 0xcfc8b6);
  // the west end: narrow strips with small windows either side of the tall shaft
  for (const [c, d] of [[T0, Tm - 3.2], [Tm + 3.2, T1]]) plane(tex(small, d - c, yT - y0, 2.6, FL), d - c, yT - y0, S0 + 1.97, (c + d)/2, (y0 + yT)/2, -1, 0);
  bx(S0 - .6, S0 + 2.2, Tm - 3.2, Tm + 3.2, -1, H + 4.6, CR); bx(S0 - .72, S0 - .58, Tm - .6, Tm + .6, y0, H - 1, 0, dark);
  bx(S0 - 1.1, S0 + 2.6, Tm - 3.7, Tm + 3.7, H + 4.6, H + 5.5, 0xf0e8d6); bx(S0 - .4, S0 + 2, Tm - 3, Tm + 3, H + 5.5, H + 6.2, CR);
  { const crest = canvasTex(128, 128, (x, w, h) => { x.clearRect(0, 0, w, h); x.fillStyle = '#c8b48a'; x.beginPath(); x.moveTo(24, 14); x.lineTo(104, 14); x.lineTo(104, 70); x.quadraticCurveTo(104, 110, 64, 120); x.quadraticCurveTo(24, 110, 24, 70); x.closePath(); x.fill();
      x.strokeStyle = '#8c774e'; x.lineWidth = 5; x.stroke(); x.fillStyle = '#8c774e'; x.font = 'bold 54px serif'; x.textAlign = 'center'; x.fillText('H', 64, 84); }, true, true);
    const cm = new THREE.MeshStandardMaterial({ map: crest, transparent: true, alphaTest: .5, roughness: .7 }); plane(cm, 3.6, 3.6, S0 - .64, Tm, H + 2.4, -1, 0); plane(cm, 3.6, 3.6, (S0 + 1.1), Tm - 3.24, H + 2.4, 0, -1); plane(cm, 3.6, 3.6, (S0 + 1.1), Tm + 3.24, H + 2.4, 0, 1); }
  // the two-storey base: lobby glass behind cream piers either side of the shaft, a canopy out over the 2nd St sidewalk
  for (const [c, d] of [[T0 + 1, Tm - 3.4], [Tm + 3.4, T1 - 1]]){ bx(S0 + 1.94, S0 + 1.98, c, d, .2, 2 * FL + .4, 0, glass); for (const t of [c, (c + d)/2, d]) bx(S0 + 1.5, S0 + 2, t - .3, t + .3, 0, 2 * FL + .9, CR); }
  bx(S0 - 5, S0 - .6, Tm - 6, Tm + 6, 3.1, 3.4, 0xf2ecdf); for (const t of [Tm - 5.6, Tm + 5.6]) bx(S0 - 4.8, S0 - 4.6, t - .1, t + .1, 0, 3.1, 0, dark);
  plane(tex(small, T1 - T0, 2 * FL, 3, FL), T1 - T0, 2 * FL, S1 + .03, Tm, FL + .3, 1, 0);
  for (const [t, n] of [[T1, 1], [T0, -1]]) plane(tex(small, S1 - S0 - 4, 2 * FL, 3, FL), S1 - S0 - 4, 2 * FL, (S0 + S1)/2 + 1, t + n*.03, FL + .3, 0, n);
  g.add(grp); mergeStatic(grp); }

/* The Sovereign (205 Washington Ave at 2nd St; Kurt Meyer-Radon, 1928; National Register), from the Commons photo "Sovereign Hotel, Santa Monica
   edit1.jpg" and Wikipedia: five storeys of white Spanish Colonial Revival stucco round a court, the tall corner tower with a red tile hip roof
   and the red "The Sovereign" sign on top, gabled wings with tile edges, a stack of arched loggias on the Washington side, iron balconies,
   green awnings up top, a low white wall with a cypress hedge along the street. OSM's 1928 box is skipped (CAMOB). (Guesses: which face is which,
   the court, the back; the 1930s dining-room wing and the street-level sign aren't built) */
export function buildSovereign(g, P3){ const grp = new THREE.Group(), M = {}, mat = (hex, r = .8, m = 0) => M[hex + ':' + r + ':' + m] || (M[hex + ':' + r + ':' + m] = std(hex, r, m));
  const S0 = 546.6, S1 = 591.4, T0 = -1313.2, T1 = -1267.0, G = landH(560, -1275) - .05, WH = 0xf6f4ee, TILE = 0xb8553a, EH = 17.4;
  const bx = (a, b, c, d, y0, y1, hex, m) => { const me = new THREE.Mesh(new THREE.BoxGeometry(Math.abs(b - a), y1 - y0, Math.abs(d - c)), m || mat(hex)); me.position.set(...P3((a + b)/2, (c + d)/2, G + (y0 + y1)/2)); grp.add(me); return me; };
  const winImg = canvasTex(128, 128, (x, w, h) => { x.fillStyle = '#f6f4ee'; x.fillRect(0, 0, w, h); x.fillStyle = '#3a444b'; x.fillRect(34, 30, 26, 52); x.fillRect(74, 30, 26, 52); x.fillStyle = '#e4e0d6'; x.fillRect(30, 84, 34, 5); x.fillRect(70, 84, 34, 5); });
  const face = (sA, sB, tA, tB, y0, y1, ns, nt) => { const w = Math.hypot(sB - sA, tB - tA), t = winImg.clone(); t.needsUpdate = true; t.repeat.set(Math.max(1, Math.round(w/3.4)), Math.round((y1 - y0)/3.3));
    const me = new THREE.Mesh(new THREE.PlaneGeometry(w, y1 - y0), new THREE.MeshStandardMaterial({ map: t, roughness: .9 })), sc = (sA + sB)/2 + ns*.03, tc = (tA + tB)/2 + nt*.03;
    me.position.set(...P3(sc, tc, G + (y0 + y1)/2)); me.lookAt(new THREE.Vector3(...P3(sc + ns*10, tc + nt*10, G + (y0 + y1)/2))); grp.add(me); };
  const hip = (a, b, c, d, y, h) => { const ge = new THREE.ConeGeometry(Math.SQRT1_2, h, 4, 1); ge.rotateY(Math.PI/4); ge.scale(Math.abs(b - a) + .9, 1, Math.abs(d - c) + .9); const me = new THREE.Mesh(ge, mat(TILE, .7)); me.position.set(...P3((a + b)/2, (c + d)/2, G + y + h/2)); grp.add(me); };
  const gable = (a, b, c, d, y, h) => { const w = Math.abs(b - a) + .8, L = Math.abs(d - c) + .8, sh = new THREE.Shape(); sh.moveTo(-w/2, 0); sh.lineTo(w/2, 0); sh.lineTo(0, h); sh.closePath();
    const ge = new THREE.ExtrudeGeometry(sh, { depth: L, bevelEnabled: false }); ge.translate(0, 0, -L/2); const me = new THREE.Mesh(ge, mat(TILE, .7)); me.position.set(...P3((a + b)/2, (c + d)/2, G + y)); grp.add(me);
    const sh2 = new THREE.Shape(); sh2.moveTo(-w/2 + .5, 0); sh2.lineTo(w/2 - .5, 0); sh2.lineTo(0, h - .35); sh2.closePath(); const ge2 = new THREE.ExtrudeGeometry(sh2, { depth: L - .7, bevelEnabled: false }); ge2.translate(0, 0, -(L - .7)/2);
    const m2 = new THREE.Mesh(ge2, mat(WH)); m2.position.set(...P3((a + b)/2, (c + d)/2, G + y - .02)); grp.add(m2); };
  // the U: the Washington block, the 2nd St wing, the east wing; the court opens to the back
  const WB = T1 - 14, A = S0 + 13, B = S1 - 13.4;
  bx(S0, S1, WB, T1, -1, EH, WH); bx(S0, A, T0, WB, -1, EH, WH); bx(B, S1, T0, WB, -1, EH, WH);
  face(S0, S1, T1, T1, 1, EH - .4, 0, 1); face(S0, S0, T0, T1, 1, EH - .4, -1, 0); face(S1, S1, T0, T1, 1, EH - .4, 1, 0); face(S0, A, T0, T0, 1, EH - .4, 0, -1); face(B, S1, T0, T0, 1, EH - .4, 0, -1);
  gable(S0, A, T0, WB + 2, EH, 3.4); gable(B, S1, T0, T1, EH, 3.4); hip(A, B, WB, T1, EH, 2.4);
  // the corner tower with its hip roof and the roof sign
  { const a = S0 - .3, b = S0 + 11, c = T1 - 11, d = T1 + .3; bx(a, b, c, d, -1, EH + 4.2, WH); face(a, b, d, d, EH, EH + 4, 0, 1); face(a, a, c, d, EH, EH + 4, -1, 0); hip(a, b, c, d, EH + 4.2, 3.2);
    const sm = (a + b)/2, tm = (c + d)/2; for (const k of [-1.2, 1.2]) bx(sm + k - .06, sm + k + .06, tm - .06, tm + .06, EH + 6.2, EH + 8.6, 0x333333);
    const sg = new THREE.Mesh(new THREE.BoxGeometry(3.8, 1.5, .15), mat(0x9e1f24)); sg.position.set(...P3(sm, tm, G + EH + 8.5)); grp.add(sg);
    for (const k of [1, -1]){ const pl = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 1.1), new THREE.MeshBasicMaterial({ map: labelTex('The Sovereign', null, '#f6efd8', 512, 160, 74), transparent: true }));
      const [x, , z] = P3(sm, tm, 0); pl.position.set(x, G + EH + 8.5, z); pl.rotation.y = k > 0 ? 0 : Math.PI; pl.translateZ(.09); grp.add(pl); } }
  // the stacked arched loggias on the Washington side, iron balconies, green awnings
  const dark = mat(0x4a4f52);
  for (let y = 4.6; y < EH - 3; y += 3.3) for (const s of [A + 8.5, A + 11.5]){ bx(s - 1.1, s + 1.1, T1 + .01, T1 + .06, y, y + 1.9, 0, dark); const ar = new THREE.Mesh(new THREE.CircleGeometry(1.1, 14, 0, Math.PI), dark); ar.position.set(...P3(s, T1 + .065, G + y + 1.9)); ar.lookAt(new THREE.Vector3(...P3(s, T1 + 10, G + y + 1.9))); grp.add(ar); }
  const iron = mat(0x2a2a2a, .6, .4);
  for (const [s0, s1, y] of [[S0 + 1, S0 + 9, 10.3], [A + 2, A + 5, 7.0], [A + 14, A + 17, 7.0], [B + 3, B + 6, 10.3]]){ bx(s0, s1, T1, T1 + 1.1, y, y + .12, WH); bx(s0, s1, T1 + 1.05, T1 + 1.12, y + .12, y + 1.05, 0, iron); }
  for (const [s0, s1] of [[S0 + 2, S0 + 8], [B + 1, B + 5]]){ const aw = new THREE.Mesh(new THREE.BoxGeometry(s1 - s0, .1, 1.4), mat(0x2f6b4f)); aw.position.set(...P3((s0 + s1)/2, T1 + .6, G + EH - .6)); aw.rotation.x = .35; grp.add(aw); }
  // the low wall and the cypress hedge along Washington and 2nd
  const cy = mat(0x2f4f2c);
  bx(S0 - 3, S1, T1 + 2.6, T1 + 2.9, 0, 1.1, WH); bx(S0 - 3.3, S0 - 3, T0, T1 + 2.9, 0, 1.1, WH);
  for (let s = S0; s < S1; s += 2.4){ const c = new THREE.Mesh(new THREE.ConeGeometry(.55, 3.6, 8), cy); c.position.set(...P3(s, T1 + 1.8, G + 1.8)); grp.add(c); }
  g.add(grp); mergeStatic(grp); }
/* The Art Deco commercial building at 301-309 Wilshire Blvd (NE corner of 3rd St, 1930; Santa Monica Landmark), from the Commons photos
   "301-309 Wilshire Boulevard, Santa Monica 01" and details 01-03 (March 2025): a long band of cast cream relief panels (lattice and sunburst
   patterns) between sage-green pilasters, a green zigzag coping along the top, a clerestory of small windows under the panels, a sign band and
   storefronts below, a taller green pylon at the corner and another where the two parts meet, a blank wall up 3rd St. The two OSM boxes
   (1936/1937) are skipped (CAMOB). (Guesses: the heights, the bay count, the back; the corner's door) */
export function buildWil301(g, P3){ const grp = new THREE.Group(), M = {}, mat = (hex, r = .8, m = 0) => M[hex + ':' + r + ':' + m] || (M[hex + ':' + r + ':' + m] = std(hex, r, m));
  const SA = 664.2, SB = 711.4, TN = -877.6, TW = -845.8, G = landH(SA + 2, TW - 2) - .05, CR = 0xeadfc8, GN = 0x7f988c, H = 7.3;
  const bx = (a, b, c, d, y0, y1, hex, m) => { const me = new THREE.Mesh(new THREE.BoxGeometry(Math.abs(b - a), y1 - y0, Math.abs(d - c)), m || mat(hex)); me.position.set(...P3((a + b)/2, (c + d)/2, G + (y0 + y1)/2)); grp.add(me); return me; };
  const plane = (m, w, h, s, t, y, ns, nt) => { const me = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m); me.position.set(...P3(s, t, G + y)); me.lookAt(new THREE.Vector3(...P3(s + ns*10, t + nt*10, G + y))); grp.add(me); return me; };
  const relief = canvasTex(128, 128, (x, w, h) => { x.fillStyle = '#ece2cc'; x.fillRect(0, 0, w, h); x.strokeStyle = '#bfb196'; x.lineWidth = 3;
    for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++){ const cx = 16 + i*32, cy = 14 + j*24; x.beginPath(); x.moveTo(cx, cy - 8); x.lineTo(cx + 7, cy); x.lineTo(cx, cy + 8); x.lineTo(cx - 7, cy); x.closePath(); x.stroke(); }
    for (let r = 10; r < 40; r += 8){ x.beginPath(); x.arc(w/2, h, r + 20, Math.PI, 0); x.stroke(); } x.fillStyle = 'rgba(120,105,80,.18)'; x.fillRect(0, 0, 4, h); x.fillRect(w - 4, 0, 4, h); });
  const zig = canvasTex(64, 32, (x, w, h) => { x.clearRect(0, 0, w, h); x.fillStyle = '#7f988c'; x.beginPath(); x.moveTo(0, h); x.lineTo(0, 12); x.lineTo(w*.25, 2); x.lineTo(w*.5, 12); x.lineTo(w*.75, 2); x.lineTo(w, 12); x.lineTo(w, h); x.closePath(); x.fill(); }, true, true);
  const glass = mat(0x2c3a42, .25, .3);
  // the body
  bx(SA, 680.6, TN, TW, -1, H, CR); bx(680.2, SB, -874.4, TW, -1, H, CR);
  // a facade run: storefronts (or blank), sign band, clerestory, relief panels between pilasters, zigzag coping
  const run = (a, b, fixed, along, n, shopFrom, shopTo) => { const L = Math.abs(b - a), k = Math.max(1, Math.round(L/2.6)), bw = L/k, sg = Math.sign(b - a);
    const at = (u, off) => along === 's' ? [a + sg*u, fixed + n*off] : [fixed + n*off, a + sg*u], ns = along === 's' ? 0 : n, nt = along === 's' ? n : 0;
    const rm = new THREE.MeshStandardMaterial({ map: relief.clone(), roughness: .9 }); rm.map.needsUpdate = true; rm.map.repeat.set(k, 1);
    const zm = new THREE.MeshStandardMaterial({ map: zig.clone(), transparent: true, alphaTest: .5, roughness: .7, side: THREE.DoubleSide }); zm.map.needsUpdate = true; zm.map.repeat.set(k*2, 1);
    { const [s, t] = at(L/2, .06); plane(rm, L, 2.6, s, t, 5.95, ns, nt); const [s2, t2] = at(L/2, .12); plane(zm, L, .45, s2, t2, H + .2, ns, nt); }
    { const [s, t] = at(L/2, .04); plane(glass, L - .2, .85, s, t, 4.15, ns, nt); }
    for (let i = 0; i <= k; i++){ const [s, t] = at(i*bw, .18); const w = .42; along === 's' ? bx(s - w/2, s + w/2, t - .18, t + .18, 3.4, H + .3, GN) : bx(s - .18, s + .18, t - w/2, t + w/2, 3.4, H + .3, GN); }
    const uA = shopFrom ?? 0, uB = shopTo ?? L; if (uB > uA){ const [s, t] = at((uA + uB)/2, .05); plane(glass, uB - uA - .3, 2.4, s, t, 1.55, ns, nt);
      for (let u = uA; u <= uB + .01; u += 3){ const [s1, t1] = at(Math.min(u, uB), .1); along === 's' ? bx(s1 - .06, s1 + .06, t1 - .08, t1 + .08, .3, 2.8, 0x3a3a38) : bx(s1 - .08, s1 + .08, t1 - .06, t1 + .06, .3, 2.8, 0x3a3a38); } } };
  run(SA, SB, TW, 's', 1, 1.5, SB - SA - .5);
  run(TW, TN, SA, 't', -1, 0, 11);
  // the tall green pylons: at the corner and where the two parts meet
  bx(SA - .5, SA + .8, TW - .8, TW + .5, 0, 9.6, GN); bx(SA - .65, SA + .95, TW - .95, TW + .65, 9.6, 9.9, GN); bx(SA - .35, SA + .65, TW - .65, TW + .35, 9.9, 10.5, GN);
  bx(680.0, 681.0, TW - .2, TW + .45, 0, 9.0, GN); bx(679.85, 681.15, TW - .3, TW + .55, 9.0, 9.25, GN);
  // the signs
  const sign = (txt, w, s, t, y, ns, nt) => plane(new THREE.MeshBasicMaterial({ map: labelTex(txt, null, '#2b2b2b', 640, 80, 52), transparent: true, depthWrite: false }), w, .45, s, t, y, ns, nt);
  sign('INTERIOR DEFINE', 4.2, 670.5, TW + .08, 3.15, 0, 1); sign('INTERIOR DEFINE', 4.2, SA - .08, -862, 3.15, -1, 0); sign('PAPER SOURCE', 3.6, 692, TW + .08, 3.15, 0, 1);
  g.add(grp); mergeStatic(grp); }
/* The Charmont Apartments (330 California Ave at 4th St; Max Maltzman, 1928-29; National Register), from the Commons photo "Charmont Apartments,
   Santa Monica.JPG" and Wikipedia: "Med-Deco", cream stucco, red clay tile hip roofs, chevron panels under the windows, a U round a front court
   open to California Ave behind a low crenellated wall with an iron gate, a round turret with a tile cap at the court's inner corner, fire escapes
   on the side wings, the garage door by the corner. The OSM box (1929) is skipped (CAMOB). (Guesses: the U's proportions, the back, the
   turret's exact shape, the tile fountain in the court isn't built) */
export function buildCharmont(g, P3){ const grp = new THREE.Group(), M = {}, mat = (hex, r = .8, m = 0) => M[hex + ':' + r + ':' + m] || (M[hex + ':' + r + ':' + m] = std(hex, r, m));
  const S0 = 736.0, S1 = 764.6, T0 = -1030.2, T1 = -984.4, WA = 744.5, WB = 756.1, CT = T0 + 13, G = landH(750, -1010) - .05, EH = 18.4, CR = 0xefe6cf, TILE = 0xb8553a;
  const bx = (a, b, c, d, y0, y1, hex, m) => { const me = new THREE.Mesh(new THREE.BoxGeometry(Math.abs(b - a), y1 - y0, Math.abs(d - c)), m || mat(hex)); me.position.set(...P3((a + b)/2, (c + d)/2, G + (y0 + y1)/2)); grp.add(me); return me; };
  const facadeImg = canvasTex(128, 128, (x, w, h) => { x.fillStyle = '#efe6cf'; x.fillRect(0, 0, w, h); x.fillStyle = '#f7f2e4'; x.fillRect(30, 18, 38, 70); x.fillRect(74, 18, 24, 70);
    x.fillStyle = '#39434a'; x.fillRect(34, 22, 30, 62); x.fillRect(78, 22, 16, 62); x.fillStyle = '#efe6cf'; x.fillRect(34, 52, 30, 3);
    x.strokeStyle = '#b9ad94'; x.lineWidth = 3; for (let k = 0; k < 2; k++){ x.beginPath(); x.moveTo(36, 104 + k*8); x.lineTo(64, 96 + k*8); x.lineTo(92, 104 + k*8); x.stroke(); } });
  const face = (sA, sB, tA, tB, y0, y1, ns, nt) => { const w = Math.hypot(sB - sA, tB - tA), t = facadeImg.clone(); t.needsUpdate = true; t.repeat.set(Math.max(1, Math.round(w/3.2)), Math.round((y1 - y0)/3));
    const me = new THREE.Mesh(new THREE.PlaneGeometry(w, y1 - y0), new THREE.MeshStandardMaterial({ map: t, roughness: .85 })), sc = (sA + sB)/2 + ns*.03, tc = (tA + tB)/2 + nt*.03;
    me.position.set(...P3(sc, tc, G + (y0 + y1)/2)); me.lookAt(new THREE.Vector3(...P3(sc + ns*10, tc + nt*10, G + (y0 + y1)/2))); grp.add(me); };
  const hip = (a, b, c, d, y, h) => { const ge = new THREE.ConeGeometry(Math.SQRT1_2, h, 4, 1); ge.rotateY(Math.PI/4); ge.scale(Math.abs(b - a) + .9, 1, Math.abs(d - c) + .9);
    const me = new THREE.Mesh(ge, mat(TILE, .7)); me.position.set(...P3((a + b)/2, (c + d)/2, G + y + h/2)); grp.add(me); };
  // the U: two wings to the street, the middle set back behind the court
  bx(S0, WA, T0, T1, -1, EH, CR); bx(WB, S1, T0, T1, -1, EH, CR); bx(WA, WB, CT, T1, -1, EH, CR);
  face(S0, WA, T0, T0, 1.2, EH - .6, 0, -1); face(WB, S1, T0, T0, 1.2, EH - .6, 0, -1); face(WA, WB, CT, CT, 1.2, EH - .6, 0, -1);
  face(WA, WA, T0, CT, 1.2, EH - .6, 1, 0); face(WB, WB, T0, CT, 1.2, EH - .6, -1, 0);
  face(S1, S1, T0, T1, 1.2, EH - .6, 1, 0); face(S0, S0, T0, T1, 1.2, EH - .6, -1, 0);
  for (const [a, b] of [[S0, WA], [WB, S1]]) bx(a - .25, b + .25, T0 - .25, T1 + .25, EH - .6, EH - .3, 0xe2d6b8);
  bx(WA, WB, CT - .25, T1, EH - .6, EH - .3, 0xe2d6b8);
  hip(S0, WA, T0, T1, EH - .3, 3.6); hip(WB, S1, T0, T1, EH - .3, 3.6); hip(WA, WB, CT, T1, EH - .3, 3.0);
  bx(S0 - .1, S1 + .1, T0 - .1, T1 + .1, -1, 1.0, 0xd9ccb0);   // (the base course)
  // the round turret at the court's inner corner, with its tile cap
  { const ts = WA + 1.2, tt = T0 + 1.6; const tw = new THREE.Mesh(new THREE.CylinderGeometry(2.1, 2.1, EH + 1.5, 8), mat(CR)); tw.position.set(...P3(ts, tt, G + (EH + 1.5)/2 - .5)); grp.add(tw);
    const cap = new THREE.Mesh(new THREE.ConeGeometry(2.6, 2.2, 8), mat(TILE, .7)); cap.position.set(...P3(ts, tt, G + EH + 1.0 + 1.1)); grp.add(cap);
    for (let y = 4; y < EH; y += 3) for (const a of [-.6, .6]){ const wv = new THREE.Mesh(new THREE.BoxGeometry(.7, 1.6, .7), mat(0x39434a)); wv.position.set(...P3(ts + Math.sin(a)*1.85, tt - Math.cos(a)*1.85, G + y + .9)); grp.add(wv); } }
  // fire escapes on the side faces
  const fe = mat(0x2a2a2a, .6, .4);
  for (const [sf, dir] of [[S1, 1], [S0, -1]]) for (const tc of [T0 + 12, T1 - 12]) for (let y = 4; y < EH - 1; y += 3){
    bx(sf + dir*.05, sf + dir*1.05, tc - 1.6, tc + 1.6, y, y + .08, 0, fe); bx(sf + dir*1.0, sf + dir*1.06, tc - 1.6, tc + 1.6, y + .9, y + 1.0, 0, fe);
    for (const k of [-1.6, 0, 1.6]) bx(sf + dir*1.0, sf + dir*1.06, tc + k - .03, tc + k + .03, y, y + 1.0, 0, fe); }
  // the garage door near the corner, the crenellated court wall with its iron gate, shrubs
  bx(S1 + .02, S1 + .08, T0 + 2, T0 + 5.5, 0, 2.6, 0x2b2b2b);
  { const wt = T0 - .2; bx(WA, WB, wt - .2, wt + .2, -1, 2.0, CR); for (let s = WA + .4; s < WB - .3; s += 1.1) bx(s, s + .6, wt - .2, wt + .2, 2.0, 2.45, CR);
    bx(WB - 3.6, WB - 2.0, wt - .23, wt + .23, 0, 2.4, 0x222222); bx(WB - 3.7, WB - 1.9, wt - .25, wt + .25, 2.4, 2.9, 0x222222);
    for (let s = WA + .8; s < WB - 4; s += 1.3){ const sh = new THREE.Mesh(new THREE.SphereGeometry(.75, 8, 6), mat(0x3f6b34)); sh.position.set(...P3(s, wt - .9, G + .6)); grp.add(sh); } }
  g.add(grp); mergeStatic(grp); }
/* The Rapp Saloon (1438 2nd St; 1875, Spencer & Pugh, bricklayers; Santa Monica Landmark #1, the city's oldest brick building), from the
   Commons photo "Rapp Saloon.jpg" (July 2023): one storey of red brick, worn and whitewashed in patches, a flat parapet with a gray coping and a
   round-topped hump over the middle, faded painted letters under it, a dark wood band, three round-arched openings with brick hoods and
   white frames (two tall windows and French doors with a fanlight up two steps), a bronze plaque; the tan apartment block behind it and to
   the north with red window frames (Nékter Juice Bar's front on 2nd St comes from OpenStreetMap). Sizes scaled from the photo with a 9.5 m front.
   (Guesses: the depth, the sides and back, the tan block's shape and height, the old letters: they can't be read) */
export function buildRapp(g, P3){ const grp = new THREE.Group(), M = {}, mat = (hex, r = .8, m = 0) => M[hex + ':' + r + ':' + m] || (M[hex + ':' + r + ':' + m] = std(hex, r, m));
  const F = 519.6, T0 = -336, T1 = -326.5, G = landH(F + 2, -331) - .05, WH = 0xf2efe6;
  const bx = (a, b, c, d, y0, y1, hex, m) => { const me = new THREE.Mesh(new THREE.BoxGeometry(Math.abs(b - a), y1 - y0, Math.abs(d - c)), m || mat(hex)); me.position.set(...P3((a + b)/2, (c + d)/2, G + (y0 + y1)/2)); grp.add(me); return me; };
  const brick = (w, h, word) => { const t = canvasTex(256, 128, (x, cw, ch) => { const r = mulberry(1875); x.fillStyle = '#d8c6b4'; x.fillRect(0, 0, cw, ch);
      for (let y = 0, row = 0; y < ch; y += 8, row++) for (let xx = (row % 2)*8 - 8; xx < cw; xx += 16){ const k = r(); x.fillStyle = k < .15 ? '#c9a28c' : k < .5 ? '#a4563e' : k < .8 ? '#b56a4c' : '#8f4733'; x.fillRect(xx + 1, y + 1, 14, 6); }
      x.fillStyle = 'rgba(236,226,214,.35)'; for (let i = 0; i < 9; i++){ x.beginPath(); x.ellipse(r()*cw, r()*ch, 10 + r()*30, 6 + r()*16, 0, 0, Math.PI*2); x.fill(); } });
    t.repeat.set(w/2, h/1); return new THREE.MeshStandardMaterial({ map: t, roughness: .92 }); };
  // the brick box, the parapet with its coping and the round hump in the middle
  bx(F - 13, F, T0, T1, -1, 6.9, 0, brick(9.5, 7.9)); bx(F - 13.1, F + .12, T0 - .1, T1 + .1, 6.9, 7.05, 0x7d7a74);
  { const tc = -331.8, sh = new THREE.Shape(); sh.absarc(0, 0, 1.5, 0, Math.PI, false); sh.lineTo(1.5, 0);
    const hm = brick(3, 1.5); hm.map.repeat.set(.5, .5); const hump = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: .4, bevelEnabled: false, curveSegments: 20 }), hm); hump.position.set(...P3(F - .4, tc, G + 6.9)); hump.rotation.y = Math.PI/2; grp.add(hump);
    const cap = new THREE.Mesh(new THREE.TorusGeometry(1.5, .08, 6, 24, Math.PI), mat(0x7d7a74)); cap.position.set(...P3(F - .2, tc, G + 6.9)); cap.rotation.y = Math.PI/2; grp.add(cap); }
  // faded old letters (unreadable) and the dark wood band
  { const lt = canvasTex(512, 64, (x, w, h) => { x.clearRect(0, 0, w, h); x.fillStyle = 'rgba(240,232,220,.38)'; const r = mulberry(7); for (let i = 0; i < 13; i++){ const x0 = 14 + i*37; x.fillRect(x0, 10, 26, 6); x.fillRect(x0, 10, 6, 44); if (r() < .6) x.fillRect(x0, 30, 20, 5); if (r() < .5) x.fillRect(x0 + 20, 10, 6, 44); x.fillRect(x0, 48, 26, 6); } }, false, true);
    const pl = new THREE.Mesh(new THREE.PlaneGeometry(8.2, .85), new THREE.MeshBasicMaterial({ map: lt, transparent: true, depthWrite: false })); pl.position.set(...P3(F + .02, (T0 + T1)/2, G + 6.15)); pl.rotation.y = Math.PI/2; grp.add(pl); }
  bx(F, F + .1, T0 + .1, T1 - .1, 5.4, 5.62, 0x4b3427);
  // the three arched openings: white frames, glass, brick hoods
  const glass = mat(0x27313a, .2, .3);
  const arch = (tc, w, y0, y1) => { const r = w/2; bx(F - .02, F + .05, tc - r - .1, tc + r + .1, y0 - .1, y1, WH); bx(F + .03, F + .07, tc - r + .08, tc + r - .08, y0, y1, 0, glass);
    const top = new THREE.Mesh(new THREE.CircleGeometry(r + .1, 18, 0, Math.PI), mat(WH)); top.position.set(...P3(F + .04, tc, G + y1)); top.rotation.y = Math.PI/2; grp.add(top);
    const tg = new THREE.Mesh(new THREE.CircleGeometry(r - .08, 18, 0, Math.PI), glass); tg.position.set(...P3(F + .075, tc, G + y1)); tg.rotation.y = Math.PI/2; grp.add(tg);
    const hood = new THREE.Mesh(new THREE.TorusGeometry(r + .28, .13, 6, 20, Math.PI), mat(0xb98f78)); hood.position.set(...P3(F + .06, tc, G + y1)); hood.rotation.y = Math.PI/2; grp.add(hood);
    for (const k of [-1, 1]) bx(F, F + .14, tc + k*(r + .28) - .13, tc + k*(r + .28) + .13, y1 - .15, y1 + .05, 0xb98f78);
    for (let k = 1; k < 3; k++) bx(F + .07, F + .09, tc - r, tc + r, y0 + (y1 - y0)*k/3 - .03, y0 + (y1 - y0)*k/3 + .03, WH); bx(F + .07, F + .09, tc - .03, tc + .03, y0, y1, WH); };
  arch(-329.1, 1.2, 1.7, 4.0); arch(-334.4, 1.0, 1.85, 4.05);
  arch(-331.8, 1.7, .65, 3.8); bx(F + .05, F + .12, -332.65, -330.95, .65, 3.75, WH); for (const k of [-.45, .45]) bx(F + .12, F + .14, -331.8 + k - .3, -331.8 + k + .3, 1.0, 3.5, 0, glass);
  bx(F + .12, F + .14, -331.82, -331.78, .65, 3.75, 0x9e9a90); bx(F, F + .7, -333, -330.6, 0, .18, 0xbdb7ad); bx(F, F + .35, -333, -330.6, .18, .36, 0xbdb7ad);
  bx(F + .02, F + .05, -335.25, -334.85, 1.6, 1.9, 0x6e5a2e);   // (the landmark plaque)
  // the tan apartment block behind and to the north, red window frames, the glass canopy and the wood planter
  const tan = 0xd9c4a0, red = 0xa63a2c;
  bx(476, F - 13, -349, -326.4, -1, 14.3, tan); bx(F - 13, F - .25, -349, T0 - .05, -1, 14.3, tan); bx(475.8, F - 12.8, -349.2, -326.2, 14.3, 14.6, 0xc8b490); bx(F - 13, F - .05, -349.2, T0 - .05, 14.3, 14.6, 0xc8b490);
  const rwin = (s, t, y, alongS) => { bx(s - .06, s + .06, t - .65, t + .65, y, y + 1.6, red); bx(s, s + .1, t - .5, t + .5, y + .12, y + 1.48, 0, glass); bx(s + .1, s + .12, t - .04, t + .04, y + .12, y + 1.48, red); };
  for (let y = 7.6; y < 13.5; y += 3.1) for (const t of [-333.6, -330.2, -327.6]) rwin(F - 13, t, y);
  for (let y = 4.4; y < 13.5; y += 3.1) for (const t of [-347, -343.5, -340, -337.4]) if (y > 5) rwin(F - .25, t, y);
  bx(F - .3, F - .12, -348.6, -336.6, .15, 3.3, 0, glass); for (let t = -348.6; t < -336; t += 3) bx(F - .3, F - .06, t - .06, t + .06, 0, 3.4, 0x2a2a2a); bx(F - .3, F - .02, -348.7, -336.5, 3.3, 3.5, 0x2a2a2a);
  g.add(grp); mergeStatic(grp); }
/* Horatio West Court (140 Hollister Ave, Ocean Park; Irving Gill, 1919-21; National Register), from the Commons photos "Horatio West Court,
   Santa Monica" 1-4 and HABS CAL,19-SANMO,1-1 and -3: four flat-roofed two-storey white stucco cubes, two each side of a driveway down the middle,
   sage-green window frames (ribbon windows wrapping the upstairs corners, a bay window below), round-arched entry porches, low white garden
   walls with agaves along the sloping street and a green metal gate across the drive. OSM's four 1921 boxes are skipped (OPLIB list).
   (Guesses: which corners the windows wrap, the porch spots, the rear units' details; the two garage apartments at the back aren't built) */
export function buildHoratio(g, P3){ const grp = new THREE.Group(), M = {}, mat = (hex, r = .8, m = 0) => M[hex + ':' + r + ':' + m] || (M[hex + ':' + r + ':' + m] = std(hex, r, m));
  const WH = 0xf4f2ec, GR = 0x6f9a86, OC = 0xc98a3a, glass = mat(0x6c7f84, .3, .1), DRIVE = 347.6;
  const unit = (S0, S1, T0, T1, front) => { const G = landH((S0 + S1)/2, (T0 + T1)/2) - .05, dir = (S0 + S1)/2 < DRIVE ? 1 : -1, SD = dir > 0 ? S1 : S0, SO = dir > 0 ? S0 : S1;
    const bx = (a, b, c, d, y0, y1, hex, m) => { const me = new THREE.Mesh(new THREE.BoxGeometry(Math.abs(b - a), y1 - y0, Math.abs(d - c)), m || mat(hex)); me.position.set(...P3((a + b)/2, (c + d)/2, G + (y0 + y1)/2)); grp.add(me); return me; };
    bx(S0, S1, T0, T1, -1.5, 6.6, WH); bx(S0 - .08, S1 + .08, T0 - .08, T1 + .08, 6.6, 6.78, 0xe6e2d8);
    // upstairs ribbon windows: across the street side (or the back) and round the corner onto the driveway side
    const ft = front ? T0 : T1, fo = front ? -1 : 1, wA = dir > 0 ? S0 + 2 : SD, wB = dir > 0 ? SD : S1 - 2;
    bx(wA, wB, ft + fo*.04 - .04, ft + fo*.04 + .04, 4.1, 5.6, 0, glass); bx(wA - .1, wB + .1, ft + fo*.08 - .06, ft + fo*.08 + .06, 5.6, 5.75, GR); bx(wA - .1, wB + .1, ft + fo*.08 - .06, ft + fo*.08 + .06, 3.95, 4.1, GR);
    for (let s = wA; s <= wB + .01; s += (wB - wA)/4) bx(s - .06, s + .06, ft + fo*.08 - .06, ft + fo*.08 + .06, 4.1, 5.6, GR);
    const sa = front ? T0 : T1 - 4.5, sb = front ? T0 + 4.5 : T1;
    bx(SD + dir*.04 - .04, SD + dir*.04 + .04, sa, sb, 4.1, 5.6, 0, glass); bx(SD + dir*.08 - .06, SD + dir*.08 + .06, sa, sb, 5.6, 5.75, GR); bx(SD + dir*.08 - .06, SD + dir*.08 + .06, sa, sb, 3.95, 4.1, GR);
    for (let t = sa; t <= sb + .01; t += 1.5) bx(SD + dir*.08 - .06, SD + dir*.08 + .06, t - .06, t + .06, 4.1, 5.6, GR);
    // downstairs: a bay window on the street side, a smaller window on the far side
    if (front){ const bc = (S0 + S1)/2 - dir*1.2; bx(bc - 1.6, bc + 1.6, T0 - .7, T0, .8, 3.0, WH); bx(bc - 1.45, bc + 1.45, T0 - .74, T0 - .66, 1.0, 2.8, 0, glass);
      for (const k of [-1.45, -.5, .5, 1.45]) bx(bc + k - .06, bc + k + .06, T0 - .78, T0 - .7, 1.0, 2.8, GR); bx(bc - 1.75, bc + 1.75, T0 - .85, T0, 3.0, 3.18, GR); }
    else { const bc = (S0 + S1)/2; bx(bc - 1, bc + 1, T1, T1 + .06, 1.2, 2.7, 0, glass); bx(bc - 1.1, bc + 1.1, T1, T1 + .1, 2.7, 2.82, GR); }
    bx(SO - dir*.06 - .04, SO - dir*.06 + .04, (T0 + T1)/2 - .8, (T0 + T1)/2 + .8, 4.2, 5.4, 0, glass);
    // the round-arched entry porch on the driveway side: a white porch wall, the ochre arch, a door inside
    { const pt = front ? T0 + 6.2 : T0 + 3.5, ps = SD + dir*1.3; bx(SD, ps, pt - 1.4, pt + 1.4, 0, 3.6, WH); bx(SD - .02*dir, ps + .02*dir, pt - 1.5, pt + 1.5, 3.6, 3.75, 0xe6e2d8);
      const pl = (ps + dir*.03), ar = new THREE.Mesh(new THREE.CircleGeometry(.62, 16, 0, Math.PI), mat(OC)); ar.position.set(...P3(pl, pt, G + 2.3)); ar.rotation.y = dir > 0 ? Math.PI/2 : -Math.PI/2; grp.add(ar);
      bx(pl - .015, pl + .015, pt - .62, pt + .62, 0, 2.3, OC); }
    if (front) bx(S0 + .8, S0 + 1.7, T1 - 2.5, T1 - 1.5, 6.6, 7.9, WH); };
  unit(336.4, 346.0, 1133.0, 1146.2, true); unit(349.2, 359.6, 1134.6, 1148.2, true); unit(335.8, 345.6, 1148.2, 1164.8, false); unit(349.8, 359.0, 1150.0, 1166.4, false);
  // the low garden walls along Hollister with agaves, and the green gate across the drive
  const G0 = landH(DRIVE, 1131);
  const wall = (a, b, t, h = 1.0) => { const gA = landH(a, t), gB = landH(b, t), me = new THREE.Mesh(new THREE.BoxGeometry(b - a, h + Math.abs(gA - gB) + .5, .3), mat(WH)); me.position.set(...P3((a + b)/2, t, Math.max(gA, gB) + h/2 - .25 - Math.abs(gA - gB)/2)); grp.add(me); };
  wall(335.6, 346.2, 1131.2); wall(349.0, 360.0, 1131.2);
  for (let s = 346.3; s < 349; s += .22){ const me = new THREE.Mesh(new THREE.BoxGeometry(.04, 1.5, .04), mat(GR)); me.position.set(...P3(s, 1131.2, landH(s, 1131.2) + .75)); grp.add(me); }
  { const me = new THREE.Mesh(new THREE.BoxGeometry(2.8, .06, .06), mat(GR)); me.position.set(...P3(DRIVE, 1131.2, G0 + 1.45)); grp.add(me); }
  const ag = mat(0x7fa38f), r = mulberry(1919);
  for (const [a, b] of [[336.2, 345.8], [349.6, 359.4]]) for (let s = a + .6; s < b; s += 1.3){ const t = 1132.2 + r()*.5, h = landH(s, t);
    for (let k = 0; k < 5; k++){ const lf = new THREE.Mesh(new THREE.ConeGeometry(.09, .9, 4), ag); lf.position.set(...P3(s + Math.cos(k*1.3)*.15, t + Math.sin(k*1.3)*.15, h + .4)); lf.rotation.set(Math.sin(k*1.3)*.5, 0, Math.cos(k*1.3)*.5); grp.add(lf); } }
  g.add(grp); mergeStatic(grp); }
/* The California Heritage Museum (2612 Main St at Ocean Park Blvd; the Roy Jones House, 1894, moved here in 1977), from the two photos on
   Wikipedia's "California Heritage Museum" page: a two-storey clapboard house (grey-blue now; green in the older photo), a dark hip roof
   with a gabled dormer, a brick chimney, a round window upstairs, a deep porch with white posts and a balcony over it, a box bay, white
   trim, "CALIFORNIA HERITAGE MUSEUM" on the porch, the oval sign on a post by the lawn. OSM's box is skipped (OPLIB). (Guesses: the
   colour today, the back and the sides, the bay's side; the brick-pier wall along Main St isn't built) */
export function buildHeritage(g, P3){ const grp = new THREE.Group(), M = {}, mat = (hex, r = .8, m = 0) => M[hex + ':' + r + ':' + m] || (M[hex + ':' + r + ':' + m] = std(hex, r, m));
  const S0 = 461, S1 = 475.4, T0 = 1449.6, T1 = 1467, G = landH(468, 1458) - .05, WT = 0xf4f2ec, RF = 0x4b4340, H1 = 3.9, H = 7.6, Tm = (T0 + T1)/2;
  const bx = (a, b, c, d, y0, y1, hex, m) => { const me = new THREE.Mesh(new THREE.BoxGeometry(Math.abs(b - a), y1 - y0, Math.abs(d - c)), m || mat(hex)); me.position.set(...P3((a + b)/2, (c + d)/2, G + (y0 + y1)/2)); grp.add(me); return me; };
  const plane = (m, w, h, s, t, y, ns, nt) => { const me = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m); me.position.set(...P3(s, t, G + y)); me.lookAt(new THREE.Vector3(...P3(s + ns*10, t + nt*10, G + y))); grp.add(me); return me; };
  const clap = canvasTex(128, 128, (x, w, h) => { x.fillStyle = '#9fadb6'; x.fillRect(0, 0, w, h); for (let y = 0; y < h; y += 8){ x.fillStyle = 'rgba(60,75,85,.35)'; x.fillRect(0, y + 6, w, 2); x.fillStyle = 'rgba(255,255,255,.12)'; x.fillRect(0, y, w, 2); }
    x.fillStyle = '#f4f2ec'; x.fillRect(38, 18, 52, 92); x.fillStyle = '#2f383d'; x.fillRect(44, 24, 40, 38); x.fillRect(44, 66, 40, 38); x.fillStyle = '#f4f2ec'; x.fillRect(44, 62, 40, 4); x.fillRect(34, 108, 60, 6); });
  const wall = (w, h) => { const t = clap.clone(); t.needsUpdate = true; t.repeat.set(Math.max(1, Math.round(w/2.8)), Math.max(1, Math.round(h/3.6))); return new THREE.MeshStandardMaterial({ map: t, roughness: .9 }); };
  // the body, clapboard all round, a white frieze and corner boards, the stone-and-brick footing
  bx(S0, S1, T0, T1, -.5, H, 0x9fadb6);
  for (const [s, t, w, ns, nt] of [[S1, Tm, T1 - T0, 1, 0], [S0, Tm, T1 - T0, -1, 0], [(S0 + S1)/2, T0, S1 - S0, 0, -1], [(S0 + S1)/2, T1, S1 - S0, 0, 1]]) plane(wall(w, H - 1), w, H - 1, s + ns*.03, t + nt*.03, .8 + (H - 1)/2, ns, nt);
  bx(S0 - .1, S1 + .1, T0 - .1, T1 + .1, -.5, .8, 0x7a6f66); bx(S0 - .15, S1 + .15, T0 - .15, T1 + .15, H - .7, H, WT); bx(S0 - .12, S1 + .12, T0 - .12, T1 + .12, H1 - .1, H1 + .1, WT);
  for (const s of [S0, S1]) for (const t of [T0, T1]) bx(s - .16, s + .16, t - .16, t + .16, .8, H, WT);
  // the hip roof with deep eaves, the dormer on the Main St side, the chimney
  { const ge = new THREE.ConeGeometry(Math.SQRT1_2, 5.2, 4, 1); ge.rotateY(Math.PI/4); ge.scale(S1 - S0 + 1.6, 1, T1 - T0 + 1.6); const me = new THREE.Mesh(ge, mat(RF, .9)); me.position.set(...P3((S0 + S1)/2, Tm, G + H + 2.6)); grp.add(me); }
  { const sd = S1 - 2.6, w = 3, sh = new THREE.Shape(); sh.moveTo(-w/2 - .3, 0); sh.lineTo(w/2 + .3, 0); sh.lineTo(0, 1.6); sh.closePath(); bx(sd - 1.6, sd + 1.6, Tm - w/2, Tm + w/2, H + .4, H + 2.4, WT);
    plane(new THREE.MeshStandardMaterial({ color: 0x2f383d, roughness: .3 }), 2, 1.1, sd + 1.62, Tm, H + 1.4, 1, 0); bx(sd + 1.6, sd + 1.66, Tm - .05, Tm + .05, H + .8, H + 2, WT);
    const ge = new THREE.ExtrudeGeometry(sh, { depth: 3.6, bevelEnabled: false }); ge.translate(0, 0, -1.8); const me = new THREE.Mesh(ge, mat(RF, .9)); me.position.set(...P3(sd, Tm, G + H + 2.4)); me.rotation.y = Math.PI/2; grp.add(me); }
  bx(S0 + 3, S0 + 4.2, T0 + 1.2, T0 + 2.2, H - 1, H + 5.4, 0xa0533e); bx(S0 + 2.85, S0 + 4.35, T0 + 1.05, T0 + 2.35, H + 5.1, H + 5.5, 0x8c4634);
  // the round window upstairs and a box bay at the north end of the front
  { const ow = new THREE.Mesh(new THREE.RingGeometry(.42, .62, 20), mat(WT)); ow.position.set(...P3(S1 + .06, Tm + 2.4, G + H1 + 2)); ow.lookAt(new THREE.Vector3(...P3(S1 + 10, Tm + 2.4, G + H1 + 2))); grp.add(ow);
    const og = new THREE.Mesh(new THREE.CircleGeometry(.43, 20), mat(0x2f383d, .3)); og.position.set(...P3(S1 + .05, Tm + 2.4, G + H1 + 2)); og.lookAt(new THREE.Vector3(...P3(S1 + 10, Tm + 2.4, G + H1 + 2))); grp.add(og); }
  { const a = S1, b = S1 + 1.3, c = T0 + .6, d = T0 + 4.2; bx(a, b, c, d, .8, H - .7, 0x9fadb6); plane(wall(d - c, H - 1.5), d - c, H - 1.5, b + .03, (c + d)/2, .8 + (H - 1.5)/2, 1, 0); bx(a, b + .2, c - .2, d + .2, H - .7, H - .4, WT); bx(a, b + .1, c - .1, d + .1, H1 - .1, H1 + .1, WT); }
  // the porch: deck, steps, white posts, a roof with a railed balcony on top, the name on the porch beam
  { const a = S1, b = S1 + 2.8, c = T0 + 4.6, d = T1 - .2; bx(a, b, c, d, -.3, .8, 0x7a6f66); bx(a, b + .05, c, d, .75, .85, 0x8d8a86);
    for (let i = 0; i < 3; i++) bx(b, b + .4*(i + 1), Tm + 1.5, Tm + 4, 0, .8 - i*.26, 0x8f8a84);
    for (const t of [c + .2, (c + d)/2 - 1.6, (c + d)/2 + 2.4, d - .2]) bx(b - .35, b - .1, t - .12, t + .12, .8, H1, WT);
    bx(a, b + .1, c - .1, d + .1, H1 - .1, H1 + .25, WT); bx(b - .05, b + .12, c, d, H1 - .7, H1 - .1, WT);
    plane(new THREE.MeshBasicMaterial({ map: labelTex('CALIFORNIA HERITAGE MUSEUM', '#f4f2ec', '#2e2a26', 1024, 80, 54) }), 6.4, .5, b + .13, Tm + 2.75, H1 - .4, 1, 0);
    for (let t = c + .3; t < d; t += .35) bx(b - .07, b - .03, t - .03, t + .03, H1 + .25, H1 + 1.2, WT);
    bx(b - .12, b + .02, c, d, H1 + 1.15, H1 + 1.3, WT); }
  // the oval sign on a post by the lawn
  { const s = S1 + 7, t = T0 - 1.5, p = bx(s - .1, s + .1, t - .1, t + .1, 0, 4.2, 0xd8d4c8); p.material = mat(0xd8d4c8, .6);
    bx(s - .05, s + .05, t, t + 1.2, 3.85, 3.95, 0x2a2a2a);
    const sg = canvasTex(256, 140, (x, w, h) => { x.fillStyle = '#2f4a3a'; x.beginPath(); x.ellipse(w/2, h/2, w/2 - 3, h/2 - 3, 0, 0, Math.PI*2); x.fill(); x.strokeStyle = '#e8dcc0'; x.lineWidth = 5; x.stroke();
      x.fillStyle = '#f2ead4'; x.textAlign = 'center'; x.font = 'bold 30px serif'; x.fillText('California Heritage', w/2, 68); x.font = 'bold 26px serif'; x.fillText('Museum', w/2, 104); }, true, true);
    const sm = new THREE.MeshBasicMaterial({ map: sg, transparent: true, alphaTest: .5, side: THREE.DoubleSide }); plane(sm, 1.9, 1.04, s, t + .7, 3.2, 1, 0); }
  g.add(grp); mergeStatic(grp); }

/* The Merle Norman Building (2525 Main St at Norman Place, Ocean Park; H.G. Thursby, 1936; Santa Monica Landmark #44), from the two HABS
   photos (CAL,19-LOSAN,50-1 and -2: the Main St front and the view from the south-west): two storeys under a flat parapet, thin bands, little
   wave hoods over the upstairs windows, two deco pylons with relief panels rising over the roof, the raised block at the north end with
   a cross emblem, the round stair tower with its curved cap and a tiled box, the long rounded roof block at the south end with ribbon
   louvers round the corner and the round glass drum (the "ocean liner" cupola) with its flagpole, storefronts with blinds below, and
   "2525 MAIN ST" over the corner. Heights scaled from the elevation photo with the 100 ft front. (Guesses: the colors, as the HABS photos
   are black and white; the back and north sides; the 1992 third-floor apartment isn't shown) */
export function buildMerle(g, P3){ const grp = new THREE.Group(), M = {}, mat = (hex, r = .8, m = 0) => M[hex + ':' + r + ':' + m] || (M[hex + ':' + r + ':' + m] = std(hex, r, m));
  const S0 = 497.4, S1 = 530.0, T0 = 1360.6, T1 = 1395.0, G = Math.min(landH(S0, T0), landH(S0, T1)) - .05, WL = 0xebe3d2, TR = 0x5e7d7c, DK = 0x2e3a3e;
  const bx = (a, b, c, d, y0, y1, hex, m) => { const me = new THREE.Mesh(new THREE.BoxGeometry(Math.abs(b - a), y1 - y0, Math.abs(d - c)), m || mat(hex)); me.position.set(...P3((a + b)/2, (c + d)/2, G + (y0 + y1)/2)); grp.add(me); return me; };
  const cyl = (s, t, r, y0, y1, hex, m, seg = 24) => { const me = new THREE.Mesh(new THREE.CylinderGeometry(r, r, y1 - y0, seg), m || mat(hex)); me.position.set(...P3(s, t, G + (y0 + y1)/2)); grp.add(me); return me; };
  const W = f => T0 + f*(T1 - T0);
  const blindM = new THREE.MeshStandardMaterial({ roughness: .5, map: canvasTex(64, 128, (x, w, h) => { x.fillStyle = '#2f4250'; x.fillRect(0, 0, w, h); x.fillStyle = 'rgba(225,221,208,.75)'; for (let y = 0; y < h*.3; y += 9) x.fillRect(0, y, w, 3); x.fillStyle = 'rgba(160,190,205,.25)'; x.fillRect(6, h*.35, w*.3, h*.6); x.fillStyle = '#1f2a30'; x.fillRect(w/2 - 1, 0, 2, h); }, false) });
  const louvM = new THREE.MeshStandardMaterial({ roughness: .4, map: canvasTex(64, 64, (x, w, h) => { x.fillStyle = '#2f3b41'; x.fillRect(0, 0, w, h); x.fillStyle = '#e6e0d2'; for (let y = 2; y < h; y += 10) x.fillRect(0, y, w, 4); }) });
  // the body: two storeys, the bands, the parapet coping
  bx(S0, S1, T0, T1, -1, 9.1, WL); bx(S0 - .08, S1 + .08, T0 - .08, T1 + .08, 9.1, 9.25, 0xd8d0be);
  for (const [y0, y1] of [[3.65, 3.8], [4.85, 5.05], [7.05, 7.2]]){ bx(S0 - .1, S0, T0, T1, y0, y1, TR); bx(S0, S1, T1, T1 + .1, y0, y1, TR); }
  // the storefronts on Main St between piers, blinds behind the glass, louvers on top
  const piers = [0, .15, .3, .46, .64, .82, .97, 1];
  for (let i = 0; i < piers.length - 1; i++){ const a = W(piers[i] + (i ? .02 : .03)), b = W(piers[i + 1] - .015); if (b - a < 1) continue;
    bx(S0 - .06, S0 + .02, a, b, .5, 3.2, 0, blindM); bx(S0 - .1, S0, a, b, 3.2, 3.65, 0, louvM); bx(S0 - .12, S0, a, b, .35, .5, DK); }
  bx(S0 - 1.4, S0, W(.66), W(.8), 3.6, 3.75, DK);   // (the entrance canopy)
  bx(S0 - .07, S0 + .02, W(.72), W(.76), 0, 2.7, 0x3a2e26);
  // the south side on Norman Place: a corner shop window, then plain wall with a door and small windows
  bx(S0 + .6, S0 + 6.5, T1 - .02, T1 + .06, .5, 3.2, 0, blindM); bx(S0 + .6, S0 + 6.5, T1, T1 + .1, 3.2, 3.65, 0, louvM);
  for (const s of [S0 + 12, S0 + 15, S0 + 18, S0 + 21, S0 + 24]) bx(s, s + 1.1, T1 - .02, T1 + .06, 5.5, 6.7, DK);
  for (const s of [S0 + 22, S0 + 25.5]) bx(s, s + 1.4, T1 - .02, T1 + .06, 0, 2.6, 0x4a4036);
  // upstairs windows with the little wave hoods
  const win = (a, b, y0 = 5.25, y1 = 6.75) => { bx(S0 - .06, S0 + .02, a, b, y0, y1, 0, blindM); bx(S0 - .25, S0, a - .15, b + .15, y1 + .2, y1 + .35, TR); bx(S0 - .15, S0, a - .1, b + .1, y0 - .12, y0, 0xd8d0be); };
  for (const [f0, f1] of [[.2, .28], [.37, .43], [.55, .61], [.68, .7], [.89, .95]]) win(W(f0), W(f1));
  for (const s of [S0 + 1.2, S0 + 4.2]) { bx(s, s + 2.2, T1 - .02, T1 + .06, 5.25, 6.75, 0, blindM); bx(s - .15, s + 2.35, T1, T1 + .25, 6.95, 7.1, TR); }
  // the two deco pylons: twin fins with relief panels between, rising over the parapet
  const relM = new THREE.MeshStandardMaterial({ roughness: .7, map: canvasTex(64, 256, (x, w, h) => { x.fillStyle = '#ded6c3'; x.fillRect(0, 0, w, h); x.strokeStyle = '#7b8c88'; x.lineWidth = 4;
    for (let k = 0; k < 4; k++){ const y = 20 + k*52; x.beginPath(); x.moveTo(8, y + 30); x.lineTo(w/2, y); x.lineTo(w - 8, y + 30); x.stroke(); } x.beginPath(); x.arc(w/2, 230, 16, 0, Math.PI*2); x.stroke(); }, false) });
  for (const [f0, f1] of [[.665, .71], [.76, .805]]){ const a = W(f0), b = W(f1); bx(S0 - .45, S0 + .2, a, a + .3, 5.0, 11.3, WL); bx(S0 - .45, S0 + .2, b - .3, b, 5.0, 11.3, WL);
    bx(S0 - .2, S0 + .2, a + .3, b - .3, 5.0, 11.0, 0, relM); bx(S0 - .5, S0 + .2, a - .05, b + .05, 11.3, 11.45, TR); }
  // the north end: the raised block with the cross emblem (rounded at its end), the round stair tower with its curved cap, the tiled box
  { const a = W(.05), b = W(.33); bx(S0 - .6, S0 + 5, a + 1.2, b, 7.9, 10.1, WL); cyl(S0 + 1.2, a + 1.2, 1.8, 7.9, 10.1, WL); bx(S0 - .65, S0 + 5, a, b, 10.1, 10.22, 0xd8d0be);
    const cr = W(.2); bx(S0 - .66, S0 - .6, cr - .06, cr + .06, 8.4, 9.6, TR); bx(S0 - .66, S0 - .6, cr - .6, cr + .6, 8.94, 9.06, TR); bx(S0 - .66, S0 - .6, cr - .26, cr - .2, 8.6, 9.4, TR); bx(S0 - .66, S0 - .6, cr + .2, cr + .26, 8.6, 9.4, TR);
    bx(S0 - .66, S0 - .6, cr - .45, cr + .45, 8.7, 8.76, TR); bx(S0 - .66, S0 - .6, cr - .45, cr + .45, 9.24, 9.3, TR);
    const ct = W(.27); cyl(S0 + 3, ct, 1.15, 9, 12.9, WL); const cap = new THREE.Mesh(new THREE.CylinderGeometry(2.1, 2.1, .35, 28, 1, false, 0, Math.PI*1.2), mat(WL)); cap.position.set(...P3(S0 + 2.6, ct, G + 13.05)); cap.rotation.y = Math.PI*.6; grp.add(cap);
    const tileM = new THREE.MeshStandardMaterial({ roughness: .5, map: canvasTex(128, 128, (x, w, h) => { x.fillStyle = '#c9c4b8'; x.fillRect(0, 0, w, h); x.strokeStyle = '#8f8a80'; x.lineWidth = 3; for (let i = 0; i <= w; i += 32){ x.beginPath(); x.moveTo(i, 0); x.lineTo(i, h); x.stroke(); x.beginPath(); x.moveTo(0, i); x.lineTo(w, i); x.stroke(); } }) });
    tileM.map.repeat.set(2, 1.5); bx(S0 + 3.4, S0 + 7.5, W(.31), W(.49), 9.1, 12.0, 0, tileM); bx(S0 + 4, S0 + 6, W(.48), W(.51), 9.1, 11.0, WL); }
  // the south end: the long rounded roof block with ribbon louvers round the corner, and the round glass drum with its flagpole
  { const a = W(.46), r = 1.4, b = T1 - .2; bx(S0 + .2, S0 + 9, a + r, b, 9.1, 10.8, WL); cyl(S0 + .2 + r, a + r, r, 9.1, 10.8, WL); bx(S0 + .2 + r, S0 + 9, a, a + r, 9.1, 10.8, WL);
    bx(S0 + .1, S0 + 9.1, a + r, b + .1, 10.8, 10.92, 0xd8d0be);
    bx(S0 - .02, S0 + .06, W(.86), W(.97), 7.6, 8.7, 0, louvM); bx(S0 + .2, S0 + 4, T1 - .05, T1 + .03, 7.6, 8.7, 0, louvM);
    const dS = S0 + 4, dT = T1 - 4.2, glass = new THREE.MeshStandardMaterial({ roughness: .4, map: canvasTex(256, 64, (x, w, h) => { x.fillStyle = '#ebe3d2'; x.fillRect(0, 0, w, h); x.fillStyle = '#34444c'; for (let i = 0; i < w; i += 32) x.fillRect(i + 3, 8, 26, h - 16); x.fillStyle = '#ebe3d2'; x.fillRect(0, 30, w, 4); }) });
    cyl(dS, dT, 2.0, 10.8, 12.5, 0, glass, 32); cyl(dS, dT, 2.2, 12.5, 12.75, TR); cyl(dS, dT, 1.7, 12.75, 13.0, WL); cyl(dS, dT, .05, 13, 18.5, 0x9a9a9a, null, 6); }
  // "2525 MAIN ST" over the corner
  { const sg = new THREE.Mesh(new THREE.PlaneGeometry(3.6, .45), new THREE.MeshBasicMaterial({ map: labelTex('‹ 2525 MAIN ST', null, '#2e3a3e', 640, 80, 54), transparent: true }));
    sg.position.set(...P3(S0 - .12, W(.9), G + 4.45)); sg.lookAt(new THREE.Vector3(...P3(S0 - 10, W(.9), G + 4.45))); grp.add(sg); }
  g.add(grp); mergeStatic(grp); }
export function buildOPLib(g, P3){ const grp = new THREE.Group(), M = {}, mat = (hex, r = .8, m = 0) => M[hex + ':' + r + ':' + m] || (M[hex + ':' + r + ':' + m] = std(hex, r, m));
  const S0 = 524.5, S1 = 543.2, T0 = 1407.3, T1 = 1420.6, G = landH(533, 1414) - .1, BL = 0xc3cfd9, WH = 0xf1f1ec;
  const bx = (a, b, c, d, y0, y1, hex, m) => { const me = new THREE.Mesh(new THREE.BoxGeometry(Math.abs(b - a), y1 - y0, Math.abs(d - c)), m || mat(hex)); me.position.set(...P3((a + b)/2, (c + d)/2, G + (y0 + y1)/2)); grp.add(me); return me; };
  const winM = new THREE.MeshStandardMaterial({ roughness: .35, map: canvasTex(128, 192, (x, w, h) => { x.fillStyle = '#f3f3ee'; x.fillRect(0, 0, w, h); x.fillStyle = '#3a4650'; const c = 3, r = 4, m = 10, gw = (w - 2*m)/c, gh = (h - 2*m - 14)/r;
    for (let i = 0; i < c; i++) for (let j = 0; j < r; j++) x.fillRect(m + i*gw + 3, m + (j >= 1 ? 14 : 0) + j*gh + 3, gw - 6, gh - 6); }, false) });
  const win = (s, t, alongT, y0, y1, w) => { const d = .12, o = .06; if (alongT){ const f = s < 530 ? S0 - o : S1 + o; bx(f - d/2, f + d/2, t - w/2, t + w/2, y0, y1, 0, winM); bx(f - .14, f + .14, t - w/2 - .22, t + w/2 + .22, y0 - .25, y0, WH); }
    else { const f = t < 1414 ? T0 - o : T1 + o; bx(s - w/2, s + w/2, f - d/2, f + d/2, y0, y1, 0, winM); bx(s - w/2 - .22, s + w/2 + .22, f - .14, f + .14, y0 - .25, y0, WH); } };
  // the box: raised base, water table, walls, cornice, parapet with panels
  bx(S0, S1, T0, T1, 0, 1.4, 0xb6c2cc); bx(S0 - .1, S1 + .1, T0 - .1, T1 + .1, 1.3, 1.55, WH); bx(S0, S1, T0, T1, 1.55, 6.4, BL);
  bx(S0 - .35, S1 + .35, T0 - .35, T1 + .35, 6.4, 6.85, WH); bx(S0 - .05, S1 + .05, T0 - .05, T1 + .05, 6.85, 7.8, 0xdfe5ea); bx(S0 - .15, S1 + .15, T0 - .15, T1 + .15, 7.8, 8.0, WH);
  for (const [a, b] of [[S0, S0 + .5], [S1 - .5, S1]]) for (const [c, d] of [[T0 - .08, T0 + .5], [T1 - .5, T1 + .08]]) bx(a - .08, b + .08, c, d, 1.55, 6.4, WH);   // (corner pilasters)
  for (let s = S0 + 1.6; s < S1 - 1; s += 2.6) for (const f of [T0, T1]) bx(s, s + 1.6, f - .1, f + .1, 7.0, 7.6, WH);
  for (let t = T0 + 1.6; t < T1 - 1; t += 2.6) bx(S0 - .1, S0 + .1, t, t + 1.6, 7.0, 7.6, WH);
  // windows: two on Main St beside the door, four down each long side, little ones in the base
  for (const t of [T0 + 2.6, T1 - 2.6]) win(S0, t, true, 2.3, 5.4, 2.2);
  for (const s of [527.6, 531.8, 536.2, 540.4]) for (const f of [T0, T1]){ win(s, f, false, 2.3, 5.4, 2.2); win(s, f, false, .35, 1.0, 1.4); }
  // the entrance: pilasters, round hood, name panel, door, steps with rails
  const TC = (T0 + T1)/2;
  bx(S0 - .25, S0, TC - 1.9, TC - 1.4, 1.55, 6.4, WH); bx(S0 - .25, S0, TC + 1.4, TC + 1.9, 1.55, 6.4, WH);
  bx(S0 - .08, S0, TC - .8, TC + .8, 1.55, 4.0, 0x4a3a2c); bx(S0 - .2, S0, TC - 1.1, TC + 1.1, 4.0, 4.2, WH);
  { const hood = new THREE.Mesh(new THREE.CylinderGeometry(1.25, 1.25, .3, 20, 1, false, 0, Math.PI), mat(WH)); hood.rotation.z = Math.PI/2; hood.position.set(...P3(S0 - .15, TC, G + 5.75)); grp.add(hood); }
  { const ge = new THREE.CylinderGeometry(.95, .95, .3, 20, 1, false, 0, Math.PI); const ped = new THREE.Mesh(ge, mat(WH)); ped.rotation.z = Math.PI/2; ped.position.set(...P3(S0 - .1, TC, G + 7.8)); grp.add(ped); }
  { const pn = new THREE.Mesh(new THREE.PlaneGeometry(2.1, .7), new THREE.MeshStandardMaterial({ roughness: .7, map: canvasTex(420, 140, (x, w, h) => { x.fillStyle = '#eef0ec'; x.fillRect(0, 0, w, h); x.strokeStyle = '#9aa3a8'; x.lineWidth = 4; x.strokeRect(4, 4, w - 8, h - 8);
      x.fillStyle = '#5d666c'; x.textAlign = 'center'; x.font = 'bold 34px Georgia, serif'; x.fillText('OCEAN PARK', w/2, 58); x.fillText('BRANCH LIBRARY', w/2, 104); }, false) }));
    pn.position.set(...P3(S0 - .27, TC, G + 4.75)); pn.lookAt(new THREE.Vector3(...P3(S0 - 10, TC, G + 4.75))); grp.add(pn); }
  for (let i = 0; i < 5; i++) bx(S0 - .3 - (5 - i)*.42, S0 - .3, TC - 1.3, TC + 1.3, 0, .29*(i + 1), 0xd9d6cf);
  for (const k of [-1, 1]){ const t = TC + k*1.35; bx(S0 - 2.6, S0 - .3, t - .03, t + .03, 1.55 + .9, 1.55 + .95, WH); for (const s of [S0 - 2.5, S0 - 1.4, S0 - .4]) bx(s - .03, s + .03, t - .03, t + .03, (S0 - s)*-.65 + 1.6, 2.5, WH); }
  // the addition behind, lower, same blue-gray with a white cap and a little arched porch on Ocean Park Blvd
  const A0 = S1, A1 = 561.4, U0 = 1409.4, U1 = 1422.4;
  bx(A0, A1, U0, U1, 0, 5.4, BL); bx(A0 - .1, A1 + .15, U0 - .15, U1 + .15, 5.4, 5.8, WH);
  for (const s of [547.5, 552.0, 556.5]){ bx(s - 1, s + 1, U1, U1 + .1, 1.6, 4.2, 0, winM); bx(s - 1, s + 1, U0 - .1, U0, 1.6, 4.2, 0, winM); }
  bx(557.6, 560.4, U1, U1 + 1.6, 3.2, 3.5, WH); for (const s of [557.8, 560.2]) bx(s - .12, s + .12, U1 + 1.3, U1 + 1.55, 0, 3.2, WH);
  { const ar = new THREE.Mesh(new THREE.CylinderGeometry(1.4, 1.4, .25, 16, 1, false, -Math.PI/2, Math.PI), mat(WH)); ar.rotation.x = Math.PI/2; ar.position.set(...P3(559, U1 + 1.45, G + 3.5)); grp.add(ar); }
  // the white picket fence along Ocean Park Blvd, the garden bed in front on Main St
  { const tf = 1423.6, sA = 530.5, sB = 555.5; for (const y of [.15, 1.3]) bx(sA, sB, tf - .03, tf + .03, y, y + .06, 0xe4e6e4); for (let s = sA; s <= sB; s += .16) bx(s - .02, s + .02, tf - .02, tf + .02, 0, 1.45, 0xe4e6e4); }
  bx(S0 - 5, S0 - .4, T0 + .5, TC - 1.6, 0, .25, 0x7a5f44); bx(S0 - 5, S0 - .4, TC + 1.6, T1 - .3, 0, .25, 0x7a5f44);
  { const R = mulberry(1918), leaf = mat(0x3f7a3a, .9); for (let i = 0; i < 16; i++){ const s = S0 - 4.6 + R()*3.9, t = (i % 2 ? TC + 2 + R()*4 : T0 + .8 + R()*4.4), r = .35 + R()*.45, b = new THREE.Mesh(new THREE.IcosahedronGeometry(r, 1), leaf); b.position.set(...P3(s, t, G + .2 + r*.7)); grp.add(b); } }
  addSolid(533.8, 1414, 7.5); addSolid(552.3, 1416, 7.5);
  g.add(grp); mergeStatic(grp);
  const p = palm(9); p.position.set(...P3(535.5, 1424.6, landH(535.5, 1424.6))); g.add(p); }

export function buildXfer(g, P3){ const grp = new THREE.Group(), M = {}, mat = (hex, r = .85, m = 0) => M[hex + ':' + r + ':' + m] || (M[hex + ':' + r + ':' + m] = std(hex, r, m));
  const S0 = 449.8, S1 = 469.8, T0 = 1902.6, T1 = 1961.6, TX = 1946, G = landH(460, 1930) - .1, BR = 0x9a4b36, BD = 0x8a4130;
  const bx = (a, b, c, d, y0, y1, hex) => { const me = new THREE.Mesh(new THREE.BoxGeometry(Math.abs(b - a), y1 - y0, Math.abs(d - c)), typeof hex === 'number' ? mat(hex) : hex); me.position.set(...P3((a + b)/2, (c + d)/2, G + (y0 + y1)/2)); grp.add(me); return me; };
  const brick = new THREE.MeshStandardMaterial({ roughness: .9, map: canvasTex(128, 128, (x, w, h) => { x.fillStyle = '#c9b8a4'; x.fillRect(0, 0, w, h); for (let r = 0; r < 16; r++) for (let c = -1; c < 5; c++){ const R = (r*7 + c*13) % 5; x.fillStyle = ['#9b4a35', '#a3533b', '#8f432f', '#a85a40', '#94462f'][R]; x.fillRect(c*32 + (r % 2)*16 + 1, r*8 + 1, 30, 6); } }) });
  brick.map.repeat.set(12, 3);
  // the body and its tile coping along Neilson Way and the back
  bx(S0, S1, T0 + .4, TX, 0, 4.6, brick); bx(S0 + .02, S1 - .02, T0 + .42, TX - .02, 4.57, 4.64, 0x6d6a66); bx(S0 - .35, S0 + .5, T0 + 4, TX, 4.45, 4.75, 0xb4573c); bx(S0 - .2, S1, TX - .5, TX + .2, 4.45, 4.75, 0xb4573c);
  for (const t of [1912, 1925, 1938]){ bx(S0 - .06, S0, t, t + 1.6, 1.4, 2.8, 0x2a2a2a); for (let k = 0; k < 5; k++) bx(S0 - .1, S0 - .06, t + .2 + k*.3, t + .25 + k*.3, 1.4, 2.8, 0x55524e); }
  // the front on Kinney St: east part, pilaster, middle part with the door, the tall pilaster, west part, the corner pier
  const F0 = T0 - .2, F1 = T0 + .5;
    for (const [a, b, h, c] of [[465.3, S1, 6.0, BR], [S1 - .8, S1, 6.4, BD], [464.3, 465.3, 8.3, BD], [459.3, 464.3, 7.3, BR], [460.8, 462.8, 7.75, BR], [458.3, 459.3, 9.2, BD], [451.0, 458.3, 6.6, BR], [S0 - .2, 451.0, 7.0, BD]]) { bx(a, b, F0 - (c === BD ? .25 : 0), F1, 0, h, c === BR ? brick : c); bx(a + .01, b - .01, F0 - (c === BD ? .24 : -.01), F1 - .01, h - .03, h + .06, BD); }
  for (const [a, b, h] of [[465.3, S1, 6.0], [459.3, 464.3, 7.3], [451.0, 458.3, 6.6]]) bx(a, b, F0 - .12, F0, h - .35, h - .2, BD);   // (a brick band under each parapet)
  for (const [s, h] of [[464.8, 8.3], [458.8, 9.2]]){ const cap = new THREE.Mesh(new THREE.CylinderGeometry(.32, .36, .75, 14), mat(0x2f6fb3, .4, .3)); cap.position.set(...P3(s, F0 - .1, G + h + .37)); grp.add(cap); const top = new THREE.Mesh(new THREE.SphereGeometry(.2, 10, 6), mat(0x2f6fb3, .4, .3)); top.position.set(...P3(s, F0 - .1, G + h + .8)); grp.add(top); }
  bx(466.0, 468.6, F0 - .06, F0, .9, 3.6, 0x1f262b); bx(452.4, 457.0, F0 - .06, F0, .8, 3.9, 0x1f262b);   // (the two big windows)
  bx(460.6, 463.0, F0 - .06, F0, 0, 3.2, 0x2a1f18); bx(460.2, 463.4, F0 - .7, F0, 3.3, 3.45, 0x9a6a45);   // (the door and its little copper awning)
  bx(451.8, 469.4, F0 - 1.1, F0 - .2, 0, .45, 0x6e6a62);   // (the planter along the front)
  { const R = mulberry(1909), leaf = mat(0x5e8a3e, .9); for (let i = 0; i < 12; i++){ const s = 452.3 + R()*16.6; if (s > 460 && s < 463.6) continue; const b = new THREE.Mesh(new THREE.IcosahedronGeometry(.3 + R()*.2, 0), leaf); b.position.set(...P3(s, F0 - .65, G + .7)); grp.add(b); } }
  // the clipped hedges along Neilson Way
  for (let t = 1914; t < 1942; t += 5.2) bx(S0 - 1.4, S0 - .2, t, t + 4.6, 0, 2.5, 0x4d7f37);
  // the white rooms with blue trim on the roof, set back from both streets
  for (const [a, b, c, d, h] of [[454.5, 467.5, 1909, 1924, 7.4], [455, 466, 1929, 1941, 7.0]]){ bx(a, b, c, d, 4.6, h, 0xefefea); bx(a - .15, b + .15, c - .15, d + .15, h - .25, h, 0x3d63a8); bx(a - .1, b + .1, c - .1, d + .1, h, h + .12, 0xcfd0cc); bx(a - .04, b + .04, c + 1, d - 1, h - 1.9, h - .5, 0x2d3a46); for (let t = c + 1; t <= d - 1; t += 1.6) bx(a - .07, a, t - .05, t + .05, h - 1.9, h - .5, 0x3d63a8); }
  addSolid(459.8, 1915, 10); addSolid(459.8, 1935, 10);
  // ---- the old General Agent's Office of the Pacific Electric (the same OSM outline's south end, on the Pier Ave corner), from Commons
  //      "Santa Monica General Agent's Office building, July 2017": two floors of white stucco, on Neilson Way a raised bay with a maroon
  //      arch over the upstairs window, a shell medallion, maroon-framed panels each side, green trim and white finials, a maroon and
  //      green band; shops with blue frames below; on Pier Ave two black awnings; ivy spilling over the top. (Guesses: the depth, the back)
  { const A0 = 1946, A1 = T1, WH = 0xece9e1, MR = 0x7d2236, GN = 0x3f7a4e;
    bx(S0, S1, A0, A1, 0, 7.6, WH); bx(S0 - .15, S1 + .15, A0 - .1, A1 + .15, 7.6, 7.85, 0xdedbd2); bx(S0 + .2, S1 - .2, A0 + .2, A1 - .2, 7.85, 7.9, 0x77736d);
    bx(S0 - .3, S0 + 2, A0 - .1, A0 + 2.4, 7.6, 7.9, 0xb4573c);   // (the bit of red tile at the north end)
    bx(S0 - .08, S0, A0, A1, 5.5, 5.85, MR); bx(S0 - .1, S0, A0, A1, 5.85, 5.95, GN); bx(S0 - .08, S1, A1, A1 + .08, 5.5, 5.85, MR);
    // the raised bay: parapet up to 9.3 m with green edges and finials, the maroon arch, the medallion, the panels
    const B0 = 1948.6, B1 = 1954.6, BC = (B0 + B1)/2; bx(S0 - .45, S0, B0, B1, 0, 8.9, WH); bx(S0 - .55, S0 - .1, B0 + 1.4, B1 - 1.4, 8.9, 9.3, WH); bx(S0 - .6, S0 - .1, B0 - .1, B1 + .1, 8.85, 8.95, GN);
    for (const t of [B0 + .2, B1 - .2, BC]){ const u = new THREE.Mesh(new THREE.CylinderGeometry(.14, .2, .35, 10), mat(GN)); u.position.set(...P3(S0 - .3, t, G + (t === BC ? 9.45 : 9.1))); grp.add(u); const f = new THREE.Mesh(new THREE.ConeGeometry(.13, .45, 10), mat(0xf4f2ec)); f.position.set(...P3(S0 - .3, t, G + (t === BC ? 9.85 : 9.5))); grp.add(f); }
    { const arch = new THREE.Mesh(new THREE.TorusGeometry(1.25, .16, 6, 20, Math.PI), mat(MR)); arch.position.set(...P3(S0 - .5, BC, G + 6.9)); arch.lookAt(new THREE.Vector3(...P3(S0 - 10, BC, G + 6.9))); grp.add(arch);
      const fan = new THREE.Mesh(new THREE.CircleGeometry(1.05, 20, 0, Math.PI), new THREE.MeshStandardMaterial({ roughness: .8, map: canvasTex(128, 64, (x, w, h) => { x.fillStyle = '#efece4'; x.fillRect(0, 0, w, h); x.strokeStyle = '#4f7f5e'; x.lineWidth = 3; for (let i = 0; i <= 8; i++){ const a = Math.PI*i/8; x.beginPath(); x.moveTo(w/2, h); x.lineTo(w/2 + Math.cos(a)*w/2.2, h - Math.sin(a)*h*.9); x.stroke(); } x.fillStyle = '#d9cfc0'; x.beginPath(); x.arc(w/2, h, 14, Math.PI, 0); x.fill(); }, false) }));
      fan.position.set(...P3(S0 - .47, BC, G + 6.85)); fan.lookAt(new THREE.Vector3(...P3(S0 - 10, BC, G + 6.85))); grp.add(fan); }
    bx(S0 - .52, S0 - .45, BC - .95, BC + .95, 4.4, 6.75, 0x2c3338); bx(S0 - .55, S0 - .45, BC - 1.1, BC + 1.1, 4.25, 4.4, MR);
    for (const t of [B0 - 1.3, B1 + 1.3]){ bx(S0 - .2, S0, t - .75, t + .75, 3.9, 7.0, MR); bx(S0 - .25, S0, t - .5, t + .5, 4.15, 6.75, 0xe9e2cf); bx(S0 - .27, S0, t - .3, t + .3, 4.4, 6.5, 0xd4cfc2); }
    // upstairs windows on both streets, the shops below
    for (const t of [A0 + .9, A1 - 2.2]) bx(S0 - .06, S0, t, t + 1.3, 4.4, 6.0, 0x2c3338);
    for (const s of [453, 456.5, 461, 464.5, 467.5]) bx(s - .6, s + .6, A1, A1 + .06, 4.4, 6.0, 0x2c3338);
    for (const [a, b] of [[B0 + .4, BC - .9], [BC + .9, B1 - .4]]){ bx(S0 - .56, S0 - .5, a, b, .5, 2.9, 0x26303a); bx(S0 - .53, S0 - .45, a - .1, b + .1, .4, 3.0, 0x2f6fb3); }
    bx(S0 - .55, S0 - .45, BC - .6, BC + .6, 0, 2.6, 0x2f6fb3); bx(S0 - .06, S0, A1 - 3.2, A1 - .8, .4, 2.9, 0x26303a);
    for (const [a, b] of [[455, 462], [463, 468.8]]){ bx(a, b, A1, A1 + .06, .2, 3.0, 0x26303a); const aw = new THREE.Mesh(new THREE.BoxGeometry(b - a, .1, 1.5), mat(0x161616)); aw.position.set(...P3((a + b)/2, A1 + .75, G + 3.25)); aw.rotation.x = -.35; grp.add(aw); bx(a, b, A1 + 1.45, A1 + 1.5, 2.75, 3.15, 0x161616); }
    // the ivy over the top
    { const R = mulberry(1911), ivy = mat(0x5a8a3a, .9); for (let i = 0; i < 150; i++){ const onS = R() < .7, s = onS ? S0 + 4 + R()*15.5 : S0 + R()*.6, t = onS ? A1 - R()*1.2 : B1 + .3 + R()*(A1 - B1 - .5), y = 7.2 + R()*1.3 - (R() < .35 ? R()*1.6 : 0), b = new THREE.Mesh(new THREE.IcosahedronGeometry(.28 + R()*.26, 0), ivy); b.position.set(...P3(onS ? s : s - .2, onS ? t + .3 : t, G + y)); grp.add(b); } }
    addSolid(459.8, 1954, 9); }
  g.add(grp); mergeStatic(grp); }

export function buildParkhurst(g, P3){ const grp = new THREE.Group(), M = {}, mat = (hex, r = .85, m = 0) => M[hex + ':' + r + ':' + m] || (M[hex + ':' + r + ':' + m] = std(hex, r, m));
  const G = landH(490, 1955) - .1, BF = 0xd9c3a3, TL = 0xb0533a, C = [496.6, 1961.6], R = 4.1, ROT = Math.PI/8;
  const seg = (A, B, y0, y1, out, th, hex) => { const L = Math.hypot(B[0] - A[0], B[1] - A[1]), ds = (B[0] - A[0])/L, dt = (B[1] - A[1])/L, P = new THREE.Vector3(...P3(A[0], A[1], 0)), Q = new THREE.Vector3(...P3(B[0], B[1], 0));
    const me = new THREE.Mesh(new THREE.BoxGeometry(P.distanceTo(Q), y1 - y0, th), mat(hex)); me.position.copy(P).lerp(Q, .5); me.position.x += 0; const o = new THREE.Vector3(...P3(A[0] - dt*out, A[1] + ds*out, 0)).sub(P); me.position.add(o); me.position.y = G + (y0 + y1)/2; me.rotation.y = -Math.atan2(Q.z - P.z, Q.x - P.x); grp.add(me); };
  // the wings: tile edging and the carved band along both streets
  const main = [[499.4, 1943.8], [500.0, 1960.2]], pier = [[494.2, 1964.2], [475.6, 1961.8]];
  for (const [A, B] of [main, pier]){ const sg = -1; seg(A, B, 8.4, 8.75, sg*.25, .9, TL); seg(A, B, 4.0, 4.6, sg*.12, .25, 0xc9b08c); seg(A, B, 0, .6, sg*.08, .16, 0xbca385);
    const L = Math.hypot(B[0] - A[0], B[1] - A[1]), pt = u => [A[0] + (B[0] - A[0])*u/L, A[1] + (B[1] - A[1])*u/L];   // (two floors: shopfronts in dark red frames, windows above)
    for (let u = 1.2; u < L - 2; u += 3.4){ seg(pt(u), pt(u + 2.6), .7, 3.6, sg*.06, .1, 0x6a2a22); seg(pt(u + .15), pt(u + 2.45), .85, 3.45, sg*.16, .06, 0x2b2f33); seg(pt(u + .6), pt(u + 2.0), 5.2, 7.3, sg*.06, .1, 0x7a2f26); seg(pt(u + .72), pt(u + 1.88), 5.32, 7.18, sg*.16, .06, 0x2b2f33); } }
  // the tower
  const panel = canvasTex(1024, 512, (x, w, h) => { const fw = w/8;
    for (let f = 0; f < 8; f++){ const x0 = f*fw; x.fillStyle = '#dcc6a6'; x.fillRect(x0, 0, fw, h);
      x.fillStyle = '#5a2a22'; x.fillRect(x0 + fw*.18, h*.70, fw*.64, h*.27); x.fillStyle = '#2b2f33'; x.fillRect(x0 + fw*.24, h*.73, fw*.52, h*.18); x.fillStyle = '#e8dcc6'; for (let k = 1; k < 4; k++) x.fillRect(x0 + fw*.24 + k*fw*.13, h*.73, 2, h*.18);   // (the shopfront)
      x.fillStyle = '#cbb08a'; x.fillRect(x0, h*.6, fw, h*.06); x.strokeStyle = '#a88d68'; x.lineWidth = 2; for (let k = 0; k < 5; k++){ x.beginPath(); x.arc(x0 + fw*(k + .5)/5, h*.63, 6, 0, TAU); x.stroke(); }   // (the carved band)
      x.fillStyle = '#d2b893'; x.fillRect(x0 + fw*.1, h*.05, fw*.8, h*.52); x.strokeStyle = '#ae9168'; x.lineWidth = 2;
      for (let yy = h*.07; yy < h*.55; yy += 13) for (let xx = x0 + fw*.12; xx < x0 + fw*.88; xx += 13){ x.beginPath(); x.moveTo(xx, yy + 6); x.lineTo(xx + 6, yy); x.lineTo(xx + 12, yy + 6); x.lineTo(xx + 6, yy + 12); x.closePath(); x.stroke(); }   // (the relief: a lattice of little diamonds)
      x.fillStyle = '#e6d6bc'; x.fillRect(x0 + fw*.3, h*.26, fw*.4, h*.24); x.fillStyle = '#7a2f26'; x.fillRect(x0 + fw*.34, h*.28, fw*.32, h*.21); x.fillStyle = '#2b2f33'; x.fillRect(x0 + fw*.37, h*.30, fw*.26, h*.17); x.fillStyle = '#7a2f26'; x.fillRect(x0 + fw*.49, h*.30, 3, h*.17);   // (the window)
      x.fillStyle = '#e6d6bc'; x.beginPath(); x.arc(x0 + fw*.5, h*.2, fw*.08, 0, TAU); x.fill(); } }, false);
  const tw = new THREE.Mesh(new THREE.CylinderGeometry(R, R, 11, 8, 1, true), new THREE.MeshStandardMaterial({ roughness: .9, map: panel, side: THREE.DoubleSide })); tw.rotation.y = ROT; tw.position.set(...P3(C[0], C[1], G + 5.5)); grp.add(tw);
  for (const [y0, y1, r, hex] of [[11, 11.45, R + .35, 0xcbb08a], [11.45, 11.6, R + .15, 0xbfa37e], [-.05, .5, R + .12, 0xbca385]]){ const c = new THREE.Mesh(new THREE.CylinderGeometry(r, r, y1 - y0, 8), mat(hex)); c.rotation.y = ROT; c.position.set(...P3(C[0], C[1], G + (y0 + y1)/2)); grp.add(c); }
  // pilasters at the eight corners, urn finials on the four facing the streets, the lantern and its little dome
  const ctr = new THREE.Vector3(...P3(C[0], C[1], G));
  for (let k = 0; k < 8; k++){ const a = k*Math.PI/4 + ROT, v = new THREE.Vector3(Math.sin(a)*(R + .05), 0, Math.cos(a)*(R + .05)).add(ctr), p = new THREE.Mesh(new THREE.BoxGeometry(.7, 11.6, .7), mat(0xd3bb98)); p.position.set(v.x, G + 5.8, v.z); p.rotation.y = a; grp.add(p);
    const toStreet = new THREE.Vector3(...P3(C[0] + 10, C[1] + 10, G)).sub(ctr).normalize(), dir = v.clone().sub(ctr).normalize(); if (dir.dot(toStreet) > -.2){ const u = new THREE.Mesh(new THREE.SphereGeometry(.34, 10, 8), mat(0xcdb58f)); u.position.set(v.x, G + 12.0, v.z); grp.add(u); const sp = new THREE.Mesh(new THREE.ConeGeometry(.16, .7, 8), mat(0xcdb58f)); sp.position.set(v.x, G + 12.5, v.z); grp.add(sp); const ped = new THREE.Mesh(new THREE.CylinderGeometry(.24, .3, .45, 8), mat(0xcdb58f)); ped.position.set(v.x, G + 11.8, v.z); grp.add(ped); } }
  { const lan = new THREE.Mesh(new THREE.CylinderGeometry(1.35, 1.35, 1.7, 8, 1, true), new THREE.MeshStandardMaterial({ roughness: .9, side: THREE.DoubleSide, map: canvasTex(256, 64, (x, w, h) => { x.fillStyle = '#c9ad85'; x.fillRect(0, 0, w, h); x.fillStyle = '#2b2a28'; for (let f = 0; f < 8; f++){ x.fillRect(f*w/8 + 7, 10, w/8 - 14, h - 14); x.beginPath(); x.arc(f*w/8 + w/16, 12, w/16 - 7, Math.PI, 0); x.fill(); } }, false) }));
    lan.rotation.y = ROT; lan.position.set(...P3(C[0], C[1], G + 12.45)); grp.add(lan);
    const base = new THREE.Mesh(new THREE.CylinderGeometry(1.7, 1.9, .3, 8), mat(0xbfa37e)); base.rotation.y = ROT; base.position.set(...P3(C[0], C[1], G + 11.65)); grp.add(base);
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(1.6, 1.5, .25, 8), mat(0xbfa37e)); cap.rotation.y = ROT; cap.position.set(...P3(C[0], C[1], G + 13.4)); grp.add(cap);
    const dome = new THREE.Mesh(new THREE.SphereGeometry(1.35, 16, 8, 0, TAU, 0, Math.PI/2), mat(0xb0533a, .7)); dome.scale.y = .7; dome.position.set(...P3(C[0], C[1], G + 13.5)); grp.add(dome);
    const fin = new THREE.Mesh(new THREE.ConeGeometry(.14, .8, 8), mat(0xcdb58f)); fin.position.set(...P3(C[0], C[1], G + 14.8)); grp.add(fin); }
  addSolid(C[0], C[1], R);
  g.add(grp); mergeStatic(grp); }

export function buildMendota(g, P3){ const grp = new THREE.Group(), M = {}, mat = (hex, r = .85, m = 0) => M[hex + ':' + r + ':' + m] || (M[hex + ':' + r + ':' + m] = std(hex, r, m));
  const A = [509.6, 1597.6], B = [507.8, 1565.4], L = Math.hypot(B[0] - A[0], B[1] - A[1]), ds = (B[0] - A[0])/L, dt = (B[1] - A[1])/L, os = dt, ot = -ds, ang = Math.atan2(dt, ds), G = landH(509, 1585) - .1, CR = 0xe9dfc6;
  const at = (u, out) => [A[0] + ds*u + os*out, A[1] + dt*u + ot*out];
  const bx = (u0, u1, y0, y1, out, th, hex) => { const me = new THREE.Mesh(new THREE.BoxGeometry(u1 - u0, y1 - y0, th), typeof hex === 'number' ? mat(hex) : hex); me.position.set(...P3(...at((u0 + u1)/2, out), G + (y0 + y1)/2)); me.rotation.y = -ang; grp.add(me); return me; };
  const card = (u, out, y, w, h, tex) => { const p = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ roughness: .85, map: tex })); p.position.set(...P3(...at(u, out), G + y)); p.lookAt(new THREE.Vector3(...P3(...at(u, out + 10), G + y))); grp.add(p); return p; };
  const brick = (x, w, h, rows) => { x.fillStyle = '#b9ae9a'; x.fillRect(0, 0, w, h); for (let r = 0; r < rows; r++) for (let c = -1; c < w/24 + 1; c++){ x.fillStyle = ['#cfc5b2', '#c7bca8', '#d6cdbb', '#c2b7a2'][(r*3 + c*7) % 4]; x.fillRect(c*24 + (r % 2)*12 + 1, r*h/rows + 1, 22, h/rows - 2); } };
  // the upper front: brick, the frieze of Greek-key steps with the name panel, dentils, cornice
  card(13, .05, 5.85, 26, 3.3, canvasTex(1024, 130, (x, w, h) => brick(x, w, h, 16), false));
  card(13, .06, 7.85, 26, 1.1, canvasTex(1024, 44, (x, w, h) => { brick(x, w, h, 5); x.strokeStyle = '#8f846f'; x.lineWidth = 3; for (let xx = 4; xx < w; xx += 26){ x.beginPath(); x.moveTo(xx, h*.8); x.lineTo(xx, h*.25); x.lineTo(xx + 14, h*.25); x.lineTo(xx + 14, h*.55); x.lineTo(xx + 22, h*.55); x.stroke(); } }, false));
  card(13.4, .1, 7.85, 7.8, .6, canvasTex(780, 60, (x, w, h) => { x.fillStyle = '#ece4d2'; x.fillRect(0, 0, w, h); x.fillStyle = '#6f675a'; x.font = 'bold 46px Georgia, serif'; x.textAlign = 'center'; x.fillText('MENDOTA BLOCK', w/2, 47); }, false));
  bx(-.1, 26.1, 4.0, 4.3, .1, .2, CR); bx(-.05, 26.05, 4.95, 5.08, .1, .15, CR); bx(-.05, 26.05, 7.05, 7.2, .1, .15, CR);
  for (let u = .2; u < 26; u += .5) bx(u, u + .25, 8.45, 8.75, .15, .2, 0xb3a891); bx(-.2, 26.2, 8.75, 9.0, .25, .45, 0xc9bfa9); bx(-.15, 26.15, 9.0, 9.5, .05, .2, 0xbdb3a0);
  bx(0, 6.6, 9.5, 9.9, .05, .25, 0xbdb3a0); card(3.3, .2, 9.7, 6.2, .38, canvasTex(620, 38, (x, w, h) => { x.fillStyle = '#b2a891'; x.fillRect(0, 0, w, h); x.fillStyle = '#7a705f'; x.font = 'bold 32px Georgia, serif'; x.textAlign = 'center'; x.fillText('MENDOTA', w/2, 31); }, false));
  // four pairs of windows upstairs
  for (const u of [23.7, 21.7, 18.5, 16.3, 11.3, 9.0, 5.35, 3.05]){ bx(u - .72, u + .72, 5.05, 6.95, .08, .1, CR); bx(u - .58, u + .58, 5.15, 6.85, .12, .05, 0x34393d); bx(u - .58, u + .58, 5.97, 6.03, .15, .03, CR); }
  // the shopfronts: cream pilasters, glass in cream frames, the corner door
  for (const [a, b] of [[25.1, 26.1], [18.0, 18.9], [12.9, 13.9], [5.9, 6.9], [-.1, .8]]) bx(a, b, 0, 4.0, .14, .3, CR);
  for (const [a, b] of [[18.9, 25.1], [13.9, 18.0], [6.9, 12.9]]){ bx(a, b, 0, .7, .08, .1, CR); bx(a + .15, b - .15, .7, 3.75, .1, .06, 0x2c3236); bx(a, b, 3.0, 3.08, .14, .06, CR); }
  bx(.8, 5.9, 0, 3.9, .02, .04, CR); bx(1.2, 2.2, .7, 3.4, .06, .05, 0x2c3236); bx(2.6, 4.6, 0, 2.9, .06, .05, 0x7a6a55); bx(2.6, 4.6, 0, 2.9, .09, .02, 0xd9d2c0);
  g.add(grp); mergeStatic(grp); }

export function buildBigDeans(g, P3){ const grp = new THREE.Group(), M = {}, mat = (hex, r = .85, m = 0) => M[hex + ':' + r + ':' + m] || (M[hex + ':' + r + ':' + m] = std(hex, r, m));
  const F = 270.6, G = landH(268, 47) - .1, GN = 0x2c6448, WD = 0x8a5f3c;
  const bx = (a, b, c, d, y0, y1, hex) => { const me = new THREE.Mesh(new THREE.BoxGeometry(Math.abs(b - a), y1 - y0, Math.abs(d - c)), mat(hex)); me.position.set(...P3((a + b)/2, (c + d)/2, G + (y0 + y1)/2)); grp.add(me); return me; };
  const cyl = (s, t, y0, y1, r0, r1, hex, seg = 12) => { const me = new THREE.Mesh(new THREE.CylinderGeometry(r1, r0, y1 - y0, seg), mat(hex)); me.position.set(...P3(s, t, G + (y0 + y1)/2)); grp.add(me); return me; };
  const card = (s, t, y, w, h, tex, back) => { const p = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ roughness: .85, map: tex, transparent: true, alphaTest: .5 })); p.position.set(...P3(s, t, G + y)); p.lookAt(new THREE.Vector3(...P3(s + (back ? 10 : -10), t, G + y))); grp.add(p); return p; };
  // the green false front and its sign
  bx(F - .3, F, 42.3, 51.7, 0, 6.5, GN); bx(F - .3, F, 45.6, 48.4, 6.5, 6.9, GN); bx(F - .38, F, 42.2, 51.8, 6.42, 6.55, 0xe9e2cf);
  card(F - .32, 47, 5.0, 9.2, 2.9, canvasTex(920, 290, (x, w, h) => { x.fillStyle = '#2c6448'; x.fillRect(0, 0, w, h); x.fillStyle = '#efe8d2'; x.textAlign = 'center';
    x.font = 'bold 40px Georgia, serif'; x.fillText('World Famous', w/2, 58); x.font = 'bold 58px Georgia, serif'; x.fillText('Big Dean’s “Muscle In” Cafe', w/2, 150);
    x.font = 'bold 40px Georgia, serif'; x.fillText('FOOD', w*.5, 250); x.fillText('SOFT DRINKS', w*.8, 250); }, false));
  // the awning with its scalloped edge
  { const aw = bx(F - 1.6, F - .3, 42.3, 51.7, 3.3, 3.42, GN); aw.rotation.z = -.22; aw.position.y += .05;
    card(F - 1.62, 47, 2.95, 9.4, .42, canvasTex(940, 42, (x, w, h) => { x.fillStyle = '#2c6448'; x.fillRect(0, 0, w, 14); for (let i = 0; i < w; i += 40){ x.beginPath(); x.arc(i + 20, 14, 20, 0, Math.PI); x.fill(); } x.fillStyle = '#efe8d2'; x.fillRect(0, 12, w, 3); }, false)); }
  // the screened front: wood posts and rails, dark screens, the open door
  for (const t of [42.5, 44.6, 46.2, 47.8, 49.4, 51.5]) bx(F - .5, F - .3, t - .1, t + .1, 0, 3.2, WD);
  bx(F - .45, F - .3, 42.5, 51.5, .9, 1.0, WD); bx(F - .45, F - .3, 42.5, 51.5, 3.0, 3.2, WD);
  bx(F - .36, F - .3, 42.6, 51.4, 0, 3.0, 0x2a2d2a); bx(F - .4, F - .32, 46.3, 47.7, 0, 2.6, 0x15110e);
  // the patio: picnic tables, heaters, the surfboard, planters and the octagon sign
  for (const t of [43.6, 47.0, 50.4]){ const s = 267.6; bx(s - .4, s + .4, t - .95, t + .95, .7, .76, 0x5e9a72); bx(s - .05, s + .05, t - .8, t - .7, 0, .7, 0xb48a5c); bx(s - .05, s + .05, t + .7, t + .8, 0, .7, 0xb48a5c);
    for (const d of [-.72, .72]){ bx(s + d - .14, s + d + .14, t - .95, t + .95, .42, .47, 0x5e9a72); bx(s + d - .04, s + d + .04, t - .1, t + .1, 0, .42, 0xb48a5c); } }
  for (const t of [42.0, 52.0]){ cyl(265.6, t, 0, .9, .3, .26, 0x2b2b2b); cyl(265.6, t, .9, 2.2, .04, .04, 0x8c8f91, 6); cyl(265.6, t, 2.2, 2.45, .55, .12, 0x8c8f91, 16); }
  bx(269.25, 269.35, 42.55, 43.15, 0, 2.3, 0x3a8fd0); bx(269.2, 269.25, 42.8, 42.9, .2, 2.1, 0xf2f2ee);
  bx(266.2, 269.6, 41.5, 42.1, 0, .55, 0x7a5236); bx(266.3, 269.5, 41.6, 42.0, .55, .75, 0x4f7f3e);
  cyl(268.4, 51.3, 0, 1.6, .04, .04, 0x8c8f91, 6);
  { const tx = canvasTex(256, 256, (x, w, h) => { x.fillStyle = '#efe8d2'; x.beginPath(); for (let i = 0; i < 8; i++){ const a = Math.PI/8 + i*Math.PI/4; x.lineTo(w/2 + 126*Math.cos(a), h/2 + 126*Math.sin(a)); } x.fill();
      x.fillStyle = '#2c6448'; x.beginPath(); for (let i = 0; i < 8; i++){ const a = Math.PI/8 + i*Math.PI/4; x.lineTo(w/2 + 116*Math.cos(a), h/2 + 116*Math.sin(a)); } x.fill();
      x.fillStyle = '#efe8d2'; x.textAlign = 'center'; x.font = 'bold 28px sans-serif'; x.fillText('CHILDREN', w/2, 100); x.fillText('WELCOME', w/2, 132); x.font = 'bold 40px sans-serif'; x.fillText('OPEN', w/2, 182); }, false);
    card(268.36, 51.3, 1.95, .95, .95, tx); card(268.44, 51.3, 1.95, .95, .95, tx, true); }
  g.add(grp); mergeStatic(grp); }

export function buildOFWRow(g, P3){ const grp = new THREE.Group(), M = {}, mat = (hex, r = .85, m = 0) => M[hex + ':' + r + ':' + m] || (M[hex + ':' + r + ':' + m] = std(hex, r, m));
  const G = landH(266, 25) - .1, WH = 0xf4f2ec, DK = 0x2b3035, SH = 0x6e5440, F = t => t < 23.4 ? 272.0 : 271.4;
  const bx = (a, b, c, d, y0, y1, hex) => { const me = new THREE.Mesh(new THREE.BoxGeometry(Math.abs(b - a), y1 - y0, Math.abs(d - c)), mat(hex)); me.position.set(...P3((a + b)/2, (c + d)/2, G + (y0 + y1)/2)); grp.add(me); return me; };
  const front = (t0, t1, yb, yp, hex) => { const w = t1 - t0, sh = new THREE.Shape(); sh.moveTo(0, 0); sh.lineTo(w, 0); sh.lineTo(w, yb); if (yp > yb){ sh.lineTo(w*.62, yb); sh.lineTo(w*.62, yb + .5); sh.lineTo(w/2, yp); sh.lineTo(w*.38, yb + .5); sh.lineTo(w*.38, yb); } sh.lineTo(0, yb); sh.lineTo(0, 0);
    const me = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: .3, bevelEnabled: false }), mat(hex)); me.rotation.y = -Math.PI/2; me.position.set(...P3(F(t0) + .02, t0, G)); grp.add(me); };
  const win = (t, y0, y1, w, shut) => { const s = F(t) - .3; bx(s - .08, s, t - w/2 - .12, t + w/2 + .12, y0 - .12, y1 + .12, WH); bx(s - .12, s - .04, t - w/2, t + w/2, y0, y1, DK); bx(s - .14, s - .08, t - .03, t + .03, y0, y1, WH);
    if (shut) for (const d of [-1, 1]) bx(s - .12, s - .02, t + d*(w/2 + .45) - .3, t + d*(w/2 + .45) + .3, y0, y1, WH); };
  const shop = (t0, t1, sign) => { const s = F(t0) - .3; bx(s - .06, s, t0 + .3, t1 - .3, .1, 2.9, DK); bx(s - .1, s, t0 + .4, t1 - .4, 3.0, 3.55, sign);
    const pr = bx(s - 1.3, s, t0, t1, 3.6, 3.75, SH); pr.rotation.z = -.35; };
  // from the pier south
  front(12.8, 16.6, 6.0, 0, 0x8f7fc6); bx(F(13) - .34, F(13) - .3, 12.8, 16.6, 5.6, 6.0, 0x4fa39a); win(14.7, 4.0, 5.3, 1.6); shop(12.8, 16.6, 0x4fa39a);
  front(16.6, 22.4, 6.4, 8.9, 0xdb8fbf); for (const t of [18.3, 20.7]) win(t, 4.1, 5.7, 1.1); win(19.5, 6.9, 7.8, .5); shop(16.6, 22.4, 0xf0e3c4);
  front(22.4, 27.6, 7.6, 0, 0xf1dc8a); for (const t of [22.4, 27.0]){ bx(F(23) - .5, F(23) - .3, t, t + .6, 0, 9.2, WH); bx(F(23) - .6, F(23) - .25, t - .05, t + .65, 9.2, 9.45, WH); }
  for (const t of [24.2, 25.8]) win(t, 4.2, 5.8, .9, false); bx(F(23) - .42, F(23) - .3, 23.0, 27.0, 6.6, 6.8, WH); shop(22.4, 27.6, 0xf4f2ec);
  front(27.6, 36.4, 7.4, 10.6, 0x8a7ccf); win(30.6, 4.4, 6.4, 1.4, true); win(33.6, 4.4, 6.4, 1.4, true); win(32.0, 8.0, 9.3, .5); bx(F(30) - .42, F(30) - .3, 29.0, 35.2, 4.2, 4.32, WH); shop(27.6, 36.4, 0x9a5db0);
  front(36.4, 38.2, 6.8, 0, 0xf2f2ee); bx(F(37) - .36, F(37) - .3, 36.4, 38.2, 5.4, 6.2, 0x4f86c6);
  g.add(grp); mergeStatic(grp); }

export function buildLots(g, P3, parkBatchedCar){ lotInit(); const grp = new THREE.Group(), R = mulberry(311), lines = [], cars = [], lights = [], drive = [], quad = (out, a, b, w, y) => { const L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, n = [-(b[1] - a[1])/L*w/2, (b[0] - a[0])/L*w/2], V = (q, k) => P3(q[0] + n[0]*k, q[1] + n[1]*k, landH(q[0] + n[0]*k, q[1] + n[1]*k) + y), A = V(a, 1), B = V(a, -1), C = V(b, 1), D = V(b, -1); out.push(...A, ...C, ...B, ...B, ...C, ...D); };
  for (const L of LOTS){ if (!L.q) continue; const [s0, t0, s1, t1] = L.box, alongT = t1 - t0 > s1 - s0, W = alongT ? s1 - s0 : t1 - t0, U1 = alongT ? t1 - t0 : s1 - s0, at = (u, v) => alongT ? [s1 - v, t0 + u] : [s0 + u, t0 + v], rows = [];   // (u: along the lot, v: across it, from PCH's side)
    const free = p => inPoly(L.q, p[0], p[1]) && !overNear(p[0], p[1], 3) && !bldAt(p[0], p[1]) && !L.drv.some(d => Math.abs(p[1] - d[1]) < 6 && p[0] > d[0] - 9);
    rows.push([.7, 5.7, 1]); let v = 5.7; while (v < W){ if (W - v >= 6.2 + 10 + 5.4){ rows.push([v + 6.2, v + 11.2, -1], [v + 11.2, v + 16.2, 1]); lights.push([L, v + 11.2, at, U1]); v += 16.2; } else { if (W - v >= 11.2) rows.push([W - 5.6, W - .6, -1]); break; } }
    for (const [a, b, d] of rows) for (let u = 2; u < U1 - 5; u += 3.1){ const p = at(u + (d > 0 ? 0 : 2.7), a), q = at(u + (d > 0 ? 2.7 : 0), b), c = at(u + 1.55 + 1.35, (a + b)/2); if (!free(p) || !free(q)) continue; quad(lines, p, q, .11, .085); const e = at(u + 3.1 + (d > 0 ? 0 : 2.7), a), f = at(u + 3.1 + (d > 0 ? 2.7 : 0), b);
      if (cars.length < 110 && R() < (L.car || .22) && free(c) && free(e) && free(f)) cars.push([c, p, q, R()]); }
    for (const [a, t, b] of L.drv) for (let s = a - 1; s < b; s += 1.5) quad(drive, [s, t], [Math.min(b + .3, s + 1.5), t], 8, .16); }
  const add = (pos, m, po) => { if (!pos.length) return; const ge = new THREE.BufferGeometry(); ge.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); ge.computeVertexNormals(); m.side = THREE.DoubleSide; m.polygonOffset = true; m.polygonOffsetFactor = m.polygonOffsetUnits = -po; const me = new THREE.Mesh(ge, m); me.receiveShadow = true; grp.add(me); };
  add(lines, new THREE.MeshBasicMaterial({ color: 0xdededa }), 6); add(drive, std(0x55585d, .95), 5);
  // Use the coast-wide vehicle renderer. Older open tabs can still load
  // this module with the original two-argument API.
  if (parkBatchedCar){
    cars.forEach(([[s, t], a, b, r], i) => {
      const [x, y] = landXY(s, t), [x1, y1] = landXY(...a), [x2, y2] = landXY(...b);
      const ang = Math.atan2(y2 - y1, x2 - x1) + (r < .3 ? Math.PI : 0), h = landH(s, t) + .06;
      const hs = Math.abs(Math.cos(ang))*1.7 + .5, ht = Math.abs(Math.sin(ang))*1.7 + .5;
      parkBatchedCar(x, y, ang, h, pickW(VEH_MIX, (r*11.3 + i*.19) % 1), pickW(VEH_COLORS, r),
        [s - hs, t - ht, s + hs, t + ht, h + 1.5]);
    });
  } else { const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e3 = new THREE.Euler(0, 0, 0, 'YXZ'), v = new THREE.Vector3(), one = new THREE.Vector3(1, 1, 1), c = new THREE.Color(), byType = new Map();
    cars.forEach((item, idx) => { const tp = pickW(VEH_MIX, (item[3]*11.3 + idx*.19) % 1); (byType.get(tp) || byType.set(tp, []).get(tp)).push(item); });
    for (const [tp, list] of byType){
      const G = carGeo(tp), paintM = CAR_MAT.paint.clone(); paintM.color.set(0xffffff);
      const sets = [[G.paint, paintM], [G.dark, CAR_MAT.dark], [G.lights, CAR_MAT.lights], [G.wheels, CAR_MAT.wheel]].map(([geo, mat]) => { const im = new THREE.InstancedMesh(geo, mat, list.length); im.castShadow = true; grp.add(im); return im; });
      list.forEach(([[s, t], a, b, r], i) => { const [x, y] = landXY(s, t), [x1, y1] = landXY(...a), [x2, y2] = landXY(...b), ang = Math.atan2(y2 - y1, x2 - x1) + (r < .3 ? Math.PI : 0), h = landH(s, t) + .06, col = pickW(VEH_COLORS, r);
        e3.set(0, -ang, 0); q.setFromEuler(e3); m4.compose(v.set(x*U, h, y*U), q, one); for (const im of sets) im.setMatrixAt(i, m4); sets[0].setColorAt(i, c.setHex(col));
        const hs = Math.abs(Math.cos(ang))*1.7 + .5, ht = Math.abs(Math.sin(ang))*1.7 + .5, box = [s - hs, t - ht, s + hs, t + ht, h + 1.5]; LAND_BOXES.push(box);
        parked.push({ x, y, ang, h, color: col, type: tp, model: { removeFromParent(){ m4.makeScale(0, 0, 0); for (const im of sets){ im.setMatrixAt(i, m4); im.instanceMatrix.needsUpdate = true; } const k = LAND_BOXES.indexOf(box); if (k >= 0) LAND_BOXES.splice(k, 1); } } }); });
      for (const im of sets){ im.instanceMatrix.needsUpdate = true; im.computeBoundingSphere(); } if (sets[0].instanceColor) sets[0].instanceColor.needsUpdate = true; } }
  const spots = []; for (const [L, v, at, U1] of lights) for (let u = 16; u < U1 - 6; u += 42){ const p = at(u, v); if (inPoly(L.q, p[0], p[1]) && !overNear(p[0], p[1], 3) && !bldAt(p[0], p[1])) spots.push(p); }
  const st = new THREE.Group(), grey = std(0x9aa0a3, .5, .4), conc = std(0xc9c4b8, .9), put = (ge, m, s, t, y, ry = 0) => { const me = new THREE.Mesh(ge, m); me.position.set(...P3(s, t, landH(s, t) + y)); me.rotation.y = ry; st.add(me); return me; };
  const base = new THREE.CylinderGeometry(.28, .4, 1, 10), pole = new THREE.CylinderGeometry(.07, .1, 8.4, 8), arm = new THREE.BoxGeometry(1.7, .1, .28);
  spots.forEach(([s, t], i) => { put(base, conc, s, t, .5); put(pole, grey, s, t, 5.1); put(arm, grey, s - .8, t, 9.3); if (i % 4 === 1) for (const ry of [Math.PI/2, -Math.PI/2]) put(new THREE.PlaneGeometry(1, .7), new THREE.MeshBasicMaterial({ map: labelTex('EXIT →', '#1f3f8f', '#ffffff', 256, 180, 84) }), s + Math.sign(ry)*.14, t, 2.4, ry); });
  for (const L of LOTS) if (L.n && L.drv.length){ const [, t, b] = L.drv[0], s = b - 2.6, z = t + 5.2; put(new THREE.CylinderGeometry(.05, .05, 3, 6), grey, s, z, 1.5);   // LOT _ NORTH, facing both ways along PCH
    for (const ry of [0, Math.PI]){ put(new THREE.PlaneGeometry(1.7, .62), new THREE.MeshBasicMaterial({ map: labelTex('LOT ' + L.n + ' NORTH', '#2457a8', '#ffffff', 512, 186, 92) }), s, z + (ry ? -.07 : .07), 2.75, ry); put(new THREE.PlaneGeometry(1.7, .5), new THREE.MeshBasicMaterial({ map: labelTex('Public Parking', '#2457a8', '#ffffff', 512, 150, 78) }), s, z + (ry ? -.07 : .07), 2.18, ry); } }
  mergeStatic(st); grp.add(st); g.add(grp); }

export function buildClockTower(g, P3){ const grp = new THREE.Group(), M = {}, mat = (hex, r = .8, m = 0) => M[hex + ':' + r + ':' + m] || (M[hex + ':' + r + ':' + m] = std(hex, r, m));
  const H = OCEAN_HOTELS.find(h => h.name === 'clocktower'), [s0, t0, s1, t1] = H.box, b = CITY.bldgs.find(b => Math.abs(b.box[0] - s0) < 1.5 && Math.abs(b.box[1] - t0) < 1.5); if (!b) return;
  const base = b.base, W = 0xf1ece0, D = 0x8e8c84, GR = 0x161718, top = b.top - b.base, sc = (s0 + s1)/2, f1 = t1;   // (the front faces Santa Monica Blvd, toward bigger t)
  const bx = (a0, a1, c0, c1, y0, y1, hex, m) => { const me = new THREE.Mesh(new THREE.BoxGeometry(a1 - a0, y1 - y0, c1 - c0), m || mat(hex)); me.position.set(...P3((a0 + a1)/2, (c0 + c1)/2, base + (y0 + y1)/2)); grp.add(me); return me; };
  bx(s0 + .5, s1 - .3, f1, f1 + .12, 0, 4.2, GR, mat(GR, .25, .3)); bx(s1 - .3, s1 + .12, t0 + 1, f1, 0, 4.2, GR, mat(GR, .25, .3));   // black granite at the street
  for (let s = s0 + 1.2; s < s1 - 1; s += 2.55){ bx(s - .45, s + .45, f1, f1 + .4, 4.2, H.ht + .6, W); for (const d of [-.25, 0, .25]) bx(s + d - .06, s + d + .06, f1 + .4, f1 + .46, 4.6, H.ht + .2, 0xe4ded0); }   // fluted piers up the front
  for (let s = s0 + 1.65; s < s1 - 1.6; s += 2.55) for (let y = 5; y < H.ht - 1; y += 3.3){ bx(s, s + 1.65, f1, f1 + .1, y - .5, y + 2.8, 0xe9e3d5); bx(s + .3, s + 1.35, f1 + .08, f1 + .14, y, y + 1.9, 0x2b3640, mat(0x2b3640, .25, .4)); bx(s + .3, s + 1.35, f1 + .08, f1 + .13, y + 2, y + 2.5, D); }   // windows with dark spandrels between the piers
  for (let t = t0 + 1.5; t < f1 - 1; t += 2.8){ bx(s1, s1 + .35, t - .4, t + .4, 4.2, H.ht + .6, W); bx(s1 - .05, s1 + .1, t + .5, t + 2.2, 5, H.ht - 1, 0x2b3640, mat(0x2b3640, .25, .4)); }   // the side toward 3rd St
  const T = [[s0 + 1.5, s1 - 1.5, t0 + 9, f1 - 3, H.ht, H.ht + 4.5], [sc - 4, sc + 4, f1 - 13, f1 - 5, H.ht + 4.5, top - 6], [sc - 3.2, sc + 3.2, f1 - 12.2, f1 - 5.8, top - 6, top - 1.5], [sc - 1.8, sc + 1.8, f1 - 10.8, f1 - 7.2, top - 1.5, top + .6]];   // the top steps in to the slim clock tower
  for (const [a0, a1, c0, c1, y0, y1] of T){ bx(a0, a1, c0, c1, y0, y1, W); for (const a of [a0, a1]) for (const c of [c0, c1]) bx(a - .3, a + .3, c - .3, c + .3, y0, y1 + .5, 0xf6f2e8); }
  { const p = new THREE.Mesh(new THREE.ConeGeometry(.5, 3, 4), mat(W)); p.position.set(...P3(sc, f1 - 9, base + top + 2.1)); p.rotation.y = Math.PI/4; grp.add(p); }
  const clock = canvasTex(256, 256, x => { x.fillStyle = '#f4f0e4'; x.fillRect(0, 0, 256, 256); x.fillStyle = '#121212'; x.beginPath(); x.arc(128, 128, 112, 0, TAU); x.fill(); x.fillStyle = '#f4f0e4'; for (let k = 0; k < 12; k++){ const a = k/12*TAU; x.fillRect(128 + Math.sin(a)*92 - 5, 128 - Math.cos(a)*92 - 9, 10, 18); }
    x.strokeStyle = '#f4f0e4'; x.lineCap = 'round'; x.lineWidth = 10; x.beginPath(); x.moveTo(128, 128); x.lineTo(128 + 50, 128 - 30); x.stroke(); x.lineWidth = 7; x.beginPath(); x.moveTo(128, 128); x.lineTo(128 - 10, 128 - 85); x.stroke(); }, false);
  { const [a0, a1, c0, c1, y0, y1] = T[1], yc = y1 - 3, cm = new THREE.MeshBasicMaterial({ map: clock }), cs = (a0 + a1)/2, ct = (c0 + c1)/2;   // a clock on each side
    for (const [s, t, ry] of [[cs, c1 + .03, 0], [cs, c0 - .03, Math.PI], [a1 + .03, ct, Math.PI/2], [a0 - .03, ct, -Math.PI/2]]){ const c = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 3.4), cm); c.position.set(...P3(s, t, base + yc)); c.rotation.y = ry; grp.add(c); } }
  // The Misfit: the maroon blade sign at the corner, and black awnings along the street
  { const bl = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 6.6), new THREE.MeshBasicMaterial({ side: THREE.DoubleSide, map: canvasTex(128, 768, x => { x.fillStyle = '#6e1f2a'; x.fillRect(0, 0, 128, 768); x.textAlign = 'center'; x.fillStyle = '#ffd36b'; x.font = 'italic bold 44px Georgia, serif'; x.fillText('The', 64, 70); x.font = 'bold 70px Georgia, serif'; [...'MISFIT'].forEach((ch, i) => x.fillText(ch, 64, 160 + i*78)); x.fillStyle = '#ff3a3a'; x.font = 'bold 26px sans-serif'; x.fillText('GOOD FOOD', 64, 670); x.fillText('FULLY', 64, 702); x.fillText('LICENSED', 64, 734); }, false) }));
    bl.position.set(...P3(s1 - .6, f1 + 1.1, base + 7.6)); bl.rotation.y = Math.PI/2; grp.add(bl); bx(s1 - .65, s1 - .55, f1, f1 + .6, 7, 7.1, 0x333333); }
  for (const [a, c] of [[s0 + 1, s0 + 6], [s0 + 7.5, s0 + 12.5]]){ const aw = new THREE.Mesh(new THREE.BoxGeometry(c - a, .08, 1.4), mat(0x151515, .7)); aw.position.set(...P3((a + c)/2, f1 + .75, base + 3.6)); aw.rotation.x = -.35; grp.add(aw); }
  g.add(grp); mergeStatic(grp); }

export function buildSMBlvd(g, P3){ const grp = new THREE.Group(), M = {}, mat = (hex, r = .8, m = 0) => M[hex + ':' + r + ':' + m] || (M[hex + ':' + r + ':' + m] = std(hex, r, m)), H = n => OCEAN_HOTELS.find(h => h.name === n);
  const bx = (a0, a1, c0, c1, y0, y1, hex, base, m) => { const me = new THREE.Mesh(new THREE.BoxGeometry(a1 - a0, y1 - y0, c1 - c0), m || mat(hex)); me.position.set(...P3((a0 + a1)/2, (c0 + c1)/2, base + (y0 + y1)/2)); grp.add(me); return me; };
  const sign = (w, h, draw, s, t, y, ry, double) => { const me = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ side: double ? THREE.DoubleSide : THREE.FrontSide, map: canvasTex(512, Math.round(512*h/w), draw, false) })); me.position.set(...P3(s, t, y)); me.rotation.y = ry; grp.add(me); return me; };
  { const [s0, , s1] = H('shoepalace').box, f = -404.5, base = landH(570, f - 2), C = 0xe9dcc0, C2 = 0xd9c7a2, O = 0xcfb98f, a = 562.5, b = 575;   // (its front faces the street, toward smaller t)
    bx(a, b, f - .3, f, 0, 15.6, C, base); for (const s of [a, b - .9]) bx(s, s + .9, f - .7, f, 0, 16.4, O, base);   // the tall ornate bay, framed in carved pilasters
    for (let k = 0; k < 6; k++) bx(a + 1 + k*1.95, a + 1.7 + k*1.95, f - .55, f - .3, 13.6, 15.6 + (k % 2)*.6, O, base);   // (a crest of ornament along its top)
    for (const s of [a + .3, b - .6]) { const fn = new THREE.Mesh(new THREE.ConeGeometry(.28, 1.4, 6), mat(O)); fn.position.set(...P3(s + .15, f - .4, base + 17.1)); grp.add(fn); }
    const c = (a + b)/2; bx(c - 2, c + 2, f - .5, f - .3, 6.3, 12.4, O, base); bx(c - 1.5, c + 1.5, f - .55, f - .45, 6.6, 10.6, 0x31404a, base, mat(0x31404a, .3, .3));   // the big window and its carved surround
    { const ar = new THREE.Mesh(new THREE.CircleGeometry(1.5, 16, 0, Math.PI), mat(0x31404a, .3, .3)); ar.position.set(...P3(c, f - .56, base + 10.6)); ar.rotation.y = Math.PI; grp.add(ar); }
    bx(c - 2, c + 2, f - 1.3, f - .3, 6.2, 6.35, 0x262626, base); for (let s = c - 1.9; s <= c + 1.9; s += .32) bx(s, s + .04, f - 1.3, f - 1.26, 6.35, 7.2, 0x262626, base); bx(c - 2, c + 2, f - 1.32, f - 1.26, 7.15, 7.22, 0x262626, base);   // the iron balcony
    for (const s of [a + 1.5, b - 2.7]) bx(s, s + 1.2, f - .45, f - .3, 7, 9.2, 0x31404a, base, mat(0x31404a, .3, .3));
    for (let y = 5; y < 15; y += .9) for (const s of [a + .2, b - .7]){ bx(s - .1, s + .6, f - .95, f - .7, y, y + .45, 0xd8c39a, base); }   // (the carved blocks stacked up the pilasters)
    for (let s = c - 2.3; s <= c + 1.9; s += .6){ bx(s, s + .4, f - .75, f - .5, 12.4, 12.9, 0xd8c39a, base); bx(s + .1, s + .3, f - .75, f - .5, 5.6, 6.1, 0xd8c39a, base); }   // (and round the big window)
    for (const s of [c - 2.6, c + 2.1]) bx(s, s + .5, f - .8, f - .3, 6.2, 12.9, 0xd8c39a, base);
    const tile = canvasTex(64, 64, x => { const C = ['#2f6f9f', '#e8c34a', '#2f8f6f', '#f4efe2']; for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++){ x.fillStyle = C[(i + j) % 4]; x.fillRect(i*16, j*16, 16, 16); x.fillStyle = '#b8452f'; x.beginPath(); x.arc(i*16 + 8, j*16 + 8, 3, 0, TAU); x.fill(); } });
    tile.wrapS = tile.wrapT = THREE.RepeatWrapping; tile.repeat.set(3, 1); bx(a + .9, a + 3.2, f - .36, f - .3, 0, 2.4, 0, base, new THREE.MeshStandardMaterial({ map: tile, roughness: .4 })); bx(b - 3.2, b - .9, f - .36, f - .3, 0, 2.4, 0, base, new THREE.MeshStandardMaterial({ map: tile, roughness: .4 }));   // painted tiles at the foot
    bx(a - 6, a, f + .2, f + 7, 12.3, 12.5, 0xb5532f, base); { const r = new THREE.Mesh(new THREE.BoxGeometry(6, .2, 7), mat(0xb5532f)); r.position.set(...P3(a - 3, f + 3.5, base + 13.4)); r.rotation.x = .3; grp.add(r); }   // the red tile roof over the side bay
    bx(c - 3.5, c + 3.5, f - 1.8, f - .3, 3.5, 4.4, 0x151515, base); sign(6.6, .62, x => { x.fillStyle = '#151515'; x.fillRect(0, 0, 512, 48); x.fillStyle = '#ff2a3a'; x.font = 'bold 34px sans-serif'; x.textAlign = 'center'; x.fillText('SP  SHOE PALACE', 256, 36); }, c, f - 1.82, base + 3.95, Math.PI);   // the black marquee
    sign(.9, 5.6, x => { x.fillStyle = '#1c1c1c'; x.fillRect(0, 0, 512, 3186); x.fillStyle = '#ff2a3a'; x.font = 'bold 300px sans-serif'; x.textAlign = 'center'; [...'SHOE'].forEach((ch, i) => x.fillText(ch, 256, 380 + i*330)); x.font = 'bold 190px sans-serif'; [...'PALACE'].forEach((ch, i) => x.fillText(ch, 256, 1760 + i*230)); }, a - .2, f - .8, base + 8.6, Math.PI/2, true);   // the red blade sign, out from the corner
    for (let s = b + .5; s < s1 - .5; s += 2.8) bx(s, s + 1.6, f - .12, f + .05, 6.5, 8.6, 0x31404a, base, mat(0x31404a, .3, .3));   // the plain front next door: windows, a stepped parapet, the adidas band
    for (const [s, w, h] of [[b + 3, 3, 15], [b + 6, 3, 15.8], [b + 9, 3, 15]]) bx(s, s + w, f - .2, f, 13, h, C2, base); bx(b, s1, f - .25, f, 3.6, 4.5, 0x111111, base); }
  { const [s0, , s1] = H('britannia').box, f = -403.6, base = landH((s0 + s1)/2, f - 2), B = 0x7a6658;
    sign(7, 1.1, x => { x.fillStyle = '#eef0ee'; x.fillRect(0, 0, 512, 80); x.strokeStyle = '#2b3a67'; x.lineWidth = 4; x.strokeRect(4, 4, 504, 72); x.fillStyle = '#2b3a67'; x.font = 'bold 38px Georgia, serif'; x.textAlign = 'center'; x.fillText('Britannia', 256, 38); x.font = '18px Georgia, serif'; x.fillText('British Pub & Restaurant', 256, 64); }, (s0 + s1)/2 + 2, f - .12, base + 5.1, Math.PI);
    { const aw = new THREE.Mesh(new THREE.BoxGeometry(s1 - s0 - 3, .1, 2.2), mat(0xb51f2a, .7)); aw.position.set(...P3((s0 + s1)/2 + 1, f - 1.1, base + 3.5)); aw.rotation.x = .3; grp.add(aw); }   // the red awning
    sign(8, .4, x => { x.fillStyle = '#b51f2a'; x.fillRect(0, 0, 512, 26); x.fillStyle = '#fff'; x.font = 'bold 20px sans-serif'; x.textAlign = 'center'; x.fillText('BRITANNIA BRITISH PUB', 256, 20); }, (s0 + s1)/2 + 1, f - 2.25, base + 3.05, Math.PI);
    for (let s = s0 + .5; s <= s1 - .5; s += 1.1){ bx(s, s + .1, f - 4.6, f - 4.5, 0, .95, 0xf7f7f5, base); } bx(s0 + .5, s1 - .4, f - 4.62, f - 4.48, .7, .82, 0xf7f7f5, base); bx(s0 + .5, s1 - .4, f - 4.62, f - 4.48, .25, .37, 0xf7f7f5, base);   // the white picket patio fence
    for (const s of [s0 + 4, s0 + 10]){ const u = new THREE.Mesh(new THREE.ConeGeometry(1.3, .55, 8), mat(0xf2d230, .7)); u.position.set(...P3(s, f - 2.9, base + 2.6)); grp.add(u); bx(s - .03, s + .03, f - 2.93, f - 2.87, 0, 2.4, 0xdddddd, base); } }
  g.add(grp); mergeStatic(grp); }

export function buildO1299(g, P3){ const grp = new THREE.Group(), W = std(0xefede6, .75), GL = std(0x2a4058, .25, .45), H = n => OCEAN_HOTELS.find(h => h.name === n);
  const bx = (a0, a1, c0, c1, y0, y1, m, base) => { const me = new THREE.Mesh(new THREE.BoxGeometry(a1 - a0, y1 - y0, c1 - c0), m); me.position.set(...P3((a0 + a1)/2, (c0 + c1)/2, base + (y0 + y1)/2)); grp.add(me); return me; };
  const A = H('o1299'), [s0, t0, s1, t1] = A.box, bA = CITY.bldgs.find(b => Math.abs(b.box[0] - s0) < 1.5 && Math.abs(b.box[1] - t0) < 1.5); if (!bA) return;
  const base = bA.base, F = 4.04, top = bA.h;
  for (let k = 0; k < 12; k++){ const y0 = k*F, tn = k < 4 ? t0 : t0 + (k - 3)*2.5;   // each floor: the terraces step south as they go up
    if (k >= 4){ bx(s0, s1, tn, t1, y0, y0 + F, W, base); const cap = new THREE.Mesh(new THREE.CylinderGeometry(.55, .55, F, 10), W); cap.position.set(...P3(s0 + .55, tn + .55, base + y0 + F/2)); grp.add(cap); }
    bx(s0 - .06, s0 + .2, tn + .8, t1 - .8, y0 + 1.1, y0 + 3.1, GL, base); bx(s0 + .8, s1 - .8, tn - .06, tn + .2, y0 + 1.1, y0 + 3.1, GL, base);   // the glass ribbons, front and north
    if (k >= 4) bx(s0, s1, tn - 2.5, tn - 2.3, y0, y0 + 1, W, base); }   // (the terrace's white parapet)
  { const B = H('o1299b'), [a0, c0, a1, c1] = B.box, bB = CITY.bldgs.find(b => Math.abs(b.box[0] - a0) < 1.5 && Math.abs(b.box[1] - c0) < 1.5);
    if (bB) for (let k = 0; k < 12; k++){ const y0 = k*F; bx(a0 + .8, a1 - .8, c0 - .06, c0 + .2, y0 + 1.1, y0 + 3.1, GL, bB.base); bx(a0 + .8, a1 - .8, c1 - .2, c1 + .06, y0 + 1.1, y0 + 3.1, GL, bB.base); bx(a1 - .2, a1 + .06, c0 + .8, c1 - .8, y0 + 1.1, y0 + 3.1, GL, bB.base); } }
  g.add(grp); mergeStatic(grp); }

export function buildShore(g, P3){ const H = OCEAN_HOTELS.find(h => h.name === 'shore'), [s0, t0, s1, t1] = H.box, b = CITY.bldgs.find(b => Math.abs(b.box[0] - s0) < 1.5 && Math.abs(b.box[1] - t0) < 1.5); if (!b) return;
  const grp = new THREE.Group(), base = b.base, top = H.ht, Wt = std(0xeceae4, .6), GL = new THREE.MeshStandardMaterial({ color: 0xa9d4e0, roughness: .05, metalness: .2, transparent: true, opacity: .45 }), dark = std(0x2a3540, .3, .3), blue = new THREE.MeshBasicMaterial({ color: 0x4f7dff });
  const bx = (a0, a1, c0, c1, y0, y1, m) => { const me = new THREE.Mesh(new THREE.BoxGeometry(a1 - a0, y1 - y0, c1 - c0), m); me.position.set(...P3((a0 + a1)/2, (c0 + c1)/2, base + (y0 + y1)/2)); grp.add(me); return me; };
  bx(s0 - .05, s0 + .3, t0 + 1, t1 - 1, .3, 3.8, dark);   // the glass lobby
  for (let k = 1; k < 4; k++){ const y = 3.8 + (k - 1)*3.45; bx(s0 - 1.6, s0, t0, t1, y, y + .25, Wt); bx(s0 - 1.55, s0 - 1.5, t0, t1, y + .25, y + 1.3, GL); bx(s0 - .05, s0 + .2, t0 + .5, t1 - .5, y + .25, y + 3.2, dark);   // the balconies: white slabs, glass rails, dark glass behind
    for (let t = t0; t <= t1; t += 4.6) bx(s0 - 1.6, s0, t - .06, t + .06, y + .25, y + 3.45, Wt); }
  bx(s0 - 3.5, s1, t0 - .5, t1 + .5, top, top + .45, Wt);   // the big flat roof, floating out over the front
  { const ft = t0 + 12, fs = s0 + 2, L = 16, W = 9;   // the slanted cut-out frame in the roof, lit blue underneath
    for (const [a0, a1, c0, c1] of [[fs - W/2, fs + W/2, ft - L/2, ft - L/2 + .4], [fs - W/2, fs + W/2, ft + L/2 - .4, ft + L/2], [fs - W/2, fs - W/2 + .4, ft - L/2, ft + L/2], [fs + W/2 - .4, fs + W/2, ft - L/2, ft + L/2]]) bx(a0, a1, c0, c1, top + .45, top + 1.6, Wt);
    bx(fs - W/2 + .4, fs + W/2 - .4, ft - L/2 + .4, ft + L/2 - .4, top - .05, top, blue); bx(s0 - 3.5, s0 - 3.3, t0, t1, top - .3, top, blue); }
  { const sg = new THREE.Mesh(new THREE.PlaneGeometry(6.5, .8), new THREE.MeshBasicMaterial({ transparent: true, map: canvasTex(1024, 126, x => { x.fillStyle = '#e9fff0'; x.shadowColor = '#bfffd8'; x.shadowBlur = 14; x.font = "bold 92px 'Helvetica Neue', Arial, sans-serif"; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('SHORE HOTEL', 512, 66); }, false) }));
    bx(s0 - 2.6, s0, t1 - 16, t1 - 6, 3.4, 3.7, dark); sg.position.set(...P3(s0 - 2.62, t1 - 11, base + 4.2)); sg.rotation.y = -Math.PI/2; grp.add(sg); }
  g.add(grp); mergeStatic(grp); }

export function buildAir(g){ const white = std(0xf4f5f6, .4, .3), grey = std(0x9aa0a6, .5, .3), dark = std(0x30363c, .5), red = std(0xd32f2f, .5), blue = std(0x1f4fa8, .5);
  const box = (grp, w, h, d, m, x, y, z, rz = 0) => { const me = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); me.position.set(x, y, z); me.rotation.z = rz; grp.add(me); return me; };
  const jet = () => { const a = new THREE.Group(), body = new THREE.Mesh(new THREE.CylinderGeometry(1.9, 1.9, 38, 12), white); body.rotation.z = Math.PI/2; a.add(body);
    const nose = new THREE.Mesh(new THREE.SphereGeometry(1.9, 12, 8), white); nose.scale.x = 2; nose.position.x = 19; a.add(nose); box(a, 7, .4, 34, white, -1, -.6, 0); box(a, 4, .3, 12, white, -16, .6, 0); box(a, 5, 7, .4, blue, -16, 4, 0, -.35);
    for (const z of [-6, 6]){ const e = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.1, 4.5, 10), grey); e.rotation.z = Math.PI/2; e.position.set(1, -1.8, z); a.add(e); } a.scale.setScalar(1); return a; };
  const prop = () => { const a = new THREE.Group(); box(a, 7.5, 1.3, 1.2, white, 0, 0, 0); box(a, 1.4, .15, 11, white, .8, .55, 0); box(a, 1.2, .1, 3.6, white, -3.4, .3, 0); box(a, 1.2, 1.4, .1, red, -3.4, .9, 0); box(a, 1.6, .7, 1.1, dark, 1.2, .6, 0);
    const pr = box(a, .08, 2, .2, dark, 3.8, 0, 0); a.userData.pr = pr; return a; };
  const heli = () => { const a = new THREE.Group(), body = new THREE.Mesh(new THREE.SphereGeometry(1.4, 12, 10), std(0x1d2a3a, .35, .4)); body.scale.set(1.6, 1, 1); a.add(body); box(a, 5.5, .35, .35, std(0x1d2a3a, .35, .4), -4, .3, 0); box(a, .1, 1.3, .1, dark, -6.6, .7, 0);
    const glass = new THREE.Mesh(new THREE.SphereGeometry(1.2, 12, 8, 0, Math.PI), new THREE.MeshStandardMaterial({ color: 0x9fc7d8, roughness: .1, metalness: .3 })); glass.rotation.y = -Math.PI/2; glass.position.set(.8, .15, 0); a.add(glass);
    const rot = new THREE.Group(); rot.position.y = 1.6; a.add(rot); for (let k = 0; k < 2; k++){ const bl = new THREE.Mesh(new THREE.BoxGeometry(10, .05, .3), dark); bl.rotation.y = k*Math.PI/2; rot.add(bl); } a.userData.rot = rot;
    for (const z of [-.9, .9]) box(a, 3.2, .08, .08, grey, 0, -1.3, z); return a; };
  const P = (s, t, h) => { const [x, z] = landXY(s, t); return new THREE.Vector3(x*U, h, z*U); };
  for (let k = 0; k < 3; k++){ const m = jet(); g.add(m); AIR.list.push({ m, kind: 'jet', period: 120, off: k*40, path: [P(600, 3600, 250), P(-1200, 2800, 700), P(-2600, 1600, 1100), P(-3400, 200, 1400)] }); }   // (LAX departures, out over the bay)
  for (let k = 0; k < 2; k++){ const m = prop(); g.add(m); AIR.list.push({ m, kind: 'prop', period: 210, off: k*105, path: [P(3400, 900, 60), P(1800, 700, 330), P(-600, 300, 520), P(-3200, -400, 700)] }); }   // (Santa Monica Airport, west over town and out to sea)
  { const m = heli(); g.add(m); AIR.list.push({ m, kind: 'heli', period: 300, off: 0, path: [P(-120, -2400, 150), P(-160, -800, 140), P(-140, 0, 150), P(-150, 1500, 150), P(-120, 3200, 160), P(-150, 1500, 150), P(-140, 0, 150), P(-160, -800, 140), P(-120, -2400, 150)] }); }   // (up and down the beach past the pier)
  for (const A of AIR.list){ A.curve = new THREE.CatmullRomCurve3(A.path); A.m.traverse(o => { if (o.isMesh){ o.material = o.material.clone(); o.material.fog = false; } }); } }   // (seen through the sea haze, like real planes against the sky)

export function buildBBB(g){ const r = BBB.route = laneRoute([[AVES.fourth, XST.broadway], [AVES.fourth, XST.smblvd], [AVES.second, XST.smblvd], [AVES.second, XST.broadway], [AVES.fourth, XST.broadway]], 2.8);
  const at = d => { d = ((d % r.L) + r.L) % r.L; const sg = r.segs.find(q => d >= q.at && d <= q.at + q.l) || r.segs[r.segs.length - 1], f = (d - sg.at)/(sg.l || 1); return [lerp(sg.a[0], sg.b[0], f), lerp(sg.a[1], sg.b[1], f), Math.atan2(sg.b[1] - sg.a[1], sg.b[0] - sg.a[0])]; }; BBB.at = at;
  const blue = std(0x3b82e2, .35, .1), roofM = std(0x2f70cc, .4, .1), dark = std(0x182028, .25, .3), metal = std(0xb9bfc4, .4, .6), tire = std(0x1b1d1f, .85), red = std(0xc62f2f, .5);
  const bbbName = (x, X, y) => { x.fillStyle = '#ffffff'; x.textBaseline = 'alphabetic'; x.textAlign = 'left'; for (const [w, f] of [['big', 74], ['blue', 104], ['bus', 62]]){ x.font = `bold ${f}px 'Helvetica Neue', Arial, sans-serif`; x.fillText(w, X, y); X += x.measureText(w).width + 2; } };
  const side = new THREE.MeshBasicMaterial({ transparent: true, map: canvasTex(512, 128, x => { x.clearRect(0, 0, 512, 128); bbbName(x, 30, 100); }, false) });
  const wave = new THREE.MeshStandardMaterial({ transparent: true, roughness: .4, map: canvasTex(1024, 96, x => { x.clearRect(0, 0, 1024, 96); for (const [c, y, a, f, q] of [['#5b9bf0', 34, 20, .0075, 0], ['#79b0f5', 62, 14, .006, 2]]){ x.fillStyle = c; x.beginPath(); x.moveTo(0, 96); for (let k = 0; k <= 1024; k += 8) x.lineTo(k, y + a*Math.sin(k*f + q)); x.lineTo(1024, 96); x.fill(); } }, false) });
  const sign = new THREE.MeshBasicMaterial({ map: canvasTex(512, 80, x => { x.fillStyle = '#111'; x.fillRect(0, 0, 512, 80); x.fillStyle = '#f4f6f2'; x.font = "bold 46px monospace"; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('1  DOWNTOWN SM', 256, 42); }, false) });
  for (let k = 0; k < 2; k++){ const b = new THREE.Group(), add = (geo, m, x, y, z, rx = 0) => { const me = new THREE.Mesh(geo, m); me.position.set(x, y, z); me.rotation.x = rx; b.add(me); return me; };
    add(new THREE.BoxGeometry(12, 2.6, 2.55), blue, 0, 1.75, 0); add(new THREE.BoxGeometry(11.5, .28, 2.2), roofM, -.1, 3.17, 0); add(new THREE.BoxGeometry(12.04, .16, 2.5), dark, 0, .5, 0);   // body, roof, bumpers
    add(new THREE.PlaneGeometry(2.3, 1.45).rotateY(Math.PI/2), dark, 6.02, 1.95, 0);   // (the windshield: dark from outside, and nothing from inside, so riders can look out)
    for (const x of [-3.6, 3.7]) for (const z of [-1.2, 1.2]){ add(new THREE.CylinderGeometry(.62, .62, .2, 18), dark, x, .62, z, Math.PI/2); add(new THREE.CylinderGeometry(.5, .5, .34, 18), tire, x, .5, z, Math.PI/2); add(new THREE.CylinderGeometry(.27, .27, .37, 12), metal, x, .5, z, Math.PI/2); }
    for (const z of [-1.29, 1.29]){ const ry = z < 0 ? Math.PI : 0, put = (w, h, m, x, y, o = 0) => { const q = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m); q.position.set(x, y, z + Math.sign(z)*o); q.rotation.y = ry; b.add(q); };
      for (let q = 0; q < 7; q++){ const x = 2.75 - q*1.16; add(new THREE.BoxGeometry(.98, 1.0, .04), dark, x, 2.08, z); add(new THREE.BoxGeometry(.98, .04, .06), metal, x, 2.32, z); } add(new THREE.BoxGeometry(.8, 1.05, .04), dark, 5.1, 2.05, z);
      put(11.9, .8, wave, 0, .98, -.002); put(2.9, .72, side, -2.7, 2.93, .012); }
    for (const x of [4.15, -1.35]) add(new THREE.BoxGeometry(1.05, 2.15, .05), dark, x, 1.62, 1.3);   // the doors, on the curb side
    for (const z of [-.95, .95]){ add(new THREE.BoxGeometry(.05, .16, .26), metal, 6.03, .88, z); add(new THREE.BoxGeometry(.05, .3, .12), red, -6.02, 1.2, z); }
    add(new THREE.BoxGeometry(.5, .04, 1.9), metal, 6.35, .62, 0); for (const z of [-.5, .5]){ add(new THREE.TorusGeometry(.3, .025, 6, 18), tire, 6.38, .97, z).rotation.y = Math.PI/2; }   // the rack, and a bike on it
    for (const [y0, z0, y1, z1] of [[.97, -.5, 1.32, -.2], [1.32, -.2, 1.3, .3], [1.3, .3, .97, .5], [1.3, .3, .95, 0], [.95, 0, 1.32, -.2], [.95, 0, .97, -.5]]) add(new THREE.BoxGeometry(.035, .035, Math.hypot(y1 - y0, z1 - z0)), red, 6.38, (y0 + y1)/2, (z0 + z1)/2, -Math.atan2(y1 - y0, z1 - z0));
    const fs = new THREE.Mesh(new THREE.PlaneGeometry(2, .3), sign); fs.position.set(6.05, 2.84, 0); fs.rotation.y = Math.PI/2; b.add(fs);
    mergeStatic(b); g.add(b); BBB.buses.push({ m: b, d: k*r.L/2, v: 0, wait: 0, ang: null }); }   // (merged into a few meshes while still at the origin; the bus moves as one)
  const near = (sv, t) => { let best = 0, bd = 1e9; for (let q = 0; q < 2000; q++){ const d = q/2000*r.L, [a, c] = at(d), e = Math.hypot(a - sv, c - t); if (e < bd){ bd = e; best = d; } } return best; };
  for (const [sv, t] of [[AVES.fourth + 4, -300], [600, XST.smblvd - 4], [AVES.second - 4, -300]]){ const d = near(sv, t), [ps, pt, h] = at(d), nx = -Math.sin(h), ny = Math.cos(h), qs = ps + nx*3.4, qt = pt + ny*3.4;   // the stops: a blue sign on a pole at the curb
    BBB.stops.push(d); (BBB.stopPos || (BBB.stopPos = [])).push({ s: qs, t: qt, d }); const p = new THREE.Group(), pole = new THREE.Mesh(new THREE.CylinderGeometry(.05, .05, 3, 6), std(0x666666, .5)); pole.position.y = 1.5; p.add(pole);
    const sg = new THREE.Mesh(new THREE.PlaneGeometry(.8, .8), new THREE.MeshBasicMaterial({ side: THREE.DoubleSide, map: canvasTex(128, 128, x => { x.fillStyle = '#1f5fbf'; x.fillRect(0, 0, 128, 128); x.fillStyle = '#fff'; x.font = "bold 22px sans-serif"; x.textAlign = 'center'; x.fillText('BIG BLUE', 64, 46); x.fillText('BUS', 64, 72); x.font = "40px sans-serif"; x.fillText('🚌', 64, 114); }, false) })); sg.position.y = 2.75; p.add(sg);
    const [x, y] = landXY(qs, qt); p.position.set(x*U, landH(qs, qt), y*U); g.add(p); } }
/* 1401-1407 Abbot Kinney Blvd at California Ave, Venice (1925; long home of Abbot's Habit cafe, Abbot's Pizza at the east end), from the
   Commons photo "Abbot's Habit - Flickr - peterme.jpg" (about 2005) and OSM's footprint and shop nodes: two storeys of tan brick with little
   red tile squares set round the upstairs windows and along the top, teal window frames, a dark green awning along the cafe, shopfronts,
   a pipe railing round the roof. The generic box is skipped (CAMOB). (Guesses: today's shops (the cafe has changed hands, so no names are
   put up), the window count, the California Ave side and the back) */
export function buildAbbotHabit(g, P3){ const grp = new THREE.Group(), M = {}, mat = (hex, r = .8, m = 0) => M[hex + ':' + r + ':' + m] || (M[hex + ':' + r + ':' + m] = std(hex, r, m));
  const V = [[1033.3, 3514.7], [1046.4, 3538.6], [1059.6, 3531.4], [1045.9, 3507.9]], G = landH(1040, 3520) - .05, H = 7.6;
  const brick = canvasTex(128, 128, (x, w, h) => { x.fillStyle = '#c9a26c'; x.fillRect(0, 0, w, h); const r = mulberry(11); for (let y = 0; y < h; y += 8) for (let k = -1; k < 5; k++){ const bx0 = k*32 + ((y/8) % 2)*16; x.fillStyle = r() < .5 ? '#c19861' : '#d2ad78'; x.fillRect(bx0 + 1, y + 1, 30, 6); }
    x.fillStyle = 'rgba(120,95,60,.5)'; for (let y = 0; y < h; y += 8) x.fillRect(0, y, w, 1); });
  const bm = (w, h) => { const t = brick.clone(); t.needsUpdate = true; t.repeat.set(Math.max(1, Math.round(w/2.4)), Math.max(1, Math.round(h/2.4))); return new THREE.MeshStandardMaterial({ map: t, roughness: .95 }); };
  const wall = (a, c) => { const A = new THREE.Vector3(...P3(a[0], a[1], G)), C = new THREE.Vector3(...P3(c[0], c[1], G)), al = C.clone().sub(A), L = al.length(); al.normalize(); const out = new THREE.Vector3(-al.z, 0, al.x), ry = Math.atan2(out.x, out.z);
    const add = (ge, m, u, y, o) => { const me = new THREE.Mesh(ge, typeof m === 'number' ? mat(m) : m); me.position.copy(A).addScaledVector(al, u).addScaledVector(out, o); me.position.y += y; me.rotation.y = ry; grp.add(me); return me; };
    return { L, add, box: (u0, u1, y0, y1, m, d = .1, o = 0) => add(new THREE.BoxGeometry(u1 - u0, y1 - y0, d), m, (u0 + u1)/2, (y0 + y1)/2, o + d/2) }; };
  // the body: a box turned to the street
  { const c = V.reduce((q, v) => [q[0] + v[0]/4, q[1] + v[1]/4], [0, 0]), A = new THREE.Vector3(...P3(V[0][0], V[0][1], 0)), B = new THREE.Vector3(...P3(V[1][0], V[1][1], 0)), D = new THREE.Vector3(...P3(V[3][0], V[3][1], 0));
    const L = A.distanceTo(B), W = A.distanceTo(D), me = new THREE.Mesh(new THREE.BoxGeometry(L, H + 1, W), bm(L, H)), al = B.clone().sub(A).normalize(); me.position.set(...P3(c[0], c[1], G + (H - 1)/2)); me.rotation.y = Math.atan2(-al.z, al.x); grp.add(me);
    const cap = new THREE.Mesh(new THREE.BoxGeometry(L + .2, .25, W + .2), mat(0xb99460)); cap.position.set(...P3(c[0], c[1], G + H + .1)); cap.rotation.y = me.rotation.y; grp.add(cap); }
  // try both windings so the street walls face out
  const outward = (a, c, inside) => { const A = new THREE.Vector3(...P3(a[0], a[1], 0)), C = new THREE.Vector3(...P3(c[0], c[1], 0)), I = new THREE.Vector3(...P3(inside[0], inside[1], 0)), al = C.clone().sub(A).normalize(); return (I.clone().sub(A)).dot(new THREE.Vector3(-al.z, 0, al.x)) < 0; };
  const face = (a, c, inside) => outward(a, c, inside) ? wall(a, c) : wall(c, a);
  const red = mat(0xa8452f, .7), teal = 0x3c8a84, glass = mat(0x2a3640, .25, .3), F1 = face(V[0], V[1], V[3]), F2 = face(V[3], V[0], V[2]);
  for (const F of [F1, F2]){ const n = Math.max(2, Math.round(F.L/4.4));
    for (let k = 0; k < n; k++){ const u = F.L*(k + .5)/n; F.box(u - .75, u + .75, 4.6, 6.3, teal, .08); F.box(u - .62, u + .62, 4.72, 6.18, glass, .12); F.box(u - .66, u + .66, 5.42, 5.5, 0xf2efe6, .14);
      for (const [du, dy] of [[-1.1, 6.6], [1.1, 6.6], [-1.1, 4.3], [1.1, 4.3], [0, 6.75]]) F.box(u + du - .13, u + du + .13, dy - .13, dy + .13, red, .06); }
    for (let u = .6; u < F.L - .3; u += 1.5) F.box(u - .12, u + .12, H - .5, H - .26, red, .06);
    F.box(0, F.L, 3.55, 3.75, 0xb08c58, .12);
    F.box(.4, F.L - .4, .15, 3.1, glass, .06); for (let u = .4; u <= F.L - .3; u += F.L/Math.max(3, Math.round(F.L/3.3))) F.box(u - .1, u + .1, 0, 3.2, 0x3a3532, .14);
    for (let u = .3; u < F.L; u += 2.2) F.box(u - .03, u + .03, H + .2, H + 1.2, 0x5a5f62, .05, .2); F.box(0, F.L, H + 1.15, H + 1.25, 0x5a5f62, .05, .2); }
  // the cafe's dark green awning along most of Abbot Kinney (west end), a pink-framed shop beside it
  { const L = Math.min(F1.L*.55, 15), aw = F1.add(new THREE.BoxGeometry(L, .08, 1.6), 0x1f5a3c, L/2 + .5, 3.2, .8); aw.rotation.order = 'YXZ'; aw.rotation.x = .3;
    const fr = F1.L*.62; F1.box(fr, fr + 3.6, .1, 3.3, 0xe7b3b8, .1); F1.box(fr + .2, fr + 3.4, .3, 3.0, glass, .14); }
  g.add(grp); mergeStatic(grp); }

/* The Venice-Abbot Kinney Memorial Branch Library (501 S. Venice Blvd, Los Angeles Public Library), from the Commons photo "Venice
   Branch.jpg": pale pink stucco under a low flat roof with a deep eave, a colonnade of fat round columns with teal bands along the
   parking-lot side, teal doors, an open lattice tower of white struts with a little roof at one corner, and the pink stone sign
   "LOS ANGELES PUBLIC LIBRARY / VENICE-ABBOT KINNEY MEMORIAL BRANCH" by the lot. OSM's box is skipped (CAMOB). (Guesses: that the
   colonnade faces the lot on the east side, the tower's corner, the heights, the other sides) */
export function buildVeniceLib(g, P3){ const grp = new THREE.Group(), M = {}, mat = (hex, r = .8, m = 0) => M[hex + ':' + r + ':' + m] || (M[hex + ':' + r + ':' + m] = std(hex, r, m));
  const S0 = 826.8, S1 = 877.4, T0 = 3785.4, T1 = 3820.6, G = landH(880, 3803) - .05, PK = 0xecd9d0, TL = 0x2f7f7c, H = 7.2, F = S1 - 4;
  const bx = (a, b, c, d, y0, y1, hex, m) => { const me = new THREE.Mesh(new THREE.BoxGeometry(Math.abs(b - a), y1 - y0, Math.abs(d - c)), m || mat(hex)); me.position.set(...P3((a + b)/2, (c + d)/2, G + (y0 + y1)/2)); grp.add(me); return me; };
  // the body set back behind the colonnade, the roof slab over both with its eave
  bx(S0, F, T0, T1, -1, H, PK); bx(S0 - .6, S1 + .6, T0 - .6, T1 + .6, H, H + .6, 0xf3e6de); bx(S0 - .3, S1 + .3, T0 - .3, T1 + .3, H + .6, H + 1.4, PK);
  for (let t = T0 + 3; t < T1 - 2; t += 3.4) bx(S0 - .05, S0 + .02, t - .7, t + .7, 2.2, 5.4, 0x3a4650);
  // the colonnade: fat round columns with teal bands, the windows and teal doors behind
  for (let t = T0 + 1.2; t <= T1 - 1.2 + .01; t += (T1 - T0 - 2.4)/7){ const c = new THREE.Mesh(new THREE.CylinderGeometry(.55, .55, H, 16), mat(0xf1e2da)); c.position.set(...P3(S1 - .8, t, G + H/2)); grp.add(c);
    for (const y of [1.2, 4.6]){ const b = new THREE.Mesh(new THREE.CylinderGeometry(.57, .57, .35, 16), mat(TL)); b.position.set(...P3(S1 - .8, t, G + y)); grp.add(b); } }
  for (let t = T0 + 2.5; t < T1 - 2; t += 3.4){ bx(F, F + .06, t - 1.1, t + 1.1, .6, 3.6, 0x3a4650); bx(F, F + .1, t - 1.25, t + 1.25, 3.6, 3.85, TL); }
  bx(F, F + .1, T0 + 15, T0 + 18, 0, 2.8, TL);
  for (const y of [1.2, 4.6]) bx(F, F + .05, T0, T1, y - .15, y + .15, TL);
  // the open lattice tower at the north-east corner
  { const a = S1 - 6, b = S1 - .5, c = T0 - .5, d = T0 + 5, y0 = H + 1.4, y1 = H + 7; for (const s of [a, b]) for (const t of [c, d]) bx(s - .2, s + .2, t - .2, t + .2, 0, y1, 0xf4ece6);
    for (let y = y0 + 1; y < y1; y += 1.4){ bx(a, b, c - .1, c + .1, y, y + .18, 0xf4ece6); bx(a, b, d - .1, d + .1, y, y + .18, 0xf4ece6); bx(a - .1, a + .1, c, d, y, y + .18, 0xf4ece6); bx(b - .1, b + .1, c, d, y, y + .18, 0xf4ece6); }
    for (const [p, q] of [[[a, c], [b, c]], [[a, d], [b, d]]]){ const L = Math.hypot(b - a, 5.6); for (const k of [1, -1]){ const m = new THREE.Mesh(new THREE.BoxGeometry(.15, L, .15), mat(0xf4ece6)); m.position.set(...P3((a + b)/2, p[1], G + y0 + 2.8)); m.rotation.y = 0; grp.add(m); m.rotateOnWorldAxis(new THREE.Vector3(...P3(1, 0, 0)).sub(new THREE.Vector3(...P3(0, 0, 0))).normalize().cross(new THREE.Vector3(0, 1, 0)).normalize(), k*Math.atan2(b - a, 5.6)); } }
    bx(a - .9, b + .9, c - .9, d + .9, y1, y1 + .35, 0xf3e6de); bx(a - .3, b + .3, c - .3, d + .3, y1 + .35, y1 + .9, PK); }
  // the stone sign by the lot
  { const s = S1 + 5, t = T1 - 2; bx(s - .4, s + .4, t - 1.8, t + 1.8, 0, 1.3, 0xc89a8a);
    const lb = labelTex('LOS ANGELES PUBLIC LIBRARY', '#c89a8a', '#4a2a24', 1024, 110, 64); for (const k of [1, -1]){ const pl = new THREE.Mesh(new THREE.PlaneGeometry(3.4, .36), new THREE.MeshBasicMaterial({ map: lb })); pl.position.set(...P3(s + k*.41, t, G + 1.0)); pl.lookAt(new THREE.Vector3(...P3(s + k*10, t, G + 1.0))); grp.add(pl); } }
  g.add(grp); mergeStatic(grp); }

/* The old Venice Branch Library (610 California Ave, Venice; 1930, National Register; now the Vera Davis McClendon Youth and Family
   Center), from the Commons photo "Venice Branch Library (Vera Davis McClendon Youth and Family Center).JPG" (May 2008): white-painted
   brick, a low red tile roof with its edge showing, a tall tan cast-stone door surround with a scrolled top and a crest, a wood door with
   leaded side panes, "VERA DAVIS McCLENDON" on the lintel, tall windows, a ramp with pipe rails up to the door. OSM's box is skipped
   (CAMOB). (Guesses: the door is mid-way along California Ave, the window count, the sides and back) */
export function buildVeraDavis(g, P3){ const grp = new THREE.Group(), M = {}, mat = (hex, r = .8, m = 0) => M[hex + ':' + r + ':' + m] || (M[hex + ':' + r + ':' + m] = std(hex, r, m));
  const S0 = 1101.6, S1 = 1134.0, T0 = 3492.8, T1 = 3519.8, G = landH(1118, 3490) - .05, H = 5.6, TAN = 0xcdb48a, sc = (S0 + S1)/2;
  const bx = (a, b, c, d, y0, y1, hex, m) => { const me = new THREE.Mesh(new THREE.BoxGeometry(Math.abs(b - a), y1 - y0, Math.abs(d - c)), m || mat(hex)); me.position.set(...P3((a + b)/2, (c + d)/2, G + (y0 + y1)/2)); grp.add(me); return me; };
  const brick = canvasTex(64, 64, (x, w, h) => { x.fillStyle = '#f1ede4'; x.fillRect(0, 0, w, h); x.fillStyle = 'rgba(150,140,125,.18)'; for (let y = 0; y < h; y += 8){ x.fillRect(0, y, w, 1); for (let k = 0; k < 3; k++) x.fillRect(((y/8) % 2)*11 + k*22, y, 1, 8); } });
  { const t = brick.clone(); t.needsUpdate = true; t.repeat.set(16, 3); const m = new THREE.MeshStandardMaterial({ map: t, roughness: .95 }); bx(S0, S1, T0, T1, -.5, H, 0, m); }
  bx(S0 - .1, S1 + .1, T0 - .1, T1 + .1, -.5, .6, 0xd9d3c6);
  { const ge = new THREE.ConeGeometry(Math.SQRT1_2, 2.2, 4, 1); ge.rotateY(Math.PI/4); ge.scale(S1 - S0 + 1.2, 1, T1 - T0 + 1.2); const me = new THREE.Mesh(ge, mat(0x9e4e38, .8)); me.position.set(...P3(sc, (T0 + T1)/2, G + H + 1.1)); grp.add(me); }
  bx(S0 - .6, S1 + .6, T0 - .6, T1 + .6, H - .15, H + .05, 0xb4553a);
  // tall windows on the California Ave front and the sides
  const gl = mat(0x34414a, .3, .2);
  for (const s of [S0 + 3, S0 + 7, S0 + 11, S1 - 11, S1 - 7, S1 - 3]){ bx(s - .9, s + .9, T0 - .08, T0, 1.4, 4.5, 0, gl); bx(s - 1, s + 1, T0 - .14, T0, 1.25, 1.4, 0xe4ddcf); bx(s - .03, s + .03, T0 - .12, T0, 1.4, 4.5, 0xf4f1ea); bx(s - .9, s + .9, T0 - .12, T0, 3.4, 3.48, 0xf4f1ea); }
  for (const s of [S0, S1]) for (let t = T0 + 4; t < T1 - 2; t += 4.6) bx(s - .05, s + .05, t - .8, t + .8, 1.4, 4.4, 0, gl);
  // the cast-stone door surround, the door, the name, the crest
  bx(sc - 2.3, sc + 2.3, T0 - .5, T0, .6, 5.2, TAN); bx(sc - 1.6, sc + 1.6, T0 - .55, T0 - .45, 5.2, 6.1, TAN); bx(sc - 2.6, sc + 2.6, T0 - .7, T0 - .3, 3.55, 3.85, 0xbfa57a);
  bx(sc - 1.1, sc + 1.1, T0 - .56, T0 - .5, .6, 3.3, 0x7a5a3a); for (const k of [-1, 1]) bx(sc + k*.55 - .3, sc + k*.55 + .3, T0 - .6, T0 - .56, 1.4, 2.9, 0x3b4248);
  { const pl = new THREE.Mesh(new THREE.PlaneGeometry(4.2, .3), new THREE.MeshBasicMaterial({ map: labelTex('VERA DAVIS McCLENDON', '#cdb48a', '#4a3a24', 1024, 74, 52) })); pl.position.set(...P3(sc, T0 - .72, G + 3.7)); pl.lookAt(new THREE.Vector3(...P3(sc, T0 - 10, G + 3.7))); grp.add(pl); }
  bx(sc - .7, sc + .7, T0 - .58, T0 - .52, 4.2, 5.4, 0x8f7652);
  // the ramp and steps with pipe rails
  bx(sc - 2.2, sc + 2.2, T0 - 2.5, T0 - .5, 0, .6, 0xc9c4b8); const rl = mat(0x9a8a6a, .5, .4);
  for (const k of [-1, 1]){ bx(sc + k*2.2 - .04, sc + k*2.2 + .04, T0 - 6, T0 - .5, 1.3, 1.38, 0, rl); for (const t of [T0 - 6, T0 - 3.5, T0 - 1]) bx(sc + k*2.2 - .04, sc + k*2.2 + .04, t - .04, t + .04, 0, 1.35, 0, rl); }
  g.add(grp); mergeStatic(grp); }

/* Mishkon Tephilo (206 Main St, Venice; the synagogue, 1940s), from the Commons photo "Facade of Mishkon Tephilo Synagogue - Santa
   Monica - Los Angeles - California - USA" (Feb 2019): blue stucco, a deep portico on four big white fluted columns along Main St, a blue
   entablature with round medallions, pointed arched windows with a Star of David in the glass, "MISHKON TEPHILO" in white with a star
   between and "206" under it, white double doors; the back door is on Hampton Drive. OSM's outline is used for the body (skipped from
   the generic pass via CAMOB). (Guesses: the heights, the sides and back, the column count beyond the four in the photo) */
export function buildMishkon(g, P3){ const grp = new THREE.Group(), M = {}, mat = (hex, r = .8, m = 0) => M[hex + ':' + r + ':' + m] || (M[hex + ':' + r + ':' + m] = std(hex, r, m));
  const PL = [[570.4, 2126.6], [569.4, 2112.6], [595.8, 2118], [596.8, 2132.2], [590.4, 2130.8], [589.4, 2145.4], [540.8, 2135.4], [541.4, 2124.6], [539.6, 2124.4], [539.6, 2121.2], [567, 2126.6], [567, 2126]];
  const G = landH(536, 2128) - .05, H = 8.6, BL = 0x56698c, WT = 0xf3f2ee;
  { const sh = new THREE.Shape(PL.map(([s, t]) => { const [x, , z] = P3(s, t, 0); return new THREE.Vector2(x, -z); })), ge = new THREE.ExtrudeGeometry(sh, { depth: H + 1, bevelEnabled: false }); ge.rotateX(-Math.PI/2);
    const me = new THREE.Mesh(ge, mat(BL, .9)); me.position.y = G - 1; grp.add(me); }
  const wall = (a, c) => { const A = new THREE.Vector3(...P3(a[0], a[1], G)), C = new THREE.Vector3(...P3(c[0], c[1], G)), al = C.clone().sub(A), L = al.length(); al.normalize(); const out = new THREE.Vector3(-al.z, 0, al.x), ry = Math.atan2(out.x, out.z);
    const add = (ge, m, u, y, o) => { const me = new THREE.Mesh(ge, typeof m === 'number' ? mat(m) : m); me.position.copy(A).addScaledVector(al, u).addScaledVector(out, o); me.position.y += y; me.rotation.y = ry; grp.add(me); return me; };
    return { L, add, out, box: (u0, u1, y0, y1, m, d = .1, o = 0) => add(new THREE.BoxGeometry(u1 - u0, y1 - y0, d), m, (u0 + u1)/2, (y0 + y1)/2, o + d/2) }; };
  let F = wall([540.8, 2135.4], [539.6, 2121.2]); { const I = new THREE.Vector3(...P3(565, 2130, G)), A = new THREE.Vector3(...P3(540.8, 2135.4, G)); if (I.sub(A).dot(F.out) > 0) F = wall([539.6, 2121.2], [540.8, 2135.4]); }
  const L = F.L, D = 3.2;
  // the portico: entablature, round medallions, four fluted columns
  F.box(-.4, L + .4, H - 1.8, H, BL, D + .4); F.box(-.5, L + .5, H, H + .25, WT, D + .5);
  for (let k = 0; k < 5; k++){ const c = F.add(new THREE.CylinderGeometry(.42, .42, .1, 18), WT, .9 + k*(L - 1.8)/4, H - .9, D + .45); c.rotation.x = Math.PI/2; c.rotation.order = 'YXZ'; }
  const colG = new THREE.CylinderGeometry(.42, .48, H - 1.8, 16);
  for (let k = 0; k < 4; k++){ const u = 1.3 + k*(L - 2.6)/3; F.add(colG, WT, u, (H - 1.8)/2, D - .2); F.add(new THREE.CylinderGeometry(.68, .5, .45, 16), WT, u, H - 2.0, D - .2); F.add(new THREE.CylinderGeometry(.55, .55, .25, 16), WT, u, .12, D - .2); }
  // pointed arched windows with stars, the name, the doors
  const star = canvasTex(64, 96, (x, w, h) => { x.fillStyle = '#f2f2ee'; x.fillRect(0, 0, w, h); x.fillStyle = '#5e6f78'; x.beginPath(); x.moveTo(4, h); x.lineTo(4, 34); x.quadraticCurveTo(6, 8, 32, 3); x.quadraticCurveTo(58, 8, 60, 34); x.lineTo(60, h); x.closePath(); x.fill();
    x.strokeStyle = '#d8d6c8'; x.lineWidth = 2; for (const k of [1, -1]){ x.beginPath(); x.moveTo(32, 26 - k*10); x.lineTo(42, 26 + k*7); x.lineTo(22, 26 + k*7); x.closePath(); x.stroke(); } x.fillStyle = '#f2f2ee'; x.fillRect(30, 40, 4, h - 40); x.fillRect(4, 64, 56, 3); }, true, true);
  const wm = new THREE.MeshStandardMaterial({ map: star, roughness: .4 });
  for (const [u, y] of [[2.4, 4.6], [L/2, 4.9], [L - 2.4, 4.6]]) F.add(new THREE.PlaneGeometry(1.4, 2.1), wm, u, y, .06);
  { const nm = canvasTex(512, 64, (x, w, h) => { x.clearRect(0, 0, w, h); x.fillStyle = '#f4f4f0'; x.font = 'bold 40px serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('MISHKON', 130, 34); x.fillText('TEPHILO', 382, 34);
      x.strokeStyle = '#f4f4f0'; x.lineWidth = 5; for (const k of [1, -1]){ x.beginPath(); x.moveTo(256, 32 - k*26); x.lineTo(278, 32 + k*14); x.lineTo(234, 32 + k*14); x.closePath(); x.stroke(); } }, true, true);
    F.add(new THREE.PlaneGeometry(5.4, .68), new THREE.MeshBasicMaterial({ map: nm, transparent: true }), L/2, 3.25, .06);
    F.add(new THREE.PlaneGeometry(.6, .3), new THREE.MeshBasicMaterial({ map: labelTex('206', null, '#f4f4f0', 128, 64, 44), transparent: true }), L/2, 2.75, .06); }
  for (const u of [L/2 - 1.6, L/2 + 1.6]){ F.box(u - 1.2, u + 1.2, 0, 2.5, WT, .08); F.box(u - .02, u + .02, .1, 2.4, 0xc9c8c2, .1); }
  F.box(-.2, L + .2, -.2, .15, 0xb9b7b0, D + .2);
  g.add(grp); }

/* The middle of Windward Circle, Venice (OSM's "Abbott Kinney Circle", the old lagoon), from the Commons photo "Kinney Plaza in Venice, Los
   Angeles, California, US": a ring of short black bollards with yellow cone tops round the lawn, and in the middle a dark bronze figure on a
   plain concrete plinth. (Guesses: the figure's shape (LAist has described a torso on a plinth here; I couldn't confirm what stands there
   today), the bollard count, the ring's size) */
export function buildKinneyCircle(g, P3){ const grp = new THREE.Group(), C = [509.7, 3383.8], G = landH(C[0], C[1]) - .05, R = 13.8, blk = std(0x1f1f1f, .6), yel = std(0xe0b52a, .6), con = std(0xa9a69e, .9), brz = std(0x2b2a28, .45, .5);
  const put = (ge, m, s, t, y) => { const me = new THREE.Mesh(ge, m); me.position.set(...P3(s, t, G + y)); grp.add(me); return me; };
  for (let k = 0; k < 26; k++){ const a = k*Math.PI*2/26, s = C[0] + R*Math.cos(a), t = C[1] + R*Math.sin(a); put(new THREE.CylinderGeometry(.3, .3, .75, 12), blk, s, t, .375); put(new THREE.ConeGeometry(.31, .28, 12), yel, s, t, .89); }
  put(new THREE.BoxGeometry(1.3, 1.7, 1.3), con, C[0], C[1], .85); put(new THREE.BoxGeometry(1.5, .12, 1.5), con, C[0], C[1], 1.76);
  { const tor = put(new THREE.SphereGeometry(.5, 14, 10), brz, C[0], C[1], 2.55); tor.scale.set(.85, 1.7, .6); tor.rotation.z = .12; }
  { const hp = put(new THREE.SphereGeometry(.42, 12, 8), brz, C[0], C[1], 2.05); hp.scale.set(1.15, .8, .8); }
  { const ar = put(new THREE.CylinderGeometry(.12, .15, 1.1, 8), brz, C[0] + .3, C[1], 3.35); ar.rotation.z = -.5; }
  g.add(grp); }


/* Parking Structure 6, 1431 2nd St (Behnisch Architekten with Studio Jantzen, 2010-2013), from the architect's photos (D. Matthiessen) and
   west elevation: eight levels of open decks behind a screen of folded triangular metal fins, rows of point-down triangles, half white and
   perforated, half folded out and colored from white and pale yellow at the north end to orange and red at the south end; a bright red stair
   zigzags across the 2nd St face in a recess, with a red flight down to the sidewalk at the south end; glass shops and the lobby on the
   ground floor, the car entrance at the north end. (Guesses: the exact heights, the fin count and colors one by one, the stair's exact
   path, and the alley side, which is drawn as plain open decks) */
export function buildPS6(g, P3){ const grp = new THREE.Group(), M = {}, mat = (hex, r = .8, m = 0) => M[hex + ':' + r + ':' + m] || (M[hex + ':' + r + ':' + m] = std(hex, r, m));
  const S0 = 543, S1 = 589, TN = -343, TS = -265, L = TS - TN, D = S1 - S0, G = landH(S0 - 3, TS) - .1, R = mulberry(1431), RED = 0xd42a22;
  const A = new THREE.Vector3(...P3(S0, TN, G)), C = new THREE.Vector3(...P3(S0, TS, G)), al = C.clone().sub(A).normalize(), out = new THREE.Vector3(-al.z, 0, al.x);
  const I = new THREE.Vector3(...P3(S0 - 10, (TN + TS)/2, G)).sub(A), flip = I.dot(out) < 0;
  const fr = new THREE.Group(); if (!flip){ fr.position.copy(A); fr.rotation.y = Math.atan2(out.x, out.z); } else { fr.position.copy(C); fr.rotation.y = Math.atan2(-out.x, -out.z); }
  const U = u => flip ? L - u : u;   // (u: meters from the north end along 2nd St; local x runs the way the frame does)
  const box = (u0, u1, y0, y1, z0, z1, m) => { const me = new THREE.Mesh(new THREE.BoxGeometry(Math.abs(U(u1) - U(u0)), y1 - y0, z1 - z0), typeof m === 'number' ? mat(m) : m); me.position.set((U(u0) + U(u1))/2, (y0 + y1)/2, (z0 + z1)/2); fr.add(me); return me; };
  const LV = [0, 5.6, 8.5, 11.4, 14.3, 17.2, 20.1, 23.0], TOP = 25.6;
  // the decks: a dark open core, concrete slabs, columns along the faces
  box(0, L, -.6, 23, -D + .6, -.6, 0x34373c);
  for (const y of LV.slice(1)) box(0, L, y - .35, y, -D, 0, 0xcfcfca);
  box(0, L, 23, 24.1, -D, -D + .3, 0xcfcfca); box(0, .3, 23, 24.1, -D, 0, 0xcfcfca); box(L - .3, L, 23, 24.1, -D, 0, 0xcfcfca);
  for (let u = 0; u <= L + .01; u += L/9) for (const z of [-.45, -D + .45]) box(Math.max(0, u - .3), Math.min(L, u + .3), -.6, 23, z - .3, z + .3, 0xc4c4bf);
  for (let z = -D + 7; z < -3; z += 9) for (const u of [0, L]) box(u - .3, u + .3, -.6, 23, z - .3, z + .3, 0xc4c4bf);
  // the ground floor: car entrance at the north end, glass shops and lobby, a lime panel, the PUBLIC PARKING band
  box(0, L, 5.25, 5.6, -1.2, .4, 0xb9bab6);
  box(0, 21, -.6, 5.25, -1.0, -.9, 0x9a9b97); for (const [a, b] of [[3, 9.5], [11, 17.5]]) box(a, b, -.6, 3.4, -.95, -.85, 0x141518);
  box(20.4, 22.2, -.6, 5.25, -.9, -.7, 0x9fc63c);
  { const gl = new THREE.MeshStandardMaterial({ color: 0x6f8794, roughness: .15, metalness: .4 }); box(22.2, 66, -.6, 5.2, -1.0, -.94, gl);
    for (let u = 22.2; u <= 66.01; u += 3.4) box(u - .05, u + .05, -.6, 5.2, -.95, -.85, 0x3d4247); box(22.2, 66, 2.8, 2.9, -.95, -.85, 0x3d4247); }
  box(66, L, -.6, 5.25, -1.0, -.9, 0x9a9b97);
  { const sg = new THREE.Mesh(new THREE.PlaneGeometry(9, .8), new THREE.MeshBasicMaterial({ map: labelTex('PUBLIC PARKING', '#3a3d40', '#ffffff', 1024, 92, 64) })); sg.position.set(U(10.5), 4.2, -.84); if (flip) sg.rotation.y = 0; fr.add(sg); }
  // the stair: red parapets zigzagging up the front (lines in u, y), and the recess behind them
  const RUNS = [[[9.7, 17.9], [16.8, 17.9], [40.5, 11.9], [45.6, 11.2]], [[25, 17.5], [32, 17.5], [43.8, 22.4], [54.5, 23.1]], [[66.5, .1], [74, 2.8], [L - .4, 2.8]]];
  const redM = mat(RED, .55);
  for (const run of RUNS) for (let k = 0; k + 1 < run.length; k++){ const [u0, y0] = run[k], [u1, y1] = run[k + 1], du = U(u1) - U(u0), dy = y1 - y0, len = Math.hypot(du, dy);
    const me = new THREE.Mesh(new THREE.BoxGeometry(len + .25, 1.25, .3), redM); me.position.set((U(u0) + U(u1))/2, (y0 + y1)/2 + .55, .85); me.rotation.z = Math.atan2(dy, du); fr.add(me);
    const fl = new THREE.Mesh(new THREE.BoxGeometry(len + .25, .2, 1.6), redM); fl.position.set((U(u0) + U(u1))/2, (y0 + y1)/2 - .1, .05); fl.rotation.z = Math.atan2(dy, du); fr.add(fl); }
  box(72.5, L, 2.8, 4.2, -.9, .9, RED); box(L - 1, L, 0, 2.8, -.9, .9, RED); box(66, 72.5, 23, 25.8, -5, -.5, RED);
  const lineY = (run, u) => { for (let k = 0; k + 1 < run.length; k++){ const [u0, y0] = run[k], [u1, y1] = run[k + 1]; if (u >= u0 && u <= u1) return y0 + (y1 - y0)*(u - u0)/(u1 - u0); } return null; };
  const inRecess = (u, y) => { for (const run of RUNS.slice(0, 2)){ const ly = lineY(run, u); if (ly != null && y > ly - 1.6 && y < ly + 4.2) return true; } return false; };
  // the fins: rows of point-down triangles; one half flat and white, the other folded out and colored
  const W = 1.15, H = 2.62, a = .62, n = Math.floor(L/W), ROWS = 7, y0 = 8.15;
  const tri = pts => { const ge = new THREE.BufferGeometry(); ge.setAttribute('position', new THREE.Float32BufferAttribute(pts.flat(), 3)); ge.computeVertexNormals(); return ge; };
  const flatG = tri([[-W/2, 0, 0], [0, -H, 0], [0, 0, 0], [0, 0, -.02], [0, -H, -.02], [W/2, 0, -.02], [0, -H, -.05], [W, -H, -.05], [W/2, 0, -.05]]), foldG = tri([[0, 0, 0], [0, -H, 0], [W/2*Math.cos(a), 0, W/2*Math.sin(a)]]);
  const spots = []; for (let r = 0; r < ROWS; r++){ const yt = y0 + r*(TOP - y0)/(ROWS - 1) - (r === ROWS - 1 ? 0 : 0); for (let k = 0; k < n; k++){ const u = (k + .5)*L/n; if (!inRecess(u, yt - H/2)) spots.push([u, yt]); } }
  const fm = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: .55, metalness: .25, side: THREE.DoubleSide }), wm = new THREE.MeshStandardMaterial({ color: 0xe6e7e4, roughness: .6, metalness: .3, side: THREE.DoubleSide });
  const fi = new THREE.InstancedMesh(foldG, fm, spots.length), wi = new THREE.InstancedMesh(flatG, wm, spots.length), m4 = new THREE.Matrix4(), col = new THREE.Color();
  const PAL = [0xf3f1ea, 0xf5e6a8, 0xf4cf4a, 0xf0a73a, 0xe8762c, 0xd7472a, 0xc33a2c];
  spots.forEach(([u, y], i) => { m4.makeTranslation(U(u), y, .35); fi.setMatrixAt(i, m4); wi.setMatrixAt(i, m4);
    const p = u/L, w = R(); let c; if (w < .62 - .45*p) c = R() < .08 ? 0xc8d84a : PAL[R() < .5 ? 0 : 1]; else c = PAL[Math.min(6, 1 + Math.floor((p*.75 + R()*.6)*5))]; fi.setColorAt(i, col.setHex(c)); });
  fr.add(fi, wi); grp.add(fr); g.add(grp); }

/* The city's older downtown garages (OpenStreetMap: multi-storey parking, City of Santa Monica): Parking Structure 1 (1234 4th St),
   Parking Structure 2 (1235 2nd St) and Parking Structure 4 (1321 2nd St). They were drawn as office blocks with windows; now they're open
   decks: concrete slabs and parapet bands with dark gaps between, columns, a car entrance and a stair tower on the street side, and a PUBLIC
   PARKING sign with the structure's number. (Guesses: no photos found, so the colors, the parapet heights, where the entrances and stair
   towers are, and the signs are all generic) */
export function buildGarages(g, P3){ const grp = new THREE.Group(), M = {}, mat = (hex, r = .8, m = 0) => M[hex + ':' + r + ':' + m] || (M[hex + ':' + r + ':' + m] = std(hex, r, m));
  const LIST = [{ n: '1', s0: 717.2, s1: 763.0, t0: -755.6, t1: -695.2, h: 17.3, face: 1, ent: .3 }, { n: '2', s0: 544.2, s1: 589.4, t0: -725.4, t1: -664.6, h: 24, face: -1, ent: .6 },
    { n: '4', s0: 543.6, s1: 589.2, t0: -579.4, t1: -518.4, h: 22, face: -1, ent: .4 }];
  for (const P of LIST){ const sF = P.face < 0 ? P.s0 : P.s1, L = P.t1 - P.t0, D = P.s1 - P.s0, G = landH(sF + P.face*3, (P.t0 + P.t1)/2) - .1;
    const A = new THREE.Vector3(...P3(sF, P.t0, G)), C = new THREE.Vector3(...P3(sF, P.t1, G)), al = C.clone().sub(A).normalize(), out = new THREE.Vector3(-al.z, 0, al.x);
    const I = new THREE.Vector3(...P3(sF + P.face*10, (P.t0 + P.t1)/2, G)).sub(A), flip = I.dot(out) < 0;
    const fr = new THREE.Group(); if (!flip){ fr.position.copy(A); fr.rotation.y = Math.atan2(out.x, out.z); } else { fr.position.copy(C); fr.rotation.y = Math.atan2(-out.x, -out.z); }
    const U = u => flip ? L - u : u;
    const box = (u0, u1, y0, y1, z0, z1, m) => { const me = new THREE.Mesh(new THREE.BoxGeometry(Math.abs(U(u1) - U(u0)), y1 - y0, z1 - z0), typeof m === 'number' ? mat(m) : m); me.position.set((U(u0) + U(u1))/2, (y0 + y1)/2, (z0 + z1)/2); fr.add(me); return me; };
    const CON = 0xd8d4c8, top = P.h - 1.2, lv = [0]; for (let y = 3.6; y <= top + .01; y += 2.95) lv.push(y);
    box(0, L, -.8, lv[lv.length - 1], -D + .5, -.5, 0x2e3034);
    for (const y of lv.slice(1)){ box(0, L, y - .3, y, -D, 0, 0xbdbab2); box(0, L, y, y + 1.05, -.22, 0, CON); box(0, L, y, y + 1.05, -D, -D + .22, CON); box(0, .22, y, y + 1.05, -D, 0, CON); box(L - .22, L, y, y + 1.05, -D, 0, CON); }
    for (let k = 0, n = Math.max(2, Math.round(L/8.5)); k <= n; k++){ const u = Math.min(L - .3, Math.max(.3, k*L/n)); for (const z of [-.3, -D + .3]) box(u - .3, u + .3, -.8, lv[lv.length - 1], z - .3, z + .3, 0xcfcbc0); }
    // street side: the car entrance, a solid ground-floor wall, the stair tower, the sign
    const e0 = P.ent*L - 4, e1 = P.ent*L + 4, st0 = P.ent < .5 ? L - 7 : 1, st1 = st0 + 6;
    box(0, e0, -.8, 3.3, -.5, -.3, CON); box(e1, L, -.8, 3.3, -.5, -.3, CON); box(e0, e1, 3.0, 3.6, -.5, -.2, CON);
    box(st0, st1, -.8, P.h + .8, -5, .3, 0xc9c3b4); box(st0 + 1.2, st1 - 1.2, 0, 2.6, .3, .36, 0x3b4248); for (let y = 4.4; y < P.h; y += 2.95) box(st0 + 2.2, st1 - 2.2, y, y + 1.5, .3, .36, 0x6f8794);
    const sg = new THREE.Mesh(new THREE.PlaneGeometry(6.4, 1.1), new THREE.MeshBasicMaterial({ map: labelTex('PUBLIC PARKING  ' + P.n, '#1f4f8f', '#ffffff', 1024, 176, 96) })); sg.position.set(U(P.ent*L), 4.4, .02); fr.add(sg);
    const nb = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 2.6), new THREE.MeshBasicMaterial({ map: labelTex(P.n, '#1f4f8f', '#ffffff', 256, 256, 200) })); nb.position.set(U((st0 + st1)/2), P.h - 2.2, .32); fr.add(nb);
    grp.add(fr); }
  g.add(grp); }

/* The Circle Bar block on Main St, Ocean Park (2922-2932, west side), from Commons photos (Feb 2024 and Apr 2021; see CIRCLEBLK). */
export function buildCircleBar(g, P3){ const grp = new THREE.Group(), sg = new THREE.Group(), M = {}, mat = (hex, r = .85, m = 0) => M[hex + ':' + r + ':' + m] || (M[hex + ':' + r + ':' + m] = std(hex, r, m));
  const G = landH(503, 1915) - .05;
  // a front from its south end A to its north end B: from Main St that's left to right; n points out to the street
  const F = (A, B) => { const L = Math.hypot(B[0] - A[0], B[1] - A[1]), d = [(B[0] - A[0])/L, (B[1] - A[1])/L], n = [-d[1], d[0]]; return { L, at: (u, o) => [A[0] + d[0]*u + n[0]*o, A[1] + d[1]*u + n[1]*o] }; };
  const fR = F([498.6, 1913.2], [498.2, 1905.8]), fC = F([498.8, 1920.8], [498.6, 1913.2]), fG = F([499.4, 1943.8], [498.8, 1920.8]);
  const V = (f, u, o, y) => P3(...f.at(u, o), G + y);
  const q4 = (a, b, c, d, m, to = grp) => { const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute([...a, ...b, ...c, ...a, ...c, ...d], 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 1, 0, 1, 1, 0, 0, 1, 1, 0, 1], 2)); geo.computeVertexNormals(); to.add(new THREE.Mesh(geo, m)); };
  const front = (f, u0, u1, y0, y1, o, m, to) => q4(V(f, u0, o, y0), V(f, u1, o, y0), V(f, u1, o, y1), V(f, u0, o, y1), m, to);
  const tm = (W, Hm, draw) => new THREE.MeshStandardMaterial({ roughness: .9, side: THREE.DoubleSide, map: canvasTex(Math.round(W*64), Math.round(Hm*64), (x, w, h) => draw(x, w, h, w/W, h/Hm), false) });
  const bx = (f, u, y, w, h, o, dep, m, to = grp) => { const P = new THREE.Vector3(...V(f, u - .5, o, 0)), Q = new THREE.Vector3(...V(f, u + .5, o, 0)), k = P.distanceTo(Q), me = new THREE.Mesh(new THREE.BoxGeometry(w*k, h, dep*k), Array.isArray(m) || m.isMaterial ? m : mat(m));
    me.position.set(...V(f, u, o, y + h/2)); me.rotation.y = -Math.atan2(Q.z - P.z, Q.x - P.x); to.add(me); return me; };
  const awn = (f, u0, u1, yw, ye, o, hex) => { const m = Object.assign(mat(hex, .9).clone(), { side: THREE.DoubleSide }); q4(V(f, u0, .2, yw), V(f, u1, .2, yw), V(f, u1, o, ye), V(f, u0, o, ye), m); front(f, u0, u1, ye - .3, ye, o, m); };
  const brick = (x, w, h, k, base, line, y0 = 0, y1 = h) => { x.fillStyle = base; x.fillRect(0, y0, w, y1 - y0); x.fillStyle = line; for (let r = 0, yy = y1; yy > y0; r++, yy -= .085*k){ x.fillRect(0, yy, w, 1); for (let xx = (r % 2)*.11*k; xx < w; xx += .22*k) x.fillRect(xx, yy - .085*k, 1, .085*k); } };
  // the Circle Bar: black tiles over red-painted brick, the double door, two little poster windows, OPEN 9PM-2AM
  front(fC, 0, fC.L, -.3, 4.95, .22, tm(fC.L, 5.25, (x, w, h, k) => { const Y = m => h - (m + .3)*k;
    x.fillStyle = '#1c1c1e'; x.fillRect(0, 0, w, h); x.strokeStyle = '#2e2e31'; x.lineWidth = 2; for (let xx = .2*k; xx < w; xx += .75*k){ x.beginPath(); x.moveTo(xx, Y(4.95)); x.lineTo(xx, Y(2.7)); x.stroke(); } for (const yy of [3.45, 4.2]){ x.beginPath(); x.moveTo(0, Y(yy)); x.lineTo(w, Y(yy)); x.stroke(); }
    brick(x, w, h, k, '#6b2a27', '#521f1d', Y(2.55), Y(-.3)); x.fillStyle = '#111'; x.fillRect(0, Y(2.72), w, .17*k); x.fillRect(w - .5*k, 0, .5*k, h); x.fillRect(0, 0, .12*k, h);
    x.fillStyle = '#18181a'; x.fillRect(2.95*k, Y(2.5), 1.85*k, 2.5*k); x.fillStyle = '#2c2c2f'; x.fillRect(3.87*k, Y(2.5), 2, 2.5*k); x.fillRect(3.6*k, Y(1.25), 3, .3*k); x.fillRect(4.1*k, Y(1.25), 3, .3*k);
    x.fillStyle = '#e8e4da'; x.font = `${Math.round(.2*k)}px Georgia, serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('2926', 3.87*k, Y(2.3));
    for (const [u0, u1, y0, y1] of [[.9, 1.7, .85, 1.95], [5.25, 6.1, .85, 1.85]]){ x.fillStyle = '#0d0d0e'; x.fillRect(u0*k, Y(y1), (u1 - u0)*k, (y1 - y0)*k); x.fillStyle = '#e9d36a'; x.fillRect((u0 + .2)*k, Y(y1 - .2), (u1 - u0 - .4)*k, (y1 - y0 - .4)*k); x.fillStyle = '#2b2b2e'; x.fillRect((u0 + .1)*k, Y(2.45), (u1 - u0 - .2)*k, .4*k); }
    x.fillStyle = '#f2f0ea'; x.font = `bold ${Math.round(.42*k)}px Arial, sans-serif`; x.fillText('OPEN', 1.75*k, Y(3.85)); x.fillText('9PM-2AM', 1.75*k, Y(3.3)); }));
  // the tall yellow CIRCLE sign on its black back, sticking up over the roof, and the white COCKTAILS panel beside it
  bx(fC, 3.8, 2.6, .8, 4.3, .34, .12, 0x141414, sg);
  { const y = tm(.6, 3.7, (x, w, h, k) => { x.fillStyle = '#141414'; x.fillRect(0, 0, w, h); x.fillStyle = '#f2cf1d'; x.fillRect(.05*k, .05*k, w - .1*k, h - .1*k); x.fillStyle = '#141414'; x.font = `bold ${Math.round(.5*k)}px Arial Black, Arial, sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; [...'CIRCLE'].forEach((c, i) => x.fillText(c, w/2, (.38 + i*.58)*k)); }), e = mat(0xf2cf1d, .6);
    bx(fC, 3.8, 2.9, .6, 3.7, .43, .08, [e, e, e, e, y, y], sg); }
  { const c = tm(.3, 2.1, (x, w, h, k) => { x.fillStyle = '#25466e'; x.fillRect(0, 0, w, h); x.fillStyle = '#f4f4f2'; x.fillRect(.03*k, .03*k, w - .06*k, h - .06*k); x.fillStyle = '#2d5d9a'; x.font = `bold ${Math.round(.19*k)}px Arial, sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; [...'COCKTAILS'].forEach((ch, i) => x.fillText(ch, w/2, (.17 + i*.222)*k)); }), e = mat(0xe8e8e4, .7);
    bx(fC, 4.33, 3.9, .3, 2.1, .4, .07, [e, e, e, e, c, c], sg); }
  // 2922-2924: red brick, two black shopfronts (black and maroon awnings), three tall windows under a black awning, a bracketed cornice
  front(fR, 0, fR.L, -.3, 8.0, .22, tm(fR.L, 8.3, (x, w, h, k) => { const Y = m => h - (m + .3)*k; brick(x, w, h, k, '#a5513d', '#8a4030');
    x.fillStyle = '#151516'; x.fillRect(0, Y(3.3), w, 3.6*k); x.fillStyle = '#2a3036'; for (const [u0, u1] of [[.35, 3.45], [3.95, 7.05]]){ x.fillRect(u0*k, Y(2.9), (u1 - u0)*k, 2.5*k); x.fillStyle = '#151516'; x.fillRect((u0 + .9)*k, Y(2.9), .08*k, 2.5*k); x.fillStyle = '#2a3036'; }
    x.fillStyle = '#e6e2d8'; x.font = `${Math.round(.17*k)}px Arial, sans-serif`; x.textAlign = 'center'; x.fillText('2924', .9*k, Y(3.05));
    x.fillStyle = '#7a3a2c'; x.fillRect(0, Y(3.6), w, .3*k); for (const u of [1.4, 3.7, 6.0]){ x.fillStyle = '#f0ebe0'; x.fillRect((u - .55)*k, Y(6.5), 1.1*k, 2.3*k); x.fillStyle = '#1a1c1f'; x.fillRect((u - .47)*k, Y(6.42), .94*k, 2.14*k); x.fillStyle = '#f0ebe0'; x.fillRect((u - .03)*k, Y(6.42), .06*k, 2.14*k); }
    x.fillStyle = '#8f3f30'; for (let u = .3; u < fR.L; u += .62) x.fillRect(u*k, Y(7.35), .3*k, .25*k); }));
  awn(fR, .2, 3.6, 3.15, 2.55, 1.2, 0x161616); awn(fR, 3.8, 7.2, 3.15, 2.55, 1.2, 0x4a1a22); awn(fR, .8, 6.6, 6.95, 6.55, .75, 0x161616);
  bx(fR, fR.L/2, 7.55, fR.L, .45, .35, .7, 0x3a332e); for (let u = .4; u < fR.L; u += 1.1) bx(fR, u, 7.15, .14, .4, .32, .5, 0x3a332e);
  // 2928-2932: dark gray brick, darker piers, black-framed shop windows below and big gridded windows above (2nd Street and MUJI at the north end)
  front(fG, 0, fG.L, -.3, 8.8, .22, tm(fG.L, 9.1, (x, w, h, k) => { const Y = m => h - (m + .3)*k; brick(x, w, h, k, '#4d5054', '#3e4145');
    for (let b = 0; b < 4; b++){ const u0 = b*fG.L/4 + .55, u1 = (b + 1)*fG.L/4 - .55; x.fillStyle = '#121314'; x.fillRect(u0*k, Y(3.5), (u1 - u0)*k, 3.5*k); x.fillStyle = '#39424a'; x.fillRect((u0 + .1)*k, Y(2.8), (u1 - u0 - .2)*k, 2.7*k); x.fillRect((u0 + .1)*k, Y(3.4), (u1 - u0 - .2)*k, .5*k);
      x.fillStyle = '#121314'; for (let i = 1; i < 3; i++) x.fillRect((u0 + (u1 - u0)*i/3)*k - 2, Y(2.8), 4, 2.7*k); x.fillRect(u0*k, Y(8.05), (u1 - u0)*k, 3.75*k); x.fillStyle = '#4a5560';
      for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) x.fillRect((u0 + .08 + i*(u1 - u0 - .16)/4)*k + 2, Y(7.95 - j*1.2), ((u1 - u0 - .16)/4)*k - 4, 1.12*k); x.fillStyle = 'rgba(255,240,200,.18)'; x.fillRect((u0 + .3)*k, Y(7.6), (u1 - u0 - .6)*k, .5*k); } }));
  for (let b = 0; b <= 4; b++) bx(fG, Math.min(Math.max(b*fG.L/4, .35), fG.L - .35), -.3, .7, 9.2, .32, .3, 0x393c40);
  bx(fG, fG.L/2, 8.6, fG.L, .3, .3, .4, 0x393c40);
  { const t = tm(.42, 1.1, (x, w, h, k) => { x.fillStyle = '#7d1d24'; x.fillRect(0, 0, w, h); x.fillStyle = '#fff'; x.font = `bold ${Math.round(.15*k)}px Arial, sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; [...'MUJI'].forEach((c, i) => x.fillText(c, w/2, (.18 + i*.18)*k)); x.font = `${Math.round(.07*k)}px sans-serif`; x.fillText('無印良品', w/2, .95*k); }), e = mat(0x7d1d24);
    bx(fG, fG.L - .35, 2.4, .42, 1.1, .5, .05, [e, e, e, e, t, t], sg); }
  { const t = tm(.8, .8, (x, w, h, k) => { x.fillStyle = '#f7f6f2'; x.fillRect(0, 0, w, h); x.fillStyle = '#d1202f'; x.beginPath(); x.moveTo(.28*k, .12*k); x.lineTo(.52*k, .12*k); x.lineTo(.4*k, .42*k); x.fill(); x.font = `bold ${Math.round(.13*k)}px Arial, sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('2nd STREET', w/2, .6*k); }), e = mat(0xdedbd4);
    bx(fG, fG.L - 1.4, 3.1, .1, .8, .9, .8, [t, t, e, e, e, e], sg); bx(fG, fG.L - 1.4, 3.85, .05, .05, .55, .7, 0x222222, sg); }
  g.add(grp); mergeStatic(grp); g.add(sg); }

/* The Edwin Building, 310-316 Wilshire (see the note by WIL34 in index.html). Wilshire face at t -817.6, looking toward smaller t; from the
   street the alley end (s 711.2) is on the left and the entrance end (s 695.8) on the right. */
export function buildEdwin(g, P3){ const grp = new THREE.Group(), M = {}, mat = (hex, r = .85, m = 0) => M[hex + ':' + r + ':' + m] || (M[hex + ':' + r + ':' + m] = std(hex, r, m));
  const S0 = 695.8, S1 = 711.2, T = -817.6, T1 = -785.4, G = landH(703.5, T - 2) - .05, EV = 8.8, W = S1 - S0, WH = 0xf1ede4, TR = 0xb4b1ab;
  const bx = (s0, s1, t0, t1, y0, y1, hex) => { const me = new THREE.Mesh(new THREE.BoxGeometry(Math.abs(s1 - s0), y1 - y0, Math.abs(t1 - t0)), mat(hex)); me.position.set(...P3((s0 + s1)/2, (t0 + t1)/2, G + (y0 + y1)/2)); grp.add(me); return me; };
  const sAt = u => S1 - u;   // (u = meters from the left end, as seen from Wilshire)
  // the body and the low hip roof over wide eaves
  bx(S0, S1, T, T1, -.3, EV, WH); bx(S0 - .7, S1 + .7, T - .8, T1 + .4, EV - .12, EV + .08, 0xe9e5dc);
  { const ge = new THREE.ConeGeometry((T1 - T + 1.2)/Math.SQRT2, 1.3, 4, 1); ge.rotateY(Math.PI/4); const r = new THREE.Mesh(ge, mat(0x6e5d4d, .95)); r.scale.set((W + 1.4)/(T1 - T + 1.2), 1, 1); r.position.set(...P3((S0 + S1)/2, (T + T1)/2, G + EV + .08 + .65)); grp.add(r); }
  for (let u = .3; u < W; u += .55) bx(sAt(u) - .07, sAt(u) + .07, T - .7, T, EV - .4, EV - .12, 0xe4e0d6);   // (the brackets under the eave)
  // the front: drawn straight from the photo (49 px a meter)
  const ornament = (x, cx, cy, w, h) => { x.fillStyle = '#e9e5dc'; x.fillRect(cx - w/2, cy - h/2, w, h); x.strokeStyle = '#a9a59c'; x.lineWidth = Math.max(2, w*.05); x.strokeRect(cx - w/2 + 3, cy - h/2 + 3, w - 6, h - 6);
    x.beginPath(); x.ellipse(cx, cy - h*.08, w*.22, h*.16, 0, 0, TAU); x.stroke(); x.beginPath(); x.ellipse(cx, cy - h*.08, w*.12, h*.09, 0, 0, TAU); x.stroke();
    for (const sd of [-1, 1]){ for (const f of [.28, -.3]){ x.beginPath(); x.arc(cx + sd*w*.26, cy + h*f, w*.12, 0, TAU*.8); x.stroke(); } x.beginPath(); x.moveTo(cx + sd*w*.1, cy + h*.42); x.quadraticCurveTo(cx + sd*w*.4, cy + h*.1, cx + sd*w*.12, cy - h*.42); x.stroke(); }
    x.fillStyle = '#c9c5bc'; x.beginPath(); x.arc(cx, cy + h*.36, w*.07, 0, TAU); x.fill(); x.beginPath(); x.arc(cx, cy - h*.4, w*.07, 0, TAU); x.fill(); };
  const casement = (x, X0, X1, y0, y1, k) => { x.fillStyle = '#16181b'; x.fillRect(X0, y0, X1 - X0, y1 - y0); x.fillStyle = '#5d6670'; const cw = (X1 - X0 - 3*.06*k)/2, rh = (y1 - y0 - 4*.06*k)/3;
    for (let i = 0; i < 2; i++) for (let j = 0; j < 3; j++) x.fillRect(X0 + .06*k + i*(cw + .06*k), y0 + .06*k + j*(rh + .06*k), cw, rh); x.fillStyle = 'rgba(255,236,200,.25)'; x.fillRect(X0 + .06*k, y0 + .06*k, X1 - X0 - .12*k, rh); };
  const tex = canvasTex(1024, Math.round(1024*EV/W), (x, w, h) => { const k = w/W, Y = m => h - m*k, X = u => u*k;
    x.fillStyle = '#f1ede4'; x.fillRect(0, 0, w, h);
    x.fillStyle = '#e3dfd5'; x.fillRect(0, Y(EV), w, .7*k); x.fillStyle = '#d6d2c9'; for (let u = .2; u < W; u += .3) x.fillRect(X(u), Y(EV - .1), .12*k, .2*k);
    // upstairs: five relief panels and four pairs of black casements
    for (const u of [.5, 4.45, 8.33, 12.2, 14.95]) ornament(x, X(u), Y(6.9), .9*k, 1.9*k);
    for (const [a, b] of [[1.08, 2.25], [2.55, 3.75], [5.0, 6.25], [6.55, 7.75], [8.95, 10.3], [10.5, 11.65], [12.75, 13.35], [13.75, 14.35]]) casement(x, X(a), X(b), Y(7.85), Y(5.9), k);
    x.fillStyle = '#b4b1ab'; x.fillRect(0, Y(5.85), w, .3*k);
    ornament(x, X(.55), Y(5.0), .75*k, .7*k);
    // the shop: the left pier, a cream transom band, black-framed glass, two little piers with lamps, the patio rail with green waves
    x.fillStyle = '#ebe6da'; x.fillRect(X(1.2), Y(4.3), X(11.75) - X(1.2), .9*k); x.fillStyle = '#d8d0bf'; for (const u of [1.3, 4.95, 8.6]) x.fillRect(X(u), Y(4.2), 3.5*k, .7*k);
    x.fillStyle = '#1a1c1f'; x.fillRect(X(1.2), Y(3.4), X(11.75) - X(1.2), 3.4*k); x.fillStyle = '#4a525a'; for (let u = 1.35; u < 11.6; u += 1.2) x.fillRect(X(u), Y(3.3), 1.05*k, 2.0*k);
    x.fillStyle = '#efe9dc'; x.globalAlpha = .55; x.fillRect(X(1.4), Y(3.2), 1.6*k, 1.8*k); x.fillRect(X(3.7), Y(3.2), 1.0*k, 1.8*k); x.globalAlpha = 1;
    x.fillStyle = '#141414'; x.font = `bold ${Math.round(1.6*k)}px Georgia, serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('N', X(2.6), Y(2.3)); x.fillText('V', X(4.4), Y(2.3));
    x.fillStyle = '#f1ede4'; for (const u of [4.35, 8.0]){ x.fillRect(X(u), Y(3.4), .5*k, 3.4*k); x.fillStyle = '#2a2a2a'; x.fillRect(X(u + .12), Y(2.9), .26*k, .4*k); x.fillStyle = '#f1ede4'; }
    x.fillStyle = 'rgba(150,170,150,.55)'; x.fillRect(X(1.2), Y(1.2), X(11.6) - X(1.2), 1.0*k); x.strokeStyle = '#6f8a70'; x.lineWidth = 3; for (let u = 1.3; u < 11.4; u += 1.0){ x.beginPath(); x.moveTo(X(u), Y(.7)); x.bezierCurveTo(X(u + .3), Y(1.1), X(u + .6), Y(.3), X(u + .95), Y(.7)); x.stroke(); }
    x.fillStyle = '#2a2a2a'; for (let u = 1.2; u < 11.7; u += 2.1) x.fillRect(X(u), Y(1.2), .06*k, 1.0*k);
    // the scalloped gray awning
    x.fillStyle = '#a9a7a2'; x.fillRect(X(1.0), Y(4.7), X(11.75) - X(1.0), .25*k); for (let u = 1.0; u < 11.7; u += .45){ x.beginPath(); x.arc(X(u + .225), Y(4.45), .225*k, 0, Math.PI); x.fill(); }
    // the entrance at the west end: a carved surround round a scalloped arch, a black-framed glass door, BIG on the end pier
    x.fillStyle = '#e9e5dc'; x.fillRect(X(11.8), Y(4.4), 3.5*k, 1.85*k); ornament(x, X(12.4), Y(3.45), 1.1*k, 1.7*k); ornament(x, X(14.7), Y(3.45), 1.1*k, 1.7*k); ornament(x, X(13.55), Y(4.0), .7*k, .8*k);
    x.fillStyle = '#16181b'; x.beginPath(); x.moveTo(X(12.85), Y(0)); x.lineTo(X(12.85), Y(2.75)); x.quadraticCurveTo(X(12.95), Y(3.35), X(13.55), Y(3.4)); x.quadraticCurveTo(X(14.15), Y(3.35), X(14.25), Y(2.75)); x.lineTo(X(14.25), Y(0)); x.fill();
    x.fillStyle = '#5d6670'; for (let i = 0; i < 2; i++) for (let j = 0; j < 4; j++) x.fillRect(X(12.98 + i*.65), Y(2.65 - j*.65), .55*k, .55*k);
    x.strokeStyle = '#d8d4cb'; x.lineWidth = .14*k; x.beginPath(); x.moveTo(X(12.7), Y(0)); x.lineTo(X(12.7), Y(2.8)); x.quadraticCurveTo(X(12.85), Y(3.55), X(13.55), Y(3.6)); x.quadraticCurveTo(X(14.25), Y(3.55), X(14.4), Y(2.8)); x.lineTo(X(14.4), Y(0)); x.stroke();
    x.fillStyle = '#1a1a1a'; x.font = `bold ${Math.round(.2*k)}px Arial, sans-serif`; x.fillText('BIG', X(14.95), Y(1.3)); }, false);
  { const pl = new THREE.Mesh(new THREE.PlaneGeometry(W, EV), new THREE.MeshStandardMaterial({ map: tex, roughness: .9 })); pl.position.set(...P3((S0 + S1)/2, T - .03, G + EV/2)); pl.rotation.y = Math.PI; grp.add(pl); }
  // some depth: the sill band, the corbel heads, the shallow bay over the entrance, the awning's top, the piers
  bx(S0, S1, T - .25, T, 5.55, 5.85, TR);
  for (const u of [.5, 4.45, 8.33, 12.2, 14.95]){ bx(sAt(u) - .25, sAt(u) + .25, T - .4, T, 5.2, 5.55, 0xc9c5bc); }
  bx(sAt(15.3), sAt(11.8), T - .35, T, 4.45, 5.55, 0xefebe2); bx(sAt(15.35), sAt(11.75), T - .45, T, 4.35, 4.5, TR);
  bx(sAt(11.75), sAt(1.0), T - .55, T, 4.62, 4.72, 0xa9a7a2); bx(sAt(1.2), sAt(0), T - .15, T, -.3, 4.3, 0xeeeae1);
  { const p = palm(16); p.position.set(...P3(sAt(9.9), T - 2.2, landH(sAt(9.9), T - 2.2))); g.add(p); }
  g.add(grp); mergeStatic(grp); }

/* Main St's ficus trees, Hill St to the Venice line (see MAIN_TREES): a thick pale trunk forking low into spreading limbs under a broad dark dome. */
export function buildMainTrees(instC){ if (!SOUTHP.on || !instC) return; const R = mulberry(2926), f = new THREE.Group(), bark = std(0xa39d92, .9), leaf = std(0x2f5a2a, .85);
  const stick = (r0, r1, a, b) => { const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), c = new THREE.Mesh(new THREE.CylinderGeometry(r1, r0, A.distanceTo(B), 7), bark); c.position.copy(A).add(B).multiplyScalar(.5); c.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), B.sub(A).normalize()); f.add(c); };
  const blob = (r, x, y, z, sy) => { const c = new THREE.Mesh(new THREE.IcosahedronGeometry(r, 1), leaf); c.position.set(x, y, z); c.scale.y = sy; f.add(c); };
  stick(.48, .36, [0, 0, 0], [0, 2.8, 0]); for (const [x, z] of [[2.4, .6], [-1.9, 1.7], [-.6, -2.4], [1.2, -1.6]]) stick(.27, .14, [0, 2.6, 0], [x, 5.4, z]);
  blob(5.6, 0, 7.0, 0, .5); for (const [x, z] of [[3.4, .8], [-3, 1.9], [-.8, -3.5], [2.3, -2.7]]) blob(3.3, x, 6.1, z, .58); blob(3.5, .3, 8.4, -.2, .5);
  const pts = [];
  for (const [s0, t, side] of MAIN_TREES){ let s = null; for (let k = 0; k <= 16; k++){ const q = s0 + side*k*.25; if (!onRoadway(q, t)){ s = q + side*.9; break; } }
    if (s == null || onRoadway(s, t) || onRoadway(s, t - 3.5) || onRoadway(s, t + 3.5) || bldAt(s, t) || bldAt(s + side*.8, t)) continue; pts.push([s, t, .8 + R()*.2, R()*TAU]); addSolid(s, t, .42); }
  if (pts.length) instC(f, pts); }

// 604 Arizona Ave at 6th St (see AZ604): canopy, granite piers, grille door, planters, the window ribbon between ledges, the rooftop box
export function buildAz604(g, P3){ const L = AZ604[0], B = CITY.bldgs.find(b => b.box && Math.abs(b.box[0] - L.s) < 1.2 && Math.abs(b.box[1] - L.t0) < 1.2); if (!B) return;
  const grp = new THREE.Group(), M = {}, mat = (hex, r = .85) => M[hex + ':' + r] || (M[hex + ':' + r] = std(hex, r)), y0 = B.top - B.h, Y = y0 + L.ht, P = B.p;
  const gray = L.c, light = 0xd2d4d2, dark = 0x868a8a, granite = 0x7a3c2f, white = 0xf2f2ee;
  // the two street walls as chains of OSM corners: 6th St (outward -s) and Arizona (outward -t)
  const n = P.length, c0 = P.reduce((m, q, k) => q[0] + q[1] < P[m][0] + P[m][1] ? k : m, 0), walk = (dir, ok) => { const C = [P[c0]]; for (let k = 1; k < n; k++){ const q = P[(c0 + dir*k + n*k) % n]; if (!ok(q)) break; C.push(q); } return C; };
  const dirF = P[(c0 + 1) % n][1] > P[c0][1] + .5 ? 1 : -1, six = walk(dirF, q => q[0] < B.box[0] + 3.2), az = walk(-dirF, q => q[1] < B.box[1] + 3.2);
  const W = (s, t) => P3(s, t, 0);
  // run fn over the parts of the chain between u0 and u1 (metres from the corner): fn(sA, tA, sB, tB, nS, nT, ry, len)
  const run = (C, out, u0, u1, fn) => { let u = 0; for (let k = 0; k < C.length - 1; k++){ const [sa, ta] = C[k], [sb, tb] = C[k + 1], l = Math.hypot(sb - sa, tb - ta); if (l < .05){ continue; }
      const a = Math.max(u0, u), b = Math.min(u1, u + l); if (b > a){ const fa = (a - u)/l, fb = (b - u)/l, ds = (sb - sa)/l, dt = (tb - ta)/l; let nS = -dt, nT = ds; if (nS*out[0] + nT*out[1] < 0){ nS = -nS; nT = -nT; } if (nS*out[0] + nT*out[1] < .5){ u += l; continue; }
        const A = W(sa, ta), N = W(sa + nS, ta + nT), ry = Math.atan2(N[0] - A[0], N[2] - A[2]); fn(sa + (sb - sa)*fa, ta + (tb - ta)*fa, sa + (sb - sa)*fb, ta + (tb - ta)*fb, nS, nT, ry, b - a); }
      u += l; } };
  const len = C => { let u = 0; for (let k = 0; k < C.length - 1; k++) u += Math.hypot(C[k + 1][0] - C[k][0], C[k + 1][1] - C[k][1]); return u; };
  // a box standing out from the wall: off = gap from the wall, dep = depth, between heights h0 and h1 above the base
  const slab = (C, out, u0, u1, off, dep, h0, h1, m) => run(C, out, u0, u1, (sa, ta, sb, tb, nS, nT, ry, l) => { const o = off + dep/2, me = new THREE.Mesh(new THREE.BoxGeometry(l, h1 - h0, dep), typeof m === 'number' ? mat(m) : m);
    me.position.set(...P3((sa + sb)/2 + nS*o, (ta + tb)/2 + nT*o, y0 + (h0 + h1)/2)); me.rotation.y = ry; grp.add(me); });
  const uvs = (geo, nx, ny = 1) => { const a = geo.attributes.uv; for (let i = 0; i < a.count; i++) a.setXY(i, a.getX(i)*nx, a.getY(i)*ny); return geo; };
  const face = (C, out, u0, u1, off, h0, h1, m, pitch) => run(C, out, u0, u1, (sa, ta, sb, tb, nS, nT, ry, l) => { const me = new THREE.Mesh(uvs(new THREE.PlaneGeometry(l, h1 - h0), pitch ? Math.max(1, Math.round(l/pitch)) : 1), m);
    me.position.set(...P3((sa + sb)/2 + nS*off, (ta + tb)/2 + nT*off, y0 + (h0 + h1)/2)); me.rotation.y = ry; grp.add(me); });
  const at = (C, out, u, fn) => run(C, out, u - .01, u + .01, (sa, ta, sb, tb, nS, nT, ry) => fn(sa, ta, nS, nT, ry));
  const O6 = [-1, 0], OA = [0, -1], L6 = len(six), LA = len(az);
  // second floor: white-framed windows, four panes to a frame, in a band between a thin sill ledge and the deep ledge above
  const winTex = canvasTex(256, 128, x => { x.fillStyle = '#c4c6c4'; x.fillRect(0, 0, 256, 128); x.fillStyle = '#f2f2ee'; x.fillRect(14, 10, 228, 112); x.fillStyle = '#3a4650'; for (let k = 0; k < 4; k++) x.fillRect(22 + k*55, 18, 47, 96);
    x.fillStyle = 'rgba(255,255,255,.12)'; for (let k = 0; k < 4; k++) x.fillRect(22 + k*55, 18, 47, 30); });
  const ribbon = canvasTex(64, 128, x => { x.fillStyle = '#f2f2ee'; x.fillRect(0, 0, 64, 128); x.fillStyle = '#3a4650'; x.fillRect(9, 12, 46, 104); x.fillStyle = 'rgba(255,255,255,.12)'; x.fillRect(9, 12, 46, 34); });
  face(six, O6, 1.5, L6 - 1, .04, 5.25, 7.5, new THREE.MeshStandardMaterial({ map: winTex, roughness: .5 }), 5);
  face(az, OA, 1.5, LA - 1, .04, 5.25, 7.5, new THREE.MeshStandardMaterial({ map: ribbon, roughness: .5 }), 1.15);
  for (const [C, O, Ln] of [[six, O6, L6], [az, OA, LA]]){ slab(C, O, 0, Ln, 0, .3, 5.0, 5.2, light); slab(C, O, 0, Ln, 0, .55, 7.55, 7.9, light); slab(C, O, 0, Ln, 0, .12, L.ht - .2, L.ht, light); }
  // the canopy: a thin slab out over the sidewalk, all along Arizona, round the corner and part way down 6th
  const can = 2.5; slab(az, OA, -can, LA, 0, can, 3.55, 3.9, light); slab(six, O6, 0, 30, 0, can, 3.55, 3.9, light);
  slab(az, OA, -can, LA, can - .08, .1, 3.5, 3.95, dark); slab(six, O6, 0, 30, can - .08, .1, 3.5, 3.95, dark);   // (its edge)
  // under it: dark glass shopfronts on Arizona, slim posts, white planters
  face(az, OA, .5, LA - .5, .05, .15, 3.5, mat(0x2b3338, .3));
  for (let u = 4; u < LA - 1; u += 6.5) slab(az, OA, u - .2, u + .2, .06, .4, 0, 3.55, dark);
  // on 6th: red-brown granite piers, the white grille over the glass doors between two of them, framed windows past the canopy
  for (const u of [1.2, 7.6, 15.2, 22.8]) slab(six, O6, u - .8, u + .8, 0, .55, 0, 3.55, mat(granite, .45));
  const grille = canvasTex(256, 256, x => { x.fillStyle = '#2b3338'; x.fillRect(0, 0, 256, 256); x.strokeStyle = '#f2f2ee'; x.lineWidth = 6; for (let k = 0; k <= 256; k += 32){ x.beginPath(); x.moveTo(k, 0); x.lineTo(k, 256); x.stroke(); x.beginPath(); x.moveTo(0, k); x.lineTo(256, k); x.stroke(); } });
  face(six, O6, 8.4, 14.4, .06, .1, 3.5, new THREE.MeshStandardMaterial({ map: grille, roughness: .5 }), 1.6);
  face(six, O6, 2, 6.8, .05, .15, 3.5, mat(0x2b3338, .3)); face(six, O6, 16, 22, .05, .15, 3.5, mat(0x2b3338, .3));
  slab(six, O6, 24, L6, 0, .08, 0, .9, mat(granite, .45));
  const fw = canvasTex(128, 128, x => { x.fillStyle = '#f2f2ee'; x.fillRect(0, 0, 128, 128); x.fillStyle = '#3a4650'; x.fillRect(12, 12, 48, 104); x.fillRect(68, 12, 48, 104); });
  for (let u = 26; u < L6 - 1.5; u += 3.4) face(six, O6, u, u + 1.9, .1, 1.3, 2.9, new THREE.MeshStandardMaterial({ map: fw, roughness: .5 }));
  // planters: white boxes of little shrubs at the curb side of the canopy
  const shrub = mat(0x4f6b3a, .95);
  for (const [C, O, u0, u1] of [[az, OA, 2, LA - 2], [six, O6, 2.5, 6.5], [six, O6, 16.5, 22]]) for (let u = u0; u < u1; u += 2.3) at(C, O, u, (s, t, nS, nT, ry) => { const ps = s + nS*.85, pt = t + nT*.85, gy = landH(ps, pt);
    const bxm = new THREE.Mesh(new THREE.BoxGeometry(1.7, .6, .6), mat(white, .6)); bxm.position.set(...P3(ps, pt, gy + .3)); bxm.rotation.y = ry; grp.add(bxm);
    const sh = new THREE.Mesh(new THREE.BoxGeometry(1.5, .7, .45), shrub); sh.position.set(...P3(ps, pt, gy + .95)); sh.rotation.y = ry; grp.add(sh); });
  // the sign on the 6th St wall over the doors
  at(six, O6, 11.4, (s, t, nS, nT, ry) => { const sg = new THREE.Mesh(new THREE.PlaneGeometry(5.2, .8), new THREE.MeshBasicMaterial({ map: canvasTex(512, 80, x => { x.clearRect(0, 0, 512, 80); x.fillStyle = '#3d4246'; x.font = 'bold 54px Arial, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('ZipRecruiter', 256, 42); }, false, true), transparent: true }));
    sg.position.set(...P3(s + nS*.05, t + nT*.05, y0 + 4.45)); sg.rotation.y = ry; grp.add(sg); });
  // the rooftop: a box set back from both streets with a rail along its front, a few units
  { const s0 = B.box[0] + 12, s1 = B.box[2] - 3, t0 = B.box[1] + 8, t1 = B.box[3] - 6, bx = (a, b, c, d, u0, u1, hex) => { const me = new THREE.Mesh(new THREE.BoxGeometry(b - a, u1 - u0, d - c), mat(hex)); me.position.set(...P3((a + b)/2, (c + d)/2, (u0 + u1)/2)); grp.add(me); };
    bx(s0, s1, t0, t1, Y, Y + 2.8, light); bx(s0, s1, t0, t1, Y + 2.8, Y + 2.95, dark);
    for (const t of [t0 - 3]) { bx(s0 - 4, s1, t - .04, t + .04, Y + 1.05, Y + 1.1, 0x9aa0a4); for (let s = s0 - 4; s <= s1; s += 2) bx(s - .03, s + .03, t - .03, t + .03, Y, Y + 1.1, 0x9aa0a4); }
    bx(s0 - 9, s0 - 5, t1 - 6, t1 - 2, Y, Y + 1.6, 0xb8bbbd); bx(s1 - 6, s1 - 2, t1 + 1, t1 + 4, Y, Y + 1.3, 0xb8bbbd); }
  g.add(grp); mergeStatic(grp); }

// Ye Olde King's Head, 116 Santa Monica Blvd (see KINGS): the front faces Santa Monica Blvd at t0, the tall white end at s0 faces the lot
export function buildKings(g, P3){ const L = KINGS[0], B = CITY.bldgs.find(b => b.box && Math.abs(b.box[0] - L.s) < 1.2 && Math.abs(b.box[1] - L.t0) < 1.2); if (!B) return;
  const grp = new THREE.Group(), M = {}, mat = (hex, r = .85) => M[hex + ':' + r] || (M[hex + ':' + r] = std(hex, r)), y0 = B.top - B.h, Y = y0 + L.ht;
  const [S0, T0, S1] = B.box, F = T0 - .02, white = 0xf1efe8, black = 0x1c1c1e, brick = 0x8a4634, fence = 0x3b3e41, gy = s => landH(s, T0 - .6);
  const bx = (a, b, c, d, u0, u1, m) => { const me = new THREE.Mesh(new THREE.BoxGeometry(Math.abs(b - a), u1 - u0, Math.abs(d - c)), typeof m === 'number' ? mat(m) : m); me.position.set(...P3((a + b)/2, (c + d)/2, (u0 + u1)/2)); grp.add(me); return me; };
  const pic = (s, t, y, w, h, tex, ry = Math.PI, basic = false) => { const me = new THREE.Mesh(new THREE.PlaneGeometry(w, h), basic ? new THREE.MeshBasicMaterial({ map: tex, transparent: true }) : new THREE.MeshStandardMaterial({ map: tex, roughness: .7, transparent: true, alphaTest: .3 })); me.position.set(...P3(s, t, y)); me.rotation.y = ry; grp.add(me); return me; };
  const E = S0 + 3.4, A0 = E, A1 = S1 - .4, lo = Math.min(gy(S0), gy(S1)) - .3, shop = 3.1;   // (the tall white end runs S0..E; the shopfronts are 3.1 m tall)
  // the half-timbered upper floor: black posts, a V of braces in every other bay, top and bottom beams
  const ht = canvasTex(512, 256, x => { x.fillStyle = '#f1efe8'; x.fillRect(0, 0, 512, 256); x.fillStyle = '#1c1c1e'; for (const px of [0, 128, 256, 384]) x.fillRect(px, 0, 18, 256); x.fillRect(0, 0, 512, 16); x.fillRect(0, 240, 512, 16);
    x.strokeStyle = '#1c1c1e'; x.lineWidth = 16; x.beginPath(); x.moveTo(140, 14); x.lineTo(201, 128); x.lineTo(262, 14); x.stroke(); x.fillStyle = 'rgba(0,0,0,.12)'; for (const [px, py] of [[60, 40], [320, 40], [450, 40]]) x.fillRect(px, py, 10, 10); });
  { const w = A1 - A0, me = new THREE.Mesh(new THREE.PlaneGeometry(w, Y - (lo + shop + 1.05)), new THREE.MeshStandardMaterial({ map: ht, roughness: .85 })); const u = me.geometry.attributes.uv; for (let i = 0; i < u.count; i++) u.setX(i, u.getX(i)*w/6.4);
    me.position.set(...P3((A0 + A1)/2, F - .03, (lo + shop + 1.05 + Y)/2)); me.rotation.y = Math.PI; grp.add(me); }
  // the red brick shopfront: big windows, the door with 116, a little window by it
  bx(A0, A1, F - .25, F, lo, lo + shop + 1.05, brick);
  const glass = new THREE.MeshStandardMaterial({ color: 0x1d2a30, roughness: .15, metalness: .2 });
  const win = (a, b, y1 = lo + shop - .2) => bx(a, b, F - .3, F - .26, Math.max(gy(a), gy(b)) + .7, y1, glass);
  win(A0 + .9, A0 + 6.4); win(A0 + 7.1, A0 + 13.6); bx(A0 + 14.2, A0 + 15.6, F - .3, F - .26, gy(A0 + 15) + .05, lo + shop - .3, mat(0x2a1a12, .6)); win(A0 + 16.4, A0 + 21.5); win(A0 + 26, A0 + 33.5); win(A0 + 35, A1 - .8);
  const gold = (txt, w, sz) => canvasTex(1024, 120, x => { x.clearRect(0, 0, 1024, 120); x.font = `bold ${sz}px Georgia, "Times New Roman", serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#3a2a08'; x.fillText(txt, 515, 64); x.fillStyle = '#e8c35a'; x.fillText(txt, 512, 60); }, false, true);
  pic(A0 + 7.2, F - .33, gy(A0 + 7) + 2.1, 10, 1.17, gold('YE OLDE KINGS HEAD', 10, 70));
  pic(A0 + 7.2, F - .33, gy(A0 + 7) + 1.45, 5, .6, gold('BRITISH PUB', 5, 70));
  pic(A0 + 15, F - .32, lo + shop - .05, .7, .3, canvasTex(128, 56, x => { x.clearRect(0, 0, 128, 56); x.fillStyle = '#f1efe8'; x.font = 'bold 40px Georgia, serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('116', 64, 30); }, false, true));
  pic(A0 + 13.1, F - .33, gy(A0 + 13) + 2.0, 1.6, .42, canvasTex(256, 64, x => { x.clearRect(0, 0, 256, 64); x.shadowColor = '#ff2a1a'; x.shadowBlur = 12; x.strokeStyle = '#ff5a3c'; x.lineWidth = 5; x.font = 'bold 50px Arial, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.strokeText('DARTS', 128, 34); }, false, true), Math.PI, true);
  // the Shoppe at the 2nd St end: dark green panel sign over its window
  pic(A0 + 34, F - .33, lo + shop + .55, 6.5, .7, canvasTex(1024, 110, x => { x.fillStyle = '#1f3a2a'; x.fillRect(0, 0, 1024, 110); x.strokeStyle = '#c9a54a'; x.lineWidth = 6; x.strokeRect(8, 8, 1008, 94); x.fillStyle = '#f1e7c8'; x.font = 'bold 64px Georgia, serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText("Ye Olde King's Head Shoppe", 512, 58); }, false, true));
  // the black scalloped awning with white trim, the round crest sign at the middle of the pub's
  const aw = canvasTex(512, 128, x => { x.clearRect(0, 0, 512, 128); x.fillStyle = '#1c1c1e'; x.fillRect(0, 0, 512, 96); for (let k = 0; k < 8; k++){ x.beginPath(); x.arc(32 + k*64, 92, 32, 0, Math.PI); x.fill(); } x.strokeStyle = '#f1efe8'; x.lineWidth = 6; for (let k = 0; k < 8; k++){ x.beginPath(); x.arc(32 + k*64, 92, 30, 0, Math.PI); x.stroke(); } });
  { const a = A0 + .3, b = A0 + 31, top = lo + shop + .95, out = 1.5, drop = .9, v = [], uv = [];
    const q = (s0, s1) => { const P = [[s0, F, top], [s1, F, top], [s1, F - out, top - drop], [s0, F - out, top - drop]].map(([s, t, h]) => P3(s, t, h)); v.push(...P[0], ...P[1], ...P[2], ...P[0], ...P[2], ...P[3]); uv.push(0, 1, 1, 1, 1, .78, 0, 1, 1, .78, 0, .78); };
    q(a, b); const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); geo.computeVertexNormals();
    grp.add(new THREE.Mesh(geo, Object.assign(mat(black, .7), { side: THREE.DoubleSide })));
    const n = Math.round((b - a)/1.4), val = new THREE.Mesh(new THREE.PlaneGeometry(b - a, .55), new THREE.MeshStandardMaterial({ map: aw, roughness: .7, transparent: true, alphaTest: .3, side: THREE.DoubleSide }));
    { const u = val.geometry.attributes.uv; for (let i = 0; i < u.count; i++) u.setX(i, u.getX(i)*n/8); } val.position.set(...P3((a + b)/2, F - out - .01, top - drop - .25)); grp.add(val);
    const crest = canvasTex(256, 256, x => { x.clearRect(0, 0, 256, 256); x.fillStyle = '#1c1c1e'; x.beginPath(); x.arc(128, 128, 124, 0, TAU); x.fill(); x.strokeStyle = '#f1efe8'; x.lineWidth = 6; x.beginPath(); x.arc(128, 128, 112, 0, TAU); x.stroke();
      x.fillStyle = '#f1efe8'; x.fillRect(58, 42, 140, 30); x.fillStyle = '#c9a54a'; x.beginPath(); x.arc(128, 122, 30, 0, TAU); x.fill(); x.fillStyle = '#2a55a8'; x.fillRect(92, 150, 36, 34); x.fillStyle = '#b8242a'; x.fillRect(128, 150, 36, 34); x.fillStyle = '#f1efe8'; x.fillRect(58, 192, 140, 26);
      x.fillStyle = '#1c1c1e'; x.font = 'bold 20px Georgia, serif'; x.textAlign = 'center'; x.fillText('YE OLDE', 128, 64); x.fillText("KINGS HEAD", 128, 212); });
    pic(A0 + 13.1, F - out - .05, top - drop + .2, 1.5, 1.5, crest); }
  // the tall white end with the painted pub sign on its front and on its west face, and the three flags on top
  const H2 = Y + 2.6; bx(S0 - .05, E, F - .3, F + 2.4, lo, H2, white); bx(S0 - .1, E + .05, F - .35, F + 2.45, H2, H2 + .15, black);
  const sign = canvasTex(256, 360, x => { x.fillStyle = '#f4f0e4'; x.fillRect(0, 0, 256, 360); x.strokeStyle = '#1c1c1e'; x.lineWidth = 8; x.strokeRect(6, 6, 244, 348); x.fillStyle = '#2b3444'; x.fillRect(16, 16, 224, 240);
    x.fillStyle = '#d8b04a'; x.font = 'bold 26px Georgia, serif'; x.textAlign = 'center'; x.fillText('EDWARD III', 128, 46); x.fillStyle = '#e8d2b8'; x.beginPath(); x.ellipse(128, 120, 34, 42, 0, 0, TAU); x.fill(); x.fillStyle = '#b9bcc0'; x.beginPath(); x.arc(128, 96, 36, Math.PI, 0); x.fill(); x.fillStyle = '#d8b04a'; x.fillRect(92, 64, 72, 12);
    x.fillStyle = '#c8b090'; x.beginPath(); x.moveTo(104, 140); x.lineTo(152, 140); x.lineTo(128, 182); x.fill(); x.fillStyle = '#2a55a8'; x.fillRect(40, 186, 88, 70); x.fillStyle = '#b8242a'; x.fillRect(128, 186, 88, 70); x.fillStyle = '#d8b04a'; for (const [px, py] of [[62, 206], [100, 236], [62, 240]]){ x.beginPath(); x.arc(px, py, 8, 0, TAU); x.fill(); } x.fillRect(150, 210, 44, 12);
    x.fillStyle = '#1c1c1e'; x.fillRect(16, 258, 224, 44); x.fillStyle = '#d8b04a'; x.font = 'bold 30px Georgia, serif'; x.fillText('KINGS HEAD', 128, 292); x.fillStyle = '#9a1c1c'; x.font = 'italic bold 32px Georgia, serif'; x.fillText('~British Pub', 128, 340); });
  pic((S0 + E)/2, F - .32, Y + .2, 2.6, 3.6, sign); pic(S0 - .08, F + 1.1, Y + .2, 2.6, 3.6, sign, -Math.PI/2);
  const flag = k => canvasTex(96, 64, x => { if (k === 0){ x.fillStyle = '#1f3f8f'; x.fillRect(0, 0, 96, 64); x.strokeStyle = '#fff'; x.lineWidth = 12; x.beginPath(); x.moveTo(0, 0); x.lineTo(96, 64); x.moveTo(96, 0); x.lineTo(0, 64); x.stroke(); x.strokeStyle = '#c8102e'; x.lineWidth = 4; x.stroke(); x.fillStyle = '#fff'; x.fillRect(0, 24, 96, 16); x.fillRect(40, 0, 16, 64); x.fillStyle = '#c8102e'; x.fillRect(0, 28, 96, 8); x.fillRect(44, 0, 8, 64); }
    else if (k === 1){ x.fillStyle = '#1a5bb5'; x.fillRect(0, 0, 96, 64); x.strokeStyle = '#fff'; x.lineWidth = 11; x.beginPath(); x.moveTo(0, 0); x.lineTo(96, 64); x.moveTo(96, 0); x.lineTo(0, 64); x.stroke(); }
    else { for (let r = 0; r < 13; r++){ x.fillStyle = r % 2 ? '#fff' : '#b22234'; x.fillRect(0, r*64/13, 96, 64/13 + .5); } x.fillStyle = '#3c3b6e'; x.fillRect(0, 0, 40, 34); x.fillStyle = '#fff'; for (let i = 0; i < 5; i++) for (let j = 0; j < 4; j++) x.fillRect(4 + i*8, 4 + j*8, 2, 2); } }, false);
  [S0 + .5, (S0 + E)/2, E - .5].forEach((s, k) => { const pole = new THREE.Mesh(new THREE.CylinderGeometry(.03, .04, 3.2, 6), mat(0xd8d8d4, .4)); pole.position.set(...P3(s, F + 1, H2 + 1.6)); grp.add(pole);
    const fl = new THREE.Mesh(new THREE.PlaneGeometry(1.35, .9), new THREE.MeshStandardMaterial({ map: flag(k), roughness: .8, side: THREE.DoubleSide })); fl.position.set(...P3(s, F + 1.7, H2 + 2.7)); fl.rotation.y = -Math.PI/2; grp.add(fl); });
  // the patios on the sidewalk: dark pickets in front of the big windows with red umbrellas, a red rail by the door
  let curb = 4.2; for (let d = .3; d < 8; d += .25) if (onRoadway((A0 + A1)/2, F - d)){ curb = d; break; }
  const P = Math.min(2.4, curb - 1.1); if (P > .9){ const pa = A0 + .6, pb = A0 + 13.8, ft = F - P;
    bx(pa, pb, ft - .04, ft + .04, gy(pa) + .95, gy(pa) + 1.02, fence); for (let s = pa; s <= pb + .01; s += .16) bx(s - .04, s + .04, ft - .03, ft + .03, gy(s), gy(s) + 1.05, fence);
    for (const s of [pa, pb]) for (let t = ft; t < F - .1; t += .16) bx(s - .03, s + .03, t - .04, t + .04, gy(s), gy(s) + 1.05, fence);
    for (const s of [pa + 3.3, pb - 3.3]){ const y = gy(s); bx(s - .04, s + .04, F - P/2 - .04, F - P/2 + .04, y, y + 2.4, 0x6a6a6a); const um = new THREE.Mesh(new THREE.ConeGeometry(1.5, .55, 8), mat(0xc8302e, .8)); um.position.set(...P3(s, F - P/2, y + 2.35)); grp.add(um);
      for (const ds of [-1.2, 1.2]) { bx(s + ds - .35, s + ds + .35, F - P/2 - .35, F - P/2 + .35, y + 1.02, y + 1.07, 0x3a2a1e); bx(s + ds - .04, s + ds + .04, F - P/2 - .04, F - P/2 + .04, y, y + 1.02, 0x222222); } }
    const ra = A0 + 16.3, rb = A0 + 21.8; bx(ra, rb, ft - .05, ft + .05, gy(ra) + .9, gy(ra) + 1, 0xb8342c); for (const s of [ra, (ra + rb)/2, rb]) bx(s - .05, s + .05, ft - .05, ft + .05, gy(s), gy(s) + 1, 0xb8342c);
    for (const s of [ra, rb]) bx(s - .05, s + .05, ft, F - .2, gy(s) + .9, gy(s) + 1, 0xb8342c); }
  g.add(grp); mergeStatic(grp); }

/* The THIRD STREET PROMENADE surfboard sign in the 1300 block, from a Commons photo (July 2022, looking down the Promenade toward
   Broadway): four tall surfboards (teal, navy, orange, yellow) standing in a raised planter of flowers with a plank front, just north of the
   sauropods' lawn, THIRD STREET across their tops and PROMENADE below in big letters filled with palm leaves.
   (Guesses: the exact spot (from the photo's GPS), its size, whether it's still there; the back of the boards is left plain) */
export function buildPromSurf(g, P3){ const S = 653, T = -532.3, y = landH(S, T), grp = new THREE.Group(), M = {}, mat = (hex, r = .85) => M[hex + ':' + r] || (M[hex + ':' + r] = std(hex, r));
  const bx = (a, b, c, d, u0, u1, hex) => { const me = new THREE.Mesh(new THREE.BoxGeometry(b - a, u1 - u0, d - c), mat(hex)); me.position.set(...P3((a + b)/2, (c + d)/2, (u0 + u1)/2)); grp.add(me); return me; };
  // the planter: a plank front and sides, soil, flowers
  bx(S - 2.3, S + 2.3, T - .75, T + .75, y, y + .55, 0xa98a5e); bx(S - 2.2, S + 2.2, T - .68, T + .68, y + .55, y + .6, 0x4a3a2a);
  for (let k = 0; k < 22; k++){ const fs = S - 2 + (k*0.37 % 4), ft = T - .55 + (k*0.53 % 1.1), f = new THREE.Mesh(new THREE.IcosahedronGeometry(.17, 0), mat([0x7a4fb0, 0xf0c63a, 0x4f8a3a, 0x8a5ec0][k % 4], .9)); f.position.set(...P3(fs, ft, y + .7)); grp.add(f); }
  // the boards: one picture of all four (cut out round their outlines), lettered on the front only
  const W = 1024, H = 900, cols = ['#3aa08c', '#1e2538', '#e85a36', '#f2c230'], bw = 236, gap = 14;
  const draw = lettered => (x) => { x.clearRect(0, 0, W, H); cols.forEach((c, k) => { const cx = bw/2 + k*(bw + gap) + 3; x.fillStyle = c; x.beginPath(); x.ellipse(cx, 300, bw/2, 300, 0, Math.PI, 0); x.lineTo(cx + bw/2, H - 120); x.ellipse(cx, H - 120, bw/2, 120, 0, 0, Math.PI); x.closePath(); x.fill();
      x.strokeStyle = 'rgba(0,0,0,.25)'; x.lineWidth = 3; x.beginPath(); x.moveTo(cx, 20); x.lineTo(cx, H - 10); x.stroke(); });
    if (!lettered) return; x.fillStyle = '#f7f3ea'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = '600 96px "Avenir Next", Arial, sans-serif'; x.fillText('THIRD STREET', W/2, 245);
    x.font = '900 150px "Arial Black", Impact, sans-serif'; x.fillText('PROMENADE', W/2, 395); x.globalCompositeOperation = 'source-atop'; x.strokeStyle = 'rgba(40,60,40,.35)'; x.lineWidth = 5;
    for (let k = 0; k < 26; k++){ const px = 60 + k*37, py = 395 + ((k*29) % 60) - 30; x.beginPath(); x.moveTo(px - 30, py + 40); x.quadraticCurveTo(px, py - 10, px + 30, py - 50); x.stroke(); }
    x.globalCompositeOperation = 'source-over'; };
  const boardW = 3.3, boardH = boardW*H/W;
  for (const [lettered, rot, dt] of [[true, Math.PI, -.03], [false, 0, .03]]){ const me = new THREE.Mesh(new THREE.PlaneGeometry(boardW, boardH), new THREE.MeshStandardMaterial({ map: canvasTex(W, H, draw(lettered), false, lettered), transparent: true, alphaTest: .5, roughness: .45 }));
    me.position.set(...P3(S, T + dt, y + .45 + boardH/2)); me.rotation.y = rot; grp.add(me); }
  addSolid(S - 1.4, T, .8); addSolid(S, T, .8); addSolid(S + 1.4, T, .8);
  g.add(grp); mergeStatic(grp); }

// 501 Santa Monica Blvd at 5th St (see SMB501): the generic box stops under the top floor; the loggias, parapet and mast are built here
export function buildSMB501(g, P3){ const L = SMB501[0], B = CITY.bldgs.find(b => b.box && Math.abs(b.box[0] - L.s) < 1.2 && Math.abs(b.box[1] - L.t0) < 1.2); if (!B) return;
  const grp = new THREE.Group(), M = {}, mat = (hex, r = .85) => M[hex + ':' + r] || (M[hex + ':' + r] = std(hex, r)), y0 = B.top - B.h, [S0, T0, S1, T1] = B.box;
  const white = 0xeceae4, pier = 0x4c5052, metal = 0x5f6366;
  // the two street faces, both measured from the corner: 5th St (outward -s, 5 bays) and Santa Monica Blvd (outward +t, 9 bays)
  const F = [{ d: [0, -1], o: [-1, 0], L: T1 - T0, n: 5 }, { d: [1, 0], o: [0, 1], L: S1 - S0, n: 9 }];
  for (const f of F){ const A = P3(S0, T1, 0), N = P3(S0 + f.o[0], T1 + f.o[1], 0); f.ry = Math.atan2(N[0] - A[0], N[2] - A[2]); f.w = f.L/f.n; }
  const at = (f, u, off, y) => P3(S0 + f.d[0]*u + f.o[0]*off, T1 + f.d[1]*u + f.o[1]*off, y0 + y);
  const uvs = (geo, nx, ny) => { const a = geo.attributes.uv; for (let i = 0; i < a.count; i++) a.setXY(i, a.getX(i)*nx, a.getY(i)*ny); return geo; };
  const plane = (f, u0, u1, off, h0, h1, m, rx = 1, ry = 1) => { const me = new THREE.Mesh(uvs(new THREE.PlaneGeometry(u1 - u0, h1 - h0), rx, ry), m); me.position.set(...at(f, (u0 + u1)/2, off, (h0 + h1)/2)); me.rotation.y = f.ry; grp.add(me); return me; };
  const slab = (f, u0, u1, off, dep, h0, h1, m) => { const me = new THREE.Mesh(new THREE.BoxGeometry(u1 - u0, h1 - h0, dep), typeof m === 'number' ? mat(m) : m); me.position.set(...at(f, (u0 + u1)/2, off + dep/2, (h0 + h1)/2)); me.rotation.y = f.ry; grp.add(me); return me; };
  const boxST = (s0, s1, t0, t1, h0, h1, hex) => { const me = new THREE.Mesh(new THREE.BoxGeometry(s1 - s0, h1 - h0, t1 - t0), mat(hex)); me.position.set(...P3((s0 + s1)/2, (t0 + t1)/2, y0 + (h0 + h1)/2)); me.rotation.y = F[1].ry; grp.add(me); };
  // floors 2 to 6: one dark window per bay, four panes between white mullions, in a flat white wall
  const winTex = canvasTex(256, 256, x => { x.fillStyle = '#eceae4'; x.fillRect(0, 0, 256, 256); x.fillStyle = '#d6d4ce'; x.fillRect(44, 44, 168, 172);
    x.fillStyle = '#26303a'; x.fillRect(50, 50, 156, 160); x.fillStyle = 'rgba(255,255,255,.13)'; x.fillRect(50, 50, 156, 54); x.fillStyle = '#e4e2dc'; for (let k = 1; k < 4; k++) x.fillRect(50 + k*39 - 2, 50, 4, 160); });
  const winM = new THREE.MeshStandardMaterial({ map: winTex, roughness: .45 }), G0 = 5.6, FH = 3.8, TOP5 = G0 + 5*FH;
  for (const f of F){ plane(f, 0, f.L, .04, G0, TOP5, winM, f.n, 5); slab(f, 0, f.L, 0, .12, 5.2, G0, white);
    for (let k = 0; k < 5; k++) slab(f, .3, f.L - .3, .04, .1, G0 + k*FH + .64, G0 + k*FH + .74, 0xdedcd6); }   // (the floor band and the sills)
  // the ground floor: wood slats over glass behind dark gray piers, a pier at every bay line and a wide one at the corner
  const gfTex = canvasTex(256, 256, x => { x.fillStyle = '#2b3236'; x.fillRect(0, 0, 256, 256); x.fillStyle = '#8a6a4c'; x.fillRect(0, 0, 256, 110); x.fillStyle = '#6d5139'; for (let k = 0; k < 256; k += 12) x.fillRect(k, 0, 4, 110);
    x.fillStyle = '#1d2326'; x.fillRect(0, 110, 256, 8); x.fillRect(126, 118, 6, 138); x.fillStyle = 'rgba(255,255,255,.08)'; x.fillRect(0, 118, 256, 40); });
  const gfM = new THREE.MeshStandardMaterial({ map: gfTex, roughness: .6 });
  for (const f of F){ plane(f, 0, f.L, .03, 0, 5.2, gfM, f.n, 1); for (let k = 1; k <= f.n; k++) slab(f, k*f.w - (k === f.n ? .8 : .4), k*f.w - (k === f.n ? 0 : -.4), 0, .4, 0, 5.2, pier); }
  slab(F[1], -.45, .9, -.45, 1.3, 0, 5.2, pier);   // (the corner pier)
  // the top floor: deep loggias, a white pier between each, metal rails, the tall plain parapet
  boxST(S0 + 1.4, S1, T0, T1 - 1.4, TOP5, TOP5 + 3.4, 0x9c9e9f);   // (the loggias' back wall, in shadow)
  const lgTex = canvasTex(128, 128, x => { x.fillStyle = '#9c9e9f'; x.fillRect(0, 0, 128, 128); x.fillStyle = '#2a333b'; x.fillRect(22, 16, 84, 100); x.fillStyle = '#9c9e9f'; x.fillRect(62, 16, 4, 100); });
  const lgM = new THREE.MeshStandardMaterial({ map: lgTex, roughness: .5 });
  for (const f of F){ plane(f, 1.4, f.L, -1.38, TOP5, TOP5 + 3.4, lgM, f.n, 1);
    for (let k = 0; k <= f.n; k++) slab(f, Math.max(0, k*f.w - .45), Math.min(f.L, k*f.w + .45), -1.4, 1.4, TOP5, TOP5 + 3.4, white);
    slab(f, 0, f.L, -1.4, 1.4, TOP5 - .1, TOP5 + .25, white);   // (the loggia floor's edge)
    for (const h of [.55, 1.05]) slab(f, .45, f.L - .45, -.3, .05, TOP5 + .25 + h, TOP5 + .3 + h, metal);
    for (let k = 0; k < f.n; k++) for (const q of [.33, .66]) slab(f, k*f.w + q*f.w - .03, k*f.w + q*f.w + .03, -.3, .05, TOP5 + .25, TOP5 + 1.35, metal); }
  boxST(S0, S1, T0, T1, TOP5 + 3.4, 30.5, white);   // (the parapet)
  boxST(S0 + .2, S1 - .2, T0 + .2, T1 - .2, 30.5, 30.62, 0xb9b8b2);   // (the roof)
  { const ms = new THREE.Mesh(new THREE.CylinderGeometry(.05, .08, 6, 6), mat(metal, .5)); ms.position.set(...P3(S0 + 2, T1 - 2, y0 + 33.5)); grp.add(ms); }   // (the mast; where it stands is a guess)
  // Citibank, on the 5th St side by the corner
  { const tx = canvasTex(512, 128, x => { x.fillStyle = '#24292c'; x.fillRect(0, 0, 512, 128); x.fillStyle = '#f4f4f4'; x.font = '600 78px Helvetica, Arial, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('citibank', 256, 74);
      x.strokeStyle = '#e8262d'; x.lineWidth = 9; x.beginPath(); x.arc(196, 62, 44, Math.PI*1.18, Math.PI*1.82); x.stroke(); }, false, true);
    plane(F[0], 1.4, 4.4, .08, 3.9, 4.65, new THREE.MeshStandardMaterial({ map: tx, roughness: .6 })); }
  g.add(grp); mergeStatic(grp); }
// 429 Santa Monica Blvd at 5th St (see SMB429): the generic box is pulled back under the overhang; the overhang, bands, columns and the 429 are built here
export function buildSMB429(g, P3){ const L = SMB429[0], B = CITY.bldgs.find(b => b.box && Math.abs(b.box[0] - L.s) < 1.2 && Math.abs(b.box[1] - L.t0) < 1.2); if (!B) return;
  const grp = new THREE.Group(), M = {}, mat = (hex, r = .85) => M[hex + ':' + r] || (M[hex + ':' + r] = std(hex, r)), y0 = B.top - B.h, H = B.h, [S0, T0, S1, T1] = B.box, IN = L.inset, OH = 7;
  const white = 0xeef0f0;
  const rot = (sa, ta, ns, nt) => { const A = P3(sa, ta, 0), N = P3(sa + ns, ta + nt, 0); return Math.atan2(N[0] - A[0], N[2] - A[2]); };
  const uvs = (geo, nx, ny) => { const a = geo.attributes.uv; for (let i = 0; i < a.count; i++) a.setXY(i, a.getX(i)*nx, a.getY(i)*ny); return geo; };
  // a flat face from (sa, ta) to (sb, tb), pushed out along (ns, nt)
  const wall = (sa, ta, sb, tb, ns, nt, h0, h1, m, rep = 1) => { const l = Math.hypot(sb - sa, tb - ta), me = new THREE.Mesh(uvs(new THREE.PlaneGeometry(l, h1 - h0), Math.max(1, Math.round(l/rep)), 1), m);
    me.position.set(...P3((sa + sb)/2 + ns*.05, (ta + tb)/2 + nt*.05, y0 + (h0 + h1)/2)); me.rotation.y = rot(sa, ta, ns, nt); grp.add(me); };
  const ryS = rot(S0, T1, 0, 1), boxST = (s0, s1, t0, t1, h0, h1, m) => { const me = new THREE.Mesh(new THREE.BoxGeometry(s1 - s0, h1 - h0, t1 - t0), typeof m === 'number' ? mat(m) : m); me.position.set(...P3((s0 + s1)/2, (t0 + t1)/2, y0 + (h0 + h1)/2)); me.rotation.y = ryS; grp.add(me); };
  // the bands: white panels and black glass ribbons, one 1.5 m panel per tile, from the overhang's edge to the top
  const glass = [[8.6, 10.4], [12.2, 14], [15.8, 17.6], [19.4, 21.2], [23, H - 2.7]], Y = h => (H - h)/(H - OH)*1024;
  const bandTex = canvasTex(128, 1024, x => { x.fillStyle = '#eef0f0'; x.fillRect(0, 0, 128, 1024); x.fillStyle = '#d3d7d9'; x.fillRect(0, 0, 2, 1024); for (let h = OH + .8; h < H; h += .8) x.fillRect(0, Y(h), 128, 2);
    for (const [a, b] of glass){ x.fillStyle = '#121a26'; x.fillRect(0, Y(b), 128, Y(a) - Y(b)); x.fillStyle = 'rgba(160,190,220,.16)'; x.fillRect(0, Y(b), 128, (Y(a) - Y(b))*.35); x.fillStyle = '#3a4452'; x.fillRect(0, Y(b), 3, Y(a) - Y(b)); } });
  const bandM = new THREE.MeshStandardMaterial({ map: bandTex, roughness: .35 });
  boxST(S0, S1, T1 - IN, T1, OH, H, white); boxST(S1 - IN, S1, T0, T1 - IN, OH, H, white);   // (the floors over the overhang)
  wall(S0, T1, S1, T1, 0, 1, OH, H, bandM, 1.5); wall(S1, T1, S1, T0, 1, 0, OH, H, bandM, 1.5);   // (Santa Monica Blvd, 5th St)
  wall(S0, T0, S0, T1, -1, 0, OH, H, bandM, 1.5); wall(S1, T0, S0, T0, 0, -1, OH, H, bandM, 1.5);   // (the west and north walls: a guess)
  for (const [cs, ct, ds, dt] of [[S1, T1, -1, -1], [S0, T1, 1, -1], [S1, T0, -1, 1], [S0, T0, 1, 1]]){ const a = cs + ds*1.1, b = cs - ds*.08, c = ct + dt*1.1, d = ct - dt*.08; boxST(Math.min(a, b), Math.max(a, b), Math.min(c, d), Math.max(c, d), OH, H, white); }   // (the white corner strips)
  boxST(S0 + 1.6, S1 - 8, T1, T1 + .14, 25.3, 25.9, white);   // (the white bar across the top glass, Santa Monica Blvd side only)
  // under the overhang: the lobby's glass and white panels with the mezzanine's glass above, white round columns on stone bases
  const lobTex = canvasTex(256, 512, x => { x.fillStyle = '#e6e6e2'; x.fillRect(0, 0, 256, 512); x.fillStyle = '#26303a'; x.fillRect(10, 200, 236, 312); x.fillStyle = '#b7bcc0'; x.fillRect(124, 200, 8, 312); x.fillRect(10, 330, 236, 5);
    x.fillStyle = '#1c2329'; x.fillRect(0, 40, 256, 110); x.fillStyle = '#9aa1a6'; for (let k = 0; k < 256; k += 64) x.fillRect(k, 40, 4, 110); x.fillStyle = 'rgba(255,240,210,.12)'; x.fillRect(10, 200, 236, 80); });
  const lobM = new THREE.MeshStandardMaterial({ map: lobTex, roughness: .4 });
  wall(S0, T1 - IN, S1 - IN, T1 - IN, 0, 1, 0, OH, lobM, 3); wall(S1 - IN, T1 - IN, S1 - IN, T0, 1, 0, 0, OH, lobM, 3);
  const colG = new THREE.CylinderGeometry(.55, .55, OH, 18), baseG = new THREE.CylinderGeometry(.8, .8, .45, 18), cm = mat(0xf2f3f2, .5), bm = mat(0xb9ad9a, .8);
  const col = (s, t) => { const c = new THREE.Mesh(colG, cm); c.position.set(...P3(s, t, y0 + OH/2)); grp.add(c); const b = new THREE.Mesh(baseG, bm); b.position.set(...P3(s, t, y0 + .22)); grp.add(b); addSolid(s, t, .75); };
  for (let s = S1 - .7; s > S0 + 3; s -= 7.4) col(s, T1 - .7);
  for (let t = T1 - .7 - 7.4; t > T0 + 1; t -= 7.4) col(S1 - .7, t);
  // the big steel 429 at the door, in front of the lobby glass
  { const tx = canvasTex(512, 220, x => { x.fillStyle = '#c9ced2'; x.font = '700 190px Helvetica, Arial, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('429', 256, 118); }, false, true), s = S1 - 15.5, t = T1 - IN + .9;
    const me = new THREE.Mesh(new THREE.PlaneGeometry(3, 1.3), new THREE.MeshStandardMaterial({ map: tx, transparent: true, alphaTest: .3, roughness: .3, metalness: .6, side: THREE.DoubleSide })); me.position.set(...P3(s, t, y0 + 4.4)); me.rotation.y = ryS; grp.add(me);
    for (const d of [-1.7, 1.7]) boxST(s + d - .06, s + d + .06, t - .06, t + .06, 0, 6.4, 0x9ea4a8); }   // (its steel frame; the real one leans)
  g.add(grp); mergeStatic(grp); }
// 502 Santa Monica Blvd at 5th St (see SMB502): the fourth floor and cornice over the corner part, arches, awnings, pilasters, quoins, paired windows
export function buildSMB502(g, P3){ const L = SMB502[0], B = CITY.bldgs.find(b => b.box && Math.abs(b.box[0] - L.s) < 1.2 && Math.abs(b.box[1] - L.t0) < 1.2); if (!B) return;
  const grp = new THREE.Group(), M = {}, mat = (hex, r = .85) => M[hex + ':' + r] || (M[hex + ':' + r] = std(hex, r)), y0 = B.top - B.h, [S0, T0, S1, T1] = B.box;
  const cream = L.c, trim = 0xf0ebdf, HT = 17.4;
  // the two faces from the corner: Santa Monica Blvd (along +s, outward -t) and 5th St (along +t, outward -s)
  const F = [{ d: [1, 0], o: [0, -1], L: 27, n: 3 }, { d: [0, 1], o: [-1, 0], L: 23.4, n: 3 }];
  for (const f of F){ const A = P3(S0, T0, 0), N = P3(S0 + f.o[0], T0 + f.o[1], 0); f.ry = Math.atan2(N[0] - A[0], N[2] - A[2]); f.w = (f.L - 1.2)/f.n; }
  const at = (f, u, off, y) => P3(S0 + f.d[0]*u + f.o[0]*off, T0 + f.d[1]*u + f.o[1]*off, y0 + y);
  const uvs = (geo, nx, ny) => { const a = geo.attributes.uv; for (let i = 0; i < a.count; i++) a.setXY(i, a.getX(i)*nx, a.getY(i)*ny); return geo; };
  const plane = (f, u0, u1, off, h0, h1, m, rx = 1) => { const me = new THREE.Mesh(uvs(new THREE.PlaneGeometry(u1 - u0, h1 - h0), rx, 1), m); me.position.set(...at(f, (u0 + u1)/2, off, (h0 + h1)/2)); me.rotation.y = f.ry; grp.add(me); return me; };
  const slab = (f, u0, u1, off, dep, h0, h1, m) => { const me = new THREE.Mesh(new THREE.BoxGeometry(u1 - u0, h1 - h0, dep), typeof m === 'number' ? mat(m) : m); me.position.set(...at(f, (u0 + u1)/2, off + dep/2, (h0 + h1)/2)); me.rotation.y = f.ry; grp.add(me); return me; };
  // the corner part's fourth floor (the generic box stops at the three floors of the east part)
  { const me = new THREE.Mesh(new THREE.BoxGeometry(27, HT - L.ht, T1 - T0), mat(cream)); me.position.set(...P3(S0 + 13.5, (T0 + T1)/2, y0 + (L.ht + HT)/2)); me.rotation.y = F[0].ry; grp.add(me);
    const rf = new THREE.Mesh(new THREE.BoxGeometry(26.6, .1, T1 - T0 - .4), mat(L.roof)); rf.position.set(...P3(S0 + 13.5, (T0 + T1)/2, y0 + HT + .02)); rf.rotation.y = me.rotation.y; grp.add(rf); }
  // upper floors: a bay of paired windows on each of three floors, dark frames
  const upTex = canvasTex(256, 384, x => { x.fillStyle = '#e6dfcf'; x.fillRect(0, 0, 256, 384); for (let k = 0; k < 3; k++){ const y = 26 + k*124;
    for (const cx of [70, 146]){ x.fillStyle = '#efe9dc'; x.fillRect(cx - 6, y - 6, 52, 94); x.fillStyle = '#2c2a28'; x.fillRect(cx, y, 40, 80); x.fillStyle = '#3d4650'; x.fillRect(cx + 4, y + 4, 32, 34); x.fillRect(cx + 4, y + 42, 32, 34); x.fillStyle = '#d9d1bf'; x.fillRect(cx - 8, y + 86, 56, 7); } } });
  const upM = new THREE.MeshStandardMaterial({ map: upTex, roughness: .85 });
  // ground floor: a big round arch per bay, dark glass in it
  const arTex = canvasTex(256, 256, x => { x.fillStyle = '#e6dfcf'; x.fillRect(0, 0, 256, 256); x.fillStyle = '#d6cebd'; x.beginPath(); x.moveTo(26, 256); x.lineTo(26, 112); x.arc(128, 112, 102, Math.PI, 0); x.lineTo(230, 256); x.fill();
    x.fillStyle = '#23282b'; x.beginPath(); x.moveTo(36, 256); x.lineTo(36, 112); x.arc(128, 112, 92, Math.PI, 0); x.lineTo(220, 256); x.fill(); x.fillStyle = '#4a3a2c'; x.fillRect(36, 150, 184, 6); x.fillRect(125, 20, 6, 236); x.fillStyle = 'rgba(255,240,210,.1)'; x.fillRect(36, 156, 184, 60); });
  const arM = new THREE.MeshStandardMaterial({ map: arTex, roughness: .7 }), awM = new THREE.MeshStandardMaterial({ map: canvasTex(64, 32, x => { for (let k = 0; k < 8; k++){ x.fillStyle = k % 2 ? '#8e9396' : '#e4e5e2'; x.fillRect(k*8, 0, 8, 32); } }), roughness: .9 });
  for (const f of F){ const u0 = 1.2, u1 = f.L;
    plane(f, u0, u1, .04, 0, 5.2, arM, f.n); plane(f, u0, u1, .04, 5.6, 16.2, upM, f.n);
    slab(f, 0, f.L, 0, .22, 5.2, 5.6, trim); slab(f, 0, f.L, 0, .55, 16.2, 16.6, trim); slab(f, 0, f.L, 0, .3, 16.6, HT, cream); slab(f, 0, f.L, 0, .7, HT - .25, HT, trim);   // (the belt course and the cornice)
    for (let k = 1; k <= f.n; k++){ const u = u0 + k*f.w; if (k < f.n) slab(f, u - .45, u + .45, 0, .18, 5.6, 16.2, trim); }   // (the pilasters)
    for (let k = 0; k < f.n; k++){ const c = u0 + (k + .5)*f.w, aw = slab(f, c - f.w*.4, c + f.w*.4, .05, 1.3, 3.0, 3.1, awM); aw.rotation.x = 0; const v = slab(f, c - f.w*.4, c + f.w*.4, 1.3, .04, 2.75, 3.1, awM); }   // (the striped awnings)
    slab(f, f.L - .5, f.L, 0, .2, 0, HT, trim); }
  // the quoined corner: a raised pier with grooves every 60 cm
  for (const f of F) for (let y = 0; y < HT - .7; y += .6) slab(f, -.2, 1.2, 0, .14, y, y + .52, trim);
  g.add(grp); mergeStatic(grp); }
// Zucky's, Wilshire at 5th (see ZUCKY): the front faces Wilshire (+t), the pylon stands at the west end
export function buildZucky(g, P3){ const B = CITY.bldgs.find(b => b.box && Math.abs(b.box[0] - ZUCKY[0].s) < 1.2 && Math.abs(b.box[1] - ZUCKY[0].t0) < 1.2); if (!B) return;
  const grp = new THREE.Group(), M = {}, mat = (hex, r = .85) => M[hex + ':' + r] || (M[hex + ':' + r] = std(hex, r)), y0 = B.top - B.h, Y = y0 + ZUCKY[0].ht;
  const bx = (a, b, c, d, u0, u1, m) => { const me = new THREE.Mesh(new THREE.BoxGeometry(Math.abs(b - a), u1 - u0, Math.abs(d - c)), typeof m === 'number' ? mat(m) : m); me.position.set(...P3((a + b)/2, (c + d)/2, (u0 + u1)/2)); grp.add(me); return me; };
  const tf = s => s < 869.6 ? -846.2 : s < 877.8 ? lerp(-846.8, -846.6, (s - 869.6)/8.2) : lerp(-846.6, -845.4, (s - 877.8)/6.8);   // (the front wall along Wilshire)
  const S0 = 855.2, S1 = 884.4, lo = Math.min(landH(S0, -845), landH(S1, -845)) - .3;
  const rockTex = canvasTex(128, 256, x => { x.fillStyle = '#8c8478'; x.fillRect(0, 0, 128, 256); const R = mulberry(431); for (let k = 0; k < 70; k++){ const px = R()*128, py = R()*256, w = 14 + R()*26, h = 10 + R()*16, v = 150 + R()*70 | 0; x.fillStyle = `rgb(${v},${v - 8},${v - 22})`; x.beginPath(); x.ellipse(px, py, w/2, h/2, R()*3, 0, TAU); x.fill(); x.strokeStyle = 'rgba(60,55,48,.5)'; x.lineWidth = 2; x.stroke(); } });
  const rock = new THREE.MeshStandardMaterial({ map: rockTex, roughness: .95 }), glass = new THREE.MeshStandardMaterial({ color: 0x24333a, roughness: .12, metalness: .25 });
  // the glass front and the rock piers, the thin canopy, the green fascia band
  for (let s = S0 + 6; s < S1 - 1; s += 6.2){ const t = tf(s); bx(s - .8, s + .8, t, t + .6, lo, y0 + 3.1, rock); }
  for (let s = S0 + 5; s < S1 - .01; s += 1){ const t = tf(s + .5); bx(s, Math.min(s + 1, S1), t + .02, t + .08, lo, y0 + 3.05, glass); } bx(S0 + 5, S0 + 5.5, -846.2, -846.1, lo, y0 + 3.05, glass);
  { const c0 = tf(S0) + .0, a = S0 + 3.6; for (const [s0, s1] of [[a, 869.6], [869.6, 877.8], [877.8, S1 + 1.6]]){ const t0 = tf(s0 + .01), t1 = tf(Math.min(s1, S1) - .01), ta = Math.max(t0, t1); bx(s0, s1, ta, ta + 1.9, y0 + 3.05, y0 + 3.3, 0xefe9dc); bx(s0, s1, ta + 1.85, ta + 1.95, y0 + 2.95, y0 + 3.35, 0xd9d2c4); } }
  for (let s = S0 + 3.6; s < S1 - .01; s += 1){ const t = tf(s + .5); bx(s, Math.min(s + 1, S1), t + .02, t + .12, y0 + 3.35, Y, 0x2f5e4c); }
  // the 5th St side: rock piers and glass under the green band
  for (const t of [-872, -864, -856]){ bx(886.4, 887.0, t - .8, t + .8, lo, y0 + 3.1, rock); } bx(886.45, 886.55, -875, -847, lo, y0 + 3.05, glass); bx(886.5, 886.7, -876, -846, y0 + 3.35, Y, 0x2f5e4c);
  // white gravel and agaves along the front
  { const R = mulberry(62); bx(S0 + 5.5, S1 - .5, -846.2, -845.2, landH(870, -845.6), landH(870, -845.6) + .06, 0xe8e4da); for (let s = S0 + 7; s < S1 - 1; s += 1.6){ if (Math.abs(((s - S0 - 6) % 6.2)) < 1.2) continue; const ag = new THREE.Mesh(new THREE.ConeGeometry(.35 + R()*.15, .8, 6), mat(0x5e7f58, .9)); ag.position.set(...P3(s, -845.6, landH(s, -845.6) + .45)); grp.add(ag); } }
  // the west end: the red-brown wall and the landmark pylon, Zucky's in orange script on both faces
  bx(S0 - .1, S0 + 3.6, -846.25, -846.15, lo, Y, 0x8a3b2e);
  const ps = S0 + 1.4, pt = -848.6, H0 = y0 + 2.2, H1 = y0 + 10.6;
  bx(ps - .3, ps + .3, pt - 1.7, pt + 1.7, H0, H1, 0x8c9a52); bx(ps - .25, ps + .25, pt - .4, pt + .4, lo, H0, 0x7d8a48);
  const sign = canvasTex(256, 512, x => { x.fillStyle = '#8c9a52'; x.fillRect(0, 0, 256, 512); x.fillStyle = 'rgba(0,0,0,.08)'; for (let k = 0; k < 256; k += 32) x.fillRect(k, 0, 3, 512);
    x.save(); x.translate(128, 250); x.rotate(-.2); x.font = 'italic bold 110px "Brush Script MT", "Snell Roundhand", cursive'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineWidth = 14; x.strokeStyle = '#7a2e14'; x.strokeText('Zucky’s', 0, 0); x.fillStyle = '#f0682a'; x.fillText('Zucky’s', 0, 0); x.restore(); }, false);
  for (const [ds, ry] of [[-.31, -Math.PI/2], [.31, Math.PI/2]]){ const me = new THREE.Mesh(new THREE.PlaneGeometry(3.3, H1 - H0 - .2), new THREE.MeshStandardMaterial({ map: sign, roughness: .6, emissive: 0x3a1a08, emissiveIntensity: .6 })); me.position.set(...P3(ps + ds, pt, (H0 + H1)/2)); me.rotation.y = ry; grp.add(me); }
  g.add(grp); mergeStatic(grp); }

// 321-323 Ocean Front Walk (see OFW321): the face on the walk at s0, from t0 (north) to t1, the cafe at the south end
export function buildOFW321(g, P3){ if (!SOUTHP.on) return; const L = OFW321[0], grp = new THREE.Group(), M = {}, mat = (hex, r = .85) => M[hex + ':' + r] || (M[hex + ':' + r] = std(hex, r));
  const s0 = L.s, t0 = L.t0, t1 = 2355.2, len = t1 - t0, cafe = 6.2, H = L.ht, gy = landH(s0 - 1, (t0 + t1)/2) - .3;
  const bx = (a, b, c, d, y0, y1, hex) => { const me = new THREE.Mesh(new THREE.BoxGeometry(Math.abs(b - a), y1 - y0, Math.abs(d - c)), mat(hex)); me.position.set(...P3((a + b)/2, (c + d)/2, (y0 + y1)/2)); grp.add(me); return me; };
  const wall = (A, B, y0, y1, tex) => { const P = [P3(...A, y0), P3(...B, y0), P3(...B, y1), P3(...A, y1)], geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute([...P[0], ...P[1], ...P[2], ...P[0], ...P[2], ...P[3]], 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 1, 0, 1, 1, 0, 0, 1, 1, 0, 1], 2)); geo.computeVertexNormals();
    grp.add(new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map: tex, roughness: .85, side: THREE.DoubleSide }))); };
  const face = canvasTex(Math.round(len*50), Math.round(H*50), (x, w, h) => { const k = 50, Y = m => h - m*k, bar = len - cafe;
    x.fillStyle = '#6b4a3a'; x.fillRect(0, 0, w, h); x.strokeStyle = 'rgba(40,26,20,.55)'; x.lineWidth = 1; for (let y = 0; y < h; y += 5){ x.beginPath(); x.moveTo(0, y); x.lineTo(w, y); x.stroke(); }
    x.fillStyle = '#4e352a'; x.fillRect(0, 0, w, .45*k);
    // upstairs: red-framed windows, six panes each, in two runs
    for (let u = .7; u < len - .9; u += 1.85){ if (Math.abs(u - bar) < 1) continue; x.fillStyle = '#a8282c'; x.fillRect(u*k, Y(6.5), 1.5*k, 1.8*k); x.fillStyle = '#2a3238'; for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) x.fillRect(u*k + 5 + i*24, Y(6.5) + 6 + j*42, 19, 36); }
    // the sign band over the bar, the cafe's band
    x.fillStyle = '#a8282c'; x.fillRect(0, Y(4.25), bar*k, .8*k); x.fillStyle = '#f4efe6'; x.textBaseline = 'middle'; x.textAlign = 'left'; x.font = 'bold 15px Georgia, serif'; x.fillText('Food & Drink', 10, Y(3.85));
    x.textAlign = 'center'; x.font = 'bold 24px Georgia, serif'; x.fillText('the VENICE BEACH bar', bar*k/2, Y(3.85)); x.textAlign = 'right'; x.font = 'bold 15px Georgia, serif'; x.fillText('Ocean View & Booze', bar*k - 10, Y(3.85));
    x.fillStyle = '#1f4f9a'; x.fillRect(bar*k, Y(4.25), cafe*k, .8*k); x.fillStyle = '#fff'; x.textAlign = 'center'; x.font = 'bold 26px Arial, sans-serif'; x.fillText('CAFE & GRILL', (bar + cafe/2)*k, Y(3.85));
    // downstairs: red roll-up doors between brick piers; the cafe's windows
    for (let u = .5; u < bar - 1; u += 4.3){ x.fillStyle = '#8c2226'; x.fillRect(u*k, Y(3.3), 3.6*k, 3.3*k); x.fillStyle = 'rgba(0,0,0,.18)'; for (let y = Y(3.3); y < h; y += 8) x.fillRect(u*k, y, 3.6*k, 2); }
    x.fillStyle = '#e9e4da'; x.fillRect(bar*k + 6, Y(3.3), cafe*k - 12, 3.3*k); x.fillStyle = '#2a3238'; for (let i = 0; i < 3; i++) x.fillRect(bar*k + 14 + i*(cafe*k - 28)/3, Y(3.1), (cafe*k - 28)/3 - 8, 2.4*k); }, false);
  wall([s0 - .05, t0], [s0 - .05, t1], gy, gy + H, face);
  // the thin red awning under the sign, the blue one over the cafe (sloping out over the walk)
  const awn = (a, b, out, drop, y, hex) => { const P = [P3(s0 - .06, a, y), P3(s0 - .06, b, y), P3(s0 - out, b, y - drop), P3(s0 - out, a, y - drop)], geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute([...P[0], ...P[1], ...P[2], ...P[0], ...P[2], ...P[3]], 3)); geo.computeVertexNormals(); grp.add(new THREE.Mesh(geo, Object.assign(mat(hex, .7), { side: THREE.DoubleSide }))); };
  awn(t0 + .3, t1 - cafe - .1, .8, .35, gy + 3.45, 0x9c2428); awn(t1 - cafe + .1, t1 - .1, 1.8, .9, gy + 4.3, 0x1f4f9a);
  // gooseneck lamps over the upstairs windows
  for (let t = t0 + 1.6; t < t1 - 1; t += 3.7){ bx(s0 - .5, s0 - .05, t - .03, t + .03, gy + H - .55, gy + H - .5, 0x222222); const sh = new THREE.Mesh(new THREE.ConeGeometry(.16, .14, 8), mat(0x2a2a2a)); sh.position.set(...P3(s0 - .5, t, gy + H - .62)); grp.add(sh); }
  g.add(grp); mergeStatic(grp); }
