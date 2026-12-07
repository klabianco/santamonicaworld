/* 25022 Spadra Lane — "Christmas on Spadra" (Flagship Showcase Module)
   Imported by places/mv_christmas.js for Stop 1 of the Mission Viejo Christmas Lights Tour.

   MEASURED SOURCES (tools/place/PLAYBOOK.md — "Measure, don't eyeball"):
   - Coordinates & orientation: Plantrip mvxm26 manifest (33.59966, -117.66319) + OSM addr:housenumber=25022
     street = [-15.38, -124.19], into (+d) = [0.9534, 0.3017], right (+r) = [0.3017, -0.9534]
   - Real daytime architecture: Google Street View panos kjqqPq_mU4hyGHj1g2IAUw, lsFR76kwGI0B6UBtmXAUbg,
     P71364NqciBDbg9NpIi6vQ (2018-03) — 1966 Mission Viejo split-level home:
       * Right side (r = -1.4..+5.6): wide concrete driveway, white stucco 2-car garage (h = 0..2.75 m),
         steep dark-shingled MANSARD ROOF SKIRT (d = 13.8..15.4, h = 2.75..4.75 m), open covered 2nd-floor
         balcony deck (h = 4.75..6.65 m) with dark posts & flat/low-pitched upper roof (h = 6.70 m).
       * Left side (r = -11.5..-1.5): stepped cream split-face concrete block retaining wall along the sloping
         sidewalk (LiDAR ground rises +0.0 m at r=-1 to +1.05 m at r=-12), terraced front lawn, recessed
         1-story living wing behind (d = 16.0..30.0, eave 3.1 m, ridge 5.0 m).
   - High-res 0.5 m USGS 3DEP LiDAR (USGS_LPC_CA_SoCal_Wildfires_B1_2018_LAS_2019, 55,445 pts):
       * z_street = 167.17 m; mansard top / balcony deck = 5.0 m; upper roof ridge = 6.7 m; left wing = 5.1 m.
       * Far-left tall Mexican fan palm: r = -7.8, d = 7.6, H = 19.5 m (measured 19.3..19.9 m!).
       * Left lush deciduous shade tree: r = -9.8, d = 10.6, H = 11.4 m (measured 10.5..11.7 m).
       * Back left soaring conifers/redwoods: r = -8.5..-3.5, d = 19..23, H = 22.0..24.0 m.
       * Far-right medium fan palm: r = +6.6, d = 10.4, H = 7.0 m (measured 6.6..7.0 m).
   - Nighttime display & story facts: spadra.jpg + Plantrip mvxm26 transcript & Andy Meier owner facts
     (500,000 lights, 8 years, 5:03–11:33 PM through Jan 6, 88.3 FM, Bradley Roffer Foundation, children's book,
     5 rooftop mega-trees, 2 singing green face-trees, giant kid-tall curb C9 bulbs, candy-cane arches over
     walkway, walk-in North Pole village with lit cottages & model train, snow machines, Santa & Mrs. Claus).
   - GUESS items explicitly marked inline (e.g. exact heights of mega-trees +-0.6 m, exact train table placement
     inside the terraced North Pole yard, exact cottage positions beyond Santa's Workshop).
   - Zero copyrighted/trademarked characters or third-party brand logos.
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
  // Anchor baseY at the right-center driveway curb (r = +1.0, d = 5.0)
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
    gr.addColorStop(0.52, 'rgba(255,255,255,0.42)');
    gr.addColorStop(1.0, 'rgba(255,255,255,0)');
    c.fillStyle = gr; c.fillRect(0, 0, 64, 64);
  });
}

function makeLightPoolTex(api, rgbStr) {
  return api.canvasTex(128, 128, c => {
    const gr = c.createRadialGradient(64, 64, 4, 64, 64, 62);
    gr.addColorStop(0.0, `rgba(${rgbStr}, 0.42)`);
    gr.addColorStop(0.45, `rgba(${rgbStr}, 0.18)`);
    gr.addColorStop(1.0, `rgba(${rgbStr}, 0)`);
    c.fillStyle = gr; c.fillRect(0, 0, 128, 128);
  });
}

function makeCandyStripeTex(api) {
  const tex = api.canvasTex(128, 128, c => {
    c.fillStyle = '#fff6f6'; c.fillRect(0, 0, 128, 128);
    c.fillStyle = '#e52236';
    for (let i = -128; i < 256; i += 32) {
      c.beginPath(); c.moveTo(i, 0); c.lineTo(i + 15, 0); c.lineTo(i + 143, 128); c.lineTo(i + 128, 128); c.closePath(); c.fill();
    }
  });
  tex.wrapS = tex.wrapT = 1000; // THREE.RepeatWrapping
  tex.repeat.set(6, 1);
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
    c.fillStyle = '#2d3138'; c.fillRect(0, 0, 256, 256);
    for (let y = 0; y < 256; y += 24) {
      c.fillStyle = (y / 24) % 2 === 0 ? '#353a42' : '#2a2e35';
      c.fillRect(0, y, 256, 22);
      c.fillStyle = '#1c1f24'; c.fillRect(0, y + 22, 256, 2);
      for (let x = (y % 48 ? 0 : 20); x < 256; x += 42) {
        c.fillRect(x, y, 2, 22);
      }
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
      for (let col = 0; col < 4; col++) {
        c.strokeRect(18 + col * 122, y + 10, 104, 42);
      }
    }
  });
}

function makeSnowflakeTex(api, color = '#99e6ff') {
  return api.canvasTex(128, 128, c => {
    c.clearRect(0, 0, 128, 128);
    c.translate(64, 64);
    c.strokeStyle = color; c.shadowColor = color; c.shadowBlur = 12; c.lineWidth = 5; c.lineCap = 'round';
    for (let i = 0; i < 6; i++) {
      c.save(); c.rotate((i * Math.PI) / 3);
      c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -50); c.stroke();
      c.beginPath(); c.moveTo(0, -24); c.lineTo(-12, -34); c.moveTo(0, -24); c.lineTo(12, -34); c.stroke();
      c.beginPath(); c.moveTo(0, -38); c.lineTo(-9, -46); c.moveTo(0, -38); c.lineTo(9, -46); c.stroke();
      c.restore();
    }
    c.fillStyle = '#ffffff'; c.beginPath(); c.arc(0, 0, 7, 0, Math.PI * 2); c.fill();
  });
}

function makeWarmRoofBlanketTex(api, withFaceCutouts = false) {
  return api.canvasTex(512, 256, c => {
    c.clearRect(0, 0, 512, 256);
    // Warm golden ambient light-wash radiating across 500,000 densely woven fairy lights (spadra.jpg!)
    const gr = c.createLinearGradient(0, 0, 0, 256);
    gr.addColorStop(0.0, 'rgba(255, 226, 138, 0.34)');
    gr.addColorStop(0.5, 'rgba(255, 214, 118, 0.44)');
    gr.addColorStop(1.0, 'rgba(255, 232, 162, 0.40)');
    c.fillStyle = gr; c.fillRect(0, 0, 512, 256);
    // Dense layered warm-white bokeh sparkle pinpoints
    let seed = withFaceCutouts ? 25022 : 98123;
    const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
    for (let i = 0; i < 900; i++) {
      const x = rnd() * 512, y = rnd() * 256, rad = 1.4 + rnd() * 3.0;
      c.fillStyle = rnd() < 0.35 ? 'rgba(255,255,244,0.88)' : 'rgba(255,228,140,0.68)';
      c.beginPath(); c.arc(x, y, rad, 0, Math.PI * 2); c.fill();
    }
    if (withFaceCutouts) {
      // Punch clean dark-velvet triangular pockets right behind the 2 duet singing face-trees so their neon pops!
      c.globalCompositeOperation = 'destination-out';
      for (const cx of [128, 384]) {
        c.beginPath();
        c.moveTo(cx, 26); c.lineTo(cx + 68, 224); c.lineTo(cx - 68, 224); c.closePath();
        c.fill();
      }
      c.globalCompositeOperation = 'source-over';
    }
  });
}

/* ---------- Expressive 512x512 Duet Singing Green Face-Trees (spadra.jpg!) ---------- */
function createSingingFaceTree(THREE, g, lot, api, rFace, dFace, hFace, tiltX, idx) {
  const cv = document.createElement('canvas');
  cv.width = 512; cv.height = 512;
  const ctx = cv.getContext('2d');
  const draw = (mouthLevel, blink, lookX) => {
    ctx.clearRect(0, 0, 512, 512);
    // Soft rounded Christmas-tree silhouette with dark translucent backing so neon pops cleanly
    const traceTree = () => {
      ctx.beginPath();
      ctx.moveTo(256, 36);
      ctx.lineTo(356, 162); ctx.lineTo(312, 162);
      ctx.lineTo(410, 290); ctx.lineTo(352, 290);
      ctx.lineTo(458, 422);
      ctx.quadraticCurveTo(458, 444, 434, 444);
      ctx.lineTo(78, 444);
      ctx.quadraticCurveTo(54, 444, 54, 422);
      ctx.lineTo(160, 290); ctx.lineTo(102, 290);
      ctx.lineTo(200, 162); ctx.lineTo(156, 162);
      ctx.closePath();
    };
    ctx.fillStyle = 'rgba(10, 22, 30, 0.94)';
    traceTree(); ctx.fill();
    // Vivid triple-layer neon green tube outline (matching spadra.jpg!)
    ctx.strokeStyle = 'rgba(0, 255, 136, 0.55)'; ctx.lineWidth = 34; ctx.lineJoin = 'round';
    traceTree(); ctx.stroke();
    ctx.strokeStyle = '#2eff96'; ctx.lineWidth = 16;
    traceTree(); ctx.stroke();
    ctx.strokeStyle = '#e4fff2'; ctx.lineWidth = 5;
    traceTree(); ctx.stroke();

    // Expressive glowing white cartoon eyes (with occasional blink & side glance!)
    for (const ex of [208, 304]) {
      if (blink) {
        ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 10; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(ex - 26, 234); ctx.quadraticCurveTo(ex, 248, ex + 26, 234); ctx.stroke();
      } else {
        ctx.fillStyle = '#ffffff';
        ctx.beginPath(); ctx.ellipse(ex, 232, 30, 44, 0, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#18382c'; ctx.lineWidth = 4; ctx.stroke();
        ctx.fillStyle = '#101824';
        ctx.beginPath(); ctx.arc(ex + lookX * 9, 236, 14, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath(); ctx.arc(ex + lookX * 9 - 5, 228, 5, 0, Math.PI * 2); ctx.fill();
      }
    }

    // Multi-frame animated singing mouth (0=smile, 1=half-open, 2=wide-sing, 3="O" belt!)
    ctx.strokeStyle = '#5effb4'; ctx.lineWidth = 11; ctx.lineCap = 'round';
    if (mouthLevel <= 0) {
      ctx.beginPath(); ctx.arc(256, 326, 56, 0.18, Math.PI - 0.18); ctx.stroke();
    } else if (mouthLevel === 1) {
      ctx.fillStyle = '#14202b';
      ctx.beginPath(); ctx.ellipse(256, 352, 62, 24, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    } else if (mouthLevel === 2) {
      ctx.fillStyle = '#14202b';
      ctx.beginPath(); ctx.ellipse(256, 354, 72, 42, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    } else {
      ctx.fillStyle = '#14202b';
      ctx.beginPath(); ctx.ellipse(256, 356, 44, 52, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    }
  };
  draw(2, false, idx === 0 ? 1 : -1);
  const tex = new THREE.CanvasTexture(api.shrinkCanvas(cv));
  tex.colorSpace = THREE.SRGBColorSpace;
  const mat = new THREE.MeshBasicMaterial({ map: tex, transparent: true, alphaTest: 0.08, depthWrite: false, side: THREE.DoubleSide });
  const m = addPlane(THREE, g, lot, rFace, dFace, hFace, 2.35, 2.12, mat, tiltX);
  m.renderOrder = 6;
  return { cv, ctx, tex, draw, idx, lastKey: '' };
}

/* ---------- Sculpted Detailed Figures (Zero Copyrighted IP, Zero Primitive Blobs!) ---------- */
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
  // Coal buttons & smiling eyes
  for (const bh of [1.05, 1.24, 1.40]) put(new THREE.SphereGeometry(0.045 * scale, 6, 5), 0, -0.39, bh, mats.dark);
  for (const er of [-0.09, 0.09]) put(new THREE.SphereGeometry(0.036 * scale, 6, 5), er, -0.25, 1.82, mats.dark);
  // Twig arms waving cheerfully
  put(new THREE.CylinderGeometry(0.03 * scale, 0.04 * scale, 0.72 * scale, 6), -0.52, -0.05, 1.36, mats.bark, 0.55, 0);
  put(new THREE.CylinderGeometry(0.03 * scale, 0.04 * scale, 0.72 * scale, 6), 0.52, -0.05, 1.36, mats.bark, -0.55, 0);
  // Red scarf + fluttering tail + carrot nose
  put(new THREE.TorusGeometry(0.27 * scale, 0.065 * scale, 7, 14), 0, 0, 1.50, mats.redGlow, Math.PI / 2, 0);
  put(new THREE.BoxGeometry(0.08 * scale, 0.42 * scale, 0.14 * scale), 0.18, -0.28, 1.30, mats.redGlow);
  put(new THREE.ConeGeometry(0.055 * scale, 0.28 * scale, 7), 0, -0.32, 1.76, mats.orange, 0, Math.PI / 2);
  // Tall black top hat with red ribbon band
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
  // Sculpted body + red festive saddle + legs
  put(new THREE.CylinderGeometry(0.28 * scale, 0.30 * scale, 1.05 * scale, 10), 0, 0, 0.92, mats.reindeerTan, 0, Math.PI / 2);
  put(new THREE.SphereGeometry(0.29 * scale, 10, 8), 0, -0.48, 0.92, mats.reindeerTan);
  put(new THREE.SphereGeometry(0.28 * scale, 10, 8), 0, 0.48, 0.92, mats.reindeerTan);
  put(new THREE.BoxGeometry(0.55 * scale, 0.16 * scale, 0.62 * scale), 0, 0, 1.15, mats.redGlow); // saddle
  for (const [lr, ld] of [[-0.17, -0.36], [0.17, -0.36], [-0.17, 0.36], [0.17, 0.36]]) {
    put(new THREE.CylinderGeometry(0.055 * scale, 0.065 * scale, 0.78 * scale, 7), lr, ld, 0.40, mats.reindeerTan);
    put(new THREE.CylinderGeometry(0.07 * scale, 0.07 * scale, 0.10 * scale, 7), lr, ld, 0.05, mats.dark);
  }
  // Arched neck, head, red glowing nose, branching antlers
  put(new THREE.CylinderGeometry(0.12 * scale, 0.18 * scale, 0.65 * scale, 8), 0, -0.52, 1.32, mats.reindeerTan, 0, 0.32);
  put(new THREE.SphereGeometry(0.19 * scale, 10, 8), 0, -0.68, 1.66, mats.reindeerTan);
  put(new THREE.SphereGeometry(0.065 * scale, 8, 6), 0, -0.88, 1.64, mats.c9Red); // glowing red nose!
  for (const side of [-1, 1]) {
    put(new THREE.CylinderGeometry(0.025 * scale, 0.032 * scale, 0.48 * scale, 6), side * 0.16, -0.62, 1.98, mats.gold, -side * 0.35, 0);
    put(new THREE.CylinderGeometry(0.02 * scale, 0.024 * scale, 0.24 * scale, 5), side * 0.28, -0.66, 2.08, mats.gold, -side * 0.85, 0);
  }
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
  const rS = r - 0.55 * scale;
  put(new THREE.CylinderGeometry(0.14 * scale, 0.16 * scale, 0.45 * scale, 8), rS, -0.18, 0, 0.22, mats.dark);
  put(new THREE.CylinderGeometry(0.14 * scale, 0.16 * scale, 0.45 * scale, 8), rS, 0.18, 0, 0.22, mats.dark);
  put(new THREE.CylinderGeometry(0.38 * scale, 0.52 * scale, 1.12 * scale, 12), rS, 0, 0, 0.96, mats.redGlow);
  put(new THREE.CylinderGeometry(0.54 * scale, 0.54 * scale, 0.13 * scale, 12), rS, 0, 0, 0.44, mats.snowGlow);
  put(new THREE.CylinderGeometry(0.47 * scale, 0.47 * scale, 0.12 * scale, 12), rS, 0, 0, 0.90, mats.dark);
  put(new THREE.BoxGeometry(0.08 * scale, 0.16 * scale, 0.18 * scale), rS, 0, -0.47, 0.90, mats.gold);
  put(new THREE.CylinderGeometry(0.11 * scale, 0.12 * scale, 0.62 * scale, 8), rS, -0.48, -0.08, 1.18, mats.redGlow, 0.52, 0);
  put(new THREE.SphereGeometry(0.11 * scale, 8, 6), rS, -0.68, -0.12, 1.42, mats.snowGlow); // waving mitten!
  put(new THREE.SphereGeometry(0.28 * scale, 10, 8), rS, 0, 0, 1.72, mats.peach);
  put(new THREE.SphereGeometry(0.035 * scale, 6, 5), rS, -0.09, -0.25, 1.77, mats.dark); // Santa eyes & rosy nose
  put(new THREE.SphereGeometry(0.035 * scale, 6, 5), rS, 0.09, -0.25, 1.77, mats.dark);
  put(new THREE.SphereGeometry(0.042 * scale, 6, 5), rS, 0, -0.28, 1.71, mats.redGlow);
  put(new THREE.SphereGeometry(0.29 * scale, 10, 8), rS, 0, -0.15, 1.56, mats.snowGlow);
  put(new THREE.CylinderGeometry(0.30 * scale, 0.30 * scale, 0.11 * scale, 10), rS, 0, 0, 1.94, mats.snowGlow);
  put(new THREE.ConeGeometry(0.28 * scale, 0.55 * scale, 10), rS, 0, 0, 2.25, mats.redGlow);
  put(new THREE.SphereGeometry(0.09 * scale, 8, 6), rS, 0, 0, 2.54, mats.snowGlow);
  // Mrs. Claus (right, matching spadra.jpg bottom-right!)
  const rM = r + 0.55 * scale;
  put(new THREE.CylinderGeometry(0.28 * scale, 0.54 * scale, 1.38 * scale, 12), rM, 0, 0, 0.72, mats.redGlow);
  put(new THREE.CylinderGeometry(0.56 * scale, 0.56 * scale, 0.12 * scale, 12), rM, 0, 0, 0.10, mats.snowGlow);
  // Crisp curved white apron following the exact skirt cone taper (100% zero clipping from every angle!)
  put(new THREE.CylinderGeometry(0.32 * scale, 0.515 * scale, 0.86 * scale, 12, 1, true, -Math.PI / 2 - 0.58, 1.16), rM, 0, 0, 0.56, mats.snowGlow);
  put(new THREE.CylinderGeometry(0.09 * scale, 0.10 * scale, 0.52 * scale, 8), rM, 0.40, -0.08, 1.15, mats.redGlow, -0.45, 0);
  put(new THREE.SphereGeometry(0.09 * scale, 7, 6), rM, 0.56, -0.10, 1.36, mats.snowGlow); // waving hand!
  put(new THREE.SphereGeometry(0.25 * scale, 10, 8), rM, 0, 0, 1.62, mats.peach);
  put(new THREE.SphereGeometry(0.032 * scale, 6, 5), rM, -0.08, -0.23, 1.66, mats.dark); // Mrs. Claus eyes & smile
  put(new THREE.SphereGeometry(0.032 * scale, 6, 5), rM, 0.08, -0.23, 1.66, mats.dark);
  put(new THREE.SphereGeometry(0.036 * scale, 6, 5), rM, 0, -0.24, 1.56, mats.redGlow);
  put(new THREE.SphereGeometry(0.27 * scale, 10, 8), rM, 0, 0.08, 1.72, mats.snowGlow);
  put(new THREE.CylinderGeometry(0.26 * scale, 0.28 * scale, 0.10 * scale, 10), rM, 0, 0, 1.88, mats.snowGlow);
}

/* ---------- Giant Kid-Tall Glowing C9 Bulb Sculptures (1.45 m tall w/ Screw Threads & Colored Ground Pool!) ---------- */
function addGiantBulbSculpture(THREE, grp, g, lot, api, r, d, h0, colorHex, rgbStr, glowMat, mats, lights, poolMats) {
  // Metallic ribbed screw base (with 2 threaded rings!) + glossy teardrop bulb + glowing halo + colored ground pool!
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.20, 0.23, 0.32, 14), mats.chromeMetal);
  const pb = lot.p3(r, d, h0 + 0.16); base.position.set(pb[0], pb[1], pb[2]); grp.add(base);
  for (const th of [0.10, 0.22]) {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.225, 0.024, 6, 16), mats.darkFascia);
    const pr = lot.p3(r, d, h0 + th); ring.position.set(pr[0], pr[1], pr[2]); ring.rotation.x = Math.PI / 2; grp.add(ring);
  }
  const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.24, 0.10, 14), mats.darkPine);
  const pc = lot.p3(r, d, h0 + 0.36); collar.position.set(pc[0], pc[1], pc[2]); grp.add(collar);
  const pts = [
    new THREE.Vector2(0.22, 0.0), new THREE.Vector2(0.37, 0.22),
    new THREE.Vector2(0.41, 0.45), new THREE.Vector2(0.32, 0.74),
    new THREE.Vector2(0.16, 0.96), new THREE.Vector2(0.0, 1.10),
  ];
  const bulb = new THREE.Mesh(new THREE.LatheGeometry(pts, 16), glowMat);
  const pBlb = lot.p3(r, d, h0 + 0.40); bulb.position.set(pBlb[0], pBlb[1], pBlb[2]); grp.add(bulb);
  // Colored additive light pool right around the bulb base (dims cleanly in daytime!)
  const poolTex = makeLightPoolTex(api, rgbStr);
  const poolMat = new THREE.MeshBasicMaterial({ map: poolTex, transparent: true, opacity: 0.75, blending: THREE.AdditiveBlending, depthWrite: false });
  poolMats.push({ mat: poolMat, nightOp: 0.75 });
  const pool = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 3.2), poolMat);
  const pp = lot.p3(r, d, h0 + 0.04); pool.position.set(pp[0], pp[1], pp[2]); pool.rotation.x = -Math.PI / 2; g.add(pool);
  lights.pushStatic(lot.p3(r, d, h0 + 0.88), colorHex, 1.38);
  lights.pushAnim(lot.p3(r, d, h0 + 1.16), 0xffffff, 'twinkle', r, h0, r * 0.9);
}

/* ---------- Sculpted Curved-Runner Photo-Op Sleigh (Zero Overlap, Walk-Up Showcase!) ---------- */
function addSculptedPhotoSleigh(THREE, g, lot, api, rC, dC, h0, yawOff, mats) {
  const sl = new THREE.Group();
  const p0 = lot.p3(rC, dC, h0);
  sl.position.set(p0[0], p0[1], p0[2]);
  sl.rotation.y = lot.rotY + yawOff;
  // Twin curved gold sleigh runners with curling front scroll tips!
  for (const sz of [-0.46, 0.46]) {
    const runnerPts = [
      new THREE.Vector3(-0.92, 0.44, sz),
      new THREE.Vector3(-0.78, 0.14, sz),
      new THREE.Vector3(-0.45, 0.05, sz),
      new THREE.Vector3(0.25, 0.05, sz),
      new THREE.Vector3(0.84, 0.08, sz),
      new THREE.Vector3(0.95, 0.24, sz),
    ];
    sl.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(runnerPts), 20, 0.032, 7, false), mats.gold));
    for (const sx of [-0.42, 0.38]) {
      const strut = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.028, 0.24, 6), mats.gold);
      strut.position.set(sx, 0.17, sz); sl.add(strut);
    }
  }
  // Crimson sleigh floor, curved front dashboard, scalloped sides & plush velvet seat!
  const floor = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.10, 0.96), mats.redDark);
  floor.position.set(0.02, 0.28, 0); sl.add(floor);
  for (const sz of [-0.46, 0.46]) {
    const side = new THREE.Mesh(new THREE.BoxGeometry(1.36, 0.46, 0.08), mats.redGlow);
    side.position.set(0.02, 0.54, sz); sl.add(side);
    const rail = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.06, 0.11), mats.gold);
    rail.position.set(0.02, 0.78, sz); sl.add(rail);
  }
  const dash = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.54, 0.98), mats.redGlow);
  dash.position.set(-0.66, 0.54, 0); dash.rotation.z = 0.28; sl.add(dash);
  const dashTrim = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 1.02, 8), mats.gold);
  dashTrim.rotation.x = Math.PI / 2; dashTrim.position.set(-0.74, 0.80, 0); sl.add(dashTrim);
  const back = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.84, 0.98), mats.redGlow);
  back.position.set(0.68, 0.72, 0); back.rotation.z = -0.18; sl.add(back);
  const backRoll = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 1.02, 8), mats.gold);
  backRoll.rotation.x = Math.PI / 2; backRoll.position.set(0.76, 1.13, 0); sl.add(backRoll);
  const seat = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.18, 0.86), mats.elfGreen);
  seat.position.set(0.28, 0.44, 0); sl.add(seat);
  // Gift box tucked on sleigh bench!
  const gift = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.26, 0.28), mats.bulbBlue);
  gift.position.set(0.24, 0.66, -0.22); sl.add(gift);
  const rib = new THREE.Mesh(new THREE.BoxGeometry(0.30, 0.28, 0.06), mats.gold);
  rib.position.set(0.24, 0.66, -0.22); sl.add(rib);
  g.add(sl);
}

/* ---------- Spiral Candy-Cane Walkway Arch (Real Walk-Under Tunnel Arch!) ---------- */
// Spans across the North Pole path (along d from dCenter-spanD to dCenter+spanD) at fixed rArch so multiple
// arches line up into a genuine walk-through candy-cane tunnel!
function addCandyCaneArch(THREE, g, lot, rArch, dCenter, hBase, spanD, heightH, stripeMat, lights) {
  const curvePts = [];
  const segs = 24;
  for (let i = 0; i <= segs; i++) {
    const t = i / segs;
    const ang = Math.PI * (1 - t);
    const dd = dCenter + Math.cos(ang) * spanD;
    const hh = hBase + Math.sin(ang) * heightH;
    const w = lot.p3(rArch, dd, hh);
    curvePts.push(new THREE.Vector3(w[0], w[1], w[2]));
    if (i % 2 === 0) {
      lights.pushAnim(lot.p3(rArch - 0.12, dd, hh), MULTI_PAL[i % MULTI_PAL.length], 'archChase', i, hh, i * 0.4 + rArch);
      lights.pushAnim(lot.p3(rArch + 0.12, dd, hh), 0xfff4cc, 'twinkle', i, hh, i * 0.3);
    }
  }
  const curve = new THREE.CatmullRomCurve3(curvePts);
  const tube = new THREE.Mesh(new THREE.TubeGeometry(curve, 24, 0.115, 8, false), stripeMat);
  g.add(tube);
}

/* ---------- Naturalistic Multi-Limb Branching Trees & Textured Palms ---------- */
function addBranchingShadeTree(THREE, grp, lot, r, d, hBase, H, rCrown, mats, lights, R, lowmem) {
  // Main trunk + 5 angled primary boughs + layered foliage canopy + dense wrapped lights + cascading curtains!
  const trkH = H * 0.48;
  const trk = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.48, trkH, 9), mats.bark);
  const pt = lot.p3(r, d, hBase + trkH * 0.5); trk.position.set(pt[0], pt[1], pt[2]); grp.add(trk);
  // Warm-white spiral trunk lights
  for (let h = 0.5; h < trkH; h += 0.24) {
    const a = h * 5.8, rad = 0.50 - (h / trkH) * 0.18;
    lights.pushStatic(lot.p3(r + Math.cos(a) * rad, d + Math.sin(a) * rad, hBase + h), 0xffe8a6, 1.0);
    lights.pushStatic(lot.p3(r - Math.cos(a) * rad, d - Math.sin(a) * rad, hBase + h + 0.1), 0xfff5cc, 0.95);
  }
  // 5 spreading skeletal limbs wrapped in warm lights + organic multi-puff naturalistic leaf canopy!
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
    // 5 smaller overlapping organic foliage puffs per limb (no giant marshmallow blobs!)
    for (let sub = 0; sub < 5; sub++) {
      const sa2 = ang + (sub - 2) * 0.45, dist = 0.65 + (sub % 3) * 0.52;
      const radPuff = 0.85 + ((li * 5 + sub) % 4) * 0.24;
      const fol = new THREE.Mesh(new THREE.DodecahedronGeometry(radPuff, 0), leafMats[(li + sub) % 3]);
      fol.position.set(p1[0] + Math.cos(sa2) * dist, p1[1] + (sub % 2 ? 0.55 : -0.15), p1[2] + Math.sin(sa2) * dist);
      fol.scale.set(1.18, 0.78, 1.12);
      grp.add(fol);
    }
  }
  // Upper feathered crown + cascading warm-white & vibrant multicolor light curtains draping the front canopy (spadra.jpg!)
  for (let topI = 0; topI < 7; topI++) {
    const a = (topI / 7) * Math.PI * 2;
    const rad = topI === 0 ? 1.5 : 1.05 + (topI % 3) * 0.22;
    const f = new THREE.Mesh(new THREE.DodecahedronGeometry(rad, 0), leafMats[topI % 3]);
    const pT = lot.p3(r + Math.cos(a) * (topI === 0 ? 0 : 1.8), d + Math.sin(a) * (topI === 0 ? 0 : 1.6), hBase + H * (topI === 0 ? 0.84 : 0.74));
    f.position.set(pT[0], pT[1], pT[2]); f.scale.set(1.2, 0.76, 1.1); grp.add(f);
  }
  // Vertical warm-white & multicolor fairy-light cascades draping off the front leafy edge!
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
  // Dense glowing wrap lights climbing the entire palm trunk!
  for (let h = 0.5; h < H - 0.6; h += 0.20) {
    const u = h / H, rad = (H > 12 ? 0.37 : 0.31) * (1 - u * 0.36), a = h * 7.2;
    const cx = r + leanR * u, cd = d + leanD * u;
    const col = wrapColors[Math.floor(h * 0.8) % wrapColors.length];
    lights.pushStatic(lot.p3(cx + Math.cos(a) * rad, cd + Math.sin(a) * rad, hBase + h), col, 1.05);
    lights.pushStatic(lot.p3(cx - Math.cos(a) * rad, cd - Math.sin(a) * rad, hBase + h + 0.08), col, 0.95);
  }
  // Golden dried palm skirt + multi-layered arching fan palm fronds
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

/* ---------- Walk-In North Pole Village Cottage Builder (Supports Facing Street or Facing Down Tunnel!) ---------- */
function addNorthPoleCottage(THREE, grp, g, lot, api, r, d, h0, W, D, H, wallHex, roofTrimHex, signTitle, signSub, bodyColStr, accentStr, yawOff = 0) {
  const wallMat = api.std(wallHex, 0.80);
  const roofMat = new THREE.MeshStandardMaterial({ color: 0xf6f8fc, emissive: 0x3b4a66, emissiveIntensity: 0.45, roughness: 0.65 });
  const trimMat = api.std(roofTrimHex, 0.65);
  const cotGrp = new THREE.Group();
  const pCenter = lot.p3(r, d, h0);
  cotGrp.position.set(pCenter[0], pCenter[1], pCenter[2]);
  cotGrp.rotation.y = lot.rotY + yawOff;
  const body = new THREE.Mesh(new THREE.BoxGeometry(D, H * 0.68, W), wallMat);
  body.position.y = H * 0.34; cotGrp.add(body);
  const rPeak = H, rEave = H * 0.62;
  const len = Math.hypot(W * 0.56, rPeak - rEave), tilt = Math.atan2(rPeak - rEave, W * 0.56);
  for (const sgn of [-1, 1]) {
    const slab = new THREE.Mesh(new THREE.BoxGeometry(D + 0.24, 0.11, len), roofMat);
    slab.position.set(0, (rEave + rPeak) * 0.5, sgn * W * 0.28);
    slab.rotation.x = sgn * tilt; cotGrp.add(slab);
  }
  const chim = new THREE.Mesh(new THREE.BoxGeometry(D * 0.2, H * 0.42, W * 0.16), trimMat);
  chim.position.set(D * 0.18, H * 0.86, W * 0.28); cotGrp.add(chim);
  const tex = api.canvasTex(256, 256, c => {
    c.clearRect(0, 0, 256, 256);
    c.fillStyle = bodyColStr;
    c.beginPath(); c.moveTo(14, 252); c.lineTo(14, 102); c.lineTo(128, 18); c.lineTo(242, 102); c.lineTo(242, 252); c.closePath(); c.fill();
    c.strokeStyle = '#ffffff'; c.lineWidth = 14; c.lineJoin = 'round';
    c.beginPath(); c.moveTo(12, 104); c.lineTo(128, 18); c.lineTo(244, 104); c.stroke();
    c.fillStyle = '#ffeef4'; c.fillRect(20, 114, 18, 134); c.fillRect(218, 114, 18, 134);
    c.fillStyle = '#ffe599';
    c.beginPath(); c.roundRect(102, 174, 52, 76, [26, 26, 0, 0]); c.fill();
    c.strokeStyle = accentStr; c.lineWidth = 5; c.stroke();
    for (const wx of [48, 168]) {
      c.fillStyle = '#fff0b8'; c.fillRect(wx, 178, 38, 42);
      c.strokeStyle = '#ffffff'; c.lineWidth = 4; c.strokeRect(wx, 178, 38, 42);
      c.beginPath(); c.moveTo(wx + 19, 178); c.lineTo(wx + 19, 220); c.moveTo(wx, 199); c.lineTo(wx + 38, 199); c.stroke();
    }
    c.fillStyle = '#fff9e6'; c.fillRect(42, 110, 172, 52);
    c.strokeStyle = accentStr; c.lineWidth = 4; c.strokeRect(42, 110, 172, 52);
    c.fillStyle = accentStr; c.font = 'bold 21px sans-serif'; c.textAlign = 'center';
    c.fillText(signTitle, 128, 132);
    c.font = 'bold 18px sans-serif';
    c.fillText(signSub, 128, 154);
  });
  const front = new THREE.Mesh(new THREE.PlaneGeometry(W * 1.04, H * 1.02), new THREE.MeshBasicMaterial({ map: tex, transparent: true, alphaTest: 0.1, side: THREE.DoubleSide }));
  front.position.set(-D * 0.5 - 0.03, H * 0.5, 0);
  front.rotation.y = -Math.PI / 2;
  cotGrp.add(front);
  g.add(cotGrp);
}

/* ---------- Animated G-Scale Model Christmas Train on Snowy Oval Track! ---------- */
function createModelTrain(THREE, grp, g, lot, api, rC, dC, hTable, rxLoop, rdLoop, mats, lights) {
  // Raised snowy wooden train table with festive red skirt, real 3D steel rails, ties, tunnel & NORTH POLE EXPRESS banner!
  grp.add(lotBox(THREE, lot, rC - rxLoop - 0.50, rC + rxLoop + 0.50, dC - rdLoop - 0.48, dC + rdLoop + 0.48, hTable - 0.58, hTable, mats.redDark));
  grp.add(lotBox(THREE, lot, rC - rxLoop - 0.54, rC + rxLoop + 0.54, dC - rdLoop - 0.52, dC + rdLoop + 0.52, hTable, hTable + 0.08, mats.snowGlow));
  // Curved steel dual-rail oval track + wooden ties!
  const nTies = 48;
  for (let i = 0; i < nTies; i++) {
    const a = (i / nTies) * Math.PI * 2;
    const rr = rC + Math.cos(a) * rxLoop, dd = dC + Math.sin(a) * rdLoop;
    const tie = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.03, 0.34), mats.bark);
    const pt = lot.p3(rr, dd, hTable + 0.095); tie.position.set(pt[0], pt[1], pt[2]);
    tie.rotation.y = lot.rotY - a; grp.add(tie);
    if (i % 2 === 0) lights.pushStatic(lot.p3(rC + Math.cos(a) * (rxLoop + 0.40), dC + Math.sin(a) * (rdLoop + 0.38), hTable + 0.14), i % 4 === 0 ? 0xffdd77 : 0xff3344, 0.95);
  }
  for (const rOff of [-0.11, 0.11]) {
    const railPts = [];
    for (let i = 0; i <= 48; i++) {
      const a = (i / 48) * Math.PI * 2;
      const w = lot.p3(rC + Math.cos(a) * (rxLoop + rOff), dC + Math.sin(a) * (rdLoop + rOff), hTable + 0.125);
      railPts.push(new THREE.Vector3(w[0], w[1], w[2]));
    }
    grp.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(railPts, true), 48, 0.018, 5, true), mats.chromeMetal));
  }
  // Snowy mountain tunnel arch + "NORTH POLE EXPRESS" mini station sign!
  const tun = new THREE.Mesh(new THREE.CylinderGeometry(0.56, 0.68, 1.25, 10, 1, false, 0, Math.PI), mats.snowGlow);
  const pTun = lot.p3(rC, dC + rdLoop, hTable + 0.08);
  tun.position.set(pTun[0], pTun[1], pTun[2]);
  tun.rotation.order = 'YXZ'; tun.rotation.y = lot.rotY; tun.rotation.z = Math.PI / 2;
  grp.add(tun);
  addPlane(THREE, g, lot, rC, dC - rdLoop - 0.50, hTable - 0.25, 1.9, 0.42,
    new THREE.MeshBasicMaterial({ map: api.labelTex('🚂 NORTH POLE EXPRESS', '#10244a', '#ffe588', 320, 72, 26), side: THREE.DoubleSide }));
  for (const [dr, dd, sc] of [[-0.78, -0.05, 0.95], [0.68, 0.12, 1.1], [0.0, -0.18, 0.85]]) {
    const pine = new THREE.Mesh(new THREE.ConeGeometry(0.26 * sc, 0.86 * sc, 7), mats.palmFrond);
    const pp = lot.p3(rC + dr, dC + dd, hTable + 0.08 + 0.43 * sc); pine.position.set(pp[0], pp[1], pp[2]); grp.add(pine);
    lights.pushStatic(lot.p3(rC + dr, dC + dd, hTable + 0.08 + 0.84 * sc), 0xffe484, 1.05);
  }

  // Animated G-Scale 4-Car Holiday Steam Train w/ Gold Wheels, Cowcatcher & Gift Cargo!
  const S = 1.55;
  const addWheels = (car, zPositions) => {
    for (const z of zPositions) for (const sx of [-0.145 * S, 0.145 * S]) {
      const wh = new THREE.Mesh(new THREE.CylinderGeometry(0.065 * S, 0.065 * S, 0.03 * S, 10), mats.dark);
      wh.rotation.z = Math.PI / 2; wh.position.set(sx, 0.07 * S, z * S); car.add(wh);
      const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.025 * S, 0.025 * S, 0.036 * S, 8), mats.gold);
      hub.rotation.z = Math.PI / 2; hub.position.set(sx, 0.07 * S, z * S); car.add(hub);
    }
  };
  const makeCar = (kind) => {
    const car = new THREE.Group();
    if (kind === 'loco') {
      const boiler = new THREE.Mesh(new THREE.CylinderGeometry(0.13 * S, 0.13 * S, 0.44 * S, 10), mats.redGlow);
      boiler.rotation.x = Math.PI / 2; boiler.position.set(0, 0.22 * S, 0.08 * S); car.add(boiler);
      const cow = new THREE.Mesh(new THREE.ConeGeometry(0.14 * S, 0.16 * S, 4), mats.gold);
      cow.rotation.x = Math.PI / 2; cow.rotation.y = Math.PI / 4; cow.position.set(0, 0.10 * S, 0.34 * S); car.add(cow);
      const cab = new THREE.Mesh(new THREE.BoxGeometry(0.28 * S, 0.30 * S, 0.22 * S), mats.redGlow);
      cab.position.set(0, 0.26 * S, -0.18 * S); car.add(cab);
      const roof = new THREE.Mesh(new THREE.BoxGeometry(0.32 * S, 0.04 * S, 0.26 * S), mats.gold);
      roof.position.set(0, 0.42 * S, -0.18 * S); car.add(roof);
      const stack = new THREE.Mesh(new THREE.CylinderGeometry(0.055 * S, 0.035 * S, 0.18 * S, 8), mats.dark);
      stack.position.set(0, 0.38 * S, 0.22 * S); car.add(stack);
      const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.068 * S, 8, 6), mats.starWarm);
      lamp.position.set(0, 0.24 * S, 0.31 * S); car.add(lamp);
      const steam = new THREE.Mesh(new THREE.SphereGeometry(0.10 * S, 7, 6), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.65 }));
      steam.position.set(0, 0.56 * S, 0.22 * S); car.add(steam);
      car.userData.steam = steam;
      addWheels(car, [-0.18, 0.04, 0.22]);
    } else if (kind === 'tender') {
      const body = new THREE.Mesh(new THREE.BoxGeometry(0.26 * S, 0.16 * S, 0.38 * S), mats.dark);
      body.position.set(0, 0.16 * S, 0); car.add(body);
      // Colorful wrapped gift cargo stacked in tender flatbed!
      const g1 = new THREE.Mesh(new THREE.BoxGeometry(0.14 * S, 0.14 * S, 0.14 * S), mats.bulbBlue); g1.position.set(-0.04 * S, 0.30 * S, 0.06 * S); car.add(g1);
      const g2 = new THREE.Mesh(new THREE.BoxGeometry(0.12 * S, 0.12 * S, 0.12 * S), mats.gold); g2.position.set(0.05 * S, 0.29 * S, -0.07 * S); car.add(g2);
      addWheels(car, [-0.12, 0.12]);
    } else if (kind === 'coach') {
      const body = new THREE.Mesh(new THREE.BoxGeometry(0.27 * S, 0.26 * S, 0.46 * S), mats.elfGreen);
      body.position.set(0, 0.21 * S, 0); car.add(body);
      const win = new THREE.Mesh(new THREE.BoxGeometry(0.285 * S, 0.11 * S, 0.34 * S), mats.warmWindow);
      win.position.set(0, 0.23 * S, 0); car.add(win);
      const roof = new THREE.Mesh(new THREE.BoxGeometry(0.30 * S, 0.05 * S, 0.48 * S), mats.snowGlow);
      roof.position.set(0, 0.36 * S, 0); car.add(roof);
      addWheels(car, [-0.15, 0.15]);
    } else {
      const body = new THREE.Mesh(new THREE.BoxGeometry(0.27 * S, 0.25 * S, 0.40 * S), mats.redGlow);
      body.position.set(0, 0.21 * S, 0); car.add(body);
      const cup = new THREE.Mesh(new THREE.BoxGeometry(0.20 * S, 0.12 * S, 0.16 * S), mats.gold);
      cup.position.set(0, 0.38 * S, 0); car.add(cup);
      const win = new THREE.Mesh(new THREE.BoxGeometry(0.285 * S, 0.10 * S, 0.24 * S), mats.warmWindow);
      win.position.set(0, 0.22 * S, 0); car.add(win);
      addWheels(car, [-0.13, 0.13]);
    }
    g.add(car);
    return car;
  };
  const cars = [
    { mesh: makeCar('loco'), off: 0.0 },
    { mesh: makeCar('tender'), off: -0.46 },
    { mesh: makeCar('coach'), off: -0.98 },
    { mesh: makeCar('caboose'), off: -1.50 },
  ];
  return { cars, lot, rC, dC, hY: hTable + 0.11, rxLoop, rdLoop };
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

  // Flagship Spadra-specific materials (reusing minimal set for fast bakeByMat!)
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
    reindeerTan: new THREE.MeshStandardMaterial({ color: 0xc68a52, emissive: 0x523114, emissiveIntensity: 0.48, roughness: 0.6 }),
    snowGlow: new THREE.MeshStandardMaterial({ color: 0xf6f9ff, emissive: 0x455878, emissiveIntensity: 0.50, roughness: 0.65 }),
    bulbRed: new THREE.MeshStandardMaterial({ color: 0xff2842, emissive: 0xcc1128, emissiveIntensity: 0.85, roughness: 0.22, metalness: 0.1 }),
    bulbBlue: new THREE.MeshStandardMaterial({ color: 0x2288ff, emissive: 0x1155dd, emissiveIntensity: 0.85, roughness: 0.22, metalness: 0.1 }),
    bulbGreen: new THREE.MeshStandardMaterial({ color: 0x1ee862, emissive: 0x0ea844, emissiveIntensity: 0.85, roughness: 0.22, metalness: 0.1 }),
    bulbYellow: new THREE.MeshStandardMaterial({ color: 0xffd62e, emissive: 0xcc9911, emissiveIntensity: 0.85, roughness: 0.22, metalness: 0.1 }),
    coreGold: new THREE.MeshBasicMaterial({ color: 0xffe49a, transparent: true, opacity: 0.24, side: THREE.DoubleSide, depthWrite: false }),
    coreBlue: new THREE.MeshBasicMaterial({ color: 0x88d8ff, transparent: true, opacity: 0.26, side: THREE.DoubleSide, depthWrite: false }),
    coreGreen: new THREE.MeshBasicMaterial({ color: 0x33ff88, transparent: true, opacity: 0.22, side: THREE.DoubleSide, depthWrite: false }),
    coreMulti: new THREE.MeshBasicMaterial({ color: 0xaa66ff, transparent: true, opacity: 0.20, side: THREE.DoubleSide, depthWrite: false }),
  };

  // Dedicated high-density Spadra light bank (2 draw calls: static + choreographed animated!)
  const sPos = [], sCol = [], aPos = [], aCol = [], aMeta = [];
  const tmpC = new THREE.Color();
  const skip = api.LOWMEM ? 0.55 : 1.0;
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
      // Subtle translucent inner glow cone + structural steel center mast!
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
  //    (Measured from Google Street View spadra_sv_front.jpg + 0.5 m LiDAR!)
  // =========================================================================
  // Solid house collision ONLY on the house wings (keeping the entire North Pole lawn & driveway 100% walkable!)
  addSolidBox(pk, lot, -11.6, -1.6, 16.0, 30.8, 5.2);
  addSolidBox(pk, lot, -1.6, 5.8, 14.8, 30.8, 7.0);

  // Sidewalk & curb strip along Spadra Lane (r = -14.5..+9.5, d = 4.2..5.6)
  grp.add(lotBox(THREE, lot, -14.5, 9.5, 4.2, 5.6, -0.9, 0.05, mats.concrete));
  // Painted "25022" curb address right on the driveway apron curb (spadra_sv_front.jpg!)
  addPlane(THREE, g, lot, 0.6, 4.18, 0.06, 0.82, 0.24, new THREE.MeshBasicMaterial({ map: api.labelTex('25022', '#dcd6ca', '#1e2228', 256, 80, 52), transparent: true, side: THREE.DoubleSide }));

  // Wide concrete driveway on RIGHT half (r = -1.5..+6.2, d = 5.2..15.0) — walkable flat deck!
  grp.add(lotBox(THREE, lot, -1.5, 6.2, 5.2, 15.0, -1.1, 0.07, mats.concrete));
  addWalkDeck(pk, lot, -1.5, 6.2, 5.0, 14.8, 0.08);
  // Subtle expansion joint lines on driveway
  for (const dJ of [8.2, 11.4]) grp.add(lotBox(THREE, lot, -1.45, 6.15, dJ - 0.02, dJ + 0.02, 0.065, 0.08, mats.stoneWall));

  // Local ground elevation helper (rel to lot.baseY) so left terraced wall & giant bulbs follow real Mission Viejo slope!
  const relG = (r, d) => api.packGround(pk, ...lot.pt(r, d)) - lot.baseY;

  // Stepped cream split-face concrete-block RETAINING WALL along left front yard (spadra_sv_front.jpg!)
  // Rises cleanly above the real sloping sidewalk ground from driveway edge (r=-1.6) to left yard (r=-12.6)
  const blockMat = new THREE.MeshStandardMaterial({ map: makeSplitBlockTex(api), roughness: 0.88 });
  const wallSteps = [
    [-4.6, -1.5, Math.max(0.55, relG(-3.0, 5.5) + 0.45)],
    [-8.4, -4.6, Math.max(0.95, relG(-6.5, 5.5) + 0.50)],
    [-12.6, -8.4, Math.max(1.38, relG(-10.5, 5.5) + 0.52)],
  ];
  for (const [ra, rb, hh] of wallSteps) {
    g.add(lotBox(THREE, lot, ra, rb, 5.35, 5.75, -0.8, hh, blockMat));
    grp.add(lotBox(THREE, lot, ra - 0.03, rb + 0.03, 5.30, 5.80, hh, hh + 0.07, mats.creamTrim));
  }
  const lawnH = Math.max(0.82, relG(-6.5, 10.5) + 0.14); // Clean flat terraced North Pole lawn clearing real NED terrain!
  g.add(lotBox(THREE, lot, -1.75, -1.45, 5.35, 9.2, -0.6, lawnH, blockMat));
  grp.add(lotBox(THREE, lot, -13.0, -1.5, 5.6, 16.2, -1.2, lawnH, mats.lawn));
  addWalkDeck(pk, lot, -12.8, -1.6, 5.6, 15.8, lawnH);
  // Two wide walkable stone steps from driveway (h=0.08) up onto terraced North Pole lawn (h=lawnH)!
  grp.add(lotBox(THREE, lot, -1.8, -1.0, 9.4, 12.6, 0.05, lawnH * 0.48, mats.pathStone));
  addWalkDeck(pk, lot, -1.8, -0.9, 9.4, 12.6, lawnH * 0.48);
  grp.add(lotBox(THREE, lot, -2.5, -1.7, 9.4, 12.6, 0.05, lawnH * 0.82, mats.pathStone));
  addWalkDeck(pk, lot, -2.5, -1.6, 9.4, 12.6, lawnH * 0.82);
  // Snowy paved North Pole walkway running right under the spiral candy-cane arch tunnel to Toy Factory!
  grp.add(lotBox(THREE, lot, -10.2, -1.8, 9.6, 12.2, lawnH - 0.02, lawnH + 0.04, mats.pathStone));
  // Side lawn strip right of driveway (r = +6.2..+9.5) + lush right-parkway shrubs (spadra_sv_front.jpg!)
  grp.add(lotBox(THREE, lot, 6.2, 9.5, 5.4, 15.5, -1.2, 0.06, mats.lawn));
  for (const [rs, ds, rad] of [[7.5, 8.8, 0.78], [8.5, 9.2, 0.68], [7.8, 12.2, 0.86], [8.7, 13.0, 0.74]]) {
    const sh = new THREE.Mesh(new THREE.DodecahedronGeometry(rad, 0), mats.leafMid);
    const pS = lot.p3(rs, ds, 0.06 + rad * 0.62); sh.position.set(pS[0], pS[1], pS[2]); sh.scale.set(1.25, 0.82, 1.15); grp.add(sh);
    for (let k = 0; k < 6; k++) {
      const a = (k / 6) * Math.PI * 2;
      lights.pushStatic(lot.p3(rs + Math.cos(a) * rad * 0.85, ds + Math.sin(a) * rad * 0.85, 0.06 + rad * 0.9), WARM_PAL[k % WARM_PAL.length], 0.95);
    }
  }

  // RADIANT GROUND LIGHT-WASH POOLS (makes lawn, driveway & asphalt visibly GLOW from 500,000 lights; dims in day!)
  const nightPools = [];
  const addLightPool = (r, d, h, size, rgbStr, op = 0.85) => {
    const tex = makeLightPoolTex(api, rgbStr);
    const mat = new THREE.MeshBasicMaterial({ map: tex, transparent: true, opacity: op, blending: THREE.AdditiveBlending, depthWrite: false });
    nightPools.push({ mat, nightOp: op });
    const m = new THREE.Mesh(new THREE.PlaneGeometry(size, size), mat);
    const p = lot.p3(r, d, h); m.position.set(p[0], p[1], p[2]);
    m.rotation.x = -Math.PI / 2; g.add(m);
  };
  addLightPool(1.8, 9.5, 0.10, 14.0, '255, 224, 150', 0.90);
  addLightPool(-5.8, 9.5, lawnH + 0.06, 13.0, '255, 210, 140', 0.82);
  addLightPool(-2.0, 2.2, 0.09, 16.0, '255, 215, 135', 0.52);

  // =========================================================================
  // 2. REAL 1966 SPLIT-LEVEL HOUSE ARCHITECTURE (Street View + 0.5 m LiDAR!)
  // =========================================================================
  const shingleMat = new THREE.MeshStandardMaterial({ map: makeShingleTex(api), roughness: 0.88 });
  const garageMat = new THREE.MeshStandardMaterial({ map: makeGarageDoorTex(api), roughness: 0.65 });

  // RIGHT MAIN 2-STORY WING (r = -1.5..+5.7, d = 14.8..30.2)
  // Ground floor white stucco garage shell (h = 0..2.80 m)
  grp.add(lotBox(THREE, lot, -1.5, 5.7, 14.8, 30.2, -1.2, 2.82, mats.whiteStucco));
  // Recessed wide white sectional 2-car garage door (r = -0.3..+4.8, h = 0.08..2.22 m — exact Street View!)
  addPlane(THREE, g, lot, 2.25, 14.76, 1.15, 5.1, 2.15, garageMat);
  // Crisp white garage trim & warm flanking coach lights
  grp.add(lotBox(THREE, lot, -0.42, 4.92, 14.68, 14.82, 2.22, 2.34, mats.creamTrim));
  grp.add(lotBox(THREE, lot, -0.45, -0.30, 14.68, 14.82, 0.06, 2.34, mats.creamTrim));
  grp.add(lotBox(THREE, lot, 4.80, 4.95, 14.68, 14.82, 0.06, 2.34, mats.creamTrim));

  // SIGNATURE STEEP DARK-SHINGLED MANSARD ROOF SKIRT OVER THE GARAGE (spadra_sv_front.jpg + spadra.jpg!)
  // Slopes steeply from d = 13.75 @ h = 2.72 m up to d = 15.65 @ h = 4.92 m!
  const mansard = lotSlopedSlab(THREE, lot, -1.8, 6.0, 13.75, 2.72, 15.65, 4.92, 0.24, shingleMat);
  g.add(mansard);
  // Crisp dark wood gutter fascia along front eave of mansard
  grp.add(lotBox(THREE, lot, -1.85, 6.05, 13.62, 13.80, 2.60, 2.80, mats.darkFascia));

  // OPEN COVERED 2ND-FLOOR BALCONY DECK & UPPER ROOF (h = 4.92..6.72 m per LiDAR 5.0..6.7 m!)
  // Recessed 2nd-floor back wall behind open covered balcony (d = 17.8..30.0)
  grp.add(lotBox(THREE, lot, -1.5, 5.7, 17.8, 30.0, 2.8, 6.65, mats.whiteStucco));
  // Balcony floor slab & dark slim posts supporting the upper roof overhang (exact match to spadra_sv_front.jpg!)
  grp.add(lotBox(THREE, lot, -1.7, 5.9, 15.5, 18.0, 4.85, 5.05, mats.darkRoof));
  for (const rPost of [-1.45, 0.9, 3.3, 5.65]) {
    grp.add(lotBox(THREE, lot, rPost - 0.07, rPost + 0.07, 15.55, 15.72, 4.95, 6.68, mats.darkFascia));
  }
  // Open balcony railing & sliding glass balcony door visible in daytime (matching spadra_sv_front.jpg!)
  grp.add(lotBox(THREE, lot, -1.45, 5.65, 15.55, 15.65, 5.75, 5.83, mats.darkFascia));
  for (let rBal = -1.2; rBal <= 5.4; rBal += 0.35) {
    grp.add(lotBox(THREE, lot, rBal - 0.02, rBal + 0.02, 15.57, 15.63, 4.95, 5.78, mats.darkFascia));
  }
  grp.add(lotBox(THREE, lot, 0.6, 3.8, 17.68, 17.82, 5.05, 6.45, mats.darkGlass));
  // Upper flat/low-pitched roof overhang (h = 6.65..6.92 m, d = 15.2..30.2) — holds Mega-Trees #3, #4, #5 & rooftop inflatables!
  grp.add(lotBox(THREE, lot, -1.9, 6.1, 15.2, 30.2, 6.62, 6.92, mats.darkRoof));
  // Translucent nighttime glowing light-curtain & glowing marquee lettering across open balcony (dims cleanly in daytime!)
  const galleryTex = api.canvasTex(512, 128, c => {
    c.clearRect(0, 0, 512, 128);
    const gr = c.createLinearGradient(0, 0, 0, 128);
    gr.addColorStop(0, 'rgba(255,250,235,0.74)'); gr.addColorStop(0.5, 'rgba(255,236,185,0.54)'); gr.addColorStop(1, 'rgba(255,220,145,0.40)');
    c.fillStyle = gr; c.fillRect(0, 0, 512, 128);
    c.strokeStyle = 'rgba(255,255,245,0.92)'; c.lineWidth = 3;
    for (let x = 6; x < 512; x += 10) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, 128); c.stroke(); }
    // Subtle glowing marquee lettering gleaming through the light curtain (echoing spadra.jpg!)
    c.fillStyle = 'rgba(255, 245, 200, 0.85)'; c.font = 'bold 42px Georgia, serif'; c.textAlign = 'center';
    c.fillText('MERRY CHRISTMAS', 256, 80);
  });
  const galleryMat = new THREE.MeshBasicMaterial({ map: galleryTex, transparent: true, opacity: 0.92, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
  addPlane(THREE, g, lot, 2.1, 15.46, 5.82, 7.6, 1.62, galleryMat);

  // LEFT 1-STORY MAIN LIVING WING (r = -11.5..-1.5, d = 16.0..30.2, LiDAR ridge = 5.1 m!)
  grp.add(lotBox(THREE, lot, -11.5, -1.5, 16.0, 30.2, -1.0, 3.15, mats.whiteStucco));
  // Warm mullioned living-room windows & recessed covered front entry door between the two wings (r = -2.4..-1.5)
  for (const [ra, rb] of [[-9.6, -6.6], [-5.2, -3.2]]) {
    grp.add(lotBox(THREE, lot, ra, rb, 15.88, 16.04, 1.15, 2.55, mats.warmWindow));
    grp.add(lotBox(THREE, lot, (ra + rb) * 0.5 - 0.04, (ra + rb) * 0.5 + 0.04, 15.84, 16.05, 1.15, 2.55, mats.creamTrim));
  }
  // Left wing sloped front roof (blanketed in dense warm-white lights as seen left of the mansard in spadra.jpg!)
  g.add(lotSlopedSlab(THREE, lot, -11.7, -1.5, 14.8, 2.95, 20.4, 4.95, 0.24, shingleMat));
  grp.add(lotBox(THREE, lot, -11.6, -1.5, 20.2, 30.2, 4.75, 5.10, mats.darkRoof));

  // =========================================================================
  // 3. "500,000 LIGHTS" WARM-WHITE ROOF BLANKET & 2 DUET SINGING FACE-TREES
  // =========================================================================
  // Subtle warm-gold bokeh light-blanket wash hugging BOTH roofs (fades to 0 in daytime so crisp shingles show!)
  const mansardGlowMat = new THREE.MeshBasicMaterial({
    map: makeWarmRoofBlanketTex(api, true), transparent: true, opacity: 0.82,
    blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide,
  });
  const leftRoofGlowMat = new THREE.MeshBasicMaterial({
    map: makeWarmRoofBlanketTex(api, false), transparent: true, opacity: 0.72,
    blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide,
  });
  nightPools.push({ mat: mansardGlowMat, nightOp: 0.82 }, { mat: leftRoofGlowMat, nightOp: 0.72 });
  // Sloped overlay planes flush 0.12 m above each roof slope
  {
    const mOverlay = addPlane(THREE, g, lot, 2.1, 14.52, 3.84, 7.65, 2.86, mansardGlowMat, -0.68);
    mOverlay.renderOrder = 3;
    const lOverlay = addPlane(THREE, g, lot, -6.6, 17.55, 4.08, 10.1, 5.85, leftRoofGlowMat, -1.19);
    lOverlay.renderOrder = 3;
  }

  // Ultra-dense warm-white fairy-light waterfall carpeting BOTH the steep garage mansard AND the left sloped roof!
  const stepR = api.LOWMEM ? 0.28 : 0.18;
  const stepU = api.LOWMEM ? 0.095 : 0.060;
  // Steep Mansard Roof Blanket (r = -1.7..+5.9, d = 13.7..15.6, h = 2.75..4.95)
  // Carve clean triangular cutouts right behind the 2 neon green singing face-trees so their glowing faces POP!
  for (let u = 0; u <= 1.001; u += stepU) {
    const d = 13.68 + u * 1.92;
    const h = 2.76 + u * 2.16;
    for (let r = -1.65; r <= 5.85; r += stepR) {
      const inFace = (u > 0.14 && u < 0.88) && (
        Math.abs(r - 0.15) < (0.98 * (1 - (u - 0.14) * 0.72)) ||
        Math.abs(r - 4.05) < (0.98 * (1 - (u - 0.14) * 0.72))
      );
      if (inFace) continue;
      const w = lot.p3(r + (R() - 0.5) * 0.12, d - 0.14, h + 0.06);
      const hex = WARM_PAL[(R() * WARM_PAL.length) | 0];
      if (R() < 0.28) lights.pushAnim(w, hex, 'twinkle', r, u, R() * 6.28);
      else lights.pushStatic(w, hex, 1.12);
    }
  }
  // Left Wing Roof Blanket (r = -11.4..-1.7, d = 14.8..19.8, h = 3.0..4.85)
  for (let u = 0; u <= 1.001; u += stepU * 1.35) {
    const d = 14.78 + u * 5.0;
    const h = 3.00 + u * 1.85;
    for (let r = -11.3; r <= -1.75; r += stepR * 1.2) {
      const w = lot.p3(r + (R() - 0.5) * 0.14, d - 0.06, h + 0.16);
      const hex = WARM_PAL[(R() * WARM_PAL.length) | 0];
      if (R() < 0.20) lights.pushAnim(w, hex, 'twinkle', r, u, R() * 6.28);
      else lights.pushStatic(w, hex, 1.0);
    }
  }
  // Glowing white curtain fairy lights shimmering across the upper covered balcony fascia (h = 5.0..6.65)
  for (let h = 5.05; h <= 6.62; h += 0.24) {
    for (let r = -1.6; r <= 5.8; r += 0.26) {
      lights.pushStatic(lot.p3(r, 15.38, h), R() < 0.16 ? 0xbbeeff : 0xfff6d8, 1.05);
    }
  }
  // Crisp multicolor C9 roofline border along upper balcony roof (h = 6.72) & mansard gutter (h = 2.66)
  lights.addLine(-1.85, 15.12, 6.72, 6.05, 15.12, 6.72, 0.32, i => MULTI_PAL[i % MULTI_PAL.length], 'roofChase');
  lights.addLine(-1.85, 13.55, 2.68, 6.05, 13.55, 2.68, 0.28, i => (i % 3 === 0 ? 0xff4466 : i % 3 === 1 ? 0x66ccff : 0xfff4c8), 'twinkle');
  lights.addLine(-11.6, 14.68, 2.95, -1.8, 14.68, 2.95, 0.34, i => (i % 2 === 0 ? 0xfff2c6 : 0xffd266));
  // Glowing white gutter icicles dripping off the mansard eave
  for (let r = -1.6; r <= 5.8; r += 0.42) {
    const drop = 0.26 + ((Math.abs(Math.round(r * 13)) % 4) * 0.08);
    lights.addLine(r, 13.54, 2.62, r, 13.54, 2.62 - drop, 0.14, 0xfff8e6);
  }

  // TWO HIGH-RES 512x512 DUET SINGING GREEN FACE-TREES ON THE STEEP MANSARD ROOF (exact spadra.jpg placement!)
  // Mansard slope angle = atan2(2.20, 1.90) ≈ 0.86 rad from horizontal -> tiltX ≈ -0.68 rad from vertical!
  const faceTrees = [
    createSingingFaceTree(THREE, g, lot, api, 0.15, 14.35, 3.92, -0.64, 0),
    createSingingFaceTree(THREE, g, lot, api, 4.05, 14.35, 3.92, -0.64, 1),
  ];

  // =========================================================================
  // 4. FIVE TOWERING ROOFTOP MEGA-TREES & SCULPTED ROOFTOP HOLIDAY FIGURES
  //    Exact spadra.jpg sequence left -> right (GUESS heights +-0.6 m from photo ratio):
  //      1. Emerald Green (r = -4.2, left roof)
  //      2. Multicolor Purple/Blue/Red/Green (r = -2.4, left roof)
  //      3. Towering Warm-Gold (r = +0.2, upper balcony roof)
  //      4. Icy-Blue & White topped w/ Layered 3D Glowing Gold Star (r = +2.35, center)
  //      5. Towering Warm-Gold (r = +4.45, right upper roof)
  // =========================================================================
  lights.addMegaTree(-4.35, 17.8, 4.95, 5.8, 1.38, 0.08, 20, 24, (s, k) => (k % 5 === 0 ? 0x88ffbb : 0x00ee66), 'megaGreen', mats.coreGreen);
  lights.addMegaTree(-2.50, 18.0, 5.00, 6.5, 1.28, 0.08, 22, 26, (s, k) => MULTI_PAL[(s + k) % MULTI_PAL.length], 'megaMulti', mats.coreMulti);
  lights.addMegaTree(0.15, 17.8, 6.85, 8.4, 1.72, 0.09, 26, 32, (s, k) => (k % 4 === 0 ? 0xfffbe0 : 0xffdc80), 'megaGold', mats.coreGold);
  lights.addMegaTree(2.35, 17.6, 6.85, 7.3, 1.82, 0.09, 26, 30, (s, k) => (s % 2 === 0 ? 0xd0f4ff : 0x55bbff), 'megaBlue', mats.coreBlue);
  lights.addMegaTree(4.55, 18.0, 6.85, 8.7, 1.78, 0.09, 26, 32, (s, k) => (k % 3 === 0 ? 0xfff9da : 0xffd570), 'megaGold', mats.coreGold);

  // Crisp Glowing Outlined 5-Point Gold Star + Halo atop the Icy-Blue Center Mega-Tree (exact spadra.jpg star!)
  let starMesh = null, starMat = null;
  {
    const starTex = api.canvasTex(256, 256, c => {
      c.clearRect(0, 0, 256, 256);
      c.translate(128, 128);
      const trace = (radO, radI) => {
        c.beginPath();
        for (let i = 0; i < 10; i++) {
          const a = -Math.PI / 2 + (i * Math.PI) / 5;
          const r = i % 2 === 0 ? radO : radI;
          if (i === 0) c.moveTo(Math.cos(a) * r, Math.sin(a) * r);
          else c.lineTo(Math.cos(a) * r, Math.sin(a) * r);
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

  // Sculpted Rooftop Holiday Figures lining the upper balcony roof edge (h = 6.88, d = 16.0 — exact spadra.jpg!)
  addSculptedReindeer(THREE, grp, lot, -0.95, 16.0, 6.88, 0.82, mats);
  addSculptedSnowman(THREE, grp, lot, 0.15, 16.0, 6.88, 0.78, mats);
  // Sculpted joyful glowing icy-blue winter bear waving BOTH paws wide (matching spadra.jpg center silhouette, IP-safe!)
  {
    const putB = (geo, dr, dd, dh, mat, rx = 0, rz = 0) => {
      const m = new THREE.Mesh(geo, mat); const p = lot.p3(1.25 + dr, 16.0 + dd, 6.88 + dh);
      m.position.set(p[0], p[1], p[2]); m.rotation.order = 'YXZ'; m.rotation.y = lot.rotY; m.rotation.x = rx; m.rotation.z = rz; grp.add(m);
    };
    putB(new THREE.SphereGeometry(0.55, 12, 10), 0, 0, 0.54, mats.iceBlueGlow);
    putB(new THREE.SphereGeometry(0.36, 10, 8), 0, -0.24, 0.52, mats.snowGlow); // cozy snow belly!
    putB(new THREE.SphereGeometry(0.42, 12, 10), 0, 0, 1.24, mats.iceBlueGlow);
    putB(new THREE.SphereGeometry(0.14, 8, 6), -0.34, 0, 1.56, mats.iceBlueGlow);
    putB(new THREE.SphereGeometry(0.14, 8, 6), 0.34, 0, 1.56, mats.iceBlueGlow);
    // Smooth rounded shoulders + outstretched cheerful arms raised up-and-out with round winter paws!
    putB(new THREE.SphereGeometry(0.19, 8, 6), -0.44, -0.05, 0.98, mats.iceBlueGlow);
    putB(new THREE.SphereGeometry(0.19, 8, 6), 0.44, -0.05, 0.98, mats.iceBlueGlow);
    putB(new THREE.CylinderGeometry(0.14, 0.17, 0.68, 8), -0.66, -0.08, 1.15, mats.iceBlueGlow, 1.05, 0);
    putB(new THREE.SphereGeometry(0.20, 8, 6), -0.96, -0.10, 1.32, mats.iceBlueGlow);
    putB(new THREE.CylinderGeometry(0.14, 0.17, 0.68, 8), 0.66, -0.08, 1.15, mats.iceBlueGlow, -1.05, 0);
    putB(new THREE.SphereGeometry(0.20, 8, 6), 0.96, -0.10, 1.32, mats.iceBlueGlow);
    // Expressive eyes, nose & cozy red scarf
    putB(new THREE.SphereGeometry(0.06, 6, 5), -0.14, -0.38, 1.30, mats.snowGlow);
    putB(new THREE.SphereGeometry(0.06, 6, 5), 0.14, -0.38, 1.30, mats.snowGlow);
    putB(new THREE.SphereGeometry(0.04, 6, 5), 0, -0.42, 1.18, mats.dark);
    putB(new THREE.TorusGeometry(0.32, 0.075, 7, 14), 0, 0, 0.96, mats.redGlow, Math.PI / 2, 0);
  }
  // Cute glowing emerald rooftop mini-tree between center blue mega-tree and right reindeer (exact spadra.jpg!)
  {
    const rt = new THREE.Mesh(new THREE.ConeGeometry(0.38, 1.18, 9), mats.elfGreen);
    const pRt = lot.p3(3.05, 16.0, 6.88 + 0.59); rt.position.set(pRt[0], pRt[1], pRt[2]); grp.add(rt);
    lights.pushStatic(lot.p3(3.05, 16.0, 6.88 + 1.22), 0xffee88, 1.25);
  }
  addSculptedReindeer(THREE, grp, lot, 3.85, 16.0, 6.88, 0.85, mats);
  // Festive red/gold rooftop Santa sleigh w/ Santa waving on far right upper ledge
  grp.add(lotBox(THREE, lot, 4.65, 5.65, 15.6, 16.5, 6.88, 7.62, mats.redGlow));
  grp.add(lotBox(THREE, lot, 4.60, 5.70, 15.55, 16.55, 7.60, 7.74, mats.gold));
  addSantaAndMrsClaus(THREE, grp, lot, 5.15, 16.0, 7.25, 0.45, mats);

  // =========================================================================
  // 5. WALK-IN NORTH POLE VILLAGE, SPIRAL CANDY-CANE ARCH TUNNEL, GIANT CURB BULBS,
  //    ANIMATED MODEL TRAIN & REAL "CHRISTMAS ON SPADRA" SIGNBOARD!
  // =========================================================================
  // A) GIANT GLOWING CHRISTMAS BULB SCULPTURES ALONG THE FRONT (with ribbed screw bases & colored ground light pools!)
  const giantBulbs = [
    [-11.4, 6.0, Math.max(lawnH, relG(-11.4, 6.0)), 0xff2842, '255, 50, 75', mats.bulbRed],
    [-9.6, 6.0, Math.max(lawnH, relG(-9.6, 6.0)), 0x2288ff, '40, 145, 255', mats.bulbBlue],
    [-8.3, 6.0, Math.max(lawnH, relG(-8.3, 6.0)), 0x1ee862, '40, 235, 110', mats.bulbGreen],
    [-4.1, 6.0, Math.max(lawnH, relG(-4.1, 6.0)), 0xffd62e, '255, 215, 55', mats.bulbYellow],
    [-2.8, 6.0, Math.max(lawnH, relG(-2.8, 6.0)), 0xff2842, '255, 50, 75', mats.bulbRed],
    [6.6, 6.4, 0.06, 0x2288ff, '40, 145, 255', mats.bulbBlue],
    [8.0, 6.4, 0.06, 0x1ee862, '40, 235, 110', mats.bulbGreen],
  ];
  for (const [rB, dB, hB, hex, rgbStr, bMat] of giantBulbs) {
    addGiantBulbSculpture(THREE, grp, g, lot, api, rB, dB, hB, hex, rgbStr, bMat, mats, lights, nightPools);
  }

  // B) REAL WALK-UNDER SPIRAL CANDY-CANE ARCH TUNNEL + GLOWING OVERHEAD GARLANDS + MINIATURE LAMPPOSTS!
  const candyMat = new THREE.MeshStandardMaterial({ map: makeCandyStripeTex(api), emissive: 0x3a1218, emissiveIntensity: 0.5, roughness: 0.38 });
  const archRs = [-2.4, -4.1, -5.8, -7.5];
  for (let ai = 0; ai < archRs.length; ai++) {
    const rArch = archRs[ai];
    addCandyCaneArch(THREE, g, lot, rArch, 10.9, lawnH, 1.55, 2.75, candyMat, lights);
    // Warm miniature Victorian North Pole lamppost lining the walkway beside each arch!
    const lpPost = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.06, 1.55, 7), mats.darkFascia);
    const pLp = lot.p3(rArch, 12.6, lawnH + 0.77); lpPost.position.set(pLp[0], pLp[1], pLp[2]); grp.add(lpPost);
    const lpGlow = new THREE.Mesh(new THREE.SphereGeometry(0.14, 8, 6), mats.starWarm);
    const pLg = lot.p3(rArch, 12.6, lawnH + 1.62); lpGlow.position.set(pLg[0], pLg[1], pLg[2]); grp.add(lpGlow);
    lights.pushStatic(pLg, 0xffe49a, 1.15);
    // Overhead draped fairy-light garlands connecting adjacent candy-cane arches into a glittering walk-through canopy!
    if (ai < archRs.length - 1) {
      const rNext = archRs[ai + 1];
      for (const [dOff, hOff] of [[0, 2.72], [-0.95, 2.18], [0.95, 2.18]]) {
        for (let k = 1; k <= 5; k++) {
          const u = k / 6, sag = 0.24 * Math.sin(u * Math.PI);
          lights.pushAnim(lot.p3(rArch + (rNext - rArch) * u, 10.9 + dOff, lawnH + hOff - sag),
            k % 2 === 0 ? 0xfff4cc : MULTI_PAL[(ai + k) % MULTI_PAL.length], 'twinkle', u, hOff, ai + k * 0.5);
        }
      }
    }
  }
  // Low snow-dusted white wooden picket fence framing the North Pole walkway & cottages!
  for (let rf = -9.6; rf <= -2.4; rf += 0.42) {
    grp.add(lotBox(THREE, lot, rf - 0.03, rf + 0.03, 12.68, 12.74, lawnH, lawnH + 0.52, mats.creamTrim));
  }
  grp.add(lotBox(THREE, lot, -9.7, -2.3, 12.68, 12.74, lawnH + 0.36, lawnH + 0.42, mats.creamTrim));

  // C) WALK-IN MINIATURE NORTH POLE VILLAGE COTTAGES (spadra.jpg + Plantrip transcript!)
  addNorthPoleCottage(THREE, grp, g, lot, api, 2.15, 10.6, 0.08, 2.25, 1.65, 2.35, 0x9c4868, 0xd82848, "SANTA'S", 'WORKSHOP', '#9e476a', '#8c1434');
  addNorthPoleCottage(THREE, grp, g, lot, api, -7.8, 14.1, lawnH, 2.15, 1.55, 2.15, 0x225588, 0xc82838, 'NORTH POLE', 'POST OFFICE', '#1e4e7a', '#b71c1c');
  addNorthPoleCottage(THREE, grp, g, lot, api, -4.8, 14.1, lawnH, 2.05, 1.55, 2.05, 0x266b42, 0xc88a28, 'NORTH POLE', 'ELF BAKERY', '#24663e', '#a82222');
  // 4th Cottage: "TOY FACTORY" facing RIGHT DOWN the Candy-Cane Tunnel so walking through leads right to its glowing front door!
  addNorthPoleCottage(THREE, grp, g, lot, api, -10.4, 10.9, lawnH, 2.10, 1.50, 2.15, 0x8a2434, 0x1e6b3a, 'NORTH POLE', 'TOY FACTORY', '#8c2234', '#165a2e', Math.PI / 2);

  // D) ANIMATED G-SCALE MODEL CHRISTMAS TRAIN LOOP in clean open sightline of the North Pole Yard!
  const modelTrain = createModelTrain(THREE, grp, g, lot, api, -6.2, 7.8, lawnH + 0.58, 1.65, 1.05, mats, lights);

  // Festive Red "LETTERS TO SANTA" North Pole Mailbox + Glowing Wrapped Gift Stacks + Sculpted Photo-Op Sleigh!
  grp.add(lotBox(THREE, lot, 0.72, 1.02, 7.6, 7.9, 0.08, 0.92, mats.redGlow));
  grp.add(lotBox(THREE, lot, 0.68, 1.06, 7.56, 7.94, 0.92, 1.08, mats.gold));
  addPlane(THREE, g, lot, 0.87, 7.54, 0.62, 0.34, 0.24, new THREE.MeshBasicMaterial({ map: api.labelTex('SANTA MAIL', '#9c1428', '#fff5cc', 128, 80, 22), side: THREE.DoubleSide }));
  for (const [rg, dg, sz, bM, rM] of [[2.65, 8.6, 0.48, mats.redGlow, mats.gold], [3.08, 8.3, 0.38, mats.bulbBlue, mats.snowGlow], [1.22, 8.4, 0.44, mats.elfGreen, mats.gold]]) {
    grp.add(lotBox(THREE, lot, rg - sz * 0.5, rg + sz * 0.5, dg - sz * 0.5, dg + sz * 0.5, 0.08, 0.08 + sz, bM));
    grp.add(lotBox(THREE, lot, rg - sz * 0.52, rg + sz * 0.52, dg - sz * 0.1, dg + sz * 0.1, 0.08, 0.10 + sz, rM));
  }
  // Sculpted Curved-Runner Photo-Op Sleigh angled diagonally toward the street so visitors see its sweeping gold runners!
  addSculptedPhotoSleigh(THREE, g, lot, api, 5.45, 6.75, 0.08, -0.75, mats);
  lights.addLine(-1.35, 5.4, 0.16, -1.35, 13.8, 0.16, 0.55, i => (i % 2 === 0 ? 0xff2944 : 0xfff4cc));
  lights.addLine(6.05, 5.4, 0.16, 6.05, 13.8, 0.16, 0.55, i => (i % 2 === 0 ? 0xff2944 : 0xfff4cc));

  // E) DRIVEWAY FOREGROUND SHOWCASE (Exact left-to-right color rhythm of bottom of spadra.jpg!)
  // Glowing red "NORTH POLE" signpost w/ directional arrows
  addPlane(THREE, g, lot, -0.55, 8.6, 1.25, 1.25, 0.46, new THREE.MeshBasicMaterial({ map: api.labelTex('NORTH POLE', '#a41628', '#fff5cc', 256, 96, 36), transparent: true, side: THREE.DoubleSide }));
  grp.add(lotBox(THREE, lot, -0.60, -0.50, 8.62, 8.70, 0.06, 1.55, mats.whiteStucco));
  // Mini lit Christmas trees across the driveway front (blue, red, multi, emerald, blue — exact spadra.jpg!)
  for (const [rM, dM, hM, col] of [[-1.15, 9.6, 2.35, 0x2277ff], [0.45, 10.0, 2.20, 0xff2b44], [3.55, 10.4, 2.55, 0xffdd55], [4.75, 10.0, 2.25, 0x1ee862], [5.85, 9.6, 2.40, 0x2288ff]]) {
    const cone = new THREE.Mesh(new THREE.ConeGeometry(0.64, hM, 10), mats.palmFrond);
    const p = lot.p3(rM, dM, 0.08 + hM * 0.5); cone.position.set(p[0], p[1], p[2]); grp.add(cone);
    lights.addMegaTree(rM, dM, 0.14, hM, 0.70, 0.05, 10, 11, (s, k) => (col === 0xffdd55 ? MULTI_PAL[(s + k) % MULTI_PAL.length] : col), 'twinkle', null);
  }
  // Sculpted Santa & Mrs. Claus welcoming guests cleanly beside Santa's Workshop (spadra.jpg bottom-right!)
  addSantaAndMrsClaus(THREE, grp, lot, 3.85, 8.45, 0.08, 0.85, mats);

  // F) GLOWING SNOWFLAKES EVERYWHERE (mounted on eaves, yard posts & trees!)
  const flakeBlueMat = new THREE.MeshBasicMaterial({ map: makeSnowflakeTex(api, '#88e2ff'), transparent: true, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false });
  const flakeWarmMat = new THREE.MeshBasicMaterial({ map: makeSnowflakeTex(api, '#fff0b8'), transparent: true, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false });
  for (const [rf, df, hf, sz, mat] of [
    [-9.5, 9.2, 5.2, 1.15, flakeBlueMat], [-6.8, 9.0, 5.8, 1.05, flakeWarmMat],
    [-3.2, 14.5, 4.2, 1.10, flakeBlueMat], [-7.5, 14.5, 4.0, 1.15, flakeWarmMat],
    [-1.4, 15.2, 5.8, 0.95, flakeBlueMat], [5.6, 15.2, 5.8, 0.95, flakeBlueMat],
  ]) {
    addPlane(THREE, g, lot, rf, df, hf, sz, sz, mat);
  }

  // G) REAL "CHRISTMAS ON SPADRA" SIGNBOARD OUT FRONT (Andy Meier's real sign: 88.3 FM, 5:03–11:33 PM, Book & Bradley Roffer Foundation!)
  const spadraBoardTex = api.canvasTex(512, 320, c => {
    const gr = c.createLinearGradient(0, 0, 0, 320);
    gr.addColorStop(0, '#0f1c38'); gr.addColorStop(1, '#1a102b');
    c.fillStyle = gr; c.fillRect(0, 0, 512, 320);
    c.strokeStyle = '#ffd666'; c.lineWidth = 10; c.strokeRect(8, 8, 496, 304);
    c.fillStyle = '#ffe588'; c.font = 'bold 36px Georgia, serif'; c.textAlign = 'center';
    c.fillText('CHRISTMAS ON SPADRA', 256, 56);
    c.fillStyle = '#74f5b8'; c.font = 'bold 34px sans-serif';
    c.fillText('TUNE RADIO TO 88.3 FM', 256, 102);
    c.fillStyle = '#dceaff'; c.font = 'bold 20px sans-serif';
    c.fillText('Nightly 5:03 PM – 11:33 PM · Through Jan 6', 256, 138);
    // Stylized QR code panels + Bradley Roffer Foundation & Children's Book note!
    for (const [qx, lbl] of [[42, 'STORY BOOK'], [146, 'DONATE'], [250, 'INFO']]) {
      c.fillStyle = '#ffffff'; c.fillRect(qx, 156, 78, 78);
      c.fillStyle = '#111827';
      for (let py = 0; py < 7; py++) for (let px = 0; px < 7; px++) {
        if ((px * 3 + py * 5 + qx) % 2 === 0 || (px < 2 && py < 2) || (px > 4 && py < 2)) c.fillRect(qx + 6 + px * 9.5, 162 + py * 9.5, 7, 7);
      }
      c.fillStyle = '#ffd866'; c.font = 'bold 13px sans-serif'; c.fillText(lbl, qx + 39, 252);
    }
    c.fillStyle = '#fff5cc'; c.font = 'bold 18px sans-serif'; c.textAlign = 'left';
    c.fillText('Supporting the', 346, 185);
    c.fillStyle = '#88f0ff'; c.font = 'bold 20px sans-serif';
    c.fillText('Bradley Roffer', 346, 212);
    c.fillText('Foundation', 346, 236);
    c.fillStyle = '#ff99aa'; c.font = 'italic 16px Georgia, serif'; c.textAlign = 'center';
    c.fillText('25022 Spadra Lane · 2025 1st Place Winner', 256, 290);
  });
  addPlane(THREE, g, lot, -2.55, 5.22, 1.38, 1.85, 1.16, new THREE.MeshBasicMaterial({ map: spadraBoardTex, side: THREE.DoubleSide }));
  grp.add(lotBox(THREE, lot, -3.35, -3.25, 5.24, 5.34, 0.04, 1.45, mats.dark));
  grp.add(lotBox(THREE, lot, -1.85, -1.75, 5.24, 5.34, 0.04, 1.45, mats.dark));

  // =========================================================================
  // 6. REAL MEASURED TREES & MISSION VIEJO STREETLAMP (Street View + LiDAR!)
  // =========================================================================
  // 1. Towering 19.5 m Mexican Fan Palm on front-left (exact vertical warm-white trunk on left edge of spadra.jpg!)
  addDetailedFanPalm(THREE, grp, lot, -8.0, 7.2, 0.65, 19.2, [0xffe8a8, 0xfff5d4], 0xffe49a, mats, lights, R);
  // 2. Lush 11.4 m Broad-Leaf Deciduous Shade Tree draped in warm-white & multicolor lights (spadra_sv_front.jpg + spadra.jpg!)
  addBranchingShadeTree(THREE, grp, lot, -10.2, 10.6, 0.65, 11.4, 4.4, mats, lights, R, api.LOWMEM);
  // 3. Soaring 20–22 m Lush Continuous Multi-Branch Backdrop Evergreens behind the left wing (zero tier gaps!)
  const pineMats = [mats.darkPine, mats.leafCanopy, mats.leafMid];
  for (const [rc, dc, hc] of [[-7.6, 20.6, 21.5], [-4.4, 22.4, 19.2]]) {
    const trk = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.48, hc * 0.78, 7), mats.bark);
    const pt = lot.p3(rc, dc, hc * 0.39); trk.position.set(pt[0], pt[1], pt[2]); grp.add(trk);
    for (let tier = 0; tier < 11; tier++) {
      const u = tier / 10;
      const tierH = hc * (0.24 + u * 0.68);
      const spread = (1 - u * 0.72) * 2.35;
      // Central evergreen core puff + staggered outer bough puffs so silhouette is lush and continuous!
      const coreR = (1.35 - u * 0.62) + (tier % 2) * 0.14;
      const core = new THREE.Mesh(new THREE.DodecahedronGeometry(coreR, 0), pineMats[tier % 3]);
      const pC = lot.p3(rc, dc, tierH); core.position.set(pC[0], pC[1], pC[2]);
      core.scale.set(1.15, 1.05, 1.15); grp.add(core);
      if (tier < 10) {
        const nBough = 4;
        for (let b = 0; b < nBough; b++) {
          const a = (b / nBough) * Math.PI * 2 + tier * 0.92;
          const rad = (1.08 - u * 0.44) + ((tier + b) % 2) * 0.16;
          const puff = new THREE.Mesh(new THREE.DodecahedronGeometry(rad, 0), pineMats[(tier + b + 1) % 3]);
          const pP = lot.p3(rc + Math.cos(a) * spread * 0.56, dc + Math.sin(a) * spread * 0.56, tierH - 0.15);
          puff.position.set(pP[0], pP[1], pP[2]);
          puff.scale.set(1.22, 0.92, 1.18);
          grp.add(puff);
        }
      }
    }
  }
  // 4. Far-Right 7.0 m Fan Palm right beside the driveway (exact match to spadra_sv_front.jpg & spadra.jpg right edge!)
  addDetailedFanPalm(THREE, grp, lot, 6.75, 10.4, 0.05, 7.0, [0xff3344, 0x3388ff], 0x22ee66, mats, lights, R);
  // 5. Classic Mission Viejo concrete streetlamp on right curb (spadra_sv_right.jpg!)
  {
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.18, 7.2, 8), mats.concrete);
    const pP = lot.p3(8.6, 4.5, 3.6); pole.position.set(pP[0], pP[1], pP[2]); grp.add(pole);
    const arm = lotBox(THREE, lot, 8.5, 8.7, 3.2, 4.6, 7.1, 7.24, mats.concrete); grp.add(arm);
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.22, 8, 6), mats.starWarm);
    const pB = lot.p3(8.6, 3.25, 7.02); bulb.position.set(pB[0], pB[1], pB[2]); grp.add(bulb);
    lights.pushStatic(pB, 0xffe49c, 1.3);
  }

  // =========================================================================
  // 7. MULTI-LAYER DRIFTING SNOW MACHINE FLURRIES & WARM ACCENT LIGHTS
  // =========================================================================
  const snowTex = sharedMats.snowSprite;
  const nSnow = api.LOWMEM ? 180 : 360;
  const snowPos = new Float32Array(nSnow * 3);
  const snowMeta = [];
  for (let i = 0; i < nSnow; i++) {
    const r = -11.5 + Math.random() * 19.0, d = 4.8 + Math.random() * 11.2, h = Math.random() * 9.5;
    const w = lot.p3(r, d, h);
    snowPos[i * 3] = w[0]; snowPos[i * 3 + 1] = w[1]; snowPos[i * 3 + 2] = w[2];
    snowMeta.push({ r, d, h, vy: 0.65 + Math.random() * 0.75, drift: Math.random() * 6.28, amp: 0.25 + Math.random() * 0.35 });
  }
  const snowGeo = new THREE.BufferGeometry();
  snowGeo.setAttribute('position', new THREE.BufferAttribute(snowPos, 3));
  const snowPts = new THREE.Points(snowGeo, new THREE.PointsMaterial({
    map: snowTex, color: 0xf4f9ff, size: 0.28, transparent: true, opacity: 0.84,
    depthWrite: false, blending: THREE.AdditiveBlending,
  }));
  snowPts.frustumCulled = false; g.add(snowPts);

  // Two warm festive PointLights (driveway + North Pole lawn, auto-culled >110 m away)
  for (const [rl, dl, hl, col, inten] of [[2.0, 9.5, 4.6, 0xffe0a8, 2.8], [-5.8, 9.8, 3.8, 0xffd699, 2.2]]) {
    const pl = new THREE.PointLight(col, inten, 30, 1.45);
    const p = lot.p3(rl, dl, hl); pl.position.set(p[0], p[1], p[2]); g.add(pl);
    registerHouseLight(pl, lot.pt(rl, dl)[0], lot.pt(rl, dl)[1], inten);
  }

  // Bake all untextured solid geometry cleanly in ONE pass!
  g.add(api.bakeByMat(grp));

  // Add the 2 dedicated Spadra light clouds (static + choreographed animated!)
  let staticPts = null;
  if (sPos.length) {
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(sPos, 3));
    geo.setAttribute('color', new THREE.Float32BufferAttribute(sCol, 3));
    staticPts = new THREE.Points(geo, new THREE.PointsMaterial({
      map: glowTex, vertexColors: true, size: api.LOWMEM ? 0.42 : 0.38,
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
      map: glowTex, vertexColors: true, size: api.LOWMEM ? 0.48 : 0.44,
      sizeAttenuation: true, transparent: true, opacity: 0.98, depthWrite: false, blending: THREE.AdditiveBlending,
    }));
    animPts.frustumCulled = false; g.add(animPts);
  }

  const _c = { r: 0, g: 0, b: 0 };

  // Per-frame animation controller (choreographed 88.3 FM light show, duet singing trees, chugging model train, snow!)
  return {
    lot,
    modelTrain,
    step(dt, t, nightOn, pl) {
      // Only animate heavily when player is within 160 m of Spadra (saves CPU/GPU when visiting Stops 4–8!)
      if (pl?.x != null && Math.hypot(pl.x - lot.sx, pl.y - lot.sy) > 160) return;

      // Crisp Day / Blazing Night exposure switching so daytime architecture matches Google Street View cleanly!
      galleryMat.opacity = nightOn ? 0.92 : 0.04;
      if (staticPts) staticPts.material.opacity = nightOn ? 0.96 : 0.24;
      if (animPts) animPts.material.opacity = nightOn ? 0.98 : 0.28;
      mats.coreGold.opacity = nightOn ? 0.24 : 0.06;
      mats.coreBlue.opacity = nightOn ? 0.26 : 0.07;
      mats.coreGreen.opacity = nightOn ? 0.22 : 0.06;
      mats.coreMulti.opacity = nightOn ? 0.20 : 0.06;
      for (const np of nightPools) np.mat.opacity = nightOn ? np.nightOp : 0.0;
      if (starMat) starMat.opacity = nightOn ? 1.0 : 0.38;
      if (starMesh) { const sc = 1.0 + 0.055 * Math.sin(t * 3.6); starMesh.scale.set(sc, sc, 1); }
      flakeBlueMat.opacity = nightOn ? 0.96 : 0.22;
      flakeWarmMat.opacity = nightOn ? 0.96 : 0.22;
      // 1. Choreographed 88.3 FM light show across the 5 rooftop mega-trees, arches & twinkle points
      if (animPts && aMeta.length) {
        const colAttr = animPts.geometry.attributes.color;
        const arr = colAttr.array;
        const beat = 0.82 + 0.18 * Math.sin(t * 6.28); // ~120 BPM musical shimmer
        for (let i = 0; i < aMeta.length; i++) {
          const m = aMeta[i];
          let r = m.br, g2 = m.bg, b = m.bb;
          if (m.kind === 'twinkle') {
            const tw = 0.72 + 0.28 * Math.sin(t * 4.8 + m.phase);
            r *= tw; g2 *= tw; b *= tw;
          } else if (m.kind === 'megaGold') {
            // Upward sparkling golden wave climbing the two towering warm-gold mega-trees!
            const wave = 0.74 + 0.26 * Math.sin(m.u * 10.0 - t * 4.5 + m.v);
            r *= wave * beat; g2 *= wave * beat; b *= wave * beat;
          } else if (m.kind === 'megaBlue') {
            // Crystalline icy-blue downward snow-sparkle cascade!
            const wave = 0.72 + 0.28 * Math.sin(m.u * 12.0 + t * 5.2 + m.phase);
            r *= wave; g2 *= wave; b *= wave;
          } else if (m.kind === 'megaGreen') {
            const wave = 0.75 + 0.25 * Math.sin(m.u * 9.0 - t * 4.0 + m.phase);
            r *= wave; g2 *= wave; b *= wave;
          } else if (m.kind === 'megaMulti') {
            hslToRgb(m.u * 0.75 - t * 0.24 + m.v * 0.14, 0.94, 0.56, _c);
            r = _c.r * beat; g2 = _c.g * beat; b = _c.b * beat;
          } else if (m.kind === 'archChase' || m.kind === 'roofChase') {
            const ch = 0.62 + 0.38 * Math.sin(t * 6.0 - m.phase * 2.2);
            r *= ch; g2 *= ch; b *= ch;
          }
          arr[i * 3] = r; arr[i * 3 + 1] = g2; arr[i * 3 + 2] = b;
        }
        colAttr.needsUpdate = true;
      }

      // 2. Duet choreography for the 2 Singing Green Face-Trees!
      const phrase = Math.floor(t / 4.0) % 3; // 0 = left sings lead, 1 = right sings lead, 2 = duet!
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

      // 3. Chugging Animated Model Christmas Train smoothly orbiting the North Pole oval track!
      const tr = modelTrain;
      const baseAng = t * 0.72;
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
          st.position.y = 0.46 + u * 0.42;
          st.scale.setScalar(0.55 + u * 1.15);
          st.material.opacity = 0.65 * (1 - u);
        }
      }

      // 4. Drifting Mission Viejo snow machine flurries!
      for (let i = 0; i < snowMeta.length; i++) {
        const m = snowMeta[i];
        m.h -= m.vy * dt;
        m.r += Math.sin(t * 1.3 + m.drift) * m.amp * dt;
        if (m.h < 0.08) {
          m.h = 9.2 + Math.random() * 0.6;
          m.r = -11.5 + Math.random() * 19.0;
          m.d = 4.8 + Math.random() * 11.2;
        }
        const w = lot.p3(m.r, m.d, m.h);
        snowPos[i * 3] = w[0]; snowPos[i * 3 + 1] = w[1]; snowPos[i * 3 + 2] = w[2];
      }
      snowGeo.attributes.position.needsUpdate = true;
    },
  };
}
