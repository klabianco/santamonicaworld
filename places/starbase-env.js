// Starbase Environment Module (Iterations 2, 3, 15):
// - Crushed-limestone Orbital Launch Site concrete apron & earthen grassy blast berms (from 2026 satellite + sb_real_pad1.jpg)
// - South Bay tidal mudflats & brackish lagoon pools + coastal dune scrub & sea-oats grass clumps
// - Highway 4 double-yellow markings, gravel verges, TxDOT road signs, utility poles + sagging cables, guardrails, jersey barriers
// - SpaceX perimeter chain-link fence, Launch Roadblock Gate + flashing amber LED sign
// - NSF / Media tripod viewing spot, parked SpaceX crew vehicles, Boca Chica Village bungalows/Airstreams, & Boca Chica Beach surf!

import { cabinet, drawer, passage, lightingCircuit, cooktop } from '../js/fixture-kit.js?v=1';
import { buildCrewPickup, buildBeachSuv } from './starbase-vehicles.js?v=3';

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

function makeOakFloorTex(canvasTex) {
  return canvasTex(256, 256, (x, w, h) => {
    x.fillStyle = '#b48a5a';
    x.fillRect(0, 0, w, h);
    let s = 2187;
    const rnd = () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
    const plankH = 22;
    for (let py = 0; py < h; py += plankH) {
      const sh = Math.floor((rnd() - .5) * 24);
      x.fillStyle = `rgb(${178 + sh},${136 + sh},${90 + sh})`;
      x.fillRect(0, py + 1.5, w, plankH - 2);
      x.fillStyle = 'rgba(78,52,28,.45)';
      x.fillRect(0, py, w, 1.5);
      // Staggered vertical plank butt-joint
      const jx = Math.floor(rnd() * w);
      x.fillRect(jx, py, 1.5, plankH);
      // Subtle oak grain lines
      x.fillStyle = 'rgba(92,62,32,.14)';
      for (let k = 0; k < 5; k++) x.fillRect(0, py + 3 + rnd() * (plankH - 5), w, 1);
    }
  }, true);
}

function makeRugTex(canvasTex) {
  return canvasTex(256, 256, (x, w, h) => {
    x.fillStyle = '#ddd6c7';
    x.fillRect(0, 0, w, h);
    x.strokeStyle = '#334155';
    x.lineWidth = 6;
    x.strokeRect(14, 14, w - 28, h - 28);
    x.strokeStyle = 'rgba(51,65,85,.35)';
    x.lineWidth = 3;
    for (let d = 40; d < w - 30; d += 36) {
      x.beginPath(); x.moveTo(24, d); x.lineTo(w - 24, d); x.stroke();
    }
    x.strokeStyle = '#64748b';
    x.lineWidth = 4;
    x.beginPath();
    x.moveTo(w / 2, 34); x.lineTo(w - 34, h / 2); x.lineTo(w / 2, h - 34); x.lineTo(34, h / 2);
    x.closePath(); x.stroke();
  }, false);
}

function makeWebcastTvTex(canvasTex) {
  return canvasTex(256, 144, (x, w, h) => {
    const g = x.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, '#07111f');
    g.addColorStop(.55, '#122944');
    g.addColorStop(1, '#09111a');
    x.fillStyle = g; x.fillRect(0, 0, w, h);
    // Warm sunlit horizon & Starship on Mechazilla silhouette
    const glow = x.createRadialGradient(w * .52, h * .68, 4, w * .52, h * .68, 72);
    glow.addColorStop(0, 'rgba(255,196,92,.85)');
    glow.addColorStop(.45, 'rgba(255,112,38,.35)');
    glow.addColorStop(1, 'rgba(255,90,20,0)');
    x.fillStyle = glow; x.fillRect(0, 0, w, h);
    x.fillStyle = '#cbd5e1';
    x.fillRect(w * .50 - 5, 22, 10, 68);
    x.beginPath(); x.moveTo(w * .50 - 5, 22); x.lineTo(w * .50, 8); x.lineTo(w * .50 + 5, 22); x.fill();
    x.fillStyle = '#475569';
    x.fillRect(w * .42, 18, 9, 86);
    // Bottom SpaceX telemetry overlay bar
    x.fillStyle = 'rgba(4,8,14,.86)';
    x.fillRect(0, h - 28, w, 28);
    x.fillStyle = '#ffffff';
    x.font = '800 11px monospace';
    x.textAlign = 'center';
    x.fillText('SPACEX  ·  T-00:00:12  ·  STARSHIP', w / 2, h - 10);
    x.fillStyle = '#ef4444';
    x.fillRect(10, 10, 34, 13);
    x.fillStyle = '#ffffff';
    x.font = '800 9px Arial, sans-serif';
    x.fillText('LIVE', 27, 20);
  }, false);
}

function makeStarshipPosterTex(canvasTex) {
  return canvasTex(192, 256, (x, w, h) => {
    const g = x.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, '#0a1628');
    g.addColorStop(.58, '#1e3a5f');
    g.addColorStop(.82, '#e97438');
    g.addColorStop(1, '#1b1d22');
    x.fillStyle = g; x.fillRect(0, 0, w, h);
    // Stylized Mars & Starship liftoff plume
    x.fillStyle = '#f8fafc';
    x.beginPath(); x.arc(w * .74, 52, 22, 0, Math.PI * 2); x.fill();
    x.fillStyle = '#fb923c';
    x.beginPath(); x.moveTo(w * .44, 152); x.lineTo(w * .56, 152); x.lineTo(w * .66, 228); x.lineTo(w * .34, 228); x.fill();
    x.fillStyle = '#e2e8f0';
    x.fillRect(w * .45, 58, w * .10, 96);
    x.beginPath(); x.moveTo(w * .45, 58); x.lineTo(w * .50, 34); x.lineTo(w * .55, 58); x.fill();
    x.fillStyle = '#ffffff';
    x.font = '900 18px Arial, sans-serif';
    x.textAlign = 'center';
    x.fillText('STARBASE', w / 2, h - 14);
  }, false);
}

function makeEngineerMonTex(canvasTex, isRight) {
  return canvasTex(256, 144, (x, w, h) => {
    x.fillStyle = '#07111d'; x.fillRect(0, 0, w, h);
    x.fillStyle = '#0f2238'; x.fillRect(0, 0, w, 20);
    x.fillStyle = isRight ? '#4ade80' : '#38bdf8';
    x.font = '800 10px monospace';
    x.fillText(isRight ? 'RAPTOR 3 · CHAMBER 350 BAR' : 'STARSHIP GNC · TELEMETRY', 10, 14);
    x.strokeStyle = 'rgba(56,189,248,.22)'; x.lineWidth = 1;
    for (let gy = 34; gy < h - 10; gy += 22) {
      x.beginPath(); x.moveTo(10, gy); x.lineTo(w - 10, gy); x.stroke();
    }
    x.strokeStyle = isRight ? '#4ade80' : '#38bdf8'; x.lineWidth = 2.2;
    x.beginPath();
    for (let px = 12; px < w - 12; px += 6) {
      const py = 82 + Math.sin(px * .06 + (isRight ? 1.4 : 0)) * 24 + Math.cos(px * .14) * 8;
      if (px === 12) x.moveTo(px, py); else x.lineTo(px, py);
    }
    x.stroke();
    x.fillStyle = '#e2e8f0';
    x.font = '700 10px monospace';
    x.fillText(isRight ? 'LOX 99.4%  CH4 99.1%  GO' : 'STARLINK: 248 Mbps · NOMINAL', 10, h - 10);
  }, false);
}

function makeBolonFloorTex(canvasTex) {
  return canvasTex(128, 128, (x, w, h) => {
    // Authentic Airstream Flying Cloud woven charcoal-grey Bolon vinyl flooring
    x.fillStyle = '#474c54';
    x.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 4) {
      x.fillStyle = (y % 8) ? 'rgba(92,99,110,.45)' : 'rgba(42,46,52,.45)';
      x.fillRect(0, y, w, 2);
    }
    for (let px = 0; px < w; px += 4) {
      x.fillStyle = (px % 8) ? 'rgba(110,118,128,.28)' : 'rgba(32,35,40,.30)';
      x.fillRect(px, 0, 2, h);
    }
  }, true);
}

function makeMarbleTableTex(canvasTex) {
  return canvasTex(256, 128, (x, w, h) => {
    // Authentic Flying Cloud 25FB marbled charcoal-grey laminate table & galley surface
    x.fillStyle = '#4f555e';
    x.fillRect(0, 0, w, h);
    let s = 4911;
    const rnd = () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
    for (let i = 0; i < 48; i++) {
      x.strokeStyle = i % 2 ? 'rgba(205,212,222,.22)' : 'rgba(30,34,40,.28)';
      x.lineWidth = 1 + rnd() * 2.5;
      x.beginPath();
      let px = rnd() * w, py = rnd() * h;
      x.moveTo(px, py);
      for (let k = 0; k < 5; k++) {
        px += (rnd() - .35) * 44;
        py += (rnd() - .5) * 28;
        x.lineTo(px, py);
      }
      x.stroke();
    }
  }, true);
}

function makeAirstreamLogoTex(canvasTex) {
  return canvasTex(384, 64, (x, w, h) => {
    x.clearRect(0, 0, w, h);
    x.fillStyle = '#111827';
    x.font = '900 34px "Helvetica Neue", Arial, sans-serif';
    x.textAlign = 'center';
    x.textBaseline = 'middle';
    const text = 'A I R S T R E A M';
    x.fillText(text, w / 2, h / 2 + 2);
  }, false);
}

function buildAirstream(THREE, airMat, darkGlass, darkSteel, blackMat, whiteMat, awningMat, airExtras) {
  // 100% WALK-IN 1:1 Airstream Flying Cloud 25FB Trailer (7.90 m L x 2.58 m W x 2.95 m H)
  // Grounded in 2026 Flying Cloud 25FB walkthrough frames (as_03.jpg, as_08.jpg, as_10.jpg)!
  const g = new THREE.Group();
  const {
    panGlassMat, bolonMat, marbleMat, cushionMat, lockerWhiteMat,
    curtainMat, warmLedMat, skylightMat, beddingWhiteMat, throwCharcoalMat,
    chromeMat, rockGuardMat, logoMat,
  } = airExtras;

  // 1. Steel undercarriage chassis frame, A-frame hitch tongue, tongue jack & dual-propane silver shroud
  const frame = new THREE.Mesh(new THREE.BoxGeometry(6.8, .16, 2.04), darkSteel);
  frame.position.set(0, .38, 0); g.add(frame);
  const hitchL = new THREE.Mesh(new THREE.BoxGeometry(1.38, .11, .10), blackMat);
  hitchL.position.set(-4.12, .42, -.26); hitchL.rotation.y = -.22; g.add(hitchL);
  const hitchR = new THREE.Mesh(new THREE.BoxGeometry(1.38, .11, .10), blackMat);
  hitchR.position.set(-4.12, .42, .26); hitchR.rotation.y = .22; g.add(hitchR);
  const coupler = new THREE.Mesh(new THREE.BoxGeometry(.28, .12, .16), blackMat);
  coupler.position.set(-4.72, .42, 0); g.add(coupler);
  const jack = new THREE.Mesh(new THREE.CylinderGeometry(.04, .04, .68, 8), blackMat);
  jack.position.set(-4.48, .36, 0); g.add(jack);
  const propane = new THREE.Mesh(new THREE.BoxGeometry(.54, .64, .78), airMat);
  propane.position.set(-4.12, .80, 0); g.add(propane);

  // Twin tandem alloy wheels (positioned authentically aft of the entry doorway & fold-out steps!)
  for (const wx of [1.05, 1.92]) {
    for (const wz of [-1.18, 1.18]) {
      const wh = new THREE.Mesh(new THREE.CylinderGeometry(.36, .36, .22, 14), blackMat);
      wh.rotation.x = Math.PI / 2; wh.position.set(wx, .36, wz); g.add(wh);
      const hub = new THREE.Mesh(new THREE.CylinderGeometry(.19, .19, .24, 12), chromeMat);
      hub.rotation.x = Math.PI / 2; hub.position.set(wx, .36, wz); g.add(hub);
    }
  }

  // 2. Woven Charcoal-Grey Bolon Vinyl Interior Floor (stadium-shaped to fit flush inside rounded nose/tail!)
  const flShape = new THREE.Shape();
  flShape.moveTo(-3.10, -1.16);
  flShape.lineTo(3.10, -1.16);
  flShape.quadraticCurveTo(3.78, -1.10, 3.84, 0);
  flShape.quadraticCurveTo(3.78, 1.10, 3.10, 1.16);
  flShape.lineTo(-3.10, 1.16);
  flShape.quadraticCurveTo(-3.78, 1.10, -3.84, 0);
  flShape.quadraticCurveTo(-3.78, -1.10, -3.10, -1.16);
  const flGeo = new THREE.ExtrudeGeometry(flShape, { depth: .06, bevelEnabled: false });
  flGeo.rotateX(Math.PI / 2);
  const floorMesh = new THREE.Mesh(flGeo, bolonMat);
  floorMesh.position.y = .485; // top surface at y = 0.485 m!
  g.add(floorMesh);

  // 3. HOLLOW CURVED RIVETED-ALUMINUM FUSELAGE SHELL (walkable interior + real transparent windows!)
  // Cross-section half-profile [z, y] from floor (0.48 m) to vaulted roof crest (2.74 m)
  const halfProf = [
    [1.16, .48],
    [1.24, .82],
    [1.29, 1.28],
    [1.27, 1.76],
    [1.20, 2.18],
    [.96, 2.50],
    [.52, 2.69],
    [0.0, 2.74],
  ];
  const makeShellStrip = (x0, x1, pts, mat) => {
    const pos = [], uvs = [], idx = [];
    const n = pts.length;
    for (let i = 0; i < n; i++) {
      const [pz, py] = pts[i];
      const v = i / Math.max(1, n - 1);
      pos.push(x0, py, pz, x1, py, pz);
      uvs.push(x0 * .22, v, x1 * .22, v);
      if (i < n - 1) {
        const a = i * 2, b = a + 1, c = a + 2, d = a + 3;
        idx.push(a, b, d, a, d, c);
      }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    geo.setIndex(idx);
    geo.computeVertexNormals();
    return new THREE.Mesh(geo, mat);
  };
  const mirrorProf = arr => arr.map(([pz, py]) => [-pz, py]);

  // Helper to build a side wall along [-3.10..+3.10] with real transparent window openings & optional doorway opening
  const buildSideShell = (sgn, openings) => {
    const sideProf = sgn > 0 ? halfProf : mirrorProf(halfProf);
    // Split vertically into: lower body (idx 0..2: y = 0.48..1.28), window band (idx 2..4: y = 1.28..2.18), upper roof vault (idx 4..7: y = 2.18..2.74)
    const lowerP = sideProf.slice(0, 3);
    const midP = sideProf.slice(2, 5);
    const upperP = sideProf.slice(4);
    // Upper roof vault spans entire 6.2 m length continuously (y = 2.18..2.74)
    g.add(makeShellStrip(-3.10, 3.10, upperP, airMat));
    // Build X intervals from openings
    const cuts = [-3.10];
    for (const op of openings) { cuts.push(op.x0, op.x1); }
    cuts.push(3.10);
    cuts.sort((a, b) => a - b);
    for (let k = 0; k < cuts.length - 1; k++) {
      const xa = cuts[k], xb = cuts[k + 1];
      if (xb - xa < .02) continue;
      const xm = (xa + xb) * .5;
      const hit = openings.find(op => xm > op.x0 && xm < op.x1);
      if (!hit) {
        g.add(makeShellStrip(xa, xb, lowerP, airMat));
        g.add(makeShellStrip(xa, xb, midP, airMat));
      } else if (hit.kind === 'door') {
        // Leave BOTH lower and mid bands 100% OPEN for the walk-in entry doorway (y = 0.48..2.18)!
      } else if (hit.kind === 'window') {
        g.add(makeShellStrip(xa, xb, lowerP, airMat));
        // Semi-transparent tinted window glass pane + crisp black frame strips
        g.add(makeShellStrip(xa, xb, midP, panGlassMat));
        const frTop = new THREE.Mesh(new THREE.BoxGeometry(xb - xa + .06, .045, .05), blackMat);
        frTop.position.set(xm, 2.17, sgn * 1.20); g.add(frTop);
        const frBot = new THREE.Mesh(new THREE.BoxGeometry(xb - xa + .06, .045, .05), blackMat);
        frBot.position.set(xm, 1.29, sgn * 1.29); g.add(frBot);
        for (const fx of [xa, xb]) {
          const frSide = new THREE.Mesh(new THREE.BoxGeometry(.045, .90, .05), blackMat);
          frSide.position.set(fx, 1.73, sgn * 1.245); frSide.rotation.x = -sgn * .095; g.add(frSide);
        }
      }
    }
  };
  // -Z side: full aluminum wall with 2 wide transparent side windows (lounge & galley/bed)
  buildSideShell(-1, [
    { kind: 'window', x0: -2.65, x1: -1.15 },
    { kind: 'window', x0: -.65, x1: .85 },
    { kind: 'window', x0: 1.55, x1: 2.75 },
  ]);
  // +Z side: split into LEFT (-3.10..-0.55) + 1.15 m OPEN ENTRY DOORWAY (-0.55..+0.60) + RIGHT (+0.60..+3.10)!
  buildSideShell(1, [
    { kind: 'window', x0: -2.65, x1: -1.10 },
    { kind: 'door', x0: -.55, x1: .60 },
    { kind: 'window', x0: 1.85, x1: 2.80 },
  ]);

  // Rounded Curved Front (-X) & Rear (+X) Bullet End Domes (hollow DoubleSide, with panoramic 3-panel wrap-around front windows!)
  const fullProf = [...mirrorProf(halfProf), ...halfProf.slice(0, -1).reverse()];
  const buildEndDome = (dir) => {
    const xBase = dir * 3.10;
    const rings = 8;
    const nP = fullProf.length;
    const midY = 1.52;
    const ringPts = [];
    for (let r = 0; r <= rings; r++) {
      const a = (r / rings) * (Math.PI / 2);
      const rx = xBase + dir * .85 * Math.sin(a);
      const c = Math.cos(a);
      const pts = [];
      for (let i = 0; i < nP; i++) {
        const [oz, oy] = fullProf[i];
        const pz = oz * c;
        const py = Math.max(.48, midY + (oy - midY) * Math.pow(Math.max(0, c), .68));
        pts.push([rx, py, pz, oy]);
      }
      ringPts.push(pts);
    }
    const alPos = [], alUvs = [], alIdx = [];
    const glPos = [], glUvs = [], glIdx = [];
    const addQuad = (posA, uvA, idxA, p00, p10, p11, p01, u0, u1, v0, v1) => {
      const base = posA.length / 3;
      posA.push(p00[0], p00[1], p00[2], p10[0], p10[1], p10[2], p11[0], p11[1], p11[2], p01[0], p01[1], p01[2]);
      uvA.push(u0, v0, u1, v0, u1, v1, u0, v1);
      idxA.push(base, base + 1, base + 2, base, base + 2, base + 3);
    };
    for (let r = 0; r < rings; r++) {
      for (let i = 0; i < nP - 1; i++) {
        const p00 = ringPts[r][i], p10 = ringPts[r + 1][i];
        const p11 = ringPts[r + 1][i + 1], p01 = ringPts[r][i + 1];
        const oyMid = (p00[3] + p01[3]) * .5;
        // Front (-X) nose panoramic 3-panel wrap-around window cutout band (seamless across center r = 1..7!)
        const isFrontWin = dir < 0 && r >= 1 && r <= 7 && oyMid > 1.26 && oyMid < 2.16;
        // Rear (+X) centered panoramic bedroom window
        const isRearWin = dir > 0 && r >= 3 && r <= 7 && oyMid > 1.32 && oyMid < 2.02;
        if (isFrontWin || isRearWin) {
          addQuad(glPos, glUvs, glIdx, p00, p10, p11, p01, r / rings, (r + 1) / rings, i / nP, (i + 1) / nP);
        } else {
          addQuad(alPos, alUvs, alIdx, p00, p10, p11, p01, r / rings, (r + 1) / rings, i / nP, (i + 1) / nP);
        }
      }
    }
    const buildBuf = (p, u, ix, m) => {
      if (!p.length) return;
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
      geo.setAttribute('uv', new THREE.Float32BufferAttribute(u, 2));
      geo.setIndex(ix);
      geo.computeVertexNormals();
      g.add(new THREE.Mesh(geo, m));
    };
    buildBuf(alPos, alUvs, alIdx, airMat);
    buildBuf(glPos, glUvs, glIdx, panGlassMat);
  };
  buildEndDome(-1);
  buildEndDome(1);

  // Front 3-panel wrap-around panoramic window mullions + stainless lower rock guards + curved crisp black AIRSTREAM script decal!
  for (const mz of [-.68, .68]) {
    const mull = new THREE.Mesh(new THREE.BoxGeometry(.05, .84, .05), blackMat);
    mull.position.set(-3.81, 1.68, mz); mull.rotation.z = .16; g.add(mull);
  }
  const rockG = new THREE.Mesh(new THREE.CylinderGeometry(1.25, 1.22, .54, 16, 1, true, Math.PI * .16, Math.PI * .68), rockGuardMat);
  rockG.scale.set(.68, 1.0, 1.0);
  rockG.rotation.y = Math.PI;
  rockG.position.set(-3.08, .90, 0); g.add(rockG);
  const logoGeo = new THREE.PlaneGeometry(.96, .18, 10, 1);
  const lPos = logoGeo.attributes.position;
  for (let li = 0; li < lPos.count; li++) {
    const u = lPos.getX(li) / .48;
    lPos.setZ(li, -.11 * u * u); // hugs curved aluminum front nose brow cleanly!
  }
  const logoDecal = new THREE.Mesh(logoGeo, logoMat);
  logoDecal.position.set(-3.86, 2.25, 0);
  logoDecal.rotation.y = -Math.PI / 2;
  logoDecal.rotation.x = -.48;
  g.add(logoDecal);

  // 4. OPEN ENTRY DOORWAY FRAME, SWUNG-OPEN ROUNDED ALUMINUM DOOR (115° OUTWARD) & 2 FOLD-OUT ALUMINUM STEPS
  const doorLintel = new THREE.Mesh(new THREE.BoxGeometry(1.22, .06, .07), chromeMat);
  doorLintel.position.set(.025, 2.18, 1.21); g.add(doorLintel);
  for (const jx of [-.55, .60]) {
    const jamb = new THREE.Mesh(new THREE.BoxGeometry(.06, 1.72, .08), chromeMat);
    jamb.position.set(jx, 1.34, 1.25); g.add(jamb);
  }
  const doorPiv = new THREE.Group();
  doorPiv.position.set(-.55, .48, 1.27);
  doorPiv.rotation.y = -115 * Math.PI / 180; // Swung 115° OUTWARD left so doorway is 100% open & inviting!
  const dLeaf = new THREE.Mesh(new THREE.BoxGeometry(1.08, 1.68, .06), airMat);
  dLeaf.position.set(.54, .85, 0); doorPiv.add(dLeaf);
  const dWinFr = new THREE.Mesh(new THREE.BoxGeometry(.54, .64, .07), blackMat);
  dWinFr.position.set(.54, 1.22, 0); doorPiv.add(dWinFr);
  const dWinGl = new THREE.Mesh(new THREE.BoxGeometry(.46, .56, .08), panGlassMat);
  dWinGl.position.set(.54, 1.22, 0); doorPiv.add(dWinGl);
  const dLatch = new THREE.Mesh(new THREE.BoxGeometry(.14, .06, .11), chromeMat);
  dLatch.position.set(.94, .88, 0); doorPiv.add(dLatch);
  g.add(doorPiv);

  // 2 Fold-out aluminum entry steps with non-slip treads
  for (const [sy, sz] of [[.24, 1.60], [.46, 1.34]]) {
    const st = new THREE.Mesh(new THREE.BoxGeometry(1.04, .05, .28), chromeMat);
    st.position.set(.025, sy, sz); g.add(st);
    const grip = new THREE.Mesh(new THREE.BoxGeometry(.96, .012, .10), blackMat);
    grip.position.set(.025, sy + .03, sz + .04); g.add(grip);
  }
  for (const sx of [-.48, .53]) {
    const strut = new THREE.Mesh(new THREE.BoxGeometry(.04, .34, .44), darkSteel);
    strut.position.set(sx, .30, 1.44); strut.rotation.x = -.55; g.add(strut);
  }

  // Extended coastal striped patio awning + 2 slim aluminum support arms (+Z side, clear of doorway!)
  const awn = new THREE.Mesh(new THREE.BoxGeometry(5.1, .05, 1.65), awningMat);
  awn.position.set(.05, 2.38, 1.94); awn.rotation.x = .16; g.add(awn);
  for (const ax of [-2.35, 2.45]) {
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(.024, .024, 2.24, 6), chromeMat);
    pole.position.set(ax, 1.12, 2.72); g.add(pole);
  }
  // Low-profile rooftop white Dometic AC shroud + glowing oval roof skylight
  const ac = new THREE.Mesh(new THREE.BoxGeometry(1.06, .24, .86), whiteMat);
  ac.position.set(.15, 2.86, 0); g.add(ac);
  const skylight = new THREE.Mesh(new THREE.CylinderGeometry(.38, .38, .04, 14), skylightMat);
  skylight.scale.set(1.55, 1, .88);
  skylight.position.set(-.15, 2.71, 0); g.add(skylight);

  // 5. COMPLETE 1:1 AIRSTREAM FLYING CLOUD 25FB INTERIOR (as_08.jpg, as_10.jpg!)
  // Warm interior ceiling LED strip + subtle warm PointLight
  const ceilLed = new THREE.Mesh(new THREE.BoxGeometry(5.6, .025, .07), warmLedMat);
  ceilLed.position.set(0, 2.71, 0); g.add(ceilLed);
  const airLight = new THREE.PointLight(0xfff4de, 9, 8.5, 1.8);
  airLight.position.set(-.1, 2.36, 0); g.add(airLight);

  // Front Panoramic Lounge (x = -3.55..-1.40): U-shaped cool-grey vinyl dinette wrapping marbled charcoal-grey table!
  // Left (-Z), Right (+Z) & Front (-X) bench bases + plush cool-grey vinyl cushions + backrests
  for (const sgn of [-1, 1]) {
    const bBase = new THREE.Mesh(new THREE.BoxGeometry(1.95, .36, .48), darkSteel);
    bBase.position.set(-2.45, .66, sgn * .88); g.add(bBase);
    const bSeat = new THREE.Mesh(new THREE.BoxGeometry(1.96, .12, .52), cushionMat);
    bSeat.position.set(-2.45, .90, sgn * .86); g.add(bSeat);
    const bBack = new THREE.Mesh(new THREE.BoxGeometry(1.92, .38, .12), cushionMat);
    bBack.position.set(-2.45, 1.12, sgn * 1.08); g.add(bBack);
  }
  const fBase = new THREE.Mesh(new THREE.BoxGeometry(.48, .36, 1.62), darkSteel);
  fBase.position.set(-3.36, .66, 0); g.add(fBase);
  const fSeat = new THREE.Mesh(new THREE.BoxGeometry(.52, .12, 1.66), cushionMat);
  fSeat.position.set(-3.34, .90, 0); g.add(fSeat);
  const fBack = new THREE.Mesh(new THREE.BoxGeometry(.12, .36, 1.48), cushionMat);
  fBack.position.set(-3.55, 1.12, 0); g.add(fBack);
  // Marbled charcoal-grey laminate dinette table on brushed-aluminum pedestal
  const tblLeg = new THREE.Mesh(new THREE.CylinderGeometry(.045, .055, .72, 8), chromeMat);
  tblLeg.position.set(-2.45, .84, 0); g.add(tblLeg);
  const tblTop = new THREE.Mesh(new THREE.BoxGeometry(1.16, .045, .68), marbleMat);
  tblTop.position.set(-2.45, 1.22, 0); g.add(tblTop);
  // Crisp white pleated window curtains framing the panoramic windows!
  for (const [cx, cz, ry] of [[-3.18, -.92, .45], [-3.18, .92, -.45], [-1.32, -1.16, 0], [-1.32, 1.16, 0]]) {
    const curt = new THREE.Mesh(new THREE.BoxGeometry(.24, .86, .07), curtainMat);
    curt.position.set(cx, 1.72, cz); curt.rotation.y = ry; g.add(curt);
  }
  // Curved matte-white overhead aircraft storage lockers + glowing warm under-cabinet LED strips!
  for (const sgn of [-1, 1]) {
    const lock = new THREE.Mesh(new THREE.BoxGeometry(1.85, .36, .34), lockerWhiteMat);
    lock.position.set(-2.22, 2.24, sgn * .92); lock.rotation.x = sgn * .32; g.add(lock);
    const led = new THREE.Mesh(new THREE.BoxGeometry(1.78, .025, .04), warmLedMat);
    led.position.set(-2.22, 2.04, sgn * .82); g.add(led);
  }

  // Midship Stainless Galley (x = -1.20..+1.00, z = -0.92): counter, recessed sink + chrome faucet, 3-burner cooktop, mini-fridge, overhead locker!
  const galCab = new THREE.Mesh(new THREE.BoxGeometry(2.15, .82, .56), darkSteel);
  galCab.position.set(-.10, .89, -.92); g.add(galCab);
  const galTop = new THREE.Mesh(new THREE.BoxGeometry(2.18, .05, .60), marbleMat);
  galTop.position.set(-.10, 1.32, -.92); g.add(galTop);
  // Recessed stainless sink + curved chrome gooseneck faucet
  const sinkBasin = new THREE.Mesh(new THREE.BoxGeometry(.52, .03, .38), chromeMat);
  sinkBasin.position.set(-.58, 1.34, -.90); g.add(sinkBasin);
  const sinkDark = new THREE.Mesh(new THREE.BoxGeometry(.44, .035, .30), darkSteel);
  sinkDark.position.set(-.58, 1.342, -.90); g.add(sinkDark);
  const faucetStem = new THREE.Mesh(new THREE.CylinderGeometry(.014, .016, .28, 6), chromeMat);
  faucetStem.position.set(-.58, 1.48, -1.10); g.add(faucetStem);
  const faucetSpout = new THREE.Mesh(new THREE.BoxGeometry(.028, .028, .16), chromeMat);
  faucetSpout.position.set(-.58, 1.61, -1.03); g.add(faucetSpout);
  // 3-burner black-glass stainless cooktop
  const cooktop = new THREE.Mesh(new THREE.BoxGeometry(.56, .03, .42), blackMat);
  cooktop.position.set(.18, 1.35, -.90); g.add(cooktop);
  for (const [bx, bz] of [[.04, -.82], [.32, -.82], [.18, -.99]]) {
    const gr = new THREE.Mesh(new THREE.CylinderGeometry(.075, .075, .02, 10), chromeMat);
    gr.position.set(bx, 1.37, bz); g.add(gr);
  }
  // Brushed-stainless mini-fridge door under right end of galley
  const fridge = new THREE.Mesh(new THREE.BoxGeometry(.58, .74, .04), chromeMat);
  fridge.position.set(.66, .88, -.63); g.add(fridge);
  const fridgeHdl = new THREE.Mesh(new THREE.BoxGeometry(.03, .28, .04), blackMat);
  fridgeHdl.position.set(.43, .92, -.60); g.add(fridgeHdl);
  // Galley overhead matte-white aircraft locker + warm LED under-cabinet strip
  const galLock = new THREE.Mesh(new THREE.BoxGeometry(2.05, .36, .34), lockerWhiteMat);
  galLock.position.set(-.08, 2.24, -.92); galLock.rotation.x = -.32; g.add(galLock);
  const galLed = new THREE.Mesh(new THREE.BoxGeometry(1.98, .025, .04), warmLedMat);
  galLed.position.set(-.08, 2.04, -.82); g.add(galLed);

  // Rear Queen Sleeping Quarter & Compact Brushed-Aluminum Wet Bath (x = +1.05..+3.50)
  const bedBase = new THREE.Mesh(new THREE.BoxGeometry(1.86, .34, 1.50), darkSteel);
  bedBase.position.set(2.55, .65, -.24); g.add(bedBase);
  const mattress = new THREE.Mesh(new THREE.BoxGeometry(1.82, .22, 1.46), beddingWhiteMat);
  mattress.position.set(2.55, .93, -.24); g.add(mattress);
  const throwBlanket = new THREE.Mesh(new THREE.BoxGeometry(.68, .24, 1.49), throwCharcoalMat);
  throwBlanket.position.set(2.00, .935, -.24); g.add(throwBlanket);
  for (const pz of [-.56, .08]) {
    const pil = new THREE.Mesh(new THREE.BoxGeometry(.38, .14, .54), beddingWhiteMat);
    pil.position.set(3.22, 1.09, pz); g.add(pil);
  }
  g.userData.galley={doorPiv,fridge,fridgeHdl,galLed};
  const bedLock = new THREE.Mesh(new THREE.BoxGeometry(1.35, .34, .32), lockerWhiteMat);
  bedLock.position.set(2.45, 2.24, -.92); bedLock.rotation.x = -.32; g.add(bedLock);
  const bedLed = new THREE.Mesh(new THREE.BoxGeometry(1.28, .025, .04), warmLedMat);
  bedLed.position.set(2.45, 2.05, -.82); g.add(bedLed);

  // Compact curved brushed-aluminum wet-bath enclosure (x = +1.00..+1.78, z = +0.52..+1.18, keeping central aisle open!)
  const bathBox = new THREE.Mesh(new THREE.BoxGeometry(.78, 1.88, .66), chromeMat);
  bathBox.position.set(1.38, 1.42, .85); g.add(bathBox);
  const bathDoor = new THREE.Mesh(new THREE.BoxGeometry(.54, 1.66, .04), airMat);
  bathDoor.position.set(1.38, 1.38, .51); g.add(bathDoor);
  const bathKnob = new THREE.Mesh(new THREE.CylinderGeometry(.024, .024, .06, 8), blackMat);
  bathKnob.rotation.x = Math.PI / 2; bathKnob.position.set(1.18, 1.34, .48); g.add(bathKnob);

  return g;
}

function buildStarbaseBungalow(THREE, mats, wallMat, roofMat, trimMat, solarMat, winGlowMat, hasSolar, houseExtras) {
  // 100% WALK-IN 1:1 SpaceX Starbase Village Renovated Employee Home (11.0 m W x 8.4 m D)
  const g = new THREE.Group();
  const {
    oakMat, drywallMat, baseboardMat, clearWinMat, rugMat, sofaMat, oakWoodMat,
    quartzMat, cabinetMat, chromeMat, tvMat, posterMat, monLMat, monRMat,
    duvetMat, navyThrowMat, ledDiskMat, lampShadeMat,
  } = houseExtras;

  // 1. Concrete stem foundation + warm oak wood-plank interior floor slab (top at 0.57 m) + flat interior ceiling (3.72 m)
  const found = new THREE.Mesh(new THREE.BoxGeometry(11.3, .54, 8.7), mats.concreteMat);
  found.position.y = .27; g.add(found);
  const oakFloor = new THREE.Mesh(new THREE.BoxGeometry(10.8, .04, 8.2), oakMat);
  oakFloor.position.y = .55; g.add(oakFloor);
  const ceiling = new THREE.Mesh(new THREE.BoxGeometry(10.8, .08, 8.2), drywallMat);
  ceiling.position.y = 3.76; g.add(ceiling);

  // 2. FOUR SEPARATE HOLLOW PERIMETER WALLS (thickness = 0.24 m, y = 0.55..4.17) WITH REAL OPEN WINDOWS & 1.50 m OPEN FRONT ENTRYWAY!
  const yBot = .55, yTop = 4.17, wallT = .24;
  // Exterior siding on outside face, warm-white interior drywall on inside face!
  const makeWallSegX = (x0, x1, y0, y1, zCenter, outDir) => {
    const w = x1 - x0, h = y1 - y0;
    if (w < .02 || h < .02) return;
    const facePosZ = outDir > 0 ? wallMat : drywallMat;
    const faceNegZ = outDir > 0 ? drywallMat : wallMat;
    const m = new THREE.Mesh(
      new THREE.BoxGeometry(w, h, wallT),
      [wallMat, wallMat, wallMat, wallMat, facePosZ, faceNegZ]
    );
    m.position.set((x0 + x1) * .5, (y0 + y1) * .5, zCenter);
    g.add(m);
  };
  const makeWallSegZ = (z0, z1, y0, y1, xCenter, outDir) => {
    const d = z1 - z0, h = y1 - y0;
    if (d < .02 || h < .02) return;
    const facePosX = outDir > 0 ? wallMat : drywallMat;
    const faceNegX = outDir > 0 ? drywallMat : wallMat;
    const m = new THREE.Mesh(
      new THREE.BoxGeometry(wallT, h, d),
      [facePosX, faceNegX, wallMat, wallMat, wallMat, wallMat]
    );
    m.position.set(xCenter, (y0 + y1) * .5, (z0 + z1) * .5);
    g.add(m);
  };
  const addWindowFrame = (wx, wy, wz, ww, wh, ry = 0) => {
    const wg = new THREE.Group();
    wg.position.set(wx, wy, wz); wg.rotation.y = ry;
    // Semi-transparent solar-tinted window glass letting daylight & Starbase views right into the home!
    const glass = new THREE.Mesh(new THREE.PlaneGeometry(ww - .06, wh - .06), clearWinMat);
    wg.add(glass);
    // Crisp dark architectural trim casing + center mullion
    const fTop = new THREE.Mesh(new THREE.BoxGeometry(ww + .16, .09, wallT + .05), trimMat);
    fTop.position.y = wh * .5; wg.add(fTop);
    const fBot = new THREE.Mesh(new THREE.BoxGeometry(ww + .18, .09, wallT + .07), trimMat);
    fBot.position.y = -wh * .5; wg.add(fBot);
    for (const sx of [-ww * .5, ww * .5]) {
      const fSide = new THREE.Mesh(new THREE.BoxGeometry(.09, wh + .08, wallT + .05), trimMat);
      fSide.position.x = sx; wg.add(fSide);
    }
    const mull = new THREE.Mesh(new THREE.BoxGeometry(.045, wh - .06, .07), trimMat);
    wg.add(mull);
    g.add(wg);
  };
  const buildWallX = (zCenter, outDir, openings) => {
    const cuts = [-5.50];
    for (const op of openings) cuts.push(op.a0, op.a1);
    cuts.push(5.50);
    cuts.sort((a, b) => a - b);
    for (let i = 0; i < cuts.length - 1; i++) {
      const a0 = cuts[i], a1 = cuts[i + 1];
      if (a1 - a0 < .02) continue;
      const am = (a0 + a1) * .5;
      const hit = openings.find(op => am > op.a0 && am < op.a1);
      if (!hit) {
        makeWallSegX(a0, a1, yBot, yTop, zCenter, outDir);
      } else {
        if (hit.y0 > yBot + .02) makeWallSegX(a0, a1, yBot, hit.y0, zCenter, outDir);
        if (hit.y1 < yTop - .02) makeWallSegX(a0, a1, hit.y1, yTop, zCenter, outDir);
        if (hit.kind === 'window') addWindowFrame(am, (hit.y0 + hit.y1) * .5, zCenter, a1 - a0, hit.y1 - hit.y0, outDir > 0 ? 0 : Math.PI);
      }
    }
  };
  const buildWallZ = (xCenter, outDir, openings) => {
    const cuts = [-3.96];
    for (const op of openings) cuts.push(op.a0, op.a1);
    cuts.push(3.96);
    cuts.sort((a, b) => a - b);
    for (let i = 0; i < cuts.length - 1; i++) {
      const a0 = cuts[i], a1 = cuts[i + 1];
      if (a1 - a0 < .02) continue;
      const am = (a0 + a1) * .5;
      const hit = openings.find(op => am > op.a0 && am < op.a1);
      if (!hit) {
        makeWallSegZ(a0, a1, yBot, yTop, xCenter, outDir);
      } else {
        if (hit.y0 > yBot + .02) makeWallSegZ(a0, a1, yBot, hit.y0, xCenter, outDir);
        if (hit.y1 < yTop - .02) makeWallSegZ(a0, a1, hit.y1, yTop, xCenter, outDir);
        if (hit.kind === 'window') addWindowFrame(xCenter, (hit.y0 + hit.y1) * .5, am, a1 - a0, hit.y1 - hit.y0, outDir > 0 ? Math.PI / 2 : -Math.PI / 2);
      }
    }
  };

  // Front wall (z = +4.08): LEFT wing (-5.5..-0.75) + OPEN 1.50 m x 2.30 m FRONT DOORWAY (-0.75..+0.75, y = 0.55..2.85) + transom header + RIGHT wing (+0.75..+5.5)!
  buildWallX(4.08, 1, [
    { kind: 'window', a0: -4.20, a1: -2.00, y0: 1.65, y1: 3.15 },
    { kind: 'door', a0: -.75, a1: .75, y0: .55, y1: 2.85 },
    { kind: 'window', a0: 2.00, a1: 4.20, y0: 1.65, y1: 3.15 },
  ]);
  // Back wall (z = -4.08): bedroom window + kitchen sink window
  buildWallX(-4.08, -1, [
    { kind: 'window', a0: -4.20, a1: -2.20, y0: 1.70, y1: 3.10 },
    { kind: 'window', a0: 2.20, a1: 4.20, y0: 1.75, y1: 3.10 },
  ]);
  // Left wall (x = -5.38): center side window leaving solid front-left wall (z = 1.2..3.9) for wall-mounted TV!
  buildWallZ(-5.38, -1, [
    { kind: 'window', a0: -.55, a1: .95, y0: 1.70, y1: 3.10 },
  ]);
  // Right wall (x = +5.38): kitchen side window leaving solid front-right wall for engineer desk!
  buildWallZ(5.38, 1, [
    { kind: 'window', a0: -2.20, a1: -.40, y0: 1.70, y1: 3.10 },
  ]);

  // Interior dark architectural baseboards along perimeter walls (split cleanly around open front doorway!)
  const addBaseX = (x0, x1, zPos) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(x1 - x0, .14, .03), baseboardMat);
    m.position.set((x0 + x1) * .5, .64, zPos); g.add(m);
  };
  const addBaseZ = (z0, z1, xPos) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(.03, .14, z1 - z0), baseboardMat);
    m.position.set(xPos, .64, (z0 + z1) * .5); g.add(m);
  };
  addBaseX(-5.25, 5.25, -3.94);
  addBaseX(-5.25, -.78, 3.94);
  addBaseX(.78, 5.25, 3.94);
  addBaseZ(-3.94, 3.94, -5.24);
  addBaseZ(-3.94, 3.94, 5.24);

  // Front doorway frame, metal threshold, porch sconce & wooden front door swung open 105° INWARD on left jamb!
  const doorHeaderTrim = new THREE.Mesh(new THREE.BoxGeometry(1.68, .10, wallT + .06), trimMat);
  doorHeaderTrim.position.set(0, 2.88, 4.08); g.add(doorHeaderTrim);
  for (const jx of [-.78, .78]) {
    const jamb = new THREE.Mesh(new THREE.BoxGeometry(.09, 2.34, wallT + .06), trimMat);
    jamb.position.set(jx, 1.72, 4.08); g.add(jamb);
  }
  const thresh = new THREE.Mesh(new THREE.BoxGeometry(1.52, .03, .28), chromeMat);
  thresh.position.set(0, .575, 4.08); g.add(thresh);
  const frontDoorPiv = new THREE.Group();
  frontDoorPiv.position.set(-.72, .57, 3.96);
  frontDoorPiv.rotation.y = 105 * Math.PI / 180; // Swung 105° INWARD on left jamb — wide open inviting home!
  const fDoorLeaf = new THREE.Mesh(new THREE.BoxGeometry(1.44, 2.24, .06), mats.woodMat);
  fDoorLeaf.position.set(.72, 1.12, 0); frontDoorPiv.add(fDoorLeaf);
  const fDoorLite = new THREE.Mesh(new THREE.BoxGeometry(.44, .74, .07), clearWinMat);
  fDoorLite.position.set(.72, 1.66, 0); frontDoorPiv.add(fDoorLite);
  const fDoorKnob = new THREE.Mesh(new THREE.SphereGeometry(.045, 8, 6), chromeMat);
  fDoorKnob.position.set(1.31, 1.05, .06); frontDoorPiv.add(fDoorKnob);
  const fDoorKnobIn = new THREE.Mesh(new THREE.SphereGeometry(.045, 8, 6), chromeMat);
  fDoorKnobIn.position.set(1.31, 1.05, -.06); frontDoorPiv.add(fDoorKnobIn);
  g.add(frontDoorPiv);
  const sconce = new THREE.Mesh(new THREE.BoxGeometry(.16, .24, .14), winGlowMat);
  sconce.position.set(1.08, 2.55, 4.24); g.add(sconce);

  // 3. Gabled Coastal Pitched Standing-Seam Metal Roof (y = 4.18..6.12) + Optional Solar Array
  const gableShape = new THREE.Shape();
  gableShape.moveTo(-5.85, 0);
  gableShape.lineTo(0, 1.85);
  gableShape.lineTo(5.85, 0);
  gableShape.closePath();
  const gableGeo = new THREE.ExtrudeGeometry(gableShape, { depth: 8.6, bevelEnabled: false });
  gableGeo.translate(0, 0, -4.3);
  const gableWall = new THREE.Mesh(gableGeo, wallMat);
  gableWall.position.y = 4.18; g.add(gableWall);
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
  if (hasSolar) {
    const solArr = new THREE.Mesh(new THREE.BoxGeometry(4.4, .07, 5.8), solarMat);
    solArr.position.set(3.05, 5.24, -.4);
    solArr.rotation.z = -slopeAng;
    g.add(solArr);
  }

  // 4. Front Timber Porch (z = 4.2..6.5, deck top y = 0.56), Porch Roof, Columns, Railings, 3 Wide Entry Steps & Side HVAC
  const pDeck = new THREE.Mesh(new THREE.BoxGeometry(10.8, .16, 2.34), mats.woodMat);
  pDeck.position.set(0, .48, 5.37); g.add(pDeck);
  const pRoof = new THREE.Mesh(new THREE.BoxGeometry(11.4, .12, 2.55), roofMat);
  pRoof.position.set(0, 3.72, 5.35); pRoof.rotation.x = .14; g.add(pRoof);
  for (const px of [-5.1, -1.45, 1.45, 5.1]) {
    const col = new THREE.Mesh(new THREE.BoxGeometry(.16, 3.18, .16), trimMat);
    col.position.set(px, 2.12, 6.36); g.add(col);
  }
  for (const [rx, rw] of [[-3.28, 3.65], [3.28, 3.65]]) {
    const topR = new THREE.Mesh(new THREE.BoxGeometry(rw, .08, .10), trimMat);
    topR.position.set(rx, 1.42, 6.36); g.add(topR);
    const botR = new THREE.Mesh(new THREE.BoxGeometry(rw, .06, .08), trimMat);
    botR.position.set(rx, .72, 6.36); g.add(botR);
    for (let bx = rx - rw / 2 + .35; bx < rx + rw / 2 - .2; bx += .45) {
      const bal = new THREE.Mesh(new THREE.BoxGeometry(.05, .68, .05), trimMat);
      bal.position.set(bx, 1.07, 6.36); g.add(bal);
    }
  }
  for (const sgn of [-1, 1]) {
    const sideR = new THREE.Mesh(new THREE.BoxGeometry(.09, .08, 2.15), trimMat);
    sideR.position.set(sgn * 5.1, 1.42, 5.30); g.add(sideR);
  }
  for (let st = 0; st < 3; st++) {
    const step = new THREE.Mesh(new THREE.BoxGeometry(2.74, .15, .36), mats.woodMat);
    step.position.set(0, .44 - st * .15, 6.62 + st * .34); g.add(step);
  }
  const hPad = new THREE.Mesh(new THREE.BoxGeometry(1.15, .12, 1.15), mats.concreteMat);
  hPad.position.set(6.05, .06, 1.85); g.add(hPad);
  const hBox = new THREE.Mesh(new THREE.BoxGeometry(.88, .82, .88), mats.greyTankMat);
  hBox.position.set(6.05, .52, 1.85); g.add(hBox);
  const hFan = new THREE.Mesh(new THREE.CylinderGeometry(.32, .32, .05, 10), mats.blackMat);
  hFan.position.set(6.05, .94, 1.85); g.add(hFan);
  const hPipe = new THREE.Mesh(new THREE.BoxGeometry(.6, .1, .1), mats.darkSteel);
  hPipe.position.set(5.65, .65, 1.85); g.add(hPipe);

  // 5. RENOVATED BOCA CHICA SPACEX EMPLOYEE HOME INTERIOR!
  // Ceiling fan + 4 warm recessed LED disks + 1 subtle warm interior PointLight
  const fanG = new THREE.Group();
  fanG.position.set(0, 3.72, .25);
  const fanRod = new THREE.Mesh(new THREE.CylinderGeometry(.025, .025, .28, 6), mats.darkSteel);
  fanRod.position.y = -.14; fanG.add(fanRod);
  const fanHub = new THREE.Mesh(new THREE.CylinderGeometry(.16, .14, .10, 10), mats.darkSteel);
  fanHub.position.y = -.30; fanG.add(fanHub);
  const fanLamp = new THREE.Mesh(new THREE.SphereGeometry(.11, 10, 6), ledDiskMat);
  fanLamp.scale.set(1, .55, 1); fanLamp.position.y = -.36; fanG.add(fanLamp);
  for (let b = 0; b < 4; b++) {
    const ba = (b / 4) * Math.PI * 2 + .4;
    const bl = new THREE.Mesh(new THREE.BoxGeometry(.66, .022, .13), oakWoodMat);
    bl.position.set(Math.cos(ba) * .42, -.29, Math.sin(ba) * .42);
    bl.rotation.y = -ba; fanG.add(bl);
  }
  g.add(fanG);
  const bulbs=[fanLamp];
  for (const [lx, lz] of [[-2.9, 1.9], [2.9, 1.9], [-2.9, -2.1], [2.9, -2.1]]) {
    const disk = new THREE.Mesh(new THREE.CylinderGeometry(.13, .13, .02, 10), ledDiskMat);
    disk.position.set(lx, 3.715, lz); g.add(disk);bulbs.push(disk);
  }
  const homeLight = new THREE.PointLight(0xfff1d6, 16, 13, 1.8);
  homeLight.position.set(0, 3.2, 0); g.add(homeLight);

  // LIVING ROOM (front-left, x = -4.8..-1.4, z = 0.4..3.5): woven rug, charcoal L-sectional sofa, oak coffee table, wall-mounted smart TV w/ SpaceX webcast, framed Starship canvas!
  const rug = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 2.55), rugMat);
  rug.rotation.x = -Math.PI / 2; rug.position.set(-3.2, .576, 2.05); g.add(rug);
  // Modern charcoal L-shaped sectional sofa facing left-wall TV
  const sofaMainSeat = new THREE.Mesh(new THREE.BoxGeometry(.86, .42, 2.32), sofaMat);
  sofaMainSeat.position.set(-1.95, .78, 2.05); g.add(sofaMainSeat);
  const sofaMainBack = new THREE.Mesh(new THREE.BoxGeometry(.22, .44, 2.32), sofaMat);
  sofaMainBack.position.set(-1.58, 1.15, 2.05); g.add(sofaMainBack);
  const sofaArmS = new THREE.Mesh(new THREE.BoxGeometry(.86, .26, .18), sofaMat);
  sofaArmS.position.set(-1.95, 1.06, 3.12); g.add(sofaArmS);
  const sofaChaise = new THREE.Mesh(new THREE.BoxGeometry(1.42, .42, .80), sofaMat);
  sofaChaise.position.set(-3.08, .78, 1.05); g.add(sofaChaise);
  const sofaChaiseBack = new THREE.Mesh(new THREE.BoxGeometry(1.42, .44, .20), sofaMat);
  sofaChaiseBack.position.set(-3.08, 1.15, .72); g.add(sofaChaiseBack);
  // Warm oak coffee table + sleek book & mug
  const cofTop = new THREE.Mesh(new THREE.BoxGeometry(.76, .06, 1.22), oakWoodMat);
  cofTop.position.set(-3.25, 1.00, 2.25); g.add(cofTop);
  for (const [cx, cz] of [[-3.56, 1.72], [-2.94, 1.72], [-3.56, 2.78], [-2.94, 2.78]]) {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(.05, .42, .05), mats.darkSteel);
    leg.position.set(cx, .78, cz); g.add(leg);
  }
  const book = new THREE.Mesh(new THREE.BoxGeometry(.24, .035, .32), navyThrowMat);
  book.position.set(-3.22, 1.05, 2.15); book.rotation.y = .22; g.add(book);
  // Floating oak media console + wall-mounted flat-screen Smart TV on left wall (x = -5.22, z = 2.25)
  const tvCons = new THREE.Mesh(new THREE.BoxGeometry(.42, .42, 1.88), oakWoodMat);
  tvCons.position.set(-5.02, .88, 2.25); g.add(tvCons);
  const tvBezel = new THREE.Mesh(new THREE.BoxGeometry(.06, .92, 1.56), mats.blackMat);
  tvBezel.position.set(-5.21, 1.92, 2.25); g.add(tvBezel);
  const tvScreen = new THREE.Mesh(new THREE.PlaneGeometry(1.48, .84), tvMat);
  tvScreen.rotation.y = Math.PI / 2; tvScreen.position.set(-5.176, 1.92, 2.25); g.add(tvScreen);

  // MODERN KITCHEN (back-right, x = 1.2..5.0, z = -3.8..-0.6): white quartz counter cabinets, stainless fridge, stove/range, sink + faucet, kitchen island w/ 2 barstools!
  const kBase = new THREE.Mesh(new THREE.BoxGeometry(3.22, .88, .66), cabinetMat);
  kBase.position.set(3.55, 1.01, -3.58); g.add(kBase);
  const kTop = new THREE.Mesh(new THREE.BoxGeometry(3.26, .06, .70), quartzMat);
  kTop.position.set(3.55, 1.47, -3.58); g.add(kTop);
  // Upper cabinets cleanly flanking back-right kitchen window (zero window overlap!)
  for (const [ux, uw] of [[1.99, .22], [5.02, .30]]) {
    const up = new THREE.Mesh(new THREE.BoxGeometry(uw, .78, .38), cabinetMat);
    up.position.set(ux, 2.66, -3.74); g.add(up);
  }
  // Brushed-stainless double-door refrigerator
  const fridge = new THREE.Mesh(new THREE.BoxGeometry(.90, 2.08, .76), chromeMat);
  fridge.position.set(1.42, 1.61, -3.54); g.add(fridge);
  // Stainless stove/range + range hood
  const range = new THREE.Mesh(new THREE.BoxGeometry(.78, .92, .70), chromeMat);
  range.position.set(4.56, 1.03, -3.56); g.add(range);
  const rGlass = new THREE.Mesh(new THREE.BoxGeometry(.72, .03, .60), mats.blackMat);
  rGlass.position.set(4.56, 1.50, -3.56); g.add(rGlass);
  const rOven = new THREE.Mesh(new THREE.BoxGeometry(.64, .54, .03), mats.blackMat);
  rOven.position.set(4.56, .98, -3.20); g.add(rOven);
  const hood = new THREE.Mesh(new THREE.BoxGeometry(.80, .28, .52), chromeMat);
  hood.position.set(4.56, 2.42, -3.66); g.add(hood);
  // Stainless sink + gooseneck faucet centered under back-right kitchen window
  const kSink = new THREE.Mesh(new THREE.BoxGeometry(.68, .03, .44), chromeMat);
  kSink.position.set(3.20, 1.502, -3.56); g.add(kSink);
  const kSinkIn = new THREE.Mesh(new THREE.BoxGeometry(.60, .035, .36), mats.darkSteel);
  kSinkIn.position.set(3.20, 1.505, -3.56); g.add(kSinkIn);
  const kFauc = new THREE.Mesh(new THREE.CylinderGeometry(.016, .018, .30, 6), chromeMat);
  kFauc.position.set(3.20, 1.65, -3.82); g.add(kFauc);
  const kSpout = new THREE.Mesh(new THREE.BoxGeometry(.03, .03, .18), chromeMat);
  kSpout.position.set(3.20, 1.79, -3.74); g.add(kSpout);
  // Kitchen Island (x = 2.85, z = -1.35) + White Quartz Top + 2 Modern Barstools!
  const islBase = new THREE.Mesh(new THREE.BoxGeometry(2.16, .88, .76), cabinetMat);
  islBase.position.set(2.85, 1.01, -1.40); g.add(islBase);
  const islTop = new THREE.Mesh(new THREE.BoxGeometry(2.26, .06, .96), quartzMat);
  islTop.position.set(2.85, 1.47, -1.34); g.add(islTop);
  const barStools=[];
  for (const sx of [2.35, 3.35]) {
    const stool=new THREE.Group();
    stool.position.set(sx,.56,-.58);
    g.add(stool);
    barStools.push(stool);
    const stLeg = new THREE.Mesh(new THREE.CylinderGeometry(.03, .04, .66, 8), mats.darkSteel);
    stLeg.position.set(0, .34, 0); stool.add(stLeg);
    const stFoot = new THREE.Mesh(new THREE.CylinderGeometry(.18, .18, .03, 10), mats.darkSteel);
    stFoot.position.set(0, .025, 0); stool.add(stFoot);
    const stSeat = new THREE.Mesh(new THREE.BoxGeometry(.38, .07, .36), sofaMat);
    stSeat.position.set(0, .68, 0); stool.add(stSeat);
    const stBack = new THREE.Mesh(new THREE.BoxGeometry(.38, .22, .05), sofaMat);
    stBack.position.set(0, .82, .16); stool.add(stBack);
  }

  // SPACEX ENGINEER WORK DESK (front-right, x = 2.6..4.9, z = 1.6..3.5): sleek desk, ergonomic chair, dual telemetry monitors & white Starlink Wi-Fi router!
  const deskTop = new THREE.Mesh(new THREE.BoxGeometry(.82, .05, 1.92), oakWoodMat);
  deskTop.position.set(4.72, 1.32, 2.50); g.add(deskTop);
  for (const dz of [1.62, 3.38]) {
    const dLeg = new THREE.Mesh(new THREE.BoxGeometry(.68, .74, .06), mats.darkSteel);
    dLeg.position.set(4.72, .94, dz); g.add(dLeg);
  }
  // Dual glowing engineering telemetry monitors
  for (const [mz, ry, mMat] of [[2.10, -.18, monLMat], [2.88, .18, monRMat]]) {
    const stnd = new THREE.Mesh(new THREE.BoxGeometry(.05, .26, .05), mats.darkSteel);
    stnd.position.set(4.92, 1.48, mz); g.add(stnd);
    const mG = new THREE.Group();
    mG.position.set(4.88, 1.68, mz);
    mG.rotation.y = -Math.PI / 2 + ry;
    mG.add(new THREE.Mesh(new THREE.BoxGeometry(.70, .42, .04), mats.blackMat));
    const scr = new THREE.Mesh(new THREE.PlaneGeometry(.64, .36), mMat);
    scr.position.z = .024; mG.add(scr);
    g.add(mG);
  }
  const kbd = new THREE.Mesh(new THREE.BoxGeometry(.18, .025, .48), mats.blackMat);
  kbd.position.set(4.52, 1.36, 2.48); g.add(kbd);
  // White Starlink Wi-Fi Router on desk corner
  const slRouter = new THREE.Mesh(new THREE.BoxGeometry(.12, .26, .20), mats.whiteTankMat);
  slRouter.position.set(4.84, 1.48, 3.28); slRouter.rotation.z = .12; g.add(slRouter);
  const slBase = new THREE.Mesh(new THREE.BoxGeometry(.14, .025, .22), mats.greyTankMat);
  slBase.position.set(4.84, 1.355, 3.28); g.add(slBase);
  // Ergonomic black mesh office chair
  const chStem = new THREE.Mesh(new THREE.CylinderGeometry(.03, .03, .42, 8), mats.darkSteel);
  chStem.position.set(3.88, .82, 2.50); g.add(chStem);
  const chBase = new THREE.Mesh(new THREE.CylinderGeometry(.28, .28, .04, 5), mats.blackMat);
  chBase.position.set(3.88, .60, 2.50); g.add(chBase);
  const chSeat = new THREE.Mesh(new THREE.BoxGeometry(.48, .07, .48), mats.blackMat);
  chSeat.position.set(3.88, 1.04, 2.50); g.add(chSeat);
  const chBack = new THREE.Mesh(new THREE.BoxGeometry(.06, .58, .44), mats.blackMat);
  chBack.position.set(3.64, 1.36, 2.50); g.add(chBack);

  // BEDROOM NOOK (back-left, x = -5.0..-1.6, z = -3.8..-0.8): divider wall + framed Starship canvas poster, queen platform bed w/ crisp white duvet & navy SpaceX throw, nightstand + warm table lamp!
  const divWall = new THREE.Mesh(new THREE.BoxGeometry(2.88, 3.16, .16), drywallMat);
  divWall.position.set(-3.80, 2.15, -.75); g.add(divWall);
  const divBase = new THREE.Mesh(new THREE.BoxGeometry(2.88, .14, .20), baseboardMat);
  divBase.position.set(-3.80, .64, -.75); g.add(divBase);
  // Framed Starship canvas art hanging on living-room (+Z) side of divider wall!
  const pFrame = new THREE.Mesh(new THREE.BoxGeometry(.98, 1.28, .05), mats.blackMat);
  pFrame.position.set(-3.55, 2.28, -.65); g.add(pFrame);
  const pArt = new THREE.Mesh(new THREE.PlaneGeometry(.88, 1.18), posterMat);
  pArt.position.set(-3.55, 2.28, -.62); g.add(pArt);
  // Queen platform bed (headboard against back wall z = -3.88)
  const bFrame = new THREE.Mesh(new THREE.BoxGeometry(1.76, .28, 2.14), oakWoodMat);
  bFrame.position.set(-3.85, .71, -2.76); g.add(bFrame);
  const bHead = new THREE.Mesh(new THREE.BoxGeometry(1.82, 1.08, .10), oakWoodMat);
  bHead.position.set(-3.85, 1.18, -3.86); g.add(bHead);
  const bMatt = new THREE.Mesh(new THREE.BoxGeometry(1.68, .26, 2.04), duvetMat);
  bMatt.position.set(-3.85, .98, -2.76); g.add(bMatt);
  const bThrow = new THREE.Mesh(new THREE.BoxGeometry(1.72, .28, .68), navyThrowMat);
  bThrow.position.set(-3.85, .985, -2.02); g.add(bThrow);
  for (const px of [-4.24, -3.46]) {
    const pil = new THREE.Mesh(new THREE.BoxGeometry(.64, .16, .40), duvetMat);
    pil.position.set(px, 1.18, -3.52); g.add(pil);
  }
  // Oak nightstand + warm bedside table lamp
  const nStand = new THREE.Mesh(new THREE.BoxGeometry(.54, .54, .50), oakWoodMat);
  nStand.position.set(-2.55, .84, -3.58); g.add(nStand);
  const lampBase = new THREE.Mesh(new THREE.CylinderGeometry(.06, .09, .24, 10), chromeMat);
  lampBase.position.set(-2.55, 1.23, -3.58); g.add(lampBase);
  g.userData.roomFittings={bulbs,homeLight,fanG,frontDoorPiv,oakWoodMat,rOven,tvScreen,chromeMat,cabinetMat,barStools};
  const lampShade = new THREE.Mesh(new THREE.CylinderGeometry(.12, .18, .24, 12), lampShadeMat);
  g.userData.roomFittings.lampShade=lampShade;
  lampShade.position.set(-2.55, 1.44, -3.58); g.add(lampShade);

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

// Only furnished walk-in rooms get controls. Keep anchors and geometry in
// the same coordinate frame and never enable a fixture across an outside wall.
export function furnishVillage(unit,api,pk){
  const {THREE:T,publicActions:A}=api;
  if(!A)return;
  const trailer=unit.userData.galley, room=unit.userData.roomFittings;
  unit.updateWorldMatrix(true,false);
  const at=(x,y,z)=>unit.localToWorld(new T.Vector3(x,y,z));
  const origin=at(0,0,0),floor=origin.y+(trailer?.49:.56);
  const inside=(o,x,z)=>Math.abs(x-origin.x)<(trailer?3.3:5.25)&&Math.abs(z-origin.z)<(trailer?1.16:3.94);
  const here=(x,y,z,reach=1.4)=>({point:at(x,y,z),enabled:inside,floor,reach});
  const seat=(x,y,z,f)=>{
    const p=at(x,y,z);
    const st=api.addSeat(p.x,p.z,{y:p.y,f});
    if(st)st.accessible=inside;
    return st;
  };
  const dark=api.std(0x31353b,.5,.3);
  passage(api,pk,trailer?trailer.doorPiv:room.frontDoorPiv,floor,trailer?1.08:1.44);
  delete unit.userData.galley;
  delete unit.userData.roomFittings;
  if(trailer){
    for(const d of [-1,1])seat(-1.91,.96,d*.82,[0,-d]);
    A.water(here(-.58,1.58,-.95,1.3),unit,[-.58,1.6,-.955],.25);
    A.bed({...here(1.76,1.07,-.24,1.2),center:at(2.52,1.06,-.24),name:'the trailer bed',yaw:0});
    const {fridge,fridgeHdl,galLed}=trailer;
    fridge.position.z=-.562;fridgeHdl.position.z=-.53;
    cabinet(api,unit,here(.66,.88,-.56,1.08),{x:.66,y:.88,z:-.62,w:.58,h:.74,reuse:[fridge,fridgeHdl],name:'mini fridge'});
    A.light({...here(-.09,2.04,-.8,1.3),radius:.24},galLed,unit);
    cooktop(api,unit,here(.18,1.39,-.86,1.25),[[.04,1.382,-.82,.066],[.32,1.382,-.82,.066],[.18,1.382,-.99,.066]]);
    for(const x of [-.62,.44]){
      cabinet(api,unit,here(x,2.25,-.69,1.25),{x,y:2.25,z:-.69,w:.94,h:.32,doors:2,material:api.std(0xe3e0d6,.6),handle:dark,name:'locker'});
    }
    return;
  }
  const {lampShade,rOven,tvScreen,chromeMat,cabinetMat}=room;
  // Switch beside the front jamb controls the real ceiling fixtures.
  const plate=new T.Mesh(new T.BoxGeometry(.09,.14,.03),api.std(0xf2ece6,.6));
  plate.position.set(1.04,1.72,3.97);unit.add(plate);
  const switchButton=new T.Mesh(new T.BoxGeometry(.043,.076,.03),api.std(0xcfc7bf,.65));
  switchButton.position.set(1.04,1.72,3.946);unit.add(switchButton);
  lightingCircuit(A,here(1.04,1.72,3.94),room.bulbs,room.homeLight);
  room.fanG.userData.noBatch=true;
  let spin;
  A.add({...here(0,3.39,.25,1.12),kind:'fan',label:()=>spin?'Stop ceiling fan':'Start ceiling fan',go(){
    if(spin){spin();spin=null;}
    else spin=A.tickWith((dt,o)=>{
      if(o && Math.hypot(o.x*api.unit-origin.x,o.y*api.unit-origin.z)<20)
        room.fanG.rotation.y=(room.fanG.rotation.y+dt*4.2)%(2*Math.PI);
    });
  }});
  cooktop(api,unit,{...here(4.56,1.53,-3.39,1.36),priority:.19},
    [[4.41,1.517,-3.43,.115],[4.71,1.517,-3.43,.115],[4.41,1.517,-3.69,.097],[4.71,1.517,-3.69,.097]]);
  seat(-2.04,1,2.14,[-1,0]);seat(-3.09,1,1.14,[0,1]);
  seat(3.88,1.08,2.5,[1,0]);
  // Keep bar stools in front of the island, clear of the entryway and the desk.
  const clear=(x,z,r)=>x-origin.x>1.2+r && x-origin.x<4.95-r && z-origin.z>-.86+r && z-origin.z<1.33-r;
  for(const stool of room.barStools || []){
    const st=seat(stool.position.x,1.275,stool.position.z,[0,-1]);
    if(st) api.bindSeatObject?.(st,stool,floor,'stool',.22,clear);
  }
  const bedroom=(o,x,z)=>inside(o,x,z)&&z<origin.z-.88 && x<origin.x-1.4;
  A.bed({...here(-3.05,1.13,-2.52,1.65),center:at(-3.85,1.135,-2.76),name:'the bedroom bed',yaw:-Math.PI/2,enabled:bedroom});
  A.light({...here(-2.55,1.44,-3.58),enabled:bedroom},lampShade,unit);
  drawer(api,unit,{...here(-2.55,.94,-3.305),enabled:bedroom},
    {x:-2.55,y:.94,z:-3.305,w:.49,h:.22,material:room.oakWoodMat,handle:dark});
  A.water({...here(3.2,1.77,-3.65),priority:.26},unit,[3.2,1.77,-3.66],.25);
  cabinet(api,unit,here(1.42,1.71,-3.1),{x:1.42,y:1.61,z:-3.16,w:.89,h:2.04,doors:2,material:chromeMat,handle:dark,name:'fridge'});
  rOven.position.z=-3.152;
  cabinet(api,unit,here(4.56,.98,-3.16),{x:4.56,y:.98,z:-3.21,w:.64,h:.54,oven:true,name:'oven',reuse:[rOven]});
  for(const x of [2.43,3.15,3.87]){
    cabinet(api,unit,here(x,1,-3.19,1.16),{x,y:1,z:-3.25,w:.67,h:.78,material:cabinetMat,handle:dark});
  }
  for(const x of [1.99,5.02]){
    cabinet(api,unit,here(x,2.53,-3.49,1.32),{x,y:2.66,z:-3.55,w:x<2?.21:.28,h:.74,material:cabinetMat,handle:dark});
  }
  A.add({...here(-3.22,1.1,2.15,1.25),kind:'book',label:'Read book',go:api.readBook});
  const screen=tvScreen.material,off=new T.MeshBasicMaterial({color:0x0b1116});
  tvScreen.userData.noBatch=true;
  let on=true;
  A.add({...here(-5.17,1.92,2.25,1.7),kind:'tv',label:()=>on?'Turn TV off':'Turn TV on',
    go:()=>{on=!on;tvScreen.material=on?screen:off;}});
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
  for (const [bx, by, len, ry] of [[-18, -15, 58, .16], [78, 12, 86, .34]]) {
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
    [-54, -19, 34, .16, false],     // Inner west chain-link (leaves Main Gate access road open!)
    [-4, -10.5, 32, .26, false],    // Inner south chain-link west of Pad A entrance
    [49, 3.0, 44, .26, false],      // Inner south chain-link east of Pad A entrance
    [-104, -64.8, 16, .25, true],   // North Hwy 4 louvered fence west of Main Gate
    [-69, -56.0, 16, .25, true],    // North Hwy 4 louvered fence east of Main Gate
    [95, -22.5, 126, .237, true],   // East Hwy 4 louvered perimeter to Boca Chica Beach approach
    [-108.5, -46, 42, 1.40, false], // West return fence behind STARBASE Guard Booth
  ];
  for (let fi = 0; fi < fenceSegs.length; fi++) {
    const [fx, fy, flen, fry, isLouver] = fenceSegs[fi];
    const fg = new THREE.Group();
    fg.position.set(...P(fx, fy, 0)); fg.rotation.y = fry;
    if (isLouver) {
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
  // Concrete jersey barriers lining the Orbital Launch Site north perimeter along Highway 4 (leaving Main Gate driveway open!)
  for (let i = 0; i < 23; i++) {
    if (i >= 4 && i <= 8) continue; // Open Main Gate driveway under S P A C E X arch!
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
  const airstreamMat = new THREE.MeshStandardMaterial({ map: airstreamTex, roughness: .26, metalness: .85, side: THREE.DoubleSide });
  const awningTex = canvasTex(128, 64, (x, w, h) => {
    for (let sx = 0; sx < w; sx += 16) {
      x.fillStyle = (sx % 32) ? '#f8fafc' : '#1e3a5f';
      x.fillRect(sx, 0, 16, h);
    }
  }, true);
  const awningMat = new THREE.MeshStandardMaterial({ map: awningTex, roughness: .82, side: THREE.DoubleSide });

  // Shared 1:1 Airstream Flying Cloud 25FB interior & panoramic glass materials
  const bolonTex = makeBolonFloorTex(canvasTex);
  bolonTex.repeat.set(2, 2);
  const marbleTex = makeMarbleTableTex(canvasTex);
  const airExtras = {
    panGlassMat: new THREE.MeshStandardMaterial({ color: 0x1a2836, roughness: .14, metalness: .45, transparent: true, opacity: .42, depthWrite: false, side: THREE.DoubleSide }),
    bolonMat: new THREE.MeshStandardMaterial({ map: bolonTex, roughness: .84, metalness: .04 }),
    marbleMat: new THREE.MeshStandardMaterial({ map: marbleTex, roughness: .32, metalness: .12 }),
    cushionMat: std(0x88919c, .84, .02),
    lockerWhiteMat: std(0xf2f4f6, .42, .06),
    curtainMat: std(0xfafaf8, .92, 0),
    warmLedMat: new THREE.MeshBasicMaterial({ color: 0xffecc2 }),
    skylightMat: new THREE.MeshBasicMaterial({ color: 0xf4f9ff }),
    beddingWhiteMat: std(0xf8fafc, .88, 0),
    throwCharcoalMat: std(0x2d3540, .90, 0),
    chromeMat: std(0xd8e0e8, .22, .82),
    rockGuardMat: std(0xcbd5e1, .28, .86),
    logoMat: new THREE.MeshBasicMaterial({ map: makeAirstreamLogoTex(canvasTex), transparent: true, depthWrite: false }),
  };

  const villageG = new THREE.Group();
  villageG.position.set(...P(-215, -168, 0));
  for (let i = 0; i < 4; i++) {
    // 100% Walk-In 1:1 Riveted-Aluminum SpaceX Airstream Flying Cloud 25FB Trailers!
    const air = buildAirstream(THREE, airstreamMat, mats.darkGlass, mats.darkSteel, mats.blackMat, mats.whiteTankMat, awningMat, airExtras);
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

  // 100% Walk-In 1:1 Renovated SpaceX Starbase Village Homes: hollow perimeter walls, open front entryways, solar-tinted transparent windows & full SpaceX employee interiors!
  const oakTex = makeOakFloorTex(canvasTex);
  oakTex.repeat.set(5, 4);
  const houseExtras = {
    oakMat: new THREE.MeshStandardMaterial({ map: oakTex, roughness: .64, metalness: .04 }),
    drywallMat: std(0xf4f1ea, .90, 0),
    baseboardMat: std(0x2f353d, .72, .08),
    clearWinMat: new THREE.MeshStandardMaterial({ color: 0x263f54, roughness: .12, metalness: .35, transparent: true, opacity: .35, depthWrite: false, side: THREE.DoubleSide }),
    rugMat: new THREE.MeshStandardMaterial({ map: makeRugTex(canvasTex), roughness: .94, metalness: 0 }),
    sofaMat: std(0x3a414c, .88, .02),
    oakWoodMat: std(0x9c7248, .72, .04),
    quartzMat: std(0xf5f6f8, .26, .08),
    cabinetMat: std(0xebeae6, .58, .04),
    chromeMat: airExtras.chromeMat,
    tvMat: new THREE.MeshBasicMaterial({ map: makeWebcastTvTex(canvasTex) }),
    posterMat: new THREE.MeshBasicMaterial({ map: makeStarshipPosterTex(canvasTex) }),
    monLMat: new THREE.MeshBasicMaterial({ map: makeEngineerMonTex(canvasTex, false) }),
    monRMat: new THREE.MeshBasicMaterial({ map: makeEngineerMonTex(canvasTex, true) }),
    duvetMat: std(0xf8fafc, .88, 0),
    navyThrowMat: std(0x1e3a5f, .88, 0),
    ledDiskMat: new THREE.MeshBasicMaterial({ color: 0xfff4d8 }),
    lampShadeMat: new THREE.MeshBasicMaterial({ color: 0xffe9bc }),
  };
  const winGlowMat = new THREE.MeshBasicMaterial({ color: 0xffe4a8, transparent: true, opacity: .45 });
  const bungConfigs = [
    { x: -18, z: -14, wall: std(0xf2f0ea, .72, .04), roof: std(0x28313b, .48, .55), solar: true },
    { x: 4, z: -18, wall: std(0xdcd6c8, .76, .04), roof: std(0x36414c, .48, .55), solar: false },
    { x: 26, z: -15, wall: std(0xdce6ee, .72, .05), roof: std(0x222933, .45, .58), solar: true },
  ];
  for (const bc of bungConfigs) {
    const house = buildStarbaseBungalow(THREE, mats, bc.wall, bc.roof, mats.darkSteel, solarMat, winGlowMat, bc.solar, houseExtras);
    house.position.set(bc.x, 0, bc.z);
    villageG.add(house);
  }
  root.add(villageG);
  for(const unit of villageG.children){
    if(unit.userData.galley || unit.userData.roomFittings) furnishVillage(unit,api,pk);
  }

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

  // Highway 4 (Boca Chica Blvd) is an authentic unlit rural coastal sea-turtle dark-sky highway (wooden TxDOT utility poles only, no streetlights!).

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

  // Solid Environment Colliders, Walkable Interior Decks & Indoor Camera Zones
  const envColliders = [];
  const envDecks = [];
  const envInteriors = [];
  const addOBB = (cx, cy, ry, lx0, lx1, lz0, lz1, h = 4, extra = {}) => envColliders.push({ kind: 'obb', cx, cy, ry, lx0, lx1, lz0, lz1, h, ...extra });
  const addCirc = (x, y, r, h = 6) => envColliders.push({ kind: 'circ', x, y, r, h });
  const addRectDeck = (x0, y0, x1, y1, h) => envDecks.push({ p: [[x0, y0], [x1, y0], [x1, y1], [x0, y1]], h });
  // Earthen blast berms (leaving Pad A concrete access road open at x = 11..28!)
  for (const [bx, by, len, ry] of [[-18, -15, 58, .16], [78, 12, 86, .34]]) addOBB(bx, by, ry, -len / 2, len / 2, -4.4, 4.4, 3.2);
  // Security perimeter fences (matching open Main Gate & Pad A access road!)
  for (let fi = 0; fi < fenceSegs.length; fi++) {
    const [fx, fy, flen, fry, isLouver] = fenceSegs[fi];
    addOBB(fx, fy, fry, -flen / 2, flen / 2, -.45, .45, isLouver ? 3.25 : 2.9);
  }
  // North-side concrete jersey barriers (split cleanly around Main Gate driveway!) & south-side Hwy 4 W-beam steel guardrails
  addOBB(-69.2, -57.8, .24, -44.2, -28.0, -.55, .55, 1.1);
  addOBB(-69.2, -57.8, .24, -8.5, 44.2, -.55, .55, 1.1);
  addOBB(42, -59, .24, -44.2, 44.2, -.45, .45, 1.1);
  addOBB(-182, -117.4, .297, -23.4, 23.4, -.45, .45, 1.1);
  // Roadblock checkpoint gate pillar + safety bollards + solar VMS trailer + dynamic gate bar (solid ONLY when closed during launch!)
  addOBB(-46, -63, .28, -.82, .82, -.70, .70, 2.0);
  addOBB(-46, -63, .28, -4.3, -1.1, -3.5, -.8, 4.5);
  addOBB(-46, -63, .28, 0, 7.4, -.35, .35, 1.8, { gateClosedOnly: true });
  // Utility power poles & TxDOT / Historical Commission highway signs (unlit coastal Hwy 4!)
  for (const [px, py] of poleCoords) addCirc(px, py, .35, 7.8);
  for (const rs of roadSigns) addOBB(rs.x, rs.y, rs.ry, -1.35, 1.35, -.35, .35, 2.8);
  for (const us of uChannelSigns) addOBB(us.x, us.y, us.ry, -us.w * .55, us.w * .55, -.25, .25, us.postH);
  // NSF Media Row (canopy tent, 600mm telephoto tripods, Starlink Gen 3 dish, chairs, cooler & launch-day photographers!)
  addOBB(-88, -106, 0, -3.5, 6.2, -1.4, 4.4, 2.9);
  // Telemetry radar dishes + lightning masts + Walk-In Starbase Village Airstreams, Bungalows & Sabal Palms
  for (const [dx, dz] of [[-5.5, 0], [0, -3.2], [5.8, .6]]) addCirc(-76 + dx, -124 - dz, 1.9, 4.5);
  for (const [lx, ly] of [[-58, -8], [76, -8], [-52, 104], [164, 118]]) addCirc(lx, ly, 1.4, 30);
  for (let i = 0; i < 4; i++) {
    const ax = -215 + i * 12, ay = -168 - (i % 2) * 5;
    // Hollow Airstream Flying Cloud 25FB perimeter walls (1.20 m +Z entry doorway & central aisle 100% open & walkable!)
    addOBB(ax, ay, 0, -3.55, 3.55, -1.35, -1.05, 2.9); // back -Z wall
    addOBB(ax, ay, 0, -4.30, -3.10, -1.28, 1.28, 2.9); // front nose endcap & propane shroud
    addOBB(ax, ay, 0, 3.10, 4.00, -1.28, 1.28, 2.9);   // rear tail endcap
    addOBB(ax, ay, 0, -3.20, -.64, 1.08, 1.36, 2.9);   // +Z entry wall left of doorway
    addOBB(ax, ay, 0, .68, 3.20, 1.08, 1.36, 2.9);     // +Z entry wall right of doorway
    // Compact interior furniture OBBs keeping central aisle clear
    addOBB(ax, ay, 0, -1.15, .95, -1.16, -.64, 1.4);   // midship galley counter
    addOBB(ax, ay, 0, .98, 1.78, .54, 1.16, 2.2);      // aft wet-bath enclosure
    addOBB(ax, ay, 0, -2.92, -1.98, -.32, .32, 1.2);   // front lounge dinette table
    addOBB(ax, ay, 0, 1.72, 3.35, -1.02, .44, 1.1);    // rear queen bed
    // Walkable Airstream interior floor deck & smooth ground-matched fold-out step ramp!

    addRectDeck(ax - 3.3, ay - 1.26, ax + 3.3, ay + 1.26, Z0 + 0.49);
    addRectDeck(ax - 0.76, ay - 2.45, ax + 0.80, ay - 1.26, (x, y) => {
      const t = Math.max(0, Math.min(1, (y - (ay - 2.45)) / 1.19));
      const ground = packGround(pk,x,y);
      return ground + (Z0 + 0.49 - ground) * t;
    });
    envInteriors.push({ x0: ax - 3.6, x1: ax + 3.6, y0: ay - 1.32, y1: ay + 1.32, name: 'Starbase Airstream 25FB', cam: { d: 1.40, h: 1.22, ahead: 2.4, lookY: 1.18 } });
    // Sabal Palm beside each Airstream
    addCirc(-215 + i * 12 + 4.5, -168 + 3.5, .45, 6.5);
  }
  for (const bc of bungConfigs) {
    const bx = -215 + bc.x, by = -168 - bc.z;
    // Hollow Starbase Village House perimeter walls (1.56 m front doorway & wide interior paths 100% open!)
    addOBB(bx, by, 0, -5.60, 5.60, -4.25, -3.92, 4.5); // back wall
    addOBB(bx, by, 0, -5.60, -5.22, -4.25, 4.25, 4.5); // left wall
    addOBB(bx, by, 0, 5.22, 5.60, -4.25, 4.25, 4.5);   // right wall
    addOBB(bx, by, 0, -5.60, -.78, 3.92, 4.25, 4.5);   // front-left wall wing
    addOBB(bx, by, 0, .78, 5.60, 3.92, 4.25, 4.5);     // front-right wall wing
    // Front porch railings (leaving wide center step entry lx = -1.42..+1.42 open!) + side HVAC unit
    addOBB(bx, by, 0, -5.25, -1.42, 6.24, 6.50, 1.5);
    addOBB(bx, by, 0, 1.42, 5.25, 6.24, 6.50, 1.5);
    addOBB(bx, by, 0, -5.25, -4.96, 4.20, 6.48, 1.5);
    addOBB(bx, by, 0, 4.96, 5.25, 4.20, 6.48, 1.5);
    addOBB(bx, by, 0, 5.55, 6.65, 1.25, 2.45, 1.4);    // side HVAC condenser
    // Compact interior furniture & partition colliders (spacious walk paths throughout every room!)
    addOBB(bx, by, 0, -5.24, -2.36, -.88, -.62, 3.5);  // bedroom divider wall
    addOBB(bx, by, 0, -2.42, -1.48, .72, 3.22, 1.2);   // living room sectional main wing
    addOBB(bx, by, 0, -3.82, -2.42, .65, 1.45, 1.2);   // living room sectional chaise
    addOBB(bx, by, 0, .98, 5.20, -3.94, -3.18, 2.1);   // kitchen back counter & stainless fridge
    addOBB(bx, by, 0, 1.72, 3.98, -1.82, -.88, 1.3);   // kitchen island
    addOBB(bx, by, 0, 4.26, 5.20, 1.52, 3.48, 1.4);    // SpaceX engineer work desk
    addOBB(bx, by, 0, -4.74, -2.96, -3.88, -1.70, 1.2);// bedroom queen platform bed
    // Walkable interior + porch floor deck & smooth front porch entry step ramp
    addRectDeck(bx - 5.4, by - 6.55, bx + 5.4, by + 4.15, Z0 + 0.56);
    addRectDeck(bx - 1.4, by - 7.65, bx + 1.4, by - 6.55, (x, y) => {
      const t = Math.max(0, Math.min(1, (y - (by - 7.65)) / 1.10));
      const ground = packGround(pk,x,y);
      return ground + (Z0 + .56 - ground) * t;
    });
    envInteriors.push({ x0: bx - 5.3, x1: bx + 5.3, y0: by - 4.1, y1: by + 4.1, name: 'Starbase Village House', cam: { d: 2.35, h: 1.42, ahead: 3.4, lookY: 1.24 } });
  }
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

  return { gateBar: barPiv, ledIdle, ledWarn, surfStrips, heliG, hRotor, gulls, tankerG, sunShimmer, masseyVents, envColliders, envDecks, envInteriors };
}
