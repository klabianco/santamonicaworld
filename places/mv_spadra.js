/* 25022 Spadra Lane — "Christmas on Spadra" (Video-Matched Flagship Showcase)
   Imported by places/mv_christmas.js for Stop 1 of the Mission Viejo Christmas Lights Tour.

   VERIFIED GROUND-TRUTH SOURCES (tools/place/PLAYBOOK.md — "Measure, don't eyeball"):
   - Coordinates & orientation: Plantrip mvxm26 manifest (33.59966, -117.66319) + OSM addr:housenumber=25022
     street = [-15.38, -124.19], into (+d) = [0.9534, 0.3017], right (+r) = [0.3017, -0.9534]
   - Real daytime architecture: Google Street View panos kjqqPq_mU4hyGHj1g2IAUw, lsFR76kwGI0B6UBtmXAUbg,
     P71364NqciBDbg9NpIi6vQ — 1966 split-level home: right 2-car garage + steep dark-shingled mansard roof
     skirt + open covered 2nd-floor balcony + upper roof (6.7 m), left stepped cream split-face retaining wall
     + terraced lawn + recessed 1-story living wing (5.1 m).
   - High-res 0.5 m USGS 3DEP LiDAR (USGS_LPC_CA_SoCal_Wildfires_B1_2018_LAS_2019, 55,445 pts):
     z_street = 167.17 m; mansard top = 5.0 m; upper roof = 6.7 m; left wing = 5.1 m;
     front-left palm = 19.2 m; left shade tree = 11.4 m; back-left conifers = 19.5–21.5 m; right palm = 7.0 m.
   - Real nighttime walkthrough videos & photos (Nov 28 & Dec 5, 2026: PXL_20261129_024625835.mp4,
     PXL_20261129_024950362.mp4, PXL_20261129_025030463.mp4, PXL_20261129_025128474.MP.jpg,
     PXL_20261129_025440091.jpg, PXL_20261206_030533616.mp4, PXL_20261206_030756333.mp4) + spadra.jpg:
       * DRIVEWAY: Animated oval Alpine Christmas Village & Model Train table on white icicle-skirted table
         in front of NORTH POLE signpost & dark-plum Santa's Workshop (with red carpet walkway!) + 4 giant
         glowing C9 bulbs (RED, BLUE, ORANGE, YELLOW) in a tight row right at the driveway apron in front
         of the train + festive fireplace garage-door mural + Santa & Mrs. Claus + lit mini-trees!
       * SIDEWALK TUNNEL: 7 slender candy-cane-striped thin wire arches spanning over the left front sidewalk
         with hanging glowing translucent C9 bulbs, light-draped wire fence with white/gold tinsel garlands
         along the stepped retaining wall, giant white snowflakes on the wall, and the real black vertical
         "Christmas on Spadra" QR easel sign + 88.3 FM sign + NORTH POLE EXPRESS POST mailbox at the corner!
       * FRONT WALKWAY & LEFT TERRACED LAWN: 3 slender candy-cane arches with hanging C9 bulbs arching over
         the concrete front-door walkway to the red/gold plaid gift-wrapped front door, dense row of 18 red/white
         candy-cane stakes bordering the lawn, "SANTA COMES IN 27 DAYS" red LED countdown sign, silver "Peace"
         sculpture, blow-mold SANTA R.R. yard train, "SANTA STOP HERE" Santa, glowing carolers, reindeer,
         snowmen, dense multicolor lawn lights, and left-side blue/white snowflake clusters!
       * FACADE & ROOF: Crisp vertical warm-white light strands over dark shingles (letting dark roof show),
         2 large neon-green duet singing face-trees, giant glowing "JINGLE BELLS" balcony letters flanked by
         4 glowing nutcrackers, glowing white star-cubes along the left roofline, 5 rooftop mega-trees
         (Emerald, Multicolor, Warm-Gold, Icy-Blue w/ outlined gold star, Warm-Gold), and rooftop holiday figures.
   - GUESS items explicitly marked inline (e.g. mega-tree heights +-0.6 m, exact spacing of lawn figurines).
   - Zero copyrighted/trademarked characters or third-party logos.
*/

const WARM_PAL = [0xfff4cc, 0xffe49c, 0xfff9e2, 0xffd470];
const MULTI_PAL = [0xff2944, 0x1ef268, 0x2ea0ff, 0xffd226, 0xc848ff];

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

/* ---------- Lot Frame & Collision Helpers ---------- */
function makeSpadraLot(stop, pk, W3, api) {
  const [sx, sy] = stop.street;
  const [dx, dy] = stop.into;
  const [rx, ry] = stop.right;
  const pt = (r, d) => [sx + rx * r + dx * d, sy + ry * r + dy * d];
  const curb = pt(1.0, 5.0);
  const baseY = api.packGround(pk, curb[0], curb[1]);
  const rotY = Math.atan2(dy, dx);
  const p3 = (r, d, h) => W3(sx + rx * r + dx * d, sy + ry * r + dy * d, baseY + h);
  return { sx, sy, dx, dy, rx, ry, baseY, rotY, pt, p3 };
}

function addSolidBox(pk, lot, r0, r1, d0, d1, hTop) {
  const poly = [lot.pt(r0, d0), lot.pt(r1, d0), lot.pt(r1, d1), lot.pt(r0, d1)];
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
  for (const [x, y] of poly) {
    if (x < x0) x0 = x; if (x > x1) x1 = x;
    if (y < y0) y0 = y; if (y > y1) y1 = y;
  }
  const B = { p: poly, box: [x0, y0, x1, y1], base: lot.baseY - 0.8, h: hTop + 0.8, top: lot.baseY + hTop + 0.3, hero: true };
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

function lotBox(THREE, lot, r0, r1, d0, d1, h0, h1, mat) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(Math.abs(d1 - d0), Math.abs(h1 - h0), Math.abs(r1 - r0)), mat);
  const p = lot.p3((r0 + r1) * 0.5, (d0 + d1) * 0.5, (h0 + h1) * 0.5);
  m.position.set(p[0], p[1], p[2]);
  m.rotation.y = lot.rotY;
  return m;
}

function lotSlopedSlab(THREE, lot, r0, r1, dFront, hFront, dBack, hBack, thick, mat) {
  const dd = dBack - dFront, dh = hBack - hFront;
  const m = new THREE.Mesh(new THREE.BoxGeometry(Math.hypot(dd, dh), thick, Math.abs(r1 - r0)), mat);
  const p = lot.p3((r0 + r1) * 0.5, (dFront + dBack) * 0.5, (hFront + hBack) * 0.5);
  m.position.set(p[0], p[1], p[2]);
  m.rotation.order = 'YXZ';
  m.rotation.y = lot.rotY;
  m.rotation.z = Math.atan2(dh, dd);
  return m;
}

function addPlane(THREE, g, lot, r, d, h, w, hh, mat, tiltX = 0, yawOff = 0) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, hh), mat);
  const p = lot.p3(r, d, h);
  m.position.set(p[0], p[1], p[2]);
  m.rotation.order = 'YXZ';
  m.rotation.y = lot.rotY - Math.PI / 2 + yawOff;
  if (tiltX) m.rotation.x = tiltX;
  g.add(m);
  return m;
}

/* ---------- Custom Procedural Textures (ALL via api.canvasTex / api.shrinkCanvas!) ---------- */
function makeGlowTex(api) {
  return api.canvasTex(64, 64, c => {
    const gr = c.createRadialGradient(32, 32, 1, 32, 32, 31);
    gr.addColorStop(0.0, 'rgba(255,255,255,1)');
    gr.addColorStop(0.22, 'rgba(255,255,255,0.96)');
    gr.addColorStop(0.52, 'rgba(255,255,255,0.40)');
    gr.addColorStop(1.0, 'rgba(255,255,255,0)');
    c.fillStyle = gr; c.fillRect(0, 0, 64, 64);
  });
}

function makeLightPoolTex(api, rgbStr) {
  return api.canvasTex(128, 128, c => {
    const gr = c.createRadialGradient(64, 64, 4, 64, 64, 62);
    gr.addColorStop(0.0, `rgba(${rgbStr}, 0.42)`);
    gr.addColorStop(0.45, `rgba(${rgbStr}, 0.16)`);
    gr.addColorStop(1.0, `rgba(${rgbStr}, 0)`);
    c.fillStyle = gr; c.fillRect(0, 0, 128, 128);
  });
}

function makeCandyStripeTex(api) {
  const tex = api.canvasTex(128, 128, c => {
    c.fillStyle = '#fff6f6'; c.fillRect(0, 0, 128, 128);
    c.fillStyle = '#d91c2c';
    for (let i = -128; i < 256; i += 32) {
      c.beginPath(); c.moveTo(i, 0); c.lineTo(i + 15, 0); c.lineTo(i + 143, 128); c.lineTo(i + 128, 128); c.closePath(); c.fill();
    }
  });
  tex.wrapS = tex.wrapT = 1000;
  tex.repeat.set(10, 1);
  return tex;
}

function makeSplitBlockTex(api) {
  const tex = api.canvasTex(256, 128, c => {
    c.fillStyle = '#cec5b4'; c.fillRect(0, 0, 256, 128);
    c.strokeStyle = '#9c9282'; c.lineWidth = 3;
    for (let row = 0; row < 4; row++) {
      const y = row * 32;
      c.beginPath(); c.moveTo(0, y); c.lineTo(256, y); c.stroke();
      const off = (row % 2) * 32;
      for (let x = off; x < 256; x += 64) {
        c.fillStyle = ((row + x) % 128 === 0) ? '#d6cebe' : '#c6bcab';
        c.fillRect(x + 2, y + 2, 60, 28);
        c.beginPath(); c.moveTo(x, y); c.lineTo(x, y + 32); c.stroke();
      }
    }
  });
  tex.wrapS = tex.wrapT = 1000;
  tex.repeat.set(8, 1);
  return tex;
}

function makeShingleTex(api) {
  const tex = api.canvasTex(256, 256, c => {
    c.fillStyle = '#262930'; c.fillRect(0, 0, 256, 256);
    for (let y = 0; y < 256; y += 24) {
      c.fillStyle = (y / 24) % 2 === 0 ? '#2e323a' : '#23262c';
      c.fillRect(0, y, 256, 22);
      c.fillStyle = '#181a1f'; c.fillRect(0, y + 22, 256, 2);
      for (let x = (y % 48 ? 0 : 20); x < 256; x += 42) c.fillRect(x, y, 2, 22);
    }
  });
  tex.wrapS = tex.wrapT = 1000;
  tex.repeat.set(4, 2);
  return tex;
}

function makeGarageDoorTex(api) {
  return api.canvasTex(512, 256, c => {
    c.fillStyle = '#ece9e1'; c.fillRect(0, 0, 512, 256);
    c.strokeStyle = '#cbc6bc'; c.lineWidth = 3;
    for (let r = 0; r < 4; r++) {
      const y = 8 + r * 62;
      c.beginPath(); c.moveTo(0, y); c.lineTo(512, y); c.stroke();
      for (let col = 0; col < 4; col++) c.strokeRect(18 + col * 122, y + 10, 104, 42);
    }
  });
}

// Real festive printed holiday fireplace/wreath garage-door mural seen in PXL_20261206_030756333_03.jpg!
function makeGarageMuralTex(api) {
  return api.canvasTex(512, 256, c => {
    const gr = c.createLinearGradient(0, 0, 0, 256);
    gr.addColorStop(0, '#a85a4a'); gr.addColorStop(1, '#78342a');
    c.fillStyle = gr; c.fillRect(0, 0, 512, 256);
    // Warm wood paneling & glowing wreath over fireplace
    c.strokeStyle = 'rgba(255,220,170,0.22)'; c.lineWidth = 4;
    for (let x = 32; x < 512; x += 48) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, 256); c.stroke(); }
    // Evergreen wreath with red bow in center
    c.strokeStyle = '#1e6e36'; c.lineWidth = 22;
    c.beginPath(); c.arc(256, 94, 46, 0, Math.PI * 2); c.stroke();
    c.fillStyle = '#d92234'; c.fillRect(240, 132, 32, 20);
    // Cozy fireplace hearth & stockings
    c.fillStyle = '#e8dfd0'; c.fillRect(156, 154, 200, 16);
    c.fillStyle = '#381e18'; c.fillRect(188, 170, 136, 86);
    const fg = c.createRadialGradient(256, 240, 8, 256, 224, 56);
    fg.addColorStop(0, '#fff4b0'); fg.addColorStop(0.5, '#ff8822'); fg.addColorStop(1, 'rgba(180,30,10,0)');
    c.fillStyle = fg; c.fillRect(190, 172, 132, 84);
    for (const sx of [168, 200, 312, 344]) {
      c.fillStyle = '#d92436'; c.fillRect(sx - 9, 170, 18, 34);
      c.fillStyle = '#ffffff'; c.fillRect(sx - 10, 166, 20, 8);
    }
    // Flanking lit Christmas trees in mural
    for (const tx of [74, 438]) {
      c.fillStyle = '#1b5a2e';
      c.beginPath(); c.moveTo(tx, 34); c.lineTo(tx + 46, 246); c.lineTo(tx - 46, 246); c.closePath(); c.fill();
      for (let i = 0; i < 18; i++) {
        c.fillStyle = i % 2 === 0 ? '#ffe588' : '#ff4455';
        c.beginPath(); c.arc(tx + Math.sin(i * 2.1) * (10 + i * 1.6), 58 + i * 10, 4, 0, Math.PI * 2); c.fill();
      }
    }
  });
}

// Real red-and-gold tartan gift-wrapped front door seen in PXL_20261129_025128474.MP.jpg!
function makePlaidDoorTex(api) {
  return api.canvasTex(256, 256, c => {
    c.fillStyle = '#a81824'; c.fillRect(0, 0, 256, 256);
    c.strokeStyle = 'rgba(20, 88, 42, 0.72)'; c.lineWidth = 14;
    for (let i = -256; i < 512; i += 44) {
      c.beginPath(); c.moveTo(i, 0); c.lineTo(i + 256, 256); c.stroke();
      c.beginPath(); c.moveTo(i + 256, 0); c.lineTo(i, 256); c.stroke();
    }
    c.strokeStyle = 'rgba(248, 212, 102, 0.85)'; c.lineWidth = 4;
    for (let i = -256; i < 512; i += 44) {
      c.beginPath(); c.moveTo(i + 12, 0); c.lineTo(i + 268, 256); c.stroke();
      c.beginPath(); c.moveTo(i + 244, 0); c.lineTo(i - 12, 256); c.stroke();
    }
    // Giant red-and-gold satin ribbon bow wrapping the door!
    c.fillStyle = '#d92232'; c.fillRect(114, 0, 28, 256); c.fillRect(0, 104, 256, 28);
    c.strokeStyle = '#ffd666'; c.lineWidth = 4;
    c.strokeRect(114, 0, 28, 256); c.strokeRect(0, 104, 256, 28);
    c.fillStyle = '#e52838';
    c.beginPath(); c.ellipse(98, 118, 28, 16, -0.35, 0, Math.PI * 2); c.fill(); c.stroke();
    c.beginPath(); c.ellipse(158, 118, 28, 16, 0.35, 0, Math.PI * 2); c.fill(); c.stroke();
    c.beginPath(); c.arc(128, 118, 14, 0, Math.PI * 2); c.fill(); c.stroke();
  });
}

function makeSnowflakeTex(api, color = '#eef7ff') {
  return api.canvasTex(128, 128, c => {
    c.clearRect(0, 0, 128, 128);
    c.translate(64, 64);
    c.strokeStyle = color; c.shadowColor = color; c.shadowBlur = 10; c.lineWidth = 6; c.lineCap = 'round';
    for (let i = 0; i < 6; i++) {
      c.save(); c.rotate((i * Math.PI) / 3);
      c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -52); c.stroke();
      c.beginPath(); c.moveTo(0, -24); c.lineTo(-13, -34); c.moveTo(0, -24); c.lineTo(13, -34); c.stroke();
      c.beginPath(); c.moveTo(0, -39); c.lineTo(-9, -47); c.moveTo(0, -39); c.lineTo(9, -47); c.stroke();
      c.restore();
    }
    c.fillStyle = '#ffffff'; c.beginPath(); c.arc(0, 0, 7, 0, Math.PI * 2); c.fill();
  });
}

/* ---------- Expressive 512x512 Duet Singing Green Face-Trees (PXL_20261206_030533616_02.jpg!) ---------- */
function createSingingFaceTree(THREE, g, lot, api, rFace, dFace, hFace, tiltX, idx) {
  const cv = document.createElement('canvas');
  cv.width = 512; cv.height = 512;
  const ctx = cv.getContext('2d');
  const draw = (mouthLevel, blink, lookX) => {
    ctx.clearRect(0, 0, 512, 512);
    const traceTree = () => {
      ctx.beginPath();
      ctx.moveTo(256, 30);
      ctx.lineTo(364, 162); ctx.lineTo(316, 162);
      ctx.lineTo(420, 294); ctx.lineTo(360, 294);
      ctx.lineTo(466, 430);
      ctx.quadraticCurveTo(466, 454, 440, 454);
      ctx.lineTo(72, 454);
      ctx.quadraticCurveTo(46, 454, 46, 430);
      ctx.lineTo(152, 294); ctx.lineTo(92, 294);
      ctx.lineTo(196, 162); ctx.lineTo(148, 162);
      ctx.closePath();
    };
    ctx.fillStyle = 'rgba(10, 22, 34, 0.94)';
    traceTree(); ctx.fill();
    // Bold glowing emerald neon tube outline matching PXL_20261206_030533616_02.jpg!
    ctx.strokeStyle = 'rgba(0, 255, 136, 0.52)'; ctx.lineWidth = 36; ctx.lineJoin = 'round';
    traceTree(); ctx.stroke();
    ctx.strokeStyle = '#2eff96'; ctx.lineWidth = 17;
    traceTree(); ctx.stroke();
    ctx.strokeStyle = '#e8fff4'; ctx.lineWidth = 5;
    traceTree(); ctx.stroke();

    // Big bright glowing white cartoon eyes (matches video frame!)
    for (const ex of [206, 306]) {
      if (blink) {
        ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 11; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(ex - 28, 228); ctx.quadraticCurveTo(ex, 244, ex + 28, 228); ctx.stroke();
      } else {
        ctx.fillStyle = '#ffffff';
        ctx.beginPath(); ctx.ellipse(ex, 226, 34, 48, 0, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#18382c'; ctx.lineWidth = 4; ctx.stroke();
        ctx.fillStyle = '#101824';
        ctx.beginPath(); ctx.arc(ex + lookX * 9, 232, 15, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath(); ctx.arc(ex + lookX * 9 - 5, 222, 5, 0, Math.PI * 2); ctx.fill();
      }
    }

    // Wide glowing white/mint singing mouth (matches the big happy singing smile in 030533616_02.jpg!)
    ctx.strokeStyle = '#c8ffee'; ctx.lineWidth = 12; ctx.lineCap = 'round';
    if (mouthLevel <= 0) {
      ctx.beginPath(); ctx.arc(256, 316, 70, 0.14, Math.PI - 0.14); ctx.stroke();
    } else if (mouthLevel === 1) {
      ctx.fillStyle = '#142638';
      ctx.beginPath(); ctx.ellipse(256, 354, 78, 28, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    } else if (mouthLevel === 2) {
      ctx.fillStyle = '#142638';
      ctx.beginPath();
      ctx.moveTo(164, 326); ctx.quadraticCurveTo(256, 346, 348, 326);
      ctx.quadraticCurveTo(334, 418, 256, 418); ctx.quadraticCurveTo(178, 418, 164, 326);
      ctx.closePath(); ctx.fill(); ctx.stroke();
    } else {
      ctx.fillStyle = '#142638';
      ctx.beginPath(); ctx.ellipse(256, 360, 52, 56, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    }
  };
  draw(2, false, idx === 0 ? 1 : -1);
  const tex = new THREE.CanvasTexture(api.shrinkCanvas(cv));
  tex.colorSpace = THREE.SRGBColorSpace;
  const mat = new THREE.MeshBasicMaterial({ map: tex, transparent: true, alphaTest: 0.08, depthWrite: false, side: THREE.DoubleSide });
  const m = addPlane(THREE, g, lot, rFace, dFace, hFace, 2.68, 2.32, mat, tiltX);
  m.renderOrder = 6;
  return { cv, ctx, tex, draw, idx, lastKey: '' };
}

/* ---------- Sculpted Holiday Figures (100% Generic / Zero Copyrighted IP!) ---------- */
function addSculptedSnowman(THREE, grp, lot, r, d, h0, scale, mats) {
  const put = (geo, dr, dd, dh, mat, rx = 0, rz = 0) => {
    const m = new THREE.Mesh(geo, mat);
    const p = lot.p3(r + dr * scale, d + dd * scale, h0 + dh * scale);
    m.position.set(p[0], p[1], p[2]);
    m.rotation.order = 'YXZ'; m.rotation.y = lot.rotY; m.rotation.x = rx; m.rotation.z = rz;
    grp.add(m);
  };
  put(new THREE.SphereGeometry(0.54 * scale, 12, 10), 0, 0, 0.50, mats.snowGlow);
  put(new THREE.SphereGeometry(0.40 * scale, 12, 10), 0, 0, 1.20, mats.snowGlow);
  put(new THREE.SphereGeometry(0.28 * scale, 12, 10), 0, 0, 1.76, mats.snowGlow);
  for (const bh of [1.05, 1.24, 1.40]) put(new THREE.SphereGeometry(0.045 * scale, 6, 5), 0, -0.39, bh, mats.dark);
  for (const er of [-0.09, 0.09]) put(new THREE.SphereGeometry(0.036 * scale, 6, 5), er, -0.25, 1.82, mats.dark);
  put(new THREE.CylinderGeometry(0.03 * scale, 0.04 * scale, 0.72 * scale, 6), -0.52, -0.05, 1.36, mats.bark, 0.55, 0);
  put(new THREE.CylinderGeometry(0.03 * scale, 0.04 * scale, 0.72 * scale, 6), 0.52, -0.05, 1.36, mats.bark, -0.55, 0);
  put(new THREE.TorusGeometry(0.27 * scale, 0.065 * scale, 7, 14), 0, 0, 1.50, mats.redGlow, Math.PI / 2, 0);
  put(new THREE.BoxGeometry(0.08 * scale, 0.42 * scale, 0.14 * scale), 0.18, -0.28, 1.30, mats.redGlow);
  put(new THREE.ConeGeometry(0.055 * scale, 0.28 * scale, 7), 0, -0.32, 1.76, mats.orange, 0, Math.PI / 2);
  put(new THREE.CylinderGeometry(0.36 * scale, 0.36 * scale, 0.06 * scale, 12), 0, 0, 2.00, mats.dark);
  put(new THREE.CylinderGeometry(0.23 * scale, 0.25 * scale, 0.38 * scale, 12), 0, 0, 2.20, mats.dark);
  put(new THREE.CylinderGeometry(0.255 * scale, 0.255 * scale, 0.08 * scale, 12), 0, 0, 2.06, mats.redGlow);
}

function addSculptedReindeer(THREE, grp, lot, r, d, h0, scale, mats) {
  const put = (geo, dr, dd, dh, mat, rx = 0, rz = 0) => {
    const m = new THREE.Mesh(geo, mat);
    const p = lot.p3(r + dr * scale, d + dd * scale, h0 + dh * scale);
    m.position.set(p[0], p[1], p[2]);
    m.rotation.order = 'YXZ'; m.rotation.y = lot.rotY; m.rotation.x = rx; m.rotation.z = rz;
    grp.add(m);
  };
  put(new THREE.CylinderGeometry(0.28 * scale, 0.30 * scale, 1.05 * scale, 10), 0, 0, 0.92, mats.reindeerTan, 0, Math.PI / 2);
  put(new THREE.SphereGeometry(0.29 * scale, 10, 8), 0, -0.48, 0.92, mats.reindeerTan);
  put(new THREE.SphereGeometry(0.28 * scale, 10, 8), 0, 0.48, 0.92, mats.reindeerTan);
  put(new THREE.BoxGeometry(0.55 * scale, 0.16 * scale, 0.62 * scale), 0, 0, 1.15, mats.redGlow);
  for (const [lr, ld] of [[-0.17, -0.36], [0.17, -0.36], [-0.17, 0.36], [0.17, 0.36]]) {
    put(new THREE.CylinderGeometry(0.055 * scale, 0.065 * scale, 0.78 * scale, 7), lr, ld, 0.40, mats.reindeerTan);
    put(new THREE.CylinderGeometry(0.07 * scale, 0.07 * scale, 0.10 * scale, 7), lr, ld, 0.05, mats.dark);
  }
  put(new THREE.CylinderGeometry(0.12 * scale, 0.18 * scale, 0.65 * scale, 8), 0, -0.52, 1.32, mats.reindeerTan, 0, 0.32);
  put(new THREE.SphereGeometry(0.19 * scale, 10, 8), 0, -0.68, 1.66, mats.reindeerTan);
  put(new THREE.SphereGeometry(0.065 * scale, 8, 6), 0, -0.88, 1.64, mats.c9Red);
  for (const side of [-1, 1]) {
    put(new THREE.CylinderGeometry(0.025 * scale, 0.032 * scale, 0.48 * scale, 6), side * 0.16, -0.62, 1.98, mats.gold, -side * 0.35, 0);
    put(new THREE.CylinderGeometry(0.02 * scale, 0.024 * scale, 0.24 * scale, 5), side * 0.28, -0.66, 2.08, mats.gold, -side * 0.85, 0);
  }
}

function addBlowMoldNutcracker(THREE, grp, lot, r, d, h0, scale, mats) {
  const put = (geo, dr, dd, dh, mat) => {
    const m = new THREE.Mesh(geo, mat);
    const p = lot.p3(r + dr * scale, d + dd * scale, h0 + dh * scale);
    m.position.set(p[0], p[1], p[2]); m.rotation.y = lot.rotY; grp.add(m);
  };
  put(new THREE.CylinderGeometry(0.10 * scale, 0.11 * scale, 0.56 * scale, 8), -0.11, 0, 0.28, mats.snowGlow);
  put(new THREE.CylinderGeometry(0.10 * scale, 0.11 * scale, 0.56 * scale, 8), 0.11, 0, 0.28, mats.snowGlow);
  put(new THREE.CylinderGeometry(0.22 * scale, 0.24 * scale, 0.62 * scale, 10), 0, 0, 0.86, mats.redGlow);
  put(new THREE.BoxGeometry(0.08 * scale, 0.52 * scale, 0.10 * scale), 0, -0.22, 0.86, mats.gold);
  put(new THREE.SphereGeometry(0.19 * scale, 10, 8), 0, 0, 1.34, mats.peach);
  put(new THREE.CylinderGeometry(0.20 * scale, 0.19 * scale, 0.38 * scale, 10), 0, 0, 1.66, mats.dark);
  put(new THREE.BoxGeometry(0.06 * scale, 0.08 * scale, 0.26 * scale), 0, -0.20, 1.56, mats.gold);
}

function addBlowMoldCarolers(THREE, grp, lot, r, d, h0, scale, mats) {
  // Glowing white-robed choir carolers holding red songbooks (seen in PXL_20261129_025128474.MP.jpg!)
  const put = (geo, dr, dd, dh, mat) => {
    const m = new THREE.Mesh(geo, mat);
    const p = lot.p3(r + dr * scale, d + dd * scale, h0 + dh * scale);
    m.position.set(p[0], p[1], p[2]); m.rotation.y = lot.rotY; grp.add(m);
  };
  put(new THREE.CylinderGeometry(0.16 * scale, 0.26 * scale, 0.92 * scale, 10), 0, 0, 0.46, mats.snowGlow);
  put(new THREE.CylinderGeometry(0.24 * scale, 0.22 * scale, 0.14 * scale, 10), 0, 0, 0.86, mats.elfGreen);
  put(new THREE.BoxGeometry(0.06 * scale, 0.22 * scale, 0.26 * scale), 0, -0.22, 0.72, mats.redGlow); // songbook
  put(new THREE.SphereGeometry(0.14 * scale, 8, 6), 0, 0, 1.06, mats.peach);
  put(new THREE.SphereGeometry(0.145 * scale, 8, 6), 0, 0.04, 1.11, mats.bark);
}

function addSantaAndMrsClaus(THREE, grp, lot, r, d, h0, scale, mats) {
  const put = (geo, rBase, dr, dd, dh, mat, rx = 0, rz = 0) => {
    const m = new THREE.Mesh(geo, mat);
    const p = lot.p3(rBase + dr * scale, d + dd * scale, h0 + dh * scale);
    m.position.set(p[0], p[1], p[2]);
    m.rotation.order = 'YXZ'; m.rotation.y = lot.rotY; m.rotation.x = rx; m.rotation.z = rz;
    grp.add(m);
  };
  // Santa (left)
  const rS = r - 0.52 * scale;
  put(new THREE.CylinderGeometry(0.14 * scale, 0.16 * scale, 0.45 * scale, 8), rS, -0.18, 0, 0.22, mats.dark);
  put(new THREE.CylinderGeometry(0.14 * scale, 0.16 * scale, 0.45 * scale, 8), rS, 0.18, 0, 0.22, mats.dark);
  put(new THREE.CylinderGeometry(0.38 * scale, 0.52 * scale, 1.12 * scale, 12), rS, 0, 0, 0.96, mats.redGlow);
  put(new THREE.CylinderGeometry(0.54 * scale, 0.54 * scale, 0.13 * scale, 12), rS, 0, 0, 0.44, mats.snowGlow);
  put(new THREE.CylinderGeometry(0.47 * scale, 0.47 * scale, 0.12 * scale, 12), rS, 0, 0, 0.90, mats.dark);
  put(new THREE.BoxGeometry(0.08 * scale, 0.16 * scale, 0.18 * scale), rS, 0, -0.47, 0.90, mats.gold);
  put(new THREE.CylinderGeometry(0.11 * scale, 0.12 * scale, 0.62 * scale, 8), rS, -0.48, -0.08, 1.18, mats.redGlow, 0.52, 0);
  put(new THREE.SphereGeometry(0.11 * scale, 8, 6), rS, -0.68, -0.12, 1.42, mats.snowGlow);
  put(new THREE.SphereGeometry(0.28 * scale, 10, 8), rS, 0, 0, 1.72, mats.peach);
  put(new THREE.SphereGeometry(0.035 * scale, 6, 5), rS, -0.09, -0.25, 1.77, mats.dark);
  put(new THREE.SphereGeometry(0.035 * scale, 6, 5), rS, 0.09, -0.25, 1.77, mats.dark);
  put(new THREE.SphereGeometry(0.042 * scale, 6, 5), rS, 0, -0.28, 1.71, mats.redGlow);
  put(new THREE.SphereGeometry(0.29 * scale, 10, 8), rS, 0, -0.15, 1.56, mats.snowGlow);
  put(new THREE.CylinderGeometry(0.30 * scale, 0.30 * scale, 0.11 * scale, 10), rS, 0, 0, 1.94, mats.snowGlow);
  put(new THREE.ConeGeometry(0.28 * scale, 0.55 * scale, 10), rS, 0, 0, 2.25, mats.redGlow);
  put(new THREE.SphereGeometry(0.09 * scale, 8, 6), rS, 0, 0, 2.54, mats.snowGlow);
  // Mrs. Claus (right)
  const rM = r + 0.52 * scale;
  put(new THREE.CylinderGeometry(0.28 * scale, 0.54 * scale, 1.38 * scale, 12), rM, 0, 0, 0.72, mats.redGlow);
  put(new THREE.CylinderGeometry(0.56 * scale, 0.56 * scale, 0.12 * scale, 12), rM, 0, 0, 0.10, mats.snowGlow);
  put(new THREE.CylinderGeometry(0.09 * scale, 0.10 * scale, 0.52 * scale, 8), rM, 0.40, -0.08, 1.15, mats.redGlow, -0.45, 0);
  put(new THREE.SphereGeometry(0.09 * scale, 7, 6), rM, 0.56, -0.10, 1.36, mats.snowGlow);
  put(new THREE.SphereGeometry(0.25 * scale, 10, 8), rM, 0, 0, 1.62, mats.peach);
  put(new THREE.SphereGeometry(0.032 * scale, 6, 5), rM, -0.08, -0.23, 1.66, mats.dark);
  put(new THREE.SphereGeometry(0.032 * scale, 6, 5), rM, 0.08, -0.23, 1.66, mats.dark);
  put(new THREE.SphereGeometry(0.036 * scale, 6, 5), rM, 0, -0.24, 1.56, mats.redGlow);
  put(new THREE.SphereGeometry(0.27 * scale, 10, 8), rM, 0, 0.08, 1.72, mats.snowGlow);
  put(new THREE.CylinderGeometry(0.26 * scale, 0.28 * scale, 0.10 * scale, 10), rM, 0, 0, 1.88, mats.snowGlow);
}

/* ---------- Giant Glowing C9 Bulb Sculptures (Real 4-Bulb Row on Driveway Apron! 024625835_02.jpg) ---------- */
function addGiantBulbSculpture(THREE, grp, g, lot, api, r, d, h0, colorHex, rgbStr, glowMat, mats, lights, poolMats) {
  // Tall dark-teal ribbed socket base (matching PXL_20261129_024625835_02.jpg!) + glossy C9 teardrop bulb + ground pool!
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.19, 0.42, 14), mats.bulbTealBase);
  const pb = lot.p3(r, d, h0 + 0.21); base.position.set(pb[0], pb[1], pb[2]); grp.add(base);
  for (const th of [0.12, 0.24, 0.35]) {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.185, 0.018, 6, 14), mats.darkFascia);
    const pr = lot.p3(r, d, h0 + th); ring.position.set(pr[0], pr[1], pr[2]); ring.rotation.x = Math.PI / 2; grp.add(ring);
  }
  const pts = [
    new THREE.Vector2(0.17, 0.0), new THREE.Vector2(0.30, 0.20),
    new THREE.Vector2(0.32, 0.42), new THREE.Vector2(0.24, 0.68),
    new THREE.Vector2(0.12, 0.88), new THREE.Vector2(0.0, 0.98),
  ];
  const bulb = new THREE.Mesh(new THREE.LatheGeometry(pts, 16), glowMat);
  const pBlb = lot.p3(r, d, h0 + 0.42); bulb.position.set(pBlb[0], pBlb[1], pBlb[2]); grp.add(bulb);
  const poolTex = makeLightPoolTex(api, rgbStr);
  const poolMat = new THREE.MeshBasicMaterial({ map: poolTex, transparent: true, opacity: 0.72, blending: THREE.AdditiveBlending, depthWrite: false });
  poolMats.push({ mat: poolMat, nightOp: 0.72 });
  const pool = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 2.6), poolMat);
  const pp = lot.p3(r, d, h0 + 0.03); pool.position.set(pp[0], pp[1], pp[2]); pool.rotation.x = -Math.PI / 2; g.add(pool);
  lights.pushStatic(lot.p3(r, d, h0 + 0.84), colorHex, 1.35);
  lights.pushAnim(lot.p3(r, d, h0 + 1.10), 0xffffff, 'twinkle', r, h0, r * 1.1);
}

/* ---------- Slender Candy-Cane Arch w/ Vertical Legs + Rounded Dome & Hanging C9 Bulbs (030533616_10.jpg!) ---------- */
function addSlenderLightArch(THREE, grp, g, lot, r0, d0, h0, r1, d1, h1, peakH, stripeMat, hangMats, lights, legH = 1.65) {
  const curvePts = [];
  const pStart = lot.p3(r0, d0, h0);
  const pEnd = lot.p3(r1, d1, h1);
  curvePts.push(new THREE.Vector3(pStart[0], pStart[1], pStart[2]));
  const domeH = Math.max(0.45, peakH - legH);
  const baseH = Math.max(h0, h1) + legH;
  const segs = 20;
  for (let i = 0; i <= segs; i++) {
    const t = i / segs;
    const ang = Math.PI * (1 - t); // PI -> 0
    const u = 0.5 + 0.5 * Math.cos(ang); // 0 -> 1 smoothly
    const rr = r0 + (r1 - r0) * u;
    const dd = d0 + (d1 - d0) * u;
    const hh = baseH + Math.sin(ang) * domeH;
    const w = lot.p3(rr, dd, hh);
    curvePts.push(new THREE.Vector3(w[0], w[1], w[2]));
    if (i % 2 === 0) {
      lights.pushAnim(w, i % 4 === 0 ? 0xfff6d8 : 0xffe49a, 'twinkle', i, hh, i * 0.35 + r0);
    }
  }
  curvePts.push(new THREE.Vector3(pEnd[0], pEnd[1], pEnd[2]));
  // Real thin striped wire/PVC arch (~3.4 cm radius — sleek & wide overhead headroom just like the real videos!)
  const tube = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(curvePts), 28, 0.036, 7, false), stripeMat);
  g.add(tube);
  // Hanging giant translucent colored C9 teardrop ornaments dangling from the arch crest!
  const bulbPts = [
    new THREE.Vector2(0.0, 0.0), new THREE.Vector2(0.055, 0.06),
    new THREE.Vector2(0.11, 0.18), new THREE.Vector2(0.10, 0.30),
    new THREE.Vector2(0.045, 0.36), new THREE.Vector2(0.0, 0.37),
  ];
  const hangGeo = new THREE.LatheGeometry(bulbPts, 10);
  const count = hangMats.length;
  for (let bi = 0; bi < count; bi++) {
    const u = count === 1 ? 0.5 : 0.28 + (bi / (count - 1)) * 0.44;
    const ang = Math.PI * (1 - u);
    const rr = r0 + (r1 - r0) * (0.5 + 0.5 * Math.cos(ang));
    const dd = d0 + (d1 - d0) * (0.5 + 0.5 * Math.cos(ang));
    const hh = baseH + Math.sin(ang) * domeH - 0.36;
    const b = new THREE.Mesh(hangGeo, hangMats[bi].mat);
    const pb = lot.p3(rr, dd, hh); b.position.set(pb[0], pb[1], pb[2]); grp.add(b);
    lights.pushStatic(lot.p3(rr, dd, hh + 0.16), hangMats[bi].hex, 1.15);
  }
}

/* ---------- Naturalistic Multi-Limb Shade Tree & Fan Palms ---------- */
function addBranchingShadeTree(THREE, grp, lot, r, d, hBase, H, rCrown, mats, lights, R, lowmem) {
  const trkH = H * 0.48;
  const trk = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.48, trkH, 9), mats.bark);
  const pt = lot.p3(r, d, hBase + trkH * 0.5); trk.position.set(pt[0], pt[1], pt[2]); grp.add(trk);
  for (let h = 0.5; h < trkH; h += 0.24) {
    const a = h * 5.8, rad = 0.50 - (h / trkH) * 0.18;
    lights.pushStatic(lot.p3(r + Math.cos(a) * rad, d + Math.sin(a) * rad, hBase + h), 0xffe8a6, 1.0);
    lights.pushStatic(lot.p3(r - Math.cos(a) * rad, d - Math.sin(a) * rad, hBase + h + 0.1), 0xfff5cc, 0.95);
  }
  const leafMats = [mats.leafCanopy, mats.leafMid, mats.leafLight];
  const limbAngles = [0.2, 1.4, 2.6, 3.9, 5.2];
  for (let li = 0; li < limbAngles.length; li++) {
    const ang = limbAngles[li], len = rCrown * 0.85, ca = Math.cos(ang), sa = Math.sin(ang);
    const p0 = lot.p3(r, d, hBase + trkH * 0.86);
    const p1 = lot.p3(r + ca * len * 0.75, d + sa * len * 0.75, hBase + trkH + len * 0.50);
    const limb = new THREE.Mesh(new THREE.CylinderGeometry(0.10, 0.21, len, 7), mats.bark);
    limb.position.set((p0[0] + p1[0]) * 0.5, (p0[1] + p1[1]) * 0.5, (p0[2] + p1[2]) * 0.5);
    limb.lookAt(p1[0], p1[1], p1[2]); limb.rotateX(Math.PI / 2); grp.add(limb);
    for (let k = 1; k <= 6; k++) {
      const u = k / 6;
      lights.pushStatic([p0[0] + (p1[0] - p0[0]) * u, p0[1] + (p1[1] - p0[1]) * u, p0[2] + (p1[2] - p0[2]) * u], 0xffe49a, 0.95);
    }
    for (let sub = 0; sub < 5; sub++) {
      const sa2 = ang + (sub - 2) * 0.45, dist = 0.65 + (sub % 3) * 0.52;
      const radPuff = 0.85 + ((li * 5 + sub) % 4) * 0.24;
      const fol = new THREE.Mesh(new THREE.DodecahedronGeometry(radPuff, 0), leafMats[(li + sub) % 3]);
      fol.position.set(p1[0] + Math.cos(sa2) * dist, p1[1] + (sub % 2 ? 0.55 : -0.15), p1[2] + Math.sin(sa2) * dist);
      fol.scale.set(1.18, 0.78, 1.12); grp.add(fol);
    }
  }
  for (let topI = 0; topI < 7; topI++) {
    const a = (topI / 7) * Math.PI * 2;
    const rad = topI === 0 ? 1.5 : 1.05 + (topI % 3) * 0.22;
    const f = new THREE.Mesh(new THREE.DodecahedronGeometry(rad, 0), leafMats[topI % 3]);
    const pT = lot.p3(r + Math.cos(a) * (topI === 0 ? 0 : 1.8), d + Math.sin(a) * (topI === 0 ? 0 : 1.6), hBase + H * (topI === 0 ? 0.84 : 0.74));
    f.position.set(pT[0], pT[1], pT[2]); f.scale.set(1.2, 0.76, 1.1); grp.add(f);
  }
  for (let dr = -3.4; dr <= 3.4; dr += 0.55) {
    const hTop = hBase + H * 0.66 - Math.abs(dr) * 0.22;
    const drop = 1.6 + ((Math.abs(Math.round(dr * 11)) % 4) * 0.45);
    lights.addLine(r + dr, d - 2.4 + Math.abs(dr) * 0.25, hTop, r + dr, d - 2.6 + Math.abs(dr) * 0.25, hTop - drop, 0.28,
      (i) => (i % 3 === 0 ? MULTI_PAL[(i + Math.abs(Math.round(dr * 5))) % MULTI_PAL.length] : WARM_PAL[i % WARM_PAL.length]), 'twinkle');
  }
  const nLights = lowmem ? 160 : 320;
  for (let k = 0; k < nLights; k++) {
    const th = R() * Math.PI * 2, ph = (R() - 0.35) * 1.45, rad = rCrown * (0.48 + R() * 0.56);
    const rr = r + Math.cos(th) * rad, dd = d - Math.abs(Math.sin(th)) * rad * 0.85;
    const hh = hBase + H * 0.58 + Math.sin(ph) * rCrown * 0.82;
    const col = R() < 0.52 ? WARM_PAL[(R() * WARM_PAL.length) | 0] : MULTI_PAL[(R() * MULTI_PAL.length) | 0];
    if (R() < 0.24) lights.pushAnim(lot.p3(rr, dd, hh), col, 'twinkle', rr, hh, R() * 6.28);
    else lights.pushStatic(lot.p3(rr, dd, hh), col, 1.05);
  }
}

function addDetailedFanPalm(THREE, grp, lot, r, d, hBase, H, wrapColors, frondHex, mats, lights, R) {
  const segs = Math.max(6, Math.round(H / 1.8));
  const leanR = (R() - 0.5) * 0.5, leanD = (R() - 0.5) * 0.4;
  for (let i = 0; i < segs; i++) {
    const um = (i + 0.5) / segs;
    const rad = (H > 12 ? 0.34 : 0.28) * (1 - um * 0.38);
    const seg = new THREE.Mesh(new THREE.CylinderGeometry(rad * 0.94, rad, H / segs + 0.08, 8), mats.palmTrunk);
    const p = lot.p3(r + leanR * um, d + leanD * um, hBase + H * um);
    seg.position.set(p[0], p[1], p[2]); grp.add(seg);
  }
  for (let h = 0.5; h < H - 0.6; h += 0.20) {
    const u = h / H, rad = (H > 12 ? 0.37 : 0.31) * (1 - u * 0.36), a = h * 7.2;
    const cx = r + leanR * u, cd = d + leanD * u;
    const col = wrapColors[Math.floor(h * 0.7) % wrapColors.length];
    lights.pushStatic(lot.p3(cx + Math.cos(a) * rad, cd + Math.sin(a) * rad, hBase + h), col, 1.05);
    lights.pushStatic(lot.p3(cx - Math.cos(a) * rad, cd - Math.sin(a) * rad, hBase + h + 0.08), col, 0.95);
  }
  const topR = r + leanR, topD = d + leanD;
  const skirt = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.72, 1.4, 9), mats.palmSkirt);
  const pSk = lot.p3(topR, topD, hBase + H - 0.7); skirt.position.set(pSk[0], pSk[1], pSk[2]); grp.add(skirt);
  const frondLen = Math.min(2.8, 1.65 + H * 0.08);
  for (let layer = 0; layer < 2; layer++) {
    const nF = layer === 0 ? 10 : 7;
    for (let f = 0; f < nF; f++) {
      const ang = (f / nF) * Math.PI * 2 + layer * 0.35, ca = Math.cos(ang), sa = Math.sin(ang);
      const p0 = lot.p3(topR, topD, hBase + H + layer * 0.35);
      const pMid = lot.p3(topR + ca * frondLen * 0.52, topD + sa * frondLen * 0.52, hBase + H + 0.55 + layer * 0.45);
      const pEnd = lot.p3(topR + ca * frondLen, topD + sa * frondLen, hBase + H - 0.35 + layer * 0.45);
      for (const [a3, b3, w] of [[p0, pMid, 0.38], [pMid, pEnd, 0.28]]) {
        const len = Math.hypot(b3[0] - a3[0], b3[1] - a3[1], b3[2] - a3[2]);
        const rib = new THREE.Mesh(new THREE.BoxGeometry(len, 0.06, w), mats.palmFrond);
        rib.position.set((a3[0] + b3[0]) * 0.5, (a3[1] + b3[1]) * 0.5, (a3[2] + b3[2]) * 0.5);
        rib.lookAt(b3[0], b3[1], b3[2]); rib.rotateY(Math.PI / 2); grp.add(rib);
      }
      if (frondHex) {
        for (let k = 1; k <= 5; k++) {
          const u = k / 5;
          lights.pushStatic([p0[0] + (pEnd[0] - p0[0]) * u, p0[1] + (pEnd[1] - p0[1]) * u + Math.sin(u * Math.PI) * 0.45, p0[2] + (pEnd[2] - p0[2]) * u], frondHex, 1.0);
        }
      }
    }
  }
}

/* ---------- REAL DRIVEWAY ALPINE CHRISTMAS VILLAGE & ANIMATED MODEL TRAIN (025030463_02.jpg & 030533616_06.jpg!) ---------- */
function createDrivewayTrainVillage(THREE, grp, g, lot, api, rC, dC, hBase, rxLoop, rdLoop, mats, lights) {
  const hTable = hBase + 0.72;
  // Rounded/oval white fabric-skirted table (matching PXL_20261129_025030463_02.jpg & 030533616_06.jpg!)
  const skirt = new THREE.Mesh(new THREE.CylinderGeometry(1.0, 1.04, 0.72, 24), mats.whiteStucco);
  const pSk = lot.p3(rC, dC, hBase + 0.36);
  skirt.position.set(pSk[0], pSk[1], pSk[2]);
  skirt.rotation.y = lot.rotY;
  skirt.scale.set(rdLoop + 0.40, 1, rxLoop + 0.40);
  grp.add(skirt);
  const snowTop = new THREE.Mesh(new THREE.CylinderGeometry(1.02, 1.02, 0.08, 24), mats.snowGlow);
  const pTop = lot.p3(rC, dC, hTable + 0.04);
  snowTop.position.set(pTop[0], pTop[1], pTop[2]);
  snowTop.rotation.y = lot.rotY;
  snowTop.scale.set(rdLoop + 0.42, 1, rxLoop + 0.42);
  grp.add(snowTop);

  // Shimmering warm-white icicle fringe lights cascading around the white table skirt!
  for (let i = 0; i < 36; i++) {
    const a = (i / 36) * Math.PI * 2;
    const rr = rC + Math.cos(a) * (rxLoop + 0.44), dd = dC + Math.sin(a) * (rdLoop + 0.44);
    const drop = 0.22 + (i % 3) * 0.10;
    lights.addLine(rr, dd, hTable, rr, dd, hTable - drop, 0.14, 0xfff4cc, 'twinkle');
  }

  // Tiered warm sandy-rock Alpine mountain peak at back-left of the table (exact PXL_20261129_025030463_02.jpg!)
  for (const [dr, dd, hM, rad, mat] of [
    [-0.50, 0.42, 0.24, 0.62, mats.alpineRock], [-0.46, 0.46, 0.54, 0.44, mats.alpineRock],
    [-0.44, 0.48, 0.78, 0.26, mats.snowGlow], [0.16, 0.44, 0.22, 0.48, mats.alpineRock],
  ]) {
    const m = new THREE.Mesh(new THREE.DodecahedronGeometry(rad, 0), mat);
    const pm = lot.p3(rC + dr, dC + dd, hTable + hM); m.position.set(pm[0], pm[1], pm[2]);
    m.scale.set(1.22, 0.72, 1.05); grp.add(m);
  }

  // Frozen oval ice-skating pond recessed on front-left inside the track (visible in 025030463_02.jpg!)
  const pond = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.46, 0.03, 18), mats.icePond);
  const pPond = lot.p3(rC - 0.55, dC - 0.25, hTable + 0.085);
  pond.position.set(pPond[0], pPond[1], pPond[2]); pond.scale.set(0.85, 1, 1.25); grp.add(pond);

  // 11 miniature warm-glowing porcelain Christmas village houses/barns/chapel nestled on 2 tiers!
  const miniHouses = [
    [-0.78, 0.12, 0.36, 0.30, 0.24, 0.30, mats.redGlow],
    [-0.36, 0.16, 0.38, 0.26, 0.22, 0.32, mats.reindeerTan],
    [0.08, 0.22, 0.34, 0.32, 0.24, 0.34, mats.gold],
    [-0.92, -0.04, 0.08, 0.28, 0.22, 0.28, mats.whiteStucco],
    [-0.45, -0.05, 0.08, 0.26, 0.20, 0.26, mats.creamTrim],
    [0.05, -0.10, 0.08, 0.28, 0.22, 0.30, mats.whiteStucco],
    [0.44, 0.10, 0.08, 0.26, 0.22, 0.42, mats.creamTrim], // tiny chapel w/ steeple
    [0.68, -0.08, 0.08, 0.24, 0.20, 0.28, mats.reindeerTan],
    [0.98, -0.22, 0.08, 0.26, 0.20, 0.26, mats.gold],
    [-1.08, -0.36, 0.08, 0.22, 0.18, 0.22, mats.creamTrim],
    [0.32, -0.35, 0.08, 0.24, 0.18, 0.22, mats.redGlow],
  ];
  for (const [dr, dd, dh, w, dep, h, wallMat] of miniHouses) {
    grp.add(lotBox(THREE, lot, rC + dr - w * 0.5, rC + dr + w * 0.5, dC + dd - dep * 0.5, dC + dd + dep * 0.5, hTable + dh, hTable + dh + h * 0.72, wallMat));
    const rf = new THREE.Mesh(new THREE.ConeGeometry(Math.max(w, dep) * 0.78, h * 0.46, 4), mats.snowGlow);
    const pr = lot.p3(rC + dr, dC + dd, hTable + dh + h * 0.90);
    rf.position.set(pr[0], pr[1], pr[2]); rf.rotation.y = lot.rotY + Math.PI / 4; grp.add(rf);
    // Warm glowing dollhouse window light!
    grp.add(lotBox(THREE, lot, rC + dr - w * 0.28, rC + dr + w * 0.28, dC + dd - dep * 0.52, dC + dd - dep * 0.46, hTable + dh + h * 0.18, hTable + dh + h * 0.48, mats.warmWindow));
    lights.pushStatic(lot.p3(rC + dr, dC + dd - dep * 0.55, hTable + dh + h * 0.35), 0xffdf88, 0.92);
  }
  // Tiny snowy bottle-brush pines around pond & village
  for (const [dr, dd, sc] of [[-0.92, -0.22, 0.8], [-0.22, -0.40, 0.75], [-0.68, -0.52, 0.65], [0.58, 0.32, 0.9], [0.85, 0.14, 0.8]]) {
    const pine = new THREE.Mesh(new THREE.ConeGeometry(0.11 * sc, 0.36 * sc, 7), mats.darkPine);
    const pp = lot.p3(rC + dr, dC + dd, hTable + 0.08 + 0.18 * sc); pine.position.set(pp[0], pp[1], pp[2]); grp.add(pine);
  }

  // Dual steel oval railroad tracks & wooden ties running around the perimeter of the village!
  const nTies = 52;
  for (let i = 0; i < nTies; i++) {
    const a = (i / nTies) * Math.PI * 2;
    const tie = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.02, 0.22), mats.bark);
    const pt = lot.p3(rC + Math.cos(a) * rxLoop, dC + Math.sin(a) * rdLoop, hTable + 0.09);
    tie.position.set(pt[0], pt[1], pt[2]); tie.rotation.y = lot.rotY - a; grp.add(tie);
  }
  for (const rOff of [-0.075, 0.075]) {
    const railPts = [];
    for (let i = 0; i <= 52; i++) {
      const a = (i / 52) * Math.PI * 2;
      const w = lot.p3(rC + Math.cos(a) * (rxLoop + rOff), dC + Math.sin(a) * (rdLoop + rOff), hTable + 0.11);
      railPts.push(new THREE.Vector3(w[0], w[1], w[2]));
    }
    grp.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(railPts, true), 52, 0.013, 5, true), mats.chromeMetal));
  }

  // Animated 4-Car Vintage Holiday Model Steam Train (dark locomotive, coal tender, warm-orange coach, caboose!)
  const S = 1.08;
  const addWheels = (car, zPositions) => {
    for (const z of zPositions) for (const sx of [-0.11 * S, 0.11 * S]) {
      const wh = new THREE.Mesh(new THREE.CylinderGeometry(0.05 * S, 0.05 * S, 0.024 * S, 8), mats.dark);
      wh.rotation.z = Math.PI / 2; wh.position.set(sx, 0.055 * S, z * S); car.add(wh);
      const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.02 * S, 0.02 * S, 0.03 * S, 6), mats.gold);
      hub.rotation.z = Math.PI / 2; hub.position.set(sx, 0.055 * S, z * S); car.add(hub);
    }
  };
  const makeCar = (kind) => {
    const car = new THREE.Group();
    if (kind === 'loco') {
      const boiler = new THREE.Mesh(new THREE.CylinderGeometry(0.10 * S, 0.10 * S, 0.36 * S, 10), mats.dark);
      boiler.rotation.x = Math.PI / 2; boiler.position.set(0, 0.17 * S, 0.06 * S); car.add(boiler);
      const cow = new THREE.Mesh(new THREE.ConeGeometry(0.11 * S, 0.13 * S, 4), mats.gold);
      cow.rotation.x = Math.PI / 2; cow.rotation.y = Math.PI / 4; cow.position.set(0, 0.08 * S, 0.27 * S); car.add(cow);
      const cab = new THREE.Mesh(new THREE.BoxGeometry(0.22 * S, 0.24 * S, 0.18 * S), mats.redGlow);
      cab.position.set(0, 0.20 * S, -0.15 * S); car.add(cab);
      const stack = new THREE.Mesh(new THREE.CylinderGeometry(0.042 * S, 0.028 * S, 0.14 * S, 8), mats.dark);
      stack.position.set(0, 0.30 * S, 0.17 * S); car.add(stack);
      const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.052 * S, 8, 6), mats.starWarm);
      lamp.position.set(0, 0.19 * S, 0.25 * S); car.add(lamp);
      const steam = new THREE.Mesh(new THREE.SphereGeometry(0.08 * S, 7, 6), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.65 }));
      steam.position.set(0, 0.44 * S, 0.17 * S); car.add(steam);
      car.userData.steam = steam;
      addWheels(car, [-0.14, 0.04, 0.18]);
    } else if (kind === 'tender') {
      const body = new THREE.Mesh(new THREE.BoxGeometry(0.20 * S, 0.14 * S, 0.30 * S), mats.dark);
      body.position.set(0, 0.13 * S, 0); car.add(body);
      const g1 = new THREE.Mesh(new THREE.BoxGeometry(0.10 * S, 0.10 * S, 0.10 * S), mats.bulbBlue); g1.position.set(-0.03 * S, 0.23 * S, 0.04 * S); car.add(g1);
      const g2 = new THREE.Mesh(new THREE.BoxGeometry(0.09 * S, 0.09 * S, 0.09 * S), mats.gold); g2.position.set(0.04 * S, 0.22 * S, -0.05 * S); car.add(g2);
      addWheels(car, [-0.09, 0.09]);
    } else if (kind === 'coach') {
      const body = new THREE.Mesh(new THREE.BoxGeometry(0.21 * S, 0.20 * S, 0.36 * S), mats.orange);
      body.position.set(0, 0.17 * S, 0); car.add(body);
      const win = new THREE.Mesh(new THREE.BoxGeometry(0.225 * S, 0.09 * S, 0.26 * S), mats.warmWindow);
      win.position.set(0, 0.18 * S, 0); car.add(win);
      const roof = new THREE.Mesh(new THREE.BoxGeometry(0.24 * S, 0.04 * S, 0.38 * S), mats.dark);
      roof.position.set(0, 0.29 * S, 0); car.add(roof);
      addWheels(car, [-0.12, 0.12]);
    } else {
      const body = new THREE.Mesh(new THREE.BoxGeometry(0.21 * S, 0.20 * S, 0.32 * S), mats.redGlow);
      body.position.set(0, 0.17 * S, 0); car.add(body);
      const cup = new THREE.Mesh(new THREE.BoxGeometry(0.16 * S, 0.10 * S, 0.13 * S), mats.gold);
      cup.position.set(0, 0.30 * S, 0); car.add(cup);
      const win = new THREE.Mesh(new THREE.BoxGeometry(0.225 * S, 0.08 * S, 0.20 * S), mats.warmWindow);
      win.position.set(0, 0.18 * S, 0); car.add(win);
      addWheels(car, [-0.10, 0.10]);
    }
    g.add(car);
    return car;
  };
  const cars = [
    { mesh: makeCar('loco'), off: 0.0 },
    { mesh: makeCar('tender'), off: -0.34 },
    { mesh: makeCar('coach'), off: -0.72 },
    { mesh: makeCar('caboose'), off: -1.12 },
  ];
  return { cars, lot, rC, dC, hY: hTable + 0.10, rxLoop, rdLoop };
}

/* ---------- Classic Green & White Blow-Mold "SANTA R.R." Yard Train (PXL_20261129_025128474.MP.jpg!) ---------- */
function addYardBlowMoldTrain(THREE, grp, lot, r, d, h0, mats, lights) {
  // Green & white glowing blow-mold locomotive + tender sitting on the terraced left lawn!
  grp.add(lotBox(THREE, lot, r - 0.45, r + 0.45, d - 0.32, d + 0.32, h0, h0 + 0.16, mats.dark));
  const boil = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.56, 10), mats.snowGlow);
  const pb = lot.p3(r + 0.12, d, h0 + 0.40); boil.position.set(pb[0], pb[1], pb[2]);
  boil.rotation.order = 'YXZ'; boil.rotation.y = lot.rotY; boil.rotation.x = Math.PI / 2; grp.add(boil);
  grp.add(lotBox(THREE, lot, r - 0.44, r - 0.04, d - 0.26, d + 0.26, h0 + 0.16, h0 + 0.86, mats.elfGreen));
  grp.add(lotBox(THREE, lot, r - 0.48, r + 0.00, d - 0.30, d + 0.30, h0 + 0.86, h0 + 0.94, mats.snowGlow));
  const frontCap = new THREE.Mesh(new THREE.CylinderGeometry(0.23, 0.23, 0.06, 10), mats.elfGreen);
  const pf = lot.p3(r + 0.40, d, h0 + 0.40); frontCap.position.set(pf[0], pf[1], pf[2]);
  frontCap.rotation.order = 'YXZ'; frontCap.rotation.y = lot.rotY; frontCap.rotation.x = Math.PI / 2; grp.add(frontCap);
  // Tender behind with glowing Santa figure peeking out!
  grp.add(lotBox(THREE, lot, r - 1.12, r - 0.54, d - 0.24, d + 0.24, h0 + 0.12, h0 + 0.58, mats.snowGlow));
  const sHead = new THREE.Mesh(new THREE.SphereGeometry(0.14, 8, 6), mats.peach);
  const pH = lot.p3(r - 0.24, d, h0 + 1.06); sHead.position.set(pH[0], pH[1], pH[2]); grp.add(sHead);
  const sHat = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.26, 8), mats.redGlow);
  const pHat = lot.p3(r - 0.24, d, h0 + 1.26); sHat.position.set(pHat[0], pHat[1], pHat[2]); grp.add(sHat);
  lights.pushStatic(lot.p3(r + 0.42, d, h0 + 0.50), 0xffe484, 1.15);
}

/* ============================================================================
   MAIN FLAGSHIP BUILDER: buildSpadraFlagship(...)
============================================================================ */
export function buildSpadraFlagship(pk, g, W3, api, stop, sharedMats, registerHouseLight) {
  const { THREE, std, mulberry } = api;
  const R = mulberry(250221225);
  const lot = makeSpadraLot(stop, pk, W3, api);
  const grp = new THREE.Group();
  const glowTex = makeGlowTex(api);

  const mats = {
    ...sharedMats,
    whiteStucco: std(0xeae6dc, 0.86),
    creamTrim: std(0xf4f0e6, 0.72),
    darkFascia: std(0x282b30, 0.80),
    chromeMetal: std(0xc8d0da, 0.28, 0.78),
    leafCanopy: std(0x1b4624, 0.88),
    leafMid: std(0x24582e, 0.86),
    leafLight: std(0x2d6836, 0.84),
    palmSkirt: std(0x7c6244, 0.94),
    alpineRock: std(0x9a8264, 0.90),
    bulbTealBase: std(0x1a685e, 0.48, 0.25),
    icePond: new THREE.MeshStandardMaterial({ color: 0xbce6ff, emissive: 0x3b6e9c, emissiveIntensity: 0.45, roughness: 0.15, metalness: 0.2 }),
    reindeerTan: new THREE.MeshStandardMaterial({ color: 0xc68a52, emissive: 0x523114, emissiveIntensity: 0.48, roughness: 0.6 }),
    snowGlow: new THREE.MeshStandardMaterial({ color: 0xf6f9ff, emissive: 0x455878, emissiveIntensity: 0.50, roughness: 0.65 }),
    bulbRed: new THREE.MeshStandardMaterial({ color: 0xff2842, emissive: 0xd91128, emissiveIntensity: 0.92, roughness: 0.20, metalness: 0.08 }),
    bulbBlue: new THREE.MeshStandardMaterial({ color: 0x2288ff, emissive: 0x1166ee, emissiveIntensity: 0.92, roughness: 0.20, metalness: 0.08 }),
    bulbOrange: new THREE.MeshStandardMaterial({ color: 0xff7718, emissive: 0xe65500, emissiveIntensity: 0.92, roughness: 0.20, metalness: 0.08 }),
    bulbYellow: new THREE.MeshStandardMaterial({ color: 0xffdf2b, emissive: 0xdca808, emissiveIntensity: 0.92, roughness: 0.20, metalness: 0.08 }),
    bulbGreen: new THREE.MeshStandardMaterial({ color: 0x1ee862, emissive: 0x0eb844, emissiveIntensity: 0.92, roughness: 0.20, metalness: 0.08 }),
    plumBooth: std(0x522638, 0.78),
    redCarpet: std(0xb81c28, 0.88),
    coreGold: new THREE.MeshBasicMaterial({ color: 0xffe49a, transparent: true, opacity: 0.20, side: THREE.DoubleSide, depthWrite: false }),
    coreBlue: new THREE.MeshBasicMaterial({ color: 0x88d8ff, transparent: true, opacity: 0.22, side: THREE.DoubleSide, depthWrite: false }),
    coreGreen: new THREE.MeshBasicMaterial({ color: 0x33ff88, transparent: true, opacity: 0.18, side: THREE.DoubleSide, depthWrite: false }),
    coreMulti: new THREE.MeshBasicMaterial({ color: 0x8866ff, transparent: true, opacity: 0.16, side: THREE.DoubleSide, depthWrite: false }),
  };

  // Dedicated high-density Spadra light bank (2 draw calls: static + choreographed animated!)
  const sPos = [], sCol = [], aPos = [], aCol = [], aMeta = [];
  const tmpC = new THREE.Color();
  const skip = api.LOWMEM ? 0.56 : 1.0;
  let seq = 0;
  const lights = {
    pushStatic(w, hex, bright = 1.0) {
      if (skip < 1 && ((++seq * 0.6180339) % 1) > skip) return;
      tmpC.setHex(hex); sPos.push(w[0], w[1], w[2]); sCol.push(tmpC.r * bright, tmpC.g * bright, tmpC.b * bright);
    },
    pushAnim(w, hex, kind, u = 0, v = 0, phase = 0) {
      if (skip < 1 && kind === 'twinkle' && ((++seq * 0.6180339) % 1) > skip) return;
      tmpC.setHex(hex); aPos.push(w[0], w[1], w[2]); aCol.push(tmpC.r, tmpC.g, tmpC.b);
      aMeta.push({ kind, u, v, phase, br: tmpC.r, bg: tmpC.g, bb: tmpC.b });
    },
    addLine(r0, d0, h0, r1, d1, h1, spacing, colFn, animKind = null) {
      const len = Math.hypot(r1 - r0, d1 - d0, h1 - h0);
      const n = Math.max(2, Math.round(len / spacing));
      for (let i = 0; i <= n; i++) {
        const t = i / n, r = r0 + (r1 - r0) * t, d = d0 + (d1 - d0) * t, h = h0 + (h1 - h0) * t;
        const hex = typeof colFn === 'function' ? colFn(i, t) : colFn;
        if (animKind) this.pushAnim(lot.p3(r, d, h), hex, animKind, t, h, i * 0.25);
        else this.pushStatic(lot.p3(r, d, h), hex, 1.05);
      }
    },
    addMegaTree(rC, dC, hBase, H, rBot, rTop, strands, perStrand, colFn, animKind, coreMat) {
      const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.10, H, 7), mats.dark);
      const pm = lot.p3(rC, dC, hBase + H * 0.5); mast.position.set(pm[0], pm[1], pm[2]); grp.add(mast);
      if (coreMat) {
        const core = new THREE.Mesh(new THREE.ConeGeometry(rBot * 0.84, H * 0.96, 16, 1, true), coreMat);
        core.position.set(pm[0], pm[1], pm[2]); g.add(core);
      }
      const nS = api.LOWMEM ? Math.max(14, Math.round(strands * 0.65)) : strands;
      const nP = api.LOWMEM ? Math.max(16, Math.round(perStrand * 0.7)) : perStrand;
      for (let s = 0; s < nS; s++) {
        const ang = (s / nS) * Math.PI * 2, ca = Math.cos(ang), sa = Math.sin(ang);
        for (let k = 0; k <= nP; k++) {
          const u = k / nP, rad = rBot * (1 - u) + rTop * u;
          const w = lot.p3(rC + ca * rad, dC + sa * rad, hBase + u * H);
          const hex = typeof colFn === 'function' ? colFn(s, k, u, ang) : colFn;
          this.pushAnim(w, hex, animKind, u, ang, s * 0.22 + k * 0.12);
        }
      }
    },
  };

  // =========================================================================
  // 1. REAL SITE GRADING, STEPPED RETAINING WALL, SIDEWALK & CONCRETE DRIVEWAY
  //    (Measured from Google Street View + 0.5 m LiDAR + Nov 28 / Dec 5 Videos!)
  // =========================================================================
  addSolidBox(pk, lot, -11.6, -1.6, 16.0, 30.8, 5.2);
  addSolidBox(pk, lot, -1.6, 5.8, 14.8, 30.8, 7.0);

  const relG = (r, d) => api.packGround(pk, ...lot.pt(r, d)) - lot.baseY;

  // Sidewalk & curb strip along Spadra Lane following the real rising Mission Viejo slope (always crisp concrete!)
  grp.add(lotBox(THREE, lot, -1.6, 9.5, 3.85, 5.6, -0.9, 0.05, mats.concrete));
  addWalkDeck(pk, lot, -1.6, 9.5, 3.85, 5.6, 0.05);
  for (let si = 0; si < 6; si++) {
    const ra = -1.6 - (si + 1) * 2.15, rb = -1.6 - si * 2.15;
    const hs = Math.max(0.05, relG((ra + rb) * 0.5, 4.75) + 0.08);
    grp.add(lotBox(THREE, lot, ra, rb, 3.85, 5.6, -0.9, hs, mats.concrete));
    addWalkDeck(pk, lot, ra, rb, 3.85, 5.6, hs);
  }
  // Real painted "25022" curb address right at the left edge of the driveway apron (PXL_20261129_024625835_02.jpg!)
  addPlane(THREE, g, lot, -1.2, 3.83, 0.06, 0.85, 0.24, new THREE.MeshBasicMaterial({ map: api.labelTex('25022', '#dcd6ca', '#1e2228', 256, 80, 52), transparent: true, side: THREE.DoubleSide }));

  // Wide concrete driveway on RIGHT half (r = -1.5..+6.2, d = 5.2..15.0)
  grp.add(lotBox(THREE, lot, -1.5, 6.2, 5.2, 15.0, -1.1, 0.07, mats.concrete));
  addWalkDeck(pk, lot, -1.5, 6.2, 5.0, 14.8, 0.08);
  for (const dJ of [8.2, 11.4]) grp.add(lotBox(THREE, lot, -1.45, 6.15, dJ - 0.02, dJ + 0.02, 0.065, 0.08, mats.stoneWall));
  // Real RED CARPET leading straight up the right driveway into Santa's Workshop (024625835_02.jpg!)
  grp.add(lotBox(THREE, lot, 3.05, 4.05, 5.8, 11.2, 0.07, 0.095, mats.redCarpet));

  // Stepped cream split-face concrete-block RETAINING WALL along left sidewalk (spadra_sv_front.jpg + 030533616_06.jpg!)
  const blockMat = new THREE.MeshStandardMaterial({ map: makeSplitBlockTex(api), roughness: 0.88 });
  const wallSteps = [
    [-4.6, -1.5, Math.max(0.62, relG(-3.0, 5.5) + 0.45)],
    [-8.4, -4.6, Math.max(0.95, relG(-6.5, 5.5) + 0.48)],
    [-12.6, -8.4, Math.max(1.32, relG(-10.5, 5.5) + 0.50)],
  ];
  for (const [ra, rb, hh] of wallSteps) {
    g.add(lotBox(THREE, lot, ra, rb, 5.38, 5.76, -0.8, hh, blockMat));
    grp.add(lotBox(THREE, lot, ra - 0.03, rb + 0.03, 5.34, 5.80, hh, hh + 0.07, mats.creamTrim));
  }
  const lawnH = Math.max(0.84, relG(-6.5, 10.5) + 0.14);
  // Retaining wall return running back along the LEFT EDGE of the driveway up to the front steps (seen in 025030463_05.jpg & 030533616_06.jpg!)
  g.add(lotBox(THREE, lot, -1.82, -1.50, 5.38, 12.6, -0.6, lawnH, blockMat));
  grp.add(lotBox(THREE, lot, -1.85, -1.48, 5.36, 12.62, lawnH, lawnH + 0.06, mats.creamTrim));
  // Terraced left front lawn
  grp.add(lotBox(THREE, lot, -13.0, -1.5, 5.6, 16.2, -1.2, lawnH, mats.lawn));
  addWalkDeck(pk, lot, -12.8, -1.6, 5.6, 15.8, lawnH);
  // Real 2 concrete front steps at the BACK-LEFT of the driveway leading up to the front-door walkway (030533616_06.jpg!)
  grp.add(lotBox(THREE, lot, -2.5, -1.4, 12.6, 13.4, 0.06, lawnH * 0.48, mats.concrete));
  addWalkDeck(pk, lot, -2.5, -1.4, 12.6, 13.4, lawnH * 0.48);
  grp.add(lotBox(THREE, lot, -2.5, -1.4, 13.3, 14.1, 0.06, lawnH * 0.84, mats.concrete));
  addWalkDeck(pk, lot, -2.5, -1.4, 13.3, 14.1, lawnH * 0.84);
  // Concrete front-door walkway running from the top of the steps straight to the plaid gift-wrapped front door (025128474.MP.jpg!)
  grp.add(lotBox(THREE, lot, -3.4, -1.6, 12.2, 16.0, lawnH - 0.02, lawnH + 0.05, mats.concrete));
  addWalkDeck(pk, lot, -3.4, -1.6, 12.2, 16.0, lawnH + 0.05);
  // Side lawn strip right of driveway + lit parkway shrubs (spadra_sv_front.jpg!)
  grp.add(lotBox(THREE, lot, 6.2, 9.5, 5.4, 15.5, -1.2, 0.06, mats.lawn));
  for (const [rs, ds, rad] of [[7.5, 8.8, 0.78], [8.5, 9.2, 0.68], [7.8, 12.2, 0.86], [8.7, 13.0, 0.74]]) {
    const sh = new THREE.Mesh(new THREE.DodecahedronGeometry(rad, 0), mats.leafMid);
    const pS = lot.p3(rs, ds, 0.06 + rad * 0.62); sh.position.set(pS[0], pS[1], pS[2]); sh.scale.set(1.25, 0.82, 1.15); grp.add(sh);
    for (let k = 0; k < 6; k++) {
      const a = (k / 6) * Math.PI * 2;
      lights.pushStatic(lot.p3(rs + Math.cos(a) * rad * 0.85, ds + Math.sin(a) * rad * 0.85, 0.06 + rad * 0.9), WARM_PAL[k % WARM_PAL.length], 0.92);
    }
  }

  // Soft additive ground glow pools (dim cleanly to 0 in daytime!)
  const nightPools = [];
  const addLightPool = (r, d, h, size, rgbStr, op = 0.85) => {
    const tex = makeLightPoolTex(api, rgbStr);
    const mat = new THREE.MeshBasicMaterial({ map: tex, transparent: true, opacity: op, blending: THREE.AdditiveBlending, depthWrite: false });
    nightPools.push({ mat, nightOp: op });
    const m = new THREE.Mesh(new THREE.PlaneGeometry(size, size), mat);
    const p = lot.p3(r, d, h); m.position.set(p[0], p[1], p[2]);
    m.rotation.x = -Math.PI / 2; g.add(m);
  };
  addLightPool(1.8, 9.0, 0.10, 14.0, '255, 224, 150', 0.84);
  addLightPool(-6.5, 9.2, lawnH + 0.06, 13.5, '255, 210, 145', 0.72);
  addLightPool(-3.5, 4.6, 0.08, 14.0, '255, 215, 138', 0.54);

  // =========================================================================
  // 2. REAL 1966 SPLIT-LEVEL HOUSE ARCHITECTURE (Street View + LiDAR + Videos!)
  // =========================================================================
  const shingleMat = new THREE.MeshStandardMaterial({ map: makeShingleTex(api), roughness: 0.88 });
  const garageDayMat = new THREE.MeshStandardMaterial({ map: makeGarageDoorTex(api), roughness: 0.65 });
  const garageMuralMat = new THREE.MeshBasicMaterial({ map: makeGarageMuralTex(api), transparent: true, opacity: 0.95, side: THREE.DoubleSide });
  nightPools.push({ mat: garageMuralMat, nightOp: 0.95 });

  // RIGHT MAIN 2-STORY WING (r = -1.5..+5.7, d = 14.8..30.2)
  grp.add(lotBox(THREE, lot, -1.5, 5.7, 14.8, 30.2, -1.2, 2.82, mats.whiteStucco));
  addPlane(THREE, g, lot, 2.25, 14.77, 1.15, 5.1, 2.15, garageDayMat);
  // Festive printed holiday fireplace garage-door mural visible at night (PXL_20261206_030756333_03.jpg!)
  addPlane(THREE, g, lot, 2.25, 14.72, 1.15, 5.05, 2.12, garageMuralMat);
  grp.add(lotBox(THREE, lot, -0.42, 4.92, 14.68, 14.82, 2.22, 2.34, mats.creamTrim));
  grp.add(lotBox(THREE, lot, -0.45, -0.30, 14.68, 14.82, 0.06, 2.34, mats.creamTrim));
  grp.add(lotBox(THREE, lot, 4.80, 4.95, 14.68, 14.82, 0.06, 2.34, mats.creamTrim));

  // STEEP DARK-SHINGLED MANSARD ROOF SKIRT OVER GARAGE (d = 13.75..15.65, h = 2.72..4.92 m)
  g.add(lotSlopedSlab(THREE, lot, -1.8, 6.0, 13.75, 2.72, 15.65, 4.92, 0.24, shingleMat));
  grp.add(lotBox(THREE, lot, -1.85, 6.05, 13.62, 13.80, 2.60, 2.80, mats.darkFascia));

  // OPEN COVERED 2ND-FLOOR BALCONY DECK & UPPER ROOF (h = 4.92..6.72 m per LiDAR 5.0..6.7 m!)
  grp.add(lotBox(THREE, lot, -1.5, 5.7, 17.8, 30.0, 2.8, 6.65, mats.whiteStucco));
  grp.add(lotBox(THREE, lot, -1.7, 5.9, 15.5, 18.0, 4.85, 5.05, mats.darkRoof));
  for (const rPost of [-1.45, 0.9, 3.3, 5.65]) {
    grp.add(lotBox(THREE, lot, rPost - 0.07, rPost + 0.07, 15.55, 15.72, 4.95, 6.68, mats.darkFascia));
  }
  grp.add(lotBox(THREE, lot, -1.45, 5.65, 15.55, 15.65, 5.75, 5.83, mats.darkFascia));
  for (let rBal = -1.2; rBal <= 5.4; rBal += 0.35) {
    grp.add(lotBox(THREE, lot, rBal - 0.02, rBal + 0.02, 15.57, 15.63, 4.95, 5.78, mats.darkFascia));
  }
  grp.add(lotBox(THREE, lot, 0.6, 3.8, 17.68, 17.82, 5.05, 6.45, mats.darkGlass));
  grp.add(lotBox(THREE, lot, -1.9, 6.1, 15.2, 30.2, 6.62, 6.92, mats.darkRoof));

  // REAL BALCONY MARQUEE: GIANT GLOWING "JINGLE   BELLS" LETTERS + 4 GLOWING NUTCRACKERS (030533616_02.jpg!)
  const jingleTex = api.canvasTex(512, 128, c => {
    c.clearRect(0, 0, 512, 128);
    c.font = '900 62px Impact, Arial Black, sans-serif'; c.textAlign = 'center';
    // Crisp dark halo + glowing royal-blue outline + bright icy-white face so JINGLE BELLS pops sharply!
    c.lineWidth = 14; c.lineJoin = 'round'; c.strokeStyle = 'rgba(10, 26, 56, 0.78)';
    c.strokeText('JINGLE', 148, 90); c.strokeText('BELLS', 370, 90);
    c.lineWidth = 6; c.strokeStyle = '#33aaff'; c.shadowColor = '#33aaff'; c.shadowBlur = 14;
    c.strokeText('JINGLE', 148, 90); c.strokeText('BELLS', 370, 90);
    c.fillStyle = '#e8f6ff';
    c.fillText('JINGLE', 148, 90); c.fillText('BELLS', 370, 90);
  });
  const jingleMat = new THREE.MeshBasicMaterial({ map: jingleTex, transparent: true, opacity: 0.98, depthWrite: false, side: THREE.DoubleSide });
  nightPools.push({ mat: jingleMat, nightOp: 0.98 });
  const jPlane = addPlane(THREE, g, lot, 2.1, 15.28, 5.82, 7.4, 1.58, jingleMat);
  jPlane.renderOrder = 5;
  // 4 illuminated blow-mold nutcrackers standing right along the 2nd-floor balcony railing (exact video match!)
  for (const rN of [-0.72, 1.75, 2.48, 4.92]) {
    addBlowMoldNutcracker(THREE, grp, lot, rN, 15.72, 5.02, 0.76, mats);
  }

  // LEFT 1-STORY MAIN LIVING WING (r = -11.5..-1.5, d = 16.0..30.2, LiDAR ridge = 5.1 m!)
  grp.add(lotBox(THREE, lot, -11.5, -1.5, 16.0, 30.2, -1.0, 3.15, mats.whiteStucco));
  // Real RED-AND-GOLD PLAID GIFT-WRAPPED FRONT DOOR right at the end of the front walkway (025128474.MP.jpg!)
  addPlane(THREE, g, lot, -2.55, 15.94, lawnH + 1.05, 1.24, 2.08, new THREE.MeshStandardMaterial({ map: makePlaidDoorTex(api), roughness: 0.6 }));
  // Living-room windows draped in warm vertical fairy lights
  for (const [ra, rb] of [[-9.8, -6.8], [-5.8, -4.0]]) {
    grp.add(lotBox(THREE, lot, ra, rb, 15.88, 16.04, lawnH + 0.45, lawnH + 1.85, mats.warmWindow));
    grp.add(lotBox(THREE, lot, (ra + rb) * 0.5 - 0.04, (ra + rb) * 0.5 + 0.04, 15.84, 16.05, lawnH + 0.45, lawnH + 1.85, mats.creamTrim));
  }
  // Vertical warm-white fairy-light curtains hanging down the front stucco wall under left eave (025128474.MP.jpg!)
  for (let r = -10.8; r <= -1.7; r += 0.36) {
    lights.addLine(r, 15.82, 2.95, r, 15.82, lawnH + 0.15, 0.24, 0xfff2cc);
  }
  // Left wing sloped front roof
  g.add(lotSlopedSlab(THREE, lot, -11.7, -1.5, 14.8, 2.95, 20.4, 4.95, 0.24, shingleMat));
  grp.add(lotBox(THREE, lot, -11.6, -1.5, 20.2, 30.2, 4.75, 5.10, mats.darkRoof));

  // REAL GLOWING WHITE STAR-CUBE LANTERNS along the left roofline ridge (024950362_08.jpg & 024625835_02.jpg!)
  for (let rCube = -10.2; rCube <= -2.2; rCube += 1.32) {
    grp.add(lotBox(THREE, lot, rCube - 0.18, rCube + 0.18, 19.65, 20.0, 4.95, 5.34, mats.snowGlow));
    lights.pushStatic(lot.p3(rCube, 19.62, 5.16), 0xd8f4ff, 1.12);
  }

  // =========================================================================
  // 3. CRISP SPARKLING VERTICAL ROOF LIGHTS & 2 BOLD DUET SINGING FACE-TREES
  //    (Matched directly to PXL_20261206_030533616_02.jpg: dark shingles visible
  //     between crisp vertical twinkling warm-white fairy strands!)
  // =========================================================================
  // Steep Mansard vertical warm-white strands (r = -1.65..+5.85, spaced 0.22 m horizontally, 0.14 m along slope!)
  const strandStep = api.LOWMEM ? 0.30 : 0.21;
  const dotStep = api.LOWMEM ? 0.085 : 0.056;
  for (let r = -1.68; r <= 5.88; r += strandStep) {
    for (let u = 0; u <= 1.001; u += dotStep) {
      const inFace = (u > 0.12 && u < 0.90) && (
        Math.abs(r - 0.10) < (1.14 * (1 - (u - 0.12) * 0.65)) ||
        Math.abs(r - 4.05) < (1.14 * (1 - (u - 0.12) * 0.65))
      );
      if (inFace) continue;
      const d = 13.66 + u * 1.94, h = 2.76 + u * 2.16;
      const w = lot.p3(r + (R() - 0.5) * 0.05, d - 0.14, h + 0.07);
      const hex = WARM_PAL[(R() * WARM_PAL.length) | 0];
      if (R() < 0.32) lights.pushAnim(w, hex, 'twinkle', r, u, R() * 6.28);
      else lights.pushStatic(w, hex, 1.15);
    }
  }
  // Left Wing sloped roof dense sparkling warm-white blanket (024950362_08.jpg!)
  for (let u = 0; u <= 1.001; u += dotStep * 1.15) {
    const d = 14.78 + u * 5.0, h = 3.00 + u * 1.85;
    for (let r = -11.4; r <= -1.75; r += strandStep * 1.1) {
      const w = lot.p3(r + (R() - 0.5) * 0.10, d - 0.06, h + 0.16);
      const hex = WARM_PAL[(R() * WARM_PAL.length) | 0];
      if (R() < 0.22) lights.pushAnim(w, hex, 'twinkle', r, u, R() * 6.28);
      else lights.pushStatic(w, hex, 1.08);
    }
  }
  // Balcony warm curtain fairy lights + crisp multicolor C9 roofline borders + dripping white icicles!
  for (let h = 5.08; h <= 6.62; h += 0.26) {
    for (let r = -1.6; r <= 5.8; r += 0.28) {
      lights.pushStatic(lot.p3(r, 15.38, h), R() < 0.14 ? 0xbbeeff : 0xfff6d8, 0.96);
    }
  }
  lights.addLine(-1.85, 15.12, 6.72, 6.05, 15.12, 6.72, 0.30, i => MULTI_PAL[i % MULTI_PAL.length], 'roofChase');
  lights.addLine(-1.85, 13.55, 2.68, 6.05, 13.55, 2.68, 0.26, i => MULTI_PAL[i % MULTI_PAL.length], 'twinkle');
  lights.addLine(-11.6, 14.68, 2.95, -1.8, 14.68, 2.95, 0.30, i => MULTI_PAL[i % MULTI_PAL.length]);
  for (let r = -1.6; r <= 5.8; r += 0.38) {
    const drop = 0.32 + ((Math.abs(Math.round(r * 13)) % 4) * 0.10);
    lights.addLine(r, 13.54, 2.62, r, 13.54, 2.62 - drop, 0.14, 0xfff8e6);
    lights.addLine(r, 15.14, 6.62, r, 15.14, 6.62 - drop * 0.85, 0.14, 0xfff8e6);
  }

  // TWO BOLD 512x512 DUET SINGING GREEN FACE-TREES ON THE STEEP MANSARD (030533616_02.jpg!)
  const faceTrees = [
    createSingingFaceTree(THREE, g, lot, api, 0.10, 14.32, 3.94, -0.66, 0),
    createSingingFaceTree(THREE, g, lot, api, 4.05, 14.32, 3.94, -0.66, 1),
  ];

  // =========================================================================
  // 4. FIVE TOWERING ROOFTOP MEGA-TREES & ROOFTOP HOLIDAY FIGURES (024625835_05.jpg!)
  //    (GUESS heights +-0.6 m from photo ratio)
  // =========================================================================
  lights.addMegaTree(-4.35, 17.8, 4.95, 5.8, 1.38, 0.08, 20, 24, (s, k) => (k % 5 === 0 ? 0x88ffbb : 0x00ee66), 'megaGreen', mats.coreGreen);
  lights.addMegaTree(-2.50, 18.0, 5.00, 6.5, 1.28, 0.08, 22, 26, (s, k) => MULTI_PAL[(s + k) % MULTI_PAL.length], 'megaMulti', mats.coreMulti);
  lights.addMegaTree(0.15, 17.8, 6.85, 8.4, 1.72, 0.09, 26, 32, (s, k) => (k % 4 === 0 ? 0xfffbe0 : 0xffdc80), 'megaGold', mats.coreGold);
  lights.addMegaTree(2.35, 17.6, 6.85, 7.3, 1.82, 0.09, 26, 30, (s, k) => (s % 2 === 0 ? 0xd0f4ff : 0x55bbff), 'megaBlue', mats.coreBlue);
  lights.addMegaTree(4.55, 18.0, 6.85, 8.7, 1.78, 0.09, 26, 32, (s, k) => (k % 3 === 0 ? 0xfff9da : 0xffd570), 'megaGold', mats.coreGold);

  // Glowing Outlined 5-Point Gold Star atop the Icy-Blue Center Mega-Tree
  let starMesh = null, starMat = null;
  {
    const starTex = api.canvasTex(256, 256, c => {
      c.clearRect(0, 0, 256, 256); c.translate(128, 128);
      const trace = (radO, radI) => {
        c.beginPath();
        for (let i = 0; i < 10; i++) {
          const a = -Math.PI / 2 + (i * Math.PI) / 5, r = i % 2 === 0 ? radO : radI;
          if (i === 0) c.moveTo(Math.cos(a) * r, Math.sin(a) * r); else c.lineTo(Math.cos(a) * r, Math.sin(a) * r);
        }
        c.closePath();
      };
      c.strokeStyle = 'rgba(255, 224, 120, 0.45)'; c.lineWidth = 24; c.lineJoin = 'round'; trace(104, 42); c.stroke();
      c.strokeStyle = '#ffeb94'; c.lineWidth = 11; trace(104, 42); c.stroke();
      c.strokeStyle = '#ffffff'; c.lineWidth = 4; trace(104, 42); c.stroke();
    });
    starMat = new THREE.MeshBasicMaterial({ map: starTex, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
    starMesh = addPlane(THREE, g, lot, 2.35, 17.6, 14.72, 1.92, 1.92, starMat);
    lights.pushAnim(lot.p3(2.35, 17.6, 14.72), 0xfff5b0, 'twinkle', 0, 14.72, 0);
  }

  // Sculpted Rooftop Holiday Figures (matched to 030533616_02.jpg, 100% IP-safe!)
  addSculptedReindeer(THREE, grp, lot, -0.95, 16.0, 6.88, 0.82, mats);
  addSculptedSnowman(THREE, grp, lot, 0.15, 16.0, 6.88, 0.78, mats);
  {
    const putB = (geo, dr, dd, dh, mat, rx = 0, rz = 0) => {
      const m = new THREE.Mesh(geo, mat); const p = lot.p3(1.25 + dr, 16.0 + dd, 6.88 + dh);
      m.position.set(p[0], p[1], p[2]); m.rotation.order = 'YXZ'; m.rotation.y = lot.rotY; m.rotation.x = rx; m.rotation.z = rz; grp.add(m);
    };
    putB(new THREE.SphereGeometry(0.55, 12, 10), 0, 0, 0.54, mats.iceBlueGlow);
    putB(new THREE.SphereGeometry(0.36, 10, 8), 0, -0.24, 0.52, mats.snowGlow);
    putB(new THREE.SphereGeometry(0.42, 12, 10), 0, 0, 1.24, mats.iceBlueGlow);
    putB(new THREE.SphereGeometry(0.14, 8, 6), -0.34, 0, 1.56, mats.iceBlueGlow);
    putB(new THREE.SphereGeometry(0.14, 8, 6), 0.34, 0, 1.56, mats.iceBlueGlow);
    putB(new THREE.SphereGeometry(0.19, 8, 6), -0.44, -0.05, 0.98, mats.iceBlueGlow);
    putB(new THREE.SphereGeometry(0.19, 8, 6), 0.44, -0.05, 0.98, mats.iceBlueGlow);
    putB(new THREE.CylinderGeometry(0.14, 0.17, 0.68, 8), -0.66, -0.08, 1.15, mats.iceBlueGlow, 1.05, 0);
    putB(new THREE.SphereGeometry(0.20, 8, 6), -0.96, -0.10, 1.32, mats.iceBlueGlow);
    putB(new THREE.CylinderGeometry(0.14, 0.17, 0.68, 8), 0.66, -0.08, 1.15, mats.iceBlueGlow, -1.05, 0);
    putB(new THREE.SphereGeometry(0.20, 8, 6), 0.96, -0.10, 1.32, mats.iceBlueGlow);
    putB(new THREE.SphereGeometry(0.06, 6, 5), -0.14, -0.38, 1.30, mats.snowGlow);
    putB(new THREE.SphereGeometry(0.06, 6, 5), 0.14, -0.38, 1.30, mats.snowGlow);
    putB(new THREE.SphereGeometry(0.04, 6, 5), 0, -0.42, 1.18, mats.dark);
    putB(new THREE.TorusGeometry(0.32, 0.075, 7, 14), 0, 0, 0.96, mats.redGlow, Math.PI / 2, 0);
  }
  {
    const rt = new THREE.Mesh(new THREE.ConeGeometry(0.38, 1.18, 9), mats.elfGreen);
    const pRt = lot.p3(3.05, 16.0, 6.88 + 0.59); rt.position.set(pRt[0], pRt[1], pRt[2]); grp.add(rt);
    lights.pushStatic(lot.p3(3.05, 16.0, 6.88 + 1.22), 0xffee88, 1.25);
  }
  addSculptedReindeer(THREE, grp, lot, 3.85, 16.0, 6.88, 0.85, mats);
  grp.add(lotBox(THREE, lot, 4.65, 5.65, 15.6, 16.5, 6.88, 7.62, mats.redGlow));
  grp.add(lotBox(THREE, lot, 4.60, 5.70, 15.55, 16.55, 7.60, 7.74, mats.gold));
  addSantaAndMrsClaus(THREE, grp, lot, 5.15, 16.0, 7.25, 0.45, mats);

  // =========================================================================
  // 5. REAL DRIVEWAY SHOWCASE: MODEL TRAIN ALPINE VILLAGE, 4 GIANT C9 BULBS,
  //    NORTH POLE SIGNPOST, DARK-PLUM SANTA'S WORKSHOP & RED CARPET!
  //    (Exact layout verified from 024625835_02.jpg, 025030463_02.jpg, 030533616_06.jpg!)
  // =========================================================================
  // A) THE 4 GIANT C9 BULBS IN A TIGHT ROW RIGHT ON THE DRIVEWAY APRON IN FRONT OF THE TRAIN!
  //    Exact left-to-right color order from video: RED, BLUE, ORANGE, YELLOW!
  const drivewayBulbs = [
    [-0.10, 5.75, 0.08, 0xff2842, '255, 50, 75', mats.bulbRed],
    [0.68, 5.75, 0.08, 0x2288ff, '40, 145, 255', mats.bulbBlue],
    [1.46, 5.75, 0.08, 0xff7718, '255, 125, 30', mats.bulbOrange],
    [2.24, 5.75, 0.08, 0xffdf2b, '255, 220, 50', mats.bulbYellow],
  ];
  for (const [rB, dB, hB, hex, rgbStr, bMat] of drivewayBulbs) {
    addGiantBulbSculpture(THREE, grp, g, lot, api, rB, dB, hB, hex, rgbStr, bMat, mats, lights, nightPools);
  }

  // B) THE FAMOUS ANIMATED OVAL ALPINE VILLAGE & MODEL TRAIN RIGHT ON THE DRIVEWAY!
  const modelTrain = createDrivewayTrainVillage(THREE, grp, g, lot, api, 1.05, 8.25, 0.08, 1.28, 0.88, mats, lights);

  // C) REAL RUSTIC "NORTH POLE" SIGNPOST ON CANDY-CANE POLE BEHIND TRAIN (025030463_02.jpg!)
  const candyMat = new THREE.MeshStandardMaterial({ map: makeCandyStripeTex(api), emissive: 0x3a1218, emissiveIntensity: 0.45, roughness: 0.38 });
  {
    const npPole = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 2.35, 10), candyMat);
    const pp = lot.p3(1.55, 10.15, 1.25); npPole.position.set(pp[0], pp[1], pp[2]); g.add(npPole);
    const npTex = api.canvasTex(256, 96, c => {
      c.clearRect(0, 0, 256, 96);
      c.fillStyle = '#382518';
      c.beginPath(); c.moveTo(8, 12); c.lineTo(214, 12); c.lineTo(250, 48); c.lineTo(214, 84); c.lineTo(8, 84); c.closePath(); c.fill();
      c.strokeStyle = '#6c4b32'; c.lineWidth = 4; c.stroke();
      c.fillStyle = '#fff5d8'; c.shadowColor = '#ffd888'; c.shadowBlur = 8;
      c.font = 'bold 34px Georgia, serif'; c.textAlign = 'center';
      c.fillText('NORTH POLE', 118, 60);
    });
    addPlane(THREE, g, lot, 1.65, 10.02, 2.08, 1.38, 0.50, new THREE.MeshBasicMaterial({ map: npTex, transparent: true, side: THREE.DoubleSide }));
  }

  // D) REAL DARK-PLUM / BURGUNDY "Santa's Workshop" WALK-IN ARCH BOOTH AT END OF RED CARPET (024625835_02.jpg & 025030463_02.jpg!)
  {
    const rW = 3.55, dW = 11.8, W = 1.95, D = 1.45, H = 2.55;
    grp.add(lotBox(THREE, lot, rW - W * 0.5, rW + W * 0.5, dW - D * 0.5, dW + D * 0.5, 0.08, H * 0.66, mats.plumBooth));
    const swTex = api.canvasTex(256, 256, c => {
      c.clearRect(0, 0, 256, 256);
      c.fillStyle = '#4e2234';
      c.beginPath(); c.moveTo(14, 252); c.lineTo(14, 96); c.lineTo(128, 14); c.lineTo(242, 96); c.lineTo(242, 252); c.closePath(); c.fill();
      // White snowy dripping icing roof gable
      c.strokeStyle = '#eef4ff'; c.lineWidth = 18; c.lineJoin = 'round';
      c.beginPath(); c.moveTo(10, 98); c.lineTo(128, 14); c.lineTo(246, 98); c.stroke();
      // Candy-cane striped corner posts
      c.fillStyle = '#d92234'; c.fillRect(14, 104, 18, 146); c.fillRect(224, 104, 18, 146);
      c.fillStyle = '#ffffff';
      for (let y = 108; y < 246; y += 22) { c.fillRect(14, y, 18, 10); c.fillRect(224, y, 18, 10); }
      // Arched wooden doorway + small lit mullioned windows
      c.fillStyle = '#381522';
      c.beginPath(); c.roundRect(88, 148, 80, 104, [40, 40, 0, 0]); c.fill();
      c.strokeStyle = '#7c3650'; c.lineWidth = 4; c.stroke();
      for (const wx of [40, 178]) {
        c.fillStyle = '#fff0c0'; c.fillRect(wx, 176, 36, 36);
        c.strokeStyle = '#4e2234'; c.lineWidth = 4; c.strokeRect(wx, 176, 36, 36);
        c.beginPath(); c.moveTo(wx + 18, 176); c.lineTo(wx + 18, 212); c.moveTo(wx, 194); c.lineTo(wx + 36, 194); c.stroke();
      }
      c.fillStyle = '#dce4f4'; c.fillRect(46, 106, 164, 34);
      c.fillStyle = '#4e2234'; c.font = 'italic bold 20px Georgia, serif'; c.textAlign = 'center';
      c.fillText("Santa's Workshop", 128, 129);
    });
    addPlane(THREE, g, lot, rW, dW - D * 0.5 - 0.04, 0.08 + H * 0.5, W * 1.04, H * 1.02, new THREE.MeshBasicMaterial({ map: swTex, transparent: true, alphaTest: 0.1, side: THREE.DoubleSide }));
    // Glowing blue/pink gable rim lights around Santa's Workshop roof
    lights.addLine(rW - W * 0.52, dW - D * 0.54, 1.72, rW, dW - D * 0.54, 2.58, 0.22, i => (i % 2 === 0 ? 0xff66cc : 0x55bbff), 'twinkle');
    lights.addLine(rW, dW - D * 0.54, 2.58, rW + W * 0.52, dW - D * 0.54, 1.72, 0.22, i => (i % 2 === 0 ? 0x55bbff : 0xff66cc), 'twinkle');
  }

  // E) DRIVEWAY LIT MINI CHRISTMAS TREES + SANTA & MRS. CLAUS (exact 024625835_02.jpg & 030533616_02.jpg rhythm!)
  for (const [rM, dM, hM, col] of [
    [0.05, 11.4, 2.55, 0x2277ff], [1.95, 11.5, 2.35, 0xff2b44],
    [4.85, 11.2, 2.65, 0xffdd55], [5.85, 10.2, 2.35, 0x2288ff],
  ]) {
    const cone = new THREE.Mesh(new THREE.ConeGeometry(0.66, hM, 10), mats.darkPine);
    const p = lot.p3(rM, dM, 0.08 + hM * 0.5); cone.position.set(p[0], p[1], p[2]); grp.add(cone);
    lights.addMegaTree(rM, dM, 0.14, hM, 0.72, 0.05, 10, 12, (s, k) => (col === 0xffdd55 ? MULTI_PAL[(s + k) % MULTI_PAL.length] : col), 'twinkle', null);
  }
  addSantaAndMrsClaus(THREE, grp, lot, 5.15, 8.8, 0.08, 0.80, mats);

  // =========================================================================
  // 6. REAL SIDEWALK CANDY-CANE LIGHT-ARCH TUNNEL, RETAINING WALL SNOWFLAKES,
  //    TINSEL WIRE FENCE & REAL BLACK "Christmas on Spadra" QR EASEL SIGN!
  //    (Exact match to 024625835_02.jpg, 024950362_02.jpg, 025440091.jpg, 030533616_10.jpg!)
  // =========================================================================
  const hangColors = [
    { mat: mats.bulbRed, hex: 0xff2842 },
    { mat: mats.bulbYellow, hex: 0xffdf2b },
    { mat: mats.bulbGreen, hex: 0x1ee862 },
    { mat: mats.bulbBlue, hex: 0x2288ff },
    { mat: mats.bulbOrange, hex: 0xff7718 },
  ];
  // 7 slender candy-cane-striped wire arches w/ vertical legs & wide dome spanning RIGHT OVER THE LEFT SIDEWALK!
  // Starts at r = -2.75 so the black "Christmas on Spadra" QR easel at r = -2.05 is 100% unobstructed!
  for (let i = 0; i < 7; i++) {
    const rArch = -2.75 - i * 1.55;
    const hCurb = Math.max(0.05, relG(rArch, 3.88) + 0.06);
    const hWall = Math.max(0.45, relG(rArch, 5.55) + 0.10);
    addSlenderLightArch(THREE, grp, g, lot, rArch, 3.88, hCurb, rArch, 5.58, hWall, 2.75, candyMat, [hangColors[i % 5]], lights, 1.85);
    if (i < 6) {
      const rNext = rArch - 1.55;
      const hNext = Math.max(0.05, relG(rNext, 3.88) + 0.06);
      const hTopA = Math.max(hCurb, hWall) + 2.72, hTopB = Math.max(hNext, relG(rNext, 5.55) + 0.10) + 2.72;
      for (const [dOff, dh] of [[4.73, 0], [4.08, -0.45], [5.38, -0.45]]) {
        lights.addLine(rArch, dOff, hTopA + dh, rNext, dOff, hTopB + dh, 0.34, k => (k % 2 === 0 ? 0xfff4cc : 0xffe088), 'twinkle');
      }
    }
  }
  // Wire garden fence + vertical white/gold tinsel garlands + sparkling lights along front retaining wall & driveway edge!
  for (let rf = -12.2; rf <= -1.7; rf += 1.05) {
    const hW = Math.max(0.65, relG(rf, 5.55) + 0.45);
    grp.add(lotBox(THREE, lot, rf - 0.035, rf + 0.035, 5.52, 5.58, hW, hW + 1.35, mats.darkFascia));
    lights.addLine(rf, 5.48, hW, rf, 5.48, hW + 1.35, 0.20, k => (k % 2 === 0 ? 0xfff6d8 : 0xffcc44), 'twinkle');
    // Vertical warm-white waterfall strands hanging down the front face of the cream retaining wall!
    lights.addLine(rf + 0.35, 5.34, hW, rf + 0.35, 5.34, Math.max(0.06, relG(rf, 5.34)), 0.18, 0xfff4cc);
  }
  // Vertical warm-white lights + white snowflakes along the LEFT DRIVEWAY retaining wall return (030533616_06.jpg!)
  for (let df = 5.8; df <= 12.4; df += 0.55) {
    lights.addLine(-1.46, df, lawnH + 1.15, -1.46, df, 0.12, 0.20, k => (k % 3 === 0 ? 0xffd866 : 0xfff6d8), 'twinkle');
  }
  // Giant glowing white snowflakes mounted directly on the retaining wall face (024625835_02.jpg & 030533616_06.jpg!)
  const flakeWhiteMat = new THREE.MeshBasicMaterial({ map: makeSnowflakeTex(api, '#f4faff'), transparent: true, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false });
  const flakeBlueMat = new THREE.MeshBasicMaterial({ map: makeSnowflakeTex(api, '#66ccff'), transparent: true, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false });
  for (const rFl of [-10.8, -8.2, -5.0, -3.2]) {
    const hW = Math.max(0.45, relG(rFl, 5.32) + 0.46);
    addPlane(THREE, g, lot, rFl, 5.30, hW, 0.85, 0.85, flakeWhiteMat);
  }
  // Two snowflakes facing onto the driveway along the return retaining wall (025030463_05.jpg!)
  addPlane(THREE, g, lot, -1.44, 7.6, 0.58, 0.82, 0.82, flakeWhiteMat, 0, Math.PI / 2);
  addPlane(THREE, g, lot, -1.44, 10.6, 0.58, 0.82, 0.82, flakeWhiteMat, 0, Math.PI / 2);

  // REAL VERTICAL BLACK "Christmas on Spadra" QR EASEL SIGN AT DRIVEWAY CORNER (PXL_20261129_025440091.jpg!)
  const spadraEaselTex = api.canvasTex(384, 512, c => {
    c.fillStyle = '#0e1014'; c.fillRect(0, 0, 384, 512);
    c.strokeStyle = '#2c3038'; c.lineWidth = 4; c.strokeRect(4, 4, 376, 504);
    // Illustrated golden starry sky + house & mega-trees silhouette at top
    c.fillStyle = '#ffe588';
    for (const [sx, sy] of [[86, 62], [134, 44], [250, 52], [296, 72], [110, 92], [274, 96]]) {
      c.beginPath(); c.arc(sx, sy, 4, 0, Math.PI * 2); c.fill();
    }
    // Center mega-tree + star
    c.strokeStyle = '#d8e4ff'; c.lineWidth = 3;
    c.beginPath(); c.moveTo(212, 48); c.lineTo(246, 134); c.lineTo(178, 134); c.closePath(); c.stroke();
    c.fillStyle = '#ffe588'; c.beginPath(); c.arc(212, 42, 9, 0, Math.PI * 2); c.fill();
    // House silhouette + 2 little singing tree faces
    c.fillStyle = '#202632'; c.fillRect(72, 134, 240, 88);
    c.strokeStyle = '#ffebaa'; c.lineWidth = 3; c.strokeRect(72, 134, 240, 88);
    for (const fx of [158, 250]) {
      c.strokeStyle = '#33ff99'; c.lineWidth = 3;
      c.beginPath(); c.moveTo(fx, 144); c.lineTo(fx + 18, 178); c.lineTo(fx - 18, 178); c.closePath(); c.stroke();
    }
    // Signature red cursive "Christmas on Spadra" title!
    c.fillStyle = '#ff4455'; c.font = 'italic bold 34px Georgia, serif'; c.textAlign = 'center';
    c.fillText('Christmas on Spadra', 192, 224);
    // Two red QR codes: Check Out Our Website / Get Your Merch!
    c.fillStyle = '#f2f4f8'; c.font = 'bold 16px sans-serif';
    c.fillText('Check Out', 112, 268); c.fillText('Our Website', 112, 286);
    c.fillText('Get', 272, 268); c.fillText('Your Merch!', 272, 286);
    for (const qx of [68, 228]) {
      c.fillStyle = '#e53945'; c.fillRect(qx, 294, 88, 88);
      c.fillStyle = '#12141a';
      for (let py = 0; py < 7; py++) for (let px = 0; px < 7; px++) {
        if ((px * 3 + py * 5 + qx) % 2 === 0) c.fillRect(qx + 6 + px * 11, 300 + py * 11, 8, 8);
      }
    }
    // Bottom 3 white QR panels: Buy My Book! / Support / Instagram
    c.fillStyle = '#dce4f0'; c.font = 'bold 12px sans-serif';
    for (const [qx, lbl] of [[24, 'Buy My Book!'], [142, '88.3 FM · Donate'], [260, '@CHRISTMASONSPADRA']]) {
      c.fillText(lbl, qx + 48, 404);
      c.fillStyle = '#ffffff'; c.fillRect(qx, 412, 96, 86);
      c.fillStyle = '#111827';
      for (let py = 0; py < 6; py++) for (let px = 0; px < 6; px++) {
        if ((px * 5 + py * 3 + qx) % 2 === 0) c.fillRect(qx + 8 + px * 13, 418 + py * 12, 9, 9);
      }
      c.fillStyle = '#dce4f0';
    }
  });
  addPlane(THREE, g, lot, -2.05, 5.26, 0.78, 0.92, 1.24, new THREE.MeshBasicMaterial({ map: spadraEaselTex, side: THREE.DoubleSide }));
  // White "88.3 FM" radio sign + red "NORTH POLE EXPRESS POST" mailbox right on the driveway-corner post (025440091.jpg & 024625835_02.jpg!)
  addPlane(THREE, g, lot, -1.46, 5.85, 0.56, 0.58, 0.72, new THREE.MeshBasicMaterial({ map: api.labelTex('TUNE TO\n88.3 FM', '#f8f6f0', '#b81828', 160, 192, 34), side: THREE.DoubleSide }), 0, Math.PI / 2);
  grp.add(lotBox(THREE, lot, -1.72, -1.48, 5.42, 5.76, 0.85, 1.25, mats.redGlow));
  addPlane(THREE, g, lot, -1.46, 5.59, 1.05, 0.34, 0.24, new THREE.MeshBasicMaterial({ map: api.labelTex('NORTH POLE POST', '#b81834', '#fff5cc', 160, 96, 18), side: THREE.DoubleSide }), 0, Math.PI / 2);
  // Red & green info boards along front retaining wall (visible in 024625835_02.jpg!)
  addPlane(THREE, g, lot, -4.4, 5.26, 0.68, 0.66, 0.92, new THREE.MeshBasicMaterial({ map: api.labelTex('SUPPORT CHARITY', '#c82434', '#ffffff', 160, 220, 20), side: THREE.DoubleSide }));
  addPlane(THREE, g, lot, -6.2, 5.26, 0.78, 0.62, 0.92, new THREE.MeshBasicMaterial({ map: api.labelTex('STORY BOOK', '#249848', '#ffffff', 160, 220, 22), side: THREE.DoubleSide }));

  // =========================================================================
  // 7. REAL FRONT-DOOR WALKWAY ARCHES & TERRACED LEFT LAWN WONDERLAND!
  //    (Exact match to PXL_20261129_025128474.MP.jpg & PXL_20261129_024950362_08.jpg!)
  // =========================================================================
  // 3 slender candy-cane arches over the paved front-door walkway with hanging translucent C9 bulbs!
  for (let wi = 0; wi < 3; wi++) {
    const dArch = 11.4 + wi * 1.65;
    addSlenderLightArch(THREE, grp, g, lot, -4.4, dArch, lawnH, -1.4, dArch, lawnH, 2.35, candyMat,
      [hangColors[wi % 5], hangColors[(wi + 2) % 5], hangColors[(wi + 4) % 5]], lights);
  }
  // Dense row of 18 small glowing red-and-white CANDY-CANE BORDER STAKES edging the left lawn along the walkway (025128474.MP.jpg!)
  for (let ci = 0; ci < 18; ci++) {
    const dc = 8.4 + ci * 0.42;
    const rc = -3.45;
    const cane = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.76, 6), candyMat);
    const pC = lot.p3(rc, dc, lawnH + 0.38); cane.position.set(pC[0], pC[1], pC[2]); g.add(cane);
    const hook = new THREE.Mesh(new THREE.TorusGeometry(0.08, 0.024, 6, 10, Math.PI), candyMat);
    const pH = lot.p3(rc, dc + 0.08, lawnH + 0.76); hook.position.set(pH[0], pH[1], pH[2]); hook.rotation.y = lot.rotY; g.add(hook);
    if (ci % 2 === 0) lights.pushStatic(lot.p3(rc, dc, lawnH + 0.84), 0xff4455, 0.92);
  }

  // Real glowing red "SANTA COMES IN 27 DAYS" LED Countdown Sign overlooking the front yard (024950362_08.jpg!)
  {
    const cdTex = api.canvasTex(256, 320, c => {
      c.fillStyle = '#a81422'; c.beginPath(); c.roundRect(10, 10, 236, 300, 28); c.fill();
      c.strokeStyle = '#ff6677'; c.lineWidth = 10; c.stroke();
      c.fillStyle = '#ffffff'; c.font = '900 42px Impact, sans-serif'; c.textAlign = 'center';
      c.fillText('SANTA', 128, 72);
      c.font = 'bold 24px sans-serif'; c.fillText('COMES IN', 128, 108);
      c.fillStyle = '#12161e'; c.fillRect(54, 124, 148, 92);
      c.fillStyle = '#f0f8ff'; c.font = '900 66px monospace'; c.fillText('27', 128, 192);
      c.fillStyle = '#ffffff'; c.font = '900 44px Impact, sans-serif'; c.fillText('DAYS', 128, 272);
    });
    addPlane(THREE, g, lot, -5.08, 6.9, lawnH + 1.15, 0.86, 1.08, new THREE.MeshBasicMaterial({ map: cdTex, side: THREE.DoubleSide }));
    grp.add(lotBox(THREE, lot, -5.14, -5.02, 6.98, 7.08, lawnH, lawnH + 1.68, candyMat));
  }

  // Glowing silver-white "Peace" light sculpture + star in center of terraced left lawn (025128474.MP.jpg!)
  {
    const peaceTex = api.canvasTex(256, 128, c => {
      c.clearRect(0, 0, 256, 128);
      c.font = 'italic bold 78px Georgia, serif'; c.textAlign = 'center';
      c.shadowColor = '#aaddff'; c.shadowBlur = 14;
      c.fillStyle = '#eef8ff'; c.fillText('Peace', 128, 92);
    });
    addPlane(THREE, g, lot, -6.2, 11.4, lawnH + 0.92, 1.48, 0.74, new THREE.MeshBasicMaterial({ map: peaceTex, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }));
  }

  // Classic IP-safe illuminated blow-mold yard figures on terraced left lawn (exact 025128474.MP.jpg & 024950362_08.jpg vibe!)
  addYardBlowMoldTrain(THREE, grp, lot, -6.8, 9.0, lawnH, mats, lights); // Green & white SANTA R.R. blow-mold train!
  addSculptedReindeer(THREE, grp, lot, -4.8, 9.8, lawnH, 0.72, mats);
  addSculptedReindeer(THREE, grp, lot, -5.6, 10.6, lawnH, 0.65, mats);
  for (const [rc, dc] of [[-4.4, 11.2], [-4.9, 11.8], [-5.8, 12.2], [-6.6, 11.8]]) {
    addBlowMoldCarolers(THREE, grp, lot, rc, dc, lawnH, 0.85, mats);
  }
  addSculptedSnowman(THREE, grp, lot, -4.3, 13.4, lawnH, 0.62, mats);
  addSantaAndMrsClaus(THREE, grp, lot, -8.8, 9.4, lawnH, 0.70, mats);
  // "SANTA STOP HERE" blow-mold Santa on front-left lawn
  addPlane(THREE, g, lot, -6.4, 7.6, lawnH + 0.65, 0.62, 0.62, new THREE.MeshBasicMaterial({ map: api.labelTex('SANTA\nSTOP\nHERE', '#c81e2c', '#ffffff', 128, 128, 28), side: THREE.DoubleSide }));

  // Dense multicolor fairy lights carpeting the terraced left grass & bushes + floating blue/white snowflakes on far left!
  const grassStep = api.LOWMEM ? 0.72 : 0.48;
  for (let rg = -11.6; rg <= -3.7; rg += grassStep) {
    for (let dg = 6.2; dg <= 14.8; dg += grassStep) {
      if (R() < 0.58) {
        const w = lot.p3(rg + (R() - 0.5) * 0.3, dg + (R() - 0.5) * 0.3, lawnH + 0.14 + R() * 0.25);
        const hex = MULTI_PAL[(R() * MULTI_PAL.length) | 0];
        if (R() < 0.18) lights.pushAnim(w, hex, 'twinkle', rg, dg, R() * 6.28);
        else lights.pushStatic(w, hex, 1.02);
      }
    }
  }
  // Glowing multicolor lit garden trees/bushes along the left living-wing porch (024950362_08.jpg!)
  for (const [rb, db] of [[-10.2, 13.8], [-7.6, 13.8], [-5.0, 14.0]]) {
    for (let k = 0; k < 42; k++) {
      const a = R() * Math.PI * 2, rad = 0.25 + R() * 0.85, hh = lawnH + 0.4 + R() * 1.9;
      lights.pushStatic(lot.p3(rb + Math.cos(a) * rad, db + Math.sin(a) * rad, hh), MULTI_PAL[(R() * MULTI_PAL.length) | 0], 1.1);
    }
  }
  // Floating glowing blue & white snowflake cluster on far-left tropical foliage (025128474.MP.jpg!)
  for (const [rf, df, hf, sz, mat] of [
    [-11.2, 8.6, lawnH + 2.2, 1.05, flakeBlueMat], [-10.4, 9.8, lawnH + 3.0, 1.10, flakeWhiteMat],
    [-11.6, 10.6, lawnH + 1.8, 0.95, flakeWhiteMat], [-9.6, 11.4, lawnH + 2.7, 1.05, flakeBlueMat],
    [-1.4, 15.2, 5.8, 0.90, flakeBlueMat], [5.6, 15.2, 5.8, 0.90, flakeBlueMat],
  ]) {
    addPlane(THREE, g, lot, rf, df, hf, sz, sz, mat);
  }

  // =========================================================================
  // 8. REAL MEASURED TREES & MISSION VIEJO STREETLAMP (Street View + LiDAR!)
  // =========================================================================
  addDetailedFanPalm(THREE, grp, lot, -8.0, 7.2, 0.65, 19.2, [0xffe8a8, 0xff2944, 0x2288ff, 0xfff5d4], 0xffe49a, mats, lights, R);
  addBranchingShadeTree(THREE, grp, lot, -10.2, 10.6, 0.65, 11.4, 4.4, mats, lights, R, api.LOWMEM);
  // Continuous lush 11-tier backdrop evergreens behind left wing
  const pineMats = [mats.darkPine, mats.leafCanopy, mats.leafMid];
  for (const [rc, dc, hc] of [[-7.6, 20.6, 21.5], [-4.4, 22.4, 19.2]]) {
    const trk = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.48, hc * 0.78, 7), mats.bark);
    const pt = lot.p3(rc, dc, hc * 0.39); trk.position.set(pt[0], pt[1], pt[2]); grp.add(trk);
    for (let tier = 0; tier < 11; tier++) {
      const u = tier / 10, tierH = hc * (0.24 + u * 0.68), spread = (1 - u * 0.72) * 2.35;
      const coreR = (1.35 - u * 0.62) + (tier % 2) * 0.14;
      const core = new THREE.Mesh(new THREE.DodecahedronGeometry(coreR, 0), pineMats[tier % 3]);
      const pC = lot.p3(rc, dc, tierH); core.position.set(pC[0], pC[1], pC[2]);
      core.scale.set(1.15, 1.05, 1.15); grp.add(core);
      if (tier < 10) {
        for (let b = 0; b < 4; b++) {
          const a = (b / 4) * Math.PI * 2 + tier * 0.92;
          const rad = (1.08 - u * 0.44) + ((tier + b) % 2) * 0.16;
          const puff = new THREE.Mesh(new THREE.DodecahedronGeometry(rad, 0), pineMats[(tier + b + 1) % 3]);
          const pP = lot.p3(rc + Math.cos(a) * spread * 0.56, dc + Math.sin(a) * spread * 0.56, tierH - 0.15);
          puff.position.set(pP[0], pP[1], pP[2]); puff.scale.set(1.22, 0.92, 1.18); grp.add(puff);
        }
      }
    }
  }
  // Right 7.0 m fan palm wrapped in red/blue lights + emerald fronds (030533616_06.jpg right edge!)
  addDetailedFanPalm(THREE, grp, lot, 6.75, 10.4, 0.05, 7.0, [0xff3344, 0x3388ff], 0x22ee66, mats, lights, R);
  // Mission Viejo concrete streetlamp on right curb
  {
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.18, 7.2, 8), mats.concrete);
    const pP = lot.p3(8.6, 4.5, 3.6); pole.position.set(pP[0], pP[1], pP[2]); grp.add(pole);
    grp.add(lotBox(THREE, lot, 8.5, 8.7, 3.2, 4.6, 7.1, 7.24, mats.concrete));
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.22, 8, 6), mats.starWarm);
    const pB = lot.p3(8.6, 3.25, 7.02); bulb.position.set(pB[0], pB[1], pB[2]); grp.add(bulb);
    lights.pushStatic(pB, 0xffe49c, 1.3);
  }

  // =========================================================================
  // 9. DRIFTING SNOW MACHINE FLURRIES & WARM ACCENT LIGHTS
  // =========================================================================
  const snowTex = sharedMats.snowSprite;
  const nSnow = api.LOWMEM ? 180 : 340;
  const snowPos = new Float32Array(nSnow * 3);
  const snowMeta = [];
  for (let i = 0; i < nSnow; i++) {
    const r = -11.5 + Math.random() * 19.0, d = 4.2 + Math.random() * 11.8, h = Math.random() * 9.5;
    const w = lot.p3(r, d, h);
    snowPos[i * 3] = w[0]; snowPos[i * 3 + 1] = w[1]; snowPos[i * 3 + 2] = w[2];
    snowMeta.push({ r, d, h, vy: 0.65 + Math.random() * 0.75, drift: Math.random() * 6.28, amp: 0.25 + Math.random() * 0.35 });
  }
  const snowGeo = new THREE.BufferGeometry();
  snowGeo.setAttribute('position', new THREE.BufferAttribute(snowPos, 3));
  const snowPts = new THREE.Points(snowGeo, new THREE.PointsMaterial({
    map: snowTex, color: 0xf4f9ff, size: 0.26, transparent: true, opacity: 0.80,
    depthWrite: false, blending: THREE.AdditiveBlending,
  }));
  snowPts.frustumCulled = false; g.add(snowPts);

  for (const [rl, dl, hl, col, inten] of [[2.0, 9.0, 4.6, 0xffe0a8, 2.8], [-5.8, 9.4, 3.8, 0xffd699, 2.2]]) {
    const pl = new THREE.PointLight(col, inten, 30, 1.45);
    const p = lot.p3(rl, dl, hl); pl.position.set(p[0], p[1], p[2]); g.add(pl);
    registerHouseLight(pl, lot.pt(rl, dl)[0], lot.pt(rl, dl)[1], inten);
  }

  g.add(api.bakeByMat(grp));

  let staticPts = null;
  if (sPos.length) {
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(sPos, 3));
    geo.setAttribute('color', new THREE.Float32BufferAttribute(sCol, 3));
    staticPts = new THREE.Points(geo, new THREE.PointsMaterial({
      map: glowTex, vertexColors: true, size: api.LOWMEM ? 0.38 : 0.34,
      sizeAttenuation: true, transparent: true, opacity: 0.96, depthWrite: false, blending: THREE.AdditiveBlending,
    }));
    staticPts.frustumCulled = false; g.add(staticPts);
  }
  let animPts = null;
  if (aPos.length) {
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(aPos, 3));
    geo.setAttribute('color', new THREE.Float32BufferAttribute(aCol, 3));
    animPts = new THREE.Points(geo, new THREE.PointsMaterial({
      map: glowTex, vertexColors: true, size: api.LOWMEM ? 0.44 : 0.40,
      sizeAttenuation: true, transparent: true, opacity: 0.98, depthWrite: false, blending: THREE.AdditiveBlending,
    }));
    animPts.frustumCulled = false; g.add(animPts);
  }

  const _c = { r: 0, g: 0, b: 0 };

  return {
    lot,
    modelTrain,
    step(dt, t, nightOn, pl) {
      if (pl?.x != null && Math.hypot(pl.x - lot.sx, pl.y - lot.sy) > 160) return;

      if (staticPts) staticPts.material.opacity = nightOn ? 0.96 : 0.22;
      if (animPts) animPts.material.opacity = nightOn ? 0.98 : 0.25;
      mats.coreGold.opacity = nightOn ? 0.20 : 0.05;
      mats.coreBlue.opacity = nightOn ? 0.22 : 0.06;
      mats.coreGreen.opacity = nightOn ? 0.18 : 0.05;
      mats.coreMulti.opacity = nightOn ? 0.16 : 0.05;
      for (const np of nightPools) np.mat.opacity = nightOn ? np.nightOp : 0.0;
      if (starMat) starMat.opacity = nightOn ? 1.0 : 0.36;
      if (starMesh) { const sc = 1.0 + 0.055 * Math.sin(t * 3.6); starMesh.scale.set(sc, sc, 1); }
      flakeWhiteMat.opacity = nightOn ? 0.96 : 0.20;
      flakeBlueMat.opacity = nightOn ? 0.96 : 0.20;

      // 1. Choreographed 88.3 FM light show
      if (animPts && aMeta.length) {
        const colAttr = animPts.geometry.attributes.color;
        const arr = colAttr.array;
        const beat = 0.82 + 0.18 * Math.sin(t * 6.28);
        for (let i = 0; i < aMeta.length; i++) {
          const m = aMeta[i];
          let r = m.br, g2 = m.bg, b = m.bb;
          if (m.kind === 'twinkle') {
            const tw = 0.72 + 0.28 * Math.sin(t * 4.8 + m.phase);
            r *= tw; g2 *= tw; b *= tw;
          } else if (m.kind === 'megaGold') {
            const wave = 0.74 + 0.26 * Math.sin(m.u * 10.0 - t * 4.5 + m.v);
            r *= wave * beat; g2 *= wave * beat; b *= wave * beat;
          } else if (m.kind === 'megaBlue') {
            const wave = 0.72 + 0.28 * Math.sin(m.u * 12.0 + t * 5.2 + m.phase);
            r *= wave; g2 *= wave; b *= wave;
          } else if (m.kind === 'megaGreen') {
            const wave = 0.75 + 0.25 * Math.sin(m.u * 9.0 - t * 4.0 + m.phase);
            r *= wave; g2 *= wave; b *= wave;
          } else if (m.kind === 'megaMulti') {
            hslToRgb(m.u * 0.75 - t * 0.24 + m.v * 0.14, 0.94, 0.56, _c);
            r = _c.r * beat; g2 = _c.g * beat; b = _c.b * beat;
          } else if (m.kind === 'roofChase') {
            const ch = 0.62 + 0.38 * Math.sin(t * 6.0 - m.phase * 2.2);
            r *= ch; g2 *= ch; b *= ch;
          }
          arr[i * 3] = r; arr[i * 3 + 1] = g2; arr[i * 3 + 2] = b;
        }
        colAttr.needsUpdate = true;
      }

      // 2. Duet choreography for the 2 Singing Green Face-Trees
      const phrase = Math.floor(t / 4.0) % 3;
      for (const ft of faceTrees) {
        const active = phrase === 2 || phrase === ft.idx;
        const singVal = active ? Math.max(0, Math.round((0.5 + 0.5 * Math.sin(t * 7.2 + ft.idx * 1.4)) * 3)) : 0;
        const blink = ((t + ft.idx * 2.3) % 4.7) > 4.56;
        const lookX = phrase === 0 ? 1 : phrase === 1 ? -1 : 0;
        const key = `${singVal}:${blink ? 1 : 0}:${lookX}`;
        if (key !== ft.lastKey) {
          ft.lastKey = key;
          ft.draw(singVal, blink, lookX);
          ft.tex.needsUpdate = true;
        }
      }

      // 3. Chugging Animated Model Christmas Train looping around the DRIVEWAY Alpine village!
      const tr = modelTrain;
      const baseAng = t * 0.78;
      for (const c of tr.cars) {
        const a = baseAng + c.off;
        const aNext = a + 0.08;
        const p = lot.p3(tr.rC + Math.cos(a) * tr.rxLoop, tr.dC + Math.sin(a) * tr.rdLoop, tr.hY);
        const pN = lot.p3(tr.rC + Math.cos(aNext) * tr.rxLoop, tr.dC + Math.sin(aNext) * tr.rdLoop, tr.hY);
        c.mesh.position.set(p[0], p[1], p[2]);
        c.mesh.lookAt(pN[0], pN[1], pN[2]);
        if (c.mesh.userData.steam) {
          const st = c.mesh.userData.steam;
          const u = (t * 1.4) % 1;
          st.position.y = 0.36 + u * 0.34;
          st.scale.setScalar(0.55 + u * 1.15);
          st.material.opacity = 0.65 * (1 - u);
        }
      }

      // 4. Drifting snow machine flurries
      for (let i = 0; i < snowMeta.length; i++) {
        const m = snowMeta[i];
        m.h -= m.vy * dt;
        m.r += Math.sin(t * 1.3 + m.drift) * m.amp * dt;
        if (m.h < 0.08) {
          m.h = 9.2 + Math.random() * 0.6;
          m.r = -11.5 + Math.random() * 19.0;
          m.d = 4.2 + Math.random() * 11.8;
        }
        const w = lot.p3(m.r, m.d, m.h);
        snowPos[i * 3] = w[0]; snowPos[i * 3 + 1] = w[1]; snowPos[i * 3 + 2] = w[2];
      }
      snowGeo.attributes.position.needsUpdate = true;
    },
  };
}
