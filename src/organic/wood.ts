// Wood relief and optical properties.
// Frequencies are fixed per physical repeat.
import { noise, type Recipe } from "../surface.js";
import sqrt from "@stdlib/math-base-special-sqrt";
import pow from "@stdlib/math-base-special-pow";

function wave(t: number): number {
  const x = t - Math.floor(t);
  return 4 * x * (1 - x);
}

function wood(name: string, colour: string, seed: number, rings: number, bend: number,
  contrast: number, relief: number): Recipe {
  const end = name === "end-grain";
  return {
    key: `wood-${name}`, metres: end ? [0.32, 0.32] : [1.28, 0.32],
    colour,
    sample(u, v) {
      u -= Math.floor(u);
      v -= Math.floor(v);
      const warp = noise(u, v, 4, 3, seed);
      const distance = end ? sqrt(2 - wave(u) - wave(v)) : v;
      const phase = distance * rings + bend * warp + 0.23 * noise(u, v, 9, 23, seed + 1);
      const band = pow(wave(phase), 5);
      const pore = noise(u, v, end ? 360 : 72, 384, seed + 2);
      const streak = noise(u, v, end ? 32 : 8, 112, seed + 3);
      const ray = name === "oak-quartered" ? Math.max(0, noise(u, v, 120, 16, seed + 4) - 0.4) : 0;
      const joint = name === "bamboo-ply" ? pow(1 - wave(v * 16), 6) : 0;
      const grain = 0.3 - band + 0.46 * streak + 0.35 * pore + ray - joint;
      return { height: relief * (grain + Math.min(0, pore) * 0.6), gain: 1 + contrast * grain,
        roughness: 0.55 - grain * 0.08 + pore * 0.04, metalness: 0 };
    },
  };
}

export const woods = (salt: number) => [
  wood("oak-plain", "#bc925f", 101 ^ salt, 32, 3.8, 0.24, 0.13),
  wood("oak-quartered", "#cdab7f", 111 ^ salt, 54, 0.65, 0.2, 0.12),
  wood("walnut", "#70482e", 121 ^ salt, 22, 2.4, 0.33, 0.09),
  wood("ash", "#d8bf96", 131 ^ salt, 38, 2, 0.28, 0.16),
  wood("pine", "#dfbe88", 141 ^ salt, 19, 3, 0.34, 0.12),
  wood("teak", "#985e35", 151 ^ salt, 46, 1.2, 0.22, 0.11),
  wood("bamboo-ply", "#d6b47a", 161 ^ salt, 74, 0.3, 0.18, 0.06),
  wood("painted", "#ece8de", 171 ^ salt, 42, 1.5, 0.05, 0.08),
  wood("end-grain", "#b6885f", 181 ^ salt, 39, 1.3, 0.3, 0.14),
];
