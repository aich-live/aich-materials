// Weave relief and optical properties.
// Frequencies are fixed per physical repeat.
import { noise, type Recipe } from "../surface.ts";

function crown(t: number): number {
  const x = 2 * (t - Math.floor(t)) - 1;
  const profile = 1 - x * x;
  return profile * profile;
}

function weave(name: string, colour: string, seed: number, metres: number, count: number,
  relief: number, pile = 0): Recipe {
  return {
    key: `weave-${name}`, metres: [metres, metres], colour,
    sample(u, v) {
      u -= Math.floor(u);
      v -= Math.floor(v);
      const x = count * u + noise(u, v, 24, 8, seed) * 0.12;
      const y = count * v + noise(u, v, 8, 24, seed + 1) * 0.12;
      const i = Math.floor(x);
      const j = Math.floor(y);
      const warp = name === "twill" ? (i - j + 2 * count) % 4 < 2 :
        name === "basket" ? ((i >> 1) + (j >> 1)) % 2 === 0 : (i + j) % 2 === 0;
      const a = crown(x);
      const b = crown(y);
      const thread = Math.max(a, b) + (warp ? a : b) * a * b * 0.45;
      const fibre = noise(u, v, 512, 512, seed + 2);
      const tuft = noise(u, v, count, count, seed + 3);
      const loop = name === "boucle" || name === "towelling" ? 1 - Math.abs(tuft) : tuft;
      const surface = (thread - 0.8) * (1 - pile) + pile * loop + fibre * 0.16;
      const gap = name === "voile" ? 0.42 : 0.22;
      return { height: relief * surface, gain: 1 + gap * surface + fibre * 0.07,
        roughness: 0.8 - surface * 0.1 + fibre * 0.06, metalness: 0 };
    },
  };
}

export const weaves = [
  weave("linen", "#c6b79e", 11, 0.16, 160, 0.21),
  weave("twill", "#8396a8", 21, 0.12, 128, 0.16),
  weave("basket", "#ad9372", 31, 0.24, 96, 0.34),
  weave("boucle", "#e2dac9", 41, 0.24, 72, 0.88, 0.78),
  weave("velvet", "#624956", 51, 0.1, 240, 0.09, 0.96),
  weave("voile", "#eeeae3", 61, 0.16, 104, 0.12),
  weave("rug-flat", "#ad765a", 71, 0.48, 96, 0.64),
  weave("rug-cut", "#baaa98", 81, 0.48, 192, 1.1, 0.92),
  weave("towelling", "#edeae4", 91, 0.24, 144, 0.56, 0.82),
];
