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

// Procedural 30X Cold-Rolled Brushed Stainless Steel PBR Texture for Tesla Cybertruck (horizontal micro-grain + subtle metallic panel sheen!)
export function makeCyberSteelTex(canvasTex) {
  return canvasTex(256, 256, (x, w, h) => {
    const g = x.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, '#cfd6de');
    g.addColorStop(.5, '#bcc5cf');
    g.addColorStop(1, '#aeb8c3');
    x.fillStyle = g;
    x.fillRect(0, 0, w, h);
    // Fine horizontal cold-rolled brushed stainless micro-grain
    for (let y = 0; y < h; y += 2) {
      const a = 0.018 + ((y * 37) % 13) * 0.0022;
      x.fillStyle = y % 4 === 0 ? `rgba(255,255,255,${a})` : `rgba(28,36,46,${a * 0.9})`;
      x.fillRect(0, y, w, 1);
    }
    // Subtle anisotropic specular band across cold-rolled sheet
    const sg = x.createLinearGradient(0, 0, w, 0);
    sg.addColorStop(0, 'rgba(255,255,255,0)');
    sg.addColorStop(.38, 'rgba(255,255,255,.07)');
    sg.addColorStop(.62, 'rgba(20,30,42,.04)');
    sg.addColorStop(1, 'rgba(255,255,255,0)');
    x.fillStyle = sg;
    x.fillRect(0, 0, w, h);
  }, true);
}

// Procedural 20" Tesla Cybertruck 7-Spoke Geometric Aero Wheel Cover + 35" Goodyear Territory RT Sidewall Texture
function makeCyberWheelTex(THREE) {
  const cv = document.createElement('canvas');
  cv.width = 256; cv.height = 256;
  const x = cv.getContext('2d');
  const cx = 128, cy = 128;
  // Rugged black 35" A/T tire sidewall
  x.fillStyle = '#15171a'; x.fillRect(0, 0, 256, 256);
  // Subtle sidewall rubber shoulder ring + geometric tread notches matching Cybertruck tires!
  x.strokeStyle = '#252930'; x.lineWidth = 8;
  x.beginPath(); x.arc(cx, cy, 114, 0, Math.PI * 2); x.stroke();
  for (let i = 0; i < 28; i++) {
    const a = (i / 28) * Math.PI * 2;
    x.save(); x.translate(cx, cy); x.rotate(a);
    x.fillStyle = i % 4 === 0 ? '#2b3038' : '#1e2228';
    x.fillRect(102, -4, 22, 8);
    x.restore();
  }
  // 20" dark charcoal recessed rim ring
  x.fillStyle = '#1b1f25';
  x.beginPath(); x.arc(cx, cy, 86, 0, Math.PI * 2); x.fill();
  x.strokeStyle = '#333a44'; x.lineWidth = 3;
  x.beginPath(); x.arc(cx, cy, 85, 0, Math.PI * 2); x.stroke();
  // Iconic 7-spoke faceted Cybertruck geometric aero cover blades extending radially to sidewall lugs!
  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * Math.PI * 2;
    x.save(); x.translate(cx, cy); x.rotate(a);
    // Dark recessed aero vent slot beside each spoke
    x.fillStyle = '#0d0f12';
    x.beginPath();
    x.moveTo(26, 6); x.lineTo(78, 16); x.lineTo(74, 34); x.lineTo(24, 18);
    x.closePath(); x.fill();
    // Sharp raised satin-charcoal geometric paddle spoke
    const g = x.createLinearGradient(18, -12, 92, 12);
    g.addColorStop(0, '#3a414b');
    g.addColorStop(.55, '#252a32');
    g.addColorStop(1, '#181c22');
    x.fillStyle = g;
    x.beginPath();
    x.moveTo(20, -10); x.lineTo(96, -11); x.lineTo(106, -4); x.lineTo(106, 4); x.lineTo(92, 9); x.lineTo(20, 8);
    x.closePath(); x.fill();
    // Crisp specular highlight ridge along leading edge of spoke
    x.strokeStyle = 'rgba(200,214,228,0.28)'; x.lineWidth = 1.5;
    x.beginPath(); x.moveTo(22, -9); x.lineTo(95, -10); x.stroke();
    x.restore();
  }
  // Center heptagonal Cybertruck aero hub cap
  x.fillStyle = '#22272e';
  x.beginPath();
  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * Math.PI * 2;
    const px = cx + Math.cos(a) * 24, py = cy + Math.sin(a) * 24;
    if (i === 0) x.moveTo(px, py); else x.lineTo(px, py);
  }
  x.closePath(); x.fill();
  x.strokeStyle = 'rgba(180,196,214,0.35)'; x.lineWidth = 2; x.stroke();
  // Tiny Cybertruck wedge emblem silhouette inside center cap
  x.strokeStyle = 'rgba(210,224,238,0.6)'; x.lineWidth = 2;
  x.beginPath(); x.moveTo(cx - 11, cy + 4); x.lineTo(cx - 1, cy - 5); x.lineTo(cx + 12, cy + 4); x.stroke();
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// Procedural Horizontal-Slat Motorized Vault Tonneau Cover Texture (18 matte aluminum-slate transverse ribs!)
function makeVaultTonneauTex(THREE) {
  const cv = document.createElement('canvas');
  cv.width = 128; cv.height = 256;
  const x = cv.getContext('2d');
  x.fillStyle = '#181b20'; x.fillRect(0, 0, 128, 256);
  const slats = 18;
  const sh = 256 / slats;
  for (let i = 0; i < slats; i++) {
    const sy = i * sh;
    const g = x.createLinearGradient(0, sy, 0, sy + sh);
    g.addColorStop(0, '#0d1014');
    g.addColorStop(.16, '#2b313a');
    g.addColorStop(.78, '#1f242b');
    g.addColorStop(1, '#0a0c0f');
    x.fillStyle = g;
    x.fillRect(0, sy, 128, sh);
    // Crisp satin bevel highlight along each transverse tonneau slat edge
    x.fillStyle = 'rgba(205,220,235,0.11)';
    x.fillRect(0, sy + 2, 128, 1.5);
  }
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// Soft radial-elliptical ground contact shadow texture (zero harsh boxy rectangle edges!)
function makeSoftShadowTex(THREE) {
  const cv = document.createElement('canvas');
  cv.width = 256; cv.height = 128;
  const x = cv.getContext('2d');
  x.clearRect(0, 0, 256, 128);
  const g = x.createRadialGradient(128, 64, 18, 128, 64, 122);
  g.addColorStop(0, 'rgba(4,8,12,0.68)');
  g.addColorStop(.55, 'rgba(4,8,12,0.42)');
  g.addColorStop(.82, 'rgba(4,8,12,0.14)');
  g.addColorStop(1, 'rgba(4,8,12,0)');
  x.save(); x.scale(1, 0.5); x.fillStyle = g; x.fillRect(0, 0, 256, 256); x.restore();
  const tex = new THREE.CanvasTexture(cv);
  return tex;
}

// Texas CYBRTRK License Plate Texture for Recessed Rear Tailgate Pocket
function makeCyberPlateTex(THREE) {
  const cv = document.createElement('canvas');
  cv.width = 128; cv.height = 64;
  const x = cv.getContext('2d');
  x.fillStyle = '#f8fafc'; x.fillRect(0, 0, 128, 64);
  x.strokeStyle = '#1e293b'; x.lineWidth = 4; x.strokeRect(3, 3, 122, 58);
  x.fillStyle = '#0f172a'; x.font = '800 13px Arial, sans-serif'; x.textAlign = 'center';
  x.fillText('TEXAS', 64, 19);
  x.font = '900 22px monospace';
  x.fillText('CYBRTRK', 64, 46);
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

let _cyberCache = null;
function getCyberAssets(THREE) {
  if (_cyberCache) return _cyberCache;
  _cyberCache = {
    wheelTex: makeCyberWheelTex(THREE),
    tonneauTex: makeVaultTonneauTex(THREE),
    shadowTex: makeSoftShadowTex(THREE),
    plateTex: makeCyberPlateTex(THREE),
  };
  return _cyberCache;
}

// 10-Iteration 1:1 Production Tesla Cybertruck (+X = front nose, 5.683 m L x 2.032 m W x 1.791 m H, 3.635 m wheelbase!)
// Features:
//  - True faceted 3D origami exoskeleton with dramatic inward cabin tumblehome (2.04 m beltline -> 1.44 m roof apex) & subtle V-prow nose
//  - Flush coplanar continuous windshield + panoramic glass roof + iconic 4-foot driver-side Giga-Wiper
//  - Tapered side cabin windows + crisp B-pillar + laser-cut stainless door/frunk panel seams
//  - Raised triangular stainless sail pillars framing recessed 18-slat motorized Vault tonneau cover
//  - 3-segment mitered trapezoidal matte-black fender flares, dark wheel-well tubs & full lower skid cladding
//  - 20" 7-spoke geometric Cybertruck aero wheels on 35" Goodyear Territory RT tires (turning & spinning!)
//  - Thin V-prow front LED DRL bar + recessed lower-bumper projector headlights + amber/red side markers + 3-zone rear LED lightbar
//  - Sharp triangular matte-black side mirrors, Autopilot repeater cameras, recovery tow hooks & Texas CYBRTRK plate
export function buildCybertruck(THREE, steelMat, darkGlass, tireMat, withRefs = false) {
  const g = new THREE.Group();
  const assets = getCyberAssets(THREE);

  // Materials tuned specifically for real Cybertruck flat-faceted cold-rolled stainless & satin black trim (zero harsh bloom blowout!)
  const trimMat = new THREE.MeshStandardMaterial({ color: 0x191d22, roughness: .84, metalness: .12 });
  const rubberMat = new THREE.MeshStandardMaterial({ color: 0x141619, roughness: .94, metalness: .04 });
  const glassMat = new THREE.MeshStandardMaterial({ color: 0x0e1822, roughness: .16, metalness: .56 });
  const seamMat = new THREE.MeshStandardMaterial({ color: 0x262d36, roughness: .75, metalness: .35 });
  const tonneauMat = new THREE.MeshStandardMaterial({ map: assets.tonneauTex, roughness: .72, metalness: .22 });

  // Helper to build crisp non-indexed flat-faceted 3D geometry with exact outward normals!
  const makeFacetGeo = (quads) => {
    const pos = [], uvs = [];
    const pushTri = (a, b, c, ua, ub, uc) => {
      pos.push(...a, ...b, ...c);
      uvs.push(...ua, ...ub, ...uc);
    };
    for (const q of quads) {
      if (q.length === 3) {
        pushTri(q[0], q[1], q[2], [0, 0], [1, 0], [0.5, 1]);
      } else {
        const [a, b, c, d] = q;
        pushTri(a, b, c, [0, 0], [1, 0], [1, 1]);
        pushTri(a, c, d, [0, 0], [1, 1], [0, 1]);
      }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    geo.computeVertexNormals();
    return geo;
  };

  // --- ITERATION 1: TRUE 3D FACETED ORIGAMI EXOSKELETON WITH DRAMATIC TUMBLEHOME & V-PROW ---
  // Longitudinal stations: [xSide, xMid, yBot, zBot, yBelt, zBelt, yTop, zTop]
  const ST = [
    [2.75, 2.84, .52, .91, .98, .96, .98, .92],   // S0: Front nose V-prow (DRL crease at y=.98)
    [1.72, 1.76, .42, .95, 1.15, 1.015, 1.16, .89], // S1: Base of windshield / cowl (sharp shoulder 2.03 m wide)
    [0.04, 0.04, .42, .96, 1.20, 1.02, 1.79, .72],  // S2: Sharp iconic roof apex (1.44 m wide crown -> 30 cm tumblehome!)
    [-0.78, -0.78, .42, .96, 1.22, 1.015, 1.63, .75], // S3: C-pillar / start of Vault bed
    [-2.82, -2.84, .52, .93, 1.23, .985, 1.23, .85],  // S4: Vertical stainless tailgate
  ];
  const pt = (i, k, sgn) => {
    const s = ST[i];
    if (k === 'bot') return [s[0], s[2], sgn * s[3]];
    if (k === 'belt') return [s[0], s[4], sgn * s[5]];
    if (k === 'top') return [s[0], s[6], sgn * s[7]];
    if (k === 'botM') return [s[1], s[2], 0];
    if (k === 'beltM') return [s[1], s[4], 0];
    if (k === 'topM') return [s[1], s[6], 0];
  };

  const steelQuads = [];
  for (let i = 0; i < ST.length - 1; i++) {
    // Right side (+Z, outward normal +Z): lower flank (yBot -> yBelt)
    steelQuads.push([pt(i + 1, 'bot', 1), pt(i, 'bot', 1), pt(i, 'belt', 1), pt(i + 1, 'belt', 1)]);
    // Left side (-Z, outward normal -Z): lower flank (yBot -> yBelt)
    steelQuads.push([pt(i, 'bot', -1), pt(i + 1, 'bot', -1), pt(i + 1, 'belt', -1), pt(i, 'belt', -1)]);
    // Upper tapered cabin/sail cheeks (yBelt -> yTop, S1..S4)
    if (i >= 1) {
      steelQuads.push([pt(i + 1, 'belt', 1), pt(i, 'belt', 1), pt(i, 'top', 1), pt(i + 1, 'top', 1)]);
      steelQuads.push([pt(i, 'belt', -1), pt(i + 1, 'belt', -1), pt(i + 1, 'top', -1), pt(i, 'top', -1)]);
    }
  }
  // Front V-prow stainless frunk hood (2 crisp faceted planes meeting along centerline!)
  steelQuads.push([pt(1, 'topM', 0), pt(1, 'top', 1), pt(0, 'top', 1), pt(0, 'topM', 0)]);
  steelQuads.push([pt(0, 'topM', 0), pt(0, 'top', -1), pt(1, 'top', -1), pt(1, 'topM', 0)]);
  // Front triangular shoulder transitions connecting S0.belt -> S1.belt -> S1.top -> S0.top
  steelQuads.push([pt(1, 'belt', 1), pt(0, 'belt', 1), pt(0, 'top', 1), pt(1, 'top', 1)]);
  steelQuads.push([pt(0, 'belt', -1), pt(1, 'belt', -1), pt(1, 'top', -1), pt(0, 'top', -1)]);
  // Front V-prow stainless nose fascia (between DRL lightbar and front matte-black bumper, +X outward normal & horizontal brush UV!)
  steelQuads.push([pt(0, 'beltM', 0), pt(0, 'belt', 1), pt(0, 'bot', 1), pt(0, 'botM', 0)]);
  steelQuads.push([pt(0, 'belt', -1), pt(0, 'beltM', 0), pt(0, 'botM', 0), pt(0, 'bot', -1)]);
  // Rear vertical stainless tailgate (S4.belt -> S4.bot, -X outward normal & horizontal brush UV!)
  steelQuads.push([pt(4, 'belt', 1), pt(4, 'belt', -1), pt(4, 'bot', -1), pt(4, 'bot', 1)]);
  // Raised stainless sail-pillar top bevels framing the recessed Vault tonneau cover (S3 -> S4)!
  const sailIn = (i, sgn) => [ST[i][0], ST[i][6] - .01, sgn * (ST[i][7] - .09)];
  const sailDrop = (i, sgn) => [ST[i][0], ST[i][6] - .07, sgn * (ST[i][7] - .09)];
  steelQuads.push([pt(3, 'top', 1), sailIn(3, 1), sailIn(4, 1), pt(4, 'top', 1)]);
  steelQuads.push([sailIn(3, -1), pt(3, 'top', -1), pt(4, 'top', -1), sailIn(4, -1)]);
  // Inner vertical 6 cm sail-rail drops down to the recessed tonneau bed!
  steelQuads.push([sailIn(3, 1), sailDrop(3, 1), sailDrop(4, 1), sailIn(4, 1)]);
  steelQuads.push([sailDrop(3, -1), sailIn(3, -1), sailIn(4, -1), sailDrop(4, -1)]);

  const bodyMesh = new THREE.Mesh(makeFacetGeo(steelQuads), steelMat);
  bodyMesh.castShadow = true;
  bodyMesh.receiveShadow = true;
  g.add(bodyMesh);

  // Solid matte-black underbody belly pan (so low angles never see hollow underside!)
  const belly = new THREE.Mesh(new THREE.BoxGeometry(5.36, .10, 1.76), rubberMat);
  belly.position.set(0, .42, 0); g.add(belly);

  // --- ITERATION 2: FLUSH CONTINUOUS WINDSHIELD, PANORAMIC GLASS ROOF, TAPERED SIDE WINDOWS & 4-FT GIGA-WIPER ---
  const glassQuads = [];
  // Continuous coplanar windshield (S1.top -> S2.top, lifted +0.008 m cleanly above cowl seam)
  const wLift = .008;
  glassQuads.push([
    [ST[2][0], ST[2][6] + wLift, -ST[2][7] + .02],
    [ST[2][0], ST[2][6] + wLift, ST[2][7] - .02],
    [ST[1][0] + .02, ST[1][6] + wLift, ST[1][7] - .02],
    [ST[1][0] + .02, ST[1][6] + wLift, -ST[1][7] + .02],
  ]);
  // Flush panoramic glass roof (S2.top -> S3.top)
  glassQuads.push([
    [ST[3][0], ST[3][6] + wLift, -ST[3][7] + .03],
    [ST[3][0], ST[3][6] + wLift, ST[3][7] - .03],
    [ST[2][0], ST[2][6] + wLift, ST[2][7] - .03],
    [ST[2][0], ST[2][6] + wLift, -ST[2][7] + .03],
  ]);
  // Tapered coplanar side cabin windows on BOTH flanks (interpolated strictly on the upper cabin sloped plane + 0.014 m outward!)
  const cabinPt = (x, fracY, sgn, off = .014) => {
    const seg = x >= ST[2][0] ? [ST[1], ST[2]] : [ST[2], ST[3]];
    const u = Math.max(0, Math.min(1, (x - seg[0][0]) / (seg[1][0] - seg[0][0])));
    const yB = seg[0][4] + (seg[1][4] - seg[0][4]) * u;
    const zB = seg[0][5] + (seg[1][5] - seg[0][5]) * u;
    const yT = seg[0][6] + (seg[1][6] - seg[0][6]) * u;
    const zT = seg[0][7] + (seg[1][7] - seg[0][7]) * u;
    const y = yB + (yT - yB) * fracY;
    const z = zB + (zT - zB) * fracY;
    // Outward normal of sloped side cheek is approx (0, 0.42, sgn * 0.91)
    return [x, y + off * .42, sgn * (z + off * .91)];
  };
  for (const sgn of [-1, 1]) {
    // Front door trapezoidal window + tiny front quarter window
    const f0 = cabinPt(1.52, .12, sgn), f1 = cabinPt(0.06, .12, sgn), f2 = cabinPt(0.06, .89, sgn), f3 = cabinPt(1.24, .84, sgn);
    // Rear door trapezoidal window
    const r0 = cabinPt(-0.04, .12, sgn), r1 = cabinPt(-0.76, .14, sgn), r2 = cabinPt(-0.76, .86, sgn), r3 = cabinPt(-0.04, .89, sgn);
    if (sgn > 0) {
      glassQuads.push([f1, f0, f3, f2], [r1, r0, r3, r2]);
    } else {
      glassQuads.push([f0, f1, f2, f3], [r0, r1, r2, r3]);
    }
  }
  const glassMesh = new THREE.Mesh(makeFacetGeo(glassQuads), glassMat);
  g.add(glassMesh);

  // Crisp black A-pillar & B-pillar trim strips + iconic 4-foot single GIGA-WIPER resting clearly above driver-side (-Z) windshield glass!
  const wPitch = Math.atan2(ST[2][6] - ST[1][6], ST[1][0] - ST[2][0]);
  const wiperBase = new THREE.Mesh(new THREE.BoxGeometry(.16, .06, .09), trimMat);
  wiperBase.position.set(1.62, 1.22, -.82);
  g.add(wiperBase);
  const wiper = new THREE.Mesh(new THREE.BoxGeometry(1.48, .052, .048), trimMat);
  wiper.position.set(.94, 1.495, -.74);
  wiper.rotation.set(0, .10, -wPitch);
  g.add(wiper);
  // Subtle black cabin B-pillar divider & ultra-crisp laser-cut stainless door/panel seam hairlines on both flanks!
  for (const sgn of [-1, 1]) {
    // B-pillar matte-black structural divider between front & rear side windows
    const bp0 = cabinPt(0.06, .10, sgn, .016), bp1 = cabinPt(-0.04, .10, sgn, .016), bp2 = cabinPt(-0.04, .91, sgn, .016), bp3 = cabinPt(0.06, .91, sgn, .016);
    const bpGeo = makeFacetGeo([sgn > 0 ? [bp1, bp0, bp3, bp2] : [bp0, bp1, bp2, bp3]]);
    g.add(new THREE.Mesh(bpGeo, trimMat));
    // Hairline flush vertical door panel seams on lower stainless flanks (interpolated strictly on flank plane +0.004 m!)
    for (const sx of [1.24, 0.02, -0.92]) {
      const seg = sx >= ST[2][0] ? [ST[1], ST[2]] : (sx >= ST[3][0] ? [ST[2], ST[3]] : [ST[3], ST[4]]);
      const u = Math.max(0, Math.min(1, (sx - seg[0][0]) / (seg[1][0] - seg[0][0])));
      const zMid = ((seg[0][3] + seg[0][5]) * .5) + (((seg[1][3] + seg[1][5]) * .5) - ((seg[0][3] + seg[0][5]) * .5)) * u;
      const seam = new THREE.Mesh(new THREE.BoxGeometry(.007, .64, .008), seamMat);
      seam.position.set(sx, .83, sgn * (zMid + .005));
      seam.rotation.x = sgn * -.08;
      g.add(seam);
    }
    // Tesla Autopilot / FSD front fender repeater camera pod!
    const camPod = new THREE.Mesh(new THREE.BoxGeometry(.15, .05, .04), trimMat);
    camPod.position.set(1.36, 1.02, sgn * 1.015);
    g.add(camPod);
  }

  // --- ITERATION 3: RECESSED 18-SLAT MOTORIZED VAULT TONNEAU COVER & TAILGATE LICENSE PLATE ---
  const tonneauQuads = [[
    sailDrop(4, -1),
    sailDrop(4, 1),
    sailDrop(3, 1),
    sailDrop(3, -1),
  ]];
  const tonneauMesh = new THREE.Mesh(makeFacetGeo(tonneauQuads), tonneauMat);
  g.add(tonneauMesh);
  // Black rear header trim bar between panoramic glass roof & Vault tonneau
  const hdr = new THREE.Mesh(new THREE.BoxGeometry(.08, .06, 1.44), trimMat);
  hdr.position.set(-.78, 1.61, 0); g.add(hdr);

  // --- ITERATION 4: AUTHENTIC 3-SEGMENT MITERED TRAPEZOIDAL FENDER FLARES, WHEEL WELLS & LOWER CLADDING ---
  // Sculpted flush V-prow matte-black front bumper + lower angled skid plate + dual recovery tow hooks!
  const fBumpCtr = new THREE.Mesh(new THREE.BoxGeometry(.22, .25, 1.32), trimMat);
  fBumpCtr.position.set(2.76, .495, 0); g.add(fBumpCtr);
  for (const sgn of [-1, 1]) {
    const fCheek = new THREE.Mesh(new THREE.BoxGeometry(.22, .25, .64), trimMat);
    fCheek.position.set(2.71, .495, sgn * .71);
    fCheek.rotation.y = -sgn * .13;
    g.add(fCheek);
  }
  const fIntake = new THREE.Mesh(new THREE.BoxGeometry(.05, .10, 1.12), rubberMat);
  fIntake.position.set(2.85, .48, 0); g.add(fIntake);
  const fSkid = new THREE.Mesh(new THREE.BoxGeometry(.34, .14, 1.56), trimMat);
  fSkid.position.set(2.58, .36, 0); fSkid.rotation.z = -.45; g.add(fSkid);
  for (const tz of [-.48, .48]) {
    const hook = new THREE.Mesh(new THREE.BoxGeometry(.14, .055, .085), trimMat);
    hook.position.set(2.85, .44, tz); g.add(hook);
  }
  // Rear matte-black stepped bumper + lower diffuser + hitch cover + crisp recessed TX CYBRTRK plate on stainless tailgate!
  const rBump = new THREE.Mesh(new THREE.BoxGeometry(.22, .26, 1.98), trimMat);
  rBump.position.set(-2.79, .50, 0); g.add(rBump);
  const rHitch = new THREE.Mesh(new THREE.BoxGeometry(.05, .14, .34), rubberMat);
  rHitch.position.set(-2.89, .48, 0); g.add(rHitch);
  const rSkid = new THREE.Mesh(new THREE.BoxGeometry(.26, .14, 1.70), trimMat);
  rSkid.position.set(-2.66, .37, 0); rSkid.rotation.z = .38; g.add(rSkid);
  const platePocket = new THREE.Mesh(new THREE.BoxGeometry(.04, .21, .42), trimMat);
  platePocket.position.set(-2.835, .74, 0); g.add(platePocket);
  const plateMesh = new THREE.Mesh(new THREE.PlaneGeometry(.34, .17), new THREE.MeshBasicMaterial({ map: assets.plateTex }));
  plateMesh.position.set(-2.86, .74, 0); plateMesh.rotation.y = -Math.PI / 2; g.add(plateMesh);
  // Subtle matte-black tailgate backup camera bezel tucked right under rear taillight bar
  const rCam = new THREE.Mesh(new THREE.BoxGeometry(.04, .04, .12), trimMat);
  rCam.position.set(-2.84, 1.11, 0); g.add(rCam);

  // Full-length matte-black rocker cladding + 3-segment angular trapezoidal wheel-arch flares + dark recessed wheel wells!
  for (const sgn of [-1, 1]) {
    const cz = sgn * 1.00;
    // Center rocker sill between wheel arches
    const midSill = new THREE.Mesh(new THREE.BoxGeometry(2.44, .16, .12), trimMat);
    midSill.position.set(0.03, .44, cz); g.add(midSill);
    // Front & rear lower bumper-to-arch rocker corners
    const fSill = new THREE.Mesh(new THREE.BoxGeometry(.44, .16, .12), trimMat);
    fSill.position.set(2.58, .46, cz); g.add(fSill);
    const rSill = new THREE.Mesh(new THREE.BoxGeometry(.52, .16, .12), trimMat);
    rSill.position.set(-2.54, .46, cz); g.add(rSill);

    for (const [wx, isFront] of [[1.84, true], [-1.78, false]]) {
      // Dark recessed inner wheel-well housing so body steel never clips through spinning tires!
      const tub = new THREE.Mesh(new THREE.BoxGeometry(1.14, .56, .34), rubberMat);
      tub.position.set(wx, .64, sgn * .83); g.add(tub);
      // True 3-segment mitered angular trapezoidal Cybertruck fender flare!
      const topBar = new THREE.Mesh(new THREE.BoxGeometry(.64, .12, .15), trimMat);
      topBar.position.set(wx, .97, cz + sgn * .02); g.add(topBar);
      const legF = new THREE.Mesh(new THREE.BoxGeometry(.56, .12, .15), trimMat);
      legF.position.set(wx + .44, .74, cz + sgn * .02); legF.rotation.z = -1.04; g.add(legF);
      const legR = new THREE.Mesh(new THREE.BoxGeometry(.56, .12, .15), trimMat);
      legR.position.set(wx - .44, .74, cz + sgn * .02); legR.rotation.z = 1.04; g.add(legR);
      // Real DOT amber (front) & red (rear) fender-flare side marker LEDs!
      const mk = new THREE.Mesh(
        new THREE.BoxGeometry(.09, .028, .02),
        new THREE.MeshBasicMaterial({ color: isFront ? 0xffa012 : 0xff2828 })
      );
      mk.position.set(wx + (isFront ? .46 : -.46), .80, cz + sgn * .10); g.add(mk);
    }
  }

  // --- ITERATION 6: TRUE PRODUCTION CYBERTRUCK LIGHTING SIGNATURE ---
  // Razor-thin V-angled full-width crisp white LED DRL lightbar tucked cleanly under the frunk hood seam!
  const drlMat = new THREE.MeshBasicMaterial({ color: 0xdceef5 });
  for (const sgn of [-1, 1]) {
    const drlHalf = new THREE.Mesh(new THREE.BoxGeometry(.042, .042, .96), drlMat);
    drlHalf.position.set(2.805, .975, sgn * .475);
    drlHalf.rotation.y = -sgn * .092;
    g.add(drlHalf);
  }
  // REAL lower-bumper recessed projector headlights tucked cleanly along V-prow bumper slot!
  const hlMat = new THREE.MeshBasicMaterial({ color: 0xd4eaf4 });
  for (const sgn of [-1, 1]) {
    const hlSlot = new THREE.Mesh(new THREE.BoxGeometry(.05, .06, .38), rubberMat);
    hlSlot.position.set(2.785, .645, sgn * .62);
    hlSlot.rotation.y = -sgn * .095;
    g.add(hlSlot);
    const hlPod = new THREE.Mesh(new THREE.BoxGeometry(.036, .034, .30), hlMat);
    hlPod.position.set(2.798, .645, sgn * .62);
    hlPod.rotation.y = -sgn * .095;
    g.add(hlPod);
  }
  // Full-width recessed 3-zone red LED rear taillight bar (intensifies dynamically when braking!)
  const rearBarMat = new THREE.MeshBasicMaterial({ color: 0xff2020 });
  const rRecess = new THREE.Mesh(new THREE.BoxGeometry(.05, .09, 1.94), rubberMat);
  rRecess.position.set(-2.835, 1.19, 0); g.add(rRecess);
  const rBar = new THREE.Mesh(new THREE.BoxGeometry(.045, .052, 1.90), rearBarMat);
  rBar.position.set(-2.855, 1.19, 0); g.add(rBar);
  // Center high-mount LED brake strip at top of rear roof header
  const chmsl = new THREE.Mesh(new THREE.BoxGeometry(.04, .035, .52), rearBarMat);
  chmsl.position.set(-.80, 1.635, 0); g.add(chmsl);

  // Subtle translucent headlight beams visible at dusk/night
  const beamMat = new THREE.MeshBasicMaterial({ color: 0xe0f7ff, transparent: true, opacity: .16, depthWrite: false, blending: THREE.AdditiveBlending });
  const headBeams = new THREE.Group();
  for (const cz of [-.64, .64]) {
    const cone = new THREE.Mesh(new THREE.ConeGeometry(1.4, 12, 10, 1, true), beamMat);
    cone.rotation.z = Math.PI / 2;
    cone.position.set(8.8, .69, cz);
    headBeams.add(cone);
  }
  headBeams.visible = false;
  g.add(headBeams);

  // --- ITERATION 7: AUTHENTIC SHARP TRIANGULAR MATTE-BLACK CYBERTRUCK SIDE MIRRORS ---
  const mirShape = new THREE.Shape();
  mirShape.moveTo(0, 0);
  mirShape.lineTo(.24, -.04);
  mirShape.lineTo(.06, .13);
  mirShape.closePath();
  const mirGeo = new THREE.ExtrudeGeometry(mirShape, { depth: .08, bevelEnabled: false });
  for (const sgn of [-1, 1]) {
    const stalk = new THREE.Mesh(new THREE.BoxGeometry(.08, .04, .18), trimMat);
    stalk.position.set(1.26, 1.21, sgn * 1.03); g.add(stalk);
    const mir = new THREE.Mesh(mirGeo, trimMat);
    mir.position.set(1.18, 1.18, sgn > 0 ? 1.10 : -1.18);
    mir.rotation.y = sgn * -.28;
    g.add(mir);
  }

  // --- ITERATION 9: SOFT FEATHERED RADIAL GROUND CONTACT SHADOW (ZERO HARSH RECTANGLE!) ---
  const shd = new THREE.Mesh(
    new THREE.PlaneGeometry(6.3, 2.75),
    new THREE.MeshBasicMaterial({ map: assets.shadowTex, transparent: true, opacity: .88, depthWrite: false })
  );
  shd.rotation.x = -Math.PI / 2; shd.position.y = .025; g.add(shd);

  // --- ITERATION 5: 20" 7-SPOKE GEOMETRIC AERO WHEELS & 35" GOODYEAR TERRITORY RT TIRES ---
  const tireR = .445, tireW = .30;
  const treadGeo = new THREE.CylinderGeometry(tireR, tireR, tireW, 20, 1, true);
  treadGeo.rotateX(Math.PI / 2);
  const sideGeo = new THREE.CircleGeometry(tireR, 20);
  const wheelSideMat = new THREE.MeshStandardMaterial({ map: assets.wheelTex, roughness: .58, metalness: .28 });
  const rimInnerMat = new THREE.MeshStandardMaterial({ color: 0x16191e, roughness: .88, metalness: .15 });
  const wheels = [];
  for (const [wx, wz, isFront] of [[1.84, -.91, true], [1.84, .91, true], [-1.78, -.91, false], [-1.78, .91, false]]) {
    const piv = new THREE.Group();
    piv.position.set(wx, tireR, wz);
    const spin = new THREE.Group();
    // Rugged tread cylinder
    const tread = new THREE.Mesh(treadGeo, rubberMat);
    tread.castShadow = true;
    spin.add(tread);
    // Outer & inner textured 7-spoke Cybertruck aero wheel faces!
    const outFace = new THREE.Mesh(sideGeo, wheelSideMat);
    outFace.position.z = wz > 0 ? tireW / 2 + .002 : -tireW / 2 - .002;
    if (wz < 0) outFace.rotation.y = Math.PI;
    spin.add(outFace);
    const inFace = new THREE.Mesh(sideGeo, rimInnerMat);
    inFace.position.z = wz > 0 ? -tireW / 2 - .002 : tireW / 2 + .002;
    if (wz > 0) inFace.rotation.y = Math.PI;
    spin.add(inFace);
    // 3D raised center heptagonal aero hub cap boss for crisp close-up depth!
    const boss = new THREE.Mesh(new THREE.CylinderGeometry(.09, .11, .035, 7), trimMat);
    boss.rotation.x = Math.PI / 2;
    boss.position.z = wz > 0 ? tireW / 2 + .012 : -tireW / 2 - .012;
    spin.add(boss);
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
