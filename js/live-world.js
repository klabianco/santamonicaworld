// A deployment is a signal to check independently replaceable parts of the
// world. Never navigate, take over input, or tear down the game loop here.
export function versioned(path, tag) {
  if (!tag) return path;
  return path + (path.includes('?') ? '&' : '?') + 'world=' + encodeURIComponent(tag);
}

export function releaseWatcher(probe, apply, visible, warn = console.warn) {
  let active, pending = false, attempt = 0;
  return async function check() {
    if (pending || !visible()) return;
    pending = true;
    try {
      const tag = await probe();
      if (!tag || !visible() || tag === active) return;
      if (active !== undefined) {
        // A failed module import is cached by the browser, even after the
        // network recovers. Retry under a fresh URL, without dropping the scene.
        await apply(tag, attempt ? tag + '-' + attempt : tag);
      }
      active = tag;
      attempt = 0;
    } catch (e) {
      attempt++;
      warn('World update deferred', e);
    } finally {
      pending = false;
    }
  };
}

export function watchWorld(apply) {
  const check = releaseWatcher(async () => {
    const response = await fetch('./index.html?u=' + Date.now(), {
      method:'HEAD', cache:'no-store', signal:AbortSignal.timeout(10000)
    });
    return response.ok && (response.headers.get('etag') || response.headers.get('last-modified'));
  }, apply, () => !document.hidden);
  check();
  setInterval(check, 15000);
  document.addEventListener('visibilitychange', check);
  window.addEventListener('pageshow', check);
}

export const nextFrame = () => new Promise(resolve => requestAnimationFrame(resolve));

// Build and index detached geometry a little at a time. Yield at natural
// boundaries, without asking the player to stop walking or close a menu.
export async function prepare(steps, frame = nextFrame, now = performance.now.bind(performance)) {
  let start = now();
  for (const _ of steps) {
    if (now() - start >= 3) {
      await frame();
      start = now();
    }
  }
}

// A replacement house can contain several thousand fresh mesh buffers.
// Compile its materials first, then upload small batches into one offscreen
// pixel. The live scene and the player's camera keep rendering in between.
export async function warmHome(THREE, renderer, root, world, camera) {
  if (!renderer.compileAsync || renderer.xr?.isPresenting) return;
  const scene = new THREE.Scene(), view = new THREE.PerspectiveCamera(60,1,.1,1);
  scene.matrixWorldAutoUpdate = false;
  scene.fog = world.fog;
  scene.environment = world.environment;
  view.layers.mask = camera.layers.mask;
  view.position.z = -30;

  // Borrow the active light configuration without reparenting the lights.
  world.traverseVisible(o => { if (o.isLight) scene.children.push(o); });
  const lights = scene.children.length;
  const materials = new Map(), meshes = [];
  root.traverse(o => {
    if (o.isMesh && !o.isInstancedMesh && !o.isSkinnedMesh && !Array.isArray(o.material)) {
      meshes.push(o);
      materials.set(o.material,o);
    }
  });
  const target = new THREE.WebGLRenderTarget(1,1,{depthBuffer:false});
  // Restore shared renderer state before the next frame, including when
  // compilation returns a promise or drawing fails mid-update.
  function offscreen(draw) {
    const previous = renderer.getRenderTarget(), shadows = renderer.shadowMap;
    const auto = shadows.autoUpdate, update = shadows.needsUpdate;
    try {
      shadows.autoUpdate = shadows.needsUpdate = false;
      renderer.setRenderTarget(target);
      return draw();
    } finally {
      shadows.autoUpdate = auto;
      shadows.needsUpdate = update;
      renderer.setRenderTarget(previous);
    }
  }
  function* upload() {
    // Plain mesh stand-ins avoid triggering mirrors or interactive callbacks.
    const batch = 40, pool = [];
    for (let i=0; i<meshes.length; i+=batch) {
      for (let j=0; j<batch && i+j<meshes.length; j++) {
        const {geometry, material} = meshes[i+j];
        if (!geometry.boundingSphere) geometry.computeBoundingSphere();
        const proxy = pool[j] ??= new THREE.Mesh(geometry,material);
        proxy.frustumCulled = false;
        proxy.geometry = geometry;
        proxy.material = material;
        scene.children.push(proxy);
      }
      offscreen(() => renderer.render(scene,view));
      scene.children.length = lights;
      yield;
    }
  }
  let timeout;
  try {
    scene.children.push(...materials.values());
    const compiled = offscreen(() => renderer.compileAsync(scene,view));
    const ready = await Promise.race([
      compiled.then(() => true),
      new Promise(resolve => { timeout = setTimeout(() => resolve(false),1500); })
    ]);
    scene.children.length = lights;
    if (ready) await prepare(upload());
  } finally {
    clearTimeout(timeout);
    target.dispose();
  }
}

export function stageStyles(tag) {
  const old = document.querySelector('link[rel="stylesheet"][href*="css/main.css"]');
  const link = old.cloneNode(false);
  const url = new URL(old.href);
  url.searchParams.set('world', tag);
  link.media = 'not all';
  link.href = url.href;
  return new Promise((resolve, reject) => {
    const timer = setTimeout(fail, 20000);
    function fail() {
      clearTimeout(timer);
      link.remove();
      reject(new Error('Could not stage styles'));
    }
    link.onerror = fail;
    link.onload = () => {
      clearTimeout(timer);
      resolve({
        commit() { link.media = old.media || 'all'; old.remove(); },
        cancel() { link.remove(); }
      });
    };
    old.after(link);
  });
}

// The editable layer owns its seats and props. Never append colliders to
// the previous layer or mutate the street's shared cell lists.
export function overlayCells(base, props) {
  const result = new Map(base);
  for (const [key, items] of props) {
    const street = base.get(key);
    result.set(key, street ? street.concat(items) : items);
  }
  return result;
}

export function* disposeLayer(root, shared) {
  const resources = new Set();
  const visit = [root];
  let count = 0;
  while (visit.length) {
    const node = visit.pop();
    visit.push(...node.children);
    if (node.geometry) resources.add(node.geometry);
    if (node.material) {
      for (const mat of [].concat(node.material)) {
        resources.add(mat);
        if (mat.map && !shared.has(mat.map)) resources.add(mat.map);
      }
    }
    if (++count % 128 === 0) yield;
  }
  for (const item of resources) {
    item.dispose();
    if (++count % 32 === 0) yield;
  }
}

// Rebuild only the changed decorative pieces. Anchors can be an entire city,
// a pack, or a room. Physical edits use the staged collision-aware scene.
export function detailLayers(initial, create, release) {
  const anchors = new Map();
  let entries = initial;
  function stage(next, moved = new Map()) {
    const changes = [];
    for (const [key, slot] of anchors) {
      const parent = moved.get(key) || slot.parent;
      const definitions = next[key] || {};
      const parts = new Map();
      for (const [name, build] of Object.entries(definitions)) {
        const old = slot.parts.get(name);
        const part = old && old.build.toString() === build.toString()
          ? old : {build, root:create(build)};
        parts.set(name,part);
      }
      changes.push({slot, parent, parts});
    }
    return () => {
      for (const {slot,parent,parts} of changes) {
        for (const [name,old] of slot.parts) {
          if (parts.get(name) === old) continue;
          old.root.removeFromParent();
          release(old.root);
        }
        for (const {root} of parts.values()) if (root.parent !== parent) parent.add(root);
        slot.parent = parent;
        slot.parts = parts;
      }
      entries = next;
    };
  }
  function attach(key,parent) {
    anchors.set(key,{parent,parts:new Map()});
    stage(entries)();
  }
  return {attach,stage};
}
