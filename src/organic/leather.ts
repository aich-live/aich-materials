// Leather relief and optical properties.
// Frequencies are fixed per physical repeat.
import { noise, type Recipe } from "../surface.js";

function leather(name: string, colour: string, seed: number, cells: number,
  depth: number, nap: number): Recipe {
  return {
    key: `leather-${name}`, metres: [0.192, 0.192], colour,
    sample(u, v) {
      u -= Math.floor(u);
      v -= Math.floor(v);
      const x = u + 0.008 * noise(u, v, 32, 25, seed);
      const y = v + 0.008 * noise(u, v, 26, 37, seed + 1);
      const pores = noise(u, v, 512, 512, seed + 2);
      const fibre = noise(x, y, 321, 117, seed + 3);
      const grain = noise(x, y, cells, cells, seed + 4) + pores * 0.055;
      const fold = 1 / (1 + 65 * grain * grain);
      const surface = nap * fibre + 0.024 * pores - depth * fold;
      return { height: surface, gain: 1 + surface * 0.65 + fibre * 0.04,
        roughness: (name === "suede" ? 0.85 : 0.585) + 0.06 * fold + nap * fibre - 0.03 * pores,
        metalness: 0 };
    },
  };
}

export const leathers = (salt: number) => [
  leather("full-grain", "#965936", 701 ^ salt, 126, 0.105, 0.018),
  leather("pebbled", "#614234", 711 ^ salt, 74, 0.21, 0.012),
  leather("suede", "#b48c68", 721 ^ salt, 175, 0.016, 0.075),
];
