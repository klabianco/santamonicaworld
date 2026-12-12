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
