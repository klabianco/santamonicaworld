// Starbase Environment Module (Iterations 2, 3, 15):
// - Crushed-limestone Orbital Launch Site concrete apron & earthen grassy blast berms (from 2026 satellite + sb_real_pad1.jpg)
// - South Bay tidal mudflats & brackish lagoon pools + coastal dune scrub & sea-oats grass clumps
// - Highway 4 double-yellow markings, gravel verges, TxDOT road signs, utility poles + sagging cables, guardrails, jersey barriers
// - SpaceX perimeter chain-link fence, Launch Roadblock Gate + flashing amber LED sign
// - NSF / Media tripod viewing spot, parked SpaceX crew vehicles, Boca Chica Village bungalows/Airstreams, & Boca Chica Beach surf!

function makeLimestoneTex(canvasTex) {
  return canvasTex(256, 256, (x, w, h) => {
    x.fillStyle = '#bfb9ac'; x.fillRect(0, 0, w, h);
    let s = 1337;
    const rnd = () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
    for (let i = 0; i < 1600; i++) {
      const gx = rnd() * w, gy = rnd() * h, r = 1 + rnd() * 2.5;
      const v = 165 + Math.floor(rnd() * 52);
      x.fillStyle = `rgb(${v},${v - 4},${v - 12})`;
      x.fillRect(gx, gy, r, r);
    }
    // Subtle expansion joints & tire tracks
    x.strokeStyle = 'rgba(90,84,74,.18)'; x.lineWidth = 2;
    for (let p = 0; p < w; p += 64) {
      x.beginPath(); x.moveTo(p, 0); x.lineTo(p, h); x.stroke();
      x.beginPath(); x.moveTo(0, p); x.lineTo(w, p); x.stroke();
    }
  }, true);
}

function makeBermTex(canvasTex) {
  return canvasTex(256, 128, (x, w, h) => {
    const g = x.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, '#9c8e6b');
    g.addColorStop(.55, '#b8a982');
    g.addColorStop(1, '#7a7052');
    x.fillStyle = g; x.fillRect(0, 0, w, h);
    let s = 4242;
    const rnd = () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
    for (let i = 0; i < 650; i++) {
      x.fillStyle = rnd() > .45 ? 'rgba(84,96,52,.45)' : 'rgba(186,170,136,.35)';
      x.fillRect(rnd() * w, rnd() * h, 2 + rnd() * 6, 2 + rnd() * 4);
    }
  }, true);
}

function makeChainLinkTex(canvasTex) {
  return canvasTex(128, 128, (x, w, h) => {
    x.clearRect(0, 0, w, h);
    x.strokeStyle = 'rgba(150,160,170,.72)';
    x.lineWidth = 2;
    for (let i = -h; i < w + h; i += 14) {
      x.beginPath(); x.moveTo(i, 0); x.lineTo(i + h, h); x.stroke();
      x.beginPath(); x.moveTo(i + h, 0); x.lineTo(i, h); x.stroke();
    }
  }, true);
}

function buildPalmTree(THREE, trunkMat, frondMat, height = 7.5) {
  const g = new THREE.Group();
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(.16, .28, height, 7), trunkMat);
  trunk.position.y = height / 2; g.add(trunk);
  const fGeo = new THREE.ConeGeometry(.48, 3.2, 5);
  fGeo.scale(1, 1, .22);
  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * Math.PI * 2;
    const fr = new THREE.Mesh(fGeo, frondMat);
    fr.position.set(Math.cos(a) * 1.15, height - .2, Math.sin(a) * 1.15);
    fr.rotation.z = -1.15;
    fr.rotation.y = -a;
    g.add(fr);
  }
  return g;
}

export function buildEnvironment(pk, root, W3, api, mats, Z0) {
  const { THREE, std, canvasTex, mulberry, packGround } = api;
  const P = (x, y, z = 0) => W3(x, y, Z0 + z);
  const R = mulberry(259972);

  // -------------------------------------------------------------------------
  // 1. CRUSHED-LIMESTONE LAUNCH PAD APRON & GRASSY EARTHEN BLAST BERMS
  //    (Grounded directly in 2026 Airbus/Maxar satellite + sb_real_pad1.jpg!)
  // -------------------------------------------------------------------------
  const limeTex = makeLimestoneTex(canvasTex);
  limeTex.repeat.set(16, 12);
  const limeMat = new THREE.MeshStandardMaterial({ map: limeTex, roughness: .92, metalness: .04 });
  const padApron = new THREE.Mesh(new THREE.PlaneGeometry(235, 148), limeMat);
  padApron.rotation.x = -Math.PI / 2;
  padApron.position.set(...P(44, 48, .05));
  root.add(padApron);

  // Grassy/sandy earthen blast berm wall along south edge of Orbital Launch Site (visible in sb_real_pad1.jpg!)
  const bermTex = makeBermTex(canvasTex);
  bermTex.repeat.set(10, 1);
  const bermMat = new THREE.MeshStandardMaterial({ map: bermTex, roughness: .95 });
  const bermShape = new THREE.Shape();
  bermShape.moveTo(-4.8, 0); bermShape.lineTo(-1.8, 3.1); bermShape.lineTo(1.8, 3.1); bermShape.lineTo(4.8, 0); bermShape.closePath();
  for (const [bx, by, len, ry] of [[-12, -14, 72, .16], [78, 12, 86, .34]]) {
    const bGeo = new THREE.ExtrudeGeometry(bermShape, { depth: len, bevelEnabled: false });
    bGeo.rotateY(Math.PI / 2);
    bGeo.translate(-len / 2, 0, 0);
    const berm = new THREE.Mesh(bGeo, bermMat);
    berm.position.set(...P(bx, by, 0));
    berm.rotation.y = ry;
    root.add(berm);
  }

  // -------------------------------------------------------------------------
  // 2. SOUTH BAY TIDAL MUDFLATS & BRACKISH LAGOON POOLS (2026 Satellite!)
  // -------------------------------------------------------------------------
  const lagoonMat = new THREE.MeshStandardMaterial({ color: 0x3b6968, roughness: .22, metalness: .35, transparent: true, opacity: .82 });
  const mudMat = std(0x8a826c, .96, 0);
  for (const [lx, ly, rx, ry] of [[-155, 178, 130, 58], [28, 195, 120, 52], [-185, -195, 110, 44], [35, -182, 115, 42]]) {
    const mud = new THREE.Mesh(new THREE.CircleGeometry(1, 22), mudMat);
    mud.scale.set(rx * 1.18, ry * 1.18, 1);
    mud.rotation.x = -Math.PI / 2;
    mud.position.set(...W3(lx, ly, 1.38));
    root.add(mud);
    const pool = new THREE.Mesh(new THREE.CircleGeometry(1, 20), lagoonMat);
    pool.scale.set(rx, ry, 1);
    pool.rotation.x = -Math.PI / 2;
    pool.position.set(...W3(lx, ly, 1.44));
    root.add(pool);
  }

  // -------------------------------------------------------------------------
  // 3. HIGHWAY 4 CORRIDOR: DOUBLE-YELLOW LINES, UTILITY POLES + CABLES,
  //    TxDOT SIGNS, GUARDRAILS, JERSEY BARRIERS & PERIMETER CHAIN-LINK FENCE
  // -------------------------------------------------------------------------
  const hwyPts = [[-280, -142], [-200, -116], [-115, -90], [-40, -68], [60, -45], [140, -25], [190, -14]];
  const yLineMat = new THREE.MeshBasicMaterial({ color: 0xfacc15 });
  const wLineMat = new THREE.MeshBasicMaterial({ color: 0xe5e7eb });
  const gravelMat = std(0x9a9486, .96, 0);
  const poleWoodMat = std(0x5c4632, .92, 0);
  const wireMat = new THREE.LineBasicMaterial({ color: 0x1e242b });
  const poleTopsA = [], poleTopsB = [];

  for (let i = 0; i < hwyPts.length - 1; i++) {
    const [x0, y0] = hwyPts[i], [x1, y1] = hwyPts[i + 1];
    const len = Math.hypot(x1 - x0, y1 - y0), ang = Math.atan2(y1 - y0, x1 - x0);
    const mx = (x0 + x1) / 2, my = (y0 + y1) / 2, mh = packGround(pk, mx, my);
    const segG = new THREE.Group();
    segG.position.set(...W3(mx, my, mh + .07));
    segG.rotation.y = ang;
    // Gravel highway shoulders outside asphalt
    for (const sgn of [-1, 1]) {
      const sh = new THREE.Mesh(new THREE.PlaneGeometry(len, 2.2), gravelMat);
      sh.rotation.x = -Math.PI / 2; sh.position.set(0, -.03, sgn * 5.8); segG.add(sh);
    }
    // Crisp double-yellow centerlines + white edge lines
    for (const off of [-.18, .18]) {
      const yl = new THREE.Mesh(new THREE.PlaneGeometry(len, .14), yLineMat);
      yl.rotation.x = -Math.PI / 2; yl.position.z = off; segG.add(yl);
    }
    for (const off of [-4.4, 4.4]) {
      const wl = new THREE.Mesh(new THREE.PlaneGeometry(len, .16), wLineMat);
      wl.rotation.x = -Math.PI / 2; wl.position.z = off; segG.add(wl);
    }
    root.add(segG);
  }

  // Coastal Wooden Utility Power Poles + Crossarms + Sagging Overhead Cables along south shoulder of Hwy 4 (clear of Mechazilla sightline!)
  const poleCoords = [[-255, -158], [-200, -142], [-145, -128], [-90, -110], [-35, -92], [20, -78], [75, -64], [130, -50]];
  for (const [px, py] of poleCoords) {
    const ph = packGround(pk, px, py);
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(.11, .16, 7.4, 7), poleWoodMat);
    pole.position.set(...W3(px, py, ph + 3.7)); root.add(pole);
    const cross = new THREE.Mesh(new THREE.BoxGeometry(.15, .15, 2.2), poleWoodMat);
    cross.position.set(...W3(px, py, ph + 6.9)); cross.rotation.y = .26; root.add(cross);
    const [wx, wy, wz] = W3(px, py, ph + 6.95);
    poleTopsA.push(new THREE.Vector3(wx - .22, wy, wz - .85));
    poleTopsB.push(new THREE.Vector3(wx + .22, wy, wz + .85));
  }
  for (const pts of [poleTopsA, poleTopsB]) {
    for (let i = 0; i < pts.length - 1; i++) {
      const a = pts[i], b = pts[i + 1], mid = a.clone().lerp(b, .5);
      mid.y -= 1.05; // realistic catenary cable sag!
      const curve = new THREE.QuadraticBezierCurve3(a, mid, b);
      root.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(curve.getPoints(8)), wireMat));
    }
  }

  // Texas TxDOT Green Highway Signs along Highway 4!
  const makeRoadSign = (line1, line2, bg = '#065f46', fg = '#ffffff') => canvasTex(320, 140, (x, w, h) => {
    x.fillStyle = bg; x.fillRect(0, 0, w, h);
    x.strokeStyle = fg; x.lineWidth = 6; x.strokeRect(8, 8, w - 16, h - 16);
    x.fillStyle = fg; x.font = '900 32px Arial, sans-serif'; x.textAlign = 'center';
    x.fillText(line1, w / 2, 58);
    x.font = '800 24px Arial, sans-serif';
    x.fillText(line2, w / 2, 104);
  }, false);

  const roadSigns = [
    { x: -102, y: -96, ry: -1.1, t: makeRoadSign('STATE HWY 4', 'BOCA CHICA BLVD') },
    { x: 48, y: -56, ry: -1.25, t: makeRoadSign('BOCA CHICA BEACH', '0.5 MI  →') },
    { x: -72, y: -70, ry: -.85, t: makeRoadSign('SPACEFLIGHT', 'ACTIVITIES AREA', '#facc15', '#111827') },
  ];
  for (const rs of roadSigns) {
    const sh = packGround(pk, rs.x, rs.y);
    const sg = new THREE.Group();
    sg.position.set(...W3(rs.x, rs.y, sh));
    sg.rotation.y = rs.ry;
    for (const px of [-.8, .8]) {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(.045, .045, 2.8, 6), mats.darkSteel);
      post.position.set(px, 1.4, 0); sg.add(post);
    }
    const board = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 1.15), new THREE.MeshBasicMaterial({ map: rs.t, side: THREE.DoubleSide }));
    board.position.set(0, 2.35, 0); sg.add(board);
    root.add(sg);
  }

  // SpaceX Orbital Launch Site Perimeter Chain-Link Security Fence + Concrete Jersey Barriers!
  const fenceTex = makeChainLinkTex(canvasTex);
  fenceTex.repeat.set(36, 1);
  const fenceMat = new THREE.MeshBasicMaterial({ map: fenceTex, transparent: true, side: THREE.DoubleSide, depthWrite: false });
  const fenceSegs = [
    [-74, -22, 62, .16],
    [22, -4, 96, .26],
  ];
  for (const [fx, fy, flen, fry] of fenceSegs) {
    const fg = new THREE.Group();
    fg.position.set(...P(fx, fy, 0)); fg.rotation.y = fry;
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(flen, 2.6), fenceMat);
    mesh.position.y = 1.3; fg.add(mesh);
    const topRail = new THREE.Mesh(new THREE.BoxGeometry(flen, .08, .08), mats.towerSteel);
    topRail.position.y = 2.62; fg.add(topRail);
    for (let px = -flen / 2; px <= flen / 2; px += 6) {
      const fp = new THREE.Mesh(new THREE.CylinderGeometry(.04, .04, 2.9, 6), mats.towerSteel);
      fp.position.set(px, 1.45, 0); fg.add(fp);
    }
    root.add(fg);
  }
  // Concrete jersey barriers lining the Orbital Launch Site entrance shoulder
  for (let i = 0; i < 10; i++) {
    const jb = new THREE.Mesh(new THREE.BoxGeometry(3.2, .95, .65), mats.concreteMat);
    jb.position.set(...P(-62 + i * 3.8, -56 + i * .92, .47));
    jb.rotation.y = .24;
    root.add(jb);
  }

  // Launch Hazard Roadblock Gate & Flashing Amber LED Board along Highway 4
  const gateRoadG = new THREE.Group();
  gateRoadG.position.set(...P(-46, -63, 0));
  gateRoadG.rotation.y = .28;
  const gPillar = new THREE.Mesh(new THREE.BoxGeometry(.7, 1.6, .7), mats.yellowMat);
  gPillar.position.set(0, .8, 0); gateRoadG.add(gPillar);
  const barPiv = new THREE.Group();
  barPiv.position.set(0, 1.35, 0);
  const barMesh = new THREE.Mesh(new THREE.BoxGeometry(7.2, .16, .12), mats.redMat);
  barMesh.position.set(3.6, 0, 0); barPiv.add(barMesh);
  for (const sx of [1.2, 3.0, 4.8, 6.4]) {
    const st = new THREE.Mesh(new THREE.BoxGeometry(.55, .17, .14), mats.whiteTankMat);
    st.position.set(sx, 0, 0); barPiv.add(st);
  }
  barPiv.rotation.z = 1.32;
  gateRoadG.add(barPiv);
  const ledStand = new THREE.Mesh(new THREE.BoxGeometry(.35, 3.8, .35), mats.darkSteel);
  ledStand.position.set(-2.4, 1.9, -1.6); gateRoadG.add(ledStand);
  const ledIdleTex = canvasTex(384, 160, (x, w, h) => {
    x.fillStyle = '#0c0e12'; x.fillRect(0, 0, w, h);
    x.strokeStyle = '#334155'; x.lineWidth = 6; x.strokeRect(4, 4, w - 8, h - 8);
    x.fillStyle = '#38bdf8'; x.font = '900 32px monospace'; x.textAlign = 'center';
    x.fillText('STARBASE · TX', w / 2, 62);
    x.fillStyle = '#facc15'; x.font = '800 24px monospace';
    x.fillText('HWY 4 OPEN TO BEACH', w / 2, 114);
  }, false);
  const ledWarnTex = canvasTex(384, 160, (x, w, h) => {
    x.fillStyle = '#140800'; x.fillRect(0, 0, w, h);
    x.strokeStyle = '#f97316'; x.lineWidth = 8; x.strokeRect(4, 4, w - 8, h - 8);
    x.fillStyle = '#fb923c'; x.font = '900 34px monospace'; x.textAlign = 'center';
    x.fillText('ROAD CLOSED', w / 2, 62);
    x.fillStyle = '#fef08a'; x.font = '900 24px monospace';
    x.fillText('STARSHIP LAUNCH AREA', w / 2, 114);
  }, false);
  const ledIdle = new THREE.Mesh(new THREE.PlaneGeometry(4.4, 1.85), new THREE.MeshBasicMaterial({ map: ledIdleTex, side: THREE.DoubleSide }));
  ledIdle.position.set(-2.4, 3.9, -1.35); ledIdle.rotation.y = -.95; gateRoadG.add(ledIdle);
  const ledWarn = new THREE.Mesh(new THREE.PlaneGeometry(4.4, 1.85), new THREE.MeshBasicMaterial({ map: ledWarnTex, side: THREE.DoubleSide }));
  ledWarn.position.set(-2.4, 3.9, -1.35); ledWarn.rotation.y = -.95; ledWarn.visible = false; gateRoadG.add(ledWarn);
  root.add(gateRoadG);

  // -------------------------------------------------------------------------
  // 4. NSF / MEDIA LAUNCH-VIEWING TRIPODS & SPACEFLIGHT SPECTATOR STRIP
  // -------------------------------------------------------------------------
  const mediaG = new THREE.Group();
  mediaG.position.set(...P(-88, -104, 0));
  // 3 live-stream telephoto camera tripods aimed straight at Mechazilla Pad A!
  for (const [tx, tz] of [[-2.5, 0], [0, -.6], [2.4, .2]]) {
    for (let l = 0; l < 3; l++) {
      const a = (l / 3) * Math.PI * 2;
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(.02, .02, 1.55, 5), mats.blackMat);
      leg.position.set(tx + Math.cos(a) * .28, .72, tz + Math.sin(a) * .28);
      leg.rotation.z = Math.cos(a) * .28; leg.rotation.x = -Math.sin(a) * .28;
      mediaG.add(leg);
    }
    const cam = new THREE.Mesh(new THREE.CylinderGeometry(.09, .08, .55, 8), mats.whiteTankMat);
    cam.rotation.z = Math.PI / 2; cam.rotation.y = .75;
    cam.position.set(tx, 1.52, tz); mediaG.add(cam);
  }
  // White portable solar battery box + folding spectator chairs
  const sol = new THREE.Mesh(new THREE.BoxGeometry(1.1, .6, .7), mats.darkGlass);
  sol.position.set(4.2, .3, .4); sol.rotation.x = -.4; mediaG.add(sol);
  root.add(mediaG);

  // -------------------------------------------------------------------------
  // 5. BOCA CHICA VILLAGE ("STARBASE VILLAGE") — PALMS, AIRSTREAMS & BUNGALOWS
  // -------------------------------------------------------------------------
  const trunkMat = std(0x6e5842, .92, 0);
  const frondMat = std(0x3a6432, .85, 0);
  const villageG = new THREE.Group();
  villageG.position.set(...P(-215, -168, 0));
  for (let i = 0; i < 4; i++) {
    // Sleek silver SpaceX employee Airstream trailers!
    const air = new THREE.Mesh(new THREE.CylinderGeometry(1.3, 1.3, 7.6, 12), mats.steelMat);
    air.rotation.z = Math.PI / 2; air.scale.set(1, 1, .92);
    air.position.set(i * 12, 1.45, (i % 2) * 5); villageG.add(air);
    const palm = buildPalmTree(THREE, trunkMat, frondMat, 6.2 + (i % 2) * 1.4);
    palm.position.set(i * 12 + 4.5, 0, -3.5); villageG.add(palm);
  }
  // Modern dark-trimmed Starbase employee bungalows
  for (const [hx, hz] of [[-18, -14], [4, -18], [26, -15]]) {
    const house = new THREE.Mesh(new THREE.BoxGeometry(11, 4.2, 8.5), mats.whiteTankMat);
    house.position.set(hx, 2.1, hz); villageG.add(house);
    const roof = new THREE.Mesh(new THREE.BoxGeometry(11.8, .45, 9.2), mats.blackMat);
    roof.position.set(hx, 4.35, hz); villageG.add(roof);
  }
  root.add(villageG);

  // Row of young Texas Palm Trees + Lush Green Lawn Strip strictly along Starfactory West (April 2025 Street View — clear of Rocket Garden!)
  const lawn = new THREE.Mesh(new THREE.PlaneGeometry(118, 12), std(0x4d6b34, .95, 0));
  lawn.rotation.x = -Math.PI / 2;
  lawn.position.set(...P(-272, -124, .06));
  lawn.rotation.z = .27;
  root.add(lawn);
  for (let i = 0; i < 7; i++) {
    const px = -318 + i * 15, py = -134 + i * 4.0;
    const pt = buildPalmTree(THREE, trunkMat, frondMat, 4.8 + (i % 3) * .5);
    pt.position.set(...P(px, py, 0));
    root.add(pt);
  }

  // -------------------------------------------------------------------------
  // 6. BOCA CHICA BEACH & SPARKLING GULF OF MEXICO SHORELINE (East, x > 165)
  // -------------------------------------------------------------------------
  const beachG = new THREE.Group();
  beachG.position.set(...P(176, -12, 0));
  beachG.rotation.y = -Math.PI / 2 + .22;
  const beachSignTex = canvasTex(320, 160, (x, w, h) => {
    x.fillStyle = '#422006'; x.fillRect(0, 0, w, h);
    x.strokeStyle = '#fde68a'; x.lineWidth = 6; x.strokeRect(8, 8, w - 16, h - 16);
    x.fillStyle = '#fef3c7'; x.font = '900 28px Arial, sans-serif'; x.textAlign = 'center';
    x.fillText('BOCA CHICA BEACH', w / 2, 62);
    x.fillStyle = '#7dd3fc'; x.font = '700 22px Arial, sans-serif';
    x.fillText('GULF OF MEXICO · TX', w / 2, 108);
  }, false);
  for (const bx of [-1.2, 1.2]) {
    const bp = new THREE.Mesh(new THREE.CylinderGeometry(.09, .09, 2.4, 8), mats.woodMat);
    bp.position.set(bx, 1.2, 0); beachG.add(bp);
  }
  const bBoard = new THREE.Mesh(new THREE.BoxGeometry(3.2, 1.6, .16), new THREE.MeshBasicMaterial({ map: beachSignTex }));
  bBoard.position.set(0, 2.0, 0); beachG.add(bBoard);
  // Wooden beach-access bollards neatly along the North & South sand dune edges (leaving Highway 4 100% open to drive onto the sand!)
  for (let i = -6; i <= 6; i++) {
    if (Math.abs(i) < 3) continue;
    const bol = new THREE.Mesh(new THREE.CylinderGeometry(.11, .12, 1.15, 7), mats.woodMat);
    bol.position.set(i * 4.2, .55, -2.5); beachG.add(bol);
  }
  root.add(beachG);

  const gulfPlane = new THREE.Mesh(
    new THREE.PlaneGeometry(240, 860),
    new THREE.MeshStandardMaterial({ color: 0x0e7490, roughness: .18, metalness: .35, polygonOffset: true, polygonOffsetFactor: -2 })
  );
  gulfPlane.rotation.x = -Math.PI / 2;
  gulfPlane.position.set(...W3(322, 0, 0.85));
  root.add(gulfPlane);

  const surfStrips = [];
  for (let i = 0; i < 3; i++) {
    const surf = new THREE.Mesh(
      new THREE.PlaneGeometry(5.5 - i * 1.1, 800),
      new THREE.MeshBasicMaterial({ color: 0xe0f7ff, transparent: true, opacity: .45 - i * .1, depthWrite: false })
    );
    surf.rotation.x = -Math.PI / 2;
    surf.position.set(...W3(204 + i * 7, 0, 0.96 + i * .02));
    surf.userData = { baseX: 204 + i * 7, ph: i * 2.1 };
    root.add(surf); surfStrips.push(surf);
  }

  // -------------------------------------------------------------------------
  // 7. DENSE BOCA CHICA COASTAL SCRUB BRUSH & SEA-OATS DUNE GRASS TUFTS
  // -------------------------------------------------------------------------
  const scrubCols = [0x4c5434, 0x5c5838, 0x3f4c2c, 0x6c6240, 0x7d7648];
  const scrubMats = scrubCols.map(c => std(c, .95, 0));
  const scrubGeo = new THREE.DodecahedronGeometry(1.0, 0);
  const tuftGeo = new THREE.ConeGeometry(.55, 1.45, 5);
  for (let i = 0; i < 210; i++) {
    const sx = -245 + R() * 435, sy = -225 + R() * 440;
    if (sx > -78 && sx < 168 && sy > -24 && sy < 126) continue;
    if (sx > -295 && sx < -58 && sy > -140 && sy < -18) continue;
    if (Math.abs(sy - (-68 + (sx + 40) * 0.25)) < 17) continue;
    const sh = packGround(pk, sx, sy);
    if (sh < 1.55) continue;
    const isTuft = i % 3 === 0;
    const m = new THREE.Mesh(isTuft ? tuftGeo : scrubGeo, scrubMats[i % scrubMats.length]);
    const sc = .6 + R() * 1.45;
    if (isTuft) {
      m.scale.set(sc * .9, sc * .85, sc * .9);
      m.position.set(...W3(sx, sy, sh + sc * .55));
    } else {
      m.scale.set(sc * 1.4, sc * .52, sc * 1.3);
      m.position.set(...W3(sx, sy, sh + sc * .22));
    }
    root.add(m);
  }

  return { gateBar: barPiv, ledIdle, ledWarn, surfStrips };
}
