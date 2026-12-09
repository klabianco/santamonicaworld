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
  // Slightly curved fibrous ringed palm trunk (2 tapered segments)
  const t1 = new THREE.Mesh(new THREE.CylinderGeometry(.19, .27, height * .55, 8), trunkMat);
  t1.position.y = height * .275; g.add(t1);
  const t2 = new THREE.Mesh(new THREE.CylinderGeometry(.14, .19, height * .48, 8), trunkMat);
  t2.position.set(.08, height * .76, .04); t2.rotation.z = -.04; g.add(t2);
  // Subtle dry palm thatch collar beneath the crown (real Texas Washingtonia / Sabal palm!)
  const collar = new THREE.Mesh(new THREE.CylinderGeometry(.24, .36, .65, 8), trunkMat);
  collar.position.set(.11, height - .42, .05); g.add(collar);
  // 10 gracefully arching 2-segment drooping palm fronds!
  const f1Geo = new THREE.BoxGeometry(.34, .06, 1.55);
  const f2Geo = new THREE.ConeGeometry(.24, 1.65, 4);
  f2Geo.rotateX(Math.PI / 2);
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2 + (i % 2) * .18;
    const tier = i % 2 ? .22 : -.12;
    const fg = new THREE.Group();
    fg.position.set(.12, height - .15 + tier * .5, .06);
    fg.rotation.y = a;
    const inner = new THREE.Mesh(f1Geo, frondMat);
    inner.position.set(0, .18 + tier * .3, .75);
    inner.rotation.x = -.28 - tier * .35;
    fg.add(inner);
    const tip = new THREE.Mesh(f2Geo, frondMat);
    tip.position.set(0, -.12 + tier * .15, 2.05);
    tip.rotation.x = .42 - tier * .2;
    fg.add(tip);
    g.add(fg);
  }
  return g;
}

function makeSnowFenceTex(canvasTex) {
  return canvasTex(128, 64, (x, w, h) => {
    x.clearRect(0, 0, w, h);
    // Horizontal twisted wire strands
    x.fillStyle = '#475569';
    x.fillRect(0, 14, w, 3); x.fillRect(0, 48, w, 3);
    // Weathered vertical wooden snow-fence slats with open beach sand gaps between them!
    for (let sx = 2; sx < w; sx += 11) {
      x.fillStyle = (sx % 22) ? '#8d6c4c' : '#785a3e';
      x.fillRect(sx, 2, 6, h - 4);
    }
  }, true);
}

export function makeCloudSpriteTex(canvasTex) {
  return canvasTex(128, 128, (x, w, h) => {
    const cx = w / 2, cy = h / 2;
    const gd = x.createRadialGradient(cx, cy, 4, cx, cy, w * .48);
    gd.addColorStop(0, 'rgba(255,255,255,0.92)');
    gd.addColorStop(.38, 'rgba(248,250,255,0.58)');
    gd.addColorStop(.72, 'rgba(235,244,252,0.18)');
    gd.addColorStop(1, 'rgba(255,255,255,0)');
    x.fillStyle = gd;
    x.fillRect(0, 0, w, h);
  }, false);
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
  const limeMat = new THREE.MeshStandardMaterial({ map: limeTex, roughness: .92, metalness: .04, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
  const padApron = new THREE.Mesh(new THREE.PlaneGeometry(235, 148), limeMat);
  padApron.rotation.x = -Math.PI / 2;
  padApron.position.set(...P(44, 48, .09));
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
    { x: -148, y: -108, ry: -.42, t: makeRoadSign('← STARFACTORY · MEGABAYS', 'ORBITAL LAUNCH SITE →', '#0f172a', '#f8fafc') },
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
    [-87, -60.5, 52, .25],   // North Highway 4 perimeter sealing Orbital Launch Site from Guard Booth to Jersey Barriers!
    [95, -22.5, 126, .237],  // East Highway 4 perimeter sealing Pad A / Pad B blast zone all the way to Boca Chica Beach approach!
    [-108.5, -46, 42, 1.40], // West return fence closing gap behind STARBASE Guard Booth up to Tank Farm perimeter!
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
  // Concrete jersey barriers lining the ENTIRE Orbital Launch Site north perimeter along Highway 4 (Guard Booth -> Pad A causeway)!
  for (let i = 0; i < 23; i++) {
    const jb = new THREE.Mesh(new THREE.BoxGeometry(3.2, .95, .65), mats.concreteMat);
    jb.position.set(...P(-111 + i * 3.8, -68 + i * .93, .47));
    jb.rotation.y = .24;
    root.add(jb);
  }
  // Corrugated galvanized steel Highway 4 roadside guardrails on south causeway shoulder
  const grRail = new THREE.Mesh(new THREE.BoxGeometry(88, .32, .12), mats.steelMat);
  grRail.position.set(...P(42, -59, .78)); grRail.rotation.y = .24; root.add(grRail);
  for (let i = 0; i < 15; i++) {
    const gp = new THREE.Mesh(new THREE.BoxGeometry(.1, .88, .12), mats.darkSteel);
    gp.position.set(...P(0 + i * 6.0, -69 + i * 1.44, .44)); root.add(gp);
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
  // 4. STARBASE LAUNCH CONTROL VIEWING PAVILION + NSF MEDIA TRIPOD STRIP
  // -------------------------------------------------------------------------
  const mediaG = new THREE.Group();
  mediaG.position.set(...P(-88, -106, 0));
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
  const sol = new THREE.Mesh(new THREE.BoxGeometry(1.1, .6, .7), mats.darkGlass);
  sol.position.set(4.2, .3, .4); sol.rotation.x = -.4; mediaG.add(sol);
  // Stylized Launch-Day SpaceX/NSF Photographers & Spectators watching Pad A (grounds 1:1 human scale!)
  const specCols = [0x1e3a5f, 0x991b1b, 0x374151, 0x0f766e];
  const skinMat = std(0xd4a373, .85, 0);
  for (const [sx, sz, col] of [[-2.4, .85, specCols[0]], [-.1, .35, specCols[1]], [2.2, 1.05, specCols[2]], [5.4, .6, specCols[3]]]) {
    const spG = new THREE.Group();
    spG.position.set(sx, 0, sz);
    const legs = new THREE.Mesh(new THREE.CylinderGeometry(.15, .17, .85, 8), mats.darkSteel); legs.position.y = .42; spG.add(legs);
    const torso = new THREE.Mesh(new THREE.CylinderGeometry(.21, .17, .62, 8), std(col, .85, 0)); torso.position.y = 1.15; spG.add(torso);
    const head = new THREE.Mesh(new THREE.SphereGeometry(.14, 8, 6), skinMat); head.position.y = 1.60; spG.add(head);
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(.15, .15, .07, 8), mats.blackMat); cap.position.y = 1.69; spG.add(cap);
    mediaG.add(spG);
  }
  root.add(mediaG);

  // Walkable Open-Air SpaceX Starbase Viewing & Telemetry Deck right beside Highway 4 (-104, -125)!
  const deckG = new THREE.Group();
  deckG.position.set(...P(-104, -125, 0));
  deckG.rotation.y = .68;
  const dFloor = new THREE.Mesh(new THREE.BoxGeometry(12.5, .06, 7.2), mats.concreteMat);
  dFloor.position.y = .03; deckG.add(dFloor);
  // Open-sky rear telemetry canopy (keeps entire sky above console 100% open to Starship & Mechazilla!) + Starlink Dishy!
  for (const [px, pz] of [[-5.8, 3.2], [5.8, 3.2], [-5.8, 1.2], [5.8, 1.2]]) {
    const col = new THREE.Mesh(new THREE.BoxGeometry(.22, 3.8, .22), mats.blackMat);
    col.position.set(px, 1.9, pz); deckG.add(col);
  }
  const dRoof = new THREE.Mesh(new THREE.BoxGeometry(12.8, .20, 2.5), mats.blackMat);
  dRoof.position.set(0, 3.85, 2.2); deckG.add(dRoof);
  // Iconic white rectangular Starlink Dishy terminal mounted on the rear awning angled skyward!
  const dishPost = new THREE.Mesh(new THREE.CylinderGeometry(.04, .04, .7, 6), mats.whiteTankMat);
  dishPost.position.set(4.6, 4.25, 2.2); deckG.add(dishPost);
  const dishy = new THREE.Mesh(new THREE.BoxGeometry(.65, .05, .45), mats.whiteTankMat);
  dishy.position.set(4.6, 4.62, 2.2); dishy.rotation.x = -.38; deckG.add(dishy);
  // Back Mission Control Wall with LIVE DYNAMIC SpaceX Telemetry Monitor (updates live during launch & catch!)
  const dWall = new THREE.Mesh(new THREE.BoxGeometry(11.6, 3.4, .22), mats.blackMat);
  dWall.position.set(0, 1.85, 3.2); deckG.add(dWall);
  const monCv = document.createElement('canvas');
  monCv.width = 512; monCv.height = 160;
  const monCtx = monCv.getContext('2d');
  const monTex = new THREE.CanvasTexture(monCv);
  monTex.colorSpace = THREE.SRGBColorSpace;
  const drawMonitor = (statusLine, subLine, accent = '#4ade80') => {
    monCtx.fillStyle = '#06111e'; monCtx.fillRect(0, 0, 512, 160);
    monCtx.strokeStyle = '#38bdf8'; monCtx.lineWidth = 4; monCtx.strokeRect(4, 4, 504, 152);
    monCtx.fillStyle = '#38bdf8'; monCtx.font = '900 22px monospace';
    monCtx.fillText('STARBASE LAUNCH CONTROL · BOCA CHICA TX', 18, 34);
    monCtx.fillStyle = accent; monCtx.font = '900 24px monospace';
    monCtx.fillText(statusLine, 18, 78);
    monCtx.fillStyle = '#facc15'; monCtx.font = '800 18px monospace';
    monCtx.fillText(subLine, 18, 114);
    monCtx.fillStyle = '#94a3b8'; monCtx.font = '700 14px monospace';
    monCtx.fillText('[L] LAUNCH & CATCH · [C] AUTO CAM · [T] TOWER LIFT · [E] CYBERTRUCK', 18, 144);
    monTex.needsUpdate = true;
  };
  drawMonitor('LOX 99.4% · CH4 99.2% · 33 RAPTORS GO', 'MECHAZILLA CHOPSTICKS ARMED · WX 100% GO');
  const mon = new THREE.Mesh(new THREE.PlaneGeometry(8.8, 2.55), new THREE.MeshBasicMaterial({ map: monTex }));
  mon.position.set(0, 2.05, 3.05); mon.rotation.y = Math.PI; deckG.add(mon);
  // Physical Launch Console Pedestal with glowing red button + Viewing Bench!
  const cons = new THREE.Mesh(new THREE.BoxGeometry(1.4, 1.05, .75), mats.darkSteel);
  cons.position.set(0, .66, .4); deckG.add(cons);
  const redBtn = new THREE.Mesh(new THREE.CylinderGeometry(.16, .18, .12, 12), new THREE.MeshBasicMaterial({ color: 0xff3b30 }));
  redBtn.position.set(0, 1.24, .4); deckG.add(redBtn);
  for (const bx of [-3.6, 3.6]) {
    const bench = new THREE.Mesh(new THREE.BoxGeometry(2.6, .48, .58), mats.darkSteel);
    bench.position.set(bx, .38, -1.6); deckG.add(bench);
  }
  root.add(deckG);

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
  // SpaceX Telemetry & Starlink Tracking Radar Dish Farm (3 gleaming white parabolic dishes aimed skyward!)
  const dishG = new THREE.Group();
  dishG.position.set(...P(-76, -124, 0));
  const dishBowlGeo = new THREE.SphereGeometry(2.1, 14, 10, 0, Math.PI * 2, 0, Math.PI * .38);
  for (const [dx, dz, tilt] of [[-5.5, 0, .55], [0, -3.2, .45], [5.8, .6, .62]]) {
    const ped = new THREE.Mesh(new THREE.CylinderGeometry(.35, .55, 2.4, 8), mats.concreteMat);
    ped.position.set(dx, 1.2, dz); dishG.add(ped);
    const bowl = new THREE.Mesh(dishBowlGeo, mats.whiteTankMat);
    bowl.rotation.x = Math.PI - tilt; bowl.rotation.z = -.25;
    bowl.position.set(dx, 3.1, dz); dishG.add(bowl);
    const feed = new THREE.Mesh(new THREE.CylinderGeometry(.06, .06, 1.8, 6), mats.darkSteel);
    feed.position.set(dx + .3, 3.7, dz - .4); feed.rotation.x = -tilt; dishG.add(feed);
  }
  root.add(dishG);

  // 4 Tall White-and-Red-Striped Orbital Launch Site Lightning Protection Masts (iconic Boca Chica perimeter skyline!)
  for (const [lx, ly] of [[-58, -8], [76, -8], [-52, 104], [164, 118]]) {
    const mG = new THREE.Group();
    mG.position.set(...P(lx, ly, 0));
    const base = new THREE.Mesh(new THREE.BoxGeometry(2.2, 1.4, 2.2), mats.concreteMat); base.position.y = .7; mG.add(base);
    for (let s = 0; s < 6; s++) {
      const seg = new THREE.Mesh(new THREE.CylinderGeometry(.22 - s * .025, .26 - s * .025, 9.5, 6), s % 2 ? mats.redMat : mats.whiteTankMat);
      seg.position.y = 5.5 + s * 9.5; mG.add(seg);
    }
    const tipLight = new THREE.Mesh(new THREE.SphereGeometry(.38, 6, 6), new THREE.MeshBasicMaterial({ color: 0xff2828 }));
    tipLight.position.y = 59.5; mG.add(tipLight);
    root.add(mG);
  }

  // Modern dark-trimmed Starbase employee bungalows with warm glowing evening windows!
  const winGlowMat = new THREE.MeshBasicMaterial({ color: 0xffe4a8 });
  for (const [hx, hz] of [[-18, -14], [4, -18], [26, -15]]) {
    const house = new THREE.Mesh(new THREE.BoxGeometry(11, 4.2, 8.5), mats.whiteTankMat);
    house.position.set(hx, 2.1, hz); villageG.add(house);
    const roof = new THREE.Mesh(new THREE.BoxGeometry(11.8, .45, 9.2), mats.blackMat);
    roof.position.set(hx, 4.35, hz); villageG.add(roof);
    const wGlow = new THREE.Mesh(new THREE.PlaneGeometry(5.2, 1.6), winGlowMat);
    wGlow.position.set(hx, 2.2, hz + 4.28); villageG.add(wGlow);
  }
  root.add(villageG);

  // Row of young Texas Palm Trees + Lush Green Lawn Strip + Concrete Curb + Black Rail Fence strictly between Highway 4 & Starfactory (exact April 2025 Street View!)
  const lawn = new THREE.Mesh(new THREE.PlaneGeometry(118, 16), std(0x4d6b34, .95, 0));
  lawn.rotation.x = -Math.PI / 2;
  lawn.position.set(...P(-264, -108, .06));
  lawn.rotation.z = .27;
  root.add(lawn);
  // Crisp white concrete roadside curb & black horizontal pipe rail fence along Starfactory lawn!
  const sfCurbG = new THREE.Group();
  sfCurbG.position.set(...P(-264, -116, 0)); sfCurbG.rotation.y = .27;
  const sfCurb = new THREE.Mesh(new THREE.BoxGeometry(118, .22, .38), mats.concreteMat);
  sfCurb.position.y = .11; sfCurbG.add(sfCurb);
  for (const ry of [.45, .92]) {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(118, .07, .07), mats.blackMat);
    rail.position.set(0, ry, -8.2); sfCurbG.add(rail);
  }
  root.add(sfCurbG);
  for (let i = 0; i < 7; i++) {
    const px = -310 + i * 15, py = -120 + i * 4.0;
    const pt = buildPalmTree(THREE, trunkMat, frondMat, 5.0 + (i % 3) * .5);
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
  // Weathered slatted wooden coastal dune-protection snow-fencing (transparent alpha gaps between vertical slats!)
  const sfTex = makeSnowFenceTex(canvasTex);
  sfTex.repeat.set(7, 1);
  const sfMat = new THREE.MeshBasicMaterial({ map: sfTex, transparent: true, alphaTest: .25, side: THREE.DoubleSide });
  for (const [fx, fz] of [[18, -8], [-18, -8], [34, -14], [-34, -14]]) {
    const df = new THREE.Mesh(new THREE.PlaneGeometry(14, 1.05), sfMat);
    df.position.set(fx, .52, fz); beachG.add(df);
  }
  // Wooden Coastal Dune Overlook Deck + Cameron County Beach Access Rules Sign!
  const bWalk = new THREE.Group();
  bWalk.position.set(-10.5, 0, -4.5);
  const bwFloor = new THREE.Mesh(new THREE.BoxGeometry(7.2, .18, 4.4), mats.woodMat); bwFloor.position.y = .62; bWalk.add(bwFloor);
  for (const [px, pz] of [[-3.3, -2.0], [3.3, -2.0], [-3.3, 2.0], [3.3, 2.0]]) {
    const post = new THREE.Mesh(new THREE.BoxGeometry(.14, 1.65, .14), mats.woodMat); post.position.set(px, .82, pz); bWalk.add(post);
  }
  const bwRail = new THREE.Mesh(new THREE.BoxGeometry(6.8, .10, .10), mats.woodMat); bwRail.position.set(0, 1.55, 2.0); bWalk.add(bwRail);
  beachG.add(bWalk);
  root.add(beachG);

  // Authentic Boca Chica Beach 4x4 Sand Tire Tracks sweeping off Highway 4 onto the wet Gulf shoreline!
  const trackTex = canvasTex(128, 256, (x, w, h) => {
    x.clearRect(0, 0, w, h);
    x.fillStyle = 'rgba(138,118,86,.36)';
    x.fillRect(24, 0, 16, h); x.fillRect(88, 0, 16, h);
    x.fillStyle = 'rgba(110,92,64,.24)';
    for (let y = 0; y < h; y += 12) { x.fillRect(26, y, 12, 5); x.fillRect(90, y, 12, 5); }
  }, true);
  trackTex.repeat.set(1, 14);
  const trackMat = new THREE.MeshBasicMaterial({ map: trackTex, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3 });
  for (const [tx, ty, rz, len] of [[189, 10, .06, 56], [193, -34, -.08, 64], [195, 42, .02, 48]]) {
    const tr = new THREE.Mesh(new THREE.PlaneGeometry(3.4, len), trackMat);
    tr.rotation.x = -Math.PI / 2; tr.rotation.z = rz;
    tr.position.set(...W3(tx, ty, packGround(pk, tx, ty) + .05));
    root.add(tr);
  }

  // Massey's Cryo Proof-Test Site Skyline (West-Southwest across South Bay — real Boca Chica test facility!)
  const masseyG = new THREE.Group();
  masseyG.position.set(...P(-365, -185, 0));
  // Steel Cryo Proof Test Stand holding gleaming stainless Starship test barrel
  for (const [cx, cz] of [[-5.5, -5.5], [5.5, -5.5], [-5.5, 5.5], [5.5, 5.5]]) {
    const col = new THREE.Mesh(new THREE.CylinderGeometry(.32, .38, 28, 8), mats.towerSteel);
    col.position.set(cx, 14, cz); masseyG.add(col);
  }
  const mCrown = new THREE.Mesh(new THREE.BoxGeometry(12.2, 1.4, 12.2), mats.darkSteel); mCrown.position.y = 28; masseyG.add(mCrown);
  const mTank = new THREE.Mesh(new THREE.CylinderGeometry(4.5, 4.5, 22, 16), mats.steelMat); mTank.position.y = 13.5; masseyG.add(mTank);
  const mDome = new THREE.Mesh(new THREE.SphereGeometry(4.5, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2), mats.steelMat); mDome.position.y = 24.5; masseyG.add(mDome);
  // Twin white LN2/LOX horizontal cryo tanks + elevated water tower + red FAA warning beacon
  for (const tz of [-16, -24]) {
    const ht = new THREE.Mesh(new THREE.CylinderGeometry(2.2, 2.2, 20, 12), mats.whiteTankMat);
    ht.rotation.z = Math.PI / 2; ht.position.set(18, 3.0, tz); masseyG.add(ht);
  }
  for (const [lx, lz] of [[-24, -14], [-18, -14], [-24, -20], [-18, -20]]) {
    const wtLeg = new THREE.Mesh(new THREE.CylinderGeometry(.22, .28, 22, 6), mats.towerSteel);
    wtLeg.position.set(lx, 11, lz); masseyG.add(wtLeg);
  }
  const wtBowl = new THREE.Mesh(new THREE.CylinderGeometry(4.6, 4.2, 7.5, 14), mats.whiteTankMat);
  wtBowl.position.set(-21, 25.5, -17); masseyG.add(wtBowl);
  const mBeacon = new THREE.Mesh(new THREE.SphereGeometry(.55, 6, 6), new THREE.MeshBasicMaterial({ color: 0xff2828 }));
  mBeacon.position.set(0, 29.8, 0); masseyG.add(mBeacon);
  const mCloudTex = makeCloudSpriteTex(canvasTex);
  const masseyVents = [];
  for (let i = 0; i < 4; i++) {
    const mv = new THREE.Sprite(new THREE.SpriteMaterial({ map: mCloudTex, color: 0xeef8ff, transparent: true, opacity: .42, depthWrite: false, fog: false }));
    mv.userData = { ph: i * .25 };
    masseyG.add(mv); masseyVents.push(mv);
  }
  root.add(masseyG);

  // Two 4x4 Beach Vehicles (white pickup & crimson SUV) with rugged tires parked firmly on Boca Chica Beach sand!
  const addBeachWheels = (grp) => {
    const wg = new THREE.CylinderGeometry(.42, .42, .30, 10); wg.rotateX(Math.PI / 2);
    for (const [wx, wz] of [[-1.55, -.95], [-1.55, .95], [1.55, -.95], [1.55, .95]]) {
      const wh = new THREE.Mesh(wg, mats.tireMat); wh.position.set(wx, .42, wz); grp.add(wh);
    }
  };
  const bTruck = new THREE.Group();
  const btBody = new THREE.Mesh(new THREE.BoxGeometry(5.2, .95, 2.0), mats.whiteTankMat); btBody.position.y = .92; bTruck.add(btBody);
  const btCab = new THREE.Mesh(new THREE.BoxGeometry(2.3, .82, 1.9), mats.whiteTankMat); btCab.position.set(.4, 1.72, 0); bTruck.add(btCab);
  const btWin = new THREE.Mesh(new THREE.BoxGeometry(2.34, .56, 1.94), mats.darkGlass); btWin.position.set(.4, 1.72, 0); bTruck.add(btWin);
  addBeachWheels(bTruck);
  bTruck.position.set(...W3(191, 26, packGround(pk, 191, 26) - .05)); bTruck.rotation.y = .35; root.add(bTruck);
  const bSuv = new THREE.Group();
  const bsBody = new THREE.Mesh(new THREE.BoxGeometry(4.6, .95, 1.95), mats.redMat); bsBody.position.y = .88; bSuv.add(bsBody);
  const bsCab = new THREE.Mesh(new THREE.BoxGeometry(2.6, .78, 1.85), mats.redMat); bsCab.position.set(-.2, 1.66, 0); bSuv.add(bsCab);
  const bsWin = new THREE.Mesh(new THREE.BoxGeometry(2.64, .54, 1.89), mats.darkGlass); bsWin.position.set(-.2, 1.66, 0); bSuv.add(bsWin);
  addBeachWheels(bSuv);
  bSuv.position.set(...W3(192, 17, packGround(pk, 192, 17) - .05)); bSuv.rotation.y = -.22; root.add(bSuv);

  // Sun-bleached Gulf driftwood logs & Kemp's Ridley sea-turtle conservation dune marker stakes (authentic Boca Chica Beach!)
  const driftMat = std(0xa89b87, .96, 0);
  for (const [dx, dy, len, rz] of [[193, 6, 3.2, .4], [190, -24, 2.6, -.6], [196, 36, 3.8, .25], [188, -42, 2.4, .85]]) {
    const log = new THREE.Mesh(new THREE.CylinderGeometry(.14, .18, len, 7), driftMat);
    log.rotation.z = Math.PI / 2; log.rotation.y = rz;
    log.position.set(...W3(dx, dy, packGround(pk, dx, dy) + .12));
    root.add(log);
  }
  for (const [sx, sy] of [[182, 8], [181, 22], [182, -26]]) {
    const stake = new THREE.Mesh(new THREE.BoxGeometry(.08, 1.1, .08), mats.whiteTankMat);
    stake.position.set(...W3(sx, sy, packGround(pk, sx, sy) + .55));
    const flag = new THREE.Mesh(new THREE.BoxGeometry(.22, .16, .04), mats.orangeMat);
    flag.position.set(0, .42, .05); stake.add(flag);
    root.add(stake);
  }

  // Gradient Turquoise-to-Cobalt Gulf of Mexico Water + Lacy Animated White Surf Waves + Distant Offshore Platforms!
  const gulfTex = canvasTex(256, 64, (x, w, h) => {
    const g = x.createLinearGradient(0, 0, w, 0);
    g.addColorStop(0, '#4f9aa0');
    g.addColorStop(.16, '#1c7c94');
    g.addColorStop(.55, '#0c5c7e');
    g.addColorStop(1, '#083f62');
    x.fillStyle = g; x.fillRect(0, 0, w, h);
    // Subtle sun-glint wave ripples across Gulf water
    x.fillStyle = 'rgba(255,255,255,.10)';
    for (let i = 0; i < 180; i++) x.fillRect((i * 47) % w, (i * 19) % h, 2, 7);
  }, false);
  const gulfPlane = new THREE.Mesh(
    new THREE.PlaneGeometry(260, 880),
    new THREE.MeshStandardMaterial({ map: gulfTex, roughness: .16, metalness: .38, polygonOffset: true, polygonOffsetFactor: -2 })
  );
  gulfPlane.rotation.x = -Math.PI / 2;
  gulfPlane.position.set(...W3(330, 0, 0.85));
  root.add(gulfPlane);

  // Dynamic Sunrise / Sunset Golden Specular Shimmer Path glistening across the Gulf of Mexico!
  const shimTex = canvasTex(128, 128, (x, w, h) => {
    const g = x.createRadialGradient(w / 2, h / 2, 4, w / 2, h / 2, w / 2);
    g.addColorStop(0, 'rgba(255,214,128,.75)');
    g.addColorStop(.45, 'rgba(255,168,76,.35)');
    g.addColorStop(1, 'rgba(255,140,48,0)');
    x.fillStyle = g; x.fillRect(0, 0, w, h);
  }, false);
  const sunShimmer = new THREE.Mesh(
    new THREE.PlaneGeometry(210, 96),
    new THREE.MeshBasicMaterial({ map: shimTex, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending })
  );
  sunShimmer.rotation.x = -Math.PI / 2;
  sunShimmer.position.set(...W3(315, -18, 0.94));
  root.add(sunShimmer);

  // Lacy sea-foam surf texture (matches real Boca Chica Beach photo 3121!)
  const foamTex = canvasTex(64, 256, (x, w, h) => {
    x.clearRect(0, 0, w, h);
    const g = x.createLinearGradient(0, 0, w, 0);
    g.addColorStop(0, 'rgba(255,255,255,0)');
    g.addColorStop(.35, 'rgba(244,252,255,.78)');
    g.addColorStop(.7, 'rgba(230,248,255,.45)');
    g.addColorStop(1, 'rgba(255,255,255,0)');
    x.fillStyle = g; x.fillRect(0, 0, w, h);
  }, true);
  foamTex.repeat.set(1, 36);
  const surfStrips = [];
  for (let i = 0; i < 4; i++) {
    const surf = new THREE.Mesh(
      new THREE.PlaneGeometry(6.8 - i * 1.1, 820),
      new THREE.MeshBasicMaterial({ map: foamTex, transparent: true, opacity: .62 - i * .12, depthWrite: false })
    );
    surf.rotation.x = -Math.PI / 2;
    surf.position.set(...W3(203 + i * 7.5, 0, 0.96 + i * .02));
    surf.userData = { baseX: 203 + i * 7.5, ph: i * 1.75 };
    root.add(surf); surfStrips.push(surf);
  }

  // Highway 4 Warm LED Streetlights along STARBASE Plaza & Viewing Corridor (clear of STARBASE monument view!)
  const streetLampMat = new THREE.MeshBasicMaterial({ color: 0xfff0c8 });
  for (const [lx, ly] of [[-158, -98], [-108, -82], [-84, -76], [-58, -68]]) {
    const lh = packGround(pk, lx, ly);
    const slG = new THREE.Group();
    slG.position.set(...W3(lx, ly, lh));
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(.07, .11, 7.6, 6), mats.darkSteel); pole.position.y = 3.8; slG.add(pole);
    const arm = new THREE.Mesh(new THREE.BoxGeometry(1.8, .09, .09), mats.darkSteel); arm.position.set(.8, 7.55, 0); slG.add(arm);
    const bulb = new THREE.Mesh(new THREE.BoxGeometry(.55, .14, .28), streetLampMat); bulb.position.set(1.55, 7.45, 0); slG.add(bulb);
    root.add(slG);
  }

  // Two distant offshore Gulf of Mexico platforms + Slow-Moving Offshore Cargo Tanker Ship on the eastern horizon!
  for (const [rx, ry] of [[425, 110], [440, -145]]) {
    const rig = new THREE.Group();
    rig.position.set(...W3(rx, ry, 0.85));
    for (const [lx, lz] of [[-4, -4], [4, -4], [-4, 4], [4, 4]]) {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(.35, .4, 14, 6), mats.darkSteel);
      leg.position.set(lx, 7, lz); rig.add(leg);
    }
    const deck = new THREE.Mesh(new THREE.BoxGeometry(12, 3.2, 12), mats.greyTankMat);
    deck.position.y = 14.5; rig.add(deck);
    const derrick = new THREE.Mesh(new THREE.ConeGeometry(2.2, 16, 4), mats.darkSteel);
    derrick.position.y = 24; rig.add(derrick);
    const lit = new THREE.Mesh(new THREE.SphereGeometry(.7, 6, 6), new THREE.MeshBasicMaterial({ color: 0xff3b30 }));
    lit.position.y = 32.5; rig.add(lit);
    root.add(rig);
  }
  const tankerG = new THREE.Group();
  const tkHull = new THREE.Mesh(new THREE.BoxGeometry(8, 4.5, 42), mats.redMat); tkHull.position.y = 2.25; tankerG.add(tkHull);
  const tkDeck = new THREE.Mesh(new THREE.BoxGeometry(8.2, 1.4, 42.2), mats.darkSteel); tkDeck.position.y = 4.9; tankerG.add(tkDeck);
  const tkBridge = new THREE.Mesh(new THREE.BoxGeometry(7.2, 7.5, 6.5), mats.whiteTankMat); tkBridge.position.set(0, 9.2, -14); tankerG.add(tkBridge);
  const tkLight = new THREE.Mesh(new THREE.SphereGeometry(.55, 6, 6), new THREE.MeshBasicMaterial({ color: 0xfff4d2 }));
  tkLight.position.set(0, 14.2, -14); tankerG.add(tkLight);
  tankerG.position.set(...W3(385, -40, 0.85));
  root.add(tankerG);

  // -------------------------------------------------------------------------
  // 7. DENSE BOCA CHICA COASTAL SCRUB BRUSH & SEA-OATS DUNE GRASS TUFTS
  // -------------------------------------------------------------------------
  const scrubCols = [0x4c5434, 0x5c5838, 0x3f4c2c, 0x6c6240, 0x7d7648];
  const scrubMats = scrubCols.map(c => std(c, .95, 0));
  const scrubGeo = new THREE.DodecahedronGeometry(1.0, 0);
  const tuftGeo = new THREE.ConeGeometry(.55, 1.45, 5);
  const scrubCount = api.LOWMEM ? 115 : 210;
  for (let i = 0; i < scrubCount; i++) {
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

  // -------------------------------------------------------------------------
  // 8. LIVING STARBASE AIRSPACE: RANGE SAFETY PATROL HELICOPTER & GULF SEAGULLS!
  // -------------------------------------------------------------------------
  const heliG = new THREE.Group();
  const hFus = new THREE.Mesh(new THREE.BoxGeometry(4.6, 1.5, 1.65), mats.whiteTankMat); hFus.position.y = 1.2; heliG.add(hFus);
  const hStripe = new THREE.Mesh(new THREE.BoxGeometry(4.64, .34, 1.69), mats.orangeMat); hStripe.position.y = 1.15; heliG.add(hStripe);
  const hCab = new THREE.Mesh(new THREE.BoxGeometry(1.7, .95, 1.55), mats.darkGlass); hCab.position.set(1.75, 1.4, 0); heliG.add(hCab);
  const hTail = new THREE.Mesh(new THREE.BoxGeometry(5.2, .38, .34), mats.whiteTankMat); hTail.position.set(-4.2, 1.55, 0); heliG.add(hTail);
  const hFin = new THREE.Mesh(new THREE.BoxGeometry(.9, 1.5, .14), mats.orangeMat); hFin.position.set(-6.6, 2.0, 0); heliG.add(hFin);
  const hRotor = new THREE.Group();
  hRotor.position.set(.2, 2.35, 0);
  hRotor.add(new THREE.Mesh(new THREE.BoxGeometry(10.2, .06, .28), mats.blackMat));
  hRotor.add(new THREE.Mesh(new THREE.BoxGeometry(.28, .06, 10.2), mats.blackMat));
  heliG.add(hRotor);
  const hBeacon = new THREE.Mesh(new THREE.SphereGeometry(.22, 6, 6), new THREE.MeshBasicMaterial({ color: 0xff2828 }));
  hBeacon.position.set(-6.6, 2.85, 0); heliG.add(hBeacon);
  root.add(heliG);

  // Coastal Gulf Seagulls gliding over Boca Chica Beach & tidal flats
  const gulls = [];
  const gWingGeo = new THREE.BoxGeometry(.95, .05, .22);
  for (let i = 0; i < 8; i++) {
    const gg = new THREE.Group();
    const wL = new THREE.Mesh(gWingGeo, mats.whiteTankMat); wL.position.x = -.45; gg.add(wL);
    const wR = new THREE.Mesh(gWingGeo, mats.whiteTankMat); wR.position.x = .45; gg.add(wR);
    gg.userData = { cx: 140 + (i % 3) * 35, cy: -80 + i * 28, r: 24 + (i % 4) * 11, h: 18 + (i % 5) * 6, sp: .28 + (i % 3) * .08, ph: i * 1.1, wL, wR };
    root.add(gg); gulls.push(gg);
  }

  // Solid Environment Colliders (berms, security fences, jersey barriers, guardrail, poles, Launch Control wall/console, dishes, masts, village Airstreams)
  const envColliders = [];
  const addOBB = (cx, cy, ry, lx0, lx1, lz0, lz1, h = 4, extra = {}) => envColliders.push({ kind: 'obb', cx, cy, ry, lx0, lx1, lz0, lz1, h, ...extra });
  const addCirc = (x, y, r, h = 6) => envColliders.push({ kind: 'circ', x, y, r, h });
  // Earthen blast berms
  for (const [bx, by, len, ry] of [[-12, -14, 72, .16], [78, 12, 86, .34]]) addOBB(bx, by, ry, -len / 2, len / 2, -4.4, 4.4, 3.2);
  // Security perimeter chain-link fences (closes ENTIRE Orbital Launch Site perimeter north of Highway 4!)
  for (const [fx, fy, flen, fry] of fenceSegs) addOBB(fx, fy, fry, -flen / 2, flen / 2, -.45, .45, 2.9);
  // Continuous north-side concrete jersey barriers & south-side Hwy 4 steel guardrail
  addOBB(-69.2, -57.8, .24, -44.2, 44.2, -.55, .55, 1.1);
  addOBB(42, -59, .24, -44.2, 44.2, -.45, .45, 1.1);
  // Roadblock gate pillar + dynamic gate bar (solid ONLY when closed during launch!)
  addOBB(-46, -63, .28, -.55, .55, -.55, .55, 2.0);
  addOBB(-46, -63, .28, -2.9, -1.9, -2.1, -1.1, 4.0);
  addOBB(-46, -63, .28, 0, 7.4, -.35, .35, 1.8, { gateClosedOnly: true });
  // Utility power poles, Highway 4 LED streetlights & TxDOT highway signs
  for (const [px, py] of poleCoords) addCirc(px, py, .35, 7.4);
  for (const [lx, ly] of [[-158, -98], [-108, -82], [-84, -76], [-58, -68]]) addCirc(lx, ly, .35, 7.6);
  for (const rs of roadSigns) addOBB(rs.x, rs.y, rs.ry, -1.35, 1.35, -.35, .35, 2.8);
  // NSF Media Tripod Strip & Launch-Day Spectators (blocks driving over photographers!)
  addOBB(-88, -106, 0, -3.4, 6.2, -1.2, 1.7, 2.0);
  // Launch Control rear telemetry wall + console pedestal + benches (keeps deck walkable in front while blocking structures!)
  addOBB(-104, -125, .68, -6.0, 6.0, 2.85, 3.55, 3.8);
  addOBB(-104, -125, .68, -.8, .8, -.05, .85, 1.3);
  for (const bx of [-3.6, 3.6]) addOBB(-104, -125, .68, bx - 1.35, bx + 1.35, -1.95, -1.25, 1.0);
  // Telemetry radar dishes + lightning masts + Starbase Village Airstreams, Bungalows & Palms
  for (const [dx, dz] of [[-5.5, 0], [0, -3.2], [5.8, .6]]) addCirc(-76 + dx, -124 - dz, 1.9, 4.5);
  for (const [lx, ly] of [[-58, -8], [76, -8], [-52, 104], [164, 118]]) addCirc(lx, ly, 1.4, 30);
  for (let i = 0; i < 4; i++) {
    addOBB(-215 + i * 12, -168 - (i % 2) * 5, 0, -3.9, 3.9, -1.45, 1.45, 2.8);
    addCirc(-215 + i * 12 + 4.5, -168 + 3.5, .45, 6.5);
  }
  for (const [hx, hz] of [[-18, -14], [4, -18], [26, -15]]) addOBB(-215 + hx, -168 - hz, 0, -5.8, 5.8, -4.5, 4.5, 4.6);
  // Starfactory lawn black pipe rail fence + 7 roadside palm trees
  addOBB(-264, -116, .27, -59.2, 59.2, -8.5, -7.8, 1.2);
  for (let i = 0; i < 7; i++) addCirc(-310 + i * 15, -120 + i * 4.0, .45, 5.5);
  // Boca Chica Beach sign, wooden dune overlook deck, dune snow-fences, bollards (keeping Hwy 4 center open to sand!) & parked beach 4x4s
  const beachRy = -Math.PI / 2 + .22;
  addOBB(176, -12, beachRy, -1.7, 1.7, -.35, .35, 2.8);
  addOBB(176, -12, beachRy, -14.2, -6.8, -6.8, -2.2, 1.8);
  for (const [fx, fz] of [[18, -8], [-18, -8], [34, -14], [-34, -14]]) addOBB(176, -12, beachRy, fx - 7.1, fx + 7.1, fz - .35, fz + .35, 1.2);
  for (let i = -6; i <= 6; i++) {
    if (Math.abs(i) < 3) continue;
    addOBB(176, -12, beachRy, i * 4.2 - .25, i * 4.2 + .25, -2.75, -2.25, 1.2);
  }
  addOBB(191, 26, .35, -2.7, 2.7, -1.1, 1.1, 2.2);
  addOBB(192, 17, -.22, -2.4, 2.4, -1.05, 1.05, 2.1);

  return { gateBar: barPiv, ledIdle, ledWarn, surfStrips, drawMonitor, heliG, hRotor, gulls, tankerG, sunShimmer, masseyVents, envColliders };
}
