// Map a metre in each UV direction to the corresponding number of tiles.
// The packed channels share one GPU texture and one UV transform.
import {
  DataTexture, LinearFilter, LinearMipmapLinearFilter, MeshStandardMaterial, RepeatWrapping, SRGBColorSpace,
} from "three";
import { gaussianize } from "./histogram.js";
import { stochastic } from "./stochastic.js";
import { rasterize, recipeFor } from "./index.js";

export function materialFor(key: string, { size = 256, antiTiling = false, seed = 0 } = {}) {
  const recipe = recipeFor(key, seed);
  const { base, normal, orm } = rasterize(recipe, size);
  const [width, height] = recipe.metres;
  function texture(bytes: Uint8Array) {
    const map = new DataTexture(bytes, size, size);
    map.flipY = true;
    map.wrapS = RepeatWrapping;
    map.wrapT = RepeatWrapping;
    map.repeat.set(1 / width, 1 / height);
    map.generateMipmaps = true;
    map.magFilter = LinearFilter;
    map.minFilter = LinearMipmapLinearFilter;
    map.needsUpdate = true;
    return map;
  }
  const inverse = antiTiling ? gaussianize([base, normal, orm]) : null;
  const map = texture(base);
  if (!inverse) map.colorSpace = SRGBColorSpace;
  const packed = texture(orm);
  const material = new MeshStandardMaterial({
    name: key, map, normalMap: texture(normal), aoMap: packed, roughnessMap: packed,
    metalnessMap: packed, metalness: 1, roughness: 1,
  });
  if (inverse) stochastic(material, inverse);
  return material;
}
