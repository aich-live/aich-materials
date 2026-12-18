// Metal relief and optical properties.
// Frequencies are fixed per physical repeat.
import { noise, type Recipe } from "../surface.js";

function metal(name: string, colour: string, seed: number, metres: number, depth: number,
  contrast: number, columns: number, rows: number, density = 512): Recipe {
  return {
    key: `metal-${name}`, metres: [metres, metres], colour,
    sample(u, v) {
      const marks = noise(u, v, columns, rows, seed);
      const grit = noise(u, v, density / 2, density / 2, seed + 1);
      const grain = noise(u, v, columns * 2, rows * 2, seed + 2);
      const surface = name === "hammered" ? -Math.abs(marks + grain * 0.18) :
        name === "galvanised" ? Math.round(marks * 4) / 4 + grain * 0.3 : marks + grain * 0.45;
      const relief = surface + grit * (name === "hammered" ? 0.015 : 0.24);
      return { height: depth * relief, gain: 1 + contrast * relief,
        roughness: (name === "polished" ? 0.1 : 0.42) + contrast * (grit * 0.4 - surface),
        metalness: name === "powder-coat" ? 0 : 1 };
    },
  };
}

export const metals = (salt: number) => [
  metal("satin", "#d6d1cb", 201 ^ salt, 0.032, 0.014, 0.032, 19, 58, 128),
  metal("brushed", "#d6d1cb", 211 ^ salt, 0.128, 0.036, 0.13, 6, 220),
  metal("polished", "#d6d1cb", 221 ^ salt, 0.128, 0.004, 0.012, 12, 120),
  metal("hammered", "#fdd4c4", 231 ^ salt, 0.42, 0.92, 0.12, 24, 24),
  metal("powder-coat", "#394149", 241 ^ salt, 0.192, 0.062, 0.055, 142, 142),
  metal("galvanised", "#e8edef", 251 ^ salt, 0.48, 0.04, 0.21, 32, 32),
];
