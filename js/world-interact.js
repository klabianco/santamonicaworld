// Generalized Earthskip Universal Appliances, Openables, Water/Hygiene & Fireplace System.
// Provides reusable interactive primitives (hingedDoor, slidingDrawer, curtainPair, plugAppliance)
// and wires every Finisterra interior & patio fixture dynamically onto furnished rooms.

export function installWorldInteract(THREE, group, room, api = {}) {
  group.updateMatrixWorld(true);
  const y2 = room.y2 || 2.63;
  const plan = group.userData.plan || {};
  const { dining = {}, kitchen = {}, suiteShift = 0, lampWall = 9.1 } = plan;

  const worldPt = (x, y, z) => group.localToWorld(new THREE.Vector3(x, y, z));
  const inverse = group.matrixWorld.clone().invert();
  const std = api.std || ((c, r = .8, m = 0) => new THREE.MeshStandardMaterial({ color: c, roughness: r, metalness: m }));
  const tone = (...a) => api.sfx?.(...a);
  const smoothstep = p => p * p * (3 - 2 * p);
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

  const addedRoots = [];
  const updaters = [];
  const interactables = [];

  function markNoBatch(obj) {
    obj.userData.noBatch = true;
    obj.traverse?.(o => { o.userData.noBatch = true; });
    return obj;
  }

  function addRoot(obj) {
    markNoBatch(obj);
    group.add(obj);
    addedRoots.push(obj);
    return obj;
  }

  function makeBox(parent, sx, sy, sz, x, y, z, mat, cast = false) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(sx, sy, sz), mat);
    m.position.set(x, y, z);
    if (cast) m.castShadow = m.receiveShadow = true;
    m.userData.noBatch = true;
    parent.add(m);
    return m;
  }

  function makeCyl(parent, rt, rb, h, segs, x, y, z, mat) {
    const m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, segs), mat);
    m.position.set(x, y, z);
    m.userData.noBatch = true;
    parent.add(m);
    return m;
  }

  function localBoxOf(obj) {
    if (!obj) return null;
    group.updateMatrixWorld(true);
    const wb = new THREE.Box3().setFromObject(obj);
    if (wb.isEmpty()) return null;
    const lb = new THREE.Box3();
    const { min, max } = wb;
    for (const x of [min.x, max.x])
      for (const y of [min.y, max.y])
        for (const z of [min.z, max.z])
          lb.expandByPoint(new THREE.Vector3(x, y, z).applyMatrix4(inverse));
    return lb;
  }

  // Kitchen layout reference metrics
  const kD0 = kitchen.d0 ?? 10.8;
  const kD1 = kitchen.d1 ?? 14.3;
  const kDoor0 = dining.door0 ?? 2.2;
  const kMidD = (kD0 + kD1) * .5;
  const kMidW = Math.min(2.1, Math.max(1.35, kDoor0 * .78));

  // Detect which horizontal normal of a box faces into the kitchen aisle.
  // Returns { nx, nz, tx, tz, frontPos(along, yOff, outOff), faceW, depth }
  // where (nx, nz) points outward into the room and (tx, tz) = (-nz, nx) runs left-to-right across the front face.
  function faceFrameFromBox(box, refCenter = null, hintPt = null) {
    const cx = (box.min.x + box.max.x) * .5;
    const cz = (box.min.z + box.max.z) * .5;
    const sx = box.max.x - box.min.x;
    const sz = box.max.z - box.min.z;
    let nx = 0, nz = 1;
    if (hintPt) {
      const dx = hintPt.x - cx, dz = hintPt.z - cz;
      if (Math.abs(dx) >= Math.abs(dz)) { nx = Math.sign(dx) || 1; nz = 0; }
      else { nx = 0; nz = Math.sign(dz) || 1; }
    } else if (box.min.z < .48 && sz < sx * 1.65) {
      nx = 0; nz = 1;
    } else if (box.max.x > kD1 - .45 && sx < sz * 1.65) {
      nx = -1; nz = 0;
    } else if (box.min.x < kD0 + .42 && sx < sz * 1.65) {
      nx = 1; nz = 0;
    } else if (box.max.z > 3.25 && sz < sx * 1.65) {
      nx = 0; nz = -1;
    } else {
      const tc = refCenter || { x: kMidD, z: kMidW };
      const dx = tc.x - cx, dz = tc.z - cz;
      if (Math.abs(dx) >= Math.abs(dz)) { nx = Math.sign(dx) || -1; nz = 0; }
      else { nx = 0; nz = Math.sign(dz) || 1; }
    }
    const tx = nz, tz = -nx;
    const faceW = Math.abs(tx) > .5 ? sx : sz;
    const depth = Math.abs(nx) > .5 ? sx : sz;
    const fx = cx + nx * (depth * .5);
    const fz = cz + nz * (depth * .5);
    const yaw = Math.atan2(nx, nz); // local +Z aligns with (nx, nz), local +X aligns with (tx, tz)
    return {
      cx, cz, fx, fz, nx, nz, tx, tz, faceW, depth, yaw,
      minY: box.min.y, maxY: box.max.y, height: box.max.y - box.min.y,
      point(along = 0, y = (box.min.y + box.max.y) * .5, out = 0) {
        return new THREE.Vector3(fx + tx * along + nx * out, y, fz + tz * along + nz * out);
      }
    };
  }

  // Create a local-frame Group anchored at (x, y, z) whose +Z points along (nx, nz)
  // and +X points along (tx, tz) = (nz, -nx) or (-nz, nx) cleanly via yaw = atan2(nx, nz).
  function makeOrientedGroup(x, y, z, nx, nz) {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    g.rotation.y = Math.atan2(nx, nz);
    return addRoot(g);
  }

  function registerInteract(spec) {
    interactables.push(spec);
    return spec;
  }

  // =========================================================================
  // SHARED MATERIALS
  // =========================================================================
  const stainlessMat = std(0xb4bcc4, .28, .74);
  const darkStainless = std(0x525860, .34, .68);
  const chromeMat = std(0xd8dfe6, .18, .86);
  const whiteCabMat = std(0xf2efe8, .55, .04);
  const whiteGlossMat = std(0xf6f6f4, .26, .08);
  const woodTrayMat = std(0xc69f70, .72);
  const darkGlassMat = new THREE.MeshStandardMaterial({ color: 0x182128, roughness: .14, metalness: .38 });
  const rubberMat = std(0x23262a, .85);
  const porcelainMat = std(0xfaf9f5, .24, .05);
  const brassMat = std(0xcba355, .30, .78);

  // =========================================================================
  // GENERALIZED REUSABLE PRIMITIVES
  // 1. hingedDoor  2. slidingDrawer  3. curtainPair  4. plugAppliance
  // =========================================================================

  // Primitive 1: hingedDoor — vertical swing (single or double leaf) OR bottom drop-down tilt (oven/dishwasher)
  function hingedDoor(cfg) {
    const parent = cfg.parent || group;
    const mode = cfg.mode || 'single'; // 'single' | 'double' | 'dropdown'
    const width = cfg.width || .6;
    const height = cfg.height || .7;
    const thick = cfg.thick || .032;
    const openAngle = cfg.openAngle ?? (mode === 'dropdown' ? 1.43 : 1.66);
    const side = cfg.hingeSide ?? 1; // +1 right edge, -1 left edge (in parent's +X along face, +Z outward)
    const speed = cfg.speed || 7.2;
    const anchor = new THREE.Group();
    anchor.position.set(cfg.x || 0, cfg.y || 0, cfg.z || 0);
    markNoBatch(anchor);
    parent.add(anchor);

    let interior = null;
    if (cfg.buildInterior) {
      interior = new THREE.Group();
      interior.visible = !!cfg.initialOpen;
      markNoBatch(interior);
      anchor.add(interior);
      cfg.buildInterior(interior, { width, height });
    }

    const leaves = [];
    if (mode === 'dropdown') {
      const hinge = new THREE.Group();
      hinge.position.set(0, -height * .5, 0);
      anchor.add(hinge);
      if (cfg.buildLeaf) cfg.buildLeaf(hinge, { width, height, thick, leafIndex: 0 });
      else makeBox(hinge, width, height, thick, 0, height * .5, thick * .5, cfg.mat || stainlessMat, true);
      leaves.push({ hinge, axis: 'x', target: openAngle });
    } else if (mode === 'double') {
      const lw = width * .5 - .004;
      for (const [idx, s] of [[-1, -1], [1, 1]].entries()) {
        const hinge = new THREE.Group();
        hinge.position.set(s * width * .5, 0, 0);
        anchor.add(hinge);
        if (cfg.buildLeaf) cfg.buildLeaf(hinge, { width: lw, height, thick, side: s, leafIndex: idx });
        else makeBox(hinge, lw, height, thick, -s * lw * .5, 0, thick * .5, cfg.mat || whiteCabMat, true);
        leaves.push({ hinge, axis: 'y', target: s * openAngle });
      }
    } else {
      const hinge = new THREE.Group();
      hinge.position.set(side * width * .5, 0, 0);
      anchor.add(hinge);
      if (cfg.buildLeaf) cfg.buildLeaf(hinge, { width, height, thick, side, leafIndex: 0 });
      else makeBox(hinge, width, height, thick, -side * width * .5, 0, thick * .5, cfg.mat || whiteCabMat, true);
      leaves.push({ hinge, axis: 'y', target: side * openAngle });
    }

    const inst = {
      anchor, interior, leaves,
      open: !!cfg.initialOpen,
      progress: cfg.initialOpen ? 1 : 0,
      setOpen(v, silent = false) {
        if (inst.open === !!v) return;
        inst.open = !!v;
        if (!silent) {
          if (inst.open) (cfg.onOpenSfx ? cfg.onOpenSfx() : tone(310, .07, 'triangle', .038));
          else (cfg.onCloseSfx ? cfg.onCloseSfx() : tone(195, .07, 'triangle', .038));
        }
        cfg.onToggle?.(inst.open);
      },
      toggle() { inst.setOpen(!inst.open); },
      tick(dt) {
        const target = inst.open ? 1 : 0;
        if (inst.progress !== target) {
          inst.progress += (target - inst.progress) * Math.min(1, dt * speed);
          if (Math.abs(target - inst.progress) < .002) inst.progress = target;
        }
        const e = smoothstep(inst.progress);
        for (const l of leaves) l.hinge.rotation[l.axis] = e * l.target;
        if (interior) interior.visible = inst.progress > .03;
        cfg.onProgress?.(inst.progress, e);
      }
    };
    inst.tick(0);
    updaters.push(dt => inst.tick(dt));
    return inst;
  }

  // Primitive 2: slidingDrawer — smoothly slides out along local +Z of its oriented parent
  function slidingDrawer(cfg) {
    const parent = cfg.parent || group;
    const width = cfg.width || .52;
    const height = cfg.height || .15;
    const depth = cfg.depth || .40;
    const travel = cfg.travel ?? .36;
    const speed = cfg.speed || 8.5;

    const slide = new THREE.Group();
    const baseZ = cfg.z || 0;
    slide.position.set(cfg.x || 0, cfg.y || 0, baseZ);
    markNoBatch(slide);
    parent.add(slide);

    // Drawer face + brushed handle
    makeBox(slide, width, height, .024, 0, 0, .012, cfg.frontMat || whiteCabMat, true);
    makeBox(slide, Math.min(.16, width * .34), .016, .022, 0, .01, .032, cfg.handleMat || chromeMat);

    // Drawer tray box extending backward into cabinet (-Z), revealed as drawer slides +Z
    const tray = new THREE.Group();
    tray.visible = false;
    markNoBatch(tray);
    slide.add(tray);
    const iw = width - .05, ih = height - .03, wallT = .014;
    makeBox(tray, iw, .014, depth, 0, -ih * .5 + .007, -depth * .5, cfg.boxMat || woodTrayMat);
    makeBox(tray, wallT, ih, depth, -iw * .5 + wallT * .5, 0, -depth * .5, cfg.boxMat || woodTrayMat);
    makeBox(tray, wallT, ih, depth, iw * .5 - wallT * .5, 0, -depth * .5, cfg.boxMat || woodTrayMat);
    makeBox(tray, iw, ih, wallT, 0, 0, -depth + wallT * .5, cfg.boxMat || woodTrayMat);

    if (cfg.populate) cfg.populate(tray, { width: iw, height: ih, depth });

    const inst = {
      slide, tray,
      open: false,
      progress: 0,
      toggle() {
        inst.open = !inst.open;
        tone(inst.open ? 250 : 185, .14, 'triangle', .032, 0, inst.open ? 65 : -55);
      },
      tick(dt) {
        const target = inst.open ? 1 : 0;
        if (inst.progress !== target) {
          inst.progress += (target - inst.progress) * Math.min(1, dt * speed);
          if (Math.abs(target - inst.progress) < .002) inst.progress = target;
        }
        const e = smoothstep(inst.progress);
        slide.position.z = baseZ + e * travel;
        tray.visible = inst.progress > .02;
      }
    };
    updaters.push(dt => inst.tick(dt));
    return inst;
  }

  // Primitive 3: curtainPair — 'curtain' (horizontal sliding fabric pair) OR 'blinds' (vertical Venetian slats)
  function curtainPair(cfg) {
    const parent = cfg.parent || group;
    const style = cfg.style || 'curtain'; // 'curtain' | 'blinds'
    const span = cfg.span || 1.9;
    const height = cfg.height || 2.08;
    const speed = cfg.speed || 4.8;
    const root = new THREE.Group();
    root.position.set(cfg.x || 0, cfg.y || 0, cfg.z || 0);
    markNoBatch(root);
    parent.add(root);

    let updateVisual;
    if (style === 'curtain') {
      const rodMat = cfg.rodMat || std(0x2c2622, .42, .58);
      const fabricMat = cfg.fabricMat || std(0xf2ece0, .92);
      const foldMat = cfg.foldMat || std(0xe5ddd0, .94);
      // Curtain rod + finials across top
      const rod = makeCyl(root, .015, .015, span + .22, 10, 0, height * .5 + .03, 0, rodMat);
      rod.rotation.z = Math.PI * .5;
      for (const s of [-1, 1]) {
        const fin = new THREE.Mesh(new THREE.SphereGeometry(.028, 10, 8), rodMat);
        fin.position.set(s * (span * .5 + .12), height * .5 + .03, 0);
        fin.userData.noBatch = true;
        root.add(fin);
      }
      // Two pleated panels anchored at left (-span/2) & right (+span/2), expanding inward toward 0 when closed
      const makePanel = side => {
        const p = new THREE.Group();
        p.position.set(side * (span * .5), 0, .01);
        root.add(p);
        const unitW = span * .505;
        makeBox(p, unitW, height, .026, -side * unitW * .5, 0, 0, fabricMat, true);
        // Subtle vertical pleats for tactile cloth depth
        for (let k = 1; k <= 5; k++) {
          const u = k / 6;
          makeBox(p, .024, height - .02, .036, -side * unitW * u, 0, .006, foldMat);
        }
        return p;
      };
      const leftP = makePanel(-1);
      const rightP = makePanel(1);
      updateVisual = e => {
        const sx = .20 + .80 * e; // 20% gathered width when open -> 100% meeting at center when closed
        leftP.scale.x = sx;
        rightP.scale.x = sx;
      };
    } else {
      // Lowering slatted Venetian blinds
      const railMat = cfg.railMat || whiteCabMat;
      const slatMat = cfg.slatMat || std(0xf6f4ee, .52);
      const cordMat = std(0xd8d4cc, .85);
      makeBox(root, span + .04, .055, .048, 0, height * .5 - .02, 0, railMat);
      const slatCount = cfg.slats || 26;
      const slats = [];
      for (let i = 0; i < slatCount; i++) {
        const sl = makeBox(root, span - .02, .010, .032, 0, height * .5 - .05, 0, slatMat);
        slats.push(sl);
      }
      const bottomBar = makeBox(root, span, .024, .038, 0, height * .5 - .06, 0, railMat);
      const cords = [-span * .32, span * .32].map(cx => makeBox(root, .004, 1, .004, cx, height * .5, 0, cordMat));
      const topY = height * .5 - .055;
      updateVisual = e => {
        const drop = .07 + (height - .09) * e;
        const tilt = .18 + .95 * e; // tilts closed as blinds lower
        for (let i = 0; i < slatCount; i++) {
          const f = (i + .5) / slatCount;
          const sl = slats[i];
          sl.position.y = topY - f * drop;
          sl.rotation.x = tilt;
        }
        bottomBar.position.y = topY - drop - .015;
        for (const c of cords) {
          c.scale.y = drop;
          c.position.y = topY - drop * .5;
        }
      };
    }

    const inst = {
      root,
      closed: !!cfg.initialClosed,
      progress: cfg.initialClosed ? 1 : 0,
      toggle() {
        inst.closed = !inst.closed;
        if (style === 'curtain') {
          tone(inst.closed ? 220 : 280, .18, 'sine', .022, 0, inst.closed ? -40 : 40);
        } else {
          for (let i = 0; i < 4; i++) tone(480 + i * 70, .032, 'triangle', .018, i * .045);
        }
      },
      tick(dt) {
        const target = inst.closed ? 1 : 0;
        if (inst.progress !== target) {
          inst.progress += (target - inst.progress) * Math.min(1, dt * speed);
          if (Math.abs(target - inst.progress) < .002) inst.progress = target;
        }
        updateVisual(smoothstep(inst.progress));
      }
    };
    updateVisual(inst.progress);
    updaters.push(dt => inst.tick(dt));
    return inst;
  }

  // Primitive 4: plugAppliance — visible backsplash outlet, power cord, animated plug head & LED indicator
  function plugAppliance(cfg) {
    const parent = cfg.parent || group;
    const root = new THREE.Group();
    root.position.set(cfg.x || 0, cfg.y || 0, cfg.z || 0);
    markNoBatch(root);
    parent.add(root);

    // Wall duplex outlet plate on backsplash (at z = backZ)
    const backZ = cfg.backZ ?? -.24;
    const outletY = cfg.outletY ?? .20;
    const outletX = cfg.outletX ?? .14;
    makeBox(root, .076, .118, .012, outletX, outletY, backZ + .006, std(0xf4f1e8, .55));
    for (const oy of [-.024, .024]) {
      makeBox(root, .034, .030, .016, outletX, outletY + oy, backZ + .009, std(0xe5e0d5, .62));
      for (const sx of [-.007, .007]) makeBox(root, .003, .010, .018, outletX + sx, outletY + oy + .002, backZ + .010, rubberMat);
    }

    // Animated plug head + cord
    const plugGroup = new THREE.Group();
    root.add(plugGroup);
    makeBox(plugGroup, .030, .036, .034, 0, 0, .017, rubberMat);
    for (const sx of [-.007, .007]) makeBox(plugGroup, .003, .012, .014, sx, 0, -.005, brassMat);

    // Flexible cord connecting appliance back to plug head (2 smooth segments updated cleanly)
    const cordMat = std(0x1f2226, .75);
    const cordSegA = makeCyl(root, .0045, .0045, .18, 6, 0, 0, 0, cordMat);
    const cordSegB = makeCyl(root, .0045, .0045, .18, 6, 0, 0, 0, cordMat);

    // Power LED + optional subtle glow halo (depthWrite: false)
    const ledMat = new THREE.MeshBasicMaterial({ color: cfg.ledColor || 0x34eb7a });
    const led = makeBox(root, .018, .010, .008, cfg.ledX ?? 0, cfg.ledY ?? .09, cfg.ledZ ?? .13, ledMat);
    const haloMat = new THREE.MeshBasicMaterial({ color: cfg.ledColor || 0x34eb7a, transparent: true, opacity: .45, depthWrite: false, blending: THREE.AdditiveBlending });
    const halo = new THREE.Mesh(new THREE.PlaneGeometry(.045, .045), haloMat);
    halo.position.set(led.position.x, led.position.y, led.position.z + .006);
    halo.userData.noBatch = true;
    root.add(halo);

    if (cfg.buildBody) cfg.buildBody(root);

    const pluggedPos = new THREE.Vector3(outletX, outletY - .024, backZ + .016);
    const unpluggedPos = new THREE.Vector3(outletX + .06, .022, backZ + .095);
    const appTail = new THREE.Vector3(0, .06, backZ + .14);
    const midPt = new THREE.Vector3(), pA = new THREE.Vector3(), pB = new THREE.Vector3(), dir = new THREE.Vector3(), up = new THREE.Vector3(0, 1, 0);

    function orientSeg(seg, a, b) {
      dir.subVectors(b, a);
      const len = Math.max(.005, dir.length());
      seg.position.copy(a).add(b).multiplyScalar(.5);
      seg.scale.set(1, len / .18, 1);
      seg.quaternion.setFromUnitVectors(up, dir.divideScalar(len));
    }

    const inst = {
      root,
      plugged: cfg.initialPlugged !== false,
      progress: cfg.initialPlugged !== false ? 1 : 0,
      toggle() {
        inst.plugged = !inst.plugged;
        if (inst.plugged) {
          tone(520, .05, 'triangle', .04);
          tone(880, .07, 'sine', .03, .05);
          api.banner?.(`🔌 ${cfg.name} plugged in`, 'Power LED is on.');
        } else {
          tone(340, .06, 'triangle', .04, 0, -110);
          api.banner?.(`🔌 ${cfg.name} unplugged`, 'Cord pulled safely from the wall outlet.');
        }
      },
      tick(dt) {
        const target = inst.plugged ? 1 : 0;
        if (inst.progress !== target) {
          inst.progress += (target - inst.progress) * Math.min(1, dt * 10);
          if (Math.abs(target - inst.progress) < .003) inst.progress = target;
        }
        const e = smoothstep(inst.progress);
        plugGroup.position.lerpVectors(unpluggedPos, pluggedPos, e);
        plugGroup.rotation.set((1 - e) * 1.15, (1 - e) * .55, 0);
        pA.copy(appTail);
        pB.copy(plugGroup.position).add(new THREE.Vector3(0, 0, .024));
        midPt.copy(pA).lerp(pB, .5);
        midPt.y = Math.max(.012, midPt.y - .045);
        orientSeg(cordSegA, pA, midPt);
        orientSeg(cordSegB, midPt, pB);
        ledMat.color.setHex(inst.plugged ? (cfg.ledColor || 0x34eb7a) : 0x3d4044);
        halo.visible = inst.plugged;
      }
    };
    inst.tick(0);
    updaters.push(dt => inst.tick(dt));
    return inst;
  }

  // =========================================================================
  // 1. KITCHEN REFRIGERATOR & WATER/ICE DISPENSER
  // =========================================================================
  {
    const fridgeObj = group.getObjectByName('kitchen-fridge');
    const trayObj = group.getObjectByName('freezer-tray');
    const fridgeBox = localBoxOf(fridgeObj) || new THREE.Box3(
      new THREE.Vector3(kD0 + .34, y2, Math.max(.18, kDoor0 - 1.02)),
      new THREE.Vector3(kD0 + 1.10, y2 + 1.82, Math.max(.96, kDoor0 - .22))
    );
    const trayBox = localBoxOf(trayObj);
    const trayCenter = trayBox ? trayBox.getCenter(new THREE.Vector3()) : null;
    const fFrame = faceFrameFromBox(fridgeBox, { x: kMidD, z: kMidW }, trayCenter);

    // Anchor at fridge front center
    const fAnchor = makeOrientedGroup(fFrame.fx, y2 + fFrame.height * .5, fFrame.fz, fFrame.nx, fFrame.nz);
    const doorW = clamp(fFrame.faceW, .72, 1.05);
    const doorH = clamp(fFrame.height - .04, 1.55, 1.92);

    // Determine which side (in fAnchor local X) has the freezer dispenser tray
    let trayLocalX = -doorW * .26;
    let trayLocalY = .12;
    if (trayCenter) {
      const dx = trayCenter.x - fFrame.fx;
      const dz = trayCenter.z - fFrame.fz;
      trayLocalX = clamp(dx * fFrame.tx + dz * fFrame.tz, -doorW * .38, doorW * .38);
      trayLocalY = clamp(trayCenter.y - (y2 + fFrame.height * .5), -.35, .45);
    }
    const fridgeSide = trayLocalX <= 0 ? 1 : -1; // swing main fridge door away from dispenser side
    const mainDoorW = doorW * .56;
    const mainDoorCenterX = fridgeSide * (doorW * .5 - mainDoorW * .5);

    const fridgeLightMat = new THREE.MeshBasicMaterial({ color: 0xe6f7ff });
    const fridgeDoor = hingedDoor({
      parent: fAnchor,
      mode: 'single',
      x: mainDoorCenterX,
      y: 0,
      z: .012,
      width: mainDoorW,
      height: doorH,
      thick: .042,
      hingeSide: fridgeSide,
      openAngle: 1.75, // 100 degrees!
      onOpenSfx() { tone(310, .09, 'triangle', .042); tone(660, .06, 'sine', .022, .05); },
      onCloseSfx() { tone(185, .09, 'triangle', .045); },
      buildInterior(intG, { width, height }) {
        // Cool glowing refrigerator interior recess right behind the swinging door
        makeBox(intG, width - .03, height - .06, .016, 0, 0, -.002, fridgeLightMat);
        const haloMat = new THREE.MeshBasicMaterial({ color: 0xbfeaff, transparent: true, opacity: .34, depthWrite: false, blending: THREE.AdditiveBlending });
        const glowP = new THREE.Mesh(new THREE.PlaneGeometry(width + .18, height + .12), haloMat);
        glowP.position.set(0, 0, .012);
        glowP.userData.noBatch = true;
        intG.add(glowP);
        // 4 glass shelves + milk, produce crisper, drinks
        const shelfMat = new THREE.MeshStandardMaterial({ color: 0xcbe8f5, roughness: .18, metalness: .15, transparent: true, opacity: .75, depthWrite: false });
        const ys = [-height * .33, -height * .11, height * .11, height * .31];
        for (const sy of ys) makeBox(intG, width - .06, .014, .09, 0, sy, .04, shelfMat);
        // Milk jug, OJ carton, soda cans, produce apples & greens, water pitcher
        const items = [
          [-.11, ys[2] + .10, .08, .19, .07, 0xfbfdff], // milk
          [.02,  ys[2] + .09, .07, .17, .07, 0xff9424], // orange juice
          [.12,  ys[2] + .06, .06, .12, .06, 0x4ca6e8], // blue yogurt/drink
          [-.12, ys[1] + .06, .06, .11, .06, 0xd8322c], // red soda
          [-.04, ys[1] + .06, .06, .11, .06, 0x35964c], // green juice
          [.08,  ys[1] + .05, .14, .09, .07, 0xefe0ba], // meal prep box
          [-.09, ys[0] + .07, .16, .12, .08, 0x58a846], // produce lettuce/greens
          [.09,  ys[0] + .05, .07, .07, .07, 0xd9382e], // red apples
          [0,    ys[3] + .06, .18, .10, .07, 0xf2e8c9], // butter & eggs
        ];
        for (const [ix, iy, sx, sy, sz, c] of items) makeBox(intG, sx, sy, sz, ix, iy, .045, std(c, .42));
      },
      buildLeaf(hinge, { width, height, thick, side }) {
        makeBox(hinge, width, height, thick, -side * width * .5, 0, thick * .5, stainlessMat, true);
        // Vertical brushed stainless bar handle near the opening edge
        makeBox(hinge, .026, .58, .036, -side * (width - .065), .06, thick + .022, chromeMat);
        for (const py of [-.20, .20]) makeBox(hinge, .022, .022, .03, -side * (width - .065), .06 + py, thick + .012, darkStainless);
      }
    });

    // Water & Ice Dispenser FX anchored at the freezer tray
    const dispGroup = new THREE.Group();
    dispGroup.position.set(trayLocalX, trayLocalY, .025);
    markNoBatch(dispGroup);
    fAnchor.add(dispGroup);
    // Crisp dark dispenser recess & spout nozzle (subtle overlay so it's always visible)
    makeBox(dispGroup, .18, .25, .022, 0, .02, .004, darkStainless);
    makeCyl(dispGroup, .012, .009, .03, 8, 0, .105, .022, chromeMat);
    // Chilled glass cup that appears while dispensing
    const cupMat = new THREE.MeshStandardMaterial({ color: 0xdff5ff, roughness: .12, metalness: .1, transparent: true, opacity: .62, depthWrite: false });
    const dispCup = makeCyl(dispGroup, .036, .028, .10, 12, 0, -.045, .024, cupMat);
    dispCup.visible = false;
    // Animated cold water stream
    const streamMat = new THREE.MeshBasicMaterial({ color: 0x9be7ff, transparent: true, opacity: .78, depthWrite: false, blending: THREE.AdditiveBlending });
    const waterStream = makeCyl(dispGroup, .0065, .009, .14, 8, 0, .025, .022, streamMat);
    waterStream.visible = false;
    // 6 translucent tumbling ice cubes
    const iceMat = new THREE.MeshBasicMaterial({ color: 0xdaf6ff, transparent: true, opacity: .74, depthWrite: false });
    const iceCubes = Array.from({ length: 6 }, (_, i) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(.022, .022, .022), iceMat);
      m.visible = false;
      m.userData.noBatch = true;
      dispGroup.add(m);
      return { mesh: m, delay: i * .22, offX: ((i % 3) - 1) * .012, offZ: ((i % 2) - .5) * .01 };
    });

    let dispTimer = 0;
    let dispSfxT = 0;
    function triggerWaterIce() {
      dispTimer = 2.2;
      dispSfxT = 0;
      // Crisp ice-clink + refreshing water pour SFX
      tone(2200, .045, 'sine', .038, 0);
      tone(2850, .040, 'triangle', .032, .16);
      tone(2420, .045, 'sine', .035, .36);
      tone(3100, .038, 'triangle', .028, .58);
      tone(420, .45, 'sine', .018, .08, 180);
      const item = { e: '🧊', n: 'Ice water', act: 'drink', bites: 4, water: true };
      if (api.give) {
        api.give(item);
        api.banner?.('🧊 Ice water dispensed!', 'Chilled water with fresh ice cubes.');
      } else {
        api.homeFood?.(item);
      }
    }

    updaters.push(dt => {
      if (dispTimer <= 0) return;
      dispTimer = Math.max(0, dispTimer - dt);
      const active = dispTimer > 0;
      dispCup.visible = active;
      const elapsed = 2.2 - dispTimer;
      waterStream.visible = active && elapsed < 1.85;
      if (waterStream.visible) {
        const pulse = .85 + .25 * Math.sin(elapsed * 32);
        waterStream.scale.set(pulse, 1, pulse);
        streamMat.opacity = .55 + .25 * Math.sin(elapsed * 22);
      }
      if (active) {
        dispSfxT -= dt;
        if (dispSfxT <= 0 && elapsed < 1.6) {
          dispSfxT = .28;
          tone(2100 + Math.random() * 900, .032, 'sine', .024);
        }
      }
      for (const ic of iceCubes) {
        const u = (elapsed - ic.delay) / .48;
        if (active && u >= 0 && u <= 1.2) {
          ic.mesh.visible = true;
          const fall = clamp(u, 0, 1);
          const bounce = u > 1 ? Math.sin((u - 1) * Math.PI * 5) * .012 : 0;
          ic.mesh.position.set(ic.offX, .095 - fall * fall * .145 + bounce, .024 + ic.offZ);
          ic.mesh.rotation.set(elapsed * 6 + ic.delay, elapsed * 5, 0);
        } else {
          ic.mesh.visible = false;
        }
      }
    });

    // Register Fridge Door Action + Water/Ice Dispenser Action
    const fridgePtLocal = fFrame.point(mainDoorCenterX, y2 + 1.05, .04);
    registerInteract({
      id: 'kitchen-fridge',
      level: 2,
      d: fridgePtLocal.x, w: fridgePtLocal.z, y: fridgePtLocal.y,
      point: worldPt(fridgePtLocal.x, fridgePtLocal.y, fridgePtLocal.z),
      reach: 1.9,
      rayRadius: .52,
      minDot: .25,
      label: () => fridgeDoor.open ? '🧊 Close kitchen fridge' : '🧊 Open kitchen fridge',
      go: () => fridgeDoor.toggle(),
    });

    const dispPtLocal = fFrame.point(trayLocalX, y2 + fFrame.height * .5 + trayLocalY, .05);
    registerInteract({
      id: 'water-ice-dispenser',
      level: 2,
      d: dispPtLocal.x, w: dispPtLocal.z, y: dispPtLocal.y,
      point: worldPt(dispPtLocal.x, dispPtLocal.y, dispPtLocal.z),
      reach: 1.75,
      rayRadius: .36,
      minDot: .32,
      priority: .08,
      label: () => '💧 Water & ice dispenser',
      go: triggerWaterIce,
    });
  }

  // =========================================================================
  // 2. KITCHEN DRAWERS, CABINETS, OVEN, MICROWAVE, DISHWASHER & PLUGS
  // =========================================================================
  {
    const prepObj = group.getObjectByName('prep-top');
    const rangeObj = group.getObjectByName('range');
    const rangeTopObj = group.getObjectByName('range-top');
    const microObj = group.getObjectByName('range-microwave');
    const fridgeCabObj = group.getObjectByName('fridge-cabinet');

    // 2a. Prep-Top Drawers & Pluggable Appliances (Rice Cooker + Toaster)
    const prepBox = localBoxOf(prepObj) || new THREE.Box3(
      new THREE.Vector3(kD0 + 1.15, y2 + .86, .08),
      new THREE.Vector3(kD0 + 2.35, y2 + .92, .72)
    );
    const pFrame = faceFrameFromBox(prepBox, { x: kMidD, z: kMidW });
    const prepBase = makeOrientedGroup(pFrame.fx, y2, pFrame.fz, pFrame.nx, pFrame.nz);
    const prepSpan = clamp(pFrame.faceW, .85, 2.2);
    const counterH = clamp(prepBox.max.y - y2, .84, .96);

    // Two interactive utensil drawers under prep-top
    const drawerOffsets = prepSpan >= 1.15 ? [-prepSpan * .24, prepSpan * .24] : [0];
    drawerOffsets.forEach((ox, idx) => {
      const dw = Math.min(.52, prepSpan / drawerOffsets.length - .06);
      const drawer = slidingDrawer({
        parent: prepBase,
        x: ox,
        y: counterH - .14,
        z: .006,
        width: dw,
        height: .14,
        depth: .38,
        travel: .36,
        populate(tray, { width, depth }) {
          // Neatly arranged kitchen spoons, forks, knives & wooden spoon!
          makeBox(tray, .01, .03, depth - .04, -width * .16, -.03, -depth * .5, woodTrayMat);
          makeBox(tray, .01, .03, depth - .04, width * .16, -.03, -depth * .5, woodTrayMat);
          for (let s = 0; s < 4; s++) {
            const sx = -width * .34 + s * .026;
            makeBox(tray, .012, .006, .18, sx, -.042, -.16, chromeMat);
            const bowl = makeCyl(tray, .016, .014, .006, 8, sx, -.040, -.255, chromeMat);
            bowl.scale.set(.75, 1, 1.35);
          }
          for (let f = 0; f < 4; f++) {
            const fx = -.045 + f * .026;
            makeBox(tray, .010, .006, .19, fx, -.042, -.17, stainlessMat);
          }
          // Wooden cooking spoon & whisk in right slot
          makeBox(tray, .014, .010, .24, width * .30, -.040, -.18, std(0xa87848, .78));
          makeBox(tray, .034, .010, .052, width * .30, -.038, -.30, std(0xa87848, .78));
        }
      });
      const ptL = pFrame.point(ox, y2 + counterH - .14, .05);
      registerInteract({
        id: 'kitchen-drawer-' + idx,
        level: 2,
        d: ptL.x, w: ptL.z, y: ptL.y,
        point: worldPt(ptL.x, ptL.y, ptL.z),
        reach: 1.75,
        rayRadius: .34,
        minDot: .30,
        label: () => drawer.open ? '🥄 Close utensil drawer' : '🥄 Open utensil drawer',
        go: () => drawer.toggle(),
      });
    });

    // Pluggable Rice Cooker & Toaster along prep-top
    const riceObj = group.getObjectByName('rice-cooker') || group.getObjectByName('kitchen-rice-cooker');
    const toasterObj = group.getObjectByName('toaster') || group.getObjectByName('kitchen-toaster');
    const appSpan = Math.min(.38, prepSpan * .28);
    const backOffset = -(pFrame.depth - .04);

    const riceApp = plugAppliance({
      parent: prepBase,
      name: 'rice cooker',
      x: -appSpan,
      y: counterH,
      z: -pFrame.depth * .45,
      backZ: backOffset + pFrame.depth * .45,
      outletX: -.11,
      outletY: .22,
      ledColor: 0x42f57b,
      ledX: 0, ledY: .095, ledZ: .115,
      buildBody: riceObj ? null : root => {
        // Compact modern white & stainless rice cooker
        makeCyl(root, .112, .106, .17, 16, 0, .085, 0, whiteGlossMat);
        makeCyl(root, .114, .114, .035, 16, 0, .18, 0, stainlessMat);
        makeCyl(root, .024, .024, .014, 10, 0, .20, .02, darkStainless);
        makeBox(root, .072, .052, .018, 0, .09, .106, darkStainless);
      }
    });
    const ricePt = pFrame.point(-appSpan, y2 + counterH + .14, -.12);
    registerInteract({
      id: 'plug-rice-cooker',
      level: 2,
      d: ricePt.x, w: ricePt.z, y: ricePt.y,
      point: worldPt(ricePt.x, ricePt.y, ricePt.z),
      reach: 1.75,
      rayRadius: .32,
      minDot: .32,
      priority: .04,
      label: () => riceApp.plugged ? '🔌 Unplug rice cooker' : '🔌 Plug in rice cooker',
      go: () => riceApp.toggle(),
    });

    const toasterApp = plugAppliance({
      parent: prepBase,
      name: 'toaster',
      x: appSpan,
      y: counterH,
      z: -pFrame.depth * .45,
      backZ: backOffset + pFrame.depth * .45,
      outletX: .11,
      outletY: .22,
      ledColor: 0xffa834,
      ledX: -.04, ledY: .055, ledZ: .088,
      buildBody: toasterObj ? null : root => {
        // Classic brushed chrome 2-slice toaster with dark toast slots & lever
        makeBox(root, .22, .155, .145, 0, .08, 0, stainlessMat, true);
        makeBox(root, .16, .012, .022, 0, .158, -.026, rubberMat);
        makeBox(root, .16, .012, .022, 0, .158, .026, rubberMat);
        makeBox(root, .026, .016, .028, .06, .10, .082, rubberMat);
      }
    });
    const toasterPt = pFrame.point(appSpan, y2 + counterH + .12, -.12);
    registerInteract({
      id: 'plug-toaster',
      level: 2,
      d: toasterPt.x, w: toasterPt.z, y: toasterPt.y,
      point: worldPt(toasterPt.x, toasterPt.y, toasterPt.z),
      reach: 1.75,
      rayRadius: .32,
      minDot: .32,
      priority: .04,
      label: () => toasterApp.plugged ? '🔌 Unplug toaster' : '🔌 Plug in toaster',
      go: () => toasterApp.toggle(),
    });

    // 2b. Kitchen Cabinets along fridge-cabinet & range-top (swing open 95° showing stacked white plates & mugs!)
    function addDishCabinet(id, labelWord, cBox, yLow, yHigh, preferDouble = true) {
      const cFrame = faceFrameFromBox(cBox, { x: kMidD, z: kMidW });
      const cw = clamp(cFrame.faceW, .48, 1.15);
      const ch = clamp(yHigh - yLow, .42, .82);
      const cy = (yLow + yHigh) * .5;
      const anchor = makeOrientedGroup(cFrame.fx, cy, cFrame.fz, cFrame.nx, cFrame.nz);
      const cab = hingedDoor({
        parent: anchor,
        mode: preferDouble && cw >= .62 ? 'double' : 'single',
        width: cw,
        height: ch,
        thick: .024,
        z: .008,
        openAngle: 1.66, // 95 deg!
        buildInterior(intG, { width, height }) {
          makeBox(intG, width - .04, height - .04, .016, 0, 0, -.004, std(0xe8e2d5, .85));
          makeBox(intG, width - .05, .018, .12, 0, -.04, .04, woodTrayMat);
          // Stacked white ceramic plates on bottom shelf
          for (let p = 0; p < 5; p++) {
            makeCyl(intG, .095, .088, .014, 14, -width * .22, -height * .36 + p * .018, .045, porcelainMat);
          }
          // Colorful coffee mugs on middle shelf
          const mugCols = [0x3b86b8, 0xd86248, 0x5ea368, 0xf2c94c];
          for (let m = 0; m < 3; m++) {
            const mx = -width * .24 + m * .115;
            makeCyl(intG, .034, .032, .076, 10, mx, .008, .045, std(mugCols[m % mugCols.length], .35));
          }
          // Stacked bowls on right
          for (let b = 0; b < 3; b++) {
            makeCyl(intG, .072, .046, .032, 12, width * .20, -height * .34 + b * .030, .045, porcelainMat);
          }
        },
        buildLeaf(hinge, { width: lw, height: lh, thick, side }) {
          makeBox(hinge, lw, lh, thick, -side * lw * .5, 0, thick * .5, whiteCabMat, true);
          makeBox(hinge, lw - .06, lh - .06, .006, -side * lw * .5, 0, thick + .002, std(0xeae5da, .65));
          makeBox(hinge, .016, .11, .022, -side * (lw - .042), -lh * .22, thick + .016, chromeMat);
        }
      });
      const pt = cFrame.point(0, cy, .04);
      registerInteract({
        id,
        level: 2,
        d: pt.x, w: pt.z, y: pt.y,
        point: worldPt(pt.x, pt.y, pt.z),
        reach: 1.9,
        rayRadius: .42,
        minDot: .26,
        label: () => cab.open ? `🍽 Close ${labelWord}` : `🍽 Open ${labelWord}`,
        go: () => cab.toggle(),
      });
      return cab;
    }

    const fcBox = localBoxOf(fridgeCabObj) || new THREE.Box3(
      new THREE.Vector3(kD0 + 1.25, y2 + 1.42, .08),
      new THREE.Vector3(kD0 + 2.25, y2 + 2.12, .46)
    );
    addDishCabinet('kitchen-upper-cabinet', 'upper cabinet', fcBox, Math.max(y2 + 1.38, fcBox.min.y), Math.min(y2 + 2.25, Math.max(fcBox.max.y, fcBox.min.y + .58)), true);

    const rtBox = localBoxOf(rangeTopObj) || new THREE.Box3(
      new THREE.Vector3(kD0 + 3.05, y2 + .10, .08),
      new THREE.Vector3(kD0 + 3.65, y2 + .78, .68)
    );
    const rtLow = rtBox.min.y > y2 + .55 ? y2 + .10 : Math.max(y2 + .08, rtBox.min.y);
    const rtHigh = rtBox.min.y > y2 + .55 ? y2 + .74 : Math.min(y2 + .84, rtBox.max.y);
    addDishCabinet('kitchen-lower-cabinet', 'kitchen cabinet', rtBox, rtLow, rtHigh, true);

    // 2c. Oven (range) — pulls oven door down 0 -> 82 deg revealing warm glowing interior racks!
    const rangeBox = localBoxOf(rangeObj) || new THREE.Box3(
      new THREE.Vector3(kD0 + 2.38, y2, .08),
      new THREE.Vector3(kD0 + 3.16, y2 + .92, .74)
    );
    const rFrame = faceFrameFromBox(rangeBox, { x: kMidD, z: kMidW });
    const ovenW = clamp(rFrame.faceW - .06, .58, .80);
    const ovenH = .54;
    const ovenAnchor = makeOrientedGroup(rFrame.fx, y2 + .44, rFrame.fz, rFrame.nx, rFrame.nz);
    const ovenGlowMat = new THREE.MeshBasicMaterial({ color: 0xff8a2b, transparent: true, opacity: .38, depthWrite: false, blending: THREE.AdditiveBlending });
    const ovenDoor = hingedDoor({
      parent: ovenAnchor,
      mode: 'dropdown',
      z: .012,
      width: ovenW,
      height: ovenH,
      thick: .038,
      openAngle: 1.43, // 82 degrees!
      onOpenSfx() { tone(160, .14, 'triangle', .045, 0, -40); tone(380, .07, 'sine', .022, .06); },
      onCloseSfx() { tone(140, .11, 'triangle', .048, 0, -30); },
      buildInterior(intG, { width, height }) {
        // Warm glowing oven cavity
        makeBox(intG, width - .06, height - .06, .016, 0, 0, -.005, new THREE.MeshBasicMaterial({ color: 0xffb35c }));
        const glow = new THREE.Mesh(new THREE.PlaneGeometry(width + .22, height + .18), ovenGlowMat);
        glow.position.set(0, 0, .018);
        glow.userData.noBatch = true;
        intG.add(glow);
        // Glowing bottom bake element coil
        makeBox(intG, width - .14, .014, .014, 0, -height * .36, .035, new THREE.MeshBasicMaterial({ color: 0xff5a1a }));
        // Two metallic oven wire racks
        for (const ry of [-.08, .10]) {
          makeBox(intG, width - .08, .009, .14, 0, ry, .055, chromeMat);
          for (let rx = -width * .36; rx <= width * .36; rx += .065) {
            makeBox(intG, .006, .007, .14, rx, ry, .055, chromeMat);
          }
        }
        // Golden baking pan on lower rack
        makeBox(intG, .28, .022, .12, 0, -.062, .055, std(0xb8844c, .4, .5));
      },
      buildLeaf(hinge, { width, height, thick }) {
        makeBox(hinge, width, height, thick, 0, height * .5, thick * .5, stainlessMat, true);
        makeBox(hinge, width - .14, height - .18, .01, 0, height * .46, thick + .004, darkGlassMat);
        makeBox(hinge, width - .10, .026, .034, 0, height - .065, thick + .022, chromeMat);
      }
    });
    const ovenPt = rFrame.point(-.08, y2 + .52, .05);
    registerInteract({
      id: 'kitchen-oven',
      level: 2,
      d: ovenPt.x, w: ovenPt.z, y: ovenPt.y,
      point: worldPt(ovenPt.x, ovenPt.y, ovenPt.z),
      reach: 1.85,
      rayRadius: .42,
      minDot: .26,
      label: () => ovenDoor.open ? '🔥 Close oven' : '🔥 Open oven',
      go: () => ovenDoor.toggle(),
    });

    // 2d. Microwave (range-microwave) — swings open 0 -> 95 deg with warm turntable light + beep!
    const microBox = localBoxOf(microObj) || new THREE.Box3(
      new THREE.Vector3(rangeBox.min.x, y2 + 1.48, rangeBox.min.z),
      new THREE.Vector3(rangeBox.max.x, y2 + 1.86, Math.min(rangeBox.max.z, rangeBox.min.z + .44))
    );
    const mFrame = faceFrameFromBox(microBox, { x: kMidD, z: kMidW });
    const microW = clamp(mFrame.faceW * .76, .44, .64);
    const microH = clamp(mFrame.height - .04, .30, .42);
    const microAnchor = makeOrientedGroup(mFrame.fx, (microBox.min.y + microBox.max.y) * .5, mFrame.fz, mFrame.nx, mFrame.nz);
    let turntable = null;
    const microDoor = hingedDoor({
      parent: microAnchor,
      mode: 'single',
      x: -mFrame.faceW * .08,
      z: .012,
      width: microW,
      height: microH,
      thick: .028,
      hingeSide: -1,
      openAngle: 1.66, // 95 deg
      onOpenSfx() {
        tone(2120, .09, 'sine', .042);
        tone(2120, .09, 'sine', .036, .12);
      },
      onCloseSfx() { tone(240, .07, 'triangle', .042); },
      buildInterior(intG, { width, height }) {
        makeBox(intG, width - .05, height - .05, .014, 0, 0, -.004, new THREE.MeshBasicMaterial({ color: 0xfff0c2 }));
        const mGlow = new THREE.Mesh(new THREE.PlaneGeometry(width + .14, height + .12),
          new THREE.MeshBasicMaterial({ color: 0xffe296, transparent: true, opacity: .35, depthWrite: false, blending: THREE.AdditiveBlending }));
        mGlow.position.set(0, 0, .015);
        mGlow.userData.noBatch = true;
        intG.add(mGlow);
        turntable = new THREE.Group();
        turntable.position.set(0, -height * .34, .055);
        intG.add(turntable);
        const plateMat = new THREE.MeshStandardMaterial({ color: 0xeaf6ff, roughness: .14, transparent: true, opacity: .78, depthWrite: false });
        makeCyl(turntable, .11, .11, .012, 14, 0, 0, 0, plateMat);
        makeCyl(turntable, .036, .032, .068, 10, .02, .04, 0, std(0xd96645, .35)); // warm mug inside
      },
      buildLeaf(hinge, { width, height, thick, side }) {
        makeBox(hinge, width, height, thick, -side * width * .5, 0, thick * .5, stainlessMat, true);
        makeBox(hinge, width - .10, height - .09, .008, -side * width * .5, 0, thick + .004, darkGlassMat);
        makeBox(hinge, .022, height - .08, .026, -side * (width - .04), 0, thick + .018, chromeMat);
      }
    });
    updaters.push(dt => { if (turntable && microDoor.open) turntable.rotation.y += dt * 1.4; });
    const microPt = mFrame.point(.10, (microBox.min.y + microBox.max.y) * .5, .05);
    registerInteract({
      id: 'kitchen-microwave',
      level: 2,
      d: microPt.x, w: microPt.z, y: microPt.y,
      point: worldPt(microPt.x, microPt.y, microPt.z),
      reach: 1.9,
      rayRadius: .36,
      minDot: .26,
      label: () => microDoor.open ? '📻 Close microwave' : '📻 Open microwave',
      go: () => microDoor.toggle(),
    });

    // 2e. Dishwasher (beside kitchen sink near d ≈ (kitchen.d1 || 14.3) - 0.6, w ≈ 1.45)
    const dwObj = group.getObjectByName('kitchen-dishwasher') || group.getObjectByName('dishwasher');
    const dwBox = localBoxOf(dwObj) || new THREE.Box3(
      new THREE.Vector3(kD1 - .62, y2, 1.13),
      new THREE.Vector3(kD1 - .02, y2 + .86, 1.77)
    );
    const dwFrame = faceFrameFromBox(dwBox, { x: kMidD, z: 1.45 });
    const dwW = clamp(dwFrame.faceW - .02, .56, .66);
    const dwH = .72;
    const dwAnchor = makeOrientedGroup(dwFrame.fx, y2 + .42, dwFrame.fz, dwFrame.nx, dwFrame.nz);
    const dwLedMat = new THREE.MeshBasicMaterial({ color: 0x3b444d });
    let dwSpoonsGroup = null;
    const dwDoor = hingedDoor({
      parent: dwAnchor,
      mode: 'dropdown',
      z: .012,
      width: dwW,
      height: dwH,
      thick: .038,
      openAngle: 1.46, // 84 deg drop down
      onOpenSfx() { tone(260, .10, 'triangle', .04, 0, -50); },
      onCloseSfx() { tone(190, .09, 'triangle', .044); },
      buildInterior(intG, { width, height }) {
        makeBox(intG, width - .05, height - .06, .016, 0, 0, -.004, std(0x9ca4ac, .35, .65));
        // Lower & upper dish racks
        for (const ry of [-.20, .14]) {
          makeBox(intG, width - .09, .014, .18, 0, ry, .08, std(0xdde2e6, .5));
        }
        // White plates standing in lower rack
        for (let i = -3; i <= 2; i++) {
          const pl = makeCyl(intG, .095, .095, .012, 12, i * .055, -.11, .085, porcelainMat);
          pl.rotation.z = Math.PI * .5;
        }
        // Cups in upper rack
        for (let i = -2; i <= 2; i++) {
          makeCyl(intG, .032, .028, .068, 10, i * .085, .185, .08, porcelainMat);
        }
        // Utensil basket with dirty/clean spoons!
        makeBox(intG, .11, .09, .08, width * .30, -.15, .10, std(0x6c757d, .6));
        dwSpoonsGroup = new THREE.Group();
        intG.add(dwSpoonsGroup);
        for (let s = 0; s < 5; s++) {
          const sp = makeBox(dwSpoonsGroup, .010, .12, .006, width * .26 + s * .018, -.08, .10 + (s % 2) * .014, chromeMat);
          sp.rotation.z = (s - 2) * .08;
        }
      },
      buildLeaf(hinge, { width, height, thick }) {
        makeBox(hinge, width, height, thick, 0, height * .5, thick * .5, stainlessMat, true);
        makeBox(hinge, width - .12, .024, .028, 0, height - .075, thick + .018, chromeMat);
        makeBox(hinge, .028, .012, .008, width * .34, height - .032, thick + .005, dwLedMat);
      }
    });

    let dwWashT = 0;
    let dwWashSfxT = 0;
    function startDishWash() {
      dwDoor.setOpen(false);
      dwWashT = 6.0;
      dwWashSfxT = 0;
      dwLedMat.color.setHex(0x36d1ff);
      tone(640, .08, 'sine', .038);
      tone(840, .10, 'sine', .034, .09);
      api.banner?.('🍽 Washing spoons & dishes…', '6-second rinse & sanitize cycle started.');
    }

    updaters.push((dt, d, w, level) => {
      if (dwWashT <= 0) return;
      dwWashT -= dt;
      dwWashSfxT -= dt;
      const near = level === 2 && Math.hypot(d - dwFrame.fx, w - dwFrame.fz) < 5.5;
      if (dwWashSfxT <= 0 && dwWashT > .2) {
        dwWashSfxT = .34;
        if (near) {
          // Soothing rhythmic water-wash swish audio
          const vol = .018 * clamp(1 - Math.hypot(d - dwFrame.fx, w - dwFrame.fz) / 5.5, .25, 1);
          tone(210 + Math.random() * 90, .28, 'sine', vol, 0, 65);
          tone(520 + Math.random() * 240, .18, 'triangle', vol * .55, .08, -90);
        }
      }
      if (dwWashT <= 0) {
        dwWashT = 0;
        dwLedMat.color.setHex(0x3ce879);
        tone(784, .12, 'triangle', .045, 0);
        tone(1046, .16, 'triangle', .045, .12);
        tone(1318, .22, 'sine', .042, .25);
        api.banner?.('✨ Dishes & spoons sparkling clean!', 'Freshly washed and ready to put away.');
      }
    });

    const dwPt = dwFrame.point(0, y2 + .52, .05);
    registerInteract({
      id: 'kitchen-dishwasher',
      level: 2,
      d: dwPt.x, w: dwPt.z, y: dwPt.y,
      point: worldPt(dwPt.x, dwPt.y, dwPt.z),
      reach: 1.9,
      rayRadius: .46,
      minDot: .26,
      label: () => dwWashT > 0
        ? `🧼 Washing dishes (${Math.ceil(dwWashT)}s)…`
        : dwDoor.open
          ? '🍽 Load spoons & wash dishes'
          : '🍽 Open dishwasher',
      go() {
        if (dwWashT > 0) {
          api.banner?.('🧼 Dishwasher running', `${Math.ceil(dwWashT)}s remaining on the wash cycle.`);
          return;
        }
        if (!dwDoor.open) dwDoor.setOpen(true);
        else startDishWash();
      }
    });
  }

  // =========================================================================
  // 3. LAUNDRY LOUVERED BIFOLD SHUTTERS -> WASHER & DRYER PAIR
  //    d ≈ 12.11, w ∈ [3.75, 5.10], level = 2
  // =========================================================================
  {
    const shutterD = 12.11;
    const wMin = 3.75, wMax = 5.10, wMid = (wMin + wMax) * .5;

    // Discover existing louvered shutter meshes near x ∈ [11.98..12.24], z ∈ [3.70..5.15], y > y2
    const foundShutters = [];
    group.traverse(o => {
      if (!o.isMesh || !o.visible || o.isInstancedMesh) return;
      if (addedRoots.some(r => r === o || r.getObjectById?.(o.id))) return;
      const b = localBoxOf(o);
      if (!b) return;
      const cx = (b.min.x + b.max.x) * .5;
      const cz = (b.min.z + b.max.z) * .5;
      const sx = b.max.x - b.min.x;
      const sy = b.max.y - b.min.y;
      const sz = b.max.z - b.min.z;
      if (cx > 11.96 && cx < 12.26 && cz > 3.68 && cz < 5.18 && b.min.y >= y2 - .08 && b.max.y <= y2 + 2.45 && sx < .22 && sy > .15 && sz < 1.55) {
        o.userData.noBatch = true;
        foundShutters.push({ mesh: o, origPos: o.position.clone(), origScale: o.scale.clone(), side: cz < wMid ? -1 : 1 });
      }
    });

    // Fallback bifold shutter visual if mv-room.bin doesn't contain matching planes
    const fallbackShutters = [];
    if (!foundShutters.length) {
      const louverMat = std(0xf2efe8, .66);
      const slatDark = std(0xd8d2c6, .74);
      for (const side of [-1, 1]) {
        const panel = new THREE.Group();
        panel.position.set(shutterD, y2 + 1.04, side < 0 ? wMin + .02 : wMax - .02);
        addRoot(panel);
        const pw = (wMax - wMin) * .5 - .02;
        makeBox(panel, .036, 2.04, pw, 0, 0, -side * pw * .5, louverMat, true);
        for (let ly = -.84; ly <= .84; ly += .09) {
          makeBox(panel, .042, .022, pw - .10, 0, ly, -side * pw * .5, slatDark);
        }
        fallbackShutters.push({ panel, side });
      }
    }

    // Build front-load Washer & Dryer pair recessed inside d ≈ 11.5..12.05, w ∈ [3.85, 5.0]
    const laundryRoot = addRoot(new THREE.Group());
    const drums = [];
    const cycleLeds = [];
    const unitSpecs = [
      { w: 4.12, name: 'washer', soapDrawer: true, ledHex: 0x36c8ff, clothes: [0x2f6fb3, 0xe8e4dc, 0xd84c4c] },
      { w: 4.73, name: 'dryer',  soapDrawer: false, ledHex: 0xffa638, clothes: [0xf2c94c, 0x4ca868, 0xe8e4dc] },
    ];
    for (const u of unitSpecs) {
      const ug = new THREE.Group();
      ug.position.set(11.77, y2, u.w);
      laundryRoot.add(ug);
      // White appliance body (0.54 depth along d, 0.88 tall, 0.56 wide along w)
      makeBox(ug, .54, .88, .56, 0, .44, 0, whiteGlossMat, true);
      // Control panel bezel on top front (+x faces out toward d = 12.11!)
      makeBox(ug, .026, .13, .54, .272, .805, 0, std(0xe5e8ec, .42));
      // Rotary cycle dial
      const dial = makeCyl(ug, .032, .032, .022, 12, .288, .805, 0, chromeMat);
      dial.rotation.z = Math.PI * .5;
      // Glowing LED cycle status indicator
      const ledMat = new THREE.MeshBasicMaterial({ color: 0x48525c });
      makeBox(ug, .012, .024, .062, .288, .805, .14, ledMat);
      cycleLeds.push({ mat: ledMat, activeHex: u.ledHex });
      // Pull-out soap dispenser drawer (washer)
      if (u.soapDrawer) {
        makeBox(ug, .016, .085, .14, .282, .805, -.17, whiteCabMat);
        makeBox(ug, .014, .014, .06, .292, .805, -.17, chromeMat);
      }
      // Circular chrome-rimmed dark glass front drum door
      const bezel = new THREE.Mesh(new THREE.TorusGeometry(.185, .022, 10, 24), chromeMat);
      bezel.rotation.y = Math.PI * .5;
      bezel.position.set(.276, .43, 0);
      bezel.userData.noBatch = true;
      ug.add(bezel);
      const glassDisc = makeCyl(ug, .175, .175, .016, 20, .272, .43, 0,
        new THREE.MeshStandardMaterial({ color: 0x16202a, roughness: .12, metalness: .32, transparent: true, opacity: .72, depthWrite: false }));
      glassDisc.rotation.z = Math.PI * .5;
      // Spinning inner drum with colorful tumbling clothes!
      const drum = new THREE.Group();
      drum.position.set(.242, .43, 0);
      ug.add(drum);
      const drumBack = makeCyl(ug, .165, .165, .012, 18, .225, .43, 0, std(0x3a424c, .4, .6));
      drumBack.rotation.z = Math.PI * .5;
      u.clothes.forEach((cHex, ci) => {
        const a = (ci / u.clothes.length) * Math.PI * 2;
        const cl = new THREE.Mesh(new THREE.SphereGeometry(.062, 8, 6), std(cHex, .88));
        cl.scale.set(.5, 1.1, .9);
        cl.position.set(0, Math.sin(a) * .08, Math.cos(a) * .08);
        cl.userData.noBatch = true;
        drum.add(cl);
      });
      drums.push({ group: drum, baseW: u.w, phase: u.soapDrawer ? 0 : 1.7 });
    }
    // Overhead laundry shelf with detergent jug & fabric softener
    makeBox(laundryRoot, .36, .028, 1.24, 11.74, y2 + 1.38, wMid, whiteCabMat);
    makeCyl(laundryRoot, .065, .072, .22, 10, 11.78, y2 + 1.50, 4.08, std(0xf26422, .45)); // orange detergent
    makeCyl(laundryRoot, .055, .062, .19, 10, 11.78, y2 + 1.49, 4.30, std(0x52a8e8, .45)); // blue softener
    makeBox(laundryRoot, .24, .14, .28, 11.78, y2 + 1.46, 4.74, std(0xeae4d6, .8));        // folded towels

    let laundryOpen = false;
    let laundryProg = 0;
    let laundryRunning = false;
    let laundryRunT = 0;
    let laundrySfxT = 0;

    function toggleLaundryShutters() {
      laundryOpen = !laundryOpen;
      tone(laundryOpen ? 300 : 210, .14, 'triangle', .04, 0, laundryOpen ? 60 : -50);
    }

    function toggleWasherDryer() {
      laundryRunning = !laundryRunning;
      if (laundryRunning) {
        laundryRunT = 18.0;
        tone(523, .08, 'triangle', .04, 0);
        tone(659, .08, 'triangle', .04, .08);
        tone(784, .10, 'triangle', .04, .16);
        api.banner?.('🌀 Washer & dryer running!', 'Fresh laundry tumbling cleanly.');
      } else {
        laundryRunT = 0;
        tone(340, .09, 'triangle', .035, 0, -90);
        api.banner?.('🧺 Washer & dryer paused', '');
      }
    }

    updaters.push((dt, d, w, level) => {
      const target = laundryOpen ? 1 : 0;
      if (laundryProg !== target) {
        laundryProg += (target - laundryProg) * Math.min(1, dt * 6.5);
        if (Math.abs(target - laundryProg) < .002) laundryProg = target;
      }
      const e = smoothstep(laundryProg);
      for (const s of foundShutters) {
        // Smoothly fold & slide existing shutter panels out to the left & right edges
        const targetZ = s.side < 0 ? wMin + .03 : wMax - .03;
        s.mesh.position.z = s.origPos.z + (targetZ - s.origPos.z) * e;
        s.mesh.scale.z = s.origScale.z * (1 - .86 * e);
        s.mesh.visible = laundryProg < .96;
      }
      for (const fb of fallbackShutters) {
        fb.panel.rotation.y = -fb.side * e * 1.65;
        fb.panel.scale.z = 1 - .35 * e;
      }
      laundryRoot.visible = laundryProg > .04 || laundryRunning;

      if (laundryRunning) {
        laundryRunT -= dt;
        for (const dr of drums) dr.group.rotation.x += dt * (4.6 + dr.phase * .5);
        for (const l of cycleLeds) l.mat.color.setHex(l.activeHex);
        laundrySfxT -= dt;
        const dist = level === 2 ? Math.hypot(d - 12.1, w - wMid) : 99;
        if (laundrySfxT <= 0) {
          laundrySfxT = .42;
          if (dist < 6.0) {
            const muffle = laundryOpen ? 1 : .42;
            const vol = .018 * muffle * clamp(1 - dist / 6.0, .2, 1);
            tone(118 + Math.sin(laundryRunT * 5) * 14, .34, 'sine', vol);
          }
        }
        if (laundryRunT <= 0) {
          laundryRunning = false;
          for (const l of cycleLeds) l.mat.color.setHex(0x48525c);
          if (dist < 10) {
            tone(784, .11, 'sine', .04, 0);
            tone(988, .12, 'sine', .04, .12);
            tone(1175, .18, 'sine', .04, .24);
            api.banner?.('✨ Laundry cycle complete!', 'Warm, fresh clothes ready to fold.');
          }
        }
      } else {
        for (const l of cycleLeds) l.mat.color.setHex(laundryOpen ? 0x62707c : 0x3b424a);
      }
    });

    registerInteract({
      id: 'laundry-shutters',
      level: 2,
      d: shutterD + .08, w: wMid, y: y2 + 1.48,
      point: worldPt(shutterD + .08, y2 + 1.48, wMid),
      reach: 1.95,
      rayRadius: .62,
      minDot: .22,
      label: () => laundryOpen ? '🧺 Close laundry shutters' : '🧺 Open laundry shutters',
      go: toggleLaundryShutters,
    });

    registerInteract({
      id: 'laundry-washer-dryer',
      level: 2,
      d: 11.98, w: wMid, y: y2 + .55,
      point: worldPt(11.98, y2 + .55, wMid),
      reach: 1.65,
      rayRadius: .48,
      minDot: .32,
      priority: .06,
      enabled: () => laundryOpen && laundryProg > .45,
      label: () => laundryRunning ? '⏹ Stop washer & dryer' : '🌀 Run washer & dryer',
      go: toggleWasherDryer,
    });
  }

  // =========================================================================
  // 4. HALLWAY BOARD-GAME LINEN CABINET
  //    End of hall near d ≈ 11.2..11.4, w ∈ [5.1, 6.0], level = 2
  // =========================================================================
  {
    const cabObj = group.getObjectByName('linen-cabinet') || group.getObjectByName('board-game-cabinet') || group.getObjectByName('hall-cabinet');
    const cabBox = localBoxOf(cabObj);
    const cabD = cabBox ? cabBox.min.x : 11.24;
    const cabW0 = cabBox ? Math.max(5.05, cabBox.min.z) : 5.14;
    const cabW1 = cabBox ? Math.min(6.05, cabBox.max.z) : 5.96;
    const cabWMid = (cabW0 + cabW1) * .5;
    const cabW = clamp(cabW1 - cabW0, .68, .92);
    const cabH = 1.96;

    // Faces -d back down the hallway!
    const cabAnchor = makeOrientedGroup(cabD, y2 + cabH * .5 + .04, cabWMid, -1, 0);
    const gameCab = hingedDoor({
      parent: cabAnchor,
      mode: 'double',
      width: cabW,
      height: cabH,
      thick: .028,
      z: .008,
      openAngle: 1.68, // 96 deg
      buildInterior(intG, { width, height }) {
        // Recessed cabinet back & 4 crisp shelves
        makeBox(intG, width - .04, height - .04, .016, 0, 0, -.26, std(0xeee9df, .86));
        makeBox(intG, .02, height - .04, .26, -width * .5 + .01, 0, -.13, whiteCabMat);
        makeBox(intG, .02, height - .04, .26, width * .5 - .01, 0, -.13, whiteCabMat);
        const shelfYs = [-.68, -.26, .16, .56];
        for (const sy of shelfYs) makeBox(intG, width - .05, .022, .26, 0, sy, -.13, whiteCabMat);

        // Colorful stacked board game boxes (Monopoly, Catan, Chess, Ticket to Ride, Clue, Scrabble)
        const games = [
          // Lower-mid shelf: Monopoly & Ticket to Ride stack
          [-.04, shelfYs[1] + .045, .42, .062, .22, 0xd6322c], // red Monopoly-style box
          [.02,  shelfYs[1] + .108, .38, .058, .21, 0x2665ad], // blue Ticket-to-Ride-style box
          [-.02, shelfYs[1] + .166, .34, .052, .20, 0x2e8b4e], // green classic board game
          // Mid shelf: Catan & Chess & Scrabble
          [-.06, shelfYs[2] + .048, .32, .068, .21, 0xe88324], // warm orange Catan-style box
          [.04,  shelfYs[2] + .112, .30, .054, .21, 0x7c2d3b], // burgundy Scrabble-style box
          [-.02, shelfYs[2] + .164, .34, .042, .21, 0x282624], // classic dark Chess box
          // Bottom shelf: vertical colorful game boxes + puzzles
          [-.22, shelfYs[0] + .16, .065, .28, .20, 0xf2c230],
          [-.14, shelfYs[0] + .15, .060, .26, .20, 0x8a4baf],
          [-.06, shelfYs[0] + .16, .068, .28, .20, 0x28969e],
          [.04,  shelfYs[0] + .14, .060, .24, .20, 0xe0587a],
          [.15,  shelfYs[0] + .15, .085, .26, .20, 0x3b6cb8],
          // Top shelf: neat folded linen towels
          [-.14, shelfYs[3] + .07, .24, .11, .21, 0xf7f5ef],
          [.14,  shelfYs[3] + .07, .24, .11, .21, 0xc8d8c8],
        ];
        for (const [gx, gy, sx, sy, sz, cHex] of games) {
          makeBox(intG, sx, sy, sz, gx, gy, -.12, std(cHex, .52));
          // Crisp white title stripe on front edge of each game box
          makeBox(intG, sx * .72, Math.min(.022, sy * .42), .004, gx, gy, -.12 + sz * .5 + .002, std(0xfaf8f2, .6));
        }
      },
      buildLeaf(hinge, { width: lw, height: lh, thick, side }) {
        makeBox(hinge, lw, lh, thick, -side * lw * .5, 0, thick * .5, whiteCabMat, true);
        for (const py of [-.45, .45]) makeBox(hinge, lw - .09, .68, .006, -side * lw * .5, py, thick + .002, std(0xe7e3da, .65));
        makeCyl(hinge, .014, .014, .024, 10, -side * (lw - .045), -.05, thick + .014, chromeMat).rotation.x = Math.PI * .5;
      }
    });

    const gamePt = worldPt(cabD - .06, y2 + 1.15, cabWMid);
    registerInteract({
      id: 'board-game-cabinet',
      level: 2,
      d: cabD - .06, w: cabWMid, y: y2 + 1.15,
      point: gamePt,
      reach: 1.9,
      rayRadius: .52,
      minDot: .26,
      label: () => gameCab.open ? '🎲 Close board game cabinet' : '🎲 Open board game cabinet',
      go: () => gameCab.toggle(),
    });
  }

  // =========================================================================
  // 5. SECOND BEDROOM (BUNK ROOM) DOOR
  //    d ≈ 9.82 + suiteShift, w ≈ 6.14, level = 2
  // =========================================================================
  {
    const doorD = 9.82 + suiteShift;
    const doorWPos = 6.14;
    const leafW = .82;
    const leafH = 2.04;

    // Oriented group facing +w (into bunk room); local +X runs along -d, so hinge at one jamb
    const bDoorBase = makeOrientedGroup(doorD, y2 + leafH * .5, doorWPos, 0, 1);
    const bunkDoor = hingedDoor({
      parent: bDoorBase,
      mode: 'single',
      width: leafW,
      height: leafH,
      thick: .042,
      hingeSide: 1,
      openAngle: 1.606, // 92 degrees swinging inward into the bunk room (+Z)
      initialOpen: true, // starts open so player can walk right through!
      onOpenSfx() {
        tone(560, .035, 'square', .022); // latch click
        tone(250, .09, 'triangle', .036, .03);
      },
      onCloseSfx() {
        tone(175, .08, 'triangle', .045);
        tone(680, .035, 'square', .026, .05); // crisp latch click!
      },
      buildLeaf(hinge, { width, height, thick, side }) {
        const cx = -side * width * .5;
        makeBox(hinge, width, height, thick, cx, 0, 0, whiteCabMat, true);
        // Classic 6-panel molded bedroom door trim on both sides
        const panelMat = std(0xe8e4db, .62);
        for (const fz of [-thick * .5 - .003, thick * .5 + .003]) {
          for (const py of [-.56, .12, .66]) {
            const ph = py > .5 ? .34 : .52;
            for (const px of [-.18, .18]) makeBox(hinge, .28, ph, .005, cx + px, py, fz, panelMat);
          }
          // Brushed nickel doorknob & rosette on both faces
          const kx = -side * (width - .085);
          makeCyl(hinge, .028, .028, .012, 12, kx, -.08, fz, chromeMat).rotation.x = Math.PI * .5;
          const knob = new THREE.Mesh(new THREE.SphereGeometry(.028, 10, 8), chromeMat);
          knob.position.set(kx, -.08, fz + Math.sign(fz) * .034);
          knob.userData.noBatch = true;
          hinge.add(knob);
        }
      }
    });

    const bDoorPt = worldPt(doorD, y2 + 1.05, doorWPos);
    registerInteract({
      id: 'bunk-bedroom-door',
      level: 2,
      d: doorD, w: doorWPos, y: y2 + 1.05,
      point: bDoorPt,
      reach: 1.85,
      rayRadius: .55,
      minDot: .22,
      label: () => bunkDoor.open ? '🚪 Close bedroom door' : '🚪 Open bedroom door',
      go: () => bunkDoor.toggle(),
    });
  }

  // =========================================================================
  // 6. PATIO CURTAINS & LIVING ROOM BLINDS / SLIDERS
  // =========================================================================
  {
    // 6a. Bunk / Back Patio Curtains (d ≈ 11.24 + suiteShift, w ∈ [6.65, 8.75])
    const curD = 11.20 + suiteShift;
    const curWMid = (6.65 + 8.75) * .5;
    const curSpan = 8.75 - 6.65;
    const curBase = makeOrientedGroup(curD, y2 + 1.10, curWMid, -1, 0);
    const patioCurtains = curtainPair({
      parent: curBase,
      style: 'curtain',
      span: curSpan,
      height: 2.12,
      initialClosed: false,
    });
    registerInteract({
      id: 'patio-curtains',
      level: 2,
      d: curD, w: curWMid, y: y2 + 1.35,
      point: worldPt(curD, y2 + 1.35, curWMid),
      reach: 2.15,
      rayRadius: .75,
      minDot: .22,
      label: () => patioCurtains.closed ? '🪟 Open patio curtains' : '🪟 Close patio curtains',
      go: () => patioCurtains.toggle(),
    });

    // 6b. Living Room Patio Blinds (d ≈ 2.24, w ∈ [4.4, 6.2])
    const blD = 2.34;
    const blWMid = (4.4 + 6.2) * .5;
    const blSpan = 6.2 - 4.4 - .06;
    const blBase = makeOrientedGroup(blD, y2 + 1.06, blWMid, 1, 0);
    const lrBlinds = curtainPair({
      parent: blBase,
      style: 'blinds',
      span: blSpan,
      height: 2.04,
      slats: 28,
      initialClosed: false,
    });
    registerInteract({
      id: 'living-room-blinds',
      level: 2,
      d: blD, w: blWMid, y: y2 + 1.35,
      point: worldPt(blD, y2 + 1.35, blWMid),
      reach: 2.15,
      rayRadius: .75,
      minDot: .22,
      label: () => lrBlinds.closed ? '🪟 Open living room blinds' : '🪟 Close living room blinds',
      go: () => lrBlinds.toggle(),
    });
  }

  // =========================================================================
  // 7. LIVING ROOM FIREPLACE (d ≈ 2.72, w ≈ 3.70, y = y2 + 0.12)
  // =========================================================================
  let fireExtraLight = 0;
  {
    const fpObj = group.getObjectByName('fireplace') || group.getObjectByName('living-fireplace') || group.getObjectByName('hearth');
    const fpBox = localBoxOf(fpObj);
    const fpD = fpBox ? (fpBox.min.x + fpBox.max.x) * .5 : 2.72;
    const fpW = fpBox ? (fpBox.min.z + fpBox.max.z) * .5 : 3.70;
    const fpY = y2 + .12;

    const fpRoot = addRoot(new THREE.Group());
    fpRoot.position.set(fpD, fpY, fpW);

    // Iron fireplace grate
    const ironMat = std(0x1f2124, .55, .65);
    makeBox(fpRoot, .58, .024, .34, 0, .05, 0, ironMat);
    for (const gx of [-.24, -.08, .08, .24]) makeBox(fpRoot, .022, .07, .022, gx, .025, .14, ironMat);

    // Stacked firewood logs
    const barkMat = std(0x4a3121, .92);
    const charMat = std(0x241c18, .96);
    const logSpecs = [
      [.062, .52, 0, .11, -.05, .08, Math.PI * .5, .10],
      [.056, .48, -.03, .11, .06, -.06, Math.PI * .45, -.12],
      [.050, .44, .04, .18, .00, .28, Math.PI * .52, .35],
      [.046, .40, -.05, .19, -.02, -.25, Math.PI * .42, -.30],
    ];
    for (const [rad, len, x, y, z, rx, ry, rz] of logSpecs) {
      const lg = makeCyl(fpRoot, rad * .9, rad, len, 8, x, y, z, barkMat);
      lg.rotation.set(rx, ry, rz);
      const ch = makeCyl(fpRoot, rad * .86, rad * .95, len * .45, 7, x, y - .005, z, charMat);
      ch.rotation.set(rx, ry, rz);
    }

    // Glowing red-orange embers (always present, glow intensifies when lit)
    const emberMat = new THREE.MeshBasicMaterial({ color: 0x2a140d });
    const embers = [];
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2 + (i % 3) * .3;
      const r = .06 + (i % 4) * .045;
      const em = new THREE.Mesh(new THREE.DodecahedronGeometry(.028 + (i % 3) * .009, 0), emberMat);
      em.position.set(Math.cos(a) * r, .075 + (i % 2) * .016, Math.sin(a) * r * .65);
      em.userData.noBatch = true;
      fpRoot.add(em);
      embers.push(em);
    }
    const emberHaloMat = new THREE.MeshBasicMaterial({
      color: 0xff5a16, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending
    });
    const emberHalo = new THREE.Mesh(new THREE.PlaneGeometry(.76, .52), emberHaloMat);
    emberHalo.rotation.x = -Math.PI * .5;
    emberHalo.position.set(0, .09, .02);
    emberHalo.userData.noBatch = true;
    fpRoot.add(emberHalo);

    // 7 animated flickering flame tongues (depthWrite: false, additive glow!)
    const flameColors = [0xff4b12, 0xff6e1a, 0xff9824, 0xffc63d, 0xff6218, 0xffa62e, 0xffe27a];
    const flames = flameColors.map((hex, i) => {
      const fMat = new THREE.MeshBasicMaterial({
        color: hex, transparent: true, opacity: .82, depthWrite: false, blending: THREE.AdditiveBlending
      });
      const baseH = i === 3 || i === 6 ? .34 : .24 + (i % 3) * .05;
      const baseR = i === 3 || i === 6 ? .068 : .052 + (i % 2) * .018;
      const cone = new THREE.Mesh(new THREE.ConeGeometry(baseR, baseH, 7, 1, true), fMat);
      const ox = (i - 3) * .062;
      const oz = ((i % 3) - 1) * .038;
      cone.position.set(ox, .14 + baseH * .45, oz);
      cone.visible = false;
      cone.userData.noBatch = true;
      fpRoot.add(cone);
      return { mesh: cone, mat: fMat, ox, oz, baseH, phase: i * 1.37, freq: 8.5 + i * 1.4 };
    });

    // 8 rising warm ember sparks
    const sparkMat = new THREE.MeshBasicMaterial({ color: 0xffc24d, transparent: true, opacity: .85, depthWrite: false, blending: THREE.AdditiveBlending });
    const sparks = Array.from({ length: 8 }, (_, i) => {
      const m = new THREE.Mesh(new THREE.SphereGeometry(.010, 5, 4), sparkMat);
      m.visible = false;
      m.userData.noBatch = true;
      fpRoot.add(m);
      return { mesh: m, ph: i / 8, x0: ((i % 5) - 2) * .07, z0: ((i % 3) - 1) * .04 };
    });

    // Real warm flickering orange PointLight (color: 0xff7a26, distance: 9)
    const fireLight = new THREE.PointLight(0xff7a26, 0, 9, 1.5);
    fireLight.position.set(0, .38, .28); // nudged gently into living room so hearth walls don't occlude it
    fireLight.userData.noBatch = true;
    fpRoot.add(fireLight);

    let fireLit = false;
    let fireIntensity = 0;
    let fireClock = 0;
    let crackleT = 0;
    const emberCol = new THREE.Color();

    updaters.push((dt, d, w, level) => {
      fireClock += dt;
      const target = fireLit ? 1 : 0;
      fireIntensity += (target - fireIntensity) * Math.min(1, dt * (fireLit ? 3.2 : 4.5));
      if (Math.abs(target - fireIntensity) < .002) fireIntensity = target;

      const flicker = .88 + .12 * Math.sin(fireClock * 11.3) + .08 * Math.sin(fireClock * 19.7 + 1.1) + .05 * Math.cos(fireClock * 27.1);
      const active = fireIntensity > .01;

      emberCol.setRGB(
        .16 + .84 * fireIntensity * clamp(flicker, .75, 1.15),
        .07 + .34 * fireIntensity * clamp(flicker, .75, 1.15),
        .05 + .04 * fireIntensity
      );
      emberMat.color.copy(emberCol);
      emberHaloMat.opacity = fireIntensity * .55 * flicker;
      emberHalo.visible = active;

      for (const f of flames) {
        f.mesh.visible = active;
        if (!active) continue;
        const w1 = Math.sin(fireClock * f.freq + f.phase);
        const w2 = Math.cos(fireClock * (f.freq * 1.43) + f.phase * 2);
        const sy = fireIntensity * (.72 + .34 * Math.abs(w1) + .16 * w2);
        const sx = fireIntensity * (.85 + .22 * w2);
        f.mesh.scale.set(sx, sy, sx);
        f.mesh.position.set(f.ox + w2 * .018, .12 + f.baseH * .44 * sy, f.oz + w1 * .014);
        f.mesh.rotation.set(w1 * .14, fireClock * 2.2 + f.phase, w2 * .18);
        f.mat.opacity = clamp(fireIntensity * (.65 + .25 * Math.abs(w1)), 0, .92);
      }

      for (const sp of sparks) {
        sp.mesh.visible = active;
        if (!active) continue;
        const u = (fireClock * .55 + sp.ph) % 1;
        sp.mesh.position.set(
          sp.x0 + Math.sin(u * 9 + sp.ph * 12) * .045,
          .14 + u * .62,
          sp.z0 + Math.cos(u * 7 + sp.ph * 8) * .035
        );
        sp.mesh.scale.setScalar(fireIntensity * (1 - u * .8));
      }

      fireLight.intensity = fireIntensity * 3.1 * flicker;
      fireExtraLight = fireIntensity * (.65 + .05 * (flicker - .9));

      if (fireLit && level === 2) {
        crackleT -= dt;
        const dist = Math.hypot(d - fpD, w - fpW);
        if (crackleT <= 0 && dist < 7.5) {
          crackleT = .28 + Math.random() * .48;
          const vol = .018 * clamp(1 - dist / 7.5, .15, 1);
          tone(1200 + Math.random() * 1800, .024, 'square', vol * .65);
          if (Math.random() < .35) tone(95 + Math.random() * 30, .22, 'sine', vol * .8);
        }
      }
    });

    registerInteract({
      id: 'living-room-fireplace',
      level: 2,
      d: fpD, w: fpW + .15, y: y2 + .45,
      point: worldPt(fpD, y2 + .45, fpW + .15),
      reach: 2.35,
      rayRadius: .68,
      minDot: .22,
      label: () => fireLit ? '🧯 Put out fire' : '🔥 Light fireplace',
      go() {
        fireLit = !fireLit;
        if (fireLit) {
          tone(180, .25, 'sawtooth', .035, 0, 140);
          tone(1600, .05, 'square', .022, .06);
          api.banner?.('🔥 Fireplace lit!', 'Warm firelight glows across the living room.');
        } else {
          tone(900, .28, 'sine', .028, 0, -550);
          api.banner?.('🧯 Fireplace extinguished', 'Embers cooled down safely.');
        }
      }
    });
  }

  // =========================================================================
  // 8. BATHROOM HYGIENE (BOTH HALL BATH & PRIMARY ENSUITE)
  //    Hall Bath: d ∈ [8.46, 11.28], w ∈ [3.76, 5.04]
  //    Primary Ensuite: d ≈ 7.2..9.4 + suiteShift, w ≈ 6.2..9.1
  // =========================================================================
  function installBathroomSuite(cfg) {
    const { prefix, labelPrefix, vanity, toilet, shower } = cfg;

    // 8a. Toothbrush cup & rhythmic brushing action
    const tbGroup = addRoot(new THREE.Group());
    tbGroup.position.set(vanity.d, y2 + vanity.y, vanity.w);
    makeCyl(tbGroup, .036, .030, .095, 12, 0, .048, 0, porcelainMat);
    const brushA = new THREE.Group();
    brushA.position.set(-.010, .09, 0);
    brushA.rotation.z = .18;
    tbGroup.add(brushA);
    makeBox(brushA, .010, .14, .008, 0, .02, 0, std(0x28b8a8, .4));
    makeBox(brushA, .014, .024, .014, .004, .082, 0, porcelainMat);
    const brushB = new THREE.Group();
    brushB.position.set(.012, .09, .005);
    brushB.rotation.z = -.20;
    tbGroup.add(brushB);
    makeBox(brushB, .010, .14, .008, 0, .02, 0, std(0xf26b5b, .4));
    makeBox(brushB, .014, .024, .014, -.004, .082, 0, porcelainMat);
    // Minty toothpaste tube beside cup
    const paste = makeCyl(tbGroup, .014, .018, .10, 8, .065, .018, .01, std(0x45c4b0, .42));
    paste.rotation.z = Math.PI * .5;

    let brushT = 0;
    updaters.push(dt => {
      if (brushT <= 0) return;
      brushT = Math.max(0, brushT - dt);
      brushA.position.y = .09 + (brushT > 0 ? .06 + Math.sin(brushT * 26) * .025 : 0);
      brushA.rotation.z = brushT > 0 ? .35 + Math.cos(brushT * 22) * .28 : .18;
    });

    registerInteract({
      id: `${prefix}-toothbrush`,
      level: 2,
      d: vanity.d, w: vanity.w, y: y2 + vanity.y + .12,
      point: worldPt(vanity.d, y2 + vanity.y + .12, vanity.w),
      reach: 1.55,
      rayRadius: .38,
      minDot: .25,
      label: () => '🪥 Brush teeth',
      go() {
        brushT = 2.6;
        // Rhythmic brushing scrub SFX + fresh rinse chime!
        for (let i = 0; i < 8; i++) {
          tone(950 + (i % 2) * 320, .08, 'triangle', .022, i * .16, i % 2 ? 180 : -180);
        }
        tone(680, .16, 'sine', .032, 1.38, 260);
        tone(1120, .14, 'sine', .028, 1.56);
        api.banner?.('🪥 Minty fresh!', `${labelPrefix} teeth brushed — sparkling clean!`);
      }
    });

    // 8b. Toilet flush lever + swirling vortex water animation
    const tGroup = addRoot(new THREE.Group());
    tGroup.position.set(toilet.d, y2 + .42, toilet.w);
    const lever = makeBox(tGroup, .055, .014, .014, -.16, .34, -.12, chromeMat);
    const swirlMat = new THREE.MeshBasicMaterial({
      color: 0x6fd4ff, transparent: true, opacity: 0, depthWrite: false
    });
    const swirlRing = new THREE.Mesh(new THREE.RingGeometry(.035, .13, 18), swirlMat);
    swirlRing.rotation.x = -Math.PI * .5;
    swirlRing.position.set(0, .01, 0);
    swirlRing.visible = false;
    swirlRing.userData.noBatch = true;
    tGroup.add(swirlRing);

    let flushT = 0;
    updaters.push(dt => {
      if (flushT <= 0) return;
      flushT = Math.max(0, flushT - dt);
      const u = flushT / 3.2;
      lever.rotation.z = u > .82 ? -.45 : 0;
      swirlRing.visible = flushT > .05;
      swirlRing.rotation.z += dt * (9.5 * u + 2);
      swirlRing.scale.setScalar(.6 + .45 * Math.sin(u * Math.PI));
      swirlMat.opacity = clamp(Math.sin(u * Math.PI) * .72, 0, .72);
    });

    registerInteract({
      id: `${prefix}-toilet`,
      level: 2,
      d: toilet.d, w: toilet.w, y: y2 + .55,
      point: worldPt(toilet.d, y2 + .55, toilet.w),
      reach: 1.55,
      rayRadius: .44,
      minDot: .22,
      label: () => '🚽 Use & flush toilet',
      go() {
        flushT = 3.2;
        // Swirling flush whoosh + tank refill sound!
        tone(340, .42, 'sine', .042, 0, -190);
        tone(220, .85, 'triangle', .036, .18, -110);
        tone(520, .55, 'sine', .022, .65, -240);
        tone(760, .60, 'sine', .015, 1.35, 90);
        api.banner?.('🚽 Flushed!', `${labelPrefix} toilet swirling clean.`);
      }
    });

    // 8c. Shower / Tub: cycles Off -> Hot (water streams + rising steam puffs) -> Cold (brisk spray) -> Off
    const shGroup = addRoot(new THREE.Group());
    shGroup.position.set(shower.d, y2, shower.w);
    // Chrome showerhead + arm at y = 2.02
    makeCyl(shGroup, .048, .022, .05, 12, 0, 2.02, 0, chromeMat);
    const dropMat = new THREE.MeshBasicMaterial({
      color: 0xaee8ff, transparent: true, opacity: .62, depthWrite: false, blending: THREE.AdditiveBlending
    });
    const streams = Array.from({ length: 14 }, (_, i) => {
      const a = (i / 14) * Math.PI * 2;
      const r = .04 + (i % 3) * .065;
      const m = new THREE.Mesh(new THREE.CylinderGeometry(.0045, .0055, .34, 5), dropMat);
      m.visible = false;
      m.userData.noBatch = true;
      shGroup.add(m);
      return { mesh: m, rx: Math.cos(a) * r, rz: Math.sin(a) * r, ph: (i * .19) % 1 };
    });
    // Splash ripple ring at tub/shower floor
    const splashMat = new THREE.MeshBasicMaterial({ color: 0xbceeff, transparent: true, opacity: .45, depthWrite: false });
    const splash = new THREE.Mesh(new THREE.RingGeometry(.08, .28, 18), splashMat);
    splash.rotation.x = -Math.PI * .5;
    splash.position.y = .12;
    splash.visible = false;
    splash.userData.noBatch = true;
    shGroup.add(splash);

    // Rising translucent steam puffs (Hot mode only!)
    const steamMat = new THREE.MeshBasicMaterial({ color: 0xf4f8ff, transparent: true, opacity: .26, depthWrite: false });
    const steamPuffs = Array.from({ length: 10 }, (_, i) => {
      const m = new THREE.Mesh(new THREE.SphereGeometry(.14, 8, 6), steamMat.clone());
      m.visible = false;
      m.userData.noBatch = true;
      shGroup.add(m);
      return { mesh: m, ph: i / 10, ox: Math.cos(i * 2.1) * .22, oz: Math.sin(i * 2.1) * .22 };
    });

    // Mode: 0 = Off, 1 = Hot, 2 = Cold
    let mode = 0;
    let shClock = 0;
    let shSfxT = 0;

    updaters.push((dt, d, w, level) => {
      if (mode === 0) {
        if (splash.visible) {
          splash.visible = false;
          for (const s of streams) s.mesh.visible = false;
          for (const p of steamPuffs) p.mesh.visible = false;
        }
        return;
      }
      shClock += dt;
      const hot = mode === 1;
      dropMat.color.setHex(hot ? 0xc2ecff : 0x6cd8ff);
      splash.visible = true;
      const spPulse = .85 + .22 * Math.sin(shClock * 16);
      splash.scale.setScalar(spPulse);

      for (const s of streams) {
        s.mesh.visible = true;
        const u = (shClock * (hot ? 2.1 : 2.75) + s.ph) % 1;
        const spread = .4 + u * 1.45;
        s.mesh.position.set(s.rx * spread, 1.98 - u * 1.82, s.rz * spread);
      }

      for (const p of steamPuffs) {
        p.mesh.visible = hot;
        if (!hot) continue;
        const u = (shClock * .32 + p.ph) % 1;
        p.mesh.position.set(
          p.ox + Math.sin(shClock * 1.4 + p.ph * 8) * .08,
          .45 + u * 1.75,
          p.oz + Math.cos(shClock * 1.2 + p.ph * 6) * .08
        );
        p.mesh.scale.setScalar(.7 + u * 1.55);
        p.mesh.material.opacity = Math.sin(u * Math.PI) * .24;
      }

      // Continuous soothing shower hiss / spray SFX when near
      shSfxT -= dt;
      if (shSfxT <= 0 && level === 2) {
        shSfxT = .22;
        const dist = Math.hypot(d - shower.d, w - shower.w);
        if (dist < 5.5) {
          const vol = .014 * clamp(1 - dist / 5.5, .18, 1);
          tone(hot ? 680 + Math.random() * 260 : 920 + Math.random() * 340, .20, 'sine', vol, 0, -120);
          tone(1450 + Math.random() * 650, .14, 'triangle', vol * .42, .05);
        }
      }
    });

    registerInteract({
      id: `${prefix}-shower`,
      level: 2,
      d: shower.d, w: shower.w, y: y2 + 1.25,
      point: worldPt(shower.d, y2 + 1.25, shower.w),
      reach: 1.75,
      rayRadius: .55,
      minDot: .20,
      label: () => mode === 0
        ? '🚿 Shower: Hot / Cold / Off (Off → Hot)'
        : mode === 1
          ? '🚿 Shower: Hot → Cold'
          : '🚿 Shower: Cold → Off',
      go() {
        mode = (mode + 1) % 3;
        if (mode === 1) {
          tone(480, .14, 'sine', .038, 0, 220);
          api.banner?.('🚿 Hot steamy shower on!', 'Warm falling water and rising steam.');
        } else if (mode === 2) {
          tone(760, .12, 'triangle', .038, 0, 180);
          api.banner?.('🧊 Brisk cold shower!', 'Refreshing cool spray.');
        } else {
          tone(320, .12, 'sine', .035, 0, -140);
          api.banner?.('🚿 Shower turned off', '');
        }
      }
    });
  }

  // Hall Bath (d ∈ [8.46, 11.28], w ∈ [3.76, 5.04])
  installBathroomSuite({
    prefix: 'hall-bath',
    labelPrefix: 'Hall bath',
    vanity: { d: 10.65, w: 4.15, y: .88 },
    toilet: { d: 9.45, w: 4.15 },
    shower: { d: 8.82, w: 4.40 },
  });

  // Primary Ensuite (d ≈ 7.2..9.4 + suiteShift, w ≈ 6.2..lampWall)
  installBathroomSuite({
    prefix: 'ensuite-bath',
    labelPrefix: 'Primary ensuite',
    vanity: { d: 8.95 + suiteShift, w: Math.min(lampWall - 1.95, 7.15), y: .88 },
    toilet: { d: 8.20 + suiteShift, w: Math.min(lampWall - .55, 8.55) },
    shower: { d: 7.40 + suiteShift, w: Math.min(lampWall - .70, 8.40) },
  });

  // =========================================================================
  // 9. BACK PATIO PLANTS (d ∈ [12.5, 15.8], w ∈ [5.5, 8.8], level = 2)
  // =========================================================================
  {
    const plantD = 14.15, plantW = 7.15;
    const gardenGroup = addRoot(new THREE.Group());
    gardenGroup.position.set(plantD, y2, plantW);

    // Sage-green watering can resting cleanly by the courtyard plants
    const canMat = std(0x4b8b6a, .45, .25);
    const canGroup = new THREE.Group();
    canGroup.position.set(-.35, 0, .05);
    gardenGroup.add(canGroup);
    makeCyl(canGroup, .095, .11, .21, 12, 0, .105, 0, canMat);
    const spout = makeCyl(canGroup, .012, .022, .22, 8, .13, .14, 0, canMat);
    spout.rotation.z = -.85;
    makeCyl(canGroup, .028, .016, .026, 10, .22, .215, 0, chromeMat).rotation.z = -.85;
    const handle = new THREE.Mesh(new THREE.TorusGeometry(.075, .012, 6, 16, Math.PI * 1.25), canMat);
    handle.position.set(-.09, .14, 0);
    handle.rotation.z = .8;
    handle.userData.noBatch = true;
    canGroup.add(handle);

    // 24 sparkling animated water droplets arcing onto courtyard plants
    const dropMat = new THREE.MeshBasicMaterial({
      color: 0x86e5ff, transparent: true, opacity: .82, depthWrite: false, blending: THREE.AdditiveBlending
    });
    const droplets = Array.from({ length: 24 }, (_, i) => {
      const m = new THREE.Mesh(new THREE.SphereGeometry(.018, 6, 4), dropMat);
      m.visible = false;
      m.userData.noBatch = true;
      gardenGroup.add(m);
      const a = (i / 24) * Math.PI * 2;
      return {
        mesh: m,
        dx: Math.cos(a) * (.45 + (i % 4) * .26),
        dz: Math.sin(a) * (.45 + (i % 3) * .28),
        ph: (i * .13) % 1,
        peak: .72 + (i % 3) * .16,
      };
    });

    let waterT = 0;
    let waterSfxT = 0;
    updaters.push(dt => {
      if (waterT <= 0) {
        if (droplets[0].mesh.visible) {
          for (const dr of droplets) dr.mesh.visible = false;
          canGroup.position.y = 0;
          canGroup.rotation.z = 0;
        }
        return;
      }
      waterT = Math.max(0, waterT - dt);
      const active = waterT > 0;
      const elapsed = 3.2 - waterT;
      // Gently lift and tilt the watering can while watering
      const lift = active ? Math.min(1, elapsed * 3, waterT * 3) : 0;
      canGroup.position.y = lift * .65;
      canGroup.rotation.z = -lift * .55;

      for (const dr of droplets) {
        dr.mesh.visible = active;
        if (!active) continue;
        const u = (elapsed * 1.45 + dr.ph) % 1;
        dr.mesh.position.set(
          -.15 + dr.dx * u,
          .72 + Math.sin(u * Math.PI) * .35 - u * u * .72,
          dr.dz * u
        );
        dr.mesh.scale.setScalar(.7 + .5 * (1 - u));
      }

      waterSfxT -= dt;
      if (active && waterSfxT <= 0) {
        waterSfxT = .18;
        tone(920 + Math.random() * 680, .065, 'sine', .018, 0, -240);
      }
    });

    registerInteract({
      id: 'water-patio-plants',
      level: 2,
      d: plantD, w: plantW, y: y2 + .55,
      point: worldPt(plantD, y2 + .55, plantW),
      reach: 2.65,
      rayRadius: .95,
      minDot: .15,
      label: () => '💧 Water patio plants',
      go() {
        waterT = 3.2;
        waterSfxT = 0;
        tone(680, .14, 'sine', .036, 0, 260);
        tone(1120, .10, 'triangle', .028, .12);
        api.banner?.('🪴 Patio plants watered!', 'Cool sparkling water over the courtyard greenery.');
      }
    });
  }

  // =========================================================================
  // UNIFIED SELECTION, TICK, EXTRA LIGHT & DISPOSAL
  // =========================================================================
  function select(d, w, level, heading, ray) {
    const fwd = new THREE.Vector3(Math.cos(heading), 0, Math.sin(heading)).transformDirection(inverse);
    let best = null;
    let bestScore = Infinity;

    for (const it of interactables) {
      if (it.level !== level) continue;
      if (it.enabled && !it.enabled()) continue;
      const dx = it.d - d, dz = it.w - w;
      const dist = Math.hypot(dx, dz);
      if (dist > it.reach) continue;

      let score;
      if (ray) {
        const rdSq = ray.distanceSqToPoint(it.point);
        const maxR = it.rayRadius || .45;
        if (rdSq > maxR * maxR) continue;
        score = Math.sqrt(rdSq) + dist * .12 - (it.priority || 0);
      } else {
        const dot = dist > .05 ? (dx * fwd.x + dz * fwd.z) / dist : 1;
        if (dot < (it.minDot ?? .25)) continue;
        score = dist - dot * .55 - (it.priority || 0);
      }

      if (score < bestScore) {
        bestScore = score;
        best = it;
      }
    }
    return best;
  }

  function tick(dt, d, w, level) {
    if (!dt) return;
    const step = Math.min(dt, .1);
    for (const fn of updaters) fn(step, d, w, level);
  }

  function getExtraLight() {
    return fireExtraLight;
  }

  function dispose() {
    const geos = new Set(), mats = new Set();
    for (const r of addedRoots) {
      r.parent?.remove(r);
      r.traverse?.(o => {
        if (o.isMesh) {
          if (o.geometry) geos.add(o.geometry);
          const list = Array.isArray(o.material) ? o.material : [o.material];
          for (const m of list) if (m) mats.add(m);
        }
      });
    }
    for (const g of geos) g.dispose?.();
    for (const m of mats) m.dispose?.();
    addedRoots.length = 0;
    updaters.length = 0;
    interactables.length = 0;
    fireExtraLight = 0;
  }

  for (const r of addedRoots) markNoBatch(r);

  return {
    select,
    tick,
    getExtraLight,
    dispose,
    primitives: { hingedDoor, slidingDrawer, curtainPair, plugAppliance },
  };
}
