// Starbase Environment Module (Iterations 2, 3, 15):
// - Crushed-limestone Orbital Launch Site concrete apron & earthen grassy blast berms (from 2026 satellite + sb_real_pad1.jpg)
// - South Bay tidal mudflats & brackish lagoon pools + coastal dune scrub & sea-oats grass clumps
// - Highway 4 double-yellow markings, gravel verges, TxDOT road signs, utility poles + sagging cables, guardrails, jersey barriers
// - SpaceX perimeter chain-link fence, Launch Roadblock Gate + flashing amber LED sign
// - NSF / Media tripod viewing spot, parked SpaceX crew vehicles, Boca Chica Village bungalows/Airstreams, & Boca Chica Beach surf!

import { buildCrewPickup, buildBeachSuv } from './starbase-vehicles.js';

function makeLimestoneTex(canvasTex) {
  return canvasTex(256, 256, (x, w, h) => {
    x.fillStyle = '#bfb9ac'; x.fillRect(0, 0, w, h);
    let s = 1337;
    const rnd = () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
    for (let i = 0; i < 1600; i++) {
      const gx = rnd() * w, gy = rnd() * h, r = 1 + rnd() * 2.5;
      const v = 165 + Math.floor(rnd() * 52);
      x.fillStyle = `rgb(${v},${v - 4},${v - 12})`;
      x.fillRect(gx, gy, r, r);
    }
    // Subtle expansion joints & tire tracks
    x.strokeStyle = 'rgba(90,84,74,.18)'; x.lineWidth = 2;
    for (let p = 0; p < w; p += 64) {
      x.beginPath(); x.moveTo(p, 0); x.lineTo(p, h); x.stroke();
      x.beginPath(); x.moveTo(0, p); x.lineTo(w, p); x.stroke();
    }
  }, true);
}

function makeBermTex(canvasTex) {
  return canvasTex(256, 128, (x, w, h) => {
    const g = x.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, '#9c8e6b');
    g.addColorStop(.55, '#b8a982');
    g.addColorStop(1, '#7a7052');
    x.fillStyle = g; x.fillRect(0, 0, w, h);
    let s = 4242;
    const rnd = () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
    for (let i = 0; i < 650; i++) {
      x.fillStyle = rnd() > .45 ? 'rgba(84,96,52,.45)' : 'rgba(186,170,136,.35)';
      x.fillRect(rnd() * w, rnd() * h, 2 + rnd() * 6, 2 + rnd() * 4);
    }
  }, true);
}

function makeChainLinkTex(canvasTex) {
  return canvasTex(128, 128, (x, w, h) => {
    x.clearRect(0, 0, w, h);
    x.strokeStyle = 'rgba(150,160,170,.72)';
    x.lineWidth = 2;
    for (let i = -h; i < w + h; i += 14) {
      x.beginPath(); x.moveTo(i, 0); x.lineTo(i + h, h); x.stroke();
      x.beginPath(); x.moveTo(i + h, 0); x.lineTo(i, h); x.stroke();
    }
  }, true);
}

function makeAsphaltTex(canvasTex) {
  return canvasTex(512, 512, (x, w, h) => {
    // Base weathered Texas coastal asphalt
    x.fillStyle = '#34383e';
    x.fillRect(0, 0, w, h);
    let s = 9001;
    const rnd = () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
    // Subtle sun-faded shoulder edges & slight center crown tone variation
    const crown = x.createLinearGradient(0, 0, 0, h);
    crown.addColorStop(0, 'rgba(148,140,124,.18)');
    crown.addColorStop(.08, 'rgba(52,56,62,0)');
    crown.addColorStop(.5, 'rgba(72,76,84,.08)');
    crown.addColorStop(.92, 'rgba(52,56,62,0)');
    crown.addColorStop(1, 'rgba(148,140,124,.18)');
    x.fillStyle = crown;
    x.fillRect(0, 0, w, h);
    // Fine limestone/basalt aggregate mineral grain
    for (let i = 0; i < 6500; i++) {
      const gx = rnd() * w, gy = rnd() * h;
      const sz = 1 + rnd() * 2.1;
      const v = 34 + Math.floor(rnd() * 54);
      x.fillStyle = `rgb(${v},${v + 1},${v + 3})`;
      x.fillRect(gx, gy, sz, sz);
    }
    // Weathered dark dual-lane tire wear tracks (two wheel paths per lane)
    for (const ty of [h * .18, h * .35, h * .65, h * .82]) {
      const tg = x.createLinearGradient(0, ty - 24, 0, ty + 24);
      tg.addColorStop(0, 'rgba(18,20,24,0)');
      tg.addColorStop(.5, 'rgba(18,20,24,.34)');
      tg.addColorStop(1, 'rgba(18,20,24,0)');
      x.fillStyle = tg;
      x.fillRect(0, ty - 24, w, 48);
    }
    // Occasional dark bituminous tar crack repairs
    x.strokeStyle = 'rgba(16,17,20,.82)';
    x.lineCap = 'round';
    for (const [cx0, cy0, segs, dxSign] of [[68, 92, 7, 1], [292, 340, 8, -1], [410, 145, 5, 1]]) {
      x.lineWidth = 2.4;
      x.beginPath();
      let px = cx0, py = cy0;
      x.moveTo(px, py);
      for (let k = 0; k < segs; k++) {
        px += dxSign * (14 + rnd() * 22);
        py += (rnd() - .48) * 34;
        x.lineTo(px, py);
      }
      x.stroke();
    }
    // Crisp white edge fog lines (at z = +/-4.4 m across 9.4 m width)
    const edgeOff = Math.round((.5 - 4.4 / 9.4) * h);
    x.fillStyle = '#e8ecf0';
    x.fillRect(0, edgeOff - 4, w, 9);
    x.fillRect(0, h - edgeOff - 5, w, 9);
    // Crisp double-yellow centerlines (at z = +/-0.18 m across 9.4 m width)
    const cyMid = h / 2;
    const yGap = Math.round((.18 / 9.4) * h);
    x.fillStyle = '#facc15';
    x.fillRect(0, cyMid - yGap - 4, w, 8);
    x.fillRect(0, cyMid + yGap - 4, w, 8);
    // Very subtle aggregate flecks over paint for weathered realism
    for (let i = 0; i < 420; i++) {
      x.fillStyle = 'rgba(42,46,52,.22)';
      const band = i % 2 ? (cyMid + (rnd() - .5) * 30) : (i % 4 ? edgeOff : h - edgeOff) + (rnd() - .5) * 10;
      x.fillRect(rnd() * w, band, 2, 2);
    }
  }, true);
}

function makePalmBarkTex(canvasTex) {
  return canvasTex(64, 128, (x, w, h) => {
    x.fillStyle = '#6b5640';
    x.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 6) {
      x.fillStyle = (y % 12) ? '#5a4633' : '#7b644b';
      x.fillRect(0, y, w, 3);
      x.fillStyle = 'rgba(35,26,18,.38)';
      x.fillRect(0, y + 3, w, 1.5);
    }
    // Diagonal fibrous leaf-scar ridges
    x.strokeStyle = 'rgba(48,36,24,.32)';
    x.lineWidth = 1.5;
    for (let i = -h; i < w + h; i += 12) {
      x.beginPath(); x.moveTo(i, 0); x.lineTo(i + 24, h); x.stroke();
    }
  }, true);
}

function makeSolarTex(canvasTex) {
  return canvasTex(128, 128, (x, w, h) => {
    x.fillStyle = '#0e1e36';
    x.fillRect(0, 0, w, h);
    x.strokeStyle = 'rgba(148,184,224,.32)';
    x.lineWidth = 1.5;
    for (let gx = 16; gx < w; gx += 16) {
      x.beginPath(); x.moveTo(gx, 0); x.lineTo(gx, h); x.stroke();
    }
    for (let gy = 32; gy < h; gy += 32) {
      x.beginPath(); x.moveTo(0, gy); x.lineTo(w, gy); x.stroke();
    }
    x.strokeStyle = '#94a3b8';
    x.lineWidth = 5;
    x.strokeRect(2.5, 2.5, w - 5, h - 5);
  }, false);
}

function makeAirstreamTex(canvasTex) {
  return canvasTex(256, 128, (x, w, h) => {
    const g = x.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, '#eef2f6');
    g.addColorStop(.32, '#cfd8e2');
    g.addColorStop(.52, '#f8fafc');
    g.addColorStop(.78, '#aeb9c6');
    g.addColorStop(1, '#dce3eb');
    x.fillStyle = g;
    x.fillRect(0, 0, w, h);
    // Riveted aluminum panel seams
    x.strokeStyle = 'rgba(71,85,105,.38)';
    x.lineWidth = 1.5;
    for (let px = 32; px < w; px += 32) {
      x.beginPath(); x.moveTo(px, 0); x.lineTo(px, h); x.stroke();
      x.fillStyle = 'rgba(51,65,85,.45)';
      for (let py = 6; py < h; py += 12) {
        x.fillRect(px - 3, py, 1.5, 1.5);
        x.fillRect(px + 2, py, 1.5, 1.5);
      }
    }
    // Classic Airstream lower chrome beltline rub-rail stripe
    x.fillStyle = 'rgba(51,65,85,.45)';
    x.fillRect(0, Math.round(h * .62), w, 4);
  }, true);
}

function makeBoardwalkTex(canvasTex) {
  return canvasTex(256, 256, (x, w, h) => {
    x.fillStyle = '#8b7359';
    x.fillRect(0, 0, w, h);
    let s = 3141;
    const rnd = () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
    const plankH = 24;
    for (let py = 0; py < h; py += plankH) {
      const shade = Math.floor((rnd() - .5) * 26);
      x.fillStyle = `rgb(${138 + shade},${114 + shade},${88 + shade})`;
      x.fillRect(0, py + 2, w, plankH - 3);
      // Plank seam shadow
      x.fillStyle = '#3f3225';
      x.fillRect(0, py, w, 2);
      // Wood grain streaks
      x.fillStyle = 'rgba(65,50,36,.16)';
      for (let k = 0; k < 5; k++) x.fillRect(0, py + 4 + rnd() * (plankH - 6), w, 1.2);
      // Galvanized nail pairs
      x.fillStyle = '#475569';
      for (const nx of [26, 128, 230]) {
        x.fillRect(nx, py + 6, 2, 2);
        x.fillRect(nx, py + plankH - 7, 2, 2);
      }
    }
  }, true);
}

function makeSandDuneTex(canvasTex) {
  return canvasTex(256, 256, (x, w, h) => {
    x.fillStyle = '#b9a679';
    x.fillRect(0, 0, w, h);
    let s = 7711;
    const rnd = () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
    // Wind-blown coastal sand ripple bands matching warm Boca Chica shoreline sand
    for (let ry = 0; ry < h; ry += 14) {
      x.fillStyle = 'rgba(148,130,90,.24)';
      x.fillRect(0, ry, w, 5);
      x.fillStyle = 'rgba(202,184,142,.20)';
      x.fillRect(0, ry + 5, w, 4);
    }
    for (let i = 0; i < 2000; i++) {
      const v = 162 + Math.floor(rnd() * 38);
      x.fillStyle = `rgba(${v},${v - 14},${v - 42},.34)`;
      x.fillRect(rnd() * w, rnd() * h, 2, 2);
    }
  }, true);
}

function makeVmsTex(canvasTex, line1, line2, isWarn) {
  return canvasTex(512, 208, (x, w, h) => {
    x.fillStyle = '#090a0d';
    x.fillRect(0, 0, w, h);
    // Subtle dark LED matrix pixel grid
    x.fillStyle = 'rgba(30,36,44,.55)';
    for (let gx = 4; gx < w; gx += 8) {
      for (let gy = 4; gy < h; gy += 8) x.fillRect(gx, gy, 3, 3);
    }
    x.strokeStyle = isWarn ? '#f97316' : '#334155';
    x.lineWidth = 8;
    x.strokeRect(6, 6, w - 12, h - 12);
    x.textAlign = 'center';
    if (isWarn) {
      x.shadowColor = '#f97316';
      x.shadowBlur = 14;
      x.fillStyle = '#fb923c';
      x.font = '900 42px monospace';
      x.fillText(line1, w / 2, 82);
      x.fillStyle = '#fde047';
      x.font = '900 32px monospace';
      x.fillText(line2, w / 2, 146);
    } else {
      x.shadowColor = '#f59e0b';
      x.shadowBlur = 10;
      x.fillStyle = '#fbbf24';
      x.font = '900 40px monospace';
      x.fillText(line1, w / 2, 82);
      x.fillStyle = '#fde68a';
      x.font = '800 30px monospace';
      x.fillText(line2, w / 2, 146);
    }
    x.shadowBlur = 0;
  }, false);
}

function makeHelideckTex(canvasTex) {
  return canvasTex(128, 128, (x, w, h) => {
    x.fillStyle = '#2d5a43';
    x.fillRect(0, 0, w, h);
    x.strokeStyle = '#facc15';
    x.lineWidth = 7;
    x.beginPath(); x.arc(w / 2, h / 2, w * .38, 0, Math.PI * 2); x.stroke();
    x.fillStyle = '#f8fafc';
    x.font = '900 62px Arial, sans-serif';
    x.textAlign = 'center';
    x.textBaseline = 'middle';
    x.fillText('H', w / 2, h / 2 + 2);
  }, false);
}

function buildPalmTree(THREE, trunkMat, frondMat, dryFrondMat, height = 7.5, leanDir = 0) {
  const g = new THREE.Group();
  // Curved 5-segment textured coastal Sabal palm trunk
  const segs = 5;
  const segH = height / segs;
  let cx = 0, cy = 0, cz = 0;
  const dxLean = Math.cos(leanDir) * .055, dzLean = Math.sin(leanDir) * .055;
  for (let s = 0; s < segs; s++) {
    const t0 = s / segs, t1 = (s + 1) / segs;
    const rBot = .27 - t0 * .12, rTop = .27 - t1 * .12;
    const seg = new THREE.Mesh(new THREE.CylinderGeometry(rTop, rBot, segH * 1.06, 9), trunkMat);
    const nx = cx + dxLean * (s + 1) * segH * .55;
    const nz = cz + dzLean * (s + 1) * segH * .55;
    seg.position.set((cx + nx) * .5, cy + segH * .5, (cz + nz) * .5);
    seg.rotation.z = -(nx - cx) / segH;
    seg.rotation.x = (nz - cz) / segH;
    g.add(seg);
    cx = nx; cy += segH; cz = nz;
  }
  // Fibrous dry leaf-boot collar & golden-tan petticoat fronds tucked under crown
  const collar = new THREE.Mesh(new THREE.CylinderGeometry(.25, .37, .72, 9), trunkMat);
  collar.position.set(cx, cy - .45, cz);
  g.add(collar);
  const dryGeo = new THREE.ConeGeometry(.24, 1.05, 4);
  for (let d = 0; d < 5; d++) {
    const da = (d / 5) * Math.PI * 2 + .3;
    const df = new THREE.Mesh(dryGeo, dryFrondMat);
    df.position.set(cx + Math.cos(da) * .36, cy - .65, cz + Math.sin(da) * .36);
    df.rotation.z = Math.cos(da) * .6 + Math.PI;
    df.rotation.x = -Math.sin(da) * .6;
    g.add(df);
  }
  // Lush 3-tier multi-frond coastal Sabal palm crown (16 gracefully arching fronds!)
  const stemGeo = new THREE.BoxGeometry(.16, .06, 1.35);
  const bladeGeo = new THREE.BoxGeometry(.48, .04, 1.15);
  const tipGeo = new THREE.ConeGeometry(.28, 1.45, 4);
  tipGeo.rotateX(Math.PI / 2);
  const tiers = [
    { count: 5, yOff: .22, pitch1: -.58, pitch2: -.05, scale: .82 },
    { count: 6, yOff: .02, pitch1: -.26, pitch2: .36, scale: 1.05 },
    { count: 5, yOff: -.22, pitch1: .08, pitch2: .68, scale: 1.0 },
  ];
  tiers.forEach((tr, ti) => {
    for (let i = 0; i < tr.count; i++) {
      const a = (i / tr.count) * Math.PI * 2 + ti * .42;
      const fg = new THREE.Group();
      fg.position.set(cx, cy - .12 + tr.yOff, cz);
      fg.rotation.y = a;
      fg.scale.setScalar(tr.scale);
      const inner = new THREE.Mesh(stemGeo, frondMat);
      inner.position.set(0, .14, .65);
      inner.rotation.x = tr.pitch1;
      fg.add(inner);
      // Broad Sabal fan-leaf blade + angled side leaflets
      const mid = new THREE.Mesh(bladeGeo, frondMat);
      mid.position.set(0, .16 - tr.pitch1 * .45, 1.42);
      mid.rotation.x = tr.pitch1 * .45 + tr.pitch2 * .45;
      fg.add(mid);
      const tip = new THREE.Mesh(tipGeo, frondMat);
      tip.position.set(0, -.06 - tr.pitch1 * .55, 2.25);
      tip.rotation.x = tr.pitch2;
      fg.add(tip);
      g.add(fg);
    }
  });
  return g;
}

function buildWBeamGuardrail(THREE, len, steelMat, darkSteelMat, yellowMat, blackMat, tabMat) {
  const g = new THREE.Group();
  // Corrugated 3-ridge W-beam galvanized steel rail profile
  const upperRib = new THREE.Mesh(new THREE.BoxGeometry(len, .11, .11), steelMat);
  upperRib.position.set(0, .86, .04); g.add(upperRib);
  const midVal = new THREE.Mesh(new THREE.BoxGeometry(len, .09, .06), darkSteelMat);
  midVal.position.set(0, .77, 0); g.add(midVal);
  const lowerRib = new THREE.Mesh(new THREE.BoxGeometry(len, .11, .11), steelMat);
  lowerRib.position.set(0, .68, .04); g.add(lowerRib);
  // Flared yellow-and-black crash end-terminals at both ends
  for (const sgn of [-1, 1]) {
    const cap = new THREE.Mesh(new THREE.BoxGeometry(.55, .36, .18), yellowMat);
    cap.position.set(sgn * (len / 2 + .22), .77, .04); g.add(cap);
    const stripe = new THREE.Mesh(new THREE.BoxGeometry(.18, .37, .19), blackMat);
    stripe.position.set(sgn * (len / 2 + .22), .77, .04); g.add(stripe);
  }
  // Galvanized steel I-posts + spacer blockouts + reflective amber/white delineator tabs
  const spacing = 4.0;
  const count = Math.max(2, Math.floor(len / spacing));
  for (let i = 0; i <= count; i++) {
    const px = -len / 2 + (i / count) * len;
    const post = new THREE.Mesh(new THREE.BoxGeometry(.11, .98, .12), darkSteelMat);
    post.position.set(px, .49, -.10); g.add(post);
    const blk = new THREE.Mesh(new THREE.BoxGeometry(.14, .30, .14), darkSteelMat);
    blk.position.set(px, .77, -.03); g.add(blk);
    if (i % 2 === 0) {
      const tab = new THREE.Mesh(new THREE.BoxGeometry(.09, .14, .05), tabMat);
      tab.position.set(px, 1.0, .02); g.add(tab);
    }
  }
  return g;
}

function buildAirstream(THREE, airMat, darkGlass, darkSteel, blackMat, whiteMat, awningMat) {
  const g = new THREE.Group();
  // Steel undercarriage chassis frame
  const frame = new THREE.Mesh(new THREE.BoxGeometry(6.8, .18, 2.0), darkSteel);
  frame.position.y = .46; g.add(frame);
  // Twin tandem wheels + fenders
  for (const wx of [-.95, .95]) {
    for (const wz of [-1.05, 1.05]) {
      const wh = new THREE.Mesh(new THREE.CylinderGeometry(.36, .36, .22, 12), blackMat);
      wh.rotation.x = Math.PI / 2; wh.position.set(wx, .36, wz); g.add(wh);
      const hub = new THREE.Mesh(new THREE.CylinderGeometry(.17, .17, .24, 10), airMat);
      hub.rotation.x = Math.PI / 2; hub.position.set(wx, .36, wz); g.add(hub);
    }
  }
  // Sculpted riveted polished-aluminum capsule body + rounded bullet end-caps
  const body = new THREE.Mesh(new THREE.CylinderGeometry(1.26, 1.26, 5.4, 18), airMat);
  body.rotation.z = Math.PI / 2;
  body.scale.set(1.0, 1.0, .92);
  body.position.y = 1.56; g.add(body);
  for (const sgn of [-1, 1]) {
    const cap = new THREE.Mesh(new THREE.SphereGeometry(1.26, 16, 12), airMat);
    cap.scale.set(.95, 1.0, .92);
    cap.position.set(sgn * 2.7, 1.56, 0); g.add(cap);
  }
  // Panoramic wrap-around front windows (left/west bullet end)
  const frontWin = new THREE.Mesh(new THREE.CylinderGeometry(1.28, 1.28, .72, 14, 1, true, Math.PI * .18, Math.PI * .64), darkGlass);
  frontWin.rotation.y = -Math.PI / 2;
  frontWin.scale.set(.92, 1, .95);
  frontWin.position.set(-2.72, 1.66, 0); g.add(frontWin);
  // Side tinted windows with dark aluminum frames + rounded silver entry door & fold-out step
  for (const sgn of [-1, 1]) {
    for (const wx of [-1.45, 1.25]) {
      const wFrame = new THREE.Mesh(new THREE.BoxGeometry(1.45, .64, .06), darkSteel);
      wFrame.position.set(wx, 1.72, sgn * 1.15); g.add(wFrame);
      const wPane = new THREE.Mesh(new THREE.BoxGeometry(1.34, .54, .08), darkGlass);
      wPane.position.set(wx, 1.72, sgn * 1.16); g.add(wPane);
    }
  }
  const door = new THREE.Mesh(new THREE.BoxGeometry(.82, 1.65, .07), darkSteel);
  door.position.set(-.05, 1.38, 1.14); g.add(door);
  const doorWin = new THREE.Mesh(new THREE.BoxGeometry(.44, .54, .09), darkGlass);
  doorWin.position.set(-.05, 1.78, 1.15); g.add(doorWin);
  const step = new THREE.Mesh(new THREE.BoxGeometry(.76, .08, .38), airMat);
  step.position.set(-.05, .32, 1.34); g.add(step);
  // Extended coastal striped patio awning + 2 slim support arms (+z side)
  const awn = new THREE.Mesh(new THREE.BoxGeometry(4.8, .06, 1.65), awningMat);
  awn.position.set(.15, 2.42, 1.72); awn.rotation.x = .18; g.add(awn);
  for (const ax of [-2.1, 2.4]) {
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(.025, .025, 2.25, 6), airMat);
    pole.position.set(ax, 1.12, 2.46); g.add(pole);
  }
  // Low-profile rooftop white Dometic AC shroud + front hitch tongue & propane cover
  const ac = new THREE.Mesh(new THREE.BoxGeometry(1.05, .28, .85), whiteMat);
  ac.position.set(.2, 2.92, 0); g.add(ac);
  const hitch = new THREE.Mesh(new THREE.BoxGeometry(1.25, .12, .22), darkSteel);
  hitch.position.set(-4.05, .45, 0); g.add(hitch);
  const propane = new THREE.Mesh(new THREE.BoxGeometry(.52, .62, .72), airMat);
  propane.position.set(-3.75, .82, 0); g.add(propane);
  return g;
}

function buildStarbaseBungalow(THREE, mats, wallMat, roofMat, trimMat, solarMat, winGlowMat, hasSolar) {
  const g = new THREE.Group();
  // Elevated concrete stem foundation
  const found = new THREE.Mesh(new THREE.BoxGeometry(11.3, .55, 8.7), mats.concreteMat);
  found.position.y = .275; g.add(found);
  // Main coastal bungalow walls
  const body = new THREE.Mesh(new THREE.BoxGeometry(11.0, 3.65, 8.4), wallMat);
  body.position.y = 2.38; g.add(body);
  // Gabled coastal pitched roof with generous overhanging eaves
  const gableShape = new THREE.Shape();
  gableShape.moveTo(-5.85, 0);
  gableShape.lineTo(0, 1.85);
  gableShape.lineTo(5.85, 0);
  gableShape.closePath();
  const gableGeo = new THREE.ExtrudeGeometry(gableShape, { depth: 8.6, bevelEnabled: false });
  gableGeo.translate(0, 0, -4.3);
  const gableWall = new THREE.Mesh(gableGeo, wallMat);
  gableWall.position.y = 4.18; g.add(gableWall);
  // Overhanging dark metal standing-seam roof planes (left & right slopes + ridge cap)
  const slopeLen = Math.hypot(6.25, 1.98);
  const slopeAng = Math.atan2(1.98, 6.25);
  for (const sgn of [-1, 1]) {
    const panel = new THREE.Mesh(new THREE.BoxGeometry(slopeLen, .14, 9.6), roofMat);
    panel.position.set(sgn * 3.12, 5.12, 0);
    panel.rotation.z = -sgn * slopeAng;
    g.add(panel);
  }
  const ridge = new THREE.Mesh(new THREE.BoxGeometry(.26, .16, 9.65), trimMat);
  ridge.position.y = 6.12; g.add(ridge);
  // Optional rooftop photovoltaic solar panel array on sunward slope
  if (hasSolar) {
    const solArr = new THREE.Mesh(new THREE.BoxGeometry(4.4, .07, 5.8), solarMat);
    solArr.position.set(3.05, 5.24, -.4);
    solArr.rotation.z = -slopeAng;
    g.add(solArr);
  }
  // Recessed tinted windows with crisp trim frames + warm evening glow backing
  const addWindow = (wx, wy, wz, ww, wh, ry = 0) => {
    const wg = new THREE.Group();
    wg.position.set(wx, wy, wz); wg.rotation.y = ry;
    const frame = new THREE.Mesh(new THREE.BoxGeometry(ww + .22, wh + .22, .12), trimMat);
    wg.add(frame);
    const glass = new THREE.Mesh(new THREE.BoxGeometry(ww, wh, .15), mats.darkGlass);
    wg.add(glass);
    const glow = new THREE.Mesh(new THREE.PlaneGeometry(ww - .12, wh - .12), winGlowMat);
    glow.position.z = .082; wg.add(glow);
    const mull = new THREE.Mesh(new THREE.BoxGeometry(.05, wh, .17), trimMat);
    wg.add(mull);
    g.add(wg);
  };
  addWindow(-3.1, 2.55, 4.2, 2.2, 1.45, 0);
  addWindow(3.1, 2.55, 4.2, 2.2, 1.45, 0);
  addWindow(-3.2, 2.55, -4.2, 2.0, 1.35, Math.PI);
  addWindow(3.2, 2.55, -4.2, 2.0, 1.35, Math.PI);
  addWindow(-5.5, 2.55, 0, 1.8, 1.35, -Math.PI / 2);
  addWindow(5.5, 2.55, -1.2, 1.8, 1.35, Math.PI / 2);
  // Recessed front entry door + warm porch sconce light
  const doorF = new THREE.Mesh(new THREE.BoxGeometry(1.18, 2.32, .14), trimMat);
  doorF.position.set(0, 1.72, 4.2); g.add(doorF);
  const doorP = new THREE.Mesh(new THREE.BoxGeometry(.98, 2.15, .17), mats.woodMat);
  doorP.position.set(0, 1.7, 4.22); g.add(doorP);
  const sconce = new THREE.Mesh(new THREE.BoxGeometry(.16, .24, .14), winGlowMat);
  sconce.position.set(.82, 2.55, 4.28); g.add(sconce);
  // Front timber porch deck with overhang roof, columns, railings & entry steps (+z side)
  const pDeck = new THREE.Mesh(new THREE.BoxGeometry(10.8, .18, 2.3), mats.woodMat);
  pDeck.position.set(0, .54, 5.35); g.add(pDeck);
  const pRoof = new THREE.Mesh(new THREE.BoxGeometry(11.4, .12, 2.55), roofMat);
  pRoof.position.set(0, 3.72, 5.35); pRoof.rotation.x = .14; g.add(pRoof);
  for (const px of [-5.1, -1.45, 1.45, 5.1]) {
    const col = new THREE.Mesh(new THREE.BoxGeometry(.16, 3.18, .16), trimMat);
    col.position.set(px, 2.12, 6.32); g.add(col);
  }
  // Porch handrails (leaving center entry opening for steps!)
  for (const [rx, rw] of [[-3.28, 3.65], [3.28, 3.65]]) {
    const topR = new THREE.Mesh(new THREE.BoxGeometry(rw, .08, .1), trimMat);
    topR.position.set(rx, 1.42, 6.32); g.add(topR);
    const botR = new THREE.Mesh(new THREE.BoxGeometry(rw, .06, .08), trimMat);
    botR.position.set(rx, .72, 6.32); g.add(botR);
    for (let bx = rx - rw / 2 + .35; bx < rx + rw / 2 - .2; bx += .45) {
      const bal = new THREE.Mesh(new THREE.BoxGeometry(.05, .68, .05), trimMat);
      bal.position.set(bx, 1.07, 6.32); g.add(bal);
    }
  }
  for (const sgn of [-1, 1]) {
    const sideR = new THREE.Mesh(new THREE.BoxGeometry(.09, .08, 2.1), trimMat);
    sideR.position.set(sgn * 5.1, 1.42, 5.3); g.add(sideR);
  }
  // 3 wide wooden front porch steps
  for (let st = 0; st < 3; st++) {
    const step = new THREE.Mesh(new THREE.BoxGeometry(2.7, .16, .34), mats.woodMat);
    step.position.set(0, .42 - st * .16, 6.58 + st * .30); g.add(step);
  }
  // Side HVAC condenser unit on concrete pad + refrigerant conduit
  const hPad = new THREE.Mesh(new THREE.BoxGeometry(1.15, .12, 1.15), mats.concreteMat);
  hPad.position.set(6.05, .06, 1.85); g.add(hPad);
  const hBox = new THREE.Mesh(new THREE.BoxGeometry(.88, .82, .88), mats.greyTankMat);
  hBox.position.set(6.05, .52, 1.85); g.add(hBox);
  const hFan = new THREE.Mesh(new THREE.CylinderGeometry(.32, .32, .05, 10), mats.blackMat);
  hFan.position.set(6.05, .94, 1.85); g.add(hFan);
  const hPipe = new THREE.Mesh(new THREE.BoxGeometry(.6, .1, .1), mats.darkSteel);
  hPipe.position.set(5.65, .65, 1.85); g.add(hPipe);
  return g;
}

function makeSnowFenceTex(canvasTex) {
  return canvasTex(128, 64, (x, w, h) => {
    x.clearRect(0, 0, w, h);
    // Horizontal twisted wire strands
    x.fillStyle = '#475569';
    x.fillRect(0, 14, w, 3); x.fillRect(0, 48, w, 3);
    // Weathered vertical wooden snow-fence slats with open beach sand gaps between them!
    for (let sx = 2; sx < w; sx += 11) {
      x.fillStyle = (sx % 22) ? '#8d6c4c' : '#785a3e';
      x.fillRect(sx, 2, 6, h - 4);
    }
  }, true);
}

function makeLouverFenceTex(canvasTex) {
  return canvasTex(256, 256, (x, w, h) => {
    // Sleek SpaceX Starbase matte-black horizontal architectural louvered steel privacy panels (hwy_04.jpg, hwy_08.jpg)
    x.fillStyle = '#111419';
    x.fillRect(0, 0, w, h);
    const slatH = 16;
    for (let sy = 0; sy < h; sy += slatH) {
      const g = x.createLinearGradient(0, sy, 0, sy + slatH);
      g.addColorStop(0, '#303742');
      g.addColorStop(.18, '#1e232b');
      g.addColorStop(.72, '#14181e');
      g.addColorStop(.78, '#080a0d');
      g.addColorStop(1, '#0b0d11');
      x.fillStyle = g;
      x.fillRect(0, sy, w, slatH);
      // Crisp metallic top-edge bevel highlight on each angled louver blade
      x.fillStyle = 'rgba(148,163,184,.16)';
      x.fillRect(0, sy + 1, w, 1.5);
    }
    // Vertical architectural steel bay mullions & subtle fastener rivets
    for (const mx of [0, 128]) {
      x.fillStyle = '#1b2028';
      x.fillRect(mx, 0, 10, h);
      x.fillStyle = '#090b0f';
      x.fillRect(mx + 10, 0, 3, h);
      x.fillStyle = 'rgba(148,163,184,.22)';
      x.fillRect(mx + 1, 0, 1.5, h);
    }
    // Top & bottom architectural steel channel rails
    x.fillStyle = '#1f252e';
    x.fillRect(0, 0, w, 10);
    x.fillRect(0, h - 10, w, 10);
  }, true);
}

function makeBeachApronTex(canvasTex) {
  return canvasTex(512, 1024, (x, w, h) => {
    x.clearRect(0, 0, w, h);
    // Natural pale-tan Boca Chica coastal beach sand base transitioning inland to mottled olive-brown dune scrub (r2_sat_beach.png, w_04.jpg)
    const g = x.createLinearGradient(0, 0, w, 0);
    g.addColorStop(0, '#9d936c');
    g.addColorStop(.22, '#c5b792');
    g.addColorStop(.48, '#d7c8a6');
    g.addColorStop(.76, '#cdbda0');
    g.addColorStop(.90, '#b5a383');
    g.addColorStop(1, '#9c8c6e');
    x.fillStyle = g;
    x.fillRect(0, 0, w, h);

    let s = 20261;
    const rnd = () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };

    // Wind-blown coastal sand mottling & pale dry dune patches across full beach width
    for (let i = 0; i < 650; i++) {
      const bx = rnd() * w, by = rnd() * h;
      const rx = 8 + rnd() * 28, ry = 10 + rnd() * 38;
      const light = rnd() > .45;
      x.fillStyle = light ? 'rgba(232,220,192,.24)' : 'rgba(164,146,112,.22)';
      x.beginPath();
      x.ellipse(bx, by, rx, ry, (rnd() - .5) * .6, 0, Math.PI * 2);
      x.fill();
    }

    // Olive-brown coastal scrub & dry grass mottling on the inland west transition (x = 148..178), keeping Hwy 4 sand ramp open!
    for (let i = 0; i < 420; i++) {
      const u = rnd() * .48;
      const bx = u * w, by = rnd() * h;
      // Leave Highway 4 beach entrance corridor (y ~ -17 -> by ~ 0.56*h) pure open beach sand!
      if (u > .24 && Math.abs(by - h * .56) < h * .075) continue;
      const rx = 5 + rnd() * 19, ry = 6 + rnd() * 26;
      const pick = i % 3;
      x.fillStyle = pick === 0 ? 'rgba(104,106,64,.36)' : pick === 1 ? 'rgba(128,118,74,.32)' : 'rgba(84,92,54,.30)';
      x.beginPath();
      x.ellipse(bx, by, rx, ry, (rnd() - .5) * .9, 0, Math.PI * 2);
      x.fill();
    }

    // Fine coastal sand grain & tiny crushed shell flecks
    for (let i = 0; i < 9500; i++) {
      const gx = rnd() * w, gy = rnd() * h;
      const v = 178 + Math.floor(rnd() * 54);
      x.fillStyle = `rgba(${v},${v - 11},${v - 30},.26)`;
      x.fillRect(gx, gy, 1.8, 1.8);
    }

    // Smooth feathered alpha borders on all 4 sides (west grass blend, east Gulf swash blend, north & south fade)
    x.globalCompositeOperation = 'destination-in';
    const mx = x.createLinearGradient(0, 0, w, 0);
    mx.addColorStop(0, 'rgba(0,0,0,0)');
    mx.addColorStop(.13, 'rgba(0,0,0,0.92)');
    mx.addColorStop(.24, 'rgba(0,0,0,1)');
    mx.addColorStop(.78, 'rgba(0,0,0,1)');
    mx.addColorStop(.90, 'rgba(0,0,0,0.55)');
    mx.addColorStop(1, 'rgba(0,0,0,0)');
    x.fillStyle = mx;
    x.fillRect(0, 0, w, h);

    const my = x.createLinearGradient(0, 0, 0, h);
    my.addColorStop(0, 'rgba(0,0,0,0)');
    my.addColorStop(.06, 'rgba(0,0,0,1)');
    my.addColorStop(.94, 'rgba(0,0,0,1)');
    my.addColorStop(1, 'rgba(0,0,0,0)');
    x.fillStyle = my;
    x.fillRect(0, 0, w, h);
    x.globalCompositeOperation = 'source-over';
  }, false);
}

function makeRvSideTex(canvasTex) {
  return canvasTex(512, 256, (x, w, h) => {
    // Crisp glossy white Class-C fiberglass coach wall
    const bg = x.createLinearGradient(0, 0, 0, h);
    bg.addColorStop(0, '#f8fafc');
    bg.addColorStop(.75, '#eef1f4');
    bg.addColorStop(1, '#dce1e7');
    x.fillStyle = bg;
    x.fillRect(0, 0, w, h);

    // Lower grey utility skirt panel
    x.fillStyle = '#cbd2da';
    x.fillRect(0, h * .78, w, h * .22);
    x.fillStyle = '#94a3b8';
    x.fillRect(0, h * .77, w, 3);

    // Iconic swooping modern charcoal & metallic-silver Class-C RV side graphic decals!
    x.fillStyle = '#252b34';
    x.beginPath();
    x.moveTo(0, h * .58);
    x.bezierCurveTo(w * .28, h * .44, w * .62, h * .34, w, h * .48);
    x.lineTo(w, h * .60);
    x.bezierCurveTo(w * .62, h * .49, w * .28, h * .58, 0, h * .69);
    x.closePath();
    x.fill();

    x.fillStyle = '#8b95a5';
    x.beginPath();
    x.moveTo(0, h * .68);
    x.bezierCurveTo(w * .32, h * .55, w * .66, h * .46, w, h * .59);
    x.lineTo(w, h * .66);
    x.bezierCurveTo(w * .66, h * .54, w * .32, h * .63, 0, h * .74);
    x.closePath();
    x.fill();

    // Subtle upper charcoal accent sweep
    x.fillStyle = '#334155';
    x.beginPath();
    x.moveTo(w * .10, h * .19);
    x.quadraticCurveTo(w * .55, h * .10, w * .96, h * .24);
    x.lineTo(w * .94, h * .27);
    x.quadraticCurveTo(w * .55, h * .14, w * .12, h * .22);
    x.closePath();
    x.fill();

    // Crisp lower basement storage compartment door seams & latches
    x.strokeStyle = 'rgba(51,65,85,.55)';
    x.lineWidth = 2;
    for (const [cx, cw] of [[34, 88], [148, 96], [344, 108]]) {
      x.strokeRect(cx, h * .80, cw, h * .16);
      x.fillStyle = '#1e293b';
      x.fillRect(cx + cw / 2 - 5, h * .83, 10, 4);
    }
  }, false);
}

function makeUmbrellaTex(canvasTex) {
  return canvasTex(256, 64, (x, w, h) => {
    // Classic alternating coastal royal-blue & crisp white beach shade umbrella stripes (w_05.jpg)
    const panels = 16;
    const pw = w / panels;
    for (let i = 0; i < panels; i++) {
      x.fillStyle = i % 2 === 0 ? '#1d4ed8' : '#f8fafc';
      x.fillRect(i * pw, 0, pw + .5, h);
    }
    x.fillStyle = '#1e3a8a';
    x.fillRect(0, h - 6, w, 6);
  }, true);
}

function buildCamperRv(THREE, mats, std, canvasTex) {
  // Authentic 1:1 White Ford E-Series Class-C Motorhome RV (7.6 m L x 2.4 m W x 3.2 m H — w_05.jpg, w_08.jpg!)
  // Local +X = front hood/nose, +Y = up, +Z = passenger/awning side
  const g = new THREE.Group();
  const bodyWhite = std(0xf4f6f8, .32, .14);
  const rvSideTex = makeRvSideTex(canvasTex);
  const rvSideMat = new THREE.MeshStandardMaterial({ map: rvSideTex, roughness: .32, metalness: .16 });
  const chromeMat = std(0xd8e0e8, .18, .88);
  const trimGrey = std(0x3a414c, .62, .25);
  const headMat = new THREE.MeshBasicMaterial({ color: 0xfff8e6 });
  const amberMat = new THREE.MeshBasicMaterial({ color: 0xf59e0b });
  const tailMat = new THREE.MeshBasicMaterial({ color: 0xdc2626 });

  // Soft elliptical sand contact shadow grounding the Class-C RV cleanly on Boca Chica Beach
  const shadTex = canvasTex(128, 64, (x, w, h) => {
    const gd = x.createRadialGradient(w / 2, h / 2, 6, w / 2, h / 2, w * .48);
    gd.addColorStop(0, 'rgba(15,18,22,.46)');
    gd.addColorStop(.72, 'rgba(15,18,22,.22)');
    gd.addColorStop(1, 'rgba(15,18,22,0)');
    x.fillStyle = gd;
    x.fillRect(0, 0, w, h);
  }, false);
  const shadow = new THREE.Mesh(
    new THREE.PlaneGeometry(8.1, 3.1),
    new THREE.MeshBasicMaterial({ map: shadTex, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3 })
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.set(0, .035, 0);
  shadow.renderOrder = 3;
  g.add(shadow);

  // Steel chassis rails & underbody frame
  const chassis = new THREE.Mesh(new THREE.BoxGeometry(6.8, .22, 1.85), mats.darkSteel);
  chassis.position.set(-.1, .56, 0);
  g.add(chassis);

  // Main RV Coach House Box (5.5 m long x 2.4 m wide x 2.52 m tall, y = 0.68..3.20)
  // Apply swooping charcoal/silver side graphics to +/-Z faces and crisp white to front/rear/top/bottom
  const coachMats = [bodyWhite, bodyWhite, bodyWhite, trimGrey, rvSideMat, rvSideMat];
  const coach = new THREE.Mesh(new THREE.BoxGeometry(5.5, 2.52, 2.40), coachMats);
  coach.position.set(-1.0, 1.94, 0);
  g.add(coach);

  // Iconic Sculpted Over-Cab Sleeping Bunk Overhang (overhanging Ford E-Series cab windshield!)
  const bunkBox = new THREE.Mesh(new THREE.BoxGeometry(1.58, .88, 2.38), [bodyWhite, bodyWhite, bodyWhite, bodyWhite, rvSideMat, rvSideMat]);
  bunkBox.position.set(2.34, 2.74, 0);
  g.add(bunkBox);
  // Aerodynamic rounded fiberglass nose cap on over-cab bunk
  const bunkNose = new THREE.Mesh(new THREE.CylinderGeometry(.44, .44, 2.36, 14, 1, false, 0, Math.PI), bodyWhite);
  bunkNose.rotation.x = Math.PI / 2;
  bunkNose.position.set(3.12, 2.74, 0);
  g.add(bunkNose);
  // Subtle sloped soffit blending over-cab underside cleanly into cab roofline
  const bunkUnderside = new THREE.Mesh(new THREE.BoxGeometry(1.75, .14, 2.32), bodyWhite);
  bunkUnderside.position.set(2.42, 2.28, 0);
  bunkUnderside.rotation.z = .08;
  g.add(bunkUnderside);
  // 5 amber DOT front clearance marker lights across top over-cab brow
  for (const cz of [-.86, -.43, 0, .43, .86]) {
    const mk = new THREE.Mesh(new THREE.BoxGeometry(.06, .055, .11), amberMat);
    mk.position.set(3.48, 3.02, cz);
    g.add(mk);
  }
  // Small tinted side bunk windows
  for (const sgn of [-1, 1]) {
    const bw = new THREE.Mesh(new THREE.BoxGeometry(.78, .36, .04), mats.darkGlass);
    bw.position.set(2.42, 2.76, sgn * 1.20);
    g.add(bw);
  }

  // Sculpted Ford E-Series Van Cab Nose (x = +1.70..+3.80, narrower than coach house at 2.06 m wide)
  const cabBody = new THREE.Mesh(new THREE.BoxGeometry(1.18, 1.62, 2.04), bodyWhite);
  cabBody.position.set(2.26, 1.48, 0);
  g.add(cabBody);
  // Sculpted sloped E-Series hood & engine bay nose
  const hood = new THREE.Mesh(new THREE.BoxGeometry(1.06, .88, 2.00), bodyWhite);
  hood.position.set(3.26, 1.14, 0);
  hood.rotation.z = -.06;
  g.add(hood);
  // Front chrome-framed radiator grille + blue oval badge + chrome bumper
  const grilleFrame = new THREE.Mesh(new THREE.BoxGeometry(.08, .54, 1.28), chromeMat);
  grilleFrame.position.set(3.78, 1.12, 0);
  g.add(grilleFrame);
  const grilleMesh = new THREE.Mesh(new THREE.BoxGeometry(.10, .44, 1.18), mats.blackMat);
  grilleMesh.position.set(3.79, 1.12, 0);
  g.add(grilleMesh);
  const badge = new THREE.Mesh(new THREE.BoxGeometry(.12, .11, .24), mats.blueContainerMat);
  badge.position.set(3.80, 1.16, 0);
  g.add(badge);
  const fBumper = new THREE.Mesh(new THREE.BoxGeometry(.22, .26, 2.12), chromeMat);
  fBumper.position.set(3.78, .68, 0);
  g.add(fBumper);
  // Dual clear headlights & amber corner turn-signal housings
  for (const sgn of [-1, 1]) {
    const hl = new THREE.Mesh(new THREE.BoxGeometry(.09, .22, .28), headMat);
    hl.position.set(3.79, 1.16, sgn * .80);
    g.add(hl);
    const sig = new THREE.Mesh(new THREE.BoxGeometry(.09, .11, .28), amberMat);
    sig.position.set(3.79, .97, sgn * .80);
    g.add(sig);
  }
  // Sloped tinted windshield & cab door windows + extended RV tow mirrors
  const windshield = new THREE.Mesh(new THREE.BoxGeometry(.10, .80, 1.88), mats.darkGlass);
  windshield.position.set(2.84, 1.90, 0);
  windshield.rotation.z = .42;
  g.add(windshield);
  for (const sgn of [-1, 1]) {
    const cabWin = new THREE.Mesh(new THREE.BoxGeometry(.84, .62, .05), mats.darkGlass);
    cabWin.position.set(2.30, 1.82, sgn * 1.03);
    g.add(cabWin);
    const arm = new THREE.Mesh(new THREE.BoxGeometry(.06, .06, .34), mats.blackMat);
    arm.position.set(2.68, 1.62, sgn * 1.18);
    g.add(arm);
    const mirror = new THREE.Mesh(new THREE.BoxGeometry(.08, .32, .16), mats.blackMat);
    mirror.position.set(2.68, 1.72, sgn * 1.32);
    g.add(mirror);
  }

  // Tinted Framed Coach Windows on both sides + Passenger Entry Door & Aluminum Step (+Z side)
  const addCoachWin = (wx, wy, wz, ww, wh) => {
    const fr = new THREE.Mesh(new THREE.BoxGeometry(ww + .09, wh + .09, .04), mats.blackMat);
    fr.position.set(wx, wy, wz);
    g.add(fr);
    const gl = new THREE.Mesh(new THREE.BoxGeometry(ww, wh, .06), mats.darkGlass);
    gl.position.set(wx, wy, wz);
    g.add(gl);
  };
  // Passenger (+Z) side windows & entry door
  addCoachWin(-.15, 2.02, 1.21, 1.52, .78);
  addCoachWin(-2.55, 2.02, 1.21, 1.28, .72);
  const doorFrame = new THREE.Mesh(new THREE.BoxGeometry(.78, 1.92, .05), trimGrey);
  doorFrame.position.set(1.16, 1.68, 1.205);
  g.add(doorFrame);
  const doorPanel = new THREE.Mesh(new THREE.BoxGeometry(.72, 1.86, .06), bodyWhite);
  doorPanel.position.set(1.16, 1.68, 1.21);
  g.add(doorPanel);
  const doorWin = new THREE.Mesh(new THREE.BoxGeometry(.38, .64, .07), mats.darkGlass);
  doorWin.position.set(1.16, 2.12, 1.215);
  g.add(doorWin);
  const entryStep = new THREE.Mesh(new THREE.BoxGeometry(.72, .07, .32), chromeMat);
  entryStep.position.set(1.16, .38, 1.32);
  g.add(entryStep);
  // Driver (-Z) side panoramic dinette + bedroom windows
  addCoachWin(.45, 2.02, -1.21, 1.65, .78);
  addCoachWin(-1.45, 2.02, -1.21, 1.05, .72);
  addCoachWin(-2.85, 2.02, -1.21, 1.15, .72);

  // Rolled Side Awning Cassette + Folded Anodized Aluminum Support Arms along passenger (+Z) roofline!
  const awningRoll = new THREE.Mesh(new THREE.CylinderGeometry(.10, .10, 4.35, 10), bodyWhite);
  awningRoll.rotation.z = Math.PI / 2;
  awningRoll.position.set(-.85, 3.06, 1.27);
  g.add(awningRoll);
  const awningStripe = new THREE.Mesh(new THREE.BoxGeometry(4.32, .07, .06), trimGrey);
  awningStripe.position.set(-.85, 3.02, 1.34);
  g.add(awningStripe);
  for (const ax of [-2.95, 1.25]) {
    const aArm = new THREE.Mesh(new THREE.BoxGeometry(.07, 1.95, .07), chromeMat);
    aArm.position.set(ax, 2.05, 1.24);
    g.add(aArm);
  }

  // 2 White Rooftop Dometic AC Shroud Units + Plumbing Vent Cap
  for (const acx of [.15, -2.15]) {
    const ac = new THREE.Mesh(new THREE.BoxGeometry(1.06, .30, .82), bodyWhite);
    ac.position.set(acx, 3.34, 0);
    g.add(ac);
    const acVent = new THREE.Mesh(new THREE.BoxGeometry(.42, .16, .84), trimGrey);
    acVent.position.set(acx - .22, 3.32, 0);
    g.add(acVent);
  }
  const roofVent = new THREE.Mesh(new THREE.BoxGeometry(.42, .14, .42), bodyWhite);
  roofVent.position.set(-1.05, 3.26, 0);
  g.add(roofVent);

  // Rear Coach Details: Rear Bumper, Vertical Red Tail Lights, Top Clearance Markers & Stainless Roof Ladder
  const rBumper = new THREE.Mesh(new THREE.BoxGeometry(.22, .22, 2.38), mats.darkSteel);
  rBumper.position.set(-3.84, .66, 0);
  g.add(rBumper);
  for (const sgn of [-1, 1]) {
    const tl = new THREE.Mesh(new THREE.BoxGeometry(.06, .42, .16), tailMat);
    tl.position.set(-3.77, 1.15, sgn * 1.02);
    g.add(tl);
  }
  for (const rz of [-.42, 0, .42]) {
    const rMk = new THREE.Mesh(new THREE.BoxGeometry(.06, .06, .10), tailMat);
    rMk.position.set(-3.77, 3.08, rz);
    g.add(rMk);
  }
  // Rear stainless aluminum roof access ladder
  for (const lz of [-.78, -.42]) {
    const rail = new THREE.Mesh(new THREE.CylinderGeometry(.024, .024, 2.45, 6), chromeMat);
    rail.position.set(-3.86, 1.98, lz);
    g.add(rail);
  }
  for (let ly = .95; ly <= 3.05; ly += .38) {
    const rung = new THREE.Mesh(new THREE.CylinderGeometry(.018, .018, .38, 6), chromeMat);
    rung.rotation.x = Math.PI / 2;
    rung.position.set(-3.86, ly, -.60);
    g.add(rung);
  }

  // 4 Detailed Wheels (Front single + Rear deeper dual-style RV wheels + Alloy Rims + Dark Wheel Arch Flairs)
  const wheelSpecs = [
    { x: 2.55, z: 1.02, w: .26 },
    { x: 2.55, z: -1.02, w: .26 },
    { x: -1.85, z: 1.08, w: .34 },
    { x: -1.85, z: -1.08, w: .34 },
  ];
  for (const ws of wheelSpecs) {
    const tire = new THREE.Mesh(new THREE.CylinderGeometry(.42, .42, ws.w, 16), mats.tireMat);
    tire.rotation.x = Math.PI / 2;
    tire.position.set(ws.x, .42, ws.z);
    g.add(tire);
    const rim = new THREE.Mesh(new THREE.CylinderGeometry(.23, .23, ws.w + .02, 12), chromeMat);
    rim.rotation.x = Math.PI / 2;
    rim.position.set(ws.x, .42, ws.z);
    g.add(rim);
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(.09, .09, ws.w + .04, 8), mats.darkSteel);
    hub.rotation.x = Math.PI / 2;
    hub.position.set(ws.x, .42, ws.z);
    g.add(hub);
    const arch = new THREE.Mesh(new THREE.BoxGeometry(1.06, .12, .12), mats.blackMat);
    arch.position.set(ws.x, .92, Math.sign(ws.z) * (Math.abs(ws.z) + .11));
    g.add(arch);
  }

  return g;
}

export function makeCloudSpriteTex(canvasTex) {
  return canvasTex(128, 128, (x, w, h) => {
    const cx = w / 2, cy = h / 2;
    const gd = x.createRadialGradient(cx, cy, 4, cx, cy, w * .48);
    gd.addColorStop(0, 'rgba(255,255,255,0.92)');
    gd.addColorStop(.38, 'rgba(248,250,255,0.58)');
    gd.addColorStop(.72, 'rgba(235,244,252,0.18)');
    gd.addColorStop(1, 'rgba(255,255,255,0)');
    x.fillStyle = gd;
    x.fillRect(0, 0, w, h);
  }, false);
}

export function buildEnvironment(pk, root, W3, api, mats, Z0) {
  const { THREE, std, canvasTex, mulberry, packGround } = api;
  const P = (x, y, z = 0) => W3(x, y, Z0 + z);
  const R = mulberry(259972);

  // -------------------------------------------------------------------------
  // 1. CRUSHED-LIMESTONE LAUNCH PAD APRON & GRASSY EARTHEN BLAST BERMS
  //    (Grounded directly in 2026 Airbus/Maxar satellite + sb_real_pad1.jpg!)
  // -------------------------------------------------------------------------
  const limeTex = makeLimestoneTex(canvasTex);
  limeTex.repeat.set(16, 12);
  const limeMat = new THREE.MeshStandardMaterial({ map: limeTex, roughness: .92, metalness: .04, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
  const padApron = new THREE.Mesh(new THREE.PlaneGeometry(235, 148), limeMat);
  padApron.rotation.x = -Math.PI / 2;
  padApron.position.set(...P(44, 48, .09));
  root.add(padApron);

  // Grassy/sandy earthen blast berm wall along south edge of Orbital Launch Site (visible in sb_real_pad1.jpg!)
  const bermTex = makeBermTex(canvasTex);
  bermTex.repeat.set(10, 1);
  const bermMat = new THREE.MeshStandardMaterial({ map: bermTex, roughness: .95 });
  const bermShape = new THREE.Shape();
  bermShape.moveTo(-4.8, 0); bermShape.lineTo(-1.8, 3.1); bermShape.lineTo(1.8, 3.1); bermShape.lineTo(4.8, 0); bermShape.closePath();
  for (const [bx, by, len, ry] of [[-12, -14, 72, .16], [78, 12, 86, .34]]) {
    const bGeo = new THREE.ExtrudeGeometry(bermShape, { depth: len, bevelEnabled: false });
    bGeo.rotateY(Math.PI / 2);
    bGeo.translate(-len / 2, 0, 0);
    const berm = new THREE.Mesh(bGeo, bermMat);
    berm.position.set(...P(bx, by, 0));
    berm.rotation.y = ry;
    root.add(berm);
  }

  // -------------------------------------------------------------------------
  // 2. SOUTH BAY TIDAL MUDFLATS & BRACKISH LAGOON POOLS (2026 Satellite!)
  // -------------------------------------------------------------------------
  const lagoonMat = new THREE.MeshStandardMaterial({ color: 0x3b6968, roughness: .22, metalness: .35, transparent: true, opacity: .82 });
  const mudMat = std(0x8a826c, .96, 0);
  for (const [lx, ly, rx, ry] of [[-155, 178, 130, 58], [28, 195, 120, 52], [-185, -195, 110, 44], [35, -182, 115, 42]]) {
    const mud = new THREE.Mesh(new THREE.CircleGeometry(1, 22), mudMat);
    mud.scale.set(rx * 1.18, ry * 1.18, 1);
    mud.rotation.x = -Math.PI / 2;
    mud.position.set(...W3(lx, ly, 1.38));
    root.add(mud);
    const pool = new THREE.Mesh(new THREE.CircleGeometry(1, 20), lagoonMat);
    pool.scale.set(rx, ry, 1);
    pool.rotation.x = -Math.PI / 2;
    pool.position.set(...W3(lx, ly, 1.44));
    root.add(pool);
  }

  // -------------------------------------------------------------------------
  // 3. HIGHWAY 4 CORRIDOR: WEATHERED ASPHALT, DOUBLE-YELLOW & FOG LINES,
  //    DELINEATORS, TxDOT UTILITY POLES + TRANSFORMERS + CATENARY CABLES,
  //    W-BEAM GUARDRAILS, JERSEY BARRIERS, PERIMETER FENCE & VMS CHECKPOINT
  // -------------------------------------------------------------------------
  const hwyPts = [[-280, -142], [-200, -116], [-115, -90], [-40, -68], [60, -45], [140, -25], [174, -17]];
  const asphaltTex = makeAsphaltTex(canvasTex);
  const asphaltMat = new THREE.MeshStandardMaterial({
    map: asphaltTex,
    roughness: .88,
    metalness: .04,
    polygonOffset: true,
    polygonOffsetFactor: -4,
    polygonOffsetUnits: -4,
  });
  const gravelMat = std(0x9a9486, .96, 0);
  const poleWoodMat = std(0x5c4632, .92, 0);
  const ceramicMat = std(0xf1f5f9, .22, .08);
  const xfmrMat = std(0x7c8794, .54, .45);
  const wireMat = new THREE.LineBasicMaterial({ color: 0x1e242b });
  const delinPostMat = std(0xe2e8f0, .55, .1);
  const delinAmberMat = new THREE.MeshBasicMaterial({ color: 0xf59e0b });
  const delinWhiteMat = new THREE.MeshBasicMaterial({ color: 0xf8fafc });
  const solarTex = makeSolarTex(canvasTex);
  const solarMat = new THREE.MeshStandardMaterial({ map: solarTex, roughness: .22, metalness: .62 });
  const poleLines = [[], [], [], [], []];

  for (let i = 0; i < hwyPts.length - 1; i++) {
    const [x0, y0] = hwyPts[i], [x1, y1] = hwyPts[i + 1];
    const len = Math.hypot(x1 - x0, y1 - y0), ang = Math.atan2(y1 - y0, x1 - x0);
    const mx = (x0 + x1) / 2, my = (y0 + y1) / 2, mh = packGround(pk, mx, my);
    const segG = new THREE.Group();
    segG.position.set(...W3(mx, my, mh + .088));
    segG.rotation.y = ang;
    // Weathered aggregate asphalt carriageway with baked dual-lane tire wear, tar cracks, double-yellow & white fog lines
    const roadGeo = new THREE.PlaneGeometry(len + .12, 9.4);
    const rUv = roadGeo.attributes.uv;
    for (let k = 0; k < rUv.count; k++) rUv.setX(k, rUv.getX(k) * (len / 18));
    const roadMesh = new THREE.Mesh(roadGeo, asphaltMat);
    roadMesh.rotation.x = -Math.PI / 2;
    roadMesh.position.y = (i % 2) * .004;
    segG.add(roadMesh);
    // Gravel highway shoulders outside asphalt
    for (const sgn of [-1, 1]) {
      const sh = new THREE.Mesh(new THREE.PlaneGeometry(len, 2.2), gravelMat);
      sh.rotation.x = -Math.PI / 2; sh.position.set(0, -.03, sgn * 5.8); segG.add(sh);
    }
    // Roadside TxDOT milepost reflector delineators along outer shoulders (stopping before open Boca Chica Beach entrance!)
    const segSteps = Math.max(1, Math.floor(len / 34));
    for (let d = 1; d <= segSteps; d++) {
      const frac = d / (segSteps + 1);
      const dx = (frac - .5) * len;
      const wx = x0 + (x1 - x0) * frac;
      if (wx > 158) continue; // Keep east beach entrance 100% open!
      for (const sgn of [-1, 1]) {
        if (sgn === -1 && wx > -115 && wx < -20) continue; // Clear of jersey barriers & launch checkpoint!
        const dp = new THREE.Group();
        dp.position.set(dx, -.07, sgn * 7.15);
        const post = new THREE.Mesh(new THREE.BoxGeometry(.09, 1.12, .05), delinPostMat);
        post.position.y = .56; dp.add(post);
        const refl = new THREE.Mesh(new THREE.BoxGeometry(.10, .18, .065), sgn > 0 ? delinAmberMat : delinWhiteMat);
        refl.position.y = .96; dp.add(refl);
        const band = new THREE.Mesh(new THREE.BoxGeometry(.095, .07, .06), mats.blackMat);
        band.position.y = .72; dp.add(band);
        segG.add(dp);
      }
    }
    root.add(segG);
  }

  // Coastal Wooden TxDOT Utility Power Poles + Double Crossarms + Ceramic Pin Insulators + Transformers + 5 Sagging Catenary Cables
  const poleCoords = [[-255, -158], [-200, -142], [-145, -128], [-90, -110], [-35, -92], [20, -78], [75, -64], [130, -50]];
  for (let idx = 0; idx < poleCoords.length; idx++) {
    const [px, py] = poleCoords[idx];
    const ph = packGround(pk, px, py);
    const pG = new THREE.Group();
    pG.position.set(...W3(px, py, ph));
    pG.rotation.y = .26;
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(.11, .17, 7.8, 8), poleWoodMat);
    pole.position.y = 3.9; pG.add(pole);
    // Upper primary wooden crossarm + diagonal steel V-braces + 3 white ceramic pin insulators
    const upperArm = new THREE.Mesh(new THREE.BoxGeometry(.16, .16, 2.55), poleWoodMat);
    upperArm.position.y = 7.15; pG.add(upperArm);
    for (const sgn of [-1, 1]) {
      const brace = new THREE.Mesh(new THREE.BoxGeometry(.04, .04, .95), mats.towerSteel);
      brace.position.set(.08, 6.82, sgn * .38);
      brace.rotation.x = sgn * .72;
      pG.add(brace);
    }
    for (const iz of [-1.05, 0, 1.05]) {
      const pin = new THREE.Mesh(new THREE.CylinderGeometry(.045, .075, .18, 8), ceramicMat);
      pin.position.set(0, 7.31, iz); pG.add(pin);
      const skirt = new THREE.Mesh(new THREE.CylinderGeometry(.095, .095, .04, 8), ceramicMat);
      skirt.position.set(0, 7.28, iz); pG.add(skirt);
    }
    // Lower secondary wooden crossarm + steel V-braces + 2 white ceramic pin insulators
    const lowerArm = new THREE.Mesh(new THREE.BoxGeometry(.14, .14, 1.85), poleWoodMat);
    lowerArm.position.y = 6.12; pG.add(lowerArm);
    for (const sgn of [-1, 1]) {
      const lBrace = new THREE.Mesh(new THREE.BoxGeometry(.035, .035, .74), mats.towerSteel);
      lBrace.position.set(.07, 5.86, sgn * .3);
      lBrace.rotation.x = sgn * .7;
      pG.add(lBrace);
    }
    for (const iz of [-.72, .72]) {
      const lPin = new THREE.Mesh(new THREE.CylinderGeometry(.04, .065, .15, 8), ceramicMat);
      lPin.position.set(0, 6.26, iz); pG.add(lPin);
    }
    // Cylindrical pole-mounted distribution transformer with porcelain high-voltage bushings on alternating poles!
    if (idx % 2 === 1) {
      const can = new THREE.Mesh(new THREE.CylinderGeometry(.30, .30, .96, 12), xfmrMat);
      can.position.set(.40, 5.15, 0); pG.add(can);
      const lid = new THREE.Mesh(new THREE.CylinderGeometry(.32, .32, .06, 12), mats.darkSteel);
      lid.position.set(.40, 5.65, 0); pG.add(lid);
      for (const bz of [-.12, .12]) {
        const bush = new THREE.Mesh(new THREE.CylinderGeometry(.035, .055, .30, 8), ceramicMat);
        bush.position.set(.40, 5.82, bz); pG.add(bush);
      }
      const brk = new THREE.Mesh(new THREE.BoxGeometry(.36, .62, .12), mats.darkSteel);
      brk.position.set(.18, 5.15, 0); pG.add(brk);
    }
    root.add(pG);
    // Record world-space attachment points for all 5 catenary conductors (3 upper primary + 2 lower secondary)
    const [wx, wy, wz] = W3(px, py, ph);
    const co = Math.cos(.26), si = Math.sin(.26);
    const addPt = (arr, ly, lz) => arr.push(new THREE.Vector3(wx + lz * si, wy + ly, wz + lz * co));
    addPt(poleLines[0], 7.38, -1.05);
    addPt(poleLines[1], 7.38, 0);
    addPt(poleLines[2], 7.38, 1.05);
    addPt(poleLines[3], 6.32, -.72);
    addPt(poleLines[4], 6.32, .72);
  }
  for (let li = 0; li < poleLines.length; li++) {
    const pts = poleLines[li];
    const sag = li < 3 ? 1.05 : 1.28;
    for (let i = 0; i < pts.length - 1; i++) {
      const a = pts[i], b = pts[i + 1], mid = a.clone().lerp(b, .5);
      mid.y -= sag; // realistic catenary cable sag!
      const curve = new THREE.QuadraticBezierCurve3(a, mid, b);
      root.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(curve.getPoints(12)), wireMat));
    }
  }

  // Texas TxDOT Green Highway Signs along Highway 4!
  const makeRoadSign = (line1, line2, bg = '#065f46', fg = '#ffffff') => canvasTex(320, 140, (x, w, h) => {
    x.fillStyle = bg; x.fillRect(0, 0, w, h);
    x.strokeStyle = fg; x.lineWidth = 6; x.strokeRect(8, 8, w - 16, h - 16);
    x.fillStyle = fg; x.font = '900 32px Arial, sans-serif'; x.textAlign = 'center';
    x.fillText(line1, w / 2, 58);
    x.font = '800 24px Arial, sans-serif';
    x.fillText(line2, w / 2, 104);
  }, false);

  const roadSigns = [
    { x: -102, y: -96, ry: -1.1, t: makeRoadSign('STATE HWY 4', 'BOCA CHICA BLVD') },
    { x: 48, y: -56, ry: -1.25, t: makeRoadSign('BOCA CHICA BEACH', '0.5 MI  →') },
    { x: -112, y: -81, ry: -.85, t: makeRoadSign('SPACEFLIGHT', 'ACTIVITIES AREA', '#facc15', '#111827') },
    { x: -148, y: -108, ry: -.42, t: makeRoadSign('← STARFACTORY · MEGABAYS', 'ORBITAL LAUNCH SITE →', '#0f172a', '#f8fafc') },
  ];
  for (const rs of roadSigns) {
    const sh = packGround(pk, rs.x, rs.y);
    const sg = new THREE.Group();
    sg.position.set(...W3(rs.x, rs.y, sh));
    sg.rotation.y = rs.ry;
    for (const px of [-.8, .8]) {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(.045, .045, 2.8, 6), mats.darkSteel);
      post.position.set(px, 1.4, 0); sg.add(post);
    }
    const board = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 1.15), new THREE.MeshBasicMaterial({ map: rs.t, side: THREE.DoubleSide }));
    board.position.set(0, 2.35, 0); sg.add(board);
    root.add(sg);
  }

  // Round 2 Authentic Highway 4 Roadside Signage (hwy_04.jpg, hwy_07.jpg, hwy_08.jpg):
  // - Brown Texas Historical Commission "HISTORICAL MARKER <- 3917" near Starhopper
  // - 2 White TxDOT R2-1 "SPEED LIMIT 45" regulatory signs on galvanized steel U-channel posts!
  const histMarkerTex = canvasTex(320, 224, (x, w, h) => {
    x.fillStyle = '#5c3317'; x.fillRect(0, 0, w, h);
    x.strokeStyle = '#ffffff'; x.lineWidth = 8;
    x.strokeRect(10, 10, w - 20, h - 20);
    x.fillStyle = '#ffffff'; x.textAlign = 'center';
    x.font = '900 34px Arial, sans-serif';
    x.fillText('HISTORICAL', w / 2, 68);
    x.fillText('MARKER', w / 2, 114);
    x.font = '900 48px Arial, sans-serif';
    x.fillText('←  3917', w / 2, 178);
  }, false);
  const speedLimitTex = canvasTex(256, 320, (x, w, h) => {
    x.fillStyle = '#f8fafc'; x.fillRect(0, 0, w, h);
    x.strokeStyle = '#0f172a'; x.lineWidth = 10;
    x.strokeRect(10, 10, w - 20, h - 20);
    x.fillStyle = '#0f172a'; x.textAlign = 'center';
    x.font = '900 44px Arial, sans-serif';
    x.fillText('SPEED', w / 2, 74);
    x.fillText('LIMIT', w / 2, 128);
    x.font = '900 116px Arial, sans-serif';
    x.fillText('45', w / 2, 260);
  }, false);

  const uChannelSigns = [
    { x: -26, y: -74, ry: -1.30, w: 1.24, h: .88, cy: 2.08, postH: 2.56, tex: histMarkerTex, backCol: 0x9ca3af },
    { x: -165, y: -114, ry: -1.28, w: .82, h: 1.04, cy: 2.18, postH: 2.72, tex: speedLimitTex, backCol: 0xb8c0c8 },
    { x: 85, y: -48, ry: -1.30, w: .82, h: 1.04, cy: 2.18, postH: 2.72, tex: speedLimitTex, backCol: 0xb8c0c8 },
  ];
  const uPostMat = std(0x8c96a0, .42, .72);
  for (const us of uChannelSigns) {
    const sh = packGround(pk, us.x, us.y);
    const sg = new THREE.Group();
    sg.position.set(...W3(us.x, us.y, sh));
    sg.rotation.y = us.ry;
    // Galvanized steel U-channel post (rear spine + two front flanges)
    const spine = new THREE.Mesh(new THREE.BoxGeometry(.095, us.postH, .022), uPostMat);
    spine.position.set(0, us.postH / 2, -.026); sg.add(spine);
    for (const fx of [-.042, .042]) {
      const flange = new THREE.Mesh(new THREE.BoxGeometry(.016, us.postH, .045), mats.darkSteel);
      flange.position.set(fx, us.postH / 2, -.008); sg.add(flange);
    }
    // Thin aluminum sign plate + crisp high-contrast regulatory/historical graphic face
    const plate = new THREE.Mesh(new THREE.BoxGeometry(us.w, us.h, .022), std(us.backCol, .38, .65));
    plate.position.set(0, us.cy, .022); sg.add(plate);
    const face = new THREE.Mesh(new THREE.PlaneGeometry(us.w, us.h), new THREE.MeshBasicMaterial({ map: us.tex }));
    face.position.set(0, us.cy, .035); sg.add(face);
    // Mounting bolts through sign center into U-channel post
    for (const by of [us.cy - us.h * .28, us.cy + us.h * .28]) {
      const bolt = new THREE.Mesh(new THREE.CylinderGeometry(.014, .014, .03, 6), mats.darkSteel);
      bolt.rotation.x = Math.PI / 2; bolt.position.set(0, by, .032); sg.add(bolt);
    }
    root.add(sg);
  }

  // SpaceX Orbital Launch Site Perimeter Security Fence:
  // - Chain-link inner/west return runs (fenceSegs[0,1,4])
  // - Upgraded Matte-Black Horizontal Louvered Architectural Steel Privacy Panels atop Concrete Jersey Barriers along Launch Site Hwy 4 (fenceSegs[2,3] — hwy_04.jpg, hwy_08.jpg!)
  const fenceTex = makeChainLinkTex(canvasTex);
  fenceTex.repeat.set(36, 1);
  const fenceMat = new THREE.MeshBasicMaterial({ map: fenceTex, transparent: true, side: THREE.DoubleSide, depthWrite: false });
  const louverSteelMat = std(0x181d24, .54, .66);
  const jerseyProfile = new THREE.Shape();
  jerseyProfile.moveTo(-.32, 0);
  jerseyProfile.lineTo(-.30, .20);
  jerseyProfile.lineTo(-.16, .42);
  jerseyProfile.lineTo(-.12, .88);
  jerseyProfile.lineTo(.12, .88);
  jerseyProfile.lineTo(.16, .42);
  jerseyProfile.lineTo(.30, .20);
  jerseyProfile.lineTo(.32, 0);
  jerseyProfile.closePath();

  const fenceSegs = [
    [-74, -22, 62, .16],
    [22, -4, 96, .26],
    [-87, -60.5, 52, .25],   // North Highway 4 perimeter sealing Orbital Launch Site from Guard Booth to Jersey Barriers!
    [95, -22.5, 126, .237],  // East Highway 4 perimeter sealing Pad A / Pad B blast zone all the way to Boca Chica Beach approach!
    [-108.5, -46, 42, 1.40], // West return fence closing gap behind STARBASE Guard Booth up to Tank Farm perimeter!
  ];
  for (let fi = 0; fi < fenceSegs.length; fi++) {
    const [fx, fy, flen, fry] = fenceSegs[fi];
    const fg = new THREE.Group();
    fg.position.set(...P(fx, fy, 0)); fg.rotation.y = fry;
    if (fi === 2 || fi === 3) {
      // Concrete jersey-barrier base running continuously beneath architectural louvered steel privacy panels
      const jbGeo = new THREE.ExtrudeGeometry(jerseyProfile, { depth: flen, bevelEnabled: false });
      jbGeo.rotateY(Math.PI / 2);
      jbGeo.translate(-flen / 2, 0, 0);
      fg.add(new THREE.Mesh(jbGeo, mats.concreteMat));
      // Sleek matte-black horizontal louvered architectural steel privacy wall panels (y = 0.88..3.18 m)
      const lTex = makeLouverFenceTex(canvasTex);
      lTex.repeat.set(Math.max(6, Math.round(flen / 4.0)), 1);
      const lMat = new THREE.MeshStandardMaterial({ map: lTex, roughness: .52, metalness: .66 });
      const panel = new THREE.Mesh(new THREE.BoxGeometry(flen, 2.28, .09), [louverSteelMat, louverSteelMat, louverSteelMat, louverSteelMat, lMat, lMat]);
      panel.position.y = 2.02; fg.add(panel);
      const capRail = new THREE.Mesh(new THREE.BoxGeometry(flen + .12, .11, .15), louverSteelMat);
      capRail.position.y = 3.18; fg.add(capRail);
      const midRail = new THREE.Mesh(new THREE.BoxGeometry(flen, .07, .12), louverSteelMat);
      midRail.position.y = 2.02; fg.add(midRail);
      // Square matte-black structural steel H-posts & steel baseplates anchored atop jersey barriers every 4 m
      for (let px = -flen / 2; px <= flen / 2 + .01; px += 4.0) {
        const post = new THREE.Mesh(new THREE.BoxGeometry(.12, 2.34, .15), louverSteelMat);
        post.position.set(px, 2.04, 0); fg.add(post);
        const basePlate = new THREE.Mesh(new THREE.BoxGeometry(.24, .05, .24), mats.darkSteel);
        basePlate.position.set(px, .90, 0); fg.add(basePlate);
      }
    } else {
      const mesh = new THREE.Mesh(new THREE.PlaneGeometry(flen, 2.6), fenceMat);
      mesh.position.y = 1.3; fg.add(mesh);
      const topRail = new THREE.Mesh(new THREE.BoxGeometry(flen, .08, .08), mats.towerSteel);
      topRail.position.y = 2.62; fg.add(topRail);
      for (let px = -flen / 2; px <= flen / 2; px += 6) {
        const fp = new THREE.Mesh(new THREE.CylinderGeometry(.04, .04, 2.9, 6), mats.towerSteel);
        fp.position.set(px, 1.45, 0); fg.add(fp);
      }
    }
    root.add(fg);
  }
  // Concrete jersey barriers lining the ENTIRE Orbital Launch Site north perimeter along Highway 4 (Guard Booth -> Pad A causeway)!
  for (let i = 0; i < 23; i++) {
    const jb = new THREE.Mesh(new THREE.BoxGeometry(3.2, .95, .65), mats.concreteMat);
    jb.position.set(...P(-111 + i * 3.8, -68 + i * .93, .47));
    jb.rotation.y = .24;
    root.add(jb);
  }
  // Corrugated galvanized W-beam steel guardrails with reflective amber/white tabs along Highway 4 south drainage ditch sections!
  const grEast = buildWBeamGuardrail(THREE, 88, mats.steelMat, mats.darkSteel, mats.yellowMat, mats.blackMat, delinAmberMat);
  grEast.position.set(...P(42, -59, 0)); grEast.rotation.y = .24; root.add(grEast);
  const grWest = buildWBeamGuardrail(THREE, 46, mats.steelMat, mats.darkSteel, mats.yellowMat, mats.blackMat, delinWhiteMat);
  grWest.position.set(...W3(-182, -117.4, packGround(pk, -182, -117.4))); grWest.rotation.y = .297; root.add(grWest);

  // SpaceX Launch Hazard Roadblock Checkpoint: Striped Barricade Arm w/ Hanging Reflectors, Safety Bollards & Solar Amber VMS Trailer!
  const gateRoadG = new THREE.Group();
  gateRoadG.position.set(...P(-46, -63, 0));
  gateRoadG.rotation.y = .28;
  // Gate operator concrete pad + yellow/black housing cabinet + warning beacon
  const gPad = new THREE.Mesh(new THREE.BoxGeometry(1.5, .14, 1.4), mats.concreteMat);
  gPad.position.set(0, .07, 0); gateRoadG.add(gPad);
  const gPillar = new THREE.Mesh(new THREE.BoxGeometry(.72, 1.62, .72), mats.yellowMat);
  gPillar.position.set(0, .88, 0); gateRoadG.add(gPillar);
  const gCap = new THREE.Mesh(new THREE.BoxGeometry(.78, .12, .78), mats.blackMat);
  gCap.position.set(0, 1.72, 0); gateRoadG.add(gCap);
  const gBeacon = new THREE.Mesh(new THREE.CylinderGeometry(.11, .13, .22, 8), mats.orangeMat);
  gBeacon.position.set(0, 1.88, 0); gateRoadG.add(gBeacon);
  // Protective bright yellow safety bollards with reflective red collars around checkpoint pillar!
  for (const [bx, bz] of [[-.68, -.52], [.68, -.52], [-.68, .52]]) {
    const bol = new THREE.Mesh(new THREE.CylinderGeometry(.085, .085, 1.05, 8), mats.yellowMat);
    bol.position.set(bx, .525, bz); gateRoadG.add(bol);
    const col = new THREE.Mesh(new THREE.CylinderGeometry(.092, .092, .14, 8), mats.redMat);
    col.position.set(bx, .86, bz); gateRoadG.add(col);
  }
  // Striped red-and-white barricade arm with counterweight & hanging reflective skirt panels
  const barPiv = new THREE.Group();
  barPiv.position.set(0, 1.38, 0);
  const pivotHub = new THREE.Mesh(new THREE.CylinderGeometry(.16, .16, .22, 10), mats.blackMat);
  pivotHub.rotation.x = Math.PI / 2; barPiv.add(pivotHub);
  const cWeight = new THREE.Mesh(new THREE.BoxGeometry(.72, .22, .16), mats.darkSteel);
  cWeight.position.set(-.45, 0, 0); barPiv.add(cWeight);
  const barMesh = new THREE.Mesh(new THREE.BoxGeometry(7.2, .16, .12), mats.redMat);
  barMesh.position.set(3.6, 0, 0); barPiv.add(barMesh);
  for (const sx of [.9, 2.1, 3.3, 4.5, 5.7, 6.75]) {
    const st = new THREE.Mesh(new THREE.BoxGeometry(.55, .17, .14), mats.whiteTankMat);
    st.position.set(sx, 0, 0); barPiv.add(st);
  }
  // Hanging reflective red/white chevron reflectors suspended beneath the barricade arm
  for (const hx of [1.6, 3.2, 4.8, 6.3]) {
    const rod = new THREE.Mesh(new THREE.CylinderGeometry(.015, .015, .24, 5), mats.towerSteel);
    rod.position.set(hx, -.16, 0); barPiv.add(rod);
    const skirt = new THREE.Mesh(new THREE.BoxGeometry(.42, .28, .05), mats.redMat);
    skirt.position.set(hx, -.36, 0); barPiv.add(skirt);
    const refl = new THREE.Mesh(new THREE.BoxGeometry(.18, .22, .065), mats.whiteTankMat);
    refl.position.set(hx, -.36, 0); barPiv.add(refl);
  }
  barPiv.rotation.z = 1.32;
  gateRoadG.add(barPiv);

  // Solar-Powered Amber Portable Variable Message Sign (VMS) Trailer
  const vmsG = new THREE.Group();
  vmsG.position.set(-2.7, 0, -2.15);
  vmsG.rotation.y = -.95;
  // Trailer steel chassis, hitch drawbar tongue, battery cabinet, leveling jacks & dual rubber tires
  const tFrame = new THREE.Mesh(new THREE.BoxGeometry(2.6, .16, 1.55), mats.orangeMat);
  tFrame.position.y = .58; vmsG.add(tFrame);
  const tTongue = new THREE.Mesh(new THREE.BoxGeometry(1.15, .12, .14), mats.darkSteel);
  tTongue.position.set(-1.82, .56, 0); vmsG.add(tTongue);
  const tJack = new THREE.Mesh(new THREE.CylinderGeometry(.045, .055, .62, 6), mats.towerSteel);
  tJack.position.set(-2.25, .31, 0); vmsG.add(tJack);
  for (const wz of [-.86, .86]) {
    const tire = new THREE.Mesh(new THREE.CylinderGeometry(.36, .36, .22, 12), mats.tireMat);
    tire.rotation.x = Math.PI / 2; tire.position.set(.15, .36, wz); vmsG.add(tire);
    const rim = new THREE.Mesh(new THREE.CylinderGeometry(.17, .17, .24, 8), mats.whiteTankMat);
    rim.rotation.x = Math.PI / 2; rim.position.set(.15, .36, wz); vmsG.add(rim);
    const fender = new THREE.Mesh(new THREE.BoxGeometry(.82, .08, .26), mats.orangeMat);
    fender.position.set(.15, .78, wz); vmsG.add(fender);
  }
  for (const [jx, jz] of [[-1.15, -.72], [-1.15, .72], [1.15, -.72], [1.15, .72]]) {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(.035, .035, .58, 6), mats.darkSteel);
    leg.position.set(jx, .29, jz); vmsG.add(leg);
  }
  const batBox = new THREE.Mesh(new THREE.BoxGeometry(1.15, .68, 1.12), mats.orangeMat);
  batBox.position.set(-.42, 1.0, 0); vmsG.add(batBox);
  const vmsMast = new THREE.Mesh(new THREE.BoxGeometry(.22, 2.75, .22), mats.darkSteel);
  vmsMast.position.set(0, 2.0, 0); vmsG.add(vmsMast);
  // Black hooded LED matrix display cabinet facing oncoming Hwy 4 traffic + corner amber beacons + angled rooftop solar array
  const signCab = new THREE.Mesh(new THREE.BoxGeometry(4.58, 2.02, .32), mats.blackMat);
  signCab.position.set(0, 3.88, 0); vmsG.add(signCab);
  const signHood = new THREE.Mesh(new THREE.BoxGeometry(4.62, .08, .48), mats.darkSteel);
  signHood.position.set(0, 4.91, .09); vmsG.add(signHood);
  for (const sx of [-2.08, 2.08]) {
    const strobe = new THREE.Mesh(new THREE.CylinderGeometry(.09, .09, .14, 8), delinAmberMat);
    strobe.position.set(sx, 4.98, 0); vmsG.add(strobe);
  }
  // Angled top photovoltaic solar panel array charging the VMS trailer
  const vmsSolar = new THREE.Mesh(new THREE.BoxGeometry(2.65, .07, 1.35), solarMat);
  vmsSolar.position.set(0, 5.26, -.05); vmsSolar.rotation.x = .24; vmsG.add(vmsSolar);
  const solarStrut = new THREE.Mesh(new THREE.BoxGeometry(1.4, .38, .12), mats.darkSteel);
  solarStrut.position.set(0, 5.05, 0); vmsG.add(solarStrut);
  // VMS LED Dot-Matrix Face Planes (ledIdle & ledWarn animated by starbase.js!)
  const ledIdleTex = makeVmsTex(canvasTex, 'STARBASE · TX', 'HWY 4 OPEN TO BEACH', false);
  const ledWarnTex = makeVmsTex(canvasTex, 'HWY 4 CLOSURE', 'SPACEFLIGHT OPS', true);
  const ledIdle = new THREE.Mesh(new THREE.PlaneGeometry(4.36, 1.82), new THREE.MeshBasicMaterial({ map: ledIdleTex, side: THREE.DoubleSide }));
  ledIdle.position.set(0, 3.88, .175); vmsG.add(ledIdle);
  const ledWarn = new THREE.Mesh(new THREE.PlaneGeometry(4.36, 1.82), new THREE.MeshBasicMaterial({ map: ledWarnTex, side: THREE.DoubleSide }));
  ledWarn.position.set(0, 3.88, .175); ledWarn.visible = false; vmsG.add(ledWarn);
  gateRoadG.add(vmsG);
  root.add(gateRoadG);

  // -------------------------------------------------------------------------
  // 4. NSF / SPACEFLIGHT MEDIA ROW (SOUTH SIDE OF HIGHWAY 4)
  //    Pop-up Canopy Tent, 600mm White Super-Telephoto Rigs, Starlink Gen 3
  //    Live-Stream Dish, Folding Camp Chairs & Portable Power Station / Cooler!
  // -------------------------------------------------------------------------
  const mediaG = new THREE.Group();
  mediaG.position.set(...P(-88, -106, 0));

  // Pop-Up Dark-Blue & White EZ-Up Canopy Shade Tent (behind camera line so Pad A sightline stays 100% clear!)
  const canopyNavyMat = std(0x16325b, .84, .05);
  const canopyValanceTex = canvasTex(384, 64, (x, w, h) => {
    x.fillStyle = '#16325b'; x.fillRect(0, 0, w, h);
    x.fillStyle = '#f8fafc'; x.fillRect(0, h - 10, w, 10);
    x.fillStyle = '#f8fafc'; x.font = '900 26px Arial, sans-serif'; x.textAlign = 'center';
    x.fillText('NSF · STARBASE LIVE MEDIA', w / 2, 39);
  }, false);
  const canopyValanceMat = new THREE.MeshStandardMaterial({ map: canopyValanceTex, roughness: .82, side: THREE.DoubleSide });
  const tentG = new THREE.Group();
  tentG.position.set(-.6, 0, 2.45);
  for (const [lx, lz] of [[-1.75, -1.75], [1.75, -1.75], [-1.75, 1.75], [1.75, 1.75]]) {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(.055, 2.25, .055), mats.whiteTankMat);
    leg.position.set(lx, 1.125, lz); tentG.add(leg);
    const foot = new THREE.Mesh(new THREE.BoxGeometry(.16, .04, .16), mats.darkSteel);
    foot.position.set(lx, .02, lz); tentG.add(foot);
  }
  const tentRoof = new THREE.Mesh(new THREE.ConeGeometry(2.62, .92, 4), canopyNavyMat);
  tentRoof.position.y = 2.71; tentRoof.rotation.y = Math.PI / 4; tentG.add(tentRoof);
  // Crisp white corner ridge trims & navy/white valance skirt
  const valFront = new THREE.Mesh(new THREE.PlaneGeometry(3.56, .42), canopyValanceMat);
  valFront.position.set(0, 2.12, -1.78); valFront.rotation.y = Math.PI; tentG.add(valFront);
  const valBack = new THREE.Mesh(new THREE.PlaneGeometry(3.56, .42), canopyValanceMat);
  valBack.position.set(0, 2.12, 1.78); tentG.add(valBack);
  for (const sgn of [-1, 1]) {
    const valSide = new THREE.Mesh(new THREE.PlaneGeometry(3.56, .42), canopyNavyMat);
    valSide.position.set(sgn * 1.78, 2.12, 0); valSide.rotation.y = sgn * Math.PI / 2; tentG.add(valSide);
    const whiteTrim = new THREE.Mesh(new THREE.BoxGeometry(.04, .06, 3.58), mats.whiteTankMat);
    whiteTrim.position.set(sgn * 1.78, 1.92, 0); tentG.add(whiteTrim);
  }
  mediaG.add(tentG);

  // 4 Heavy Carbon-Fiber Tripods with 600mm White Super-Telephoto Cinema Lenses (Canon L red-ring / Sony G-Master style!)
  const lcdGlowMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });
  for (const [tx, tz, aimY] of [[-2.6, -.35, -.74], [-.75, -.75, -.78], [1.15, -.45, -.72], [2.75, -.15, -.68]]) {
    const rigG = new THREE.Group();
    rigG.position.set(tx, 0, tz);
    // 3 angled carbon-fiber tripod legs + locking collars + center column + fluid gimbal head
    for (let l = 0; l < 3; l++) {
      const a = (l / 3) * Math.PI * 2 + .35;
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(.024, .016, 1.52, 6), mats.blackMat);
      leg.position.set(Math.cos(a) * .28, .70, Math.sin(a) * .28);
      leg.rotation.z = Math.cos(a) * .28; leg.rotation.x = -Math.sin(a) * .28;
      rigG.add(leg);
    }
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(.07, .07, .14, 8), mats.darkSteel);
    hub.position.y = 1.40; rigG.add(hub);
    const camHead = new THREE.Group();
    camHead.position.y = 1.54;
    camHead.rotation.y = aimY;
    camHead.rotation.x = .18; // tilted up slightly toward 146 m Mechazilla & Starship!
    // Camera body + viewfinder hump + glowing flip-out live monitor + shotgun mic
    const camBody = new THREE.Mesh(new THREE.BoxGeometry(.18, .16, .16), mats.blackMat);
    camBody.position.z = .26; camHead.add(camBody);
    const lcd = new THREE.Mesh(new THREE.PlaneGeometry(.12, .08), lcdGlowMat);
    lcd.position.set(-.12, 0, .28); lcd.rotation.y = -.35; camHead.add(lcd);
    const mic = new THREE.Mesh(new THREE.CylinderGeometry(.016, .016, .20, 6), mats.darkSteel);
    mic.rotation.x = Math.PI / 2; mic.position.set(0, .12, .22); camHead.add(mic);
    // Stepped 600mm white telephoto barrel + red L-series ring + black focus ring + flared white hood + dark glass front element
    const barrelRear = new THREE.Mesh(new THREE.CylinderGeometry(.068, .055, .26, 10), mats.whiteTankMat);
    barrelRear.rotation.x = Math.PI / 2; barrelRear.position.z = .06; camHead.add(barrelRear);
    const focusRing = new THREE.Mesh(new THREE.CylinderGeometry(.084, .084, .09, 10), mats.blackMat);
    focusRing.rotation.x = Math.PI / 2; focusRing.position.z = -.10; camHead.add(focusRing);
    const barrelFront = new THREE.Mesh(new THREE.CylinderGeometry(.105, .082, .26, 10), mats.whiteTankMat);
    barrelFront.rotation.x = Math.PI / 2; barrelFront.position.z = -.26; camHead.add(barrelFront);
    const redRing = new THREE.Mesh(new THREE.CylinderGeometry(.108, .108, .022, 10), mats.redMat);
    redRing.rotation.x = Math.PI / 2; redRing.position.z = -.34; camHead.add(redRing);
    const hood = new THREE.Mesh(new THREE.CylinderGeometry(.112, .106, .18, 10), mats.whiteTankMat);
    hood.rotation.x = Math.PI / 2; hood.position.z = -.47; camHead.add(hood);
    const frontLens = new THREE.Mesh(new THREE.CylinderGeometry(.096, .096, .02, 10), mats.darkGlass);
    frontLens.rotation.x = Math.PI / 2; frontLens.position.z = -.55; camHead.add(frontLens);
    rigG.add(camHead);
    mediaG.add(rigG);
  }

  // White Starlink Gen 3 Flat Rectangular Dish mounted on a Tripod for Live Streaming!
  const slG = new THREE.Group();
  slG.position.set(4.55, 0, -.55);
  for (let l = 0; l < 3; l++) {
    const a = (l / 3) * Math.PI * 2;
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(.02, .016, 1.32, 6), mats.darkSteel);
    leg.position.set(Math.cos(a) * .26, .60, Math.sin(a) * .26);
    leg.rotation.z = Math.cos(a) * .30; leg.rotation.x = -Math.sin(a) * .30;
    slG.add(leg);
  }
  const slPole = new THREE.Mesh(new THREE.CylinderGeometry(.026, .026, .42, 6), mats.towerSteel);
  slPole.position.y = 1.35; slG.add(slPole);
  const slDish = new THREE.Mesh(new THREE.BoxGeometry(.62, .038, .40), mats.whiteTankMat);
  slDish.position.y = 1.56; slDish.rotation.set(-.42, .22, 0); slG.add(slDish);
  const slBack = new THREE.Mesh(new THREE.BoxGeometry(.56, .02, .34), mats.greyTankMat);
  slBack.position.set(0, 1.54, .01); slBack.rotation.set(-.42, .22, 0); slG.add(slBack);
  mediaG.add(slG);

  // Folding Camp Chairs (3 chairs with aluminum X-frame legs, armrests & canvas seats)
  const chairMatA = std(0x1e3a5f, .88, 0);
  const chairMatB = std(0x3f4f3c, .88, 0);
  for (const [cx, cz, ry, cMat] of [[-1.6, 1.65, 2.85, chairMatA], [.35, 1.85, 3.05, chairMatB], [2.25, 1.55, 3.35, chairMatA]]) {
    const chG = new THREE.Group();
    chG.position.set(cx, 0, cz); chG.rotation.y = ry;
    for (const sx of [-.26, .26]) {
      const l1 = new THREE.Mesh(new THREE.CylinderGeometry(.014, .014, .62, 5), mats.towerSteel);
      l1.position.set(sx, .24, 0); l1.rotation.x = .42; chG.add(l1);
      const l2 = new THREE.Mesh(new THREE.CylinderGeometry(.014, .014, .62, 5), mats.towerSteel);
      l2.position.set(sx, .24, 0); l2.rotation.x = -.42; chG.add(l2);
      const arm = new THREE.Mesh(new THREE.BoxGeometry(.08, .04, .54), cMat);
      arm.position.set(sx, .64, -.02); chG.add(arm);
    }
    const seat = new THREE.Mesh(new THREE.BoxGeometry(.54, .05, .48), cMat);
    seat.position.set(0, .44, 0); chG.add(seat);
    const back = new THREE.Mesh(new THREE.BoxGeometry(.54, .52, .05), cMat);
    back.position.set(0, .72, -.24); back.rotation.x = -.15; chG.add(back);
    mediaG.add(chG);
  }

  // Portable Solar Panel + Rugged Portable Power Station (EcoFlow/Jackery style) + Rotomolded Beach Cooler!
  const sol = new THREE.Mesh(new THREE.BoxGeometry(1.25, .05, .75), solarMat);
  sol.position.set(4.15, .36, .65); sol.rotation.x = -.45; mediaG.add(sol);
  const solStand = new THREE.Mesh(new THREE.BoxGeometry(.05, .52, .45), mats.darkSteel);
  solStand.position.set(4.15, .24, .78); mediaG.add(solStand);
  const pwrBox = new THREE.Mesh(new THREE.BoxGeometry(.48, .36, .34), mats.blackMat);
  pwrBox.position.set(3.25, .18, .92); mediaG.add(pwrBox);
  const pwrTrim = new THREE.Mesh(new THREE.BoxGeometry(.50, .06, .36), mats.orangeMat);
  pwrTrim.position.set(3.25, .33, .92); mediaG.add(pwrTrim);
  const pwrLcd = new THREE.Mesh(new THREE.PlaneGeometry(.14, .09), lcdGlowMat);
  pwrLcd.position.set(3.25, .22, .745); pwrLcd.rotation.y = Math.PI; mediaG.add(pwrLcd);
  const cooler = new THREE.Mesh(new THREE.BoxGeometry(.74, .44, .44), std(0xe8dfd0, .42, .05));
  cooler.position.set(-1.75, .22, 2.95); mediaG.add(cooler);
  const coolerLid = new THREE.Mesh(new THREE.BoxGeometry(.78, .08, .48), mats.whiteTankMat);
  coolerLid.position.set(-1.75, .46, 2.95); mediaG.add(coolerLid);

  // Stylized Launch-Day SpaceX/NSF Photographers & Spectators watching Pad A (grounds 1:1 human scale!)
  const specCols = [0x1e3a5f, 0x991b1b, 0x374151, 0x0f766e];
  const skinMat = std(0xd4a373, .85, 0);
  for (const [sx, sz, col] of [[-2.4, .55, specCols[0]], [-.55, .15, specCols[1]], [1.35, .45, specCols[2]], [5.4, .55, specCols[3]]]) {
    const spG = new THREE.Group();
    spG.position.set(sx, 0, sz);
    const legs = new THREE.Mesh(new THREE.CylinderGeometry(.15, .17, .85, 8), mats.darkSteel); legs.position.y = .42; spG.add(legs);
    const torso = new THREE.Mesh(new THREE.CylinderGeometry(.21, .17, .62, 8), std(col, .85, 0)); torso.position.y = 1.15; spG.add(torso);
    const head = new THREE.Mesh(new THREE.SphereGeometry(.14, 8, 6), skinMat); head.position.y = 1.60; spG.add(head);
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(.15, .15, .07, 8), mats.blackMat); cap.position.y = 1.69; spG.add(cap);
    mediaG.add(spG);
  }
  root.add(mediaG);
  // (Real SpaceX Launch Control Center lives west at the Starfactory Production Complex — NOT inside the Pad A blast zone!)

  // -------------------------------------------------------------------------
  // 5. BOCA CHICA VILLAGE ("STARBASE VILLAGE") — SABAL PALMS, POLISHED
  //    AIRSTREAMS & COASTAL PITCHED-ROOF BUNGALOWS W/ PORCHES & SOLAR PANELS
  // -------------------------------------------------------------------------
  const palmBarkTex = makePalmBarkTex(canvasTex);
  palmBarkTex.repeat.set(1, 3);
  const trunkMat = new THREE.MeshStandardMaterial({ map: palmBarkTex, roughness: .92, metalness: 0 });
  const frondMat = std(0x3a6a32, .82, .02);
  const dryFrondMat = std(0x9a825c, .94, 0);
  const airstreamTex = makeAirstreamTex(canvasTex);
  const airstreamMat = new THREE.MeshStandardMaterial({ map: airstreamTex, roughness: .16, metalness: .92 });
  const awningTex = canvasTex(128, 64, (x, w, h) => {
    for (let sx = 0; sx < w; sx += 16) {
      x.fillStyle = (sx % 32) ? '#f8fafc' : '#1e3a5f';
      x.fillRect(sx, 0, 16, h);
    }
  }, true);
  const awningMat = new THREE.MeshStandardMaterial({ map: awningTex, roughness: .82, side: THREE.DoubleSide });

  const villageG = new THREE.Group();
  villageG.position.set(...P(-215, -168, 0));
  for (let i = 0; i < 4; i++) {
    // Authentic polished-aluminum curved SpaceX Airstream trailers with awnings & panoramic front windows!
    const air = buildAirstream(THREE, airstreamMat, mats.darkGlass, mats.darkSteel, mats.blackMat, mats.whiteTankMat, awningMat);
    air.position.set(i * 12, 0, (i % 2) * 5);
    villageG.add(air);
    const palm = buildPalmTree(THREE, trunkMat, frondMat, dryFrondMat, 6.4 + (i % 2) * 1.4, i * 1.35 + .4);
    palm.position.set(i * 12 + 4.5, 0, -3.5);
    villageG.add(palm);
  }
  // SpaceX Telemetry & Starlink Tracking Radar Dish Farm (3 gleaming white parabolic dishes aimed skyward!)
  const dishG = new THREE.Group();
  dishG.position.set(...P(-76, -124, 0));
  const dishBowlGeo = new THREE.SphereGeometry(2.1, 14, 10, 0, Math.PI * 2, 0, Math.PI * .38);
  for (const [dx, dz, tilt] of [[-5.5, 0, .55], [0, -3.2, .45], [5.8, .6, .62]]) {
    const ped = new THREE.Mesh(new THREE.CylinderGeometry(.35, .55, 2.4, 8), mats.concreteMat);
    ped.position.set(dx, 1.2, dz); dishG.add(ped);
    const bowl = new THREE.Mesh(dishBowlGeo, mats.whiteTankMat);
    bowl.rotation.x = Math.PI - tilt; bowl.rotation.z = -.25;
    bowl.position.set(dx, 3.1, dz); dishG.add(bowl);
    const feed = new THREE.Mesh(new THREE.CylinderGeometry(.06, .06, 1.8, 6), mats.darkSteel);
    feed.position.set(dx + .3, 3.7, dz - .4); feed.rotation.x = -tilt; dishG.add(feed);
  }
  root.add(dishG);

  // 4 Tall White-and-Red-Striped Orbital Launch Site Lightning Protection Masts (iconic Boca Chica perimeter skyline!)
  for (const [lx, ly] of [[-58, -8], [76, -8], [-52, 104], [164, 118]]) {
    const mG = new THREE.Group();
    mG.position.set(...P(lx, ly, 0));
    const base = new THREE.Mesh(new THREE.BoxGeometry(2.2, 1.4, 2.2), mats.concreteMat); base.position.y = .7; mG.add(base);
    for (let s = 0; s < 6; s++) {
      const seg = new THREE.Mesh(new THREE.CylinderGeometry(.22 - s * .025, .26 - s * .025, 9.5, 6), s % 2 ? mats.redMat : mats.whiteTankMat);
      seg.position.y = 5.5 + s * 9.5; mG.add(seg);
    }
    const tipLight = new THREE.Mesh(new THREE.SphereGeometry(.38, 6, 6), new THREE.MeshBasicMaterial({ color: 0xff2828 }));
    tipLight.position.y = 59.5; mG.add(tipLight);
    root.add(mG);
  }

  // Upgraded SpaceX Starbase Village coastal bungalows: pitched overhanging roofs, recessed tinted windows, timber porches, HVAC & solar panels!
  const winGlowMat = new THREE.MeshBasicMaterial({ color: 0xffe4a8, transparent: true, opacity: .45 });
  const bungConfigs = [
    { x: -18, z: -14, wall: std(0xf2f0ea, .72, .04), roof: std(0x28313b, .48, .55), solar: true },
    { x: 4, z: -18, wall: std(0xdcd6c8, .76, .04), roof: std(0x36414c, .48, .55), solar: false },
    { x: 26, z: -15, wall: std(0xdce6ee, .72, .05), roof: std(0x222933, .45, .58), solar: true },
  ];
  for (const bc of bungConfigs) {
    const house = buildStarbaseBungalow(THREE, mats, bc.wall, bc.roof, mats.darkSteel, solarMat, winGlowMat, bc.solar);
    house.position.set(bc.x, 0, bc.z);
    villageG.add(house);
  }
  root.add(villageG);

  // Row of young Texas Sabal Palm Trees + Lush Green Lawn Strip + Concrete Curb + Black Rail Fence strictly between Highway 4 & Starfactory!
  const lawn = new THREE.Mesh(new THREE.PlaneGeometry(118, 16), std(0x4d6b34, .95, 0));
  lawn.rotation.x = -Math.PI / 2;
  lawn.position.set(...P(-264, -108, .06));
  lawn.rotation.z = .27;
  root.add(lawn);
  // Crisp white concrete roadside curb & black horizontal pipe rail fence along Starfactory lawn!
  const sfCurbG = new THREE.Group();
  sfCurbG.position.set(...P(-264, -116, 0)); sfCurbG.rotation.y = .27;
  const sfCurb = new THREE.Mesh(new THREE.BoxGeometry(118, .22, .38), mats.concreteMat);
  sfCurb.position.y = .11; sfCurbG.add(sfCurb);
  for (const ry of [.45, .92]) {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(118, .07, .07), mats.blackMat);
    rail.position.set(0, ry, -8.2); sfCurbG.add(rail);
  }
  root.add(sfCurbG);
  for (let i = 0; i < 7; i++) {
    const px = -310 + i * 15, py = -120 + i * 4.0;
    const pt = buildPalmTree(THREE, trunkMat, frondMat, dryFrondMat, 5.2 + (i % 3) * .55, i * .9);
    pt.position.set(...P(px, py, 0));
    root.add(pt);
  }

  // -------------------------------------------------------------------------
  // 6. BOCA CHICA BEACH & SPARKLING GULF OF MEXICO SHORELINE (East, x > 165)
  // -------------------------------------------------------------------------
  const beachG = new THREE.Group();
  beachG.position.set(...P(176, -12, 0));
  beachG.rotation.y = -Math.PI / 2 + .22;
  const beachSignTex = canvasTex(320, 160, (x, w, h) => {
    x.fillStyle = '#422006'; x.fillRect(0, 0, w, h);
    x.strokeStyle = '#fde68a'; x.lineWidth = 6; x.strokeRect(8, 8, w - 16, h - 16);
    x.fillStyle = '#fef3c7'; x.font = '900 28px Arial, sans-serif'; x.textAlign = 'center';
    x.fillText('BOCA CHICA BEACH', w / 2, 62);
    x.fillStyle = '#7dd3fc'; x.font = '700 22px Arial, sans-serif';
    x.fillText('GULF OF MEXICO · TX', w / 2, 108);
  }, false);
  for (const bx of [-1.2, 1.2]) {
    const bp = new THREE.Mesh(new THREE.CylinderGeometry(.09, .09, 2.4, 8), mats.woodMat);
    bp.position.set(bx, 1.2, 0); beachG.add(bp);
  }
  const bBoard = new THREE.Mesh(new THREE.BoxGeometry(3.2, 1.6, .16), new THREE.MeshBasicMaterial({ map: beachSignTex }));
  bBoard.position.set(0, 2.0, 0); beachG.add(bBoard);
  // Wooden beach-access bollards neatly along the North & South sand dune edges (leaving Highway 4 100% open to drive onto the sand!)
  for (let i = -6; i <= 6; i++) {
    if (Math.abs(i) < 3) continue;
    const bol = new THREE.Mesh(new THREE.CylinderGeometry(.11, .12, 1.15, 7), mats.woodMat);
    bol.position.set(i * 4.2, .55, -2.5); beachG.add(bol);
  }
  // Weathered slatted wooden coastal dune-protection snow-fencing with timber posts (leaving center beach ramp 100% open!)
  const sfTex = makeSnowFenceTex(canvasTex);
  sfTex.repeat.set(7, 1);
  const sfMat = new THREE.MeshBasicMaterial({ map: sfTex, transparent: true, alphaTest: .25, side: THREE.DoubleSide });
  const snowFenceSegs = [[18, -8], [-18, -8], [34, -14], [-34, -14], [50, -16], [-50, -16]];
  for (const [fx, fz] of snowFenceSegs) {
    const df = new THREE.Mesh(new THREE.PlaneGeometry(14, 1.08), sfMat);
    df.position.set(fx, .54, fz); beachG.add(df);
    for (let sx = -7; sx <= 7; sx += 3.5) {
      const sp = new THREE.Mesh(new THREE.CylinderGeometry(.045, .055, 1.26, 6), mats.woodMat);
      sp.position.set(fx + sx, .62, fz); beachG.add(sp);
    }
  }

  // Upgraded Wooden Beach Dune Overlook Boardwalk: weathered timber deck planks, sturdy wood posts + taut nautical rope handrails + Cameron County Park sign!
  const bwTex = makeBoardwalkTex(canvasTex);
  bwTex.repeat.set(2.5, 1.5);
  const bwDeckMat = new THREE.MeshStandardMaterial({ map: bwTex, roughness: .88, metalness: 0 });
  const ropeMat = std(0xc5a87a, .94, 0);
  const bWalk = new THREE.Group();
  bWalk.position.set(-10.5, 0, -4.5);
  // Support pilings & cross-joist stringers underneath boardwalk deck
  for (const [px, pz] of [[-3.3, -2.0], [0, -2.0], [3.3, -2.0], [-3.3, 2.0], [0, 2.0], [3.3, 2.0]]) {
    const piling = new THREE.Mesh(new THREE.CylinderGeometry(.09, .10, .75, 7), mats.woodMat);
    piling.position.set(px, .35, pz); bWalk.add(piling);
  }
  for (const sz of [-1.85, 0, 1.85]) {
    const joist = new THREE.Mesh(new THREE.BoxGeometry(7.0, .14, .14), mats.woodMat);
    joist.position.set(0, .52, sz); bWalk.add(joist);
  }
  // Weathered timber plank overlook deck + inland entry timber steps (+z side)
  const bwFloor = new THREE.Mesh(new THREE.BoxGeometry(7.2, .16, 4.4), bwDeckMat);
  bwFloor.position.y = .66; bWalk.add(bwFloor);
  for (let st = 0; st < 3; st++) {
    const step = new THREE.Mesh(new THREE.BoxGeometry(2.2, .14, .34), bwDeckMat);
    step.position.set(0, .50 - st * .18, 2.38 + st * .30); bWalk.add(step);
  }
  // Sturdy wood railing posts around perimeter + taut double nautical rope handrails!
  const postPts = [
    [-3.45, -2.05], [-1.15, -2.05], [1.15, -2.05], [3.45, -2.05],
    [3.45, 0], [3.45, 2.05], [1.15, 2.05], [-1.15, 2.05], [-3.45, 2.05], [-3.45, 0],
  ];
  for (const [px, pz] of postPts) {
    const post = new THREE.Mesh(new THREE.BoxGeometry(.15, 1.72, .15), mats.woodMat);
    post.position.set(px, .90, pz); bWalk.add(post);
    const cap = new THREE.Mesh(new THREE.BoxGeometry(.19, .05, .19), mats.darkSteel);
    cap.position.set(px, 1.77, pz); bWalk.add(cap);
  }
  const addRopeSpan = (ax, az, bx, bz) => {
    for (const ry of [1.15, 1.56]) {
      const a = new THREE.Vector3(ax, ry, az);
      const b = new THREE.Vector3(bx, ry, bz);
      const mid = a.clone().lerp(b, .5);
      mid.y -= .06; // natural taut nautical rope slight dip
      const curve = new THREE.QuadraticBezierCurve3(a, mid, b);
      const ropeGeo = new THREE.TubeGeometry(curve, 8, .026, 6, false);
      bWalk.add(new THREE.Mesh(ropeGeo, ropeMat));
    }
  };
  // Seaward (-z), East/West sides (±x), and inland (+z) leaving center entry open for steps
  addRopeSpan(-3.45, -2.05, -1.15, -2.05);
  addRopeSpan(-1.15, -2.05, 1.15, -2.05);
  addRopeSpan(1.15, -2.05, 3.45, -2.05);
  addRopeSpan(3.45, -2.05, 3.45, 0);
  addRopeSpan(3.45, 0, 3.45, 2.05);
  addRopeSpan(-3.45, -2.05, -3.45, 0);
  addRopeSpan(-3.45, 0, -3.45, 2.05);
  addRopeSpan(-3.45, 2.05, -1.15, 2.05);
  addRopeSpan(1.15, 2.05, 3.45, 2.05);
  // Crisp Cameron County / Boca Chica State Park Informational Sign!
  const parkSignTex = canvasTex(384, 240, (x, w, h) => {
    x.fillStyle = '#f8f5ec'; x.fillRect(0, 0, w, h);
    x.fillStyle = '#14532d'; x.fillRect(0, 0, w, 58);
    x.strokeStyle = '#78350f'; x.lineWidth = 8; x.strokeRect(4, 4, w - 8, h - 8);
    x.fillStyle = '#fef3c7'; x.font = '900 22px Arial, sans-serif'; x.textAlign = 'center';
    x.fillText('CAMERON COUNTY · TEXAS PARKS', w / 2, 36);
    x.fillStyle = '#0f172a'; x.font = '900 26px Arial, sans-serif';
    x.fillText('BOCA CHICA STATE PARK', w / 2, 98);
    x.fillStyle = '#334155'; x.font = '700 17px Arial, sans-serif';
    x.fillText('PROTECT COASTAL DUNES & SEA-OATS', w / 2, 134);
    x.fillText('KEMP’S RIDLEY SEA TURTLE NESTING AREA', w / 2, 162);
    x.fillStyle = '#b91c1c'; x.font = '800 17px Arial, sans-serif';
    x.fillText('STAY OFF DUNES · WATCH FOR CLOSURES', w / 2, 202);
  }, false);
  const psG = new THREE.Group();
  psG.position.set(2.35, 0, 2.38);
  for (const sx of [-.68, .68]) {
    const sp = new THREE.Mesh(new THREE.BoxGeometry(.09, 2.15, .09), mats.woodMat);
    sp.position.set(sx, 1.07, 0); psG.add(sp);
  }
  const psFrame = new THREE.Mesh(new THREE.BoxGeometry(1.68, 1.08, .09), mats.woodMat);
  psFrame.position.set(0, 1.78, 0); psG.add(psFrame);
  const psFace = new THREE.Mesh(new THREE.PlaneGeometry(1.56, .98), new THREE.MeshBasicMaterial({ map: parkSignTex, side: THREE.DoubleSide }));
  psFace.position.set(0, 1.78, .052); psG.add(psFace);
  bWalk.add(psG);
  beachG.add(bWalk);
  root.add(beachG);

  // Layered Coastal Sand Dune Ridge Mounds + Fuller Sea-Oats Coastal Grass Clumps (North & South of open Hwy 4 beach entrance!)
  const duneSandTex = makeSandDuneTex(canvasTex);
  duneSandTex.repeat.set(3, 2);
  const duneSandMat = new THREE.MeshStandardMaterial({ map: duneSandTex, roughness: .94, metalness: 0 });
  const duneRidgeGeo = new THREE.SphereGeometry(1, 14, 10, 0, Math.PI * 2, 0, Math.PI * .52);
  const seaOatsBladeGeo = new THREE.ConeGeometry(.24, 1.35, 4);
  const seaOatsMats = [std(0x6e7844, .92, 0), std(0x8c824e, .92, 0), std(0x556436, .92, 0), std(0xb5a16a, .94, 0)];
  const makeSeaOatsClump = (sc) => {
    const cg = new THREE.Group();
    for (let b = 0; b < 5; b++) {
      const ba = (b / 5) * Math.PI * 2 + (b % 2) * .35;
      const blade = new THREE.Mesh(seaOatsBladeGeo, seaOatsMats[b % seaOatsMats.length]);
      const hSc = sc * (.72 + (b % 3) * .22);
      blade.scale.set(sc * .68, hSc, sc * .68);
      blade.position.set(Math.cos(ba) * .22 * sc, hSc * .52, Math.sin(ba) * .22 * sc);
      blade.rotation.z = Math.cos(ba) * .28;
      blade.rotation.x = -Math.sin(ba) * .28;
      cg.add(blade);
    }
    return cg;
  };
  const duneMounds = [
    // North coastal dune ridge (well west of beach 4x4s and north of open beach entrance!)
    [176, 10, 7.5, 11.5, 2.1], [174, 24, 8.2, 13.0, 2.45], [175, 42, 9.0, 15.0, 2.75],
    [177, 62, 8.5, 16.5, 2.5], [174, 85, 9.5, 18.0, 2.9], [176, 110, 9.0, 17.0, 2.6],
    // South coastal dune ridge (south of open Highway 4 beach entrance!)
    [179, -34, 7.8, 11.0, 2.15], [177, -50, 8.8, 14.0, 2.55], [176, -70, 9.2, 16.0, 2.8],
    [178, -94, 8.6, 17.0, 2.45], [175, -120, 9.8, 19.0, 2.9],
  ];
  for (let di = 0; di < duneMounds.length; di++) {
    const [dx, dy, rx, ry, dh] = duneMounds[di];
    const gh = packGround(pk, dx, dy);
    const mound = new THREE.Mesh(duneRidgeGeo, duneSandMat);
    mound.scale.set(rx, dh * .56, ry);
    mound.position.set(...W3(dx, dy, gh - .32));
    root.add(mound);
    // Cluster 5 swaying sea-oats dune grass tufts crowning each low natural sand ridge!
    for (let t = 0; t < 5; t++) {
      const tx = dx + (R() - .5) * rx * 1.15;
      const ty = dy + (R() - .5) * ry * 1.15;
      const dFrac = Math.min(1, Math.hypot((tx - dx) / rx, (ty - dy) / ry));
      const crestH = gh + dh * .56 * Math.sqrt(Math.max(0, 1 - dFrac * dFrac)) - .35;
      const clump = makeSeaOatsClump(.85 + R() * .65);
      clump.position.set(...W3(tx, ty, crestH));
      clump.rotation.y = R() * Math.PI * 2;
      root.add(clump);
    }
  }

  // Round 2 Seamless Mottled Pale-Tan Coastal Beach Sand & Olive-Brown Scrub Apron (x = 148..212, y = -140..140 — r2_sat_beach.png, w_04.jpg!)
  // Conforms cleanly to packGround(pk, x, y) + 0.028 with polygonOffsetFactor: -1 so Highway 4 asphalt (mh + .088, factor -4) stays 100% crisp above it!
  const beachApronGeo = new THREE.PlaneGeometry(64, 280, 32, 64);
  beachApronGeo.rotateX(-Math.PI / 2);
  const baPos = beachApronGeo.attributes.position;
  for (let i = 0; i < baPos.count; i++) {
    const wx = 180 + baPos.getX(i);
    const wy = -baPos.getZ(i);
    baPos.setY(i, packGround(pk, wx, wy) + .028);
  }
  beachApronGeo.computeVertexNormals();
  const beachApronTex = makeBeachApronTex(canvasTex);
  const beachApron = new THREE.Mesh(
    beachApronGeo,
    new THREE.MeshStandardMaterial({
      map: beachApronTex,
      roughness: .95,
      metalness: 0,
      transparent: true,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    })
  );
  beachApron.position.set(...W3(180, 0, 0));
  beachApron.renderOrder = 1;
  root.add(beachApron);

  // Richer Criss-Crossing Boca Chica Beach 4x4 Sand Tire Rut Tracks fanning out from the end of Highway 4 onto the beach! (w_08.jpg)
  const trackTex = canvasTex(128, 256, (x, w, h) => {
    x.clearRect(0, 0, w, h);
    // Light sunlit sand ridges pushed up beside each tire groove
    x.fillStyle = 'rgba(230,218,188,.34)';
    x.fillRect(14, 0, 8, h); x.fillRect(44, 0, 8, h);
    x.fillRect(76, 0, 8, h); x.fillRect(106, 0, 8, h);
    // Deep shadowed twin 4x4 tire ruts
    x.fillStyle = 'rgba(116,96,66,.52)';
    x.fillRect(22, 0, 22, h); x.fillRect(84, 0, 22, h);
    x.fillStyle = 'rgba(84,68,44,.38)';
    for (let y = 0; y < h; y += 10) {
      x.fillRect(24, y, 18, 4.5);
      x.fillRect(86, y + 3, 18, 4.5);
    }
  }, true);
  const trackMat = new THREE.MeshBasicMaterial({ map: trackTex, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 });
  const sandTrackSpecs = [
    // Fanning out directly from east end of Highway 4 (174, -17) onto open beach sand!
    [183, -15, -1.36, 22, 3.6],
    [182, -10, -.82, 26, 3.2],
    [182, -22, 1.02, 24, 3.2],
    [185, -18, 1.38, 26, 3.0],
    // Criss-crossing coastal 4x4 driving ruts running north & south along firm beach sand!
    [189, 10, -.06, 58, 3.4],
    [193, -34, .08, 66, 3.4],
    [195, 42, -.03, 52, 3.2],
    [191, -6, .16, 46, 3.0],
    [194, -16, -.22, 42, 3.0],
  ];
  for (const [tx, ty, ry, len, tw] of sandTrackSpecs) {
    const trGeo = new THREE.PlaneGeometry(tw, len, 2, 16);
    trGeo.rotateX(-Math.PI / 2);
    const tPos = trGeo.attributes.position;
    const tUv = trGeo.attributes.uv;
    const co = Math.cos(ry), si = Math.sin(ry);
    for (let i = 0; i < tPos.count; i++) {
      const lx = tPos.getX(i), lz = tPos.getZ(i);
      const dx = lx * co + lz * si;
      const dz = -lx * si + lz * co;
      const wx = tx + dx, wy = ty - dz;
      tPos.setXYZ(i, dx, packGround(pk, wx, wy) + .048, dz);
      tUv.setY(i, tUv.getY(i) * (len / 4.2));
    }
    const tr = new THREE.Mesh(trGeo, trackMat);
    tr.position.set(...W3(tx, ty, 0));
    tr.renderOrder = 3;
    root.add(tr);
  }

  // Massey's Cryo Proof-Test Site Skyline (West-Southwest across South Bay — real Boca Chica test facility!)
  const masseyG = new THREE.Group();
  masseyG.position.set(...P(-365, -185, 0));
  // Steel Cryo Proof Test Stand holding gleaming stainless Starship test barrel
  for (const [cx, cz] of [[-5.5, -5.5], [5.5, -5.5], [-5.5, 5.5], [5.5, 5.5]]) {
    const col = new THREE.Mesh(new THREE.CylinderGeometry(.32, .38, 28, 8), mats.towerSteel);
    col.position.set(cx, 14, cz); masseyG.add(col);
  }
  const mCrown = new THREE.Mesh(new THREE.BoxGeometry(12.2, 1.4, 12.2), mats.darkSteel); mCrown.position.y = 28; masseyG.add(mCrown);
  const mTank = new THREE.Mesh(new THREE.CylinderGeometry(4.5, 4.5, 22, 16), mats.steelMat); mTank.position.y = 13.5; masseyG.add(mTank);
  const mDome = new THREE.Mesh(new THREE.SphereGeometry(4.5, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2), mats.steelMat); mDome.position.y = 24.5; masseyG.add(mDome);
  // Twin white LN2/LOX horizontal cryo tanks + elevated water tower + red FAA warning beacon
  for (const tz of [-16, -24]) {
    const ht = new THREE.Mesh(new THREE.CylinderGeometry(2.2, 2.2, 20, 12), mats.whiteTankMat);
    ht.rotation.z = Math.PI / 2; ht.position.set(18, 3.0, tz); masseyG.add(ht);
  }
  for (const [lx, lz] of [[-24, -14], [-18, -14], [-24, -20], [-18, -20]]) {
    const wtLeg = new THREE.Mesh(new THREE.CylinderGeometry(.22, .28, 22, 6), mats.towerSteel);
    wtLeg.position.set(lx, 11, lz); masseyG.add(wtLeg);
  }
  const wtBowl = new THREE.Mesh(new THREE.CylinderGeometry(4.6, 4.2, 7.5, 14), mats.whiteTankMat);
  wtBowl.position.set(-21, 25.5, -17); masseyG.add(wtBowl);
  const mBeacon = new THREE.Mesh(new THREE.SphereGeometry(.55, 6, 6), new THREE.MeshBasicMaterial({ color: 0xff2828 }));
  mBeacon.position.set(0, 29.8, 0); masseyG.add(mBeacon);
  const mCloudTex = makeCloudSpriteTex(canvasTex);
  const masseyVents = [];
  for (let i = 0; i < 4; i++) {
    const mv = new THREE.Sprite(new THREE.SpriteMaterial({ map: mCloudTex, color: 0xeef8ff, transparent: true, opacity: .42, depthWrite: false, fog: false }));
    mv.userData = { ph: i * .25 };
    masseyG.add(mv); masseyVents.push(mv);
  }
  root.add(masseyG);

  // Two 1:1 Sculpted 4x4 Beach Vehicles (Civilian White Ford F-250 & Crimson Off-Road 4x4 SUV w/ roof Maxtrax & rear spare) pitched cleanly to Boca Chica Beach sand!
  const bTruck = buildCrewPickup(THREE, mats.whiteTankMat, mats.darkGlass, mats.tireMat, false);
  bTruck.position.set(...W3(191, 26, packGround(pk, 191, 26) + .06)); bTruck.rotation.set(0, .35, -.035); root.add(bTruck);
  const bSuv = buildBeachSuv(THREE, mats.redMat);
  bSuv.position.set(...W3(192, 17, packGround(pk, 192, 17) + .06)); bSuv.rotation.set(0, -.22, -.035); root.add(bSuv);

  // Round 2 Authentic White Ford E-Series Class-C Beach Camper RV parked neatly on Boca Chica Beach sand facing slightly seaward! (w_05.jpg, w_08.jpg)
  const rvX = 194.2, rvY = -27.5, rvRy = -.22;
  const camperRv = buildCamperRv(THREE, mats, std, canvasTex);
  camperRv.position.set(...W3(rvX, rvY, packGround(pk, rvX, rvY) + .04));
  camperRv.rotation.set(0, rvRy, -.032);
  root.add(camperRv);

  // Round 2 Boca Chica Beach Life: Striped Blue-and-White Beach Shade Umbrella + Folding Beach Chair + Seated Spectator beside Class-C RV (w_05.jpg!)
  const campX = 196.0, campY = -31.2, campRy = .48;
  const beachCampG = new THREE.Group();
  beachCampG.position.set(...W3(campX, campY, packGround(pk, campX, campY) + .02));
  beachCampG.rotation.y = campRy;
  // Soft circular shade beneath beach umbrella
  const umbShad = new THREE.Mesh(
    new THREE.CircleGeometry(1.38, 16),
    new THREE.MeshBasicMaterial({ color: 0x0f172a, transparent: true, opacity: .24, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3 })
  );
  umbShad.rotation.x = -Math.PI / 2; umbShad.position.set(.12, .03, -.08); umbShad.renderOrder = 3;
  beachCampG.add(umbShad);
  // Striped coastal royal-blue & crisp white beach umbrella tilted slightly against the Gulf sea breeze
  const umbG = new THREE.Group();
  umbG.position.set(-.32, 0, -.28);
  umbG.rotation.set(.11, 0, -.12);
  const umbPole = new THREE.Mesh(new THREE.CylinderGeometry(.026, .028, 2.28, 8), mats.whiteTankMat);
  umbPole.position.y = 1.14; umbG.add(umbPole);
  const umbTex = makeUmbrellaTex(canvasTex);
  const umbCanopy = new THREE.Mesh(
    new THREE.ConeGeometry(1.34, .46, 16, 1, true),
    new THREE.MeshStandardMaterial({ map: umbTex, roughness: .78, metalness: 0, side: THREE.DoubleSide })
  );
  umbCanopy.position.y = 2.08; umbG.add(umbCanopy);
  const umbFinial = new THREE.Mesh(new THREE.SphereGeometry(.055, 8, 6), mats.whiteTankMat);
  umbFinial.position.y = 2.34; umbG.add(umbFinial);
  beachCampG.add(umbG);
  // Folding beach chair facing seaward & angled toward Mechazilla + seated spectator!
  const bChairG = new THREE.Group();
  bChairG.position.set(.25, 0, .18);
  bChairG.rotation.y = Math.PI / 2;
  const chairBlueMat = std(0x1d4ed8, .85, 0);
  for (const sx of [-.27, .27]) {
    const l1 = new THREE.Mesh(new THREE.CylinderGeometry(.014, .014, .56, 5), mats.towerSteel);
    l1.position.set(sx, .22, 0); l1.rotation.x = .46; bChairG.add(l1);
    const l2 = new THREE.Mesh(new THREE.CylinderGeometry(.014, .014, .56, 5), mats.towerSteel);
    l2.position.set(sx, .22, 0); l2.rotation.x = -.46; bChairG.add(l2);
    const arm = new THREE.Mesh(new THREE.BoxGeometry(.07, .035, .52), mats.woodMat);
    arm.position.set(sx, .58, .02); bChairG.add(arm);
  }
  const bcSeat = new THREE.Mesh(new THREE.BoxGeometry(.54, .045, .48), chairBlueMat);
  bcSeat.position.set(0, .38, .02); bChairG.add(bcSeat);
  const bcBack = new THREE.Mesh(new THREE.BoxGeometry(.54, .56, .045), chairBlueMat);
  bcBack.position.set(0, .66, -.22); bcBack.rotation.x = -.22; bChairG.add(bcBack);
  // Seated beach spectator relaxing in chair watching the Gulf surf & Mechazilla
  const shortsMat = std(0x334155, .88, 0);
  const shirtMat = std(0x0ea5e9, .84, 0);
  const hips = new THREE.Mesh(new THREE.BoxGeometry(.36, .16, .34), shortsMat);
  hips.position.set(0, .48, .02); bChairG.add(hips);
  for (const lx of [-.10, .10]) {
    const thigh = new THREE.Mesh(new THREE.CylinderGeometry(.075, .068, .38, 7), skinMat);
    thigh.rotation.x = Math.PI / 2 - .15; thigh.position.set(lx, .46, .24); bChairG.add(thigh);
    const shin = new THREE.Mesh(new THREE.CylinderGeometry(.062, .052, .42, 7), skinMat);
    shin.position.set(lx, .22, .44); shin.rotation.x = .12; bChairG.add(shin);
  }
  const sTorso = new THREE.Mesh(new THREE.CylinderGeometry(.19, .17, .54, 8), shirtMat);
  sTorso.position.set(0, .78, -.06); sTorso.rotation.x = -.18; bChairG.add(sTorso);
  for (const ax of [-.23, .23]) {
    const armM = new THREE.Mesh(new THREE.CylinderGeometry(.05, .045, .40, 6), skinMat);
    armM.position.set(ax, .68, .06); armM.rotation.x = 1.05; bChairG.add(armM);
  }
  const sHead = new THREE.Mesh(new THREE.SphereGeometry(.135, 8, 6), skinMat);
  sHead.position.set(0, 1.15, -.12); bChairG.add(sHead);
  const sHat = new THREE.Mesh(new THREE.CylinderGeometry(.22, .25, .04, 10), std(0xd6c49e, .9, 0));
  sHat.position.set(0, 1.24, -.12); bChairG.add(sHat);
  const sCrown = new THREE.Mesh(new THREE.CylinderGeometry(.12, .14, .10, 10), std(0xd6c49e, .9, 0));
  sCrown.position.set(0, 1.29, -.12); bChairG.add(sCrown);
  beachCampG.add(bChairG);
  // Small white beach cooler beside folding chair
  const bCool = new THREE.Mesh(new THREE.BoxGeometry(.52, .36, .34), mats.blueContainerMat);
  bCool.position.set(-.15, .18, .78); beachCampG.add(bCool);
  const bCoolLid = new THREE.Mesh(new THREE.BoxGeometry(.55, .07, .37), mats.whiteTankMat);
  bCoolLid.position.set(-.15, .38, .78); beachCampG.add(bCoolLid);
  root.add(beachCampG);

  // Round 2 Beachgoer Walking a Black Dog along the Reflective Wet-Sand Shoreline Swash Zone (x = 200, y = 4 — w_06.jpg!)
  const dogWalkX = 200, dogWalkY = 4;
  const dogWalkZ = Math.max(.92, packGround(pk, dogWalkX, dogWalkY));
  const dogWalkG = new THREE.Group();
  dogWalkG.position.set(...W3(dogWalkX, dogWalkY, dogWalkZ));
  dogWalkG.rotation.y = .08; // strolling north along the wet Boca Chica shoreline toward Mechazilla!
  // Walking beachgoer in natural coastal stride
  const wJacketMat = std(0x284360, .86, 0);
  const wLegL = new THREE.Mesh(new THREE.CylinderGeometry(.075, .062, .84, 7), mats.darkSteel);
  wLegL.position.set(-.10, .42, -.10); wLegL.rotation.x = .24; dogWalkG.add(wLegL);
  const wLegR = new THREE.Mesh(new THREE.CylinderGeometry(.075, .062, .84, 7), mats.darkSteel);
  wLegR.position.set(.10, .42, .12); wLegR.rotation.x = -.24; dogWalkG.add(wLegR);
  const wTorso = new THREE.Mesh(new THREE.CylinderGeometry(.20, .17, .60, 8), wJacketMat);
  wTorso.position.set(0, 1.12, 0); dogWalkG.add(wTorso);
  const wArmR = new THREE.Mesh(new THREE.CylinderGeometry(.052, .046, .52, 6), wJacketMat);
  wArmR.position.set(.24, 1.06, -.12); wArmR.rotation.x = .55; wArmR.rotation.z = -.18; dogWalkG.add(wArmR);
  const wArmL = new THREE.Mesh(new THREE.CylinderGeometry(.052, .046, .50, 6), wJacketMat);
  wArmL.position.set(-.24, 1.06, .08); wArmL.rotation.x = -.25; dogWalkG.add(wArmL);
  const wHead = new THREE.Mesh(new THREE.SphereGeometry(.135, 8, 6), skinMat);
  wHead.position.set(0, 1.56, 0); dogWalkG.add(wHead);
  const wCap = new THREE.Mesh(new THREE.CylinderGeometry(.14, .145, .07, 8), mats.blackMat);
  wCap.position.set(0, 1.65, 0); dogWalkG.add(wCap);
  // Black Retriever/Labrador Dog trotting eagerly along the wet shoreline ahead of owner!
  const dogG = new THREE.Group();
  dogG.position.set(.44, 0, -1.28);
  dogG.rotation.y = -.10;
  const dogBody = new THREE.Mesh(new THREE.BoxGeometry(.28, .28, .66), mats.blackMat);
  dogBody.position.set(0, .46, 0); dogG.add(dogBody);
  const dogChest = new THREE.Mesh(new THREE.SphereGeometry(.16, 8, 6), mats.blackMat);
  dogChest.position.set(0, .48, -.28); dogG.add(dogChest);
  const dogNeck = new THREE.Mesh(new THREE.CylinderGeometry(.09, .11, .22, 7), mats.blackMat);
  dogNeck.position.set(0, .62, -.34); dogNeck.rotation.x = .42; dogG.add(dogNeck);
  const dogCollar = new THREE.Mesh(new THREE.CylinderGeometry(.105, .11, .045, 8), mats.redMat);
  dogCollar.position.set(0, .60, -.33); dogCollar.rotation.x = .42; dogG.add(dogCollar);
  const dogHead = new THREE.Mesh(new THREE.BoxGeometry(.16, .15, .20), mats.blackMat);
  dogHead.position.set(0, .71, -.42); dogG.add(dogHead);
  const dogSnout = new THREE.Mesh(new THREE.BoxGeometry(.10, .09, .14), mats.blackMat);
  dogSnout.position.set(0, .68, -.55); dogG.add(dogSnout);
  for (const ex of [-.09, .09]) {
    const ear = new THREE.Mesh(new THREE.BoxGeometry(.04, .11, .08), mats.blackMat);
    ear.position.set(ex, .68, -.39); dogG.add(ear);
  }
  const dogTail = new THREE.Mesh(new THREE.CylinderGeometry(.024, .038, .36, 6), mats.blackMat);
  dogTail.position.set(0, .58, .42); dogTail.rotation.x = -.78; dogG.add(dogTail);
  for (const [dlx, dlz, tilt] of [[-.09, -.24, .25], [.09, -.24, -.22], [-.09, .24, -.25], [.09, .24, .22]]) {
    const dLeg = new THREE.Mesh(new THREE.CylinderGeometry(.038, .03, .36, 6), mats.blackMat);
    dLeg.position.set(dlx, .18, dlz); dLeg.rotation.x = tilt; dogG.add(dLeg);
  }
  dogWalkG.add(dogG);
  // Taut curved leash from beachgoer's right hand to dog's red collar
  const leashCurve = new THREE.QuadraticBezierCurve3(
    new THREE.Vector3(.26, .92, -.28),
    new THREE.Vector3(.38, .66, -.96),
    new THREE.Vector3(.47, .60, -1.60)
  );
  dogWalkG.add(new THREE.Mesh(new THREE.TubeGeometry(leashCurve, 10, .011, 5, false), mats.redMat));
  root.add(dogWalkG);

  // Sun-bleached Gulf driftwood logs & Kemp's Ridley sea-turtle conservation dune marker stakes (authentic Boca Chica Beach!)
  const driftMat = std(0xa89b87, .96, 0);
  for (const [dx, dy, len, rz] of [[193, 6, 3.2, .4], [194, -21, 2.6, -.6], [196, 36, 3.8, .25], [188, -42, 2.4, .85]]) {
    const log = new THREE.Mesh(new THREE.CylinderGeometry(.14, .18, len, 7), driftMat);
    log.rotation.z = Math.PI / 2; log.rotation.y = rz;
    log.position.set(...W3(dx, dy, packGround(pk, dx, dy) + .12));
    root.add(log);
  }
  for (const [sx, sy] of [[182, 8], [181, 22], [182, -26]]) {
    const stake = new THREE.Mesh(new THREE.BoxGeometry(.08, 1.1, .08), mats.whiteTankMat);
    stake.position.set(...W3(sx, sy, packGround(pk, sx, sy) + .55));
    const flag = new THREE.Mesh(new THREE.BoxGeometry(.22, .16, .04), mats.orangeMat);
    flag.position.set(0, .42, .05); stake.add(flag);
    root.add(stake);
  }

  // Gradient Turquoise-to-Cobalt Gulf of Mexico Water + Wet-Sand Reflective Swash Zone + Rich Layered 4-Line Foamy White Gulf Surf Breakers!
  const gulfTex = canvasTex(256, 64, (x, w, h) => {
    const g = x.createLinearGradient(0, 0, w, 0);
    g.addColorStop(0, '#4f9aa0');
    g.addColorStop(.16, '#1c7c94');
    g.addColorStop(.55, '#0c5c7e');
    g.addColorStop(1, '#083f62');
    x.fillStyle = g; x.fillRect(0, 0, w, h);
    // Subtle sun-glint wave ripples across Gulf water
    x.fillStyle = 'rgba(255,255,255,.10)';
    for (let i = 0; i < 180; i++) x.fillRect((i * 47) % w, (i * 19) % h, 2, 7);
  }, false);
  const gulfPlane = new THREE.Mesh(
    new THREE.PlaneGeometry(260, 880),
    new THREE.MeshStandardMaterial({ map: gulfTex, roughness: .16, metalness: .38, polygonOffset: true, polygonOffsetFactor: -2 })
  );
  gulfPlane.rotation.x = -Math.PI / 2;
  gulfPlane.position.set(...W3(330, 0, 0.85));
  root.add(gulfPlane);

  // Wet-Sand Reflective Shoreline Swash Zone glistening right along the Gulf water edge!
  const swashTex = canvasTex(128, 128, (x, w, h) => {
    x.clearRect(0, 0, w, h);
    const g = x.createLinearGradient(0, 0, w, 0);
    g.addColorStop(0, 'rgba(138,116,84,0)');
    g.addColorStop(.24, 'rgba(132,112,82,.72)');
    g.addColorStop(.58, 'rgba(104,96,76,.88)');
    g.addColorStop(.86, 'rgba(72,118,120,.58)');
    g.addColorStop(1, 'rgba(79,154,160,0)');
    x.fillStyle = g; x.fillRect(0, 0, w, h);
    // Subtle glistening swash water streaks along wet beach slope
    x.fillStyle = 'rgba(210,234,240,.14)';
    for (let sy = 4; sy < h; sy += 16) x.fillRect(w * .32, sy, w * .42, 4);
  }, true);
  swashTex.repeat.set(1, 22);
  const swashPlane = new THREE.Mesh(
    new THREE.PlaneGeometry(15, 880),
    new THREE.MeshStandardMaterial({
      map: swashTex,
      roughness: .18,
      metalness: .35,
      transparent: true,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -3,
      polygonOffsetUnits: -3,
    })
  );
  swashPlane.rotation.x = -Math.PI / 2;
  swashPlane.position.set(...W3(199.5, 0, 0.91));
  swashPlane.renderOrder = 2;
  root.add(swashPlane);

  // Dynamic Sunrise / Sunset Golden Specular Shimmer Path glistening across the Gulf of Mexico!
  const shimTex = canvasTex(128, 128, (x, w, h) => {
    const g = x.createRadialGradient(w / 2, h / 2, 4, w / 2, h / 2, w / 2);
    g.addColorStop(0, 'rgba(255,214,128,.75)');
    g.addColorStop(.45, 'rgba(255,168,76,.35)');
    g.addColorStop(1, 'rgba(255,140,48,0)');
    x.fillStyle = g; x.fillRect(0, 0, w, h);
  }, false);
  const sunShimmer = new THREE.Mesh(
    new THREE.PlaneGeometry(210, 96),
    new THREE.MeshBasicMaterial({ map: shimTex, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending })
  );
  sunShimmer.rotation.x = -Math.PI / 2;
  sunShimmer.position.set(...W3(315, -18, 0.94));
  root.add(sunShimmer);

  // Round 2 Richer 4-Line Foamy White Gulf Surf Breakers (wider bright breaking crests + dense lacy foam webs — w_06.jpg, r2_sat_beach.png!)
  const foamTex = canvasTex(256, 512, (x, w, h) => {
    x.clearRect(0, 0, w, h);
    const g = x.createLinearGradient(0, 0, w, 0);
    g.addColorStop(0, 'rgba(255,255,255,0)');
    g.addColorStop(.12, 'rgba(255,255,255,.98)');
    g.addColorStop(.28, 'rgba(250,254,255,.92)');
    g.addColorStop(.55, 'rgba(240,250,255,.68)');
    g.addColorStop(.82, 'rgba(224,244,255,.32)');
    g.addColorStop(1, 'rgba(255,255,255,0)');
    x.fillStyle = g; x.fillRect(0, 0, w, h);
    let s = 5521;
    const rnd = () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
    // Dense trailing bubbly lacy sea-foam web cells
    for (let i = 0; i < 240; i++) {
      const fx = 24 + rnd() * (w * .72), fy = rnd() * h, fr = 4 + rnd() * 16;
      x.strokeStyle = `rgba(255,255,255,${(.45 + rnd() * .52).toFixed(2)})`;
      x.lineWidth = 2.0 + rnd() * 2.2;
      x.beginPath(); x.arc(fx, fy, fr, 0, Math.PI * 2); x.stroke();
    }
    // Thick bright scalloped frothy leading wave surge
    x.fillStyle = 'rgba(255,255,255,.96)';
    for (let y = 0; y < h; y += 8) {
      const waveX = 34 + Math.sin(y * .048) * 14 + Math.cos(y * .12) * 7;
      x.beginPath(); x.arc(waveX, y, 9 + (y % 6), 0, Math.PI * 2); x.fill();
    }
  }, true);
  foamTex.repeat.set(1, 22);

  // Crisp bright pure-white rolling whitecap crest ribbon riding atop each of the 4 Gulf breaker lines
  const crestTex = canvasTex(128, 512, (x, w, h) => {
    x.clearRect(0, 0, w, h);
    const g = x.createLinearGradient(0, 0, w, 0);
    g.addColorStop(0, 'rgba(255,255,255,0)');
    g.addColorStop(.26, 'rgba(255,255,255,.98)');
    g.addColorStop(.52, 'rgba(255,255,255,.88)');
    g.addColorStop(.82, 'rgba(244,251,255,.35)');
    g.addColorStop(1, 'rgba(255,255,255,0)');
    x.fillStyle = g; x.fillRect(0, 0, w, h);
    x.fillStyle = 'rgba(255,255,255,.98)';
    for (let y = 0; y < h; y += 7) {
      const cx = w * .38 + Math.sin(y * .062) * 14 + Math.cos(y * .15) * 6;
      x.beginPath(); x.arc(cx, y, 8 + (y % 5), 0, Math.PI * 2); x.fill();
    }
  }, true);
  crestTex.repeat.set(1, 22);

  const surfStrips = [];
  const surfConfigs = [
    { x: 202.2, w: 9.6, op: .86, crestOp: .80, z: .95, ph: 0 },
    { x: 211.2, w: 11.4, op: .78, crestOp: .72, z: .965, ph: 1.55 },
    { x: 221.8, w: 10.6, op: .70, crestOp: .64, z: .98, ph: 3.10 },
    { x: 233.5, w: 9.4, op: .62, crestOp: .54, z: .995, ph: 4.65 },
  ];
  for (const sc of surfConfigs) {
    const surf = new THREE.Mesh(
      new THREE.PlaneGeometry(sc.w, 840),
      new THREE.MeshBasicMaterial({ map: foamTex, transparent: true, opacity: sc.op, depthWrite: false })
    );
    surf.rotation.x = -Math.PI / 2;
    surf.position.set(...W3(sc.x, 0, sc.z));
    surf.userData = { baseX: sc.x, ph: sc.ph };
    surf.renderOrder = 4;
    // Bright whitecap roller crest child rides smoothly with each rolling wave breaker!
    const crest = new THREE.Mesh(
      new THREE.PlaneGeometry(sc.w * .44, 840),
      new THREE.MeshBasicMaterial({ map: crestTex, transparent: true, opacity: sc.crestOp, depthWrite: false })
    );
    crest.position.set(-sc.w * .18, 0, .008);
    crest.renderOrder = 5;
    surf.add(crest);
    root.add(surf); surfStrips.push(surf);
  }

  // Highway 4 Warm LED Streetlights along STARBASE Plaza & Viewing Corridor (clear of STARBASE monument view!)
  const streetLampMat = new THREE.MeshBasicMaterial({ color: 0xfff0c8 });
  for (const [lx, ly] of [[-158, -98], [-108, -82], [-84, -76], [-58, -68]]) {
    const lh = packGround(pk, lx, ly);
    const slG = new THREE.Group();
    slG.position.set(...W3(lx, ly, lh));
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(.07, .11, 7.6, 6), mats.darkSteel); pole.position.y = 3.8; slG.add(pole);
    const arm = new THREE.Mesh(new THREE.BoxGeometry(1.8, .09, .09), mats.darkSteel); arm.position.set(.8, 7.55, 0); slG.add(arm);
    const bulb = new THREE.Mesh(new THREE.BoxGeometry(.55, .14, .28), streetLampMat); bulb.position.set(1.55, 7.45, 0); slG.add(bulb);
    root.add(slG);
  }

  // Upgraded Offshore Gulf of Mexico Gas Platforms: Steel Lattice Jacket Legs, Helideck Pad, Derrick Tower, Red Beacon & Orange Gas Flare!
  const heliPadTex = makeHelideckTex(canvasTex);
  const heliPadMat = new THREE.MeshStandardMaterial({ map: heliPadTex, roughness: .65, metalness: .15 });
  const flareCoreMat = new THREE.MeshBasicMaterial({ color: 0xffb703 });
  const flareOuterMat = new THREE.MeshBasicMaterial({ color: 0xff5a00, transparent: true, opacity: .82 });
  const redBeaconMat = new THREE.MeshBasicMaterial({ color: 0xff2d20 });
  const flareGlowTex = canvasTex(64, 64, (x, w, h) => {
    const g = x.createRadialGradient(w / 2, h / 2, 2, w / 2, h / 2, w / 2);
    g.addColorStop(0, 'rgba(255,190,64,.95)');
    g.addColorStop(.45, 'rgba(255,96,16,.55)');
    g.addColorStop(1, 'rgba(255,64,0,0)');
    x.fillStyle = g; x.fillRect(0, 0, w, h);
  }, false);
  const redGlowTex = canvasTex(64, 64, (x, w, h) => {
    const g = x.createRadialGradient(w / 2, h / 2, 2, w / 2, h / 2, w / 2);
    g.addColorStop(0, 'rgba(255,64,48,.95)');
    g.addColorStop(.5, 'rgba(255,32,24,.45)');
    g.addColorStop(1, 'rgba(255,0,0,0)');
    x.fillStyle = g; x.fillRect(0, 0, w, h);
  }, false);
  for (const [rx, ry, yaw] of [[425, 110, .35], [440, -145, -.42]]) {
    const rig = new THREE.Group();
    rig.position.set(...W3(rx, ry, 0.85));
    rig.rotation.y = yaw;
    // Steel lattice jacket legs (4 battered corner legs + horizontal girts + X-bracing diagonals + yellow splash-zone bumpers)
    const corners = [[-5.2, -5.2], [5.2, -5.2], [-5.2, 5.2], [5.2, 5.2]];
    for (const [lx, lz] of corners) {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(.42, .56, 15.2, 8), mats.darkSteel);
      leg.position.set(lx * .92, 7.4, lz * .92);
      leg.rotation.z = lx > 0 ? .08 : -.08;
      leg.rotation.x = lz > 0 ? -.08 : .08;
      rig.add(leg);
      const bumper = new THREE.Mesh(new THREE.CylinderGeometry(.58, .58, 2.2, 8), mats.yellowMat);
      bumper.position.set(lx * .98, 1.3, lz * .98); rig.add(bumper);
    }
    for (const gy of [4.2, 9.6]) {
      for (const sgn of [-1, 1]) {
        const gX = new THREE.Mesh(new THREE.BoxGeometry(9.6, .28, .28), mats.darkSteel);
        gX.position.set(0, gy, sgn * 4.7); rig.add(gX);
        const gZ = new THREE.Mesh(new THREE.BoxGeometry(.28, .28, 9.6), mats.darkSteel);
        gZ.position.set(sgn * 4.7, gy, 0); rig.add(gZ);
      }
    }
    // Criss-cross diagonal lattice jacket X-braces on all 4 faces
    const diagGeo = new THREE.BoxGeometry(10.8, .22, .22);
    for (const sgn of [-1, 1]) {
      for (const tilt of [.52, -.52]) {
        const dFB = new THREE.Mesh(diagGeo, mats.towerSteel);
        dFB.position.set(0, 6.9, sgn * 4.7); dFB.rotation.z = tilt; rig.add(dFB);
        const dLR = new THREE.Mesh(diagGeo, mats.towerSteel);
        dLR.position.set(sgn * 4.7, 6.9, 0); dLR.rotation.y = Math.PI / 2; dLR.rotation.z = tilt; rig.add(dLR);
      }
    }
    // Multi-level production decks (cellar deck + main deck + crew quarters module + gas separator drums + yellow crane)
    const cellarDeck = new THREE.Mesh(new THREE.BoxGeometry(13.8, 1.4, 13.8), mats.darkSteel);
    cellarDeck.position.y = 14.2; rig.add(cellarDeck);
    const mainDeck = new THREE.Mesh(new THREE.BoxGeometry(15.2, 2.2, 14.8), mats.greyTankMat);
    mainDeck.position.y = 16.6; rig.add(mainDeck);
    const quarters = new THREE.Mesh(new THREE.BoxGeometry(5.6, 4.4, 6.4), mats.whiteTankMat);
    quarters.position.set(-4.0, 19.9, 3.2); rig.add(quarters);
    const sepTank = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.1, 6.2, 10), mats.whiteTankMat);
    sepTank.rotation.z = Math.PI / 2; sepTank.position.set(3.2, 19.0, 3.8); rig.add(sepTank);
    const cranePed = new THREE.Mesh(new THREE.CylinderGeometry(.55, .65, 3.4, 8), mats.yellowMat);
    cranePed.position.set(5.4, 19.4, -4.6); rig.add(cranePed);
    const craneBoom = new THREE.Mesh(new THREE.BoxGeometry(9.5, .45, .45), mats.yellowMat);
    craneBoom.position.set(9.2, 22.8, -4.6); craneBoom.rotation.z = .42; rig.add(craneBoom);
    // Cantilevered octagonal Helideck pad with painted yellow circle + white H!
    const hSupport = new THREE.Mesh(new THREE.BoxGeometry(6.2, .45, 5.2), mats.darkSteel);
    hSupport.position.set(-9.4, 21.4, 3.2); hSupport.rotation.z = -.24; rig.add(hSupport);
    const helideck = new THREE.Mesh(new THREE.CylinderGeometry(4.4, 4.4, .45, 8), heliPadMat);
    helideck.position.set(-11.4, 22.4, 3.2); rig.add(helideck);
    // Open steel lattice Derrick Tower + crown block + glowing red aviation warning beacon!
    for (const [dx, dz] of [[-1.6, -1.6], [1.6, -1.6], [-1.6, 1.6], [1.6, 1.6]]) {
      const dLeg = new THREE.Mesh(new THREE.CylinderGeometry(.14, .24, 17.5, 6), mats.towerSteel);
      dLeg.position.set(dx * .72, 26.2, dz * .72 - 1.2);
      dLeg.rotation.z = dx > 0 ? .07 : -.07;
      dLeg.rotation.x = dz > 0 ? -.07 : .07;
      rig.add(dLeg);
    }
    for (const dy of [21.5, 25.5, 29.5, 33.5]) {
      const w = 3.2 - (dy - 17.7) * .09;
      const gBox = new THREE.Mesh(new THREE.BoxGeometry(w, .22, w), mats.darkSteel);
      gBox.position.set(0, dy, -1.2); rig.add(gBox);
    }
    const beacon = new THREE.Mesh(new THREE.SphereGeometry(.68, 8, 8), redBeaconMat);
    beacon.position.set(0, 35.6, -1.2); rig.add(beacon);
    const beaconHalo = new THREE.Sprite(new THREE.SpriteMaterial({ map: redGlowTex, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false }));
    beaconHalo.position.set(0, 35.6, -1.2); beaconHalo.scale.set(5.5, 5.5, 1); rig.add(beaconHalo);
    // Cantilevered offshore Gas Flare Boom + Glowing Orange Gas Flare!
    const flareBoom = new THREE.Mesh(new THREE.BoxGeometry(16.5, .42, .42), mats.darkSteel);
    flareBoom.position.set(12.2, 21.8, 3.6); flareBoom.rotation.z = .44; rig.add(flareBoom);
    const flareTip = new THREE.Mesh(new THREE.CylinderGeometry(.22, .28, 2.2, 8), mats.darkSteel);
    flareTip.position.set(19.6, 26.2, 3.6); rig.add(flareTip);
    const flareOuter = new THREE.Mesh(new THREE.ConeGeometry(1.45, 4.6, 8), flareOuterMat);
    flareOuter.position.set(19.8, 29.4, 3.6); flareOuter.rotation.z = -.18; rig.add(flareOuter);
    const flareCore = new THREE.Mesh(new THREE.ConeGeometry(.75, 2.8, 8), flareCoreMat);
    flareCore.position.set(19.7, 28.6, 3.6); flareCore.rotation.z = -.16; rig.add(flareCore);
    const flareHalo = new THREE.Sprite(new THREE.SpriteMaterial({ map: flareGlowTex, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false }));
    flareHalo.position.set(19.8, 29.4, 3.6); flareHalo.scale.set(11.5, 11.5, 1); rig.add(flareHalo);
    root.add(rig);
  }
  const tankerG = new THREE.Group();
  const tkHull = new THREE.Mesh(new THREE.BoxGeometry(8, 4.5, 42), mats.redMat); tkHull.position.y = 2.25; tankerG.add(tkHull);
  const tkDeck = new THREE.Mesh(new THREE.BoxGeometry(8.2, 1.4, 42.2), mats.darkSteel); tkDeck.position.y = 4.9; tankerG.add(tkDeck);
  const tkBridge = new THREE.Mesh(new THREE.BoxGeometry(7.2, 7.5, 6.5), mats.whiteTankMat); tkBridge.position.set(0, 9.2, -14); tankerG.add(tkBridge);
  const tkLight = new THREE.Mesh(new THREE.SphereGeometry(.55, 6, 6), new THREE.MeshBasicMaterial({ color: 0xfff4d2 }));
  tkLight.position.set(0, 14.2, -14); tankerG.add(tkLight);
  tankerG.position.set(...W3(385, -40, 0.85));
  root.add(tankerG);

  // -------------------------------------------------------------------------
  // 7. DENSE BOCA CHICA COASTAL SCRUB BRUSH & FULLER SEA-OATS DUNE GRASS TUFTS
  // -------------------------------------------------------------------------
  const scrubCols = [0x4c5434, 0x5c5838, 0x3f4c2c, 0x6c6240, 0x7d7648];
  const scrubMats = scrubCols.map(c => std(c, .95, 0));
  const scrubGeo = new THREE.DodecahedronGeometry(1.0, 0);
  const scrubCount = api.LOWMEM ? 115 : 210;
  for (let i = 0; i < scrubCount; i++) {
    const sx = -245 + R() * 435, sy = -225 + R() * 440;
    if (sx > -78 && sx < 168 && sy > -24 && sy < 126) continue;
    if (sx > -295 && sx < -58 && sy > -140 && sy < -18) continue;
    if (Math.abs(sy - (-68 + (sx + 40) * 0.25)) < 17) continue;
    const sh = packGround(pk, sx, sy);
    if (sh < 1.55) continue;
    const isTuft = i % 3 === 0;
    const sc = .6 + R() * 1.45;
    if (isTuft) {
      const clump = makeSeaOatsClump(sc * .85);
      clump.position.set(...W3(sx, sy, sh));
      clump.rotation.y = R() * Math.PI * 2;
      root.add(clump);
    } else {
      const m = new THREE.Mesh(scrubGeo, scrubMats[i % scrubMats.length]);
      m.scale.set(sc * 1.4, sc * .52, sc * 1.3);
      m.position.set(...W3(sx, sy, sh + sc * .22));
      root.add(m);
    }
  }

  // -------------------------------------------------------------------------
  // 8. LIVING STARBASE AIRSPACE: RANGE SAFETY PATROL HELICOPTER & GULF SEAGULLS!
  // -------------------------------------------------------------------------
  const heliG = new THREE.Group();
  const hFus = new THREE.Mesh(new THREE.BoxGeometry(4.6, 1.5, 1.65), mats.whiteTankMat); hFus.position.y = 1.2; heliG.add(hFus);
  const hStripe = new THREE.Mesh(new THREE.BoxGeometry(4.64, .34, 1.69), mats.orangeMat); hStripe.position.y = 1.15; heliG.add(hStripe);
  const hCab = new THREE.Mesh(new THREE.BoxGeometry(1.7, .95, 1.55), mats.darkGlass); hCab.position.set(1.75, 1.4, 0); heliG.add(hCab);
  const hTail = new THREE.Mesh(new THREE.BoxGeometry(5.2, .38, .34), mats.whiteTankMat); hTail.position.set(-4.2, 1.55, 0); heliG.add(hTail);
  const hFin = new THREE.Mesh(new THREE.BoxGeometry(.9, 1.5, .14), mats.orangeMat); hFin.position.set(-6.6, 2.0, 0); heliG.add(hFin);
  const hRotor = new THREE.Group();
  hRotor.position.set(.2, 2.35, 0);
  hRotor.add(new THREE.Mesh(new THREE.BoxGeometry(10.2, .06, .28), mats.blackMat));
  hRotor.add(new THREE.Mesh(new THREE.BoxGeometry(.28, .06, 10.2), mats.blackMat));
  heliG.add(hRotor);
  const hBeacon = new THREE.Mesh(new THREE.SphereGeometry(.22, 6, 6), new THREE.MeshBasicMaterial({ color: 0xff2828 }));
  hBeacon.position.set(-6.6, 2.85, 0); heliG.add(hBeacon);
  root.add(heliG);

  // Coastal Gulf Seagulls gliding over Boca Chica Beach & tidal flats
  const gulls = [];
  const gWingGeo = new THREE.BoxGeometry(.95, .05, .22);
  for (let i = 0; i < 8; i++) {
    const gg = new THREE.Group();
    const wL = new THREE.Mesh(gWingGeo, mats.whiteTankMat); wL.position.x = -.45; gg.add(wL);
    const wR = new THREE.Mesh(gWingGeo, mats.whiteTankMat); wR.position.x = .45; gg.add(wR);
    gg.userData = { cx: 140 + (i % 3) * 35, cy: -80 + i * 28, r: 24 + (i % 4) * 11, h: 18 + (i % 5) * 6, sp: .28 + (i % 3) * .08, ph: i * 1.1, wL, wR };
    root.add(gg); gulls.push(gg);
  }

  // Solid Environment Colliders (berms, security fences, jersey barriers, W-beam guardrails, poles, VMS checkpoint, NSF media row, dishes, masts, village Airstreams & bungalows, beach boardwalk & snow-fences)
  const envColliders = [];
  const addOBB = (cx, cy, ry, lx0, lx1, lz0, lz1, h = 4, extra = {}) => envColliders.push({ kind: 'obb', cx, cy, ry, lx0, lx1, lz0, lz1, h, ...extra });
  const addCirc = (x, y, r, h = 6) => envColliders.push({ kind: 'circ', x, y, r, h });
  // Earthen blast berms
  for (const [bx, by, len, ry] of [[-12, -14, 72, .16], [78, 12, 86, .34]]) addOBB(bx, by, ry, -len / 2, len / 2, -4.4, 4.4, 3.2);
  // Security perimeter fences (closes ENTIRE Orbital Launch Site perimeter north of Highway 4!)
  for (let fi = 0; fi < fenceSegs.length; fi++) {
    const [fx, fy, flen, fry] = fenceSegs[fi];
    addOBB(fx, fy, fry, -flen / 2, flen / 2, -.45, .45, (fi === 2 || fi === 3) ? 3.25 : 2.9);
  }
  // Continuous north-side concrete jersey barriers & south-side Hwy 4 W-beam steel guardrails
  addOBB(-69.2, -57.8, .24, -44.2, 44.2, -.55, .55, 1.1);
  addOBB(42, -59, .24, -44.2, 44.2, -.45, .45, 1.1);
  addOBB(-182, -117.4, .297, -23.4, 23.4, -.45, .45, 1.1);
  // Roadblock checkpoint gate pillar + safety bollards + solar VMS trailer + dynamic gate bar (solid ONLY when closed during launch!)
  addOBB(-46, -63, .28, -.82, .82, -.70, .70, 2.0);
  addOBB(-46, -63, .28, -4.3, -1.1, -3.5, -.8, 4.5);
  addOBB(-46, -63, .28, 0, 7.4, -.35, .35, 1.8, { gateClosedOnly: true });
  // Utility power poles, Highway 4 LED streetlights & TxDOT / Historical Commission highway signs
  for (const [px, py] of poleCoords) addCirc(px, py, .35, 7.8);
  for (const [lx, ly] of [[-158, -98], [-108, -82], [-84, -76], [-58, -68]]) addCirc(lx, ly, .35, 7.6);
  for (const rs of roadSigns) addOBB(rs.x, rs.y, rs.ry, -1.35, 1.35, -.35, .35, 2.8);
  for (const us of uChannelSigns) addOBB(us.x, us.y, us.ry, -us.w * .55, us.w * .55, -.25, .25, us.postH);
  // NSF Media Row (canopy tent, 600mm telephoto tripods, Starlink Gen 3 dish, chairs, cooler & launch-day photographers!)
  addOBB(-88, -106, 0, -3.5, 6.2, -1.4, 4.4, 2.9);
  // Telemetry radar dishes + lightning masts + Starbase Village Airstreams, Bungalows (incl. porches & HVAC) & Sabal Palms
  for (const [dx, dz] of [[-5.5, 0], [0, -3.2], [5.8, .6]]) addCirc(-76 + dx, -124 - dz, 1.9, 4.5);
  for (const [lx, ly] of [[-58, -8], [76, -8], [-52, 104], [164, 118]]) addCirc(lx, ly, 1.4, 30);
  for (let i = 0; i < 4; i++) {
    addOBB(-215 + i * 12, -168 - (i % 2) * 5, 0, -4.5, 4.1, -1.5, 2.5, 3.0);
    addCirc(-215 + i * 12 + 4.5, -168 + 3.5, .45, 6.5);
  }
  for (const [hx, hz] of [[-18, -14], [4, -18], [26, -15]]) addOBB(-215 + hx, -168 - hz, 0, -6.0, 6.6, -4.6, 6.9, 5.6);
  // Starfactory lawn black pipe rail fence + 7 roadside Sabal palm trees
  addOBB(-264, -116, .27, -59.2, 59.2, -8.5, -7.8, 1.2);
  for (let i = 0; i < 7; i++) addCirc(-310 + i * 15, -120 + i * 4.0, .45, 5.5);
  // Boca Chica Beach sign, wooden dune overlook boardwalk + park sign, dune snow-fences, bollards (keeping Hwy 4 center open to sand!), parked beach 4x4s, Class-C RV camper & beach life
  const beachRy = -Math.PI / 2 + .22;
  addOBB(176, -12, beachRy, -1.7, 1.7, -.35, .35, 2.8);
  addOBB(176, -12, beachRy, -14.3, -6.7, -6.9, -1.2, 2.2);
  for (const [fx, fz] of snowFenceSegs) addOBB(176, -12, beachRy, fx - 7.1, fx + 7.1, fz - .35, fz + .35, 1.3);
  for (let i = -6; i <= 6; i++) {
    if (Math.abs(i) < 3) continue;
    addOBB(176, -12, beachRy, i * 4.2 - .25, i * 4.2 + .25, -2.75, -2.25, 1.2);
  }
  addOBB(191, 26, .35, -2.7, 2.7, -1.1, 1.1, 2.2);
  addOBB(192, 17, -.22, -2.4, 2.4, -1.05, 1.05, 2.1);
  addOBB(rvX, rvY, rvRy, -3.9, 3.9, -1.35, 1.35, 3.45);
  addOBB(campX, campY, campRy, -1.1, 1.1, -1.1, 1.1, 2.35);
  addOBB(dogWalkX, dogWalkY, .08, -.45, .85, -1.9, .45, 1.8);

  return { gateBar: barPiv, ledIdle, ledWarn, surfStrips, heliG, hRotor, gulls, tankerG, sunShimmer, masseyVents, envColliders };
}
