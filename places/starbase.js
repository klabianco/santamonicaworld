// Starbase, Boca Chica, Texas — Earthskip 1:1 Living SpaceX Orbital Launch Site
// Grounded in real Google Places photos of SpaceX Starbase (25.9972 N, 97.1560 W):
// - Twin 146 m Mechazilla Launch & Catch Towers: Pad A (Tower 1) + Pad B (Tower 2, 2025-2026!)
// - 22 m Orbital Launch Mount A + 121 m Full-Stack Starship & Super Heavy + horizontal flame-trench jet
// - Real-time 45 s Launch -> Stage Sep -> Supersonic Double Sonic Boom -> Return -> Mechazilla Chopstick Catch
// - Drivable Stainless-Steel Cybertruck (WASD/Arrows + chase camera + LED lightbars + instant EV torque!)
// - Real 4-Vehicle Gate A3 Rocket Garden (3 Starships + Super Heavy + yellow purge ducts + crane + slat fence)
// - Orbital Cryogenic Tank Farm + Cryo Pump House + Overhead Pipe Bridge + Red LOX Semi Tanker & Crew Pickups
// - Highway 4 Double-Yellow Markings + Launch Hazard Flashing LED Roadblock Gate
// - Iconic Matte-Black 'S T A R B A S E' Monument Wall + 'CYBERTRUCK ONLY' Parking
// - Starfactory & 81 m MegaBays 1 & 2 (with glowing interior Starship stacking) + Boca Chica Beach & Gulf Surf

const TOWER_A = { x: 4, y: 42 };
const OLM_A = { x: 24, y: 34 };
const TOWER_B = { x: 112, y: 84 };
const OLM_B = { x: 132, y: 76 };
const OLM_H = 22.0;          // 22 m tall Orbital Launch Mount deck
const BOOSTER_H = 71.0;      // 71 m Super Heavy Booster (9 m diameter)
const SHIP_H = 50.0;         // 50 m Starship Upper Stage (9 m diameter)
const TOWER_H = 146.0;       // 146 m Mechazilla Launch & Catch Tower

const SPOTS = [
  { id: 'pad', label: '📍 Pad', x: -123, y: -112, ang: -0.78, pitch: -0.26, title: 'Highway 4 Launch Vista' },
  { id: 'sign', label: '📍 Sign', x: -127, y: -101, ang: -1.86, pitch: -0.04, title: 'STARBASE Monument & Cybertrucks' },
  { id: 'garden', label: '📍 Rockets', x: -178, y: -108, ang: -1.62, pitch: -0.22, title: 'Gate A3 Rocket Garden' },
  { id: 'beach', label: '📍 Beach', x: 164, y: -18, ang: -0.18, pitch: -0.04, title: 'Boca Chica Beach & Gulf' },
];

const S = {
  built: false,
  pk: null,
  placeRef: null,
  W3: null,
  Z0: 2.4,
  booster: null,
  ship: null,
  carriage: null,
  armL: null,
  armR: null,
  qdArm: null,
  bPlume: null,
  sPlume: null,
  trenchJet: null,
  deluge: null,
  padGlow: null,
  padLight: null,
  beacons: [],
  ventPuffs: [],
  surfStrips: [],
  gateBar: null,
  ledIdle: null,
  ledWarn: null,
  // Drivable Cybertruck state
  ct: {
    group: null,
    wheels: [],
    rearBarMat: null,
    active: false,
    x: -116,
    y: -106,
    ang: -0.62,
    speed: 0,
    steer: 0,
    wheelSpin: 0,
    humT: 0,
  },
  // HUD elements
  hud: null,
  statusEl: null,
  launchBtn: null,
  driveBtn: null,
  spotBtn: null,
  spotIdx: 0,
  wasInStarbase: false,
  // Launch sequence state
  phase: 'idle',      // 'idle' | 'countdown' | 'ascent' | 'sep' | 'return' | 'catch' | 'lower'
  t: 0,
  lastAlt: OLM_H,
  lastBeep: 99,
  sonicBoomDone: false,
  rumbleT: 0,
  skyPreset: 'day',
  api: null,
};

function makeSteelTex(canvasTex) {
  return canvasTex(256, 512, (x, w, h) => {
    const gd = x.createLinearGradient(0, 0, w, 0);
    gd.addColorStop(0, '#8d949c');
    gd.addColorStop(.22, '#d8dfe6');
    gd.addColorStop(.45, '#f4f8fc');
    gd.addColorStop(.68, '#b5bdc6');
    gd.addColorStop(.88, '#dce2e8');
    gd.addColorStop(1, '#8d949c');
    x.fillStyle = gd;
    x.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 22) {
      x.fillStyle = 'rgba(40,48,58,.28)';
      x.fillRect(0, y, w, 2);
      x.fillStyle = 'rgba(255,255,255,.22)';
      x.fillRect(0, y + 2, w, 1);
    }
    for (const vx of [42, 128, 214]) {
      x.fillStyle = 'rgba(30,38,48,.16)';
      x.fillRect(vx, 0, 1, h);
    }
  }, true);
}

function makeShipHullTex(canvasTex) {
  return canvasTex(512, 512, (x, w, h) => {
    const gd = x.createLinearGradient(0, 0, w / 2, 0);
    gd.addColorStop(0, '#9aa2aa');
    gd.addColorStop(.35, '#eef3f8');
    gd.addColorStop(.7, '#c2cad2');
    gd.addColorStop(1, '#8c949c');
    x.fillStyle = gd;
    x.fillRect(0, 0, w / 2, h);
    for (let y = 0; y < h; y += 24) {
      x.fillStyle = 'rgba(30,38,48,.28)';
      x.fillRect(0, y, w / 2, 2);
    }
    // Matte-black hexagonal heat-shield tiles
    x.fillStyle = '#181a1e';
    x.fillRect(w / 2, 0, w / 2, h);
    x.strokeStyle = 'rgba(72,78,88,.45)';
    x.lineWidth = 1;
    for (let y = 0; y < h; y += 10) {
      const off = ((y / 10) % 2) * 8;
      for (let cx = w / 2; cx < w; cx += 16) {
        x.strokeRect(cx + off, y, 15, 9);
      }
    }
    x.fillStyle = '#1f2937';
    x.font = '900 18px Nunito, sans-serif';
    x.textAlign = 'center';
    x.fillText('S P A C E X', w * 0.25, h * 0.42);
  }, true);
}

// Cybertruck oriented with FRONT facing +X so rotation.y = -ang matches Earthskip headings!
function buildCybertruck(THREE, steelMat, darkGlass, tireMat, withRefs = false) {
  const g = new THREE.Group();
  const sh = new THREE.Shape();
  // Mirror profile so +X is the sloping front nose & -X is the rear tonneau/tailgate
  sh.moveTo(2.84, .42);
  sh.lineTo(2.78, 1.05);
  sh.lineTo(1.40, 1.24);
  sh.lineTo(-.15, 1.78);     // sharp apex roof peak!
  sh.lineTo(-2.74, 1.18);
  sh.lineTo(-2.84, .44);
  sh.closePath();
  const bodyGeo = new THREE.ExtrudeGeometry(sh, { depth: 1.98, bevelEnabled: false });
  bodyGeo.translate(0, 0, -0.99);
  g.add(new THREE.Mesh(bodyGeo, steelMat));
  // Dark tinted windshield + angular side glass
  const win = new THREE.Mesh(new THREE.BoxGeometry(2.35, .44, 2.01), darkGlass);
  win.position.set(.18, 1.32, 0);
  win.rotation.z = -.12;
  g.add(win);
  // Black tonneau vault bed cover
  const bed = new THREE.Mesh(new THREE.BoxGeometry(2.2, .08, 1.88), tireMat);
  bed.position.set(-1.55, 1.46, 0);
  bed.rotation.z = .21;
  g.add(bed);
  // Signature full-width glowing white front LED lightbar (+X) & red rear LED lightbar (-X)
  const fBar = new THREE.Mesh(new THREE.BoxGeometry(.07, .08, 1.98), new THREE.MeshBasicMaterial({ color: 0xeefbff }));
  fBar.position.set(2.83, 1.02, 0); g.add(fBar);
  const rearBarMat = new THREE.MeshBasicMaterial({ color: 0xff2828 });
  const rBar = new THREE.Mesh(new THREE.BoxGeometry(.07, .08, 1.98), rearBarMat);
  rBar.position.set(-2.83, 1.12, 0); g.add(rBar);
  // 4 rugged black tires with angular alloy hubcaps
  const wGeo = new THREE.CylinderGeometry(.44, .44, .32, 14);
  wGeo.rotateX(Math.PI / 2);
  const hubGeo = new THREE.CylinderGeometry(.22, .22, .34, 7);
  hubGeo.rotateX(Math.PI / 2);
  const wheels = [];
  for (const [wx, wz, isFront] of [[1.78, -.92, true], [1.78, .92, true], [-1.78, -.92, false], [-1.78, .92, false]]) {
    const piv = new THREE.Group();
    piv.position.set(wx, .44, wz);
    const spin = new THREE.Group();
    spin.add(new THREE.Mesh(wGeo, tireMat));
    spin.add(new THREE.Mesh(hubGeo, steelMat));
    piv.add(spin);
    g.add(piv);
    wheels.push({ piv, spin, isFront });
  }
  return withRefs ? { group: g, wheels, rearBarMat } : g;
}

function buildStarshipUpper(THREE, shipMat, blackMat, darkSteel) {
  const g = new THREE.Group();
  const R = 4.5;
  const cyl = new THREE.Mesh(new THREE.CylinderGeometry(R, R, 32, 28, 1), shipMat);
  cyl.position.y = 16;
  g.add(cyl);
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
  const aftShape = new THREE.Shape();
  aftShape.moveTo(0, 0); aftShape.lineTo(3.9, .4); aftShape.lineTo(3.5, 11.5); aftShape.lineTo(0, 17.5); aftShape.closePath();
  const aftGeo = new THREE.ExtrudeGeometry(aftShape, { depth: .45, bevelEnabled: false });
  aftGeo.translate(0, 0, -0.225);
  for (const sgn of [-1, 1]) {
    const f = new THREE.Mesh(aftGeo, darkSteel);
    f.position.set(sgn * (R - .15), 1.0, 0);
    if (sgn < 0) f.scale.x = -1;
    g.add(f);
  }
  const fwdShape = new THREE.Shape();
  fwdShape.moveTo(0, 0); fwdShape.lineTo(2.7, .8); fwdShape.lineTo(2.2, 6.2); fwdShape.lineTo(0, 9.2); fwdShape.closePath();
  const fwdGeo = new THREE.ExtrudeGeometry(fwdShape, { depth: .36, bevelEnabled: false });
  fwdGeo.translate(0, 0, -0.18);
  for (const sgn of [-1, 1]) {
    const f = new THREE.Mesh(fwdGeo, darkSteel);
    f.position.set(sgn * (R - .85), 37.2, 0);
    if (sgn < 0) f.scale.x = -1;
    g.add(f);
  }
  const bellGeo = new THREE.CylinderGeometry(.38, .92, 2.2, 10);
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2;
    const b = new THREE.Mesh(bellGeo, blackMat);
    b.position.set(Math.cos(a) * 2.1, -0.8, Math.sin(a) * 2.1);
    g.add(b);
  }
  return g;
}

function buildSuperHeavy(THREE, steelMat, darkSteel, blackMat) {
  const g = new THREE.Group();
  const R = 4.5;
  const cyl = new THREE.Mesh(new THREE.CylinderGeometry(R, R, 69, 28, 1), steelMat);
  cyl.position.y = 34.5; g.add(cyl);
  const hsr = new THREE.Mesh(new THREE.CylinderGeometry(R + .06, R + .06, 2.2, 24), darkSteel);
  hsr.position.y = 70.1; g.add(hsr);
  const finGeo = new THREE.BoxGeometry(3.4, .45, 2.4);
  for (let i = 0; i < 4; i++) {
    const a = (i * Math.PI) / 2 + Math.PI / 4;
    const fin = new THREE.Mesh(finGeo, darkSteel);
    fin.position.set(Math.cos(a) * (R + 1.55), 65.5, Math.sin(a) * (R + 1.55));
    fin.rotation.y = -a; g.add(fin);
  }
  for (const sgn of [-1, 1]) {
    const pin = new THREE.Mesh(new THREE.BoxGeometry(1.1, .75, .75), darkSteel);
    pin.position.set(sgn * (R + .45), 63.0, 0); g.add(pin);
    const ch = new THREE.Mesh(new THREE.BoxGeometry(.55, 58, .85), darkSteel);
    ch.position.set(sgn * (R + .12), 30, 0); g.add(ch);
  }
  const bellGeo = new THREE.CylinderGeometry(.28, .58, 1.8, 8);
  for (let i = 0; i < 20; i++) {
    const a = (i / 20) * Math.PI * 2;
    const b = new THREE.Mesh(bellGeo, blackMat);
    b.position.set(Math.cos(a) * 3.75, -0.7, Math.sin(a) * 3.75); g.add(b);
  }
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2;
    const b = new THREE.Mesh(bellGeo, blackMat);
    b.position.set(Math.cos(a) * 2.15, -0.7, Math.sin(a) * 2.15); g.add(b);
  }
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2;
    const b = new THREE.Mesh(bellGeo, blackMat);
    b.position.set(Math.cos(a) * .78, -0.7, Math.sin(a) * .78); g.add(b);
  }
  return g;
}

function buildMechazillaTower(THREE, towerSteel, darkSteel, concreteMat, whiteTankMat, padDir, padDist, carriageY, armSpread, beacons) {
  const towerG = new THREE.Group();
  const half = 6.0, bays = 9, bayH = 16.0;
  const ped = new THREE.Mesh(new THREE.BoxGeometry(16, 4.5, 16), concreteMat);
  ped.position.y = 2.25; towerG.add(ped);
  const colGeo = new THREE.BoxGeometry(1.15, TOWER_H, 1.15);
  for (const cx of [-half, half]) for (const cz of [-half, half]) {
    const c = new THREE.Mesh(colGeo, towerSteel);
    c.position.set(cx, TOWER_H / 2, cz); towerG.add(c);
  }
  const hBeamX = new THREE.BoxGeometry(half * 2, .55, .55);
  const hBeamZ = new THREE.BoxGeometry(.55, .55, half * 2);
  const diagLen = Math.hypot(half * 2, bayH), diagAng = Math.atan2(bayH, half * 2);
  const diagGeoX = new THREE.BoxGeometry(diagLen, .38, .38);
  const diagGeoZ = new THREE.BoxGeometry(.38, .38, diagLen);
  for (let b = 0; b < bays; b++) {
    const yBase = 2 + b * bayH, yTop = yBase + bayH, yMid = (yBase + yTop) / 2;
    for (const sgn of [-1, 1]) {
      const hx = new THREE.Mesh(hBeamX, towerSteel); hx.position.set(0, yTop, sgn * half); towerG.add(hx);
      const hz = new THREE.Mesh(hBeamZ, towerSteel); hz.position.set(sgn * half, yTop, 0); towerG.add(hz);
      const dx1 = new THREE.Mesh(diagGeoX, towerSteel); dx1.position.set(0, yMid, sgn * half); dx1.rotation.z = diagAng; towerG.add(dx1);
      const dx2 = new THREE.Mesh(diagGeoX, towerSteel); dx2.position.set(0, yMid, sgn * half); dx2.rotation.z = -diagAng; towerG.add(dx2);
      const dz1 = new THREE.Mesh(diagGeoZ, towerSteel); dz1.position.set(sgn * half, yMid, 0); dz1.rotation.x = diagAng; towerG.add(dz1);
      const dz2 = new THREE.Mesh(diagGeoZ, towerSteel); dz2.position.set(sgn * half, yMid, 0); dz2.rotation.x = -diagAng; towerG.add(dz2);
    }
  }
  const crown = new THREE.Mesh(new THREE.BoxGeometry(13.2, 1.4, 13.2), darkSteel);
  crown.position.y = TOWER_H; towerG.add(crown);
  const mast = new THREE.Mesh(new THREE.CylinderGeometry(.12, .32, 11, 8), towerSteel);
  mast.position.y = TOWER_H + 5.5; towerG.add(mast);
  for (const [bx, by, bz] of [[0, TOWER_H + 11.2, 0], [-half, TOWER_H + 1.2, -half], [half, TOWER_H + 1.2, half]]) {
    const bm = new THREE.Mesh(new THREE.SphereGeometry(.55, 8, 6), new THREE.MeshBasicMaterial({ color: 0xff2020 }));
    bm.position.set(bx, by, bz); towerG.add(bm); beacons.push(bm);
  }
  const carriage = new THREE.Group();
  carriage.position.set(0, carriageY, 0);
  carriage.rotation.y = -padDir;
  carriage.add(new THREE.Mesh(new THREE.BoxGeometry(13.8, 9.5, 13.8), darkSteel));
  const makeChopstick = sgn => {
    const piv = new THREE.Group();
    piv.position.set(6.4, 0, sgn * 5.2);
    const armLen = padDist + 6.5;
    const beam = new THREE.Mesh(new THREE.BoxGeometry(armLen, 3.6, 1.45), towerSteel);
    beam.position.set(armLen / 2, 0, 0); piv.add(beam);
    const rail = new THREE.Mesh(new THREE.BoxGeometry(armLen - 4, 1.1, .55), whiteTankMat);
    rail.position.set(armLen / 2 + 1, 1.4, -sgn * .85); piv.add(rail);
    piv.rotation.y = sgn * armSpread;
    return piv;
  };
  const armL = makeChopstick(1), armR = makeChopstick(-1);
  carriage.add(armL, armR);
  towerG.add(carriage);
  return { towerG, carriage, armL, armR };
}

function buildExhaustPlume(THREE, outerR, len, coreCol, midCol, outerCol) {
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
    new THREE.MeshBasicMaterial({ color: outerCol, transparent: true, opacity: .42, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending })
  );
  c3.rotation.x = Math.PI; c3.position.y = -len * 0.64;
  for (let i = 0; i < 5; i++) {
    const d = new THREE.Mesh(
      new THREE.OctahedronGeometry(outerR * (0.34 - i * 0.045), 0),
      new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .9, depthWrite: false, blending: THREE.AdditiveBlending })
    );
    d.scale.set(1, 2.2, 1);
    d.position.y = -4.5 - i * (len * 0.14);
    g.add(d);
  }
  g.add(c1, c2, c3);
  g.visible = false;
  return g;
}

function buildLoxSemiTruck(THREE, redMat, whiteMat, darkGlass, tireMat, steelMat) {
  const g = new THREE.Group();
  // Red Mack tractor cab (matches real Highway 4 Tank Farm photo!)
  const cab = new THREE.Mesh(new THREE.BoxGeometry(2.6, 2.5, 2.4), redMat);
  cab.position.set(5.4, 1.85, 0); g.add(cab);
  const hood = new THREE.Mesh(new THREE.BoxGeometry(2.1, 1.5, 2.1), redMat);
  hood.position.set(7.6, 1.35, 0); g.add(hood);
  const wind = new THREE.Mesh(new THREE.BoxGeometry(.12, .85, 2.15), darkGlass);
  wind.position.set(6.72, 2.45, 0); g.add(wind);
  // Chrome grille + exhaust stacks
  const gr = new THREE.Mesh(new THREE.BoxGeometry(.1, 1.15, 1.5), steelMat);
  gr.position.set(8.66, 1.35, 0); g.add(gr);
  // Long white-and-red horizontal cryogenic LOX tanker trailer
  const trailer = new THREE.Mesh(new THREE.CylinderGeometry(1.18, 1.18, 11.2, 14), whiteMat);
  trailer.rotation.z = Math.PI / 2; trailer.position.set(-1.5, 2.25, 0); g.add(trailer);
  const stripe = new THREE.Mesh(new THREE.BoxGeometry(11.0, .65, 2.38), redMat);
  stripe.position.set(-1.5, 1.45, 0); g.add(stripe);
  const wGeo = new THREE.CylinderGeometry(.52, .52, .36, 12);
  wGeo.rotateX(Math.PI / 2);
  for (const wx of [-6.0, -4.7, 3.8, 5.1, 7.6]) for (const wz of [-1.15, 1.15]) {
    const wh = new THREE.Mesh(wGeo, tireMat);
    wh.position.set(wx, .52, wz); g.add(wh);
  }
  return g;
}

function buildCrewPickup(THREE, whiteMat, darkGlass, tireMat) {
  const g = new THREE.Group();
  const body = new THREE.Mesh(new THREE.BoxGeometry(5.3, .95, 2.0), whiteMat);
  body.position.set(0, .92, 0); g.add(body);
  const cab = new THREE.Mesh(new THREE.BoxGeometry(2.3, .82, 1.92), whiteMat);
  cab.position.set(.35, 1.72, 0); g.add(cab);
  const win = new THREE.Mesh(new THREE.BoxGeometry(2.34, .56, 1.95), darkGlass);
  win.position.set(.35, 1.72, 0); g.add(win);
  const wGeo = new THREE.CylinderGeometry(.42, .42, .28, 10);
  wGeo.rotateX(Math.PI / 2);
  for (const [wx, wz] of [[-1.65, -.95], [-1.65, .95], [1.65, -.95], [1.65, .95]]) {
    const wh = new THREE.Mesh(wGeo, tireMat);
    wh.position.set(wx, .42, wz); g.add(wh);
  }
  return g;
}

function setCybertruckDriving(on) {
  if (!S.built || !S.api || !S.ct.group) return;
  const ct = S.ct;
  if (on && !ct.active) {
    ct.active = true;
    ct.speed = 0;
    ct.steer = 0;
    S.api.setCustomDrive({ active: true, speed: 0, kind: 'cybertruck' });
    const h = S.api.packGround(S.pk, ct.x, ct.y);
    S.api.syncCustomDrive(S.placeRef, ct.x, ct.y, ct.ang, h, 0);
    S.api.setCamPitch?.(-0.08);
    if (S.driveBtn) S.driveBtn.textContent = '🚶 Exit';
    S.api.sfx(220, .14, 'sine', .05, 0, 480);
    S.api.banner('⚡ CYBERTRUCK ACTIVE', 'W A S D / Arrows to drive Highway 4, Pad A/B & Boca Chica Beach · Press E to exit!');
  } else if (!on && ct.active) {
    ct.active = false;
    ct.speed = 0;
    if (ct.rearBarMat) ct.rearBarMat.color.setHex(0xff2828);
    S.api.setCustomDrive(null);
    // Step cleanly out the driver-side door (left of heading)
    const lx = ct.x - Math.sin(ct.ang) * 2.4;
    const ly = ct.y - Math.cos(ct.ang) * 2.4;
    S.api.teleportLocal(S.placeRef, lx, ly, ct.ang);
    S.api.setCamPitch?.(-0.18);
    if (S.driveBtn) S.driveBtn.textContent = '🚗 Cybertruck';
    if (S.phase === 'idle' && S.statusEl) S.statusEl.textContent = '🚀 PAD READY · L';
    S.api.sfx(160, .09, 'square', .04);
  }
}

function jumpToSpot(idx) {
  if (!S.placeRef || !S.api) return;
  if (S.ct.active) setCybertruckDriving(false);
  S.spotIdx = idx % SPOTS.length;
  const sp = SPOTS[S.spotIdx];
  S.api.teleportLocal(S.placeRef, sp.x, sp.y, sp.ang);
  S.api.setCamPitch?.(sp.pitch);
  const next = SPOTS[(S.spotIdx + 1) % SPOTS.length];
  if (S.spotBtn) S.spotBtn.textContent = next.label;
}

function mountHud(api) {
  if (S.hud) return;
  const bar = document.createElement('div');
  bar.id = 'starbaseHud';
  bar.style.cssText = 'position:fixed;left:50%;bottom:16px;transform:translateX(-50%);z-index:26;display:none;align-items:center;gap:6px;flex-wrap:nowrap;justify-content:center;padding:7px 10px;border-radius:18px;background:rgba(7,16,28,.92);border:1.5px solid rgba(46,242,255,.55);box-shadow:0 8px 28px rgba(0,0,0,.45);color:#eef8ff;font:800 13px Nunito,sans-serif;max-width:calc(100vw - 20px)';
  bar.innerHTML = `
    <span id="sbMissionTxt" style="padding:4px 8px;border-radius:10px;background:rgba(46,242,255,.12);color:#8ff6ff;letter-spacing:.02em;white-space:nowrap">🚀 PAD READY · L</span>
    <button id="sbLaunchBtn" type="button" style="border:0;border-radius:12px;padding:7px 12px;background:linear-gradient(135deg,#ff6f28,#ff3b30);color:#fff;font:900 13px Nunito,sans-serif;cursor:pointer;white-space:nowrap;box-shadow:0 3px 12px rgba(255,65,45,.45)">🚀 Launch &amp; Catch</button>
    <button id="sbDriveBtn" type="button" style="border:1px solid rgba(46,242,255,.4);border-radius:12px;padding:7px 10px;background:rgba(46,242,255,.14);color:#d8fbff;font:800 13px Nunito,sans-serif;cursor:pointer;white-space:nowrap">🚗 Cybertruck</button>
    <button id="sbSpotBtn" type="button" style="border:1px solid rgba(255,255,255,.25);border-radius:12px;padding:7px 10px;background:rgba(255,255,255,.1);color:#fff;font:800 13px Nunito,sans-serif;cursor:pointer;white-space:nowrap">📍 Sign</button>
    <button id="sbSkyBtn" type="button" style="border:1px solid rgba(255,255,255,.25);border-radius:12px;padding:7px 10px;background:rgba(255,255,255,.1);color:#fff;font:800 13px Nunito,sans-serif;cursor:pointer;white-space:nowrap">🌅 Sunset</button>
  `;
  document.body.appendChild(bar);
  S.hud = bar;
  S.statusEl = bar.querySelector('#sbMissionTxt');
  S.launchBtn = bar.querySelector('#sbLaunchBtn');
  S.driveBtn = bar.querySelector('#sbDriveBtn');
  S.spotBtn = bar.querySelector('#sbSpotBtn');
  const skyBtn = bar.querySelector('#sbSkyBtn');

  S.launchBtn.onclick = () => triggerLaunch();
  S.driveBtn.onclick = () => setCybertruckDriving(!S.ct.active);
  S.spotBtn.onclick = () => jumpToSpot(S.spotIdx + 1);
  skyBtn.onclick = () => {
    const sunsetH = [16.9, 17.45, 18.75, 19.2, 19.6, 19.9, 19.8, 19.3, 18.7, 17.9, 16.7, 16.52][new Date().getMonth()];
    if (S.skyPreset === 'day') {
      S.skyPreset = 'sunset'; api.setSkyHour(sunsetH); skyBtn.textContent = '🌙 Night';
    } else if (S.skyPreset === 'sunset') {
      S.skyPreset = 'night'; api.setSkyHour(22.5); skyBtn.textContent = '☀️ Day';
    } else {
      S.skyPreset = 'day'; api.setSkyHour(13.0); skyBtn.textContent = '🌅 Sunset';
    }
  };
  window.addEventListener('keydown', e => {
    if (api.player?.placeId !== 'starbase' || api.player.paused || document.activeElement?.tagName === 'INPUT') return;
    if (e.code === 'KeyL') triggerLaunch();
    else if (e.code === 'KeyE') setCybertruckDriving(!S.ct.active);
  });
}

function triggerLaunch() {
  if (!S.built || !S.api) return;
  if (S.phase !== 'idle') {
    resetStack();
    S.api.banner('🚀 Starship Reset on OLM A', 'Full stack ready for launch at Starbase, TX');
    return;
  }
  S.phase = 'countdown';
  S.t = 0;
  S.lastAlt = OLM_H;
  S.lastBeep = 99;
  S.sonicBoomDone = false;
  S.rumbleT = 0;
  if (S.launchBtn) S.launchBtn.textContent = '↺ Reset Stack';
  S.api.banner('🚀 T-5 SECONDS TO LAUNCH!', 'Highway 4 roadblock closed · Starship & Super Heavy ignition sequence active!');
}

function resetStack() {
  S.phase = 'idle';
  S.t = 0;
  S.lastAlt = OLM_H;
  S.sonicBoomDone = false;
  if (S.booster) { S.booster.visible = true; S.booster.position.set(0, OLM_H, 0); S.booster.rotation.set(0, 0, 0); }
  if (S.ship) { S.ship.visible = true; S.ship.position.set(0, OLM_H + BOOSTER_H, 0); S.ship.rotation.set(0, 0, 0); }
  if (S.bPlume) S.bPlume.visible = false;
  if (S.sPlume) S.sPlume.visible = false;
  if (S.trenchJet) S.trenchJet.visible = false;
  if (S.deluge) S.deluge.visible = false;
  if (S.padGlow) S.padGlow.visible = false;
  if (S.padLight) S.padLight.intensity = 0;
  if (S.carriage) S.carriage.position.y = 86;
  if (S.armL) S.armL.rotation.y = .36;
  if (S.armR) S.armR.rotation.y = -.36;
  if (S.qdArm) S.qdArm.rotation.y = 0;
  if (S.gateBar) S.gateBar.rotation.z = 1.32;
  if (S.ledIdle) S.ledIdle.visible = true;
  if (S.ledWarn) S.ledWarn.visible = false;
  if (S.launchBtn) S.launchBtn.textContent = '🚀 Launch & Catch';
  if (S.statusEl) S.statusEl.textContent = '🚀 PAD READY · L';
}

export function build(pk, g, W3, api) {
  const { THREE, std, canvasTex, mulberry, packGround } = api;
  S.api = api;
  S.pk = pk;
  S.placeRef = pk.place;
  S.W3 = W3;
  const Z0 = S.Z0 = packGround(pk, OLM_A.x, OLM_A.y);
  const P = (x, y, z = 0) => W3(x, y, Z0 + z);
  const R = mulberry(259972);

  // Materials
  const steelTex = makeSteelTex(canvasTex);
  const shipTex = makeShipHullTex(canvasTex);
  const steelMat = new THREE.MeshStandardMaterial({ map: steelTex, roughness: .26, metalness: .88 });
  const shipMat = new THREE.MeshStandardMaterial({ map: shipTex, roughness: .32, metalness: .72 });
  const towerSteel = std(0x3a424c, .45, .65);
  const darkSteel = std(0x22262c, .5, .6);
  const blackMat = std(0x16181c, .75, .2);
  const concreteMat = std(0xc4beb4, .9, .05);
  const whiteTankMat = std(0xf0f2f4, .38, .12);
  const greyTankMat = std(0x4a525a, .48, .35);
  const darkGlass = new THREE.MeshStandardMaterial({ color: 0x162432, roughness: .15, metalness: .75 });
  const tireMat = std(0x181a1c, .92, .05);
  const yellowMat = std(0xeab308, .48, .15);
  const orangeMat = std(0xf97316, .45, .1);
  const redMat = std(0xc81e1e, .42, .2);
  const blueContainerMat = std(0x1d4e89, .62, .25);
  const woodMat = std(0x8c6d4f, .9, 0);

  const root = new THREE.Group();
  S.beacons = [];

  // =========================================================================
  // 1. PAD A — 146 m MECHAZILLA TOWER 1 + OLM A + FULL-STACK 121 m STARSHIP
  // =========================================================================
  const padDirA = Math.atan2(8, 20), padDistA = Math.hypot(20, 8);
  const tA = buildMechazillaTower(THREE, towerSteel, darkSteel, concreteMat, whiteTankMat, padDirA, padDistA, 86, .36, S.beacons);
  tA.towerG.position.set(...P(TOWER_A.x, TOWER_A.y, 0));
  S.carriage = tA.carriage; S.armL = tA.armL; S.armR = tA.armR;
  // Ship Quick-Disconnect (QD) Umbilical Swing Arm at y = 52 m
  const qd = new THREE.Group();
  qd.position.set(Math.cos(padDirA) * 6.2, 52, Math.sin(padDirA) * 6.2);
  qd.rotation.y = -padDirA;
  const qdBeam = new THREE.Mesh(new THREE.BoxGeometry(15.5, 2.2, 2.4), darkSteel);
  qdBeam.position.set(7.75, 0, 0); qd.add(qdBeam);
  tA.towerG.add(qd);
  S.qdArm = qd;
  root.add(tA.towerG);

  const padG = new THREE.Group();
  padG.position.set(...P(OLM_A.x, OLM_A.y, 0));
  const apron = new THREE.Mesh(new THREE.CylinderGeometry(36, 38, .35, 32), concreteMat);
  apron.position.y = .15; padG.add(apron);
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2 + .25;
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(1.55, 2.15, OLM_H, 10), darkSteel);
    leg.position.set(Math.cos(a) * 9.8, OLM_H / 2, Math.sin(a) * 9.8); padG.add(leg);
  }
  const ringShape = new THREE.Shape();
  ringShape.absarc(0, 0, 11.8, 0, Math.PI * 2, false);
  const ringHole = new THREE.Path();
  ringHole.absarc(0, 0, 5.4, 0, Math.PI * 2, true);
  ringShape.holes.push(ringHole);
  const ringGeo = new THREE.ExtrudeGeometry(ringShape, { depth: 3.4, bevelEnabled: false });
  ringGeo.rotateX(-Math.PI / 2);
  const ringDeck = new THREE.Mesh(ringGeo, darkSteel);
  ringDeck.position.y = OLM_H - 3.4; padG.add(ringDeck);
  const plate = new THREE.Mesh(new THREE.CylinderGeometry(10.5, 12.2, 1.4, 24), towerSteel);
  plate.position.y = .7; padG.add(plate);

  // Super Heavy Booster (71 m) + Raptor 33-engine Exhaust Plume
  const booster = buildSuperHeavy(THREE, steelMat, darkSteel, blackMat);
  booster.position.y = OLM_H;
  const bPlume = buildExhaustPlume(THREE, 6.2, 66, 0xffffff, 0xffd266, 0xff5a1f);
  bPlume.position.y = -1.2; booster.add(bPlume);
  padG.add(booster); S.booster = booster; S.bPlume = bPlume;

  // Starship Upper Stage (50 m) atop Super Heavy
  const ship = buildStarshipUpper(THREE, shipMat, blackMat, darkSteel);
  ship.position.y = OLM_H + BOOSTER_H;
  const sPlume = buildExhaustPlume(THREE, 3.8, 38, 0xe8fbff, 0x5ce1ff, 0x3b82f6);
  sPlume.position.y = -1.2; ship.add(sPlume);
  padG.add(ship); S.ship = ship; S.sPlume = sPlume;

  // Horizontal fiery flame-trench blowout jets shooting sideways out from under OLM legs!
  const trenchJet = new THREE.Group();
  const tjMat = new THREE.MeshBasicMaterial({ color: 0xffb347, transparent: true, opacity: .72, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending });
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const cone = new THREE.Mesh(new THREE.ConeGeometry(4.2, 34, 12, 1, true), tjMat);
    cone.rotation.z = -Math.PI / 2;
    cone.rotation.y = a;
    cone.position.set(Math.cos(a) * 18, 3.2, -Math.sin(a) * 18);
    trenchJet.add(cone);
  }
  trenchJet.visible = false;
  padG.add(trenchJet);
  S.trenchJet = trenchJet;

  // Low, warm-lit billowing water-deluge steam cluster
  const deluge = new THREE.Group();
  const steamMat = new THREE.MeshBasicMaterial({ color: 0xffeed8, transparent: true, opacity: .34, depthWrite: false });
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2, rad = 9 + (i % 3) * 8.5;
    const sp = new THREE.Mesh(new THREE.SphereGeometry(4.2 + (i % 4) * 1.4, 12, 10), steamMat);
    sp.scale.set(1.5, .58, 1.5);
    sp.position.set(Math.cos(a) * rad, 2.2 + (i % 3) * 1.4, Math.sin(a) * rad);
    deluge.add(sp);
  }
  deluge.visible = false; padG.add(deluge); S.deluge = deluge;

  const padLight = new THREE.PointLight(0xff9a38, 0, 340, 1.4);
  padLight.position.set(0, 14, 0); padG.add(padLight); S.padLight = padLight;

  const padGlow = new THREE.Mesh(
    new THREE.CircleGeometry(48, 32),
    new THREE.MeshBasicMaterial({ color: 0xffa838, transparent: true, opacity: .65, depthWrite: false, blending: THREE.AdditiveBlending })
  );
  padGlow.rotation.x = -Math.PI / 2; padGlow.position.y = .45; padGlow.visible = false;
  padG.add(padGlow); S.padGlow = padGlow;

  // Stadium floodlight poles ringing Pad A
  for (const [fx, fy] of [[-26, -12], [28, -14], [32, 24], [-22, 28]]) {
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(.22, .35, 22, 8), darkSteel);
    pole.position.set(fx, 11, -fy); padG.add(pole);
    const head = new THREE.Mesh(new THREE.BoxGeometry(2.6, 1.1, .6), new THREE.MeshBasicMaterial({ color: 0xfff8e2 }));
    head.position.set(fx, 22.2, -fy); head.lookAt(0, 65, 0); padG.add(head);
  }
  root.add(padG);

  // =========================================================================
  // 2. PAD B — REAL 2025-2026 SECOND 146 m MECHAZILLA TOWER + FLAME TRENCH!
  // =========================================================================
  const tB = buildMechazillaTower(THREE, towerSteel, darkSteel, concreteMat, whiteTankMat, padDirA, padDistA, 96, .44, S.beacons);
  tB.towerG.position.set(...P(TOWER_B.x, TOWER_B.y, 0));
  root.add(tB.towerG);
  const padBG = new THREE.Group();
  padBG.position.set(...P(OLM_B.x, OLM_B.y, 0));
  const apronB = new THREE.Mesh(new THREE.CylinderGeometry(34, 36, .35, 28), concreteMat);
  apronB.position.y = .15; padBG.add(apronB);
  // Massive Pad B concrete flame-trench launch mount structure (distinct 2025-2026 Pad B architecture!)
  for (const sgn of [-1, 1]) {
    const wall = new THREE.Mesh(new THREE.BoxGeometry(26, 15.5, 4.8), concreteMat);
    wall.position.set(0, 7.75, sgn * 9.5); padBG.add(wall);
  }
  const deckB = new THREE.Mesh(ringGeo, darkSteel);
  deckB.position.y = 15.5; padBG.add(deckB);
  // Pad B white cryogenic water/LOX vertical tanks
  for (let i = 0; i < 3; i++) {
    const tk = new THREE.Mesh(new THREE.CylinderGeometry(3.2, 3.2, 20, 14), whiteTankMat);
    tk.position.set(-28 - i * 8, 10, -14); padBG.add(tk);
  }
  root.add(padBG);

  // =========================================================================
  // 3. ORBITAL CRYOGENIC TANK FARM + PIPE BRIDGE + LOX TANKER & CREW TRUCKS
  // =========================================================================
  const farmG = new THREE.Group();
  farmG.position.set(...P(-40, 46, 0));
  const vTanks = [
    [-12, -6, 3.8, 23, whiteTankMat], [-4, -8, 3.8, 23, whiteTankMat],
    [4, -6, 3.8, 25, whiteTankMat], [-10, 5, 3.6, 21, whiteTankMat],
    [12, -2, 2.2, 25, greyTankMat], [16, -6, 2.8, 17, greyTankMat], [21, -7, 2.8, 17, greyTankMat],
  ];
  for (const [tx, ty, tr, th, tm] of vTanks) {
    const cy = new THREE.Mesh(new THREE.CylinderGeometry(tr, tr, th, 16), tm);
    cy.position.set(tx, th / 2, -ty); farmG.add(cy);
    const dome = new THREE.Mesh(new THREE.SphereGeometry(tr, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2), tm);
    dome.position.set(tx, th, -ty); farmG.add(dome);
  }
  // 4 huge horizontal white cryogenic bullet tanks + concrete masonry pump house (from real photo!)
  for (let i = 0; i < 4; i++) {
    const bt = new THREE.Mesh(new THREE.CylinderGeometry(2.4, 2.4, 18, 14), whiteTankMat);
    bt.rotation.z = Math.PI / 2;
    bt.position.set(-16 + (i % 2) * 20, 3.2, 12 + Math.floor(i / 2) * 6.5);
    farmG.add(bt);
  }
  const pumpHouse = new THREE.Mesh(new THREE.BoxGeometry(14, 5.8, 9.5), concreteMat);
  pumpHouse.position.set(16, 2.9, 14); farmG.add(pumpHouse);
  // Overhead stainless cryogenic pipe bridge connecting Tank Farm straight to Pad A!
  const pipeBridge = new THREE.Mesh(new THREE.CylinderGeometry(.55, .55, 42, 10), whiteTankMat);
  pipeBridge.rotation.z = Math.PI / 2; pipeBridge.rotation.y = -.24;
  pipeBridge.position.set(34, 6.2, 6); farmG.add(pipeBridge);
  for (const px of [20, 34, 48]) {
    const sup = new THREE.Mesh(new THREE.BoxGeometry(.65, 6.4, .65), darkSteel);
    sup.position.set(px, 3.2, 3 + (px - 20) * .22); farmG.add(sup);
  }
  // Animated rising white cryo-vent steam puffs
  S.ventPuffs = [];
  const ventMat = new THREE.MeshBasicMaterial({ color: 0xf0f7ff, transparent: true, opacity: .45, depthWrite: false });
  for (let i = 0; i < 10; i++) {
    const vp = new THREE.Mesh(new THREE.SphereGeometry(2.2, 8, 6), ventMat.clone());
    vp.userData = { baseX: (i % 2 ? 12 : -4), baseZ: (i % 2 ? 2 : 8), ph: i * .1 };
    farmG.add(vp); S.ventPuffs.push(vp);
  }
  root.add(farmG);

  // Red-and-white LOX semi tanker + 2 white SpaceX crew pickup trucks + orange cones by Tank Farm apron!
  const semi = buildLoxSemiTruck(THREE, redMat, whiteTankMat, darkGlass, tireMat, steelMat);
  semi.position.set(...P(-48, -46, 0)); semi.rotation.y = .22; root.add(semi);
  const pk1 = buildCrewPickup(THREE, whiteTankMat, darkGlass, tireMat);
  pk1.position.set(...P(-28, -42, 0)); pk1.rotation.y = -.35; root.add(pk1);
  const pk2 = buildCrewPickup(THREE, whiteTankMat, darkGlass, tireMat);
  pk2.position.set(...P(-21, -40, 0)); pk2.rotation.y = .15; root.add(pk2);
  const coneGeo = new THREE.ConeGeometry(.24, .72, 8);
  for (const [cx, cy] of [[-41, -50], [-36, -49], [-24, -46], [-18, -45]]) {
    const cn = new THREE.Mesh(coneGeo, orangeMat);
    cn.position.set(...P(cx, cy, .36)); root.add(cn);
  }

  // =========================================================================
  // 4. LR 11000 CRAWLER CRANE (Pad A background)
  // =========================================================================
  const craneG = new THREE.Group();
  craneG.position.set(...P(-20, 74, 0));
  const cBase = new THREE.Mesh(new THREE.BoxGeometry(9.5, 4.2, 7.5), new THREE.MeshStandardMaterial({ color: 0x263240, roughness: .5 }));
  cBase.position.y = 2.1; craneG.add(cBase);
  const boom = new THREE.Mesh(new THREE.BoxGeometry(2.2, 112, 2.2), darkSteel);
  boom.position.set(16, 54, 0); boom.rotation.z = -.28; craneG.add(boom);
  const jib = new THREE.Mesh(new THREE.BoxGeometry(1.4, 34, 1.4), darkSteel);
  jib.position.set(39, 102, 0); jib.rotation.z = -.65; craneG.add(jib);
  root.add(craneG);

  // =========================================================================
  // 5. HIGHWAY 4 DOUBLE-YELLOW LINES + LAUNCH ROADBLOCK GATE & FLASHING LED
  // =========================================================================
  const hwyPts = [[-260, -135], [-115, -90], [-40, -68], [60, -45], [140, -25], [190, -14]];
  const yLineMat = new THREE.MeshBasicMaterial({ color: 0xfacc15 });
  const wLineMat = new THREE.MeshBasicMaterial({ color: 0xe5e7eb });
  for (let i = 0; i < hwyPts.length - 1; i++) {
    const [x0, y0] = hwyPts[i], [x1, y1] = hwyPts[i + 1];
    const len = Math.hypot(x1 - x0, y1 - y0), ang = Math.atan2(y1 - y0, x1 - x0);
    const mx = (x0 + x1) / 2, my = (y0 + y1) / 2, mh = packGround(pk, mx, my);
    const segG = new THREE.Group();
    segG.position.set(...W3(mx, my, mh + .07));
    segG.rotation.y = ang;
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

  // Launch Hazard Roadblock Gate & Flashing Amber LED Board along Highway 4!
  const gateRoadG = new THREE.Group();
  gateRoadG.position.set(...P(-46, -63, 0));
  gateRoadG.rotation.y = .28;
  const gPillar = new THREE.Mesh(new THREE.BoxGeometry(.7, 1.6, .7), yellowMat);
  gPillar.position.set(0, .8, 0); gateRoadG.add(gPillar);
  const barPiv = new THREE.Group();
  barPiv.position.set(0, 1.35, 0);
  const barMesh = new THREE.Mesh(new THREE.BoxGeometry(7.2, .16, .12), redMat);
  barMesh.position.set(3.6, 0, 0); barPiv.add(barMesh);
  for (const sx of [1.2, 3.0, 4.8, 6.4]) {
    const st = new THREE.Mesh(new THREE.BoxGeometry(.55, .17, .14), whiteTankMat);
    st.position.set(sx, 0, 0); barPiv.add(st);
  }
  barPiv.rotation.z = 1.32; // open upright when pad idle; drops flat during Launch!
  gateRoadG.add(barPiv); S.gateBar = barPiv;
  // Overhead Highway LED Sign Trailer
  const ledStand = new THREE.Mesh(new THREE.BoxGeometry(.35, 3.8, .35), darkSteel);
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
  ledIdle.position.set(-2.4, 3.9, -1.35); ledIdle.rotation.y = -.95; gateRoadG.add(ledIdle); S.ledIdle = ledIdle;
  const ledWarn = new THREE.Mesh(new THREE.PlaneGeometry(4.4, 1.85), new THREE.MeshBasicMaterial({ map: ledWarnTex, side: THREE.DoubleSide }));
  ledWarn.position.set(-2.4, 3.9, -1.35); ledWarn.rotation.y = -.95; ledWarn.visible = false; gateRoadG.add(ledWarn); S.ledWarn = ledWarn;
  root.add(gateRoadG);

  // =========================================================================
  // 6. ICONIC 'S T A R B A S E' MONUMENT WALL + CYBERTRUCK PARKING + DRIVABLE CT!
  // =========================================================================
  const signG = new THREE.Group();
  signG.position.set(...P(-136, -74, 0));
  signG.rotation.y = .26;
  const mWall = new THREE.Mesh(new THREE.BoxGeometry(34, 4.6, 1.2), blackMat);
  mWall.position.y = 2.3; signG.add(mWall);
  const sbTex = canvasTex(1024, 160, (x, w, h) => {
    x.fillStyle = '#0d0f12'; x.fillRect(0, 0, w, h);
    x.shadowColor = '#d8f3ff'; x.shadowBlur = 16;
    x.fillStyle = '#f4f7fa';
    x.font = '900 104px "Helvetica Neue", Arial, sans-serif';
    x.textAlign = 'center'; x.textBaseline = 'middle';
    'STARBASE'.split('').forEach((ch, idx) => x.fillText(ch, 86 + idx * 122, h / 2 + 6));
  }, false);
  const sbFront = new THREE.Mesh(new THREE.PlaneGeometry(33.2, 4.1), new THREE.MeshBasicMaterial({ map: sbTex }));
  sbFront.position.set(0, 2.35, .64); signG.add(sbFront);
  const parkPad = new THREE.Mesh(new THREE.PlaneGeometry(36, 14), concreteMat);
  parkPad.rotation.x = -Math.PI / 2; parkPad.position.set(0, .06, 8); signG.add(parkPad);
  for (let i = -3; i <= 3; i++) {
    const line = new THREE.Mesh(new THREE.PlaneGeometry(.14, 6.2), whiteTankMat);
    line.rotation.x = -Math.PI / 2; line.position.set(i * 4.4, .08, 4.4); signG.add(line);
  }
  const ctStallTex = canvasTex(256, 96, (x, w, h) => {
    x.clearRect(0, 0, w, h);
    x.fillStyle = 'rgba(248,250,252,.88)'; x.font = '900 28px Arial, sans-serif'; x.textAlign = 'center';
    x.fillText('CYBERTRUCK', w / 2, 36); x.fillText('ONLY', w / 2, 72);
  }, false);
  for (const cx of [-6.6, -2.2, 2.2, 6.6]) {
    const st = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 1.2), new THREE.MeshBasicMaterial({ map: ctStallTex, transparent: true }));
    st.rotation.x = -Math.PI / 2; st.position.set(cx, .09, 7.2); signG.add(st);
  }
  // 3 stainless-steel Cybertrucks parked in the CYBERTRUCK ONLY stalls (nose facing outward +Z!)
  for (const [cx, cz, ry] of [[-6.6, 4.2, -Math.PI / 2], [2.2, 4.2, -Math.PI / 2], [11.0, 4.4, -Math.PI / 2 - .12]]) {
    const ct = buildCybertruck(THREE, steelMat, darkGlass, tireMat);
    ct.position.set(cx, .06, cz); ct.rotation.y = ry; signG.add(ct);
  }
  root.add(signG);

  // YOUR DRIVABLE CYBERTRUCK — parked gleaming on Highway 4 right beside spawn, ready to drive!
  const driveCt = buildCybertruck(THREE, steelMat, darkGlass, tireMat, true);
  S.ct.group = driveCt.group;
  S.ct.wheels = driveCt.wheels;
  S.ct.rearBarMat = driveCt.rearBarMat;
  S.ct.x = -116; S.ct.y = -106; S.ct.ang = -0.58; S.ct.active = false; S.ct.speed = 0;
  const ctH = packGround(pk, S.ct.x, S.ct.y);
  S.ct.group.position.set(...W3(S.ct.x, S.ct.y, ctH + .04));
  S.ct.group.rotation.y = -S.ct.ang;
  root.add(S.ct.group);

  // =========================================================================
  // 7. REAL 4-VEHICLE GATE A3 ROCKET GARDEN (Exact Match to Real Photo!)
  // =========================================================================
  const gardenG = new THREE.Group();
  gardenG.position.set(...P(-182, -44, 0));
  // 4 full-scale prototypes side-by-side: black heat-shield Ship, 2 silver Ships, 71 m Super Heavy!
  const rgSpecs = [
    { x: 24, z: -2, type: 'ship', ry: 0.15, ducts: false },     // matte-black heat-shield facing road!
    { x: 6, z: -6, type: 'ship', ry: 3.1, ducts: false },       // gleaming stainless steel side
    { x: -12, z: -4, type: 'ship', ry: 2.8, ducts: true },      // stainless + yellow HVAC purge ducts + crane!
    { x: -28, z: -10, type: 'booster', ry: 0.4, ducts: false }, // 71 m Super Heavy Booster with grid fins!
  ];
  for (const sp of rgSpecs) {
    const st = new THREE.Mesh(new THREE.CylinderGeometry(5.0, 5.6, 4.8, 12), darkSteel);
    st.position.set(sp.x, 2.4, sp.z); gardenG.add(st);
    const veh = sp.type === 'booster'
      ? buildSuperHeavy(THREE, steelMat, darkSteel, blackMat)
      : buildStarshipUpper(THREE, shipMat, blackMat, darkSteel);
    veh.position.set(sp.x, 4.8, sp.z); veh.rotation.y = sp.ry; gardenG.add(veh);
    if (sp.ducts) {
      // Iconic yellow flexible HVAC purge ducts around base of Rocket Garden Starship!
      for (const dx of [-3.4, 0, 3.4]) {
        const d = new THREE.Mesh(new THREE.CylinderGeometry(.55, .55, 5.8, 8), yellowMat);
        d.position.set(sp.x + dx, 3.8, sp.z + 4.8); d.rotation.z = dx * .08; gardenG.add(d);
      }
      // Black-and-yellow lattice mobile crane lifting the Starship nosecone!
      const cTruck = new THREE.Mesh(new THREE.BoxGeometry(11, 2.8, 3.4), yellowMat);
      cTruck.position.set(sp.x + 11, 1.4, sp.z + 6); gardenG.add(cTruck);
      const cMast = new THREE.Mesh(new THREE.BoxGeometry(1.6, 66, 1.6), darkSteel);
      cMast.position.set(sp.x + 8, 33, sp.z + 4); cMast.rotation.z = .08; gardenG.add(cMast);
      const cJib = new THREE.Mesh(new THREE.BoxGeometry(1.1, 22, 1.1), darkSteel);
      cJib.position.set(sp.x - 1, 61, sp.z + 1); cJib.rotation.z = 1.08; gardenG.add(cJib);
    }
  }
  // Horizontal-slat dark charcoal SpaceX perimeter fence along Highway 4 + shipping containers + LOX tank!
  for (let i = 0; i < 6; i++) {
    const slat = new THREE.Mesh(new THREE.BoxGeometry(66, .24, .12), blackMat);
    slat.position.set(-2, .45 + i * .42, 15.5); gardenG.add(slat);
  }
  for (let px = -34; px <= 30; px += 4) {
    const post = new THREE.Mesh(new THREE.BoxGeometry(.16, 3.0, .16), darkSteel);
    post.position.set(px, 1.5, 15.5); gardenG.add(post);
  }
  const cont1 = new THREE.Mesh(new THREE.BoxGeometry(12, 2.7, 2.5), blueContainerMat);
  cont1.position.set(4, 1.35, 11.5); gardenG.add(cont1);
  const cont2 = new THREE.Mesh(new THREE.BoxGeometry(12, 2.7, 2.5), orangeMat);
  cont2.position.set(-10, 1.35, 11.5); gardenG.add(cont2);
  const gTank = new THREE.Mesh(new THREE.CylinderGeometry(1.8, 1.8, 11, 12), whiteTankMat);
  gTank.rotation.z = Math.PI / 2; gTank.position.set(24, 2.1, 10.5); gardenG.add(gTank);
  // Iconic black 'GATE A3' SpaceX sign
  const gateTex = canvasTex(192, 256, (x, w, h) => {
    x.fillStyle = '#14171c'; x.fillRect(0, 0, w, h);
    x.strokeStyle = '#ffffff'; x.lineWidth = 6; x.strokeRect(8, 8, w - 16, h - 16);
    x.fillStyle = '#ffffff'; x.font = '800 30px Arial, sans-serif'; x.textAlign = 'center';
    x.fillText('GATE', w / 2, 68);
    x.font = '900 84px Arial, sans-serif'; x.fillText('A3', w / 2, 158);
    x.font = '700 18px Arial, sans-serif'; x.fillText('STARBASE · TX', w / 2, 214);
  }, false);
  const gPost = new THREE.Mesh(new THREE.CylinderGeometry(.06, .06, 2.6, 8), darkSteel);
  gPost.position.set(32, 1.3, 16.2); gardenG.add(gPost);
  const gSign = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 1.55), new THREE.MeshBasicMaterial({ map: gateTex, side: THREE.DoubleSide }));
  gSign.position.set(32, 2.2, 16.2); gSign.rotation.y = -.2; gardenG.add(gSign);
  root.add(gardenG);

  // =========================================================================
  // 8. STARFACTORY & 81 m MEGABAYS 1 & 2 (With Glowing Starship Stacking!)
  // =========================================================================
  const megaG = new THREE.Group();
  megaG.position.set(...P(-270, -135, 0));
  for (const [mx, mz, mw, mh, md] of [[0, 0, 42, 81, 42], [-56, 12, 42, 81, 42], [72, 24, 96, 28, 66]]) {
    const mb = new THREE.Mesh(new THREE.BoxGeometry(mw, mh, md), blackMat);
    mb.position.set(mx, mh / 2, mz); megaG.add(mb);
    if (mh > 50) {
      const gl = new THREE.Mesh(new THREE.BoxGeometry(mw + .4, 6.5, md + .4), darkGlass);
      gl.position.set(mx, mh - 7, mz); megaG.add(gl);
    }
  }
  // Giant glowing 'S P A C E X' Starfactory roofline sign + illuminated MegaBay 1 open bay door!
  const sfSignTex = canvasTex(512, 96, (x, w, h) => {
    x.fillStyle = '#0e1116'; x.fillRect(0, 0, w, h);
    x.fillStyle = '#f8fafc'; x.font = '900 58px "Helvetica Neue", Arial, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle';
    x.fillText('S P A C E X', w / 2, h / 2 + 2);
  }, false);
  const sfSign = new THREE.Mesh(new THREE.PlaneGeometry(58, 9.5), new THREE.MeshBasicMaterial({ map: sfSignTex, side: THREE.DoubleSide }));
  sfSign.position.set(72, 32.5, 57.5); megaG.add(sfSign);
  const bayLight = new THREE.Mesh(new THREE.PlaneGeometry(18, 56), new THREE.MeshBasicMaterial({ color: 0xfff1d6 }));
  bayLight.position.set(0, 29, 21.2); megaG.add(bayLight);
  const bayShip = new THREE.Mesh(new THREE.CylinderGeometry(4.4, 4.4, 48, 16), steelMat);
  bayShip.position.set(0, 26, 22.8); megaG.add(bayShip);
  root.add(megaG);

  // =========================================================================
  // 9. BOCA CHICA BEACH & SPARKLING GULF OF MEXICO SHORELINE (East, x > 165)
  // =========================================================================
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
    const bp = new THREE.Mesh(new THREE.CylinderGeometry(.09, .09, 2.4, 8), woodMat);
    bp.position.set(bx, 1.2, 0); beachG.add(bp);
  }
  const bBoard = new THREE.Mesh(new THREE.BoxGeometry(3.2, 1.6, .16), new THREE.MeshBasicMaterial({ map: beachSignTex }));
  bBoard.position.set(0, 2.0, 0); beachG.add(bBoard);
  // Wooden coastal beach-access bollards lining the dune entry
  for (let i = -5; i <= 5; i++) {
    if (Math.abs(i) < 2) continue;
    const bol = new THREE.Mesh(new THREE.CylinderGeometry(.11, .12, 1.15, 7), woodMat);
    bol.position.set(4, .55, i * 4.5); beachG.add(bol);
  }
  root.add(beachG);

  // Shimmering Gulf of Mexico ocean water + animated white surf strips along Boca Chica shoreline!
  const gulfPlane = new THREE.Mesh(
    new THREE.PlaneGeometry(240, 820),
    new THREE.MeshStandardMaterial({ color: 0x0e7490, roughness: .18, metalness: .35, polygonOffset: true, polygonOffsetFactor: -2 })
  );
  gulfPlane.rotation.x = -Math.PI / 2;
  gulfPlane.position.set(...W3(322, 0, 0.85));
  root.add(gulfPlane);
  S.surfStrips = [];
  for (let i = 0; i < 3; i++) {
    const surf = new THREE.Mesh(
      new THREE.PlaneGeometry(5.5 - i * 1.1, 780),
      new THREE.MeshBasicMaterial({ color: 0xe0f7ff, transparent: true, opacity: .45 - i * .1, depthWrite: false })
    );
    surf.rotation.x = -Math.PI / 2;
    surf.position.set(...W3(204 + i * 7, 0, 0.96 + i * .02));
    surf.userData = { baseX: 204 + i * 7, ph: i * 2.1 };
    root.add(surf); S.surfStrips.push(surf);
  }

  // =========================================================================
  // 10. BOCA CHICA SAND DUNES COASTAL SCRUB BRUSH
  // =========================================================================
  const scrubCols = [0x4c5434, 0x5c5838, 0x3f4c2c, 0x6c6240];
  const scrubMats = scrubCols.map(c => std(c, .95, 0));
  const scrubGeo = new THREE.DodecahedronGeometry(1.0, 0);
  for (let i = 0; i < 130; i++) {
    const sx = -230 + R() * 410, sy = -220 + R() * 440;
    if (sx > -72 && sx < 170 && sy > -20 && sy < 125) continue;
    if (sx > -225 && sx < -58 && sy > -110 && sy < -22) continue;
    if (Math.abs(sy - (-68 + (sx + 40) * 0.25)) < 18) continue;
    const sh = packGround(pk, sx, sy);
    if (sh < 1.1) continue;
    const m = new THREE.Mesh(scrubGeo, scrubMats[i % scrubMats.length]);
    const sc = .65 + R() * 1.45;
    m.scale.set(sc * 1.35, sc * .52, sc * 1.25);
    m.position.set(...W3(sx, sy, sh + sc * .22));
    root.add(m);
  }

  g.add(root);
  S.built = true;
  mountHud(api);
}

function stepCybertruck(dt, api) {
  const ct = S.ct;
  if (!ct.active || !ct.group || !S.pk || !S.placeRef) return;
  const inp = api.getMoveInput?.() || { x: 0, y: 0 };
  const hb = api.getHandbrake?.() || false;
  const thr = inp.y || 0, stIn = inp.x || 0;
  // Cybertruck Dual-Motor AWD electric torque (0-65 mph = 29 m/s!)
  const maxFwd = 29.0, maxRev = -11.0, acc = 17.5, brake = 28.0;
  let braking = false;
  if (thr > .05) {
    if (ct.speed < -.5) { ct.speed = Math.min(0, ct.speed + brake * thr * dt); braking = true; }
    else ct.speed += acc * thr * (1 - .75 * Math.min(1, Math.max(0, ct.speed / maxFwd))) * dt;
  } else if (thr < -.05) {
    if (ct.speed > .5) { ct.speed = Math.max(0, ct.speed + brake * thr * dt); braking = true; }
    else ct.speed = Math.max(maxRev, ct.speed + acc * .65 * thr * dt);
  } else {
    ct.speed -= Math.sign(ct.speed) * Math.min(Math.abs(ct.speed), (3.2 + Math.abs(ct.speed) * .12) * dt);
  }
  if (hb) { ct.speed -= Math.sign(ct.speed) * Math.min(Math.abs(ct.speed), 20 * dt); braking = true; }
  ct.speed = Math.max(maxRev, Math.min(maxFwd, ct.speed));

  ct.steer += (stIn - ct.steer) * Math.min(1, dt * 8);
  const spAbs = Math.abs(ct.speed);
  const turnRate = ct.steer * 2.1 * Math.min(1, spAbs / 3.5) * (1 - .35 * Math.min(1, spAbs / maxFwd)) * (ct.speed < 0 ? -1 : 1);
  ct.ang += turnRate * dt;

  // Move in place-local coordinates: dx = cos(ang), dy = -sin(ang)
  let nx = ct.x + Math.cos(ct.ang) * ct.speed * dt;
  let ny = ct.y - Math.sin(ct.ang) * ct.speed * dt;
  // Clamp safely inside Boca Chica campus & beach shoreline
  nx = Math.max(-255, Math.min(192, nx));
  ny = Math.max(-180, Math.min(170, ny));
  // Gentle obstacle repulsion around Launch Towers, OLMs & STARBASE wall
  for (const [ox, oy, rad] of [[TOWER_A.x, TOWER_A.y, 12], [OLM_A.x, OLM_A.y, 16], [TOWER_B.x, TOWER_B.y, 12], [OLM_B.x, OLM_B.y, 16], [-136, -74, 10]]) {
    const d = Math.hypot(nx - ox, ny - oy);
    if (d < rad && d > .01) {
      nx = ox + ((nx - ox) / d) * rad;
      ny = oy + ((ny - oy) / d) * rad;
      ct.speed *= .45;
    }
  }
  ct.x = nx; ct.y = ny;
  const h = api.packGround(S.pk, ct.x, ct.y);
  ct.group.position.set(...S.W3(ct.x, ct.y, h + .04));
  ct.group.rotation.y = -ct.ang;
  // Spin tires & turn front wheels
  ct.wheelSpin -= (ct.speed * dt) / .44;
  for (const w of ct.wheels) {
    w.spin.rotation.z = ct.wheelSpin;
    if (w.isFront) w.piv.rotation.y = -ct.steer * .42;
  }
  if (ct.rearBarMat) ct.rearBarMat.color.setHex(braking ? 0xff7070 : 0xff2222);
  api.syncCustomDrive(S.placeRef, ct.x, ct.y, ct.ang, h, ct.speed);
  // Subtle futuristic EV inverter hum while accelerating
  if (spAbs > 2.5 && (ct.humT -= dt) <= 0) {
    ct.humT = .18;
    api.sfx(110 + spAbs * 7.5, .2, 'sine', .016);
  }
  if (S.phase === 'idle' && S.statusEl) {
    S.statusEl.textContent = `⚡ CYBERTRUCK · ${Math.round(spAbs * 2.237)} MPH`;
  }
}

export function step(dt, api) {
  if (!S.built) return;
  const inStarbase = api.player?.placeId === 'starbase' && api.player?.mode === 'ocean';
  if (S.hud) S.hud.style.display = inStarbase ? 'flex' : 'none';
  if (!inStarbase) {
    if (S.ct.active) setCybertruckDriving(false);
    S.wasInStarbase = false;
    return;
  }
  if (!S.wasInStarbase) {
    S.wasInStarbase = true;
    S.spotIdx = 0;
    if (S.spotBtn) S.spotBtn.textContent = SPOTS[1].label;
    if (S.placeRef && Math.hypot((api.player.x ?? 0) + 128, (api.player.y ?? 0) + 118) < 4.5) {
      api.teleportLocal(S.placeRef, -123, -112, -0.78);
    }
    api.setCamPitch?.(-0.26);
  }

  // Step drivable Cybertruck if active!
  if (S.ct.active) stepCybertruck(dt, api);

  const tNow = api.time || 0;
  // Blinking red FAA aviation beacons atop BOTH 146 m Mechazilla towers!
  const blinkOn = Math.sin(tNow * 3.8) > 0;
  for (const b of S.beacons) b.visible = blinkOn;

  // Continuous white cryo-venting steam rising from the Orbital Tank Farm!
  for (const vp of S.ventPuffs) {
    const u = (tNow * .18 + vp.userData.ph) % 1;
    vp.position.set(vp.userData.baseX + u * 9.5, 19 + u * 16, vp.userData.baseZ + Math.sin(u * 5 + vp.userData.ph * 8) * 2.2);
    const sc = 0.7 + u * 2.6;
    vp.scale.set(sc, sc * .85, sc);
    vp.material.opacity = u < .2 ? (u / .2) * .45 : (1 - u) * .48;
  }

  // Gentle rolling Gulf of Mexico beach surf along Boca Chica shoreline
  for (const sf of S.surfStrips) {
    const wave = Math.sin(tNow * 1.1 + sf.userData.ph);
    sf.position.x = S.placeRef.X + sf.userData.baseX + wave * 2.8;
    sf.material.opacity = .22 + (wave * .5 + .5) * .32;
  }

  // Roadblock barrier & flashing amber Launch Hazard LED board
  const launchActive = S.phase !== 'idle';
  if (S.gateBar) {
    const tgt = launchActive ? 0 : 1.32;
    S.gateBar.rotation.z += (tgt - S.gateBar.rotation.z) * Math.min(1, dt * 4);
  }
  if (S.ledIdle && S.ledWarn) {
    S.ledIdle.visible = !launchActive;
    S.ledWarn.visible = launchActive && Math.sin(tNow * 7) > -0.35;
  }

  if (S.phase === 'idle') return;
  S.t += dt;

  // -------------------------------------------------------------------------
  // 45-SECOND REAL-TIME LAUNCH -> STAGE SEP -> SONIC BOOM -> MECHAZILLA CATCH!
  // -------------------------------------------------------------------------
  if (S.phase === 'countdown') {
    const rem = Math.ceil(5 - S.t);
    if (rem !== S.lastBeep && rem >= 1 && rem <= 5) {
      S.lastBeep = rem;
      api.sfx(rem === 1 ? 880 : 520, .14, 'triangle', .06);
      if (S.statusEl) S.statusEl.textContent = `⏱️ T-00:0${rem} · DELUGE ACTIVE`;
    }
    const u = Math.min(1, S.t / 5);
    if (S.qdArm) S.qdArm.rotation.y = u * 1.15;
    if (S.deluge) {
      S.deluge.visible = S.t > 1.8;
      const ds = 0.55 + Math.max(0, S.t - 1.8) * 0.36;
      S.deluge.scale.set(ds, 0.55 + ds * .28, ds);
      S.deluge.rotation.y = tNow * .35;
    }
    if (S.trenchJet) S.trenchJet.visible = S.t > 3.9;
    if (S.padLight) {
      S.padLight.position.set(0, 12, 0);
      S.padLight.intensity = S.t > 3.8 ? (S.t - 3.8) * 750 : 0;
    }
    if (S.t > 3.8) api.shake?.(.14);
    if (S.t >= 5) {
      S.phase = 'ascent'; S.t = 0; S.lastAlt = OLM_H;
      if (S.bPlume) S.bPlume.visible = true;
      if (S.padGlow) S.padGlow.visible = true;
      api.shake?.(.38);
      api.banner('🔥 LIFTOFF OF STARSHIP!', '33 Raptor engines at full thrust · clearing Mechazilla!');
    }
  } else if (S.phase === 'ascent') {
    const u = Math.min(1, S.t / 14.0);
    const alt = OLM_H + 595 * u * u * (0.4 + 0.6 * u);
    const velKmh = Math.round(Math.max(0, (alt - S.lastAlt) / Math.max(.008, dt)) * 3.6);
    S.lastAlt = alt;
    const tilt = Math.max(0, (u - 0.35) / 0.65) * 0.16;
    const driftX = Math.max(0, u - 0.35) * 38;
    S.booster.position.set(driftX, alt, 0);
    S.booster.rotation.z = -tilt;
    S.ship.position.set(driftX + Math.sin(tilt) * BOOSTER_H, alt + Math.cos(tilt) * BOOSTER_H, 0);
    S.ship.rotation.z = -tilt;
    const flick = 0.92 + Math.sin(tNow * 42) * .12;
    S.bPlume.scale.set(flick, 0.85 + Math.min(0.65, S.t * .12) * flick, flick);
    if (S.trenchJet) {
      S.trenchJet.visible = S.t < 4.5;
      const ts = Math.max(.1, 1.15 - S.t * .22) * flick;
      S.trenchJet.scale.set(ts, ts, ts);
    }
    if (S.deluge) {
      S.deluge.visible = S.t < 7.5;
      const ds = 1.65 + S.t * .26;
      S.deluge.scale.set(ds, 0.95 + S.t * .12, ds);
    }
    if (S.padGlow) {
      S.padGlow.visible = S.t < 9;
      S.padGlow.material.opacity = Math.max(0, .72 * (1 - S.t / 9)) * flick;
    }
    if (S.padLight) {
      S.padLight.position.set(driftX, Math.max(12, alt - 16), 0);
      S.padLight.intensity = Math.max(0, 2400 * (1 - u * .7)) * flick;
    }
    if (S.t < 6.5) api.shake?.(.22 * (1 - S.t / 6.5));
    if ((S.rumbleT -= dt) <= 0 && S.t < 11) {
      S.rumbleT = .28;
      api.sfx(55 + Math.random() * 28, .35, 'sawtooth', .045 * Math.max(.2, 1 - u));
    }
    if (S.statusEl) S.statusEl.textContent = `🔥 T+00:${String(Math.floor(S.t)).padStart(2, '0')} · ${Math.round(alt)} m · ${velKmh} km/h`;
    if (S.t >= 14.0) {
      S.phase = 'sep'; S.t = 0;
      if (S.sPlume) S.sPlume.visible = true;
      api.banner('✨ HOT-STAGING SEPARATION!', 'Starship on to orbit · Super Heavy boosting back to Mechazilla!');
    }
  } else if (S.phase === 'sep') {
    const u = Math.min(1, S.t / 4.0);
    S.ship.position.y += dt * (110 + u * 240);
    S.ship.position.x += dt * 42;
    S.bPlume.visible = S.t < 1.2;
    S.booster.position.y += dt * (28 * (1 - u));
    if (S.statusEl) S.statusEl.textContent = `🛰️ STAGE SEP · BOOSTER RETURNING`;
    if (S.t >= 4.0) {
      S.phase = 'return'; S.t = 0; S.lastAlt = 460;
      S.ship.visible = false; S.sPlume.visible = false;
      if (S.carriage) S.carriage.position.y = 112;
      if (S.armL) S.armL.rotation.y = .48;
      if (S.armR) S.armR.rotation.y = -.48;
    }
  } else if (S.phase === 'return') {
    const u = Math.min(1, S.t / 11.0);
    const ease = 1 - Math.pow(1 - u, 3);
    const catchBaseY = 49.0, startY = 460.0;
    const alt = startY + (catchBaseY - startY) * ease;
    const velKmh = Math.round(Math.abs((alt - S.lastAlt) / Math.max(.008, dt)) * 3.6);
    S.lastAlt = alt;
    const driftX = (1 - ease) * 42, tilt = (1 - ease) * 0.24;
    S.booster.position.set(driftX, alt, 0);
    S.booster.rotation.z = -tilt;
    // Supersonic DOUBLE SONIC BOOM crack right before landing burn!
    if (u > 0.24 && !S.sonicBoomDone) {
      S.sonicBoomDone = true;
      api.sfx(52, .45, 'sawtooth', .11, 0, -24);
      api.sfx(46, .48, 'sawtooth', .10, .14, -20);
      api.shake?.(.42);
      api.banner('💥 SONIC BOOM!', 'Super Heavy breaking sound barrier on final approach to Mechazilla!');
    }
    const burning = u > 0.30;
    S.bPlume.visible = burning;
    if (burning) {
      const flick = .85 + Math.sin(tNow * 48) * .12;
      S.bPlume.scale.set(.48 * flick, .58 * flick, .48 * flick);
      if (S.padLight) {
        S.padLight.position.set(driftX, Math.max(20, alt - 12), 0);
        S.padLight.intensity = 1350 * flick;
      }
      if ((S.rumbleT -= dt) <= 0) {
        S.rumbleT = .24;
        api.sfx(68 + Math.random() * 25, .28, 'sawtooth', .035);
      }
    } else if (S.padLight) {
      S.padLight.intensity = 0;
    }
    if (u > 0.72) {
      const cu = (u - 0.72) / 0.28;
      if (S.armL) S.armL.rotation.y = .48 - cu * .22;
      if (S.armR) S.armR.rotation.y = -.48 + cu * .22;
    }
    if (S.statusEl) S.statusEl.textContent = burning ? `🔥 LANDING BURN · ${Math.round(alt)} m · ${velKmh} km/h` : `⬇️ DESCENT · ${Math.round(alt)} m · ${velKmh} km/h`;
    if (S.t >= 11.0) {
      S.phase = 'catch'; S.t = 0;
      S.booster.position.set(0, 49.0, 0);
      S.booster.rotation.set(0, 0, 0);
      S.bPlume.visible = false;
      if (S.padLight) S.padLight.intensity = 0;
      api.shake?.(.18);
      [523, 659, 784, 1046, 1318].forEach((f, i) => api.sfx(f, .16, 'triangle', .06, i * .07));
      api.banner('🥢 BOOSTER CAUGHT!', 'Mechazilla caught Super Heavy mid-air at Starbase, TX!');
    }
  } else if (S.phase === 'catch') {
    const u = Math.min(1, S.t / 1.2);
    if (S.armL) S.armL.rotation.y = .26 - u * .12;
    if (S.armR) S.armR.rotation.y = -.26 + u * .12;
    if (S.statusEl) S.statusEl.textContent = `🥢 BOOSTER CAUGHT BY MECHAZILLA!`;
    if (S.t >= 4.2) { S.phase = 'lower'; S.t = 0; }
  } else if (S.phase === 'lower') {
    const u = Math.min(1, S.t / 5.0);
    const ease = u * u * (3 - 2 * u);
    S.booster.position.set(0, 49.0 + (OLM_H - 49.0) * ease, 0);
    if (S.carriage) S.carriage.position.y = 112 + (85 - 112) * ease;
    if (S.statusEl) S.statusEl.textContent = `🏗️ LOWERING ONTO OLM A…`;
    if (S.t >= 5.0) {
      resetStack();
      api.banner('🚀 Ready for Next Flight!', 'Super Heavy back on OLM A & re-stacked at Starbase, TX.');
    }
  }
}
