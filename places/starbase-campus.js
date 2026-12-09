// Starbase Campus & Launch Pads Module (Iterations 4, 5, 6, 9, 11, 13, 14):
// Grounded directly in 2026 Airbus/Maxar satellite, April 2025 Street View, sb_real_pad1.jpg, & sb_real_sign.jpg!

import { makeCloudSpriteTex } from './starbase-env.js';
import {
  buildSuperHeavy,
  buildStarshipUpper,
  buildStarhopper,
  buildParkedSedan,
  buildLatticeCrane,
  buildCybertruck,
  buildLoxSemiTruck,
  buildCrewPickup,
  buildSpmtTransporter,
  buildExhaustPlume,
  buildOptimusBot,
  buildRaptor3Display,
} from './starbase-vehicles.js';

export const TOWER_A = { x: 4, y: 42 };
export const OLM_A = { x: 24, y: 34 };
export const TOWER_B = { x: 112, y: 84 };
export const OLM_B = { x: 132, y: 76 };
export const LAUNCH_CTRL = { x: -196, y: -102, ry: .26 }; // Real walk-in SpaceX Launch Control Center at the Starfactory Production Complex!
export const OLM_H = 22.0;
export const BOOSTER_H = 71.0;
export const SHIP_H = 50.0;
export const TOWER_H = 146.0;
export const PAD_DIR_A = Math.atan2(8, 20);
export const ARM_OPEN = 0.34;        // Wide open outward (+19.6 m gap between rails)
export const ARM_CLOSED = 0.0;       // Perfectly parallel (9.48 m inner gap = 24 cm clearance around 9.0 m hull)
export const CATCH_PIN_OFFSET = 60.25; // Exact physical rest: railTop (carriageY + 2.375) === pinBottom (boosterY + 62.625)

// Iteration 4: Ultra-Accurate 146 m Mechazilla Tower (silver-grey tubular steel columns, internal core, cryo pipes, open-truss chopsticks!)
function buildMechazillaTower(THREE, mats, padDir, padDist, carriageY, armSpread, beacons, withQd = false) {
  const towerG = new THREE.Group();
  const half = 6.0, bays = 9, bayH = 16.0;
  // Reinforced concrete pedestal + lower blast shield skirt
  const ped = new THREE.Mesh(new THREE.BoxGeometry(16.4, 5.2, 16.4), mats.concreteMat);
  ped.position.y = 2.6; towerG.add(ped);
  // 4 massive cylindrical steel-grey corner columns rising 146 m (matches sb_real_pad1.jpg!)
  const colGeo = new THREE.CylinderGeometry(.68, .74, TOWER_H, 10);
  for (const cx of [-half, half]) for (const cz of [-half, half]) {
    const c = new THREE.Mesh(colGeo, mats.towerSteel);
    c.position.set(cx, TOWER_H / 2, cz); towerG.add(c);
  }
  // Internal central elevator/staircore lattice column + vertical white cryo feed riser pipes!
  const core = new THREE.Mesh(new THREE.BoxGeometry(3.4, TOWER_H - 8, 3.4), mats.darkSteel);
  core.position.set(-1.5, TOWER_H / 2, -1.5); towerG.add(core);
  for (const [px, pz] of [[2.2, 2.2], [2.2, .8], [.8, 2.2]]) {
    const pipe = new THREE.Mesh(new THREE.CylinderGeometry(.24, .24, TOWER_H - 12, 8), mats.whiteTankMat);
    pipe.position.set(px, (TOWER_H - 8) / 2, pz); towerG.add(pipe);
  }
  // 9 structural lattice truss bays (double horizontal cross-beams + diagonal X-bracing on all 4 faces)
  const hBeamX = new THREE.BoxGeometry(half * 2, .56, .52);
  const hBeamZ = new THREE.BoxGeometry(.52, .56, half * 2);
  const midBeamX = new THREE.BoxGeometry(half * 2, .30, .30);
  const midBeamZ = new THREE.BoxGeometry(.30, .30, half * 2);
  const diagLen = Math.hypot(half * 2, bayH), diagAng = Math.atan2(bayH, half * 2);
  const diagGeoX = new THREE.BoxGeometry(diagLen, .36, .34);
  const diagGeoZ = new THREE.BoxGeometry(.34, .36, diagLen);
  for (let b = 0; b < bays; b++) {
    const yBase = 2 + b * bayH, yTop = yBase + bayH, yMid = (yBase + yTop) / 2;
    for (const sgn of [-1, 1]) {
      const hx = new THREE.Mesh(hBeamX, mats.towerSteel); hx.position.set(0, yTop, sgn * half); towerG.add(hx);
      const hz = new THREE.Mesh(hBeamZ, mats.towerSteel); hz.position.set(sgn * half, yTop, 0); towerG.add(hz);
      const mx = new THREE.Mesh(midBeamX, mats.towerSteel); mx.position.set(0, yMid, sgn * half); towerG.add(mx);
      const mz = new THREE.Mesh(midBeamZ, mats.towerSteel); mz.position.set(sgn * half, yMid, 0); towerG.add(mz);
      const dx1 = new THREE.Mesh(diagGeoX, mats.towerSteel); dx1.position.set(0, yMid, sgn * half); dx1.rotation.z = diagAng; towerG.add(dx1);
      const dx2 = new THREE.Mesh(diagGeoX, mats.towerSteel); dx2.position.set(0, yMid, sgn * half); dx2.rotation.z = -diagAng; towerG.add(dx2);
      const dz1 = new THREE.Mesh(diagGeoZ, mats.towerSteel); dz1.position.set(sgn * half, yMid, 0); dz1.rotation.x = diagAng; towerG.add(dz1);
      const dz2 = new THREE.Mesh(diagGeoZ, mats.towerSteel); dz2.position.set(sgn * half, yMid, 0); dz2.rotation.x = -diagAng; towerG.add(dz2);
    }
  }
  // Crown winch deck, rooftop pulley gantry, lightning arrestor mast & multi-level blinking red FAA beacons!
  const crown = new THREE.Mesh(new THREE.BoxGeometry(13.6, 1.8, 13.6), mats.darkSteel);
  crown.position.y = TOWER_H; towerG.add(crown);
  const mast = new THREE.Mesh(new THREE.CylinderGeometry(.12, .34, 12, 8), mats.towerSteel);
  mast.position.y = TOWER_H + 6.0; towerG.add(mast);
  const beaconMat = new THREE.MeshBasicMaterial({ color: 0xff2020 });
  for (const [bx, by, bz] of [
    [0, TOWER_H + 12.2, 0], [-half, TOWER_H + 1.4, -half], [half, TOWER_H + 1.4, half],
    [-half, 98, half], [half, 98, -half], [-half, 50, -half], [half, 50, half],
  ]) {
    const bm = new THREE.Mesh(new THREE.SphereGeometry(.55, 8, 6), beaconMat);
    bm.position.set(bx, by, bz); towerG.add(bm); beacons.push(bm);
  }
  // Subtle warm-white LED work-light strips along the central elevator shaft (iconic Starbase night look!)
  const workLightMat = new THREE.MeshBasicMaterial({ color: 0xfff3d6 });
  for (let y = 18; y <= 130; y += 16) {
    const wl = new THREE.Mesh(new THREE.BoxGeometry(1.4, .28, .28), workLightMat);
    wl.position.set(0, y, half + .25); towerG.add(wl);
  }

  // Animated Carriage + Articulated Open-Truss 30 m Chopsticks with Hydraulic Rams & White Catch Rails!
  const carriage = new THREE.Group();
  carriage.position.set(0, carriageY, 0);
  carriage.rotation.y = -padDir;
  carriage.add(new THREE.Mesh(new THREE.BoxGeometry(14.0, 10.0, 14.0), mats.darkSteel));
  const makeChopstick = sgn => {
    const piv = new THREE.Group();
    // 5.85 m half-spacing -> inner white catch rail face at ±4.74 m (24 cm clearance around 4.50 m Super Heavy hull; catch pins at ±4.98 m rest squarely on ±5.03 m rail center!)
    piv.position.set(6.4, 0, sgn * 5.85);
    const armLen = padDist + 6.8;
    // Upper & lower main truss box chords + vertical webbing (open-truss look!)
    for (const cy of [-1.6, 1.6]) {
      const ch = new THREE.Mesh(new THREE.BoxGeometry(armLen, .68, 1.35), mats.towerSteel);
      ch.position.set(armLen / 2, cy, 0); piv.add(ch);
    }
    for (let x = 2.5; x < armLen; x += 3.8) {
      const web = new THREE.Mesh(new THREE.BoxGeometry(.36, 3.2, 1.1), mats.towerSteel);
      web.position.set(x, 0, 0); piv.add(web);
    }
    // White-painted catch cushion rail + dark stabilizer pad along inner edge (top surface at y = +2.375!)
    const rail = new THREE.Mesh(new THREE.BoxGeometry(armLen - 4, 1.05, .58), mats.whiteTankMat);
    rail.position.set(armLen / 2 + 1, 1.85, -sgn * .82); piv.add(rail);
    const ram = new THREE.Mesh(new THREE.CylinderGeometry(.32, .38, 10, 8), mats.steelMat);
    ram.rotation.z = Math.PI / 2; ram.rotation.y = -sgn * .32;
    ram.position.set(4.8, -1.8, -sgn * 2.2); piv.add(ram);
    // CRITICAL THREE.JS ROTATION SIGN: +X rotated by rotY maps z' = -L*sin(rotY), so -sgn*armSpread swings OUTWARD cleanly!
    piv.rotation.y = -sgn * armSpread;
    return piv;
  };
  const armL = makeChopstick(1), armR = makeChopstick(-1);
  carriage.add(armL, armR);
  towerG.add(carriage);

  // Open-Truss Cantilever Ship Quick-Disconnect (QD) Arm (exact match to sb_real_pad1.jpg!)
  let qdArm = null;
  if (withQd) {
    qdArm = new THREE.Group();
    qdArm.position.set(Math.cos(padDir) * 6.2, 54, Math.sin(padDir) * 6.2);
    qdArm.rotation.y = -padDir;
    const qTop = new THREE.Mesh(new THREE.BoxGeometry(16.2, .45, 2.2), mats.darkSteel); qTop.position.set(8.1, 1.4, 0); qdArm.add(qTop);
    const qBot = new THREE.Mesh(new THREE.BoxGeometry(14.6, .45, 1.8), mats.darkSteel); qBot.position.set(7.3, -1.2, 0); qdArm.add(qBot);
    for (let x = 1.8; x <= 14.5; x += 2.6) {
      const st = new THREE.Mesh(new THREE.BoxGeometry(.25, 2.8, 1.9), mats.darkSteel);
      st.position.set(x, .1, 0); st.rotation.z = (Math.floor(x) % 2 ? .32 : -.32); qdArm.add(st);
    }
    // Retractable cryo claw jaws + white cryo hose
    for (const cz of [-1.2, 1.2]) {
      const claw = new THREE.Mesh(new THREE.BoxGeometry(2.6, .55, .45), mats.darkSteel);
      claw.position.set(16.8, 1.1, cz); qdArm.add(claw);
    }
    const hose = new THREE.Mesh(new THREE.CylinderGeometry(.22, .22, 14, 8), mats.whiteTankMat);
    hose.rotation.z = Math.PI / 2; hose.position.set(8.2, .1, .8); qdArm.add(hose);
    towerG.add(qdArm);
  }
  return { towerG, carriage, armL, armR, qdArm };
}

export function buildCampus(pk, root, W3, api, mats, Z0) {
  const { THREE, std, canvasTex, packGround } = api;
  const P = (x, y, z = 0) => W3(x, y, Z0 + z);
  const beacons = [];

  // =========================================================================
  // 1. PAD A — 146 m MECHAZILLA TOWER 1 + ULTRA-ACCURATE 22 m OLM A + STARSHIP
  // =========================================================================
  const padDirA = PAD_DIR_A, padDistA = Math.hypot(20, 8);
  const tA = buildMechazillaTower(THREE, mats, padDirA, padDistA, 82.25, ARM_OPEN, beacons, true);
  tA.towerG.position.set(...P(TOWER_A.x, TOWER_A.y, 0));
  // Animated Mechazilla Tower 1 Glass-and-Steel Personnel Elevator Cab gliding along the core shaft (y = 6..140 m)!
  const towerLift = new THREE.Group();
  const liftCab = new THREE.Mesh(new THREE.BoxGeometry(2.8, 3.2, 2.8), mats.darkGlass);
  const liftFrame = new THREE.Mesh(new THREE.BoxGeometry(3.0, .28, 3.0), mats.yellowMat);
  liftFrame.position.y = -1.6;
  const liftTop = new THREE.Mesh(new THREE.BoxGeometry(3.0, .28, 3.0), mats.yellowMat);
  liftTop.position.y = 1.6;
  const liftGlow = new THREE.Mesh(new THREE.BoxGeometry(2.4, .18, 2.4), new THREE.MeshBasicMaterial({ color: 0xe0f7ff }));
  liftGlow.position.y = 1.35;
  towerLift.add(liftCab, liftFrame, liftTop, liftGlow);
  towerLift.position.set(-1.5, 8.0, 4.8);
  tA.towerG.add(towerLift);
  root.add(tA.towerG);

  // Mechazilla Catch Spark Shower (aligned along the exact two chopstick catch rails at y = carriageY + 2.38!)
  const catchSparks = new THREE.Group();
  const spkMat = new THREE.MeshBasicMaterial({ color: 0xffd266, transparent: true, opacity: .95, blending: THREE.AdditiveBlending });
  for (let i = 0; i < 20; i++) {
    const sk = new THREE.Mesh(new THREE.BoxGeometry(.26, .26, 1.35), spkMat);
    const side = i % 2 ? 1 : -1;
    const a = (i / 20) * Math.PI * 2;
    sk.userData = { sx: 0, sz: side * 5.03, vx: Math.cos(a) * (4.5 + (i % 4) * 2.2), vy: 2.5 + (i % 5) * 2.0, vz: Math.sin(a) * (4.5 + (i % 3) * 2.2) };
    catchSparks.add(sk);
  }
  catchSparks.position.set(...P(OLM_A.x, OLM_A.y, 114.38));
  catchSparks.rotation.y = -padDirA;
  catchSparks.visible = false;
  root.add(catchSparks);

  // Iteration 5: Ultra-Accurate 22 m Orbital Launch Mount (OLM A)
  const padG = new THREE.Group();
  padG.position.set(...P(OLM_A.x, OLM_A.y, 0));
  const apron = new THREE.Mesh(new THREE.CylinderGeometry(36, 38, .38, 32), mats.concreteMat);
  apron.position.y = .18; padG.add(apron);
  // Real SpaceX Yellow/Black Blast-Zone Hazard Chevron Safety Ring painted around the OLM A concrete apron!
  const hazTex = canvasTex(256, 32, (x, w, h) => {
    x.fillStyle = '#eab308'; x.fillRect(0, 0, w, h);
    x.fillStyle = '#18181b';
    for (let hx = -32; hx < w + 32; hx += 32) {
      x.beginPath(); x.moveTo(hx, 0); x.lineTo(hx + 16, 0); x.lineTo(hx + 2, h); x.lineTo(hx - 14, h); x.closePath(); x.fill();
    }
  }, true);
  hazTex.repeat.set(16, 1);
  const hazRing = new THREE.Mesh(new THREE.RingGeometry(24.2, 25.4, 48), new THREE.MeshBasicMaterial({ map: hazTex, side: THREE.DoubleSide }));
  hazRing.rotation.x = -Math.PI / 2; hazRing.position.y = .40; padG.add(hazRing);
  // 6 thick concrete/steel-clad OLM columns with scorched dark lower blast cladding
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2 + .25;
    const legUpper = new THREE.Mesh(new THREE.CylinderGeometry(1.75, 2.05, OLM_H * .68, 12), mats.concreteMat);
    legUpper.position.set(Math.cos(a) * 9.9, OLM_H * .66, Math.sin(a) * 9.9); padG.add(legUpper);
    const legLower = new THREE.Mesh(new THREE.CylinderGeometry(2.05, 2.35, OLM_H * .34, 12), mats.darkSteel);
    legLower.position.set(Math.cos(a) * 9.9, OLM_H * .17, Math.sin(a) * 9.9); padG.add(legLower);
  }
  const ringShape = new THREE.Shape();
  ringShape.absarc(0, 0, 12.1, 0, Math.PI * 2, false);
  const ringHole = new THREE.Path();
  ringHole.absarc(0, 0, 5.4, 0, Math.PI * 2, true);
  ringShape.holes.push(ringHole);
  const ringGeo = new THREE.ExtrudeGeometry(ringShape, { depth: 3.8, bevelEnabled: false });
  ringGeo.rotateX(-Math.PI / 2);
  const ringDeck = new THREE.Mesh(ringGeo, mats.darkSteel);
  ringDeck.position.y = OLM_H - 3.8; padG.add(ringDeck);
  // 20 Booster Hold-Down Clamp Housings ringing the OLM inner table!
  for (let i = 0; i < 20; i++) {
    const a = (i / 20) * Math.PI * 2;
    const cl = new THREE.Mesh(new THREE.BoxGeometry(.75, 1.25, .95), mats.towerSteel);
    cl.position.set(Math.cos(a) * 5.9, OLM_H + .45, Math.sin(a) * 5.9);
    cl.rotation.y = -a; padG.add(cl);
  }
  // Armored Booster Quick-Disconnect (BQD) hood on Tower side of OLM
  const bqd = new THREE.Mesh(new THREE.BoxGeometry(3.4, 4.6, 3.6), mats.concreteMat);
  bqd.position.set(-7.6, OLM_H + 1.8, -3.2); padG.add(bqd);
  // Water-cooled stainless shower-head steel deflector plate + dark blast-scorch pit + external catwalk handrails!
  const scorch = new THREE.Mesh(new THREE.CircleGeometry(15.5, 24), std(0x282624, .98, .05));
  scorch.rotation.x = -Math.PI / 2; scorch.position.y = .40; padG.add(scorch);
  const plate = new THREE.Mesh(new THREE.CylinderGeometry(10.8, 12.8, 1.6, 24), mats.towerSteel);
  plate.position.y = .8; padG.add(plate);
  // White cryogenic & water-deluge header manifold ring wrapping OLM deck + safety handrail
  const hPipe = new THREE.Mesh(new THREE.TorusGeometry(12.35, .34, 8, 32), mats.whiteTankMat);
  hPipe.rotation.x = Math.PI / 2; hPipe.position.y = OLM_H - 1.4; padG.add(hPipe);
  const railRing = new THREE.Mesh(new THREE.TorusGeometry(12.2, .08, 6, 32), mats.yellowMat);
  railRing.rotation.x = Math.PI / 2; railRing.position.y = OLM_H + 1.15; padG.add(railRing);

  // Soft volumetric radial-gradient cloud sprite texture (ZERO polygonal edges from any camera angle!)
  const cloudTex = makeCloudSpriteTex(canvasTex);

  // Continuous horizontal wind-blown white cryo boil-off plumes streaming off Super Heavy & Starship on the pad!
  const shipVents = [];
  for (let i = 0; i < 10; i++) {
    const sv = new THREE.Sprite(new THREE.SpriteMaterial({ map: cloudTex, color: 0xeef8ff, transparent: true, opacity: .45, depthWrite: false, fog: false }));
    sv.userData = { y0: i < 5 ? OLM_H + 54 : OLM_H + BOOSTER_H + 22, ph: (i % 5) * .2 };
    padG.add(sv); shipVents.push(sv);
  }

  // Full-Stack 121 m Starship + Super Heavy oriented so the two catch pins align squarely over Mechazilla's two chopstick rails!
  const booster = buildSuperHeavy(THREE, mats.steelMat, mats.darkSteel, mats.blackMat, true);
  booster.position.y = OLM_H;
  booster.rotation.y = -padDirA + Math.PI / 2;
  const bPlume = buildExhaustPlume(THREE, 6.4, 68, 0xffffff, 0xffd266, 0xff5a1f);
  bPlume.position.y = -1.2; booster.add(bPlume);
  padG.add(booster);

  const ship = buildStarshipUpper(THREE, mats.shipMat, mats.steelMat, mats.blackMat, mats.darkSteel, true);
  ship.position.y = OLM_H + BOOSTER_H;
  ship.rotation.y = -padDirA + Math.PI / 2;
  const sPlume = buildExhaustPlume(THREE, 3.8, 38, 0xe8fbff, 0x5ce1ff, 0x3b82f6);
  sPlume.position.y = -1.2; ship.add(sPlume);
  // Iconic High-Altitude SpaceX Twilight "Jellyfish" Exhaust Plume Bloom (shines during upper-stage ascent!)
  const jfTex = canvasTex(128, 128, (x, w, h) => {
    const g = x.createRadialGradient(w / 2, h * .34, 4, w / 2, h * .52, w * .48);
    g.addColorStop(0, 'rgba(255,255,255,.95)');
    g.addColorStop(.28, 'rgba(125,211,252,.65)');
    g.addColorStop(.62, 'rgba(167,139,250,.28)');
    g.addColorStop(1, 'rgba(99,102,241,0)');
    x.fillStyle = g; x.fillRect(0, 0, w, h);
  }, false);
  const jellyfish = new THREE.Sprite(new THREE.SpriteMaterial({ map: jfTex, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending }));
  jellyfish.position.set(0, -18, 0); jellyfish.scale.set(42, 64, 1); jellyfish.visible = false;
  ship.add(jellyfish);
  padG.add(ship);

  // Horizontal flame-trench plasma blowout jets + REAL 350,000-GALLON OLM A WATER-COOLED STEEL PLATE DELUGE & STEAM ERUPTION!
  const trenchJet = new THREE.Group();
  const tjMat = new THREE.MeshBasicMaterial({ color: 0xffb347, transparent: true, opacity: .78, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending });
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const cone = new THREE.Mesh(new THREE.ConeGeometry(4.6, 40, 12, 1, true), tjMat);
    cone.rotation.z = -Math.PI / 2; cone.rotation.y = a;
    cone.position.set(Math.cos(a) * 19, 3.2, -Math.sin(a) * 19);
    trenchJet.add(cone);
  }
  trenchJet.visible = false; padG.add(trenchJet);

  // High-pressure upward-scrolling frothy water-jet texture blasting UP out of the steel bidet plate!
  const delugeWaterTex = canvasTex(128, 256, (x, w, h) => {
    x.clearRect(0, 0, w, h);
    let sd = 9182;
    const rn = () => { sd = (sd * 16807) % 2147483647; return (sd - 1) / 2147483646; };
    for (let i = 0; i < 140; i++) {
      const gx = rn() * w, gy = rn() * h, gw = 2 + rn() * 5, gh = 22 + rn() * 68;
      const gd = x.createLinearGradient(0, gy, 0, gy + gh);
      gd.addColorStop(0, 'rgba(255,255,255,0)');
      gd.addColorStop(.35, `rgba(235,249,255,${.48 + rn() * .42})`);
      gd.addColorStop(.75, `rgba(210,240,255,${.35 + rn() * .35})`);
      gd.addColorStop(1, 'rgba(255,255,255,0)');
      x.fillStyle = gd; x.fillRect(gx, gy, gw, gh);
    }
  }, true);
  delugeWaterTex.repeat.set(4, 2);

  // Layer A: Pressurized Upward Steel-Plate Water Jets (36 frothy fountains shooting straight up under OLM A + foaming apron splash ring!)
  const delugeJets = new THREE.Group();
  const jetMat = new THREE.MeshBasicMaterial({ map: delugeWaterTex, color: 0xf4fbff, transparent: true, opacity: .88, side: THREE.DoubleSide, depthWrite: false, fog: false });
  const jetGeo = new THREE.CylinderGeometry(1.15, .42, 16.5, 8, 1, true);
  for (let i = 0; i < 24; i++) {
    const ring = i < 8 ? 3.2 : i < 16 ? 6.4 : 9.4;
    const a = ((i % 8) / 8) * Math.PI * 2 + (ring * .25);
    const jm = new THREE.Mesh(jetGeo, jetMat);
    jm.position.set(Math.cos(a) * ring, 8.8, Math.sin(a) * ring);
    jm.rotation.z = -Math.cos(a) * .16;
    jm.rotation.x = Math.sin(a) * .16;
    delugeJets.add(jm);
  }
  // Outer foaming spray curtain cascading outward from beneath the 20-leg OLM ring
  const delugeCurtain = new THREE.Mesh(
    new THREE.CylinderGeometry(9.6, 15.8, OLM_H - 1.5, 28, 1, true),
    new THREE.MeshBasicMaterial({ map: delugeWaterTex, color: 0xecfbff, transparent: true, opacity: .72, side: THREE.DoubleSide, depthWrite: false, fog: false })
  );
  delugeCurtain.position.y = OLM_H / 2 - .4;
  delugeJets.add(delugeCurtain);
  // Shimmering ground water runoff sheet flooding the OLM concrete apron
  const delugePool = new THREE.Mesh(
    new THREE.RingGeometry(4.0, 26.5, 36),
    new THREE.MeshBasicMaterial({ color: 0xdff6ff, transparent: true, opacity: .52, side: THREE.DoubleSide, depthWrite: false })
  );
  delugePool.rotation.x = -Math.PI / 2; delugePool.position.y = .46;
  delugeJets.add(delugePool);
  delugeJets.visible = false;
  padG.add(delugeJets);

  // Layer B: 64 Animated Volumetric Radial Water-Deluge Steam & Blast Cloud Billows (low, dense rolling ground-hugging steam + incandescent orange core!)
  const deluge = new THREE.Group();
  const delugePuffs = [];
  for (let i = 0; i < 64; i++) {
    const isCore = i < 20;
    const mat = new THREE.SpriteMaterial({
      map: cloudTex,
      color: isCore ? 0xffe4bc : 0xf6fbff,
      transparent: true,
      opacity: 0,
      depthWrite: false,
      fog: false,
    });
    const sp = new THREE.Sprite(mat);
    const a = (i / (isCore ? 20 : 44)) * Math.PI * 2 + (i % 7) * .19;
    sp.userData = {
      isCore,
      a,
      ph: (i * 0.6180339) % 1,
      r0: isCore ? 4.5 + (i % 4) * 2.0 : 9.5 + (i % 5) * 3.8,
      rSpd: isCore ? 12 + (i % 5) * 3.5 : 22 + (i % 7) * 5.2,
      y0: isCore ? 2.2 + (i % 3) * 1.4 : 2.6 + (i % 4) * 1.8,
      yRise: isCore ? 6.5 + (i % 4) * 2.2 : 11 + (i % 6) * 3.2,
      sz0: isCore ? 10 + (i % 4) * 2.4 : 11 + (i % 5) * 3.0,
      szGrow: isCore ? 12 : 22,
    };
    deluge.add(sp);
    delugePuffs.push(sp);
  }
  deluge.visible = false; padG.add(deluge);

  const padLight = new THREE.PointLight(0xff9a38, 0, 360, 1.35);
  padLight.position.set(0, 14, 0); padG.add(padLight);

  const padGlow = new THREE.Mesh(
    new THREE.CircleGeometry(50, 32),
    new THREE.MeshBasicMaterial({ color: 0xffa838, transparent: true, opacity: .68, depthWrite: false, blending: THREE.AdditiveBlending })
  );
  padGlow.rotation.x = -Math.PI / 2; padGlow.position.y = .45; padGlow.visible = false;
  padG.add(padGlow);

  // Expanding Mach Ignition Blast Shockwave Ring radiating across OLM A concrete apron at T-00:00!
  const shockRing = new THREE.Mesh(
    new THREE.RingGeometry(8.5, 13.5, 36),
    new THREE.MeshBasicMaterial({ color: 0xffe4b8, transparent: true, opacity: .55, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending })
  );
  shockRing.rotation.x = -Math.PI / 2; shockRing.position.y = 1.2; shockRing.visible = false;
  padG.add(shockRing);

  // Stadium floodlight poles ringing Pad A + Soft Faded Volumetric Night Uplight Beams sweeping up onto Starship!
  const nightBeams = [];
  const beamFadeTex = canvasTex(32, 128, (x, w, h) => {
    const g = x.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, 'rgba(255,244,214,0)');
    g.addColorStop(.35, 'rgba(255,244,214,.32)');
    g.addColorStop(.82, 'rgba(255,244,214,.62)');
    g.addColorStop(1, 'rgba(255,244,214,0)');
    x.fillStyle = g; x.fillRect(0, 0, w, h);
  }, false);
  const beamConeMat = new THREE.MeshBasicMaterial({ map: beamFadeTex, color: 0xfff4d6, transparent: true, opacity: .14, side: THREE.DoubleSide, depthWrite: false, fog: false, blending: THREE.AdditiveBlending });
  for (const [fx, fy] of [[-26, -12], [28, -14], [32, 24], [-22, 28]]) {
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(.22, .35, 22, 8), mats.darkSteel);
    pole.position.set(fx, 11, -fy); padG.add(pole);
    const head = new THREE.Mesh(new THREE.BoxGeometry(2.8, 1.2, .6), new THREE.MeshBasicMaterial({ color: 0xfff8e2 }));
    head.position.set(fx, 22.2, -fy); head.lookAt(0, 65, 0); padG.add(head);
    // Translucent volumetric stadium uplight beam cone aiming up at the 121 m Starship stack at night!
    const beam = new THREE.Mesh(new THREE.ConeGeometry(16, 78, 12, 1, true), beamConeMat);
    beam.position.set(fx * .42, 54, -fy * .42);
    beam.lookAt(0, 120, 0);
    beam.rotateX(Math.PI / 2);
    beam.visible = false;
    padG.add(beam); nightBeams.push(beam);
  }
  // Subtle warm ambient pad night spotlight illuminating Starship's gleaming stainless hull after dark!
  const padNightLight = new THREE.PointLight(0xfff0d4, 0, 185, 1.2);
  padNightLight.position.set(-18, 42, 22); padG.add(padNightLight);
  root.add(padG);

  // =========================================================================
  // 2. PAD B — REAL 2025-2026 SECOND 146 m MECHAZILLA TOWER + FLAME TRENCH + BOOSTER B15!
  // =========================================================================
  const tB = buildMechazillaTower(THREE, mats, padDirA, padDistA, 96, .44, beacons, false);
  tB.towerG.position.set(...P(TOWER_B.x, TOWER_B.y, 0));
  root.add(tB.towerG);
  const padBG = new THREE.Group();
  padBG.position.set(...P(OLM_B.x, OLM_B.y, 0));
  const apronB = new THREE.Mesh(new THREE.CylinderGeometry(36, 38, .38, 28), mats.concreteMat);
  apronB.position.y = .18; padBG.add(apronB);
  for (const sgn of [-1, 1]) {
    const wall = new THREE.Mesh(new THREE.BoxGeometry(28, 16.2, 5.4), mats.concreteMat);
    wall.position.set(0, 8.1, sgn * 9.8); padBG.add(wall);
  }
  const deckB = new THREE.Mesh(ringGeo, mats.darkSteel);
  deckB.position.y = 16.2; padBG.add(deckB);
  const padBDeck = new THREE.Mesh(new THREE.BoxGeometry(26, 1.4, 24), mats.towerSteel);
  padBDeck.position.set(0, 16.5, 0); padBG.add(padBDeck);
  // Real Dual-Pad 2026 Starbase: Super Heavy Booster B15 standing on Pad B undergoing live cryo & static-fire testing!
  const boosterB = buildSuperHeavy(THREE, mats.steelMat, mats.darkSteel, mats.blackMat, true);
  boosterB.position.y = 17.2;
  padBG.add(boosterB);
  // Pad B horizontal flame-trench static-fire blast jet + volumetric steam + dynamic orange light!
  const padBFire = new THREE.Group();
  const pbJetMat = new THREE.MeshBasicMaterial({ color: 0xffa63a, transparent: true, opacity: .82, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending });
  for (const sgn of [-1, 1]) {
    const jc = new THREE.Mesh(new THREE.ConeGeometry(4.8, 36, 12, 1, true), pbJetMat);
    jc.rotation.z = sgn * Math.PI / 2;
    jc.position.set(sgn * 20, 6.2, 0);
    padBFire.add(jc);
  }
  const pbSteamMat = new THREE.SpriteMaterial({ map: cloudTex, color: 0xffe4c4, transparent: true, opacity: .6, depthWrite: false, fog: false });
  for (let i = 0; i < 12; i++) {
    const sp = new THREE.Sprite(pbSteamMat);
    const sgn = i % 2 ? 1 : -1;
    sp.position.set(sgn * (14 + (i % 6) * 5.5), 6.5 + (i % 3) * 3.5, ((i % 3) - 1) * 5.5);
    sp.scale.set(22, 15, 1);
    padBFire.add(sp);
  }
  padBFire.visible = false;
  padBG.add(padBFire);
  const padBLight = new THREE.PointLight(0xff8c28, 0, 220, 1.4);
  padBLight.position.set(0, 12, 0); padBG.add(padBLight);

  const padBVents = [];
  for (let i = 0; i < 6; i++) {
    const pv = new THREE.Sprite(new THREE.SpriteMaterial({ map: cloudTex, color: 0xeef8ff, transparent: true, opacity: .45, depthWrite: false, fog: false }));
    pv.userData = { y0: 54 + (i % 2) * 18, ph: i * .166 };
    padBG.add(pv); padBVents.push(pv);
  }
  for (let i = 0; i < 4; i++) {
    const tk = new THREE.Mesh(new THREE.CylinderGeometry(3.2, 3.2, 21, 14), mats.whiteTankMat);
    tk.position.set(-28 - i * 8, 10.5, -14); padBG.add(tk);
  }
  const padBCrane = buildLatticeCrane(THREE, mats.darkSteel, std(0x2e3b48, .5, .3), mats.blackMat, 96, 28, .22, .62);
  padBCrane.position.set(22, 0, -24); padBCrane.rotation.y = .65; padBG.add(padBCrane);
  root.add(padBG);

  // =========================================================================
  // 3. ULTRA-ACCURATE 2026 ORBITAL CRYOGENIC TANK FARM (GSE 1-8 + 10 BULLET TANKS + FLARE!)
  // =========================================================================
  const farmG = new THREE.Group();
  farmG.position.set(...P(-40, 46, 0));
  // Concrete containment berm wall around the Tank Farm
  const bermW = new THREE.Mesh(new THREE.BoxGeometry(58, 2.2, 1.0), mats.concreteMat);
  bermW.position.set(4, 1.1, 20); farmG.add(bermW);
  // 7 tall vertical insulated white & charcoal cryo silos with top catwalks
  const vTanks = [
    [-16, -6, 3.8, 24, mats.whiteTankMat], [-7.5, -8, 3.8, 24, mats.whiteTankMat],
    [1, -6, 3.8, 26, mats.whiteTankMat], [-12, 5, 3.6, 22, mats.whiteTankMat],
    [10, -2, 2.3, 26, mats.greyTankMat], [15, -6, 2.9, 18, mats.greyTankMat], [21, -7, 2.9, 18, mats.greyTankMat],
  ];
  for (const [tx, ty, tr, th, tm] of vTanks) {
    const cy = new THREE.Mesh(new THREE.CylinderGeometry(tr, tr, th, 16), tm);
    cy.position.set(tx, th / 2, -ty); farmG.add(cy);
    const dome = new THREE.Mesh(new THREE.SphereGeometry(tr, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2), tm);
    dome.position.set(tx, th, -ty); farmG.add(dome);
    // Vertical frost conduit pipe down front face (matches real Tank Farm photo!)
    const cond = new THREE.Mesh(new THREE.CylinderGeometry(.16, .16, th * .85, 6), mats.darkSteel);
    cond.position.set(tx, th * .45, -ty + tr + .14); farmG.add(cond);
  }
  // 10 LONG HORIZONTAL WHITE CRYOGENIC BULLET TANKS lined up side-by-side (exact match to 2026 Satellite!)
  for (let i = 0; i < 10; i++) {
    const bt = new THREE.Mesh(new THREE.CylinderGeometry(2.1, 2.1, 22, 14), mats.whiteTankMat);
    bt.rotation.x = Math.PI / 2;
    bt.position.set(-20 + i * 5.1, 2.8, 28);
    farmG.add(bt);
    const cap = new THREE.Mesh(new THREE.SphereGeometry(2.1, 10, 8), mats.whiteTankMat);
    cap.position.set(-20 + i * 5.1, 2.8, 39); farmG.add(cap);
  }
  // Twin spherical high-pressure cryo vessels + Concrete masonry Cryo Pump House
  for (const sx of [26, 34]) {
    const sph = new THREE.Mesh(new THREE.SphereGeometry(3.2, 14, 10), mats.whiteTankMat);
    sph.position.set(sx, 5.2, 11); farmG.add(sph);
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(.35, .45, 5.0, 8), mats.darkSteel);
    leg.position.set(sx, 2.5, 11); farmG.add(leg);
  }
  const pumpHouse = new THREE.Mesh(new THREE.BoxGeometry(15, 6.2, 10), mats.concreteMat);
  pumpHouse.position.set(16, 3.1, 14); farmG.add(pumpHouse);
  // High-Pressure Stainless Water Deluge Accumulator Bank (6 stacked steel pressure vessels powering OLM A deluge!)
  for (let row = 0; row < 2; row++) {
    for (let col = 0; col < 3; col++) {
      const acc = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.15, 13.5, 12), mats.steelMat);
      acc.rotation.z = Math.PI / 2;
      acc.position.set(34, 2.2 + row * 2.6, 17.5 + col * 2.8);
      farmG.add(acc);
    }
  }
  for (const ax of [28.5, 39.5]) {
    const rack = new THREE.Mesh(new THREE.BoxGeometry(.45, 6.2, 8.6), mats.yellowMat);
    rack.position.set(ax, 3.1, 20.3); farmG.add(rack);
  }
  // Dual Overhead Cryogenic & Water-Deluge Pipe Rack Bridge on H-frame Steel Trestles to OLM A!
  for (const [py, pz, rad, mat] of [[6.4, 6, .58, mats.whiteTankMat], [5.1, 6.8, .44, mats.steelMat]]) {
    const pipeBridge = new THREE.Mesh(new THREE.CylinderGeometry(rad, rad, 44, 10), mat);
    pipeBridge.rotation.z = Math.PI / 2; pipeBridge.rotation.y = -.24;
    pipeBridge.position.set(34, py, pz); farmG.add(pipeBridge);
  }
  for (const px of [20, 34, 48]) {
    const zt = 3.4 + (px - 20) * .22;
    for (const dz of [-.9, .9]) {
      const sup = new THREE.Mesh(new THREE.BoxGeometry(.52, 6.8, .52), mats.darkSteel);
      sup.position.set(px, 3.4, zt + dz); farmG.add(sup);
    }
    const cross = new THREE.Mesh(new THREE.BoxGeometry(.56, .42, 2.4), mats.darkSteel);
    cross.position.set(px, 6.2, zt); farmG.add(cross);
  }
  // Live Methane Vent Flare Stack with flickering orange pilot flame!
  const flareStack = new THREE.Mesh(new THREE.CylinderGeometry(.25, .42, 28, 8), mats.darkSteel);
  flareStack.position.set(-26, 14, -14); farmG.add(flareStack);
  const flareFlame = new THREE.Mesh(
    new THREE.ConeGeometry(1.1, 4.2, 8),
    new THREE.MeshBasicMaterial({ color: 0xff8c24, transparent: true, opacity: .88, blending: THREE.AdditiveBlending })
  );
  flareFlame.position.set(-26, 29.8, -14); farmG.add(flareFlame);
  // Warm flickering firelight on nearby Tank Farm silos at night!
  const flareLight = new THREE.PointLight(0xff7818, 0, 95, 1.5);
  flareLight.position.set(-26, 30.5, -14); farmG.add(flareLight);

  const ventPuffs = [];
  for (let i = 0; i < 12; i++) {
    const vp = new THREE.Sprite(new THREE.SpriteMaterial({ map: cloudTex, color: 0xf2f8ff, transparent: true, opacity: .55, depthWrite: false, fog: false }));
    vp.userData = { baseX: (i % 3 === 0 ? 10 : i % 3 === 1 ? -7 : 18), baseZ: (i % 3 === 2 ? 28 : 6), ph: i * .083 };
    farmG.add(vp); ventPuffs.push(vp);
  }
  root.add(farmG);

  // Red-and-white Mack LOX semi tanker + 2 white SpaceX crew pickups + orange cones + SPMT transporter!
  const semi = buildLoxSemiTruck(THREE, mats.redMat, mats.whiteTankMat, mats.darkGlass, mats.tireMat, mats.steelMat);
  semi.position.set(...P(-53, -41, 0)); semi.rotation.y = .22; root.add(semi);
  const pk1 = buildCrewPickup(THREE, mats.whiteTankMat, mats.darkGlass, mats.tireMat);
  pk1.position.set(...P(-28, -42, 0)); pk1.rotation.y = -.35; root.add(pk1);
  const pk2 = buildCrewPickup(THREE, mats.whiteTankMat, mats.darkGlass, mats.tireMat);
  pk2.position.set(...P(-21, -40, 0)); pk2.rotation.y = .15; root.add(pk2);
  const coneGeo = new THREE.ConeGeometry(.24, .72, 8);
  for (const [cx, cy] of [[-41, -50], [-36, -49], [-24, -46], [-18, -45]]) {
    const cn = new THREE.Mesh(coneGeo, mats.orangeMat); cn.position.set(...P(cx, cy, .36)); root.add(cn);
  }
  const spmt = buildSpmtTransporter(THREE, mats.yellowMat, mats.darkSteel, mats.steelMat, mats.tireMat);
  spmt.position.set(...P(-104, -22, 0)); spmt.rotation.y = .25; root.add(spmt);

  // LEGENDARY 2019 STARHOPPER ("Water towers can fly!") + Matte-Black Highway 4 Launch Site Blast Wall (exact match to aerial photo 3271!)
  const hopper = buildStarhopper(THREE, mats.steelMat, mats.darkSteel, mats.blackMat);
  hopper.position.set(...P(-6, -34, 0));
  root.add(hopper);
  const hwyBlastWall = new THREE.Mesh(new THREE.BoxGeometry(74, 3.4, .9), mats.blackMat);
  hwyBlastWall.position.set(...P(-2, -46, 1.7)); hwyBlastWall.rotation.y = .24; root.add(hwyBlastWall);

  // Real Highway 4 SpaceX Employee Parking Strip (10 parked Tesla Model 3s & Ford F-250 SpaceX crew pickups along the Hwy 4 shoulder!)
  const carCols = [0xf1f5f9, 0x1e293b, 0x94a3b8, 0xb91c1c, 0x1d4ed8, 0x334155];
  const carMats = carCols.map(c => std(c, .32, .48));
  for (let i = 0; i < 10; i++) {
    const cx = -36 + i * 7.8, cy = -77.5 + i * 1.9;
    const ch = packGround(pk, cx, cy);
    const car = i % 3 === 0
      ? buildCrewPickup(THREE, mats.whiteTankMat, mats.darkGlass, mats.tireMat)
      : buildParkedSedan(THREE, carMats[i % carMats.length], mats.darkGlass, mats.tireMat);
    car.position.set(...W3(cx, cy, ch + .02));
    car.rotation.y = .24 + Math.PI / 2;
    root.add(car);
  }

  // =========================================================================
  // 4. TRUE OPEN-LATTICE LR 11000 CRAWLER CRANE (sb_real_pad1.jpg!)
  // =========================================================================
  const craneG = buildLatticeCrane(THREE, mats.darkSteel, std(0x263240, .5, .3), mats.blackMat, 114, 38, -.28, -.68);
  craneG.position.set(...P(-20, 74, 0));
  root.add(craneG);

  // =========================================================================
  // 5. ULTRA-ACCURATE 'S T A R B A S E' MONUMENT WALL & PLAZA (Exact Match to sb_real_sign.jpg!)
  // =========================================================================
  const signG = new THREE.Group();
  signG.position.set(...P(-136, -74, 0));
  signG.rotation.y = .26;
  const mWall = new THREE.Mesh(new THREE.BoxGeometry(36, 4.7, 1.3), mats.blackMat);
  mWall.position.y = 2.35; signG.add(mWall);
  // Real Sloped Dark-Blue Photovoltaic Solar Panel Array crowning the entire 36 m STARBASE monument wall (exact match to photo 3272!)
  const solarTex = canvasTex(256, 64, (x, w, h) => {
    x.fillStyle = '#0f1f3d'; x.fillRect(0, 0, w, h);
    x.strokeStyle = 'rgba(148,184,230,.38)'; x.lineWidth = 2;
    for (let sx = 0; sx < w; sx += 16) { x.beginPath(); x.moveTo(sx, 0); x.lineTo(sx, h); x.stroke(); }
    for (let sy = 0; sy < h; sy += 16) { x.beginPath(); x.moveTo(0, sy); x.lineTo(w, sy); x.stroke(); }
  }, true);
  solarTex.repeat.set(8, 1);
  const solarRoof = new THREE.Mesh(new THREE.BoxGeometry(36.4, .18, 2.3), new THREE.MeshStandardMaterial({ map: solarTex, roughness: .22, metalness: .65 }));
  solarRoof.position.set(0, 4.92, .15); solarRoof.rotation.x = .24; signG.add(solarRoof);
  // Sloped concrete base curb running along bottom of wall (visible in sb_real_sign.jpg!)
  const curb = new THREE.Mesh(new THREE.BoxGeometry(36.2, .42, 1.45), mats.concreteMat);
  curb.position.set(0, .21, .65); signG.add(curb);

  // 8 RAZOR-SHARP 3D FREE-STANDING ILLUMINATED CHANNEL LETTERS ('S T A R B A S E') ON STEEL FEET + PAIRS OF VERTICAL LED SCONCE LIGHTS!
  const letters = 'STARBASE'.split('');
  const sconceMat = new THREE.MeshBasicMaterial({ color: 0xf4fcff });
  const glowBackMat = new THREE.MeshBasicMaterial({ color: 0xe2f5ff, transparent: true, opacity: .18, depthWrite: false, blending: THREE.AdditiveBlending });
  letters.forEach((ch, idx) => {
    const lx = -14.7 + idx * 4.2;
    // High-res crisp channel letter with metallic bevel stroke & ZERO blur!
    const lTex = canvasTex(256, 320, (x, w, h) => {
      x.clearRect(0, 0, w, h);
      x.font = '900 250px "Helvetica Neue", Arial, sans-serif';
      x.textAlign = 'center'; x.textBaseline = 'middle';
      x.lineWidth = 10; x.strokeStyle = '#9aa5b1';
      x.strokeText(ch, w / 2, h / 2 + 12);
      x.fillStyle = '#f8fafc';
      x.fillText(ch, w / 2, h / 2 + 12);
    }, false, 2);
    // Steel mounting feet sitting on the concrete curb
    for (const fx of [-.55, .55]) {
      const foot = new THREE.Mesh(new THREE.BoxGeometry(.16, .36, .42), mats.darkSteel);
      foot.position.set(lx + fx, .54, .98); signG.add(foot);
    }
    // Stacked 3D extruded channel layers for real physical depth from angled views!
    for (const lz of [.88, .98, 1.08, 1.16]) {
      const lf = new THREE.Mesh(new THREE.PlaneGeometry(3.15, 3.75), new THREE.MeshBasicMaterial({ map: lTex, transparent: true, alphaTest: .15 }));
      lf.position.set(lx, 2.34, lz); signG.add(lf);
    }
    if (idx < letters.length - 1) {
      const mx = lx + 2.1;
      for (const sx of [-.24, .24]) {
        const sc = new THREE.Mesh(new THREE.BoxGeometry(.09, .40, .14), sconceMat);
        sc.position.set(mx + sx, 2.05, .70); signG.add(sc);
      }
    }
  });

  // Concrete parking apron with expansion-joint grid, wheel stops, 'CYBERTRUCK ONLY' + 'NO PARKING' box, & SpaceX Guard Gate Shack!
  const lotTex = canvasTex(256, 256, (x, w, h) => {
    x.fillStyle = '#c4beb3'; x.fillRect(0, 0, w, h);
    let sd = 5151; const rn = () => { sd = (sd * 16807) % 2147483647; return (sd - 1) / 2147483646; };
    for (let i = 0; i < 900; i++) { const v = 178 + Math.floor(rn() * 34); x.fillStyle = `rgb(${v},${v - 4},${v - 10})`; x.fillRect(rn() * w, rn() * h, 3, 3); }
    x.strokeStyle = 'rgba(72,68,62,.32)'; x.lineWidth = 2;
    for (let p = 0; p < w; p += 64) { x.beginPath(); x.moveTo(p, 0); x.lineTo(p, h); x.stroke(); x.beginPath(); x.moveTo(0, p); x.lineTo(w, p); x.stroke(); }
  }, true);
  lotTex.repeat.set(6, 3);
  const parkPad = new THREE.Mesh(new THREE.PlaneGeometry(38, 15), new THREE.MeshStandardMaterial({ map: lotTex, roughness: .92 }));
  parkPad.rotation.x = -Math.PI / 2; parkPad.position.set(0, .06, 8.5); signG.add(parkPad);
  // Crisp 'NO PARKING' white hatched safety zone on right side of plaza (exact match to sb_real_sign.jpg!)
  const npTex = canvasTex(256, 128, (x, w, h) => {
    x.clearRect(0, 0, w, h);
    x.strokeStyle = 'rgba(248,250,252,.92)'; x.lineWidth = 8; x.strokeRect(6, 6, w - 12, h - 12);
    x.fillStyle = 'rgba(248,250,252,.92)'; x.font = '900 32px Arial, sans-serif'; x.textAlign = 'center';
    x.fillText('NO PARKING', w / 2, h / 2 + 12);
  }, false);
  const npBox = new THREE.Mesh(new THREE.PlaneGeometry(5.6, 2.8), new THREE.MeshBasicMaterial({ map: npTex, transparent: true }));
  npBox.rotation.x = -Math.PI / 2; npBox.position.set(14.5, .09, 11.4); signG.add(npBox);
  // SpaceX Security Guard Booth & Entry Barrier Arm just east of the STARBASE monument wall!
  const guardG = new THREE.Group();
  guardG.position.set(22.5, 0, 1.5);
  const gBody = new THREE.Mesh(new THREE.BoxGeometry(3.2, 2.9, 2.6), mats.blackMat); gBody.position.y = 1.45; guardG.add(gBody);
  const gGlass = new THREE.Mesh(new THREE.BoxGeometry(3.3, 1.15, 2.7), mats.darkGlass); gGlass.position.y = 1.95; guardG.add(gGlass);
  const gCanopy = new THREE.Mesh(new THREE.BoxGeometry(4.4, .22, 3.6), mats.darkSteel); gCanopy.position.y = 3.0; guardG.add(gCanopy);
  signG.add(guardG);
  for (let i = -3; i <= 3; i++) {
    const line = new THREE.Mesh(new THREE.PlaneGeometry(.14, 6.4), mats.whiteTankMat);
    line.rotation.x = -Math.PI / 2; line.position.set(i * 4.4, .08, 4.8); signG.add(line);
  }
  const ctStallTex = canvasTex(256, 96, (x, w, h) => {
    x.clearRect(0, 0, w, h);
    x.fillStyle = 'rgba(248,250,252,.92)'; x.font = '900 28px Arial, sans-serif'; x.textAlign = 'center';
    x.fillText('CYBERTRUCK', w / 2, 36); x.fillText('ONLY', w / 2, 72);
  }, false);
  for (const cx of [-11.0, -6.6, -2.2, 2.2, 6.6, 11.0]) {
    // Concrete wheel stop bumper in front of every parking stall (sb_real_sign.jpg!)
    const ws = new THREE.Mesh(new THREE.BoxGeometry(2.1, .16, .24), mats.concreteMat);
    ws.position.set(cx, .12, 1.9); signG.add(ws);
    if (Math.abs(cx) <= 7) {
      const st = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 1.2), new THREE.MeshBasicMaterial({ map: ctStallTex, transparent: true }));
      st.rotation.x = -Math.PI / 2; st.position.set(cx, .09, 7.6); signG.add(st);
    }
  }
  // Orange safety cone + dark iron manhole cover in the plaza (sb_real_sign.jpg!)
  const pCone = new THREE.Mesh(coneGeo, mats.orangeMat); pCone.position.set(6.5, .38, 2.6); signG.add(pCone);
  const manhole = new THREE.Mesh(new THREE.CylinderGeometry(.55, .55, .04, 14), mats.darkSteel);
  manhole.position.set(.5, .08, 10.6); signG.add(manhole);

  // 3 Sculpted Stainless-Steel Cybertrucks parked in the CYBERTRUCK ONLY stalls!
  for (const [cx, cz, ry] of [[-6.6, 4.7, -Math.PI / 2], [2.2, 4.7, -Math.PI / 2], [11.0, 4.8, -Math.PI / 2 - .12]]) {
    const ct = buildCybertruck(THREE, mats.cyberSteelMat || mats.steelMat, mats.darkGlass, mats.tireMat);
    ct.position.set(cx, .08, cz); ct.rotation.y = ry; signG.add(ct);
  }
  // 1:1 Animated Tesla Optimus Gen 2 Humanoid Robot greeting visitors beside the Cybertrucks at the STARBASE sign!
  const optimusBots = [];
  const opt1 = buildOptimusBot(THREE, mats.whiteTankMat, mats.blackMat, mats.darkGlass);
  opt1.position.set(-2.2, .06, 5.4); opt1.rotation.y = .12;
  signG.add(opt1); optimusBots.push(opt1);
  // Warm evening/night PointLight illuminating the STARBASE monument wall & parked Cybertrucks!
  const signLight = new THREE.PointLight(0xeef6ff, 0, 52, 1.3);
  signLight.position.set(0, 4.2, 6.5); signG.add(signLight);
  root.add(signG);

  // 1:1 SpaceX Raptor 3 Engine Display & Second Optimus Bot along Highway 4 Plaza (between STARBASE Sign & Gate A3!)
  const rapG = new THREE.Group();
  rapG.position.set(...P(-154, -84, 0));
  rapG.rotation.y = .26;
  const rapPad = new THREE.Mesh(new THREE.BoxGeometry(7.2, .14, 5.4), mats.concreteMat);
  rapPad.position.y = .07; rapG.add(rapPad);
  const rap3 = buildRaptor3Display(THREE, mats.steelMat, mats.darkSteel, mats.redMat);
  rap3.position.set(-1.3, .14, 0); rapG.add(rap3);
  const opt2 = buildOptimusBot(THREE, mats.whiteTankMat, mats.blackMat, mats.darkGlass);
  opt2.position.set(1.8, .14, .4); opt2.rotation.y = -.28;
  rapG.add(opt2); optimusBots.push(opt2);
  const rapPlaqueTex = canvasTex(256, 128, (x, w, h) => {
    x.fillStyle = '#0f172a'; x.fillRect(0, 0, w, h);
    x.strokeStyle = '#38bdf8'; x.lineWidth = 4; x.strokeRect(4, 4, w - 8, h - 8);
    x.fillStyle = '#38bdf8'; x.font = '800 18px Arial, sans-serif'; x.textAlign = 'center';
    x.fillText('SPACEX · RAPTOR 3', w / 2, 34);
    x.fillStyle = '#f8fafc'; x.font = '700 15px Arial, sans-serif';
    x.fillText('280 tf THRUST · 350 BAR', w / 2, 64);
    x.fillText('NO HEATSHIELD NEEDED', w / 2, 92);
  }, false);
  const rapPost = new THREE.Mesh(new THREE.CylinderGeometry(.05, .05, 1.15, 6), mats.darkSteel);
  rapPost.position.set(0, .62, 1.9); rapG.add(rapPost);
  const rapSign = new THREE.Mesh(new THREE.PlaneGeometry(1.5, .75), new THREE.MeshBasicMaterial({ map: rapPlaqueTex }));
  rapSign.position.set(0, 1.24, 1.98); rapSign.rotation.x = -.32; rapG.add(rapSign);
  root.add(rapG);

  // Starship Nosecone & Stainless Barrel Ring Staging Yard (east of MegaBay 2 — iconic Boca Chica production yard sight!)
  const yardG = new THREE.Group();
  yardG.position.set(...P(-236, -12, 0));
  for (let i = 0; i < 3; i++) {
    const nx = -14 + i * 14;
    const cradle = new THREE.Mesh(new THREE.CylinderGeometry(4.7, 5.0, 1.8, 14), mats.yellowMat);
    cradle.position.set(nx, .9, 0); yardG.add(cradle);
    const noseCone = new THREE.Mesh(new THREE.ConeGeometry(4.5, 18.0, 18), mats.shipMat);
    noseCone.position.set(nx, 10.8, 0); yardG.add(noseCone);
    // 9 m stacked stainless steel barrel ring beside each nosecone
    const ringSt = new THREE.Mesh(new THREE.CylinderGeometry(4.5, 4.5, 6.2, 18, 1, true), mats.steelMat);
    ringSt.material = mats.steelMat.clone(); ringSt.material.side = THREE.DoubleSide;
    ringSt.position.set(nx, 3.1, 13.5); yardG.add(ringSt);
  }
  root.add(yardG);

  // =========================================================================
  // 6. REAL 4-VEHICLE GATE A3 ROCKET GARDEN + OPEN-LATTICE MOBILE CRANE!
  // =========================================================================
  const gardenG = new THREE.Group();
  gardenG.position.set(...P(-182, -44, 0));
  const rgSpecs = [
    { x: 24, z: -2, type: 'ship', ry: 0.15, ducts: false },
    { x: 6, z: -6, type: 'ship', ry: 3.1, ducts: false },
    { x: -12, z: -4, type: 'ship', ry: 2.8, ducts: true },
    { x: -28, z: -10, type: 'booster', ry: 0.4, ducts: false },
  ];
  for (const sp of rgSpecs) {
    const st = new THREE.Mesh(new THREE.CylinderGeometry(5.0, 5.6, 4.8, 12), mats.darkSteel);
    st.position.set(sp.x, 2.4, sp.z); gardenG.add(st);
    const veh = sp.type === 'booster'
      ? buildSuperHeavy(THREE, mats.steelMat, mats.darkSteel, mats.blackMat)
      : buildStarshipUpper(THREE, mats.shipMat, mats.steelMat, mats.blackMat, mats.darkSteel);
    veh.position.set(sp.x, 4.8, sp.z); veh.rotation.y = sp.ry; gardenG.add(veh);
    if (sp.ducts) {
      for (const dx of [-3.4, 0, 3.4]) {
        const d = new THREE.Mesh(new THREE.CylinderGeometry(.55, .55, 5.8, 8), mats.yellowMat);
        d.position.set(sp.x + dx, 3.8, sp.z + 4.8); d.rotation.z = dx * .08; gardenG.add(d);
      }
      // TRUE OPEN-LATTICE Yellow/Black Mobile Crane lifting Starship nosecone!
      const rgCrane = buildLatticeCrane(THREE, mats.darkSteel, mats.yellowMat, mats.blackMat, 64, 24, .09, 1.05);
      rgCrane.position.set(sp.x + 11, 0, sp.z + 6);
      gardenG.add(rgCrane);
    }
  }
  // Horizontal-slat dark charcoal SpaceX perimeter fence on concrete curb + containers + LOX tank + GATE A3 sign!
  const rgCurb = new THREE.Mesh(new THREE.BoxGeometry(66, .32, .4), mats.concreteMat);
  rgCurb.position.set(-2, .16, 15.5); gardenG.add(rgCurb);
  for (let i = 0; i < 6; i++) {
    const slat = new THREE.Mesh(new THREE.BoxGeometry(66, .24, .12), mats.blackMat);
    slat.position.set(-2, .52 + i * .42, 15.5); gardenG.add(slat);
  }
  for (let px = -34; px <= 30; px += 4) {
    const post = new THREE.Mesh(new THREE.BoxGeometry(.16, 3.1, .16), mats.darkSteel);
    post.position.set(px, 1.55, 15.5); gardenG.add(post);
  }
  const cont1 = new THREE.Mesh(new THREE.BoxGeometry(12, 2.7, 2.5), mats.blueContainerMat);
  cont1.position.set(4, 1.35, 11.5); gardenG.add(cont1);
  const cont2 = new THREE.Mesh(new THREE.BoxGeometry(12, 2.7, 2.5), mats.orangeMat);
  cont2.position.set(-10, 1.35, 11.5); gardenG.add(cont2);
  const gTank = new THREE.Mesh(new THREE.CylinderGeometry(1.8, 1.8, 11, 12), mats.whiteTankMat);
  gTank.rotation.z = Math.PI / 2; gTank.position.set(24, 2.1, 10.5); gardenG.add(gTank);
  const gateTex = canvasTex(192, 256, (x, w, h) => {
    x.fillStyle = '#14171c'; x.fillRect(0, 0, w, h);
    x.strokeStyle = '#ffffff'; x.lineWidth = 6; x.strokeRect(8, 8, w - 16, h - 16);
    x.fillStyle = '#ffffff'; x.font = '800 30px Arial, sans-serif'; x.textAlign = 'center';
    x.fillText('GATE', w / 2, 68);
    x.font = '900 84px Arial, sans-serif'; x.fillText('A3', w / 2, 158);
    x.font = '700 18px Arial, sans-serif'; x.fillText('STARBASE · TX', w / 2, 214);
  }, false);
  const gPost = new THREE.Mesh(new THREE.CylinderGeometry(.06, .06, 2.6, 8), mats.darkSteel);
  gPost.position.set(32, 1.3, 16.2); gardenG.add(gPost);
  const gSign = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 1.55), new THREE.MeshBasicMaterial({ map: gateTex, side: THREE.DoubleSide }));
  gSign.position.set(32, 2.2, 16.2); gSign.rotation.y = -.2; gardenG.add(gSign);
  root.add(gardenG);

  // =========================================================================
  // 7. ULTRA-ACCURATE STARFACTORY & 81 m MEGABAYS 1 & 2 (April 2025 Street View + sb_real_sign.jpg!)
  // =========================================================================
  const megaG = new THREE.Group();
  megaG.position.set(...P(-282, -48, 0));
  megaG.rotation.y = .26;
  // MegaBay 1 & MegaBay 2 (81 m tall dark ribbed steel towers with horizontal steel banding & top glass observation deck!)
  for (const [mx, mz] of [[0, -28], [-56, -16]]) {
    const mb = new THREE.Mesh(new THREE.BoxGeometry(42, 81, 42), mats.blackMat);
    mb.position.set(mx, 40.5, mz); megaG.add(mb);
    for (let y = 12; y <= 64; y += 13) {
      const band = new THREE.Mesh(new THREE.BoxGeometry(42.6, .65, 42.6), mats.darkSteel);
      band.position.set(mx, y, mz); megaG.add(band);
    }
    const gl = new THREE.Mesh(new THREE.BoxGeometry(42.5, 6.8, 42.5), mats.darkGlass);
    gl.position.set(mx, 74, mz); megaG.add(gl);
  }
  // REAL STARFACTORY (exact April 2025 Street View: crisp BRIGHT-WHITE lower band + ribbed MATTE-BLACK upper wall + silver coping!)
  const sfWallTex = canvasTex(256, 256, (x, w, h) => {
    x.fillStyle = '#14171c'; x.fillRect(0, 0, w, h);
    for (let sx = 0; sx < w; sx += 16) {
      x.fillStyle = 'rgba(255,255,255,.045)'; x.fillRect(sx, 0, 2, h);
      x.fillStyle = 'rgba(0,0,0,.22)'; x.fillRect(sx + 2, 0, 2, h);
    }
    x.fillStyle = 'rgba(255,255,255,.06)'; x.fillRect(0, h - 8, w, 4);
  }, true);
  sfWallTex.repeat.set(14, 2);
  const sfUpperMat = new THREE.MeshStandardMaterial({ map: sfWallTex, roughness: .72, metalness: .28 });
  const sfLower = new THREE.Mesh(new THREE.BoxGeometry(118, 6.5, 58), mats.whiteTankMat);
  sfLower.position.set(16, 3.25, 22); megaG.add(sfLower);
  const sfUpper = new THREE.Mesh(new THREE.BoxGeometry(118, 22.5, 58), sfUpperMat);
  sfUpper.position.set(16, 17.75, 22); megaG.add(sfUpper);
  const sfCoping = new THREE.Mesh(new THREE.BoxGeometry(118.4, .55, 58.4), mats.towerSteel);
  sfCoping.position.set(16, 29.0, 22); megaG.add(sfCoping);
  const sfRoof = new THREE.Mesh(new THREE.PlaneGeometry(116, 56), mats.whiteTankMat);
  sfRoof.rotation.x = -Math.PI / 2; sfRoof.position.set(16, 29.3, 22); megaG.add(sfRoof);
  // Glass curtain-wall office corner + glowing SPACEX roofline banner facing Highway 4!
  const sfGlass = new THREE.Mesh(new THREE.BoxGeometry(28, 16, 2), mats.darkGlass);
  sfGlass.position.set(58, 16, 51.4); megaG.add(sfGlass);
  const sfSignTex = canvasTex(512, 96, (x, w, h) => {
    x.fillStyle = '#0e1116'; x.fillRect(0, 0, w, h);
    x.fillStyle = '#f8fafc'; x.font = '900 58px "Helvetica Neue", Arial, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle';
    x.fillText('S P A C E X', w / 2, h / 2 + 2);
  }, false);
  const sfSign = new THREE.Mesh(new THREE.PlaneGeometry(58, 9.5), new THREE.MeshBasicMaterial({ map: sfSignTex, side: THREE.DoubleSide }));
  sfSign.position.set(16, 33.8, 51.6); megaG.add(sfSign);
  const sfSignE = new THREE.Mesh(new THREE.PlaneGeometry(46, 8.2), new THREE.MeshBasicMaterial({ map: sfSignTex, side: THREE.DoubleSide }));
  sfSignE.position.set(75.5, 33.2, 22); sfSignE.rotation.y = Math.PI / 2; megaG.add(sfSignE);
  // Illuminated MegaBay 1 Open Hangar Door facing Highway 4 (+Z) showing Starship + Yellow 400-ton Overhead Bridge Crane + Work Platforms!
  const bayLight = new THREE.Mesh(new THREE.PlaneGeometry(20, 62), new THREE.MeshBasicMaterial({ color: 0xfff3dc }));
  bayLight.position.set(0, 31, -6.8); megaG.add(bayLight);
  const bayShip = new THREE.Mesh(new THREE.CylinderGeometry(4.4, 4.4, 52, 16), mats.steelMat);
  bayShip.position.set(0, 27, -5.2); megaG.add(bayShip);
  const bCrane = new THREE.Mesh(new THREE.BoxGeometry(20, 2.4, 3.2), mats.yellowMat);
  bCrane.position.set(0, 58, -5.0); megaG.add(bCrane);
  for (const py of [14, 28, 42]) {
    const plat = new THREE.Mesh(new THREE.BoxGeometry(17.5, .8, 2.2), mats.yellowMat);
    plat.position.set(0, py, -5.5); megaG.add(plat);
  }
  const barGlow = new THREE.MeshBasicMaterial({ color: 0xffe4b0, transparent: true, opacity: .45 });
  for (const [mx, mz] of [[0, -28], [-56, -16]]) {
    const bg = new THREE.Mesh(new THREE.BoxGeometry(42.8, 5.4, 42.8), barGlow);
    bg.position.set(mx, 74, mz); megaG.add(bg);
  }
  // Iconic Original Chamfered SpaceX High Bay (81 m tall with illuminated 'X' emblem & lit top High Bay Bar!)
  const hbG = new THREE.Group();
  hbG.position.set(-106, 0, 2);
  const hbBody = new THREE.Mesh(new THREE.CylinderGeometry(20, 20, 79, 8), mats.blackMat);
  hbBody.position.y = 39.5; hbBody.rotation.y = Math.PI / 8; hbG.add(hbBody);
  const hbTop = new THREE.Mesh(new THREE.CylinderGeometry(20.4, 20.4, 6.2, 8), barGlow);
  hbTop.position.y = 73; hbTop.rotation.y = Math.PI / 8; hbG.add(hbTop);
  const xTex = canvasTex(128, 128, (x, w, h) => {
    x.clearRect(0, 0, w, h);
    x.strokeStyle = '#f8fafc'; x.lineWidth = 14;
    x.beginPath(); x.moveTo(22, 22); x.lineTo(106, 106); x.moveTo(106, 22); x.lineTo(22, 106); x.stroke();
  }, false);
  const hbX = new THREE.Mesh(new THREE.PlaneGeometry(16, 16), new THREE.MeshBasicMaterial({ map: xTex, transparent: true }));
  hbX.position.set(0, 56, 19.2); hbG.add(hbX);
  megaG.add(hbG);

  // Starbase Cafe / Astropub Employee Pavilion beside Starfactory (warm glowing glass pavilion + outdoor dining tables!)
  const cafeG = new THREE.Group();
  cafeG.position.set(92, 0, 44);
  const cBody = new THREE.Mesh(new THREE.BoxGeometry(20, 5.2, 12), mats.blackMat); cBody.position.y = 2.6; cafeG.add(cBody);
  const cGlass = new THREE.Mesh(new THREE.PlaneGeometry(17.5, 3.6), new THREE.MeshBasicMaterial({ color: 0xffebc2 }));
  cGlass.position.set(0, 2.3, 6.08); cafeG.add(cGlass);
  const cafeTex = canvasTex(320, 64, (x, w, h) => {
    x.fillStyle = '#0f172a'; x.fillRect(0, 0, w, h);
    x.fillStyle = '#f8fafc'; x.font = '900 30px "Helvetica Neue", Arial, sans-serif'; x.textAlign = 'center';
    x.fillText('STARBASE CAFE', w / 2, 43);
  }, false);
  const cSign = new THREE.Mesh(new THREE.PlaneGeometry(9.5, 1.9), new THREE.MeshBasicMaterial({ map: cafeTex }));
  cSign.position.set(0, 5.8, 6.1); cafeG.add(cSign);
  for (const tx of [-5.5, 0, 5.5]) {
    const tbl = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.1, .08, 10), mats.whiteTankMat);
    tbl.position.set(tx, .82, 9.2); cafeG.add(tbl);
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(.08, .08, .8, 6), mats.darkSteel);
    leg.position.set(tx, .4, 9.2); cafeG.add(leg);
  }
  megaG.add(cafeG);
  root.add(megaG);

  // =========================================================================
  // 7B. REAL WALK-IN SPACEX LAUNCH CONTROL CENTER (At Starfactory Production Complex, facing Highway 4!)
  //     Players walk or drive west along Highway 4 to Launch Control and step up to the Flight Director Console to command Starship!
  // =========================================================================
  const lcG = new THREE.Group();
  lcG.position.set(...P(LAUNCH_CTRL.x, LAUNCH_CTRL.y, 0));
  lcG.rotation.y = LAUNCH_CTRL.ry;
  // Exterior concrete entry plaza connecting cleanly south to Highway 4!
  const lcApron = new THREE.Mesh(new THREE.BoxGeometry(15.6, .08, 16.5), mats.concreteMat);
  lcApron.position.set(0, .04, 2.5); lcG.add(lcApron);
  // Dark slate mission-control interior floor
  const lcFloor = new THREE.Mesh(new THREE.BoxGeometry(13.8, .10, 9.4), mats.darkSteel);
  lcFloor.position.set(0, .08, 0); lcG.add(lcFloor);
  // Overhanging matte-black architectural roof canopy + interior warm ceiling strips
  const lcRoof = new THREE.Mesh(new THREE.BoxGeometry(15.4, .42, 11.4), mats.blackMat);
  lcRoof.position.set(0, 4.75, .4); lcG.add(lcRoof);
  const lcTrim = new THREE.Mesh(new THREE.BoxGeometry(15.6, .16, 11.6), mats.towerSteel);
  lcTrim.position.set(0, 4.98, .4); lcG.add(lcTrim);
  const ceilGlowMat = new THREE.MeshBasicMaterial({ color: 0xe6f2ff });
  for (const cz of [-2.4, .8]) {
    const strip = new THREE.Mesh(new THREE.BoxGeometry(10.8, .06, .35), ceilGlowMat);
    strip.position.set(0, 4.50, cz); lcG.add(strip);
  }
  // Solid back wall (north, lz=-4.6) & left/right walls (lx=±6.9) + front glass facade with WIDE 5.6 m open double-door entry (+z facing Hwy 4)!
  const lcBack = new THREE.Mesh(new THREE.BoxGeometry(14.0, 4.6, .32), mats.blackMat);
  lcBack.position.set(0, 2.3, -4.6); lcG.add(lcBack);
  for (const sgn of [-1, 1]) {
    const sWall = new THREE.Mesh(new THREE.BoxGeometry(.32, 4.6, 9.5), mats.blackMat);
    sWall.position.set(sgn * 6.9, 2.3, 0); lcG.add(sWall);
    // Front glass flanking panels leaving wide 5.6 m walkable central doorway (-2.8..+2.8)
    const fGlass = new THREE.Mesh(new THREE.BoxGeometry(4.1, 4.2, .14), mats.darkGlass);
    fGlass.position.set(sgn * 4.85, 2.2, 4.6); lcG.add(fGlass);
    const fCol = new THREE.Mesh(new THREE.BoxGeometry(.22, 4.6, .24), mats.towerSteel);
    fCol.position.set(sgn * 2.8, 2.3, 4.6); lcG.add(fCol);
  }
  // Glowing exterior roofline marquee facing Highway 4 (+z): SPACEX · LAUNCH CONTROL
  const lcSignTex = canvasTex(640, 112, (x, w, h) => {
    x.fillStyle = '#070b12'; x.fillRect(0, 0, w, h);
    x.strokeStyle = '#38bdf8'; x.lineWidth = 4; x.strokeRect(4, 4, w - 8, h - 8);
    x.fillStyle = '#f8fafc'; x.font = '900 42px "Helvetica Neue", Arial, sans-serif'; x.textAlign = 'center';
    x.fillText('SPACEX  ·  LAUNCH CONTROL', w / 2, 54);
    x.fillStyle = '#38bdf8'; x.font = '700 20px monospace';
    x.fillText('STARSHIP FLIGHT DIRECTOR TERMINAL · WALK IN', w / 2, 92);
  }, false);
  const lcSign = new THREE.Mesh(new THREE.PlaneGeometry(11.6, 2.0), new THREE.MeshBasicMaterial({ map: lcSignTex }));
  lcSign.position.set(0, 5.95, 5.95); lcG.add(lcSign);
  // Roof Starlink Dishy terminal
  const lcDishPost = new THREE.Mesh(new THREE.CylinderGeometry(.04, .04, .7, 6), mats.whiteTankMat);
  lcDishPost.position.set(5.4, 5.35, -2.2); lcG.add(lcDishPost);
  const lcDishy = new THREE.Mesh(new THREE.BoxGeometry(.65, .05, .45), mats.whiteTankMat);
  lcDishy.position.set(5.4, 5.72, -2.2); lcDishy.rotation.x = -.38; lcG.add(lcDishy);
  // Giant Live Dynamic Wall Telemetry Screen inside Launch Control (north interior wall, facing +z toward Flight Director!)
  const monCv = document.createElement('canvas');
  monCv.width = 640; monCv.height = 192;
  const monCtx = monCv.getContext('2d');
  const monTex = new THREE.CanvasTexture(monCv);
  monTex.colorSpace = THREE.SRGBColorSpace;
  const drawMonitor = (statusLine, subLine, accent = '#4ade80') => {
    monCtx.fillStyle = '#040b14'; monCtx.fillRect(0, 0, 640, 192);
    monCtx.strokeStyle = '#38bdf8'; monCtx.lineWidth = 4; monCtx.strokeRect(4, 4, 632, 184);
    monCtx.fillStyle = '#38bdf8'; monCtx.font = '900 22px monospace';
    monCtx.fillText('STARBASE LAUNCH CONTROL · PAD A TELEMETRY', 20, 36);
    monCtx.fillStyle = accent; monCtx.font = '900 28px monospace';
    monCtx.fillText(statusLine, 20, 90);
    monCtx.fillStyle = '#facc15'; monCtx.font = '800 20px monospace';
    monCtx.fillText(subLine, 20, 132);
    monCtx.fillStyle = '#94a3b8'; monCtx.font = '700 15px monospace';
    monCtx.fillText('STEP TO FLIGHT DIRECTOR CONSOLE · PRESS [L] TO INITIATE LAUNCH', 20, 170);
    monTex.needsUpdate = true;
  };
  drawMonitor('LOX 99.4% · CH4 99.2% · 33 RAPTORS GO', 'MECHAZILLA CHOPSTICKS ARMED · PAD A CLEAR');
  const lcMon = new THREE.Mesh(new THREE.PlaneGeometry(10.6, 3.0), new THREE.MeshBasicMaterial({ map: monTex }));
  lcMon.position.set(0, 2.55, -4.38); lcG.add(lcMon);
  // Flight Controller Desk Rows (left & right wings leaving wide 3.6 m center aisle to Flight Director console!)
  const scrMat = new THREE.MeshBasicMaterial({ color: 0x0ea5e9 });
  for (const sgn of [-1, 1]) {
    for (const dz of [-1.8, 1.2]) {
      const desk = new THREE.Mesh(new THREE.BoxGeometry(3.4, .82, .85), mats.darkSteel);
      desk.position.set(sgn * 4.2, .50, dz); lcG.add(desk);
      for (const ox of [-.9, .9]) {
        const scr = new THREE.Mesh(new THREE.BoxGeometry(.78, .48, .06), scrMat);
        scr.position.set(sgn * 4.2 + ox, 1.18, dz - .22); scr.rotation.x = -.15; lcG.add(scr);
      }
    }
  }
  // Central Flight Director Launch Console (lz = -1.6, walkable right up from +z!)
  const fdDesk = new THREE.Mesh(new THREE.BoxGeometry(2.2, 1.02, .88), mats.darkSteel);
  fdDesk.position.set(0, .60, -1.6); lcG.add(fdDesk);
  const fdScrL = new THREE.Mesh(new THREE.BoxGeometry(.72, .44, .06), scrMat);
  fdScrL.position.set(-.58, 1.32, -1.85); fdScrL.rotation.x = -.22; lcG.add(fdScrL);
  const fdScrR = new THREE.Mesh(new THREE.BoxGeometry(.72, .44, .06), scrMat);
  fdScrR.position.set(.58, 1.32, -1.85); fdScrR.rotation.x = -.22; lcG.add(fdScrR);
  const launchKey = new THREE.Mesh(new THREE.CylinderGeometry(.16, .18, .11, 14), new THREE.MeshBasicMaterial({ color: 0xff3b30 }));
  launchKey.position.set(0, 1.17, -1.42); lcG.add(launchKey);
  const lcLight = new THREE.PointLight(0xdbeafe, 60, 22, 1.6);
  lcLight.position.set(0, 3.9, -.5); lcG.add(lcLight);
  root.add(lcG);

  // Cybertruck Off-Road Sand Dust Plume Sprites (kicks up golden Boca Chica sand when driving on dunes/beach!)
  const ctDust = [];
  for (let i = 0; i < 8; i++) {
    const dp = new THREE.Sprite(new THREE.SpriteMaterial({ map: cloudTex, color: 0xdcc79e, transparent: true, opacity: 0, depthWrite: false, fog: false }));
    dp.visible = false;
    dp.userData = { age: 9, x: 0, y: 0, z: 0 };
    root.add(dp); ctDust.push(dp);
  }

  // Living Highway 4 SpaceX Crew Traffic (cruising Highway 4 & pausing at Launch Roadblock Gate during launch!)
  const hwyCars = [];
  const c1 = buildCrewPickup(THREE, mats.whiteTankMat, mats.darkGlass, mats.tireMat);
  root.add(c1);
  hwyCars.push({ m: c1, u: .18, dir: 1, sp: .028, lane: -2.0 });
  const c2 = buildCybertruck(THREE, mats.cyberSteelMat || mats.steelMat, mats.darkGlass, mats.tireMat);
  root.add(c2);
  hwyCars.push({ m: c2, u: .76, dir: -1, sp: .034, lane: 2.0 });
  const c3 = buildParkedSedan(THREE, std(0xb91c1c, .30, .50), mats.darkGlass, mats.tireMat);
  root.add(c3);
  hwyCars.push({ m: c3, u: .52, dir: 1, sp: .036, lane: -2.0 });

  // =========================================================================
  // 8. UNIFIED SOLID COLLISION SHAPES FOR ENTIRE STARBASE CAMPUS (OBBs + Circles)
  //    Used by BOTH Cybertruck rigid-body physics AND walking avatar (pk.blds/pk.cells)!
  // =========================================================================
  const colliders = [];
  const addOBB = (cx, cy, ry, lx0, lx1, lz0, lz1, h = 6) => colliders.push({ kind: 'obb', cx, cy, ry, lx0, lx1, lz0, lz1, h });
  const addCirc = (x, y, r, h = 10) => colliders.push({ kind: 'circ', x, y, r, h });
  // Pad A & Pad B Towers, OLMs, Cranes, Floodlight Poles
  addOBB(TOWER_A.x, TOWER_A.y, 0, -8.4, 8.4, -8.4, 8.4, TOWER_H);
  addCirc(OLM_A.x, OLM_A.y, 13.0, OLM_H);
  addOBB(TOWER_B.x, TOWER_B.y, 0, -8.4, 8.4, -8.4, 8.4, TOWER_H);
  addOBB(OLM_B.x, OLM_B.y, 0, -14.5, 14.5, -13.0, 13.0, 18);
  addCirc(-20, 74, 6.5, 30);
  addCirc(OLM_B.x + 22, OLM_B.y + 24, 6.5, 30);
  for (const [fx, fy] of [[-26, -12], [28, -14], [32, 24], [-22, 28]]) addCirc(OLM_A.x + fx, OLM_A.y + fy, .8, 22);
  // Orbital Tank Farm (containment berm, 7 vertical silos, 10 horizontal bullets, pump house, deluge accumulators, flare stack)
  addOBB(-40, 46, 0, -25.5, 33.5, 19.2, 20.8, 2.4);
  for (const [tx, ty, tr, th] of vTanks) addCirc(-40 + tx, 46 + ty, tr + .35, th);
  addOBB(-40, 46, 0, -22.5, 28.5, 16.5, 41.2, 5.2);
  addOBB(-40, 46, 0, 8.2, 23.8, 8.8, 19.2, 6.5);
  addOBB(-40, 46, 0, 27.0, 41.2, 16.0, 24.6, 6.5);
  addCirc(-40 - 26, 46 + 14, 1.4, 28);
  for (const sx of [26, 34]) addCirc(-40 + sx, 46 - 11, 3.3, 8.5);
  // Starhopper + Highway 4 Blast Wall + Parked Fleet (Semi, Pickups, SPMT, Employee Parking Strip)
  addCirc(-6, -34, 5.2, 20);
  addOBB(-2, -46, .24, -37.2, 37.2, -.65, .65, 3.6);
  addOBB(-53, -41, .22, -8.5, 8.5, -1.6, 1.6, 4.2);
  addOBB(-28, -42, -.35, -3.0, 3.0, -1.2, 1.2, 2.2);
  addOBB(-21, -40, .15, -3.0, 3.0, -1.2, 1.2, 2.2);
  addOBB(-104, -22, .25, -7.2, 7.2, -3.6, 3.6, 8.0);
  for (let i = 0; i < 10; i++) addOBB(-36 + i * 7.8, -77.5 + i * 1.9, .24 + Math.PI / 2, -2.5, 2.5, -1.1, 1.1, 2.0);
  // STARBASE Monument Wall & Concrete Curb + Guard Booth + 3 Parked Cybertrucks in CYBERTRUCK ONLY stalls!
  addOBB(-136, -74, .26, -18.3, 18.3, -.9, 1.5, 5.2);
  addOBB(-136, -74, .26, 20.6, 24.4, -.1, 3.1, 3.2);
  for (const [cx, cz] of [[-6.6, 4.7], [2.2, 4.7], [11.0, 4.8]]) addOBB(-136, -74, .26, cx - 1.18, cx + 1.18, cz - 2.95, cz + 2.95, 2.0);
  // Raptor 3 Display & Staging Yard
  addOBB(-154, -84, .26, -3.6, 3.6, -2.6, 2.6, 4.0);
  for (let i = 0; i < 3; i++) {
    const nx = -14 + i * 14;
    addCirc(-236 + nx, -12, 5.1, 18);
    addCirc(-236 + nx, -12 - 13.5, 4.7, 6.5);
  }
  // Gate A3 Rocket Garden Perimeter Fence + Shipping Containers + 4 Rockets + Mobile Crane
  addOBB(-182, -44, 0, -35.2, 31.2, 14.9, 16.1, 3.2);
  addOBB(-182, -44, 0, -2.2, 10.2, 10.1, 12.9, 2.8);
  addOBB(-182, -44, 0, -16.2, -3.8, 10.1, 12.9, 2.8);
  for (const sp of rgSpecs) addCirc(-182 + sp.x, -44 - sp.z, 5.8, 50);
  // Starfactory + MegaBay 1 + MegaBay 2 + Original High Bay + Starbase Cafe (in megaG frame at -282, -48, ry = 0.26)
  addOBB(-282, -48, .26, -43.2, 75.2, -7.2, 51.2, 30);
  addOBB(-282, -48, .26, -21.2, 21.2, -49.2, -6.8, 81);
  addOBB(-282, -48, .26, -77.2, -34.8, -37.2, 5.2, 81);
  addOBB(-282, -48, .26, -126, -86, -18, 22, 80);
  addOBB(-282, -48, .26, 81.8, 102.2, 37.8, 50.2, 5.5);
  // Walk-In SpaceX Launch Control Center walls (back, left, right, front glass wings — keeping 5.6 m front doorway & central aisle wide open!)
  addOBB(LAUNCH_CTRL.x, LAUNCH_CTRL.y, LAUNCH_CTRL.ry, -7.1, 7.1, -4.85, -4.35, 4.8);
  addOBB(LAUNCH_CTRL.x, LAUNCH_CTRL.y, LAUNCH_CTRL.ry, -7.15, -6.65, -4.8, 4.8, 4.8);
  addOBB(LAUNCH_CTRL.x, LAUNCH_CTRL.y, LAUNCH_CTRL.ry, 6.65, 7.15, -4.8, 4.8, 4.8);
  addOBB(LAUNCH_CTRL.x, LAUNCH_CTRL.y, LAUNCH_CTRL.ry, -7.1, -2.75, 4.4, 4.8, 4.8);
  addOBB(LAUNCH_CTRL.x, LAUNCH_CTRL.y, LAUNCH_CTRL.ry, 2.75, 7.1, 4.4, 4.8, 4.8);
  addOBB(LAUNCH_CTRL.x, LAUNCH_CTRL.y, LAUNCH_CTRL.ry, -1.15, 1.15, -2.08, -1.12, 1.4);
  for (const sgn of [-1, 1]) for (const dz of [-1.8, 1.2]) addOBB(LAUNCH_CTRL.x, LAUNCH_CTRL.y, LAUNCH_CTRL.ry, sgn * 4.2 - 1.75, sgn * 4.2 + 1.75, dz - .48, dz + .48, 1.4);

  return {
    beacons,
    carriage: tA.carriage,
    armL: tA.armL,
    armR: tA.armR,
    qdArm: tA.qdArm,
    towerLift,
    catchSparks,
    booster,
    ship,
    bPlume,
    sPlume,
    jellyfish,
    trenchJet,
    delugeJets,
    delugeWaterTex,
    delugeCurtain,
    deluge,
    delugePuffs,
    padLight,
    padGlow,
    shockRing,
    nightBeams,
    padNightLight,
    signLight,
    padBFire,
    padBLight,
    padBVents,
    ventPuffs,
    shipVents,
    flareFlame,
    flareLight,
    hwyCars,
    ctDust,
    optimusBots,
    drawMonitor,
    colliders,
  };
}
