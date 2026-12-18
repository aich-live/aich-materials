// Mineral relief and optical properties.
// Frequencies are fixed per physical repeat.
import { noise, type Recipe } from "../surface.js";

function edge(t: number, pitch: number, gap: number): number {
  const distance = pitch * (0.5 - Math.abs(t - Math.floor(t) - 0.5));
  const x = Math.min(1, Math.max(0, (distance - gap / 2) / 3));
  return x * x * (3 - 2 * x);
}

function mineral(kind: "concrete" | "brick" | "tile", name: string, colour: string,
  seed: number, depth: number): Recipe {
  const brick = kind === "brick";
  const finish = brick ? 0.87 : kind === "concrete" ? 0.5 : 0.7;
  const gap = brick ? 10 : 3;
  return {
    key: `mineral-${name}`, metres: [0.9, 0.9], colour,
    sample(u, v) {
      u -= Math.floor(u);
      v -= Math.floor(v);
      const y = v * (brick ? 12 : 3);
      const x = brick ? u * 4 + (Math.floor(y) % 2) * 0.5 : u * 3;
      const face = kind === "concrete" ? 1 :
        edge(x, brick ? 225 : 300, gap) * edge(y, brick ? 75 : 300, gap);
      const cloud = noise(u, v, 16, 14, seed);
      const grit = noise(u, v, 512, 512, seed + 1);
      const pores = Math.max(0, noise(u, v, 211, 211, seed + 2) - 0.53);
      const body = noise(u, v, 98, 114, seed + 3) + 0.7 * grit - 6 * pores;
      const joint = 1 - face;
      const height = face * depth * body + joint * (0.18 * grit - (brick ? 3 : 1.2));
      const tone = depth * (0.31 * cloud + 0.28 * body);
      return { height, gain: 1 + face * tone + joint * ((brick ? 0.28 : -0.22) + 0.08 * grit),
        roughness: finish + 0.12 * joint + 0.06 * grit + 0.14 * pores,
        metalness: 0 };
    },
  };
}

export const minerals = (salt: number) => [
  mineral("concrete", "cast", "#bdbdbd", 1001 ^ salt, 0.21),
  mineral("brick", "stretcher", "#885444", 1011 ^ salt, 0.36),
  mineral("tile", "floor", "#bdb6a9", 1021 ^ salt, 0.07),
];
