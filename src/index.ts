// Ordered material catalogue and public sampling API.
// Renderer integrations are available separately.
import { weaves } from "./organic/weave.ts";
import { woods } from "./organic/wood.ts";
import { leathers } from "./organic/leather.ts";
import { canes } from "./organic/cane.ts";
import { metals } from "./hard/metal.ts";
import { coats } from "./hard/coat.ts";
import { ceramics } from "./hard/ceramic.ts";
import { stones } from "./hard/stone.ts";
import { terrazzos } from "./hard/terrazzo.ts";
import { plaster } from "./hard/plaster.ts";
import { minerals } from "./hard/mineral.ts";
import { pavers } from "./hard/paver.ts";
export { noise, type Recipe, type Sample } from "./surface.ts";
export { rasterize, type Maps } from "./raster.ts";

export const catalogue = [
  ...weaves, ...woods, ...leathers, ...canes, ...metals, ...coats,
  ...ceramics, ...stones, ...terrazzos, plaster, ...minerals, ...pavers,
] as const;

export function recipeFor(key: string) {
  const recipe = catalogue.find(item => item.key === key);
  if (!recipe) throw new Error('Unknown material: ' + key);
  return recipe;
}
