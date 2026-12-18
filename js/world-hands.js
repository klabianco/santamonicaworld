// Generalized World-Wide Hands, Kickable Balloons, Movable/Stand-On Furniture,
// Universal Wall Light Switches & Openable Garage Refrigerator.
// Discovers and upgrades props cleanly at runtime on any furnished room/scene.
export function installWorldHands(THREE, group, room, api) {
  const y2 = room.y2 || 2.63;
  const worldPt = (x, y, z) => group.localToWorld(new THREE.Vector3(x, y, z));
  const inverse = group.matrixWorld.clone().invert();
  const localFromWorld = v => v.clone().applyMatrix4(inverse);
  const std = api.std || ((c, r = .8, m = 0) => new THREE.MeshStandardMaterial({ color: c, roughness: r, metalness: m }));
  const tone = (f, d, type = 'triangle', vol = .04, delay = 0) => api.sfx?.(f, d, type, vol, delay);

  // =========================================================================
  // 1. REMOVE WEIRD HANGING WHITE GLOBES / "BALLOONS" UNDER/BY THE STAIRCASE
  //    (Three rice-paper spheres + rods at d≈1.97..2.04, w≈0.74..1.36, h≈1.88..2.09)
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

  // Helper to clear static collision grid cells around a picked-up prop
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
  // 2. KICKABLE & FLOATY BALLOONS (Unpack frozen InstancedMesh balloon clusters!)
  // =========================================================================
  const balloons = [];
  const mat4 = new THREE.Matrix4(), pos3 = new THREE.Vector3(), quat = new THREE.Quaternion(), scl3 = new THREE.Vector3(), col = new THREE.Color();
  for (const child of [...group.children]) {
    if (!child.isInstancedMesh || child.geometry?.type !== 'SphereGeometry') continue;
    if (child.count < 2 || child.count > 24) continue;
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
      mesh.position.copy(pos3);
      mesh.scale.copy(scl3);
      mesh.castShadow = true;
      mesh.userData.noBatch = true;
      group.add(mesh);
      const level = pos3.y > y2 - .4 ? 2 : 1;
      const floorY = level === 2 ? y2 : 0;
      balloons.push({
        id: 'balloon-' + balloons.length,
        mesh, level, floorY,
        ceilY: floorY + 2.75,
        r: scl3.y,
        vx: 0, vy: 0, vz: 0,
        phase: Math.random() * Math.PI * 2,
        cooldown: 0,
        airborne: false,
      });
    }
  }

  function kickBalloon(b, dirX, dirZ, power = 1) {
    const len = Math.hypot(dirX, dirZ) || 1;
    b.vx = (dirX / len) * (1.85 + Math.random() * .55) * power;
    b.vz = (dirZ / len) * (1.85 + Math.random() * .55) * power;
    b.vy = (2.35 + Math.random() * .65) * power;
    b.airborne = true;
    b.cooldown = .35;
    tone(220 + Math.random() * 80, .09, 'sine', .045);
    tone(360 + Math.random() * 90, .06, 'triangle', .025, .03);
  }

  // =========================================================================
  // 3. GENERALIZED MOVABLE PROPS (Pick up, Carry, Put down anywhere,
  //    PLUS Sit & Stand-On-Top for chairs!)
  // =========================================================================
  const props = [];
  let held = null;

  function collectProp(id, name, basePos, level, partsList, opts = {}) {
    if (!partsList.length) return null;
    const holder = new THREE.Group();
    holder.position.set(basePos.x, basePos.y, basePos.z);
    holder.userData.noBatch = true;
    group.add(holder);
    for (const m of partsList) {
      m.userData.noBatch = true;
      // Reparent cleanly preserving exact local offset from basePos
      m.position.sub(holder.position);
      holder.add(m);
    }
    const prop = {
      id, name, group: holder, level,
      x: basePos.x, y: basePos.y, z: basePos.z,
      yaw: 0,
      radius: opts.radius ?? .32,
      carryY: opts.carryY ?? .78,
      carryDist: opts.carryDist ?? .74,
      standTop: opts.standTop ?? 0,
      seatHeight: opts.seatHeight ?? 0,
      sittable: !!opts.sittable,
    };
    props.push(prop);
    return prop;
  }

  // 3a. Discover the Foyer Potted Boston Fern + Round Oak Stand (near d≈2.23, w≈0.67)
  {
    const fernParts = [];
    for (const m of group.children) {
      if (!m.isMesh || !m.visible || m.isInstancedMesh) continue;
      const p = m.position;
      // Custom frond mesh sits at (0,0,0) with bounding box centered near (2.23, 0.85, 0.67)
      if (m.geometry.type === 'BufferGeometry' && m.material?.alphaTest > .3) {
        if (!m.geometry.boundingBox) m.geometry.computeBoundingBox();
        const c = m.geometry.boundingBox.getCenter(new THREE.Vector3());
        if (Math.hypot(c.x - 2.23, c.z - .67) < .5 && c.y < 1.5) {
          fernParts.push(m);
          continue;
        }
      }
      // Terracotta pot cylinders & oak stand around (2.23, 0..0.72, 0.67)
      if (Math.hypot(p.x - 2.23, p.z - .67) < .24 && p.y >= 0 && p.y < .78) {
        fernParts.push(m);
      }
    }
    if (fernParts.length) {
      clearGridBox(room.grid, 2.02, 2.44, .46, .88);
      collectProp('foyer-fern', 'potted fern', new THREE.Vector3(2.23, 0, .67), 1, fernParts, {
        radius: .28, carryY: .55, carryDist: .70
      });
    }
  }

  // 3b. Discover Movable Chairs (starting with the Chair at the Top of the Stairs + dining chairs!)
  {
    // Dining chairs sit on level 2 (y = y2) with seat box ~0.44 x 0.06 x 0.44 at y ≈ y2 + 0.47
    const seatMeshes = [];
    for (const m of group.children) {
      if (!m.isMesh || !m.visible || m.isInstancedMesh || m.geometry.type !== 'BoxGeometry') continue;
      const pr = m.geometry.parameters, p = m.position;
      if (Math.abs(pr.width - .44) < .05 && Math.abs(pr.depth - .44) < .05 &&
          pr.height > .03 && pr.height < .10 && Math.abs((p.y - y2) - .47) < .06) {
        seatMeshes.push(m);
      }
    }
    const used = new Set();
    for (const seat of seatMeshes) {
      const cx = seat.position.x, cz = seat.position.z;
      const chairParts = [];
      for (const m of group.children) {
        if (used.has(m) || !m.isMesh || !m.visible || m.isInstancedMesh || m.geometry.type !== 'BoxGeometry') continue;
        const p = m.position, pr = m.geometry.parameters;
        if (Math.abs(p.x - cx) < .27 && Math.abs(p.z - cz) < .27 &&
            p.y >= y2 - .02 && p.y <= y2 + 1.05 &&
            pr.width < .52 && pr.depth < .52 && pr.height < 1.05) {
          chairParts.push(m);
          used.add(m);
        }
      }
      if (chairParts.length >= 4) {
        clearGridBox(room.grid2, cx - .26, cx + .26, cz - .26, cz + .26);
        const isStairChair = cx < 6.4 && cz < 1.5;
        collectProp(
          isStairChair ? 'stair-chair' : ('chair-' + props.length),
          isStairChair ? 'chair' : 'dining chair',
          new THREE.Vector3(cx, y2, cz),
          2,
          chairParts,
          { radius: .29, carryY: .52, carryDist: .76, standTop: .50, seatHeight: .48, sittable: true }
        );
      }
    }
  }

  // Register global dynamic stand-on-top surface hook so walking/jumping onto ANY chair
  // (wherever you moved it!) lifts you cleanly onto its +0.50 m seat!
  function chairSupportH(wx, wz, walkRef, curH) {
    let best = curH;
    for (const p of props) {
      if (!p.standTop || p === held) continue;
      const wp = worldPt(p.x, p.y, p.z);
      if (Math.hypot(wx - wp.x, wz - wp.z) > p.radius) continue;
      const topH = wp.y + p.standTop;
      // Allow stepping/jumping onto the chair if player is near its floor level (within 0.68 m below top)
      if (walkRef >= wp.y - .35 && walkRef <= topH + .95) {
        best = Math.max(best, topH);
      }
    }
    return best;
  }
  window.WORLD_HANDS_SUPPORT = chairSupportH;

  // =========================================================================
  // 4. GENERALIZED WORLD-WIDE LIGHT SWITCHES (including Base-of-Stairs switch!)
  //    Finds every unwired wall switch plate (like d≈3.095, w≈0.237, h≈1.25 in t072.jpg)
  //    and wires it to toggle the nearest room PointLight + ceiling diffuser!
  // =========================================================================
  const extraSwitches = [];
  {
    const pointLights = group.children.filter(o => o.isPointLight);
    const ivory = std(0xf4f0e6, .58);
    // Scan decorative static wall switch plates (small white/ivory rectangles ~0.07-0.11 x 0.11-0.16 at y ≈ 1.1..1.4)
    const plates = [];
    for (const m of group.children) {
      if (!m.isMesh || !m.visible || m.isInstancedMesh || m.geometry.type !== 'BoxGeometry') continue;
      const pr = m.geometry.parameters, p = m.position;
      const yRel = p.y > y2 ? p.y - y2 : p.y;
      if (yRel < 1.05 || yRel > 1.45) continue;
      const dims = [pr.width, pr.height, pr.depth].sort((a, b) => a - b);
      // Thin wall plate (0.008..0.03 thick, 0.06..0.11 wide, 0.11..0.17 tall)
      if (dims[0] >= .008 && dims[0] <= .03 && dims[1] >= .06 && dims[1] <= .115 && pr.height >= .11 && pr.height <= .17) {
        plates.push(m);
      }
    }
    // Check if an existing animated switch rocker group is already near this plate
    const existingGroups = group.children.filter(o => o.isGroup && o.children.length >= 1 && Math.abs((o.position.y > y2 ? o.position.y - y2 : o.position.y) - 1.22) < .2);
    for (const plate of plates) {
      const p = plate.position;
      if (existingGroups.some(eg => eg.position.distanceTo(p) < .18)) continue;
      const level = p.y > y2 - .2 ? 2 : 1;
      // Pick nearest PointLight on the same floor
      let light = null, bestD = Infinity;
      for (const l of pointLights) {
        const lLevel = l.position.y > y2 ? 2 : 1;
        if (lLevel !== level) continue;
        const dist = Math.hypot(l.position.x - p.x, l.position.z - p.z);
        if (dist < bestD) { bestD = dist; light = l; }
      }
      if (!light) continue;
      const basePower = light.intensity || 1.6;
      // Add an interactive animated rocker + subtle LED right onto the plate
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
        level,
        d: p.x, w: p.z, h: p.y - (level === 2 ? y2 : 0),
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
  // 5. OPENABLE GARAGE REFRIGERATOR (Swing open stainless door + cool interior!)
  // =========================================================================
  let garageFridge = null;
  {
    // Find stainless steel fridge box near the garage back-right corner (w ≈ 8.95..9.8, h ≈ 1.75)
    const fridgeMesh = group.children.find(m =>
      m.isMesh && m.visible && !m.isInstancedMesh && m.geometry.type === 'BoxGeometry' &&
      m.position.z > 8.6 && m.position.x > 4.2 && m.position.y > .6 && m.position.y < 1.1 &&
      m.geometry.parameters.height > 1.55 && m.geometry.parameters.height < 1.95 &&
      m.geometry.parameters.depth > .65 && m.geometry.parameters.depth < 1.05
    );
    if (fridgeMesh) {
      const p = fridgeMesh.position, pr = fridgeMesh.geometry.parameters;
      const frontD = p.x - pr.width / 2;
      const hingeW = p.z + pr.depth / 2 - .03;
      const doorW = pr.depth - .02;
      const doorH = pr.height - .04;
      // Clear any shelf collision blocking directly in front of the fridge door
      clearGridBox(room.grid, frontD - 1.1, frontD + .05, p.z - pr.depth / 2 - .1, p.z + pr.depth / 2 + .1);

      // Cool glowing interior shelf bay recessed right on the front face of the fridge
      const interior = new THREE.Group();
      interior.position.set(frontD - .006, 0, p.z);
      interior.visible = false;
      interior.userData.noBatch = true;
      group.add(interior);
      const cavMat = new THREE.MeshBasicMaterial({ color: 0xeaf6ff });
      const back = new THREE.Mesh(new THREE.PlaneGeometry(doorW - .08, doorH - .12), cavMat);
      back.rotation.y = -Math.PI / 2;
      back.position.set(0, p.y, 0);
      interior.add(back);
      // 3 crisp glass shelves + colorful drinks & milk carton visible when opened!
      const shelfMat = std(0xcbe0eb, .25, .2);
      for (const sy of [.42, .78, 1.12, 1.44]) {
        const sh = new THREE.Mesh(new THREE.BoxGeometry(.05, .016, doorW - .1), shelfMat);
        sh.position.set(-.02, sy, 0);
        interior.add(sh);
      }
      const items = [
        [.54, -.18, .08, .22, .08, 0xf8fbff],  // milk carton
        [.51, .04,  .06, .16, .06, 0xff8c24],  // orange juice
        [.88, -.12, .06, .14, .06, 0xd63329],  // soda can
        [.88, .10,  .07, .15, .07, 0x3b8c4a],  // bottle
        [1.22, -.05, .14, .10, .18, 0xe8d9b5], // leftover container
      ];
      for (const [iy, iz, sx, sy, sz, cHex] of items) {
        const it = new THREE.Mesh(new THREE.BoxGeometry(sx, sy, sz), std(cHex, .45));
        it.position.set(-.03, iy, iz);
        interior.add(it);
      }

      // Hinged stainless-steel door pivoting outward from the right edge (hingeW)
      const hinge = new THREE.Group();
      hinge.position.set(frontD - .015, 0, hingeW);
      hinge.userData.noBatch = true;
      group.add(hinge);
      const doorMat = std(0xa8b0b8, .28, .72);
      const doorLeaf = new THREE.Mesh(new THREE.BoxGeometry(.045, doorH, doorW), doorMat);
      doorLeaf.position.set(0, p.y, -doorW / 2);
      doorLeaf.castShadow = true;
      hinge.add(doorLeaf);
      // Freezer seam + brushed nickel handles on the swinging door
      const seam = new THREE.Mesh(new THREE.BoxGeometry(.052, .022, doorW + .004), std(0x22262a, .6));
      seam.position.set(-.004, 1.19, -doorW / 2);
      hinge.add(seam);
      for (const hy of [.88, 1.40]) {
        const hdl = new THREE.Mesh(new THREE.BoxGeometry(.04, hy < 1 ? .44 : .26, .035), std(0xc5ccd4, .25, .8));
        hdl.position.set(-.042, hy, -doorW + .09);
        hinge.add(hdl);
      }

      garageFridge = {
        d: frontD, w: p.z, h: 1.05,
        point: worldPt(frontD, 1.05, p.z),
        hinge, interior,
        open: false, progress: 0,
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
  // 6. KEYBOARD SHORTCUT FOR SITTING ON ANY MOVABLE CHAIR ([R])
  // =========================================================================
  let lastD = 0, lastW = 0, lastLevel = 1, lastHeading = 0;
  function nearestChair(d, w, level) {
    let best = null, bestDist = 1.45;
    for (const p of props) {
      if (!p.sittable || p === held || p.level !== level) continue;
      const dist = Math.hypot(p.x - d, p.z - w);
      if (dist < bestDist) { bestDist = dist; best = p; }
    }
    return best;
  }
  function onKey(e) {
    if (e.code !== 'KeyR' || e.repeat || e.metaKey || e.ctrlKey || e.altKey) return;
    if (/INPUT|TEXTAREA/.test(document.activeElement?.tagName || '')) return;
    const ch = nearestChair(lastD, lastW, lastLevel);
    if (!ch || !api.sitAt) return;
    const wp = worldPt(ch.x, ch.y + ch.seatHeight, ch.z);
    const fx = Math.cos(ch.yaw) * room.nx + Math.sin(ch.yaw) * room.ux;
    const fz = -(Math.cos(ch.yaw) * room.ny + Math.sin(ch.yaw) * room.uy);
    api.sitAt(wp, [fx, fz]);
    tone(420, .06, 'triangle', .035);
  }
  window.addEventListener('keydown', onKey);

  // =========================================================================
  // 7. INTERACTION SELECTION & PER-FRAME PHYSICS TICK
  // =========================================================================
  function select(d, w, level, heading, ray) {
    lastD = d; lastW = w; lastLevel = level; lastHeading = heading;
    const fwd = new THREE.Vector3(Math.cos(heading), 0, Math.sin(heading)).transformDirection(inverse);

    // 7a. If currently carrying a prop, primary action is ALWAYS "Put down <name>"!
    if (held) {
      return {
        id: 'put-down-' + held.id,
        point: worldPt(held.x, held.y + .5, held.z),
        label: () => '📦 Put down ' + held.name,
        go() {
          const dropD = d + fwd.x * held.carryDist;
          const dropW = w + fwd.z * held.carryDist;
          const floorY = level === 2 ? y2 : 0;
          held.x = dropD; held.y = floorY; held.z = dropW; held.level = level;
          held.yaw = Math.atan2(fwd.z, fwd.x);
          held.group.position.set(held.x, held.y, held.z);
          held.group.rotation.y = -held.yaw;
          tone(210, .08, 'triangle', .045);
          api.banner?.('📦 Placed ' + held.name, held.sittable ? 'Jump on it to stand higher, or press R to sit.' : '');
          held = null;
        }
      };
    }

    // 7b. Generalized wall light switches (including base-of-stairs switch!)
    for (const sw of extraSwitches) {
      if (sw.level !== level) continue;
      const dx = sw.d - d, dz = sw.w - w, dist = Math.hypot(dx, dz);
      if (dist > 1.35) continue;
      if (ray ? ray.distanceSqToPoint(sw.point) > .16 * .16 : (dx * fwd.x + dz * fwd.z < dist * .45)) continue;
      return sw;
    }

    // 7c. Openable garage refrigerator
    if (garageFridge && level === 1 && w > 7.5 && d > 3.5) {
      const dx = garageFridge.d - d, dz = garageFridge.w - w, dist = Math.hypot(dx, dz);
      if (dist < 1.85 && (ray ? ray.distanceSqToPoint(garageFridge.point) < .65 * .65 : (dx * fwd.x + dz * fwd.z > dist * .35))) {
        return garageFridge.action;
      }
    }

    // 7d. Kickable balloons (when close and looking toward a balloon)
    let nearBalloon = null, bestBD = 1.45;
    for (const b of balloons) {
      if (b.level !== level) continue;
      const dx = b.mesh.position.x - d, dz = b.mesh.position.z - w, dist = Math.hypot(dx, dz);
      if (dist < bestBD && (dx * fwd.x + dz * fwd.z > dist * .35 || dist < .65)) {
        bestBD = dist; nearBalloon = b;
      }
    }
    if (nearBalloon) {
      const b = nearBalloon;
      return {
        id: 'kick-' + b.id,
        point: worldPt(b.mesh.position.x, b.mesh.position.y, b.mesh.position.z),
        label: () => '🎈 Kick balloon',
        go() { kickBalloon(b, fwd.x || (b.mesh.position.x - d), fwd.z || (b.mesh.position.z - w), 1.15); }
      };
    }

    // 7e. Movable props (Foyer Fern, Chair at Top of Stairs, Dining Chairs)
    let nearProp = null, bestPD = 1.55;
    for (const p of props) {
      if (p.level !== level) continue;
      const dx = p.x - d, dz = p.z - w, dist = Math.hypot(dx, dz);
      if (dist > bestPD) continue;
      const wp = worldPt(p.x, p.y + .45, p.z);
      if (ray ? ray.distanceSqToPoint(wp) > .48 * .48 : (dx * fwd.x + dz * fwd.z < dist * .38)) continue;
      bestPD = dist; nearProp = p;
    }
    if (nearProp) {
      const p = nearProp;
      return {
        id: 'pickup-' + p.id,
        point: worldPt(p.x, p.y + .45, p.z),
        label: () => p.sittable ? ('✋ Pick up ' + p.name + '  ·  [R] Sit') : ('✋ Pick up ' + p.name),
        go() {
          held = p;
          tone(340, .07, 'triangle', .042);
          api.banner?.('✋ Carrying ' + p.name, 'Walk anywhere and press E to put it down.');
        }
      };
    }

    return null;
  }

  let clock = 0;
  function tick(dt, d, w, level) {
    if (!dt) return;
    clock += dt;
    lastD = d; lastW = w; lastLevel = level;

    // Update carried prop smoothly in front of player's hands!
    if (held) {
      const heading = api.camHead ?? lastHeading;
      const fwd = new THREE.Vector3(Math.cos(heading), 0, Math.sin(heading)).transformDirection(inverse);
      const baseH = level === 2 ? y2 : 0;
      const targetX = d + fwd.x * held.carryDist;
      const targetZ = w + fwd.z * held.carryDist;
      const targetY = baseH + held.carryY + Math.sin(clock * 4) * .018;
      held.x += (targetX - held.x) * Math.min(1, dt * 14);
      held.y += (targetY - held.y) * Math.min(1, dt * 14);
      held.z += (targetZ - held.z) * Math.min(1, dt * 14);
      held.level = level;
      held.group.position.set(held.x, held.y, held.z);
      held.group.rotation.y = -Math.atan2(fwd.z, fwd.x);
    }

    // Animate garage refrigerator door smoothly
    if (garageFridge) {
      const target = garageFridge.open ? 1 : 0;
      garageFridge.progress += (target - garageFridge.progress) * Math.min(1, dt * 7);
      if (Math.abs(target - garageFridge.progress) < .002) garageFridge.progress = target;
      const p = garageFridge.progress;
      const ease = p * p * (3 - 2 * p);
      garageFridge.hinge.rotation.y = ease * 1.78; // swings open ~102 deg!
      garageFridge.interior.visible = p > .03;
    }

    // Simulate airy buoyant balloon kicks & bounces
    for (const b of balloons) {
      if (b.cooldown > 0) b.cooldown -= dt;
      // Walking directly into a balloon gives it a playful kick!
      if (b.level === level && b.cooldown <= 0) {
        const dx = b.mesh.position.x - d, dz = b.mesh.position.z - w;
        const dist = Math.hypot(dx, dz);
        if (dist < b.r + .36 && b.mesh.position.y < b.floorY + 1.45) {
          kickBalloon(b, dx || .5, dz || .5, .95);
        }
      }
      if (!b.airborne) continue;
      // Buoyant low-gravity float + strong air resistance + gentle drift wobble
      b.vy -= 2.35 * dt;
      const drag = Math.exp(-1.55 * dt);
      b.vx *= drag;
      b.vz *= drag;
      b.vx += Math.sin(clock * 2.4 + b.phase) * .22 * dt;
      b.vz += Math.cos(clock * 2.1 + b.phase) * .22 * dt;

      let nx = b.mesh.position.x + b.vx * dt;
      let ny = b.mesh.position.y + b.vy * dt;
      let nz = b.mesh.position.z + b.vz * dt;

      // Soft interior room bounds so balloons bounce playfully off walls & ceiling
      const minX = b.level === 1 ? 1.75 : .6, maxX = b.level === 1 ? 5.6 : 11.2;
      const minZ = .22, maxZ = b.level === 1 ? 3.8 : 9.6;
      if (nx < minX + b.r) { nx = minX + b.r; b.vx = Math.abs(b.vx) * .6; }
      if (nx > maxX - b.r) { nx = maxX - b.r; b.vx = -Math.abs(b.vx) * .6; }
      if (nz < minZ + b.r) { nz = minZ + b.r; b.vz = Math.abs(b.vz) * .6; }
      if (nz > maxZ - b.r) { nz = maxZ - b.r; b.vz = -Math.abs(b.vz) * .6; }
      if (ny > b.ceilY - b.r) { ny = b.ceilY - b.r; b.vy = -Math.abs(b.vy) * .45; }
      if (ny <= b.floorY + b.r) {
        ny = b.floorY + b.r;
        if (Math.abs(b.vy) > .32) {
          b.vy = Math.abs(b.vy) * .56;
          tone(185, .04, 'sine', .015);
        } else {
          b.vy = 0; b.vx *= .85; b.vz *= .85;
          if (Math.hypot(b.vx, b.vz) < .04) { b.vx = b.vz = 0; b.airborne = false; }
        }
      }
      b.mesh.position.set(nx, ny, nz);
    }
  }

  function dispose() {
    window.removeEventListener('keydown', onKey);
    if (window.WORLD_HANDS_SUPPORT === chairSupportH) delete window.WORLD_HANDS_SUPPORT;
  }

  return { select, tick, dispose, props, balloons, extraSwitches, garageFridge };
}
