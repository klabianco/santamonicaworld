/* Mission Viejo Christmas Lights — Cosala Flagship Twin Showcase (1:1 Human-Scale Reality Build)
   Imported by places/mv_christmas.js for Stops 6 & 7 (Pack "cosala"):
     - STOP 6: 21921 Cosala (Brian & Tessa — "3× Showstopper Hall of Fame")
     - STOP 7: 21906 Cosala (Bear's "Back to the Christmas Future" 4-Room Walk-Through Maze!)

   GROUND-TRUTH MEASUREMENTS & CALIBRATION (GEMINI.md / PLAYBOOK.md):
   - OSM footprints (places/mv_xmas_cosala.json):
     * Cosala residential street centerline at d = 0 (curb d ≈ 4.1 m, sidewalk d = 4.1..5.4 m).
     * 21906 Cosala bounded strictly by OSM neighbors at r = -8.8 (d0 = 9.9 m) & r = +7.8 (d0 = 12.5 m).
       House front wall locked to real ~12.8 m setback (2-story gable peak 6.95 m, LiDAR 6.97 m).
       Bear's 4-room pop-up canopy tent calibrated to real 2x2 10x10-ft EZ-UP bays (~6.4 m x 6.4 m, eave 2.35 m).
     * 21921 Cosala 1-story corner house locked to d = 12.8 m (gable peak 4.95 m, LiDAR 4.96 m).
   - Human-scale prop calibration against 1.75 m adults & 0.95 m toddler in Dec 6 photos & videos:
     PXL_20261207_034409606.mp4, 034356639.jpg, 034143942.MP.jpg, 033433140.jpg,
     032955481.mp4, 033056243.jpg, 034502857.mp4, 034639046.mp4.
*/

import {
  makeLot, addSolidBox, addWalkDeck, addSlopedDeck, addStandardSidewalk,
  lotBox, lotSlopedSlab, lotGablePrism, addSignPlane, createInteractionController,
} from './street_kit.js?v=3';

const MULTI_PAL = [0xff2e44, 0x22ee66, 0xffd233, 0x3399ff, 0xcc55ff];

/* ---------- Sculpted Reusable Prop Helpers (1:1 Human Scale) ---------- */
function addGift(THREE, grp, lot, r, d, h, sz, boxMat, ribMat) {
  grp.add(lotBox(THREE, lot, r - sz * 0.5, r + sz * 0.5, d - sz * 0.5, d + sz * 0.5, h, h + sz, boxMat));
  grp.add(lotBox(THREE, lot, r - sz * 0.09, r + sz * 0.09, d - sz * 0.52, d + sz * 0.52, h, h + sz + 0.025, ribMat));
  grp.add(lotBox(THREE, lot, r - sz * 0.52, r + sz * 0.52, d - sz * 0.09, d + sz * 0.09, h, h + sz + 0.025, ribMat));
  // Cute bow loops on top
  for (const s of [-1, 1]) {
    const bow = new THREE.Mesh(new THREE.TorusGeometry(sz * 0.14, sz * 0.035, 6, 10), ribMat);
    const pb = lot.p3(r + s * sz * 0.14, d, h + sz + sz * 0.09);
    bow.position.set(pb[0], pb[1], pb[2]);
    bow.rotation.y = lot.rotY; bow.rotation.z = s * 0.35;
    grp.add(bow);
  }
}

function addSculptedReindeer(THREE, grp, lot, r, d, h, sc, bodyMat, noseMat, lights, bulbColor, yawOff = 0) {
  const b = new THREE.Group();
  const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.20 * sc, 0.48 * sc, 6, 10), bodyMat);
  body.rotation.x = Math.PI / 2; body.position.set(0, 0.68 * sc, 0); b.add(body);
  const chest = new THREE.Mesh(new THREE.SphereGeometry(0.21 * sc, 8, 7), bodyMat);
  chest.position.set(0, 0.72 * sc, 0.25 * sc); b.add(chest);
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.11 * sc, 0.15 * sc, 0.44 * sc, 8), bodyMat);
  neck.position.set(0, 1.00 * sc, 0.30 * sc); neck.rotation.x = 0.26; b.add(neck);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.15 * sc, 9, 7), bodyMat);
  head.scale.set(0.85, 0.90, 1.32); head.position.set(0, 1.24 * sc, 0.44 * sc); b.add(head);
  if (noseMat) {
    const nose = new THREE.Mesh(new THREE.SphereGeometry(0.045 * sc, 7, 6), noseMat);
    nose.position.set(0, 1.23 * sc, 0.62 * sc); b.add(nose);
  }
  for (const sx of [-0.13, 0.13]) for (const sz of [-0.26, 0.24]) {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.038 * sc, 0.032 * sc, 0.64 * sc, 6), bodyMat);
    leg.position.set(sx * sc, 0.32 * sc, sz * sc); b.add(leg);
  }
  for (const sx of [-1, 1]) {
    const ant = new THREE.Mesh(new THREE.CylinderGeometry(0.020 * sc, 0.026 * sc, 0.48 * sc, 5), bodyMat);
    ant.position.set(sx * 0.16 * sc, 1.48 * sc, 0.38 * sc); ant.rotation.z = -sx * 0.46; b.add(ant);
    const prong = new THREE.Mesh(new THREE.CylinderGeometry(0.015 * sc, 0.018 * sc, 0.22 * sc, 5), bodyMat);
    prong.position.set(sx * 0.24 * sc, 1.54 * sc, 0.42 * sc); prong.rotation.z = -sx * 0.95; b.add(prong);
  }
  const p = lot.p3(r, d, h);
  b.position.set(p[0], p[1], p[2]);
  b.rotation.y = lot.rotY - Math.PI / 2 + yawOff;
  grp.add(b);
  if (lights && bulbColor) {
    for (let k = 0; k < 7; k++) {
      lights.pushStatic(lot.p3(r + (k - 3) * 0.10 * sc, d, h + (0.62 + (k % 2) * 0.34) * sc), bulbColor);
    }
  }
}

function addSculptedSnowman(THREE, grp, lot, r, d, h, sc, mats, cMats) {
  for (const [yy, rr] of [[0.32, 0.34], [0.78, 0.25], [1.14, 0.18]]) {
    const s = new THREE.Mesh(new THREE.SphereGeometry(rr * sc, 12, 9), mats.snow);
    const p = lot.p3(r, d, h + yy * sc); s.position.set(p[0], p[1], p[2]); grp.add(s);
  }
  // Coal buttons + red scarf
  const scarf = new THREE.Mesh(new THREE.TorusGeometry(0.17 * sc, 0.042 * sc, 7, 14), mats.redGlow);
  const pSc = lot.p3(r, d, h + 0.96 * sc); scarf.position.set(pSc[0], pSc[1], pSc[2]); scarf.rotation.x = Math.PI / 2; grp.add(scarf);
  for (const by of [0.68, 0.80, 0.90]) {
    const btn = new THREE.Mesh(new THREE.SphereGeometry(0.028 * sc, 6, 5), cMats.darkMetal);
    const pb = lot.p3(r, d - 0.24 * sc, h + by * sc); btn.position.set(pb[0], pb[1], pb[2]); grp.add(btn);
  }
  for (const ex of [-0.06, 0.06]) {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.024 * sc, 6, 5), cMats.darkMetal);
    const pe = lot.p3(r + ex * sc, d - 0.16 * sc, h + 1.18 * sc); eye.position.set(pe[0], pe[1], pe[2]); grp.add(eye);
  }
  const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.24 * sc, 0.24 * sc, 0.035 * sc, 12), cMats.darkMetal);
  const pB = lot.p3(r, d, h + 1.30 * sc); brim.position.set(pB[0], pB[1], pB[2]); grp.add(brim);
  const band = new THREE.Mesh(new THREE.CylinderGeometry(0.165 * sc, 0.168 * sc, 0.05 * sc, 12), mats.redGlow);
  const pBd = lot.p3(r, d, h + 1.34 * sc); band.position.set(pBd[0], pBd[1], pBd[2]); grp.add(band);
  const top = new THREE.Mesh(new THREE.CylinderGeometry(0.15 * sc, 0.165 * sc, 0.24 * sc, 12), cMats.darkMetal);
  const pT = lot.p3(r, d, h + 1.44 * sc); top.position.set(pT[0], pT[1], pT[2]); grp.add(top);
  const nose = new THREE.Mesh(new THREE.ConeGeometry(0.04 * sc, 0.18 * sc, 7), cMats.orangeGlow);
  const pN = lot.p3(r, d - 0.20 * sc, h + 1.14 * sc); nose.position.set(pN[0], pN[1], pN[2]);
  nose.rotation.order = 'YXZ'; nose.rotation.y = lot.rotY; nose.rotation.z = -Math.PI / 2; grp.add(nose);
}

function buildSnowBlanket(THREE, pk, api, lot, r0, r1, d0, d1, lift, mat, segR = 16, segD = 8) {
  const geo = new THREE.PlaneGeometry(1, 1, segR, segD);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const u = pos.getX(i) + 0.5, v = pos.getY(i) + 0.5;
    const r = r0 + (r1 - r0) * u, d = d0 + (d1 - d0) * v;
    const pt = lot.pt(r, d);
    const h = api.packGround(pk, pt[0], pt[1]) - lot.baseY + lift;
    const w = lot.p3(r, d, h);
    pos.setXYZ(i, w[0], w[1], w[2]);
  }
  geo.computeVertexNormals();
  return new THREE.Mesh(geo, mat);
}

/* ============================================================================
   COSALA TWIN FLAGSHIP BUILDER (STOPS 6 & 7)
============================================================================ */
export function buildCosalaFlagship(pk, g, W3, api, stop21921, stop21906, lights, mats, R, addHouseLight, addSnowSystem) {
  const { THREE } = api;
  const std = (color, roughness = 0.72, metalness = 0.08, extra = {}) =>
    new THREE.MeshStandardMaterial({ color, roughness, metalness, ...extra });
  const glow = (color, intensity = 1.0, extra = {}) =>
    new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: intensity, roughness: 0.35, ...extra });

  const cMats = {
    tanStucco: std(0xcabaa4, 0.86),
    whiteWall: std(0xf2efe8, 0.82),
    woodWarm: std(0x6b3e22, 0.84),
    barnWood: std(0x4b2e1b, 0.88),
    dinerRed: std(0xb81e2c, 0.42, 0.12),
    dinerChrome: std(0xe0e7f2, 0.16, 0.90),
    cyberWall: std(0x0d152b, 0.55, 0.35),
    cyberBlueGlow: glow(0x28b8ff, 1.38),
    cyberPinkGlow: glow(0xff38b8, 1.28),
    cyberWhiteGlow: glow(0xdaf6ff, 1.55),
    tentRoof: new THREE.MeshStandardMaterial({ color: 0xf4eee6, emissive: 0xffe4c4, emissiveIntensity: 0.22, roughness: 0.9, side: THREE.DoubleSide }),
    goldRobe: std(0xe6b830, 0.34, 0.52),
    yellowBuddy: glow(0xffd828, 0.42),
    denimBlue: std(0x2352a6, 0.72),
    purpleGlow: glow(0xb544ff, 0.95),
    greenGlow: glow(0x20ee68, 1.05),
    cyanGlow: glow(0x30eeff, 1.25),
    redLED: glow(0xff2438, 1.28),
    brass: std(0xd8a836, 0.28, 0.82),
    sleighLED: glow(0x2898ff, 1.42),
    sleighEdge: glow(0xff2840, 1.28),
    velvetRed: std(0x8a101d, 0.85),
    robotWhite: std(0xf4f7fc, 0.32, 0.28),
    orangeGlow: glow(0xff7a1a, 0.95),
    darkMetal: std(0x1e222a, 0.52, 0.52),
    pinkGlow: glow(0xff55aa, 1.1),
    glitterGreen: std(0x348a42, 0.42, 0.34),
    silverRim: std(0xd4dce6, 0.24, 0.82),
    ginger: std(0xa86432, 0.78),
    darkPine: std(0x16381c, 0.88),
    roseCheek: std(0xf28b8b, 0.7),
    chrome: std(0xdbe3ee, 0.18, 0.88),
    inflatableWhite: new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xfff4dc, emissiveIntensity: 0.62, roughness: 0.65 }),
    signBack: std(0x2c241d, 0.88),
    snowSheet: new THREE.MeshStandardMaterial({ color: 0xf4f8ff, emissive: 0x3a4860, emissiveIntensity: 0.22, roughness: 0.88, side: THREE.DoubleSide }),
  };

  const lot21 = makeLot(stop21921, pk, W3, api, 5.2);
  const lot06 = makeLot(stop21906, pk, W3, api, 5.2);
  const ghAt = (lot, r, d) => { const p = lot.pt(r, d); return Math.max(0.08, api.packGround(pk, p[0], p[1]) - lot.baseY + 0.08); };
  const grp21 = new THREE.Group();
  const grp06 = new THREE.Group();

  const IX = {
    globeMode: 0,
    elfSwingBoost: 0,
    snowBoost21: 0,
    sleighBoost: 0,
    jukeboxBoost: 0,
    cyberBoost: 0,
    clockBoost: 0,
    heliBoost: 0,
  };
  const act = createInteractionController(THREE, g, api, {
    btnId: 'cosala-act-btn',
    placeId: 'mv_christmas',
    trackPrefix: 'cosala_',
  });
  const { addHotspot, spawnBurst, chime } = act;

  /* ==========================================================================
     PART A — STOP 6: 21921 COSALA (BRIAN & TESSA — 1:1 HUMAN-SCALE SHOWSTOPPER)
     Calibrated directly against 033056243.jpg, 032955481.mp4, clip1_02 & clip2_02!
     Curb at d=4.2, sidewalk d=4.2..5.4, snow lawn d=5.4..12.8, 1-story house d=12.8..26.5
  ========================================================================== */
  addSolidBox(pk, lot21, -11.8, 10.2, 12.8, 27.0, 5.1);
  addStandardSidewalk(THREE, pk, grp21, lot21, -12.5, 12.5, mats.concrete, { curbD: 4.2, backD: 5.4, walkBackD: 6.4, h: 0.06 });
  addSignPlane(THREE, g, lot21, 4.4, 4.24, 0.07, 0.78, 0.24, api.labelTex('21921', '#d8d2c6', '#1e2024', 256, 96, 62));

  // Wide terrain-conforming white artificial snow blanket covering the ENTIRE curved corner front yard (r = -12.0..+11.4, ZERO grass poke-through!)
  g.add(buildSnowBlanket(THREE, pk, api, lot21, -12.0, 11.4, 5.35, 12.9, 0.11, cMats.snowSheet, 20, 10));

  // 1-story white California house with left front gable (LiDAR roof_p98 = 4.96 m!)
  grp21.add(lotBox(THREE, lot21, -11.4, 9.8, 12.8, 26.2, -0.8, 3.25, cMats.whiteWall));
  grp21.add(lotGablePrism(THREE, lot21, -11.6, -5.8, -8.7, 12.75, 20.0, 3.25, 4.95, cMats.whiteWall));
  grp21.add(lotSlopedSlab(THREE, lot21, -11.8, 10.2, 12.35, 3.18, 19.2, 4.88, 0.24, mats.darkRoof));
  lights.addLine(lot21, -11.5, 12.68, 3.22, -8.7, 12.68, 4.95, 0.26, 0xf2fbff, 'twinkle');
  lights.addLine(lot21, -8.7, 12.68, 4.95, -5.8, 12.68, 3.22, 0.26, 0xf2fbff, 'twinkle');
  lights.addLine(lot21, -5.8, 12.42, 3.22, 9.8, 12.42, 3.22, 0.32, 0xffe490, 'twinkle');

  // Glowing winter snowfall projection window on left white gable wall (pan frames 1-4!)
  const wallProjTex = api.canvasTex(256, 160, c => {
    const gr = c.createLinearGradient(0, 0, 0, 160);
    gr.addColorStop(0, '#c4eeff'); gr.addColorStop(1, '#70b4ec');
    c.fillStyle = gr; c.fillRect(0, 0, 256, 160);
    c.fillStyle = '#ffffff';
    for (let i = 0; i < 34; i++) { c.beginPath(); c.arc((i * 47) % 256, (i * 31) % 160, 2.5 + (i % 4), 0, Math.PI * 2); c.fill(); }
  });
  addSignPlane(THREE, g, lot21, -9.8, 12.72, 2.05, 2.2, 1.28, wallProjTex);

  // LEFT YARD (pan frames 1-5): 1:1 Frosted white, gold & purple/blue trees + Giant Smiling Brown Reindeer + Snow Hill & Snowman!
  lights.addMegaTree(lot21, -10.6, 8.8, 0.10, 1.95, 0.56, 0.05, 9, 11, 0xdceeff, 'twinkle');
  lights.addMegaTree(lot21, -9.2, 9.8, 0.10, 1.75, 0.50, 0.05, 8, 10, 0xffe290, 'twinkle');
  lights.addMegaTree(lot21, -8.4, 8.0, 0.10, 2.25, 0.64, 0.05, 10, 12, 0xffdf80, 'twinkle');
  lights.addMegaTree(lot21, -6.1, 8.5, 0.10, 2.35, 0.66, 0.05, 10, 12, (s, k) => (k % 2 === 0 ? 0x6688ff : 0xcc44ff), 'twinkle');
  addSculptedReindeer(THREE, grp21, lot21, -7.2, 8.6, 0.10, 1.32, mats.cedarSiding, cMats.darkMetal, lights, 0xffe490, 0.25);

  // Raised white snow hill w/ blue uplights & cheerful carrot-nose snowman on top (pan frames 3-5!)
  const snowHill = new THREE.Mesh(new THREE.SphereGeometry(1.75, 14, 10), mats.snow);
  const pHill = lot21.p3(-5.0, 7.0, -0.35); snowHill.position.set(pHill[0], pHill[1], pHill[2]); snowHill.scale.set(1.22, 0.54, 0.90); grp21.add(snowHill);
  addSculptedSnowman(THREE, grp21, lot21, -5.0, 7.0, 0.58, 0.66, mats, cMats);
  lights.addLine(lot21, -6.4, 5.8, 0.20, -3.9, 5.8, 0.20, 0.30, 0x4499ff, 'twinkle');

  // Crisp 1:1 "Holiday Home · Hall of Fame · 3x Showstopper" sign (0.95 m wide!)
  const hofTex = api.canvasTex(256, 168, c => {
    c.fillStyle = '#ffffff'; c.fillRect(0, 0, 256, 168); c.strokeStyle = '#1b5e20'; c.lineWidth = 8; c.strokeRect(6, 6, 244, 156);
    c.fillStyle = '#b71c1c'; c.font = 'bold 26px Georgia, serif'; c.textAlign = 'center'; c.fillText('HALL OF FAME', 128, 46);
    c.fillStyle = '#1b365d'; c.font = 'bold 24px sans-serif'; c.fillText('3x SHOWSTOPPER', 128, 88);
    c.fillStyle = '#2e7d32'; c.font = 'bold 18px sans-serif'; c.fillText('1st Place · 2022–2024', 128, 124);
    c.fillStyle = '#444'; c.font = 'bold 14px sans-serif'; c.fillText('21921 COSALA', 128, 148);
  });
  grp21.add(lotBox(THREE, lot21, -3.92, -3.86, 6.02, 6.08, 0.08, 0.42, cMats.darkMetal));
  grp21.add(lotBox(THREE, lot21, -3.22, -3.16, 6.02, 6.08, 0.08, 0.42, cMats.darkMetal));
  addSignPlane(THREE, g, lot21, -3.55, 6.0, 0.68, 0.96, 0.64, hofTex);

  // SPRAWLING ORGANIC EVERGREEN PINE CANOPY (underside at ~2.7 m, warm gold fairy trunks + 48 cascading meteor-drip tubes!)
  for (const [rP, dP, sc] of [[-4.4, 9.8, 0.95], [-1.7, 9.6, 1.08], [1.2, 9.6, 1.08], [3.9, 9.9, 0.98], [5.8, 10.1, 0.82]]) {
    const trk = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.32, 3.2, 8), mats.bark);
    const pt = lot21.p3(rP, dP, 1.6); trk.position.set(pt[0], pt[1], pt[2]); grp21.add(trk);
    // Layered organic pine bough clusters (far richer silhouette than single spheres!)
    for (const [dr, dd, dh, rB] of [[0, 0, 3.9, 2.0], [-0.7, -0.7, 3.4, 1.45], [0.7, -0.6, 3.45, 1.45], [0, -1.1, 3.2, 1.35]]) {
      const can = new THREE.Mesh(new THREE.IcosahedronGeometry(rB * sc, 1), cMats.darkPine);
      const pc = lot21.p3(rP + dr * sc, dP + dd * sc, dh);
      can.position.set(pc[0], pc[1], pc[2]); can.scale.set(1.22, 0.56, 0.95); grp21.add(can);
    }
    for (let k = 0; k < 22; k++) {
      lights.pushStatic(lot21.p3(rP + (R() - 0.5) * 2.4, dP - 1.7 + R() * 2.0, 1.0 + R() * 2.5), k % 4 === 0 ? 0xc8f4ff : 0xffe490);
    }
  }
  // Soft warm-emerald canopy underglow light illuminating the lush pine underside (033056243.jpg!)
  const ptCanopy = new THREE.PointLight(0x88f0b8, 1.45, 22, 1.4);
  const lpCan = lot21.p3(0, 8.6, 2.55); ptCanopy.position.set(lpCan[0], lpCan[1], lpCan[2]); g.add(ptCanopy);
  addHouseLight(ptCanopy, lot21.pt(0, 8.6)[0], lot21.pt(0, 8.6)[1], 1.45);
  for (let i = 0; i < 48; i++) {
    const rD = -6.2 + (i / 47) * 11.8;
    const dD = 7.3 + ((i * 19) % 4) * 0.28;
    const hTop = 3.75 + ((i * 7) % 3) * 0.45;
    lights.addLine(lot21, rD, dD, hTop, rD, dD, hTop - 0.96, 0.12, 0xf2fbff, 'meteorDrip');
  }
  // Tall multicolor-lit fan palm rising behind left pine canopy
  {
    const pBase = lot21.p3(-5.6, 11.8, 3.8);
    const trk = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.28, 7.6, 7), mats.bark);
    trk.position.set(pBase[0], pBase[1], pBase[2]); grp21.add(trk);
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * Math.PI * 2;
      const fr = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.08, 1.9), mats.palmFrond);
      const pf = lot21.p3(-5.6 + Math.cos(a) * 0.9, 11.8 + Math.sin(a) * 0.9, 7.4);
      fr.position.set(pf[0], pf[1], pf[2]); fr.rotation.y = -a; fr.rotation.x = 0.25; grp21.add(fr);
      lights.pushAnim(lot21.p3(-5.6 + Math.cos(a) * 1.05, 11.8 + Math.sin(a) * 1.05, 7.5), MULTI_PAL[i % MULTI_PAL.length], 'twinkle', i * 0.8);
    }
  }
  addSignPlane(THREE, g, lot21, -2.4, 7.7, 2.05, 0.72, 0.20, api.labelTex('ELF AVE.', '#166434', '#ffffff', 192, 56, 30));

  // GIANT SMILING GREEN ELF PERCHED HIGH ON RIGHT CANOPY WAVING BOTH ARMS (calibrated ~1.85 m tall on 4.15 m canopy!)
  const topElfArms = [];
  {
    const rE = 5.6, dE = 8.1, hE = 4.15;
    const put = (geo, dr, dd, dh, mat, rz = 0) => {
      const m = new THREE.Mesh(geo, mat); const p = lot21.p3(rE + dr, dE + dd, hE + dh);
      m.position.set(p[0], p[1], p[2]); m.rotation.order = 'YXZ'; m.rotation.y = lot21.rotY; m.rotation.z = rz; grp21.add(m);
    };
    put(new THREE.CylinderGeometry(0.32, 0.42, 0.95, 10), 0, 0, 0.52, mats.elfGreen);
    put(new THREE.ConeGeometry(0.42, 0.22, 10), 0, 0, 0.98, mats.redGlow); // festive collar
    put(new THREE.SphereGeometry(0.30, 12, 9), 0, 0, 1.24, mats.peach);
    put(new THREE.ConeGeometry(0.32, 0.76, 10), 0, 0, 1.82, mats.elfGreen);
    // Smiling face eyes & rosy cheeks
    for (const ex of [-0.10, 0.10]) {
      put(new THREE.SphereGeometry(0.036, 6, 5), ex, -0.27, 1.29, cMats.darkMetal);
      put(new THREE.SphereGeometry(0.042, 6, 5), ex * 1.5, -0.25, 1.21, cMats.roseCheek);
    }
    for (const side of [-1, 1]) {
      const piv = new THREE.Group();
      const pp = lot21.p3(rE + side * 0.30, dE, hE + 0.88);
      piv.position.set(pp[0], pp[1], pp[2]); piv.rotation.y = lot21.rotY;
      const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.10, 0.10, 0.82, 8), mats.elfGreen);
      arm.position.set(0, 0.38, side * 0.14); arm.rotation.x = side * 0.35;
      const hand = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 6), mats.peach);
      hand.position.set(0, 0.78, side * 0.28);
      piv.add(arm, hand); g.add(piv); topElfArms.push({ piv, side });
    }
    for (let k = 0; k < 6; k++) {
      put(new THREE.CylinderGeometry(0.10, 0.10, 0.17, 7), 0.24 + k * 0.09, -0.26, 0.14 - k * 0.16, k % 2 === 0 ? mats.redGlow : mats.snow);
    }
  }

  // CENTER FOCAL PIECE: 1:1 ANIMATED 1.55 m SNOW GLOBE PROJECTION DISC + PROJECTOR + 2 TODDLER-SIZED SWINGING ELVES!
  const globeCanvas = document.createElement('canvas');
  globeCanvas.width = 256; globeCanvas.height = 256;
  const globeCtx = globeCanvas.getContext('2d');
  const globeTex = new THREE.CanvasTexture(globeCanvas);
  const drawSnowGlobe = (phase, modeIdx) => {
    const c = globeCtx;
    c.clearRect(0, 0, 256, 256);
    c.save();
    c.beginPath(); c.arc(128, 128, 120, 0, Math.PI * 2); c.clip();
    const gr = c.createRadialGradient(128, 110, 14, 128, 128, 122);
    if (modeIdx === 0) { gr.addColorStop(0, '#ffffff'); gr.addColorStop(0.65, '#c2e4ff'); gr.addColorStop(1, '#4c78c0'); }
    else if (modeIdx === 1) { gr.addColorStop(0, '#e8f8ff'); gr.addColorStop(0.55, '#68b8ff'); gr.addColorStop(1, '#1c3a8a'); }
    else { gr.addColorStop(0, '#c8ffe8'); gr.addColorStop(0.5, '#38c8ff'); gr.addColorStop(1, '#482088'); }
    c.fillStyle = gr; c.fillRect(0, 0, 256, 256);
    c.fillStyle = '#eef6ff'; c.beginPath(); c.ellipse(128, 212, 112, 42, 0, 0, Math.PI * 2); c.fill();
    for (const [px, py, sc] of [[66, 188, 0.85], [188, 190, 1.0]]) {
      c.fillStyle = '#1f5a32'; c.beginPath(); c.moveTo(px, py - 84 * sc); c.lineTo(px + 30 * sc, py); c.lineTo(px - 30 * sc, py); c.closePath(); c.fill();
      c.fillStyle = '#ffffff'; c.beginPath(); c.moveTo(px, py - 84 * sc); c.lineTo(px + 14 * sc, py - 52 * sc); c.lineTo(px - 14 * sc, py - 52 * sc); c.closePath(); c.fill();
    }
    const bob = Math.sin(phase * 3.5) * 4, wave = Math.sin(phase * 5.0) * 14;
    c.fillStyle = '#ffffff';
    c.beginPath(); c.arc(124, 174 + bob * 0.4, 29, 0, Math.PI * 2); c.arc(124, 130 + bob * 0.7, 22, 0, Math.PI * 2); c.arc(124, 96 + bob, 16, 0, Math.PI * 2); c.fill();
    c.fillStyle = '#222630'; c.fillRect(108, 66 + bob, 32, 20); c.fillRect(101, 82 + bob, 46, 5);
    c.fillStyle = '#d32f2f'; c.fillRect(108, 108 + bob, 32, 7);
    c.fillStyle = '#ff7018'; c.beginPath(); c.moveTo(124, 95 + bob); c.lineTo(140, 99 + bob); c.lineTo(124, 102 + bob); c.closePath(); c.fill();
    c.strokeStyle = '#5c3c20'; c.lineWidth = 5; c.lineCap = 'round';
    c.beginPath(); c.moveTo(104, 128 + bob); c.lineTo(80, 114 + wave); c.moveTo(144, 128 + bob); c.lineTo(168, 114 - wave); c.stroke();
    c.fillStyle = 'rgba(255,255,255,0.92)';
    const nFl = modeIdx === 1 ? 38 : 20;
    for (let i = 0; i < nFl; i++) {
      const fx = ((i * 53 + Math.sin(phase + i) * 14) % 240 + 240) % 240 + 8;
      const fy = ((i * 37 + phase * (modeIdx === 1 ? 68 : 32)) % 230) + 12;
      c.beginPath(); c.arc(fx, fy, modeIdx === 1 ? 3.2 : 2.2, 0, Math.PI * 2); c.fill();
    }
    c.restore();
    c.strokeStyle = '#182438'; c.lineWidth = 10; c.beginPath(); c.arc(128, 128, 118, 0, Math.PI * 2); c.stroke();
    c.fillStyle = '#fffce6';
    for (let i = 0; i < 20; i++) {
      const a = (i / 20) * Math.PI * 2;
      c.beginPath(); c.arc(128 + Math.cos(a) * 114, 128 + Math.sin(a) * 114, 4.5, 0, Math.PI * 2); c.fill();
    }
    globeTex.needsUpdate = true;
  };
  drawSnowGlobe(0, 0);
  addSignPlane(THREE, g, lot21, 0.2, 6.8, 1.32, 1.56, 1.56, globeTex);
  grp21.add(lotBox(THREE, lot21, 0.72, 1.00, 5.72, 6.00, 0.10, 0.34, cMats.whiteWall)); // 1:1 mini projector box!

  // TWO SCULPTED TODDLER-SIZED SWINGING ELVES (~0.92 m seated, hanging ~0.62 m above snow — clip1_02 & clip2_02!)
  const swingingElves = [];
  for (const [rSw, dSw, phase0] of [[-1.62, 7.0, 0.0], [1.78, 6.9, 1.6]]) {
    const piv = new THREE.Group();
    const pTop = lot21.p3(rSw, dSw, 2.85);
    piv.position.set(pTop[0], pTop[1], pTop[2]);
    piv.rotation.y = lot21.rotY;
    for (const rz of [-0.20, 0.20]) {
      const rope = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 2.02, 5), mats.whiteTrim);
      rope.position.set(0, -1.01, rz); piv.add(rope);
    }
    const seat = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.045, 0.48), cMats.woodWarm); seat.position.set(0, -2.02, 0); piv.add(seat);
    const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.17, 0.38, 9), mats.elfGreen); torso.position.set(0, -1.80, 0); piv.add(torso);
    const collar = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.14, 9), mats.redGlow); collar.position.set(0, -1.62, 0); piv.add(collar);
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.14, 10, 8), mats.peach); head.position.set(0, -1.48, 0); piv.add(head);
    const hat = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.30, 8), mats.elfGreen); hat.position.set(0, -1.26, 0); piv.add(hat);
    // Smiling face eyes & cheeks facing street (-X in lot local space!)
    for (const ez of [-0.048, 0.048]) {
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.018, 6, 5), cMats.darkMetal);
      eye.position.set(-0.125, -1.46, ez); piv.add(eye);
      const chk = new THREE.Mesh(new THREE.SphereGeometry(0.022, 6, 5), cMats.roseCheek);
      chk.position.set(-0.118, -1.50, ez * 1.6); piv.add(chk);
    }
    // Striped legs & curled green elf boots
    for (const rz of [-0.085, 0.085]) {
      for (let st = 0; st < 4; st++) {
        const seg = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.042, 0.095, 6), st % 2 === 0 ? mats.redGlow : mats.snow);
        seg.position.set(-0.10 - st * 0.045, -2.04 - st * 0.075, rz); seg.rotation.z = 0.52; piv.add(seg);
      }
      const boot = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.09, 0.09), mats.elfGreen);
      boot.position.set(-0.28, -2.30, rz); piv.add(boot);
    }
    g.add(piv);
    swingingElves.push({ piv, phase0 });
  }

  // Complete Upside-Down Hanging Elf dangling cheerfully above Hall of Fame sign (with dangling arms, striped stockings & "Merry Christmas"!)
  {
    const uP = lot21.p3(-3.4, 7.0, 1.98);
    const uBody = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.20, 0.44, 9), mats.elfGreen);
    uBody.position.set(uP[0], uP[1], uP[2]); grp21.add(uBody);
    for (const sx of [-0.14, 0.14]) {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.042, 0.34, 6), mats.redGlow);
      const pl = lot21.p3(-3.4 + sx, 7.0, 2.34); leg.position.set(pl[0], pl[1], pl[2]); grp21.add(leg);
      const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.32, 6), mats.elfGreen);
      const pa = lot21.p3(-3.4 + sx * 1.6, 7.0, 1.78); arm.position.set(pa[0], pa[1], pa[2]); arm.rotation.z = sx * 3.0; grp21.add(arm);
    }
    const uHead = new THREE.Mesh(new THREE.SphereGeometry(0.14, 9, 7), mats.peach);
    uHead.position.set(uP[0], uP[1] - 0.34, uP[2]); grp21.add(uHead);
    const uHat = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.30, 8), mats.redGlow);
    uHat.position.set(uP[0], uP[1] - 0.60, uP[2]); uHat.rotation.z = Math.PI; grp21.add(uHat);
    addSignPlane(THREE, g, lot21, -3.4, 6.85, 2.52, 0.88, 0.22, api.labelTex('Merry Christmas!', '#a81c28', '#ffe47a', 192, 52, 22));
  }
  // Two oversized glossy red & gold Christmas ornament balls resting in the snow beside the Snow Globe (sheet_pan_1!)
  for (const [rO, dO, rrO, mO] of [[-0.85, 7.25, 0.26, mats.redGlow], [-1.25, 7.35, 0.20, mats.warmGoldGlow]]) {
    const orb = new THREE.Mesh(new THREE.SphereGeometry(rrO, 12, 9), mO);
    const po = lot21.p3(rO, dO, ghAt(lot21, rO, dO) + rrO * 0.85); orb.position.set(po[0], po[1], po[2]); grp21.add(orb);
  }

  // 1:1 Swirling Peppermint Lollipops (~0.90–1.35 m tall) + Glowing Wrapped Gifts + Stacked Toy Drums!
  const lolliTex = api.canvasTex(128, 128, c => {
    c.fillStyle = '#ffffff'; c.beginPath(); c.arc(64, 64, 60, 0, Math.PI * 2); c.fill();
    c.strokeStyle = '#e52030'; c.lineWidth = 10;
    for (let r = 12; r <= 52; r += 18) { c.beginPath(); c.arc(64, 64, r, 0, Math.PI * 1.45); c.stroke(); }
  });
  for (const [rL, dL, hL, sc] of [[-4.35, 5.9, 0.92, 0.34], [-2.7, 6.0, 1.02, 0.36], [-2.15, 6.05, 0.88, 0.32], [1.22, 6.65, 1.32, 0.44], [2.52, 6.15, 1.05, 0.36]]) {
    grp21.add(lotBox(THREE, lot21, rL - 0.032, rL + 0.032, dL - 0.032, dL + 0.032, 0.10, hL, mats.whiteTrim));
    addSignPlane(THREE, g, lot21, rL, dL - 0.04, hL + sc * 0.46, sc, sc, lolliTex);
  }
  addGift(THREE, grp21, lot21, -1.45, 6.05, 0.10, 0.40, mats.warmGoldGlow, mats.redGlow);
  addGift(THREE, grp21, lot21, -0.85, 6.2, 0.10, 0.34, mats.redGlow, mats.snow);
  addGift(THREE, grp21, lot21, 0.72, 6.3, 0.10, 0.42, mats.elfGreen, mats.gold);
  addGift(THREE, grp21, lot21, 1.15, 6.2, 0.10, 0.32, mats.redGlow, mats.gold);
  // 1:1 Stacked holiday toy drums w/ gold trim & red bow (clip2_02.jpg!)
  for (const [hh, rr, mm] of [[0.24, 0.24, mats.redGlow], [0.54, 0.18, mats.elfGreen]]) {
    const dr = new THREE.Mesh(new THREE.CylinderGeometry(rr, rr, 0.28, 14), mm);
    const pDr = lot21.p3(2.45, 6.15, hh); dr.position.set(pDr[0], pDr[1], pDr[2]); grp21.add(dr);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(rr * 1.01, 0.022, 6, 16), mats.gold);
    rim.position.set(pDr[0], pDr[1] + 0.13, pDr[2]); rim.rotation.x = Math.PI / 2; grp21.add(rim);
  }

  // RIGHT YARD (pan frames 9-15): Waist-high 0.80 m Snow-Blanketed Sparkle Hedge + 1.45 m Top-Hat Snowman +
  // "Elf Magic" sign + 1:1 Sculpted Yellow-Overalls Winter Buddies Parade (goggles, denim overalls, Santa hats!)
  grp21.add(lotBox(THREE, lot21, 3.0, 5.8, 5.85, 7.05, 0.08, 0.78, cMats.darkPine));
  grp21.add(lotBox(THREE, lot21, 3.04, 5.76, 5.90, 7.00, 0.76, 0.88, mats.snow));
  for (let k = 0; k < 96; k++) {
    lights.pushStatic(lot21.p3(3.04 + R() * 2.72, k < 56 ? 5.80 : (5.88 + R() * 1.12), 0.16 + R() * 0.60), MULTI_PAL[k % MULTI_PAL.length]);
  }
  addSculptedSnowman(THREE, grp21, lot21, 3.45, 7.9, 0.10, 1.02, mats, cMats);
  addSignPlane(THREE, g, lot21, 4.45, 7.45, 1.38, 0.82, 0.24, api.labelTex('Elf Magic', '#b71c2c', '#ffffff', 192, 64, 30));

  // 1:1 Sculpted Yellow-Overalls Winter Buddies anchored cleanly on exact local sloped snow height ghAt(lot21, rB, dB)!
  for (const [rB, dB, sc, hatM, glowCol] of [
    [6.1, 7.3, 0.86, mats.redGlow, 0x3399ff],
    [6.85, 6.7, 0.68, mats.elfGreen, 0xff2e44],
    [7.65, 7.5, 0.76, mats.redGlow, 0xcc44ff],
    [8.55, 6.85, 0.82, mats.redGlow, 0x30eeff],
    [9.4, 7.0, 0.74, mats.elfGreen, 0x22ee66],
  ]) {
    const hG = ghAt(lot21, rB, dB);
    const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.24 * sc, 0.46 * sc, 7, 10), cMats.yellowBuddy);
    const pB = lot21.p3(rB, dB, hG + 0.44 * sc); body.position.set(pB[0], pB[1], pB[2]); grp21.add(body);
    const over = new THREE.Mesh(new THREE.CylinderGeometry(0.255 * sc, 0.26 * sc, 0.30 * sc, 10), cMats.denimBlue);
    const pO = lot21.p3(rB, dB, hG + 0.22 * sc); over.position.set(pO[0], pO[1], pO[2]); grp21.add(over);
    for (const gx of [-0.09, 0.09]) {
      const gog = new THREE.Mesh(new THREE.TorusGeometry(0.068 * sc, 0.018 * sc, 6, 12), cMats.silverRim);
      const pG = lot21.p3(rB + gx * sc, dB - 0.24 * sc, hG + 0.58 * sc); gog.position.set(pG[0], pG[1], pG[2]);
      gog.rotation.y = lot21.rotY - Math.PI / 2; grp21.add(gog);
      const lens = new THREE.Mesh(new THREE.CircleGeometry(0.056 * sc, 10), mats.snow);
      lens.position.set(pG[0], pG[1], pG[2]); lens.rotation.y = lot21.rotY - Math.PI / 2; grp21.add(lens);
    }
    const brim = new THREE.Mesh(new THREE.TorusGeometry(0.22 * sc, 0.045 * sc, 6, 12), mats.snow);
    const pBr = lot21.p3(rB, dB, hG + 0.80 * sc); brim.position.set(pBr[0], pBr[1], pBr[2]); brim.rotation.x = Math.PI / 2; grp21.add(brim);
    const hat = new THREE.Mesh(new THREE.ConeGeometry(0.22 * sc, 0.38 * sc, 9), hatM);
    const pH = lot21.p3(rB, dB, hG + 1.00 * sc); hat.position.set(pH[0], pH[1], pH[2]); grp21.add(hat);
    lights.pushAnim(lot21.p3(rB, dB - 0.30, hG + 0.14), glowCol, 'twinkle', rB);
  }
  // Checkered racing pennants strung right along the front snow edge of the yellow buddies parade (sheet_pan_1!)
  const penTex = api.canvasTex(256, 48, c => {
    c.clearRect(0, 0, 256, 48);
    for (let i = 0; i < 8; i++) {
      c.fillStyle = i % 2 === 0 ? '#ffffff' : '#1b1d24';
      c.beginPath(); c.moveTo(i * 32 + 2, 4); c.lineTo(i * 32 + 30, 4); c.lineTo(i * 32 + 16, 42); c.closePath(); c.fill();
    }
  });
  addSignPlane(THREE, g, lot21, 7.8, 5.95, ghAt(lot21, 7.8, 5.95) + 0.24, 3.6, 0.30, penTex);
  addSignPlane(THREE, g, lot21, 9.8, 8.6, ghAt(lot21, 9.8, 8.6) + 0.92, 0.72, 0.46, api.labelTex('★ LIVE ★', '#12264a', '#66e8ff', 128, 80, 24));
  for (const [rTr, dTr, hTr] of [[10.6, 8.6, 2.25], [11.6, 9.8, 2.55]]) {
    lights.addMegaTree(lot21, rTr, dTr, ghAt(lot21, rTr, dTr), hTr, 0.60, 0.05, 9, 11, 0x22ee66, 'twinkle');
  }

  const snow21 = addSnowSystem(lot21, 'cosala', -10.5, 10.0, 5.2, 13.0, 7.6, api.LOWMEM ? 110 : 210, true);
  const pt21 = new THREE.PointLight(0xdff2ff, 2.6, 32, 1.4);
  const lp21 = lot21.p3(0, 7.5, 3.8); pt21.position.set(lp21[0], lp21[1], lp21[2]); g.add(pt21);
  addHouseLight(pt21, lot21.pt(0, 7.5)[0], lot21.pt(0, 7.5)[1], 2.6);

  // 3 Interactive Stations at 21921 Cosala
  addHotspot(lot21, 'cosala21_globe', 0.2, 5.1, 0.06, 2.4, '❄️ Switch Snow Globe Show', () => {
    IX.globeMode = (IX.globeMode + 1) % 3;
    const names = ['Waving Snowman', 'Arctic Blizzard Swirl', 'Northern Lights Pines'];
    drawSnowGlobe(api.time, IX.globeMode);
    spawnBurst(lot21, 0.2, 6.7, 1.5, [0xffffff, 0x88e0ff, 0x4488ff]);
    chime([[523, 0, 0.14], [659, 0.08, 0.14], [784, 0.16, 0.22]]);
    api.banner('🔮 Snow Globe Projection', `Now playing: ${names[IX.globeMode]}!`);
  });
  addHotspot(lot21, 'cosala21_elves', 1.8, 5.1, 0.06, 2.0, '🧝 Push the Swinging Elves', () => {
    IX.elfSwingBoost = 6.5;
    spawnBurst(lot21, 1.78, 6.8, 1.3, [0x22ee66, 0xff2e44, 0xffe466]);
    chime([[659, 0, 0.1], [784, 0.07, 0.1], [988, 0.14, 0.12], [1175, 0.22, 0.2]]);
    api.banner('🧝 Wheee! Swinging Elves', 'Both elves on Elf Ave. swing high under the pines!');
  });
  addHotspot(lot21, 'cosala21_snow', -3.55, 5.1, 0.06, 2.2, '🌨️ Blast Roof Snowstorm', () => {
    IX.snowBoost21 = 7.5;
    spawnBurst(lot21, -3.55, 6.6, 2.2, [0xffffff, 0xc8f0ff, 0x88d8ff]);
    chime([[587, 0, 0.14], [740, 0.09, 0.14], [880, 0.18, 0.26]]);
    api.banner('🌨️ 21921 Showstopper Blizzard!', 'Meteor-shower pines & snowfall cranked to maximum!');
  });

  /* ==========================================================================
     PART B — STOP 7: 21906 COSALA (BEAR'S "BACK TO THE CHRISTMAS FUTURE" MAZE!)
     1:1 OSM-CALIBRATED FOOTPRINT (strictly within r = -8.4..+7.6, house front d = 12.8 m!):
     - Left (r = -7.8..-1.4, d = 6.2..12.6): 2x2 10x10ft Pop-Up Canopy Tent (6.4 m x 6.4 m, eave 2.35 m)
       entered through 1:1 "NORTH POLE / WELCOME" Castle Arch (r = -6.2, d = 5.4)!
     - Center (r = -1.4..+2.0): Exit Walkway, Mine Cart & Reindeer, Red Vespa, Yellow BTTF Board,
       Tall Green/Red Mega-Tree, 2-Story Tan Clock-Tower Gable + Spinning Rooftop Santa Helicopter!
     - Right (r = +2.0..+7.4): 1:1 Silver Time-Travel Sleigh + Bear in Gold Robe, Penguins,
       Golden Reindeer, Multicolor Flocked Tree, 1:1 Sculpted Red Gift Bug Car & North Pole Signpost!
  ========================================================================== */
  // Solid house collision locked strictly to real OSM house footprint (r = -8.2..+7.5, d = 12.8..27.0)
  addSolidBox(pk, lot06, -8.2, 7.5, 12.8, 27.0, 7.0);
  addSolidBox(pk, lot06, 5.2, 7.6, 10.6, 13.0, 3.6); // right garage projection

  // Smooth continuous walkable deck across Cosala apron, sidewalk, sloped maze threshold (to h=0.28 above hillside!), & sleigh yard!
  addStandardSidewalk(THREE, pk, grp06, lot06, -8.5, 7.8, mats.concrete, { curbD: 4.1, backD: 5.4, walkBackD: 12.75, h: 0.08 });
  // Continuous sloped ramp up to Bear's level h=0.28 m maze floor slab (eliminates ALL hillside grass poking into Rooms 1-4!)
  const MAZE_H = 0.28;
  addSlopedDeck(pk, lot06, -7.9, -1.35, 5.2, 6.45, (_r, d) => 0.08 + (MAZE_H - 0.08) * Math.max(0, Math.min(1, (d - 5.2) / 1.25)));
  addSlopedDeck(pk, lot06, -1.55, -0.35, 6.7, 9.0, (r, _d) => MAZE_H - (MAZE_H - 0.08) * Math.max(0, Math.min(1, (r + 1.55) / 1.2)));
  addWalkDeck(pk, lot06, -7.85, -1.4, 6.2, 12.6, MAZE_H);
  // Solid level interior maze floor base + terrain-conforming snow carpet across front-right yard!
  grp06.add(lotBox(THREE, lot06, -7.85, -1.4, 6.18, 12.62, -0.5, MAZE_H, cMats.barnWood));
  g.add(buildSnowBlanket(THREE, pk, api, lot06, -1.45, 7.6, 5.35, 12.85, 0.10, cMats.snowSheet, 14, 8));
  g.add(buildSnowBlanket(THREE, pk, api, lot06, -8.3, -1.4, 5.35, 6.25, 0.10, cMats.snowSheet, 10, 3));

  // 1. 2-STORY TAN STUCCO HOUSE AT REAL d = 12.8 m SETBACK (LiDAR 6.97 m!) + CLOCK GABLE + ROOF HELICOPTER!
  grp06.add(lotBox(THREE, lot06, -8.0, 7.4, 12.8, 26.5, -0.8, 4.95, cMats.tanStucco));
  // Prominent 2-story central front gable peak (r = -1.6..+3.6, d = 12.55..19.5, rising to 6.95 m!)
  grp06.add(lotBox(THREE, lot06, -1.6, 3.6, 12.55, 19.5, 0.0, 5.15, cMats.tanStucco));
  grp06.add(lotGablePrism(THREE, lot06, -1.85, 3.85, 1.0, 12.5, 19.6, 5.10, 6.95, cMats.tanStucco));
  grp06.add(lotSlopedSlab(THREE, lot06, -8.2, 7.6, 12.35, 4.88, 19.8, 6.85, 0.24, mats.darkRoof));
  // Right garage wing w/ green porch sconce (r = +5.2..+7.6, d = 10.6..12.8)
  grp06.add(lotBox(THREE, lot06, 5.2, 7.6, 10.6, 13.0, -0.5, 3.15, cMats.whiteWall));
  grp06.add(lotSlopedSlab(THREE, lot06, 5.0, 7.75, 10.45, 3.10, 13.2, 4.05, 0.22, mats.darkRoof));
  lights.pushStatic(lot06.p3(5.12, 11.1, 2.25), 0x18ff66); // iconic green garage sconce!

  // 2nd-story mullioned window + ROUND CLOCK FACE cleanly centered inside tan gable + RGB floodlight glow + "BACK TO THE CHRISTMAS FUTURE" banner!
  grp06.add(lotBox(THREE, lot06, 1.45, 2.95, 12.46, 12.58, 3.55, 4.65, mats.iceBlueGlow));
  grp06.add(lotBox(THREE, lot06, 2.16, 2.24, 12.43, 12.48, 3.55, 4.65, mats.whiteTrim));
  grp06.add(lotBox(THREE, lot06, 1.45, 2.95, 12.43, 12.48, 4.06, 4.14, mats.whiteTrim));
  const gableClockTex = api.canvasTex(256, 256, c => {
    c.clearRect(0, 0, 256, 256);
    c.strokeStyle = '#1d2228'; c.lineWidth = 10; c.beginPath(); c.arc(128, 128, 112, 0, Math.PI * 2); c.stroke();
    c.fillStyle = 'rgba(255,248,230,0.95)'; c.fill();
    c.strokeStyle = '#1d2228'; c.lineWidth = 5;
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      c.beginPath(); c.moveTo(128 + Math.cos(a) * 86, 128 + Math.sin(a) * 86); c.lineTo(128 + Math.cos(a) * 106, 128 + Math.sin(a) * 106); c.stroke();
    }
    c.lineWidth = 9; c.lineCap = 'round';
    c.beginPath(); c.moveTo(128, 128); c.lineTo(74, 88); c.moveTo(128, 128); c.lineTo(166, 60); c.stroke();
  });
  addSignPlane(THREE, g, lot06, 0.85, 12.42, 5.75, 0.96, 0.96, gableClockTex, 0, 0, false);
  // Subtle multicolor RGB wall-wash floodlight glow across the tan stucco gable (034356639.jpg!)
  const rgbWashTex = api.canvasTex(256, 128, c => {
    const gr = c.createLinearGradient(0, 0, 256, 0);
    gr.addColorStop(0, 'rgba(255,40,60,0.34)'); gr.addColorStop(0.5, 'rgba(30,255,110,0.30)'); gr.addColorStop(1, 'rgba(40,180,255,0.34)');
    c.fillStyle = gr; c.fillRect(0, 0, 256, 128);
  });
  addSignPlane(THREE, g, lot06, 1.0, 12.46, 4.9, 5.2, 1.4, rgbWashTex, 0, 0, false);
  // Second small inflatable Santa perched on the lower porch roof left of the gable (034356639.jpg!)
  {
    const pSR = lot06.p3(-2.35, 12.6, 5.35);
    const sB = new THREE.Mesh(new THREE.CapsuleGeometry(0.24, 0.34, 6, 8), mats.redGlow); sB.position.set(pSR[0], pSR[1], pSR[2]); grp06.add(sB);
    const sH = new THREE.Mesh(new THREE.SphereGeometry(0.18, 8, 6), mats.peach); sH.position.set(pSR[0], pSR[1] + 0.42, pSR[2]); grp06.add(sH);
  }

  const bttfBannerTex = api.canvasTex(512, 144, c => {
    const gr = c.createLinearGradient(0, 0, 512, 144);
    gr.addColorStop(0, '#0c234d'); gr.addColorStop(0.5, '#183c7a'); gr.addColorStop(1, '#0c234d');
    c.fillStyle = gr; c.fillRect(0, 0, 512, 144);
    c.strokeStyle = '#ff9818'; c.lineWidth = 8; c.strokeRect(4, 4, 504, 136);
    c.fillStyle = '#ffdd33'; c.font = 'italic 900 34px sans-serif'; c.textAlign = 'center';
    c.fillText('BACK TO THE', 256, 56);
    c.fillStyle = '#ff4422'; c.font = 'italic 900 42px sans-serif';
    c.fillText('CHRISTMAS FUTURE', 256, 110);
  });
  addSignPlane(THREE, g, lot06, 0.95, 12.42, 3.05, 2.15, 0.62, bttfBannerTex);
  lights.addLine(lot06, -1.85, 12.42, 5.10, 1.0, 12.42, 6.96, 0.28, i => [0xff2438, 0x22ff66, 0x28c8ff][i % 3], 'twinkle');
  lights.addLine(lot06, 1.0, 12.42, 6.96, 3.85, 12.42, 5.10, 0.28, i => [0x28c8ff, 0x22ff66, 0xff2438][i % 3], 'twinkle');

  // SCULPTED INFLATABLE GREEN-AND-RED SANTA HELICOPTER ON ROOF RIDGE (spinning candy-cane blades!)
  const heliRotor = new THREE.Group();
  {
    const hGrp = new THREE.Group();
    const hBase = lot06.p3(1.0, 13.5, 7.55);
    hGrp.position.set(hBase[0], hBase[1], hBase[2]);
    hGrp.rotation.y = lot06.rotY;
    // Rounded cockpit cabin + nose + tinted windshield + Santa pilot
    const cabin = new THREE.Mesh(new THREE.CapsuleGeometry(0.48, 0.82, 8, 12), cMats.greenGlow);
    cabin.rotation.x = Math.PI / 2; hGrp.add(cabin);
    const glass = new THREE.Mesh(new THREE.SphereGeometry(0.42, 10, 8), mats.iceBlueGlow);
    glass.position.set(0, 0.14, -0.45); hGrp.add(glass);
    const santaP = new THREE.Mesh(new THREE.SphereGeometry(0.26, 8, 6), mats.redGlow);
    santaP.position.set(0, 0.22, -0.25); hGrp.add(santaP);
    const tail = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.24, 1.45, 8), cMats.greenGlow);
    tail.rotation.x = Math.PI / 2; tail.position.set(0, 0.16, 1.15); hGrp.add(tail);
    const fin = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.56, 0.32), mats.redGlow);
    fin.position.set(0, 0.42, 1.78); hGrp.add(fin);
    for (const sx of [-0.42, 0.42]) {
      const skid = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 1.75, 6), mats.redGlow);
      skid.rotation.x = Math.PI / 2; skid.position.set(sx, -0.56, 0); hGrp.add(skid);
    }
    g.add(hGrp);
    const rp = lot06.p3(1.0, 13.5, 8.28);
    heliRotor.position.set(rp[0], rp[1], rp[2]);
    const b1 = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.08, 0.18), mats.redGlow);
    const b2 = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.08, 2.8), mats.snow);
    heliRotor.add(b1, b2);
    g.add(heliRotor);
  }

  // 2. FAR-LEFT EXTERIOR (1:1 SCALE!): SCULPTED SANTA MONSTER TRUCK + "NORTH POLE / WELCOME" CASTLE ARCH!
  // 1:1 Inflatable Santa Monster Truck (r = -8.0, d = 5.45, ~1.45 m long × 1.50 m tall!)
  {
    const tGrp = new THREE.Group();
    const tPos = lot06.p3(-7.95, 5.45, 0.08);
    tGrp.position.set(tPos[0], tPos[1], tPos[2]);
    tGrp.rotation.y = lot06.rotY - Math.PI / 2 + 0.18;
    const bed = new THREE.Mesh(new THREE.BoxGeometry(1.38, 0.44, 0.78), mats.redGlow); bed.position.set(0, 0.62, 0); tGrp.add(bed);
    const cab = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.46, 0.72), mats.redGlow); cab.position.set(-0.08, 1.04, 0); tGrp.add(cab);
    const santaHead = new THREE.Mesh(new THREE.SphereGeometry(0.18, 9, 7), mats.peach); santaHead.position.set(-0.08, 1.32, 0); tGrp.add(santaHead);
    const santaHat = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.30, 8), mats.redGlow); santaHat.position.set(-0.08, 1.54, 0); tGrp.add(santaHat);
    for (const sx of [-0.46, 0.46]) for (const sz of [-0.42, 0.42]) {
      const tire = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.22, 14), cMats.darkMetal);
      tire.rotation.x = Math.PI / 2; tire.position.set(sx, 0.28, sz); tGrp.add(tire);
      const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.24, 12), cMats.pinkGlow);
      hub.rotation.x = Math.PI / 2; hub.position.set(sx, 0.28, sz); tGrp.add(hub);
    }
    g.add(tGrp);
  }

  // 1:1 SCULPTED "NORTH POLE / WELCOME" INFLATABLE CASTLE ARCH (r = -6.15, d = 5.45 — 2.05 m walk-through opening, 3.25 m peak!)
  {
    const rA = -6.15, dA = 5.45;
    for (const side of [-1, 1]) {
      const tr = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.42, 2.35, 12), mats.elfGreen);
      const pT = lot06.p3(rA + side * 1.24, dA, 1.25); tr.position.set(pT[0], pT[1], pT[2]); grp06.add(tr);
      // Glowing castle window on turret
      grp06.add(lotBox(THREE, lot06, rA + side * 1.24 - 0.12, rA + side * 1.24 + 0.12, dA - 0.41, dA - 0.36, 1.45, 1.95, mats.warmGoldGlow));
      const roof = new THREE.Mesh(new THREE.ConeGeometry(0.48, 0.88, 12), mats.redGlow);
      const pR = lot06.p3(rA + side * 1.24, dA, 2.86); roof.position.set(pR[0], pR[1], pR[2]); grp06.add(roof);
      const fin = new THREE.Mesh(new THREE.SphereGeometry(0.08, 8, 6), mats.gold);
      const pF = lot06.p3(rA + side * 1.24, dA, 3.34); fin.position.set(pF[0], pF[1], pF[2]); grp06.add(fin);
    }
    // Candy-cane striped segmented arch spanning cleanly overhead (opening 2.05 m tall!)
    for (let k = 0; k < 11; k++) {
      const a = (k / 10) * Math.PI;
      const seg = new THREE.Mesh(new THREE.SphereGeometry(0.22, 10, 8), k % 2 === 0 ? mats.redGlow : mats.snow);
      const pS = lot06.p3(rA + Math.cos(a) * 1.05, dA, 1.32 + Math.sin(a) * 1.05);
      seg.position.set(pS[0], pS[1], pS[2]); grp06.add(seg);
    }
    const dome = new THREE.Mesh(new THREE.SphereGeometry(0.62, 12, 8), cMats.inflatableWhite);
    const pDm = lot06.p3(rA, dA, 3.08); dome.position.set(pDm[0], pDm[1], pDm[2]); dome.scale.set(1.25, 0.68, 0.90); grp06.add(dome);
    const npTex = api.canvasTex(256, 112, c => {
      c.fillStyle = '#ffffff'; c.fillRect(0, 0, 256, 112); c.strokeStyle = '#c62828'; c.lineWidth = 8; c.strokeRect(4, 4, 248, 104);
      c.fillStyle = '#c62828'; c.font = 'bold 34px Georgia, serif'; c.textAlign = 'center'; c.fillText('NORTH POLE', 128, 48);
      c.fillStyle = '#1b5e20'; c.font = 'bold 24px sans-serif'; c.fillText('WELCOME · WALK IN!', 128, 90);
    });
    grp06.add(lotBox(THREE, lot06, rA - 0.95, rA + 0.95, dA - 0.41, dA - 0.36, 2.15, 2.81, mats.redGlow));
    addSignPlane(THREE, g, lot06, rA, dA - 0.44, 2.48, 1.88, 0.66, npTex, 0, 0, false);

    // 1:1 Sculpted smiling gingerbread man at right base of arch (~0.85 m tall!)
    const ggHead = new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 8), cMats.ginger);
    const pGh = lot06.p3(rA + 0.88, dA - 0.32, 0.76); ggHead.position.set(pGh[0], pGh[1], pGh[2]); grp06.add(ggHead);
    const ggBody = new THREE.Mesh(new THREE.CapsuleGeometry(0.14, 0.30, 6, 8), cMats.ginger);
    const pGb = lot06.p3(rA + 0.88, dA - 0.32, 0.42); ggBody.position.set(pGb[0], pGb[1], pGb[2]); grp06.add(ggBody);
    const ggHat = new THREE.Mesh(new THREE.ConeGeometry(0.15, 0.24, 8), mats.redGlow);
    const pGt = lot06.p3(rA + 0.88, dA - 0.32, 0.98); ggHat.position.set(pGt[0], pGt[1], pGt[2]); grp06.add(ggHat);
  }

  // Front-left 1:1 white picket fence (0.55 m tall) + baby reindeer + "TWIN PINES" sign!
  grp06.add(lotBox(THREE, lot06, -4.4, -1.5, 5.55, 5.63, 0.08, 0.56, mats.whiteTrim));
  addSculptedReindeer(THREE, grp06, lot06, -3.5, 5.95, 0.08, 0.46, mats.warmGoldGlow, null, lights, 0xfff0a0);
  addSculptedReindeer(THREE, grp06, lot06, -2.5, 5.95, 0.08, 0.42, mats.warmGoldGlow, null, lights, 0xfff0a0);
  addSignPlane(THREE, g, lot06, -4.0, 5.50, 0.44, 0.78, 0.28, api.labelTex('TWIN PINES', '#f4efe0', '#2b1b10', 192, 64, 26));

  // 1:1 SCULPTED RED LIGHT-UP VESPA SCOOTER (~1.15 m long × 0.95 m tall) + YELLOW "BACK TO THE CHRISTMAS FUTURE" SIDEWALK BOARD!
  {
    const vGrp = new THREE.Group();
    const vPos = lot06.p3(-0.35, 5.05, 0.08);
    vGrp.position.set(vPos[0], vPos[1], vPos[2]);
    vGrp.rotation.y = lot06.rotY - Math.PI / 2;
    const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.18, 0.55, 6, 10), cMats.redLED);
    body.rotation.z = Math.PI / 2; body.position.set(-0.12, 0.36, 0); vGrp.add(body);
    const shield = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.60, 0.36), cMats.redLED);
    shield.position.set(0.32, 0.54, 0); shield.rotation.z = 0.22; vGrp.add(shield);
    const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.48, 6), cMats.chrome);
    bar.rotation.x = Math.PI / 2; bar.position.set(0.30, 0.86, 0); vGrp.add(bar);
    const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.075, 8, 6), mats.warmGoldGlow);
    lamp.position.set(0.39, 0.85, 0); vGrp.add(lamp);
    for (const wx of [-0.36, 0.36]) {
      const wh = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.11, 12), cMats.darkMetal);
      wh.rotation.x = Math.PI / 2; wh.position.set(wx, 0.17, 0); vGrp.add(wh);
      const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.10, 0.10, 0.13, 10), mats.warmGoldGlow);
      rim.rotation.x = Math.PI / 2; rim.position.set(wx, 0.17, 0); vGrp.add(rim);
    }
    g.add(vGrp);
  }
  const bttfBoardTex = api.canvasTex(256, 340, c => {
    c.fillStyle = '#f8d24c'; c.fillRect(0, 0, 256, 340);
    c.strokeStyle = '#c62828'; c.lineWidth = 10; c.strokeRect(6, 6, 244, 328);
    c.fillStyle = '#c62828'; c.fillRect(14, 16, 228, 96);
    c.fillStyle = '#ffeb55'; c.font = 'italic 900 22px sans-serif'; c.textAlign = 'center'; c.fillText('BACK TO THE', 128, 48);
    c.fillStyle = '#ffffff'; c.font = 'italic 900 25px sans-serif'; c.fillText('CHRISTMAS', 128, 78);
    c.fillStyle = '#ffaa22'; c.fillText('FUTURE', 128, 104);
    c.fillStyle = '#1b2230'; c.font = 'bold 17px sans-serif'; c.fillText('WALK-THROUGH MAZE', 128, 144);
    c.font = 'bold 15px sans-serif';
    c.fillText("• SANTA'S TOYSHOP", 128, 182);
    c.fillText('• 1955 SNOWFLAKE DINER', 128, 212);
    c.fillText('• FUTURE ROBOT LAB', 128, 242);
    c.fillText('• 1885 CLOCKWORK', 128, 272);
    c.fillStyle = '#b71c2c'; c.font = 'bold 16px sans-serif'; c.fillText('21906 COSALA · ENTER LEFT', 128, 314);
  });
  // Solid opaque backing board behind the yellow BTTF sidewalk poster (so it NEVER reads backwards from Bear's sleigh!)
  grp06.add(lotBox(THREE, lot06, 0.20, 0.90, 5.56, 5.62, 0.16, 1.08, cMats.signBack));
  addSignPlane(THREE, g, lot06, 0.55, 5.54, 0.62, 0.68, 0.90, bttfBoardTex, 0, 0, false);

  // Tall glowing Green & Red Cone Mega-Tree in front of the 2-story house (~3.6 m tall!)
  lights.addMegaTree(lot06, 0.75, 10.6, 0.08, 3.65, 0.94, 0.06, 12, 15, (s, k) => (k % 3 === 0 ? 0xff2838 : 0x22ff66), 'twinkle');

  // 3. RIGHT FRONT YARD (1:1 SCALE!): SCULPTED SILVER TIME-TRAVEL SLEIGH + BEAR IN GOLD ROBE + PENGUINS + REINDEER + SCULPTED RED GIFT BUG CAR!
  {
    const rS = 3.55, dS = 7.75;
    const sGrp = new THREE.Group();
    const sPos = lot06.p3(rS, dS, 0.08);
    sGrp.position.set(sPos[0], sPos[1], sPos[2]);
    sGrp.rotation.y = lot06.rotY - 0.38;
    // 1:1 Silver Metallic Time-Travel Sleigh (~2.05 m long × 1.18 m wide, waist-high side rail!)
    const floor = new THREE.Mesh(new THREE.BoxGeometry(1.98, 0.14, 1.16), mats.silverMetal); floor.position.set(0, 0.26, 0); sGrp.add(floor);
    for (const sz of [-0.55, 0.55]) {
      const side = new THREE.Mesh(new THREE.BoxGeometry(1.95, 0.56, 0.08), mats.silverMetal); side.position.set(0, 0.54, sz); sGrp.add(side);
      const scroll = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.09, 10), mats.silverMetal);
      scroll.rotation.x = Math.PI / 2; scroll.position.set(-0.98, 0.78, sz); sGrp.add(scroll);
      // Curved red-white candy-cane runners + cycling LED edge rail!
      const run = new THREE.Mesh(new THREE.BoxGeometry(2.35, 0.08, 0.07), mats.redGlow); run.position.set(-0.08, 0.10, sz * 1.02); sGrp.add(run);
      const curl = new THREE.Mesh(new THREE.TorusGeometry(0.20, 0.04, 7, 12, Math.PI), mats.redGlow);
      curl.position.set(-1.20, 0.28, sz * 1.02); curl.rotation.z = Math.PI / 2; sGrp.add(curl);
      const ledBar = new THREE.Mesh(new THREE.BoxGeometry(2.02, 0.055, 0.055), cMats.sleighEdge); ledBar.position.set(0, 0.22, sz * 1.08); sGrp.add(ledBar);
    }
    const back = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.96, 1.14), mats.silverMetal); back.position.set(0.92, 0.80, 0); sGrp.add(back);
    const front = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.62, 1.14), mats.silverMetal); front.position.set(-0.94, 0.62, 0); sGrp.add(front);
    // Chrome flux-vents on rear sides (034143942.MP.jpg!)
    for (const sz of [-0.60, 0.60]) {
      const vent = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.22, 8), cMats.chrome);
      vent.rotation.z = Math.PI / 2; vent.position.set(0.68, 0.36, sz); sGrp.add(vent);
    }
    const seat = new THREE.Mesh(new THREE.BoxGeometry(1.38, 0.22, 1.02), mats.redDark); seat.position.set(0.12, 0.44, 0); sGrp.add(seat);
    const sack = new THREE.Mesh(new THREE.SphereGeometry(0.26, 9, 7), mats.redGlow); sack.position.set(0.32, 0.72, 0.22); sGrp.add(sack);
    const wheel = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.028, 8, 16), cMats.darkMetal); wheel.position.set(-0.62, 0.88, -0.22); wheel.rotation.y = Math.PI / 2; sGrp.add(wheel);
    const frontLED = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.07, 1.22), cMats.sleighLED); frontLED.position.set(-1.04, 0.92, 0); sGrp.add(frontLED);
    // Real OUTATIME / NORTH POLE glowing blue plate on sleigh front!
    const plateTex = api.canvasTex(192, 96, c => {
      c.fillStyle = '#e8f6ff'; c.fillRect(0, 0, 192, 96); c.strokeStyle = '#1565c0'; c.lineWidth = 6; c.strokeRect(4, 4, 184, 88);
      c.fillStyle = '#1976d2'; c.font = 'bold 16px sans-serif'; c.textAlign = 'center'; c.fillText('CALIFORNIA', 96, 26);
      c.fillStyle = '#0d47a1'; c.font = 'bold 34px monospace'; c.fillText('OUTATIME', 96, 70);
    });
    const plMesh = new THREE.Mesh(new THREE.PlaneGeometry(0.46, 0.23), new THREE.MeshBasicMaterial({ map: plateTex }));
    plMesh.position.set(-1.05, 0.56, 0); plMesh.rotation.y = -Math.PI / 2; sGrp.add(plMesh);
    g.add(sGrp);
    lights.addLine(lot06, rS - 0.95, dS - 0.95, 0.24, rS + 0.95, dS - 0.95, 0.24, 0.30, 0x2299ff, 'twinkle');

    // 1:1 BEAR HIMSELF (~1.80 m tall) welcoming guests beside his sleigh in gold satin robe + beard + glowing cyan headband!
    const bP = lot06.p3(rS - 1.22, dS + 0.45, 0.08);
    const bGrp = new THREE.Group(); bGrp.position.set(bP[0], bP[1], bP[2]); bGrp.rotation.y = lot06.rotY - Math.PI / 2;
    const robe = new THREE.Mesh(new THREE.CylinderGeometry(0.20, 0.30, 1.32, 12), cMats.goldRobe); robe.position.y = 0.68; bGrp.add(robe);
    const shirt = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.85, 0.04), mats.iceBlueGlow); shirt.position.set(0, 0.82, 0.22); bGrp.add(shirt);
    for (const sx of [-1, 1]) {
      const slv = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.09, 0.48, 8), cMats.goldRobe);
      slv.position.set(sx * 0.26, 1.06, 0.10); slv.rotation.z = sx * 0.45; slv.rotation.x = 0.4; bGrp.add(slv);
    }
    const bHead = new THREE.Mesh(new THREE.SphereGeometry(0.16, 12, 9), mats.peach); bHead.position.y = 1.50; bGrp.add(bHead);
    const beard = new THREE.Mesh(new THREE.ConeGeometry(0.15, 0.28, 9), mats.snow); beard.position.set(0, 1.34, 0.09); beard.rotation.x = Math.PI; bGrp.add(beard);
    const band = new THREE.Mesh(new THREE.TorusGeometry(0.165, 0.026, 7, 16), cMats.cyanGlow); band.position.y = 1.59; band.rotation.x = Math.PI / 2; bGrp.add(band);
    g.add(bGrp);
  }

  // Two 1:1 Sculpted Blue-Lit Penguins in Red-White Striped Winter Hats (~0.72 m tall!) + "DANGER · 1.21 JINGLE-WATTS" sign!
  for (const [rPg, dPg] of [[2.35, 6.65], [4.35, 6.85]]) {
    const p1 = new THREE.Mesh(new THREE.CapsuleGeometry(0.18, 0.24, 7, 10), mats.iceBlueGlow);
    const pp1 = lot06.p3(rPg, dPg, 0.30); p1.position.set(pp1[0], pp1[1], pp1[2]); grp06.add(p1);
    const belly = new THREE.Mesh(new THREE.SphereGeometry(0.14, 8, 6), mats.snow);
    const pbl = lot06.p3(rPg, dPg - 0.10, 0.28); belly.position.set(pbl[0], pbl[1], pbl[2]); grp06.add(belly);
    const beak = new THREE.Mesh(new THREE.ConeGeometry(0.04, 0.11, 6), cMats.orangeGlow);
    const pbk = lot06.p3(rPg, dPg - 0.18, 0.48); beak.position.set(pbk[0], pbk[1], pbk[2]);
    beak.rotation.order = 'YXZ'; beak.rotation.y = lot06.rotY; beak.rotation.z = -Math.PI / 2; grp06.add(beak);
    const hat = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.28, 8), mats.redGlow);
    const ph = lot06.p3(rPg, dPg, 0.68); hat.position.set(ph[0], ph[1], ph[2]); grp06.add(hat);
    const pom = new THREE.Mesh(new THREE.SphereGeometry(0.045, 7, 6), mats.snow);
    const ppom = lot06.p3(rPg, dPg, 0.83); pom.position.set(ppom[0], ppom[1], ppom[2]); grp06.add(pom);
  }
  const jwTex = api.canvasTex(256, 128, c => {
    c.fillStyle = '#c62828'; c.fillRect(0, 0, 256, 46); c.fillStyle = '#f4f6fa'; c.fillRect(0, 46, 256, 82);
    c.fillStyle = '#ffffff'; c.font = 'bold 28px sans-serif'; c.textAlign = 'center'; c.fillText('DANGER', 128, 34);
    c.fillStyle = '#111'; c.font = 'bold 22px monospace'; c.fillText('FLUX CAPACITOR', 128, 78);
    c.fillStyle = '#1976d2'; c.font = 'bold 18px sans-serif'; c.fillText('1.21 JINGLE-WATTS', 128, 110);
  });
  addSignPlane(THREE, g, lot06, 2.35, 6.28, 0.32, 0.52, 0.28, jwTex);

  // 1:1 Prancing Golden Wire Reindeer + Multicolor Flocked Tree
  addSculptedReindeer(THREE, grp06, lot06, 4.95, 7.35, 0.08, 0.96, mats.warmGoldGlow, null, lights, 0xffdf77, -0.4);
  addSculptedReindeer(THREE, grp06, lot06, 4.15, 6.35, 0.08, 0.66, mats.warmGoldGlow, null, lights, 0xffdf77, -0.3);
  const fCone = new THREE.Mesh(new THREE.ConeGeometry(0.72, 2.35, 10), mats.snow);
  const pf = lot06.p3(5.65, 9.5, 1.25); fCone.position.set(pf[0], pf[1], pf[2]); grp06.add(fCone);
  lights.addMegaTree(lot06, 5.65, 9.5, 0.16, 2.28, 0.76, 0.06, 10, 12, (s, k) => MULTI_PAL[(s + k) % MULTI_PAL.length], 'twinkle');

  // 1:1 SCULPTED RED LIGHT-UP RETRO VW BUG CAR (~1.35 m long × 0.86 m tall + 0.42 m wrapped green gift box on roof!)
  {
    const cGrp = new THREE.Group();
    const cPos = lot06.p3(5.35, 5.18, 0.08);
    cGrp.position.set(cPos[0], cPos[1], cPos[2]);
    cGrp.rotation.y = lot06.rotY - Math.PI / 2 - 0.12;
    // Rounded VW Bug body + curved beetle dome roof + fenders + front wreath + headlights!
    const low = new THREE.Mesh(new THREE.CapsuleGeometry(0.24, 0.88, 8, 12), cMats.redLED);
    low.rotation.z = Math.PI / 2; low.scale.set(1.0, 1.0, 1.45); low.position.set(0, 0.36, 0); cGrp.add(low);
    const dome = new THREE.Mesh(new THREE.SphereGeometry(0.44, 12, 9, 0, Math.PI * 2, 0, Math.PI * 0.55), cMats.redLED);
    dome.scale.set(1.22, 0.92, 0.88); dome.position.set(-0.04, 0.44, 0); cGrp.add(dome);
    const wreath = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.04, 7, 12), cMats.greenGlow);
    wreath.rotation.y = Math.PI / 2; wreath.position.set(-0.68, 0.36, 0); cGrp.add(wreath);
    // Tied giant green wrapped present on top of the bug roof (034356639.jpg!)
    const gBox = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.38, 0.42), mats.elfGreen); gBox.position.set(-0.04, 1.02, 0); cGrp.add(gBox);
    const gRib1 = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.40, 0.08), mats.gold); gRib1.position.set(-0.04, 1.02, 0); cGrp.add(gRib1);
    const gRib2 = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.40, 0.44), mats.gold); gRib2.position.set(-0.04, 1.02, 0); cGrp.add(gRib2);
    for (const wx of [-0.42, 0.42]) for (const wz of [-0.36, 0.36]) {
      const wh = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.19, 0.12, 12), cMats.darkMetal);
      wh.rotation.x = Math.PI / 2; wh.position.set(wx, 0.19, wz); cGrp.add(wh);
      const hub = new THREE.Mesh(new THREE.TorusGeometry(0.13, 0.025, 6, 12), mats.warmGoldGlow);
      hub.position.set(wx, 0.19, wz + (wz > 0 ? 0.07 : -0.07)); cGrp.add(hub);
    }
    g.add(cGrp);
  }
  // 1:1 Red Wooden North Pole Directional Signpost w/ solid wood planks behind text (never mirrored from behind!)
  grp06.add(lotBox(THREE, lot06, 6.82, 6.94, 5.55, 5.67, 0.08, 2.0, cMats.woodWarm));
  for (const [hh, wP, hP, txt, sz] of [[1.68, 0.86, 0.26, 'NORTH POLE', 26], [1.36, 0.82, 0.23, 'REINDEER BARN', 22], [1.06, 0.78, 0.22, 'STORYTIME', 22]]) {
    grp06.add(lotBox(THREE, lot06, 6.88 - wP * 0.5, 6.88 + wP * 0.5, 5.52, 5.57, hh - hP * 0.5, hh + hP * 0.5, cMats.dinerRed));
    addSignPlane(THREE, g, lot06, 6.88, 5.50, hh, wP, hP, api.labelTex(txt, '#b71c2c', '#fff4cc', 192, 56, sz), 0, 0, false);
  }

  // 4. BEAR'S 1:1 4-ROOM WALK-THROUGH POP-UP CANOPY MAZE (r = -7.8..-1.4, d = 6.2..12.6 — 6.4 m × 6.4 m = 2x2 10x10-ft bays!)
  // Translucent warm-lit white pop-up tent canopy (eaves 2.48 m, pitched peak 3.06 m + SEALED triangular gable ends — zero sky leaks!)
  grp06.add(lotSlopedSlab(THREE, lot06, -7.9, -1.3, 6.1, 2.48, 9.4, 3.06, 0.08, cMats.tentRoof));
  grp06.add(lotSlopedSlab(THREE, lot06, -7.9, -1.3, 9.4, 3.06, 12.7, 2.48, 0.08, cMats.tentRoof));
  // Seal the left & right triangular roof gables cleanly with white canopy fabric!
  {
    const mkTentGable = rPos => {
      const sh = new THREE.Shape();
      sh.moveTo(6.15, 2.45); sh.lineTo(12.65, 2.45); sh.lineTo(9.4, 3.04); sh.closePath();
      const geo = new THREE.ShapeGeometry(sh);
      const pos = geo.attributes.position;
      for (let i = 0; i < pos.count; i++) {
        const w = lot06.p3(rPos, pos.getX(i), pos.getY(i));
        pos.setXYZ(i, w[0], w[1], w[2]);
      }
      geo.computeVertexNormals();
      return new THREE.Mesh(geo, cMats.tentRoof);
    };
    g.add(mkTentGable(-7.78), mkTentGable(-1.42));
  }
  lights.addLine(lot06, -7.8, 6.08, 2.44, -1.35, 6.08, 2.44, 0.34, i => (i % 2 === 0 ? 0xff3444 : 0xffe8a0), 'twinkle');

  const addMazeWall = (r0, r1, d0, d1, mat = cMats.woodWarm) => {
    grp06.add(lotBox(THREE, lot06, r0, r1, d0, d1, MAZE_H, 2.52, mat));
    addSolidBox(pk, lot06, r0, r1, d0, d1, 2.52);
  };
  // Outer canopy enclosure (Entry doorway r = -7.0..-5.3, d = 6.2; Exit doorway r = -1.52..-1.36, d = 6.9..8.7!)
  addMazeWall(-7.8, -7.62, 6.2, 12.6, cMats.woodWarm);      // Left outer wall
  addMazeWall(-7.8, -1.4, 12.42, 12.6, cMats.cyberWall);   // Back outer wall
  addMazeWall(-7.8, -7.0, 6.2, 6.38, cMats.woodWarm);      // Front-left stub
  addMazeWall(-5.3, -1.4, 6.2, 6.38, cMats.barnWood);      // Front tapestry wall
  addMazeWall(-1.58, -1.4, 6.2, 6.9, cMats.barnWood);      // Right front stub
  addMazeWall(-1.58, -1.4, 8.7, 12.6, cMats.cyberWall);    // Right rear wall

  // Center Spine Wall (r = -4.7..-4.52) with 1.85 m Cyber Laser Portal doorway at d = 10.2..12.05 (Room 2 -> Room 3!)
  addMazeWall(-4.7, -4.52, 6.38, 10.2, cMats.woodWarm);
  addMazeWall(-4.7, -4.52, 12.05, 12.42, cMats.cyberWall);

  // Mid Cross Wall (d = 9.32..9.50) with 2 wide 1.85 m doorways:
  //   Left doorway (Room 1 -> Room 2) at r = -7.1..-5.25
  //   Right doorway (Room 3 -> Room 4) at r = -3.85..-2.0
  addMazeWall(-7.62, -7.1, 9.32, 9.50, cMats.woodWarm);
  addMazeWall(-5.25, -3.85, 9.32, 9.50, cMats.dinerRed);
  addMazeWall(-2.0, -1.58, 9.32, 9.50, cMats.barnWood);

  // Front Exterior Tapestry Mural draping the tent front wall behind the white picket fence (034356639.jpg!)
  const tapTex = api.canvasTex(512, 256, c => {
    const gr = c.createLinearGradient(0, 0, 0, 256);
    gr.addColorStop(0, '#5a1e18'); gr.addColorStop(1, '#34160e');
    c.fillStyle = gr; c.fillRect(0, 0, 512, 256);
    c.strokeStyle = '#1c5e2c'; c.lineWidth = 22;
    for (let x = 0; x < 512; x += 170) { c.beginPath(); c.arc(x + 85, 8, 92, 0.15 * Math.PI, 0.85 * Math.PI); c.stroke(); }
    c.strokeStyle = '#ffdf77'; c.lineWidth = 6; c.beginPath(); c.arc(145, 148, 56, 0, Math.PI * 2); c.stroke();
    c.fillStyle = '#b71c2c'; c.fillRect(255, 86, 215, 134);
    c.strokeStyle = '#e5b842'; c.lineWidth = 6; c.strokeRect(255, 86, 215, 134);
    c.fillStyle = '#ffdd44'; c.font = 'italic 900 22px sans-serif'; c.textAlign = 'center'; c.fillText('BACK TO THE', 362, 126);
    c.fillStyle = '#fff4e0'; c.font = 'italic 900 24px sans-serif'; c.fillText('CHRISTMAS', 362, 160);
    c.fillStyle = '#ff9830'; c.fillText('FUTURE', 362, 194);
    c.fillStyle = '#ffe878';
    for (let i = 0; i < 24; i++) { c.beginPath(); c.arc(16 + i * 21, 24 + Math.sin(i * 0.9) * 18, 4.5, 0, Math.PI * 2); c.fill(); }
  });
  addSignPlane(THREE, g, lot06, -3.35, 6.16, 1.32, 3.85, 2.22, tapTex);
  // Entry Roman-Numeral Clock Portal Header right inside the arch!
  addSignPlane(THREE, g, lot06, -6.15, 6.44, 2.15, 1.55, 0.42, api.labelTex('TIME PORTAL · ENTER', '#2a180c', '#ffe290', 256, 72, 22));

  // --- ROOM 1 (r = -7.6..-4.7, d = 6.4..9.3): SANTA'S TOYSHOP (033433140.jpg!) ---
  // Painted warm workshop shelves + pinned blueprints & Hill Valley clock mural on left wall!
  const toyWallTex = api.canvasTex(512, 256, c => {
    c.fillStyle = '#5c341d'; c.fillRect(0, 0, 512, 256);
    for (let y = 0; y < 256; y += 32) { c.fillStyle = 'rgba(0,0,0,0.16)'; c.fillRect(0, y, 512, 3); }
    // Wooden toy shelves & pinned blue/white clock-tower & flux blueprints (033433140.jpg!)
    c.fillStyle = '#8b4d28'; c.fillRect(16, 118, 220, 12); c.fillRect(16, 184, 220, 12);
    c.fillStyle = '#c83434'; c.fillRect(34, 82, 34, 36); c.fillStyle = '#388e3c'; c.fillRect(80, 74, 26, 44);
    c.fillStyle = '#e6b830'; c.beginPath(); c.arc(150, 98, 20, 0, Math.PI * 2); c.fill();
    // Pinned blueprints & clock photo on upper right
    c.fillStyle = '#2266cc'; c.fillRect(268, 22, 92, 66);
    c.strokeStyle = '#ffffff'; c.lineWidth = 2; c.strokeRect(276, 30, 76, 50);
    c.fillStyle = '#f4efe6'; c.fillRect(374, 26, 108, 86);
    c.strokeStyle = '#222'; c.lineWidth = 4; c.beginPath(); c.arc(428, 68, 30, 0, Math.PI * 2); c.stroke();
    c.beginPath(); c.moveTo(428, 68); c.lineTo(412, 54); c.moveTo(428, 68); c.lineTo(444, 48); c.stroke();
  });
  addSignPlane(THREE, g, lot06, -7.58, 7.85, 1.52, 2.75, 1.42, toyWallTex, 0, Math.PI / 2);

  // Red wooden "SANTA'S TOYSHOP" workbench + red toolbox + vintage cathedral radio + nutcracker + gnome (resting on MAZE_H!)
  grp06.add(lotBox(THREE, lot06, -7.58, -6.92, 6.75, 8.75, MAZE_H, MAZE_H + 0.76, cMats.dinerRed));
  addSignPlane(THREE, g, lot06, -6.89, 7.75, MAZE_H + 0.40, 1.88, 0.34, api.labelTex("SANTA'S TOYSHOP", '#a81c28', '#fff4e0', 384, 72, 34), 0, Math.PI / 2, false);
  grp06.add(lotBox(THREE, lot06, -7.45, -7.08, 6.95, 7.45, MAZE_H + 0.76, MAZE_H + 1.07, mats.redGlow));
  const rad = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.18, 10, 1, false, 0, Math.PI), cMats.woodWarm);
  const pRd = lot06.p3(-7.26, 7.85, MAZE_H + 0.90); rad.position.set(pRd[0], pRd[1], pRd[2]);
  rad.rotation.order = 'YXZ'; rad.rotation.y = lot06.rotY; rad.rotation.z = Math.PI / 2; grp06.add(rad);
  const gnB = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.11, 0.22, 8), mats.redGlow);
  const pGn = lot06.p3(-7.24, 8.32, MAZE_H + 0.87); gnB.position.set(pGn[0], pGn[1], pGn[2]); grp06.add(gnB);
  const gnH = new THREE.Mesh(new THREE.ConeGeometry(0.10, 0.22, 8), mats.redGlow);
  gnH.position.set(pGn[0], pGn[1] + 0.22, pGn[2]); grp06.add(gnH);

  // ICONIC 1:1 TIERED GREEN GLITTER CHRISTMAS TREE WITH COLORFUL POM-POMS & DANGLING STRIPED ELF LEGS (resting on MAZE_H!)
  {
    const rTr = -7.12, dTr = 8.95;
    grp06.add(lotBox(THREE, lot06, rTr - 0.26, rTr + 0.26, dTr - 0.26, dTr + 0.26, MAZE_H, MAZE_H + 0.36, cMats.darkPine));
    for (let k = 0; k < 4; k++) {
      const cone = new THREE.Mesh(new THREE.ConeGeometry(0.42 - k * 0.08, 0.42, 12), cMats.glitterGreen);
      const pC = lot06.p3(rTr, dTr, MAZE_H + 0.54 + k * 0.30); cone.position.set(pC[0], pC[1], pC[2]); grp06.add(cone);
      for (let m = 0; m < 5; m++) {
        const a = (m / 5) * Math.PI * 2 + k;
        const radP = (0.36 - k * 0.07);
        lights.pushStatic(lot06.p3(rTr + Math.cos(a) * radP, dTr + Math.sin(a) * radP, MAZE_H + 0.46 + k * 0.30), MULTI_PAL[(k + m) % MULTI_PAL.length]);
      }
    }
    const starT = new THREE.Mesh(new THREE.OctahedronGeometry(0.14, 0), mats.warmGoldGlow);
    const pSt = lot06.p3(rTr, dTr, MAZE_H + 1.80); starT.position.set(pSt[0], pSt[1], pSt[2]); grp06.add(starT);
    for (const dd of [-0.11, 0.11]) {
      for (let st = 0; st < 4; st++) {
        const seg = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.038, 0.10, 7), st % 2 === 0 ? mats.redGlow : mats.snow);
        const pL = lot06.p3(rTr + 0.24 + st * 0.06, dTr + dd, MAZE_H + 0.34 - st * 0.075);
        seg.position.set(pL[0], pL[1], pL[2]); seg.rotation.y = lot06.rotY; seg.rotation.z = -0.58; grp06.add(seg);
      }
      const shoe = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.08, 0.08), mats.elfGreen);
      const pSh = lot06.p3(rTr + 0.50, dTr + dd, MAZE_H + 0.08); shoe.position.set(pSh[0], pSh[1], pSh[2]); shoe.rotation.y = lot06.rotY; grp06.add(shoe);
    }
  }
  // Glowing snowy mullioned wooden window on right divider wall (sheet_1 row 3 col 1!)
  const winTex = api.canvasTex(192, 256, c => {
    c.fillStyle = '#182c58'; c.fillRect(0, 0, 192, 256);
    c.fillStyle = '#ffffff'; for (let i = 0; i < 38; i++) { c.beginPath(); c.arc((i * 37) % 180 + 6, (i * 53) % 244 + 6, 3, 0, Math.PI * 2); c.fill(); }
    c.strokeStyle = '#9e5a28'; c.lineWidth = 14; c.strokeRect(7, 7, 178, 242);
    c.beginPath(); c.moveTo(96, 0); c.lineTo(96, 256); c.moveTo(0, 128); c.lineTo(192, 128); c.stroke();
  });
  addSignPlane(THREE, g, lot06, -4.74, 7.85, 1.38, 0.92, 1.18, winTex, 0, -Math.PI / 2);
  lights.addLine(lot06, -7.4, 6.7, 2.34, -4.9, 9.1, 2.34, 0.38, i => MULTI_PAL[i % MULTI_PAL.length], 'twinkle');

  // --- ROOM 2 (r = -7.6..-4.7, d = 9.5..12.4): 1955 "ENCHANTMENT UNDER THE SNOWFLAKES" DINER! ---
  // Crisp high-contrast black-and-white checkered floor sitting cleanly ON TOP of MAZE_H (0.28 + 0.025 = 0.305 m — 100% ZERO grass!)
  const chkTex = api.canvasTex(256, 256, c => {
    for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) {
      c.fillStyle = (x + y) % 2 === 0 ? '#f8f8f4' : '#161820'; c.fillRect(x * 32, y * 32, 32, 32);
    }
  });
  const chkFloor = new THREE.Mesh(new THREE.PlaneGeometry(2.90, 2.90), new THREE.MeshBasicMaterial({ map: chkTex, side: THREE.DoubleSide }));
  const pCF = lot06.p3(-6.15, 10.95, MAZE_H + 0.025); chkFloor.position.set(pCF[0], pCF[1], pCF[2]);
  chkFloor.rotation.order = 'YXZ'; chkFloor.rotation.y = lot06.rotY - Math.PI / 2; chkFloor.rotation.x = -Math.PI / 2; g.add(chkFloor);
  // Dark Cyber grid floor in Room 3 (r = -4.5..-1.5, d = 9.5..12.4) at MAZE_H + 0.025!
  const cyberFloorTex = api.canvasTex(256, 256, c => {
    c.fillStyle = '#0a1024'; c.fillRect(0, 0, 256, 256);
    c.strokeStyle = 'rgba(40,184,255,0.45)'; c.lineWidth = 3;
    for (let i = 0; i <= 256; i += 32) { c.beginPath(); c.moveTo(i, 0); c.lineTo(i, 256); c.moveTo(0, i); c.lineTo(256, i); c.stroke(); }
  });
  const cybFloor = new THREE.Mesh(new THREE.PlaneGeometry(2.95, 2.90), new THREE.MeshBasicMaterial({ map: cyberFloorTex, side: THREE.DoubleSide }));
  const pCyF = lot06.p3(-3.0, 10.95, MAZE_H + 0.025); cybFloor.position.set(pCyF[0], pCyF[1], pCyF[2]);
  cybFloor.rotation.order = 'YXZ'; cybFloor.rotation.y = lot06.rotY - Math.PI / 2; cybFloor.rotation.x = -Math.PI / 2; g.add(cybFloor);

  // Sculpted Red Tufted Diner Booth along back wall + Checkered Table w/ 3D Burgers, Pink Milkshakes & Vinyl Records (on MAZE_H!)
  grp06.add(lotBox(THREE, lot06, -7.52, -5.35, 11.75, 12.36, MAZE_H, MAZE_H + 0.94, cMats.dinerRed));
  grp06.add(lotBox(THREE, lot06, -7.35, -5.55, 11.02, 11.68, MAZE_H, MAZE_H + 0.62, mats.redGlow));
  const tblTex = api.canvasTex(128, 128, c => {
    for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) {
      c.fillStyle = (x + y) % 2 === 0 ? '#ffffff' : '#d62430'; c.fillRect(x * 16, y * 16, 16, 16);
    }
  });
  const tblTop = new THREE.Mesh(new THREE.PlaneGeometry(1.78, 0.64), new THREE.MeshBasicMaterial({ map: tblTex, side: THREE.DoubleSide }));
  const pTT = lot06.p3(-6.45, 11.35, MAZE_H + 0.635); tblTop.position.set(pTT[0], pTT[1], pTT[2]);
  tblTop.rotation.order = 'YXZ'; tblTop.rotation.y = lot06.rotY - Math.PI / 2; tblTop.rotation.x = -Math.PI / 2; g.add(tblTop);
  for (const rSh of [-6.95, -5.95]) {
    const shake = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.036, 0.18, 8), cMats.pinkGlow);
    const pSh = lot06.p3(rSh, 11.35, MAZE_H + 0.72); shake.position.set(pSh[0], pSh[1], pSh[2]); grp06.add(shake);
  }
  const vinyl = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.015, 12), cMats.darkMetal);
  const pVn = lot06.p3(-6.45, 11.30, MAZE_H + 0.65); vinyl.position.set(pVn[0], pVn[1], pVn[2]); grp06.add(vinyl);

  // Retro Chrome Diner Counter + Red Barstool + Sculpted Arched 1950s Wurlitzer Jukebox along left wall (on MAZE_H!)
  grp06.add(lotBox(THREE, lot06, -7.56, -7.02, 9.65, 10.65, MAZE_H, MAZE_H + 0.84, cMats.dinerChrome));
  const stoolTop = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.07, 12), cMats.dinerRed);
  const pStl = lot06.p3(-6.72, 10.15, MAZE_H + 0.56); stoolTop.position.set(pStl[0], pStl[1], pStl[2]); grp06.add(stoolTop);
  const stoolLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.04, 0.56, 8), cMats.chrome);
  stoolLeg.position.set(pStl[0], pStl[1] - 0.28, pStl[2]); grp06.add(stoolLeg);
  grp06.add(lotBox(THREE, lot06, -7.54, -7.02, 10.75, 11.38, MAZE_H, MAZE_H + 0.96, cMats.woodWarm));
  const jukeTube = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.055, 8, 16, Math.PI), cMats.cyberPinkGlow);
  const pJk = lot06.p3(-7.01, 11.06, MAZE_H + 0.96); jukeTube.position.set(pJk[0], pJk[1], pJk[2]);
  jukeTube.rotation.y = lot06.rotY; grp06.add(jukeTube);
  const jukeCore = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.44, 12, 1, false, 0, Math.PI), cMats.cyberBlueGlow);
  jukeCore.position.set(pJk[0] - 0.22 * lot06.rx, pJk[1], pJk[2] + 0.22 * lot06.ry);
  jukeCore.rotation.order = 'YXZ'; jukeCore.rotation.y = lot06.rotY; jukeCore.rotation.z = Math.PI / 2; grp06.add(jukeCore);

  // Retro 1955 Diner Wall Mural (OPEN 24 HOURS neon, Milkshake & Burger Posters, Peppermint Wreath, Enchantment Banner!)
  const dinerMuralTex = api.canvasTex(512, 256, c => {
    c.fillStyle = '#381e46'; c.fillRect(0, 0, 512, 256);
    // OPEN 24 HOURS neon sign box
    c.strokeStyle = '#ff48bb'; c.lineWidth = 5; c.strokeRect(18, 22, 134, 96);
    c.fillStyle = '#70e8ff'; c.font = 'bold 26px sans-serif'; c.textAlign = 'center'; c.fillText('OPEN', 85, 56);
    c.fillStyle = '#ff66cc'; c.font = 'bold 28px sans-serif'; c.fillText('24 HRS', 85, 96);
    // Strawberry milkshake retro poster
    c.fillStyle = '#d82858'; c.fillRect(174, 22, 92, 126);
    c.fillStyle = '#ffb8d4'; c.beginPath(); c.moveTo(200, 128); c.lineTo(240, 128); c.lineTo(248, 62); c.lineTo(192, 62); c.closePath(); c.fill();
    c.fillStyle = '#ffffff'; c.beginPath(); c.arc(220, 56, 22, 0, Math.PI * 2); c.fill();
    // Classic burger poster
    c.fillStyle = '#284898'; c.fillRect(282, 22, 92, 126);
    c.fillStyle = '#e89638'; c.beginPath(); c.arc(328, 86, 28, Math.PI, 0); c.fill();
    c.fillStyle = '#5c2c16'; c.fillRect(298, 86, 60, 14);
    c.fillStyle = '#e89638'; c.fillRect(300, 100, 56, 12);
    // SHAKES & MALTS menu board
    c.fillStyle = '#141a28'; c.fillRect(390, 22, 106, 126); c.strokeStyle = '#ff88cc'; c.lineWidth = 3; c.strokeRect(394, 26, 98, 118);
    c.fillStyle = '#ff98d4'; c.font = 'bold 16px sans-serif'; c.fillText('SHAKES', 443, 56); c.fillText('& MALTS', 443, 78);
    c.fillStyle = '#ffffff'; c.font = '13px monospace'; c.fillText('VANILLA .50', 443, 108); c.fillText('CHOC    .55', 443, 128);
    // Glowing giant peppermint wreath bottom-left!
    c.fillStyle = '#ffffff'; c.beginPath(); c.arc(85, 194, 44, 0, Math.PI * 2); c.fill();
    c.strokeStyle = '#e52030'; c.lineWidth = 8;
    for (let r = 10; r <= 36; r += 12) { c.beginPath(); c.arc(85, 194, r, 0, Math.PI * 1.45); c.stroke(); }
  });
  addSignPlane(THREE, g, lot06, -7.58, 10.95, 1.56, 2.75, 1.38, dinerMuralTex, 0, Math.PI / 2);
  addSignPlane(THREE, g, lot06, -6.15, 12.36, 1.98, 2.65, 0.58, api.labelTex('ENCHANTMENT UNDER THE SNOWFLAKES', '#1e2c64', '#a8f2ff', 512, 96, 22));
  lights.addLine(lot06, -7.4, 9.7, 2.34, -4.85, 12.2, 2.34, 0.42, i => (i % 2 === 0 ? 0xff4899 : 0x66ddff), 'twinkle');

  // --- ROOM 3 (r = -4.5..-1.5, d = 9.5..12.4): CYBER FUTURE BLUE LASER CORRIDOR & ROBOT LAB (sheet_2 row 1-3!) ---
  // High-detail sci-fi server-rack & neon blue corridor mural lining back & right walls!
  const cyberWallTex = api.canvasTex(512, 256, c => {
    const gr = c.createLinearGradient(0, 0, 0, 256);
    gr.addColorStop(0, '#0a1438'); gr.addColorStop(0.5, '#12245c'); gr.addColorStop(1, '#080e24');
    c.fillStyle = gr; c.fillRect(0, 0, 512, 256);
    for (let x = 12; x < 500; x += 48) {
      c.fillStyle = '#070b1a'; c.fillRect(x, 16, 36, 224);
      c.strokeStyle = '#28a8ff'; c.lineWidth = 2; c.strokeRect(x, 16, 36, 224);
      for (let y = 26; y < 228; y += 16) {
        c.fillStyle = (x + y) % 3 === 0 ? '#38eeff' : (x + y) % 5 === 0 ? '#ff44cc' : '#22ff88';
        c.fillRect(x + 6, y, 24, 4);
      }
    }
  });
  addSignPlane(THREE, g, lot06, -3.0, 12.38, 1.32, 2.85, 2.25, cyberWallTex);
  addSignPlane(THREE, g, lot06, -1.60, 10.95, 1.32, 2.75, 2.25, cyberWallTex, 0, -Math.PI / 2);

  // Tall glowing electric-blue & white vertical LIGHT PILLARS flanking doorway & corridor!
  for (const [rP, dP] of [[-4.42, 10.2], [-4.42, 12.05], [-3.0, 12.32], [-1.66, 12.05], [-1.66, 10.1]]) {
    const pil = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 2.34, 8), cMats.cyberWhiteGlow);
    const pP = lot06.p3(rP, dP, 1.25); pil.position.set(pP[0], pP[1], pP[2]); g.add(pil);
  }
  // Robot & Hologram Control Table along back-right wall (on MAZE_H!)
  grp06.add(lotBox(THREE, lot06, -4.1, -1.8, 11.65, 12.36, MAZE_H, MAZE_H + 0.72, cMats.cyberWall));
  grp06.add(lotBox(THREE, lot06, -4.14, -1.76, 11.62, 11.68, MAZE_H + 0.70, MAZE_H + 0.75, cMats.cyberWhiteGlow));
  const cyberOrbs = [];
  for (const [rRb, sc] of [[-3.65, 0.72], [-2.95, 1.0], [-2.25, 0.72]]) {
    const rb = new THREE.Mesh(new THREE.BoxGeometry(0.20 * sc, 0.28 * sc, 0.18 * sc), cMats.robotWhite);
    const pR = lot06.p3(rRb, 12.02, MAZE_H + 0.74 + 0.22 * sc); rb.position.set(pR[0], pR[1], pR[2]); grp06.add(rb);
    const rh = new THREE.Mesh(new THREE.BoxGeometry(0.15 * sc, 0.14 * sc, 0.15 * sc), cMats.robotWhite);
    rh.position.set(pR[0], pR[1] + 0.23 * sc, pR[2]); grp06.add(rh);
    const visor = new THREE.Mesh(new THREE.BoxGeometry(0.12 * sc, 0.04 * sc, 0.04 * sc), cMats.cyberBlueGlow);
    const pV = lot06.p3(rRb, 11.93, MAZE_H + 0.74 + 0.45 * sc); visor.position.set(pV[0], pV[1], pV[2]); visor.rotation.y = lot06.rotY - Math.PI / 2; grp06.add(visor);
  }
  for (const [rOb, colM] of [[-3.30, cMats.cyberBlueGlow], [-2.60, cMats.cyberPinkGlow]]) {
    const orb = new THREE.Mesh(new THREE.IcosahedronGeometry(0.13, 1), colM);
    const pO = lot06.p3(rOb, 11.90, MAZE_H + 0.88); orb.position.set(pO[0], pO[1], pO[2]); g.add(orb);
    cyberOrbs.push(orb);
  }
  const tickerTex = api.canvasTex(512, 80, c => {
    c.fillStyle = '#080c14'; c.fillRect(0, 0, 512, 80); c.strokeStyle = '#22ee66'; c.lineWidth = 4; c.strokeRect(4, 4, 504, 72);
    c.fillStyle = '#ff3838'; c.font = 'bold 30px monospace'; c.textAlign = 'center'; c.fillText('MERRY TIME-MAS! · 2026', 256, 52);
  });
  addSignPlane(THREE, g, lot06, -2.95, 12.25, 1.98, 2.25, 0.38, tickerTex);
  lights.addLine(lot06, -4.3, 9.7, 2.34, -1.7, 12.2, 2.34, 0.38, i => (i % 2 === 0 ? 0x28b8ff : 0xcc44ff), 'twinkle');

  // --- ROOM 4 (r = -4.5..-1.5, d = 6.4..9.3): 1885 WILD WEST BLACKBOARD & STEAMPUNK CLOCKWORK FINALE! ---
  // Giant Pine-Garlanded Chalk Blackboard on spine wall (sheet_2 row 4 col 4!)
  const chalkTex = api.canvasTex(512, 256, c => {
    c.fillStyle = '#14191e'; c.fillRect(0, 0, 512, 256);
    c.strokeStyle = '#246634'; c.lineWidth = 14; c.beginPath(); c.moveTo(0, 12); c.lineTo(512, 12); c.stroke();
    c.strokeStyle = 'rgba(255,255,255,0.88)'; c.lineWidth = 3;
    c.beginPath(); c.moveTo(36, 214); c.lineTo(476, 214); c.stroke();
    c.fillStyle = '#ffffff'; c.font = 'bold 24px monospace'; c.textAlign = 'center';
    c.fillText('1885   1955   1985   2026', 256, 244);
    c.fillStyle = '#88f0ff'; c.font = 'bold 26px monospace'; c.fillText('1.21 JINGLE-WATTS!', 342, 82);
    c.beginPath(); c.moveTo(148, 192); c.lineTo(182, 114); c.lineTo(216, 192); c.stroke();
    c.beginPath(); c.moveTo(192, 36); c.lineTo(172, 78); c.lineTo(198, 78); c.lineTo(180, 112); c.stroke();
    c.fillStyle = '#e8d8b8'; c.fillRect(24, 38, 86, 108);
    c.fillStyle = '#3a2210'; c.font = 'bold 16px Georgia, serif'; c.fillText('WANTED', 67, 62);
    c.font = '12px sans-serif'; c.fillText('GRINCHY', 67, 86); c.fillText('REWARD!', 67, 132);
  });
  addSignPlane(THREE, g, lot06, -4.48, 7.85, 1.38, 2.45, 1.24, chalkTex, 0, Math.PI / 2);

  // Red-Velvet Draped Wooden Chair + Steampunk Clockwork Gears Wall Mural + 3D Spinning Brass Gears!
  grp06.add(lotBox(THREE, lot06, -4.25, -3.65, 6.48, 7.05, MAZE_H, MAZE_H + 0.40, cMats.barnWood));
  grp06.add(lotBox(THREE, lot06, -4.25, -3.65, 6.44, 6.56, MAZE_H + 0.40, MAZE_H + 1.18, cMats.velvetRed));
  const gearWallTex = api.canvasTex(256, 256, c => {
    c.fillStyle = '#3e2414'; c.fillRect(0, 0, 256, 256);
    c.strokeStyle = '#c8922c'; c.lineWidth = 10;
    for (const [x, y, r] of [[80, 90, 52], [176, 132, 44], [110, 192, 38]]) {
      c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.stroke();
      c.beginPath(); c.arc(x, y, r * 0.45, 0, Math.PI * 2); c.stroke();
    }
  });
  addSignPlane(THREE, g, lot06, -2.55, 6.42, 1.35, 1.85, 1.65, gearWallTex);
  const clockGears = [];
  for (const [rG, hG, radG, dir] of [[-2.95, 1.62, 0.32, 1], [-2.35, 1.28, 0.25, -1.3], [-2.68, 0.96, 0.20, 1.6]]) {
    const gear = new THREE.Mesh(new THREE.TorusGeometry(radG, 0.06, 6, 10), cMats.brass);
    const pGr = lot06.p3(rG, 6.48, hG); gear.position.set(pGr[0], pGr[1], pGr[2]);
    gear.rotation.y = lot06.rotY - Math.PI / 2;
    g.add(gear); clockGears.push({ mesh: gear, dir });
  }
  lights.addLine(lot06, -4.3, 6.7, 2.34, -1.7, 9.1, 2.34, 0.38, i => [0xff2e44, 0xffd233, 0x22ee66, 0x3399ff][i % 4], 'twinkle');
  addSignPlane(THREE, g, lot06, -1.62, 7.8, 2.12, 1.32, 0.38, api.labelTex('EXIT TO SLEIGH →', '#8b1422', '#fff4cc', 256, 72, 22), 0, -Math.PI / 2, false);

  // Exit Courtyard (r = -1.2..+0.4, d = 9.2..12.2): 1:1 Rustic Wooden Mine Cart & Reindeer right outside exit!
  grp06.add(lotBox(THREE, lot06, -0.95, -0.15, 11.2, 12.0, 0.08, 0.62, cMats.barnWood));
  addSculptedReindeer(THREE, grp06, lot06, -0.55, 10.1, 0.08, 0.78, mats.cedarSiding, null, lights, 0xffe088, 0.5);

  // Warm + Cyber interior lights & front showcase light
  const pt06Front = new THREE.PointLight(0xaad8ff, 2.5, 30, 1.4);
  const lp06F = lot06.p3(2.4, 7.2, 3.6); pt06Front.position.set(lp06F[0], lp06F[1], lp06F[2]); g.add(pt06Front);
  addHouseLight(pt06Front, lot06.pt(2.4, 7.2)[0], lot06.pt(2.4, 7.2)[1], 2.5);

  const pt06Warm = new THREE.PointLight(0xffd490, 2.1, 14, 1.5);
  const lp06W = lot06.p3(-6.1, 8.2, 2.2); pt06Warm.position.set(lp06W[0], lp06W[1], lp06W[2]); g.add(pt06Warm);
  addHouseLight(pt06Warm, lot06.pt(-6.1, 8.2)[0], lot06.pt(-6.1, 8.2)[1], 2.1);

  const pt06Cyber = new THREE.PointLight(0x3898ff, 2.3, 12, 1.5);
  const lp06C = lot06.p3(-3.0, 10.9, 2.1); pt06Cyber.position.set(lp06C[0], lp06C[1], lp06C[2]); g.add(pt06Cyber);
  addHouseLight(pt06Cyber, lot06.pt(-3.0, 10.9)[0], lot06.pt(-3.0, 10.9)[1], 2.3);

  // 5 Real-Life Interactive Stations at 21906 Cosala (calibrated to new 1:1 coordinates!)
  addHotspot(lot06, 'bear_sleigh', 3.4, 6.2, 0.08, 2.2, "🛷 Sit in Bear's Time Sleigh", () => {
    IX.sleighBoost = 6.5;
    const sp = lot06.pt(3.55, 7.7);
    if (typeof api.teleportLocal === 'function') api.teleportLocal(pk.place, sp[0], sp[1], stop21906.viewAng + Math.PI - 0.35);
    spawnBurst(lot06, 3.55, 7.75, 1.4, [0x28b8ff, 0xff2840, 0x22ff66, 0xffffff]);
    chime([[392, 0, 0.12], [523, 0.08, 0.12], [659, 0.16, 0.14], [784, 0.24, 0.16], [1046, 0.32, 0.32]], 'sawtooth', 0.055);
    api.banner('⚡ 1.21 Jingle-Watts!', "Seated in Bear's Time-Travel Sleigh — say cheese with Bear!");
  });
  addHotspot(lot06, 'bear_jukebox', -6.2, 10.8, MAZE_H + 0.03, 1.9, '🎵 Play 1955 Diner Jukebox', () => {
    IX.jukeboxBoost = 6.5;
    spawnBurst(lot06, -7.0, 11.0, 1.4, [0xff4899, 0x66ddff, 0xffe466]);
    chime([[523, 0, 0.11], [659, 0.10, 0.11], [784, 0.20, 0.11], [880, 0.30, 0.12], [784, 0.42, 0.11], [659, 0.52, 0.22]]);
    api.banner('🎵 Enchantment Under the Snowflakes', 'The 1955 jukebox rocks the checker-floor diner!');
  });
  addHotspot(lot06, 'bear_cyber', -3.0, 10.9, MAZE_H + 0.03, 1.9, '🤖 Activate Future Robot Console', () => {
    IX.cyberBoost = 6.5;
    spawnBurst(lot06, -3.0, 11.9, 1.3, [0x28b8ff, 0xff38b8, 0xffffff]);
    chime([[880, 0, 0.08], [1175, 0.07, 0.08], [659, 0.14, 0.08], [1318, 0.21, 0.22]], 'sine', 0.07);
    api.banner('🤖 Future Lab Activated!', 'Plasma orbs & blue laser pillars hit hyper-pulse!');
  });
  addHotspot(lot06, 'bear_clock', -3.0, 7.6, MAZE_H + 0.03, 1.9, '⏰ Strike 1885 Clockwork Gears', () => {
    IX.clockBoost = 6.5;
    IX.heliBoost = 6.5;
    spawnBurst(lot06, -2.6, 6.8, 1.5, [0xffe466, 0x88f0ff, 0xffffff]);
    chime([[440, 0, 0.22], [330, 0.20, 0.24], [523, 0.42, 0.35]], 'triangle', 0.085);
    api.banner('⚡ Clockwork & Rooftop Helicopter!', "The 1885 gears spin up & Santa's roof chopper revs!");
  });
  addHotspot(lot06, 'bear_car', 5.35, 4.5, 0.08, 1.9, '🚗 Honk the Holiday Gift Car', () => {
    spawnBurst(lot06, 5.35, 5.18, 1.35, [0xff2840, 0x22ff66, 0xffe466]);
    chime([[392, 0, 0.12], [523, 0.14, 0.12], [659, 0.28, 0.22]], 'square', 0.045);
    api.banner('🚗 Beep-Beep! Happy Holidays!', "Bear's lighted red gift bug honks on Cosala!");
  });

  g.add(api.bakeByMat(grp21));
  g.add(api.bakeByMat(grp06));

  let lastGlobeDraw = -1;

  return {
    pk,
    lot21,
    lot06,
    hotspots: act.hotspots,
    hideActionBtn: act.hide,
    trigger: act.trigger,
    getState() {
      return { globeMode: IX.globeMode, done: [...act.done], activeId: act.getActiveId() };
    },
    step(dt, t, nightOn, pl) {
      const d21 = pl?.x != null ? Math.hypot(pl.x - lot21.sx, pl.y - lot21.sy) : 999;
      const d06 = pl?.x != null ? Math.hypot(pl.x - lot06.sx, pl.y - lot06.sy) : 999;
      const distMin = Math.min(d21, d06);
      if (distMin > 160) { act.hide(); return; }

      if (IX.elfSwingBoost > 0) IX.elfSwingBoost = Math.max(0, IX.elfSwingBoost - dt);
      if (IX.snowBoost21 > 0) IX.snowBoost21 = Math.max(0, IX.snowBoost21 - dt);
      if (IX.sleighBoost > 0) IX.sleighBoost = Math.max(0, IX.sleighBoost - dt);
      if (IX.jukeboxBoost > 0) IX.jukeboxBoost = Math.max(0, IX.jukeboxBoost - dt);
      if (IX.cyberBoost > 0) IX.cyberBoost = Math.max(0, IX.cyberBoost - dt);
      if (IX.clockBoost > 0) IX.clockBoost = Math.max(0, IX.clockBoost - dt);
      if (IX.heliBoost > 0) IX.heliBoost = Math.max(0, IX.heliBoost - dt);

      const swAmp = IX.elfSwingBoost > 0 ? 0.52 : 0.24;
      const swSpd = IX.elfSwingBoost > 0 ? 4.4 : 2.3;
      for (const se of swingingElves) se.piv.rotation.z = Math.sin(t * swSpd + se.phase0) * swAmp;
      for (const ta of topElfArms) ta.piv.rotation.x = ta.side * (0.28 + 0.22 * Math.sin(t * 3.8 + ta.side));
      if (t - lastGlobeDraw > 0.16 && d21 < 55) { lastGlobeDraw = t; drawSnowGlobe(t, IX.globeMode); }
      if (snow21?.pts) {
        snow21.pts.material.size = IX.snowBoost21 > 0 ? 0.34 : 0.24;
        snow21.pts.material.opacity = IX.snowBoost21 > 0 ? 0.96 : 0.80;
      }

      heliRotor.rotation.y += dt * (IX.heliBoost > 0 ? 14.0 : 4.2);
      const sleighPhase = Math.floor(t * (IX.sleighBoost > 0 ? 4.0 : 0.6)) % 3;
      const edgeCols = [0xff2438, 0x22ee66, 0x28b8ff];
      cMats.sleighEdge.color.setHex(edgeCols[sleighPhase]);
      cMats.sleighEdge.emissive.setHex(edgeCols[sleighPhase]);
      cMats.sleighLED.emissiveIntensity = IX.sleighBoost > 0 ? 2.2 : 1.42;

      const orbSpd = IX.cyberBoost > 0 ? 6.0 : 1.8;
      for (let i = 0; i < cyberOrbs.length; i++) {
        cyberOrbs[i].rotation.y += dt * orbSpd * (i === 0 ? 1 : -1);
        cyberOrbs[i].rotation.x += dt * orbSpd * 0.6;
      }
      cMats.cyberWhiteGlow.emissiveIntensity = IX.cyberBoost > 0 ? (1.4 + 0.9 * Math.sin(t * 14)) : 1.55;
      pt06Cyber.intensity = (nightOn ? 2.3 : 0.6) * (IX.cyberBoost > 0 ? (1.1 + 0.45 * Math.sin(t * 12)) : 1.0);
      pt06Warm.intensity = (nightOn ? 2.1 : 0.6) * (IX.jukeboxBoost > 0 ? (1.1 + 0.35 * Math.sin(t * 10)) : 1.0);

      const gearSpd = IX.clockBoost > 0 ? 4.8 : 0.85;
      for (const cg of clockGears) cg.mesh.rotation.z += dt * gearSpd * cg.dir;

      act.step(dt, t, nightOn, pl, distMin);
    },
  };
}
