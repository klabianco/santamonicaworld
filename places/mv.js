// Mission Viejo — Finisterra on the Lake (Lazy ES Module extracted from index.html)
export function build(pk, g, W3, api) {
  const steps = buildScene(pk, g, W3, api);
  if (api.liveStage) return steps;
  for (const _ of steps) {} // The first visit still uses the normal synchronous loader.
}
build.source = buildScene.toString();

function* buildScene(pk, g, W3, api) {
  const { THREE, std, canvasTex, placeTexture, packMask, packGround, packE, inPoly, lerp, mulberry, TAU, addSeat, MV_HOME, MV_STAIR, MV_DINE } = api;
  const MV_KIT = { d0: MV_DINE.d1 + .14, d1: 14.12, front: 13.51, end: 12.70, pu0: 2.75, pu1: 3.30, tray: [10.75, 13.26, .95, 2.65] };
  const grp = new THREE.Group();
  const stucco = std(0xf2ede3, .88), stuccoShade = std(0xe4ddd0, .9), cedar = std(0x7a5638, .78), trimBr = std(0x5c4635, .78),
        tileMat = new THREE.MeshStandardMaterial({ map: placeTexture('mv_tile'), roughness: .78, side: THREE.DoubleSide }),
        darkWood = std(0x4a3322, .72), oak = std(0xb98d5c, .68), cream = std(0xf6f2ea, .85), iron = std(0x23262a, .45, .65),
        glass = new THREE.MeshStandardMaterial({ color: 0x354d5f, roughness: .10, metalness: .38 }),
        warmLit = new THREE.MeshBasicMaterial({ color: 0xfff0cc }), steel = std(0x9ca4ac, .32, .75),
        hedgeDark = std(0x315429, .92), hedgeMid = std(0x446e34, .90), hedgeLight = std(0x5b823c, .90),
        palmTrunk = std(0x7c6751, .94), palmFrond = std(0x477336, .82), concrete = std(0xdcd6ca, .9),
        brick = std(0xa86c52, .88), asphMat = std(0x45484e, .92), whitePaint = std(0xf4f2ec, .85),
        crapePink = std(0xd87b92, .85), goldSycamore = std(0x8a8e36, .88);
  const addBox = (parent, sx, sy, sz, x, y, z, mat, ry = 0) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(sx, sy, sz), mat);
    m.position.set(x, y, z); if (ry) m.rotation.y = ry; m.castShadow = m.receiveShadow = true; parent.add(m); return m;
  };
  const addPalm = (px, py, H = 13.5, lean = .04) => {
    if (packMask(pk, px, py) === 1) return;
    const h0 = packGround(pk, px, py), [wx, , wz] = W3(px, py, 0);
    const pg = new THREE.Group(); pg.position.set(wx, h0, wz);
    const tr = new THREE.Mesh(new THREE.CylinderGeometry(.16, .27, H, 7), palmTrunk);
    tr.position.y = H/2; tr.rotation.z = lean; tr.castShadow = true; pg.add(tr);
    const crown = new THREE.Group(); crown.position.set(-Math.sin(lean)*H*.5, H, 0);
    for (let k = 0; k < 12; k++){
      const a = k/12*TAU + (px % 1), fr = new THREE.Mesh(new THREE.ConeGeometry(.52, 2.5, 4), palmFrond);
      fr.scale.set(1, 1, .28); fr.rotation.z = .95 + (k % 2)*.26; fr.rotation.y = a;
      fr.position.set(Math.cos(a)*1.0, .18 - (k % 2)*.26, Math.sin(a)*1.0); crown.add(fr);
    }
    pg.add(crown); grp.add(pg);
  };
  const addTree = (px, py, sc = 1, foliageMat = hedgeMid) => {
    if (packMask(pk, px, py) === 1) return;
    const h0 = packGround(pk, px, py), [wx, , wz] = W3(px, py, 0);
    const tg = new THREE.Group(); tg.position.set(wx, h0, wz);
    const tr = new THREE.Mesh(new THREE.CylinderGeometry(.16*sc, .25*sc, 2.6*sc, 6), palmTrunk); tr.position.y = 1.3*sc; tg.add(tr);
    for (const [ox, oy, oz, rr] of [[0, 3.8, 0, 1.9], [-.9, 3.3, .7, 1.35], [.9, 3.4, -.6, 1.4], [.4, 4.3, .5, 1.25]]){
      const cr = new THREE.Mesh(new THREE.IcosahedronGeometry(rr*sc, 1), foliageMat); cr.position.set(ox*sc, oy*sc, oz*sc); cr.scale.set(1.12, .85, 1.12); cr.castShadow = true; tg.add(cr);
    }
    grp.add(tg);
  };
  const addMound = (px, py, rx, ry, rz, mat = hedgeDark) => {
    if (packMask(pk, px, py) === 1) return;
    const h0 = packGround(pk, px, py), [wx, , wz] = W3(px, py, 0);
    const m = new THREE.Mesh(new THREE.SphereGeometry(1, 12, 8, 0, TAU, 0, Math.PI*.6), mat);
    m.scale.set(rx, ry, rz); m.position.set(wx, h0 - .12, wz); m.castShadow = m.receiveShadow = true; grp.add(m);
  };

  yield;
  // 1. FINISTERRA ON THE LAKE — ALICIA PKWY ENTRANCE, MONUMENT SIGN, GUARDHOUSE, SIGNAL & HILLSIDE (photo-matched to mv_sv_gate.jpg & mv_sv_tight_bldg.jpg)
  {
    // Monument sign on west corner of Finisterra entry ([-1.9, -156.4], scalloped white Spanish arch crest + sailboat + boulder)
    const [sx, sy] = [-1.9, -156.4], sh = packGround(pk, sx, sy), [wx, , wz] = W3(sx, sy, 0);
    const mg = new THREE.Group(); mg.position.set(wx, sh, wz); mg.rotation.y = -.56;
    addBox(mg, 4.5, 1.48, .42, 0, .74, 0, stucco);
    addBox(mg, 4.7, .12, .50, 0, 1.50, 0, stuccoShade);
    // Scalloped raised Spanish arch crest (rotated -PI/2 so the half-cylinder arches UPWARD above the sign!)
    const arch = new THREE.Mesh(new THREE.CylinderGeometry(.92, .92, .42, 18, 1, false, -Math.PI/2, Math.PI), stucco);
    arch.rotation.x = -Math.PI/2; arch.scale.set(1.25, 1, .62); arch.position.set(0, 1.50, 0); mg.add(arch);
    const archTrim = new THREE.Mesh(new THREE.CylinderGeometry(.99, .99, .48, 18, 1, false, -Math.PI/2, Math.PI), stuccoShade);
    archTrim.rotation.x = -Math.PI/2; archTrim.scale.set(1.25, 1, .64); archTrim.position.set(0, 1.54, 0); mg.add(archTrim);
    const signTex = canvasTex(512, 180, (x, w, h) => {
      x.fillStyle = '#f6f1e6'; x.fillRect(0, 0, w, h);
      x.strokeStyle = '#c2ab88'; x.lineWidth = 6; x.strokeRect(8, 8, w - 16, h - 16);
      x.fillStyle = '#b48a4e'; x.beginPath(); x.moveTo(w/2, 14); x.lineTo(w/2 + 20, 44); x.lineTo(w/2 - 16, 44); x.closePath(); x.fill();
      x.fillStyle = '#4e3c2d'; x.font = 'italic 700 54px Georgia, serif'; x.textAlign = 'center'; x.textBaseline = 'middle';
      x.fillText('Finisterra', w/2, 82);
      x.font = '800 24px "Helvetica Neue", Arial, sans-serif'; x.fillStyle = '#5c4a39';
      x.fillText('ON THE LAKE', w/2, 128);
    }, false);
    const sFace = new THREE.Mesh(new THREE.PlaneGeometry(4.1, 1.22), new THREE.MeshBasicMaterial({ map: signTex }));
    sFace.position.set(0, .86, .225); mg.add(sFace);
    const sBack = sFace.clone(); sBack.rotation.y = Math.PI; sBack.position.z = -.225; mg.add(sBack);
    addBox(mg, 5.2, .42, 1.15, 0, .21, .75, hedgeDark);
    const boulder = new THREE.Mesh(new THREE.DodecahedronGeometry(.48, 0), concrete); boulder.position.set(-.3, .36, 1.05); boulder.scale.set(1.3, .78, 1); mg.add(boulder);
    grp.add(mg);
    // Lush mature olive/eucalyptus trees framing left side of gatehouse (visible behind monument sign in mv_sv_gate.jpg!)
    addTree(-11.5, -147.0, 1.55, hedgeDark); addTree(-1.8, -142.5, 1.40, hedgeMid);

    // Concrete Finisterra entry drive apron + twin parallel crosswalk bars right at Alicia Pkwy!
    const [ex, ey] = [3.2, -153.5], eh = packGround(pk, ex, ey), [ewx, , ewz] = W3(ex, ey, 0);
    const eg = new THREE.Group(); eg.position.set(ewx, eh + .18, ewz); eg.rotation.y = .62;
    addBox(eg, 18, .08, 10.5, 0, 0, 0, concrete);
    for (const cx2 of [-8.2, -5.0]) addBox(eg, .52, .10, 9.6, cx2, .01, 0, whitePaint);
    grp.add(eg);

    // Alicia Pkwy traffic signal mast arm + upper curved streetlamp luminaire (photo-matched to mv_sv_gate.jpg!)
    const [tx, ty] = [8.5, -157.5], th = packGround(pk, tx, ty), [twx, , twz] = W3(tx, ty, 0);
    const sg = new THREE.Group(); sg.position.set(twx, th, twz); sg.rotation.y = -.56;
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(.10, .16, 10.4, 8), steel); pole.position.y = 5.2; sg.add(pole);
    // Upper luminaire arm arching gracefully over Alicia Pkwy
    const lumArm = new THREE.Mesh(new THREE.BoxGeometry(5.6, .09, .09), steel);
    lumArm.position.set(-2.6, 10.75, 0); lumArm.rotation.z = -.22; sg.add(lumArm);
    addBox(sg, .65, .14, .28, -5.3, 11.32, 0, steel);
    // Curved traffic signal mast arm + realistic 3-lens gray signal heads
    const sigArm = new THREE.Mesh(new THREE.BoxGeometry(5.5, .12, .12), steel);
    sigArm.position.set(-2.6, 7.1, 0); sigArm.rotation.z = -.16; sg.add(sigArm);
    const addSigHead = (hx, hy, hz) => {
      addBox(sg, .36, 1.08, .28, hx, hy, hz, steel);
      addBox(sg, .30, 1.00, .06, hx, hy, hz + .13, iron);
      const lensCols = [0xff3b30, 0x3b2c10, 0x10351e];
      for (let li = 0; li < 3; li++){
        const l = new THREE.Mesh(new THREE.CylinderGeometry(.095, .095, .06, 12), new THREE.MeshBasicMaterial({ color: lensCols[li] }));
        l.rotation.x = Math.PI/2; l.position.set(hx, hy + .30 - li*.30, hz + .16); sg.add(l);
      }
    };
    addSigHead(-4.9, 7.35, 0);
    addSigHead(0, 4.15, .24);
    grp.add(sg);

    // Guardhouse at Finisterra gate ([7.6, -147.2]): white stucco, gabled terracotta roof, angled chocolate-brown fabric awnings, base shrub planter & barrier arm!
    const [gx, gy] = [7.6, -147.2], gh = packGround(pk, gx, gy), [gwx, , gwz] = W3(gx, gy, 0);
    const gg = new THREE.Group(); gg.position.set(gwx, gh, gwz); gg.rotation.y = .58;
    addBox(gg, 3.6, 2.75, 2.7, 0, 1.38, 0, stucco);
    // True pitched terracotta gable roof (2 sloped tile planes + crisp white stucco triangular gable ends!)
    const gSlopeL = new THREE.Mesh(new THREE.BoxGeometry(4.15, .16, 2.15), tileMat);
    gSlopeL.position.set(0, 3.32, -.82); gSlopeL.rotation.x = -.62; gSlopeL.castShadow = true; gg.add(gSlopeL);
    const gSlopeR = new THREE.Mesh(new THREE.BoxGeometry(4.15, .16, 2.15), tileMat);
    gSlopeR.position.set(0, 3.32, .82); gSlopeR.rotation.x = .62; gSlopeR.castShadow = true; gg.add(gSlopeR);
    addBox(gg, 4.18, .16, .22, 0, 3.92, 0, tileMat);   // ridge cap tiles
    const gTri = new THREE.BufferGeometry();
    gTri.setAttribute('position', new THREE.Float32BufferAttribute([
      -1.80, 2.72, -1.35,  -1.80, 2.72, 1.35,  -1.80, 3.88, 0,
       1.80, 2.72,  1.35,   1.80, 2.72,-1.35,   1.80, 3.88, 0
    ], 3)); gTri.computeVertexNormals();
    const gGableM = stucco.clone(); gGableM.side = THREE.DoubleSide;
    gg.add(new THREE.Mesh(gTri, gGableM));
    // Prominent sloped chocolate-brown fabric awnings wrapping the front & sides (exact signature detail in mv_sv_gate.jpg!)
    const awFront = new THREE.Mesh(new THREE.BoxGeometry(4.0, .14, 1.05), trimBr);
    awFront.position.set(0, 2.42, 1.65); awFront.rotation.x = .52; gg.add(awFront);
    const awBack = new THREE.Mesh(new THREE.BoxGeometry(4.0, .14, 1.05), trimBr);
    awBack.position.set(0, 2.42, -1.65); awBack.rotation.x = -.52; gg.add(awBack);
    const awSide = new THREE.Mesh(new THREE.BoxGeometry(1.05, .14, 3.1), trimBr);
    awSide.position.set(-2.1, 2.42, 0); awSide.rotation.z = .52; gg.add(awSide);
    addBox(gg, 2.2, 1.15, .08, 0, 1.55, 1.36, glass); addBox(gg, .08, 1.15, 1.5, 1.81, 1.55, 0, glass);
    // Low cream stucco planter box & dense green shrubs hugging the guardhouse base
    addBox(gg, 3.8, .55, .85, 0, .28, 1.72, stucco);
    addBox(gg, 3.6, .68, .72, 0, .72, 1.72, hedgeDark);
    addBox(gg, .28, 1.05, .28, 2.4, .52, .2, concrete);
    addBox(gg, 3.9, .08, .08, 4.3, .95, .2, std(0xd32f2f, .5));
    grp.add(gg);

    // Twin-globe entry lamppost just inside the gate (exact feature from mv_sv_gate.jpg!)
    { const [lx, ly] = [14.5, -140.5], lh = packGround(pk, lx, ly), [lwx, , lwz] = W3(lx, ly, 0);
      const lg = new THREE.Group(); lg.position.set(lwx, lh, lwz);
      const lp = new THREE.Mesh(new THREE.CylinderGeometry(.07, .10, 4.8, 6), iron); lp.position.y = 2.4; lg.add(lp);
      addBox(lg, 1.5, .07, .07, 0, 4.6, 0, iron);
      for (const ox of [-.72, .72]){ const gl = new THREE.Mesh(new THREE.SphereGeometry(.22, 8, 8), warmLit); gl.position.set(ox, 4.78, 0); lg.add(gl); }
      grp.add(lg); }

    // Sweeping curved white retaining wall + iceberg roses + black wrought-iron hillside fence with stucco pilasters!
    const fencePts = [[16, -155], [30, -154], [46, -152], [62, -152], [78, -156], [94, -162]];
    for (let i = 0; i < fencePts.length - 1; i++){
      const [ax, ay] = fencePts[i], [bx, by] = fencePts[i + 1], segL = Math.hypot(bx - ax, by - ay), ang = Math.atan2(by - ay, bx - ax);
      const midx = (ax + bx)/2, midy = (ay + by)/2, fh = packGround(pk, midx, midy), [fx, , fz] = W3(midx, midy, 0);
      addBox(grp, segL + .1, .75, .28, fx, fh + .35, fz, stucco, ang);
      addBox(grp, segL, .06, .06, fx, fh + 1.85, fz, iron, ang);
      addBox(grp, segL, .06, .06, fx, fh + .92, fz, iron, ang);
      for (let pk2 = .45; pk2 < segL - .3; pk2 += .52){
        const f = pk2/segL, px2 = lerp(ax, bx, f), py2 = lerp(ay, by, f), ph2 = packGround(pk, px2, py2), [wx2, , wz2] = W3(px2, py2, 0);
        addBox(grp, .04, .95, .04, wx2, ph2 + 1.38, wz2, iron, ang);
      }
      const [px, , pz] = W3(ax, ay, 0), ph = packGround(pk, ax, ay);
      addBox(grp, .48, 2.05, .48, px, ph + 1.0, pz, stucco, ang);
    }
    // Sculpted organic rounded hedge mounds & winding concrete footpath on the SW hillside below 27826 Finisterra (exact match to mv_sat_z20.png & mv_sv_tight_bldg.jpg!)
    for (const [mx, my, rx, ry, rz, c] of [
      [48, -138, 3.2, 1.5, 2.6, hedgeDark], [55, -141, 2.8, 1.3, 2.4, hedgeMid], [62, -137, 3.4, 1.6, 2.8, hedgeDark],
      [68, -143, 3.0, 1.4, 2.5, hedgeMid], [74, -140, 2.6, 1.2, 2.2, hedgeDark], [58, -146, 3.5, 1.5, 2.6, hedgeLight],
      [66, -148, 2.9, 1.3, 2.4, hedgeDark], [78, -146, 3.1, 1.4, 2.5, hedgeMid], [52, -145, 2.4, 1.1, 2.1, hedgeMid],
      [44, -144, 2.2, 1.0, 2.0, hedgeDark], [34, -145, 2.6, 1.2, 2.2, hedgeLight], [24, -148, 2.4, 1.1, 2.0, hedgeDark],
      [70, -134, 2.5, 1.2, 2.2, hedgeMid], [83, -142, 2.7, 1.3, 2.3, hedgeDark]
    ]) addMound(mx, my, rx, ry, rz, c);
  }

  yield;
  // 2. REAL OPEN COVERED MEDITERRANEAN CARPORTS (every Finisterra carport built open with cedar posts, terracotta hip roof, stall lines & parked cars!)
  {
    const carCols = [0xd8dde2, 0x2c3e50, 0x7c2d2d, 0x4b5563, 0xe8e4dc, 0x1e4d6b];
    let carI = 0;
    for (const b of pk.blds || []){
      if (b.mvKind !== 'carport') continue;
      yield;
      // Find longest edge to orient the open carport cleanly along the street
      let bestL = 0, ang = 0, cx = 0, cy = 0;
      for (let i = 0; i < b.p.length; i++){
        cx += b.p[i][0]/b.p.length; cy += b.p[i][1]/b.p.length;
        const a = b.p[i], c = b.p[(i + 1) % b.p.length], L = Math.hypot(c[0] - a[0], c[1] - a[1]);
        if (L > bestL){ bestL = L; ang = Math.atan2(c[1] - a[1], c[0] - a[0]); }
      }
      const ux = Math.cos(ang), uy = Math.sin(ang), vx = -uy, vy = ux;
      let u0 = 1e9, u1 = -1e9, v0 = 1e9, v1 = -1e9;
      for (const [px, py] of b.p){ const u = (px - cx)*ux + (py - cy)*uy, v = (px - cx)*vx + (py - cy)*vy; u0 = Math.min(u0, u); u1 = Math.max(u1, u); v0 = Math.min(v0, v); v1 = Math.max(v1, v); }
      const len = Math.max(6, u1 - u0), wid = Math.max(4.5, Math.min(8.5, v1 - v0));
      const h0 = packGround(pk, cx, cy), [wx, , wz] = W3(cx, cy, 0);
      const cg = new THREE.Group(); cg.position.set(wx, h0, wz); cg.rotation.y = ang;
      addBox(cg, len + .6, .12, wid + .6, 0, .06, 0, asphMat);   // paved carport floor
      // Cream stucco end walls + slender cedar support posts along the open bays
      addBox(cg, .32, 2.55, wid - .2, -len/2 + .16, 1.28, 0, stucco);
      addBox(cg, .32, 2.55, wid - .2, len/2 - .16, 1.28, 0, stucco);
      for (let x = -len/2 + 3.2; x < len/2 - 2.0; x += 3.2){
        addBox(cg, .16, 2.55, .16, x, 1.28, -wid/2 + .25, cedar);
        addBox(cg, .16, 2.55, .16, x, 1.28, wid/2 - .25, cedar);
        addBox(cg, .10, .14, wid - .4, x, .08, 0, whitePaint);   // crisp white parking stall divider
        // Park a realistic sedan/SUV in ~half of the carport stalls
        if ((carI++ % 2) === 0){
          const cm = std(carCols[carI % carCols.length], .35, .4);
          addBox(cg, 1.82, .62, 4.1, x + 1.5, .52, 0, cm);
          addBox(cg, 1.56, .52, 2.1, x + 1.5, 1.05, -.15, glass);
          addBox(cg, 1.58, .12, 2.15, x + 1.5, 1.32, -.15, cm);
        }
      }
      // White fascia + sloped corrugated terracotta clay-tile roof!
      addBox(cg, len + .9, .24, wid + .9, 0, 2.66, 0, stucco);
      const rH = 1.25, hw = wid/2 + .55, hl = len/2 + .55, rl = Math.max(.4, hl - hw*.7);
      const rPos = [
        -hl, 2.74, -hw,  hl, 2.74, -hw,  rl, 2.74 + rH, 0,   -hl, 2.74, -hw,  rl, 2.74 + rH, 0,  -rl, 2.74 + rH, 0,
         hl, 2.74,  hw, -hl, 2.74,  hw, -rl, 2.74 + rH, 0,    hl, 2.74,  hw, -rl, 2.74 + rH, 0,   rl, 2.74 + rH, 0,
         hl, 2.74, -hw,  hl, 2.74,  hw,  rl, 2.74 + rH, 0,   -hl, 2.74,  hw, -hl, 2.74, -hw, -rl, 2.74 + rH, 0
      ];
      const rUv = []; for (let k = 0; k < rPos.length; k += 3) rUv.push((rPos[k] + hl)/3, (rPos[k + 2] + hw)/3);
      const rg2 = new THREE.BufferGeometry(); rg2.setAttribute('position', new THREE.Float32BufferAttribute(rPos, 3)); rg2.setAttribute('uv', new THREE.Float32BufferAttribute(rUv, 2)); rg2.computeVertexNormals();
      const rm = new THREE.Mesh(rg2, tileMat); rm.castShadow = true; cg.add(rm);
      grp.add(cg);
    }
  }

  // 3. BOLD SQUARE STUCCO CHIMNEYS ON NEIGHBOR FINISTERRA CONDO BUILDINGS (matches mv_sv_tight_bldg.jpg!)
  for (const b of pk.blds || []){
    if (b.mvKind !== 'condo' || b.hero) continue;
    yield;
    const [x0, y0, x1, y1] = b.box;
    for (const [qx, qy] of [[lerp(x0, x1, .28), lerp(y0, y1, .28)], [lerp(x0, x1, .72), lerp(y0, y1, .72)]]){
      if (!inPoly(b.p, qx, qy)) continue;
      const [wx, , wz] = W3(qx, qy, 0), top = b.base + b.h;
      addBox(grp, 1.35, 3.2, 1.05, wx, top - .4, wz, stucco);
      addBox(grp, 1.48, .16, 1.18, wx, top + 1.22, wz, stuccoShade);
    }
  }

  yield;
  // 4. HERO BUILDING #275 (27826 FINISTERRA COMPLEX) — TRUE 1:1 SCALE 1978 FINISTERRA ARCHITECTURE + ACROSS-STREET CARPORTS!
  // Grounded in exact OSM Building #275 footprint (17.1 m NW depth, 17.8 m duplex width, Finisterra St + carports) & Kevin's 4K walkthrough video!
  const r = MV_HOME.room;
  if (r){
    const W = r.W, D = r.D, y0 = r.floor, y2 = r.y2;
    // Gemini's furnished interior (section 4D) was drawn for a 3.05 m main floor under 6.8 m ceilings. Until the room-by-room rebuild
    // (LOOP.md items 7-12) replaces it, homeFit squeezes it under the measured shell: ground-floor pieces stop under the 2.63 m floor,
    // thin ceilings drop to 2.60 m over the main floor, and walls stop .12 under the roof above them.
    let homeFit = false;
    const roofIn = (da, db) => { const top = d => d < 4.0 ? 5.43 : d < 9.5 ? (d <= 8 ? 5.58 + .475*(d - 4) : 7.50 - .5*(d - 8)) - .25 : 5.43;
      let m = Math.min(top(da + 1.4), top(db + 1.4)); for (const k of [4.0, 8.0, 9.5]) if (k > da + 1.4 && k < db + 1.4) m = Math.min(m, top(k - .01), top(k)); return m; };
    const fitL1 = (ha, hb) => ha >= 2.9 && hb - ha < .3 ? [ha + y2 - 3.05, hb + y2 - 3.05] : [ha, ha < y2 ? Math.min(hb, y2 - .02) : hb];
    const fitL2 = (da, db, ha, hb) => { if (ha >= 2.9) { ha -= .62; hb -= hb - ha < .5 + .62 ? .62 : 0; } const cap = roofIn(da, db) - y2 - .12; return [ha, Math.min(hb, cap)]; };
    // Rasterize a standing person's clearance once, at cell centres. A coarse outward
    // rounding on both sides of a doorway can otherwise lose nearly 40 cm of width.
    const cell = .05, off = 2, n = Math.ceil((D + off + .2)/cell) + 1, m = Math.ceil(W/cell) + 1;
    const floorGrid = () => ({ n, m, off, cell, top: new Float32Array(n*m) });
    r.grid = floorGrid();
    r.grid2 = floorGrid();
    // Field dimensions refer to finished faces. Both living-room spans
    // terminate at landmarks, not at the edges of a rectangular shell.
    const inch=.0254, living=192*inch, hall=37.5*inch, doorWidth=36*inch;
    const ST={...MV_STAIR,w1:MV_STAIR.w0+36.5*inch};
    const hallWall=6.08-hall, guardFace=6.08-living;
    const bayFace=1.58, sofaBack=bayFace+living, shelfFace=sofaBack+.9;
    const lampWall=6.20+(112+32)*inch, stepD=2.40+192*inch;
    // Preserve the slider wall and stair landing. Shift the ensuite and
    // bunk room together behind an estimated 90 cm dressing passage.
    const suiteStart=stepD+.0432, suiteShift=suiteStart+.90-6.97;
    const patioD=11.4+suiteShift;
    let offsetD=0,offsetW=0;
    function markSolid(grid, da, db, wa, wb, height, radius = .17){
      da+=offsetD;db+=offsetD;wa+=offsetW;wb+=offsetW;
      const i0 = Math.max(0, Math.floor((da + off - radius)/cell)), i1 = Math.min(n-1, Math.floor((db + off + radius)/cell));
      const j0 = Math.max(0, Math.floor((wa - radius)/cell)), j1 = Math.min(m-1, Math.floor((wb + radius)/cell));
      for (let i = i0; i <= i1; i++){
        const d = (i+.5)*cell - off, dx = Math.max(0, da-d, d-db);
        for (let j = j0; j <= j1; j++){
          const w = (j+.5)*cell, dz = Math.max(0, wa-w, w-wb);
          if (dx*dx + dz*dz <= radius*radius) grid.top[i*m+j] = Math.max(grid.top[i*m+j], height);
        }
      }
    }
    const P3r = (dd, ww, hh) => W3(r.ox + r.nx*dd + r.ux*ww, r.oy + r.ny*dd + r.uy*ww, hh);
    const relY = (dd, ww) => packGround(pk, r.ox + r.nx*dd + r.ux*ww, r.oy + r.ny*dd + r.uy*ww) - y0;
    const rg = new THREE.Group();
    rg.userData.plan={stair:ST,shelfFace,suiteStart,suiteShift,stepD,lampWall};
    // Keep furniture, contact shadows and collision boxes rigidly together.
    // Translations are baked into the meshes before the static camera survey.
    function placeAssembly(d,w,make){
      const first=rg.children.length;
      offsetD=d;offsetW=w;
      make();
      for(let i=first;i<rg.children.length;i++){
        const p=rg.children[i].position;
        p.x+=d;p.z+=w;
      }
      offsetD=offsetW=0;
    }
    const [oxW, , ozW] = P3r(0, 0, y0);
    // Exact right-handed orthonormal frame: +X = SE inward into Bldg #275, +Y = up, +Z = SW along Finisterra Street
    const basis = new THREE.Matrix4().makeBasis(new THREE.Vector3(r.nx, 0, -r.ny), new THREE.Vector3(0, 1, 0), new THREE.Vector3(r.ux, 0, -r.uy));
    rg.position.set(oxW, y0, ozW); rg.quaternion.setFromRotationMatrix(basis);   if (!api.liveStage) window.__MVrg = rg;   // (testing only: __FP.local puts the test camera at a spot in the house)

    const rBox = (da, db, wa, wb, ha, hb, mat, solid = false) => {
      if (homeFit){ [ha, hb] = fitL1(ha, hb); if (hb <= ha + .005) return null; }
      const m = mat ? new THREE.Mesh(new THREE.BoxGeometry(db - da, hb - ha, wb - wa), mat) : null;   // (mat null: collision only)
      if (m){ m.position.set((da + db)/2, (ha + hb)/2, (wa + wb)/2); m.castShadow = m.receiveShadow = true; rg.add(m); }
      if (solid && ha < 1.9 && hb > .1 && da >= -2.0 && db <= D + .2 && wa >= -.2 && wb <= W + .2){
        markSolid(r.grid, da, db, wa, wb, hb);
      }
      return m;
    };
    // Level 2 builder (ha, hb are heights above the main floor y2 = 2.63 m, lidar) with its own collision grid r.grid2
    const rBox2 = (da, db, wa, wb, ha, hb, mat, solid = false) => {
      if (homeFit){ [ha, hb] = fitL2(da+offsetD, db+offsetD, ha, hb); if (hb <= ha + .005) return null; }
      const m = new THREE.Mesh(new THREE.BoxGeometry(db - da, hb - ha, wb - wa), mat);
      m.position.set((da + db)/2, y2 + (ha + hb)/2, (wa + wb)/2); m.castShadow = m.receiveShadow = true; rg.add(m);
      if (solid && ha < 1.9 && hb > .1 && da >= -1.9 && db <= D + .2 && wa >= -.2 && wb <= W + .2){
        markSolid(r.grid2, da, db, wa, wb, hb);
      }
      return m;
    };

    // Architectural shed-roof townhouse volume builder: true sloped triangular stucco gables + corrugated clay-tile shed roof + cedar-framed tall vertical window slots + bold square stucco chimneys!
    const addShedBlock = (da, db, wa, wb, yBot, hA, hB, opts = {}) => {
      const hMin = Math.min(hA, hB);
      if (!opts.skipAllWalls){
        if (!opts.skipFront) rBox(da, da + .24, wa, wb, yBot, hA, stucco);
        rBox(db - .24, db, wa, wb, yBot, hB, stucco);
        rBox(da, db, wa, wa + .24, yBot, hMin, stucco);
        rBox(da, db, wb - .24, wb, yBot, hMin, stucco);
        if (opts.skipFront && hA > 3.35) rBox(da, da + .24, wa, wb, 3.35, hA, stucco);
      }
      const gPos = [];
      const pushTri = (a, b, c) => gPos.push(...a, ...b, ...c);
      for (const zz of [wa + .12, wb - .12]){
        if (hB > hA) pushTri([da, hA, zz], [db, hA, zz], [db, hB, zz]);
        else pushTri([da, hB, zz], [db, hB, zz], [da, hA, zz]);
      }
      if (gPos.length){
        const gg2 = new THREE.BufferGeometry(); gg2.setAttribute('position', new THREE.Float32BufferAttribute(gPos, 3)); gg2.computeVertexNormals();
        const gm2 = new THREE.Mesh(gg2, stucco); gm2.material = stucco.clone(); gm2.material.side = THREE.DoubleSide; gm2.castShadow = gm2.receiveShadow = true; rg.add(gm2);
      }
      const ovD = .55, ovW = .45, Lx = db - da + ovD*2, dH = hB - hA, slopeLen = Math.hypot(Lx, dH), slopeAng = Math.atan2(dH, Lx);
      const rSlab = new THREE.Mesh(new THREE.BoxGeometry(slopeLen, .22, (wb - wa) + ovW*2), tileMat);
      rSlab.position.set((da + db)/2, (hA + hB)/2 + .12, (wa + wb)/2);
      rSlab.rotation.z = slopeAng; rSlab.castShadow = rSlab.receiveShadow = true; rg.add(rSlab);
      if (opts.cedarSlotSW){
        const zFace = wb + .02, xd = lerp(da, db, opts.cedarSlotSW), hTop = lerp(hA, hB, opts.cedarSlotSW) - .45;
        rBox(xd - 1.15, xd + 1.15, zFace - .25, zFace + .06, yBot + .6, hTop, cedar);
        rBox(xd - .88, xd - .12, zFace - .18, zFace + .08, yBot + .9, hTop - .3, glass);
        rBox(xd + .12, xd + .88, zFace - .18, zFace + .08, yBot + .9, hTop - .3, glass);
        for (let wy = yBot + 3.2; wy < hTop - .8; wy += 2.8) rBox(xd - 1.05, xd + 1.05, zFace - .10, zFace + .10, wy, wy + .32, stucco);
      }
      if (opts.chimney != null){
        const cd = lerp(da, db, opts.chimney), cw = lerp(wa, wb, opts.chimneyW ?? .25), chTop = Math.max(hA, hB) + 1.9;
        rBox(cd - .72, cd + .72, cw - .58, cw + .58, yBot, chTop, stucco);
        rBox(cd - .80, cd + .80, cw - .66, cw + .66, chTop, chTop + .16, stuccoShade);
      }
    };

    // === VIDEO-VERIFIED 27826 FINISTERRA #96 MATERIALS & TEXTURES (matched directly to Kevin's 4K walkthrough video!) ===
    const stuccoSand = std(0xdfd7c8, .88), stuccoSandCap = std(0xd2c8b6, .90),
          taupeWood = std(0x635547, .80), bronzeFrame = std(0x2c2622, .42, .55),
          deckRust = std(0xb4795a, .85), lavBloom = std(0x8b6bb1, .88), holRed = std(0xc82333, .65),
          stonePier = std(0xc7bda9, .92), fireRed = std(0xc42828, .82),
          winGlassExt = new THREE.MeshStandardMaterial({ color: 0x2a3b47, roughness: .10, metalness: .45 }),
          winGlassClear = new THREE.MeshStandardMaterial({ color: 0x7ea4bd, roughness: .08, metalness: .18, transparent: true, opacity: .30 });
    // Dark chocolate-brown 4x4 raised-panel sectional 2-car garage door with 4 rectangular top glass windows (sheet_01.jpg!)
    const garageTex = canvasTex(512, 256, (x, w, h) => {
      x.fillStyle = '#4c3e35'; x.fillRect(0, 0, w, h);
      const cols = 4, rows = 4, pw = w/cols, ph = h/rows;
      for (let r2 = 0; r2 < rows; r2++){
        x.strokeStyle = '#312721'; x.lineWidth = 3; x.beginPath(); x.moveTo(0, r2*ph); x.lineTo(w, r2*ph); x.stroke();
        for (let c2 = 0; c2 < cols; c2++){
          const px = c2*pw + 12, py = r2*ph + 10, rw = pw - 24, rh = ph - 20;
          if (r2 === 0){
            x.fillStyle = '#20262b'; x.fillRect(px, py + 4, rw, rh - 8);
            x.strokeStyle = '#625247'; x.lineWidth = 3; x.strokeRect(px, py + 4, rw, rh - 8);
          } else {
            x.strokeStyle = '#382d26'; x.lineWidth = 3; x.strokeRect(px, py, rw, rh);
            x.strokeStyle = '#635348'; x.lineWidth = 2; x.strokeRect(px + 4, py + 4, rw - 8, rh - 8);
          }
        }
      }
    }, false);
    const garageMat = new THREE.MeshStandardMaterial({ map: garageTex, roughness: .58, side: THREE.DoubleSide });
    // Dark walnut 8-panel square-grid front door (sheet_02.jpg!)
    const doorTex = canvasTex(256, 512, (x, w, h) => {
      x.fillStyle = '#5a4332'; x.fillRect(0, 0, w, h);
      x.strokeStyle = '#3b2b1f'; x.lineWidth = 6; x.strokeRect(4, 4, w - 8, h - 8);
      for (let r2 = 0; r2 < 4; r2++) for (let c2 = 0; c2 < 2; c2++){
        const px = 22 + c2*112, py = 26 + r2*112, sw = 94, sh = 92;
        x.fillStyle = '#4c3829'; x.fillRect(px, py, sw, sh);
        x.strokeStyle = '#735741'; x.lineWidth = 4; x.strokeRect(px + 5, py + 5, sw - 10, sh - 10);
        x.fillStyle = '#5d4635'; x.fillRect(px + 12, py + 12, sw - 24, sh - 24);
      }
      x.fillStyle = '#2d241c'; x.fillRect(w - 28, h*.50, 12, 34);
      x.fillStyle = '#8b7355'; x.fillRect(8, h - 22, w - 16, 16);
    }, false);
    const doorMat = new THREE.MeshStandardMaterial({ map: doorTex, roughness: .62 });
    const drop = Math.max(.14, y0 - r.door0);

    const soilMat = std(0x5a4632, .95), stuccoWall = stuccoSand.clone(); stuccoWall.side = THREE.DoubleSide;
    // A tab opened before the relocation still has the old room and wall
    // index. Keep its street in that frame when staging a live scene update.
    const {sNE=35.5,rowMin=sNE-55.5,rowMax=sNE+4.5}=r;
    // === 4A. FINISTERRA ST, measured (tools/place/finisterra/FINDINGS.md "street and site"; USGS lidar 2018) ===
    // Asphalt 7.0 m curb to curb at lidar d -7.5..-0.5; concrete aprons from there to the garages; across the street a planter strip
    // (d -8..-12) with low hedges and trees, then an open carport 2.8 m tall at d -12.5..-16.5 along s 12..33.
    // Local d here = lidar d - 1.4 and w = sNE - s (see prepMvHome). Tree and truck spots across the street are approximate
    // (lidar crowns; the video at 0:21-0:30 shows a tree, a silver pickup, hedges and a split-face block carport pillar).
    {
      yield;
      const Ld = d => d - 1.4, Ws = s => sNE - s, atLL = (s, d) => [r.ox + r.nx*Ld(d) + r.ux*Ws(s), r.oy + r.ny*Ld(d) + r.uy*Ws(s)];
      const stAsph = new THREE.MeshStandardMaterial({ color: 0x3a3e44, roughness: .92, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -4 });
      const dSteps = 7, wSteps = 48, dA = Ld(-7.5), dB = Ld(-.5), wA = Ws(62), wB = Ws(-12);
      const aPos = new Float32Array((dSteps + 1)*(wSteps + 1)*3), aIdx = [];
      for (let j = 0; j <= wSteps; j++) for (let i = 0; i <= dSteps; i++){
        const dd = lerp(dA, dB, i/dSteps), ww = lerp(wA, wB, j/wSteps), k = (j*(dSteps + 1) + i)*3;
        aPos[k] = dd; aPos[k + 1] = relY(dd, ww) + .04; aPos[k + 2] = ww;
      }
      for (let j = 0; j < wSteps; j++) for (let i = 0; i < dSteps; i++){
        const a = j*(dSteps + 1) + i, b = a + 1, c = a + (dSteps + 1), d2 = c + 1;
        aIdx.push(a, c, b, b, c, d2);
      }
      const aGeo = new THREE.BufferGeometry(); aGeo.setAttribute('position', new THREE.BufferAttribute(aPos, 3)); aGeo.setIndex(aIdx); aGeo.computeVertexNormals();
      const aMesh = new THREE.Mesh(aGeo, stAsph); aMesh.receiveShadow = true; rg.add(aMesh);
      // === Across the street, measured 2026-12-05 (USGS lidar 2018 in the facade frame; video 0:18-0:30). Heights are above the street.
      // Gutter: concrete d -7.5..-8.0 (lidar intensity), vertical curb .15 m at d -8.0..-8.2 (t030), then the hedge planter.
      // Hedges: 1.9 m tall (lidar 90th pct of returns under the carport eave), d -8.2..-9.5, along s 13..32.5 and 41..59; a paved
      // parking spot cut through them at s 10.8..13 (lidar dips to .85 m there; t024 shows the silver pickup nosed into it).
      // Carports: flat dark-wood roofs 3.08 m, eave at d -9.75, back at d -16.5, s 10.5..31.5 and 41.5..58; open beams/rafters at the
      // eave (t024/t028); wood posts set back from the eave; split-face block pillars at the ends (t024/t030; the middle one GUESS).
      // Between them (s 32.5..41) the ground is level paving/planting with one 11 m tree (lidar s 39.5, d -11.5).
      const barkGray = std(0x9c978d, .9), hRand = mulberry(9627826);
      const st0 = s => relY(Ld(-7.6), Ws(s));   // street height at the far gutter
      for (let s0 = -12; s0 < 62; s0 += 4){ const y = st0(s0 + 2);
        rBox(Ld(-8.0), Ld(-7.5), Ws(s0 + 4.02), Ws(s0), y - .1, y + .01, concrete);
        rBox(Ld(-8.2), Ld(-8.0), Ws(s0 + 4.02), Ws(s0), y - .1, y + .15, concrete); }
      const hedgeRun = (sa, sb) => { for (let s0 = sa; s0 < sb - .01; s0 += 2){ const s1 = Math.min(sb, s0 + 2), y = st0((s0 + s1)/2) + .15;
        rBox(Ld(-9.6), Ld(-8.2), Ws(s1), Ws(s0), y - .1, y, soilMat);
        const hh = 1.55 + hRand()*.2, hg = new THREE.Mesh(new THREE.BoxGeometry(1.2, hh, s1 - s0 + .04), hedgeDark); hg.position.set(Ld(-8.9), y + hh/2, Ws((s0 + s1)/2)); hg.castShadow = hg.receiveShadow = true; rg.add(hg);
        for (let k = 0; k < 3; k++){   // lumpy, loosely clipped top and street face, 1.75-2.0 m (lidar 90th pct 1.9)
          const lump = new THREE.Mesh(new THREE.IcosahedronGeometry(.45 + hRand()*.2, 1), k === 1 ? hedgeMid : hedgeDark), f = (k + .5)/3;
          lump.scale.set(1.25, .75, 1.1); lump.position.set(Ld(-8.95 + (hRand() - .5)*.4), y + hh + .05, Ws(s0 + (s1 - s0)*f)); lump.castShadow = true; rg.add(lump);
          const face = new THREE.Mesh(new THREE.IcosahedronGeometry(.4 + hRand()*.15, 1), hedgeMid); face.scale.set(.3, 1.3, 1.2); face.position.set(Ld(-8.32), y + .5 + hRand()*.9, Ws(s0 + (s1 - s0)*f)); rg.add(face); } } };
      hedgeRun(13, 32.5); hedgeRun(5.5, 10.8); hedgeRun(41, 59);
      rBox(Ld(-13.4), Ld(-8.2), Ws(13), Ws(10.8), st0(11.9) - .1, st0(11.9) + .02, concrete);   // the parking spot the pickup uses
      // street trees (lidar crowns: s, d, top height, crown radius). The 15.8 m one (crown at s 14.5, d -7.5) is the multi-trunk tree in t024; its trunk stands in the planter by the pickup spot.
      const streetTree = (s, d, H, R) => {
        const y = relY(Ld(d), Ws(s)), tg = new THREE.Group(); tg.position.set(Ld(d), y, Ws(s));
        const cH = Math.min(H*.55, 2*R + 2), tH = H - cH;   // crown depth from its radius; the trunk is the rest
        for (const [lean, yaw, k] of [[0, 0, 1], [.22, 1.2, .7], [.2, 4.0, .65]]){   // light gray, multi-stemmed (t024)
          const L = (tH + .6)/Math.cos(lean), tr = new THREE.Mesh(new THREE.CylinderGeometry((.05 + H*.006)*k, (.09 + H*.009)*k, L, 6), barkGray);
          tr.position.set(Math.sin(lean)*L/2*Math.cos(yaw), L*Math.cos(lean)/2, Math.sin(lean)*L/2*Math.sin(yaw)); tr.rotation.set(Math.sin(yaw)*lean, 0, -Math.cos(yaw)*lean); tg.add(tr); }
        for (const [ox, oy, oz, rr] of [[0, .55, 0, 1], [-.45, .35, .35, .72], [.45, .4, -.3, .74], [.15, .75, .3, .62]]){
          const cr = new THREE.Mesh(new THREE.IcosahedronGeometry(R*rr, 1), hedgeMid); cr.scale.set(1, cH/(2*R), 1); cr.position.set(ox*R, tH + oy*cH, oz*R); cr.castShadow = true; tg.add(cr); }
        rg.add(tg); };
      for (const [s, d, H, R] of [[0.5, -9, 6.1, 4.1], [5.5, -8.6, 5.3, 4.0], [13.4, -8.7, 15.8, 3.8], [39.5, -11.5, 11.0, 4.2], [47.5, -12.5, 12.2, 4.1], [54.5, -12.5, 12.2, 4.3], [8.5, -19.5, 6.6, 3.9], [61.5, -14.5, 11.5, 4.2], [-7.5, -1.6, 12.4, 3.5]]) streetTree(s, d, H, R);
      // the carports (lidar: top 3.08, eave d -9.75, back d -16.5)
      const cA = Ld(-16.5), cB = Ld(-9.75);
      for (const [sa, sb] of [[10.5, 31.5], [41.5, 58]]){
        const wa2 = Ws(sb), wb2 = Ws(sa), wm = (wa2 + wb2)/2, y = relY((cA + cB)/2, wm) + .02;
        rBox(cA, cB - .1, wa2, wb2, y - .25, y, concrete);   // the parking slab
        const roof = new THREE.Mesh(new THREE.BoxGeometry(cB - cA, .16, wb2 - wa2), darkWood); roof.position.set((cA + cB)/2, y + 3.0, wm); roof.castShadow = roof.receiveShadow = true; rg.add(roof);
        rBox(cB - .22, cB, wa2, wb2, y + 2.62, y + 2.92, darkWood);       // the eave fascia
        rBox(cA, cA + .22, wa2, wb2, y + 2.62, y + 2.92, darkWood);
        rBox(cB - 1.3, cB - 1.06, wa2, wb2, y + 2.55, y + 2.85, darkWood); // the front beam on the posts
        rBox(cA + .4, cA + .64, wa2, wb2, y + 2.55, y + 2.85, darkWood);
        for (let w = wa2 + .3; w < wb2 - .2; w += .6) rBox(cA + .2, cB - .1, w - .04, w + .04, y + 2.72, y + 2.92, darkWood);   // exposed rafters (t024/t028)
        for (let w = wa2 + 2.65; w < wb2 - 1.5; w += 5.3){ rBox(cB - 1.28, cB - 1.08, w - .1, w + .1, y, y + 2.55, darkWood); rBox(cA + .42, cA + .62, w - .1, w + .1, y, y + 2.55, darkWood); }   // posts every 2 stalls (2.65 m stalls, GUESS)
        for (const w of [wa2 + .3, (wa2 + wb2)/2, wb2 - .3]) rBox(cB - 1.6, cB - .4, w - .3, w + .3, y, y + 2.5, stonePier);   // split-face block pillars
      }
      const addTruck = (dd, ww, colHex, yaw = 0) => {
        const ty = relY(dd, ww), tg = new THREE.Group(); tg.position.set(dd, ty + .06, ww); tg.rotation.y = yaw;
        const bm = std(colHex, .35, .55), cab = new THREE.Mesh(new THREE.BoxGeometry(2.1, .75, 1.82), bm); cab.position.set(-1.1, 1.32, 0); tg.add(cab);
        const body = new THREE.Mesh(new THREE.BoxGeometry(5.1, .68, 1.92), bm); body.position.set(0, .68, 0); tg.add(body);
        const wgl = new THREE.Mesh(new THREE.BoxGeometry(1.7, .48, 1.86), winGlassExt); wgl.position.set(-1.05, 1.38, 0); tg.add(wgl);
        for (const wx2 of [-1.55, 1.55]) for (const wz2 of [-.88, .88]){
          const wh = new THREE.Mesh(new THREE.CylinderGeometry(.38, .38, .26, 10), iron);
          wh.rotation.x = Math.PI/2; wh.position.set(wx2, .38, wz2); tg.add(wh);
        }
        rg.add(tg);
      };
      addTruck(Ld(-10.5), Ws(11.9), 0x9aa3ab, 0);   // the silver pickup (t024), nosed into the parking spot, tailgate to the street
      addTruck(Ld(-13.6), Ws(29), 0x1e2226, 0);   // (a car parked in a stall; the video shows cars in most stalls)
    }

    // === 4B. THE ROW, measured: six 10.0 m units as mirrored pairs along Finisterra St (s -4.5..55.5); #96 is w 0..10 ===
    // Sources (FINDINGS.md massing + facade, and the lidar depth profile of 2026-12-05): garage door 16'x7' with its face at lidar d 1.5;
    yield;
    // the deck over the garage (knee wall front d 1.15, top 3.5 m above the street, floor = the main floor); the bay box over the porch
    // (d 0.5..4.0, top 5.85 m); front door 3'0"x6'8" at d 3.0; living/master front wall d 3.6; one tile roof plane z = 5.7 + 0.475(d - 4)
    // up to the ridge (d 8.0, 7.62 m), the back slope to 6.87 m at d 9.5, flat roof 5.8 m behind; chimney 8.4 m at u 2..4, d 3.5..5.25.
    // Heights below are above the garage floor (y0 = street + .12). u = 0 at the unit's bay-side party wall; a mirrored unit flips u.
    // GUESS: window sizes in the bay and the slot, slider widths (t043 pixels, about +-0.2 m), the porch pier spots, everything behind
    // d 9.5 on the neighbors (drawn as plain flat-roofed mass).
    const SOF = 2.45, BAYH = 5.63, CHIMH = 8.28, FLATH = 5.68, KNEE = 3.38, RAIL = 3.95;   // (BAYH + its .1 cap = 5.73 over the garage floor = the lidar's 5.85 over the street)
    const roofZ = d => d <= 8 ? 5.58 + .475*(d - 4) : d <= 9.5 ? 7.50 - .5*(d - 8) : FLATH;   // the outside top of the roof (lidar)
    const finShell = (w0, mirror, isHome) => {
      const Wu = u => mirror ? w0 + 10 - u : w0 + u, Ld = d => d - 1.4, dEnd = isHome ? 18.45 : 17.5;   // (#96's back stays at Gemini's kitchen wall until item 10)
      const B = (d0, d1, u0, u1, h0, h1, mat, solid = false) => { const a = Wu(u0), b = Wu(u1); return rBox(Ld(d0), Ld(d1), Math.min(a, b), Math.max(a, b), h0, h1, mat, solid && isHome); };
      const B2 = (d0, d1, u0, u1, h0, h1, mat, solid = false) => { if (!isHome) return B(d0, d1, u0, u1, h0, h1, mat); const a = Wu(u0), b = Wu(u1); return rBox2(Ld(d0), Ld(d1), Math.min(a, b), Math.max(a, b), h0 - y2, h1 - y2, mat, solid); };
      const slab = (d0, d1, u0, u1, mat) => {   // a roof slab whose top runs along roofZ from d0 to d1
        const z0 = roofZ(d0), z1 = roofZ(d1), L = Math.hypot(d1 - d0, z1 - z0), m = new THREE.Mesh(new THREE.BoxGeometry(L + .02, .2, Math.abs(Wu(u1) - Wu(u0))), mat);
        m.position.set(Ld((d0 + d1)/2), (z0 + z1)/2 - .1, (Wu(u0) + Wu(u1))/2); m.rotation.z = Math.atan2(z1 - z0, d1 - d0); m.castShadow = m.receiveShadow = true; rg.add(m); };
      const ramp = (d0, d1, u0, u1) => {   // concrete from the street edge (d0) up to the garage floor (d1)
        const wm = (Wu(u0) + Wu(u1))/2, ySt = relY(Ld(d0), wm) + .04, L = d1 - d0, m = new THREE.Mesh(new THREE.BoxGeometry(Math.hypot(L, ySt), .12, Math.abs(u1 - u0)), concrete);
        m.position.set(Ld((d0 + d1)/2), ySt/2 - .04, wm); m.rotation.z = Math.atan2(-ySt, L); m.receiveShadow = true; rg.add(m); };
      const side = u => {   // the party/side wall up to the roof line (one per unit side, set .03 in so pairs don't fight)
        const dS = u < 5 ? 2.5 : 1.5, z = Wu(u < 5 ? u + .03 : u - .03), sh = new THREE.Shape(), P = [[dS, 0], [dS, u < 5 ? BAYH : SOF], [3.6, u < 5 ? BAYH : roofZ(3.6)], [8, roofZ(8)], [9.5, roofZ(9.5)], [9.5, FLATH], [dEnd, FLATH], [dEnd, 0]];
        sh.moveTo(Ld(P[0][0]), P[0][1]); for (const [d, h] of P.slice(1)) sh.lineTo(Ld(d), h);
        const m = new THREE.Mesh(new THREE.ShapeGeometry(sh), stuccoWall); m.position.z = z; m.castShadow = m.receiveShadow = true; rg.add(m); };
      // the garage (door 4.88 x 2.13 centred at u 7.0, face d 1.5) and its apron
      B(1.5, 1.72, 4.0, 4.56, 0, SOF, stuccoSand, true); B(1.5, 1.72, 9.44, 10, 0, SOF, stuccoSand, true); B(1.5, 1.72, 4.56, 9.44, 2.13, SOF, stuccoSand);
      B(1.44, 1.56, 4.48, 4.56, 0, 2.21, trimBr); B(1.44, 1.56, 9.44, 9.52, 0, 2.21, trimBr); B(1.44, 1.56, 4.48, 9.52, 2.13, 2.21, trimBr);
      { const gd = new THREE.Mesh(new THREE.PlaneGeometry(4.88, 2.13), garageMat); gd.rotation.y = -Math.PI/2; gd.position.set(Ld(1.6), 1.065, Wu(7)); rg.add(gd); }
      if (isHome) rBox(Ld(1.52), Ld(1.68), 4.56, 9.44, 0, 2.13, null, true);   // (it's closed: you go in by the front door, like Kevin's video)
      ramp(-.5, 1.5, 4.0, 10);
      // the porch under the bay: walk, planter, corner column, side walls, the entry wall with the front door (u 1.7..2.6144) at d 3.0
      ramp(-.5, .5, .6, 2.6); B(.5, 3.0, .6, 3.85, -.06, .04, concrete);
      B(-.3, 1.4, 2.75, 3.85, relY(Ld(.5), Wu(3.3)) - .1, .1, soilMat);
      for (const [d, u, rr, hh] of [[.45, 3.05, .5, .62], [.75, 3.55, .48, .55], [.2, 3.5, .38, .42], [.9, 2.95, .4, .45]]){   // the shrub (t043/t046)
        const sb = new THREE.Mesh(new THREE.IcosahedronGeometry(rr, 1), hedgeMid); sb.scale.set(1, hh/rr, 1); sb.position.set(Ld(d), .1 + hh*.85, Wu(u)); sb.castShadow = true; rg.add(sb); }
      B(.42, .62, .4, 3.85, SOF - .26, SOF, darkWood);   // the dark wood header across the porch opening (t043/t046)
      B(.5, .8, .4, .7, 0, SOF, stuccoSand, true); B(.8, 3.0, .4, .6, 0, SOF, stuccoSand, true); B(1.5, 3.0, 3.85, 4.0, 0, SOF, stuccoSand, true);
      const entryRight=1.7+doorWidth;
      B(3.0,3.2,.6,1.7,0,SOF,stuccoSand,true);
      B(3.0,3.2,entryRight,3.85,0,SOF,stuccoSand,true);
      B(3.0,3.2,1.7,entryRight,2.03,SOF,stuccoSand);
      B(2.96,3.0,1.63,1.7,0,2.1,trimBr);
      B(2.96,3.0,entryRight,entryRight+.07,0,2.1,trimBr);
      B(2.96,3.0,1.63,entryRight+.07,2.03,2.1,trimBr);
      if (isHome){
        // Inward swing, hinges on the right as seen from the porch (0:59).
        // Swing past 90 degrees so the path between the door and shoe bench
        // remains usable on the turn into the garage.
        const swing = 69*Math.PI/180, hinge = new THREE.Group();
        hinge.name='front-door'; hinge.position.set(Ld(3.2),0,entryRight-.03); hinge.rotation.y = -swing; rg.add(hinge);
        addBox(hinge,doorWidth,2.03,.06,doorWidth/2,1.015,0,doorMat);
        for(let i=0;i<18;i++){
          const along=(i+.5)*doorWidth/18, d=Ld(3.2)+Math.cos(swing)*along, w=entryRight-.03+Math.sin(swing)*along;
          markSolid(r.grid,d-.034,d+.034,w-.034,w+.034,2.03);
        }
        const wreath = new THREE.Mesh(new THREE.TorusGeometry(.155, .045, 7, 24), hedgeMid);
        wreath.position.set(doorWidth/2, 1.54, -.07); hinge.add(wreath);
        for (let i = 0; i < 8; i++){
          const berry = new THREE.Mesh(new THREE.IcosahedronGeometry(.024), i ? holRed : cedar);
          berry.position.set(doorWidth/2 + .16*Math.sin(i*TAU/8), 1.54 + .16*Math.cos(i*TAU/8), -.11); hinge.add(berry);
        }
        addBox(hinge,.06,.07,.07,doorWidth-.09,.965,-.065,bronzeFrame);
        // 0:55. A dark ribbed runner under a smaller, edged coir mat.
        const runner = canvasTex(128,128,(x,w,h) => {
          x.fillStyle='#343435'; x.fillRect(0,0,w,h);
          x.fillStyle='#474747';
          for(let i=4;i<w-4;i+=3) x.fillRect(i,4,1,h-8);
        },false);
        const coir = canvasTex(128,256,(x,w,h) => {
          const rand=mulberry(55);
          x.fillStyle='#ab8964'; x.fillRect(0,0,w,h);
          for(let i=0;i<2200;i++){
            x.fillStyle=i%2?'#73553b88':'#e1c09488';
            x.fillRect(rand()*w,rand()*h,1,3);
          }
          x.strokeStyle='#45362c'; x.lineWidth=6; x.strokeRect(4,4,w-8,h-8);
        },false);
        B(1.83, 2.91, 1.65, 2.66, .04, .049, new THREE.MeshStandardMaterial({map:runner,roughness:.96}));
        B(2.42, 2.91, 1.70, entryRight, .049, .064, new THREE.MeshStandardMaterial({map:coir,roughness:.98}));
        B(1.92, 2.78, 3.825, 3.85, .13, .82, stuccoSandCap);
        for (let h = .20; h < .78; h += .045) B(2, 2.70, 3.81, 3.83, h, h+.027, stuccoSand);
        rBox(Ld(.02), Ld(1.11), 2.78, 3.83, .04, .93, null, true);
      }
      else { const fd = new THREE.Mesh(new THREE.PlaneGeometry(doorWidth, 2.03), doorMat); fd.rotation.y = -Math.PI/2; fd.position.set(Ld(2.99), 1.015, Wu(1.7+doorWidth/2)); rg.add(fd); }
      if (!isHome){ B(2.9, 3.0, 3.0, 3.2, 1.95, 2.3, iron); B(2.86, 2.9, 3.04, 3.16, 2.0, 2.24, warmLit); } // Home lantern is a live detail.
      if (isHome){   // "27826" under the lantern (t043)
        const nt = canvasTex(256, 64, (x, w, h) => { x.fillStyle = '#e9dcc0'; x.fillRect(0, 0, w, h); x.fillStyle = '#3b2b1e'; x.font = 'bold 46px Georgia, serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('27826', w/2, h/2 + 2); }, false, true);
        const nm = new THREE.Mesh(new THREE.PlaneGeometry(.44, .11), new THREE.MeshStandardMaterial({ map: nt, roughness: .6 })); nm.rotation.y = -Math.PI/2; nm.position.set(Ld(2.97), 1.72, Wu(3.12)); rg.add(nm);
      }
      // the slot between neighbouring bays (u 0..0.5, open to the sky from d 0.5 to 2.5) and its tall windows (GUESS sizes)
      B(2.5, 2.7, 0, .5, 0, BAYH, stuccoSand); B(2.46, 2.52, .08, .42, .5, 2.2, winGlassExt); B(2.46, 2.52, .08, .42, 2.9, 5.2, winGlassExt);
      // the bay box over the porch (lidar: front face at d 0.5, full width u 0.5..4 behind, top 5.85 m above the street)
      { const pts = [[.5, 1.1], [.5, 3.4], [1.1, 4.0], [4.0, 4.0], [4.0, .5], [1.1, .5]], sh = new THREE.Shape();
        sh.moveTo(Ld(pts[0][0]), -Wu(pts[0][1])); for (const [d, u] of pts.slice(1)) sh.lineTo(Ld(d), -Wu(u)); sh.closePath();
        const ex = (bot, top, mat) => { const m = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: top - bot, bevelEnabled: false }), mat); m.rotation.x = -Math.PI/2; m.position.y = bot; m.castShadow = m.receiveShadow = true; rg.add(m); };
        if (!isHome) ex(SOF, BAYH, stuccoSand);
        else {
          ex(SOF, y2 - .012, stuccoSand);  // Leave room for the finished oak surface.
          ex(BAYH - .3, BAYH, stuccoSand);
          // Three openings wrap the deck corner (2:59–3:09, 8:00). The opposite chamfer is solid.
          B2(1.1, 3.29, .5, .65, y2, BAYH - .3, stuccoSand, true);
          const bayWall = (side, a, b, l, h) => {
            const part = (lo, hi, bottom, top, mat, solid=false) => side
              ? B2(lo, hi, 3.85, 4, y2+bottom, y2+top, mat, solid)
              : B2(.5, .65, lo, hi, y2+bottom, y2+top, mat, solid);
            part(a,l,0,2.70,stuccoSand,true); part(h,b,0,2.70,stuccoSand,true);
            part(l,h,0,.97,stuccoSand,true); part(l,h,2.28,2.70,stuccoSand);
            part(l,h,.97,1.02,bronzeFrame); part(l,h,2.23,2.28,bronzeFrame);
            for (const u of [l,h-.045]) part(u,u+.045,1.02,2.23,bronzeFrame);
            part(l+.045,h-.045,1.02,2.23,winGlassClear).scale[side?'z':'x'] = .12;
            if (side) part((l+h)/2-.02,(l+h)/2+.02,1.02,2.23,bronzeFrame);
          };
          bayWall(false,1.1,3.4,2.63,3.27);
          bayWall(true,1.1,3.6,1.23,2.84);
        }
        ex(BAYH, BAYH + .1, stuccoSandCap);
        if (!isHome){
          B(.47,.53,2.63,3.27,y2+.97,y2+2.28,winGlassExt);
          B(1.23,2.84,3.97,4.03,y2+.97,y2+2.28,winGlassExt);
        }
        for (const [u0,u1] of [[1.1,.5],[3.4,4]]){
          const a = Wu(u0), b = Wu(u1), ang = -Math.atan2(b-a,.6), cx = Ld(.8), cz = (a+b)/2;
          const band = (offset,width,lo,hi,mat,depth=.15) => {
            const m = new THREE.Mesh(new THREE.BoxGeometry(width,hi-lo,depth),mat);
            m.position.set(cx+offset*Math.cos(ang),(lo+hi)/2,cz-offset*Math.sin(ang));
            m.rotation.y = ang; rg.add(m);
          };
          if (!isHome){
            if (u1===4) band(0,.57,y2+.97,y2+2.28,winGlassExt,.19);
            continue;
          }
          if (u1===4){
            band(0,.85,SOF,y2+.97,stuccoSand); band(0,.85,y2+2.28,BAYH-.3,stuccoSand);
            for (const sign of [-1,1]){
              band(sign*.365,.12,y2+.97,y2+2.28,stuccoSand);
              band(sign*.285,.04,y2+.97,y2+2.28,bronzeFrame);
            }
            band(0,.53,y2+.97,y2+1.02,bronzeFrame); band(0,.53,y2+2.23,y2+2.28,bronzeFrame);
            band(0,.53,y2+1.02,y2+2.23,winGlassClear,.02);
          } else band(0,.85,SOF,BAYH-.3,stuccoSand);
          // Step the collision bounds along each diagonal to avoid blocking the entire corner.
          for (let k=0;k<12;k++){
            const u = lerp(a,b,(k+.5)/12);
            markSolid(r.grid2,-.9+.05*k,-.85+.05*k,u-.08,u+.08,2.7);
          }
        }
      }
      // the deck over the garage: floor slab (its underside is the garage soffit), stucco knee wall + wood cap + black iron railing
      // Only the walking face has the brown deck coating (7:46, 8:14).
      const slabFinish = isHome ? [concrete,concrete,std(0x987968,.88),concrete,concrete,concrete] : concrete;
      B(1.4, 3.6, 4.0, 10, SOF, y2 + .04, slabFinish);
      B2(1.15, 1.4, 4.0, 10, SOF, KNEE, stuccoSand, true); B(1.12, 1.43, 4.0, 10, KNEE, KNEE + .06, isHome ? stuccoSandCap : cedar);
      for (let u = 4.15; u < 9.9; u += .3) B(1.25, 1.29, u, u + .025, KNEE + .06, RAIL, iron);
      B(1.22, 1.32, 4.0, 9.88, RAIL - .04, RAIL, isHome ? taupeWood : iron);
      B2(1.15, 3.6, 9.88, 10, SOF, 4.85, stuccoSand, true);   // the tall divider at the party wall (t046)
      // The pair visible from the gate (0:19, 0:45). The end unit has
      // three swags of greenery. The next balcony has fine lights and a bow.
      if (isHome || w0===rowMax-W){
        const strand=(a,b,sag,radius,mat)=>{
          const points=[];
          for(let i=0;i<=12;i++){
            const t=i/12;
            points.push(new THREE.Vector3(Ld(1.05),KNEE+.04-4*sag*t*(1-t),Wu(lerp(a,b,t))));
          }
          rg.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points),16,radius,6),mat));
        };
        if(isHome){
          for(const side of [-1,1]){
            for(const sag of [.21,.34]) strand(7,7+side*2.18,sag,.012,iron);
            const loop=new THREE.Mesh(new THREE.SphereGeometry(1,10,6),holRed);
            loop.position.set(Ld(.99),KNEE-.10,7+side*.14);
            loop.scale.set(.067,.114,.16); loop.rotation.x=-side*.22; rg.add(loop);
            const tail=B(.97,1.02,6.94+side*.09,7.06+side*.09,KNEE-.42,KNEE-.13,holRed);
            tail.rotation.x=-side*.46;
          }
          const knot=new THREE.Mesh(new THREE.IcosahedronGeometry(.083,1),holRed);
          knot.position.set(Ld(.94),KNEE-.10,7); rg.add(knot);
        } else {
          for(const u of [4.3,6.1,7.9]) strand(u,u+1.8,.78,.065,hedgeDark);
          const ring=new THREE.Mesh(new THREE.TorusGeometry(.17,.042,6,20),hedgeMid);
          ring.rotation.y=Math.PI/2; ring.position.set(Ld(1.04),KNEE-.22,Wu(7)); rg.add(ring);
        }
      }
      if (isHome){
        // 7:46–8:17. The furniture hugs the ends and the pier between the sliding doors.
        const floor = y2 + .04;
        const deckBox = (a,b,c,d,h,k,mat,solid=false) => B2(a,b,c,d,floor+h,floor+k,mat,solid);
        const detail = (geometry,mat,d,u,h) => {
          const mesh = new THREE.Mesh(geometry,mat);
          mesh.position.set(Ld(d),h,u); mesh.castShadow = mesh.receiveShadow = true; rg.add(mesh); return mesh;
        };
        const canvas = (paint,height=256) => new THREE.MeshStandardMaterial({map:canvasTex(256,height,paint,false),roughness:.91,side:THREE.DoubleSide});
        const leaves = canvas((x,w,h) => {
          x.fillStyle='#b39c85'; x.fillRect(0,0,w,h);
          // Large, overlapping cream fronds run to the bound edges (8:14).
          x.strokeStyle='#e7d9c5'; x.lineWidth=3; x.lineCap='round';
          for(const [cx,cy,angle] of [[38,50,-.8],[185,65,.85],[70,200,.65],[215,231,-.5],[12,325,-.25],[145,373,.9],[245,474,-.9],[65,495,.45]]){
            x.save(); x.translate(cx,cy); x.rotate(angle);
            x.beginPath(); x.moveTo(0,-105); x.quadraticCurveTo(-9,0,0,100);
            for(let k=-75;k<100;k+=9){
              const span=60*Math.sqrt(1-(k/102)**2);
              for(const sign of [-1,1]){
                x.moveTo(-4+4*(k/100)**2,k);
                x.quadraticCurveTo(sign*span*.72,k-22,sign*span,k-56);
              }
            }
            x.stroke(); x.restore();
          }
          x.strokeStyle='#645040'; x.lineWidth=4; x.strokeRect(0,0,w,h);
        },512);
        deckBox(1.64,3.36,5.30,8.13,.001,.009,leaves);
        const cane = canvas(x => {
          x.clearRect(0,0,256,256); x.strokeStyle='#684531'; x.lineWidth=3;
          for(let k=-256;k<=512;k+=12){x.beginPath(); x.moveTo(k,0); x.lineTo(k+256,256); x.moveTo(k,0); x.lineTo(k-256,256); x.stroke();}
        });
        cane.alphaTest=.45;
        deckBox(2.83,3.42,6.04,7.23,.38,.43,cane,true);
        deckBox(3.38,3.43,6.04,7.23,.42,.88,cane);
        deckBox(3.37,3.44,6.04,7.23,.86,.90,trimBr);
        deckBox(2.82,2.87,6.04,7.23,.37,.43,trimBr);
        for(const u of [6.04,7.18]){
          for(const d of [2.83,3.38]) deckBox(d,d+.05,u,u+.05,.01,.66,trimBr);
          deckBox(2.83,3.43,u,u+.05,.62,.67,trimBr);
          deckBox(2.86,3.39,u,u+.04,.42,.62,cane);
        }
        const [sx,,sz] = P3r(3.10-1.4,6.64,y0+floor);
        addSeat(sx,sz,{y:y0+floor+.44,f:[-r.nx,r.ny]});
        // The fabric grill cover tapers above its shelves.
        const cover = canvas(x => {
          // Long folds and a stitched seam in the charcoal fabric (7:51).
          const folds=x.createLinearGradient(0,0,256,34);
          for(const [i,color] of ['#252c36','#38404b','#454e5a','#222833','#363e4a','#404954','#2a3038','#414a56','#252c36'].entries())
            folds.addColorStop(i/8,color);
          x.fillStyle=folds; x.fillRect(0,0,256,256);
          x.strokeStyle='#69717b'; x.lineWidth=1.5;
          x.beginPath(); x.moveTo(0,36); x.quadraticCurveTo(130,57,256,36); x.stroke();
        });
        deckBox(2.00,2.98,8.94,9.64,.06,.75,cover,true);
        const hood = detail(new THREE.CylinderGeometry(.39,.69,.43,4), cover,2.49,9.29,floor+.96);
        hood.geometry.rotateY(Math.PI/4); hood.scale.z=.71;
        deckBox(2.35,2.63,8.91,8.95,.67,.70,iron);
        const striped = canvas(x => {
          x.fillStyle='#e4e0cb'; x.fillRect(0,0,256,256);
          for(let i=0;i<256;i+=64){
            x.fillStyle='#dece6b'; x.fillRect(i,0,26,256);
            x.fillStyle='#87aaca'; x.fillRect(i+32,0,5,256); x.fillRect(i+53,0,5,256);
          }
        });
        deckBox(3.03,3.54,9.14,9.62,.37,.40,striped,true);
        deckBox(3.03,3.54,9.60,9.64,.39,.94,striped);
        for(const d of [3.00,3.54]){
          deckBox(d,d+.03,9.12,9.65,.56,.59,stucco);
          for(const u of [9.15,9.59]) deckBox(d,d+.03,u,u+.03,0,.58,stucco);
        }
        // Pots along the bay end, the parapet and the recessed porch.
        for(const [d,u,radius,base,finish] of [[1.64,4.48,.21,floor,iron],[1.63,5.10,.16,floor,iron],[1.61,9.59,.15,floor,deckRust],[2.73,3.29,.20,.04,deckRust],[1.12,9.69,.23,0,deckRust]]){
          const h=radius*1.65;
          detail(new THREE.CylinderGeometry(radius,radius*.68,h,12),finish,d,u,base+h/2);
          for(let i=0;i<5;i++){
            const a=i*TAU/5;
            const leaf=detail(new THREE.IcosahedronGeometry(radius*.56),i%2?hedgeMid:hedgeLight,d+radius*.52*Math.sin(a),u+radius*.52*Math.cos(a),base+h+radius*.58);
            leaf.scale.y=1.93; leaf.rotation.set(.65*Math.cos(a),0,-.65*Math.sin(a));
          }
          if(base===floor) deckBox(d-radius,d+radius,u-radius,u+radius,0,h,soilMat,true).visible=false;
          else rBox(Ld(d-radius),Ld(d+radius),u-radius,u+radius,base,base+h,null,true);
        }
        // The tall narrow plant between the two garage doors.
        const stem=detail(new THREE.CylinderGeometry(.018,.038,1.17,7),cedar,1.12,9.69,.96);
        stem.rotation.x=-.11;
        for(let i=0;i<10;i++){
          const angle=TAU*i/10;
          const leaf=detail(new THREE.IcosahedronGeometry(1,1),i%2?hedgeMid:hedgeLight,
            1.12+.16*Math.sin(angle),9.62+.16*Math.cos(angle),1.5+.06*(i%3));
          leaf.scale.set(.054,.235,.026); leaf.rotation.set(1.16,angle,0,'YXZ');
        }
        deckBox(2.10,3.19,4.03,4.39,0,.35,cedar,true);
        for(const d of [2.28,2.62,2.98]) detail(new THREE.IcosahedronGeometry(.17,1),hedgeMid,d,4.20,floor+.38);
        deckBox(3.37,3.60,6.59,6.71,1.88,1.94,iron);
        detail(new THREE.CylinderGeometry(.115,.075,.23,6),warmLit,3.40,6.65,floor+1.76);
        detail(new THREE.ConeGeometry(.16,.12,6),iron,3.40,6.65,floor+1.93);
        deckBox(3.32,3.48,6.57,6.73,1.61,1.65,iron);
        for(const u of [4.41,4.94,5.47,6,6.53,7.06,7.59,8.12,8.65,9.18,9.71])
          detail(new THREE.SphereGeometry(.032,6,5),warmLit,1.33,u,RAIL-.08);
      }
      // the front wall behind the deck (d 3.6) with the living-room slider (u 4.4..6.2) and the master slider (u 7.3..9.1), 2.1 m tall
      for (const [a, b] of [[4.0, 4.4], [6.2, 7.3], [9.1, 10]]) B2(3.6, 3.8, a, b, y2, roofZ(3.6), stuccoSand, true);
      for (const [a, b] of [[4.4, 6.2], [7.3, 9.1]]){
        const header=B2(3.6,3.8,a,b,y2+2.1,roofZ(3.6),stuccoSand);
        if(isHome && a===7.3) header.name='primary-slider-header';
        B(3.58, 3.66, a, a + .05, y2, y2 + 2.1, bronzeFrame); B(3.58, 3.66, b - .05, b, y2, y2 + 2.1, bronzeFrame); B(3.58, 3.66, a, b, y2 + 2.05, y2 + 2.1, bronzeFrame);
        const m = (a + b)/2; B2(3.62, 3.66, isHome ? m : a, b, y2, y2 + 2.05, isHome ? winGlassClear : winGlassExt, true);   // The moving panels are in mv-interior.
      }
      // the roof: one tile plane from the eave (d 3.0; d 4.0 behind the bay box) to the ridge at d 8, the back slope to d 9.5, a short
      // stucco step down to the flat roof, which runs back to the uphill row
      slab(3.0, 8.0, 0, .5, tileMat); slab(4.0, 8.0, .5, 4.0, tileMat); slab(3.0, 8.0, 4.0, 10, tileMat); slab(8.0, 9.5, 0, 10, tileMat);
      B(9.4, 9.6, 0, 10, FLATH, roofZ(9.5), stuccoSand);
      if (isHome){
        // Convert the hall and bedroom edges to the roof's street datum.
        B(9.5, 12.08+1.4, 0, 10, FLATH-.25, FLATH, stuccoSand);
        B(12.08+1.4, dEnd, 0, 5.2, FLATH-.25, FLATH, stuccoSand);
        B(12.08+1.4, patioD+1.4, 6.08, 10, FLATH-.25, FLATH, stuccoSand);
      }
      else B(9.5, dEnd, 0, 10, FLATH - .25, FLATH, stuccoSand);
      B(3.5, 5.25, 2.0, 4.0, isHome ? 5.3 : 4.0, CHIMH, stuccoSand); B(3.45, 5.3, 1.95, 4.05, CHIMH, CHIMH + .12, stuccoSandCap);
      side(0); side(10);
      B(dEnd - .2, dEnd, 0, 10, isHome ? y2 : 0, FLATH, stuccoSand);
      if (!isHome){ B(3.8, dEnd - .2, .1, 9.9, 0, FLATH - .25, stuccoSand); B(1.72, 3.6, 4.0, 9.9, 0, SOF, stuccoSand); }   // (the neighbours' insides: plain mass)
    };
    for(let w=rowMin;w<rowMax;w+=W){
      finShell(w,(w/W)%2!==0,w===0);
      yield;
    }

    // === 4C. THE UPHILL ROW behind (lidar: d 17.5..29, roofs 12..15.5 m above the street on ground 3..6.5 m higher; its walls facing
    // our courtyards are blank stucco, video 4:21-4:31). Plain massing; behind #96 it starts 1 m further back until item 10 moves the kitchen.
    addShedBlock(17.5 - 1.4, 28.5 - 1.4, rowMin-4, 0, -.6, 14.8, 12.8, { chimney: .3, chimneyW: .3 });
    addShedBlock(18.5 - 1.4, 28.5 - 1.4, 0, 10, -.6, 14.8, 12.8);
    addShedBlock(17.5 - 1.4, 28.5 - 1.4, W, rowMax+4, -.6, 14.8, 12.8, { chimney: .3, chimneyW: .55 });

    // Keep the existing indoor meshes and their collision maps together.
    rg.entry={first:rg.children.length,doorWidth,markSolid};
    homeFit = true;   // (see the note at the top of this block)
    yield;
    // 4D. Finisterra interior. Approximate reflected light with the shared materials.
    // The white door trim must stay lighter than the beige walls in the shaded hall (5:06).
    const inWall = new THREE.MeshStandardMaterial({ color: 0xdad0be, roughness: .86, emissive: 0x998a76, emissiveIntensity: .55 });
    const CEIL_BASE = 0x9a8a78, CEIL_GLOW = 0xa2a2a0;   // (indoor ceilings, item 7b: tuned so the garage ceiling reads ~140 grey like t093)
    const inCeil = new THREE.MeshStandardMaterial({ color: 0xf7f7f5, roughness: .90, emissive: 0x5a5a58, emissiveIntensity: .50 });
    const inWhite = new THREE.MeshStandardMaterial({ color: 0xf8f8f6, roughness: .55, emissive: 0xacaaa3, emissiveIntensity: .59 });
    const inOak = new THREE.MeshStandardMaterial({ color: 0xb9824e, roughness: .56, emissive: 0x775437, emissiveIntensity: .46 });
    const inTile = new THREE.MeshStandardMaterial({ color: 0xd8cebe, roughness: .42, emissive: 0x8c8171, emissiveIntensity: .48 });
    // Shared house finishes. Keep the existing bounced light and leave furniture untextured.
    const oakFloor = inOak.clone(), tileFloor = inTile.clone();
    // The roof screens direct sun. Retain the wood grain in the indirect
    // component as well, so vertical risers and horizontal boards match.
    oakFloor.color.set(0x896f5c); tileFloor.color.set(0xd5c6b5);
    oakFloor.map = canvasTex(512, 256, (x, w, h) => {
      const len = w/2, pitch = h/8;
      const shades = ['#c18a53','#b47e4a','#bc844e','#b17a47','#bf8956','#b8814e'];
      for (let row = 0; row < 8; row++){
        const offset = Math.floor((row*.382 % 1)*len), y = row*pitch;
        for (let col = 0; col < 3; col++){
          // Repeat the cut board at the opposite edge with identical grain.
          const grain = mulberry(row*2 + col%2 + 1200), start = col*len - offset;
          x.fillStyle = shades[Math.floor(grain()*shades.length)];
          x.fillRect(start, y, len, pitch);
          for (let j = 0; j < 24; j++){
            const a = start + grain()*len*.8, b = a + grain()*(start + len - a);
            const v = y + 2 + grain()*(pitch - 4);
            x.strokeStyle = grain() < .5 ? '#6c361d33' : '#ffdb9f38';
            x.lineWidth = .5 + grain()*1.2;
            x.beginPath(); x.moveTo(a, v);
            x.bezierCurveTo((2*a+b)/3, v+grain()*4-2, (a+2*b)/3, v+grain()*4-2, b, v);
            x.stroke();
          }
          x.fillStyle = '#603b2170'; x.fillRect(start, y, 1, pitch);
        }
        x.fillStyle = '#65381366'; x.fillRect(0, y, w, 1);
        x.fillStyle = '#ffdfa637'; x.fillRect(0, y+1, w, 1);
      }
    });
    oakFloor.emissiveMap=oakFloor.map;
    oakFloor.emissive.setHex(0xe3d2bc); oakFloor.emissiveIntensity=.58;
    oakFloor.roughness=.81;
    const stairOak=oakFloor.clone();
    stairOak.emissiveIntensity=.9;
    const nosing=std(0x906235,.78);
    nosing.emissive.setHex(0x906337); nosing.emissiveIntensity=.57;
    tileFloor.map = canvasTex(256, 256, (x, w, h) => {
      const rand = mulberry(221), size = w/2;
      x.fillStyle = '#ab9e8b'; x.fillRect(0, 0, w, h);
      ['#dbd1c1','#ded3c3','#d9cebd','#dcd2c2'].forEach((shade, i) => {
        const u = i%2*size, v = Math.floor(i/2)*size;
        x.fillStyle = '#eee5d7'; x.fillRect(u+1, v+1, size-1, size-1);
        x.fillStyle = shade; x.fillRect(u+2, v+2, size-2, size-2);
        for (let j = 0; j < 90; j++){
          x.fillStyle = j%2 ? '#fff8dc10' : '#8f74500c';
          x.beginPath(); x.arc(u+9+rand()*(size-18), v+9+rand()*(size-18), 1+rand()*6, 0, TAU); x.fill();
        }
      });
    });
    // House-space UVs keep the 1.22 m planks and 41 cm tiles continuous across slab boundaries.
    function floorBox(box, da, db, wa, wb, ha, hb, finish, tread = false){
      const mesh = box(da, db, wa, wb, ha, hb, finish);
      if (!mesh) return;
      const {position, normal, uv} = mesh.geometry.attributes;
      const tiled = finish === tileFloor;
      for (let i = 0; i < uv.count; i++){
        const d = mesh.position.x + position.getX(i), u = mesh.position.z + position.getZ(i);
        const y = mesh.position.y + position.getY(i);
        const along = normal.getX(i) ? y : d, across = normal.getZ(i) ? y : u;
        uv.setXY(i, (tread ? across : along)/(tiled ? .82 : 2.44), (tread ? along : across)/(tiled ? .82 : 1.22));
      }
    }
    const inGarageFloor = new THREE.MeshStandardMaterial({ color: 0xb4afa6, roughness: .85, emissive: 0x3c3a36, emissiveIntensity: .35 });
    const sofaGray = new THREE.MeshStandardMaterial({ color: 0x5d646b, roughness: .88, emissive: 0x202326, emissiveIntensity: .32 });
    const bedBlue = new THREE.MeshStandardMaterial({ color: 0x1d4e78, roughness: .85, emissive: 0x0d2438, emissiveIntensity: .32 });
    const bedTeal = new THREE.MeshStandardMaterial({ color: 0x2e7a6d, roughness: .85, emissive: 0x12302b, emissiveIntensity: .32 });
    const espresso = std(0x3a2a20, .65), plaidMat = new THREE.MeshStandardMaterial({ map: canvasTex(128, 128, (x, w, h) => {
      x.fillStyle='#b42c46'; x.fillRect(0,0,w,h);
      x.fillStyle='#235343'; x.fillRect(0,0,w/2,h); x.fillRect(0,0,w,h/2);
      x.fillStyle='#132c2d'; x.fillRect(0,0,w/2,h/2);
      for(const o of [0,64]){
        x.fillStyle='#eeddb8'; x.fillRect(o,0,3,h); x.fillRect(0,o,w,3);
        x.fillStyle='#ece4db88'; x.fillRect(o+6,0,1,h); x.fillRect(0,o+6,w,1);
      }
      x.fillStyle='#fff1cf23';
      for(let i=0;i<128;i+=4) for(let j=-128;j<128;j+=4) x.fillRect(i,(i+j+128)%128,1,3);
    }, true), roughness: .85, emissive:0x321417 });
    const graniteTex = canvasTex(256, 256, (x, w, h) => {
      x.fillStyle = '#b29a83'; x.fillRect(0, 0, w, h);
      const rand = mulberry(96);
      for(const color of ['#a3876b','#c4b49d','#736150','#e3dbcd','#917965','#574134']){
        x.fillStyle=color;
        for(let j=0;j<1500;j++) x.fillRect(rand()*w,rand()*h,.55+rand()*2,.5+rand()*1.8);
      }
    }, true);
    const inGranite = new THREE.MeshStandardMaterial({ map: graniteTex, roughness: .32, emissive: 0x786a58, emissiveIntensity: .40 });
    // Paint fine joinery onto the door faces instead of drawing each strip as a mesh.
    const joinery = (style) => new THREE.MeshStandardMaterial({roughness:.62, emissive:0x98958d, emissiveIntensity:.50, map:canvasTex(256,512,(x,w,h)=>{
      x.fillStyle='#faf7ed'; x.fillRect(0,0,w,h);
      x.strokeStyle='#a8a194'; x.lineWidth=4; x.strokeRect(1,1,w-2,h-2);
      if(style==='louver'){
        for(let y=18;y<500;y+=9){
          x.fillStyle='#ccc5b6'; x.fillRect(14,y,228,3);
          x.fillStyle='#fffef7'; x.fillRect(14,y+3,228,2);
        }
        return;
      }
      const count=style==='drawers'?4:1;
      for(let i=0;i<count;i++){
        const y=i*h/count;
        x.strokeStyle='#c1bbaf'; x.strokeRect(20,y+21,216,h/count-42);
        x.strokeStyle='#fff'; x.strokeRect(24,y+25,208,h/count-50);
        x.strokeStyle='#d5cfc5'; x.strokeRect(29,y+30,198,h/count-60);
        if(i) { x.fillStyle='#9d9689'; x.fillRect(0,y-2,w,4); }
      }
    },false)});
    // Keep the five existing lights. Shorter ranges limit spill through partitions.
    const l1Light = new THREE.PointLight(0xfff5e4, 1.6, 13); l1Light.position.set(2.2, 2.5, 2.2); rg.add(l1Light);
    const gLight = new THREE.PointLight(0xf6f8ff, 1.5, 14); gLight.position.set(3.8, 2.6, 6.4); rg.add(gLight);
    // Spread the light from the vaulted room onto the stair landing and dining entrance.
    const l2LightA = new THREE.PointLight(0xfff5e4, 3.6, 8); l2LightA.position.set(5.65, y2 + 2.98, 3.18); rg.add(l2LightA);
    const l2LightB = new THREE.PointLight(0xfff5e4, 3.8, 6); l2LightB.position.set(12.1, y2 + 2.32, 2.1); rg.add(l2LightB);
    // Centre the ensuite light between the pair of recessed fixtures (6:56).
    const l2LightC = new THREE.PointLight(0xffefd9, 2.6, 7); l2LightC.position.set(7.84+suiteShift, y2 + 2.40, 7.44); rg.add(l2LightC);

    // ==================== LEVEL 1: GROUND FLOOR (y = 0.0 .. 3.00 m, d = 0.14 .. 7.80 m) ====================
    yield;
    // 1A. FRONT ENTRY FOYER (d = 0.14..6.50, w = 0.12..3.45 — sheet_02 & sheet_03!)
    // (2026-12-05: the front door is at lidar d 3.0 = local 1.6, so the foyer starts there and its front pieces moved 1.5 m in; item 8 redoes it)
    // Foyer, left/right from the video (item 6, 2026-12-05): from the front door the stair rises along the LEFT wall (t069); the far wall
    // faces you with the black shoe bench under a painting (t069/t075); the RIGHT wall has the white door to the garage near the front, then
    // the key rack + light switch, then the corner (t077/t079). Item 7 measured that wall from the garage side, face-on in t106 (door ruler
    // 0.81 m = 280 px): the shoe rack, the door, then 0.70 m of wall (sign, outlet, cable) to the corner. So the far wall is at local 3.5
    // (+-0.2; t069's bench, ~1 m wide, agrees), and the garage door sits right behind the open front door (local 2.0..2.81).
    const FOY = 3.5, PW = 3.85;   // the foyer's far wall (local d) and the foyer/garage wall (u, = the porch's right wall line)
    const SW = ST.w1 + .14;   // the stair (measured, see MV_STAIR) and the face of the wall along its right side
    floorBox(rBox, 1.6, FOY + .12, .12, PW, -.08, 0, oakFloor); floorBox(rBox, FOY + .12, ST.d1, .12, ST.w1, -.08, 0, oakFloor);   // honey-oak foyer floor (+ under the stair)
    rBox(1.6, 6.50, .08, .22, 0, 3.00, inWall, true);                   // left foyer wall
    rBox(ST.d1, ST.d1 + .16, .12, 2.35, 0, 3.00, inWall, true);         // the wall behind the stair top (and the closed storage beside it, to the alcove's side at u 2.35)
    rBox(FOY, FOY + .12, ST.w1, PW + .15, 0, 3.00, inWall, true);       // the far wall, right of the stair (its back is the office alcove's front wall)
    rBox(FOY, ST.d1, ST.w1, SW, 0, 3.00, inWall, true);                 // the wall along the stair's right side above the far wall (behind it: storage, never shown, GUESS)
    rBox(1.6, 1.90, .18, PW, 2.94, 3.04, inCeil);                       // entry foyer ceiling (stops at the stairwell)
    rBox(1.90, FOY, ST.w1 + .14, PW, 2.94, 3.04, inCeil);               // foyer ceiling right of the stair (the stairwell above the stair is open)
    // Shared small fittings. All heights here are absolute above the foyer.
    const setPiece=(geo,mat,d,h,w)=>{
      const mesh=new THREE.Mesh(geo,mat);
      mesh.position.set(d,h,w); rg.add(mesh); return mesh;
    };
    const surfaceArt=(d,h,w,width,height,rotation,paint)=>{
      const map=canvasTex(320,400,paint,false);
      const panel=setPiece(new THREE.PlaneGeometry(width,height),new THREE.MeshStandardMaterial({
        map,roughness:.72,emissiveMap:map,emissive:0x787878
      }),d,h,w);
      panel.rotation.y=rotation;
      return panel;
    };
    const bronze=std(0xb5925c,.35,.46);
    const pine=std(0x405c30,.88); pine.emissive.setHex(0x122108);
    const shadow=canvasTex(96,96,(x,w,h)=>{
      const shade=x.createRadialGradient(w/2,h/2,0,w/2,h/2,w/2);
      shade.addColorStop(0,'rgba(36,18,7,.68)'); shade.addColorStop(1,'rgba(36,18,7,0)');
      x.fillStyle=shade; x.fillRect(0,0,w,h);
    },false);
    const contactMat=new THREE.MeshBasicMaterial({map:shadow,transparent:true,depthWrite:false});
    const contact=(d,h,w,width,depth)=>{
      const plane=setPiece(new THREE.PlaneGeometry(width,depth),contactMat,d,h+.006,w);
      plane.rotation.x=-Math.PI/2;
    };
    // Entry sidelight and full-length mirror on adjoining walls (1:11, 2:04).
    {
      rBox(1.80,1.835,.62,1.46,.19,2.13,inWhite);
      const ripple=canvasTex(128,128,(x,w,h)=>{
        x.fillStyle='#b9ced8'; x.fillRect(0,0,w,h);
        for(let i=0;i<32;i++) for(let j=0;j<32;j++){
          const u=4*i+2*(j%2);
          x.fillStyle='#f0faff'; x.fillRect(u,4*j,2,2);
          x.fillStyle='#92abb2'; x.fillRect(u+1,4*j+2,2,1);
        }
      });
      ripple.repeat.set(2,3);
      const frost=new THREE.MeshStandardMaterial({map:ripple,bumpMap:ripple,bumpScale:.006,
        emissiveMap:ripple,emissive:0xc2dbeb,roughness:.54});
      for (const [a,b] of [[.25,.83],[.88,2.07]]) rBox(1.835,1.843,.68,1.40,a,b,frost);
      // Dark fluted moulding around the full-length glass, with a thin warm inner lip.
      rBox(2.17,2.96,.22,.258,.025,2.09,espresso);
      for(const d of [2.191,2.939]){
        rBox(d-.02,d+.02,.256,.286,.025,2.09,espresso);
        rBox(d-.004,d+.004,.286,.29,.032,2.083,bronze);
      }
      for(const h of [.048,2.065]) rBox(2.18,2.95,.256,.286,h-.02,h+.02,espresso);
      rBox(3.05,3.14,.22,.237,1.18,1.32,inWhite);
      rBox(3.075,3.115,.237,.25,1.215,1.285,inWhite);
      // Three ribbed white globes strung in front of the textured sidelight.
      const rice=canvasTex(64,256,(x,w,h)=>{
        x.fillStyle='#f7f5ef'; x.fillRect(0,0,w,h);
        for(let i=0;i<h;i+=8){x.fillStyle='#dbd9d2'; x.fillRect(0,i,w,1);}
      },false);
      const paper=new THREE.MeshStandardMaterial({map:rice,emissive:0x98958a,roughness:.94});
      for(const [d,w,h,radius] of [[1.99,.74,1.88,.133],[1.97,1.08,2.09,.14],[2.04,1.36,1.96,.126]]){
        const globe=setPiece(new THREE.SphereGeometry(radius,18,14),paper,d,h,w);
        globe.scale.y=.96;
        setPiece(new THREE.CylinderGeometry(.004,.004,2.53-h,5),inWhite,d,(2.53+h)/2,w);
        setPiece(new THREE.CylinderGeometry(.04,.032,.016,10),steel,d,h-.92*radius,w);
      }
      // The fern stands on a slender wooden stool. Keep its original footprint clear of the stair.
      rBox(2.38,2.70,.27,.59,0,.69,null,true);
      rBox(2.38,2.70,.27,.59,.43,.46,inOak);
      for(const [d,w] of [[2.43,.33],[2.65,.33],[2.54,.54]]) rBox(d-.017,d+.017,w-.017,w+.017,0,.43,inOak);
      const pot = new THREE.Mesh(new THREE.CylinderGeometry(.145,.104,.23,16),std(0xa8643a,.85));
      pot.position.set(2.54,.575,.43); rg.add(pot);
      // One textured mesh for all of the curved fronds.
      const leaf = canvasTex(96,256,x=>{
        x.fillStyle='#5d922f'; x.fillRect(46,0,4,256);
        for(let i=1;i<34;i++) for(const sign of [-1,1]){
          const y=i*7.25, width=43*Math.sin(Math.PI*i/34)**.48;
          x.fillStyle=sign===1?'#77aa40':'#52822f';
          x.beginPath(); x.moveTo(48,y); x.lineTo(48+sign*width,y-8);
          x.lineTo(48+sign*width*.8,y-2); x.lineTo(48,y+6); x.fill();
        }
      },false);
      const xyz=[], uv=[], indices=[];
      for(let k=0;k<18;k++){
        const a=k*2.4, c=Math.cos(a), s=Math.sin(a), rise=.43+.065*(k%6);
        const length=(s < 0 ? .145 : .36)*(1-.08*(k%6));
        for(let i=0;i<=8;i++){
          const t=i/8, h=.665+rise*t-(k%3 === 0 ? .51 : .25)*t*t*t, radial=.02+length*t;
          for(const side of [-1,1]){
            xyz.push(2.54+c*radial-s*.059*side,h,.43+s*radial+c*.059*side);
            uv.push((side+1)/2,t);
          }
          const j=xyz.length/3-4;
          if(i) indices.push(j,j+1,j+2,j+2,j+1,j+3);
        }
      }
      const fern = new THREE.BufferGeometry();
      fern.setAttribute('position',new THREE.Float32BufferAttribute(xyz,3));
      fern.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
      fern.setIndex(indices); fern.computeVertexNormals();
      rg.add(new THREE.Mesh(fern,new THREE.MeshStandardMaterial({map:leaf,alphaTest:.45,side:THREE.DoubleSide,roughness:.9})));
    }
    // At 1:09 the end of the bench sits against the newel. Keep the metal
    // rack open below the seat and leave room to turn toward the garage.
    const benchL=SW+.048, benchR=2.69, center=(benchL+benchR)/2;
    const shoeIron=std(0x282628,.76,.29);
    rBox(FOY-.35,FOY-.018,benchL,benchR,.425,.46,shoeIron,true);
    rBox(FOY-.047,FOY-.022,benchL,benchR,.46,.511,shoeIron);
    for(const w of [benchL+.024,benchR-.024]){
      for(const d of [FOY-.33,FOY-.05]) rBox(d-.013,d+.013,w-.013,w+.013,0,.46,shoeIron);
      rBox(FOY-.34,FOY-.04,w-.009,w+.009,.103,.128,shoeIron);
      const scroll=setPiece(new THREE.TorusGeometry(.077,.008,5,14),shoeIron,FOY-.19,.27,w);
      scroll.scale.y=1.55;
    }
    for(const d of [FOY-.324,FOY-.19,FOY-.055])rBox(d-.009,d+.009,benchL,benchR,.10,.123,shoeIron);
    for(const w of [benchL+.39,benchR-.39])rBox(FOY-.34,FOY-.321,w-.008,w+.008,.123,.425,shoeIron);
    contact(FOY-.245,0,center,.87,1.61);
    // Low-tops, contrasting soles, ankle openings and laces.
    const sole=std(0xc4beb3,.83), lining=std(0x312e32,.92), shoeForm=new THREE.SphereGeometry(1,10,6);
    for(const [d,w,base,angle,finish] of [[3.29,1.88,.124,.21,sofaGray],[3.31,2.15,.124,-.15,inWhite],
      [3.31,2.43,.124,.08,shoeIron],[3.01,2.29,0,-.13,inWhite]]){
      for(const side of [-1,1]){
        const one=new THREE.Group(); one.position.set(d,base,w+side*.059); one.rotation.y=angle+side*.07; rg.add(one);
        for(const [x,h,rx,ry,rz,material] of [[0,.014,.134,.017,.052,sole],[0,.041,.132,.033,.051,finish],
          [-.052,.073,.077,.047,.05,finish],[-.065,.111,.043,.011,.034,lining]]){
          const part=new THREE.Mesh(shoeForm,material); part.position.set(x,h,0); part.scale.set(rx,ry,rz); one.add(part);
        }
        if(!base) contact(d,0,w+side*.059,.36,.18);
      }
    }
    // Upright parcel, bottle, and small blocks from 1:09. No personal labels.
    rBox(3.20,3.455,benchL+.04,benchL+.127,.46,.934,std(0xb09176,.93));
    rBox(3.229,3.283,benchL+.039,benchL+.128,.46,.936,std(0xcb774d,.76));
    rBox(3.36,3.42,2.165,2.23,.46,.512,holRed);
    rBox(3.36,3.42,2.165,2.23,.512,.528,bronze);
    setPiece(new THREE.CylinderGeometry(.043,.047,.19,12),iron,3.29,.555,2.61);
    setPiece(new THREE.CylinderGeometry(.046,.046,.084,12),bronze,3.29,.547,2.61);
    for(const [lo,hi] of [[0,.084],[.084,.098]]) rBox(FOY-.025,FOY,SW,PW,lo,hi,inWhite);
    rBox(FOY-.015,FOY,2.867,2.952,.19,.317,inWhite);
    // Birch trunks and metallic autumn leaves in the small portrait above the bench.
    rBox(FOY-.024,FOY,center-.165,center+.165,1.42,1.824,espresso);
    surfaceArt(FOY-.026,1.622,center,.317,.394,-Math.PI/2,(x,w,h)=>{
      const rnd=mulberry(711);
      const sky=x.createLinearGradient(0,0,0,h);
      sky.addColorStop(0,'#ccc3b3');sky.addColorStop(.56,'#adb8bc');sky.addColorStop(1,'#905737');
      x.fillStyle=sky;x.fillRect(0,0,w,h);
      for(let i=0;i<17;i++){
        const u=rnd()*w,base=h*(.62+rnd()*.45);
        x.fillStyle=i%3?'#45352c':'#846957';
        x.beginPath();x.moveTo(u,base);x.lineTo(u+10,base);x.lineTo(u+4,0);x.lineTo(u-3,0);x.fill();
        x.fillStyle='#b99e7e';x.fillRect(u,0,2,base);
      }
      for(let i=0;i<1250;i++){
        const u=rnd()*w,v=rnd()*h;
        if(Math.abs(v-(h*.48+Math.sin(u/45)*29))<72 && rnd()<.97)continue;
        x.fillStyle=['#f7db8d','#aa6334','#fff2c1','#714429','#d69038'][i%5];
        x.beginPath();x.ellipse(u,v,2+rnd()*6,1+rnd()*3,rnd()*3,0,TAU);x.fill();
      }
    });
    // the foyer/garage wall at the porch's right wall line (u 3.85..4.0; the garage starts at u 4.0, lidar), with the white door to the garage
    // near the front: opening local 2.0..2.81 (0.81 x 2.03 interior door), hinges street-side, lever on the far side (t106), opening away from the foyer
    // into the garage. The wall ends at the foyer's far wall (local 3.62): past that the garage opens into the office alcove (t099/t102/t106).
    const GD0 = 2.0, GD1 = 2.81;
    rg.userData.garageEntry={d:GD0,w:PW+.15,width:GD1-GD0};
    rBox(.14, GD0, PW, PW + .15, 0, 3.00, inWall, true);
    rBox(GD1, FOY + .12, PW, PW + .15, 0, 3.00, inWall, true);
    rBox(GD0, GD1, PW, PW + .15, 2.03, 3.00, inWall);
    for (const [a, b] of [[GD0 - .06, GD0], [GD1, GD1 + .06]]) rBox(a, b, PW - .02, PW + .17, 0, 2.09, inWhite); rBox(GD0 - .06, GD1 + .06, PW - .02, PW + .17, 2.03, 2.09, inWhite);
    // The swinging garage door and handle are installed with the stair gate.
    // The key board sits just left of the garage switch, seen from the stairs.
    rBox(3.01,3.206,PW-.025,PW,1.337,1.594,cedar);
    rBox(3.087,3.129,PW-.023,PW,1.59,1.653,cedar);
    for(const d of [3.048,3.107,3.165]) for(const h of [1.386,1.457,1.526])
      rBox(d-.006,d+.006,PW-.054,PW-.025,h,h+.012,bronze);
    const yellowBand=setPiece(new THREE.TorusGeometry(.034,.007,6,16),std(0xe5b531,.66),3.048,1.355,PW-.049);
    yellowBand.scale.set(.7,1.16,1);
    rBox(3.044,3.051,PW-.054,PW-.049,1.26,1.322,steel);
    rBox(3.101,3.113,PW-.051,PW-.046,.895,1.39,std(0x176d43,.84));
    setPiece(new THREE.TorusGeometry(.019,.004,5,12),steel,3.107,.88,PW-.05);
    setPiece(new THREE.TorusGeometry(.018,.004,5,12),steel,3.165,1.514,PW-.05);
    rBox(3.147,3.183,PW-.058,PW-.043,1.44,1.50,iron);
    rBox(GD1 + .16, GD1 + .24, PW - .015, PW, 1.12, 1.24, inWhite);
    // garage side: the tall black wire shoe rack stands LEFT of this door as you face it from the garage (Kevin; t105/t107): toward the
    // big garage door, right against the door casing, on the wall the porch shares with the garage (t106: ~0.75 m wide, 10 shelves, ~1.75 m)
    rBox(GD0 - .86, GD0 - .08, PW + .15, PW + .50, 0, 1.75, null, true);
    for (const dd of [GD0 - .86, GD0 - .12]) for (const ww of [PW + .16, PW + .46]) rBox(dd, dd + .03, ww, ww + .03, 0, 1.75, iron);
    for (let k = 0; k < 10; k++){ const hy = .08 + k*.17; rBox(GD0 - .86, GD0 - .09, PW + .16, PW + .49, hy, hy + .02, iron);
      if (k < 8) for (let j = 0; j < 3; j++) rBox(GD0 - .83 + j*.24, GD0 - .64 + j*.24, PW + .2, PW + .45, hy + .02, hy + .1, std([0x6b4a2e, 0x2f6d8a, 0x9a3b3b, 0x3d3d3d, 0xd9d4c8][(k*3 + j) % 5], .8)); }
    // nearer the big door: a low white shelf with a blue-framed board leaning on it and bags under it (t094/t095/t106)
    rBox(.35, GD0 - .95, PW + .15, PW + .55, 0, .48, inWhite, true);
    rBox(.45, 1.0, PW + .18, PW + .24, .48, 1.08, std(0x2f7fd6, .6)); rBox(.5, .95, PW + .24, PW + .25, .53, 1.03, std(0xf2efe6, .8));
    // the cable from the outlet beside the door hangs to a small black box at the wall's end (t099/t106)
    rBox(FOY - .02, FOY + .1, PW + .15, PW + .22, .95, 1.25, iron); rBox(GD1 + .30, GD1 + .40, PW + .15, PW + .16, .95, 1.10, inWhite);
    yield;
    // THE STAIR (item 8; MV_STAIR): 15 risers of y2/15 = 0.175 m, 14 honey-laminate treads with a bullnose, from local d 3.0 to the main floor
    // at d 6.56, 36.5 inches wide along the left wall. White board wall rail on the left the whole way (t124-t134); on the right at the bottom a
    // white newel + square balusters + a wide white cap up to the far wall (4 balusters, t069), then the wall (t127-t131).
    { const rr = y2/ST.n;
      for (let k = 1; k < ST.n; k++){ const a = ST.d0 + (k - 1)*ST.run, h = k*rr;
        floorBox(rBox, a, a + ST.run + .02, ST.w0, ST.w1, Math.max(0, h - .3), h, stairOak, true);
        rBox(a - .025, a + .01, ST.w0, ST.w1, h - .025, h, nosing).name='tread-nosing'; }   // bullnose
      // Close the last riser below the upstairs slab.
      floorBox(rBox2,ST.d1-.009,ST.d1+.03,ST.w0,ST.w1,-rr-.015,0,stairOak,true);
      const pitch = Math.atan2(rr, ST.run), sLen = (ST.d1 - ST.d0 + ST.run)/Math.cos(pitch), midD = (ST.d0 - ST.run + ST.d1)/2;
      // Squared wall rail with a vertical sawn end and recessed fixing caps.
      const railA=ST.d0-.09, railB=ST.d1+.015;
      const railHeight=d=>.86+(d-ST.d0+ST.run)*rr/ST.run;
      const outline=new THREE.Shape();
      outline.moveTo(railA,railHeight(railA)-.10); outline.lineTo(railB,railHeight(railB)-.10);
      outline.lineTo(railB,railHeight(railB)+.066); outline.lineTo(railA,railHeight(railA)+.066); outline.closePath();
      setPiece(new THREE.ExtrudeGeometry(outline,{depth:.052,bevelEnabled:false}),inWhite,0,0,ST.w0+.016);
      for(let d=railA+.29;d<railB;d+=.78){
        setPiece(new THREE.CylinderGeometry(.011,.011,.004,8),std(0xc4bcae),d,railHeight(d)-.012,ST.w0+.069).rotation.x=Math.PI/2;
      }
      // Painted stringer trim on either side of the oak treads (2:08).
      for (const w of [ST.w0+.025, ST.w1-.015]){
        const skirt = new THREE.Mesh(new THREE.BoxGeometry(sLen,.16,.03),inWhite);
        skirt.position.set(midD,y2/2+.035,w); skirt.rotation.z=pitch; rg.add(skirt);
      }
      // The cap and spindles form one barrier from the newel to the return wall.
      markSolid(r.grid,ST.d0,FOY,ST.w1,ST.w1+.14,1.35);
      markSolid(r.grid,ST.d0-ST.run,ST.d1,ST.w0,ST.w0+.04,y2);
      // The same handrail continues above the change of collision floors.
      markSolid(r.grid2,ST.d0-ST.run,ST.d1,ST.w0,ST.w0+.04,1.05);
      rBox(ST.d0 - .06, ST.d0 + .06, ST.w1, ST.w1 + .12, 0, 1.05, inWhite, true); rBox(ST.d0 - .08, ST.d0 + .08, ST.w1 - .02, ST.w1 + .14, 1.0, 1.08, inWhite);   // newel
      const capL = (FOY - ST.d0)/Math.cos(pitch), cap = new THREE.Mesh(new THREE.BoxGeometry(capL, .05, .14), inWhite);
      cap.position.set((ST.d0 + FOY)/2, 1.02 + (FOY - ST.d0)/2*Math.tan(pitch), ST.w1 + .06); cap.rotation.z = pitch; rg.add(cap);
      for (let k = 1; k <= 4; k++){ const bd = ST.d0 + k*(FOY - ST.d0)/5, base = Math.max(0, Math.floor((bd - ST.d0)/ST.run + 1))*rr;
        rBox(bd - .022, bd + .022, ST.w1 + .04, ST.w1 + .085, base, 1.0 + (bd - ST.d0)*Math.tan(pitch), inWhite); } }
    {
      // Four intersecting metal hoops and a candelabra, above the stair (2:12).
      const w=(ST.w0+ST.w1)/2;
      for(const [yaw,tilt] of [[0,0],[1.57,0],[.78,.76],[-.78,.76]]){
        setPiece(new THREE.TorusGeometry(.244,.009,6,32),iron,4.6,5.19,w).rotation.set(tilt,yaw,0,'YXZ');
      }
      setPiece(new THREE.CylinderGeometry(.008,.008,.92,6),iron,4.6,5.57,w);
      for(let i=0;i<3;i++){
        const angle=TAU*i/3;
        const d=4.6+.131*Math.cos(angle),u=w+.131*Math.sin(angle);
        setPiece(new THREE.CylinderGeometry(.023,.021,.085,8),iron,d,5.135,u);
        setPiece(new THREE.SphereGeometry(.026,7,5),warmLit,d,5.214,u).scale.y=1.63;
        const arm=setPiece(new THREE.BoxGeometry(.14,.012,.012),iron,(d+4.6)/2,5.10,(u+w)/2);
        arm.rotation.y=-angle;
      }
    }
    yield;
    // 1B. THE GARAGE, measured in item 7 (2026-12-05; FINDINGS "The garage"). Inside u 4.0..9.86 (lidar), from the big door (local .14) to
    // the back wall at local 5.7 (+-0.5: camera solves of t093 against the door/wall-end/heater/fridge rulers land at 5.0..6.4; Gemini had 7.8).
    // The OFFICE ALCOVE is a cutout at the back-left corner (t099/t102/t104/t106): the garage's left wall ends at the foyer's far wall (3.62),
    // the back wall ends at u 5.0, and the alcove behind reaches back 1.3 m past the back wall and left behind the foyer to u 2.5. Its back wall
    // carries 2-bay pine shelving (~2.5 m: printer ruler, t102), facing the garage; the middle level is the desk. Recess depth +-0.4, GUESS.
    const GB = 5.7, AL = 2.5, AR = 5.0, AB = 7.0;   // back wall (local d), alcove left side (u), back wall's left end (u), alcove back (local d)
    rBox(.14, GB, PW + .15, 9.86, -.08, 0, inGarageFloor); rBox(FOY + .12, AB, AL, AR, -.08, 0, inGarageFloor);   // concrete floors
    rBox(.14, GB, PW + .15, 9.86, 2.94, 3.04, inWhite); rBox(FOY + .12, AB, AL, AR, 2.94, 3.04, inWhite);        // ceilings (homeFit drops them under the main floor)
    rBox(.14, GB, 9.72, 9.86, 0, 2.96, inWhite);                        // right garage wall (= the party wall)
    rBox(GB, GB + .15, AR, 9.86, 0, 2.96, inWhite, true);               // the back wall
    rBox(GB, AB, AR, AR + .15, 0, 2.96, inWhite, true);                 // the alcove's right side (the back wall's end)
    rBox(AB, AB + .15, AL - .15, AR + .15, 0, 2.96, inWhite, true);     // the alcove's back wall
    rBox(FOY + .12, AB, AL - .15, AL, 0, 2.96, inWhite, true);          // the alcove's left side (behind it, under the stair: storage, never shown)
    // Batch the small fittings and bike frames separately from the full-size furniture that blocks the camera.
    const fittings = [], tyres = [], charcoal = 0x24262b, nickel = 0xa9afb4;
    const part = (d,h,w,dx,dy,dz,color,rotation = new THREE.Quaternion()) => {
      fittings.push([new THREE.Matrix4().compose(new THREE.Vector3(d,h,w),rotation,new THREE.Vector3(dx,dy,dz)),color]);
    };
    const strut = (a,b,size,color) => {
      const v = new THREE.Vector3(...b).sub(new THREE.Vector3(...a)), length = v.length();
      part((a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2,size,length,size,color,
        new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),v.normalize()));
    };
    // the alcove's shelving, 2x4 uprights; desk level with a printer and a (blank) monitor, a black office chair in front (t099/t102/t104)
    { const s0 = AL + .05, s1 = AR - .05, sm = (s0 + s1)/2, f0 = AB - .55;
      for (const sw of [s0, sm - .045, s1 - .09]) for (const sd of [f0, AB - .05]) rBox(sd, sd + .045, sw, sw + .09, 0, 2.05, oak);
      for (const hy of [.10, .76, 1.42, 2.0]) rBox(f0, AB, s0, s1, hy, hy + .03, oak);
      rBox(f0, AB, s0, s1, 0, 2.05, null, true);
      const bx = [[s0 + .1, .5, .35, 0xf2f2ee], [s0 + .75, .4, .3, 0x2b2b2b], [sm + .1, .36, .25, 0xe8e6e0], [sm + .5, .27, .28, 0x3b4a3a], [sm + .8, .31, .3, 0x9a3b3b]];
      for (const [b0,bw,bh,c] of bx){
        part(f0+.29,1.45+bh/2,b0+bw/2,.42,bh,bw,c);
        part(f0+.29,2.03+bh*.4,b0+bw/2+.05,.38,bh*.8,bw-.1,0xc8a878);
      }
      const pr = s0 + .325, pc = sm + .55, seat = f0 - .55;
      rBox(f0 + .1, AB - .1, s0 + .1, s0 + .55, .79, .98, std(0xf0f0ec, .6));
      part(f0+.265,1,pr,.37,.04,.45,0xc7c7c4);  // scanner lid, paper slot and tray
      part(f0+.095,.88,pr,.015,.057,.34,charcoal);
      part(f0+.049,.85,pr,.12,.012,.32,0xb9b9b6);
      part(f0+.31,.80,pc,.16,.02,.21,charcoal);
      part(f0+.31,.87,pc,.04,.14,.058,charcoal);
      part(f0+.27,1.06,pc,.04,.325,.55,0x111316);
      part(f0+.248,1.065,pc,.006,.287,.52,0x30363d);
      part(f0+.10,.803,pc,.14,.026,.415,charcoal);
      rBox(f0 - .75, f0 - .35, sm + .3, sm + .8, .45, .52, std(0x1c1c1c, .7), true);
      rBox(f0 - .81, f0 - .75, sm + .3, sm + .8, .52, 1.05, std(0x1c1c1c, .7)).rotation.z = .10;
      part(seat,.275,pc,.07,.35,.07,charcoal);
      for (let k = 0; k < 5; k++){
        const a = TAU*k/5, d = seat+.25*Math.cos(a), w = pc+.25*Math.sin(a);
        strut([seat,.14,pc],[d,.075,w],.04,charcoal);
        part(d,.036,w,.07,.072,.045,0x151619);
      }
      for (const side of [-1,1]){
        part(seat,.59,pc+side*.24,.04,.17,.03,charcoal);
        part(seat,.685,pc+side*.24,.28,.03,.048,charcoal);
      }
      part(AB-.7,2.50,sm,.035,.09,.035,0xdbd9cc);
      const bulb = new THREE.Mesh(new THREE.SphereGeometry(.06, 10, 8), new THREE.MeshStandardMaterial({ color: 0xfffaf0, emissive: 0xfff2d0, emissiveIntensity: .6 })); bulb.position.set(AB - .7, 2.42, sm); rg.add(bulb); }
    // along the back wall, left to right (t091/t093/t099, face-on in t099): the empty black TV wall mount, the gas water heater on its white
    // stand, the gray furnace with the big tan flex duct, the stainless fridge in the right corner. Spacing from the heater (~0.56) and fridge (~0.84)
    for (const h of [1.6,1.9]){
      part(GB-.032,h,5.7,.064,.05,.54,0x151619);
      part(GB-.122,h,5.67,.034,.04,.43,charcoal);
    }
    for (const w of [5.54,5.85]) part(GB-.087,1.75,w,.066,.39,.04,0x151619);
    rBox(GB - .65, GB - .05, 6.55, 7.25, 0, .42, inWhite, true);
    { const wh = new THREE.Mesh(new THREE.CylinderGeometry(.28, .28, 1.45, 18), std(0xb8bcc0, .4)); wh.position.set(GB - .35, .42 + .725, 6.9); rg.add(wh);
      const fl = new THREE.Mesh(new THREE.CylinderGeometry(.07, .07, .55, 10), std(0x9a9ea2, .4)); fl.position.set(GB - .35, 2.15, 6.9); rg.add(fl); }
    rBox(GB - .6, GB - .05, 7.45, 8.25, 0, 2.0, std(0x9a9fa5, .45), true);   // furnace
    rBox(GB - .75, GB - .03, 8.95, 9.8, 0, 1.75, steel, true);             // fridge
    part(GB-.634,1.36,6.9,.018,.21,.14,0xe3e3dc);  // heater service plates, furnace vents and top-freezer door
    part(GB-.634,1.64,6.9,.018,.069,.11,0xe47f3b);
    part(GB-.65,.69,6.9,.085,.15,.16,0x666d75);
    for (let j=0;j<6;j++) part(GB-.607,1.46+j*.043,7.85,.018,.016,.57,0x535a60);
    part(GB-.607,.99,7.85,.016,.014,.8,0x62666a);
    part(GB-.754,1.19,9.335,.012,.026,.77,charcoal);
    for (const h of [.88,1.39]) part(GB-.778,h,9.035,.058,h<1 ? .5 : .29,.041,nickel);
    // the tan insulated flex duct (item 7c): up out of the furnace top, then sagging left along the back of the ceiling toward the TV mount and
    // up into the ceiling (t091 from the party-wall side, t093/t099 from the front: it stays near the back wall, it doesn't cross the garage).
    // Path +-0.3 m, GUESS beyond what those three frames show.
    { const pts = [[GB - .32, 1.95, 7.85], [GB - .38, 2.3, 7.75], [GB - .6, 2.32, 7.2], [GB - .85, 2.2, 6.5], [GB - 1.0, 2.25, 5.8], [GB - 1.1, 2.42, 5.2], [GB - 1.12, 2.6, 5.0]].map(p => new THREE.Vector3(...p));
      const duct = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 40, .19, 10, false), std(0xb88a4a, .9)); rg.add(duct);
      for (let k = 1; k < 12; k++){ const P = duct.geometry.parameters.path.getPoint(k/12), T = duct.geometry.parameters.path.getTangent(k/12);   // the wire rings that make it look ribbed
        const rr = new THREE.Mesh(new THREE.TorusGeometry(.195, .012, 4, 14), std(0x9a7038, .9)); rr.position.copy(P); rr.lookAt(P.clone().add(T)); rg.add(rr); } }
    yield;
    // THE BIG DOOR FROM INSIDE (item 7c; t087/t088/t095): cream steel sections (4 rows, the top row windows, as outside in t043), galvanized
    // struts; tracks up each side curving into horizontal tracks under the ceiling; a brown wood header over the opening; the opener on its rail
    // down the middle. Track length and the opener's spot are the standard ones for a 7 ft door (a 10 ft rail puts the motor ~3.3 m back);
    // t091 shows the motor hanging in front of the furnace, which fits.
    { const gdIn = canvasTex(512, 224, (x, w, h) => { x.fillStyle = '#e9e5da'; x.fillRect(0, 0, w, h);
        const row = h/4; x.strokeStyle = '#b9b4a8'; x.lineWidth = 3; for (let k = 1; k < 4; k++){ x.beginPath(); x.moveTo(0, k*row); x.lineTo(w, k*row); x.stroke(); }
        for (let k = 0; k < 4; k++){ const wx = 8 + k*(w - 16)/4; x.fillStyle = '#cfe2ee'; x.fillRect(wx + 10, 10, (w - 16)/4 - 20, row - 22); x.strokeStyle = '#8f949a'; x.lineWidth = 4; x.strokeRect(wx + 10, 10, (w - 16)/4 - 20, row - 22); }
        x.fillStyle = '#a7adb3'; for (const sx of [.02, .25, .5, .75, .98]) x.fillRect(sx*w - 4, row, 8, h - row); for (let k = 1; k < 4; k++) x.fillRect(0, k*row + 10, w, 5); }, false);
      const gi = new THREE.Mesh(new THREE.PlaneGeometry(4.88, 2.13), new THREE.MeshStandardMaterial({ map: gdIn, roughness: .6, emissive: 0x2a2a28, emissiveIntensity: .5 }));
      gi.rotation.y = Math.PI/2; gi.position.set(.29, 1.065, 7.0); rg.add(gi); }
    const galv = std(0xa9aeb2, .45, .6);
    rBox(.30, .36, 4.30, 9.70, 2.13, 2.45, std(0x6b4a2e, .8));          // wood header
    { const sh = new THREE.Mesh(new THREE.CylinderGeometry(.03, .03, 5.1, 8), galv); sh.rotation.x = Math.PI/2; sh.position.set(.42, 2.33, 7.0); rg.add(sh); }   // torsion spring shaft
    for (const tw of [4.47, 9.53]){
      rBox(.30, .38, tw - .03, tw + .03, 0, 2.05, galv);                // vertical track
      const bend = new THREE.Mesh(new THREE.TorusGeometry(.32, .025, 5, 10, Math.PI/2), galv); bend.position.set(.68, 2.05, tw); bend.rotation.y = 0; bend.rotation.z = Math.PI/2; rg.add(bend);
      rBox(.68, 3.0, tw - .03, tw + .03, 2.34, 2.40, galv);             // horizontal track, ~2.4 m back
      rBox(2.94, 3.0, tw - .02, tw + .02, 2.40, 2.62, galv); }          // its hanger to the ceiling
    rBox(.45, 3.45, 6.97, 7.03, 2.36, 2.41, galv);                      // opener rail
    rBox(3.40, 3.85, 6.82, 7.18, 2.22, 2.44, std(0x8e9296, .5));        // opener motor
    rBox(3.38, 3.40, 6.88, 7.12, 2.25, 2.33, new THREE.MeshStandardMaterial({ color: 0xfff6dc, emissive: 0xfff0c8, emissiveIntensity: .5 }));   // its light lens
    rBox(3.85, 3.88, 6.95, 7.05, 2.42, 2.62, galv);                     // motor hanger
    rBox(.55, .7, 6.95, 7.05, 2.28, 2.36, galv); rBox(.36, .6, 6.98, 7.02, 2.0, 2.32, galv);   // trolley + door arm
    rBox(.6, .62, 6.99, 7.01, 1.75, 2.28, std(0x2a2a2a, .7)); rBox(.57, .65, 6.97, 7.03, 1.66, 1.76, std(0xd8261c, .5));   // red release handle
    // along the party wall: deep pine shelving full of boxes from near the big door to the fridge, bikes parked in front (t082–t089)
    rBox(.5, GB - .85, 9.20, 9.72, 0, 2.15, null, true);
    for (const sd of [.5, 1.6, 2.7, 3.8, GB - .94]) rBox(sd, sd + .09, 9.22, 9.70, 0, 2.15, oak);
    for (const hy of [.1, .85, 1.5, 2.12]) rBox(.5, GB - .85, 9.20, 9.72, hy, hy + .03, oak);
    // Mixed cartons, lid seams and blank labels on the pine shelves (t082, t086).
    for (const [row,h] of [.13,.88,1.53,2.15].entries()) for (let k=0;k<8;k++){
      if ((k+row*3)%7===1) continue;
      const d=.825+Math.floor(k/2)*1.1+(k%2)*.49-(k===7?.085:0), j=(k+row*2)%5, dh=.21+j*(row===3?.026:.057);
      part(d,h+dh/2,9.46,k>=6?.38:.42,dh,.4,[0xb0875c,0xe0dcd1,0x806448,0xc39c70,0x62594e][j]);
      part(d,h+dh-.013,9.46,.043,.03,.41,0xd8be92);
      if (j%2===0) part(d-.07,h+dh*.55,9.257,.12,.074,.008,0xeeeade);
    }
    // Angle the small bikes along the wall, keeping the same parking strip and aisle clearance.
    for (const [i,bd] of [1.5,2.1,2.7,3.3].entries()){
      rBox(bd-.04,bd+.04,8.45,9.15,0,1,null,true);
      const paint=[0x44464a,0x963d38,0x5a983a,0x239ec7][i], scale=[1,.95,.89,.82][i];
      const a=.52, c=Math.cos(a), s=Math.sin(a), point=(x,h,z=0)=>[bd+scale*(x*c+z*s),h*scale,8.80+scale*(z*c-x*s)];
      for(const x of [-.39,.39]){
        tyres.push([new THREE.Matrix4().makeRotationY(a).scale(new THREE.Vector3(scale,scale,scale)).setPosition(...point(x,.27)),charcoal]);
        for (let k=0;k<5;k++){
          const t=k*Math.PI/5, dx=.24*Math.cos(t), dh=.24*Math.sin(t);
          strut(point(x-dx,.27-dh),point(x+dx,.27+dh),.006,nickel);
        }
      }
      const rear=point(-.39,.27), crank=point(-.05,.25), saddle=point(-.16,.73), head=point(.26,.68);
      for (const [from,to] of [[rear,crank],[rear,saddle],[crank,saddle],[saddle,head],[crank,head],[point(.39,.27),point(.22,.86)]])
        strut(from,to,.033,paint);
      strut(point(-.24,.74),point(-.085,.74),.075,charcoal);
      strut(point(.22,.86,-.2),point(.22,.86,.2),.032,charcoal);
    }
    // Use plain buffer geometry for the tiny details so the camera never treats the unit instance template as a wall.
    for (const [geo,list] of [[new THREE.BufferGeometry().copy(new THREE.BoxGeometry(1,1,1)),fittings],[new THREE.TorusGeometry(.245,.025,6,24),tyres]]){
      const batch = new THREE.InstancedMesh(geo,std(0xffffff,.74),list.length);
      list.forEach(([matrix,tint],i)=>{batch.setMatrixAt(i,matrix);batch.setColorAt(i,new THREE.Color(tint));});
      batch.receiveShadow=true; rg.add(batch);
    }
yield;

    // ==================== LEVEL 2: MAIN LIVING FLOOR (y2 = 2.63 m over the garage; Gemini's layout, being rebuilt from plan/rooms.py) ====================
    // Level 2 floor slabs, with the stairwell open to the measured right stringer
    floorBox(rBox2, -.30, bayFace, .65, 3.85, -.10, 0, oakFloor);
    // Extend the boards into both angled corners without exposing the stucco slab below.
    {
      const bay = new THREE.Shape();
      bay.moveTo(-.30,-.65); bay.lineTo(-.80,-1.15);
      bay.lineTo(-.80,-3.35); bay.lineTo(-.30,-3.85); bay.closePath();
      const surface = new THREE.ShapeGeometry(bay).rotateX(-Math.PI/2);
      const {position,uv}=surface.attributes;
      for(let i=0;i<uv.count;i++) uv.setXY(i,position.getX(i)/2.44,position.getZ(i)/1.22);
      const boards = new THREE.Mesh(surface,oakFloor);
      boards.position.y=y2; boards.receiveShadow=true; rg.add(boards);
    }
    floorBox(rBox2, bayFace, ST.d1, ST.w1, 9.98, -.10, 0, oakFloor);                    // living room & master floor (to the stairwell's edge)
    floorBox(rBox2, ST.d1, 11.40, .16, 9.98, -.10, 0, oakFloor);                     // dining room, hallway, hall bath & bunk room floor (from the stair top)
    // The living side of the gate post and the guard share the same face.
    { const top=.92,mesh=new THREE.MeshStandardMaterial({color:0xf4f4f2,transparent:true,opacity:.3,roughness:.9,depthWrite:false});
      rBox2(bayFace,ST.d1,ST.w1,guardFace,top-.05,top,inWhite,true);
      rBox2(bayFace,ST.d1,ST.w1,guardFace,0,.06,inWhite);
      for(let bd=bayFace+.09;bd<ST.d1;bd+=.11)rBox2(bd-.015,bd+.015,ST.w1+.01,ST.w1+.04,.06,top-.05,inWhite);
      rBox2(bayFace,ST.d1,guardFace-.006,guardFace,.02,top-.02,mesh);
      rBox2(ST.d1-.032,ST.d1+.032,ST.w1,guardFace,0,top,inWhite,true).name='landing-post';
    }
    floorBox(rBox2, 11.40, 17.02, .16, 5.20, -.10, .01, tileFloor);                  // Large-format warm beige ceramic tile in Kitchen & Laundry!
    for(const [end,w0,w1] of [[12.08,5.20,6.08],[patioD,6.08,9.25]]){
      floorBox(rBox2,11.40,end,w0,w1,-.10,0,oakFloor);
      rBox2(11.40,end,w0,w1,MV_DINE.ceil,MV_DINE.ceil+.12,inCeil);
      rBox2(end,17.02,w0,w1,-.10,.01,concrete);
    }
    // Level 2 outer interior walls (warm greige-beige; sand-stucco around open-sky Atrium Patio!)
    // One flush wall beside the flight. Overlap the lower panel below the floor line.
    rBox2(1.25, MV_DINE.d0, .16, .22, -.045, 4.65, inWall, true);
    rBox2(MV_DINE.d0, 17.02, .16, .26, 0, 4.65, inWall, true);
    rBox2(2.40,suiteStart,lampWall,lampWall+.11,0,2.31,inWall,true).name='lamp-wall';
    rBox2(6.41,suiteStart,lampWall,lampWall+.11,2.31,2.60,inWall);
    rBox2(suiteStart,patioD,9.12,9.24,0,2.68,inWall,true);
    rBox2(6.40,suiteStart,9.25,9.98,MV_DINE.ceil,MV_DINE.ceil+.12,inCeil);
    rBox2(patioD, 15.95, 8.86, 9.24, 0, 2.68, stuccoSand, true);         // courtyard wall opposite the nook
    rBox2(16.90, 17.04, .16, 5.20, 0, 3.40, inWall);                    // rear Kitchen wall
    rBox2(15.95, 17.04, 5.20, 9.24, 0, 2.68, stuccoSand, true);         // uphill edge of courtyard
    // SOARING VAULTED WHITE CATHEDRAL CEILING OVER LIVING ROOM & MASTER SUITE + CRISP RIDGE BEAM + STEPPED BULKHEAD (sheet_05 & sheet_08!)
    {
      // (2026-12-05: re-laid under the measured roof plane, inner face .3 below it, from the front wall at d 3.6 to d 7.8)
      const vA = Math.atan2(.475, 1), vL = 4.32/Math.cos(vA), vY = (5.58 + .475*(5.7 - 4)) - .3;
      const cVault = new THREE.Mesh(new THREE.BoxGeometry(vL, .14, 6.1), inCeil);
      cVault.position.set(5.7 - 1.4, vY, 3.18); cVault.rotation.z = vA; rg.add(cVault);
      // The crossbeam runs across the vault just before the dining-room soffit (3:28).
      const cBeam = new THREE.Mesh(new THREE.BoxGeometry(.18, .24, 5.91), inWhite);
      cBeam.position.set(4.70, vY + .475*(4.70-4.30) - .135, 3.18); rg.add(cBeam);
      // Overlap inside the ceiling slab so the two finishes never share a visible face.
      rBox2(6.42, 6.56, .20, 6.20, MV_DINE.ceil+.04, 4.65, inWall);          // the wall down from the vault's end to the flat ceiling over the dining room / hall (t211, 3:24-3:28)
      // Sloped white vaulted ceiling inside Master Bedroom Suite (hides exterior tile roof cleanly & matches sheet_08 row 3!)
      const cMaster = new THREE.Mesh(new THREE.BoxGeometry(vL, .14, lampWall-6.08+.11), inCeil);
      cMaster.position.set(5.7 - 1.4, vY, (6.08+lampWall+.11)/2); cMaster.rotation.z = vA; rg.add(cMaster);
      const bedBeam=new THREE.Mesh(new THREE.BoxGeometry(.16,.226,lampWall-6.18),inWhite);
      bedBeam.position.set(4.7,vY+.475*.4-.136,(lampWall+6.18)/2);rg.add(bedBeam);
      // Follow the pitch along the headboard wall up to the dressing room.
      const bedGable=new THREE.Shape();
      bedGable.moveTo(2.4,2.31);bedGable.lineTo(6.46,2.31);bedGable.lineTo(6.46,4.49);
      bedGable.lineTo(2.4,2.562);bedGable.closePath();
      setPiece(new THREE.ExtrudeGeometry(bedGable,{depth:.11,bevelEnabled:false}),inWall,0,y2,lampWall);
    }
    rBox2(-.30, 1.28, .66, 3.84, 3.22, 3.34, inCeil); rBox2(-.85, -.30, 1.21, 3.29, 3.22, 3.34, inCeil);   // Bay Bedroom ceiling
    rBox2(6.40, MV_KIT.d0, .16, 9.25, MV_DINE.ceil, MV_DINE.ceil + .12, inCeil);   // flat ceiling: dining (measured 2.49, t214), hallway, hall bath, bunk room (GUESS same)
    rBox2(MV_KIT.d0, 11.40, MV_DINE.u1, 9.25, MV_DINE.ceil, MV_DINE.ceil + .12, inCeil);
    rBox2(11.40, 17.02, MV_DINE.u1, 5.20, MV_DINE.ceil, MV_DINE.ceil + .12, inCeil);   // nook ceiling (the kitchen's, with its tray, is built with the kitchen)

    yield;
    // 2A. FORMAL DINING ROOM (top of the stair; item 9 measures it)
    // (the stairwell's guard and gate are built with the L2 floor, item 8)
    // Measured from t214 (camera solve on the back wall, kitchen doorway 2.03 tall as the ruler, phone wide lens), t147 and t211; see FINDINGS.
    { const D = MV_DINE, wood = std(0x2a1a12, .55), seatM = std(0x291f19, .79);
      rBox2(D.d1, D.d1 + .14, .16, 2.67, 0, D.ceil + .12, inWall, true);          // back wall, left of the kitchen doorway
      rBox2(D.d1, D.d1 + .14, 3.43, D.u1 + .14, 0, D.ceil + .12, inWall, true);   // ... and right of it (the doorway is 0.75 wide, u 2.67..3.43)
      rBox2(D.d1, D.d1 + .14, 2.67, 3.43, 2.03, D.ceil + .12, inWall);
      for (const [a, b] of [[2.60, 2.67], [3.43, 3.50]]) rBox2(D.d1 - .02, D.d1, a, b, 0, 2.10, inWhite);   // white casing
      rBox2(D.d1 - .02, D.d1, 2.60, 3.50, 2.03, 2.10, inWhite);
      floorBox(rBox2, D.d1 + .14, 11.40, .16, D.u1, -.10, .01, tileFloor);                    // the kitchen's tile starts at the doorway (t215-t219)
      rBox2(shelfFace, 11.40, D.u1, D.u1 + .14, 0, D.ceil + .12, inWall, true);         // right wall (hall bath behind it)
      rBox2(11.28, 11.42, 3.76, 4.88, 0, 3.22, inWall, true);                    // the hall bath's back wall (Gemini's dining/kitchen wall at 11.35 is gone)
      // At 3:34 the near legs are 2.80 m from the kitchen wall and 0.79 m apart.
      // Keep the table centred between the walls and the six chairs clear of the stair landing.
      const mid = (D.u0 + D.u1)/2, T0 = D.d1 - 2.875, T1 = T0 + 1.65, W0 = mid - .47, W1 = mid + .47;
      rBox2(T0, T1, W0, W1, .72, .765, wood, true);
      // Roll the plaid over the tabletop edges with a longer drop at each corner.
      const fabric = new THREE.BufferGeometry(), xyz = [], uv = [], tris = [];
      const cols = 24, rows = 16;
      for (let i = 0; i <= cols; i++) for (let j = 0; j <= rows; j++){
        const u = i/cols, v = j/rows, a = T0 - .24 + (T1 - T0 + .48)*u, b = W0 - .24 + (W1 - W0 + .48)*v;
        const d = Math.min(T1, Math.max(T0, a)), w = Math.min(W1, Math.max(W0, b)), drop = Math.hypot(a-d,b-w);
        const fold = .14 + .06*Math.sin(12*Math.PI*(u + v));
        xyz.push(d + (a-d)*fold, y2 + .777 - drop, w + (b-w)*fold);
        uv.push(u*10.15, v*6.76);
        if (i && j){
          const k = i*(rows+1)+j;
          tris.push(k-rows-2,k-rows-1,k, k-rows-2,k,k-1);
        }
      }
      fabric.setAttribute('position',new THREE.Float32BufferAttribute(xyz,3));
      fabric.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
      fabric.setIndex(tris); fabric.computeVertexNormals();
      plaidMat.side = THREE.DoubleSide;
      rg.add(new THREE.Mesh(fabric,plaidMat));
      for (const a of [T0 + .05, T1 - .1]) for (const b of [W0 + .05, W1 - .1]) rBox2(a, a + .05, b, b + .05, 0, .72, wood);
      // six chairs: two each side, one at each end (in the video the near one was pulled back to the gate)
      const chair = (cd, cu, face) => {   // face: the direction the sitter looks, as [dd, du]
        const [fd, fu] = face, bd = cd - fd*.2, bu = cu - fu*.2;
        rBox2(cd - .22, cd + .22, cu - .22, cu + .22, .44, .50, seatM, true);
        for (const sd of [-.19, .16]) for (const su of [-.19, .16]) rBox2(cd + sd, cd + sd + .03, cu + su, cu + su + .03, 0, .44, wood);
        const ld = fd ? .02 : .22, lu = fu ? .02 : .22;
        for(const side of [-1,1]){
          const d=bd+side*fu*.195,w=bu+side*fd*.195;
          rBox2(d-.019,d+.019,w-.019,w+.019,.48,1.005,wood);
        }
        rBox2(bd-ld,bd+ld,bu-lu,bu+lu,.952,1,wood);
        rBox2(bd-ld,bd+ld,bu-lu,bu+lu,.505,.907,wood);
        for(const s of [-1,1])rBox2(bd-ld*.91+fd*s*.012,bd+ld*.91+fd*s*.012,
          bu-lu*.91+fu*s*.012,bu+lu*.91+fu*s*.012,.528,.889,seatM);
        contact(cd,y2,cu,.8,.78);
      };
      // The spare chair faces across the room by the gate (3:31–3:34). Slide the others
      // 10 cm under the edge so both long sides have ~0.87 m of clear floor.
      for (const cd of [T0 + .73, T1 - .36]) chair(cd, W0 - .12, [0, 1]);
      for (const cd of [T0 + .43, T1 - .43]) chair(cd, W1 + .12, [0, -1]);
      chair(T1 + .12, mid, [-1, 0]);
      chair(D.d0 + .60, D.u0 + .23, [0, 1]);
      // Small glass cluster fixture centred over the dining table.
      const lampD = (T0+T1)/2;
      rBox2(lampD-.012,lampD+.012,mid-.012,mid+.012,2.07,D.ceil,steel);
      const lampGlass = new THREE.SphereGeometry(.063,8,6);
      for(let i=0;i<12;i++){
        const angle = i*TAU/12, arm = new THREE.Mesh(new THREE.CylinderGeometry(.007,.007,.22,5), steel);
        const dx = Math.cos(angle), dz = Math.sin(angle), bulb = new THREE.Mesh(lampGlass, i%3 ? winGlassClear : warmLit);
        arm.rotation.order = 'YXZ'; arm.rotation.y = -angle; arm.rotation.z = -Math.PI/2;
        arm.position.set(lampD+.11*dx,y2+2.07,mid+.11*dz); rg.add(arm);
        bulb.position.set(lampD+.22*dx,y2+2.07,mid+.22*dz); rg.add(bulb);
      }
      // Bronze-edged glass and trailing foliage, 2:23 and 3:34.
      rBox2(D.d1-.05,D.d1,1.26,2.09,1,1.73,espresso);
      for(const w of [1.306,2.044])rBox2(D.d1-.067,D.d1-.05,w-.009,w+.009,1.035,1.695,bronze);
      for(const h of [1.044,1.686])rBox2(D.d1-.067,D.d1-.05,1.298,2.052,h-.009,h+.009,bronze);
      const foliage=new THREE.IcosahedronGeometry(1,1);
      for(let i=0;i<57;i++){
        const t=i/56, w=1.17+t*1.015;
        const h=1.733+.029*Math.sin(i*.55)-.133*Math.pow(Math.abs(t*2-1),11);
        const leaf=setPiece(foliage,[pine,hedgeMid,hedgeDark][i%3],10.103+.023*Math.sin(i),y2+h,w);
        leaf.scale.set(.047,.075,.031); leaf.rotation.set(i*1.9,.17*i,i*.77);
      }
      // Two red ornaments and the miniature fir on a woven runner.
      rBox2(7.87,8.65,mid-.14,mid+.14,.778,.783,std(0xac9168,.93));
      const tree=(d,h,w,size)=>{
        setPiece(new THREE.CylinderGeometry(.058*size,.043*size,.089*size,9),deckRust,d,y2+h+.044*size,w);
        // Split, uneven boughs retain the silhouette at room scale.
        const xyz=[],colors=[],rng=mulberry(144);
        for(let i=0;i<175;i++){
          const t=i/175,a=i*2.4,rad=(.127-.105*t)*(.77+.32*rng()),at=.082+t*.313;
          const green=.044+.070*rng()+.025*t;
          for(const [radius,angle,height] of [[.012,a,at+.039],[rad*.87,a-.22,at],
            [rad,a,at-.019],[.012,a,at+.039],[rad,a,at-.019],[rad*.87,a+.22,at]]){
            xyz.push(radius*Math.cos(angle),height,radius*Math.sin(angle));
            colors.push(green*.31,green,green*.26);
          }
        }
        const boughs=new THREE.BufferGeometry();
        boughs.setAttribute('position',new THREE.Float32BufferAttribute(xyz,3));
        boughs.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
        boughs.computeVertexNormals();
        setPiece(boughs,new THREE.MeshStandardMaterial({vertexColors:true,side:THREE.DoubleSide,
          emissive:0x09220b,roughness:.86}),d,y2+h,w).scale.setScalar(size);
      };
      tree(8.31,.783,mid,1);
      for(const w of [mid-.052,mid+.048]) setPiece(new THREE.SphereGeometry(.049,12,8),holRed,8.064,y2+.833,w);
      // A few balloons are tucked behind the chairs in the walkthrough.
      const balloons=[0x6644af,0x8052bb,0xeac941,0x362c67].map(c=>std(c,.42));
      for(const [d,w,index,radius] of [[9.74,.48,2,.126],[9.47,.572,3,.141],
        [9.66,.775,0,.135],[9.29,.78,1,.137],[8.95,.47,0,.125],[7.669,2.171,2,.128]]){
        setPiece(new THREE.SphereGeometry(radius,14,9),balloons[index],d,y2+radius,w).scale.x=1.055;
        contact(d,y2,w,.41,.4);
      }
      // The landing mat ends just short of the near chair legs.
      const weave=canvasTex(128,128,(x,w,h)=>{
        const rnd=mulberry(231);
        x.fillStyle='#b7a491'; x.fillRect(0,0,w,h);
        for(let i=0;i<3900;i++){
          x.fillStyle=i%2?'#ede0c862':'#644a3560';x.fillRect(rnd()*w,rnd()*h,1,3);
        }
      });
      weave.repeat.set(4,2);
      rBox2(6.66,7.06,.74,2.73,0,.016,new THREE.MeshStandardMaterial({map:weave,roughness:1}));
      // Wall stockings, cut-paper stars and snowflakes along the stair (2:12–2:24).
      const flakes=canvasTex(128,128,x=>{
        x.translate(64,64);x.lineCap='round';x.strokeStyle='#fffef7';x.lineWidth=6;
        for(let i=0;i<6;i++){
          x.rotate(Math.PI/3);x.beginPath();x.moveTo(0,0);x.lineTo(0,58);
          for(const y of [16,36]){x.moveTo(-13,y+12);x.lineTo(0,y);x.lineTo(13,y+12);}
          x.stroke();
        }
      },false);
      const cutout=color=>new THREE.MeshStandardMaterial({map:flakes,side:THREE.DoubleSide,
        alphaTest:.23,color,emissive:color,emissiveIntensity:.23});
      const white=cutout(0xfffdf6);
      for(let i=0;i<6;i++){
        const mesh=setPiece(new THREE.PlaneGeometry(.118,.118),white,3.38+i*.547,2.07+i*.351,.23);
        mesh.rotation.z=i*.4;
      }
      for(const [d,w,dy,size,color] of [[6.95,1.18,.34,.117],[7.52,1.59,.49,.134,0xeb8d35],[7.16,2.47,.54,.13],
        [7.72,2.22,.28,.135,0xcc4135],[8.46,2.52,.67,.121],[8.82,1.52,.57,.09],[7.04,1.95,.27,.09]]){
        const h=y2+D.ceil-dy;
        setPiece(new THREE.CylinderGeometry(.001,.001,dy,4),inWhite,d,h+dy/2,w);
        const flake=setPiece(new THREE.PlaneGeometry(size,size),color?cutout(color):white,d,h,w);
        flake.rotation.y=-1.4+Math.sin(d*4)*.55;
      }
      for(const d of [7.22,9.48]){
        const stocking=new THREE.Shape();
        stocking.moveTo(-.061,0); stocking.lineTo(.061,0); stocking.lineTo(.061,-.194);
        stocking.bezierCurveTo(.174,-.218,.172,-.324,.018,-.312);
        stocking.lineTo(-.054,-.31);stocking.closePath();
        setPiece(new THREE.ExtrudeGeometry(stocking,{depth:.026,bevelEnabled:false}),holRed,d,y2+1.99,.265);
        rBox2(d-.071,d+.071,.264,.313,1.95,2.023,inWhite);
      }
      // Low baseboards on all three walls.
      rBox2(D.d0,D.d1,.26,.276,0,.105,inWhite);
      rBox2(D.d0,D.d1,D.u1-.017,D.u1,0,.105,inWhite);
      rBox2(D.d1-.018,D.d1,.26,2.61,0,.105,inWhite);
      rBox2(D.d1 - .02, D.d1, 2.40, 2.47, 1.12, 1.24, inWhite);                  // switch
      // the mountain painting is on the RIGHT wall (t147/t214: d 8.35..8.84, 1.32..1.96 up), not the left
      const mountains=(x,w,h)=>{
        const sky=x.createLinearGradient(0,0,0,h);
        sky.addColorStop(0,'#7996be');sky.addColorStop(.5,'#f0cfb4');sky.addColorStop(1,'#658691');
        x.fillStyle=sky;x.fillRect(0,0,w,h);
        const random=mulberry(121);
        for(const [base,shade] of [[.35,'#76849d'],[.49,'#566986'],[.63,'#3c5355'],[.80,'#244038']]){
          x.beginPath();x.moveTo(0,h);
          for(let u=0;u<=w;u+=4){
            const v=base+.117*Math.sin(u/57+base*13)+.063*Math.cos(u/19+base*21)+.058*random();
            x.lineTo(u,v*h);
          }
          x.lineTo(w,h);x.closePath();x.fillStyle=shade;x.fill();
        }
        x.strokeStyle='#edecda';x.lineWidth=13;x.beginPath();x.moveTo(.55*w,h*.67);
        x.bezierCurveTo(.86*w,h*.81,.08*w,h*.87,.65*w,h);x.stroke();
      };
      rBox2(8.35,8.84,D.u1-.039,D.u1,1.32,1.96,espresso);
      rBox2(8.38,8.81,D.u1-.046,D.u1-.039,1.35,1.93,bronze);
      surfaceArt(8.595,y2+1.64,D.u1-.048,.411,.547,Math.PI,mountains);
      rBox2(8.44,8.75,D.u1-.01,D.u1,2.23,2.39,inWhite);
      for(let i=0;i<6;i++)rBox2(8.49,8.70,D.u1-.016,D.u1-.01,2.26+.017*i,2.269+.017*i,iron);
      // the built-in white bookcase faces the living room at the end of the right wall (t211), open shelves; its width and the pier behind it GUESS
      const B0 = shelfFace, B1 = B0 + .36, U0 = D.u1, U1 = 4.82;
      rBox2(B1 - .03, B1, U0, U1, 0, D.ceil, inWhite, true); rBox2(B0, B1, U0, U0 + .05, 0, D.ceil, inWhite, true); rBox2(B0, B1, U1 - .05, U1, 0, D.ceil, inWhite, true);
      rBox2(B0, B1, U0, U1, 0, .45, inWhite, true);
      for (const y of [.45, .85, 1.25, 1.65, 2.05]) rBox2(B0, B1 - .03, U0 + .05, U1 - .05, y, y + .03, inWhite);
      rBox2(B0, B1, U0, U1, 2.40, D.ceil, inWhite);
      // 3:31. Fill the five shelves with framed landscapes, books, a clock,
      // a tiny lit tree, pottery and plants. All pictures are painted in code.
      const sunset=(x,w,h)=>{
        const sky=x.createLinearGradient(0,0,0,h);
        for(const [i,c] of [[0,'#6e73b3'],[.53,'#ffbdb6'],[.65,'#685998'],[1,'#485579']])sky.addColorStop(i,c);
        x.fillStyle=sky;x.fillRect(0,0,w,h);
        x.fillStyle='#ffe5cf';x.beginPath();x.arc(184,193,23,0,TAU);x.fill();
        for(let i=0;i<80;i++){
          x.fillStyle='#e1e1ff56';x.fillRect((i*79)%316,251+i*1.8,18,1.6);
        }
      };
      for(const [w,base,width,height,art] of [[4.21,1.28,.72,.306,sunset],[3.84,.88,.266,.302,mountains],
        [4.55,.88,.19,.265,sunset],[4.53,1.68,.31,.219,mountains]]){
        rBox2(B0+.11,B0+.145,w-width/2,w+width/2,base,base+height,espresso);
        surfaceArt(B0+.108,y2+base+height/2,w,width-.029,height-.026,-Math.PI/2,art);
      }
      for(let i=0;i<5;i++)rBox2(B0+.041,B0+.23,4.17+i*.069,4.23+i*.069,.88,1.18-i*.017,[bedBlue,inWhite,deckRust][i%3]);
      for(let i=0;i<3;i++)rBox2(B0+.022,B0+.26,4.13,4.48,.48+.037*i,.513+.037*i,[cedar,inWhite,bedBlue][i]);
      rBox2(B0+.05,B0+.26,3.78,3.984,.48,.66,iron);
      surfaceArt(B0+.048,y2+.572,3.882,.15,.116,-Math.PI/2,(x,w,h)=>{
        x.fillStyle='#f7efd8';x.fillRect(0,0,w,h);x.strokeStyle='#393c43';x.lineWidth=16;
        x.beginPath();x.moveTo(214,84);x.lineTo(160,210);x.lineTo(56,136);x.stroke();
      });
      tree(B0+.177,1.68,4.17,.77);
      for(let i=0;i<12;i++){
        const t=i*2.37,rad=.095-i*.0062;
        setPiece(new THREE.SphereGeometry(.012,6,4),warmLit,B0+.177+Math.cos(t)*rad,y2+1.755+.017*i,4.17+Math.sin(t)*rad);
      }
      for(const [w,h] of [[4.02,.88],[3.898,2.08],[4.471,2.08],[3.837,1.68]]){
        setPiece(new THREE.CylinderGeometry(.057,.047,.103,9),h===.88?steel:bronze,B0+.16,y2+h+.053,w);
        for(let i=0;i<6;i++){
          const angle=TAU*i/6;
          const leaf=setPiece(foliage,i%2?hedgeMid:pine,B0+.16+.05*Math.sin(angle),y2+h+.142,w+.05*Math.cos(angle));
          leaf.scale.set(.028,.086,.015);leaf.rotation.set(.86,angle,0,'YXZ');
        }
      }
      rBox2(B1, 8.34, D.u1 + .14, U1 - .04, 0, D.ceil + .12, inWall, true); }

    yield;
    // 2B. Vaulted living room between bayFace, sofaBack, guardFace and the primary door.
    // The hearth sits between the bay doorway and the deck slider. Keep the chair clear of its lip.
    rBox2(2.16, 2.68, 3.00, 4.40, 0, 4.10, inWall, true);
    rBox2(2.40, 2.83, 2.98, 4.42, 0, .12, inWhite, true);
    // Painted brick voussoirs and jambs (2:41–2:50), in one mesh with narrow mortar joints.
    {
      const bricks = [], spring = .92, inner = .53, outer = .67;
      const brick = (...corners) => {
        const shape = new THREE.Shape();
        shape.moveTo(...corners[0]);
        for (let j=1;j<corners.length;j++) shape.lineTo(...corners[j]);
        shape.closePath(); bricks.push(shape);
      };
      const polar = (r,a) => [r*Math.cos(a),spring+r*Math.sin(a)];
      for(let i=0;i<23;i++){
        const a = Math.PI*i/23+.004, b = Math.PI*(i+1)/23-.004;
        brick(polar(inner,a),polar(outer,a),polar(outer,b),polar(inner,b));
      }
      for(const x of [-outer,inner]) for(let i=0;i<10;i++){
        const y=.12+i*.08;
        brick([x,y],[x+.14,y],[x+.14,y+.075],[x,y+.075]);
      }
      const arch = new THREE.Mesh(new THREE.ExtrudeGeometry(bricks,{depth:.085, bevelEnabled:false}),inWhite);
      arch.rotation.y=Math.PI/2; arch.position.set(2.68,y2,3.70); rg.add(arch);

      // The firebox is unlit, with a dark folding screen in front and stockings above.
      rBox2(2.68,2.714,3.28,4.12,.12,.84,iron);
      const screen = canvasTex(256,256,(x,w,h)=>{
        x.fillStyle='#25242a'; x.fillRect(0,0,w,h);
        for(let i=0;i<w;i+=4){ x.fillStyle='#353335'; x.fillRect(i,0,1,h); }
        x.strokeStyle='#92887c'; x.lineWidth=7; x.strokeRect(4,4,w-8,h-8);
        x.fillStyle='#92887c';
        for(const a of [40,128,216]) x.fillRect(a-2,5,4,h-10);
        for(const a of [113,139]) x.fillRect(a,28,4,36);
      },false);
      const panel = new THREE.Mesh(new THREE.PlaneGeometry(.84,.72),new THREE.MeshStandardMaterial({map:screen,roughness:.57}));
      panel.rotation.y=Math.PI/2; panel.position.set(2.716,y2+.48,3.70); rg.add(panel);
      const garland = canvasTex(512,256,(x)=>{
        x.strokeStyle='#4b4534'; x.lineWidth=3;
        x.beginPath(); x.moveTo(36,99); x.quadraticCurveTo(82,114,252,35); x.quadraticCurveTo(404,84,476,59); x.stroke();
        for(const [i,y] of [98,79,35,57,62].entries()){
          x.save(); x.translate(65+i*94,y); x.rotate(.17);
          x.fillStyle=['#254434','#742531','#982d29','#284331','#7c2b23'][i];
          x.beginPath(); x.moveTo(-24,0); x.lineTo(24,0); x.lineTo(24,97);
          x.quadraticCurveTo(24,118,3,118); x.lineTo(-37,118);
          x.bezierCurveTo(-68,118,-64,77,-24,79); x.closePath(); x.fill();
          x.fillStyle=i%2?'#b39252':'#ede4ca'; x.fillRect(-26,0,52,16); x.restore();
        }
      },false);
      const stockings = new THREE.Mesh(new THREE.PlaneGeometry(1.03,.515),new THREE.MeshStandardMaterial({map:garland,alphaTest:.5}));
      stockings.rotation.y=Math.PI/2; stockings.position.set(2.77,y2+1.14,3.70); rg.add(stockings);
      const ring = new THREE.Mesh(new THREE.TorusGeometry(.30,.036,8,40),espresso);
      ring.rotation.y=Math.PI/2; ring.position.set(2.725,y2+2.11,3.70); rg.add(ring);
      // The reflective glass is installed after the static camera survey.
    }
    placeAssembly(bayFace-1.91,0,()=>{
      // The bright stair sash faces the landing, beside the bay door (2:46).
      rBox2(1.911,1.925,.56,1.29,.08,2.15,new THREE.MeshBasicMaterial({color:0xeaf4ff}));
      for (const w of [.51,1.29]) rBox2(1.91,1.965,w,w+.05,.025,2.20,inWhite);
      for (const y of [.025,.62,2.15]) rBox2(1.91,1.965,.56,1.29,y,y+.05,inWhite);
    });
    // A tied-back curtain, gathered at the guitar end of the slider.
    {
      const pleats=new THREE.PlaneGeometry(1,1,36,24);
      const p=pleats.attributes.position;
      for(let i=0;i<p.count;i++){
        const u=p.getX(i)+.5,t=p.getY(i)+.5;
        const spread=.086+Math.abs(t-.44)*.45;
        p.setXYZ(i,2.518+.038*Math.cos(9*Math.PI*u)+.021*Math.sin(t*9),y2+.027+t*2.222,
          6.08-u*spread);
      }
      pleats.computeVertexNormals();
      const mat=std(0x7d96a4,.88); mat.side=THREE.DoubleSide;
      setPiece(pleats,mat,0,0,0);
      rBox2(2.445,2.584,5.977,6.078,.969,1.036,mat);
      rBox2(2.466,2.484,4.357,6.081,2.23,2.25,steel);
    }
    // Walkthrough 2:29–2:46. Leave an aisle behind the sofa and a second one along the stair guard.
    // Woven ivory rug with a band of narrow self-coloured ribs (2:34).
    const loungeRug = canvasTex(384,512,(x,w,h)=>{
      x.fillStyle='#d1cec5'; x.fillRect(0,0,w,h);
      x.fillStyle='rgba(94,83,67,.08)';
      for(let i=0;i<h;i+=3) x.fillRect(0,i,w,1);
      for(let i=0;i<w;i+=3) x.fillRect(i,0,1,h);
      for(let i=2;i<32;i+=4){
        x.strokeStyle='#aca99f'; x.strokeRect(i,i,w-2*i,h-2*i);
        x.strokeStyle='#e2dfd6'; x.strokeRect(i+1,i+1,w-2*i-2,h-2*i-2);
      }
    },false);
    rBox2(2.94,5.36,2.02,5.29,.01,.025,new THREE.MeshStandardMaterial({map:loungeRug,roughness:1}));

    // Map the outer two rows of each face onto a rounded edge. The flat faces
    // span the full centre, so even the long back rail keeps the same corner radius.
    const padded = (d0,d1,w0,w1,h0,h1,radius,mat,solid=false)=>{
      const m = rBox2(d0,d1,w0,w1,h0,h1,mat,solid);
      const dx=d1-d0, dy=h1-h0, dz=w1-w0;
      const g=new THREE.BoxGeometry(dx,dy,dz,5,5,5);
      const {position:p,normal:n}=g.attributes;
      const edge=t=>Math.sign(t)*Math.max(0,(Math.abs(t)-.2)*1.25);
      const v=new THREE.Vector3();
      for(let i=0;i<p.count;i++){
        const a=p.getX(i)*2/dx, b=p.getY(i)*2/dy, c=p.getZ(i)*2/dz;
        v.set(edge(a),edge(b),edge(c)).normalize();
        // Rounded edges occupy four of five subdivisions. Project the fabric
        // onto the deformed surface so the centre does not stretch its print.
        const nx=n.getX(i),ny=n.getY(i),nz=n.getZ(i);
        n.setXYZ(i,v.x,v.y,v.z);
        p.setXYZ(i,Math.sign(a)*(dx/2-radius)+radius*v.x,
          Math.sign(b)*(dy/2-radius)+radius*v.y,Math.sign(c)*(dz/2-radius)+radius*v.z);
        if(mat.map){
          const x=p.getX(i)/dx,y=p.getY(i)/dy,z=p.getZ(i)/dz;
          g.attributes.uv.setXY(i,.5+(nx?-nx*z:nz?nz*x:x),.5+(ny?-ny*z:y));
        }
      }
      m.geometry.dispose(); m.geometry=g; return m;
    };
    const disc = (d,w,h,radius,depth,mat) => {
      const m = new THREE.Mesh(new THREE.CylinderGeometry(radius,radius,depth,32),mat);
      m.position.set(d,y2+h,w); rg.add(m); return m;
    };
    // Shared small fittings in room coordinates, measured above the oak.
    const curved=(points,radius,material,steps=12)=>{
      const path=new THREE.CatmullRomCurve3(points.map(([d,w,h])=>new THREE.Vector3(d,y2+h,w)));
      return setPiece(new THREE.TubeGeometry(path,steps,radius,6),material,0,0,0);
    };
    const oval=(d,w,h,sx,sy,sz,material)=>{
      const m=setPiece(new THREE.SphereGeometry(1,16,10),material,d,y2+h,w);
      m.scale.set(sx,sy,sz); return m;
    };
    const cushion=std(0x64676a,.96);
    const piping=std(0xc7c6b9,.82);
    const stitched=canvasTex(256,256,(x,w,h)=>{
      x.fillStyle='#e4dfd0'; x.fillRect(0,0,w,h);
      for(let i=0;i<4;i++){
        x.fillStyle='#667e8c'; x.fillRect(i*64+3,0,23,h);
        x.fillStyle='#445b6d'; x.fillRect(i*64+30,0,6,h);
      }
      x.fillStyle='rgba(255,255,255,.19)';
      for(let i=0;i<256;i+=3) x.fillRect(0,i,w,1);
    },false);
    const ticking=new THREE.MeshStandardMaterial({map:stitched,roughness:.98,emissive:0x32302c});
    const plum=std(0x6c3bb3,.4), midnight=std(0x243770,.38), cobalt=std(0x244fb2,.38);
    placeAssembly(sofaBack-5.61,0,()=>{
      for(const d of [4.813,5.51]) for(const w of [2.54,4.82]) rBox2(d-.042,d+.042,w-.042,w+.042,0,.11,espresso);
      padded(4.75,5.61,2.46,4.92,.07,.32,.056,sofaGray,true);
      padded(5.39,5.61,2.46,4.92,.32,.84,.096,sofaGray,true).name='sofa-back';
      for(const w of [2.46,4.74]){
        padded(4.74,5.58,w,w+.18,.27,.68,.075,sofaGray);
        padded(4.72,5.60,w-.025,w+.205,.55,.78,.11,sofaGray);
      }
      for(const w of [2.64,3.34,4.04]){
        padded(4.73,5.38,w,w+.69,.32,.46,.06,cushion,true);
        padded(5.23,5.43,w,w+.69,.46,.89,.095,cushion).rotation.z = -.13;
      }
      // Piping follows the rolled arms and the front edge of each of the three seats.
      for(const w of [2.55,4.83]){
        curved([[4.748,w-.066,.12],[4.745,w-.077,.44],[4.733,w-.102,.635],[4.73,w-.062,.737],
          [4.73,w,.758],[4.73,w+.066,.736],[4.733,w+.102,.635],[4.743,w+.078,.46],[4.75,w+.066,.118]],.005,piping,29);
      }
      for(const w of [2.64,3.34,4.04]){
        curved([[4.89,w+.01,.441],[4.74,w+.04,.442],[4.738,w+.34,.443],[4.74,w+.65,.442],[4.89,w+.68,.441]],.005,piping);
        curved([[5.225,w+.01,.55],[5.264,w+.012,.802],[5.30,w+.071,.887],[5.31,w+.344,.891],
          [5.30,w+.617,.887],[5.264,w+.68,.802],[5.225,w+.68,.55]],.005,piping,18);
      }
      // A single quilted surface folds over the seat. Leave the centre place free.
      {
        const cloth=new THREE.PlaneGeometry(1,1,34,34),p=cloth.attributes.position;
        for(let i=0;i<p.count;i++){
          const u=p.getX(i)+.5,v=p.getY(i)+.5;
          const x=4.714+.591*u,z=2.691+.657*v;
          const fold=Math.sin(19*v+4*u)+.52*Math.cos(42*v-10*u)+.41*Math.sin(36*u+19*v);
          const falloff=Math.sin(Math.PI*v)**.45;
          const rise=.047+.213*Math.exp(-((u-.74)**2+(v-.52)**2)*6.2)+.045*fold;
          p.setXYZ(i,x+.021*fold,y2+.465+rise*falloff-.09*Math.max(0,1-12*u),z+.03*Math.cos(15*u+v*7));
        }
        cloth.computeVertexNormals();
        const fleece=std(0x274765,.99); fleece.side=THREE.DoubleSide;
        setPiece(cloth,fleece,0,0,0);
      }
      padded(5.04,5.29,4.19,4.63,.47,.89,.12,ticking).rotation.set(.23,-.23,-.2);
      padded(4.902,5.14,4.18,4.61,.47,.657,.088,std(0xb1c3b2,.92)).rotation.x=-.24;
      for(const [d,w,h,mat] of [[5.102,4.091,.705,plum],[4.883,4.05,.591,midnight],[4.873,4.315,.763,cobalt],[5.165,2.163,.149,midnight]]){
        oval(d,w,h,.126,.138,.128,mat).rotation.x=.42;
        oval(d,w-.123,h-.046,.014,.013,.021,mat);
        contact(d,y2+(h<.2?0:.46),w,.38,.35);
      }
    });
    { const [sxW, , szW] = P3r(sofaBack-.59, 3.69, y0 + y2); addSeat(sxW, szW, { y: y0 + y2 + .47, f: [-r.nx, r.ny] }); }
    // Low oval glass table, with a broad polished rim and matching shelf.
    placeAssembly((sofaBack-5.61)*.65,0,()=>{
      disc(4.02,4,.44,.49,.025,winGlassClear).scale.set(.84,1,1.13);
      const rim = new THREE.Mesh(new THREE.TorusGeometry(.49,.044,10,40),espresso);
      rim.scale.set(.84,1.13,.68);
      rim.rotation.x = Math.PI/2; rim.position.set(4.02,y2+.44,4); rg.add(rim);
      for (const d of [3.74,4.30]) for (const w of [3.72,4.28]) rBox2(d-.035,d+.035,w-.035,w+.035,.03,.43,espresso,true);
      markSolid(r.grid2,3.65,4.39,3.63,4.37,.14);
      disc(4.02,4,.11,.47,.06,espresso).scale.set(.84,1,1.13);
      contact(4.02,y2+.025,4,1.14,1.53);
    });
    yield;
    const leather=std(0x29262a,.51);
    // Two swivel recliners. The one beside the keyboard fits between the sofa arm
    // and piano, leaving the route behind the sofa open all the way to the hall.
    const recliner=(d,w,length,width,dir)=>{
      const a=d-length/2,b=d+length/2,l=w-width/2,r=w+width/2;
      const back=d-dir*(length/2-.1);
      disc(d,w,.06,width*.4,.075,espresso);
      padded(a,b,l,r,.106,.423,.076,leather,true);
      padded(a+.022,b-.022,l+.071,r-.071,.381,.486,.047,leather);
      padded(back-.095,back+.095,l,r,.42,1.016,.093,leather,true).rotation.z=dir*.12;
      padded(back-.085,back+.085,l+.048,r-.048,.86,1.066,.078,leather).rotation.z=dir*.16;
      for(const p of [l+.058,r-.058]){
        padded(a+.066,b-.066,p-.058,p+.058,.37,.682,.057,leather);
        curved([[a+.07,p,.603],[a+.132,p,.681],[b-.132,p,.681],[b-.07,p,.603]],.003,trimBr);
      }
      contact(d,y2+(d<4?.025:0),w,length*1.37,width*1.3);
    };
    recliner(3.242,3.342,.745,.761,1);
    recliner(5.364,5.349,.721,.652,-1);
    padded(5.214,5.475,5.141,5.548,.49,.768,.112,ticking).rotation.set(-.19,.02,-.24);

    contact(sofaBack-.42,y2+.025,3.7,1.44,3.37);
    yield;
    // Two glazed doors and a bank of drawers on the guitar side (2:29, 3:24).
    rBox2(2.67,4.06,5.63,6.08,0,.86,espresso,true);
    rBox2(2.65,4.08,5.60,6.08,.82,.86,espresso);
    const walnut=std(0x55362a,.51), brass=std(0xc3a475,.32,.37);
    const panes=new THREE.MeshStandardMaterial({color:0x63737a,metalness:.18,roughness:.22});
    for(const d of [3.15,3.59]){
      rBox2(d,d+.41,5.606,5.63,.10,.78,walnut);
      for(const h of [.15,.46]) rBox2(d+.04,d+.37,5.601,5.606,h,h+.27,panes);
    }
    for(const h of [.10,.33,.56]) rBox2(2.71,3.12,5.606,5.63,h,h+.218,walnut);
    for(const [d,h] of [[2.915,.21],[2.915,.44],[2.915,.67],[3.515,.45],[3.635,.45]]){
      const knob=new THREE.Mesh(new THREE.SphereGeometry(.018,8,6),brass);
      knob.position.set(d,y2+h,5.59); rg.add(knob);
    }
    // Small stacked landscape prints in warm wood frames, above the cabinet.
    const landscape=canvasTex(192,144,(x,w,h)=>{
      x.fillStyle='#5b3c2b'; x.fillRect(0,0,w,h);
      x.fillStyle='#dfd5bd'; x.fillRect(8,8,176,128);
      x.fillStyle='#99b0b6'; x.fillRect(21,21,150,102);
      x.fillStyle='#f3dac1'; x.beginPath(); x.arc(124,49,14,0,TAU); x.fill();
      for(const [i,col] of ['#747f76','#535947'].entries()){
        x.fillStyle=col; x.beginPath(); x.moveTo(21,73+26*i);
        x.quadraticCurveTo(57,42+73*i,171,95-21*i);
        x.lineTo(171,123); x.lineTo(21,123); x.fill();
      }
    },false);
    const printMat=new THREE.MeshStandardMaterial({map:landscape,roughness:.79});
    for(const h of [1.22,1.61]) rBox2(3.63,4.03,6.048,6.08,h,h+.30,printMat);
    // Swing-arm reading lamps, cords and the gilt print above the sideboard.
    for(const [d,dir] of [[5.15,1],[2.654,-1]]){
      const pad=disc(d,6.051,1.752,.061,.043,brass);
      pad.rotation.x=Math.PI/2;
      const tip=d+dir*.126;
      curved([[d,6.05,1.753],[d,5.926,1.76],[tip,5.889,1.854],[tip,5.738,1.85],[tip,5.738,1.789]],.009,brass);
      oval(tip,5.739,1.804,.026,.026,.026,brass);
      const shade=setPiece(new THREE.CylinderGeometry(.038,.094,.124,20,1,true),brass,tip,y2+1.732,5.723);
      shade.rotation.x=.28;
      disc(tip,5.706,1.678,.086,.006,inWhite).rotation.x=.28;
      curved([[d,6.056,1.736],[d+.012,6.061,1.354],[d-.041,6.063,.718],[d+.021,6.067,.113]],.004,espresso,16);
    }
    rBox2(2.831,3.351,6.029,6.079,1.146,1.792,brass);
    rBox2(2.848,3.334,6.018,6.039,1.165,1.772,walnut);
    surfaceArt(3.091,y2+1.471,6.016,.435,.551,Math.PI,(x,w,h)=>{
      x.fillStyle='#674d3e';x.fillRect(0,0,w,h);
      const rand=mulberry(23);
      const daub=(a,b,r,s,rot,col)=>{
        x.fillStyle=col; x.beginPath(); x.ellipse(a,b,r,s,rot,0,TAU); x.fill();
      };
      // Painted lion, with individual strokes for the mane.
      for(let i=0;i<360;i++){
        const a=i*2.4,r=.64+rand()*.5;
        daub(160+112*r*Math.cos(a),199+136*r*Math.sin(a),22+rand()*32,3+rand()*8,a+.47,
          ['#815337','#b5824f','#693923','#cf9c5c','#966646'][i%5]);
      }
      daub(160,194,81,107,0,'#d2a067');
      for(const s of [-1,1]){
        daub(160+s*40,177,22,7,-s*.34,'#472d21');
        daub(160+s*43,182,7,5,0,'#edd6a1');
        daub(160+s*20,241,32,25,0,'#efd5aa');
        daub(160+s*9,224,14,8,-s*.49,'#423128');
      }
      daub(160,272,27,5,0,'#6c4330');
    });
    rBox2(3.377,4.024,5.638,6.01,.861,.87,inWhite);
    for(const [d,w,h] of [[3.48,5.76,.14],[3.683,5.843,.178],[3.88,5.789,.12]]){
      rBox2(d-.068,d+.068,w-.064,w+.064,.869,.869+h,walnut);
      setPiece(new THREE.ConeGeometry(.12,.104,4),trimBr,d,y2+.92+h,w).rotation.y=Math.PI/4;
      for(const a of [-.038,.038]) rBox2(d+a-.011,d+a+.011,w-.068,w-.064,.895,.956,brass);
    }
    for(let i=0;i<4;i++) rBox2(2.733,3.008,5.703,5.916,.86+i*.029,.889+i*.029,[espresso,bedBlue,inWhite,walnut][i]);
    // Digital piano, with A0 at the player's left when looking towards the wall.
    rBox2(4.10,5.37,5.67,6.06,.67,.78,iron,true);
    for(const d of [4.13,5.30]) rBox2(d,d+.04,5.72,6.04,0,.67,iron);
    {
      const pitch=1.17/52;
      const ivory=canvasTex(832,64,(x,w,h)=>{
        x.fillStyle='#f6f4ed'; x.fillRect(0,0,w,h); x.fillStyle='#686057';
        for(let i=0;i<52;i++) x.fillRect(i*16,0,1,h);
      },false);
      rBox2(4.15,5.32,5.66,5.81,.78,.80,new THREE.MeshStandardMaterial({map:ivory,roughness:.45}));
      const keys=new THREE.InstancedMesh(new THREE.BoxGeometry(.012,.02,.09),iron,36);
      let k=0;
      for(let i=0;i<51;i++) if(![1,4].includes(i%7)){
        keys.setMatrixAt(k++,new THREE.Matrix4().makeTranslation(5.32-(i+1)*pitch,y2+.81,5.765));
      }
      rg.add(keys);
      // Open wire music rest, speaker and a slatted chair tucked up to the keys.
      for(const d of [4.488,4.73,4.972]) rBox2(d,d+.011,5.899,5.91,.78,1.015,iron).rotation.x=.24;
      for(const [w,h] of [[5.878,.802],[5.927,1.01]]) rBox2(4.486,4.984,w,w+.012,h,h+.011,iron);
      rBox2(5.166,5.256,5.882,5.991,.78,1.213,trimBr);
      for(const h of [.89,1.108]) disc(5.211,5.882,h,.037,.012,iron).rotation.x=Math.PI/2;
      rBox2(4.341,4.747,5.42,5.821,.423,.468,espresso,true);
      for(const d of [4.354,4.731]) for(const w of [5.438,5.798])
        rBox2(d-.016,d+.016,w-.016,w+.016,.008,w<5.5?.923:.434,walnut);
      for(let i=1;i<6;i++){
        const d=4.352+i*.063;
        rBox2(d-.009,d+.009,5.423,5.447,.464,.906,espresso);
      }
      rBox2(4.334,4.751,5.41,5.454,.877,.944,walnut);
      contact(4.531,y2,5.631,.75,.781);
    }
    {
      const pot = new THREE.Mesh(new THREE.CylinderGeometry(.178,.12,.331,24),std(0x955733,.82));
      pot.position.set(3.22,y2+1.026,5.82); rg.add(pot);
      for(let i=0;i<24;i++){
        const a=i*TAU/24;
        curved([.878,1.179].map(h=>[3.22+(.123+.171*(h-.878))*Math.cos(a),5.82+(.123+.171*(h-.878))*Math.sin(a),h]),.005,walnut,2);
      }
      disc(3.22,5.82,1.194,.17,.008,espresso);
      const leaves=new THREE.InstancedMesh(new THREE.SphereGeometry(1,8,6),hedgeMid,20);
      const leaf=new THREE.Object3D();
      for(let i=0;i<20;i++){
        const a=i*2.4, lift=(i%5)/5;
        leaf.position.set(3.22+Math.cos(a)*.192,y2+1.232+lift*.15,5.82+Math.sin(a)*.094);
        leaf.rotation.set(0,-a,.9*lift-.24,'YXZ');
        leaf.scale.set(.215,.024,.079); leaf.updateMatrix();
        leaves.setMatrixAt(i,leaf.matrix);
      }
      rg.add(leaves);

      // The bridge, frets and headstock share the same slight lean as the soundboard.
      const guitar=new THREE.Group(); rg.add(guitar);
      guitar.name='mv-guitar';
      guitar.position.set(2.56,y2+.245,5.53); guitar.rotation.set(.12,-.5,0,'YXZ');
      markSolid(r.grid2,2.43,2.69,5.47,5.71,.62);
      // A narrow stand keeps the body clear of the cabinet and the open slider.
      for(const d of [2.45,2.64]) rBox2(d,d+.022,5.44,5.81,0,.035,iron);
      rBox2(2.45,2.66,5.60,5.63,.015,.05,iron);
      rBox2(2.45,2.48,5.70,5.74,.02,.92,iron);
      rBox2(2.44,2.58,5.635,5.735,.90,.92,iron);
      const body=new THREE.Shape();
      body.moveTo(0,-.22);
      body.bezierCurveTo(.17,-.22,.24,-.09,.146,.06);
      body.bezierCurveTo(.07,.18,.28,.36,0,.36);
      body.bezierCurveTo(-.28,.36,-.07,.18,-.146,.06);
      body.bezierCurveTo(-.24,-.09,-.17,-.22,0,-.22);
      const shell=new THREE.Mesh(new THREE.ExtrudeGeometry(body,{depth:.088,bevelEnabled:false,curveSegments:12}),std(0xc78942,.58));
      shell.scale.x=.84; shell.position.z=.008; guitar.add(shell);
      const hole=new THREE.Mesh(new THREE.CircleGeometry(.055,24),iron);
      hole.rotation.y=Math.PI; hole.position.set(0,.16,.006); guitar.add(hole);
      const detail=(w,h,t,y,z,mat)=>{
        const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,t),mat);
        m.position.set(0,y,z); guitar.add(m);
      };
      detail(.135,.028,.012,0,.005,espresso);
      detail(.052,.585,.036,.518,.021,espresso);
      detail(.072,.138,.036,.878,.021,walnut);
      const frets=new THREE.InstancedMesh(new THREE.BoxGeometry(.052,.002,.003),brass,20);
      for(let i=0;i<20;i++) frets.setMatrixAt(i,new THREE.Matrix4().makeTranslation(0,.81*2**(-(i+1)/12),.002));
      guitar.add(frets);
      for(const h of [.833,.876,.919]) detail(.107,.014,.012,h,.021,brass);
    }

    yield;
    // 2C. Front bay bedroom. At 2:55–3:15 the door opens into the bedroom, with the bed
    // running across the bay below the double window and the padded headboard stored separately.
    // Each bed uses a soft shell over the existing solid mattress. Keep the seams
    // tight at the ends and let the side hems fall in loose vertical folds.
    const duvet = (left,right,foot,head,top,drop,color,wrapFoot=false) => {
      const g = new THREE.BufferGeometry(), pos = [], uv = [], index = [];
      const cols = 28, rows = 24;
      for(let j=0;j<=rows;j++) for(let i=0;i<=cols;i++){
        const u=i/cols, v=j/rows, x=left+(right-left+.42)*u-.21;
        const d=Math.max(left,Math.min(right,x)), over=(x-d)/.21;
        const tuck=wrapFoot ? Math.max(0,1-j/4) : 0;
        const w=foot+(head-foot)*(wrapFoot ? Math.max(0,j-4)/(rows-4) : v);
        const fold=Math.sin(w*23+u*7)+.55*Math.cos(w*35-u*9);
        const ends=Math.min(1,(wrapFoot ? 1-v : Math.min(v,1-v))*rows/2);
        const loft=.045+.013*fold+.009*Math.sin(37*u+3*fold);
        pos.push(d+over*(.05+.018*fold), y2+top+ends*loft-drop*Math.hypot(over,tuck*.84),
          w-.045*tuck+.009*Math.sin(19*u+v*4));
        uv.push(u,v);
        const k=pos.length/3-1;
        if(i&&j) index.push(k-cols-2,k-1,k, k-cols-2,k,k-cols-1);
      }
      g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
      g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
      g.setIndex(index); g.computeVertexNormals();
      const quilt=new THREE.Mesh(g,new THREE.MeshStandardMaterial({color,roughness:.98,side:THREE.DoubleSide}));
      quilt.receiveShadow=true; rg.add(quilt);
    };
    // One rounded rectangular cushion profile shared by both beds.
    const sham = new THREE.SphereGeometry(1,24,12), points=sham.attributes.position;
    const rounded = t => Math.sign(t)*Math.pow(Math.abs(t),.55);
    for(let i=0;i<points.count;i++){
      const x=rounded(points.getX(i)), z=rounded(points.getZ(i));
      points.setXYZ(i,x,points.getY(i)*(1+.05*Math.cos(14*x+z*3)),z);
    }
    sham.computeVertexNormals();
    const bedPillow = (d,w,h,x,y,z,m) => {
      const p=new THREE.Mesh(sham,m);
      p.scale.set(x,y,z); p.position.set(d,y2+h,w); p.receiveShadow=true; rg.add(p); return p;
    };
    {
      const linen = std(0xeeeae0,.92), sage = std(0xa6b5a0,.95), rose = std(0xbd9290,.92);
      const roundForm=new THREE.SphereGeometry(1,12,8);
      const pillow = (d,w,h,x,y,z,m) => {
        const p = new THREE.Mesh(roundForm,m);
        p.scale.set(x,y,z); p.position.set(d,y2+h,w); rg.add(p); return p;
      };
      rBox2(1.28,bayFace+.03,.65,3.85,2.6,2.68,inCeil);
      rBox2(bayFace-.14,bayFace,.51,1.81,0,2.68,inWall,true);
      rBox2(bayFace-.14,bayFace,2.69,3.86,0,2.68,inWall,true);
      rBox2(bayFace-.14,bayFace,1.81,2.69,2.03,2.68,inWall).name='bay-door-header';
      rBox2(bayFace,2.22,2.98,4.0,0,2.68,inWall,true);
      for (const d of [bayFace-.16,bayFace]){
        for (const w of [1.75,2.69]) rBox2(d,d+.02,w,w+.06,0,2.03,inWhite);
        rBox2(d,d+.02,1.75,2.75,2.03,2.09,inWhite);
      }
      // The open door folds back against the partition, leaving the passage at the bed clear.
      rBox2(1.375,1.419,.97,1.81,.015,2.02,inWhite,true);
      for (const w of [1.025,1.41]) for (const [a,b] of [[.12,.84],[1.04,1.68],[1.78,1.94]]){
        rBox2(1.365,1.375,w,w+.33,a,b,linen);
        rBox2(1.355,1.365,w+.025,w+.305,a+.025,b-.025,inWhite);
      }
      rBox2(1.29,1.44,1.01,1.05,.93,.97,iron);
      rBox2(1.28,1.31,1.02,1.15,.93,.97,iron);
      const wreath = new THREE.Mesh(new THREE.TorusGeometry(.14,.024,6,16),hedgeMid);
      wreath.rotation.y=-Math.PI/2; wreath.position.set(1.33,y2+1.54,1.39); rg.add(wreath);
      for (let k=0;k<6;k++) pillow(1.31,1.39+.14*Math.sin(k*TAU/6),1.54+.14*Math.cos(k*TAU/6),.018,.04,.04,k%2?inWhite:rose);
      // A twin mattress leaves an aisle from the door to the foot of the bed.
      rBox2(-.36,.58,1.85,3.76,.06,.37,linen,true);
      rBox2(-.38,.60,1.83,3.79,.34,.45,inWhite,true);
      duvet(-.39,.61,1.83,2.74,.451,.34,0x98a693,true);
      duvet(-.39,.61,2.70,3.32,.451,.29,0xf6f3eb);
      bedPillow(.11,3.48,.545,.365,.10,.21,rose).rotation.y=.06;
      bedPillow(-.22,3.51,.65,.20,.09,.21,sage).rotation.z=-1.32;
      bedPillow(.50,3.56,.65,.18,.09,.20,std(0xa4b9cb,.9)).rotation.x=1.29;
      // A small plush bear sits against the pillow (2:58).
      const fur=std(0x877364,1);
      pillow(.17,3.16,.573,.064,.085,.05,fur);
      pillow(.17,3.15,.666,.068,.058,.055,fur);
      pillow(.17,3.101,.65,.035,.027,.02,linen);
      pillow(.17,3.08,.656,.01,.007,.005,iron);
      for(const s of [-1,1]){
        pillow(.17+s*.046,3.15,.712,.024,.024,.018,fur);
        pillow(.17+s*.025,3.098,.67,.006,.006,.005,iron);
        pillow(.17+s*.045,3.10,.525,.03,.03,.047,fur);
      }
      // Spare upholstered headboard against the opposite wall.
      rBox2(-.29,1.21,.67,.79,.025,.84,sofaGray,true);
      const tuft=new THREE.PlaneGeometry(1.5,.81,50,24), face=tuft.attributes.position;
      for(let i=0;i<face.count;i++){
        const x=face.getX(i), y=face.getY(i);
        const dent=Math.cos(x*TAU/.3)*Math.cos(y*TAU/.405);
        face.setZ(i,.045-.043*Math.pow(.5+.5*dent,5));
      }
      tuft.computeVertexNormals();
      const pad=new THREE.Mesh(tuft,std(0x9a9899,.96));
      pad.position.set(.46,y2+.4325,.791); rg.add(pad);
      for(let j=-1;j<=1;j++) for(let i=-2;i<=(j?1:2);i++)
        pillow(.46+.30*i+(j ? .15 : 0),.797,.4325+.2025*j,.014,.014,.009,sofaGray);
      const board = rBox2(.29,.77,.80,.86,.69,1.36,inOak);
      board.rotation.z=.32;
      // Low dark bookcase by the pillow. Spines share one material.
      rBox2(.78,1.40,3.54,3.83,0,.91,espresso,true);
      const books = new THREE.MeshBasicMaterial({map:canvasTex(256,256,(x,w,h)=>{
        x.fillStyle='#302019'; x.fillRect(0,0,w,h);
        for (let j=0;j<3;j++) for (let i=0;i<14;i++){
          const height = 50+((i*13+j*7)%27);
          x.fillStyle=['#976e64','#c4b797','#7c8a9d','#724464','#846344'][(i+j*2)%5];
          x.fillRect(3+18*i,81+85*j-height,16,height);
        }
      },false)});
      rBox2(.80,1.38,3.53,3.54,.04,.88,books);
      rBox2(.76,1.42,3.51,3.85,.91,.94,sage);
      // Window stools and rolled shades.
      for(const h of [.96,2.24]){
        rBox2(-.18,1.45,3.77,3.87,h,h+.065,inWhite);
        rBox2(-.77,-.67,2.62,3.28,h,h+.065,inWhite);
        rBox2(-.85,-.20,3.57,3.67,h,h+.065,inWhite).rotation.y=-Math.PI/4;
      }
      for(const h of [2.18,2.20,2.22]){
        rBox2(-.17,1.44,3.78,3.84,h,h+.016,linen);
        rBox2(-.75,-.69,2.63,3.27,h,h+.016,linen);
        rBox2(-.84,-.21,3.59,3.65,h,h+.016,linen).rotation.y=-Math.PI/4;
      }
      for(const d of [-.13,1.39]) rBox2(d,d+.006,3.795,3.801,1.51,2.19,linen);
    }

    // Kitchen proportions from the doorway, 30-inch range and dishwasher (3:40–3:56).
    yield;
    { const K = MV_KIT, C = MV_DINE.ceil, [t0, t1, tu0, tu1] = K.tray, base = (a, b, c, d2) => { rBox2(a, b, c, d2, .10, .87, inWhite, true); rBox2(a, b, c, d2, 0, .10, std(0xd9d4c8, .8)); };
      // Continuous grain across the corner, backsplash and strips around the sink.
      const stone=(a,b,c,e,h0,h1,solid=false)=>{
        const m=rBox2(a,b,c,e,h0,h1,inGranite,solid);
        const {normal,position,uv}=m.geometry.attributes;
        for(let i=0;i<uv.count;i++){
          const x=m.position.x+position.getX(i),z=m.position.z+position.getZ(i),h=m.position.y+position.getY(i);
          uv.setXY(i,(normal.getX(i)?h:x)/.6,(normal.getZ(i)?h:z)/.6);
        }
      };
      const top=(a,b,c,e)=>stone(a,b,c,e,.87,.91,true);
      const upper=(a,b,c,e,y0=1.40)=>rBox2(a,b,c,e,y0,2.30,inWhite);
      stone(11.28,12.42,.26,.294,.91,1.022);
      stone(13.18,14.12,.26,.294,.91,1.022);
      stone(14.084,14.12,.294,3.57,.91,1.022);
      rBox2(K.d1, K.d1 + .14, .16, 5.20, 0, C + .2, inWall, true);              // continuous wall behind sink and pantry
      // ceiling: flat 2.49 round a tray recess 0.18 up with six cans (3:51-3:54)
      for (const [a, b, c, d2] of [[K.d0, t0, .16, MV_DINE.u1], [t1, 17.02, .16, MV_DINE.u1], [t0, t1, .16, tu0], [t0, t1, tu1, MV_DINE.u1]]) rBox2(a, b, c, d2, C, C + .12, inCeil);
      rBox2(t0, t1, tu0, tu1, C + .17, C + .19, inCeil);
      for (const [a, b, c, d2] of [[t0, t0 + .03, tu0, tu1], [t1 - .03, t1, tu0, tu1], [t0, t1, tu0, tu0 + .03], [t0, t1, tu1 - .03, tu1]]) rBox2(a, b, c, d2, C, C + .18, inWhite);
      for (const dd of [t0 + .45, (t0 + t1)/2, t1 - .45]) for (const uu of [1.35, 2.25]) disc(dd,uu,C+.16,.074,.016,warmLit);
      // the stainless side-by-side heads the run along the party wall, its doors facing the peninsula (+u), front ~u 1.0 (t226 solve: with it
      // there the fridge's corner, both range edges and the counter corner all land within 6 px; t224 shows its edge from the doorway).
      // Its width .91 is a standard 36-inch side-by-side (GUESS). The doorway is a short passage: its left side runs ~0.4 m into the kitchen
      // (the surface the calendar hangs on in t220/t221; depth GUESS, and it must end by ~10.8 for t220 to see the dishwasher past it).
      const ss = std(0xb9bec2, .35), ssD = std(0x9aa0a5, .35), F0 = K.d0 + .02, F1 = F0 + .91;
      rBox2(F0, F1, .30, .98, 0, 1.78, ss, true); rBox2(F0 + .03, (F0 + F1)/2 - .01, .98, 1.01, .05, 1.74, ssD); rBox2((F0 + F1)/2 + .01, F1 - .03, .98, 1.01, .05, 1.74, ssD);
      for (const dd of [(F0+F1)/2-.052,(F0+F1)/2+.052]){
        curved([[dd,1.01,.42],[dd,1.066,.52],[dd,1.095,1.03],[dd,1.066,1.54],[dd,1.01,1.62]],.013,ss);
      }
      const trim=std(0x67645f,.36,.34);
      rBox2(F0+.08,F0+.354,1.011,1.018,.83,1.255,trim);
      rBox2(F0+.09,F0+.345,1.018,1.021,.853,1.131,iron);
      rBox2(F0+.09,F0+.345,1.018,1.08,.835,.85,ss);
      rBox2(F0+.17,F0+.262,1.02,1.042,.915,1.134,ssD);
      rBox2(F0+.105,F0+.326,1.019,1.024,1.154,1.232,glass);
      rBox2(F0+.191,F0+.25,1.024,1.026,1.195,1.212,inWhite);
      upper(F0, F1, .26, .86, 1.85);
      rBox2(K.d0, K.d0 + .40, 2.53, 2.67, 0, C, inWall, true);
      // along the party wall (lengths from t226, the 30-inch range as the ruler): a door cabinet 0.62, a drawer stack 0.52, the range under the
      // microwave, a filler, the corner
      const R0 = F1 + 1.14, R1 = R0 + .76;
      base(F1, R0, .26, .87); top(F1, R0, .26, .91);
      rBox2(R0, R1, .26, .92, 0, .91, inWhite, true); rBox2(R0, R1, .30, .40, .91, 1.12, inWhite);   // range + backguard
      // Enamel door and separate warming drawer under the white range.
      rBox2(R0+.01,R1-.01,.92,.938,.216,.735,inWhite);
      rBox2(R0+.01,R1-.01,.92,.938,.043,.191,inWhite);
      rBox2(R0+.33,R1-.33,.938,.944,.132,.161,ss);
      rBox2(R0+.004,R1-.004,.92,.935,.74,.749,iron);
      rBox2(R0+.265,R1-.265,.40,.406,.991,1.079,ss);
      rBox2(R0+.338,R1-.338,.406,.41,1.032,1.063,iron);
      for(const dx of [.28,.307,.431,.458]) for(const h of [1.019,1.055])
        disc(R0+dx,.409,h,.009,.007,inWhite).rotation.x=Math.PI/2;
      rBox2(R0+.005,R1-.005,.92,.925,.193,.206,iron);
      rBox2(R0, R1, .26, .64, 1.62, 2.02, inWhite); rBox2(R0 + .06, R1 - .2, .64, .65, 1.68, 1.96, std(0x9aa3a8, .3));   // microwave
      base(R1, K.d1, .26, .87); top(R1, K.d1, .26, .91);
      upper(F1, R0, .26, .59); upper(R1, K.d1, .26, .59);
      const doors = {upper:joinery('upper'),lower:joinery('lower'),drawers:joinery('drawers')};
      const panels = (a,b,n,face,kind,side=false,lo=kind==='upper'?1.40:.105) => {
        const hi=kind==='upper'?2.30:.865;
        for(let j=0;j<n;j++){
          const part=new THREE.Mesh(new THREE.PlaneGeometry((b-a)/n-.006,hi-lo),doors[kind]);
          const center=a+(j+.5)*(b-a)/n;
          if(side) part.rotation.y=-Math.PI/2;
          part.position.set(side?face:center,y2+(hi+lo)/2,side?center:face); rg.add(part);
          const point=(v,y,z)=>side?[face-z,v,y]:[v,face+z,y];
          if(kind==='drawers'){
            for(let k=0;k<4;k++){
              const y=hi-(k+.5)*(hi-lo)/4;
              curved([point(center-.05,y,0),point(center-.04,y,.026),point(center+.04,y,.026),point(center+.05,y,0)],.006,trim,8);
            }
          }else{
            const v=center+(j%2?-1:1)*((b-a)/n/2-.032),y=kind==='upper'?lo+.136:hi-.124;
            curved([point(v,y-.052,0),point(v,y-.041,.026),point(v,y+.041,.026),point(v,y+.052,0)],.006,trim,8);
          }
        }
      };
      panels(F1,R0,3,.594,'upper'); panels(R1,K.front+.28,2,.594,'upper');
      panels(F1,F1+.62,2,.886,'lower'); panels(F1+.62,R0,1,.886,'drawers');
      panels(R1,K.front,1,.877,'lower');
      panels(.60,1.85,3,K.d1-.335,'upper',true);
      panels(1.85,K.pu0,2,K.front-.005,'lower',true);
      upper(R0,R1,.26,.59,2.02);
      panels(R0,R1,2,.594,'upper',false,2.02);
      panels(F0,F1,2,.864,'upper',false,1.85);
      // Four white control knobs, dark grates and the pair of towels on the oven handle.
      for(const d of [R0+.19,R1-.19]) for(const w of [.55,.78]){
        disc(d,w,.923,.069,.024,iron);
        const ring=setPiece(new THREE.TorusGeometry(.095,.007,6,24),iron,d,y2+.946,w);
        ring.rotation.x=Math.PI/2;
        for(const s of [-1,1]){
          rBox2(d-.007,d+.007,w+s*.059-.04,w+s*.059+.04,.938,.956,iron);
          rBox2(d+s*.059-.04,d+s*.059+.04,w-.007,w+.007,.938,.956,iron);
        }
      }
      yield;
      for(const d of [R0+.08,R0+.19,R1-.19,R1-.08]) disc(d,.94,.855,.035,.045,inWhite).rotation.x=Math.PI/2;
      rBox2(R0+.05,R1-.05,.92,.98,.76,.79,inWhite);
      rBox2(R1-.19,R1-.165,.64,.69,1.66,1.98,inWhite);
      rBox2(R1-.14,R1-.04,.64,.65,1.91,1.96,iron);
      for(let i=0;i<3;i++) for(let j=0;j<6;j++) rBox2(R1-.137+i*.034,R1-.118+i*.034,.64,.644,1.694+j*.033,1.713+j*.033,ssD);
      const towel = new THREE.MeshStandardMaterial({side:THREE.DoubleSide,roughness:1,map:canvasTex(128,128,(x,w,h)=>{
        x.fillStyle='#d4c9b5'; x.fillRect(0,0,w,h);
        x.fillStyle='#777d7f'; x.fillRect(w/2,0,w/2,h);
        for(let j=0;j<16;j++){
          x.fillStyle='rgba(50,45,39,.22)'; x.fillRect(j*8,0,2,h);
          x.fillStyle='rgba(255,255,245,.25)'; x.fillRect(j*8+3,0,1,h);
        }
        x.fillStyle='#e8dbc4'; x.fillRect(0,h-9,w,3);
      },false)});
      const fold = new THREE.PlaneGeometry(.39,.41,24,2), vertices=fold.attributes.position;
      for(let j=0;j<vertices.count;j++) vertices.setZ(j,.014*Math.sin((j%25)*Math.PI/2));
      fold.computeVertexNormals();
      const towels = new THREE.Mesh(fold,towel);
      towels.position.set((R0+R1)/2,y2+.586,.979); rg.add(towels);
      rBox2(K.front-.025,K.front,1.27,1.83,.76,.81,iron);
      rBox2(K.front-.032,K.front-.025,1.451,1.648,.732,.764,ss);
      for(let i=0;i<6;i++) rBox2(K.front-.028,K.front-.025,1.659+i*.025,1.668+i*.025,.776,.792,ss);
      // Counter at 3:46. The cooker and toaster share the run beside the
      // fridge. Keep the space in front of the left burner for the working skillet.
      const red=std(0xa62421,.57),peel=std(0xffbb32,.78),citrus=std(0xf28418,.72),bottleGreen=std(0x295640,.26);
      const shaped=(d,w,h,profile,mat,n=16)=>setPiece(new THREE.LatheGeometry(
        profile.map(([r,y])=>new THREE.Vector2(r,y)),n),mat,d,y2+h,w);
      const mug=(d,w,h,mat,turn=0)=>{
        shaped(d,w,h,[[0,0],[.038,0],[.044,.105],[.039,.105],[.034,.011],[0,.011]],mat);
        const points=[[.04,.088],[.07,.088],[.071,.057],[.04,.026]];
        curved(points.map(([r,y])=>[d+Math.cos(turn)*r,w+Math.sin(turn)*r,h+y]),.005,mat);
      };
      shaped(11.47,.482,.91,[[0,0],[.113,0],[.135,.05],[.135,.165],[.116,.198],[0,.209]],ss);
      disc(11.47,.482,1.108,.111,.021,trim);
      padded(11.413,11.527,.463,.501,1.119,1.147,.012,iron);
      rBox2(11.4,11.54,.61,.622,.967,1.038,iron);
      padded(11.65,11.844,.325,.62,.91,1.106,.035,ss);
      for(const d of [11.702,11.793]) rBox2(d-.018,d+.018,.368,.58,1.105,1.109,iron);
      disc(11.746,.622,.957,.024,.013,iron).rotation.x=Math.PI/2;
      rBox2(11.389,11.928,.639,.887,.91,.931,inOak);
      rBox2(11.413,11.617,.692,.81,.932,.942,hedgeLight).rotation.y=-.15;
      shaped(12.043,.491,.91,[[0,0],[.085,0],[.157,.113],[.15,.112],[.078,.01],[0,.01]],bronze);
      for(let i=0;i<8;i++){
        const a=i*2.4,r=i<5?.068:.052;
        oval(12.043+r*Math.cos(a),.491+r*Math.sin(a),.989+Math.floor(i/5)*.071,.045,.046,.045,[peel,citrus,red][i%3]);
      }
      for(let i=0;i<3;i++) curved([[11.946,.414+i*.047,1.152],[12.028,.423+i*.047,1.111],
        [12.129,.438+i*.047,1.128],[12.157,.443+i*.047,1.169]],.022,peel);
      oval(12.0,.738,.952,.042,.043,.042,citrus);
      disc(12.303,.469,.993,.074,.166,red);
      for(let i=0;i<6;i++){
        const a=i*2.4, x=Math.sin(a), z=Math.cos(a),mat=[iron,trim,inOak,bedTeal][i%4];
        const d=12.303+.108*x,w=.469+.112*z,h=1.22+.048*Math.sin(3*i);
        curved([[12.303,.469,.995],[12.303+x*.052,.469+z*.054,1.108],[d,w,h]],.008,mat,5);
        oval(d,w,h,.026,.046,.012,mat).rotation.set(.12,a,-x*.4);
      }
      // Octagonal stovetop pot and the second skillet with its wood handle.
      shaped(12.99,.548,.956,[[0,0],[.059,0],[.039,.08],[.067,.16],[.067,.172],[0,.196]],ss,8);
      disc(12.99,.548,1.156,.014,.024,iron);
      curved([[13.048,.55,1.1],[13.098,.55,1.102],[13.09,.55,1.04],[13.048,.55,1.036]],.009,iron);
      shaped(13.005,.78,.956,[[0,0],[.091,0],[.118,.035],[.111,.035],[.088,.007],[0,.007]],iron);
      curved([[13.104,.78,.981],[13.169,.79,.996],[13.315,.81,1.031]],.014,inOak);
      const bottle=(d,w,h,mat)=>{
        shaped(d,w,h,[[0,0],[.041,0],[.04,.18],[.016,.222],[.016,.296],[0,.296]],mat);
        disc(d,w,h+.095,.042,.102,inWhite);
        disc(d,w,h+.299,.017,.027,iron);
      };
      bottle(13.257,.385,.91,bottleGreen);
      shaped(13.388,.429,.91,[[0,0],[.041,0],[.045,.03],[.028,.117],[.042,.21],[0,.21]],espresso);
      oval(13.388,.429,1.132,.048,.043,.048,espresso);
      bottle(13.557,.431,.91,bottleGreen);
      rBox2(13.735,14.02,.34,.458,.91,1.194,iron);
      for(let i=0;i<4;i++) for(let j=0;j<4;j++){
        const lid=setPiece(new THREE.CylinderGeometry(.029,.029,.035,10),steel,13.77+i*.07,y2+.948+j*.068,.469);
        lid.rotation.x=Math.PI/2;
      }
      for(const w of [.81,1.012]){
        disc(13.901,w,1.019,.083,.218,iron);
        disc(13.901,w,1.129,.083,.02,ss);
      }
      contact(11.647,y2+.91,.472,.75,.43);
      contact(13.817,y2+.91,1.138,.62,.98);
      yield;
      // along the back wall (t222): the corner, a white compactor, the stainless dishwasher, a cabinet, the sink under the round mirror
      base(K.front, K.d1, .87, 1.25); top(K.front, K.d1, .91, 2.05);
      rBox2(K.front - .01, K.front, .89, 1.23, .12, .86, std(0xf2f0ea, .6));   // compactor face
      rBox2(K.front-.034,K.front,.96,1.19,.76,.79,ss);
      rBox2(K.front, K.d1, 1.25, 1.85, .10, .87, ss, true); rBox2(K.front - .01, K.front, 1.27, 1.83, .12, .86, ssD);
      // Cut the counter around the basin. The high arched tap is visible from the doorway.
      const basinFront=K.front+.075, basinBack=K.d1-.14;
      top(K.front,K.d1,2.62,K.pu0); top(K.front,basinFront,2.05,2.62); top(basinBack,K.d1,2.05,2.62);
      rBox2(K.front,K.d1,1.85,K.pu0,.10,.72,inWhite,true);
      rBox2(K.front,basinFront,1.85,K.pu0,.72,.87,inWhite,true);
      rBox2(basinFront,basinBack,2.05,2.62,.72,.73,ssD);
      for(const d of [basinFront,basinBack]) rBox2(d-.012,d+.012,2.04,2.63,.72,.916,ss);
      for(const w of [2.05,2.62]) rBox2(basinFront,basinBack,w-.012,w+.012,.72,.916,ss);
      disc(13.81,2.335,.733,.042,.006,iron);
      const tap = new THREE.Mesh(new THREE.TorusGeometry(.126,.014,8,20,Math.PI),ss);
      tap.position.set(K.d1-.226,y2+1.16,2.335); rg.add(tap);
      disc(K.d1-.10,2.335,1.035,.018,.25,ss); disc(K.d1-.352,2.335,1.12,.022,.08,ss);
      upper(K.d1 - .33, K.d1, .26, 1.85);
      // Ribbed silver vanity mirror over the right-hand draining board.
      for(let i=0;i<6;i++){
        const rim=setPiece(new THREE.TorusGeometry(.165+i*.008,.005,5,48),i%2?ss:ssD,14.074,y2+1.35,2.85);
        rim.rotation.y=Math.PI/2;
      }
      disc(14.065,2.85,1.053,.011,.285,ss);
      disc(14.011,2.85,.92,.062,.02,trim);
      disc(13.871,1.496,1.026,.061,.232,red);
      disc(13.871,1.496,1.149,.066,.016,peel);
      disc(14.009,1.651,1.041,.066,.262,inWhite);
      disc(14.009,1.651,1.176,.021,.012,trim);
      // Wire rack, board, drying mugs and dish soap, left of the arched faucet.
      rBox2(13.546,14.053,1.708,2.045,.911,.929,iron);
      for(const d of [13.57,14.019]){
        for(let j=0;j<=6;j++) rBox2(d-.003,d+.003,1.714+j*.052,1.72+j*.052,.929,1.074,iron);
        rBox2(d-.003,d+.003,1.716,2.032,1.068,1.074,iron);
      }
      for(const w of [1.718,2.028]) rBox2(13.57,14.021,w-.003,w+.003,1.068,1.074,iron);
      padded(13.908,13.932,1.739,2.012,.934,1.239,.011,inOak).rotation.set(.22,0,-.4);
      mug(13.659,1.81,.929,inWhite,.35);
      mug(13.738,1.959,.929,glass,-.59);
      bottle(14.016,2.113,.91,bottleGreen);
      disc(14.011,2.23,.995,.041,.17,bedTeal);
      disc(14.011,2.23,1.092,.019,.028,inWhite);
      rBox2(13.943,14.025,2.218,2.24,1.103,1.117,inWhite);
      yield;
      // the peninsula, straight ahead of the doorway (end face 3.1 m from the t220 camera), granite overhanging on the stool side
      base(K.end, K.d1, K.pu0, K.pu1); top(K.end - .03, K.d1, K.pu0, K.pu1 + .30);
      rBox2(K.end - .02, K.end, 3.00, 3.08, .69, .79, inWhite);                // outlet
      for(const w of [3.021,3.057]) for(const y of [.729,.753]) rBox2(12.677,12.681,w-.003,w+.003,y-.007,y+.007,trim);
      mug(13.262,3.138,.91,inWhite,.71);
      mug(13.626,3.412,.91,inWhite,1.51);
      shaped(13.366,2.938,.91,[[0,0],[.041,0],[.054,.17],[.049,.17],[.035,.014],[0,.014]],iron);
      disc(13.366,2.938,1.081,.056,.008,inWhite);
      for(let i=0;i<4;i++) disc(13.358,2.797,.933+.046*i,.049,.046,i%2?red:peel);
      for(const [d,w] of [[13.262,3.138],[13.626,3.412],[13.366,2.938],[13.358,2.797]]) contact(d,y2+.91,w,.19,.18);
      // stools: the round black one at the end, two tall bar chairs on the nook side (t220-t222)
      // The nook chairs use pedestal bases and a curved white interior over a dark shell.
      const seatLining = inWhite.clone(); seatLining.side=THREE.BackSide;
      const stool = (dd, uu, h) => {
        rBox2(dd-.18,dd+.18,uu-.18,uu+.18,h-.05,h,iron,true);
        disc(dd,uu,.034,.21,.04,steel); disc(dd,uu,h/2,.028,h-.05,ss);
        const back=new THREE.Mesh(new THREE.CylinderGeometry(.244,.195,.31,14,1,true,-1.19,2.38),iron);
        back.position.set(dd,y2+h+.13,uu); back.rotation.x=.16; rg.add(back);
        const seat=new THREE.Mesh(new THREE.CylinderGeometry(.239,.19,.31,14,1,true,-1.19,2.38),seatLining);
        seat.position.copy(back.position); seat.rotation.x=.16; rg.add(seat);
        disc(dd,uu,h+.005,.193,.04,inWhite);
      };
      disc(K.end-.36,3.02,.64,.19,.05,iron);
      for(const d of [12.23,12.45]) rBox2(d-.011,d+.011,2.91,3.13,.231,.251,iron);
      for(const w of [2.91,3.13]) rBox2(12.23,12.45,w-.011,w+.011,.272,.291,iron);
      // Knit stocking cap draped over the front edge of the stool.
      const scarlet=std(0xc31834,.94);
      oval(12.349,3.014,.688,.15,.042,.133,scarlet);
      oval(12.389,3.012,.718,.114,.033,.151,inWhite);
      const curve=new THREE.CatmullRomCurve3([[12.346,.68],[12.213,.688],[12.133,.624],[12.112,.50],[12.125,.328]]
        .map(([d,h])=>new THREE.Vector3(d,y2+h,3.01)));
      const cap=new THREE.TubeGeometry(curve,15,1,14);
      const cp=cap.attributes.position;
      for(let i=0;i<=15;i++){
        const mid=curve.getPointAt(i/15),r=.12-.102*i/15;
        for(let j=0;j<=14;j++){
          const p=i*15+j;
          cp.setXYZ(p,mid.x+(cp.getX(p)-mid.x)*.035,mid.y+(cp.getY(p)-mid.y)*.035,mid.z+(cp.getZ(p)-mid.z)*r);
        }
      }
      cap.computeVertexNormals();
      setPiece(cap,scarlet,0,0,0);
      oval(12.125,3.01,.311,.042,.045,.042,inWhite);
      for(const d of [12.23,12.45]) for(const w of [2.91,3.13]) rBox2(d-.014,d+.014,w-.014,w+.014,.01,.62,iron,true);
      stool(K.end + .35, 3.92, .72); stool(K.end + 1.0, 3.92, .72);
      // the black faceted pendant over the peninsula's end (t220/t238)
      const kPend = new THREE.Mesh(new THREE.IcosahedronGeometry(.13, 0), iron); kPend.scale.y=1.18; kPend.position.set(K.end + .2, y2 + 1.95, 3.02); rg.add(kPend);
      disc(K.end+.2,3.02,C-.015,.078,.03,iron);
      const kCord = new THREE.Mesh(new THREE.CylinderGeometry(.008, .008, C - 2.08, 6), iron); kCord.position.set(K.end + .2, y2 + (C + 2.08)/2, 3.02); rg.add(kCord); }
    yield;
    // Laundry bifolds opposite the open pantry, white patio doors between them (4:00–4:08).
    rBox2(11.42,11.98,3.76,4.798,0,2.32,inWhite,true);
    const louvers=joinery("louver");
    for (const w of [3.79,4.04,4.29,4.54]){
      const door = new THREE.Mesh(new THREE.PlaneGeometry(.242,2.14),louvers);
      door.rotation.y=Math.PI/2; door.position.set(11.99,y2+1.16,w+.121); rg.add(door);
    }
    for(const w of [4.02,4.50]) oval(12.014,w,.985,.024,.019,.019,steel);
    // Packed open hutch by the nook slider, with folded games and art paper
    // below the two dark woven baskets. Keep the aisle clear for the slider.
    for(const w of [4.14,5.06]) rBox2(13.74,14.12,w,w+.035,0,1.98,walnut,true);
    for(const h of [.12,.52,.92,1.32,1.72,1.96]) rBox2(13.73,14.12,4.14,5.09,h,h+.035,walnut,true);
    {
      const palette=[bedTeal,bronze,inWhite,bedBlue,plum,sofaGray,std(0xbb4a33,.79)];
      const rand=mulberry(438);
      for(const [i,h] of [.155,.555,.955,1.355].entries()) for(let k=0;k<3;k++){
        const w=4.193+.28*k;
        if(i===3 || (k===2 && i===0)){
          for(let j=0;j<4;j++){
            const height=.13+.167*rand(),z=w+.067*j;
            rBox2(13.763+rand()*.054,14.067,z,z+.061,h,h+height,palette[(i+j+k)%7]);
            rBox2(13.759,13.833,z+.005,z+.055,h+.043,h+.066,inWhite);
          }
        }else{
          const count=3+(i+k)%3;
          for(let j=0;j<count;j++){
            const y=h+j*.057,d=13.736+rand()*.063;
            rBox2(d,14.033,w,w+.257,y,y+.056,palette[(i+2*j+k)%7]).rotation.y=(rand()-.5)*.111;
            if(j%2) rBox2(d-.005,d+.019,w+.006,w+.25,y+.012,y+.046,inWhite);
          }
        }
      }
      for(const w of [4.197,4.617]){
        rBox2(13.766,14.084,w,w+.391,1.755,1.939,espresso);
        for(let i=0;i<7;i++) rBox2(13.761,13.766,w,w+.391,1.771+i*.024,1.778+i*.024,walnut);
        rBox2(13.752,13.765,w+.133,w+.264,1.837,1.876,iron);
      }
      for(let i=0;i<10;i++){
        const a=TAU*i/10;
        oval(13.736,4.327+.056*Math.cos(a),1.681+.056*Math.sin(a),.02,.025,.063,palette[6]).rotation.x=-a;
      }
      oval(13.711,4.327,1.681,.026,.045,.045,bronze);
      disc(13.923,4.347,2.114,.108,.239,inWhite);
      disc(13.923,4.347,2.237,.11,.018,bedTeal);
      rBox2(13.76,14.02,4.558,4.928,1.995,2.146,bedBlue);
      rBox2(13.75,14.029,4.55,4.937,2.146,2.193,inWhite);
    }
    rBox2(11.40,12.08,5.13,5.27,0,2.60,inWall,true);
    rBox2(13.99,17.02,5.13,5.27,0,2.60,inWall,true);
    rBox2(12.08,13.99,5.13,5.27,2.14,2.60,inWall);
    rBox2(13.04,13.99,5.17,5.21,.04,2.14,winGlassClear,true);
    for (const d of [12.08,13.04,13.94]) rBox2(d,d+.05,5.13,5.23,0,2.16,inWhite);
    rg.userData.nookSlider={start:12.104,end:13.04};
    rBox2(12.032,13.991,5.13,5.227,.01,.036,steel);
    rBox2(12.005,13.949,4.997,5.021,2.267,2.294,espresso);
    const linen=std(0xeae4d5,.93);
    linen.side=THREE.DoubleSide; linen.emissive.setHex(0x66615b);
    for(const d of [12.096,13.114]){
      const cloth=new THREE.PlaneGeometry(.26,2.279,32,12),p=cloth.attributes.position;
      for(let j=0;j<p.count;j++){
        const x=p.getX(j),y=p.getY(j);
        p.setZ(j,.036*Math.sin(94*x+.22*y)+.008*Math.sin(y*2.7));
        p.setX(j,x*(1.06-.16*y));
      }
      cloth.computeVertexNormals();
      setPiece(cloth,linen,d,y2+1.178,5.012);
      for(const offset of [-.089,0,.089]) setPiece(new THREE.TorusGeometry(.026,.006,6,12),brass,d+offset,y2+2.278,4.971);
    }
    // Sunset print above the switch, to the right of the courtyard doors.
    surfaceArt(11.703,y2+1.556,5.12,.345,.475,Math.PI,(x,w,h)=>{
      const hues=['#fcd246','#ec9029','#bd4530','#442853','#26447b','#285c86'];
      x.fillStyle='#f8deb3'; x.fillRect(0,0,w,h);
      for(let i=0;i<6;i++){
        x.fillStyle=hues[i]; x.beginPath(); x.moveTo(0,24+i*53);
        x.bezierCurveTo(82,i*55,178,105+i*46,320,96+i*51);
        x.lineTo(320,400); x.lineTo(0,400); x.fill();
      }
    });
    rBox2(11.674,11.753,5.101,5.131,1.043,1.165,inWhite);
    rBox2(12.08,13.99,5.13,5.23,2.10,2.17,inWhite);

    yield;
    // 2E. Courtyard, walkthrough 4:09–4:35. The nook and bedroom sliders meet at right angles.
    // Keep a clear path between the two sliders and the patio table.
    {
      rBox2(11.98,12.08,hallWall,6.12,0,2.68,stuccoSand,true);
      // The blank uphill walls rise above the interior ceiling, leaving the central sky open.
      const highWall = (d0,d1,w0,w1,base,top) => {
        const panel = new THREE.Mesh(new THREE.BoxGeometry(d1-d0,top-base,w1-w0),stuccoSand);
        panel.position.set((d0+d1)/2,y2+(base+top)/2,(w0+w1)/2);
        panel.castShadow = panel.receiveShadow = true;
        rg.add(panel);
      };
      highWall(15.95,17.10,5.20,9.24,2.68,9.35);
      highWall(patioD,15.95,8.86,10,2.68,8.4);
      highWall(11.40,15.95,4.96,5.27,2.60,7.5);

      // Closed service door, overhead closer, and wall sconce beside the nook.
      rBox2(14.18,15.15,5.27,5.31,.01,2.12,inWhite);
      rBox2(14.23,15.10,5.31,5.325,.015,2.07,concrete);
      rBox2(14.29,14.54,5.33,5.40,1.96,2.04,steel);
      rBox2(14.40,14.66,5.32,5.37,2.04,2.06,iron);
      for (const h of [.92,1.14]) rBox2(14.96,15.02,5.32,5.40,h,h+.06,iron);
      rBox2(11.73,11.86,5.27,5.40,1.94,2.01,iron);
      rBox2(11.75,11.84,5.29,5.38,1.83,1.94,warmLit);
      rBox2(15.81,15.91,8.69,8.79,0,2.68,inWhite,true);
      for (const h of [.09,1.63]) rBox2(15.79,15.95,8.67,8.81,h,h+.04,steel);

      // Golden wood table and chairs sit on the left when stepping through the nook slider.
      const maple = std(0xbc8047,.63), cedar = std(0x94562d,.68);
      placeAssembly(.44,0,()=>{
        rBox2(13.12,14.83,5.83,6.76,.735,.78,maple,true);
        for (const d of [13.18,14.70]) for (const w of [5.89,6.63])
          rBox2(d,d+.07,w,w+.07,.01,.735,cedar);
        for (const w of [6.02,6.53]){
          rBox2(14.86,15.31,w-.21,w+.21,.43,.47,maple,true);
          for (const side of [w-.21,w+.17]){
            rBox2(14.89,14.93,side,side+.04,.01,.43,cedar);
            rBox2(15.27,15.31,side,side+.04,.01,.99,cedar);
          }
          for (const h of [.70,.86]) rBox2(15.27,15.31,w-.17,w+.17,h,h+.08,maple);
        }
      });
      // Gray pedal bin near the drainpipe, away from the slider approach.
      rBox2(15.55,15.91,7.66,8.03,.02,.58,sofaGray,true);
      rBox2(15.53,15.92,7.64,8.05,.58,.625,steel);
      rBox2(15.47,15.56,7.76,7.93,.04,.08,iron);

      // Three pots line the wall across from the kitchen. Share one leaf geometry across all plants.
      const leafShape = new THREE.SphereGeometry(1,8,5);
      const plant = (d,w,base,radius,mat,spread,height) => {
        const lip = base + radius*1.55;
        const pot = rBox2(d-radius,d+radius,w-radius,w+radius,base,lip,mat,base<.1);
        pot.geometry.dispose();
        pot.geometry = new THREE.CylinderGeometry(radius,.80*radius,lip-base,14);
        disc(d,w,lip,radius*.93,.012,espresso);
        rBox2(d-.014,d+.014,w-.014,w+.014,lip,lip+height,hedgeDark);
        for (let k=0;k<6;k++){
          const a = k*2.4, length = spread*(.83+.08*(k%3));
          const leaf = new THREE.Mesh(leafShape,k%2?hedgeLight:hedgeMid);
          leaf.scale.set(length,.016,length*.33);
          leaf.rotation.order = 'YXZ'; leaf.rotation.y = -a; leaf.rotation.z = .22+(k%2)*.22;
          leaf.position.set(d+Math.cos(a)*length*.88,y2+lip+height*(.43+k*.11)+length*.22,w+Math.sin(a)*length*.88);
          rg.add(leaf);
        }
      };
      plant(patioD+.50,8.52,.01,.165,sofaGray,.115,.18);
      plant(13.84,8.43,.01,.19,inWhite,.39,1.21);
      plant(14.44,8.55,.01,.17,sofaGray,.16,.60);
      for (const [d,w,radius,mat] of [[13.35,5.99,.08,concrete],[13.68,6.05,.14,iron],[14.47,6.52,.11,iron],[14.13,6.58,.08,iron]])
        plant(d+.44,w,.78,radius,mat,radius*1.07,.12);
      plant(13.90,6.64,.01,.10,steel,.11,.14);
    }

    yield;
    // The two bathrooms have the same stone counter, inset oval basin and
    // single lever mixer. Work in metres along the wall and out from it.
    const creamStone=new THREE.MeshStandardMaterial({roughness:.32,emissive:0x736251,map:canvasTex(256,256,(x,w,h)=>{
      x.fillStyle='#f2e6cd'; x.fillRect(0,0,w,h);
      const random=mulberry(635);
      for(let i=0;i<68;i++){
        const u=random()*w,v=random()*h;
        x.strokeStyle=i%3?'#b4876225':'#ffffff76';x.lineWidth=.4+random()*6;
        x.beginPath();x.moveTo(u-90,v+45);x.bezierCurveTo(u-23,v+8,u+7,v+35,u+81,v-32);x.stroke();
      }
    },true)});
    const chromeBath=new THREE.MeshStandardMaterial({color:0xd9d4ca,roughness:.23,metalness:.47,emissive:0x55524f});
    const bathWood=std(0x543830,.54), bathGreen=std(0x1a483d,.96);
    const vanity=(hall)=>{
      const d=hall?11.28:7.85, w=hall?4.39:6.20, base=hall ? .025 : .14;
      const top=hall ? .88 : 1.04, half=hall ? .616 : .666, angle=hall?-Math.PI/2:0;
      const at=(u,v)=>hall?[d-v,w+u]:[d+u,w+v];
      const box=(u0,u1,v0,v1,a,b,mat,solid=false)=>{
        const [x,z]=at(u0,v0),[X,Z]=at(u1,v1);
        return rBox2(Math.min(x,X),Math.max(x,X),Math.min(z,Z),Math.max(z,Z),a,b,mat,solid);
      };
      box(-half+.03,half-.03,0,.45,base,base+.13,espresso,true);
      box(-half+.02,half-.02,0,.51,base+.105,top-.17,espresso,true);
      box(-half+.02,half-.02,.49,.535,top-.175,top-.04,bathWood);
      for(const s of [-1,1]){
        const panel=(u0,u1,y0,y1,k)=>{
          box(s*u0,s*u1,.51,.54,y0,y1,bathWood);
          box(s*(u0+.024),s*(u1-.024),.54,.546,y0+.024,y1-.024,espresso);
          oval(...at(s*k,.559),k<.1?y1-.077:(y1+y0)/2,.016,.016,.016,chromeBath);
        };
        panel(.008,.307,base+.117,top-.185,.052);
        const gap=(top-.295-base)/3;
        for(let j=0;j<3;j++) panel(.318,half-.025,base+.117+j*gap,base+.104+(j+1)*gap,(half+.31)/2);
      }
      // The countertop has a real opening. The faucet and the water in
      // mv-water share the drain axis and the exposed inner bowl depth.
      const slab=new THREE.Shape(), hole=new THREE.Path();
      slab.moveTo(-half,0);slab.lineTo(half,0);slab.lineTo(half,-.57);slab.lineTo(-half,-.57);slab.closePath();
      hole.absellipse(0,-.31,.228,.157,0,TAU,false); slab.holes.push(hole);
      const counter=setPiece(new THREE.ExtrudeGeometry(slab,{depth:.042,bevelEnabled:false,curveSegments:20}),creamStone,d,y2+top-.042,w);
      counter.rotation.set(-Math.PI/2,angle,0,'YXZ');
      box(-half,half,0,.026,top,top+.092,creamStone);
      const section=[[.241,.001],[.224,.006],[.215,-.005],[.206,-.043],[.174,-.088],[.126,-.114],[.05,-.126],[0,-.128]];
      const [cx,cz]=at(0,.31);
      rg.userData[hall?'hallTap':'suiteTap']={d:cx+offsetD,w:cz+offsetW,h:top+.136,base:top-.12};
      const sink=setPiece(new THREE.LatheGeometry(section.map(p=>new THREE.Vector2(...p)),40),inWhite,cx,y2+top,cz);
      sink.rotation.y=angle;sink.scale.z=.69;
      disc(cx,cz,top-.125,.026,.005,chromeBath);disc(cx,cz,top-.122,.012,.004,iron);
      oval(...at(0,.092),top+.009,hall ? .047 : .086,.013,hall ? .086 : .047,chromeBath);
      disc(...at(0,.092),top+.073,.033,.124,chromeBath);
      curved([[0,.094,.097],[0,.148,.174],[0,.248,.194],[0,.301,.162],[0,.31,.136]]
        .map(([u,v,h])=>[...at(u,v),top+h]),.017,chromeBath);
      curved([[...at(0,.09),top+.118],[...at(.017,.102),top+.181],[...at(.053,.139),top+.19]],.012,chromeBath);
      const bottle=(u,v,h,r,mat,pump=false)=>{
        const [x,z]=at(u,v);
        disc(x,z,top+h*.43,r,h*.86,mat);
        oval(x,z,top+h*.85,r,.018,r,mat);
        disc(x,z,top+h,r*.48,.03,pump?iron:inWhite);
        if(pump)box(u-.01,u+.043,v-.01,v+.01,top+h+.01,top+h+.024,iron);
      };
      bottle(-.183,.17,.15,.033,inWhite,true);
      if(hall){
        for(const [i,mat] of [cobalt,plum,bronze].entries())bottle(-.55+i*.085,.36-i*.082,.207-i*.036,.038,mat,!i);
        disc(...at(-.476,.106),top+.059,.07,.118,bathGreen);
        for(let i=0;i<6;i++){
          const t=i*2.4;
          const leaf=oval(...at(-.476+.068*Math.sin(t),.106+.057*Math.cos(t)),top+.257+i*.014,.032,.121,.013,[pine,deckRust,hedgeMid][i%3]);
          leaf.rotation.set(.76,t+angle,0,'YXZ');
        }
        disc(...at(-.282,.114),top+.091,.012,.182,inWhite);
        box(-.294,-.27,.102,.126,top+.18,top+.218,bedTeal);
        bedPillow(...at(.457,.25),top+.023,.132,.022,.089,bedBlue).rotation.y=-.35;
        bottle(.534,.119,.119,.04,inTile);
      }else{
        bottle(.498,.112,.198,.043,creamStone);
        disc(...at(.498,.112),top+.007,.067,.014,bronze);
        bottle(.367,.13,.136,.031,inWhite);
      }
    };
    // Both showers have a handheld head, hose, valve and diamond tile insets.
    const showerTile=new THREE.MeshStandardMaterial({roughness:.45,emissive:0x73685b,map:canvasTex(256,384,(x,w,h)=>{
      x.fillStyle='#dfd2c3';x.fillRect(0,0,w,h);
      const random=mulberry(791);
      for(let i=0;i<1850;i++){
        x.fillStyle=i%2?'#9575580b':'#ffffff1c';
        x.fillRect(random()*w,random()*h,random()*12,random()*5);
      }
      for(let i=0;i<4;i++)for(let j=0;j<6;j++){
        x.strokeStyle='#b9ab99';x.lineWidth=1;x.strokeRect(i*64,j*64,64,64);
        if(i%2===1 && j===2){x.save();x.translate(i*64,j*64);x.rotate(Math.PI/4);x.fillStyle='#655343';x.fillRect(-4,-4,8,8);x.restore();}
      }
    },false)});
    const sprayer=hall=>{
      const at=(v,h,u=0)=>hall?[8.81+u,3.79+v,h]:[7.105+v,8.739+u,h+.14];
      const plate=(v,h,r,tilt=0)=>{
        const [d,w,y]=at(v,h);
        const m=disc(d,w,y,r,.022,chromeBath);
        if(hall)m.rotation.x=Math.PI/2+tilt;else m.rotation.z=-Math.PI/2-tilt;
      };
      plate(.01,1.06,.084); plate(.012,1.84,.036);
      curved([at(.01,1.06),at(.065,1.06),at(.081,.993)],.019,chromeBath);
      curved([at(.01,1.84),at(.102,1.85),at(.155,1.82)],.012,chromeBath);
      curved([at(.11,1.705),at(.173,1.87),at(.233,1.937)],.018,chromeBath);
      curved([at(.11,1.705),at(.16,.947,.07),at(.106,.799,-.07),at(.072,.948,-.119),at(.131,1.84)],.008,chromeBath,32);
      plate(.236,1.938,.09,.75);
      if(hall)curved([at(0,.667),at(.124,.667),at(.155,.643)],.025,chromeBath);
    };
    const toilet=(hall)=>{
      const at=(v,h)=>hall?[9.466,3.77+v,h+.025]:[7.09+v,8.157,h+.14];
      const tank=(a,b,u,h,k,m)=>{
        const [x,z,y]=at(a,h),[X,Z,Y]=at(b,k);
        padded(hall?x-u:x,hall?x+u:X,hall?z:z-u,hall?Z:Z+u,y,Y,.018,m,true);
      };
      tank(.01,.189,.186,.22,.733,inWhite);tank(.003,.198,.198,.732,.775,inWhite);
      tank(.09,.427,.121,0,.313,inWhite);
      oval(...at(.391,.298),hall ? .19 : .244,.133,hall ? .244 : .19,inWhite);
      const [x,z,y]=at(.396,.414);
      const seat=setPiece(new THREE.TorusGeometry(.155,.031,8,36),inWhite,x,y2+y,z);
      seat.rotation.x=Math.PI/2;seat.scale.set(hall?1:1.32,hall?1.32:1,.82);
      oval(...at(.396,.416),hall ? .139 : .18,.009,hall ? .18 : .139,sofaGray);
      oval(...at(.196,.617),hall ? .182 : .023,.211,hall ? .023 : .182,inWhite);
      contact(x,y2+y-.411,z,.65,.65);
    };

    yield;
    // Stand-ins for the private snapshots. Small coastal landscapes use
    // the same mats, aspect ratios and positions without embedding photos.
    const coastPrint=(seed)=> (x,w,h)=>{
      const random=mulberry(seed+443);
      const sky=x.createLinearGradient(0,0,0,h);
      sky.addColorStop(0,['#7192a3','#7986a8','#8bb09c'][seed%3]);
      sky.addColorStop(.49,'#ffdfa7');sky.addColorStop(.51,'#97b4b8');sky.addColorStop(1,'#405c73');
      x.fillStyle=sky;x.fillRect(0,0,w,h);
      x.fillStyle='#fff4c9';x.beginPath();x.arc(w*(.16+.62*random()),h*.34,26,0,TAU);x.fill();
      for(let i=0;i<3;i++){
        x.fillStyle=['#7a7c8f','#5a726c','#324f4d'][i];x.beginPath();
        const side=(seed+i)%2;
        x.moveTo(side*w,136+i*42);
        for(let j=0;j<=16;j++)x.lineTo(w*(side+(side?-1:1)*(.82-.16*i)*j/16),140+i*42+j*5+8*random()+11*Math.cos(seed+j*.8));
        x.lineTo(side*w,233+i*42);x.fill();
      }
      for(let i=0;i<87;i++){x.fillStyle='#ffdca761';x.fillRect(w*random(),222+178*random(),10+21*random(),2);}
    };
    // 2F. Hall, shared bathroom and bunk room. Dimensions estimated within the measured dining and patio boundaries.
    {
      // t306–319: five small frames facing the artwork on the opposite wall, runner and a linen cabinet at the end.
      const runner=new THREE.MeshStandardMaterial({roughness:.98,emissive:0x272b24,map:canvasTex(512,160,(x,w,h)=>{
        x.fillStyle='#526e68';x.fillRect(0,0,w,h);
        for(const i of [4,8,18]){
          x.strokeStyle=i===8?'#9d9686':'#ded7be';x.lineWidth=i===8?5:2;x.strokeRect(i,i,w-2*i,h-2*i);
        }
        const random=mulberry(371);
        for(let i=0;i<340;i++){
          const u=22+468*random(),v=20+120*random();
          x.save();x.translate(u,v);x.rotate(random()*TAU);
          x.fillStyle=['#b6b39b','#c99b88','#95a79f','#85948a'][i%4];
          x.beginPath();x.ellipse(0,0,2+random()*2,3+random()*4,0,0,TAU);x.fill();x.restore();
        }
      },false)});
      rBox2(7.69,10.65,5.19,5.94,.004,.012,runner);
      rBox2(shelfFace+.36,8.34,4.774,hallWall,0,2.49,inWall,true).name='gallery-wall';
      rBox2(shelfFace,shelfFace+.36,4.82,hallWall,0,2.49,inWhite,true);
      rBox2(shelfFace,9.64,hallWall,hallWall+.021,0,.094,inWhite);
      rBox2(6.97+suiteShift,9.82+suiteShift,6.055,6.08,0,.094,inWhite);
      placeAssembly(.24,hallWall-5.16,()=>{
        for(const [i,[d,y]] of [[7.7,1.36],[7.7,1.72],[8.17,1.36],[8.17,1.72],[8.61,1.54]].entries()){
          const a=i===4?.15:.19,b=i===4?.202:.15;
          rBox2(d-a,d+a,5.157,5.196,y-b,y+b,iron);
          rBox2(d-a+.018,d+a-.018,5.196,5.203,y-b+.018,y+b-.018,inWhite);
          surfaceArt(d,y2+y,5.205,1.22*a,1.17*b,0,coastPrint(i));
        }
      });
      placeAssembly(suiteShift,0,()=>{
        for(const [i,[d,y]] of [[7.59,1.65],[8.016,1.39],[8.678,1.61]].entries()){
          rBox2(d-.16,d+.16,6.04,6.08,y-.16,y+.16,i===2?inWhite:espresso);
          surfaceArt(d,y2+y,6.038,.281,.275,Math.PI,coastPrint(5+i));
        }
        for(const s of [-1,1]){
          const d=8.946+s*.055;
          curved([[8.946,6.056,1.863],[d,6.022,1.71],[d,5.985,1.543]],.012,bedTeal);
          oval(d,5.98,1.504,.048,.072,.043,bronze);
        }
      });
      rBox2(11.96,11.98,5.14,6.08,0,2.49,inWhite,true);
      for (const w of [5.20,5.63]) for(const y of [.12,1.24]){
        rBox2(11.935,11.96,w,w+.415,y,y+1.10,inCeil);
        rBox2(11.9,11.935,w<5.5?5.55:5.67,w<5.5?5.58:5.70,y+.46,y+.65,steel);
      }
      // The bath stays against the kitchen. The bunk doorway follows the suite.
      const opening = (a,b,w,outer,d0,d1) => {
        rBox2(a,d0,w,outer,0,2.49,inWall,true);
        rBox2(d1,b,w,outer,0,2.49,inWall,true);
        rBox2(d0,d1,w,outer,2.04,2.49,inWall);
        for(const d of [d0-.06,d1]) rBox2(d,d+.06,w-.02,outer+.02,0,2.1,inWhite);
        rBox2(d0,d1,w-.02,outer+.02,2.04,2.10,inWhite);
      };
      opening(8.34,11.40,5.04,hallWall,9.90,10.66);
      opening(8.54+suiteShift,patioD,6.08,6.20,9.82+suiteShift,10.74+suiteShift);
      rBox2(8.34,8.46,3.76,5.04,0,2.49,inWall,true);
      rBox2(11.28,11.42,4.88,5.04,0,2.49,inWall,true);
      floorBox(rBox2, 8.46,11.28,3.76,5.04,.006,.025, tileFloor);
      // t323–349: on entry the vanity is to the right, tub to the left, towel shelf ahead.
      vanity(true);
      rBox2(11.21,11.28,3.985,4.795,1.095,2.045,espresso);
      rBox2(10.91,11.17,5.02,5.04,1.15,1.88,chromeBath);
      for(const d of [9.87,10.56])rBox2(d,d+.018,3.76,3.952,1.137,1.2,chromeBath);
      for(const w of [3.796,3.852,3.922,3.947])rBox2(9.87,10.58,w,w+.012,1.16,1.176,chromeBath);
      const redTowel=std(0xb52629,.95);
      for(let i=0;i<6;i++)padded(9.89+i*.046,9.955+i*.046,3.89,3.972,.195+.027*Math.sin(i*4),1.19,.029,inTile);
      padded(10.195,10.508,3.909,3.982,.745,1.19,.029,inWhite);
      padded(10.23,10.468,3.96,4.009,.829,1.207,.019,redTowel);
      for(const [i,m] of [bedTeal,inWhite,redTowel,bronze].entries())disc(10.04+i*.135,3.856,1.234,.055,.12,m);
      disc(10.31,3.856,1.335,.009,.166,iron);
      for(const [d,h,label] of [[9.704,1.631,'BE KIND'],[10.33,1.919,'DREAM BIG']]){
        rBox2(d-.138,d+.138,3.76,3.789,h-.167,h+.167,iron);
        surfaceArt(d,y2+h,3.792,.25,.31,0,(x,w,h)=>{
          x.fillStyle='#fffaf2';x.fillRect(0,0,w,h);x.textAlign='center';
          const [a,b]=label.split(' ');x.fillStyle='#715e55';x.font='36px serif';x.fillText(a,w*.5,173);
          x.font='bold 67px sans-serif';
          [...b].forEach((c,i)=>{x.fillStyle=['#cb6c49','#7b9cb6','#bd9957','#729284'][i];x.fillText(c,w*.5+(i-(b.length-1)/2)*53,249);});
        });
      }
      yield;
      rBox2(8.46,9.18,3.76,5.04,.025,.15,inWhite,true);
      rBox2(8.46,8.53,3.76,5.04,.15,.49,inWhite);
      padded(9.10,9.18,3.76,5.04,.15,.49,.022,inWhite,true);
      for(const w of [3.76,4.96]) rBox2(8.53,9.10,w,w+.08,.15,.49,inWhite);
      rBox2(8.46,8.49,3.76,5.04,.49,2.25,showerTile);
      for(const w of [3.76,5.01])rBox2(8.49,9.18,w,w+.03,.49,2.25,showerTile);
      for(const w of [3.77,4.39]){
        rBox2(9.13,9.14,w,w+.64,.49,2.04,winGlassClear);
        rBox2(9.11,9.17,w,w+.022,.49,2.04,chromeBath);
      }
      for(const y of [.49,2.04]) rBox2(9.11,9.17,3.76,5.04,y,y+.048,chromeBath);
      curved([[9.145,3.843,1.224],[9.221,3.886,1.224],[9.221,4.326,1.224],[9.145,4.357,1.224]],.012,chromeBath);
      sprayer(true);toilet(true);
      rBox2(9.835,10.418,4.058,4.905,.025,.038,inWhite);
      for(const d of [8.9,10.453])disc(d,4.355,2.478,.076,.019,warmLit);
      markSolid(r.grid2,9.284,9.65,4.01,4.4,.434);
      rBox2(9.25,9.8,4.97,5.04,.03,.096,inWhite);
      padded(9.693,9.866,3.794,4.025,.025,.332,.032,chromeBath,true);
      padded(9.69,9.869,3.785,4.039,.332,.364,.015,iron);
      yield;
      const orange=std(0xff7114,.4),lime=std(0xabcf27,.44),pink=std(0xe75587,.59),sunflower=std(0xf7c61f,.62);
      placeAssembly(suiteShift,0,()=>{
        // t290–305: bed across the wall facing the slider, open closet near the curtains.
        rBox2(8.54,8.66,6.20,9.20,0,2.49,inWall,true);
        rBox2(9.76,9.81,6.20,7.06,.035,2.02,inWhite,true);
        rBox2(9.81,9.90,6.9,7.03,.97,1,iron);
        rBox2(11.32,11.46,6.08,6.75,0,2.49,inWall,true);
        rBox2(11.32,11.46,8.55,9.22,0,2.49,inWall,true);
        rBox2(11.32,11.46,6.75,8.55,2.12,2.49,inWall);
        rBox2(11.36,11.42,6.75,7.65,.04,2.12,winGlassClear,true);
        for(const w of [6.75,7.62,8.51]) rBox2(11.31,11.45,w,w+.04,.01,2.12,bronzeFrame);
        // Pale patterned curtain and the orange and green marble run (4:41).
        const curtain=new THREE.MeshStandardMaterial({roughness:.93,emissive:0x606569,map:canvasTex(64,512,(x,w,h)=>{
          x.fillStyle='#e8edf0';x.fillRect(0,0,w,h);x.strokeStyle='#a4b4bc';x.lineWidth=2;
          for(let i=-1;i<8;i++)for(const s of [-1,1]){
            x.beginPath();x.moveTo(0,i*72);x.lineTo(64,i*72+52*s);x.stroke();
          }
        },false)});
        for(const w of [6.663,8.58])for(let j=0;j<4;j++)
          padded(11.195+.022*(j%2),11.294,w+j*.036,w+.05+j*.036,.042,2.267,.024,curtain);
        rBox2(11.19,11.29,6.65,8.751,2.257,2.304,espresso);
        // One centre line drives the track, the contact points and ball motion.
        const track=rg.userData.marbleTrack=[];
        const rail=(w,h)=>track.push([w,h]);
        let h=1.354;
        for(let i=0;i<3;i++){
          const dir=i%2?-1:1,start=dir===1?6.941:7.476,end=start+.535*dir;
          rail(start,h); h-=.045;rail(end,h);
          for(let j=0;j<5;j++){
            const w=start+dir*(.0535+j*.107);
            const piece=rBox2(11.267,11.352,w-.053,w+.053,h+.045-j*.009-.041,h+.045-j*.009+.014,orange);
            piece.rotation.x=.084*dir;
            const dot=disc(11.266,w,h+.028-j*.009,.012,.009,lime);
            dot.rotation.z=Math.PI/2;
          }
          if(i===2)break;
          const bend=[];
          for(let j=0;j<=14;j++){
            const a=j*Math.PI/14,w=end+dir*.066*Math.sin(a),y=h-.066*(1-Math.cos(a));
            bend.push([11.31,w,y-.012]);
            if(j>0 && j<14)rail(w,y);
          }
          curved(bend,.031,lime,18); h-=.132;
        }
        rail(7.527,h-.037);
        padded(11.232,11.35,7.427,7.568,h-.073,h-.007,.02,lime);
        rBox2(11.239,11.347,7.553,7.573,h-.017,h+.062,lime);
        // Black steel bunk frame, animal print sheets and mesh bed guard.
        const sheets=new THREE.MeshStandardMaterial({roughness:.98,emissive:0x655c4b,map:canvasTex(384,128,(x,w,h)=>{
          x.fillStyle='#f5eddd';x.fillRect(0,0,w,h);
          for(let i=0;i<18;i++)for(let j=0;j<6;j++){
            x.save();x.translate(10+i*21,11+j*21);x.rotate(Math.sin(i*17+j*2));
            x.fillStyle=['#736456','#99a890','#9b805f','#485665'][(i+j)%4];
            x.beginPath();x.ellipse(0,0,4,5,0,0,TAU);x.fill();
            for(const side of [-1,1]){x.beginPath();x.arc(side*3,-4,2,0,TAU);x.fill();}
            x.restore();
          }
        },false)});
        padded(8.74,9.686,6.52,8.54,.253,.457,.059,sheets,true);
        padded(8.74,9.686,6.52,8.54,1.412,1.572,.057,bedBlue);
        duvet(8.738,9.687,6.527,8.324,1.575,.144,0x1c345d,true);
        for(const d of [8.71,9.68])for(const w of [6.48,8.53])rBox2(d,d+.045,w,w+.045,0,1.92,iron,true);
        for(const y of [.22,1.38,1.665,1.847])for(const d of [8.714,9.683])rBox2(d,d+.032,6.51,8.54,y,y+.032,iron);
        for(const y of [.23,1.39,1.67,1.848])for(const w of [6.494,8.533])rBox2(8.742,9.691,w,w+.032,y,y+.032,iron);
        for(const w of [7.127,8.053])rBox2(9.696,9.733,w,w+.032,.389,.765,iron);
        padded(9.682,9.744,7.122,8.097,.714,.785,.027,iron);
        rBox2(9.717,9.722,7.147,8.072,.385,.716,new THREE.MeshStandardMaterial({map:curtain.map,transparent:true,opacity:.39,depthWrite:false}));
        for(const w of [6.53,6.91])rBox2(9.7,9.74,w,w+.035,.03,1.92,iron);
        for(let y=.16;y<1.4;y+=.265)rBox2(9.70,9.74,6.53,6.92,y,y+.035,iron);
        bedPillow(9.118,8.316,.518,.324,.071,.188,sheets);
        bedPillow(9.174,8.312,1.652,.345,.08,.184,piping);
        bedPillow(9.348,6.786,1.693,.265,.097,.273,bedTeal);
        bedPillow(9.576,7.418,1.803,.179,.103,.204,sheets).rotation.z=.541;
        bedPillow(9.731,7.426,1.686,.199,.062,.199,sheets).rotation.z=-1.31;
        // Small plush bear and storage bins under the frame.
        const fur=std(0xa66a38,.95);
        oval(9.35,8.295,.568,.116,.071,.073,fur);
        oval(9.44,8.306,.626,.088,.081,.081,fur);
        for(const side of [-1,1]){
          oval(9.437,8.306+side*.061,.675,.038,.038,.038,fur);
          oval(9.519,8.306+side*.027,.641,.008,.009,.009,iron);
          padded(9.164,9.606,7.423+side*.284,7.902+side*.284,.012,.188,.028,sofaGray,true);
        }
      });
      yield;
      placeAssembly(suiteShift,0,()=>{
        const rug=new THREE.MeshStandardMaterial({roughness:.97,emissive:0x514d48,map:canvasTex(256,256,(x,w,h)=>{
          x.fillStyle='#d2cabc';x.fillRect(0,0,w,h);
          const random=mulberry(287);
          for(let i=0;i<8100;i++){
            x.fillStyle=i%2?'#6d6f731c':'#ffffff38';x.fillRect(random()*w,random()*h,1+random()*3,1);
          }
          for(const i of [4,9]){x.strokeStyle='#b8b5aa';x.strokeRect(i,i,w-2*i,h-2*i);}
        },false)});
        rBox2(9.79,11.28,6.963,8.789,.005,.018,rug);
        const toys=[cobalt,orange,lime,pink,sunflower,bedTeal,plum,redTowel,inWhite];
        const random=mulberry(294);
        // Keep loose bricks to the edges of the play mat. They're below step height.
        for(let j=0;j<41;j++){
          const d=9.897+random()*1.166,w=(j%3?8.38:7.19)+random()*.305;
          const block=rBox2(d-.043,d+.043,w-.023,w+.023,.018,.052,toys[j%toys.length]);
          block.rotation.y=random()*TAU;
          for(const s of [-1,1])disc(d+s*.021*Math.cos(block.rotation.y),w-s*.021*Math.sin(block.rotation.y),.056,.013,.009,block.material);
        }
        for(const [d,w,mat] of [[10.88,8.466,plum],[10.518,7.415,midnight],[9.557,6.79,hedgeMid]]){
          oval(d,w,.166,.127,.147,.13,mat);contact(d,y2+.019,w,.443,.39);
        }
        // Open book and toy shelves beside the head of the bed.
        rBox2(8.73,11.26,8.79,9.12,0,.094,espresso,true);
        for(const d of [8.73,9.439,10.15,11.215])rBox2(d,d+.033,8.79,9.12,0,d>10.2?.745:1.899,espresso,true);
        for(const y of [.321,.733,1.12,1.513,1.891]){
          rBox2(8.73,y<1?11.251:10.183,8.79,9.12,y,y+.03,espresso,true);
          if(y<1.88){
            const count=8+Math.floor(4*random());
            for(let j=0;j<count;j++){
              const d=8.796+j*.047;
              rBox2(d,d+.042,8.816+.043*random(),9.06,y+.032,y+.193+.16*random(),toys[(j*7+count)%9]);
            }
            padded(9.512,10.091,8.818,9.092,y+.031,y+.237,.023,y<.5?bedBlue:sofaGray);
            rBox2(9.723,9.881,8.812,8.821,y+.117,y+.171,inWhite);
          }
        }
        for(let j=0;j<4;j++)padded(10.35,10.643,8.818,9.083,.765+.033*j,.797+.033*j,.007,toys[j]);
        rBox2(10.78,11.30,6.22,6.65,0,.12,inWhite,true);
        for(const y of [.12,.51,.9,1.29,1.68,2.07]){
          rBox2(10.78,11.30,6.22,6.65,y,y+.025,inWhite,true);
          if(y<2){
            const d=10.842+random()*.045;
            for(let i=0;i<3;i++)bedPillow(d+.146,6.44,y+.071+i*.088,.167,.054,.138,toys[(Math.floor(6*y)+i)%9]);
          }
        }
        for(const d of [10.78,11.276])rBox2(d,d+.024,6.21,6.65,.12,2.092,inWhite,true);
        rBox2(11.04,11.31,6.65,6.68,.12,2.08,chromeBath,true);
        for(const d of [10.963,11.174]){
          rBox2(d-.089,d+.089,6.681,6.691,1.184,1.417,inWhite);
          surfaceArt(d,y2+1.301,6.692,.152,.201,0,coastPrint(d<11?1:3));
        }
      });
    }
    yield;
    // Primary suite. The view back from the vanity lines up with the bed and deck (6:06, 6:41, 7:05).
    // The dressing passage is one step above the measured bedroom.
    {
      const walnut = std(0x302022,.58), glass = std(0xaabdc7,.2,.32), ivory = std(0xf6e3b9,.75);
      const cylinder = (d,w,h,radius,height,mat) => disc(d,w,h,radius,height,mat);
      const lamp = (d,w,h) => {
        const profile=(pairs,mat)=>setPiece(new THREE.LatheGeometry(pairs.map(p=>new THREE.Vector2(...p)),24),mat,d,y2+h,w);
        profile([[0,0],[.117,0],[.117,.022],[.055,.041],[.039,.079],[.093,.12],[.1,.189],[.056,.31],[.027,.337],[.022,.407]],walnut);
        for(const h0 of [.045,.341,.369])cylinder(d,w,h+h0,.057,.014,chromeBath);
        ivory.side=THREE.DoubleSide;
        profile([[.192,.399],[.18,.425],[.124,.535],[.103,.612],[.101,.644]],ivory);
        for(const a of [0,1,2,3,4,5,6,7]){
          const point=(r,y)=>[d+r*Math.cos(a*TAU/8),w+r*Math.sin(a*TAU/8),h+y];
          curved([point(.192,.399),point(.124,.535),point(.102,.644)],.0027,bronze,6);
        }
        cylinder(d,w,h+.66,.017,.041,bronze);
      };
      // The door lines up with the closet. The step leads down toward the slider.
      const suiteEnd=6.97+suiteShift;
      rBox2(2.40,suiteStart,6.08,6.20,0,2.30,inWall,true).name='poncho-wall';
      const gable=new THREE.Shape();
      gable.moveTo(2.4,2.30); gable.lineTo(6.46,2.30);
      gable.lineTo(6.46,4.49); gable.lineTo(2.4,2.567); gable.closePath();
      setPiece(new THREE.ExtrudeGeometry(gable,{depth:.12,bevelEnabled:false}),inWall,0,y2,6.08);
      rBox2(6.46,suiteStart,6.08,6.20,2.30,2.60,inWall);
      rBox2(2.4,suiteStart,6.057,6.08,0,.094,inWhite);
      for(const d of [suiteStart-.06,suiteEnd]) rBox2(d,d+.06,6.046,6.082,.14,2.292,inWhite);
      rBox2(suiteStart-.06,suiteEnd+.06,6.046,6.082,2.23,2.292,inWhite);
      rBox2(suiteStart-.37,suiteStart-.217,6.049,6.08,1.42,1.513,inWhite);
      rBox2(suiteStart-.338,suiteStart-.26,6.043,6.05,1.444,1.49,glass);
      rBox2(suiteStart,suiteEnd,6.08,6.20,2.23,2.60,inWall).name='primary-header';
      rBox2(suiteEnd,8.54+suiteShift,6.08,6.20,0,2.60,inWall,true);
      rBox2(6.62,suiteStart,6.20,6.91,0,2.60,inWall,true);
      rBox2(6.62,suiteStart,7.99,lampWall,0,2.60,inWall,true);
      rBox2(6.62,suiteStart,6.91,7.99,2.26,2.60,inWall);
      rBox2(6.42,6.46,6.2,lampWall,MV_DINE.ceil+.04,4.65,inWall);
      placeAssembly(suiteShift,0,()=>{
        // Mirror slid left as seen from the hall. A hanging rail and tiered
        // rack are visible in the dark opening beside it (6:06–6:11).
        rBox2(6.07,6.97,8.62,9.12,.14,2.52,walnut,true);
        markSolid(r.grid2,6.07,6.97,7.99,8.62,2.49);
        rBox2(6.07,6.97,7.97,8.62,2.318,2.49,inWall);
        rBox2(6.29,6.95,7.95,7.988,.16,2.31,glass);
        for(const d of [6.07,6.29,6.937])rBox2(d,d+.025,7.93,7.99,.14,2.34,chromeBath);
        for(const y of [.146,2.294])rBox2(6.07,6.97,7.93,8,y,y+.028,chromeBath);
        rBox2(6.08,6.29,8.112,8.531,1.986,2.007,inOak);
        rBox2(6.08,6.29,8.324,8.348,1.899,1.924,chromeBath);
        for(let i=0;i<5;i++){
          const d=6.098+.04*i;
          curved([[d,8.327,1.928],[d,8.331,1.873],[d,8.154,1.802],[d,8.485,1.802],[d,8.331,1.873]],.008,inWhite);
          padded(d-.029,d+.029,8.133+.02*(i%2),8.511,.861+i*.048,1.808,.027,[bedTeal,sofaGray,bedBlue,piping,espresso][i]);
        }
        for(const y of [.245,.456,.667]){
          rBox2(6.08,6.282,8.05,8.474,y,y+.026,chromeBath).rotation.z=.204;
          for(const d of [6.153,6.211])bedPillow(d,8.215,y+.091,.065,.058,.137,y<.4?iron:walnut);
        }
      });
      for(const w of [6.857,7.984]){
        rBox2(6.59,suiteStart+.02,w,w+.056,.14,2.314,inWhite);
      }
      rBox2(6.59,suiteStart+.02,6.857,8.04,2.259,2.314,inWhite);
      rBox2(6.601,6.622,7.213,7.686,2.334,2.475,inWhite);
      for(let j=0;j<7;j++)rBox2(6.595,6.602,7.263,7.637,2.346+j*.018,2.356+j*.018,sofaGray);
      rBox2(stepD,stepD+.035,6.915,7.988,.111,.142,inOak).name='suite-step';
      floorBox(rBox2,stepD,7.08+suiteShift,6.20,9.12,0,.14,oakFloor);
      floorBox(rBox2,7.08+suiteShift,8.54+suiteShift,6.20,9.12,0,.14,tileFloor);
      markSolid(r.grid2,stepD,8.54+suiteShift,6.20,9.12,.14,0);
      rBox2(6.58,6.62,8.06,8.41,.38,1.86,inWhite);
      rBox2(6.57,6.58,8.09,8.38,.42,1.82,glass);
      placeAssembly(suiteShift,0,()=>{
        for(const w of [6.897,7.826])rBox2(6.945,7.111,w,w+.057,.14,2.298,inWhite);
        rBox2(6.945,7.111,6.897,7.883,2.238,2.298,inWhite);
        rBox2(7.08,8.53,6.2,6.218,.14,.229,inWhite);
        rBox2(8.52,8.54,6.2,8.385,.14,.229,inWhite);
        for(const [w,h] of [[7.013,1.83],[7.557,1.905]]){
          rBox2(8.502,8.538,w-.189,w+.189,h-.152,h+.152,chromeBath);
          surfaceArt(8.5,y2+h,w,.339,.271,-Math.PI/2,coastPrint(h>1.9?3:5));
        }
      });
      placeAssembly(.50,lampWall-9.12,()=>{
        // Bed is perpendicular to the dresser. Keep the deck approach on the window side clear.
        rBox2(3.14,4.99,7.15,9.08,.06,.34,walnut,true);
        const headboard=new THREE.Shape();
        headboard.moveTo(3.12,.313);headboard.lineTo(5.01,.313);headboard.lineTo(5.01,1.006);
        headboard.quadraticCurveTo(4.984,1.328,4.06,1.328);headboard.quadraticCurveTo(3.14,1.328,3.12,1.006);headboard.closePath();
        setPiece(new THREE.ExtrudeGeometry(headboard,{depth:.109,bevelEnabled:true,bevelThickness:.008,bevelSize:.008}),walnut,0,y2,8.991);
        for(const d of [3.14,4.995])padded(d-.059,d+.059,8.839,9.094,.236,1.163,.054,espresso,true);
        rBox2(3.13,5,7.14,8.99,.33,.59,bedTeal,true);
        duvet(3.11,5.02,7.14,8.42,.605,.31,0x214882,true);
        duvet(3.104,5.014,8.275,8.886,.634,.225,0x388173);
        // A continuous turned-back sheet, with a wavy seam across the bed.
        const hem=new THREE.PlaneGeometry(1.934,.284,48,10);
        const folds=hem.attributes.position;
        for(let i=0;i<folds.count;i++){
          const x=folds.getX(i),t=folds.getY(i)/.142;
          folds.setXYZ(i,x,.142*t+.041*Math.sin(8*x)+.016*Math.sin(22*x),
            (.087+.014*Math.cos(31*x)+.014*Math.sin(19*x+3*t))*(1-t*t)-.012*t);
        }
        hem.computeVertexNormals();
        setPiece(hem,bedTeal,4.069,y2+.673,8.318).rotation.x=-Math.PI/2;
        for(const d of [3.60,4.52]){
          bedPillow(d,8.77,.79,.38,.12,.22,bedTeal).rotation.x=1.19;
          bedPillow(d,8.47,.72,.34,.11,.19,bedBlue).rotation.x=.16;
        }
        bedPillow(4.11,7.65,.745,.36,.13,.25,std(0x779577,.95)).rotation.y=-.23;
        oval(4.711,7.788,.787,.128,.142,.128,inWhite);
        // Open laptop on top of the quilt. Abstract rows of colour on its display.
        rBox2(3.337,3.716,7.598,7.853,.663,.677,chromeBath);
        rBox2(3.352,3.694,7.61,7.763,.677,.684,iron);
        rBox2(3.337,3.716,7.559,7.573,.674,.893,iron).rotation.x=.29;
        const screen=surfaceArt(3.526,y2+.783,7.576,.352,.197,0,(x,w,h)=>{
          x.fillStyle='#242637';x.fillRect(0,0,w,h);
          for(let i=0;i<19;i++){x.fillStyle=['#89c3db','#ccb3a1','#8d8098'][i%3];x.fillRect(23,22+i*19,60+179*Math.abs(Math.sin(i*11)),7);}
        });
        screen.rotation.x=.29;
        rBox2(3.17,4.96,6.63,7.30,.005,.016,std(0x71989a,.97));
        contact(4.05,y2+.017,8.08,2.91,2.58);
        for(const d of [2.82,5.30]){
          rBox2(d-.22,d+.22,8.58,9.06,.04,.51,walnut,true);
          cylinder(d,8.82,.535,.25,.05,walnut); lamp(d,8.82,.56);
        }
      });
      placeAssembly(.50,0,()=>{
        rBox2(3.24,5.05,6.21,6.59,.04,1.0,walnut,true);
        for(const d of [3.55,4.145,4.74]) for(const h of [.22,.51,.80]){
          rBox2(d-.282,d+.282,6.59,6.61,h-.13,h+.13,espresso);
          rBox2(d-.06,d+.06,6.61,6.64,h-.01,h+.01,steel);
        }
      });
      yield;
      const eucalyptus=std(0x547957,.95);
      placeAssembly(1,0,()=>{
        // Eucalyptus around the narrow mirror and the tall, blue seascape.
        for(const sign of [-1,1]){
          const z=8.235+sign*.148;
          curved([[5.531,8.235,1.851],[5.527,z,1.85],[5.518,z,1.45],[5.524,z,1.09]],.006,pine);
          for(let i=0;i<22;i++){
            const h=i<4?1.856:1.851-(i-4)*.041;
            oval(5.52+.018*Math.cos(i*3),(i<4?8.235+sign*i*.037:z)+.029*Math.sin(i*2.5),h,.017,.039,.026,i%3?eucalyptus:pine).rotation.x=i*1.6;
          }
        }
        rBox2(5.578,5.62,8.53,8.976,.81,1.828,bronze);
        surfaceArt(5.576,y2+1.319,8.753,.422,.988,-Math.PI/2,(x,w,h)=>{
          const random=mulberry(390);
          x.fillStyle='#7288ad';x.fillRect(0,0,w,h);
          for(let i=0;i<610;i++){
            const u=w*random(),v=h*random();
            x.fillStyle=['#a0bce0aa','#cfdbe5ad','#5b6d99d7','#3c5684ae','#eac58cbb'][i%5];
            x.beginPath();x.moveTo(u-116,v+3);x.quadraticCurveTo(u+51,v+random()*24-13,u+100,v);
            x.lineTo(u,v+random()*12);x.fill();
          }
        });
        padded(5.265,5.589,8.081,8.413,.007,.22,.037,inTile,true);
        padded(5.207,5.61,8.458,8.959,.004,.283,.043,sofaGray,true);
        padded(5.228,5.592,8.479,8.934,.264,.288,.012,iron);
      });
      placeAssembly(.5,0,()=>{
        rBox2(3.213,5.084,6.208,6.621,1,1.038,espresso);
        rBox2(3.828,4.537,6.232,6.267,1.038,1.479,iron);
        surfaceArt(4.182,y2+1.258,6.269,.66,.402,0,coastPrint(1));
        for(const d of [3.406,3.577,4.865]){
          disc(d,6.462,1.118,.072,.161,bronze);
          for(let i=0;i<9;i++){
            const angle=i*2.4;
            oval(d+.064*Math.sin(angle),6.462+.064*Math.cos(angle),1.237+i*.009,.035,.084,.018,i%2?pine:eucalyptus)
              .rotation.set(.87,angle,0,'YXZ');
          }
        }
        for(let i=0;i<6;i++)oval(3.741+i*.078,6.526,1.078,.038,.047,.038,[deckRust,bedTeal,plum,ivory][i%4]);
        rBox2(4.476,4.73,6.38,6.41,1.038,1.231,bronze);
        surfaceArt(4.603,y2+1.135,6.413,.223,.164,0,coastPrint(3));
        // Striped woven hanging above the dresser (6:32).
        const hanging = new THREE.MeshStandardMaterial({roughness:1,map:canvasTex(256,128,(ctx,w,h)=>{
          ctx.fillStyle='#bda383'; ctx.fillRect(0,0,w,h);
          for(const [x,width,color] of [[50,156,'#886b4c'],[86,85,'#614333'],[103,48,'#332821'],[126,5,'#231c1b']]){
            ctx.fillStyle=color; ctx.fillRect(x,0,width,h);
          }
          ctx.fillStyle='rgba(245,218,181,.16)';
          for(let y=0;y<h;y+=3) ctx.fillRect(0,y,w,1);
        },false)});
        rBox2(3.35,4.94,6.21,6.24,1.916,2.612,hanging);
        rBox2(3.291,4.999,6.226,6.259,2.606,2.626,walnut);
        for(let i=0;i<47;i++)rBox2(3.37+i*.033,3.385+i*.033,6.228,6.236,1.879+.012*Math.cos(i*3),1.92,i%2?inOak:walnut);
      });
      // Gathered curtain, lamp and the smaller instrument beside the deck.
      rBox2(2.411,2.505,7.261,9.105,2.147,2.217,inWhite);
      for(let j=0;j<7;j++){
        const w=8.793+.04*j;
        padded(2.421,2.511+.026*(j%2),w,w+.06,.024,2.157,.029,j%2?inWhite:inCeil);
      }
      rBox2(2.4,3.19,6.2,6.226,.006,.092,inWhite);
      rBox2(2.396,2.421,6.2,7.295,.006,.092,inWhite);
      disc(2.743,6.428,.02,.138,.04,walnut);
      disc(2.743,6.428,.67,.016,1.307,walnut);
      disc(2.743,6.428,1.547,.02,.067,bronze);
      setPiece(new THREE.CylinderGeometry(.098,.192,.244,22,1,true),ivory,2.743,y2+1.42,6.428);
      markSolid(r.grid2,2.635,2.849,6.322,6.535,1.56);
      const uke=rg.getObjectByName('mv-guitar').clone();
      uke.name='bedroom-ukulele';uke.scale.setScalar(.644);
      uke.position.set(2.529,y2+.181,6.885);
      uke.rotation.set(.13,-Math.PI/2,.511,'YXZ');
      uke.children[0].material=walnut;rg.add(uke);
      for(const w of [6.769,6.991])rBox2(2.41,2.579,w,w+.019,0,.027,walnut);
      curved([[2.431,6.773,.026],[2.441,6.817,.484],[2.431,7.001,.026]],.016,walnut);
      markSolid(r.grid2,2.435,2.561,6.76,7.001,.543);
      // Four-color tree panel beside the slider (6:21). Only the front faces the bed.
      const treeArt = new THREE.MeshStandardMaterial({roughness:.92,map:canvasTex(192,256,(ctx,w,h)=>{
        ['#548060','#7a7da6','#507c9c','#c57059'].forEach((c,i)=>{
          ctx.fillStyle=c; ctx.fillRect(i%2*w/2,Math.floor(i/2)*h/2,w/2,h/2);
        });
        ctx.strokeStyle='#242030'; ctx.lineCap='round';
        const branch=(x,y,a,len,r)=>{
          const dx=x+len*Math.sin(a), dy=y-len*Math.cos(a);
          ctx.lineWidth=r; ctx.beginPath(); ctx.moveTo(x,y);
          ctx.quadraticCurveTo(x+(dx-x)*.35,y+(dy-y)*.61,dx,dy); ctx.stroke();
          if(r>2){
            branch(dx,dy,a-.48,len*.76,r*.60);
            branch(dx,dy,a+.42,len*.81,r*.65);
          }
        };
        branch(101,h,.02,83,21);
        branch(98,145,-1.15,57,10);
        branch(106,121,1.04,52,9);
      },false)});
      rBox2(2.40,2.44,6.56,6.96,1.34,1.90,treeArt);
      yield;
      placeAssembly(suiteShift,0,()=>{
        // Ensuite. Vanity on the living-room side, glass shower and screened toilet opposite.
        rBox2(6.97,7.08,6.20,6.91,0,2.54,inWall,true);
        rBox2(6.97,7.08,7.87,9.12,0,2.54,inWall,true);
        rBox2(6.97,7.08,6.91,7.87,2.24,2.54,inWall);
        vanity(false);
        rBox2(7.435,8.265,6.20,6.246,1.219,2.173,espresso);
        rBox2(8.534,8.54,6.334,6.66,1.286,2.064,chromeBath);
        rBox2(7.253,8.292,6.807,7.255,.14,.153,inWhite);
        rBox2(7.888,8.462,7.392,8.032,.14,.153,bathGreen);
        rBox2(7.928,8.442,8.104,8.358,.14,.153,sofaGray);
        rBox2(8.45,8.49,6.96,7.62,1.22,1.25,steel);
        for(const w of [6.96,7.60])rBox2(8.45,8.54,w,w+.02,1.222,1.247,chromeBath);
        padded(8.414,8.461,7.08,7.50,.76,1.25,.022,inWhite);
        padded(8.375,8.434,7.14,7.44,.91,1.262,.025,bathGreen);
        for(let j=0;j<5;j++){
          const a=j*TAU/5;
          oval(8.371,7.293+.026*Math.cos(a),1.023+.026*Math.sin(a),.009,.015,.015,bronze);
        }
        rBox2(7.08,7.77,7.90,7.94,.14,1.36,inWall,true);
        rBox2(7.08,7.8,7.885,7.96,1.36,1.40,inWhite);
        toilet(false);
        disc(7.714,7.901,1.485,.055,.17,inWhite);
        disc(7.714,7.901,1.574,.052,.009,bronze);
        rBox2(7.08,8.54,8.39,9.12,.14,.21,inWhite);
        markSolid(r.grid2,7.08,8.54,8.39,9.12,.21,0);
        rBox2(7.08,7.795,8.413,8.425,.21,2.24,winGlassClear,true);
        for(const d of [7.08,7.76,8.50]) rBox2(d,d+.035,8.38,8.43,.20,2.27,chromeBath);
        for(const h of [.21,2.24]) rBox2(7.08,8.54,8.37,8.44,h,h+.04,chromeBath);
        curved([[7.16,8.41,1.25],[7.193,8.335,1.25],[7.689,8.335,1.25],[7.732,8.41,1.25]],.012,chromeBath);
        rBox2(7.08,8.54,9.08,9.12,.21,2.37,showerTile);
        for(const d of [7.08,8.51])rBox2(d,d+.03,8.419,9.08,.21,2.37,showerTile);
        sprayer(false);
        disc(7.461,8.761,.212,.053,.005,chromeBath);
        for(const d of [7.53,8.15]) cylinder(d,7.44,2.474,.079,.022,warmLit);
      });
    }
    // Indoor ceilings (item 7b, 2026-12-05): the sky light's teal ground colour lit every down-facing surface, so ceilings rendered blue-slate
    // (game 83,92,112 vs the video's neutral 141 in the garage, t093; 64 in the shaded alcove, t102). Ceilings get a warm-cancelling base +
    // neutral glow standing in for light bouncing off the floors (no extra real-time lights: iPad). Only thin slabs >= 2.2 m above their floor.
    yield;
    { const ceilLit = new THREE.MeshStandardMaterial({ color: CEIL_BASE, roughness: .95, emissive: CEIL_GLOW, emissiveIntensity: 1 }), inside = new Set([inCeil, inWhite, inWall]);
      rg.traverse(m => { if (!m.isMesh || !inside.has(m.material) || m.geometry.type !== 'BoxGeometry') return; const g = m.geometry.parameters;
        const fl = m.position.y > y2 - .05 ? y2 : 0; if (g.height <= .16 && g.width >= .3 && g.depth >= .3 && m.position.y >= fl + 2.2) m.material = ceilLit; }); }
    r.homeGroup = rg;
    r.cameraBounds = api.MVCamera?.build(THREE,rg);
    grp.add(rg);
  }

  yield;
  // 5. BOTANICAL TREES & PALMS (matched to mv_sv_tight_bldg.jpg & mv_sat_z20.png: solitary tall fan palm in front of SW gable, golden sycamore at gate, pink Crape Myrtles at SW corner of 27826!)
  addPalm(58, -135, 17.5, .02);   // THE iconic solitary tall Mexican fan palm right against the SW cedar window slot!
  for (const [px, py, H] of [
    [96, -136, 14.5], [140, -68, 14.0], [225, 18, 13.0], [252, 14, 13.5], [6, 36, 14.0], [32, 62, 13.0]
  ]) addPalm(px, py, H);
  // Pink-flowering Crape Myrtles right at the SW corner of 27826 Finisterra (clearly visible in mv_sat_z20.png!)
  addTree(37, -121, 1.15, crapePink); addTree(40, -118, 1.05, crapePink);
  // Golden-green tree right beside the Alicia Pkwy gate (mv_sv_tight_bldg.jpg left!)
  addTree(24, -134, 1.55, goldSycamore);
  for (const [tx, ty, sc] of [
    [29, -110, 1.15], [33, -96, 1.1], [76, -146, 1.25], [102, -125, 1.1], [116, -96, 1.15],
    [20, -64, 1.1], [-14, -76, 1.2], [-34, -52, 1.15], [14, 18, 1.2], [218, 8, 1.1], [250, 26, 1.15], [90, -16, 1.1]
  ]) addTree(tx, ty, sc);

  yield;
  // 6. FINISTERRA COMMUNITY POOL & SPA (Mazagon, [239.1, 16.6])
  {
    const [px, py] = [239.1, 16.6], ph = packGround(pk, px, py), [wx, , wz] = W3(px, py, 0);
    const pg = new THREE.Group(); pg.position.set(wx, ph + .08, wz); pg.rotation.y = .45;
    addBox(pg, 18, .18, 13, 0, .09, 0, concrete);
    addBox(pg, 11.5, .14, 6.2, -1.2, .15, 0, new THREE.MeshStandardMaterial({ color: 0x22b8cf, roughness: .12, metalness: .15 }));
    const spa = new THREE.Mesh(new THREE.CylinderGeometry(1.7, 1.7, .24, 16), new THREE.MeshStandardMaterial({ color: 0x38d9e8, roughness: .12 }));
    spa.position.set(6.4, .18, 2.2); pg.add(spa);
    for (let k = -3.6; k <= 1.8; k += 1.8) addBox(pg, .75, .28, 1.85, k, .32, -4.6, cream);
    addBox(pg, 18.2, 1.2, .08, 0, .6, -6.5, iron); addBox(pg, 18.2, 1.2, .08, 0, .6, 6.5, iron);
    addBox(pg, .08, 1.2, 13, -9.1, .6, 0, iron); addBox(pg, .08, 1.2, 13, 9.1, .6, 0, iron);
    grp.add(pg);
  }

  yield;
  // 7. LAKE MISSION VIEJO FLOATING BOAT DOCKS & DUFFY-STYLE LAKE BOATS
  for (const [dx, dy, yaw] of [[-33.4, -22.2, 2.55], [-2.8, 55.5, 2.65], [-88.1, -75.4, 2.35]]){
    const dh = packE(pk, dx, dy) - .15, [wx, , wz] = W3(dx, dy, 0);
    const dg = new THREE.Group(); dg.position.set(wx, dh, wz); dg.rotation.y = yaw;
    addBox(dg, 14, .22, 2.4, 5, .25, 0, oak);
    for (const fz of [-3.4, 3.4]) addBox(dg, 6.5, .18, 1.1, 8.5, .22, fz, oak);
    for (const px of [1, 5, 9, 12]) for (const pz of [-1.1, 1.1]){
      const post = new THREE.Mesh(new THREE.CylinderGeometry(.11, .12, 1.9, 6), darkWood); post.position.set(px, .45, pz); dg.add(post);
    }
    for (const [bx, bz, colHex] of [[8.2, -1.9, 0x1b4965], [8.6, 1.9, 0x8b2635]]){
      addBox(dg, 5.2, .55, 1.95, bx, .18, bz, cream);
      addBox(dg, 4.9, .24, 1.88, bx, .34, bz, std(colHex, .5));
      addBox(dg, 3.6, .08, 1.85, bx - .2, 1.68, bz, std(colHex, .75));
      for (const cx of [-1.8, 1.4]) for (const cz of [-.85, .85]) addBox(dg, .06, 1.25, .06, bx + cx, 1.05, bz + cz, steel);
    }
    grp.add(dg);
  }
  yield;
  g.add(grp);
}
