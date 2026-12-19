// Finisterra appliances and plumbing. Public equivalents use fixture-kit.js and public-actions.js.
// ZERO floating duplicate boxes when closed:
//  - Animates REAL existing meshes in `group` where present (fridge door, laundry shutters, patio curtains)
//  - Keeps revealable open-state doors/drawers/interiors cleanly invisible (visible=false) when closed
//    so zero extra slabs ever float over or Z-fight with the real furnished house
//  - Positions include fixed Finisterra measurements. Never install this layout in unrelated rooms.

export function installWorldInteract(THREE, group, room, api = {}) {
  group.updateMatrixWorld(true);
  const y2 = room.y2 || 2.63;
  const plan = group.userData.plan || {};
  const D = plan.dining || { d0: 5.5, d1: 11.4, u0: .22, u1: 3.62, door0: 2.64, door1: 3.45, ceil: 2.44 };
  const K = plan.kitchen || { d0: 11.54, d1: 14.99, front: 14.38, stoveFace: .83, range0: 13.3, bar0: 2.35, bar1: 3.23, end: 13.31 };
  const suiteShift = plan.suiteShift ?? 0;

  const worldPt = (x, y, z) => group.localToWorld(new THREE.Vector3(x, y, z));
  const inverse = group.matrixWorld.clone().invert();
  const std = api.std || ((c, r = .8, m = 0) => new THREE.MeshStandardMaterial({ color: c, roughness: r, metalness: m }));
  const tone = (...a) => api.sfx?.(...a);
  const smoothstep = p => p * p * (3 - 2 * p);
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

  const addedRoots = [];
  const updaters = [];
  const interactables = [];
  const restoredOnDispose = [];
  let loadSpoonsAndWashFn = null;

  function clearGridBox(grid, d0, d1, w0, w1) {
    if (!grid?.top) return;
    const { top, n, m, cell, off } = grid;
    const i0 = Math.max(0, Math.floor((d0 + off) / cell));
    const i1 = Math.min(n - 1, Math.floor((d1 + off) / cell));
    const j0 = Math.max(0, Math.floor(w0 / cell));
    const j1 = Math.min(m - 1, Math.floor(w1 / cell));
    for (let i = i0; i <= i1; i++) for (let j = j0; j <= j1; j++) {
      if (top[i * m + j] > 0 && top[i * m + j] < 2.2) top[i * m + j] = 0;
    }
  }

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
    if (obj.isMesh && obj.geometry) {
      if (!obj.geometry.boundingBox) obj.geometry.computeBoundingBox();
      obj.updateMatrix();
      return obj.geometry.boundingBox.clone().applyMatrix4(obj.matrix);
    }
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
  // Anchor group at (x, y, z) where local +Z points along (nx, nz) and local +X points along (nz, -nx)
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
  // Generalized helper: collect original static meshes (cabinet doors, drawer fronts, handles,
  // towels, fridge magnets) inside a local box so they hide cleanly whenever an openable opens!
  function collectStaticIn(x0, x1, y0, y1, z0, z1, pred = null) {
    const out = [];
    for (const o of group.children) {
      if (!o.isMesh || !o.visible || o.isInstancedMesh) continue;
      if (addedRoots.includes(o)) continue;
      const b = localBoxOf(o);
      if (!b) continue;
      const cx = (b.min.x + b.max.x) * .5, cy = (b.min.y + b.max.y) * .5, cz = (b.min.z + b.max.z) * .5;
      if (cx < x0 || cx > x1 || cy < y0 || cy > y1 || cz < z0 || cz > z1) continue;
      if (pred && !pred(o, b)) continue;
      o.userData.noBatch = true;
      out.push(o);
      restoredOnDispose.push(() => { o.visible = true; });
    }
    return out;
  }

  // Shared materials matching Finisterra's real white/stainless palette
  const stainlessMat = std(0xc0c4c8, .32, .68);
  const darkStainless = std(0x50565e, .36, .64);
  const chromeMat = std(0xd8dfe6, .22, .82);
  const whiteCabMat = std(0xf2efe8, .55, .04);
  const whiteGlossMat = std(0xf6f6f4, .28, .08);
  const woodTrayMat = std(0xc69f70, .72);
  const darkGlassMat = new THREE.MeshStandardMaterial({ color: 0x182128, roughness: .14, metalness: .38 });
  const rubberMat = std(0x23262a, .85);
  const porcelainMat = std(0xfaf9f5, .24, .05);
  const brassMat = std(0xcba355, .30, .78);

  // =========================================================================
  // GENERALIZED REUSABLE PRIMITIVES (Hidden when closed unless keepVisible!)
  // =========================================================================
  function hingedDoor(cfg) {
    const parent = cfg.parent || group;
    const mode = cfg.mode || 'single'; // 'single' | 'double' | 'dropdown'
    const width = cfg.width || .6;
    const height = cfg.height || .7;
    const thick = cfg.thick || .030;
    const openAngle = cfg.openAngle ?? (mode === 'dropdown' ? 1.43 : 1.62);
    const side = cfg.hingeSide ?? 1;
    const speed = cfg.speed || 7.5;
    const hideWhenClosed = cfg.hideWhenClosed !== false; // DEFAULT TRUE: ZERO floating slabs when closed!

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
      else makeBox(hinge, width, height, thick, 0, height * .5, thick * .5, cfg.mat || whiteGlossMat, true);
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
        const active = inst.progress > .015;
        if (hideWhenClosed) anchor.visible = active;
        if (interior) interior.visible = active;
        cfg.onProgress?.(inst.progress, e);
      }
    };
    inst.tick(0);
    updaters.push(dt => inst.tick(dt));
    return inst;
  }

  function slidingDrawer(cfg) {
    const parent = cfg.parent || group;
    const width = cfg.width || .48;
    const height = cfg.height || .14;
    const depth = cfg.depth || .36;
    const travel = cfg.travel ?? .34;
    const speed = cfg.speed || 8.5;

    const slide = new THREE.Group();
    const baseZ = cfg.z || 0;
    slide.position.set(cfg.x || 0, cfg.y || 0, baseZ);
    slide.visible = false; // ZERO floating drawer face when closed!
    markNoBatch(slide);
    parent.add(slide);

    makeBox(slide, width, height, .022, 0, 0, .011, cfg.frontMat || whiteCabMat, true);
    makeBox(slide, Math.min(.14, width * .32), .014, .020, 0, .008, .028, cfg.handleMat || chromeMat);

    const iw = width - .05, ih = height - .03, wallT = .014;
    makeBox(slide, iw, .014, depth, 0, -ih * .5 + .007, -depth * .5, cfg.boxMat || woodTrayMat);
    makeBox(slide, wallT, ih, depth, -iw * .5 + wallT * .5, 0, -depth * .5, cfg.boxMat || woodTrayMat);
    makeBox(slide, wallT, ih, depth, iw * .5 - wallT * .5, 0, -depth * .5, cfg.boxMat || woodTrayMat);
    makeBox(slide, iw, ih, wallT, 0, 0, -depth + wallT * .5, cfg.boxMat || woodTrayMat);
    if (cfg.populate) cfg.populate(slide, { width: iw, height: ih, depth });

    const inst = {
      slide, open: false, progress: 0,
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
        slide.visible = inst.progress > .015;
      }
    };
    updaters.push(dt => inst.tick(dt));
    return inst;
  }

  // Subtle backsplash cord/plug only — NEVER duplicates an existing appliance!
  function plugCord(cfg) {
    const parent = cfg.parent || group;
    const root = new THREE.Group();
    root.position.set(cfg.x || 0, cfg.y || 0, cfg.z || 0);
    markNoBatch(root);
    parent.add(root);

    const backZ = cfg.backZ ?? -.24;
    const outletY = cfg.outletY ?? .20;
    const outletX = cfg.outletX ?? .10;
    makeBox(root, .072, .112, .010, outletX, outletY, backZ + .005, std(0xf4f1e8, .55));
    for (const oy of [-.022, .022]) {
      makeBox(root, .030, .026, .013, outletX, outletY + oy, backZ + .007, std(0xe5e0d5, .62));
      for (const sx of [-.006, .006]) makeBox(root, .003, .009, .015, outletX + sx, outletY + oy + .001, backZ + .008, rubberMat);
    }
    const plugGroup = new THREE.Group();
    root.add(plugGroup);
    makeBox(plugGroup, .026, .032, .028, 0, 0, .014, rubberMat);
    for (const sx of [-.006, .006]) makeBox(plugGroup, .003, .010, .012, sx, 0, -.004, brassMat);

    const cordMat = std(0x1f2226, .75);
    const cordSegA = makeCyl(root, .004, .004, .18, 6, 0, 0, 0, cordMat);
    const cordSegB = makeCyl(root, .004, .004, .18, 6, 0, 0, 0, cordMat);

    const pluggedPos = new THREE.Vector3(outletX, outletY - .022, backZ + .014);
    const unpluggedPos = new THREE.Vector3(outletX + .05, .020, backZ + .085);
    const appTail = new THREE.Vector3(0, .055, backZ + .14);
    const midPt = new THREE.Vector3(), pA = new THREE.Vector3(), pB = new THREE.Vector3(), dir = new THREE.Vector3(), up = new THREE.Vector3(0, 1, 0);

    function orientSeg(seg, a, b) {
      dir.subVectors(b, a);
      const len = Math.max(.005, dir.length());
      seg.position.copy(a).add(b).multiplyScalar(.5);
      seg.scale.set(1, len / .18, 1);
      seg.quaternion.setFromUnitVectors(up, dir.divideScalar(len));
    }

    const inst = {
      root, plugged: true, progress: 1,
      toggle() {
        inst.plugged = !inst.plugged;
        if (inst.plugged) {
          tone(520, .05, 'triangle', .04); tone(880, .07, 'sine', .03, .05);
          api.banner?.(`🔌 ${cfg.name} plugged in`, '');
        } else {
          tone(340, .06, 'triangle', .04, 0, -110);
          api.banner?.(`🔌 ${cfg.name} unplugged`, '');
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
        pB.copy(plugGroup.position).add(new THREE.Vector3(0, 0, .020));
        midPt.copy(pA).lerp(pB, .5);
        midPt.y = Math.max(.010, midPt.y - .040);
        orientSeg(cordSegA, pA, midPt);
        orientSeg(cordSegB, midPt, pB);
      }
    };
    inst.tick(0);
    updaters.push(dt => inst.tick(dt));
    return inst;
  }

  // =========================================================================
  // 1. KITCHEN REFRIGERATOR & WATER/ICE DISPENSER
  //    Exact mv.js placement: faces +d at d = fridgeFront (~K.d0 + 0.72),
  //    w ∈ [freshSide, freezerSide] where freezerSide = D.door0 - 0.152
  // =========================================================================
  {
    const fridgeObj = group.getObjectByName('kitchen-fridge');
    const fridgeDoorReal = group.getObjectByName('fridge-door');
    const trayObj = group.getObjectByName('freezer-tray');
    const fBox = localBoxOf(fridgeObj);
    const fridgeFront = fBox ? fBox.max.x : (K.d0 + .72);
    const freshSide = fBox ? fBox.min.z : (D.door0 - 1.062);
    const freezerSide = fBox ? fBox.max.z : (D.door0 - .152);
    const midW = (freshSide + freezerSide) * .5;
    // Right-hand (fresh food) door spans freshSide..midW; hinge sits at freshSide!
    const freshW = midW - freshSide;
    const freshCenterW = freshSide + freshW * .5;

    // Collect ALL static meshes on the right fridge door (door slab + curved pull + magnetic marble run!)
    // so zero magnets or handles ever float inside the open fridge!
    const fridgeStaticFront = collectStaticIn(
      fridgeFront + .005, fridgeFront + .18,
      y2 + .04, y2 + 1.80,
      freshSide - .02, midW + .03,
      o => o !== fridgeObj && o !== trayObj && o.name !== 'freezer-door'
    );
    if (fridgeDoorReal && !fridgeStaticFront.includes(fridgeDoorReal)) {
      fridgeDoorReal.userData.noBatch = true;
      fridgeStaticFront.push(fridgeDoorReal);
      restoredOnDispose.push(() => { fridgeDoorReal.visible = true; });
    }

    // Oriented group facing +d (+X): local +Z = +X, local +X = -Z!
    // So local X = -freshW/2 is freshSide (hinge!), local X = +freshW/2 is midW (handle!)
    const fAnchor = makeOrientedGroup(fridgeFront + .012, y2 + .91, freshCenterW, 1, 0);
    const fridgeLightMat = new THREE.MeshBasicMaterial({ color: 0xe8f8ff });
    const fridgeDoor = hingedDoor({
      parent: fAnchor,
      mode: 'single',
      width: freshW,
      height: 1.70,
      thick: .042,
      hingeSide: 1, // in +X normal frame, +localX = -Z = freshSide! Swings outward away from doorway!
      openAngle: 1.65,
      hideWhenClosed: true,
      onOpenSfx() { tone(310, .09, 'triangle', .042); tone(660, .06, 'sine', .022, .05); },
      onCloseSfx() { tone(185, .09, 'triangle', .045); },
      onProgress(p) {
        const showStatic = p <= .015;
        for (const m of fridgeStaticFront) m.visible = showStatic;
      },
      buildInterior(intG, { width, height }) {
        makeBox(intG, width - .03, height - .06, .016, 0, 0, -.004, fridgeLightMat);
        const shelfMat = new THREE.MeshStandardMaterial({ color: 0xcbe8f5, roughness: .18, metalness: .15, transparent: true, opacity: .75, depthWrite: false });
        const ys = [-.52, -.16, .20, .54];
        for (const sy of ys) makeBox(intG, width - .06, .014, .08, 0, sy, .038, shelfMat);
        for (const [ix, iy, sx, sy, sz, c] of [
          [-.10, ys[2] + .10, .08, .18, .07, 0xfbfdff], [.04, ys[2] + .09, .07, .16, .07, 0xff9424],
          [-.10, ys[1] + .06, .06, .11, .06, 0xd8322c], [.02, ys[1] + .06, .06, .11, .06, 0x35964c],
          [-.06, ys[0] + .07, .16, .12, .08, 0x58a846], [.09, ys[0] + .05, .07, .07, .07, 0xd9382e],
          [0, ys[3] + .06, .18, .10, .07, 0xf2e8c9],
        ]) makeBox(intG, sx, sy, sz, ix, iy, .042, std(c, .42));
      },
      buildLeaf(hinge, { width, height, thick, side }) {
        makeBox(hinge, width, height, thick, -side * width * .5, 0, thick * .5, stainlessMat, true);
        makeBox(hinge, .024, 1.18, .036, -side * (width - .055), .02, thick + .022, chromeMat);
      }
    });
    if (fridgeDoorReal) restoredOnDispose.push(() => { fridgeDoorReal.visible = true; });

    registerInteract({
      id: 'kitchen-fridge',
      level: 2,
      d: fridgeFront + .06, w: freshCenterW, y: y2 + 1.05,
      point: worldPt(fridgeFront + .06, y2 + 1.05, freshCenterW),
      reach: 1.8, rayRadius: .45, minDot: .28,
      label: () => fridgeDoor.open ? '🧊 Close kitchen fridge' : '🧊 Open kitchen fridge',
      go: () => fridgeDoor.toggle(),
    });

    // Left-hand Freezer Door (w ∈ [midW, freezerSide], hinges at freezerSide, swings outward!)
    const freezerDoorReal = group.getObjectByName('freezer-door');
    const freezerW = freezerSide - midW;
    const freezerCenterW = midW + freezerW * .5;
    const freezerStaticFront = collectStaticIn(
      fridgeFront + .005, fridgeFront + .18,
      y2 + .04, y2 + 1.80,
      midW - .02, freezerSide + .03,
      o => o !== fridgeObj && o !== fridgeDoorReal
    );
    for (const extra of [freezerDoorReal, trayObj]) {
      if (extra && !freezerStaticFront.includes(extra)) {
        extra.userData.noBatch = true;
        freezerStaticFront.push(extra);
        restoredOnDispose.push(() => { extra.visible = true; });
      }
    }
    const fzAnchor = makeOrientedGroup(fridgeFront + .012, y2 + .91, freezerCenterW, 1, 0);
    const freezerDoor = hingedDoor({
      parent: fzAnchor,
      mode: 'single',
      width: freezerW,
      height: 1.70,
      thick: .042,
      hingeSide: -1, // -localX = +Z = freezerSide! Swings outward!
      openAngle: 1.55,
      hideWhenClosed: true,
      onOpenSfx() { tone(280, .09, 'triangle', .042); tone(580, .06, 'sine', .020, .05); },
      onCloseSfx() { tone(175, .09, 'triangle', .045); },
      onProgress(p) {
        const showStatic = p <= .015;
        for (const m of freezerStaticFront) m.visible = showStatic;
      },
      buildInterior(intG, { width, height }) {
        makeBox(intG, width - .03, height - .06, .016, 0, 0, -.004, new THREE.MeshBasicMaterial({ color: 0xdff4ff }));
        const wireMat = std(0xd8e2ec, .35, .45);
        for (const sy of [-.50, -.16, .18, .50]) makeBox(intG, width - .06, .014, .08, 0, sy, .038, wireMat);
        // Ice maker bin & frozen food boxes
        makeBox(intG, width - .10, .14, .08, 0, .59, .042, std(0xeef8ff, .25));
        makeBox(intG, .15, .09, .07, -.04, .24, .042, std(0x3a6fa8, .55));
        makeBox(intG, .16, .08, .07, .03, -.10, .042, std(0xd85a3a, .55));
        makeBox(intG, .18, .12, .08, 0, -.42, .044, std(0x4a9464, .55));
      },
      buildLeaf(hinge, { width, height, thick, side }) {
        makeBox(hinge, width, height, thick, -side * width * .5, 0, thick * .5, stainlessMat, true);
        makeBox(hinge, .024, 1.18, .036, -side * (width - .055), .02, thick + .022, chromeMat);
        // Recessed dispenser pocket on outside of swung door
        makeBox(hinge, .14, .22, .010, -side * width * .5, .06, thick + .004, darkStainless);
      }
    });
    registerInteract({
      id: 'kitchen-freezer',
      level: 2,
      d: fridgeFront + .06, w: freezerCenterW, y: y2 + 1.44,
      point: worldPt(fridgeFront + .06, y2 + 1.44, freezerCenterW),
      reach: 1.8, rayRadius: .34, minDot: .28,
      label: () => freezerDoor.open ? '❄️ Close freezer' : '❄️ Open freezer',
      go: () => freezerDoor.toggle(),
    });

    // Water & Ice Dispenser FX anchored cleanly at the REAL freezer-tray (ZERO extra dark box!)
    const trayBox = localBoxOf(trayObj);
    const tPos = trayBox ? trayBox.getCenter(new THREE.Vector3()) : new THREE.Vector3(fridgeFront + .05, y2 + .84, freezerSide - .21);
    const dispGroup = makeOrientedGroup(tPos.x + .01, tPos.y + .11, tPos.z, 1, 0);
    const cupMat = new THREE.MeshStandardMaterial({ color: 0xdff5ff, roughness: .12, metalness: .1, transparent: true, opacity: .65, depthWrite: false });
    const dispCup = makeCyl(dispGroup, .034, .026, .095, 12, 0, -.055, .005, cupMat);
    dispCup.visible = false;
    const streamMat = new THREE.MeshBasicMaterial({ color: 0x9be7ff, transparent: true, opacity: .78, depthWrite: false, blending: THREE.AdditiveBlending });
    const waterStream = makeCyl(dispGroup, .006, .008, .13, 8, 0, .015, .005, streamMat);
    waterStream.visible = false;
    const iceMat = new THREE.MeshBasicMaterial({ color: 0xdaf6ff, transparent: true, opacity: .78, depthWrite: false });
    const iceCubes = Array.from({ length: 6 }, (_, i) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(.020, .020, .020), iceMat);
      m.visible = false; m.userData.noBatch = true; dispGroup.add(m);
      return { mesh: m, delay: i * .22, offX: ((i % 3) - 1) * .011, offZ: ((i % 2) - .5) * .009 };
    });

    let dispTimer = 0, dispSfxT = 0;
    function triggerWaterIce() {
      dispTimer = 2.2; dispSfxT = 0;
      tone(2200, .045, 'sine', .038, 0);
      tone(2850, .040, 'triangle', .032, .16);
      tone(2420, .045, 'sine', .035, .36);
      tone(420, .45, 'sine', .018, .08, 180);
      const item = { e: '🧊', n: 'Ice water', act: 'drink', bites: 4, water: true };
      if (api.give) { api.give(item); api.banner?.('🧊 Ice water dispensed!', 'Chilled water with fresh ice cubes.'); }
      else api.homeFood?.(item);
    }
    updaters.push(dt => {
      if (dispTimer <= 0) return;
      dispTimer = Math.max(0, dispTimer - dt);
      const active = dispTimer > 0, elapsed = 2.2 - dispTimer;
      dispCup.visible = active;
      waterStream.visible = active && elapsed < 1.85;
      if (waterStream.visible) {
        const pulse = .85 + .25 * Math.sin(elapsed * 32);
        waterStream.scale.set(pulse, 1, pulse);
        streamMat.opacity = .55 + .25 * Math.sin(elapsed * 22);
      }
      if (active) {
        dispSfxT -= dt;
        if (dispSfxT <= 0 && elapsed < 1.6) { dispSfxT = .28; tone(2100 + Math.random() * 900, .032, 'sine', .024); }
      }
      for (const ic of iceCubes) {
        const u = (elapsed - ic.delay) / .48;
        if (active && u >= 0 && u <= 1.2) {
          ic.mesh.visible = true;
          const fall = clamp(u, 0, 1);
          ic.mesh.position.set(ic.offX, .085 - fall * fall * .135, .005 + ic.offZ);
          ic.mesh.rotation.set(elapsed * 6 + ic.delay, elapsed * 5, 0);
        } else ic.mesh.visible = false;
      }
    });

    registerInteract({
      id: 'water-ice-dispenser',
      level: 2,
      d: tPos.x + .03, w: tPos.z, y: tPos.y + .10,
      point: worldPt(tPos.x + .03, tPos.y + .10, tPos.z),
      reach: 1.65, rayRadius: .30, minDot: .32,
      enabled: () => !freezerDoor.open,
      label: () => '💧 Water & ice dispenser',
      go: triggerWaterIce,
    });
  }

  // =========================================================================
  // 2. EVERY KITCHEN DRAWER, UPPER/LOWER CABINET, OVEN, MICROWAVE, COMPACTOR,
  //    DISHWASHER & BACKSPLASH PLUGS
  //    Exact mv.js panels() layout: hides each static panel + handle while open
  //    so ZERO shelves poke through closed doors and EVERY drawer/cabinet opens!
  // =========================================================================
  {
    const prepStart = K.d0 + .69;
    const R0 = K.range0 ?? (K.d1 - 1.69);
    const R1 = R0 + .762;
    const stoveFace = K.stoveFace ?? .83;
    const drawerSplit = prepStart + (R0 - prepStart) * .57;
    const cabFaceW = stoveFace - .032;
    const upFaceW = .594;
    const fridgeJamb = D.door0 - .14;
    const frontFaceD = K.front ?? (K.d1 - .61);
    const darkRecessMat = std(0xd8d1c4, .92);

    // Helper: wire any sliding kitchen drawer (axis-aware! Hides static drawer/compactor front & pull cleanly!)
    function addKitchenDrawer(cfg) {
      const nx = cfg.nx ?? 0, nz = cfg.nz ?? 1;
      const alongX = Math.abs(nz) > .5;
      const x0 = alongX ? cfg.d - cfg.width * .48 : cfg.d - .07;
      const x1 = alongX ? cfg.d + cfg.width * .48 : cfg.d + .07;
      const z0 = alongX ? cfg.w - .06 : cfg.w - cfg.width * .48;
      const z1 = alongX ? cfg.w + .07 : cfg.w + cfg.width * .48;
      const staticParts = collectStaticIn(
        x0, x1,
        y2 + cfg.y - cfg.height * .48, y2 + cfg.y + cfg.height * .48,
        z0, z1,
        (o, b) => {
          const thick = alongX ? (b.max.z - b.min.z) : (b.max.x - b.min.x);
          return thick < .18 && (b.max.y - b.min.y) < cfg.height + .15;
        }
      );
      const anchor = makeOrientedGroup(cfg.d, y2, cfg.w, nx, nz);
      // Dark drawer recess pocket visible only when pulled out!
      const recess = makeBox(anchor, cfg.width - .02, cfg.height - .015, .014, 0, cfg.y, .003, std(0x3a342e, .95));
      recess.visible = false;
      const dr = slidingDrawer({
        parent: anchor, x: 0, y: cfg.y, z: .006,
        width: cfg.width, height: cfg.height, depth: cfg.depth ?? .36, travel: cfg.travel ?? .32,
        populate: cfg.populate,
      });
      const baseTick = dr.tick;
      dr.tick = dt => {
        baseTick(dt);
        const openNow = dr.progress > .015;
        recess.visible = openNow;
        for (const m of staticParts) m.visible = !openNow;
      };
      registerInteract({
        id: cfg.id, level: 2,
        d: cfg.d + nx * .05, w: cfg.w + nz * .05, y: y2 + cfg.y,
        point: worldPt(cfg.d + nx * .05, y2 + cfg.y, cfg.w + nz * .05),
        reach: 1.65, rayRadius: .24, minDot: .32,
        label: () => dr.open ? `🥄 Close ${cfg.name}` : `🥄 Open ${cfg.name}`,
        go: () => dr.toggle(),
      });
      return dr;
    }

    // Helper: wire any hinged kitchen cabinet (hides static moulding doors + pulls while open!)
    function addKitchenCabinet(cfg) {
      const nx = cfg.nx ?? 0, nz = cfg.nz ?? 1;
      const alongX = Math.abs(nz) > .5;
      const x0 = alongX ? cfg.d - cfg.width * .48 : cfg.d - .06;
      const x1 = alongX ? cfg.d + cfg.width * .48 : cfg.d + .06;
      const z0 = alongX ? cfg.w - .06 : cfg.w - cfg.width * .48;
      const z1 = alongX ? cfg.w + .06 : cfg.w + cfg.width * .48;
      const staticParts = collectStaticIn(
        x0, x1, y2 + cfg.y - cfg.height * .48, y2 + cfg.y + cfg.height * .48, z0, z1,
        (o, b) => {
          const thick = alongX ? (b.max.z - b.min.z) : (b.max.x - b.min.x);
          return thick < .16 && (b.max.y - b.min.y) < cfg.height + .12;
        }
      );
      const anchor = makeOrientedGroup(cfg.d, y2 + cfg.y, cfg.w, nx, nz);
      const cab = hingedDoor({
        parent: anchor, mode: cfg.mode || 'double',
        width: cfg.width, height: cfg.height, thick: .022, z: .006,
        hingeSide: cfg.hingeSide ?? -1, openAngle: cfg.openAngle ?? 1.56,
        onProgress(p) {
          const openNow = p > .015;
          for (const m of staticParts) m.visible = !openNow;
        },
        buildInterior(intG, { width, height }) {
          // Clean recessed interior backdrop slightly proud of cabinet box, zero Z-fight!
          makeBox(intG, width - .02, height - .02, .016, 0, 0, .004, darkRecessMat);
          cfg.populate?.(intG, { width, height });
        },
        buildLeaf(hinge, { width: lw, height: lh, thick, side }) {
          makeBox(hinge, lw, lh, thick, -side * lw * .5, 0, thick * .5 + .006, whiteCabMat, true);
          makeBox(hinge, .014, .10, .020, -side * (lw - .04), (cfg.upper ? -lh * .26 : lh * .24), thick + .018, chromeMat);
        }
      });
      registerInteract({
        id: cfg.id, level: 2,
        d: cfg.d + nx * .06, w: cfg.w + nz * .06, y: y2 + cfg.y,
        point: worldPt(cfg.d + nx * .06, y2 + cfg.y, cfg.w + nz * .06),
        reach: 1.85, rayRadius: .34, minDot: .28,
        label: () => cab.open ? `🍽 Close ${cfg.name}` : `🍽 Open ${cfg.name}`,
        go: () => cab.toggle(),
      });
      return cab;
    }

    // --- 2a. ALL 6 KITCHEN DRAWERS ---
    // 1) Wide prep drawer left of stack
    addKitchenDrawer({
      id: 'kitchen-drawer-prep', name: 'prep drawer',
      d: (prepStart + drawerSplit) * .5, w: cabFaceW, y: .768,
      width: (drawerSplit - prepStart) - .02, height: .18,
      populate(tray, { width, depth }) {
        makeBox(tray, width * .7, .016, .04, 0, -.05, -.14, std(0x4a4e54, .5));
        makeBox(tray, .22, .028, .22, -width * .22, -.04, -.16, std(0xd8c8a8, .85));
        makeBox(tray, .18, .012, .20, width * .22, -.05, -.17, std(0x3a6a8c, .6));
      }
    });
    // 2–5) All 4 drawers in the 4-drawer stack right beside the stove!
    const stackMid = (drawerSplit + R0) * .5, stackW = (R0 - drawerSplit) - .02;
    const stackSpecs = [
      { idx: 0, name: 'utensil drawer', y: .770, populate(tray, { width, depth }) {
        makeBox(tray, .01, .03, depth - .04, -width * .16, -.03, -depth * .5, woodTrayMat);
        makeBox(tray, .01, .03, depth - .04, width * .16, -.03, -depth * .5, woodTrayMat);
        for (let s = 0; s < 4; s++) {
          const sx = -width * .32 + s * .025;
          makeBox(tray, .012, .006, .18, sx, -.042, -.16, chromeMat);
          makeCyl(tray, .015, .013, .006, 8, sx, -.040, -.25, chromeMat).scale.set(.75, 1, 1.35);
        }
        for (let f = 0; f < 4; f++) makeBox(tray, .010, .006, .18, -.04 + f * .025, -.042, -.16, stainlessMat);
        makeBox(tray, .014, .010, .22, width * .28, -.040, -.17, std(0xa87848, .78));
      }},
      { idx: 1, name: 'foil & wrap drawer', y: .580, populate(tray, { width }) {
        makeBox(tray, width * .76, .042, .052, 0, -.035, -.11, std(0x2e6cb5, .45));
        makeBox(tray, width * .76, .042, .052, 0, -.035, -.19, std(0xd85a38, .45));
        makeBox(tray, width * .76, .042, .052, 0, -.035, -.27, std(0x4c9a58, .45));
      }},
      { idx: 2, name: 'towel drawer', y: .390, populate(tray, { width }) {
        makeBox(tray, width * .42, .055, .24, -width * .22, -.025, -.17, std(0xded6c8, .9));
        makeBox(tray, width * .42, .055, .24, width * .22, -.025, -.17, std(0x6e8594, .9));
      }},
      { idx: 3, name: 'baking pan drawer', y: .200, populate(tray, { width }) {
        makeBox(tray, width * .76, .016, .26, 0, -.045, -.18, stainlessMat);
        makeBox(tray, width * .68, .024, .22, 0, -.022, -.18, darkStainless);
      }},
    ];
    for (const sp of stackSpecs) {
      addKitchenDrawer({
        id: 'kitchen-drawer-' + sp.idx, name: sp.name,
        d: stackMid, w: cabFaceW, y: sp.y, width: stackW, height: .175, populate: sp.populate
      });
    }
    // 6) Right-of-stove drawer
    addKitchenDrawer({
      id: 'kitchen-drawer-right', name: 'spice & tool drawer',
      d: (R1 + frontFaceD) * .5, w: cabFaceW, y: .768,
      width: Math.max(.26, (frontFaceD - R1) - .02), height: .18,
      populate(tray, { width }) {
        for (let i = 0; i < 3; i++) makeCyl(tray, .022, .022, .07, 8, (i - 1) * .065, -.025, -.16, std([0xc43a2b, 0x3b7a48, 0xd8a232][i], .5));
      }
    });

    // --- 2b. ALL LOWER & UPPER KITCHEN CABINETS + COMPACTOR ---
    // Lower prep cabinet
    addKitchenCabinet({
      id: 'kitchen-lower-prep', name: 'prep cabinet', mode: 'single', hingeSide: -1,
      d: (prepStart + drawerSplit) * .5, w: cabFaceW, y: .385,
      width: (drawerSplit - prepStart) - .02, height: .55,
      populate(intG) {
        makeCyl(intG, .11, .10, .12, 14, -.06, -.14, .06, stainlessMat);
        makeCyl(intG, .09, .08, .08, 12, .10, -.16, .06, std(0x3a3e44, .45));
        makeBox(intG, .42, .014, .10, 0, .02, .05, woodTrayMat);
        makeCyl(intG, .10, .06, .08, 12, 0, .08, .06, porcelainMat);
      }
    });
    // Lower right-of-stove cabinet
    addKitchenCabinet({
      id: 'kitchen-lower-right', name: 'lower corner cabinet', mode: 'single', hingeSide: 1,
      d: (R1 + frontFaceD) * .5, w: cabFaceW, y: .385,
      width: Math.max(.26, (frontFaceD - R1) - .02), height: .55,
      populate(intG) {
        makeBox(intG, .025, .28, .12, -.06, -.08, .06, woodTrayMat);
        makeBox(intG, .025, .26, .12, 0, -.09, .06, std(0x9a7048, .75));
      }
    });
    // Trash compactor pullout (white narrow unit left of dishwasher, w ∈ [stoveFace, 1.25])
    addKitchenDrawer({
      id: 'kitchen-compactor', name: 'trash compactor',
      d: frontFaceD + .018, w: (stoveFace + 1.25) * .5, y: .46,
      nx: -1, nz: 0, width: .35, height: .70, depth: .34, travel: .30,
      populate(tray) {
        makeBox(tray, .27, .42, .24, 0, -.06, -.16, std(0x464b52, .75));
        makeBox(tray, .24, .03, .21, 0, .15, -.16, std(0x2c3036, .8));
      }
    });
    // Under-sink diagonal double cabinet (facing -d / -w along sink angle -3π/4!)
    // Hides the static angled under-sink doors + handles when opened so ZERO items poke through closed doors!
    {
      const cut = .52, q = Math.SQRT1_2;
      const skD = frontFaceD - cut * .5 + .004 * q, skW = K.bar0 - cut * .5 + .004 * q;
      const underSinkStatic = collectStaticIn(
        skD - .30, skD + .30,
        y2 + .10, y2 + .86,
        skW - .30, skW + .30,
        (o, b) => (b.max.x - b.min.x) < .38 && (b.max.z - b.min.z) < .38 && (b.max.y - b.min.y) < .82
      );
      const skAnchor = new THREE.Group();
      skAnchor.position.set(skD, y2 + .487, skW);
      skAnchor.rotation.y = -Math.PI * .75; // exact outward normal of sink front (-q, 0, -q)!
      addRoot(skAnchor);
      const underSinkCab = hingedDoor({
        parent: skAnchor, mode: 'double', width: .68, height: .73, thick: .022, z: .006, openAngle: 1.48,
        onProgress(p) {
          const showStatic = p <= .015;
          for (const m of underSinkStatic) m.visible = showStatic;
        },
        buildInterior(intG, { width, height }) {
          makeBox(intG, width - .03, height - .03, .016, 0, 0, .004, darkRecessMat);
          makeCyl(intG, .038, .042, .18, 10, -.16, -.20, .06, std(0x2c98d8, .35)); // dish soap
          makeCyl(intG, .034, .038, .20, 10, -.04, -.19, .06, std(0x48a852, .4)); // cleaner spray
          makeBox(intG, .12, .04, .08, .12, -.26, .06, std(0xf2d044, .85)); // sponges
        },
        buildLeaf(hinge, { width: lw, height: lh, thick, side }) {
          makeBox(hinge, lw, lh, thick, -side * lw * .5, 0, thick * .5 + .006, whiteCabMat, true);
          makeBox(hinge, .014, .10, .020, -side * (lw - .04), lh * .24, thick + .018, chromeMat);
        }
      });
      registerInteract({
        id: 'kitchen-under-sink', level: 2,
        d: skD - .14, w: skW - .14, y: y2 + .48,
        point: worldPt(skD - .06, y2 + .48, skW - .06),
        reach: 1.8, rayRadius: .38, minDot: .26,
        label: () => underSinkCab.open ? '🧽 Close under-sink cabinet' : '🧽 Open under-sink cabinet',
        go: () => underSinkCab.toggle(),
      });
    }
    // Peninsula working-side return cabinet (facing -w into kitchen work aisle!)
    addKitchenCabinet({
      id: 'kitchen-peninsula-return', name: 'peninsula return cabinet', mode: 'single', hingeSide: -1,
      d: 13.643, w: K.bar0 + .018, y: .486, nx: 0, nz: -1,
      width: .49, height: .75,
      populate(intG) {
        makeBox(intG, .42, .016, .12, 0, .02, .05, woodTrayMat);
        makeCyl(intG, .11, .11, .14, 14, -.06, -.20, .06, stainlessMat);
        makeBox(intG, .18, .12, .10, .08, .10, .06, std(0xd8c8a8, .8));
      }
    });
    // Upper double cabinet above prep counter (full 0.976m tall upper!)
    addKitchenCabinet({
      id: 'kitchen-upper-cabinet', name: 'upper dish cabinet', mode: 'double', upper: true,
      d: (prepStart + R0) * .5, w: upFaceW, y: 1.891,
      width: (R0 - prepStart) - .02, height: .976,
      populate(intG, { width, height }) {
        for (const sy of [-.14, .18]) makeBox(intG, width - .05, .016, .10, 0, sy, .05, woodTrayMat);
        for (let p = 0; p < 5; p++) makeCyl(intG, .092, .084, .014, 14, -width * .22, -height * .40 + p * .018, .055, porcelainMat);
        for (let m = 0; m < 3; m++) makeCyl(intG, .032, .030, .072, 10, -width * .20 + m * .11, -.09, .055, std([0x3b86b8, 0xd86248, 0x5ea368][m], .35));
        for (let b = 0; b < 3; b++) makeCyl(intG, .070, .046, .030, 12, width * .20, -height * .38 + b * .028, .055, porcelainMat);
      }
    });
    // Short upper double cabinet above microwave (0.562m at y: 2.101)
    addKitchenCabinet({
      id: 'kitchen-upper-micro', name: 'above-microwave cabinet', mode: 'double', upper: true,
      d: (R0 + R1) * .5, w: upFaceW, y: 2.101,
      width: (R1 - R0) - .02, height: .562,
      populate(intG) {
        makeBox(intG, .18, .26, .08, -.14, -.08, .05, std(0xd86832, .7));
        makeBox(intG, .16, .24, .08, .10, -.09, .05, std(0x3a6fa8, .7));
      }
    });
    // Upper corner cabinet right of microwave (full 0.976m tall!)
    addKitchenCabinet({
      id: 'kitchen-upper-corner', name: 'upper spice cabinet', mode: 'double', upper: true,
      d: (R1 + frontFaceD + .28) * .5, w: upFaceW, y: 1.891,
      width: (frontFaceD + .28 - R1) - .02, height: .976,
      populate(intG, { width }) {
        for (const sy of [-.14, .18]) makeBox(intG, width - .05, .016, .10, 0, sy, .05, woodTrayMat);
        for (let g = 0; g < 4; g++) makeCyl(intG, .028, .024, .10, 10, -width * .26 + g * .09, -.07, .055, std(0xdff2ff, .15));
      }
    });
    // Upper sink-wall cabinets — exact 3-door split: left single + right double!
    addKitchenCabinet({
      id: 'kitchen-upper-sink-left', name: 'upper corner mug cabinet', mode: 'single', hingeSide: -1, upper: true,
      d: K.d1 - .335, w: .808, y: 1.891, nx: -1, nz: 0,
      width: .405, height: .976,
      populate(intG, { width }) {
        for (const sy of [-.14, .18]) makeBox(intG, width - .05, .016, .10, 0, sy, .05, woodTrayMat);
        for (let j = 0; j < 2; j++) makeCyl(intG, .046, .046, .13, 12, -.08 + j * .16, -.06, .055, std([0xc48e54, 0x6c8864][j], .45));
      }
    });
    addKitchenCabinet({
      id: 'kitchen-upper-sink-pair', name: 'upper mug cabinet', mode: 'double', upper: true,
      d: K.d1 - .335, w: 1.433, y: 1.891, nx: -1, nz: 0,
      width: .82, height: .976,
      populate(intG, { width }) {
        for (const sy of [-.14, .18]) makeBox(intG, width - .05, .016, .10, 0, sy, .05, woodTrayMat);
        for (let m = 0; m < 4; m++) makeCyl(intG, .034, .030, .080, 10, -.24 + m * .16, -.08, .055, std([0xf4f2ec, 0x2c6ca8, 0xd85a48, 0x4c9264][m], .35));
        for (let j = 0; j < 2; j++) makeCyl(intG, .050, .050, .14, 12, -.12 + j * .24, .26, .055, std([0xe8b842, 0xa84c42][j], .45));
      }
    });
    // Over-fridge upper cabinets — exact 3-door split: left corner single + right double!
    addKitchenCabinet({
      id: 'kitchen-upper-fridge-corner', name: 'over-fridge corner cabinet', mode: 'single', hingeSide: 1, upper: true,
      d: prepStart + .004, w: .898, y: 2.096, nx: 1, nz: 0,
      width: .50, height: .566,
      populate(intG) {
        makeBox(intG, .24, .14, .10, 0, -.12, .055, porcelainMat);
      }
    });
    addKitchenCabinet({
      id: 'kitchen-upper-fridge-pair', name: 'over-fridge cabinet', mode: 'double', upper: true,
      d: prepStart + .004, w: 1.670, y: 2.096, nx: 1, nz: 0,
      width: 1.01, height: .566,
      populate(intG) {
        makeBox(intG, .34, .03, .12, -.16, -.16, .06, porcelainMat);
        makeBox(intG, .24, .14, .12, .18, -.10, .06, darkStainless);
      }
    });

    // --- 2c. PLUGGABLE CORDS BEHIND REAL RICE COOKER, TOASTER, KETTLE & COFFEE MAKER ---
    const prepAnchor = makeOrientedGroup((prepStart + R0) * .5, y2, stoveFace, 0, 1);
    const riceCord = plugCord({ parent: prepAnchor, name: 'rice cooker', x: (R0 - .70) - (prepStart + R0) * .5, y: .91, z: -.34, backZ: -.26, outletX: .08, outletY: .22 });
    registerInteract({
      id: 'plug-rice-cooker', level: 2,
      d: R0 - .64, w: .46, y: y2 + 1.08,
      point: worldPt(R0 - .64, y2 + 1.08, .46),
      reach: 1.45, rayRadius: .24, minDot: .36,
      label: () => riceCord.plugged ? '🔌 Unplug rice cooker' : '🔌 Plug in rice cooker',
      go: () => riceCord.toggle(),
    });

    // Toaster beside rice cooker on prep wall!
    const toasterCord = plugCord({ parent: prepAnchor, name: 'toaster', x: (R0 - .524) - (prepStart + R0) * .5, y: .91, z: -.34, backZ: -.26, outletX: -.06, outletY: .22 });
    registerInteract({
      id: 'plug-toaster', level: 2,
      d: R0 - .524, w: .46, y: y2 + 1.08,
      point: worldPt(R0 - .524, y2 + 1.08, .46),
      reach: 1.45, rayRadius: .24, minDot: .36,
      label: () => toasterCord.plugged ? '🔌 Unplug toaster' : '🔌 Plug in toaster',
      go: () => toasterCord.toggle(),
    });

    // Kettle & Coffee Maker flush on the sink-wall backsplash (z: 0, backZ: -.255)!
    const kettleAnchor = makeOrientedGroup(K.d1 - .26, y2, 1.01, -1, 0);
    const kettleCord = plugCord({ parent: kettleAnchor, name: 'kettle', x: 0, y: .91, z: 0, backZ: -.255, outletX: -.06, outletY: .22 });
    registerInteract({
      id: 'plug-kettle', level: 2,
      d: K.d1 - .36, w: 1.01, y: y2 + 1.08,
      point: worldPt(K.d1 - .36, y2 + 1.08, 1.01),
      reach: 1.55, rayRadius: .24, minDot: .34,
      label: () => kettleCord.plugged ? '🔌 Unplug kettle' : '🔌 Plug in kettle',
      go: () => kettleCord.toggle(),
    });

    const coffeeAnchor = makeOrientedGroup(K.d1 - .26, y2, 1.18, -1, 0);
    const coffeeCord = plugCord({ parent: coffeeAnchor, name: 'coffee maker', x: 0, y: .91, z: 0, backZ: -.255, outletX: .08, outletY: .22 });
    registerInteract({
      id: 'plug-coffee-maker', level: 2,
      d: K.d1 - .36, w: 1.18, y: y2 + 1.08,
      point: worldPt(K.d1 - .36, y2 + 1.08, 1.18),
      reach: 1.55, rayRadius: .26, minDot: .34,
      label: () => coffeeCord.plugged ? '🔌 Unplug coffee maker' : '🔌 Plug in coffee maker',
      go: () => coffeeCord.toggle(),
    });

    // --- 2d. WHITE OVEN (hides static oven front + handle + 3 hanging dish towels when open!) ---
    const rMid = (R0 + R1) * .5;
    const ovenStaticFront = collectStaticIn(
      R0 - .02, R1 + .02,
      y2 + .26, y2 + .77,
      stoveFace - .01, stoveFace + .18,
      o => o.name !== 'range'
    );
    const ovenAnchor = makeOrientedGroup(rMid, y2 + .52, stoveFace + .026, 0, 1);
    const ovenDoor = hingedDoor({
      parent: ovenAnchor, mode: 'dropdown', width: .72, height: .48, thick: .034, z: .004, openAngle: 1.42,
      onOpenSfx() { tone(160, .14, 'triangle', .045, 0, -40); tone(380, .07, 'sine', .022, .06); },
      onCloseSfx() { tone(140, .11, 'triangle', .048, 0, -30); },
      onProgress(p) {
        const showStatic = p <= .015;
        for (const m of ovenStaticFront) m.visible = showStatic;
      },
      buildInterior(intG, { width, height }) {
        makeBox(intG, width - .06, height - .06, .016, 0, 0, -.004, new THREE.MeshBasicMaterial({ color: 0xffb35c }));
        makeBox(intG, width - .14, .014, .014, 0, -height * .36, .035, new THREE.MeshBasicMaterial({ color: 0xff5a1a }));
        for (const ry of [-.08, .09]) makeBox(intG, width - .08, .009, .14, 0, ry, .055, chromeMat);
        makeBox(intG, .28, .022, .12, 0, -.062, .055, std(0xb8844c, .4, .5));
      },
      buildLeaf(hinge, { width, height, thick }) {
        makeBox(hinge, width, height, thick, 0, height * .5, thick * .5, whiteGlossMat, true);
        makeBox(hinge, width - .16, height - .18, .01, 0, height * .46, thick + .004, darkGlassMat);
        makeBox(hinge, width - .12, .022, .028, 0, height - .055, thick + .018, whiteCabMat);
      }
    });
    registerInteract({
      id: 'kitchen-oven', level: 2,
      d: rMid, w: stoveFace + .06, y: y2 + .54,
      point: worldPt(rMid, y2 + .54, stoveFace + .06),
      reach: 1.75, rayRadius: .38, minDot: .28,
      label: () => ovenDoor.open ? '🔥 Close oven' : '🔥 Open oven',
      go: () => ovenDoor.toggle(),
    });

    // 2f. White Microwave (R0..R1, y = y2 + 1.42..1.82, facing +w from w = .648!) — hides static curved handle!
    const microStaticFront = collectStaticIn(
      R1 - .20, R1 - .12,
      y2 + 1.43, y2 + 1.78,
      .64, .72,
      (o, b) => (b.max.z - b.min.z) < .10
    );
    const microAnchor = makeOrientedGroup(rMid - .069, y2 + 1.62, .650, 0, 1);
    let turntable = null;
    const microDoor = hingedDoor({
      parent: microAnchor, mode: 'single', width: .620, height: .36, thick: .026, z: .004, hingeSide: -1, openAngle: 1.60,
      onOpenSfx() { tone(2120, .09, 'sine', .042); tone(2120, .09, 'sine', .036, .12); },
      onCloseSfx() { tone(240, .07, 'triangle', .042); },
      onProgress(p) {
        const showStatic = p <= .015;
        for (const m of microStaticFront) m.visible = showStatic;
      },
      buildInterior(intG, { width, height }) {
        makeBox(intG, width - .05, height - .05, .014, 0, 0, -.004, new THREE.MeshBasicMaterial({ color: 0xfff0c2 }));
        turntable = new THREE.Group(); turntable.position.set(0, -height * .34, .05); intG.add(turntable);
        makeCyl(turntable, .10, .10, .010, 14, 0, 0, 0, std(0xeaf6ff, .15));
        makeCyl(turntable, .034, .030, .064, 10, .02, .038, 0, std(0xd96645, .35));
      },
      buildLeaf(hinge, { width, height, thick, side }) {
        makeBox(hinge, width, height, thick, -side * width * .5, 0, thick * .5, whiteGlossMat, true);
        makeBox(hinge, width - .14, height - .10, .008, -side * width * .5, 0, thick + .004, darkGlassMat);
        // Vertical white pull bar matching real over-range microwave!
        makeBox(hinge, .022, .24, .024, -side * (width - .042), 0, thick + .018, whiteGlossMat);
      }
    });
    updaters.push(dt => { if (turntable && microDoor.open) turntable.rotation.y += dt * 1.4; });
    registerInteract({
      id: 'kitchen-microwave', level: 2,
      d: rMid, w: .68, y: y2 + 1.62,
      point: worldPt(rMid, y2 + 1.62, .68),
      reach: 1.85, rayRadius: .34, minDot: .28,
      label: () => microDoor.open ? '📻 Close microwave' : '📻 Open microwave',
      go: () => microDoor.toggle(),
    });

    // 2g. Stainless Dishwasher (exact mv.js line 3080: face = K.front + .021, w ∈ [1.25, 1.85], facing -d!)
    const dwFace = (K.front ?? (K.d1 - .61)) + .018;
    const dwMidW = 1.55;
    const dwStaticFront = collectStaticIn(
      dwFace - .03, dwFace + .05,
      y2 + .08, y2 + .87,
      1.24, 1.86,
      (o, b) => (b.max.x - b.min.x) < .10
    );
    const dwAnchor = makeOrientedGroup(dwFace, y2 + .47, dwMidW, -1, 0);
    const dwDoor = hingedDoor({
      parent: dwAnchor, mode: 'dropdown', width: .58, height: .74, thick: .034, z: .004, openAngle: 1.44,
      onOpenSfx() { tone(260, .10, 'triangle', .04, 0, -50); },
      onCloseSfx() { tone(190, .09, 'triangle', .044); },
      onProgress(p) {
        const showStatic = p <= .015;
        for (const m of dwStaticFront) m.visible = showStatic;
      },
      buildInterior(intG, { width, height }) {
        makeBox(intG, width - .05, height - .06, .016, 0, 0, -.004, std(0x9ca4ac, .35, .65));
        for (const ry of [-.20, .14]) makeBox(intG, width - .09, .014, .18, 0, ry, .08, std(0xdde2e6, .5));
        for (let i = -3; i <= 2; i++) makeCyl(intG, .09, .09, .012, 12, i * .054, -.11, .085, porcelainMat).rotation.z = Math.PI * .5;
        for (let i = -2; i <= 2; i++) makeCyl(intG, .030, .026, .064, 10, i * .082, .18, .08, porcelainMat);
        makeBox(intG, .11, .09, .08, width * .28, -.15, .10, std(0x6c757d, .6));
        for (let s = 0; s < 5; s++) makeBox(intG, .010, .12, .006, width * .24 + s * .017, -.08, .10, chromeMat);
      },
      buildLeaf(hinge, { width, height, thick }) {
        makeBox(hinge, width, height, thick, 0, height * .5, thick * .5, stainlessMat, true);
        // Dark upper control strip + recessed pocket grip (matches real stainless Bosch/Whirlpool front!)
        makeBox(hinge, width - .02, .095, .008, 0, height - .052, thick + .004, darkStainless);
        makeBox(hinge, .16, .036, .010, 0, height - .052, thick + .007, rubberMat);
      }
    });
    let dwWashT = 0, dwWashSfxT = 0;
    const dwOnDoneCbs = [];
    function startDishWash(bannerMsg) {
      dwDoor.setOpen(false);
      dwWashT = 6.0; dwWashSfxT = 0;
      tone(640, .08, 'sine', .038); tone(840, .10, 'sine', .034, .09);
      api.banner?.(bannerMsg || '🍽 Washing spoons & dishes…', '6-second rinse & sanitize cycle started.');
    }
    loadSpoonsAndWashFn = (onDone) => {
      if (typeof onDone === 'function') dwOnDoneCbs.push(onDone);
      if (dwWashT <= 0) startDishWash('🍽 Spoons loaded — washing dishes…');
      return true;
    };
    updaters.push((dt, d, w, level) => {
      if (dwWashT <= 0) return;
      dwWashT -= dt; dwWashSfxT -= dt;
      const dist = level === 2 ? Math.hypot(d - dwFace, w - dwMidW) : 99;
      if (dwWashSfxT <= 0 && dwWashT > .2 && dist < 5.5) {
        dwWashSfxT = .34;
        tone(210 + Math.random() * 90, .28, 'sine', .016, 0, 65);
      }
      if (dwWashT <= 0) {
        dwWashT = 0;
        tone(784, .12, 'triangle', .045, 0); tone(1046, .16, 'triangle', .045, .12);
        api.banner?.('✨ Dishes & spoons sparkling clean!', '');
        while (dwOnDoneCbs.length) { try { dwOnDoneCbs.shift()(); } catch {} }
      }
    });
    registerInteract({
      id: 'kitchen-dishwasher', level: 2,
      d: dwFace - .04, w: dwMidW, y: y2 + .52,
      point: worldPt(dwFace - .04, y2 + .52, dwMidW),
      reach: 1.8, rayRadius: .40, minDot: .28,
      label: () => dwWashT > 0 ? `🧼 Washing dishes (${Math.ceil(dwWashT)}s)…` : dwDoor.open ? '🍽 Load spoons & wash dishes' : '🍽 Open dishwasher',
      go() { if (dwWashT > 0) return; if (!dwDoor.open) dwDoor.setOpen(true); else startDishWash(); }
    });
  }

  // =========================================================================
  // 3. LAUNDRY LOUVERED BIFOLD SHUTTERS -> REVEALS REAL WASHER & DRYER!
  //    Exact mv.js lines 3424–3438: shutters at x ≈ 12.108, z ∈ [3.75, 5.10],
  //    AND solid backing wall at x ∈ [11.42, 12.10], z ∈ [3.76, hallWall]
  //    which MUST hide when shutters open so you see the Washer & Dryer!
  // =========================================================================
  {
    const shutterD = 12.108, wMin = 3.76, wMax = 5.10, wMid = (wMin + wMax) * .5;
    const foundShutters = [];
    const backingWalls = [];

    for (const o of group.children) {
      if (!o.isMesh || !o.visible || o.isInstancedMesh) continue;
      if (addedRoots.includes(o)) continue;
      const b = localBoxOf(o);
      if (!b) continue;
      const cx = (b.min.x + b.max.x) * .5, cz = (b.min.z + b.max.z) * .5;
      const sx = b.max.x - b.min.x, sy = b.max.y - b.min.y, sz = b.max.z - b.min.z;
      // 1) Backing beige wall block right behind the louvers (11.42..12.10, 3.76..hallWall)
      if (b.min.x >= 11.35 && b.max.x <= 12.14 && sx > .45 && sx < .85 && cz > 3.70 && cz < 5.30 && b.min.y >= y2 - .08 && sy > 2.0) {
        o.userData.noBatch = true;
        backingWalls.push(o);
        restoredOnDispose.push(() => { o.visible = true; });
        continue;
      }
      // 2) The 4 louvered bifold planes, mid rails & knobs at x ∈ [12.06..12.18], z ∈ [3.74..5.10]
      if (cx > 12.06 && cx < 12.18 && cz > 3.74 && cz < 5.10 && b.min.y >= y2 - .08 && b.max.y <= y2 + 2.26 && sx < .12 && sz < .50) {
        o.userData.noBatch = true;
        const origPos = o.position.clone(), origScale = o.scale.clone();
        foundShutters.push({ mesh: o, origPos, origScale, side: cz < wMid ? -1 : 1 });
        restoredOnDispose.push(() => { o.position.copy(origPos); o.scale.copy(origScale); o.visible = true; });
      }
    }

    // Recessed laundry alcove + Washer & Dryer (visible ONLY when shutters open!)
    const laundryRoot = addRoot(new THREE.Group());
    laundryRoot.visible = false;
    // Recessed alcove interior walls + ceiling + upper header wall (ZERO attic void when open!)
    makeBox(laundryRoot, .04, 2.28, 1.38, 11.44, y2 + 1.14, wMid, std(0xede8dc, .9));
    makeBox(laundryRoot, .68, 2.28, .04, 11.76, y2 + 1.14, wMin + .01, std(0xe5dfd3, .9));
    makeBox(laundryRoot, .68, 2.28, .04, 11.76, y2 + 1.14, wMax - .01, std(0xe5dfd3, .9));
    makeBox(laundryRoot, .72, .04, 1.40, 11.78, y2 + 2.28, wMid, std(0xf2eee6, .9));
    makeBox(laundryRoot, .06, .22, 1.40, 12.09, y2 + 2.385, wMid, std(0xe8e1d4, .9));

    const drums = [], cycleLeds = [], laundryDoors = [];
    for (const u of [
      { id: 'laundry-washer-door', name: 'washer door', w: 4.10, soap: true, ledHex: 0x36c8ff, clothes: [0x2f6fb3, 0xe8e4dc, 0xd84c4c] },
      { id: 'laundry-dryer-door', name: 'dryer door', w: 4.74, soap: false, ledHex: 0xffa638, clothes: [0xf2c94c, 0x4ca868, 0xe8e4dc] },
    ]) {
      const ug = new THREE.Group(); ug.position.set(11.78, y2, u.w); laundryRoot.add(ug);
      makeBox(ug, .54, .88, .58, 0, .44, 0, whiteGlossMat, true);
      makeBox(ug, .024, .13, .56, .272, .805, 0, std(0xe5e8ec, .42));
      makeCyl(ug, .030, .030, .022, 12, .288, .805, 0, chromeMat).rotation.z = Math.PI * .5;
      const ledMat = new THREE.MeshBasicMaterial({ color: 0x48525c });
      makeBox(ug, .012, .024, .060, .288, .805, .14, ledMat);
      cycleLeds.push({ mat: ledMat, activeHex: u.ledHex });
      if (u.soap) makeBox(ug, .016, .082, .14, .282, .805, -.17, whiteCabMat);
      // Hinged front-load porthole door (swings outward +X!)
      const doorHinge = new THREE.Group();
      doorHinge.position.set(.274, .43, -.19);
      ug.add(doorHinge);
      const bezel = new THREE.Mesh(new THREE.TorusGeometry(.185, .022, 10, 24), chromeMat);
      bezel.rotation.y = Math.PI * .5; bezel.position.set(0, 0, .19); bezel.userData.noBatch = true; doorHinge.add(bezel);
      makeCyl(doorHinge, .175, .175, .016, 20, -.002, 0, .19,
        new THREE.MeshStandardMaterial({ color: 0x16202a, roughness: .14, metalness: .32, transparent: true, opacity: .72, depthWrite: false })).rotation.z = Math.PI * .5;
      const lDoor = { id: u.id, name: u.name, hinge: doorHinge, open: false, prog: 0 };
      laundryDoors.push(lDoor);
      const drum = new THREE.Group(); drum.position.set(.240, .43, 0); ug.add(drum);
      makeCyl(ug, .165, .165, .012, 18, .225, .43, 0, std(0x3a424c, .4, .6)).rotation.z = Math.PI * .5;
      u.clothes.forEach((cHex, ci) => {
        const a = (ci / u.clothes.length) * Math.PI * 2;
        const cl = new THREE.Mesh(new THREE.SphereGeometry(.060, 8, 6), std(cHex, .88));
        cl.scale.set(.5, 1.1, .9); cl.position.set(0, Math.sin(a) * .08, Math.cos(a) * .08); cl.userData.noBatch = true; drum.add(cl);
      });
      drums.push({ group: drum, phase: u.soap ? 0 : 1.7 });
      registerInteract({
        id: u.id, level: 2,
        d: 12.06, w: u.w, y: y2 + .43,
        point: worldPt(12.06, y2 + .43, u.w),
        reach: 1.75, rayRadius: .30, minDot: .28,
        enabled: () => laundryOpen && laundryProg > .45 && !laundryRunning,
        label: () => lDoor.open ? `🧺 Close ${u.name}` : `🧺 Open ${u.name}`,
        go() {
          lDoor.open = !lDoor.open;
          tone(lDoor.open ? 340 : 210, .09, 'triangle', .036);
        }
      });
    }
    makeBox(laundryRoot, .36, .028, 1.24, 11.74, y2 + 1.38, wMid, whiteCabMat);
    makeCyl(laundryRoot, .062, .070, .22, 10, 11.78, y2 + 1.50, 4.08, std(0xf26422, .45));
    makeCyl(laundryRoot, .052, .060, .19, 10, 11.78, y2 + 1.49, 4.30, std(0x52a8e8, .45));
    makeBox(laundryRoot, .24, .14, .28, 11.78, y2 + 1.46, 4.74, std(0xeae4d6, .8));

    let laundryOpen = false, laundryProg = 0, laundryRunning = false, laundryRunT = 0, laundrySfxT = 0;
    function toggleLaundryShutters() {
      laundryOpen = !laundryOpen;
      if (!laundryOpen) for (const ld of laundryDoors) ld.open = false;
      tone(laundryOpen ? 300 : 210, .14, 'triangle', .04, 0, laundryOpen ? 60 : -50);
    }
    function toggleWasherDryer() {
      laundryRunning = !laundryRunning;
      if (laundryRunning) {
        for (const ld of laundryDoors) ld.open = false; // auto-close doors before spinning!
        laundryRunT = 18.0;
        tone(523, .08, 'triangle', .04, 0); tone(659, .08, 'triangle', .04, .08); tone(784, .10, 'triangle', .04, .16);
        api.banner?.('🌀 Washer & dryer running!', '');
      } else {
        laundryRunT = 0; tone(340, .09, 'triangle', .035, 0, -90);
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
        const targetZ = s.side < 0 ? wMin + .03 : wMax - .03;
        s.mesh.position.z = s.origPos.z + (targetZ - s.origPos.z) * e;
        // Rotated PlaneGeometry louvers have their width along local X instead of local Z!
        if (Math.abs(s.mesh.rotation.y) > 1) s.mesh.scale.x = s.origScale.x * (1 - .86 * e);
        else s.mesh.scale.z = s.origScale.z * (1 - .86 * e);
        s.mesh.visible = laundryProg < .95;
      }
      for (const ld of laundryDoors) {
        const dtgt = ld.open ? 1 : 0;
        if (ld.prog !== dtgt) {
          ld.prog += (dtgt - ld.prog) * Math.min(1, dt * 7.5);
          if (Math.abs(dtgt - ld.prog) < .003) ld.prog = dtgt;
        }
        ld.hinge.rotation.y = smoothstep(ld.prog) * 1.42;
      }
      // Hide solid backing wall while shutters are open so Washer & Dryer are 100% visible!
      for (const bw of backingWalls) bw.visible = laundryProg <= .03;
      laundryRoot.visible = laundryProg > .02;

      if (laundryRunning) {
        laundryRunT -= dt;
        for (const dr of drums) dr.group.rotation.x += dt * (4.6 + dr.phase * .5);
        for (const l of cycleLeds) l.mat.color.setHex(l.activeHex);
        laundrySfxT -= dt;
        const dist = level === 2 ? Math.hypot(d - 12.1, w - wMid) : 99;
        if (laundrySfxT <= 0 && dist < 6.0) {
          laundrySfxT = .42;
          tone(118 + Math.sin(laundryRunT * 5) * 14, .34, 'sine', .016 * (laundryOpen ? 1 : .4));
        }
        if (laundryRunT <= 0) {
          laundryRunning = false;
          for (const l of cycleLeds) l.mat.color.setHex(0x48525c);
          if (dist < 10) { tone(784, .11, 'sine', .04, 0); api.banner?.('✨ Laundry cycle complete!', ''); }
        }
      } else {
        for (const l of cycleLeds) l.mat.color.setHex(laundryOpen ? 0x62707c : 0x3b424a);
      }
    });

    registerInteract({
      id: 'laundry-shutters', level: 2,
      d: shutterD + .12, w: wMid, y: y2 + 1.48,
      point: worldPt(shutterD + .12, y2 + 1.48, wMid),
      reach: 2.0, rayRadius: .58, minDot: .22,
      label: () => laundryOpen ? '🧺 Close laundry shutters' : '🧺 Open laundry shutters',
      go: toggleLaundryShutters,
    });
    registerInteract({
      id: 'laundry-washer-dryer', level: 2,
      d: 12.02, w: wMid, y: y2 + .55,
      point: worldPt(12.02, y2 + .55, wMid),
      reach: 1.85, rayRadius: .48, minDot: .26,
      enabled: () => laundryOpen && laundryProg > .45,
      label: () => laundryRunning ? '⏹ Stop washer & dryer' : '🌀 Run washer & dryer',
      go: toggleWasherDryer,
    });
  }

  // =========================================================================
  // 4. HALLWAY BOARD-GAME LINEN CABINET (Exact mv.js line 3835: d = 11.94, w ∈ [5.14, 6.08])
  //    Hides all 4 static doors + steel handles when open so ZERO floating handles remain!
  // =========================================================================
  {
    const cabD = 11.93, cabW0 = 5.18, cabW1 = 6.04, cabWMid = (cabW0 + cabW1) * .5;
    const gameStaticDoors = collectStaticIn(
      11.88, 11.965,
      y2 + .08, y2 + 2.40,
      5.16, 6.07,
      (o, b) => (b.max.x - b.min.x) < .10
    );
    const cabAnchor = makeOrientedGroup(cabD, y2 + 1.23, cabWMid, -1, 0);
    const gameCab = hingedDoor({
      parent: cabAnchor, mode: 'double', width: cabW1 - cabW0, height: 2.22, thick: .026, z: .004, openAngle: 1.60,
      onProgress(p) {
        const showStatic = p <= .015;
        for (const m of gameStaticDoors) m.visible = showStatic;
      },
      buildInterior(intG, { width, height }) {
        makeBox(intG, width - .04, height - .04, .016, 0, 0, -.004, std(0xeee9df, .86));
        const shelfYs = [-.74, -.28, .18, .62];
        for (const sy of shelfYs) makeBox(intG, width - .05, .020, .14, 0, sy, .05, whiteCabMat);
        for (const [gx, gy, sx, sy, sz, cHex] of [
          [-.04, shelfYs[1] + .045, .40, .062, .14, 0xd6322c], [.02, shelfYs[1] + .108, .36, .058, .14, 0x2665ad],
          [-.02, shelfYs[1] + .166, .32, .052, .14, 0x2e8b4e], [-.06, shelfYs[2] + .048, .30, .068, .14, 0xe88324],
          [.04, shelfYs[2] + .112, .28, .054, .14, 0x7c2d3b], [-.02, shelfYs[2] + .164, .32, .042, .14, 0x282624],
          [-.20, shelfYs[0] + .16, .065, .28, .14, 0xf2c230], [-.11, shelfYs[0] + .15, .060, .26, .14, 0x8a4baf],
          [-.02, shelfYs[0] + .16, .068, .28, .14, 0x28969e], [.08, shelfYs[0] + .14, .060, .24, .14, 0xe0587a],
          [-.14, shelfYs[3] + .07, .24, .11, .14, 0xf7f5ef], [.14, shelfYs[3] + .07, .24, .11, .14, 0xc8d8c8],
        ]) makeBox(intG, sx, sy, sz, gx, gy, .055, std(cHex, .52));
      },
      buildLeaf(hinge, { width: lw, height: lh, thick, side }) {
        makeBox(hinge, lw, lh, thick, -side * lw * .5, 0, thick * .5, whiteCabMat, true);
        makeCyl(hinge, .012, .012, .022, 10, -side * (lw - .04), -.04, thick + .012, chromeMat).rotation.x = Math.PI * .5;
      }
    });
    registerInteract({
      id: 'board-game-cabinet', level: 2,
      d: cabD - .08, w: cabWMid, y: y2 + 1.15,
      point: worldPt(cabD - .08, y2 + 1.15, cabWMid),
      reach: 1.9, rayRadius: .50, minDot: .25,
      label: () => gameCab.open ? '🎲 Close board game cabinet' : '🎲 Open board game cabinet',
      go: () => gameCab.toggle(),
    });
  }

  // =========================================================================
  // 5. SECOND BEDROOM (BUNK ROOM) DOOR + UNDER-BUNK STORAGE BINS
  //    Exact mv.js line 3849: opening d = 9.82..10.74 + suiteShift, w = 6.08..6.20
  //    Hides static open door slab & clears its grid2 footprint so ZERO double doors exist!
  // =========================================================================
  {
    const d0 = 9.82 + suiteShift, d1 = Math.min(10.74 + suiteShift, 11.95), doorCenterD = (d0 + d1) * .5;
    const doorWPos = 6.14, leafW = d1 - d0, leafH = 2.04;
    const staticBunkDoor = collectStaticIn(
      9.72 + suiteShift, 9.95 + suiteShift,
      y2 - .02, y2 + 2.12,
      6.18, 7.12,
      (o, b) => (b.max.x - b.min.x) < .18
    );
    for (const m of staticBunkDoor) m.visible = false;
    clearGridBox(room.grid2, 9.72 + suiteShift, 9.95 + suiteShift, 6.18, 7.10);

    const bDoorBase = makeOrientedGroup(doorCenterD, y2 + leafH * .5, doorWPos, 0, 1);
    const bunkDoor = hingedDoor({
      parent: bDoorBase, mode: 'single', width: leafW, height: leafH, thick: .040,
      hingeSide: -1, openAngle: 1.58, initialOpen: true, hideWhenClosed: false,
      onOpenSfx() { tone(560, .035, 'square', .022); tone(250, .09, 'triangle', .036, .03); },
      onCloseSfx() { tone(175, .08, 'triangle', .045); tone(680, .035, 'square', .026, .05); },
      buildLeaf(hinge, { width, height, thick, side }) {
        const cx = -side * width * .5;
        makeBox(hinge, width, height, thick, cx, 0, 0, whiteCabMat, true);
        const panelMat = std(0xe8e4db, .62);
        for (const fz of [-thick * .5 - .003, thick * .5 + .003]) {
          for (const py of [-.56, .12, .66]) for (const px of [-.18, .18]) makeBox(hinge, .28, py > .5 ? .34 : .52, .005, cx + px, py, fz, panelMat);
          const kx = -side * (width - .085);
          makeCyl(hinge, .026, .026, .012, 12, kx, -.08, fz, chromeMat).rotation.x = Math.PI * .5;
          const knob = new THREE.Mesh(new THREE.SphereGeometry(.026, 10, 8), chromeMat);
          knob.position.set(kx, -.08, fz + Math.sign(fz) * .032); knob.userData.noBatch = true; hinge.add(knob);
        }
      }
    });
    registerInteract({
      id: 'bunk-bedroom-door', level: 2,
      d: doorCenterD, w: doorWPos, y: y2 + 1.05,
      point: worldPt(doorCenterD, y2 + 1.05, doorWPos),
      reach: 1.85, rayRadius: .52, minDot: .22,
      label: () => bunkDoor.open ? '🚪 Close bedroom door' : '🚪 Open bedroom door',
      go: () => bunkDoor.toggle(),
    });

    // Two slide-out under-bunk toy/storage bins (facing +d from beneath the lower bunk!)
    for (const [bi, bw, bName] of [[1, 7.38, 'under-bunk toy bin'], [2, 7.95, 'under-bunk game bin']]) {
      const binD = 9.61 + suiteShift;
      const binStatic = collectStaticIn(binD - .12, binD + .12, y2, y2 + .24, bw - .26, bw + .26, (o, b) => (b.max.y - b.min.y) < .26);
      const binAnchor = makeOrientedGroup(binD, y2, bw, 1, 0);
      const binDr = slidingDrawer({
        parent: binAnchor, x: 0, y: .10, z: .004,
        width: .48, height: .16, depth: .40, travel: .34,
        frontMat: std(0x6b8298, .72), boxMat: std(0x52677b, .80),
        populate(tray) {
          makeBox(tray, .12, .08, .12, -.12, -.02, -.16, std(0xd84c3c, .6));
          makeBox(tray, .14, .06, .16, .08, -.03, -.18, std(0xf2c842, .6));
          makeBox(tray, .10, .07, .12, 0, -.025, -.28, std(0x4ca868, .6));
        }
      });
      const bTick = binDr.tick;
      binDr.tick = dt => {
        bTick(dt);
        const openNow = binDr.progress > .015;
        for (const m of binStatic) m.visible = !openNow;
      };
      registerInteract({
        id: 'bunk-bin-' + bi, level: 2,
        d: binD + .10, w: bw, y: y2 + .18,
        point: worldPt(binD + .10, y2 + .18, bw),
        reach: 1.85, rayRadius: .36, minDot: .24,
        label: () => binDr.open ? `🧸 Slide in ${bName}` : `🧸 Pull out ${bName}`,
        go: () => binDr.toggle(),
      });
    }
  }

  // =========================================================================
  // 6. BACK PATIO CURTAINS (nook slider) & LIVING ROOM BLUE-GREY CURTAIN
  // =========================================================================
  {
    const nook = group.userData.nookSlider;
    const nD0 = nook ? nook.start : 12.6, nD1 = nook ? (nook.end + .95) : 14.5;
    const nW = nook ? (nook.w - .12) : 5.33;
    const nMid = (nD0 + nD1) * .5, nSpan = Math.max(1.6, nD1 - nD0);
    // Collect the 3 static gathered linen drops near w = nW so they hide when drawn (ZERO center Z-fight!)
    const staticPatioDrops = collectStaticIn(
      nD0 - .25, nD1 + .25,
      y2 + .02, y2 + 2.42,
      nW - .22, nW + .20,
      (o, b) => (b.max.z - b.min.z) < .28 && (b.max.y - b.min.y) > 1.4
    );
    const curAnchor = makeOrientedGroup(nMid, y2 + 1.15, nW, 0, -1);
    const fabricMat = std(0xeee8db, .93);
    const leftC = new THREE.Group(); leftC.position.set(-nSpan * .5, 0, 0); curAnchor.add(leftC);
    makeBox(leftC, nSpan * .51, 2.22, .024, nSpan * .255, 0, 0, fabricMat, true);
    const rightC = new THREE.Group(); rightC.position.set(nSpan * .5, 0, 0); curAnchor.add(rightC);
    makeBox(rightC, nSpan * .51, 2.22, .024, -nSpan * .255, 0, 0, fabricMat, true);
    curAnchor.visible = false;
    let curClosed = false, curProg = 0;
    updaters.push(dt => {
      const target = curClosed ? 1 : 0;
      if (curProg !== target) { curProg += (target - curProg) * Math.min(1, dt * 5); if (Math.abs(target - curProg) < .002) curProg = target; }
      const e = smoothstep(curProg);
      curAnchor.visible = curProg > .015;
      for (const dDrop of staticPatioDrops) dDrop.visible = curProg <= .03;
      leftC.scale.x = rightC.scale.x = .10 + .90 * e;
    });
    registerInteract({
      id: 'patio-curtains', level: 2,
      d: nMid, w: nW - .06, y: y2 + 1.35,
      point: worldPt(nMid, y2 + 1.35, nW - .06),
      reach: 2.0, rayRadius: .55, minDot: .25,
      label: () => curClosed ? '🪟 Open patio curtains' : '🪟 Close patio curtains',
      go() { curClosed = !curClosed; tone(curClosed ? 220 : 280, .18, 'sine', .022); },
    });

    // Living Room Deck Slider Curtain — dusty blue-grey fabric matching real t160–t176!
    // Strictly inside w ∈ [4.38, 6.06] so ZERO piercing into primary bedroom (poncho-wall = 6.08)!
    const staticLivingCurtain = collectStaticIn(
      2.42, 2.68,
      y2 + .02, y2 + 2.42,
      5.70, 6.08,
      (o, b) => (b.max.y - b.min.y) > 1.3 && (b.max.x - b.min.x) < .30
    );
    const bSpan = 1.68, bH = 2.18, bAnchor = makeOrientedGroup(2.47, y2 + 1.14, 5.22, 1, 0);
    const blueGreyCurtainMat = std(0x7d96a4, .88);
    const lrCurtain = new THREE.Group();
    lrCurtain.position.set(-bSpan * .5, 0, 0); // local -X = +Z = w 6.06 (tied-back stack edge!)
    bAnchor.add(lrCurtain);
    makeBox(lrCurtain, bSpan, bH, .028, bSpan * .5, 0, 0, blueGreyCurtainMat, true);
    // Subtle vertical pleat ribs
    for (let i = 1; i < 8; i++) makeBox(lrCurtain, .016, bH - .02, .036, (i / 8) * bSpan, 0, .004, std(0x6e8795, .90));
    bAnchor.visible = false;
    let blindClosed = false, blindProg = 0;
    updaters.push(dt => {
      const target = blindClosed ? 1 : 0;
      if (blindProg !== target) { blindProg += (target - blindProg) * Math.min(1, dt * 4.8); if (Math.abs(target - blindProg) < .002) blindProg = target; }
      const e = smoothstep(blindProg);
      bAnchor.visible = blindProg > .015;
      for (const sc of staticLivingCurtain) sc.visible = blindProg <= .03;
      lrCurtain.scale.x = .12 + .88 * e;
    });
    registerInteract({
      id: 'living-room-blinds', level: 2,
      d: 2.54, w: 5.22, y: y2 + 1.45,
      point: worldPt(2.54, y2 + 1.45, 5.22),
      reach: 2.0, rayRadius: .55, minDot: .24,
      label: () => blindClosed ? '🪟 Open living room curtains' : '🪟 Close living room curtains',
      go() { blindClosed = !blindClosed; tone(blindClosed ? 210 : 270, .18, 'sine', .024); },
    });
  }

  // =========================================================================
  // 7. LIVING ROOM FIREPLACE (Exact mv.js: firebox face 2.714, arched screen 2.816)
  //    Logs, embers & dancing flames sit cleanly INSIDE the firebox behind the screen!
  // =========================================================================
  let fireIntensity = 0;
  {
    const fpD = 2.716, fpW = 3.70, fpY = y2 + .14;
    let fpScreen = null;
    for (const o of group.children) {
      if (!o.isMesh || !o.visible || o.isInstancedMesh) continue;
      if (Math.abs(o.position.x - 2.717) < .12 && Math.abs(o.position.z - 3.70) < .10 && Math.abs(o.position.y - (y2 + .12)) < .16) {
        fpScreen = o; o.userData.noBatch = true; break;
      }
    }
    const fpRoot = addRoot(new THREE.Group());
    fpRoot.position.set(fpD, fpY, fpW);
    fpRoot.visible = false;
    const logMat = std(0x3a261a, .94);
    for (const [x, y, z, rz, ry] of [[.018, .052, -.08, Math.PI / 2, .10], [.020, .052, .08, Math.PI / 2, -.10], [.018, .112, 0, Math.PI / 2, .03]]) {
      const lg = makeCyl(fpRoot, .032, .036, .28, 8, x, y, z, logMat);
      lg.rotation.set(0, ry, rz);
    }
    const emberMat = new THREE.MeshBasicMaterial({ color: 0xff5a18, transparent: true, opacity: .90, depthWrite: false, blending: THREE.AdditiveBlending });
    makeBox(fpRoot, .075, .042, .44, .042, .022, 0, emberMat);
    const flames = Array.from({ length: 8 }, (_, i) => {
      const m = new THREE.Mesh(
        new THREE.ConeGeometry(.052 + (i % 3) * .018, .32 + (i % 3) * .11, 6),
        new THREE.MeshBasicMaterial({ color: i % 3 === 0 ? 0xffd054 : i % 2 ? 0xff8c24 : 0xff4e12, transparent: true, opacity: .88, depthWrite: false, blending: THREE.AdditiveBlending })
      );
      m.position.set(.052 + (i % 2) * .015, .22, (i - 3.5) * .064);
      m.userData.noBatch = true; m.layers.set(2); fpRoot.add(m);
      return { mesh: m, baseZ: (i - 3.5) * .064, ph: i * 1.17 };
    });
    const fireLight = new THREE.PointLight(0xff7e2b, 0, 8.5, 1.8);
    fireLight.position.set(.38, .52, 0);
    fpRoot.add(fireLight);

    let fireLit = false, fireT = 0, crackleT = 0;
    updaters.push((dt, d, w, level) => {
      fireT += dt;
      const target = fireLit ? 1 : 0;
      fireIntensity += (target - fireIntensity) * Math.min(1, dt * 3.8);
      if (fireIntensity < .005 && !fireLit) fireIntensity = 0;
      fpRoot.visible = fireIntensity > .01;
      if (fpScreen && fpScreen.material) {
        fpScreen.material.transparent = fireIntensity > .02;
        fpScreen.material.opacity = fireIntensity > .02 ? (1 - fireIntensity * .58) : 1;
      }
      if (fpRoot.visible) {
        const flick = .82 + .18 * Math.sin(fireT * 13) + .10 * Math.cos(fireT * 21);
        fireLight.intensity = fireIntensity * 2.2 * flick;
        emberMat.opacity = fireIntensity * .90;
        for (const f of flames) {
          const s = fireIntensity * (.82 + .35 * Math.sin(fireT * 11 + f.ph));
          f.mesh.scale.set(s * .95, s * (1.15 + .25 * Math.cos(fireT * 15 + f.ph)), s * .95);
          f.mesh.position.y = .16 + s * .14;
          f.mesh.position.z = f.baseZ + Math.sin(fireT * 9 + f.ph) * .018;
        }
        crackleT -= dt;
        if (fireLit && crackleT <= 0 && level === 2 && Math.hypot(d - fpD, w - fpW) < 6.5) {
          crackleT = .55 + Math.random() * .9;
          tone(900 + Math.random() * 1400, .022, 'sawtooth', .010);
        }
      } else fireLight.intensity = 0;
    });
    registerInteract({
      id: 'living-room-fireplace', level: 2,
      d: fpD + .16, w: fpW, y: y2 + .48,
      point: worldPt(fpD + .16, y2 + .48, fpW),
      reach: 1.95, rayRadius: .52, minDot: .25,
      label: () => fireLit ? '🧯 Put out fireplace' : '🔥 Light fireplace',
      go() {
        fireLit = !fireLit;
        tone(fireLit ? 280 : 160, .14, 'triangle', .045, 0, fireLit ? 90 : -60);
        api.banner?.(fireLit ? '🔥 Fireplace lit' : '🧯 Fireplace extinguished', fireLit ? 'Warm firelight glows across the living room.' : '');
      }
    });

    // Living Room Credenza (under TV on poncho-wall: 2 glazed doors + 3 sliding drawers!)
    const walnutMat = std(0x5a4230, .72);
    const credDoorStatic = collectStaticIn(3.12, 4.02, y2 + .08, y2 + .80, 5.54, 5.66, (o, b) => (b.max.z - b.min.z) < .12);
    const credAnchor = makeOrientedGroup(3.575, y2 + .44, 5.606, 0, -1);
    const credCab = hingedDoor({
      parent: credAnchor, mode: 'double', width: .85, height: .68, thick: .022, z: .004, openAngle: 1.48,
      onProgress(p) {
        const showStatic = p <= .015;
        for (const m of credDoorStatic) m.visible = showStatic;
      },
      buildInterior(intG, { width, height }) {
        makeBox(intG, width - .04, height - .04, .016, 0, 0, -.004, std(0x3a2a1e, .88));
        makeBox(intG, width - .06, .016, .14, 0, 0, .05, walnutMat);
        makeBox(intG, .28, .055, .14, -.10, .04, .06, std(0x1f2226, .4)); // game console / cable box
        makeBox(intG, .22, .18, .12, .14, -.16, .06, std(0x3a6fa8, .55));
      },
      buildLeaf(hinge, { width: lw, height: lh, thick, side }) {
        makeBox(hinge, lw, lh, thick, -side * lw * .5, 0, thick * .5, walnutMat, true);
        makeBox(hinge, lw - .08, lh - .10, .008, -side * lw * .5, 0, thick + .004, darkGlassMat);
        makeCyl(hinge, .010, .010, .018, 8, -side * (lw - .038), 0, thick + .012, brassMat).rotation.x = Math.PI * .5;
      }
    });
    registerInteract({
      id: 'living-credenza-doors', level: 2,
      d: 3.575, w: 5.54, y: y2 + .44,
      point: worldPt(3.575, y2 + .44, 5.54),
      reach: 1.85, rayRadius: .38, minDot: .26,
      label: () => credCab.open ? '📺 Close credenza cabinet' : '📺 Open credenza cabinet',
      go: () => credCab.toggle(),
    });
    for (const [ci, cy, cname] of [[0, .67, 'top credenza drawer'], [1, .44, 'middle credenza drawer'], [2, .21, 'bottom credenza drawer']]) {
      const drStatic = collectStaticIn(2.68, 3.15, y2 + cy - .10, y2 + cy + .10, 5.54, 5.66, (o, b) => (b.max.z - b.min.z) < .12 && (b.max.y - b.min.y) < .24);
      const drAnchor = makeOrientedGroup(2.915, y2, 5.606, 0, -1);
      const cdr = slidingDrawer({
        parent: drAnchor, x: 0, y: cy, z: .004,
        width: .42, height: .19, depth: .32, travel: .26,
        frontMat: walnutMat, handleMat: brassMat,
        populate(tray) {
          makeBox(tray, .16, .022, .05, -.05, -.05, -.14, std(0x22262c, .5)); // TV remote
          makeBox(tray, .12, .030, .14, .09, -.045, -.16, std(0xd8c8a8, .75));
        }
      });
      const cTick = cdr.tick;
      cdr.tick = dt => {
        cTick(dt);
        const openNow = cdr.progress > .015;
        for (const m of drStatic) m.visible = !openNow;
      };
      registerInteract({
        id: 'living-credenza-drawer-' + ci, level: 2,
        d: 2.915, w: 5.54, y: y2 + cy,
        point: worldPt(2.915, y2 + cy, 5.54),
        reach: 1.75, rayRadius: .24, minDot: .30,
        label: () => cdr.open ? `📺 Close ${cname}` : `📺 Open ${cname}`,
        go: () => cdr.toggle(),
      });
    }
  }

  // =========================================================================
  // 8. BATHROOMS + VANITY CABINETS + PRIMARY BEDROOM DRESSER DRAWERS
  // =========================================================================
  {
    const baths = [
      { id: 'hall-bath', name: 'Hall bath', brush: [11.166, 4.108], brushY: y2 + 1.00, toilet: [9.47, 4.16], swirlY: y2 + .452, toiletY: y2 + .52, shower: [8.81, 4.02], headY: y2 + 1.92, fall: 1.55, spawnBrush: false },
      { id: 'master-bath', name: 'Primary bath', brush: [8.80, 6.38], brushY: y2 + 1.16, toilet: [7.48 + suiteShift, 8.16], swirlY: y2 + .568, toiletY: y2 + .60, shower: [8.591, 8.739], headY: y2 + 2.04, fall: 1.80, spawnBrush: true },
    ];
    for (const b of baths) {
      // Visible ceramic tumbler + toothbrushes sitting cleanly on Master Bath marble vanity top (y2 + 1.04)!
      if (b.spawnBrush) {
        const cupG = addRoot(new THREE.Group());
        cupG.position.set(b.brush[0], y2 + 1.04, b.brush[1]);
        makeCyl(cupG, .036, .030, .095, 12, 0, .048, 0, porcelainMat);
        const tb1 = makeCyl(cupG, .005, .004, .165, 6, -.008, .095, .004, std(0x2a94d8, .35));
        tb1.rotation.z = .16;
        const tb2 = makeCyl(cupG, .005, .004, .160, 6, .010, .092, -.004, std(0xe0587a, .35));
        tb2.rotation.z = -.18;
      }
      // Toothbrush
      registerInteract({
        id: b.id + '-toothbrush', level: 2,
        d: b.brush[0], w: b.brush[1], y: b.brushY,
        point: worldPt(b.brush[0], b.brushY, b.brush[1]),
        reach: 1.55, rayRadius: .32, minDot: .28,
        label: () => '🪥 Brush teeth',
        go() {
          for (let i = 0; i < 6; i++) tone(620 + (i % 2) * 180, .06, 'triangle', .024, i * .12);
          api.banner?.('🪥 Freshly brushed teeth!', 'Minty clean.');
        }
      });

      // Toilet flush with animated water swirl positioned cleanly ABOVE opaque bowl oval!
      const swirl = makeCyl(addRoot(new THREE.Group()), .10, .06, .012, 16, b.toilet[0], b.swirlY, b.toilet[1],
        new THREE.MeshBasicMaterial({ color: 0x7fd4ff, transparent: true, opacity: .68, depthWrite: false }));
      swirl.visible = false;
      let flushT = 0;
      updaters.push(dt => {
        if (flushT <= 0) return;
        flushT = Math.max(0, flushT - dt);
        swirl.visible = flushT > 0;
        swirl.rotation.y += dt * 12;
      });
      registerInteract({
        id: b.id + '-toilet', level: 2,
        d: b.toilet[0], w: b.toilet[1], y: b.toiletY,
        point: worldPt(b.toilet[0], b.toiletY, b.toilet[1]),
        reach: 1.55, rayRadius: .38, minDot: .25,
        label: () => '🚽 Use & flush toilet',
        go() {
          flushT = 2.2;
          tone(280, .45, 'sine', .035, 0, -140);
          tone(480, .65, 'triangle', .022, .25, -240);
          api.banner?.('🚽 Flushed!', '');
        }
      });

      // Shower: Off -> Hot (water + steam!) -> Cold -> Off (noLosBlock: true so glass enclosure never blocks!)
      const shRoot = addRoot(new THREE.Group());
      shRoot.position.set(b.shower[0], b.headY, b.shower[1]);
      shRoot.visible = false;
      const drops = Array.from({ length: 14 }, (_, i) => {
        const a = (i / 14) * Math.PI * 2, r = .04 + (i % 3) * .045;
        const m = makeCyl(shRoot, .004, .004, .22, 5, Math.cos(a) * r, -i * .11, Math.sin(a) * r,
          new THREE.MeshBasicMaterial({ color: 0x9ce2ff, transparent: true, opacity: .62, depthWrite: false }));
        return { mesh: m, ox: Math.cos(a) * r, oz: Math.sin(a) * r, phase: (i / 14) };
      });
      // Soft radial-gradient billboarding steam sprites (silky realistic steam, zero faceted octagons!)
      const steamCv = document.createElement('canvas');
      steamCv.width = steamCv.height = 64;
      const sCtx = steamCv.getContext('2d');
      const sGrd = sCtx.createRadialGradient(32, 32, 2, 32, 32, 30);
      sGrd.addColorStop(0, 'rgba(248,252,255,0.42)');
      sGrd.addColorStop(.5, 'rgba(240,248,255,0.18)');
      sGrd.addColorStop(1, 'rgba(240,248,255,0)');
      sCtx.fillStyle = sGrd; sCtx.fillRect(0, 0, 64, 64);
      const steamTex = new THREE.CanvasTexture(steamCv);
      const steams = Array.from({ length: 10 }, (_, i) => {
        const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: steamTex, transparent: true, opacity: .65, depthWrite: false }));
        sp.userData.noBatch = true; sp.layers.set(2); shRoot.add(sp);
        return { mesh: sp, ph: i / 10, ox: Math.sin(i * 2.1) * .24, oz: Math.cos(i * 1.7) * .24 };
      });
      let shMode = 0, shT = 0, shSfxT = 0; // 0=Off, 1=Hot, 2=Cold
      updaters.push((dt, d, w, level) => {
        shRoot.visible = shMode > 0;
        if (shMode <= 0) return;
        shT += dt;
        for (const dr of drops) {
          const u = (shT * 2.2 + dr.phase) % 1;
          dr.mesh.position.set(dr.ox, -u * b.fall, dr.oz);
        }
        for (const st of steams) {
          st.mesh.visible = shMode === 1;
          if (shMode === 1) {
            const u = (shT * .35 + st.ph) % 1;
            st.mesh.position.set(st.ox, -.95 + u * 1.25, st.oz);
            st.mesh.scale.setScalar(.7 + u * 1.4);
          }
        }
        shSfxT -= dt;
        const dist = level === 2 ? Math.hypot(d - b.shower[0], w - b.shower[1]) : 99;
        if (shSfxT <= 0 && dist < 5.0) {
          shSfxT = .32;
          tone(shMode === 1 ? 340 : 480, .28, 'sine', .014 * clamp(1 - dist / 5, .2, 1));
        }
      });
      registerInteract({
        id: b.id + '-shower', level: 2, noLosBlock: true,
        d: b.shower[0], w: b.shower[1], y: y2 + 1.15,
        point: worldPt(b.shower[0], y2 + 1.15, b.shower[1]),
        reach: 1.95, rayRadius: .48, minDot: .20,
        label: () => shMode === 0 ? '🚿 Turn on hot shower' : shMode === 1 ? '🚿 Switch to cold water' : '🚿 Turn off shower',
        go() {
          shMode = (shMode + 1) % 3;
          tone(shMode === 0 ? 220 : shMode === 1 ? 420 : 580, .09, 'triangle', .036);
          api.banner?.(shMode === 1 ? '🚿 Hot shower running (steamy!)' : shMode === 2 ? '🚿 Cold water running' : '🚿 Shower turned off', '');
        }
      });
    }

    // Openable Hall Bath Vanity Center Double Cabinet (d = 10.74, w = 4.39, espresso finish!)
    const vanityWoodMat = std(0x3a2a20, .65);
    {
      const hvStatic = collectStaticIn(10.69, 10.79, y2 + .13, y2 + .71, 4.07, 4.71, (o, b) => (b.max.x - b.min.x) < .10);
      const hvAnchor = makeOrientedGroup(10.74, y2 + .42, 4.39, -1, 0);
      const hvCab = hingedDoor({
        parent: hvAnchor, mode: 'double', width: .614, height: .553, thick: .022, z: .004, openAngle: 1.48,
        onProgress(p) { const show = p <= .015; for (const m of hvStatic) m.visible = show; },
        buildInterior(intG, { width, height }) {
          makeBox(intG, width - .04, height - .04, .016, 0, 0, -.004, std(0x281e18, .9));
          makeBox(intG, .24, .10, .12, -.12, -.16, .06, std(0xeee8dc, .88)); // folded bath towels
          makeCyl(intG, .042, .042, .10, 10, .10, -.17, .06, porcelainMat); // toilet paper roll
          makeCyl(intG, .030, .030, .16, 10, .20, -.14, .06, std(0x3a94c8, .4));
        },
        buildLeaf(hinge, { width: lw, height: lh, thick, side }) {
          makeBox(hinge, lw, lh, thick, -side * lw * .5, 0, thick * .5, vanityWoodMat, true);
          makeCyl(hinge, .012, .012, .018, 8, -side * (lw - .045), lh * .34, thick + .012, chromeMat).rotation.x = Math.PI * .5;
        }
      });
      registerInteract({
        id: 'hall-bath-vanity', level: 2,
        d: 10.66, w: 4.39, y: y2 + .42,
        point: worldPt(10.66, y2 + .42, 4.39),
        reach: 1.75, rayRadius: .34, minDot: .26,
        label: () => hvCab.open ? '🧴 Close vanity cabinet' : '🧴 Open vanity cabinet',
        go: () => hvCab.toggle(),
      });
    }

    // Openable Master Bath Vanity Center Double Cabinet (d = 7.85 + suiteShift = 9.10, w = 6.74, espresso finish!)
    {
      const mvD = 7.85 + suiteShift;
      const mvStatic = collectStaticIn(mvD - .32, mvD + .32, y2 + .24, y2 + .87, 6.69, 6.79, (o, b) => (b.max.z - b.min.z) < .10);
      const mvAnchor = makeOrientedGroup(mvD, y2 + .556, 6.74, 0, 1);
      const mvCab = hingedDoor({
        parent: mvAnchor, mode: 'double', width: .614, height: .598, thick: .022, z: .004, openAngle: 1.48,
        onProgress(p) { const show = p <= .015; for (const m of mvStatic) m.visible = show; },
        buildInterior(intG, { width, height }) {
          makeBox(intG, width - .04, height - .04, .016, 0, 0, -.004, std(0x281e18, .9));
          makeBox(intG, .24, .12, .12, -.12, -.16, .06, std(0xf2efe8, .9));
          makeBox(intG, .20, .09, .12, .12, -.18, .06, std(0x6d8ea4, .88));
          makeCyl(intG, .030, .030, .16, 10, .20, -.14, .06, std(0x4ca868, .4));
        },
        buildLeaf(hinge, { width: lw, height: lh, thick, side }) {
          makeBox(hinge, lw, lh, thick, -side * lw * .5, 0, thick * .5, vanityWoodMat, true);
          makeCyl(hinge, .012, .012, .018, 8, -side * (lw - .045), lh * .34, thick + .012, chromeMat).rotation.x = Math.PI * .5;
        }
      });
      registerInteract({
        id: 'master-bath-vanity', level: 2,
        d: mvD, w: 6.82, y: y2 + .56,
        point: worldPt(mvD, y2 + .56, 6.82),
        reach: 1.75, rayRadius: .36, minDot: .26,
        label: () => mvCab.open ? '🧴 Close primary vanity' : '🧴 Open primary vanity',
        go: () => mvCab.toggle(),
      });
    }

    // Openable Primary Bedroom Dresser Drawers (d = 4.65, w = 6.67, facing +w)
    {
      const dresserMat = std(0x4e3c2e, .72);
      for (const [di, dy, dName] of [[0, .66, 'top dresser drawer'], [1, .44, 'middle dresser drawer'], [2, .22, 'bottom dresser drawer']]) {
        const ddStatic = collectStaticIn(4.10, 5.20, y2 + dy - .10, y2 + dy + .10, 6.60, 6.74, (o, b) => (b.max.z - b.min.z) < .14 && (b.max.y - b.min.y) < .24);
        const ddAnchor = makeOrientedGroup(4.65, y2, 6.67, 0, 1);
        const ddr = slidingDrawer({
          parent: ddAnchor, x: 0, y: dy, z: .004,
          width: 1.02, height: .19, depth: .34, travel: .28,
          frontMat: dresserMat, handleMat: brassMat,
          populate(tray) {
            makeBox(tray, .34, .06, .22, -.24, -.035, -.16, std([0x2d4a6e, 0xd8d2c6, 0x4c7a5c][di], .88));
            makeBox(tray, .34, .06, .22, .22, -.035, -.16, std([0xc85242, 0x3b4858, 0xe2c478][di], .88));
          }
        });
        const dTick = ddr.tick;
        ddr.tick = dt => {
          dTick(dt);
          const openNow = ddr.progress > .015;
          for (const m of ddStatic) m.visible = !openNow;
        };
        registerInteract({
          id: 'primary-dresser-drawer-' + di, level: 2,
          d: 4.65, w: 6.75, y: y2 + dy,
          point: worldPt(4.65, y2 + dy, 6.75),
          reach: 1.85, rayRadius: .30, minDot: .26,
          label: () => ddr.open ? `👕 Close ${dName}` : `👕 Open ${dName}`,
          go: () => ddr.toggle(),
        });
      }
    }
  }

  // =========================================================================
  // 9. WATER BACK PATIO PLANTS (Dynamically targets nearest patio plant!)
  // =========================================================================
  {
    // Discover actual patio potted plant spots so watering works on ANY plant you walk up to!
    const patioSpots = [];
    for (const o of group.children) {
      if (!o.isMesh || !o.visible || o.isInstancedMesh) continue;
      if (o.geometry?.type !== 'CylinderGeometry') continue;
      const pr = o.geometry.parameters, p = o.position;
      if (p.x > 12.6 && p.z > 5.6 && p.y >= y2 - .05 && p.y <= y2 + 1.25 && pr.radiusTop > .068 && pr.radiusTop < .28 && pr.height > .10) {
        patioSpots.push({ d: p.x, w: p.z, y: p.y + pr.height * .5 + .25 });
      }
    }
    if (!patioSpots.length) patioSpots.push({ d: 13.8, w: 6.9, y: y2 + .85 });
    let curSpot = patioSpots[0];

    const waterRoot = addRoot(new THREE.Group());
    waterRoot.position.set(curSpot.d, curSpot.y, curSpot.w);
    waterRoot.visible = false;
    const wDrops = Array.from({ length: 16 }, (_, i) => {
      const m = new THREE.Mesh(
        new THREE.SphereGeometry(.014, 6, 4),
        new THREE.MeshBasicMaterial({ color: 0x7fd8ff, transparent: true, opacity: .82, depthWrite: false })
      );
      m.userData.noBatch = true; waterRoot.add(m);
      return { mesh: m, a: (i / 16) * Math.PI * 2, ph: (i % 4) * .25 };
    });
    const waterInteract = registerInteract({
      id: 'water-patio-plants', level: 2,
      d: curSpot.d, w: curSpot.w, y: curSpot.y - .15,
      point: worldPt(curSpot.d, curSpot.y - .15, curSpot.w),
      reach: 2.3, rayRadius: .65, minDot: .20,
      label: () => '💧 Water patio plant',
      go() {
        waterRoot.position.set(curSpot.d, curSpot.y, curSpot.w);
        waterT = 2.4;
        for (let i = 0; i < 4; i++) tone(520 + i * 110, .14, 'sine', .022, i * .16);
        api.banner?.('🪴 Patio plant watered!', 'Fresh and hydrated.');
      }
    });
    let waterT = 0;
    updaters.push((dt, d, w, level) => {
      if (level === 2 && d > 12.2 && w > 5.0 && patioSpots.length > 1) {
        let bestS = curSpot, bestDist = Infinity;
        for (const sp of patioSpots) {
          const dist = Math.hypot(d - sp.d, w - sp.w);
          if (dist < bestDist) { bestDist = dist; bestS = sp; }
        }
        if (bestS !== curSpot) {
          curSpot = bestS;
          waterInteract.d = curSpot.d;
          waterInteract.w = curSpot.w;
          waterInteract.y = curSpot.y - .15;
          waterInteract.point = worldPt(curSpot.d, curSpot.y - .15, curSpot.w);
        }
      }
      if (waterT <= 0) return;
      waterT = Math.max(0, waterT - dt);
      waterRoot.visible = waterT > 0;
      const elapsed = 2.4 - waterT;
      for (const wd of wDrops) {
        const u = (elapsed * 1.8 + wd.ph) % 1;
        wd.mesh.position.set(Math.cos(wd.a) * .35 * u, .18 - u * u * .82, Math.sin(wd.a) * .35 * u);
      }
    });
  }

  // =========================================================================
  // SELECTION & PER-FRAME TICK
  // =========================================================================
  function select(d, w, level, heading, ray) {
    const fwd = new THREE.Vector3(Math.cos(heading), 0, Math.sin(heading)).transformDirection(inverse);
    let best = null, bestScore = Infinity;
    for (const item of interactables) {
      if (item.level !== level) continue;
      if (item.enabled && !item.enabled()) continue;
      const dx = item.d - d, dz = item.w - w, dist = Math.hypot(dx, dz);
      if (dist > (item.reach ?? 1.8)) continue;
      if (ray) {
        const rDist = ray.distanceToPoint(item.point);
        if (rDist > (item.rayRadius ?? .42)) continue;
        const score = rDist + dist * .08;
        if (score < bestScore) { bestScore = score; best = item; }
      } else {
        if (dist > .4 && (dx * fwd.x + dz * fwd.z) < dist * (item.minDot ?? .28)) continue;
        if (dist < bestScore) { bestScore = dist; best = item; }
      }
    }
    return best;
  }

  function tick(dt, d, w, level) {
    if (!dt) return;
    for (const u of updaters) u(dt, d, w, level);
  }

  function getExtraLight() { return fireIntensity * .68; }

  function dispose() {
    for (const fn of restoredOnDispose) try { fn(); } catch {}
    for (const r of addedRoots) {
      r.parent?.remove(r);
      r.traverse?.(o => {
        if (o.geometry) o.geometry.dispose?.();
        if (o.material) {
          if (Array.isArray(o.material)) o.material.forEach(m => m.dispose?.());
          else o.material.dispose?.();
        }
      });
    }
  }

  return {
    select, tick, getExtraLight,
    loadSpoonsAndWash: (onDone) => loadSpoonsAndWashFn ? loadSpoonsAndWashFn(onDone) : false,
    dispose, interactables
  };
}
