// Dimensions are millimetres. Wrap before warping to keep boundaries identical.
// Neutral joint colours are linear RGB.
import { type Recipe, type Sample, noise } from "../surface.js";
import { layout, type Layout } from "../layout/index.js";

export const fract = (x: number) => x - Math.floor(x);
export const edge = (x: number) => 0.5 - Math.abs(fract(x) - 0.5);
export const clamp = (x: number) => Math.max(0, Math.min(1, x));
export type Field = (x: number, y?: number, layer?: number) => number;

export function finish(key: string, colour: string, width: number, height: number, seed: number,
  sample: (u: number, v: number, field: Field) => Sample): Recipe {
  return {
    key, colour, metres: [width / 1000, height / 1000],
    sample(u, v) {
      u = fract(u);
      v = fract(v);
      return sample(u, v, (x, y = x, layer = x) => noise(u, v, x, y, seed + layer));
    },
  };
}

export function units(key: string, base: Recipe, pattern: Layout["pattern"], l: number, w: number,
  gap: number, depth: number, seed: number, grey: number, chipMm = 0.3): Recipe {
  const jointRGB = [grey, grey, grey] as const;
  return { ...layout(base, { pattern, unitMm: [l, w], jointMm: gap, depthMm: depth,
    seed, jointRGB, chipMm }), key };
}

export function matte(height: number, contrast: number, roughness: number, metalness = 0) {
  return { height, gain: Math.max(0, 1 + contrast), roughness: clamp(roughness), metalness };
}
