// Stone relief and optical properties.
// Frequencies are fixed per physical repeat.
import { noise, type Recipe } from "../surface.js";

function stone(name: string, colour: string, seed: number, metres: number,
  depth: number, density = 1024): Recipe {
  return {
    key: `stone-${name}`, metres: [metres, metres], colour,
    sample(u, v) {
      u -= Math.floor(u);
      v -= Math.floor(v);
      const grain = noise(u, v, density / 2, density / 2, seed);
      const fleck = noise(u, v, density / 4, density / 4, seed + 1);
      const bend = noise(u, v, 4, 3, seed + 2) + 0.22 * noise(u, v, 16, 12, seed + 3);
      const bed = noise(u, v + bend * 0.07, 6, 32, seed + 4);
      let mineral = grain * 0.12 + fleck * 0.08;
      if (name === "marble") {
        const vein = bend + bed * 0.08 + fleck * 0.026;
        mineral = bend * 0.1 - 0.55 / (1 + 1200 * vein * vein);
      } else if (name === "granite") {
        mineral = grain * 0.38 + Math.round(fleck * 3) * 0.16;
      } else if (name === "travertine") {
        mineral = bed * 0.19 - Math.max(0, fleck + bed * 0.26 - 0.42);
      } else if (name === "slate") {
        mineral = bed * 0.21 + Math.round(bend * 6) * 0.035;
      }
      const surface = mineral + grain * 0.024;
      return { height: depth * surface, gain: 1 + mineral,
        roughness: (name === "marble" ? 0.25 : 0.52) + grain * 0.035 - mineral * 0.18, metalness: 0 };
    },
  };
}

export const stones = (salt: number) => [
  stone("quartz", "#d6d2cb", 401 ^ salt, 0.256, 0.34, 256),
  stone("marble", "#efeae5", 411 ^ salt, 1.6, 0.18),
  stone("granite", "#77736f", 421 ^ salt, 0.96, 0.16),
  stone("travertine", "#d2bca2", 431 ^ salt, 1.28, 1.4),
  stone("slate", "#545859", 441 ^ salt, 1.28, 2.2),
];
