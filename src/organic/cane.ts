// Cane relief and optical properties.
// Frequencies are fixed per physical repeat.
import { noise, type Recipe } from "../surface.js";
import pow from "@stdlib/math-base-special-pow";

function strand(position: number, flat: boolean): number {
  const t = 2 * (position - Math.floor(position)) - 1;
  const edge = 1 - (flat ? pow(t, 6) : t * t);
  return edge * edge;
}

function cane(name: "rattan" | "wicker" | "sisal", colour: string, seed: number,
  columns: number, rows: number, height: number): Recipe {
  return {
    key: `cane-${name}`, metres: [0.192, 0.192], colour,
    sample(u, v) {
      u -= Math.floor(u);
      v -= Math.floor(v);
      const x = columns * u + 0.07 * noise(u, v, columns, 9, seed);
      const y = rows * v + 0.07 * noise(u, v, 11, rows, seed + 1);
      const a = strand(x, name === "rattan");
      const b = strand(y, name === "rattan");
      const over = (Math.floor(x) + Math.floor(y)) % 2 === 0;
      const bend = a * b * (over ? a : b);
      const crown = Math.max(a, b) + 0.45 * bend;
      const vertical = (a - b) * (1 - a * b) + (over ? 1 : -1) * a * b;
      const twist = name === "sisal" ? 1 : 0;
      const warp = noise(u + twist * v, v, 480, 26, seed + 2);
      const weft = noise(u, v + twist * u, 26, 480, seed + 3);
      const fibre = (warp + weft + vertical * (warp - weft)) / 2;
      const tone = noise(u, v, columns, rows, seed + 4);
      return { height: height * crown + 0.05 * fibre,
        gain: 0.56 + 0.48 * crown + 0.11 * fibre + 0.09 * tone,
        roughness: 0.67 + 0.08 * fibre - 0.07 * crown, metalness: 0 };
    },
  };
}

export const canes = (salt: number) => [
  cane("rattan", "#c69b61", 801 ^ salt, 32, 32, 0.75),
  cane("wicker", "#ae7746", 811 ^ salt, 24, 64, 1.1),
  cane("sisal", "#b59e72", 821 ^ salt, 64, 96, 0.48),
];
