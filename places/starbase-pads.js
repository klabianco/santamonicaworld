// Starbase Orbital Launch Pads & 2026 Cryogenic Tank Farm Module:
// - Twin 146 m Mechazilla Towers (Pad A + Pad B) with open-truss chopsticks, QD arm, tower elevator & catch sparks
// - 22 m Orbital Launch Mount A (OLM A) + 20 hold-down clamps + water-cooled steel deluge plate + 350,000-gal deluge FX
// - Pad B flame-trench OLM + Booster B15 static-fire & cryo test complex
// - 2026 Orbital Cryogenic Tank Farm (7 vertical cryo silos, 10 horizontal bullet tanks, deluge accumulators, pump house, flare stack)
// - LR 11000 Open-Lattice Crawler Crane

import {
  buildSuperHeavy,
  buildStarshipUpper,
  buildLatticeCrane,
  buildExhaustPlume,
} from './starbase-vehicles.js?v=3';

export const TOWER_A = { x: 4, y: 42 };
export const OLM_A = { x: 24, y: 34 };
export const TOWER_B = { x: 112, y: 84 };
export const OLM_B = { x: 132, y: 76 };
export const OLM_H = 22.0;
export const BOOSTER_H = 71.0;
export const SHIP_H = 50.0;
export const TOWER_H = 146.0;
export const PAD_DIR_A = Math.atan2(8, 20);
export const ARM_OPEN = 0.34;        // Wide open outward (+19.6 m gap between rails)
export const ARM_CLOSED = 0.0;       // Perfectly parallel (9.48 m inner gap = 24 cm clearance around 9.0 m hull)
export const CATCH_PIN_OFFSET = 60.25; // Exact physical rest: railTop (carriageY + 2.375) === pinBottom (boosterY + 62.625)

function buildMechazillaTower(THREE, mats, extMats, padDir, padDist, carriageY, armSpread, beacons, withQd = false) {
  const towerG = new THREE.Group();
  const half = 6.0, bays = 9, bayH = 16.0;
  // Reinforced concrete pedestal + lower blast shield skirt
  const ped = new THREE.Mesh(new THREE.BoxGeometry(16.4, 5.2, 16.4), mats.concreteMat);
  ped.position.y = 2.6; towerG.add(ped);
  // Armored dark-steel lower blast-deflector apron collar wrapping the concrete pedestal
  const pedSkirt = new THREE.Mesh(new THREE.BoxGeometry(16.9, 1.35, 16.9), mats.darkSteel);
  pedSkirt.position.y = 4.65; towerG.add(pedSkirt);

  // Concrete-and-Steel Ground Winch / Drawworks Pulley House anchored to the north pedestal face (clear of Pad A pipe bridge & Pad B tanks)
  const winchG = new THREE.Group();
  winchG.position.set(1.8, 0, -10.3);
  const winchConcrete = new THREE.Mesh(new THREE.BoxGeometry(6.2, 4.4, 4.8), mats.concreteMat);
  winchConcrete.position.y = 2.2; winchG.add(winchConcrete);
  const winchHood = new THREE.Mesh(new THREE.BoxGeometry(6.5, 1.35, 5.1), mats.darkSteel);
  winchHood.position.y = 5.05; winchG.add(winchHood);
  const winchLouvers = new THREE.Mesh(new THREE.BoxGeometry(4.4, 1.4, .14), extMats.louverMat);
  winchLouvers.position.set(0, 3.0, -2.42); winchG.add(winchLouvers);
  const winchDoor = new THREE.Mesh(new THREE.BoxGeometry(1.7, 2.6, .14), extMats.corrugatedDoorMat);
  winchDoor.position.set(-1.9, 1.3, -2.42); winchG.add(winchDoor);
  // Heavy drawworks cable drums & twin base deflection sheaves emerging into the tower shaft
  const drumGeo = new THREE.CylinderGeometry(.92, .92, 1.5, 14);
  const sheaveRimGeo = new THREE.CylinderGeometry(1.15, 1.15, .32, 16);
  for (const dx of [-1.2, 1.2]) {
    const drum = new THREE.Mesh(drumGeo, mats.towerSteel);
    drum.rotation.z = Math.PI / 2; drum.position.set(dx, 5.75, .7); winchG.add(drum);
    const sheave = new THREE.Mesh(sheaveRimGeo, mats.darkSteel);
    sheave.rotation.z = Math.PI / 2; sheave.position.set(dx, 6.2, 2.35); winchG.add(sheave);
    for (const sSide of [-.34, .34]) {
      const cheek = new THREE.Mesh(new THREE.BoxGeometry(.16, 1.8, 1.6), mats.towerSteel);
      cheek.position.set(dx + sSide, 5.9, 2.25); winchG.add(cheek);
    }
  }
  towerG.add(winchG);

  // Twin vertical stainless steel haul cables + secondary return cables rising from the drawworks to the crown pulley sheaves
  const haulCableGeo = new THREE.CylinderGeometry(.12, .12, TOWER_H - 3.6, 8);
  const leadCableGeo = new THREE.CylinderGeometry(.11, .11, 3.3, 8);
  for (const cx of [.6, 3.0]) {
    const haulMain = new THREE.Mesh(haulCableGeo, extMats.cableSteel);
    haulMain.position.set(cx, 5.8 + (TOWER_H - 3.6) / 2, -5.1); towerG.add(haulMain);
    const haulRet = new THREE.Mesh(haulCableGeo, extMats.cableSteel);
    haulRet.position.set(cx, 5.8 + (TOWER_H - 3.6) / 2, -4.35); towerG.add(haulRet);
    // Angled lead cable from drawworks base deflection sheave into vertical shaft
    const lead = new THREE.Mesh(leadCableGeo, extMats.cableSteel);
    lead.position.set(cx, 6.0, -6.55);
    lead.rotation.x = Math.PI / 2 - .12;
    towerG.add(lead);
  }

  // 4 massive cylindrical steel-grey corner columns rising 146 m (matches sb_real_pad1.jpg!)
  const colGeo = new THREE.CylinderGeometry(.68, .74, TOWER_H, 10);
  const obsRedBandGeo = new THREE.CylinderGeometry(.73, .73, 3.4, 10);
  const obsWhiteBandGeo = new THREE.CylinderGeometry(.73, .73, 3.4, 10);
  for (const cx of [-half, half]) for (const cz of [-half, half]) {
    const c = new THREE.Mesh(colGeo, mats.towerSteel);
    c.position.set(cx, TOWER_H / 2, cz); towerG.add(c);
    // Red-and-white FAA aviation obstruction striping on the top structural bay (y = 131..145 m)
    for (let s = 0; s < 4; s++) {
      const band = new THREE.Mesh(s % 2 === 0 ? obsRedBandGeo : obsWhiteBandGeo, s % 2 === 0 ? mats.redMat : mats.whiteTankMat);
      band.position.set(cx, 132.5 + s * 3.45, cz); towerG.add(band);
    }
  }
  // Internal central elevator/staircore lattice column + vertical white cryo feed riser pipes!
  const core = new THREE.Mesh(new THREE.BoxGeometry(3.4, TOWER_H - 8, 3.4), mats.darkSteel);
  core.position.set(-1.5, TOWER_H / 2, -1.5); towerG.add(core);
  for (const [px, pz] of [[2.2, 2.2], [2.2, .8], [.8, 2.2]]) {
    const pipe = new THREE.Mesh(new THREE.CylinderGeometry(.24, .24, TOWER_H - 12, 8), mats.whiteTankMat);
    pipe.position.set(px, (TOWER_H - 8) / 2, pz); towerG.add(pipe);
  }
  // 9 structural lattice truss bays (double horizontal cross-beams + diagonal X-bracing + corner gussets on all 4 faces)
  const hBeamX = new THREE.BoxGeometry(half * 2, .56, .52);
  const hBeamZ = new THREE.BoxGeometry(.52, .56, half * 2);
  const midBeamX = new THREE.BoxGeometry(half * 2, .30, .30);
  const midBeamZ = new THREE.BoxGeometry(.30, .30, half * 2);
  const diagLen = Math.hypot(half * 2, bayH), diagAng = Math.atan2(bayH, half * 2);
  const diagGeoX = new THREE.BoxGeometry(diagLen, .36, .34);
  const diagGeoZ = new THREE.BoxGeometry(.34, .36, diagLen);
  const gussetX = new THREE.BoxGeometry(1.75, 1.45, .36);
  const gussetZ = new THREE.BoxGeometry(.36, 1.45, 1.75);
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
      // Welded steel cross-brace corner gusset plates at every bay junction
      for (const cs of [-1, 1]) {
        const gx = new THREE.Mesh(gussetX, mats.darkSteel);
        gx.position.set(cs * (half - .95), yTop - .65, sgn * half); towerG.add(gx);
        const gz = new THREE.Mesh(gussetZ, mats.darkSteel);
        gz.position.set(sgn * half, yTop - .65, cs * (half - .95)); towerG.add(gz);
      }
    }
  }

  // Open-grate steel maintenance decks/platforms at key bays (bays 3, 6, 9 -> y = 50, 98, 130 m) with yellow safety handrails
  // Leaves an open south-west cutout around the elevator cab at (-1.5, y, +4.8) so the lift glides cleanly!
  const deckNorthGeo = new THREE.BoxGeometry(13.4, .22, 5.2);
  const deckEastGeo = new THREE.BoxGeometry(5.6, .22, 7.8);
  const deckWestGeo = new THREE.BoxGeometry(2.6, .22, 7.8);
  const railLongGeo = new THREE.BoxGeometry(13.5, .09, .09);
  const railSideGeo = new THREE.BoxGeometry(.09, .09, 13.5);
  const railPostGeo = new THREE.BoxGeometry(.08, 1.15, .08);
  for (const deckY of [50, 98, 130]) {
    const dkN = new THREE.Mesh(deckNorthGeo, extMats.grateMat); dkN.position.set(0, deckY + .24, -4.1); towerG.add(dkN);
    const dkE = new THREE.Mesh(deckEastGeo, extMats.grateMat); dkE.position.set(3.9, deckY + .24, 2.4); towerG.add(dkE);
    const dkW = new THREE.Mesh(deckWestGeo, extMats.grateMat); dkW.position.set(-5.4, deckY + .24, 2.4); towerG.add(dkW);
    for (const ry of [.68, 1.24]) {
      for (const sgn of [-1, 1]) {
        const rx = new THREE.Mesh(railLongGeo, mats.yellowMat); rx.position.set(0, deckY + ry, sgn * 6.72); towerG.add(rx);
        const rz = new THREE.Mesh(railSideGeo, mats.yellowMat); rz.position.set(sgn * 6.72, deckY + ry, 0); towerG.add(rz);
      }
    }
    for (const sp of [-6.6, -3.3, 0, 3.3, 6.6]) {
      for (const sgn of [-1, 1]) {
        const px = new THREE.Mesh(railPostGeo, mats.yellowMat); px.position.set(sp, deckY + .76, sgn * 6.72); towerG.add(px);
        const pz = new THREE.Mesh(railPostGeo, mats.yellowMat); pz.position.set(sgn * 6.72, deckY + .76, sp); towerG.add(pz);
      }
    }
  }

  // Crown winch deck, rooftop pulley gantry sheaves, yellow crown handrails, crowned lightning mast & FAA beacons!
  const crown = new THREE.Mesh(new THREE.BoxGeometry(13.6, 1.8, 13.6), mats.darkSteel);
  crown.position.y = TOWER_H; towerG.add(crown);
  for (const ry of [1.45, 2.0]) {
    for (const sgn of [-1, 1]) {
      const rx = new THREE.Mesh(railLongGeo, mats.yellowMat); rx.position.set(0, TOWER_H + ry, sgn * 6.72); towerG.add(rx);
      const rz = new THREE.Mesh(railSideGeo, mats.yellowMat); rz.position.set(sgn * 6.72, TOWER_H + ry, 0); towerG.add(rz);
    }
  }
  // Crown pulley gantry frame + twin spoked steel haul sheaves aligning with vertical haul cables
  const crownSheaveGeo = new THREE.CylinderGeometry(1.65, 1.65, .36, 18);
  const crownHubGeo = new THREE.CylinderGeometry(.55, .55, .52, 12);
  for (const cx of [.6, 3.0]) {
    for (const sz of [-4.72, 4.4]) {
      const sh = new THREE.Mesh(crownSheaveGeo, mats.towerSteel);
      sh.rotation.z = Math.PI / 2; sh.position.set(cx, TOWER_H + 2.55, sz); towerG.add(sh);
      const hb = new THREE.Mesh(crownHubGeo, mats.darkSteel);
      hb.rotation.z = Math.PI / 2; hb.position.set(cx, TOWER_H + 2.55, sz); towerG.add(hb);
      for (const st of [-.42, .42]) {
        const post = new THREE.Mesh(new THREE.BoxGeometry(.24, 3.2, .38), mats.darkSteel);
        post.position.set(cx + st, TOWER_H + 2.1, sz); towerG.add(post);
      }
    }
    // Horizontal crown bridge haul cable connecting north and south crown sheaves
    const bridgeCable = new THREE.Mesh(new THREE.CylinderGeometry(.11, .11, 9.2, 8), extMats.cableSteel);
    bridgeCable.rotation.x = Math.PI / 2;
    bridgeCable.position.set(cx, TOWER_H + 4.18, -.16); towerG.add(bridgeCable);
  }
  const gantryCap = new THREE.Mesh(new THREE.BoxGeometry(5.2, .42, 10.6), mats.darkSteel);
  gantryCap.position.set(1.8, TOWER_H + 3.85, -.16); towerG.add(gantryCap);

  // Realistic Crowned Lightning Arrestor Mast with red-and-white FAA aviation striping, guy-struts & corona dissipation ring
  const mastBase = new THREE.Mesh(new THREE.CylinderGeometry(.58, .85, 1.5, 10), mats.darkSteel);
  mastBase.position.y = TOWER_H + 1.55; towerG.add(mastBase);
  for (let seg = 0; seg < 6; seg++) {
    const rBot = .34 - seg * .036, rTop = .34 - (seg + 1) * .036;
    const segMesh = new THREE.Mesh(
      new THREE.CylinderGeometry(rTop, rBot, 2.0, 10),
      seg % 2 === 0 ? mats.whiteTankMat : mats.redMat
    );
    segMesh.position.y = TOWER_H + 1.0 + seg * 2.0; towerG.add(segMesh);
  }
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
    const strut = new THREE.Mesh(new THREE.CylinderGeometry(.08, .1, 4.1, 6), mats.towerSteel);
    strut.position.set(Math.cos(a) * 1.15, TOWER_H + 2.6, Math.sin(a) * 1.15);
    strut.rotation.z = Math.cos(a) * .56; strut.rotation.x = -Math.sin(a) * .56;
    towerG.add(strut);
    // Angled lightning arrestor corona tines at mast crown
    const tine = new THREE.Mesh(new THREE.CylinderGeometry(.03, .05, 1.55, 6), extMats.cableSteel);
    tine.position.set(Math.cos(a) * .48, TOWER_H + 11.4, Math.sin(a) * .48);
    tine.rotation.z = -Math.cos(a) * .52; tine.rotation.x = Math.sin(a) * .52;
    towerG.add(tine);
  }
  const coronaRing = new THREE.Mesh(new THREE.TorusGeometry(.72, .045, 6, 16), extMats.cableSteel);
  coronaRing.rotation.x = Math.PI / 2; coronaRing.position.y = TOWER_H + 11.15; towerG.add(coronaRing);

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
  // Carriage guide-roller bogie housings clamping the tower corner columns
  for (const cx of [-6.6, 6.6]) for (const cz of [-6.6, 6.6]) {
    const bogie = new THREE.Mesh(new THREE.BoxGeometry(1.4, 9.2, 1.4), mats.towerSteel);
    bogie.position.set(cx, 0, cz); carriage.add(bogie);
  }
  // Lower carriage knee-brace anchor outrigger brackets beneath each chopstick pivot (5.85 m half-spacing preserved!)
  for (const sgn of [-1, 1]) {
    const outrigger = new THREE.Mesh(new THREE.BoxGeometry(2.6, 2.2, 1.5), extMats.chopstickSteel);
    outrigger.position.set(5.8, -6.1, sgn * 5.85); carriage.add(outrigger);
    const outDiag = new THREE.Mesh(new THREE.BoxGeometry(3.2, .55, 1.25), mats.darkSteel);
    outDiag.position.set(4.5, -5.6, sgn * 5.85); outDiag.rotation.z = -.58; carriage.add(outDiag);
  }
  const makeChopstick = sgn => {
    const piv = new THREE.Group();
    // 5.85 m half-spacing -> inner white catch rail face at ±4.74 m (24 cm clearance around 4.50 m Super Heavy hull; catch pins at ±4.98 m rest squarely on ±5.03 m rail center!)
    piv.position.set(6.4, 0, sgn * 5.85);
    const armLen = padDist + 6.8;
    // Upper & lower main truss box chords + vertical webbing + diagonal X-bracing in weathered charcoal-steel (matches real Tower 1 & 2 Flight 5–8 footage!)
    for (const cy of [-1.6, 1.6]) {
      const ch = new THREE.Mesh(new THREE.BoxGeometry(armLen, .68, 1.35), extMats.chopstickSteel);
      ch.position.set(armLen / 2, cy, 0); piv.add(ch);
    }
    const armStep = 3.8;
    const armDiagLen = Math.hypot(armStep, 3.15);
    const armDiagAng = Math.atan2(3.15, armStep);
    const armDiagGeo = new THREE.BoxGeometry(armDiagLen, .22, .22);
    const armWebGeo = new THREE.BoxGeometry(.36, 3.2, 1.1);
    for (let x = 2.5; x < armLen; x += armStep) {
      const web = new THREE.Mesh(armWebGeo, extMats.chopstickSteel);
      web.position.set(x, 0, 0); piv.add(web);
      if (x + armStep < armLen) {
        const xm = x + armStep / 2;
        for (const zf of [-.42, .42]) {
          const ad1 = new THREE.Mesh(armDiagGeo, extMats.chopstickSteel);
          ad1.position.set(xm, 0, zf); ad1.rotation.z = armDiagAng; piv.add(ad1);
          const ad2 = new THREE.Mesh(armDiagGeo, extMats.chopstickSteel);
          ad2.position.set(xm, 0, zf); ad2.rotation.z = -armDiagAng; piv.add(ad2);
        }
      }
    }
    // Prominent real-world angled lower diagonal truss knee-brace strut descending from underside of chopstick arm to lower carriage hinge!
    const kneeHingePin = new THREE.Mesh(new THREE.CylinderGeometry(.56, .58, 6.8, 10), mats.darkSteel);
    kneeHingePin.position.set(0, -3.75, 0); piv.add(kneeHingePin);
    const kneeDx = 14.6, kneeDy = 5.05;
    const kneeLen = Math.hypot(kneeDx, kneeDy);
    const kneeAng = Math.atan2(kneeDy, kneeDx);
    const kneeChordGeo = new THREE.BoxGeometry(kneeLen, .56, .34);
    for (const kz of [-.46, .46]) {
      const kChord = new THREE.Mesh(kneeChordGeo, extMats.chopstickSteel);
      kChord.position.set(.2 + kneeDx / 2, -6.8 + kneeDy / 2, kz);
      kChord.rotation.z = kneeAng; piv.add(kChord);
    }
    const kneeLaceGeo = new THREE.BoxGeometry(.28, .28, 1.18);
    for (let t = .14; t <= .88; t += .18) {
      const lace = new THREE.Mesh(kneeLaceGeo, mats.darkSteel);
      lace.position.set(.2 + kneeDx * t, -6.8 + kneeDy * t, 0);
      lace.rotation.z = kneeAng; piv.add(lace);
    }
    // Intermediate vertical truss tie & secondary diagonal bracing inside the lower knee-brace triangle
    const kneeMidPost = new THREE.Mesh(new THREE.BoxGeometry(.34, 2.75, 1.05), extMats.chopstickSteel);
    kneeMidPost.position.set(7.4, -3.02, 0); piv.add(kneeMidPost);
    const kneeSubLen = Math.hypot(3.8, 2.65);
    const kneeSubAng = Math.atan2(2.65, 3.8);
    for (const kz of [-.42, .42]) {
      const kSub = new THREE.Mesh(new THREE.BoxGeometry(kneeSubLen, .22, .20), extMats.chopstickSteel);
      kSub.position.set(5.5, -3.1, kz); kSub.rotation.z = -kneeSubAng; piv.add(kSub);
    }
    const kneeGusset = new THREE.Mesh(new THREE.BoxGeometry(2.1, .95, 1.32), mats.darkSteel);
    kneeGusset.position.set(14.5, -2.02, 0); piv.add(kneeGusset);
    // White-painted catch cushion rail (LOCKED: top surface strictly at y = +2.375, inner face strictly at ±4.74!)
    const rail = new THREE.Mesh(new THREE.BoxGeometry(armLen - 4, 1.05, .58), mats.whiteTankMat);
    rail.position.set(armLen / 2 + 1, 1.85, -sgn * .82); piv.add(rail);
    // Dark elastomeric shock-absorber stabilizer pads & guide bumper plates flush along inner rail face (strictly <= +2.36 top & >= 4.75 from center!)
    const padGeo = new THREE.BoxGeometry(1.75, .74, .46);
    const damperGeo = new THREE.CylinderGeometry(.16, .18, .92, 8);
    for (let x = 4.6; x < armLen - 2.0; x += 3.2) {
      // Lower stabilizer bumper plate along inner face below rail (inner face at 5.85 - (0.85 + 0.23) = 4.77 m)
      const stabPad = new THREE.Mesh(padGeo, mats.blackMat);
      stabPad.position.set(x, .88, -sgn * .85); piv.add(stabPad);
      // Shock-absorber damper cylinder linking upper steel chord to catch rail carriage
      const damp = new THREE.Mesh(damperGeo, mats.darkSteel);
      damp.rotation.x = Math.PI / 2;
      damp.position.set(x, 1.75, -sgn * .36); piv.add(damp);
    }
    // Guide lead-in bumper plate at outer chopstick tip (flush with rail outer face)
    const tipBumper = new THREE.Mesh(new THREE.BoxGeometry(1.8, 1.15, .50), mats.darkSteel);
    tipBumper.position.set(armLen - .6, 1.68, -sgn * .78);
    tipBumper.rotation.y = sgn * .18; piv.add(tipBumper);

    // Twin hydraulic yaw actuator cylinders (lower + upper barrel & piston rods)
    for (const ry of [-1.75, 1.25]) {
      const barrel = new THREE.Mesh(new THREE.CylinderGeometry(.34, .38, 6.2, 10), mats.darkSteel);
      barrel.rotation.z = Math.PI / 2; barrel.rotation.y = -sgn * .32;
      barrel.position.set(3.2, ry, -sgn * 2.55); piv.add(barrel);
      const rod = new THREE.Mesh(new THREE.CylinderGeometry(.19, .19, 6.8, 10), extMats.cableSteel);
      rod.rotation.z = Math.PI / 2; rod.rotation.y = -sgn * .32;
      rod.position.set(6.4, ry, -sgn * 1.55); piv.add(rod);
    }
    // Hydraulic & electrical cable festoon loops hanging along outer lower chord
    const festoonLoopGeo = new THREE.TorusGeometry(.95, .075, 6, 12, Math.PI);
    const festoonClipGeo = new THREE.BoxGeometry(.18, .48, .28);
    for (let x = 3.5; x < armLen - 3.5; x += 2.8) {
      const loop = new THREE.Mesh(festoonLoopGeo, mats.blackMat);
      loop.rotation.z = Math.PI;
      loop.position.set(x + 1.4, -1.96, sgn * .76); piv.add(loop);
      const clip = new THREE.Mesh(festoonClipGeo, mats.darkSteel);
      clip.position.set(x, -1.92, sgn * .76); piv.add(clip);
    }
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
    // Heavy hinge pivot column & diagonal upper/lower support struts bracing the cantilever arm
    const hingeCol = new THREE.Mesh(new THREE.CylinderGeometry(.52, .56, 8.6, 10), mats.darkSteel);
    hingeCol.position.set(.2, 0, 0); qdArm.add(hingeCol);
    const lowerStrutGeo = new THREE.CylinderGeometry(.16, .18, 7.3, 8);
    const upperTieGeo = new THREE.CylinderGeometry(.12, .12, 7.6, 8);
    for (const sz of [-.95, .95]) {
      const lStrut = new THREE.Mesh(lowerStrutGeo, mats.towerSteel);
      lStrut.position.set(3.5, -2.65, sz); lStrut.rotation.z = -1.16; qdArm.add(lStrut);
      const uTie = new THREE.Mesh(upperTieGeo, mats.towerSteel);
      uTie.position.set(3.7, 2.65, sz); uTie.rotation.z = 1.22; qdArm.add(uTie);
    }
    // Retractable cryo claw jaws + Armored Umbilical Purge Hood at arm tip
    for (const cz of [-1.2, 1.2]) {
      const claw = new THREE.Mesh(new THREE.BoxGeometry(2.6, .55, .45), mats.darkSteel);
      claw.position.set(16.8, 1.1, cz); qdArm.add(claw);
    }
    const purgeHood = new THREE.Mesh(new THREE.BoxGeometry(2.4, 2.55, 2.55), mats.towerSteel);
    purgeHood.position.set(16.1, .35, 0); qdArm.add(purgeHood);
    const hoodCap = new THREE.Mesh(new THREE.BoxGeometry(2.55, .42, 2.7), mats.darkSteel);
    hoodCap.position.set(16.1, 1.72, 0); qdArm.add(hoodCap);
    const hoodFace = new THREE.Mesh(new THREE.BoxGeometry(.38, 1.85, 1.95), mats.blackMat);
    hoodFace.position.set(17.28, .28, 0); qdArm.add(hoodFace);
    // Twin white insulated LOX & CH4 cryo flex-hoses with steel flange collars + catenary drop loops
    for (const [hz, hr] of [[.88, .22], [-.88, .19]]) {
      const hose = new THREE.Mesh(new THREE.CylinderGeometry(hr, hr, 14.8, 8), mats.whiteTankMat);
      hose.rotation.z = Math.PI / 2; hose.position.set(8.2, .15, hz); qdArm.add(hose);
      for (const fx of [3.5, 7.5, 11.5, 14.6]) {
        const flange = new THREE.Mesh(new THREE.CylinderGeometry(hr + .06, hr + .06, .18, 8), mats.darkSteel);
        flange.rotation.z = Math.PI / 2; flange.position.set(fx, .15, hz); qdArm.add(flange);
      }
      const flexDrop = new THREE.Mesh(new THREE.TorusGeometry(.85, hr * .82, 8, 14, Math.PI), mats.whiteTankMat);
      flexDrop.rotation.z = Math.PI; flexDrop.position.set(1.5, -.15, hz); qdArm.add(flexDrop);
    }
    towerG.add(qdArm);
  }
  return { towerG, carriage, armL, armR, qdArm };
}

export function buildPads(pk, root, W3, api, mats, Z0, cloudTex) {
  const { THREE, std, canvasTex } = api;
  const P = (x, y, z = 0) => W3(x, y, Z0 + z);
  const beacons = [];

  // Shared high-detail procedural industrial textures & matte/satin materials (all roughness >= 0.35 to prevent bloom blowout!)
  const grateTex = canvasTex(128, 128, (x, w, h) => {
    x.fillStyle = '#242930'; x.fillRect(0, 0, w, h);
    x.strokeStyle = '#6c7785'; x.lineWidth = 3;
    for (let i = 0; i < w; i += 16) {
      x.beginPath(); x.moveTo(i, 0); x.lineTo(i, h); x.stroke();
      x.beginPath(); x.moveTo(0, i); x.lineTo(w, i); x.stroke();
    }
    x.strokeStyle = '#9aa5b2'; x.lineWidth = 1;
    for (let i = 8; i < w; i += 16) {
      x.beginPath(); x.moveTo(i, 0); x.lineTo(i, h); x.stroke();
    }
  }, true);
  grateTex.repeat.set(4, 4);

  const corrugatedDoorTex = canvasTex(128, 128, (x, w, h) => {
    x.fillStyle = '#5c6670'; x.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 8) {
      x.fillStyle = '#404852'; x.fillRect(0, y, w, 3);
      x.fillStyle = '#7e8994'; x.fillRect(0, y + 3, w, 2);
    }
    x.strokeStyle = '#1f242a'; x.lineWidth = 5; x.strokeRect(2, 2, w - 4, h - 4);
  }, false);

  const louverTex = canvasTex(128, 64, (x, w, h) => {
    x.fillStyle = '#1d2228'; x.fillRect(0, 0, w, h);
    for (let y = 4; y < h - 4; y += 7) {
      x.fillStyle = '#525c66'; x.fillRect(4, y, w - 8, 3);
    }
    x.strokeStyle = '#68737e'; x.lineWidth = 4; x.strokeRect(2, 2, w - 4, h - 4);
  }, false);

  const bidetTex = canvasTex(256, 256, (x, w, h) => {
    const cx = w / 2, cy = h / 2;
    x.fillStyle = '#626d78'; x.fillRect(0, 0, w, h);
    // Radial welded plate seams
    x.strokeStyle = '#384048'; x.lineWidth = 2;
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      x.beginPath(); x.moveTo(cx, cy); x.lineTo(cx + Math.cos(a) * cx, cy + Math.sin(a) * cy); x.stroke();
    }
    // Concentric perforated shower-head nozzle orifice rings
    for (const [r, cnt, dot] of [[24, 16, 2.2], [44, 24, 2.4], [66, 36, 2.5], [88, 48, 2.5], [108, 56, 2.3]]) {
      x.strokeStyle = '#4a545e'; x.lineWidth = 3;
      x.beginPath(); x.arc(cx, cy, r, 0, Math.PI * 2); x.stroke();
      x.fillStyle = '#15191e';
      for (let i = 0; i < cnt; i++) {
        const a = (i / cnt) * Math.PI * 2;
        x.beginPath(); x.arc(cx + Math.cos(a) * r, cy + Math.sin(a) * r, dot, 0, Math.PI * 2); x.fill();
      }
    }
  }, false);

  const trenchLinerTex = canvasTex(256, 256, (x, w, h) => {
    x.fillStyle = '#252321'; x.fillRect(0, 0, w, h);
    // Scorched exhaust streak bands + bolted heavy steel armor plate grid
    for (let i = 0; i < 18; i++) {
      const g = x.createLinearGradient(0, i * 15, w, i * 15 + 8);
      g.addColorStop(0, 'rgba(65,48,36,.32)');
      g.addColorStop(.5, 'rgba(18,16,15,.45)');
      g.addColorStop(1, 'rgba(54,44,36,.28)');
      x.fillStyle = g; x.fillRect(0, i * 15, w, 10);
    }
    x.strokeStyle = '#3b3c3f'; x.lineWidth = 3;
    for (let p = 0; p < w; p += 64) {
      x.beginPath(); x.moveTo(p, 0); x.lineTo(p, h); x.stroke();
      x.beginPath(); x.moveTo(0, p); x.lineTo(w, p); x.stroke();
    }
  }, true);
  trenchLinerTex.repeat.set(3, 2);

  const makeCryoLabelMat = (code, sub, bgHex, fgHex, accentHex) => new THREE.MeshStandardMaterial({
    map: canvasTex(256, 128, (x, w, h) => {
      x.fillStyle = bgHex; x.fillRect(0, 0, w, h);
      x.fillStyle = accentHex; x.fillRect(0, 0, w, 14); x.fillRect(0, h - 14, w, 14);
      x.fillStyle = fgHex;
      x.font = '900 66px "Helvetica Neue",Arial,sans-serif';
      x.textAlign = 'center'; x.textBaseline = 'middle';
      x.fillText(code, w / 2, h * .46);
      x.font = '700 18px "Helvetica Neue",Arial,sans-serif';
      x.fillText(sub, w / 2, h * .79);
    }, false),
    roughness: .48,
    metalness: .10,
  });

  const extMats = {
    chopstickSteel: std(0x2b313a, .50, .58),
    cableSteel: std(0xaab4be, .36, .78),
    grateMat: new THREE.MeshStandardMaterial({ map: grateTex, roughness: .54, metalness: .56 }),
    corrugatedDoorMat: new THREE.MeshStandardMaterial({ map: corrugatedDoorTex, roughness: .52, metalness: .45 }),
    louverMat: new THREE.MeshStandardMaterial({ map: louverTex, roughness: .62, metalness: .42 }),
    bidetPlateMat: new THREE.MeshStandardMaterial({ map: bidetTex, roughness: .44, metalness: .64 }),
    trenchLinerMat: new THREE.MeshStandardMaterial({ map: trenchLinerTex, roughness: .78, metalness: .38 }),
    frostPipeMat: std(0xeef6fc, .72, .06),
    vaporizerMat: std(0xc8d3de, .38, .66),
    loxWhiteMat: makeCryoLabelMat('LOX', 'LIQUID OXYGEN', '#f2f4f6', '#0f172a', '#0284c7'),
    ch4WhiteMat: makeCryoLabelMat('CH4', 'LIQUID METHANE', '#f2f4f6', '#0f172a', '#dc2626'),
    ln2WhiteMat: makeCryoLabelMat('LN2', 'LIQUID NITROGEN', '#f2f4f6', '#0f172a', '#16a34a'),
    ch4DarkMat: makeCryoLabelMat('CH4', 'LIQUID METHANE', '#4a525a', '#f8fafc', '#ef4444'),
    ln2DarkMat: makeCryoLabelMat('LN2', 'LIQUID NITROGEN', '#4a525a', '#f8fafc', '#22c55e'),
  };

  // =========================================================================
  // 1. PAD A — 146 m MECHAZILLA TOWER 1 + ULTRA-ACCURATE 22 m OLM A + STARSHIP
  // =========================================================================
  const padDirA = PAD_DIR_A, padDistA = Math.hypot(20, 8);
  const tA = buildMechazillaTower(THREE, mats, extMats, padDirA, padDistA, 82.25, ARM_OPEN, beacons, true);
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

  // Crew Elevator Boarding Vestibule & Illuminated Sign at Mechazilla Tower 1 Base (facing south +Z at (-1.5, 0, 7.6))
  {
    const lobbyG = new THREE.Group();
    lobbyG.position.set(-1.5, 0, 7.6);
    const lobbySteel = std(0x1b212a, .48, .58);
    const lobbyTrim = std(0xb8c4d0, .36, .78);
    const lobbyGlowMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });
    const lobbyWarmLed = new THREE.MeshBasicMaterial({ color: 0xf0f9ff });

    // Concrete entry threshold landing pad + yellow/black safety edge stripes proud of tower pedestal (pedestal south face = local +0.6)
    const entryPad = new THREE.Mesh(new THREE.BoxGeometry(5.4, .18, 2.8), mats.concreteMat);
    entryPad.position.set(0, .09, 1.55); lobbyG.add(entryPad);
    const edgeStripe = new THREE.Mesh(new THREE.BoxGeometry(5.42, .05, .24), mats.yellowMat);
    edgeStripe.position.set(0, .18, 2.84); lobbyG.add(edgeStripe);

    // Sleek dark-steel architectural boarding portal housing & twin side columns projecting cleanly past pedestal blast skirt
    const housingBack = new THREE.Mesh(new THREE.BoxGeometry(4.8, 4.4, .45), lobbySteel);
    housingBack.position.set(0, 2.2, .72); lobbyG.add(housingBack);
    for (const sx of [-2.22, 2.22]) {
      const col = new THREE.Mesh(new THREE.BoxGeometry(.36, 4.35, 1.45), lobbySteel);
      col.position.set(sx, 2.18, 1.28); lobbyG.add(col);
      const accent = new THREE.Mesh(new THREE.BoxGeometry(.06, 3.6, .08), lobbyGlowMat);
      accent.position.set(sx * .92, 1.95, 1.98); lobbyG.add(accent);
    }
    // Cantilevered dark-steel weather canopy + soffit LED downlights
    const canopy = new THREE.Mesh(new THREE.BoxGeometry(5.15, .34, 1.95), lobbySteel);
    canopy.position.set(0, 4.18, 1.42); lobbyG.add(canopy);
    const canopyTrim = new THREE.Mesh(new THREE.BoxGeometry(5.22, .08, 2.02), lobbyTrim);
    canopyTrim.position.set(0, 4.36, 1.42); lobbyG.add(canopyTrim);
    for (const lx of [-1.25, 0, 1.25]) {
      const dl = new THREE.Mesh(new THREE.BoxGeometry(.78, .05, .22), lobbyWarmLed);
      dl.position.set(lx, 4.0, 1.62); lobbyG.add(dl);
    }

    // Twin glazed brushed-stainless elevator lobby doors + cool-cyan backlit vestibule recess
    const recessGlow = new THREE.Mesh(new THREE.BoxGeometry(2.55, 2.85, .08), new THREE.MeshBasicMaterial({ color: 0x0e3a52 }));
    recessGlow.position.set(0, 1.62, .92); lobbyG.add(recessGlow);
    for (const dx of [-.66, .66]) {
      const doorGlass = new THREE.Mesh(new THREE.BoxGeometry(1.22, 2.78, .08), mats.darkGlass);
      doorGlass.position.set(dx, 1.58, 1.0); lobbyG.add(doorGlass);
      const doorFrame = new THREE.Mesh(new THREE.BoxGeometry(1.28, 2.84, .05), lobbyTrim);
      doorFrame.position.set(dx, 1.58, .96); lobbyG.add(doorFrame);
    }
    const doorMullion = new THREE.Mesh(new THREE.BoxGeometry(.08, 2.82, .12), lobbySteel);
    doorMullion.position.set(0, 1.58, 1.02); lobbyG.add(doorMullion);

    // Side call-button / floor-indicator LED console (`LVL 105 · READY`)
    const callTex = canvasTex(128, 256, (x, w, h) => {
      x.fillStyle = '#09111a'; x.fillRect(0, 0, w, h);
      x.strokeStyle = '#38bdf8'; x.lineWidth = 6; x.strokeRect(5, 5, w - 10, h - 10);
      x.fillStyle = '#38bdf8'; x.font = '800 22px "Helvetica Neue", Arial, sans-serif'; x.textAlign = 'center';
      x.fillText('TOWER 1', w / 2, 48);
      x.fillStyle = '#f8fafc'; x.font = '900 44px monospace';
      x.fillText('105M', w / 2, 118);
      x.fillStyle = '#4ade80'; x.font = '800 20px monospace';
      x.fillText('● READY', w / 2, 174);
      x.fillStyle = '#94a3b8'; x.font = '700 16px "Helvetica Neue", Arial, sans-serif';
      x.fillText('PRESS [T]', w / 2, 224);
    }, false, 2);
    const callPanel = new THREE.Mesh(new THREE.BoxGeometry(.44, .88, .12), lobbySteel);
    callPanel.position.set(1.66, 1.55, 1.05); lobbyG.add(callPanel);
    const callFace = new THREE.Mesh(new THREE.PlaneGeometry(.38, .78), new THREE.MeshBasicMaterial({ map: callTex }));
    callFace.position.set(1.66, 1.55, 1.12); lobbyG.add(callFace);

    // Illuminated Overhead Fascia Sign: 'STARSHIP CREW ACCESS · TOWER 1 ELEVATOR · 105 M'
    const signTex = canvasTex(1024, 224, (x, w, h) => {
      x.fillStyle = '#070c14'; x.fillRect(0, 0, w, h);
      x.strokeStyle = '#38bdf8'; x.lineWidth = 8; x.strokeRect(8, 8, w - 16, h - 16);
      x.fillStyle = 'rgba(56,189,248,.16)'; x.fillRect(14, 14, w - 28, 44);
      x.fillStyle = '#7dd3fc'; x.font = '800 22px "Helvetica Neue", Arial, sans-serif'; x.textAlign = 'center';
      x.fillText('S P A C E X   ·   O R B I T A L   L A U N C H   P A D   A', w / 2, 44);
      x.fillStyle = '#ffffff'; x.font = '900 54px "Helvetica Neue", Arial, sans-serif';
      x.fillText('STARSHIP CREW ACCESS', w / 2, 126);
      x.fillStyle = '#4ade80'; x.font = '800 32px monospace';
      x.fillText('TOWER 1 ELEVATOR  ·  105 M  ▲', w / 2, 184);
    }, false, 2);
    const signBox = new THREE.Mesh(new THREE.BoxGeometry(5.05, 1.14, .24), lobbySteel);
    signBox.position.set(0, 4.92, 1.98); lobbyG.add(signBox);
    const signFace = new THREE.Mesh(new THREE.PlaneGeometry(4.88, 1.02), new THREE.MeshBasicMaterial({ map: signTex }));
    signFace.position.set(0, 4.92, 2.11); lobbyG.add(signFace);

    tA.towerG.add(lobbyG);
  }

  // Crew Access Level (y = 103.2 m) Open-Grate Elevator Boarding Platform inside Tower 1 (clear cutout around towerLift at (-1.5, y, 4.8)!)
  {
    const caaDeckY = 103.2;
    const caaDeck = new THREE.Mesh(new THREE.BoxGeometry(5.9, .24, 6.8), extMats.grateMat);
    caaDeck.position.set(3.15, caaDeckY, 2.1); tA.towerG.add(caaDeck);
    // Yellow safety handrails along north/south edges of the Crew Access Boarding Deck
    for (const ry of [.58, 1.12]) {
      const rN = new THREE.Mesh(new THREE.BoxGeometry(5.8, .08, .08), mats.yellowMat);
      rN.position.set(3.15, caaDeckY + ry, -1.26); tA.towerG.add(rN);
      const rS = new THREE.Mesh(new THREE.BoxGeometry(5.8, .08, .08), mats.yellowMat);
      rS.position.set(3.15, caaDeckY + ry, 5.46); tA.towerG.add(rS);
    }
    const caaBoardTex = canvasTex(512, 128, (x, w, h) => {
      x.fillStyle = '#071019'; x.fillRect(0, 0, w, h);
      x.strokeStyle = '#38bdf8'; x.lineWidth = 6; x.strokeRect(5, 5, w - 10, h - 10);
      x.fillStyle = '#f8fafc'; x.font = '900 32px "Helvetica Neue", Arial, sans-serif'; x.textAlign = 'center';
      x.fillText('CREW ACCESS ARM  →', w / 2, 56);
      x.fillStyle = '#4ade80'; x.font = '800 24px monospace';
      x.fillText('STARSHIP S34 BOARDING · 105 M', w / 2, 98);
    }, false, 2);
    const caaSign = new THREE.Mesh(new THREE.PlaneGeometry(2.6, .66), new THREE.MeshBasicMaterial({ map: caaBoardTex }));
    caaSign.position.set(2.2, caaDeckY + 2.55, 4.95); tA.towerG.add(caaSign);
  }

  // Articulated SpaceX Crew Access Arm (CAA) + Pressurized White Room Boarding Bridge at y = 104.5 m!
  // Pivoted cleanly from Tower 1 face toward OLM A along PAD_DIR_A (retractable by starbase.js during countdown just like qdArm!)
  const crewArm = new THREE.Group();
  crewArm.position.set(Math.cos(padDirA) * 6.2, 104.5, Math.sin(padDirA) * 6.2);
  crewArm.rotation.y = -padDirA;
  crewArm.userData.baseRotY = -padDirA;
  {
    const caaWhiteMat = std(0xeef2f6, .42, .16);
    const caaDarkMat = std(0x1f252e, .52, .54);
    const caaTrimMat = std(0x9aa6b4, .38, .72);
    const caaGlowMat = new THREE.MeshBasicMaterial({ color: 0xdcf4ff });
    const caaStatusMat = new THREE.MeshBasicMaterial({ color: 0x4ade80 });

    // Heavy cylindrical pivot hinge mast + upper/lower angled structural truss support struts
    const pivotMast = new THREE.Mesh(new THREE.CylinderGeometry(.42, .46, 5.6, 12), caaDarkMat);
    pivotMast.position.set(0, 0, 0); crewArm.add(pivotMast);
    const pivotCollarT = new THREE.Mesh(new THREE.CylinderGeometry(.62, .62, .45, 12), caaTrimMat);
    pivotCollarT.position.set(0, 1.55, 0); crewArm.add(pivotCollarT);
    const pivotCollarB = new THREE.Mesh(new THREE.CylinderGeometry(.62, .62, .45, 12), caaTrimMat);
    pivotCollarB.position.set(0, -1.55, 0); crewArm.add(pivotCollarB);
    for (const sz of [-.88, .88]) {
      const botStrut = new THREE.Mesh(new THREE.CylinderGeometry(.13, .15, 4.8, 8), mats.towerSteel);
      botStrut.position.set(1.9, -2.25, sz); botStrut.rotation.z = -1.12; crewArm.add(botStrut);
      const topTie = new THREE.Mesh(new THREE.CylinderGeometry(.10, .10, 4.8, 8), mats.towerSteel);
      topTie.position.set(1.9, 2.25, sz); topTie.rotation.z = 1.12; crewArm.add(topTie);
    }

    // Sleek SpaceX matte-white & dark-charcoal enclosed aerodynamic Crew Access Bridge (x = 0.0 .. 8.6 m)
    const bridgeLen = 8.6;
    const bridgeFloor = new THREE.Mesh(new THREE.BoxGeometry(bridgeLen, .38, 2.24), caaDarkMat);
    bridgeFloor.position.set(bridgeLen / 2, -1.26, 0); crewArm.add(bridgeFloor);
    const bridgeRoof = new THREE.Mesh(new THREE.BoxGeometry(bridgeLen + .15, .36, 2.34), caaWhiteMat);
    bridgeRoof.position.set(bridgeLen / 2, 1.32, 0); crewArm.add(bridgeRoof);
    const roofStripe = new THREE.Mesh(new THREE.BoxGeometry(bridgeLen, .12, 1.45), caaDarkMat);
    roofStripe.position.set(bridgeLen / 2, 1.54, 0); crewArm.add(roofStripe);

    // Side sleek white aerodynamic fairing panels + panoramic tinted walkway window bands + crisp SPACEX lettering!
    const caaSideTex = canvasTex(512, 128, (x, w, h) => {
      x.fillStyle = '#eef2f6'; x.fillRect(0, 0, w, h);
      x.fillStyle = '#1e293b'; x.fillRect(0, 0, w, 12); x.fillRect(0, h - 12, w, 12);
      x.fillStyle = '#0f172a'; x.font = '900 44px "Helvetica Neue", Arial, sans-serif';
      x.textAlign = 'center'; x.textBaseline = 'middle';
      x.fillText('S P A C E X', w / 2, h / 2 + 2);
    }, false, 2);
    const caaSideMat = new THREE.MeshStandardMaterial({ map: caaSideTex, roughness: .42, metalness: .16 });
    for (const sgn of [-1, 1]) {
      const lowerPanel = new THREE.Mesh(new THREE.BoxGeometry(bridgeLen, .88, .14), caaSideMat);
      lowerPanel.position.set(bridgeLen / 2, -.62, sgn * 1.06); crewArm.add(lowerPanel);
      const upperPanel = new THREE.Mesh(new THREE.BoxGeometry(bridgeLen, .46, .14), caaWhiteMat);
      upperPanel.position.set(bridgeLen / 2, .94, sgn * 1.06); crewArm.add(upperPanel);
      // Continuous tinted panoramic glass corridor window band with subtle vertical mullions
      const winBand = new THREE.Mesh(new THREE.BoxGeometry(bridgeLen - .3, .88, .08), mats.darkGlass);
      winBand.position.set(bridgeLen / 2, .26, sgn * 1.04); crewArm.add(winBand);
      for (let mx = 1.1; mx < bridgeLen - .4; mx += 1.5) {
        const mull = new THREE.Mesh(new THREE.BoxGeometry(.09, .92, .15), caaDarkMat);
        mull.position.set(mx, .26, sgn * 1.06); crewArm.add(mull);
      }
      // Subtle under-truss structural spine beam
      const spine = new THREE.Mesh(new THREE.BoxGeometry(bridgeLen, .34, .22), mats.towerSteel);
      spine.position.set(bridgeLen / 2, -1.56, sgn * .82); crewArm.add(spine);
    }
    // Crisp cool-white interior walkway ceiling LED strip visible through the glass corridor!
    const innerLed = new THREE.Mesh(new THREE.BoxGeometry(bridgeLen - .5, .08, .48), caaGlowMat);
    innerLed.position.set(bridgeLen / 2, 1.08, 0); crewArm.add(innerLed);

    // Pressurized White Room Boarding Module at arm tip (x = 8.6 .. 10.75 m) + Contoured Black Elastomeric Docking Boot (to x = 11.05 m flush on Starship S34!)
    const whiteRoom = new THREE.Mesh(new THREE.BoxGeometry(2.15, 2.98, 2.66), caaWhiteMat);
    whiteRoom.position.set(9.68, .04, 0); crewArm.add(whiteRoom);
    const wrCap = new THREE.Mesh(new THREE.BoxGeometry(2.26, .24, 2.76), caaDarkMat);
    wrCap.position.set(9.68, 1.60, 0); crewArm.add(wrCap);
    const wrBase = new THREE.Mesh(new THREE.BoxGeometry(2.22, .28, 2.72), caaDarkMat);
    wrBase.position.set(9.68, -1.52, 0); crewArm.add(wrBase);
    for (const sgn of [-1, 1]) {
      const wrWin = new THREE.Mesh(new THREE.BoxGeometry(1.18, .72, .08), mats.darkGlass);
      wrWin.position.set(9.68, .32, sgn * 1.32); crewArm.add(wrWin);
      const statusLed = new THREE.Mesh(new THREE.BoxGeometry(1.42, .08, .08), caaStatusMat);
      statusLed.position.set(9.68, 1.24, sgn * 1.34); crewArm.add(statusLed);
    }
    // Flexible curved matte-black elastomeric docking seal mating cleanly flush against Starship S34's 9 m stainless hull!
    const dockCollar = new THREE.Mesh(new THREE.BoxGeometry(.42, 2.52, 2.28), mats.blackMat);
    dockCollar.position.set(10.86, .02, 0); crewArm.add(dockCollar);
    const dockFlange = new THREE.Mesh(new THREE.BoxGeometry(.18, 2.68, 2.44), caaTrimMat);
    dockFlange.position.set(10.72, .02, 0); crewArm.add(dockFlange);
  }
  tA.towerG.add(crewArm);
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

  // Ultra-Accurate 22 m Orbital Launch Mount (OLM A)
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

  // 6 thick concrete/steel-clad OLM columns with armored tapered steel blast-shield cladding skirts, radial blast ribs & under-table structural ring-beam gussets
  const legUpperGeo = new THREE.CylinderGeometry(1.75, 2.05, OLM_H * .68, 12);
  const legLowerGeo = new THREE.CylinderGeometry(2.05, 2.35, OLM_H * .34, 12);
  const blastSkirtGeo = new THREE.CylinderGeometry(2.26, 3.12, 5.4, 8);
  const skirtCollarGeo = new THREE.CylinderGeometry(2.38, 2.42, .42, 12);
  const blastRibGeo = new THREE.BoxGeometry(.32, 5.2, .85);
  const legGussetGeo = new THREE.BoxGeometry(.78, 4.2, 2.6);
  const ringBeamGeo = new THREE.BoxGeometry(9.9, 1.35, 1.25);
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2 + .25;
    const lx = Math.cos(a) * 9.9, lz = Math.sin(a) * 9.9;
    const legUpper = new THREE.Mesh(legUpperGeo, mats.concreteMat);
    legUpper.position.set(lx, OLM_H * .66, lz); padG.add(legUpper);
    const legLower = new THREE.Mesh(legLowerGeo, mats.darkSteel);
    legLower.position.set(lx, OLM_H * .17, lz); padG.add(legLower);
    // Armored tapered steel blast-shield cladding skirt + bolted seam collars + 6 radial blast-deflection ribs
    const skirt = new THREE.Mesh(blastSkirtGeo, extMats.trenchLinerMat);
    skirt.position.set(lx, 2.7, lz); skirt.rotation.y = a; padG.add(skirt);
    const collar = new THREE.Mesh(skirtCollarGeo, mats.towerSteel);
    collar.position.set(lx, 5.45, lz); padG.add(collar);
    for (let r = 0; r < 6; r++) {
      const ra = a + (r / 6) * Math.PI * 2;
      const rib = new THREE.Mesh(blastRibGeo, mats.darkSteel);
      rib.position.set(lx + Math.cos(ra) * 2.55, 2.6, lz + Math.sin(ra) * 2.55);
      rib.rotation.y = -ra + Math.PI / 2; padG.add(rib);
    }
    // Structural horizontal ring-beam girder linking adjacent OLM legs beneath the launch table
    const aNext = ((i + 1) / 6) * Math.PI * 2 + .25;
    const mx = (lx + Math.cos(aNext) * 9.9) / 2, mz = (lz + Math.sin(aNext) * 9.9) / 2;
    const beam = new THREE.Mesh(ringBeamGeo, mats.darkSteel);
    beam.position.set(mx, OLM_H - 4.35, mz);
    beam.rotation.y = -Math.atan2(Math.sin(aNext) * 9.9 - lz, Math.cos(aNext) * 9.9 - lx);
    padG.add(beam);
    // Heavy triangular knee-brace gussets under the launch table fanning from each column top
    for (const angOff of [-.52, .52]) {
      const ga = a + angOff;
      const gus = new THREE.Mesh(legGussetGeo, mats.towerSteel);
      gus.position.set(lx + Math.cos(ga) * 1.45, OLM_H - 5.1, lz + Math.sin(ga) * 1.45);
      gus.rotation.y = -ga + Math.PI / 2;
      gus.rotation.x = .48;
      padG.add(gus);
    }
    // Radial underside I-beam stiffening gusset extending inward beneath the launch ring
    const inGus = new THREE.Mesh(new THREE.BoxGeometry(2.6, 1.85, .62), mats.darkSteel);
    inGus.position.set(Math.cos(a) * 8.1, OLM_H - 4.5, Math.sin(a) * 8.1);
    inGus.rotation.y = -a; padG.add(inGus);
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
  // Realistic Armored Booster Quick-Disconnect (BQD) Shroud on Tower side of OLM + Twin Cryo Feed Risers down to the concrete pad!
  const bqdG = new THREE.Group();
  bqdG.position.set(-7.6, OLM_H + 1.8, -3.2);
  bqdG.rotation.y = -Math.atan2(3.2, 7.6);
  const bqdBody = new THREE.Mesh(new THREE.BoxGeometry(3.4, 4.6, 3.6), mats.darkSteel);
  bqdG.add(bqdBody);
  const bqdRoof = new THREE.Mesh(new THREE.BoxGeometry(3.7, .65, 3.9), mats.towerSteel);
  bqdRoof.position.set(-.1, 2.45, 0); bqdRoof.rotation.z = -.18; bqdG.add(bqdRoof);
  const bqdDoor = new THREE.Mesh(new THREE.BoxGeometry(.42, 3.4, 2.5), extMats.trenchLinerMat);
  bqdDoor.position.set(1.72, -.2, 0); bqdG.add(bqdDoor);
  const bqdCoupler = new THREE.Mesh(new THREE.CylinderGeometry(.42, .48, 1.45, 10), mats.whiteTankMat);
  bqdCoupler.rotation.z = Math.PI / 2; bqdCoupler.position.set(1.55, .35, 0); bqdG.add(bqdCoupler);
  for (const rz of [-1.15, 1.15]) {
    const sideRib = new THREE.Mesh(new THREE.BoxGeometry(3.55, 4.4, .22), mats.towerSteel);
    sideRib.position.set(0, 0, rz * 1.55); bqdG.add(sideRib);
  }
  padG.add(bqdG);
  // Twin white insulated LOX & CH4 cryo feed risers dropping from the BQD down to concrete pad valve plinths
  for (const [rx, rz, rr] of [[-9.4, -4.3, .42], [-8.5, -5.3, .38]]) {
    const riser = new THREE.Mesh(new THREE.CylinderGeometry(rr, rr, OLM_H - 1.2, 10), mats.whiteTankMat);
    riser.position.set(rx, (OLM_H - 1.2) / 2 + .4, rz); padG.add(riser);
    for (let cy = 3.5; cy < OLM_H - 2; cy += 3.6) {
      const clamp = new THREE.Mesh(new THREE.CylinderGeometry(rr + .10, rr + .10, .28, 10), mats.darkSteel);
      clamp.position.set(rx, cy, rz); padG.add(clamp);
    }
    const plinth = new THREE.Mesh(new THREE.BoxGeometry(1.5, 1.2, 1.5), mats.concreteMat);
    plinth.position.set(rx, .6, rz); padG.add(plinth);
    const elbow = new THREE.Mesh(new THREE.CylinderGeometry(rr * .92, rr * .92, 2.4, 10), mats.whiteTankMat);
    elbow.rotation.z = Math.PI / 2; elbow.rotation.y = -.38;
    elbow.position.set(rx + .85, OLM_H - 1.4, rz + .4); padG.add(elbow);
  }

  // External Switchback Steel Access Stairs with Yellow Handrails climbing up the West-Southwest OLM Leg (100% clear of Tower A & BQD!)
  const stairG = new THREE.Group();
  stairG.position.set(-10.9, 0, 8.3);
  stairG.rotation.y = .72;
  const stPostGeo = new THREE.BoxGeometry(.18, OLM_H + 1.1, .18);
  for (const sx of [-1.85, 1.85]) for (const sz of [-1.25, 1.25]) {
    const post = new THREE.Mesh(stPostGeo, mats.darkSteel);
    post.position.set(sx, (OLM_H + 1.1) / 2, sz); stairG.add(post);
  }
  const landGeo = new THREE.BoxGeometry(3.8, .18, 2.6);
  const flightLen = Math.hypot(3.2, 4.35);
  const flightGeo = new THREE.BoxGeometry(flightLen, .22, 1.05);
  const railFlightGeo = new THREE.BoxGeometry(flightLen, .07, .07);
  const landRailX = new THREE.BoxGeometry(3.85, .07, .07);
  const landRailZ = new THREE.BoxGeometry(.07, .07, 2.65);
  for (let fl = 0; fl < 5; fl++) {
    const y0 = fl * 4.35, y1 = y0 + 4.35;
    const land = new THREE.Mesh(landGeo, extMats.grateMat);
    land.position.set(0, y1, 0); stairG.add(land);
    for (const ry of [.55, 1.08]) {
      for (const sgn of [-1, 1]) {
        const rx = new THREE.Mesh(landRailX, mats.yellowMat); rx.position.set(0, y1 + ry, sgn * 1.28); stairG.add(rx);
        const rz = new THREE.Mesh(landRailZ, mats.yellowMat); rz.position.set(sgn * 1.88, y1 + ry, 0); stairG.add(rz);
      }
    }
    // Alternating switchback stair flight with yellow safety handrails
    const dir = fl % 2 === 0 ? 1 : -1;
    const fz = dir * .58;
    const ang = Math.atan2(4.35, 3.2) * dir;
    const flight = new THREE.Mesh(flightGeo, extMats.grateMat);
    flight.position.set(0, (y0 + y1) / 2, fz); flight.rotation.z = ang; stairG.add(flight);
    for (const rzOff of [-.50, .50]) {
      const hr = new THREE.Mesh(railFlightGeo, mats.yellowMat);
      hr.position.set(0, (y0 + y1) / 2 + 1.02, fz + rzOff); hr.rotation.z = ang; stairG.add(hr);
    }
  }
  // Top catwalk bridge linking the stair tower straight into the OLM launch deck
  const stBridge = new THREE.Mesh(new THREE.BoxGeometry(3.6, .22, 1.8), extMats.grateMat);
  stBridge.position.set(3.4, OLM_H - .15, 0); stairG.add(stBridge);
  for (const sgn of [-.86, .86]) {
    const brRail = new THREE.Mesh(new THREE.BoxGeometry(3.6, .08, .08), mats.yellowMat);
    brRail.position.set(3.4, OLM_H + .95, sgn); stairG.add(brRail);
  }
  padG.add(stairG);

  // Water-cooled stainless shower-head steel deflector plate + concentric perforated manifold nozzles + radial feed pipes!
  const scorch = new THREE.Mesh(new THREE.CircleGeometry(15.5, 24), std(0x282624, .98, .05));
  scorch.rotation.x = -Math.PI / 2; scorch.position.y = .40; padG.add(scorch);
  const plate = new THREE.Mesh(new THREE.CylinderGeometry(10.8, 12.8, 1.6, 24), mats.towerSteel);
  plate.position.y = .8; padG.add(plate);
  const plateTop = new THREE.Mesh(new THREE.CircleGeometry(10.72, 32), extMats.bidetPlateMat);
  plateTop.rotation.x = -Math.PI / 2; plateTop.position.y = 1.62; padG.add(plateTop);
  // Concentric perforated manifold nozzle rings (matching deluge jet radii 3.2, 6.4, 9.4 m) + discrete nozzle studs
  const nozStudGeo = new THREE.CylinderGeometry(.15, .21, .34, 8);
  for (const [nr, nCnt] of [[3.2, 12], [6.4, 20], [9.4, 28]]) {
    const nRing = new THREE.Mesh(new THREE.TorusGeometry(nr, .16, 8, 32), mats.darkSteel);
    nRing.rotation.x = Math.PI / 2; nRing.position.y = 1.68; padG.add(nRing);
    for (let k = 0; k < nCnt; k++) {
      const na = (k / nCnt) * Math.PI * 2;
      const stud = new THREE.Mesh(nozStudGeo, mats.towerSteel);
      stud.position.set(Math.cos(na) * nr, 1.78, Math.sin(na) * nr); padG.add(stud);
    }
  }
  // 6 heavy radial high-pressure water-deluge feed pipes + concrete valve manifold boxes radiating between OLM legs
  const radFeedGeo = new THREE.CylinderGeometry(.46, .46, 7.2, 10);
  const radBoxGeo = new THREE.BoxGeometry(1.75, 1.35, 1.75);
  for (let i = 0; i < 6; i++) {
    const fa = (i / 6) * Math.PI * 2 + .25 + Math.PI / 6;
    const fPipe = new THREE.Mesh(radFeedGeo, mats.whiteTankMat);
    fPipe.rotation.z = Math.PI / 2; fPipe.rotation.y = -fa;
    fPipe.position.set(Math.cos(fa) * 14.8, .92, Math.sin(fa) * 14.8); padG.add(fPipe);
    const vBox = new THREE.Mesh(radBoxGeo, mats.darkSteel);
    vBox.position.set(Math.cos(fa) * 18.6, .75, Math.sin(fa) * 18.6);
    vBox.rotation.y = -fa; padG.add(vBox);
  }
  // White cryogenic & water-deluge header manifold ring wrapping OLM deck + safety handrail
  const hPipe = new THREE.Mesh(new THREE.TorusGeometry(12.35, .34, 8, 32), mats.whiteTankMat);
  hPipe.rotation.x = Math.PI / 2; hPipe.position.y = OLM_H - 1.4; padG.add(hPipe);
  const railRing = new THREE.Mesh(new THREE.TorusGeometry(12.2, .08, 6, 32), mats.yellowMat);
  railRing.rotation.x = Math.PI / 2; railRing.position.y = OLM_H + 1.15; padG.add(railRing);

  // Concrete Perimeter Blast Walls & Reinforced Electrical Equipment Bunker beside Pad A
  const blastWallsA = [
    { x: 10, z: 29, ry: -.22, len: 16 },
    { x: 22, z: -26, ry: -.55, len: 15 },
    { x: -15, z: 27, ry: .38, len: 14 },
  ];
  for (const bw of blastWallsA) {
    const bwg = new THREE.Group();
    bwg.position.set(bw.x, 0, bw.z); bwg.rotation.y = bw.ry;
    const wall = new THREE.Mesh(new THREE.BoxGeometry(bw.len, 3.6, 1.05), mats.concreteMat);
    wall.position.y = 1.8; bwg.add(wall);
    const foot = new THREE.Mesh(new THREE.BoxGeometry(bw.len + .4, .55, 2.3), mats.concreteMat);
    foot.position.y = .28; bwg.add(foot);
    const cap = new THREE.Mesh(new THREE.BoxGeometry(bw.len + .1, .22, 1.2), mats.darkSteel);
    cap.position.y = 3.68; bwg.add(cap);
    for (let bx = -bw.len / 2 + 1.8; bx <= bw.len / 2 - 1.8; bx += 3.6) {
      const butt = new THREE.Mesh(new THREE.BoxGeometry(.42, 3.2, 1.65), mats.concreteMat);
      butt.position.set(bx, 1.6, .42); bwg.add(butt);
    }
    padG.add(bwg);
  }
  const elecBunker = new THREE.Group();
  elecBunker.position.set(24, 0, 24); elecBunker.rotation.y = -.78;
  const ebBody = new THREE.Mesh(new THREE.BoxGeometry(8.6, 3.6, 5.4), mats.concreteMat);
  ebBody.position.y = 1.8; elecBunker.add(ebBody);
  const ebRoof = new THREE.Mesh(new THREE.BoxGeometry(9.0, .42, 5.8), mats.darkSteel);
  ebRoof.position.y = 3.72; elecBunker.add(ebRoof);
  const ebDoor = new THREE.Mesh(new THREE.BoxGeometry(1.9, 2.5, .16), extMats.corrugatedDoorMat);
  ebDoor.position.set(-2.2, 1.25, -2.72); elecBunker.add(ebDoor);
  const ebLouver = new THREE.Mesh(new THREE.BoxGeometry(3.2, 1.25, .16), extMats.louverMat);
  ebLouver.position.set(1.6, 2.15, -2.72); elecBunker.add(ebLouver);
  const ebHvac = new THREE.Mesh(new THREE.BoxGeometry(2.4, 1.15, 1.8), mats.towerSteel);
  ebHvac.position.set(2.1, 4.45, .4); elecBunker.add(ebHvac);
  const ebConduit = new THREE.Mesh(new THREE.BoxGeometry(1.2, .45, 4.2), mats.darkSteel);
  ebConduit.position.set(0, .55, -4.6); elecBunker.add(ebConduit);
  padG.add(elecBunker);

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

  // Subtle exterior Starship S34 Crew Access Hatch Bezel on the -Z Tower-facing hull at y = 11.5 m (world y = 104.5 m, mating flush with White Room!)
  {
    const extHatchG = new THREE.Group();
    extHatchG.position.set(0, 11.5, -4.51);
    const hFrame = new THREE.Mesh(new THREE.BoxGeometry(1.42, 2.08, .12), mats.darkSteel);
    extHatchG.add(hFrame);
    const hDoor = new THREE.Mesh(new THREE.BoxGeometry(1.18, 1.84, .15), std(0x28313d, .46, .62));
    extHatchG.add(hDoor);
    const hPort = new THREE.Mesh(new THREE.CircleGeometry(.22, 16), mats.darkGlass);
    hPort.rotation.y = Math.PI; hPort.position.set(0, .38, -.085); extHatchG.add(hPort);
    ship.add(extHatchG);
  }

  // 1:1 Pressurized 9-Meter Starship S34 Crew Cabin Interior (attached inside ship at y = 31.0 m, radius 4.1 -> 3.9 m!)
  // ONLY visible when starshipCabin.visible = true during onboard cockpit view so it NEVER z-fights with exterior stainless hull!
  const starshipCabin = new THREE.Group();
  starshipCabin.position.set(0, 32.35, 0);
  starshipCabin.visible = false;
  starshipCabin.userData = { cabinY: 32.35, eyeLocal: [0, 1.54, -0.35], lookLocal: [0, 1.66, 18.0] };
  {
    const cabinWallMat = new THREE.MeshStandardMaterial({
      color: 0xe9eef4,
      roughness: .64,
      metalness: .08,
      side: THREE.BackSide,
    });
    const cabinAcousticMat = std(0xd8e1ea, .72, .06);
    const cabinDarkMat = std(0x1b2029, .62, .38);
    const cabinSeatWhite = std(0xf1f5f9, .46, .12);
    const cabinSeatPad = std(0x1e2430, .86, .08);
    const cabinTrimMat = std(0x94a3b8, .38, .72);
    const cabinLedMat = new THREE.MeshBasicMaterial({ color: 0xe6f6ff });
    const cabinCyanLed = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });

    const rBot = 4.10, rTop = 3.90, cabH = 3.40;
    const winY0 = 0.92, winY1 = 2.78;
    const rAtY = y => rBot + (rTop - rBot) * (y / cabH);
    const winHalf = (55 * Math.PI) / 180; // Huge curved panoramic forward window opening spanning -55°..+55° around +Z!

    // 1. Curved matte-white acoustic SpaceX cabin interior shell (BackSide, 3 bands leaving -55°..+55° panoramic viewport 100% open!)
    const lowerWall = new THREE.Mesh(
      new THREE.CylinderGeometry(rAtY(winY0), rBot, winY0, 28, 1, true),
      cabinWallMat
    );
    lowerWall.position.y = winY0 / 2;
    starshipCabin.add(lowerWall);

    const midWall = new THREE.Mesh(
      new THREE.CylinderGeometry(rAtY(winY1), rAtY(winY0), winY1 - winY0, 24, 1, true, winHalf, Math.PI * 2 - winHalf * 2),
      cabinWallMat
    );
    midWall.position.y = (winY0 + winY1) / 2;
    starshipCabin.add(midWall);

    const upperWall = new THREE.Mesh(
      new THREE.CylinderGeometry(rTop, rAtY(winY1), cabH - winY1, 28, 1, true),
      cabinWallMat
    );
    upperWall.position.y = (winY1 + cabH) / 2;
    starshipCabin.add(upperWall);

    // 2. Dark charcoal SpaceX cabin deck floor (y = 0) with non-slip hex-panel deck grid & aisle LED guide strips
    const deckTex = canvasTex(512, 512, (x, w, h) => {
      x.fillStyle = '#181d26'; x.fillRect(0, 0, w, h);
      x.strokeStyle = '#283242'; x.lineWidth = 2;
      for (let i = 0; i < w; i += 32) {
        x.beginPath(); x.moveTo(i, 0); x.lineTo(i, h); x.stroke();
        x.beginPath(); x.moveTo(0, i); x.lineTo(w, i); x.stroke();
      }
      x.strokeStyle = 'rgba(56,189,248,.22)'; x.lineWidth = 3;
      x.beginPath(); x.arc(w / 2, h / 2, w * .42, 0, Math.PI * 2); x.stroke();
      x.fillStyle = '#222936';
      x.fillRect(w * .43, 0, w * .14, h);
    }, false);
    const deckFloor = new THREE.Mesh(
      new THREE.CircleGeometry(rBot + .02, 32),
      new THREE.MeshStandardMaterial({ map: deckTex, roughness: .76, metalness: .22 })
    );
    deckFloor.rotation.x = -Math.PI / 2;
    deckFloor.position.y = 0;
    starshipCabin.add(deckFloor);

    for (const ax of [-.42, .42]) {
      const aisleStrip = new THREE.Mesh(new THREE.BoxGeometry(.035, .015, 4.6), cabinCyanLed);
      aisleStrip.position.set(ax, .01, -.35);
      starshipCabin.add(aisleStrip);
    }

    // 3. Acoustic ceiling dome + crisp cool-white overhead cabin LED ring!
    const ceiling = new THREE.Mesh(new THREE.CircleGeometry(rTop + .02, 32), cabinAcousticMat);
    ceiling.rotation.x = Math.PI / 2;
    ceiling.position.y = cabH;
    starshipCabin.add(ceiling);

    const overheadLedRing = new THREE.Mesh(new THREE.TorusGeometry(2.68, .065, 8, 36), cabinLedMat);
    overheadLedRing.rotation.x = Math.PI / 2;
    overheadLedRing.position.y = cabH - .05;
    starshipCabin.add(overheadLedRing);

    const innerLedRing = new THREE.Mesh(new THREE.TorusGeometry(1.18, .04, 8, 28), cabinCyanLed);
    innerLedRing.rotation.x = Math.PI / 2;
    innerLedRing.position.y = cabH - .04;
    starshipCabin.add(innerLedRing);

    // 4. Sleek SpaceX dark-titanium window mullions & curved sill/header rails framing the -55°..+55° panoramic viewport!
    const mullionAngles = [-winHalf, -winHalf * 0.5, winHalf * 0.5, winHalf];
    const mullH = winY1 - winY0 + .10;
    const mullYMid = (winY0 + winY1) / 2;
    const mullR = rAtY(mullYMid) - .04;
    const slopeTilt = Math.atan2(rAtY(winY0) - rAtY(winY1), winY1 - winY0);
    for (const ang of mullionAngles) {
      const mG = new THREE.Group();
      mG.position.set(Math.sin(ang) * mullR, mullYMid, Math.cos(ang) * mullR);
      mG.rotation.y = ang;
      const post = new THREE.Mesh(new THREE.BoxGeometry(.13, mullH, .14), cabinDarkMat);
      post.rotation.x = -slopeTilt;
      mG.add(post);
      const innerStrip = new THREE.Mesh(new THREE.BoxGeometry(.04, mullH - .06, .04), cabinTrimMat);
      innerStrip.rotation.x = -slopeTilt;
      innerStrip.position.z = -.065;
      mG.add(innerStrip);
      starshipCabin.add(mG);
    }
    // Curved lower viewport sill & upper viewport header titanium frame arcs spanning -55°..+55°
    const arcSegs = 12;
    for (const [ry, radY] of [[winY0, rAtY(winY0) - .04], [winY1, rAtY(winY1) - .04]]) {
      for (let i = 0; i < arcSegs; i++) {
        const a0 = -winHalf + (i / arcSegs) * (winHalf * 2);
        const a1 = -winHalf + ((i + 1) / arcSegs) * (winHalf * 2);
        const am = (a0 + a1) / 2;
        const segLen = 2 * radY * Math.sin((a1 - a0) / 2) + .04;
        const bar = new THREE.Mesh(new THREE.BoxGeometry(segLen, .13, .16), cabinDarkMat);
        bar.position.set(Math.sin(am) * radY, ry, Math.cos(am) * radY);
        bar.rotation.y = am;
        starshipCabin.add(bar);
      }
    }

    // 5. Rear Pressurized Crew Access Hatch on aft bulkhead (-Z) + acoustic side structural ribs
    const aftHatchG = new THREE.Group();
    aftHatchG.position.set(0, 1.35, -(rBot - .16));
    const ahBezel = new THREE.Mesh(new THREE.BoxGeometry(1.36, 2.08, .14), cabinDarkMat);
    aftHatchG.add(ahBezel);
    const ahDoor = new THREE.Mesh(new THREE.BoxGeometry(1.12, 1.84, .18), cabinSeatWhite);
    aftHatchG.add(ahDoor);
    const ahSealBar = new THREE.Mesh(new THREE.BoxGeometry(.88, .12, .20), new THREE.MeshBasicMaterial({ color: 0x4ade80 }));
    ahSealBar.position.set(0, .76, .01); aftHatchG.add(ahSealBar);
    const ahWheel = new THREE.Mesh(new THREE.TorusGeometry(.18, .028, 8, 16), cabinTrimMat);
    ahWheel.position.set(0, .05, .11); aftHatchG.add(ahWheel);
    starshipCabin.add(aftHatchG);

    // 6. Four contoured white-and-charcoal SpaceX astronaut seats facing forward/upward (+Z) toward the panoramic viewport!
    const buildSpaceXSeat = () => {
      const sg = new THREE.Group();
      // Pedestal mount & structural foot base
      const base = new THREE.Mesh(new THREE.BoxGeometry(.56, .10, .64), cabinDarkMat);
      base.position.set(0, .05, 0); sg.add(base);
      const ped = new THREE.Mesh(new THREE.CylinderGeometry(.14, .18, .38, 10), cabinDarkMat);
      ped.position.set(0, .24, -.06); sg.add(ped);
      // Reclined contoured bucket assembly (tilted slightly upward for launch G-loads!)
      const bucket = new THREE.Group();
      bucket.position.set(0, .48, 0);
      bucket.rotation.x = -.30;
      const panShell = new THREE.Mesh(new THREE.BoxGeometry(.64, .11, .58), cabinSeatWhite);
      panShell.position.set(0, 0, .14); bucket.add(panShell);
      const panCush = new THREE.Mesh(new THREE.BoxGeometry(.54, .09, .50), cabinSeatPad);
      panCush.position.set(0, .06, .16); bucket.add(panCush);
      const backShell = new THREE.Mesh(new THREE.BoxGeometry(.62, .92, .12), cabinSeatWhite);
      backShell.position.set(0, .44, -.16); bucket.add(backShell);
      const backPad = new THREE.Mesh(new THREE.BoxGeometry(.48, .76, .08), cabinSeatPad);
      backPad.position.set(0, .44, -.09); bucket.add(backPad);
      const headHalo = new THREE.Mesh(new THREE.BoxGeometry(.42, .28, .13), cabinSeatWhite);
      headHalo.position.set(0, 1.02, -.15); bucket.add(headHalo);
      const headPad = new THREE.Mesh(new THREE.BoxGeometry(.32, .20, .08), cabinSeatPad);
      headPad.position.set(0, 1.02, -.08); bucket.add(headPad);
      // Contoured side bolsters, armrests & twin white 5-point SpaceX shoulder harness straps
      for (const sx of [-1, 1]) {
        const bolster = new THREE.Mesh(new THREE.BoxGeometry(.10, .74, .22), cabinSeatWhite);
        bolster.position.set(sx * .32, .42, -.06); bucket.add(bolster);
        const arm = new THREE.Mesh(new THREE.BoxGeometry(.09, .08, .44), cabinDarkMat);
        arm.position.set(sx * .34, .22, .16); bucket.add(arm);
        const strap = new THREE.Mesh(new THREE.BoxGeometry(.055, .64, .04), cabinSeatWhite);
        strap.position.set(sx * .13, .54, -.04); bucket.add(strap);
      }
      sg.add(bucket);
      return sg;
    };
    for (const [sx, sz] of [[-.96, .58], [.96, .58], [-1.34, -1.24], [1.34, -1.24]]) {
      const seat = buildSpaceXSeat();
      seat.position.set(sx, 0, sz);
      starshipCabin.add(seat);
    }

    // 7. Illuminated Curved Starship Flight Deck Touchscreen Console ('STARSHIP S34 · CREW DECK · 33 RAPTORS ARMED')
    const consoleG = new THREE.Group();
    consoleG.position.set(0, 0, 2.38);
    // Sleek twin cantilevered dark-carbon console support stanchions
    for (const cx of [-.88, .88]) {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(.16, .92, .28), cabinDarkMat);
      leg.position.set(cx, .46, .18); leg.rotation.x = .26; consoleG.add(leg);
    }
    const dashBeam = new THREE.Mesh(new THREE.BoxGeometry(3.15, .14, .34), cabinDarkMat);
    dashBeam.position.set(0, .86, .06); consoleG.add(dashBeam);
    const dashGlow = new THREE.Mesh(new THREE.BoxGeometry(2.85, .035, .05), cabinCyanLed);
    dashGlow.position.set(0, .80, -.12); consoleG.add(dashGlow);

    // Center Main Flight Director Touchscreen Display
    const mainScrTex = canvasTex(1024, 384, (x, w, h) => {
      x.fillStyle = '#040912'; x.fillRect(0, 0, w, h);
      x.strokeStyle = '#38bdf8'; x.lineWidth = 6; x.strokeRect(6, 6, w - 12, h - 12);
      x.fillStyle = 'rgba(56,189,248,.16)'; x.fillRect(10, 10, w - 20, 56);
      x.fillStyle = '#f8fafc'; x.font = '900 30px "Helvetica Neue", Arial, sans-serif'; x.textAlign = 'center';
      x.fillText('STARSHIP S34  ·  CREW DECK  ·  33 RAPTORS ARMED', w / 2, 48);
      // Left telemetry block
      x.textAlign = 'left'; x.fillStyle = '#7dd3fc'; x.font = '800 22px monospace';
      x.fillText('CABIN PRESS : 101.3 kPa', 34, 118);
      x.fillText('O2 / N2 MIX : 21% / 79%', 34, 156);
      x.fillStyle = '#4ade80';
      x.fillText('HATCH SEAL  : LOCKED · GO', 34, 194);
      x.fillText('TOWER 1 CAA : STANDING BY', 34, 232);
      // Center orbital trajectory arc graphic
      x.strokeStyle = 'rgba(148,163,184,.35)'; x.lineWidth = 3;
      x.beginPath(); x.arc(w / 2, 320, 145, Math.PI * 1.12, Math.PI * 1.88); x.stroke();
      x.strokeStyle = '#38bdf8'; x.lineWidth = 5;
      x.beginPath(); x.arc(w / 2, 320, 145, Math.PI * 1.12, Math.PI * 1.48); x.stroke();
      x.fillStyle = '#ffffff';
      x.beginPath(); x.arc(w / 2 - 22, 178, 8, 0, Math.PI * 2); x.fill();
      x.textAlign = 'center'; x.fillStyle = '#e2e8f0'; x.font = '800 20px monospace';
      x.fillText('ORBITAL TRAJECTORY · PAD A', w / 2, 338);
      // Right propulsion & vehicle block
      x.textAlign = 'right'; x.fillStyle = '#7dd3fc'; x.font = '800 22px monospace';
      x.fillText('LOX  99.4%  [■■■■■]', w - 34, 118);
      x.fillText('CH4  99.2%  [■■■■■]', w - 34, 156);
      x.fillStyle = '#4ade80';
      x.fillText('B14 + S34 : ALL SYS GO', w - 34, 194);
      x.fillText('FLIGHT DIR : AUTO READY', w - 34, 232);
    }, false, 2);

    // Side Wing Glass-Cockpit Touchscreen (33-Raptor Engine Matrix & Vehicle Attitude)
    const sideScrTex = canvasTex(512, 320, (x, w, h) => {
      x.fillStyle = '#050b15'; x.fillRect(0, 0, w, h);
      x.strokeStyle = '#38bdf8'; x.lineWidth = 5; x.strokeRect(5, 5, w - 10, h - 10);
      x.fillStyle = '#7dd3fc'; x.font = '800 24px monospace'; x.textAlign = 'center';
      x.fillText('PROPULSION · 33 RAPTORS', w / 2, 42);
      // Crisp 33-Raptor circular cluster schematic
      const cx = w * .34, cy = h * .58;
      x.strokeStyle = 'rgba(255,255,255,.25)'; x.lineWidth = 2;
      x.beginPath(); x.arc(cx, cy, 86, 0, Math.PI * 2); x.stroke();
      const drawRing = (cnt, rad, dotR) => {
        for (let i = 0; i < cnt; i++) {
          const a = (i / cnt) * Math.PI * 2;
          x.fillStyle = '#4ade80';
          x.beginPath(); x.arc(cx + Math.cos(a) * rad, cy + Math.sin(a) * rad, dotR, 0, Math.PI * 2); x.fill();
        }
      };
      drawRing(3, 16, 6); drawRing(10, 42, 6); drawRing(20, 72, 6);
      x.textAlign = 'left'; x.fillStyle = '#f8fafc'; x.font = '800 22px monospace';
      x.fillText('RVAC : 3 GO', w * .62, 128);
      x.fillText('SL   : 3 GO', w * .62, 168);
      x.fillStyle = '#4ade80';
      x.fillText('IGN  : ARMED', w * .62, 212);
      x.fillStyle = '#7dd3fc';
      x.fillText('G-LD : 1.0 G', w * .62, 254);
    }, false, 2);

    const addConsoleScreen = (px, pz, rotY, sw, sh, tex) => {
      const sg = new THREE.Group();
      sg.position.set(px, 1.12, pz);
      sg.rotation.y = rotY;
      sg.rotation.x = .38; // Angled ergonomically back toward crew facing +Z!
      const bezel = new THREE.Mesh(new THREE.BoxGeometry(sw + .08, sh + .08, .05), cabinDarkMat);
      sg.add(bezel);
      const face = new THREE.Mesh(new THREE.PlaneGeometry(sw, sh), new THREE.MeshBasicMaterial({ map: tex }));
      face.rotation.y = Math.PI; // Face -Z toward seated astronauts!
      face.position.z = -.028;
      sg.add(face);
      consoleG.add(sg);
    };
    addConsoleScreen(0, .06, 0, 1.48, .54, mainScrTex);
    addConsoleScreen(-1.24, -.16, -.38, .92, .50, sideScrTex);
    addConsoleScreen(1.24, -.16, .38, .92, .50, sideScrTex);
    starshipCabin.add(consoleG);

    // Subtle interior cool-white cabin fill light (automatically off when starshipCabin.visible = false!)
    const cabinLight = new THREE.PointLight(0xdcf4ff, 18, 12, 1.4);
    cabinLight.position.set(0, 2.85, .25);
    starshipCabin.add(cabinLight);
  }
  ship.add(starshipCabin);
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

  // Layer A: Pressurized Upward Steel-Plate Water Jets (24 frothy fountains shooting straight up under OLM A + foaming apron splash ring!)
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
  const delugeCurtain = new THREE.Mesh(
    new THREE.CylinderGeometry(9.6, 15.8, OLM_H - 1.5, 28, 1, true),
    new THREE.MeshBasicMaterial({ map: delugeWaterTex, color: 0xecfbff, transparent: true, opacity: .72, side: THREE.DoubleSide, depthWrite: false, fog: false })
  );
  delugeCurtain.position.y = OLM_H / 2 - .4;
  delugeJets.add(delugeCurtain);
  const delugePool = new THREE.Mesh(
    new THREE.RingGeometry(4.0, 26.5, 36),
    new THREE.MeshBasicMaterial({ color: 0xdff6ff, transparent: true, opacity: .52, side: THREE.DoubleSide, depthWrite: false })
  );
  delugePool.rotation.x = -Math.PI / 2; delugePool.position.y = .46;
  delugeJets.add(delugePool);
  delugeJets.visible = false;
  padG.add(delugeJets);

  // Layer B: 64 Animated Volumetric Radial Water-Deluge Steam & Blast Cloud Billows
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
    const beam = new THREE.Mesh(new THREE.ConeGeometry(16, 78, 12, 1, true), beamConeMat);
    beam.position.set(fx * .42, 54, -fy * .42);
    beam.lookAt(0, 120, 0);
    beam.rotateX(Math.PI / 2);
    beam.visible = false;
    padG.add(beam); nightBeams.push(beam);
  }
  const padNightLight = new THREE.PointLight(0xfff0d4, 0, 185, 1.2);
  padNightLight.position.set(-18, 42, 22); padG.add(padNightLight);
  root.add(padG);

  // =========================================================================
  // 2. PAD B — REAL 2025-2026 SECOND 146 m MECHAZILLA TOWER + FLAME TRENCH + BOOSTER B15!
  // =========================================================================
  const tB = buildMechazillaTower(THREE, mats, extMats, padDirA, padDistA, 96, .44, beacons, false);
  tB.towerG.position.set(...P(TOWER_B.x, TOWER_B.y, 0));
  root.add(tB.towerG);
  const padBG = new THREE.Group();
  padBG.position.set(...P(OLM_B.x, OLM_B.y, 0));
  const apronB = new THREE.Mesh(new THREE.CylinderGeometry(36, 38, .38, 28), mats.concreteMat);
  apronB.position.y = .18; padBG.add(apronB);

  // Massive concrete flame-trench walls + tapered exhaust wing-walls + dark scorched steel inner trench liner
  for (const sgn of [-1, 1]) {
    const wall = new THREE.Mesh(new THREE.BoxGeometry(28, 16.2, 5.4), mats.concreteMat);
    wall.position.set(0, 8.1, sgn * 9.8); padBG.add(wall);
    // Dark scorched steel trench wall liner plates facing the exhaust channel
    const wallLiner = new THREE.Mesh(new THREE.BoxGeometry(27.8, 10.6, .35), extMats.trenchLinerMat);
    wallLiner.position.set(0, 5.5, sgn * 7.05); padBG.add(wallLiner);
    // Angled concrete trench exit wing-walls flaring out at both ±X exhaust mouths
    for (const ex of [-1, 1]) {
      const wing = new THREE.Mesh(new THREE.BoxGeometry(9.5, 6.2, 2.4), mats.concreteMat);
      wing.position.set(ex * 18.0, 3.1, sgn * 10.6);
      wing.rotation.y = ex * sgn * .22; padBG.add(wing);
    }
  }
  // Massive dual-sloped angled concrete flame-trench deflector ramp + armored scorched steel deflector cladding!
  const rampShape = new THREE.Shape();
  rampShape.moveTo(-12.8, 0);
  rampShape.lineTo(0, 8.6);
  rampShape.lineTo(12.8, 0);
  rampShape.closePath();
  const rampGeo = new THREE.ExtrudeGeometry(rampShape, { depth: 13.6, bevelEnabled: false });
  rampGeo.translate(0, 0, -6.8);
  const rampConcrete = new THREE.Mesh(rampGeo, mats.concreteMat);
  rampConcrete.position.y = .35; padBG.add(rampConcrete);
  // Scorched steel blast deflector plates cladding both angled ramp faces + central armored spine ridge
  const slopeLen = Math.hypot(12.8, 8.6), slopeAng = Math.atan2(8.6, 12.8);
  const rampCladGeo = new THREE.BoxGeometry(slopeLen, .38, 13.7);
  for (const sgn of [-1, 1]) {
    const clad = new THREE.Mesh(rampCladGeo, extMats.trenchLinerMat);
    clad.position.set(sgn * 6.4, 4.72, 0);
    clad.rotation.z = -sgn * slopeAng; padBG.add(clad);
  }
  const spineCap = new THREE.Mesh(new THREE.CylinderGeometry(.68, .68, 13.8, 10), mats.darkSteel);
  spineCap.rotation.x = Math.PI / 2; spineCap.position.set(0, 8.92, 0); padBG.add(spineCap);
  // Dark scorched steel trench exhaust floor slab running out both ±X exits
  const trenchFloor = new THREE.Mesh(new THREE.BoxGeometry(50, .14, 14.2), extMats.trenchLinerMat);
  trenchFloor.position.set(0, .42, 0); padBG.add(trenchFloor);

  // Twin yellow/black hazard edging stripes flanking BOTH the ground flame-trench exhaust apron AND the upper launch deck edges
  const hazStripTex = hazTex.clone();
  hazStripTex.needsUpdate = true;
  hazStripTex.repeat.set(14, 1);
  const hazStripMat = new THREE.MeshBasicMaterial({ map: hazStripTex });
  for (const sgn of [-1, 1]) {
    const groundStrip = new THREE.Mesh(new THREE.BoxGeometry(48, .08, .85), hazStripMat);
    groundStrip.position.set(0, .44, sgn * 7.55); padBG.add(groundStrip);
    const deckStrip = new THREE.Mesh(new THREE.BoxGeometry(26.2, .12, .72), hazStripMat);
    deckStrip.position.set(0, 17.24, sgn * 11.75); padBG.add(deckStrip);
  }

  // Heavy steel support trusses, transverse girders, diagonal wall knee-braces & perimeter handrails under/around Pad B launch table
  const pbGirderGeo = new THREE.BoxGeometry(.85, 1.55, 14.6);
  const pbBraceGeo = new THREE.BoxGeometry(.55, 6.2, .65);
  for (const gx of [-11.5, -7.2, 7.2, 11.5]) {
    const girder = new THREE.Mesh(pbGirderGeo, mats.darkSteel);
    girder.position.set(gx, 15.1, 0); padBG.add(girder);
    for (const sgn of [-1, 1]) {
      const brace = new THREE.Mesh(pbBraceGeo, mats.towerSteel);
      brace.position.set(gx, 12.8, sgn * 5.6);
      brace.rotation.x = -sgn * .58; padBG.add(brace);
    }
  }
  for (const sgn of [-1, 1]) {
    for (const bx of [-12, -4, 4, 12]) {
      const colButt = new THREE.Mesh(new THREE.BoxGeometry(.85, 16.0, .85), mats.darkSteel);
      colButt.position.set(bx, 8.0, sgn * 12.6); padBG.add(colButt);
    }
    // Yellow perimeter safety handrail on Pad B launch deck
    const pbRail = new THREE.Mesh(new THREE.BoxGeometry(26.0, .09, .09), mats.yellowMat);
    pbRail.position.set(0, 18.3, sgn * 11.9); padBG.add(pbRail);
  }
  // True 2026 Pad B Quadratic (Square) Open-Center Launch Table directly above the actively water-cooled flame trench!
  const sqShape = new THREE.Shape();
  sqShape.moveTo(-13, -12); sqShape.lineTo(13, -12); sqShape.lineTo(13, 12); sqShape.lineTo(-13, 12); sqShape.closePath();
  const sqHole = new THREE.Path();
  sqHole.absarc(0, 0, 5.4, 0, Math.PI * 2, true);
  sqShape.holes.push(sqHole);
  const sqDeckGeo = new THREE.ExtrudeGeometry(sqShape, { depth: 1.6, bevelEnabled: false });
  sqDeckGeo.rotateX(-Math.PI / 2);
  const padBDeck = new THREE.Mesh(sqDeckGeo, mats.darkSteel);
  padBDeck.position.y = 16.0; padBG.add(padBDeck);
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2;
    const clB = new THREE.Mesh(new THREE.BoxGeometry(.7, 1.15, .9), mats.towerSteel);
    clB.position.set(Math.cos(a) * 5.9, 18.05, Math.sin(a) * 5.9);
    clB.rotation.y = -a; padBG.add(clB);
  }
  const boosterB = buildSuperHeavy(THREE, mats.steelMat, mats.darkSteel, mats.blackMat, true);
  boosterB.position.y = 17.6;
  padBG.add(boosterB);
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
  // Pad B 4 Vertical LOX/CH4 Cryo Tanks (with top domes, plinths, stencils) + Elevated Cryogenic Feed Piping connecting directly to OLM B!
  const pbTankGeo = new THREE.CylinderGeometry(3.2, 3.2, 21, 14);
  const pbDomeGeo = new THREE.SphereGeometry(3.2, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2);
  const pbLblGeo = new THREE.CylinderGeometry(3.24, 3.24, 2.8, 18, 1, true, -.65, 1.3);
  for (let i = 0; i < 4; i++) {
    const tx = -28 - i * 8, tz = -14;
    const tk = new THREE.Mesh(pbTankGeo, mats.whiteTankMat);
    tk.position.set(tx, 10.5, tz); padBG.add(tk);
    const td = new THREE.Mesh(pbDomeGeo, mats.whiteTankMat);
    td.position.set(tx, 21.0, tz); padBG.add(td);
    const lblMat = i < 2 ? extMats.loxWhiteMat : extMats.ch4WhiteMat;
    const lbl = new THREE.Mesh(pbLblGeo, lblMat);
    lbl.position.set(tx, 14.2, tz); padBG.add(lbl);
    // Tank-to-header cryogenic feeder drop pipe
    const drop = new THREE.Mesh(new THREE.CylinderGeometry(.32, .32, 4.4, 8), extMats.frostPipeMat);
    drop.rotation.x = Math.PI / 2; drop.position.set(tx, 3.6, -12.0); padBG.add(drop);
  }
  // Twin insulated LOX & CH4 cryogenic feed manifold pipes running from Pad B tanks across the apron and up into OLM B's launch table
  for (const [py, pr] of [[3.8, .42], [2.8, .36]]) {
    const run = new THREE.Mesh(new THREE.CylinderGeometry(pr, pr, 40.5, 10), extMats.frostPipeMat);
    run.rotation.z = Math.PI / 2; run.position.set(-32.8, py, -10.2); padBG.add(run);
    // Vertical riser climbing OLM B's north concrete trench wall up into the launch table deck
    const climb = new THREE.Mesh(new THREE.CylinderGeometry(pr, pr, 16.6 - py, 10), extMats.frostPipeMat);
    climb.position.set(-12.6, py + (16.6 - py) / 2, -10.2); padBG.add(climb);
    const intoDeck = new THREE.Mesh(new THREE.CylinderGeometry(pr, pr, 3.2, 10), extMats.frostPipeMat);
    intoDeck.rotation.z = Math.PI / 2; intoDeck.position.set(-11.2, 16.4, -10.2); padBG.add(intoDeck);
  }
  for (let px = -50; px <= -15; px += 7) {
    const rackPost = new THREE.Mesh(new THREE.BoxGeometry(.36, 4.6, .36), mats.darkSteel);
    rackPost.position.set(px, 2.3, -10.2); padBG.add(rackPost);
  }
  const padBCrane = buildLatticeCrane(THREE, mats.darkSteel, std(0x2e3b48, .5, .3), mats.blackMat, 96, 28, .22, .62);
  padBCrane.position.set(22, 0, -24); padBCrane.rotation.y = .65; padBG.add(padBCrane);
  root.add(padBG);

  // =========================================================================
  // 3. ULTRA-ACCURATE 2026 ORBITAL CRYOGENIC TANK FARM (GSE 1-8 + 10 BULLET TANKS + FLARE!)
  // =========================================================================
  const farmG = new THREE.Group();
  farmG.position.set(...P(-40, 46, 0));
  const bermW = new THREE.Mesh(new THREE.BoxGeometry(58, 2.2, 1.0), mats.concreteMat);
  bermW.position.set(4, 1.1, 20); farmG.add(bermW);

  // 7 vertical cryo silos with crisp LOX/CH4/LN2 stencil bands, vertical steel caged ladders, top grated catwalks & yellow safety handrails!
  const vTanks = [
    [-16, -6, 3.8, 24, mats.whiteTankMat, extMats.loxWhiteMat],
    [-7.5, -8, 3.8, 24, mats.whiteTankMat, extMats.loxWhiteMat],
    [1, -6, 3.8, 26, mats.whiteTankMat, extMats.loxWhiteMat],
    [-12, 5, 3.6, 22, mats.whiteTankMat, extMats.ch4WhiteMat],
    [10, -2, 2.3, 26, mats.greyTankMat, extMats.ln2DarkMat],
    [15, -6, 2.9, 18, mats.greyTankMat, extMats.ch4DarkMat],
    [21, -7, 2.9, 18, mats.greyTankMat, extMats.ln2DarkMat],
  ];
  const rungGeo = new THREE.BoxGeometry(.52, .06, .06);
  const cageHoopGeo = new THREE.TorusGeometry(.42, .035, 6, 12);
  const catPostGeo = new THREE.BoxGeometry(.07, 1.15, .07);
  for (const [tx, ty, tr, th, tm, lblMat] of vTanks) {
    const tz = -ty;
    const cy = new THREE.Mesh(new THREE.CylinderGeometry(tr, tr, th, 16), tm);
    cy.position.set(tx, th / 2, tz); farmG.add(cy);
    const dome = new THREE.Mesh(new THREE.SphereGeometry(tr, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2), tm);
    dome.position.set(tx, th, tz); farmG.add(dome);
    const cond = new THREE.Mesh(new THREE.CylinderGeometry(.16, .16, th * .85, 6), mats.darkSteel);
    cond.position.set(tx, th * .45, tz + tr + .14); farmG.add(cond);
    // Crisp stenciled LOX / CH4 / LN2 wrap decal on front & back faces of every silo
    const wrapGeo = new THREE.CylinderGeometry(tr + .045, tr + .045, Math.min(3.0, tr * .85), 20, 1, true, -.62, 1.24);
    for (const rotY of [0, Math.PI]) {
      const lbl = new THREE.Mesh(wrapGeo, lblMat);
      lbl.position.set(tx, th * .62, tz); lbl.rotation.y = rotY; farmG.add(lbl);
    }
    // Authentic vertical steel caged ladder climbing the silo front-right flank
    const ladX = tx + tr * .55, ladZ = tz + tr * .88 + .25;
    for (const dx of [-.24, .24]) {
      const rail = new THREE.Mesh(new THREE.BoxGeometry(.07, th + .9, .07), mats.darkSteel);
      rail.position.set(ladX + dx, (th + .9) / 2, ladZ); farmG.add(rail);
    }
    for (let ly = 1.0; ly < th; ly += 1.25) {
      const rung = new THREE.Mesh(rungGeo, mats.darkSteel);
      rung.position.set(ladX, ly, ladZ); farmG.add(rung);
    }
    for (let cyH = 3.2; cyH < th; cyH += 2.6) {
      const hoop = new THREE.Mesh(cageHoopGeo, mats.darkSteel);
      hoop.rotation.x = Math.PI / 2;
      hoop.position.set(ladX, cyH, ladZ + .34); farmG.add(hoop);
    }
    // Top perimeter steel-grate catwalk ring + yellow double handrails + stanchions
    const catDeck = new THREE.Mesh(new THREE.RingGeometry(tr - .05, tr + .85, 24), extMats.grateMat);
    catDeck.rotation.x = -Math.PI / 2; catDeck.position.set(tx, th - .04, tz); farmG.add(catDeck);
    for (const ry of [.56, 1.12]) {
      const hRing = new THREE.Mesh(new THREE.TorusGeometry(tr + .82, .05, 6, 24), mats.yellowMat);
      hRing.rotation.x = Math.PI / 2; hRing.position.set(tx, th + ry, tz); farmG.add(hRing);
    }
    for (let k = 0; k < 8; k++) {
      const ka = (k / 8) * Math.PI * 2;
      const st = new THREE.Mesh(catPostGeo, mats.yellowMat);
      st.position.set(tx + Math.cos(ka) * (tr + .82), th + .58, tz + Math.sin(ka) * (tr + .82)); farmG.add(st);
    }
  }
  // Interconnecting overhead steel-grate walkway bridges with yellow handrails spanning between neighboring cryo silos
  const addWalkwayBridge = (x0, y0, z0, x1, y1, z1) => {
    const dx = x1 - x0, dy = y1 - y0, dz = z1 - z0;
    const len = Math.hypot(dx, dy, dz);
    const brG = new THREE.Group();
    brG.position.set((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
    brG.rotation.y = -Math.atan2(dz, dx);
    brG.rotation.z = Math.atan2(dy, Math.hypot(dx, dz));
    const deck = new THREE.Mesh(new THREE.BoxGeometry(len, .18, 1.18), extMats.grateMat);
    brG.add(deck);
    for (const sz of [-.56, .56]) {
      const beam = new THREE.Mesh(new THREE.BoxGeometry(len, .32, .09), mats.darkSteel);
      beam.position.set(0, -.12, sz); brG.add(beam);
      for (const ry of [.56, 1.12]) {
        const rail = new THREE.Mesh(new THREE.BoxGeometry(len, .07, .07), mats.yellowMat);
        rail.position.set(0, ry, sz); brG.add(rail);
      }
      for (let px = -len / 2 + 1.0; px <= len / 2 - 1.0; px += 2.2) {
        const post = new THREE.Mesh(catPostGeo, mats.yellowMat);
        post.position.set(px, .58, sz); brG.add(post);
      }
    }
    farmG.add(brG);
  };
  addWalkwayBridge(-16, 24.0, 6, -7.5, 24.0, 8);
  addWalkwayBridge(-7.5, 24.0, 8, 1, 25.8, 6);
  addWalkwayBridge(-16, 22.0, 6, -12, 22.0, -5);
  addWalkwayBridge(15, 18.0, 6, 21, 18.0, 7);
  addWalkwayBridge(10, 18.0, 2, 15, 18.0, 6);

  // 10 Horizontal White Cryogenic Bullet Tanks with concrete saddle cradle piers, steel anchor straps, rear caps & stenciled LOX/CH4/LN2 labels!
  const bulletGeo = new THREE.CylinderGeometry(2.1, 2.1, 22, 14);
  const bulletCapGeo = new THREE.SphereGeometry(2.1, 10, 8);
  const saddleBaseGeo = new THREE.BoxGeometry(3.8, 1.15, .95);
  const saddleCheekGeo = new THREE.BoxGeometry(.72, 1.1, .95);
  const strapGeo = new THREE.TorusGeometry(2.13, .065, 6, 18);
  const bulletPlacardGeo = new THREE.BoxGeometry(1.5, .74, .08);
  const bulletBracketGeo = new THREE.BoxGeometry(.36, .22, .45);
  const bulletTopSleeveGeo = new THREE.CylinderGeometry(2.14, 2.14, 1.15, 16, 1, true, Math.PI - .52, 1.04);
  for (let i = 0; i < 10; i++) {
    const bx = -20 + i * 5.1;
    const bt = new THREE.Mesh(bulletGeo, mats.whiteTankMat);
    bt.rotation.x = Math.PI / 2; bt.position.set(bx, 2.8, 28); farmG.add(bt);
    const capF = new THREE.Mesh(bulletCapGeo, mats.whiteTankMat);
    capF.position.set(bx, 2.8, 39); farmG.add(capF);
    const capR = new THREE.Mesh(bulletCapGeo, mats.whiteTankMat);
    capR.position.set(bx, 2.8, 17); farmG.add(capR);
    // 3 Concrete saddle cradle piers + raised side cheeks + dark steel expansion straps under EVERY bullet tank
    for (const sz of [20.5, 28.0, 35.5]) {
      const pier = new THREE.Mesh(saddleBaseGeo, mats.concreteMat);
      pier.position.set(bx, .58, sz); farmG.add(pier);
      for (const sx of [-1.55, 1.55]) {
        const cheek = new THREE.Mesh(saddleCheekGeo, mats.concreteMat);
        cheek.position.set(bx + sx, 1.38, sz); farmG.add(cheek);
      }
      const strap = new THREE.Mesh(strapGeo, mats.darkSteel);
      strap.position.set(bx, 2.8, sz); farmG.add(strap);
    }
    // Crisp stenciled LOX / CH4 / LN2 placard on the front nose (steel-bracketed) & curved barrel top of each bullet tank
    const bMat = i < 5 ? extMats.loxWhiteMat : i < 8 ? extMats.ch4WhiteMat : extMats.ln2WhiteMat;
    const placardFront = new THREE.Mesh(bulletPlacardGeo, bMat);
    placardFront.position.set(bx, 2.85, 41.18); farmG.add(placardFront);
    const bracketFront = new THREE.Mesh(bulletBracketGeo, mats.darkSteel);
    bracketFront.position.set(bx, 2.85, 40.96); farmG.add(bracketFront);
    const sleeveTop = new THREE.Mesh(bulletTopSleeveGeo, bMat);
    sleeveTop.rotation.x = Math.PI / 2;
    sleeveTop.position.set(bx, 2.8, 31.8); farmG.add(sleeveTop);
    // Frosted cryogenic nozzle drop tying each bullet tank into the front manifold header
    const bDrop = new THREE.Mesh(new THREE.CylinderGeometry(.24, .24, 2.6, 8), extMats.frostPipeMat);
    bDrop.rotation.x = Math.PI / 2; bDrop.position.set(bx, 1.85, 16.4); farmG.add(bDrop);
  }

  // 2026 Orbital Tank Farm Expansion (verified from 2026 Satellite Zoom 19):
  // A) 2 Giant-Diameter Horizontal White Cryo Tanks (r = 2.6, len = 16) on concrete saddle piers directly east of the main 10-pack!
  const giantTankGeo = new THREE.CylinderGeometry(2.6, 2.6, 16, 16);
  const giantCapGeo = new THREE.SphereGeometry(2.6, 12, 8);
  const giantSaddleGeo = new THREE.BoxGeometry(4.8, 1.25, 1.15);
  const giantCheekGeo = new THREE.BoxGeometry(.85, 1.35, 1.15);
  const giantStrapGeo = new THREE.TorusGeometry(2.64, .075, 6, 20);
  const giantTopSleeveGeo = new THREE.CylinderGeometry(2.65, 2.65, 1.4, 16, 1, true, Math.PI - .50, 1.0);
  for (let i = 0; i < 2; i++) {
    const gx = 31.6 + i * 6.0, gz = 37.6, gy = 3.35;
    const gt = new THREE.Mesh(giantTankGeo, mats.whiteTankMat);
    gt.rotation.x = Math.PI / 2; gt.position.set(gx, gy, gz); farmG.add(gt);
    for (const sgn of [-1, 1]) {
      const cap = new THREE.Mesh(giantCapGeo, mats.whiteTankMat);
      cap.position.set(gx, gy, gz + sgn * 8.0); farmG.add(cap);
    }
    for (const sz of [gz - 5.6, gz, gz + 5.6]) {
      const pier = new THREE.Mesh(giantSaddleGeo, mats.concreteMat);
      pier.position.set(gx, .62, sz); farmG.add(pier);
      for (const sx of [-1.95, 1.95]) {
        const cheek = new THREE.Mesh(giantCheekGeo, mats.concreteMat);
        cheek.position.set(gx + sx, 1.62, sz); farmG.add(cheek);
      }
      const strap = new THREE.Mesh(giantStrapGeo, mats.darkSteel);
      strap.position.set(gx, gy, sz); farmG.add(strap);
    }
    const gMat = i === 0 ? extMats.loxWhiteMat : extMats.ch4WhiteMat;
    const gPlacard = new THREE.Mesh(bulletPlacardGeo, gMat);
    gPlacard.position.set(gx, gy + .05, gz + 10.68); farmG.add(gPlacard);
    const gSleeve = new THREE.Mesh(giantTopSleeveGeo, gMat);
    gSleeve.rotation.x = Math.PI / 2; gSleeve.position.set(gx, gy, gz + 2.5); farmG.add(gSleeve);
    // Frosted riser drop tying north nose into the overhead cryo branch rack
    const gRise = new THREE.Mesh(new THREE.CylinderGeometry(.28, .28, 5.2, 8), extMats.frostPipeMat);
    gRise.position.set(gx, gy + 2.5, gz - 10.75); farmG.add(gRise);
  }

  // B) 4-Pack of Long White Horizontal Cryogenic Bullets (r = 1.9, len = 20) on concrete saddle piers along the east Pad A -> Pad B cryo yard!
  const expBulletGeo = new THREE.CylinderGeometry(1.9, 1.9, 20, 14);
  const expCapGeo = new THREE.SphereGeometry(1.9, 10, 8);
  const expSaddleGeo = new THREE.BoxGeometry(3.4, 1.05, .90);
  const expCheekGeo = new THREE.BoxGeometry(.64, 1.02, .90);
  const expStrapGeo = new THREE.TorusGeometry(1.94, .06, 6, 18);
  const expTopSleeveGeo = new THREE.CylinderGeometry(1.95, 1.95, 1.1, 16, 1, true, Math.PI - .52, 1.04);
  for (let i = 0; i < 4; i++) {
    const ex = 102.5 + i * 4.8, ez = 8.0, ey = 2.6;
    const et = new THREE.Mesh(expBulletGeo, mats.whiteTankMat);
    et.rotation.x = Math.PI / 2; et.position.set(ex, ey, ez); farmG.add(et);
    for (const sgn of [-1, 1]) {
      const cap = new THREE.Mesh(expCapGeo, mats.whiteTankMat);
      cap.position.set(ex, ey, ez + sgn * 10.0); farmG.add(cap);
    }
    for (const sz of [ez - 7.0, ez, ez + 7.0]) {
      const pier = new THREE.Mesh(expSaddleGeo, mats.concreteMat);
      pier.position.set(ex, .52, sz); farmG.add(pier);
      for (const sx of [-1.42, 1.42]) {
        const cheek = new THREE.Mesh(expCheekGeo, mats.concreteMat);
        cheek.position.set(ex + sx, 1.28, sz); farmG.add(cheek);
      }
      const strap = new THREE.Mesh(expStrapGeo, mats.darkSteel);
      strap.position.set(ex, ey, sz); farmG.add(strap);
    }
    const eMat = i < 2 ? extMats.loxWhiteMat : extMats.ch4WhiteMat;
    const ePlacard = new THREE.Mesh(bulletPlacardGeo, eMat);
    ePlacard.position.set(ex, ey + .05, ez + 11.98); farmG.add(ePlacard);
    const eSleeve = new THREE.Mesh(expTopSleeveGeo, eMat);
    eSleeve.rotation.x = Math.PI / 2; eSleeve.position.set(ex, ey, ez + 3.0); farmG.add(eSleeve);
    // Vertical frosted cryogenic riser climbing into the east overhead pipe header rack
    const eRise = new THREE.Mesh(new THREE.CylinderGeometry(.24, .24, 5.1, 8), extMats.frostPipeMat);
    eRise.position.set(ex, ey + 2.45, ez - 12.6); farmG.add(eRise);
    const eStub = new THREE.Mesh(new THREE.CylinderGeometry(.24, .24, 1.6, 8), extMats.frostPipeMat);
    eStub.rotation.x = Math.PI / 2; eStub.position.set(ex, ey - .2, ez - 11.9); farmG.add(eStub);
  }

  // C) Long Dark-Steel Multi-Level Overhead Cryogenic Pipe Header Rack running parallel to the north edge of the bullet tanks toward OLM A & OLM B!
  const addOverheadPipeRack = (x0, x1, zPos, yLow, yHigh, bentXs) => {
    const span = x1 - x0, xm = (x0 + x1) / 2;
    const colGeo = new THREE.BoxGeometry(.34, yHigh + .65, .34);
    const crossGeo = new THREE.BoxGeometry(.38, .32, 2.35);
    const braceGeo = new THREE.BoxGeometry(.16, 2.25, .16);
    for (const bx of bentXs) {
      for (const dz of [-.95, .95]) {
        const col = new THREE.Mesh(colGeo, mats.darkSteel);
        col.position.set(bx, (yHigh + .65) / 2, zPos + dz); farmG.add(col);
      }
      for (const ty of [yLow - .28, yHigh - .28]) {
        const beam = new THREE.Mesh(crossGeo, mats.darkSteel);
        beam.position.set(bx, ty, zPos); farmG.add(beam);
      }
      for (const sgn of [-1, 1]) {
        const sw = new THREE.Mesh(braceGeo, mats.darkSteel);
        sw.position.set(bx, yLow - 1.25, zPos + sgn * .48);
        sw.rotation.x = sgn * .58; farmG.add(sw);
      }
    }
    // Longitudinal dark-steel stringer girders on both tiers
    const stringerGeo = new THREE.BoxGeometry(span, .30, .24);
    for (const ty of [yLow - .28, yHigh - .28]) {
      for (const dz of [-.95, .95]) {
        const str = new THREE.Mesh(stringerGeo, mats.darkSteel);
        str.position.set(xm, ty, zPos + dz); farmG.add(str);
      }
    }
    // Multi-level insulated cryogenic transfer header pipes (LOX, CH4, LN2 & high-pressure GN2)
    for (const [py, dz, rad, pMat] of [
      [yLow + .16, -.48, .36, mats.whiteTankMat],
      [yLow + .14, .48, .32, extMats.frostPipeMat],
      [yHigh + .14, -.52, .30, extMats.frostPipeMat],
      [yHigh + .12, .05, .24, mats.towerSteel],
      [yHigh + .14, .56, .28, mats.whiteTankMat],
    ]) {
      const pipe = new THREE.Mesh(new THREE.CylinderGeometry(rad, rad, span + .6, 10), pMat);
      pipe.rotation.z = Math.PI / 2; pipe.position.set(xm, py, zPos + dz); farmG.add(pipe);
    }
  };
  // West-to-OLM A multi-level rack running parallel to the north edge of the 10-pack (bridging cleanly above Pump House HVAC hoods!)
  addOverheadPipeRack(-22.5, 52.5, 15.5, 8.3, 9.7, [-22.0, -13.0, -4.0, 5.0, 25.0, 33.0, 41.5, 51.5]);
  // Vertical cryogenic header riser drops tying the 10-pack bullet header into the overhead rack
  for (const rx of [-18.0, -8.0, 2.0]) {
    const rPipe = new THREE.Mesh(new THREE.CylinderGeometry(.32, .32, 6.6, 8), extMats.frostPipeMat);
    rPipe.position.set(rx, 5.1, 15.2); farmG.add(rPipe);
  }
  // Overhead branch rack routing north-south along x = 34.6 (clear of floodlight at (38, 24)!) to tie the 2 giant tanks into the main rack
  for (const [py, dx, rad, pMat] of [[8.46, -.35, .32, mats.whiteTankMat], [8.46, .35, .30, extMats.frostPipeMat]]) {
    const brRun = new THREE.Mesh(new THREE.CylinderGeometry(rad, rad, 11.4, 8), pMat);
    brRun.rotation.x = Math.PI / 2; brRun.position.set(34.6 + dx, py, 21.1); farmG.add(brRun);
  }
  const giantTieBar = new THREE.Mesh(new THREE.CylinderGeometry(.28, .28, 6.4, 8), extMats.frostPipeMat);
  giantTieBar.rotation.z = Math.PI / 2; giantTieBar.position.set(34.6, 8.46, 26.85); farmG.add(giantTieBar);
  const brBent = new THREE.Mesh(new THREE.BoxGeometry(1.8, .30, .30), mats.darkSteel);
  brBent.position.set(34.6, 8.05, 25.8); farmG.add(brBent);
  for (const dx of [-.75, .75]) {
    const bCol = new THREE.Mesh(new THREE.BoxGeometry(.28, 8.2, .28), mats.darkSteel);
    bCol.position.set(34.6 + dx, 4.1, 25.8); farmG.add(bCol);
  }
  // East Pad A -> 4-Pack -> Pad B multi-level overhead cryogenic pipe header rack!
  addOverheadPipeRack(77.0, 128.0, -5.4, 7.2, 8.6, [78.0, 88.0, 98.0, 108.0, 118.0, 127.0]);
  // Angled high-level cryogenic transfer leg continuing from east rack end (128, -5.4) into Pad B tank yard (144, -36)
  {
    const ax0 = 128.0, az0 = -5.4, ax1 = 144.0, az1 = -36.0;
    const alen = Math.hypot(ax1 - ax0, az1 - az0);
    const aang = -Math.atan2(az1 - az0, ax1 - ax0);
    const amx = (ax0 + ax1) / 2, amz = (az0 + az1) / 2;
    const legG = new THREE.Group();
    legG.position.set(amx, 0, amz); legG.rotation.y = aang;
    for (const [py, dz, rad, pMat] of [[7.35, -.42, .34, mats.whiteTankMat], [7.35, .42, .30, extMats.frostPipeMat], [8.72, 0, .28, extMats.frostPipeMat]]) {
      const lp = new THREE.Mesh(new THREE.CylinderGeometry(rad, rad, alen + .8, 8), pMat);
      lp.rotation.z = Math.PI / 2; lp.position.set(0, py, dz); legG.add(lp);
    }
    for (const bx of [-alen * .28, alen * .28]) {
      for (const dz of [-.85, .85]) {
        const lc = new THREE.Mesh(new THREE.BoxGeometry(.32, 9.1, .32), mats.darkSteel);
        lc.position.set(bx, 4.55, dz); legG.add(lc);
      }
      for (const ty of [6.95, 8.35]) {
        const lb = new THREE.Mesh(new THREE.BoxGeometry(.34, .28, 2.1), mats.darkSteel);
        lb.position.set(bx, ty, 0); legG.add(lb);
      }
    }
    farmG.add(legG);
  }

  // Frosted Cryogenic Manifold Header Pipes + Valve Handwheels linking the bullet tanks, vaporizer banks & vertical silos
  const bulletHeader = new THREE.Mesh(new THREE.CylinderGeometry(.38, .38, 48.5, 10), extMats.frostPipeMat);
  bulletHeader.rotation.z = Math.PI / 2; bulletHeader.position.set(3.0, 1.85, 15.2); farmG.add(bulletHeader);
  const siloHeader = new THREE.Mesh(new THREE.CylinderGeometry(.42, .42, 42.0, 10), extMats.frostPipeMat);
  siloHeader.rotation.z = Math.PI / 2; siloHeader.position.set(2.0, 2.55, 11.4); farmG.add(siloHeader);
  const valveWheelGeo = new THREE.TorusGeometry(.32, .055, 6, 12);
  for (let vx = -20; vx <= 26; vx += 5.1) {
    const stanch = new THREE.Mesh(new THREE.BoxGeometry(.22, 1.85, .22), mats.darkSteel);
    stanch.position.set(vx, .92, 15.2); farmG.add(stanch);
    const wheel = new THREE.Mesh(valveWheelGeo, vx < 5 ? mats.redMat : mats.yellowMat);
    wheel.position.set(vx, 2.48, 15.2); farmG.add(wheel);
  }

  // Finned Ambient Vaporizer Banks (Silver Aluminum 4-Fin Extruded Radiator Arrays!)
  const addVaporizerBank = (x0, z0, cols, rows, h) => {
    const bankG = new THREE.Group();
    bankG.position.set(x0, 0, z0);
    const skid = new THREE.Mesh(new THREE.BoxGeometry(cols * 1.45 + .8, .42, rows * 1.45 + .8), mats.concreteMat);
    skid.position.set(((cols - 1) * 1.45) / 2, .21, ((rows - 1) * 1.45) / 2); bankG.add(skid);
    const finGeo = new THREE.BoxGeometry(1.12, h, .085);
    const coreGeo = new THREE.CylinderGeometry(.14, .14, h + .3, 8);
    const frostCollarGeo = new THREE.CylinderGeometry(.56, .62, 1.4, 8);
    for (let c = 0; c < cols; c++) {
      for (let r = 0; r < rows; r++) {
        const vx = c * 1.45, vz = r * 1.45;
        const core = new THREE.Mesh(coreGeo, extMats.vaporizerMat);
        core.position.set(vx, h / 2 + .42, vz); bankG.add(core);
        for (let f = 0; f < 4; f++) {
          const fin = new THREE.Mesh(finGeo, extMats.vaporizerMat);
          fin.position.set(vx, h / 2 + .42, vz);
          fin.rotation.y = (f / 4) * Math.PI; bankG.add(fin);
        }
        // Iconic frosted ice-rim build-up around the base of active cryogenic vaporizers
        const frost = new THREE.Mesh(frostCollarGeo, extMats.frostPipeMat);
        frost.position.set(vx, 1.12, vz); bankG.add(frost);
      }
      // Top interconnecting vaporizer U-header pipe per column
      const topPipe = new THREE.Mesh(new THREE.CylinderGeometry(.11, .11, rows * 1.45, 6), extMats.vaporizerMat);
      topPipe.rotation.x = Math.PI / 2;
      topPipe.position.set(c * 1.45, h + .55, ((rows - 1) * 1.45) / 2); bankG.add(topPipe);
    }
    farmG.add(bankG);
  };
  addVaporizerBank(-24.2, 12.6, 4, 2, 9.2);
  addVaporizerBank(-1.2, 12.6, 5, 2, 8.4);

  for (const sx of [26, 34]) {
    const sph = new THREE.Mesh(new THREE.SphereGeometry(3.2, 14, 10), mats.whiteTankMat);
    sph.position.set(sx, 5.2, 11); farmG.add(sph);
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(.35, .45, 5.0, 8), mats.darkSteel);
    leg.position.set(sx, 2.5, 11); farmG.add(leg);
  }

  // Cryo Pump House upgraded with Corrugated Steel Roll-Up Doors, Wall Ventilation Louvers, Bollards & Rooftop Vents!
  const pumpHouse = new THREE.Mesh(new THREE.BoxGeometry(15, 6.2, 10), mats.concreteMat);
  pumpHouse.position.set(16, 3.1, 14); farmG.add(pumpHouse);
  const phRoofTrim = new THREE.Mesh(new THREE.BoxGeometry(15.35, .36, 10.35), mats.darkSteel);
  phRoofTrim.position.set(16, 6.22, 14); farmG.add(phRoofTrim);
  // Twin corrugated steel roll-up bay doors on south front face + side service door on west wall
  for (const dx of [12.2, 19.8]) {
    const door = new THREE.Mesh(new THREE.BoxGeometry(3.8, 3.8, .18), extMats.corrugatedDoorMat);
    door.position.set(dx, 1.9, 19.04); farmG.add(door);
    for (const bx of [-2.15, 2.15]) {
      const bol = new THREE.Mesh(new THREE.CylinderGeometry(.12, .12, 1.15, 8), mats.yellowMat);
      bol.position.set(dx + bx, .58, 19.35); farmG.add(bol);
    }
  }
  const westDoor = new THREE.Mesh(new THREE.BoxGeometry(.18, 3.2, 2.6), extMats.corrugatedDoorMat);
  westDoor.position.set(8.46, 1.6, 14.0); farmG.add(westDoor);
  // Wall ventilation louver banks along upper south & north facades
  for (const lx of [12.2, 16.0, 19.8]) {
    const lSouth = new THREE.Mesh(new THREE.BoxGeometry(2.6, 1.1, .16), extMats.louverMat);
    lSouth.position.set(lx, 4.95, 19.04); farmG.add(lSouth);
    const lNorth = new THREE.Mesh(new THREE.BoxGeometry(2.8, 1.4, .16), extMats.louverMat);
    lNorth.position.set(lx, 4.6, 8.96); farmG.add(lNorth);
  }
  // Rooftop industrial HVAC/cryo exhaust vent hoods, cylindrical exhaust stacks & yellow roof parapet rails
  for (const vx of [11.5, 16.0, 20.5]) {
    const hood = new THREE.Mesh(new THREE.BoxGeometry(2.2, 1.25, 2.0), mats.towerSteel);
    hood.position.set(vx, 6.95, 13.5); farmG.add(hood);
    const hoodCap = new THREE.Mesh(new THREE.BoxGeometry(2.45, .24, 2.25), mats.darkSteel);
    hoodCap.position.set(vx, 7.62, 13.5); farmG.add(hoodCap);
  }
  for (const sx of [13.8, 18.2]) {
    const stack = new THREE.Mesh(new THREE.CylinderGeometry(.42, .48, 2.1, 10), mats.towerSteel);
    stack.position.set(sx, 7.35, 16.4); farmG.add(stack);
  }
  const phRail = new THREE.Mesh(new THREE.BoxGeometry(15.1, .08, .08), mats.yellowMat);
  phRail.position.set(16, 7.15, 18.9); farmG.add(phRail);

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

  // Methane Flare Stack upgraded with Steel Lattice Collar, Taut Guy-Wires + Concrete Anchors, Flare Wind-Shroud & Base Pressure Valve Skid!
  const flareStack = new THREE.Mesh(new THREE.CylinderGeometry(.25, .42, 28, 8), mats.darkSteel);
  flareStack.position.set(-26, 14, -14); farmG.add(flareStack);
  const flareTip = new THREE.Mesh(new THREE.CylinderGeometry(.48, .38, 1.35, 10), mats.towerSteel);
  flareTip.position.set(-26, 27.9, -14); farmG.add(flareTip);
  // Steel derrick lattice collar wrapping lower 16 m of flare stack
  const fLegGeo = new THREE.CylinderGeometry(.09, .11, 16.2, 6);
  const fRingGeo = new THREE.TorusGeometry(1.18, .065, 6, 3);
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2;
    const fLeg = new THREE.Mesh(fLegGeo, mats.towerSteel);
    fLeg.position.set(-26 + Math.cos(a) * 1.15, 8.1, -14 + Math.sin(a) * 1.15); farmG.add(fLeg);
    // 2 tiers of taut steel guy-wires anchored to ground concrete deadman blocks
    const anchorR = 9.2;
    const ax = -26 + Math.cos(a) * anchorR, az = -14 + Math.sin(a) * anchorR;
    const deadman = new THREE.Mesh(new THREE.BoxGeometry(1.05, .65, 1.05), mats.concreteMat);
    deadman.position.set(ax, .32, az); farmG.add(deadman);
    for (const gyTop of [12.0, 21.5]) {
      const wireLen = Math.hypot(anchorR - .4, gyTop - .5);
      const wire = new THREE.Mesh(new THREE.CylinderGeometry(.035, .035, wireLen, 5), extMats.cableSteel);
      wire.position.set(-26 + Math.cos(a) * (anchorR / 2), (gyTop + .5) / 2, -14 + Math.sin(a) * (anchorR / 2));
      const dir = new THREE.Vector3(Math.cos(a) * (anchorR - .4), -(gyTop - .5), Math.sin(a) * (anchorR - .4)).normalize();
      wire.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);
      farmG.add(wire);
    }
  }
  for (let fy = 2.4; fy <= 16.0; fy += 2.7) {
    const collarRing = new THREE.Mesh(fRingGeo, mats.towerSteel);
    collarRing.rotation.x = Math.PI / 2; collarRing.position.set(-26, fy, -14); farmG.add(collarRing);
  }
  // Base Methane Pressure Valve Skid & Knockout Drum feeding the flare stack
  const skidG = new THREE.Group();
  skidG.position.set(-22.8, 0, -12.6);
  const skidPad = new THREE.Mesh(new THREE.BoxGeometry(4.8, .36, 3.4), mats.concreteMat);
  skidPad.position.y = .18; skidG.add(skidPad);
  const skidFrame = new THREE.Mesh(new THREE.BoxGeometry(4.4, .22, 3.0), mats.darkSteel);
  skidFrame.position.y = .46; skidG.add(skidFrame);
  const koDrum = new THREE.Mesh(new THREE.CylinderGeometry(.62, .62, 3.2, 12), mats.greyTankMat);
  koDrum.rotation.z = Math.PI / 2; koDrum.position.set(-.2, 1.35, -.55); skidG.add(koDrum);
  const feedPipe = new THREE.Mesh(new THREE.CylinderGeometry(.24, .24, 3.4, 8), mats.whiteTankMat);
  feedPipe.rotation.z = Math.PI / 2; feedPipe.rotation.y = .38;
  feedPipe.position.set(-1.6, 1.25, -.75); skidG.add(feedPipe);
  for (const vx of [-.8, .6, 1.5]) {
    const vBody = new THREE.Mesh(new THREE.CylinderGeometry(.16, .18, 1.35, 8), mats.towerSteel);
    vBody.position.set(vx, 1.25, .65); skidG.add(vBody);
    const vWheel = new THREE.Mesh(valveWheelGeo, vx < 0 ? mats.redMat : mats.yellowMat);
    vWheel.rotation.x = Math.PI / 2; vWheel.position.set(vx, 1.98, .65); skidG.add(vWheel);
  }
  farmG.add(skidG);

  const flareFlame = new THREE.Mesh(
    new THREE.ConeGeometry(1.1, 4.2, 8),
    new THREE.MeshBasicMaterial({ color: 0xff8c24, transparent: true, opacity: .88, depthWrite: false, blending: THREE.AdditiveBlending })
  );
  flareFlame.position.set(-26, 29.8, -14); farmG.add(flareFlame);
  const flareLight = new THREE.PointLight(0xff7818, 0, 95, 1.5);
  flareLight.position.set(-26, 30.5, -14); farmG.add(flareLight);

  const ventPuffs = [];
  for (let i = 0; i < 12; i++) {
    const vp = new THREE.Sprite(new THREE.SpriteMaterial({ map: cloudTex, color: 0xf2f8ff, transparent: true, opacity: .55, depthWrite: false, fog: false }));
    vp.userData = { baseX: (i % 3 === 0 ? 10 : i % 3 === 1 ? -7 : 18), baseZ: (i % 3 === 2 ? 28 : 6), ph: i * .083 };
    farmG.add(vp); ventPuffs.push(vp);
  }
  root.add(farmG);

  // =========================================================================
  // 4. TRUE OPEN-LATTICE LR 11000 CRAWLER CRANE
  // =========================================================================
  const craneG = buildLatticeCrane(THREE, mats.darkSteel, std(0x263240, .5, .3), mats.blackMat, 114, 38, -.28, -.68);
  craneG.position.set(...P(-20, 74, 0));
  root.add(craneG);

  // =========================================================================
  // 5. ICONIC 'S P A C E X' ORBITAL LAUNCH SITE PORTAL ARCH GATE + CURVED
  //    'GATEWAY TO MARS' MATTE-BLACK MONUMENT WALL (NORTH SIDE OF HIGHWAY 4!)
  // =========================================================================
  const portalCx = -86, portalCy = -68, portalRy = .24;
  const olsPortalG = new THREE.Group();
  olsPortalG.position.set(...P(portalCx, portalCy, 0));
  olsPortalG.rotation.y = portalRy;

  const portalBlackTex = canvasTex(512, 128, (x, w, h) => {
    x.fillStyle = '#13161b'; x.fillRect(0, 0, w, h);
    for (let px = 0; px < w; px += 32) {
      x.fillStyle = 'rgba(0,0,0,.44)'; x.fillRect(px, 0, 2, h);
      x.fillStyle = 'rgba(255,255,255,.045)'; x.fillRect(px + 2, 0, 1, h);
    }
    for (let py = 32; py < h; py += 44) {
      x.fillStyle = 'rgba(0,0,0,.38)'; x.fillRect(0, py, w, 2);
      x.fillStyle = 'rgba(255,255,255,.035)'; x.fillRect(0, py + 2, w, 1);
    }
  }, true);
  portalBlackTex.repeat.set(3, 1);
  const portalBlackMat = new THREE.MeshStandardMaterial({ map: portalBlackTex, roughness: .72, metalness: .26 });
  const portalSilverMat = std(0xdbe3ec, .35, .82);
  const portalDarkTrim = std(0x1f242c, .56, .48);
  const orangeBarrierMat = std(0xf96312, .52, .06);
  const whiteBarrierMat = std(0xedf1f5, .58, .06);

  // Concrete entrance driveway apron beneath and behind the portal arch (clear of Highway 4 asphalt!)
  const portalApron = new THREE.Mesh(new THREE.BoxGeometry(24.0, .12, 9.2), mats.concreteMat);
  portalApron.position.set(0, .06, -.8); olsPortalG.add(portalApron);

  // Massive sculptural matte-black cantilevered portal arch (18 m wide open drive-through, 5.4 m clear height)
  for (const sgn of [-1, 1]) {
    const pier = new THREE.Mesh(new THREE.BoxGeometry(2.4, 7.2, 2.5), portalBlackMat);
    pier.position.set(sgn * 10.2, 3.6, 0); olsPortalG.add(pier);
    const pierPlinth = new THREE.Mesh(new THREE.BoxGeometry(2.7, .34, 2.8), mats.concreteMat);
    pierPlinth.position.set(sgn * 10.2, .17, 0); olsPortalG.add(pierPlinth);
    const fillet = new THREE.Mesh(new THREE.BoxGeometry(.95, .95, 2.46), portalBlackMat);
    fillet.position.set(sgn * 8.95, 5.22, 0); fillet.rotation.z = Math.PI / 4; olsPortalG.add(fillet);
  }
  const archHeader = new THREE.Mesh(new THREE.BoxGeometry(24.4, 1.95, 2.65), portalBlackMat);
  archHeader.position.set(0, 6.375, 0); olsPortalG.add(archHeader);
  const archCoping = new THREE.Mesh(new THREE.BoxGeometry(24.6, .16, 2.80), portalDarkTrim);
  archCoping.position.set(0, 7.40, 0); olsPortalG.add(archCoping);
  // Subtle recessed architectural soffit downlights under the drive-through arch header
  const soffitLightMat = new THREE.MeshBasicMaterial({ color: 0xfff0d4 });
  for (const sx of [-6.0, -2.0, 2.0, 6.0]) {
    const sl = new THREE.Mesh(new THREE.BoxGeometry(1.6, .04, .22), soffitLightMat);
    sl.position.set(sx, 5.39, 0); olsPortalG.add(sl);
  }

  // Chamfered matte-black west flank wing extending west from the west pier (x = -16.8..-11.4)
  const wWingShape = new THREE.Shape();
  wWingShape.moveTo(-11.4, 0);
  wWingShape.lineTo(-16.8, 0);
  wWingShape.lineTo(-16.8, 3.2);
  wWingShape.lineTo(-14.8, 4.9);
  wWingShape.lineTo(-11.4, 6.2);
  wWingShape.closePath();
  const wWingGeo = new THREE.ExtrudeGeometry(wWingShape, { depth: 1.6, bevelEnabled: false });
  wWingGeo.translate(0, 0, -.8);
  olsPortalG.add(new THREE.Mesh(wWingGeo, portalBlackMat));
  const wWingCurb = new THREE.Mesh(new THREE.BoxGeometry(5.6, .34, 1.85), mats.concreteMat);
  wWingCurb.position.set(-14.1, .17, 0); olsPortalG.add(wWingCurb);

  // Giant gleaming 3D silver-chrome 'S P A C E X' letters standing proudly atop the portal header (~2.8 m tall!)
  // including SpaceX's iconic sweeping curved 'X' orbital trajectory arc soaring out past the right edge!
  const spacexG = new THREE.Group();
  spacexG.position.set(0, 7.46, .58);
  const extrudeLetter = (shape, lx, depth = .36) => {
    const geo = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: true, bevelThickness: .04, bevelSize: .035, bevelSegments: 2 });
    geo.translate(0, 0, -depth / 2);
    const m = new THREE.Mesh(geo, portalSilverMat);
    m.position.set(lx, 0, 0);
    spacexG.add(m);
  };
  const polyShape = pts => {
    const s = new THREE.Shape();
    s.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i++) s.lineTo(pts[i][0], pts[i][1]);
    s.closePath();
    return s;
  };
  // 'S'
  extrudeLetter(polyShape([
    [-1.25, 0], [.95, 0], [1.25, .32], [1.25, 1.25], [.95, 1.56], [-.82, 1.56],
    [-.82, 2.38], [1.22, 2.38], [1.22, 2.75], [-.92, 2.75], [-1.22, 2.43],
    [-1.22, 1.50], [-.92, 1.19], [.85, 1.19], [.85, .37], [-1.25, .37],
  ]), -9.0);
  // 'P'
  {
    const pS = polyShape([[-1.15, 0], [-.75, 0], [-.75, 1.18], [.85, 1.18], [1.22, 1.52], [1.22, 2.42], [.85, 2.75], [-1.15, 2.75]]);
    const pHole = new THREE.Path();
    pHole.moveTo(-.75, 1.55); pHole.lineTo(-.75, 2.38); pHole.lineTo(.70, 2.38); pHole.lineTo(.82, 2.26); pHole.lineTo(.82, 1.67); pHole.lineTo(.70, 1.55); pHole.closePath();
    pS.holes.push(pHole);
    extrudeLetter(pS, -5.4);
  }
  // 'A' (iconic crossbar-free aerodynamic SpaceX A!)
  extrudeLetter(polyShape([[-1.40, 0], [-.96, 0], [0, 2.22], [.96, 0], [1.40, 0], [.26, 2.75], [-.26, 2.75]]), -1.8);
  // 'C'
  extrudeLetter(polyShape([
    [1.20, 0], [-.88, 0], [-1.24, .36], [-1.24, 2.39], [-.88, 2.75], [1.20, 2.75],
    [1.20, 2.38], [-.72, 2.38], [-.84, 2.26], [-.84, .49], [-.72, .37], [1.20, .37],
  ]), 1.8);
  // 'E' (iconic SpaceX 3-bar futuristic E!)
  extrudeLetter(polyShape([[-1.15, 0], [1.15, 0], [1.15, .38], [-1.15, .38]]), 5.4);
  extrudeLetter(polyShape([[-1.15, 1.19], [.92, 1.19], [.92, 1.56], [-1.15, 1.56]]), 5.4);
  extrudeLetter(polyShape([[-1.15, 2.37], [1.15, 2.37], [1.15, 2.75], [-1.15, 2.75]]), 5.4);
  for (const sx of [4.55, 6.25]) {
    const ePost = new THREE.Mesh(new THREE.BoxGeometry(.10, 2.55, .10), portalDarkTrim);
    ePost.position.set(sx, 1.28, -.18); spacexG.add(ePost);
  }
  // 'X' — descending slash + iconic soaring curved orbital trajectory arc sweeping out past the right edge!
  extrudeLetter(polyShape([[-1.25, 2.75], [-.74, 2.75], [1.30, 0], [.78, 0]]), 9.0);
  {
    const xArcPtsU = [], xArcPtsL = [];
    const steps = 18;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps, u = 1 - t;
      // Quadratic bezier from (-1.35, 0) through (+0.65, 2.15) soaring to (+4.55, 3.65)
      const px = u * u * (-1.35) + 2 * u * t * .65 + t * t * 4.55;
      const py = u * u * 0.0 + 2 * u * t * 2.15 + t * t * 3.65;
      const tx = 2 * u * (.65 - (-1.35)) + 2 * t * (4.55 - .65);
      const ty = 2 * u * (2.15 - 0.0) + 2 * t * (3.65 - 2.15);
      const tl = Math.hypot(tx, ty) || 1;
      const nx = -ty / tl, ny = tx / tl;
      const hw = .24 * (1 - t * .84);
      xArcPtsU.push([px + nx * hw, py + ny * hw]);
      xArcPtsL.push([px - nx * hw, py - ny * hw]);
    }
    const arcPoly = [...xArcPtsU, ...xArcPtsL.reverse()];
    extrudeLetter(polyShape(arcPoly), 9.0, .38);
  }
  // Structural mounting pedestals anchoring every letter cleanly into the top of the portal header
  for (const mx of [-9.7, -8.3, -6.2, -2.9, -.7, .9, 2.6, 4.55, 6.25, 7.8, 9.9]) {
    const ped = new THREE.Mesh(new THREE.BoxGeometry(.16, .24, .22), portalDarkTrim);
    ped.position.set(mx, -.06, -.04); spacexG.add(ped);
  }
  olsPortalG.add(spacexG);

  // Sweeping curved matte-black eastern wing wall extending 22 m east from the arch (x = 11.2 -> 32.8, sweeping gently back to z = -3.8)
  const wingCurveAt = t => {
    const u = 1 - t;
    const x = u * u * 11.2 + 2 * u * t * 22.5 + t * t * 32.8;
    const z = u * u * 0.0 + 2 * u * t * (-.8) + t * t * (-3.8);
    const tx = 2 * u * (22.5 - 11.2) + 2 * t * (32.8 - 22.5);
    const tz = 2 * u * (-.8 - 0.0) + 2 * t * (-3.8 - (-.8));
    const tl = Math.hypot(tx, tz) || 1;
    // Outward normal facing Highway 4 (+z side)
    const nx = -tz / tl, nz = tx / tl;
    return { x, z, tx: tx / tl, tz: tz / tl, nx, nz };
  };
  const buildCurvedRibbon = (halfThick, height, yBase, mat) => {
    const segs = 20;
    const front = [], back = [];
    for (let i = 0; i <= segs; i++) {
      const c = wingCurveAt(i / segs);
      // Shape uses (sx = x, sy = -z) because rotateX(-PI/2) maps sy -> -z!
      front.push([c.x + c.nx * halfThick, -(c.z + c.nz * halfThick)]);
      back.push([c.x - c.nx * halfThick, -(c.z - c.nz * halfThick)]);
    }
    const s = polyShape([...front, ...back.reverse()]);
    const geo = new THREE.ExtrudeGeometry(s, { depth: height, bevelEnabled: false });
    geo.rotateX(-Math.PI / 2);
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.y = yBase;
    olsPortalG.add(mesh);
  };
  buildCurvedRibbon(.68, 4.55, 0, portalBlackMat);
  buildCurvedRibbon(.84, .38, 0, mats.concreteMat);
  buildCurvedRibbon(.76, .16, 4.55, portalDarkTrim);
  // Architectural vertical seam pilasters along the curved matte-black wing wall
  for (let i = 1; i < 8; i++) {
    const c = wingCurveAt(i / 8);
    const pil = new THREE.Mesh(new THREE.BoxGeometry(.10, 4.45, .08), portalDarkTrim);
    pil.position.set(c.x + c.nx * .70, 2.32, c.z + c.nz * .70);
    pil.rotation.y = Math.atan2(c.nx, c.nz);
    olsPortalG.add(pil);
  }

  // Crisp bold 3D silver 'GATEWAY TO MARS' channel lettering wrapping along the curved eastern wing wall facing Highway 4!
  const gtmStr = 'GATEWAY TO MARS';
  const gtmFrontCache = new Map();
  const gtmSideCache = new Map();
  const getGtmMat = (ch, isFront) => {
    const cache = isFront ? gtmFrontCache : gtmSideCache;
    if (cache.has(ch)) return cache.get(ch);
    const tex = canvasTex(192, 256, (x, w, h) => {
      x.clearRect(0, 0, w, h);
      x.font = '900 205px "Helvetica Neue", Arial, sans-serif';
      x.textAlign = 'center'; x.textBaseline = 'middle';
      if (isFront) {
        const gr = x.createLinearGradient(0, 24, 0, h - 24);
        gr.addColorStop(0, '#f4f7fa');
        gr.addColorStop(.52, '#d5dee8');
        gr.addColorStop(1, '#eef3f8');
        x.lineWidth = 8; x.strokeStyle = '#9aa6b4';
        x.strokeText(ch, w / 2, h / 2 + 10);
        x.fillStyle = gr;
        x.fillText(ch, w / 2, h / 2 + 10);
      } else {
        x.fillStyle = '#7b8794';
        x.fillText(ch, w / 2, h / 2 + 10);
      }
    }, false, 2);
    const mat = new THREE.MeshStandardMaterial({
      map: tex,
      roughness: isFront ? .36 : .48,
      metalness: isFront ? .78 : .68,
      alphaTest: .22,
    });
    cache.set(ch, mat);
    return mat;
  };
  const gtmWashTex = canvasTex(64, 128, (x, w, h) => {
    const gr = x.createLinearGradient(0, h, 0, 0);
    gr.addColorStop(0, 'rgba(218,240,255,.65)');
    gr.addColorStop(.45, 'rgba(170,218,255,.22)');
    gr.addColorStop(1, 'rgba(130,195,255,0)');
    x.fillStyle = gr; x.fillRect(0, 0, w, h);
  }, false);
  const gtmWashMat = new THREE.MeshBasicMaterial({ map: gtmWashTex, transparent: true, opacity: .52, depthWrite: false, blending: THREE.AdditiveBlending });
  const gtmPlaneGeo = new THREE.PlaneGeometry(1.18, 1.56);
  const gtmWashGeo = new THREE.PlaneGeometry(1.42, 1.65);
  for (let i = 0; i < gtmStr.length; i++) {
    const ch = gtmStr[i];
    if (ch === ' ') continue;
    const t = .09 + (i / (gtmStr.length - 1)) * .80;
    const c = wingCurveAt(t);
    const rotY = Math.atan2(c.nx, c.nz);
    const frontMat = getGtmMat(ch, true);
    const sideMat = getGtmMat(ch, false);
    // 4 stacked channel-letter depth layers + subtle uplight accent wash
    for (let layer = 0; layer < 4; layer++) {
      const off = .74 + layer * .055;
      const lm = new THREE.Mesh(gtmPlaneGeo, layer === 3 ? frontMat : sideMat);
      lm.position.set(c.x + c.nx * off, 2.38, c.z + c.nz * off);
      lm.rotation.y = rotY;
      olsPortalG.add(lm);
    }
    const wMesh = new THREE.Mesh(gtmWashGeo, gtmWashMat);
    wMesh.position.set(c.x + c.nx * .72, 1.32, c.z + c.nz * .72);
    wMesh.rotation.y = rotY;
    olsPortalG.add(wMesh);
  }

  // Tapered Jersey Barrier profile builder (shared by west safety-orange water-filled crash barriers & white Private Property barriers!)
  const makeJerseyBarrierGeo = (len, h = .98, baseW = .62, topW = .22) => {
    const s = new THREE.Shape();
    s.moveTo(-baseW / 2, 0);
    s.lineTo(baseW / 2, 0);
    s.lineTo(baseW / 2, .18);
    s.lineTo(topW / 2 + .08, .38);
    s.lineTo(topW / 2, h);
    s.lineTo(-topW / 2, h);
    s.lineTo(-topW / 2 - .08, .38);
    s.lineTo(-baseW / 2, .18);
    s.closePath();
    const g = new THREE.ExtrudeGeometry(s, { depth: len, bevelEnabled: false });
    g.rotateY(Math.PI / 2);
    g.translate(-len / 2, 0, 0);
    return g;
  };
  // Bright safety-orange water-filled jersey crash barriers flanking the west edge (clear of Hwy 4 & streetlights!)
  const orangeBarGeo = makeJerseyBarrierGeo(2.05, .94, .60, .20);
  const capPlugGeo = new THREE.CylinderGeometry(.07, .07, .06, 8);
  for (let i = 0; i < 4; i++) {
    const bx = -22.5 + i * 2.12, bz = 1.15 - i * .16;
    const ob = new THREE.Mesh(orangeBarGeo, orangeBarrierMat);
    ob.position.set(bx, 0, bz); ob.rotation.y = .08; olsPortalG.add(ob);
    const plug = new THREE.Mesh(capPlugGeo, mats.blackMat);
    plug.position.set(bx, .96, bz); olsPortalG.add(plug);
  }

  // Split white 'Private Property' jersey barriers flanking an OPEN 7.2 m central Main Gate driveway (x = -3.6..+3.6) under the S P A C E X arch!
  const privSignTex = canvasTex(512, 160, (x, w, h) => {
    x.fillStyle = '#f4f7fa'; x.fillRect(0, 0, w, h);
    x.strokeStyle = '#dc2626'; x.lineWidth = 10; x.strokeRect(8, 8, w - 16, h - 16);
    x.fillStyle = '#dc2626'; x.fillRect(14, 14, w - 28, 52);
    x.fillStyle = '#ffffff'; x.font = '900 34px "Helvetica Neue", Arial, sans-serif'; x.textAlign = 'center';
    x.fillText('PRIVATE PROPERTY', w / 2, 52);
    x.fillStyle = '#0f172a'; x.font = '800 24px "Helvetica Neue", Arial, sans-serif';
    x.fillText('NO TRESPASSING  ·  SPACEX OLS', w / 2, 108);
    x.fillStyle = '#475569'; x.font = '700 17px monospace';
    x.fillText('AUTHORIZED LAUNCH SITE PERSONNEL ONLY', w / 2, 138);
  }, false, 2);
  const privSignMat = new THREE.MeshStandardMaterial({ map: privSignTex, roughness: .48, metalness: .08 });
  const whiteBarGeo = makeJerseyBarrierGeo(4.6, 1.04, .66, .24);
  for (const bx of [-5.9, 5.9]) {
    const wb = new THREE.Mesh(whiteBarGeo, whiteBarrierMat);
    wb.position.set(bx, .12, -2.0); olsPortalG.add(wb);
    if (bx < 0) {
      // 'PRIVATE PROPERTY' warning sign mounted cleanly on the left wing barrier!
      const signBoard = new THREE.Mesh(new THREE.BoxGeometry(2.8, .82, .06), privSignMat);
      signBoard.position.set(bx, .82, -1.79); signBoard.rotation.x = -.12; olsPortalG.add(signBoard);
    }
    for (const sx of [-1.85, 1.85]) {
      const refl = new THREE.Mesh(new THREE.BoxGeometry(.36, .18, .05), mats.orangeMat);
      refl.position.set(bx + sx, .92, -1.82); olsPortalG.add(refl);
    }
  }
  // Yellow/black security bollards framing the left & right barrier wings while keeping x = -3.5..+3.5 100% open!
  for (const bx of [-8.45, -3.55, 3.55, 8.45]) {
    const bol = new THREE.Mesh(new THREE.CylinderGeometry(.095, .095, 1.08, 10), mats.yellowMat);
    bol.position.set(bx, .66, -2.0); olsPortalG.add(bol);
    const band = new THREE.Mesh(new THREE.CylinderGeometry(.10, .10, .14, 10), mats.blackMat);
    band.position.set(bx, .98, -2.0); olsPortalG.add(band);
  }

  // Sleek dark-steel Main Gate Security Card Reader Pedestal + Raised Striped Motorized Entry Arm + Glowing Green LED Sign on right edge (x = +3.4, z = -1.6)!
  {
    const secGateG = new THREE.Group();
    secGateG.position.set(3.4, 0, -1.6);

    // Concrete curb plinth + sleek dark-steel card reader pedestal & intercom head
    const pedPad = new THREE.Mesh(new THREE.BoxGeometry(.96, .16, 1.35), mats.concreteMat);
    pedPad.position.set(.38, .08, 0); secGateG.add(pedPad);
    const readerPost = new THREE.Mesh(new THREE.BoxGeometry(.22, 1.34, .22), portalDarkTrim);
    readerPost.position.set(.26, .75, .28); secGateG.add(readerPost);
    const readerHead = new THREE.Mesh(new THREE.BoxGeometry(.38, .48, .28), portalBlackMat);
    readerHead.position.set(.18, 1.32, .28); readerHead.rotation.y = -.22; secGateG.add(readerHead);
    const badgeLed = new THREE.Mesh(new THREE.BoxGeometry(.18, .24, .04), new THREE.MeshBasicMaterial({ color: 0x22c55e }));
    badgeLed.position.set(.14, 1.34, .42); badgeLed.rotation.y = -.22; secGateG.add(badgeLed);

    // Motorized Barrier Gate Operator Cabinet + Raised Red/White Striped Entry Arm (open at ~82° so lane is 100% clear!)
    const gateCab = new THREE.Mesh(new THREE.BoxGeometry(.48, 1.18, .44), portalBlackMat);
    gateCab.position.set(.48, .68, -.32); secGateG.add(gateCab);
    const gateCap = new THREE.Mesh(new THREE.BoxGeometry(.52, .12, .48), mats.yellowMat);
    gateCap.position.set(.48, 1.28, -.32); secGateG.add(gateCap);
    const armStripeTex = canvasTex(256, 32, (x, w, h) => {
      for (let i = 0; i < 8; i++) {
        x.fillStyle = i % 2 === 0 ? '#ef4444' : '#f8fafc';
        x.fillRect(i * 32, 0, 32, h);
      }
    }, false);
    const armPiv = new THREE.Group();
    armPiv.position.set(.44, 1.06, -.32);
    armPiv.rotation.z = -1.42; // Raised nearly vertical (81.4° open, clear of 5.4 m arch soffit!) so Cybertruck & crew pass freely!
    const armHub = new THREE.Mesh(new THREE.CylinderGeometry(.14, .14, .22, 10), portalDarkTrim);
    armHub.rotation.x = Math.PI / 2; armPiv.add(armHub);
    const armBoom = new THREE.Mesh(
      new THREE.BoxGeometry(4.0, .11, .07),
      new THREE.MeshStandardMaterial({ map: armStripeTex, roughness: .42, metalness: .18 })
    );
    armBoom.position.set(-2.0, 0, 0); armPiv.add(armBoom);
    const armTipLed = new THREE.Mesh(new THREE.BoxGeometry(.22, .13, .09), new THREE.MeshBasicMaterial({ color: 0x4ade80 }));
    armTipLed.position.set(-3.98, 0, 0); armPiv.add(armTipLed);
    secGateG.add(armPiv);

    // Glowing Green 'AUTHORIZED ACCESS · MAIN GATE →' LED Sign mounted atop dark-steel post frame facing incoming Highway 4 visitors!
    const gateLedTex = canvasTex(512, 160, (x, w, h) => {
      x.fillStyle = '#04120a'; x.fillRect(0, 0, w, h);
      x.strokeStyle = '#22c55e'; x.lineWidth = 8; x.strokeRect(6, 6, w - 12, h - 12);
      x.fillStyle = 'rgba(34,197,94,.16)'; x.fillRect(12, 12, w - 24, 58);
      x.fillStyle = '#4ade80'; x.font = '900 36px "Helvetica Neue", Arial, sans-serif'; x.textAlign = 'center';
      x.fillText('AUTHORIZED ACCESS', w / 2, 54);
      x.fillStyle = '#bbf7d0'; x.font = '800 32px monospace';
      x.fillText('MAIN GATE  →', w / 2, 108);
      x.fillStyle = '#22c55e'; x.font = '700 18px monospace';
      x.fillText('● LANE OPEN  ·  ORBITAL LAUNCH SITE', w / 2, 140);
    }, false, 2);
    const signPost = new THREE.Mesh(new THREE.BoxGeometry(.12, 2.75, .12), portalDarkTrim);
    signPost.position.set(.58, 1.38, .30); secGateG.add(signPost);
    const signBox = new THREE.Mesh(new THREE.BoxGeometry(2.15, .72, .14), portalBlackMat);
    signBox.position.set(.92, 2.72, .30); secGateG.add(signBox);
    const signFace = new THREE.Mesh(new THREE.PlaneGeometry(2.04, .64), new THREE.MeshBasicMaterial({ map: gateLedTex }));
    signFace.position.set(.92, 2.72, .38); secGateG.add(signFace);

    olsPortalG.add(secGateG);
  }

  // Split matte-black horizontal louvered architectural steel security fencing behind the portal (LEFT x = -20..-4.2 & RIGHT x = +4.2..+18)
  // leaving a wide 8.4 m central access road straight onto the Orbital Launch Site concrete apron 100% OPEN!
  const louverFenceG = new THREE.Group();
  louverFenceG.position.set(0, 0, -4.6);
  const fPostGeo = new THREE.BoxGeometry(.13, 2.92, .13);
  const fGatePostGeo = new THREE.BoxGeometry(.22, 3.02, .22);
  const addFenceWing = (x0, x1) => {
    const wLen = x1 - x0;
    const wCx = (x0 + x1) / 2;
    for (let fx = x0; fx <= x1 - 1.2; fx += 3.0) {
      const post = new THREE.Mesh(fPostGeo, portalDarkTrim);
      post.position.set(fx, 1.46, 0); louverFenceG.add(post);
    }
    // End posts including reinforced gate-opening column at ±4.2 m
    for (const ex of [x0, x1]) {
      const isGateEdge = Math.abs(Math.abs(ex) - 4.2) < .2;
      const ePost = new THREE.Mesh(isGateEdge ? fGatePostGeo : fPostGeo, portalDarkTrim);
      ePost.position.set(ex, isGateEdge ? 1.51 : 1.46, 0); louverFenceG.add(ePost);
    }
    const fSlatGeo = new THREE.BoxGeometry(wLen, .11, .055);
    for (let fy = .34; fy <= 2.66; fy += .23) {
      const slat = new THREE.Mesh(fSlatGeo, portalBlackMat);
      slat.position.set(wCx, fy, 0); slat.rotation.x = .26; louverFenceG.add(slat);
    }
    const fTopRail = new THREE.Mesh(new THREE.BoxGeometry(wLen + .15, .10, .14), portalDarkTrim);
    fTopRail.position.set(wCx, 2.88, 0); louverFenceG.add(fTopRail);
  };
  addFenceWing(-20.0, -4.2);
  addFenceWing(4.2, 18.0);
  olsPortalG.add(louverFenceG);

  // Clean 8.5 m wide Concrete Pad Access Roadway Slab leading north from behind the Main Gate toward Mechazilla Tower 1!
  {
    const gateStub = new THREE.Mesh(new THREE.BoxGeometry(8.5, .10, 23.4), mats.concreteMat);
    gateStub.position.set(0, .05, -17.0);
    olsPortalG.add(gateStub);
    // Subtle crisp yellow roadway edge stripes through the Main Gate entry lane
    for (const sx of [-3.95, 3.95]) {
      const stripe = new THREE.Mesh(new THREE.BoxGeometry(.14, .02, 23.0), mats.yellowMat);
      stripe.position.set(sx, .11, -16.9);
      olsPortalG.add(stripe);
    }

    // Continuous concrete access roadway segments routing cleanly past the Tank Farm & blast-wall gap straight to Pad A / Mechazilla Tower 1!
    const coP = Math.cos(portalRy), siP = Math.sin(portalRy);
    const stubEndX = portalCx + (-28.4) * siP;
    const stubEndY = portalCy - (-28.4) * coP;
    const roadPts = [
      [stubEndX, stubEndY],
      [-72.0, -14.5],
      [18.5, -5.0],
      [19.5, 4.0],
    ];
    for (let i = 0; i < roadPts.length - 1; i++) {
      const [x0, y0] = roadPts[i], [x1, y1] = roadPts[i + 1];
      const len = Math.hypot(x1 - x0, y1 - y0);
      const mx = (x0 + x1) / 2, my = (y0 + y1) / 2;
      const ang = Math.atan2(y1 - y0, x1 - x0);
      const segG = new THREE.Group();
      segG.position.set(...P(mx, my, 0));
      segG.rotation.y = ang;
      const slab = new THREE.Mesh(new THREE.BoxGeometry(len, .10, 8.5), mats.concreteMat);
      slab.position.y = .05; segG.add(slab);
      for (const sz of [-3.95, 3.95]) {
        const edge = new THREE.Mesh(new THREE.BoxGeometry(len, .02, .14), mats.yellowMat);
        edge.position.set(0, .11, sz); segG.add(edge);
      }
      root.add(segG);
    }
    // Seamless circular concrete fillet pads at roadway bends (y = .098 to avoid any coplanar z-fighting!)
    for (let i = 0; i < roadPts.length - 1; i++) {
      const [jx, jy] = roadPts[i];
      const joint = new THREE.Mesh(new THREE.CylinderGeometry(4.25, 4.25, .096, 20), mats.concreteMat);
      joint.position.set(...P(jx, jy, .048));
      root.add(joint);
    }
  }
  root.add(olsPortalG);

  // Pad A, Pad B, Crawler Cranes & Tank Farm solid colliders
  const padColliders = [];
  const addOBB = (cx, cy, ry, lx0, lx1, lz0, lz1, h = 6) => padColliders.push({ kind: 'obb', cx, cy, ry, lx0, lx1, lz0, lz1, h });
  const addCirc = (x, y, r, h = 10) => padColliders.push({ kind: 'circ', x, y, r, h });
  addOBB(TOWER_A.x, TOWER_A.y, 0, -8.4, 8.4, -8.4, 8.4, TOWER_H);
  addOBB(TOWER_A.x + 1.8, TOWER_A.y + 10.3, 0, -3.2, 3.2, -2.5, 2.5, 6.2);
  addCirc(OLM_A.x, OLM_A.y, 13.0, OLM_H);
  addOBB(OLM_A.x + 24, OLM_A.y - 24, -.78, -4.5, 4.5, -2.9, 2.9, 4.2);
  for (const bw of blastWallsA) addOBB(OLM_A.x + bw.x, OLM_A.y - bw.z, bw.ry, -bw.len / 2, bw.len / 2, -.9, .9, 3.8);
  addOBB(TOWER_B.x, TOWER_B.y, 0, -8.4, 8.4, -8.4, 8.4, TOWER_H);
  addOBB(TOWER_B.x + 1.8, TOWER_B.y + 10.3, 0, -3.2, 3.2, -2.5, 2.5, 6.2);
  addOBB(OLM_B.x, OLM_B.y, 0, -14.5, 14.5, -13.0, 13.0, 18);
  for (let i = 0; i < 4; i++) addCirc(OLM_B.x - 28 - i * 8, OLM_B.y + 14, 3.5, 24);
  addCirc(-20, 74, 6.5, 30);
  addCirc(OLM_B.x + 22, OLM_B.y + 24, 6.5, 30);
  for (const [fx, fy] of [[-26, -12], [28, -14], [32, 24], [-22, 28]]) addCirc(OLM_A.x + fx, OLM_A.y + fy, .8, 22);
  addOBB(-40, 46, 0, -25.5, 33.5, 19.2, 20.8, 2.4);
  for (const [tx, ty, tr, th] of vTanks) addCirc(-40 + tx, 46 + ty, tr + .35, th);
  addOBB(-40, 46, 0, -22.5, 28.5, 16.5, 41.2, 5.2);
  addOBB(-40, 46, 0, 28.8, 40.4, 26.8, 48.4, 6.2);
  addOBB(-40, 46, 0, 100.3, 119.1, -4.2, 20.2, 5.0);
  addOBB(-40, 46, 0, 77.0, 128.0, -6.5, -4.3, 9.2);
  addOBB(-40, 46, 0, 8.2, 23.8, 8.8, 19.2, 6.5);
  addOBB(-40, 46, 0, 27.0, 41.2, 16.0, 24.6, 6.5);
  addOBB(-40, 46, 0, -25.2, -18.2, 11.4, 15.2, 9.6);
  addOBB(-40, 46, 0, -2.0, 6.2, 11.4, 15.2, 8.8);
  addCirc(-40 - 26, 46 + 14, 1.4, 28);
  addOBB(-40 - 22.8, 46 + 12.6, 0, -2.5, 2.5, -1.8, 1.8, 2.6);
  for (const sx of [26, 34]) addCirc(-40 + sx, 46 - 11, 3.3, 8.5);
  // Solid OBB colliders for the 'S P A C E X' Portal Arch, West Barriers/Wing, Entrance 'Private Property' Seal, Louvered Fence & Curved 'GATEWAY TO MARS' Wall!
  addOBB(portalCx, portalCy, portalRy, -23.6, -11.4, -.9, 1.7, 4.8);
  addOBB(portalCx, portalCy, portalRy, -11.6, -8.8, -1.4, 1.4, 7.4);
  addOBB(portalCx, portalCy, portalRy, 8.8, 11.6, -1.4, 1.4, 7.4);
  addOBB(portalCx, portalCy, portalRy, -9.2, -3.5, -2.6, -1.4, 1.8);
  addOBB(portalCx, portalCy, portalRy, 3.5, 9.2, -2.6, -1.4, 1.8);
  addOBB(portalCx, portalCy, portalRy, -20.4, -4.1, -5.0, -4.2, 3.0);
  addOBB(portalCx, portalCy, portalRy, 4.1, 18.4, -5.0, -4.2, 3.0);
  {
    const coP = Math.cos(portalRy), siP = Math.sin(portalRy);
    for (let s = 0; s < 3; s++) {
      const a = wingCurveAt(s / 3), b = wingCurveAt((s + 1) / 3);
      const mx = (a.x + b.x) / 2, mz = (a.z + b.z) / 2;
      const segLen = Math.hypot(b.x - a.x, b.z - a.z);
      const dAng = Math.atan2(-(b.z - a.z), b.x - a.x);
      addOBB(
        portalCx + mx * coP + mz * siP,
        portalCy + mx * siP - mz * coP,
        portalRy + dAng,
        -segLen / 2 - .25, segLen / 2 + .25, -.95, .95, 4.8
      );
    }
  }

  return {
    beacons,
    carriage: tA.carriage,
    armL: tA.armL,
    armR: tA.armR,
    qdArm: tA.qdArm,
    crewArm,
    starshipCabin,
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
    padBFire,
    padBLight,
    padBVents,
    ventPuffs,
    shipVents,
    flareFlame,
    flareLight,
    padColliders,
  };
}
