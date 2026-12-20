import {footprintBounds, indexFootprint} from '../js/footprints.js?v=1';
/* Earth Skip — Standardized Street, Lot & Interactivity Kit (places/street_kit.js)
   Single reusable toolkit shared across custom real-world places, neighborhoods, and campuses.
   Eliminates rebuilding lot coordinates, sloped walkable decks, street curbs/sidewalks,
   geometry primitives, signage, sparkle bursts, and [E]/tap interactive hotspots from scratch.
*/

/**
 * Create a local lot coordinate frame (r = right, d = into lot from street center, h = meters above curb).
 */
export function makeLot(stop, pk, W3, api, curbD = 5.5, curbR = 0) {
  const [sx, sy] = stop.street;
  const [dx, dy] = stop.into;
  const [rx, ry] = stop.right;
  const pt = (r, d) => [sx + rx * r + dx * d, sy + ry * r + dy * d];
  const curb = pt(curbR, curbD);
  const baseY = api.packGround(pk, curb[0], curb[1]);
  const rotY = Math.atan2(dy, dx);
  const p3 = (r, d, h) => W3(sx + rx * r + dx * d, sy + ry * r + dy * d, baseY + h);
  return { stop, sx, sy, dx, dy, rx, ry, baseY, rotY, pt, p3 };
}

function lotFootprint(lot, r0, r1, d0, d1) {
  return [lot.pt(r0, d0), lot.pt(r1, d0), lot.pt(r1, d1), lot.pt(r0, d1)];
}

/** Add a solid wall / house collision polygon to pk.cells. */
export function addSolidBox(pk, lot, r0, r1, d0, d1, hTop, belowGrade = 0.5) {
  const poly = lotFootprint(lot, r0, r1, d0, d1);
  const B = { p: poly, box: footprintBounds(poly), base: lot.baseY - belowGrade, h: hTop + belowGrade, top: lot.baseY + hTop + 0.3, hero: true };
  indexFootprint(pk.cells, B);
}

/** A number is relative to the curb. A callback returns world height at map coordinates (x, y). */
export function addWalkDeck(pk, lot, r0, r1, d0, d1, height) {
  const poly = lotFootprint(lot, r0, r1, d0, d1);
  (pk.decks || (pk.decks = [])).push({ p: poly, h: typeof height === 'function' ? height : lot.baseY + height });
}

/**
 * Add a continuous sloped walkable deck (no steepStop invisible walls across driveways/aprons/ramps!).
 * hAtRD(r, d) receives lot-local (r, d) and returns height relative to lot.baseY.
 */
export function addSlopedDeck(pk, lot, r0, r1, d0, d1, hAtRD) {
  addWalkDeck(pk, lot, r0, r1, d0, d1, (x, y) => {
    const rx = x - lot.sx, ry = y - lot.sy;
    const r = rx * lot.rx + ry * lot.ry;
    const d = rx * lot.dx + ry * lot.dy;
    return lot.baseY + hAtRD(r, d);
  });
}

/** Standardized sidewalk + sloped street-to-sidewalk apron (walkable everywhere without invisible steps). */
export function addStandardSidewalk(THREE, pk, grp, lot, r0, r1, concreteMat, { curbD = 4.3, backD = 5.5, walkBackD = 6.8, h = 0.08 } = {}) {
  addSlopedDeck(pk, lot, r0, r1, curbD - 1.9, curbD + 0.15, (_r, d) => h * Math.max(0, Math.min(1, (d - (curbD - 1.9)) / 2.0)));
  addWalkDeck(pk, lot, r0, r1, curbD, walkBackD, h);
  grp.add(lotBox(THREE, lot, r0, r1, curbD, backD, -0.5, h, concreteMat));
}

export function lotBox(THREE, lot, r0, r1, d0, d1, h0, h1, mat) {
  const wR = Math.abs(r1 - r0), wD = Math.abs(d1 - d0), wH = Math.abs(h1 - h0);
  const m = new THREE.Mesh(new THREE.BoxGeometry(wD, wH, wR), mat);
  const pos = lot.p3((r0 + r1) * 0.5, (d0 + d1) * 0.5, (h0 + h1) * 0.5);
  m.position.set(pos[0], pos[1], pos[2]);
  m.rotation.y = lot.rotY;
  return m;
}

export function lotSlopedSlab(THREE, lot, r0, r1, dFront, hFront, dBack, hBack, thick, mat) {
  const dd = dBack - dFront, dh = hBack - hFront;
  const len = Math.hypot(dd, dh), pitch = Math.atan2(dh, dd);
  const m = new THREE.Mesh(new THREE.BoxGeometry(len, thick, Math.abs(r1 - r0)), mat);
  const pos = lot.p3((r0 + r1) * 0.5, (dFront + dBack) * 0.5, (hFront + hBack) * 0.5);
  m.position.set(pos[0], pos[1], pos[2]);
  m.rotation.order = 'YXZ'; m.rotation.y = lot.rotY; m.rotation.z = pitch;
  return m;
}

export function lotGablePrism(THREE, lot, r0, r1, rPeak, d0, d1, h0, hPeak, mat) {
  const shape = new THREE.Shape();
  shape.moveTo(r0, h0); shape.lineTo(r1, h0); shape.lineTo(rPeak, hPeak); shape.closePath();
  const geo = new THREE.ExtrudeGeometry(shape, { depth: d1 - d0, bevelEnabled: false });
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const r = pos.getX(i), h = pos.getY(i), d = d0 + pos.getZ(i);
    const w = lot.p3(r, d, h);
    pos.setXYZ(i, w[0], w[1], w[2]);
  }
  geo.computeVertexNormals();
  return new THREE.Mesh(geo, mat);
}

/** Add a UV-mapped sign/mural plane directly to scene group `parent` (NEVER into bakeByMat!). */
export function addSignPlane(THREE, parent, lot, r, d, h, w, ht, tex, tiltX = 0, yawExtra = 0, doubleSide = true) {
  const material = new THREE.MeshBasicMaterial({ map: tex, transparent: true, side: doubleSide ? THREE.DoubleSide : THREE.FrontSide });
  return addPlane(THREE, parent, lot, r, d, h, w, ht, material, tiltX, yawExtra);
}

export function addPlane(THREE, parent, lot, r, d, h, w, ht, material, tiltX = 0, yawExtra = 0) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, ht), material);
  const p = lot.p3(r, d, h);
  m.position.set(p[0], p[1], p[2]);
  m.rotation.order = 'YXZ';
  m.rotation.y = lot.rotY - Math.PI / 2 + yawExtra;
  m.rotation.x = tiltX;
  parent.add(m);
  return m;
}

/**
 * Standardized interactive activity controller:
 * - Glowing pulsing ground rings
 * - Non-overlapping floating [E]/tap action pill (bottom: 164px, above Coach)
 * - Soft circular bokeh sparkle burst particle pool
 * - Chime SFX helper + automatic trace/analytics event logging
 */
export function createInteractionController(THREE, g, api, {
  btnId, placeId, trackPrefix = 'act_', onComplete, range = 50,
  borderColor = 'rgba(136,245,255,0.88)', glow = 'rgba(56,232,255,0.42)',
  bg = 'linear-gradient(135deg,rgba(18,52,98,0.95),rgba(130,22,48,0.94))',
  badgeColor = '136,245,255', burst = {}, ringStyle = {},
} = {}) {
  const hotspots = [];
  const done = new Set();
  let activeHotspot = null;
  let btn = null;
  let completed = false;
  let displayedCount = -1;
  const {outer = .58, segments = 24, lift = .05, opacity = .74, nightOpacity = .76} = ringStyle;

  const {count: BURST_N = 48, size = .42, alpha = .96, spread = 2.6, life = .65, jitter = .55} = burst;
  const burstPos = new Float32Array(BURST_N * 3);
  const burstCol = new Float32Array(BURST_N * 3);
  const burstVel = Array.from({ length: BURST_N }, () => ({ vx: 0, vy: 0, vz: 0, life: 0 }));
  const burstGeo = new THREE.BufferGeometry();
  burstGeo.setAttribute('position', new THREE.BufferAttribute(burstPos, 3));
  burstGeo.setAttribute('color', new THREE.BufferAttribute(burstCol, 3));
  const glowSparkTex = burst.map || api.canvasTex(64, 64, c => {
    const gr = c.createRadialGradient(32, 32, 2, 32, 32, 30);
    gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.35, 'rgba(255,255,255,0.85)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
    c.fillStyle = gr; c.fillRect(0, 0, 64, 64);
  });
  const burstPts = new THREE.Points(burstGeo, new THREE.PointsMaterial({
    map: glowSparkTex, size, vertexColors: true, transparent: true, opacity: alpha, depthWrite: false, blending: THREE.AdditiveBlending,
  }));
  burstPts.visible = false; burstPts.frustumCulled = false;
  g.add(burstPts);
  let burstActive = false;

  const spawnBurst = (lot, r, d, h, palette = [0xffe466, 0x38e8ff, 0xff4066, 0xffffff]) => {
    const p0 = lot.p3(r, d, h);
    const tc = new THREE.Color();
    for (let i = 0; i < BURST_N; i++) {
      burstPos[i * 3] = p0[0]; burstPos[i * 3 + 1] = p0[1]; burstPos[i * 3 + 2] = p0[2];
      const ang = Math.random() * Math.PI * 2, spd = 1.2 + Math.random() * spread;
      const v = burstVel[i];
      v.vx = Math.cos(ang) * spd;
      v.vy = 1.8 + Math.random() * 2.8;
      v.vz = Math.sin(ang) * spd;
      v.life = life + Math.random() * jitter;
      tc.setHex(palette[i % palette.length]);
      burstCol[i * 3] = tc.r; burstCol[i * 3 + 1] = tc.g; burstCol[i * 3 + 2] = tc.b;
    }
    burstGeo.attributes.position.needsUpdate = true;
    burstGeo.attributes.color.needsUpdate = true;
    burstPts.visible = true; burstActive = true;
  };

  const chime = (notes, type = 'triangle', vol = 0.07) => {
    notes.forEach(([f, delay, dur]) => {
      try { api.sfx(f, dur || 0.16, type, vol, delay || 0); } catch (_) {}
    });
  };

  const triggerHotspot = (hs, pl) => {
    done.add(hs.id);
    hs.onTrigger(pl);
    if (trackPrefix != null) api.trackEvt?.(trackPrefix + hs.id);
    if (!completed && done.size === hotspots.length) {
      completed = true;
      onComplete?.();
    }
  };

  // The button and keyboard share eligibility, including when the player
  // pauses or travels before the next frame has hidden the prompt.
  const activate = () => {
    const pl = api.player;
    if (activeHotspot && pl && !pl.paused && (!placeId || pl.placeId === placeId)) {
      triggerHotspot(activeHotspot, pl);
    }
  };
  const keydown = ev => {
    if (!ev.repeat && ev.key?.toLowerCase() === 'e') activate();
  };
  const ensureBtn = () => {
    if (btn || typeof document === 'undefined') return btn;
    let el = document.getElementById(btnId);
    if (!el) {
      el = document.createElement('button');
      el.id = btnId;
      el.type = 'button';
      el.style.cssText = [
        `position:fixed;left:50%;bottom:164px;transform:translateX(-50%);z-index:26;`,
        `padding:11px 20px;border-radius:999px;border:2px solid ${borderColor};`,
        `background:${bg};color:#fffdf6;font:700 15px/1.2 -apple-system,BlinkMacSystemFont,sans-serif;`,
        `box-shadow:0 8px 26px rgba(0,0,0,0.45),0 0 18px ${glow};`,
        `cursor:pointer;display:none;align-items:center;gap:10px;white-space:nowrap;`,
        `backdrop-filter:blur(6px);transition:transform 0.12s ease;`,
      ].join('');
      document.body.appendChild(el);
    }
    el.onclick = ev => { ev.stopPropagation(); activate(); };
    window.addEventListener('keydown', keydown);
    btn = el;
    return el;
  };

  const hide = () => {
    if (btn) {
      btn.style.display = 'none';
      btn.onclick = null;
      window.removeEventListener('keydown', keydown);
      btn = null;
    }
    activeHotspot = null;
  };

  const addHotspot = (lot, id, r, d, h, rad, label, onTrigger, color = 0xffe47a) => {
    const ring = new THREE.Mesh(
      new THREE.RingGeometry(0.42, outer, segments),
      new THREE.MeshBasicMaterial({ color, transparent: true, opacity, side: THREE.DoubleSide, depthWrite: false })
    );
    const p = lot.p3(r, d, h + lift);
    ring.position.set(p[0], p[1], p[2]);
    ring.rotation.x = -Math.PI / 2;
    g.add(ring);
    hotspots.push({ id, lot, r, d, h, pt: lot.pt(r, d), rad, label, ring, onTrigger, color });
  };

  const step = (dt, t, nightOn, pl, distMin) => {
    let nearest = null, bestD = 1e9;
    for (const hs of hotspots) {
      const sc = 0.92 + 0.14 * Math.sin(t * 3.8 + hs.r);
      hs.ring.scale.set(sc, sc, 1);
      hs.ring.material.opacity = nightOn ? (done.has(hs.id) ? 0.34 : nightOpacity) : 0.45;
      if (pl?.x != null && !pl.paused) {
        const dd = Math.hypot(pl.x - hs.pt[0], pl.y - hs.pt[1]);
        if (dd < hs.rad && dd < bestD) { bestD = dd; nearest = hs; }
      }
    }
    if (nearest && distMin < range && (!placeId || pl.placeId === placeId)) {
      const el = ensureBtn();
      if (el && (activeHotspot !== nearest || displayedCount !== done.size)) {
        const badge = `<span style="background:rgba(${badgeColor},0.22);border:1px solid rgba(${badgeColor},0.7);border-radius:6px;padding:2px 6px;font-size:12px;">E</span>`;
        const prog = `<span style="opacity:0.84;font-size:12px;font-weight:600;">${done.size}/${hotspots.length}</span>`;
        el.innerHTML = `${badge}<span>${nearest.label}</span>${prog}`;
        el.style.display = 'flex';
        displayedCount = done.size;
      }
      activeHotspot = nearest;
    } else {
      hide();
    }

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
  };

  return {
    hotspots,
    done,
    addHotspot,
    spawnBurst,
    chime,
    hide,
    step,
    trigger(id) {
      const hs = hotspots.find(h => h.id === id);
      if (hs) { triggerHotspot(hs, api.player); return true; }
      return false;
    },
    getActiveId: () => activeHotspot?.id || null,
  };
}
