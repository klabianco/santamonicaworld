// Mission Viejo — Finisterra on the Lake (Lazy ES Module extracted from index.html)
export function build(pk, g, W3, api, createGarageDoor) {
  const steps = buildScene(pk, g, W3, api, createGarageDoor);
  if (api.liveStage) return steps;
  for (const _ of steps) {} // The first visit still uses the normal synchronous loader.
}
build.source = buildScene.toString();

function* buildScene(pk, g, W3, api, createGarageDoor) {
  const { THREE, std, canvasTex, placeTexture, packMask, packGround, packE, inPoly, lerp, mulberry, TAU, MV_HOME } = api;
  const grp = new THREE.Group();
  const stucco = std(0xf2ede3, .88), stuccoShade = std(0xe4ddd0, .9), cedar = std(0x7a5638, .78), trimBr = std(0x5c4635, .78),
        tileMat = new THREE.MeshStandardMaterial({ map: placeTexture('mv_tile'), roughness: .78, side: THREE.DoubleSide }),
        darkWood = std(0x4a3322, .72), oak = std(0xb98d5c, .68), cream = std(0xf6f2ea, .85), iron = std(0x23262a, .45, .65),
        glass = new THREE.MeshStandardMaterial({ color: 0x354d5f, roughness: .10, metalness: .38 }),
        warmLit = new THREE.MeshBasicMaterial({ color: 0xfff0cc }), steel = std(0x9ca4ac, .32, .75),
        hedgeDark = std(0x315429, .92), hedgeMid = std(0x446e34, .90), hedgeLight = std(0x5b823c, .90),
        palmTrunk = std(0x7c6751, .94), concrete = std(0xdcd6ca, .9),
        brick = std(0xa86c52, .88), asphMat = std(0x45484e, .92), whitePaint = std(0xf4f2ec, .85),
        crapePink = std(0xd87b92, .85), goldSycamore = std(0x8a8e36, .88);
  // Also supported by sessions that load the live facade before the renderer.
  const finish = (kind, ...materials) => {
    if (api.addDetail) for (const mat of materials) api.addDetail(mat, kind);
  };
  finish('render', stucco, stuccoShade, brick);
  finish('timber', cedar, darkWood, oak, palmTrunk);
  finish('limestone', concrete);
  finish('leaves', hedgeDark, hedgeMid, hedgeLight, crapePink, goldSycamore);
  finish('aggregate', asphMat);
  const addBox = (parent, sx, sy, sz, x, y, z, mat, ry = 0) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(sx, sy, sz), mat);
    m.position.set(x, y, z); if (ry) m.rotation.y = ry; m.castShadow = m.receiveShadow = true; parent.add(m); return m;
  };
  // A radial spray of folded blades. Mature fans droop at the ends,
  // while new leaves grow upright from the centre. One mesh per crown.
  function rosette(palm){
    const pos=[], tint=[], index=[], rand=mulberry(palm?112:517);
    const n=palm ? 27 : 31, slices=api.LOWMEM?4:7;
    for(let i=0;i<n;i++){
      const a=i*2.39996+.28*rand(), c=Math.cos(a), s=Math.sin(a), f=i/n;
      const length=(.65+.46*f)*(.86+rand()*.27);
      const rise=(1.55-1.25*f)+rand()*.3;
      const sag=(.52+1.43*f)*(.7+.4*rand());
      const width=(palm?.31:.108)*(.8+.42*rand());
      const light=(.68+rand()*.52)*(1.16-.4*f);
      for(let j=0;j<=slices;j++){
        const v=j/slices, reach=v*length*(.18+.85*Math.sin(f*1.7));
        const w=width*(.024+Math.pow(Math.sin(v*Math.PI),.78)*(palm?v*1.84:1));
        const k=pos.length/3;
        for(let l=-1;l<=1;l++){
          const h=length*v*(rise-sag*v*.76)+(l===0?w*.31:0);
          pos.push(reach*c-w*l*s,h,reach*s+w*l*c);
          const bright=light*(.43+.57*v)*(l===0?1.39:1.);
          tint.push(bright*(.057+.06*v),bright*(.18+.087*v),bright*.047);
        }
        if(j<slices)for(const b of [k,k+1]) index.push(b,b+1,b+3,b+1,b+4,b+3);
      }
    }
    const geo=new THREE.BufferGeometry();
    geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
    geo.setAttribute('color',new THREE.Float32BufferAttribute(tint,3));
    geo.setIndex(index);
    geo.computeVertexNormals();
    return geo;
  }
  const fronds=rosette(true), blades=rosette(false);
  const bladeMat=new THREE.MeshStandardMaterial({vertexColors:true,side:THREE.DoubleSide,roughness:.75});
  const addPalm = (px, py, H = 13.5, lean = .04) => {
    if (packMask(pk, px, py) === 1) return;
    const h0 = packGround(pk, px, py), [wx, , wz] = W3(px, py, 0);
    const pg = new THREE.Group(); pg.position.set(wx, h0, wz);
    const tr = new THREE.Mesh(new THREE.CylinderGeometry(.16, .27, H, 7), palmTrunk);
    tr.position.y = H/2; tr.rotation.z = lean; tr.castShadow = true; pg.add(tr);
    const crown=new THREE.Mesh(fronds,bladeMat);
    crown.position.set(-Math.sin(lean)*H*.5,H*(1+Math.cos(lean))*.5-.06,0);
    crown.rotation.y=px*.8;
    crown.scale.setScalar(2.16+.22*Math.cos(py));
    crown.castShadow=crown.receiveShadow=true;
    pg.add(crown); grp.add(pg);
  };
  // Reuse the same trunk coordinates and crown silhouette in the district.
  const crown=api.canopy?.(1,193);
  const broadleaf=(size,finish)=>{
    if(!crown || finish!==hedgeMid) return new THREE.Mesh(new THREE.IcosahedronGeometry(size,1),finish);
    const mesh=crown.clone();
    mesh.scale.setScalar(size);
    mesh.receiveShadow=true;
    return mesh;
  };
  const addTree = (px, py, sc = 1, foliageMat = hedgeMid) => {
    if (packMask(pk, px, py) === 1) return;
    const h0 = packGround(pk, px, py), [wx, , wz] = W3(px, py, 0);
    const tg = new THREE.Group(); tg.position.set(wx, h0, wz);
    const tr = new THREE.Mesh(new THREE.CylinderGeometry(.16*sc, .25*sc, 2.6*sc, 6), palmTrunk); tr.position.y = 1.3*sc; tg.add(tr);
    for (const [ox, oy, oz, rr] of [[0, 3.8, 0, 1.9], [-.9, 3.3, .7, 1.35], [.9, 3.4, -.6, 1.4], [.4, 4.3, .5, 1.25]]){
      const cr = broadleaf(rr*sc,foliageMat); cr.position.set(ox*sc, oy*sc, oz*sc); cr.scale.multiply(new THREE.Vector3(1.12,.85,1.12)); cr.castShadow = true; tg.add(cr);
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

    yield;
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
    const gGableM = stucco.clone(); delete gGableM.userData.detail; finish('render', gGableM); gGableM.side = THREE.DoubleSide;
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
      yield;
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
    const doorWidth=.9144;
    const balconySeats=[];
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
    const stuccoSand = std(0xf5efde, .88), stuccoSandCap = std(0xd2c8b6, .90),
          taupeWood = std(0x635547, .80), bronzeFrame = std(0x2c2622, .42, .55),
          deckRust = std(0xb4795a, .85), lavBloom = std(0x8b6bb1, .88), holRed = std(0xc82333, .65),
          stonePier = std(0xc7bda9, .92), fireRed = std(0xc42828, .82),
          winGlassExt = new THREE.MeshStandardMaterial({ color: 0x637688, roughness: .13, metalness: .46 }),
          winGlassClear = new THREE.MeshStandardMaterial({ color: 0x889fab, roughness: .12, metalness: .20, transparent: true, opacity: .30 });
    finish('render', stuccoSand, stuccoSandCap);
    finish('timber', taupeWood, deckRust);
    finish('limestone', stonePier);
    // The raised panels catch light on their upper bevels and cast a narrow
    // shadow beneath. Paint this once for the row, including the two tall
    // columns of panels on each front door (0:43, 0:59).
    const doorTrim = std(0x403738,.66);
    function panel(x,a,b,w,h,e){
      x.fillStyle='#37343b'; x.fillRect(a,b,w,h);
      x.fillStyle='#867c7e'; x.fillRect(a+1,b+1,w-2,h-2);
      x.fillStyle='#514b51';
      x.beginPath(); x.moveTo(a+w,b); x.lineTo(a+w,b+h); x.lineTo(a,b+h);
      x.lineTo(a+e,b+h-e); x.lineTo(a+w-e,b+h-e); x.closePath(); x.fill();
      const enamel=x.createLinearGradient(a,b,a,b+h);
      enamel.addColorStop(0,'#5c575f');enamel.addColorStop(.3,'#6d666b');enamel.addColorStop(1,'#68646b');
      x.fillStyle=enamel; x.fillRect(a+e,b+e,w-2*e,h-2*e);
    }
    const garageTex = canvasTex(512, 256, (x, w, h) => {
      x.fillStyle = '#4c3e3a'; x.fillRect(0, 0, w, h);
      const cols = 4, rows = 4, pw = w/cols, ph = h/rows;
      for (let r2 = 0; r2 < rows; r2++){
        x.strokeStyle = '#332825'; x.lineWidth = 2; x.beginPath(); x.moveTo(0, r2*ph); x.lineTo(w, r2*ph); x.stroke();
        for (let c2 = 0; c2 < cols; c2++){
          const px = c2*pw + 7, py = r2*ph + 11, rw = pw - 14, rh = ph - 22;
          if (r2 === 0){
            x.fillStyle = '#2a211f'; x.fillRect(px, py, rw, rh);
            const glass=x.createLinearGradient(0,py,0,py+rh);
            glass.addColorStop(0,'#0e151d'); glass.addColorStop(.55,'#1d2935'); glass.addColorStop(1,'#475b6a');
            x.fillStyle=glass; x.fillRect(px+4,py+4,rw-8,rh-8);
            // Dark glass catches a subtle cool sky band and tree crowns across the street (t043/t018).
            const R=mulberry(15+c2);
            x.save();x.beginPath();x.rect(px+4,py+4,rw-8,rh-8);x.clip();
            x.fillStyle='rgba(176,194,210,0.42)';
            x.beginPath();x.moveTo(px+rw*.15,py+rh-4);x.lineTo(px+rw,py+rh*.38);
            x.lineTo(px+rw,py+rh);x.lineTo(px,py+rh);x.fill();
            x.fillStyle='#141c22';
            for(let k=0;k<95;k++){
              const f=R(), v=Math.sin((f+c2)*1.37);
              x.beginPath();x.ellipse(px+rw*f,py+5+v*11+R()*9,1+R()*5.5,2+R()*3.8,R(),0,TAU);x.fill();
            }
            x.fillStyle='#1f262e'; x.fillRect(px,py+rh-6,rw,7);
            x.restore();
            x.fillStyle='#6b5b55'; x.fillRect(px,py+rh,rw,2);
          } else {
            // Warm dark chocolate raised garage panel (t043/t018)
            x.fillStyle='#2e2421'; x.fillRect(px,py,rw,rh);
            x.fillStyle='#685852'; x.fillRect(px+1,py+1,rw-2,rh-2);
            x.fillStyle='#3b302c';
            x.beginPath(); x.moveTo(px+rw,py); x.lineTo(px+rw,py+rh); x.lineTo(px,py+rh);
            x.lineTo(px+5,py+rh-5); x.lineTo(px+rw-5,py+rh-5); x.closePath(); x.fill();
            const enamel=x.createLinearGradient(px,py,px,py+rh);
            enamel.addColorStop(0,'#463834'); enamel.addColorStop(.32,'#564641'); enamel.addColorStop(1,'#4d3f3b');
            x.fillStyle=enamel; x.fillRect(px+5,py+5,rw-10,rh-10);
          }
        }
      }
      const falloff=x.createLinearGradient(0,0,0,h);
      falloff.addColorStop(0,'#1f140a66');falloff.addColorStop(.26,'#1f140a00');
      falloff.addColorStop(.84,'#0d101c00');falloff.addColorStop(1,'#090d1655');
      x.fillStyle=falloff; x.fillRect(0,0,w,h);
    }, false);
    const garageMat = new THREE.MeshStandardMaterial({ map: garageTex, roughness: .50, side: THREE.DoubleSide });
    // Dark walnut 8-panel square-grid front door (sheet_02.jpg!)
    const doorTex = canvasTex(256, 512, (x, w, h) => {
      x.fillStyle = '#504345'; x.fillRect(0, 0, w, h);
      x.strokeStyle = '#3b3234'; x.lineWidth = 4; x.strokeRect(2, 2, w - 4, h - 4);
      for (let r2 = 0; r2 < 4; r2++) for (let c2 = 0; c2 < 2; c2++){
        panel(x,37+c2*101,35+r2*111,81,85,6);
      }
    }, false);
    const doorMat = new THREE.MeshStandardMaterial({ map: doorTex, color:0xd3c5bf, roughness: .53 });
    const drop = Math.max(.14, y0 - r.door0);

    const soilMat = new THREE.MeshStandardMaterial({roughness:.96,map:canvasTex(256,128,(ctx,w,h)=>{
      const next=mulberry(365), mulch=['#2f2520','#71523e','#4f3b2e','#89705a','#463226'];
      ctx.fillStyle='#544033'; ctx.fillRect(0,0,w,h);
      for(let i=0;i<2100;i++){
        ctx.fillStyle=mulch[Math.floor(next()*mulch.length)];
        ctx.beginPath(); ctx.ellipse(w*next(),h*next(),next()*5+.85,.4+next()*1.2,next()*TAU,0,TAU);ctx.fill();
      }
    },true)}), stuccoWall = stuccoSand.clone(); stuccoWall.side = THREE.DoubleSide;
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
      // Weathered Southern California asphalt texture (sun-bleached gray, tire-track wear, aggregate speckle & subtle tar crack seals; t008/t018/t024/t043)
      const roadTex = canvasTex(512, 512, (ctx, w, h) => {
        const rn = mulberry(71829);
        ctx.fillStyle = '#5c6066'; ctx.fillRect(0, 0, w, h);
        // Subtle longitudinal tire-track wear bands across the 7 m lane width
        const grad = ctx.createLinearGradient(0, 0, w, 0);
        grad.addColorStop(0.00, 'rgba(130,130,126,0.16)');
        grad.addColorStop(0.16, 'rgba(34,36,40,0.12)');
        grad.addColorStop(0.32, 'rgba(42,44,48,0.18)');
        grad.addColorStop(0.50, 'rgba(128,130,134,0.10)');
        grad.addColorStop(0.68, 'rgba(40,42,46,0.18)');
        grad.addColorStop(0.84, 'rgba(36,38,42,0.11)');
        grad.addColorStop(1.00, 'rgba(130,130,126,0.16)');
        ctx.fillStyle = grad; ctx.fillRect(0, 0, w, h);
        // Mineral aggregate grain
        for (let i = 0; i < 16000; i++) {
          const v = 56 + Math.floor(rn() * 64);
          ctx.fillStyle = `rgba(${v},${v + 1},${v + 3},0.34)`;
          ctx.fillRect(rn() * w, rn() * h, 1 + rn() * 2.2, 1 + rn() * 2.2);
        }
        // Subtle weathered patches + hairline dark tar crack seals
        for (let k = 0; k < 5; k++) {
          ctx.fillStyle = k % 2 ? 'rgba(46,49,54,0.10)' : 'rgba(116,118,122,0.08)';
          ctx.fillRect(rn() * w * .7, rn() * h * .7, 50 + rn() * 90, 60 + rn() * 140);
        }
        ctx.strokeStyle = 'rgba(28,30,34,0.34)'; ctx.lineWidth = 1.6;
        for (let k = 0; k < 7; k++) {
          ctx.beginPath(); let cx = rn() * w, cy = rn() * h; ctx.moveTo(cx, cy);
          for (let j = 0; j < 6; j++) { cx += (rn() - .5) * 44; cy += 18 + rn() * 44; ctx.lineTo(cx, cy); }
          ctx.stroke();
        }
      }, true);
      const stAsph = new THREE.MeshStandardMaterial({ map: roadTex, roughness: .91, metalness: .02, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -4 });
      // Warm weathered concrete gutter texture with crisp expansion-joint grooves every 3 m
      const gutterTex = canvasTex(128, 256, (ctx, w, h) => {
        const rn = mulberry(44219);
        ctx.fillStyle = '#d0c9bd'; ctx.fillRect(0, 0, w, h);
        for (let i = 0; i < 1800; i++) {
          const v = 175 + Math.floor(rn() * 48);
          ctx.fillStyle = `rgba(${v},${v - 4},${v - 10},0.28)`;
          ctx.fillRect(rn() * w, rn() * h, 2, 2);
        }
        // Darkened asphalt-side drip seam + crisp control joint
        ctx.fillStyle = 'rgba(72,68,62,0.22)'; ctx.fillRect(0, 0, 12, h);
        ctx.fillStyle = 'rgba(62,58,52,0.45)'; ctx.fillRect(0, h - 3, w, 3);
      }, true);
      const gutterMat = new THREE.MeshStandardMaterial({ map: gutterTex, roughness: .88, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -4 });
      const buildRibbon = (d0, d1, sA, sB, dSeg, wSeg, mat, liftFn, uvScale = [1, 1]) => {
        const s0 = Math.max(sA, sB), s1 = Math.min(sA, sB); // Ws(s)=sNE-s increases as s decreases -> +Y upward normals!
        const pos = new Float32Array((dSeg + 1)*(wSeg + 1)*3);
        const uvs = new Float32Array((dSeg + 1)*(wSeg + 1)*2);
        const idx = [];
        for (let j = 0; j <= wSeg; j++) {
          const sVal = lerp(s0, s1, j/wSeg), ww = Ws(sVal);
          for (let i = 0; i <= dSeg; i++) {
            const u = i/dSeg, dd = lerp(d0, d1, u), k = j*(dSeg + 1) + i;
            pos[k*3] = dd; pos[k*3 + 1] = relY(dd, ww) + liftFn(u, sVal); pos[k*3 + 2] = ww;
            uvs[k*2] = u * uvScale[0]; uvs[k*2 + 1] = (s0 - sVal) / uvScale[1];
          }
        }
        for (let j = 0; j < wSeg; j++) for (let i = 0; i < dSeg; i++) {
          const a = j*(dSeg + 1) + i, b = a + 1, c = a + (dSeg + 1), d2 = c + 1;
          idx.push(a, c, b, b, c, d2);
        }
        const geo = new THREE.BufferGeometry();
        geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
        geo.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
        geo.setIndex(idx); geo.computeVertexNormals();
        const mesh = new THREE.Mesh(geo, mat); mesh.receiveShadow = true; rg.add(mesh); return mesh;
      };
      // 7.0 m Finisterra St asphalt with subtle 2.5 cm drainage crown across s -14..64
      buildRibbon(Ld(-7.5), Ld(-.92), -14, 64, 10, 64, stAsph, u => .04 + .026 * Math.sin(u * Math.PI), [1, 8]);
      // Continuous flush rolled concrete gutter pan along the house/apron edge (d -0.92..-0.48; t018/t043)
      buildRibbon(Ld(-.92), Ld(-.48), -14, 64, 2, 64, gutterMat, u => .044 + .008 * u, [1, 3.0]);
      // Continuous concrete gutter pan + smooth vertical 15 cm curb along the carport/hedge side (t008/t024/t030)
      buildRibbon(Ld(-8.02), Ld(-7.50), -14, 64, 2, 64, gutterMat, u => .048 - .008 * u, [1, 3.0]);
      const curbLip = (sa, sb) => {
        // Smooth terrain-following vertical curb face + top cap (zero choppy 4 m step boxes!)
        const segs = Math.max(4, Math.ceil((sb - sa) / 1.5));
        buildRibbon(Ld(-8.20), Ld(-8.02), sa, sb, 1, segs, gutterMat, () => .19, [1, 3.0]);
        const fPos = [], fIdx = [];
        for (let j = 0; j <= segs; j++) {
          const sVal = lerp(sa, sb, j/segs), ww = Ws(sVal), dd = Ld(-8.02), y = relY(dd, ww);
          fPos.push(dd, y + .04, ww, dd, y + .19, ww);
          if (j < segs) { const b = j*2; fIdx.push(b, b + 1, b + 2, b + 2, b + 1, b + 3); }
        }
        const fg = new THREE.BufferGeometry(); fg.setAttribute('position', new THREE.Float32BufferAttribute(fPos, 3)); fg.setIndex(fIdx); fg.computeVertexNormals();
        const curbFaceMat = concrete.clone(); curbFaceMat.side = THREE.DoubleSide;
        const fm = new THREE.Mesh(fg, curbFaceMat); fm.receiveShadow = fm.castShadow = true; rg.add(fm);
      };
      curbLip(-14, 10.65); curbLip(13.15, 64);
      // SW corner RED FIRE-LANE CURB ("NO PARKING  FIRE LANE", right of crosswalk in t008.jpg!)
      {
        const redCurbTex = canvasTex(512, 64, (ctx, w, h) => {
          ctx.fillStyle = '#a82d26'; ctx.fillRect(0, 0, w, h);
          ctx.fillStyle = 'rgba(244,240,232,0.88)';
          ctx.font = 'bold 28px Arial'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
          ctx.fillText('NO PARKING        FIRE LANE', w/2, h/2);
        }, false);
        const redCurbMat = new THREE.MeshStandardMaterial({ map: redCurbTex, roughness: .84, side: THREE.DoubleSide });
        const redTopMat = std(0xaa2f28, .85);
        const segs = 10, sa = -10.5, sb = -4.2;
        buildRibbon(Ld(-.48), Ld(-.28), sa, sb, 1, segs, redTopMat, () => .18, [1, 3]);
        const rPos = [], rUv = [], rIdx = [];
        for (let j = 0; j <= segs; j++) {
          const u = j/segs, sVal = lerp(sa, sb, u), ww = Ws(sVal), dd = Ld(-.48), y = relY(dd, ww);
          rPos.push(dd, y + .04, ww, dd, y + .18, ww);
          rUv.push(u, 0, u, 1);
          if (j < segs) { const b = j*2; rIdx.push(b, b + 2, b + 1, b + 2, b + 3, b + 1); }
        }
        const rGeo = new THREE.BufferGeometry();
        rGeo.setAttribute('position', new THREE.Float32BufferAttribute(rPos, 3));
        rGeo.setAttribute('uv', new THREE.Float32BufferAttribute(rUv, 2));
        rGeo.setIndex(rIdx); rGeo.computeVertexNormals();
        rg.add(new THREE.Mesh(rGeo, redCurbMat));
      }
      // SW Pedestrian Ladder Crosswalk (7 weathered white stripes + right edge line tying to red curb; t002/t008!)
      {
        const cwMat = new THREE.MeshStandardMaterial({ color: 0xe6e4dc, roughness: .92, transparent: true, opacity: .76, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -6 });
        const sMid = -7.2, barL = 2.05;
        for (let k = 0; k < 7; k++) {
          const dBar = lerp(-7.15, -1.25, k / 6);
          const bx = Ld(dBar), bz = Ws(sMid), by = relY(bx, bz) + .068;
          const slW = Math.atan2(relY(bx, bz + .5) - relY(bx, bz - .5), 1);
          const bar = new THREE.Mesh(new THREE.PlaneGeometry(.30, barL), cwMat);
          bar.rotation.set(-Math.PI/2 + slW, 0, 0); bar.position.set(bx, by, bz);
          bar.receiveShadow = true; bar.layers.set(2); rg.add(bar);
        }
        // Subtle transverse white stop/border lines framing the SW edge (visible right of crosswalk in t002!)
        for (const sEdge of [sMid - barL/2 - .08, sMid + barL/2 + .08]) {
          const bx = Ld(-4.2), bz = Ws(sEdge), by = relY(bx, bz) + .066;
          const line = new THREE.Mesh(new THREE.PlaneGeometry(6.2, .12), cwMat);
          line.rotation.x = -Math.PI/2; line.position.set(bx, by, bz);
          line.layers.set(2); rg.add(line);
        }
      }
      // SW Corner Ground-Truth Details (t002.jpg & t008.jpg!):
      // 1) Manicured green lawn strip curving behind the red fire-lane curb
      // 2) Green ribbed fiberglass telecom pedestal on the lawn (t002 right foreground!)
      // 3) Brown vertical-board cedar privacy fence behind the lawn (t002 right!)
      // 4) Silver metal utility cabinet + golden-green shrub bed behind black Ram (t002 left!)
      {
        const lawnTex = canvasTex(256, 256, (ctx, w, h) => {
          const rn = mulberry(88211);
          ctx.fillStyle = '#4f7a38'; ctx.fillRect(0, 0, w, h);
          for (let i = 0; i < 6500; i++) {
            const g = 88 + Math.floor(rn() * 68);
            ctx.fillStyle = `rgb(${Math.floor(g * .64)},${g},${Math.floor(g * .42)})`;
            ctx.fillRect(rn() * w, rn() * h, 1.5, 3.2);
          }
        }, true);
        const lawnMat = new THREE.MeshStandardMaterial({ map: lawnTex, roughness: .94 });
        buildRibbon(Ld(-.28), Ld(3.8), -12.5, -4.1, 4, 10, lawnMat, () => .175, [2, 3]);
        // Green fiberglass telecom utility pedestal (t002 right!)
        const pedX = Ld(1.55), pedZ = Ws(-8.2), pedY = relY(pedX, pedZ) + .17;
        const pedMat = std(0x3a6442, .62, .08);
        const ped = new THREE.Mesh(new THREE.BoxGeometry(.44, .92, .48), pedMat);
        ped.position.set(pedX, pedY + .46, pedZ); ped.castShadow = ped.receiveShadow = true; rg.add(ped);
        const pedCap = new THREE.Mesh(new THREE.BoxGeometry(.48, .08, .52), pedMat);
        pedCap.position.set(pedX, pedY + .94, pedZ); rg.add(pedCap);
        for (let r2 = 0; r2 < 4; r2++) {
          const rib = new THREE.Mesh(new THREE.BoxGeometry(.46, .04, .02), std(0x28472e, .7));
          rib.position.set(pedX, pedY + .25 + r2 * .17, pedZ - .245); rg.add(rib);
        }
        // Brown vertical-board cedar privacy fence running behind the SW lawn (t002 right!)
        const fenceTex = canvasTex(256, 256, (ctx, w, h) => {
          ctx.fillStyle = '#6c503c'; ctx.fillRect(0, 0, w, h);
          for (let x = 0; x < w; x += 22) {
            ctx.fillStyle = x % 44 === 0 ? '#745640' : '#634835';
            ctx.fillRect(x + 1, 0, 20, h);
            ctx.fillStyle = '#3e2c20'; ctx.fillRect(x, 0, 2, h);
          }
          ctx.fillStyle = '#533b2b'; ctx.fillRect(0, 0, w, 14);
        }, true);
        const fenceMat = new THREE.MeshStandardMaterial({ map: fenceTex, roughness: .88 });
        const fy = relY(Ld(3.6), Ws(-8.5)) + .16;
        const swFence = new THREE.Mesh(new THREE.BoxGeometry(.12, 1.85, 7.6), fenceMat);
        swFence.position.set(Ld(3.6), fy + .92, Ws(-8.4)); swFence.castShadow = swFence.receiveShadow = true; rg.add(swFence);
        // Silver metal utility box & golden-green shrub cluster at SW left curb (t002 bottom-left!)
        const ubX = Ld(-9.2), ubZ = Ws(-2.2), ubY = relY(ubX, ubZ) + .16;
        const utilBox = new THREE.Mesh(new THREE.BoxGeometry(.55, 1.02, .42), std(0x9ca2a6, .48, .58));
        utilBox.position.set(ubX, ubY + .51, ubZ); utilBox.castShadow = true; rg.add(utilBox);
        const utilVent = new THREE.Mesh(new THREE.BoxGeometry(.57, .12, .22), std(0x4c5258, .7));
        utilVent.position.set(ubX, ubY + .72, ubZ); rg.add(utilVent);
        const goldShrubMat = std(0x7c9638, .92);
        for (const [os, od, rr] of [[-3.1, -9.1, .62], [-2.1, -8.8, .55], [-1.3, -9.0, .58]]) {
          const sy = relY(Ld(od), Ws(os)) + .18;
          const sh = new THREE.Mesh(new THREE.SphereGeometry(rr, 10, 8), goldShrubMat);
          sh.scale.set(1.0, .68, 1.15); sh.position.set(Ld(od), sy + rr * .45, Ws(os)); sh.castShadow = true; rg.add(sh);
        }
        // Lush ornamental fountain grass right at SW corner beside first garage (t018 bottom-right!)
        const fgX = Ld(-.15), fgZ = Ws(-3.4), fgY = relY(fgX, fgZ) + .12;
        const fg = new THREE.Mesh(blades, bladeMat);
        fg.position.set(fgX, fgY, fgZ); fg.scale.set(.85, .72, .85); fg.castShadow = true; rg.add(fg);
      }
      // Cast-iron utility manhole cover flush in the asphalt (t018.jpg!)
      {
        const mhTex = canvasTex(128, 128, (ctx, w, h) => {
          ctx.fillStyle = '#3f4349'; ctx.fillRect(0, 0, w, h);
          ctx.strokeStyle = '#292c31'; ctx.lineWidth = 5;
          ctx.beginPath(); ctx.arc(64, 64, 58, 0, TAU); ctx.stroke();
          ctx.beginPath(); ctx.arc(64, 64, 42, 0, TAU); ctx.stroke();
          for (let i = 0; i < 8; i++) {
            const a = i * TAU / 8;
            ctx.beginPath(); ctx.moveTo(64 + Math.cos(a)*16, 64 + Math.sin(a)*16); ctx.lineTo(64 + Math.cos(a)*56, 64 + Math.sin(a)*56); ctx.stroke();
          }
        }, false);
        const mx = Ld(-4.8), mz = Ws(15.5), my = relY(mx, mz) + .068;
        const slopeW = Math.atan2(relY(mx, mz + .5) - relY(mx, mz - .5), 1);
        const mh = new THREE.Mesh(new THREE.CircleGeometry(.37, 20), new THREE.MeshStandardMaterial({ map: mhTex, roughness: .65, metalness: .55, polygonOffset: true, polygonOffsetFactor: -5, polygonOffsetUnits: -8 }));
        mh.rotation.set(-Math.PI/2 + slopeW, 0, 0); mh.position.set(mx, my, mz); mh.receiveShadow = true; rg.add(mh);
      }
      // === Across the street, measured 2026-12-05 (USGS lidar 2018 in the facade frame; video 0:18-0:30). Heights are above the street.
      // Hedges: dense leafy Indian Hawthorn & Pittosporum (t024/t030) with tiny pink/white blossoms, stepped low (0.85m) in front of
      // split-face CMU carport piers and tall (1.85m) flanking the stalls!
      const hRand = mulberry(9627826);
      const st0 = s => relY(Ld(-7.6), Ws(s));
      // Crisp mottled pale-gray/brown bark texture for mature Finisterra street trees (t002/t024!)
      const barkTex = canvasTex(128, 256, (ctx, w, h) => {
        const rn = mulberry(5193);
        ctx.fillStyle = '#8b847a'; ctx.fillRect(0, 0, w, h);
        for (let i = 0; i < 650; i++) {
          const tone = 92 + Math.floor(rn() * 76);
          ctx.fillStyle = `rgba(${tone},${tone - 5},${tone - 11},0.48)`;
          ctx.fillRect(rn() * w, rn() * h, 2 + rn() * 6, 12 + rn() * 34);
        }
        for (let i = 0; i < 160; i++) {
          ctx.fillStyle = 'rgba(42,36,32,0.38)';
          ctx.fillRect(rn() * w, rn() * h, 1.5, 16 + rn() * 40);
        }
      }, true);
      const barkMat = new THREE.MeshStandardMaterial({ map: barkTex, roughness: .94 });
      // Crisp leafy Pittosporum / Indian Hawthorn foliage texture with subtle delicate blossom flecks (t024/t030!)
      const streetLeafMat = new THREE.MeshStandardMaterial({ roughness: .92, map: canvasTex(256, 256, (ctx, w, h) => {
        const rn = mulberry(7402), cols = ['#1e3824', '#2b4d31', '#386034', '#466e3a', '#557d42', '#31542d', '#688a4b'];
        ctx.fillStyle = '#203925'; ctx.fillRect(0, 0, w, h);
        for (let i = 0; i < 3200; i++) {
          ctx.fillStyle = cols[Math.floor(rn() * cols.length)];
          const x = rn() * w, y = rn() * h, a = rn() * Math.PI;
          ctx.beginPath(); ctx.ellipse(x, y, 2.2 + rn() * 4.5, 1.4 + rn() * 2.2, a, 0, TAU); ctx.fill();
          if (i % 14 === 0) {
            ctx.fillStyle = 'rgba(205,228,162,0.38)';
            ctx.beginPath(); ctx.ellipse(x, y - 1, 2.1, 1.1, a, 0, TAU); ctx.fill();
          }
        }
        // Subtle tiny pinkish-white Indian Hawthorn blooms (t030 foreground!)
        for (let i = 0; i < 85; i++) {
          ctx.fillStyle = i % 3 ? 'rgba(244,218,224,0.82)' : 'rgba(255,248,242,0.85)';
          ctx.beginPath(); ctx.arc(rn() * w, rn() * h, 1.8 + rn() * 1.6, 0, TAU); ctx.fill();
        }
      }, true) });
      // Rounded organic shrub geometry (zero flat sharp icosahedron facets!)
      const shrubGeo = new THREE.SphereGeometry(1, 16, 12);
      {
        const p = shrubGeo.attributes.position, uv = shrubGeo.attributes.uv;
        for (let i = 0; i < p.count; i++) {
          const vx = p.getX(i), vy = p.getY(i), vz = p.getZ(i);
          const r = v => Math.sign(v) * Math.pow(Math.abs(v), .62);
          const n = 1 + .07 * Math.sin(vx * 9 + vy * 7) * Math.cos(vz * 8);
          p.setXYZ(i, r(vx) * n, r(vy) * n, r(vz) * n);
          uv.setXY(i, (vx + vz) * 1.4, vy * 1.6);
        }
        shrubGeo.computeVertexNormals();
      }
      // Split-face concrete masonry block (CMU) texture matching t024.jpg & t030.jpg!
      const cmuTex = canvasTex(256, 256, (ctx, w, h) => {
        const rn = mulberry(61204);
        ctx.fillStyle = '#c2b9a8'; ctx.fillRect(0, 0, w, h);
        const rows = 8, rh = h / rows, bw = w / 2;
        for (let r2 = 0; r2 < rows; r2++) {
          const y0 = r2 * rh, offX = (r2 % 2) * (bw / 2);
          for (let c2 = -1; c2 <= 2; c2++) {
            const x0 = c2 * bw + offX;
            const shade = 178 + Math.floor(rn() * 24);
            ctx.fillStyle = `rgb(${shade},${shade - 7},${shade - 18})`;
            ctx.fillRect(x0 + 2, y0 + 2, bw - 4, rh - 4);
            // Split-face rough aggregate dimples
            for (let k = 0; k < 48; k++) {
              const v = shade - 22 + Math.floor(rn() * 38);
              ctx.fillStyle = `rgba(${v},${v - 6},${v - 14},0.55)`;
              ctx.fillRect(x0 + 3 + rn() * (bw - 7), y0 + 3 + rn() * (rh - 7), 3 + rn() * 6, 2 + rn() * 4);
            }
          }
          // Recessed dark mortar joint lines
          ctx.fillStyle = '#7b7468'; ctx.fillRect(0, y0, w, 2.5);
          for (let c2 = -1; c2 <= 2; c2++) ctx.fillRect(c2 * bw + offX, y0, 2.5, rh);
        }
      }, true);
      const cmuMat = new THREE.MeshStandardMaterial({ map: cmuTex, roughness: .94 });
      // Known split-face pier positions along s so the foreground hedge steps low right in front of each pier (t024/t030!)
      const pierS = [10.8, 21.0, 31.2, 41.8, 49.75, 57.7];
      const nearPier = s => pierS.some(ps => Math.abs(s - ps) < 1.35);
      const hedgeRun = (sa, sb) => {
        for (let s0 = sa; s0 < sb - .01; s0 += 1.6) {
          const s1 = Math.min(sb, s0 + 1.6), sm = (s0 + s1) / 2, y = st0(sm) + .16;
          rBox(Ld(-9.75), Ld(-8.2), Ws(s1), Ws(s0), y - .1, y, soilMat);
          const low = nearPier(sm);
          const hh = low ? (.74 + hRand() * .16) : (1.72 + hRand() * .18);
          const bushW = (s1 - s0) * .62 + .18;
          // Main rounded leafy body
          const m = new THREE.Mesh(shrubGeo, streetLeafMat);
          m.scale.set(low ? .55 : .66, hh * .54, bushW);
          m.position.set(Ld(low ? -8.72 : -8.92), y + hh * .48, Ws(sm));
          m.castShadow = m.receiveShadow = true; rg.add(m);
          // Secondary low foreground Indian Hawthorn mound hugging the concrete curb (t030!)
          if (low || hRand() > .35) {
            const sub = new THREE.Mesh(shrubGeo, streetLeafMat);
            const sh2 = .48 + hRand() * .24;
            sub.scale.set(.44, sh2 * .55, bushW * .88);
            sub.position.set(Ld(-8.48), y + sh2 * .45, Ws(sm + (hRand() - .5) * .3));
            sub.castShadow = sub.receiveShadow = true; rg.add(sub);
          }
        }
      };
      hedgeRun(13.2, 32.5); hedgeRun(5.2, 10.6); hedgeRun(41.2, 58.6);
      rBox(Ld(-13.4), Ld(-8.02), Ws(13.15), Ws(10.65), st0(11.9) - .1, st0(11.9) + .04, concrete);   // guest parking apron (t024)
      rBox(Ld(-13.4), Ld(-8.02), Ws(4.4), Ws(1.2), st0(2.8) - .1, st0(2.8) + .04, concrete);         // SW guest parking pad (t008)
      // Mature multi-trunk street trees with mottled bark & realistic V-forking limbs (t002/t008/t024!)
      const streetTree = (s, d, H, R, foliageM = hedgeMid) => {
        const y = relY(Ld(d), Ws(s)), tg = new THREE.Group(); tg.position.set(Ld(d), y, Ws(s));
        // Keep canopy starting near carport-roof height (~3.5-4.8 m) so lower leafy boughs frame the street & Tacoma (t024!)
        const cH = Math.min(H * .64, 2 * R + 3.0), tH = Math.max(2.3, H - cH);
        // Base root flare / main trunk splitting into 3 natural branches
        const baseL = Math.min(1.55, tH * .44);
        const rootTr = new THREE.Mesh(new THREE.CylinderGeometry(.16 + H * .007, .23 + H * .011, baseL + .3, 8), barkMat);
        rootTr.position.y = baseL / 2; rootTr.castShadow = true; tg.add(rootTr);
        for (const [lean, yaw, k] of [[.13, .3, .78], [.22, 2.3, .68], [.20, 4.4, .64]]) {
          const L = (tH - baseL * .65 + .95) / Math.cos(lean);
          const tr = new THREE.Mesh(new THREE.CylinderGeometry((.05 + H * .004) * k, (.12 + H * .006) * k, L, 7), barkMat);
          tr.position.set(Math.sin(lean) * L / 2 * Math.cos(yaw), baseL * .65 + L * Math.cos(lean) / 2, Math.sin(lean) * L / 2 * Math.sin(yaw));
          tr.rotation.set(Math.sin(yaw) * lean, 0, -Math.cos(yaw) * lean);
          tr.castShadow = true; tg.add(tr);
        }
        for (const [ox, oy, oz, rr] of [[0, .54, 0, 1.0], [-.52, .26, .38, .76], [.52, .30, -.34, .78], [.16, .74, .30, .64], [-.26, .58, -.40, .62], [.38, .12, .42, .56]]) {
          const cr = broadleaf(R * rr, foliageM);
          cr.scale.y *= cH / (2 * R) * .88;
          cr.position.set(ox * R, tH + oy * cH, oz * R);
          cr.castShadow = true; tg.add(cr);
        }
        rg.add(tg);
      };
      for (const [s, d, H, R] of [
        [0.5, -9.2, 6.4, 3.6], [5.5, -8.9, 5.8, 3.4], [13.5, -9.1, 14.2, 3.6],
        [39.5, -11.5, 11.0, 4.0], [47.5, -12.5, 12.2, 4.0], [54.5, -12.5, 12.2, 4.1],
        [8.5, -19.5, 6.8, 3.8], [61.5, -14.5, 11.5, 4.0],
        [-5.6, .8, 12.6, 3.6], [-10.8, 1.6, 13.4, 3.8] // Tall mature trees rising cleanly from the SW lawn (t002/t008 right!)
      ]) streetTree(s, d, H, R);
      // Carports across the street (lidar: top 3.08, eave d -9.75, back d -16.5; t024/t030!)
      // Pale weathered-taupe painted timber posts & exposed dark-wood open rafter tails (no blocking vertical front fascia!)
      const carportPostMat = std(0xb5aa98, .86), carportBeamMat = std(0x6e6050, .82);
      const cA = Ld(-16.5), cB = Ld(-9.75);
      for (const [sa, sb] of [[10.5, 31.5], [41.5, 58]]) {
        const wa2 = Ws(sb), wb2 = Ws(sa), wm = (wa2 + wb2) / 2, y = relY((cA + cB) / 2, wm) + .02;
        rBox(cA, cB - .1, wa2, wb2, y - .25, y, concrete);
        const roof = new THREE.Mesh(new THREE.BoxGeometry(cB - cA + .18, .13, wb2 - wa2 + .16), darkWood); roof.position.set((cA + cB) / 2 + .04, y + 3.01, wm); roof.castShadow = roof.receiveShadow = true; rg.add(roof);
        // Thin drip-edge trim at top of roof deck only, leaving exposed rafter tails cleanly visible in open air (t024/t030!)
        rBox(cB + .06, cB + .13, wa2 - .08, wb2 + .08, y + 2.94, y + 3.08, darkWood);
        rBox(cA - .05, cA + .05, wa2 - .08, wb2 + .08, y + 2.92, y + 3.08, darkWood);
        rBox(cB - 1.32, cB - 1.06, wa2, wb2, y + 2.48, y + 2.82, carportBeamMat); // longitudinal front header beam
        rBox(cA + .40, cA + .66, wa2, wb2, y + 2.48, y + 2.82, carportBeamMat);
        // Protruding exposed dark-wood rafter tails every 58 cm (signature sawtooth silhouette in t024 & t030!)
        for (let w = wa2 + .22; w < wb2 - .18; w += .58) {
          rBox(cA + .08, cB + .09, w - .036, w + .036, y + 2.74, y + 2.95, darkWood);
        }
        // Weathered pale-taupe square wood support posts + overhead fluorescent tube fixtures (t024/t030!)
        const postW = [wa2 + 1.1, wa2 + 5.1, (wa2 + wb2) / 2 - .55, (wa2 + wb2) / 2 + .55, wb2 - 5.1, wb2 - 1.1];
        for (const w of postW) {
          if (w <= wa2 + .4 || w >= wb2 - .4) continue;
          rBox(cB - 1.26, cB - 1.10, w - .075, w + .075, y, y + 2.50, carportPostMat);
          rBox(cA + .45, cA + .61, w - .075, w + .075, y, y + 2.50, carportPostMat);
        }
        for (let w = wa2 + 2.65; w < wb2 - 1.5; w += 5.3) {
          rBox(cB - 3.6, cB - 2.3, w - .06, w + .06, y + 2.84, y + 2.90, cream);
        }
        // Textured split-face concrete masonry block (CMU) divider walls with overhanging precast concrete cap stone (t024/t030!)
        for (const w of [wa2 + .3, (wa2 + wb2) / 2, wb2 - .3]) {
          rBox(cB - 1.85, cB - .24, w - .16, w + .16, y, y + 2.38, cmuMat);
          rBox(cB - 1.92, cB - .18, w - .21, w + .21, y + 2.38, y + 2.48, stuccoSandCap);
        }
      }
      // 1:1 Detailed Parked Street Vehicles (matching t002/t008 Black Ram, t024 Sage Tacoma TRD, t030 White Ford SUV & NE curve row!)
      const tailRed = std(0xb82020, .30, .22), rimSilver = std(0xbcc2c8, .34, .68), tireMat = std(0x1b1d21, .92), chromeMat = std(0xd2d7dc, .30, .78);
      const makeTailgateTex = (bgHex, brandText, plateText, isRam) => canvasTex(256, 128, (ctx, w, h) => {
        ctx.fillStyle = bgHex; ctx.fillRect(0, 0, w, h);
        // Subtle body crease & tailgate handle
        ctx.fillStyle = 'rgba(0,0,0,0.22)'; ctx.fillRect(0, 12, w, 4);
        ctx.fillStyle = '#1b1d20'; ctx.fillRect(w / 2 - 22, 22, 44, 16);
        if (isRam) {
          // Chrome shield emblem (Ram 1500 in t008!)
          ctx.fillStyle = '#d8dde2'; ctx.beginPath(); ctx.moveTo(w / 2, 44); ctx.lineTo(w / 2 + 12, 50); ctx.lineTo(w / 2 + 9, 68); ctx.lineTo(w / 2, 74); ctx.lineTo(w / 2 - 9, 68); ctx.lineTo(w / 2 - 12, 50); ctx.closePath(); ctx.fill();
        } else {
          // Embossed TACOMA tailgate lettering (t024!)
          ctx.fillStyle = 'rgba(22,30,24,0.48)'; ctx.font = 'bold 24px Arial'; ctx.textAlign = 'center';
          ctx.fillText(brandText, w / 2, 74);
        }
        // California license plate
        ctx.fillStyle = '#f4f4f0'; ctx.fillRect(w / 2 - 28, 88, 56, 28);
        ctx.fillStyle = '#c42e2e'; ctx.font = 'italic bold 9px Georgia, serif'; ctx.textAlign = 'center';
        ctx.fillText('California', w / 2, 97);
        ctx.fillStyle = '#1e3a6e'; ctx.font = 'bold 12px monospace';
        ctx.fillText(plateText, w / 2, 111);
      }, false);
      const makeGrilleTex = (bgHex) => canvasTex(256, 128, (ctx, w, h) => {
        ctx.fillStyle = bgHex; ctx.fillRect(0, 0, w, h);
        // Chrome 3-bar SUV grille + blue Ford-style oval + sculpted clear headlights (t030!)
        ctx.fillStyle = '#252930'; ctx.fillRect(68, 22, 120, 52);
        ctx.fillStyle = '#d2d7dd';
        for (let y = 30; y <= 62; y += 14) ctx.fillRect(74, y, 108, 6);
        ctx.fillStyle = '#1d4d8f'; ctx.beginPath(); ctx.ellipse(w / 2, 48, 16, 8, 0, 0, TAU); ctx.fill();
        ctx.fillStyle = '#dce8f2';
        ctx.fillRect(14, 24, 46, 32); ctx.fillRect(196, 24, 46, 32);
        ctx.fillStyle = '#24272c'; ctx.fillRect(42, 86, 172, 26);
      }, false);
      const addPickup = (dd, ww, colHex, yaw = 0, opts = {}) => {
        const suv = !!opts.suv, jeep = !!opts.jeep;
        const ty = relY(dd, ww), tg = new THREE.Group(); tg.position.set(dd, ty + .04, ww); tg.rotation.y = yaw;
        const bm = std(colHex, .34, .45);
        const len = jeep ? 4.45 : suv ? 4.95 : 5.25;
        const lower = new THREE.Mesh(new THREE.BoxGeometry(len, .60, 1.92), bm); lower.position.set(0, .66, 0); lower.castShadow = lower.receiveShadow = true; tg.add(lower);
        // Wheel arch flares + bumpers + tow hitch (body-colored bumper ends option for Tacoma TRD Sport in t024!)
        const fBump = new THREE.Mesh(new THREE.BoxGeometry(.22, .26, 1.96), opts.chromeBumper ? chromeMat : opts.bodyBumper ? bm : iron); fBump.position.set(-len / 2 - .02, .47, 0); tg.add(fBump);
        const rBump = new THREE.Mesh(new THREE.BoxGeometry(.22, .26, 1.96), opts.chromeBumper ? chromeMat : opts.bodyBumper ? bm : iron); rBump.position.set(len / 2 + .02, .47, 0); tg.add(rBump);
        if (opts.bodyBumper) {
          const stepPad = new THREE.Mesh(new THREE.BoxGeometry(.24, .16, .92), iron); stepPad.position.set(len / 2 + .03, .51, 0); tg.add(stepPad);
        }
        // Sculpted cab
        const cabL = jeep ? 2.85 : suv ? 3.15 : 2.18, cabX = jeep ? .48 : suv ? .42 : -.45, cabH = jeep ? .76 : .68;
        const cab = new THREE.Mesh(new THREE.BoxGeometry(cabL, cabH, 1.76), jeep ? iron : bm); cab.position.set(cabX, 1.28, 0); cab.castShadow = true; tg.add(cab);
        const wgl = new THREE.Mesh(new THREE.BoxGeometry(cabL - .24, .46, 1.80), winGlassExt); wgl.position.set(cabX, 1.32, 0); tg.add(wgl);
        // Side mirrors
        for (const sd of [-1, 1]) {
          const mir = new THREE.Mesh(new THREE.BoxGeometry(.14, .12, .20), bm); mir.position.set(cabX - cabL / 2 + .22, 1.18, sd * 1.02); tg.add(mir);
        }
        if (!suv && !jeep) {
          // Pickup bed liner + side rails + detailed tailgate decal + vertical red/clear taillight clusters!
          const bed = new THREE.Mesh(new THREE.BoxGeometry(1.76, .08, 1.62), iron); bed.position.set(len / 2 - .96, .89, 0); tg.add(bed);
          const tgTex = makeTailgateTex(opts.hexStr || '#6f7c72', opts.brand || 'TACOMA', opts.plate || '7X203J3', !!opts.isRam);
          const tgPlane = new THREE.Mesh(new THREE.PlaneGeometry(1.56, .58), new THREE.MeshStandardMaterial({ map: tgTex, roughness: .36, metalness: .32 }));
          tgPlane.rotation.y = Math.PI / 2; tgPlane.position.set(len / 2 + .01, .69, 0); tg.add(tgPlane);
          for (const sd of [-1, 1]) {
            const tl = new THREE.Mesh(new THREE.BoxGeometry(.09, .32, .18), tailRed); tl.position.set(len / 2 + .01, .81, sd * .85); tg.add(tl);
            const rev = new THREE.Mesh(new THREE.BoxGeometry(.095, .10, .14), chromeMat); rev.position.set(len / 2 + .015, .71, sd * .85); tg.add(rev);
          }
          // Tow hitch receiver under bumper
          const hitch = new THREE.Mesh(new THREE.BoxGeometry(.16, .09, .14), iron); hitch.position.set(len / 2 + .08, .32, 0); tg.add(hitch);
        } else {
          // Front SUV/Jeep grille & clear headlights (t030 white Explorer!)
          const grTex = makeGrilleTex(opts.hexStr || '#e6e8eb');
          const grPlane = new THREE.Mesh(new THREE.PlaneGeometry(1.86, .54), new THREE.MeshStandardMaterial({ map: grTex, roughness: .32, metalness: .38 }));
          grPlane.rotation.y = -Math.PI / 2; grPlane.position.set(-len / 2 - .01, .70, 0); tg.add(grPlane);
          if (jeep) {
            // Iconic rear-mounted Jeep Wrangler spare tire (visible down Finisterra St in t008/t018/t024/t030!)
            const sp = new THREE.Mesh(new THREE.CylinderGeometry(.39, .39, .26, 16), tireMat);
            sp.rotation.z = Math.PI / 2; sp.position.set(len / 2 + .16, .95, 0); tg.add(sp);
            const spRim = new THREE.Mesh(new THREE.CylinderGeometry(.21, .21, .27, 10), rimSilver);
            spRim.rotation.z = Math.PI / 2; spRim.position.set(len / 2 + .16, .95, 0); tg.add(spRim);
          }
        }
        // 4 rubber tires with silver alloy rims
        const wb = len * .31;
        for (const wx2 of [-wb, wb]) for (const wz2 of [-.89, .89]) {
          const wh = new THREE.Mesh(new THREE.CylinderGeometry(.39, .39, .26, 14), tireMat);
          wh.rotation.x = Math.PI / 2; wh.position.set(wx2, .39, wz2); wh.castShadow = true; tg.add(wh);
          const rim = new THREE.Mesh(new THREE.CylinderGeometry(.22, .22, .27, 10), rimSilver);
          rim.rotation.x = Math.PI / 2; rim.position.set(wx2, .39, wz2); tg.add(rim);
        }
        rg.add(tg);
      };
      // Lunar Rock / sage-green Toyota Tacoma TRD Sport (t024), nosed in, tailgate facing street
      addPickup(Ld(-10.55), Ws(11.9), 0x829186, 0, { hexStr: '#829186', brand: 'TACOMA', plate: '4203J3', bodyBumper: true });
      // Black Dodge Ram 1500 (t002/t008), SW guest spot
      addPickup(Ld(-10.55), Ws(2.8), 0x181b20, 0, { hexStr: '#181b20', isRam: true, plate: '8RAM21', chromeBumper: true });
      // White Ford Explorer SUV backed into carport stall so front headlight & grille peek out beside split-face CMU pillar (t030!)
      addPickup(Ld(-12.85), Ws(19.65), 0xe8eaed, Math.PI, { suv: true, hexStr: '#e8eaed' });
      // Dark SUV parked in carport stall
      addPickup(Ld(-13.6), Ws(28.5), 0x242931, Math.PI, { suv: true, hexStr: '#242931' });
      // NE Curve Parked Vehicles (black SUV, gray Jeep Wrangler w/ spare tire, tan Wrangler/truck, white crossover — visible down Finisterra St in t008/t018/t024/t030!)
      addPickup(Ld(-2.2), Ws(47.2), 0x1d2026, -Math.PI / 2 + .18, { suv: true, hexStr: '#1d2026' });
      addPickup(Ld(-3.1), Ws(50.8), 0x5c6268, -Math.PI / 2 + .22, { jeep: true, hexStr: '#5c6268' });
      addPickup(Ld(-4.4), Ws(54.2), 0x9b9278, -Math.PI / 2 + .25, { jeep: true, hexStr: '#9b9278' });
      addPickup(Ld(-9.2), Ws(58.5), 0xf0f2f4, .35, { suv: true, hexStr: '#f0f2f4' });
      // Distant Saddleback Mountain (Santiago Peak & Modjeska Peak) hazy blue-violet ridge on the NE skyline (t002/t008/t018/t024/t030!)
      {
        const mtnTex = canvasTex(1024, 256, (ctx, w, h) => {
          ctx.clearRect(0, 0, w, h);
          const ridge = (pts, topCol, botCol) => {
            const g = ctx.createLinearGradient(0, 20, 0, h);
            g.addColorStop(0, topCol); g.addColorStop(.68, botCol); g.addColorStop(1, 'rgba(182,198,218,0)');
            ctx.fillStyle = g; ctx.beginPath();
            pts.forEach(([u, v], i) => i ? ctx.lineTo(w * u, h * v) : ctx.moveTo(w * u, h * v));
            ctx.lineTo(w, h); ctx.lineTo(0, h); ctx.closePath(); ctx.fill();
          };
          // Far Saddleback twin peaks (Santiago Peak & Modjeska Peak)
          ridge([[0,.92],[.14,.74],[.27,.56],[.36,.24],[.42,.18],[.49,.32],[.56,.26],[.63,.16],[.71,.34],[.82,.58],[.93,.76],[1,.88]],
            'rgba(118,142,174,0.88)', 'rgba(164,184,208,0.68)');
          // Subtle sunlit western ridge facets
          ridge([[.28,.56],[.36,.24],[.41,.28],[.47,.48],[.57,.32],[.63,.16],[.68,.38],[.78,.64]],
            'rgba(146,168,196,0.42)', 'rgba(176,192,212,0.12)');
        }, false);
        const mtnMat = new THREE.MeshBasicMaterial({ map: mtnTex, transparent: true, depthWrite: false, fog: false, side: THREE.DoubleSide });
        const mtn = new THREE.Mesh(new THREE.PlaneGeometry(420, 108), mtnMat);
        // Positioned far along +s (NE) looking straight down Finisterra St!
        mtn.position.set(Ld(-6), 34, Ws(340));
        mtn.layers.set(2);
        rg.add(mtn);
      }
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
    // 0:46, 0:52–0:57. Clipped hedges with softly rounded corners, a
    // slightly wider crown and small, overlapping leaves. Reuse the same
    // silhouette and leaf texture on both sides of the approach.
    const clipped = new THREE.IcosahedronGeometry(1,3);
    const verts=clipped.getAttribute('position');
    for(let i=0;i<verts.count;i++){
      const round=v=>Math.sign(v)*Math.pow(Math.abs(v),.48);
      const h=round(verts.getY(i)), span=.98+.085*h+.031*Math.sin(15*verts.getX(i)+h*14+7*verts.getZ(i));
      verts.setXYZ(i,round(verts.getX(i))*span,h,round(verts.getZ(i))*span);
    }
    clipped.computeVertexNormals();
    // Project each facet along its dominant axis. The original spherical UVs
    // stretched a single leaf across the flat face of a clipped hedge.
    const hedgeUV=clipped.attributes.uv, hedgeNormal=clipped.attributes.normal;
    for(let i=0;i<verts.count;i+=3){
      const a=Math.abs(hedgeNormal.getX(i)),b=Math.abs(hedgeNormal.getY(i)),c=Math.abs(hedgeNormal.getZ(i));
      for(let j=i;j<i+3;j++){
        const x=verts.getX(j),y=verts.getY(j),z=verts.getZ(j);
        hedgeUV.setXY(j,(a>b && a>c ? z:x)*.61,(b>c && b>a ? z:y)*1.14);
        hedgeNormal.setXYZ(j,.68*x,.58+.62*y,.68*z);
      }
    }
    const hedgeLeaves = new THREE.MeshStandardMaterial({roughness:.93,map:canvasTex(256,128,(x,w,h)=>{
      const rand=mulberry(52), greens=['#203929','#2f5138','#456739','#48693f','#3f7151','#69874f','#66805a'];
      x.fillStyle='#253e2b'; x.fillRect(0,0,w,h);
      for(let i=0;i<1900;i++){
        x.fillStyle=greens[Math.floor(rand()*greens.length)];
        const a=rand()*Math.PI,px=rand()*w,py=rand()*h;
        x.beginPath(); x.ellipse(px,py,2+rand()*4,1.3+rand()*1.5,a,0,TAU); x.fill();
        x.fillStyle='#d6ebaa55'; x.beginPath();x.ellipse(px,py-.8,2,.63,a,0,TAU);x.fill();
      }
    },true)});
    // The edge of a clipped shrub still has loose leaves. All the sprigs
    // around the doorway share a single cutout mesh and shadow draw.
    const foliage=[],tints=[],twigUV=[],norm=[],leafRand=mulberry(746);
    function fringe(x0,y0,z0,sx,sy,sz){
      const R=leafRand, count=api.LOWMEM?104:290;
      for(let i=0;i<count;i++){
        const angle=R()*TAU,h=R()*1.84-.84,r=Math.sqrt(1-h*h);
        const round=v=>Math.sign(v)*Math.sqrt(Math.abs(v));
        const x=round(Math.cos(angle)*r),z=round(Math.sin(angle)*r),y=round(h);
        const a=angle+Math.PI/2+(R()-.5)*1.52, w=.074+R()*.069, dh=.089+R()*.063;
        const light=(1.04+.38*y)*(.58+.78*R());
        for(const [u,v] of [[0,0],[1,0],[0,1],[1,0],[1,1],[0,1]]){
          const du=(u*2-1)*w, dv=(v-.69)*dh, spread=1.054+.085*y;
          foliage.push(x0+sx*x*spread+du*Math.cos(a)+dv*x,y0+sy*y*1.06+dv,z0+sz*z*spread+du*Math.sin(a)+dv*z);
          norm.push(x,.64+.55*y,z);
          tints.push(light,light,light*.94);
          twigUV.push(u,v);
        }
      }
    }
    // The bay and overhang block a band of skylight above the door. Use local
    // gradients on static faces so it also reads on devices without shadow maps.
    const plaster=std(0xfff8ea,.9), apron=std(0xccc9bd,.95);
    plaster.vertexColors=apron.vertexColors=true;
    finish('render',plaster);
    finish('aggregate',apron);
    function tintBox(mesh,mat,fn){
      const {width:w,height:h,depth:d}=mesh.geometry.parameters;
      const count=L=>Math.min(24,Math.ceil(L/.21));
      const geometry=new THREE.BoxGeometry(w,h,d,count(w),count(h),count(d));
      const attr=geometry.attributes.position, tint=new Float32Array(3*attr.count);
      for(let i=0;i<attr.count;i++)
        fn(attr.getX(i)/w+.5,attr.getY(i)/h+.5,attr.getZ(i)/d+.5,tint,3*i);
      geometry.setAttribute('color',new THREE.BufferAttribute(tint,3));
      mesh.geometry=geometry;
      mesh.material=mat;
      return mesh;
    }
    const shutter = new THREE.MeshStandardMaterial({roughness:.8,map:canvasTex(64,512,(x,w,h)=>{
      x.fillStyle='#483f41'; x.fillRect(0,0,w,h);
      for(let y=4;y<h;y+=6){
        x.fillStyle='#2a2527'; x.fillRect(6,y,w-12,2);
        x.fillStyle='#6d6163'; x.fillRect(6,y+2,w-12,1);
      }
      x.fillStyle='#574b4b'; x.fillRect(0,h/2-9,w,18);
    },false)});
    const roofZ = d => d <= 8 ? 5.58 + .475*(d - 4) : d <= 9.5 ? 7.50 - .5*(d - 8) : FLATH;   // the outside top of the roof (lidar)
    const finShell = (w0, mirror, isHome) => {
      const Wu = u => mirror ? w0 + 10 - u : w0 + u, Ld = d => d - 1.4, dEnd = isHome ? 18.45 : 17.5;   // (#96's back stays at Gemini's kitchen wall until item 10)
      const B = (d0, d1, u0, u1, h0, h1, mat, solid = false) => {
        const a=Wu(u0), b=Wu(u1);
        const mesh=rBox(Ld(d0),Ld(d1),Math.min(a,b),Math.max(a,b),h0,h1,mat,solid&&isHome);
        if(mat===stuccoSand && d0<3.75 && d1<4.1 && h0<4.9){
          tintBox(mesh,plaster,(x,y,z,c,i)=>{
            const d=lerp(d0,d1,x), h=lerp(h0,h1,y), u=lerp(u0,u1,mirror?1-z:z);
            const porch=u<4 && h<SOF+.01;
            const inset=porch ? Math.min(1,Math.max(0,(d-.52)/2.4)):0;
            const edge=porch?Math.min(1,Math.min(Math.abs(u-.59),Math.abs(u-3.86))/.48):1;
            const overhang=Math.exp(-Math.abs((h<SOF+.01?SOF:5.15)-h)*3.7);
            const base=(1-.31*inset-.10*inset*(1-edge))*(1-.37*Math.exp(-h*5));
            const bounce=overhang*(porch ? .78 : .62);
            c[i]=base*1.33*(1-bounce*.54);
            c[i+1]=base*1.42*(1-bounce*.70);
            c[i+2]=base*1.51*(1-bounce*1.13);
          });
        }
        return mesh;
      };
      const B2 = (d0, d1, u0, u1, h0, h1, mat, solid = false) => { if (!isHome) return B(d0, d1, u0, u1, h0, h1, mat); const a = Wu(u0), b = Wu(u1); return rBox2(Ld(d0), Ld(d1), Math.min(a, b), Math.max(a, b), h0 - y2, h1 - y2, mat, solid); };
      const slab = (d0, d1, u0, u1, mat) => {   // a roof slab whose top runs along roofZ from d0 to d1
        const z0 = roofZ(d0), z1 = roofZ(d1), L = Math.hypot(d1 - d0, z1 - z0), m = new THREE.Mesh(new THREE.BoxGeometry(L + .02, .2, Math.abs(Wu(u1) - Wu(u0))), mat);
        m.position.set(Ld((d0 + d1)/2), (z0 + z1)/2 - .1, (Wu(u0) + Wu(u1))/2); m.rotation.z = Math.atan2(z1 - z0, d1 - d0); m.castShadow = m.receiveShadow = true; rg.add(m); };
      const ramp = (d0, d1, u0, u1, finish=concrete) => {   // concrete from the street edge (d0) up to the garage floor (d1)
        const wm = (Wu(u0) + Wu(u1))/2, ySt = relY(Ld(d0), wm) + .04, L = d1 - d0, m = new THREE.Mesh(new THREE.BoxGeometry(Math.hypot(L, ySt), .12, Math.abs(u1 - u0)), finish);
        m.position.set(Ld((d0 + d1)/2), ySt/2 - .04, wm); m.rotation.z = Math.atan2(-ySt, L); m.receiveShadow = true; rg.add(m);
        if(finish===concrete && u0===4){
          tintBox(m,apron,(x,y,z,c,i)=>{
            const k=mirror?1-z:z;
            const edge=1-.34*Math.exp(-Math.min(k,1-k)*26);
            const track=.12*Math.pow(Math.sin(2*Math.PI*k),6);
            const wear=.035*Math.sin(x*24+z*21)+.046*Math.sin(x*10-z*39);
            const tone=(.91+wear-track-.47*Math.pow(x,6))*edge;
            c[i]=tone*.93;c[i+1]=tone;c[i+2]=tone*1.08;
          });
        }
      };
      const side = u => {   // the party/side wall up to the roof line (one per unit side, set .03 in so pairs don't fight)
        const dS = u < 5 ? 2.5 : 1.5, z = Wu(u < 5 ? u + .03 : u - .03), sh = new THREE.Shape(), P = [[dS, 0], [dS, u < 5 ? BAYH : SOF], [3.6, u < 5 ? BAYH : roofZ(3.6)], [8, roofZ(8)], [9.5, roofZ(9.5)], [9.5, FLATH], [dEnd, FLATH], [dEnd, 0]];
        sh.moveTo(Ld(P[0][0]), P[0][1]); for (const [d, h] of P.slice(1)) sh.lineTo(Ld(d), h);
        const m = new THREE.Mesh(new THREE.ShapeGeometry(sh), stuccoWall); m.position.z = z; m.castShadow = m.receiveShadow = true; rg.add(m); };
      // the garage (door 4.88 x 2.13 centred at u 7.0, face d 1.5) and its apron
      B(1.5, 1.72, 4.0, 4.56, 0, SOF, stuccoSand, true); B(1.5, 1.72, 9.44, 10, 0, SOF, stuccoSand, true); B(1.5, 1.72, 4.56, 9.44, 2.13, SOF, stuccoSand);
      // Return the dark jamb slightly inside the opening. The edge has
      // to overlap the stucco even after batching at world coordinates.
      B(1.44, 1.58, 4.48, 4.58, 0, 2.21, doorTrim);
      B(1.44, 1.58, 9.42, 9.52, 0, 2.21, doorTrim);
      B(1.44, 1.58, 4.48, 9.52, 2.115, 2.21, doorTrim);
      // All neighbours and older clients retain their fixed, closed doors.
      if (!isHome || !createGarageDoor){
        const gd = new THREE.Mesh(new THREE.PlaneGeometry(4.916, 2.15), garageMat);
        gd.rotation.y = -Math.PI/2; gd.position.set(Ld(1.553), 1.065, Wu(7)); rg.add(gd);
        if (isHome) rBox(Ld(1.52), Ld(1.68), 4.56, 9.44, 0, 2.13, null, true);
      }
      ramp(-.5, 1.5, 4.0, 10);
      // the porch under the bay: walk, planter, corner column, side walls, the entry wall with the front door (u 1.7..2.6144) at d 3.0
      const aggregate=isHome ? new THREE.MeshStandardMaterial({roughness:.98,map:canvasTex(256,256,(x,w,h)=>{
        const rand=mulberry(550);
        x.fillStyle='#b6b1aa'; x.fillRect(0,0,w,h);
        for(let i=0;i<5000;i++){
          x.fillStyle=i%2 ? '#fff9e765' : '#453b3865';
          x.fillRect(rand()*w,rand()*h,1.5,1.5);
        }
        x.fillStyle='#655b54'; x.fillRect(w*.4,0,2,h);
      },false)}) : concrete;
      ramp(-.5, .5, .6, 2.75,aggregate);
      const walk=B(.5, 3.0, .6, 3.85, -.06, .04, aggregate);
      if(isHome){
        // Only the upper landing has vertex shading. Keep the sloped
        // section on its own material so a missing colour never renders black.
        const landing=aggregate.clone();
        landing.vertexColors=true;
        tintBox(walk,landing,(x,y,z,c,i)=>{
          const k=(.92-.38*x-.15*Math.exp(-x*8))*(1-.36*Math.exp(-Math.abs(z-.66)*12));
          c[i]=k*.9;c[i+1]=k*.97;c[i+2]=k*1.04;
        });
      }
      // Close the strip between the mulched border and the street gutter.
      ramp(-.52,-.26,0,.6);
      ramp(-.52,-.26,2.75,4);
      B(-.3, 1.5, 2.75, 4, relY(Ld(.5), Wu(3.3)) - .1, .052, soilMat);
      B(-.3, .5, 0, .6, relY(Ld(.5), Wu(.3)) - .1, .052, soilMat);
      B(1.5, 3, 2.75, 3.85, .04, .052, soilMat);
      const bush=(d,u,depth,width,height,mat=hedgeLeaves)=>{
        const shrub=new THREE.Mesh(clipped,mat);
        shrub.position.set(Ld(d),.02+height/2,Wu(u)); shrub.scale.set(depth/2,height/2,width/2);
        if(isHome) fringe(shrub.position.x,shrub.position.y,shrub.position.z,depth/2,height/2,width/2);
        shrub.castShadow=shrub.receiveShadow=true; shrub.userData.noCollide=true; rg.add(shrub);
      };
      // Subtle real-world species variation down the row (bronze-tipped Photinia & bright golden-green shrubs in t018/t024/t046!)
      const frontBushMat = (!isHome && (w0 === -10 || w0 === -30)) ? std(0x6d8e3b, .92) : hedgeLeaves;
      bush(.33,3.4,1.15,1.22,.95,frontBushMat);
      bush(1.55,3.26,1.18,.97,.83);
      bush(.08,.22,.92,.64,.91);
      if(isHome){
        // Outside left porch column (in the slot between #96 and #97, t043/t046/t052): deep clipped hedge + warm bronze Photinia new tips
        bush(.95,.14,1.02,.58,.90);
        const bronzeTip=new THREE.Mesh(clipped,std(0x8e4c2a,.92));
        bronzeTip.position.set(Ld(-.04),.87,.18); bronzeTip.scale.set(.38,.12,.28); bronzeTip.userData.noCollide=true; rg.add(bronzeTip);
        // Tiny low succulent groundcover tuft at base of front-left porch column (t052/t056) & grass tuft right of right porch hedge (t043/t052)
        const tuft=new THREE.Mesh(clipped,hedgeMid);
        tuft.position.set(Ld(.44),.11,.56); tuft.scale.set(.14,.10,.14); tuft.userData.noCollide=true; rg.add(tuft);
        const rGrass=new THREE.Mesh(blades,bladeMat);
        rGrass.position.set(Ld(-.14),.06,3.92); rGrass.scale.set(.26,.34,.26); rg.add(rGrass);
        // Angled triangular mulch bed on the RIGHT edge of the porch walkway (t052/t056 — left side stays open concrete up to the column!)
        const border=B(-.08,2.92,2.67,2.95,-.06,.048,soilMat);
        const bed=border.geometry.attributes.position;
        for(let i=0;i<bed.count;i++){
          if(bed.getX(i)<0 && bed.getZ(i)<0) bed.setZ(i,bed.getZ(i)+.15);
        }
        border.geometry.computeVertexNormals();
        // Broad terracotta planter with rolled rim, lush green geranium & silvery dusty miller on #96's right apron corner (t043/t046!)
        const pot=new THREE.Mesh(new THREE.CylinderGeometry(.29,.205,.35,16),deckRust);
        pot.position.set(Ld(.86),.175,9.62); pot.castShadow=pot.receiveShadow=true; rg.add(pot);
        const potRim=new THREE.Mesh(new THREE.CylinderGeometry(.31,.30,.048,16),deckRust);
        potRim.position.set(Ld(.86),.34,9.62); potRim.castShadow=true; rg.add(potRim);
        const herbs=new THREE.Mesh(clipped,hedgeLeaves);
        herbs.position.set(Ld(.88),.52,9.63); herbs.scale.set(.34,.22,.36); herbs.castShadow=herbs.receiveShadow=true; rg.add(herbs);
        fringe(herbs.position.x,herbs.position.y,herbs.position.z,.34,.22,.36);
        const potDusty=new THREE.Mesh(clipped,std(0x9ab0a8,.92));
        potDusty.position.set(Ld(.74),.43,9.62); potDusty.scale.set(.21,.15,.25); potDusty.castShadow=true; rg.add(potDusty);
        // Small dark grey pot tucked just behind/left of the terracotta pot (t043/t046)
        const smPot=new THREE.Mesh(new THREE.CylinderGeometry(.13,.10,.20,12),iron);
        smPot.position.set(Ld(1.06),.10,9.34); smPot.castShadow=true; rg.add(smPot);
        rBox(Ld(.55),Ld(1.15),9.34,9.92,0,.38,null,true);
        // Small metal solar stake lamps lining both edges of the exposed aggregate walk (t052!)
        const stakeGlass=std(0xece1c4,.42);
        stakeGlass.emissive.setHex(0xffcb81);
        stakeGlass.onBeforeRender=()=>{ stakeGlass.emissiveIntensity=(api.night||0)*2.4; };
        for(const [d,u] of [[-.19,.64],[.48,.64],[-.19,2.84],[.50,2.74],[1.24,2.68]]){
          for(const [top,base,y,h,mat] of [[.009,.012,.15,.20,iron],[.042,.029,.274,.06,stakeGlass],[.032,.056,.316,.025,steel]]){
            const lamp=new THREE.Mesh(new THREE.CylinderGeometry(top,base,h,8),mat);
            lamp.position.set(Ld(d),y,u);
            if(mat===stakeGlass)lamp.userData.noBatch=true;
            rg.add(lamp);
          }
        }
      }
      B(.42, .62, .4, 3.85, SOF - .26, SOF, doorTrim);
      // Tall brown louvers on the return between porch and garage, distinct
      // from the low painted vent on the inner wall (0:52, 0:55).
      B(1.435,1.5,3.854,4.16,.03,SOF,shutter).userData.noCollide=true;
      B(.5, .8, .4, .7, 0, SOF, stuccoSand, true); B(.8, 3.0, .4, .6, 0, SOF, stuccoSand, true); B(1.5, 3.0, 3.85, 4.0, 0, SOF, stuccoSand, true);
      const entryRight=1.7+doorWidth;
      B(3.0,3.2,.6,1.7,0,SOF,stuccoSand,true);
      B(3.0,3.2,entryRight,3.85,0,SOF,stuccoSand,true);
      B(3.0,3.2,1.7,entryRight,2.03,SOF,stuccoSand);
      B(2.96,3.04,1.63,1.711,0,2.1,doorTrim);
      B(2.96,3.04,entryRight-.011,entryRight+.07,0,2.1,doorTrim);
      B(2.96,3.0,1.63,entryRight+.07,2.03,2.1,doorTrim);
      if (isHome){
        // Inward swing, hinges on the right as seen from the porch (0:59).
        // Swing past 90 degrees so the path between the door and shoe bench
        // remains usable on the turn into the garage.
        const swing = 69*Math.PI/180, hinge = new THREE.Group();
        hinge.name='front-door'; hinge.position.set(Ld(3.2),0,entryRight-.03); hinge.rotation.y = -swing; rg.add(hinge);
        addBox(hinge,doorWidth,2.03,.06,doorWidth/2,1.015,0,doorMat);
        // Wreath, gold ribbon and dark round hardware move with the leaf.
        // In the close-up (0:59) the wreath straddles the first panel seam.
        const wreath = new THREE.Mesh(new THREE.TorusGeometry(.142, .043, 7, 28), hedgeLeaves);
        wreath.position.set(doorWidth/2, 1.48, -.07); hinge.add(wreath);
        const ribbon=std(0xc69952,.74);
        for(const side of [-1,1]){
          for(const angle of [.9,1.42,1.93,2.52]){
            const berry = new THREE.Mesh(new THREE.IcosahedronGeometry(.019), angle===1.42 ? cedar : holRed);
            berry.position.set(side*.143*Math.sin(angle),.143*Math.cos(angle),-.041); wreath.add(berry);
          }
          const loop=new THREE.Mesh(new THREE.SphereGeometry(1,8,5),ribbon);
          loop.position.set(side*.037,.133,-.058); loop.scale.set(.04,.033,.018);
          loop.rotation.z=side*.38; wreath.add(loop);
          addBox(wreath,.024,.104,.009,side*.022,.076,-.051,ribbon).rotation.z=side*.26;
        }
        for(const h of [.965,1.04]){
          const plate=new THREE.Mesh(new THREE.CylinderGeometry(.032,.032,.02,12),iron);
          plate.rotation.x=Math.PI/2; plate.position.set(doorWidth-.09,h,-.04); hinge.add(plate);
        }
        const knob=new THREE.Mesh(new THREE.SphereGeometry(.032,10,7),iron);
        knob.position.set(doorWidth-.09,.965,-.072); hinge.add(knob);
        const bell=new THREE.Mesh(new THREE.CylinderGeometry(.03,.03,.022,12),steel);
        bell.rotation.z=Math.PI/2; bell.position.set(Ld(2.99),.97,1.56); rg.add(bell);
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
          // Dark curved rays flare out from the centre of the mat (0:57).
          x.save(); x.translate(w/2,h/2); x.scale(w/2,h/2);
          x.fillStyle='#382f2b';
          for(let i=0;i<16;i++){
            x.rotate(TAU/16); x.beginPath(); x.moveTo(0,0);
            x.quadraticCurveTo(.42,-.45,1.5,0); x.lineTo(1.5,.27);
            x.quadraticCurveTo(.42,-.36,0,0); x.fill();
          }
          x.restore(); x.strokeStyle='#302a28'; x.lineWidth=9; x.strokeRect(4,4,w-8,h-8);
        },false);
        B(1.83, 2.91, 1.65, 2.66, .04, .049, new THREE.MeshStandardMaterial({map:runner,roughness:.96}));
        B(2.46, 2.91, 1.75, entryRight-.05, .049, .064, new THREE.MeshStandardMaterial({map:coir,roughness:.98}));
        B(1.92, 2.78, 3.825, 3.85, .13, .82, stuccoSandCap);
        for (let h = .20; h < .78; h += .045) B(2, 2.70, 3.81, 3.83, h, h+.027, stuccoSand);
        rBox(Ld(.02), Ld(1.11), 2.78, 3.83, .04, .93, null, true);
      }
      else { const fd = new THREE.Mesh(new THREE.PlaneGeometry(doorWidth, 2.03), doorMat); fd.rotation.y = -Math.PI/2; fd.position.set(Ld(2.99), 1.015, Wu(1.7+doorWidth/2)); rg.add(fd); }
      if (!isHome){
        // Tapered black coach lantern at real height (~1.77 m) matching #97 (27832) in t046 & t052!
        const lU = Wu(3.06);
        B(2.94, 3.0, 3.01, 3.11, 1.72, 1.84, iron);
        const cap = new THREE.Mesh(new THREE.ConeGeometry(.10, .09, 6), iron); cap.position.set(Ld(2.89), 1.88, lU); rg.add(cap);
        const body = new THREE.Mesh(new THREE.CylinderGeometry(.065, .045, .17, 6), winGlassExt); body.position.set(Ld(2.89), 1.75, lU); rg.add(body);
        const fin = new THREE.Mesh(new THREE.ConeGeometry(.035, .06, 6), iron); fin.rotation.x = Math.PI; fin.position.set(Ld(2.89), 1.64, lU); rg.add(fin);
        if (w0 === -10) {
          // Visible "27832" house number on neighbor #97 to the left of #96 (t046/t052!)
          const nt2 = canvasTex(256, 96, (x, w, h) => { x.fillStyle = '#e9e1d2'; x.fillRect(0, 0, w, h); x.fillStyle = '#544538'; x.font = '84px Georgia, serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('27832', w/2, h/2 + 4); }, false, true);
          const nm2 = new THREE.Mesh(new THREE.PlaneGeometry(.385, .145), new THREE.MeshStandardMaterial({ map: nt2, roughness: .6 }));
          nm2.rotation.y = -Math.PI/2; nm2.position.set(Ld(2.987), 1.40, lU); rg.add(nm2);
        }
      } // Home lantern is a live detail.
      if (isHome){   // "27826" under the lantern (t043)
        // Door height in t043 gives ~1.40 m for the number and ~1.77 m
        // for the centre of the lantern in world-details.js.
        const plaqueY=1.40, plaqueU=3.06;
        const nt = canvasTex(256, 96, (x, w, h) => { x.fillStyle = '#e9e1d2'; x.fillRect(0, 0, w, h); x.fillStyle = '#544538'; x.font = '84px Georgia, serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('27826', w/2, h/2 + 4); }, false, true);
        const nm = new THREE.Mesh(new THREE.PlaneGeometry(.385, .145), new THREE.MeshStandardMaterial({ map: nt, roughness: .6 })); nm.rotation.y = -Math.PI/2; nm.position.set(Ld(2.987), plaqueY, Wu(plaqueU)); rg.add(nm);
        // 0:52–0:59. The strand follows the left pier and drapes across the
        // beam. Use shared, small faceted bulbs without additional lights.
        const gold=std(0xe4b54f,.28,.52), colors=[holRed,gold,std(0x1e996a,.36),cream,std(0x3977c2,.36)];
        const globe=new THREE.SphereGeometry(1,7,5);
        const ornament=(d,u,y,mat,r=.024)=>{
          const bulb=new THREE.Mesh(globe,mat);
          bulb.position.set(Ld(d),y,u); bulb.scale.setScalar(r); rg.add(bulb);
          return bulb;
        };
        ornament(2.96,plaqueU-.18,plaqueY+.035,holRed,.03);
        ornament(2.96,plaqueU+.21,plaqueY-.01,holRed,.03);
        ornament(2.96,plaqueU+.16,plaqueY+.075,gold);
        // Red, green and gold baubles sit just below the clipped tops.
        for(let i=0;i<5;i++){
          ornament(-.19,3.06+i*.17,.83+.035*(i%2),colors[i%3],.03);
          ornament(1.16+i*.17,2.8,.74-.04*(i%2),colors[(i+1)%3],.03);
          ornament(-.32,.1+i*.1,.82-.03*(i%2),colors[(i+2)%3],.03);
        }
        const points=[new THREE.Vector3(Ld(.48),.2,.68),new THREE.Vector3(Ld(.48),2.21,.68)];
        const wireLight=new THREE.MeshBasicMaterial();
        const bulbs=new THREE.InstancedMesh(globe,wireLight,37);
        bulbs.onBeforeRender=()=>wireLight.color.setScalar(.45+3.3*(api.night||0));
        const lamp=new THREE.Matrix4();
        for(let i=0;i<7;i++){
          bulbs.setMatrixAt(i,lamp.makeScale(.044,.021,.021).setPosition(Ld(.455),.39+i*.26,.68));
          bulbs.setColorAt(i,colors[i%5].color);
        }
        for(let i=0;i<=26;i++){
          const u=lerp(.68,3.84,i/26), y=2.24-.073*Math.abs(Math.sin(i*Math.PI/13));
          points.push(new THREE.Vector3(Ld(.405),y,u));
          bulbs.setMatrixAt(7+i,lamp.makeScale(.019,i%3 ? .026 : .04,.019).setPosition(Ld(.405),y-.023,u));
          bulbs.setColorAt(7+i,colors[(i*3)%5].color);
        }
        // Cord continues diagonally up from right end of porch beam to the balcony corner (t052/t043!)
        for(let k=1;k<=3;k++){
          const f=k/3, px=lerp(.405,1.12,f), py=lerp(2.24,3.34,f), pu=lerp(3.84,4.08,f);
          points.push(new THREE.Vector3(Ld(px),py,pu));
          bulbs.setMatrixAt(33+k,lamp.makeScale(.021,.034,.021).setPosition(Ld(px),py-.02,pu));
          bulbs.setColorAt(33+k,colors[k%5].color);
        }
        rg.add(bulbs);
        rg.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points),56,.006,4),iron));
      }
      // the slot between neighbouring bays (u 0..0.5, open to the sky from d 0.5 to 2.5) with crisp bronze frames & lower transoms (t043/t046/t052!)
      B(2.5, 2.7, 0, .5, 0, BAYH, stuccoSand);
      const slotBlind = std(0xd2dcd6, .88);
      for (const [ya, yb, yBar] of [[.55, 2.22, .92], [2.92, 5.22, 3.44]]) {
        B(2.44, 2.53, .04, .46, ya, yb, bronzeFrame);
        B(2.43, 2.50, .09, .41, ya + .05, yBar - .025, winGlassExt);
        B(2.45, 2.51, .09, .41, yBar + .025, yb - .05, slotBlind);
        B(2.42, 2.45, .09, .41, yBar + .025, yb - .05, winGlassClear);
        B(2.42, 2.53, .04, .46, yBar - .025, yBar + .025, bronzeFrame);
      }
      // the bay box over the porch (lidar: front face at d 0.5, full width u 0.5..4 behind, top 5.85 m above the street)
      { const pts = [[.5, 1.1], [.5, 3.4], [1.1, 4.0], [4.0, 4.0], [4.0, .5], [1.1, .5]], sh = new THREE.Shape();
        sh.moveTo(Ld(pts[0][0]), -Wu(pts[0][1])); for (const [d, u] of pts.slice(1)) sh.lineTo(Ld(d), -Wu(u)); sh.closePath();
        const ex = (bot, top, mat) => { const m = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: top - bot, bevelEnabled: false }), mat); m.rotation.x = -Math.PI/2; m.position.y = bot; m.castShadow = m.receiveShadow = true; rg.add(m); };
        if (!isHome) ex(SOF, BAYH, stuccoSand);
        else {
          ex(SOF, y2 - .012, stuccoSand);  // Leave room for the finished oak surface.
          // Continue the exterior lip across the floor recess.
          B(.5,.536,1.1,3.4,y2-.014,y2+.004,stuccoSand);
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
          // Crisp dark bronze frames + center mullion on all neighbor bay windows (t018/t024/t046!)
          B(.46,.53,2.59,3.31,y2+.94,y2+2.31,bronzeFrame);
          B(.44,.52,2.65,3.25,y2+1.00,y2+2.25,winGlassExt);
          B(1.19,2.88,3.96,4.04,y2+.94,y2+2.31,bronzeFrame);
          B(1.25,2.82,3.98,4.05,y2+1.00,y2+2.25,winGlassExt);
          B(2.01,2.06,3.97,4.06,y2+.97,y2+2.28,bronzeFrame);
        }
        for (const [u0,u1] of [[1.1,.5],[3.4,4]]){
          const a = Wu(u0), b = Wu(u1), ang = -Math.atan2(b-a,.6), cx = Ld(.8), cz = (a+b)/2;
          const band = (offset,width,lo,hi,mat,depth=.15) => {
            const m = new THREE.Mesh(new THREE.BoxGeometry(width,hi-lo,depth),mat);
            m.position.set(cx+offset*Math.cos(ang),(lo+hi)/2,cz-offset*Math.sin(ang));
            m.rotation.y = ang; rg.add(m);
          };
          if (!isHome){
            if (u1===4) {
              band(0,.63,y2+.94,y2+2.31,bronzeFrame,.18);
              band(0,.51,y2+1.00,y2+2.25,winGlassExt,.20);
            }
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
      B2(1.15, 1.4, 4.0, 10, SOF, KNEE, stuccoSand, true); B(1.14, 1.41, 4.0, 10, KNEE, KNEE + .04, stuccoSandCap);
      // Square deck drainage scupper opening near SW end of stucco knee wall (t043/t046!)
      B(1.135, 1.16, 9.76, 9.86, y2 + .06, y2 + .16, iron);
      for (let u = 4.15; u < 9.9; u += .226) B(1.25, 1.29, u, u + .025, KNEE + .04, RAIL, iron);
      B(1.24, 1.30, 4.0, 9.88, KNEE + .09, KNEE + .125, iron);
      B(1.22, 1.32, 4.0, 9.88, RAIL - .04, RAIL, isHome ? taupeWood : bronzeFrame);
      B2(1.15, 3.6, 9.88, 10, SOF, 4.85, stuccoSand, true);   // the tall divider at the party wall (t046)
      // The pair visible from the gate (0:19, 0:45). The end unit has
      // three swags of greenery + giant colored railing ornaments. #96 has diamond-mesh net lights & white-edged red bow!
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
          // Delicate scalloped diamond-mesh net lights draped flush on the stucco knee wall (t043/t046!)
          const netTex = canvasTex(512, 160, (ctx, w, h) => {
            ctx.clearRect(0, 0, w, h);
            const sagAt = x => {
              const t = x / w;
              return 4 * t * (1 - t); // 0 at ends, 1 in middle
            };
            ctx.strokeStyle = 'rgba(42,46,52,0.82)'; ctx.lineWidth = 1.8;
            // Draw criss-crossing diamond net mesh clipped to the graceful scalloped swag envelope
            ctx.save();
            ctx.beginPath();
            ctx.moveTo(0, 4);
            for (let x = 0; x <= w; x += 8) ctx.lineTo(x, 6 + sagAt(x) * 44);
            for (let x = w; x >= 0; x -= 8) ctx.lineTo(x, 20 + sagAt(x) * 124);
            ctx.closePath(); ctx.clip();
            const step = 18;
            for (let k = -h; k < w + h; k += step) {
              ctx.beginPath(); ctx.moveTo(k, 0); ctx.lineTo(k + h, h); ctx.stroke();
              ctx.beginPath(); ctx.moveTo(k, h); ctx.lineTo(k + h, 0); ctx.stroke();
            }
            // Tiny warm-white fairy light dots along mesh intersections
            ctx.fillStyle = 'rgba(255,244,214,0.85)';
            for (let x = 10; x < w; x += step) for (let y = 14; y < h; y += step) {
              ctx.beginPath(); ctx.arc(x, y, 2.0, 0, TAU); ctx.fill();
            }
            ctx.restore();
            // Crisp upper & lower scalloped border cords
            ctx.strokeStyle = 'rgba(38,42,48,0.88)'; ctx.lineWidth = 2.4;
            ctx.beginPath();
            for (let x = 0; x <= w; x += 8) { const y = 20 + sagAt(x) * 124; x ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }
            ctx.stroke();
          }, false);
          const netMat = new THREE.MeshBasicMaterial({ map: netTex, transparent: true, alphaTest: .08, side: THREE.DoubleSide });
          for (const [u0, u1] of [[4.45, 6.90], [6.94, 9.35]]) {
            const swag = new THREE.Mesh(new THREE.PlaneGeometry(u1 - u0, .58), netMat);
            swag.rotation.y = -Math.PI / 2;
            swag.position.set(Ld(1.132), KNEE - .26, (u0 + u1) / 2);
            rg.add(swag);
          }
          // Sculpted white-trimmed red glitter holiday bow flush at center of knee wall (t043/t046!)
          const bowWhite = std(0xf2ece6, .75);
          for (const side of [-1, 1]) {
            const trimLoop = new THREE.Mesh(new THREE.SphereGeometry(1, 10, 6), bowWhite);
            trimLoop.position.set(Ld(1.12), KNEE - .14, 6.92 + side * .155);
            trimLoop.scale.set(.038, .125, .175); trimLoop.rotation.x = -side * .20; rg.add(trimLoop);
            const loop = new THREE.Mesh(new THREE.SphereGeometry(1, 10, 6), holRed);
            loop.position.set(Ld(1.108), KNEE - .14, 6.92 + side * .155);
            loop.scale.set(.042, .105, .155); loop.rotation.x = -side * .20; rg.add(loop);
            const tailTrim = B(1.115, 1.14, 6.84 + side * .11, 7.00 + side * .11, KNEE - .46, KNEE - .14, bowWhite);
            tailTrim.rotation.x = -side * .38;
            const tail = B(1.10, 1.125, 6.86 + side * .11, 6.98 + side * .11, KNEE - .44, KNEE - .14, holRed);
            tail.rotation.x = -side * .38;
          }
          const knotTrim = new THREE.Mesh(new THREE.BoxGeometry(.055, .15, .15), bowWhite);
          knotTrim.position.set(Ld(1.115), KNEE - .14, 6.92); rg.add(knotTrim);
          const knot = new THREE.Mesh(new THREE.BoxGeometry(.065, .125, .125), holRed);
          knot.position.set(Ld(1.10), KNEE - .14, 6.92); rg.add(knot);
          // Twin-head red/green PAR floodlight fixture on garage soffit directly above garage door center (t043/t046!)
          B(1.24, 1.36, 6.84, 7.06, SOF - .03, SOF, iron);
          for (const [du, lensCol] of [[-.11, 0xb82222], [.11, 0x3b7a4a]]) {
            const can = new THREE.Mesh(new THREE.CylinderGeometry(.032, .044, .09, 10), iron);
            can.position.set(Ld(1.28), SOF - .07, 6.95 + du); can.rotation.z = .35; rg.add(can);
            const lens = new THREE.Mesh(new THREE.CircleGeometry(.038, 10), std(lensCol, .40, .15));
            lens.rotation.set(Math.PI / 2, .35, 0); lens.position.set(Ld(1.265), SOF - .112, 6.95 + du); rg.add(lens);
          }
        } else {
          for(const u of [4.3,6.1,7.9]) strand(u,u+1.8,.78,.065,hedgeDark);
          const ring=new THREE.Mesh(new THREE.TorusGeometry(.17,.042,6,20),hedgeMid);
          ring.rotation.y=Math.PI/2; ring.position.set(Ld(1.04),KNEE-.22,Wu(7)); rg.add(ring);
          const ringBow=new THREE.Mesh(new THREE.SphereGeometry(.055,8,6),holRed);
          ringBow.position.set(Ld(1.02),KNEE-.12,Wu(7)); rg.add(ringBow);
          // Giant colorful C9 Christmas bulb ornaments lined along Unit 1's iron railing (t018/t046!)
          const giantCols = [0xc82333, 0x1d5db0, 0x1e8a4c, 0xc82333, 0x1d5db0, 0x1e8a4c];
          [4.6, 5.5, 6.4, 7.4, 8.3, 9.2].forEach((u, idx) => {
            const b = new THREE.Mesh(new THREE.SphereGeometry(.085, 8, 6), std(giantCols[idx], .38, .12));
            b.scale.set(.85, 1.35, .85);
            b.position.set(Ld(1.36), KNEE + .32, Wu(u)); rg.add(b);
          });
          // Clipped square dark-green shrub on Unit 1's NE garage corner beside the plumeria (t046 bottom-right / t018!)
          const u1Bush = new THREE.Mesh(clipped, hedgeLeaves);
          u1Bush.position.set(Ld(.48), .44, Wu(9.18)); u1Bush.scale.set(.46, .42, .48); u1Bush.castShadow = u1Bush.receiveShadow = true; rg.add(u1Bush);
          // Lush ornamental fountain grass right at Unit 1's SW garage corner (t018 bottom-right!)
          const fg1 = new THREE.Mesh(blades, bladeMat);
          fg1.position.set(Ld(.12), .08, Wu(3.95)); fg1.scale.set(.88, .72, .88); fg1.castShadow = true; rg.add(fg1);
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
        balconySeats.push([sx,sz,{y:y0+floor+.44,f:[-r.nx,r.ny]}]);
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
        for(const [d,u,radius,base,finish] of [[1.64,4.48,.21,floor,iron],[1.63,5.10,.16,floor,iron],[1.61,9.59,.15,floor,deckRust],[2.73,3.29,.20,.04,deckRust]]){
          const h=radius*1.65;
          detail(new THREE.CylinderGeometry(radius,radius*.68,h,12),finish,d,u,base+h/2);
          const plant=detail(blades,bladeMat,d,u,base+h-.014);
          plant.rotation.y=d*2;
          plant.scale.set(radius*1.48,radius*1.75,radius*1.48);
          if(base===floor) deckBox(d-radius,d+radius,u-radius,u+radius,0,h,soilMat,true).visible=false;
          else rBox(Ld(d-radius),Ld(d+radius),u-radius,u+radius,base,base+h,null,true);
        }
        // Vertical cream rain downspout + bottom kick-out elbow & stucco utility panel on SW garage return (t043/t046!)
        B(1.48, 1.56, 9.78, 9.86, .12, SOF + .1, stuccoSand);
        const elbow = new THREE.Mesh(new THREE.BoxGeometry(.22, .08, .08), stuccoSand);
        elbow.position.set(Ld(1.42), .10, 9.82); elbow.rotation.z = .32; rg.add(elbow);
        B(.96, 1.38, 9.85, 9.91, .76, 1.48, stuccoSandCap);
        // Tall forked woody Plumeria / Dracaena in the narrow party-wall bed between #96 and Unit 1 + silvery dusty miller at base (t046/t018!)
        const dustyM = std(0x9bb0a8, .92);
        for (const [od, ou, rr] of [[.72, 10.16, .16], [.54, 10.36, .15], [.94, 10.30, .14]]) {
          const dm = new THREE.Mesh(clipped, dustyM);
          dm.position.set(Ld(od), rr + .01, ou); dm.scale.set(rr * 1.15, rr * 1.05, rr * 1.15); dm.castShadow = true; rg.add(dm);
        }
        const pBark = std(0x887e72, .90);
        const mainStem = detail(new THREE.CylinderGeometry(.024, .038, .92, 7), pBark, .92, 10.14, .46);
        mainStem.rotation.x = .06;
        for (const [angX, angZ, len, topD, topU, topY, sc] of [[-.26, .14, .74, .84, 10.02, 1.52, .44], [.28, -.10, .66, .98, 10.28, 1.44, .38], [.04, -.28, .58, 1.12, 10.16, 1.36, .34]]) {
          const br = detail(new THREE.CylinderGeometry(.016, .022, len, 6), pBark, (.92 + topD) / 2, (10.14 + topU) / 2, (.85 + topY) / 2);
          br.rotation.set(angX, 0, angZ);
          detail(blades, bladeMat, topD, topU, topY).scale.set(sc, sc * 1.05, sc);
        }
        deckBox(2.10,3.19,4.03,4.39,0,.35,cedar,true);
        for(const d of [2.28,2.62,2.98]) detail(new THREE.IcosahedronGeometry(.17,1),hedgeMid,d,4.20,floor+.38);
        // Dark-brown hanging railing planter box centered right over the red bow with tall red flower stems (t043/t046!)
        B(1.16, 1.36, 6.56, 7.26, RAIL - .19, RAIL - .01, bronzeFrame);
        detail(new THREE.SphereGeometry(.09, 7, 6), hedgeMid, 1.26, 6.76, RAIL + .02);
        detail(new THREE.SphereGeometry(.08, 7, 6), hedgeMid, 1.26, 7.08, RAIL + .03);
        const redStem = detail(new THREE.CylinderGeometry(.012, .016, .36, 6), hedgeDark, 1.26, 7.08, RAIL + .20);
        redStem.rotation.x = .08;
        for (const dy of [.28, .35, .41]) detail(new THREE.SphereGeometry(.036, 6, 5), holRed, 1.26, 7.09, RAIL + dy);
        deckBox(3.37,3.60,6.59,6.71,1.88,1.94,iron);
        detail(new THREE.CylinderGeometry(.115,.075,.23,6),warmLit,3.40,6.65,floor+1.76);
        detail(new THREE.ConeGeometry(.16,.12,6),iron,3.40,6.65,floor+1.93);
        deckBox(3.32,3.48,6.57,6.73,1.61,1.65,iron);
        for(const u of [4.41,4.94,5.47,6,6.53,7.06,7.59,8.12,8.65,9.18,9.71])
          detail(new THREE.SphereGeometry(.032,6,5),warmLit,1.33,u,RAIL-.08);
        // Subtle warm globe lights tucked along the deck eave fascia (t043/t046)
        for(const u of [4.5,5.1,5.7,6.3,6.9,7.5,8.1,8.7,9.3])
          detail(new THREE.SphereGeometry(.024,6,5),warmLit,3.12,u,roofZ(3)-.29);
      }
      // the front wall behind the deck (d 3.6) with the living-room slider (u 4.4..6.2) and the master slider (u 7.3..9.1), 2.1 m tall
      for (const [a, b] of [[4.0, 4.4], [6.2, 7.3], [9.1, 10]]) B2(3.6, 3.8, a, b, y2, roofZ(3.6), stuccoSand, true);
      // Dark-brown vertical wood trim pilasters framing the center wall between the two sliders (t043/t046!)
      B(3.56, 3.64, 6.20, 6.27, y2, roofZ(3.6) - .05, trimBr);
      B(3.56, 3.64, 7.23, 7.30, y2, roofZ(3.6) - .05, trimBr);
      for (const [a, b] of [[4.4, 6.2], [7.3, 9.1]]){
        const header=B2(3.6,3.8,a,b,y2+2.1,roofZ(3.6),stuccoSand);
        if(isHome && a===7.3) header.name='primary-slider-header';
        B(3.58, 3.66, a, a + .05, y2, y2 + 2.1, bronzeFrame); B(3.58, 3.66, b - .05, b, y2, y2 + 2.1, bronzeFrame); B(3.58, 3.66, a, b, y2 + 2.05, y2 + 2.1, bronzeFrame);
        const m = (a + b)/2;
        if (!isHome) B(3.57, 3.65, m - .025, m + .025, y2, y2 + 2.05, bronzeFrame);
        B2(3.62, 3.66, isHome ? m : a, b, y2, y2 + 2.05, isHome ? winGlassClear : winGlassExt, true);   // The moving panels are in mv-interior.
      }
      // the roof: one tile plane from the eave (d 3.0; d 4.0 behind the bay box) to the ridge at d 8, the back slope to d 9.5, a short
      // stucco step down to the flat roof, which runs back to the uphill row
      slab(3.0, 8.0, 0, .5, tileMat); slab(4.0, 8.0, .5, 4.0, tileMat); slab(3.0, 8.0, 4.0, 10, tileMat); slab(8.0, 9.5, 0, 10, tileMat);
      // Dark fascia under the red tile, running the length of the deck (0:46).
      B(2.97,3.10,4,9.88,roofZ(3)-.26,roofZ(3)-.045,doorTrim);
      B(9.4, 9.6, 0, 10, FLATH, roofZ(9.5), stuccoSand);
      const lid=B(9.5,dEnd,0,10,FLATH-.25,FLATH,stuccoSand);
      if(isHome){lid.name='roof-lid';lid.userData.noBatch=true;}
      B(3.5, 5.25, 2.0, 4.0, isHome ? 5.3 : 4.0, CHIMH, stuccoSand); B(3.45, 5.3, 1.95, 4.05, CHIMH, CHIMH + .12, stuccoSandCap);
      side(0); side(10);
      B(dEnd - .2, dEnd, 0, 10, isHome ? y2 : 0, FLATH, stuccoSand);
      // Neighbor's American flag flying at an angle from the NE end unit's front balcony (w0 === rowMin; clearly visible in t018, t024 & t030!)
      if (!isHome && w0 === rowMin) {
        const flagTex = canvasTex(128, 84, (ctx, w, h) => {
          for (let i = 0; i < 13; i++) { ctx.fillStyle = i % 2 ? '#f4f2ec' : '#b22234'; ctx.fillRect(0, i * (h / 13), w, h / 13 + 1); }
          ctx.fillStyle = '#3c3b6e'; ctx.fillRect(0, 0, w * .42, h * .54);
          ctx.fillStyle = '#fff';
          for (let r2 = 0; r2 < 5; r2++) for (let c2 = 0; c2 < 6; c2++) ctx.fillRect(4 + c2 * 8, 4 + r2 * 8, 2.5, 2.5);
        }, false);
        const pole = new THREE.Mesh(new THREE.CylinderGeometry(.016, .018, 1.65, 8), cream);
        pole.position.set(Ld(.72), RAIL + .30, Wu(4.9)); pole.rotation.z = .62; rg.add(pole);
        const flag = new THREE.Mesh(new THREE.PlaneGeometry(.95, .58), new THREE.MeshStandardMaterial({ map: flagTex, roughness: .85, side: THREE.DoubleSide }));
        flag.position.set(Ld(.32), RAIL + .43, Wu(4.9)); flag.rotation.y = .35; flag.rotation.z = -.25; flag.castShadow = true; rg.add(flag);
      }
      if (!isHome){ B(3.8, dEnd - .2, .1, 9.9, 0, FLATH - .25, stuccoSand); B(1.72, 3.6, 4.0, 9.9, 0, SOF, stuccoSand); }   // (the neighbours' insides: plain mass)
    };
    for(let w=rowMin;w<rowMax;w+=W){
      finShell(w,(w/W)%2!==0,w===0);
      yield;
    }

    if(foliage.length){
      const leafy=canvasTex(128,128,x=>{
        const R=mulberry(7231),palette=['#3b6132','#56824b','#85a852','#578040','#638c59','#a0ac61'];
        for(let j=0;j<9;j++){
          const a=(R()-.5)*2.2, h=40+R()*79;
          x.strokeStyle='#625532';x.lineWidth=2;x.beginPath();x.moveTo(64,128);
          x.lineTo(64+Math.sin(a)*h,128-Math.cos(a)*h);x.stroke();
          for(let n=1;n<=6;n++){
            const d=n*h/6, sign=n%2?1:-1, k=a+sign*.81;
            x.fillStyle=palette[Math.floor(R()*palette.length)];
            x.beginPath();x.ellipse(64+d*Math.sin(a)+sign*7,128-d*Math.cos(a),5+R()*3,11+R()*7,k,0,TAU);x.fill();
          }
        }
      },false);
      const geo=new THREE.BufferGeometry();
      for(const [attr,data,n] of [['position',foliage,3],['normal',norm,3],['color',tints,3],['uv',twigUV,2]])
        geo.setAttribute(attr,new THREE.Float32BufferAttribute(data,n));
      const mat=new THREE.MeshLambertMaterial({map:leafy,vertexColors:true,side:THREE.DoubleSide,alphaTest:.44});
      mat.onBeforeCompile=sh=>{sh.fragmentShader=sh.fragmentShader.replace('#include <normal_fragment_begin>',
        '#include <normal_fragment_begin>\nnormal *= faceDirection;');};
      const leaves=new THREE.Mesh(geo,mat);
      leaves.receiveShadow=leaves.castShadow=leaves.userData.noCollide=true;
      rg.add(leaves);
    }

    // === 4C. THE UPHILL ROW behind (lidar: d 17.5..29, roofs 10..16 m above street on hillside;
    // t046 clearly shows stepped clerestory pop-ups with diagonal-mullion trapezoidal windows, dark-fascia terracotta eaves,
    // blue sky notches between them, tall cream chimneys & a palm trunk rising on the right!)
    // Continuous blank stucco base wall up to y = 10.6 keeps #96's courtyard enclosed with blank stucco while letting sky show between upper clerestories!
    rBox(17.5 - 1.4, 28.5 - 1.4, rowMin - 4, 0, -.6, 10.6, stuccoSand);
    rBox(18.5 - 1.4, 28.5 - 1.4, 0, 10, -.6, 10.6, stuccoSand);
    rBox(17.5 - 1.4, 28.5 - 1.4, W, rowMax + 4, -.6, 10.6, stuccoSand);
    // Custom angled/trapezoidal clerestory window texture with iconic sloping diagonal vaulted mullion (t046.jpg!)
    const clerestoryTex = canvasTex(256, 192, (ctx, w, h) => {
      ctx.fillStyle = '#f2ecdc'; ctx.fillRect(0, 0, w, h);
      const gl = ctx.createLinearGradient(0, 0, 0, h);
      gl.addColorStop(0, '#3a4a5a'); gl.addColorStop(.55, '#596e80'); gl.addColorStop(1, '#7c90a0');
      ctx.fillStyle = gl; ctx.fillRect(10, 10, w - 20, h - 20);
      // Warm interior ceiling glow in upper corner behind glass
      ctx.fillStyle = 'rgba(218,196,168,0.45)';
      ctx.beginPath(); ctx.moveTo(10, 10); ctx.lineTo(w * .70, 10); ctx.lineTo(10, h * .78); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = '#342c28'; ctx.lineWidth = 10;
      ctx.strokeRect(8, 8, w - 16, h - 16);
      // Vertical divider between wide trapezoidal left bay and narrow right window + horizontal transom
      ctx.beginPath(); ctx.moveTo(w * .72, 8); ctx.lineTo(w * .72, h - 8); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(w * .72, h * .46); ctx.lineTo(w - 8, h * .46); ctx.stroke();
      // Iconic diagonal vaulted mullion sloping across left bay (t046!)
      ctx.lineWidth = 8;
      ctx.beginPath(); ctx.moveTo(10, h * .82); ctx.lineTo(w * .72, h * .34); ctx.stroke();
    }, false);
    const clerestoryMat = new THREE.MeshStandardMaterial({ map: clerestoryTex, roughness: .28, metalness: .22 });
    const addUphillClerestory = (wA, wB, xFront, hFront, hBack, opts = {}) => {
      const xBack = 27.1;
      addShedBlock(xFront, xBack, wA, wB, 10.4, hFront, hBack, { chimney: opts.chimney, chimneyW: opts.chimneyW });
      // Crisp dark brown eave fascia under terracotta tile overhang (t046!)
      rBox(xFront - .58, xFront - .38, wA - .42, wB + .42, hFront - .22, hFront + .04, doorTrim);
      // Angled/trapezoidal dark-framed clerestory window peeking above our terracotta roof ridge (t046!)
      const winW = Math.min(wB - wA - .5, opts.winW || 2.8), wMid = (wA + wB) / 2;
      const winH = Math.min(2.6, hFront - 11.1);
      const wm = new THREE.Mesh(new THREE.PlaneGeometry(winW, winH), clerestoryMat);
      wm.rotation.y = -Math.PI / 2;
      wm.position.set(xFront - .04, hFront - winH / 2 - .28, wMid);
      rg.add(wm);
      // Optional sloping left stucco gable wing climbing up to the clerestory (t046 right pop-up!)
      if (opts.slopeWingW) {
        const w0 = wA - opts.slopeWingW, sh = new THREE.Shape();
        sh.moveTo(-wA, 10.4); sh.lineTo(-w0, 10.4); sh.lineTo(-wA, hFront - .1); sh.closePath();
        const wing = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: 4.5, bevelEnabled: false }), stuccoWall);
        wing.rotation.y = Math.PI / 2; wing.position.set(xFront, 0, 0); wing.castShadow = wing.receiveShadow = true; rg.add(wing);
      }
    };
    // Exact t046 uphill skyline behind #96 & neighbors (open blue sky notches at w 6.2..8.6!)
    addUphillClerestory(3.1, 6.2, 17.1, 13.7, 12.1, { winW: 2.3 });
    addUphillClerestory(9.6, 13.4, 17.1, 14.1, 12.4, { winW: 3.1, slopeWingW: 1.5, chimney: .22, chimneyW: .88 });
    addUphillClerestory(-6.2, -2.6, 16.1, 13.8, 12.2, { winW: 2.6, chimney: .25, chimneyW: .25 });
    addUphillClerestory(-19.5, -14.8, 16.1, 14.0, 12.3, { winW: 3.0, chimney: .25, chimneyW: .75 });
    addUphillClerestory(-33.0, -28.0, 16.1, 13.9, 12.2, { winW: 2.9, chimney: .25, chimneyW: .30 });
    addUphillClerestory(16.6, 21.4, 16.1, 13.8, 12.2, { winW: 2.8 });
    // Tall slender fan palm rising behind the right uphill chimney (clearly visible upper-right edge of t046!)
    {
      const pTr = new THREE.Mesh(new THREE.CylinderGeometry(.15, .24, 18.5, 7), palmTrunk);
      pTr.position.set(19.2, 9.25, 15.2); pTr.rotation.x = .03; pTr.castShadow = true; rg.add(pTr);
      const pCr = new THREE.Mesh(fronds, bladeMat);
      pCr.position.set(19.2, 18.4, 15.7); pCr.scale.setScalar(2.15); rg.add(pCr);
    }

    // The public model ends at the front door. Keep sealed collision maps
    // for both levels, including the garage, windows and balcony.
    const leaf=rg.getObjectByName('front-door');
    leaf.traverse(o=>o.userData.noBatch=true);
    const openBounds=api.MVCamera?.build(THREE,rg) || [];
    const openPose={angle:leaf.rotation.y,x:leaf.position.x,z:leaf.position.z};
    leaf.rotation.y=Math.PI/2;
    leaf.position.set(1.69,0,1.7+doorWidth);
    const floors=[r.grid,r.grid2];
    const copy=g=>({...g,top:g.top.slice()});
    r.grid=copy(r.grid);r.grid2=copy(r.grid2);
    markSolid(r.grid,1.66,D,0,W,4.5);
    markSolid(r.grid,.10,1.67,4,W,4.5);
    r.grid2.top.fill(4.5);
    // A backing behind the glass hides the empty shell, including the
    // opening occupied by the sliding doors once the interior is mounted.
    const shade=addBox(rg,13.85,2.84,9.85,9.22,y2+1.36,5,winGlassExt);
    shade.name='closed-blinds';shade.userData.noBatch=true;
    r.homeGroup=rg;
    r.cameraBounds=api.MVCamera?.build(THREE,rg);
    rg.entry={leaf,openPose,openBounds,shade,lid:rg.getObjectByName('roof-lid'),balconySeats,
      closed:{grid:r.grid,grid2:r.grid2,cameraBounds:r.cameraBounds},locked:true,
      floors:()=>floors.map(copy),
      materials:{steel,holRed,iron,cedar,warmLit,oak,concrete,stuccoSand,winGlassClear,hedgeMid,hedgeDark,deckRust,P3r,trimBr,glass,hedgeLight,addBox,bronzeFrame}};
    // Build the movable panels after both static camera surveys. The
    // garage remains locked until the same visit as the front door binds it.
    if(createGarageDoor){
      const garage=rg.entry.garage=createGarageDoor(THREE,rg,{
        d:.153,w:7,width:4.916,height:2.13,rideDepth:5.1,material:garageMat,
        camera:api.MVCamera,locked:()=>rg.entry.locked
      });
      openBounds.push(...garage.bounds);
      r.cameraBounds?.push(...garage.bounds);
    }
    grp.add(rg);
  }

  yield;
  // 5. BOTANICAL TREES & PALMS (matched to mv_sv_tight_bldg.jpg & mv_sat_z20.png: solitary tall fan palm in front of SW gable, golden sycamore at gate, pink Crape Myrtles at SW corner of 27826!)
  addPalm(58, -135, 17.5, .02);   // THE iconic solitary tall Mexican fan palm right against the SW cedar window slot!
  for (const [px, py, H] of [
    [96, -136, 14.5], [140, -68, 14.0], [225, 18, 13.0], [252, 14, 13.5], [6, 36, 14.0], [32, 62, 13.0]
  ]) addPalm(px, py, H);
  // Pink-flowering Crape Myrtles set cleanly on the SW landscaped hillside (clear of the crosswalk & street sightline!)
  addTree(43.5, -125.5, 1.05, crapePink); addTree(46.0, -123.0, .98, crapePink);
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
