// Place packs index building footprints in 25 m cells. The separate 12 m
// prop grid in EarthMotion uses circular and oriented contact shapes.
export function footprintBounds(points) {
  let left = Infinity, bottom = Infinity, right = -Infinity, top = -Infinity;
  for (const [x, y] of points) {
    left = Math.min(left, x);
    right = Math.max(right, x);
    bottom = Math.min(bottom, y);
    top = Math.max(top, y);
  }
  return [left, bottom, right, top];
}

// Callers decide which footprints also belong in the render list. A custom
// house can supply its own meshes and still block movement on every cell.
export function indexFootprint(cells, item, box = item.box, margin = 0) {
  const [x0, y0, x1, y1] = box;
  for (let i = Math.floor((x0 - margin) / 25); i <= Math.floor((x1 + margin) / 25); i++) {
    for (let j = Math.floor((y0 - margin) / 25); j <= Math.floor((y1 + margin) / 25); j++) {
      const key = i + ',' + j;
      if (!cells.has(key)) cells.set(key, []);
      cells.get(key).push(item);
    }
  }
}

// Include the approach to each doorway, even when it crosses a cell edge.
export function registerRoom(building, room) {
  const {pk, edgeIdx, D, W, ox, oy, nx, ny, ux, uy} = room;
  const corners = [[0, 0], [D, 0], [D, W], [0, W]];
  room.box = footprintBounds(corners.map(([d, w]) => [ox + nx*d + ux*w, oy + ny*d + uy*w]));
  pk.rooms.push(room);
  const edges = building.rooms ??= {};
  (edges[edgeIdx] ??= []).push(room);
  indexFootprint(pk.roomCells, room, room.box, 2);
}
