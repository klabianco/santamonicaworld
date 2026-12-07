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

function addWalkDeck(pk, lot, r0, r1, d0, d1, hRelOrFn) {
  const poly = [lot.pt(r0, d0), lot.pt(r1, d0), lot.pt(r1, d1), lot.pt(r0, d1)];
  (pk.decks || (pk.decks = [])).push({ p: poly, h: typeof hRelOrFn === 'function' ? hRelOrFn : lot.baseY + hRelOrFn });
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
    gr.addColorStop(0, '#c87862'); gr.addColorStop(1, '#8c4234');
    c.fillStyle = gr; c.fillRect(0, 0, 512, 256);
    // Warm cabin vertical wood planking
    c.strokeStyle = 'rgba(255,225,180,0.28)'; c.lineWidth = 3;
    for (let x = 24; x < 512; x += 36) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, 256); c.stroke(); }
    // Brick fireplace chimney & warm hearth
    c.fillStyle = '#9a3c2c'; c.fillRect(190, 146, 152, 110);
    c.strokeStyle = 'rgba(240,210,180,0.35)'; c.lineWidth = 2;
    for (let by = 158; by < 256; by += 14) { c.beginPath(); c.moveTo(190, by); c.lineTo(342, by); c.stroke(); }
    // Lush evergreen wreath with red berries & bow over mantle
    c.strokeStyle = '#1d6e35'; c.lineWidth = 22;
    c.beginPath(); c.arc(266, 86, 44, 0, Math.PI * 2); c.stroke();
    c.strokeStyle = '#2ea24c'; c.lineWidth = 8;
    c.beginPath(); c.arc(266, 86, 44, 0, Math.PI * 2); c.stroke();
    c.fillStyle = '#e02234'; c.fillRect(250, 122, 32, 20);
    // Mantlepiece & 5 stockings
    c.fillStyle = '#f2eadc'; c.fillRect(166, 148, 200, 14);
    c.fillStyle = '#2c1610'; c.fillRect(204, 168, 124, 88);
    const fg = c.createRadialGradient(266, 238, 8, 266, 222, 58);
    fg.addColorStop(0, '#fff7be'); fg.addColorStop(0.5, '#ff8a24'); fg.addColorStop(1, 'rgba(180,30,10,0)');
    c.fillStyle = fg; c.fillRect(204, 168, 124, 88);
    for (const sx of [180, 212, 266, 320, 352]) {
      c.fillStyle = sx === 266 ? '#229644' : '#d92436'; c.fillRect(sx - 8, 162, 16, 30);
      c.fillStyle = '#ffffff'; c.fillRect(sx - 9, 158, 18, 7);
    }
    // Left cozy decorated Christmas tree + golden star + cheerful snowman & wrapped gifts (030756333_03.jpg!)
    for (const tx of [68, 446]) {
      c.fillStyle = '#18542a';
      c.beginPath(); c.moveTo(tx, 26); c.lineTo(tx + 48, 246); c.lineTo(tx - 48, 246); c.closePath(); c.fill();
      c.fillStyle = '#ffe566'; c.beginPath(); c.arc(tx, 24, 11, 0, Math.PI * 2); c.fill();
      for (let i = 0; i < 22; i++) {
        c.fillStyle = ['#ff3b4e', '#ffe044', '#44bbff', '#ffffff'][i % 4];
        c.beginPath(); c.arc(tx + ((i * 23) % 62) - 31, 50 + i * 8.5, 4.5, 0, Math.PI * 2); c.fill();
      }
    }
    c.fillStyle = '#f6f9ff'; c.beginPath(); c.arc(132, 216, 22, 0, Math.PI * 2); c.arc(132, 182, 16, 0, Math.PI * 2); c.fill();
    c.fillStyle = '#d92234'; c.fillRect(118, 194, 28, 6);
    c.fillStyle = '#181c22'; c.fillRect(120, 154, 24, 16); c.fillRect(114, 168, 36, 4);
    for (const [gx, gw, gh, col] of [[24, 34, 30, '#e53945'], [64, 30, 26, '#2288ee'], [366, 36, 32, '#22aa55'], [408, 32, 28, '#ffbb22']]) {
      c.fillStyle = col; c.fillRect(gx, 254 - gh, gw, gh);
      c.fillStyle = '#fff4c2'; c.fillRect(gx + gw * 0.42, 254 - gh, 6, gh); c.fillRect(gx, 254 - gh * 0.55, gw, 5);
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
    // Giant red-and-gold satin ribbon bow wrapping the door + upper-center decorative leaded-glass window! (025128474.MP.jpg!)
    c.fillStyle = '#d92232'; c.fillRect(114, 0, 28, 256); c.fillRect(0, 104, 256, 28);
    c.strokeStyle = '#ffd666'; c.lineWidth = 4;
    c.strokeRect(114, 0, 28, 256); c.strokeRect(0, 104, 256, 28);
    // Decorative leaded-glass upper door window glowing warmly!
    c.fillStyle = '#fff0cc'; c.fillRect(68, 26, 120, 62);
    c.strokeStyle = '#4a2a1c'; c.lineWidth = 4; c.strokeRect(68, 26, 120, 62);
    c.strokeStyle = '#9a7a5a'; c.lineWidth = 2;
    for (const gx of [98, 128, 158]) { c.beginPath(); c.moveTo(gx, 26); c.lineTo(gx, 88); c.stroke(); }
    c.beginPath(); c.moveTo(68, 57); c.lineTo(188, 57); c.stroke();
    c.fillStyle = '#e52838';
    c.beginPath(); c.ellipse(98, 118, 28, 16, -0.35, 0, Math.PI * 2); c.fill(); c.stroke();
    c.beginPath(); c.ellipse(158, 118, 28, 16, 0.35, 0, Math.PI * 2); c.fill(); c.stroke();
    c.beginPath(); c.arc(128, 118, 14, 0, Math.PI * 2); c.fill(); c.stroke();
  });
}

// Real green-and-gold tartan gift-wrapped RIGHT front door with big red satin ribbon bow! (024950362_07.jpg!)
function makeGreenPlaidTex(api) {
  return api.canvasTex(256, 256, c => {
    c.fillStyle = '#18502c'; c.fillRect(0, 0, 256, 256);
    c.strokeStyle = 'rgba(180, 32, 42, 0.58)'; c.lineWidth = 12;
    for (let i = -256; i < 512; i += 44) {
      c.beginPath(); c.moveTo(i, 0); c.lineTo(i + 256, 256); c.stroke();
      c.beginPath(); c.moveTo(i + 256, 0); c.lineTo(i, 256); c.stroke();
    }
    c.strokeStyle = 'rgba(248, 212, 102, 0.82)'; c.lineWidth = 4;
    for (let i = -256; i < 512; i += 44) {
      c.beginPath(); c.moveTo(i + 12, 0); c.lineTo(i + 268, 256); c.stroke();
      c.beginPath(); c.moveTo(i + 244, 0); c.lineTo(i - 12, 256); c.stroke();
    }
    c.fillStyle = '#d92232'; c.fillRect(114, 0, 28, 256); c.fillRect(0, 104, 256, 28);
    c.strokeStyle = '#ffd666'; c.lineWidth = 4;
    c.strokeRect(114, 0, 28, 256); c.strokeRect(0, 104, 256, 28);
    c.fillStyle = '#e52838';
    c.beginPath(); c.ellipse(98, 118, 28, 16, -0.35, 0, Math.PI * 2); c.fill(); c.stroke();
    c.beginPath(); c.ellipse(158, 118, 28, 16, 0.35, 0, Math.PI * 2); c.fill(); c.stroke();
    c.beginPath(); c.arc(128, 118, 14, 0, Math.PI * 2); c.fill(); c.stroke();
  });
}

// Vintage burlap "SANTA'S BAG OF COAL" yard blow-mold texture (PXL_20261129_024950362_07.jpg!)
function makeCoalSackTex(api) {
  return api.canvasTex(192, 256, c => {
    c.fillStyle = '#9c7852'; c.fillRect(0, 0, 192, 256);
    c.strokeStyle = 'rgba(65, 42, 22, 0.35)'; c.lineWidth = 3;
    for (let i = 0; i < 256; i += 14) { c.beginPath(); c.moveTo(0, i); c.lineTo(192, i); c.stroke(); }
    c.fillStyle = '#241812'; c.font = 'bold 24px Georgia, serif'; c.textAlign = 'center';
    c.fillText("SANTA'S", 96, 62);
    c.font = 'bold 18px sans-serif'; c.fillText('BAG OF', 96, 88);
    c.font = '900 42px Impact, sans-serif'; c.fillText('COAL', 96, 134);
    c.font = 'bold 20px sans-serif'; c.textAlign = 'left';
    c.fillText('☐  NICE', 36, 182);
    c.fillText('☑  NAUGHTY', 36, 214);
  });
}

// Star-cube lantern face texture for the 7 glowing lanterns along the left roofline (024950362_08.jpg!)
function makeStarCubeTex(api) {
  return api.canvasTex(128, 128, c => {
    c.fillStyle = '#d8ecff'; c.fillRect(0, 0, 128, 128);
    c.strokeStyle = '#88bcee'; c.lineWidth = 6; c.strokeRect(4, 4, 120, 120);
    c.translate(64, 66);
    c.fillStyle = '#ffffff'; c.shadowColor = '#74ccff'; c.shadowBlur = 12;
    c.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + (i * Math.PI) / 5, r = i % 2 === 0 ? 44 : 18;
      if (i === 0) c.moveTo(Math.cos(a) * r, Math.sin(a) * r); else c.lineTo(Math.cos(a) * r, Math.sin(a) * r);
    }
    c.closePath(); c.fill();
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
  const put = (geo, dr, dd, dh, mat, rx = 0, rz = 0) => {
    const m = new THREE.Mesh(geo, mat);
    const p = lot.p3(r + dr * scale, d + dd * scale, h0 + dh * scale);
    m.position.set(p[0], p[1], p[2]); m.rotation.order = 'YXZ'; m.rotation.y = lot.rotY; m.rotation.x = rx; m.rotation.z = rz; grp.add(m);
  };
  put(new THREE.BoxGeometry(0.42 * scale, 0.10 * scale, 0.46 * scale), 0, 0, 0.05, mats.gold); // pedestal
  put(new THREE.CylinderGeometry(0.10 * scale, 0.11 * scale, 0.52 * scale, 8), -0.11, 0, 0.34, mats.snowGlow);
  put(new THREE.CylinderGeometry(0.10 * scale, 0.11 * scale, 0.52 * scale, 8), 0.11, 0, 0.34, mats.snowGlow);
  put(new THREE.CylinderGeometry(0.11 * scale, 0.115 * scale, 0.18 * scale, 8), -0.11, 0, 0.18, mats.dark); // boots
  put(new THREE.CylinderGeometry(0.11 * scale, 0.115 * scale, 0.18 * scale, 8), 0.11, 0, 0.18, mats.dark);
  put(new THREE.CylinderGeometry(0.22 * scale, 0.24 * scale, 0.62 * scale, 10), 0, 0, 0.90, mats.redGlow); // tunic
  put(new THREE.BoxGeometry(0.08 * scale, 0.52 * scale, 0.10 * scale), 0, -0.22, 0.90, mats.gold); // braided placket
  put(new THREE.CylinderGeometry(0.245 * scale, 0.245 * scale, 0.08 * scale, 10), 0, 0, 0.72, mats.dark); // belt
  put(new THREE.BoxGeometry(0.06 * scale, 0.11 * scale, 0.12 * scale), 0, -0.24, 0.72, mats.gold); // buckle
  for (const s of [-1, 1]) {
    put(new THREE.SphereGeometry(0.085 * scale, 7, 6), s * 0.26, 0, 1.15, mats.gold); // gold epaulets
    put(new THREE.CylinderGeometry(0.065 * scale, 0.075 * scale, 0.48 * scale, 7), s * 0.28, 0, 0.90, mats.redGlow);
    put(new THREE.SphereGeometry(0.06 * scale, 6, 5), s * 0.28, -0.02, 0.64, mats.peach);
  }
  put(new THREE.SphereGeometry(0.19 * scale, 10, 8), 0, 0, 1.38, mats.peach);
  put(new THREE.SphereGeometry(0.028 * scale, 6, 5), -0.065, -0.17, 1.42, mats.dark); // eyes
  put(new THREE.SphereGeometry(0.028 * scale, 6, 5), 0.065, -0.17, 1.42, mats.dark);
  put(new THREE.BoxGeometry(0.05 * scale, 0.16 * scale, 0.18 * scale), 0, -0.17, 1.28, mats.snowGlow); // beard/mustache
  put(new THREE.CylinderGeometry(0.20 * scale, 0.19 * scale, 0.40 * scale, 10), 0, 0, 1.72, mats.dark); // tall shako
  put(new THREE.BoxGeometry(0.06 * scale, 0.08 * scale, 0.26 * scale), 0, -0.20, 1.62, mats.gold);
  put(new THREE.SphereGeometry(0.06 * scale, 7, 6), 0, -0.14, 1.94, mats.gold); // plume
}

function addBlowMoldCarolers(THREE, grp, lot, r, d, h0, scale, mats, robeMat = null) {
  const put = (geo, dr, dd, dh, mat) => {
    const m = new THREE.Mesh(geo, mat);
    const p = lot.p3(r + dr * scale, d + dd * scale, h0 + dh * scale);
    m.position.set(p[0], p[1], p[2]); m.rotation.y = lot.rotY; grp.add(m);
  };
  put(new THREE.CylinderGeometry(0.15 * scale, 0.26 * scale, 0.92 * scale, 10), 0, 0, 0.46, robeMat || mats.snowGlow);
  put(new THREE.CylinderGeometry(0.24 * scale, 0.22 * scale, 0.15 * scale, 10), 0, 0, 0.86, robeMat ? mats.snowGlow : mats.elfGreen);
  put(new THREE.BoxGeometry(0.06 * scale, 0.22 * scale, 0.26 * scale), 0, -0.22, 0.72, mats.redGlow); // songbook
  put(new THREE.BoxGeometry(0.07 * scale, 0.18 * scale, 0.20 * scale), 0, -0.23, 0.72, mats.creamTrim); // open pages
  put(new THREE.SphereGeometry(0.14 * scale, 8, 6), 0, 0, 1.06, mats.peach);
  put(new THREE.SphereGeometry(0.022 * scale, 5, 4), -0.045, -0.13, 1.09, mats.dark);
  put(new THREE.SphereGeometry(0.022 * scale, 5, 4), 0.045, -0.13, 1.09, mats.dark);
  put(new THREE.SphereGeometry(0.145 * scale, 8, 6), 0, 0.04, 1.11, mats.bark);
}

/* ---------- Detailed Multi-Tier Ruffled Lit Christmas Tree (Driveway & Yard!) ---------- */
function addRuffledLitTree(THREE, grp, lot, r, d, h0, H, rBot, colHex, mats, lights) {
  // 3 stacked overlapping ruffled evergreen tiers + star topper + wrapped presents at base!
  const trk = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.12, 0.34, 7), mats.bark);
  const pT = lot.p3(r, d, h0 + 0.17); trk.position.set(pT[0], pT[1], pT[2]); grp.add(trk);
  for (let tier = 0; tier < 3; tier++) {
    const u = tier / 3;
    const tH = H * (0.50 - tier * 0.07), tR = rBot * (1.0 - tier * 0.26);
    const cone = new THREE.Mesh(new THREE.ConeGeometry(tR, tH, 10), tier % 2 === 0 ? mats.darkPine : mats.leafCanopy);
    const p = lot.p3(r, d, h0 + 0.22 + H * (0.22 + u * 0.54)); cone.position.set(p[0], p[1], p[2]);
    cone.rotation.y = tier * 0.45; grp.add(cone);
  }
  const star = new THREE.Mesh(new THREE.OctahedronGeometry(0.15, 0), mats.starWarm);
  const pS = lot.p3(r, d, h0 + H + 0.16); star.position.set(pS[0], pS[1], pS[2]); grp.add(star);
  lights.pushStatic(pS, 0xfff5aa, 1.35);
  lights.addMegaTree(r, d, h0 + 0.22, H, rBot * 1.06, 0.06, 12, 13, (s, k) => (colHex === 0xffdd55 ? MULTI_PAL[(s + k) % MULTI_PAL.length] : colHex), 'twinkle', null);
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
  const bulb = new THREE.Mesh(new THREE.LatheGeometry(pts, 16), glowMat.clone());
  const pBlb = lot.p3(r, d, h0 + 0.42); bulb.position.set(pBlb[0], pBlb[1], pBlb[2]); g.add(bulb);
  const poolTex = makeLightPoolTex(api, rgbStr);
  const poolMat = new THREE.MeshBasicMaterial({ map: poolTex, transparent: true, opacity: 0.72, blending: THREE.AdditiveBlending, depthWrite: false });
  poolMats.push({ mat: poolMat, nightOp: 0.72 });
  const pool = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 2.6), poolMat);
  const pp = lot.p3(r, d, h0 + 0.03); pool.position.set(pp[0], pp[1], pp[2]); pool.rotation.x = -Math.PI / 2; g.add(pool);
  lights.pushStatic(lot.p3(r, d, h0 + 0.84), colorHex, 1.35);
  lights.pushAnim(lot.p3(r, d, h0 + 1.10), 0xffffff, 'twinkle', r, h0, r * 1.1);
  return { bulb, pool, r, d, h0, colorHex, pt: lot.pt(r, d) };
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

  // Shimmering silver-gold tinsel & warm-white icicle fringe lights cascading around the white table skirt! (025030463_01.jpg!)
  for (let i = 0; i < 42; i++) {
    const a = (i / 42) * Math.PI * 2;
    const rr = rC + Math.cos(a) * (rxLoop + 0.43), dd = dC + Math.sin(a) * (rdLoop + 0.43);
    const drop = 0.24 + (i % 3) * 0.09;
    const fr = new THREE.Mesh(new THREE.BoxGeometry(0.018, drop, 0.045), i % 2 === 0 ? mats.chromeMetal : mats.snowGlow);
    const pf = lot.p3(rr, dd, hTable - drop * 0.5); fr.position.set(pf[0], pf[1], pf[2]); fr.rotation.y = lot.rotY - a; grp.add(fr);
    lights.addLine(rr, dd, hTable, rr, dd, hTable - drop, 0.14, 0xfff4cc, 'twinkle');
  }
  // Iconic far-left snowy pine mound + candy-cane pole + right-edge illuminated golden snow-globe dome! (025030463_01.jpg!)
  {
    const mnd = new THREE.Mesh(new THREE.DodecahedronGeometry(0.32, 0), mats.snowGlow);
    const pMd = lot.p3(rC - rxLoop - 0.30, dC - 0.42, hTable + 0.08); mnd.position.set(pMd[0], pMd[1], pMd[2]); mnd.scale.set(1.2, 0.55, 1.1); grp.add(mnd);
    for (const [dr, dd, sc] of [[-rxLoop - 0.36, -0.48, 0.72], [-rxLoop - 0.22, -0.32, 0.85], [-rxLoop - 0.42, -0.34, 0.65]]) {
      const pn = new THREE.Mesh(new THREE.ConeGeometry(0.10 * sc, 0.36 * sc, 7), mats.darkPine);
      const pp = lot.p3(rC + dr, dC + dd, hTable + 0.12 + 0.18 * sc); pn.position.set(pp[0], pp[1], pp[2]); grp.add(pn);
    }
    const cp = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.34, 7), mats.redGlow);
    const pCp = lot.p3(rC - rxLoop - 0.30, dC - 0.44, hTable + 0.28); cp.position.set(pCp[0], pCp[1], pCp[2]); grp.add(cp);
    const sgBase = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.16, 0.08, 12), mats.gold);
    const pSg = lot.p3(rC + rxLoop + 0.02, dC + 0.08, hTable + 0.12); sgBase.position.set(pSg[0], pSg[1], pSg[2]); grp.add(sgBase);
    const sgDome = new THREE.Mesh(new THREE.SphereGeometry(0.15, 12, 8), mats.starWarm);
    sgDome.position.set(pSg[0], pSg[1] + 0.14, pSg[2]); grp.add(sgDome);
    lights.pushStatic(lot.p3(rC + rxLoop + 0.02, dC + 0.08, hTable + 0.28), 0xffe488, 1.35);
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

  // Frozen oval ice-skating pond recessed on front-left inside the track WITH 2 animated tiny skaters! (025030463_02.jpg!)
  const pond = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.46, 0.03, 18), mats.icePond);
  const pPond = lot.p3(rC - 0.55, dC - 0.25, hTable + 0.085);
  pond.position.set(pPond[0], pPond[1], pPond[2]); pond.scale.set(0.85, 1, 1.25); grp.add(pond);
  const pondRim = new THREE.Mesh(new THREE.TorusGeometry(0.46, 0.045, 6, 20), mats.snowGlow);
  pondRim.position.set(pPond[0], pPond[1] + 0.01, pPond[2]); pondRim.rotation.x = Math.PI / 2; pondRim.scale.set(0.85, 1.25, 1); grp.add(pondRim);
  // Miniature village pond fencing, tiny park benches & arched wooden footbridge! (025030463_01.jpg!)
  for (let fi = 0; fi < 10; fi++) {
    const a = -0.35 + (fi / 9) * (Math.PI + 0.70);
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.014, 0.09, 5), mats.bark);
    const pp = lot.p3(rC - 0.55 + Math.cos(a) * 0.44, dC - 0.25 + Math.sin(a) * 0.36, hTable + 0.125);
    post.position.set(pp[0], pp[1], pp[2]); grp.add(post);
  }
  for (const [br, bd] of [[-0.55, -0.62], [-0.30, -0.58]]) {
    grp.add(lotBox(THREE, lot, rC + br - 0.07, rC + br + 0.07, dC + bd - 0.03, dC + bd + 0.03, hTable + 0.09, hTable + 0.14, mats.bark));
  }
  grp.add(lotBox(THREE, lot, rC - 0.72, rC - 0.38, dC + 0.02, dC + 0.12, hTable + 0.11, hTable + 0.15, mats.bark));
  const skaters = [];
  for (const [colM, phase] of [[mats.redGlow, 0], [mats.bulbBlue, Math.PI]]) {
    const sk = new THREE.Group();
    const bd = new THREE.Mesh(new THREE.ConeGeometry(0.042, 0.12, 7), colM); bd.position.y = 0.06; sk.add(bd);
    const hd = new THREE.Mesh(new THREE.SphereGeometry(0.03, 6, 5), mats.peach); hd.position.y = 0.135; sk.add(hd);
    g.add(sk); skaters.push({ mesh: sk, phase });
  }

  // 16 intricately detailed glowing Victorian/Alpine miniature village buildings + streetlamps + tiny holiday delivery bus!
  const miniHouses = [
    [-0.82, 0.18, 0.32, 0.30, 0.24, 0.30, mats.redGlow, true],
    [-0.42, 0.20, 0.36, 0.26, 0.22, 0.34, mats.reindeerTan, false],
    [-0.02, 0.26, 0.34, 0.32, 0.24, 0.34, mats.gold, true],
    [0.36, 0.22, 0.24, 0.24, 0.20, 0.30, mats.whiteStucco, false],
    [-0.98, -0.02, 0.08, 0.28, 0.22, 0.28, mats.whiteStucco, true],
    [-0.54, -0.04, 0.08, 0.26, 0.20, 0.26, mats.creamTrim, false],
    [-0.12, -0.08, 0.08, 0.28, 0.22, 0.30, mats.redGlow, true],
    [0.24, -0.06, 0.08, 0.24, 0.20, 0.28, mats.creamTrim, false],
    [0.52, 0.12, 0.08, 0.28, 0.24, 0.46, mats.creamTrim, true], // Alpine chapel w/ tall spire!
    [0.78, -0.06, 0.08, 0.24, 0.20, 0.28, mats.reindeerTan, false],
    [1.04, -0.22, 0.08, 0.26, 0.20, 0.26, mats.gold, true],
    [-1.10, -0.34, 0.08, 0.22, 0.18, 0.24, mats.creamTrim, false],
    [0.08, -0.38, 0.08, 0.26, 0.18, 0.24, mats.whiteStucco, false],
    [0.44, -0.34, 0.08, 0.24, 0.18, 0.24, mats.redGlow, true],
    [0.76, -0.36, 0.08, 0.22, 0.18, 0.22, mats.creamTrim, false],
    [-0.18, 0.42, 0.48, 0.22, 0.18, 0.24, mats.reindeerTan, false], // mountaintop chalet!
  ];
  for (const [dr, dd, dh, w, dep, h, wallMat, hasChim] of miniHouses) {
    grp.add(lotBox(THREE, lot, rC + dr - w * 0.5, rC + dr + w * 0.5, dC + dd - dep * 0.5, dC + dd + dep * 0.5, hTable + dh, hTable + dh + h * 0.72, wallMat));
    const rf = new THREE.Mesh(new THREE.ConeGeometry(Math.max(w, dep) * 0.80, h * 0.48, 4), mats.snowGlow);
    const pr = lot.p3(rC + dr, dC + dd, hTable + dh + h * 0.92);
    rf.position.set(pr[0], pr[1], pr[2]); rf.rotation.y = lot.rotY + Math.PI / 4; grp.add(rf);
    if (hasChim) grp.add(lotBox(THREE, lot, rC + dr + w * 0.15, rC + dr + w * 0.30, dC + dd - dep * 0.1, dC + dd + dep * 0.1, hTable + dh + h * 0.78, hTable + dh + h * 1.15, mats.redDark));
    // Warm glowing dollhouse double windows + arched door + stained-glass chapel cross!
    grp.add(lotBox(THREE, lot, rC + dr - w * 0.34, rC + dr - w * 0.08, dC + dd - dep * 0.52, dC + dd - dep * 0.46, hTable + dh + h * 0.22, hTable + dh + h * 0.48, mats.warmWindow));
    grp.add(lotBox(THREE, lot, rC + dr + w * 0.08, rC + dr + w * 0.34, dC + dd - dep * 0.52, dC + dd - dep * 0.46, hTable + dh + h * 0.22, hTable + dh + h * 0.48, mats.warmWindow));
    grp.add(lotBox(THREE, lot, rC + dr - w * 0.09, rC + dr + w * 0.09, dC + dd - dep * 0.53, dC + dd - dep * 0.46, hTable + dh + 0.01, hTable + dh + h * 0.30, mats.bark));
    if (h > 0.42) {
      const spire = new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.24, 6), mats.gold);
      const pSp = lot.p3(rC + dr, dC + dd, hTable + dh + h * 1.24); spire.position.set(pSp[0], pSp[1], pSp[2]); grp.add(spire);
      lights.pushStatic(lot.p3(rC + dr, dC + dd, hTable + dh + h * 1.36), 0xffe488, 1.15);
    }
    lights.pushStatic(lot.p3(rC + dr, dC + dd - dep * 0.56, hTable + dh + h * 0.35), 0xffdf88, 0.96);
  }
  // Tiny yellow holiday village bus + 6 bundled miniature villagers + 5 glowing streetlamps w/ strung micro-garland + 2-tier snowy pines! (025030463_01.jpg!)
  grp.add(lotBox(THREE, lot, rC + 0.18, rC + 0.40, dC - 0.22, dC - 0.10, hTable + 0.08, hTable + 0.21, mats.bulbYellow));
  grp.add(lotBox(THREE, lot, rC + 0.20, rC + 0.38, dC - 0.23, dC - 0.09, hTable + 0.14, hTable + 0.19, mats.warmWindow));
  const villagerCols = [mats.redGlow, mats.bulbBlue, mats.elfGreen, mats.gold, mats.redGlow, mats.snowGlow];
  for (const [vi, vr, vd] of [[0, 0.04, -0.34], [1, 0.12, -0.36], [2, 0.36, -0.32], [3, 0.44, -0.30], [4, -0.18, -0.26], [5, 0.62, -0.20]]) {
    const vb = new THREE.Mesh(new THREE.ConeGeometry(0.032, 0.10, 6), villagerCols[vi]);
    const pV = lot.p3(rC + vr, dC + vd, hTable + 0.13); vb.position.set(pV[0], pV[1], pV[2]); grp.add(vb);
    const vh = new THREE.Mesh(new THREE.SphereGeometry(0.022, 6, 5), mats.peach);
    vh.position.set(pV[0], pV[1] + 0.065, pV[2]); grp.add(vh);
  }
  const lampPts = [[-0.62, -0.44], [-0.14, -0.32], [0.28, -0.26], [0.64, -0.24], [-0.26, 0.08]];
  for (let li = 0; li < lampPts.length; li++) {
    const [dr, dd] = lampPts[li];
    const lp = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.016, 0.28, 5), mats.darkFascia);
    const pL = lot.p3(rC + dr, dC + dd, hTable + 0.22); lp.position.set(pL[0], pL[1], pL[2]); grp.add(lp);
    const gl = new THREE.Mesh(new THREE.SphereGeometry(0.032, 6, 5), mats.starWarm);
    const pG = lot.p3(rC + dr, dC + dd, hTable + 0.37); gl.position.set(pG[0], pG[1], pG[2]); grp.add(gl);
    lights.pushStatic(pG, 0xffe49a, 0.95);
    if (li < 3) {
      const [dr2, dd2] = lampPts[li + 1];
      lights.addLine(rC + dr, dC + dd, hTable + 0.34, rC + dr2, dC + dd2, hTable + 0.34, 0.16, 0xffe490);
    }
  }
  for (const [dr, dd, sc] of [
    [-0.92, -0.22, 0.85], [-0.22, -0.46, 0.78], [-0.68, -0.56, 0.68], [0.58, 0.34, 0.95], [0.85, 0.16, 0.85],
    [-0.74, 0.44, 0.80], [-0.14, 0.50, 0.72], [0.34, 0.46, 0.82], [-1.05, 0.20, 0.76], [0.98, 0.02, 0.74],
  ]) {
    const pine1 = new THREE.Mesh(new THREE.ConeGeometry(0.115 * sc, 0.24 * sc, 7), mats.darkPine);
    const pp1 = lot.p3(rC + dr, dC + dd, hTable + 0.08 + 0.12 * sc); pine1.position.set(pp1[0], pp1[1], pp1[2]); grp.add(pine1);
    const pine2 = new THREE.Mesh(new THREE.ConeGeometry(0.085 * sc, 0.22 * sc, 7), mats.leafMid);
    const pp2 = lot.p3(rC + dr, dC + dd, hTable + 0.08 + 0.26 * sc); pine2.position.set(pp2[0], pp2[1], pp2[2]); grp.add(pine2);
    const cap = new THREE.Mesh(new THREE.ConeGeometry(0.045 * sc, 0.08 * sc, 6), mats.snowGlow);
    cap.position.set(pp2[0], pp2[1] + 0.10 * sc, pp2[2]); grp.add(cap);
    lights.pushStatic(lot.p3(rC + dr, dC + dd, hTable + 0.08 + 0.38 * sc), 0xfff0aa, 0.88);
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
      const stackRim = new THREE.Mesh(new THREE.CylinderGeometry(0.048 * S, 0.042 * S, 0.03 * S, 8), mats.gold);
      stackRim.position.set(0, 0.37 * S, 0.17 * S); car.add(stackRim);
      const dome = new THREE.Mesh(new THREE.SphereGeometry(0.055 * S, 8, 6), mats.gold);
      dome.position.set(0, 0.27 * S, 0.02 * S); car.add(dome);
      const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.052 * S, 8, 6), mats.starWarm);
      lamp.position.set(0, 0.19 * S, 0.25 * S); car.add(lamp);
      const beam = new THREE.Mesh(new THREE.ConeGeometry(0.16 * S, 0.36 * S, 8, 1, true), new THREE.MeshBasicMaterial({ color: 0xffe89c, transparent: true, opacity: 0.22, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }));
      beam.rotation.x = -Math.PI / 2; beam.position.set(0, 0.18 * S, 0.44 * S); car.add(beam);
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
    { mesh: makeCar('coach'), off: -0.70 },
    { mesh: makeCar('coach'), off: -1.08 },
    { mesh: makeCar('caboose'), off: -1.46 },
  ];
  return { cars, skaters, pondR: rC - 0.55, pondD: dC - 0.25, pondH: hTable + 0.10, lot, rC, dC, hY: hTable + 0.10, rxLoop, rdLoop };
}

/* ---------- Classic Detailed Green & White Blow-Mold "SANTA R.R." Yard Train (PXL_20261129_025128474.MP.jpg!) ---------- */
function addYardBlowMoldTrain(THREE, grp, lot, r, d, h0, mats, lights) {
  grp.add(lotBox(THREE, lot, r - 0.48, r + 0.48, d - 0.34, d + 0.34, h0 + 0.06, h0 + 0.18, mats.dark));
  for (const dr of [-0.30, 0.02, 0.30]) for (const sd of [-0.32, 0.32]) {
    const wh = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.06, 10), mats.dark);
    const pw = lot.p3(r + dr, d + sd, h0 + 0.13); wh.position.set(pw[0], pw[1], pw[2]);
    wh.rotation.order = 'YXZ'; wh.rotation.y = lot.rotY; wh.rotation.z = Math.PI / 2; grp.add(wh);
  }
  const boil = new THREE.Mesh(new THREE.CylinderGeometry(0.23, 0.23, 0.58, 12), mats.snowGlow);
  const pb = lot.p3(r + 0.14, d, h0 + 0.42); boil.position.set(pb[0], pb[1], pb[2]);
  boil.rotation.order = 'YXZ'; boil.rotation.y = lot.rotY; boil.rotation.x = Math.PI / 2; grp.add(boil);
  const stack = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.055, 0.24, 8), mats.elfGreen);
  const pSt = lot.p3(r + 0.30, d, h0 + 0.72); stack.position.set(pSt[0], pSt[1], pSt[2]); grp.add(stack);
  grp.add(lotBox(THREE, lot, r - 0.46, r - 0.04, d - 0.28, d + 0.28, h0 + 0.18, h0 + 0.90, mats.elfGreen));
  grp.add(lotBox(THREE, lot, r - 0.50, r + 0.00, d - 0.32, d + 0.32, h0 + 0.90, h0 + 0.98, mats.snowGlow));
  const frontCap = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.06, 12), mats.elfGreen);
  const pf = lot.p3(r + 0.43, d, h0 + 0.42); frontCap.position.set(pf[0], pf[1], pf[2]);
  frontCap.rotation.order = 'YXZ'; frontCap.rotation.y = lot.rotY; frontCap.rotation.x = Math.PI / 2; grp.add(frontCap);
  // Tender behind with Santa & Mrs. Claus blow-mold riders!
  grp.add(lotBox(THREE, lot, r - 1.20, r - 0.56, d - 0.26, d + 0.26, h0 + 0.12, h0 + 0.62, mats.snowGlow));
  for (const [dr, dh] of [[-0.26, 1.08], [-0.88, 0.76]]) {
    const hd = new THREE.Mesh(new THREE.SphereGeometry(0.14, 8, 6), mats.peach);
    const pH = lot.p3(r + dr, d, h0 + dh); hd.position.set(pH[0], pH[1], pH[2]); grp.add(hd);
    const hat = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.26, 8), mats.redGlow);
    const pHat = lot.p3(r + dr, d, h0 + dh + 0.20); hat.position.set(pHat[0], pHat[1], pHat[2]); grp.add(hat);
  }
  lights.pushStatic(lot.p3(r + 0.46, d, h0 + 0.52), 0xffe484, 1.25);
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
    coreRed: new THREE.MeshBasicMaterial({ color: 0xff3344, transparent: true, opacity: 0.19, side: THREE.DoubleSide, depthWrite: false }),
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

  // Sidewalk & curb strip along Spadra Lane following the real rising Mission Viejo slope (12 smooth segments so visual concrete matches the walkable ramp!)
  grp.add(lotBox(THREE, lot, -1.6, 9.5, 3.85, 5.6, -0.9, 0.05, mats.concrete));
  for (let si = 0; si < 12; si++) {
    const ra = -1.6 - (si + 1) * 1.12, rb = -1.6 - si * 1.12;
    const hs = Math.max(0.05, relG((ra + rb) * 0.5, 4.75) + 0.08);
    grp.add(lotBox(THREE, lot, ra, rb, 3.85, 5.6, -0.9, hs, mats.concrete));
  }
  // Real red-and-white candy-cane painted curb along the sidewalk tunnel + "25022" curb address! (PXL_20261129_024625835_02.jpg!)
  for (let i = 0; i < 28; i++) {
    const ra = -13.6 + i * 0.42, rb = ra + 0.42;
    const hs = Math.max(0.05, relG((ra + rb) * 0.5, 3.85) + 0.08);
    grp.add(lotBox(THREE, lot, ra, rb, 3.80, 3.92, hs - 0.14, hs + 0.015, i % 2 === 0 ? mats.redGlow : mats.snowGlow));
  }
  addPlane(THREE, g, lot, -1.2, 3.83, 0.06, 0.85, 0.24, new THREE.MeshBasicMaterial({ map: api.labelTex('25022', '#dcd6ca', '#1e2228', 256, 80, 52), transparent: true, side: THREE.DoubleSide }));

  // Wide concrete driveway on RIGHT half (r = -1.5..+6.2, d = 5.2..15.0)
  grp.add(lotBox(THREE, lot, -1.5, 6.2, 5.2, 15.0, -1.1, 0.07, mats.concrete));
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
  // Real 3 white concrete front steps at the BACK-LEFT of the driveway leading up to the front-door walkway (025030463_01.jpg & 030533616_06.jpg!)
  for (let st = 0; st < 3; st++) {
    const d0 = 11.45 + st * 0.48, d1 = d0 + 0.52;
    const hStep = 0.08 + ((st + 1) / 3) * (lawnH - 0.05);
    grp.add(lotBox(THREE, lot, -1.52, -0.32, d0, d1, 0.06, hStep, mats.concrete));
  }
  grp.add(lotBox(THREE, lot, -2.5, -1.4, 12.6, 13.4, 0.06, lawnH * 0.62, mats.concrete));
  grp.add(lotBox(THREE, lot, -2.5, -1.4, 13.3, 14.1, 0.06, lawnH * 0.90, mats.concrete));
  // Concrete front-door walkway with expansion joints running from the top of the steps straight to the double plaid front doors! (025128474.MP.jpg!)
  grp.add(lotBox(THREE, lot, -3.4, -1.6, 12.2, 16.0, lawnH - 0.02, lawnH + 0.05, mats.concrete));
  for (const dJ of [13.2, 14.3, 15.3]) grp.add(lotBox(THREE, lot, -3.38, -1.62, dJ - 0.015, dJ + 0.015, lawnH + 0.045, lawnH + 0.055, mats.stoneWall));

  // UNIFIED SEAMLESS CONTINUOUS WALKABLE SURFACE across the ENTIRE Spadra display!
  // Zero discrete deck-edge cliffs so players can walk freely through all 10 sidewalk arches,
  // onto the driveway & red carpet, up the concrete steps to the plaid front doors, and around the terraced lawn!
  {
    const sm = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
    const hDrive = lot.baseY + 0.08;
    const hLawn = lot.baseY + lawnH + 0.05;
    addWalkDeck(pk, lot, -15.6, 9.6, 1.4, 16.1, (x, y) => {
      const vx = x - lot.sx, vy = y - lot.sy;
      const r = vx * lot.rx + vy * lot.ry;
      const d = vx * lot.dx + vy * lot.dy;
      const gReal = api.packGround(pk, x, y);
      // Smooth sidewalk height following Mission Viejo's natural street slope (never discrete slabs!)
      const hSide = lot.baseY + Math.max(0.05, api.packGround(pk, ...lot.pt(r, 4.75)) - lot.baseY + 0.08);
      // Smooth outer-perimeter fade so stepping off street/left/right edges has 0 mm discontinuity
      const uCurb = sm(1.5, 3.85, d);
      const uSideL = sm(-15.5, -13.2, r);
      const uSideR = sm(9.5, 6.4, r);
      const uEnv = uCurb * uSideL * uSideR;
      // Blend sidewalk (d <= 5.5) -> driveway (right) or terraced lawn (left) or concrete steps (center-back)
      const uInYard = sm(5.3, 7.6, d);
      const uLeft = sm(-0.4, -2.8, r);
      const uSteps = sm(10.4, 13.4, d) * sm(0.4, -1.6, r);
      const hRight = hSide + (hDrive - hSide) * sm(4.0, 5.6, d);
      const hBack = Math.max(hRight, hRight + (hLawn - hRight) * Math.max(uInYard * uLeft, uSteps));
      const target = d < 4.0 ? hSide : hBack;
      return gReal + (target - gReal) * uEnv;
    });
  }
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
  // Festive printed holiday fireplace garage-door mural + dense shimmering vertical warm-white curtain lights draped over the garage! (PXL_20261206_030756333_03.jpg!)
  addPlane(THREE, g, lot, 2.25, 14.72, 1.15, 5.05, 2.12, garageMuralMat);
  for (let rg = -0.25; rg <= 4.75; rg += 0.34) {
    lights.addLine(rg, 14.58, 2.52, rg, 14.58, 0.16, 0.22, k => (k % 3 === 0 ? 0xffebaa : 0xfff8e6), 'twinkle');
  }
  grp.add(lotBox(THREE, lot, -0.42, 4.92, 14.68, 14.82, 2.22, 2.34, mats.creamTrim));
  grp.add(lotBox(THREE, lot, -0.45, -0.30, 14.68, 14.82, 0.06, 2.34, mats.creamTrim));
  grp.add(lotBox(THREE, lot, 4.80, 4.95, 14.68, 14.82, 0.06, 2.34, mats.creamTrim));
  // Pair of warm glowing carriage wall lanterns flanking the garage door!
  for (const rLan of [-0.82, 5.26]) {
    grp.add(lotBox(THREE, lot, rLan - 0.09, rLan + 0.09, 14.62, 14.78, 1.72, 2.02, mats.darkFascia));
    grp.add(lotBox(THREE, lot, rLan - 0.06, rLan + 0.06, 14.60, 14.74, 1.76, 1.96, mats.starWarm));
    lights.pushStatic(lot.p3(rLan, 14.56, 1.86), 0xffe49a, 1.3);
  }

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
  // Crisp white balcony soffit ceiling + real metal rain gutters & corner downspouts + 5 black stage uplights + hanging red Christmas bell beside concrete steps! (030533616_01.jpg!)
  grp.add(lotBox(THREE, lot, -1.85, 6.05, 15.22, 17.82, 6.56, 6.63, mats.creamTrim));
  grp.add(lotBox(THREE, lot, -1.88, 6.08, 13.56, 13.66, 2.66, 2.76, mats.chromeMetal));
  for (const rSp of [-1.62, 5.84]) {
    const dp = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 4.15, 7), mats.creamTrim);
    const pD = lot.p3(rSp, 15.28, 4.55); dp.position.set(pD[0], pD[1], pD[2]); grp.add(dp);
  }
  for (const rUp of [-0.95, 0.35, 2.10, 3.85, 5.15]) {
    grp.add(lotBox(THREE, lot, rUp - 0.12, rUp + 0.12, 15.36, 15.58, 5.02, 5.18, mats.dark));
  }
  // Giant glowing RED CHRISTMAS BELL in a swinging 3D pivot with shimmering icy-white chandelier tassel beside the steps! (030533616_01.jpg!)
  const bellPivot = new THREE.Group();
  {
    const rb = -0.62, db = 13.85, hb = 2.38;
    const pTop = lot.p3(rb, db, hb);
    bellPivot.position.set(pTop[0], pTop[1], pTop[2]);
    bellPivot.rotation.y = lot.rotY;
    const bell = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.38, 12), mats.bulbRed);
    bell.position.y = -0.20; bellPivot.add(bell);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.035, 6, 14), mats.gold);
    rim.position.y = -0.38; rim.rotation.x = Math.PI / 2; bellPivot.add(rim);
    const clap = new THREE.Mesh(new THREE.SphereGeometry(0.06, 7, 5), mats.gold);
    clap.position.y = -0.42; bellPivot.add(clap);
    g.add(bellPivot);
    for (let k = 0; k < 6; k++) {
      const a = (k / 6) * Math.PI * 2;
      lights.addLine(rb + Math.cos(a) * 0.20, db + Math.sin(a) * 0.20, hb - 0.38, rb + Math.cos(a) * 0.22, db + Math.sin(a) * 0.22, hb - 0.82, 0.14, 0xd8f4ff, 'twinkle');
    }
  }

  // REAL BALCONY MARQUEE: GIANT GLOWING MULTICOLOR "JINGLE   BELLS" LETTERS + 4 GLOWING NUTCRACKERS (030533616_01.jpg!)
  const jingleTex = api.canvasTex(512, 128, c => {
    c.clearRect(0, 0, 512, 128);
    c.font = '900 62px Impact, Arial Black, sans-serif'; c.textAlign = 'center';
    c.lineWidth = 14; c.lineJoin = 'round'; c.strokeStyle = 'rgba(10, 22, 46, 0.82)';
    c.strokeText('JINGLE', 148, 90); c.strokeText('BELLS', 370, 90);
    // Crisp festive icy-blue & emerald/ruby holiday marquee gradient matching 030533616_01.jpg!
    const grad = c.createLinearGradient(0, 26, 512, 100);
    grad.addColorStop(0.0, '#66eeaa'); grad.addColorStop(0.25, '#88ddff');
    grad.addColorStop(0.50, '#ff8899'); grad.addColorStop(0.75, '#77ffaa'); grad.addColorStop(1.0, '#99e4ff');
    c.lineWidth = 6; c.strokeStyle = '#33aaff'; c.shadowColor = '#66ddff'; c.shadowBlur = 14;
    c.strokeText('JINGLE', 148, 90); c.strokeText('BELLS', 370, 90);
    c.fillStyle = grad;
    c.fillText('JINGLE', 148, 90); c.fillText('BELLS', 370, 90);
  });
  const jingleMat = new THREE.MeshBasicMaterial({ map: jingleTex, transparent: true, opacity: 0.98, depthWrite: false, side: THREE.DoubleSide });
  nightPools.push({ mat: jingleMat, nightOp: 0.98 });
  const jPlane = addPlane(THREE, g, lot, 2.1, 15.28, 5.82, 7.4, 1.58, jingleMat);
  jPlane.renderOrder = 5;
  // 4 illuminated blow-mold nutcrackers standing right along the 2nd-floor balcony railing + vertical glowing blue snowflake columns! (030533616_02.jpg!)
  for (const rN of [-0.72, 1.75, 2.48, 4.92]) {
    addBlowMoldNutcracker(THREE, grp, lot, rN, 15.72, 5.02, 0.76, mats);
  }
  const flakeBluePostMat = new THREE.MeshBasicMaterial({ map: makeSnowflakeTex(api, '#66ccff'), transparent: true, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false });
  nightPools.push({ mat: flakeBluePostMat, nightOp: 0.96 });
  for (const rCol of [-1.45, 2.10, 5.65]) {
    for (const hCol of [5.38, 5.88, 6.38]) {
      addPlane(THREE, g, lot, rCol, 15.32, hCol, 0.48, 0.48, flakeBluePostMat);
    }
  }

  // LEFT 1-STORY MAIN LIVING WING (r = -11.5..-1.5, d = 16.0..30.2, LiDAR ridge = 5.1 m!)
  grp.add(lotBox(THREE, lot, -11.5, -1.5, 16.0, 30.2, -1.0, 3.15, mats.whiteStucco));
  // 2ND-STORY LEFT SIDE WALL (facing over the 1-story porch roof!) draped in vertical warm-white curtain lights + multicolor C9 roofline + 2 side-balcony nutcrackers! (PXL_20261129_024950362_07.jpg!)
  for (let ds = 15.2; ds <= 18.4; ds += 0.32) {
    lights.addLine(-1.56, ds, 6.62, -1.56, ds, 3.35, 0.22, k => (k % 3 === 0 ? 0xffebaa : 0xfff8e6), 'twinkle');
  }
  lights.addLine(-1.58, 15.2, 6.72, -1.58, 18.6, 6.72, 0.28, i => MULTI_PAL[i % MULTI_PAL.length], 'roofChase');
  for (const dSn of [16.1, 17.2]) {
    addBlowMoldNutcracker(THREE, grp, lot, -1.52, dSn, 5.02, 0.68, mats);
  }
  // Real 3D recessed front-door entry alcove + DOUBLE PLAID GIFT-WRAPPED FRONT DOORS (Red Plaid Left + Green Plaid Right, each with protruding 3D red ribbon bow!) (024950362_07.jpg!)
  grp.add(lotBox(THREE, lot, -3.38, -1.68, 15.84, 16.02, lawnH + 2.08, lawnH + 2.22, mats.creamTrim));
  grp.add(lotBox(THREE, lot, -3.42, -3.30, 15.84, 16.02, lawnH, lawnH + 2.22, mats.creamTrim));
  grp.add(lotBox(THREE, lot, -1.76, -1.64, 15.84, 16.02, lawnH, lawnH + 2.22, mats.creamTrim));
  grp.add(lotBox(THREE, lot, -2.56, -2.50, 15.88, 16.02, lawnH, lawnH + 2.10, mats.creamTrim));
  addPlane(THREE, g, lot, -2.93, 15.94, lawnH + 1.04, 0.76, 2.06, new THREE.MeshStandardMaterial({ map: makePlaidDoorTex(api), roughness: 0.52 }));
  addPlane(THREE, g, lot, -2.13, 15.94, lawnH + 1.04, 0.76, 2.06, new THREE.MeshStandardMaterial({ map: makeGreenPlaidTex(api), roughness: 0.52 }));
  // Protruding 3D red satin bow loops on BOTH plaid doors + woven welcome mat + white poinsettia planter bowl + "Season's Greetings" stake + cute glowing gingerbread man! (025128474.MP.jpg!)
  for (const rBow of [-2.93, -2.13]) {
    grp.add(lotBox(THREE, lot, rBow - 0.14, rBow + 0.14, 15.83, 15.93, lawnH + 1.04, lawnH + 1.24, mats.redGlow));
    grp.add(lotBox(THREE, lot, rBow - 0.05, rBow + 0.05, 15.80, 15.88, lawnH + 1.08, lawnH + 1.20, mats.gold));
  }
  grp.add(lotBox(THREE, lot, -3.18, -1.90, 15.32, 15.86, lawnH + 0.05, lawnH + 0.075, mats.dark));
  const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.15, 0.24, 10), mats.creamTrim);
  const pPot = lot.p3(-3.62, 15.52, lawnH + 0.12); pot.position.set(pPot[0], pPot[1], pPot[2]); grp.add(pot);
  const bush = new THREE.Mesh(new THREE.DodecahedronGeometry(0.28, 0), mats.elfGreen);
  const pBsh = lot.p3(-3.62, 15.52, lawnH + 0.36); bush.position.set(pBsh[0], pBsh[1], pBsh[2]); grp.add(bush);
  lights.pushStatic(lot.p3(-3.62, 15.52, lawnH + 0.44), 0xff2842, 1.15);
  addPlane(THREE, g, lot, -3.62, 15.48, lawnH + 0.72, 0.28, 0.34, new THREE.MeshBasicMaterial({ map: api.labelTex("SEASON'S\nGREETINGS", '#f6f2e8', '#b81c28', 128, 140, 18), side: THREE.DoubleSide }));
  // Cute glowing gingerbread man standing right beside the planter! (025128474.MP.jpg!)
  {
    const pGb = lot.p3(-3.98, 15.22, lawnH + 0.26);
    const gBod = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.26, 0.08), mats.reindeerTan);
    gBod.position.set(pGb[0], pGb[1], pGb[2]); gBod.rotation.y = lot.rotY; grp.add(gBod);
    const gHd = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 6), mats.reindeerTan);
    gHd.position.set(pGb[0], pGb[1] + 0.20, pGb[2]); grp.add(gHd);
    lights.pushStatic(lot.p3(-3.98, 15.16, lawnH + 0.36), 0xffe49a, 1.15);
  }
  // Living-room windows draped in warm vertical fairy lights
  for (const [ra, rb] of [[-9.8, -6.8], [-5.8, -4.0]]) {
    grp.add(lotBox(THREE, lot, ra, rb, 15.88, 16.04, lawnH + 0.45, lawnH + 1.85, mats.warmWindow));
    grp.add(lotBox(THREE, lot, (ra + rb) * 0.5 - 0.04, (ra + rb) * 0.5 + 0.04, 15.84, 16.05, lawnH + 0.45, lawnH + 1.85, mats.creamTrim));
  }
  for (let r = -10.8; r <= -1.7; r += 0.30) {
    lights.addLine(r, 15.82, 2.95, r, 15.82, lawnH + 0.15, 0.22, 0xfff2cc);
  }
  // Left wing sloped front roof
  g.add(lotSlopedSlab(THREE, lot, -11.7, -1.5, 14.8, 2.95, 20.4, 4.95, 0.24, shingleMat));
  grp.add(lotBox(THREE, lot, -11.6, -1.5, 20.2, 30.2, 4.75, 5.10, mats.darkRoof));

  // REAL GLOWING WHITE STAR-CUBE LANTERNS WITH PAINTED 5-POINT STARS + 3D CYAN STAR FINIAL along left roofline ridge (024950362_08.jpg!)
  const starCubeMat = new THREE.MeshBasicMaterial({ map: makeStarCubeTex(api), side: THREE.DoubleSide });
  for (let rCube = -10.2; rCube <= -2.2; rCube += 1.32) {
    grp.add(lotBox(THREE, lot, rCube - 0.20, rCube + 0.20, 19.65, 20.02, 4.95, 5.36, mats.snowGlow));
    addPlane(THREE, g, lot, rCube, 19.63, 5.16, 0.40, 0.40, starCubeMat);
    const fin = new THREE.Mesh(new THREE.OctahedronGeometry(0.14, 0), mats.iceBlueGlow);
    const pFn = lot.p3(rCube, 19.83, 5.48); fin.position.set(pFn[0], pFn[1], pFn[2]); grp.add(fin);
    lights.pushStatic(lot.p3(rCube, 19.60, 5.26), 0xd8f4ff, 1.25);
  }

  // =========================================================================
  // 3. CRISP SPARKLING VERTICAL ROOF LIGHTS & 2 BOLD DUET SINGING FACE-TREES
  // =========================================================================
  const strandStep = api.LOWMEM ? 0.28 : 0.175;
  const dotStep = api.LOWMEM ? 0.080 : 0.052;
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
  // 3D Sculpted Glowing C9 Bulbs along the upper parapet, balcony floor & mansard eave! (024950362_10.jpg!)
  const c9RoofMats = [mats.bulbRed, mats.bulbGreen, mats.bulbBlue, mats.bulbYellow, mats.bulbOrange];
  for (const [hRow, dRow, rA, rB, step] of [[6.66, 15.10, -1.8, 6.0, 0.46], [4.94, 15.36, -1.7, 5.9, 0.52], [2.62, 13.54, -1.8, 6.0, 0.46]]) {
    let bi = 0;
    for (let rC9 = rA; rC9 <= rB; rC9 += step) {
      const bm = c9RoofMats[bi++ % c9RoofMats.length];
      const b = new THREE.Mesh(new THREE.ConeGeometry(0.042, 0.11, 6), bm);
      const pB = lot.p3(rC9, dRow, hRow); b.position.set(pB[0], pB[1], pB[2]); b.rotation.x = Math.PI; grp.add(b);
    }
  }
  lights.addLine(-1.85, 15.12, 6.72, 6.05, 15.12, 6.72, 0.30, i => MULTI_PAL[i % MULTI_PAL.length], 'roofChase');
  lights.addLine(-1.85, 13.55, 2.68, 6.05, 13.55, 2.68, 0.26, i => MULTI_PAL[i % MULTI_PAL.length], 'twinkle');
  lights.addLine(-11.6, 14.68, 2.95, -1.8, 14.68, 2.95, 0.30, i => MULTI_PAL[i % MULTI_PAL.length]);
  for (let r = -1.6; r <= 5.8; r += 0.30) {
    const drop = 0.36 + ((Math.abs(Math.round(r * 13)) % 4) * 0.11);
    lights.addLine(r, 13.54, 2.62, r, 13.54, 2.62 - drop, 0.13, 0xfff8e6);
    lights.addLine(r, 15.14, 6.62, r, 15.14, 6.62 - drop * 0.90, 0.13, 0xfff8e6);
  }

  // TWO BOLD 512x512 DUET SINGING GREEN FACE-TREES ON THE STEEP MANSARD (030533616_02.jpg!)
  const faceTrees = [
    createSingingFaceTree(THREE, g, lot, api, 0.10, 14.32, 3.94, -0.66, 0),
    createSingingFaceTree(THREE, g, lot, api, 4.05, 14.32, 3.94, -0.66, 1),
  ];

  // =========================================================================
  // 4. SIX TOWERING ROOFTOP MEGA-TREES (Green, Blue-Multi, Crimson Red + Gold, Ice-Blue, Gold!) & ROOFTOP HOLIDAY FIGURES!
  //    (Confirmed directly from PXL_20261129_025128474.MP.jpg & PXL_20261129_024950362_08.jpg!)
  // =========================================================================
  lights.addMegaTree(-5.05, 17.8, 4.95, 5.9, 1.38, 0.08, 20, 24, (s, k) => (k % 5 === 0 ? 0x88ffbb : 0x00ee66), 'megaGreen', mats.coreGreen);
  lights.addMegaTree(-3.35, 18.0, 5.00, 6.6, 1.30, 0.08, 22, 26, (s, k) => MULTI_PAL[(s + k) % MULTI_PAL.length], 'megaMulti', mats.coreMulti);
  lights.addMegaTree(-1.68, 18.0, 5.05, 6.2, 1.26, 0.08, 20, 24, (s, k) => (k % 5 === 0 ? 0xff8899 : 0xff1e33), 'megaRed', mats.coreRed);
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

  // Sculpted Rooftop Holiday Figures (all 7 figures matched to 030533616_02.jpg, 100% IP-safe!)
  // Far-left cute festive winter puppy in a red Santa hat!
  {
    const putP = (geo, dr, dd, dh, mat) => {
      const m = new THREE.Mesh(geo, mat); const p = lot.p3(-1.55 + dr, 16.0 + dd, 6.88 + dh);
      m.position.set(p[0], p[1], p[2]); m.rotation.y = lot.rotY; grp.add(m);
    };
    putP(new THREE.SphereGeometry(0.32, 10, 8), 0, 0, 0.32, mats.snowGlow);
    putP(new THREE.SphereGeometry(0.28, 10, 8), 0, -0.06, 0.78, mats.snowGlow);
    putP(new THREE.SphereGeometry(0.10, 7, 6), -0.24, -0.04, 0.74, mats.reindeerTan);
    putP(new THREE.SphereGeometry(0.10, 7, 6), 0.24, -0.04, 0.74, mats.reindeerTan);
    putP(new THREE.SphereGeometry(0.045, 6, 5), 0, -0.32, 0.76, mats.dark);
    putP(new THREE.ConeGeometry(0.24, 0.42, 9), 0, -0.04, 1.14, mats.redGlow);
    putP(new THREE.SphereGeometry(0.08, 7, 6), 0, -0.04, 1.38, mats.snowGlow);
  }
  addSculptedReindeer(THREE, grp, lot, -0.78, 16.0, 6.88, 0.80, mats);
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
    [-0.10, 5.75, 0.08, 0xff2842, '255, 50, 75', mats.bulbRed, 523.25],   // C5
    [0.68, 5.75, 0.08, 0x2288ff, '40, 145, 255', mats.bulbBlue, 659.25],  // E5
    [1.46, 5.75, 0.08, 0xff7718, '255, 125, 30', mats.bulbOrange, 783.99],// G5
    [2.24, 5.75, 0.08, 0xffdf2b, '255, 220, 50', mats.bulbYellow, 1046.5],// C6
  ];
  const musicalBulbs = [];
  for (const [rB, dB, hB, hex, rgbStr, bMat, freq] of drivewayBulbs) {
    const rec = addGiantBulbSculpture(THREE, grp, g, lot, api, rB, dB, hB, hex, rgbStr, bMat, mats, lights, nightPools);
    musicalBulbs.push({ ...rec, freq, pulse: 0, cool: 0 });
  }
  // Sparkling multicolor mini-light garland snaking around the teal bases of the 4 giant C9 bulbs! (025030463_04.jpg!)
  lights.addLine(-0.42, 5.46, 0.14, 2.56, 5.46, 0.14, 0.18, i => MULTI_PAL[i % MULTI_PAL.length], 'twinkle');
  lights.addLine(-0.42, 6.02, 0.14, 2.56, 6.02, 0.14, 0.22, i => MULTI_PAL[(i + 2) % MULTI_PAL.length], 'twinkle');
  // Subtle warm-white fairy lights framing the right driveway curb edge!
  lights.addLine(6.12, 5.5, 0.14, 6.12, 10.6, 0.14, 0.36, 0xffe49c, 'twinkle');

  // B) THE FAMOUS ANIMATED OVAL ALPINE VILLAGE & MODEL TRAIN RIGHT ON THE DRIVEWAY!
  const modelTrain = createDrivewayTrainVillage(THREE, grp, g, lot, api, 1.05, 8.25, 0.08, 1.28, 0.88, mats, lights);

  // C) REAL COLOR-CHANGING RGB "NORTH POLE" ARROW SIGNPOST ON CANDY-CANE POLE BEHIND TRAIN (025030463_01.jpg & _04.jpg!)
  const candyMat = new THREE.MeshStandardMaterial({ map: makeCandyStripeTex(api), emissive: 0x3a1218, emissiveIntensity: 0.45, roughness: 0.38 });
  let northPoleMat = null;
  {
    const npPole = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 2.35, 10), candyMat);
    const pp = lot.p3(1.55, 10.15, 1.25); npPole.position.set(pp[0], pp[1], pp[2]); g.add(npPole);
    const npTex = api.canvasTex(256, 96, c => {
      c.clearRect(0, 0, 256, 96);
      c.fillStyle = '#241a16';
      c.beginPath(); c.moveTo(8, 12); c.lineTo(214, 12); c.lineTo(250, 48); c.lineTo(214, 84); c.lineTo(8, 84); c.closePath(); c.fill();
      c.strokeStyle = '#5c4234'; c.lineWidth = 4; c.stroke();
      c.fillStyle = '#ffffff'; c.shadowColor = '#aaffdd'; c.shadowBlur = 10;
      c.font = 'bold 34px Georgia, serif'; c.textAlign = 'center';
      c.fillText('NORTH POLE', 118, 60);
    });
    northPoleMat = new THREE.MeshBasicMaterial({ map: npTex, transparent: true, side: THREE.DoubleSide });
    addPlane(THREE, g, lot, 1.65, 10.02, 2.08, 1.38, 0.50, northPoleMat);
  }

  // D) TRUE 3D SCULPTED DARK-PLUM "Santa's Workshop" WALK-IN BOOTH + GUARDING NUTCRACKER, REINDEER & RED CARPET STANCHIONS!
  {
    const rW = 3.55, dW = 11.8, W = 2.02, D = 1.55, H = 2.60;
    grp.add(lotBox(THREE, lot, rW - W * 0.5, rW + W * 0.5, dW - D * 0.5, dW + D * 0.5, 0.08, H * 0.65, mats.plumBooth));
    // 3D Pitched Snow-Icing Roof Eaves overhanging the booth + pink/magenta backlit gable glow! (025030463_01.jpg!)
    const eaveH = 0.08 + H * 0.62, peakH = 0.08 + H * 1.02;
    const slopeLen = Math.hypot(W * 0.58, peakH - eaveH), slopeAng = Math.atan2(peakH - eaveH, W * 0.58);
    for (const sgn of [-1, 1]) {
      const rf = new THREE.Mesh(new THREE.BoxGeometry(D + 0.34, 0.11, slopeLen), mats.snowGlow);
      const pR = lot.p3(rW + sgn * W * 0.29, dW, (eaveH + peakH) * 0.5);
      rf.position.set(pR[0], pR[1], pR[2]); rf.rotation.order = 'YXZ'; rf.rotation.y = lot.rotY; rf.rotation.x = sgn * slopeAng; grp.add(rf);
    }
    // 3D Candy-Cane Corner Pillars tucked cleanly outside the front sign + Warm Overhead Porch Lantern!
    for (const sr of [-W * 0.54, W * 0.54]) {
      const pil = new THREE.Mesh(new THREE.CylinderGeometry(0.062, 0.062, H * 0.65, 8), candyMat);
      const pP = lot.p3(rW + sr, dW - D * 0.52, 0.08 + H * 0.325); pil.position.set(pP[0], pP[1], pP[2]); g.add(pil);
    }
    const lan = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 6), mats.starWarm);
    const pLan = lot.p3(rW, dW - D * 0.56, 2.24); lan.position.set(pLan[0], pLan[1], pLan[2]); grp.add(lan);
    lights.pushStatic(pLan, 0xff88dd, 1.35);
    const swTex = api.canvasTex(256, 256, c => {
      c.clearRect(0, 0, 256, 256);
      c.fillStyle = '#4e2234';
      c.beginPath(); c.moveTo(14, 252); c.lineTo(14, 96); c.lineTo(128, 14); c.lineTo(242, 96); c.lineTo(242, 252); c.closePath(); c.fill();
      c.strokeStyle = '#eef4ff'; c.lineWidth = 18; c.lineJoin = 'round';
      c.beginPath(); c.moveTo(10, 98); c.lineTo(128, 14); c.lineTo(246, 98); c.stroke();
      c.fillStyle = '#eef4ff';
      for (let ix = 26; ix <= 230; ix += 24) {
        const iy = 96 - (1 - Math.abs(ix - 128) / 114) * 74;
        c.beginPath(); c.moveTo(ix - 8, iy); c.lineTo(ix + 8, iy); c.lineTo(ix, iy + 22 + (ix % 12)); c.closePath(); c.fill();
      }
      c.fillStyle = '#381522';
      c.beginPath(); c.roundRect(86, 148, 84, 104, [42, 42, 0, 0]); c.fill();
      c.strokeStyle = '#8e405e'; c.lineWidth = 5; c.stroke();
      for (const wx of [34, 184]) {
        c.fillStyle = '#fff0c0'; c.fillRect(wx, 174, 38, 38);
        c.strokeStyle = '#4e2234'; c.lineWidth = 4; c.strokeRect(wx, 174, 38, 38);
        c.beginPath(); c.moveTo(wx + 19, 174); c.lineTo(wx + 19, 212); c.moveTo(wx, 193); c.lineTo(wx + 38, 193); c.stroke();
      }
      c.fillStyle = '#e8eef8'; c.fillRect(30, 104, 196, 34);
      c.strokeStyle = '#7a3c56'; c.lineWidth = 2; c.strokeRect(30, 104, 196, 34);
      c.fillStyle = '#4e2234'; c.font = 'italic bold 19px Georgia, serif'; c.textAlign = 'center';
      c.fillText("Santa's Workshop", 128, 127);
    });
    addPlane(THREE, g, lot, rW, dW - D * 0.5 - 0.04, 0.08 + H * 0.5, W * 1.00, H * 1.00, new THREE.MeshBasicMaterial({ map: swTex, transparent: true, alphaTest: 0.1, side: THREE.DoubleSide }));
    lights.addLine(rW - W * 0.54, dW - D * 0.56, 1.72, rW, dW - D * 0.56, 2.64, 0.18, i => (i % 2 === 0 ? 0xff55cc : 0x55bbff), 'twinkle');
    lights.addLine(rW, dW - D * 0.56, 2.64, rW + W * 0.54, dW - D * 0.56, 1.72, 0.18, i => (i % 2 === 0 ? 0x55bbff : 0xff55cc), 'twinkle');
    // Guarding tall nutcracker soldier & cute glowing reindeer right beside Santa's Workshop (025030463_01.jpg!)
    addBlowMoldNutcracker(THREE, grp, lot, 2.52, 10.82, 0.08, 0.78, mats);
    addSculptedReindeer(THREE, grp, lot, 2.75, 10.25, 0.08, 0.50, mats);
    // REAL GIANT CURVED RUBY-RED PHOTO-OP SLEIGH BESIDE THE ARCHED DOORWAY OF SANTA'S WORKSHOP! (PXL_20261129_025030463_07.jpg!)
    {
      const rSl = 4.38, dSl = 10.62;
      for (const sd of [-0.36, 0.36]) {
        grp.add(lotBox(THREE, lot, rSl - 0.58, rSl + 0.58, dSl + sd - 0.03, dSl + sd + 0.03, 0.09, 0.16, mats.gold));
        const curl = new THREE.Mesh(new THREE.TorusGeometry(0.13, 0.028, 6, 10, Math.PI), mats.gold);
        const pCl = lot.p3(rSl - 0.60, dSl + sd, 0.23); curl.position.set(pCl[0], pCl[1], pCl[2]);
        curl.rotation.y = lot.rotY + Math.PI / 2; grp.add(curl);
      }
      // Glossy ruby-red sculpted sleigh body, high scrolled backrest, curved front dashboard & plush velvet seat!
      grp.add(lotBox(THREE, lot, rSl - 0.52, rSl + 0.52, dSl - 0.38, dSl + 0.38, 0.24, 0.68, mats.bulbRed));
      grp.add(lotBox(THREE, lot, rSl + 0.36, rSl + 0.56, dSl - 0.40, dSl + 0.40, 0.66, 1.12, mats.bulbRed));
      grp.add(lotBox(THREE, lot, rSl - 0.58, rSl - 0.40, dSl - 0.39, dSl + 0.39, 0.62, 0.90, mats.bulbRed));
      grp.add(lotBox(THREE, lot, rSl - 0.54, rSl + 0.54, dSl - 0.40, dSl + 0.40, 0.66, 0.73, mats.gold));
      grp.add(lotBox(THREE, lot, rSl - 0.38, rSl + 0.36, dSl - 0.32, dSl + 0.32, 0.42, 0.52, mats.redDark));
      lights.addLine(rSl - 0.56, dSl - 0.41, 0.70, rSl + 0.56, dSl - 0.41, 0.70, 0.20, 0xffdd77, 'twinkle');
    }
    // Golden stanchion lights lining both edges of the red carpet!
    for (let dc = 6.2; dc <= 10.2; dc += 1.0) {
      for (const rc of [3.02, 4.08]) {
        const pSt = lot.p3(rc, dc, 0.20);
        const st = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.025, 0.24, 6), mats.gold);
        st.position.set(pSt[0], pSt[1], pSt[2]); grp.add(st);
        lights.pushStatic(lot.p3(rc, dc, 0.34), 0xffe490, 1.0);
      }
    }
  }

  // E) MULTI-TIER RUFFLED DRIVEWAY CHRISTMAS TREES + GIFT STACKS + SANTA, MRS. CLAUS, GIANT ORNAMENT & SILVER NUTCRACKER!
  for (const [rM, dM, hM, rB, col] of [
    [0.05, 11.4, 2.65, 0.74, 0x2277ff], [1.95, 11.5, 2.40, 0.68, 0xff2b44],
    [4.95, 11.4, 2.75, 0.76, 0x22ee66], [5.92, 10.2, 2.45, 0.68, 0x2288ff],
  ]) {
    addRuffledLitTree(THREE, grp, lot, rM, dM, 0.08, hM, rB, col, mats, lights);
  }
  // Festive wrapped gift boxes + giant red glowing ornament ball + tall silver-blue nutcracker beside Santa & Mrs. Claus! (025030463_01.jpg & _07.jpg!)
  for (const [rg, dg, sz, bM, rM] of [[4.35, 8.6, 0.38, mats.redGlow, mats.gold], [4.58, 9.1, 0.32, mats.bulbBlue, mats.snowGlow], [5.78, 8.6, 0.36, mats.elfGreen, mats.gold]]) {
    grp.add(lotBox(THREE, lot, rg - sz * 0.5, rg + sz * 0.5, dg - sz * 0.5, dg + sz * 0.5, 0.08, 0.08 + sz, bM));
    grp.add(lotBox(THREE, lot, rg - sz * 0.52, rg + sz * 0.52, dg - sz * 0.1, dg + sz * 0.1, 0.08, 0.10 + sz, rM));
  }
  {
    const orn = new THREE.Mesh(new THREE.SphereGeometry(0.28, 12, 10), mats.bulbRed);
    const pO = lot.p3(4.92, 8.35, 0.36); orn.position.set(pO[0], pO[1], pO[2]); grp.add(orn);
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.09, 0.08, 8), mats.gold);
    cap.position.set(pO[0], pO[1] + 0.28, pO[2]); grp.add(cap);
    const ornBand = new THREE.Mesh(new THREE.TorusGeometry(0.285, 0.018, 6, 16), mats.gold);
    ornBand.position.set(pO[0], pO[1], pO[2]); ornBand.rotation.x = Math.PI / 2; grp.add(ornBand);
    addPlane(THREE, g, lot, 4.92, 8.06, 0.36, 0.42, 0.20, new THREE.MeshBasicMaterial({ map: api.labelTex('Merry\nChristmas', 'rgba(180,18,32,0)', '#fff6d8', 160, 80, 22), transparent: true, side: THREE.DoubleSide }));
    addBlowMoldNutcracker(THREE, grp, lot, 5.95, 7.65, 0.08, 0.80, mats);
  }
  addSantaAndMrsClaus(THREE, grp, lot, 5.52, 8.95, 0.08, 0.80, mats);

  // =========================================================================
  // 6. DENSE 10-ARCH SIDEWALK LIGHT TUNNEL, CURB SANDBAGS, TINSEL WIRE FENCE,
  //    RETAINING WALL SNOWFLAKES & REAL BLACK "Christmas on Spadra" QR EASEL!
  // =========================================================================
  const hangColors = [
    { mat: mats.bulbRed, hex: 0xff2842 },
    { mat: mats.bulbYellow, hex: 0xffdf2b },
    { mat: mats.bulbGreen, hex: 0x1ee862 },
    { mat: mats.bulbBlue, hex: 0x2288ff },
    { mat: mats.bulbOrange, hex: 0xff7718 },
  ];
  // 10 tighter slender candy-cane sidewalk arches (every 1.08 m, matching 030533616_10.jpg!) + curb sandbags!
  for (let i = 0; i < 10; i++) {
    const rArch = -2.72 - i * 1.08;
    const hCurb = Math.max(0.05, relG(rArch, 3.88) + 0.06);
    const hWall = Math.max(0.45, relG(rArch, 5.55) + 0.10);
    addSlenderLightArch(THREE, grp, g, lot, rArch, 3.88, hCurb, rArch, 5.58, hWall, 2.76, candyMat,
      i % 2 === 0 ? [hangColors[i % 5]] : [hangColors[i % 5], hangColors[(i + 2) % 5]], lights, 1.85);
    // Festive green sandbag anchoring each curb arch foot (exact 024625835_02.jpg detail!)
    const bag = new THREE.Mesh(new THREE.SphereGeometry(0.18, 7, 5), mats.darkPine);
    const pBg = lot.p3(rArch, 3.92, hCurb + 0.08); bag.position.set(pBg[0], pBg[1], pBg[2]); bag.scale.set(1.2, 0.48, 1.6); grp.add(bag);
    if (i < 9) {
      const rNext = rArch - 1.08;
      const hNext = Math.max(0.05, relG(rNext, 3.88) + 0.06);
      const hTopA = Math.max(hCurb, hWall) + 2.74, hTopB = Math.max(hNext, relG(rNext, 5.55) + 0.10) + 2.74;
      for (const [dOff, dh] of [[4.73, 0], [4.20, -0.28], [5.26, -0.28], [3.96, -0.70], [5.48, -0.70]]) {
        lights.addLine(rArch, dOff, hTopA + dh, rNext, dOff, hTopB + dh, 0.28, k => (k % 2 === 0 ? 0xfff4cc : 0xffe088), 'twinkle');
      }
    }
  }
  // Real wire-grid fence panels + delicate feathery white-snow & shimmering gold tinsel vertical garland ribbons! (024950362_05.jpg & 030533616_10.jpg!)
  for (let rf = -12.4; rf <= -1.7; rf += 0.85) {
    const hW = Math.max(0.65, relG(rf, 5.55) + 0.45);
    grp.add(lotBox(THREE, lot, rf - 0.022, rf + 0.022, 5.53, 5.57, hW, hW + 1.42, mats.darkFascia));
    // Slender crossed feathery white & gold tinsel ribbons wrapping each fence post (no chunky cups!)
    for (let ti = 0; ti < 12; ti++) {
      const hT = hW + 0.10 + ti * 0.115;
      const matT = ti % 2 === 0 ? mats.snowGlow : mats.gold;
      const rib = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.04, 0.016), matT);
      const pT = lot.p3(rf, 5.50, hT); rib.position.set(pT[0], pT[1], pT[2]);
      rib.rotation.set(0.35, lot.rotY + ti * 0.78, (ti % 2 === 0 ? 0.45 : -0.45)); grp.add(rib);
    }
    lights.addLine(rf, 5.46, hW, rf, 5.46, hW + 1.42, 0.14, k => (k % 2 === 0 ? 0xfff6d8 : 0xffcc44), 'twinkle');
    // Dense golden waterfall lights cascading down the retaining wall face (blazes gold in 024625835_08.jpg!)
    lights.addLine(rf + 0.22, 5.34, hW, rf + 0.22, 5.34, Math.max(0.06, relG(rf, 5.34)), 0.15, 0xfff4cc, 'wallWave');
    lights.addLine(rf + 0.52, 5.34, hW, rf + 0.52, 5.34, Math.max(0.06, relG(rf, 5.34)), 0.15, 0xffe49c);
  }
  // Fine horizontal wire-grid fence rails along front retaining wall + return fence along driveway edge + grounded PA speaker perched squarely on the corner post! (025030463_01.jpg & 030533616_10.jpg!)
  for (const hOff of [0.36, 0.72, 1.08, 1.40]) {
    grp.add(lotBox(THREE, lot, -12.5, -1.6, 5.54, 5.56, lawnH + hOff - 0.23, lawnH + hOff - 0.21, mats.darkFascia));
    grp.add(lotBox(THREE, lot, -1.68, -1.64, 5.56, 10.6, lawnH + hOff - 0.23, lawnH + hOff - 0.21, mats.darkFascia));
  }
  for (let drf = 6.2; drf <= 10.6; drf += 0.88) {
    grp.add(lotBox(THREE, lot, -1.69, -1.63, drf - 0.025, drf + 0.025, lawnH, lawnH + 1.18, mats.darkFascia));
    lights.addLine(-1.60, drf, lawnH, -1.60, drf, lawnH + 1.18, 0.18, k => (k % 2 === 0 ? 0xfff6d8 : 0xffcc44), 'twinkle');
  }
  // Grounded black portable PA speaker resting squarely on top of the corner wooden post at d = 10.55!
  grp.add(lotBox(THREE, lot, -1.72, -1.58, 10.48, 10.62, lawnH, lawnH + 1.22, mats.darkFascia));
  grp.add(lotBox(THREE, lot, -1.80, -1.50, 10.36, 10.74, lawnH + 1.22, lawnH + 1.48, mats.dark));
  grp.add(lotBox(THREE, lot, -1.72, -1.58, 10.48, 10.62, lawnH + 1.48, lawnH + 1.54, mats.darkFascia));
  // Vertical warm-white lights + white snowflakes along the LEFT DRIVEWAY retaining wall return (030533616_06.jpg!)
  for (let df = 5.8; df <= 12.4; df += 0.38) {
    lights.addLine(-1.46, df, lawnH + 1.25, -1.46, df, 0.12, 0.18, k => (k % 3 === 0 ? 0xffd866 : 0xfff6d8), 'twinkle');
  }
  // Giant glowing white snowflakes mounted directly on the retaining wall face (024625835_02.jpg & 030533616_06.jpg!)
  const flakeWhiteMat = new THREE.MeshBasicMaterial({ map: makeSnowflakeTex(api, '#f4faff'), transparent: true, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false });
  const flakeBlueMat = new THREE.MeshBasicMaterial({ map: makeSnowflakeTex(api, '#66ccff'), transparent: true, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false });
  for (const rFl of [-10.8, -8.2, -5.0, -3.2]) {
    const hW = Math.max(0.45, relG(rFl, 5.32) + 0.46);
    addPlane(THREE, g, lot, rFl, 5.30, hW, 0.85, 0.85, flakeWhiteMat);
  }
  // Two snowflakes facing onto the driveway along the return retaining wall (025030463_05.jpg & 030533616_04.jpg!)
  addPlane(THREE, g, lot, -1.44, 7.95, 0.58, 0.84, 0.84, flakeWhiteMat, 0, Math.PI / 2);
  addPlane(THREE, g, lot, -1.44, 10.6, 0.58, 0.84, 0.84, flakeWhiteMat, 0, Math.PI / 2);

  // REAL VERTICAL BLACK "Christmas on Spadra" QR EASEL SIGN + RED/WHITE WOODEN ANCHOR BLOCK + MUNICIPAL WATER METER BOX! (PXL_20261129_025440091.jpg!)
  grp.add(lotBox(THREE, lot, -2.95, -2.48, 5.15, 5.34, 0.05, 0.16, mats.snowGlow));
  grp.add(lotBox(THREE, lot, -3.15, -2.95, 5.15, 5.34, 0.05, 0.16, mats.redGlow));
  // Recessed concrete municipal WATER METER utility box at driveway corner (exact 025440091.jpg!)
  grp.add(lotBox(THREE, lot, -1.72, -1.32, 4.86, 5.36, 0.06, 0.095, mats.stoneWall));
  grp.add(lotBox(THREE, lot, -1.60, -1.44, 5.02, 5.20, 0.09, 0.11, mats.darkFascia));
  const spadraEaselTex = api.canvasTex(384, 512, c => {
    c.fillStyle = '#0c0e12'; c.fillRect(0, 0, 384, 512);
    c.strokeStyle = '#282d36'; c.lineWidth = 4; c.strokeRect(4, 4, 376, 504);
    // Golden twinkling starry night sky
    c.fillStyle = '#ffe588';
    for (const [sx, sy] of [[84, 54], [128, 38], [156, 72], [250, 48], [294, 66], [108, 92], [278, 94], [182, 56]]) {
      c.beginPath(); c.arc(sx, sy, 4.5, 0, Math.PI * 2); c.fill();
    }
    // Dotted fairy-light center mega-tree + star + 2 side mega-trees (matching 025440091.jpg illustration!)
    c.strokeStyle = '#e8f0ff'; c.lineWidth = 3;
    c.beginPath(); c.moveTo(212, 42); c.lineTo(246, 134); c.lineTo(178, 134); c.closePath(); c.stroke();
    c.fillStyle = '#ffe588'; c.beginPath(); c.arc(212, 36, 9, 0, Math.PI * 2); c.fill();
    for (const [tx, col] of [[104, '#33dd77'], [134, '#ee4455']]) {
      c.strokeStyle = col; c.lineWidth = 3;
      c.beginPath(); c.moveTo(tx, 84); c.lineTo(tx + 14, 134); c.lineTo(tx - 14, 134); c.closePath(); c.stroke();
    }
    // Dotted house silhouette + 2 smiling cyan-green face-trees
    c.fillStyle = '#1d222c'; c.fillRect(72, 134, 240, 88);
    c.strokeStyle = '#ffebaa'; c.lineWidth = 3; c.setLineDash([4, 4]); c.strokeRect(72, 134, 240, 88); c.setLineDash([]);
    for (const fx of [158, 250]) {
      c.strokeStyle = '#44eeff'; c.lineWidth = 3;
      c.beginPath(); c.moveTo(fx, 144); c.lineTo(fx + 18, 178); c.lineTo(fx - 18, 178); c.closePath(); c.stroke();
    }
    // Signature red cursive "Christmas on Spadra" title!
    c.fillStyle = '#ff4455'; c.font = 'italic bold 34px Georgia, serif'; c.textAlign = 'center';
    c.fillText('Christmas on Spadra', 192, 224);
    // Mini book cover sticker tucked on the left edge (exact 025440091.jpg!)
    c.fillStyle = '#283652'; c.fillRect(18, 332, 42, 46);
    c.fillStyle = '#ffe088'; c.fillRect(24, 344, 30, 22);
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
    for (const [qx, lbl, qCol] of [[24, 'Buy My Book!', '#111827'], [142, 'Pay · Support', '#3344aa'], [260, '@CHRISTMASONSPADRA', '#111827']]) {
      c.fillText(lbl, qx + 48, 404);
      c.fillStyle = '#ffffff'; c.fillRect(qx, 412, 96, 86);
      c.fillStyle = qCol;
      for (let py = 0; py < 6; py++) for (let px = 0; px < 6; px++) {
        if ((px * 5 + py * 3 + qx) % 2 === 0) c.fillRect(qx + 8 + px * 13, 418 + py * 12, 9, 9);
      }
      c.fillStyle = '#dce4f0';
    }
  });
  addPlane(THREE, g, lot, -2.05, 5.26, 0.78, 0.92, 1.24, new THREE.MeshBasicMaterial({ map: spadraEaselTex, side: THREE.DoubleSide }));
  // WIDE BACKLIT WHITE "TUNE TO FM / 88.3" SIGN + CURVED RED "NORTH POLE EXPRESS POST" MAILBOX + HANGING WHITE "Santa Mail" PLAQUE! (030533616_04.jpg & 025440091.jpg!)
  {
    const fmTex = api.canvasTex(320, 224, c => {
      c.fillStyle = '#f6f8fc'; c.fillRect(0, 0, 320, 224);
      c.strokeStyle = '#c8d0dc'; c.lineWidth = 6; c.strokeRect(4, 4, 312, 216);
      c.fillStyle = '#141820'; c.font = '900 44px Impact, Arial Black, sans-serif'; c.textAlign = 'center';
      c.fillText('TUNE TO FM', 160, 68);
      c.font = 'italic 900 124px Impact, Arial Black, sans-serif';
      c.fillText('88.3', 160, 198);
    });
    addPlane(THREE, g, lot, -1.46, 6.55, 0.56, 1.22, 0.84, new THREE.MeshBasicMaterial({ map: fmTex, side: THREE.DoubleSide }), 0, Math.PI / 2);
  }
  // Wooden 4x4 corner post + curved red NORTH POLE EXPRESS POST mailbox + hanging white "Santa Mail" metal plaque below!
  grp.add(lotBox(THREE, lot, -1.68, -1.52, 5.48, 5.64, 0.08, 1.18, mats.bark));
  grp.add(lotBox(THREE, lot, -1.72, -1.46, 5.40, 5.78, 0.92, 1.22, mats.redGlow));
  const mbTop = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.38, 10), mats.redGlow);
  const pMbt = lot.p3(-1.59, 5.59, 1.22); mbTop.position.set(pMbt[0], pMbt[1], pMbt[2]); mbTop.rotation.x = Math.PI / 2; grp.add(mbTop);
  addPlane(THREE, g, lot, -1.44, 5.59, 1.08, 0.36, 0.24, new THREE.MeshBasicMaterial({ map: api.labelTex('NORTH POLE\nEXPRESS POST', '#b81834', '#fff5cc', 160, 100, 17), side: THREE.DoubleSide }), 0, Math.PI / 2);
  addPlane(THREE, g, lot, -1.45, 5.58, 0.66, 0.32, 0.24, new THREE.MeshBasicMaterial({ map: api.labelTex('Santa Mail\nSPECIAL DELIVERY', '#f4f0e8', '#b81828', 160, 110, 16), side: THREE.DoubleSide }), 0, Math.PI / 2);
  // Illustrated red Instagram/Charity board & green Story Book poster along front retaining wall (visible in 024625835_02.jpg!)
  {
    const redBoardTex = api.canvasTex(192, 256, c => {
      c.fillStyle = '#c42030'; c.fillRect(0, 0, 192, 256);
      c.strokeStyle = '#ffd8cc'; c.lineWidth = 5; c.strokeRect(6, 6, 180, 244);
      c.fillStyle = '#ffffff'; c.font = 'bold 18px sans-serif'; c.textAlign = 'center';
      c.fillText('FOLLOW US ON', 96, 36); c.fillText('INSTAGRAM!', 96, 58);
      c.fillStyle = '#fff5ee'; c.beginPath(); c.arc(96, 114, 34, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#c42030'; c.font = 'bold 26px Georgia, serif'; c.fillText('★', 96, 124);
      c.fillStyle = '#ffffff'; c.fillRect(54, 162, 84, 70);
      c.fillStyle = '#181c22';
      for (let py = 0; py < 5; py++) for (let px = 0; px < 6; px++) {
        if ((px * 3 + py * 5) % 2 === 0) c.fillRect(60 + px * 12, 168 + py * 12, 9, 9);
      }
    });
    const greenBoardTex = api.canvasTex(192, 256, c => {
      c.fillStyle = '#1e8c42'; c.fillRect(0, 0, 192, 256);
      c.strokeStyle = '#d8ffe2'; c.lineWidth = 5; c.strokeRect(6, 6, 180, 244);
      c.fillStyle = '#ffffff'; c.font = 'italic bold 20px Georgia, serif'; c.textAlign = 'center';
      c.fillText('Christmas', 96, 38); c.fillText('on Spadra', 96, 62);
      c.fillStyle = '#fff6dc'; c.fillRect(42, 78, 108, 76);
      c.fillStyle = '#c82030'; c.fillRect(52, 88, 88, 56);
      c.fillStyle = '#ffe588'; c.font = 'bold 14px sans-serif'; c.fillText('STORY BOOK', 96, 120);
      c.fillStyle = '#ffffff'; c.fillRect(56, 168, 80, 68);
      c.fillStyle = '#142018';
      for (let py = 0; py < 5; py++) for (let px = 0; px < 5; px++) {
        if ((px * 5 + py * 3) % 2 === 0) c.fillRect(64 + px * 13, 174 + py * 12, 9, 9);
      }
    });
    addPlane(THREE, g, lot, -4.4, 5.26, 0.68, 0.66, 0.92, new THREE.MeshBasicMaterial({ map: redBoardTex, side: THREE.DoubleSide }));
    addPlane(THREE, g, lot, -6.2, 5.26, 0.78, 0.62, 0.92, new THREE.MeshBasicMaterial({ map: greenBoardTex, side: THREE.DoubleSide }));
  }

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
  // Dense shoulder-to-shoulder row of 30 glowing CANDY-CANE BORDER STAKES + 5 black solar pathway spotlights edging the left concrete walkway! (025128474.MP.jpg!)
  for (let ci = 0; ci < 30; ci++) {
    const dc = 7.4 + ci * 0.275;
    const rc = -3.45;
    const cane = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.78, 6), candyMat);
    const pC = lot.p3(rc, dc, lawnH + 0.39); cane.position.set(pC[0], pC[1], pC[2]); g.add(cane);
    const hook = new THREE.Mesh(new THREE.TorusGeometry(0.08, 0.024, 6, 10, Math.PI), candyMat);
    const pH = lot.p3(rc, dc + 0.08, lawnH + 0.78); hook.position.set(pH[0], pH[1], pH[2]); hook.rotation.y = lot.rotY; g.add(hook);
    lights.pushStatic(lot.p3(rc, dc, lawnH + 0.86), ci % 2 === 0 ? 0xff3344 : 0xfff4dd, 0.94);
    if (ci % 6 === 2) {
      const sp = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.022, 0.34, 6), mats.dark);
      const pSp = lot.p3(rc + 0.09, dc, lawnH + 0.17); sp.position.set(pSp[0], pSp[1], pSp[2]); grp.add(sp);
    }
  }

  // Real glowing red "SANTA COMES IN 27 DAYS" LED Countdown Sign overlooking the front yard — cleanly raised above the fence rail with glowing icy-blue globe finial & bearded Santa gnome at foot! (024950362_07.jpg & _08.jpg!)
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
    addPlane(THREE, g, lot, -5.42, 6.75, lawnH + 1.62, 0.88, 1.10, new THREE.MeshBasicMaterial({ map: cdTex, side: THREE.DoubleSide }));
    const cdPole = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 2.28, 10), candyMat);
    const pCp = lot.p3(-5.92, 6.76, lawnH + 1.14); cdPole.position.set(pCp[0], pCp[1], pCp[2]); g.add(cdPole);
    const cdFin = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 6), mats.iceBlueGlow);
    const pCf = lot.p3(-5.92, 6.76, lawnH + 2.32); cdFin.position.set(pCf[0], pCf[1], pCf[2]); grp.add(cdFin);
    lights.pushStatic(pCf, 0x88e4ff, 1.3);
    // Cute bearded Santa gnome standing right at the foot of the countdown post (024950362_07.jpg!)
    const gBody = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.18, 0.44, 8), mats.snowGlow);
    const pGb = lot.p3(-5.92, 6.50, lawnH + 0.22); gBody.position.set(pGb[0], pGb[1], pGb[2]); grp.add(gBody);
    const gFace = new THREE.Mesh(new THREE.SphereGeometry(0.13, 8, 6), mats.peach);
    gFace.position.set(pGb[0], pGb[1] + 0.24, pGb[2]); grp.add(gFace);
    const gHat = new THREE.Mesh(new THREE.ConeGeometry(0.15, 0.34, 8), mats.redGlow);
    gHat.position.set(pGb[0], pGb[1] + 0.48, pGb[2]); grp.add(gHat);
  }

  // Glowing silver-white "Peace" light sculpture + towering glowing 3D star-on-a-pole (025128474.MP.jpg!)
  {
    const peaceTex = api.canvasTex(256, 128, c => {
      c.clearRect(0, 0, 256, 128);
      c.font = 'italic bold 78px Georgia, serif'; c.textAlign = 'center';
      c.shadowColor = '#aaddff'; c.shadowBlur = 14;
      c.fillStyle = '#eef8ff'; c.fillText('Peace', 128, 92);
    });
    const peaceMat = new THREE.MeshBasicMaterial({ map: peaceTex, transparent: true, opacity: 0.96, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
    nightPools.push({ mat: peaceMat, nightOp: 0.96 });
    addPlane(THREE, g, lot, -6.2, 11.4, lawnH + 0.92, 1.48, 0.74, peaceMat);
    // Glowing giant peppermint lollipop & glowing star pole behind Peace (025128474.MP.jpg!)
    const lPol = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 1.45, 7), mats.snowGlow);
    const pLp = lot.p3(-7.6, 11.0, lawnH + 0.72); lPol.position.set(pLp[0], pLp[1], pLp[2]); grp.add(lPol);
    const lol = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.08, 14), candyMat);
    const pLo = lot.p3(-7.6, 11.0, lawnH + 1.50); lol.position.set(pLo[0], pLo[1], pLo[2]); lol.rotation.z = Math.PI / 2; lol.rotation.y = lot.rotY; g.add(lol);
    const stPol = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 1.85, 7), mats.chromeMetal);
    const pSp = lot.p3(-5.8, 12.6, lawnH + 0.92); stPol.position.set(pSp[0], pSp[1], pSp[2]); grp.add(stPol);
    addPlane(THREE, g, lot, -5.8, 12.55, lawnH + 1.95, 0.92, 0.92, starMat);
  }

  // MAXIMALIST IP-SAFE BLOW-MOLD YARD WONDERLAND ON TERRACED LEFT LAWN (025128474.MP.jpg & 024950362_08.jpg!)
  addYardBlowMoldTrain(THREE, grp, lot, -6.8, 9.0, lawnH, mats, lights);
  // Tall 1.45 m upright glowing candy-cane light pole behind SANTA R.R. + fluffy winter owl in Santa hat & green scarf + crouching baby fawn! (025128474.MP.jpg!)
  {
    const tallCane = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.065, 1.38, 9), candyMat);
    const pTc = lot.p3(-6.95, 10.25, lawnH + 0.69); tallCane.position.set(pTc[0], pTc[1], pTc[2]); g.add(tallCane);
    const tallHook = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.065, 8, 12, Math.PI), candyMat);
    const pTh = lot.p3(-6.95, 10.43, lawnH + 1.38); tallHook.position.set(pTh[0], pTh[1], pTh[2]); tallHook.rotation.y = lot.rotY; g.add(tallHook);
    lights.pushStatic(lot.p3(-6.95, 10.25, lawnH + 1.56), 0xfff4dd, 1.25);
    // Fluffy brown-and-white winter owl wearing a red Santa hat & green scarf on far-left lawn!
    const pOw = lot.p3(-8.45, 7.95, lawnH + 0.34);
    const owB = new THREE.Mesh(new THREE.SphereGeometry(0.24, 9, 7), mats.reindeerTan); owB.position.set(pOw[0], pOw[1], pOw[2]); owB.scale.set(0.95, 1.25, 0.9); grp.add(owB);
    const owBel = new THREE.Mesh(new THREE.SphereGeometry(0.17, 8, 6), mats.creamTrim); owBel.position.set(pOw[0], pOw[1] - 0.02, pOw[2] - 0.12); grp.add(owBel);
    const owScf = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.04, 6, 12), mats.elfGreen); owScf.position.set(pOw[0], pOw[1] + 0.16, pOw[2]); owScf.rotation.x = Math.PI / 2; grp.add(owScf);
    const owHat = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.32, 8), mats.redGlow); owHat.position.set(pOw[0], pOw[1] + 0.42, pOw[2]); grp.add(owHat);
    // Cute crouching baby fawn beside the walkway candy canes & burlap coal sack!
    addSculptedReindeer(THREE, grp, lot, -4.15, 8.68, lawnH - 0.14, 0.38, mats);
    // Classic glowing green ceramic-style Christmas tree with colorful pin-bulbs + lush planted poinsettia holiday shrub beside the snowmen!
    const cerT = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.95, 10), mats.elfGreen);
    const pCt = lot.p3(-4.58, 12.92, lawnH + 0.48); cerT.position.set(pCt[0], pCt[1], pCt[2]); grp.add(cerT);
    for (let bi = 0; bi < 12; bi++) {
      const a = bi * 1.15, u = bi / 12;
      lights.pushStatic(lot.p3(-4.58 + Math.cos(a) * 0.30 * (1 - u), 12.92 + Math.sin(a) * 0.30 * (1 - u), lawnH + 0.18 + u * 0.72), MULTI_PAL[bi % MULTI_PAL.length], 1.15);
    }
    const pShr = lot.p3(-4.02, 14.35, lawnH + 0.62);
    const shr = new THREE.Mesh(new THREE.DodecahedronGeometry(0.55, 0), mats.leafCanopy); shr.position.set(pShr[0], pShr[1], pShr[2]); shr.scale.set(0.85, 1.35, 0.85); grp.add(shr);
    for (let k = 0; k < 8; k++) {
      const a = k * 0.8;
      lights.pushStatic(lot.p3(-4.02 + Math.cos(a) * 0.42, 14.35 + Math.sin(a) * 0.42, lawnH + 0.30 + (k % 4) * 0.25), k % 2 === 0 ? 0xff2842 : 0xffe490, 1.1);
    }
  }
  addSculptedReindeer(THREE, grp, lot, -4.6, 9.5, lawnH, 0.72, mats);
  addSculptedReindeer(THREE, grp, lot, -5.5, 10.3, lawnH, 0.68, mats);
  addSculptedReindeer(THREE, grp, lot, -7.8, 10.6, lawnH, 0.64, mats);
  addSculptedReindeer(THREE, grp, lot, -8.5, 11.4, lawnH, 0.60, mats);
  // 6 glowing choir carolers in varied robes + glowing Victorian lamppost beside them!
  for (const [rc, dc, sc, rM] of [
    [-4.3, 11.0, 0.88, null], [-4.8, 11.6, 0.84, mats.redGlow], [-5.4, 11.9, 0.86, null],
    [-6.1, 12.1, 0.82, mats.elfGreen], [-6.8, 11.7, 0.85, null], [-7.4, 12.2, 0.80, mats.redGlow],
  ]) {
    addBlowMoldCarolers(THREE, grp, lot, rc, dc, lawnH, sc, mats, rM);
  }
  {
    const lp = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.055, 1.85, 7), mats.darkFascia);
    const pL = lot.p3(-5.0, 12.9, lawnH + 0.92); lp.position.set(pL[0], pL[1], pL[2]); grp.add(lp);
    const gl = new THREE.Mesh(new THREE.SphereGeometry(0.15, 8, 6), mats.starWarm);
    const pG = lot.p3(-5.0, 12.9, lawnH + 1.90); gl.position.set(pG[0], pG[1], pG[2]); grp.add(gl);
    lights.pushStatic(pG, 0xffe49a, 1.3);
  }
  // Wooden park bench holding the 2 glowing snowmen + Classic Red Sleigh on golden runners beside the front walkway! (024950362_07.jpg!)
  grp.add(lotBox(THREE, lot, -5.45, -3.95, 13.35, 13.85, lawnH + 0.30, lawnH + 0.38, mats.bark));
  grp.add(lotBox(THREE, lot, -5.45, -3.95, 13.78, 13.86, lawnH + 0.38, lawnH + 0.78, mats.bark));
  for (const rLg of [-5.35, -4.05]) grp.add(lotBox(THREE, lot, rLg - 0.05, rLg + 0.05, 13.38, 13.82, lawnH, lawnH + 0.32, mats.dark));
  addSculptedSnowman(THREE, grp, lot, -4.35, 13.55, lawnH + 0.34, 0.58, mats);
  addSculptedSnowman(THREE, grp, lot, -5.05, 13.60, lawnH + 0.34, 0.44, mats);
  // Classic Red Sleigh on golden runners + single jolly seated Santa & overflowing golden gift sack right along the porch walkway! (024950362_07.jpg!)
  {
    const rs = -4.08, ds = 12.15;
    for (const dr of [-0.30, 0.30]) {
      grp.add(lotBox(THREE, lot, rs + dr - 0.03, rs + dr + 0.03, ds - 0.56, ds + 0.56, lawnH + 0.02, lawnH + 0.08, mats.gold));
    }
    grp.add(lotBox(THREE, lot, rs - 0.34, rs + 0.34, ds - 0.48, ds + 0.48, lawnH + 0.16, lawnH + 0.52, mats.redGlow));
    grp.add(lotBox(THREE, lot, rs - 0.36, rs + 0.36, ds + 0.38, ds + 0.52, lawnH + 0.50, lawnH + 0.88, mats.redGlow));
    grp.add(lotBox(THREE, lot, rs - 0.37, rs + 0.37, ds - 0.50, ds + 0.54, lawnH + 0.50, lawnH + 0.56, mats.gold));
    // Single sculpted Santa seated cleanly inside the sleigh + golden gift sack behind him!
    const sTor = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.22, 0.46, 10), mats.redGlow);
    const pSt = lot.p3(rs, ds - 0.06, lawnH + 0.68); sTor.position.set(pSt[0], pSt[1], pSt[2]); grp.add(sTor);
    const sHd = new THREE.Mesh(new THREE.SphereGeometry(0.14, 9, 7), mats.peach);
    sHd.position.set(pSt[0], pSt[1] + 0.30, pSt[2]); grp.add(sHd);
    const sBd = new THREE.Mesh(new THREE.SphereGeometry(0.12, 8, 6), mats.snowGlow);
    const pSb = lot.p3(rs, ds - 0.16, lawnH + 0.88); sBd.position.set(pSb[0], pSb[1], pSb[2]); grp.add(sBd);
    const sHat = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.30, 8), mats.redGlow);
    sHat.position.set(pSt[0], pSt[1] + 0.52, pSt[2]); grp.add(sHat);
    const sack = new THREE.Mesh(new THREE.SphereGeometry(0.22, 8, 6), mats.reindeerTan);
    const pSk = lot.p3(rs, ds + 0.24, lawnH + 0.66); sack.position.set(pSk[0], pSk[1], pSk[2]); grp.add(sack);
  }
  addSantaAndMrsClaus(THREE, grp, lot, -8.8, 9.4, lawnH, 0.74, mats);
  // 2 Glowing Blow-Mold Penguins + 2 Cute White Winter Geese with Red Scarves in foreground grass! (024950362_07.jpg & _08.jpg!)
  for (const [rp, dp, sc] of [[-4.75, 8.2, 0.92], [-5.25, 7.6, 0.76]]) {
    const bd = new THREE.Mesh(new THREE.CylinderGeometry(0.14 * sc, 0.19 * sc, 0.52 * sc, 10), mats.dark);
    const pp = lot.p3(rp, dp, lawnH + 0.26 * sc); bd.position.set(pp[0], pp[1], pp[2]); grp.add(bd);
    const bel = new THREE.Mesh(new THREE.SphereGeometry(0.14 * sc, 8, 6), mats.snowGlow);
    const pb = lot.p3(rp, dp - 0.09 * sc, lawnH + 0.24 * sc); bel.position.set(pb[0], pb[1], pb[2]); bel.scale.set(0.9, 1.4, 0.6); grp.add(bel);
    const hd = new THREE.Mesh(new THREE.SphereGeometry(0.13 * sc, 8, 6), mats.dark);
    hd.position.set(pp[0], pp[1] + 0.30 * sc, pp[2]); grp.add(hd);
    const bk = new THREE.Mesh(new THREE.ConeGeometry(0.045 * sc, 0.12 * sc, 6), mats.bulbOrange);
    const pbk = lot.p3(rp, dp - 0.15 * sc, lawnH + 0.55 * sc); bk.position.set(pbk[0], pbk[1], pbk[2]); bk.rotation.x = -Math.PI / 2; grp.add(bk);
  }
  for (const [rg, dg] of [[-6.15, 7.1], [-6.58, 7.25]]) {
    const bd = new THREE.Mesh(new THREE.SphereGeometry(0.14, 8, 6), mats.snowGlow);
    const pg = lot.p3(rg, dg, lawnH + 0.14); bd.position.set(pg[0], pg[1], pg[2]); bd.scale.set(0.85, 0.85, 1.35); grp.add(bd);
    const nk = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.055, 0.28, 7), mats.snowGlow);
    nk.position.set(pg[0], pg[1] + 0.20, pg[2]); grp.add(nk);
    const scf = new THREE.Mesh(new THREE.TorusGeometry(0.055, 0.02, 5, 10), mats.redGlow);
    scf.position.set(pg[0], pg[1] + 0.18, pg[2]); scf.rotation.x = Math.PI / 2; grp.add(scf);
    const bk = new THREE.Mesh(new THREE.ConeGeometry(0.032, 0.09, 5), mats.bulbOrange);
    const pBk = lot.p3(rg, dg - 0.08, lawnH + 0.44); bk.position.set(pBk[0], pBk[1], pBk[2]); bk.rotation.x = -Math.PI / 2; grp.add(bk);
  }
  // Giant Burlap "SANTA'S BAG OF COAL" Sack + Vintage "SANTA'S WORKSHOP" Yard Signpost + Polka-Dot Gift w/ Sleepy Cream Pup & Green Mailbox! (024950362_07.jpg!)
  {
    const coalMesh = lotBox(THREE, lot, -4.42, -3.96, 9.15, 9.52, lawnH, lawnH + 0.72, mats.reindeerTan);
    grp.add(coalMesh);
    addPlane(THREE, g, lot, -4.19, 9.13, lawnH + 0.36, 0.44, 0.68, new THREE.MeshBasicMaterial({ map: makeCoalSackTex(api), side: THREE.DoubleSide }));
    // Green polka-dot gift box + sleepy cream winter pup + vintage white/red "SANTA'S WORKSHOP" yard plaque + green mailbox on candy-cane post!
    grp.add(lotBox(THREE, lot, -4.08, -3.58, 7.65, 8.15, lawnH, lawnH + 0.44, mats.elfGreen));
    grp.add(lotBox(THREE, lot, -4.10, -3.56, 7.84, 7.96, lawnH, lawnH + 0.46, mats.redGlow));
    const pup = new THREE.Mesh(new THREE.SphereGeometry(0.16, 8, 6), mats.creamTrim);
    const pPu = lot.p3(-3.83, 7.88, lawnH + 0.54); pup.position.set(pPu[0], pPu[1], pPu[2]); pup.scale.set(1.25, 0.68, 0.92); grp.add(pup);
    addPlane(THREE, g, lot, -3.83, 7.95, lawnH + 0.92, 0.52, 0.38, new THREE.MeshBasicMaterial({ map: api.labelTex("SANTA'S\nWORKSHOP", '#f6f2e8', '#b81c28', 160, 120, 22), side: THREE.DoubleSide }));
    const mbPole = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.85, 7), candyMat);
    const pMb = lot.p3(-3.55, 8.18, lawnH + 0.42); mbPole.position.set(pMb[0], pMb[1], pMb[2]); g.add(mbPole);
    grp.add(lotBox(THREE, lot, -3.68, -3.42, 8.05, 8.32, lawnH + 0.74, lawnH + 0.96, mats.elfGreen));
  }
  // Glowing Holiday Turkey wearing a Santa Hat + cluster of 5 colorful glowing mini mushrooms in front-right lawn corner! (024950362_10.jpg!)
  {
    const tB = new THREE.Mesh(new THREE.SphereGeometry(0.18, 8, 6), mats.reindeerTan);
    const pT = lot.p3(-2.65, 7.45, lawnH + 0.22); tB.position.set(pT[0], pT[1], pT[2]); grp.add(tB);
    const tTail = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.06, 9, 1, false, 0, Math.PI), mats.bulbOrange);
    const pTl = lot.p3(-2.65, 7.60, lawnH + 0.32); tTail.position.set(pTl[0], pTl[1], pTl[2]); tTail.rotation.x = Math.PI / 2; grp.add(tTail);
    const tHat = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.20, 7), mats.redGlow);
    tHat.position.set(pT[0], pT[1] + 0.26, pT[2]); grp.add(tHat);
    const mushMats = [mats.bulbRed, mats.bulbGreen, mats.bulbYellow, mats.bulbBlue, mats.bulbOrange];
    for (const [mi, rm, dm, mh] of [[0, -2.35, 7.9, 0.22], [1, -2.85, 8.1, 0.18], [2, -2.55, 8.4, 0.20], [3, -3.05, 7.7, 0.16], [4, -2.20, 8.5, 0.19]]) {
      const st = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.04, mh, 6), mats.snowGlow);
      const pm = lot.p3(rm, dm, lawnH + mh * 0.5); st.position.set(pm[0], pm[1], pm[2]); grp.add(st);
      const cap = new THREE.Mesh(new THREE.SphereGeometry(0.095, 8, 6, 0, Math.PI * 2, 0, Math.PI * 0.55), mushMats[mi]);
      cap.position.set(pm[0], pm[1] + mh * 0.48, pm[2]); grp.add(cap);
    }
  }
  // Stacked illuminated gift-box tower beside the countdown sign (024950362_08.jpg!)
  for (const [dh, sz, bm] of [[0, 0.56, mats.redGlow], [0.56, 0.44, mats.elfGreen], [1.00, 0.34, mats.bulbBlue]]) {
    grp.add(lotBox(THREE, lot, -4.5 - sz * 0.5, -4.5 + sz * 0.5, 7.3 - sz * 0.5, 7.3 + sz * 0.5, lawnH + dh, lawnH + dh + sz, bm));
    grp.add(lotBox(THREE, lot, -4.5 - sz * 0.52, -4.5 + sz * 0.52, 7.3 - sz * 0.1, 7.3 + sz * 0.1, lawnH + dh, lawnH + dh + sz + 0.02, mats.gold));
  }
  // Sculpted glowing Santa holding the "SANTA STOP HERE" octagonal sign at front-left lawn (025128474.MP.jpg!)
  addSantaAndMrsClaus(THREE, grp, lot, -6.2, 7.8, lawnH, 0.52, mats);
  addPlane(THREE, g, lot, -6.5, 7.35, lawnH + 0.68, 0.58, 0.58, new THREE.MeshBasicMaterial({ map: api.labelTex('SANTA\nSTOP\nHERE', '#c81e2c', '#ffffff', 128, 128, 28), side: THREE.DoubleSide }));
  // Glowing ruffled mini evergreen trees & 3 blazing multicolor-lit fan-shaped flowering bushes along the house front! (024950362_07.jpg & _08.jpg!)
  addRuffledLitTree(THREE, grp, lot, -4.4, 14.3, lawnH, 1.65, 0.52, 0x1ee862, mats, lights);
  addRuffledLitTree(THREE, grp, lot, -9.8, 12.6, lawnH, 1.85, 0.58, 0x2288ff, mats, lights);
  for (const [rfb, dfb] of [[-9.4, 14.7], [-6.6, 14.7], [-4.15, 14.9]]) {
    for (let bi = -3; bi <= 3; bi++) {
      const ang = bi * 0.24;
      const br = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.038, 1.85, 5), mats.bark);
      const pBr = lot.p3(rfb + Math.sin(ang) * 0.65, dfb, lawnH + 0.90);
      br.position.set(pBr[0], pBr[1], pBr[2]); br.rotation.order = 'YXZ'; br.rotation.y = lot.rotY; br.rotation.x = ang; grp.add(br);
      lights.addLine(rfb, dfb, lawnH + 0.22, rfb + Math.sin(ang) * 1.15, dfb - 0.12, lawnH + 1.95 - Math.abs(bi) * 0.14, 0.16, k => MULTI_PAL[(k + Math.abs(bi)) % MULTI_PAL.length], 'twinkle');
    }
  }

  // 3x DENSER multicolor jewel-toned fairy-light carpet across the entire terraced left lawn! (025128474.MP.jpg!)
  const grassStep = api.LOWMEM ? 0.58 : 0.34;
  for (let rg = -11.8; rg <= -3.6; rg += grassStep) {
    for (let dg = 6.0; dg <= 15.0; dg += grassStep) {
      if (R() < 0.72) {
        const w = lot.p3(rg + (R() - 0.5) * 0.24, dg + (R() - 0.5) * 0.24, lawnH + 0.12 + R() * 0.28);
        const hex = MULTI_PAL[(R() * MULTI_PAL.length) | 0];
        if (R() < 0.22) lights.pushAnim(w, hex, 'twinkle', rg, dg, R() * 6.28);
        else lights.pushStatic(w, hex, 1.08);
      }
    }
  }
  // Dense glowing multicolor lit garden trees/bushes along the left living-wing porch (024950362_08.jpg!)
  for (const [rb, db] of [[-10.4, 13.8], [-8.2, 13.8], [-6.2, 14.0], [-4.6, 14.2]]) {
    for (let k = 0; k < 56; k++) {
      const a = R() * Math.PI * 2, rad = 0.20 + R() * 0.92, hh = lawnH + 0.35 + R() * 2.1;
      lights.pushStatic(lot.p3(rb + Math.cos(a) * rad, db + Math.sin(a) * rad, hh), MULTI_PAL[(R() * MULTI_PAL.length) | 0], 1.15);
    }
  }
  // Lush tropical Bird-of-Paradise / Banana-leaf palms + cluster of 8 giant blue & white snowflakes on far-left! (025128474.MP.jpg!)
  for (const [rl, dl, ang] of [[-11.6, 8.2, 0.3], [-11.4, 9.5, -0.2], [-11.8, 11.2, 0.5], [-10.8, 12.2, -0.4]]) {
    for (let f = 0; f < 5; f++) {
      const a = ang + f * 0.55;
      const lf = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.05, 1.85), f % 2 === 0 ? mats.leafLight : mats.palmFrond);
      const pL = lot.p3(rl + Math.cos(a) * 0.5, dl + Math.sin(a) * 0.5, lawnH + 1.8 + f * 0.35);
      lf.position.set(pL[0], pL[1], pL[2]); lf.rotation.set(-0.55, a, 0.25); grp.add(lf);
    }
  }
  for (const [rf, df, hf, sz, mat] of [
    [-11.4, 8.2, lawnH + 2.1, 1.05, flakeBlueMat], [-10.6, 9.2, lawnH + 2.9, 1.12, flakeWhiteMat],
    [-11.8, 10.2, lawnH + 1.7, 0.98, flakeWhiteMat], [-10.2, 10.8, lawnH + 2.5, 1.08, flakeBlueMat],
    [-11.2, 11.8, lawnH + 3.2, 1.00, flakeWhiteMat], [-9.4, 11.6, lawnH + 2.2, 0.95, flakeBlueMat],
    [-10.8, 7.4, lawnH + 1.4, 0.88, flakeBlueMat], [-9.8, 8.2, lawnH + 3.4, 0.92, flakeWhiteMat],
  ]) {
    addPlane(THREE, g, lot, rf, df, hf, sz, sz, mat);
  }
  // 3 hanging multicolor glowing ornament wreaths with red bows nestled among the far-left snowflakes + far-left background fence/roof curtain lights! (025128474.MP.jpg!)
  for (const [rw, dw, hw] of [[-10.4, 9.0, lawnH + 2.35], [-9.9, 9.7, lawnH + 2.25], [-9.4, 10.4, lawnH + 2.40]]) {
    const wr = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.045, 7, 14), mats.elfGreen);
    const pWr = lot.p3(rw, dw, hw); wr.position.set(pWr[0], pWr[1], pWr[2]); wr.rotation.y = lot.rotY; grp.add(wr);
    const bow = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.09, 0.06), mats.redGlow);
    bow.position.set(pWr[0], pWr[1] + 0.22, pWr[2]); bow.rotation.y = lot.rotY; grp.add(bow);
    lights.pushStatic(lot.p3(rw, dw - 0.04, hw + 0.18), 0xff2842, 1.25);
    lights.pushStatic(lot.p3(rw, dw - 0.04, hw - 0.18), 0xffe044, 1.15);
  }
  // 5 graceful catenary fairy-light festoons draping from the giant left shade-tree canopy down above the sidewalk tunnel! (030533616_10.jpg & 024625835_08.jpg!)
  for (const [r0, d0, h0, r1, d1, h1] of [
    [-11.6, 5.2, 4.4, -7.8, 7.2, 5.8], [-9.8, 4.8, 4.2, -6.2, 6.8, 5.4],
    [-8.2, 4.9, 4.1, -4.6, 7.0, 4.8], [-10.8, 8.2, 5.2, -7.2, 10.4, 6.0], [-9.0, 7.6, 5.0, -5.2, 9.8, 5.2],
  ]) {
    const steps = 14;
    for (let k = 0; k <= steps; k++) {
      const u = k / steps, sag = Math.sin(u * Math.PI) * 0.42;
      const w = lot.p3(r0 + (r1 - r0) * u, d0 + (d1 - d0) * u, h0 + (h1 - h0) * u - sag);
      const hex = k % 3 === 0 ? MULTI_PAL[k % MULTI_PAL.length] : 0xfff2cc;
      if (k % 2 === 0) lights.pushAnim(w, hex, 'twinkle', u, h0, k * 0.5);
      else lights.pushStatic(w, hex, 1.12);
    }
  }
  for (let rbg = -12.6; rbg <= -10.2; rbg += 0.34) {
    lights.addLine(rbg, 14.8, 3.85, rbg, 14.8, 2.55, 0.22, k => (k % 3 === 0 ? 0xff4455 : 0xfff2cc), 'twinkle');
  }

  // =========================================================================
  // 8. REAL MEASURED TREES & MISSION VIEJO STREETLAMP (Street View + LiDAR!)
  // =========================================================================
  addDetailedFanPalm(THREE, grp, lot, -8.0, 7.2, 0.65, 19.2, [0xffe8a8, 0xff2944, 0x2288ff, 0xfff5d4], 0xffe49a, mats, lights, R);
  // Vibrant RED / WHITE / BLUE / GOLD light bands tightly wrapping the left trunk (exact 024625835_08.jpg!)
  for (let hB = 1.6; hB <= 8.4; hB += 0.24) {
    const bandIdx = Math.floor(hB * 1.1) % 4;
    const bandHex = [0xff2842, 0xfff6d8, 0x2288ff, 0xffd866][bandIdx];
    for (let k = 0; k < 8; k++) {
      const a = (k / 8) * Math.PI * 2 + hB;
      lights.pushStatic(lot.p3(-8.0 + Math.cos(a) * 0.36, 7.2 + Math.sin(a) * 0.36, hB), bandHex, 1.15);
    }
  }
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
  // Right 7.0 m fan palm wrapped in dense glowing RED/BLUE/WHITE horizontal light bands + emerald fronds (025030463_01.jpg & 030533616_06.jpg right edge!)
  addDetailedFanPalm(THREE, grp, lot, 6.75, 10.4, 0.05, 7.0, [0xff2842, 0xff2842, 0x2288ff, 0x2288ff, 0xfff5d4], 0x22ee66, mats, lights, R);
  for (let hB = 0.6; hB <= 5.2; hB += 0.24) {
    const bandHex = (Math.floor(hB * 1.4) % 3 === 0) ? 0xff2842 : (Math.floor(hB * 1.4) % 3 === 1 ? 0x2288ff : 0xfff5d8);
    for (let k = 0; k < 8; k++) {
      const a = (k / 8) * Math.PI * 2 + hB;
      lights.pushStatic(lot.p3(6.75 + Math.cos(a) * 0.30, 10.4 + Math.sin(a) * 0.30, hB), bandHex, 1.12);
    }
  }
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

  // =========================================================================
  // 10. REAL-LIFE SPADRA INTERACTIVE EXPERIENCES!
  //     Everything visitors do in real life: Musical Giant Bulbs, Model Train
  //     Whistle & Turbo, Sleigh Photo-Op, Santa's Workshop Gifts, Mail Letter
  //     to Santa, 88.3 FM Light-Show Switcher, Snow Machine Bell & Doorbell!
  // =========================================================================
  // Reusable 3D Sparkle Burst Pool (1 lightweight draw call for all celebrations!)
  const BURST_N = api.LOWMEM ? 28 : 48;
  const burstPos = new Float32Array(BURST_N * 3);
  const burstCol = new Float32Array(BURST_N * 3);
  const burstVel = Array.from({ length: BURST_N }, () => ({ vx: 0, vy: 0, vz: 0, life: 0, max: 1 }));
  const burstGeo = new THREE.BufferGeometry();
  burstGeo.setAttribute('position', new THREE.BufferAttribute(burstPos, 3));
  burstGeo.setAttribute('color', new THREE.BufferAttribute(burstCol, 3));
  const burstPts = new THREE.Points(burstGeo, new THREE.PointsMaterial({
    map: glowTex, vertexColors: true, size: 0.48, sizeAttenuation: true,
    transparent: true, opacity: 0.98, depthWrite: false, blending: THREE.AdditiveBlending,
  }));
  burstPts.frustumCulled = false; burstPts.visible = false; g.add(burstPts);
  let burstActive = false;
  const spawnBurst = (rB, dB, hB, hexArr = [0xffe566, 0xff4466, 0x44ddff, 0x44ff88]) => {
    const p0 = lot.p3(rB, dB, hB);
    const c = new THREE.Color();
    for (let i = 0; i < BURST_N; i++) {
      burstPos[i * 3] = p0[0]; burstPos[i * 3 + 1] = p0[1]; burstPos[i * 3 + 2] = p0[2];
      const a = Math.random() * Math.PI * 2, spd = 1.2 + Math.random() * 2.8;
      burstVel[i] = { vx: Math.cos(a) * spd, vy: 1.8 + Math.random() * 2.8, vz: Math.sin(a) * spd, life: 1.0 + Math.random() * 0.6, max: 1.6 };
      c.setHex(hexArr[i % hexArr.length]);
      burstCol[i * 3] = c.r; burstCol[i * 3 + 1] = c.g; burstCol[i * 3 + 2] = c.b;
    }
    burstGeo.attributes.position.needsUpdate = true;
    burstGeo.attributes.color.needsUpdate = true;
    burstPts.visible = true; burstActive = true;
  };

  // Animated 3D Flying Letter to Santa (arcs into the NORTH POLE EXPRESS POST mailbox!)
  const letterGrp = new THREE.Group();
  letterGrp.add(new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.025, 0.18), mats.snowGlow));
  const wax = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.035, 8), mats.redGlow);
  wax.position.y = 0.01; letterGrp.add(wax);
  letterGrp.visible = false; g.add(letterGrp);
  const letterAnim = { active: false, u: 0, p0: [0, 0, 0], p1: lot.p3(-1.59, 5.59, 1.12) };

  // Interactive runtime state
  const SHOW_NAMES = ['✨ Classic Spadra Gold & Ice', '🍬 Candy Cane Red & White Chase', '🌈 Rainbow Party Finale!', '❄️ Frozen Aurora Blue'];
  const WORKSHOP_GIFTS = ['🍬 Golden Candy Cane', '🚂 North Pole Tin Train', '⛄ Plush Snowman', '🍪 Fresh Gingerbread Cookie', '☕ Spiced Hot Cocoa'];
  const IX = {
    showMode: 0,
    trainBoost: 0,
    trainAng: 0,
    skaterAng: 0,
    snowBlast: 0,
    bellSwing: 0,
    faceExcite: 0,
    giftIdx: 0,
    done: new Set(),
    activeHotspot: null,
    btn: null,
    keyBound: false,
  };

  // Helper to play a multi-note holiday melody cleanly via api.sfx
  const playNotes = (notes) => {
    for (const [delayMs, freq, dur, wave = 'triangle', gain = 0.07] of notes) {
      setTimeout(() => { try { api.sfx(freq, dur, wave, gain); } catch (_) {} }, delayMs);
    }
  };

  // 7 Tappable / [E] Real-Life Interactive Stations (plus 4 auto-play Musical Giant C9 Bulbs!)
  const HOTSPOTS = [
    {
      id: 'train', r: 1.05, d: 6.75, h: 0.11, rad: 2.35, color: 0xffd866,
      label: '🚂 Blow Train Whistle & Turbo Boost',
      run() {
        IX.trainBoost = 9.0;
        IX.faceExcite = 5.0;
        playNotes([[0, 392, 0.24, 'sawtooth', 0.05], [0, 494, 0.24, 'triangle', 0.05], [260, 392, 0.38, 'sawtooth', 0.05], [260, 523, 0.38, 'triangle', 0.05]]);
        spawnBurst(1.05, 8.25, 1.35, [0xffe566, 0xffffff, 0xff5566]);
        api.banner('🚂 Choo-Choo! Express Train Turbo!', 'Model train & Alpine pond skaters boosted for 9s!');
      },
    },
    {
      id: 'sleigh', r: 4.18, d: 9.75, h: 0.11, rad: 2.25, color: 0xff4466,
      label: "🛷 Sit in Santa's Sleigh & Snap Photo",
      run() {
        const [sx2, sy2] = lot.pt(4.38, 10.55);
        api.teleportLocal(pk.place, sx2, sy2, stop.viewAng - 0.35);
        playNotes([[0, 1568, 0.07, 'sine', 0.06], [80, 1760, 0.07, 'sine', 0.06], [160, 2093, 0.12, 'sine', 0.07], [280, 2637, 0.16, 'triangle', 0.06]]);
        spawnBurst(4.38, 10.55, 1.25, [0xffffff, 0xffe888, 0xff4466]);
        api.banner("📸 Click! Santa's Sleigh Photo Op!", 'Ho Ho Ho from 25022 Spadra Lane! Walk anytime to hop out');
      },
    },
    {
      id: 'workshop', r: 3.55, d: 10.75, h: 0.11, rad: 1.95, color: 0xff77dd,
      label: "🎁 Visit Santa's Workshop",
      run() {
        const gift = WORKSHOP_GIFTS[IX.giftIdx++ % WORKSHOP_GIFTS.length];
        playNotes([[0, 523, 0.12], [110, 659, 0.12], [220, 784, 0.14], [340, 1047, 0.28]]);
        spawnBurst(3.55, 11.15, 1.45, [0xff66cc, 0x55ccff, 0xffe866, 0x44ff88]);
        api.banner(`🎁 Santa's Workshop Gift: ${gift}!`, "The elves waved from inside Santa's Workshop!");
      },
    },
    {
      id: 'mailbox', r: -1.35, d: 5.55, h: 0.11, rad: 2.05, color: 0xff3b55,
      label: '📬 Mail Wish-List Letter to Santa',
      run(pl) {
        letterAnim.active = true; letterAnim.u = 0;
        const pStart = pl?.x != null ? lot.p3(-0.7, 5.2, 1.15) : lot.p3(-0.9, 5.2, 1.15);
        letterAnim.p0 = pStart;
        letterGrp.visible = true;
        playNotes([[0, 587, 0.10], [100, 740, 0.10], [200, 880, 0.12], [310, 1175, 0.25]]);
        spawnBurst(-1.55, 5.59, 1.28, [0xffe566, 0xff3344, 0xffffff]);
        api.banner('📬 Letter Mailed to the North Pole!', 'Special Delivery dropped in the North Pole Express Post!');
      },
    },
    {
      id: 'radio', r: -1.15, d: 6.85, h: 0.11, rad: 1.95, color: 0x66ddff,
      label: '📻 Switch 88.3 FM Light Show',
      run() {
        IX.showMode = (IX.showMode + 1) % SHOW_NAMES.length;
        IX.faceExcite = 7.0;
        playNotes([[0, 440, 0.08], [90, 554, 0.08], [180, 659, 0.10], [280, 880, 0.24]]);
        spawnBurst(-1.45, 6.65, 1.15, [0x66ddff, 0xffe566, 0x44ff88]);
        api.banner(`📻 88.3 FM · ${SHOW_NAMES[IX.showMode]}`, 'Look up at the 6 mega-trees & singing face-trees!');
      },
    },
    {
      id: 'bell', r: -1.10, d: 12.6, h: lawnH * 0.65, rad: 2.25, color: 0x88e8ff,
      label: '❄️ Ring Porch Bell & Blast Snow Machine',
      run() {
        IX.bellSwing = 1.0;
        IX.snowBlast = 10.0;
        playNotes([[0, 1047, 0.18, 'sine', 0.07], [150, 1318, 0.22, 'sine', 0.07], [300, 1568, 0.34, 'sine', 0.08]]);
        spawnBurst(-0.62, 13.85, 2.05, [0xd8f6ff, 0x66ccff, 0xffffff, 0xffe566]);
        api.banner('❄️ Rooftop Snow Machine Blasting!', 'Jingle bell rung — winter flurries cranked to 3x!');
      },
    },
    {
      id: 'doorbell', r: -2.53, d: 15.05, h: lawnH + 0.08, rad: 2.15, color: 0xffd255,
      label: '🔔 Ring Gift-Wrapped Front Doorbell',
      run() {
        IX.faceExcite = 6.0;
        // Real "Jingle Bells" phrase: E5 E5 E5 | E5 G5 C5 D5 E5!
        playNotes([
          [0, 659.25, 0.14], [170, 659.25, 0.14], [340, 659.25, 0.28],
          [660, 659.25, 0.14], [830, 783.99, 0.14], [1000, 523.25, 0.14], [1170, 587.33, 0.14], [1340, 659.25, 0.40],
        ]);
        spawnBurst(-2.53, 15.65, lawnH + 1.35, [0xff3344, 0x22ee66, 0xffe566, 0xffffff]);
        api.banner('🎄 Merry Christmas from 25022 Spadra Lane!', 'Thanks for visiting Christmas on Spadra · Tune to 88.3 FM!');
      },
    },
  ];

  // Subtle glowing interactive ground rings at each real-life Spadra station
  for (const hs of HOTSPOTS) {
    hs.pt = lot.pt(hs.r, hs.d);
    const ring = new THREE.Mesh(
      new THREE.RingGeometry(0.42, 0.56, 20),
      new THREE.MeshBasicMaterial({ color: hs.color, transparent: true, opacity: 0.65, side: THREE.DoubleSide, depthWrite: false })
    );
    const pR = lot.p3(hs.r, hs.d, hs.h);
    ring.position.set(pR[0], pR[1], pR[2]); ring.rotation.x = -Math.PI / 2;
    g.add(ring); hs.ring = ring;
  }

  const triggerHotspot = (hs, pl) => {
    if (!hs) return;
    IX.done.add(hs.id);
    hs.run(pl);
    if (IX.done.size === HOTSPOTS.length && !IX.allBannered) {
      IX.allBannered = true;
      setTimeout(() => api.banner('🌟 Spadra Explorer Complete! (7/7)', 'You tried every real-life holiday activity at 25022 Spadra Lane!'), 2200);
    }
  };

  // Floating glowing bottom-center action button (works with Tap/Click AND [E] key!)
  const ensureActionBtn = () => {
    if (IX.btn || typeof document === 'undefined') return IX.btn;
    let el = document.getElementById('spadra-act-btn');
    if (!el) {
      el = document.createElement('button');
      el.id = 'spadra-act-btn';
      el.type = 'button';
      el.style.cssText = [
        'position:fixed;left:50%;bottom:164px;transform:translateX(-50%);z-index:26;',
        'padding:11px 20px;border-radius:999px;border:2px solid rgba(255,226,130,0.85);',
        'background:linear-gradient(135deg,rgba(165,24,42,0.94),rgba(20,42,68,0.95));',
        'color:#fffdf6;font:700 15px/1.2 -apple-system,BlinkMacSystemFont,sans-serif;',
        'box-shadow:0 8px 26px rgba(0,0,0,0.45),0 0 18px rgba(255,214,102,0.45);',
        'cursor:pointer;display:none;align-items:center;gap:10px;white-space:nowrap;',
        'backdrop-filter:blur(6px);transition:transform 0.12s ease;',
      ].join('');
      document.body.appendChild(el);
    }
    el.onclick = (ev) => {
      ev.stopPropagation();
      if (IX.activeHotspot) triggerHotspot(IX.activeHotspot, api.player);
    };
    if (!IX.keyBound) {
      IX.keyBound = true;
      window.addEventListener('keydown', (ev) => {
        if (ev.repeat) return;
        const k = (ev.key || '').toLowerCase();
        if (k === 'e' && IX.activeHotspot && !api.player?.paused && api.player?.placeId === 'mv_christmas') {
          triggerHotspot(IX.activeHotspot, api.player);
        }
      });
    }
    IX.btn = el;
    return el;
  };
  const hideActionBtn = () => { if (IX.btn) IX.btn.style.display = 'none'; IX.activeHotspot = null; };

  const _c = { r: 0, g: 0, b: 0 };

  return {
    lot,
    modelTrain,
    hotspots: HOTSPOTS,
    musicalBulbs,
    hideActionBtn,
    trigger(id) {
      const hs = HOTSPOTS.find(h => h.id === id);
      if (hs) { triggerHotspot(hs, api.player); return true; }
      return false;
    },
    getState() {
      return { showMode: IX.showMode, trainBoost: IX.trainBoost, snowBlast: IX.snowBlast, done: [...IX.done], activeId: IX.activeHotspot?.id || null };
    },
    step(dt, t, nightOn, pl) {
      const distHome = pl?.x != null ? Math.hypot(pl.x - lot.sx, pl.y - lot.sy) : 999;
      if (distHome > 160) { hideActionBtn(); return; }

      if (IX.trainBoost > 0) IX.trainBoost = Math.max(0, IX.trainBoost - dt);
      if (IX.snowBlast > 0) IX.snowBlast = Math.max(0, IX.snowBlast - dt);
      if (IX.bellSwing > 0) IX.bellSwing = Math.max(0, IX.bellSwing - dt * 0.42);
      if (IX.faceExcite > 0) IX.faceExcite = Math.max(0, IX.faceExcite - dt);

      // Swing the 3D red Christmas bell when rung!
      bellPivot.rotation.z = IX.bellSwing > 0 ? Math.sin(t * 14.0) * 0.48 * IX.bellSwing : Math.sin(t * 1.4) * 0.03;

      // Update 4 Auto-Play Musical Giant C9 Bulbs on the driveway apron!
      for (const mb of musicalBulbs) {
        if (mb.cool > 0) mb.cool = Math.max(0, mb.cool - dt);
        if (mb.pulse > 0) mb.pulse = Math.max(0, mb.pulse - dt * 2.6);
        if (pl?.x != null && mb.cool <= 0 && Math.hypot(pl.x - mb.pt[0], pl.y - mb.pt[1]) < 1.25) {
          mb.cool = 0.85; mb.pulse = 1.0;
          try { api.sfx(mb.freq, 0.24, 'triangle', 0.08); } catch (_) {}
          spawnBurst(mb.r, mb.d, mb.h0 + 1.15, [mb.colorHex, 0xffffff, 0xffe566]);
        }
        const sc = 1.0 + mb.pulse * 0.24;
        mb.bulb.scale.set(sc, sc, sc);
        mb.bulb.material.emissiveIntensity = 0.92 + mb.pulse * 1.35;
      }

      // Check proximity to the 7 real-life Spadra interactive stations & show/hide floating action button!
      let nearest = null, bestD = 1e9;
      for (const hs of HOTSPOTS) {
        const sc = 0.92 + 0.14 * Math.sin(t * 3.8 + hs.r);
        hs.ring.scale.set(sc, sc, 1);
        hs.ring.material.opacity = nightOn ? (IX.done.has(hs.id) ? 0.34 : 0.72) : 0.45;
        if (pl?.x != null && !pl.paused) {
          const dd = Math.hypot(pl.x - hs.pt[0], pl.y - hs.pt[1]);
          if (dd < hs.rad && dd < bestD) { bestD = dd; nearest = hs; }
        }
      }
      if (nearest && !pl?.paused && distHome < 45) {
        const btn = ensureActionBtn();
        IX.activeHotspot = nearest;
        if (btn) {
          const badge = `<span style="background:rgba(255,226,130,0.22);border:1px solid rgba(255,226,130,0.65);border-radius:6px;padding:2px 6px;font-size:12px;">E</span>`;
          const prog = `<span style="opacity:0.82;font-size:12px;font-weight:600;">${IX.done.size}/${HOTSPOTS.length}</span>`;
          const html = `${badge}<span>${nearest.label}</span>${prog}`;
          if (btn.innerHTML !== html) btn.innerHTML = html;
          btn.style.display = 'flex';
        }
      } else {
        hideActionBtn();
      }

      // Animate 3D Flying Letter to Santa into the NORTH POLE EXPRESS POST mailbox!
      if (letterAnim.active) {
        letterAnim.u += dt * 1.15;
        if (letterAnim.u >= 1) {
          letterAnim.active = false; letterGrp.visible = false;
        } else {
          const u = letterAnim.u, p0 = letterAnim.p0, p1 = letterAnim.p1;
          letterGrp.position.set(p0[0] + (p1[0] - p0[0]) * u, p0[1] + (p1[1] - p0[1]) * u + Math.sin(u * Math.PI) * 0.85, p0[2] + (p1[2] - p0[2]) * u);
          letterGrp.rotation.y = u * Math.PI * 3;
          letterGrp.rotation.x = Math.sin(u * Math.PI) * 0.6;
        }
      }

      // Animate 3D Celebration Sparkle Burst Pool!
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

      if (staticPts) staticPts.material.opacity = nightOn ? 0.96 : 0.22;
      if (animPts) animPts.material.opacity = nightOn ? 0.98 : 0.25;
      snowPts.material.opacity = IX.snowBlast > 0 ? 0.96 : (nightOn ? 0.80 : 0.08);
      snowPts.material.size = IX.snowBlast > 0 ? 0.36 : 0.26;
      mats.coreGold.opacity = nightOn ? 0.20 : 0.05;
      mats.coreBlue.opacity = nightOn ? 0.22 : 0.06;
      mats.coreGreen.opacity = nightOn ? 0.18 : 0.05;
      mats.coreMulti.opacity = nightOn ? 0.16 : 0.05;
      mats.coreRed.opacity = nightOn ? 0.19 : 0.05;
      for (const np of nightPools) np.mat.opacity = nightOn ? np.nightOp : 0.0;
      if (starMat) starMat.opacity = nightOn ? 1.0 : 0.36;
      if (starMesh) { const sc = 1.0 + 0.055 * Math.sin(t * 3.6); starMesh.scale.set(sc, sc, 1); }
      if (northPoleMat) {
        if (nightOn) {
          hslToRgb((t * 0.14) % 1, 0.55, 0.82, _c);
          northPoleMat.color.setRGB(_c.r, _c.g, _c.b);
        } else {
          northPoleMat.color.setHex(0xffffff);
        }
      }
      flakeWhiteMat.opacity = nightOn ? 0.96 : 0.20;
      flakeBlueMat.opacity = nightOn ? 0.96 : 0.20;

      // 1. Choreographed 88.3 FM Light Show (supports all 4 interactive modes!)
      if (animPts && aMeta.length) {
        const colAttr = animPts.geometry.attributes.color;
        const arr = colAttr.array;
        const mode = IX.showMode;
        const beat = 0.82 + 0.18 * Math.sin(t * (mode === 2 ? 9.5 : 6.28));
        for (let i = 0; i < aMeta.length; i++) {
          const m = aMeta[i];
          let r = m.br, g2 = m.bg, b = m.bb;
          const isMega = m.kind.startsWith('mega');
          if (mode === 1 && (isMega || m.kind === 'wallWave' || m.kind === 'roofChase')) {
            // Candy Cane Red & White spiral chase!
            const redOn = Math.sin(m.u * 12.0 - t * 6.0 + m.phase) > 0;
            r = 1.0 * beat; g2 = (redOn ? 0.16 : 0.96) * beat; b = (redOn ? 0.22 : 0.94) * beat;
          } else if (mode === 2 && (isMega || m.kind === 'wallWave' || m.kind === 'roofChase')) {
            // Rainbow Party Finale!
            hslToRgb(m.u * 0.85 - t * 0.42 + m.phase * 0.12, 0.96, 0.56, _c);
            r = _c.r * beat; g2 = _c.g * beat; b = _c.b * beat;
          } else if (mode === 3 && (isMega || m.kind === 'wallWave' || m.kind === 'roofChase')) {
            // Frozen Aurora Blue & Cyan shimmer!
            const sh = 0.65 + 0.35 * Math.sin(m.u * 11.0 + t * 5.0 + m.phase);
            r = 0.35 * sh; g2 = 0.86 * sh; b = 1.0 * sh;
          } else if (m.kind === 'twinkle') {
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
          } else if (m.kind === 'megaRed') {
            const wave = 0.72 + 0.28 * Math.sin(m.u * 10.5 - t * 4.8 + m.phase);
            r *= wave * beat; g2 *= wave * beat; b *= wave * beat;
          } else if (m.kind === 'megaMulti') {
            hslToRgb(m.u * 0.75 - t * 0.24 + m.v * 0.14, 0.94, 0.56, _c);
            r = _c.r * beat; g2 = _c.g * beat; b = _c.b * beat;
          } else if (m.kind === 'roofChase') {
            const ch = 0.62 + 0.38 * Math.sin(t * 6.0 - m.phase * 2.2);
            r *= ch; g2 *= ch; b *= ch;
          } else if (m.kind === 'wallWave') {
            const wv = 0.58 + 0.42 * Math.sin(t * 4.2 + m.phase * 0.9 + m.u * 4.0);
            r *= wv * beat; g2 *= wv * beat; b *= wv * beat;
          }
          arr[i * 3] = r; arr[i * 3 + 1] = g2; arr[i * 3 + 2] = b;
        }
        colAttr.needsUpdate = true;
      }

      // 2. Duet choreography for the 2 Singing Green Face-Trees (faster excited duet when triggered!)
      const phrase = IX.faceExcite > 0 ? 2 : Math.floor(t / 4.0) % 3;
      const singSpd = IX.faceExcite > 0 ? 13.5 : 7.2;
      for (const ft of faceTrees) {
        const active = phrase === 2 || phrase === ft.idx;
        const singVal = active ? Math.max(0, Math.round((0.5 + 0.5 * Math.sin(t * singSpd + ft.idx * 1.4)) * 3)) : 0;
        const blink = ((t + ft.idx * 2.3) % 4.7) > 4.56;
        const lookX = phrase === 0 ? 1 : phrase === 1 ? -1 : 0;
        const key = `${singVal}:${blink ? 1 : 0}:${lookX}`;
        if (key !== ft.lastKey) {
          ft.lastKey = key;
          ft.draw(singVal, blink, lookX);
          ft.tex.needsUpdate = true;
        }
      }

      // 3. Chugging Animated Model Christmas Train + Tiny Ice Skaters (supports Turbo Whistle Boost!)
      const tr = modelTrain;
      const boostMul = IX.trainBoost > 0 ? 2.6 : 1.0;
      IX.trainAng += dt * 0.78 * boostMul;
      IX.skaterAng += dt * 1.35 * boostMul;
      const baseAng = IX.trainAng;
      for (const c of tr.cars) {
        const a = baseAng + c.off;
        const aNext = a + 0.08;
        const p = lot.p3(tr.rC + Math.cos(a) * tr.rxLoop, tr.dC + Math.sin(a) * tr.rdLoop, tr.hY);
        const pN = lot.p3(tr.rC + Math.cos(aNext) * tr.rxLoop, tr.dC + Math.sin(aNext) * tr.rdLoop, tr.hY);
        c.mesh.position.set(p[0], p[1], p[2]);
        c.mesh.lookAt(pN[0], pN[1], pN[2]);
        if (c.mesh.userData.steam) {
          const st = c.mesh.userData.steam;
          const u = (t * (IX.trainBoost > 0 ? 3.2 : 1.4)) % 1;
          st.position.y = 0.36 + u * (IX.trainBoost > 0 ? 0.62 : 0.34);
          st.scale.setScalar((IX.trainBoost > 0 ? 0.95 : 0.55) + u * 1.25);
          st.material.opacity = 0.72 * (1 - u);
        }
      }
      for (const sk of tr.skaters || []) {
        const a = IX.skaterAng + sk.phase;
        const pS = lot.p3(tr.pondR + Math.cos(a) * 0.24, tr.pondD + Math.sin(a) * 0.32, tr.pondH);
        sk.mesh.position.set(pS[0], pS[1], pS[2]);
        sk.mesh.rotation.y = -a;
      }

      // 4. Drifting snow machine flurries (cranks to 2.2x blizzard speed during Snow Blast!)
      const snowMul = IX.snowBlast > 0 ? 2.2 : 1.0;
      for (let i = 0; i < snowMeta.length; i++) {
        const m = snowMeta[i];
        m.h -= m.vy * snowMul * dt;
        m.r += Math.sin(t * 1.3 + m.drift) * m.amp * snowMul * dt;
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
