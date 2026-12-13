// Earthskip — Modular Real-World Building Registry
// Each custom 1:1 exterior/interior lives in its own small ES module under js/buildings/.
import { BARNEYS_BEANERY } from './barneys-beanery.js?v=2';

export const BUILDINGS = new Map([
  [BARNEYS_BEANERY.name, BARNEYS_BEANERY],
]);

export function buildBuildingExterior(name, ctx) {
  const b = BUILDINGS.get(name);
  if (b?.buildExterior) {
    b.buildExterior(ctx);
    return true;
  }
  return false;
}

export function buildBuildingInterior(name, ctx) {
  const b = BUILDINGS.get(name);
  if (b?.buildInterior) {
    return !!b.buildInterior(ctx);
  }
  return false;
}
