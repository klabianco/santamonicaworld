/* Mission Viejo Christmas Lights — Cosala Flagship Twin Showcase
   Imported by places/mv_christmas.js for Stops 6 & 7 (Pack "cosala"):
     - STOP 6: 21921 Cosala (Brian & Tessa — "3× Showstopper Hall of Fame")
     - STOP 7: 21906 Cosala (Bear's Walk-Through Holiday Time Maze!)

   VERIFIED GROUND-TRUTH SOURCES (Dec 6, 2026 GPS-verified videos & high-res photos):
   - 21921 Cosala (33.64487, -117.64427): PXL_20261207_032955481.mp4 (37s full pan),
     PXL_20261207_033056243.jpg (wide exterior w/ "21921" curb), PXL_20261207_034502857.mp4 &
     PXL_20261207_034639046.mp4 (close-ups of animated snowman projection globe & swinging elves).
   - 21906 Cosala (33.64494, -117.64425): PXL_20261207_034409606.mp4 (2m06s full interior
     walkthrough of all 4 themed maze rooms!), PXL_20261207_034356639.jpg (wide exterior),
     PXL_20261207_034143942.MP.jpg & PXL_20261207_034124635.MP.jpg (silver LED time-travel sleigh
     & Bear in gold robe), PXL_20261207_033433140.jpg (Santa's Toyshop interior detail).
   - 100% IP-safe: zero copyrighted character names/logos; original festive tribute details.
*/

const MULTI_PAL = [0xff2e44, 0x22ee66, 0xffd233, 0x3399ff, 0xcc55ff];

function makeLot(stop, pk, W3, api, curbD = 5.5) {
  const [sx, sy] = stop.street;
  const [dx, dy] = stop.into;
  const [rx, ry] = stop.right;
  const pt = (r, d) => [sx + rx * r + dx * d, sy + ry * r + dy * d];
  const curb = pt(0, curbD);
  const baseY = api.packGround(pk, curb[0], curb[1]);
  const rotY = Math.atan2(dy, dx);
  const p3 = (r, d, h) => W3(sx + rx * r + dx * d, sy + ry * r + dy * d, baseY + h);
  return { stop, sx, sy, dx, dy, rx, ry, baseY, rotY, pt, p3 };
}

function addSolidBox(pk, lot, r0, r1, d0, d1, hTop) {
  const poly = [lot.pt(r0, d0), lot.pt(r1, d0), lot.pt(r1, d1), lot.pt(r0, d1)];
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
  for (const [x, y] of poly) {
    if (x < x0) x0 = x; if (x > x1) x1 = x;
    if (y < y0) y0 = y; if (y > y1) y1 = y;
  }
  const B = { p: poly, box: [x0, y0, x1, y1], base: lot.baseY - 0.5, h: hTop + 0.5, top: lot.baseY + hTop + 0.3, hero: true };
  for (let i = Math.floor(x0 / 25); i <= Math.floor(x1 / 25); i++) {
    for (let j = Math.floor(y0 / 25); j <= Math.floor(y1 / 25); j++) {
      const k = i + ',' + j;
      (pk.cells.get(k) || pk.cells.set(k, []).get(k)).push(B);
    }
  }
}

function addWalkDeck(pk, lot, r0, r1, d0, d1, hRel) {
  const poly = [lot.pt(r0, d0), lot.pt(r1, d0), lot.pt(r1, d1), lot.pt(r0, d1)];
  (pk.decks || (pk.decks = [])).push({ p: poly, h: lot.baseY + hRel });
}

function addSlopedDeck(pk, lot, r0, r1, d0, d1, hAtD) {
  const poly = [lot.pt(r0, d0), lot.pt(r1, d0), lot.pt(r1, d1), lot.pt(r0, d1)];
  (pk.decks || (pk.decks = [])).push({
    p: poly,
    h: (x, y) => {
      const d = (x - lot.sx) * lot.dx + (y - lot.sy) * lot.dy;
      return lot.baseY + hAtD(d);
    },
  });
}

function lotBox(THREE, lot, r0, r1, d0, d1, h0, h1, mat) {
  const wR = Math.abs(r1 - r0), wD = Math.abs(d1 - d0), wH = Math.abs(h1 - h0);
  const m = new THREE.Mesh(new THREE.BoxGeometry(wD, wH, wR), mat);
  const pos = lot.p3((r0 + r1) * 0.5, (d0 + d1) * 0.5, (h0 + h1) * 0.5);
  m.position.set(pos[0], pos[1], pos[2]);
  m.rotation.y = lot.rotY;
  return m;
}

function lotSlopedSlab(THREE, lot, r0, r1, dFront, hFront, dBack, hBack, thick, mat) {
  const dd = dBack - dFront, dh = hBack - hFront;
  const len = Math.hypot(dd, dh), pitch = Math.atan2(dh, dd);
  const m = new THREE.Mesh(new THREE.BoxGeometry(len, thick, Math.abs(r1 - r0)), mat);
  const pos = lot.p3((r0 + r1) * 0.5, (dFront + dBack) * 0.5, (hFront + hBack) * 0.5);
  m.position.set(pos[0], pos[1], pos[2]);
  m.rotation.order = 'YXZ'; m.rotation.y = lot.rotY; m.rotation.z = pitch;
  return m;
}

function lotGablePrism(THREE, lot, r0, r1, rPeak, d0, d1, h0, hPeak, mat) {
  const shape = new THREE.Shape();
  shape.moveTo(r0, h0); shape.lineTo(r1, h0); shape.lineTo(rPeak, hPeak); shape.closePath();
  const geo = new THREE.ExtrudeGeometry(shape, { depth: d1 - d0, bevelEnabled: false });
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const r = pos.getX(i), h = pos.getY(i), d = d0 + pos.getZ(i);
    const w = lot.p3(r, d, h);
    pos.setXYZ(i, w[0], w[1], w[2]);
  }
  geo.computeVertexNormals();
  return new THREE.Mesh(geo, mat);
}

function addSignPlane(THREE, parent, lot, r, d, h, w, ht, tex, tiltX = 0, yawExtra = 0, doubleSide = true) {
  const m = new THREE.Mesh(
    new THREE.PlaneGeometry(w, ht),
    new THREE.MeshBasicMaterial({ map: tex, transparent: true, side: doubleSide ? THREE.DoubleSide : THREE.FrontSide })
  );
  const p = lot.p3(r, d, h);
  m.position.set(p[0], p[1], p[2]);
  m.rotation.order = 'YXZ';
  m.rotation.y = lot.rotY - Math.PI / 2 + yawExtra;
  m.rotation.x = tiltX;
  parent.add(m);
  return m;
}

function addGift(THREE, grp, lot, r, d, h, sz, boxMat, ribMat) {
  grp.add(lotBox(THREE, lot, r - sz * 0.5, r + sz * 0.5, d - sz * 0.5, d + sz * 0.5, h, h + sz, boxMat));
  grp.add(lotBox(THREE, lot, r - sz * 0.1, r + sz * 0.1, d - sz * 0.52, d + sz * 0.52, h, h + sz + 0.03, ribMat));
  grp.add(lotBox(THREE, lot, r - sz * 0.52, r + sz * 0.52, d - sz * 0.1, d + sz * 0.1, h, h + sz + 0.03, ribMat));
}

function addReindeer(THREE, grp, lot, r, d, h, sc, bodyMat, lights, bulbColor, yawOff = 0) {
  const b = new THREE.Group();
  const body = new THREE.Mesh(new THREE.BoxGeometry(0.46 * sc, 0.34 * sc, 0.85 * sc), bodyMat); body.position.set(0, 0.68 * sc, 0); b.add(body);
  const neck = new THREE.Mesh(new THREE.BoxGeometry(0.24 * sc, 0.48 * sc, 0.24 * sc), bodyMat); neck.position.set(0, 1.02 * sc, 0.30 * sc); neck.rotation.x = 0.22; b.add(neck);
  const head = new THREE.Mesh(new THREE.BoxGeometry(0.26 * sc, 0.24 * sc, 0.36 * sc), bodyMat); head.position.set(0, 1.24 * sc, 0.44 * sc); b.add(head);
  for (const sx of [-0.15, 0.15]) for (const sz of [-0.28, 0.28]) {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.045 * sc, 0.045 * sc, 0.62 * sc, 6), bodyMat);
    leg.position.set(sx * sc, 0.31 * sc, sz * sc); b.add(leg);
  }
  for (const sx of [-1, 1]) {
    const ant = new THREE.Mesh(new THREE.CylinderGeometry(0.024 * sc, 0.03 * sc, 0.46 * sc, 5), bodyMat);
    ant.position.set(sx * 0.16 * sc, 1.48 * sc, 0.38 * sc); ant.rotation.z = -sx * 0.48; b.add(ant);
  }
  const p = lot.p3(r, d, h);
  b.position.set(p[0], p[1], p[2]);
  b.rotation.y = lot.rotY - Math.PI / 2 + yawOff;
  grp.add(b);
  if (lights && bulbColor) {
    for (let k = 0; k < 6; k++) lights.pushStatic(lot.p3(r + (k - 2.5) * 0.12 * sc, d, h + (0.65 + (k % 2) * 0.35) * sc), bulbColor);
  }
}

function addSnowman(THREE, grp, lot, r, d, h, sc, mats) {
  for (const [yy, rr] of [[0.36, 0.38], [0.88, 0.28], [1.28, 0.20]]) {
    const s = new THREE.Mesh(new THREE.SphereGeometry(rr * sc, 10, 8), mats.snow);
    const p = lot.p3(r, d, h + yy * sc); s.position.set(p[0], p[1], p[2]); grp.add(s);
  }
  const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.25 * sc, 0.25 * sc, 0.04 * sc, 10), mats.darkMetal);
  const pB = lot.p3(r, d, h + 1.46 * sc); brim.position.set(pB[0], pB[1], pB[2]); grp.add(brim);
  const top = new THREE.Mesh(new THREE.CylinderGeometry(0.16 * sc, 0.18 * sc, 0.28 * sc, 10), mats.darkMetal);
  const pT = lot.p3(r, d, h + 1.60 * sc); top.position.set(pT[0], pT[1], pT[2]); grp.add(top);
  const nose = new THREE.Mesh(new THREE.ConeGeometry(0.045 * sc, 0.20 * sc, 6), mats.orangeGlow);
  const pN = lot.p3(r, d - 0.22 * sc, h + 1.28 * sc); nose.position.set(pN[0], pN[1], pN[2]);
  nose.rotation.order = 'YXZ'; nose.rotation.y = lot.rotY; nose.rotation.z = -Math.PI / 2; grp.add(nose);
}

/* ============================================================================
   COSALA TWIN FLAGSHIP BUILDER (STOPS 6 & 7)
   Returns a live controller { step(dt, t, nightOn, pl), hideActionBtn(), trigger(id), getState() }
   matching the exact pattern of places/mv_spadra.js.
============================================================================ */
export function buildCosalaFlagship(pk, g, W3, api, stop21921, stop21906, lights, mats, R, addHouseLight, addSnowSystem) {
  const { THREE } = api;
  const std = (color, roughness = 0.72, metalness = 0.08, extra = {}) =>
    new THREE.MeshStandardMaterial({ color, roughness, metalness, ...extra });
  const glow = (color, intensity = 1.0, extra = {}) =>
    new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: intensity, roughness: 0.35, ...extra });

  // Extra custom materials for Cosala's rich indoor/outdoor themes
  const cMats = {
    tanStucco: std(0xc9bba6, 0.85),
    whiteWall: std(0xf2efe8, 0.82),
    woodWarm: std(0x6e4226, 0.82),
    barnWood: std(0x4f321e, 0.88),
    dinerRed: std(0xb81e2c, 0.45, 0.1),
    dinerChrome: std(0xdde4ee, 0.18, 0.88),
    cyberWall: std(0x101830, 0.55, 0.35),
    cyberBlueGlow: glow(0x28b8ff, 1.35),
    cyberPinkGlow: glow(0xff38b8, 1.25),
    cyberWhiteGlow: glow(0xdaf6ff, 1.5),
    tentRoof: new THREE.MeshStandardMaterial({ color: 0xf4eee6, emissive: 0xffe4c4, emissiveIntensity: 0.24, roughness: 0.9, side: THREE.DoubleSide }),
    goldRobe: std(0xe5b832, 0.36, 0.48),
    yellowBuddy: glow(0xffd828, 0.45),
    denimBlue: std(0x2352a6, 0.7),
    purpleGlow: glow(0xb544ff, 0.95),
    greenGlow: glow(0x20ee68, 1.1),
    cyanGlow: glow(0x30eeff, 1.25),
    redLED: glow(0xff2438, 1.3),
    brass: std(0xd8a836, 0.30, 0.78),
    sleighLED: glow(0x2898ff, 1.4),
    sleighEdge: glow(0xff2840, 1.25),
    blackboard: std(0x15191d, 0.92),
    velvetRed: std(0x88101c, 0.85),
    robotWhite: std(0xf4f7fc, 0.35, 0.25),
    orangeGlow: glow(0xff7a1a, 0.95),
    darkMetal: std(0x20242c, 0.55, 0.5),
    pinkGlow: glow(0xff66aa, 1.05),
    glitterGreen: std(0x3a8844, 0.45, 0.3),
  };

  const lot21 = makeLot(stop21921, pk, W3, api, 5.5);
  const lot06 = makeLot(stop21906, pk, W3, api, 5.5);
  const grp21 = new THREE.Group();
  const grp06 = new THREE.Group();

  // Interactive & animation state
  const IX = {
    globeMode: 0,
    elfSwingBoost: 0,
    snowBoost21: 0,
    sleighBoost: 0,
    jukeboxBoost: 0,
    cyberBoost: 0,
    clockBoost: 0,
    heliBoost: 0,
    done: new Set(),
    activeHotspot: null,
    btn: null,
    keyBound: false,
  };
  const HOTSPOTS = [];
  const addHotspot = (lot, id, r, d, h, rad, label, onTrigger) => {
    const ring = new THREE.Mesh(
      new THREE.RingGeometry(0.42, 0.58, 24),
      new THREE.MeshBasicMaterial({ color: 0xffe47a, transparent: true, opacity: 0.74, side: THREE.DoubleSide, depthWrite: false })
    );
    const p = lot.p3(r, d, h + 0.05);
    ring.position.set(p[0], p[1], p[2]);
    ring.rotation.x = -Math.PI / 2;
    g.add(ring);
    HOTSPOTS.push({ id, lot, r, d, h, pt: lot.pt(r, d), rad, label, ring, onTrigger });
  };

  // Shared 3D sparkle burst pool for joyful feedback
  const BURST_N = 48;
  const burstPos = new Float32Array(BURST_N * 3);
  const burstCol = new Float32Array(BURST_N * 3);
  const burstVel = Array.from({ length: BURST_N }, () => ({ vx: 0, vy: 0, vz: 0, life: 0 }));
  const burstGeo = new THREE.BufferGeometry();
  burstGeo.setAttribute('position', new THREE.BufferAttribute(burstPos, 3));
  burstGeo.setAttribute('color', new THREE.BufferAttribute(burstCol, 3));
  const glowSparkTex = api.canvasTex(64, 64, c => {
    const gr = c.createRadialGradient(32, 32, 2, 32, 32, 30);
    gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.35, 'rgba(255,255,255,0.85)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
    c.fillStyle = gr; c.fillRect(0, 0, 64, 64);
  });
  const burstPts = new THREE.Points(burstGeo, new THREE.PointsMaterial({
    map: glowSparkTex, size: 0.42, vertexColors: true, transparent: true, opacity: 0.96, depthWrite: false, blending: THREE.AdditiveBlending,
  }));
  burstPts.visible = false; burstPts.frustumCulled = false;
  g.add(burstPts);
  let burstActive = false;
  const spawnBurst = (lot, r, d, h, palette = [0xffe466, 0x38e8ff, 0xff4066, 0xffffff]) => {
    const p0 = lot.p3(r, d, h);
    const tc = new THREE.Color();
    for (let i = 0; i < BURST_N; i++) {
      burstPos[i * 3] = p0[0]; burstPos[i * 3 + 1] = p0[1]; burstPos[i * 3 + 2] = p0[2];
      const ang = Math.random() * Math.PI * 2, spd = 1.2 + Math.random() * 2.6;
      burstVel[i] = { vx: Math.cos(ang) * spd, vy: 1.8 + Math.random() * 2.8, vz: Math.sin(ang) * spd, life: 0.65 + Math.random() * 0.55 };
      tc.setHex(palette[i % palette.length]);
      burstCol[i * 3] = tc.r; burstCol[i * 3 + 1] = tc.g; burstCol[i * 3 + 2] = tc.b;
    }
    burstGeo.attributes.position.needsUpdate = true;
    burstGeo.attributes.color.needsUpdate = true;
    burstPts.visible = true; burstActive = true;
  };
  const chime = (notes, type = 'triangle', vol = 0.07) => {
    notes.forEach(([f, delay, dur]) => {
      try { api.sfx(f, dur || 0.16, type, vol, delay || 0); } catch (_) {}
    });
  };

  /* ==========================================================================
     PART A — STOP 6: 21921 COSALA (BRIAN & TESSA — 3× SHOWSTOPPER HALL OF FAME!)
     Matched directly to PXL_20261207_032955481.mp4 + 033056243.jpg + clip1/2!
  ========================================================================== */
  addSolidBox(pk, lot21, -12.5, 10.0, 13.8, 31.5, 5.5);
  // Smooth continuous walkable sidewalk apron + front viewing edge
  addSlopedDeck(pk, lot21, -13.5, 13.5, 2.6, 4.5, d => 0.06 * Math.max(0, Math.min(1, (d - 2.6) / 1.9)));
  addWalkDeck(pk, lot21, -13.5, 13.5, 4.4, 7.0, 0.06);
  grp21.add(lotBox(THREE, lot21, -13.5, 13.5, 4.3, 5.5, -0.5, 0.06, mats.concrete));
  addSignPlane(THREE, g, lot21, 5.2, 4.36, 0.08, 0.92, 0.28, api.labelTex('21921', '#d8d2c6', '#1e2024', 256, 96, 62));

  // Wide curved white snow blanket covering the entire corner front yard
  grp21.add(lotBox(THREE, lot21, -13.0, 12.2, 5.4, 14.2, -1.0, 0.11, mats.snow));

  // 1-story white-gable house behind the sprawling pine canopy (left gable wall clearly visible in pan!)
  grp21.add(lotBox(THREE, lot21, -12.0, 9.8, 14.0, 30.5, -1.0, 3.45, cMats.whiteWall));
  grp21.add(lotGablePrism(THREE, lot21, -12.2, -5.8, -9.0, 13.9, 22.0, 3.45, 5.3, cMats.whiteWall));
  grp21.add(lotSlopedSlab(THREE, lot21, -12.4, 10.2, 13.5, 3.38, 20.5, 5.1, 0.25, mats.darkRoof));
  // Bright white icicle roofline across left gable + main eaves
  lights.addLine(lot21, -12.1, 13.82, 3.42, -9.0, 13.82, 5.32, 0.28, 0xf2fbff, 'twinkle');
  lights.addLine(lot21, -9.0, 13.82, 5.32, -5.8, 13.82, 3.42, 0.28, 0xf2fbff, 'twinkle');
  lights.addLine(lot21, -5.8, 13.55, 3.42, 9.8, 13.55, 3.42, 0.34, 0xffe490, 'twinkle');
  // Glowing blue/white winter projection panel on left gable wall (pan frames 1-3!)
  const wallProjTex = api.canvasTex(256, 160, c => {
    const gr = c.createLinearGradient(0, 0, 0, 160);
    gr.addColorStop(0, '#c8eeff'); gr.addColorStop(1, '#78b8ee');
    c.fillStyle = gr; c.fillRect(0, 0, 256, 160);
    c.fillStyle = '#ffffff';
    for (let i = 0; i < 28; i++) { c.beginPath(); c.arc((i * 47) % 256, (i * 31) % 160, 3 + (i % 4), 0, Math.PI * 2); c.fill(); }
  });
  addSignPlane(THREE, g, lot21, -10.4, 13.85, 2.25, 2.6, 1.5, wallProjTex);

  // LEFT YARD (pan frames 1-5): White & Gold frosted trees, giant smiling brown antlered Reindeer, raised snowy hill w/ Snowman!
  lights.addMegaTree(lot21, -11.4, 9.6, 0.12, 2.4, 0.68, 0.06, 9, 11, 0xdceeff, 'twinkle');
  lights.addMegaTree(lot21, -9.8, 10.6, 0.12, 2.1, 0.62, 0.06, 8, 10, 0xffe290, 'twinkle');
  lights.addMegaTree(lot21, -9.0, 8.6, 0.12, 2.65, 0.78, 0.06, 10, 12, 0xffdf80, 'twinkle');
  lights.addMegaTree(lot21, -6.5, 9.2, 0.12, 2.85, 0.82, 0.06, 10, 12, (s, k) => (k % 2 === 0 ? 0x6688ff : 0xcc44ff), 'twinkle');
  // Giant friendly brown antlered Reindeer (pan frames 1-3!)
  addReindeer(THREE, grp21, lot21, -7.8, 9.5, 0.12, 1.65, mats.cedarSiding, lights, 0xffe490, 0.25);
  // Raised glowing white snow hill with happy carrot-nose snowman on top (pan frames 3-5!)
  const snowHill = new THREE.Mesh(new THREE.SphereGeometry(2.1, 14, 10), mats.snow);
  const pHill = lot21.p3(-5.8, 7.6, -0.35); snowHill.position.set(pHill[0], pHill[1], pHill[2]); snowHill.scale.set(1.25, 0.58, 0.95); grp21.add(snowHill);
  addSnowman(THREE, grp21, lot21, -5.8, 7.6, 0.82, 0.92, { ...mats, orangeGlow: cMats.orangeGlow, darkMetal: cMats.darkMetal });
  lights.addLine(lot21, -7.2, 6.2, 0.25, -4.6, 6.2, 0.25, 0.35, 0x4499ff, 'twinkle');

  // "Holiday Home · Hall of Fame · 3x Showstopper" sign (clearly visible at r = -4.0, d = 6.7!)
  const hofTex = api.canvasTex(256, 160, c => {
    c.fillStyle = '#ffffff'; c.fillRect(0, 0, 256, 160); c.strokeStyle = '#1b5e20'; c.lineWidth = 8; c.strokeRect(6, 6, 244, 148);
    c.fillStyle = '#b71c1c'; c.font = 'bold 26px Georgia, serif'; c.textAlign = 'center'; c.fillText('HALL OF FAME', 128, 46);
    c.fillStyle = '#1b365d'; c.font = 'bold 24px sans-serif'; c.fillText('3x SHOWSTOPPER', 128, 86);
    c.fillStyle = '#2e7d32'; c.font = 'bold 18px sans-serif'; c.fillText('1st Place · 2022–2024', 128, 122);
    c.fillStyle = '#444'; c.font = 'bold 14px sans-serif'; c.fillText('21921 COSALA', 128, 145);
  });
  addSignPlane(THREE, g, lot21, -4.15, 6.22, 0.88, 1.38, 0.88, hofTex);

  // HUGE SPRAWLING EVERGREEN PINE CANOPY across center yard hung w/ 44 cascading white meteor-drip tubes!
  for (const [rP, dP, sc] of [[-4.8, 11.2, 0.98], [-1.8, 11.0, 1.12], [1.4, 11.1, 1.12], [4.4, 11.3, 1.0], [6.6, 11.5, 0.85]]) {
    const trk = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.36, 3.7, 7), mats.bark);
    const pt = lot21.p3(rP, dP, 1.85); trk.position.set(pt[0], pt[1], pt[2]); grp21.add(trk);
    const can = new THREE.Mesh(new THREE.IcosahedronGeometry(2.55 * sc, 1), mats.palmFrond);
    const pc = lot21.p3(rP, dP, 4.7); can.position.set(pc[0], pc[1], pc[2]); can.scale.set(1.18, 0.70, 0.96); grp21.add(can);
    // Warm golden fairy lights wrapping the trunk & lower pine branches
    for (let k = 0; k < 14; k++) {
      lights.pushStatic(lot21.p3(rP + (R() - 0.5) * 2.2, dP - 1.2 + R() * 1.4, 1.2 + R() * 2.8), 0xffe490);
    }
  }
  for (let i = 0; i < 44; i++) {
    const rD = -6.8 + (i / 43) * 13.0;
    const dD = 7.9 + ((i * 19) % 4) * 0.30;
    const hTop = 4.65 + ((i * 7) % 3) * 0.55;
    lights.addLine(lot21, rD, dD, hTop, rD, dD, hTop - 1.28, 0.14, 0xf2fbff, 'meteorDrip');
  }
  // Tall fan palm rising behind left pine canopy lit with multicolor bursts
  {
    const pBase = lot21.p3(-6.2, 13.2, 4.2);
    const trk = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.32, 8.4, 7), mats.bark);
    trk.position.set(pBase[0], pBase[1], pBase[2]); grp21.add(trk);
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      const fr = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.10, 2.2), mats.palmFrond);
      const pf = lot21.p3(-6.2 + Math.cos(a) * 1.0, 13.2 + Math.sin(a) * 1.0, 8.2);
      fr.position.set(pf[0], pf[1], pf[2]); fr.rotation.y = -a; fr.rotation.x = 0.25; grp21.add(fr);
      lights.pushAnim(lot21.p3(-6.2 + Math.cos(a) * 1.15, 13.2 + Math.sin(a) * 1.15, 8.3), MULTI_PAL[i % MULTI_PAL.length], 'twinkle', i * 0.8);
    }
  }
  // Miniature green "ELF AVE." street sign tucked under the pine canopy
  addSignPlane(THREE, g, lot21, -2.9, 8.5, 2.45, 0.95, 0.26, api.labelTex('ELF AVE.', '#166434', '#ffffff', 192, 56, 30));

  // GIANT GREEN-CLAD ELF PERCHED HIGH ON RIGHT CANOPY WAVING BOTH ARMS (signature 21921 landmark!)
  const topElfArms = [];
  {
    const rE = 6.4, dE = 8.8, hE = 4.55;
    const put = (geo, dr, dd, dh, mat, rz = 0) => {
      const m = new THREE.Mesh(geo, mat); const p = lot21.p3(rE + dr, dE + dd, hE + dh);
      m.position.set(p[0], p[1], p[2]); m.rotation.order = 'YXZ'; m.rotation.y = lot21.rotY; m.rotation.z = rz; grp21.add(m);
    };
    put(new THREE.CylinderGeometry(0.46, 0.60, 1.4, 10), 0, 0, 0.75, mats.elfGreen);
    put(new THREE.SphereGeometry(0.44, 10, 8), 0, 0, 1.80, mats.peach);
    put(new THREE.ConeGeometry(0.46, 1.10, 10), 0, 0, 2.65, mats.elfGreen);
    for (const side of [-1, 1]) {
      const piv = new THREE.Group();
      const pp = lot21.p3(rE + side * 0.42, dE, hE + 1.25);
      piv.position.set(pp[0], pp[1], pp[2]); piv.rotation.y = lot21.rotY;
      const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 1.15, 7), mats.elfGreen);
      arm.position.set(0, 0.52, side * 0.18); arm.rotation.x = side * 0.35;
      piv.add(arm); g.add(piv); topElfArms.push({ piv, side });
    }
    for (let k = 0; k < 5; k++) {
      put(new THREE.CylinderGeometry(0.14, 0.14, 0.24, 7), 0.35 + k * 0.12, -0.35, 0.22 - k * 0.22, k % 2 === 0 ? mats.redGlow : mats.snow);
    }
  }

  // CENTER FOCAL PIECE: ANIMATED CIRCULAR GLOWING SNOW GLOBE PROJECTION DISC + PROJECTOR BOX + 2 SWINGING ELVES!
  const globeCanvas = document.createElement('canvas');
  globeCanvas.width = 256; globeCanvas.height = 256;
  const globeCtx = globeCanvas.getContext('2d');
  const globeTex = new THREE.CanvasTexture(globeCanvas);
  const drawSnowGlobe = (phase, modeIdx) => {
    const c = globeCtx;
    c.clearRect(0, 0, 256, 256);
    c.save();
    c.beginPath(); c.arc(128, 128, 120, 0, Math.PI * 2); c.clip();
    const gr = c.createRadialGradient(128, 112, 16, 128, 128, 122);
    if (modeIdx === 0) { gr.addColorStop(0, '#ffffff'); gr.addColorStop(0.65, '#c4e6ff'); gr.addColorStop(1, '#4c7cc4'); }
    else if (modeIdx === 1) { gr.addColorStop(0, '#e8f8ff'); gr.addColorStop(0.55, '#68b8ff'); gr.addColorStop(1, '#1c3a8a'); }
    else { gr.addColorStop(0, '#c8ffe8'); gr.addColorStop(0.5, '#38c8ff'); gr.addColorStop(1, '#482088'); }
    c.fillStyle = gr; c.fillRect(0, 0, 256, 256);
    // Snowy hill floor
    c.fillStyle = '#eef6ff'; c.beginPath(); c.ellipse(128, 212, 112, 42, 0, 0, Math.PI * 2); c.fill();
    // Snowy pines flanking snowman
    for (const [px, py, sc] of [[68, 188, 0.85], [186, 190, 1.0]]) {
      c.fillStyle = '#1f5a32'; c.beginPath(); c.moveTo(px, py - 84 * sc); c.lineTo(px + 30 * sc, py); c.lineTo(px - 30 * sc, py); c.closePath(); c.fill();
      c.fillStyle = '#ffffff'; c.beginPath(); c.moveTo(px, py - 84 * sc); c.lineTo(px + 14 * sc, py - 52 * sc); c.lineTo(px - 14 * sc, py - 52 * sc); c.closePath(); c.fill();
    }
    // Animated waving Snowman in top hat (exact match to clip1_02.jpg & clip2_02.jpg!)
    const bob = Math.sin(phase * 3.5) * 4;
    const wave = Math.sin(phase * 5.0) * 14;
    c.fillStyle = '#ffffff';
    c.beginPath(); c.arc(124, 174 + bob * 0.4, 29, 0, Math.PI * 2); c.arc(124, 130 + bob * 0.7, 22, 0, Math.PI * 2); c.arc(124, 96 + bob, 16, 0, Math.PI * 2); c.fill();
    c.fillStyle = '#222630'; c.fillRect(108, 66 + bob, 32, 20); c.fillRect(101, 82 + bob, 46, 5);
    c.fillStyle = '#d32f2f'; c.fillRect(108, 108 + bob, 32, 7);
    c.fillStyle = '#ff7018'; c.beginPath(); c.moveTo(124, 95 + bob); c.lineTo(140, 99 + bob); c.lineTo(124, 102 + bob); c.closePath(); c.fill();
    // Waving stick arms
    c.strokeStyle = '#5c3c20'; c.lineWidth = 5; c.lineCap = 'round';
    c.beginPath(); c.moveTo(104, 128 + bob); c.lineTo(80, 114 + wave); c.moveTo(144, 128 + bob); c.lineTo(168, 114 - wave); c.stroke();
    // Falling animated snowflakes inside globe
    c.fillStyle = 'rgba(255,255,255,0.92)';
    const nFl = modeIdx === 1 ? 36 : 18;
    for (let i = 0; i < nFl; i++) {
      const fx = ((i * 53 + Math.sin(phase + i) * 14) % 240 + 240) % 240 + 8;
      const fy = ((i * 37 + phase * (modeIdx === 1 ? 68 : 32)) % 230) + 12;
      c.beginPath(); c.arc(fx, fy, modeIdx === 1 ? 3.2 : 2.2, 0, Math.PI * 2); c.fill();
    }
    c.restore();
    // Dark rim + white fairy-light studs around the globe perimeter (clip2_02.jpg!)
    c.strokeStyle = '#182438'; c.lineWidth = 10; c.beginPath(); c.arc(128, 128, 118, 0, Math.PI * 2); c.stroke();
    c.fillStyle = '#fffce6';
    for (let i = 0; i < 18; i++) {
      const a = (i / 18) * Math.PI * 2;
      c.beginPath(); c.arc(128 + Math.cos(a) * 114, 128 + Math.sin(a) * 114, 4.5, 0, Math.PI * 2); c.fill();
    }
    globeTex.needsUpdate = true;
  };
  drawSnowGlobe(0, 0);
  addSignPlane(THREE, g, lot21, 0.2, 7.25, 1.55, 2.38, 2.38, globeTex);
  // White mini projector box sitting on snow aimed at the globe (clip2_02.jpg!)
  grp21.add(lotBox(THREE, lot21, 0.85, 1.25, 6.05, 6.42, 0.12, 0.44, cMats.whiteWall));

  // TWO JOYFUL ELVES SWINGING ON HANGING ROPE SWINGS flanking the Snow Globe (clip1_02.jpg & clip2_02.jpg!)
  const swingingElves = [];
  for (const [rSw, dSw, phase0] of [[-2.05, 7.6, 0.0], [2.25, 7.45, 1.6]]) {
    const piv = new THREE.Group();
    const pTop = lot21.p3(rSw, dSw, 3.65);
    piv.position.set(pTop[0], pTop[1], pTop[2]);
    piv.rotation.y = lot21.rotY;
    // Two hanging swing ropes
    for (const rz of [-0.28, 0.28]) {
      const rope = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 2.45, 5), mats.whiteTrim);
      rope.position.set(0, -1.22, rz); piv.add(rope);
    }
    // Swing seat + smiling elf in green tunic, red-white striped stockings & pointed boots
    const seat = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.06, 0.64), cMats.woodWarm); seat.position.set(0, -2.42, 0); piv.add(seat);
    const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.24, 0.56, 8), mats.elfGreen); torso.position.set(0, -2.10, 0); piv.add(torso);
    const collar = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.18, 8), mats.redGlow); collar.position.set(0, -1.86, 0); piv.add(collar);
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.19, 9, 7), mats.peach); head.position.set(0, -1.66, 0); piv.add(head);
    const hat = new THREE.Mesh(new THREE.ConeGeometry(0.19, 0.40, 8), mats.elfGreen); hat.position.set(0, -1.38, 0); piv.add(hat);
    for (const rz of [-0.12, 0.12]) {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.52, 6), mats.redGlow);
      leg.position.set(-0.22, -2.55, rz); leg.rotation.z = 0.55; piv.add(leg);
      const boot = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.12, 0.12), mats.elfGreen);
      boot.position.set(-0.36, -2.78, rz); piv.add(boot);
    }
    g.add(piv);
    swingingElves.push({ piv, phase0 });
  }

  // Upside-down hanging elf dangling above the Hall of Fame sign (pan frame 6!)
  {
    const uP = lot21.p3(-4.1, 7.6, 2.6);
    const uBody = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.30, 0.72, 8), mats.elfGreen);
    uBody.position.set(uP[0], uP[1], uP[2]); grp21.add(uBody);
    const uHead = new THREE.Mesh(new THREE.SphereGeometry(0.22, 8, 6), mats.peach);
    uHead.position.set(uP[0], uP[1] - 0.52, uP[2]); grp21.add(uHead);
    const uHat = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.45, 8), mats.redGlow);
    uHat.position.set(uP[0], uP[1] - 0.90, uP[2]); uHat.rotation.z = Math.PI; grp21.add(uHat);
  }

  // Colorful Swirling Peppermint Lollipops + Glowing Wrapped Gift Boxes + Stacked Toy Drums!
  const lolliTex = api.canvasTex(128, 128, c => {
    c.fillStyle = '#ffffff'; c.beginPath(); c.arc(64, 64, 60, 0, Math.PI * 2); c.fill();
    c.strokeStyle = '#e52030'; c.lineWidth = 10;
    for (let r = 12; r <= 52; r += 18) { c.beginPath(); c.arc(64, 64, r, 0, Math.PI * 1.45); c.stroke(); }
  });
  for (const [rL, dL, hL, sc] of [[-5.1, 6.2, 1.25, 0.52], [-3.15, 6.35, 1.35, 0.56], [-2.55, 6.4, 1.18, 0.48], [1.65, 7.1, 1.85, 0.74], [3.2, 6.6, 1.45, 0.56]]) {
    grp21.add(lotBox(THREE, lot21, rL - 0.05, rL + 0.05, dL - 0.05, dL + 0.05, 0.10, hL, mats.whiteTrim));
    addSignPlane(THREE, g, lot21, rL, dL - 0.06, hL + sc * 0.48, sc, sc, lolliTex);
  }
  addGift(THREE, grp21, lot21, -1.7, 6.4, 0.12, 0.54, mats.warmGoldGlow, mats.redGlow);
  addGift(THREE, grp21, lot21, -0.9, 6.6, 0.12, 0.44, mats.redGlow, mats.snow);
  addGift(THREE, grp21, lot21, 0.9, 6.7, 0.12, 0.58, mats.elfGreen, mats.gold);
  addGift(THREE, grp21, lot21, 1.45, 6.6, 0.12, 0.42, mats.redGlow, mats.gold);
  // Stacked holiday toy drums on right of swinging elf (clip2_02.jpg!)
  for (const [hh, rr, mm] of [[0.32, 0.34, mats.redGlow], [0.76, 0.25, mats.elfGreen]]) {
    const dr = new THREE.Mesh(new THREE.CylinderGeometry(rr, rr, 0.40, 12), mm);
    const pDr = lot21.p3(3.15, 6.55, hh); dr.position.set(pDr[0], pDr[1], pDr[2]); grp21.add(dr);
  }

  // RIGHT YARD (pan frames 9-15): Snow-blanketed fairy-lit hedge, Snowman in top hat, "Elf Magic" sign,
  // joyful yellow-and-blue overalls winter buddies parade + glowing green cypress trees on far right!
  grp21.add(lotBox(THREE, lot21, 3.6, 6.8, 6.1, 7.6, 0.10, 1.05, mats.darkPine));
  grp21.add(lotBox(THREE, lot21, 3.65, 6.75, 6.15, 7.55, 1.02, 1.18, mats.snow)); // snow blanket draping over hedge!
  for (let k = 0; k < 84; k++) lights.pushStatic(lot21.p3(3.65 + R() * 3.1, k < 44 ? 6.02 : (6.1 + R() * 1.4), 0.18 + R() * 0.86), MULTI_PAL[k % MULTI_PAL.length]);
  addSnowman(THREE, grp21, lot21, 4.1, 8.6, 0.12, 1.25, { ...mats, orangeGlow: cMats.orangeGlow, darkMetal: cMats.darkMetal });
  addSignPlane(THREE, g, lot21, 5.2, 8.0, 1.65, 1.15, 0.34, api.labelTex('Elf Magic', '#b71c2c', '#ffffff', 192, 64, 30));

  // Cheerful IP-safe Yellow-Overalls Winter Buddies Parade along the right curve (blue denim overalls, Santa hats & glowing LED underglow!)
  for (const [rB, dB, sc, hatM, glowCol] of [
    [6.6, 7.9, 1.05, mats.redGlow, 0x3399ff],
    [7.4, 7.2, 0.82, mats.elfGreen, 0xff2e44],
    [8.3, 8.2, 0.92, mats.redGlow, 0xcc44ff],
    [9.4, 7.4, 0.98, mats.redGlow, 0x30eeff],
    [10.4, 7.6, 0.88, mats.elfGreen, 0x22ee66],
  ]) {
    const body = new THREE.Mesh(new THREE.CylinderGeometry(0.30 * sc, 0.32 * sc, 0.72 * sc, 10), cMats.yellowBuddy);
    const pB = lot21.p3(rB, dB, 0.58 * sc); body.position.set(pB[0], pB[1], pB[2]); grp21.add(body);
    const over = new THREE.Mesh(new THREE.CylinderGeometry(0.32 * sc, 0.33 * sc, 0.36 * sc, 10), cMats.denimBlue);
    const pO = lot21.p3(rB, dB, 0.34 * sc); over.position.set(pO[0], pO[1], pO[2]); grp21.add(over);
    const dome = new THREE.Mesh(new THREE.SphereGeometry(0.30 * sc, 10, 7), cMats.yellowBuddy);
    const pD = lot21.p3(rB, dB, 0.94 * sc); dome.position.set(pD[0], pD[1], pD[2]); grp21.add(dome);
    const hat = new THREE.Mesh(new THREE.ConeGeometry(0.28 * sc, 0.46 * sc, 8), hatM);
    const pH = lot21.p3(rB, dB, 1.34 * sc); hat.position.set(pH[0], pH[1], pH[2]); grp21.add(hat);
    lights.pushAnim(lot21.p3(rB, dB - 0.35, 0.25), glowCol, 'twinkle', rB);
  }
  // Far-right glowing green LED cypress trees (pan frames 14-15!)
  for (const [rTr, dTr, hTr] of [[11.6, 9.2, 2.7], [12.8, 10.6, 3.0]]) {
    lights.addMegaTree(lot21, rTr, dTr, 0.12, hTr, 0.72, 0.06, 9, 11, 0x22ee66, 'twinkle');
  }

  // Snow system for 21921 Cosala
  const snow21 = addSnowSystem(lot21, 'cosala', -11.0, 10.5, 5.2, 14.5, 8.2, api.LOWMEM ? 110 : 210, true);
  const pt21 = new THREE.PointLight(0xdff2ff, 2.6, 34, 1.4);
  const lp21 = lot21.p3(0, 8.0, 4.4); pt21.position.set(lp21[0], lp21[1], lp21[2]); g.add(pt21);
  addHouseLight(pt21, lot21.pt(0, 8.0)[0], lot21.pt(0, 8.0)[1], 2.6);

  // 3 Real-Life Interactive Stations at 21921 Cosala (Brian & Tessa!)
  addHotspot(lot21, 'cosala21_globe', 0.2, 5.4, 0.08, 2.6, '❄️ Switch Snow Globe Show', () => {
    IX.globeMode = (IX.globeMode + 1) % 3;
    const names = ['Waving Snowman', 'Arctic Blizzard Swirl', 'Northern Lights Pines'];
    drawSnowGlobe(api.time, IX.globeMode);
    spawnBurst(lot21, 0.2, 7.0, 1.8, [0xffffff, 0x88e0ff, 0x4488ff]);
    chime([[523, 0, 0.14], [659, 0.08, 0.14], [784, 0.16, 0.22]]);
    api.banner('🔮 Snow Globe Projection', `Now playing: ${names[IX.globeMode]}!`);
  });
  addHotspot(lot21, 'cosala21_elves', 2.3, 5.4, 0.08, 2.2, '🧝 Push the Swinging Elves', () => {
    IX.elfSwingBoost = 6.5;
    spawnBurst(lot21, 2.25, 7.2, 1.6, [0x22ee66, 0xff2e44, 0xffe466]);
    chime([[659, 0, 0.1], [784, 0.07, 0.1], [988, 0.14, 0.12], [1175, 0.22, 0.2]]);
    api.banner('🧝 Wheee! Swinging Elves', 'Both elves on Elf Ave. swing high under the pines!');
  });
  addHotspot(lot21, 'cosala21_snow', -4.0, 5.4, 0.08, 2.4, '🌨️ Blast Roof Snowstorm', () => {
    IX.snowBoost21 = 7.5;
    spawnBurst(lot21, -4.0, 7.2, 2.6, [0xffffff, 0xc8f0ff, 0x88d8ff]);
    chime([[587, 0, 0.14], [740, 0.09, 0.14], [880, 0.18, 0.26]]);
    api.banner('🌨️ 21921 Showstopper Blizzard!', 'Meteor-shower pines & snowfall cranked to maximum!');
  });

  /* ==========================================================================
     PART B — STOP 7: 21906 COSALA (BEAR'S WALK-THROUGH HOLIDAY TIME MAZE!)
     Matched directly to PXL_20261207_034409606.mp4 (2:06 walkthrough) +
     034356639.jpg + 034143942.MP.jpg + 033433140.jpg!
     LEFT (-r) = Santa Monster Truck, "NORTH POLE / WELCOME" Castle Arch & 4-Room Maze Tent
     CENTER    = White Picket Fence, Red Vespa, Tall Green/Red Mega-Tree, 2-Story Clock Gable + Roof Helicopter
     RIGHT (+r)= Silver LED Time-Travel Sleigh + Bear in Gold Robe, Penguins, Reindeer, Red Gift Bug Car!
  ========================================================================== */
  // Solid collision for 2-story house behind the maze (d = 17.5..35.0) & far-right garage wing (r = +8.5..+12.5, d = 10..24)
  addSolidBox(pk, lot06, -8.5, 8.8, 17.6, 35.0, 7.2);
  addSolidBox(pk, lot06, 8.6, 12.0, 9.8, 24.0, 4.0);

  // Unified continuous smoothly walkable deck across street apron, sidewalk, entire 4-room maze, & sleigh yard!
  addSlopedDeck(pk, lot06, -9.4, 9.4, 2.4, 4.4, d => 0.08 * Math.max(0, Math.min(1, (d - 2.4) / 2.0)));
  addWalkDeck(pk, lot06, -9.4, 9.4, 4.3, 17.6, 0.08);
  grp06.add(lotBox(THREE, lot06, -9.4, 9.4, 4.2, 5.5, -0.5, 0.08, mats.concrete));
  grp06.add(lotBox(THREE, lot06, -9.0, 8.8, 5.4, 17.6, -0.8, 0.08, mats.snow));

  // 1. 2-STORY TAN STUCCO HOUSE WITH CLOCK-TOWER GABLE + MULTICOLOR ROOF UPLIGHTS + SANTA HELICOPTER ON RIDGE!
  grp06.add(lotBox(THREE, lot06, -8.2, 8.6, 17.6, 34.5, -1.0, 5.4, cMats.tanStucco));
  // Prominent central 2-story front gable tower (r = -0.8..+4.8, d = 17.2..24.5, rising to 7.4m!)
  grp06.add(lotBox(THREE, lot06, -0.8, 4.8, 17.2, 24.5, 0.0, 5.6, cMats.tanStucco));
  grp06.add(lotGablePrism(THREE, lot06, -1.1, 5.1, 2.0, 17.15, 24.6, 5.55, 7.45, cMats.tanStucco));
  grp06.add(lotSlopedSlab(THREE, lot06, -8.4, 8.8, 17.0, 5.35, 25.0, 7.3, 0.25, mats.darkRoof));
  // Right side garage wing facing street (r = +8.6..+11.5, d = 9.8..17.6) w/ green porch sconce!
  grp06.add(lotBox(THREE, lot06, 8.6, 11.6, 9.8, 17.6, -0.5, 3.3, cMats.whiteWall));
  grp06.add(lotSlopedSlab(THREE, lot06, 8.3, 11.8, 9.6, 3.25, 13.8, 4.4, 0.22, mats.darkRoof));
  lights.pushStatic(lot06.p3(8.52, 10.6, 2.4), 0x18ff66); // green garage sconce (exact photo detail!)

  // 2nd-story window + ROUND CLOCK FACE WITH GLOWING LIGHTNING CRACK on the tan gable! (034356639.jpg & sheet_3!)
  grp06.add(lotBox(THREE, lot06, 2.5, 4.2, 17.08, 17.25, 3.9, 5.2, mats.iceBlueGlow));
  const gableClockTex = api.canvasTex(256, 256, c => {
    c.clearRect(0, 0, 256, 256);
    c.strokeStyle = '#1d2228'; c.lineWidth = 10; c.beginPath(); c.arc(128, 128, 112, 0, Math.PI * 2); c.stroke();
    c.fillStyle = 'rgba(255,248,230,0.92)'; c.fill();
    c.strokeStyle = '#1d2228'; c.lineWidth = 5;
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      c.beginPath(); c.moveTo(128 + Math.cos(a) * 86, 128 + Math.sin(a) * 86); c.lineTo(128 + Math.cos(a) * 106, 128 + Math.sin(a) * 106); c.stroke();
    }
    c.lineWidth = 9; c.lineCap = 'round';
    c.beginPath(); c.moveTo(128, 128); c.lineTo(74, 88); c.moveTo(128, 128); c.lineTo(166, 60); c.stroke();
  });
  addSignPlane(THREE, g, lot06, 1.3, 17.05, 5.55, 1.25, 1.25, gableClockTex);
  // REAL "BACK TO THE CHRISTMAS FUTURE" porch banner mounted under the 2-story gable clock (sheet_3 row 2 col 3!)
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
  addSignPlane(THREE, g, lot06, 2.0, 17.04, 3.25, 2.55, 0.72, bttfBannerTex);
  // Glowing multicolor eaves wash lights along the 2-story gable (red/green/cyan signature look!)
  lights.addLine(lot06, -1.1, 17.05, 5.55, 2.0, 17.05, 7.48, 0.34, i => [0xff2438, 0x22ff66, 0x28c8ff][i % 3], 'twinkle');
  lights.addLine(lot06, 2.0, 17.05, 7.48, 5.1, 17.05, 5.55, 0.34, i => [0x28c8ff, 0x22ff66, 0xff2438][i % 3], 'twinkle');

  // GIANT INFLATABLE GREEN-AND-RED SANTA HELICOPTER PERCHED ON TOP ROOF RIDGE (spinning candy-cane rotor!)
  const heliRotor = new THREE.Group();
  {
    const hBase = lot06.p3(2.0, 18.2, 8.2);
    const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.3, 1.15, 2.2), cMats.greenGlow);
    cabin.position.set(hBase[0], hBase[1], hBase[2]); cabin.rotation.y = lot06.rotY; grp06.add(cabin);
    const tail = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.45, 1.8), cMats.greenGlow);
    const ptT = lot06.p3(3.4, 18.2, 8.55); tail.position.set(ptT[0], ptT[1], ptT[2]); tail.rotation.y = lot06.rotY; grp06.add(tail);
    const santaH = new THREE.Mesh(new THREE.SphereGeometry(0.42, 8, 6), mats.redGlow);
    const ptS = lot06.p3(1.1, 18.0, 8.5); santaH.position.set(ptS[0], ptS[1], ptS[2]); grp06.add(santaH);
    const skid1 = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.14, 2.4), mats.redGlow);
    const ptK = lot06.p3(2.0, 17.8, 7.55); skid1.position.set(ptK[0], ptK[1], ptK[2]); skid1.rotation.y = lot06.rotY; grp06.add(skid1);
    // Spinning candy-cane top rotor blades
    const rp = lot06.p3(2.0, 18.2, 9.05);
    heliRotor.position.set(rp[0], rp[1], rp[2]);
    const b1 = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.12, 0.24), mats.redGlow);
    const b2 = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.12, 3.6), mats.snow);
    heliRotor.add(b1, b2);
    g.add(heliRotor);
  }

  // 2. FAR-LEFT EXTERIOR: INFLATABLE SANTA MONSTER TRUCK + GIANT "NORTH POLE / WELCOME" CASTLE ARCH!
  // Red inflatable Santa Monster Truck parked at far-left curb (r = -7.6, d = 5.9 — sheet_1 frames 2-3!)
  {
    const rT = -7.6, dT = 5.9;
    grp06.add(lotBox(THREE, lot06, rT - 0.85, rT + 0.85, dT - 0.65, dT + 0.65, 0.65, 1.45, mats.redGlow));
    grp06.add(lotBox(THREE, lot06, rT - 0.45, rT + 0.55, dT - 0.58, dT + 0.58, 1.45, 2.05, mats.snow));
    for (const [dr, dd] of [[-0.65, -0.45], [0.65, -0.45], [-0.65, 0.45], [0.65, 0.45]]) {
      const wh = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.26, 12), cMats.darkMetal);
      const pW = lot06.p3(rT + dr, dT + dd, 0.45); wh.position.set(pW[0], pW[1], pW[2]);
      wh.rotation.order = 'YXZ'; wh.rotation.y = lot06.rotY; wh.rotation.z = Math.PI / 2; grp06.add(wh);
      const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.30, 10), cMats.pinkGlow);
      hub.position.set(pW[0], pW[1], pW[2]); hub.rotation.copy(wh.rotation); grp06.add(hub);
    }
  }

  // GIANT RED & GREEN INFLATABLE "NORTH POLE / WELCOME" CASTLE ARCH (r = -5.2, d = 5.9 — walk straight through!)
  {
    const rA = -5.2, dA = 5.9;
    // Twin green turret towers with red-white peaked roofs flanking wide 2.4m walk-through opening
    for (const side of [-1, 1]) {
      const tr = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.62, 2.8, 10), mats.elfGreen);
      const pT = lot06.p3(rA + side * 1.55, dA, 1.48); tr.position.set(pT[0], pT[1], pT[2]); grp06.add(tr);
      const roof = new THREE.Mesh(new THREE.ConeGeometry(0.72, 1.25, 10), mats.redGlow);
      const pR = lot06.p3(rA + side * 1.55, dA, 3.45); roof.position.set(pR[0], pR[1], pR[2]); grp06.add(roof);
    }
    // Candy-cane arch spanning cleanly overhead (bottom at 2.4m so you walk effortlessly right underneath!)
    const arch = new THREE.Mesh(new THREE.TorusGeometry(1.38, 0.32, 8, 22, Math.PI), mats.redGlow);
    const pAr = lot06.p3(rA, dA, 1.55); arch.position.set(pAr[0], pAr[1], pAr[2]); arch.rotation.y = lot06.rotY - Math.PI / 2; grp06.add(arch);
    // White "NORTH POLE" dome crown atop the arch!
    const dome = new THREE.Mesh(new THREE.SphereGeometry(0.78, 12, 8), mats.snow);
    const pDm = lot06.p3(rA, dA, 3.92); dome.position.set(pDm[0], pDm[1], pDm[2]); dome.scale.set(1.18, 0.72, 0.92); grp06.add(dome);
    const npTex = api.canvasTex(256, 112, c => {
      c.fillStyle = '#ffffff'; c.fillRect(0, 0, 256, 112); c.strokeStyle = '#c62828'; c.lineWidth = 8; c.strokeRect(4, 4, 248, 104);
      c.fillStyle = '#c62828'; c.font = 'bold 34px Georgia, serif'; c.textAlign = 'center'; c.fillText('NORTH POLE', 128, 48);
      c.fillStyle = '#1b5e20'; c.font = 'bold 24px sans-serif'; c.fillText('WELCOME · WALK IN!', 128, 90);
    });
    addSignPlane(THREE, g, lot06, rA, dA - 0.62, 2.92, 2.38, 0.84, npTex);
    // Cute smiling inflatable gingerbread man at right base of arch
    const ggb = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.95, 0.45), mats.cedarSiding);
    const pG = lot06.p3(rA + 1.05, dA - 0.45, 0.56); ggb.position.set(pG[0], pG[1], pG[2]); ggb.rotation.y = lot06.rotY; grp06.add(ggb);
  }

  // Front-left white picket fence + glowing wire baby reindeer + "TWIN PINES" sign + RED VESPA SCOOTER!
  grp06.add(lotBox(THREE, lot06, -3.2, -0.5, 6.25, 6.36, 0.10, 0.72, mats.whiteTrim));
  addReindeer(THREE, grp06, lot06, -2.4, 6.85, 0.10, 0.62, mats.warmGoldGlow, lights, 0xfff0a0);
  addReindeer(THREE, grp06, lot06, -1.5, 6.85, 0.10, 0.55, mats.warmGoldGlow, lights, 0xfff0a0);
  addSignPlane(THREE, g, lot06, -3.0, 6.20, 0.52, 1.05, 0.36, api.labelTex('TWIN PINES', '#f4efe0', '#2b1b10', 192, 64, 26));

  // Glowing RED LIGHT-UP VESPA SCOOTER parked right on the center sidewalk (034356639.jpg!)
  {
    const rV = 0.75, dV = 5.6;
    grp06.add(lotBox(THREE, lot06, rV - 0.72, rV + 0.72, dV - 0.24, dV + 0.24, 0.32, 0.82, cMats.redLED));
    grp06.add(lotBox(THREE, lot06, rV + 0.42, rV + 0.68, dV - 0.26, dV + 0.26, 0.80, 1.32, cMats.redLED));
    for (const dr of [-0.52, 0.52]) {
      const wv = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.14, 10), cMats.darkMetal);
      const pw = lot06.p3(rV + dr, dV, 0.28); wv.position.set(pw[0], pw[1], pw[2]);
      wv.rotation.order = 'YXZ'; wv.rotation.y = lot06.rotY; wv.rotation.z = Math.PI / 2; grp06.add(wv);
    }
    lights.pushStatic(lot06.p3(rV + 0.72, dV, 1.18), 0xfff4aa);
  }
  // REAL YELLOW/RED "BACK TO THE CHRISTMAS FUTURE" SIDEWALK POSTER BOARD right behind the red Vespa (034356639.jpg!)
  const bttfBoardTex = api.canvasTex(256, 340, c => {
    c.fillStyle = '#f8d24c'; c.fillRect(0, 0, 256, 340);
    c.strokeStyle = '#c62828'; c.lineWidth = 10; c.strokeRect(6, 6, 244, 328);
    c.fillStyle = '#c62828'; c.fillRect(14, 16, 228, 96);
    c.fillStyle = '#ffeb55'; c.font = 'italic 900 22px sans-serif'; c.textAlign = 'center';
    c.fillText('BACK TO THE', 128, 48);
    c.fillStyle = '#ffffff'; c.font = 'italic 900 25px sans-serif';
    c.fillText('CHRISTMAS', 128, 78);
    c.fillStyle = '#ffaa22'; c.fillText('FUTURE', 128, 104);
    c.fillStyle = '#1b2230'; c.font = 'bold 17px sans-serif';
    c.fillText('WALK-THROUGH MAZE', 128, 144);
    c.font = 'bold 15px sans-serif';
    c.fillText("• SANTA'S TOYSHOP", 128, 182);
    c.fillText('• 1955 SNOWFLAKE DINER', 128, 212);
    c.fillText('• FUTURE ROBOT LAB', 128, 242);
    c.fillText('• 1885 CLOCKWORK', 128, 272);
    c.fillStyle = '#b71c2c'; c.font = 'bold 16px sans-serif';
    c.fillText('21906 COSALA · ENTER LEFT', 128, 314);
  });
  addSignPlane(THREE, g, lot06, 1.45, 6.25, 0.82, 0.84, 1.12, bttfBoardTex);

  // Tall glowing Green & Red Cone Mega-Tree in front of the 2-story house (034356639.jpg center!)
  lights.addMegaTree(lot06, 2.0, 11.4, 0.10, 4.4, 1.18, 0.08, 12, 15, (s, k) => (k % 3 === 0 ? 0xff2838 : 0x22ff66), 'twinkle');

  // 3. RIGHT FRONT YARD: BEAR'S ICONIC SILVER TIME-TRAVEL SLEIGH + BEAR IN GOLD ROBE + PENGUINS + REINDEER + RED GIFT BUG CAR!
  const sleighLEDMeshes = [];
  {
    const rS = 4.5, dS = 8.8;
    const sGrp = new THREE.Group();
    const sPos = lot06.p3(rS, dS, 0.08);
    sGrp.position.set(sPos[0], sPos[1], sPos[2]);
    sGrp.rotation.y = lot06.rotY - 0.38; // angled warmly toward the street (exact photo angle!)
    // Brushed silver metallic sleigh body + high curved back + steering wheel + cozy red plaid seat + gift sack
    const body = new THREE.Mesh(new THREE.BoxGeometry(2.5, 0.82, 1.48), mats.silverMetal); body.position.set(0, 0.62, 0); sGrp.add(body);
    const back = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.92, 1.44), mats.silverMetal); back.position.set(1.12, 1.32, 0); sGrp.add(back);
    const front = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.66, 1.44), mats.silverMetal); front.position.set(-1.18, 0.96, 0); sGrp.add(front);
    const seat = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.28, 1.28), mats.redDark); seat.position.set(0.15, 0.72, 0); sGrp.add(seat);
    const sack = new THREE.Mesh(new THREE.SphereGeometry(0.34, 9, 7), mats.redGlow); sack.position.set(0.35, 1.05, 0.28); sGrp.add(sack);
    const wheel = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.035, 8, 14), cMats.darkMetal); wheel.position.set(-0.82, 1.12, -0.25); wheel.rotation.y = Math.PI / 2; sGrp.add(wheel);
    // Red-white candy-cane runners underneath
    for (const rz of [-0.72, 0.72]) {
      const run = new THREE.Mesh(new THREE.BoxGeometry(3.0, 0.11, 0.09), mats.redGlow); run.position.set(-0.08, 0.14, rz); sGrp.add(run);
      const ledBar = new THREE.Mesh(new THREE.BoxGeometry(2.55, 0.07, 0.07), cMats.sleighEdge); ledBar.position.set(0, 0.24, rz * 1.04); sGrp.add(ledBar);
      sleighLEDMeshes.push(ledBar);
    }
    const frontLED = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.10, 1.54), cMats.sleighLED); frontLED.position.set(-1.30, 1.24, 0); sGrp.add(frontLED);
    sleighLEDMeshes.push(frontLED);
    // IP-safe glowing blue California-style plate "SLEIGH 88" on sleigh front!
    const plateTex = api.canvasTex(192, 96, c => {
      c.fillStyle = '#e8f6ff'; c.fillRect(0, 0, 192, 96); c.strokeStyle = '#1565c0'; c.lineWidth = 6; c.strokeRect(4, 4, 184, 88);
      c.fillStyle = '#1976d2'; c.font = 'bold 16px sans-serif'; c.textAlign = 'center'; c.fillText('NORTH POLE', 96, 26);
      c.fillStyle = '#0d47a1'; c.font = 'bold 34px monospace'; c.fillText('SLEIGH 88', 96, 70);
    });
    const plMesh = new THREE.Mesh(new THREE.PlaneGeometry(0.58, 0.28), new THREE.MeshBasicMaterial({ map: plateTex }));
    plMesh.position.set(-1.32, 0.72, 0); plMesh.rotation.y = -Math.PI / 2; sGrp.add(plMesh);
    g.add(sGrp);
    // Blue glow wash under the sleigh!
    lights.addLine(lot06, rS - 1.2, dS - 1.2, 0.28, rS + 1.2, dS - 1.2, 0.28, 0.35, 0x2299ff, 'twinkle');

    // BEAR HIMSELF welcoming visitors beside his sleigh (gold satin robe, white beard, glowing cyan headband — 034143942.MP.jpg!)
    const bP = lot06.p3(rS - 1.45, dS + 0.6, 0.08);
    const bGrp = new THREE.Group(); bGrp.position.set(bP[0], bP[1], bP[2]); bGrp.rotation.y = lot06.rotY - Math.PI / 2;
    const robe = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.36, 1.32, 10), cMats.goldRobe); robe.position.y = 0.72; bGrp.add(robe);
    const bHead = new THREE.Mesh(new THREE.SphereGeometry(0.20, 10, 8), mats.peach); bHead.position.y = 1.56; bGrp.add(bHead);
    const beard = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.34, 8), mats.snow); beard.position.set(0, 1.38, 0.10); beard.rotation.x = Math.PI; bGrp.add(beard);
    const band = new THREE.Mesh(new THREE.TorusGeometry(0.20, 0.032, 6, 14), cMats.cyanGlow); band.position.y = 1.66; band.rotation.x = Math.PI / 2; bGrp.add(band);
    g.add(bGrp);
  }
  // Two glowing blue penguins in striped hats + "DANGER · 1.21 JINGLE-WATTS" sign!
  for (const [rPg, dPg] of [[3.2, 7.2], [5.4, 7.6]]) {
    const p1 = new THREE.Mesh(new THREE.SphereGeometry(0.32, 9, 7), mats.iceBlueGlow);
    const pp1 = lot06.p3(rPg, dPg, 0.38); p1.position.set(pp1[0], pp1[1], pp1[2]); grp06.add(p1);
    const p2 = new THREE.Mesh(new THREE.SphereGeometry(0.23, 9, 7), mats.iceBlueGlow);
    const pp2 = lot06.p3(rPg, dPg, 0.82); p2.position.set(pp2[0], pp2[1], pp2[2]); grp06.add(p2);
    const hat = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.38, 8), mats.redGlow);
    const ph = lot06.p3(rPg, dPg, 1.18); hat.position.set(ph[0], ph[1], ph[2]); grp06.add(hat);
  }
  const jwTex = api.canvasTex(256, 128, c => {
    c.fillStyle = '#c62828'; c.fillRect(0, 0, 256, 46);
    c.fillStyle = '#f4f6fa'; c.fillRect(0, 46, 256, 82);
    c.fillStyle = '#ffffff'; c.font = 'bold 28px sans-serif'; c.textAlign = 'center'; c.fillText('DANGER', 128, 34);
    c.fillStyle = '#111'; c.font = 'bold 22px monospace'; c.fillText('1.21 JINGLE-WATTS', 128, 82);
    c.fillStyle = '#1976d2'; c.font = 'bold 16px sans-serif'; c.fillText('TIME SLEIGH · COSALA', 128, 112);
  });
  addSignPlane(THREE, g, lot06, 3.2, 6.85, 0.42, 0.72, 0.38, jwTex);

  // Golden Wire Reindeer prancing in front of sleigh + Multicolor Flocked Tree behind right!
  addReindeer(THREE, grp06, lot06, 5.9, 8.2, 0.10, 1.18, mats.warmGoldGlow, lights, 0xffdf77, -0.4);
  addReindeer(THREE, grp06, lot06, 4.9, 7.1, 0.10, 0.78, mats.warmGoldGlow, lights, 0xffdf77, -0.3);
  const fCone = new THREE.Mesh(new THREE.ConeGeometry(0.92, 3.0, 9), mats.snow);
  const pf = lot06.p3(6.8, 11.4, 1.58); fCone.position.set(pf[0], pf[1], pf[2]); grp06.add(fCone);
  lights.addMegaTree(lot06, 6.8, 11.4, 0.2, 2.9, 0.96, 0.08, 10, 12, (s, k) => MULTI_PAL[(s + k) % MULTI_PAL.length], 'twinkle');

  // Glowing RED LIGHT-UP RETRO BUG CAR w/ GIANT GREEN GIFT BOX TIED ON ROOF (034356639.jpg bottom-right!)
  {
    const rC = 6.2, dC = 5.7;
    grp06.add(lotBox(THREE, lot06, rC - 1.15, rC + 1.15, dC - 0.65, dC + 0.65, 0.32, 0.88, cMats.redLED));
    grp06.add(lotBox(THREE, lot06, rC - 0.65, rC + 0.55, dC - 0.58, dC + 0.58, 0.86, 1.38, cMats.redLED));
    // Giant green wrapped present on top of car roof!
    addGift(THREE, grp06, lot06, rC - 0.05, dC, 1.38, 0.68, mats.elfGreen, mats.gold);
    for (const dr of [-0.72, 0.72]) {
      const wc = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.16, 12), cMats.darkMetal);
      const pw = lot06.p3(rC + dr, dC - 0.66, 0.32); wc.position.set(pw[0], pw[1], pw[2]);
      wc.rotation.order = 'YXZ'; wc.rotation.y = lot06.rotY; wc.rotation.z = Math.PI / 2; grp06.add(wc);
      lights.pushStatic(lot06.p3(rC + dr, dC - 0.72, 0.32), 0xffee66);
    }
  }
  // Red Wooden North Pole Directional Signpost on far right (034356639.jpg!)
  grp06.add(lotBox(THREE, lot06, 7.9, 8.05, 6.2, 6.35, 0.10, 2.45, cMats.woodWarm));
  addSignPlane(THREE, g, lot06, 7.98, 6.18, 2.05, 1.15, 0.34, api.labelTex('NORTH POLE', '#b71c2c', '#fff4cc', 192, 56, 26));
  addSignPlane(THREE, g, lot06, 7.98, 6.18, 1.62, 1.10, 0.30, api.labelTex('REINDEER BARN', '#b71c2c', '#fff4cc', 192, 56, 22));
  addSignPlane(THREE, g, lot06, 7.98, 6.18, 1.22, 1.05, 0.28, api.labelTex('STORYTIME', '#b71c2c', '#fff4cc', 192, 56, 22));

  // 4. BEAR'S REAL 4-ROOM WALK-THROUGH HOLIDAY TIME MAZE! (r = -8.2..+0.6, d = 7.4..17.4)
  // Spacious 4.0m × 4.6m rooms connected in the EXACT U-loop from Kevin's 2:06 walkthrough video:
  //   ENTRY (r=-5.2, d=7.4) -> ROOM 1: Santa's Toyshop (Front-Left) ->
  //   ROOM 2: 1950s Enchantment Under the Snowflakes Diner (Back-Left) ->
  //   ROOM 3: Cyber Future Blue Laser Tunnel & Robot Console (Back-Right) ->
  //   ROOM 4: 1885 Wild West Blackboard & Clockwork Gears (Front-Right) ->
  //   EXIT (r=+0.5, d=9.2..11.6) right out past Mine Cart & Reindeer to Bear's Sleigh!

  // Translucent warm-lit white canopy tent roof covering the entire maze (h = 3.15 m, pitched gently to 3.65 m)
  grp06.add(lotSlopedSlab(THREE, lot06, -8.35, 0.75, 7.3, 3.10, 12.4, 3.68, 0.10, cMats.tentRoof));
  grp06.add(lotSlopedSlab(THREE, lot06, -8.35, 0.75, 12.4, 3.68, 17.5, 3.10, 0.10, cMats.tentRoof));
  // Glowing red & warm-white carnival string lights along front eave of canopy tent!
  lights.addLine(lot06, -8.2, 7.28, 3.05, 0.7, 7.28, 3.05, 0.42, i => (i % 2 === 0 ? 0xff3444 : 0xffe8a0), 'twinkle');

  const addMazeWall = (r0, r1, d0, d1, mat = cMats.woodWarm) => {
    grp06.add(lotBox(THREE, lot06, r0, r1, d0, d1, 0.08, 3.16, mat));
    addSolidBox(pk, lot06, r0, r1, d0, d1, 3.16);
  };
  // Festive Christmas tapestry mural draping the front exterior tent wall (034356639.jpg!)
  const tapTex = api.canvasTex(512, 256, c => {
    const gr = c.createLinearGradient(0, 0, 0, 256);
    gr.addColorStop(0, '#5a1e18'); gr.addColorStop(1, '#34160e');
    c.fillStyle = gr; c.fillRect(0, 0, 512, 256);
    // Warm golden garland swags & holiday wreath archway painted on the tent tapestry
    c.strokeStyle = '#1c5e2c'; c.lineWidth = 22;
    for (let x = 0; x < 512; x += 170) { c.beginPath(); c.arc(x + 85, 8, 92, 0.15 * Math.PI, 0.85 * Math.PI); c.stroke(); }
    c.fillStyle = '#d4af37'; c.strokeStyle = '#ffdf77'; c.lineWidth = 6;
    c.beginPath(); c.arc(165, 148, 62, 0, Math.PI * 2); c.stroke();
    c.fillStyle = '#b71c2c'; c.fillRect(285, 96, 175, 128);
    c.strokeStyle = '#e5b842'; c.lineWidth = 6; c.strokeRect(285, 96, 175, 128);
    c.fillStyle = '#ffdd44'; c.font = 'italic 900 20px sans-serif'; c.textAlign = 'center';
    c.fillText('BACK TO THE', 372, 134);
    c.fillStyle = '#fff4e0'; c.font = 'italic 900 22px sans-serif';
    c.fillText('CHRISTMAS', 372, 164);
    c.fillStyle = '#ff9830'; c.fillText('FUTURE', 372, 194);
    c.fillStyle = '#ffe878';
    for (let i = 0; i < 24; i++) { c.beginPath(); c.arc(16 + i * 21, 24 + Math.sin(i * 0.9) * 18, 4.5, 0, Math.PI * 2); c.fill(); }
  });
  addSignPlane(THREE, g, lot06, -1.7, 7.36, 1.62, 4.5, 2.75, tapTex);
  // Outer maze walls (Entry gap at r = -6.4..-4.0, d = 7.4; Exit gap at r = +0.4..+0.6, d = 9.0..11.4!)
  addMazeWall(-8.2, -7.95, 7.4, 17.4, cMats.woodWarm);    // Left outer wall
  addMazeWall(-8.2, 0.6, 17.15, 17.4, cMats.cyberWall);   // Back outer wall
  addMazeWall(-8.2, -6.4, 7.4, 7.65, cMats.woodWarm);     // Front-left wall (left of entrance)
  addMazeWall(-4.0, 0.6, 7.4, 7.65, cMats.barnWood);      // Front wall (right of entrance)
  addMazeWall(0.38, 0.62, 7.4, 9.0, cMats.barnWood);      // Right outer wall (front of exit)
  addMazeWall(0.38, 0.62, 11.4, 17.4, cMats.cyberWall);   // Right outer wall (behind exit)

  // Center Spine Wall (r = -3.9..-3.65) with wide 2.3m Cyber Laser doorway at d = 14.0..16.3 (Room 2 -> Room 3)
  addMazeWall(-3.9, -3.65, 7.65, 14.0, cMats.woodWarm);
  addMazeWall(-3.9, -3.65, 16.3, 17.15, cMats.cyberWall);

  // Mid Cross Wall (d = 12.3..12.55) with 2 wide 2.3m doorways:
  //   Left doorway (Room 1 -> Room 2) at r = -7.0..-4.7
  //   Right doorway (Room 3 -> Room 4) at r = -2.6..-0.3
  addMazeWall(-7.95, -7.0, 12.3, 12.55, cMats.woodWarm);
  addMazeWall(-4.7, -2.6, 12.3, 12.55, cMats.dinerRed);
  addMazeWall(-0.3, 0.38, 12.3, 12.55, cMats.barnWood);

  // --- ENTRY PORTAL: Giant Antique Roman-Numeral Clock Face Banner right inside entrance! ---
  addSignPlane(THREE, g, lot06, -5.2, 7.72, 2.35, 1.5, 0.55, api.labelTex('TIME PORTAL · ENTER', '#2a180c', '#ffe290', 256, 80, 22));

  // --- ROOM 1 (Front-Left, r = -7.9..-3.9, d = 7.7..12.3): SANTA'S TOYSHOP (033433140.jpg & sheet_1 row 2!) ---
  // Red wooden "SANTA'S TOYSHOP" workbench along left wall (r = -7.9..-7.0, d = 8.4..11.6)
  grp06.add(lotBox(THREE, lot06, -7.92, -7.05, 8.4, 11.6, 0.08, 0.96, cMats.dinerRed));
  addSignPlane(THREE, g, lot06, -7.02, 10.0, 0.56, 2.4, 0.42, api.labelTex("SANTA'S TOYSHOP", '#a81c28', '#fff4e0', 384, 72, 34), 0, Math.PI / 2);
  // Vintage red toolbox, nutcracker & teddy bear props on workbench
  grp06.add(lotBox(THREE, lot06, -7.75, -7.25, 8.7, 9.4, 0.96, 1.38, mats.redGlow));
  grp06.add(lotBox(THREE, lot06, -7.65, -7.35, 10.2, 10.5, 0.96, 1.52, mats.elfGreen)); // nutcracker
  // ICONIC TIERED GREEN GLITTER CHRISTMAS TREE WITH DANGLING RED-WHITE STRIPED ELF LEGS STICKING OUT (033433140.jpg!)
  {
    const rTr = -7.25, dTr = 11.65;
    grp06.add(lotBox(THREE, lot06, rTr - 0.35, rTr + 0.35, dTr - 0.35, dTr + 0.35, 0.08, 0.58, mats.darkPine)); // green crate base
    for (let k = 0; k < 4; k++) {
      const cone = new THREE.Mesh(new THREE.ConeGeometry(0.56 - k * 0.11, 0.54, 12), cMats.glitterGreen);
      const pC = lot06.p3(rTr, dTr, 0.78 + k * 0.40); cone.position.set(pC[0], pC[1], pC[2]); grp06.add(cone);
    }
    const starT = new THREE.Mesh(new THREE.OctahedronGeometry(0.18, 0), mats.warmGoldGlow);
    const pSt = lot06.p3(rTr, dTr, 2.38); starT.position.set(pSt[0], pSt[1], pSt[2]); grp06.add(starT);
    // Dangling red-and-white striped elf legs + green elf boots sticking out from beneath the tree!
    for (const dd of [-0.14, 0.14]) {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.55, 7), mats.redGlow);
      const pL = lot06.p3(rTr + 0.42, dTr + dd, 0.42); leg.position.set(pL[0], pL[1], pL[2]);
      leg.rotation.y = lot06.rotY; leg.rotation.x = 0.55; grp06.add(leg);
    }
  }
  // Glowing snowy mullioned wooden window on right divider wall (sheet_1 row 3 col 1!)
  const winTex = api.canvasTex(192, 256, c => {
    c.fillStyle = '#182c58'; c.fillRect(0, 0, 192, 256);
    c.fillStyle = '#ffffff'; for (let i = 0; i < 35; i++) { c.beginPath(); c.arc((i * 37) % 180 + 6, (i * 53) % 244 + 6, 3, 0, Math.PI * 2); c.fill(); }
    c.strokeStyle = '#9e5a28'; c.lineWidth = 14; c.strokeRect(7, 7, 178, 242);
    c.beginPath(); c.moveTo(96, 0); c.lineTo(96, 256); c.moveTo(0, 128); c.lineTo(192, 128); c.stroke();
  });
  addSignPlane(THREE, g, lot06, -3.95, 9.8, 1.58, 1.15, 1.48, winTex, 0, -Math.PI / 2);
  // Warm Toyshop overhead bulb string
  lights.addLine(lot06, -7.6, 8.2, 2.75, -4.2, 11.8, 2.75, 0.45, i => MULTI_PAL[i % MULTI_PAL.length], 'twinkle');

  // --- ROOM 2 (Back-Left, r = -7.9..-3.9, d = 12.6..17.1): 1950s "ENCHANTMENT UNDER THE SNOWFLAKES" DINER! ---
  // Iconic black-and-white checkered floor (sheet_2 row 1 col 1!)
  const chkTex = api.canvasTex(256, 256, c => {
    for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) {
      c.fillStyle = (x + y) % 2 === 0 ? '#f6f6f2' : '#181a22'; c.fillRect(x * 32, y * 32, 32, 32);
    }
  });
  const chkFloor = new THREE.Mesh(new THREE.PlaneGeometry(3.8, 4.3), new THREE.MeshBasicMaterial({ map: chkTex, side: THREE.DoubleSide }));
  const pCF = lot06.p3(-5.9, 14.85, 0.13); chkFloor.position.set(pCF[0], pCF[1], pCF[2]);
  chkFloor.rotation.order = 'YXZ'; chkFloor.rotation.y = lot06.rotY - Math.PI / 2; chkFloor.rotation.x = -Math.PI / 2; g.add(chkFloor);

  // Red leather diner booth along back wall + checkered tablecloth table w/ burgers & milkshakes!
  grp06.add(lotBox(THREE, lot06, -7.8, -5.0, 16.35, 17.05, 0.08, 1.18, cMats.dinerRed));
  grp06.add(lotBox(THREE, lot06, -7.6, -5.4, 15.35, 16.2, 0.08, 0.76, mats.redGlow));
  const tblTex = api.canvasTex(128, 128, c => {
    for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) {
      c.fillStyle = (x + y) % 2 === 0 ? '#ffffff' : '#d62430'; c.fillRect(x * 16, y * 16, 16, 16);
    }
  });
  const tblTop = new THREE.Mesh(new THREE.PlaneGeometry(2.1, 0.84), new THREE.MeshBasicMaterial({ map: tblTex }));
  const pTT = lot06.p3(-6.5, 15.78, 0.78); tblTop.position.set(pTT[0], pTT[1], pTT[2]);
  tblTop.rotation.order = 'YXZ'; tblTop.rotation.y = lot06.rotY - Math.PI / 2; tblTop.rotation.x = -Math.PI / 2; g.add(tblTop);

  // Retro chrome diner counter + glowing 1950s JUKEBOX along left wall (r = -7.8..-7.1, d = 13.0..15.0)
  grp06.add(lotBox(THREE, lot06, -7.85, -7.15, 13.0, 14.4, 0.08, 1.05, cMats.dinerChrome));
  const jukeboxArch = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.56, 12, 1, false, 0, Math.PI), cMats.cyberPinkGlow);
  const pJk = lot06.p3(-7.45, 14.85, 1.38); jukeboxArch.position.set(pJk[0], pJk[1], pJk[2]);
  jukeboxArch.rotation.order = 'YXZ'; jukeboxArch.rotation.y = lot06.rotY; jukeboxArch.rotation.z = Math.PI / 2; grp06.add(jukeboxArch);
  grp06.add(lotBox(THREE, lot06, -7.82, -7.15, 14.48, 15.22, 0.08, 1.38, cMats.woodWarm));

  // Neon "OPEN 24 HOURS" + "SHAKES & MALTS" + "Enchantment Under the Snowflakes Dance" banner!
  addSignPlane(THREE, g, lot06, -5.9, 17.08, 2.28, 3.2, 0.72, api.labelTex('ENCHANTMENT UNDER THE SNOWFLAKES', '#1e2c64', '#a8f2ff', 512, 96, 22));
  addSignPlane(THREE, g, lot06, -7.88, 13.7, 2.05, 1.35, 0.75, api.labelTex('OPEN 24 HOURS', '#241448', '#ff64cc', 256, 128, 28), 0, Math.PI / 2);
  addSignPlane(THREE, g, lot06, -7.88, 15.4, 2.02, 1.45, 0.65, api.labelTex('SHAKES & MALTS', '#141c2c', '#ff98c8', 256, 108, 24), 0, Math.PI / 2);
  lights.addLine(lot06, -7.6, 13.0, 2.72, -4.1, 16.8, 2.72, 0.48, i => (i % 2 === 0 ? 0xff4899 : 0x66ddff), 'twinkle');

  // --- ROOM 3 (Back-Right, r = -3.6..+0.35, d = 12.6..17.1): CYBER FUTURE & BLUE LASER CORRIDOR (sheet_2 row 1-3!) ---
  // Tall glowing electric-blue & white vertical LIGHT PILLARS flanking the doorway & corridor (sheet_2 row 3!)
  const cyberPillars = [];
  for (const [rP, dP] of [[-3.52, 14.0], [-3.52, 16.35], [-1.9, 16.95], [0.22, 16.4], [0.22, 14.0], [-0.4, 12.7]]) {
    const pil = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 2.65, 8), cMats.cyberWhiteGlow);
    const pP = lot06.p3(rP, dP, 1.42); pil.position.set(pP[0], pP[1], pP[2]); g.add(pil);
    cyberPillars.push(pil);
  }
  // Robot & Hologram Control Table along the back-right wall (r = -2.4..+0.2, d = 15.8..17.0 — sheet_2 row 1-2!)
  grp06.add(lotBox(THREE, lot06, -2.5, 0.15, 16.05, 17.0, 0.08, 0.92, cMats.cyberWall));
  grp06.add(lotBox(THREE, lot06, -2.54, 0.19, 16.01, 16.08, 0.90, 0.96, cMats.cyberWhiteGlow)); // white LED rim
  // 3 White Toy Robots + 2 Spinning Glowing Plasma/Icosahedron Orbs on the table!
  const cyberOrbs = [];
  for (const [rRb, sc] of [[-1.95, 0.72], [-1.25, 1.0], [-0.55, 0.72]]) {
    const rb = new THREE.Mesh(new THREE.BoxGeometry(0.24 * sc, 0.36 * sc, 0.28 * sc), cMats.robotWhite);
    const pR = lot06.p3(rRb, 16.52, 0.94 + 0.22 * sc); rb.position.set(pR[0], pR[1], pR[2]); grp06.add(rb);
    const rh = new THREE.Mesh(new THREE.BoxGeometry(0.18 * sc, 0.18 * sc, 0.20 * sc), cMats.robotWhite);
    const pH = lot06.p3(rRb, 16.52, 0.94 + 0.50 * sc); rh.position.set(pH[0], pH[1], pH[2]); grp06.add(rh);
  }
  for (const [rOb, colM] of [[-1.60, cMats.cyberBlueGlow], [-0.90, cMats.cyberPinkGlow]]) {
    const orb = new THREE.Mesh(new THREE.IcosahedronGeometry(0.16, 1), colM);
    const pO = lot06.p3(rOb, 16.38, 1.12); orb.position.set(pO[0], pO[1], pO[2]); g.add(orb);
    cyberOrbs.push(orb);
  }
  // Glowing Red/Green LED Marquee Ticker overhead ("MERRY TIME-MAS! · 1.21 JINGLE-WATTS!")
  const tickerTex = api.canvasTex(512, 80, c => {
    c.fillStyle = '#080c14'; c.fillRect(0, 0, 512, 80); c.strokeStyle = '#22ee66'; c.lineWidth = 4; c.strokeRect(4, 4, 504, 72);
    c.fillStyle = '#ff3838'; c.font = 'bold 30px monospace'; c.textAlign = 'center';
    c.fillText('MERRY TIME-MAS! · 2026', 256, 52);
  });
  addSignPlane(THREE, g, lot06, -1.2, 16.85, 2.28, 2.8, 0.46, tickerTex);
  lights.addLine(lot06, -3.4, 13.0, 2.70, 0.15, 16.8, 2.70, 0.42, i => (i % 2 === 0 ? 0x28b8ff : 0xcc44ff), 'twinkle');

  // --- ROOM 4 (Front-Right, r = -3.6..+0.35, d = 7.7..12.3): 1885 WILD WEST BLACKBOARD & CLOCKWORK GEARS FINALE! ---
  // Giant Pine-Garlanded Chalk Blackboard on spine wall (r = -3.60, d = 8.4..11.8 — sheet_2 row 4 col 4!)
  const chalkTex = api.canvasTex(512, 256, c => {
    c.fillStyle = '#14191e'; c.fillRect(0, 0, 512, 256);
    c.strokeStyle = '#246634'; c.lineWidth = 14; c.beginPath(); c.moveTo(0, 12); c.lineTo(512, 12); c.stroke(); // pine garland top
    c.strokeStyle = 'rgba(255,255,255,0.88)'; c.lineWidth = 3;
    // Chalk timeline 1885 -> 1955 -> 1985 -> 2026
    c.beginPath(); c.moveTo(40, 214); c.lineTo(472, 214); c.stroke();
    c.fillStyle = '#ffffff'; c.font = 'bold 24px monospace'; c.textAlign = 'center';
    c.fillText('1885   1955   1985   2026', 256, 244);
    c.fillStyle = '#88f0ff'; c.font = 'bold 26px monospace'; c.fillText('1.21 JINGLE-WATTS!', 342, 82);
    // Clock tower + lightning + sleigh schematic (cleanly left of title!)
    c.beginPath(); c.moveTo(148, 192); c.lineTo(182, 114); c.lineTo(216, 192); c.stroke();
    c.beginPath(); c.moveTo(192, 36); c.lineTo(172, 78); c.lineTo(198, 78); c.lineTo(180, 112); c.stroke();
    // "WANTED" western poster pinned on left
    c.fillStyle = '#e8d8b8'; c.fillRect(28, 38, 84, 108);
    c.fillStyle = '#3a2210'; c.font = 'bold 16px Georgia, serif'; c.fillText('WANTED', 70, 62);
    c.font = '12px sans-serif'; c.fillText('GRINCHY', 70, 84); c.fillText('REWARD!', 70, 132);
  });
  addSignPlane(THREE, g, lot06, -3.58, 10.0, 1.56, 3.0, 1.52, chalkTex, 0, Math.PI / 2);

  // Red-Velvet Draped Wooden Chair + Vintage Nutcracker + Steampunk Spinning Brass Clockwork Gears Wall (front wall d = 7.75)!
  grp06.add(lotBox(THREE, lot06, -3.3, -2.55, 7.8, 8.5, 0.08, 0.52, cMats.barnWood));
  grp06.add(lotBox(THREE, lot06, -3.3, -2.55, 7.76, 7.92, 0.52, 1.48, cMats.velvetRed));
  const clockGears = [];
  for (const [rG, hG, radG, dir] of [[-1.65, 1.85, 0.44, 1], [-0.95, 1.45, 0.34, -1.3], [-1.35, 1.10, 0.28, 1.6]]) {
    const gear = new THREE.Mesh(new THREE.TorusGeometry(radG, 0.08, 6, 10), cMats.brass);
    const pGr = lot06.p3(rG, 7.76, hG); gear.position.set(pGr[0], pGr[1], pGr[2]);
    gear.rotation.y = lot06.rotY - Math.PI / 2;
    g.add(gear); clockGears.push({ mesh: gear, dir });
  }
  // Retro C9 colored bulbs strung across Room 4 ceiling + EXIT sign above the right exit doorway!
  lights.addLine(lot06, -3.4, 8.0, 2.72, 0.2, 11.8, 2.72, 0.44, i => [0xff2e44, 0xffd233, 0x22ee66, 0x3399ff][i % 4], 'twinkle');
  addSignPlane(THREE, g, lot06, 0.35, 10.2, 2.48, 1.5, 0.48, api.labelTex('EXIT TO SLEIGH →', '#8b1422', '#fff4cc', 256, 72, 22), 0, -Math.PI / 2);

  // Exit Courtyard (r = +0.6..+2.6, d = 12.2..16.2): Rustic Western Reindeer & Mine Cart right outside exit! (sheet_3 row 2!)
  grp06.add(lotBox(THREE, lot06, 1.0, 2.1, 14.2, 15.2, 0.08, 0.78, cMats.barnWood)); // wooden mine cart
  addReindeer(THREE, grp06, lot06, 1.6, 13.0, 0.10, 0.92, mats.cedarSiding, lights, 0xffe088, 0.5);

  // Warm + Cyber interior lights inside the maze & bright front showcase light
  const pt06Front = new THREE.PointLight(0xaad8ff, 2.6, 34, 1.4);
  const lp06F = lot06.p3(3.5, 8.5, 4.2); pt06Front.position.set(lp06F[0], lp06F[1], lp06F[2]); g.add(pt06Front);
  addHouseLight(pt06Front, lot06.pt(3.5, 8.5)[0], lot06.pt(3.5, 8.5)[1], 2.6);

  const pt06Warm = new THREE.PointLight(0xffd490, 2.2, 16, 1.5);
  const lp06W = lot06.p3(-5.8, 10.2, 2.6); pt06Warm.position.set(lp06W[0], lp06W[1], lp06W[2]); g.add(pt06Warm);
  addHouseLight(pt06Warm, lot06.pt(-5.8, 10.2)[0], lot06.pt(-5.8, 10.2)[1], 2.2);

  const pt06Cyber = new THREE.PointLight(0x3898ff, 2.4, 14, 1.5);
  const lp06C = lot06.p3(-1.8, 14.8, 2.5); pt06Cyber.position.set(lp06C[0], lp06C[1], lp06C[2]); g.add(pt06Cyber);
  addHouseLight(pt06Cyber, lot06.pt(-1.8, 14.8)[0], lot06.pt(-1.8, 14.8)[1], 2.4);

  // 5 Real-Life Interactive Stations at 21906 Cosala (Bear's Maze & Front Yard!)
  addHotspot(lot06, 'bear_sleigh', 4.4, 7.0, 0.08, 2.4, '🛷 Sit in Bear\'s Time Sleigh', () => {
    IX.sleighBoost = 6.5;
    const sp = lot06.pt(4.5, 8.7);
    if (typeof api.teleportLocal === 'function') api.teleportLocal(pk.place, sp[0], sp[1], stop21906.viewAng + Math.PI - 0.35);
    spawnBurst(lot06, 4.5, 8.7, 1.6, [0x28b8ff, 0xff2840, 0x22ff66, 0xffffff]);
    chime([[392, 0, 0.12], [523, 0.08, 0.12], [659, 0.16, 0.14], [784, 0.24, 0.16], [1046, 0.32, 0.32]], 'sawtooth', 0.055);
    api.banner('⚡ 1.21 Jingle-Watts!', 'Seated in Bear\'s Time-Travel Sleigh — say cheese with Bear!');
  });
  addHotspot(lot06, 'bear_jukebox', -6.3, 14.8, 0.08, 2.1, '🎵 Play 1950s Diner Jukebox', () => {
    IX.jukeboxBoost = 6.5;
    spawnBurst(lot06, -7.2, 14.8, 1.5, [0xff4899, 0x66ddff, 0xffe466]);
    chime([[523, 0, 0.11], [659, 0.10, 0.11], [784, 0.20, 0.11], [880, 0.30, 0.12], [784, 0.42, 0.11], [659, 0.52, 0.22]]);
    api.banner('🎵 Enchantment Under the Snowflakes', 'The 1950s jukebox rocks the checker-floor diner!');
  });
  addHotspot(lot06, 'bear_cyber', -1.4, 15.2, 0.08, 2.1, '🤖 Activate Future Robot Console', () => {
    IX.cyberBoost = 6.5;
    spawnBurst(lot06, -1.25, 16.4, 1.4, [0x28b8ff, 0xff38b8, 0xffffff]);
    chime([[880, 0, 0.08], [1175, 0.07, 0.08], [659, 0.14, 0.08], [1318, 0.21, 0.22]], 'sine', 0.07);
    api.banner('🤖 Future Lab Activated!', 'Plasma orbs & blue laser pillars hit hyper-pulse!');
  });
  addHotspot(lot06, 'bear_clock', -1.6, 9.2, 0.08, 2.2, '⏰ Strike 1885 Clockwork Gears', () => {
    IX.clockBoost = 6.5;
    IX.heliBoost = 6.5;
    spawnBurst(lot06, -1.35, 8.2, 1.7, [0xffe466, 0x88f0ff, 0xffffff]);
    chime([[440, 0, 0.22], [330, 0.20, 0.24], [523, 0.42, 0.35]], 'triangle', 0.085);
    api.banner('⚡ Clockwork & Rooftop Helicopter!', 'The 1885 gears spin up & Santa\'s roof chopper revs!');
  });
  addHotspot(lot06, 'bear_car', 6.2, 4.9, 0.08, 2.1, '🚗 Honk the Holiday Gift Car', () => {
    spawnBurst(lot06, 6.2, 5.7, 1.8, [0xff2840, 0x22ff66, 0xffe466]);
    chime([[392, 0, 0.12], [523, 0.14, 0.12], [659, 0.28, 0.22]], 'square', 0.045);
    api.banner('🚗 Beep-Beep! Happy Holidays!', 'Bear\'s lighted red gift bug honks on Cosala!');
  });

  // Bake static un-textured geometry cleanly for smooth FPS!
  g.add(api.bakeByMat(grp21));
  g.add(api.bakeByMat(grp06));

  // Floating glowing action button (#cosala-act-btn, cleanly separated from #spadra-act-btn!)
  const ensureActionBtn = () => {
    if (IX.btn || typeof document === 'undefined') return IX.btn;
    let el = document.getElementById('cosala-act-btn');
    if (!el) {
      el = document.createElement('button');
      el.id = 'cosala-act-btn';
      el.type = 'button';
      el.style.cssText = [
        'position:fixed;left:50%;bottom:164px;transform:translateX(-50%);z-index:26;',
        'padding:11px 20px;border-radius:999px;border:2px solid rgba(136,245,255,0.88);',
        'background:linear-gradient(135deg,rgba(18,52,98,0.95),rgba(130,22,48,0.94));',
        'color:#fffdf6;font:700 15px/1.2 -apple-system,BlinkMacSystemFont,sans-serif;',
        'box-shadow:0 8px 26px rgba(0,0,0,0.45),0 0 18px rgba(56,232,255,0.45);',
        'cursor:pointer;display:none;align-items:center;gap:10px;white-space:nowrap;',
        'backdrop-filter:blur(6px);transition:transform 0.12s ease;',
      ].join('');
      document.body.appendChild(el);
    }
    el.onclick = ev => {
      ev.stopPropagation();
      if (IX.activeHotspot) triggerHotspot(IX.activeHotspot, api.player);
    };
    if (!IX.keyBound) {
      IX.keyBound = true;
      window.addEventListener('keydown', ev => {
        if (ev.repeat) return;
        if ((ev.key || '').toLowerCase() === 'e' && IX.activeHotspot && !api.player?.paused && api.player?.placeId === 'mv_christmas') {
          triggerHotspot(IX.activeHotspot, api.player);
        }
      });
    }
    IX.btn = el;
    return el;
  };
  const hideActionBtn = () => { if (IX.btn) IX.btn.style.display = 'none'; IX.activeHotspot = null; };
  const triggerHotspot = (hs, pl) => {
    IX.done.add(hs.id);
    hs.onTrigger(pl);
    if (typeof api.trackEvt === 'function') api.trackEvt('cosala_' + hs.id);
  };

  let lastGlobeDraw = -1;

  return {
    pk,
    lot21,
    lot06,
    hotspots: HOTSPOTS,
    hideActionBtn,
    trigger(id) {
      const hs = HOTSPOTS.find(h => h.id === id);
      if (hs) { triggerHotspot(hs, api.player); return true; }
      return false;
    },
    getState() {
      return {
        globeMode: IX.globeMode,
        done: [...IX.done],
        activeId: IX.activeHotspot?.id || null,
      };
    },
    step(dt, t, nightOn, pl) {
      const d21 = pl?.x != null ? Math.hypot(pl.x - lot21.sx, pl.y - lot21.sy) : 999;
      const d06 = pl?.x != null ? Math.hypot(pl.x - lot06.sx, pl.y - lot06.sy) : 999;
      const distMin = Math.min(d21, d06);
      if (distMin > 160) { hideActionBtn(); return; }

      if (IX.elfSwingBoost > 0) IX.elfSwingBoost = Math.max(0, IX.elfSwingBoost - dt);
      if (IX.snowBoost21 > 0) IX.snowBoost21 = Math.max(0, IX.snowBoost21 - dt);
      if (IX.sleighBoost > 0) IX.sleighBoost = Math.max(0, IX.sleighBoost - dt);
      if (IX.jukeboxBoost > 0) IX.jukeboxBoost = Math.max(0, IX.jukeboxBoost - dt);
      if (IX.cyberBoost > 0) IX.cyberBoost = Math.max(0, IX.cyberBoost - dt);
      if (IX.clockBoost > 0) IX.clockBoost = Math.max(0, IX.clockBoost - dt);
      if (IX.heliBoost > 0) IX.heliBoost = Math.max(0, IX.heliBoost - dt);

      // 1. Animate 21921 Cosala Swinging Elves + Top Elf Waving Arms + Animated Snowman Globe!
      const swAmp = IX.elfSwingBoost > 0 ? 0.52 : 0.24;
      const swSpd = IX.elfSwingBoost > 0 ? 4.4 : 2.3;
      for (const se of swingingElves) se.piv.rotation.z = Math.sin(t * swSpd + se.phase0) * swAmp;
      for (const ta of topElfArms) ta.piv.rotation.x = ta.side * (0.28 + 0.22 * Math.sin(t * 3.8 + ta.side));
      if (t - lastGlobeDraw > 0.16 && d21 < 55) {
        lastGlobeDraw = t;
        drawSnowGlobe(t, IX.globeMode);
      }
      if (snow21?.pts) {
        snow21.pts.material.size = IX.snowBoost21 > 0 ? 0.36 : 0.26;
        snow21.pts.material.opacity = IX.snowBoost21 > 0 ? 0.96 : 0.80;
      }

      // 2. Animate 21906 Cosala Rooftop Helicopter Rotor, Sleigh Color-Shift LEDs, Cyber Orbs & 1885 Clockwork Gears!
      heliRotor.rotation.y += dt * (IX.heliBoost > 0 ? 14.0 : 4.2);
      const sleighPhase = Math.floor(t * (IX.sleighBoost > 0 ? 4.0 : 0.6)) % 3;
      const edgeCols = [0xff2438, 0x22ee66, 0x28b8ff];
      cMats.sleighEdge.color.setHex(edgeCols[sleighPhase]);
      cMats.sleighEdge.emissive.setHex(edgeCols[sleighPhase]);
      cMats.sleighLED.emissiveIntensity = IX.sleighBoost > 0 ? 2.2 : 1.35;

      const orbSpd = IX.cyberBoost > 0 ? 6.0 : 1.8;
      for (let i = 0; i < cyberOrbs.length; i++) {
        cyberOrbs[i].rotation.y += dt * orbSpd * (i === 0 ? 1 : -1);
        cyberOrbs[i].rotation.x += dt * orbSpd * 0.6;
      }
      cMats.cyberWhiteGlow.emissiveIntensity = IX.cyberBoost > 0 ? (1.4 + 0.9 * Math.sin(t * 14)) : 1.45;
      pt06Cyber.intensity = (nightOn ? 2.4 : 0.6) * (IX.cyberBoost > 0 ? (1.1 + 0.45 * Math.sin(t * 12)) : 1.0);
      pt06Warm.intensity = (nightOn ? 2.2 : 0.6) * (IX.jukeboxBoost > 0 ? (1.1 + 0.35 * Math.sin(t * 10)) : 1.0);

      const gearSpd = IX.clockBoost > 0 ? 4.8 : 0.85;
      for (const cg of clockGears) cg.mesh.rotation.z += dt * gearSpd * cg.dir;

      // 3. Hotspot proximity & floating action button
      let nearest = null, bestD = 1e9;
      for (const hs of HOTSPOTS) {
        const sc = 0.92 + 0.14 * Math.sin(t * 3.8 + hs.r);
        hs.ring.scale.set(sc, sc, 1);
        hs.ring.material.opacity = nightOn ? (IX.done.has(hs.id) ? 0.34 : 0.76) : 0.45;
        if (pl?.x != null && !pl.paused) {
          const dd = Math.hypot(pl.x - hs.pt[0], pl.y - hs.pt[1]);
          if (dd < hs.rad && dd < bestD) { bestD = dd; nearest = hs; }
        }
      }
      if (nearest && !pl?.paused && distMin < 50) {
        const btn = ensureActionBtn();
        IX.activeHotspot = nearest;
        if (btn) {
          const badge = `<span style="background:rgba(136,245,255,0.22);border:1px solid rgba(136,245,255,0.7);border-radius:6px;padding:2px 6px;font-size:12px;">E</span>`;
          const prog = `<span style="opacity:0.84;font-size:12px;font-weight:600;">${IX.done.size}/${HOTSPOTS.length}</span>`;
          const html = `${badge}<span>${nearest.label}</span>${prog}`;
          if (btn.innerHTML !== html) btn.innerHTML = html;
          btn.style.display = 'flex';
        }
      } else {
        hideActionBtn();
      }

      // 4. Sparkle Burst particle update
      if (burstActive) {
        let alive = 0;
        for (let i = 0; i < BURST_N; i++) {
          const v = burstVel[i];
          if (v.life <= 0) continue;
          v.life -= dt;
          v.vy -= 4.2 * dt;
          burstPos[i * 3] += v.vx * dt;
          burstPos[i * 3 + 1] += v.vy * dt;
          burstPos[i * 3 + 2] += v.vz * dt;
          if (v.life > 0) alive++;
        }
        burstGeo.attributes.position.needsUpdate = true;
        if (!alive) { burstActive = false; burstPts.visible = false; }
      }
    },
  };
}
