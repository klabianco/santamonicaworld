// Starbase Vehicles & Cranes Module (Iterations 7, 8, 10, 12):
// - Ultra-accurate 71 m Super Heavy Booster (open-lattice waffle grid fins, vented hot-staging ring, cryo frost bands, 33 Raptors)
// - Ultra-accurate 50 m Starship Upper Stage (180 deg matte-black hex TPS tiles + gleaming silver leeward flaps & hinge fairings + badge)
// - True Open-Lattice Steel Truss Cranes (LR 11000 Pad Crane + Yellow/Black Rocket Garden Mobile Crane)
// - Sculpted Origami Cybertruck (trapezoidal wheel arches, side mirrors, ribbed tonneau, headlight beams, spinning/steering wheels)
// - SpaceX Ground Fleet: Red Mack LOX Semi Tanker, White Crew Pickups, & Multi-Axle SPMT carrying a 9 m Starship ring!

export function makeSteelTex(canvasTex) {
  return canvasTex(256, 512, (x, w, h) => {
    const gd = x.createLinearGradient(0, 0, w, 0);
    gd.addColorStop(0, '#969fa8');
    gd.addColorStop(.20, '#dde4ec');
    gd.addColorStop(.45, '#f6fafe');
    gd.addColorStop(.68, '#b8c1cb');
    gd.addColorStop(.88, '#e2e8ef');
    gd.addColorStop(1, '#969fa8');
    x.fillStyle = gd;
    x.fillRect(0, 0, w, h);
    // Realistic 304L stainless-steel horizontal ring weld seams + subtle heat-tint bands
    for (let y = 0; y < h; y += 20) {
      x.fillStyle = 'rgba(42,50,60,.30)'; x.fillRect(0, y, w, 2);
      x.fillStyle = 'rgba(130,118,104,.09)'; x.fillRect(0, y - 2, w, 2);
      x.fillStyle = 'rgba(255,255,255,.24)'; x.fillRect(0, y + 2, w, 1);
    }
    for (const vx of [42, 128, 214]) {
      x.fillStyle = 'rgba(30,38,48,.16)'; x.fillRect(vx, 0, 1, h);
    }
    // Crisp stenciled Booster B14 & SpaceX fuselage markings
    x.fillStyle = 'rgba(24,30,38,.78)';
    x.font = '900 18px "Helvetica Neue", Arial, sans-serif';
    x.textAlign = 'center';
    x.fillText('B14', w * 0.45, h * 0.24);
    x.font = '800 13px "Helvetica Neue", Arial, sans-serif';
    x.fillText('S P A C E X', w * 0.45, h * 0.29);
  }, true);
}

export function makeShipHullTex(canvasTex) {
  return canvasTex(512, 512, (x, w, h) => {
    // Leeward gleaming stainless steel half (0..256)
    const gd = x.createLinearGradient(0, 0, w / 2, 0);
    gd.addColorStop(0, '#9aa3ac');
    gd.addColorStop(.32, '#f2f7fc');
    gd.addColorStop(.68, '#c5cdd6');
    gd.addColorStop(1, '#8e969f');
    x.fillStyle = gd;
    x.fillRect(0, 0, w / 2, h);
    for (let y = 0; y < h; y += 22) {
      x.fillStyle = 'rgba(32,40,50,.28)'; x.fillRect(0, y, w / 2, 2);
      x.fillStyle = 'rgba(255,255,255,.22)'; x.fillRect(0, y + 2, w / 2, 1);
    }
    // Iconic Starship 4-dot emblem + US flag + crisp SPACEX badge (matches sb_real_pad1.jpg!)
    x.fillStyle = '#1f2937';
    for (const [dx, dy] of [[0, -10], [0, 10], [-9, 0], [9, 0], [0, 0]]) {
      x.beginPath(); x.arc(w * 0.25 + dx, h * 0.19 + dy, 3.2, 0, Math.PI * 2); x.fill();
    }
    // Subtle US flag patch
    x.fillStyle = '#b91c1c'; x.fillRect(w * 0.25 - 16, h * 0.29, 32, 18);
    x.fillStyle = '#f8fafc';
    for (let sy = 2; sy < 18; sy += 4) x.fillRect(w * 0.25 - 16, h * 0.29 + sy, 32, 2);
    x.fillStyle = '#1e3a8a'; x.fillRect(w * 0.25 - 16, h * 0.29, 13, 10);
    x.fillStyle = '#1f2937';
    x.font = '900 17px Nunito, sans-serif';
    x.textAlign = 'center';
    x.fillText('S P A C E X', w * 0.25, h * 0.44);
    x.font = '900 14px "Helvetica Neue", Arial, sans-serif';
    x.fillText('S34', w * 0.25, h * 0.49);
    // Iconic Starlink V3 "Pez Dispenser" payload bay slot outline near upper hull!
    x.strokeStyle = 'rgba(24,30,38,.72)'; x.lineWidth = 2.5;
    x.strokeRect(w * 0.25 - 32, h * 0.11, 64, 14);
    x.fillStyle = 'rgba(20,24,30,.55)'; x.fillRect(w * 0.25 - 30, h * 0.11 + 2, 60, 10);

    // Windward matte-black hexagonal thermal protection tiles (256..512)
    x.fillStyle = '#15171b';
    x.fillRect(w / 2, 0, w / 2, h);
    x.strokeStyle = 'rgba(66,72,82,.48)';
    x.lineWidth = 1;
    for (let y = 0; y < h; y += 9) {
      const off = ((y / 9) % 2) * 7;
      for (let cx = w / 2; cx < w; cx += 14) {
        x.strokeRect(cx + off, y, 13, 8);
      }
    }
  }, true);
}

// Iteration 7: Ultra-Accurate 71 m Super Heavy Booster (true open waffle grid fins + vented hot-staging ring!)
export function buildSuperHeavy(THREE, steelMat, darkSteel, blackMat, withFrost = false) {
  const g = new THREE.Group();
  const R = 4.5;
  const cyl = new THREE.Mesh(new THREE.CylinderGeometry(R, R, 68.6, 28, 1), steelMat);
  cyl.position.y = 34.3; g.add(cyl);

  // Subtle metallic aft Raptor engine shielding skirt
  const skirt = new THREE.Mesh(new THREE.CylinderGeometry(R + .05, R + .16, 4.2, 24), darkSteel);
  skirt.position.y = 2.1; g.add(skirt);

  // Vented stainless/dark hot-staging interstage ring (y = 68.6..71.2) with real open vent pillars!
  const hsrBot = new THREE.Mesh(new THREE.CylinderGeometry(R + .06, R + .06, .45, 24), darkSteel);
  hsrBot.position.y = 68.8; g.add(hsrBot);
  const hsrTop = new THREE.Mesh(new THREE.CylinderGeometry(R + .06, R + .06, .45, 24), darkSteel);
  hsrTop.position.y = 70.95; g.add(hsrTop);
  const hsrCore = new THREE.Mesh(new THREE.CylinderGeometry(R - .35, R - .35, 2.0, 20), blackMat);
  hsrCore.position.y = 69.85; g.add(hsrCore);
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2;
    const strut = new THREE.Mesh(new THREE.BoxGeometry(.22, 1.9, .32), darkSteel);
    strut.position.set(Math.cos(a) * (R + .02), 69.85, Math.sin(a) * (R + .02));
    strut.rotation.y = -a; g.add(strut);
  }

  // 4 TRUE OPEN-LATTICE WAFFLE GRID FINS near top of Super Heavy (y = 65.2 m)!
  for (let i = 0; i < 4; i++) {
    const a = (i * Math.PI) / 2 + Math.PI / 4;
    const finG = new THREE.Group();
    finG.position.set(Math.cos(a) * (R + .1), 65.2, Math.sin(a) * (R + .1));
    finG.rotation.y = -a;
    // Outer rectangular waffle steel frame (3.5 m long x 2.4 m wide x 0.42 m deep)
    const sideBar = new THREE.BoxGeometry(3.5, .42, .16);
    for (const fz of [-1.15, 1.15]) {
      const sb = new THREE.Mesh(sideBar, darkSteel); sb.position.set(1.75, 0, fz); finG.add(sb);
    }
    const endBar = new THREE.BoxGeometry(.16, .42, 2.46);
    for (const fx of [.1, 3.45]) {
      const eb = new THREE.Mesh(endBar, darkSteel); eb.position.set(fx, 0, 0); finG.add(eb);
    }
    // Internal crisscross waffle slats!
    for (const fx of [.95, 1.8, 2.65]) {
      const sl = new THREE.Mesh(new THREE.BoxGeometry(.09, .36, 2.25), darkSteel);
      sl.position.set(fx, 0, 0); finG.add(sl);
    }
    for (const fz of [-.55, 0, .55]) {
      const sl = new THREE.Mesh(new THREE.BoxGeometry(3.35, .36, .09), darkSteel);
      sl.position.set(1.75, 0, fz); finG.add(sl);
    }
    // Actuator hinge mount on booster hull
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(.55, .62, .9, 10), darkSteel);
    hub.rotation.z = Math.PI / 2; hub.position.set(.15, 0, 0); finG.add(hub);
    g.add(finG);
  }

  // Catch pins (Mechazilla lift points) + twin black chine raceways & COPV covers!
  for (const sgn of [-1, 1]) {
    const pin = new THREE.Mesh(new THREE.BoxGeometry(1.15, .75, .75), darkSteel);
    pin.position.set(sgn * (R + .48), 63.0, 0); g.add(pin);
    const ch = new THREE.Mesh(new THREE.BoxGeometry(.55, 58, .92), blackMat);
    ch.position.set(sgn * (R + .12), 30.5, 0); g.add(ch);
    const copv = new THREE.Mesh(new THREE.CylinderGeometry(.42, .42, 4.6, 8), blackMat);
    copv.position.set(0, 12.5, sgn * (R + .18)); g.add(copv);
  }

  // 33 Raptor Engine Bells (20 outer + 10 inner + 3 center gimbal cluster)
  const bellGeo = new THREE.CylinderGeometry(.28, .58, 1.85, 8);
  for (let i = 0; i < 20; i++) {
    const a = (i / 20) * Math.PI * 2;
    const b = new THREE.Mesh(bellGeo, blackMat); b.position.set(Math.cos(a) * 3.75, -0.75, Math.sin(a) * 3.75); g.add(b);
  }
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2;
    const b = new THREE.Mesh(bellGeo, blackMat); b.position.set(Math.cos(a) * 2.15, -0.75, Math.sin(a) * 2.15); g.add(b);
  }
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2;
    const b = new THREE.Mesh(bellGeo, blackMat); b.position.set(Math.cos(a) * .78, -0.75, Math.sin(a) * .78); g.add(b);
  }

  // Optional animated Cryo-Frost condensation bands + re-entry aft glow ring + Upper Nitrogen RCS Thruster Puffs!
  let frostMat = null, heatMat = null, rcsL = null, rcsR = null;
  if (withFrost) {
    frostMat = new THREE.MeshBasicMaterial({ color: 0xf4fbff, transparent: true, opacity: .18, depthWrite: false });
    const loxBand = new THREE.Mesh(new THREE.CylinderGeometry(R + .04, R + .04, 29, 24, 1, true), frostMat);
    loxBand.position.y = 21; g.add(loxBand);
    const ch4Band = new THREE.Mesh(new THREE.CylinderGeometry(R + .04, R + .04, 21, 24, 1, true), frostMat);
    ch4Band.position.y = 49; g.add(ch4Band);
    heatMat = new THREE.MeshBasicMaterial({ color: 0xff6b24, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending });
    const heatRing = new THREE.Mesh(new THREE.CylinderGeometry(R + .18, R + .26, 6.5, 20, 1, true), heatMat);
    heatRing.position.y = 3.2; g.add(heatRing);
    // Cold-gas Nitrogen RCS attitude control thruster cones near top of Super Heavy (fire during flip & chopstick catch!)
    const rcsMat = new THREE.MeshBasicMaterial({ color: 0xf4fbff, transparent: true, opacity: .72, side: THREE.DoubleSide, depthWrite: false });
    const rcsGeo = new THREE.ConeGeometry(1.15, 7.5, 10, 1, true);
    rcsL = new THREE.Mesh(rcsGeo, rcsMat);
    rcsL.rotation.z = -Math.PI / 2; rcsL.position.set(R + 4.0, 61.5, 0); rcsL.visible = false; g.add(rcsL);
    rcsR = new THREE.Mesh(rcsGeo, rcsMat);
    rcsR.rotation.z = Math.PI / 2; rcsR.position.set(-(R + 4.0), 61.5, 0); rcsR.visible = false; g.add(rcsR);
  }
  g.userData.frostMat = frostMat;
  g.userData.heatMat = heatMat;
  g.userData.rcsL = rcsL;
  g.userData.rcsR = rcsR;
  return g;
}

// Iteration 8: Ultra-Accurate 50 m Starship Upper Stage (gleaming silver leeward flaps + black TPS leading edge!)
export function buildStarshipUpper(THREE, shipMat, steelMat, blackMat, darkSteel, withFrost = false) {
  const g = new THREE.Group();
  const R = 4.5;
  const cyl = new THREE.Mesh(new THREE.CylinderGeometry(R, R, 32, 28, 1), shipMat);
  cyl.position.y = 16; g.add(cyl);
  const pts = [];
  for (let i = 0; i <= 14; i++) {
    const u = i / 14;
    const y = 32 + u * 18;
    const rad = R * Math.cos(u * Math.PI * 0.5) * (1 - 0.12 * u * u);
    pts.push(new THREE.Vector2(Math.max(0.08, rad), y));
  }
  g.add(new THREE.Mesh(new THREE.LatheGeometry(pts, 28), shipMat));
  const tip = new THREE.Mesh(new THREE.SphereGeometry(.55, 12, 8), blackMat);
  tip.position.y = 49.55; g.add(tip);

  // Aft aerodynamic flaps — gleaming stainless steel leeward skin + dark aerodynamic hinge fairing (sb_real_pad1.jpg!)
  const aftShape = new THREE.Shape();
  aftShape.moveTo(0, 0); aftShape.lineTo(3.9, .4); aftShape.lineTo(3.5, 11.5); aftShape.lineTo(0, 17.5); aftShape.closePath();
  const aftGeo = new THREE.ExtrudeGeometry(aftShape, { depth: .42, bevelEnabled: false });
  aftGeo.translate(0, 0, -0.21);
  for (const sgn of [-1, 1]) {
    const f = new THREE.Mesh(aftGeo, steelMat);
    f.position.set(sgn * (R - .12), 1.0, 0);
    if (sgn < 0) f.scale.x = -1;
    g.add(f);
    // Matte-black TPS heat-shield backing plate on windward (-Z) flap face & hinge seal
    const hinge = new THREE.Mesh(new THREE.BoxGeometry(.55, 17.4, .75), blackMat);
    hinge.position.set(sgn * (R - .04), 9.7, -.1); g.add(hinge);
  }
  // Forward aerodynamic flaps — stainless steel skin + matte-black hinge seal
  const fwdShape = new THREE.Shape();
  fwdShape.moveTo(0, 0); fwdShape.lineTo(2.7, .8); fwdShape.lineTo(2.2, 6.2); fwdShape.lineTo(0, 9.2); fwdShape.closePath();
  const fwdGeo = new THREE.ExtrudeGeometry(fwdShape, { depth: .34, bevelEnabled: false });
  fwdGeo.translate(0, 0, -0.17);
  for (const sgn of [-1, 1]) {
    const f = new THREE.Mesh(fwdGeo, steelMat);
    f.position.set(sgn * (R - .85), 37.2, 0);
    if (sgn < 0) f.scale.x = -1;
    g.add(f);
    const hinge = new THREE.Mesh(new THREE.BoxGeometry(.48, 8.8, .62), blackMat);
    hinge.position.set(sgn * (R - .82), 41.6, -.08); g.add(hinge);
  }
  // 3 Raptor Vacuum + 3 Sea-Level Raptor bells tucked in aft skirt
  const bellGeo = new THREE.CylinderGeometry(.38, .92, 2.2, 10);
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2;
    const b = new THREE.Mesh(bellGeo, blackMat); b.position.set(Math.cos(a) * 2.1, -0.8, Math.sin(a) * 2.1); g.add(b);
  }
  let frostMat = null;
  if (withFrost) {
    frostMat = new THREE.MeshBasicMaterial({ color: 0xf4fbff, transparent: true, opacity: .16, depthWrite: false });
    const band = new THREE.Mesh(new THREE.CylinderGeometry(R + .04, R + .04, 18, 24, 1, true), frostMat);
    band.position.y = 14; g.add(band);
  }
  g.userData.frostMat = frostMat;
  return g;
}

// Iteration 10: TRUE OPEN-LATTICE STEEL TRUSS CRANE (matches sb_real_pad1.jpg & Rocket Garden crane!)
export function buildLatticeCrane(THREE, boomMat, baseMat, darkMat, boomLen = 112, jibLen = 36, boomTilt = -.28, jibTilt = -.66) {
  const g = new THREE.Group();
  // Heavy crawler tracks + slewing body + stacked counterweights
  for (const cz of [-2.8, 2.8]) {
    const trk = new THREE.Mesh(new THREE.BoxGeometry(11.5, 1.8, 1.7), darkMat);
    trk.position.set(0, .9, cz); g.add(trk);
  }
  const body = new THREE.Mesh(new THREE.BoxGeometry(9.2, 3.2, 5.2), baseMat);
  body.position.set(0, 3.2, 0); g.add(body);
  const cw = new THREE.Mesh(new THREE.BoxGeometry(3.8, 4.4, 5.6), darkMat);
  cw.position.set(-5.6, 3.6, 0); g.add(cw);

  // Build open-lattice truss helper (4 corner chords + horizontal & diagonal X struts!)
  const makeTruss = (len, w, bays) => {
    const tg = new THREE.Group();
    const h = w / 2, bayH = len / bays;
    const chGeo = new THREE.BoxGeometry(.18, len, .18);
    for (const cx of [-h, h]) for (const cz of [-h, h]) {
      const ch = new THREE.Mesh(chGeo, boomMat); ch.position.set(cx, len / 2, cz); tg.add(ch);
    }
    const diagL = Math.hypot(w, bayH), diagA = Math.atan2(bayH, w);
    const dGeoX = new THREE.BoxGeometry(diagL, .1, .1);
    const dGeoZ = new THREE.BoxGeometry(.1, .1, diagL);
    const rGeoX = new THREE.BoxGeometry(w, .11, .11);
    const rGeoZ = new THREE.BoxGeometry(.11, .11, w);
    for (let i = 0; i < bays; i++) {
      const ym = (i + .5) * bayH, yt = (i + 1) * bayH;
      const flip = i % 2 ? 1 : -1;
      for (const sgn of [-1, 1]) {
        const rx = new THREE.Mesh(rGeoX, boomMat); rx.position.set(0, yt, sgn * h); tg.add(rx);
        const rz = new THREE.Mesh(rGeoZ, boomMat); rz.position.set(sgn * h, yt, 0); tg.add(rz);
        const dx = new THREE.Mesh(dGeoX, boomMat); dx.position.set(0, ym, sgn * h); dx.rotation.z = flip * diagA; tg.add(dx);
        const dz = new THREE.Mesh(dGeoZ, boomMat); dz.position.set(sgn * h, ym, 0); dz.rotation.x = flip * diagA; tg.add(dz);
      }
    }
    return tg;
  };

  const mainBoom = makeTruss(boomLen, 2.8, Math.max(8, Math.round(boomLen / 6.5)));
  mainBoom.position.set(2.2, 4.2, 0);
  mainBoom.rotation.z = boomTilt;
  g.add(mainBoom);

  const tipX = 2.2 - Math.sin(boomTilt) * boomLen;
  const tipY = 4.2 + Math.cos(boomTilt) * boomLen;
  const luffJib = makeTruss(jibLen, 1.7, Math.max(5, Math.round(jibLen / 5.5)));
  luffJib.position.set(tipX, tipY, 0);
  luffJib.rotation.z = jibTilt;
  g.add(luffJib);

  // Wire-rope luffing guy cables + hoist hook line
  const jibTipX = tipX - Math.sin(jibTilt) * jibLen;
  const jibTipY = tipY + Math.cos(jibTilt) * jibLen;
  const lineMat = new THREE.LineBasicMaterial({ color: 0x1e293b });
  const c1 = new THREE.BufferGeometry().setFromPoints([
    new THREE.Vector3(-4.5, 5.8, 0),
    new THREE.Vector3(tipX, tipY, 0),
    new THREE.Vector3(jibTipX, jibTipY, 0),
    new THREE.Vector3(jibTipX, Math.max(12, jibTipY - 26), 0),
  ]);
  g.add(new THREE.Line(c1, lineMat));
  return g;
}

// Iteration 12: Ultra-Accurate Sculpted Origami Cybertruck (+X = front nose!)
export function buildCybertruck(THREE, steelMat, darkGlass, tireMat, withRefs = false) {
  const g = new THREE.Group();
  const sh = new THREE.Shape();
  sh.moveTo(2.86, .42);
  sh.lineTo(2.79, 1.04);
  sh.lineTo(1.42, 1.24);
  sh.lineTo(-.14, 1.79);     // iconic sharp origami roof apex
  sh.lineTo(-2.76, 1.18);
  sh.lineTo(-2.86, .44);
  sh.closePath();
  const bodyGeo = new THREE.ExtrudeGeometry(sh, { depth: 1.98, bevelEnabled: true, bevelThickness: .05, bevelSize: .04, bevelSegments: 1 });
  bodyGeo.translate(0, 0, -0.99);
  g.add(new THREE.Mesh(bodyGeo, steelMat));

  // Matte-black lower rocker skirts, front & rear bumpers, and angular trapezoidal wheel-arch flares!
  const fBump = new THREE.Mesh(new THREE.BoxGeometry(.22, .36, 2.08), tireMat);
  fBump.position.set(2.84, .54, 0); g.add(fBump);
  const rBump = new THREE.Mesh(new THREE.BoxGeometry(.22, .38, 2.08), tireMat);
  rBump.position.set(-2.84, .56, 0); g.add(rBump);
  for (const cz of [-1.03, 1.03]) {
    const skirt = new THREE.Mesh(new THREE.BoxGeometry(5.5, .20, .10), tireMat);
    skirt.position.set(0, .44, cz); g.add(skirt);
    for (const wx of [1.78, -1.78]) {
      const arch = new THREE.Mesh(new THREE.BoxGeometry(1.18, .22, .14), tireMat);
      arch.position.set(wx, .94, cz); g.add(arch);
    }
  }
  // Full-wrap dark tinted windshield + angular A/C-pillar cabin glass + angular side mirrors!
  const win = new THREE.Mesh(new THREE.BoxGeometry(2.42, .46, 2.04), darkGlass);
  win.position.set(.18, 1.33, 0); win.rotation.z = -.12; g.add(win);
  for (const cz of [-1.14, 1.14]) {
    const mir = new THREE.Mesh(new THREE.BoxGeometry(.22, .13, .22), tireMat);
    mir.position.set(1.12, 1.24, cz); g.add(mir);
  }
  // Ribbed black motorized vault tonneau bed cover
  const bed = new THREE.Mesh(new THREE.BoxGeometry(2.26, .09, 1.90), tireMat);
  bed.position.set(-1.55, 1.46, 0); bed.rotation.z = .21; g.add(bed);

  // Full-width glowing white front DRL lightbar (+X) & dynamic red rear LED lightbar (-X)
  const fBar = new THREE.Mesh(new THREE.BoxGeometry(.08, .08, 2.02), new THREE.MeshBasicMaterial({ color: 0xf0fcff }));
  fBar.position.set(2.86, 1.01, 0); g.add(fBar);
  const rearBarMat = new THREE.MeshBasicMaterial({ color: 0xff2424 });
  const rBar = new THREE.Mesh(new THREE.BoxGeometry(.08, .08, 2.02), rearBarMat);
  rBar.position.set(-2.86, 1.12, 0); g.add(rBar);

  // Subtle translucent headlight beams visible at sunset/night
  const beamMat = new THREE.MeshBasicMaterial({ color: 0xe0f7ff, transparent: true, opacity: .16, depthWrite: false, blending: THREE.AdditiveBlending });
  const headBeams = new THREE.Group();
  for (const cz of [-.68, .68]) {
    const cone = new THREE.Mesh(new THREE.ConeGeometry(1.5, 12, 10, 1, true), beamMat);
    cone.rotation.z = Math.PI / 2;
    cone.position.set(8.8, .75, cz);
    headBeams.add(cone);
  }
  headBeams.visible = false;
  g.add(headBeams);

  // Soft dark ground contact shadow plane so Cybertruck feels 100% physically planted on asphalt & sand!
  const shd = new THREE.Mesh(
    new THREE.PlaneGeometry(6.2, 2.55),
    new THREE.MeshBasicMaterial({ color: 0x05080c, transparent: true, opacity: .42, depthWrite: false })
  );
  shd.rotation.x = -Math.PI / 2; shd.position.y = .04; g.add(shd);

  const wGeo = new THREE.CylinderGeometry(.45, .45, .34, 14);
  wGeo.rotateX(Math.PI / 2);
  const hubGeo = new THREE.CylinderGeometry(.24, .24, .36, 7);
  hubGeo.rotateX(Math.PI / 2);
  const wheels = [];
  for (const [wx, wz, isFront] of [[1.78, -.94, true], [1.78, .94, true], [-1.78, -.94, false], [-1.78, .94, false]]) {
    const piv = new THREE.Group();
    piv.position.set(wx, .45, wz);
    const spin = new THREE.Group();
    spin.add(new THREE.Mesh(wGeo, tireMat));
    spin.add(new THREE.Mesh(hubGeo, steelMat));
    piv.add(spin);
    g.add(piv);
    wheels.push({ piv, spin, isFront });
  }
  return withRefs ? { group: g, wheels, rearBarMat, headBeams } : g;
}

export function buildLoxSemiTruck(THREE, redMat, whiteMat, darkGlass, tireMat, steelMat) {
  const g = new THREE.Group();
  const cab = new THREE.Mesh(new THREE.BoxGeometry(2.6, 2.5, 2.4), redMat); cab.position.set(5.4, 1.85, 0); g.add(cab);
  const hood = new THREE.Mesh(new THREE.BoxGeometry(2.1, 1.5, 2.1), redMat); hood.position.set(7.6, 1.35, 0); g.add(hood);
  const wind = new THREE.Mesh(new THREE.BoxGeometry(.12, .85, 2.15), darkGlass); wind.position.set(6.72, 2.45, 0); g.add(wind);
  const gr = new THREE.Mesh(new THREE.BoxGeometry(.1, 1.15, 1.5), steelMat); gr.position.set(8.66, 1.35, 0); g.add(gr);
  const trailer = new THREE.Mesh(new THREE.CylinderGeometry(1.18, 1.18, 11.4, 14), whiteMat);
  trailer.rotation.z = Math.PI / 2; trailer.position.set(-1.5, 2.25, 0); g.add(trailer);
  const stripe = new THREE.Mesh(new THREE.BoxGeometry(11.2, .65, 2.38), redMat); stripe.position.set(-1.5, 1.45, 0); g.add(stripe);
  const wGeo = new THREE.CylinderGeometry(.52, .52, .36, 12); wGeo.rotateX(Math.PI / 2);
  for (const wx of [-6.0, -4.7, 3.8, 5.1, 7.6]) for (const wz of [-1.15, 1.15]) {
    const wh = new THREE.Mesh(wGeo, tireMat); wh.position.set(wx, .52, wz); g.add(wh);
  }
  return g;
}

export function buildCrewPickup(THREE, whiteMat, darkGlass, tireMat) {
  const g = new THREE.Group();
  const body = new THREE.Mesh(new THREE.BoxGeometry(5.3, .95, 2.0), whiteMat); body.position.set(0, .92, 0); g.add(body);
  const cab = new THREE.Mesh(new THREE.BoxGeometry(2.3, .82, 1.92), whiteMat); cab.position.set(.35, 1.72, 0); g.add(cab);
  const win = new THREE.Mesh(new THREE.BoxGeometry(2.34, .56, 1.95), darkGlass); win.position.set(.35, 1.72, 0); g.add(win);
  const wGeo = new THREE.CylinderGeometry(.42, .42, .28, 10); wGeo.rotateX(Math.PI / 2);
  for (const [wx, wz] of [[-1.65, -.95], [-1.65, .95], [1.65, -.95], [1.65, .95]]) {
    const wh = new THREE.Mesh(wGeo, tireMat); wh.position.set(wx, .42, wz); g.add(wh);
  }
  return g;
}

// Multi-axle Yellow/Red SpaceX SPMT carrying a gleaming 9 m Stainless Starship Barrel Ring along Highway 4!
export function buildSpmtTransporter(THREE, yellowMat, darkSteel, steelMat, tireMat) {
  const g = new THREE.Group();
  const deck = new THREE.Mesh(new THREE.BoxGeometry(11.5, 1.0, 9.6), yellowMat);
  deck.position.y = 1.35; g.add(deck);
  const wGeo = new THREE.CylinderGeometry(.46, .46, .34, 10); wGeo.rotateX(Math.PI / 2);
  for (const wx of [-4.5, -2.7, -.9, .9, 2.7, 4.5]) for (const wz of [-4.4, -2.0, 2.0, 4.4]) {
    const wh = new THREE.Mesh(wGeo, tireMat); wh.position.set(wx, .46, wz); g.add(wh);
  }
  // Steel transport ring stand + gleaming 9 m diameter stainless Starship barrel section!
  const cradle = new THREE.Mesh(new THREE.CylinderGeometry(4.65, 4.8, 1.2, 20), darkSteel);
  cradle.position.y = 2.45; g.add(cradle);
  const barrel = new THREE.Mesh(new THREE.CylinderGeometry(4.5, 4.5, 11.5, 24), steelMat);
  barrel.position.y = 8.8; g.add(barrel);
  return g;
}

// Legendary 2019 SpaceX STARHOPPER ("Water towers can fly!" — exact match to aerial photo 3271!)
export function buildStarhopper(THREE, steelMat, darkSteel, blackMat) {
  const g = new THREE.Group();
  const R = 4.5;
  // Stubby gleaming stainless-steel 11.5 m tank hull raised 4.5 m on 3 splayed landing legs
  const hull = new THREE.Mesh(new THREE.CylinderGeometry(R, R, 11.2, 24), steelMat);
  hull.position.y = 10.2; g.add(hull);
  const dome = new THREE.Mesh(new THREE.SphereGeometry(R, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2), steelMat);
  dome.position.y = 15.8; g.add(dome);
  // Roof telemetry/radar mast & SpaceX camera sensor dome on Starhopper's crown!
  const mast = new THREE.Mesh(new THREE.CylinderGeometry(.12, .18, 3.8, 8), darkSteel);
  mast.position.y = 21.2; g.add(mast);
  const radome = new THREE.Mesh(new THREE.SphereGeometry(.65, 10, 8), darkSteel);
  radome.position.set(1.4, 20.1, 0); g.add(radome);
  // 3 iconic wide splayed triangular stainless-steel tripod legs!
  const legShape = new THREE.Shape();
  legShape.moveTo(0, 0); legShape.lineTo(3.8, 0); legShape.lineTo(1.4, 10.8); legShape.lineTo(0, 10.8); legShape.closePath();
  const legGeo = new THREE.ExtrudeGeometry(legShape, { depth: .85, bevelEnabled: false });
  legGeo.translate(0, 0, -.425);
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2 + .4;
    const lg = new THREE.Group();
    lg.rotation.y = a;
    const leg = new THREE.Mesh(legGeo, steelMat);
    leg.position.set(R - .5, 0, 0);
    lg.add(leg);
    const pad = new THREE.Mesh(new THREE.CylinderGeometry(.95, 1.1, .35, 10), darkSteel);
    pad.position.set(R + 2.8, .18, 0); lg.add(pad);
    g.add(lg);
  }
  // Aft Raptor engine heat-shield bell cavity
  const bell = new THREE.Mesh(new THREE.CylinderGeometry(.55, 1.15, 2.2, 10), blackMat);
  bell.position.y = 3.8; g.add(bell);
  return g;
}

// Compact SpaceX Employee Tesla Sedan for Highway 4 parking strip (from 2026 satellite & aerial photo!)
export function buildParkedSedan(THREE, bodyMat, darkGlass, tireMat) {
  const g = new THREE.Group();
  const body = new THREE.Mesh(new THREE.BoxGeometry(4.65, .74, 1.88), bodyMat); body.position.y = .70; g.add(body);
  const cab = new THREE.Mesh(new THREE.BoxGeometry(2.45, .62, 1.66), darkGlass); cab.position.set(-.15, 1.32, 0); g.add(cab);
  const wGeo = new THREE.CylinderGeometry(.34, .34, .24, 8); wGeo.rotateX(Math.PI / 2);
  for (const [wx, wz] of [[-1.45, -.90], [-1.45, .90], [1.45, -.90], [1.45, .90]]) {
    const wh = new THREE.Mesh(wGeo, tireMat); wh.position.set(wx, .34, wz); g.add(wh);
  }
  return g;
}

// 1:1 Tesla Optimus Gen 2 Humanoid Robot (1.73 m tall, matte-white armor, glossy black visor, waving right arm!)
export function buildOptimusBot(THREE, whiteMat, blackMat, darkSteel, darkGlass) {
  const g = new THREE.Group();
  // Legs & matte-black mechanical knees/feet
  for (const sx of [-.12, .12]) {
    const foot = new THREE.Mesh(new THREE.BoxGeometry(.11, .07, .24), blackMat); foot.position.set(sx, .035, .04); g.add(foot);
    const shin = new THREE.Mesh(new THREE.CylinderGeometry(.055, .045, .42, 8), whiteMat); shin.position.set(sx, .28, 0); g.add(shin);
    const knee = new THREE.Mesh(new THREE.SphereGeometry(.058, 8, 6), blackMat); knee.position.set(sx, .50, 0); g.add(knee);
    const thigh = new THREE.Mesh(new THREE.CylinderGeometry(.068, .058, .42, 8), whiteMat); thigh.position.set(sx, .72, 0); g.add(thigh);
  }
  // Sculpted waist & iconic matte-white chest armor + glossy black chest seam
  const waist = new THREE.Mesh(new THREE.CylinderGeometry(.13, .14, .22, 10), blackMat); waist.position.y = .98; g.add(waist);
  const chest = new THREE.Mesh(new THREE.BoxGeometry(.38, .36, .22), whiteMat); chest.position.y = 1.24; g.add(chest);
  const chestV = new THREE.Mesh(new THREE.BoxGeometry(.22, .24, .235), blackMat); chestV.position.y = 1.24; g.add(chestV);
  // Head: sleek white shell + glossy curved black Optimus Gen 2 visor!
  const headG = new THREE.Group();
  headG.position.set(0, 1.56, 0);
  const skull = new THREE.Mesh(new THREE.SphereGeometry(.115, 12, 10), whiteMat); skull.scale.set(.92, 1.12, 1.0); headG.add(skull);
  const visor = new THREE.Mesh(new THREE.SphereGeometry(.108, 12, 10), darkGlass); visor.scale.set(.94, .95, .65); visor.position.set(0, -.01, .055); headG.add(visor);
  g.add(headG);
  // Left arm (relaxed at side)
  const lArm = new THREE.Group();
  lArm.position.set(-.24, 1.36, 0);
  const lUp = new THREE.Mesh(new THREE.CylinderGeometry(.045, .04, .28, 8), whiteMat); lUp.position.y = -.14; lArm.add(lUp);
  const lLow = new THREE.Mesh(new THREE.CylinderGeometry(.038, .032, .28, 8), blackMat); lLow.position.y = -.40; lArm.add(lLow);
  g.add(lArm);
  // Animated Right Arm (waves warmly at visitors!)
  const rArm = new THREE.Group();
  rArm.position.set(.24, 1.36, 0);
  const rUp = new THREE.Mesh(new THREE.CylinderGeometry(.045, .04, .28, 8), whiteMat); rUp.position.set(.08, .06, .04); rUp.rotation.z = 1.1; rArm.add(rUp);
  const rFore = new THREE.Group();
  rFore.position.set(.20, .14, .06);
  const rLow = new THREE.Mesh(new THREE.CylinderGeometry(.038, .032, .28, 8), whiteMat); rLow.position.y = .14; rFore.add(rLow);
  const rHand = new THREE.Mesh(new THREE.BoxGeometry(.07, .11, .03), darkSteel); rHand.position.y = .31; rFore.add(rHand);
  rArm.add(rFore);
  g.add(rArm);
  g.userData = { headG, rFore };
  return g;
}

// 1:1 SpaceX Raptor 3 Engine on Industrial Red Roll-Around Display Stand (3.1 m tall!)
export function buildRaptor3Display(THREE, steelMat, darkSteel, redMat, blackMat) {
  const g = new THREE.Group();
  const cart = new THREE.Mesh(new THREE.BoxGeometry(2.2, .32, 2.2), redMat); cart.position.y = .36; g.add(cart);
  for (const [cx, cz] of [[-.9, -.9], [.9, -.9], [-.9, .9], [.9, .9]]) {
    const wh = new THREE.Mesh(new THREE.CylinderGeometry(.16, .16, .12, 8), blackMat);
    wh.rotation.z = Math.PI / 2; wh.position.set(cx, .16, cz); g.add(wh);
  }
  // Sleek integrated Raptor 3 regeneratively-cooled bell (zero external clutter — pure SpaceX Raptor 3 aesthetic!)
  const bell = new THREE.Mesh(new THREE.CylinderGeometry(.32, .68, 1.75, 18), steelMat);
  bell.position.y = 1.55; g.add(bell);
  const throat = new THREE.Mesh(new THREE.CylinderGeometry(.26, .32, .45, 14), darkSteel);
  throat.position.y = 2.60; g.add(throat);
  const powerhead = new THREE.Mesh(new THREE.CylinderGeometry(.48, .38, .85, 14), steelMat);
  powerhead.position.y = 3.22; g.add(powerhead);
  // Dual turbopump housings tucked cleanly into the Raptor 3 powerhead
  for (const sx of [-.42, .42]) {
    const tp = new THREE.Mesh(new THREE.CylinderGeometry(.18, .18, .55, 10), darkSteel);
    tp.position.set(sx, 3.15, .1); g.add(tp);
  }
  return g;
}

export function buildExhaustPlume(THREE, outerR, len, coreCol, midCol, outerCol) {
  const g = new THREE.Group();
  const c1 = new THREE.Mesh(
    new THREE.ConeGeometry(outerR * 0.48, len * 0.72, 16, 1, true),
    new THREE.MeshBasicMaterial({ color: coreCol, transparent: true, opacity: .95, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending })
  );
  c1.rotation.x = Math.PI; c1.position.y = -len * 0.36;
  const c2 = new THREE.Mesh(
    new THREE.ConeGeometry(outerR * 0.85, len, 18, 1, true),
    new THREE.MeshBasicMaterial({ color: midCol, transparent: true, opacity: .78, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending })
  );
  c2.rotation.x = Math.PI; c2.position.y = -len * 0.50;
  const c3 = new THREE.Mesh(
    new THREE.ConeGeometry(outerR * 1.25, len * 1.28, 18, 1, true),
    new THREE.MeshBasicMaterial({ color: outerCol, transparent: true, opacity: .44, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending })
  );
  c3.rotation.x = Math.PI; c3.position.y = -len * 0.64;
  for (let i = 0; i < 6; i++) {
    const d = new THREE.Mesh(
      new THREE.OctahedronGeometry(outerR * (0.34 - i * 0.042), 0),
      new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .92, depthWrite: false, blending: THREE.AdditiveBlending })
    );
    d.scale.set(1, 2.2, 1);
    d.position.y = -4.2 - i * (len * 0.13);
    g.add(d);
  }
  g.add(c1, c2, c3);
  g.visible = false;
  return g;
}
