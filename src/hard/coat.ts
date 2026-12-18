// Coat relief and optical properties.
// Frequencies are fixed per physical repeat.
import { noise, type Recipe } from "../surface.js";

function coat(name: string, colour: string, seed: number, pitch: number, depth: number,
  stipple: number, contrast: number, density = 512): Recipe {
  const metres = pitch * density / 1000;
  const finish = name === "high-gloss" ? 0.09 : name === "satin-lacquer" ? 0.32 :
    name === "rubber" ? 0.7 : 0.64;
  return {
    key: `coating-${name}`, metres: [metres, metres], colour,
    sample(u, v) {
      const peel = noise(u, v, density / 8, density / 8, seed);
      const grain = noise(u, v, density / 2, density / 2, seed + 1);
      const surface = peel + stipple * grain;
      return { height: depth * surface, gain: 1 + contrast * surface,
        roughness: finish + contrast * (grain - peel * 0.5), metalness: 0 };
    },
  };
}

export const coats = (salt: number) => [
  coat("matt-paint", "#e2ded3", 301 ^ salt, 0.25, 0.04, 0.8, 0.05),
  coat("satin-lacquer", "#788c99", 311 ^ salt, 0.375, 0.032, 0.42, 0.035, 128),
  coat("high-gloss", "#933929", 321 ^ salt, 0.25, 0.009, 0.1, 0.012),
  coat("plastic-fine", "#dbdcd7", 331 ^ salt, 0.25, 0.018, 1, 0.04, 64),
  coat("plastic-textured", "#585858", 341 ^ salt, 0.375, 0.095, 0.8, 0.09),
  coat("rubber", "#2a2a2a", 351 ^ salt, 0.5, 0.06, 0.85, 0.08, 64),
];
