// Finisterra layout adapter. These props use the house plan and its private room axes.
// Public builders register their actual objects through PLACE_API.publicActions.
//  - Pick up / carry / place / tidy props (plants, chairs, stools, kitchenware, spoons, pillows, patio pots)
//  - Swivel, raise/lower, sit on, and stand on top of chairs & barstools
//  - Wear or tidy clothing props (Santa hat)
//  - Universal wall switches, toggleable wall sconces/lamps & true real-time night darkness
//  - Lie down / sleep on any bed or upper/lower bunk
//  - Kneel down & read books; inspect wall calendars, legible notes & paintings close up
//  - Kickable floaty balloons & openable garage refrigerator
//  - Runtime coplanar Z-fight eliminator for built-in bookcases

export function installWorldHands(THREE, group, room, api, {deferInput=false}={}) {
  const y2 = room.y2 || 2.63;
  const plan = group.userData.plan || {};
  const D = plan.dining || { d0: 5.5, d1: 11.4, u0: .22, u1: 3.62, door0: 2.64, door1: 3.45, ceil: 2.44 };
  const K = plan.kitchen || { d0: 11.54, d1: 14.99, stoveFace: .83, bar0: 2.35, bar1: 3.23, end: 13.31, range0: 13.3 };
  const shelfFace = plan.shelfFace ?? 7.75;
  const lampWall = plan.lampWall ?? 9.86;
  const suiteShift = plan.suiteShift ?? 0;

  const worldPt = (x, y, z) => group.localToWorld(new THREE.Vector3(x, y, z));
  const inverse = group.matrixWorld.clone().invert();
  const std = api.std || ((c, r = .8, m = 0) => new THREE.MeshStandardMaterial({ color: c, roughness: r, metalness: m }));
  const tone = (f, d, type = 'triangle', vol = .04, delay = 0) => api.sfx?.(f, d, type, vol, delay);
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

  function clearGridBox(grid, d0, d1, w0, w1) {
    if (!grid?.top) return;
    const { top, off, cell, m, n } = grid;
    const i0 = Math.max(0, Math.floor((d0 + off) / cell));
    const i1 = Math.min(n - 1, Math.floor((d1 + off) / cell));
    const j0 = Math.max(0, Math.floor(w0 / cell));
    const j1 = Math.min(m - 1, Math.floor(w1 / cell));
    for (let i = i0; i <= i1; i++) for (let j = j0; j <= j1; j++) {
      if (top[i * m + j] > 0 && top[i * m + j] < 2.2) top[i * m + j] = 0;
    }
  }

  // =========================================================================
  // 0. FIX COPLANAR Z-FIGHTING ON LIVING ROOM BOOKCASE / DINING SIDE WALL
  //    dining-side-wall spans w ∈ [D.u1, 3.76] at x = shelfFace..D.d1, while
  //    the bookcase shelves/props sit in w ∈ [3.76, 4.82]. Trim any bookcase
  //    box starting at zMin < 3.75 cleanly to zMin = 3.762 so ZERO overlap occurs!
  // =========================================================================
  {
    const b0 = shelfFace - .06, b1 = shelfFace + .44, targetZ0 = 3.762;
    for (const m of group.children) {
      if (!m.isMesh || !m.visible || m.isInstancedMesh) continue;
      if (m.name === 'dining-side-wall') continue;
      const p = m.position;
      if (p.y < y2 - .05) continue;
      if (p.x < b0 || p.x > b1) continue;
      if (m.geometry.type === 'BoxGeometry') {
        const pr = m.geometry.parameters;
        const zMin = p.z - pr.depth / 2, zMax = p.z + pr.depth / 2;
        if (zMin < targetZ0 - .004 && zMax > 3.28 && pr.depth < 1.8) {
          if (pr.depth <= .08) {
            m.position.z = targetZ0 + pr.depth * .5;
          } else if (zMax > targetZ0 + .08) {
            const newDepth = zMax - targetZ0;
            m.scale.z = newDepth / pr.depth;
            m.position.z = targetZ0 + newDepth * .5;
          }
          m.userData.noBatch = true;
        }
      }
    }
  }

  // =========================================================================
  // 1. REMOVE WEIRD HANGING WHITE GLOBES UNDER/BY THE STAIRCASE
  // =========================================================================
  for (const m of group.children) {
    if (!m.isMesh || m.isInstancedMesh) continue;
    const p = m.position, g = m.geometry, pr = g?.parameters;
    if (p.x > 1.85 && p.x < 2.2 && p.z > .55 && p.z < 1.55 && p.y > 1.65 && p.y < 2.6) {
      if ((g.type === 'SphereGeometry' && pr?.radius > .1 && pr?.radius < .18) ||
          (g.type === 'CylinderGeometry' && (pr?.radiusTop < .05 || pr?.height < .04))) {
        m.visible = false;
        m.userData.noBatch = true;
      }
    }
  }

  // =========================================================================
  // 2. TRUE REAL-TIME NIGHT LIGHTING, SIDELIGHT WINDOW SYNC & WALL SCONCES
  //    At night, artificial lights are the only light sources; turning OFF
  //    all lights + sconces drops the house into realistic starlit darkness!
  // =========================================================================
  const trackedMats = [];
  const windowGlassMats = [];
  const basicWindowMats = [];
  const basicIndoorMats = [];
  {
    const seen = new Set();
    group.traverse(o => {
      if (!o.isMesh || !o.material) return;
      const list = Array.isArray(o.material) ? o.material : [o.material];
      for (const mat of list) {
        if (!mat || seen.has(mat)) continue;
        seen.add(mat);
        // Handle unlit MeshBasicMaterial windows (e.g. tall upper stairwell sash) & opaque indoor props!
        // Skip circuit light bulbs, switch LEDs, and live reflection mirrors so we never fight mv-lighting or dull mirrors!
        if (mat.isMeshBasicMaterial && !mat.transparent) {
          if (o.userData?.isLightBulb || o.userData?.isIndicatorLed || o.userData?.isMirror) continue;
          const mHex = mat.color?.getHex?.() ?? 0;
          if (mHex === 0xffce73 || mHex === 0xfff0cc || o.name === 'kitchen-downlight' || /mirror/i.test(o.name || '')) continue;
          const p = o.position, pr = o.geometry?.parameters;
          const isStairSash = (p.x > 1.45 && p.x < 2.25 && p.z > .25 && p.z < 1.65 && (pr?.height > 1.0 || p.y > y2))
            || (pr && Math.min(pr.width ?? 1, pr.depth ?? 1) < .05 && (pr.height ?? 0) > 1.2 && mat.map);
          if (isStairSash) {
            basicWindowMats.push({ mat, dayColor: mat.color.clone(), nightColor: new THREE.Color(0x0c1526) });
          } else {
            basicIndoorMats.push({ mat, baseColor: mat.color.clone() });
          }
          continue;
        }
        if (!mat.emissive) continue;
        const hex = mat.emissive.getHex();
        // Detect frosted sidelight / stairwell windows that had hardcoded bright blue daytime glow (0xc2dbeb)
        const rC = (hex >> 16) & 255, gC = (hex >> 8) & 255, bC = hex & 255;
        const isBlueDayGlass = (hex === 0xc2dbeb) || (mat.emissiveMap && bC > 180 && gC > 170 && rC > 140 && bC > rC);
        if (isBlueDayGlass) {
          windowGlassMats.push({
            mat,
            dayColor: mat.emissive.clone(),
            nightColor: new THREE.Color(0x0b1424),
            baseIntensity: mat.emissiveIntensity ?? 1,
          });
          continue;
        }
        // Skip warm indicator LEDs / light-bulb cores only (keep all wall/ceiling/wood/white surfaces!)
        if (hex === 0xfff3d4 || hex === 0xffce73 || hex === 0xffe4a8) continue;
        if (hex > 0 && (mat.emissiveIntensity ?? 1) > .01) {
          trackedMats.push({
            mat,
            baseIntensity: mat.emissiveIntensity ?? 1,
            baseColor: mat.emissive.clone(),
          });
        }
      }
    });
  }

  // Toggleable Real Existing Wall Sconces, Reading Lamps & Bedside Lamps
  // Matches exact 4K walkthrough shade/bulb coordinates + builds real Bay bedside table lamp!
  const sconces = [];
  {
    const sconceDefs = [
      // Real living room brass swing-arm wall sconce #1 (guitar/slider side, mv.js:2194)
      { id: 'sconce-living-swing', name: 'Living room wall sconce', level: 2, d: 2.53, w: 5.71, h: 1.66, power: 1.25, dist: 5.4, color: 0xffd598, bulb: true },
      // Real living room brass swing-arm wall sconce #2 (piano side, mv.js:2194)
      { id: 'sconce-living-piano', name: 'Piano wall sconce', level: 2, d: 5.28, w: 5.71, h: 1.66, power: 1.25, dist: 5.4, color: 0xffd598, bulb: true },
      // Real courtyard / back patio exterior wall sconce on bunk pier (t273/t274)
      { id: 'sconce-patio', name: 'Patio wall sconce', level: 2, d: 12.88, w: 6.22, h: 1.88, power: 1.35, dist: 5.5, color: 0xffd79e },
      // Real primary bedroom nightstand lamps (mv.js:4295)
      { id: 'sconce-master-l', name: 'Left bedside lamp', level: 2, d: 3.32, w: lampWall - .30, h: 1.08, power: 1.15, dist: 4.5, color: 0xffd08e },
      { id: 'sconce-master-r', name: 'Right bedside lamp', level: 2, d: 5.80, w: lampWall - .30, h: 1.08, power: 1.15, dist: 4.5, color: 0xffd08e },
      // Real primary bedroom ukulele-corner floor lamp (mv.js:4344)
      { id: 'lamp-primary-floor', name: 'Bedroom floor lamp', level: 2, d: 2.74, w: 6.43, h: 1.42, power: 1.15, dist: 4.6, color: 0xffd594 },
      // Real primary ensuite countertop gold pleated mini-lamp (t410/t448)
      { id: 'lamp-ensuite-mini', name: 'Vanity accent lamp', level: 2, d: 9.60, w: 6.31, h: 1.14, power: .60, dist: 2.8, color: 0xffd28a },
      // Real bay bedroom bedside table lamp sitting on low bookcase (t190)
      { id: 'sconce-bay', name: 'Bay bedroom lamp', level: 2, d: .88, w: 3.66, h: 1.16, power: 1.05, dist: 4.4, color: 0xffdca8, buildBayLamp: true },
    ];
    for (const def of sconceDefs) {
      const yBase = def.level === 2 ? y2 : 0;
      const ptLight = new THREE.PointLight(def.color, def.power, def.dist, 1.8);
      ptLight.position.set(def.d, yBase + def.h, def.w);
      ptLight.userData.noBatch = true;
      group.add(ptLight);

      let bulbMat = null;
      if (def.bulb) {
        bulbMat = new THREE.MeshStandardMaterial({ color: 0xf4eee0, emissive: 0xffe6a8, emissiveIntensity: 1.2, roughness: .4 });
        const bMesh = new THREE.Mesh(new THREE.SphereGeometry(.032, 10, 8), bulbMat);
        bMesh.position.set(def.d, yBase + def.h + .01, def.w);
        bMesh.userData.noBatch = true; bMesh.userData.isLightBulb = true;
        group.add(bMesh);
      }
      if (def.buildBayLamp) {
        const lg = new THREE.Group();
        lg.position.set(def.d, yBase + .915, def.w);
        lg.userData.noBatch = true;
        const base = new THREE.Mesh(new THREE.CylinderGeometry(.055, .072, .14, 12), std(0x6c4c34, .72));
        base.position.y = .07; lg.add(base);
        const stem = new THREE.Mesh(new THREE.CylinderGeometry(.010, .010, .08, 8), std(0xc8a458, .35, .7));
        stem.position.y = .17; lg.add(stem);
        bulbMat = new THREE.MeshStandardMaterial({ color: 0xf7efe0, emissive: 0xffe4a0, emissiveIntensity: .9, roughness: .65, side: THREE.DoubleSide });
        const shade = new THREE.Mesh(new THREE.CylinderGeometry(.072, .115, .17, 14, 1, true), bulbMat);
        shade.position.y = .245; shade.userData.isLightBulb = true; lg.add(shade);
        group.add(lg);
      }

      const sc = {
        ...def,
        on: true,
        light: ptLight,
        point: worldPt(def.d, yBase + def.h, def.w),
        label: () => (sc.on ? '🕯️ Turn off ' : '🕯️ Turn on ') + def.name,
        go() {
          sc.on = !sc.on;
          ptLight.intensity = sc.on ? def.power : 0;
          if (bulbMat) bulbMat.emissiveIntensity = sc.on ? (def.buildBayLamp ? .9 : 1.2) : 0;
          tone(sc.on ? 860 : 620, .04, 'triangle', .032);
        }
      };
      sconces.push(sc);
    }
  }

  // Record every existing PointLight in the house so we know total lit ratio accurately
  const houseLights = [];
  group.traverse(o => {
    if (o.isPointLight && !sconces.some(s => s.light === o)) {
      houseLights.push({ light: o, basePower: Math.max(.4, o.intensity || 1.2) });
    }
  });

  // =========================================================================
  // 3. UPGRADE KITCHEN CALENDAR, OPPOSITE-WALL NOTES & SUNSET PAINTING TEXTURES
  //    PLUS CLOSE-UP INSPECT / READABLE BOOK MODAL!
  // =========================================================================
  function makeCanvasTex(w, h, draw) {
    const cv = document.createElement('canvas');
    cv.width = w; cv.height = h;
    const ctx = cv.getContext('2d');
    draw(ctx, w, h);
    const tex = new THREE.CanvasTexture(cv);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.needsUpdate = true;
    return { tex, dataUrl: cv.toDataURL('image/png') };
  }

  // High-resolution December Calendar texture
  const calendarArt = makeCanvasTex(512, 768, (ctx, w, h) => {
    ctx.fillStyle = '#faf5eb'; ctx.fillRect(0, 0, w, h);
    // Top photo collage (12 California/travel tiles)
    const pal = [['#4b6b8a', '#f6c18f', '#2f3e4f'], ['#9c5848', '#ffd29e', '#3c2a2c'],
                 ['#4d7360', '#e9d6a0', '#2b3e34'], ['#6d5d8c', '#ffb69e', '#322b44']];
    for (let i = 0; i < 12; i++) {
      const col = i % 4, row = Math.floor(i / 4);
      const x = 14 + col * 122, y = 14 + row * 94, tw = 114, th = 86;
      const p = pal[(i + row) % 4];
      const grd = ctx.createLinearGradient(x, y, x, y + th);
      grd.addColorStop(0, p[0]); grd.addColorStop(.65, p[1]); grd.addColorStop(1, p[2]);
      ctx.fillStyle = grd; ctx.fillRect(x, y, tw, th);
      ctx.fillStyle = '#fff0c8'; ctx.beginPath(); ctx.arc(x + tw * .72, y + th * .34, 10, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = p[2]; ctx.beginPath();
      ctx.moveTo(x, y + th); ctx.lineTo(x + tw * .35, y + th * .44);
      ctx.lineTo(x + tw * .62, y + th * .72); ctx.lineTo(x + tw, y + th * .52);
      ctx.lineTo(x + tw, y + th); ctx.fill();
    }
    // Spiral wire binding
    ctx.fillStyle = '#6f6156'; ctx.fillRect(10, 304, w - 20, 4);
    for (let i = 0; i < 28; i++) {
      ctx.fillStyle = '#3c3530'; ctx.fillRect(18 + i * 17.5, 297, 5, 18);
    }
    // Month title
    ctx.fillStyle = '#2d2622'; ctx.font = 'bold 34px Georgia, serif'; ctx.textAlign = 'center';
    ctx.fillText('DECEMBER', w / 2, 352);
    ctx.font = '600 14px system-ui, sans-serif'; ctx.fillStyle = '#8b5e4b';
    const days = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];
    for (let c = 0; c < 7; c++) ctx.fillText(days[c], 48 + c * 69, 378);
    // Calendar 5x7 date grid
    const marks = { 4: 'Soccer 4p', 11: 'Dentist', 14: 'Family Dinner', 19: 'School Break', 24: 'Xmas Eve', 25: 'Christmas', 31: 'NYE!' };
    ctx.textAlign = 'left';
    let day = 1;
    for (let r = 0; r < 5; r++) {
      for (let c = 0; c < 7; c++) {
        const x = 14 + c * 69, y = 390 + r * 72;
        ctx.strokeStyle = '#c8bfb3'; ctx.lineWidth = 1.5; ctx.strokeRect(x, y, 69, 72);
        if (r === 0 && c < 2) continue;
        if (day > 31) continue;
        ctx.fillStyle = c === 0 ? '#b64336' : '#332e2c';
        ctx.font = 'bold 16px system-ui, sans-serif';
        ctx.fillText(String(day), x + 6, y + 20);
        if (marks[day]) {
          ctx.fillStyle = day === 25 ? '#c82829' : '#36688d';
          ctx.fillRect(x + 4, y + 28, 61, 34);
          ctx.fillStyle = '#fff'; ctx.font = 'bold 10px system-ui, sans-serif';
          ctx.fillText(marks[day].slice(0, 10), x + 7, y + 48);
        }
        day++;
      }
    }
  });

  // High-resolution Opposite-Wall Brushed Silver-Grey Magnetic Note Board (matched to t243/t244!)
  const notesArt = makeCanvasTex(512, 768, (ctx, w, h) => {
    const bg = ctx.createLinearGradient(0, 0, w, h);
    bg.addColorStop(0, '#96999c'); bg.addColorStop(.5, '#878a8d'); bg.addColorStop(1, '#7c7f82');
    ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 3) { ctx.fillStyle = y % 6 ? 'rgba(255,255,255,0.03)' : 'rgba(0,0,0,0.025)'; ctx.fillRect(0, y, w, 1); }
    const notes = [
      { x: 24, y: 34, w: 222, h: 205, bg: '#fff8e8', pin: '#d1342c', title: 'GROCERIES', lines: ['• Oat milk & eggs', '• Avocados & limes', '• Sourdough bread', '• Strawberries', '• Coffee beans'] },
      { x: 266, y: 42, w: 222, h: 205, bg: '#eef5f9', pin: '#2e66a8', title: 'WEEKEND PLAN', lines: ['Sat: Beach walk', 'Sat 2p: Bike ride', 'Sun: Water patio', '  plants + grill', 'Sun: Call Mom @ 5'] },
      { x: 24, y: 262, w: 222, h: 205, bg: '#faf2ec', pin: '#3b8258', title: 'HOUSE NOTES', lines: ['• Run dishwasher', '  before bed', '• Trash bins out', '  Tuesday night', '• Filter change'] },
      { x: 266, y: 268, w: 222, h: 205, bg: '#f7f3e4', pin: '#e2a82e', title: 'KIDS & FUN', lines: ['• Piano practice', '  15 min / day', '• Board game night', '  Friday 7pm!', '• Pack swim gear'] },
      { x: 64, y: 498, w: 384, h: 224, bg: '#fffcf4', pin: '#414863', title: 'MISSION VIEJO REMINDERS', lines: ['Lake trail sunset loop ~ 5:15 PM', 'Patio ferns: water every 2 days', 'Garage fridge: sparkling water stocked', 'Keys always on the front entry hook!'] },
    ];
    for (const n of notes) {
      ctx.fillStyle = 'rgba(0,0,0,0.18)'; ctx.fillRect(n.x + 4, n.y + 5, n.w, n.h);
      ctx.fillStyle = n.bg; ctx.fillRect(n.x, n.y, n.w, n.h);
      ctx.fillStyle = n.pin; ctx.beginPath(); ctx.arc(n.x + n.w / 2, n.y + 11, 10, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(n.x + n.w / 2 - 2.5, n.y + 8.5, 2.5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#2d2520'; ctx.font = 'bold 17px system-ui, sans-serif';
      ctx.fillText(n.title, n.x + 14, n.y + 39);
      ctx.fillStyle = '#8b7e72'; ctx.fillRect(n.x + 14, n.y + 46, n.w - 28, 1.5);
      ctx.fillStyle = '#38302b'; ctx.font = '15px Georgia, serif';
      n.lines.forEach((ln, i) => ctx.fillText(ln, n.x + 14, n.y + 73 + i * 26));
    }
  });

  // High-resolution Frameless Coastal Sunset & Sandy Beach Painting (matched 1:1 to t243/t244!)
  const paintingArt = makeCanvasTex(512, 640, (ctx, w, h) => {
    const sky = ctx.createLinearGradient(0, 0, 0, h * .46);
    sky.addColorStop(0, '#725894');
    sky.addColorStop(.38, '#a66891');
    sky.addColorStop(.72, '#df766c');
    sky.addColorStop(1, '#f4b57e');
    ctx.fillStyle = sky; ctx.fillRect(0, 0, w, h * .48);
    // Soft rose-coral & peach coastal sunset clouds
    for (let i = 0; i < 12; i++) {
      ctx.fillStyle = i % 2 ? 'rgba(246,192,148,0.42)' : 'rgba(182,92,116,0.34)';
      ctx.beginPath();
      ctx.ellipse(50 + (i * 83) % 420, 56 + (i * 27) % 175, 76 + (i % 4) * 26, 15 + (i % 3) * 6, -.06, 0, Math.PI * 2);
      ctx.fill();
    }
    // Single dark slate-violet double-peaked coastal headland (tall peak 38%, gentle right ridge 85%)
    ctx.fillStyle = '#3d4261';
    ctx.beginPath();
    ctx.moveTo(0, h * .55);
    ctx.lineTo(w * .14, h * .49);
    ctx.lineTo(w * .38, h * .38);
    ctx.lineTo(w * .56, h * .48);
    ctx.lineTo(w * .85, h * .43);
    ctx.lineTo(w, h * .49);
    ctx.lineTo(w, h * .57);
    ctx.lineTo(0, h * .57);
    ctx.closePath(); ctx.fill();
    // Calm periwinkle-lavender water with vertical warm peach horizon reflection
    const sea = ctx.createLinearGradient(0, h * .54, 0, h);
    sea.addColorStop(0, '#6679ab'); sea.addColorStop(.55, '#7e89b8'); sea.addColorStop(1, '#58628c');
    ctx.fillStyle = sea; ctx.fillRect(0, h * .54, w, h * .46);
    const refl = ctx.createRadialGradient(w * .60, h * .63, 12, w * .60, h * .68, 150);
    refl.addColorStop(0, 'rgba(248,194,148,0.62)');
    refl.addColorStop(.55, 'rgba(220,142,134,0.28)');
    refl.addColorStop(1, 'rgba(126,137,184,0)');
    ctx.fillStyle = refl; ctx.fillRect(0, h * .54, w, h * .46);
    // Diagonal warm dusty-rose/tan sandy beach sweeping bottom-left up toward bottom-right
    ctx.fillStyle = '#ba8a8a';
    ctx.beginPath();
    ctx.moveTo(0, h * .77);
    ctx.quadraticCurveTo(w * .45, h * .82, w, h * .92);
    ctx.lineTo(w, h); ctx.lineTo(0, h); ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(255,244,236,0.52)';
    ctx.beginPath();
    ctx.moveTo(0, h * .77);
    ctx.quadraticCurveTo(w * .45, h * .82, w, h * .92);
    ctx.lineTo(w, h * .935);
    ctx.quadraticCurveTo(w * .45, h * .835, 0, h * .786);
    ctx.closePath(); ctx.fill();
    // Small dark coastal rock near lower-left beach
    ctx.fillStyle = '#383444';
    ctx.beginPath(); ctx.ellipse(w * .18, h * .88, 34, 18, .12, 0, Math.PI * 2); ctx.fill();
  });

  // Upgrade the actual in-world kitchen planes right over the encrypted meshes!
  const prepStart = K.d0 + .69;
  const calD = prepStart - .203, calW = D.door0 + .006;
  const paintD = K.d0 + .391, paintW = D.door1 - .012;
  const noteD = K.d0 + .132, noteW = D.door1 - .008;
  {
    const mkOverlay = (d, h, w, sw, sh, ry, tex) => {
      const mat = new THREE.MeshStandardMaterial({
        map: tex, emissiveMap: tex, emissive: 0xffffff, emissiveIntensity: .78,
        roughness: .72, side: THREE.DoubleSide,
        polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -4
      });
      trackedMats.push({ mat, baseIntensity: .78, baseColor: new THREE.Color(0xffffff) });
      const m = new THREE.Mesh(new THREE.PlaneGeometry(sw, sh), mat);
      m.position.set(d, y2 + h, w);
      m.rotation.y = ry;
      m.userData.noBatch = true;
      group.add(m);
      return m;
    };
    mkOverlay(calD, 1.49, calW + .007, .29, .486, 0, calendarArt.tex);
    mkOverlay(paintD, 1.625, paintW - .007, .222, .292, Math.PI, paintingArt.tex);
    mkOverlay(noteD, 1.54, noteW - .007, .218, .412, Math.PI, notesArt.tex);
  }

  // Generalized Inspect / Book Reader Overlay Modal
  let inspectEl = null;
  function closeInspect() {
    if (!inspectEl) return;
    inspectEl.remove(); inspectEl = null;
    if (window.WORLD_CLOSE_OVERLAY === closeInspect) delete window.WORLD_CLOSE_OVERLAY;
    window.WORLD_INSPECT_OPEN = false;
    api.setCrouch?.(0);
  }
  function openInspectModal(opts) {
    closeInspect();
    window.WORLD_INSPECT_OPEN = true;
    window.WORLD_CLOSE_OVERLAY = closeInspect;
    if (opts.kneel) api.setCrouch?.(-.62);
    const wrap = document.createElement('div');
    wrap.id = 'worldInspectOverlay';
    wrap.style.cssText = 'position:fixed;inset:0;z-index:9999;background:rgba(10,14,22,.76);backdrop-filter:blur(7px);display:flex;align-items:center;justify-content:center;padding:18px;font-family:system-ui,-apple-system,sans-serif;color:#f5f2ea;';
    const card = document.createElement('div');
    card.style.cssText = 'background:#1c212c;border:1px solid rgba(255,255,255,.16);border-radius:16px;max-width:560px;width:100%;max-height:88vh;overflow:auto;padding:20px 22px;box-shadow:0 24px 64px rgba(0,0,0,.55);';
    const header = document.createElement('div');
    header.style.cssText = 'display:flex;align-items:center;justify-content:space-between;gap:12px;margin-bottom:14px;';
    const title = document.createElement('h3');
    title.textContent = opts.title;
    title.style.cssText = 'margin:0;font-size:19px;font-weight:700;';
    const closeBtn = document.createElement('button');
    closeBtn.textContent = '✕ Close [Esc]';
    closeBtn.style.cssText = 'background:rgba(255,255,255,.12);color:#fff;border:none;border-radius:8px;padding:7px 12px;cursor:pointer;font-weight:600;';
    closeBtn.onclick = closeInspect;
    header.append(title, closeBtn);
    card.append(header);

    if (opts.imgUrl) {
      const img = document.createElement('img');
      img.src = opts.imgUrl;
      img.style.cssText = 'width:100%;border-radius:10px;display:block;border:1px solid rgba(255,255,255,.12);';
      card.append(img);
      if (opts.caption) {
        const cap = document.createElement('p');
        cap.textContent = opts.caption;
        cap.style.cssText = 'margin:12px 0 0;font-size:13.5px;color:#cfd6e2;line-height:1.45;';
        card.append(cap);
      }
    } else if (opts.pages) {
      let idx = 0;
      const pageBox = document.createElement('div');
      pageBox.style.cssText = 'background:#faf4e4;color:#27221d;border-radius:10px;padding:20px 22px;font-family:Georgia,serif;line-height:1.65;font-size:15.5px;min-height:210px;box-shadow:inset 0 0 18px rgba(120,96,60,.16);';
      const nav = document.createElement('div');
      nav.style.cssText = 'display:flex;align-items:center;justify-content:space-between;margin-top:14px;';
      const prev = document.createElement('button');
      const next = document.createElement('button');
      const counter = document.createElement('span');
      const btnCss = 'background:#314059;color:#fff;border:none;border-radius:8px;padding:8px 14px;cursor:pointer;font-weight:600;';
      prev.textContent = '← Previous'; prev.style.cssText = btnCss;
      next.textContent = 'Next →'; next.style.cssText = btnCss;
      counter.style.cssText = 'font-size:13px;color:#b8c2d4;';
      const render = () => {
        const pg = opts.pages[idx];
        pageBox.innerHTML = `<div style="font-weight:700;font-size:17px;margin-bottom:10px;color:#4a3728;">${pg.heading}</div><div>${pg.body}</div>`;
        counter.textContent = `Page ${idx + 1} of ${opts.pages.length}`;
        prev.disabled = idx === 0; prev.style.opacity = idx === 0 ? '.45' : '1';
        next.disabled = idx === opts.pages.length - 1; next.style.opacity = idx === opts.pages.length - 1 ? '.45' : '1';
      };
      prev.onclick = () => { if (idx > 0) { idx--; tone(520, .04, 'sine', .02); render(); } };
      next.onclick = () => { if (idx < opts.pages.length - 1) { idx++; tone(580, .04, 'sine', .02); render(); } };
      nav.append(prev, counter, next);
      render();
      card.append(pageBox, nav);
    }
    wrap.onclick = e => { if (e.target === wrap) closeInspect(); };
    wrap.append(card);
    document.body.append(wrap);
    inspectEl = wrap;
    tone(480, .06, 'sine', .03);
  }

  const inspectables = [
    {
      id: 'inspect-calendar', level: 2, d: calD, w: calW, h: 1.49, dist: 1.65,
      point: worldPt(calD, y2 + 1.49, calW),
      label: () => '📅 Look closer at kitchen calendar',
      go: () => openInspectModal({ title: '📅 December Kitchen Calendar', imgUrl: calendarArt.dataUrl, caption: 'Family December collage calendar — soccer, school break, family dinner, Christmas & NYE marked.' })
    },
    {
      id: 'inspect-notes', level: 2, d: noteD, w: noteW, h: 1.54, dist: 1.65,
      point: worldPt(noteD, y2 + 1.54, noteW),
      label: () => '📝 Read wall notes',
      go: () => openInspectModal({ title: '📝 Kitchen Wall Note Board', imgUrl: notesArt.dataUrl, caption: 'Groceries, weekend plans, house reminders & kids schedule pinned by the doorway.' })
    },
    {
      id: 'inspect-painting', level: 2, d: paintD, w: paintW, h: 1.625, dist: 1.65,
      point: worldPt(paintD, y2 + 1.625, paintW),
      label: () => '🖼️ Look closer at sunset painting',
      go: () => openInspectModal({ title: '🖼️ Coastal Sunset Painting', imgUrl: paintingArt.dataUrl, caption: 'Golden-hour Pacific horizon with layered coastal ridges, warm sunset reflections, and a lone sailboat.' })
    },
    // Books in Bay Bedroom (off living room — exact front face of real low dark bookcase at d .78..1.40, w 3.54..3.83!)
    {
      id: 'books-bay-bedroom', level: 2, d: 1.09, w: 3.48, h: .58, dist: 1.75,
      point: worldPt(1.09, y2 + .58, 3.48),
      label: () => '📖 Kneel down & read books',
      go: () => openInspectModal({
        title: '📖 Bedroom Bookshelf', kneel: true,
        pages: [
          { heading: 'Chapter 1 — Building Worlds at 1:1 Scale', body: 'Every real room holds hundreds of quiet affordances: a light switch you can flip without looking, a book you kneel down to pull off a low shelf, a mug you set back on the island. When every object obeys the same physical rules, a virtual place stops feeling like a backdrop and starts feeling like home.' },
          { heading: 'Chapter 2 — Hands in the Outside World', body: 'At home you take ownership of things because your hands can move, clean, cook, water, and open everything around you. Carrying those same universal verbs outdoors turns streets, parks, and beaches into living spaces you truly inhabit.' },
          { heading: 'Chapter 3 — Evening in Mission Viejo', body: 'When the sun drops below the saddleback hills, the sky fades from apricot to deep indigo. Switch off the sconces and ceiling fixtures, light the hearth, and only warm firelight and starlight remain across the oak floor.' }
        ]
      })
    },
    // Books in Living Room Built-in Bookcase
    {
      id: 'books-living-case', level: 2, d: shelfFace - .05, w: 4.28, h: .95, dist: 1.75,
      point: worldPt(shelfFace - .05, y2 + .95, 4.28),
      label: () => '📖 Kneel & read living room books',
      go: () => openInspectModal({
        title: '📖 Living Room Bookcase', kneel: true,
        pages: [
          { heading: 'California Coastal Field Guide', body: 'From Santa Monica Pier south to Dana Point and Mission Viejo, coastal sage scrub meets golden hills and Pacific breezes. Look closely along the ridgelines at dusk for red-tailed hawks riding the last warm thermals.' },
          { heading: 'Acoustic Harmony & Fingerings', body: 'Middle C sits just left of the pair of black keys. Press C–E–G together for a bright C major triad, or arpeggiate across two octaves to accompany an acoustic guitar tuned E–A–D–G–B–E.' }
        ]
      })
    },
    // Books in Primary Suite (exact right nightstand shelf, mv.js:4289!)
    {
      id: 'books-primary', level: 2, d: 5.76, w: lampWall - .38, h: .48, dist: 1.85,
      point: worldPt(5.76, y2 + .48, lampWall - .38),
      label: () => '📖 Kneel & read nightstand books',
      go: () => openInspectModal({
        title: '📖 Bedside Reading', kneel: true,
        pages: [
          { heading: 'Night Sky Atlas — Southern California', body: 'Away from indoor glare, step near the sliding glass door with the house lights switched off. Orion climbs over the eastern ridge in December, with Sirius sparkling low and bright below the belt.' },
          { heading: 'Notes on Quiet Architecture', body: 'Light defines a room as much as walls do: warm 2700K sconces for reading, crisp daylight through frosted foyer glass at noon, and near-total starlit stillness once every switch is clicked down.' }
        ]
      })
    },
    // Living Room Gilt-Framed Lion Portrait (t204, mv.js:2208)
    {
      id: 'inspect-lion-painting', level: 2, d: 3.09, w: 6.01, h: 1.47, dist: 1.95,
      point: worldPt(3.09, y2 + 1.47, 6.01),
      label: () => '🖼️ Look closer at lion portrait',
      go: () => openInspectModal({
        title: '🖼️ Living Room Lion Portrait',
        pages: [
          { heading: 'Golden Watercolor Lion', body: 'Framed in warm gilt wood beside the brass swing-arm wall sconce. At night, click on the living room sconce to wash the linen mat and portrait in warm 2700K reading light.' }
        ]
      })
    },
    // Primary Bed Open Laptop (t390/t396, mv.js:4262)
    {
      id: 'inspect-primary-laptop', level: 2, d: 4.03, w: 8.46, h: .75, dist: 1.85,
      point: worldPt(4.03, y2 + .75, 8.46),
      label: () => '💻 Check laptop on bed',
      go: () => openInspectModal({
        title: '💻 Earthskip Dev Laptop',
        pages: [
          { heading: '27826 Finisterra — 1:1 Accuracy Log', body: 'Every room, drawer, cabinet, switch, sconce, instrument, balloon, and window synced to real-world measurements and Mission Viejo solar time. Treat every inaccuracy as a bug!' }
        ]
      })
    },
  ];

  // =========================================================================
  // 4. GENERALIZED BEDS (Primary Bedroom, Bay Bedroom, Lower Bunk & Upper Bunk!)
  // =========================================================================
  const beds = [
    // Bay Bedroom (Primary/Front bedroom right off living room: d ∈ [-.36,.58], w ∈ [1.85,3.76], top y2+.42)
    {
      id: 'bed-bay', name: 'Bedroom Bed', level: 2,
      d: .18, w: 2.82, topH: .44, yaw: Math.PI / 2,
      exitD: .92, exitW: 2.82, dist: 1.85,
    },
    // Master / Primary Suite Bed (headboard at +w = 9.73 -> yaw = -Math.PI/2 puts head on headboard pillows!)
    {
      id: 'bed-primary', name: 'Primary Bed', level: 2,
      d: 4.56, w: lampWall - 1.12, topH: .63, yaw: -Math.PI / 2,
      exitD: 4.56, exitW: lampWall - 2.72, dist: 2.1,
    },
    // Second Bedroom — Lower Bunk (d ∈ [8.74+s, 9.69+s], w ∈ [6.52, 8.54], top y2+.46)
    {
      id: 'bed-bunk-lower', name: 'Lower Bunk Bed', level: 2,
      d: 9.22 + suiteShift, w: 7.55, topH: .48, yaw: Math.PI / 2,
      exitD: 10.18 + suiteShift, exitW: 7.55, dist: 1.85,
    },
    // Second Bedroom — Upper Bunk (climb right up to top y2+1.58! Trigger aligns cleanly to ladder & top rail)
    {
      id: 'bed-bunk-upper', name: 'Upper Bunk Bed', level: 2,
      d: 9.22 + suiteShift, w: 7.55, topH: 1.58, yaw: Math.PI / 2,
      exitD: 10.18 + suiteShift, exitW: 7.12, dist: 2.15,
      triggerD: 9.74 + suiteShift, triggerW: 7.20, triggerH: 1.56,
    },
  ];

  function lieOnBed(bed, sleepFade = false) {
    const wp = worldPt(bed.d, y2 + bed.topH, bed.w);
    const ex = worldPt(bed.exitD, y2, bed.exitW);
    const wx = Math.cos(bed.yaw) * room.nx - Math.sin(bed.yaw) * room.ux;
    const wz = -(Math.cos(bed.yaw) * room.ny - Math.sin(bed.yaw) * room.uy);
    api.lieInBed?.(wp, Math.atan2(wz, wx), bed.name, { x: ex.x, y: ex.y, z: ex.z }, sleepFade);
  }

  // =========================================================================
  // 5. GENERALIZED KICKABLE & PICKABLE BALLOONS (ALL ROOMS & ALL FLOORS!)
  //    Discovers BOTH InstancedMesh clusters (foyer/stair) AND standalone
  //    SphereGeometry balloons (dining room corner, living room, etc.)!
  // =========================================================================
  const balloons = [];
  const balloonMeshes = new Set();
  const mat4 = new THREE.Matrix4(), pos3 = new THREE.Vector3(), quat = new THREE.Quaternion(), scl3 = new THREE.Vector3(), col = new THREE.Color();
  for (const child of [...group.children]) {
    if (child.isInstancedMesh && child.geometry?.type === 'SphereGeometry' && child.count >= 2 && child.count <= 48) {
      let looksLikeBalloon = true;
      for (let i = 0; i < child.count; i++) {
        child.getMatrixAt(i, mat4);
        mat4.decompose(pos3, quat, scl3);
        if (scl3.x < .04 || scl3.x > .22 || scl3.y < .04 || scl3.y > .22) { looksLikeBalloon = false; break; }
      }
      if (!looksLikeBalloon) continue;
      child.visible = false;
      child.userData.noBatch = true;
      const bGeo = new THREE.SphereGeometry(1, 14, 10);
      for (let i = 0; i < child.count; i++) {
        child.getMatrixAt(i, mat4);
        mat4.decompose(pos3, quat, scl3);
        if (child.instanceColor) child.getColorAt(i, col); else col.setHex(0x8656ce);
        const bMat = new THREE.MeshStandardMaterial({ color: col.clone(), roughness: .28, metalness: .06 });
        const mesh = new THREE.Mesh(bGeo, bMat);
        mesh.position.copy(pos3); mesh.scale.copy(scl3);
        mesh.castShadow = true; mesh.userData.noBatch = true;
        group.add(mesh);
        balloonMeshes.add(mesh);
        const level = pos3.y > y2 - .4 ? 2 : 1;
        const floorY = level === 2 ? y2 : 0;
        balloons.push({
          id: 'balloon-' + balloons.length,
          mesh, level, floorY, ceilY: floorY + 2.75,
          r: scl3.y, vx: 0, vy: 0, vz: 0,
          phase: Math.random() * Math.PI * 2,
          cooldown: 0, airborne: false,
        });
      }
      continue;
    }
    // Standalone SphereGeometry balloons (floor balloons in dining/bunk/foyer + sofa balloons + primary bed balloon!)
    if (child.isMesh && !child.isInstancedMesh && child.visible && child.geometry?.type === 'SphereGeometry') {
      const pr = child.geometry.parameters;
      const r = (pr?.radius || 1) * (child.scale.y || 1);
      if (r < .095 || r > .18) continue;
      const level = child.position.y > y2 - .25 ? 2 : 1;
      const floorY = level === 2 ? y2 : 0;
      const onFloor = Math.abs(child.position.y - (floorY + r)) <= .12;
      const onLivingSofa = level === 2 && child.position.x > 5.4 && child.position.x < 6.55 && child.position.z > 2.35 && child.position.z < 5.0 && child.position.y > y2 + .42 && child.position.y < y2 + .92;
      const onPrimaryBed = level === 2 && child.position.x > 3.55 && child.position.x < 5.55 && child.position.z > 7.6 && child.position.z < 9.8 && child.position.y > y2 + .60 && child.position.y < y2 + 1.05;
      if (!onFloor && !onLivingSofa && !onPrimaryBed) continue;
      child.userData.noBatch = true;
      balloonMeshes.add(child);
      balloons.push({
        id: 'balloon-' + balloons.length,
        mesh: child, level, floorY, ceilY: floorY + 2.75,
        r, vx: 0, vy: 0, vz: 0,
        phase: Math.random() * Math.PI * 2,
        cooldown: 0, airborne: false,
      });
    }
  }
  function kickBalloon(b, dirX, dirZ, power = 1) {
    const len = Math.hypot(dirX, dirZ) || 1;
    b.vx = (dirX / len) * (1.85 + Math.random() * .55) * power;
    b.vz = (dirZ / len) * (1.85 + Math.random() * .55) * power;
    b.vy = (2.35 + Math.random() * .65) * power;
    b.airborne = true; b.cooldown = .35;
    tone(220 + Math.random() * 80, .09, 'sine', .045);
    tone(360 + Math.random() * 90, .06, 'triangle', .025, .03);
  }

  // =========================================================================
  // 5b. RUNTIME GARAGE OFFICE & FRIDGE ACCURACY FIX (t099, t101, t104!)
  //     Frees the garage fridge from any stray overlapping wood planks, and
  //     if running on an older mv-room.bin where the rolling chair sat against
  //     the right TV-mount wall (w > 4.2), moves ALL chair parts cleanly together
  //     in front of the left pine shelving bay (per t101/t104)!
  // =========================================================================
  {
    let seatMesh = null;
    for (const m of group.children) {
      if (!m.isMesh || !m.visible || m.isInstancedMesh) continue;
      const p = m.position;
      if (p.y >= y2 - .2) continue;
      // Hide any stray wood plank overlapping the stainless fridge at back-right of garage
      if (m.geometry.type === 'BoxGeometry' && p.z > 8.55 && p.x > 4.1 && p.x < 6.5 && p.y > .15 && p.y < 2.1) {
        const pr = m.geometry.parameters;
        const hex = m.material?.color?.getHex?.() ?? 0;
        if ((hex === 0xb98d5c || hex === 0x9c7448 || hex === 0x8b6742) && pr.height < .08 && pr.width < 1.2) {
          m.visible = false;
          m.userData.noBatch = true;
        }
      }
      // Find the rolling office chair seat cushion (flat black box ~0.44..0.52 at y ≈ 0.48)
      if (m.geometry.type === 'BoxGeometry' && p.x > 4.2 && p.x < 7.5 && p.z > 2.6 && p.z < 5.2 && Math.abs(p.y - .485) < .06) {
        const pr = m.geometry.parameters;
        if (pr.width > .35 && pr.width < .62 && pr.depth > .35 && pr.depth < .62 && pr.height < .12) {
          seatMesh = m;
        }
      }
    }
    if (seatMesh && seatMesh.position.z > 4.1) {
      // Only relocate if still in old wrong position (w > 4.1); move ALL parts together as one rig!
      const sx = seatMesh.position.x, sz = seatMesh.position.z;
      const dx = 6.2 - sx, dz = 3.45 - sz;
      clearGridBox(room.grid, sx - .45, sx + .45, sz - .45, sz + .45);
      for (const m of group.children) {
        if (!m.isMesh || !m.visible || m.isInstancedMesh) continue;
        if (m.position.y < 1.25 && Math.hypot(m.position.x - sx, m.position.z - sz) < .46) {
          m.position.x += dx;
          m.position.z += dz;
          m.userData.noBatch = true;
        }
      }
    }
    // Snap any legacy garage REFLEX monitor screen from the blank side wall onto the real desk monitor!
    for (const m of group.children) {
      if (!m.isMesh || !m.visible || m.geometry?.type !== 'PlaneGeometry') continue;
      const pr = m.geometry.parameters, p = m.position;
      if (Math.abs((pr?.width || 0) - .518) < .03 && Math.abs((pr?.height || 0) - .286) < .03 && p.y < 1.5 && p.x > 5.0 && p.x < 6.9 && p.z < 4.5) {
        m.position.set(7.599, 1.065, 3.43);
        m.rotation.y = -Math.PI / 2;
        m.userData.noBatch = true;
      }
    }
  }

  // =========================================================================
  // 6. GENERALIZED MOVABLE / INTERACTIVE PROPS
  //    (Fern, Chairs, Swivel Kitchen Stools, Santa Hat, Kitchenware/Spoons,
  //     Patio Plants & Bedroom Pillows!)
  // =========================================================================
  const props = [];
  let held = null;
  let wearingSantaHat = false;
  const claimedMeshes = new Set(balloonMeshes);

  function collectProp(id, name, basePos, level, partsList, opts = {}) {
    if (!partsList.length) return null;
    const holder = new THREE.Group();
    holder.position.set(basePos.x, basePos.y, basePos.z);
    holder.userData.noBatch = true;
    group.add(holder);
    for (const m of partsList) {
      claimedMeshes.add(m);
      m.userData.noBatch = true;
      if (m.parent && m.parent !== group) {
        group.attach(m);
      }
      m.position.sub(holder.position);
      holder.add(m);
    }
    const prop = {
      id, name, group: holder, level,
      x: basePos.x, y: basePos.y, z: basePos.z,
      homeX: basePos.x, homeZ: basePos.z,
      baseY: basePos.y,
      yaw: 0,
      radius: opts.radius ?? .30,
      carryY: opts.carryY ?? .82,
      carryDist: opts.carryDist ?? .68,
      standTop: opts.standTop ?? 0,
      seatHeight: opts.seatHeight ?? 0,
      sittable: !!opts.sittable,
      swivel: !!opts.swivel,
      spinVel: 0,
      spinAngle: 0,
      seatLift: 0,
      seatLiftTarget: 0,
      seatTopGroup: opts.seatTopGroup || null,
      wearable: opts.wearable || null,
      category: opts.category || 'prop',
      placeOnCounter: !!opts.placeOnCounter,
    };
    props.push(prop);
    return prop;
  }

  // 6a. Foyer Potted Boston Fern + Oak Stand (d≈2.23, w≈0.67)
  {
    const fernParts = [];
    for (const m of group.children) {
      if (claimedMeshes.has(m) || !m.isMesh || !m.visible || m.isInstancedMesh) continue;
      const p = m.position;
      if (m.geometry.type === 'BufferGeometry' && m.material?.alphaTest > .3) {
        if (!m.geometry.boundingBox) m.geometry.computeBoundingBox();
        const c = m.geometry.boundingBox.getCenter(new THREE.Vector3());
        if (Math.hypot(c.x - 2.23, c.z - .67) < .5 && c.y < 1.5) { fernParts.push(m); continue; }
      }
      if (Math.hypot(p.x - 2.23, p.z - .67) < .24 && p.y >= 0 && p.y < .78) fernParts.push(m);
    }
    if (fernParts.length) {
      clearGridBox(room.grid, 2.02, 2.44, .46, .88);
      collectProp('foyer-fern', 'potted fern', new THREE.Vector3(2.23, 0, .67), 1, fernParts, {
        radius: .28, carryY: .55, carryDist: .70, category: 'plant'
      });
    }
  }

  // 6b. Movable Chairs (Top-of-Stairs Chair & Dining Chairs — Sit, Carry, Stand On Top!)
  {
    const seatMeshes = [];
    for (const m of group.children) {
      if (claimedMeshes.has(m) || !m.isMesh || !m.visible || m.isInstancedMesh || m.geometry.type !== 'BoxGeometry') continue;
      const pr = m.geometry.parameters, p = m.position;
      if (Math.abs(pr.width - .44) < .05 && Math.abs(pr.depth - .44) < .05 &&
          pr.height > .03 && pr.height < .10 && Math.abs((p.y - y2) - .47) < .06) {
        seatMeshes.push(m);
      }
    }
    for (const seat of seatMeshes) {
      const cx = seat.position.x, cz = seat.position.z;
      const chairParts = [];
      for (const m of group.children) {
        if (claimedMeshes.has(m) || !m.isMesh || !m.visible || m.isInstancedMesh || m.geometry.type !== 'BoxGeometry') continue;
        const p = m.position, pr = m.geometry.parameters;
        if (Math.abs(p.x - cx) < .27 && Math.abs(p.z - cz) < .27 &&
            p.y >= y2 - .02 && p.y <= y2 + 1.05 &&
            pr.width < .52 && pr.depth < .52 && pr.height < 1.05) {
          chairParts.push(m);
        }
      }
      if (chairParts.length >= 4) {
        clearGridBox(room.grid2, cx - .26, cx + .26, cz - .26, cz + .26);
        const isStairChair = cx < D.d0 + 1.0 && cz < 1.3;
        const isPianoChair = cx > 3.8 && cx < 5.5 && cz > 4.9 && cz < 6.1;
        const isPatioChair = cx > 14.5 && cz > 5.2;
        const chairName = isStairChair ? 'chair' : isPianoChair ? 'piano chair' : isPatioChair ? 'patio chair' : 'dining chair';
        collectProp(
          isStairChair ? 'stair-chair' : isPianoChair ? 'piano-chair' : ('chair-' + props.length),
          chairName,
          new THREE.Vector3(cx, y2, cz), 2, chairParts,
          { radius: .29, carryY: .52, carryDist: .76, standTop: .50, seatHeight: .48, sittable: true, category: 'chair' }
        );
      }
    }
  }

  // 6c. White Kitchen Island Swivel Stools (Move, Sit [R], Spin 360° [T], Raise/Lower [Y]!)
  {
    const stoolSpots = [
      { id: 'kitchen-stool-1', d: K.end + .36, w: K.bar1 + .22 },
      { id: 'kitchen-stool-2', d: K.end + 1.018, w: K.bar1 + .22 },
    ];
    for (const sp of stoolSpots) {
      const baseParts = [], topParts = [];
      for (const m of group.children) {
        if (claimedMeshes.has(m) || !m.isMesh || !m.visible || m.isInstancedMesh) continue;
        if (!m.geometry.boundingBox) m.geometry.computeBoundingBox();
        const c = m.geometry.boundingBox.getCenter(new THREE.Vector3()).add(m.position);
        const sz = m.geometry.boundingBox.getSize(new THREE.Vector3());
        if (sz.x > .6 || sz.z > .6) continue;
        if (Math.hypot(c.x - sp.d, c.z - sp.w) < .28 && c.y >= y2 - .02 && c.y <= y2 + 1.02) {
          if (c.y > y2 + .54) topParts.push(m); else baseParts.push(m);
        }
      }
      if (baseParts.length || topParts.length) {
        clearGridBox(room.grid2, sp.d - .24, sp.d + .24, sp.w - .24, sp.w + .24);
        const holder = new THREE.Group();
        holder.position.set(sp.d, y2, sp.w);
        holder.userData.noBatch = true;
        group.add(holder);
        for (const m of baseParts) {
          claimedMeshes.add(m); m.userData.noBatch = true;
          m.position.sub(holder.position); holder.add(m);
        }
        const topGrp = new THREE.Group();
        topGrp.userData.noBatch = true;
        holder.add(topGrp);
        // Inner chrome hydraulic piston so lifting the stool [Y] NEVER leaves an air gap!
        const piston = new THREE.Mesh(new THREE.CylinderGeometry(.023, .023, .22, 14), std(0xd4dce4, .28, .78));
        piston.position.y = .56; piston.userData.noBatch = true;
        topGrp.add(piston);
        for (const m of topParts) {
          claimedMeshes.add(m); m.userData.noBatch = true;
          m.position.sub(holder.position); topGrp.add(m);
        }
        props.push({
          id: sp.id, name: 'white kitchen stool', group: holder, level: 2,
          x: sp.d, y: y2, z: sp.w, baseY: y2, yaw: -Math.PI / 2,
          radius: .27, carryY: .42, carryDist: .74,
          standTop: .73, seatHeight: .72, sittable: true,
          swivel: true, spinVel: 0, spinAngle: 0,
          seatLift: 0, seatLiftTarget: 0, seatTopGroup: topGrp,
          category: 'stool',
        });
      }
    }
  }

  // 6d. Santa Hat on the Black Kitchen Stool (Wear on head OR Pick up & tidy!)
  let santaHatProp = null;
  {
    const barMid = (K.bar0 + K.bar1) / 2;
    const hatD = K.end - .31, hatW = barMid;
    const hatParts = [];
    for (const m of group.children) {
      if (claimedMeshes.has(m) || !m.isMesh || !m.visible || m.isInstancedMesh) continue;
      if (!m.geometry.boundingBox) m.geometry.computeBoundingBox();
      const c = m.geometry.boundingBox.getCenter(new THREE.Vector3()).add(m.position);
      const sz = m.geometry.boundingBox.getSize(new THREE.Vector3());
      if (sz.x > .45 || sz.z > .45 || sz.y > .55) continue;
      if (Math.hypot(c.x - hatD, c.z - hatW) < .35 && c.y > y2 + .26 && c.y < y2 + .82) {
        const hex = m.material?.color?.getHex?.() ?? 0;
        const rC = (hex >> 16) & 255, gC = (hex >> 8) & 255, bC = hex & 255;
        // Catch scarlet red cap/cone + white trim/pom-pom (skip dark iron stool parts!)
        if ((rC > 150 && gC < 75) || (rC > 215 && gC > 210 && bC > 200)) {
          hatParts.push(m);
        }
      }
    }
    if (hatParts.length) {
      santaHatProp = collectProp('santa-hat', 'Santa hat', new THREE.Vector3(hatD, y2 + .68, hatW), 2, hatParts, {
        radius: .22, carryY: .95, carryDist: .60, wearable: 'santa-hat', category: 'wearable', placeOnCounter: true
      });
    }
  }

  // 6e. Kitchen Counter Props (Rice cooker, spoons crock, skillet, moka pot, coffee mugs, kettle)
  {
    const R0 = K.range0 ?? (K.d1 - 1.69);
    const R1 = R0 + .762;
    const burnerW = K.burnerW ?? (K.stoveFace - .14);
    const kitchenClusters = [
      { id: 'rice-cooker', name: 'rice cooker', d: R0 - .70, w: .49, y: y2 + .91, r: .21, cat: 'appliance' },
      { id: 'kitchen-toaster', name: 'toaster', d: R0 - .524, w: .462, y: y2 + .91, r: .14, cat: 'appliance' },
      { id: 'kitchen-spoons', name: 'kitchen spoons', d: R0 - .08, w: .47, y: y2 + .91, r: .135, cat: 'spoons' },
      { id: 'skillet-pan', name: 'skillet & moka pot', d: R1 - .19, w: burnerW - .08, y: y2 + .95, r: .26, cat: 'cookware' },
      { id: 'island-mug-1', name: 'coffee mug', d: K.end + .38, w: K.bar0 + .52, y: y2 + .91, r: .14, cat: 'dish' },
      { id: 'island-mug-2', name: 'coffee cup', d: K.end + .88, w: K.bar0 + .67, y: y2 + .91, r: .14, cat: 'dish' },
      { id: 'kitchen-kettle', name: 'black kettle', d: K.d1 - .21, w: 1.01, y: y2 + .91, r: .16, cat: 'appliance' },
      { id: 'spice-rack', name: 'spice rack', d: K.d1 - .24, w: .40, y: y2 + .91, r: .18, cat: 'appliance' },
    ];
    for (const cl of kitchenClusters) {
      const parts = [];
      for (const m of group.children) {
        if (claimedMeshes.has(m) || !m.isMesh || !m.visible || m.isInstancedMesh) continue;
        if (!m.geometry.boundingBox) m.geometry.computeBoundingBox();
        const c = m.geometry.boundingBox.getCenter(new THREE.Vector3()).add(m.position);
        const sz = m.geometry.boundingBox.getSize(new THREE.Vector3());
        if (sz.x > .45 || sz.y > .48 || sz.z > .45) continue;
        if (Math.hypot(c.x - cl.d, c.z - cl.w) < cl.r && c.y >= cl.y - .03 && c.y <= cl.y + .42) {
          parts.push(m);
        }
      }
      if (parts.length) {
        collectProp(cl.id, cl.name, new THREE.Vector3(cl.d, cl.y, cl.w), 2, parts, {
          radius: .18, carryY: .96, carryDist: .58, category: cl.cat, placeOnCounter: true
        });
      }
    }
  }

  // 6f. Back Patio Movable Potted Plants (discover pots along the patio edge d > K.d1 + .15 or w > 5.0)
  {
    const potBases = [];
    for (const m of group.children) {
      if (claimedMeshes.has(m) || !m.isMesh || !m.visible || m.isInstancedMesh) continue;
      if (m.geometry.type !== 'CylinderGeometry') continue;
      const pr = m.geometry.parameters, p = m.position;
      if (p.y < y2 - .05 || p.y > y2 + 1.15) continue;
      if (p.x < K.d0 && p.z < 5.2) continue;
      // Exclude primary bedroom bedside lamp bases (near lampWall, x < 6.5) so lamps are NEVER mislabeled as plants!
      if (p.x < 6.5 && Math.abs(p.z - lampWall) < .85) continue;
      if (pr.radiusTop > .068 && pr.radiusTop < .28 && pr.height > .10 && pr.height < .55) {
        if (p.x > K.d1 + .05 || p.z > 5.45) potBases.push(m);
      }
    }
    let potIdx = 0;
    for (const pot of potBases) {
      if (claimedMeshes.has(pot) || potIdx >= 10) continue;
      const px = pot.position.x, pz = pot.position.z, py = pot.position.y;
      const isTablePot = py > y2 + .65;
      const isOutPatio = (px > 11.4 && pz > 5.45) || px > K.d1;
      const baseH = isTablePot ? y2 + .78 : y2;
      const parts = [];
      for (const m of group.children) {
        if (claimedMeshes.has(m) || !m.isMesh || !m.visible || m.isInstancedMesh) continue;
        if (m.geometry.type === 'BoxGeometry') continue; // never grab patio walls or tabletop!
        if (!m.geometry.boundingBox) m.geometry.computeBoundingBox();
        const c = m.geometry.boundingBox.getCenter(new THREE.Vector3()).add(m.position);
        const sz = m.geometry.boundingBox.getSize(new THREE.Vector3());
        if (sz.x > .95 || sz.z > .95 || sz.y > 1.75) continue;
        // Full 0.52m leaf capture radius so tall banana plant leaves stay attached when picked up!
        if (Math.hypot(c.x - px, c.z - pz) < (isTablePot ? .26 : .52) && c.y >= baseH - .04 && c.y <= baseH + (isTablePot ? .75 : 1.75)) {
          parts.push(m);
        }
      }
      if (parts.length) {
        potIdx++;
        if (!isTablePot) clearGridBox(room.grid2, px - .24, px + .24, pz - .24, pz + .24);
        collectProp((isOutPatio ? 'patio-plant-' : 'indoor-plant-') + potIdx, isOutPatio ? 'patio plant' : 'potted plant', new THREE.Vector3(px, baseH, pz), 2, parts, {
          radius: .26, carryY: isTablePot ? .82 : .55, carryDist: .68, category: 'plant', placeOnCounter: isTablePot
        });
      }
    }
  }

  // 6g. Grouped Bedroom Plushies, Pillows & Nook Backpack (zero dismembered bears or stolen bins/balloons!)
  {
    const namedGroups = [
      // Bunk Room Plush Bear (whole bear grouped together!)
      { id: 'bunk-bear', name: 'plush bear', x0: 9.18 + suiteShift, x1: 9.60 + suiteShift, z0: 8.16, z1: 8.44, y0: y2 + .46, y1: y2 + .76, cat: 'plush' },
      // Bunk Room Lower Pillow
      { id: 'bunk-lower-pillow', name: 'bunk pillow', x0: 8.74 + suiteShift, x1: 9.50 + suiteShift, z0: 8.06, z1: 8.56, y0: y2 + .44, y1: y2 + .64, cat: 'pillow' },
      // Primary Bed Sage Throw Pillow
      { id: 'primary-pillow', name: 'throw pillow', x0: 4.30, x1: 4.92, z0: 8.02, z1: 8.60, y0: y2 + .62, y1: y2 + .88, cat: 'pillow' },
      // Bay Bedroom Giant Tiger Plushie (strictly x > -.575 to skip tufted headboard buttons!)
      { id: 'bay-tiger', name: 'giant tiger plushie', x0: -.57, x1: -.20, z0: 1.45, z1: 2.75, y0: y2 + .02, y1: y2 + .82, cat: 'plush' },
      // Bay Bedroom Bed Bear
      { id: 'bay-bear', name: 'plush bear', x0: .06, x1: .28, z0: 3.02, z1: 3.28, y0: y2 + .46, y1: y2 + .78, cat: 'plush' },
      // Breakfast Nook Red Daypack (t241-t246)
      { id: 'nook-backpack', name: 'red backpack', x0: 12.15, x1: 12.58, z0: 5.10, z1: 5.45, y0: y2 + .01, y1: y2 + .52, cat: 'prop' },
    ];
    for (const ng of namedGroups) {
      const parts = [];
      for (const m of group.children) {
        if (claimedMeshes.has(m) || !m.isMesh || !m.visible || m.isInstancedMesh) continue;
        if (!m.geometry.boundingBox) m.geometry.computeBoundingBox();
        const c = m.geometry.boundingBox.getCenter(new THREE.Vector3()).add(m.position);
        const sz = m.geometry.boundingBox.getSize(new THREE.Vector3());
        if (sz.x > .85 || sz.y > .85 || sz.z > .85) continue;
        if (c.x >= ng.x0 && c.x <= ng.x1 && c.z >= ng.z0 && c.z <= ng.z1 && c.y >= ng.y0 && c.y <= ng.y1) {
          parts.push(m);
        }
      }
      if (parts.length) {
        collectProp(ng.id, ng.name, new THREE.Vector3((ng.x0 + ng.x1) * .5, ng.y0, (ng.z0 + ng.z1) * .5), 2, parts, {
          radius: .22, carryY: .85, carryDist: .58, category: ng.cat
        });
      }
    }
  }

  // Global dynamic stand-on-top surface hook for chairs & stools!
  function chairSupportH(wx, wz, walkRef, curH) {
    let best = curH;
    for (const p of props) {
      if (!p.standTop || p === held) continue;
      const wp = worldPt(p.x, p.y, p.z);
      if (Math.hypot(wx - wp.x, wz - wp.z) > p.radius) continue;
      const topH = wp.y + p.standTop + (p.seatLift || 0);
      if (walkRef >= wp.y - .35 && walkRef <= topH + .95) {
        best = Math.max(best, topH);
      }
    }
    return best;
  }

  // =========================================================================
  // 7. GENERALIZED WALL LIGHT SWITCHES (including Base-of-Stairs switch!)
  // =========================================================================
  const extraSwitches = [];
  {
    const pointLights = group.children.filter(o => o.isPointLight);
    const ivory = std(0xf4f0e6, .58);
    const plates = [];
    for (const m of group.children) {
      if (!m.isMesh || !m.visible || m.isInstancedMesh || m.geometry.type !== 'BoxGeometry') continue;
      const pr = m.geometry.parameters, p = m.position;
      const yRel = p.y > y2 ? p.y - y2 : p.y;
      if (yRel < 1.05 || yRel > 1.45) continue;
      // Exclude exterior back-patio louver/decor slats (x > 14.3, z > 4.6)
      if (p.x > 14.3 && p.z > 4.6) continue;
      const dims = [pr.width, pr.height, pr.depth].sort((a, b) => a - b);
      // Relaxed to 0.032 to avoid IEEE-754 float misses on 0.030m plates (e.g. breakfast nook switch!)
      if (dims[0] >= .008 && dims[0] <= .032 && dims[1] >= .06 && dims[1] <= .115 && pr.height >= .11 && pr.height <= .17) {
        plates.push(m);
      }
    }
    // Add missing real wall switches + dedicated Hall Bath & Bunk Bedroom ceiling lights (t132, t221, t302, t332)
    const hallBathLight = new THREE.PointLight(0xfff1dc, 1.4, 5.2, 1.8);
    hallBathLight.position.set(9.75, y2 + 2.38, 4.40); hallBathLight.userData.noBatch = true;
    group.add(hallBathLight); houseLights.push({ light: hallBathLight, basePower: 1.4 });
    const bunkLight = new THREE.PointLight(0xfff1dc, 1.45, 5.8, 1.8);
    bunkLight.position.set(11.30, y2 + 2.34, 7.70); bunkLight.userData.noBatch = true;
    group.add(bunkLight); houseLights.push({ light: bunkLight, basePower: 1.45 });
    for (const swDef of [
      { id: 'sw-living-top', name: 'Living room', d: 6.50, w: .225, h: 1.22, targetLight: pointLights.find(l => l.position.y > y2 && l.position.x < 7.5) || hallBathLight },
      { id: 'sw-hall-bath', name: 'Hall bath', d: 10.95, w: 5.02, h: 1.22, targetLight: hallBathLight },
      { id: 'sw-bunk-room', name: 'Bunk bedroom', d: 9.70 + suiteShift, w: 6.21, h: 1.22, targetLight: bunkLight },
    ]) {
      if (!swDef.targetLight) continue;
      const baseP = swDef.targetLight.intensity || 1.4;
      const plateM = new THREE.Mesh(new THREE.BoxGeometry(.075, .12, .016), ivory);
      plateM.position.set(swDef.d, y2 + swDef.h, swDef.w); plateM.userData.noBatch = true;
      group.add(plateM);
      extraSwitches.push({
        id: swDef.id, level: 2, d: swDef.d, w: swDef.w, h: swDef.h,
        point: worldPt(swDef.d, y2 + swDef.h, swDef.w),
        label: () => '💡 ' + swDef.name + ' light ' + (swDef.targetLight.intensity > .05 ? 'off' : 'on'),
        go() {
          const nextOn = !(swDef.targetLight.intensity > .05);
          swDef.targetLight.intensity = nextOn ? baseP : 0;
          tone(nextOn ? 870 : 655, .038, 'triangle', .035);
        }
      });
    }
    const existingGroups = group.children.filter(o => o.isGroup && o.children.length >= 1 && Math.abs((o.position.y > y2 ? o.position.y - y2 : o.position.y) - 1.22) < .2);
    for (const plate of plates) {
      const p = plate.position;
      if (existingGroups.some(eg => eg.position.distanceTo(p) < .24)) continue;
      if (extraSwitches.some(es => Math.hypot(es.d - p.x, es.w - p.z) < .32)) continue;
      const level = p.y > y2 - .2 ? 2 : 1;
      let light = null, bestD = Infinity;
      for (const l of pointLights) {
        const lLevel = l.position.y > y2 ? 2 : 1;
        if (lLevel !== level) continue;
        const dist = Math.hypot(l.position.x - p.x, l.position.z - p.z);
        if (dist < bestD) { bestD = dist; light = l; }
      }
      if (!light) continue;
      const basePower = light.intensity || 1.6;
      const pr = plate.geometry.parameters;
      const faceAlongZ = pr.depth < pr.width;
      const indMat = new THREE.MeshBasicMaterial({ color: 0xffce73 });
      const rocker = new THREE.Mesh(new THREE.BoxGeometry(faceAlongZ ? .034 : .014, .068, faceAlongZ ? .014 : .034), ivory);
      const signZ = p.z < 1 ? 1 : -1;
      rocker.position.set(p.x + (faceAlongZ ? 0 : .01), p.y, p.z + (faceAlongZ ? signZ * .014 : 0));
      rocker.userData.noBatch = true;
      group.add(rocker);
      const led = new THREE.Mesh(new THREE.BoxGeometry(.014, .005, .004), indMat);
      led.position.set(0, .02, faceAlongZ ? signZ * .008 : 0);
      rocker.add(led);

      const isStairSwitch = level === 1 && p.z < 1.0 && p.x > 2.5 && p.x < 3.6;
      const roomName = isStairSwitch ? 'Stairway' : (level === 1 ? 'Foyer' : 'Room');
      const sw = {
        id: 'switch-' + extraSwitches.length,
        level, d: p.x, w: p.z, h: p.y - (level === 2 ? y2 : 0),
        point: worldPt(p.x, p.y, p.z),
        label: () => '💡 ' + roomName + ' light ' + (light.intensity > .05 ? 'off' : 'on'),
        go() {
          const nextOn = !(light.intensity > .05);
          light.intensity = nextOn ? basePower : 0;
          rocker.rotation.x = nextOn ? -.16 : .16;
          indMat.color.setHex(nextOn ? 0xffce73 : 0x474442);
          tone(nextOn ? 870 : 655, .038, 'triangle', .035);
          tone(nextOn ? 440 : 380, .024, 'sine', .025, .02);
        }
      };
      extraSwitches.push(sw);
    }
  }

  // =========================================================================
  // 8. OPENABLE GARAGE REFRIGERATOR
  // =========================================================================
  let garageFridge = null;
  {
    const fridgeMesh = group.children.find(m =>
      m.isMesh && m.visible && !m.isInstancedMesh && m.geometry.type === 'BoxGeometry' &&
      m.position.z > 8.6 && m.position.x > 4.2 && m.position.y > .6 && m.position.y < 1.1 &&
      m.geometry.parameters.height > 1.55 && m.geometry.parameters.height < 1.95 &&
      m.geometry.parameters.depth > .65 && m.geometry.parameters.depth < 1.05
    );
    if (fridgeMesh) {
      const p = fridgeMesh.position, pr = fridgeMesh.geometry.parameters;
      const frontD = p.x - pr.width / 2, hingeW = p.z + pr.depth / 2 - .03;
      const doorW = pr.depth - .02, doorH = pr.height - .04;
      clearGridBox(room.grid, frontD - 1.1, frontD + .05, p.z - pr.depth / 2 - .1, p.z + pr.depth / 2 + .1);

      const interior = new THREE.Group();
      interior.position.set(frontD - .006, 0, p.z);
      interior.visible = false;
      interior.userData.noBatch = true;
      group.add(interior);
      const back = new THREE.Mesh(new THREE.PlaneGeometry(doorW - .08, doorH - .12), new THREE.MeshBasicMaterial({ color: 0xeaf6ff }));
      back.rotation.y = -Math.PI / 2; back.position.set(0, p.y, 0);
      interior.add(back);
      const shelfMat = std(0xcbe0eb, .25, .2);
      for (const sy of [.42, .78, 1.12, 1.44]) {
        const sh = new THREE.Mesh(new THREE.BoxGeometry(.05, .016, doorW - .1), shelfMat);
        sh.position.set(-.02, sy, 0); interior.add(sh);
      }
      for (const [iy, iz, sx, sy, sz, cHex] of [
        [.54, -.18, .08, .22, .08, 0xf8fbff], [.51, .04, .06, .16, .06, 0xff8c24],
        [.88, -.12, .06, .14, .06, 0xd63329], [.88, .10, .07, .15, .07, 0x3b8c4a],
        [1.22, -.05, .14, .10, .18, 0xe8d9b5],
      ]) {
        const it = new THREE.Mesh(new THREE.BoxGeometry(sx, sy, sz), std(cHex, .45));
        it.position.set(-.03, iy, iz); interior.add(it);
      }

      const hinge = new THREE.Group();
      hinge.position.set(frontD - .015, 0, hingeW);
      hinge.userData.noBatch = true;
      group.add(hinge);
      const doorLeaf = new THREE.Mesh(new THREE.BoxGeometry(.045, doorH, doorW), std(0xa8b0b8, .28, .72));
      doorLeaf.position.set(0, p.y, -doorW / 2); doorLeaf.castShadow = true;
      hinge.add(doorLeaf);
      const seam = new THREE.Mesh(new THREE.BoxGeometry(.052, .022, doorW + .004), std(0x22262a, .6));
      seam.position.set(-.004, 1.19, -doorW / 2); hinge.add(seam);
      for (const hy of [.88, 1.40]) {
        const hdl = new THREE.Mesh(new THREE.BoxGeometry(.04, hy < 1 ? .44 : .26, .035), std(0xc5ccd4, .25, .8));
        hdl.position.set(-.042, hy, -doorW + .09); hinge.add(hdl);
      }

      // Collect original static garage fridge handles & black divider strip (BOTH regular Mesh AND InstancedMesh!)
      // so zero static handles/divider ever float across the open fridge shelves!
      const staticFrontParts = [];
      const staticInstancedParts = [];
      const zeroMat4 = new THREE.Matrix4().makeScale(0, 0, 0);
      const tmpM = new THREE.Matrix4(), tmpP = new THREE.Vector3(), tmpQ = new THREE.Quaternion(), tmpS = new THREE.Vector3();
      for (const m of group.children) {
        if (!m.isMesh || !m.visible || m === fridgeMesh) continue;
        if (m.isInstancedMesh) {
          for (let i = 0; i < m.count; i++) {
            m.getMatrixAt(i, tmpM);
            tmpM.decompose(tmpP, tmpQ, tmpS);
            if (tmpP.x > frontD - .09 && tmpP.x < frontD + .04 && tmpP.z > p.z - pr.depth / 2 - .06 && tmpP.z < p.z + pr.depth / 2 + .06 && tmpP.y > .18 && tmpP.y < 1.85) {
              staticInstancedParts.push({ mesh: m, idx: i, origMat: tmpM.clone() });
            }
          }
          continue;
        }
        const mp = m.position;
        if (mp.x > frontD - .09 && mp.x < frontD + .04 && mp.z > p.z - pr.depth / 2 - .06 && mp.z < p.z + pr.depth / 2 + .06 && mp.y > .18 && mp.y < 1.85) {
          m.userData.noBatch = true;
          staticFrontParts.push(m);
        }
      }

      garageFridge = {
        d: frontD, w: p.z, h: 1.05,
        point: worldPt(frontD, 1.05, p.z),
        hinge, interior, staticFrontParts, staticInstancedParts, zeroMat4, hiddenStatic: false, open: false, progress: 0,
        action: {
          id: 'garage-fridge',
          point: worldPt(frontD, 1.05, p.z),
          label: () => garageFridge.open ? '🧊 Close garage fridge' : '🧊 Open garage fridge',
          go() {
            garageFridge.open = !garageFridge.open;
            tone(garageFridge.open ? 320 : 190, .09, 'triangle', .045);
            if (garageFridge.open) tone(680, .06, 'sine', .022, .05);
          }
        }
      };
    }
  }

  // =========================================================================
  // 9. SECONDARY KEYBOARD CONTROLS:
  //    [R] Sit on chair/stool | [T] Spin stool 360° | [Y] Raise/lower stool
  //    [Z] Sleep in nearby bed | [H] Take off / put on Santa hat
  // =========================================================================
  let lastD = 0, lastW = 0, lastLevel = 1, lastHeading = 0;

  function nearestSeatProp(d, w, level) {
    let best = null, bestDist = 1.5;
    for (const p of props) {
      if (!p.sittable || p === held || p.level !== level) continue;
      const dist = Math.hypot(p.x - d, p.z - w);
      if (dist < bestDist) { bestDist = dist; best = p; }
    }
    return best;
  }

  function nearestBed(d, w, level) {
    if (level !== 2) return null;
    let best = null, bestDist = 2.05;
    for (const b of beds) {
      const dist = Math.hypot((b.triggerD ?? b.d) - d, (b.triggerW ?? b.w) - w);
      if (dist < Math.min(bestDist, b.dist)) { bestDist = dist; best = b; }
    }
    return best;
  }

  function onKey(e) {
    if (e.repeat || e.metaKey || e.ctrlKey || e.altKey || e.defaultPrevented) return;
    const player=api.player;
    if (player && (player.paused || player.mode !== 'ocean' || player.placeId !== 'mv')) return;
    const handle=()=>{ e.preventDefault(); e.stopImmediatePropagation(); };
    if (window.WORLD_INSTRUMENT_OPEN || window.WORLD_INSPECT_OPEN) return;
    if (/INPUT|TEXTAREA/.test(document.activeElement?.tagName || '')) return;

    if (e.code === 'KeyR') {
      const ch = nearestSeatProp(lastD, lastW, lastLevel);
      if (!ch || !api.sitAt) return;
      handle();
      const wp = worldPt(ch.x, ch.y + ch.seatHeight + (ch.seatLift || 0), ch.z);
      const ang = ch.yaw + (ch.spinAngle || 0);
      const fx = Math.cos(ang) * room.nx + Math.sin(ang) * room.ux;
      const fz = -(Math.cos(ang) * room.ny + Math.sin(ang) * room.uy);
      api.sitAt(wp, [fx, fz]);
      tone(420, .06, 'triangle', .035);
      return;
    }

    if (e.code === 'KeyT') {
      const ch = nearestSeatProp(lastD, lastW, lastLevel);
      if (ch && ch.swivel) {
        handle();
        ch.spinVel = 11.5;
        tone(540, .08, 'sine', .03);
        api.banner?.('🔄 Spinning stool!', 'Press Y to raise/lower height, R to sit, G to move.');
        return;
      }
    }

    if (e.code === 'KeyY') {
      const ch = nearestSeatProp(lastD, lastW, lastLevel);
      if (ch && ch.swivel) {
        // Cycle hydraulic height: standard (0) -> high (+0.11) -> low (-0.09) -> standard
        handle();
        ch.seatLiftTarget = ch.seatLiftTarget < -.02 ? 0 : ch.seatLiftTarget > .05 ? -.09 : .11;
        tone(ch.seatLiftTarget > ch.seatLift ? 620 : 340, .14, 'sawtooth', .018);
        const tag = ch.seatLiftTarget > .05 ? 'High' : ch.seatLiftTarget < -.02 ? 'Low' : 'Standard';
        api.banner?.('↕️ Stool height: ' + tag, '');
        return;
      }
    }

    if (e.code === 'KeyZ') {
      const bed = nearestBed(lastD, lastW, lastLevel);
      if (bed) { handle(); lieOnBed(bed, true); return; }
    }

    if (e.code === 'KeyH' && santaHatProp && !held && !wearingSantaHat && lastLevel === santaHatProp.level) {
      if (Math.hypot(santaHatProp.x - lastD, santaHatProp.z - lastW) < 1.65) {
        handle();
        held = santaHatProp;
        tone(340, .07, 'triangle', .042);
        api.banner?.('✋ Carrying Santa hat', 'Walk anywhere and press G to put it down.');
        return;
      }
    }

    if (e.code === 'KeyH' && wearingSantaHat) {
      handle();
      wearingSantaHat = false;
      api.wearSantaHat?.(false);
      if (santaHatProp) {
        santaHatProp.group.visible = true;
        santaHatProp.x = lastD + .45; santaHatProp.z = lastW;
        // Lift +0.37m so draped Santa hat tail & pom-pom rest cleanly ON the floor instead of burying underground!
        santaHatProp.y = (lastLevel === 2 ? y2 : 0) + .37;
        santaHatProp.level = lastLevel;
        santaHatProp.group.position.set(santaHatProp.x, santaHatProp.y, santaHatProp.z);
      }
      tone(300, .07, 'triangle', .035);
      api.banner?.('🎅 Took off Santa hat', 'You can pick it up [H] or put it back on [G].');
    }
  }
  function activate(){
    window.WORLD_HANDS_SUPPORT = chairSupportH;
    window.addEventListener('keydown', onKey, true);
  }
  if(!deferInput) activate();

  // =========================================================================
  // 10. PRIMARY INTERACTION SELECTION
  // =========================================================================
  function select(d, w, level, heading, ray) {
    lastD = d; lastW = w; lastLevel = level; lastHeading = heading;
    const fwd = new THREE.Vector3(Math.cos(heading), 0, Math.sin(heading)).transformDirection(inverse);

    // 10a. Carrying a prop -> Put down cleanly (counter height when standing near kitchen counters!)
    if (held) {
      return {
        id: 'put-down-' + held.id,
        point: worldPt(held.x, held.y + .45, held.z),
        label: () => held.category === 'spoons'
          ? '📦 Put down spoons  (or walk to dishwasher to wash!)'
          : ('📦 Put down ' + held.name),
        go() {
          const dropD = d + fwd.x * held.carryDist;
          const dropW = w + fwd.z * held.carryDist;
          const floorY = level === 2 ? y2 : 0;
          const nearCounter = level === 2 && held.placeOnCounter &&
            ((dropD >= K.d0 && dropD <= K.d1 && dropW <= K.stoveFace + .25) ||
             (dropD >= K.end - .35 && dropD <= K.d1 && dropW >= K.bar0 - .15 && dropW <= K.bar1 + .15));
          const onPatioTable = level === 2 && held.placeOnCounter && dropD >= 13.56 && dropD <= 15.27 && dropW >= 6.10 && dropW <= 7.03;
          held.x = dropD;
          held.y = nearCounter ? y2 + .91 : onPatioTable ? y2 + .78 : (held.wearable === 'santa-hat' ? floorY + .37 : floorY);
          held.z = dropW;
          held.level = level;
          held.yaw = Math.atan2(fwd.z, fwd.x);
          held.group.position.set(held.x, held.y, held.z);
          held.group.rotation.y = -held.yaw;
          tone(210, .08, 'triangle', .045);
          api.banner?.('📦 Placed ' + held.name, held.swivel ? 'R sit · T spin · Y raise/lower · Jump to stand' : held.sittable ? 'Jump on it to stand higher, or press R to sit.' : '');
          held = null;
        }
      };
    }

    // 10b–10h. UNIFIED CROSSHAIR-RAY SELECTION across ALL categories!
    // Every switch, sconce, inspectable, fridge, bed (both lower & upper bunks!),
    // balloon, and movable prop competes cleanly by crosshair ray distance (zero shadowing!).
    const cands = [];
    const addCand = (act, dist, rDist, dot, bias = 0) => {
      const score = ray ? (rDist + dist * .05 + bias) : (dist - dot * .28 + bias);
      cands.push({ act, score });
    };

    // 10b. Wall light switches
    for (const sw of extraSwitches) {
      if (sw.level !== level) continue;
      const dx = sw.d - d, dz = sw.w - w, dist = Math.hypot(dx, dz);
      if (dist > 1.35) continue;
      const dot = dist > .01 ? (dx * fwd.x + dz * fwd.z) / dist : 1;
      const rDist = ray ? ray.distanceToPoint(sw.point) : 0;
      if (ray ? rDist > .18 : dot < .45) continue;
      addCand(sw, dist, rDist, dot, -.02);
    }

    // 10c. Wall sconces & bedside lamps
    for (const sc of sconces) {
      if (sc.level !== level) continue;
      const dx = sc.d - d, dz = sc.w - w, dist = Math.hypot(dx, dz);
      if (dist > 1.75) continue;
      const dot = dist > .01 ? (dx * fwd.x + dz * fwd.z) / dist : 1;
      const rDist = ray ? ray.distanceToPoint(sc.point) : 0;
      if (ray ? rDist > .34 : dot < .48) continue;
      addCand(sc, dist, rDist, dot, 0);
    }

    // 10d. Inspectables (Calendar, Legible Notes, Sunset Painting, Kneel & Read Books)
    for (const ins of inspectables) {
      if (ins.level !== level) continue;
      const dx = ins.d - d, dz = ins.w - w, dist = Math.hypot(dx, dz);
      if (dist > ins.dist) continue;
      const dot = dist > .01 ? (dx * fwd.x + dz * fwd.z) / dist : 1;
      const rDist = ray ? ray.distanceToPoint(ins.point) : 0;
      if (ray ? rDist > .34 : dot < .50) continue;
      addCand(ins, dist, rDist, dot, 0);
    }

    // 10e. Garage refrigerator
    if (garageFridge && level === 1 && w > 7.5 && d > 3.5) {
      const dx = garageFridge.d - d, dz = garageFridge.w - w, dist = Math.hypot(dx, dz);
      const dot = dist > .01 ? (dx * fwd.x + dz * fwd.z) / dist : 1;
      const rDist = ray ? ray.distanceToPoint(garageFridge.point) : 0;
      if (dist < 1.85 && (ray ? rDist < .65 : dot > .35)) {
        addCand(garageFridge.action, dist, rDist, dot, -.04);
      }
    }

    // 10f. Beds & Bunk Beds (BOTH Lower & Upper Bunk independently selectable by crosshair height/ray!)
    if (level === 2) {
      for (const b of beds) {
        const td = b.triggerD ?? b.d, tw = b.triggerW ?? b.w;
        const dx = td - d, dz = tw - w, dist = Math.hypot(dx, dz);
        if (dist > Math.min(2.1, b.dist)) continue;
        const pt = worldPt(td, y2 + (b.triggerH ?? b.topH + .12), tw);
        const dot = dist > .01 ? (dx * fwd.x + dz * fwd.z) / dist : 1;
        const rDist = ray ? ray.distanceToPoint(pt) : 0;
        if (ray ? rDist > .68 : dot < .35) continue;
        addCand({
          id: 'bed-' + b.id,
          point: pt,
          label: () => (b.id === 'bed-bunk-upper' ? '🛏️ Climb into ' : '🛏️ Lie in ') + b.name,
          go: () => lieOnBed(b, false),
        }, dist, rDist, dot, -.02);
      }
    }

    // 10g. Kickable & pickable balloons (ALL rooms & floors!)
    for (const b of balloons) {
      if (b.level !== level) continue;
      const dx = b.mesh.position.x - d, dz = b.mesh.position.z - w, dist = Math.hypot(dx, dz);
      if (dist > 1.65) continue;
      const dot = dist > .01 ? (dx * fwd.x + dz * fwd.z) / dist : 1;
      const pt = worldPt(b.mesh.position.x, b.mesh.position.y, b.mesh.position.z);
      const rDist = ray ? ray.distanceToPoint(pt) : 0;
      if (ray ? rDist > .38 : (dot < .30 && dist >= .72)) continue;
      addCand({
        id: 'kick-' + b.id,
        point: pt,
        label: () => '🎈 Kick balloon',
        go() { kickBalloon(b, fwd.x || (b.mesh.position.x - d), fwd.z || (b.mesh.position.z - w), 1.15); }
      }, dist, rDist, dot, .04);
    }

    // 10h. Movable Props (Santa Hat, White Stools, Chairs, Fern, Kitchen Items, Patio Plants, Pillows)
    for (const p of props) {
      if (p.level !== level || !p.group.visible) continue;
      const dx = p.x - d, dz = p.z - w, dist = Math.hypot(dx, dz);
      if (dist > 1.60) continue;
      const wp = worldPt(p.x, p.y + (p.placeOnCounter ? .15 : .45), p.z);
      const dot = dist > .01 ? (dx * fwd.x + dz * fwd.z) / dist : 1;
      const rDist = ray ? ray.distanceToPoint(wp) : 0;
      if (ray ? rDist > .44 : dot < .38) continue;
      const act = p.wearable === 'santa-hat'
        ? {
            id: 'wear-santa-hat',
            point: worldPt(p.x, p.y + .12, p.z),
            label: () => '🎅 Wear Santa hat · H to carry',
            go() {
              wearingSantaHat = true;
              p.group.visible = false;
              api.wearSantaHat?.(true);
              tone(587, .08, 'triangle', .045);
              tone(784, .11, 'triangle', .04, .06);
              api.banner?.('🎅 Wearing Santa hat!', 'Press H anytime to take it off.');
            }
          }
        : {
            id: 'pickup-' + p.id,
            point: wp,
            label: () => p.swivel ? ('✋ Move ' + p.name) : ('✋ Pick up ' + p.name),
            go() {
              held = p;
              tone(340, .07, 'triangle', .042);
              api.banner?.('✋ Carrying ' + p.name, p.swivel ? 'Place anywhere · R sit · T spin · Y height' : p.sittable ? 'Place anywhere · Press R when near to sit' : p.category === 'spoons' ? 'Carry to the dishwasher to wash, or place anywhere.' : 'Walk anywhere and press G to put it down.');
            }
          };
      addCand(act, dist, rDist, dot, .02);
    }

    if (!cands.length) return null;
    cands.sort((a, b) => a.score - b.score);
    return cands[0].act;
  }

  // =========================================================================
  // 11. PER-FRAME TICK: CARRY, STOOLS, LIGHTING REALISM, FRIDGE, BALLOONS
  // =========================================================================
  let clock = 0;
  let lastLightRatio = -1;
  function tick(dt, d, w, level, extraLight = 0) {
    if (!dt) return;
    clock += dt;
    lastD = d; lastW = w; lastLevel = level;

    // 11a. Real-time day/night window glass & interior artificial-light scaling
    const sunDay = api.sunDay ?? .85;
    let activeLightEnergy = 0, maxLightEnergy = 0;
    for (const hl of houseLights) {
      activeLightEnergy += hl.light.intensity || 0;
      maxLightEnergy += hl.basePower;
    }
    for (const sc of sconces) {
      activeLightEnergy += sc.light.intensity || 0;
      maxLightEnergy += sc.power;
    }
    const litRatio = maxLightEnergy > 0 ? clamp((activeLightEnergy + extraLight * 2.2) / (maxLightEnergy * .55), 0, 1.25) : 0;
    // At night (sunDay=0) with ALL lights & fireplace off, house drops to true 0.0 emissive darkness!
    const envFactor = clamp(.88 * sunDay + .76 * litRatio, 0, 1.06);
    // Exact outdoor bounds (front entry, full front balcony deck w ∈ [3.95, 9.95], back patio strictly outside Bunk Room & Hallway!)
    const patioD = 11.4 + suiteShift;
    const nookW = group.userData.nookSlider?.w ?? 5.46;
    const onPatioOrOutside = (level === 1 && (d < 1.62 || (d < .14 && w >= 4)))
      || (level === 2 && d < 2.22 && w > 3.95 && w < 9.95)
      || (level === 2 && ((d > patioD + .03 && w > 6.05) || (d > 12.10 && w > nookW + .04 && w <= 6.10)));
    const nightW = clamp(1 - sunDay * 2.2, 0, 1);
    const targetAmb = onPatioOrOutside
      ? 1
      : (1 - nightW * (1 - clamp(.02 + .18 * litRatio, .02, .32)));
    const curAmb = window.WORLD_INDOOR_AMBIENT ?? targetAmb;
    window.WORLD_INDOOR_AMBIENT = curAmb + (targetAmb - curAmb) * Math.min(1, dt * 7);
    if (Math.abs(envFactor - lastLightRatio) > .004) {
      lastLightRatio = envFactor;
      for (const tm of trackedMats) {
        tm.mat.emissiveIntensity = tm.baseIntensity * envFactor;
      }
      for (const wg of windowGlassMats) {
        // Sidelight & stairwell windows strictly follow outside sun/night sky!
        wg.mat.emissive.copy(wg.nightColor).lerp(wg.dayColor, sunDay);
        wg.mat.emissiveIntensity = wg.baseIntensity * (.05 + .95 * sunDay);
      }
      for (const bw of basicWindowMats) {
        bw.mat.color.copy(bw.nightColor).lerp(bw.dayColor, sunDay);
      }
      for (const bi of basicIndoorMats) {
        bi.mat.color.copy(bi.baseColor).multiplyScalar(clamp(.06 + .94 * envFactor, .06, 1));
      }
    }

    // 11b. Swivel & pneumatic height animation on kitchen stools
    for (const p of props) {
      if (!p.swivel || !p.seatTopGroup) continue;
      if (Math.abs(p.spinVel) > .01) {
        p.spinAngle += p.spinVel * dt;
        p.spinVel *= Math.exp(-2.8 * dt);
        p.seatTopGroup.rotation.y = p.spinAngle;
      }
      if (Math.abs(p.seatLiftTarget - p.seatLift) > .001) {
        p.seatLift += (p.seatLiftTarget - p.seatLift) * Math.min(1, dt * 8);
        p.seatTopGroup.position.y = p.seatLift;
      }
    }

    // 11c. Update carried prop smoothly in front of player's hands
    if (held) {
      const heading = api.camHead ?? lastHeading;
      const fwd = new THREE.Vector3(Math.cos(heading), 0, Math.sin(heading)).transformDirection(inverse);
      const baseH = level === 2 ? y2 : 0;
      const targetX = d + fwd.x * held.carryDist;
      const targetZ = w + fwd.z * held.carryDist;
      const targetY = baseH + held.carryY + Math.sin(clock * 4) * .016;
      held.x += (targetX - held.x) * Math.min(1, dt * 14);
      held.y += (targetY - held.y) * Math.min(1, dt * 14);
      held.z += (targetZ - held.z) * Math.min(1, dt * 14);
      held.level = level;
      held.group.position.set(held.x, held.y, held.z);
      held.group.rotation.y = -Math.atan2(fwd.z, fwd.x);
    }

    // 11d. Animate garage refrigerator door smoothly
    if (garageFridge) {
      const target = garageFridge.open ? 1 : 0;
      garageFridge.progress += (target - garageFridge.progress) * Math.min(1, dt * 7);
      if (Math.abs(target - garageFridge.progress) < .002) garageFridge.progress = target;
      const p = garageFridge.progress, ease = p * p * (3 - 2 * p);
      garageFridge.hinge.rotation.y = ease * 1.78;
      garageFridge.interior.visible = p > .03;
      const shouldHide = p > .03;
      if (garageFridge.hiddenStatic !== shouldHide) {
        garageFridge.hiddenStatic = shouldHide;
        for (const sf of garageFridge.staticFrontParts) sf.visible = !shouldHide;
        for (const si of garageFridge.staticInstancedParts) {
          si.mesh.setMatrixAt(si.idx, shouldHide ? garageFridge.zeroMat4 : si.origMat);
          si.mesh.instanceMatrix.needsUpdate = true;
        }
      }
    }

    // 11e. Simulate airy buoyant balloon kicks & bounces
    for (const b of balloons) {
      if (b.cooldown > 0) b.cooldown -= dt;
      if (b.level === level && b.cooldown <= 0) {
        const dx = b.mesh.position.x - d, dz = b.mesh.position.z - w;
        const dist = Math.hypot(dx, dz);
        if (dist < b.r + .36 && b.mesh.position.y < b.floorY + 1.45) {
          kickBalloon(b, dx || .5, dz || .5, .95);
        }
      }
      if (!b.airborne) continue;
      b.vy -= 2.35 * dt;
      const drag = Math.exp(-1.55 * dt);
      b.vx *= drag; b.vz *= drag;
      b.vx += Math.sin(clock * 2.4 + b.phase) * .22 * dt;
      b.vz += Math.cos(clock * 2.1 + b.phase) * .22 * dt;
      let nx = b.mesh.position.x + b.vx * dt;
      let ny = b.mesh.position.y + b.vy * dt;
      let nz = b.mesh.position.z + b.vz * dt;
      const minX = b.level === 1 ? 1.84 : .6;
      const maxX = b.level === 1 ? (nz > 1.25 ? 3.46 : 2.98) : 14.8;
      const minZ = .24, maxZ = b.level === 1 ? 3.82 : 9.6;
      if (nx < minX + b.r) { nx = minX + b.r; b.vx = Math.abs(b.vx) * .6; }
      if (nx > maxX - b.r) { nx = maxX - b.r; b.vx = -Math.abs(b.vx) * .6; }
      if (nz < minZ + b.r) { nz = minZ + b.r; b.vz = Math.abs(b.vz) * .6; }
      if (nz > maxZ - b.r) { nz = maxZ - b.r; b.vz = -Math.abs(b.vz) * .6; }
      // Respect solid interior walls on Level 2 so balloons NEVER pass through dining/bedroom walls!
      if (b.level === 2 && room.grid2?.top) {
        const { top, off, cell, m, n } = room.grid2;
        const gi = Math.floor((nx + off) / cell), gj = Math.floor(nz / cell);
        if (gi >= 0 && gi < n && gj >= 0 && gj < m && top[gi * m + gj] >= 1.65) {
          nx = b.mesh.position.x; nz = b.mesh.position.z;
          b.vx = -b.vx * .55; b.vz = -b.vz * .55;
        }
      }
      if (ny > b.ceilY - b.r) { ny = b.ceilY - b.r; b.vy = -Math.abs(b.vy) * .45; }
      if (ny <= b.floorY + b.r) {
        ny = b.floorY + b.r;
        if (Math.abs(b.vy) > .32) { b.vy = Math.abs(b.vy) * .56; tone(185, .04, 'sine', .015); }
        else { b.vy = 0; b.vx *= .85; b.vz *= .85; if (Math.hypot(b.vx, b.vz) < .04) { b.vx = b.vz = 0; b.airborne = false; } }
      }
      b.mesh.position.set(nx, ny, nz);
    }
  }

  function getHeld() { return held; }
  function consumeHeld() {
    if (!held) return null;
    const item = held;
    item.group.visible = false;
    held = null;
    return item;
  }
  function restoreProp(item) {
    if (!item) return;
    item.x = item.homeX ?? item.x;
    item.y = item.baseY ?? item.y;
    item.z = item.homeZ ?? item.z;
    item.group.position.set(item.x, item.y, item.z);
    item.group.visible = true;
  }

  function dispose() {
    closeInspect();
    window.removeEventListener('keydown', onKey, true);
    if (window.WORLD_HANDS_SUPPORT === chairSupportH){
      delete window.WORLD_HANDS_SUPPORT;
      delete window.WORLD_INDOOR_AMBIENT;
    }
    if (wearingSantaHat) api.wearSantaHat?.(false);
    // Restore baseline emissives on clean unmount
    for (const tm of trackedMats) tm.mat.emissiveIntensity = tm.baseIntensity;
    for (const wg of windowGlassMats) {
      wg.mat.emissive.copy(wg.dayColor);
      wg.mat.emissiveIntensity = wg.baseIntensity;
    }
    for (const bw of basicWindowMats) bw.mat.color.copy(bw.dayColor);
    for (const bi of basicIndoorMats) bi.mat.color.copy(bi.baseColor);
    if (garageFridge) {
      for (const sf of garageFridge.staticFrontParts || []) sf.visible = true;
      for (const si of garageFridge.staticInstancedParts || []) {
        si.mesh.setMatrixAt(si.idx, si.origMat);
        si.mesh.instanceMatrix.needsUpdate = true;
      }
    }
  }

  return { select, tick, activate, dispose, getHeld, consumeHeld, restoreProp, props, balloons, extraSwitches, sconces, beds, inspectables, garageFridge };
}
