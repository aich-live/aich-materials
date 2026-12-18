// Ordered material catalogue and public sampling API.
// Renderer integrations are available separately.
import { weaves } from "./organic/weave.js";
import { woods } from "./organic/wood.js";
import { leathers } from "./organic/leather.js";
import { canes } from "./organic/cane.js";
import { metals } from "./hard/metal.js";
import { coats } from "./hard/coat.js";
import { ceramics } from "./hard/ceramic.js";
import { stones } from "./hard/stone.js";
import { terrazzos } from "./hard/terrazzo.js";
import { plaster } from "./hard/plaster.js";
import { minerals } from "./hard/mineral.js";
import { pavers } from "./hard/paver.js";
export { noise, type Recipe, type Sample } from "./surface.js";
export { rasterize, type Maps } from "./raster.js";

export const catalogue = [
  ...weaves, ...woods, ...leathers, ...canes, ...metals, ...coats,
  ...ceramics, ...stones, ...terrazzos, plaster, ...minerals, ...pavers,
] as const;

export function recipeFor(key: string) {
  const recipe = catalogue.find(item => item.key === key);
  if (!recipe) throw new Error('Unknown material: ' + key);
  return recipe;
}
