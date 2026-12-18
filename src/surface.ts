// A sample uses millimetres for height and a multiplier for linear light.
// Coordinates span one repeat from left to right and top to bottom.
export interface Sample {
  height: number;
  gain: number;
  pigment?: readonly [number, number, number];
  joint?: { colour: readonly [number, number, number]; weight: number };
  roughness: number;
  metalness: number;
}

export interface Recipe {
  readonly key: string;
  readonly metres: readonly [number, number];
  readonly colour: string;
  sample(u: number, v: number): Sample;
}

function hash(i: number, j: number, seed: number) {
  let h = seed ^ Math.imul(i, 0x1f123bb5) ^ Math.imul(j, 0x5f356495);
  h = Math.imul(h ^ (h >>> 16), 0x7feb352d);
  h = Math.imul(h ^ (h >>> 15), 0x846ca68b);
  return ((h ^ (h >>> 16)) >>> 0) / 2147483648 - 1;
}

const fade = (t: number) => t * t * (3 - 2 * t);
const lerp = (a: number, b: number, t: number) => a + t * (b - a);

// Integer grid dimensions make the last cell interpolate back to the first.
export function noise(u: number, v: number, nx: number, ny: number, seed: number) {
  const x = (u - Math.floor(u)) * nx;
  const y = (v - Math.floor(v)) * ny;
  const i = Math.floor(x);
  const j = Math.floor(y);
  const east = (i + 1) % nx;
  const south = (j + 1) % ny;
  const t = fade(x - i);
  const top = lerp(hash(i, j, seed), hash(east, j, seed), t);
  const bottom = lerp(hash(i, south, seed), hash(east, south, seed), t);
  return lerp(top, bottom, fade(y - j));
}
