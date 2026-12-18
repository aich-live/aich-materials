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

import { calibrated } from "./reference.js";

import { boards, resilient } from "./catalogue/boards.js";
import { bricks, concrete, tiles } from "./catalogue/masonry.js";
import { roofs, metalwork } from "./catalogue/profiles.js";
import { outdoor, renders, soft } from "./catalogue/textures.js";
import { rock } from "./catalogue/rock.js";

const families = [
  weaves, woods, leathers, canes, metals, coats, ceramics, stones, terrazzos,
  (seed: number) => [plaster(seed)], minerals, pavers,
  concrete, bricks, rock, boards, roofs, tiles, soft, metalwork, outdoor, renders, resilient,
];

const byKey = new Map<string, typeof families[number]>();
export const catalogue = families.flatMap(make => make(0).map(r => {
  byKey.set(r.key, make);
  return calibrated(r, 0);
}));

export function variant(key: string, seed: number) {
  if (!Number.isInteger(seed) || seed < 0 || seed > 0xffffffff) throw new RangeError("Expected uint32");
  const make = byKey.get(key);
  if (!make) throw new Error("Unknown material: " + key);
  return calibrated(make(seed).find(item => item.key === key)!, seed);
}

export function recipeFor(key: string, seed = 0) {
  if (seed !== 0) return variant(key, seed);
  const recipe = catalogue.find(item => item.key === key);
  if (!recipe) throw new Error("Unknown material: " + key);
  return recipe;
}
export { layout, patterns, type Layout } from "./layout/index.js";
