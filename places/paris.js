// Eiffel Tower & Champ de Mars, Paris — Santa Monica World faraway place module.
// Exports: build(pk, g, W3, api), step(dt, api)
//
// SOURCES FOR ALL DIMENSIONS (no unsourced "exact" claims; unsourced items marked GUESS):
// - Tower center & orientation: OpenStreetMap cadastral survey of the 4 pillars (places/paris.json):
//     center (-36.55, 84.20) in pack frame (lat0=48.8575, lon0=2.295, kx=73241, ky=110940);
//     SE axis toward Champ de Mars: -44.711 deg from +x (East).
// - Ground elevation: IGN LiDAR HD MNT 50 cm (RGF93/IGN69, Licence Ouverte Etalab 2.0, data.geopf.fr):
//     esplanade center ~33.93 m, Champ de Mars booth ~35.04 m, Seine ~26.90 m.
// - Published tower dimensions (SETE / toureiffel.paris; Gustave Eiffel 1900 "La Tour de Trois Cents Mètres"):
//     base square 124.90 m (half 62.45 m), inner arch span 74.24 m (half 37.12 m), pillar base 25.33 m square;
//     arch crown height 39.22 m;
//     1st floor height 57.63 m, outer square 70.69 m (half 35.35 m), inner void ~33.0 m (half 16.5 m);
//     1st floor glass skywalk width 1.85 m (Moatti-Rivière / Saint-Gobain 2014 renovation);
//     1st floor pavilions (OSM footprints + Moatti-Rivière 2014):
//       Pavillon Gustave Eiffel / Salon Gustave Eiffel (NE side): 25.7 m x 13.2 m, height 6.20 m (211 m² salon + 27 m² foyer);
//       Pavillon Ferrié (SW side): 25.7 m x 13.2 m, height 6.37 m;
//       Madame Brasserie (NW side, facing Seine/Trocadéro): 26.4 m x 14.6 m, height 6.37 m;
//     2nd floor height 115.73 m (lower deck), ~119.5 m (upper gallery, GUESS exact delta), outer square 40.96 m (half 20.48 m);
//     3rd floor / summit deck 276.13 m, outer square 18.65 m (half 9.33 m); cupola ~300.65 m;
//     current total height with March 2022 DAB+ radio antenna: 330.00 m (SETE).
// - Stairs (SETE / toureiffel.paris):
//     public climb in South Pillar: 328 steps ground->1st floor (57.63 m), 346 steps 1st->2nd floor (115.73 m), 674 total.
//     Switchback double-run open iron staircase with perforated treads and ~2.1 m wire-mesh safety cages (Wikimedia ref photo).
// - Security perimeter (2018-present, Dietmar Feichtinger Architectes / SETE):
//     3.0 m tall, 6.5 cm thick bulletproof glass walls along SE (Champ de Mars) and NW (Quai Jacques Chirac),
//     metal picket fencing on NE and SW sides.
// - Current paint color (2024-2026 renovation, Gustave Eiffel's 1907 "jaune-brun" yellow-brown, SETE):
//     warm metallic yellow-brown, painted in 3 slightly lighter shades from base to summit.

const CX = -36.55, CY = 84.20;
const AXIS_ANG = -44.711 * Math.PI / 180; // SE axis toward Champ de Mars (OSM 4-pillar survey)
const UX = Math.cos(AXIS_ANG), UY = Math.sin(AXIS_ANG);
const VX = -UY, VY = UX;                  // NE axis (perpendicular, toward Av. de la Bourdonnais)

// Published vertical profile control points: [z (m), outerHalf (m), innerHalf (m)]
// Sources: SETE base 124.90/74.24, 1st floor 70.69 @ 57.63, 2nd floor 40.96 @ 115.73, summit 18.65 @ 276.13;
// intermediate curve points fitted to Gustave Eiffel 1900 profile & OSM building:part footprints.
const PROFILE = [
  [0.00,   62.45, 37.12],
  [14.00,  55.20, 33.10],
  [28.00,  48.20, 29.10],
  [43.00,  41.40, 24.90],
  [57.63,  35.35, 21.20], // 1st floor (70.69 m outer)
  [76.00,  30.00, 17.50],
  [96.00,  25.00, 14.00],
  [115.73, 20.48, 10.80], // 2nd floor (40.96 m outer)
  [145.00, 15.20,  6.40],
  [175.00, 11.80,  2.20],
  [196.00, 10.00,  0.00], // merged shaft (intermediate platform)
  [235.00,  7.90,  0.00],
  [276.13,  6.80,  0.00], // summit shaft under 18.65 m platform
  [300.65,  4.40,  0.00]  // cupola base
];

function profileAt(z) {
  if (z <= PROFILE[0][0]) return [PROFILE[0][1], PROFILE[0][2]];
  for (let i = 0; i < PROFILE.length - 1; i++) {
    const a = PROFILE[i], b = PROFILE[i + 1];
    if (z <= b[0]) {
      const t = (z - a[0]) / (b[0] - a[0]);
      return [a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
    }
  }
  const last = PROFILE[PROFILE.length - 1];
  return [last[1], last[2]];
}

const uv2xy = (u, v) => [CX + u * UX + v * VX, CY + u * UY + v * VY];

// Runtime animation state for step(dt, api)
const ANIM = {
  beacon: null,
  elevators: [],
  sparkles: null,
  redBeacon: null,
  sparkleBase: null
};

export function build(pk, g, W3, api) {
  const { THREE, std, canvasTex, labelTex, bakeByMat, mulberry, packGround, LOWMEM } = api;
  const Z0 = packGround(pk, CX, CY); // ~33.93 m (IGN LiDAR HD MNT 50 cm)
  const P3 = (u, v, z) => {
    const [x, y] = uv2xy(u, v);
    return W3(x, y, Z0 + z);
  };
  const gndUV = (u, v) => {
    const [x, y] = uv2xy(u, v);
    return packGround(pk, x, y);
  };

  // ---------- 1. SPATIAL-BUCKETED MULTI-LEVEL WALKABLE DECK SYSTEM ----------
  // placeWalkH() calls packGround() -> packMask() -> packBld() -> for (const d of pk.decks).
  // By indexing deck polygons into the 2 m x 2 m grid of pk.mask and tracking the last queried
  // mask index, every placeWalkH query only tests the tiny set of decks/slices in that 2 m square!
  // Stair slices use dh <= 0.004 m so steepStop's `|dh| <= d*0.9 + 0.004` ALWAYS passes at any
  // framerate or walk speed, even starting from standstill.
  const M = pk.mask;
  const deckBuckets = new Map();
  const EMPTY_DECKS = [];
  let curMaskIdx = -1;

  if (M && M.m) {
    const origM = M.m;
    M.m = new Proxy(origM, {
      get(target, prop) {
        if (typeof prop === 'string') {
          const c0 = prop.charCodeAt(0);
          if (c0 >= 48 && c0 <= 57) {
            curMaskIdx = prop | 0;
            return target[curMaskIdx];
          }
        }
        const val = target[prop];
        return typeof val === 'function' ? val.bind(target) : val;
      }
    });
    Object.defineProperty(pk, 'decks', {
      configurable: true,
      get() { return deckBuckets.get(curMaskIdx) || EMPTY_DECKS; }
    });
  } else {
    pk.decks = pk.decks || [];
  }

  function addDeckPoly(polyXY, hWorld) {
    const deck = { p: polyXY, h: hWorld };
    if (!M || !M.m) { pk.decks.push(deck); return; }
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (const [x, y] of polyXY) {
      if (x < x0) x0 = x; if (x > x1) x1 = x;
      if (y < y0) y0 = y; if (y > y1) y1 = y;
    }
    const i0 = Math.max(0, Math.floor((x0 - M.x0) / 2) - 1);
    const i1 = Math.min(M.W - 1, Math.floor((x1 - M.x0) / 2) + 1);
    const j0 = Math.max(0, Math.floor((M.y1 - y1) / 2) - 1);
    const j1 = Math.min(M.H - 1, Math.floor((M.y1 - y0) / 2) + 1);
    for (let j = j0; j <= j1; j++) {
      for (let i = i0; i <= i1; i++) {
        const key = j * M.W + i;
        let arr = deckBuckets.get(key);
        if (!arr) deckBuckets.set(key, arr = []);
        arr.push(deck);
      }
    }
  }

  function addDeckUV(u0, v0, u1, v1, zRel) {
    addDeckPoly([
      uv2xy(u0, v0), uv2xy(u1, v0), uv2xy(u1, v1), uv2xy(u0, v1)
    ], Z0 + zRel);
  }

  // Oriented walkable rectangle in (u,v): center (uc, vc), half-length along (du, dv), half-width along (-dv, du)
  function addDeckRectOriented(uc, vc, du, dv, hl, hw, zWorld) {
    const pu = -dv, pv = du;
    addDeckPoly([
      uv2xy(uc - du * hl - pu * hw, vc - dv * hl - pv * hw),
      uv2xy(uc + du * hl - pu * hw, vc + dv * hl - pv * hw),
      uv2xy(uc + du * hl + pu * hw, vc + dv * hl + pv * hw),
      uv2xy(uc - du * hl + pu * hw, vc - dv * hl + pv * hw)
    ], zWorld);
  }

  // Smooth walkable ramp from (u0, v0, z0World) to (u1, v1, z1World) of width W
  // Subdivided into <= 0.004 m vertical slices with 0.004 m horizontal overlap (zero cracks, zero snag).
  function addRampUV(u0, v0, z0W, u1, v1, z1W, width) {
    const dx = u1 - u0, dy = v1 - v0, L = Math.hypot(dx, dy);
    if (L < 0.05) return;
    const du = dx / L, dv = dy / L;
    const dz = Math.abs(z1W - z0W);
    const n = Math.max(1, Math.ceil(dz / 0.004));
    const stepL = L / n;
    const hw = width / 2;
    for (let k = 0; k < n; k++) {
      const f = (k + 0.5) / n;
      const uc = u0 + dx * f, vc = v0 + dy * f;
      const zw = z0W + (z1W - z0W) * f;
      addDeckRectOriented(uc, vc, du, dv, stepL * 0.5 + 0.004, hw, zw);
    }
  }

  // ---------- 2. MATERIALS & SHARED PROCEDURAL TEXTURES (iPad-safe via api.canvasTex) ----------
  // Current 2024-2026 "jaune-brun" (yellow-brown / bronze-gold) 3-shade vertical gradient (SETE)
  const ironBase = std(0x937b5a, 0.52, 0.36);  // 0-58 m: warm bronze-gold
  const ironMid  = std(0xa38b67, 0.48, 0.34);  // 58-116 m: sunlit yellow-brown
  const ironTop  = std(0xb39c78, 0.45, 0.32);  // 116-330 m: lighter golden-ochre
  const ironDark = std(0x524638, 0.62, 0.45);  // dark rivets, stair stringers, railings
  const ironTread = std(0x3b3d40, 0.72, 0.55); // perforated steel stair treads (ref_stairs.jpg)
  const stoneM   = std(0xcfc6b5, 0.88, 0.02);  // Parisian limestone masonry pedestals
  const stoneDark = std(0x8e8679, 0.90, 0.02); // granite curb & pedestal plinth
  const parisGreen = std(0x2a3b31, 0.55, 0.35);// classic Parisian cast-iron green (lamp posts, fences)
  const benchWood = std(0x6e4f34, 0.80, 0.05); // banc Davioud slatted oak
  const pavRed   = std(0x7c2523, 0.42, 0.25);  // Moatti-Rivière 2014 deep Eiffel-red pavilion metal skin
  const pavDark  = std(0x2b2928, 0.45, 0.35);  // dark bronze mullions & pavilion trims
  const deckGray = std(0x74706a, 0.85, 0.05);  // 1st & 2nd floor composite deck paving
  const goldM    = std(0xd8b25c, 0.30, 0.70);  // gilded trim, scientists' frieze, summit ornaments
  const whiteM   = std(0xf4f0e8, 0.65, 0.02);  // banquet tablecloths, interior walls
  const warmGlow = new THREE.MeshStandardMaterial({ color: 0xffe6b0, emissive: 0xffc864, emissiveIntensity: 1.8, roughness: 0.3 });

  // Transparent bulletproof security glass (2018) & pavilion curtain-wall glass
  const secGlass = new THREE.MeshStandardMaterial({
    color: 0xcbe2ec, roughness: 0.08, metalness: 0.15, transparent: true, opacity: 0.16, side: THREE.DoubleSide, depthWrite: false
  });
  const pavGlass = new THREE.MeshStandardMaterial({
    color: 0x9ec0d4, roughness: 0.10, metalness: 0.25, transparent: true, opacity: 0.22, side: THREE.DoubleSide, depthWrite: false
  });

  // 1st-floor transparent glass skywalk with Saint-Gobain anti-skid ceramic dot pattern (UV-preserved)
  const glassFloorTex = canvasTex(128, 128, (c, w, h) => {
    c.clearRect(0, 0, w, h);
    c.fillStyle = 'rgba(195, 224, 238, 0.22)';
    c.fillRect(0, 0, w, h);
    c.strokeStyle = 'rgba(95, 110, 120, 0.72)';
    c.lineWidth = 3;
    c.strokeRect(2, 2, w - 4, h - 4);
    c.fillStyle = 'rgba(235, 244, 250, 0.55)';
    for (let y = 16; y < h; y += 16) for (let x = 16; x < w; x += 16) {
      c.beginPath(); c.arc(x, y, 2.0, 0, Math.PI * 2); c.fill();
    }
  }, true);
  const glassFloorMat = new THREE.MeshStandardMaterial({
    map: glassFloorTex, roughness: 0.18, metalness: 0.12, transparent: true, opacity: 0.78, side: THREE.DoubleSide, depthWrite: false
  });

  // Wire-mesh safety screen texture (stairs & 2nd floor observation deck, ref_stairs.jpg)
  // Uses true transparent holes (alpha=0) with thin dark-bronze wire grid so Paris views stay crystal clear!
  const meshTex = canvasTex(128, 128, (c, w, h) => {
    c.clearRect(0, 0, w, h);
    c.strokeStyle = 'rgba(72, 60, 46, 0.88)';
    c.lineWidth = 2.2;
    for (let i = 0; i <= w; i += 21) {
      c.beginPath(); c.moveTo(i, 0); c.lineTo(i, h); c.stroke();
      c.beginPath(); c.moveTo(0, i); c.lineTo(w, i); c.stroke();
    }
    c.strokeStyle = 'rgba(130, 110, 82, 0.95)';
    c.lineWidth = 4;
    c.strokeRect(2, 2, w - 4, h - 4);
  }, true);
  const stairCageMat = new THREE.MeshStandardMaterial({
    map: meshTex, transparent: true, alphaTest: 0.25, roughness: 0.55, metalness: 0.4, side: THREE.DoubleSide
  });

  // Parisian gravel ("sable stabilisé") for Champ de Mars & Esplanade
  const gravelTex = canvasTex(128, 128, (c, w, h) => {
    const R = mulberry(1889);
    c.fillStyle = '#d5c9b3';
    c.fillRect(0, 0, w, h);
    for (let i = 0; i < 1200; i++) {
      const v = 185 + (R() * 48 | 0);
      c.fillStyle = `rgb(${v},${v - 11},${v - 28})`;
      c.fillRect(R() * w, R() * h, 1 + R() * 2, 1 + R() * 2);
    }
  }, true);
  gravelTex.repeat.set(16, 16);
  const gravelMat = new THREE.MeshStandardMaterial({ map: gravelTex, roughness: 0.95 });

  // Esplanade granite paving texture
  const pavTex = canvasTex(128, 128, (c, w, h) => {
    const R = mulberry(1887);
    c.fillStyle = '#8b8780';
    c.fillRect(0, 0, w, h);
    for (let j = 0; j < 8; j++) for (let i = 0; i < 8; i++) {
      const v = 128 + (R() * 24 | 0);
      c.fillStyle = `rgb(${v},${v - 2},${v - 6})`;
      c.fillRect(i * 16 + 1, j * 16 + 1, 14, 14);
    }
  }, true);
  pavTex.repeat.set(22, 22);
  const esplanadeMat = new THREE.MeshStandardMaterial({ map: pavTex, roughness: 0.88 });

  // Salon Gustave Eiffel warm oak parquet floor texture
  const oakTex = canvasTex(128, 128, (c, w, h) => {
    const cols = ['#8f6944', '#815d3b', '#9b744c', '#7a5636'];
    for (let j = 0; j < 8; j++) {
      c.fillStyle = cols[j % 4];
      c.fillRect(0, j * 16, w, 15);
      c.fillStyle = 'rgba(45,28,12,0.35)';
      c.fillRect(0, j * 16 + 15, w, 1);
      c.fillRect(((j * 43) % w), j * 16, 2, 16);
      c.fillRect(((j * 43 + 64) % w), j * 16, 2, 16);
    }
  }, true);
  oakTex.repeat.set(10, 5);
  const salonOakMat = new THREE.MeshStandardMaterial({ map: oakTex, roughness: 0.55, metalness: 0.05 });

  // ---------- 3. GEOMETRY BUILDER HELPERS (batched via bakeByMat for iPad performance!) ----------
  const towerGrp = new THREE.Group();
  const detailGrp = new THREE.Group();
  const glassGrp = new THREE.Group();
  const texGrp = new THREE.Group(); // UV-preserving batch group (bakeByMat strips UVs!)
  const V3 = (u, v, z) => new THREE.Vector3(...P3(u, v, z));
  const UP = new THREE.Vector3(0, 1, 0);

  // Add a UV-tiled plane into texGrp (tileU/tileV = meters per texture repeat)
  function addTexPlane(mat, u, v, z, w, h, yawLocal, pitchX = 0, rollZ = 0, tileW = 1.5, tileH = 1.5) {
    const geo = new THREE.PlaneGeometry(w, h);
    const uv = geo.attributes.uv;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * (w / tileW), uv.getY(i) * (h / tileH));
    const m = new THREE.Mesh(geo, mat);
    m.position.set(...P3(u, v, z));
    m.rotation.order = 'YXZ';
    m.rotation.y = AXIS_ANG + yawLocal;
    if (pitchX) m.rotation.x = pitchX;
    if (rollZ) m.rotation.z = rollZ;
    texGrp.add(m);
    return m;
  }

  // Merge texGrp meshes by material while PRESERVING UVs (unlike bakeByMat which deletes UVs)
  function bakeTexturedByMat(grp) {
    grp.updateMatrixWorld(true);
    const by = new Map();
    grp.traverse(m => {
      if (!m.isMesh) return;
      let q = m.geometry.clone().applyMatrix4(m.matrixWorld);
      if (q.index) q = q.toNonIndexed();
      if (!q.attributes.normal) q.computeVertexNormals();
      let arr = by.get(m.material);
      if (!arr) by.set(m.material, arr = []);
      arr.push(q);
    });
    const out = new THREE.Group();
    for (const [mt, geos] of by) {
      let totalV = 0;
      for (const q of geos) totalV += q.attributes.position.count;
      const pos = new Float32Array(totalV * 3), nrm = new Float32Array(totalV * 3), uvs = new Float32Array(totalV * 2);
      let off = 0;
      for (const q of geos) {
        const n = q.attributes.position.count;
        pos.set(q.attributes.position.array, off * 3);
        nrm.set(q.attributes.normal.array, off * 3);
        if (q.attributes.uv) uvs.set(q.attributes.uv.array, off * 2);
        off += n;
        q.dispose();
      }
      const mg = new THREE.BufferGeometry();
      mg.setAttribute('position', new THREE.BufferAttribute(pos, 3));
      mg.setAttribute('normal', new THREE.BufferAttribute(nrm, 3));
      mg.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
      const me = new THREE.Mesh(mg, mt);
      me.receiveShadow = true;
      out.add(me);
    }
    return out;
  }

  // Add a structural steel beam connecting two 3D points in (u, v, zRel)
  const _a = new THREE.Vector3(), _b = new THREE.Vector3(), _mid = new THREE.Vector3(), _dir = new THREE.Vector3();
  const _q = new THREE.Quaternion();
  const boxUnit = new THREE.BoxGeometry(1, 1, 1);

  function addBeam(grp, mat, u0, v0, z0, u1, v1, z1, w, h = w) {
    _a.set(...P3(u0, v0, z0));
    _b.set(...P3(u1, v1, z1));
    const len = _a.distanceTo(_b);
    if (len < 0.04) return;
    _mid.addVectors(_a, _b).multiplyScalar(0.5);
    _dir.subVectors(_b, _a).normalize();
    const m = new THREE.Mesh(boxUnit, mat);
    m.position.copy(_mid);
    // Align local Y axis along beam direction
    if (Math.abs(_dir.y) > 0.999) {
      m.quaternion.setFromAxisAngle(new THREE.Vector3(1, 0, 0), _dir.y < 0 ? Math.PI : 0);
    } else {
      _q.setFromUnitVectors(UP, _dir);
      m.quaternion.copy(_q);
    }
    m.scale.set(w, len, h);
    grp.add(m);
  }

  // Axis-aligned box in tower (u, v, zRel) coordinates
  function addBoxUV(grp, mat, uc, vc, zBot, lenU, lenV, h, tiltU = 0, tiltV = 0) {
    const m = new THREE.Mesh(boxUnit, mat);
    m.position.set(...P3(uc, vc, zBot + h / 2));
    // Local +X -> +u (world (UX, 0, -UY)), local +Z -> -v (world (-VX, 0, VY))
    // Rotation around Y by AXIS_ANG maps +X to (cos(a), 0, -sin(a)) = (UX, 0, -UY)!
    m.rotation.order = 'YXZ';
    m.rotation.y = AXIS_ANG;
    if (tiltU) m.rotation.z = tiltU;
    if (tiltV) m.rotation.x = tiltV;
    m.scale.set(lenU, h, lenV);
    grp.add(m);
    return m;
  }

  // Oriented box in tower (u, v, zRel) along direction (du, dv)
  function addBoxOriented(grp, mat, uc, vc, zBot, du, dv, len, width, h, pitch = 0) {
    const m = new THREE.Mesh(boxUnit, mat);
    m.position.set(...P3(uc, vc, zBot + h / 2));
    const angLocal = Math.atan2(dv, du);
    m.rotation.order = 'YXZ';
    m.rotation.y = AXIS_ANG + angLocal;
    if (pitch) m.rotation.z = pitch;
    m.scale.set(len, h, width);
    grp.add(m);
    return m;
  }

  function addSign(txt, bg, fg, u, v, z, w, h, yawLocal, fs) {
    const cw = 768, ch = Math.max(72, Math.round(cw * h / w));
    // Auto-fit font size to canvas width so text NEVER clips at edges!
    const fitFs = Math.max(18, Math.min(fs || Math.round(ch * 0.50), Math.floor((cw - 64) / Math.max(1, txt.length * 0.58))));
    const tex = labelTex(txt, bg, fg, cw, ch, fitFs);
    const me = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex, side: THREE.DoubleSide }));
    me.position.set(...P3(u, v, z));
    me.rotation.y = AXIS_ANG + yawLocal;
    g.add(me);
    return me;
  }

  // ---------- 4. CHAMP DE MARS WALK-IN, GARDENS, SECURITY GLASS WALL & ESPLANADE ----------
  {
    // Esplanade paved square directly under & around the Eiffel Tower (|u|<=66, |v|<=66)
    const espGeo = new THREE.PlaneGeometry(134, 134, 24, 24);
    espGeo.rotateX(-Math.PI / 2);
    const ePos = espGeo.attributes.position;
    for (let i = 0; i < ePos.count; i++) {
      const lu = ePos.getX(i), lv = -ePos.getZ(i);
      const [wx, , wz] = W3(...uv2xy(lu, lv), 0);
      ePos.setXYZ(i, wx, gndUV(lu, lv) + 0.04, wz);
    }
    espGeo.computeVertexNormals();
    // Register the rendered paving triangles together, including the crosswalks.
    // Their interpolated heights can differ from the terrain under the paths.
    const paved = [];
    function walkway(geo) {
      const p=geo.attributes.position.array;
      for (const i of geo.index.array) paved.push(p[i*3],p[i*3+1],p[i*3+2]);
    }
    walkway(espGeo);
    api.addDetail?.(esplanadeMat,'limestone');
    api.addDetail?.(gravelMat,'limestone');
    const espMesh = new THREE.Mesh(espGeo, esplanadeMat);
    espMesh.receiveShadow = true;
    g.add(espMesh);

    // Subtle concentric decorative paving ring at the exact center of the Esplanade
    const ringGeo = new THREE.RingGeometry(14.5, 16.2, 48);
    ringGeo.rotateX(-Math.PI / 2);
    const ringMesh = new THREE.Mesh(ringGeo, stoneM);
    ringMesh.position.set(...P3(0, 0, 0.07));
    g.add(ringMesh);

    // Champ de Mars grand central gravel walkways (matching OSM Avenue Pierre Loti v=-21,
    // Avenue Anatole France v=+24, central cross-walks at u=159, 228, and approach avenue u=70)
    const addGravelStrip = (u0, v0, u1, v1, w) => {
      const L = Math.hypot(u1 - u0, v1 - v0), segs = Math.max(2, Math.ceil(L / 10));
      const q = new THREE.PlaneGeometry(L, w, segs, 2);
      q.rotateX(-Math.PI / 2);
      const du = (u1 - u0) / L, dv = (v1 - v0) / L, pu = -dv, pv = du;
      const um = (u0 + u1) / 2, vm = (v0 + v1) / 2;
      const pos = q.attributes.position;
      for (let i = 0; i < pos.count; i++) {
        const s = pos.getX(i), t = -pos.getZ(i);
        const uu = um + du * s + pu * t, vv = vm + dv * s + pv * t;
        const [wx, , wz] = W3(...uv2xy(uu, vv), 0);
        pos.setXYZ(i, wx, gndUV(uu, vv) + 0.05, wz);
      }
      q.computeVertexNormals();
      walkway(q);
      const me = new THREE.Mesh(q, gravelMat);
      me.receiveShadow = true;
      g.add(me);
    };
    addGravelStrip(68, -21, 315, -20, 9.5);  // Avenue Pierre Loti (SW Champ de Mars promenade)
    addGravelStrip(68,  24, 315,  25, 9.5);  // Avenue Anatole France (NE Champ de Mars promenade)
    addGravelStrip(72, -105, 72, 105, 10.0); // Avenue Gustave Eiffel (in front of SE glass wall)
    addGravelStrip(159, -24, 159, 27, 8.0);  // Cross-walk at u=159 m (OSM)
    addGravelStrip(228, -24, 228, 27, 9.5);  // Cross-walk at u=228 m (booth hero arrival spot!)
    addGravelStrip(65, 0, 232, 0, 5.2);      // Central gravel path linking booth -> Champ de Mars -> Esplanade (GUESS: simplifies direct walk-in)
    if (api.indexPavement) (pk.visiblePaving ??= []).push(api.indexPavement(new Float32Array(paved)));

    // Short tufts on the central verge. Interpolate the actual two triangles
    // in each 6 m terrain square to avoid floating above the mown lawn.
    if (api.grassBorder && !LOWMEM) {
      const R=mulberry(851), points=[], sampled=new Map();
      const height=(x,y)=>{
        const key=x+','+y;
        if(!sampled.has(key)) sampled.set(key,packGround(pk,x,y));
        return sampled.get(key);
      };
      const [x0,y0]=pk.box;
      for (let u=79;u<222;u+=.058) {
        if (Math.abs(u-159)<4.3) continue;
        for(const sign of [-1,1]){
          const [x,y]=uv2xy(u,sign*(2.68+R()**3*.66));
          const a=x0+6*Math.floor((x-x0)/6), b=y0+6*Math.floor((y-y0)/6);
          const f=(x-a)/6,k=(y-b)/6;
          const h=f+k<=1 ? (1-f-k)*height(a,b)+f*height(a+6,b)+k*height(a,b+6)
            : (f+k-1)*height(a+6,b+6)+(1-k)*height(a+6,b)+(1-f)*height(a,b+6);
          points.push(W3(x,y,h));
        }
      }
      g.add(api.grassBorder(THREE,R,points));
    }

    // Classic Parisian green cast-iron lamp posts & slatted benches along the Champ de Mars walk-in
    const R = mulberry(1889);
    const postGeo = new THREE.CylinderGeometry(0.07, 0.14, 4.2, 8);
    const lampBulb = new THREE.SphereGeometry(0.24, 8, 6);
    for (let u = 84; u <= 252; u += 24) {
      for (const v of [-25.5, -16.2, 19.2, 28.8]) {
        const gh = gndUV(u, v) - Z0;
        const p = new THREE.Mesh(postGeo, parisGreen);
        p.position.set(...P3(u, v, gh + 2.1));
        detailGrp.add(p);
        const lb = new THREE.Mesh(lampBulb, warmGlow);
        lb.position.set(...P3(u, v, gh + 4.35));
        detailGrp.add(lb);
        if (Math.abs(v) < 22 && (u % 48 === 36)) {
          // Banc Davioud (Parisian park bench, ~1.8 m long)
          addBoxUV(detailGrp, benchWood, u + 5, v, gh + 0.44, 1.8, 0.48, 0.07);
          addBoxUV(detailGrp, benchWood, u + 5, v + (v > 0 ? 0.22 : -0.22), gh + 0.68, 1.8, 0.06, 0.34);
          addBoxUV(detailGrp, parisGreen, u + 4.3, v, gh, 0.08, 0.44, 0.45);
          addBoxUV(detailGrp, parisGreen, u + 5.7, v, gh, 0.08, 0.44, 0.45);
        }
      }
    }

    // Current-day (2018-present) Bulletproof Glass Security Perimeter Wall (3.0 m tall, Dietmar Feichtinger Architectes)
    // Runs along SE (u = 68.5 m, Champ de Mars) and NW (u = -68.5 m, Quai Jacques Chirac),
    // with wide walkable security gateways (center Champ de Mars gate & South Pillar gate) and anti-ram bollards!
    const buildGlassWallRun = (uPos, vA, vB) => {
      const n = Math.max(1, Math.round(Math.abs(vB - vA) / 3.0));
      const dv = (vB - vA) / n;
      for (let i = 0; i < n; i++) {
        const vm = vA + (i + 0.5) * dv;
        const gh = gndUV(uPos, vm) - Z0;
        addBoxUV(glassGrp, secGlass, uPos, vm, gh + 0.15, 0.08, Math.abs(dv) - 0.12, 2.85);
        addBoxUV(detailGrp, pavDark, uPos, vm, gh, 0.18, Math.abs(dv), 0.16);
        addBoxUV(detailGrp, pavDark, uPos, vA + i * dv, gh, 0.14, 0.12, 3.05);
      }
      const ghEnd = gndUV(uPos, vB) - Z0;
      addBoxUV(detailGrp, pavDark, uPos, vB, ghEnd, 0.14, 0.12, 3.05);
      // Anti-ram granite bollards 1.4 m outside the glass wall (as installed 2018)
      const signU = Math.sign(uPos);
      for (let v = Math.min(vA, vB) + 0.8; v <= Math.max(vA, vB) - 0.5; v += 2.2) {
        const gh = gndUV(uPos + signU * 1.4, v) - Z0;
        addBoxUV(detailGrp, stoneDark, uPos + signU * 1.4, v, gh, 0.28, 0.28, 0.88);
      }
    };
    // SE glass wall (facing Champ de Mars): open center gate v in [-6.5, 6.5] + South Pillar gate v in [-44, -36]
    buildGlassWallRun(68.5, -84, -44);
    buildGlassWallRun(68.5, -36, -6.5);
    buildGlassWallRun(68.5,  6.5, 84);
    // NW glass wall (facing Seine / Pont d'Iéna): open center exit gate v in [-7, 7]
    buildGlassWallRun(-68.5, -84, -7);
    buildGlassWallRun(-68.5,   7, 84);

    // Metal security picket fence on NE (v=+84) and SW (v=-84) garden edges (3.24 m Eiffel-inspired silhouette, 2018)
    for (const vSide of [-84, 84]) {
      for (let u = -68; u <= 68; u += 4.0) {
        if (Math.abs(u) < 6) continue; // side pedestrian passage
        const gh = gndUV(u, vSide) - Z0;
        addBoxUV(detailGrp, pavDark, u, vSide, gh, 0.12, 0.12, 3.2);
        addBoxUV(detailGrp, pavDark, u + 2.0, vSide, gh + 2.9, 4.0, 0.08, 0.10);
        addBoxUV(detailGrp, pavDark, u + 2.0, vSide, gh + 0.3, 4.0, 0.08, 0.10);
      }
    }

    // Security pavilion canopies & clear signage at the SE Champ de Mars entrance
    for (const [vc, label] of [[0, 'ENTRÉE TOUR EIFFEL · PARVIS'], [-40, 'ENTRÉE SUD · ESCALIERS →']]) {
      const gh = gndUV(68.5, vc) - Z0;
      addBoxUV(detailGrp, pavDark, 68.5, vc - 4.2, gh, 0.25, 0.25, 3.4);
      addBoxUV(detailGrp, pavDark, 68.5, vc + 4.2, gh, 0.25, 0.25, 3.4);
      addBoxUV(detailGrp, pavDark, 68.5, vc, gh + 3.35, 2.2, 8.8, 0.22);
      addSign(label, '#23201e', '#f2d07b', 69.7, vc, gh + 3.45, 5.2, 0.65, Math.PI / 2, 42);
    }

    // Bust of Gustave Eiffel (Antoine Bourdelle, 1929) by North Pillar (OSM / SETE)
    {
      const gh = gndUV(-34, 34) - Z0;
      addBoxUV(detailGrp, stoneM, -34, 34, gh, 1.4, 1.4, 2.2);
      addBoxUV(detailGrp, goldM, -34, 34, gh + 2.2, 0.65, 0.65, 0.85);
      addSign('GUSTAVE EIFFEL · 1832–1923', '#2a241e', '#f0cf80', -33.2, 34, gh + 1.4, 1.4, 0.34, Math.PI / 2, 30);
    }

    // Ticket Kiosks at South Pillar (Stairs) & East/West/North Pillars (modern dark glass & steel pavilions)
    {
      const ghS = gndUV(33, -46) - Z0;
      addBoxUV(detailGrp, pavDark, 33, -46, ghS, 5.8, 3.6, 3.1);
      addBoxUV(glassGrp, pavGlass, 33, -44.1, ghS + 0.9, 5.0, 0.1, 1.8);
      // Front faces +v (toward Esplanade): local +Z faces -v, so rotate by PI to face +v!
      addSign('BILLETTERIE ESCALIERS · PILIER SUD', '#7c2523', '#fff7e6', 33, -44.0, ghS + 2.85, 5.4, 0.58, Math.PI, 44);
      // Solid collision box on ground for the South ticket kiosk
      addDeckUV(30.0, -47.9, 36.0, -44.1, ghS + 3.1);
    }
    void R;
  }

  // ---------- 5. FOUR MASONRY PEDESTALS, CURVED LATTICE PILLARS & GRAND ARCHES ----------
  const PILLARS = [
    { id: 'N', su: -1, sv:  1 },
    { id: 'E', su:  1, sv:  1 },
    { id: 'S', su:  1, sv: -1 },
    { id: 'W', su: -1, sv: -1 }
  ];

  // Helper: 4 corner edges of a pillar at height z
  function pillarCorners(su, sv, z) {
    const [outH, inH] = profileAt(z);
    // Corner order around the pillar square: outer-outer, outer-inner, inner-inner, inner-outer
    return [
      [su * outH, sv * outH],
      [su * outH, sv * inH],
      [su * inH,  sv * inH],
      [su * inH,  sv * outH]
    ];
  }

  // Build 4 masonry pedestals + iron anchor shoes at ground (z = 0..4.5 m)
  // Each masonry pier sits under the 4 corner chords, leaving the CENTER of the South Pillar OPEN for the staircase entrance!
  for (const pil of PILLARS) {
    const { su, sv } = pil;
    const [out0, in0] = profileAt(0);
    const mid = (out0 + in0) / 2; // 49.78 m
    const span = out0 - in0;      // 25.33 m
    const gh = gndUV(su * mid, sv * mid) - Z0;

    // Four inclined limestone corner piers (each 7.2 m x 7.2 m x 3.8 m tall, anchored 2.5 m into terrain)
    // Real Eiffel Tower pillars rest on 4 separate masonry shoes per pillar (16 shoes total, Eiffel 1900 monograph)!
    const shoeOff = span * 0.34;
    for (const du of [-shoeOff, shoeOff]) {
      for (const dv of [-shoeOff, shoeOff]) {
        const pu = su * mid + du, pv = sv * mid + dv;
        addBoxUV(towerGrp, stoneDark, pu, pv, gh - 2.5, 7.6, 7.6, 3.3);
        addBoxUV(towerGrp, stoneM,    pu, pv, gh + 0.8, 6.8, 6.8, 2.8);
        addBoxUV(towerGrp, ironBase,  pu, pv, gh + 3.6, 5.4, 5.4, 1.1);
        // Solid collision for masonry corner shoes (ground level only: h = Z0 + gh + 3.6)
        addDeckUV(pu - 3.6, pv - 3.6, pu + 3.6, pv + 3.6, gh + 3.6);
      }
    }
    // Low connecting masonry curb on the 3 non-stair pillars (North, East, West)
    if (pil.id !== 'S') {
      addBoxUV(towerGrp, stoneDark, su * mid, sv * mid, gh - 2.0, span * 0.72, span * 0.72, 2.4);
    }
  }

  // Build curved lattice legs: Ground (3.5 m) -> 1st Floor (57.63 m) -> 2nd Floor (115.73 m)
  const buildLegSegment = (zStart, zEnd, bays, mat, chordW, braceW) => {
    for (const { su, sv } of PILLARS) {
      for (let b = 0; b < bays; b++) {
        const za = zStart + (zEnd - zStart) * (b / bays);
        const zb = zStart + (zEnd - zStart) * ((b + 1) / bays);
        const ca = pillarCorners(su, sv, za);
        const cb = pillarCorners(su, sv, zb);
        // 4 main inclined corner box-chords (arbalétriers)
        for (let k = 0; k < 4; k++) {
          addBeam(towerGrp, mat, ca[k][0], ca[k][1], za, cb[k][0], cb[k][1], zb, chordW, chordW);
        }
        // Horizontal ring beams & diagonal X-bracing on all 4 faces of each pillar
        for (let k = 0; k < 4; k++) {
          const kn = (k + 1) % 4;
          addBeam(towerGrp, mat, cb[k][0], cb[k][1], zb, cb[kn][0], cb[kn][1], zb, braceW * 1.15, braceW * 1.15);
          // Cross X-braces
          addBeam(towerGrp, mat, ca[k][0], ca[k][1], za, cb[kn][0], cb[kn][1], zb, braceW, braceW);
          addBeam(towerGrp, mat, ca[kn][0], ca[kn][1], za, cb[k][0], cb[k][1], zb, braceW, braceW);
        }
      }
    }
  };

  buildLegSegment(3.5, 52.0, 7, ironBase, 1.45, 0.42);   // Lower legs (0 -> 1st floor girder)
  buildLegSegment(60.5, 111.0, 7, ironMid, 1.15, 0.36); // Middle legs (1st -> 2nd floor girder)

  // Build the 4 iconic Stephen Sauvestre Grand Decorative Arches (span 74.24 m, crown 39.22 m, published SETE)
  {
    const SEGS = 20;
    const archSpanHalf = 37.12; // half of 74.24 m
    const archCrown = 39.22;    // published arch crown height (m)
    const springZ = 5.5;
    const archRise = archCrown - springZ;

    // 4 faces: SE (u=+face), NW (u=-face), NE (v=+face), SW (v=-face)
    for (const face of [
      { axis: 'u', s:  1 },
      { axis: 'u', s: -1 },
      { axis: 'v', s:  1 },
      { axis: 'v', s: -1 }
    ]) {
      const pt = (t, zOff = 0, inset = 0) => {
        const ang = Math.PI * t; // 0 .. PI
        const lat = -Math.cos(ang) * archSpanHalf;
        const z = springZ + Math.sin(ang) * archRise + zOff;
        const [outH] = profileAt(Math.max(0, z));
        const depth = outH - inset;
        return face.axis === 'u' ? [face.s * depth, lat, z] : [lat, face.s * depth, z];
      };
      for (let i = 0; i < SEGS; i++) {
        const t0 = i / SEGS, t1 = (i + 1) / SEGS;
        // Double outer + inner arch chords (creating the signature 2.6 m deep lacy arch band)
        for (const [zOff, thickness] of [[0, 0.85], [2.6, 0.72]]) {
          const [u0, v0, z0] = pt(t0, zOff, 0.6);
          const [u1, v1, z1] = pt(t1, zOff, 0.6);
          addBeam(towerGrp, ironBase, u0, v0, z0, u1, v1, z1, thickness, 1.35);
        }
        // Filigree radial struts & X-truss inside the arch band
        const [ia0, ib0, iz0] = pt(t0, 0, 0.6);
        const [oa0, ob0, oz0] = pt(t0, 2.6, 0.6);
        const [ia1, ib1, iz1] = pt(t1, 0, 0.6);
        const [oa1, ob1, oz1] = pt(t1, 2.6, 0.6);
        addBeam(towerGrp, ironBase, ia0, ib0, iz0, oa0, ob0, oz0, 0.34, 0.75);
        addBeam(towerGrp, ironBase, ia0, ib0, iz0, oa1, ob1, oz1, 0.24, 0.45);
        addBeam(towerGrp, ironBase, oa0, ob0, oz0, ia1, ib1, iz1, 0.24, 0.45);

        // Vertical spandrel struts rising from the arch up to the 1st-floor girder (z = 52 m)
        if (i >= 2 && i <= SEGS - 2 && i % 2 === 0) {
          const tm = (t0 + t1) / 2;
          const [su0, sv0, sz0] = pt(tm, 2.6, 0.8);
          const [outTop] = profileAt(52.0);
          const [su1, sv1] = face.axis === 'u' ? [face.s * (outTop - 0.8), sv0] : [su0, face.s * (outTop - 0.8)];
          addBeam(towerGrp, ironBase, su0, sv0, sz0, su1, sv1, 52.0, 0.36, 0.45);
        }
      }
    }
  }

  // ---------- 6. UPPER TOWER (2ND FLOOR 115.73 m -> INTERMEDIATE 196 m -> SUMMIT 276.13 m -> 330 m) ----------
  {
    // Tapered 4-leg-to-merged lattice shaft from 2nd floor (119.5 m) to Summit (276.13 m)
    const BAYS = 16;
    const zA = 119.5, zB = 276.13;
    for (let b = 0; b < BAYS; b++) {
      const za = zA + (zB - zA) * (b / BAYS);
      const zb = zA + (zB - zA) * ((b + 1) / BAYS);
      const [oa] = profileAt(za);
      const [ob] = profileAt(zb);
      const cA = [[oa, oa], [oa, -oa], [-oa, -oa], [-oa, oa]];
      const cB = [[ob, ob], [ob, -ob], [-ob, -ob], [-ob, ob]];
      const cw = b < 6 ? 1.15 : 0.85;
      const bw = b < 6 ? 0.38 : 0.28;
      for (let k = 0; k < 4; k++) {
        const kn = (k + 1) % 4;
        addBeam(towerGrp, ironTop, cA[k][0], cA[k][1], za, cB[k][0], cB[k][1], zb, cw, cw);
        addBeam(towerGrp, ironTop, cB[k][0], cB[k][1], zb, cB[kn][0], cB[kn][1], zb, bw * 1.2, bw * 1.2);
        addBeam(towerGrp, ironTop, cA[k][0], cA[k][1], za, cB[kn][0], cB[kn][1], zb, bw, bw);
        addBeam(towerGrp, ironTop, cA[kn][0], cA[kn][1], za, cB[k][0], cB[k][1], zb, bw, bw);
      }
    }
    // Intermediate platform band (z = 196 m, outer 20 m square)
    addBoxUV(towerGrp, ironTop, 0, 0, 195.0, 21.4, 21.4, 2.2);

    // 3rd Floor / Summit Observation Platform (z = 276.13 m, 18.65 m square, SETE)
    addBoxUV(towerGrp, ironTop, 0, 0, 273.5, 18.65, 18.65, 3.0);
    addBoxUV(glassGrp, pavGlass, 0, 0, 276.5, 17.6, 17.6, 4.2); // Enclosed lower summit gallery
    addBoxUV(towerGrp, ironTop, 0, 0, 280.7, 18.2, 18.2, 1.4);  // Upper open-air summit deck rim
    addBoxUV(towerGrp, ironTop, 0, 0, 282.1, 14.5, 14.5, 6.5);  // Gustave Eiffel office & technical drum

    // Historic 1889 cupola lantern (288.6 m -> 300.65 m)
    const cup = new THREE.Mesh(new THREE.CylinderGeometry(3.2, 6.2, 11.5, 8), ironTop);
    cup.position.set(...P3(0, 0, 294.4));
    towerGrp.add(cup);
    const dome = new THREE.Mesh(new THREE.SphereGeometry(3.5, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), ironTop);
    dome.position.set(...P3(0, 0, 300.0));
    towerGrp.add(dome);

    // Broadcast Antenna Mast (300.65 m -> 330.00 m, including 2022 DAB+ 6 m extension, SETE)
    const mast1 = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 2.2, 14.0, 8), ironTop);
    mast1.position.set(...P3(0, 0, 307.5));
    towerGrp.add(mast1);
    const mast2 = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.95, 11.0, 8), std(0xd2cfc8, 0.4, 0.5));
    mast2.position.set(...P3(0, 0, 319.5));
    towerGrp.add(mast2);
    const mastTip = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.38, 5.5, 8), std(0xe5e3de, 0.35, 0.5));
    mastTip.position.set(...P3(0, 0, 327.25));
    towerGrp.add(mastTip);

    // Red aviation obstruction beacon at exact 330.00 m tip
    const redMat = new THREE.MeshStandardMaterial({ color: 0xff3030, emissive: 0xff1818, emissiveIntensity: 3.5, roughness: 0.2 });
    const redOrb = new THREE.Mesh(new THREE.SphereGeometry(0.55, 8, 6), redMat);
    redOrb.position.set(...P3(0, 0, 330.0));
    g.add(redOrb);
    ANIM.redBeacon = redMat;

    // Rotating Eiffel Tower Lighthouse Searchlight Beams at z = 301.5 m (animated in step())
    const beaconGrp = new THREE.Group();
    beaconGrp.position.set(...P3(0, 0, 301.5));
    const beamMat = new THREE.MeshBasicMaterial({
      color: 0xfff0b8, transparent: true, opacity: 0.14, side: THREE.DoubleSide, depthWrite: false
    });
    for (const dir of [-1, 1]) {
      const cone = new THREE.Mesh(new THREE.ConeGeometry(9.5, 140, 12, 1, true), beamMat);
      cone.rotation.z = dir * Math.PI / 2;
      cone.position.x = dir * 70;
      beaconGrp.add(cone);
    }
    g.add(beaconGrp);
    ANIM.beacon = beaconGrp;
  }

  // ---------- 7. WALKABLE 1ST FLOOR (z = 57.63 m, 70.69 m SQUARE) & SALON GUSTAVE EIFFEL ----------
  const Z1 = 57.63; // Published 1st floor height above ground (SETE)
  const F1_OUT = 35.35; // Half of 70.69 m outer square (SETE / OSM)
  const F1_VOID = 16.50; // Half of 33.0 m central open void (OSM)
  const F1_GLASS_OUT = F1_VOID + 1.85; // 1.85 m transparent glass skywalk (Moatti-Rivière / Saint-Gobain 2014)
  {
    // Iconic 1st-floor X-truss girder (z = 52.0..57.63 m) + gold 72 scientists' frieze band
    for (const face of [{ a: 'u', s: 1 }, { a: 'u', s: -1 }, { a: 'v', s: 1 }, { a: 'v', s: -1 }]) {
      const N = 16, half = F1_OUT;
      for (let i = 0; i < N; i++) {
        const c0 = -half + (2 * half) * (i / N);
        const c1 = -half + (2 * half) * ((i + 1) / N);
        const pt = (c, z) => face.a === 'u' ? [face.s * half, c, z] : [c, face.s * half, z];
        addBeam(towerGrp, ironBase, ...pt(c0, 52.0), ...pt(c1, 52.0), 0.72, 0.72);
        addBeam(towerGrp, ironBase, ...pt(c0, 56.4), ...pt(c1, 56.4), 0.85, 0.85);
        addBeam(towerGrp, ironBase, ...pt(c0, 52.0), ...pt(c0, 56.4), 0.42, 0.42);
        addBeam(towerGrp, ironBase, ...pt(c0, 52.0), ...pt(c1, 56.4), 0.30, 0.30);
        addBeam(towerGrp, ironBase, ...pt(c1, 52.0), ...pt(c0, 56.4), 0.30, 0.30);
      }
      // Frieze strip with 72 French scientists' names in gold (1889, restored 2010)
      const [fu, fv] = face.a === 'u' ? [face.s * (half + 0.12), 0] : [0, face.s * (half + 0.12)];
      const yaw = face.a === 'u' ? (face.s > 0 ? Math.PI / 2 : -Math.PI / 2) : (face.s > 0 ? 0 : Math.PI);
      addSign('LAPLACE · FRESNEL · AMPÈRE · LAVOISIER · FOURIER · COULOMB · MONGE · LAGRANGE · CAUCHY · CARNOT',
        '#5d4d38', '#e5c16a', fu, fv, 57.15, 68.0, 0.95, yaw, 38);

      // 1st-floor iconic arched iron gallery balustrade along the outer edge (z = 57.63..61.8 m)
      addBoxUV(towerGrp, ironBase, face.a === 'u' ? face.s * (half - 0.18) : 0, face.a === 'v' ? face.s * (half - 0.18) : 0,
        Z1, face.a === 'u' ? 0.22 : 2 * half, face.a === 'v' ? 0.22 : 2 * half, 1.18);
      for (let c = -half + 2.5; c <= half - 2.5; c += 4.4) {
        const [pu, pv] = face.a === 'u' ? [face.s * (half - 0.15), c] : [c, face.s * (half - 0.15)];
        addBoxUV(towerGrp, ironBase, pu, pv, Z1 + 1.1, 0.35, 0.35, 3.2);
      }
      // Top cornice beam of 1st-floor gallery arcade
      const [cu, cv] = face.a === 'u' ? [face.s * (half - 0.15), 0] : [0, face.s * (half - 0.15)];
      addBoxUV(towerGrp, ironBase, cu, cv, Z1 + 4.2, face.a === 'u' ? 0.45 : 2 * half, face.a === 'v' ? 0.45 : 2 * half, 0.45);
    }

    // 1st-floor solid ring deck (4 overlapping slabs leaving the 33 m x 33 m central void open!)
    // Deck spans from F1_GLASS_OUT (18.35 m) to F1_OUT (35.35 m), thickness 0.6 m (top flush at Z1)
    const solidDepth = F1_OUT - F1_GLASS_OUT;
    const solidMid = (F1_OUT + F1_GLASS_OUT) / 2;
    addBoxUV(detailGrp, deckGray,  solidMid, 0, Z1 - 0.55, solidDepth, 2 * F1_OUT, 0.55); // SE terrace
    addBoxUV(detailGrp, deckGray, -solidMid, 0, Z1 - 0.55, solidDepth, 2 * F1_OUT, 0.55); // NW side
    addBoxUV(detailGrp, deckGray, 0,  solidMid, Z1 - 0.55, 2 * F1_GLASS_OUT, solidDepth, 0.55); // NE side
    addBoxUV(detailGrp, deckGray, 0, -solidMid, Z1 - 0.55, 2 * F1_GLASS_OUT, solidDepth, 0.55); // SW side

    // 1st-floor Transparent Glass Skywalk around all 4 sides of the central void (16.5 m -> 18.35 m, width 1.85 m!)
    // Placed in texGrp so Saint-Gobain ceramic dot pattern & panel seams keep crisp world-scale UVs!
    const gMid = (F1_VOID + F1_GLASS_OUT) / 2;
    const gW = F1_GLASS_OUT - F1_VOID; // 1.85 m (Saint-Gobain / Moatti-Rivière)
    addTexPlane(glassFloorMat,  gMid, 0, Z1 + 0.01, gW, 2 * F1_GLASS_OUT, 0, -Math.PI / 2, 0, 1.85, 1.85);
    addTexPlane(glassFloorMat, -gMid, 0, Z1 + 0.01, gW, 2 * F1_GLASS_OUT, 0, -Math.PI / 2, 0, 1.85, 1.85);
    addTexPlane(glassFloorMat, 0,  gMid, Z1 + 0.01, 2 * F1_VOID, gW, 0, -Math.PI / 2, 0, 1.85, 1.85);
    addTexPlane(glassFloorMat, 0, -gMid, Z1 + 0.01, 2 * F1_VOID, gW, 0, -Math.PI / 2, 0, 1.85, 1.85);

    // Outward-leaning transparent glass guardrails overlooking the 57.63 m central void (2.8 m tall, tilted ~12 deg)
    const railH = 2.6, tilt = 0.20;
    addBoxUV(glassGrp, secGlass,  F1_VOID - 0.15, 0, Z1, 0.06, 2 * F1_VOID, railH,  tilt, 0);
    addBoxUV(glassGrp, secGlass, -F1_VOID + 0.15, 0, Z1, 0.06, 2 * F1_VOID, railH, -tilt, 0);
    addBoxUV(glassGrp, secGlass, 0,  F1_VOID - 0.15, Z1, 2 * F1_VOID, 0.06, railH, 0, -tilt);
    addBoxUV(glassGrp, secGlass, 0, -F1_VOID + 0.15, Z1, 2 * F1_VOID, 0.06, railH, 0,  tilt);
    // Steel edge trim along the central void lip
    addBoxUV(detailGrp, pavDark,  F1_VOID, 0, Z1 - 0.15, 0.25, 2 * F1_VOID, 0.22);
    addBoxUV(detailGrp, pavDark, -F1_VOID, 0, Z1 - 0.15, 0.25, 2 * F1_VOID, 0.22);
    addBoxUV(detailGrp, pavDark, 0,  F1_VOID, Z1 - 0.15, 2 * F1_VOID, 0.25, 0.22);
    addBoxUV(detailGrp, pavDark, 0, -F1_VOID, Z1 - 0.15, 2 * F1_VOID, 0.25, 0.22);

    // Walkable 1st-floor deck polygons (4 strips framing the 33 m x 33 m central void, inset 0.4 m from outer railing)
    const W1 = F1_OUT - 0.45, V1 = F1_VOID + 0.25;
    addDeckUV( V1, -W1,  W1,  W1, Z1); // SE terrace & South/East corners
    addDeckUV(-W1, -W1, -V1,  W1, Z1); // NW side & North/West corners
    addDeckUV(-V1,  V1,  V1,  W1, Z1); // NE side (includes walk-in Salon Gustave Eiffel!)
    addDeckUV(-V1, -W1,  V1, -V1, Z1); // SW side (around Pavillon Ferrié)

    // --- PAVILION 1 (NE SIDE, u in [-13.7, +12.0], v in [18.4, 31.3]): SALON GUSTAVE EIFFEL (WALK-IN!) ---
    // Exact footprint from OSM b[882] (25.7 m x 13.2 m), ceiling height 6.20 m (parisjetaime.com / SETE)
    {
      const u0 = -13.7, u1 = 12.0, v0 = 18.4, v1 = 31.3, uc = (u0 + u1) / 2, vc = (v0 + v1) / 2;
      const L = u1 - u0, D = v1 - v0, H = 6.20;
      // Warm oak parquet floor (UV-preserved plane 2 cm above concrete deck)
      addTexPlane(salonOakMat, uc, vc, Z1 + 0.03, L - 0.3, D - 0.3, 0, -Math.PI / 2, 0, 2.4, 2.4);
      // Slanted Moatti-Rivière deep Eiffel-red roof & side end-walls (with wide open glass entryways!)
      addBoxUV(detailGrp, pavRed, uc, vc, Z1 + H, L + 0.8, D + 0.8, 0.45);
      addBoxUV(detailGrp, pavDark, uc, vc, Z1 + H - 0.2, L - 0.4, D - 0.4, 0.2); // recessed acoustic ceiling soffit
      // NW end wall (solid deep red metal + interior warm cream panel)
      addBoxUV(detailGrp, pavRed, u0, vc, Z1, 0.35, D, H);
      addBoxUV(detailGrp, whiteM, u0 + 0.22, vc, Z1 + 0.05, 0.08, D - 0.6, H - 0.3);
      // SE end wall (split by wide 4.2 m open double-door entrance from Champ de Mars terrace!)
      addBoxUV(detailGrp, pavRed, u1, (v0 + vc - 2.1) / 2, Z1, 0.35, (vc - 2.1) - v0, H);
      addBoxUV(detailGrp, pavRed, u1, (v1 + vc + 2.1) / 2, Z1, 0.35, v1 - (vc + 2.1), H);
      addBoxUV(detailGrp, pavRed, u1, vc, Z1 + 3.2, 0.35, 4.2, H - 3.2); // header over open door
      // Outer NE panoramic floor-to-ceiling slanted glass curtain wall overlooking Paris
      addBoxUV(glassGrp, pavGlass, uc, v1, Z1, L, 0.12, H, 0, -0.09);
      for (let u = u0 + 3.2; u < u1; u += 3.2) addBoxUV(detailGrp, pavDark, u, v1, Z1, 0.12, 0.18, H, 0, -0.09);
      // Inner SW glass wall facing the Eiffel Tower's central void (open 4.2 m wide central archway into the salon!)
      addBoxUV(glassGrp, pavGlass, (u0 + uc - 2.1) / 2, v0, Z1, (uc - 2.1) - u0, 0.12, H, 0, 0.09);
      addBoxUV(glassGrp, pavGlass, (u1 + uc + 2.1) / 2, v0, Z1, u1 - (uc + 2.1), 0.12, H, 0, 0.09);
      addBoxUV(detailGrp, pavDark, uc, v0, Z1 + 3.2, 4.2, 0.20, 0.35);

      // Solid collision for Salon Gustave Eiffel walls ONLY (leaving both 4.2 m wide doorways wide open!)
      addDeckUV(u0 - 0.2, v0, u0 + 0.25, v1, Z1 + 2.0);                 // NW wall
      addDeckUV(u1 - 0.25, v0, u1 + 0.2, vc - 2.1, Z1 + 2.0);           // SE wall left of door
      addDeckUV(u1 - 0.25, vc + 2.1, u1 + 0.2, v1, Z1 + 2.0);           // SE wall right of door
      addDeckUV(u0, v1 - 0.2, u1, v1 + 0.25, Z1 + 2.0);                 // NE glass wall
      addDeckUV(u0, v0 - 0.2, uc - 2.1, v0 + 0.2, Z1 + 2.0);            // SW glass wall left of door
      addDeckUV(uc + 2.1, v0 - 0.2, u1, v0 + 0.2, Z1 + 2.0);            // SW glass wall right of door

      // Exterior & interior Salon Gustave Eiffel signage
      addSign('SALON GUSTAVE EIFFEL · 1er ÉTAGE', '#7c2523', '#fff7e6', u1 + 0.25, vc, Z1 + 3.85, 5.2, 0.65, Math.PI / 2, 38);
      addSign('SALON GUSTAVE EIFFEL', '#241e1a', '#f2cf7e', uc, v0 - 0.22, Z1 + 3.85, 4.4, 0.56, Math.PI, 40);

      // PRIVATE EVENING RECEPTION SETUP inside Salon Gustave Eiffel (GUESS furniture layout, >=1.6 m aisles!):
      // 1) Presentation stage & warm-lit backdrop at NW end (u = -12.4..-9.4)
      addBoxUV(detailGrp, pavDark, -11.0, vc, Z1 + 0.04, 2.8, 7.6, 0.32);
      addBoxUV(detailGrp, std(0x1e2c3a, 0.5), -12.6, vc, Z1 + 1.2, 0.14, 5.2, 2.8);
      addSign('PRIVATE EVENING · SALON GUSTAVE EIFFEL · 57 m', '#1b2836', '#ffd26a', -12.48, vc, Z1 + 2.6, 4.8, 1.1, Math.PI / 2, 36);
      // Lectern on stage
      addBoxUV(detailGrp, benchWood, -10.1, vc - 1.6, Z1 + 0.36, 0.55, 0.65, 1.12);

      // 2) Six round gala banquet tables in 2 clean rows (3.8 m spacing -> generous >2.0 m aisles!)
      const tblTop = new THREE.CylinderGeometry(0.95, 0.95, 0.08, 16);
      const tblCloth = new THREE.CylinderGeometry(0.96, 1.02, 0.72, 16);
      const chairSeat = new THREE.BoxGeometry(0.42, 0.07, 0.42);
      const chairLeg = new THREE.BoxGeometry(0.05, 0.42, 0.05);
      const chairBack = new THREE.BoxGeometry(0.42, 0.46, 0.06);
      const lampGeo = new THREE.CylinderGeometry(0.08, 0.12, 0.26, 8);
      for (const tu of [-5.8, -1.2, 3.4]) {
        for (const tv of [21.8, 27.6]) {
          const cl = new THREE.Mesh(tblCloth, whiteM);
          cl.position.set(...P3(tu, tv, Z1 + 0.40));
          detailGrp.add(cl);
          const tp = new THREE.Mesh(tblTop, std(0xfaf6ee, 0.5));
          tp.position.set(...P3(tu, tv, Z1 + 0.78));
          detailGrp.add(tp);
          const lp = new THREE.Mesh(lampGeo, warmGlow);
          lp.position.set(...P3(tu, tv, Z1 + 0.95));
          detailGrp.add(lp);
          // 6 sleek banquet chairs with seat, backrest & dark legs facing table center
          for (let c = 0; c < 6; c++) {
            const a = c * Math.PI / 3;
            const cu = tu + Math.cos(a) * 1.18, cv = tv + Math.sin(a) * 1.18;
            const seat = new THREE.Mesh(chairSeat, pavRed);
            seat.position.set(...P3(cu, cv, Z1 + 0.46));
            seat.rotation.y = AXIS_ANG + a;
            detailGrp.add(seat);
            const bu = tu + Math.cos(a) * 1.38, bv = tv + Math.sin(a) * 1.38;
            const back = new THREE.Mesh(chairBack, pavRed);
            back.position.set(...P3(bu, bv, Z1 + 0.70));
            back.rotation.y = AXIS_ANG + a + Math.PI / 2;
            detailGrp.add(back);
            const leg = new THREE.Mesh(chairLeg, pavDark);
            leg.position.set(...P3(cu, cv, Z1 + 0.23));
            detailGrp.add(leg);
          }
          // Compact central table solid collision (radius 0.85 m so players walk effortlessly around chairs)
          addDeckUV(tu - 0.85, tv - 0.85, tu + 0.85, tv + 0.85, Z1 + 1.8);
        }
      }

      // 3) Champagne & cocktail reception bar along the SE/NE corner (u = 7.4..10.2, v = 28.4..30.0)
      addBoxUV(detailGrp, pavDark, 8.6, 29.2, Z1 + 0.04, 3.6, 0.9, 1.08);
      addBoxUV(detailGrp, goldM,   8.6, 29.2, Z1 + 1.12, 3.7, 1.0, 0.06);
      addDeckUV(6.7, 28.6, 10.5, 29.8, Z1 + 1.8);

      // 4) Fun brick-built miniature Eiffel Tower display centerpiece on a pedestal by the foyer (opposite the bar, keeps center aisle wide open; no logos!)
      {
        const bu = 8.4, bv = 21.8;
        addBoxUV(detailGrp, whiteM, bu, bv, Z1 + 0.04, 1.05, 1.05, 0.92);
        addBoxUV(detailGrp, std(0x2e8c4e, 0.40), bu, bv, Z1 + 0.96, 0.84, 0.84, 0.08); // green brick baseplate
        // Four tiny brick legs + 1st/2nd floor tiers + tapered spire
        for (const [du, dv] of [[-0.24, -0.24], [0.24, -0.24], [0.24, 0.24], [-0.24, 0.24]]) {
          addBoxUV(detailGrp, std(0xd93829, 0.35), bu + du, bv + dv, Z1 + 1.04, 0.16, 0.16, 0.38);
        }
        addBoxUV(detailGrp, std(0xf2c230, 0.35), bu, bv, Z1 + 1.42, 0.54, 0.54, 0.12); // 1st floor brick plate
        for (const [du, dv] of [[-0.14, -0.14], [0.14, -0.14], [0.14, 0.14], [-0.14, 0.14]]) {
          addBoxUV(detailGrp, std(0x2864b8, 0.35), bu + du, bv + dv, Z1 + 1.54, 0.12, 0.12, 0.34);
        }
        addBoxUV(detailGrp, std(0xf2c230, 0.35), bu, bv, Z1 + 1.88, 0.34, 0.34, 0.10); // 2nd floor brick plate
        addBoxUV(detailGrp, std(0xd93829, 0.35), bu, bv, Z1 + 1.98, 0.18, 0.18, 0.48); // upper brick shaft
        addBoxUV(detailGrp, goldM,               bu, bv, Z1 + 2.46, 0.06, 0.06, 0.34); // golden brick spire
        addDeckUV(bu - 0.58, bv - 0.58, bu + 0.58, bv + 0.58, Z1 + 1.8);
      }

      // 5) Overhead warm pendant lights inside Salon Gustave Eiffel
      const pend = new THREE.SphereGeometry(0.26, 8, 6);
      for (const tu of [-8.0, -3.5, 1.0, 5.5, 9.2]) {
        for (const tv of [22.0, 27.5]) {
          const p = new THREE.Mesh(pend, warmGlow);
          p.position.set(...P3(tu, tv, Z1 + 5.2));
          detailGrp.add(p);
        }
      }
    }

    // --- PAVILION 2 (NW SIDE, u in [-31.5, -18.4], v in [-13.3, 13.1]): MADAME BRASSERIE ---
    // Exact footprint from OSM b[881]
    {
      const u0 = -31.5, u1 = -18.4, v0 = -13.3, v1 = 13.1, uc = (u0 + u1) / 2, vc = (v0 + v1) / 2;
      const L = u1 - u0, W = v1 - v0, H = 6.20;
      addBoxUV(detailGrp, pavRed,  uc, vc, Z1 + H, L + 0.6, W + 0.6, 0.45);
      addBoxUV(detailGrp, pavRed,  uc, v0, Z1, L, 0.35, H);
      addBoxUV(detailGrp, pavRed,  uc, v1, Z1, L, 0.35, H);
      addBoxUV(glassGrp, pavGlass, u0, vc, Z1, 0.12, W, H, -0.08, 0);
      addBoxUV(glassGrp, pavGlass, u1, vc, Z1, 0.12, W, H,  0.08, 0);
      // Warm interior glow visible through glass
      addBoxUV(detailGrp, std(0x6d523a, 0.7), uc, vc, Z1, L - 0.6, W - 0.6, 0.08);
      for (let v = -9; v <= 9; v += 4.5) {
        addBoxUV(detailGrp, warmGlow, uc, v, Z1 + 4.8, 0.4, 0.4, 0.3);
        addBoxUV(detailGrp, benchWood, uc, v, Z1 + 0.08, 1.4, 1.4, 0.75);
      }
      addSign('MADAME BRASSERIE · 1er ÉTAGE', '#23201e', '#f2cf7e', u1 + 0.25, vc, Z1 + 5.4, 6.2, 0.72, Math.PI / 2, 38);
      addDeckUV(u0, v0, u1, v1, Z1 + 2.0); // solid on 1st floor
    }

    // --- PAVILION 3 (SW SIDE, u in [-13.6, +12.2], v in [-31.7, -18.5]): PAVILLON FERRIÉ ---
    // Exact footprint from OSM b[883]
    {
      const u0 = -13.6, u1 = 12.2, v0 = -31.7, v1 = -18.5, uc = (u0 + u1) / 2, vc = (v0 + v1) / 2;
      const L = u1 - u0, D = v1 - v0, H = 6.20;
      addBoxUV(detailGrp, pavRed,  uc, vc, Z1 + H, L + 0.6, D + 0.6, 0.45);
      addBoxUV(detailGrp, pavRed,  u0, vc, Z1, 0.35, D, H);
      addBoxUV(detailGrp, pavRed,  u1, vc, Z1, 0.35, D, H);
      addBoxUV(glassGrp, pavGlass, uc, v0, Z1, L, 0.12, H, 0,  0.08);
      addBoxUV(glassGrp, pavGlass, uc, v1, Z1, L, 0.12, H, 0, -0.08);
      addBoxUV(detailGrp, std(0x453b35, 0.75), uc, vc, Z1, L - 0.5, D - 0.5, 0.1);
      addSign('PAVILLON FERRIÉ · BOUTIQUE & CINÉMA', '#7c2523', '#fff7e6', uc, v1 + 0.25, Z1 + 5.4, 6.8, 0.72, 0, 38);
      addDeckUV(u0, v0, u1, v1, Z1 + 2.0); // solid on 1st floor
    }

    // --- SE OPEN TERRACE FEATURES (facing Champ de Mars, u in [18.5, 35.3]) ---
    {
      // Moatti-Rivière red architectural benches on the sunny SE terrace
      for (const v of [-9.5, 0, 9.5]) {
        addBoxUV(detailGrp, pavRed, 26.8, v, Z1, 1.4, 4.2, 0.48);
        addDeckUV(26.0, v - 2.2, 27.6, v + 2.2, Z1 + 1.6);
      }
      // Orientation table signs along all 4 sides of the 1st-floor perimeter
      addSign('← CHAMP DE MARS & ÉCOLE MILITAIRE · 1er ÉTAGE (57,63 m)', '#262320', '#f0cf80', 34.4, 0, Z1 + 1.45, 4.8, 0.46, Math.PI / 2, 32);
      addSign('TROCADÉRO & SEINE · PALAIS DE CHAILLOT', '#262320', '#f0cf80', -34.4, 0, Z1 + 1.45, 4.2, 0.46, -Math.PI / 2, 32);
      addSign('INVALIDES & CENTRE DE PARIS', '#262320', '#f0cf80', 0, 34.4, Z1 + 1.45, 3.6, 0.46, 0, 32);
    }
  }

  // ---------- 8. WALKABLE 2ND FLOOR (z = 115.73 m, 40.96 m SQUARE, TWO LEVELS) ----------
  const Z2 = 115.73; // Published 2nd floor lower deck height (SETE)
  const Z2U = 119.50; // Upper 2nd-floor observation gallery (GUESS: ~3.8 m above lower deck)
  const F2_OUT = 20.48; // Half of 40.96 m outer square (SETE / OSM)
  const F2_CORE = 9.50; // Central elevator/shop core half-width (GUESS from 2nd floor plan)
  {
    // Iconic 2nd-floor X-truss girder (z = 111.0..115.73 m)
    for (const face of [{ a: 'u', s: 1 }, { a: 'u', s: -1 }, { a: 'v', s: 1 }, { a: 'v', s: -1 }]) {
      const N = 10, half = F2_OUT;
      for (let i = 0; i < N; i++) {
        const c0 = -half + (2 * half) * (i / N);
        const c1 = -half + (2 * half) * ((i + 1) / N);
        const pt = (c, z) => face.a === 'u' ? [face.s * half, c, z] : [c, face.s * half, z];
        addBeam(towerGrp, ironMid, ...pt(c0, 111.0), ...pt(c1, 111.0), 0.65, 0.65);
        addBeam(towerGrp, ironMid, ...pt(c0, 115.2), ...pt(c1, 115.2), 0.72, 0.72);
        addBeam(towerGrp, ironMid, ...pt(c0, 111.0), ...pt(c0, 115.2), 0.36, 0.36);
        addBeam(towerGrp, ironMid, ...pt(c0, 111.0), ...pt(c1, 115.2), 0.28, 0.28);
        addBeam(towerGrp, ironMid, ...pt(c1, 111.0), ...pt(c0, 115.2), 0.28, 0.28);
      }
      // Perimeter parapet + transparent wire-mesh anti-climb safety screen on both lower & upper 2nd floor levels (UV-preserved!)
      const [pu, pv] = face.a === 'u' ? [face.s * (half - 0.12), 0] : [0, face.s * (half - 0.12)];
      addBoxUV(towerGrp, ironMid, pu, pv, Z2, face.a === 'u' ? 0.22 : 2 * half, face.a === 'v' ? 0.22 : 2 * half, 1.15);
      addTexPlane(stairCageMat, pu, pv, Z2 + 2.4, 2 * half - 0.4, 2.5, face.a === 'u' ? Math.PI / 2 : 0, 0, 0, 1.4, 1.4);
      // Upper gallery rim parapet (z = Z2U)
      addBoxUV(towerGrp, ironMid, pu, pv, Z2U, face.a === 'u' ? 0.22 : 2 * half, face.a === 'v' ? 0.22 : 2 * half, 1.15);
      addTexPlane(stairCageMat, pu, pv, Z2U + 2.2, 2 * half - 0.4, 2.1, face.a === 'u' ? Math.PI / 2 : 0, 0, 0, 1.4, 1.4);
    }

    // Lower 2nd-floor deck slab (40.96 m x 40.96 m)
    addBoxUV(detailGrp, deckGray, 0, 0, Z2 - 0.55, 2 * F2_OUT, 2 * F2_OUT, 0.55);
    // Central core housing summit elevators, Le Jules Verne & Macaron Bar (|u|<9.5, |v|<9.5)
    addBoxUV(detailGrp, pavDark, 0, 0, Z2, 2 * F2_CORE, 2 * F2_CORE, Z2U - Z2 + 3.2);
    addBoxUV(glassGrp, pavGlass, F2_CORE + 0.08, -2.0, Z2 + 0.2, 0.1, 8.5, 3.2); // Le Jules Verne window facade (South side, OSM)
    addSign('2e ÉTAGE · 115,73 m — 674 MARCHES', '#7c2523', '#fff7e6', F2_CORE + 0.18, -5.0, Z2 + 3.1, 5.2, 0.65, Math.PI / 2, 38);
    addSign('LE JULES VERNE · RESTAURANT', '#1d1b1a', '#e8c468', F2_CORE + 0.18, 4.2, Z2 + 3.1, 4.4, 0.56, Math.PI / 2, 36);
    addSign('BAR À MACARONS · BOUTIQUE 2e ÉTAGE', '#2b2421', '#f7dfb0', 0, F2_CORE + 0.18, Z2 + 3.1, 5.6, 0.60, 0, 36);
    addSign('ASCENSEURS SOMMET (276 m) →', '#1f364d', '#ffffff', -F2_CORE - 0.18, 0, Z2 + 3.1, 4.8, 0.58, -Math.PI / 2, 36);

    // Panoramic brass coin-operated viewfinders around the 2nd floor railing
    for (const [bu, bv] of [[19.3, 6], [19.3, -6], [-19.3, 5], [-19.3, -5], [5, 19.3], [-5, 19.3], [5, -19.3], [-5, -19.3]]) {
      addBoxUV(detailGrp, ironDark, bu, bv, Z2, 0.14, 0.14, 1.35);
      addBoxUV(detailGrp, goldM, bu, bv, Z2 + 1.35, 0.34, 0.22, 0.18);
    }

    // Walkable 2nd-floor lower deck (wraparound gallery around central core, inset 0.45 m from railing)
    const W2 = F2_OUT - 0.45, C2 = F2_CORE + 0.25;
    addDeckUV( C2, -W2,  W2,  W2, Z2); // SE gallery
    addDeckUV(-W2, -W2, -C2,  W2, Z2); // NW gallery
    addDeckUV(-C2,  C2,  C2,  W2, Z2); // NE gallery
    addDeckUV(-C2, -W2,  C2, -C2, Z2); // SW gallery

    // Upper 2nd-floor observation gallery (Z2U = 119.50 m, outer 4.2 m ring) + walkable stair up on NE side!
    const U2_IN = 15.6;
    addBoxUV(detailGrp, deckGray,  (F2_OUT + U2_IN) / 2, 0, Z2U - 0.35, F2_OUT - U2_IN, 2 * F2_OUT, 0.35);
    addBoxUV(detailGrp, deckGray, -(F2_OUT + U2_IN) / 2, 0, Z2U - 0.35, F2_OUT - U2_IN, 2 * F2_OUT, 0.35);
    addBoxUV(detailGrp, deckGray, 0,  (F2_OUT + U2_IN) / 2, Z2U - 0.35, 2 * U2_IN, F2_OUT - U2_IN, 0.35);
    addBoxUV(detailGrp, deckGray, 0, -(F2_OUT + U2_IN) / 2, Z2U - 0.35, 2 * U2_IN, F2_OUT - U2_IN, 0.35);
    // Walkable decks for upper 2nd-floor gallery (separated by 3.77 m > 2.2 m from Z2!)
    addDeckUV( U2_IN + 0.1, -W2,  W2,  W2, Z2U);
    addDeckUV(-W2, -W2, -U2_IN - 0.1,  W2, Z2U);
    addDeckUV(-U2_IN,  U2_IN + 0.1,  U2_IN,  W2, Z2U);
    addDeckUV(-U2_IN, -W2,  U2_IN, -U2_IN - 0.1, Z2U);

    // Short internal 2nd-floor stair connecting Lower Deck (Z2) -> Upper Gallery (Z2U) along NE side (v = 13.8 m)
    // Run 6.4 m, rise 3.77 m -> slope 0.589 (< 0.90!)
    const sU0 = -6.0, sU1 = 0.4, sV = 14.0, sW = 2.0;
    addRampUV(sU0, sV, Z0 + Z2, sU1, sV, Z0 + Z2U, sW);
    addDeckUV(sU1 - 0.1, sV - 1.0, sU1 + 2.2, U2_IN + 0.5, Z2U); // top landing joining upper gallery
    addBoxUV(detailGrp, ironTread, sU1 + 1.0, sV + 0.6, Z2U - 0.15, 2.2, 3.2, 0.15);
    const nSt2 = 21;
    for (let k = 0; k < nSt2; k++) {
      const f = (k + 0.5) / nSt2;
      addBoxUV(detailGrp, ironTread, sU0 + (sU1 - sU0) * f, sV, Z2 + (Z2U - Z2) * f - 0.05, (sU1 - sU0) / nSt2 + 0.04, sW, 0.08);
    }
    addBeam(detailGrp, ironMid, sU0, sV - sW / 2, Z2 + 1.0, sU1, sV - sW / 2, Z2U + 1.0, 0.08, 0.08);
    addBeam(detailGrp, ironMid, sU0, sV + sW / 2, Z2 + 1.0, sU1, sV + sW / 2, Z2U + 1.0, 0.08, 0.08);
    addSign('GALERIE SUPÉRIEURE 2e ÉTAGE ↑', '#23201e', '#f2cf7e', sU0 - 0.4, sV, Z2 + 2.2, 2.8, 0.45, Math.PI / 2, 34);
  }

  // ---------- 9. REAL-SIZE WALKABLE SOUTH PILLAR STAIRCASE (GROUND -> 1ST FLOOR -> 2ND FLOOR) ----------
  // Climbs inside South Pillar (su = +1, sv = -1) in authentic switchback double-run iron bays
  // matching ref_stairs.jpg:
  //   - Ground (0 m) -> 1st Floor (57.63 m): 24 flights (12 U-turns, 328 visual steps, published SETE)
  //   - 1st Floor (57.63 m) -> 2nd Floor (115.73 m): 24 flights (12 U-turns, 346 visual steps, 674 total, published SETE)
  // Each switchback cycle rises 4.80 m (> 2.2 m walkRef threshold), so stacked flights never interfere!
  // Flights run along the tangential axis of the South Pillar: T = (1/sqrt2, 1/sqrt2) in (u,v),
  // shifted smoothly inward along radial axis R = (-1/sqrt2, 1/sqrt2) as z climbs!
  {
    const SQ = Math.SQRT1_2;
    const tU = SQ, tV = SQ;     // tangential unit vector along South Pillar
    const rU = -SQ, rV = SQ;    // radial INWARD unit vector toward tower center (0,0)

    // Centerline of South Pillar at height z: (mid(z), -mid(z))
    const southCenter = z => {
      const [outH, inH] = profileAt(z);
      const m = (outH + inH) / 2;
      return [m, -m];
    };

    // Build a 4-sided open-well iron staircase that tracks the South Pillar's real inward lean!
    // Each full 4-flight revolution rises ~7.7 m (>> 2.2 m walkRef separation), so flights never
    // interfere vertically; every flight's slope stays in [0.37, 0.63] (well below steepStop's 0.90!).
    const buildStairShaft = (zStart, zEnd, nFlights, totalVisualSteps, radialOffset, stepOffsetBase, ironMat, deckBridgeStart, deckBridgeEnd) => {
      const dzF = (zEnd - zStart) / nFlights;   // ~1.92 m rise per flight
      const wFlight = 1.65;                     // walkable stair width
      const landSize = 1.80;                    // square corner landing (1.80 m x 1.80 m)
      const landHalf = landSize / 2 + 0.14;     // 1.04 m walkable landing half-size
      const Ht = 2.55;                          // half-span along tangential T axis
      const Hr = 3.15;                          // half-span along radial R axis (compensates pillar lean)
      // 4 corners in (t, r) around southCenter(z), going counter-clockwise so player turns left at each landing
      const CORNERS = [
        [-Ht, -Hr], // 0: outer-SW
        [ Ht, -Hr], // 1: outer-NE
        [ Ht,  Hr], // 2: inner-NE
        [-Ht,  Hr]  // 3: inner-SW
      ];
      const landingUV = k => {
        const z = zStart + k * dzF;
        const [cu, cv] = southCenter(z);
        const [ct, cr] = CORNERS[k % 4];
        return [cu + tU * ct + rU * (cr + radialOffset), cv + tV * ct + rV * (cr + radialOffset), z];
      };

      // Precompute all nFlights + 1 corner landings
      const L = [];
      for (let k = 0; k <= nFlights; k++) L.push(landingUV(k));

      // Ground elevation at the start of Shaft 1 (zStart === 0)
      if (zStart === 0) {
        L[0][2] = gndUV(L[0][0], L[0][1]) - Z0;
      }

      for (let k = 0; k < nFlights; k++) {
        const [uA, vA, zA] = L[k];
        const [uB, vB, zB] = L[k + 1];
        const dx = uB - uA, dy = vB - vA, dist = Math.hypot(dx, dy);
        const du = dx / dist, dv = dy / dist;
        const pu = -dv, pv = du; // left-normal of flight direction
        // Trim flight ends right at the OUTER edge of the corner landings (landHalf / cos(angle))
        // so the ramp reaches exact zA and exact zB AT the landing boundary (dh = 0.000 m, zero step cliff!)
        const cT = Math.abs(du * tU + dv * tV), cR = Math.abs(du * rU + dv * rV);
        const trim = landHalf / Math.max(cT, cR, 0.71) + 0.02;
        const u0 = uA + du * trim, v0 = vA + dv * trim;
        const u1 = uB - du * trim, v1 = vB - dv * trim;
        const runL = Math.hypot(u1 - u0, v1 - v0);
        const z0W = Z0 + zA, z1W = Z0 + zB;

        // 1) Smooth walkable collision ramp (<= 0.004 m slices, O(1) bucketed!)
        // Extend ends by 0.08 m flat at z0W / z1W to guarantee zero micro-crack between ramp and landing!
        addDeckRectOriented(u0 - du * 0.05, v0 - dv * 0.05, du, dv, 0.12, wFlight / 2, z0W);
        addRampUV(u0, v0, z0W, u1, v1, z1W, wFlight);
        addDeckRectOriented(u1 + du * 0.05, v1 + dv * 0.05, du, dv, 0.12, wFlight / 2, z1W);

        // 2) Visual perforated steel steps + twin stringers + handrails + transparent wire-mesh safety cage (texGrp!)
        const stepsF = Math.round(totalVisualSteps / nFlights);
        for (let st = 0; st < stepsF; st++) {
          const f = (st + 0.5) / stepsF;
          const su = u0 + (u1 - u0) * f, sv = v0 + (v1 - v0) * f;
          const sz = zA + (zB - zA) * f;
          addBoxOriented(detailGrp, ironTread, su, sv, sz - 0.06, du, dv, runL / stepsF + 0.05, wFlight, 0.06);
        }
        for (const side of [-1, 1]) {
          const off = side * (wFlight / 2 + 0.04);
          const su0 = u0 + pu * off, sv0 = v0 + pv * off;
          const su1 = u1 + pu * off, sv1 = v1 + pv * off;
          addBeam(detailGrp, ironMat,  su0, sv0, zA - 0.08, su1, sv1, zB - 0.08, 0.10, 0.22);
          addBeam(detailGrp, ironDark, su0, sv0, zA + 1.00, su1, sv1, zB + 1.00, 0.07, 0.07);
          // Outer (right) side gets the full 2.05 m open wire-mesh safety enclosure (ref_stairs.jpg, UV-preserved!)
          if (side === -1) {
            const cMidU = (su0 + su1) / 2, cMidV = (sv0 + sv1) / 2;
            const cMidZ = (zA + zB) / 2 + 1.02;
            const fLen = Math.hypot(runL, zB - zA);
            addTexPlane(stairCageMat, cMidU, cMidV, cMidZ, fLen, 2.05, Math.atan2(dv, du), 0, Math.atan2(zB - zA, runL), 1.3, 1.3);
          }
        }

        // 3) Flat corner landing at (uB, vB, zB) for intermediate landings (k < nFlights - 1)
        if (k < nFlights - 1) {
          addDeckRectOriented(uB, vB, tU, tV, landHalf, landHalf, z1W);
          addBoxOriented(detailGrp, ironTread, uB, vB, zB - 0.10, tU, tV, landSize + 0.2, landSize + 0.2, 0.10);
          // Corner safety cage walls on the 2 outer sides of the corner landing (UV-preserved!)
          const [ct, cr] = CORNERS[(k + 1) % 4];
          const sT = Math.sign(ct), sR = Math.sign(cr);
          const halfL = landSize / 2 + 0.08;
          addTexPlane(stairCageMat, uB + tU * sT * halfL, vB + tV * sT * halfL, zB + 1.02, landSize + 0.2, 2.05, Math.atan2(rV, rU), 0, 0, 1.3, 1.3);
          addTexPlane(stairCageMat, uB + rU * sR * halfL, vB + rV * sR * halfL, zB + 1.02, landSize + 0.2, 2.05, Math.atan2(tV, tU), 0, 0, 1.3, 1.3);

          // Step-count & altitude milestone sign every 5 flights (~10 m vertical)
          if ((k + 1) % 5 === 0) {
            const stepNum = stepOffsetBase + Math.round((k + 1) * totalVisualSteps / nFlights);
            addSign(`${Math.round(zB)} m · MARCHE ${stepNum}`, '#2b241c', '#f2cf7e',
              uB + tU * sT * (halfL - 0.12), vB + tV * sT * (halfL - 0.12), zB + 1.85, 1.75, 0.38,
              Math.atan2(rV, rU), 38);
          }
        }

        // Bottom entry landing & approach ramp on flight 0
        if (k === 0) {
          addDeckRectOriented(uA, vA, tU, tV, landHalf, landHalf, z0W);
          addBoxOriented(detailGrp, ironTread, uA, vA, zA - 0.08, tU, tV, landSize + 0.2, landSize + 0.2, 0.10);
          if (deckBridgeStart) deckBridgeStart(uA, vA, z0W, du, dv, wFlight);
        }
        // Top exit landing & bridge onto 1st or 2nd floor deck
        if (k === nFlights - 1) {
          addDeckRectOriented(uB, vB, tU, tV, landHalf + 0.06, landHalf + 0.06, z1W);
          addBoxOriented(detailGrp, ironTread, uB, vB, zB - 0.10, tU, tV, landSize + 0.3, landSize + 0.3, 0.10);
          if (deckBridgeEnd) deckBridgeEnd(uB, vB, z1W, du, dv, wFlight);
        }
      }
    };

    // SHAFT 1: Ground (0 m) -> 1st Floor (57.63 m), 30 flights, 328 steps (published SETE)
    buildStairShaft(
      0, Z1, 30, 328, 0.0, 0, ironBase,
      // Ground entrance ramp & archway portal at South Pillar foot
      (uA, vA, z0W, du, dv, wF) => {
        // Approach smoothly from the Esplanade (inward +r direction, open between the 4 masonry shoes!)
        const bu = uA + rU * 2.4, bv = vA + rV * 2.4;
        const gStart = gndUV(bu, bv);
        addRampUV(bu, bv, gStart, uA, vA, z0W, wF + 0.6);
        addBoxOriented(detailGrp, ironTread, (bu + uA) / 2, (bv + vA) / 2, (gStart + z0W) / 2 - Z0 - 0.06, -rU, -rV, 2.8, wF + 0.5, 0.10);
        addBoxOriented(detailGrp, pavDark, bu, bv, gStart - Z0, rU, rV, 0.26, wF + 1.4, 3.2);
        addSign('↑ ESCALIER SUD · 1er ÉTAGE (328) · 2e ÉTAGE (674)', '#7c2523', '#fff7e6',
          bu + rU * 0.22, bv + rV * 0.22, gStart - Z0 + 2.85, 4.4, 0.62, Math.atan2(rV, rU) + Math.PI / 2, 34);
      },
      // Top exit bridge joining onto 1st Floor South Pillar walkable deck (u in [16.75, 34.9], v in [-34.9, 34.9])
      (uB, vB, z1W, du, dv, wF) => {
        // L[30] is at corner 30%4=2 (+Ht, +Hr) around southCenter(57.63)=(28.28,-28.28) -> u≈27.9, v≈-24.4 (ALREADY ON 1st floor deck!)
        addDeckRectOriented(uB, vB, tU, tV, 2.6, 2.6, z1W);
        addSign('1er ÉTAGE · 57,63 m · SALON GUSTAVE EIFFEL →', '#7c2523', '#fff7e6',
          uB + tU * 2.2, vB + tV * 2.2, Z1 + 2.65, 4.6, 0.58, Math.atan2(tV, tU) + Math.PI / 2, 34);
      }
    );

    // SHAFT 2: 1st Floor (57.63 m) -> 2nd Floor (115.73 m), 30 flights, 346 steps (total 674, published SETE)
    // Radial offset -1.0 m so its entry landing sits cleanly on the 1st-floor South Pillar corner beside Shaft 1!
    buildStairShaft(
      Z1, Z2, 30, 346, -1.0, 328, ironMid,
      // 1st-floor entry sign & landing
      (uA, vA, z0W, du, dv, wF) => {
        addDeckRectOriented(uA, vA, tU, tV, 2.4, 2.4, Z0 + Z1);
        addSign('↑ ESCALIER 2e ÉTAGE · 346 MARCHES (115,73 m)', '#7c2523', '#fff7e6',
          uA - tU * 1.6, vA - tV * 1.6, Z1 + 2.65, 4.6, 0.58, Math.atan2(tV, tU) - Math.PI / 2, 34);
      },
      // 2nd-floor arrival bridge onto 2nd Floor South gallery (u in [9.75, 20.0], v in [-20.0, 20.0])
      (uB, vB, z1W, du, dv, wF) => {
        // L[30] is at corner 2 around southCenter(115.73)=(15.64,-15.64) -> u≈16.0, v≈-12.5 (ALREADY ON 2nd floor gallery!)
        addDeckRectOriented(uB, vB, tU, tV, 2.6, 2.6, z1W);
      }
    );
  }

  // ---------- 10. ANIMATED INCLINED ELEVATOR CABINS IN EAST & WEST PILLARS (visual) ----------
  {
    const cabMat = std(0x8c2d25, 0.45, 0.3);
    const cabGlass = std(0xbad6e6, 0.15, 0.4);
    for (const [idx, su, sv] of [[0, 1, 1], [1, -1, -1]]) { // East & West pillars
      const cg = new THREE.Group();
      const body = new THREE.Mesh(new THREE.BoxGeometry(3.4, 4.4, 3.4), cabMat);
      const win = new THREE.Mesh(new THREE.BoxGeometry(3.52, 2.2, 3.52), cabGlass);
      win.position.y = 0.5;
      cg.add(body, win);
      cg.rotation.y = AXIS_ANG;
      g.add(cg);
      ANIM.elevators.push({ mesh: cg, su, sv, phase: idx * Math.PI, P3 });
    }
  }

  // ---------- 11. SUBTLE SPARKLE LIGHTS ALONG THE LATTICE (for step()) ----------
  if (!LOWMEM) {
    const R = mulberry(2026);
    const N = 140;
    const pos = new Float32Array(N * 3);
    const col = new Float32Array(N * 3);
    const phases = new Float32Array(N);
    for (let i = 0; i < N; i++) {
      const z = 12 + R() * 265;
      const [outH, inH] = profileAt(z);
      const face = i % 4;
      const side = (R() * 2 - 1) * outH;
      const u = face === 0 ? outH : face === 1 ? -outH : side;
      const v = face === 2 ? outH : face === 3 ? -outH : side;
      const [wx, wy, wz] = P3(u, v, z);
      pos[i * 3] = wx; pos[i * 3 + 1] = wy; pos[i * 3 + 2] = wz;
      col[i * 3] = 1.0; col[i * 3 + 1] = 0.92; col[i * 3 + 2] = 0.65;
      phases[i] = R() * 100;
      void inH;
    }
    const sGeo = new THREE.BufferGeometry();
    sGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    sGeo.setAttribute('color', new THREE.BufferAttribute(col, 3));
    const sMat = new THREE.PointsMaterial({ size: 1.35, vertexColors: true, transparent: true, opacity: 0.72, depthWrite: false });
    const pts = new THREE.Points(sGeo, sMat);
    g.add(pts);
    ANIM.sparkles = { geo: sGeo, phases };
  }

  // ---------- 12. BAKE STATIC GEOMETRY BY MATERIAL (few draw calls -> smooth on iPad!) ----------
  g.add(bakeByMat(towerGrp));
  g.add(bakeByMat(detailGrp));
  g.add(bakeByMat(glassGrp));
  g.add(bakeTexturedByMat(texGrp));
}

export function step(dt, api) {
  const t = api.time;
  // Rotating golden summit lighthouse beacon (1 full revolution every ~24 s)
  if (ANIM.beacon) ANIM.beacon.rotation.y = t * 0.26;

  // Red aviation beacon pulse at 330 m antenna tip
  if (ANIM.redBeacon) ANIM.redBeacon.emissiveIntensity = 1.6 + 2.4 * (0.5 + 0.5 * Math.sin(t * 2.8));

  // East & West inclined elevator cabins gliding between ground (4 m) and 2nd floor (115 m)
  for (const el of ANIM.elevators) {
    const u = 0.5 - 0.5 * Math.cos(t * 0.11 + el.phase); // smooth ease at stops
    const z = 4.5 + u * 110.0;
    const [outH, inH] = profileAt(z);
    const m = (outH + inH) / 2;
    el.mesh.position.set(...el.P3(el.su * m, el.sv * m, z));
  }

  // Subtle golden glints along the ironwork
  if (ANIM.sparkles) {
    const c = ANIM.sparkles.geo.attributes.color;
    const ph = ANIM.sparkles.phases;
    for (let i = 0; i < ph.length; i++) {
      const k = Math.pow(0.5 + 0.5 * Math.sin(t * 5.2 + ph[i]), 6);
      c.setXYZ(i, 0.75 + 0.25 * k, 0.65 + 0.30 * k, 0.35 + 0.55 * k);
    }
    c.needsUpdate = true;
  }
}
