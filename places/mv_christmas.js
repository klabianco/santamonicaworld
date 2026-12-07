/* Mission Viejo Christmas Lights Audio Tour — Top 8 Standout Houses ("mvxm26" by Plantrip)
   Real-scale 3D recreations of the top 8 Mission Viejo Christmas light-contest houses across
   4 compact neighborhood packs sharing ONE unified frame & Plantrip Audio Tour HUD:
     - Pack "tour"     (places/mv_christmas.json):      Stops 1–3 (Spadra, Preciados, Terreno)
     - Pack "amato"    (places/mv_xmas_amato.json):     Stop 4    (4 Amato — whole lit street)
     - Pack "buscador" (places/mv_xmas_buscador.json):  Stop 5    (26166 Buscador — Hall of Fame)
     - Pack "cosala"   (places/mv_xmas_cosala.json):    Stops 6–8 (21921 Cosala, 21906 Cosala maze, 21951 Camargo)

   MEASUREMENT SOURCES (tools/place/PLAYBOOK.md — "Measure, don't eyeball"):
   - Pack frame: lat0 = 33.6007, lon0 = -117.663, kx = 92720, ky = 110940 (EPSG:4326 -> local m)
   - Coordinates, headings, tour facts & 15 MP3 narrations: Plantrip mvxm26 manifest.json
   - Building footprints & orientations: OpenStreetMap (confirmed by addr:housenumber for all 8 houses)
   - Roof, ridge, eave, pad & tree heights: USGS 3DEP LiDAR (USGS_LPC_CA_SoCal_Wildfires_B1_2018_LAS_2019)
   - Visual layouts, colors, props & signs: real nighttime reference photos
     (spadra.jpg, preciados.jpg, terreno.jpg, amato.jpg, buscador.jpg, cosala-21921.jpg, cosala-21906.jpg, camargo.jpg)
   - Unsourced sub-details are explicitly marked GUESS.
   - Zero copyrighted/trademarked characters or logos (generic holiday figures everywhere).
*/

const STOPS = [
  {
    id: 'spadra', num: 1, packId: 'tour', short: 'Spadra',
    address: '25022 Spadra Lane',
    title: 'Christmas on Spadra',
    subtitle: '2025 1st Place Winner · ~500,000 lights · 5 rooftop mega-trees · 88.3 FM',
    street: [-15.38, -124.19], into: [0.9534, 0.3017], right: [0.3017, -0.9534],
    viewPt: [-17.3, -124.8], viewAng: -0.3064,
    approachClip: null, arrivalClip: 'assets/audio/mvxm26/spadra-arrival.mp3',
    approachDist: 0, arrivalDist: 38,
  },
  {
    id: 'preciados', num: 2, packId: 'tour', short: 'Preciados',
    address: '26892 Preciados Drive',
    title: 'Synchronized Pixel Show',
    subtitle: '25,000 animated RGB pixels · 88.3 FM · Interactive snow button',
    street: [170.65, 113.25], into: [-0.1047, -0.9945], right: [-0.9945, 0.1047],
    viewPt: [170.85, 115.6], viewAng: 1.6757,
    approachClip: 'assets/audio/mvxm26/preciados-approach.mp3',
    arrivalClip: 'assets/audio/mvxm26/preciados-arrival.mp3',
    approachDist: 135, arrivalDist: 36,
  },
  {
    id: 'terreno', num: 3, packId: 'tour', short: 'Terreno',
    address: '25213 Terreno Drive',
    title: "Children's Storybook Christmas",
    subtitle: 'Most Creative Theme (3×) · Blue-lit palms & giant C9 bulbs',
    street: [-133.60, -425.78], into: [0.4593, -0.8883], right: [-0.8883, -0.4593],
    viewPt: [-135.4, -424.6], viewAng: 1.0936,
    approachClip: 'assets/audio/mvxm26/terreno-approach.mp3',
    arrivalClip: 'assets/audio/mvxm26/terreno-arrival.mp3',
    approachDist: 145, arrivalDist: 36,
  },
  {
    id: 'amato', num: 4, packId: 'amato', short: 'Amato',
    address: '4 Amato',
    title: 'Whole-Street Canopy of Lights',
    subtitle: '31 of 32 homes lit · Overhead street strands & wreaths · 102.9 FM',
    // OSM addr:housenumber=4 on Amato + USGS LiDAR (roof_p98 = 8.23 m, flat lot)
    street: [1749.68, -221.57], into: [0.5424, -0.8401], right: [-0.8401, -0.5424],
    viewPt: [1746.32, -216.36], viewAng: 0.9975,
    approachClip: 'assets/audio/mvxm26/amato-approach.mp3',
    arrivalClip: 'assets/audio/mvxm26/amato-arrival.mp3',
    approachDist: 140, arrivalDist: 36,
  },
  {
    id: 'buscador', num: 5, packId: 'buscador', short: 'Buscador',
    address: '26166 Buscador',
    title: 'Hall of Fame Ceiling of Stars',
    subtitle: 'Star-canopy light strands · Nutcracker archway · NOEL & BELIEVE',
    // OSM addr:housenumber=26166 on Buscador + USGS LiDAR (flat lot, 2-story gable 7.3 m)
    street: [1188.20, -1912.27], into: [-0.2801, -0.9600], right: [-0.9600, 0.2801],
    viewPt: [1188.81, -1910.16], viewAng: 1.8547,
    approachClip: 'assets/audio/mvxm26/buscador-approach.mp3',
    arrivalClip: 'assets/audio/mvxm26/buscador-arrival.mp3',
    approachDist: 140, arrivalDist: 36,
  },
  {
    id: 'cosala_21921', num: 6, packId: 'cosala', short: '21921 Cosala',
    address: '21921 Cosala',
    title: '3× Showstopper Hall of Fame',
    subtitle: 'Meteor-drip pine canopy · Giant snow globe · Rooftop elf & flying Santa',
    // OSM addr:housenumber=21921 on Cosala + USGS LiDAR (1-story 4.96 m, flat lot)
    street: [1724.80, 4904.97], into: [-0.4776, -0.8786], right: [-0.8786, 0.4776],
    viewPt: [1725.85, 4906.91], viewAng: 2.0687,
    approachClip: 'assets/audio/mvxm26/cosala-21921-approach.mp3',
    arrivalClip: 'assets/audio/mvxm26/cosala-21921-arrival.mp3',
    approachDist: 140, arrivalDist: 28,
  },
  {
    id: 'cosala_21906', num: 7, packId: 'cosala', short: '21906 Maze',
    address: '21906 Cosala',
    title: 'Walk-Through Holiday Time Maze',
    subtitle: 'Walkable front-yard maze · Glowing silver time-travel sleigh & retro car',
    // OSM addr:housenumber=21906 right across Cosala from 21921 + USGS LiDAR (2-story 6.97 m)
    street: [1733.30, 4900.35], into: [0.5535, 0.8328], right: [0.8328, -0.5535],
    viewPt: [1732.08, 4898.52], viewAng: -0.9842,
    approachClip: 'assets/audio/mvxm26/cosala-21906-approach.mp3',
    arrivalClip: 'assets/audio/mvxm26/cosala-21906-arrival.mp3',
    approachDist: 80, arrivalDist: 18,
  },
  {
    id: 'camargo', num: 8, packId: 'cosala', short: 'Camargo',
    address: '21951 Camargo',
    title: 'Giant Gingerbread House & Ferris Wheel',
    subtitle: 'Full gingerbread facade · 4 m gingerbread snowman · Rotating Ferris wheel',
    // OSM addr:housenumber=21951 facing east service court (Plantrip hdg 166) + USGS LiDAR (1-story 5.67 m)
    street: [1382.20, 4820.00], into: [-0.9992, -0.0408], right: [-0.0408, 0.9992],
    viewPt: [1386.2, 4820.15], viewAng: 3.1008,
    approachClip: 'assets/audio/mvxm26/camargo-approach.mp3',
    arrivalClip: 'assets/audio/mvxm26/camargo-arrival.mp3',
    approachDist: 145, arrivalDist: 34,
  },
];

// Shared runtime state across all 4 mv_christmas packs
const STATE = {
  place: null,
  packs: {},            // packId -> pk
  builtPacks: new Set(),
  api: null,
  inPlace: false,
  nightOn: true,
  animClouds: [],       // [{ pts, meta }] — one per loaded pack
  faceCanvases: [],     // Spadra singing face-trees
  matrixSign: null,     // Preciados cycling LED matrix
  snowSystems: [],      // [{ id, pts, pos, meta, lot, ... }]
  preciadosSnowBtn: null,
  preciadosSnowRing: null,
  preciadosSnowCooldown: 0,
  ferrisWheel: null,    // Camargo animated rotating Ferris wheel { wheelGrp, gondolas }
  flyingSanta: null,    // 21921 Cosala flying Santa sleigh { grp, lot, baseH }
  houseLights: [],      // [{ light, x, y, baseIntensity }]
  beacons: [],          // [{ ring, sp, idx, x, y, baseY }]
  tour: {
    activeIdx: 0,
    audio: null,
    playing: false,
    blocked: false,
    switching: false,
    currentClip: null,
    currentLabel: '',
    played: {},
    visited: {},
    hud: null,
    minimized: false,
    lastDistCheck: 0,
    statusText: 'Ready · Tap Play for Plantrip Audio Tour',
    history: [],
  },
};

/* ---------- Coordinate & Collision Helpers ---------- */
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

/* ---------- Lightweight Geometry Builders ---------- */
function lotBox(THREE, lot, r0, r1, d0, d1, h0, h1, mat) {
  const wR = Math.abs(r1 - r0), wD = Math.abs(d1 - d0), wH = Math.abs(h1 - h0);
  const m = new THREE.Mesh(new THREE.BoxGeometry(wD, wH, wR), mat);
  const pos = lot.p3((r0 + r1) * 0.5, (d0 + d1) * 0.5, (h0 + h1) * 0.5);
  m.position.set(pos[0], pos[1], pos[2]);
  m.rotation.y = lot.rotY;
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

function lotSlopedSlab(THREE, lot, r0, r1, dFront, hFront, dBack, hBack, thick, mat) {
  const dd = dBack - dFront, dh = hBack - hFront;
  const len = Math.hypot(dd, dh), pitch = Math.atan2(dh, dd);
  const m = new THREE.Mesh(new THREE.BoxGeometry(len, thick, Math.abs(r1 - r0)), mat);
  const pos = lot.p3((r0 + r1) * 0.5, (dFront + dBack) * 0.5, (hFront + hBack) * 0.5);
  m.position.set(pos[0], pos[1], pos[2]);
  m.rotation.order = 'YXZ'; m.rotation.y = lot.rotY; m.rotation.z = pitch;
  return m;
}

function lotGableRoofSlope(THREE, lot, rA, hA, rB, hB, dA, dB, thick, mat) {
  const len = Math.hypot(rB - rA, hB - hA), tilt = Math.atan2(hB - hA, rB - rA);
  const m = new THREE.Mesh(new THREE.BoxGeometry(dB - dA, thick, len), mat);
  const p = lot.p3((rA + rB) * 0.5, (dA + dB) * 0.5, (hA + hB) * 0.5);
  m.position.set(p[0], p[1], p[2]);
  m.rotation.order = 'YXZ'; m.rotation.y = lot.rotY; m.rotation.x = -tilt;
  return m;
}

/* ---------- Sprite Textures (iPad-safe via api.canvasTex) ---------- */
let _glowTex = null, _snowTex = null;
function getGlowSpriteTex(api) {
  if (!_glowTex) {
    _glowTex = api.canvasTex(64, 64, c => {
      const g = c.createRadialGradient(32, 32, 1, 32, 32, 31);
      g.addColorStop(0.0, 'rgba(255,255,255,1)');
      g.addColorStop(0.24, 'rgba(255,255,255,0.95)');
      g.addColorStop(0.55, 'rgba(255,255,255,0.38)');
      g.addColorStop(1.0, 'rgba(255,255,255,0)');
      c.fillStyle = g; c.fillRect(0, 0, 64, 64);
    });
  }
  return _glowTex;
}
function getSnowTex(api) {
  if (!_snowTex) {
    _snowTex = api.canvasTex(32, 32, c => {
      const g = c.createRadialGradient(16, 16, 1, 16, 16, 15);
      g.addColorStop(0, 'rgba(255,255,255,0.95)');
      g.addColorStop(0.6, 'rgba(230,245,255,0.55)');
      g.addColorStop(1, 'rgba(255,255,255,0)');
      c.fillStyle = g; c.fillRect(0, 0, 32, 32);
    });
  }
  return _snowTex;
}

/* ---------- Light Point Accumulators (2 draw calls per pack!) ---------- */
function makeLightBank(THREE, lowmem) {
  const sPos = [], sCol = [];
  const aPos = [], aCol = [], aMeta = [];
  const tmp = new THREE.Color();
  const skip = lowmem ? 0.58 : 1.0;
  let seq = 0;

  const pushStatic = (w, hex, bright = 1.0) => {
    if (skip < 1 && ((++seq * 0.6180339) % 1) > skip) return;
    tmp.setHex(hex);
    sPos.push(w[0], w[1], w[2]);
    sCol.push(tmp.r * bright, tmp.g * bright, tmp.b * bright);
  };

  const pushAnim = (w, hex, kind, rNorm = 0, hNorm = 0, phase = 0) => {
    if (skip < 1 && kind === 'twinkle' && ((++seq * 0.6180339) % 1) > skip) return;
    tmp.setHex(hex);
    aPos.push(w[0], w[1], w[2]);
    aCol.push(tmp.r, tmp.g, tmp.b);
    aMeta.push({ kind, r: rNorm, h: hNorm, phase, br: tmp.r, bg: tmp.g, bb: tmp.b });
  };

  const addLine = (lot, r0, d0, h0, r1, d1, h1, spacing, colorFn, animKind = null) => {
    const len = Math.hypot(r1 - r0, d1 - d0, h1 - h0);
    const n = Math.max(2, Math.round(len / spacing));
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      const r = r0 + (r1 - r0) * t, d = d0 + (d1 - d0) * t, h = h0 + (h1 - h0) * t;
      const w = lot.p3(r, d, h);
      const hex = typeof colorFn === 'function' ? colorFn(i, t) : colorFn;
      if (animKind) pushAnim(w, hex, animKind, r, h, i * 0.25);
      else pushStatic(w, hex);
    }
  };

  const addCatenary = (lot, r0, d0, h0, r1, d1, h1, sag, spacing, colorFn, animKind = null) => {
    const len = Math.hypot(r1 - r0, d1 - d0, h1 - h0);
    const n = Math.max(4, Math.round(len / spacing));
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      const r = r0 + (r1 - r0) * t, d = d0 + (d1 - d0) * t;
      const h = h0 + (h1 - h0) * t - sag * 4 * t * (1 - t);
      const w = lot.p3(r, d, h);
      const hex = typeof colorFn === 'function' ? colorFn(i, t) : colorFn;
      if (animKind) pushAnim(w, hex, animKind, r, h, i * 0.22);
      else pushStatic(w, hex);
    }
  };

  const addMegaTree = (lot, rC, dC, hBase, H, rBot, rTop, strands, perStrand, colorFn, animKind = null) => {
    const nStrands = lowmem ? Math.max(10, Math.round(strands * 0.65)) : strands;
    const nPer = lowmem ? Math.max(12, Math.round(perStrand * 0.7)) : perStrand;
    for (let s = 0; s < nStrands; s++) {
      const ang = (s / nStrands) * Math.PI * 2;
      const ca = Math.cos(ang), sa = Math.sin(ang);
      for (let k = 0; k <= nPer; k++) {
        const u = k / nPer;
        const rad = rBot * (1 - u) + rTop * u;
        const w = lot.p3(rC + ca * rad, dC + sa * rad, hBase + u * H);
        const hex = typeof colorFn === 'function' ? colorFn(s, k, u, ang) : colorFn;
        if (animKind) pushAnim(w, hex, animKind, ang, u, s * 0.3 + k * 0.15);
        else pushStatic(w, hex);
      }
    }
  };

  return { sPos, sCol, aPos, aCol, aMeta, pushStatic, pushAnim, addLine, addCatenary, addMegaTree };
}

/* ---------- Shared Props & Holiday Figures (ZERO copyrighted IP!) ---------- */
function addStar(THREE, grp, lot, r, d, h, radius, mat) {
  const shape = new THREE.Shape();
  for (let i = 0; i < 10; i++) {
    const a = Math.PI / 2 + (i * Math.PI) / 5;
    const rad = i % 2 === 0 ? radius : radius * 0.42;
    const x = Math.cos(a) * rad, y = Math.sin(a) * rad;
    if (i === 0) shape.moveTo(x, y); else shape.lineTo(x, y);
  }
  shape.closePath();
  const geo = new THREE.ExtrudeGeometry(shape, { depth: 0.08, bevelEnabled: false });
  geo.translate(0, 0, -0.04);
  const m = new THREE.Mesh(geo, mat);
  const pos = lot.p3(r, d, h);
  m.position.set(pos[0], pos[1], pos[2]);
  m.rotation.y = lot.rotY - Math.PI / 2;
  grp.add(m);
  return m;
}

function addSignPlane(THREE, g, lot, r, d, h, w, hh, tex, tiltX = 0, yawOff = 0) {
  const mat = new THREE.MeshBasicMaterial({ map: tex, transparent: true, side: THREE.DoubleSide });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, hh), mat);
  const pos = lot.p3(r, d, h);
  m.position.set(pos[0], pos[1], pos[2]);
  m.rotation.order = 'YXZ';
  m.rotation.y = lot.rotY - Math.PI / 2 + yawOff;
  if (tiltX) m.rotation.x = tiltX;
  g.add(m);
  return m;
}

function addSnowman(THREE, grp, lot, r, d, h0, scale, mats, bodyMat = null) {
  const bm = bodyMat || mats.snow;
  const addBall = (rad, y, mat) => {
    const m = new THREE.Mesh(new THREE.SphereGeometry(rad * scale, 10, 8), mat);
    const p = lot.p3(r, d, h0 + y * scale); m.position.set(p[0], p[1], p[2]); grp.add(m);
  };
  addBall(0.52, 0.48, bm); addBall(0.38, 1.18, bm); addBall(0.28, 1.72, bm);
  const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.34 * scale, 0.34 * scale, 0.06 * scale, 10), mats.dark);
  const pB = lot.p3(r, d, h0 + 1.96 * scale); brim.position.set(pB[0], pB[1], pB[2]); grp.add(brim);
  const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.22 * scale, 0.24 * scale, 0.34 * scale, 10), mats.dark);
  const pC = lot.p3(r, d, h0 + 2.15 * scale); crown.position.set(pC[0], pC[1], pC[2]); grp.add(crown);
  const scarf = new THREE.Mesh(new THREE.CylinderGeometry(0.30 * scale, 0.32 * scale, 0.12 * scale, 10), mats.red);
  const pS = lot.p3(r, d, h0 + 1.48 * scale); scarf.position.set(pS[0], pS[1], pS[2]); grp.add(scarf);
  const nose = new THREE.Mesh(new THREE.ConeGeometry(0.06 * scale, 0.26 * scale, 6), mats.orange);
  const pN = lot.p3(r, d - 0.28 * scale, h0 + 1.72 * scale);
  nose.position.set(pN[0], pN[1], pN[2]);
  nose.rotation.order = 'YXZ'; nose.rotation.y = lot.rotY; nose.rotation.z = Math.PI / 2;
  grp.add(nose);
}

function addGiantSanta(THREE, grp, lot, r, d, h0, scale, mats) {
  const put = (geo, dr, dd, dh, mat) => {
    const m = new THREE.Mesh(geo, mat);
    const p = lot.p3(r + dr * scale, d + dd * scale, h0 + dh * scale);
    m.position.set(p[0], p[1], p[2]); m.rotation.y = lot.rotY; grp.add(m);
  };
  put(new THREE.CylinderGeometry(0.22 * scale, 0.24 * scale, 0.45 * scale, 8), -0.28, 0, 0.22, mats.dark);
  put(new THREE.CylinderGeometry(0.22 * scale, 0.24 * scale, 0.45 * scale, 8), 0.28, 0, 0.22, mats.dark);
  put(new THREE.CylinderGeometry(0.62 * scale, 0.82 * scale, 1.55 * scale, 12), 0, 0, 1.15, mats.redGlow);
  put(new THREE.CylinderGeometry(0.84 * scale, 0.84 * scale, 0.16 * scale, 12), 0, 0, 0.45, mats.snow);
  put(new THREE.CylinderGeometry(0.75 * scale, 0.75 * scale, 0.16 * scale, 12), 0, 0, 1.05, mats.dark);
  put(new THREE.BoxGeometry(0.12 * scale, 0.22 * scale, 0.26 * scale), 0, -0.74, 1.05, mats.gold);
  put(new THREE.SphereGeometry(0.42 * scale, 10, 8), 0, 0, 2.15, mats.peach);
  put(new THREE.SphereGeometry(0.44 * scale, 10, 8), 0, -0.22, 1.92, mats.snow);
  put(new THREE.CylinderGeometry(0.46 * scale, 0.46 * scale, 0.16 * scale, 10), 0, 0, 2.48, mats.snow);
  put(new THREE.ConeGeometry(0.42 * scale, 0.82 * scale, 10), 0, 0, 2.95, mats.redGlow);
  put(new THREE.SphereGeometry(0.14 * scale, 8, 6), 0, 0, 3.38, mats.snow);
  put(new THREE.BoxGeometry(0.55 * scale, 0.55 * scale, 0.55 * scale), -0.82, -0.32, 1.35, mats.redGlow);
  put(new THREE.BoxGeometry(0.58 * scale, 0.10 * scale, 0.58 * scale), -0.82, -0.32, 1.35, mats.gold);
  put(new THREE.BoxGeometry(0.10 * scale, 0.58 * scale, 0.58 * scale), -0.82, -0.32, 1.35, mats.gold);
}

function addNutcracker(THREE, grp, lot, r, d, h0, scale, mats) {
  const put = (geo, dr, dd, dh, mat) => {
    const m = new THREE.Mesh(geo, mat);
    const p = lot.p3(r + dr * scale, d + dd * scale, h0 + dh * scale);
    m.position.set(p[0], p[1], p[2]); m.rotation.y = lot.rotY; grp.add(m);
  };
  put(new THREE.BoxGeometry(0.48 * scale, 0.12 * scale, 0.55 * scale), 0, 0, 0.06, mats.gold);
  put(new THREE.CylinderGeometry(0.10 * scale, 0.11 * scale, 0.65 * scale, 8), -0.14, 0, 0.45, mats.dark);
  put(new THREE.CylinderGeometry(0.10 * scale, 0.11 * scale, 0.65 * scale, 8), 0.14, 0, 0.45, mats.dark);
  put(new THREE.CylinderGeometry(0.24 * scale, 0.26 * scale, 0.72 * scale, 10), 0, 0, 1.12, mats.redGlow);
  put(new THREE.BoxGeometry(0.08 * scale, 0.62 * scale, 0.14 * scale), 0, -0.22, 1.12, mats.gold);
  put(new THREE.CylinderGeometry(0.20 * scale, 0.20 * scale, 0.34 * scale, 10), 0, 0, 1.65, mats.peach);
  put(new THREE.BoxGeometry(0.06 * scale, 0.24 * scale, 0.22 * scale), 0, -0.20, 1.54, mats.snow); // white beard
  put(new THREE.CylinderGeometry(0.23 * scale, 0.21 * scale, 0.48 * scale, 10), 0, 0, 2.04, mats.dark); // tall shako hat
  put(new THREE.BoxGeometry(0.06 * scale, 0.10 * scale, 0.30 * scale), 0, -0.22, 1.98, mats.gold);
}

function addGiftBox(THREE, grp, lot, r, d, h0, sz, boxMat, ribMat) {
  grp.add(lotBox(THREE, lot, r - sz * 0.5, r + sz * 0.5, d - sz * 0.5, d + sz * 0.5, h0, h0 + sz, boxMat));
  grp.add(lotBox(THREE, lot, r - sz * 0.52, r + sz * 0.52, d - sz * 0.1, d + sz * 0.1, h0, h0 + sz * 1.03, ribMat));
  grp.add(lotBox(THREE, lot, r - sz * 0.1, r + sz * 0.1, d - sz * 0.52, d + sz * 0.52, h0, h0 + sz * 1.03, ribMat));
}

function addReindeer(THREE, grp, lot, r, d, h0, scale, mat, lights = null, glowHex = null) {
  const put = (geo, dr, dd, dh) => {
    const m = new THREE.Mesh(geo, mat);
    const p = lot.p3(r + dr * scale, d + dd * scale, h0 + dh * scale);
    m.position.set(p[0], p[1], p[2]); m.rotation.y = lot.rotY; grp.add(m);
  };
  put(new THREE.BoxGeometry(0.95 * scale, 0.42 * scale, 0.38 * scale), 0, 0, 0.85);
  for (const [dr, dd] of [[-0.14, -0.35], [0.14, -0.35], [-0.14, 0.35], [0.14, 0.35]]) {
    put(new THREE.CylinderGeometry(0.05 * scale, 0.05 * scale, 0.72 * scale, 6), dr, dd, 0.36);
  }
  put(new THREE.CylinderGeometry(0.11 * scale, 0.14 * scale, 0.55 * scale, 7), 0, -0.45, 1.28);
  put(new THREE.SphereGeometry(0.18 * scale, 8, 6), 0, -0.58, 1.56);
  // Antlers
  put(new THREE.BoxGeometry(0.06 * scale, 0.45 * scale, 0.45 * scale), 0, -0.55, 1.88);
  if (lights && glowHex) {
    for (const [dr, dd, dh] of [[0, 0, 0.9], [0, -0.45, 1.3], [0, -0.55, 1.75], [-0.2, -0.55, 1.95], [0.2, -0.55, 1.95]]) {
      lights.pushStatic(lot.p3(r + dr * scale, d + dd * scale, h0 + dh * scale), glowHex, 1.05);
    }
  }
}

function addLitPalm(THREE, grp, lot, r, d, H, trunkLightHex, frondLightHex, lights, mats, R, goldCascade = false) {
  const segs = 5;
  const leanR = (R() - 0.5) * 0.6, leanD = (R() - 0.5) * 0.4;
  for (let i = 0; i < segs; i++) {
    const um = (i + 0.5) / segs;
    const rad = 0.26 * (1 - um * 0.45);
    const seg = new THREE.Mesh(new THREE.CylinderGeometry(rad * 0.92, rad, H / segs + 0.08, 7), mats.palmTrunk);
    const p = lot.p3(r + leanR * um, d + leanD * um, H * um);
    seg.position.set(p[0], p[1], p[2]); grp.add(seg);
  }
  if (trunkLightHex) {
    for (let h = 0.45; h < H - 0.35; h += 0.16) {
      const u = h / H, rad = 0.29 * (1 - u * 0.42), a = h * 7.2;
      const cx = r + leanR * u, cd = d + leanD * u;
      lights.pushStatic(lot.p3(cx + Math.cos(a) * rad, cd + Math.sin(a) * rad, h), trunkLightHex, 1.0);
      lights.pushStatic(lot.p3(cx - Math.cos(a) * rad, cd - Math.sin(a) * rad, h + 0.06), trunkLightHex, 0.95);
    }
  }
  const topR = r + leanR, topD = d + leanD, frondLen = Math.min(2.7, 1.45 + H * 0.22);
  for (let f = 0; f < 9; f++) {
    const ang = (f / 9) * Math.PI * 2 + R() * 0.25, ca = Math.cos(ang), sa = Math.sin(ang);
    const seg1 = frondLen * 0.48, seg2 = frondLen * 0.56;
    const placeSeg = (uStart, len, hStart, hEnd, w) => {
      const rib = new THREE.Mesh(new THREE.BoxGeometry(len, 0.06, w), mats.palmFrond);
      const p0 = lot.p3(topR + ca * uStart, topD + sa * uStart, H + hStart);
      const p1 = lot.p3(topR + ca * (uStart + len), topD + sa * (uStart + len), H + hEnd);
      rib.position.set((p0[0] + p1[0]) * 0.5, (p0[1] + p1[1]) * 0.5, (p0[2] + p1[2]) * 0.5);
      rib.lookAt(p1[0], p1[1], p1[2]); rib.rotateY(Math.PI / 2); grp.add(rib);
    };
    placeSeg(0.05, seg1, 0.05, 0.36, 0.34);
    placeSeg(0.05 + seg1 * 0.92, seg2, 0.35, -0.45, 0.24);
    for (let k = 1; k <= 7; k++) {
      const u = k / 7, dist = frondLen * u;
      const hh = H + (u < 0.48 ? 0.05 + (u / 0.48) * 0.31 : 0.36 - ((u - 0.48) / 0.52) * 0.82);
      if (frondLightHex) lights.pushStatic(lot.p3(topR + ca * dist, topD + sa * dist, hh), frondLightHex, 1.0);
      if (goldCascade && k >= 3) lights.pushStatic(lot.p3(topR + ca * dist, topD + sa * dist, hh - 0.38), 0xffcc44, 0.92);
    }
  }
}

/* ---------- Falling Snow Particle System ---------- */
function createSnowSystem(THREE, g, lot, id, r0, r1, d0, d1, hMax, count, permanent, spriteTex) {
  const pos = new Float32Array(count * 3);
  const meta = [];
  for (let i = 0; i < count; i++) {
    const r = r0 + Math.random() * (r1 - r0);
    const d = d0 + Math.random() * (d1 - d0);
    const h = Math.random() * hMax;
    const w = lot.p3(r, d, h);
    pos[i * 3] = w[0]; pos[i * 3 + 1] = w[1]; pos[i * 3 + 2] = w[2];
    meta.push({ r, d, h, vy: 0.75 + Math.random() * 0.7, drift: Math.random() * Math.PI * 2 });
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const mat = new THREE.PointsMaterial({
    map: spriteTex, color: 0xf0f8ff, size: 0.28, transparent: true, opacity: permanent ? 0.78 : 0.0,
    depthWrite: false, blending: THREE.AdditiveBlending,
  });
  const pts = new THREE.Points(geo, mat);
  pts.frustumCulled = false;
  pts.visible = permanent;
  g.add(pts);
  return { id, pts, pos, meta, lot, r0, r1, d0, d1, hMax, permanent, active: permanent, timer: 0 };
}

/* ============================================================================
   STOPS 1, 2, 3 (PACK "tour") — Spadra, Preciados, Terreno
============================================================================ */
function buildSpadra(pk, g, W3, api, lights, mats, R) {
  const { THREE } = api;
  const lot = makeLot(STOPS[0], pk, W3, api);
  const grp = new THREE.Group();
  addSolidBox(pk, lot, -11.4, 5.2, 13.8, 31.2, 7.0);
  grp.add(lotBox(THREE, lot, -15.5, 7.5, 5.2, 14.2, -1.2, 0.04, mats.lawn));
  grp.add(lotBox(THREE, lot, -11.0, -5.5, 5.2, 14.0, 0.03, 0.08, mats.concrete));
  grp.add(lotBox(THREE, lot, -3.5, 3.8, 5.2, 13.6, 0.03, 0.08, mats.pathStone));
  grp.add(lotBox(THREE, lot, -11.2, -4.4, 14.0, 29.5, -1.2, 3.3, mats.warmStucco));
  grp.add(lotBox(THREE, lot, -4.6, 5.0, 14.2, 30.5, -1.2, 3.4, mats.warmStucco));
  grp.add(lotBox(THREE, lot, -4.6, 4.9, 17.6, 29.8, 3.2, 6.6, mats.warmStucco));
  for (const [ra, rb] of [[-9.6, -6.0], [-3.4, -1.2], [1.0, 3.6]]) {
    grp.add(lotBox(THREE, lot, ra, rb, 13.9, 14.25, 0.9, 2.5, mats.warmWindow));
  }
  grp.add(lotSlopedSlab(THREE, lot, -11.4, -4.4, 13.4, 3.1, 18.2, 4.6, 0.25, mats.darkRoof));
  grp.add(lotSlopedSlab(THREE, lot, -4.8, 5.3, 13.2, 3.1, 17.8, 5.25, 0.26, mats.darkRoof));
  grp.add(lotBox(THREE, lot, -11.3, -4.4, 18.0, 29.6, 4.4, 5.1, mats.darkRoof));
  grp.add(lotBox(THREE, lot, -4.8, 5.2, 17.6, 30.0, 6.4, 6.9, mats.darkRoof));
  grp.add(lotBox(THREE, lot, -4.7, 5.1, 17.45, 17.8, 5.2, 6.6, mats.warmWallGlow));

  const warmPal = [0xfff2c6, 0xffe6a3, 0xfff8dc, 0xffd880];
  const multiPal = [0xff2e4c, 0x22ff77, 0x33aaff, 0xffcc22, 0xcc44ff];
  const rowStep = api.LOWMEM ? 0.34 : 0.24, colStep = api.LOWMEM ? 0.34 : 0.23;
  for (let u = 0; u <= 1; u += rowStep / 4.5) {
    const d = 13.3 + u * 4.35, h = 3.22 + u * 2.08;
    for (let r = -4.6; r <= 5.1; r += colStep) {
      const w = lot.p3(r + (R() - 0.5) * 0.14, d, h + 0.16);
      const col = warmPal[(R() * warmPal.length) | 0];
      if (R() < 0.25) lights.pushAnim(w, col, 'twinkle', r, h, R() * 6.28); else lights.pushStatic(w, col, 1.0);
    }
  }
  for (let u = 0; u <= 1; u += (rowStep * 1.2) / 4.5) {
    const d = 13.5 + u * 4.5, h = 3.18 + u * 1.48;
    for (let r = -11.1; r <= -4.6; r += colStep * 1.15) {
      lights.pushStatic(lot.p3(r + (R() - 0.5) * 0.14, d, h + 0.15), warmPal[(R() * warmPal.length) | 0], 0.95);
    }
  }
  for (let h = 5.35; h <= 6.65; h += 0.28) {
    for (let r = -4.5; r <= 4.9; r += 0.28) lights.pushStatic(lot.p3(r, 17.35, h), R() < 0.15 ? 0x99e0ff : 0xfff5d4, 1.0);
  }
  lights.addLine(lot, -4.7, 17.3, 6.72, 5.1, 17.3, 6.72, 0.38, i => multiPal[i % multiPal.length], 'twinkle');
  lights.addLine(lot, -11.2, 13.15, 3.08, 5.2, 13.15, 3.08, 0.35, i => (i % 3 === 0 ? 0xff4466 : i % 3 === 1 ? 0x66ccff : 0xfff2c0));

  for (const [idx, rFace] of [[0, -1.95], [1, 2.15]]) {
    const cv = document.createElement('canvas'); cv.width = 256; cv.height = 256;
    const ctx = cv.getContext('2d');
    const drawFace = (mouthOpen) => {
      ctx.clearRect(0, 0, 256, 256);
      ctx.fillStyle = 'rgba(18, 32, 42, 0.84)';
      ctx.beginPath(); ctx.moveTo(128, 22); ctx.lineTo(192, 92); ctx.lineTo(166, 92);
      ctx.lineTo(212, 152); ctx.lineTo(182, 152); ctx.lineTo(230, 212);
      ctx.lineTo(26, 212); ctx.lineTo(74, 152); ctx.lineTo(44, 152);
      ctx.lineTo(90, 92); ctx.lineTo(64, 92); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = '#33ff99'; ctx.shadowColor = '#00ff88'; ctx.shadowBlur = 14; ctx.lineWidth = 10; ctx.lineJoin = 'round'; ctx.stroke();
      ctx.shadowBlur = 0;
      for (const ex of [104, 152]) {
        ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.ellipse(ex, 118, 17, 23, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#111622'; ctx.beginPath(); ctx.arc(ex + (idx === 0 ? 3 : -3), 120, 8, 0, Math.PI * 2); ctx.fill();
      }
      ctx.strokeStyle = '#66ffcc'; ctx.lineWidth = 6; ctx.beginPath();
      if (mouthOpen > 0.45) { ctx.fillStyle = '#18242e'; ctx.ellipse(128, 174, 34, 14 + mouthOpen * 14, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); }
      else { ctx.arc(128, 162, 28, 0.2, Math.PI - 0.2); ctx.stroke(); }
    };
    drawFace(0.6);
    const tex = new THREE.CanvasTexture(api.shrinkCanvas(cv)); tex.colorSpace = THREE.SRGBColorSpace;
    addSignPlane(THREE, g, lot, rFace, 14.55, 4.72, 2.35, 2.15, tex, -0.40);
    STATE.faceCanvases.push({ cv, ctx, tex, drawFace, phase: idx * 2.1, lastBucket: -1 });
  }

  // 5 Rooftop Mega-Trees (GUESS heights +-0.8 m from spadra.jpg ratio)
  lights.addMegaTree(lot, -6.2, 18.8, 4.9, 5.6, 1.35, 0.08, 18, 22, (s, k) => (k % 5 === 0 ? 0x66ffaa : 0x00ee66), 'twinkle');
  lights.addMegaTree(lot, -4.3, 19.2, 5.1, 6.4, 1.4, 0.08, 20, 24, (s, k) => multiPal[(s + k) % multiPal.length], 'spadraMulti');
  lights.addMegaTree(lot, -1.7, 20.0, 6.7, 8.2, 1.75, 0.10, 24, 30, (s, k) => (k % 4 === 0 ? 0xfff9dd : 0xffdf88), 'twinkle');
  lights.addMegaTree(lot, 0.75, 19.6, 6.7, 7.2, 1.85, 0.10, 24, 28, (s, k) => (s % 2 === 0 ? 0xbbeeff : 0x66ccff), 'twinkle');
  addStar(THREE, grp, lot, 0.75, 19.6, 14.35, 0.72, mats.starGold);
  lights.addMegaTree(lot, 3.05, 20.2, 6.7, 8.6, 1.85, 0.10, 24, 30, (s, k) => (k % 3 === 0 ? 0xfff8d6 : 0xffd978), 'twinkle');
  for (const [rT, dT, hB, hT] of [[-6.2, 18.8, 4.9, 5.6], [-4.3, 19.2, 5.1, 6.4], [-1.7, 20.0, 6.7, 8.2], [0.75, 19.6, 6.7, 7.2], [3.05, 20.2, 6.7, 8.6]]) {
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.09, hT, 6), mats.dark);
    const p = lot.p3(rT, dT, hB + hT * 0.5); pole.position.set(p[0], p[1], p[2]); grp.add(pole);
  }

  addSnowman(THREE, grp, lot, -2.1, 18.1, 6.65, 0.72, mats);
  for (const [dr, dh, rad] of [[0, 0.65, 0.62], [0, 1.42, 0.45], [-0.68, 1.25, 0.28], [0.68, 1.25, 0.28]]) {
    const m = new THREE.Mesh(new THREE.SphereGeometry(rad, 8, 6), mats.iceBlueGlow);
    const p = lot.p3(-0.9 + dr, 18.1, 6.65 + dh); m.position.set(p[0], p[1], p[2]); grp.add(m);
  }
  for (const [rR, colM] of [[-3.3, mats.warmGoldGlow], [2.4, mats.warmGoldGlow], [3.6, mats.redGlow]]) {
    const body = new THREE.Mesh(new THREE.SphereGeometry(0.52, 10, 8), colM);
    const p = lot.p3(rR, 18.1, 7.25); body.position.set(p[0], p[1], p[2]); body.scale.set(1.0, 1.25, 0.9); grp.add(body);
    const hd = new THREE.Mesh(new THREE.SphereGeometry(0.32, 8, 6), mats.snow);
    const ph = lot.p3(rR, 18.1, 8.05); hd.position.set(ph[0], ph[1], ph[2]); grp.add(hd);
  }

  for (const tr of [{ r: -13.2, d: 10.5, hTrunk: 14.0, rCrown: 5.4 }, { r: -9.8, d: 14.2, hTrunk: 12.5, rCrown: 4.8 }, { r: -12.0, d: 17.5, hTrunk: 15.0, rCrown: 5.5 }]) {
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.48, tr.hTrunk, 8), mats.bark);
    const pt = lot.p3(tr.r, tr.d, tr.hTrunk * 0.5); trunk.position.set(pt[0], pt[1], pt[2]); grp.add(trunk);
    for (let h = 1.0; h < Math.min(11.5, tr.hTrunk - 1); h += 0.35) {
      const a = h * 4.5, rad = 0.48 - (h / tr.hTrunk) * 0.14;
      lights.pushStatic(lot.p3(tr.r + Math.cos(a) * rad, tr.d + Math.sin(a) * rad, h), 0xffe8aa);
      lights.pushStatic(lot.p3(tr.r - Math.cos(a) * rad, tr.d - Math.sin(a) * rad, h + 0.15), 0xfff5cc);
    }
    for (const [dr, dd, dh, sc] of [[0, 0, 0, 1.0], [-2.2, -1.2, -1.5, 0.78], [2.1, -0.8, -1.2, 0.82], [0.5, 1.8, -0.5, 0.75]]) {
      const fol = new THREE.Mesh(new THREE.IcosahedronGeometry(tr.rCrown * sc * 0.75, 1), mats.darkFoliage);
      const pf = lot.p3(tr.r + dr, tr.d + dd, tr.hTrunk - 1.8 + dh); fol.position.set(pf[0], pf[1], pf[2]); grp.add(fol);
    }
    for (let k = 0; k < (api.LOWMEM ? 110 : 210); k++) {
      const th = R() * Math.PI * 2, ph = (R() - 0.3) * 1.4, rad = tr.rCrown * (0.55 + R() * 0.55);
      const w = lot.p3(tr.r + Math.cos(th) * rad, tr.d - Math.abs(Math.sin(th)) * rad * 0.8, tr.hTrunk - 4.2 + Math.sin(ph) * tr.rCrown * 0.85);
      lights.pushStatic(w, R() < 0.55 ? warmPal[(R() * warmPal.length) | 0] : multiPal[(R() * multiPal.length) | 0]);
    }
  }
  addLitPalm(THREE, grp, lot, 6.4, 11.8, 6.8, 0x3377ff, 0x22ee66, lights, mats, R);

  for (let aIdx = 0; aIdx < 3; aIdx++) {
    const dArch = 7.2 + aIdx * 2.1;
    for (let k = 0; k <= 16; k++) {
      const ang = Math.PI * (k / 16);
      lights.pushAnim(lot.p3(-7.6 + Math.cos(ang) * 1.9, dArch, 0.2 + Math.sin(ang) * 2.65), multiPal[(k + aIdx) % multiPal.length], 'twinkle', k, aIdx, k * 0.4);
    }
  }
  for (const [rM, dM, hM, col] of [[-3.4, 9.0, 2.2, 0x2277ff], [-1.4, 9.6, 2.1, 0xff2e44], [1.8, 9.2, 2.4, 0xffdd55], [3.1, 8.8, 2.1, 0x22ee66], [4.6, 8.6, 2.3, 0x3388ff]]) {
    const cone = new THREE.Mesh(new THREE.ConeGeometry(0.62, hM, 8), mats.darkPine);
    const p = lot.p3(rM, dM, hM * 0.5 + 0.1); cone.position.set(p[0], p[1], p[2]); grp.add(cone);
    lights.addMegaTree(lot, rM, dM, 0.15, hM, 0.68, 0.06, 8, 10, (s, k) => (col === 0xffdd55 ? multiPal[(s + k) % multiPal.length] : col));
  }
  const workshopTex = api.canvasTex(256, 256, c => {
    c.clearRect(0, 0, 256, 256); c.fillStyle = '#9a4c6a';
    c.beginPath(); c.moveTo(26, 248); c.lineTo(26, 98); c.lineTo(128, 24); c.lineTo(230, 98); c.lineTo(230, 248); c.closePath(); c.fill();
    c.strokeStyle = '#fff4f8'; c.lineWidth = 16; c.lineJoin = 'round';
    c.beginPath(); c.moveTo(20, 102); c.lineTo(128, 22); c.lineTo(236, 102); c.stroke();
    c.fillStyle = '#ffe5ee'; c.fillRect(36, 112, 22, 132); c.fillRect(198, 112, 22, 132);
    c.fillStyle = '#fff5d6'; c.fillRect(58, 120, 140, 44);
    c.fillStyle = '#8a1632'; c.font = 'bold 20px sans-serif'; c.textAlign = 'center';
    c.fillText("SANTA'S", 128, 140); c.fillText('WORKSHOP', 128, 159);
  });
  addSignPlane(THREE, g, lot, 0.45, 9.8, 1.35, 2.1, 2.1, workshopTex);
  addSignPlane(THREE, g, lot, -2.35, 7.35, 1.15, 1.15, 0.44, api.labelTex('NORTH POLE', '#9c1628', '#fff5cc', 256, 96, 36));
  const fmTex = api.canvasTex(512, 160, c => {
    c.fillStyle = '#12182b'; c.fillRect(0, 0, 512, 160); c.strokeStyle = '#ffd666'; c.lineWidth = 8; c.strokeRect(6, 6, 500, 148);
    c.fillStyle = '#ffe484'; c.font = 'bold 34px sans-serif'; c.textAlign = 'center'; c.fillText('CHRISTMAS ON SPADRA', 256, 62);
    c.fillStyle = '#74f5b8'; c.font = 'bold 42px sans-serif'; c.fillText('TUNE TO 88.3 FM', 256, 120);
  });
  addSignPlane(THREE, g, lot, -5.2, 6.2, 0.95, 1.65, 0.52, fmTex);
  grp.add(lotBox(THREE, lot, -5.26, -5.14, 6.22, 6.32, 0, 0.72, mats.dark));
  addGiantSanta(THREE, grp, lot, 3.65, 8.2, 0.05, 0.58, mats);
  STATE.snowSystems.push(createSnowSystem(THREE, g, lot, 'spadra', -8.5, 5.5, 5.5, 14.5, 8.5, api.LOWMEM ? 130 : 240, true, mats.snowSprite));

  const ptLight = new THREE.PointLight(0xffdca0, 2.6, 30, 1.45);
  const lp = lot.p3(0, 9.5, 4.5); ptLight.position.set(lp[0], lp[1], lp[2]); g.add(ptLight);
  STATE.houseLights.push({ light: ptLight, x: lot.pt(0, 9.5)[0], y: lot.pt(0, 9.5)[1], baseIntensity: 2.6 });
  g.add(api.bakeByMat(grp));
}

function buildPreciados(pk, g, W3, api, lights, mats, R) {
  const { THREE } = api;
  const lot = makeLot(STOPS[1], pk, W3, api);
  const grp = new THREE.Group();
  const padH = 0.61; // Measured USGS LiDAR: 178.47 - 177.86 m
  addSolidBox(pk, lot, -10.8, -5.2, 15.2, 30.2, 6.2);
  addSolidBox(pk, lot, -2.2, 5.5, 13.6, 30.2, 7.6);
  addSolidBox(pk, lot, -5.4, -2.0, 15.6, 30.2, 7.2);
  for (let s = 0; s < 4; s++) {
    const dA = 6.2 + s * 0.72, dB = dA + 0.74, hStep = ((s + 1) / 4) * padH;
    addWalkDeck(pk, lot, -5.1, -2.3, dA, dB, hStep);
    grp.add(lotBox(THREE, lot, -5.1, -2.3, dA, dB, -0.4, hStep, mats.stoneStep));
  }
  addWalkDeck(pk, lot, -5.2, -2.1, 9.0, 15.6, padH);
  grp.add(lotBox(THREE, lot, -5.2, -2.1, 9.0, 15.6, -0.6, padH, mats.stoneStep));
  grp.add(lotSlopedSlab(THREE, lot, -1.9, 5.6, 5.4, 0.04, 13.8, padH, 0.18, mats.concrete));
  addWalkDeck(pk, lot, -1.9, 5.6, 9.5, 13.8, padH * 0.7);
  grp.add(lotBox(THREE, lot, -11.5, 8.5, 4.6, 6.2, -0.5, 0.05, mats.concrete));
  addSignPlane(THREE, g, lot, -1.2, 4.56, 0.08, 0.85, 0.28, api.labelTex('26892', '#d8d2c6', '#222426', 256, 96, 58));
  grp.add(lotSlopedSlab(THREE, lot, -11.2, -5.5, 6.0, 0.25, 14.5, padH + 0.55, 0.65, mats.ivyGreen));
  grp.add(lotBox(THREE, lot, -11.2, -5.5, 6.0, 14.8, -1.2, 0.35, mats.ivyGreen));
  grp.add(lotBox(THREE, lot, -5.75, -5.05, 6.2, 9.8, -0.5, padH + 0.55, mats.stoneWall));
  grp.add(lotBox(THREE, lot, -2.35, -1.65, 6.2, 7.2, -0.5, padH + 0.55, mats.stoneWall));
  grp.add(lotBox(THREE, lot, -2.2, 5.4, 13.6, 29.5, -1.0, padH + 2.75, mats.stoneWall));
  grp.add(lotBox(THREE, lot, -0.5, 4.4, 13.48, 13.65, padH, padH + 2.15, mats.whiteGarage));
  for (let k = 0; k < 4; k++) {
    const rW0 = -0.2 + k * 1.18;
    grp.add(lotBox(THREE, lot, rW0, rW0 + 0.92, 13.44, 13.50, padH + 1.66, padH + 1.98, mats.darkGlass));
  }
  grp.add(lotBox(THREE, lot, -2.2, 5.4, 13.6, 29.5, padH + 2.75, 5.86, mats.cedarSiding));
  grp.add(lotGablePrism(THREE, lot, -2.2, 5.4, 1.6, 13.6, 29.5, 5.84, 7.38, mats.cedarSiding));
  grp.add(lotBox(THREE, lot, -5.5, -2.2, 15.6, 29.5, -1.0, 5.5, mats.cedarSiding));
  grp.add(lotBox(THREE, lot, -5.48, -5.12, 13.6, 13.95, padH, 5.05, mats.whiteTrim));
  grp.add(lotBox(THREE, lot, -4.3, -2.9, 15.48, 15.66, padH, padH + 2.15, mats.warmWindow));
  grp.add(lotGableRoofSlope(THREE, lot, -5.85, 4.95, 1.6, 7.52, 12.8, 29.8, 0.24, mats.darkRoof));
  grp.add(lotGableRoofSlope(THREE, lot, 1.6, 7.52, 5.95, 5.78, 12.8, 29.8, 0.24, mats.darkRoof));
  grp.add(lotBox(THREE, lot, -1.95, -1.02, 13.52, 13.62, padH + 3.12, padH + 4.58, mats.darkGlass));
  grp.add(lotBox(THREE, lot, -0.92, 0.02, 13.52, 13.62, padH + 3.12, padH + 4.58, mats.darkGlass));
  grp.add(lotBox(THREE, lot, 0.12, 1.04, 13.52, 13.62, padH + 3.12, padH + 4.58, mats.warmWindow));
  grp.add(lotBox(THREE, lot, -2.05, 1.15, 13.25, 13.55, padH + 2.82, padH + 3.05, mats.dark));
  grp.add(lotBox(THREE, lot, -10.8, -5.4, 15.2, 28.5, -1.0, 3.4, mats.stoneWall));
  grp.add(lotSlopedSlab(THREE, lot, -11.0, -5.3, 14.8, 3.35, 20.5, 5.75, 0.25, mats.darkRoof));
  grp.add(lotBox(THREE, lot, -9.2, -6.5, 15.08, 15.25, padH + 0.6, padH + 2.15, mats.darkGlass));
  grp.add(lotBox(THREE, lot, 5.4, 8.6, 13.55, 13.75, 0, padH + 1.45, mats.whiteGarage));

  const pixCol = 0x00ff88;
  lights.addLine(lot, -5.85, 12.72, 4.92, 1.6, 12.72, 7.50, 0.24, pixCol, 'precRoof');
  lights.addLine(lot, 1.6, 12.72, 7.50, 5.95, 12.72, 5.76, 0.24, pixCol, 'precRoof');
  for (let k = 0; k < 28; k++) {
    const r = -5.6 + (k / 27) * 11.3;
    const hRoof = r <= 1.6 ? 4.92 + ((r + 5.85) / 7.45) * 2.58 : 7.50 - ((r - 1.6) / 4.35) * 1.74;
    lights.addLine(lot, r, 12.75, hRoof - 0.08, r, 12.75, hRoof - (0.28 + ((k * 37) % 5) * 0.09), 0.14, 0xd8f4ff, 'precIcicle');
  }
  lights.addLine(lot, -5.3, 13.52, padH + 0.1, -5.3, 13.52, 5.0, 0.22, pixCol, 'precTrim');
  lights.addLine(lot, -2.25, 13.52, padH + 2.7, -2.25, 13.52, 6.15, 0.22, pixCol, 'precTrim');
  lights.addLine(lot, 5.38, 13.52, padH + 2.75, 5.38, 13.52, 5.85, 0.22, pixCol, 'precTrim');
  lights.addLine(lot, -0.58, 13.42, padH + 0.05, -0.58, 13.42, padH + 2.22, 0.20, pixCol, 'precTrim');
  lights.addLine(lot, 4.48, 13.42, padH + 0.05, 4.48, 13.42, padH + 2.22, 0.20, pixCol, 'precTrim');
  lights.addLine(lot, -0.58, 13.42, padH + 2.22, 4.48, 13.42, padH + 2.22, 0.20, pixCol, 'precTrim');
  const wBot = padH + 3.08, wTop = padH + 4.64;
  lights.addLine(lot, -2.02, 13.45, wBot, 1.10, 13.45, wBot, 0.18, pixCol, 'precTrim');
  lights.addLine(lot, -2.02, 13.45, wTop, 1.10, 13.45, wTop, 0.18, pixCol, 'precTrim');
  for (const rM of [-2.02, -0.97, 0.07, 1.10]) lights.addLine(lot, rM, 13.45, wBot, rM, 13.45, wTop, 0.18, pixCol, 'precTrim');
  lights.addLine(lot, -4.35, 15.42, padH, -4.35, 15.42, padH + 2.2, 0.20, pixCol, 'precTrim');
  lights.addLine(lot, -2.85, 15.42, padH, -2.85, 15.42, padH + 2.2, 0.20, pixCol, 'precTrim');
  lights.addLine(lot, -4.35, 15.42, padH + 2.2, -2.85, 15.42, padH + 2.2, 0.20, pixCol, 'precTrim');
  lights.addLine(lot, -10.8, 14.75, 3.35, -5.5, 14.75, 3.35, 0.24, pixCol, 'precRoof');
  lights.addLine(lot, -10.5, 15.0, 3.6, -8.0, 18.2, 5.7, 0.24, pixCol, 'precRoof');

  [[1.60, 5.45], [2.42, 4.90], [3.55, 5.20], [4.55, 4.65], [1.92, 4.05], [3.20, 4.25], [2.75, 3.48], [4.45, 3.68]].forEach(([rF, hF], fIdx) => {
    lights.pushAnim(lot.p3(rF, 13.48, hF), 0xffffff, 'precFlakeCenter', fIdx, hF, fIdx * 0.9);
    for (let arm = 0; arm < 6; arm++) {
      const a = (arm / 6) * Math.PI * 2;
      for (const dist of [0.16, 0.30]) lights.pushAnim(lot.p3(rF + Math.cos(a) * dist, 13.48, hF + Math.sin(a) * dist), pixCol, 'precFlake', fIdx, hF, fIdx * 0.9 + arm * 0.2);
    }
  });
  for (let hIdx = 0; hIdx < 5; hIdx++) {
    const dH = 8.4 + hIdx * 1.35, hBase = padH + (hIdx === 0 ? -0.15 : 0.0);
    const torus = new THREE.Mesh(new THREE.TorusGeometry(1.52, 0.035, 6, 20, Math.PI), mats.whiteTube);
    const p = lot.p3(-3.7, dH, hBase + 1.42); torus.position.set(p[0], p[1], p[2]); torus.rotation.y = lot.rotY - Math.PI / 2; grp.add(torus);
    for (const rLeg of [-5.22, -2.18]) grp.add(lotBox(THREE, lot, rLeg - 0.03, rLeg + 0.03, dH - 0.03, dH + 0.03, hBase, hBase + 1.45, mats.whiteTube));
  }
  for (const [rM, dM, hM] of [[-5.4, 6.75, padH + 0.55], [-5.4, 8.20, padH + 0.72], [-5.4, 9.65, padH + 0.90], [-2.0, 6.75, padH + 0.55]]) {
    lights.addMegaTree(lot, rM, dM, hM, 1.25, 0.36, 0.05, 10, 8, pixCol, 'precMini');
    addStar(THREE, grp, lot, rM, dM, hM + 1.38, 0.24, mats.starWarm);
  }
  const megaPole = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.1, 5.6, 6), mats.dark);
  const pM = lot.p3(-8.4, 11.8, padH + 2.8); megaPole.position.set(pM[0], pM[1], pM[2]); grp.add(megaPole);
  lights.addMegaTree(lot, -8.4, 11.8, padH + 0.15, 5.45, 1.55, 0.26, 22, 24, pixCol, 'precMega');
  for (const [rC, dir] of [[-9.9, -1], [-8.9, 1], [-7.7, -1], [-6.7, 1]]) {
    for (let k = 0; k <= 10; k++) lights.pushAnim(lot.p3(rC + dir * (k / 10) * 0.24, 7.1, 0.45 + (k / 10) * 1.05), pixCol, 'precCane', k, 1, k * 0.35);
    for (let k = 1; k <= 6; k++) { const a = (k / 6) * Math.PI; lights.pushAnim(lot.p3(rC + dir * (0.24 + (1 - Math.cos(a)) * 0.18), 7.1, 1.50 + Math.sin(a) * 0.20), pixCol, 'precCane', k + 10, 1.5, k * 0.35); }
  }
  for (const rArc of [-9.4, -7.2]) {
    const aMesh = new THREE.Mesh(new THREE.TorusGeometry(0.75, 0.08, 6, 16, Math.PI), mats.whiteTube);
    const p = lot.p3(rArc, 6.25, 0.15); aMesh.position.set(p[0], p[1], p[2]); aMesh.rotation.y = lot.rotY - Math.PI / 2; grp.add(aMesh);
  }
  const gbTex = api.canvasTex(256, 256, c => {
    c.clearRect(0, 0, 256, 256);
    const drawGB = (cx, hasHat) => {
      c.fillStyle = '#9c5633'; c.beginPath(); c.arc(cx, 78, 34, 0, Math.PI * 2); c.fill();
      c.beginPath(); c.roundRect(cx - 28, 110, 56, 74, 18); c.fill();
      c.beginPath(); c.roundRect(cx - 52, 116, 104, 24, 12); c.fill();
      c.beginPath(); c.roundRect(cx - 26, 176, 20, 60, 10); c.fill();
      c.beginPath(); c.roundRect(cx + 6, 176, 20, 60, 10); c.fill();
      c.fillStyle = '#fff4e6'; c.beginPath(); c.arc(cx - 11, 72, 4, 0, Math.PI * 2); c.arc(cx + 11, 72, 4, 0, Math.PI * 2); c.fill();
      c.strokeStyle = '#fff4e6'; c.lineWidth = 4; c.beginPath(); c.arc(cx, 80, 14, 0.2, Math.PI - 0.2); c.stroke();
      c.fillStyle = '#e53935'; c.beginPath(); c.arc(cx, 134, 6, 0, Math.PI * 2); c.arc(cx, 156, 6, 0, Math.PI * 2); c.fill();
      if (hasHat) { c.fillStyle = '#d32f2f'; c.beginPath(); c.moveTo(cx - 30, 54); c.lineTo(cx + 6, 16); c.lineTo(cx + 32, 54); c.closePath(); c.fill(); c.fillStyle = '#ffffff'; c.fillRect(cx - 32, 48, 64, 10); }
      else { c.fillStyle = '#e53935'; c.beginPath(); c.arc(cx - 10, 44, 11, 0, Math.PI * 2); c.arc(cx + 10, 44, 11, 0, Math.PI * 2); c.fill(); }
    };
    drawGB(68, false); drawGB(188, true);
  });
  addSignPlane(THREE, g, lot, -0.65, 7.6, padH + 0.72, 1.85, 1.75, gbTex);
  addSnowman(THREE, grp, lot, 6.25, 13.1, padH, 0.88, mats);
  {
    const cv = document.createElement('canvas'); cv.width = 256; cv.height = 96; const ctx = cv.getContext('2d');
    const drawMatrix = (scrollT) => {
      ctx.fillStyle = '#06100a'; ctx.fillRect(0, 0, 256, 96); ctx.strokeStyle = '#22ff88'; ctx.lineWidth = 5; ctx.strokeRect(4, 4, 248, 88);
      const msgs = ['TUNE TO 88.3 FM', 'PIXEL SHOW 5:30-10', 'PRESS FOR SNOW!'];
      ctx.fillStyle = '#44ffaa'; ctx.font = 'bold 20px monospace'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(msgs[Math.floor(scrollT / 3.2) % msgs.length], 128, 48);
    };
    drawMatrix(0);
    const tex = new THREE.CanvasTexture(api.shrinkCanvas(cv)); tex.colorSpace = THREE.SRGBColorSpace;
    addSignPlane(THREE, g, lot, 7.55, 13.42, padH + 1.88, 1.95, 0.72, tex);
    STATE.matrixSign = { cv, ctx, tex, drawMatrix, lastStep: -1 };
  }
  grp.add(lotBox(THREE, lot, -2.55, -2.25, 5.75, 6.05, 0, 1.02, mats.dark));
  const snowBtnCap = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.08, 12), mats.iceBlueGlow);
  const pBtn = lot.p3(-2.4, 5.9, 1.06); snowBtnCap.position.set(pBtn[0], pBtn[1], pBtn[2]); grp.add(snowBtnCap);
  addSignPlane(THREE, g, lot, -2.4, 5.72, 1.38, 1.05, 0.34, api.labelTex('❄ PRESS FOR SNOW!', '#0e3054', '#a8f0ff', 256, 80, 24));
  const ring = new THREE.Mesh(new THREE.RingGeometry(0.55, 0.72, 24), new THREE.MeshBasicMaterial({ color: 0x66ddff, side: THREE.DoubleSide, transparent: true, opacity: 0.75 }));
  const pRing = lot.p3(-2.4, 5.9, 0.09); ring.position.set(pRing[0], pRing[1], pRing[2]); ring.rotation.x = -Math.PI / 2; g.add(ring);
  STATE.preciadosSnowBtn = lot.pt(-2.4, 5.9); STATE.preciadosSnowRing = ring;
  STATE.snowSystems.push(createSnowSystem(THREE, g, lot, 'preciados', -7.0, 5.5, 5.0, 14.5, 7.5, api.LOWMEM ? 150 : 300, false, mats.snowSprite));

  const ptLight = new THREE.PointLight(0x99ffd6, 2.1, 28, 1.5);
  const lp = lot.p3(0.5, 9.5, 4.2); ptLight.position.set(lp[0], lp[1], lp[2]); g.add(ptLight);
  STATE.houseLights.push({ light: ptLight, x: lot.pt(0.5, 9.5)[0], y: lot.pt(0.5, 9.5)[1], baseIntensity: 2.1 });
  g.add(api.bakeByMat(grp));
}

function buildTerreno(pk, g, W3, api, lights, mats, R) {
  const { THREE } = api;
  const lot = makeLot(STOPS[2], pk, W3, api);
  const grp = new THREE.Group();
  addSolidBox(pk, lot, -8.0, 8.8, 11.4, 24.4, 7.0);
  grp.add(lotBox(THREE, lot, -11.5, 11.5, 4.4, 6.2, -0.8, 0.04, mats.concrete));
  grp.add(lotBox(THREE, lot, -11.0, 10.5, 5.6, 12.2, -1.2, 0.08, mats.darkMulch));
  grp.add(lotBox(THREE, lot, -10.4, 9.6, 6.9, 7.45, -0.5, 0.68, mats.creamStone));
  grp.add(lotBox(THREE, lot, -10.4, 9.6, 7.4, 11.8, -0.8, 0.62, mats.lawn));
  grp.add(lotBox(THREE, lot, -7.8, 0.6, 11.6, 23.5, -1.0, 4.25, mats.paleSiding));
  grp.add(lotBox(THREE, lot, -8.0, 0.8, 11.2, 23.8, 4.15, 4.42, mats.whiteTrim));
  grp.add(lotBox(THREE, lot, 0.4, 8.6, 12.6, 24.2, -1.0, 6.6, mats.warmStucco));
  grp.add(lotSlopedSlab(THREE, lot, 0.2, 8.8, 12.2, 6.5, 18.2, 7.6, 0.26, mats.darkRoof));
  for (const [ra, rb, h0, h1] of [[-5.8, -3.4, 1.4, 2.9], [2.2, 4.6, 4.1, 5.5], [5.8, 7.6, 4.1, 5.5]]) {
    grp.add(lotBox(THREE, lot, ra, rb, 11.5, 12.7, h0, h1, mats.warmWindow));
  }
  for (const rPost of [-4.3, -2.1, 0.2]) {
    grp.add(lotBox(THREE, lot, rPost - 0.12, rPost + 0.12, 11.9, 12.15, 4.3, 5.45, mats.whiteTube));
    grp.add(lotBox(THREE, lot, rPost - 0.12, rPost + 0.12, 15.2, 15.45, 4.3, 5.45, mats.whiteTube));
  }
  for (const dB of [12.0, 13.7, 15.3]) {
    grp.add(lotGableRoofSlope(THREE, lot, -4.75, 5.35, -2.05, 7.15, dB - 0.1, dB + 0.1, 0.20, mats.whiteTube));
    grp.add(lotGableRoofSlope(THREE, lot, -2.05, 7.15, 0.65, 5.35, dB - 0.1, dB + 0.1, 0.20, mats.whiteTube));
  }
  grp.add(lotBox(THREE, lot, -4.65, 0.55, 11.9, 12.15, 5.32, 5.52, mats.whiteTube));
  const multiPal = [0xff2b44, 0xffd022, 0x22ee66, 0x2299ff, 0xff7722];
  lights.addLine(lot, -4.75, 11.82, 5.35, -2.05, 11.82, 7.18, 0.24, i => multiPal[i % multiPal.length], 'twinkle');
  lights.addLine(lot, -2.05, 11.82, 7.18, 0.65, 11.82, 5.35, 0.24, i => multiPal[(i + 2) % multiPal.length], 'twinkle');
  lights.addLine(lot, -4.75, 11.82, 5.38, 0.65, 11.82, 5.38, 0.30, i => multiPal[(i + 1) % multiPal.length]);
  lights.addMegaTree(lot, -2.05, 12.8, 4.55, 2.55, 0.78, 0.06, 12, 12, (s, k) => multiPal[(s + k) % multiPal.length], 'twinkle');
  lights.addLine(lot, -8.2, 11.15, 4.22, 0.8, 11.15, 4.22, 0.26, 0xffd455);
  for (let r = -8.0; r <= 0.6; r += 0.38) {
    lights.addLine(lot, r, 11.12, 4.18, r, 11.12, 4.18 - (0.45 + ((Math.abs(Math.round(r * 13)) % 4) * 0.18)), 0.16, 0xffdc70);
  }
  lights.addLine(lot, 0.4, 12.15, 6.52, 8.7, 12.15, 6.52, 0.38, i => multiPal[i % multiPal.length]);
  for (const [rP, dP, hP, gold] of [[-6.6, 8.2, 3.6, false], [-4.6, 8.6, 3.8, false], [-1.6, 9.0, 4.6, true], [1.8, 9.8, 8.8, false], [4.4, 8.8, 4.8, true], [5.8, 9.5, 9.2, false], [7.8, 8.0, 4.1, false]]) {
    addLitPalm(THREE, grp, lot, rP, dP, hP, 0x2266ff, 0x11ee55, lights, mats, R, gold);
  }
  for (let k = 0; k < (api.LOWMEM ? 45 : 90); k++) lights.pushStatic(lot.p3(-2.1 + (R() - 0.5) * 2.4, 8.2 + (R() - 0.5) * 1.4, 0.7 + R() * 2.4), 0x2255ff, 1.0);
  const bulbMats = [mats.c9Red, mats.c9Yellow, mats.c9Green, mats.c9Blue, mats.c9Orange];
  for (let i = 0; i < 26; i++) {
    const rB = -9.6 + i * 0.78, bMat = bulbMats[i % bulbMats.length];
    const sock = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.10, 0.14, 7), mats.darkPine);
    const ps = lot.p3(rB, 5.45, 0.08); sock.position.set(ps[0], ps[1], ps[2]); grp.add(sock);
    const bulb = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.34, 8), bMat);
    const pb = lot.p3(rB, 5.45, 0.30); bulb.position.set(pb[0], pb[1], pb[2]); grp.add(bulb);
    const bs = new THREE.Mesh(new THREE.SphereGeometry(0.14, 8, 6), bMat);
    const pbs = lot.p3(rB, 5.45, 0.19); bs.position.set(pbs[0], pbs[1], pbs[2]); grp.add(bs);
    lights.pushStatic(lot.p3(rB, 5.45, 0.28), [0xff3344, 0xffdd33, 0x22ff66, 0x3399ff, 0xff8822][i % 5], 1.15);
  }
  for (let r = -9.5; r <= 9.5; r += 0.32) lights.pushStatic(lot.p3(r, 5.8 + R() * 0.85, 0.18 + R() * 0.18), 0x1a55ff, 0.95);
  addGiantSanta(THREE, grp, lot, -8.8, 8.1, 0.65, 1.05, mats);
  addSnowman(THREE, grp, lot, -3.5, 8.2, 0.65, 0.78, mats);
  lights.pushStatic(lot.p3(-4.2, 7.9, 1.75), 0x88ccff, 1.2);
  lights.pushStatic(lot.p3(-2.8, 7.9, 1.85), 0x88ccff, 1.2);
  grp.add(lotBox(THREE, lot, -1.25, 0.15, 6.2, 7.35, 0.08, 1.38, mats.redGlow));
  grp.add(lotSlopedSlab(THREE, lot, -1.4, 0.3, 6.05, 1.35, 6.8, 1.88, 0.18, mats.snow));
  grp.add(lotSlopedSlab(THREE, lot, -1.4, 0.3, 7.5, 1.35, 6.8, 1.88, 0.18, mats.snow));
  grp.add(lotBox(THREE, lot, -0.85, -0.25, 6.16, 6.28, 0.08, 0.78, mats.dark));
  lights.addLine(lot, -1.3, 6.12, 1.15, 0.2, 6.12, 1.15, 0.28, i => multiPal[i % multiPal.length]);
  const sbSignTex = api.canvasTex(512, 320, c => {
    c.fillStyle = '#f8f8f4'; c.fillRect(0, 0, 512, 320); c.strokeStyle = '#2d6a3e'; c.lineWidth = 10; c.strokeRect(10, 10, 492, 300);
    for (let i = 0; i < 16; i++) { const x = 32 + i * 30; c.fillStyle = i % 2 === 0 ? '#2e7d32' : '#c62828'; c.beginPath(); c.arc(x, 22, 6, 0, Math.PI * 2); c.arc(x, 298, 6, 0, Math.PI * 2); c.fill(); }
    c.fillStyle = '#1b365d'; c.font = 'italic bold 54px Georgia, serif'; c.textAlign = 'center';
    c.fillText("Children's", 256, 105); c.fillText('Storybook', 256, 178);
    c.fillStyle = '#b71c1c'; c.font = 'italic bold 56px Georgia, serif'; c.fillText('Christmas', 256, 252);
  });
  addSignPlane(THREE, g, lot, 2.25, 6.65, 1.48, 2.15, 1.35, sbSignTex);
  grp.add(lotBox(THREE, lot, 1.5, 1.6, 6.68, 6.76, 0, 1.0, mats.whiteGarage));
  grp.add(lotBox(THREE, lot, 2.9, 3.0, 6.68, 6.76, 0, 1.0, mats.whiteGarage));
  const bookTex = api.canvasTex(256, 160, c => {
    c.fillStyle = '#fff9e6'; c.fillRect(0, 0, 256, 160); c.strokeStyle = '#8d5524'; c.lineWidth = 10; c.strokeRect(4, 4, 248, 152);
    c.strokeStyle = '#b08968'; c.lineWidth = 4; c.beginPath(); c.moveTo(128, 10); c.lineTo(128, 150); c.stroke();
    c.fillStyle = '#5c2b29'; c.font = 'italic bold 22px Georgia, serif'; c.textAlign = 'center';
    c.fillText('Once Upon', 66, 64); c.fillText('a Holiday', 66, 98); c.fillStyle = '#1b5e20'; c.fillText('Merry', 190, 68); c.fillText('Christmas!', 190, 102);
  });
  addSignPlane(THREE, g, lot, -5.8, 6.55, 0.92, 1.35, 0.85, bookTex, -0.35);
  addSnowman(THREE, grp, lot, 4.9, 6.35, 0.08, 0.85, mats);
  for (const [geo, dh, mat] of [[new THREE.CylinderGeometry(0.24, 0.36, 0.72, 8), 0.42, mats.redGlow], [new THREE.SphereGeometry(0.24, 8, 6), 0.96, mats.peach], [new THREE.SphereGeometry(0.22, 8, 6), 1.15, mats.gold]]) {
    const m = new THREE.Mesh(geo, mat); const p = lot.p3(6.35, 6.25, 0.08 + dh); m.position.set(p[0], p[1], p[2]); grp.add(m);
  }
  // Vintage blue pickup truck (GUESS driveway position r=+9.3, d=11.2)
  const rT = 9.3, dT = 11.2;
  grp.add(lotBox(THREE, lot, rT - 0.95, rT + 0.95, dT - 2.2, dT + 2.2, 0.32, 1.08, mats.vintageBlue));
  grp.add(lotBox(THREE, lot, rT - 0.88, rT + 0.88, dT - 0.4, dT + 0.9, 1.05, 1.78, mats.vintageBlue));
  grp.add(lotBox(THREE, lot, rT - 0.80, rT + 0.80, dT - 0.45, dT - 0.35, 1.15, 1.65, mats.darkGlass));
  for (const [wr, wd] of [[-0.95, -1.4], [0.95, -1.4], [-0.95, 1.35], [0.95, 1.35]]) {
    const wh = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.22, 10), mats.dark);
    const pw = lot.p3(rT + wr, dT + wd, 0.34); wh.position.set(pw[0], pw[1], pw[2]);
    wh.rotation.order = 'YXZ'; wh.rotation.y = lot.rotY; wh.rotation.x = Math.PI / 2; grp.add(wh);
  }
  lights.addMegaTree(lot, rT, dT + 1.5, 1.08, 1.25, 0.48, 0.05, 8, 7, 0xffdd55);

  const ptLight = new THREE.PointLight(0xffe0a8, 2.2, 28, 1.5);
  const lp = lot.p3(0.5, 7.5, 3.8); ptLight.position.set(lp[0], lp[1], lp[2]); g.add(ptLight);
  STATE.houseLights.push({ light: ptLight, x: lot.pt(0.5, 7.5)[0], y: lot.pt(0.5, 7.5)[1], baseIntensity: 2.2 });
  g.add(api.bakeByMat(grp));
}

/* ============================================================================
   STOP 4 — 4 AMATO (PACK "amato") — Whole Lit Street + Overhead Wreaths!
   Measured from OSM addr:housenumber=4 + USGS 3DEP LiDAR (roof_p98 = 8.23 m,
   z_yard_rel = -0.02 m, left tree 15.8 m) + amato.jpg:
   - Warm tan 2-story home w/ center front gable, arched window & brown shutters
   - Left 1-story tile-roof garage wing + right covered porch w/ candy-cane columns
   - Glowing green roof accent, multicolor C9 gable trim, cascading white icicles
   - Overhead light strands stretching RIGHT ACROSS AMATO STREET with hanging glowing wreaths!
   - Yard packed shoulder-to-shoulder behind 3 evergreen garland arches: glowing red "J"/JOY,
     emerald mini tree, gingerbread boy & girl, Santa, tall top-hat snowman, penguins,
     far-right icy-blue snowman, and hand-painted yellow "TUNE TO 102.9" curb sign!
============================================================================ */
function buildAmato(pk, g, W3, api, lights, mats, R) {
  const { THREE } = api;
  const lot = makeLot(STOPS[3], pk, W3, api, 5.5);
  const grp = new THREE.Group();
  const multiPal = [0xff2e44, 0x22ee66, 0xffd233, 0x3399ff];

  addSolidBox(pk, lot, -8.5, 8.7, 13.0, 31.8, 8.2);
  grp.add(lotBox(THREE, lot, -15.0, 12.0, 4.8, 13.5, -1.2, 0.05, mats.lawn));
  grp.add(lotBox(THREE, lot, -9.5, -3.5, 4.6, 13.4, 0.03, 0.08, mats.concrete)); // left driveway
  grp.add(lotBox(THREE, lot, -14.0, 12.0, 4.0, 5.2, -0.5, 0.06, mats.concrete));  // sidewalk

  // Main 2-story house (amato.jpg): left garage wing, tall center gable, right covered porch
  grp.add(lotBox(THREE, lot, -8.5, -3.6, 13.4, 30.5, -1.0, 3.25, mats.warmStucco)); // left garage
  grp.add(lotSlopedSlab(THREE, lot, -8.7, -3.4, 12.8, 3.1, 16.5, 4.45, 0.24, mats.terracotta));
  // Dark holiday mural garage door
  grp.add(lotBox(THREE, lot, -8.0, -4.1, 13.28, 13.45, 0.08, 2.35, mats.redDark));
  // Center 2-story tower + gable (r = -3.8..+2.8, eave 5.65, peak 8.15 per LiDAR 8.23 m)
  grp.add(lotBox(THREE, lot, -3.8, 2.8, 13.8, 30.8, -1.0, 5.65, mats.warmStucco));
  grp.add(lotGablePrism(THREE, lot, -3.8, 2.8, -0.5, 13.8, 30.8, 5.62, 8.15, mats.warmStucco));
  grp.add(lotGableRoofSlope(THREE, lot, -4.2, 5.50, -0.5, 8.25, 13.0, 31.0, 0.25, mats.greenRoofGlow));
  grp.add(lotGableRoofSlope(THREE, lot, -0.5, 8.25, 3.3, 5.50, 13.0, 31.0, 0.25, mats.greenRoofGlow));
  // Tall arched white window w/ dark brown shutters on center gable (exact match to amato.jpg!)
  grp.add(lotBox(THREE, lot, -1.25, 0.25, 13.68, 13.84, 4.35, 6.25, mats.whiteTrim));
  grp.add(lotBox(THREE, lot, -1.12, 0.12, 13.64, 13.72, 4.48, 6.12, mats.darkGlass));
  grp.add(lotBox(THREE, lot, -1.85, -1.28, 13.66, 13.82, 4.35, 6.05, mats.bark)); // left shutter
  grp.add(lotBox(THREE, lot, 0.28, 0.85, 13.66, 13.82, 4.35, 6.05, mats.bark));   // right shutter
  // Left recessed upper dormer window
  grp.add(lotBox(THREE, lot, -6.2, -3.8, 15.6, 28.0, 3.2, 5.3, mats.warmStucco));
  grp.add(lotBox(THREE, lot, -5.5, -4.4, 15.48, 15.65, 3.85, 4.85, mats.whiteTrim));
  // Right covered front porch (r = +2.8..+7.6) w/ hipped tile roof & 2 red-white candy-cane columns!
  grp.add(lotBox(THREE, lot, 2.8, 7.6, 15.2, 30.5, -1.0, 3.4, mats.warmStucco));
  grp.add(lotBox(THREE, lot, 3.6, 6.8, 15.08, 15.25, 1.0, 2.6, mats.darkGlass));
  grp.add(lotSlopedSlab(THREE, lot, 2.5, 7.9, 12.6, 3.45, 16.5, 5.45, 0.24, mats.greenRoofGlow));
  for (const rCol of [3.05, 7.35]) {
    for (let k = 0; k < 10; k++) {
      grp.add(lotBox(THREE, lot, rCol - 0.14, rCol + 0.14, 12.85, 13.13, k * 0.34, (k + 1) * 0.34, k % 2 === 0 ? mats.redGlow : mats.whiteTrim));
    }
  }

  // Vivid multicolor C9 roofline outline + dripping warm-white wall icicle curtains (amato.jpg!)
  lights.addLine(lot, -4.2, 12.92, 5.52, -0.5, 12.92, 8.28, 0.26, i => multiPal[i % multiPal.length], 'twinkle');
  lights.addLine(lot, -0.5, 12.92, 8.28, 3.3, 12.92, 5.52, 0.26, i => multiPal[i % multiPal.length], 'twinkle');
  lights.addLine(lot, 2.5, 12.55, 5.45, 7.9, 12.55, 5.45, 0.28, i => multiPal[i % multiPal.length], 'twinkle');
  lights.addLine(lot, -6.5, 15.45, 5.32, -3.8, 15.45, 5.32, 0.28, i => multiPal[i % multiPal.length]);
  // Dense warm-white dripping icicles across garage eave & porch
  for (let r = -8.4; r <= 7.6; r += 0.36) {
    const hEave = r < 2.6 ? 3.12 : 3.42;
    const drop = 0.55 + ((Math.abs(Math.round(r * 17)) % 4) * 0.18);
    lights.addLine(lot, r, 12.65, hEave, r, 12.65, hEave - drop, 0.18, 0xfff0c8);
  }
  // Glowing green roof sheen lights across the tiled roof (matching Plantrip: "Its roof glows green")
  for (let r = -3.8; r <= 7.4; r += 0.65) {
    lights.pushStatic(lot.p3(r, 14.5, r < 2.8 ? 6.2 : 4.2), 0x22ee66, 0.85);
  }

  // ICONIC OVERHEAD LIGHT STRANDS STRETCHING RIGHT ACROSS AMATO STREET + HANGING WREATHS!
  // Main hero icicle strand soaring right off 4 Amato's gable peak across the road (amato.jpg top-left!)
  lights.addCatenary(lot, -0.5, 12.9, 8.30, -10.0, -7.5, 8.40, 0.9, 0.35, 0xfff0be, 'twinkle');
  for (let u = 0.12; u <= 0.88; u += 0.08) {
    const rr = -0.5 + (-9.5) * u, dd = 12.9 + (-20.4) * u, hh = 8.30 + 0.1 * u - 0.9 * 4 * u * (1 - u);
    lights.addLine(lot, rr, dd, hh, rr, dd, hh - 0.75, 0.22, 0xfff3cc);
  }
  // 8 more festive overhead street-crossing light spans with glowing hanging wreaths along Amato street!
  for (const rSpan of [-36, -24, -12, 0, 12, 24, 36, 48]) {
    lights.addCatenary(lot, rSpan, 13.0, 7.6, rSpan - 1.5, -10.5, 7.6, 1.15, 0.55, (i) => (i % 2 === 0 ? 0xffe8a6 : 0xfffaeb));
    // Glowing evergreen wreath hanging dead-center over the street facing viewers!
    const wPos = lot.p3(rSpan - 0.75, 1.25, 6.25);
    const wr = new THREE.Mesh(new THREE.TorusGeometry(0.68, 0.16, 7, 16), mats.darkPine);
    wr.position.set(wPos[0], wPos[1], wPos[2]); wr.rotation.y = lot.rotY - Math.PI / 2; grp.add(wr);
    const bow = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.34, 0.44), mats.redGlow);
    bow.position.set(wPos[0], wPos[1] - 0.65, wPos[2]); bow.rotation.y = lot.rotY - Math.PI / 2; grp.add(bow);
    for (let k = 0; k < 12; k++) {
      const a = (k / 12) * Math.PI * 2;
      lights.pushStatic(lot.p3(rSpan - 0.75 + Math.cos(a) * 0.68, 1.15, 6.25 + Math.sin(a) * 0.68), k % 2 === 0 ? 0xffe484 : 0xff3344, 1.15);
    }
  }
  // Brilliant icy-blue/white light-draped fence wall on the far left neighbor (exact match to amato.jpg far-left!)
  grp.add(lotBox(THREE, lot, -15.0, -9.2, 11.2, 11.6, 0, 2.3, mats.whiteTrim));
  for (let r = -14.8; r <= -9.4; r += 0.35) {
    for (let h = 0.3; h <= 2.2; h += 0.35) lights.pushStatic(lot.p3(r, 11.1, h), (R() < 0.45 ? 0x99ddff : 0xeef8ff), 0.95);
  }

  // PACKED FRONT YARD DISPLAY BEHIND 3 EVERGREEN GARLAND ARCHES (amato.jpg foreground!)
  for (const rArch of [-3.4, -0.4, 3.6]) {
    const ar = new THREE.Mesh(new THREE.TorusGeometry(1.45, 0.12, 6, 18, Math.PI), mats.palmFrond);
    const pa = lot.p3(rArch, 5.7, 0.08); ar.position.set(pa[0], pa[1], pa[2]); ar.rotation.y = lot.rotY - Math.PI / 2; grp.add(ar);
    for (let k = 0; k <= 18; k++) {
      const a = (k / 18) * Math.PI;
      lights.pushStatic(lot.p3(rArch + Math.cos(a) * 1.45, 5.54, 0.1 + Math.sin(a) * 1.45), k % 3 === 0 ? 0xffdd77 : k % 3 === 1 ? 0xff3344 : 0x33ff77, 1.15);
    }
  }
  // Glowing red "J" / JOY tower + bright emerald cone tree on left-center
  addSignPlane(THREE, g, lot, -3.5, 9.2, 2.45, 0.9, 1.1, api.labelTex('J', 'rgba(0,0,0,0)', '#ff2e44', 128, 128, 96));
  lights.addMegaTree(lot, -2.5, 8.6, 0.1, 2.4, 0.65, 0.06, 10, 12, 0x11ff66, 'twinkle');
  // Center golden glowing gingerbread couple framed right inside the middle garland arch!
  const gbPairTex = api.canvasTex(256, 192, c => {
    c.clearRect(0, 0, 256, 192);
    for (const [cx, dress] of [[72, false], [184, true]]) {
      c.fillStyle = '#f2b84b'; c.beginPath(); c.arc(cx, 54, 28, 0, Math.PI * 2); c.fill();
      if (dress) { c.beginPath(); c.moveTo(cx - 24, 82); c.lineTo(cx + 24, 82); c.lineTo(cx + 42, 165); c.lineTo(cx - 42, 165); c.closePath(); c.fill(); }
      else { c.beginPath(); c.roundRect(cx - 24, 82, 48, 64, 14); c.fill(); c.fillRect(cx - 22, 140, 18, 42); c.fillRect(cx + 4, 140, 18, 42); }
      c.fillStyle = '#222'; c.beginPath(); c.arc(cx - 9, 48, 4, 0, Math.PI * 2); c.arc(cx + 9, 48, 4, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#fff5cc'; c.beginPath(); c.arc(cx, 105, 5, 0, Math.PI * 2); c.arc(cx, 125, 5, 0, Math.PI * 2); c.fill();
    }
  });
  addSignPlane(THREE, g, lot, -0.35, 6.6, 0.85, 1.9, 1.45, gbPairTex);
  // Glowing penguins in front right arch, Santa, reindeer, tall white top-hat snowman, stacked yellow-green trees, far-right icy-blue snowman!
  addGiantSanta(THREE, grp, lot, -0.4, 9.6, 0.05, 0.62, mats);
  addReindeer(THREE, grp, lot, 0.9, 9.2, 0.05, 0.85, mats.warmGoldGlow, lights, 0xffdf88);
  addSnowman(THREE, grp, lot, 2.3, 10.6, 0.05, 1.15, mats);
  lights.addMegaTree(lot, 3.6, 9.5, 0.1, 2.5, 0.62, 0.06, 10, 10, 0xbbff33);
  addGiantSanta(THREE, grp, lot, 4.9, 8.2, 0.05, 0.58, mats);
  addSnowman(THREE, grp, lot, 6.2, 9.8, 0.05, 1.38, mats, mats.iceBlueGlow);
  // Penguins under right garland arch
  for (const [rp, sc] of [[3.0, 0.55], [4.1, 0.72]]) {
    const m = new THREE.Mesh(new THREE.SphereGeometry(0.36 * sc, 8, 6), mats.snow);
    const p = lot.p3(rp, 6.4, 0.45 * sc); m.position.set(p[0], p[1], p[2]); m.scale.set(0.9, 1.35, 0.9); grp.add(m);
    lights.pushStatic(lot.p3(rp, 6.1, 0.55 * sc), 0xfff2cc, 1.0);
  }
  // Iconic hand-painted yellow wooden sign "TUNE TO 102.9" on far right curb (amato.jpg bottom-right!)
  const radioTex = api.canvasTex(256, 192, c => {
    c.fillStyle = '#e8d48c'; c.fillRect(0, 0, 256, 192);
    c.strokeStyle = '#7a4b12'; c.lineWidth = 8; c.strokeRect(4, 4, 248, 184);
    c.fillStyle = '#8b1e1e'; c.font = 'bold 40px sans-serif'; c.textAlign = 'center';
    c.fillText('TUNE TO', 128, 66);
    c.fillStyle = '#2d4a1e'; c.font = 'bold 74px sans-serif';
    c.fillText('102.9', 128, 152);
  });
  addSignPlane(THREE, g, lot, 7.6, 5.8, 0.65, 1.15, 0.88, radioTex);

  const ptLight = new THREE.PointLight(0xffdda0, 2.5, 32, 1.45);
  const lp = lot.p3(0.5, 9.0, 4.5); ptLight.position.set(lp[0], lp[1], lp[2]); g.add(ptLight);
  STATE.houseLights.push({ light: ptLight, x: lot.pt(0.5, 9.0)[0], y: lot.pt(0.5, 9.0)[1], baseIntensity: 2.5 });
  g.add(api.bakeByMat(grp));
}

/* ============================================================================
   STOP 5 — 26166 BUSCADOR (PACK "buscador") — Hall of Fame Ceiling of Stars!
   Measured from OSM addr:housenumber=26166 (r in [-13.4, 9.0], d in [11.8, 25.3],
   h = 7.31 m) + USGS LiDAR (flat lot) + buscador.jpg:
   - 6 golden-multicolor light strands fanning high from the 2-story gable peak across the yard/street
   - Left giant tree (warm-gold crown + electric-blue trunk/shrubs) & right giant tree (warm-gold crown + red trunk)
   - High 2-story gable w/ white icicle curtains, 2 RGB-outlined windows, glowing neon red/green Santa-cycle & blue snowflakes
   - Lower tiled roof w/ glowing "NOEL" (right), "BELIEVE" (left), snowflakes & red bows, "MERRY CHRISTMAS" garage door
   - Ornate white-and-gold left walkway arch guarded by tall Nutcracker soldiers + rooftop sleigh
   - Snowy white yard blanket packed w/ presents, snowman, sparkling silver tree, 2 icy-blue Victorian lampposts & "26166" curb
============================================================================ */
function buildBuscador(pk, g, W3, api, lights, mats, R) {
  const { THREE } = api;
  const lot = makeLot(STOPS[4], pk, W3, api, 5.5);
  const grp = new THREE.Group();
  const multiPal = [0xff2e44, 0x22ee66, 0xffd233, 0x3399ff, 0xff77ee];

  addSolidBox(pk, lot, -11.5, 8.2, 11.8, 25.3, 7.6);
  grp.add(lotBox(THREE, lot, -13.5, 11.5, 4.4, 5.6, -0.5, 0.05, mats.concrete)); // sidewalk
  addSignPlane(THREE, g, lot, -4.5, 4.38, 0.07, 0.85, 0.26, api.labelTex('26166', '#d8d2c6', '#222426', 256, 96, 58));
  // Snowy white front yard carpet & brick/paved left walkway (buscador.jpg!)
  grp.add(lotBox(THREE, lot, -12.5, -3.0, 5.4, 12.2, -1.0, 0.06, mats.pathStone));
  grp.add(lotBox(THREE, lot, -3.0, 10.5, 5.4, 12.2, -1.0, 0.08, mats.snow));

  // Main 2-story front-gable house (r = -3.8..+7.6, eave 5.6 m, peak 7.65 m per OSM 7.31 m + photo)
  grp.add(lotBox(THREE, lot, -11.2, -3.6, 12.4, 24.8, -1.0, 4.9, mats.warmStucco));
  grp.add(lotSlopedSlab(THREE, lot, -11.4, -3.5, 11.6, 3.2, 16.0, 5.1, 0.24, mats.darkRoof));
  grp.add(lotBox(THREE, lot, -3.8, 7.6, 12.2, 25.0, -1.0, 5.55, mats.warmStucco));
  grp.add(lotGablePrism(THREE, lot, -3.8, 7.6, 1.9, 12.2, 25.0, 5.52, 7.65, mats.warmStucco));
  grp.add(lotGableRoofSlope(THREE, lot, -4.2, 5.38, 1.9, 7.75, 11.5, 25.2, 0.25, mats.darkRoof));
  grp.add(lotGableRoofSlope(THREE, lot, 1.9, 7.75, 8.0, 5.38, 11.5, 25.2, 0.25, mats.darkRoof));
  // Lower garage roof skirt projecting forward (d = 10.8..12.5, h = 3.1..4.2)
  grp.add(lotSlopedSlab(THREE, lot, -4.0, 8.0, 10.8, 3.12, 12.5, 4.18, 0.24, mats.darkRoof));

  // Upper 2 windows outlined in bright multicolor RGB strips + center glowing neon Santa-cycle & blue snowflakes!
  for (const [ra, rb] of [[-2.6, -0.5], [4.2, 6.3]]) {
    grp.add(lotBox(THREE, lot, ra, rb, 12.08, 12.24, 4.35, 5.35, mats.darkGlass));
    lights.addLine(lot, ra - 0.1, 12.02, 4.30, rb + 0.1, 12.02, 4.30, 0.22, i => multiPal[i % multiPal.length]);
    lights.addLine(lot, ra - 0.1, 12.02, 5.40, rb + 0.1, 12.02, 5.40, 0.22, i => multiPal[i % multiPal.length]);
    lights.addLine(lot, ra - 0.1, 12.02, 4.30, ra - 0.1, 12.02, 5.40, 0.22, i => multiPal[i % multiPal.length]);
    lights.addLine(lot, rb + 0.1, 12.02, 4.30, rb + 0.1, 12.02, 5.40, 0.22, i => multiPal[i % multiPal.length]);
  }
  // Neon motif in upper center wall + sparkling blue snowflakes above it (buscador.jpg!)
  const motifTex = api.canvasTex(256, 160, c => {
    c.clearRect(0, 0, 256, 160);
    c.strokeStyle = '#22ff88'; c.lineWidth = 8;
    c.beginPath(); c.arc(82, 116, 26, 0, Math.PI * 2); c.stroke();
    c.beginPath(); c.arc(174, 116, 26, 0, Math.PI * 2); c.stroke();
    c.beginPath(); c.moveTo(82, 116); c.lineTo(132, 86); c.lineTo(174, 116); c.stroke();
    c.strokeStyle = '#ff3344'; c.lineWidth = 10;
    c.beginPath(); c.arc(118, 64, 22, 0, Math.PI * 2); c.stroke();
    c.fillStyle = '#ff3344'; c.beginPath(); c.moveTo(96, 52); c.lineTo(116, 22); c.lineTo(138, 52); c.closePath(); c.fill();
  });
  addSignPlane(THREE, g, lot, 1.9, 12.05, 4.85, 2.9, 1.75, motifTex);
  for (const [rs, hs] of [[0.6, 5.6], [1.2, 6.2], [1.9, 6.35], [2.6, 6.2], [3.2, 5.6]]) {
    lights.pushAnim(lot.p3(rs, 12.02, hs), 0x88ccff, 'twinkle', rs, hs, rs * 1.3);
  }
  // White icicle curtain dripping down the high gable roof edges!
  for (let k = 0; k <= 26; k++) {
    const r = -4.0 + (k / 26) * 11.8;
    const hR = r <= 1.9 ? 5.42 + ((r + 4.0) / 5.9) * 2.28 : 7.70 - ((r - 1.9) / 5.9) * 2.28;
    lights.addLine(lot, r, 11.45, hR, r, 11.45, hR - (0.45 + (k % 3) * 0.22), 0.18, 0xeef8ff);
  }

  // CEILING OF STARS: 6 sweeping golden-multicolor light strands fanning high from the gable peak across the yard/street!
  for (const [rEnd, dEnd, hEnd] of [[-12.5, -3.5, 9.2], [-6.5, -5.0, 9.6], [-1.0, -5.5, 10.2], [3.8, -5.5, 10.2], [9.5, -4.5, 9.6], [13.5, -2.5, 9.2]]) {
    lights.addCatenary(lot, 1.9, 11.6, 7.80, rEnd, dEnd, hEnd, 0.75, 0.36, (i) => (i % 4 === 0 ? 0x66ccff : 0xffe488), 'twinkle');
  }

  // Glowing "NOEL", "BELIEVE", and "MERRY CHRISTMAS" garage banner (exact layout of buscador.jpg!)
  addSignPlane(THREE, g, lot, 4.4, 11.15, 3.85, 2.9, 0.92, api.labelTex('NOEL', 'rgba(0,0,0,0)', '#ff2b44', 256, 96, 74));
  addSignPlane(THREE, g, lot, -1.6, 10.75, 3.32, 3.2, 0.72, api.labelTex('BELIEVE', 'rgba(0,0,0,0)', '#ffe680', 320, 80, 56));
  const garageTex = api.canvasTex(512, 256, c => {
    c.fillStyle = '#e8e4da'; c.fillRect(0, 0, 512, 256);
    c.strokeStyle = '#b71c1c'; c.lineWidth = 8; c.strokeRect(8, 8, 496, 240);
    c.fillStyle = '#1b5e20'; c.fillRect(24, 18, 464, 52);
    c.fillStyle = '#fff5cc'; c.font = 'bold 34px Georgia, serif'; c.textAlign = 'center';
    c.fillText('MERRY CHRISTMAS', 256, 55);
    c.strokeStyle = '#a09888'; c.lineWidth = 3;
    for (let y = 110; y < 240; y += 45) { c.beginPath(); c.moveTo(16, y); c.lineTo(496, y); c.stroke(); }
  });
  addSignPlane(THREE, g, lot, 2.2, 12.05, 1.45, 5.4, 2.45, garageTex);
  // Lower roof glowing blue snowflakes & red bows along the gutter!
  lights.addLine(lot, -4.0, 10.72, 3.12, 8.0, 10.72, 3.12, 0.30, i => (i % 3 === 0 ? 0x66ccff : i % 3 === 1 ? 0xff3344 : 0xfff5cc), 'twinkle');

  // TWO GIANT FRAMING SHADE TREES (left: gold canopy + electric-blue trunk; right: gold canopy + red trunk!)
  for (const [rTr, trunkHex] of [[-10.2, 0x2255ff], [10.0, 0xff2233]]) {
    const trk = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.55, 8.5, 8), mats.bark);
    const pt = lot.p3(rTr, 8.2, 4.25); trk.position.set(pt[0], pt[1], pt[2]); grp.add(trk);
    // Densely wrapped lower trunk & shrub lights (electric blue on left, vivid red on right!)
    for (let h = 0.4; h <= 4.4; h += 0.22) {
      const a = h * 6.5;
      lights.pushStatic(lot.p3(rTr + Math.cos(a) * 0.6, 8.2 + Math.sin(a) * 0.6, h), trunkHex, 1.15);
      lights.pushStatic(lot.p3(rTr - Math.cos(a) * 0.9, 7.6 + Math.sin(a) * 0.7, h * 0.8), trunkHex, 1.05);
    }
    for (const [dr, dd, dh, sc] of [[0, 0, 0, 1.0], [-1.8, -0.8, -1.0, 0.78], [1.8, -0.6, -0.8, 0.80]]) {
      const fol = new THREE.Mesh(new THREE.IcosahedronGeometry(3.4 * sc, 1), mats.darkFoliage);
      const pf = lot.p3(rTr + dr, 8.2 + dd, 7.5 + dh); fol.position.set(pf[0], pf[1], pf[2]); grp.add(fol);
    }
    for (let k = 0; k < (api.LOWMEM ? 100 : 190); k++) {
      const th = R() * Math.PI * 2, ph = (R() - 0.35) * 1.4, rad = 2.4 + R() * 2.2;
      lights.pushStatic(lot.p3(rTr + Math.cos(th) * rad, 8.2 - Math.abs(Math.sin(th)) * rad * 0.7, 7.0 + Math.sin(ph) * 2.6), 0xffe480);
    }
  }

  // Ornate glowing white-and-gold WALKWAY ARCHWAY on left-center guarded by 2 tall NUTCRACKER SOLDIERS!
  const archT = new THREE.Mesh(new THREE.TorusGeometry(1.75, 0.14, 7, 22, Math.PI), mats.starWarm);
  const pAr = lot.p3(-5.6, 7.8, 2.25); archT.position.set(pAr[0], pAr[1], pAr[2]); archT.rotation.y = lot.rotY - Math.PI / 2; grp.add(archT);
  grp.add(lotBox(THREE, lot, -7.45, -7.25, 7.7, 7.9, 0, 2.3, mats.starWarm));
  grp.add(lotBox(THREE, lot, -3.95, -3.75, 7.7, 7.9, 0, 2.3, mats.starWarm));
  addNutcracker(THREE, grp, lot, -7.6, 8.3, 0.05, 1.05, mats);
  addNutcracker(THREE, grp, lot, -3.5, 8.3, 0.05, 1.05, mats);
  // Climbing Santa gripping left house roof edge + glowing rooftop sleigh & reindeer above left roof!
  addGiantSanta(THREE, grp, lot, -4.1, 11.4, 2.35, 0.52, mats);
  addReindeer(THREE, grp, lot, -6.2, 12.6, 4.9, 0.85, mats.warmGoldGlow, lights, 0xffdf88);
  // Hall of Fame sign beside the left blue-lit tree
  addSignPlane(THREE, g, lot, -9.8, 6.2, 1.25, 1.5, 0.78, api.labelTex('HALL OF FAME', '#10244a', '#ffd866', 256, 128, 30));

  // Right snowy yard: 2 slender ICY-BLUE GLOWING VICTORIAN LAMPPOSTS, sparkling silver tree, snowman, stacked glowing gifts!
  for (const rLamp of [4.2, 8.6]) {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.22, 2.35, 8), mats.iceBlueGlow);
    const pL = lot.p3(rLamp, 6.2, 1.18); post.position.set(pL[0], pL[1], pL[2]); grp.add(post);
    const lantern = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.14, 0.44, 6), mats.whiteTube);
    const pLt = lot.p3(rLamp, 6.2, 2.55); lantern.position.set(pLt[0], pLt[1], pLt[2]); grp.add(lantern);
    lights.addLine(lot, rLamp, 6.0, 0.2, rLamp, 6.0, 2.55, 0.28, 0xcceeff);
  }
  lights.addMegaTree(lot, 2.2, 8.8, 0.1, 2.8, 0.82, 0.06, 12, 14, 0xd8f0ff, 'twinkle');
  addSnowman(THREE, grp, lot, 2.2, 7.2, 0.08, 0.85, mats);
  addGiftBox(THREE, grp, lot, 0.8, 6.6, 0.08, 0.65, mats.iceBlueGlow, mats.snow);
  addGiftBox(THREE, grp, lot, 3.2, 6.6, 0.08, 0.60, mats.redGlow, mats.gold);
  addGiftBox(THREE, grp, lot, 5.6, 6.6, 0.08, 0.72, mats.redGlow, mats.gold);
  // Colorful curb lights & candy canes along the sidewalk edge
  lights.addLine(lot, -11.5, 5.4, 0.22, 9.8, 5.4, 0.22, 0.42, i => multiPal[i % multiPal.length]);

  const ptLight = new THREE.PointLight(0xffe4b8, 2.6, 32, 1.45);
  const lp = lot.p3(0.5, 8.5, 4.5); ptLight.position.set(lp[0], lp[1], lp[2]); g.add(ptLight);
  STATE.houseLights.push({ light: ptLight, x: lot.pt(0.5, 8.5)[0], y: lot.pt(0.5, 8.5)[1], baseIntensity: 2.6 });
  g.add(api.bakeByMat(grp));
}

/* ============================================================================
   STOP 6 — 21921 COSALA (PACK "cosala") — 3× Showstopper Hall of Fame!
   Measured from OSM addr:housenumber=21921 + USGS LiDAR (1-story 4.96 m, flat lot)
   + cosala-21921.jpg:
   - Wide curved snowy yard w/ "21921" on curb
   - Huge sprawling evergreen pine canopy hung w/ 36 glowing white meteor-drip tubes + lit palm behind left
   - Giant cheerful green-clad Elf perched high on right waving both arms w/ striped red-white stockings
   - Left yard: golden & purple/blue cone Christmas trees, large reindeer, "Hall of Fame · 3× Showstopper" sign
   - Center: HUGE circular glowing Snow Globe projection disc (snowman & snowy pine!) flanked by peppermint lollipops & gifts
   - Right curb: snowman in top hat + joyful generic winter elves & snowmen in Santa hats (ZERO copyrighted characters!)
   - Animated falling snow + animated Santa sleigh flying in a glowing arc over the rooftop!
============================================================================ */
function buildCosala21921(pk, g, W3, api, lights, mats, R) {
  const { THREE } = api;
  const lot = makeLot(STOPS[5], pk, W3, api, 5.5);
  const grp = new THREE.Group();
  const multiPal = [0xff2e44, 0x22ee66, 0xffd233, 0x3399ff, 0xcc55ff];

  addSolidBox(pk, lot, -12.0, 8.5, 14.0, 31.5, 5.4);
  grp.add(lotBox(THREE, lot, -13.0, 11.0, 4.4, 5.6, -0.5, 0.05, mats.concrete));
  addSignPlane(THREE, g, lot, 3.8, 4.38, 0.07, 0.85, 0.26, api.labelTex('21921', '#d8d2c6', '#222426', 256, 96, 58));
  // Wide white artificial snow blanket covering the entire corner front yard (cosala-21921.jpg!)
  grp.add(lotBox(THREE, lot, -12.5, 10.5, 5.4, 14.5, -1.0, 0.12, mats.snow));

  // 1-story house behind the sprawling pine canopy (LiDAR roof_p98 = 4.96 m)
  grp.add(lotBox(THREE, lot, -11.5, 8.5, 14.2, 30.5, -1.0, 3.45, mats.warmStucco));
  grp.add(lotSlopedSlab(THREE, lot, -11.8, 8.8, 13.6, 3.35, 20.0, 5.0, 0.25, mats.darkRoof));
  lights.addLine(lot, -11.5, 13.55, 3.4, 8.5, 13.55, 3.4, 0.42, 0xffe490);

  // HUGE SPRAWLING EVERGREEN PINE CANOPY across center yard hung w/ 36 glowing white meteor-drip tubes!
  for (const [rP, dP, sc] of [[-4.5, 11.4, 0.95], [-1.5, 11.2, 1.05], [1.6, 11.3, 1.05], [4.4, 11.6, 0.92]]) {
    const trk = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.36, 3.6, 7), mats.bark);
    const pt = lot.p3(rP, dP, 1.8); trk.position.set(pt[0], pt[1], pt[2]); grp.add(trk);
    const can = new THREE.Mesh(new THREE.IcosahedronGeometry(2.45 * sc, 1), mats.palmFrond);
    const pc = lot.p3(rP, dP, 4.65); can.position.set(pc[0], pc[1], pc[2]); can.scale.set(1.15, 0.68, 0.95); grp.add(can);
  }
  // Animated cascading white meteor-shower drip tubes hanging cleanly IN FRONT of the pine branches (signature look of cosala-21921.jpg!)
  for (let i = 0; i < 36; i++) {
    const rD = -6.4 + (i / 35) * 11.8;
    const dD = 8.2 + ((i * 19) % 4) * 0.28;
    const hTop = 4.6 + ((i * 7) % 3) * 0.55;
    lights.addLine(lot, rD, dD, hTop, rD, dD, hTop - 1.25, 0.15, 0xf2fbff, 'meteorDrip');
  }
  // Tall fan palm rising behind the left side of the pine canopy lit with multicolor bursts
  addLitPalm(THREE, grp, lot, -5.8, 13.4, 8.2, 0xfff0c0, 0x44ee88, lights, mats, R);

  // GIANT GREEN-CLAD ELF PERCHED HIGH ON RIGHT SIDE WAVING BOTH ARMS (clearly visible in front of right canopy, cosala-21921.jpg!)
  {
    const rE = 6.4, dE = 8.8, hE = 4.35;
    const put = (geo, dr, dd, dh, mat, rz = 0) => {
      const m = new THREE.Mesh(geo, mat); const p = lot.p3(rE + dr, dE + dd, hE + dh);
      m.position.set(p[0], p[1], p[2]); m.rotation.order = 'YXZ'; m.rotation.y = lot.rotY; m.rotation.z = rz; grp.add(m);
    };
    put(new THREE.CylinderGeometry(0.45, 0.58, 1.35, 10), 0, 0, 0.75, mats.elfGreen);
    put(new THREE.SphereGeometry(0.42, 10, 8), 0, 0, 1.75, mats.peach);
    put(new THREE.ConeGeometry(0.44, 1.05, 10), 0, 0, 2.55, mats.elfGreen); // pointy green elf hat
    put(new THREE.CylinderGeometry(0.14, 0.14, 1.15, 7), -0.62, 0, 1.55, mats.elfGreen, 0.45); // raised waving arms
    put(new THREE.CylinderGeometry(0.14, 0.14, 1.15, 7), 0.62, 0, 1.55, mats.elfGreen, -0.45);
    // Dangling red-white striped legs
    for (let k = 0; k < 5; k++) {
      put(new THREE.CylinderGeometry(0.14, 0.14, 0.24, 7), 0.35 + k * 0.12, -0.35, 0.2 - k * 0.22, k % 2 === 0 ? mats.redGlow : mats.snow);
    }
  }

  // LEFT YARD: golden & purple/blue cone trees + large friendly Reindeer + "Hall of Fame / Showstopper" sign!
  lights.addMegaTree(lot, -9.8, 9.2, 0.12, 2.6, 0.75, 0.06, 10, 12, 0xffdf80, 'twinkle');
  lights.addMegaTree(lot, -6.4, 9.0, 0.12, 2.8, 0.80, 0.06, 10, 12, (s, k) => (k % 2 === 0 ? 0x6688ff : 0xcc44ff), 'twinkle');
  addReindeer(THREE, grp, lot, -8.2, 9.2, 0.12, 1.35, mats.cedarSiding, lights, 0xffe490);
  const hofTex = api.canvasTex(256, 160, c => {
    c.fillStyle = '#ffffff'; c.fillRect(0, 0, 256, 160); c.strokeStyle = '#1b5e20'; c.lineWidth = 8; c.strokeRect(6, 6, 244, 148);
    c.fillStyle = '#b71c1c'; c.font = 'bold 28px Georgia, serif'; c.textAlign = 'center'; c.fillText('HALL OF FAME', 128, 56);
    c.fillStyle = '#1b365d'; c.font = 'bold 24px sans-serif'; c.fillText('3x SHOWSTOPPER', 128, 98);
    c.fillStyle = '#2e7d32'; c.font = 'bold 20px sans-serif'; c.fillText('2022 · 2023 · 2024', 128, 134);
  });
  addSignPlane(THREE, g, lot, -4.6, 7.2, 0.92, 1.45, 0.92, hofTex);

  // CENTER FOCAL PIECE: HUGE CIRCULAR GLOWING SNOW GLOBE PROJECTION DISC + PEPPERMINT LOLLIPOPS & GIFTS!
  const globeTex = api.canvasTex(256, 256, c => {
    c.clearRect(0, 0, 256, 256);
    const gr = c.createRadialGradient(128, 120, 14, 128, 128, 120);
    gr.addColorStop(0, '#ffffff'); gr.addColorStop(0.65, '#c8e8ff'); gr.addColorStop(1, '#5888cc');
    c.fillStyle = gr; c.beginPath(); c.arc(128, 128, 118, 0, Math.PI * 2); c.fill();
    c.strokeStyle = '#182438'; c.lineWidth = 10; c.stroke();
    // Cheerful snowman & snowy pine inside the globe!
    c.fillStyle = '#ffffff'; c.beginPath(); c.arc(106, 178, 28, 0, Math.PI * 2); c.arc(106, 134, 21, 0, Math.PI * 2); c.arc(106, 102, 15, 0, Math.PI * 2); c.fill();
    c.fillStyle = '#222'; c.fillRect(92, 76, 28, 16); c.fillRect(86, 88, 40, 5);
    c.fillStyle = '#d32f2f'; c.fillRect(92, 114, 28, 7);
    c.fillStyle = '#2e7d32'; c.beginPath(); c.moveTo(168, 96); c.lineTo(198, 186); c.lineTo(138, 186); c.closePath(); c.fill();
  });
  addSignPlane(THREE, g, lot, 0.4, 7.2, 1.55, 2.45, 2.45, globeTex);
  for (const rLolli of [-3.6, -2.5, 2.2]) {
    grp.add(lotBox(THREE, lot, rLolli - 0.05, rLolli + 0.05, 6.5, 6.6, 0.1, 1.45, mats.whiteTrim));
    const disc = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.08, 12), mats.redGlow);
    const pD = lot.p3(rLolli, 6.55, 1.55); disc.position.set(pD[0], pD[1], pD[2]);
    disc.rotation.order = 'YXZ'; disc.rotation.y = lot.rotY; disc.rotation.z = Math.PI / 2; grp.add(disc);
  }
  addGiftBox(THREE, grp, lot, -2.0, 6.4, 0.12, 0.58, mats.warmGoldGlow, mats.redGlow);
  addGiftBox(THREE, grp, lot, 1.6, 6.4, 0.12, 0.62, mats.redGlow, mats.gold);

  // RIGHT SIDE: Cheerful snowman + glowing hedge + joyful GENERIC colorful winter elves & snowmen in Santa hats (IP-safe!)
  addSnowman(THREE, grp, lot, 4.0, 8.6, 0.12, 1.05, mats);
  grp.add(lotBox(THREE, lot, 3.6, 6.6, 6.2, 7.5, 0.12, 1.05, mats.darkPine));
  for (let k = 0; k < 40; k++) lights.pushStatic(lot.p3(3.7 + R() * 2.8, 6.15 + R() * 1.3, 0.25 + R() * 0.8), multiPal[k % multiPal.length]);
  for (const [rEl, colM] of [[6.8, mats.warmGoldGlow], [8.0, mats.iceBlueGlow], [9.2, mats.elfGreen], [10.2, mats.redGlow]]) {
    const body = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.36, 0.85, 10), colM);
    const pB = lot.p3(rEl, 7.2, 0.55); body.position.set(pB[0], pB[1], pB[2]); grp.add(body);
    const hat = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.55, 8), mats.redGlow);
    const pH = lot.p3(rEl, 7.2, 1.25); hat.position.set(pH[0], pH[1], pH[2]); grp.add(hat);
  }

  // Gentle falling snow + ANIMATED FLYING SANTA SLEIGH soaring over the rooftop!
  STATE.snowSystems.push(createSnowSystem(THREE, g, lot, 'cosala', -9.0, 9.0, 5.5, 14.5, 8.0, api.LOWMEM ? 110 : 210, true, mats.snowSprite));
  {
    const flyGrp = new THREE.Group();
    const sl = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.65, 0.9), mats.redGlow); flyGrp.add(sl);
    const trim = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.14, 0.96), mats.gold); trim.position.y = 0.36; flyGrp.add(trim);
    const santa = new THREE.Mesh(new THREE.SphereGeometry(0.35, 8, 6), mats.snow); santa.position.set(-0.2, 0.62, 0); flyGrp.add(santa);
    const deer = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.45, 0.38), mats.warmGoldGlow); deer.position.set(2.1, 0.15, 0); flyGrp.add(deer);
    g.add(flyGrp);
    STATE.flyingSanta = { grp: flyGrp, lot, baseH: 7.8 };
  }

  const ptLight = new THREE.PointLight(0xdff2ff, 2.4, 30, 1.45);
  const lp = lot.p3(0, 8.0, 4.2); ptLight.position.set(lp[0], lp[1], lp[2]); g.add(ptLight);
  STATE.houseLights.push({ light: ptLight, x: lot.pt(0, 8.0)[0], y: lot.pt(0, 8.0)[1], baseIntensity: 2.4 });
  g.add(api.bakeByMat(grp));
}

/* ============================================================================
   STOP 7 — 21906 COSALA (PACK "cosala") — WALK-THROUGH HOLIDAY TIME MAZE!
   Measured from OSM addr:housenumber=21906 (right across Cosala from 21921!)
   + USGS LiDAR (2-story 6.97 m, flat lot) + cosala-21906.jpg + Plantrip notes:
   - Front showcase (cosala-21906.jpg): Snowy peppermint-swirl carpet, glowing
     golden wire reindeer, flocked multicolor tree, glowing blue-lit penguin,
     and the iconic SILVER METALLIC TIME-TRAVEL SLEIGH outlined in bright
     electric-blue LEDs (IP-safe plate "SLEIGH 88"!), plus glowing red retro car
   - Inflatable holiday arch welcoming players into a REAL WALKABLE FRONT-YARD MAZE!
   - Walkable maze corridors (pk.decks floor + solid partition walls via pk.cells
     leaving wide 2.2 m corridors!) with 3 themed alcoves:
       1. Santa's Workshop   2. 1950s Checker-Floor "Snowflake Dance" Diner
       3. Glowing Holiday Clock Tower Finale! (100% IP-safe!)
============================================================================ */
function buildCosala21906(pk, g, W3, api, lights, mats, R) {
  const { THREE } = api;
  const lot = makeLot(STOPS[6], pk, W3, api, 5.5);
  const grp = new THREE.Group();
  const multiPal = [0xff2e44, 0x22ee66, 0xffd233, 0x3399ff];

  // Solid house collision behind the walkable maze (d = 17.5..35.0)
  addSolidBox(pk, lot, -7.2, 6.8, 17.6, 35.0, 7.0);
  // Walkable front-yard maze floor deck (d = 5.0..17.6, completely flat & smooth!)
  addWalkDeck(pk, lot, -7.8, 7.8, 5.0, 17.6, 0.08);
  grp.add(lotBox(THREE, lot, -8.5, 8.5, 4.4, 5.5, -0.5, 0.06, mats.concrete));
  grp.add(lotBox(THREE, lot, -7.8, 7.8, 5.4, 17.6, -0.8, 0.08, mats.snow));

  // Main 2-story house behind the maze (LiDAR roof_p98 = 6.97 m)
  grp.add(lotBox(THREE, lot, -7.0, 6.6, 17.6, 34.5, -1.0, 5.4, mats.warmStucco));
  grp.add(lotSlopedSlab(THREE, lot, -7.3, 6.9, 17.0, 5.3, 24.5, 7.1, 0.26, mats.darkRoof));
  grp.add(lotBox(THREE, lot, -2.5, 2.5, 17.48, 17.66, 0.1, 2.35, mats.whiteGarage)); // garage door behind maze
  lights.addLine(lot, -7.2, 16.95, 5.35, 6.8, 16.95, 5.35, 0.35, i => multiPal[i % multiPal.length], 'twinkle');

  // FRONT SHOWCASE (EXACT MATCH TO cosala-21906.jpg!):
  // 1. Glowing Golden Wire Reindeer Family on far left (r = -6.0, d = 7.4)
  addReindeer(THREE, grp, lot, -6.2, 7.6, 0.08, 1.15, mats.warmGoldGlow, lights, 0xffdf77);
  addReindeer(THREE, grp, lot, -5.0, 7.1, 0.08, 0.78, mats.warmGoldGlow, lights, 0xffdf77);
  // 2. Lit Flocked Multicolor Christmas Tree behind reindeer (r = -4.2, d = 9.0)
  const fCone = new THREE.Mesh(new THREE.ConeGeometry(0.85, 2.8, 9), mats.snow);
  const pf = lot.p3(-4.2, 9.0, 1.48); fCone.position.set(pf[0], pf[1], pf[2]); grp.add(fCone);
  lights.addMegaTree(lot, -4.2, 9.0, 0.2, 2.7, 0.90, 0.08, 10, 11, (s, k) => multiPal[(s + k) % multiPal.length], 'twinkle');
  // 3. ICONIC SILVER METALLIC TIME-TRAVEL SLEIGH outlined in dazzling ELECTRIC-BLUE LEDs (cosala-21906.jpg center!)
  {
    const rS = -1.6, dS = 7.5;
    grp.add(lotBox(THREE, lot, rS - 0.95, rS + 0.95, dS - 1.35, dS + 1.35, 0.24, 1.05, mats.silverMetal)); // brushed silver sleigh body
    grp.add(lotBox(THREE, lot, rS - 0.85, rS + 0.85, dS + 0.95, dS + 1.40, 1.02, 1.75, mats.silverMetal)); // high curved sleigh back
    grp.add(lotBox(THREE, lot, rS - 0.82, rS + 0.82, dS - 1.05, dS + 0.92, 0.36, 0.68, mats.redDark));     // cozy holiday blankets/seat
    // Red-white peppermint runners underneath
    grp.add(lotBox(THREE, lot, rS - 0.98, rS - 0.88, dS - 1.65, dS + 1.55, 0.10, 0.22, mats.redGlow));
    grp.add(lotBox(THREE, lot, rS + 0.88, rS + 0.98, dS - 1.65, dS + 1.55, 0.10, 0.22, mats.redGlow));
    // Electric-blue LED strips tracing the silver sleigh front & sides (signature glow of cosala-21906.jpg!)
    lights.addLine(lot, rS - 0.98, dS - 1.38, 0.96, rS + 0.98, dS - 1.38, 0.96, 0.18, 0x2299ff, 'twinkle');
    lights.addLine(lot, rS - 0.98, dS - 1.38, 0.26, rS - 0.98, dS + 1.38, 0.26, 0.22, 0x2299ff);
    lights.addLine(lot, rS + 0.98, dS - 1.38, 0.26, rS + 0.98, dS + 1.38, 0.26, 0.22, 0x2299ff);
    // Original IP-safe glowing blue California-style plate ("SLEIGH 88")!
    const plateTex = api.canvasTex(192, 96, c => {
      c.fillStyle = '#e8f4ff'; c.fillRect(0, 0, 192, 96); c.strokeStyle = '#1565c0'; c.lineWidth = 6; c.strokeRect(4, 4, 184, 88);
      c.fillStyle = '#1976d2'; c.font = 'bold 16px sans-serif'; c.textAlign = 'center'; c.fillText('NORTH POLE', 96, 26);
      c.fillStyle = '#0d47a1'; c.font = 'bold 34px monospace'; c.fillText('SLEIGH 88', 96, 70);
    });
    addSignPlane(THREE, g, lot, rS, dS - 1.38, 0.56, 0.64, 0.32, plateTex);
  }
  // 4. Glowing Blue-Lit Penguin in Striped Winter Hat (cosala-21906.jpg bottom-right!)
  {
    const p1 = new THREE.Mesh(new THREE.SphereGeometry(0.36, 9, 7), mats.iceBlueGlow);
    const pp1 = lot.p3(0.4, 6.4, 0.42); p1.position.set(pp1[0], pp1[1], pp1[2]); grp.add(p1);
    const p2 = new THREE.Mesh(new THREE.SphereGeometry(0.26, 9, 7), mats.iceBlueGlow);
    const pp2 = lot.p3(0.4, 6.4, 0.92); p2.position.set(pp2[0], pp2[1], pp2[2]); grp.add(p2);
    const hat = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.42, 8), mats.redGlow);
    const ph = lot.p3(0.4, 6.4, 1.32); hat.position.set(ph[0], ph[1], ph[2]); grp.add(hat);
  }
  // 5. Glowing RED LIGHT-UP RETRO CAR parked on the right curb/driveway (Plantrip field notes!)
  {
    const rC = 5.8, dC = 7.6;
    grp.add(lotBox(THREE, lot, rC - 0.95, rC + 0.95, dC - 1.9, dC + 1.9, 0.28, 0.95, mats.redGlow));
    grp.add(lotBox(THREE, lot, rC - 0.82, rC + 0.82, dC - 0.7, dC + 0.9, 0.92, 1.52, mats.redGlow));
    grp.add(lotBox(THREE, lot, rC - 0.74, rC + 0.74, dC - 0.74, dC - 0.65, 1.0, 1.44, mats.iceBlueGlow));
    lights.addLine(lot, rC - 0.98, dC - 1.92, 0.62, rC + 0.98, dC - 1.92, 0.62, 0.24, 0xffee99);
  }

  // INFLATABLE HOLIDAY MAZE ENTRANCE ARCH (r = +2.5, d = 5.8 — walk straight through into the maze!)
  const archM = new THREE.Mesh(new THREE.TorusGeometry(1.45, 0.34, 8, 20, Math.PI), mats.redGlow);
  const pAm = lot.p3(2.5, 5.8, 1.65); archM.position.set(pAm[0], pAm[1], pAm[2]); archM.rotation.y = lot.rotY - Math.PI / 2; grp.add(archM);
  grp.add(lotBox(THREE, lot, 0.9, 1.3, 5.6, 6.0, 0.08, 1.7, mats.redGlow));
  grp.add(lotBox(THREE, lot, 3.7, 4.1, 5.6, 6.0, 0.08, 1.7, mats.redGlow));
  const mazeSignTex = api.canvasTex(384, 112, c => {
    c.fillStyle = '#0e2242'; c.fillRect(0, 0, 384, 112); c.strokeStyle = '#66ddff'; c.lineWidth = 6; c.strokeRect(4, 4, 376, 104);
    c.fillStyle = '#ffe680'; c.font = 'bold 28px sans-serif'; c.textAlign = 'center'; c.fillText('HOLIDAY TIME MAZE', 192, 46);
    c.fillStyle = '#88f5ff'; c.font = 'bold 24px sans-serif'; c.fillText('WALK IN! · 21906 COSALA', 192, 86);
  });
  addSignPlane(THREE, g, lot, 2.5, 5.42, 2.95, 2.6, 0.76, mazeSignTex);

  // REAL WALK-THROUGH FRONT-YARD HOLIDAY MAZE (d = 10.2..17.2, r = -6.8..+6.8, wide 2.4 m corridors!)
  // Perimeter & interior partition walls with solid collision via addSolidBox (leaving clear open doorway gaps!)
  const addMazeWall = (r0, r1, d0, d1, mat = mats.mazeWall) => {
    grp.add(lotBox(THREE, lot, r0, r1, d0, d1, 0.08, 2.35, mat));
    addSolidBox(pk, lot, r0, r1, d0, d1, 2.35);
    lights.addLine(lot, r0, d0, 2.38, r1, d1, 2.38, 0.55, 0xffe699);
  };
  // Outer maze enclosure (entrance gap at r = +1.0..+4.0, exit gap at r = -4.2..-1.6)
  addMazeWall(-6.8, -6.5, 10.2, 17.2); // left outer wall
  addMazeWall(6.5, 6.8, 10.2, 17.2);   // right outer wall
  addMazeWall(-6.8, -4.2, 10.2, 10.5); // front-left wall (exit gap -4.2..-1.6)
  addMazeWall(-1.6, 1.0, 10.2, 10.5);  // front-center divider (entrance gap +1.0..+4.0)
  addMazeWall(4.0, 6.8, 10.2, 10.5);   // front-right wall
  // Interior baffle walls creating a fun S-curve walk through all 3 themed alcoves!
  addMazeWall(0.5, 6.5, 13.6, 13.9);   // right-to-center baffle (walk left through gap -1.8..+0.5)
  addMazeWall(-6.5, -2.0, 13.6, 13.9); // left baffle (wide 2.5 m center passage!)

  // ALCOVE 1 (Right front, r=+4.5, d=12.0): Santa's Workshop!
  addSignPlane(THREE, g, lot, 4.2, 13.52, 1.85, 2.2, 0.65, api.labelTex("SANTA'S WORKSHOP", '#8b1628', '#fff2cc', 256, 80, 24));
  addGiftBox(THREE, grp, lot, 5.4, 12.6, 0.08, 0.65, mats.redGlow, mats.gold);
  addGiftBox(THREE, grp, lot, 5.4, 11.7, 0.08, 0.55, mats.elfGreen, mats.gold);

  // ALCOVE 2 (Back center-right, r=+2.2, d=15.6): 1950s Checker-Floor "Snowflake Dance" Diner!
  const checkerTex = api.canvasTex(256, 256, c => {
    for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) {
      c.fillStyle = (x + y) % 2 === 0 ? '#f4f4f0' : '#1b1d24';
      c.fillRect(x * 32, y * 32, 32, 32);
    }
  });
  const chkPlane = new THREE.Mesh(new THREE.PlaneGeometry(4.4, 3.0), new THREE.MeshBasicMaterial({ map: checkerTex }));
  const pChk = lot.p3(2.5, 15.6, 0.11); chkPlane.position.set(pChk[0], pChk[1], pChk[2]);
  chkPlane.rotation.order = 'YXZ'; chkPlane.rotation.y = lot.rotY - Math.PI / 2; chkPlane.rotation.x = -Math.PI / 2; g.add(chkPlane);
  addSignPlane(THREE, g, lot, 2.5, 17.35, 2.0, 3.2, 0.72, api.labelTex('ENCHANTMENT UNDER THE SNOWFLAKES', '#1d2f5c', '#a8f0ff', 512, 96, 22));
  const boardTex = api.canvasTex(256, 128, c => {
    c.fillStyle = '#142a1e'; c.fillRect(0, 0, 256, 128); c.strokeStyle = '#9c6e44'; c.lineWidth = 8; c.strokeRect(4, 4, 248, 120);
    c.fillStyle = '#ffffff'; c.font = 'bold 24px monospace'; c.textAlign = 'center';
    c.fillText('JINGLE-WATTS!', 128, 46); c.fillStyle = '#88f5ff'; c.fillText('1955 · 1985 · 2026', 128, 92);
  });
  addSignPlane(THREE, g, lot, 5.8, 15.6, 1.55, 1.6, 0.8, boardTex, 0, Math.PI / 2);

  // ALCOVE 3 (Back left, r=-4.2, d=15.6): Glowing Holiday Clock Tower Finale!
  const clockTex = api.canvasTex(256, 256, c => {
    c.clearRect(0, 0, 256, 256); c.fillStyle = '#fff5cc'; c.beginPath(); c.arc(128, 128, 112, 0, Math.PI * 2); c.fill();
    c.strokeStyle = '#7a4b12'; c.lineWidth = 14; c.stroke();
    c.strokeStyle = '#1b1d24'; c.lineWidth = 10; c.lineCap = 'round';
    c.beginPath(); c.moveTo(128, 128); c.lineTo(74, 92); c.moveTo(128, 128); c.lineTo(156, 56); c.stroke();
  });
  grp.add(lotBox(THREE, lot, -5.8, -3.2, 16.5, 17.4, 0.08, 4.2, mats.creamStone));
  addSignPlane(THREE, g, lot, -4.5, 16.45, 2.85, 1.85, 1.85, clockTex);

  // Glowing candy-cane border stakes along front yard + warm interior maze illumination!
  lights.addLine(lot, -7.2, 5.6, 0.55, 0.8, 5.6, 0.55, 0.65, 0xffe490);
  const ptLight = new THREE.PointLight(0xaad8ff, 2.5, 32, 1.4);
  const lp = lot.p3(-0.5, 9.0, 4.0); ptLight.position.set(lp[0], lp[1], lp[2]); g.add(ptLight);
  STATE.houseLights.push({ light: ptLight, x: lot.pt(-0.5, 9.0)[0], y: lot.pt(-0.5, 9.0)[1], baseIntensity: 2.5 });
  const mazeLight = new THREE.PointLight(0xffe0a0, 2.2, 22, 1.4);
  const lpM = lot.p3(1.2, 14.5, 3.0); mazeLight.position.set(lpM[0], lpM[1], lpM[2]); g.add(mazeLight);
  STATE.houseLights.push({ light: mazeLight, x: lot.pt(1.2, 14.5)[0], y: lot.pt(1.2, 14.5)[1], baseIntensity: 2.2 });
  g.add(api.bakeByMat(grp));
}

/* ============================================================================
   STOP 8 — 21951 CAMARGO (PACK "cosala") — GIANT GINGERBREAD HOUSE & FERRIS WHEEL!
   Measured from OSM addr:housenumber=21951 facing east service court (Plantrip hdg 166)
   + USGS 3DEP LiDAR (1-story front-gable: roof_p50 = 4.34 m, roof_p98 = 5.67 m) + camargo.jpg:
   - Entire front-gable house transformed into a Gingerbread House via crisp high-res
     custom-painted api.canvasTex facade mural (warm gingerbread panels, thick wavy white
     frosting roofline, frosted cupcakes, gumdrops, candy-cane trim, lush wreath, and
     glowing arched pink/magenta peppermint-swirl front door!)
   - Two dark-green lit Gingerbread-Man Topiaries standing guard in front of the door
   - Giant orange-tan inflatable Gingerbread Men climbing up the left side of the facade
   - MASSIVE 4.3 m tall Gingerbread Snowman inflatable on the right in black top hat
     holding a giant red hot-cocoa mug with candy cane!
   - ANIMATED ROTATING GARLAND-WRAPPED MINI FERRIS WHEEL on left yard with 6 upright
     white baskets carrying smiling gingerbread men!
   - Entire front lawn carpeted in dazzling dense multicolor fairy lights + white fence!
============================================================================ */
function buildCamargo(pk, g, W3, api, lights, mats, R) {
  const { THREE } = api;
  const lot = makeLot(STOPS[7], pk, W3, api, 4.0);
  const grp = new THREE.Group();
  const multiPal = [0xff2e44, 0x22ee66, 0xffd233, 0x2288ff, 0xff66cc];

  addSolidBox(pk, lot, -6.5, 5.5, 8.6, 22.0, 5.8);
  grp.add(lotBox(THREE, lot, -9.5, 9.5, 2.4, 9.2, -1.2, 0.06, mats.lawn));
  grp.add(lotBox(THREE, lot, -9.5, 9.5, 1.0, 2.6, -0.8, 0.04, mats.concrete)); // service court apron

  // 1-Story Front-Gable House Body (r = -6.2..+5.0, eave 3.15 m, gable peak 5.65 m per LiDAR 5.67 m!)
  grp.add(lotBox(THREE, lot, -6.2, 5.0, 8.6, 21.8, -1.0, 3.15, mats.gingerbread));
  grp.add(lotGablePrism(THREE, lot, -6.2, 5.0, -0.6, 8.6, 21.8, 3.12, 5.65, mats.gingerbread));
  grp.add(lotGableRoofSlope(THREE, lot, -6.6, 3.05, -0.6, 5.75, 8.1, 22.0, 0.24, mats.whiteTrim));
  grp.add(lotGableRoofSlope(THREE, lot, -0.6, 5.75, 5.4, 3.05, 8.1, 22.0, 0.24, mats.whiteTrim));

  // HIGH-RESOLUTION CUSTOM GINGERBREAD HOUSE FACADE MURAL (exact visual layout of camargo.jpg!)
  // Rectangular lower wall mural (h = 0.06..3.20, r = -6.15..+4.95)
  const gbWallTex = api.canvasTex(512, 256, c => {
    c.fillStyle = '#c87128'; c.fillRect(0, 0, 512, 256);
    // Gumdrop border columns on left, center-left, center-right, right
    const gumCols = ['#e53935', '#43a047', '#fdd835', '#ec407a', '#29b6f6'];
    for (const cx of [16, 128, 384, 496]) {
      for (let i = 0; i < 8; i++) {
        c.fillStyle = gumCols[i % gumCols.length];
        c.beginPath(); c.roundRect(cx - 10, 28 + i * 28, 20, 22, 6); c.fill();
      }
    }
    // Thick wavy white frosting along the top eave!
    c.fillStyle = '#fff6f0';
    c.beginPath(); c.moveTo(0, 0); c.lineTo(512, 0); c.lineTo(512, 28);
    for (let x = 512; x >= 0; x -= 32) { c.quadraticCurveTo(x - 16, 54, x - 32, 28); }
    c.closePath(); c.fill();
    // Glowing PINK/MAGENTA ARCHED PEPPERMINT-SWIRL FRONT DOOR dead center!
    c.fillStyle = '#ff6ec7';
    c.beginPath(); c.roundRect(204, 86, 104, 170, [52, 52, 0, 0]); c.fill();
    c.strokeStyle = '#ff1744'; c.lineWidth = 10; c.stroke();
    c.strokeStyle = '#ffffff'; c.lineWidth = 4; c.setLineDash([12, 12]); c.stroke(); c.setLineDash([]);
    // Wood plank door interior + central peppermint swirl candy!
    c.fillStyle = '#9e5a36';
    c.beginPath(); c.roundRect(216, 102, 80, 152, [40, 40, 0, 0]); c.fill();
    c.fillStyle = '#ffffff'; c.beginPath(); c.arc(256, 160, 24, 0, Math.PI * 2); c.fill();
    c.strokeStyle = '#e53935'; c.lineWidth = 5;
    for (let k = 0; k < 6; k++) { const a = (k / 6) * Math.PI * 2; c.beginPath(); c.moveTo(256, 160); c.lineTo(256 + Math.cos(a) * 22, 160 + Math.sin(a) * 22); c.stroke(); }
    // Giant frosted cupcakes on lower left & right + candy-striped windows
    for (const cx of [74, 438]) {
      c.fillStyle = '#6d3920'; c.fillRect(cx - 28, 198, 56, 48);
      c.fillStyle = '#fff5f8'; c.beginPath(); c.arc(cx, 194, 34, Math.PI, 0); c.fill();
      c.fillStyle = '#e53935'; c.beginPath(); c.arc(cx, 156, 9, 0, Math.PI * 2); c.fill();
      // Peppermint wheels
      c.fillStyle = '#ffffff'; c.beginPath(); c.arc(cx, 96, 20, 0, Math.PI * 2); c.fill();
      c.strokeStyle = '#d32f2f'; c.lineWidth = 4; c.stroke();
    }
  });
  addSignPlane(THREE, g, lot, -0.6, 8.54, 1.62, 11.1, 3.12, gbWallTex);

  // Upper Gable Triangle Gingerbread Mural (with frosted windows + lush Christmas wreath!)
  const gbGableTex = api.canvasTex(512, 256, c => {
    c.clearRect(0, 0, 512, 256);
    c.fillStyle = '#d47824';
    c.beginPath(); c.moveTo(0, 256); c.lineTo(256, 8); c.lineTo(512, 256); c.closePath(); c.fill();
    // White wavy frosting along gable peak!
    c.strokeStyle = '#fff7f0'; c.lineWidth = 18; c.lineJoin = 'round';
    c.beginPath(); c.moveTo(8, 250); c.lineTo(256, 16); c.lineTo(504, 250); c.stroke();
    // Left & right frosted gingerbread windows
    for (const wx of [136, 376]) {
      c.fillStyle = '#5c3418'; c.fillRect(wx - 34, 148, 68, 86);
      c.strokeStyle = '#fff5e6'; c.lineWidth = 6; c.strokeRect(wx - 34, 148, 68, 86);
      c.fillStyle = '#e8a85a'; c.beginPath(); c.arc(wx, 188, 18, 0, Math.PI * 2); c.fill();
    }
    // Lush green holiday wreath with colorful ornaments dead-center!
    c.strokeStyle = '#1f5e28'; c.lineWidth = 28;
    c.beginPath(); c.arc(256, 178, 44, 0, Math.PI * 2); c.stroke();
    for (let k = 0; k < 10; k++) {
      const a = (k / 10) * Math.PI * 2;
      c.fillStyle = k % 2 === 0 ? '#ff2e44' : '#ffdd44';
      c.beginPath(); c.arc(256 + Math.cos(a) * 44, 178 + Math.sin(a) * 44, 6, 0, Math.PI * 2); c.fill();
    }
  });
  addSignPlane(THREE, g, lot, -0.6, 8.52, 4.38, 11.1, 2.55, gbGableTex);

  // Vivid icicle & multicolor lights outlining the Gingerbread gable peak & eaves!
  lights.addLine(lot, -6.5, 8.05, 3.08, -0.6, 8.05, 5.76, 0.25, i => (i % 3 === 0 ? 0xff4466 : i % 3 === 1 ? 0x66ddff : 0xfff4cc), 'twinkle');
  lights.addLine(lot, -0.6, 8.05, 5.76, 5.3, 8.05, 3.08, 0.25, i => (i % 3 === 0 ? 0xff4466 : i % 3 === 1 ? 0x66ddff : 0xfff4cc), 'twinkle');
  lights.addLine(lot, -6.2, 8.45, 3.15, 5.0, 8.45, 3.15, 0.30, 0xffe484);

  // TWO DARK-GREEN LIT GINGERBREAD-MAN TOPIARIES GUARDING THE PEPPERMINT DOOR (camargo.jpg foreground!)
  for (const rTop of [-1.65, 0.45]) {
    const put = (geo, dr, dh) => {
      const m = new THREE.Mesh(geo, mats.darkPine);
      const p = lot.p3(rTop + dr, 7.25, dh); m.position.set(p[0], p[1], p[2]); grp.add(m);
    };
    put(new THREE.SphereGeometry(0.32, 8, 6), 0, 1.38);
    put(new THREE.CylinderGeometry(0.34, 0.38, 0.68, 8), 0, 0.85);
    put(new THREE.BoxGeometry(0.24, 0.22, 1.02), 0, 0.98);
    put(new THREE.CylinderGeometry(0.14, 0.16, 0.50, 7), -0.18, 0.28);
    put(new THREE.CylinderGeometry(0.14, 0.16, 0.50, 7), 0.18, 0.28);
    for (let k = 0; k < 20; k++) {
      lights.pushStatic(lot.p3(rTop + (R() - 0.5) * 0.72, 6.95, 0.25 + R() * 1.35), multiPal[k % multiPal.length], 1.1);
    }
  }

  // GIANT ORANGE-TAN INFLATABLE GINGERBREAD MEN CLIMBING THE LEFT SIDE OF THE FACADE (camargo.jpg!)
  for (const [rCl, hCl, hatMat] of [[-2.7, 1.85, mats.redGlow], [-2.9, 3.45, mats.dark]]) {
    const body = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.42, 0.95, 10), mats.warmGoldGlow);
    const pB = lot.p3(rCl, 8.05, hCl); body.position.set(pB[0], pB[1], pB[2]); grp.add(body);
    const hd = new THREE.Mesh(new THREE.SphereGeometry(0.36, 10, 8), mats.warmGoldGlow);
    const pH = lot.p3(rCl, 8.05, hCl + 0.72); hd.position.set(pH[0], pH[1], pH[2]); grp.add(hd);
    const hat = new THREE.Mesh(new THREE.ConeGeometry(0.34, 0.52, 8), hatMat);
    const pHt = lot.p3(rCl, 8.05, hCl + 1.18); hat.position.set(pHt[0], pHt[1], pHt[2]); grp.add(hat);
  }

  // MASSIVE 4.3 m TALL GINGERBREAD SNOWMAN INFLATABLE HOLDING GIANT RED MUG (camargo.jpg right side!)
  {
    const rG = 4.6, dG = 6.2;
    const put = (geo, dr, dd, dh, mat, rz = 0) => {
      const m = new THREE.Mesh(geo, mat); const p = lot.p3(rG + dr, dG + dd, dh);
      m.position.set(p[0], p[1], p[2]); m.rotation.order = 'YXZ'; m.rotation.y = lot.rotY; m.rotation.z = rz; grp.add(m);
    };
    // Big tan gingerbread legs & body
    put(new THREE.CylinderGeometry(0.55, 0.72, 1.45, 10), -0.62, 0, 0.72, mats.tanGingerGlow);
    put(new THREE.CylinderGeometry(0.55, 0.72, 1.45, 10), 0.62, 0, 0.72, mats.tanGingerGlow);
    put(new THREE.CylinderGeometry(0.88, 1.18, 1.45, 12), 0, 0, 1.92, mats.tanGingerGlow);
    // Waving right arm + left arm holding GIANT RED HOT-COCOA MUG w/ candy cane!
    put(new THREE.CylinderGeometry(0.34, 0.38, 1.25, 10), -1.25, 0, 2.72, mats.tanGingerGlow, 0.52);
    put(new THREE.CylinderGeometry(0.52, 0.48, 0.92, 12), 1.05, -0.45, 2.55, mats.redGlow); // Giant red mug!
    put(new THREE.CylinderGeometry(0.46, 0.46, 0.16, 12), 1.05, -0.45, 3.04, mats.snow);    // Marshmallow foam!
    put(new THREE.CylinderGeometry(0.10, 0.10, 0.65, 8), 1.22, -0.45, 3.35, mats.redGlow, -0.3); // Candy cane!
    // Striped scarf, smiling head, tall black top hat + crisp painted grinning gingerbread face & frosting waves!
    put(new THREE.CylinderGeometry(0.76, 0.80, 0.24, 12), 0, 0, 2.70, mats.redGlow);
    put(new THREE.SphereGeometry(0.72, 12, 10), 0, 0, 3.28, mats.tanGingerGlow);
    put(new THREE.CylinderGeometry(0.88, 0.88, 0.14, 12), 0, 0, 3.88, mats.dark);
    put(new THREE.CylinderGeometry(0.62, 0.68, 0.92, 12), 0, 0, 4.35, mats.dark);
    const gbFaceTex = api.canvasTex(256, 256, c => {
      c.clearRect(0, 0, 256, 256);
      // Big joyful cartoon eyes + huge grin + rosy cheeks + peppermint buttons + wavy frosting!
      c.fillStyle = '#181818'; c.beginPath(); c.ellipse(98, 54, 12, 18, 0, 0, Math.PI * 2); c.ellipse(158, 54, 12, 18, 0, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#ffffff'; c.beginPath(); c.arc(94, 48, 5, 0, Math.PI * 2); c.arc(154, 48, 5, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#e53935'; c.beginPath(); c.arc(128, 78, 22, 0, Math.PI); c.fill();
      c.strokeStyle = '#181818'; c.lineWidth = 4; c.stroke();
      for (const py of [146, 186]) {
        c.fillStyle = '#ffffff'; c.beginPath(); c.arc(128, py, 14, 0, Math.PI * 2); c.fill();
        c.strokeStyle = '#d32f2f'; c.lineWidth = 4; c.stroke();
      }
      c.strokeStyle = '#fff5ea'; c.lineWidth = 10; c.beginPath();
      c.moveTo(42, 224); c.quadraticCurveTo(85, 206, 128, 224); c.quadraticCurveTo(171, 242, 214, 224); c.stroke();
    });
    addSignPlane(THREE, g, lot, rG, dG - 0.86, 2.52, 1.55, 2.15, gbFaceTex);
  }

  // ANIMATED ROTATING GARLAND-WRAPPED MINI FERRIS WHEEL CARRYING GINGERBREAD MEN (Plantrip field notes! GUESS pos r=-6.9, d=5.6)
  {
    const rW = -6.9, dW = 5.6, hubH = 2.45, rad = 1.65;
    // A-frame support legs
    for (const [dd, tilt] of [[-0.55, 0.22], [0.55, -0.22]]) {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.14, 2.65, 0.14), mats.whiteTrim);
      const p = lot.p3(rW, dW + dd, 1.25); leg.position.set(p[0], p[1], p[2]);
      leg.rotation.order = 'YXZ'; leg.rotation.y = lot.rotY; leg.rotation.z = tilt; grp.add(leg);
    }
    // Rotating wheel group (NOT baked into static grp so it spins smoothly in step()!)
    const wheelGrp = new THREE.Group();
    const pHub = lot.p3(rW, dW, hubH);
    wheelGrp.position.set(pHub[0], pHub[1], pHub[2]);
    wheelGrp.rotation.y = lot.rotY - Math.PI / 2; // wheel faces the street (-d)!
    // Garland-wrapped rim + glowing light dots + 6 spokes
    wheelGrp.add(new THREE.Mesh(new THREE.TorusGeometry(rad, 0.12, 8, 24), mats.darkPine));
    wheelGrp.add(new THREE.Mesh(new THREE.TorusGeometry(rad * 0.94, 0.04, 6, 24), mats.starWarm));
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      const spk = new THREE.Mesh(new THREE.BoxGeometry(rad * 2, 0.06, 0.06), mats.whiteTrim);
      spk.rotation.z = a; wheelGrp.add(spk);
    }
    // 6 white gondola baskets that stay upright as the wheel rotates, each carrying a smiling gingerbread man!
    const gondolas = [];
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      const gond = new THREE.Group();
      gond.position.set(Math.cos(a) * rad, Math.sin(a) * rad, 0);
      const basket = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.34, 0.38), mats.whiteGarage);
      basket.position.y = -0.22; gond.add(basket);
      const gbHead = new THREE.Mesh(new THREE.SphereGeometry(0.16, 8, 6), mats.warmGoldGlow);
      gbHead.position.y = 0.06; gond.add(gbHead);
      const gbRim = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.06, 0.40), mats.redGlow);
      gbRim.position.y = -0.05; gond.add(gbRim);
      wheelGrp.add(gond);
      gondolas.push(gond);
    }
    g.add(wheelGrp);
    STATE.ferrisWheel = { wheelGrp, gondolas };
  }

  // Right gingerbread picket fence topped with glowing candle lights (camargo.jpg bottom-right!)
  grp.add(lotBox(THREE, lot, 5.6, 9.2, 5.2, 5.5, 0.06, 1.25, mats.gingerbread));
  lights.addLine(lot, 5.7, 5.3, 1.38, 9.1, 5.3, 1.38, 0.34, 0xffe490, 'twinkle');

  // ENTIRE FRONT LAWN CARPETED IN DAZZLING DENSE MULTICOLOR FAIRY LIGHTS (signature foreground of camargo.jpg!)
  const lStep = api.LOWMEM ? 0.55 : 0.40;
  for (let r = -8.5; r <= 8.5; r += lStep) {
    for (let d = 2.8; d <= 7.8; d += lStep) {
      lights.pushStatic(lot.p3(r + (R() - 0.5) * 0.25, d + (R() - 0.5) * 0.25, 0.14), multiPal[(R() * multiPal.length) | 0], 1.05);
    }
  }

  const ptLight = new THREE.PointLight(0xffcf88, 2.5, 30, 1.45);
  const lp = lot.p3(0, 5.5, 4.0); ptLight.position.set(lp[0], lp[1], lp[2]); g.add(ptLight);
  STATE.houseLights.push({ light: ptLight, x: lot.pt(0, 5.5)[0], y: lot.pt(0, 5.5)[1], baseIntensity: 2.5 });
  g.add(api.bakeByMat(grp));
}

/* ---------- Festive Neighborhood Context Lights & Stop Beacons (per pack!) ---------- */
function buildNeighborhoodContext(pk, g, W3, api, lights, stopIndices, R) {
  const { THREE } = api;
  const packStops = stopIndices.map(i => STOPS[i]);
  const isAmato = pk.id === 'amato';
  let count = 0;
  const maxNeighbors = api.LOWMEM ? (isAmato ? 34 : 26) : (isAmato ? 52 : 48);
  const radius = isAmato ? 140 : 95;
  for (const b of pk.blds || []) {
    if (b.hero || !b.p || b.p.length < 3 || count >= maxNeighbors) continue;
    const cx = (b.box[0] + b.box[2]) * 0.5, cy = (b.box[1] + b.box[3]) * 0.5;
    if (!packStops.some(s => Math.hypot(cx - s.street[0], cy - s.street[1]) < radius)) continue;
    count++;
    const eaveH = b.base + Math.max(2.6, b.h * 0.62);
    const pal = count % 3 === 0 ? [0xffe9b0] : count % 3 === 1 ? [0xff4455, 0x33dd77, 0xffee66] : [0xcceeff, 0xffffff];
    for (let i = 0; i < b.p.length; i++) {
      const a = b.p[i], c = b.p[(i + 1) % b.p.length], L = Math.hypot(c[0] - a[0], c[1] - a[1]);
      if (L < 1.5) continue;
      const n = Math.max(2, Math.round(L / (api.LOWMEM ? 1.5 : 1.05)));
      for (let k = 0; k < n; k++) {
        const u = k / n;
        lights.pushStatic(W3(a[0] + (c[0] - a[0]) * u, a[1] + (c[1] - a[1]) * u, eaveH), pal[k % pal.length], isAmato ? 0.92 : 0.72);
      }
    }
  }
  for (const idx of stopIndices) {
    const s = STOPS[idx];
    const lot = makeLot(s, pk, W3, api, 4.0);
    const [bx, by] = lot.pt(-9.2, 3.4);
    const gh = api.packGround(pk, bx, by);
    const [wx, , wz] = W3(bx, by, 0);
    const ring = new THREE.Mesh(new THREE.RingGeometry(0.95, 1.30, 28), new THREE.MeshBasicMaterial({ color: 0xffd154, side: THREE.DoubleSide, transparent: true, opacity: 0.65 }));
    ring.rotation.x = -Math.PI / 2; ring.position.set(wx, gh + 0.12, wz); g.add(ring);
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: api.labelTex(`STOP ${s.num} · ${s.address}`, '#101828', '#ffd866', 512, 72, 28), transparent: true, depthTest: false }));
    sp.scale.set(3.6, 0.52, 1); sp.position.set(wx, gh + 3.2, wz); g.add(sp);
    STATE.beacons.push({ ring, sp, idx, x: bx, y: by, baseY: gh + 3.2 });
  }
}

/* ============================================================================
   PLANTRIP AUDIO TOUR CONTROLLER & 8-STOP RESPONSIVE HUD
============================================================================ */
function ensureHudStyles() {
  if (document.getElementById('mvxStyle')) return;
  const st = document.createElement('style');
  st.id = 'mvxStyle';
  st.textContent = `
    #mvxHud {
      position: fixed;
      left: 16px;
      bottom: calc(env(safe-area-inset-bottom, 0px) + 16px);
      z-index: 12;
      width: min(416px, calc(100vw - 24px));
      background: rgba(11, 18, 34, 0.90);
      backdrop-filter: blur(12px);
      -webkit-backdrop-filter: blur(12px);
      border: 1.5px solid rgba(255, 212, 102, 0.45);
      border-radius: 18px;
      box-shadow: 0 10px 30px rgba(0, 0, 0, 0.45);
      color: #f6f8ff;
      font: 600 13px/1.3 Nunito, system-ui, -apple-system, sans-serif;
      padding: 10px 12px;
      box-sizing: border-box;
      pointer-events: auto;
      user-select: none;
    }
    #mvxHud[hidden] { display: none !important; }
    #mvxHud .mvx-top { display: flex; align-items: center; justify-content: space-between; gap: 8px; margin-bottom: 5px; }
    #mvxHud .mvx-badge { display: inline-flex; align-items: center; gap: 5px; font-size: 11px; font-weight: 800; letter-spacing: 0.03em; color: #ffd866; text-transform: uppercase; }
    #mvxHud .mvx-credit { font-size: 10.5px; color: rgba(215, 228, 255, 0.72); font-weight: 600; margin-left: auto; }
    #mvxHud .mvx-title { font-size: 14.5px; font-weight: 800; color: #ffffff; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    #mvxHud .mvx-sub { font-size: 11.5px; color: rgba(210, 232, 255, 0.82); margin-top: 2px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    #mvxHud .mvx-status { font-size: 11px; color: #7df5bd; margin-top: 4px; min-height: 15px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    #mvxHud .mvx-row { display: flex; align-items: center; gap: 5px; margin-top: 7px; flex-wrap: wrap; }
    #mvxHud .mvx-stops { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 4px; margin-top: 6px; }
    #mvxHud button {
      border: 1px solid rgba(255, 255, 255, 0.18); background: rgba(255, 255, 255, 0.10);
      color: #ffffff; border-radius: 10px; padding: 6px 9px;
      font: 700 12px/1 Nunito, system-ui, sans-serif; cursor: pointer;
      display: inline-flex; align-items: center; justify-content: center; gap: 4px;
      transition: background 0.15s, transform 0.1s;
    }
    #mvxHud button:active { transform: scale(0.96); }
    #mvxHud button.primary { background: linear-gradient(135deg, #1ea866, #13804e); border-color: rgba(125, 245, 189, 0.55); }
    #mvxHud button.pulse { box-shadow: 0 0 0 2px rgba(125, 245, 189, 0.7); }
    #mvxHud button.active-stop { background: rgba(255, 212, 102, 0.24); border-color: #ffd866; color: #ffe899; }
    #mvxHud button.mini-btn { padding: 4px 6px; font-size: 10.5px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    #mvxHud.collapsed .mvx-body { display: none; }
    body.touch #mvxHud {
      left: 50%; transform: translateX(-50%); top: calc(env(safe-area-inset-top, 0px) + 60px); bottom: auto;
      width: min(372px, calc(100vw - 18px)); padding: 7px 9px; border-radius: 14px;
    }
    body.touch #mvxHud .mvx-title { font-size: 13px; }
    body.touch #mvxHud .mvx-sub { display: none; }
    body.touch #mvxHud button { padding: 5px 7px; font-size: 11px; }
    body.touch #mvxHud .mvx-stops { grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 3px; }
    @media (max-width: 720px) {
      #mvxHud {
        left: 50%; transform: translateX(-50%); top: calc(env(safe-area-inset-top, 0px) + 60px); bottom: auto;
        width: min(372px, calc(100vw - 18px)); padding: 7px 9px; border-radius: 14px;
      }
      #mvxHud .mvx-title { font-size: 13px; }
      #mvxHud .mvx-sub { display: none; }
      #mvxHud button { padding: 5px 7px; font-size: 11px; }
    }
  `;
  document.head.appendChild(st);
}

function getAudioEl() {
  const T = STATE.tour;
  if (!T.audio) {
    const a = document.createElement('audio');
    a.preload = 'auto'; a.playsInline = true;
    a.addEventListener('ended', () => {
      T.playing = false;
      const cur = STOPS[T.activeIdx], nxt = STOPS[T.activeIdx + 1];
      T.statusText = nxt
        ? (nxt.packId === cur.packId ? `Finished · Follow the gold arrow to Stop ${nxt.num}!` : `Finished · Tap Next ⏭ to zap to Stop ${nxt.num} (${nxt.address})!`)
        : 'All 8 Stops Complete · Merry Christmas from Plantrip & Earthskip!';
      renderHud();
    });
    a.addEventListener('pause', () => { T.playing = false; renderHud(); });
    a.addEventListener('play', () => { T.playing = true; T.blocked = false; renderHud(); });
    T.audio = a;
  }
  return T.audio;
}

function playTourClip(clipUrl, label, clipKey, userInitiated = false) {
  const T = STATE.tour;
  if (!clipUrl) return;
  const a = getAudioEl();
  T.currentClip = clipUrl; T.currentLabel = label;
  if (clipKey) T.played[clipKey] = true;
  T.history.push({ t: Math.round((STATE.api?.time || 0) * 10) / 10, clipKey, clipUrl, label, userInitiated });
  if (a.getAttribute('data-src') !== clipUrl) { a.setAttribute('data-src', clipUrl); a.src = clipUrl; }
  a.currentTime = 0;
  const p = a.play();
  if (p && typeof p.then === 'function') {
    p.then(() => { T.playing = true; T.blocked = false; T.statusText = `🔊 ${label}`; renderHud(); })
     .catch(() => { T.playing = false; T.blocked = true; T.statusText = `Tap ▶ Play to hear: ${label}`; renderHud(); });
  } else {
    T.playing = true; T.statusText = `🔊 ${label}`; renderHud();
  }
}

function updateGuideForStop(idx) {
  const cur = STOPS[idx], nxt = STOPS[idx + 1];
  if (nxt && nxt.packId === cur.packId && STATE.place) {
    STATE.api?.setGuide(STATE.place, nxt.viewPt[0], nxt.viewPt[1], `Stop ${nxt.num} · ${nxt.address}`);
  } else {
    STATE.api?.setGuide(STATE.place, null, null, '');
  }
}

async function selectStop(idx, teleport = false, autoPlay = false) {
  const T = STATE.tour, api = STATE.api, P = STATE.place;
  if (!P || !api) return;
  idx = ((idx % STOPS.length) + STOPS.length) % STOPS.length;
  const s = STOPS[idx];
  T.activeIdx = idx;
  T.visited[idx] = true;
  renderHud();
  if (teleport) {
    T.switching = true;
    T.statusText = `Loading Stop ${s.num} · ${s.address}...`;
    renderHud();
    if (STATE.packs[s.packId]) {
      api.teleportLocal(P, s.viewPt[0], s.viewPt[1], s.viewAng);
    } else if (api.loadAndTeleport) {
      await api.loadAndTeleport(P, s.packId, s.viewPt[0], s.viewPt[1], s.viewAng);
    }
    T.switching = false;
    api.setSkyHour(STATE.nightOn ? 21.5 : 14.0);
    api.banner(`🎄 Stop ${s.num} of ${STOPS.length} · ${s.address}`, s.title);
  }
  updateGuideForStop(idx);
  if (autoPlay && s.arrivalClip) {
    playTourClip(s.arrivalClip, `Stop ${s.num} · ${s.title}`, `${idx}:arrival`, teleport);
  }
  renderHud();
}

function triggerPreciadosSnow() {
  const sys = STATE.snowSystems.find(x => x.id === 'preciados');
  if (!sys) return;
  sys.active = true; sys.timer = 14; sys.pts.visible = true; sys.pts.material.opacity = 0.88;
  STATE.preciadosSnowCooldown = 12;
  STATE.api?.banner('❄️ Snow Activated!', '26892 Preciados Drive · Synchronized Pixel Show');
  STATE.api?.sfx?.(880, 0.12, 'triangle', 0.04, 0);
  STATE.api?.sfx?.(1174, 0.14, 'triangle', 0.04, 0.09);
}

function buildHud() {
  ensureHudStyles();
  let el = document.getElementById('mvxHud');
  if (el) { STATE.tour.hud = el; return el; }
  el = document.createElement('div');
  el.id = 'mvxHud'; el.hidden = true;
  const stopBtns = STOPS.map((s, i) => `<button type="button" class="mini-btn" data-stop="${i}">${s.num}·${s.short}</button>`).join('');
  el.innerHTML = `
    <div class="mvx-top">
      <span class="mvx-badge">🎄 Plantrip Top 8 Audio Tour</span>
      <span class="mvx-credit">by Plantrip</span>
      <button type="button" class="mini-btn" id="mvxMinBtn" title="Minimize / Expand">▾</button>
    </div>
    <div class="mvx-body">
      <div class="mvx-title" id="mvxTitle">Stop 1 of 8 · 25022 Spadra Lane</div>
      <div class="mvx-sub" id="mvxSub">Christmas on Spadra</div>
      <div class="mvx-status" id="mvxStatus">Ready · Tap Play for Plantrip Audio Tour</div>
      <div class="mvx-row">
        <button type="button" class="primary" id="mvxPlayBtn">▶ Play</button>
        <button type="button" id="mvxReplayBtn" title="Replay current stop">↺</button>
        <button type="button" id="mvxPrevBtn" title="Previous stop">⏮</button>
        <button type="button" id="mvxNextBtn" title="Next stop">Next ⏭</button>
        <button type="button" id="mvxSkyBtn" title="Toggle Night / Day sky">🌙 Night</button>
        <button type="button" id="mvxSnowBtn" style="display:none" title="Trigger snow at Preciados">❄️ Snow</button>
      </div>
      <div class="mvx-stops">${stopBtns}</div>
    </div>
  `;
  document.body.appendChild(el);
  el.addEventListener('pointerdown', e => e.stopPropagation());
  el.querySelector('#mvxMinBtn').onclick = () => {
    STATE.tour.minimized = !STATE.tour.minimized;
    el.classList.toggle('collapsed', STATE.tour.minimized);
    el.querySelector('#mvxMinBtn').textContent = STATE.tour.minimized ? '▸' : '▾';
  };
  el.querySelector('#mvxPlayBtn').onclick = () => {
    const T = STATE.tour, a = getAudioEl();
    if (T.playing) { a.pause(); T.statusText = 'Paused · Tap ▶ Play to resume'; renderHud(); }
    else if (T.currentClip && a.src && !a.ended && a.currentTime > 0.2) { a.play().catch(() => {}); }
    else { const s = STOPS[T.activeIdx]; playTourClip(s.arrivalClip, `Stop ${s.num} · ${s.title}`, `${T.activeIdx}:arrival`, true); }
  };
  el.querySelector('#mvxReplayBtn').onclick = () => { const s = STOPS[STATE.tour.activeIdx]; playTourClip(s.arrivalClip, `Stop ${s.num} · ${s.title}`, `${STATE.tour.activeIdx}:arrival`, true); };
  el.querySelector('#mvxPrevBtn').onclick = () => selectStop(STATE.tour.activeIdx - 1, true, true);
  el.querySelector('#mvxNextBtn').onclick = () => selectStop(STATE.tour.activeIdx + 1, true, true);
  el.querySelector('#mvxSkyBtn').onclick = () => { STATE.nightOn = !STATE.nightOn; STATE.api?.setSkyHour(STATE.nightOn ? 21.5 : 14.0); renderHud(); };
  el.querySelector('#mvxSnowBtn').onclick = () => triggerPreciadosSnow();
  el.querySelectorAll('[data-stop]').forEach(btn => {
    btn.onclick = () => selectStop(Number(btn.getAttribute('data-stop')), true, true);
  });
  STATE.tour.hud = el;
  return el;
}

function renderHud() {
  const el = STATE.tour.hud;
  if (!el) return;
  const T = STATE.tour, s = STOPS[T.activeIdx];
  el.querySelector('#mvxTitle').textContent = `Stop ${s.num} of ${STOPS.length} · ${s.address}`;
  el.querySelector('#mvxSub').textContent = `${s.title} — ${s.subtitle}`;
  el.querySelector('#mvxStatus').textContent = T.statusText;
  const playBtn = el.querySelector('#mvxPlayBtn');
  playBtn.textContent = T.playing ? '⏸ Pause' : '▶ Play';
  playBtn.classList.toggle('pulse', !T.playing && T.blocked);
  el.querySelector('#mvxSkyBtn').textContent = STATE.nightOn ? '🌙 Night' : '☀️ Day';
  el.querySelector('#mvxSnowBtn').style.display = T.activeIdx === 1 ? 'inline-flex' : 'none';
  el.querySelectorAll('[data-stop]').forEach(btn => {
    btn.classList.toggle('active-stop', Number(btn.getAttribute('data-stop')) === T.activeIdx);
  });
}

/* ============================================================================
   MODULE EXPORTS: build(pk, g, W3, api) — called once per pack — & step(dt, api)
============================================================================ */
let _sharedMats = null;
function getSharedMats(api) {
  if (_sharedMats) return _sharedMats;
  const { THREE, std } = api;
  _sharedMats = {
    lawn: std(0x26482b, 0.92),
    ivyGreen: std(0x1f4524, 0.90),
    darkMulch: std(0x2d241c, 0.95),
    concrete: std(0xa8a49c, 0.88),
    pathStone: std(0xb9b0a0, 0.86),
    stoneStep: std(0x88847c, 0.86),
    stoneWall: std(0x6d675f, 0.90),
    creamStone: std(0xc8beab, 0.88),
    warmStucco: std(0xd8ccb8, 0.88),
    paleSiding: std(0xd2cfc6, 0.85),
    cedarSiding: std(0xa87d56, 0.86),
    gingerbread: std(0xb86828, 0.85),
    terracotta: std(0x9e5638, 0.84),
    whiteTrim: std(0xf2efe8, 0.72),
    whiteGarage: std(0xedeae2, 0.65),
    darkRoof: std(0x3a3d42, 0.85),
    darkGlass: std(0x1b2430, 0.25, 0.35),
    dark: std(0x22252a, 0.75),
    bark: std(0x4b382a, 0.92),
    palmTrunk: std(0x5c4a38, 0.92),
    darkFoliage: std(0x1d3b24, 0.90),
    darkPine: std(0x183d25, 0.88),
    palmFrond: std(0x1f5c2d, 0.85),
    mazeWall: std(0x3a4d74, 0.80),
    redDark: std(0x7c1d28, 0.78),
    vintageBlue: std(0x2b6cb0, 0.45, 0.25),
    silverMetal: std(0xcfd8e3, 0.32, 0.68),
    peach: std(0xf2c19b, 0.75),
    orange: std(0xf27d24, 0.6),
    red: std(0xc92a2a, 0.65),
    gold: std(0xf4c430, 0.35, 0.45),
    warmWindow: new THREE.MeshBasicMaterial({ color: 0xffdf9e }),
    warmWallGlow: new THREE.MeshBasicMaterial({ color: 0xfff0c8 }),
    snow: new THREE.MeshStandardMaterial({ color: 0xf4f7fc, emissive: 0x35435a, emissiveIntensity: 0.45, roughness: 0.7 }),
    redGlow: new THREE.MeshStandardMaterial({ color: 0xd92638, emissive: 0x6b1018, emissiveIntensity: 0.55, roughness: 0.55 }),
    elfGreen: new THREE.MeshStandardMaterial({ color: 0x22b84a, emissive: 0x105c22, emissiveIntensity: 0.6, roughness: 0.5 }),
    greenRoofGlow: new THREE.MeshStandardMaterial({ color: 0x2b7a42, emissive: 0x156e32, emissiveIntensity: 0.55, roughness: 0.75 }),
    iceBlueGlow: new THREE.MeshStandardMaterial({ color: 0x55aaff, emissive: 0x2266cc, emissiveIntensity: 0.75, roughness: 0.4 }),
    warmGoldGlow: new THREE.MeshStandardMaterial({ color: 0xffc857, emissive: 0x996611, emissiveIntensity: 0.65, roughness: 0.5 }),
    tanGingerGlow: new THREE.MeshStandardMaterial({ color: 0xe8c391, emissive: 0x6e4a22, emissiveIntensity: 0.55, roughness: 0.6 }),
    whiteTube: new THREE.MeshBasicMaterial({ color: 0xeaf6ff }),
    starGold: new THREE.MeshBasicMaterial({ color: 0xfff0a0 }),
    starWarm: new THREE.MeshBasicMaterial({ color: 0xfff5c4 }),
    c9Red: new THREE.MeshBasicMaterial({ color: 0xff3344 }),
    c9Yellow: new THREE.MeshBasicMaterial({ color: 0xffe044 }),
    c9Green: new THREE.MeshBasicMaterial({ color: 0x22f068 }),
    c9Blue: new THREE.MeshBasicMaterial({ color: 0x3399ff }),
    c9Orange: new THREE.MeshBasicMaterial({ color: 0xff8822 }),
    snowSprite: getSnowTex(api),
  };
  return _sharedMats;
}

export function build(pk, g, W3, api) {
  const { THREE, mulberry } = api;
  STATE.place = pk.place;
  STATE.packs[pk.id] = pk;
  STATE.api = api;
  if (STATE.builtPacks.has(pk.id)) return;
  STATE.builtPacks.add(pk.id);

  const R = mulberry(20261225 + pk.id.charCodeAt(0) * 97);
  const glowTex = getGlowSpriteTex(api);
  const mats = getSharedMats(api);
  const lights = makeLightBank(THREE, api.LOWMEM);

  if (pk.id === 'tour') {
    buildSpadra(pk, g, W3, api, lights, mats, R);
    buildPreciados(pk, g, W3, api, lights, mats, R);
    buildTerreno(pk, g, W3, api, lights, mats, R);
    buildNeighborhoodContext(pk, g, W3, api, lights, [0, 1, 2], R);
  } else if (pk.id === 'amato') {
    buildAmato(pk, g, W3, api, lights, mats, R);
    buildNeighborhoodContext(pk, g, W3, api, lights, [3], R);
  } else if (pk.id === 'buscador') {
    buildBuscador(pk, g, W3, api, lights, mats, R);
    buildNeighborhoodContext(pk, g, W3, api, lights, [4], R);
  } else if (pk.id === 'cosala') {
    buildCosala21921(pk, g, W3, api, lights, mats, R);
    buildCosala21906(pk, g, W3, api, lights, mats, R);
    buildCamargo(pk, g, W3, api, lights, mats, R);
    buildNeighborhoodContext(pk, g, W3, api, lights, [5, 6, 7], R);
  }

  // Static glowing lights cloud for this pack
  if (lights.sPos.length) {
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(lights.sPos, 3));
    geo.setAttribute('color', new THREE.Float32BufferAttribute(lights.sCol, 3));
    const pts = new THREE.Points(geo, new THREE.PointsMaterial({
      map: glowTex, vertexColors: true, size: api.LOWMEM ? 0.44 : 0.40,
      sizeAttenuation: true, transparent: true, opacity: 0.96, depthWrite: false, blending: THREE.AdditiveBlending,
    }));
    pts.frustumCulled = false; g.add(pts);
  }
  // Animated lights cloud for this pack
  if (lights.aPos.length) {
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(lights.aPos, 3));
    geo.setAttribute('color', new THREE.Float32BufferAttribute(lights.aCol, 3));
    const pts = new THREE.Points(geo, new THREE.PointsMaterial({
      map: glowTex, vertexColors: true, size: api.LOWMEM ? 0.50 : 0.46,
      sizeAttenuation: true, transparent: true, opacity: 0.98, depthWrite: false, blending: THREE.AdditiveBlending,
    }));
    pts.frustumCulled = false; g.add(pts);
    STATE.animClouds.push({ pts, meta: lights.aMeta });
  }

  buildHud();
  window.__MVX = {
    stops: STOPS, state: STATE, selectStop, triggerPreciadosSnow,
    toggleNight() { STATE.nightOn = !STATE.nightOn; STATE.api?.setSkyHour(STATE.nightOn ? 21.5 : 14.0); renderHud(); },
  };
}

const _tmpCol = { r: 0, g: 0, b: 0 };
function hslToRgb(h, s, l, out) {
  h = ((h % 1) + 1) % 1;
  const q = l < 0.5 ? l * (1 + s) : l + s - l * s, p = 2 * l - q;
  const hue = t => { t = ((t % 1) + 1) % 1; if (t < 1 / 6) return p + (q - p) * 6 * t; if (t < 0.5) return q; if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6; return p; };
  out.r = hue(h + 1 / 3); out.g = hue(h); out.b = hue(h - 1 / 3);
}

export function step(dt, api) {
  const pl = api.player;
  const here = pl?.placeId === 'mv_christmas';

  if (here !== STATE.inPlace) {
    STATE.inPlace = here;
    const hud = STATE.tour.hud;
    if (here) {
      if (hud) hud.hidden = false;
      STATE.nightOn = true;
      api.setSkyHour(21.5);
      // Detect which stop the player landed closest to (works for ?place=christmas, ?place=amato, ?place=cosala, etc.!)
      let nearestIdx = 0, bestD = 1e9;
      if (pl.x != null) {
        STOPS.forEach((s, i) => { const d = Math.hypot(pl.x - s.viewPt[0], pl.y - s.viewPt[1]); if (d < bestD) { bestD = d; nearestIdx = i; } });
      }
      STATE.tour.activeIdx = nearestIdx;
      STATE.tour.visited[nearestIdx] = true;
      updateGuideForStop(nearestIdx);
      const s0 = STOPS[nearestIdx];
      if (!STATE.tour.played[`${nearestIdx}:arrival`] && s0.arrivalClip) {
        playTourClip(s0.arrivalClip, `Stop ${s0.num} · ${s0.title}`, `${nearestIdx}:arrival`, false);
      }
      renderHud();
    } else {
      if (hud) hud.hidden = true;
      if (STATE.tour.audio) STATE.tour.audio.pause();
      api.setSkyHour(null);
    }
  }

  if (!here) return;
  if (STATE.tour.hud) STATE.tour.hud.hidden = !!pl.paused;
  const t = api.time;

  // 1. Animate RGB Pixel Shows, Meteor Drips & Twinkling Lights across all loaded packs
  const showMode = Math.floor(t / 8) % 4;
  for (const cloud of STATE.animClouds) {
    const colAttr = cloud.pts.geometry.attributes.color;
    const arr = colAttr.array, meta = cloud.meta;
    for (let i = 0; i < meta.length; i++) {
      const m = meta[i];
      let r = m.br, g2 = m.bg, b = m.bb;
      if (m.kind === 'twinkle') {
        const tw = 0.72 + 0.28 * Math.sin(t * 4.5 + m.phase); r *= tw; g2 *= tw; b *= tw;
      } else if (m.kind === 'meteorDrip') {
        // Cascading meteor-shower white light pulse falling down the pine drip tubes (21921 Cosala!)
        const wave = ((t * 2.2 + m.r * 0.4 + m.h * 0.85) % 1 + 1) % 1;
        const glow = wave < 0.28 ? 1.0 - wave * 2.5 : 0.22;
        r = 0.90 * glow; g2 = 0.97 * glow; b = 1.0 * glow;
      } else if (m.kind === 'spadraMulti') {
        hslToRgb(m.h * 0.65 - t * 0.22 + m.r * 0.12, 0.92, 0.56, _tmpCol);
        r = _tmpCol.r; g2 = _tmpCol.g; b = _tmpCol.b;
      } else if (m.kind === 'precRoof' || m.kind === 'precTrim') {
        if (showMode === 0) { const w = 0.78 + 0.22 * Math.sin(t * 4 - m.r * 0.7); r = 0.08 * w; g2 = 1.0 * w; b = 0.52 * w; }
        else if (showMode === 1) { const alt = Math.sin(t * 5 - m.r * 1.4 - m.h * 1.2) > 0; r = alt ? 1.0 : 0.1; g2 = alt ? 0.18 : 1.0; b = alt ? 0.25 : 0.45; }
        else if (showMode === 2) { const w = 0.5 + 0.5 * Math.sin(t * 3.5 + m.r * 0.9); r = 0.2 * w; g2 = 0.95; b = 0.55 + 0.45 * w; }
        else { hslToRgb(m.r * 0.06 - t * 0.25, 0.95, 0.55, _tmpCol); r = _tmpCol.r; g2 = _tmpCol.g; b = _tmpCol.b; }
      } else if (m.kind === 'precIcicle') {
        const drip = 0.55 + 0.45 * Math.sin(t * 6.0 + m.h * 6.0 + m.phase); r = 0.85 * drip; g2 = 0.96 * drip; b = 1.0 * drip;
      } else if (m.kind === 'precFlake') {
        const pulse = 0.65 + 0.35 * Math.sin(t * 3.6 + m.phase);
        if (showMode === 3) { hslToRgb(m.r * 0.12 + t * 0.2, 0.95, 0.56, _tmpCol); r = _tmpCol.r * pulse; g2 = _tmpCol.g * pulse; b = _tmpCol.b * pulse; }
        else if (showMode === 1 && (m.r % 2 === 0)) { r = 1.0 * pulse; g2 = 0.25 * pulse; b = 0.30 * pulse; }
        else { r = 0.12 * pulse; g2 = 1.0 * pulse; b = 0.58 * pulse; }
      } else if (m.kind === 'precFlakeCenter') {
        const tw = 0.7 + 0.3 * Math.sin(t * 5.2 + m.phase); r = tw; g2 = tw; b = tw;
      } else if (m.kind === 'precMega') {
        if (showMode === 0) { const band = 0.45 + 0.55 * Math.sin(m.h * 12 - t * 5.0 + m.r * 2); r = 0.10 + 0.85 * (band > 0.7 ? 1 : 0); g2 = 0.98 * band; b = 0.52 * band; }
        else { hslToRgb(m.h * 0.8 - t * 0.35 + m.r / (Math.PI * 2), 0.95, 0.55, _tmpCol); r = _tmpCol.r; g2 = _tmpCol.g; b = _tmpCol.b; }
      } else if (m.kind === 'precMini' || m.kind === 'precCane') {
        const wave = 0.65 + 0.35 * Math.sin(t * 5.0 - m.h * 4.0 + m.phase);
        const redHit = showMode === 1 && Math.sin(t * 4 + m.phase) > 0.2;
        r = (redHit ? 1.0 : 0.1) * wave; g2 = (redHit ? 0.2 : 1.0) * wave; b = (redHit ? 0.25 : 0.55) * wave;
      }
      arr[i * 3] = r; arr[i * 3 + 1] = g2; arr[i * 3 + 2] = b;
    }
    colAttr.needsUpdate = true;
  }

  // 2. Spadra singing face-trees & Preciados LED matrix sign
  for (const fc of STATE.faceCanvases) {
    const bucket = Math.round((0.5 + 0.5 * Math.sin(t * 5.5 + fc.phase)) * 4);
    if (bucket !== fc.lastBucket) { fc.lastBucket = bucket; fc.drawFace(bucket / 4); fc.tex.needsUpdate = true; }
  }
  if (STATE.matrixSign) {
    const stepIdx = Math.floor(t / 3.2);
    if (stepIdx !== STATE.matrixSign.lastStep) { STATE.matrixSign.lastStep = stepIdx; STATE.matrixSign.drawMatrix(t); STATE.matrixSign.tex.needsUpdate = true; }
  }

  // 3. Camargo Animated Rotating Garland-Wrapped Ferris Wheel (keeping baskets upright!)
  if (STATE.ferrisWheel) {
    const ang = t * 0.55;
    STATE.ferrisWheel.wheelGrp.rotation.z = ang;
    for (const g2 of STATE.ferrisWheel.gondolas) g2.rotation.z = -ang;
  }

  // 4. 21921 Cosala Flying Santa Sleigh gliding smoothly over the rooftop!
  if (STATE.flyingSanta) {
    const fs = STATE.flyingSanta;
    const u = t * 0.45;
    const rPos = Math.sin(u) * 8.5, dPos = 14.5 + Math.cos(u * 2) * 2.5, hPos = fs.baseH + Math.sin(u * 2) * 0.9;
    const p = fs.lot.p3(rPos, dPos, hPos);
    const pNext = fs.lot.p3(Math.sin(u + 0.08) * 8.5, 14.5 + Math.cos((u + 0.08) * 2) * 2.5, fs.baseH + Math.sin((u + 0.08) * 2) * 0.9);
    fs.grp.position.set(p[0], p[1], p[2]);
    fs.grp.lookAt(pNext[0], pNext[1], pNext[2]);
    fs.grp.rotateY(-Math.PI / 2);
  }

  // 5. Snow systems (Spadra, Preciados interactive button, 21921 Cosala)
  for (const sys of STATE.snowSystems) {
    if (!sys.permanent && sys.timer > 0) {
      sys.timer -= dt;
      if (sys.timer <= 0) { sys.active = false; sys.pts.visible = false; }
      else if (sys.timer < 2.0) sys.pts.material.opacity = (sys.timer / 2.0) * 0.88;
    }
    if (!sys.active) continue;
    const pos = sys.pos, meta = sys.meta, lot = sys.lot;
    for (let i = 0; i < meta.length; i++) {
      const m = meta[i]; m.h -= m.vy * dt; m.r += Math.sin(t * 1.4 + m.drift) * 0.25 * dt;
      if (m.h < 0.05) { m.h = sys.hMax; m.r = sys.r0 + Math.random() * (sys.r1 - sys.r0); m.d = sys.d0 + Math.random() * (sys.d1 - sys.d0); }
      const w = lot.p3(m.r, m.d, m.h); pos[i * 3] = w[0]; pos[i * 3 + 1] = w[1]; pos[i * 3 + 2] = w[2];
    }
    sys.pts.geometry.attributes.position.needsUpdate = true;
  }

  // 6. Preciados snow button proximity trigger & pulsing ring
  if (STATE.preciadosSnowCooldown > 0) STATE.preciadosSnowCooldown -= dt;
  if (STATE.preciadosSnowRing) { const s = 0.92 + 0.14 * Math.sin(t * 4); STATE.preciadosSnowRing.scale.set(s, s, 1); }
  if (STATE.preciadosSnowBtn && pl.x != null && STATE.preciadosSnowCooldown <= 0) {
    if (Math.hypot(pl.x - STATE.preciadosSnowBtn[0], pl.y - STATE.preciadosSnowBtn[1]) < 2.4) triggerPreciadosSnow();
  }

  // 7. House PointLights (only enabled within 110 m for iPad perf) & Stop Beacons
  const nightScale = STATE.nightOn ? 1.0 : 0.25;
  for (const hl of STATE.houseLights) {
    const dist = pl.x != null ? Math.hypot(pl.x - hl.x, pl.y - hl.y) : 999;
    hl.light.visible = dist < 110; hl.light.intensity = hl.baseIntensity * nightScale;
  }
  for (const b of STATE.beacons) {
    const dist = pl.x != null ? Math.hypot(pl.x - b.x, pl.y - b.y) : 99;
    b.ring.material.opacity = 0.40 + 0.25 * Math.sin(t * 2.8 + b.idx);
    b.sp.visible = dist > 20; b.sp.position.y = b.baseY + 0.18 * Math.sin(t * 2.2 + b.idx);
  }

  // 8. Proximity Audio Tour Engine across all 8 stops (approach & arrival without overlapping!)
  if (pl.x != null && !STATE.tour.switching && t - STATE.tour.lastDistCheck > 0.15) {
    STATE.tour.lastDistCheck = t;
    const T = STATE.tour;
    // Check closest stop first so across-the-street Cosala stops (6 & 7) pick whichever side you walk toward!
    let closestArrival = -1, closestD = 1e9;
    STOPS.forEach((s, idx) => {
      const dist = Math.hypot(pl.x - s.viewPt[0], pl.y - s.viewPt[1]);
      if (dist <= s.arrivalDist && dist < closestD) { closestD = dist; closestArrival = idx; }
    });
    if (closestArrival >= 0) {
      const idx = closestArrival, s = STOPS[idx];
      if (T.activeIdx !== idx) {
        T.activeIdx = idx; T.visited[idx] = true;
        updateGuideForStop(idx);
        api.banner(`🎄 Stop ${s.num} · ${s.address}`, s.title);
        renderHud();
      }
      const key = `${idx}:arrival`;
      if (!T.played[key] && s.arrivalClip) playTourClip(s.arrivalClip, `Stop ${s.num} · ${s.title}`, key, false);
    } else {
      STOPS.forEach((s, idx) => {
        if (!s.approachClip) return;
        const dist = Math.hypot(pl.x - s.viewPt[0], pl.y - s.viewPt[1]);
        if (dist <= s.approachDist && dist > s.arrivalDist + 4) {
          const key = `${idx}:approach`;
          const awayFromActive = Math.hypot(pl.x - STOPS[T.activeIdx].viewPt[0], pl.y - STOPS[T.activeIdx].viewPt[1]) > 50;
          if (!T.played[key] && !T.played[`${idx}:arrival`] && (!T.playing || awayFromActive)) {
            playTourClip(s.approachClip, `Approaching Stop ${s.num} · ${s.address}`, key, false);
          }
        }
      });
    }
  }
}
