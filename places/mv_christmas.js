/* Mission Viejo Christmas Lights Audio Tour ("mvxm26" by Plantrip)
   Real-scale 3D recreations of the top 3 Mission Viejo Christmas light-contest houses
   in ONE walkable/drivable neighborhood pack (places/mv_christmas.json), paired with
   Plantrip's real approach & arrival audio tour narrations (assets/audio/mvxm26/*.mp3).

   MEASUREMENT SOURCES (see tools/place/PLAYBOOK.md — "Measure, don't eyeball"):
   - Pack frame: lat0 = 33.6007, lon0 = -117.663, kx = 92720, ky = 110940 (EPSG:4326 -> local m)
   - Coordinates, headings & tour facts: Plantrip mvxm26 manifest.json (stops 1, 2, 3)
   - Building footprints & addresses: OpenStreetMap (confirmed by addr:housenumber 25022, 26892, 25213)
   - Roof, ridge, eave, pad & tree heights: USGS 3DEP LiDAR (USGS_LPC_CA_SoCal_Wildfires_B1_2018_LAS_2019)
   - Visual layouts, light colors, tree placements & signs: real nighttime reference photos
     (spadra.jpg, preciados.jpg, terreno.jpg)
   - Sub-details not directly measurable from LiDAR/photos are explicitly marked GUESS.
   - Zero copyrighted/trademarked characters or third-party brand logos (generic holiday figures only).
*/

const STOPS = [
  {
    id: 'spadra',
    num: 1,
    address: '25022 Spadra Lane',
    title: 'Christmas on Spadra',
    subtitle: '2025 1st Place Winner · ~500,000 lights · 5 rooftop mega-trees · 88.3 FM',
    // Plantrip mvxm26 manifest (33.59966, -117.66319) + OSM addr:housenumber=25022
    street: [-15.38, -124.19],
    into: [0.9534, 0.3017],    // unit vector street -> house (+d)
    right: [0.3017, -0.9534],  // unit vector photo-left -> photo-right (+r)
    viewPt: [-17.3, -124.8],   // street viewpoint facing facade
    viewAng: -0.3064,          // Earthskip heading atan2(-dy, dx)
    approachClip: null,
    arrivalClip: 'assets/audio/mvxm26/spadra-arrival.mp3',
    approachDist: 0,
    arrivalDist: 38,
  },
  {
    id: 'preciados',
    num: 2,
    address: '26892 Preciados Drive',
    title: 'Synchronized Pixel Show',
    subtitle: '25,000 animated RGB pixels · 88.3 FM · Interactive snow button',
    // Plantrip mvxm26 manifest (33.60179, -117.66120) + OSM addr:housenumber=26892 (south side of street)
    street: [170.65, 113.25],
    into: [-0.1047, -0.9945],
    right: [-0.9945, 0.1047],
    viewPt: [170.85, 115.6],
    viewAng: 1.6757,
    approachClip: 'assets/audio/mvxm26/preciados-approach.mp3',
    arrivalClip: 'assets/audio/mvxm26/preciados-arrival.mp3',
    approachDist: 135,
    arrivalDist: 36,
  },
  {
    id: 'terreno',
    num: 3,
    address: '25213 Terreno Drive',
    title: "Children's Storybook Christmas",
    subtitle: 'Most Creative Theme (3×) · Blue-lit palms & giant C9 bulbs',
    // Plantrip mvxm26 manifest (33.59683, -117.66422) + OSM addr:housenumber=25213
    street: [-133.60, -425.78],
    into: [0.4593, -0.8883],
    right: [-0.8883, -0.4593],
    viewPt: [-135.4, -424.6],
    viewAng: 1.0936,
    approachClip: 'assets/audio/mvxm26/terreno-approach.mp3',
    arrivalClip: 'assets/audio/mvxm26/terreno-arrival.mp3',
    approachDist: 145,
    arrivalDist: 36,
  },
];

// Runtime module state (populated in build(), ticked in step())
const STATE = {
  pk: null,
  api: null,
  inPlace: false,
  nightOn: true,
  // Animated light cloud (RGB pixels, snowflakes, mega-tree waves, twinkle)
  animPts: null,
  animMeta: [],       // [{ kind, r, h, phase, baseR, baseG, baseB }]
  // Animated singing face-tree textures (Spadra)
  faceCanvases: [],
  // Animated LED matrix fence sign (Preciados)
  matrixSign: null,
  // Falling snow systems
  snowSystems: [],    // [{ pts, pos, vel, box, active, timer, permanent }]
  preciadosSnowBtn: null, // [x, y] pack coords of "Press for Snow" button
  preciadosSnowRing: null,
  preciadosSnowCooldown: 0,
  // Accent point lights (only enabled near player)
  houseLights: [],    // [{ light, x, y, baseIntensity }]
  // Beacon rings for Stops 1, 2, 3
  beacons: [],
  // Audio tour engine
  tour: {
    activeIdx: 0,
    audio: null,
    playing: false,
    blocked: false,
    currentClip: null,
    currentLabel: '',
    played: {},       // clipKey -> true
    visited: {},      // stopIdx -> true
    hud: null,
    minimized: false,
    lastDistCheck: 0,
    statusText: 'Ready · Tap Play for Plantrip Audio Tour',
    history: [],      // debug log of audio events for automated tests
  },
};

/* ---------- Coordinate & Collision Helpers ---------- */
function makeLot(stop, pk, W3, api) {
  const [sx, sy] = stop.street;
  const [dx, dy] = stop.into;
  const [rx, ry] = stop.right;
  // Anchor baseY at the curb/sidewalk edge (d = 5.5 m from street center)
  const pt = (r, d) => [sx + rx * r + dx * d, sy + ry * r + dy * d];
  const curb = pt(0, 5.5);
  const baseY = api.packGround(pk, curb[0], curb[1]);
  // Rotation around Y so Three.js local +X = +d (into house) and +Z = +r (photo right)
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

// Triangular gable prism spanning r0..r1, depth d0..d1, eave h0 -> peak hPeak at rPeak
function lotGablePrism(THREE, lot, r0, r1, rPeak, d0, d1, h0, hPeak, mat) {
  const shape = new THREE.Shape();
  shape.moveTo(r0, h0);
  shape.lineTo(r1, h0);
  shape.lineTo(rPeak, hPeak);
  shape.closePath();
  const geo = new THREE.ExtrudeGeometry(shape, { depth: d1 - d0, bevelEnabled: false });
  // ExtrudeGeometry builds in XY extruded along +Z; map X -> +r (local Z), Y -> +h (local Y), Z -> +d (local X)
  // Rotate -PI/2 around Y maps (x, y, z) -> (-z, y, x); instead remap vertices cleanly in lot frame!
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const r = pos.getX(i), h = pos.getY(i), d = d0 + pos.getZ(i);
    const w = lot.p3(r, d, h);
    pos.setXYZ(i, w[0], w[1], w[2]);
  }
  geo.computeVertexNormals();
  return new THREE.Mesh(geo, mat);
}

// Sloped roof plane quad from (r0..r1, dFront @ hFront) to (r0..r1, dBack @ hBack) with thickness
function lotSlopedSlab(THREE, lot, r0, r1, dFront, hFront, dBack, hBack, thick, mat) {
  const dd = dBack - dFront, dh = hBack - hFront;
  const len = Math.hypot(dd, dh);
  const pitch = Math.atan2(dh, dd);
  const m = new THREE.Mesh(new THREE.BoxGeometry(len, thick, Math.abs(r1 - r0)), mat);
  const pos = lot.p3((r0 + r1) * 0.5, (dFront + dBack) * 0.5, (hFront + hBack) * 0.5);
  m.position.set(pos[0], pos[1], pos[2]);
  m.rotation.order = 'YXZ';
  m.rotation.y = lot.rotY;
  m.rotation.z = pitch;
  return m;
}

/* ---------- Soft Glowing Light Sprite Texture (iPad-safe via api.canvasTex) ---------- */
function makeGlowSpriteTex(api) {
  return api.canvasTex(64, 64, c => {
    const g = c.createRadialGradient(32, 32, 1, 32, 32, 31);
    g.addColorStop(0.0, 'rgba(255,255,255,1)');
    g.addColorStop(0.24, 'rgba(255,255,255,0.95)');
    g.addColorStop(0.55, 'rgba(255,255,255,0.38)');
    g.addColorStop(1.0, 'rgba(255,255,255,0)');
    c.fillStyle = g;
    c.fillRect(0, 0, 64, 64);
  });
}

function makeSnowTex(api) {
  return api.canvasTex(32, 32, c => {
    const g = c.createRadialGradient(16, 16, 1, 16, 16, 15);
    g.addColorStop(0, 'rgba(255,255,255,0.95)');
    g.addColorStop(0.6, 'rgba(230,245,255,0.55)');
    g.addColorStop(1, 'rgba(255,255,255,0)');
    c.fillStyle = g;
    c.fillRect(0, 0, 32, 32);
  });
}

/* ---------- Light Point Accumulators (2 draw calls for 15,000+ lights!) ---------- */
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

  // Line of bulbs between two lot-local points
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

  // Cone mega-tree of light strands (used for Spadra's 5 rooftop mega-trees & Preciados's pixel mega-tree)
  const addMegaTree = (lot, rC, dC, hBase, H, rBot, rTop, strands, perStrand, colorFn, animKind = null) => {
    const nStrands = lowmem ? Math.max(10, Math.round(strands * 0.65)) : strands;
    const nPer = lowmem ? Math.max(12, Math.round(perStrand * 0.7)) : perStrand;
    for (let s = 0; s < nStrands; s++) {
      const ang = (s / nStrands) * Math.PI * 2;
      const ca = Math.cos(ang), sa = Math.sin(ang);
      for (let k = 0; k <= nPer; k++) {
        const u = k / nPer; // 0 = bottom, 1 = top
        const rad = rBot * (1 - u) + rTop * u;
        const r = rC + ca * rad;
        const d = dC + sa * rad;
        const h = hBase + u * H;
        const w = lot.p3(r, d, h);
        const hex = typeof colorFn === 'function' ? colorFn(s, k, u, ang) : colorFn;
        if (animKind) pushAnim(w, hex, animKind, ang, u, s * 0.3 + k * 0.15);
        else pushStatic(w, hex);
      }
    }
  };

  return { sPos, sCol, aPos, aCol, aMeta, pushStatic, pushAnim, addLine, addMegaTree };
}

/* ---------- 5-Point Glowing Star Helper ---------- */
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
  // Orient star facing the street (-d)
  const m = new THREE.Mesh(geo, mat);
  const pos = lot.p3(r, d, h);
  m.position.set(pos[0], pos[1], pos[2]);
  m.rotation.y = lot.rotY - Math.PI / 2;
  grp.add(m);
  return m;
}

/* ---------- Textured Sign Plane Facing Street (-d) ---------- */
function addSignPlane(THREE, g, lot, r, d, h, w, hh, tex, tiltX = 0) {
  const mat = new THREE.MeshBasicMaterial({ map: tex, transparent: true, side: THREE.DoubleSide });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, hh), mat);
  const pos = lot.p3(r, d, h);
  m.position.set(pos[0], pos[1], pos[2]);
  m.rotation.order = 'YXZ';
  m.rotation.y = lot.rotY - Math.PI / 2;
  if (tiltX) m.rotation.x = tiltX;
  g.add(m);
  return m;
}

/* ---------- Generic Holiday Figures (NO copyrighted characters!) ---------- */
function addSnowman(THREE, grp, lot, r, d, h0, scale, mats) {
  const addBall = (rad, y, mat) => {
    const m = new THREE.Mesh(new THREE.SphereGeometry(rad * scale, 10, 8), mat);
    const p = lot.p3(r, d, h0 + y * scale);
    m.position.set(p[0], p[1], p[2]);
    grp.add(m);
  };
  addBall(0.52, 0.48, mats.snow);
  addBall(0.38, 1.18, mats.snow);
  addBall(0.28, 1.72, mats.snow);
  // Black top hat
  const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.34 * scale, 0.34 * scale, 0.06 * scale, 10), mats.dark);
  const pB = lot.p3(r, d, h0 + 1.96 * scale); brim.position.set(pB[0], pB[1], pB[2]); grp.add(brim);
  const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.22 * scale, 0.24 * scale, 0.34 * scale, 10), mats.dark);
  const pC = lot.p3(r, d, h0 + 2.15 * scale); crown.position.set(pC[0], pC[1], pC[2]); grp.add(crown);
  // Red scarf + carrot nose
  const scarf = new THREE.Mesh(new THREE.CylinderGeometry(0.30 * scale, 0.32 * scale, 0.12 * scale, 10), mats.red);
  const pS = lot.p3(r, d, h0 + 1.48 * scale); scarf.position.set(pS[0], pS[1], pS[2]); grp.add(scarf);
  const nose = new THREE.Mesh(new THREE.ConeGeometry(0.06 * scale, 0.26 * scale, 6), mats.orange);
  const pN = lot.p3(r, d - 0.28 * scale, h0 + 1.72 * scale);
  nose.position.set(pN[0], pN[1], pN[2]);
  nose.rotation.order = 'YXZ';
  nose.rotation.y = lot.rotY;
  nose.rotation.z = Math.PI / 2; // points toward -d (street)
  grp.add(nose);
}

function addGiantSanta(THREE, grp, lot, r, d, h0, scale, mats) {
  // Festive inflatable Santa holding a wrapped red gift (inspired by terreno.jpg far-left & spadra.jpg)
  const put = (geo, dr, dd, dh, mat) => {
    const m = new THREE.Mesh(geo, mat);
    const p = lot.p3(r + dr * scale, d + dd * scale, h0 + dh * scale);
    m.position.set(p[0], p[1], p[2]);
    m.rotation.y = lot.rotY;
    grp.add(m);
  };
  // Boots
  put(new THREE.CylinderGeometry(0.22 * scale, 0.24 * scale, 0.45 * scale, 8), -0.28, 0, 0.22, mats.dark);
  put(new THREE.CylinderGeometry(0.22 * scale, 0.24 * scale, 0.45 * scale, 8), 0.28, 0, 0.22, mats.dark);
  // Red coat + white trim + black belt + gold buckle
  put(new THREE.CylinderGeometry(0.62 * scale, 0.82 * scale, 1.55 * scale, 12), 0, 0, 1.15, mats.redGlow);
  put(new THREE.CylinderGeometry(0.84 * scale, 0.84 * scale, 0.16 * scale, 12), 0, 0, 0.45, mats.snow);
  put(new THREE.CylinderGeometry(0.75 * scale, 0.75 * scale, 0.16 * scale, 12), 0, 0, 1.05, mats.dark);
  put(new THREE.BoxGeometry(0.12 * scale, 0.22 * scale, 0.26 * scale), 0, -0.74, 1.05, mats.gold);
  // Head + beard + Santa hat
  put(new THREE.SphereGeometry(0.42 * scale, 10, 8), 0, 0, 2.15, mats.peach);
  put(new THREE.SphereGeometry(0.44 * scale, 10, 8), 0, -0.22, 1.92, mats.snow);
  put(new THREE.CylinderGeometry(0.46 * scale, 0.46 * scale, 0.16 * scale, 10), 0, 0, 2.48, mats.snow);
  put(new THREE.ConeGeometry(0.42 * scale, 0.82 * scale, 10), 0, 0, 2.95, mats.redGlow);
  put(new THREE.SphereGeometry(0.14 * scale, 8, 6), 0, 0, 3.38, mats.snow);
  // Wrapped gift held on left side
  put(new THREE.BoxGeometry(0.55 * scale, 0.55 * scale, 0.55 * scale), -0.82, -0.32, 1.35, mats.redGlow);
  put(new THREE.BoxGeometry(0.58 * scale, 0.10 * scale, 0.58 * scale), -0.82, -0.32, 1.35, mats.gold);
  put(new THREE.BoxGeometry(0.10 * scale, 0.58 * scale, 0.58 * scale), -0.82, -0.32, 1.35, mats.gold);
}

/* ============================================================================
   STOP 1 — 25022 SPADRA LANE ("Christmas on Spadra", 2025 1st Place Winner)
   Measured from USGS 3DEP LiDAR + OSM addr:housenumber=25022 + spadra.jpg:
   - OSM footprint: r in [-11.4, +5.0] (16.5 m wide), d in [13.9, 31.3] (17.4 m deep)
   - Flat lot (z_street = 167.16 m, z_front_yard = 167.18 m)
   - Main 2-story/split roof: lower front eave 3.2 m -> upper roof deck 5.4..6.8 m
   - 5 towering rooftop mega-trees (left->right): emerald green, multicolor, tall gold,
     icy-blue w/ glowing 5-point star, tall gold
   - Lower sloped roof blanketed in warm-white fairy lights + 2 glowing green singing face-trees
   - Left giant deciduous shade trees (15–22 m per LiDAR) draped in warm-white & multicolor lights
   - Far right 7 m fan palm lit green/red/blue
   - Walkable front yard North Pole with glowing arches, mini trees, gingerbread workshop & falling snow
============================================================================ */
function buildSpadra(pk, g, W3, api, lights, mats, R) {
  const { THREE } = api;
  const stop = STOPS[0];
  const lot = makeLot(stop, pk, W3, api);
  const grp = new THREE.Group();

  // Solid house collision (front yard d=6..13.5 stays 100% walkable!)
  addSolidBox(pk, lot, -11.4, 5.2, 13.8, 31.2, 7.0);

  // Lawn & front walkway pad (extends -1.2 m down so never floats)
  grp.add(lotBox(THREE, lot, -15.5, 7.5, 5.2, 14.2, -1.2, 0.04, mats.lawn));
  // Concrete driveway / North Pole walk-in path on left-center
  grp.add(lotBox(THREE, lot, -11.0, -5.5, 5.2, 14.0, 0.03, 0.08, mats.concrete));
  grp.add(lotBox(THREE, lot, -3.5, 3.8, 5.2, 13.6, 0.03, 0.08, mats.pathStone));

  // Main house massing (two wings per OSM footprint + LiDAR profile)
  // Left 1-story/garage wing: r = -11.2..-4.4, d = 14.0..29.5, eave 3.2 m
  grp.add(lotBox(THREE, lot, -11.2, -4.4, 14.0, 29.5, -1.2, 3.3, mats.warmStucco));
  // Right/main 2-story wing: r = -4.6..+5.0, d = 14.2..30.5
  grp.add(lotBox(THREE, lot, -4.6, 5.0, 14.2, 30.5, -1.2, 3.4, mats.warmStucco));
  // Upper story setback behind the famous sloped front roof blanket (d = 17.6..29.8, h = 3.4..6.6)
  grp.add(lotBox(THREE, lot, -4.6, 4.9, 17.6, 29.8, 3.2, 6.6, mats.warmStucco));
  // Warm interior glow windows on main facade
  for (const [ra, rb] of [[-9.6, -6.0], [-3.4, -1.2], [1.0, 3.6]]) {
    grp.add(lotBox(THREE, lot, ra, rb, 13.9, 14.25, 0.9, 2.5, mats.warmWindow));
  }

  // Lower sloped front roof (left + main wings, blanketed in warm-white lights as in spadra.jpg!)
  grp.add(lotSlopedSlab(THREE, lot, -11.4, -4.4, 13.4, 3.1, 18.2, 4.6, 0.25, mats.darkRoof));
  grp.add(lotSlopedSlab(THREE, lot, -4.8, 5.3, 13.2, 3.1, 17.8, 5.25, 0.26, mats.darkRoof));
  // Upper flat/decked roof platform supporting the 5 mega-trees & rooftop inflatables
  grp.add(lotBox(THREE, lot, -11.3, -4.4, 18.0, 29.6, 4.4, 5.1, mats.darkRoof));
  grp.add(lotBox(THREE, lot, -4.8, 5.2, 17.6, 30.0, 6.4, 6.9, mats.darkRoof));

  // Upper illuminated gallery fascia wall (bright white glowing front band seen in spadra.jpg at h = 5.2..6.6)
  grp.add(lotBox(THREE, lot, -4.7, 5.1, 17.45, 17.8, 5.2, 6.6, mats.warmWallGlow));

  // DENSE WARM-WHITE FAIRY LIGHT BLANKET across lower sloped roofs (signature look of spadra.jpg!)
  const warmPal = [0xfff2c6, 0xffe6a3, 0xfff8dc, 0xffd880];
  // Main front roof slope: r = -4.6..5.1, d = 13.3..17.6, h = 3.25..5.35
  const rowStep = api.LOWMEM ? 0.34 : 0.24;
  const colStep = api.LOWMEM ? 0.34 : 0.23;
  for (let u = 0; u <= 1; u += rowStep / 4.5) {
    const d = 13.3 + u * 4.35;
    const h = 3.22 + u * 2.08;
    for (let r = -4.6; r <= 5.1; r += colStep) {
      const jit = (R() - 0.5) * 0.14;
      const w = lot.p3(r + jit, d, h + 0.16);
      const col = warmPal[(R() * warmPal.length) | 0];
      if (R() < 0.25) lights.pushAnim(w, col, 'twinkle', r, h, R() * 6.28);
      else lights.pushStatic(w, col, 1.0);
    }
  }
  // Left garage roof slope warm-white blanket (r = -11.2..-4.6, d = 13.5..18.0, h = 3.2..4.65)
  for (let u = 0; u <= 1; u += (rowStep * 1.2) / 4.5) {
    const d = 13.5 + u * 4.5;
    const h = 3.18 + u * 1.48;
    for (let r = -11.1; r <= -4.6; r += colStep * 1.15) {
      const w = lot.p3(r + (R() - 0.5) * 0.14, d, h + 0.15);
      lights.pushStatic(w, warmPal[(R() * warmPal.length) | 0], 0.95);
    }
  }
  // Upper illuminated gallery curtain lights (h = 5.3..6.65, r = -4.6..5.0)
  for (let h = 5.35; h <= 6.65; h += 0.28) {
    for (let r = -4.5; r <= 4.9; r += 0.28) {
      const w = lot.p3(r, 17.35, h);
      lights.pushStatic(w, (R() < 0.15 ? 0x99e0ff : 0xfff5d4), 1.0);
    }
  }
  // Multicolor accent string along the upper roof deck edge (r = -4.7..5.1, d = 17.3, h = 6.72)
  const multiPal = [0xff2e4c, 0x22ff77, 0x33aaff, 0xffcc22, 0xcc44ff];
  lights.addLine(lot, -4.7, 17.3, 6.72, 5.1, 17.3, 6.72, 0.38, i => multiPal[i % multiPal.length], 'twinkle');
  // Eave icicle / multicolor fringe along front gutter (r = -11.2..5.2, d = 13.15, h = 3.05)
  lights.addLine(lot, -11.2, 13.15, 3.08, 5.2, 13.15, 3.08, 0.35, i => (i % 3 === 0 ? 0xff4466 : i % 3 === 1 ? 0x66ccff : 0xfff2c0));

  // TWO GLOWING GREEN SINGING FACE-TREES on the main sloped roof (exact match to spadra.jpg!)
  // Animated canvas textures via api.canvasTex (mouth opens/closes in step())
  for (const [idx, rFace] of [[-1.95, 0], [2.15, 1]].map(([r, i]) => [i, r])) {
    const cv = document.createElement('canvas');
    cv.width = 256; cv.height = 256;
    const ctx = cv.getContext('2d');
    const drawFace = (mouthOpen) => {
      ctx.clearRect(0, 0, 256, 256);
      // Dark semi-opaque backing so the glowing neon green pops against the warm-white roof
      ctx.fillStyle = 'rgba(18, 32, 42, 0.84)';
      ctx.beginPath();
      ctx.moveTo(128, 22); ctx.lineTo(192, 92); ctx.lineTo(166, 92);
      ctx.lineTo(212, 152); ctx.lineTo(182, 152); ctx.lineTo(230, 212);
      ctx.lineTo(26, 212); ctx.lineTo(74, 152); ctx.lineTo(44, 152);
      ctx.lineTo(90, 92); ctx.lineTo(64, 92); ctx.closePath();
      ctx.fill();
      // Crisp bright neon-green Christmas tree outline
      ctx.strokeStyle = '#33ff99';
      ctx.shadowColor = '#00ff88';
      ctx.shadowBlur = 14;
      ctx.lineWidth = 10;
      ctx.lineJoin = 'round';
      ctx.stroke();
      ctx.shadowBlur = 0;
      // Big friendly glowing white eyes with dark pupils
      for (const ex of [104, 152]) {
        ctx.fillStyle = '#ffffff';
        ctx.beginPath(); ctx.ellipse(ex, 118, 17, 23, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#111622';
        ctx.beginPath(); ctx.arc(ex + (idx === 0 ? 3 : -3), 120, 8, 0, Math.PI * 2); ctx.fill();
      }
      // Animated singing mouth
      ctx.strokeStyle = '#66ffcc';
      ctx.lineWidth = 6;
      ctx.beginPath();
      if (mouthOpen > 0.45) {
        ctx.fillStyle = '#18242e';
        ctx.ellipse(128, 174, 34, 14 + mouthOpen * 14, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      } else {
        ctx.arc(128, 162, 28, 0.2, Math.PI - 0.2);
        ctx.stroke();
      }
    };
    drawFace(0.6);
    const tex = new THREE.CanvasTexture(api.shrinkCanvas(cv));
    tex.colorSpace = THREE.SRGBColorSpace;
    // Lift clearly above the sloped warm-white roof blanket so full neon tree & singing mouth show cleanly (spadra.jpg!)
    addSignPlane(THREE, g, lot, rFace, 14.55, 4.72, 2.35, 2.15, tex, -0.40);
    STATE.faceCanvases.push({ cv, ctx, tex, drawFace, phase: idx * 2.1, lastBucket: -1 });
  }

  // FIVE TOWERING ROOFTOP MEGA-TREES (left -> right, exact color sequence from spadra.jpg!)
  // Dimensions: base on upper/side roofs, rising 5.5 m to 8.6 m above roofline (GUESS +-0.8 m from photo ratio to house width)
  // 1. Emerald Green mega-tree (left roof)
  lights.addMegaTree(lot, -6.2, 18.8, 4.9, 5.6, 1.35, 0.08, 18, 22, (s, k) => (k % 5 === 0 ? 0x66ffaa : 0x00ee66), 'twinkle');
  // 2. Multicolor purple/blue/red/green mega-tree
  lights.addMegaTree(lot, -4.3, 19.2, 5.1, 6.4, 1.4, 0.08, 20, 24, (s, k) => multiPal[(s + k) % multiPal.length], 'spadraMulti');
  // 3. Tall Warm-Gold mega-tree (left of center star tree)
  lights.addMegaTree(lot, -1.7, 20.0, 6.7, 8.2, 1.75, 0.10, 24, 30, (s, k) => (k % 4 === 0 ? 0xfff9dd : 0xffdf88), 'twinkle');
  // 4. Icy-Blue & Pure-White mega-tree topped with a glowing 5-point GOLD STAR!
  lights.addMegaTree(lot, 0.75, 19.6, 6.7, 7.2, 1.85, 0.10, 24, 28, (s, k) => (s % 2 === 0 ? 0xbbeeff : 0x66ccff), 'twinkle');
  addStar(THREE, grp, lot, 0.75, 19.6, 14.35, 0.72, mats.starGold);
  // 5. Tall Warm-Gold mega-tree (rightmost tallest peak)
  lights.addMegaTree(lot, 3.05, 20.2, 6.7, 8.6, 1.85, 0.10, 24, 30, (s, k) => (k % 3 === 0 ? 0xfff8d6 : 0xffd978), 'twinkle');

  // Subtle dark internal center poles for the 5 mega-trees so they have crisp daytime silhouettes too
  for (const [rT, dT, hB, hT] of [[-6.2, 18.8, 4.9, 5.6], [-4.3, 19.2, 5.1, 6.4], [-1.7, 20.0, 6.7, 8.2], [0.75, 19.6, 6.7, 7.2], [3.05, 20.2, 6.7, 8.6]]) {
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.09, hT, 6), mats.dark);
    const p = lot.p3(rT, dT, hB + hT * 0.5);
    pole.position.set(p[0], p[1], p[2]);
    grp.add(pole);
  }

  // Rooftop holiday inflatables along the upper ledge (h = 6.7, d = 18.1 — generic snowman, reindeer, winter bear, festive sleigh)
  addSnowman(THREE, grp, lot, -2.1, 18.1, 6.65, 0.72, mats);
  // Glowing blue winter bear/yeti silhouette (generic!)
  {
    const put = (geo, dr, dh, mat) => {
      const m = new THREE.Mesh(geo, mat);
      const p = lot.p3(-0.9 + dr, 18.1, 6.65 + dh);
      m.position.set(p[0], p[1], p[2]);
      grp.add(m);
    };
    put(new THREE.SphereGeometry(0.62, 10, 8), 0, 0.65, mats.iceBlueGlow);
    put(new THREE.SphereGeometry(0.45, 10, 8), 0, 1.42, mats.iceBlueGlow);
    put(new THREE.SphereGeometry(0.28, 8, 6), -0.68, 1.25, mats.iceBlueGlow);
    put(new THREE.SphereGeometry(0.28, 8, 6), 0.68, 1.25, mats.iceBlueGlow);
  }
  // Rooftop festive reindeer + Santa figure on right ledge
  for (const [rR, colM] of [[-3.3, mats.warmGoldGlow], [2.4, mats.warmGoldGlow], [3.6, mats.redGlow]]) {
    const body = new THREE.Mesh(new THREE.SphereGeometry(0.52, 10, 8), colM);
    const p = lot.p3(rR, 18.1, 7.25); body.position.set(p[0], p[1], p[2]); body.scale.set(1.0, 1.25, 0.9); grp.add(body);
    const hd = new THREE.Mesh(new THREE.SphereGeometry(0.32, 8, 6), mats.snow);
    const ph = lot.p3(rR, 18.1, 8.05); hd.position.set(ph[0], ph[1], ph[2]); grp.add(hd);
  }

  // HUGE LEFT DECIDUOUS SHADE TREES (LiDAR measured 15–22 m tall at r = -14..-7, d = 6..18)
  // Draped in cascading warm-white & colorful C9 lights (iconic left half of spadra.jpg!)
  const bigTrees = [
    { r: -13.2, d: 10.5, hTrunk: 14.0, rCrown: 5.4 },
    { r: -9.8, d: 14.2, hTrunk: 12.5, rCrown: 4.8 },
    { r: -12.0, d: 17.5, hTrunk: 15.0, rCrown: 5.5 },
  ];
  for (const tr of bigTrees) {
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.48, tr.hTrunk, 8), mats.bark);
    const pt = lot.p3(tr.r, tr.d, tr.hTrunk * 0.5);
    trunk.position.set(pt[0], pt[1], pt[2]);
    grp.add(trunk);
    // Warm-white trunk wrap lights up to 11 m
    for (let h = 1.0; h < Math.min(11.5, tr.hTrunk - 1); h += 0.35) {
      const a = h * 4.5;
      const rad = 0.48 - (h / tr.hTrunk) * 0.14;
      lights.pushStatic(lot.p3(tr.r + Math.cos(a) * rad, tr.d + Math.sin(a) * rad, h), 0xffe8aa);
      lights.pushStatic(lot.p3(tr.r - Math.cos(a) * rad, tr.d - Math.sin(a) * rad, h + 0.15), 0xfff5cc);
    }
    // Dark green foliage clusters
    for (const [dr, dd, dh, sc] of [[0, 0, 0, 1.0], [-2.2, -1.2, -1.5, 0.78], [2.1, -0.8, -1.2, 0.82], [0.5, 1.8, -0.5, 0.75]]) {
      const fol = new THREE.Mesh(new THREE.IcosahedronGeometry(tr.rCrown * sc * 0.75, 1), mats.darkFoliage);
      const pf = lot.p3(tr.r + dr, tr.d + dd, tr.hTrunk - 1.8 + dh);
      fol.position.set(pf[0], pf[1], pf[2]);
      grp.add(fol);
    }
    // Draped glowing warm-white & multicolor lights across the lower-front canopy!
    const nCanopy = api.LOWMEM ? 110 : 210;
    for (let k = 0; k < nCanopy; k++) {
      const th = R() * Math.PI * 2;
      const ph = (R() - 0.3) * 1.4;
      const rad = tr.rCrown * (0.55 + R() * 0.55);
      const w = lot.p3(tr.r + Math.cos(th) * rad, tr.d - Math.abs(Math.sin(th)) * rad * 0.8, tr.hTrunk - 4.2 + Math.sin(ph) * tr.rCrown * 0.85);
      const col = R() < 0.55 ? warmPal[(R() * warmPal.length) | 0] : multiPal[(R() * multiPal.length) | 0];
      lights.pushStatic(w, col);
    }
  }

  // FAR-RIGHT FAN PALM (LiDAR measured ~7 m tall at r = +6.5, d = 11.5 — visible on right edge of spadra.jpg)
  addLitPalm(THREE, grp, lot, 6.4, 11.8, 6.8, 0x3377ff, 0x22ee66, lights, mats, R);

  // WALKABLE NORTH POLE FRONT YARD (d = 6.0..12.8 — players can stroll right through!)
  // Glowing multicolor yard light arches over left walkway (r = -9.5..-5.2, d = 7.2..11.5)
  for (let aIdx = 0; aIdx < 3; aIdx++) {
    const dArch = 7.2 + aIdx * 2.1;
    for (let k = 0; k <= 16; k++) {
      const t = k / 16, ang = Math.PI * t;
      const rA = -7.6 + Math.cos(ang) * 1.9;
      const hA = 0.2 + Math.sin(ang) * 2.65;
      lights.pushAnim(lot.p3(rA, dArch, hA), multiPal[(k + aIdx) % multiPal.length], 'twinkle', rA, hA, k * 0.4);
    }
  }
  // Mini lit Christmas trees across the front yard (exact color rhythm of bottom of spadra.jpg!)
  const miniTrees = [
    [-3.4, 9.0, 2.2, 0x2277ff],  // electric blue
    [-1.4, 9.6, 2.1, 0xff2e44],  // vibrant red
    [1.8, 9.2, 2.4, 0xffdd55],   // multicolor / warm
    [3.1, 8.8, 2.1, 0x22ee66],   // emerald green
    [4.6, 8.6, 2.3, 0x3388ff],   // blue
  ];
  for (const [rM, dM, hM, col] of miniTrees) {
    const cone = new THREE.Mesh(new THREE.ConeGeometry(0.62, hM, 8), mats.darkPine);
    const p = lot.p3(rM, dM, hM * 0.5 + 0.1);
    cone.position.set(p[0], p[1], p[2]);
    grp.add(cone);
    lights.addMegaTree(lot, rM, dM, 0.15, hM, 0.68, 0.06, 8, 10, (s, k) => (col === 0xffdd55 ? multiPal[(s + k) % multiPal.length] : col));
  }

  // Cute pink/warm-white Gingerbread "SANTA'S WORKSHOP" arch cutout in center front yard (spadra.jpg!)
  const workshopTex = api.canvasTex(256, 256, c => {
    c.clearRect(0, 0, 256, 256);
    c.fillStyle = '#9a4c6a';
    c.beginPath(); c.moveTo(26, 248); c.lineTo(26, 98); c.lineTo(128, 24); c.lineTo(230, 98); c.lineTo(230, 248); c.closePath(); c.fill();
    // Snowy icing roofline
    c.strokeStyle = '#fff4f8'; c.lineWidth = 16; c.lineJoin = 'round';
    c.beginPath(); c.moveTo(20, 102); c.lineTo(128, 22); c.lineTo(236, 102); c.stroke();
    // Candy cane stripes on side columns
    c.fillStyle = '#ffe5ee'; c.fillRect(36, 112, 22, 132); c.fillRect(198, 112, 22, 132);
    // Warm banner
    c.fillStyle = '#fff5d6'; c.fillRect(58, 120, 140, 44);
    c.fillStyle = '#8a1632'; c.font = 'bold 20px sans-serif'; c.textAlign = 'center';
    c.fillText("SANTA'S", 128, 140);
    c.fillText('WORKSHOP', 128, 159);
  });
  addSignPlane(THREE, g, lot, 0.45, 9.8, 1.35, 2.1, 2.1, workshopTex);

  // "NORTH POLE" glowing red yard sign + "CHRISTMAS ON SPADRA · 88.3 FM" curb radio sign
  const npTex = api.labelTex('NORTH POLE', '#9c1628', '#fff5cc', 256, 96, 36);
  addSignPlane(THREE, g, lot, -2.35, 7.35, 1.15, 1.15, 0.44, npTex);
  const fmTex = api.canvasTex(512, 160, c => {
    c.fillStyle = '#12182b'; c.fillRect(0, 0, 512, 160);
    c.strokeStyle = '#ffd666'; c.lineWidth = 8; c.strokeRect(6, 6, 500, 148);
    c.fillStyle = '#ffe484'; c.font = 'bold 34px sans-serif'; c.textAlign = 'center';
    c.fillText('CHRISTMAS ON SPADRA', 256, 62);
    c.fillStyle = '#74f5b8'; c.font = 'bold 42px sans-serif';
    c.fillText('TUNE TO 88.3 FM', 256, 120);
  });
  addSignPlane(THREE, g, lot, -5.2, 6.2, 0.95, 1.65, 0.52, fmTex);
  grp.add(lotBox(THREE, lot, -5.26, -5.14, 6.22, 6.32, 0, 0.72, mats.dark));

  // Santa & Mrs. Claus welcoming visitors on right side of North Pole yard (spadra.jpg bottom-right!)
  addGiantSanta(THREE, grp, lot, 3.65, 8.2, 0.05, 0.58, mats);

  // Permanent gentle falling snow right over Spadra's front yard!
  STATE.snowSystems.push(createSnowSystem(THREE, g, lot, -8.5, 5.5, 5.5, 14.5, 8.5, api.LOWMEM ? 140 : 260, true, mats.snowSprite));

  // Warm ambient glow light washing the yard & roof
  const ptLight = new THREE.PointLight(0xffdca0, 2.6, 30, 1.45);
  const lp = lot.p3(0, 9.5, 4.5);
  ptLight.position.set(lp[0], lp[1], lp[2]);
  g.add(ptLight);
  STATE.houseLights.push({ light: ptLight, x: lot.pt(0, 9.5)[0], y: lot.pt(0, 9.5)[1], baseIntensity: 2.6 });

  g.add(api.bakeByMat(grp));
}

/* ============================================================================
   STOP 2 — 26892 PRECIADOS DRIVE (Synchronized RGB Pixel Show, 25,000 pixels)
   Measured from USGS 3DEP LiDAR + OSM addr:housenumber=26892 + preciados.jpg:
   - South side of Preciados Drive, facing NORTH toward street
   - OSM footprint: r in [-10.7, +5.5] (16.2 m wide), d in [14.3, 30.4] (16.1 m deep)
   - LiDAR pad elevation: z_front_yard (178.47 m) is +0.61 m above z_street (177.86 m) -> 4 stone steps!
   - Right 2-story gable wing: eave ~5.4 m, gable peak ~7.4 m above street
   - White 16'x7' (4.9 x 2.13 m) garage door on lower right + 3-pane upper window w/ rail
   - 8 glowing animated RGB pixel snowflakes staggered on upper-right tan wood siding
   - Center 4 walkable stone steps under 5 white light-arch hoops + 4 star-topped pixel mini-trees
   - Left 1-story tile-roof wing + 5.6 m animated RGB pixel mega-tree cone + 2 V-pairs pixel candy canes + 2 lawn arches
   - Right white fence w/ snowman cutout + animated green RGB LED matrix sign ("88.3 FM")
   - Gingerbread girl & boy beside right entry pillar + interactive "PRESS FOR SNOW!" button!
============================================================================ */
function buildPreciados(pk, g, W3, api, lights, mats, R) {
  const { THREE } = api;
  const stop = STOPS[1];
  const lot = makeLot(stop, pk, W3, api);
  const grp = new THREE.Group();
  const padH = 0.61; // Measured from USGS LiDAR: 178.47 - 177.86 = +0.61 m

  // Solid collision for the house body (keeping driveway, steps, entry landing & lawn walkable!)
  addSolidBox(pk, lot, -10.8, -5.2, 15.2, 30.2, 6.2);
  addSolidBox(pk, lot, -2.2, 5.5, 13.6, 30.2, 7.6);
  addSolidBox(pk, lot, -5.4, -2.0, 15.6, 30.2, 7.2);

  // Walkable 4 stone steps + raised front porch landing (via pk.decks!)
  for (let s = 0; s < 4; s++) {
    const dA = 6.2 + s * 0.72, dB = dA + 0.74;
    const hStep = ((s + 1) / 4) * padH;
    addWalkDeck(pk, lot, -5.1, -2.3, dA, dB, hStep);
    grp.add(lotBox(THREE, lot, -5.1, -2.3, dA, dB, -0.4, hStep, mats.stoneStep));
  }
  // Raised entry walkway & porch deck (d = 9.0..15.6, h = padH)
  addWalkDeck(pk, lot, -5.2, -2.1, 9.0, 15.6, padH);
  grp.add(lotBox(THREE, lot, -5.2, -2.1, 9.0, 15.6, -0.6, padH, mats.stoneStep));

  // Sloping concrete driveway on right (r = -1.9..+5.6, d = 5.4..13.8)
  grp.add(lotSlopedSlab(THREE, lot, -1.9, 5.6, 5.4, 0.04, 13.8, padH, 0.18, mats.concrete));
  addWalkDeck(pk, lot, -1.9, 5.6, 9.5, 13.8, padH * 0.7);
  // Concrete sidewalk & curb (r = -11.5..+8.5, d = 4.6..6.2) with painted "26892" curb address!
  grp.add(lotBox(THREE, lot, -11.5, 8.5, 4.6, 6.2, -0.5, 0.05, mats.concrete));
  const curbTex = api.labelTex('26892', '#d8d2c6', '#222426', 256, 96, 58);
  addSignPlane(THREE, g, lot, -1.2, 4.56, 0.08, 0.85, 0.28, curbTex);

  // Lush sloped ivy/hedge embankment on left front lawn (r = -11.2..-5.5, d = 6.0..14.8)
  grp.add(lotSlopedSlab(THREE, lot, -11.2, -5.5, 6.0, 0.25, 14.5, padH + 0.55, 0.65, mats.ivyGreen));
  grp.add(lotBox(THREE, lot, -11.2, -5.5, 6.0, 14.8, -1.2, 0.35, mats.ivyGreen));

  // Stone pillars flanking the 4 entry steps (exact match to preciados.jpg!)
  grp.add(lotBox(THREE, lot, -5.75, -5.05, 6.2, 9.8, -0.5, padH + 0.55, mats.stoneWall));
  grp.add(lotBox(THREE, lot, -2.35, -1.65, 6.2, 7.2, -0.5, padH + 0.55, mats.stoneWall));

  // RIGHT 2-STORY FRONT-GABLE WING (r = -2.2..+5.4, d = 13.6..29.5)
  // Lower story: stacked stone veneer facade (h = padH .. padH + 2.75)
  grp.add(lotBox(THREE, lot, -2.2, 5.4, 13.6, 29.5, -1.0, padH + 2.75, mats.stoneWall));
  // White 16'x7' (4.9 x 2.13 m) sectional garage door on lower right (r = -0.5..+4.4)
  grp.add(lotBox(THREE, lot, -0.5, 4.4, 13.48, 13.65, padH, padH + 2.15, mats.whiteGarage));
  // Garage top row of 4 mullioned glass panels (matching preciados.jpg!)
  for (let k = 0; k < 4; k++) {
    const rW0 = -0.2 + k * 1.18;
    grp.add(lotBox(THREE, lot, rW0, rW0 + 0.92, 13.44, 13.50, padH + 1.66, padH + 1.98, mats.darkGlass));
  }

  // Upper story (h = padH + 2.75 .. padH + 5.25 = 5.86 m eave; gable peak at r = +1.6, h = 7.45 m!)
  // Tan/cedar vertical wood siding across upper facade (exact color of preciados.jpg!)
  grp.add(lotBox(THREE, lot, -2.2, 5.4, 13.6, 29.5, padH + 2.75, 5.86, mats.cedarSiding));
  // Gable triangle wall (r = -2.2..+5.4, peak at r = +1.6, h = 7.38)
  grp.add(lotGablePrism(THREE, lot, -2.2, 5.4, 1.6, 13.6, 29.5, 5.84, 7.38, mats.cedarSiding));
  // Recessed covered front porch / left gable overhang extending over steps (r = -5.5..-2.2)
  grp.add(lotBox(THREE, lot, -5.5, -2.2, 15.6, 29.5, -1.0, 5.5, mats.cedarSiding));
  // Front entry pillar supporting porch eave (r = -5.45..-5.15, d = 13.6..13.9)
  grp.add(lotBox(THREE, lot, -5.48, -5.12, 13.6, 13.95, padH, 5.05, mats.whiteTrim));
  // Recessed front door with warm interior glow
  grp.add(lotBox(THREE, lot, -4.3, -2.9, 15.48, 15.66, padH, padH + 2.15, mats.warmWindow));

  // Roof eaves & slopes for the main front-facing gable (peak r = +1.6, h = 7.52, sloping left to r = -5.8 @ 4.95, right to r = +5.9 @ 5.75)
  const addRoofSlope = (rA, hA, rB, hB, dA, dB) => {
    const len = Math.hypot(rB - rA, hB - hA);
    const tilt = Math.atan2(hB - hA, rB - rA);
    const m = new THREE.Mesh(new THREE.BoxGeometry(dB - dA, 0.24, len), mats.darkRoof);
    const p = lot.p3((rA + rB) * 0.5, (dA + dB) * 0.5, (hA + hB) * 0.5);
    m.position.set(p[0], p[1], p[2]);
    m.rotation.order = 'YXZ';
    m.rotation.y = lot.rotY;
    m.rotation.x = -tilt;
    grp.add(m);
  };
  addRoofSlope(-5.85, 4.95, 1.6, 7.52, 12.8, 29.8); // Long left gable slope over covered porch!
  addRoofSlope(1.6, 7.52, 5.95, 5.78, 12.8, 29.8);  // Right gable slope!

  // 3-PANE UPPER WINDOW (r = -2.0..+1.05, h = padH + 3.05 .. padH + 4.65) + black balcony railing
  grp.add(lotBox(THREE, lot, -1.95, -1.02, 13.52, 13.62, padH + 3.12, padH + 4.58, mats.darkGlass));
  grp.add(lotBox(THREE, lot, -0.92, 0.02, 13.52, 13.62, padH + 3.12, padH + 4.58, mats.darkGlass));
  grp.add(lotBox(THREE, lot, 0.12, 1.04, 13.52, 13.62, padH + 3.12, padH + 4.58, mats.warmWindow)); // Warm glowing right pane as in photo!
  grp.add(lotBox(THREE, lot, -2.05, 1.15, 13.25, 13.55, padH + 2.82, padH + 3.05, mats.dark));      // Black balcony rail

  // LEFT 1-STORY TILE-ROOF WING (r = -10.8..-5.4, d = 15.2..28.5, h = 5.4 m)
  grp.add(lotBox(THREE, lot, -10.8, -5.4, 15.2, 28.5, -1.0, 3.4, mats.stoneWall));
  grp.add(lotSlopedSlab(THREE, lot, -11.0, -5.3, 14.8, 3.35, 20.5, 5.75, 0.25, mats.darkRoof));
  grp.add(lotBox(THREE, lot, -9.2, -6.5, 15.08, 15.25, padH + 0.6, padH + 2.15, mats.darkGlass));

  // RIGHT WHITE FENCE (r = +5.4..+8.6, d = 13.6)
  grp.add(lotBox(THREE, lot, 5.4, 8.6, 13.55, 13.75, 0, padH + 1.45, mats.whiteGarage));

  // =========================================================================
  // ANIMATED RGB PIXEL SHOW (all tagged for smooth synchronized color waves!)
  // =========================================================================
  const pixCol = 0x00ff88; // Base emerald signature of preciados.jpg (cycles smoothly in step())
  // 1. Main Gable Roofline Pixel Strips + Dripping White/Blue Icicle Pixels
  lights.addLine(lot, -5.85, 12.72, 4.92, 1.6, 12.72, 7.50, 0.24, pixCol, 'precRoof');
  lights.addLine(lot, 1.6, 12.72, 7.50, 5.95, 12.72, 5.76, 0.24, pixCol, 'precRoof');
  // Dripping icicles hanging under the gable fascia
  for (let k = 0; k < 28; k++) {
    const t = k / 27;
    const r = -5.6 + t * 11.3;
    const hRoof = r <= 1.6 ? 4.92 + ((r + 5.85) / 7.45) * 2.58 : 7.50 - ((r - 1.6) / 4.35) * 1.74;
    const drop = 0.28 + ((k * 37) % 5) * 0.09;
    lights.addLine(lot, r, 12.75, hRoof - 0.08, r, 12.75, hRoof - drop, 0.14, 0xd8f4ff, 'precIcicle');
  }
  // 2. Vertical corner trim pixel strips (porch pillar, center divider, right corner)
  lights.addLine(lot, -5.3, 13.52, padH + 0.1, -5.3, 13.52, 5.0, 0.22, pixCol, 'precTrim');
  lights.addLine(lot, -2.25, 13.52, padH + 2.7, -2.25, 13.52, 6.15, 0.22, pixCol, 'precTrim');
  lights.addLine(lot, 5.38, 13.52, padH + 2.75, 5.38, 13.52, 5.85, 0.22, pixCol, 'precTrim');
  // 3. Garage Door RGB Pixel Outline (top + left + right)
  lights.addLine(lot, -0.58, 13.42, padH + 0.05, -0.58, 13.42, padH + 2.22, 0.20, pixCol, 'precTrim');
  lights.addLine(lot, 4.48, 13.42, padH + 0.05, 4.48, 13.42, padH + 2.22, 0.20, pixCol, 'precTrim');
  lights.addLine(lot, -0.58, 13.42, padH + 2.22, 4.48, 13.42, padH + 2.22, 0.20, pixCol, 'precTrim');
  // 4. Upper 3-Pane Window RGB Pixel Outline + Vertical Mullions
  const wBot = padH + 3.08, wTop = padH + 4.64;
  lights.addLine(lot, -2.02, 13.45, wBot, 1.10, 13.45, wBot, 0.18, pixCol, 'precTrim');
  lights.addLine(lot, -2.02, 13.45, wTop, 1.10, 13.45, wTop, 0.18, pixCol, 'precTrim');
  for (const rM of [-2.02, -0.97, 0.07, 1.10]) {
    lights.addLine(lot, rM, 13.45, wBot, rM, 13.45, wTop, 0.18, pixCol, 'precTrim');
  }
  // 5. Recessed front door & left wing window/roofline pixel outlines
  lights.addLine(lot, -4.35, 15.42, padH, -4.35, 15.42, padH + 2.2, 0.20, pixCol, 'precTrim');
  lights.addLine(lot, -2.85, 15.42, padH, -2.85, 15.42, padH + 2.2, 0.20, pixCol, 'precTrim');
  lights.addLine(lot, -4.35, 15.42, padH + 2.2, -2.85, 15.42, padH + 2.2, 0.20, pixCol, 'precTrim');
  lights.addLine(lot, -10.8, 14.75, 3.35, -5.5, 14.75, 3.35, 0.24, pixCol, 'precRoof');
  lights.addLine(lot, -10.5, 15.0, 3.6, -8.0, 18.2, 5.7, 0.24, pixCol, 'precRoof'); // Diagonal left roofline strip visible in photo!

  // 6. EIGHT GLOWING ANIMATED RGB PIXEL SNOWFLAKES on upper-right cedar siding (counted in preciados.jpg!)
  const flakes = [
    [1.60, 5.45], [2.42, 4.90], [3.55, 5.20], [4.55, 4.65],
    [1.92, 4.05], [3.20, 4.25], [2.75, 3.48], [4.45, 3.68],
  ];
  flakes.forEach(([rF, hF], fIdx) => {
    // 6-armed snowflake ring + center sparkle
    lights.pushAnim(lot.p3(rF, 13.48, hF), 0xffffff, 'precFlakeCenter', fIdx, hF, fIdx * 0.9);
    for (let arm = 0; arm < 6; arm++) {
      const a = (arm / 6) * Math.PI * 2;
      for (const dist of [0.16, 0.30]) {
        lights.pushAnim(lot.p3(rF + Math.cos(a) * dist, 13.48, hF + Math.sin(a) * dist), pixCol, 'precFlake', fIdx, hF, fIdx * 0.9 + arm * 0.2);
      }
    }
  });

  // 7. WALKWAY LIGHT-ARCH TUNNEL (5 white tubular hoops over the 4 stone steps, preciados.jpg!)
  for (let hIdx = 0; hIdx < 5; hIdx++) {
    const dH = 8.4 + hIdx * 1.35;
    const hBase = padH + (hIdx === 0 ? -0.15 : 0.0);
    const torus = new THREE.Mesh(new THREE.TorusGeometry(1.52, 0.035, 6, 20, Math.PI), mats.whiteTube);
    const p = lot.p3(-3.7, dH, hBase + 1.42);
    torus.position.set(p[0], p[1], p[2]);
    torus.rotation.y = lot.rotY - Math.PI / 2;
    grp.add(torus);
    // Vertical arch legs down to step level
    for (const rLeg of [-5.22, -2.18]) {
      grp.add(lotBox(THREE, lot, rLeg - 0.03, rLeg + 0.03, dH - 0.03, dH + 0.03, hBase, hBase + 1.45, mats.whiteTube));
    }
  }

  // 8. FOUR STAR-TOPPED PIXEL MINI-TREES climbing the stone steps (3 left + 1 right pillar, preciados.jpg!)
  const miniSpots = [
    [-5.4, 6.75, padH + 0.55],
    [-5.4, 8.20, padH + 0.72],
    [-5.4, 9.65, padH + 0.90],
    [-2.0, 6.75, padH + 0.55],
  ];
  for (const [rM, dM, hM] of miniSpots) {
    lights.addMegaTree(lot, rM, dM, hM, 1.25, 0.36, 0.05, 10, 8, pixCol, 'precMini');
    addStar(THREE, grp, lot, rM, dM, hM + 1.38, 0.24, mats.starWarm);
  }

  // 9. TALL 5.6 m PIXEL MEGA-TREE CONE on left front yard (r = -8.4, d = 11.8, preciados.jpg!)
  // Visible dark metal frame ribs + animated vertical RGB pixel strands!
  const megaPole = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.1, 5.6, 6), mats.dark);
  const pM = lot.p3(-8.4, 11.8, padH + 2.8); megaPole.position.set(pM[0], pM[1], pM[2]); grp.add(megaPole);
  lights.addMegaTree(lot, -8.4, 11.8, padH + 0.15, 5.45, 1.55, 0.26, 22, 24, pixCol, 'precMega');

  // 10. TWO V-PAIRS OF GLOWING PIXEL CANDY CANES + 2 LOW WHITE LAWN ARCHES (left hedge, preciados.jpg!)
  for (const [rC, dir] of [[-9.9, -1], [-8.9, 1], [-7.7, -1], [-6.7, 1]]) {
    // Angled candy cane shaft + curved hook
    for (let k = 0; k <= 10; k++) {
      const u = k / 10;
      const r = rC + dir * u * 0.24;
      const h = 0.45 + u * 1.05;
      lights.pushAnim(lot.p3(r, 7.1, h), pixCol, 'precCane', k, h, k * 0.35);
    }
    for (let k = 1; k <= 6; k++) {
      const a = (k / 6) * Math.PI;
      const r = rC + dir * (0.24 + (1 - Math.cos(a)) * 0.18);
      const h = 1.50 + Math.sin(a) * 0.20;
      lights.pushAnim(lot.p3(r, 7.1, h), pixCol, 'precCane', k + 10, h, k * 0.35);
    }
  }
  for (const rArc of [-9.4, -7.2]) {
    const aMesh = new THREE.Mesh(new THREE.TorusGeometry(0.75, 0.08, 6, 16, Math.PI), mats.whiteTube);
    const p = lot.p3(rArc, 6.25, 0.15);
    aMesh.position.set(p[0], p[1], p[2]);
    aMesh.rotation.y = lot.rotY - Math.PI / 2;
    grp.add(aMesh);
  }

  // 11. GINGERBREAD GIRL & BOY standing beside the right entry pillar (preciados.jpg!)
  const gbTex = api.canvasTex(256, 256, c => {
    c.clearRect(0, 0, 256, 256);
    const drawGB = (cx, hasHat) => {
      c.fillStyle = '#9c5633';
      c.beginPath(); c.arc(cx, 78, 34, 0, Math.PI * 2); c.fill();
      c.beginPath(); c.roundRect(cx - 28, 110, 56, 74, 18); c.fill();
      c.beginPath(); c.roundRect(cx - 52, 116, 104, 24, 12); c.fill();
      c.beginPath(); c.roundRect(cx - 26, 176, 20, 60, 10); c.fill();
      c.beginPath(); c.roundRect(cx + 6, 176, 20, 60, 10); c.fill();
      // Icing face & buttons
      c.fillStyle = '#fff4e6';
      c.beginPath(); c.arc(cx - 11, 72, 4, 0, Math.PI * 2); c.arc(cx + 11, 72, 4, 0, Math.PI * 2); c.fill();
      c.strokeStyle = '#fff4e6'; c.lineWidth = 4;
      c.beginPath(); c.arc(cx, 80, 14, 0.2, Math.PI - 0.2); c.stroke();
      c.fillStyle = '#e53935';
      c.beginPath(); c.arc(cx, 134, 6, 0, Math.PI * 2); c.arc(cx, 156, 6, 0, Math.PI * 2); c.fill();
      if (hasHat) {
        c.fillStyle = '#d32f2f';
        c.beginPath(); c.moveTo(cx - 30, 54); c.lineTo(cx + 6, 16); c.lineTo(cx + 32, 54); c.closePath(); c.fill();
        c.fillStyle = '#ffffff'; c.fillRect(cx - 32, 48, 64, 10);
      } else {
        c.fillStyle = '#e53935';
        c.beginPath(); c.arc(cx - 10, 44, 11, 0, Math.PI * 2); c.arc(cx + 10, 44, 11, 0, Math.PI * 2); c.fill();
      }
    };
    drawGB(68, false);
    drawGB(188, true);
  });
  addSignPlane(THREE, g, lot, -0.65, 7.6, padH + 0.72, 1.85, 1.75, gbTex);

  // 12. RIGHT FENCE SNOWMAN CUTOUT + ANIMATED GREEN LED MATRIX SIGN ("88.3 FM")
  addSnowman(THREE, grp, lot, 6.25, 13.1, padH, 0.88, mats);
  {
    const cv = document.createElement('canvas');
    cv.width = 256; cv.height = 96;
    const ctx = cv.getContext('2d');
    const drawMatrix = (scrollT) => {
      ctx.fillStyle = '#06100a';
      ctx.fillRect(0, 0, 256, 96);
      ctx.strokeStyle = '#22ff88';
      ctx.lineWidth = 5;
      ctx.strokeRect(4, 4, 248, 88);
      const msgs = ['TUNE TO 88.3 FM', 'PIXEL SHOW 5:30-10', 'PRESS FOR SNOW!'];
      const msg = msgs[Math.floor(scrollT / 3.2) % msgs.length];
      ctx.fillStyle = '#44ffaa';
      ctx.font = 'bold 20px monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(msg, 128, 48);
    };
    drawMatrix(0);
    const tex = new THREE.CanvasTexture(api.shrinkCanvas(cv));
    tex.colorSpace = THREE.SRGBColorSpace;
    addSignPlane(THREE, g, lot, 7.55, 13.42, padH + 1.88, 1.95, 0.72, tex);
    STATE.matrixSign = { cv, ctx, tex, drawMatrix, lastStep: -1 };
  }

  // 13. INTERACTIVE "PRESS FOR SNOW!" SIDEWALK BUTTON (Plantrip mvxm26 fact!)
  grp.add(lotBox(THREE, lot, -2.55, -2.25, 5.75, 6.05, 0, 1.02, mats.dark));
  const snowBtnCap = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.08, 12), mats.iceBlueGlow);
  const pBtn = lot.p3(-2.4, 5.9, 1.06); snowBtnCap.position.set(pBtn[0], pBtn[1], pBtn[2]); grp.add(snowBtnCap);
  const snowSignTex = api.labelTex('❄ PRESS FOR SNOW!', '#0e3054', '#a8f0ff', 256, 80, 24);
  addSignPlane(THREE, g, lot, -2.4, 5.72, 1.38, 1.05, 0.34, snowSignTex);
  const ring = new THREE.Mesh(new THREE.RingGeometry(0.55, 0.72, 24), new THREE.MeshBasicMaterial({ color: 0x66ddff, side: THREE.DoubleSide, transparent: true, opacity: 0.75 }));
  const pRing = lot.p3(-2.4, 5.9, 0.09); ring.position.set(pRing[0], pRing[1], pRing[2]); ring.rotation.x = -Math.PI / 2; g.add(ring);
  STATE.preciadosSnowBtn = lot.pt(-2.4, 5.9);
  STATE.preciadosSnowRing = ring;

  // Interactive snow burst particle system over Preciados entry & driveway
  STATE.snowSystems.push(createSnowSystem(THREE, g, lot, -7.0, 5.5, 5.0, 14.5, 7.5, api.LOWMEM ? 160 : 320, false, mats.snowSprite));

  // Cool-emerald / warm accent light washing the driveway & steps
  const ptLight = new THREE.PointLight(0x99ffd6, 2.1, 28, 1.5);
  const lp = lot.p3(0.5, 9.5, 4.2); ptLight.position.set(lp[0], lp[1], lp[2]); g.add(ptLight);
  STATE.houseLights.push({ light: ptLight, x: lot.pt(0.5, 9.5)[0], y: lot.pt(0.5, 9.5)[1], baseIntensity: 2.1 });

  g.add(api.bakeByMat(grp));
}

/* ============================================================================
   STOP 3 — 25213 TERRENO DRIVE ("Children's Storybook Christmas")
   Measured from USGS 3DEP LiDAR + OSM addr:housenumber=25213 + terreno.jpg:
   - OSM footprint: r in [-7.4, +9.2] (16.5 m wide), d in [11.2, 24.3] (13.1 m deep)
   - Flat lot (z_street = 170.54 m, z_front_yard = 170.49 m) w/ 0.65 m stacked-stone garden wall
   - Continuous curb line of 24+ giant glowing multicolor C9 bulbs + electric-blue ground fairy lights
   - Left 1-story wing (4.3 m) w/ warm-gold icicle eaves + open white timber rooftop pergola outlined
     in multicolor C9 lights + lit peak tree + rooftop reindeer
   - Right 2-story wing (6.8 m) behind the glowing palm grove
   - 7 iconic palms wrapped in electric-blue trunks + emerald-lit palm fronds
   - Far left: giant 3.6 m inflatable Santa holding gift
   - Center: generic red wooden doghouse w/ snowy roof (NO copyrighted dog!), giant open glowing storybook,
     crisp floral white yard sign "Children's Storybook Christmas"
   - Right: snowman in top hat & plaid scarf + little winter storybook friend + vintage blue pickup truck
============================================================================ */
function addLitPalm(THREE, grp, lot, r, d, H, trunkLightHex, frondLightHex, lights, mats, R, goldCascade = false) {
  // Slightly curved multi-segment palm trunk
  const segs = 5;
  const leanR = (R() - 0.5) * 0.6, leanD = (R() - 0.5) * 0.4;
  for (let i = 0; i < segs; i++) {
    const u0 = i / segs, u1 = (i + 1) / segs, um = (u0 + u1) * 0.5;
    const rad = 0.26 * (1 - um * 0.45);
    const seg = new THREE.Mesh(new THREE.CylinderGeometry(rad * 0.92, rad, H / segs + 0.08, 7), mats.palmTrunk);
    const p = lot.p3(r + leanR * um, d + leanD * um, H * um);
    seg.position.set(p[0], p[1], p[2]);
    grp.add(seg);
  }
  // Dense spiral electric-blue fairy lights wrapped around the trunk (signature look of terreno.jpg!)
  const wrapStep = 0.16;
  for (let h = 0.45; h < H - 0.35; h += wrapStep) {
    const u = h / H;
    const rad = 0.29 * (1 - u * 0.42);
    const a = h * 7.2;
    const cx = r + leanR * u, cd = d + leanD * u;
    lights.pushStatic(lot.p3(cx + Math.cos(a) * rad, cd + Math.sin(a) * rad, h), trunkLightHex, 1.0);
    lights.pushStatic(lot.p3(cx - Math.cos(a) * rad, cd - Math.sin(a) * rad, h + 0.06), trunkLightHex, 0.95);
  }
  // Graceful arching palm fronds (9 arched two-segment fronds drooping outward!) lit glowing emerald green
  const topR = r + leanR, topD = d + leanD;
  const frondLen = Math.min(2.7, 1.45 + H * 0.22);
  for (let f = 0; f < 9; f++) {
    const ang = (f / 9) * Math.PI * 2 + R() * 0.25;
    const ca = Math.cos(ang), sa = Math.sin(ang);
    // Two-segment graceful arch: inner rises slightly, outer droops down like real SoCal palms!
    const seg1 = frondLen * 0.48, seg2 = frondLen * 0.56;
    const placeSeg = (uStart, len, hStart, hEnd, w) => {
      const rMid = topR + ca * (uStart + len * 0.5);
      const dMid = topD + sa * (uStart + len * 0.5);
      const hMid = H + (hStart + hEnd) * 0.5;
      const pitch = Math.atan2(hEnd - hStart, len);
      const rib = new THREE.Mesh(new THREE.BoxGeometry(len, 0.06, w), mats.palmFrond);
      const pm = lot.p3(rMid, dMid, hMid);
      rib.position.set(pm[0], pm[1], pm[2]);
      // Compute world vector from crown along (ca, sa) so pitch always tilts radially outward!
      const p0 = lot.p3(topR + ca * uStart, topD + sa * uStart, H + hStart);
      const p1 = lot.p3(topR + ca * (uStart + len), topD + sa * (uStart + len), H + hEnd);
      rib.position.set((p0[0] + p1[0]) * 0.5, (p0[1] + p1[1]) * 0.5, (p0[2] + p1[2]) * 0.5);
      rib.lookAt(p1[0], p1[1], p1[2]);
      rib.rotateY(Math.PI / 2); // align BoxGeometry X-axis along lookAt +Z
      grp.add(rib);
    };
    placeSeg(0.05, seg1, 0.05, 0.36, 0.34);
    placeSeg(0.05 + seg1 * 0.92, seg2, 0.35, -0.45, 0.24);
    // Dense glowing emerald lights running along each graceful drooping frond!
    for (let k = 1; k <= 7; k++) {
      const u = k / 7;
      const dist = frondLen * u;
      const hh = H + (u < 0.48 ? 0.05 + (u / 0.48) * 0.31 : 0.36 - ((u - 0.48) / 0.52) * 0.82);
      lights.pushStatic(lot.p3(topR + ca * dist, topD + sa * dist, hh), frondLightHex, 1.0);
      if (goldCascade && k >= 3) {
        lights.pushStatic(lot.p3(topR + ca * dist, topD + sa * dist, hh - 0.38), 0xffcc44, 0.92);
      }
    }
  }
}

function buildTerreno(pk, g, W3, api, lights, mats, R) {
  const { THREE } = api;
  const stop = STOPS[2];
  const lot = makeLot(stop, pk, W3, api);
  const grp = new THREE.Group();

  // Solid house collision (front garden wall & sidewalk stay walkable!)
  addSolidBox(pk, lot, -8.0, 8.8, 11.4, 24.4, 7.0);

  // Sidewalk, curb garden bed & lawn
  grp.add(lotBox(THREE, lot, -11.5, 11.5, 4.4, 6.2, -0.8, 0.04, mats.concrete));
  grp.add(lotBox(THREE, lot, -11.0, 10.5, 5.6, 12.2, -1.2, 0.08, mats.darkMulch));
  // Low cream stacked-stone garden retaining wall (visible across left & center of terreno.jpg!)
  grp.add(lotBox(THREE, lot, -10.4, 9.6, 6.9, 7.45, -0.5, 0.68, mats.creamStone));
  // Raised garden bed behind retaining wall
  grp.add(lotBox(THREE, lot, -10.4, 9.6, 7.4, 11.8, -0.8, 0.62, mats.lawn));

  // LEFT 1-STORY HOUSE WING (r = -7.8..+0.6, d = 11.6..23.5, h = 4.25 m)
  grp.add(lotBox(THREE, lot, -7.8, 0.6, 11.6, 23.5, -1.0, 4.25, mats.paleSiding));
  grp.add(lotBox(THREE, lot, -8.0, 0.8, 11.2, 23.8, 4.15, 4.42, mats.whiteTrim));
  // RIGHT 2-STORY HOUSE WING (r = +0.4..+8.6, d = 12.6..24.2, h = 6.9 m)
  grp.add(lotBox(THREE, lot, 0.4, 8.6, 12.6, 24.2, -1.0, 6.6, mats.warmStucco));
  grp.add(lotSlopedSlab(THREE, lot, 0.2, 8.8, 12.2, 6.5, 18.2, 7.6, 0.26, mats.darkRoof));
  // Warm interior windows
  for (const [ra, rb, h0, h1] of [[-5.8, -3.4, 1.4, 2.9], [2.2, 4.6, 4.1, 5.5], [5.8, 7.6, 4.1, 5.5]]) {
    grp.add(lotBox(THREE, lot, ra, rb, 11.5, 12.7, h0, h1, mats.warmWindow));
  }

  // ICONIC OPEN WHITE TIMBER ROOFTOP PERGOLA (r = -4.6..+0.5, d = 11.8..15.6, h = 4.35..7.15 — exact match to terreno.jpg!)
  for (const rPost of [-4.3, -2.1, 0.2]) {
    grp.add(lotBox(THREE, lot, rPost - 0.12, rPost + 0.12, 11.9, 12.15, 4.3, 5.45, mats.whiteTube));
    grp.add(lotBox(THREE, lot, rPost - 0.12, rPost + 0.12, 15.2, 15.45, 4.3, 5.45, mats.whiteTube));
  }
  // White pitched pergola beams forming open gable peak at r = -2.05, h = 7.15
  const addBeam = (rA, hA, rB, hB, dB) => {
    const len = Math.hypot(rB - rA, hB - hA);
    const tilt = Math.atan2(hB - hA, rB - rA);
    const m = new THREE.Mesh(new THREE.BoxGeometry(0.20, 0.20, len), mats.whiteTube);
    const p = lot.p3((rA + rB) * 0.5, dB, (hA + hB) * 0.5);
    m.position.set(p[0], p[1], p[2]);
    m.rotation.order = 'YXZ';
    m.rotation.y = lot.rotY;
    m.rotation.x = -tilt;
    grp.add(m);
  };
  for (const dB of [12.0, 13.7, 15.3]) {
    addBeam(-4.75, 5.35, -2.05, 7.15, dB);
    addBeam(-2.05, 7.15, 0.65, 5.35, dB);
  }
  grp.add(lotBox(THREE, lot, -4.65, 0.55, 11.9, 12.15, 5.32, 5.52, mats.whiteTube));
  // Multicolor C9 lights outlining the rooftop pergola gable + lit Christmas tree inside peak!
  const multiPal = [0xff2b44, 0xffd022, 0x22ee66, 0x2299ff, 0xff7722];
  lights.addLine(lot, -4.75, 11.82, 5.35, -2.05, 11.82, 7.18, 0.24, i => multiPal[i % multiPal.length], 'twinkle');
  lights.addLine(lot, -2.05, 11.82, 7.18, 0.65, 11.82, 5.35, 0.24, i => multiPal[(i + 2) % multiPal.length], 'twinkle');
  lights.addLine(lot, -4.75, 11.82, 5.38, 0.65, 11.82, 5.38, 0.30, i => multiPal[(i + 1) % multiPal.length]);
  lights.addMegaTree(lot, -2.05, 12.8, 4.55, 2.55, 0.78, 0.06, 12, 12, (s, k) => multiPal[(s + k) % multiPal.length], 'twinkle');

  // Warm-gold icicle curtain lights dripping along the left 1-story eave (terreno.jpg!)
  lights.addLine(lot, -8.2, 11.15, 4.22, 0.8, 11.15, 4.22, 0.26, 0xffd455);
  for (let r = -8.0; r <= 0.6; r += 0.38) {
    const drop = 0.45 + ((Math.abs(Math.round(r * 13)) % 4) * 0.18);
    lights.addLine(lot, r, 11.12, 4.18, r, 11.12, 4.18 - drop, 0.16, 0xffdc70);
  }
  // Right 2-story roofline multicolor accent lights
  lights.addLine(lot, 0.4, 12.15, 6.52, 8.7, 12.15, 6.52, 0.38, i => multiPal[i % multiPal.length]);

  // ICONIC BLUE-WRAPPED PALM GROVE WITH EMERALD-LIT FRONDS (7 palms matching terreno.jpg!)
  const palms = [
    [-6.6, 8.2, 3.6, false],
    [-4.6, 8.6, 3.8, false],
    [-1.6, 9.0, 4.6, true],   // center palm w/ warm-gold accent cascade
    [1.8, 9.8, 8.8, false],   // tall towering Mexican fan palm #1 (terreno.jpg center-right!)
    [4.4, 8.8, 4.8, true],
    [5.8, 9.5, 9.2, false],   // tall towering Mexican fan palm #2 (terreno.jpg right!)
    [7.8, 8.0, 4.1, false],   // far-right palm cluster
  ];
  for (const [rP, dP, hP, gold] of palms) {
    addLitPalm(THREE, grp, lot, rP, dP, hP, 0x2266ff, 0x11ee55, lights, mats, R, gold);
  }
  // Extra lush blue-lit bush cluster in center-left behind wall (signature electric-blue glow in terreno.jpg!)
  for (let k = 0; k < (api.LOWMEM ? 45 : 90); k++) {
    lights.pushStatic(lot.p3(-2.1 + (R() - 0.5) * 2.4, 8.2 + (R() - 0.5) * 1.4, 0.7 + R() * 2.4), 0x2255ff, 1.0);
  }

  // CONTINUOUS CURB LINE OF GIANT GLOWING MULTICOLOR C9 BULBS (26 oversized glowing bulbs along d = 5.45!)
  const bulbMats = [mats.c9Red, mats.c9Yellow, mats.c9Green, mats.c9Blue, mats.c9Orange];
  for (let i = 0; i < 26; i++) {
    const rB = -9.6 + i * 0.78;
    const bMat = bulbMats[i % bulbMats.length];
    // Green bulb socket + giant glowing teardrop C9 bulb (0.36 m tall!)
    const sock = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.10, 0.14, 7), mats.darkPine);
    const ps = lot.p3(rB, 5.45, 0.08); sock.position.set(ps[0], ps[1], ps[2]); grp.add(sock);
    const bulb = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.34, 8), bMat);
    const pb = lot.p3(rB, 5.45, 0.30); bulb.position.set(pb[0], pb[1], pb[2]); grp.add(bulb);
    const baseSphere = new THREE.Mesh(new THREE.SphereGeometry(0.14, 8, 6), bMat);
    const pbs = lot.p3(rB, 5.45, 0.19); baseSphere.position.set(pbs[0], pbs[1], pbs[2]); grp.add(baseSphere);
    // Additive glow halo on each C9 bulb!
    lights.pushStatic(lot.p3(rB, 5.45, 0.28), [0xff3344, 0xffdd33, 0x22ff66, 0x3399ff, 0xff8822][i % 5], 1.15);
  }
  // Electric-blue ground fairy-light carpet across the curb flowerbed (d = 5.6..6.8)
  for (let r = -9.5; r <= 9.5; r += 0.32) {
    lights.pushStatic(lot.p3(r, 5.8 + R() * 0.85, 0.18 + R() * 0.18), 0x1a55ff, 0.95);
  }

  // FAR-LEFT GIANT 3.6 m INFLATABLE SANTA HOLDING WRAPPED GIFT (exact match to terreno.jpg far-left!)
  addGiantSanta(THREE, grp, lot, -8.8, 8.1, 0.65, 1.05, mats);

  // LEFT-CENTER FROSTY WINTER YETI HOLDING GLOWING BLUE SNOWFLAKES (generic, non-copyrighted!)
  addSnowman(THREE, grp, lot, -3.5, 8.2, 0.65, 0.78, mats);
  lights.pushStatic(lot.p3(-4.2, 7.9, 1.75), 0x88ccff, 1.2);
  lights.pushStatic(lot.p3(-2.8, 7.9, 1.85), 0x88ccff, 1.2);

  // CENTER GENERIC RED WOODEN DOGHOUSE WITH SNOWY ROOF & MULTICOLOR LIGHTS (NO copyrighted dog!)
  grp.add(lotBox(THREE, lot, -1.25, 0.15, 6.2, 7.35, 0.08, 1.38, mats.redGlow));
  grp.add(lotSlopedSlab(THREE, lot, -1.4, 0.3, 6.05, 1.35, 6.8, 1.88, 0.18, mats.snow));
  grp.add(lotSlopedSlab(THREE, lot, -1.4, 0.3, 7.5, 1.35, 6.8, 1.88, 0.18, mats.snow));
  grp.add(lotBox(THREE, lot, -0.85, -0.25, 6.16, 6.28, 0.08, 0.78, mats.dark)); // dark doorway
  lights.addLine(lot, -1.3, 6.12, 1.15, 0.2, 6.12, 1.15, 0.28, i => multiPal[i % multiPal.length]);

  // CRISP BACKLIT WHITE YARD SIGN: "Children's Storybook Christmas" (exact focal sign of terreno.jpg!)
  const sbSignTex = api.canvasTex(512, 320, c => {
    c.fillStyle = '#f8f8f4'; c.fillRect(0, 0, 512, 320);
    // Decorative green holly & red berry border
    c.strokeStyle = '#2d6a3e'; c.lineWidth = 10; c.strokeRect(10, 10, 492, 300);
    for (let i = 0; i < 16; i++) {
      const x = 32 + i * 30;
      c.fillStyle = i % 2 === 0 ? '#2e7d32' : '#c62828';
      c.beginPath(); c.arc(x, 22, 6, 0, Math.PI * 2); c.arc(x, 298, 6, 0, Math.PI * 2); c.fill();
    }
    c.fillStyle = '#1b365d'; c.font = 'italic bold 54px Georgia, serif'; c.textAlign = 'center';
    c.fillText("Children's", 256, 105);
    c.fillText('Storybook', 256, 178);
    c.fillStyle = '#b71c1c'; c.font = 'italic bold 56px Georgia, serif';
    c.fillText('Christmas', 256, 252);
  });
  addSignPlane(THREE, g, lot, 2.25, 6.65, 1.48, 2.15, 1.35, sbSignTex);
  grp.add(lotBox(THREE, lot, 1.5, 1.6, 6.68, 6.76, 0, 1.0, mats.whiteGarage));
  grp.add(lotBox(THREE, lot, 2.9, 3.0, 6.68, 6.76, 0, 1.0, mats.whiteGarage));

  // GIANT OPEN STORYBOOK PROP in yard (r = -6.0, d = 6.5)
  const bookTex = api.canvasTex(256, 160, c => {
    c.fillStyle = '#fff9e6'; c.fillRect(0, 0, 256, 160);
    c.strokeStyle = '#8d5524'; c.lineWidth = 10; c.strokeRect(4, 4, 248, 152);
    c.strokeStyle = '#b08968'; c.lineWidth = 4; c.beginPath(); c.moveTo(128, 10); c.lineTo(128, 150); c.stroke();
    c.fillStyle = '#5c2b29'; c.font = 'italic bold 22px Georgia, serif'; c.textAlign = 'center';
    c.fillText('Once Upon', 66, 64); c.fillText('a Holiday', 66, 98);
    c.fillStyle = '#1b5e20'; c.fillText('Merry', 190, 68); c.fillText('Christmas!', 190, 102);
  });
  addSignPlane(THREE, g, lot, -5.8, 6.55, 0.92, 1.35, 0.85, bookTex, -0.35);

  // RIGHT FOREGROUND SNOWMAN IN TOP HAT & SCARF + LITTLE STORYBOOK FRIEND (terreno.jpg bottom-right!)
  addSnowman(THREE, grp, lot, 4.9, 6.35, 0.08, 0.85, mats);
  // Cute winter storybook kid figure beside snowman
  {
    const put = (geo, dr, dh, mat) => {
      const m = new THREE.Mesh(geo, mat);
      const p = lot.p3(6.35 + dr, 6.25, 0.08 + dh);
      m.position.set(p[0], p[1], p[2]);
      grp.add(m);
    };
    put(new THREE.CylinderGeometry(0.24, 0.36, 0.72, 8), 0, 0.42, mats.redGlow);
    put(new THREE.SphereGeometry(0.24, 8, 6), 0, 0.96, mats.peach);
    put(new THREE.SphereGeometry(0.22, 8, 6), 0, 1.15, mats.gold);
  }

  // VINTAGE BLUE PICKUP TRUCK on right driveway (Plantrip mvxm26 field notes! GUESS position r=+9.4, d=11.0)
  {
    const rT = 9.3, dT = 11.2;
    grp.add(lotBox(THREE, lot, rT - 0.95, rT + 0.95, dT - 2.2, dT + 2.2, 0.32, 1.08, mats.vintageBlue)); // hood + bed
    grp.add(lotBox(THREE, lot, rT - 0.88, rT + 0.88, dT - 0.4, dT + 0.9, 1.05, 1.78, mats.vintageBlue)); // cab
    grp.add(lotBox(THREE, lot, rT - 0.80, rT + 0.80, dT - 0.45, dT - 0.35, 1.15, 1.65, mats.darkGlass)); // windshield
    for (const [wr, wd] of [[-0.95, -1.4], [0.95, -1.4], [-0.95, 1.35], [0.95, 1.35]]) {
      const wh = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.22, 10), mats.dark);
      const pw = lot.p3(rT + wr, dT + wd, 0.34);
      wh.position.set(pw[0], pw[1], pw[2]);
      wh.rotation.order = 'YXZ'; wh.rotation.y = lot.rotY; wh.rotation.x = Math.PI / 2;
      grp.add(wh);
    }
    // Glowing mini Christmas tree & warm lights in pickup bed!
    lights.addMegaTree(lot, rT, dT + 1.5, 1.08, 1.25, 0.48, 0.05, 8, 7, 0xffdd55);
  }

  // Warm + electric-blue accent glow light for Terreno's tropical storybook garden
  const ptLight = new THREE.PointLight(0xffe0a8, 2.2, 28, 1.5);
  const lp = lot.p3(0.5, 7.5, 3.8); ptLight.position.set(lp[0], lp[1], lp[2]); g.add(ptLight);
  STATE.houseLights.push({ light: ptLight, x: lot.pt(0.5, 7.5)[0], y: lot.pt(0.5, 7.5)[1], baseIntensity: 2.2 });

  g.add(api.bakeByMat(grp));
}

/* ---------- Falling Snow Particle System ---------- */
function createSnowSystem(THREE, g, lot, r0, r1, d0, d1, hMax, count, permanent, spriteTex) {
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
  return { pts, pos, meta, lot, r0, r1, d0, d1, hMax, permanent, active: permanent, timer: 0 };
}

/* ---------- Festive Neighborhood Context Lights & Curbside Stop Beacons ---------- */
function buildNeighborhoodContext(pk, g, W3, api, lights, mats, R) {
  const { THREE } = api;
  // Add subtle festive warm-white roofline string lights on nearby OSM neighbor homes (within 85 m of any stop)
  // so the ~300 m walk/drive along Spadra, Preciados & Terreno feels like a real holiday neighborhood!
  let count = 0;
  const maxNeighbors = api.LOWMEM ? 28 : 55;
  for (const b of pk.blds || []) {
    if (b.hero || !b.p || b.p.length < 3 || count >= maxNeighbors) continue;
    const cx = (b.box[0] + b.box[2]) * 0.5, cy = (b.box[1] + b.box[3]) * 0.5;
    const near = STOPS.some(s => Math.hypot(cx - s.street[0], cy - s.street[1]) < 95);
    if (!near) continue;
    count++;
    const eaveH = b.base + Math.max(2.6, b.h * 0.62);
    const pal = count % 3 === 0 ? [0xffe9b0] : count % 3 === 1 ? [0xff4455, 0x33dd77, 0xffee66] : [0xcceeff, 0xffffff];
    for (let i = 0; i < b.p.length; i++) {
      const a = b.p[i], c = b.p[(i + 1) % b.p.length];
      const L = Math.hypot(c[0] - a[0], c[1] - a[1]);
      if (L < 1.5) continue;
      const step = api.LOWMEM ? 1.5 : 1.0;
      const n = Math.max(2, Math.round(L / step));
      for (let k = 0; k < n; k++) {
        const u = k / n;
        const w = W3(a[0] + (c[0] - a[0]) * u, a[1] + (c[1] - a[1]) * u, eaveH);
        lights.pushStatic(w, pal[k % pal.length], 0.72);
      }
    }
  }

  // Glowing curbside Stop 1 / 2 / 3 beacons tucked neatly at the curb edge so they guide from down the street without blocking the house view!
  STOPS.forEach((s, idx) => {
    const lot = makeLot(s, pk, W3, api);
    const [bx, by] = lot.pt(-9.8, 3.8);
    const gh = api.packGround(pk, bx, by);
    const [wx, , wz] = W3(bx, by, 0);
    const ring = new THREE.Mesh(
      new THREE.RingGeometry(0.95, 1.30, 28),
      new THREE.MeshBasicMaterial({ color: 0xffd154, side: THREE.DoubleSide, transparent: true, opacity: 0.65 })
    );
    ring.rotation.x = -Math.PI / 2;
    ring.position.set(wx, gh + 0.12, wz);
    g.add(ring);
    const spTex = api.labelTex(`STOP ${s.num} · ${s.address}`, '#101828', '#ffd866', 512, 72, 28);
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: spTex, transparent: true, depthTest: false }));
    sp.scale.set(3.6, 0.52, 1);
    sp.position.set(wx, gh + 3.2, wz);
    g.add(sp);
    STATE.beacons.push({ ring, sp, idx, x: bx, y: by, baseY: gh + 3.2 });
  });
}

/* ============================================================================
   PLANTRIP AUDIO TOUR CONTROLLER & SLEEK RESPONSIVE HUD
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
      width: min(392px, calc(100vw - 24px));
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
    #mvxHud .mvx-top {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      margin-bottom: 6px;
    }
    #mvxHud .mvx-badge {
      display: inline-flex;
      align-items: center;
      gap: 5px;
      font-size: 11px;
      font-weight: 800;
      letter-spacing: 0.03em;
      color: #ffd866;
      text-transform: uppercase;
    }
    #mvxHud .mvx-credit {
      font-size: 10.5px;
      color: rgba(215, 228, 255, 0.72);
      font-weight: 600;
      margin-left: auto;
    }
    #mvxHud .mvx-title {
      font-size: 15px;
      font-weight: 800;
      color: #ffffff;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    #mvxHud .mvx-sub {
      font-size: 11.5px;
      color: rgba(210, 232, 255, 0.82);
      margin-top: 2px;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    #mvxHud .mvx-status {
      font-size: 11px;
      color: #7df5bd;
      margin-top: 4px;
      min-height: 15px;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    #mvxHud .mvx-row {
      display: flex;
      align-items: center;
      gap: 6px;
      margin-top: 8px;
      flex-wrap: wrap;
    }
    #mvxHud button {
      border: 1px solid rgba(255, 255, 255, 0.18);
      background: rgba(255, 255, 255, 0.10);
      color: #ffffff;
      border-radius: 10px;
      padding: 6px 10px;
      font: 700 12px/1 Nunito, system-ui, sans-serif;
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      gap: 4px;
      transition: background 0.15s, transform 0.1s;
    }
    #mvxHud button:active { transform: scale(0.96); }
    #mvxHud button.primary {
      background: linear-gradient(135deg, #1ea866, #13804e);
      border-color: rgba(125, 245, 189, 0.55);
      color: #ffffff;
    }
    #mvxHud button.pulse {
      box-shadow: 0 0 0 2px rgba(125, 245, 189, 0.7);
    }
    #mvxHud button.active-stop {
      background: rgba(255, 212, 102, 0.24);
      border-color: #ffd866;
      color: #ffe899;
    }
    #mvxHud button.mini-btn {
      padding: 4px 8px;
      font-size: 11px;
    }
    #mvxHud.collapsed .mvx-body { display: none; }
    /* Phone & narrow touch screens: sit cleanly right below the compact 1-row top bar,
       100% clear of the bottom thumb joystick and Jump/Run buttons! */
    body.touch #mvxHud {
      left: 50%;
      transform: translateX(-50%);
      top: calc(env(safe-area-inset-top, 0px) + 58px);
      bottom: auto;
      width: min(370px, calc(100vw - 20px));
      padding: 8px 10px;
      border-radius: 14px;
    }
    body.touch #mvxHud .mvx-title { font-size: 13.5px; }
    body.touch #mvxHud .mvx-sub { display: none; }
    body.touch #mvxHud button { padding: 5px 8px; font-size: 11.5px; }
    @media (max-width: 720px) {
      #mvxHud {
        left: 50%;
        transform: translateX(-50%);
        top: calc(env(safe-area-inset-top, 0px) + 58px);
        bottom: auto;
        width: min(370px, calc(100vw - 20px));
        padding: 8px 10px;
        border-radius: 14px;
      }
      #mvxHud .mvx-title { font-size: 13.5px; }
      #mvxHud .mvx-sub { display: none; }
      #mvxHud button { padding: 5px 8px; font-size: 11.5px; }
    }
  `;
  document.head.appendChild(st);
}

function getAudioEl() {
  const T = STATE.tour;
  if (!T.audio) {
    const a = document.createElement('audio');
    a.preload = 'auto';
    a.playsInline = true;
    a.addEventListener('ended', () => {
      T.playing = false;
      T.statusText = T.activeIdx < STOPS.length - 1
        ? `Finished · Follow the gold arrow to Stop ${T.activeIdx + 2}!`
        : 'Tour complete · Merry Christmas from Plantrip & Earthskip!';
      renderHud();
    });
    a.addEventListener('pause', () => {
      T.playing = false;
      renderHud();
    });
    a.addEventListener('play', () => {
      T.playing = true;
      T.blocked = false;
      renderHud();
    });
    T.audio = a;
  }
  return T.audio;
}

function playTourClip(clipUrl, label, clipKey, userInitiated = false) {
  const T = STATE.tour;
  if (!clipUrl) return;
  const a = getAudioEl();
  T.currentClip = clipUrl;
  T.currentLabel = label;
  if (clipKey) T.played[clipKey] = true;
  T.history.push({ t: Math.round((STATE.api?.time || 0) * 10) / 10, clipKey, clipUrl, label, userInitiated });
  if (a.getAttribute('data-src') !== clipUrl) {
    a.setAttribute('data-src', clipUrl);
    a.src = clipUrl;
  }
  a.currentTime = 0;
  const p = a.play();
  if (p && typeof p.then === 'function') {
    p.then(() => {
      T.playing = true;
      T.blocked = false;
      T.statusText = `🔊 ${label}`;
      renderHud();
    }).catch(() => {
      // Browser autoplay gate (iOS/Safari/Chrome before first gesture): gracefully wait for Play tap
      T.playing = false;
      T.blocked = true;
      T.statusText = `Tap ▶ Play to hear: ${label}`;
      renderHud();
    });
  } else {
    T.playing = true;
    T.statusText = `🔊 ${label}`;
    renderHud();
  }
}

function selectStop(idx, teleport = false, autoPlay = false) {
  const T = STATE.tour;
  const pk = STATE.pk, api = STATE.api;
  if (!pk || !api) return;
  idx = ((idx % STOPS.length) + STOPS.length) % STOPS.length;
  T.activeIdx = idx;
  T.visited[idx] = true;
  const s = STOPS[idx];
  if (teleport) {
    api.teleportLocal(pk.place, s.viewPt[0], s.viewPt[1], s.viewAng);
    api.banner(`🎄 Stop ${s.num} of ${STOPS.length} · ${s.address}`, s.title);
  }
  // Guide arrow points to the next stop so the player can walk/drive/jetpack along the tour!
  const next = STOPS[idx + 1];
  if (next) {
    api.setGuide(pk.place, next.viewPt[0], next.viewPt[1], `Stop ${next.num} · ${next.address}`);
  } else {
    api.setGuide(pk.place, null, null, '');
  }
  if (autoPlay && s.arrivalClip) {
    playTourClip(s.arrivalClip, `Stop ${s.num} · ${s.title}`, `${idx}:arrival`, teleport);
  }
  renderHud();
}

function triggerPreciadosSnow() {
  const sys = STATE.snowSystems[1]; // Preciados interactive snow system
  if (!sys) return;
  sys.active = true;
  sys.timer = 14; // 14 seconds of swirling snow!
  sys.pts.visible = true;
  sys.pts.material.opacity = 0.88;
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
  el.id = 'mvxHud';
  el.hidden = true;
  el.innerHTML = `
    <div class="mvx-top">
      <span class="mvx-badge">🎄 Plantrip Audio Tour</span>
      <span class="mvx-credit">by Plantrip</span>
      <button type="button" class="mini-btn" id="mvxMinBtn" title="Minimize / Expand">▾</button>
    </div>
    <div class="mvx-body">
      <div class="mvx-title" id="mvxTitle">Stop 1 of 3 · 25022 Spadra Lane</div>
      <div class="mvx-sub" id="mvxSub">Christmas on Spadra</div>
      <div class="mvx-status" id="mvxStatus">Ready · Tap Play for Plantrip Audio Tour</div>
      <div class="mvx-row">
        <button type="button" class="primary" id="mvxPlayBtn">▶ Play</button>
        <button type="button" id="mvxReplayBtn" title="Replay current stop">↺ Replay</button>
        <button type="button" id="mvxNextBtn" title="Go to next stop">Next ⏭</button>
        <button type="button" id="mvxSkyBtn" title="Toggle Night / Day sky">🌙 Night</button>
        <button type="button" id="mvxSnowBtn" style="display:none" title="Trigger snow at Preciados">❄️ Snow</button>
      </div>
      <div class="mvx-row" style="margin-top:6px">
        <span style="font-size:11px;color:rgba(215,228,255,0.72)">Jump:</span>
        <button type="button" class="mini-btn" data-stop="0">1 · Spadra</button>
        <button type="button" class="mini-btn" data-stop="1">2 · Preciados</button>
        <button type="button" class="mini-btn" data-stop="2">3 · Terreno</button>
      </div>
    </div>
  `;
  document.body.appendChild(el);
  // Prevent pointer clicks on HUD from triggering 3D canvas drag
  el.addEventListener('pointerdown', e => e.stopPropagation());

  el.querySelector('#mvxMinBtn').onclick = () => {
    STATE.tour.minimized = !STATE.tour.minimized;
    el.classList.toggle('collapsed', STATE.tour.minimized);
    el.querySelector('#mvxMinBtn').textContent = STATE.tour.minimized ? '▸' : '▾';
  };
  el.querySelector('#mvxPlayBtn').onclick = () => {
    const T = STATE.tour;
    const a = getAudioEl();
    if (T.playing) {
      a.pause();
      T.statusText = 'Paused · Tap ▶ Play to resume';
      renderHud();
    } else if (T.currentClip && a.src && !a.ended && a.currentTime > 0.2) {
      a.play().catch(() => {});
    } else {
      const s = STOPS[T.activeIdx];
      playTourClip(s.arrivalClip, `Stop ${s.num} · ${s.title}`, `${T.activeIdx}:arrival`, true);
    }
  };
  el.querySelector('#mvxReplayBtn').onclick = () => {
    const T = STATE.tour;
    const s = STOPS[T.activeIdx];
    playTourClip(s.arrivalClip, `Stop ${s.num} · ${s.title}`, `${T.activeIdx}:arrival`, true);
  };
  el.querySelector('#mvxNextBtn').onclick = () => {
    selectStop(STATE.tour.activeIdx + 1, true, true);
  };
  el.querySelector('#mvxSkyBtn').onclick = () => {
    STATE.nightOn = !STATE.nightOn;
    STATE.api?.setSkyHour(STATE.nightOn ? 21.5 : 14.0);
    renderHud();
  };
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
  const T = STATE.tour;
  const s = STOPS[T.activeIdx];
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
   MODULE EXPORTS: build(pk, g, W3, api) and step(dt, api)
============================================================================ */
export function build(pk, g, W3, api) {
  const { THREE, std, mulberry } = api;
  STATE.pk = pk;
  STATE.api = api;
  STATE.animMeta = [];
  STATE.faceCanvases = [];
  STATE.matrixSign = null;
  STATE.snowSystems = [];
  STATE.houseLights = [];
  STATE.beacons = [];

  const R = mulberry(20261225);
  const glowTex = makeGlowSpriteTex(api);
  const snowTex = makeSnowTex(api);

  // Shared materials (reused across all 3 houses for minimal draw calls via bakeByMat)
  const mats = {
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
    vintageBlue: std(0x2b6cb0, 0.45, 0.25),
    peach: std(0xf2c19b, 0.75),
    orange: std(0xf27d24, 0.6),
    red: std(0xc92a2a, 0.65),
    gold: std(0xf4c430, 0.35, 0.45),
    // Emissive / unlit festive materials so lights & inflatables glow brightly at night!
    warmWindow: new THREE.MeshBasicMaterial({ color: 0xffdf9e }),
    warmWallGlow: new THREE.MeshBasicMaterial({ color: 0xfff0c8 }),
    snow: new THREE.MeshStandardMaterial({ color: 0xf4f7fc, emissive: 0x35435a, emissiveIntensity: 0.45, roughness: 0.7 }),
    redGlow: new THREE.MeshStandardMaterial({ color: 0xd92638, emissive: 0x6b1018, emissiveIntensity: 0.55, roughness: 0.55 }),
    iceBlueGlow: new THREE.MeshStandardMaterial({ color: 0x55aaff, emissive: 0x2266cc, emissiveIntensity: 0.75, roughness: 0.4 }),
    warmGoldGlow: new THREE.MeshStandardMaterial({ color: 0xffc857, emissive: 0x996611, emissiveIntensity: 0.65, roughness: 0.5 }),
    whiteTube: new THREE.MeshBasicMaterial({ color: 0xeaf6ff }),
    starGold: new THREE.MeshBasicMaterial({ color: 0xfff0a0 }),
    starWarm: new THREE.MeshBasicMaterial({ color: 0xfff5c4 }),
    c9Red: new THREE.MeshBasicMaterial({ color: 0xff3344 }),
    c9Yellow: new THREE.MeshBasicMaterial({ color: 0xffe044 }),
    c9Green: new THREE.MeshBasicMaterial({ color: 0x22f068 }),
    c9Blue: new THREE.MeshBasicMaterial({ color: 0x3399ff }),
    c9Orange: new THREE.MeshBasicMaterial({ color: 0xff8822 }),
    snowSprite: snowTex,
  };

  const lights = makeLightBank(THREE, api.LOWMEM);

  // Build all 3 measured hero Christmas contest houses + neighborhood festive context
  buildSpadra(pk, g, W3, api, lights, mats, R);
  buildPreciados(pk, g, W3, api, lights, mats, R);
  buildTerreno(pk, g, W3, api, lights, mats, R);
  buildNeighborhoodContext(pk, g, W3, api, lights, mats, R);

  // Draw Call 1: Static glowing fairy lights cloud (additive sprite points)
  if (lights.sPos.length) {
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(lights.sPos, 3));
    geo.setAttribute('color', new THREE.Float32BufferAttribute(lights.sCol, 3));
    const mat = new THREE.PointsMaterial({
      map: glowTex,
      vertexColors: true,
      size: api.LOWMEM ? 0.44 : 0.40,
      sizeAttenuation: true,
      transparent: true,
      opacity: 0.96,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const pts = new THREE.Points(geo, mat);
    pts.frustumCulled = false;
    g.add(pts);
  }

  // Draw Call 2: Animated RGB pixel & twinkle light cloud (updated live in step())
  if (lights.aPos.length) {
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(lights.aPos, 3));
    geo.setAttribute('color', new THREE.Float32BufferAttribute(lights.aCol, 3));
    const mat = new THREE.PointsMaterial({
      map: glowTex,
      vertexColors: true,
      size: api.LOWMEM ? 0.50 : 0.46,
      sizeAttenuation: true,
      transparent: true,
      opacity: 0.98,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const pts = new THREE.Points(geo, mat);
    pts.frustumCulled = false;
    g.add(pts);
    STATE.animPts = pts;
    STATE.animMeta = lights.aMeta;
  }

  // Build Plantrip Audio Tour HUD (shown automatically when player enters mv_christmas)
  buildHud();

  // Expose lightweight debug & test API for headless verification
  window.__MVX = {
    stops: STOPS,
    state: STATE,
    selectStop,
    triggerPreciadosSnow,
    toggleNight() {
      STATE.nightOn = !STATE.nightOn;
      STATE.api?.setSkyHour(STATE.nightOn ? 21.5 : 14.0);
      renderHud();
    },
  };
}

const _tmpCol = { r: 0, g: 0, b: 0 };
function hslToRgb(h, s, l, out) {
  h = ((h % 1) + 1) % 1;
  const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
  const p = 2 * l - q;
  const hue = t => {
    t = ((t % 1) + 1) % 1;
    if (t < 1 / 6) return p + (q - p) * 6 * t;
    if (t < 0.5) return q;
    if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6;
    return p;
  };
  out.r = hue(h + 1 / 3);
  out.g = hue(h);
  out.b = hue(h - 1 / 3);
}

export function step(dt, api) {
  const pl = api.player;
  const here = pl?.placeId === 'mv_christmas';

  // Enter / leave mv_christmas: automatically switch sky to starry night & show/hide Plantrip HUD!
  if (here !== STATE.inPlace) {
    STATE.inPlace = here;
    const hud = STATE.tour.hud;
    if (here) {
      if (hud) hud.hidden = false;
      STATE.nightOn = true;
      api.setSkyHour(21.5); // 9:30 PM starry Christmas night!
      // Initialize Stop 1 as active and set gold arrow to Stop 2 once player arrives
      STATE.tour.visited[0] = true;
      const next = STOPS[1];
      api.setGuide(STATE.pk.place, next.viewPt[0], next.viewPt[1], `Stop 2 · ${next.address}`);
      if (!STATE.tour.played['0:arrival']) {
        playTourClip(STOPS[0].arrivalClip, `Stop 1 · ${STOPS[0].title}`, '0:arrival', false);
      }
      renderHud();
    } else {
      if (hud) hud.hidden = true;
      if (STATE.tour.audio) STATE.tour.audio.pause();
      api.setSkyHour(null); // Restore live real-time clock when leaving!
    }
  }

  if (!here) return;

  // Keep HUD tucked cleanly behind / hidden whenever a game modal (Teleport, Menu, Store) is open
  if (STATE.tour.hud) STATE.tour.hud.hidden = !!pl.paused;

  const t = api.time;

  // 1. Animate RGB Pixel Show (Preciados) + Twinkling Lights (Spadra & Terreno)
  if (STATE.animPts && STATE.animMeta.length) {
    const colAttr = STATE.animPts.geometry.attributes.color;
    const arr = colAttr.array;
    const meta = STATE.animMeta;
    // Cycle Preciados show through festive palettes every ~8 seconds (emerald signature -> candy red/green -> icy blue/white -> rainbow wave)
    const showMode = Math.floor(t / 8) % 4;
    for (let i = 0; i < meta.length; i++) {
      const m = meta[i];
      let r = m.br, g2 = m.bg, b = m.bb;
      if (m.kind === 'twinkle') {
        const tw = 0.72 + 0.28 * Math.sin(t * 4.5 + m.phase);
        r *= tw; g2 *= tw; b *= tw;
      } else if (m.kind === 'spadraMulti') {
        hslToRgb(m.h * 0.65 - t * 0.22 + m.r * 0.12, 0.92, 0.56, _tmpCol);
        r = _tmpCol.r; g2 = _tmpCol.g; b = _tmpCol.b;
      } else if (m.kind === 'precRoof' || m.kind === 'precTrim') {
        if (showMode === 0) {
          // Signature bright emerald pulse matching preciados.jpg!
          const w = 0.78 + 0.22 * Math.sin(t * 4 - m.r * 0.7);
          r = 0.08 * w; g2 = 1.0 * w; b = 0.52 * w;
        } else if (showMode === 1) {
          // Red & emerald chase
          const alt = Math.sin(t * 5 - m.r * 1.4 - m.h * 1.2) > 0;
          r = alt ? 1.0 : 0.1; g2 = alt ? 0.18 : 1.0; b = alt ? 0.25 : 0.45;
        } else if (showMode === 2) {
          // Icy cyan & emerald shimmer
          const w = 0.5 + 0.5 * Math.sin(t * 3.5 + m.r * 0.9);
          r = 0.2 * w; g2 = 0.95; b = 0.55 + 0.45 * w;
        } else {
          // Synchronized rainbow sweep
          hslToRgb(m.r * 0.06 - t * 0.25, 0.95, 0.55, _tmpCol);
          r = _tmpCol.r; g2 = _tmpCol.g; b = _tmpCol.b;
        }
      } else if (m.kind === 'precIcicle') {
        const drip = 0.55 + 0.45 * Math.sin(t * 6.0 + m.h * 6.0 + m.phase);
        r = 0.85 * drip; g2 = 0.96 * drip; b = 1.0 * drip;
      } else if (m.kind === 'precFlake') {
        const pulse = 0.65 + 0.35 * Math.sin(t * 3.6 + m.phase);
        if (showMode === 3) {
          hslToRgb(m.r * 0.12 + t * 0.2, 0.95, 0.56, _tmpCol);
          r = _tmpCol.r * pulse; g2 = _tmpCol.g * pulse; b = _tmpCol.b * pulse;
        } else if (showMode === 1 && (m.r % 2 === 0)) {
          r = 1.0 * pulse; g2 = 0.25 * pulse; b = 0.30 * pulse;
        } else {
          r = 0.12 * pulse; g2 = 1.0 * pulse; b = 0.58 * pulse;
        }
      } else if (m.kind === 'precFlakeCenter') {
        const tw = 0.7 + 0.3 * Math.sin(t * 5.2 + m.phase);
        r = tw; g2 = tw; b = tw;
      } else if (m.kind === 'precMega') {
        // Spiraling RGB pixel wave climbing the 5.6 m mega-tree cone!
        if (showMode === 0) {
          const band = 0.45 + 0.55 * Math.sin(m.h * 12 - t * 5.0 + m.r * 2);
          r = 0.10 + 0.85 * (band > 0.7 ? 1 : 0);
          g2 = 0.98 * band;
          b = 0.52 * band;
        } else {
          hslToRgb(m.h * 0.8 - t * 0.35 + m.r / (Math.PI * 2), 0.95, 0.55, _tmpCol);
          r = _tmpCol.r; g2 = _tmpCol.g; b = _tmpCol.b;
        }
      } else if (m.kind === 'precMini' || m.kind === 'precCane') {
        const wave = 0.65 + 0.35 * Math.sin(t * 5.0 - m.h * 4.0 + m.phase);
        const redHit = showMode === 1 && Math.sin(t * 4 + m.phase) > 0.2;
        r = (redHit ? 1.0 : 0.1) * wave;
        g2 = (redHit ? 0.2 : 1.0) * wave;
        b = (redHit ? 0.25 : 0.55) * wave;
      }
      arr[i * 3] = r; arr[i * 3 + 1] = g2; arr[i * 3 + 2] = b;
    }
    colAttr.needsUpdate = true;
  }

  // 2. Animate Spadra's 2 glowing singing face-trees (mouth opens/closes to a festive rhythm!)
  for (const fc of STATE.faceCanvases) {
    const open = 0.5 + 0.5 * Math.sin(t * 5.5 + fc.phase);
    const bucket = Math.round(open * 4);
    if (bucket !== fc.lastBucket) {
      fc.lastBucket = bucket;
      fc.drawFace(bucket / 4);
      fc.tex.needsUpdate = true;
    }
  }

  // 3. Animate Preciados's green LED matrix sign cycling messages
  if (STATE.matrixSign) {
    const stepIdx = Math.floor(t / 3.2);
    if (stepIdx !== STATE.matrixSign.lastStep) {
      STATE.matrixSign.lastStep = stepIdx;
      STATE.matrixSign.drawMatrix(t);
      STATE.matrixSign.tex.needsUpdate = true;
    }
  }

  // 4. Update falling snow particle systems (Spadra permanent + Preciados interactive button!)
  for (const sys of STATE.snowSystems) {
    if (!sys.permanent) {
      if (sys.timer > 0) {
        sys.timer -= dt;
        if (sys.timer <= 0) {
          sys.active = false;
          sys.pts.visible = false;
        } else if (sys.timer < 2.0) {
          sys.pts.material.opacity = (sys.timer / 2.0) * 0.88;
        }
      }
    }
    if (!sys.active) continue;
    const pos = sys.pos, meta = sys.meta, lot = sys.lot;
    for (let i = 0; i < meta.length; i++) {
      const m = meta[i];
      m.h -= m.vy * dt;
      m.r += Math.sin(t * 1.4 + m.drift) * 0.25 * dt;
      if (m.h < 0.05) {
        m.h = sys.hMax;
        m.r = sys.r0 + Math.random() * (sys.r1 - sys.r0);
        m.d = sys.d0 + Math.random() * (sys.d1 - sys.d0);
      }
      const w = lot.p3(m.r, m.d, m.h);
      pos[i * 3] = w[0]; pos[i * 3 + 1] = w[1]; pos[i * 3 + 2] = w[2];
    }
    sys.pts.geometry.attributes.position.needsUpdate = true;
  }

  // 5. Interactive Preciados "PRESS FOR SNOW!" proximity trigger & pulsing ring
  if (STATE.preciadosSnowCooldown > 0) STATE.preciadosSnowCooldown -= dt;
  if (STATE.preciadosSnowRing) {
    const s = 0.92 + 0.14 * Math.sin(t * 4);
    STATE.preciadosSnowRing.scale.set(s, s, 1);
  }
  if (STATE.preciadosSnowBtn && pl.x != null && STATE.preciadosSnowCooldown <= 0) {
    const dBtn = Math.hypot(pl.x - STATE.preciadosSnowBtn[0], pl.y - STATE.preciadosSnowBtn[1]);
    if (dBtn < 2.4) triggerPreciadosSnow();
  }

  // 6. Enable house PointLights only when nearby (saves fragment cost on iPads) & dim in daytime
  const nightScale = STATE.nightOn ? 1.0 : 0.25;
  for (const hl of STATE.houseLights) {
    const dist = pl.x != null ? Math.hypot(pl.x - hl.x, pl.y - hl.y) : 999;
    hl.light.visible = dist < 110;
    hl.light.intensity = hl.baseIntensity * nightScale;
  }

  // 7. Gently pulse Stop 1/2/3 beacons (fade label smoothly when close so house view stays unobstructed!)
  for (const b of STATE.beacons) {
    const dist = pl.x != null ? Math.hypot(pl.x - b.x, pl.y - b.y) : 99;
    b.ring.material.opacity = 0.40 + 0.25 * Math.sin(t * 2.8 + b.idx);
    b.sp.visible = dist > 20;
    b.sp.position.y = b.baseY + 0.18 * Math.sin(t * 2.2 + b.idx);
  }

  // 8. Proximity Audio Tour Engine (approach & arrival triggers without overlapping clips!)
  if (pl.x != null && t - STATE.tour.lastDistCheck > 0.15) {
    STATE.tour.lastDistCheck = t;
    const T = STATE.tour;
    STOPS.forEach((s, idx) => {
      const dist = Math.hypot(pl.x - s.viewPt[0], pl.y - s.viewPt[1]);
      // Arrival trigger: within arrivalDist of stop
      if (dist <= s.arrivalDist) {
        if (T.activeIdx !== idx) {
          T.activeIdx = idx;
          T.visited[idx] = true;
          const next = STOPS[idx + 1];
          if (next) api.setGuide(STATE.pk.place, next.viewPt[0], next.viewPt[1], `Stop ${next.num} · ${next.address}`);
          else api.setGuide(STATE.pk.place, null, null, '');
          api.banner(`🎄 Stop ${s.num} · ${s.address}`, s.title);
          renderHud();
        }
        const key = `${idx}:arrival`;
        if (!T.played[key] && s.arrivalClip) {
          playTourClip(s.arrivalClip, `Stop ${s.num} · ${s.title}`, key, false);
        }
      } else if (s.approachClip && dist <= s.approachDist && dist > s.arrivalDist + 4) {
        // Approach trigger: heading into Stop 2 or Stop 3 (only if arrival hasn't already played and we're away from other stops)
        const key = `${idx}:approach`;
        const awayFromActive = Math.hypot(pl.x - STOPS[T.activeIdx].viewPt[0], pl.y - STOPS[T.activeIdx].viewPt[1]) > 55;
        if (!T.played[key] && !T.played[`${idx}:arrival`] && (!T.playing || awayFromActive)) {
          playTourClip(s.approachClip, `Approaching Stop ${s.num} · ${s.address}`, key, false);
        }
      }
    });
  }
}
