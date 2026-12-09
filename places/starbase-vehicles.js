// Starbase Vehicles & Cranes Module (Iterations 7, 8, 10, 12):
// - Ultra-accurate 71 m Super Heavy Booster (open-lattice waffle grid fins, vented hot-staging ring, cryo frost bands, 33 Raptors)
// - Ultra-accurate 50 m Starship Upper Stage (180 deg matte-black hex TPS tiles + gleaming silver leeward flaps & hinge fairings + badge)
// - True Open-Lattice Steel Truss Cranes (LR 11000 Pad Crane + Yellow/Black Rocket Garden Mobile Crane)
// - Sculpted Origami Cybertruck (trapezoidal wheel arches, side mirrors, ribbed tonneau, headlight beams, spinning/steering wheels)
// - SpaceX Ground Fleet: Red Mack LOX Semi Tanker, White Crew Pickups, & Multi-Axle SPMT carrying a 9 m Starship ring!

export function makeSteelTex(canvasTex) {
  return canvasTex(512, 1024, (x, w, h) => {
    // Base anisotropic cold-rolled 304L stainless steel horizontal sheen
    const gd = x.createLinearGradient(0, 0, w, 0);
    gd.addColorStop(0, '#8d97a2');
    gd.addColorStop(.18, '#d4dce5');
    gd.addColorStop(.44, '#edf3f9');
    gd.addColorStop(.68, '#b2bcc7');
    gd.addColorStop(.86, '#dce3eb');
    gd.addColorStop(1, '#8d97a2');
    x.fillStyle = gd;
    x.fillRect(0, 0, w, h);

    // Deterministic PRNG for authentic stacked 304L barrel ring tonal variation & brushed grain
    let sd = 4107;
    const rn = () => { sd = (sd * 16807) % 2147483647; return (sd - 1) / 2147483646; };

    const ringH = 28;
    const rings = Math.ceil(h / ringH);
    for (let r = 0; r < rings; r++) {
      const y = r * ringH;
      // Subtle ring-to-ring cold-rolled coil sheen difference (signature SpaceX stacked ring look!)
      const delta = (rn() - 0.5) * 2;
      if (delta > 0) {
        x.fillStyle = `rgba(255,255,255,${(delta * 0.11).toFixed(3)})`;
      } else {
        x.fillStyle = `rgba(28,38,52,${(-delta * 0.11).toFixed(3)})`;
      }
      x.fillRect(0, y, w, ringH);

      // Subtle warm/cool brushed metal coil micro-streaks inside each barrel ring
      for (let s = 0; s < 5; s++) {
        const sy = y + 3 + rn() * (ringH - 6);
        x.fillStyle = rn() > 0.5 ? 'rgba(255,255,255,.07)' : 'rgba(32,42,56,.06)';
        x.fillRect(0, sy, w, 1 + rn() * 1.5);
      }

      // Staggered vertical longitudinal barrel weld seam (1-2 per ring, offset from neighbors)
      const seamX = Math.floor(((r * 137 + 64) % (w - 24)) + 12);
      x.fillStyle = 'rgba(26,34,44,.28)';
      x.fillRect(seamX, y, 2, ringH);
      x.fillStyle = 'rgba(140,122,96,.12)';
      x.fillRect(seamX - 2, y, 6, ringH);
      x.fillStyle = 'rgba(255,255,255,.22)';
      x.fillRect(seamX + 2, y, 1, ringH);

      // Horizontal circumferential ring weld seam + straw heat-affected zone (HAZ) + bevel highlight
      x.fillStyle = 'rgba(136,118,96,.13)';
      x.fillRect(0, y - 3, w, 6);
      x.fillStyle = 'rgba(34,42,52,.42)';
      x.fillRect(0, y, w, 2.5);
      x.fillStyle = 'rgba(255,255,255,.28)';
      x.fillRect(0, y + 2.5, w, 1.2);
    }

    // Realistic dark aft thermal soot & Raptor exhaust scorch gradient near engine skirt (bottom of cylinder)
    const soot = x.createLinearGradient(0, h * 0.74, 0, h);
    soot.addColorStop(0, 'rgba(18,22,28,0)');
    soot.addColorStop(.42, 'rgba(28,30,36,.18)');
    soot.addColorStop(.78, 'rgba(20,22,26,.46)');
    soot.addColorStop(1, 'rgba(12,14,18,.74)');
    x.fillStyle = soot;
    x.fillRect(0, h * 0.74, w, h * 0.26);
    // Subtle vertical exhaust plume soot streaks rising up the aft barrel
    for (let i = 0; i < 38; i++) {
      const sx = rn() * w;
      const sh = h * (0.07 + rn() * 0.16);
      const sw = 3 + rn() * 11;
      const sg = x.createLinearGradient(0, h - sh, 0, h);
      sg.addColorStop(0, 'rgba(18,20,24,0)');
      sg.addColorStop(1, `rgba(14,16,20,${(0.14 + rn() * 0.18).toFixed(3)})`);
      x.fillStyle = sg;
      x.fillRect(sx, h - sh, sw, sh);
    }

    // Crisp stenciled Booster B14 & S P A C E X fuselage markings (placed cleanly on both viewing quadrants)
    for (const mx of [w * 0.44, w * 0.94]) {
      x.save();
      x.fillStyle = 'rgba(20,26,34,.84)';
      x.textAlign = 'center';
      x.font = '900 36px "Helvetica Neue", Arial, sans-serif';
      x.fillText('B14', mx, h * 0.235);
      x.fillStyle = 'rgba(28,36,46,.78)';
      x.font = '800 22px "Helvetica Neue", Arial, sans-serif';
      x.fillText('S P A C E X', mx, h * 0.282);
      // Subtle technical alignment tick marks beside vehicle ID
      x.fillStyle = 'rgba(24,32,42,.55)';
      x.fillRect(mx - 58, h * 0.246, 116, 2);
      x.restore();
    }
  }, true);
}

export function makeShipHullTex(canvasTex) {
  return canvasTex(1024, 1024, (x, w, h) => {
    let sd = 8821;
    const rn = () => { sd = (sd * 16807) % 2147483647; return (sd - 1) / 2147483646; };

    // --- LEEWARD GLEAMING 304L STAINLESS STEEL HALF (0..w/2) ---
    const halfW = w / 2;
    const gd = x.createLinearGradient(0, 0, halfW, 0);
    gd.addColorStop(0, '#8d96a1');
    gd.addColorStop(.28, '#e8eff7');
    gd.addColorStop(.52, '#f0f5fa');
    gd.addColorStop(.76, '#bdc6d1');
    gd.addColorStop(1, '#87909b');
    x.fillStyle = gd;
    x.fillRect(0, 0, halfW, h);

    // Stacked stainless barrel ring tonal variation + circumferential & staggered longitudinal welds
    const ringH = 38;
    const rings = Math.ceil(h / ringH);
    for (let r = 0; r < rings; r++) {
      const y = r * ringH;
      const d = (rn() - 0.5) * 2;
      x.fillStyle = d > 0
        ? `rgba(255,255,255,${(d * 0.085).toFixed(3)})`
        : `rgba(28,38,50,${(-d * 0.085).toFixed(3)})`;
      x.fillRect(0, y, halfW, ringH);

      // Vertical staggered weld seam
      const vx = 24 + ((r * 109 + 52) % (halfW - 48));
      x.fillStyle = 'rgba(28,36,46,.24)';
      x.fillRect(vx, y, 2, ringH);
      x.fillStyle = 'rgba(255,255,255,.20)';
      x.fillRect(vx + 2, y, 1, ringH);

      // Horizontal ring weld seam + subtle HAZ
      x.fillStyle = 'rgba(130,116,98,.10)';
      x.fillRect(0, y - 2, halfW, 5);
      x.fillStyle = 'rgba(32,40,50,.36)';
      x.fillRect(0, y, halfW, 2.5);
      x.fillStyle = 'rgba(255,255,255,.26)';
      x.fillRect(0, y + 2.5, halfW, 1.2);
    }

    const cx = w * 0.25;
    // Detailed Starlink V3 "Pez Dispenser" payload bay door slot near upper leeward hull!
    const pzX = cx - 72, pzY = h * 0.095, pzW = 144, pzH = 34;
    // Outer beveled stainless door surround & panel seam
    x.fillStyle = 'rgba(30,38,48,.22)';
    x.fillRect(pzX - 10, pzY - 8, pzW + 20, pzH + 16);
    x.strokeStyle = 'rgba(22,28,36,.78)';
    x.lineWidth = 3;
    x.strokeRect(pzX - 8, pzY - 6, pzW + 16, pzH + 12);
    // Dark recessed Pez payload dispenser slot cavity
    const slotG = x.createLinearGradient(0, pzY, 0, pzY + pzH);
    slotG.addColorStop(0, '#0d1015');
    slotG.addColorStop(.65, '#1e242e');
    slotG.addColorStop(1, '#2f3744');
    x.fillStyle = slotG;
    x.fillRect(pzX, pzY, pzW, pzH);
    x.strokeStyle = 'rgba(226,232,240,.52)';
    x.lineWidth = 1.6;
    x.strokeRect(pzX + 2, pzY + 2, pzW - 4, pzH - 4);
    // Structural latch dogs & hinge knuckles along upper/lower dispenser rim
    x.fillStyle = '#475569';
    for (let i = 0; i < 6; i++) {
      const lx = pzX + 12 + i * 23;
      x.fillRect(lx, pzY - 6, 8, 5);
      x.fillRect(lx, pzY + pzH + 1, 8, 5);
    }

    // Crisp Starship 4-dot diamond flight emblem (authentic SpaceX Ship badge!)
    x.fillStyle = '#18202b';
    for (const [dx, dy, rad] of [[0, -22, 6.2], [0, 22, 6.2], [-20, 0, 6.2], [20, 0, 6.2], [0, 0, 4.4]]) {
      x.beginPath(); x.arc(cx + dx, h * 0.205 + dy, rad, 0, Math.PI * 2); x.fill();
    }
    x.strokeStyle = 'rgba(24,32,43,.45)';
    x.lineWidth = 1.8;
    x.beginPath(); x.arc(cx, h * 0.205, 34, 0, Math.PI * 2); x.stroke();

    // Crisp US Flag patch (13 stripes + navy canton + star field)
    const fx = cx - 40, fy = h * 0.282, fw = 80, fh = 44;
    x.fillStyle = '#b91c1c';
    x.fillRect(fx, fy, fw, fh);
    x.fillStyle = '#f1f5f9';
    const sh = fh / 13;
    for (let s = 1; s < 13; s += 2) x.fillRect(fx, fy + s * sh, fw, sh);
    x.fillStyle = '#1e3a8a';
    x.fillRect(fx, fy, fw * 0.42, sh * 7);
    x.fillStyle = '#f8fafc';
    for (let r = 0; r < 4; r++) {
      for (let c = 0; c < 5; c++) {
        x.beginPath();
        x.arc(fx + 4.5 + c * 6.2 + (r % 2) * 2.4, fy + 4 + r * 5.2, 1.15, 0, Math.PI * 2);
        x.fill();
      }
    }
    x.strokeStyle = 'rgba(20,26,34,.35)';
    x.lineWidth = 1.5;
    x.strokeRect(fx, fy, fw, fh);

    // Crisp S P A C E X & S34 markings
    x.fillStyle = '#18202b';
    x.textAlign = 'center';
    x.font = '900 32px "Helvetica Neue", Arial, sans-serif';
    x.fillText('S P A C E X', cx, h * 0.415);
    x.fillStyle = '#252f3d';
    x.font = '900 28px "Helvetica Neue", Arial, sans-serif';
    x.fillText('S34', cx, h * 0.468);

    // --- WINDWARD MATTE-BLACK STAGGERED HEXAGONAL CERAMIC TPS TILES (w/2..w) ---
    x.save();
    x.beginPath();
    x.rect(halfW, 0, halfW, h);
    x.clip();

    // Underlying bright white ceramic thermal wool blanket peeking subtly through tile gaps
    x.fillStyle = '#2d333d';
    x.fillRect(halfW, 0, halfW, h);

    // True staggered hexagonal tile grid!
    const hexR = 11.5;
    const dx = hexR * 1.73205; // sqrt(3) * R (flat-to-flat horizontal spacing)
    const dy = hexR * 1.5;     // vertical row pitch
    const drawHex = (hx, hy, rad) => {
      x.beginPath();
      for (let k = 0; k < 6; k++) {
        const ang = (Math.PI / 3) * k - Math.PI / 6; // pointy-top hexagon
        const px = hx + Math.cos(ang) * rad;
        const py = hy + Math.sin(ang) * rad;
        if (k === 0) x.moveTo(px, py); else x.lineTo(px, py);
      }
      x.closePath();
    };

    const rows = Math.ceil(h / dy) + 2;
    const cols = Math.ceil(halfW / dx) + 2;
    for (let row = -1; row < rows; row++) {
      const hy = row * dy;
      const rowOff = (row & 1) ? dx * 0.5 : 0;
      for (let col = -1; col < cols; col++) {
        const hx = halfW + col * dx + rowOff;
        const v = rn();
        // Realistic matte-black silica ceramic tiles with occasional lighter replacement tiles!
        let shade;
        if (v > 0.92) {
          // Newer dark-slate / grey replacement TPS tile
          const c = Math.floor(38 + rn() * 14);
          shade = `rgb(${c},${c + 3},${c + 8})`;
        } else if (v < 0.08) {
          // Deep charred soot tile
          shade = '#0e1014';
        } else {
          const c = Math.floor(17 + rn() * 11);
          shade = `rgb(${c},${c + 2},${c + 5})`;
        }
        drawHex(hx, hy, hexR - 0.85);
        x.fillStyle = shade;
        x.fill();
        // Crisp light-silver / white ceramic blanket gap edge highlight
        x.strokeStyle = v > 0.85 ? 'rgba(210,220,232,.36)' : 'rgba(135,146,160,.26)';
        x.lineWidth = 1.05;
        x.stroke();
        // Subtle bevel sheen along upper-left hex edge for close-up tile relief
        x.strokeStyle = 'rgba(255,255,255,.07)';
        x.lineWidth = 0.7;
        x.beginPath();
        x.moveTo(hx - hexR * 0.82, hy + hexR * 0.4);
        x.lineTo(hx - hexR * 0.82, hy - hexR * 0.42);
        x.lineTo(hx, hy - hexR * 0.88);
        x.stroke();
      }
    }
    x.restore();

    // Clean metallic TPS-to-stainless edge retainer strips at both vertical seams (x = 0 and x = halfW)
    x.fillStyle = '#323a46';
    x.fillRect(halfW - 3, 0, 6, h);
    x.fillRect(0, 0, 3, h);
    x.fillRect(w - 3, 0, 3, h);
  }, true);
}

let _hotStageSootTex = null;
function getHotStageSootTex(THREE) {
  if (_hotStageSootTex) return _hotStageSootTex;
  if (typeof document === 'undefined') return null;
  const cv = document.createElement('canvas');
  cv.width = 256; cv.height = 64;
  const x = cv.getContext('2d');
  // Smooth hot-stage exhaust scorch & weld-heat patina fading seamlessly down from y = 68.6 -> 67.2
  const gd = x.createLinearGradient(0, 0, 0, 64);
  gd.addColorStop(0, 'rgba(18,16,15,.72)');
  gd.addColorStop(0.22, 'rgba(38,30,24,.50)');
  gd.addColorStop(0.55, 'rgba(54,44,34,.22)');
  gd.addColorStop(1, 'rgba(24,22,20,0)');
  x.fillStyle = gd;
  x.fillRect(0, 0, 256, 64);
  // Subtle straw-bronze weld-heat discoloration line directly beneath hot-staging collar
  x.fillStyle = 'rgba(118,88,58,.28)';
  x.fillRect(0, 2, 256, 6);
  // 16 subtle vertical hot-stage vent blast streaks aligned with the 16 interstage vent bays
  for (let i = 0; i < 16; i++) {
    const sx = ((i + 0.5) / 16) * 256;
    const sg = x.createLinearGradient(0, 0, 0, 56);
    sg.addColorStop(0, 'rgba(12,11,12,.42)');
    sg.addColorStop(0.65, 'rgba(28,24,22,.16)');
    sg.addColorStop(1, 'rgba(18,18,18,0)');
    x.fillStyle = sg;
    x.fillRect(sx - 4.5, 0, 9, 56);
  }
  const tex = new THREE.CanvasTexture(cv);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  _hotStageSootTex = tex;
  return tex;
}

// Iteration 7 + Accuracy Blitz: Ultra-Accurate 71.0 m Super Heavy Booster B14
// (conical hot-stage deflector dome, hot-stage soot patina, cryo vent nozzles, tapered chines, 33 Raptors, cherry-red re-entry glow & 3-engine pink-violet methalox landing plume!)
export function buildSuperHeavy(THREE, steelMat, darkSteel, blackMat, withFrost = false) {
  const g = new THREE.Group();
  const R = 4.5;
  const cyl = new THREE.Mesh(new THREE.CylinderGeometry(R, R, 68.6, 32, 1), steelMat);
  cyl.position.y = 34.3; g.add(cyl);

  // Shared detail materials (roughness >= 0.34 on light/metallic faces to avoid white bloom blowout)
  const deflectorMat = new THREE.MeshStandardMaterial({ color: 0x6c747e, roughness: 0.42, metalness: 0.76 });
  const heatRimMat = new THREE.MeshStandardMaterial({ color: 0x8a7d6c, roughness: 0.38, metalness: 0.82 });
  const nozzleLipMat = new THREE.MeshStandardMaterial({ color: 0x9aa4b0, roughness: 0.36, metalness: 0.84 });
  const stainlessTrim = new THREE.MeshStandardMaterial({ color: 0xb4bec8, roughness: 0.38, metalness: 0.80 });
  const frostNozzleMat = new THREE.MeshStandardMaterial({ color: 0xe2ecf5, roughness: 0.62, metalness: 0.14 });

  // Subtle dark thermal soot & weld-heat patina ring right below the vented hot-staging interstage (y = 67.2..68.6!)
  const sootTex = getHotStageSootTex(THREE);
  const hotStagePatinaMat = new THREE.MeshStandardMaterial({
    map: sootTex || null,
    color: sootTex ? 0xffffff : 0x24201c,
    transparent: true,
    opacity: sootTex ? 0.92 : 0.38,
    roughness: 0.78,
    metalness: 0.24,
    depthWrite: false,
  });
  const hotStagePatina = new THREE.Mesh(new THREE.CylinderGeometry(R + .018, R + .018, 1.4, 32, 1, true), hotStagePatinaMat);
  hotStagePatina.position.y = 67.9; g.add(hotStagePatina);

  // Refined white frost-vent exhaust nozzles on upper LOX (y = 34.8) & upper CH4 (y = 54.0, 57.2) tank walls
  const ventFlangeGeo = new THREE.CylinderGeometry(.32, .36, .12, 12);
  ventFlangeGeo.rotateX(Math.PI / 2);
  const ventNozGeo = new THREE.CylinderGeometry(.17, .22, .30, 12);
  ventNozGeo.rotateX(Math.PI / 2);
  const ventBoreGeo = new THREE.CylinderGeometry(.11, .11, .32, 10);
  ventBoreGeo.rotateX(Math.PI / 2);
  const ventHoodGeo = new THREE.BoxGeometry(.42, .14, .28);
  for (const [vy, zSgn, xOff] of [[34.8, 1, 0], [34.8, -1, 0], [54.0, 1, .38], [54.0, -1, -.38], [57.2, 1, -.42], [57.2, -1, .42]]) {
    const ang = Math.atan2(xOff, R);
    const vg = new THREE.Group();
    vg.position.set(Math.sin(ang) * (R + .02), vy, zSgn * Math.cos(ang) * (R + .02));
    vg.rotation.y = zSgn > 0 ? ang : Math.PI - ang;
    vg.add(new THREE.Mesh(ventFlangeGeo, stainlessTrim));
    const noz = new THREE.Mesh(ventNozGeo, frostNozzleMat);
    noz.position.z = .12; vg.add(noz);
    const bore = new THREE.Mesh(ventBoreGeo, blackMat);
    bore.position.z = .14; vg.add(bore);
    const hood = new THREE.Mesh(ventHoodGeo, frostNozzleMat);
    hood.position.set(0, .18, .12); hood.rotation.x = .24; vg.add(hood);
    g.add(vg);
  }

  // Metallic aft Raptor engine shielding skirt + stepped protective lip collar + aft engine-bay bulkhead
  const skirt = new THREE.Mesh(new THREE.CylinderGeometry(R + .05, R + .16, 4.2, 28), darkSteel);
  skirt.position.y = 2.1; g.add(skirt);
  const skirtLip = new THREE.Mesh(new THREE.TorusGeometry(R + .14, .11, 8, 28), stainlessTrim);
  skirtLip.rotation.x = Math.PI / 2; skirtLip.position.y = 0.14; g.add(skirtLip);
  const aftPlate = new THREE.Mesh(new THREE.CircleGeometry(R - .02, 24), blackMat);
  aftPlate.rotation.x = Math.PI / 2; aftPlate.position.y = 0.08; g.add(aftPlate);

  // Aft Cryogenic Quick-Disconnect (QD) Manifold Plate on booster skirt (facing -Z & telemetry purge panel on +Z)
  const qdG = new THREE.Group();
  qdG.position.set(0, 3.65, -(R + .12));
  const qdPlate = new THREE.Mesh(new THREE.BoxGeometry(1.55, 2.25, .24), darkSteel);
  qdG.add(qdPlate);
  const qdFrame = new THREE.Mesh(new THREE.BoxGeometry(1.68, 2.38, .12), stainlessTrim);
  qdFrame.position.z = .05; qdG.add(qdFrame);
  // Twin circular LOX/CH4 quick-disconnect coupling ports + recessed umbilical shroud
  for (const qx of [-.38, .38]) {
    const port = new THREE.Mesh(new THREE.CylinderGeometry(.24, .26, .26, 12), stainlessTrim);
    port.rotation.x = Math.PI / 2; port.position.set(qx, .35, -.12); qdG.add(port);
    const bore = new THREE.Mesh(new THREE.CylinderGeometry(.15, .15, .28, 10), blackMat);
    bore.rotation.x = Math.PI / 2; bore.position.set(qx, .35, -.13); qdG.add(bore);
  }
  const qdHood = new THREE.Mesh(new THREE.BoxGeometry(1.42, .48, .38), darkSteel);
  qdHood.position.set(0, .96, -.12); qdG.add(qdHood);
  // Vertical cryogenic transfer feed lines running from QD manifold down into aft engine bay
  for (const px of [-.42, 0, .42]) {
    const pipe = new THREE.Mesh(new THREE.CylinderGeometry(.085, .085, 2.4, 8), stainlessTrim);
    pipe.position.set(px, -1.65, -.08); qdG.add(pipe);
  }
  g.add(qdG);

  // Vented stainless/dark hot-staging interstage ring (y = 68.6..71.0 EXACT!) with real open vent pillars
  // & realistic CONICAL STAINLESS INTERSTAGE DEFLECTOR DOME diverting hot-stage exhaust!
  const hsrBot = new THREE.Mesh(new THREE.CylinderGeometry(R + .06, R + .06, .44, 28), darkSteel);
  hsrBot.position.y = 68.82; g.add(hsrBot);
  const hsrTop = new THREE.Mesh(new THREE.CylinderGeometry(R + .06, R + .06, .44, 28), darkSteel);
  hsrTop.position.y = 70.78; g.add(hsrTop); // Top strictly at 70.78 + 0.22 = 71.00 m!
  // Conical stainless hot-stage blast deflector dome inside the vented ring
  const deflectorCone = new THREE.Mesh(new THREE.CylinderGeometry(1.55, R - .08, 1.55, 28), deflectorMat);
  deflectorCone.position.y = 69.38; g.add(deflectorCone);
  const deflectorCap = new THREE.Mesh(new THREE.SphereGeometry(1.58, 18, 10, 0, Math.PI * 2, 0, Math.PI * 0.42), stainlessTrim);
  deflectorCap.scale.set(1, 0.45, 1);
  deflectorCap.position.y = 70.08; g.add(deflectorCap);
  const deflectorBaseRing = new THREE.Mesh(new THREE.TorusGeometry(R - .10, .09, 8, 28), darkSteel);
  deflectorBaseRing.rotation.x = Math.PI / 2; deflectorBaseRing.position.y = 68.66; g.add(deflectorBaseRing);
  // 16 open-vent structural pillars + subtle inner shadow core
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2;
    const strut = new THREE.Mesh(new THREE.BoxGeometry(.22, 1.88, .34), darkSteel);
    strut.position.set(Math.cos(a) * (R + .02), 69.80, Math.sin(a) * (R + .02));
    strut.rotation.y = -a; g.add(strut);
  }

  // 4 TRUE OPEN-LATTICE WAFFLE GRID FINS near top of Super Heavy (y = 65.2 m)
  // + Stainless Hydraulic Actuator Fairings & Reinforcement Collars!
  const finSideBar = new THREE.BoxGeometry(3.5, .42, .16);
  const finEndBar = new THREE.BoxGeometry(.16, .42, 2.46);
  const finSlatZ = new THREE.BoxGeometry(.09, .36, 2.25);
  const finSlatX = new THREE.BoxGeometry(3.35, .36, .09);
  for (let i = 0; i < 4; i++) {
    const a = (i * Math.PI) / 2 + Math.PI / 4;
    const finG = new THREE.Group();
    finG.position.set(Math.cos(a) * (R + .1), 65.2, Math.sin(a) * (R + .1));
    finG.rotation.y = -a;
    // Outer rectangular waffle steel frame (3.5 m long x 2.4 m wide x 0.42 m deep)
    for (const fz of [-1.15, 1.15]) {
      const sb = new THREE.Mesh(finSideBar, darkSteel); sb.position.set(1.75, 0, fz); finG.add(sb);
    }
    for (const fx of [.1, 3.45]) {
      const eb = new THREE.Mesh(finEndBar, darkSteel); eb.position.set(fx, 0, 0); finG.add(eb);
    }
    // Internal crisscross waffle slats
    for (const fx of [.95, 1.8, 2.65]) {
      const sl = new THREE.Mesh(finSlatZ, darkSteel);
      sl.position.set(fx, 0, 0); finG.add(sl);
    }
    for (const fz of [-.55, 0, .55]) {
      const sl = new THREE.Mesh(finSlatX, darkSteel);
      sl.position.set(1.75, 0, fz); finG.add(sl);
    }
    // Stainless grid-fin hydraulic actuator fairing + bolted reinforcement collar on hull!
    const collar = new THREE.Mesh(new THREE.CylinderGeometry(.76, .84, .34, 14), stainlessTrim);
    collar.rotation.z = Math.PI / 2; collar.position.set(-.02, 0, 0); finG.add(collar);
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(.52, .60, .88, 12), darkSteel);
    hub.rotation.z = Math.PI / 2; hub.position.set(.20, 0, 0); finG.add(hub);
    const actHousing = new THREE.Mesh(new THREE.CylinderGeometry(.56, .56, 1.85, 12), stainlessTrim);
    actHousing.position.set(-.18, -.15, 0); finG.add(actHousing);
    const actTopCone = new THREE.Mesh(new THREE.ConeGeometry(.56, .95, 12), stainlessTrim);
    actTopCone.position.set(-.18, 1.25, 0); finG.add(actTopCone);
    const actBotCone = new THREE.Mesh(new THREE.ConeGeometry(.56, 1.10, 12), stainlessTrim);
    actBotCone.rotation.x = Math.PI; actBotCone.position.set(-.18, -1.62, 0); finG.add(actBotCone);
    g.add(finG);
  }

  // Catch pins STRICTLY at y = 63.0, x = ±(R + .48) (Mechazilla lift points!)
  // + Twin black chine raceways with aerodynamic tapered end-cones + COPV covers!
  for (const sgn of [-1, 1]) {
    const pin = new THREE.Mesh(new THREE.BoxGeometry(1.15, .75, .75), darkSteel);
    pin.position.set(sgn * (R + .48), 63.0, 0); g.add(pin);
    // Load-spreader mounting pad & lower structural gusset beneath catch pin (flush against hull)
    const pinPad = new THREE.Mesh(new THREE.BoxGeometry(.22, 1.65, 1.25), stainlessTrim);
    pinPad.position.set(sgn * (R + .04), 62.75, 0); g.add(pinPad);
    const pinGusset = new THREE.Mesh(new THREE.BoxGeometry(.72, .55, .42), darkSteel);
    pinGusset.position.set(sgn * (R + .30), 62.42, 0); pinGusset.rotation.z = sgn * .55; g.add(pinGusset);

    // Main twin black chine aerodynamic raceway (y = 2.0..59.0) + tapered aerodynamic top/bottom end-cones!
    const ch = new THREE.Mesh(new THREE.BoxGeometry(.55, 57.0, .92), blackMat);
    ch.position.set(sgn * (R + .12), 30.5, 0); g.add(ch);
    const chTopCone = new THREE.Mesh(new THREE.ConeGeometry(.52, 2.4, 4), blackMat);
    chTopCone.rotation.y = Math.PI / 4;
    chTopCone.scale.set(.74, 1, 1.22);
    chTopCone.position.set(sgn * (R + .10), 60.2, 0); g.add(chTopCone);
    const chBotCone = new THREE.Mesh(new THREE.ConeGeometry(.52, 1.9, 4), blackMat);
    chBotCone.rotation.y = Math.PI / 4; chBotCone.rotation.x = Math.PI;
    chBotCone.scale.set(.74, 1, 1.22);
    chBotCone.position.set(sgn * (R + .10), 1.05, 0); g.add(chBotCone);

    // Tapered COPV aerodynamic blisters on ±Z sides
    const copv = new THREE.Mesh(new THREE.CylinderGeometry(.42, .42, 4.6, 10), blackMat);
    copv.position.set(0, 12.5, sgn * (R + .18)); g.add(copv);
    const copvTop = new THREE.Mesh(new THREE.ConeGeometry(.42, 1.15, 10), blackMat);
    copvTop.position.set(0, 15.37, sgn * (R + .18)); g.add(copvTop);
    const copvBot = new THREE.Mesh(new THREE.ConeGeometry(.42, 1.05, 10), blackMat);
    copvBot.rotation.x = Math.PI; copvBot.position.set(0, 9.67, sgn * (R + .18)); g.add(copvBot);
  }

  // 33 Raptor 2/3 Engine Bells (20 outer + 10 inner + 3 center gimbal cluster)
  // with metallic heat-tint cooling bands & exit nozzle rims!
  const bellGeo = new THREE.CylinderGeometry(.28, .58, 1.85, 10, 1, true);
  const heatBandGeo = new THREE.CylinderGeometry(.44, .52, .42, 10, 1, true);
  const rimGeo = new THREE.TorusGeometry(.575, .042, 6, 12);
  rimGeo.rotateX(Math.PI / 2);
  const addRaptorBell = (rx, rz) => {
    const b = new THREE.Mesh(bellGeo, blackMat);
    b.position.set(rx, -0.75, rz); g.add(b);
    const hb = new THREE.Mesh(heatBandGeo, heatRimMat);
    hb.position.set(rx, -1.12, rz); g.add(hb);
    const rm = new THREE.Mesh(rimGeo, nozzleLipMat);
    rm.position.set(rx, -1.66, rz); g.add(rm);
  };
  for (let i = 0; i < 20; i++) {
    const a = (i / 20) * Math.PI * 2;
    addRaptorBell(Math.cos(a) * 3.75, Math.sin(a) * 3.75);
  }
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2;
    addRaptorBell(Math.cos(a) * 2.15, Math.sin(a) * 2.15);
  }
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2;
    addRaptorBell(Math.cos(a) * .78, Math.sin(a) * .78);
  }

  // Optional animated Cryo-Frost condensation bands + cherry-red re-entry glow (aft skirt, underside Raptor bay, hot chines)
  // + Upper Nitrogen RCS Thruster Puffs + Flight 5-8 narrow pink-violet methalox 3-engine landing burn plume!
  let frostMat = null, heatMat = null, rcsL = null, rcsR = null, landingPlume = null;
  if (withFrost) {
    frostMat = new THREE.MeshBasicMaterial({ color: 0xf4fbff, transparent: true, opacity: .18, depthWrite: false });
    const loxBand = new THREE.Mesh(new THREE.CylinderGeometry(R + .04, R + .04, 29, 24, 1, true), frostMat);
    loxBand.position.y = 21; g.add(loxBand);
    const ch4Band = new THREE.Mesh(new THREE.CylinderGeometry(R + .04, R + .04, 21, 24, 1, true), frostMat);
    ch4Band.position.y = 49; g.add(ch4Band);
    heatMat = new THREE.MeshBasicMaterial({
      color: 0xff521b,
      transparent: true,
      opacity: 0,
      side: THREE.DoubleSide,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const heatRing = new THREE.Mesh(new THREE.CylinderGeometry(R + .18, R + .26, 6.5, 20, 1, true), heatMat);
    heatRing.position.y = 3.2; g.add(heatRing);
    // Glowing cherry-red underside Raptor engine bay heat-shield glow disc (y = -0.35, radius 4.35, shares heatMat!)
    const heatBayDisc = new THREE.Mesh(new THREE.CircleGeometry(4.35, 28), heatMat);
    heatBayDisc.rotation.x = Math.PI / 2;
    heatBayDisc.position.y = -0.35;
    g.add(heatBayDisc);
    // Twin subtle vertical glowing hot-orange aerodynamic chine leading-edge strips (y = 6..58, shares heatMat!)
    const chineGlowGeo = new THREE.BoxGeometry(.06, 52.0, .24);
    for (const sgn of [-1, 1]) {
      const chGlow = new THREE.Mesh(chineGlowGeo, heatMat);
      chGlow.position.set(sgn * (R + .41), 32.0, 0);
      g.add(chGlow);
    }
    // Cold-gas Nitrogen RCS attitude control thruster cones near top of Super Heavy (fire during flip & chopstick catch!)
    const rcsMat = new THREE.MeshBasicMaterial({ color: 0xf4fbff, transparent: true, opacity: .72, side: THREE.DoubleSide, depthWrite: false });
    const rcsGeo = new THREE.ConeGeometry(1.15, 7.5, 10, 1, true);
    rcsL = new THREE.Mesh(rcsGeo, rcsMat);
    rcsL.rotation.z = -Math.PI / 2; rcsL.position.set(R + 4.0, 61.5, 0); rcsL.visible = false; g.add(rcsL);
    rcsR = new THREE.Mesh(rcsGeo, rcsMat);
    rcsR.rotation.z = Math.PI / 2; rcsR.position.set(-(R + 4.0), 61.5, 0); rcsR.visible = false; g.add(rcsR);
    // Dedicated razor-tight pink-violet methalox 3-engine hover-catch landing burn plume (Flight 5-8 realism!)
    landingPlume = buildLandingPlume(THREE, 1.65, 46);
    landingPlume.position.y = -1.2;
    landingPlume.visible = false;
    g.add(landingPlume);
  }
  g.userData.frostMat = frostMat;
  g.userData.heatMat = heatMat;
  g.userData.rcsL = rcsL;
  g.userData.rcsR = rcsR;
  g.userData.landingPlume = landingPlume;
  return g;
}

// Iteration 8 + Accuracy Blitz: Ultra-Accurate 50.0 m Starship Upper Stage S34
// (staggered hex TPS heatshield aligned flush to ±X flaps, tapered hinge fairings, TPS leading-edge wrap, 3 RVac + 3 SL Raptors!)
export function buildStarshipUpper(THREE, shipMat, steelMat, blackMat, darkSteel, withFrost = false) {
  const g = new THREE.Group();
  const R = 4.5;
  const ogiveR = (y) => {
    const u = Math.max(0, Math.min(1, (y - 32) / 18));
    return Math.max(0.08, R * Math.cos(u * Math.PI * 0.5) * (1 - 0.12 * u * u));
  };

  // Align shipMat UV seam cleanly along ±X flap hinges: +Z = gleaming stainless leeward, -Z = matte-black hex TPS windward!
  const cyl = new THREE.Mesh(new THREE.CylinderGeometry(R, R, 32, 32, 1), shipMat);
  cyl.position.y = 16;
  cyl.rotation.y = -Math.PI / 2;
  g.add(cyl);

  const pts = [];
  for (let i = 0; i <= 18; i++) {
    const u = i / 18;
    const y = 32 + u * 18;
    pts.push(new THREE.Vector2(ogiveR(y), y));
  }
  const noseGeo = new THREE.LatheGeometry(pts, 32);
  // Map nosecone V into the logo-free stainless/hex-TPS band (v = 0.02..0.44) so S34/SPACEX/flag appear once cleanly on the barrel!
  const uvAttr = noseGeo.attributes.uv;
  for (let i = 0; i < uvAttr.count; i++) {
    uvAttr.setY(i, 0.02 + uvAttr.getY(i) * 0.42);
  }
  uvAttr.needsUpdate = true;
  const nose = new THREE.Mesh(noseGeo, shipMat);
  nose.rotation.y = -Math.PI / 2;
  g.add(nose);

  const tip = new THREE.Mesh(new THREE.SphereGeometry(.50, 14, 10), blackMat);
  tip.position.y = 49.50; g.add(tip); // Top strictly at 49.50 + 0.50 = 50.00 m!

  const stainlessTrim = new THREE.MeshStandardMaterial({ color: 0xb4bec8, roughness: 0.38, metalness: 0.80 });
  const rvacRimMat = new THREE.MeshStandardMaterial({ color: 0x8e98a4, roughness: 0.36, metalness: 0.84 });
  const heatBandMat = new THREE.MeshStandardMaterial({ color: 0x7a6f62, roughness: 0.40, metalness: 0.80 });
  const tpsTrimMat = new THREE.MeshStandardMaterial({ color: 0x161a20, roughness: 0.80, metalness: 0.14 });
  const noseVentMat = new THREE.MeshStandardMaterial({ color: 0xdce6f0, roughness: 0.56, metalness: 0.24 });

  // Subtle leeward (+Z) avionics raceway + crisp metallic clamp bands + upper nosecone lift/catch lugs & vent/RCS ports
  const leeRace = new THREE.Mesh(new THREE.BoxGeometry(.34, 24.5, .18), darkSteel);
  leeRace.position.set(0, 19.8, R + .04); g.add(leeRace);
  const clampGeo = new THREE.BoxGeometry(.48, .13, .23);
  const clampLugGeo = new THREE.BoxGeometry(.09, .18, .10);
  for (let cy = 8.4; cy <= 31.2; cy += 2.28) {
    const clamp = new THREE.Mesh(clampGeo, stainlessTrim);
    clamp.position.set(0, cy, R + .045); g.add(clamp);
    for (const bs of [-1, 1]) {
      const lug = new THREE.Mesh(clampLugGeo, darkSteel);
      lug.position.set(bs * .24, cy, R + .02); g.add(lug);
    }
  }
  const leeCone = new THREE.Mesh(new THREE.ConeGeometry(.24, 2.2, 4), darkSteel);
  leeCone.rotation.y = Math.PI / 4;
  leeCone.position.set(0, 33.0, R - .08); leeCone.rotation.x = -.16; g.add(leeCone);
  // Twin Starship nosecone lifting/catch-point lugs + aero blister shrouds
  const lugY = 42.4, lugR = ogiveR(lugY);
  for (const sgn of [-1, 1]) {
    const lug = new THREE.Mesh(new THREE.BoxGeometry(.52, .42, .42), darkSteel);
    lug.position.set(sgn * (lugR + .12), lugY, .45); g.add(lug);
    const shroud = new THREE.Mesh(new THREE.ConeGeometry(.34, 1.35, 8), stainlessTrim);
    shroud.position.set(sgn * (lugR + .04), lugY + .72, .45);
    shroud.rotation.z = sgn * .32; g.add(shroud);
  }
  // Refined top-of-nosecone ullage/vent & hot-gas RCS attitude thruster port pods (strictly below SHIP_H = 50.0 m!)
  const rcsPodY = 47.45, rcsPodR = ogiveR(rcsPodY);
  const rcsPodGeo = new THREE.CylinderGeometry(.14, .17, .14, 10);
  rcsPodGeo.rotateX(Math.PI / 2);
  const rcsBoreGeo = new THREE.CylinderGeometry(.085, .085, .16, 10);
  rcsBoreGeo.rotateX(Math.PI / 2);
  for (let i = 0; i < 4; i++) {
    const a = (i * Math.PI) / 2;
    const pg = new THREE.Group();
    pg.position.set(Math.sin(a) * (rcsPodR + .01), rcsPodY, Math.cos(a) * (rcsPodR + .01));
    pg.rotation.y = a;
    pg.rotation.x = -.32;
    pg.add(new THREE.Mesh(rcsPodGeo, i === 2 ? tpsTrimMat : stainlessTrim));
    const bore = new THREE.Mesh(rcsBoreGeo, blackMat);
    bore.position.z = .02; pg.add(bore);
    g.add(pg);
  }
  // Twin upper header-tank cryo vent ports on leeward nosecone (+Z, y = 45.2)
  const nvY = 45.2, nvR = ogiveR(nvY);
  const nvCollarGeo = new THREE.CylinderGeometry(.13, .16, .18, 10);
  nvCollarGeo.rotateX(Math.PI / 2);
  for (const sgn of [-1, 1]) {
    const vx = sgn * .38;
    const vz = Math.sqrt(Math.max(.04, nvR * nvR - vx * vx)) + .01;
    const vg = new THREE.Group();
    vg.position.set(vx, nvY, vz);
    vg.rotation.y = Math.atan2(vx, vz);
    vg.rotation.x = -.28;
    vg.add(new THREE.Mesh(nvCollarGeo, noseVentMat));
    const nb = new THREE.Mesh(rcsBoreGeo, blackMat);
    nb.position.z = .03; vg.add(nb);
    g.add(vg);
  }

  // Helper: matte-black ceramic TPS edge-tile trim bar wrapping flush around flap leading/outer edges
  const addFlapEdgeTrim = (parent, x1, y1, x2, y2, thickness, depthZ, zCenter) => {
    const len = Math.hypot(x2 - x1, y2 - y1);
    const bar = new THREE.Mesh(new THREE.BoxGeometry(len + thickness * 0.65, thickness, depthZ), tpsTrimMat);
    bar.position.set((x1 + x2) * 0.5, (y1 + y2) * 0.5, zCenter);
    bar.rotation.z = Math.atan2(y2 - y1, x2 - x1);
    parent.add(bar);
  };

  // Aft aerodynamic flaps — gleaming stainless steel leeward skin + matte-black TPS windward/leading-edge wrap + tapered aero hinge fairings!
  const aftShape = new THREE.Shape();
  aftShape.moveTo(0, 0); aftShape.lineTo(3.9, .4); aftShape.lineTo(3.5, 11.5); aftShape.lineTo(0, 17.5); aftShape.closePath();
  const aftGeo = new THREE.ExtrudeGeometry(aftShape, { depth: .34, bevelEnabled: false });
  aftGeo.translate(0, 0, -0.06);

  // Matte-black TPS thermal tile windward backing & leading-edge wrap silhouette
  const aftTpsShape = new THREE.Shape();
  aftTpsShape.moveTo(-0.08, -0.14); aftTpsShape.lineTo(4.06, .34); aftTpsShape.lineTo(3.66, 11.62); aftTpsShape.lineTo(-0.08, 17.72); aftTpsShape.closePath();
  const aftTpsGeo = new THREE.ExtrudeGeometry(aftTpsShape, { depth: .26, bevelEnabled: false });
  aftTpsGeo.translate(0, 0, -0.32);

  for (const sgn of [-1, 1]) {
    const f = new THREE.Mesh(aftGeo, steelMat);
    f.position.set(sgn * (R - .12), 1.0, 0);
    if (sgn < 0) f.scale.x = -1;
    g.add(f);
    // Matte-black TPS windward armor plate + wrapped leading edge protruding cleanly around flap perimeter!
    const fTps = new THREE.Mesh(aftTpsGeo, blackMat);
    fTps.position.set(sgn * (R - .12), 1.0, 0);
    if (sgn < 0) fTps.scale.x = -1;
    g.add(fTps);
    // Matte-black ceramic TPS edge-tile trim wrapping the full Z-thickness along aft flap leading/tip edges!
    const aftTrimG = new THREE.Group();
    aftTrimG.position.set(sgn * (R - .12), 1.0, 0);
    if (sgn < 0) aftTrimG.scale.x = -1;
    addFlapEdgeTrim(aftTrimG, 0.0, 17.55, 3.54, 11.55, .24, .62, -.02);
    addFlapEdgeTrim(aftTrimG, 3.54, 11.55, 3.94, 0.38, .22, .62, -.02);
    addFlapEdgeTrim(aftTrimG, 3.94, 0.38, 0.0, -0.02, .18, .62, -.02);
    g.add(aftTrimG);
    // Sleek tapered aerodynamic flap hinge fairing (core aero cover + upper/lower conical fairings)
    const hinge = new THREE.Mesh(new THREE.BoxGeometry(.64, 17.2, .84), blackMat);
    hinge.position.set(sgn * (R - .02), 9.65, -.08); g.add(hinge);
    const hingeCapT = new THREE.Mesh(new THREE.ConeGeometry(.50, 2.3, 6), blackMat);
    hingeCapT.scale.set(.78, 1, 1.05);
    hingeCapT.position.set(sgn * (R - .06), 19.35, -.08); g.add(hingeCapT);
    const hingeCapB = new THREE.Mesh(new THREE.ConeGeometry(.48, 1.35, 6), blackMat);
    hingeCapB.rotation.x = Math.PI; hingeCapB.scale.set(.78, 1, 1.05);
    hingeCapB.position.set(sgn * (R - .06), 0.42, -.08); g.add(hingeCapB);
  }

  // Forward aerodynamic flaps — contoured to hug ogive curve + matte-black TPS leading-edge wrap + tapered aero hinge fairings!
  const fwdShape = new THREE.Shape();
  fwdShape.moveTo(-.25, 0); fwdShape.lineTo(2.65, .75); fwdShape.lineTo(2.05, 5.85); fwdShape.lineTo(-1.85, 8.95); fwdShape.closePath();
  const fwdGeo = new THREE.ExtrudeGeometry(fwdShape, { depth: .28, bevelEnabled: false });
  fwdGeo.translate(0, 0, -0.04);

  const fwdTpsShape = new THREE.Shape();
  fwdTpsShape.moveTo(-.32, -.12); fwdTpsShape.lineTo(2.78, .68); fwdTpsShape.lineTo(2.18, 5.96); fwdTpsShape.lineTo(-1.92, 9.12); fwdTpsShape.closePath();
  const fwdTpsGeo = new THREE.ExtrudeGeometry(fwdTpsShape, { depth: .22, bevelEnabled: false });
  fwdTpsGeo.translate(0, 0, -0.26);

  for (const sgn of [-1, 1]) {
    const f = new THREE.Mesh(fwdGeo, steelMat);
    f.position.set(sgn * (R - .68), 37.0, 0);
    if (sgn < 0) f.scale.x = -1;
    g.add(f);
    const fTps = new THREE.Mesh(fwdTpsGeo, blackMat);
    fTps.position.set(sgn * (R - .68), 37.0, 0);
    if (sgn < 0) fTps.scale.x = -1;
    g.add(fTps);
    // Matte-black ceramic TPS edge-tile trim wrapping the full Z-thickness along forward flap leading/tip edges!
    const fwdTrimG = new THREE.Group();
    fwdTrimG.position.set(sgn * (R - .68), 37.0, 0);
    if (sgn < 0) fwdTrimG.scale.x = -1;
    addFlapEdgeTrim(fwdTrimG, -1.86, 8.98, 2.08, 5.88, .22, .52, -.01);
    addFlapEdgeTrim(fwdTrimG, 2.08, 5.88, 2.68, 0.72, .20, .52, -.01);
    addFlapEdgeTrim(fwdTrimG, 2.68, 0.72, -0.26, -0.02, .16, .52, -.01);
    g.add(fwdTrimG);
    // Angled sleek aerodynamic hinge fairing hugging the ogive nosecone slope
    const hAng = sgn * 0.24;
    const hinge = new THREE.Mesh(new THREE.BoxGeometry(.52, 8.85, .66), blackMat);
    hinge.position.set(sgn * 2.95, 41.4, -.06);
    hinge.rotation.z = hAng; g.add(hinge);
    const hTop = new THREE.Mesh(new THREE.ConeGeometry(.38, 1.55, 6), blackMat);
    hTop.position.set(sgn * 1.78, 46.25, -.06);
    hTop.rotation.z = hAng; g.add(hTop);
    const hBot = new THREE.Mesh(new THREE.ConeGeometry(.38, 1.25, 6), blackMat);
    hBot.position.set(sgn * 4.04, 36.65, -.06);
    hBot.rotation.z = hAng + Math.PI; g.add(hBot);
  }

  // Aft engine-bay skirt lip + bulkhead + 3 oversized Raptor Vacuum (RVac) bells + 3 center Sea-Level Raptor bells!
  const aftLip = new THREE.Mesh(new THREE.TorusGeometry(R - .02, .09, 8, 28), stainlessTrim);
  aftLip.rotation.x = Math.PI / 2; aftLip.position.y = 0.08; g.add(aftLip);
  const aftBulk = new THREE.Mesh(new THREE.CircleGeometry(R - .06, 24), blackMat);
  aftBulk.rotation.x = Math.PI / 2; aftBulk.position.y = 0.65; g.add(aftBulk);

  // 3 Oversized Raptor Vacuum (RVac) regeneratively-cooled bells tucked visibly inside aft skirt
  const rvacBellGeo = new THREE.CylinderGeometry(.42, 1.18, 2.45, 16, 1, true);
  const rvacBandGeo = new THREE.TorusGeometry(.96, .04, 6, 16);
  rvacBandGeo.rotateX(Math.PI / 2);
  const rvacRimGeo = new THREE.TorusGeometry(1.175, .05, 6, 16);
  rvacRimGeo.rotateX(Math.PI / 2);
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2 + Math.PI / 6;
    const bx = Math.cos(a) * 2.38, bz = Math.sin(a) * 2.38;
    const bell = new THREE.Mesh(rvacBellGeo, blackMat);
    bell.position.set(bx, -0.32, bz); g.add(bell);
    const band = new THREE.Mesh(rvacBandGeo, heatBandMat);
    band.position.set(bx, -0.82, bz); g.add(band);
    const rim = new THREE.Mesh(rvacRimGeo, rvacRimMat);
    rim.position.set(bx, -1.53, bz); g.add(rim);
  }
  // 3 Center Sea-Level Gimbal Raptor bells nestled between the 3 RVacs
  const slBellGeo = new THREE.CylinderGeometry(.26, .60, 1.75, 12, 1, true);
  const slRimGeo = new THREE.TorusGeometry(.595, .038, 6, 12);
  slRimGeo.rotateX(Math.PI / 2);
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2 + Math.PI / 2;
    const bx = Math.cos(a) * .86, bz = Math.sin(a) * .86;
    const bell = new THREE.Mesh(slBellGeo, darkSteel);
    bell.position.set(bx, -0.22, bz); g.add(bell);
    const rim = new THREE.Mesh(slRimGeo, rvacRimMat);
    rim.position.set(bx, -1.08, bz); g.add(rim);
  }

  let frostMat = null;
  if (withFrost) {
    frostMat = new THREE.MeshBasicMaterial({ color: 0xf4fbff, transparent: true, opacity: .16, depthWrite: false });
    const band = new THREE.Mesh(new THREE.CylinderGeometry(R + .04, R + .04, 18, 24, 1, true), frostMat);
    band.position.y = 14; g.add(band);
  }
  g.userData.frostMat = frostMat;
  return g;
}

// Iteration 10 + Accuracy Blitz: TRUE OPEN-LATTICE STEEL TRUSS CRAWLER CRANE
// (drive sprockets, glass operator cab w/ console, aviation-striped tips, multi-sheave head blocks, striped hook block!)
export function buildLatticeCrane(THREE, boomMat, baseMat, darkMat, boomLen = 112, jibLen = 36, boomTilt = -.28, jibTilt = -.66) {
  const g = new THREE.Group();

  // Shared crane detail materials (roughness >= 0.42 on white/yellow to prevent bloom blowout)
  const sprocketMat = new THREE.MeshStandardMaterial({ color: 0x3b4450, roughness: 0.46, metalness: 0.68 });
  const avRedMat = new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.44, metalness: 0.22 });
  const avWhiteMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.48, metalness: 0.14 });
  const hookYellowMat = new THREE.MeshStandardMaterial({ color: 0xeab308, roughness: 0.44, metalness: 0.28 });
  const cabGlassMat = new THREE.MeshStandardMaterial({ color: 0x1e3a52, roughness: 0.22, metalness: 0.45, transparent: true, opacity: 0.56 });
  const screenGlowMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });
  const beaconRedMat = new THREE.MeshBasicMaterial({ color: 0xff2a2a });

  // Heavy crawler tracks with front/rear drive sprockets, idler hubs, lower rollers & carbody cross-beams!
  const carbody = new THREE.Mesh(new THREE.BoxGeometry(5.6, 1.05, 5.2), darkMat);
  carbody.position.set(0, 1.15, 0); g.add(carbody);
  const slewRing = new THREE.Mesh(new THREE.CylinderGeometry(2.2, 2.35, .52, 18), sprocketMat);
  slewRing.position.set(0, 1.75, 0); g.add(slewRing);

  const sprocketGeo = new THREE.CylinderGeometry(.88, .88, 1.76, 14);
  sprocketGeo.rotateX(Math.PI / 2);
  const hubGeo = new THREE.CylinderGeometry(.42, .42, 1.90, 10);
  hubGeo.rotateX(Math.PI / 2);
  const rollerGeo = new THREE.CylinderGeometry(.26, .26, 1.74, 8);
  rollerGeo.rotateX(Math.PI / 2);
  for (const cz of [-2.8, 2.8]) {
    const trk = new THREE.Mesh(new THREE.BoxGeometry(10.6, 1.68, 1.66), darkMat);
    trk.position.set(0, .92, cz); g.add(trk);
    // Front & rear toothed-style crawler drive sprockets + raised axle hubs
    for (const sx of [-5.25, 5.25]) {
      const spr = new THREE.Mesh(sprocketGeo, sprocketMat);
      spr.position.set(sx, .92, cz); g.add(spr);
      const hub = new THREE.Mesh(hubGeo, darkMat);
      hub.position.set(sx, .92, cz); g.add(hub);
    }
    // Lower track support rollers
    for (let rx = -3.6; rx <= 3.6; rx += 1.44) {
      const rl = new THREE.Mesh(rollerGeo, sprocketMat);
      rl.position.set(rx, .32, cz); g.add(rl);
    }
  }

  // Slewing upperhouse machinery body + layered rear counterweights + A-frame gantry mast
  const body = new THREE.Mesh(new THREE.BoxGeometry(9.2, 3.1, 5.0), baseMat);
  body.position.set(0, 3.45, 0); g.add(body);
  // Layered counterweight slab stack
  for (let i = 0; i < 4; i++) {
    const slab = new THREE.Mesh(new THREE.BoxGeometry(3.8, .92, 5.6), i % 2 === 0 ? darkMat : sprocketMat);
    slab.position.set(-5.6, 2.25 + i * 1.0, 0); g.add(slab);
  }
  // Rear steel A-frame luffing gantry mast rising above upperhouse
  for (const gz of [-1.45, 1.45]) {
    const legF = new THREE.Mesh(new THREE.BoxGeometry(.24, 6.2, .24), boomMat);
    legF.position.set(-2.4, 7.6, gz); legF.rotation.z = .26; g.add(legF);
    const legR = new THREE.Mesh(new THREE.BoxGeometry(.24, 6.2, .24), boomMat);
    legR.position.set(-4.1, 7.6, gz); legR.rotation.z = -.26; g.add(legR);
  }
  const gantryBar = new THREE.Mesh(new THREE.BoxGeometry(.36, .36, 3.2), sprocketMat);
  gantryBar.position.set(-3.25, 10.55, 0); g.add(gantryBar);

  // Operator Glass Cab with Interior Seat & Control Console (mounted front-right outside boom envelope!)
  const cabG = new THREE.Group();
  cabG.position.set(4.55, 3.35, 2.35);
  // Floor, roof & back structural bulkhead
  const cabFloor = new THREE.Mesh(new THREE.BoxGeometry(2.55, .18, 1.45), darkMat);
  cabFloor.position.y = -1.15; cabG.add(cabFloor);
  const cabRoof = new THREE.Mesh(new THREE.BoxGeometry(2.65, .16, 1.50), baseMat);
  cabRoof.position.y = 1.15; cabG.add(cabRoof);
  const cabBack = new THREE.Mesh(new THREE.BoxGeometry(.18, 2.25, 1.45), baseMat);
  cabBack.position.set(-1.22, 0, 0); cabG.add(cabBack);
  // 4 slim corner mullions
  for (const [mx, mz] of [[1.22, -.68], [1.22, .68], [-1.18, -.68], [-1.18, .68]]) {
    const post = new THREE.Mesh(new THREE.BoxGeometry(.09, 2.25, .09), darkMat);
    post.position.set(mx, 0, mz); cabG.add(post);
  }
  // Wrap-around operator glass panes (front, left, right)
  const gFront = new THREE.Mesh(new THREE.PlaneGeometry(1.36, 2.10), cabGlassMat);
  gFront.rotation.y = Math.PI / 2; gFront.position.set(1.25, 0, 0); cabG.add(gFront);
  for (const sgn of [-1, 1]) {
    const gSide = new THREE.Mesh(new THREE.PlaneGeometry(2.38, 2.10), cabGlassMat);
    if (sgn < 0) gSide.rotation.y = Math.PI;
    gSide.position.set(.02, 0, sgn * .71); cabG.add(gSide);
  }
  // Visible interior operator seat, angled dual-joystick console & illuminated telemetry monitor!
  const seatBase = new THREE.Mesh(new THREE.BoxGeometry(.62, .52, .58), darkMat);
  seatBase.position.set(-.38, -.78, 0); cabG.add(seatBase);
  const seatBack = new THREE.Mesh(new THREE.BoxGeometry(.16, .88, .54), darkMat);
  seatBack.position.set(-.64, -.22, 0); seatBack.rotation.z = .12; cabG.add(seatBack);
  const consoleBox = new THREE.Mesh(new THREE.BoxGeometry(.55, .72, 1.12), darkMat);
  consoleBox.position.set(.74, -.68, 0); cabG.add(consoleBox);
  const screen = new THREE.Mesh(new THREE.BoxGeometry(.06, .30, .46), screenGlowMat);
  screen.position.set(.68, -.24, .18); screen.rotation.z = .35; cabG.add(screen);
  g.add(cabG);

  // Build open-lattice truss helper (4 corner chords + horizontal & diagonal X struts + red/white aviation tip striping!)
  const makeTruss = (len, w, bays, stripeTopBays = 2) => {
    const tg = new THREE.Group();
    const h = w / 2, bayH = len / bays;
    const chBayGeo = new THREE.BoxGeometry(.18, bayH, .18);
    const diagL = Math.hypot(w, bayH), diagA = Math.atan2(bayH, w);
    const dGeoX = new THREE.BoxGeometry(diagL, .1, .1);
    const dGeoZ = new THREE.BoxGeometry(.1, .1, diagL);
    const rGeoX = new THREE.BoxGeometry(w, .11, .11);
    const rGeoZ = new THREE.BoxGeometry(.11, .11, w);
    for (let i = 0; i < bays; i++) {
      const ym = (i + .5) * bayH, yt = (i + 1) * bayH;
      const flip = i % 2 ? 1 : -1;
      const fromTop = bays - 1 - i;
      const bayMat = fromTop < stripeTopBays
        ? (fromTop % 2 === 0 ? avRedMat : avWhiteMat)
        : boomMat;
      for (const cx of [-h, h]) for (const cz of [-h, h]) {
        const ch = new THREE.Mesh(chBayGeo, bayMat); ch.position.set(cx, ym, cz); tg.add(ch);
      }
      for (const sgn of [-1, 1]) {
        const rx = new THREE.Mesh(rGeoX, bayMat); rx.position.set(0, yt, sgn * h); tg.add(rx);
        const rz = new THREE.Mesh(rGeoZ, bayMat); rz.position.set(sgn * h, yt, 0); tg.add(rz);
        const dx = new THREE.Mesh(dGeoX, bayMat); dx.position.set(0, ym, sgn * h); dx.rotation.z = flip * diagA; tg.add(dx);
        const dz = new THREE.Mesh(dGeoZ, bayMat); dz.position.set(sgn * h, ym, 0); dz.rotation.x = flip * diagA; tg.add(dz);
      }
    }
    return tg;
  };

  const mainBoom = makeTruss(boomLen, 2.8, Math.max(8, Math.round(boomLen / 6.5)), 2);
  mainBoom.position.set(2.2, 4.2, 0);
  mainBoom.rotation.z = boomTilt;
  g.add(mainBoom);

  const tipX = 2.2 - Math.sin(boomTilt) * boomLen;
  const tipY = 4.2 + Math.cos(boomTilt) * boomLen;
  const luffJib = makeTruss(jibLen, 1.7, Math.max(5, Math.round(jibLen / 5.5)), 2);
  luffJib.position.set(tipX, tipY, 0);
  luffJib.rotation.z = jibTilt;
  g.add(luffJib);

  const jibTipX = tipX - Math.sin(jibTilt) * jibLen;
  const jibTipY = tipY + Math.cos(jibTilt) * jibLen;

  // Multi-sheave pulley head blocks at Main Boom tip & Luffing Jib tip!
  const addPulleyHead = (px, py, sheaveR, count) => {
    const hg = new THREE.Group();
    hg.position.set(px, py, 0);
    const sheaveGeo = new THREE.CylinderGeometry(sheaveR, sheaveR, .14, 14);
    sheaveGeo.rotateX(Math.PI / 2);
    const span = (count - 1) * .26;
    for (let i = 0; i < count; i++) {
      const sh = new THREE.Mesh(sheaveGeo, sprocketMat);
      sh.position.z = -span / 2 + i * .26; hg.add(sh);
    }
    const axle = new THREE.Mesh(new THREE.CylinderGeometry(.16, .16, span + .56, 10), darkMat);
    axle.rotation.x = Math.PI / 2; hg.add(axle);
    for (const sgn of [-1, 1]) {
      const cheek = new THREE.Mesh(new THREE.BoxGeometry(sheaveR * 2.1, sheaveR * 1.9, .12), avRedMat);
      cheek.position.z = sgn * (span / 2 + .22); hg.add(cheek);
    }
    g.add(hg);
  };
  addPulleyHead(tipX, tipY, .72, 4);
  addPulleyHead(jibTipX, jibTipY, .56, 3);
  // FAA Red aviation obstruction beacon at highest jib tip
  const tipBeacon = new THREE.Mesh(new THREE.SphereGeometry(.38, 10, 8), beaconRedMat);
  tipBeacon.position.set(jibTipX, jibTipY + .95, 0); g.add(tipBeacon);

  // Wire-rope luffing guy cables (from A-frame gantry -> boom tip -> jib tip) + dual multi-part hoist cables
  const hookY = Math.max(12, jibTipY - 26);
  const lineMat = new THREE.LineBasicMaterial({ color: 0x1e293b });
  for (const lz of [-.35, .35]) {
    const cGuy = new THREE.BufferGeometry().setFromPoints([
      new THREE.Vector3(-3.25, 10.55, lz * 2.5),
      new THREE.Vector3(tipX, tipY, lz),
      new THREE.Vector3(jibTipX, jibTipY, lz * 0.7),
      new THREE.Vector3(jibTipX, hookY + .9, lz * 0.55),
    ]);
    g.add(new THREE.Line(cGuy, lineMat));
  }

  // Suspended heavy-duty yellow/black hazard-striped crane hook block + forged lifting hook!
  const hookG = new THREE.Group();
  hookG.position.set(jibTipX, hookY, 0);
  const blockCore = new THREE.Mesh(new THREE.BoxGeometry(1.18, 1.75, .74), hookYellowMat);
  hookG.add(blockCore);
  // Crisp black hazard striping bands on both sides of the hook block
  for (const sy of [-.48, 0, .48]) {
    const stripe = new THREE.Mesh(new THREE.BoxGeometry(1.22, .22, .77), darkMat);
    stripe.position.y = sy; hookG.add(stripe);
  }
  const blockSheave = new THREE.Mesh(new THREE.CylinderGeometry(.42, .42, .86, 12), sprocketMat);
  blockSheave.rotation.x = Math.PI / 2; blockSheave.position.y = .45; hookG.add(blockSheave);
  const shank = new THREE.Mesh(new THREE.CylinderGeometry(.16, .16, .62, 10), darkMat);
  shank.position.y = -1.12; hookG.add(shank);
  // Curved forged steel crane hook
  const hookArc = new THREE.Mesh(new THREE.TorusGeometry(.56, .16, 8, 14, Math.PI * 1.25), darkMat);
  hookArc.position.set(.06, -1.85, 0);
  hookArc.rotation.z = Math.PI * 0.72;
  hookG.add(hookArc);
  g.add(hookG);

  return g;
}

// Procedural 30X Cold-Rolled Brushed Stainless Steel PBR Texture for Tesla Cybertruck (horizontal micro-grain + subtle metallic panel sheen!)
export function makeCyberSteelTex(canvasTex) {
  return canvasTex(256, 256, (x, w, h) => {
    const g = x.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, '#cfd6de');
    g.addColorStop(.5, '#bcc5cf');
    g.addColorStop(1, '#aeb8c3');
    x.fillStyle = g;
    x.fillRect(0, 0, w, h);
    // Fine horizontal cold-rolled brushed stainless micro-grain
    for (let y = 0; y < h; y += 2) {
      const a = 0.018 + ((y * 37) % 13) * 0.0022;
      x.fillStyle = y % 4 === 0 ? `rgba(255,255,255,${a})` : `rgba(28,36,46,${a * 0.9})`;
      x.fillRect(0, y, w, 1);
    }
    // Subtle anisotropic specular band across cold-rolled sheet
    const sg = x.createLinearGradient(0, 0, w, 0);
    sg.addColorStop(0, 'rgba(255,255,255,0)');
    sg.addColorStop(.38, 'rgba(255,255,255,.07)');
    sg.addColorStop(.62, 'rgba(20,30,42,.04)');
    sg.addColorStop(1, 'rgba(255,255,255,0)');
    x.fillStyle = sg;
    x.fillRect(0, 0, w, h);
  }, true);
}

// Procedural 20" Tesla Cybertruck 7-Spoke Geometric Aero Wheel Cover + 35" Goodyear Territory RT Sidewall Texture
function makeCyberWheelTex(THREE) {
  const cv = document.createElement('canvas');
  cv.width = 256; cv.height = 256;
  const x = cv.getContext('2d');
  const cx = 128, cy = 128;
  // Rugged black 35" A/T tire sidewall
  x.fillStyle = '#15171a'; x.fillRect(0, 0, 256, 256);
  // Subtle sidewall rubber shoulder ring + geometric tread notches matching Cybertruck tires!
  x.strokeStyle = '#252930'; x.lineWidth = 8;
  x.beginPath(); x.arc(cx, cy, 114, 0, Math.PI * 2); x.stroke();
  for (let i = 0; i < 28; i++) {
    const a = (i / 28) * Math.PI * 2;
    x.save(); x.translate(cx, cy); x.rotate(a);
    x.fillStyle = i % 4 === 0 ? '#2b3038' : '#1e2228';
    x.fillRect(102, -4, 22, 8);
    x.restore();
  }
  // 20" dark charcoal recessed rim ring
  x.fillStyle = '#1b1f25';
  x.beginPath(); x.arc(cx, cy, 86, 0, Math.PI * 2); x.fill();
  x.strokeStyle = '#333a44'; x.lineWidth = 3;
  x.beginPath(); x.arc(cx, cy, 85, 0, Math.PI * 2); x.stroke();
  // Iconic 7-spoke faceted Cybertruck geometric aero cover blades extending radially to sidewall lugs!
  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * Math.PI * 2;
    x.save(); x.translate(cx, cy); x.rotate(a);
    // Dark recessed aero vent slot beside each spoke
    x.fillStyle = '#0d0f12';
    x.beginPath();
    x.moveTo(26, 6); x.lineTo(78, 16); x.lineTo(74, 34); x.lineTo(24, 18);
    x.closePath(); x.fill();
    // Sharp raised satin-charcoal geometric paddle spoke
    const g = x.createLinearGradient(18, -12, 92, 12);
    g.addColorStop(0, '#3a414b');
    g.addColorStop(.55, '#252a32');
    g.addColorStop(1, '#181c22');
    x.fillStyle = g;
    x.beginPath();
    x.moveTo(20, -10); x.lineTo(96, -11); x.lineTo(106, -4); x.lineTo(106, 4); x.lineTo(92, 9); x.lineTo(20, 8);
    x.closePath(); x.fill();
    // Crisp specular highlight ridge along leading edge of spoke
    x.strokeStyle = 'rgba(200,214,228,0.28)'; x.lineWidth = 1.5;
    x.beginPath(); x.moveTo(22, -9); x.lineTo(95, -10); x.stroke();
    x.restore();
  }
  // Center heptagonal Cybertruck aero hub cap
  x.fillStyle = '#22272e';
  x.beginPath();
  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * Math.PI * 2;
    const px = cx + Math.cos(a) * 24, py = cy + Math.sin(a) * 24;
    if (i === 0) x.moveTo(px, py); else x.lineTo(px, py);
  }
  x.closePath(); x.fill();
  x.strokeStyle = 'rgba(180,196,214,0.35)'; x.lineWidth = 2; x.stroke();
  // Tiny Cybertruck wedge emblem silhouette inside center cap
  x.strokeStyle = 'rgba(210,224,238,0.6)'; x.lineWidth = 2;
  x.beginPath(); x.moveTo(cx - 11, cy + 4); x.lineTo(cx - 1, cy - 5); x.lineTo(cx + 12, cy + 4); x.stroke();
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// Procedural Horizontal-Slat Motorized Vault Tonneau Cover Texture (18 matte aluminum-slate transverse ribs!)
function makeVaultTonneauTex(THREE) {
  const cv = document.createElement('canvas');
  cv.width = 128; cv.height = 256;
  const x = cv.getContext('2d');
  x.fillStyle = '#181b20'; x.fillRect(0, 0, 128, 256);
  const slats = 18;
  const sh = 256 / slats;
  for (let i = 0; i < slats; i++) {
    const sy = i * sh;
    const g = x.createLinearGradient(0, sy, 0, sy + sh);
    g.addColorStop(0, '#0d1014');
    g.addColorStop(.16, '#2b313a');
    g.addColorStop(.78, '#1f242b');
    g.addColorStop(1, '#0a0c0f');
    x.fillStyle = g;
    x.fillRect(0, sy, 128, sh);
    // Crisp satin bevel highlight along each transverse tonneau slat edge
    x.fillStyle = 'rgba(205,220,235,0.11)';
    x.fillRect(0, sy + 2, 128, 1.5);
  }
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// Soft radial-elliptical ground contact shadow texture (zero harsh boxy rectangle edges!)
function makeSoftShadowTex(THREE) {
  const cv = document.createElement('canvas');
  cv.width = 256; cv.height = 128;
  const x = cv.getContext('2d');
  x.clearRect(0, 0, 256, 128);
  const g = x.createRadialGradient(128, 64, 18, 128, 64, 122);
  g.addColorStop(0, 'rgba(4,8,12,0.68)');
  g.addColorStop(.55, 'rgba(4,8,12,0.42)');
  g.addColorStop(.82, 'rgba(4,8,12,0.14)');
  g.addColorStop(1, 'rgba(4,8,12,0)');
  x.save(); x.scale(1, 0.5); x.fillStyle = g; x.fillRect(0, 0, 256, 256); x.restore();
  const tex = new THREE.CanvasTexture(cv);
  return tex;
}

// Texas CYBRTRK License Plate Texture for Recessed Rear Tailgate Pocket
function makeCyberPlateTex(THREE) {
  const cv = document.createElement('canvas');
  cv.width = 128; cv.height = 64;
  const x = cv.getContext('2d');
  x.fillStyle = '#f8fafc'; x.fillRect(0, 0, 128, 64);
  x.strokeStyle = '#1e293b'; x.lineWidth = 4; x.strokeRect(3, 3, 122, 58);
  x.fillStyle = '#0f172a'; x.font = '800 13px Arial, sans-serif'; x.textAlign = 'center';
  x.fillText('TEXAS', 64, 19);
  x.font = '900 22px monospace';
  x.fillText('CYBRTRK', 64, 46);
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// Procedural 19" Tesla / Modern Multi-Spoke Alloy Wheel Texture
function makeAlloyWheelTex(THREE, darkSpokes = false) {
  const cv = document.createElement('canvas');
  cv.width = 256; cv.height = 256;
  const x = cv.getContext('2d');
  const cx = 128, cy = 128;
  x.fillStyle = '#15171b'; x.fillRect(0, 0, 256, 256);
  // Subtle rubber tire shoulder ring
  x.strokeStyle = '#242830'; x.lineWidth = 7;
  x.beginPath(); x.arc(cx, cy, 114, 0, Math.PI * 2); x.stroke();
  // Dark brake rotor interior behind rim
  x.fillStyle = '#111419';
  x.beginPath(); x.arc(cx, cy, 88, 0, Math.PI * 2); x.fill();
  // Subtle metallic brake disc ring + caliper hint
  x.strokeStyle = '#47515e'; x.lineWidth = 10;
  x.beginPath(); x.arc(cx, cy, 62, 0, Math.PI * 2); x.stroke();
  x.fillStyle = '#991b1b';
  x.fillRect(cx + 42, cy - 22, 18, 44);
  // Outer machined rim lip
  x.strokeStyle = darkSpokes ? '#4b5563' : '#cbd5e1'; x.lineWidth = 6;
  x.beginPath(); x.arc(cx, cy, 86, 0, Math.PI * 2); x.stroke();
  // 10 crisp split-spoke alloy blades
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2;
    x.save(); x.translate(cx, cy); x.rotate(a);
    x.fillStyle = darkSpokes ? '#333b47' : '#aeb8c6';
    x.fillRect(16, -4.5, 69, 9);
    x.fillStyle = darkSpokes ? 'rgba(200,214,230,0.22)' : 'rgba(255,255,255,0.45)';
    x.fillRect(18, -4.5, 66, 2);
    x.restore();
  }
  // Center cap + 5 lug nuts
  x.fillStyle = darkSpokes ? '#1f242c' : '#64748b';
  x.beginPath(); x.arc(cx, cy, 22, 0, Math.PI * 2); x.fill();
  x.fillStyle = '#cbd5e1';
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2;
    x.beginPath(); x.arc(cx + Math.cos(a) * 12, cy + Math.sin(a) * 12, 2.6, 0, Math.PI * 2); x.fill();
  }
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// Procedural Heavy-Duty Chrome Alcoa 10-Hole Commercial Semi Wheel Texture
function makeSemiWheelTex(THREE) {
  const cv = document.createElement('canvas');
  cv.width = 256; cv.height = 256;
  const x = cv.getContext('2d');
  const cx = 128, cy = 128;
  x.fillStyle = '#14161a'; x.fillRect(0, 0, 256, 256);
  x.strokeStyle = '#23272f'; x.lineWidth = 8;
  x.beginPath(); x.arc(cx, cy, 114, 0, Math.PI * 2); x.stroke();
  // Brushed forged aluminum/chrome Alcoa dish
  const g = x.createRadialGradient(cx - 18, cy - 18, 12, cx, cy, 86);
  g.addColorStop(0, '#eef3f8');
  g.addColorStop(.55, '#b8c3d0');
  g.addColorStop(.88, '#8793a1');
  g.addColorStop(1, '#4b5563');
  x.fillStyle = g;
  x.beginPath(); x.arc(cx, cy, 86, 0, Math.PI * 2); x.fill();
  // 10 circular Alcoa cooling vents around perimeter
  x.fillStyle = '#161a20';
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2;
    x.beginPath(); x.arc(cx + Math.cos(a) * 62, cy + Math.sin(a) * 62, 10.5, 0, Math.PI * 2); x.fill();
  }
  // Protruding hub cap + 10 chrome lug nuts
  x.fillStyle = '#64748b';
  x.beginPath(); x.arc(cx, cy, 26, 0, Math.PI * 2); x.fill();
  x.fillStyle = '#e2e8f0';
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2;
    x.beginPath(); x.arc(cx + Math.cos(a) * 34, cy + Math.sin(a) * 34, 3.2, 0, Math.PI * 2); x.fill();
  }
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// Procedural Cryogenic LIQUID OXYGEN 1073 Placard & Tanker Livery Texture
function makeLoxPlacardTex(THREE) {
  const cv = document.createElement('canvas');
  cv.width = 512; cv.height = 128;
  const x = cv.getContext('2d');
  x.fillStyle = '#f4f6f9'; x.fillRect(0, 0, 512, 128);
  // Crisp SpaceX / industrial cryo red-and-navy safety stripes
  x.fillStyle = '#b91c1c'; x.fillRect(0, 0, 512, 18);
  x.fillStyle = '#1e3a8a'; x.fillRect(0, 110, 512, 18);
  // Bold cryogenic cargo text
  x.fillStyle = '#0f172a'; x.font = '900 32px Arial, sans-serif'; x.textAlign = 'left';
  x.fillText('LIQUID OXYGEN', 24, 62);
  x.fillStyle = '#475569'; x.font = '800 18px Arial, sans-serif';
  x.fillText('REFRIGERATED CRYOGENIC · STARBASE TX', 24, 92);
  // Official DOT Class 2.2 Green/Yellow Oxidizer Diamond Placard (UN 1073)
  x.save(); x.translate(444, 64); x.rotate(Math.PI / 4);
  x.fillStyle = '#eab308'; x.fillRect(-26, -26, 52, 52);
  x.strokeStyle = '#111827'; x.lineWidth = 3; x.strokeRect(-23, -23, 46, 46);
  x.restore();
  x.fillStyle = '#111827'; x.font = '900 18px monospace'; x.textAlign = 'center';
  x.fillText('1073', 444, 70);
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// Procedural 1:1 Authentic Ford Blue Oval Emblem Texture (256x128 transparent canvas)
function makeFordOvalTex(THREE) {
  const cv = document.createElement('canvas');
  cv.width = 256; cv.height = 128;
  const x = cv.getContext('2d');
  x.clearRect(0, 0, 256, 128);
  const cx = 128, cy = 64;

  // Outer metallic silver-chrome bezel oval
  const chromeG = x.createLinearGradient(0, 8, 0, 120);
  chromeG.addColorStop(0, '#f8fafc');
  chromeG.addColorStop(0.28, '#cbd5e1');
  chromeG.addColorStop(0.55, '#8c99a8');
  chromeG.addColorStop(0.82, '#e2e8f0');
  chromeG.addColorStop(1, '#64748b');
  x.beginPath();
  x.ellipse(cx, cy, 120, 56, 0, 0, Math.PI * 2);
  x.fillStyle = chromeG;
  x.fill();
  x.strokeStyle = '#334155';
  x.lineWidth = 2;
  x.stroke();

  // Classic royal-blue (#003478) enamel oval core with subtle glossy dome sheen
  const blueG = x.createLinearGradient(0, 16, 0, 112);
  blueG.addColorStop(0, '#1053ab');
  blueG.addColorStop(0.35, '#003478');
  blueG.addColorStop(0.85, '#002960');
  blueG.addColorStop(1, '#001d47');
  x.beginPath();
  x.ellipse(cx, cy, 111, 47, 0, 0, Math.PI * 2);
  x.fillStyle = blueG;
  x.fill();

  // Crisp inner metallic silver-chrome ring
  x.beginPath();
  x.ellipse(cx, cy, 103, 39.5, 0, 0, Math.PI * 2);
  x.strokeStyle = '#e6eef7';
  x.lineWidth = 3.4;
  x.stroke();

  // Authentic white cursive italic "Ford" script centered inside oval
  x.save();
  x.textAlign = 'center';
  x.textBaseline = 'middle';
  x.font = 'italic 700 62px "Brush Script MT", "Snell Roundhand", "Apple Chancery", Georgia, serif';
  x.fillStyle = 'rgba(0, 14, 38, 0.55)';
  x.fillText('Ford', cx + 1.5, cy + 5.5);
  x.fillStyle = '#ffffff';
  x.fillText('Ford', cx, cy + 3.5);
  // Subtle iconic upper script flourish stroke tying the cursive "F"
  x.strokeStyle = '#ffffff';
  x.lineWidth = 3.2;
  x.lineCap = 'round';
  x.beginPath();
  x.moveTo(64, 46);
  x.quadraticCurveTo(92, 34, 122, 41);
  x.stroke();
  x.restore();

  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// Procedural 2024-2025 F-150 Matte-Black Boomerang Front Fender Vent & Embossed F-150 Badge (128x96)
function makeF150BadgeTex(THREE) {
  const cv = document.createElement('canvas');
  cv.width = 128; cv.height = 96;
  const x = cv.getContext('2d');
  x.clearRect(0, 0, 128, 96);

  // Contoured matte-black boomerang/shield fender vent housing
  const bodyG = x.createLinearGradient(0, 6, 0, 92);
  bodyG.addColorStop(0, '#2a313b');
  bodyG.addColorStop(0.45, '#171b22');
  bodyG.addColorStop(1, '#101318');
  x.beginPath();
  x.moveTo(10, 8);
  x.lineTo(118, 8);
  x.quadraticCurveTo(124, 8, 122, 16);
  x.lineTo(116, 42);
  x.lineTo(104, 86);
  x.quadraticCurveTo(102, 92, 94, 92);
  x.lineTo(34, 92);
  x.quadraticCurveTo(26, 92, 24, 86);
  x.lineTo(12, 42);
  x.lineTo(6, 16);
  x.quadraticCurveTo(4, 8, 10, 8);
  x.closePath();
  x.fillStyle = bodyG;
  x.fill();
  x.strokeStyle = '#475569';
  x.lineWidth = 2;
  x.stroke();

  // Recessed lower horizontal black louver slots
  for (let i = 0; i < 4; i++) {
    const ly = 50 + i * 9.5;
    const inset = 22 + i * 3.5;
    x.fillStyle = '#07090d';
    x.fillRect(inset, ly, 128 - inset * 2, 5.2);
    x.fillStyle = 'rgba(148,163,184,0.28)';
    x.fillRect(inset, ly + 5.2, 128 - inset * 2, 1.2);
  }

  // Upper embossed silver/dark F-150 nameplate inset
  x.strokeStyle = '#64748b';
  x.lineWidth = 1.6;
  x.strokeRect(14, 13, 100, 28);
  x.textAlign = 'center';
  x.textBaseline = 'middle';
  x.font = '900 25px "Helvetica Neue", Arial, sans-serif';
  x.fillStyle = '#090c10';
  x.fillText('F-150', 64, 29.2);
  x.fillStyle = '#dce5ef';
  x.fillText('F-150', 64, 27.6);

  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// Procedural Bold Red/Charcoal 4x4 Rear Pickup Bedside Off-Road Decal (192x64 transparent canvas)
function makeFx4Tex(THREE) {
  const cv = document.createElement('canvas');
  cv.width = 192; cv.height = 64;
  const x = cv.getContext('2d');
  x.clearRect(0, 0, 192, 64);

  x.save();
  x.transform(1, 0, -0.18, 1, 10, 0);
  x.textAlign = 'center';
  x.textBaseline = 'middle';

  // Bold outer charcoal outline + red "4"s & gunmetal-charcoal "x"
  const redG = x.createLinearGradient(0, 10, 0, 50);
  redG.addColorStop(0, '#ef4444');
  redG.addColorStop(0.45, '#c81e1e');
  redG.addColorStop(1, '#991b1b');
  const darkG = x.createLinearGradient(0, 14, 0, 48);
  darkG.addColorStop(0, '#475569');
  darkG.addColorStop(0.5, '#1e293b');
  darkG.addColorStop(1, '#0f172a');

  x.lineJoin = 'round';
  x.lineWidth = 5;
  x.strokeStyle = '#141a24';

  x.font = '900 46px "Helvetica Neue", Arial, sans-serif';
  x.strokeText('4', 44, 31);
  x.fillStyle = redG;
  x.fillText('4', 44, 31);

  x.strokeText('4', 142, 31);
  x.fillStyle = redG;
  x.fillText('4', 142, 31);

  x.font = '900 36px "Helvetica Neue", Arial, sans-serif';
  x.strokeText('x', 93, 33);
  x.fillStyle = darkG;
  x.fillText('x', 93, 33);

  // Sporty twin accent underline bar
  x.fillStyle = '#c81e1e';
  x.fillRect(22, 53, 98, 4.5);
  x.fillStyle = '#1e293b';
  x.fillRect(124, 53, 44, 4.5);
  x.restore();

  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// Procedural Wide-Spaced Stamped Rear Tailgate "F - 1 5 0" Embossed Nameplate (256x48 transparent canvas)
function makeF150TailTex(THREE) {
  const cv = document.createElement('canvas');
  cv.width = 256; cv.height = 48;
  const x = cv.getContext('2d');
  x.clearRect(0, 0, 256, 48);

  const chars = ['F', '-', '1', '5', '0'];
  const xs = [26, 77, 128, 179, 230];
  x.textAlign = 'center';
  x.textBaseline = 'middle';
  x.font = '900 34px "Helvetica Neue", Arial, sans-serif';

  for (let i = 0; i < chars.length; i++) {
    // Embossed lower catchlight + upper shadow recess + dark stamped metallic insert
    x.fillStyle = 'rgba(255, 255, 255, 0.72)';
    x.fillText(chars[i], xs[i], 27.5);
    x.fillStyle = 'rgba(15, 23, 42, 0.58)';
    x.fillText(chars[i], xs[i], 24.0);
    x.fillStyle = '#252f3d';
    x.fillText(chars[i], xs[i], 25.5);
  }

  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// Procedural Crisp Dark-Slate "S P A C E X" Crew Fleet Door Logotype (256x64 transparent canvas)
function makeSpaceXDoorTex(THREE) {
  const cv = document.createElement('canvas');
  cv.width = 256; cv.height = 64;
  const x = cv.getContext('2d');
  x.clearRect(0, 0, 256, 64);

  x.fillStyle = '#1b2533';
  x.textAlign = 'center';
  x.textBaseline = 'middle';
  x.font = '800 28px "Helvetica Neue", Arial, sans-serif';
  const letters = ['S', 'P', 'A', 'C', 'E'];
  const lx = [22, 58, 95, 132, 168];
  for (let i = 0; i < letters.length; i++) {
    x.fillText(letters[i], lx[i], 35);
  }

  // Signature stylized SpaceX "X" with sweeping orbital arc tail
  x.strokeStyle = '#1b2533';
  x.lineCap = 'round';
  x.lineWidth = 4.6;
  x.beginPath();
  x.moveTo(202, 23);
  x.lineTo(234, 46);
  x.stroke();

  x.lineWidth = 4.2;
  x.beginPath();
  x.moveTo(197, 46);
  x.quadraticCurveTo(217, 25, 249, 14);
  x.stroke();

  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// Procedural Texas Fleet License Plate Texture for 2025 F-150 Rear Step Bumper (128x64)
function makeF150PlateTex(THREE) {
  const cv = document.createElement('canvas');
  cv.width = 128; cv.height = 64;
  const x = cv.getContext('2d');
  x.fillStyle = '#f8fafc'; x.fillRect(0, 0, 128, 64);
  x.strokeStyle = '#1e293b'; x.lineWidth = 4; x.strokeRect(3, 3, 122, 58);
  x.fillStyle = '#0f172a'; x.font = '800 13px Arial, sans-serif'; x.textAlign = 'center';
  x.fillText('TEXAS', 64, 19);
  x.font = '900 22px monospace';
  x.fillText('TXF-150', 64, 46);
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// Shared helper to build crisp non-indexed flat-faceted 3D vehicle body geometry with exact outward normals!
function makeFacetGeo(THREE, quads) {
  const pos = [], uvs = [];
  const pushTri = (a, b, c, ua, ub, uc) => {
    pos.push(...a, ...b, ...c);
    uvs.push(...ua, ...ub, ...uc);
  };
  for (const q of quads) {
    if (q.length === 3) {
      pushTri(q[0], q[1], q[2], [0, 0], [1, 0], [0.5, 1]);
    } else {
      const [a, b, c, d] = q;
      pushTri(a, b, c, [0, 0], [1, 0], [1, 1]);
      pushTri(a, c, d, [0, 0], [1, 1], [0, 1]);
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.computeVertexNormals();
  return geo;
}

// Shared helper to build realistic textured wheel+tire assemblies for non-Cybertruck Starbase vehicles
function addDetailedWheels(THREE, g, positions, r, w, wheelTex, rubberMat) {
  const treadGeo = new THREE.CylinderGeometry(r, r, w, 18, 1, true);
  treadGeo.rotateX(Math.PI / 2);
  const sideGeo = new THREE.CircleGeometry(r, 18);
  const sideMat = new THREE.MeshStandardMaterial({ map: wheelTex, roughness: .52, metalness: .38 });
  const inMat = new THREE.MeshStandardMaterial({ color: 0x14171c, roughness: .9, metalness: .1 });
  for (const [wx, wz] of positions) {
    const wg = new THREE.Group();
    wg.position.set(wx, r, wz);
    const tread = new THREE.Mesh(treadGeo, rubberMat);
    tread.castShadow = true;
    wg.add(tread);
    const outF = new THREE.Mesh(sideGeo, sideMat);
    outF.position.z = wz > 0 ? w / 2 + .002 : -w / 2 - .002;
    if (wz < 0) outF.rotation.y = Math.PI;
    wg.add(outF);
    const inF = new THREE.Mesh(sideGeo, inMat);
    inF.position.z = wz > 0 ? -w / 2 - .002 : w / 2 + .002;
    if (wz > 0) inF.rotation.y = Math.PI;
    wg.add(inF);
    g.add(wg);
  }
}

let _cyberCache = null;
function getCyberAssets(THREE) {
  if (_cyberCache) return _cyberCache;
  const fordOvalTex = makeFordOvalTex(THREE);
  const f150BadgeTex = makeF150BadgeTex(THREE);
  const fx4Tex = makeFx4Tex(THREE);
  const f150TailTex = makeF150TailTex(THREE);
  const spacexDoorTex = makeSpaceXDoorTex(THREE);
  const f150PlateTex = makeF150PlateTex(THREE);
  _cyberCache = {
    wheelTex: makeCyberWheelTex(THREE),
    alloyTex: makeAlloyWheelTex(THREE, false),
    darkAlloyTex: makeAlloyWheelTex(THREE, true),
    semiWheelTex: makeSemiWheelTex(THREE),
    loxPlacardTex: makeLoxPlacardTex(THREE),
    tonneauTex: makeVaultTonneauTex(THREE),
    shadowTex: makeSoftShadowTex(THREE),
    plateTex: makeCyberPlateTex(THREE),
    fordOvalTex,
    f150BadgeTex,
    fx4Tex,
    f150TailTex,
    spacexDoorTex,
    f150PlateTex,
    f150PlateMat: new THREE.MeshStandardMaterial({ map: f150PlateTex, roughness: .42, metalness: .18 }),
    fordOvalMat: new THREE.MeshStandardMaterial({
      map: fordOvalTex, roughness: .28, metalness: .34,
      transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2,
    }),
    f150BadgeMat: new THREE.MeshStandardMaterial({
      map: f150BadgeTex, roughness: .52, metalness: .30,
      transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2,
    }),
    fx4Mat: new THREE.MeshStandardMaterial({
      map: fx4Tex, roughness: .46, metalness: .16,
      transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2,
    }),
    f150TailMat: new THREE.MeshStandardMaterial({
      map: f150TailTex, roughness: .56, metalness: .22,
      transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2,
    }),
    spacexDoorMat: new THREE.MeshStandardMaterial({
      map: spacexDoorTex, roughness: .48, metalness: .16,
      transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2,
    }),
    trimMat: new THREE.MeshStandardMaterial({ color: 0x1a1e24, roughness: .82, metalness: .15 }),
    rubberMat: new THREE.MeshStandardMaterial({ color: 0x15171b, roughness: .94, metalness: .04 }),
    chromeMat: new THREE.MeshStandardMaterial({ color: 0xd4dde6, roughness: .24, metalness: .86 }),
    autoGlass: new THREE.MeshStandardMaterial({ color: 0x0f1924, roughness: .16, metalness: .56 }),
    amberMat: new THREE.MeshBasicMaterial({ color: 0xffa61a }),
    f150AmberMat: new THREE.MeshBasicMaterial({ color: 0xff9f1c }),
    redLedMat: new THREE.MeshBasicMaterial({ color: 0xff2424 }),
    whiteLedMat: new THREE.MeshBasicMaterial({ color: 0xdceef5 }),
  };
  return _cyberCache;
}

// 1:1 Showroom-Grade Production Tesla Cybertruck (+X = front nose, 5.683 m L x 2.032 m W x 1.791 m H, 3.635 m wheelbase!)
// Grounded frame-by-frame in official Tesla Off-Road & Walkaround 4K footage:
//  - True 3-facet flat-center + 45-deg chamfered front nose & 3-segment trapezoidal LED DRL lightbar
//  - Sculpted faceted origami exoskeleton with dramatic tumblehome, crisp laser-cut door/frunk seams & subtle Foundation fender badge
//  - True hollow cabin interior visible through semi-transparent tinted panoramic glass: white angular dash shelf, glowing 18.5" live touchscreen,
//    live-turning angular squircle steering wheel, center vault console, twin bucket seats & rear bench + 4-foot driver Giga-Wiper
//  - Clean unbroken monolithic stainless tailgate + upper matte-black trim cap w/ 3-zone red LED bar & dynamic white reverse lights
//  - Bumper-recessed TEXAS CYBRTRK plate flanked by lower red DOT reflectors & tow-hitch cover
//  - Sculptural 3D 7-spoke Cybertruck aero wheel covers with raised 3D paddle blades, heptagonal hub ring & interlocking 35" sidewall lugs
export function buildCybertruck(THREE, steelMat, darkGlass, tireMat, withRefs = false) {
  const g = new THREE.Group();
  const assets = getCyberAssets(THREE);

  // Materials tuned for realistic flat-faceted 30X brushed stainless, satin black armor trim & realistic semi-transparent automotive glass
  const trimMat = new THREE.MeshStandardMaterial({ color: 0x191d22, roughness: .84, metalness: .12 });
  const rubberMat = new THREE.MeshStandardMaterial({ color: 0x141619, roughness: .94, metalness: .04 });
  const cabinDarkMat = new THREE.MeshStandardMaterial({ color: 0x1c2026, roughness: .88, metalness: .06 });
  const cabinWhiteMat = new THREE.MeshStandardMaterial({ color: 0xdce2e8, roughness: .62, metalness: .05 });
  const seatMat = new THREE.MeshStandardMaterial({ color: 0x262b33, roughness: .86, metalness: .05 });
  const frontGlassMat = new THREE.MeshStandardMaterial({
    color: 0x0d1822,
    roughness: .18,
    metalness: .45,
    transparent: true,
    opacity: .52,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  const rearGlassMat = new THREE.MeshStandardMaterial({
    color: 0x09111a,
    roughness: .16,
    metalness: .52,
    transparent: true,
    opacity: .80,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  const seamMat = new THREE.MeshStandardMaterial({ color: 0x242b34, roughness: .76, metalness: .35 });
  const tonneauMat = new THREE.MeshStandardMaterial({ map: assets.tonneauTex, roughness: .72, metalness: .22 });
  const spoke3dMat = new THREE.MeshStandardMaterial({ color: 0x262b33, roughness: .64, metalness: .22 });

  const makeFacetGeoLocal = (quads) => {
    const pos = [], uvs = [];
    const pushTri = (a, b, c, ua, ub, uc) => {
      pos.push(...a, ...b, ...c);
      uvs.push(...ua, ...ub, ...uc);
    };
    for (const q of quads) {
      if (q.length === 3) {
        pushTri(q[0], q[1], q[2], [0, 0], [1, 0], [0.5, 1]);
      } else {
        const [a, b, c, d] = q;
        pushTri(a, b, c, [0, 0], [1, 0], [1, 1]);
        pushTri(a, c, d, [0, 0], [1, 1], [0, 1]);
      }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    geo.computeVertexNormals();
    return geo;
  };

  // --- 1. TRUE 3-FACET FRONT NOSE & ORIGAMI EXOSKELETON WITH HOLLOW WINDOW OPENINGS ---
  // Longitudinal stations: [xSide, xMid, yBot, zBot, yBelt, zBelt, yTop, zTop]
  const ST = [
    [2.71, 2.84, .54, .92, .985, .96, .985, .92],   // S0: 3-facet trapezoidal front nose (flat center 1.16 m + angled cheeks!)
    [1.72, 1.76, .42, .95, 1.15, 1.015, 1.16, .89], // S1: Windshield cowl base (sharp 2.03 m shoulder)
    [0.04, 0.04, .42, .96, 1.20, 1.02, 1.79, .72],  // S2: Iconic roof apex (1.44 m wide crown -> dramatic 30 cm tumblehome!)
    [-0.78, -0.78, .42, .96, 1.22, 1.015, 1.63, .75], // S3: C-pillar / Vault start
    [-2.82, -2.84, .56, .93, 1.21, .985, 1.21, .85],  // S4: Monolithic vertical stainless tailgate
  ];
  const pt = (i, k, sgn) => {
    const s = ST[i];
    if (k === 'bot') return [s[0], s[2], sgn * s[3]];
    if (k === 'belt') return [s[0], s[4], sgn * s[5]];
    if (k === 'top') return [s[0], s[6], sgn * s[7]];
  };
  // Interpolate cleanly on the sloped upper cabin side plane (S1 -> S2 -> S3)
  const cabinPt = (x, fracY, sgn, off = 0) => {
    const seg = x >= ST[2][0] ? [ST[1], ST[2]] : [ST[2], ST[3]];
    const u = Math.max(0, Math.min(1, (x - seg[0][0]) / (seg[1][0] - seg[0][0])));
    const yB = seg[0][4] + (seg[1][4] - seg[0][4]) * u;
    const zB = seg[0][5] + (seg[1][5] - seg[0][5]) * u;
    const yT = seg[0][6] + (seg[1][6] - seg[0][6]) * u;
    const zT = seg[0][7] + (seg[1][7] - seg[0][7]) * u;
    return [x, yB + (yT - yB) * fracY + off * .42, sgn * (zB + (zT - zB) * fracY + off * .91)];
  };

  const steelQuads = [];
  for (let i = 0; i < ST.length - 1; i++) {
    // Lower vertical/tapered stainless flanks (yBot -> yBelt) on both sides
    steelQuads.push([pt(i + 1, 'bot', 1), pt(i, 'bot', 1), pt(i, 'belt', 1), pt(i + 1, 'belt', 1)]);
    steelQuads.push([pt(i, 'bot', -1), pt(i + 1, 'bot', -1), pt(i + 1, 'belt', -1), pt(i, 'belt', -1)]);
  }
  // Solid rear stainless sail pillars (S3 -> S4) on both sides
  steelQuads.push([pt(4, 'belt', 1), pt(3, 'belt', 1), pt(3, 'top', 1), pt(4, 'top', 1)]);
  steelQuads.push([pt(3, 'belt', -1), pt(4, 'belt', -1), pt(4, 'top', -1), pt(3, 'top', -1)]);
  // Hollow stainless window-frame pillars (S1 -> S2 -> S3) so the real 3D Cybertruck cabin is visible through the side glass!
  const pushSideQuad = (pA, pB, pC, pD, sgn) => {
    if (sgn > 0) steelQuads.push([pB, pA, pD, pC]);
    else steelQuads.push([pA, pB, pC, pD]);
  };
  for (const sgn of [-1, 1]) {
    // Lower stainless window sill strip (fracY 0 -> 0.13) along front & rear doors
    pushSideQuad(cabinPt(1.72, 0, sgn), cabinPt(0.04, 0, sgn), cabinPt(0.04, .13, sgn), cabinPt(1.72, .13, sgn), sgn);
    pushSideQuad(cabinPt(0.04, 0, sgn), cabinPt(-0.78, 0, sgn), cabinPt(-0.78, .13, sgn), cabinPt(0.04, .13, sgn), sgn);
    // Upper stainless A-pillar & roof cantrail frame strip (fracY 0.87 -> 1.0)
    pushSideQuad(cabinPt(1.72, .87, sgn), cabinPt(0.04, .87, sgn), cabinPt(0.04, 1, sgn), cabinPt(1.72, 1, sgn), sgn);
    pushSideQuad(cabinPt(0.04, .87, sgn), cabinPt(-0.78, .87, sgn), cabinPt(-0.78, 1, sgn), cabinPt(0.04, 1, sgn), sgn);
    // Front A-pillar mirror gusset (x 1.72 -> 1.48) + Rear C-pillar edge (x -0.73 -> -0.78)
    pushSideQuad(cabinPt(1.72, .13, sgn), cabinPt(1.48, .13, sgn), cabinPt(1.30, .87, sgn), cabinPt(1.72, .87, sgn), sgn);
    pushSideQuad(cabinPt(-0.73, .13, sgn), cabinPt(-0.78, .13, sgn), cabinPt(-0.78, .87, sgn), cabinPt(-0.73, .87, sgn), sgn);
  }

  // True 3-Facet Production Front Nose (wide flat 1.16 m center + two angled 45-deg corner cheeks, matching wk_07.jpg & or_10.jpg!)
  const nBotL = [2.71, .54, -.92], nBotCL = [2.84, .54, -.58], nBotCR = [2.84, .54, .58], nBotR = [2.71, .54, .92];
  const nBltL = [2.71, .985, -.96], nBltCL = [2.84, .985, -.58], nBltCR = [2.84, .985, .58], nBltR = [2.71, .985, .96];
  const hCowlL = [1.72, 1.16, -.89], hCowlCL = [1.75, 1.16, -.58], hCowlCR = [1.75, 1.16, .58], hCowlR = [1.72, 1.16, .89];
  // Front vertical stainless nose (3 crisp facets, +X outward normal & horizontal brush UV!)
  steelQuads.push([nBltCL, nBltCR, nBotCR, nBotCL]); // Wide flat center stainless nose
  steelQuads.push([nBltCR, nBltR, nBotR, nBotCR]);   // Right angled nose cheek
  steelQuads.push([nBltL, nBltCL, nBotCL, nBotL]);   // Left angled nose cheek
  // Frunk stainless hood (3 crisp facets transitioning cleanly to the cowl!)
  steelQuads.push([hCowlCL, hCowlCR, nBltCR, nBltCL]);
  steelQuads.push([hCowlCR, hCowlR, nBltR, nBltCR]);
  steelQuads.push([hCowlL, hCowlCL, nBltCL, nBltL]);
  // Front fender top shoulders connecting S0.belt -> S1.belt -> S1.top cleanly (outward +Y/+X)
  steelQuads.push([pt(1, 'belt', 1), nBltR, hCowlR]);
  steelQuads.push([nBltL, pt(1, 'belt', -1), hCowlL]);

  // Clean monolithic vertical stainless tailgate (S4.belt -> S4.bot, -X outward normal & horizontal brush UV!)
  steelQuads.push([pt(4, 'belt', 1), pt(4, 'belt', -1), pt(4, 'bot', -1), pt(4, 'bot', 1)]);
  // Raised stainless sail-pillar top bevels & inner 6 cm vertical drops framing the recessed Vault tonneau cover!
  const sailIn = (i, sgn) => [ST[i][0], ST[i][6] - .01, sgn * (ST[i][7] - .09)];
  const sailDrop = (i, sgn) => [ST[i][0], ST[i][6] - .07, sgn * (ST[i][7] - .09)];
  steelQuads.push([pt(3, 'top', 1), sailIn(3, 1), sailIn(4, 1), pt(4, 'top', 1)]);
  steelQuads.push([sailIn(3, -1), pt(3, 'top', -1), pt(4, 'top', -1), sailIn(4, -1)]);
  steelQuads.push([sailIn(3, 1), sailDrop(3, 1), sailDrop(4, 1), sailIn(4, 1)]);
  steelQuads.push([sailDrop(3, -1), sailIn(3, -1), sailIn(4, -1), sailDrop(4, -1)]);

  const bodyMesh = new THREE.Mesh(makeFacetGeoLocal(steelQuads), steelMat);
  bodyMesh.castShadow = true;
  bodyMesh.receiveShadow = true;
  g.add(bodyMesh);

  // Solid matte-black underbody armor belly pan & rear cabin bulkhead wall
  const belly = new THREE.Mesh(new THREE.BoxGeometry(5.36, .10, 1.76), rubberMat);
  belly.position.set(0, .43, 0); g.add(belly);
  const rearWall = new THREE.Mesh(new THREE.BoxGeometry(.08, .92, 1.56), cabinDarkMat);
  rearWall.position.set(-.82, 1.06, 0); g.add(rearWall);

  // --- 2. REAL 3D CYBERTRUCK CABIN INTERIOR (VISIBLE THROUGH TINTED GLASS & IN FIRST-PERSON COCKPIT VIEW!) ---
  const cabinG = new THREE.Group();
  // Dark interior floor carpet & lower door inner trim panels
  const cFloor = new THREE.Mesh(new THREE.BoxGeometry(2.35, .06, 1.66), cabinDarkMat);
  cFloor.position.set(.38, .54, 0); cabinG.add(cFloor);
  for (const sgn of [-1, 1]) {
    const dInner = new THREE.Mesh(new THREE.BoxGeometry(2.25, .64, .06), cabinDarkMat);
    dInner.position.set(.36, .86, sgn * .88); cabinG.add(dInner);
    const dWhite = new THREE.Mesh(new THREE.BoxGeometry(1.95, .07, .07), cabinWhiteMat);
    dWhite.position.set(.34, 1.12, sgn * .85); cabinG.add(dWhite);
  }
  // Iconic massive angular Cybertruck dashboard: dark anti-glare upper deck + bright-white architectural front shelf (wk_09.jpg!)
  const dashUpper = new THREE.Mesh(new THREE.BoxGeometry(.76, .06, 1.64), cabinDarkMat);
  dashUpper.position.set(1.30, 1.11, 0); dashUpper.rotation.z = -.10; cabinG.add(dashUpper);
  const dashWhite = new THREE.Mesh(new THREE.BoxGeometry(.32, .095, 1.62), cabinWhiteMat);
  dashWhite.position.set(.98, 1.04, 0); cabinG.add(dashWhite);
  const dashLower = new THREE.Mesh(new THREE.BoxGeometry(.36, .26, 1.58), cabinDarkMat);
  dashLower.position.set(1.06, .86, 0); cabinG.add(dashLower);
  // Subtle wrap-around interior ambient LED dash lightbar (glows softly at night!)
  const ambLedMat = new THREE.MeshBasicMaterial({ color: 0xbae6fd });
  const ambStrip = new THREE.Mesh(new THREE.BoxGeometry(.022, .014, 1.56), ambLedMat);
  ambStrip.position.set(.83, 1.08, 0); cabinG.add(ambStrip);

  // Giant 18.5" Floating Center Landscape Tesla Touchscreen (live-updating MPH / Gear / Starbase nav when drivable!)
  const scrCv = document.createElement('canvas');
  scrCv.width = 256; scrCv.height = 144;
  const scrCtx = scrCv.getContext('2d');
  const scrTex = new THREE.CanvasTexture(scrCv);
  scrTex.colorSpace = THREE.SRGBColorSpace;
  const updateScreen = (mph = 0, gear = 'P') => {
    scrCtx.fillStyle = '#090d14'; scrCtx.fillRect(0, 0, 256, 144);
    // Left vehicle driving pane (Tesla UI style)
    scrCtx.fillStyle = '#111824'; scrCtx.fillRect(4, 4, 96, 136);
    scrCtx.fillStyle = '#f8fafc'; scrCtx.font = '800 34px "Helvetica Neue", Arial, sans-serif'; scrCtx.textAlign = 'center';
    scrCtx.fillText(String(Math.round(mph)), 52, 46);
    scrCtx.fillStyle = '#94a3b8'; scrCtx.font = '700 10px Arial, sans-serif';
    scrCtx.fillText('MPH', 52, 60);
    // Gear strip (P R N D)
    scrCtx.font = '800 11px monospace';
    for (const [gi, gl] of ['P', 'R', 'N', 'D'].entries()) {
      scrCtx.fillStyle = gl === gear ? '#38bdf8' : '#475569';
      scrCtx.fillText(gl, 22 + gi * 20, 78);
    }
    // Minimal Cybertruck top-down silhouette icon on screen
    scrCtx.strokeStyle = '#cbd5e1'; scrCtx.lineWidth = 2;
    scrCtx.strokeRect(38, 92, 28, 38);
    scrCtx.fillStyle = '#38bdf8'; scrCtx.fillRect(42, 95, 20, 4);
    // Right Starbase Highway 4 dark navigation map pane
    scrCtx.fillStyle = '#0f1722'; scrCtx.fillRect(104, 4, 148, 136);
    scrCtx.strokeStyle = '#334155'; scrCtx.lineWidth = 5;
    scrCtx.beginPath(); scrCtx.moveTo(112, 118); scrCtx.lineTo(244, 62); scrCtx.stroke();
    scrCtx.strokeStyle = '#38bdf8'; scrCtx.lineWidth = 2.5;
    scrCtx.beginPath(); scrCtx.moveTo(136, 108); scrCtx.lineTo(228, 69); scrCtx.stroke();
    scrCtx.fillStyle = '#f8fafc'; scrCtx.font = '700 10px Arial, sans-serif'; scrCtx.textAlign = 'left';
    scrCtx.fillText('STARBASE · HWY 4', 112, 22);
    scrCtx.fillStyle = '#4ade80'; scrCtx.font = '700 9px monospace';
    scrCtx.fillText('94%  ·  318 MI', 112, 132);
    scrTex.needsUpdate = true;
  };
  updateScreen(0, 'P');
  // Giant 18.5" Floating Center Landscape Tesla Touchscreen (tilted cleanly toward driver, coplanar face!)
  const scrPed = new THREE.Mesh(new THREE.BoxGeometry(.09, .14, .09), cabinDarkMat);
  scrPed.position.set(.85, 1.09, 0); cabinG.add(scrPed);
  const scrBezel = new THREE.Mesh(new THREE.BoxGeometry(.022, .225, .39), trimMat);
  scrBezel.position.set(.78, 1.21, 0); scrBezel.rotation.z = -.18;
  const scrFace = new THREE.Mesh(new THREE.PlaneGeometry(.36, .20), new THREE.MeshBasicMaterial({ map: scrTex }));
  scrFace.position.set(-.013, 0, 0); scrFace.rotation.y = -Math.PI / 2;
  scrBezel.add(scrFace);
  cabinG.add(scrBezel);

  // Sculpted matte-black center console vault + dual wireless phone chargers
  const consoleBox = new THREE.Mesh(new THREE.BoxGeometry(.84, .34, .32), cabinDarkMat);
  consoleBox.position.set(.32, .74, 0); cabinG.add(consoleBox);
  const phonePad = new THREE.Mesh(new THREE.BoxGeometry(.22, .03, .26), trimMat);
  phonePad.position.set(.68, .92, 0); phonePad.rotation.z = .32; cabinG.add(phonePad);

  // Iconic Closed Octagonal Flat-Top / Flat-Bottom Cybertruck Squircle Steering Wheel (spins purely around tilted column axis!)
  const steerCol = new THREE.Mesh(new THREE.CylinderGeometry(.042, .052, .30, 8), cabinDarkMat);
  steerCol.rotation.z = Math.PI / 2 - .24;
  steerCol.position.set(.83, 1.13, -.41); cabinG.add(steerCol);
  const steerPivot = new THREE.Group();
  steerPivot.position.set(.68, 1.17, -.41);
  steerPivot.rotation.z = -.24;
  const steerWheel = new THREE.Group();
  const swHub = new THREE.Mesh(new THREE.BoxGeometry(.044, .088, .122), cabinDarkMat);
  steerWheel.add(swHub);
  const swLogo = new THREE.Mesh(new THREE.BoxGeometry(.008, .012, .052), cabinWhiteMat);
  swLogo.position.set(-.024, .006, 0); steerWheel.add(swLogo);
  // Closed seamless squircle rim (top, bottom, left, right + 4 beveled 45-deg corner bridges + 3 spokes!)
  const rimT = new THREE.Mesh(new THREE.BoxGeometry(.026, .026, .20), trimMat); rimT.position.set(0, .112, 0); steerWheel.add(rimT);
  const rimB = new THREE.Mesh(new THREE.BoxGeometry(.026, .026, .20), trimMat); rimB.position.set(0, -.112, 0); steerWheel.add(rimB);
  const spkB = new THREE.Mesh(new THREE.BoxGeometry(.024, .072, .036), trimMat); spkB.position.set(.004, -.072, 0); steerWheel.add(spkB);
  for (const sgn of [-1, 1]) {
    const rimS = new THREE.Mesh(new THREE.BoxGeometry(.026, .145, .028), trimMat); rimS.position.set(0, 0, sgn * .145); steerWheel.add(rimS);
    const spk = new THREE.Mesh(new THREE.BoxGeometry(.024, .028, .125), trimMat); spk.position.set(.004, -.016, sgn * .085); steerWheel.add(spk);
    for (const sy of [-1, 1]) {
      const bevel = new THREE.Mesh(new THREE.BoxGeometry(.026, .026, .078), trimMat);
      bevel.position.set(0, sy * .092, sgn * .122);
      bevel.rotation.x = sy * sgn * .74;
      steerWheel.add(bevel);
    }
  }
  steerPivot.add(steerWheel);
  cabinG.add(steerPivot);

  // Twin Sculpted Front Bucket Seats + Rear Bench Seats (dark charcoal with crisp white Cybertruck shoulder accents!)
  const addSeat = (sx, sz, isRear = false) => {
    const base = new THREE.Mesh(new THREE.BoxGeometry(.46, .12, isRear ? 1.38 : .48), seatMat);
    base.position.set(sx + .08, .66, sz); cabinG.add(base);
    const back = new THREE.Mesh(new THREE.BoxGeometry(.12, .56, isRear ? 1.38 : .46), seatMat);
    back.position.set(sx - .14, .98, sz); back.rotation.z = .22; cabinG.add(back);
    if (!isRear) {
      const shld = new THREE.Mesh(new THREE.BoxGeometry(.13, .12, .44), cabinWhiteMat);
      shld.position.set(sx - .19, 1.22, sz); shld.rotation.z = .22; cabinG.add(shld);
      const hrest = new THREE.Mesh(new THREE.BoxGeometry(.09, .18, .22), seatMat);
      hrest.position.set(sx - .22, 1.37, sz); hrest.rotation.z = .12; cabinG.add(hrest);
    } else {
      for (const hz of [-.44, 0, .44]) {
        const hr = new THREE.Mesh(new THREE.BoxGeometry(.08, .15, .20), seatMat);
        hr.position.set(sx - .20, 1.32, hz); cabinG.add(hr);
      }
    }
  };
  addSeat(.12, -.42, false);
  addSeat(.12, .42, false);
  addSeat(-.52, 0, true);
  // Rear-view mirror suspended from top center of windshield
  const rvMir = new THREE.Mesh(new THREE.BoxGeometry(.03, .065, .22), trimMat);
  rvMir.position.set(.46, 1.56, 0); cabinG.add(rvMir);
  g.add(cabinG);

  // --- 3. SEMI-TRANSPARENT TINTED PANORAMIC WINDSHIELD, PRIVACY REAR GLASS, SIDE WINDOWS & 4-FT GIGA-WIPER ---
  const frontGlassQuads = [];
  const rearGlassQuads = [];
  const wLift = .008;
  // Continuous coplanar windshield (S1.top -> S2.top, light solar tint!)
  frontGlassQuads.push([
    [ST[2][0], ST[2][6] + wLift, -ST[2][7] + .02],
    [ST[2][0], ST[2][6] + wLift, ST[2][7] - .02],
    [ST[1][0] + .02, ST[1][6] + wLift, ST[1][7] - .02],
    [ST[1][0] + .02, ST[1][6] + wLift, -ST[1][7] + .02],
  ]);
  // Flush panoramic glass roof (S2.top -> S3.top, deeper privacy tint!)
  rearGlassQuads.push([
    [ST[3][0], ST[3][6] + wLift, -ST[3][7] + .03],
    [ST[3][0], ST[3][6] + wLift, ST[3][7] - .03],
    [ST[2][0], ST[2][6] + wLift, ST[2][7] - .03],
    [ST[2][0], ST[2][6] + wLift, -ST[2][7] + .03],
  ]);
  // Tapered coplanar side cabin windows seated cleanly inside our hollow stainless window frames!
  for (const sgn of [-1, 1]) {
    const f0 = cabinPt(1.49, .12, sgn, .006), f1 = cabinPt(0.05, .12, sgn, .006), f2 = cabinPt(0.05, .88, sgn, .006), f3 = cabinPt(1.30, .88, sgn, .006);
    const r0 = cabinPt(-0.04, .12, sgn, .006), r1 = cabinPt(-0.74, .12, sgn, .006), r2 = cabinPt(-0.74, .88, sgn, .006), r3 = cabinPt(-0.04, .88, sgn, .006);
    if (sgn > 0) { frontGlassQuads.push([f1, f0, f3, f2]); rearGlassQuads.push([r1, r0, r3, r2]); }
    else { frontGlassQuads.push([f0, f1, f2, f3]); rearGlassQuads.push([r0, r1, r2, r3]); }
  }
  const fGlassMesh = new THREE.Mesh(makeFacetGeoLocal(frontGlassQuads), frontGlassMat);
  fGlassMesh.renderOrder = 4; g.add(fGlassMesh);
  const rGlassMesh = new THREE.Mesh(makeFacetGeoLocal(rearGlassQuads), rearGlassMat);
  rGlassMesh.renderOrder = 4; g.add(rGlassMesh);

  // Iconic 4-foot single GIGA-WIPER resting cleanly above driver-side (-Z) windshield glass!
  const wPitch = Math.atan2(ST[2][6] - ST[1][6], ST[1][0] - ST[2][0]);
  const wiperBase = new THREE.Mesh(new THREE.BoxGeometry(.16, .06, .09), trimMat);
  wiperBase.position.set(1.62, 1.22, -.82); g.add(wiperBase);
  const wiper = new THREE.Mesh(new THREE.BoxGeometry(1.48, .052, .048), trimMat);
  wiper.position.set(.94, 1.495, -.74); wiper.rotation.set(0, .10, -wPitch); g.add(wiper);

  // Matte-black structural B-pillar divider, laser-cut door seams & Autopilot fender repeater cameras
  for (const sgn of [-1, 1]) {
    const bp0 = cabinPt(0.06, .11, sgn, .012), bp1 = cabinPt(-0.05, .11, sgn, .012), bp2 = cabinPt(-0.05, .89, sgn, .012), bp3 = cabinPt(0.06, .89, sgn, .012);
    g.add(new THREE.Mesh(makeFacetGeoLocal([sgn > 0 ? [bp1, bp0, bp3, bp2] : [bp0, bp1, bp2, bp3]]), trimMat));
    // Crisp flush laser-cut vertical door panel seams (front fender/door, B-pillar, rear door/bedside)
    for (const sx of [1.24, 0.01, -0.92]) {
      const seg = sx >= ST[2][0] ? [ST[1], ST[2]] : (sx >= ST[3][0] ? [ST[2], ST[3]] : [ST[3], ST[4]]);
      const u = Math.max(0, Math.min(1, (sx - seg[0][0]) / (seg[1][0] - seg[0][0])));
      const zMid = ((seg[0][3] + seg[0][5]) * .5) + (((seg[1][3] + seg[1][5]) * .5) - ((seg[0][3] + seg[0][5]) * .5)) * u;
      const seam = new THREE.Mesh(new THREE.BoxGeometry(.007, .64, .008), seamMat);
      seam.position.set(sx, .83, sgn * (zMid + .005));
      seam.rotation.x = sgn * -.08;
      g.add(seam);
    }
    // Tesla Autopilot / FSD front fender repeater camera pod
    const camPod = new THREE.Mesh(new THREE.BoxGeometry(.15, .05, .04), trimMat);
    camPod.position.set(1.36, 1.02, sgn * 1.015); g.add(camPod);
  }

  // --- 4. RECESSED 18-SLAT TRANSVERSE VAULT TONNEAU COVER & UPPER TAILGATE TRIM CAP ---
  const tonneauQuads = [[sailDrop(4, -1), sailDrop(4, 1), sailDrop(3, 1), sailDrop(3, -1)]];
  g.add(new THREE.Mesh(makeFacetGeoLocal(tonneauQuads), tonneauMat));
  const hdr = new THREE.Mesh(new THREE.BoxGeometry(.08, .06, 1.44), trimMat);
  hdr.position.set(-.78, 1.61, 0); g.add(hdr);
  // Sleek matte-black upper tailgate lip cap (matches or_04.jpg!)
  const tgCap = new THREE.Mesh(new THREE.BoxGeometry(.12, .055, 1.96), trimMat);
  tgCap.position.set(-2.80, 1.225, 0); g.add(tgCap);

  // --- 5. SCULPTED 3-FACET TRAPEZOIDAL FRONT BUMPER, BUMPER-MOUNTED REAR PLATE & TRAPEZOIDAL FLARES ---
  // Flush seamless 3-facet trapezoidal matte-black front bumper (wk_07.jpg!)
  const fBumpCtr = new THREE.Mesh(new THREE.BoxGeometry(.22, .24, 1.24), trimMat);
  fBumpCtr.position.set(2.76, .49, 0); g.add(fBumpCtr);
  for (const sgn of [-1, 1]) {
    const fCheek = new THREE.Mesh(new THREE.BoxGeometry(.20, .24, .44), trimMat);
    fCheek.position.set(2.69, .49, sgn * .74);
    fCheek.rotation.y = -sgn * .34;
    g.add(fCheek);
  }
  const fIntake = new THREE.Mesh(new THREE.BoxGeometry(.05, .10, 1.12), rubberMat);
  fIntake.position.set(2.86, .47, 0); g.add(fIntake);
  // Tiny front bumper parking camera lens
  const fCam = new THREE.Mesh(new THREE.CylinderGeometry(.016, .016, .03, 8), rubberMat);
  fCam.rotation.z = Math.PI / 2; fCam.position.set(2.885, .56, 0); g.add(fCam);
  const fSkid = new THREE.Mesh(new THREE.BoxGeometry(.36, .14, 1.56), trimMat);
  fSkid.position.set(2.58, .35, 0); fSkid.rotation.z = -.45; g.add(fSkid);
  for (const tz of [-.48, .48]) {
    const hook = new THREE.Mesh(new THREE.BoxGeometry(.14, .055, .085), trimMat);
    hook.position.set(2.86, .43, tz); g.add(hook);
  }

  // Rear matte-black stepped bumper with REAL PRODUCTION BUMPER-RECESSED TEXAS CYBRTRK PLATE + Lower Red Reflectors (or_04.jpg!)
  const rBump = new THREE.Mesh(new THREE.BoxGeometry(.24, .30, 1.98), trimMat);
  rBump.position.set(-2.79, .49, 0); g.add(rBump);
  const rSkid = new THREE.Mesh(new THREE.BoxGeometry(.26, .14, 1.70), trimMat);
  rSkid.position.set(-2.66, .35, 0); rSkid.rotation.z = .38; g.add(rSkid);
  // License plate recessed cleanly DOWN IN THE REAR BUMPER (leaving the stainless tailgate 100% clean & monolithic!)
  const platePocket = new THREE.Mesh(new THREE.BoxGeometry(.04, .21, .42), rubberMat);
  platePocket.position.set(-2.90, .50, 0); g.add(platePocket);
  const plateMesh = new THREE.Mesh(new THREE.PlaneGeometry(.34, .17), new THREE.MeshBasicMaterial({ map: assets.plateTex }));
  plateMesh.position.set(-2.922, .50, 0); plateMesh.rotation.y = -Math.PI / 2; g.add(plateMesh);
  // Crisp red lower-bumper DOT reflector strips flanking the rear plate (or_04.jpg!)
  const reflMat = new THREE.MeshBasicMaterial({ color: 0xcc1c1c });
  for (const sgn of [-1, 1]) {
    const refl = new THREE.Mesh(new THREE.BoxGeometry(.02, .035, .28), reflMat);
    refl.position.set(-2.915, .56, sgn * .72); g.add(refl);
  }
  // Tiny centered backup camera bezel tucked right under rear taillight bar
  const rCam = new THREE.Mesh(new THREE.BoxGeometry(.04, .038, .11), trimMat);
  rCam.position.set(-2.84, 1.15, 0); g.add(rCam);

  // Full-length matte-black rocker cladding + 3-segment mitered trapezoidal wheel-arch flares + dark recessed wheel wells!
  for (const sgn of [-1, 1]) {
    const cz = sgn * 1.00;
    const midSill = new THREE.Mesh(new THREE.BoxGeometry(2.44, .16, .12), trimMat);
    midSill.position.set(0.03, .44, cz); g.add(midSill);
    const fSill = new THREE.Mesh(new THREE.BoxGeometry(.44, .16, .12), trimMat);
    fSill.position.set(2.58, .46, cz); g.add(fSill);
    const rSill = new THREE.Mesh(new THREE.BoxGeometry(.52, .16, .12), trimMat);
    rSill.position.set(-2.54, .46, cz); g.add(rSill);
    for (const [wx, isFront] of [[1.84, true], [-1.78, false]]) {
      const tub = new THREE.Mesh(new THREE.BoxGeometry(1.14, .56, .34), rubberMat);
      tub.position.set(wx, .64, sgn * .83); g.add(tub);
      const topBar = new THREE.Mesh(new THREE.BoxGeometry(.64, .12, .15), trimMat);
      topBar.position.set(wx, .97, cz + sgn * .02); g.add(topBar);
      const legF = new THREE.Mesh(new THREE.BoxGeometry(.56, .12, .15), trimMat);
      legF.position.set(wx + .44, .74, cz + sgn * .02); legF.rotation.z = -1.04; g.add(legF);
      const legR = new THREE.Mesh(new THREE.BoxGeometry(.56, .12, .15), trimMat);
      legR.position.set(wx - .44, .74, cz + sgn * .02); legR.rotation.z = 1.04; g.add(legR);
      const mk = new THREE.Mesh(
        new THREE.BoxGeometry(.09, .028, .02),
        new THREE.MeshBasicMaterial({ color: isFront ? 0xffa012 : 0xff2828 })
      );
      mk.position.set(wx + (isFront ? .46 : -.46), .80, cz + sgn * .10); g.add(mk);
    }
  }

  // --- 6. TRUE 3-SEGMENT PRODUCTION DRL LIGHTBAR, RECESSED HEADLIGHTS & DYNAMIC BRAKE/REVERSE REAR BAR ---
  // Razor-thin 3-segment trapezoidal crisp white LED DRL blade (flat center + swept-back outer corner wings, or_10.jpg!)
  const drlMat = new THREE.MeshBasicMaterial({ color: 0xe2f3fa });
  const drlCtr = new THREE.Mesh(new THREE.BoxGeometry(.038, .038, 1.18), drlMat);
  drlCtr.position.set(2.845, .982, 0); g.add(drlCtr);
  for (const sgn of [-1, 1]) {
    const drlWing = new THREE.Mesh(new THREE.BoxGeometry(.038, .038, .40), drlMat);
    drlWing.position.set(2.775, .992, sgn * .77);
    drlWing.rotation.set(sgn * .04, -sgn * .34, 0);
    g.add(drlWing);
  }
  // Recessed lower-bumper corner projector headlight pods tucked cleanly flush on the bumper/nose chamfer!
  const hlMat = new THREE.MeshBasicMaterial({ color: 0xe0f5ff });
  for (const sgn of [-1, 1]) {
    const hlSlot = new THREE.Mesh(new THREE.BoxGeometry(.05, .058, .36), rubberMat);
    hlSlot.position.set(2.785, .625, sgn * .73);
    hlSlot.rotation.y = -sgn * .34;
    g.add(hlSlot);
    const hlPod = new THREE.Mesh(new THREE.BoxGeometry(.038, .034, .28), hlMat);
    hlPod.position.set(2.802, .625, sgn * .73);
    hlPod.rotation.y = -sgn * .34;
    g.add(hlPod);
  }
  // Full-width recessed red LED rear taillight bar + dynamic CHMSL brake bar + dynamic white reverse lights!
  const rearBarMat = new THREE.MeshBasicMaterial({ color: 0xff2222 });
  const chmslMat = new THREE.MeshBasicMaterial({ color: 0x551212 });
  const revMat = new THREE.MeshBasicMaterial({ color: 0x1e242c });
  const rRecess = new THREE.Mesh(new THREE.BoxGeometry(.05, .078, 1.94), rubberMat);
  rRecess.position.set(-2.835, 1.195, 0); g.add(rRecess);
  const rBar = new THREE.Mesh(new THREE.BoxGeometry(.042, .042, 1.90), rearBarMat);
  rBar.position.set(-2.856, 1.202, 0); g.add(rBar);
  // Twin white LED reverse light segments tucked just below the red taillight bar (light up cleanly when reversing!)
  for (const sgn of [-1, 1]) {
    const rev = new THREE.Mesh(new THREE.BoxGeometry(.042, .026, .28), revMat);
    rev.position.set(-2.858, 1.168, sgn * .64); g.add(rev);
  }
  // Hairline vertical stainless tailgate panel cut-seams
  for (const sgn of [-1, 1]) {
    const tgSeam = new THREE.Mesh(new THREE.BoxGeometry(.01, .64, .008), seamMat);
    tgSeam.position.set(-2.825, .89, sgn * .91); g.add(tgSeam);
  }
  // Center high-mount LED brake strip at top of rear roof header
  const chmsl = new THREE.Mesh(new THREE.BoxGeometry(.04, .032, .52), chmslMat);
  chmsl.position.set(-.80, 1.635, 0); g.add(chmsl);

  // Subtle translucent headlight beams visible at dusk/night
  const beamMat = new THREE.MeshBasicMaterial({ color: 0xe0f7ff, transparent: true, opacity: .16, depthWrite: false, blending: THREE.AdditiveBlending });
  const headBeams = new THREE.Group();
  for (const cz of [-.66, .66]) {
    const cone = new THREE.Mesh(new THREE.ConeGeometry(1.4, 12, 10, 1, true), beamMat);
    cone.rotation.z = Math.PI / 2;
    cone.position.set(8.8, .66, cz);
    headBeams.add(cone);
  }
  headBeams.visible = false;
  g.add(headBeams);

  // --- 7. AUTHENTIC SHARP TRIANGULAR MATTE-BLACK CYBERTRUCK SIDE MIRRORS ---
  const mirShape = new THREE.Shape();
  mirShape.moveTo(0, 0); mirShape.lineTo(.24, -.04); mirShape.lineTo(.06, .13); mirShape.closePath();
  const mirGeo = new THREE.ExtrudeGeometry(mirShape, { depth: .08, bevelEnabled: false });
  for (const sgn of [-1, 1]) {
    const stalk = new THREE.Mesh(new THREE.BoxGeometry(.08, .04, .18), trimMat);
    stalk.position.set(1.26, 1.21, sgn * 1.03); g.add(stalk);
    const mir = new THREE.Mesh(mirGeo, trimMat);
    mir.position.set(1.18, 1.18, sgn > 0 ? 1.10 : -1.18);
    mir.rotation.y = sgn * -.28; g.add(mir);
  }

  // --- 8. SOFT FEATHERED RADIAL GROUND CONTACT SHADOW ---
  const shd = new THREE.Mesh(
    new THREE.PlaneGeometry(6.3, 2.75),
    new THREE.MeshBasicMaterial({ map: assets.shadowTex, transparent: true, opacity: .88, depthWrite: false })
  );
  shd.rotation.x = -Math.PI / 2; shd.position.y = .025; g.add(shd);

  // --- 9. SCULPTURAL 3D 20" 7-SPOKE CYBERTRUCK AERO WHEEL COVERS & 35" GOODYEAR TERRITORY RT TIRES (wk_03.jpg, wk_05.jpg!) ---
  const tireR = .445, tireW = .30;
  const treadGeo = new THREE.CylinderGeometry(tireR, tireR, tireW, 24, 1, true);
  treadGeo.rotateX(Math.PI / 2);
  const sideGeo = new THREE.CircleGeometry(tireR, 24);
  const wheelSideMat = new THREE.MeshStandardMaterial({ map: assets.wheelTex, roughness: .58, metalness: .28 });
  const rimInnerMat = new THREE.MeshStandardMaterial({ color: 0x16191e, roughness: .88, metalness: .15 });
  const bladeGeo = new THREE.BoxGeometry(.25, .048, .018);
  const lugGeo = new THREE.BoxGeometry(.075, .06, .022);
  const hubRingGeo = new THREE.TorusGeometry(.088, .016, 6, 7);
  const hubCapGeo = new THREE.CylinderGeometry(.072, .086, .026, 7);
  hubCapGeo.rotateX(Math.PI / 2);
  const wheels = [];
  for (const [wx, wz, isFront] of [[1.84, -.91, true], [1.84, .91, true], [-1.78, -.91, false], [-1.78, .91, false]]) {
    const piv = new THREE.Group();
    piv.position.set(wx, tireR, wz);
    const spin = new THREE.Group();
    const tread = new THREE.Mesh(treadGeo, rubberMat);
    tread.castShadow = true; spin.add(tread);
    const outZ = wz > 0 ? tireW / 2 + .002 : -tireW / 2 - .002;
    const zDir = wz > 0 ? 1 : -1;
    const outFace = new THREE.Mesh(sideGeo, wheelSideMat);
    outFace.position.z = outZ;
    if (wz < 0) outFace.rotation.y = Math.PI;
    spin.add(outFace);
    const inFace = new THREE.Mesh(sideGeo, rimInnerMat);
    inFace.position.z = -outZ;
    if (wz > 0) inFace.rotation.y = Math.PI;
    spin.add(inFace);
    // Physical 3D raised 7-spoke Cybertruck geometric aero cover blades + interlocking 35" sidewall shoulder lugs!
    for (let k = 0; k < 7; k++) {
      const a = (k / 7) * Math.PI * 2;
      const blade = new THREE.Mesh(bladeGeo, spoke3dMat);
      blade.position.set(Math.cos(a) * .20, Math.sin(a) * .20, outZ + zDir * .009);
      blade.rotation.z = a;
      spin.add(blade);
      const lug = new THREE.Mesh(lugGeo, rubberMat);
      lug.position.set(Math.cos(a) * .375, Math.sin(a) * .375, outZ + zDir * .008);
      lug.rotation.z = a;
      spin.add(lug);
    }
    // 3D raised recessed heptagonal Cybertruck center aero hub ring + boss!
    const hRing = new THREE.Mesh(hubRingGeo, spoke3dMat);
    hRing.position.z = outZ + zDir * .014; spin.add(hRing);
    const hCap = new THREE.Mesh(hubCapGeo, trimMat);
    hCap.position.z = outZ + zDir * .012; spin.add(hCap);
    piv.add(spin);
    g.add(piv);
    wheels.push({ piv, spin, isFront });
  }
  return withRefs
    ? { group: g, wheels, rearBarMat, chmslMat, revMat, headBeams, steerWheel, updateScreen }
    : g;
}

// 1:1 Cryogenic Liquid Oxygen (LOX) Semi Tanker Tractor-Trailer (Mack Anthem / Peterbilt Sleeper + Insulated Cryo Barrel!)
export function buildLoxSemiTruck(THREE, redMat, whiteMat, darkGlass, tireMat, steelMat) {
  const g = new THREE.Group();
  const a = getCyberAssets(THREE);

  // Heavy black steel ladder chassis frame rails + fifth-wheel hitch + mudflaps
  const frame = new THREE.Mesh(new THREE.BoxGeometry(15.2, .34, 1.15), a.trimMat);
  frame.position.set(1.2, .78, 0); g.add(frame);

  // Sculpted long-nose tractor hood with tapered fenders & vertical chrome grille (x = 6.3..8.75)
  const hood = new THREE.Mesh(new THREE.BoxGeometry(2.35, 1.34, 1.62), redMat);
  hood.position.set(7.52, 1.56, 0); hood.castShadow = true; g.add(hood);
  const hoodSlope = new THREE.Mesh(new THREE.BoxGeometry(2.3, .22, 1.52), redMat);
  hoodSlope.position.set(7.52, 2.26, 0); hoodSlope.rotation.z = -.06; g.add(hoodSlope);
  // Sculpted front wheel fenders + recessed dual square LED headlights + amber turn markers
  for (const sgn of [-1, 1]) {
    const fend = new THREE.Mesh(new THREE.BoxGeometry(1.78, .66, .46), redMat);
    fend.position.set(7.72, 1.24, sgn * .98); g.add(fend);
    const hl = new THREE.Mesh(new THREE.BoxGeometry(.08, .22, .34), a.whiteLedMat);
    hl.position.set(8.62, 1.18, sgn * .96); g.add(hl);
    const amb = new THREE.Mesh(new THREE.BoxGeometry(.06, .08, .28), a.amberMat);
    amb.position.set(8.62, 1.34, sgn * .96); g.add(amb);
  }
  // Iconic tall chrome semi grille with horizontal louvers + heavy chrome front bumper!
  const grille = new THREE.Mesh(new THREE.BoxGeometry(.12, 1.22, 1.36), a.chromeMat);
  grille.position.set(8.71, 1.56, 0); g.add(grille);
  for (let i = 0; i < 6; i++) {
    const bar = new THREE.Mesh(new THREE.BoxGeometry(.15, .04, 1.24), a.trimMat);
    bar.position.set(8.72, 1.12 + i * .17, 0); g.add(bar);
  }
  const fBump = new THREE.Mesh(new THREE.BoxGeometry(.26, .42, 2.48), a.chromeMat);
  fBump.position.set(8.78, .68, 0); g.add(fBump);

  // Day-cab + mid-roof sleeper cabin (x = 4.1..6.45) with split raked windshield, chrome sun visor & roof air fairing!
  const cab = new THREE.Mesh(new THREE.BoxGeometry(2.42, 2.18, 2.38), redMat);
  cab.position.set(5.26, 2.08, 0); cab.castShadow = true; g.add(cab);
  const roofCap = new THREE.Mesh(new THREE.BoxGeometry(2.26, .58, 2.28), redMat);
  roofCap.position.set(5.16, 3.38, 0); g.add(roofCap);
  // Sloped windshield + side cab windows + chrome sun visor + 5 amber DOT cab clearance roof lights
  const wind = new THREE.Mesh(new THREE.BoxGeometry(.10, .78, 2.16), a.autoGlass);
  wind.position.set(6.48, 2.66, 0); wind.rotation.z = .16; g.add(wind);
  const visor = new THREE.Mesh(new THREE.BoxGeometry(.34, .18, 2.36), a.chromeMat);
  visor.position.set(6.58, 3.12, 0); visor.rotation.z = -.24; g.add(visor);
  for (const lz of [-.75, -.38, 0, .38, .75]) {
    const cl = new THREE.Mesh(new THREE.BoxGeometry(.08, .07, .12), a.amberMat);
    cl.position.set(6.32, 3.66, lz); g.add(cl);
  }
  for (const sgn of [-1, 1]) {
    const sWin = new THREE.Mesh(new THREE.BoxGeometry(1.06, .66, .06), a.autoGlass);
    sWin.position.set(5.78, 2.66, sgn * 1.18); g.add(sWin);
    // Twin vertical chrome exhaust smokestacks behind cab!
    const stack = new THREE.Mesh(new THREE.CylinderGeometry(.09, .09, 2.85, 10), a.chromeMat);
    stack.position.set(4.12, 2.55, sgn * 1.24); g.add(stack);
    // Cylindrical chrome saddle diesel fuel tanks + diamond-plate cab entry steps!
    const fuel = new THREE.Mesh(new THREE.CylinderGeometry(.32, .32, 1.85, 12), a.chromeMat);
    fuel.rotation.z = Math.PI / 2; fuel.position.set(5.38, .76, sgn * 1.06); g.add(fuel);
    // Tall chrome West Coast truck side mirrors on brackets!
    const mArm = new THREE.Mesh(new THREE.BoxGeometry(.05, .05, .36), a.chromeMat);
    mArm.position.set(6.22, 2.58, sgn * 1.36); g.add(mArm);
    const mPan = new THREE.Mesh(new THREE.BoxGeometry(.08, .48, .22), a.chromeMat);
    mPan.position.set(6.22, 2.52, sgn * 1.54); g.add(mPan);
  }

  // Vacuum-insulated 11.8 m Cryogenic LOX Tanker Barrel with hemispherical end domes, rib rings & rear valve cabinet!
  const tankGeo = new THREE.CylinderGeometry(1.16, 1.16, 10.6, 20);
  tankGeo.rotateZ(Math.PI / 2);
  const trailer = new THREE.Mesh(tankGeo, whiteMat);
  trailer.position.set(-1.3, 2.38, 0); trailer.castShadow = true; g.add(trailer);
  for (const dx of [-6.6, 4.0]) {
    const dome = new THREE.Mesh(new THREE.SphereGeometry(1.16, 18, 12), whiteMat);
    dome.scale.set(.52, 1, 1); dome.position.set(dx, 2.38, 0); g.add(dome);
  }
  // Structural brushed stainless steel circumferential stiffening rings along cryo barrel
  for (const rx of [-5.6, -3.4, -1.2, 1.0, 3.1]) {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(1.175, .04, 8, 22), a.chromeMat);
    ring.rotation.y = Math.PI / 2; ring.position.set(rx, 2.38, 0); g.add(ring);
  }
  // Official LIQUID OXYGEN / UN 1073 Placard side panels on both sides of the cryo trailer!
  const placMat = new THREE.MeshStandardMaterial({ map: a.loxPlacardTex, roughness: .45, metalness: .15 });
  for (const sgn of [-1, 1]) {
    const plac = new THREE.Mesh(new THREE.PlaneGeometry(5.6, 1.15), placMat);
    plac.position.set(-1.2, 2.32, sgn * 1.185);
    if (sgn < 0) plac.rotation.y = Math.PI;
    g.add(plac);
  }
  // Cryogenic piping cabinet + DOT rear underride bumper + red LED taillights at back of trailer
  const valveBox = new THREE.Mesh(new THREE.BoxGeometry(1.2, 1.15, 2.12), a.chromeMat);
  valveBox.position.set(-6.95, 1.55, 0); g.add(valveBox);
  const rBump = new THREE.Mesh(new THREE.BoxGeometry(.18, .28, 2.34), a.trimMat);
  rBump.position.set(-7.52, .68, 0); g.add(rBump);
  for (const tz of [-.86, .86]) {
    const tl = new THREE.Mesh(new THREE.BoxGeometry(.06, .16, .34), a.redLedMat);
    tl.position.set(-7.58, 1.15, tz); g.add(tl);
  }
  // Heavy-duty tandem rear landing gear legs under front of trailer
  for (const lz of [-.78, .78]) {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(.16, 1.2, .16), a.trimMat);
    leg.position.set(2.4, .95, lz); g.add(leg);
  }

  // 10 Chrome Alcoa Heavy-Duty Semi Wheels (steer axle + tandem tractor drive + tandem trailer axles!)
  const wPos = [];
  for (const wx of [-6.0, -4.65, 3.65, 4.95, 7.65]) for (const wz of [-1.14, 1.14]) wPos.push([wx, wz]);
  addDetailedWheels(THREE, g, wPos, .52, .36, a.semiWheelTex, a.rubberMat);

  // Soft ground contact shadow under full 16.5 m rig
  const shd = new THREE.Mesh(
    new THREE.PlaneGeometry(17.6, 3.4),
    new THREE.MeshBasicMaterial({ map: a.shadowTex, transparent: true, opacity: .82, depthWrite: false })
  );
  shd.rotation.x = -Math.PI / 2; shd.position.set(.6, .025, 0); g.add(shd);
  return g;
}

// 1:1 2024-2025 Ford F-150 SuperCrew 5.5' Box (5.89 m L x 2.03 m W x 1.96 m H, 3.69 m wheelbase!)
// Grounded in 2025 F-150 walkaround frames: 3-slat matte-black grille + Ford Blue Oval, amber-bisected stacked LED headlights,
// iconic step-down front window beltline, twin-arm tow mirrors, F-150 fender vents, 4x4 bedside decals, stamped F-150 tailgate,
// recessed spray-in bedliner w/ wheel humps, 18" dark multi-spoke alloys on 33" tires, + optional SpaceX work-truck package!
export function buildCrewPickup(THREE, whiteMat, darkGlass, tireMat, isWorkTruck = true) {
  const g = new THREE.Group();
  const a = getCyberAssets(THREE);

  // --- 1. LOWER BODY, SCULPTED POWER-DOME HOOD & RECESSED 5.5' PICKUP BED ---
  // Exact 1:1 envelope: front bumper +2.94 to rear bumper -2.95 (5.89 m L), width 2.03 m (z = ±1.015), roof crown y = 1.96 m
  const frontBody = new THREE.Mesh(new THREE.BoxGeometry(3.89, .94, 2.02), whiteMat);
  frontBody.position.set(.905, .91, 0); frontBody.castShadow = true; frontBody.receiveShadow = true; g.add(frontBody);

  // Sculpted tapered power-dome F-150 hood + dark recessed wiper cowl deck
  const hoodDeck = new THREE.Mesh(new THREE.BoxGeometry(1.49, .10, 1.90), whiteMat);
  hoodDeck.position.set(2.085, 1.40, 0); hoodDeck.rotation.z = -.035; hoodDeck.castShadow = true; g.add(hoodDeck);
  const hoodDome = new THREE.Mesh(new THREE.BoxGeometry(1.38, .055, 1.18), whiteMat);
  hoodDome.position.set(2.07, 1.445, 0); hoodDome.rotation.z = -.035; g.add(hoodDome);
  const cowlDeck = new THREE.Mesh(new THREE.BoxGeometry(.16, .04, 1.92), a.trimMat);
  cowlDeck.position.set(1.31, 1.39, 0); g.add(cowlDeck);
  // Twin matte-black parked windshield wiper blades on cowl
  for (const wz of [-.42, .28]) {
    const wiper = new THREE.Mesh(new THREE.BoxGeometry(.035, .025, .64), a.trimMat);
    wiper.position.set(1.27, 1.418, wz); wiper.rotation.y = .08; g.add(wiper);
  }

  // Dark ladder-frame underbody chassis rail (visible subtly through the 4 cm cab-to-bed body gap!)
  const chassisRail = new THREE.Mesh(new THREE.BoxGeometry(5.20, .14, 1.42), a.rubberMat);
  chassisRail.position.set(0, .46, 0); g.add(chassisRail);

  // Recessed 5.5' Open Pickup Cargo Bed (x = -1.08..-2.85, dark spray-in bedliner floor, inner walls & wheel humps!)
  const bedFloor = new THREE.Mesh(new THREE.BoxGeometry(1.72, .14, 1.72), a.rubberMat);
  bedFloor.position.set(-1.965, .78, 0); g.add(bedFloor);
  const bedFrontWall = new THREE.Mesh(new THREE.BoxGeometry(.08, .62, 1.72), a.rubberMat);
  bedFrontWall.position.set(-1.12, 1.07, 0); g.add(bedFrontWall);
  for (const sgn of [-1, 1]) {
    // Outer body-colored bedside wall (outer face strictly at z = ±1.010)
    const bWall = new THREE.Mesh(new THREE.BoxGeometry(1.77, .94, .15), whiteMat);
    bWall.position.set(-1.965, .91, sgn * .935); bWall.castShadow = true; bWall.receiveShadow = true; g.add(bWall);
    // Dark spray-in bedliner inner side wall + sculpted rear wheel-well bedliner hump (centered over rear axle x = -1.85!)
    const bLiner = new THREE.Mesh(new THREE.BoxGeometry(1.66, .54, .016), a.rubberMat);
    bLiner.position.set(-1.96, 1.08, sgn * .856); g.add(bLiner);
    const bHump = new THREE.Mesh(new THREE.BoxGeometry(.86, .22, .26), a.rubberMat);
    bHump.position.set(-1.85, .94, sgn * .72); g.add(bHump);
    // Matte-black protective bed-rail top cap
    const bCap = new THREE.Mesh(new THREE.BoxGeometry(1.78, .038, .165), a.trimMat);
    bCap.position.set(-1.965, 1.396, sgn * .935); g.add(bCap);
  }
  // Sculpted Rear Tailgate (outer face at x = -2.85) + matte-black tailgate top lip cap
  const tailgate = new THREE.Mesh(new THREE.BoxGeometry(.12, .78, 2.02), whiteMat);
  tailgate.position.set(-2.79, .99, 0); tailgate.castShadow = true; g.add(tailgate);
  const tgLiner = new THREE.Mesh(new THREE.BoxGeometry(.02, .56, 1.72), a.rubberMat);
  tgLiner.position.set(-2.725, 1.08, 0); g.add(tgLiner);
  const tgCap = new THREE.Mesh(new THREE.BoxGeometry(.135, .038, 2.02), a.trimMat);
  tgCap.position.set(-2.79, 1.396, 0); g.add(tgCap);

  // --- 2. SUPERCREW CAB GREENHOUSE & ICONIC F-150 STEP-DOWN FRONT WINDOW BELTLINE ---
  // Coplanar tapered cab shell (y = 1.38..1.96 exact roof crown, tumblehome from z = ±1.010 to ±0.850)
  const cabPt = (x, y, sgn, off = 0) => {
    const t = Math.max(0, Math.min(1, (y - 1.38) / .58));
    return [x, y, sgn * (1.010 - .160 * t + off)];
  };
  const pushSideQ = (arr, pA, pB, pC, pD, sgn) => {
    if (sgn > 0) arr.push([pA, pB, pC, pD]);
    else arr.push([pB, pA, pD, pC]);
  };
  const cabQuads = [
    // Flat crowned cab roof (strictly y = 1.96 m!)
    [[-1.04, 1.96, -.850], [-1.04, 1.96, .850], [.72, 1.96, .850], [.72, 1.96, -.850]],
    // Raked A-pillar windshield frame (front cowl x = 1.28 -> roof header x = 0.72)
    [[.72, 1.96, -.850], [.72, 1.96, .850], [1.28, 1.38, 1.010], [1.28, 1.38, -1.010]],
    // Vertical rear cab bulkhead wall (x = -1.04)
    [[-1.04, 1.96, .850], [-1.04, 1.96, -.850], [-1.04, 1.38, -1.010], [-1.04, 1.38, 1.010]],
  ];
  for (const sgn of [-1, 1]) {
    pushSideQ(
      cabQuads,
      cabPt(-1.04, 1.38, sgn),
      cabPt(1.28, 1.38, sgn),
      cabPt(.72, 1.96, sgn),
      cabPt(-1.04, 1.96, sgn),
      sgn
    );
  }
  const cabMesh = new THREE.Mesh(makeFacetGeo(THREE, cabQuads), whiteMat);
  cabMesh.castShadow = true; cabMesh.receiveShadow = true; g.add(cabMesh);

  // Tinted Automotive Glass Greenhouse: raked windshield, rear cab slider & iconic STEP-DOWN front door windows!
  const glassQuads = [
    // Raked front windshield (uniformly +12 mm proud along outward windshield normal, parallel to A-pillars!)
    [[.762, 1.934, -.800], [.762, 1.934, .800], [1.255, 1.423, .935], [1.255, 1.423, -.935]],
    // Rear cab window
    [[-1.048, 1.88, .77], [-1.048, 1.88, -.77], [-1.048, 1.44, -.86], [-1.048, 1.44, .86]],
  ];
  const pillarQuads = [];
  for (const sgn of [-1, 1]) {
    // Upper front door window (x = +0.05..+1.19, y = 1.39..1.89)
    pushSideQ(
      glassQuads,
      cabPt(.05, 1.39, sgn, .009),
      cabPt(1.19, 1.39, sgn, .009),
      cabPt(.71, 1.89, sgn, .009),
      cabPt(.05, 1.89, sgn, .009),
      sgn
    );
    // Iconic F-150 Step-Down Front Window Dip (dips cleanly from y = 1.39 down to y = 1.29 near the mirror!)
    pushSideQ(
      glassQuads,
      cabPt(.80, 1.29, sgn, .009),
      cabPt(1.16, 1.29, sgn, .009),
      cabPt(1.19, 1.39, sgn, .009),
      cabPt(.68, 1.39, sgn, .009),
      sgn
    );
    // Rear SuperCrew door window (horizontal beltline at y = 1.39)
    pushSideQ(
      glassQuads,
      cabPt(-.94, 1.39, sgn, .009),
      cabPt(-.05, 1.39, sgn, .009),
      cabPt(-.05, 1.89, sgn, .009),
      cabPt(-.94, 1.89, sgn, .009),
      sgn
    );
    // Matte-black structural B-pillar divider + stepped black window beltline weatherstrip molding!
    pushSideQ(
      pillarQuads,
      cabPt(-.05, 1.38, sgn, .011),
      cabPt(.05, 1.38, sgn, .011),
      cabPt(.05, 1.90, sgn, .011),
      cabPt(-.05, 1.90, sgn, .011),
      sgn
    );
    // Stepped black rubber beltline trim: rear-to-mid horizontal + diagonal F-150 dip + low front mirror sill!
    pushSideQ(
      pillarQuads,
      cabPt(-.95, 1.375, sgn, .012),
      cabPt(.68, 1.375, sgn, .012),
      cabPt(.68, 1.402, sgn, .012),
      cabPt(-.95, 1.402, sgn, .012),
      sgn
    );
    pushSideQ(
      pillarQuads,
      cabPt(.79, 1.275, sgn, .012),
      cabPt(.82, 1.275, sgn, .012),
      cabPt(.70, 1.395, sgn, .012),
      cabPt(.67, 1.395, sgn, .012),
      sgn
    );
    pushSideQ(
      pillarQuads,
      cabPt(.79, 1.275, sgn, .012),
      cabPt(1.17, 1.275, sgn, .012),
      cabPt(1.17, 1.300, sgn, .012),
      cabPt(.79, 1.300, sgn, .012),
      sgn
    );
  }
  g.add(new THREE.Mesh(makeFacetGeo(THREE, glassQuads), a.autoGlass));
  g.add(new THREE.Mesh(makeFacetGeo(THREE, pillarQuads), a.trimMat));

  // Rear cab vertical sliding-window mullions + Center High-Mount Stop Lamp (CHMSL) + black roof shark-fin antenna
  for (const mz of [-.24, .24]) {
    const mull = new THREE.Mesh(new THREE.BoxGeometry(.016, .44, .022), a.trimMat);
    mull.position.set(-1.052, 1.66, mz); g.add(mull);
  }
  const chmsl = new THREE.Mesh(new THREE.BoxGeometry(.03, .048, .28), a.redLedMat);
  chmsl.position.set(-1.048, 1.925, 0); g.add(chmsl);
  const sharkFin = new THREE.Mesh(new THREE.BoxGeometry(.16, .042, .055), a.trimMat);
  sharkFin.position.set(-.82, 1.98, 0); sharkFin.rotation.z = .18; g.add(sharkFin);

  // --- 3. SIDE DETAILS: TWIN-ARM TOW MIRRORS, BODY-MATCHED HANDLES, RUNNING BOARDS, WHEEL ARCHES & SIDE BADGES ---
  for (const sgn of [-1, 1]) {
    // Twin-Arm F-150 Tow Mirrors tucked cleanly into the step-down window corner + amber LED side marker strip!
    const mirSail = new THREE.Mesh(new THREE.BoxGeometry(.16, .16, .03), a.trimMat);
    mirSail.position.set(1.07, 1.35, sgn * 1.015); g.add(mirSail);
    for (const ay of [1.43, 1.31]) {
      const arm = new THREE.Mesh(new THREE.BoxGeometry(.045, .028, .24), a.trimMat);
      arm.position.set(1.04, ay, sgn * 1.13); g.add(arm);
    }
    const mirHead = new THREE.Mesh(new THREE.BoxGeometry(.10, .27, .17), a.trimMat);
    mirHead.position.set(1.03, 1.38, sgn * 1.27); g.add(mirHead);
    const mirAmber = new THREE.Mesh(new THREE.BoxGeometry(.02, .042, .145), a.f150AmberMat);
    mirAmber.position.set(1.084, 1.38, sgn * 1.27); g.add(mirAmber);

    // Body-matched SuperCrew door handles with dark recessed finger-pull pockets
    for (const hx of [.16, -.84]) {
      const pocket = new THREE.Mesh(new THREE.BoxGeometry(.16, .062, .012), a.trimMat);
      pocket.position.set(hx, 1.18, sgn * 1.011); g.add(pocket);
      const hdl = new THREE.Mesh(new THREE.BoxGeometry(.185, .042, .034), whiteMat);
      hdl.position.set(hx, 1.18, sgn * 1.022); g.add(hdl);
    }

    // Crisp hairline vertical door panel seams (front door edge + B-pillar door seam)
    for (const sx of [1.15, .01]) {
      const seam = new THREE.Mesh(new THREE.BoxGeometry(.008, .88, .008), a.trimMat);
      seam.position.set(sx, .90, sgn * 1.011); g.add(seam);
    }

    // Matte-black full-length step running boards beneath both crew doors + under-frame brackets
    const board = new THREE.Mesh(new THREE.BoxGeometry(2.18, .062, .18), a.trimMat);
    board.position.set(.09, .37, sgn * 1.05); g.add(board);
    for (const bx of [.86, -.68]) {
      const brk = new THREE.Mesh(new THREE.BoxGeometry(.08, .12, .26), a.rubberMat);
      brk.position.set(bx, .41, sgn * .92); g.add(brk);
    }

    // Dark recessed wheel-well liners + sculpted 3-segment matte-black wheel-arch moldings (z = ±1.015 exact!)
    for (const wx of [1.84, -1.85]) {
      const tub = new THREE.Mesh(new THREE.BoxGeometry(.98, .50, .32), a.rubberMat);
      tub.position.set(wx, .62, sgn * .85); g.add(tub);
      const archTop = new THREE.Mesh(new THREE.BoxGeometry(.58, .075, .055), a.trimMat);
      archTop.position.set(wx, .96, sgn * 1.005); g.add(archTop);
      const archF = new THREE.Mesh(new THREE.BoxGeometry(.44, .075, .055), a.trimMat);
      archF.position.set(wx + .39, .77, sgn * 1.005); archF.rotation.z = -1.04; g.add(archF);
      const archR = new THREE.Mesh(new THREE.BoxGeometry(.44, .075, .055), a.trimMat);
      archR.position.set(wx - .39, .77, sgn * 1.005); archR.rotation.z = 1.04; g.add(archR);
    }

    // Embossed matte-black F-150 front fender vent badge ahead of front door (z = ±1.013)
    const fenderBadge = new THREE.Mesh(new THREE.PlaneGeometry(.24, .18), a.f150BadgeMat);
    fenderBadge.position.set(1.30, 1.19, sgn * 1.014);
    if (sgn < 0) fenderBadge.rotation.y = Math.PI;
    g.add(fenderBadge);

    // Bold red/charcoal 4x4 rear pickup bedside off-road decal ahead of taillights
    const fx4Decal = new THREE.Mesh(new THREE.PlaneGeometry(.42, .14), a.fx4Mat);
    fx4Decal.position.set(-2.40, 1.19, sgn * 1.014);
    if (sgn < 0) fx4Decal.rotation.y = Math.PI;
    g.add(fx4Decal);

    // SpaceX Crew Fleet Front Door Logo (ONLY when isWorkTruck === true!)
    if (isWorkTruck) {
      const sxLogo = new THREE.Mesh(new THREE.PlaneGeometry(.62, .155), a.spacexDoorMat);
      sxLogo.position.set(.58, 1.00, sgn * 1.014);
      if (sgn < 0) sxLogo.rotation.y = Math.PI;
      g.add(sxLogo);
    }
  }

  // --- 4. WORK-TRUCK PACKAGE (MATTE-BLACK STEEL HEADACHE RACK + ROOF AMBER STROBE LIGHTBAR) ---
  if (isWorkTruck) {
    for (const rz of [-.86, .86]) {
      const post = new THREE.Mesh(new THREE.BoxGeometry(.065, .66, .065), a.trimMat);
      post.position.set(-1.08, 1.71, rz); g.add(post);
    }
    const rackTop = new THREE.Mesh(new THREE.BoxGeometry(.065, .065, 1.78), a.trimMat);
    rackTop.position.set(-1.08, 2.03, 0); g.add(rackTop);
    // Horizontal steel window-guard louver bars protecting rear cab glass
    for (const ry of [1.56, 1.72, 1.88]) {
      const bar = new THREE.Mesh(new THREE.BoxGeometry(.035, .028, 1.68), a.trimMat);
      bar.position.set(-1.08, ry, 0); g.add(bar);
    }
    // Roof-mounted SpaceX low-profile amber safety strobe lightbar
    for (const lz of [-.42, .42]) {
      const foot = new THREE.Mesh(new THREE.BoxGeometry(.14, .035, .08), a.trimMat);
      foot.position.set(-.15, 1.975, lz); g.add(foot);
    }
    const strobe = new THREE.Mesh(new THREE.BoxGeometry(.17, .072, 1.04), a.f150AmberMat);
    strobe.position.set(-.15, 2.025, 0); g.add(strobe);
  }

  // --- 5. 2025 FORD F-150 FRONT FASCIA (3-SLAT GRILLE, FORD BLUE OVAL, AMBER-BISECTED LED HEADLIGHTS & TOW HOOKS) ---
  // Recessed black honeycomb grille mesh backing + matte-black perimeter surround
  const grilleMesh = new THREE.Mesh(new THREE.BoxGeometry(.045, .46, 1.44), a.rubberMat);
  grilleMesh.position.set(2.855, 1.105, 0); g.add(grilleMesh);
  for (const gy of [1.33, .88]) {
    const gTrimH = new THREE.Mesh(new THREE.BoxGeometry(.055, .035, 1.46), a.trimMat);
    gTrimH.position.set(2.865, gy, 0); g.add(gTrimH);
  }
  for (const gz of [-.715, .715]) {
    const gTrimV = new THREE.Mesh(new THREE.BoxGeometry(.055, .46, .035), a.trimMat);
    gTrimV.position.set(2.865, 1.105, gz); g.add(gTrimV);
  }
  // 3 crisp coast-to-coast horizontal matte-black F-150 grille slats
  for (const sy of [.99, 1.105, 1.22]) {
    const slat = new THREE.Mesh(new THREE.BoxGeometry(.042, .042, 1.42), a.trimMat);
    slat.position.set(2.875, sy, 0); g.add(slat);
  }
  // Center Ford Blue Oval Emblem slightly proud of front grille (+X)
  const frontOvalPlinth = new THREE.Mesh(new THREE.BoxGeometry(.024, .118, .265), a.trimMat);
  frontOvalPlinth.position.set(2.890, 1.105, 0); g.add(frontOvalPlinth);
  const frontOval = new THREE.Mesh(new THREE.PlaneGeometry(.26, .11), a.fordOvalMat);
  frontOval.position.set(2.905, 1.105, 0);
  frontOval.rotation.y = Math.PI / 2;
  g.add(frontOval);

  // Stacked vertical LED headlights bisected by horizontal amber LED turn-signal bar (0xff9f1c) + corner wrap!
  for (const sgn of [-1, 1]) {
    const hlBox = new THREE.Mesh(new THREE.BoxGeometry(.075, .46, .27), a.trimMat);
    hlBox.position.set(2.845, 1.105, sgn * .865); g.add(hlBox);
    const hlWrap = new THREE.Mesh(new THREE.BoxGeometry(.16, .42, .035), a.trimMat);
    hlWrap.position.set(2.79, 1.105, sgn * .995); g.add(hlWrap);
    // Upper & lower stacked white LED projector modules
    for (const hy of [1.215, .99]) {
      const led = new THREE.Mesh(new THREE.BoxGeometry(.032, .14, .195), a.whiteLedMat);
      led.position.set(2.878, hy, sgn * .855); g.add(led);
    }
    // Outer vertical white LED DRL blade
    const drlV = new THREE.Mesh(new THREE.BoxGeometry(.032, .41, .034), a.whiteLedMat);
    drlV.position.set(2.880, 1.105, sgn * .98); g.add(drlV);
    // Signature horizontal amber LED turn-signal bar bisecting stacked headlights + side corner amber wrap!
    const ambBar = new THREE.Mesh(new THREE.BoxGeometry(.038, .038, .275), a.f150AmberMat);
    ambBar.position.set(2.883, 1.105, sgn * .872); g.add(ambBar);
    const ambWrap = new THREE.Mesh(new THREE.BoxGeometry(.135, .038, .028), a.f150AmberMat);
    ambWrap.position.set(2.825, 1.105, sgn * 1.005); g.add(ambWrap);
  }

  // Sculpted Front Bumper (front face strictly at x = +2.94), recessed fog-light pockets & twin black recovery tow hooks!
  const fBumpUpper = new THREE.Mesh(new THREE.BoxGeometry(.20, .20, 2.02), whiteMat);
  fBumpUpper.position.set(2.84, .72, 0); fBumpUpper.castShadow = true; g.add(fBumpUpper);
  const fBumpLower = new THREE.Mesh(new THREE.BoxGeometry(.18, .16, 1.98), whiteMat);
  fBumpLower.position.set(2.83, .54, 0); g.add(fBumpLower);
  const fAirDam = new THREE.Mesh(new THREE.BoxGeometry(.14, .11, 1.84), a.trimMat);
  fAirDam.position.set(2.79, .415, 0); g.add(fAirDam);
  const fCenterIntake = new THREE.Mesh(new THREE.BoxGeometry(.035, .15, .82), a.rubberMat);
  fCenterIntake.position.set(2.926, .62, 0); g.add(fCenterIntake);
  for (const sgn of [-1, 1]) {
    // Recessed lower corner fog-light pocket + rectangular white LED fog lamp (flush within x = +2.94)
    const fogPocket = new THREE.Mesh(new THREE.BoxGeometry(.04, .145, .26), a.trimMat);
    fogPocket.position.set(2.918, .61, sgn * .76); g.add(fogPocket);
    const fogLed = new THREE.Mesh(new THREE.BoxGeometry(.016, .072, .135), a.whiteLedMat);
    fogLed.position.set(2.932, .61, sgn * .76); g.add(fogLed);
    // Twin black lower front recovery tow hooks (tips flush at x = +2.94)
    const towRecess = new THREE.Mesh(new THREE.BoxGeometry(.04, .08, .12), a.rubberMat);
    towRecess.position.set(2.91, .49, sgn * .43); g.add(towRecess);
    const towHook = new THREE.Mesh(new THREE.BoxGeometry(.12, .048, .085), a.trimMat);
    towHook.position.set(2.88, .49, sgn * .43); g.add(towHook);
  }

  // --- 6. REAR FASCIA: VERTICAL LED TAILLIGHTS, TAILGATE HANDLE, FORD BLUE OVAL, STAMPED F-150 & STEP BUMPER ---
  for (const sgn of [-1, 1]) {
    const tlBox = new THREE.Mesh(new THREE.BoxGeometry(.085, .44, .19), a.trimMat);
    tlBox.position.set(-2.835, 1.12, sgn * .915); g.add(tlBox);
    const tlRed = new THREE.Mesh(new THREE.BoxGeometry(.032, .40, .155), a.redLedMat);
    tlRed.position.set(-2.868, 1.12, sgn * .915); g.add(tlRed);
    const tlRev = new THREE.Mesh(new THREE.BoxGeometry(.035, .075, .105), a.whiteLedMat);
    tlRev.position.set(-2.872, 1.03, sgn * .91); g.add(tlRev);
  }
  // Matte-black tailgate latch handle + backup camera bezel
  const tgHandle = new THREE.Mesh(new THREE.BoxGeometry(.045, .082, .24), a.trimMat);
  tgHandle.position.set(-2.86, 1.24, 0); g.add(tgHandle);
  // Rear Ford Blue Oval Emblem right below tailgate latch handle (-X)
  const rearOval = new THREE.Mesh(new THREE.PlaneGeometry(.24, .10), a.fordOvalMat);
  rearOval.position.set(-2.858, 1.11, 0);
  rearOval.rotation.y = -Math.PI / 2;
  g.add(rearOval);
  // Wide-spaced stamped rear tailgate "F - 1 5 0" embossed nameplate across lower center
  const f150Tail = new THREE.Mesh(new THREE.PlaneGeometry(1.06, .20), a.f150TailMat);
  f150Tail.position.set(-2.858, .80, 0);
  f150Tail.rotation.y = -Math.PI / 2;
  g.add(f150Tail);

  // Sculpted Rear Step Bumper (rear face strictly at x = -2.95), center plate pocket & Class IV hitch receiver!
  const rBump = new THREE.Mesh(new THREE.BoxGeometry(.20, .20, 2.03), whiteMat);
  rBump.position.set(-2.85, .53, 0); rBump.castShadow = true; g.add(rBump);
  const rStepPad = new THREE.Mesh(new THREE.BoxGeometry(.16, .035, 1.98), a.trimMat);
  rStepPad.position.set(-2.86, .635, 0); g.add(rStepPad);
  const rPlatePocket = new THREE.Mesh(new THREE.BoxGeometry(.036, .16, .46), a.trimMat);
  rPlatePocket.position.set(-2.932, .53, 0); g.add(rPlatePocket);
  const rPlate = new THREE.Mesh(new THREE.PlaneGeometry(.32, .15), a.f150PlateMat);
  rPlate.position.set(-2.951, .53, 0); rPlate.rotation.y = -Math.PI / 2; g.add(rPlate);
  const hitch = new THREE.Mesh(new THREE.BoxGeometry(.14, .085, .11), a.trimMat);
  hitch.position.set(-2.88, .39, 0); g.add(hitch);

  // --- 7. 18" DARK MULTI-SPOKE ALLOY WHEELS ON 33" TIRES (r = 0.42 m, WHEELBASE 3.69 m) & GROUND SHADOW ---
  addDetailedWheels(THREE, g, [[1.84, -.865], [1.84, .865], [-1.85, -.865], [-1.85, .865]], .42, .29, a.darkAlloyTex, a.rubberMat);
  const shd = new THREE.Mesh(
    new THREE.PlaneGeometry(6.35, 2.68),
    new THREE.MeshBasicMaterial({ map: a.shadowTex, transparent: true, opacity: .82, depthWrite: false })
  );
  shd.rotation.x = -Math.PI / 2; shd.position.y = .025; g.add(shd);
  return g;
}

// 1:1 Multi-Axle Yellow Scheuerle SPMT carrying a gleaming 9 m Stainless Starship Barrel Ring along Highway 4!
export function buildSpmtTransporter(THREE, yellowMat, darkSteel, steelMat, tireMat) {
  const g = new THREE.Group();
  const a = getCyberAssets(THREE);
  // Heavy modular Scheuerle flatbed chassis deck + dark steel hydraulic wheel bogie subframes
  const deck = new THREE.Mesh(new THREE.BoxGeometry(11.6, .88, 9.4), yellowMat);
  deck.position.y = 1.38; deck.castShadow = true; g.add(deck);
  const sub = new THREE.Mesh(new THREE.BoxGeometry(10.8, .38, 8.6), darkSteel);
  sub.position.y = .82; g.add(sub);
  // Front Diesel Hydraulic Powerpack Unit (PPU) + radiator grille + flashing amber corner strobes
  const ppu = new THREE.Mesh(new THREE.BoxGeometry(1.75, 1.65, 3.6), yellowMat);
  ppu.position.set(6.55, 1.75, 0); g.add(ppu);
  const ppuGrille = new THREE.Mesh(new THREE.BoxGeometry(.10, 1.15, 2.8), a.trimMat);
  ppuGrille.position.set(7.44, 1.82, 0); g.add(ppuGrille);
  for (const [bx, bz] of [[5.8, -4.6], [5.8, 4.6], [-5.8, -4.6], [-5.8, 4.6]]) {
    const st = new THREE.Mesh(new THREE.CylinderGeometry(.11, .11, .22, 8), a.amberMat);
    st.position.set(bx, 1.92, bz); g.add(st);
  }
  // 24 articulated heavy industrial bogie tires with hydraulic suspension columns!
  const wPos = [];
  for (const wx of [-4.5, -2.7, -.9, .9, 2.7, 4.5]) for (const wz of [-4.3, -2.0, 2.0, 4.3]) {
    wPos.push([wx, wz]);
    const strut = new THREE.Mesh(new THREE.CylinderGeometry(.14, .14, .58, 8), darkSteel);
    strut.position.set(wx, .74, wz); g.add(strut);
  }
  addDetailedWheels(THREE, g, wPos, .44, .34, a.semiWheelTex, a.rubberMat);
  // Bolted steel transport ring stand + gussets + gleaming 9 m diameter stainless Starship barrel section!
  const cradle = new THREE.Mesh(new THREE.CylinderGeometry(4.65, 4.85, 1.15, 22), darkSteel);
  cradle.position.y = 2.40; g.add(cradle);
  const barrel = new THREE.Mesh(new THREE.CylinderGeometry(4.5, 4.5, 11.5, 26), steelMat);
  barrel.position.y = 8.72; barrel.castShadow = true; g.add(barrel);
  return g;
}

// 1:1 Rugged Boca Chica Beach 4x4 Off-Road SUV (Ford Bronco / Toyota 4Runner style: 4.78 m L x 1.96 m W x 1.88 m H)
export function buildBeachSuv(THREE, bodyMat) {
  const g = new THREE.Group();
  const a = getCyberAssets(THREE);
  // Sculpted boxy 4x4 lower hull + high-clearance wheel wells + matte-black off-road bumpers
  const body = new THREE.Mesh(new THREE.BoxGeometry(4.62, .84, 1.88), bodyMat);
  body.position.set(0, .94, 0); body.castShadow = true; g.add(body);
  const hood = new THREE.Mesh(new THREE.BoxGeometry(1.38, .12, 1.78), bodyMat);
  hood.position.set(1.56, 1.38, 0); g.add(hood);
  // Hardtop cabin + panoramic dark windows + roof expedition rack with sand recovery traction boards!
  const cab = new THREE.Mesh(new THREE.BoxGeometry(2.86, .74, 1.78), a.trimMat);
  cab.position.set(-.64, 1.70, 0); cab.castShadow = true; g.add(cab);
  const wind = new THREE.Mesh(new THREE.BoxGeometry(.08, .66, 1.66), a.autoGlass);
  wind.position.set(.82, 1.68, 0); wind.rotation.z = .26; g.add(wind);
  for (const sgn of [-1, 1]) {
    const win = new THREE.Mesh(new THREE.BoxGeometry(2.58, .50, .05), a.autoGlass);
    win.position.set(-.64, 1.70, sgn * .89); g.add(win);
    // Matte-black off-road fender flares + rock sliders + side mirrors
    const slider = new THREE.Mesh(new THREE.BoxGeometry(1.98, .10, .18), a.trimMat);
    slider.position.set(0, .48, sgn * .98); g.add(slider);
    for (const wx of [1.48, -1.42]) {
      const flare = new THREE.Mesh(new THREE.BoxGeometry(.96, .12, .16), a.trimMat);
      flare.position.set(wx, 1.00, sgn * .98); g.add(flare);
      const tub = new THREE.Mesh(new THREE.BoxGeometry(.94, .48, .28), a.rubberMat);
      tub.position.set(wx, .62, sgn * .82); g.add(tub);
    }
    const mir = new THREE.Mesh(new THREE.BoxGeometry(.14, .18, .22), a.trimMat);
    mir.position.set(.68, 1.44, sgn * 1.04); g.add(mir);
    // Roof rack side rails
    const rail = new THREE.Mesh(new THREE.BoxGeometry(2.35, .07, .07), a.trimMat);
    rail.position.set(-.66, 2.13, sgn * .74); g.add(rail);
  }
  // Orange Maxtrax off-road beach sand recovery boards strapped onto the roof rack!
  const maxtrax = new THREE.Mesh(new THREE.BoxGeometry(1.05, .05, .56), new THREE.MeshStandardMaterial({ color: 0xea580c, roughness: .7, metalness: .05 }));
  maxtrax.position.set(-.72, 2.15, 0); g.add(maxtrax);
  // Front off-road steel grille + round LED headlights + bull bar + rear tailgate full-size spare tire!
  const fGrille = new THREE.Mesh(new THREE.BoxGeometry(.08, .42, 1.56), a.trimMat);
  fGrille.position.set(2.33, 1.08, 0); g.add(fGrille);
  for (const sgn of [-1, 1]) {
    const hl = new THREE.Mesh(new THREE.CylinderGeometry(.12, .12, .06, 12), a.whiteLedMat);
    hl.rotation.z = Math.PI / 2; hl.position.set(2.36, 1.08, sgn * .64); g.add(hl);
    const tl = new THREE.Mesh(new THREE.BoxGeometry(.06, .34, .16), a.redLedMat);
    tl.position.set(-2.33, 1.08, sgn * .80); g.add(tl);
  }
  const fBump = new THREE.Mesh(new THREE.BoxGeometry(.22, .22, 1.94), a.trimMat);
  fBump.position.set(2.36, .62, 0); g.add(fBump);
  const rBump = new THREE.Mesh(new THREE.BoxGeometry(.20, .22, 1.94), a.trimMat);
  rBump.position.set(-2.35, .62, 0); g.add(rBump);
  // Tailgate-mounted full-size 33" off-road spare tire!
  const spTire = new THREE.Mesh(new THREE.CylinderGeometry(.42, .42, .28, 16), a.rubberMat);
  spTire.rotation.z = Math.PI / 2; spTire.position.set(-2.46, 1.18, 0); g.add(spTire);
  const spFace = new THREE.Mesh(new THREE.CircleGeometry(.42, 16), new THREE.MeshStandardMaterial({ map: a.darkAlloyTex, roughness: .52, metalness: .35 }));
  spFace.rotation.y = -Math.PI / 2; spFace.position.set(-2.605, 1.18, 0); g.add(spFace);

  addDetailedWheels(THREE, g, [[1.48, -.88], [1.48, .88], [-1.42, -.88], [-1.42, .88]], .43, .29, a.darkAlloyTex, a.rubberMat);
  const shd = new THREE.Mesh(
    new THREE.PlaneGeometry(5.4, 2.6),
    new THREE.MeshBasicMaterial({ map: a.shadowTex, transparent: true, opacity: .82, depthWrite: false })
  );
  shd.rotation.x = -Math.PI / 2; shd.position.y = .025; g.add(shd);
  return g;
}

// Legendary 2019 SpaceX STARHOPPER ("Water towers can fly!" — exact match to aerial photo 3271!)
// Upgraded: corrugated 301 stainless barrel rings, riveted dome weld seams, aft Raptor plumbing/COPV skirt,
// diagonal leg brace struts + hydraulic shock dampers, and crown parabolic telemetry antenna dishes!
export function buildStarhopper(THREE, steelMat, darkSteel, blackMat) {
  const g = new THREE.Group();
  const R = 4.5;

  const seamSteel = new THREE.MeshStandardMaterial({ color: 0x9aa4b0, roughness: 0.42, metalness: 0.78 });
  const copvMat = new THREE.MeshStandardMaterial({ color: 0x20252d, roughness: 0.56, metalness: 0.30 });
  const pistonMat = new THREE.MeshStandardMaterial({ color: 0xc2cbd4, roughness: 0.34, metalness: 0.86 });
  const dishWhiteMat = new THREE.MeshStandardMaterial({ color: 0xdce3ea, roughness: 0.48, metalness: 0.16 });
  const beaconMat = new THREE.MeshBasicMaterial({ color: 0xff2a2a });

  // Stubby gleaming 301 stainless-steel 11.2 m tank hull raised 4.6 m on 3 splayed landing legs
  const hull = new THREE.Mesh(new THREE.CylinderGeometry(R, R, 11.2, 28), steelMat);
  hull.position.y = 10.2; g.add(hull);

  // Heavy corrugated 301 stainless barrel rings & riveted horizontal/vertical overlap weld seams!
  for (let i = 0; i < 7; i++) {
    const ry = 5.3 + i * 1.65;
    const rib = new THREE.Mesh(new THREE.TorusGeometry(R + .035, .052, 8, 28), seamSteel);
    rib.rotation.x = Math.PI / 2; rib.position.y = ry; g.add(rib);
  }
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2 + .22;
    const vSeam = new THREE.Mesh(new THREE.BoxGeometry(.07, 11.0, .07), seamSteel);
    vSeam.position.set(Math.cos(a) * (R + .02), 10.2, Math.sin(a) * (R + .02));
    vSeam.rotation.y = -a; g.add(vSeam);
  }

  // Hemispherical top dome with meridional riveted gore weld seams + latitude seam rings + bolted crown collar!
  const dome = new THREE.Mesh(new THREE.SphereGeometry(R, 24, 14, 0, Math.PI * 2, 0, Math.PI / 2), steelMat);
  dome.position.y = 15.8; g.add(dome);
  for (const [latY, latR] of [[15.85, R + .04], [17.75, R * 0.905], [19.25, R * 0.64]]) {
    const dRing = new THREE.Mesh(new THREE.TorusGeometry(latR, .048, 6, 26), seamSteel);
    dRing.rotation.x = Math.PI / 2; dRing.position.y = latY; g.add(dRing);
  }
  // 6 arched meridional gore weld seams converging at the crown hatch
  const goreGeo = new THREE.TorusGeometry(R + .03, .038, 6, 18, Math.PI);
  for (let i = 0; i < 3; i++) {
    const gore = new THREE.Mesh(goreGeo, seamSteel);
    gore.position.y = 15.8;
    gore.rotation.y = (i / 3) * Math.PI;
    g.add(gore);
  }
  const crownCollar = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.32, .32, 16), darkSteel);
  crownCollar.position.y = 20.22; g.add(crownCollar);

  // Roof telemetry/radar mast, sensor radome & 2 directional parabolic telemetry antenna dishes on crown!
  const mast = new THREE.Mesh(new THREE.CylinderGeometry(.10, .16, 3.9, 10), darkSteel);
  mast.position.y = 22.15; g.add(mast);
  const crossDipole = new THREE.Mesh(new THREE.BoxGeometry(1.45, .07, .07), seamSteel);
  crossDipole.position.y = 23.3; g.add(crossDipole);
  const mastBeacon = new THREE.Mesh(new THREE.SphereGeometry(.16, 8, 6), beaconMat);
  mastBeacon.position.y = 24.18; g.add(mastBeacon);
  const radome = new THREE.Mesh(new THREE.SphereGeometry(.62, 12, 8), dishWhiteMat);
  radome.position.set(1.35, 20.12, .25); g.add(radome);

  // 2 Parabolic Telemetry Antenna Dishes with central feed horns mounted on Starhopper's crown!
  const dishGeo = new THREE.SphereGeometry(.72, 14, 8, 0, Math.PI * 2, 0, Math.PI * 0.34);
  for (const [dx, dz, rotY, tiltX] of [[-1.55, .85, -0.8, 1.05], [-.55, -1.75, 2.5, 1.12]]) {
    const dg = new THREE.Group();
    dg.position.set(dx, 20.15, dz);
    const post = new THREE.Mesh(new THREE.CylinderGeometry(.08, .10, .85, 8), darkSteel);
    post.position.y = .15; dg.add(post);
    const head = new THREE.Group();
    head.position.y = .62;
    head.rotation.y = rotY;
    head.rotation.x = tiltX;
    const dish = new THREE.Mesh(dishGeo, dishWhiteMat);
    dish.material.side = THREE.DoubleSide;
    dish.scale.set(1, 0.55, 1);
    head.add(dish);
    const feed = new THREE.Mesh(new THREE.CylinderGeometry(.04, .06, .58, 8), darkSteel);
    feed.position.y = .36; head.add(feed);
    dg.add(head);
    g.add(dg);
  }

  // Detailed Aft Raptor Plumbing, Structural Thrust Skirt Ring & 6 External COPV Pressure Bottles!
  const aftSkirt = new THREE.Mesh(new THREE.CylinderGeometry(R + .06, R + .14, 1.35, 28), darkSteel);
  aftSkirt.position.y = 4.95; g.add(aftSkirt);
  const aftFloor = new THREE.Mesh(new THREE.CircleGeometry(R + .04, 24), blackMat);
  aftFloor.rotation.x = Math.PI / 2; aftFloor.position.y = 4.30; g.add(aftFloor);
  // 6 vertical composite COPV tanks strapped around the lower tank skirt
  const copvBodyGeo = new THREE.CylinderGeometry(.28, .28, 1.65, 10);
  const copvCapGeo = new THREE.SphereGeometry(.28, 10, 8);
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2 + .92;
    const cg = new THREE.Group();
    cg.position.set(Math.cos(a) * (R + .26), 6.25, Math.sin(a) * (R + .26));
    cg.rotation.y = -a;
    const tb = new THREE.Mesh(copvBodyGeo, copvMat); cg.add(tb);
    const tc1 = new THREE.Mesh(copvCapGeo, copvMat); tc1.position.y = .82; cg.add(tc1);
    const tc2 = new THREE.Mesh(copvCapGeo, copvMat); tc2.position.y = -.82; cg.add(tc2);
    for (const sy of [-.45, .45]) {
      const strap = new THREE.Mesh(new THREE.TorusGeometry(.295, .028, 6, 12), seamSteel);
      strap.rotation.x = Math.PI / 2; strap.position.y = sy; cg.add(strap);
    }
    g.add(cg);
  }
  // Aft Raptor SN6 engine bell + metallic exit rim + curved stainless cryo feedpipes & TVC struts
  const bell = new THREE.Mesh(new THREE.CylinderGeometry(.48, 1.15, 2.25, 14, 1, true), blackMat);
  bell.position.y = 3.65; g.add(bell);
  const bellRim = new THREE.Mesh(new THREE.TorusGeometry(1.14, .055, 8, 16), seamSteel);
  bellRim.rotation.x = Math.PI / 2; bellRim.position.y = 2.54; g.add(bellRim);
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + .35;
    const pipe = new THREE.Mesh(new THREE.CylinderGeometry(.095, .095, 2.8, 8), seamSteel);
    pipe.position.set(Math.cos(a) * 1.95, 4.10, Math.sin(a) * 1.95);
    pipe.rotation.z = -Math.cos(a) * .58;
    pipe.rotation.x = Math.sin(a) * .58;
    g.add(pipe);
  }

  // 3 Iconic Wide Splayed Stainless-Steel Tripod Legs
  // + Angled Structural Diagonal Brace Struts + Telescoping Hydraulic Shock Dampers + RCS Pods!
  const legShape = new THREE.Shape();
  legShape.moveTo(0, 0); legShape.lineTo(3.8, 0); legShape.lineTo(1.4, 10.8); legShape.lineTo(0, 10.8); legShape.closePath();
  const legGeo = new THREE.ExtrudeGeometry(legShape, { depth: .85, bevelEnabled: false });
  legGeo.translate(0, 0, -.425);
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2 + .4;
    const lg = new THREE.Group();
    lg.rotation.y = a;
    const leg = new THREE.Mesh(legGeo, steelMat);
    leg.position.set(R - .5, 0, 0);
    lg.add(leg);
    // Heavy steel footpad + bolted collar flange
    const pad = new THREE.Mesh(new THREE.CylinderGeometry(.95, 1.15, .36, 12), darkSteel);
    pad.position.set(R + 2.8, .18, 0); lg.add(pad);
    const padCollar = new THREE.Mesh(new THREE.CylinderGeometry(.62, .75, .42, 10), seamSteel);
    padCollar.position.set(R + 2.8, .52, 0); lg.add(padCollar);
    // Twin angled structural diagonal A-frame brace struts tying leg knee back to aft thrust ring!
    for (const bz of [-.52, .52]) {
      const brace = new THREE.Mesh(new THREE.CylinderGeometry(.13, .13, 3.85, 8), darkSteel);
      brace.position.set(R - .35, 3.15, bz);
      brace.rotation.z = -.84;
      lg.add(brace);
    }
    // Telescoping hydraulic landing shock damper (outer barrel + chrome piston rod!) along inner leg flank
    const damperBarrel = new THREE.Mesh(new THREE.CylinderGeometry(.21, .21, 3.4, 10), darkSteel);
    damperBarrel.position.set(R + 1.12, 4.15, .58);
    damperBarrel.rotation.z = .34;
    lg.add(damperBarrel);
    const damperRod = new THREE.Mesh(new THREE.CylinderGeometry(.115, .115, 2.8, 10), pistonMat);
    damperRod.position.set(R + 2.02, 1.75, .58);
    damperRod.rotation.z = .34;
    lg.add(damperRod);
    // Classic Starhopper cold-gas nitrogen RCS thruster pod perched atop each leg fairing
    const rcsPod = new THREE.Mesh(new THREE.BoxGeometry(.68, .55, .74), blackMat);
    rcsPod.position.set(R + .32, 10.95, 0); lg.add(rcsPod);
    g.add(lg);
  }
  return g;
}

// 1:1 Sculpted Tesla Model 3 Highland Fastback Sedan (4.72 m L x 1.85 m W x 1.44 m H, sleek aero profile + panoramic glass roof!)
export function buildParkedSedan(THREE, bodyMat, darkGlass, tireMat) {
  const g = new THREE.Group();
  const a = getCyberAssets(THREE);

  // Sculpted faceted fastback body with low aerodynamic nose, subtle beltline shoulder & raised ducktail trunk!
  // [x, yBot, zBot, yBelt, zBelt, yTop, zTop]
  const ST = [
    [2.34, .26, .84, .66, .86, .66, .76],   // S0: Sleek aero nose
    [1.12, .22, .91, .90, .93, .92, .77],   // S1: Base of windshield / cowl
    [-0.12, .22, .92, .93, .93, 1.44, .64], // S2: Sleek curved roof crown
    [-1.18, .22, .91, .94, .92, 1.36, .65], // S3: Rear fastback header
    [-2.24, .28, .86, .98, .88, 1.00, .74], // S4: Raised ducktail trunk deck
    [-2.34, .34, .82, .96, .84, .96, .74],  // S5: Rear fascia lip
  ];
  const pt = (i, k, sgn) => {
    const s = ST[i];
    if (k === 'bot') return [s[0], s[1], sgn * s[2]];
    if (k === 'belt') return [s[0], s[3], sgn * s[4]];
    return [s[0], s[5], sgn * s[6]];
  };
  const bQuads = [];
  for (let i = 0; i < ST.length - 1; i++) {
    // Lower flanks (+Z and -Z)
    bQuads.push([pt(i + 1, 'bot', 1), pt(i, 'bot', 1), pt(i, 'belt', 1), pt(i + 1, 'belt', 1)]);
    bQuads.push([pt(i, 'bot', -1), pt(i + 1, 'bot', -1), pt(i + 1, 'belt', -1), pt(i, 'belt', -1)]);
    // Upper tapered shoulders / C-pillars
    bQuads.push([pt(i + 1, 'belt', 1), pt(i, 'belt', 1), pt(i, 'top', 1), pt(i + 1, 'top', 1)]);
    bQuads.push([pt(i, 'belt', -1), pt(i + 1, 'belt', -1), pt(i + 1, 'top', -1), pt(i, 'top', -1)]);
  }
  // Hood (S0.top -> S1.top), Trunk deck (S4.top -> S5.top), Front nose (+X) & Rear fascia (-X)
  bQuads.push([pt(1, 'top', -1), pt(1, 'top', 1), pt(0, 'top', 1), pt(0, 'top', -1)]);
  bQuads.push([pt(5, 'top', -1), pt(5, 'top', 1), pt(4, 'top', 1), pt(4, 'top', -1)]);
  bQuads.push([pt(0, 'belt', -1), pt(0, 'belt', 1), pt(0, 'bot', 1), pt(0, 'bot', -1)]);
  bQuads.push([pt(5, 'belt', 1), pt(5, 'belt', -1), pt(5, 'bot', -1), pt(5, 'bot', 1)]);
  const bodyMesh = new THREE.Mesh(makeFacetGeo(THREE, bQuads), bodyMat);
  bodyMesh.castShadow = true; g.add(bodyMesh);

  // Continuous Tesla Panoramic Glass Greenhouse (windshield + glass roof + fastback rear glass + tapered side windows!)
  const gQuads = [];
  const gl = .008;
  for (let i = 1; i <= 3; i++) {
    gQuads.push([
      [ST[i + 1][0], ST[i + 1][5] + gl, -ST[i + 1][6] + .02],
      [ST[i + 1][0], ST[i + 1][5] + gl, ST[i + 1][6] - .02],
      [ST[i][0], ST[i][5] + gl, ST[i][6] - .02],
      [ST[i][0], ST[i][5] + gl, -ST[i][6] + .02],
    ]);
  }
  const sPt = (x, frac, sgn) => {
    const seg = x >= ST[2][0] ? [ST[1], ST[2]] : (x >= ST[3][0] ? [ST[2], ST[3]] : [ST[3], ST[4]]);
    const u = Math.max(0, Math.min(1, (x - seg[0][0]) / (seg[1][0] - seg[0][0])));
    const yB = seg[0][3] + (seg[1][3] - seg[0][3]) * u, zB = seg[0][4] + (seg[1][4] - seg[0][4]) * u;
    const yT = seg[0][5] + (seg[1][5] - seg[0][5]) * u, zT = seg[0][6] + (seg[1][6] - seg[0][6]) * u;
    return [x, yB + (yT - yB) * frac + .006, sgn * (zB + (zT - zB) * frac + .012)];
  };
  for (const sgn of [-1, 1]) {
    const f0 = sPt(.88, .12, sgn), f1 = sPt(-.14, .12, sgn), f2 = sPt(-.14, .88, sgn), f3 = sPt(.42, .84, sgn);
    const r0 = sPt(-.22, .12, sgn), r1 = sPt(-1.42, .16, sgn), r2 = sPt(-1.14, .86, sgn), r3 = sPt(-.22, .88, sgn);
    gQuads.push(sgn > 0 ? [f1, f0, f3, f2] : [f0, f1, f2, f3]);
    gQuads.push(sgn > 0 ? [r1, r0, r3, r2] : [r0, r1, r2, r3]);
  }
  g.add(new THREE.Mesh(makeFacetGeo(THREE, gQuads), a.autoGlass));

  // Sleek Highland LED Headlights, C-Shaped Red LED Taillights, Lower Diffuser, Side Mirrors & Flush Black Door Handles!
  const fIntake = new THREE.Mesh(new THREE.BoxGeometry(.06, .12, 1.08), a.trimMat);
  fIntake.position.set(2.34, .36, 0); g.add(fIntake);
  const rDiff = new THREE.Mesh(new THREE.BoxGeometry(.08, .18, 1.54), a.trimMat);
  rDiff.position.set(-2.33, .40, 0); g.add(rDiff);
  for (const sgn of [-1, 1]) {
    const hl = new THREE.Mesh(new THREE.BoxGeometry(.08, .06, .42), a.whiteLedMat);
    hl.position.set(2.33, .64, sgn * .58); hl.rotation.y = -sgn * .18; g.add(hl);
    const tl = new THREE.Mesh(new THREE.BoxGeometry(.06, .09, .46), a.redLedMat);
    tl.position.set(-2.34, .88, sgn * .58); g.add(tl);
    const mir = new THREE.Mesh(new THREE.BoxGeometry(.16, .10, .20), bodyMat);
    mir.position.set(.82, .96, sgn * .98); g.add(mir);
    // Flush matte-black Tesla door handles + dark wheel-well tubs
    for (const hx of [.10, -.82]) {
      const hdl = new THREE.Mesh(new THREE.BoxGeometry(.16, .035, .02), a.trimMat);
      hdl.position.set(hx, .84, sgn * .93); g.add(hdl);
    }
    for (const wx of [1.42, -1.44]) {
      const tub = new THREE.Mesh(new THREE.BoxGeometry(.78, .38, .24), a.rubberMat);
      tub.position.set(wx, .46, sgn * .80); g.add(tub);
    }
  }
  // 19" Dark Multi-Spoke Tesla Performance Alloy Wheels + Soft Radial Shadow!
  addDetailedWheels(THREE, g, [[1.42, -.85], [1.42, .85], [-1.44, -.85], [-1.44, .85]], .35, .24, a.darkAlloyTex, a.rubberMat);
  const shd = new THREE.Mesh(
    new THREE.PlaneGeometry(5.2, 2.45),
    new THREE.MeshBasicMaterial({ map: a.shadowTex, transparent: true, opacity: .82, depthWrite: false })
  );
  shd.rotation.x = -Math.PI / 2; shd.position.y = .022; g.add(shd);
  return g;
}

// 1:1 Tesla Optimus Gen 2 Humanoid Robot (1.73 m tall, sculpted matte-white pauldrons & torso,
// curved matte-black armor seam, subtle Tesla T chest accent, gloss-black visor, articulated fingers!)
export function buildOptimusBot(THREE, whiteMat, blackMat, darkSteel, darkGlass) {
  const g = new THREE.Group();
  // Gracefully support both 4-arg (THREE, whiteMat, blackMat, darkGlass) and 5-arg call signatures
  const jointMat = (darkGlass && darkSteel)
    ? darkSteel
    : new THREE.MeshStandardMaterial({ color: 0x262c34, roughness: 0.44, metalness: 0.62 });
  const visorMat = new THREE.MeshStandardMaterial({ color: 0x070a10, roughness: 0.14, metalness: 0.85 });
  const armorWhite = whiteMat || new THREE.MeshStandardMaterial({ color: 0xe6ebf0, roughness: 0.42, metalness: 0.14 });
  const teslaGlowMat = new THREE.MeshBasicMaterial({ color: 0xbce6ff });

  // Sculpted articulated legs, mechanical knees, ankle clevises & split-toe Optimus Gen 2 feet!
  for (const sx of [-.115, .115]) {
    const heel = new THREE.Mesh(new THREE.BoxGeometry(.098, .062, .145), blackMat);
    heel.position.set(sx, .031, -.01); g.add(heel);
    const toe = new THREE.Mesh(new THREE.BoxGeometry(.094, .048, .095), jointMat);
    toe.position.set(sx, .024, .115); g.add(toe);
    const ankle = new THREE.Mesh(new THREE.CylinderGeometry(.036, .036, .085, 8), jointMat);
    ankle.rotation.z = Math.PI / 2; ankle.position.set(sx, .085, -.01); g.add(ankle);
    const shin = new THREE.Mesh(new THREE.CylinderGeometry(.056, .040, .41, 10), armorWhite);
    shin.scale.set(.92, 1, 1.08); shin.position.set(sx, .29, 0); g.add(shin);
    const knee = new THREE.Mesh(new THREE.SphereGeometry(.054, 10, 8), blackMat);
    knee.position.set(sx, .51, .01); g.add(knee);
    const thigh = new THREE.Mesh(new THREE.CylinderGeometry(.070, .054, .41, 10), armorWhite);
    thigh.scale.set(.96, 1, 1.06); thigh.position.set(sx, .73, 0); g.add(thigh);
  }

  // Articulated pelvis, matte-black mechanical waist core & sculpted matte-white chest carapace!
  const pelvis = new THREE.Mesh(new THREE.CylinderGeometry(.138, .122, .14, 12), armorWhite);
  pelvis.scale.set(1.08, 1, .76); pelvis.position.y = .92; g.add(pelvis);
  const waist = new THREE.Mesh(new THREE.CylinderGeometry(.115, .122, .18, 12), blackMat);
  waist.scale.set(1.02, 1, .76); waist.position.y = 1.04; g.add(waist);

  // Tapered sculpted matte-white chest armor
  const chest = new THREE.Mesh(new THREE.CylinderGeometry(.192, .138, .35, 16), armorWhite);
  chest.scale.set(1.08, 1, .64); chest.position.y = 1.27; g.add(chest);
  // Curved matte-black V-shaped center torso armor seam & recessed sternum plate
  const sternum = new THREE.Mesh(new THREE.CylinderGeometry(.118, .082, .25, 12), blackMat);
  sternum.scale.set(1.04, 1, .68); sternum.position.set(0, 1.26, .036); g.add(sternum);
  const collarSeam = new THREE.Mesh(new THREE.TorusGeometry(.115, .014, 6, 16), blackMat);
  collarSeam.rotation.x = Math.PI / 2; collarSeam.position.set(0, 1.44, .01); g.add(collarSeam);

  // Subtle glowing Tesla 'T' emblem accent on upper center chest!
  const tTop = new THREE.Mesh(new THREE.BoxGeometry(.052, .009, .008), teslaGlowMat);
  tTop.position.set(0, 1.335, .119); g.add(tTop);
  const tStem = new THREE.Mesh(new THREE.BoxGeometry(.011, .042, .008), teslaGlowMat);
  tStem.position.set(0, 1.312, .119); g.add(tStem);

  // Sculpted matte-white shoulder pauldrons capping left & right mechanical shoulder joints!
  for (const sgn of [-1, 1]) {
    const shJoint = new THREE.Mesh(new THREE.SphereGeometry(.056, 10, 8), jointMat);
    shJoint.position.set(sgn * .225, 1.37, 0); g.add(shJoint);
    const pauldron = new THREE.Mesh(new THREE.SphereGeometry(.082, 12, 10, 0, Math.PI * 2, 0, Math.PI * 0.62), armorWhite);
    pauldron.scale.set(1.12, .92, 1.06);
    pauldron.position.set(sgn * .228, 1.385, 0);
    pauldron.rotation.z = -sgn * .36;
    g.add(pauldron);
  }

  // Head: articulated neck actuator + smooth white cranium + refined gloss-black curved face visor!
  const headG = new THREE.Group();
  headG.position.set(0, 1.58, 0);
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(.044, .052, .12, 10), blackMat);
  neck.position.y = -.11; headG.add(neck);
  const skull = new THREE.Mesh(new THREE.SphereGeometry(.112, 16, 12), armorWhite);
  skull.scale.set(.90, 1.14, 1.02); headG.add(skull);
  // Gloss-black curved wrap-around Optimus Gen 2 visor flush against face
  const visor = new THREE.Mesh(new THREE.SphereGeometry(.109, 16, 12), visorMat);
  visor.scale.set(.89, .96, .66); visor.position.set(0, -.008, .054); headG.add(visor);
  const visorTrim = new THREE.Mesh(new THREE.TorusGeometry(.088, .009, 6, 18), blackMat);
  visorTrim.scale.set(.92, 1.04, 1); visorTrim.position.set(0, -.008, .062); headG.add(visorTrim);
  g.add(headG);

  // Articulated 5-finger dexterous Optimus Gen 2 hand builder!
  const buildHand = (sideSgn, isRaised) => {
    const hg = new THREE.Group();
    const palm = new THREE.Mesh(new THREE.BoxGeometry(.064, .082, .026), jointMat);
    hg.add(palm);
    const dir = isRaised ? 1 : -1;
    // 4 articulated individual fingers (index, middle, ring, pinky)
    for (let f = 0; f < 4; f++) {
      const fx = -0.023 + f * 0.0155;
      const fLen = (f === 1 || f === 2) ? .064 : .052;
      const fMesh = new THREE.Mesh(new THREE.CylinderGeometry(.0055, .0048, fLen, 6), blackMat);
      fMesh.position.set(fx, dir * (.042 + fLen * 0.45), .004);
      fMesh.rotation.x = dir * .14;
      hg.add(fMesh);
    }
    // Opposable thumb
    const thumb = new THREE.Mesh(new THREE.CylinderGeometry(.0065, .0055, .048, 6), blackMat);
    thumb.position.set(-sideSgn * .040, dir * .016, .012);
    thumb.rotation.z = sideSgn * dir * .62;
    hg.add(thumb);
    return hg;
  };

  // Left arm (relaxed at side with articulated 5-finger hand)
  const lArm = new THREE.Group();
  lArm.position.set(-.24, 1.36, 0);
  const lUp = new THREE.Mesh(new THREE.CylinderGeometry(.044, .038, .27, 10), armorWhite);
  lUp.position.y = -.14; lArm.add(lUp);
  const lElbow = new THREE.Mesh(new THREE.SphereGeometry(.040, 8, 6), blackMat);
  lElbow.position.y = -.28; lArm.add(lElbow);
  const lLow = new THREE.Mesh(new THREE.CylinderGeometry(.038, .030, .26, 10), blackMat);
  lLow.position.y = -.41; lArm.add(lLow);
  const lHand = buildHand(-1, false);
  lHand.position.set(0, -.57, .01);
  lArm.add(lHand);
  g.add(lArm);

  // Animated Right Arm (waves warmly at visitors with articulated fingers!)
  const rArm = new THREE.Group();
  rArm.position.set(.24, 1.36, 0);
  const rUp = new THREE.Mesh(new THREE.CylinderGeometry(.044, .038, .27, 10), armorWhite);
  rUp.position.set(.08, .06, .04); rUp.rotation.z = 1.1; rArm.add(rUp);
  const rElbow = new THREE.Mesh(new THREE.SphereGeometry(.040, 8, 6), blackMat);
  rElbow.position.set(.19, .13, .06); rArm.add(rElbow);
  const rFore = new THREE.Group();
  rFore.position.set(.20, .14, .06);
  const rLow = new THREE.Mesh(new THREE.CylinderGeometry(.038, .030, .26, 10), armorWhite);
  rLow.position.y = .14; rFore.add(rLow);
  const rWrist = new THREE.Mesh(new THREE.CylinderGeometry(.026, .026, .04, 8), blackMat);
  rWrist.position.y = .28; rFore.add(rWrist);
  const rHand = buildHand(1, true);
  rHand.position.y = .33;
  rFore.add(rHand);
  rArm.add(rFore);
  g.add(rArm);

  g.userData = { headG, rFore };
  return g;
}

let _raptor3PlateTex = null;
function getRaptor3PlateTex(THREE) {
  if (_raptor3PlateTex) return _raptor3PlateTex;
  const cv = document.createElement('canvas');
  cv.width = 512; cv.height = 128;
  const x = cv.getContext('2d');
  // Deep SpaceX crimson steel plate with dark border & riveted corners
  x.fillStyle = '#991b1b';
  x.fillRect(0, 0, 512, 128);
  x.strokeStyle = '#1e242c';
  x.lineWidth = 8;
  x.strokeRect(4, 4, 504, 120);
  x.strokeStyle = 'rgba(241,245,249,.45)';
  x.lineWidth = 2;
  x.strokeRect(14, 14, 484, 100);
  // Crisp white stenciled RAPTOR 3 callout
  x.fillStyle = '#f1f5f9';
  x.textAlign = 'center';
  x.font = '900 54px "Helvetica Neue", Arial, sans-serif';
  x.fillText('RAPTOR 3', 256, 74);
  x.fillStyle = '#cbd5e1';
  x.font = '800 20px "Helvetica Neue", Arial, sans-serif';
  x.fillText('SPACEX  ·  280 tf  ·  350 BAR', 256, 104);
  // Corner mounting rivets
  x.fillStyle = '#94a3b8';
  for (const [rx, ry] of [[28, 28], [484, 28], [28, 100], [484, 100]]) {
    x.beginPath(); x.arc(rx, ry, 5, 0, Math.PI * 2); x.fill();
  }
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  _raptor3PlateTex = tex;
  return tex;
}

// 1:1 SpaceX Raptor 3 Engine on Industrial Red Roll-Around Display Stand (3.4 m tall!)
// Upgraded: regeneratively-cooled ribbed parabolic stainless nozzle, integrated LOX/CH4 turbopump volutes,
// TVC gimbal hydraulic actuators, red steel transport frame gussets & crisp RAPTOR 3 stencil plate!
export function buildRaptor3Display(THREE, steelMat, darkSteel, redMat, blackMat) {
  const g = new THREE.Group();
  const blkMat = blackMat || new THREE.MeshStandardMaterial({ color: 0x161a20, roughness: 0.72, metalness: 0.25 });
  const heatMetal = new THREE.MeshStandardMaterial({ color: 0x867a6c, roughness: 0.38, metalness: 0.82 });
  const chromeRod = new THREE.MeshStandardMaterial({ color: 0xc4cdd6, roughness: 0.34, metalness: 0.86 });
  const plateMat = new THREE.MeshStandardMaterial({ map: getRaptor3PlateTex(THREE), roughness: 0.48, metalness: 0.22 });

  // Industrial red steel roll-around transport cart + heavy-duty caster assemblies
  const cart = new THREE.Mesh(new THREE.BoxGeometry(2.24, .30, 2.24), redMat);
  cart.position.y = .38; g.add(cart);
  const cartDeck = new THREE.Mesh(new THREE.BoxGeometry(2.04, .06, 2.04), darkSteel);
  cartDeck.position.y = .54; g.add(cartDeck);
  for (const [cx, cz] of [[-.88, -.88], [.88, -.88], [-.88, .88], [.88, .88]]) {
    const fork = new THREE.Mesh(new THREE.BoxGeometry(.18, .18, .22), darkSteel);
    fork.position.set(cx, .22, cz); g.add(fork);
    const wh = new THREE.Mesh(new THREE.CylinderGeometry(.15, .15, .12, 12), blkMat);
    wh.rotation.z = Math.PI / 2; wh.position.set(cx, .15, cz); g.add(wh);
  }

  // Crisp RAPTOR 3 stencil plates mounted on front & rear faces of the red roll-around cart!
  for (const sgn of [-1, 1]) {
    const stPlate = new THREE.Mesh(new THREE.PlaneGeometry(1.56, .34), plateMat);
    stPlate.position.set(0, .38, sgn * 1.132);
    if (sgn < 0) stPlate.rotation.y = Math.PI;
    g.add(stPlate);
  }

  // Red steel tubular transport frame + bolted engine cradle collar + triangular corner gusset plates!
  const cradleRing = new THREE.Mesh(new THREE.TorusGeometry(.78, .058, 8, 22), redMat);
  cradleRing.rotation.x = Math.PI / 2; cradleRing.position.y = 1.98; g.add(cradleRing);
  const gussetShape = new THREE.Shape();
  gussetShape.moveTo(0, 0); gussetShape.lineTo(.46, 0); gussetShape.lineTo(0, .52); gussetShape.closePath();
  const gussetGeo = new THREE.ExtrudeGeometry(gussetShape, { depth: .045, bevelEnabled: false });
  gussetGeo.translate(0, 0, -.0225);
  for (let i = 0; i < 4; i++) {
    const a = (i * Math.PI) / 2 + Math.PI / 4;
    const fg = new THREE.Group();
    fg.rotation.y = a;
    // Angled red steel support leg rising from cart corner to cradle ring
    const strut = new THREE.Mesh(new THREE.CylinderGeometry(.055, .065, 1.56, 8), redMat);
    strut.position.set(.94, 1.24, 0);
    strut.rotation.z = .21; fg.add(strut);
    // Triangular steel transport frame gusset at base of each leg
    const gus = new THREE.Mesh(gussetGeo, redMat);
    gus.position.set(.68, .53, 0); fg.add(gus);
    g.add(fg);
  }

  // Authentic Parabolic Regeneratively-Cooled Raptor 3 Stainless Bell (y = 0.72..2.46) + Ribbed Cooling Bands!
  const bellPts = [];
  const bellR = (t) => 0.24 + 0.44 * Math.pow(t, 0.74); // t=0 at throat (y=2.46), t=1 at exit (y=0.72)
  for (let i = 0; i <= 14; i++) {
    const t = i / 14;
    bellPts.push(new THREE.Vector2(bellR(t), 2.46 - t * 1.74));
  }
  const bell = new THREE.Mesh(new THREE.LatheGeometry(bellPts, 24), steelMat);
  g.add(bell);
  // 7 regeneratively-cooled ribbed stainless stiffening/cooling bands wrapping the nozzle!
  for (let i = 1; i <= 7; i++) {
    const t = i / 7.2;
    const ry = 2.46 - t * 1.74;
    const rr = bellR(t) + .012;
    const band = new THREE.Mesh(new THREE.TorusGeometry(rr, .022, 6, 22), i === 7 ? chromeRod : heatMetal);
    band.rotation.x = Math.PI / 2; band.position.y = ry; g.add(band);
  }
  // Dark interior throat shadow disc at bottom of nozzle
  const bellIn = new THREE.Mesh(new THREE.CircleGeometry(.64, 18), blkMat);
  bellIn.rotation.x = Math.PI / 2; bellIn.position.y = .74; g.add(bellIn);

  // Compact Raptor 3 throat & sleek integrated main combustion chamber / powerhead (y = 2.46..3.42)
  const throat = new THREE.Mesh(new THREE.CylinderGeometry(.26, .24, .32, 16), heatMetal);
  throat.position.y = 2.60; g.add(throat);
  const powerhead = new THREE.Mesh(new THREE.CylinderGeometry(.42, .34, .74, 18), steelMat);
  powerhead.position.y = 3.08; g.add(powerhead);
  const topInlet = new THREE.Mesh(new THREE.CylinderGeometry(.22, .28, .24, 14), darkSteel);
  topInlet.position.y = 3.54; g.add(topInlet);

  // Sleek Integrated LOX & CH4 Turbopump Volute Housings (curved snail-shell volutes + integral transfer ducts!)
  for (const sgn of [-1, 1]) {
    const volG = new THREE.Group();
    volG.position.set(sgn * .43, 3.06, .06);
    const volBody = new THREE.Mesh(new THREE.TorusGeometry(.16, .085, 10, 16), darkSteel);
    volBody.rotation.y = Math.PI / 2; volG.add(volBody);
    const impellerHub = new THREE.Mesh(new THREE.CylinderGeometry(.11, .11, .22, 12), steelMat);
    impellerHub.rotation.z = Math.PI / 2; volG.add(impellerHub);
    // Integrated internal downcomer duct hugging powerhead cleanly down to regenerative manifold
    const duct = new THREE.Mesh(new THREE.CylinderGeometry(.065, .065, .64, 10), heatMetal);
    duct.position.set(-sgn * .04, -.36, -.02);
    duct.rotation.z = -sgn * .20;
    volG.add(duct);
    g.add(volG);
  }

  // Twin Hydraulic TVC Gimbal Actuators linking upper gimbal mount down to throat clevis lugs!
  for (const sgn of [-1, 1]) {
    const actG = new THREE.Group();
    actG.position.set(sgn * .36, 2.74, -.26);
    actG.rotation.z = sgn * .22;
    actG.rotation.x = -.18;
    const cylBar = new THREE.Mesh(new THREE.CylinderGeometry(.052, .052, .46, 10), darkSteel);
    cylBar.position.y = .18; actG.add(cylBar);
    const rod = new THREE.Mesh(new THREE.CylinderGeometry(.028, .028, .44, 8), chromeRod);
    rod.position.y = -.22; actG.add(rod);
    const clevis = new THREE.Mesh(new THREE.SphereGeometry(.055, 8, 6), heatMetal);
    clevis.position.y = -.42; actG.add(clevis);
    g.add(actG);
  }
  return g;
}

// Real SpaceX Flight 5-8 Narrow Pink-Violet Methalox 3-Engine Hover-Catch Landing Burn Plume
// (razor-tight incandescent white core, pale lavender-pink mid sheath, translucent magenta-violet outer feather + 6 crisp miniature Mach shock diamonds!)
export function buildLandingPlume(THREE, outerR = 1.65, len = 46) {
  const g = new THREE.Group();

  // Intense white nozzle-exit plasma flash collar tightly collimated beneath the 3 center gimbal Raptors
  const flashH = Math.max(3.6, len * 0.14);
  const flash = new THREE.Mesh(
    new THREE.ConeGeometry(outerR * 0.58, flashH, 16, 1, true),
    new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: .94,
      side: THREE.DoubleSide,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    })
  );
  flash.rotation.x = Math.PI;
  flash.position.y = -flashH * 0.5;

  // Razor-tight incandescent white methalox core jet
  const c1 = new THREE.Mesh(
    new THREE.ConeGeometry(outerR * 0.36, len * 0.78, 16, 1, true),
    new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: .96,
      side: THREE.DoubleSide,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    })
  );
  c1.rotation.x = Math.PI;
  c1.position.y = -len * 0.39;

  // Pale lavender-pink mid sheath (signature clean CH4/LOX combustion hue from Flight 5-8 catches!)
  const c2 = new THREE.Mesh(
    new THREE.ConeGeometry(outerR * 0.72, len, 18, 1, true),
    new THREE.MeshBasicMaterial({
      color: 0xf5b8ff,
      transparent: true,
      opacity: .78,
      side: THREE.DoubleSide,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    })
  );
  c2.rotation.x = Math.PI;
  c2.position.y = -len * 0.50;

  // Translucent magenta-violet outer methalox feather
  const c3 = new THREE.Mesh(
    new THREE.ConeGeometry(outerR * 1.12, len * 1.24, 18, 1, true),
    new THREE.MeshBasicMaterial({
      color: 0xc084fc,
      transparent: true,
      opacity: .44,
      side: THREE.DoubleSide,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    })
  );
  c3.rotation.x = Math.PI;
  c3.position.y = -len * 0.62;

  // 6 Razor-Sharp Miniature Supersonic Mach Shock Diamonds tightly stacked along the 3-engine hover jet!
  const nDiamonds = 6;
  const startY = -Math.max(1.8, len * 0.052);
  const stepY = len * 0.108;
  for (let i = 0; i < nDiamonds; i++) {
    const frac = i / (nDiamonds - 1);
    const rad = outerR * (0.34 - frac * 0.19);
    const halfH = Math.max(0.82, len * (0.042 - frac * 0.016));
    const py = startY - i * stepY;

    const dg = new THREE.Group();
    dg.position.y = py;

    const coreMat = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.98 - frac * 0.34,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const upCore = new THREE.Mesh(new THREE.ConeGeometry(rad * 0.52, halfH * 0.80, 12), coreMat);
    upCore.position.y = halfH * 0.40;
    const dnCore = new THREE.Mesh(new THREE.ConeGeometry(rad * 0.52, halfH * 1.14, 12), coreMat);
    dnCore.rotation.x = Math.PI;
    dnCore.position.y = -halfH * 0.57;

    const haloMat = new THREE.MeshBasicMaterial({
      color: i % 2 === 0 ? 0xf5b8ff : 0xc084fc,
      transparent: true,
      opacity: 0.72 - frac * 0.30,
      side: THREE.DoubleSide,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const upHalo = new THREE.Mesh(new THREE.ConeGeometry(rad, halfH * 0.94, 14, 1, true), haloMat);
    upHalo.position.y = halfH * 0.47;
    const dnHalo = new THREE.Mesh(new THREE.ConeGeometry(rad, halfH * 1.30, 14, 1, true), haloMat);
    dnHalo.rotation.x = Math.PI;
    dnHalo.position.y = -halfH * 0.65;

    const disk = new THREE.Mesh(
      new THREE.CircleGeometry(rad * 0.62, 12),
      new THREE.MeshBasicMaterial({
        color: 0xffffff,
        transparent: true,
        opacity: 0.86 - frac * 0.34,
        side: THREE.DoubleSide,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      })
    );
    disk.rotation.x = Math.PI / 2;

    const pinchRing = new THREE.Mesh(
      new THREE.TorusGeometry(rad * 0.48, Math.max(0.03, rad * 0.10), 6, 14),
      new THREE.MeshBasicMaterial({
        color: 0xf5b8ff,
        transparent: true,
        opacity: 0.68 - frac * 0.28,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      })
    );
    pinchRing.rotation.x = Math.PI / 2;

    dg.add(upCore, dnCore, upHalo, dnHalo, disk, pinchRing);
    g.add(dg);
  }

  g.add(flash, c1, c2, c3);
  g.visible = false;
  return g;
}

export function buildExhaustPlume(THREE, outerR, len, coreCol, midCol, outerCol) {
  const g = new THREE.Group();
  const cCore = new THREE.Color(coreCol);
  const cMid = new THREE.Color(midCol);
  const cOut = new THREE.Color(outerCol);
  const upperGoldCol = cCore.clone().lerp(cMid, 0.28);
  const tailWarmCol = cOut.clone().lerp(cMid, 0.18);

  // Intense incandescent white-gold nozzle-exit plasma flash collar right below the 33 Raptor engine bells!
  const flashH = Math.max(5.2, len * 0.16);
  const flash = new THREE.Mesh(
    new THREE.ConeGeometry(outerR * 0.80, flashH, 16, 1, true),
    new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .95, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending })
  );
  flash.rotation.x = Math.PI; flash.position.y = -flashH * 0.5;

  // Blinding incandescent white-gold upper bell core sheath transitioning cleanly into the mid shock envelope
  const upperCore = new THREE.Mesh(
    new THREE.ConeGeometry(outerR * 0.58, len * 0.44, 16, 1, true),
    new THREE.MeshBasicMaterial({ color: upperGoldCol, transparent: true, opacity: .92, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending })
  );
  upperCore.rotation.x = Math.PI; upperCore.position.y = -len * 0.22;

  // 3 nested supersonic methalox exhaust cones (incandescent core, mid shock envelope, outer plume glow) + warm tail glow!
  const c1 = new THREE.Mesh(
    new THREE.ConeGeometry(outerR * 0.44, len * 0.76, 16, 1, true),
    new THREE.MeshBasicMaterial({ color: coreCol, transparent: true, opacity: .94, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending })
  );
  c1.rotation.x = Math.PI; c1.position.y = -len * 0.38;
  const c2 = new THREE.Mesh(
    new THREE.ConeGeometry(outerR * 0.84, len * 1.04, 18, 1, true),
    new THREE.MeshBasicMaterial({ color: midCol, transparent: true, opacity: .76, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending })
  );
  c2.rotation.x = Math.PI; c2.position.y = -len * 0.52;
  const c3 = new THREE.Mesh(
    new THREE.ConeGeometry(outerR * 1.22, len * 1.30, 18, 1, true),
    new THREE.MeshBasicMaterial({ color: outerCol, transparent: true, opacity: .44, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending })
  );
  c3.rotation.x = Math.PI; c3.position.y = -len * 0.65;
  // Soft warm amber-orange elongated tail glow feathering cleanly out the aft plume tip
  const tailGlow = new THREE.Mesh(
    new THREE.ConeGeometry(outerR * 1.06, len * 1.48, 18, 1, true),
    new THREE.MeshBasicMaterial({ color: tailWarmCol, transparent: true, opacity: .34, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending })
  );
  tailGlow.rotation.x = Math.PI; tailGlow.position.y = -len * 0.74;

  // 8 Stacked Glowing Supersonic MACH SHOCK DIAMONDS (crisp back-to-back bi-cones + Mach compression disks + shock-node pinch rings!)
  const nDiamonds = 8;
  const startY = -Math.max(2.4, len * 0.056);
  const stepY = len * 0.098;
  for (let i = 0; i < nDiamonds; i++) {
    const frac = i / (nDiamonds - 1);
    const rad = outerR * (0.37 - frac * 0.24);
    const halfH = Math.max(1.1, len * (0.052 - frac * 0.022));
    const py = startY - i * stepY;

    const dg = new THREE.Group();
    dg.position.y = py;

    // Bright incandescent inner bi-cone Mach diamond
    const coreMat = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.98 - frac * 0.34,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const upCore = new THREE.Mesh(new THREE.ConeGeometry(rad * 0.56, halfH * 0.82, 12), coreMat);
    upCore.position.y = halfH * 0.41;
    const dnCore = new THREE.Mesh(new THREE.ConeGeometry(rad * 0.56, halfH * 1.15, 12), coreMat);
    dnCore.rotation.x = Math.PI; dnCore.position.y = -halfH * 0.57;

    // Smooth color progression along the shock train: incandescent white-gold -> bright mid -> warm amber tail
    const nodeCol = frac < 0.45
      ? cCore.clone().lerp(cMid, frac / 0.45)
      : cMid.clone().lerp(cOut, (frac - 0.45) / 0.55);
    const haloMat = new THREE.MeshBasicMaterial({
      color: nodeCol,
      transparent: true,
      opacity: 0.72 - frac * 0.30,
      side: THREE.DoubleSide,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const upHalo = new THREE.Mesh(new THREE.ConeGeometry(rad, halfH * 0.95, 14, 1, true), haloMat);
    upHalo.position.y = halfH * 0.47;
    const dnHalo = new THREE.Mesh(new THREE.ConeGeometry(rad, halfH * 1.32, 14, 1, true), haloMat);
    dnHalo.rotation.x = Math.PI; dnHalo.position.y = -halfH * 0.66;

    // Bright compressed Mach disk waist ring right where shock waves intersect!
    const disk = new THREE.Mesh(
      new THREE.CircleGeometry(rad * 0.68, 14),
      new THREE.MeshBasicMaterial({
        color: 0xffffff,
        transparent: true,
        opacity: 0.84 - frac * 0.34,
        side: THREE.DoubleSide,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      })
    );
    disk.rotation.x = Math.PI / 2;

    // Crisp luminous Mach shock-node waist torus for clear visibility against the bright upper white-gold core
    const waistRing = new THREE.Mesh(
      new THREE.TorusGeometry(rad * 0.54, Math.max(0.055, rad * 0.085), 6, 14),
      new THREE.MeshBasicMaterial({
        color: frac < 0.35 ? upperGoldCol : nodeCol,
        transparent: true,
        opacity: 0.68 - frac * 0.28,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      })
    );
    waistRing.rotation.x = Math.PI / 2;

    dg.add(upCore, dnCore, upHalo, dnHalo, disk, waistRing);
    g.add(dg);
  }

  g.add(flash, upperCore, c1, c2, c3, tailGlow);
  g.visible = false;
  return g;
}
