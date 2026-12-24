// The coast uses metres in world space. Visibility is decided after the
// camera moves, independently of the simulation and its collision data.
export function coastView(T) {
  const matrix = new T.Matrix4(), frustum = new T.Frustum();
  const selectors = [], eye = new T.Vector3(), sphere = new T.Sphere();
  let horizon = Infinity, detail = 100;

  // `also`: a second view (the sun's, when the city's shadows are redrawn)
  // whose blocks have to be there even if they are behind the camera.
  function update(camera, fogDistance, focalPixels, also = null) {
    camera.updateMatrixWorld();
    eye.copy(camera.position);
    frustum.setFromProjectionMatrix(matrix.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse));
    horizon = Math.min(camera.far, fogDistance);
    // A sedan at the transition is roughly thirty pixels long.
    detail = Math.min(225, Math.max(85, focalPixels * .16));
    const view = also ? {intersectsBox:b => frustum.intersectsBox(b) || also.intersectsBox(b)} : frustum;
    for (const select of selectors) select(view, eye, horizon);
  }

  function vehicle(x, y, z, length) {
    sphere.center.set(x, y + (length > 8 ? 1.6 : 1), z);
    sphere.radius = length * .5 + 1;
    const d2 = sphere.center.distanceToSquared(eye);
    // Even cars behind the camera can throw a shadow onto the road nearby.
    if (d2 < 45 * 45) return 2;
    if (d2 > (horizon + sphere.radius) ** 2 || !frustum.intersectsSphere(sphere)) return 0;
    const limit = length > 8 ? detail * 2 : detail;
    return d2 < limit * limit ? 2 : 1;
  }

  // A fixed site can contain moving parts. Leave their visibility under the
  // game's control and gate the entire subtree (including matrix updates).
  // Only use this with world-space roots and bounded motion inside the site.
  function block(site, range = Infinity, padding = 4) {
    const box = new T.Box3().setFromObject(site).expandByScalar(padding);
    if (box.isEmpty() || !Number.isFinite(box.min.x + box.max.x)) return site;
    const gate = new T.Group();
    gate.add(site);
    gate.userData.coastBlock = true;
    gate.updateMatrixWorld = function(force) {
      if (this.visible) T.Group.prototype.updateMatrixWorld.call(this, force);
    };
    selectors.push((frustum, eye, horizon) => {
      const d = box.distanceToPoint(eye);
      gate.visible = d < 50 || (d <= Math.min(range, horizon) && frustum.intersectsBox(box));
    });
    return gate;
  }

  // Only static, world-space surfaces. Keep the original vertices, UVs,
  // normals and seams. A compact index selects whole cells in one draw.
  function surface(geo, range = Infinity, span = 128) {
    const positions = geo.attributes.position, source = geo.index?.array;
    const count = source ? source.length : positions.count;
    if (count < 9000) return;
    const cells = new Map();
    const a = new T.Vector3(), b = new T.Vector3(), c = new T.Vector3();
    for (let i = 0; i < count; i += 3) {
      const ia = source ? source[i] : i, ib = source ? source[i+1] : i+1, ic = source ? source[i+2] : i+2;
      a.fromBufferAttribute(positions, ia);
      b.fromBufferAttribute(positions, ib);
      c.fromBufferAttribute(positions, ic);
      // The centroid assigns ownership. All three corners determine visibility,
      // including triangles crossing a cell boundary.
      const key = Math.floor((a.x+b.x+c.x)/(3*span)) * 65536 + Math.floor((a.z+b.z+c.z)/(3*span));
      let cell = cells.get(key);
      if (!cell) cells.set(key, cell = {box:new T.Box3(), indices:[], active:false});
      cell.box.expandByPoint(a).expandByPoint(b).expandByPoint(c);
      cell.indices.push(ia, ib, ic);
    }
    if (cells.size < 2) return;
    const Index = positions.count < 65536 ? Uint16Array : Uint32Array;
    const groups = [...cells.values()];
    for (const cell of groups) cell.indices = new Index(cell.indices);
    // Dynamic usage keeps the index writable when leanTree releases the
    // CPU copies of the static vertex attributes on low-memory devices.
    const index = new T.BufferAttribute(new Index(count), 1).setUsage(T.DynamicDrawUsage);
    geo.setIndex(index);
    geo.setDrawRange(0, 0);
    selectors.push((frustum, eye, horizon) => {
      const far = Math.min(range, horizon);
      let changed = false;
      for (const cell of groups) {
        const visible = frustum.intersectsBox(cell.box) && cell.box.distanceToPoint(eye) <= far;
        if (visible !== cell.active) { cell.active = visible; changed = true; }
      }
      if (!changed) return;
      let n = 0;
      for (const cell of groups) if (cell.active) {
        index.array.set(cell.indices, n);
        n += cell.indices.length;
      }
      geo.setDrawRange(0, n);
      if (n) {
        index.clearUpdateRanges?.();
        index.addUpdateRange?.(0, n);
        index.needsUpdate = true;
      }
    });
  }
  return {update, vehicle, surface, block};
}

// Parked and moving cars share the same draws. The pool is indexed by model,
// never by a simulation slot. Write every per-instance attribute together so
// a compacted car can't inherit a previous occupant's paint or brake lights.
export function vehicleView(T, root, view, geometry, materials, units) {
  const groups = new Map();
  const matrix = new T.Matrix4(), wheel = new T.Matrix4(), transform = new T.Matrix4();
  const pos = new T.Vector3(), scale = new T.Vector3(1,1,1), q = new T.Quaternion();
  const angles = new T.Euler(0,0,0,'YZX'), color = new T.Color();

  function model(type) {
    const geo = geometry(type);
    const parts = [];
    function part(shape, material, shadow = false, colored = false) {
      const p = {shape, material, shadow, colored};
      parts.push(p);
      return p;
    }
    const group = {geo, parts, near:[], far:[],
      paint:part(geo.paint, materials.paint, true, true),
      dark:part(geo.dark, materials.dark),
      lights:part(geo.lights, materials.lights),
      brake:part(geo.brake, materials.brake, false, true),
      wheels:part(geo.wheel, materials.wheel, true),
      distant:part(geo.distant, materials.distant, false, true)};
    if (type === 'bus') group.logo = part(materials.logoShape, materials.logo);
    groups.set(type, group);
    return group;
  }
  function size(p, n) {
    if (n && (!p.mesh || p.mesh.instanceMatrix.count < n)) {
      if (p.mesh) { p.mesh.removeFromParent(); p.mesh.dispose(); }
      const capacity = Math.max(8, T.MathUtils.ceilPowerOfTwo(n));
      const mesh = p.mesh = new T.InstancedMesh(p.shape, p.material, capacity);
      mesh.frustumCulled = false;
      mesh.castShadow = p.shadow;
      mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
      if (p.colored) {
        mesh.setColorAt(0, color);
        mesh.instanceColor.setUsage(T.DynamicDrawUsage);
      }
      root.add(mesh);
    }
    if (!p.mesh) return;
    p.mesh.visible = n > 0;
    p.mesh.count = n;
    if (n) {
      p.mesh.instanceMatrix.needsUpdate = true;
      if (p.colored) p.mesh.instanceColor.needsUpdate = true;
    }
  }
  function collect(car) {
    const group = groups.get(car.type) || model(car.type);
    const level = view.vehicle(car.wx*units, car.wh, car.wy*units, group.geo.len);
    if (level === 2) group.near.push(car);
    else if (level === 1) group.far.push(car);
  }
  function pose(car) {
    pos.set(car.wx*units, car.wh, car.wy*units);
    q.setFromEuler(angles.set(0, -car.wa, car.pitch || 0));
    matrix.compose(pos, q, scale);
    color.setHex(car.color);
  }
  return function draw(cars, parked, scenery) {
    for (const group of groups.values()) group.near.length = group.far.length = 0;
    for (const car of cars) if (car.vis && !car.gone) collect(car);
    for (const car of parked) if (car.row) collect(car.row);
    for (const car of scenery) collect(car);
    for (const g of groups.values()) {
      for (const p of g.parts) size(p, p === g.distant ? g.far.length : g.near.length * (p === g.wheels ? 4 : 1));
      for (let i = 0; i < g.far.length; i++) {
        pose(g.far[i]);
        g.distant.mesh.setMatrixAt(i, matrix);
        g.distant.mesh.setColorAt(i, color);
      }
      for (let i = 0; i < g.near.length; i++) {
        const car = g.near[i];
        pose(car);
        g.paint.mesh.setMatrixAt(i, matrix);
        g.paint.mesh.setColorAt(i, color);
        g.dark.mesh.setMatrixAt(i, matrix);
        g.lights.mesh.setMatrixAt(i, matrix);
        g.brake.mesh.setMatrixAt(i, matrix);
        g.brake.mesh.setColorAt(i, car.brk ? color.setRGB(1.6,.12,.1) : color.setRGB(.5,.04,.04));
        if (g.logo) g.logo.mesh.setMatrixAt(i, matrix);
        wheel.makeRotationZ(-(car.spin || 0));
        for (let j = 0; j < 4; j++) {
          const [x, z] = g.geo.WH[j];
          wheel.setPosition(x, g.geo.r, z);
          g.wheels.mesh.setMatrixAt(i*4+j, transform.multiplyMatrices(matrix, wheel));
        }
      }
    }
  };
}
