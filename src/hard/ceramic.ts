// Ceramic relief and optical properties.
// Frequencies are fixed per physical repeat.
import { noise, type Recipe } from "../surface.js";

function ceramic(name: string, colour: string, seed: number, grainMm: number,
  contrast: number, density = 512): Recipe {
  const metres = density / 2000;
  const rippleCells = Math.round(67 * density / 512);
  const poreCells = Math.round(149 * density / 512);
  return {
    key: `ceramic-${name}`, metres: [metres, metres], colour,
    sample(u, v) {
      const ripple = noise(u, v, rippleCells, rippleCells, seed);
      const grit = noise(u, v, density / 2, density / 2, seed + 1);
      const pits = Math.max(0, noise(u, v, poreCells, poreCells, seed + 2) - 0.48);
      const firing = noise(u, v, Math.round(17 * density / 512), Math.round(13 * density / 512), seed + 3);
      const body = grit - 3 * pits;
      return { height: 0.034 * ripple + grainMm * body,
        gain: 1 + contrast * (firing + body * 0.55),
        roughness: (name === "glaze" ? 0.14 : 0.65) + contrast * (grit + 2 * pits) - ripple * 0.018,
        metalness: 0 };
    },
  };
}

export const ceramics = (salt: number) => [
  ceramic("glaze", "#e0e0dd", 501 ^ salt, 0.008, 0.018, 128),
  ceramic("matt-porcelain", "#e0e0dd", 511 ^ salt, 0.035, 0.055),
  ceramic("terracotta", "#b36346", 521 ^ salt, 0.14, 0.19),
];
